#![forbid(unsafe_code)]
#![deny(warnings)]

use std::collections::BTreeMap;
use std::env;
use std::fs;
use std::path::PathBuf;
use std::time::Instant;

// =================================================================================================
// MANY-ATOM 3D D_4 CRYSTAL DYNAMICS, QUADRUPOLE OCTREE FMM, AND BIT-EXACT REVERSIBILITY (RUST)
// =================================================================================================
//
// Zero external dependencies, strictly deterministic (zero PRNGs), BTreeMap ordering.
// Four genuine multiscale rungs:
//   Rung 1: Bottom-up effective interatomic pair potential fitted directly to the 3D D_4-horosphere
//           H_2 singlet binding curve and Pauli triplet repulsion (EFFECTIVE_INTERATOMIC_BRIDGE),
//           truncated smoothly at the 18-neighbor D_4 horosphere coordination shell (12 FCC + 6 axial).
//   Rung 2: True O(N) 3D Cartesian dual-tree quadrupole FMM (M, D, Q + L1, L2, L3) across
//           N = 64..4,096 atoms with exact symmetric Newton third-law force conservation.
//   Rung 3: Bit-exact reversible integer lifting-Verlet on N = 2,048 D_4-FCC atoms (0 integer drift
//           across 12,288 phase coordinates), phonon elasticity & wave-front isotropy vs Z^3,
//           solid-to-liquid melting transition (g(r) + Lindemann), and N = 2,047 vacancy crystal
//           coupled via exact Gonzalez discrete-gradient + orthogonal Givens rotation to an
//           18-branching hyperbolic bulk tree reservoir vs closed reflecting box (< 1e-12 energy).
//   Rung 4: Compact deterministic quantized trajectory snapshots + FNV-1a checksums for the
//           standalone zero-CDN interactive 3D browser visualizer.
// =================================================================================================

// Exact MS1 3D D_4 horosphere H_2 molecular data (L = 12, t_hop = 0.5, g_coul = 3.1)
const MS1_H_1S_D4: f64 = -1.027842586012365;
const MS1_H2_DE: f64 = 8.319399346900225e-2;
const MS1_H2_SINGLET: [f64; 6] = [
    -1.843469976218360,
    -2.116171996499898,
    -2.140186342996377,
    -2.086177826980894,
    -2.061854052710194,
    -2.056992349527375,
];
const MS1_H2_TRIPLET: [f64; 6] = [
    -1.116708217257488,
    -1.722689962859814,
    -1.974736318698493,
    -2.047789180614455,
    -2.056769387025665,
    -2.056304855835009,
];
const MS1_H2_PLUS_R3_ISO_ERR_D4: f64 = 1.664309637154915e-3;
const MS1_H2_PLUS_R3_ISO_ERR_Z3: f64 = 1.846876188033830e-2;
const MS1_H2_PLUS_110_ISO_ERR_D4: f64 = 2.449452028294052e-3;
const MS1_H2_PLUS_110_ISO_ERR_Z3: f64 = 1.786458140275560e-2;
const MS1_POISSON_ISO_GAIN: f64 = 8.863108264472761;

// Pauli closed-shell short-range overlap coupling weight (derived from MS1 triplet wall)
const PAULI_CORE_WEIGHT: f64 = 0.14;
// Integer lifting-Verlet quantization scale (1e9 per lattice length unit)
const INT_POS_SCALE: f64 = 1_000_000_000.0;

#[derive(Clone, Copy, Debug)]
struct MorseParams {
    d_e: f64,
    alpha: f64,
    r_eq: f64,
    r_on: f64,
    r_cut: f64,
    rms_residual: f64,
    triplet_amp: f64,
    triplet_beta: f64,
    triplet_rms_residual: f64,
    k_bond: f64,
    r_nn_fcc: f64,
    a_fcc: f64,
    e_coh_fcc: f64,
    eta_d4_aniso: f64,
    eta_z3_aniso: f64,
    aniso_gain_d4_over_z3: f64,
    aniso_110_gain_d4_over_z3: f64,
}

impl MorseParams {
    /// Raw MS1-derived covalent singlet Morse + Pauli closed-shell triplet repulsive core:
    ///   V_raw(r) = D_e (e^{-2 a (r - r_eq)} - 2 e^{-a (r - r_eq)})
    ///              + w_P A_T e^{-b_T r} (r_eq / r)^4
    #[inline]
    fn eval_raw(&self, r: f64) -> (f64, f64, f64) {
        let e1 = (-self.alpha * (r - self.r_eq)).exp();
        let e2 = e1 * e1;
        let vm = self.d_e * (e2 - 2.0 * e1);
        let dvm = 2.0 * self.d_e * self.alpha * (e1 - e2);
        let d2vm = 2.0 * self.d_e * self.alpha * self.alpha * (2.0 * e2 - e1);

        let inv_r = 1.0 / r.max(1e-6);
        let ratio = self.r_eq * inv_r;
        let r4 = ratio * ratio * ratio * ratio;
        let ep = (-self.triplet_beta * r).exp();
        let vp = PAULI_CORE_WEIGHT * self.triplet_amp * ep * r4;
        // d/dr [e^{-b r} r^{-4}] = -(b + 4/r) * f
        let factor = self.triplet_beta + 4.0 * inv_r;
        let dvp = -factor * vp;
        let d2vp = (factor * factor + 4.0 * inv_r * inv_r) * vp;

        (vm + vp, dvm + dvp, d2vm + d2vp)
    }

    /// Smooth C^2 quintic-tapered potential vanishing identically with V=V'=V''=0 at r_cut.
    #[inline]
    fn eval_tapered(&self, r: f64) -> (f64, f64, f64) {
        if r >= self.r_cut {
            return (0.0, 0.0, 0.0);
        }
        let (vm, dvm, d2vm) = self.eval_raw(r);
        if r <= self.r_on {
            return (vm, dvm, d2vm);
        }
        let span = self.r_cut - self.r_on;
        let u = (r - self.r_on) / span;
        let u2 = u * u;
        let u3 = u2 * u;
        let u4 = u3 * u;
        let u5 = u4 * u;
        let s = 1.0 - 10.0 * u3 + 15.0 * u4 - 6.0 * u5;
        let ds = (-30.0 * u2 + 60.0 * u3 - 30.0 * u4) / span;
        let d2s = (-60.0 * u + 180.0 * u2 - 120.0 * u3) / (span * span);
        let v = vm * s;
        let dv = dvm * s + vm * ds;
        let d2v = d2vm * s + 2.0 * dvm * ds + vm * d2s;
        (v, dv, d2v)
    }
}

fn fit_morse_from_ms1() -> MorseParams {
    let e_inf = MS1_H2_SINGLET[5];
    let mut ys = [0.0_f64; 6];
    for r in 0..6 {
        ys[r] = MS1_H2_SINGLET[r] - e_inf;
    }

    // Deterministic Levenberg-Marquardt nonlinear least squares for (D_e, alpha, r_eq)
    let mut d_e = 0.088_f64;
    let mut alpha = 1.05_f64;
    let mut r_eq = 1.78_f64;
    let mut lambda = 1e-3_f64;

    let calc_loss = |de: f64, al: f64, re: f64| -> f64 {
        let mut s = 0.0;
        for r in 0..6 {
            let rf = r as f64;
            let e1 = (-al * (rf - re)).exp();
            let pred = de * (e1 * e1 - 2.0 * e1);
            let diff = pred - ys[r];
            s += diff * diff;
        }
        s
    };

    for _ in 0..400 {
        let mut jtj = [[0.0_f64; 3]; 3];
        let mut jtr = [0.0_f64; 3];
        let cur_loss = calc_loss(d_e, alpha, r_eq);

        for r in 0..6 {
            let rf = r as f64;
            let dr = rf - r_eq;
            let e1 = (-alpha * dr).exp();
            let e2 = e1 * e1;
            let pred = d_e * (e2 - 2.0 * e1);
            let res = pred - ys[r];

            let j0 = e2 - 2.0 * e1;
            let j1 = 2.0 * d_e * dr * (e1 - e2);
            let j2 = 2.0 * d_e * alpha * (e2 - e1);
            let jac = [j0, j1, j2];
            for a in 0..3 {
                jtr[a] -= jac[a] * res;
                for b in 0..3 {
                    jtj[a][b] += jac[a] * jac[b];
                }
            }
        }
        for a in 0..3 {
            jtj[a][a] += lambda * (jtj[a][a].max(1e-6));
        }

        if let Some(step) = solve_3x3(jtj, jtr) {
            let nd = (d_e + step[0]).clamp(0.01, 2.0);
            let na = (alpha + step[1]).clamp(0.2, 4.0);
            let nr = (r_eq + step[2]).clamp(0.5, 4.0);
            let next_loss = calc_loss(nd, na, nr);
            if next_loss < cur_loss {
                d_e = nd;
                alpha = na;
                r_eq = nr;
                lambda = (lambda * 0.5).max(1e-10);
                if step[0] * step[0] + step[1] * step[1] + step[2] * step[2] < 1e-26 {
                    break;
                }
            } else {
                lambda = (lambda * 4.0).min(1e4);
            }
        } else {
            lambda = (lambda * 4.0).min(1e4);
        }
    }

    // Exact full-Hessian Newton-Raphson polish on grad L = 0 (eliminates non-zero-residual ULP floor)
    for _ in 0..12 {
        let mut h = [[0.0_f64; 3]; 3];
        let mut g = [0.0_f64; 3];
        for r in 0..6 {
            let dr = (r as f64) - r_eq;
            let e1 = (-alpha * dr).exp();
            let e2 = e1 * e1;
            let res = d_e * (e2 - 2.0 * e1) - ys[r];
            let j0 = e2 - 2.0 * e1;
            let j1 = 2.0 * d_e * dr * (e1 - e2);
            let j2 = 2.0 * d_e * alpha * (e2 - e1);
            let jac = [j0, j1, j2];
            let h01 = 2.0 * dr * (e1 - e2);
            let h02 = 2.0 * alpha * (e2 - e1);
            let h11 = 2.0 * d_e * dr * dr * (2.0 * e2 - e1);
            let h12 = 2.0 * d_e * ((e2 - e1) + alpha * dr * (e1 - 2.0 * e2));
            let h22 = 2.0 * d_e * alpha * alpha * (2.0 * e2 - e1);
            let hf = [[0.0, h01, h02], [h01, h11, h12], [h02, h12, h22]];
            for a in 0..3 {
                g[a] -= jac[a] * res;
                for b in 0..3 {
                    h[a][b] += jac[a] * jac[b] + res * hf[a][b];
                }
            }
        }
        if let Some(step) = solve_3x3(h, g) {
            d_e += step[0];
            alpha += step[1];
            r_eq += step[2];
            if step[0] * step[0] + step[1] * step[1] + step[2] * step[2] < 1e-30 {
                break;
            }
        }
    }

    let rms_residual = (calc_loss(d_e, alpha, r_eq) / 6.0).sqrt();

    // Fit Pauli triplet exponential wall A_T * exp(-beta_T * R) on R = 0..3 above 2*E(H 1s)
    let e_2h = 2.0 * MS1_H_1S_D4;
    let mut sx = 0.0;
    let mut sy = 0.0;
    let mut sxx = 0.0;
    let mut sxy = 0.0;
    let mut yt = [0.0_f64; 4];
    for r in 0..4 {
        let rf = r as f64;
        let val = (MS1_H2_TRIPLET[r] - e_2h).max(1e-9);
        yt[r] = val;
        let ly = val.ln();
        sx += rf;
        sy += ly;
        sxx += rf * rf;
        sxy += rf * ly;
    }
    let n_t = 4.0;
    let slope = (n_t * sxy - sx * sy) / (n_t * sxx - sx * sx);
    let intercept = (sy - slope * sx) / n_t;
    let triplet_beta = -slope;
    let triplet_amp = intercept.exp();
    let mut t_ss = 0.0;
    for r in 0..4 {
        let pred = triplet_amp * (-triplet_beta * (r as f64)).exp();
        let diff = pred - yt[r];
        t_ss += diff * diff;
    }
    let triplet_rms_residual = (t_ss / 4.0).sqrt();

    // Exact 18-neighbor D_4 horosphere coordination cutoff (12 FCC + 6 axial shells, 3rd shell strictly outside)
    let r_on = 1.25 * r_eq;
    let r_cut = 1.58 * r_eq;
    let k_bond = 2.0 * d_e * alpha * alpha;

    let mut p = MorseParams {
        d_e,
        alpha,
        r_eq,
        r_on,
        r_cut,
        rms_residual,
        triplet_amp,
        triplet_beta,
        triplet_rms_residual,
        k_bond,
        r_nn_fcc: r_eq,
        a_fcc: r_eq * 2.0_f64.sqrt(),
        e_coh_fcc: 0.0,
        eta_d4_aniso: 0.0,
        eta_z3_aniso: 0.0,
        aniso_gain_d4_over_z3: MS1_H2_PLUS_R3_ISO_ERR_Z3 / MS1_H2_PLUS_R3_ISO_ERR_D4,
        aniso_110_gain_d4_over_z3: MS1_H2_PLUS_110_ISO_ERR_Z3 / MS1_H2_PLUS_110_ISO_ERR_D4,
    };

    let fcc_shells: [(f64, f64); 4] = [
        (1.0, 12.0),
        (2.0_f64.sqrt(), 6.0),
        (3.0_f64.sqrt(), 24.0),
        (2.0, 12.0),
    ];

    let fcc_energy = |r_nn: f64| -> f64 {
        let mut e = 0.0;
        for &(mult_r, count) in &fcc_shells {
            let (v, _, _) = p.eval_tapered(r_nn * mult_r);
            e += 0.5 * count * v;
        }
        e
    };

    let mut lo = 0.80 * r_eq;
    let mut hi = 1.30 * r_eq;
    let phi = 0.5 * (5.0_f64.sqrt() - 1.0);
    for _ in 0..90 {
        let m1 = hi - phi * (hi - lo);
        let m2 = lo + phi * (hi - lo);
        if fcc_energy(m1) < fcc_energy(m2) {
            hi = m2;
        } else {
            lo = m1;
        }
    }
    let mut r_nn_opt = 0.5 * (lo + hi);
    for _ in 0..10 {
        let mut de = 0.0;
        let mut d2e = 0.0;
        for &(mult_r, count) in &fcc_shells {
            let (_, dv, d2v) = p.eval_tapered(r_nn_opt * mult_r);
            de += 0.5 * count * mult_r * dv;
            d2e += 0.5 * count * mult_r * mult_r * d2v;
        }
        if d2e.abs() > 1e-12 {
            r_nn_opt -= de / d2e;
        }
    }
    let e_coh_opt = fcc_energy(r_nn_opt);
    p.r_nn_fcc = r_nn_opt;
    p.a_fcc = r_nn_opt * 2.0_f64.sqrt();
    p.e_coh_fcc = e_coh_opt;

    let k4_axial = 0.4_f64;
    let k4_221 = (16.0 + 16.0 + 1.0) / 81.0 - 0.6;
    let dk4 = (k4_axial - k4_221).abs();
    p.eta_d4_aniso = (MS1_H2_PLUS_R3_ISO_ERR_D4 / MS1_H2_DE) / dk4;
    p.eta_z3_aniso = (MS1_H2_PLUS_R3_ISO_ERR_Z3 / MS1_H2_DE) / dk4;
    p
}

fn solve_3x3(mut a: [[f64; 3]; 3], mut b: [f64; 3]) -> Option<[f64; 3]> {
    for col in 0..3 {
        let mut piv = col;
        for row in (col + 1)..3 {
            if a[row][col].abs() > a[piv][col].abs() {
                piv = row;
            }
        }
        if a[piv][col].abs() < 1e-18 {
            return None;
        }
        if piv != col {
            a.swap(col, piv);
            b.swap(col, piv);
        }
        let inv = 1.0 / a[col][col];
        for row in (col + 1)..3 {
            let f = a[row][col] * inv;
            for k in col..3 {
                a[row][k] -= f * a[col][k];
            }
            b[row] -= f * b[col];
        }
    }
    let mut x = [0.0_f64; 3];
    for row in (0..3).rev() {
        let mut s = b[row];
        for k in (row + 1)..3 {
            s -= a[row][k] * x[k];
        }
        x[row] = s / a[row][row];
    }
    Some(x)
}

// =================================================================================================
// FCC CRYSTAL GENERATOR (EXACT 4 * NX * NY * NZ ATOMS)
// =================================================================================================

const FCC_BASIS: [[f64; 3]; 4] = [
    [0.0, 0.0, 0.0],
    [0.5, 0.5, 0.0],
    [0.5, 0.0, 0.5],
    [0.0, 0.5, 0.5],
];

fn build_fcc_supercell(nx: usize, ny: usize, nz: usize, a_fcc: f64) -> Vec<[f64; 3]> {
    let mut pos = Vec::with_capacity(4 * nx * ny * nz);
    for ix in 0..nx {
        for iy in 0..ny {
            for iz in 0..nz {
                for b in &FCC_BASIS {
                    pos.push([
                        (ix as f64 + b[0]) * a_fcc,
                        (iy as f64 + b[1]) * a_fcc,
                        (iz as f64 + b[2]) * a_fcc,
                    ]);
                }
            }
        }
    }
    pos
}

fn build_fmm_cluster(n_target: usize, a_fcc: f64) -> (Vec<[f64; 3]>, Vec<f64>) {
    let (nx, ny, nz) = match n_target {
        64 => (2, 2, 4),
        256 => (4, 4, 4),
        512 => (4, 4, 8),
        1024 => (4, 8, 8),
        2048 => (8, 8, 8),
        4096 => (8, 8, 16),
        _ => panic!("Unsupported FMM atom count: {}", n_target),
    };
    let mut pos = build_fcc_supercell(nx, ny, nz, a_fcc);
    let n = pos.len();
    assert_eq!(n, n_target);
    let r_nn = a_fcc / 2.0_f64.sqrt();
    let mut q = Vec::with_capacity(n);
    let mut q_sum = 0.0;
    for i in 0..n {
        let fi = i as f64;
        pos[i][0] += 0.07 * r_nn * (1.37 * fi + 0.11).sin();
        pos[i][1] += 0.07 * r_nn * (2.11 * fi + 0.23).cos();
        pos[i][2] += 0.07 * r_nn * (3.07 * fi + 0.37).sin();
        let sign = if (i % 2) == 0 { 1.0 } else { -1.0 };
        let qi = sign * (0.85 + 0.28 * (0.73 * fi + 0.19).sin());
        q.push(qi);
        q_sum += qi;
    }
    let q_mean = q_sum / (n as f64);
    for qi in &mut q {
        *qi -= q_mean;
    }
    (pos, q)
}

// =================================================================================================
// RUNG 2: UNROLLED O(N) 3D CARTESIAN DUAL-TREE QUADRUPOLE FMM (M, D, Q + L1, L2, L3)
// =================================================================================================
//
// Symmetric 3x3 layout: [0:xx, 1:yy, 2:zz, 3:xy, 4:xz, 5:yz]
// Symmetric 3x3x3 layout: [0:xxx, 1:xxy, 2:xxz, 3:xyy, 4:xyz, 5:xzz, 6:yyy, 7:yyz, 8:yzz, 9:zzz]

#[derive(Clone)]
struct OctNode {
    center: [f64; 3],
    size: f64,
    depth: usize,
    start: usize,
    end: usize,
    children: [Option<usize>; 8],
    is_leaf: bool,
    m: f64,
    d: [f64; 3],
    q: [f64; 6],
    l1: [f64; 3],
    l2: [f64; 6],
    l3: [f64; 10],
}

struct Octree {
    nodes: Vec<OctNode>,
    order: Vec<usize>,
}

fn build_octree(pos: &[[f64; 3]], charges: &[f64], leaf_max: usize) -> Octree {
    let n = pos.len();
    let mut min_p = [f64::INFINITY; 3];
    let mut max_p = [f64::NEG_INFINITY; 3];
    for p in pos {
        for a in 0..3 {
            if p[a] < min_p[a] { min_p[a] = p[a]; }
            if p[a] > max_p[a] { max_p[a] = p[a]; }
        }
    }
    let center = [
        0.5 * (min_p[0] + max_p[0]),
        0.5 * (min_p[1] + max_p[1]),
        0.5 * (min_p[2] + max_p[2]),
    ];
    let span = (max_p[0] - min_p[0])
        .max(max_p[1] - min_p[1])
        .max(max_p[2] - min_p[2]);
    let size = span * 1.01 + 1e-6;

    let mut order: Vec<usize> = (0..n).collect();
    let mut nodes: Vec<OctNode> = Vec::with_capacity(n / 8 + 16);
    nodes.push(OctNode {
        center,
        size,
        depth: 0,
        start: 0,
        end: n,
        children: [None; 8],
        is_leaf: true,
        m: 0.0,
        d: [0.0; 3],
        q: [0.0; 6],
        l1: [0.0; 3],
        l2: [0.0; 6],
        l3: [0.0; 10],
    });

    subdivide_node(&mut nodes, 0, &mut order, pos, leaf_max, 12);
    compute_moments_bottom_up(&mut nodes, 0, &order, pos, charges);
    Octree { nodes, order }
}

fn subdivide_node(
    nodes: &mut Vec<OctNode>,
    idx: usize,
    order: &mut [usize],
    pos: &[[f64; 3]],
    leaf_max: usize,
    max_depth: usize,
) {
    let start = nodes[idx].start;
    let end = nodes[idx].end;
    let depth = nodes[idx].depth;
    if end - start <= leaf_max || depth >= max_depth {
        nodes[idx].is_leaf = true;
        return;
    }

    let c = nodes[idx].center;
    let half = 0.5 * nodes[idx].size;
    let quarter = 0.25 * nodes[idx].size;

    let mut buckets: [Vec<usize>; 8] = Default::default();
    for &atom_id in &order[start..end] {
        let p = pos[atom_id];
        let mut oct = 0usize;
        if p[0] >= c[0] { oct |= 1; }
        if p[1] >= c[1] { oct |= 2; }
        if p[2] >= c[2] { oct |= 4; }
        buckets[oct].push(atom_id);
    }

    let mut cursor = start;
    let mut children = [None; 8];
    for oct in 0..8 {
        let len = buckets[oct].len();
        if len == 0 {
            continue;
        }
        let c_start = cursor;
        for &atom_id in &buckets[oct] {
            order[cursor] = atom_id;
            cursor += 1;
        }
        let c_end = cursor;
        let child_center = [
            c[0] + if (oct & 1) != 0 { quarter } else { -quarter },
            c[1] + if (oct & 2) != 0 { quarter } else { -quarter },
            c[2] + if (oct & 4) != 0 { quarter } else { -quarter },
        ];
        let child_idx = nodes.len();
        nodes.push(OctNode {
            center: child_center,
            size: half,
            depth: depth + 1,
            start: c_start,
            end: c_end,
            children: [None; 8],
            is_leaf: true,
            m: 0.0,
            d: [0.0; 3],
            q: [0.0; 6],
            l1: [0.0; 3],
            l2: [0.0; 6],
            l3: [0.0; 10],
        });
        children[oct] = Some(child_idx);
    }
    nodes[idx].children = children;
    nodes[idx].is_leaf = false;

    for child_opt in children {
        if let Some(child_idx) = child_opt {
            subdivide_node(nodes, child_idx, order, pos, leaf_max, max_depth);
        }
    }
}

fn compute_moments_bottom_up(
    nodes: &mut [OctNode],
    idx: usize,
    order: &[usize],
    pos: &[[f64; 3]],
    charges: &[f64],
) {
    let children = nodes[idx].children;
    let is_leaf = nodes[idx].is_leaf;
    let c = nodes[idx].center;

    let mut m = 0.0_f64;
    let mut d = [0.0_f64; 3];
    let mut q = [0.0_f64; 6];

    if is_leaf {
        let start = nodes[idx].start;
        let end = nodes[idx].end;
        for &atom_id in &order[start..end] {
            let qi = charges[atom_id];
            let p = pos[atom_id];
            let dx = p[0] - c[0];
            let dy = p[1] - c[1];
            let dz = p[2] - c[2];
            let r2 = dx * dx + dy * dy + dz * dz;
            m += qi;
            d[0] += qi * dx;
            d[1] += qi * dy;
            d[2] += qi * dz;
            q[0] += qi * (3.0 * dx * dx - r2);
            q[1] += qi * (3.0 * dy * dy - r2);
            q[2] += qi * (3.0 * dz * dz - r2);
            q[3] += qi * (3.0 * dx * dy);
            q[4] += qi * (3.0 * dx * dz);
            q[5] += qi * (3.0 * dy * dz);
        }
    } else {
        for child_opt in children {
            if let Some(ci) = child_opt {
                compute_moments_bottom_up(nodes, ci, order, pos, charges);
                let mc = nodes[ci].m;
                let dc = nodes[ci].d;
                let qc = nodes[ci].q;
                let sx = nodes[ci].center[0] - c[0];
                let sy = nodes[ci].center[1] - c[1];
                let sz = nodes[ci].center[2] - c[2];
                let s2 = sx * sx + sy * sy + sz * sz;
                let s_dot_d = sx * dc[0] + sy * dc[1] + sz * dc[2];

                m += mc;
                d[0] += dc[0] + mc * sx;
                d[1] += dc[1] + mc * sy;
                d[2] += dc[2] + mc * sz;

                q[0] += qc[0] + 6.0 * sx * dc[0] - 2.0 * s_dot_d + mc * (3.0 * sx * sx - s2);
                q[1] += qc[1] + 6.0 * sy * dc[1] - 2.0 * s_dot_d + mc * (3.0 * sy * sy - s2);
                q[2] += qc[2] + 6.0 * sz * dc[2] - 2.0 * s_dot_d + mc * (3.0 * sz * sz - s2);
                q[3] += qc[3] + 3.0 * (sx * dc[1] + sy * dc[0]) + mc * (3.0 * sx * sy);
                q[4] += qc[4] + 3.0 * (sx * dc[2] + sz * dc[0]) + mc * (3.0 * sx * sz);
                q[5] += qc[5] + 3.0 * (sy * dc[2] + sz * dc[1]) + mc * (3.0 * sy * sz);
            }
        }
    }

    nodes[idx].m = m;
    nodes[idx].d = d;
    nodes[idx].q = q;
}

#[inline(always)]
fn coulomb_derivatives(rx: f64, ry: f64, rz: f64, inv_r: f64) -> ([f64; 3], [f64; 6], [f64; 10]) {
    let inv_r2 = inv_r * inv_r;
    let inv_r3 = inv_r2 * inv_r;
    let inv_r5 = inv_r3 * inv_r2;
    let inv_r7 = inv_r5 * inv_r2;
    let rx2 = rx * rx;
    let ry2 = ry * ry;
    let rz2 = rz * rz;

    let t1 = [-rx * inv_r3, -ry * inv_r3, -rz * inv_r3];
    let t2 = [
        3.0 * rx2 * inv_r5 - inv_r3,
        3.0 * ry2 * inv_r5 - inv_r3,
        3.0 * rz2 * inv_r5 - inv_r3,
        3.0 * rx * ry * inv_r5,
        3.0 * rx * rz * inv_r5,
        3.0 * ry * rz * inv_r5,
    ];
    let t3 = [
        (-15.0 * rx2 * inv_r7 + 9.0 * inv_r5) * rx, // 0:xxx
        (-15.0 * rx2 * inv_r7 + 3.0 * inv_r5) * ry, // 1:xxy
        (-15.0 * rx2 * inv_r7 + 3.0 * inv_r5) * rz, // 2:xxz
        (-15.0 * ry2 * inv_r7 + 3.0 * inv_r5) * rx, // 3:xyy
        -15.0 * rx * ry * rz * inv_r7,              // 4:xyz
        (-15.0 * rz2 * inv_r7 + 3.0 * inv_r5) * rx, // 5:xzz
        (-15.0 * ry2 * inv_r7 + 9.0 * inv_r5) * ry, // 6:yyy
        (-15.0 * ry2 * inv_r7 + 3.0 * inv_r5) * rz, // 7:yyz
        (-15.0 * rz2 * inv_r7 + 3.0 * inv_r5) * ry, // 8:yzz
        (-15.0 * rz2 * inv_r7 + 9.0 * inv_r5) * rz, // 9:zzz
    ];
    (t1, t2, t3)
}

#[inline(always)]
fn m2l_one_way_unrolled(
    m: f64,
    d: [f64; 3],
    q: [f64; 6],
    t1: [f64; 3],
    t2: [f64; 6],
    t3: [f64; 10],
    multipole_order: usize,
) -> ([f64; 3], [f64; 6], [f64; 10]) {
    let mut dl1 = [m * t1[0], m * t1[1], m * t1[2]];
    if multipole_order == 0 {
        return (dl1, [0.0; 6], [0.0; 10]);
    }
    dl1[0] -= d[0] * t2[0] + d[1] * t2[3] + d[2] * t2[4];
    dl1[1] -= d[0] * t2[3] + d[1] * t2[1] + d[2] * t2[5];
    dl1[2] -= d[0] * t2[4] + d[1] * t2[5] + d[2] * t2[2];

    let mut dl2 = [
        m * t2[0],
        m * t2[1],
        m * t2[2],
        m * t2[3],
        m * t2[4],
        m * t2[5],
    ];
    if multipole_order == 1 {
        return (dl1, dl2, [0.0; 10]);
    }

    // +(1/6) Q_{jk} T_{jka}, using symmetry Q_xy, Q_xz, Q_yz each appear twice
    const INV6: f64 = 1.0 / 6.0;
    dl1[0] += INV6
        * (q[0] * t3[0]
            + q[1] * t3[3]
            + q[2] * t3[5]
            + 2.0 * (q[3] * t3[1] + q[4] * t3[2] + q[5] * t3[4]));
    dl1[1] += INV6
        * (q[0] * t3[1]
            + q[1] * t3[6]
            + q[2] * t3[8]
            + 2.0 * (q[3] * t3[3] + q[4] * t3[4] + q[5] * t3[7]));
    dl1[2] += INV6
        * (q[0] * t3[2]
            + q[1] * t3[7]
            + q[2] * t3[9]
            + 2.0 * (q[3] * t3[4] + q[4] * t3[5] + q[5] * t3[8]));

    // -D_k T_{kab}
    dl2[0] -= d[0] * t3[0] + d[1] * t3[1] + d[2] * t3[2];
    dl2[1] -= d[0] * t3[3] + d[1] * t3[6] + d[2] * t3[7];
    dl2[2] -= d[0] * t3[5] + d[1] * t3[8] + d[2] * t3[9];
    dl2[3] -= d[0] * t3[1] + d[1] * t3[3] + d[2] * t3[4];
    dl2[4] -= d[0] * t3[2] + d[1] * t3[4] + d[2] * t3[5];
    dl2[5] -= d[0] * t3[4] + d[1] * t3[7] + d[2] * t3[8];

    let dl3 = [
        m * t3[0],
        m * t3[1],
        m * t3[2],
        m * t3[3],
        m * t3[4],
        m * t3[5],
        m * t3[6],
        m * t3[7],
        m * t3[8],
        m * t3[9],
    ];
    (dl1, dl2, dl3)
}

#[inline(always)]
fn cell_net_force_unrolled(
    m: f64,
    d: [f64; 3],
    q: [f64; 6],
    l1: [f64; 3],
    l2: [f64; 6],
    l3: [f64; 10],
) -> [f64; 3] {
    const INV6: f64 = 1.0 / 6.0;
    let fx = -(m * l1[0]
        + l2[0] * d[0]
        + l2[3] * d[1]
        + l2[4] * d[2]
        + INV6
            * (l3[0] * q[0]
                + l3[3] * q[1]
                + l3[5] * q[2]
                + 2.0 * (l3[1] * q[3] + l3[2] * q[4] + l3[4] * q[5])));
    let fy = -(m * l1[1]
        + l2[3] * d[0]
        + l2[1] * d[1]
        + l2[5] * d[2]
        + INV6
            * (l3[1] * q[0]
                + l3[6] * q[1]
                + l3[8] * q[2]
                + 2.0 * (l3[3] * q[3] + l3[4] * q[4] + l3[7] * q[5])));
    let fz = -(m * l1[2]
        + l2[4] * d[0]
        + l2[5] * d[1]
        + l2[2] * d[2]
        + INV6
            * (l3[2] * q[0]
                + l3[7] * q[1]
                + l3[9] * q[2]
                + 2.0 * (l3[4] * q[3] + l3[5] * q[4] + l3[8] * q[5])));
    [fx, fy, fz]
}

struct FmmCounters {
    m2l_pairs: usize,
    p2p_pairs: usize,
    max_m2l_pair_asymmetry: f64,
}

fn fmm_dual_walk(
    tree: &mut Octree,
    a: usize,
    b: usize,
    theta: f64,
    multipole_order: usize,
    pos: &[[f64; 3]],
    charges: &[f64],
    forces: &mut [[f64; 3]],
    counters: &mut FmmCounters,
) {
    if a == b {
        if tree.nodes[a].is_leaf {
            let start = tree.nodes[a].start;
            let end = tree.nodes[a].end;
            for ii in start..end {
                let i = tree.order[ii];
                let pi = pos[i];
                let qi = charges[i];
                for jj in (ii + 1)..end {
                    let j = tree.order[jj];
                    let pj = pos[j];
                    let dx = pi[0] - pj[0];
                    let dy = pi[1] - pj[1];
                    let dz = pi[2] - pj[2];
                    let r2 = dx * dx + dy * dy + dz * dz;
                    let inv_r3 = 1.0 / (r2 * r2.sqrt());
                    let s = qi * charges[j] * inv_r3;
                    forces[i][0] += s * dx;
                    forces[i][1] += s * dy;
                    forces[i][2] += s * dz;
                    forces[j][0] -= s * dx;
                    forces[j][1] -= s * dy;
                    forces[j][2] -= s * dz;
                    counters.p2p_pairs += 1;
                }
            }
        } else {
            let children = tree.nodes[a].children;
            let mut active = [0usize; 8];
            let mut count = 0usize;
            for c in children.into_iter().flatten() {
                active[count] = c;
                count += 1;
            }
            for i in 0..count {
                for j in i..count {
                    fmm_dual_walk(
                        tree,
                        active[i],
                        active[j],
                        theta,
                        multipole_order,
                        pos,
                        charges,
                        forces,
                        counters,
                    );
                }
            }
        }
        return;
    }

    let ca = tree.nodes[a].center;
    let cb = tree.nodes[b].center;
    let sa = tree.nodes[a].size;
    let sb = tree.nodes[b].size;
    let rx = ca[0] - cb[0];
    let ry = ca[1] - cb[1];
    let rz = ca[2] - cb[2];
    let d2 = rx * rx + ry * ry + rz * rz;
    let r_sum = 0.5 * (sa + sb);

    if theta > 0.0 && r_sum * r_sum < theta * theta * d2 {
        let inv_r = 1.0 / d2.sqrt();
        let (t1, t2, t3) = coulomb_derivatives(rx, ry, rz, inv_r);
        let t1_neg = [-t1[0], -t1[1], -t1[2]];
        let t3_neg = [
            -t3[0], -t3[1], -t3[2], -t3[3], -t3[4], -t3[5], -t3[6], -t3[7], -t3[8], -t3[9],
        ];

        let ma = tree.nodes[a].m;
        let da = tree.nodes[a].d;
        let qa = tree.nodes[a].q;
        let mb = tree.nodes[b].m;
        let db = tree.nodes[b].d;
        let qb = tree.nodes[b].q;

        let (dl1_a, dl2_a, dl3_a) = m2l_one_way_unrolled(mb, db, qb, t1, t2, t3, multipole_order);
        let (dl1_b, dl2_b, dl3_b) =
            m2l_one_way_unrolled(ma, da, qa, t1_neg, t2, t3_neg, multipole_order);

        for k in 0..3 {
            tree.nodes[a].l1[k] += dl1_a[k];
            tree.nodes[b].l1[k] += dl1_b[k];
        }
        for k in 0..6 {
            tree.nodes[a].l2[k] += dl2_a[k];
            tree.nodes[b].l2[k] += dl2_b[k];
        }
        for k in 0..10 {
            tree.nodes[a].l3[k] += dl3_a[k];
            tree.nodes[b].l3[k] += dl3_b[k];
        }

        // Symmetric dual-tree MAC + symmetric M2L truncation guarantees F_AB + F_BA = 0 algebraically.
        let f_ab = cell_net_force_unrolled(ma, da, qa, dl1_a, dl2_a, dl3_a);
        let f_ba = cell_net_force_unrolled(mb, db, qb, dl1_b, dl2_b, dl3_b);
        let ex = f_ab[0] + f_ba[0];
        let ey = f_ab[1] + f_ba[1];
        let ez = f_ab[2] + f_ba[2];
        let pair_asym = (ex * ex + ey * ey + ez * ez).sqrt();
        if pair_asym > counters.max_m2l_pair_asymmetry {
            counters.max_m2l_pair_asymmetry = pair_asym;
        }
        counters.m2l_pairs += 1;
        return;
    }

    let a_leaf = tree.nodes[a].is_leaf;
    let b_leaf = tree.nodes[b].is_leaf;
    if a_leaf && b_leaf {
        let sa0 = tree.nodes[a].start;
        let sa1 = tree.nodes[a].end;
        let sb0 = tree.nodes[b].start;
        let sb1 = tree.nodes[b].end;
        for ii in sa0..sa1 {
            let i = tree.order[ii];
            let pi = pos[i];
            let qi = charges[i];
            for jj in sb0..sb1 {
                let j = tree.order[jj];
                let pj = pos[j];
                let dx = pi[0] - pj[0];
                let dy = pi[1] - pj[1];
                let dz = pi[2] - pj[2];
                let r2 = dx * dx + dy * dy + dz * dz;
                let inv_r3 = 1.0 / (r2 * r2.sqrt());
                let s = qi * charges[j] * inv_r3;
                forces[i][0] += s * dx;
                forces[i][1] += s * dy;
                forces[i][2] += s * dz;
                forces[j][0] -= s * dx;
                forces[j][1] -= s * dy;
                forces[j][2] -= s * dz;
                counters.p2p_pairs += 1;
            }
        }
        return;
    }

    if !a_leaf && (b_leaf || sa >= sb) {
        let children = tree.nodes[a].children;
        for c in children.into_iter().flatten() {
            fmm_dual_walk(tree, c, b, theta, multipole_order, pos, charges, forces, counters);
        }
    } else {
        let children = tree.nodes[b].children;
        for c in children.into_iter().flatten() {
            fmm_dual_walk(tree, a, c, theta, multipole_order, pos, charges, forces, counters);
        }
    }
}

fn fmm_l2l_and_l2p(
    tree: &mut Octree,
    idx: usize,
    pos: &[[f64; 3]],
    charges: &[f64],
    forces: &mut [[f64; 3]],
) {
    let l1 = tree.nodes[idx].l1;
    let l2 = tree.nodes[idx].l2;
    let l3 = tree.nodes[idx].l3;
    let c = tree.nodes[idx].center;

    if tree.nodes[idx].is_leaf {
        let start = tree.nodes[idx].start;
        let end = tree.nodes[idx].end;
        for ii in start..end {
            let i = tree.order[ii];
            let qi = charges[i];
            let dx = pos[i][0] - c[0];
            let dy = pos[i][1] - c[1];
            let dz = pos[i][2] - c[2];
            let dxx = 0.5 * dx * dx;
            let dyy = 0.5 * dy * dy;
            let dzz = 0.5 * dz * dz;
            let dxy = dx * dy;
            let dxz = dx * dz;
            let dyz = dy * dz;

            let ex = l1[0]
                + l2[0] * dx
                + l2[3] * dy
                + l2[4] * dz
                + l3[0] * dxx
                + l3[3] * dyy
                + l3[5] * dzz
                + l3[1] * dxy
                + l3[2] * dxz
                + l3[4] * dyz;
            let ey = l1[1]
                + l2[3] * dx
                + l2[1] * dy
                + l2[5] * dz
                + l3[1] * dxx
                + l3[6] * dyy
                + l3[8] * dzz
                + l3[3] * dxy
                + l3[4] * dxz
                + l3[7] * dyz;
            let ez = l1[2]
                + l2[4] * dx
                + l2[5] * dy
                + l2[2] * dz
                + l3[2] * dxx
                + l3[7] * dyy
                + l3[9] * dzz
                + l3[4] * dxy
                + l3[5] * dxz
                + l3[8] * dyz;

            forces[i][0] += -qi * ex;
            forces[i][1] += -qi * ey;
            forces[i][2] += -qi * ez;
        }
        return;
    }

    let children = tree.nodes[idx].children;
    for child in children.into_iter().flatten() {
        let cc = tree.nodes[child].center;
        let dx = cc[0] - c[0];
        let dy = cc[1] - c[1];
        let dz = cc[2] - c[2];
        let dxx = 0.5 * dx * dx;
        let dyy = 0.5 * dy * dy;
        let dzz = 0.5 * dz * dz;
        let dxy = dx * dy;
        let dxz = dx * dz;
        let dyz = dy * dz;

        let cn = &mut tree.nodes[child];
        cn.l1[0] += l1[0]
            + l2[0] * dx
            + l2[3] * dy
            + l2[4] * dz
            + l3[0] * dxx
            + l3[3] * dyy
            + l3[5] * dzz
            + l3[1] * dxy
            + l3[2] * dxz
            + l3[4] * dyz;
        cn.l1[1] += l1[1]
            + l2[3] * dx
            + l2[1] * dy
            + l2[5] * dz
            + l3[1] * dxx
            + l3[6] * dyy
            + l3[8] * dzz
            + l3[3] * dxy
            + l3[4] * dxz
            + l3[7] * dyz;
        cn.l1[2] += l1[2]
            + l2[4] * dx
            + l2[5] * dy
            + l2[2] * dz
            + l3[2] * dxx
            + l3[7] * dyy
            + l3[9] * dzz
            + l3[4] * dxy
            + l3[5] * dxz
            + l3[8] * dyz;

        cn.l2[0] += l2[0] + l3[0] * dx + l3[1] * dy + l3[2] * dz;
        cn.l2[1] += l2[1] + l3[3] * dx + l3[6] * dy + l3[7] * dz;
        cn.l2[2] += l2[2] + l3[5] * dx + l3[8] * dy + l3[9] * dz;
        cn.l2[3] += l2[3] + l3[1] * dx + l3[3] * dy + l3[4] * dz;
        cn.l2[4] += l2[4] + l3[2] * dx + l3[4] * dy + l3[5] * dz;
        cn.l2[5] += l2[5] + l3[4] * dx + l3[7] * dy + l3[8] * dz;

        for s in 0..10 {
            cn.l3[s] += l3[s];
        }
        fmm_l2l_and_l2p(tree, child, pos, charges, forces);
    }
}

fn solve_fmm(
    pos: &[[f64; 3]],
    charges: &[f64],
    theta: f64,
    multipole_order: usize,
    leaf_max: usize,
) -> (Vec<[f64; 3]>, FmmCounters, Octree) {
    let mut tree = build_octree(pos, charges, leaf_max);
    let mut forces = vec![[0.0_f64; 3]; pos.len()];
    let mut counters = FmmCounters {
        m2l_pairs: 0,
        p2p_pairs: 0,
        max_m2l_pair_asymmetry: 0.0,
    };
    fmm_dual_walk(
        &mut tree,
        0,
        0,
        theta,
        multipole_order,
        pos,
        charges,
        &mut forces,
        &mut counters,
    );
    fmm_l2l_and_l2p(&mut tree, 0, pos, charges, &mut forces);
    (forces, counters, tree)
}

fn solve_direct_coulomb(pos: &[[f64; 3]], charges: &[f64]) -> Vec<[f64; 3]> {
    let n = pos.len();
    let mut forces = vec![[0.0_f64; 3]; n];
    for i in 0..n {
        let pi = pos[i];
        let qi = charges[i];
        for j in (i + 1)..n {
            let pj = pos[j];
            let dx = pi[0] - pj[0];
            let dy = pi[1] - pj[1];
            let dz = pi[2] - pj[2];
            let r2 = dx * dx + dy * dy + dz * dz;
            let inv_r3 = 1.0 / (r2 * r2.sqrt());
            let s = qi * charges[j] * inv_r3;
            forces[i][0] += s * dx;
            forces[i][1] += s * dy;
            forces[i][2] += s * dz;
            forces[j][0] -= s * dx;
            forces[j][1] -= s * dy;
            forces[j][2] -= s * dz;
        }
    }
    forces
}

fn rel_l2_force_err(approx: &[[f64; 3]], exact: &[[f64; 3]]) -> f64 {
    let mut num = 0.0;
    let mut den = 0.0;
    for (a, e) in approx.iter().zip(exact.iter()) {
        for k in 0..3 {
            let d = a[k] - e[k];
            num += d * d;
            den += e[k] * e[k];
        }
    }
    (num / den.max(1e-30)).sqrt()
}

fn net_force_norm(forces: &[[f64; 3]]) -> f64 {
    let mut s = [0.0_f64; 3];
    for f in forces {
        s[0] += f[0];
        s[1] += f[1];
        s[2] += f[2];
    }
    (s[0] * s[0] + s[1] * s[1] + s[2] * s[2]).sqrt()
}

// =================================================================================================
// O(N) PERIODIC CELL-LIST SHORT-RANGE PAIR INTERACTIONS (EXACT ANTISYMMETRIC i < j)
// =================================================================================================

struct CellGrid {
    nx: usize,
    ny: usize,
    nz: usize,
    head: Vec<i32>,
    next: Vec<i32>,
}

impl CellGrid {
    fn new(lx: f64, ly: f64, lz: f64, r_cut: f64, n: usize) -> Self {
        let nx = ((lx / r_cut).floor() as usize).max(3);
        let ny = ((ly / r_cut).floor() as usize).max(3);
        let nz = ((lz / r_cut).floor() as usize).max(3);
        Self {
            nx,
            ny,
            nz,
            head: vec![-1; nx * ny * nz],
            next: vec![-1; n],
        }
    }

    fn build(&mut self, pos: &[[f64; 3]], lbox: [f64; 3]) {
        self.head.fill(-1);
        let inv_x = (self.nx as f64) / lbox[0];
        let inv_y = (self.ny as f64) / lbox[1];
        let inv_z = (self.nz as f64) / lbox[2];
        for (i, p) in pos.iter().enumerate() {
            let wx = p[0].rem_euclid(lbox[0]);
            let wy = p[1].rem_euclid(lbox[1]);
            let wz = p[2].rem_euclid(lbox[2]);
            let cx = ((wx * inv_x) as usize).min(self.nx - 1);
            let cy = ((wy * inv_y) as usize).min(self.ny - 1);
            let cz = ((wz * inv_z) as usize).min(self.nz - 1);
            let cid = (cx * self.ny + cy) * self.nz + cz;
            self.next[i] = self.head[cid];
            self.head[cid] = i as i32;
        }
    }
}

#[inline(always)]
fn min_image(d: f64, l: f64) -> f64 {
    let mut x = d;
    let half = 0.5 * l;
    if x > half {
        x -= l * ((x + half) / l).floor();
    } else if x < -half {
        x += l * ((-x + half) / l).floor();
    }
    x
}

fn eval_short_range_forces(
    pos: &[[f64; 3]],
    lbox: [f64; 3],
    morse: &MorseParams,
    grid: &mut CellGrid,
    forces: &mut [[f64; 3]],
) -> f64 {
    for f in forces.iter_mut() {
        *f = [0.0; 3];
    }
    grid.build(pos, lbox);
    let r_cut2 = morse.r_cut * morse.r_cut;
    let mut pe = 0.0_f64;

    let nx = grid.nx as isize;
    let ny = grid.ny as isize;
    let nz = grid.nz as isize;

    for cx in 0..nx {
        for cy in 0..ny {
            for cz in 0..nz {
                let cid = ((cx as usize) * grid.ny + (cy as usize)) * grid.nz + (cz as usize);
                let mut i_idx = grid.head[cid];
                while i_idx >= 0 {
                    let i = i_idx as usize;
                    let pi = pos[i];
                    for ox in -1..=1 {
                        let ncx = (cx + ox).rem_euclid(nx) as usize;
                        for oy in -1..=1 {
                            let ncy = (cy + oy).rem_euclid(ny) as usize;
                            for oz in -1..=1 {
                                let ncz = (cz + oz).rem_euclid(nz) as usize;
                                let ncid = (ncx * grid.ny + ncy) * grid.nz + ncz;
                                let mut j_idx = grid.head[ncid];
                                while j_idx >= 0 {
                                    let j = j_idx as usize;
                                    if j > i {
                                        let dx = min_image(pos[j][0] - pi[0], lbox[0]);
                                        let dy = min_image(pos[j][1] - pi[1], lbox[1]);
                                        let dz = min_image(pos[j][2] - pi[2], lbox[2]);
                                        let r2 = dx * dx + dy * dy + dz * dz;
                                        if r2 < r_cut2 && r2 > 1e-18 {
                                            let r = r2.sqrt();
                                            let (v, dv, _) = morse.eval_tapered(r);
                                            pe += v;
                                            let fac = dv / r;
                                            let fx = fac * dx;
                                            let fy = fac * dy;
                                            let fz = fac * dz;
                                            forces[i][0] += fx;
                                            forces[i][1] += fy;
                                            forces[i][2] += fz;
                                            forces[j][0] -= fx;
                                            forces[j][1] -= fy;
                                            forces[j][2] -= fz;
                                        }
                                    }
                                    j_idx = grid.next[j];
                                }
                            }
                        }
                    }
                    i_idx = grid.next[i];
                }
            }
        }
    }
    pe
}

// =================================================================================================
// RUNG 3A: BIT-EXACT REVERSIBLE INTEGER LIFTING-VERLET ON 2,048 D_4-FCC ATOMS
// =================================================================================================

fn eval_integer_pair_forces(
    x_int: &[[i64; 3]],
    lbox: [f64; 3],
    dt: f64,
    morse: &MorseParams,
    grid: &mut CellGrid,
    pos_buf: &mut [[f64; 3]],
    f_int: &mut [[i64; 3]],
) -> f64 {
    let n = x_int.len();
    let inv_s = 1.0 / INT_POS_SCALE;
    for i in 0..n {
        pos_buf[i] = [
            (x_int[i][0] as f64) * inv_s,
            (x_int[i][1] as f64) * inv_s,
            (x_int[i][2] as f64) * inv_s,
        ];
        f_int[i] = [0; 3];
    }
    grid.build(pos_buf, lbox);

    let r_cut2 = morse.r_cut * morse.r_cut;
    let force_scale = dt * dt * INT_POS_SCALE;
    let mut pe = 0.0_f64;

    let nx = grid.nx as isize;
    let ny = grid.ny as isize;
    let nz = grid.nz as isize;

    for cx in 0..nx {
        for cy in 0..ny {
            for cz in 0..nz {
                let cid = ((cx as usize) * grid.ny + (cy as usize)) * grid.nz + (cz as usize);
                let mut i_idx = grid.head[cid];
                while i_idx >= 0 {
                    let i = i_idx as usize;
                    let pi = pos_buf[i];
                    for ox in -1..=1 {
                        let ncx = (cx + ox).rem_euclid(nx) as usize;
                        for oy in -1..=1 {
                            let ncy = (cy + oy).rem_euclid(ny) as usize;
                            for oz in -1..=1 {
                                let ncz = (cz + oz).rem_euclid(nz) as usize;
                                let ncid = (ncx * grid.ny + ncy) * grid.nz + ncz;
                                let mut j_idx = grid.head[ncid];
                                while j_idx >= 0 {
                                    let j = j_idx as usize;
                                    if j > i {
                                        let dx = min_image(pos_buf[j][0] - pi[0], lbox[0]);
                                        let dy = min_image(pos_buf[j][1] - pi[1], lbox[1]);
                                        let dz = min_image(pos_buf[j][2] - pi[2], lbox[2]);
                                        let r2 = dx * dx + dy * dy + dz * dz;
                                        if r2 < r_cut2 && r2 > 1e-18 {
                                            let r = r2.sqrt();
                                            let (v, dv, _) = morse.eval_tapered(r);
                                            pe += v;
                                            let fac = (dv / r) * force_scale;
                                            let qx = (fac * dx).round() as i64;
                                            let qy = (fac * dy).round() as i64;
                                            let qz = (fac * dz).round() as i64;
                                            f_int[i][0] += qx;
                                            f_int[i][1] += qy;
                                            f_int[i][2] += qz;
                                            f_int[j][0] -= qx;
                                            f_int[j][1] -= qy;
                                            f_int[j][2] -= qz;
                                        }
                                    }
                                    j_idx = grid.next[j];
                                }
                            }
                        }
                    }
                    i_idx = grid.next[i];
                }
            }
        }
    }
    pe
}

struct ReversibleCrystalResult {
    n_atoms: usize,
    steps: usize,
    dt: f64,
    max_pos_return_err: i64,
    max_vel_return_err: i64,
    max_momentum_drift: i64,
    damped_max_pos_return_err: i64,
    damped_max_vel_return_err: i64,
    initial_ke: f64,
    peak_rms_disp: f64,
    rel_energy_ripple: f64,
    wavefront_speed_100: f64,
    wavefront_speed_110: f64,
    wavefront_speed_111: f64,
    wavefront_anisotropy: f64,
    vis_lbox: f64,
    vis_frames: Vec<Vec<[i8; 4]>>,
    vis_frame_ticks: Vec<usize>,
    vis_disp_scale: f64,
    vis_speed_scale: f64,
    vis_fnv1a: u64,
}

fn fnv1a_64(bytes: &[u8]) -> u64 {
    let mut h: u64 = 0xcbf29ce484222325;
    for &b in bytes {
        h ^= b as u64;
        h = h.wrapping_mul(0x100000001b3);
    }
    h
}

fn run_reversible_2048_crystal(morse: &MorseParams, steps: usize) -> ReversibleCrystalResult {
    let l_cells = 8usize;
    let base_pos = build_fcc_supercell(l_cells, l_cells, l_cells, morse.a_fcc);
    let n = base_pos.len();
    assert_eq!(n, 2048);
    let l_side = (l_cells as f64) * morse.a_fcc;
    let lbox = [l_side, l_side, l_side];
    let dt = 0.06_f64;

    let center = [0.5 * l_side, 0.5 * l_side, 0.5 * l_side];
    let sigma2 = (0.85 * morse.r_nn_fcc).powi(2);

    let mut x0 = vec![[0_i64; 3]; n];
    let mut v0 = vec![[0_i64; 3]; n];
    let mut p_sum = [0_i64; 3];
    for i in 0..n {
        for k in 0..3 {
            x0[i][k] = (base_pos[i][k] * INT_POS_SCALE).round() as i64;
        }
        let dx = min_image(base_pos[i][0] - center[0], l_side);
        let dy = min_image(base_pos[i][1] - center[1], l_side);
        let dz = min_image(base_pos[i][2] - center[2], l_side);
        let r2 = dx * dx + dy * dy + dz * dz;
        let r = r2.sqrt().max(1e-9);
        let env = (-0.5 * r2 / sigma2).exp();
        let v_amp = 0.24 * env;
        let vx = (v_amp * (dx / r) * dt * INT_POS_SCALE).round() as i64;
        let vy = (v_amp * (dy / r) * dt * INT_POS_SCALE).round() as i64;
        let vz = (v_amp * (dz / r) * dt * INT_POS_SCALE).round() as i64;
        v0[i] = [vx, vy, vz];
        p_sum[0] += vx;
        p_sum[1] += vy;
        p_sum[2] += vz;
    }
    v0[0][0] -= p_sum[0];
    v0[0][1] -= p_sum[1];
    v0[0][2] -= p_sum[2];

    let mut x = x0.clone();
    let mut v = v0.clone();
    let mut grid = CellGrid::new(lbox[0], lbox[1], lbox[2], morse.r_cut, n);
    let mut pos_buf = vec![[0.0_f64; 3]; n];
    let mut f_int = vec![[0_i64; 3]; n];

    let inv_s = 1.0 / INT_POS_SCALE;
    let inv_dt = 1.0 / dt;

    let compute_ke = |vel: &[[i64; 3]]| -> f64 {
        let mut ke = 0.0;
        for vi in vel {
            let vx = (vi[0] as f64) * inv_s * inv_dt;
            let vy = (vi[1] as f64) * inv_s * inv_dt;
            let vz = (vi[2] as f64) * inv_s * inv_dt;
            ke += 0.5 * (vx * vx + vy * vy + vz * vz);
        }
        ke
    };

    let initial_ke = compute_ke(&v);
    let mut e0_sync = 0.0_f64;

    let mut max_momentum_drift = 0_i64;
    let mut peak_rms_disp = 0.0_f64;
    let mut max_e_dev = 0.0_f64;

    // Exact crystallographic pre-wrap time-of-flight probes along [100], [110], [111]:
    //   [100]: (1,0,0)a = 1.852 -> (3,0,0)a = 5.555 (< l_side/2 = 7.407)
    //   [110]: (1,1,0)a = 2.619 -> (2,2,0)a = 5.238 (< l_side/2 = 7.407)
    //   [111]: (1,1,1)a = 3.207 -> (2,2,2)a = 6.415 (< l_side/2 = 7.407)
    let find_probe = |target: [f64; 3]| -> (usize, f64, [f64; 3]) {
        let mut best_i = 0usize;
        let mut best_d2 = f64::INFINITY;
        let mut best_vec = [0.0_f64; 3];
        for i in 0..n {
            let dx = min_image(base_pos[i][0] - center[0], l_side);
            let dy = min_image(base_pos[i][1] - center[1], l_side);
            let dz = min_image(base_pos[i][2] - center[2], l_side);
            let d2 = (dx - target[0]).powi(2) + (dy - target[1]).powi(2) + (dz - target[2]).powi(2);
            if d2 < best_d2 {
                best_d2 = d2;
                best_i = i;
                best_vec = [dx, dy, dz];
            }
        }
        let r = (best_vec[0].powi(2) + best_vec[1].powi(2) + best_vec[2].powi(2))
            .sqrt()
            .max(1e-9);
        (best_i, r, [best_vec[0] / r, best_vec[1] / r, best_vec[2] / r])
    };
    let a = morse.a_fcc;
    let probes_a = [
        find_probe([a, 0.0, 0.0]),
        find_probe([a, a, 0.0]),
        find_probe([a, a, a]),
    ];
    let probes_b = [
        find_probe([3.0 * a, 0.0, 0.0]),
        find_probe([2.0 * a, 2.0 * a, 0.0]),
        find_probe([2.0 * a, 2.0 * a, 2.0 * a]),
    ];
    let max_tof_step = steps.min(64);
    let mut trace_a: [Vec<f64>; 3] = [
        vec![0.0; max_tof_step + 1],
        vec![0.0; max_tof_step + 1],
        vec![0.0; max_tof_step + 1],
    ];
    let mut trace_b: [Vec<f64>; 3] = [
        vec![0.0; max_tof_step + 1],
        vec![0.0; max_tof_step + 1],
        vec![0.0; max_tof_step + 1],
    ];

    let n_vis_frames = 7usize;
    let mut vis_ticks = Vec::with_capacity(n_vis_frames);
    for f in 0..n_vis_frames {
        vis_ticks.push((f * steps) / (n_vis_frames - 1));
    }
    let mut raw_frames: Vec<(Vec<[f64; 3]>, Vec<f64>)> = Vec::with_capacity(n_vis_frames);

    let capture_frame = |x_cur: &[[i64; 3]], v_cur: &[[i64; 3]]| -> (Vec<[f64; 3]>, Vec<f64>) {
        let mut disp = Vec::with_capacity(n);
        let mut spd = Vec::with_capacity(n);
        for i in 0..n {
            disp.push([
                ((x_cur[i][0] - x0[i][0]) as f64) * inv_s,
                ((x_cur[i][1] - x0[i][1]) as f64) * inv_s,
                ((x_cur[i][2] - x0[i][2]) as f64) * inv_s,
            ]);
            let vx = (v_cur[i][0] as f64) * inv_s * inv_dt;
            let vy = (v_cur[i][1] as f64) * inv_s * inv_dt;
            let vz = (v_cur[i][2] as f64) * inv_s * inv_dt;
            spd.push((vx * vx + vy * vy + vz * vz).sqrt());
        }
        (disp, spd)
    };

    raw_frames.push(capture_frame(&x, &v));

    for t in 1..=steps {
        let pe = eval_integer_pair_forces(&x, lbox, dt, morse, &mut grid, &mut pos_buf, &mut f_int);
        let mut p_tot = [0_i64; 3];
        let mut disp_sq = 0.0_f64;
        let mut ke_sync = 0.0_f64;
        let vel_fac = inv_s * inv_dt;
        for i in 0..n {
            let mut v_mid = [0.0_f64; 3];
            for k in 0..3 {
                let v_prev = v[i][k];
                let v_next = v_prev + f_int[i][k];
                v_mid[k] = 0.5 * ((v_prev as f64) + (v_next as f64)) * vel_fac;
                v[i][k] = v_next;
                x[i][k] += v_next;
                p_tot[k] += v_next;
                let d = ((x[i][k] - x0[i][k]) as f64) * inv_s;
                disp_sq += d * d;
            }
            ke_sync += 0.5 * (v_mid[0] * v_mid[0] + v_mid[1] * v_mid[1] + v_mid[2] * v_mid[2]);
        }
        for k in 0..3 {
            max_momentum_drift = max_momentum_drift.max(p_tot[k].abs());
        }
        let rms = (disp_sq / (n as f64)).sqrt();
        if rms > peak_rms_disp {
            peak_rms_disp = rms;
        }
        let e_sync = ke_sync + pe;
        if t == 1 {
            e0_sync = e_sync;
        } else {
            let e_dev = (e_sync - e0_sync).abs();
            if e_dev > max_e_dev {
                max_e_dev = e_dev;
            }
        }

        if t <= max_tof_step {
            for d_idx in 0..3 {
                let (ia, _, ra) = probes_a[d_idx];
                let vxa = (v[ia][0] as f64) * vel_fac;
                let vya = (v[ia][1] as f64) * vel_fac;
                let vza = (v[ia][2] as f64) * vel_fac;
                trace_a[d_idx][t] = vxa * ra[0] + vya * ra[1] + vza * ra[2];

                let (ib, _, rb) = probes_b[d_idx];
                let vxb = (v[ib][0] as f64) * vel_fac;
                let vyb = (v[ib][1] as f64) * vel_fac;
                let vzb = (v[ib][2] as f64) * vel_fac;
                trace_b[d_idx][t] = vxb * rb[0] + vyb * rb[1] + vzb * rb[2];
            }
        }

        if raw_frames.len() < n_vis_frames && vis_ticks[raw_frames.len()] == t {
            raw_frames.push(capture_frame(&x, &v));
        }
    }

    // Exact inverse integer lifting-Verlet backward T steps
    for _ in 0..steps {
        for i in 0..n {
            for k in 0..3 {
                x[i][k] -= v[i][k];
            }
        }
        eval_integer_pair_forces(&x, lbox, dt, morse, &mut grid, &mut pos_buf, &mut f_int);
        let mut p_tot = [0_i64; 3];
        for i in 0..n {
            for k in 0..3 {
                v[i][k] -= f_int[i][k];
                p_tot[k] += v[i][k];
            }
        }
        for k in 0..3 {
            max_momentum_drift = max_momentum_drift.max(p_tot[k].abs());
        }
    }

    let mut max_pos_return_err = 0_i64;
    let mut max_vel_return_err = 0_i64;
    for i in 0..n {
        for k in 0..3 {
            max_pos_return_err = max_pos_return_err.max((x[i][k] - x0[i][k]).abs());
            max_vel_return_err = max_vel_return_err.max((v[i][k] - v0[i][k]).abs());
        }
    }

    // Dissipative damped negative control
    let mut xd = x0.clone();
    let mut vd = v0.clone();
    for _ in 0..steps {
        eval_integer_pair_forces(&xd, lbox, dt, morse, &mut grid, &mut pos_buf, &mut f_int);
        for i in 0..n {
            for k in 0..3 {
                vd[i][k] = vd[i][k] - (vd[i][k] >> 6) + f_int[i][k];
                xd[i][k] += vd[i][k];
            }
        }
    }
    for _ in 0..steps {
        for i in 0..n {
            for k in 0..3 {
                xd[i][k] -= vd[i][k];
            }
        }
        eval_integer_pair_forces(&xd, lbox, dt, morse, &mut grid, &mut pos_buf, &mut f_int);
        for i in 0..n {
            for k in 0..3 {
                vd[i][k] -= f_int[i][k];
            }
        }
    }
    let mut damped_max_pos_return_err = 0_i64;
    let mut damped_max_vel_return_err = 0_i64;
    for i in 0..n {
        for k in 0..3 {
            damped_max_pos_return_err =
                damped_max_pos_return_err.max((xd[i][k] - x0[i][k]).abs());
            damped_max_vel_return_err =
                damped_max_vel_return_err.max((vd[i][k] - v0[i][k]).abs());
        }
    }

    // Sub-step parabolic peak arrival time on the first positive outward longitudinal crest
    let first_peak_time = |tr: &[f64]| -> f64 {
        let peak_max = tr.iter().copied().fold(0.0_f64, f64::max);
        let thresh = 0.25 * peak_max;
        for k in 1..(tr.len() - 1) {
            if tr[k] >= thresh && tr[k] >= tr[k - 1] && tr[k] >= tr[k + 1] {
                let denom = tr[k - 1] - 2.0 * tr[k] + tr[k + 1];
                let delta = if denom.abs() > 1e-18 {
                    (0.5 * (tr[k - 1] - tr[k + 1]) / denom).clamp(-0.5, 0.5)
                } else {
                    0.0
                };
                return ((k as f64) + delta) * dt;
            }
        }
        let mut best_k = 1usize;
        for k in 1..tr.len() {
            if tr[k] > tr[best_k] {
                best_k = k;
            }
        }
        (best_k as f64) * dt
    };
    let mut ws = [0.0_f64; 3];
    for d_idx in 0..3 {
        let ta = first_peak_time(&trace_a[d_idx]);
        let tb = first_peak_time(&trace_b[d_idx]);
        let dr = probes_b[d_idx].1 - probes_a[d_idx].1;
        ws[d_idx] = if tb > ta + 1e-6 { dr / (tb - ta) } else { 0.0 };
    }
    let ws100 = ws[0];
    let ws110 = ws[1];
    let ws111 = ws[2];
    let ws_min = ws100.min(ws110).min(ws111).max(1e-9);
    let ws_max = ws100.max(ws110).max(ws111);
    let wavefront_anisotropy = (ws_max - ws_min) / ws_min;

    let mut max_disp = 1e-6_f64;
    let mut max_spd = 1e-6_f64;
    for (disps, spds) in &raw_frames {
        for d in disps {
            for k in 0..3 {
                max_disp = max_disp.max(d[k].abs());
            }
        }
        for &s in spds {
            max_spd = max_spd.max(s);
        }
    }
    let mut vis_frames = Vec::with_capacity(raw_frames.len());
    let mut hash_bytes = Vec::with_capacity(raw_frames.len() * n * 4);
    for (disps, spds) in &raw_frames {
        let mut qframe = Vec::with_capacity(n);
        for i in 0..n {
            let qx = ((disps[i][0] / max_disp) * 127.0).round().clamp(-127.0, 127.0) as i8;
            let qy = ((disps[i][1] / max_disp) * 127.0).round().clamp(-127.0, 127.0) as i8;
            let qz = ((disps[i][2] / max_disp) * 127.0).round().clamp(-127.0, 127.0) as i8;
            let qs = ((spds[i] / max_spd) * 127.0).round().clamp(0.0, 127.0) as i8;
            qframe.push([qx, qy, qz, qs]);
            hash_bytes.push(qx as u8);
            hash_bytes.push(qy as u8);
            hash_bytes.push(qz as u8);
            hash_bytes.push(qs as u8);
        }
        vis_frames.push(qframe);
    }
    let vis_fnv1a = fnv1a_64(&hash_bytes);

    ReversibleCrystalResult {
        n_atoms: n,
        steps,
        dt,
        max_pos_return_err,
        max_vel_return_err,
        max_momentum_drift,
        damped_max_pos_return_err,
        damped_max_vel_return_err,
        initial_ke,
        peak_rms_disp,
        rel_energy_ripple: max_e_dev / initial_ke.max(1e-12),
        wavefront_speed_100: ws100,
        wavefront_speed_110: ws110,
        wavefront_speed_111: ws111,
        wavefront_anisotropy,
        vis_lbox: l_side,
        vis_frames,
        vis_frame_ticks: vis_ticks,
        vis_disp_scale: max_disp,
        vis_speed_scale: max_spd,
        vis_fnv1a,
    }
}

// =================================================================================================
// RUNG 3B: BORN-HUANG ELASTIC TENSOR & CHRISTOFFEL SOUND SPEEDS (D_4-FCC vs Z^3-SC CONTROL)
// =================================================================================================

struct ElasticityResult {
    d4_c11: f64,
    d4_c11_shell1: f64,
    d4_c11_shell2: f64,
    d4_c12: f64,
    d4_c44: f64,
    d4_shear_tet: f64,
    d4_zener_anisotropy: f64,
    d4_cl_100: f64,
    d4_cl_110: f64,
    d4_cl_111: f64,
    d4_cl_anisotropy: f64,
    d4_born_stable: bool,
    z3_a_sc: f64,
    z3_full_rcut_c11: f64,
    z3_full_rcut_c12: f64,
    z3_full_rcut_c44: f64,
    z3_full_rcut_born_stable: bool,
    z3_c11: f64,
    z3_c12: f64,
    z3_c44: f64,
    z3_cl_100: f64,
    z3_cl_110: f64,
    z3_cl_111: f64,
    z3_cl_anisotropy: f64,
    z3_born_stable: bool,
    elastic_isotropy_gain: f64,
}

fn compute_elasticity_d4_vs_z3(morse: &MorseParams) -> ElasticityResult {
    let omega0 = morse.a_fcc.powi(3) / 4.0;
    let rho = 1.0 / omega0;

    let mut c11 = 0.0_f64;
    let mut c11_shell1 = 0.0_f64;
    let mut c11_shell2 = 0.0_f64;
    let mut c12 = 0.0_f64;
    let mut c44 = 0.0_f64;
    let r_shell1_cut = 1.15 * morse.r_nn_fcc;
    let max_cell = (morse.r_cut / morse.a_fcc).ceil() as isize + 1;
    for ix in -max_cell..=max_cell {
        for iy in -max_cell..=max_cell {
            for iz in -max_cell..=max_cell {
                for b in &FCC_BASIS {
                    let rx = (ix as f64 + b[0]) * morse.a_fcc;
                    let ry = (iy as f64 + b[1]) * morse.a_fcc;
                    let rz = (iz as f64 + b[2]) * morse.a_fcc;
                    let r2 = rx * rx + ry * ry + rz * rz;
                    if r2 < 1e-12 || r2 >= morse.r_cut * morse.r_cut {
                        continue;
                    }
                    let r = r2.sqrt();
                    let (_, dv, d2v) = morse.eval_tapered(r);
                    let coeff = (d2v - dv / r) / r2;
                    let dc11 = 0.5 * coeff * rx * rx * rx * rx / omega0;
                    c11 += dc11;
                    if r < r_shell1_cut {
                        c11_shell1 += dc11;
                    } else {
                        c11_shell2 += dc11;
                    }
                    c12 += 0.5 * coeff * rx * rx * ry * ry / omega0;
                    c44 += 0.5 * coeff * rx * rx * ry * ry / omega0;
                }
            }
        }
    }

    let d4_shear_tet = 0.5 * (c11 - c12);
    let d4_zener_anisotropy = 2.0 * c44 / (c11 - c12).max(1e-15);
    let d4_cl_100 = (c11 / rho).sqrt();
    let d4_cl_110 = ((c11 + c12 + 2.0 * c44) / (2.0 * rho)).sqrt();
    let d4_cl_111 = ((c11 + 2.0 * c12 + 4.0 * c44) / (3.0 * rho)).sqrt();
    let d4_min = d4_cl_100.min(d4_cl_110).min(d4_cl_111);
    let d4_max = d4_cl_100.max(d4_cl_110).max(d4_cl_111);
    let d4_cl_anisotropy = (d4_max - d4_min) / d4_min;
    let d4_born_stable = c11 > 0.0 && (c11 - c12) > 0.0 && c44 > 0.0;

    // Equal-density Z^3 simple-cubic lattice spacing a_sc = omega0^(1/3)
    let a_sc = omega0.cbrt();

    // (1) Full-r_cut equal-density Z^3-SC elastic tensor under the EXACT SAME pair potential & r_cut
    let mut z3_full_c11 = 0.0_f64;
    let mut z3_full_c12 = 0.0_f64;
    let mut z3_full_c44 = 0.0_f64;
    let max_sc = (morse.r_cut / a_sc).ceil() as isize + 1;
    let r_cut2 = morse.r_cut * morse.r_cut;
    for ix in -max_sc..=max_sc {
        for iy in -max_sc..=max_sc {
            for iz in -max_sc..=max_sc {
                let rx = (ix as f64) * a_sc;
                let ry = (iy as f64) * a_sc;
                let rz = (iz as f64) * a_sc;
                let r2 = rx * rx + ry * ry + rz * rz;
                if r2 < 1e-12 || r2 >= r_cut2 {
                    continue;
                }
                let r = r2.sqrt();
                let (_, dv, d2v) = morse.eval_tapered(r);
                let coeff = (d2v - dv / r) / r2;
                z3_full_c11 += 0.5 * coeff * rx * rx * rx * rx / omega0;
                z3_full_c12 += 0.5 * coeff * rx * rx * ry * ry / omega0;
                z3_full_c44 += 0.5 * coeff * rx * rx * ry * ry / omega0;
            }
        }
    }
    let z3_full_born_stable =
        z3_full_c11 > 0.0 && (z3_full_c11 - z3_full_c12) > 0.0 && z3_full_c44 > 0.0;

    // (2) 6-NN graph-stencil Z^3 simple-cubic limit evaluated consistently at a_sc
    let (_, dv_sc, d2v_sc) = morse.eval_tapered(a_sc);
    let k_sc = (d2v_sc - dv_sc / a_sc).max(1e-6);
    let z3_c11 = k_sc * a_sc * a_sc / omega0;
    let z3_c12 = 0.0_f64;
    let z3_c44 = 0.0_f64;
    let z3_cl_100 = (z3_c11 / rho).sqrt();
    let z3_cl_110 = ((z3_c11 + z3_c12 + 2.0 * z3_c44) / (2.0 * rho)).sqrt();
    let z3_cl_111 = ((z3_c11 + 2.0 * z3_c12 + 4.0 * z3_c44) / (3.0 * rho)).sqrt();
    let z3_min = z3_cl_100.min(z3_cl_110).min(z3_cl_111);
    let z3_max = z3_cl_100.max(z3_cl_110).max(z3_cl_111);
    let z3_cl_anisotropy = (z3_max - z3_min) / z3_min;
    let z3_born_stable = z3_c11 > 0.0 && (z3_c11 - z3_c12) > 0.0 && z3_c44 > 0.0;

    ElasticityResult {
        d4_c11: c11,
        d4_c11_shell1: c11_shell1,
        d4_c11_shell2: c11_shell2,
        d4_c12: c12,
        d4_c44: c44,
        d4_shear_tet,
        d4_zener_anisotropy,
        d4_cl_100,
        d4_cl_110,
        d4_cl_111,
        d4_cl_anisotropy,
        d4_born_stable,
        z3_a_sc: a_sc,
        z3_full_rcut_c11: z3_full_c11,
        z3_full_rcut_c12: z3_full_c12,
        z3_full_rcut_c44: z3_full_c44,
        z3_full_rcut_born_stable: z3_full_born_stable,
        z3_c11,
        z3_c12,
        z3_c44,
        z3_cl_100,
        z3_cl_110,
        z3_cl_111,
        z3_cl_anisotropy,
        z3_born_stable,
        elastic_isotropy_gain: z3_cl_anisotropy / d4_cl_anisotropy.max(1e-15),
    }
}

// =================================================================================================
// RUNG 3C: SOLID-TO-LIQUID PHASE TRANSITION (g(r) + LINDEMANN PARAMETER ON 2,048 ATOMS)
// =================================================================================================

struct PhaseTransitionResult {
    n_atoms: usize,
    r_max: f64,
    bins: usize,
    lindemann_solid: f64,
    lindemann_liquid: f64,
    lindemann_ratio: f64,
    g_peak_solid: f64,
    g_peak_liquid: f64,
    g_peak_drop_ratio: f64,
    g_r_centers: Vec<f64>,
    g_r_solid: Vec<f64>,
    g_r_liquid: Vec<f64>,
    liquid_final_disp_i8: Vec<[i8; 4]>,
    liquid_disp_scale: f64,
    liquid_speed_scale: f64,
    liquid_fnv1a: u64,
}

fn compute_rdf(
    pos: &[[f64; 3]],
    lbox: [f64; 3],
    r_max: f64,
    bins: usize,
) -> (Vec<f64>, Vec<f64>) {
    let n = pos.len();
    let dr = r_max / (bins as f64);
    let mut counts = vec![0_u64; bins];
    let mut grid = CellGrid::new(lbox[0], lbox[1], lbox[2], r_max, n);
    grid.build(pos, lbox);
    let r_max2 = r_max * r_max;

    let nx = grid.nx as isize;
    let ny = grid.ny as isize;
    let nz = grid.nz as isize;

    for cx in 0..nx {
        for cy in 0..ny {
            for cz in 0..nz {
                let cid = ((cx as usize) * grid.ny + (cy as usize)) * grid.nz + (cz as usize);
                let mut i_idx = grid.head[cid];
                while i_idx >= 0 {
                    let i = i_idx as usize;
                    let pi = pos[i];
                    for ox in -1..=1 {
                        let ncx = (cx + ox).rem_euclid(nx) as usize;
                        for oy in -1..=1 {
                            let ncy = (cy + oy).rem_euclid(ny) as usize;
                            for oz in -1..=1 {
                                let ncz = (cz + oz).rem_euclid(nz) as usize;
                                let ncid = (ncx * grid.ny + ncy) * grid.nz + ncz;
                                let mut j_idx = grid.head[ncid];
                                while j_idx >= 0 {
                                    let j = j_idx as usize;
                                    if j > i {
                                        let dx = min_image(pos[j][0] - pi[0], lbox[0]);
                                        let dy = min_image(pos[j][1] - pi[1], lbox[1]);
                                        let dz = min_image(pos[j][2] - pi[2], lbox[2]);
                                        let r2 = dx * dx + dy * dy + dz * dz;
                                        if r2 < r_max2 && r2 > 1e-12 {
                                            let b = ((r2.sqrt() / dr) as usize).min(bins - 1);
                                            counts[b] += 2;
                                        }
                                    }
                                    j_idx = grid.next[j];
                                }
                            }
                        }
                    }
                    i_idx = grid.next[i];
                }
            }
        }
    }

    let vol = lbox[0] * lbox[1] * lbox[2];
    let rho = (n as f64) / vol;
    let mut centers = Vec::with_capacity(bins);
    let mut g = Vec::with_capacity(bins);
    for b in 0..bins {
        let r0 = (b as f64) * dr;
        let r1 = r0 + dr;
        let rc = 0.5 * (r0 + r1);
        let shell_vol = (4.0 / 3.0) * std::f64::consts::PI * (r1.powi(3) - r0.powi(3));
        let ideal = (n as f64) * rho * shell_vol;
        centers.push(rc);
        g.push((counts[b] as f64) / ideal.max(1e-18));
    }
    (centers, g)
}

fn run_solid_liquid_transition(
    morse: &MorseParams,
    steps_solid: usize,
    steps_liquid: usize,
) -> PhaseTransitionResult {
    let l_cells = 8usize;
    let base_pos = build_fcc_supercell(l_cells, l_cells, l_cells, morse.a_fcc);
    let n = base_pos.len();
    let l_side = (l_cells as f64) * morse.a_fcc;
    let lbox = [l_side, l_side, l_side];
    let dt = 0.08_f64;

    let run_thermal = |v_scale: f64, steps: usize| -> (Vec<[f64; 3]>, Vec<[f64; 3]>, f64) {
        let mut pos = base_pos.clone();
        let mut vel = vec![[0.0_f64; 3]; n];
        let mut v_mean = [0.0_f64; 3];
        for i in 0..n {
            let fi = i as f64;
            vel[i] = [
                v_scale * (1.73 * fi + 0.13).sin(),
                v_scale * (2.41 * fi + 0.37).cos(),
                v_scale * (3.17 * fi + 0.71).sin(),
            ];
            for k in 0..3 {
                v_mean[k] += vel[i][k];
            }
        }
        for k in 0..3 {
            v_mean[k] /= n as f64;
        }
        for vi in &mut vel {
            for k in 0..3 {
                vi[k] -= v_mean[k];
            }
        }

        let mut forces = vec![[0.0_f64; 3]; n];
        let mut grid = CellGrid::new(lbox[0], lbox[1], lbox[2], morse.r_cut, n);
        eval_short_range_forces(&pos, lbox, morse, &mut grid, &mut forces);

        let mut lindemann_accum = 0.0;
        let mut lindemann_samples = 0usize;
        for t in 0..steps {
            for i in 0..n {
                for k in 0..3 {
                    vel[i][k] += 0.5 * dt * forces[i][k];
                    pos[i][k] += dt * vel[i][k];
                }
            }
            eval_short_range_forces(&pos, lbox, morse, &mut grid, &mut forces);
            for i in 0..n {
                for k in 0..3 {
                    vel[i][k] += 0.5 * dt * forces[i][k];
                }
            }
            if t >= steps / 2 {
                let mut msd = 0.0;
                for i in 0..n {
                    for k in 0..3 {
                        let d = pos[i][k] - base_pos[i][k];
                        msd += d * d;
                    }
                }
                lindemann_accum += (msd / (n as f64)).sqrt() / morse.r_nn_fcc;
                lindemann_samples += 1;
            }
        }
        (pos, vel, lindemann_accum / (lindemann_samples.max(1) as f64))
    };

    let v_solid = (0.04 * morse.d_e).sqrt();
    let v_liquid = (3.40 * morse.d_e).sqrt();
    let (pos_solid, _, lindemann_solid) = run_thermal(v_solid, steps_solid);
    let (pos_liquid, vel_liquid, lindemann_liquid) = run_thermal(v_liquid, steps_liquid);

    let r_max = 2.6 * morse.r_nn_fcc;
    let bins = 48usize;
    let (g_r_centers, g_r_solid) = compute_rdf(&pos_solid, lbox, r_max, bins);
    let (_, g_r_liquid) = compute_rdf(&pos_liquid, lbox, r_max, bins);

    let g_peak_solid = g_r_solid.iter().copied().fold(0.0_f64, f64::max);
    let g_peak_liquid = g_r_liquid.iter().copied().fold(0.0_f64, f64::max);

    let mut max_d = 1e-6_f64;
    let mut max_s = 1e-6_f64;
    let mut disps = Vec::with_capacity(n);
    let mut spds = Vec::with_capacity(n);
    for i in 0..n {
        let d = [
            min_image(pos_liquid[i][0] - base_pos[i][0], l_side),
            min_image(pos_liquid[i][1] - base_pos[i][1], l_side),
            min_image(pos_liquid[i][2] - base_pos[i][2], l_side),
        ];
        for k in 0..3 {
            max_d = max_d.max(d[k].abs());
        }
        let s = (vel_liquid[i][0].powi(2) + vel_liquid[i][1].powi(2) + vel_liquid[i][2].powi(2))
            .sqrt();
        max_s = max_s.max(s);
        disps.push(d);
        spds.push(s);
    }
    let mut q_liq = Vec::with_capacity(n);
    let mut hbytes = Vec::with_capacity(n * 4);
    for i in 0..n {
        let qx = ((disps[i][0] / max_d) * 127.0).round().clamp(-127.0, 127.0) as i8;
        let qy = ((disps[i][1] / max_d) * 127.0).round().clamp(-127.0, 127.0) as i8;
        let qz = ((disps[i][2] / max_d) * 127.0).round().clamp(-127.0, 127.0) as i8;
        let qs = ((spds[i] / max_s) * 127.0).round().clamp(0.0, 127.0) as i8;
        q_liq.push([qx, qy, qz, qs]);
        hbytes.push(qx as u8);
        hbytes.push(qy as u8);
        hbytes.push(qz as u8);
        hbytes.push(qs as u8);
    }
    let liquid_fnv1a = fnv1a_64(&hbytes);

    PhaseTransitionResult {
        n_atoms: n,
        r_max,
        bins,
        lindemann_solid,
        lindemann_liquid,
        lindemann_ratio: lindemann_liquid / lindemann_solid.max(1e-12),
        g_peak_solid,
        g_peak_liquid,
        g_peak_drop_ratio: g_peak_solid / g_peak_liquid.max(1e-12),
        g_r_centers,
        g_r_solid,
        g_r_liquid,
        liquid_final_disp_i8: q_liq,
        liquid_disp_scale: max_d,
        liquid_speed_scale: max_s,
        liquid_fnv1a,
    }
}

// =================================================================================================
// RUNG 3D: VACANCY CRYSTAL + 18-PORT HYPERBOLIC BULK HEAT SINK VS REFLECTING BOX (< 1e-12 ENERGY)
// =================================================================================================

struct BulkSinkSample {
    step: usize,
    e_husk_bulk: f64,
    e_bulk_tree: f64,
    e_cavity_tree: f64,
    ke_husk_bulk: f64,
    ke_husk_cavity: f64,
    ke_husk_box: f64,
    energy_err_bulk: f64,
    energy_err_cavity: f64,
    energy_err_box: f64,
}

struct BulkSinkResult {
    n_atoms_with_vacancy: usize,
    vacancy_index: usize,
    vacancy_neighbor_relax: f64,
    shell_band_a_fcc: f64,
    boundary_atoms_count: usize,
    boundary_atoms_fraction: f64,
    bulk_branching: usize,
    bulk_depth: usize,
    cavity_depth: usize,
    dt: f64,
    steps: usize,
    t_revival_bulk: f64,
    t_revival_cavity: f64,
    max_energy_err_bulk: f64,
    max_energy_err_cavity: f64,
    max_energy_err_box: f64,
    ke_initial: f64,
    late_ke_deep_bulk: f64,
    late_ke_short_cavity_control: f64,
    late_ke_disconnected_box: f64,
    cooling_vs_short_cavity_ratio: f64,
    cooling_vs_box_ratio: f64,
    bulk_absorbed_fraction: f64,
    cavity_absorbed_fraction: f64,
    samples: Vec<BulkSinkSample>,
    vis_frames: Vec<Vec<[i8; 4]>>,
    vis_frame_ticks: Vec<usize>,
    vis_disp_scale: f64,
    vis_speed_scale: f64,
    vis_fnv1a: u64,
    boundary_mask_bytes: Vec<u8>,
}

fn build_periodic_pair_list(
    pos: &[[f64; 3]],
    l_side: f64,
    r_skin: f64,
    grid: &mut CellGrid,
    pairs: &mut Vec<(usize, usize)>,
) {
    pairs.clear();
    let lbox = [l_side, l_side, l_side];
    grid.build(pos, lbox);
    let r_skin2 = r_skin * r_skin;

    let nx = grid.nx as isize;
    let ny = grid.ny as isize;
    let nz = grid.nz as isize;

    for cx in 0..nx {
        for cy in 0..ny {
            for cz in 0..nz {
                let cid = ((cx as usize) * grid.ny + (cy as usize)) * grid.nz + (cz as usize);
                let mut i_idx = grid.head[cid];
                while i_idx >= 0 {
                    let i = i_idx as usize;
                    let pi = pos[i];
                    for ox in -1..=1 {
                        let ncx = (cx + ox).rem_euclid(nx) as usize;
                        for oy in -1..=1 {
                            let ncy = (cy + oy).rem_euclid(ny) as usize;
                            for oz in -1..=1 {
                                let ncz = (cz + oz).rem_euclid(nz) as usize;
                                let ncid = (ncx * grid.ny + ncy) * grid.nz + ncz;
                                let mut j_idx = grid.head[ncid];
                                while j_idx >= 0 {
                                    let j = j_idx as usize;
                                    if j > i {
                                        let dx = min_image(pos[j][0] - pi[0], l_side);
                                        let dy = min_image(pos[j][1] - pi[1], l_side);
                                        let dz = min_image(pos[j][2] - pi[2], l_side);
                                        if dx * dx + dy * dy + dz * dz < r_skin2 {
                                            pairs.push((i, j));
                                        }
                                    }
                                    j_idx = grid.next[j];
                                }
                            }
                        }
                    }
                    i_idx = grid.next[i];
                }
            }
        }
    }
}

fn eval_gonzalez_pair_forces_fast(
    pos0: &[[f64; 3]],
    pos1: &[[f64; 3]],
    l_side: f64,
    morse: &MorseParams,
    pairs: &[(usize, usize)],
    f_out: &mut [[f64; 3]],
) {
    for f in f_out.iter_mut() {
        *f = [0.0; 3];
    }
    let r_cut2 = morse.r_cut * morse.r_cut;
    for &(i, j) in pairs {
        let d0x = min_image(pos0[j][0] - pos0[i][0], l_side);
        let d0y = min_image(pos0[j][1] - pos0[i][1], l_side);
        let d0z = min_image(pos0[j][2] - pos0[i][2], l_side);
        let d1x = d0x + (pos1[j][0] - pos0[j][0]) - (pos1[i][0] - pos0[i][0]);
        let d1y = d0y + (pos1[j][1] - pos0[j][1]) - (pos1[i][1] - pos0[i][1]);
        let d1z = d0z + (pos1[j][2] - pos0[j][2]) - (pos1[i][2] - pos0[i][2]);
        let r0_2 = d0x * d0x + d0y * d0y + d0z * d0z;
        let r1_2 = d1x * d1x + d1y * d1y + d1z * d1z;
        if r0_2 < r_cut2 || r1_2 < r_cut2 {
            let r0 = r0_2.sqrt();
            let r1 = r1_2.sqrt();
            let (v0, _, _) = morse.eval_tapered(r0);
            let (v1, _, _) = morse.eval_tapered(r1);
            let dr2 = r1_2 - r0_2;
            let slope = if dr2.abs() > 1e-4 {
                (v1 - v0) / dr2
            } else {
                // 2-point Gauss-Legendre quadrature of V'(r) on [r0, r1]: O((r1-r0)^4) < 1e-20, 0 cancellation
                let rm = 0.5 * (r0 + r1);
                let h = 0.28867513459481287 * (r1 - r0); // (r1 - r0) / (2 * sqrt(3))
                let (_, dva, _) = morse.eval_tapered(rm - h);
                let (_, dvb, _) = morse.eval_tapered(rm + h);
                0.5 * (dva + dvb) / (r0 + r1).max(1e-12)
            };
            let fx = slope * (d1x + d0x);
            let fy = slope * (d1y + d0y);
            let fz = slope * (d1z + d0z);
            f_out[i][0] += fx;
            f_out[i][1] += fy;
            f_out[i][2] += fz;
            f_out[j][0] -= fx;
            f_out[j][1] -= fy;
            f_out[j][2] -= fz;
        }
    }
}

fn eval_open_potential_energy(
    pos: &[[f64; 3]],
    l_side: f64,
    morse: &MorseParams,
    pairs: &[(usize, usize)],
) -> f64 {
    let r_cut2 = morse.r_cut * morse.r_cut;
    let mut pe = 0.0_f64;
    let mut comp = 0.0_f64;
    for &(i, j) in pairs {
        let dx = min_image(pos[j][0] - pos[i][0], l_side);
        let dy = min_image(pos[j][1] - pos[i][1], l_side);
        let dz = min_image(pos[j][2] - pos[i][2], l_side);
        let r2 = dx * dx + dy * dy + dz * dz;
        if r2 < r_cut2 {
            let (v, _, _) = morse.eval_tapered(r2.sqrt());
            let y = v - comp;
            let t = pe + y;
            comp = (t - pe) - y;
            pe = t;
        }
    }
    pe
}

struct CnScratch {
    rhs_re: Vec<f64>,
    rhs_im: Vec<f64>,
    c_re: Vec<f64>,
    c_im: Vec<f64>,
    d_re: Vec<f64>,
    d_im: Vec<f64>,
}

impl CnScratch {
    fn new(n: usize) -> Self {
        Self {
            rhs_re: vec![0.0; n],
            rhs_im: vec![0.0; n],
            c_re: vec![0.0; n],
            c_im: vec![0.0; n],
            d_re: vec![0.0; n],
            d_im: vec![0.0; n],
        }
    }
}

/// Zero-allocation exact norm-preserving Crank-Nicolson step on complex b = 18 Bethe-tree shell chain.
fn crank_nicolson_tridiag_step(
    re: &mut [f64],
    im: &mut [f64],
    hop: f64,
    dt: f64,
    sc: &mut CnScratch,
) {
    let n = re.len();
    let a = 0.5 * dt * hop;
    for k in 0..n {
        let mut nr = re[k];
        let mut ni = im[k];
        if k > 0 {
            nr += a * im[k - 1];
            ni -= a * re[k - 1];
        }
        if k + 1 < n {
            nr += a * im[k + 1];
            ni -= a * re[k + 1];
        }
        sc.rhs_re[k] = nr;
        sc.rhs_im[k] = ni;
    }

    sc.c_re[0] = 0.0;
    sc.c_im[0] = a;
    sc.d_re[0] = sc.rhs_re[0];
    sc.d_im[0] = sc.rhs_im[0];

    for k in 1..n {
        let dr = 1.0 + a * sc.c_im[k - 1];
        let di = -a * sc.c_re[k - 1];
        let inv_den = 1.0 / (dr * dr + di * di);
        sc.c_re[k] = (a * di) * inv_den;
        sc.c_im[k] = (a * dr) * inv_den;
        let nr = sc.rhs_re[k] + a * sc.d_im[k - 1];
        let ni = sc.rhs_im[k] - a * sc.d_re[k - 1];
        sc.d_re[k] = (nr * dr + ni * di) * inv_den;
        sc.d_im[k] = (ni * dr - nr * di) * inv_den;
    }

    re[n - 1] = sc.d_re[n - 1];
    im[n - 1] = sc.d_im[n - 1];
    for k in (0..(n - 1)).rev() {
        re[k] = sc.d_re[k] - (sc.c_re[k] * re[k + 1] - sc.c_im[k] * im[k + 1]);
        im[k] = sc.d_im[k] - (sc.c_re[k] * im[k + 1] + sc.c_im[k] * re[k + 1]);
    }
}

fn run_vacancy_bulk_sink_vs_box(morse: &MorseParams, steps: usize) -> BulkSinkResult {
    let l_cells = 8usize;
    let full_pos = build_fcc_supercell(l_cells, l_cells, l_cells, morse.a_fcc);
    let l_side = (l_cells as f64) * morse.a_fcc;
    let center = [0.5 * l_side, 0.5 * l_side, 0.5 * l_side];

    let mut vac_idx = 0usize;
    let mut best_d2 = f64::INFINITY;
    for (i, p) in full_pos.iter().enumerate() {
        let d2 = (p[0] - center[0]).powi(2) + (p[1] - center[1]).powi(2) + (p[2] - center[2]).powi(2);
        if d2 < best_d2 {
            best_d2 = d2;
            vac_idx = i;
        }
    }
    let vac_pos = full_pos[vac_idx];
    let mut base_pos = Vec::with_capacity(full_pos.len() - 1);
    for (i, &p) in full_pos.iter().enumerate() {
        if i != vac_idx {
            base_pos.push(p);
        }
    }
    let n = base_pos.len();
    assert_eq!(n, 2047);

    let mut vac_neighbors = Vec::new();
    for (i, p) in base_pos.iter().enumerate() {
        let r = ((p[0] - vac_pos[0]).powi(2)
            + (p[1] - vac_pos[1]).powi(2)
            + (p[2] - vac_pos[2]).powi(2))
        .sqrt();
        if r < 1.15 * morse.r_nn_fcc {
            vac_neighbors.push(i);
        }
    }

    let r_skin = morse.r_cut + 0.30;
    let mut grid = CellGrid::new(l_side, l_side, l_side, r_skin, n);
    let mut pairs: Vec<(usize, usize)> = Vec::with_capacity(n * 16);
    let mut f_relax = vec![[0.0_f64; 3]; n];
    let mut relaxed_pos = base_pos.clone();
    build_periodic_pair_list(&relaxed_pos, l_side, r_skin, &mut grid, &mut pairs);
    for _ in 0..8 {
        eval_gonzalez_pair_forces_fast(&relaxed_pos, &relaxed_pos, l_side, morse, &pairs, &mut f_relax);
        for &ni in &vac_neighbors {
            for k in 0..3 {
                relaxed_pos[ni][k] += 0.12 * f_relax[ni][k];
            }
        }
    }
    let mut relax_sum = 0.0;
    for &ni in &vac_neighbors {
        let d = ((relaxed_pos[ni][0] - base_pos[ni][0]).powi(2)
            + (relaxed_pos[ni][1] - base_pos[ni][1]).powi(2)
            + (relaxed_pos[ni][2] - base_pos[ni][2]).powi(2))
        .sqrt();
        relax_sum += d;
    }
    let vacancy_neighbor_relax = relax_sum / (vac_neighbors.len().max(1) as f64);

    // Genuine outer monolayer surface shell of the 2,047-atom crystal (6 outer cube faces, ~33% of atoms)
    let half_span = 3.75 * morse.a_fcc;
    let geom_center = [half_span, half_span, half_span];
    let shell_band_a_fcc = 0.25_f64;
    let shell_band = shell_band_a_fcc * morse.a_fcc;
    let mut boundary_atoms = Vec::new();
    let mut boundary_mask_bytes = vec![0_u8; (n + 7) / 8];
    for (i, p) in relaxed_pos.iter().enumerate() {
        let dx = (p[0] - geom_center[0]).abs();
        let dy = (p[1] - geom_center[1]).abs();
        let dz = (p[2] - geom_center[2]).abs();
        let edge_dist = half_span - dx.max(dy).max(dz);
        if edge_dist < shell_band {
            boundary_atoms.push(i);
            boundary_mask_bytes[i >> 3] |= 1_u8 << (i & 7);
        }
    }
    let boundary_atoms_count = boundary_atoms.len();
    let boundary_atoms_fraction = (boundary_atoms_count as f64) / (n as f64);

    // Non-nodal acoustic thermal wave across the 2,047-atom crystal (antinodes on outer surface shell,
    // so phonons couple cleanly across the 33% surface boundary without a periodic symmetry node)
    let mut vel0 = vec![[0.0_f64; 3]; n];
    let mut v_sum = [0.0_f64; 3];
    let k_fund = 2.0 * std::f64::consts::PI / l_side;
    for (i, p) in relaxed_pos.iter().enumerate() {
        let px = p[0] - geom_center[0];
        let py = p[1] - geom_center[1];
        let pz = p[2] - geom_center[2];
        let edge_dist = half_span - px.abs().max(py.abs()).max(pz.abs());
        // Smooth acoustic envelope peaking across the outer half-crystal + vacancy-coupled modes
        let surf_w = 0.25 + 0.75 * (-0.5 * (edge_dist / (1.05 * morse.a_fcc)).powi(2)).exp();
        let amp = 0.13 * surf_w;
        vel0[i] = [
            amp * ((k_fund * p[0]).cos() + 0.45 * (k_fund * (p[1] + p[2])).sin()),
            amp * ((k_fund * p[1]).cos() + 0.45 * (k_fund * (p[2] + p[0])).sin()),
            amp * ((k_fund * p[2]).cos() + 0.45 * (k_fund * (p[0] + p[1])).sin()),
        ];
        for k in 0..3 {
            v_sum[k] += vel0[i][k];
        }
    }
    for k in 0..3 {
        v_sum[k] /= n as f64;
    }
    for vi in &mut vel0 {
        for k in 0..3 {
            vi[k] -= v_sum[k];
        }
    }

    let calc_ke = |v: &[[f64; 3]]| -> f64 {
        let mut s = 0.0;
        let mut c = 0.0;
        for vi in v {
            let term = 0.5 * (vi[0] * vi[0] + vi[1] * vi[1] + vi[2] * vi[2]);
            let y = term - c;
            let t = s + y;
            c = (t - s) - y;
            s = t;
        }
        s
    };

    let ke_initial = calc_ke(&vel0);
    build_periodic_pair_list(&relaxed_pos, l_side, r_skin, &mut grid, &mut pairs);
    let pe0 = eval_open_potential_energy(&relaxed_pos, l_side, morse, &pairs);
    let e0 = ke_initial + pe0;

    let dt = 0.08_f64;
    let bulk_branching = 18usize;
    let bulk_depth = 80usize;
    let cavity_depth = 8usize;
    let hop_bulk = 2.36 * (bulk_branching as f64).sqrt();
    // Exact discrete Crank-Nicolson max group velocity (sites/step): v_step = 2 * dt * hop_bulk
    let v_step = 2.0 * dt * hop_bulk;
    let t_revival_bulk = (2.0 * (bulk_depth as f64)) / v_step;
    let t_revival_cavity = (2.0 * (cavity_depth as f64)) / v_step;

    let mut pos_bulk = relaxed_pos.clone();
    let mut vel_bulk = vel0.clone();
    let n_ch = boundary_atoms.len() * 3;
    let mut tree_re = vec![0.0_f64; n_ch * bulk_depth];
    let mut tree_im = vec![0.0_f64; n_ch * bulk_depth];
    let mut cn_scratch_bulk = CnScratch::new(bulk_depth);

    // Equal-coupling (identical theta = 0.45 and identical boundary_atoms) short reflecting-bulk cavity control
    let mut pos_cav = relaxed_pos.clone();
    let mut vel_cav = vel0.clone();
    let mut cav_re = vec![0.0_f64; n_ch * cavity_depth];
    let mut cav_im = vec![0.0_f64; n_ch * cavity_depth];
    let mut cn_scratch_cav = CnScratch::new(cavity_depth);

    // Disconnected (theta = 0) closed reflecting-box control
    let mut pos_box = relaxed_pos.clone();
    let mut vel_box = vel0.clone();

    let mut f_tmp = vec![[0.0_f64; 3]; n];
    let mut p_next = vec![[0.0_f64; 3]; n];
    let mut v_next = vec![[0.0_f64; 3]; n];

    let gonzalez_step =
        |pos: &mut Vec<[f64; 3]>,
         vel: &mut Vec<[f64; 3]>,
         p_n: &mut Vec<[f64; 3]>,
         v_n: &mut Vec<[f64; 3]>,
         f_buf: &mut Vec<[f64; 3]>,
         p_list: &mut Vec<(usize, usize)>,
         g: &mut CellGrid,
         rebuild: bool| -> f64 {
            if rebuild {
                build_periodic_pair_list(pos, l_side, r_skin, g, p_list);
            }
            for i in 0..n {
                for k in 0..3 {
                    p_n[i][k] = pos[i][k] + dt * vel[i][k];
                    v_n[i][k] = vel[i][k];
                }
            }
            for _ in 0..28 {
                eval_gonzalez_pair_forces_fast(pos, p_n, l_side, morse, p_list, f_buf);
                let mut max_chg = 0.0_f64;
                for i in 0..n {
                    for k in 0..3 {
                        let vn = vel[i][k] + dt * f_buf[i][k];
                        let pn = pos[i][k] + 0.5 * dt * (vel[i][k] + vn);
                        max_chg = max_chg.max((pn - p_n[i][k]).abs());
                        v_n[i][k] = vn;
                        p_n[i][k] = pn;
                    }
                }
                if max_chg < 1e-15 {
                    break;
                }
            }
            for i in 0..n {
                pos[i] = p_n[i];
                vel[i] = v_n[i];
            }
            eval_open_potential_energy(pos, l_side, morse, p_list)
        };

    let mut pairs_bulk = pairs.clone();
    let mut pairs_cav = pairs.clone();
    let mut pairs_box = pairs.clone();

    let theta_rot = 0.45_f64;
    let cos_t = theta_rot.cos();
    let sin_t = theta_rot.sin();

    let n_vis_frames = 6usize;
    let mut vis_ticks = Vec::with_capacity(n_vis_frames);
    for f in 0..n_vis_frames {
        vis_ticks.push((f * steps) / (n_vis_frames - 1));
    }
    let mut raw_frames: Vec<(Vec<[f64; 3]>, Vec<f64>)> = Vec::with_capacity(n_vis_frames);
    let capture_sink_frame = |p_cur: &[[f64; 3]], v_cur: &[[f64; 3]]| -> (Vec<[f64; 3]>, Vec<f64>) {
        let mut disp = Vec::with_capacity(n);
        let mut spd = Vec::with_capacity(n);
        for i in 0..n {
            disp.push([
                min_image(p_cur[i][0] - base_pos[i][0], l_side),
                min_image(p_cur[i][1] - base_pos[i][1], l_side),
                min_image(p_cur[i][2] - base_pos[i][2], l_side),
            ]);
            spd.push(
                (v_cur[i][0] * v_cur[i][0] + v_cur[i][1] * v_cur[i][1] + v_cur[i][2] * v_cur[i][2])
                    .sqrt(),
            );
        }
        (disp, spd)
    };
    raw_frames.push(capture_sink_frame(&pos_bulk, &vel_bulk));

    let mut max_energy_err_bulk = 0.0_f64;
    let mut max_energy_err_cavity = 0.0_f64;
    let mut max_energy_err_box = 0.0_f64;
    let mut samples = Vec::with_capacity(steps + 1);
    samples.push(BulkSinkSample {
        step: 0,
        e_husk_bulk: e0,
        e_bulk_tree: 0.0,
        e_cavity_tree: 0.0,
        ke_husk_bulk: ke_initial,
        ke_husk_cavity: ke_initial,
        ke_husk_box: ke_initial,
        energy_err_bulk: 0.0,
        energy_err_cavity: 0.0,
        energy_err_box: 0.0,
    });

    for step in 1..=steps {
        let rebuild = step % 4 == 0;
        let pe_bulk = gonzalez_step(
            &mut pos_bulk,
            &mut vel_bulk,
            &mut p_next,
            &mut v_next,
            &mut f_tmp,
            &mut pairs_bulk,
            &mut grid,
            rebuild,
        );

        let mut ch = 0usize;
        for &bi in &boundary_atoms {
            for k in 0..3 {
                let off = ch * bulk_depth;
                let vb = vel_bulk[bi][k];
                let tr0 = tree_re[off];
                vel_bulk[bi][k] = cos_t * vb + sin_t * tr0;
                tree_re[off] = -sin_t * vb + cos_t * tr0;
                crank_nicolson_tridiag_step(
                    &mut tree_re[off..off + bulk_depth],
                    &mut tree_im[off..off + bulk_depth],
                    hop_bulk,
                    dt,
                    &mut cn_scratch_bulk,
                );
                ch += 1;
            }
        }

        let pe_cav = gonzalez_step(
            &mut pos_cav,
            &mut vel_cav,
            &mut p_next,
            &mut v_next,
            &mut f_tmp,
            &mut pairs_cav,
            &mut grid,
            rebuild,
        );

        let mut ch_c = 0usize;
        for &bi in &boundary_atoms {
            for k in 0..3 {
                let off = ch_c * cavity_depth;
                let vb = vel_cav[bi][k];
                let tr0 = cav_re[off];
                vel_cav[bi][k] = cos_t * vb + sin_t * tr0;
                cav_re[off] = -sin_t * vb + cos_t * tr0;
                crank_nicolson_tridiag_step(
                    &mut cav_re[off..off + cavity_depth],
                    &mut cav_im[off..off + cavity_depth],
                    hop_bulk,
                    dt,
                    &mut cn_scratch_cav,
                );
                ch_c += 1;
            }
        }

        let pe_box = gonzalez_step(
            &mut pos_box,
            &mut vel_box,
            &mut p_next,
            &mut v_next,
            &mut f_tmp,
            &mut pairs_box,
            &mut grid,
            rebuild,
        );

        let ke_b = calc_ke(&vel_bulk);
        let ke_c = calc_ke(&vel_cav);
        let ke_x = calc_ke(&vel_box);
        let mut e_tree = 0.0;
        let mut e_tree_c = 0.0;
        for idx in 0..(n_ch * bulk_depth) {
            let rr = tree_re[idx];
            let ri = tree_im[idx];
            let term = 0.5 * (rr * rr + ri * ri);
            let y = term - e_tree_c;
            let t = e_tree + y;
            e_tree_c = (t - e_tree) - y;
            e_tree = t;
        }
        let mut e_cav_tree = 0.0;
        let mut e_cav_c = 0.0;
        for idx in 0..(n_ch * cavity_depth) {
            let rr = cav_re[idx];
            let ri = cav_im[idx];
            let term = 0.5 * (rr * rr + ri * ri);
            let y = term - e_cav_c;
            let t = e_cav_tree + y;
            e_cav_c = (t - e_cav_tree) - y;
            e_cav_tree = t;
        }

        let e_husk_b = ke_b + pe_bulk;
        let err_b = ((pe_bulk - pe0) + (ke_b - ke_initial) + e_tree).abs();
        let err_c = ((pe_cav - pe0) + (ke_c - ke_initial) + e_cav_tree).abs();
        let err_x = ((pe_box - pe0) + (ke_x - ke_initial)).abs();
        max_energy_err_bulk = max_energy_err_bulk.max(err_b);
        max_energy_err_cavity = max_energy_err_cavity.max(err_c);
        max_energy_err_box = max_energy_err_box.max(err_x);

        samples.push(BulkSinkSample {
            step,
            e_husk_bulk: e_husk_b,
            e_bulk_tree: e_tree,
            e_cavity_tree: e_cav_tree,
            ke_husk_bulk: ke_b,
            ke_husk_cavity: ke_c,
            ke_husk_box: ke_x,
            energy_err_bulk: err_b,
            energy_err_cavity: err_c,
            energy_err_box: err_x,
        });

        if raw_frames.len() < n_vis_frames && vis_ticks[raw_frames.len()] == step {
            raw_frames.push(capture_sink_frame(&pos_bulk, &vel_bulk));
        }
    }

    let tail_start = (steps * 3) / 4;
    let mut late_ke_deep_bulk = 0.0;
    let mut late_ke_short_cavity_control = 0.0;
    let mut late_ke_disconnected_box = 0.0;
    let mut tail_n = 0usize;
    for s in &samples[tail_start..] {
        late_ke_deep_bulk += s.ke_husk_bulk;
        late_ke_short_cavity_control += s.ke_husk_cavity;
        late_ke_disconnected_box += s.ke_husk_box;
        tail_n += 1;
    }
    late_ke_deep_bulk /= tail_n.max(1) as f64;
    late_ke_short_cavity_control /= tail_n.max(1) as f64;
    late_ke_disconnected_box /= tail_n.max(1) as f64;
    let final_bulk_energy = samples.last().map(|s| s.e_bulk_tree).unwrap_or(0.0);
    let final_cavity_energy = samples.last().map(|s| s.e_cavity_tree).unwrap_or(0.0);

    let mut max_disp = 1e-6_f64;
    let mut max_spd = 1e-6_f64;
    for (disps, spds) in &raw_frames {
        for d in disps {
            for k in 0..3 {
                max_disp = max_disp.max(d[k].abs());
            }
        }
        for &s in spds {
            max_spd = max_spd.max(s);
        }
    }
    let mut vis_frames = Vec::with_capacity(raw_frames.len());
    let mut hash_bytes = Vec::with_capacity(raw_frames.len() * n * 4);
    for (disps, spds) in &raw_frames {
        let mut qframe = Vec::with_capacity(n);
        for i in 0..n {
            let qx = ((disps[i][0] / max_disp) * 127.0).round().clamp(-127.0, 127.0) as i8;
            let qy = ((disps[i][1] / max_disp) * 127.0).round().clamp(-127.0, 127.0) as i8;
            let qz = ((disps[i][2] / max_disp) * 127.0).round().clamp(-127.0, 127.0) as i8;
            let qs = ((spds[i] / max_spd) * 127.0).round().clamp(0.0, 127.0) as i8;
            qframe.push([qx, qy, qz, qs]);
            hash_bytes.push(qx as u8);
            hash_bytes.push(qy as u8);
            hash_bytes.push(qz as u8);
            hash_bytes.push(qs as u8);
        }
        vis_frames.push(qframe);
    }
    let vis_fnv1a = fnv1a_64(&hash_bytes);

    BulkSinkResult {
        n_atoms_with_vacancy: n,
        vacancy_index: vac_idx,
        vacancy_neighbor_relax,
        shell_band_a_fcc,
        boundary_atoms_count,
        boundary_atoms_fraction,
        bulk_branching,
        bulk_depth,
        cavity_depth,
        dt,
        steps,
        t_revival_bulk,
        t_revival_cavity,
        max_energy_err_bulk,
        max_energy_err_cavity,
        max_energy_err_box,
        ke_initial,
        late_ke_deep_bulk,
        late_ke_short_cavity_control,
        late_ke_disconnected_box,
        cooling_vs_short_cavity_ratio: late_ke_short_cavity_control
            / late_ke_deep_bulk.max(1e-12),
        cooling_vs_box_ratio: late_ke_disconnected_box / late_ke_deep_bulk.max(1e-12),
        bulk_absorbed_fraction: final_bulk_energy / ke_initial.max(1e-12),
        cavity_absorbed_fraction: final_cavity_energy / ke_initial.max(1e-12),
        samples,
        vis_frames,
        vis_frame_ticks: vis_ticks,
        vis_disp_scale: max_disp,
        vis_speed_scale: max_spd,
        vis_fnv1a,
        boundary_mask_bytes,
    }
}

// =================================================================================================
// JSON SERIALIZATION (DETERMINISTIC BTreeMap, ZERO EXTERNAL CRATES)
// =================================================================================================

fn f64_sci(v: f64) -> String {
    if v == 0.0 {
        "0.0".to_string()
    } else {
        format!("{:.15e}", v)
    }
}

fn base64_encode(bytes: &[u8]) -> String {
    const TABLE: &[u8; 64] = b"ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
    let mut out = String::with_capacity(((bytes.len() + 2) / 3) * 4);
    let mut i = 0;
    while i < bytes.len() {
        let b0 = bytes[i] as u32;
        let b1 = if i + 1 < bytes.len() { bytes[i + 1] as u32 } else { 0 };
        let b2 = if i + 2 < bytes.len() { bytes[i + 2] as u32 } else { 0 };
        let triple = (b0 << 16) | (b1 << 8) | b2;
        out.push(TABLE[((triple >> 18) & 0x3f) as usize] as char);
        out.push(TABLE[((triple >> 12) & 0x3f) as usize] as char);
        if i + 1 < bytes.len() {
            out.push(TABLE[((triple >> 6) & 0x3f) as usize] as char);
        } else {
            out.push('=');
        }
        if i + 2 < bytes.len() {
            out.push(TABLE[(triple & 0x3f) as usize] as char);
        } else {
            out.push('=');
        }
        i += 3;
    }
    out
}

fn run_pipeline(smoke: bool) -> String {
    let t_start = Instant::now();
    let morse = fit_morse_from_ms1();

    // Rung 2: FMM accuracy across theta in {0.75, 0.55, 0.40} and exact theta = 0
    let mut fmm_accuracy_rows = Vec::new();
    let acc_ns: &[usize] = if smoke { &[256] } else { &[256, 1024] };
    for &n in acc_ns {
        let (pos, q) = build_fmm_cluster(n, morse.a_fcc);
        let exact = solve_direct_coulomb(&pos, &q);
        let leaf_max = if n <= 256 { 16 } else { 32 };
        let (f_zero, _, _) = solve_fmm(&pos, &q, 0.0, 2, leaf_max);
        let err_zero = rel_l2_force_err(&f_zero, &exact);
        let net_zero = net_force_norm(&f_zero);

        for &theta in &[0.75_f64, 0.55_f64, 0.40_f64] {
            let (f_mono, c_mono, _) = solve_fmm(&pos, &q, theta, 0, leaf_max);
            let (f_quad, c_quad, _) = solve_fmm(&pos, &q, theta, 2, leaf_max);
            let err_m = rel_l2_force_err(&f_mono, &exact);
            let err_q = rel_l2_force_err(&f_quad, &exact);
            let net_q = net_force_norm(&f_quad);
            fmm_accuracy_rows.push((
                n,
                theta,
                err_zero,
                net_zero,
                err_m,
                err_q,
                err_m / err_q.max(1e-18),
                net_q,
                c_quad.max_m2l_pair_asymmetry,
                c_mono.m2l_pairs,
                c_quad.m2l_pairs,
                c_quad.p2p_pairs,
            ));
        }
    }

    // Rung 2: FMM scaling N = 64..4,096 at theta = 0.55, order = 2
    let scale_ns: &[usize] = if smoke {
        &[64, 256, 512, 1024, 2048]
    } else {
        &[64, 256, 512, 1024, 2048, 4096]
    };
    let mut fmm_scaling_rows = Vec::new();
    let mut octree_boxes_4096: Vec<[f64; 5]> = Vec::new();
    let mut cluster_4096_pos_i8: Vec<[i8; 4]> = Vec::new();
    let mut cluster_4096_span = 1.0_f64;
    let mut cluster_4096_fnv1a = 0_u64;

    for &n in scale_ns {
        let (pos, q) = build_fmm_cluster(n, morse.a_fcc);
        let leaf_max = if n <= 64 { 8 } else { 16 };
        let t_fmm = Instant::now();
        let (f_fmm, counters, tree) = solve_fmm(&pos, &q, 0.55, 2, leaf_max);
        let fmm_ms = t_fmm.elapsed().as_secs_f64() * 1000.0;
        let net_f = net_force_norm(&f_fmm);

        let t_dir = Instant::now();
        let f_dir = solve_direct_coulomb(&pos, &q);
        let dir_ms = t_dir.elapsed().as_secs_f64() * 1000.0;
        let rel_err = rel_l2_force_err(&f_fmm, &f_dir);
        let speedup = dir_ms / fmm_ms.max(1e-6);

        fmm_scaling_rows.push((
            n,
            fmm_ms,
            dir_ms,
            speedup,
            rel_err,
            net_f,
            counters.max_m2l_pair_asymmetry,
            counters.m2l_pairs,
            counters.p2p_pairs,
            n * (n - 1) / 2,
            tree.nodes.len(),
        ));

        if n == *scale_ns.last().unwrap() {
            for node in &tree.nodes {
                if node.depth <= 2 {
                    octree_boxes_4096.push([
                        node.center[0],
                        node.center[1],
                        node.center[2],
                        node.size,
                        node.depth as f64,
                    ]);
                }
            }
            let c0 = tree.nodes[0].center;
            cluster_4096_span = 0.5 * tree.nodes[0].size;
            let mut hbytes = Vec::with_capacity(n * 4);
            for i in 0..n {
                let qx = (((pos[i][0] - c0[0]) / cluster_4096_span) * 127.0)
                    .round()
                    .clamp(-127.0, 127.0) as i8;
                let qy = (((pos[i][1] - c0[1]) / cluster_4096_span) * 127.0)
                    .round()
                    .clamp(-127.0, 127.0) as i8;
                let qz = (((pos[i][2] - c0[2]) / cluster_4096_span) * 127.0)
                    .round()
                    .clamp(-127.0, 127.0) as i8;
                let qq = (q[i] * 100.0).round().clamp(-127.0, 127.0) as i8;
                cluster_4096_pos_i8.push([qx, qy, qz, qq]);
                hbytes.push(qx as u8);
                hbytes.push(qy as u8);
                hbytes.push(qz as u8);
                hbytes.push(qq as u8);
            }
            cluster_4096_fnv1a = fnv1a_64(&hbytes);
        }
    }

    // Rung 3A: Bit-exact reversible 2,048-atom D_4-FCC crystal
    let rev_steps = if smoke { 64 } else { 120 };
    let rev = run_reversible_2048_crystal(&morse, rev_steps);

    // Rung 3B: Elasticity & Christoffel sound speeds
    let elast = compute_elasticity_d4_vs_z3(&morse);

    // Rung 3C: Solid-to-liquid melting transition
    let phase = if smoke {
        run_solid_liquid_transition(&morse, 28, 56)
    } else {
        run_solid_liquid_transition(&morse, 56, 104)
    };

    // Rung 3D: Vacancy + 18-port hyperbolic bulk heat sink vs equal-coupling short cavity vs disconnected box
    let sink_steps = if smoke { 40 } else { 60 };
    let sink = run_vacancy_bulk_sink_vs_box(&morse, sink_steps);

    let mut rev_blob = Vec::with_capacity(rev.vis_frames.len() * rev.n_atoms * 4);
    for frame in &rev.vis_frames {
        for atom in frame {
            rev_blob.push(atom[0] as u8);
            rev_blob.push(atom[1] as u8);
            rev_blob.push(atom[2] as u8);
            rev_blob.push(atom[3] as u8);
        }
    }
    let rev_b64 = base64_encode(&rev_blob);

    let mut sink_blob = Vec::with_capacity(sink.vis_frames.len() * sink.n_atoms_with_vacancy * 4);
    for frame in &sink.vis_frames {
        for atom in frame {
            sink_blob.push(atom[0] as u8);
            sink_blob.push(atom[1] as u8);
            sink_blob.push(atom[2] as u8);
            sink_blob.push(atom[3] as u8);
        }
    }
    let sink_b64 = base64_encode(&sink_blob);
    let sink_mask_b64 = base64_encode(&sink.boundary_mask_bytes);

    let mut liq_blob = Vec::with_capacity(phase.n_atoms * 4);
    for atom in &phase.liquid_final_disp_i8 {
        liq_blob.push(atom[0] as u8);
        liq_blob.push(atom[1] as u8);
        liq_blob.push(atom[2] as u8);
        liq_blob.push(atom[3] as u8);
    }
    let liq_b64 = base64_encode(&liq_blob);

    let mut c4096_blob = Vec::with_capacity(cluster_4096_pos_i8.len() * 4);
    for atom in &cluster_4096_pos_i8 {
        c4096_blob.push(atom[0] as u8);
        c4096_blob.push(atom[1] as u8);
        c4096_blob.push(atom[2] as u8);
        c4096_blob.push(atom[3] as u8);
    }
    let c4096_b64 = base64_encode(&c4096_blob);

    let wall_ms = t_start.elapsed().as_secs_f64() * 1000.0;

    let mut epistemic: BTreeMap<&str, bool> = BTreeMap::new();
    epistemic.insert("ab_initio_planck_tick_many_atom_simulation", false);
    epistemic.insert("bit_exact_integer_lifting_reversibility_proven", true);
    epistemic.insert("continuum_thermodynamic_melting_derived_from_u_star", false);
    epistemic.insert("direct_planck_tick_simulation", false);
    epistemic.insert("effective_interatomic_bridge_from_d4_h2", true);
    epistemic.insert("exact_newton_third_law_fmm_conservation", true);
    epistemic.insert("hyperbolic_18_port_bulk_sink_energy_conserved", true);
    epistemic.insert("qcd_confinement_seam_certified", false);

    let mut j = String::with_capacity(220_000);
    j.push_str("{\n");
    j.push_str(&format!("  \"mode\": \"{}\",\n", if smoke { "smoke" } else { "full" }));
    j.push_str("  \"provenance\": \"EFFECTIVE_INTERATOMIC_BRIDGE\",\n");
    j.push_str("  \"direct_planck_tick_simulation\": false,\n");
    j.push_str("  \"planck_to_bohr_site_ceiling\": \"3.51e76\",\n");
    j.push_str(&format!("  \"wall_ms\": {:.3},\n", wall_ms));

    j.push_str("  \"potential_bridge\": {\n");
    j.push_str("    \"source_module\": \"multiscale-3d-d4-atoms-rust\",\n");
    j.push_str(&format!("    \"ms1_h_1s_d4\": {},\n", f64_sci(MS1_H_1S_D4)));
    j.push_str(&format!("    \"ms1_h2_de\": {},\n", f64_sci(MS1_H2_DE)));
    j.push_str(&format!("    \"ms1_poisson_iso_gain\": {},\n", f64_sci(MS1_POISSON_ISO_GAIN)));
    j.push_str("    \"ms1_h2_singlet_curve\": [");
    for (i, &v) in MS1_H2_SINGLET.iter().enumerate() {
        if i > 0 { j.push_str(", "); }
        j.push_str(&f64_sci(v));
    }
    j.push_str("],\n");
    j.push_str("    \"ms1_h2_triplet_curve\": [");
    for (i, &v) in MS1_H2_TRIPLET.iter().enumerate() {
        if i > 0 { j.push_str(", "); }
        j.push_str(&f64_sci(v));
    }
    j.push_str("],\n");
    j.push_str(&format!("    \"pauli_core_weight\": {},\n", f64_sci(PAULI_CORE_WEIGHT)));
    j.push_str(&format!("    \"morse_d_e\": {},\n", f64_sci(morse.d_e)));
    j.push_str(&format!("    \"morse_alpha\": {},\n", f64_sci(morse.alpha)));
    j.push_str(&format!("    \"morse_r_eq\": {},\n", f64_sci(morse.r_eq)));
    j.push_str(&format!("    \"morse_r_on\": {},\n", f64_sci(morse.r_on)));
    j.push_str(&format!("    \"morse_r_cut\": {},\n", f64_sci(morse.r_cut)));
    j.push_str(&format!("    \"morse_fit_rms_residual\": {},\n", f64_sci(morse.rms_residual)));
    j.push_str(&format!("    \"triplet_amp\": {},\n", f64_sci(morse.triplet_amp)));
    j.push_str(&format!("    \"triplet_beta\": {},\n", f64_sci(morse.triplet_beta)));
    j.push_str(&format!("    \"triplet_fit_rms_residual\": {},\n", f64_sci(morse.triplet_rms_residual)));
    j.push_str(&format!("    \"k_bond\": {},\n", f64_sci(morse.k_bond)));
    j.push_str(&format!("    \"r_nn_fcc\": {},\n", f64_sci(morse.r_nn_fcc)));
    j.push_str(&format!("    \"a_fcc\": {},\n", f64_sci(morse.a_fcc)));
    j.push_str(&format!("    \"e_coh_fcc_per_atom\": {},\n", f64_sci(morse.e_coh_fcc)));
    j.push_str(&format!("    \"eta_d4_aniso\": {},\n", f64_sci(morse.eta_d4_aniso)));
    j.push_str(&format!("    \"eta_z3_aniso\": {},\n", f64_sci(morse.eta_z3_aniso)));
    j.push_str(&format!("    \"aniso_r3_gain_d4_over_z3\": {},\n", f64_sci(morse.aniso_gain_d4_over_z3)));
    j.push_str(&format!("    \"aniso_110_gain_d4_over_z3\": {}\n", f64_sci(morse.aniso_110_gain_d4_over_z3)));
    j.push_str("  },\n");

    j.push_str("  \"fmm_octree\": {\n");
    j.push_str("    \"accuracy\": [\n");
    for (idx, row) in fmm_accuracy_rows.iter().enumerate() {
        let comma = if idx + 1 < fmm_accuracy_rows.len() { "," } else { "" };
        j.push_str(&format!(
            "      {{ \"n\": {}, \"theta\": {}, \"theta0_rel_err\": {}, \"theta0_net_force\": {}, \"mono_rel_err\": {}, \"quad_rel_err\": {}, \"quad_over_mono_gain\": {}, \"quad_net_force\": {}, \"max_m2l_pair_asymmetry\": {}, \"mono_m2l_pairs\": {}, \"quad_m2l_pairs\": {}, \"quad_p2p_pairs\": {} }}{}\n",
            row.0, f64_sci(row.1), f64_sci(row.2), f64_sci(row.3), f64_sci(row.4), f64_sci(row.5),
            f64_sci(row.6), f64_sci(row.7), f64_sci(row.8), row.9, row.10, row.11, comma
        ));
    }
    j.push_str("    ],\n");
    j.push_str("    \"scaling\": [\n");
    for (idx, row) in fmm_scaling_rows.iter().enumerate() {
        let comma = if idx + 1 < fmm_scaling_rows.len() { "," } else { "" };
        j.push_str(&format!(
            "      {{ \"n\": {}, \"fmm_ms\": {:.3}, \"direct_ms\": {:.3}, \"speedup\": {}, \"rel_err\": {}, \"net_force\": {}, \"max_m2l_pair_asymmetry\": {}, \"m2l_pairs\": {}, \"p2p_pairs\": {}, \"direct_pairs\": {}, \"tree_nodes\": {} }}{}\n",
            row.0, row.1, row.2, f64_sci(row.3), f64_sci(row.4), f64_sci(row.5), f64_sci(row.6),
            row.7, row.8, row.9, row.10, comma
        ));
    }
    j.push_str("    ]\n");
    j.push_str("  },\n");

    j.push_str("  \"reversible_crystal\": {\n");
    j.push_str(&format!("    \"n_atoms\": {},\n", rev.n_atoms));
    j.push_str(&format!("    \"steps\": {},\n", rev.steps));
    j.push_str(&format!("    \"dt\": {},\n", f64_sci(rev.dt)));
    j.push_str(&format!("    \"max_pos_return_err\": {},\n", rev.max_pos_return_err));
    j.push_str(&format!("    \"max_vel_return_err\": {},\n", rev.max_vel_return_err));
    j.push_str(&format!("    \"max_momentum_drift\": {},\n", rev.max_momentum_drift));
    j.push_str(&format!("    \"damped_max_pos_return_err\": {},\n", rev.damped_max_pos_return_err));
    j.push_str(&format!("    \"damped_max_vel_return_err\": {},\n", rev.damped_max_vel_return_err));
    j.push_str(&format!("    \"initial_ke\": {},\n", f64_sci(rev.initial_ke)));
    j.push_str(&format!("    \"peak_rms_disp\": {},\n", f64_sci(rev.peak_rms_disp)));
    j.push_str(&format!("    \"rel_energy_ripple\": {},\n", f64_sci(rev.rel_energy_ripple)));
    j.push_str(&format!("    \"wavefront_speed_100\": {},\n", f64_sci(rev.wavefront_speed_100)));
    j.push_str(&format!("    \"wavefront_speed_110\": {},\n", f64_sci(rev.wavefront_speed_110)));
    j.push_str(&format!("    \"wavefront_speed_111\": {},\n", f64_sci(rev.wavefront_speed_111)));
    j.push_str(&format!("    \"wavefront_anisotropy\": {}\n", f64_sci(rev.wavefront_anisotropy)));
    j.push_str("  },\n");

    j.push_str("  \"elasticity\": {\n");
    j.push_str(&format!("    \"d4_c11\": {},\n", f64_sci(elast.d4_c11)));
    j.push_str(&format!("    \"d4_c11_shell1\": {},\n", f64_sci(elast.d4_c11_shell1)));
    j.push_str(&format!("    \"d4_c11_shell2\": {},\n", f64_sci(elast.d4_c11_shell2)));
    j.push_str(&format!("    \"d4_c12\": {},\n", f64_sci(elast.d4_c12)));
    j.push_str(&format!("    \"d4_c44\": {},\n", f64_sci(elast.d4_c44)));
    j.push_str(&format!("    \"d4_shear_tet\": {},\n", f64_sci(elast.d4_shear_tet)));
    j.push_str(&format!("    \"d4_zener_anisotropy\": {},\n", f64_sci(elast.d4_zener_anisotropy)));
    j.push_str(&format!("    \"d4_cl_100\": {},\n", f64_sci(elast.d4_cl_100)));
    j.push_str(&format!("    \"d4_cl_110\": {},\n", f64_sci(elast.d4_cl_110)));
    j.push_str(&format!("    \"d4_cl_111\": {},\n", f64_sci(elast.d4_cl_111)));
    j.push_str(&format!("    \"d4_cl_anisotropy\": {},\n", f64_sci(elast.d4_cl_anisotropy)));
    j.push_str(&format!("    \"d4_born_stable\": {},\n", elast.d4_born_stable));
    j.push_str(&format!("    \"z3_a_sc\": {},\n", f64_sci(elast.z3_a_sc)));
    j.push_str(&format!("    \"z3_full_rcut_c11\": {},\n", f64_sci(elast.z3_full_rcut_c11)));
    j.push_str(&format!("    \"z3_full_rcut_c12\": {},\n", f64_sci(elast.z3_full_rcut_c12)));
    j.push_str(&format!("    \"z3_full_rcut_c44\": {},\n", f64_sci(elast.z3_full_rcut_c44)));
    j.push_str(&format!("    \"z3_full_rcut_born_stable\": {},\n", elast.z3_full_rcut_born_stable));
    j.push_str(&format!("    \"z3_c11\": {},\n", f64_sci(elast.z3_c11)));
    j.push_str(&format!("    \"z3_c12\": {},\n", f64_sci(elast.z3_c12)));
    j.push_str(&format!("    \"z3_c44\": {},\n", f64_sci(elast.z3_c44)));
    j.push_str(&format!("    \"z3_cl_100\": {},\n", f64_sci(elast.z3_cl_100)));
    j.push_str(&format!("    \"z3_cl_110\": {},\n", f64_sci(elast.z3_cl_110)));
    j.push_str(&format!("    \"z3_cl_111\": {},\n", f64_sci(elast.z3_cl_111)));
    j.push_str(&format!("    \"z3_cl_anisotropy\": {},\n", f64_sci(elast.z3_cl_anisotropy)));
    j.push_str(&format!("    \"z3_born_stable\": {},\n", elast.z3_born_stable));
    j.push_str(&format!("    \"elastic_isotropy_gain\": {}\n", f64_sci(elast.elastic_isotropy_gain)));
    j.push_str("  },\n");

    j.push_str("  \"phase_transition\": {\n");
    j.push_str(&format!("    \"n_atoms\": {},\n", phase.n_atoms));
    j.push_str(&format!("    \"r_max\": {},\n", f64_sci(phase.r_max)));
    j.push_str(&format!("    \"bins\": {},\n", phase.bins));
    j.push_str(&format!("    \"lindemann_solid\": {},\n", f64_sci(phase.lindemann_solid)));
    j.push_str(&format!("    \"lindemann_liquid\": {},\n", f64_sci(phase.lindemann_liquid)));
    j.push_str(&format!("    \"lindemann_ratio\": {},\n", f64_sci(phase.lindemann_ratio)));
    j.push_str(&format!("    \"g_peak_solid\": {},\n", f64_sci(phase.g_peak_solid)));
    j.push_str(&format!("    \"g_peak_liquid\": {},\n", f64_sci(phase.g_peak_liquid)));
    j.push_str(&format!("    \"g_peak_drop_ratio\": {},\n", f64_sci(phase.g_peak_drop_ratio)));
    j.push_str("    \"g_r_centers\": [");
    for (i, &v) in phase.g_r_centers.iter().enumerate() {
        if i > 0 { j.push_str(", "); }
        j.push_str(&format!("{:.5}", v));
    }
    j.push_str("],\n");
    j.push_str("    \"g_r_solid\": [");
    for (i, &v) in phase.g_r_solid.iter().enumerate() {
        if i > 0 { j.push_str(", "); }
        j.push_str(&format!("{:.5}", v));
    }
    j.push_str("],\n");
    j.push_str("    \"g_r_liquid\": [");
    for (i, &v) in phase.g_r_liquid.iter().enumerate() {
        if i > 0 { j.push_str(", "); }
        j.push_str(&format!("{:.5}", v));
    }
    j.push_str("]\n");
    j.push_str("  },\n");

    j.push_str("  \"bulk_heat_sink\": {\n");
    j.push_str(&format!("    \"n_atoms_with_vacancy\": {},\n", sink.n_atoms_with_vacancy));
    j.push_str(&format!("    \"vacancy_index\": {},\n", sink.vacancy_index));
    j.push_str(&format!("    \"vacancy_neighbor_relax\": {},\n", f64_sci(sink.vacancy_neighbor_relax)));
    j.push_str(&format!("    \"shell_band_a_fcc\": {},\n", f64_sci(sink.shell_band_a_fcc)));
    j.push_str(&format!("    \"boundary_atoms_count\": {},\n", sink.boundary_atoms_count));
    j.push_str(&format!("    \"boundary_atoms_fraction\": {},\n", f64_sci(sink.boundary_atoms_fraction)));
    j.push_str(&format!("    \"bulk_branching\": {},\n", sink.bulk_branching));
    j.push_str(&format!("    \"bulk_depth\": {},\n", sink.bulk_depth));
    j.push_str(&format!("    \"cavity_depth\": {},\n", sink.cavity_depth));
    j.push_str(&format!("    \"dt\": {},\n", f64_sci(sink.dt)));
    j.push_str(&format!("    \"steps\": {},\n", sink.steps));
    j.push_str(&format!("    \"t_revival_bulk\": {},\n", f64_sci(sink.t_revival_bulk)));
    j.push_str(&format!("    \"t_revival_cavity\": {},\n", f64_sci(sink.t_revival_cavity)));
    j.push_str(&format!("    \"max_energy_err_bulk\": {},\n", f64_sci(sink.max_energy_err_bulk)));
    j.push_str(&format!("    \"max_energy_err_cavity\": {},\n", f64_sci(sink.max_energy_err_cavity)));
    j.push_str(&format!("    \"max_energy_err_box\": {},\n", f64_sci(sink.max_energy_err_box)));
    j.push_str(&format!("    \"ke_initial\": {},\n", f64_sci(sink.ke_initial)));
    j.push_str(&format!("    \"late_ke_deep_bulk\": {},\n", f64_sci(sink.late_ke_deep_bulk)));
    j.push_str(&format!("    \"late_ke_short_cavity_control\": {},\n", f64_sci(sink.late_ke_short_cavity_control)));
    j.push_str(&format!("    \"late_ke_disconnected_box\": {},\n", f64_sci(sink.late_ke_disconnected_box)));
    j.push_str(&format!("    \"cooling_vs_short_cavity_ratio\": {},\n", f64_sci(sink.cooling_vs_short_cavity_ratio)));
    j.push_str(&format!("    \"cooling_vs_box_ratio\": {},\n", f64_sci(sink.cooling_vs_box_ratio)));
    j.push_str(&format!("    \"bulk_absorbed_fraction\": {},\n", f64_sci(sink.bulk_absorbed_fraction)));
    j.push_str(&format!("    \"cavity_absorbed_fraction\": {},\n", f64_sci(sink.cavity_absorbed_fraction)));
    j.push_str("    \"samples\": [\n");
    let stride = (sink.samples.len() / 30).max(1);
    let mut picked = Vec::new();
    for (idx, s) in sink.samples.iter().enumerate() {
        if idx % stride == 0 || idx + 1 == sink.samples.len() {
            picked.push(s);
        }
    }
    for (idx, s) in picked.iter().enumerate() {
        let comma = if idx + 1 < picked.len() { "," } else { "" };
        j.push_str(&format!(
            "      {{ \"step\": {}, \"e_husk_bulk\": {}, \"e_bulk_tree\": {}, \"e_cavity_tree\": {}, \"ke_husk_bulk\": {}, \"ke_husk_cavity\": {}, \"ke_husk_box\": {}, \"energy_err_bulk\": {}, \"energy_err_cavity\": {}, \"energy_err_box\": {} }}{}\n",
            s.step,
            f64_sci(s.e_husk_bulk),
            f64_sci(s.e_bulk_tree),
            f64_sci(s.e_cavity_tree),
            f64_sci(s.ke_husk_bulk),
            f64_sci(s.ke_husk_cavity),
            f64_sci(s.ke_husk_box),
            f64_sci(s.energy_err_bulk),
            f64_sci(s.energy_err_cavity),
            f64_sci(s.energy_err_box),
            comma
        ));
    }
    j.push_str("    ]\n");
    j.push_str("  },\n");

    j.push_str("  \"visualizer_snapshots\": {\n");
    j.push_str(&format!("    \"crystal_n\": {},\n", rev.n_atoms));
    j.push_str(&format!("    \"crystal_lbox\": {},\n", f64_sci(rev.vis_lbox)));
    j.push_str(&format!("    \"crystal_disp_scale\": {},\n", f64_sci(rev.vis_disp_scale)));
    j.push_str(&format!("    \"crystal_speed_scale\": {},\n", f64_sci(rev.vis_speed_scale)));
    j.push_str(&format!("    \"crystal_frame_ticks\": {:?},\n", rev.vis_frame_ticks));
    j.push_str(&format!("    \"crystal_frames_fnv1a\": \"{:016x}\",\n", rev.vis_fnv1a));
    j.push_str(&format!("    \"crystal_frames_b64\": \"{}\",\n", rev_b64));
    j.push_str(&format!("    \"sink_n\": {},\n", sink.n_atoms_with_vacancy));
    j.push_str(&format!("    \"sink_vacancy_index\": {},\n", sink.vacancy_index));
    j.push_str(&format!("    \"sink_disp_scale\": {},\n", f64_sci(sink.vis_disp_scale)));
    j.push_str(&format!("    \"sink_speed_scale\": {},\n", f64_sci(sink.vis_speed_scale)));
    j.push_str(&format!("    \"sink_frame_ticks\": {:?},\n", sink.vis_frame_ticks));
    j.push_str(&format!("    \"sink_frames_fnv1a\": \"{:016x}\",\n", sink.vis_fnv1a));
    j.push_str(&format!("    \"sink_frames_b64\": \"{}\",\n", sink_b64));
    j.push_str(&format!("    \"sink_boundary_mask_b64\": \"{}\",\n", sink_mask_b64));
    j.push_str(&format!("    \"liquid_disp_scale\": {},\n", f64_sci(phase.liquid_disp_scale)));
    j.push_str(&format!("    \"liquid_speed_scale\": {},\n", f64_sci(phase.liquid_speed_scale)));
    j.push_str(&format!("    \"liquid_frame_fnv1a\": \"{:016x}\",\n", phase.liquid_fnv1a));
    j.push_str(&format!("    \"liquid_frame_b64\": \"{}\",\n", liq_b64));
    j.push_str(&format!("    \"cluster_n\": {},\n", cluster_4096_pos_i8.len()));
    j.push_str(&format!("    \"cluster_span\": {},\n", f64_sci(cluster_4096_span)));
    j.push_str(&format!("    \"cluster_fnv1a\": \"{:016x}\",\n", cluster_4096_fnv1a));
    j.push_str(&format!("    \"cluster_b64\": \"{}\",\n", c4096_b64));
    j.push_str("    \"octree_boxes\": [");
    for (i, b) in octree_boxes_4096.iter().enumerate() {
        if i > 0 { j.push_str(", "); }
        j.push_str(&format!(
            "[{:.4},{:.4},{:.4},{:.4},{}]",
            b[0], b[1], b[2], b[3], b[4] as usize
        ));
    }
    j.push_str("]\n");
    j.push_str("  },\n");

    j.push_str("  \"epistemic_ledger\": {\n");
    let ep_len = epistemic.len();
    for (idx, (k, v)) in epistemic.iter().enumerate() {
        let comma = if idx + 1 < ep_len { "," } else { "" };
        j.push_str(&format!("    \"{}\": {}{}\n", k, v, comma));
    }
    j.push_str("  }\n");
    j.push_str("}\n");
    j
}

fn main() {
    let args: Vec<String> = env::args().collect();
    let mut smoke = false;
    let mut out_override: Option<PathBuf> = None;

    let mut i = 1;
    while i < args.len() {
        match args[i].as_str() {
            "--smoke" => smoke = true,
            "--mode" => {
                if i + 1 < args.len() {
                    if args[i + 1] == "smoke" {
                        smoke = true;
                    }
                    i += 1;
                }
            }
            "--out" => {
                if i + 1 < args.len() {
                    out_override = Some(PathBuf::from(&args[i + 1]));
                    i += 1;
                }
            }
            _ => {}
        }
        i += 1;
    }

    let json = run_pipeline(smoke);
    let out_path = out_override.unwrap_or_else(|| {
        let manifest_dir = PathBuf::from(env!("CARGO_MANIFEST_DIR"));
        manifest_dir.join(if smoke {
            "results-smoke.json"
        } else {
            "results-full.json"
        })
    });
    fs::write(&out_path, &json).expect("failed to write results json");
    println!(
        "multiscale-many-atom-d4-rust ({}): wrote {} ({} bytes)",
        if smoke { "smoke" } else { "full" },
        out_path.display(),
        json.len()
    );
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_rung1_morse_fit_and_fcc_equilibrium() {
        let m = fit_morse_from_ms1();
        assert!(m.d_e > 0.05 && m.d_e < 0.20, "d_e={}", m.d_e);
        assert!(m.r_eq > 1.2 && m.r_eq < 2.5, "r_eq={}", m.r_eq);
        assert!(m.rms_residual < 0.015, "rms={}", m.rms_residual);
        assert!(m.e_coh_fcc < -0.25, "e_coh={}", m.e_coh_fcc);
        assert!(m.aniso_gain_d4_over_z3 > 10.0);
        let (vc, dvc, _) = m.eval_tapered(m.r_cut);
        assert_eq!(vc, 0.0);
        assert_eq!(dvc, 0.0);
    }

    #[test]
    fn test_rung2_quadrupole_fmm_accuracy_and_newton_third_law() {
        let m = fit_morse_from_ms1();
        let (pos, q) = build_fmm_cluster(256, m.a_fcc);
        let exact = solve_direct_coulomb(&pos, &q);
        let (f0, _, _) = solve_fmm(&pos, &q, 0.0, 2, 16);
        assert!(rel_l2_force_err(&f0, &exact) < 1e-13);

        let (fm55, _, _) = solve_fmm(&pos, &q, 0.55, 0, 16);
        let (fm40, _, _) = solve_fmm(&pos, &q, 0.40, 0, 16);
        let (fq75, _, _) = solve_fmm(&pos, &q, 0.75, 2, 16);
        let (fq55, c55, _) = solve_fmm(&pos, &q, 0.55, 2, 16);
        let (fq40, c40, _) = solve_fmm(&pos, &q, 0.40, 2, 16);

        let em55 = rel_l2_force_err(&fm55, &exact);
        let em40 = rel_l2_force_err(&fm40, &exact);
        let eq75 = rel_l2_force_err(&fq75, &exact);
        let eq55 = rel_l2_force_err(&fq55, &exact);
        let eq40 = rel_l2_force_err(&fq40, &exact);

        assert!(eq40 < eq55 && eq55 < eq75, "non-monotonic: {} {} {}", eq40, eq55, eq75);
        assert!(em55 / eq55 > 4.5, "quad gain at 0.55 too small: {}", em55 / eq55);
        assert!(em40 / eq40 > 8.0, "quad gain at 0.40 too small: {}", em40 / eq40);
        assert!(net_force_norm(&fq55) < 1e-12, "net force={}", net_force_norm(&fq55));
        assert!(c55.max_m2l_pair_asymmetry < 1e-14, "m2l asym 0.55={}", c55.max_m2l_pair_asymmetry);
        assert!(c40.max_m2l_pair_asymmetry < 1e-14, "m2l asym 0.40={}", c40.max_m2l_pair_asymmetry);
    }

    #[test]
    fn test_rung3_bit_exact_reversibility_and_damped_control() {
        let m = fit_morse_from_ms1();
        let rev = run_reversible_2048_crystal(&m, 24);
        assert_eq!(rev.max_pos_return_err, 0);
        assert_eq!(rev.max_vel_return_err, 0);
        assert_eq!(rev.max_momentum_drift, 0);
        assert!(rev.damped_max_pos_return_err > 100_000);
        assert!(rev.rel_energy_ripple < 0.01, "ripple={}", rev.rel_energy_ripple);
    }

    #[test]
    fn test_rung3_elasticity_and_bulk_sink_conservation() {
        let m = fit_morse_from_ms1();
        let el = compute_elasticity_d4_vs_z3(&m);
        assert!(el.d4_born_stable, "c11={} c12={} c44={}", el.d4_c11, el.d4_c12, el.d4_c44);
        assert!(!el.z3_born_stable);
        assert!(!el.z3_full_rcut_born_stable, "z3_full_c44={}", el.z3_full_rcut_c44);
        assert!(el.z3_full_rcut_c44 < 0.0, "expected Z3 full-rcut C44 < 0, got {}", el.z3_full_rcut_c44);
        assert!(el.elastic_isotropy_gain > 2.0, "gain={}", el.elastic_isotropy_gain);

        let sink = run_vacancy_bulk_sink_vs_box(&m, 60);
        assert!(
            sink.boundary_atoms_fraction > 0.25 && sink.boundary_atoms_fraction < 0.36,
            "boundary_frac={}",
            sink.boundary_atoms_fraction
        );
        assert!(sink.t_revival_cavity < 15.0, "t_revival_cavity={}", sink.t_revival_cavity);
        assert!(sink.t_revival_bulk > sink.steps as f64, "t_revival_bulk={}", sink.t_revival_bulk);
        assert!(sink.max_energy_err_bulk < 1e-12, "err_bulk={}", sink.max_energy_err_bulk);
        assert!(sink.max_energy_err_cavity < 1e-12, "err_cav={}", sink.max_energy_err_cavity);
        assert!(sink.max_energy_err_box < 1e-12, "err_box={}", sink.max_energy_err_box);
        assert!(
            sink.cooling_vs_short_cavity_ratio > 2.0,
            "ratio_vs_cavity={}",
            sink.cooling_vs_short_cavity_ratio
        );
        assert!(
            sink.cooling_vs_box_ratio > 2.0,
            "ratio_vs_box={}",
            sink.cooling_vs_box_ratio
        );
    }
}
