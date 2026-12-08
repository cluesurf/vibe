// =================================================================================================
// Purely Unitary Local 12-Frame W(F_4) Lorentz Balancing & Inhomogeneous D_4 Radiative Audit
// Zero External Dependencies (Rust std only), 0 unsafe, 100% Deterministic
//
//   Part 1: Purely Unitary Local 12-Frame Register H_dock = C^12 (x) H_matter (Zero Classical
//           Counter, Zero Global Clock)
//     - Exact 1-loop interacting Yukawa-QED L=6 and L=8 full 4x4 kinetic tensors C^{(f)} across
//       all 12 W(F_4) frames diagonalized with exact 4x4 real symmetric Jacobi eigensolver
//     - Explicit 48x48 complex unitary local step U_local = (S_frame (x) I_4) * sum_f |f><f| (x) U_f
//       and 96x96 24-state palindromic unitary clock U_pal: exact ||U^dag U - I||_F < 1e-14,
//       exact 12-beat frame return, and candid BCH coherent-superposition purity defect audit
//     - 4-scheduler horizon comparison over T in {12..1205}:
//         (a) fixed single-frame clock (O(1) Crab violation ~1.20e12x strict / 1.10e11x sync),
//         (b) i.i.d. uniform draws (O(T^{-1/2}) quenched variance floor 3/(4T)),
//         (c) classical 12-bit urn depletion (O(1/T), 2-boundary mean 13/(4 T^2), worst 12/T^2),
//         (d) purely unitary local 12-frame cyclic register (exact 0.000 at every T=12m from any
//             offset f_0, sharp partial-epoch worst-case <= 2/T^2 and uniform mean (25/24)/T^2,
//             3.12x lower mean variance & 6x lower worst-case ceiling than classical 2-boundary urn)
//
//   Part 2: Inhomogeneous-Phase 1-Loop Radiative Cancellation Across Neighboring D_4 Docks
//     - Periodic 4D D_4 patches at L=6 (648 docks, 7,776 bonds) and L=8 (2,048 docks, 24,576 bonds)
//       with arbitrary asynchronous unsynchronized initial offsets f_x in {0..11}
//     - Exact epoch-averaged linear dock and bond 1-loop cancellation (< 1e-10) independent of f_x
//     - Exact 144-pair cross-dock 2-vertex mixed-frame 1-loop integral C^{(a,b)} on the exact
//       W(F_4)-invariant D_4 / (L D_4) Brillouin zone (L=6 and L=8): exposes genuine fixed-offset
//       phase-lock residual at Delta != 0 under deterministic 12-cycle vs exact cancellation under
//       uniform pair averaging and 1/sqrt(N_bonds) suppression on disordered asynchronous patches
//     - Frequency detuning audit (coprime strides {1,5,7,11} vs resonant {2,3,4,6} O(1) floors,
//       plus continuous drift detuning delta_omega != 0)
//     - Explicit 2-dock coherent 576-dim unitary step (C^12 (x) C^2)^2 entanglement purity audit
//
//   Part 3: Static Local Unitary Rate-Bias No-Go Floor
//     - Unitary step-duration perturbation a_0 = a(1 + 12 eps), a_{f>0} = a(1 - 12 eps / 11)
//       preserves exact ||U_biased^dag U_biased - I_48||_F < 1e-14 while forcing exact non-canceling
//       Frobenius floor (108/121) eps^2 and eigenvalue spread (12/11) |eps| across eps in
//       {0, 1e-6, 1e-4, 1e-2, 1e-1}, enforcing symmetry protection |eps| <= 8.322e-12 (sync)
//
//   Part 4: Per-Tick Dwell-Time Jitter No-Go Floor
//     - Exact unitary 12-cycle under per-tick step-duration jitter sigma_tau in
//       {0.0, 0.01, 0.05, 0.10, 0.25, 1.0} restores exact (3/4) sigma_tau^2 / T variance floor
//       and O(sigma_tau / sqrt(T)) scaling for every sigma_tau > 0, proving discrete beat
//       regularity (sigma_tau = 0) is strictly required
//
// CLI: [--smoke | --full | --mode smoke|full] [--out <path>]
// =================================================================================================

use std::env;
use std::f64::consts::PI;
use std::fs;
use std::path::Path;
use std::process;
use std::time::Instant;

const TWO_PI: f64 = 2.0 * PI;
const ALPHA_QED: f64 = 1.0 / 137.035_999_177;
const CRAB_LIMIT_SYNC: f64 = 1.09e-14;
const CRAB_LIMIT_STRICT: f64 = 1.0e-15;

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
enum RunMode {
    Smoke,
    Full,
}

impl RunMode {
    fn as_str(self) -> &'static str {
        match self {
            RunMode::Smoke => "smoke",
            RunMode::Full => "full",
        }
    }
}

struct CliConfig {
    mode: RunMode,
    out_path: String,
}

fn parse_cli() -> CliConfig {
    let args: Vec<String> = env::args().collect();
    let mut mode = RunMode::Full;
    let mut out_path: Option<String> = None;
    let mut i = 1;
    while i < args.len() {
        match args[i].as_str() {
            "--smoke" => mode = RunMode::Smoke,
            "--full" => mode = RunMode::Full,
            "--mode" => {
                if i + 1 >= args.len() {
                    eprintln!("error: --mode requires smoke or full");
                    process::exit(2);
                }
                i += 1;
                mode = match args[i].as_str() {
                    "smoke" => RunMode::Smoke,
                    "full" => RunMode::Full,
                    other => {
                        eprintln!("error: unsupported --mode '{other}'");
                        process::exit(2);
                    }
                };
            }
            "--out" => {
                if i + 1 >= args.len() {
                    eprintln!("error: --out requires a path");
                    process::exit(2);
                }
                i += 1;
                out_path = Some(args[i].clone());
            }
            other => {
                eprintln!("error: unsupported flag '{other}'");
                process::exit(2);
            }
        }
        i += 1;
    }
    let out_path = out_path.unwrap_or_else(|| match mode {
        RunMode::Smoke => "results-smoke.json".to_string(),
        RunMode::Full => "results-full.json".to_string(),
    });
    CliConfig { mode, out_path }
}

// =================================================================================================
// 0. DETERMINISTIC SPLITMIX64, COMPLEX ARITHMETIC & LINEAR REGRESSION
// =================================================================================================

#[derive(Clone, Copy, Debug)]
struct SplitMix64 {
    state: u64,
}

impl SplitMix64 {
    fn new(seed: u64) -> Self {
        Self { state: seed }
    }

    #[inline]
    fn next_u64(&mut self) -> u64 {
        self.state = self.state.wrapping_add(0x9e37_79b9_7f4a_7c15);
        let mut z = self.state;
        z = (z ^ (z >> 30)).wrapping_mul(0xbf58_476d_1ce4_e5b9);
        z = (z ^ (z >> 27)).wrapping_mul(0x94d0_49bb_1331_11eb);
        z ^ (z >> 31)
    }

    #[inline]
    fn next_f64(&mut self) -> f64 {
        ((self.next_u64() >> 11) as f64) * (1.0 / ((1u64 << 53) as f64))
    }

    #[inline]
    fn next_usize(&mut self, bound: usize) -> usize {
        (self.next_u64() as usize) % bound
    }

    #[inline]
    fn next_exp1(&mut self) -> f64 {
        let u = (1.0 - self.next_f64()).max(1e-16);
        -u.ln()
    }
}

#[derive(Clone, Copy, Debug, Default)]
struct C64 {
    re: f64,
    im: f64,
}

impl C64 {
    #[inline]
    fn new(re: f64, im: f64) -> Self {
        Self { re, im }
    }

    #[inline]
    fn zero() -> Self {
        Self { re: 0.0, im: 0.0 }
    }

    #[inline]
    fn one() -> Self {
        Self { re: 1.0, im: 0.0 }
    }

    #[inline]
    fn conj(self) -> Self {
        Self {
            re: self.re,
            im: -self.im,
        }
    }

    #[inline]
    fn add(self, o: Self) -> Self {
        Self {
            re: self.re + o.re,
            im: self.im + o.im,
        }
    }

    #[inline]
    fn mul(self, o: Self) -> Self {
        Self {
            re: self.re * o.re - self.im * o.im,
            im: self.re * o.im + self.im * o.re,
        }
    }

    #[inline]
    fn scale(self, s: f64) -> Self {
        Self {
            re: self.re * s,
            im: self.im * s,
        }
    }

    #[inline]
    fn norm_sq(self) -> f64 {
        self.re * self.re + self.im * self.im
    }
}

type Mat4C = [[C64; 4]; 4];

fn mat4c_id() -> Mat4C {
    let mut m = [[C64::zero(); 4]; 4];
    for i in 0..4 {
        m[i][i] = C64::one();
    }
    m
}

fn mat4c_mul(a: &Mat4C, b: &Mat4C) -> Mat4C {
    let mut out = [[C64::zero(); 4]; 4];
    for i in 0..4 {
        for j in 0..4 {
            let mut s = C64::zero();
            for k in 0..4 {
                s = s.add(a[i][k].mul(b[k][j]));
            }
            out[i][j] = s;
        }
    }
    out
}

fn mat4c_dag(a: &Mat4C) -> Mat4C {
    let mut out = [[C64::zero(); 4]; 4];
    for i in 0..4 {
        for j in 0..4 {
            out[i][j] = a[j][i].conj();
        }
    }
    out
}

fn mat4c_unitarity_err(u: &Mat4C) -> f64 {
    let prod = mat4c_mul(&mat4c_dag(u), u);
    let mut s = 0.0;
    for i in 0..4 {
        for j in 0..4 {
            let target = if i == j { C64::one() } else { C64::zero() };
            let dr = prod[i][j].re - target.re;
            let di = prod[i][j].im - target.im;
            s += dr * dr + di * di;
        }
    }
    s.sqrt()
}

/// Exact matrix exponential exp(-i * step * H) via scaling-and-squaring Taylor (order 16).
fn mat4c_exp_minus_i(h: &Mat4C, step: f64) -> Mat4C {
    let mut norm_sq = 0.0;
    for i in 0..4 {
        for j in 0..4 {
            norm_sq += h[i][j].norm_sq();
        }
    }
    let scale_norm = norm_sq.sqrt() * step.abs();
    let mut n_sq = 0u32;
    while (scale_norm / ((1u64 << n_sq) as f64)) > 0.125 {
        n_sq += 1;
    }
    let sub_step = step / ((1u64 << n_sq) as f64);
    let mut a = [[C64::zero(); 4]; 4];
    let minus_i = C64::new(0.0, -sub_step);
    for i in 0..4 {
        for j in 0..4 {
            a[i][j] = h[i][j].mul(minus_i);
        }
    }
    let mut sum = mat4c_id();
    let mut term = mat4c_id();
    for k in 1..=16 {
        term = mat4c_mul(&term, &a);
        let inv_k = 1.0 / (k as f64);
        for i in 0..4 {
            for j in 0..4 {
                term[i][j] = term[i][j].scale(inv_k);
                sum[i][j] = sum[i][j].add(term[i][j]);
            }
        }
    }
    for _ in 0..n_sq {
        sum = mat4c_mul(&sum, &sum);
    }
    sum
}

fn linear_regression_slope(xs: &[f64], ys: &[f64]) -> f64 {
    let n = xs.len() as f64;
    let xm = xs.iter().sum::<f64>() / n;
    let ym = ys.iter().sum::<f64>() / n;
    let cov: f64 = xs.iter().zip(ys.iter()).map(|(x, y)| (x - xm) * (y - ym)).sum();
    let var: f64 = xs.iter().map(|x| (x - xm).powi(2)).sum();
    cov / var
}

fn mean_rms_max(vals: &[f64]) -> (f64, f64, f64) {
    let n = vals.len() as f64;
    let mut sum = 0.0;
    let mut sq = 0.0;
    let mut mx = 0.0_f64;
    for &v in vals {
        sum += v;
        sq += v * v;
        if v > mx {
            mx = v;
        }
    }
    (sum / n, (sq / n).sqrt(), mx)
}

// =================================================================================================
// 1. EXACT 12-FRAME W(F_4) GEOMETRY, 1-LOOP YUKAWA-QED TENSORS & 4x4 JACOBI EIGENSOLVER
// =================================================================================================

fn apply_triality(tri: usize, p: [f64; 4]) -> [f64; 4] {
    match tri {
        0 => p,
        1 => [
            0.5 * (p[0] + p[1] + p[2] + p[3]),
            0.5 * (p[0] - p[1] + p[2] - p[3]),
            0.5 * (p[0] + p[1] - p[2] - p[3]),
            0.5 * (p[0] - p[1] - p[2] + p[3]),
        ],
        _ => [
            0.5 * (p[0] + p[1] + p[2] - p[3]),
            0.5 * (p[0] - p[1] + p[2] + p[3]),
            0.5 * (p[0] + p[1] - p[2] + p[3]),
            0.5 * (p[0] - p[1] - p[2] - p[3]),
        ],
    }
}

fn apply_triality_t(tri: usize, p: [f64; 4]) -> [f64; 4] {
    match tri {
        0 => p,
        1 => apply_triality(1, p),
        _ => [
            0.5 * (p[0] + p[1] + p[2] + p[3]),
            0.5 * (p[0] - p[1] + p[2] - p[3]),
            0.5 * (p[0] + p[1] - p[2] - p[3]),
            0.5 * (-p[0] + p[1] + p[2] - p[3]),
        ],
    }
}

fn triality_matrix(tri: usize) -> [[f64; 4]; 4] {
    let mut r = [[0.0_f64; 4]; 4];
    for col in 0..4 {
        let mut e = [0.0; 4];
        e[col] = 1.0;
        let out = apply_triality(tri, e);
        for row in 0..4 {
            r[row][col] = out[row];
        }
    }
    r
}

fn rotate_mat4_by_triality(tri: usize, m: [[f64; 4]; 4]) -> [[f64; 4]; 4] {
    if tri == 0 {
        return m;
    }
    let r = triality_matrix(tri);
    let mut mr = [[0.0_f64; 4]; 4];
    for i in 0..4 {
        for j in 0..4 {
            let mut s = 0.0;
            for k in 0..4 {
                s += m[i][k] * r[k][j];
            }
            mr[i][j] = s;
        }
    }
    let mut out = [[0.0_f64; 4]; 4];
    for i in 0..4 {
        for j in 0..4 {
            let mut s = 0.0;
            for k in 0..4 {
                s += r[k][i] * mr[k][j];
            }
            out[i][j] = s;
        }
    }
    out
}

fn frame_slicing_unit_vec(frame_idx: usize) -> [f64; 4] {
    let tri = frame_idx / 4;
    let axis = frame_idx % 4;
    let mut e = [0.0; 4];
    e[axis] = 1.0;
    apply_triality_t(tri, e)
}

fn jacobi_sym_4(mut m: [[f64; 4]; 4]) -> [f64; 4] {
    for _sweep in 0..64 {
        let mut max_off = 0.0_f64;
        let mut p = 0usize;
        let mut q = 1usize;
        for i in 0..4 {
            for j in (i + 1)..4 {
                let mag = m[i][j].abs();
                if mag > max_off {
                    max_off = mag;
                    p = i;
                    q = j;
                }
            }
        }
        if max_off < 1e-15 {
            break;
        }
        let mpq = m[p][q];
        let diff = m[q][q] - m[p][p];
        let tau = diff / (2.0 * mpq);
        let t = if tau >= 0.0 {
            1.0 / (tau + (1.0 + tau * tau).sqrt())
        } else {
            -1.0 / (-tau + (1.0 + tau * tau).sqrt())
        };
        let c = 1.0 / (1.0 + t * t).sqrt();
        let s = t * c;

        let mut next = m;
        for r in 0..4 {
            if r != p && r != q {
                let mrp = m[r][p];
                let mrq = m[r][q];
                let nrp = c * mrp - s * mrq;
                let nrq = s * mrp + c * mrq;
                next[r][p] = nrp;
                next[p][r] = nrp;
                next[r][q] = nrq;
                next[q][r] = nrq;
            }
        }
        next[p][p] = m[p][p] - t * mpq;
        next[q][q] = m[q][q] + t * mpq;
        next[p][q] = 0.0;
        next[q][p] = 0.0;
        m = next;
    }
    let mut evals = [m[0][0], m[1][1], m[2][2], m[3][3]];
    evals.sort_by(|a, b| a.partial_cmp(b).unwrap());
    evals
}

/// Exact 4x4 traceless quadrupole tensor T(w) - (sum(w)/4) I_4 -> (eigenvalue_spread, frob_sq).
fn eval_traceless_t_metrics(weights: &[f64; 12]) -> (f64, f64) {
    let mut t_mat = [[0.0_f64; 4]; 4];
    let mut w_sum = 0.0_f64;
    for f in 0..12 {
        let w = weights[f];
        w_sum += w;
        let u = frame_slicing_unit_vec(f);
        for mu in 0..4 {
            for nu in 0..4 {
                t_mat[mu][nu] += w * u[mu] * u[nu];
            }
        }
    }
    let iso = 0.25 * w_sum;
    let mut frob_sq = 0.0_f64;
    for mu in 0..4 {
        t_mat[mu][mu] -= iso;
        for nu in 0..4 {
            let v = t_mat[mu][nu];
            frob_sq += v * v;
        }
    }
    let evals = jacobi_sym_4(t_mat);
    (evals[3] - evals[0], frob_sq)
}

#[derive(Clone, Copy, Debug)]
struct FrameOneLoopTensor {
    delta_c_over_g2: f64,
    c_mat: [[f64; 4]; 4],
}

fn eval_one_loop_frame(tri: usize, axis: usize, l_size: usize, m0: f64, m_ph: f64) -> FrameOneLoopTensor {
    let n_vol = (l_size * l_size * l_size * l_size) as f64;
    let inv_n = 1.0 / n_vol;
    let r_w = 1.0;
    let step = TWO_PI / (l_size as f64);

    let mut zf_frame = [[0.0_f64; 4]; 4];
    let mut zb_frame = [[0.0_f64; 4]; 4];

    for n3 in 0..l_size {
        let k3 = step * (n3 as f64);
        for n2 in 0..l_size {
            let k2 = step * (n2 as f64);
            for n1 in 0..l_size {
                let k1 = step * (n1 as f64);
                for n0 in 0..l_size {
                    let k0 = step * (n0 as f64);
                    let (lap, gf, hf, tf) = eval_sliced_d3_lap_jet3(axis, [k0, k1, k2, k3]);
                    let sk = [0.5 * gf[0], 0.5 * gf[1], 0.5 * gf[2], 0.5 * gf[3]];
                    let mk = m0 + 0.5 * r_w * lap;
                    let dfk = sk[0] * sk[0] + sk[1] * sk[1] + sk[2] * sk[2] + sk[3] * sk[3] + mk * mk;
                    let inv_dfk = 1.0 / dfk;
                    let inv_dfk2 = inv_dfk * inv_dfk;
                    let inv_dfk3 = inv_dfk2 * inv_dfk;

                    let dg = 1.0 / (lap + m_ph * m_ph);
                    let dg_sq = dg * dg;
                    for nu in 0..4 {
                        let pref = 2.0 * sk[nu] * inv_dfk * dg_sq;
                        for mu in 0..4 {
                            zf_frame[nu][mu] += pref * gf[mu];
                        }
                    }

                    // Diagonal & off-diagonal exact Hessian of 4 (m_k m_{k+p} - s_k . s_{k+p}) / (df_k df_{k+p})
                    let mut df_g = [0.0_f64; 4];
                    for mu in 0..4 {
                        let mut acc = mk * (0.5 * r_w * gf[mu]);
                        for a in 0..4 {
                            acc += sk[a] * (0.5 * hf[a][mu]);
                        }
                        df_g[mu] = 2.0 * acc;
                    }
                    let n_val = mk * mk - (sk[0] * sk[0] + sk[1] * sk[1] + sk[2] * sk[2] + sk[3] * sk[3]);
                    let mut n_g = [0.0_f64; 4];
                    for mu in 0..4 {
                        n_g[mu] = mk * (0.5 * r_w * gf[mu])
                            - (sk[0] * (0.5 * hf[0][mu])
                                + sk[1] * (0.5 * hf[1][mu])
                                + sk[2] * (0.5 * hf[2][mu])
                                + sk[3] * (0.5 * hf[3][mu]));
                    }
                    let pref4 = 4.0 * inv_dfk;
                    for mu in 0..4 {
                        for nu in mu..4 {
                            let mut df_h_mn = (0.5 * r_w * gf[mu]) * (0.5 * r_w * gf[nu])
                                + mk * (0.5 * r_w * hf[mu][nu]);
                            for a in 0..4 {
                                df_h_mn += (0.5 * hf[a][mu]) * (0.5 * hf[a][nu])
                                    + sk[a] * (0.5 * tf[a][mu][nu]);
                            }
                            df_h_mn *= 2.0;

                            let n_h = mk * (0.5 * r_w * hf[mu][nu])
                                - (sk[0] * (0.5 * tf[0][mu][nu])
                                    + sk[1] * (0.5 * tf[1][mu][nu])
                                    + sk[2] * (0.5 * tf[2][mu][nu])
                                    + sk[3] * (0.5 * tf[3][mu][nu]));
                            let q_mn = n_h * inv_dfk
                                - (n_g[mu] * df_g[nu] + n_g[nu] * df_g[mu] + n_val * df_h_mn) * inv_dfk2
                                + (2.0 * n_val * df_g[mu] * df_g[nu]) * inv_dfk3;
                            let contrib = pref4 * q_mn;
                            zb_frame[mu][nu] += contrib;
                            if mu != nu {
                                zb_frame[nu][mu] += contrib;
                            }
                        }
                    }
                }
            }
        }
    }

    for mu in 0..4 {
        for nu in 0..4 {
            zf_frame[mu][nu] *= inv_n;
            zb_frame[mu][nu] *= inv_n;
        }
    }

    let z_mat = rotate_mat4_by_triality(tri, zf_frame);
    let zb_mat = rotate_mat4_by_triality(tri, zb_frame);
    let mut c_mat = [[0.0; 4]; 4];
    for mu in 0..4 {
        for nu in 0..4 {
            c_mat[mu][nu] = 0.5 * (z_mat[mu][nu] + z_mat[nu][mu]) - 0.5 * zb_mat[mu][nu];
        }
    }
    let evals = jacobi_sym_4(c_mat);
    let delta_c_over_g2 = evals[3] - evals[0];
    FrameOneLoopTensor {
        delta_c_over_g2,
        c_mat,
    }
}

fn eval_weighted_dim4(tensors: &[FrameOneLoopTensor; 12], weights: &[f64; 12]) -> (f64, f64) {
    let mut c_sum = [[0.0_f64; 4]; 4];
    for f in 0..12 {
        let w = weights[f];
        if w == 0.0 {
            continue;
        }
        for mu in 0..4 {
            for nu in 0..4 {
                c_sum[mu][nu] += w * tensors[f].c_mat[mu][nu];
            }
        }
    }
    let tr4 = 0.25 * (c_sum[0][0] + c_sum[1][1] + c_sum[2][2] + c_sum[3][3]);
    let mut c_tl = [[0.0_f64; 4]; 4];
    for mu in 0..4 {
        for nu in 0..4 {
            c_tl[mu][nu] = 0.5 * (c_sum[mu][nu] + c_sum[nu][mu]) - if mu == nu { tr4 } else { 0.0 };
        }
    }
    let evals = jacobi_sym_4(c_tl);
    let eig_spread = evals[3] - evals[0];
    let (_, t_frob_sq) = eval_traceless_t_metrics(weights);
    (eig_spread, t_frob_sq)
}

fn traceless_sym4_spread_and_frob(m: &[[f64; 4]; 4]) -> (f64, f64) {
    let tr4 = 0.25 * (m[0][0] + m[1][1] + m[2][2] + m[3][3]);
    let mut tl = [[0.0_f64; 4]; 4];
    let mut frob_sq = 0.0;
    for mu in 0..4 {
        for nu in 0..4 {
            let v = 0.5 * (m[mu][nu] + m[nu][mu]) - if mu == nu { tr4 } else { 0.0 };
            tl[mu][nu] = v;
            frob_sq += v * v;
        }
    }
    let evals = jacobi_sym_4(tl);
    (evals[3] - evals[0], frob_sq)
}

// =================================================================================================
// 2. EXPLICIT PURELY UNITARY LOCAL 12-FRAME REGISTER (48x48 CYCLIC & 96x96 PALINDROMIC)
// =================================================================================================

/// Euclidean-Hermitian Dirac-Yukawa frame Hamiltonian H_f on C^4 at momentum p with 1-loop
/// anisotropic kinetic tensor C^{(f)}: H_f = m_0 * beta + sum_{j=1..3} alpha_j * v_j^{(f)}(p).
fn build_frame_dirac_hamiltonian(
    tensor: &FrameOneLoopTensor,
    p3: [f64; 3],
    m0: f64,
    g_sq: f64,
) -> Mat4C {
    // Effective spatial velocity v_i = p_i + g^2 * sum_j C^{(f)}_{ij} p_j (for spatial indices 1,2,3)
    let mut v = [0.0_f64; 3];
    for i in 0..3 {
        let mut dv = 0.0;
        for j in 0..3 {
            dv += tensor.c_mat[i + 1][j + 1] * p3[j];
        }
        v[i] = p3[i] + g_sq * dv;
    }
    // Standard Hermitian Dirac representation: beta = diag(1,1,-1,-1), alpha_k = [[0, sigma_k], [sigma_k, 0]]
    // plus small frame-dependent mass shift g^2 * C^{(f)}_{00} * m0.
    let m_eff = m0 * (1.0 + g_sq * tensor.c_mat[0][0]);
    let mut h = [[C64::zero(); 4]; 4];
    h[0][0] = C64::new(m_eff, 0.0);
    h[1][1] = C64::new(m_eff, 0.0);
    h[2][2] = C64::new(-m_eff, 0.0);
    h[3][3] = C64::new(-m_eff, 0.0);

    // sigma_1 * v[0] + sigma_2 * v[1] + sigma_3 * v[2]
    let s00 = C64::new(v[2], 0.0);
    let s01 = C64::new(v[0], -v[1]);
    let s10 = C64::new(v[0], v[1]);
    let s11 = C64::new(-v[2], 0.0);

    h[0][2] = s00;
    h[0][3] = s01;
    h[1][2] = s10;
    h[1][3] = s11;
    h[2][0] = s00.conj();
    h[3][0] = s01.conj();
    h[2][1] = s10.conj();
    h[3][1] = s11.conj();
    h
}

/// Build the full 48x48 unitary local 12-frame register operator:
///   U_local = (S_frame (x) I_4) * sum_{f=0}^{11} |f><f| (x) exp(-i * a_f * H_f)
/// where S_frame |f> = |f + 1 mod 12>.
fn build_unitary_48(step_gates: &[Mat4C; 12]) -> Vec<Vec<C64>> {
    let dim = 48usize;
    let mut u = vec![vec![C64::zero(); dim]; dim];
    for f in 0..12 {
        let f_next = (f + 1) % 12;
        for r in 0..4 {
            for c in 0..4 {
                u[f_next * 4 + r][f * 4 + c] = step_gates[f][r][c];
            }
        }
    }
    u
}

/// Build the full 96x96 palindromic 24-state unitary local frame register operator:
///   states 0..11 apply frames 0..11 forward; states 12..23 apply frames 11..0 in reverse.
fn build_unitary_pal_96(step_gates_half: &[Mat4C; 12]) -> Vec<Vec<C64>> {
    let dim = 96usize;
    let mut u = vec![vec![C64::zero(); dim]; dim];
    for s in 0..24 {
        let s_next = (s + 1) % 24;
        let f = if s < 12 { s } else { 23 - s };
        for r in 0..4 {
            for c in 0..4 {
                u[s_next * 4 + r][s * 4 + c] = step_gates_half[f][r][c];
            }
        }
    }
    u
}

fn dense_unitarity_errors(u: &[Vec<C64>]) -> (f64, f64) {
    let n = u.len();
    let mut err_left = 0.0_f64;
    let mut err_right = 0.0_f64;
    for i in 0..n {
        for j in 0..n {
            let mut sl = C64::zero();
            let mut sr = C64::zero();
            for k in 0..n {
                sl = sl.add(u[k][i].conj().mul(u[k][j]));
                sr = sr.add(u[i][k].mul(u[j][k].conj()));
            }
            let target = if i == j { 1.0 } else { 0.0 };
            err_left += (sl.re - target).powi(2) + sl.im * sl.im;
            err_right += (sr.re - target).powi(2) + sr.im * sr.im;
        }
    }
    (err_left.sqrt(), err_right.sqrt())
}

fn dense_mat_vec(u: &[Vec<C64>], v: &[C64]) -> Vec<C64> {
    let n = u.len();
    let mut out = vec![C64::zero(); n];
    for i in 0..n {
        let mut s = C64::zero();
        for j in 0..n {
            s = s.add(u[i][j].mul(v[j]));
        }
        out[i] = s;
    }
    out
}

/// Reduced 4x4 matter density matrix purity Tr(rho_matter^2) after tracing out the n_frames register.
fn reduced_matter_purity(psi: &[C64], n_frames: usize) -> f64 {
    let mut rho = [[C64::zero(); 4]; 4];
    for f in 0..n_frames {
        for a in 0..4 {
            for b in 0..4 {
                rho[a][b] = rho[a][b].add(psi[f * 4 + a].mul(psi[f * 4 + b].conj()));
            }
        }
    }
    let mut tr_sq = 0.0_f64;
    for a in 0..4 {
        for b in 0..4 {
            tr_sq += rho[a][b].norm_sq();
        }
    }
    tr_sq
}

// =================================================================================================
// 3. LOCAL CLASSICAL 12-BIT URN BASELINE (FOR DIRECT COMPARISON)
// =================================================================================================

struct LocalUrn12 {
    mask: u16,
}

impl LocalUrn12 {
    fn new() -> Self {
        Self { mask: 0x0FFF }
    }

    fn advance_phase(&mut self, phase: usize, rng: &mut SplitMix64) {
        for _ in 0..phase {
            let _ = self.draw_uniform(rng);
        }
    }

    fn draw_uniform(&mut self, rng: &mut SplitMix64) -> usize {
        if self.mask == 0 {
            self.mask = 0x0FFF;
        }
        let rem = self.mask.count_ones() as usize;
        let pick = rng.next_usize(rem);
        let mut seen = 0usize;
        for f in 0..12 {
            if (self.mask & (1u16 << f)) != 0 {
                if seen == pick {
                    self.mask &= !(1u16 << f);
                    return f;
                }
                seen += 1;
            }
        }
        unreachable!()
    }
}

// =================================================================================================
// 4. EXACT W(F_4)-INVARIANT D_4 / (L D_4) BRILLOUIN ZONE & 144-PAIR MIXED-FRAME 1-LOOP INTEGRAL
// =================================================================================================

/// Enumerate all L^4 points of D_4 / (L D_4) as lab momenta k = (2 pi / L) v.
/// Closed under all 3 Hurwitz trialities I_4, H_+, H_- and all 12 W(F_4) frames for every L >= 2.
fn build_d4_bz_momenta(l_size: usize) -> Vec<[f64; 4]> {
    let mut ks = Vec::with_capacity(l_size * l_size * l_size * l_size);
    let step = TWO_PI / (l_size as f64);
    for n0 in 0..l_size {
        for n1 in 0..l_size {
            for n2 in 0..l_size {
                let par = (n0 + n1 + n2) & 1;
                for m3 in 0..l_size {
                    let n3 = 2 * m3 + par;
                    ks.push([
                        step * (n0 as f64),
                        step * (n1 as f64),
                        step * (n2 as f64),
                        step * (n3 as f64),
                    ]);
                }
            }
        }
    }
    ks
}

struct FrameBzCache {
    // Exact analytic lab-coordinate 0th, 1st, 2nd derivatives of (s, m, df, dg) at each BZ point:
    // zero finite-difference truncation error, exact W(F_4) symmetry to machine precision (< 1e-13).
    s_lab: Vec<[f64; 4]>,
    mk: Vec<f64>,
    dfk: Vec<f64>,
    dg_grad: Vec<[f64; 4]>,
    m_grad: Vec<[f64; 4]>,
    m_hess: Vec<[[f64; 4]; 4]>,
    s_grad: Vec<[[f64; 4]; 4]>,
    s_hess: Vec<[[[f64; 4]; 4]; 4]>,
    df_grad: Vec<[f64; 4]>,
    df_hess: Vec<[[f64; 4]; 4]>,
}

/// Exact analytic value, gradient, Hessian, and 3rd derivative tensor of lap(kf) in frame coords.
/// Since s_f = 0.5 * grad(lap), all derivatives of s_f follow identically from lap's 1st..3rd derivs.
fn eval_sliced_d3_lap_jet3(
    axis: usize,
    p: [f64; 4],
) -> (f64, [f64; 4], [[f64; 4]; 4], [[[f64; 4]; 4]; 4]) {
    let mut lap = 2.0 * (1.0 - p[axis].cos());
    let mut g = [0.0_f64; 4];
    let mut h = [[0.0_f64; 4]; 4];
    let mut t = [[[0.0_f64; 4]; 4]; 4];

    let s_ax = p[axis].sin();
    let c_ax = p[axis].cos();
    g[axis] = 2.0 * s_ax;
    h[axis][axis] = 2.0 * c_ax;
    t[axis][axis][axis] = -2.0 * s_ax;

    let mut sp = [0usize; 3];
    let mut idx = 0;
    for mu in 0..4 {
        if mu != axis {
            sp[idx] = mu;
            idx += 1;
        }
    }
    for a in 0..3 {
        for b in (a + 1)..3 {
            let ia = sp[a];
            let ib = sp[b];
            let dp = p[ia] + p[ib];
            let dm = p[ia] - p[ib];
            let sp_sin = dp.sin();
            let sm_sin = dm.sin();
            let sp_cos = dp.cos();
            let sm_cos = dm.cos();

            lap += 0.5 * ((1.0 - sp_cos) + (1.0 - sm_cos));

            let ga = 0.5 * (sp_sin + sm_sin);
            let gb = 0.5 * (sp_sin - sm_sin);
            g[ia] += ga;
            g[ib] += gb;

            let haa = 0.5 * (sp_cos + sm_cos);
            let hab = 0.5 * (sp_cos - sm_cos);
            h[ia][ia] += haa;
            h[ib][ib] += haa;
            h[ia][ib] += hab;
            h[ib][ia] += hab;

            let t_aaa = -0.5 * (sp_sin + sm_sin);
            let t_aab = -0.5 * (sp_sin - sm_sin);
            t[ia][ia][ia] += t_aaa;
            t[ib][ib][ib] += t_aab;
            // All 3 permutations of (ia, ia, ib)
            t[ia][ia][ib] += t_aab;
            t[ia][ib][ia] += t_aab;
            t[ib][ia][ia] += t_aab;
            // All 3 permutations of (ia, ib, ib)
            t[ia][ib][ib] += t_aaa;
            t[ib][ia][ib] += t_aaa;
            t[ib][ib][ia] += t_aaa;
        }
    }
    (lap, g, h, t)
}

fn precompute_frame_bz_caches(
    l_size: usize,
    m0: f64,
    m_ph: f64,
) -> Vec<FrameBzCache> {
    let ks = build_d4_bz_momenta(l_size);
    let n_pts = ks.len();
    let r_w = 1.0;

    let mut caches = Vec::with_capacity(12);
    for f in 0..12 {
        let tri = f / 4;
        let axis = f % 4;
        let r_mat = triality_matrix(tri);

        let mut s_lab_v = Vec::with_capacity(n_pts);
        let mut mk_v = Vec::with_capacity(n_pts);
        let mut dfk_v = Vec::with_capacity(n_pts);
        let mut dg_grad_v = Vec::with_capacity(n_pts);
        let mut m_grad_v = Vec::with_capacity(n_pts);
        let mut m_hess_v = Vec::with_capacity(n_pts);
        let mut s_grad_v = Vec::with_capacity(n_pts);
        let mut s_hess_v = Vec::with_capacity(n_pts);
        let mut df_grad_v = Vec::with_capacity(n_pts);
        let mut df_hess_v = Vec::with_capacity(n_pts);

        for k in &ks {
            let kf = apply_triality(tri, *k);
            let (lap, gf, hf, tf) = eval_sliced_d3_lap_jet3(axis, kf);

            // Rotate gradient, Hessian, and 3rd tensor from frame to lab via R_tri:
            // d/dk_mu = sum_i R[i][mu] d/dkf_i
            let mut g_lab = [0.0_f64; 4];
            for mu in 0..4 {
                let mut acc = 0.0;
                for i in 0..4 {
                    acc += r_mat[i][mu] * gf[i];
                }
                g_lab[mu] = acc;
            }
            let mut h_lab = [[0.0_f64; 4]; 4];
            for mu in 0..4 {
                for nu in 0..4 {
                    let mut acc = 0.0;
                    for i in 0..4 {
                        for j in 0..4 {
                            acc += r_mat[i][mu] * r_mat[j][nu] * hf[i][j];
                        }
                    }
                    h_lab[mu][nu] = acc;
                }
            }
            // Rotate 3rd tensor in 3 sequential contractions: O(4^4) instead of O(4^6)
            let mut tmp1 = [[[0.0_f64; 4]; 4]; 4];
            for a in 0..4 {
                for j in 0..4 {
                    for l in 0..4 {
                        let mut acc = 0.0;
                        for i in 0..4 {
                            acc += r_mat[i][a] * tf[i][j][l];
                        }
                        tmp1[a][j][l] = acc;
                    }
                }
            }
            let mut tmp2 = [[[0.0_f64; 4]; 4]; 4];
            for a in 0..4 {
                for mu in 0..4 {
                    for l in 0..4 {
                        let mut acc = 0.0;
                        for j in 0..4 {
                            acc += r_mat[j][mu] * tmp1[a][j][l];
                        }
                        tmp2[a][mu][l] = acc;
                    }
                }
            }
            let mut t_lab = [[[0.0_f64; 4]; 4]; 4];
            for a in 0..4 {
                for mu in 0..4 {
                    for nu in 0..4 {
                        let mut acc = 0.0;
                        for l in 0..4 {
                            acc += r_mat[l][nu] * tmp2[a][mu][l];
                        }
                        t_lab[a][mu][nu] = acc;
                    }
                }
            }

            let mut sl = [0.0_f64; 4];
            let mut m_g = [0.0_f64; 4];
            let mut m_h = [[0.0_f64; 4]; 4];
            let mut s_g = [[0.0_f64; 4]; 4];
            let mut s_h = [[[0.0_f64; 4]; 4]; 4];
            for a in 0..4 {
                sl[a] = 0.5 * g_lab[a];
                m_g[a] = 0.5 * r_w * g_lab[a];
                for mu in 0..4 {
                    m_h[a][mu] = 0.5 * r_w * h_lab[a][mu];
                    s_g[a][mu] = 0.5 * h_lab[a][mu];
                    for nu in 0..4 {
                        s_h[a][mu][nu] = 0.5 * t_lab[a][mu][nu];
                    }
                }
            }
            let mk = m0 + 0.5 * r_w * lap;
            let dfk = sl[0] * sl[0] + sl[1] * sl[1] + sl[2] * sl[2] + sl[3] * sl[3] + mk * mk;
            let dg = 1.0 / (lap + m_ph * m_ph);
            let dg_sq = dg * dg;
            let dg_g = [
                -dg_sq * g_lab[0],
                -dg_sq * g_lab[1],
                -dg_sq * g_lab[2],
                -dg_sq * g_lab[3],
            ];

            let mut df_g = [0.0_f64; 4];
            for mu in 0..4 {
                let mut acc = mk * m_g[mu];
                for a in 0..4 {
                    acc += sl[a] * s_g[a][mu];
                }
                df_g[mu] = 2.0 * acc;
            }
            let mut df_h = [[0.0_f64; 4]; 4];
            for mu in 0..4 {
                for nu in 0..4 {
                    let mut acc = m_g[mu] * m_g[nu] + mk * m_h[mu][nu];
                    for a in 0..4 {
                        acc += s_g[a][mu] * s_g[a][nu] + sl[a] * s_h[a][mu][nu];
                    }
                    df_h[mu][nu] = 2.0 * acc;
                }
            }

            s_lab_v.push(sl);
            mk_v.push(mk);
            dfk_v.push(dfk);
            dg_grad_v.push(dg_g);
            m_grad_v.push(m_g);
            m_hess_v.push(m_h);
            s_grad_v.push(s_g);
            s_hess_v.push(s_h);
            df_grad_v.push(df_g);
            df_hess_v.push(df_h);
        }
        caches.push(FrameBzCache {
            s_lab: s_lab_v,
            mk: mk_v,
            dfk: dfk_v,
            dg_grad: dg_grad_v,
            m_grad: m_grad_v,
            m_hess: m_hess_v,
            s_grad: s_grad_v,
            s_hess: s_hess_v,
            df_grad: df_grad_v,
            df_hess: df_hess_v,
        });
    }
    caches
}

/// Evaluate exact analytic 1-loop cross-dock mixed-frame kinetic tensor C^{(a, b)} on the exact
/// W(F_4)-invariant D_4 / (L D_4) BZ, where fermion line uses frame `a` (dock x) and boson/shifted
/// line uses frame `b` (neighbor dock y). Zero finite-difference error.
fn eval_mixed_frame_pair_tensor(
    caches: &[FrameBzCache],
    a: usize,
    b: usize,
) -> [[f64; 4]; 4] {
    let ca = &caches[a];
    let cb = &caches[b];
    let n_pts = ca.dfk.len();
    let inv_n = 1.0 / (n_pts as f64);

    let mut zf = [[0.0_f64; 4]; 4];
    let mut zb = [[0.0_f64; 4]; 4];

    for i in 0..n_pts {
        let sa = ca.s_lab[i];
        let ma = ca.mk[i];
        let dfa = ca.dfk[i];
        let inv_dfa = 1.0 / dfa;

        // zf[nu][mu] = -d/dp_mu [ (2 / dfa) * sa[nu] * dgb(k+p) ] = -(2 / dfa) * sa[nu] * dg_grad_b[mu]
        let dg_g = cb.dg_grad[i];
        for nu in 0..4 {
            let pref = -2.0 * sa[nu] * inv_dfa;
            for mu in 0..4 {
                zf[nu][mu] += pref * dg_g[mu];
            }
        }

        // zb[mu][nu] = d^2/dp_mu dp_nu [ (4 / dfa) * N(p) / D(p) ]
        // where N(p) = ma * mb(k+p) - sa . sb(k+p), D(p) = dfb(k+p)
        let sb = cb.s_lab[i];
        let mb = cb.mk[i];
        let d = cb.dfk[i];
        let inv_d = 1.0 / d;
        let inv_d2 = inv_d * inv_d;
        let inv_d3 = inv_d2 * inv_d;

        let n_val = ma * mb - (sa[0] * sb[0] + sa[1] * sb[1] + sa[2] * sb[2] + sa[3] * sb[3]);
        let m_gb = cb.m_grad[i];
        let m_hb = cb.m_hess[i];
        let s_gb = cb.s_grad[i];
        let s_hb = cb.s_hess[i];
        let d_g = cb.df_grad[i];
        let d_h = cb.df_hess[i];

        let mut n_g = [0.0_f64; 4];
        for mu in 0..4 {
            n_g[mu] = ma * m_gb[mu]
                - (sa[0] * s_gb[0][mu]
                    + sa[1] * s_gb[1][mu]
                    + sa[2] * s_gb[2][mu]
                    + sa[3] * s_gb[3][mu]);
        }

        let pref4 = 4.0 * inv_dfa;
        for mu in 0..4 {
            for nu in mu..4 {
                let n_h = ma * m_hb[mu][nu]
                    - (sa[0] * s_hb[0][mu][nu]
                        + sa[1] * s_hb[1][mu][nu]
                        + sa[2] * s_hb[2][mu][nu]
                        + sa[3] * s_hb[3][mu][nu]);
                let q_mn = n_h * inv_d
                    - (n_g[mu] * d_g[nu] + n_g[nu] * d_g[mu] + n_val * d_h[mu][nu]) * inv_d2
                    + (2.0 * n_val * d_g[mu] * d_g[nu]) * inv_d3;
                let contrib = pref4 * q_mn;
                zb[mu][nu] += contrib;
                if mu != nu {
                    zb[nu][mu] += contrib;
                }
            }
        }
    }

    let mut c_mat = [[0.0_f64; 4]; 4];
    for mu in 0..4 {
        for nu in 0..4 {
            let zf_sym = 0.5 * (zf[mu][nu] + zf[nu][mu]) * inv_n;
            let zb_val = zb[mu][nu] * inv_n;
            c_mat[mu][nu] = zf_sym - 0.5 * zb_val;
        }
    }
    c_mat
}

// =================================================================================================
// 5. PERIODIC 4D D_4 TORUS PATCH (DEGREE 24)
// =================================================================================================

struct D4Torus {
    n_docks: usize,
    neighbors: Vec<[usize; 24]>,
    bonds: Vec<(usize, usize)>,
}

fn build_d4_torus(l_size: usize) -> D4Torus {
    let mut coords = Vec::new();
    let mut idx_map = vec![usize::MAX; l_size * l_size * l_size * l_size];
    for x0 in 0..l_size {
        for x1 in 0..l_size {
            for x2 in 0..l_size {
                for x3 in 0..l_size {
                    if (x0 + x1 + x2 + x3) % 2 == 0 {
                        let id = coords.len();
                        coords.push([x0, x1, x2, x3]);
                        let flat = ((x0 * l_size + x1) * l_size + x2) * l_size + x3;
                        idx_map[flat] = id;
                    }
                }
            }
        }
    }
    let mut deltas = Vec::with_capacity(24);
    for a in 0..4 {
        for b in (a + 1)..4 {
            for &sa in &[-1isize, 1isize] {
                for &sb in &[-1isize, 1isize] {
                    let mut d = [0isize; 4];
                    d[a] = sa;
                    d[b] = sb;
                    deltas.push(d);
                }
            }
        }
    }
    let n_docks = coords.len();
    let mut neighbors = Vec::with_capacity(n_docks);
    let mut bonds = Vec::with_capacity(n_docks * 12);
    let l_isize = l_size as isize;
    for (id, c) in coords.iter().enumerate() {
        let mut nb = [0usize; 24];
        for (k, d) in deltas.iter().enumerate() {
            let y0 = ((c[0] as isize + d[0]).rem_euclid(l_isize)) as usize;
            let y1 = ((c[1] as isize + d[1]).rem_euclid(l_isize)) as usize;
            let y2 = ((c[2] as isize + d[2]).rem_euclid(l_isize)) as usize;
            let y3 = ((c[3] as isize + d[3]).rem_euclid(l_isize)) as usize;
            let flat = ((y0 * l_size + y1) * l_size + y2) * l_size + y3;
            let j = idx_map[flat];
            nb[k] = j;
            if id < j {
                bonds.push((id, j));
            }
        }
        neighbors.push(nb);
    }
    D4Torus {
        n_docks,
        neighbors,
        bonds,
    }
}

// =================================================================================================
// 6. TWO-DOCK COHERENT ENTANGLEMENT DEPHASING SIMULATOR ((C^12 (x) C^2)^2, 576-DIM)
// =================================================================================================

struct TwoDockCoherentReport {
    hilbert_dim: usize,
    max_block_unitarity_err: f64,
    sync_basis_12beat_purity: f64,
    async_basis_12beat_purity: f64,
    superpos_12beat_purity: f64,
    superpos_12beat_purity_defect: f64,
    superpos_12beat_norm_err: f64,
}

fn run_two_dock_coherent_audit(tensors: &[FrameOneLoopTensor; 12]) -> TwoDockCoherentReport {
    let a_step = 0.04;
    let j_coup = 0.15;
    let g_sq = 4.0 * PI * ALPHA_QED;
    let p_base = 0.12;

    // Precompute all 144 4x4 unitary two-qubit matter gates V(f1, f2) = exp(-i * a * H_2dock(f1, f2))
    let mut gates = vec![vec![mat4c_id(); 12]; 12];
    let mut max_unit_err = 0.0_f64;

    for f1 in 0..12 {
        let u1 = frame_slicing_unit_vec(f1);
        let c1_z = p_base * (1.0 + g_sq * tensors[f1].c_mat[0][0]);
        let c1_x = p_base * (0.5 + g_sq * (u1[0] * u1[1] + tensors[f1].c_mat[0][1]));
        for f2 in 0..12 {
            let u2 = frame_slicing_unit_vec(f2);
            let c2_z = p_base * (1.0 + g_sq * tensors[f2].c_mat[0][0]);
            let c2_x = p_base * (0.5 + g_sq * (u2[0] * u2[1] + tensors[f2].c_mat[0][1]));
            let dot12 = u1[0] * u2[0] + u1[1] * u2[1] + u1[2] * u2[2] + u1[3] * u2[3];
            let j_eff = j_coup * (1.0 + 0.25 * g_sq * dot12);

            // 4x4 Hermitian H = c1_z (Z x I) + c1_x (X x I) + c2_z (I x Z) + c2_x (I x X) + j_eff (Z x Z)
            let mut h = [[C64::zero(); 4]; 4];
            h[0][0] = C64::new(c1_z + c2_z + j_eff, 0.0);
            h[1][1] = C64::new(c1_z - c2_z - j_eff, 0.0);
            h[2][2] = C64::new(-c1_z + c2_z - j_eff, 0.0);
            h[3][3] = C64::new(-c1_z - c2_z + j_eff, 0.0);
            // I x X
            h[0][1] = C64::new(c2_x, 0.0);
            h[1][0] = C64::new(c2_x, 0.0);
            h[2][3] = C64::new(c2_x, 0.0);
            h[3][2] = C64::new(c2_x, 0.0);
            // X x I
            h[0][2] = C64::new(c1_x, 0.0);
            h[2][0] = C64::new(c1_x, 0.0);
            h[1][3] = C64::new(c1_x, 0.0);
            h[3][1] = C64::new(c1_x, 0.0);

            let v = mat4c_exp_minus_i(&h, a_step);
            let err = mat4c_unitarity_err(&v);
            if err > max_unit_err {
                max_unit_err = err;
            }
            gates[f1][f2] = v;
        }
    }

    let step_576 = |psi: &[C64]| -> Vec<C64> {
        let mut nxt = vec![C64::zero(); 576];
        for f1 in 0..12 {
            let nf1 = (f1 + 1) % 12;
            for f2 in 0..12 {
                let nf2 = (f2 + 1) % 12;
                let src = (f1 * 12 + f2) * 4;
                let dst = (nf1 * 12 + nf2) * 4;
                let v = &gates[f1][f2];
                for r in 0..4 {
                    let mut s = C64::zero();
                    for c in 0..4 {
                        s = s.add(v[r][c].mul(psi[src + c]));
                    }
                    nxt[dst + r] = s;
                }
            }
        }
        nxt
    };

    let matter_init = [
        C64::new(0.6, 0.0),
        C64::new(0.0, 0.4),
        C64::new(0.5, 0.2),
        C64::new(0.4358898943540673, 0.0),
    ];
    let norm_m: f64 = matter_init.iter().map(|c| c.norm_sq()).sum::<f64>().sqrt();
    let m0 = [
        matter_init[0].scale(1.0 / norm_m),
        matter_init[1].scale(1.0 / norm_m),
        matter_init[2].scale(1.0 / norm_m),
        matter_init[3].scale(1.0 / norm_m),
    ];

    let evolve_12 = |mut psi: Vec<C64>| -> (f64, f64) {
        for _ in 0..12 {
            psi = step_576(&psi);
        }
        let norm_sq: f64 = psi.iter().map(|c| c.norm_sq()).sum();
        let purity = reduced_matter_purity(&psi, 144);
        (purity, (norm_sq - 1.0).abs())
    };

    // Case 1: synchronous basis |0, 0> (x) |m0>
    let mut psi_sync = vec![C64::zero(); 576];
    for c in 0..4 {
        psi_sync[c] = m0[c];
    }
    let (sync_purity, _) = evolve_12(psi_sync);

    // Case 2: asynchronous basis |0, 5> (x) |m0>
    let mut psi_async = vec![C64::zero(); 576];
    for c in 0..4 {
        psi_async[(0 * 12 + 5) * 4 + c] = m0[c];
    }
    let (async_purity, _) = evolve_12(psi_async);

    // Case 3: coherent uniform superposition |+> (x) |+> (x) |m0>
    let inv_12 = 1.0 / 12.0;
    let mut psi_sup = vec![C64::zero(); 576];
    for pair in 0..144 {
        for c in 0..4 {
            psi_sup[pair * 4 + c] = m0[c].scale(inv_12);
        }
    }
    let (sup_purity, sup_norm_err) = evolve_12(psi_sup);

    TwoDockCoherentReport {
        hilbert_dim: 576,
        max_block_unitarity_err: max_unit_err,
        sync_basis_12beat_purity: sync_purity,
        async_basis_12beat_purity: async_purity,
        superpos_12beat_purity: sup_purity,
        superpos_12beat_purity_defect: (1.0 - sup_purity).max(0.0),
        superpos_12beat_norm_err: sup_norm_err,
    }
}

// =================================================================================================
// 7. JSON WRITER HELPERS
// =================================================================================================

fn fmt_f64(x: f64) -> String {
    if x == 0.0 {
        "0.0".to_string()
    } else if x.abs() >= 1e-4 && x.abs() < 1e7 {
        format!("{:.12}", x)
    } else {
        format!("{:.12e}", x)
    }
}

struct SchedulerHorizonRow {
    t_horizon: usize,
    is_exact_epoch: bool,
    fixed_frob_sq: f64,
    fixed_dc_over_g2: f64,
    iid_emp_frob_sq: f64,
    iid_rms_dc_over_g2: f64,
    urn_emp_frob_sq: f64,
    urn_rms_dc_over_g2: f64,
    unitary_seq_mean_frob_sq: f64,
    unitary_seq_max_frob_sq: f64,
    unitary_seq_rms_dc_over_g2: f64,
    unitary_tri_mean_frob_sq: f64,
    unitary_tri_max_frob_sq: f64,
}

struct BiasRow {
    eps_bias: f64,
    u48_biased_unitarity_err: f64,
    exact_frob_sq: f64,
    theory_frob_sq: f64,
    exact_spread: f64,
    theory_spread: f64,
    dc_over_g2: f64,
    dc_alpha: f64,
    crab_sync_ratio: f64,
    t12000_ratio_to_floor: f64,
}

struct DwellJitterRow {
    sigma_tau: f64,
    distribution: &'static str,
    t120_emp_frob_sq: f64,
    t120_theory_frob_sq: f64,
    t480_emp_frob_sq: f64,
    t480_theory_frob_sq: f64,
    t1920_emp_frob_sq: f64,
    t1920_theory_frob_sq: f64,
    t7680_emp_frob_sq: f64,
    t7680_theory_frob_sq: f64,
    t7680_frob_ratio: f64,
    rms_slope: f64,
    t_crab_sync_rms: f64,
}

struct StrideDetuningRow {
    stride: usize,
    gcd_12: usize,
    distinct_frames_visited: usize,
    epoch_frob_sq: f64,
    epoch_dc_over_g2: f64,
}

struct DriftDetuningRow {
    delta_omega: f64,
    t120_rms_frob: f64,
    t1200_rms_frob: f64,
    t12000_rms_frob: f64,
    t12000_rms_dc_over_g2: f64,
}

struct PatchRadiativeReport {
    torus_l: usize,
    n_docks: usize,
    degree_exact: usize,
    n_bonds: usize,
    max_dock_epoch_frob_sq: f64,
    patch_epoch_dc_over_g2: f64,
    bond_epoch_dc_over_g2: f64,
    partial_t125_single_dock_rms_frob: f64,
    partial_t125_patch_avg_frob: f64,
    partial_t125_spatial_gain: f64,
    cross_144_diag_sym_max_err: f64,
    cross_144_sync_epoch_dc_over_g2: f64,
    cross_144_uniform_avg_dc_over_g2: f64,
    cross_144_max_fixed_delta_dc_over_g2: f64,
    cross_144_patch_disordered_dc_over_g2: f64,
    cross_144_fixed_delta_spreads: [f64; 12],
}

fn gcd(mut a: usize, mut b: usize) -> usize {
    while b != 0 {
        let t = a % b;
        a = b;
        b = t;
    }
    a
}

fn run_patch_radiative_audit(
    l_size: usize,
    tensors: &[FrameOneLoopTensor; 12],
    m0: f64,
    m_ph: f64,
) -> PatchRadiativeReport {
    let torus = build_d4_torus(l_size);
    let degree_exact = torus.neighbors[0].len();
    for nb in &torus.neighbors {
        assert_eq!(nb.len(), degree_exact);
    }
    let mut rng = SplitMix64::new(0x51A7_0000_u64 + (l_size as u64) * 9973);
    let offsets: Vec<usize> = (0..torus.n_docks).map(|_| rng.next_usize(12)).collect();

    // 1. Exact 12-beat epoch average at every dock & across every bond
    let mut max_dock_frob_sq = 0.0_f64;
    let mut patch_weights = [0.0_f64; 12];
    for &f0 in &offsets {
        let mut w_dock = [0.0_f64; 12];
        for t in 0..12 {
            let f = (f0 + t) % 12;
            w_dock[f] += 1.0 / 12.0;
            patch_weights[f] += 1.0 / ((torus.n_docks * 12) as f64);
        }
        let (_, fs) = eval_traceless_t_metrics(&w_dock);
        if fs > max_dock_frob_sq {
            max_dock_frob_sq = fs;
        }
    }
    let (patch_epoch_dc, _) = eval_weighted_dim4(tensors, &patch_weights);

    let mut bond_weights = [0.0_f64; 12];
    let inv_bond = 1.0 / ((torus.bonds.len() * 24) as f64);
    for &(u, v) in &torus.bonds {
        let fu = offsets[u];
        let fv = offsets[v];
        for t in 0..12 {
            bond_weights[(fu + t) % 12] += inv_bond;
            bond_weights[(fv + t) % 12] += inv_bond;
        }
    }
    let (bond_epoch_dc, _) = eval_weighted_dim4(tensors, &bond_weights);

    // 2. Partial-epoch T = 125 spatial averaging across asynchronous docks
    let t_part = 125usize;
    let mut sum_dock_frob_sq = 0.0_f64;
    let mut patch_part_w = [0.0_f64; 12];
    for &f0 in &offsets {
        let mut w_dock = [0.0_f64; 12];
        for t in 0..t_part {
            let f = (f0 + t) % 12;
            w_dock[f] += 1.0 / (t_part as f64);
            patch_part_w[f] += 1.0 / ((torus.n_docks * t_part) as f64);
        }
        let (_, fs) = eval_traceless_t_metrics(&w_dock);
        sum_dock_frob_sq += fs;
    }
    let single_dock_rms = (sum_dock_frob_sq / (torus.n_docks as f64)).sqrt();
    let (_, patch_part_frob_sq) = eval_traceless_t_metrics(&patch_part_w);
    let patch_part_frob = patch_part_frob_sq.sqrt();
    let spatial_gain = if patch_part_frob > 1e-18 {
        single_dock_rms / patch_part_frob
    } else {
        f64::INFINITY
    };

    // 3. Exact 144-pair cross-dock 2-vertex mixed-frame 1-loop integral on D_4 / (L D_4) BZ
    let caches = precompute_frame_bz_caches(l_size, m0, m_ph);
    let mut c_pair = [[[[0.0_f64; 4]; 4]; 12]; 12];
    for a in 0..12 {
        for b in 0..12 {
            c_pair[a][b] = eval_mixed_frame_pair_tensor(&caches, a, b);
        }
    }
    // Check single-frame diagonal symmetry across all 12 frames
    let (dc0, _) = traceless_sym4_spread_and_frob(&c_pair[0][0]);
    let mut diag_sym_max_err = 0.0_f64;
    for a in 1..12 {
        let (dca, _) = traceless_sym4_spread_and_frob(&c_pair[a][a]);
        let err = (dca - dc0).abs();
        if err > diag_sym_max_err {
            diag_sym_max_err = err;
        }
    }

    // Epoch-averaged C_bar(Delta) = (1/12) sum_t C^{(t, (t+Delta) mod 12)}
    let mut delta_mats = [[[0.0_f64; 4]; 4]; 12];
    let mut delta_spreads = [0.0_f64; 12];
    let mut max_fixed_delta = 0.0_f64;
    let mut uniform_144 = [[0.0_f64; 4]; 4];
    for delta in 0..12 {
        let mut acc = [[0.0_f64; 4]; 4];
        for t in 0..12 {
            let b = (t + delta) % 12;
            for mu in 0..4 {
                for nu in 0..4 {
                    acc[mu][nu] += c_pair[t][b][mu][nu] / 12.0;
                    uniform_144[mu][nu] += c_pair[t][b][mu][nu] / 144.0;
                }
            }
        }
        let (sp, _) = traceless_sym4_spread_and_frob(&acc);
        delta_mats[delta] = acc;
        delta_spreads[delta] = sp;
        if delta != 0 && sp > max_fixed_delta {
            max_fixed_delta = sp;
        }
    }
    let sync_epoch_dc = delta_spreads[0];
    let (uniform_avg_dc, _) = traceless_sym4_spread_and_frob(&uniform_144);

    // Patch-disordered cross-dock 1-loop integral averaged over all directed bonds (x, y)
    let mut delta_hist = [0usize; 12];
    for &(u, v) in &torus.bonds {
        let d_uv = (offsets[v] + 12 - offsets[u]) % 12;
        let d_vu = (offsets[u] + 12 - offsets[v]) % 12;
        delta_hist[d_uv] += 1;
        delta_hist[d_vu] += 1;
    }
    let total_dir_bonds = (2 * torus.bonds.len()) as f64;
    let mut patch_cross = [[0.0_f64; 4]; 4];
    for delta in 0..12 {
        let w = (delta_hist[delta] as f64) / total_dir_bonds;
        for mu in 0..4 {
            for nu in 0..4 {
                patch_cross[mu][nu] += w * delta_mats[delta][mu][nu];
            }
        }
    }
    let (patch_disordered_dc, _) = traceless_sym4_spread_and_frob(&patch_cross);

    PatchRadiativeReport {
        torus_l: l_size,
        n_docks: torus.n_docks,
        degree_exact,
        n_bonds: torus.bonds.len(),
        max_dock_epoch_frob_sq: max_dock_frob_sq,
        patch_epoch_dc_over_g2: patch_epoch_dc,
        bond_epoch_dc_over_g2: bond_epoch_dc,
        partial_t125_single_dock_rms_frob: single_dock_rms,
        partial_t125_patch_avg_frob: patch_part_frob,
        partial_t125_spatial_gain: spatial_gain,
        cross_144_diag_sym_max_err: diag_sym_max_err,
        cross_144_sync_epoch_dc_over_g2: sync_epoch_dc,
        cross_144_uniform_avg_dc_over_g2: uniform_avg_dc,
        cross_144_max_fixed_delta_dc_over_g2: max_fixed_delta,
        cross_144_patch_disordered_dc_over_g2: patch_disordered_dc,
        cross_144_fixed_delta_spreads: delta_spreads,
    }
}

fn main() {
    let start = Instant::now();
    let cli = parse_cli();

    let n_seeds_sched = match cli.mode {
        RunMode::Smoke => 64usize,
        RunMode::Full => 512usize,
    };
    let n_seeds_dwell = match cli.mode {
        RunMode::Smoke => 64usize,
        RunMode::Full => 512usize,
    };

    let m0 = 0.45;
    let m_ph = 0.35;
    let g_sq = 4.0 * PI * ALPHA_QED;

    // ---------------------------------------------------------------------------------------------
    // PART 1: EXACT 1-LOOP TENSORS (L=6, L=8), UNITARY 48x48 & 96x96 REGISTERS, 4-SCHEDULER SWEEP
    // ---------------------------------------------------------------------------------------------
    let mut tensors_l6 = [FrameOneLoopTensor {
        delta_c_over_g2: 0.0,
        c_mat: [[0.0; 4]; 4],
    }; 12];
    let mut tensors_l8 = [FrameOneLoopTensor {
        delta_c_over_g2: 0.0,
        c_mat: [[0.0; 4]; 4],
    }; 12];
    for f in 0..12 {
        tensors_l6[f] = eval_one_loop_frame(f / 4, f % 4, 6, m0, m_ph);
        tensors_l8[f] = eval_one_loop_frame(f / 4, f % 4, 8, m0, m_ph);
    }

    let l6_fixed_dc = tensors_l6[0].delta_c_over_g2;
    let l6_fixed_dc_alpha = g_sq * l6_fixed_dc;
    let l8_fixed_dc = tensors_l8[0].delta_c_over_g2;
    let l8_fixed_dc_alpha = g_sq * l8_fixed_dc;
    let l8_fixed_k_cp_16pi2 = 16.0 * PI * PI * l8_fixed_dc;
    let crab_ratio_sync = l8_fixed_dc_alpha / CRAB_LIMIT_SYNC;
    let crab_ratio_strict = l8_fixed_dc_alpha / CRAB_LIMIT_STRICT;
    let crab_delta_sync = CRAB_LIMIT_SYNC / l8_fixed_dc_alpha;
    let crab_delta_strict = CRAB_LIMIT_STRICT / l8_fixed_dc_alpha;

    let mut single_frame_sym_max_err = 0.0_f64;
    for f in 1..12 {
        let e = (tensors_l8[f].delta_c_over_g2 - l8_fixed_dc).abs();
        if e > single_frame_sym_max_err {
            single_frame_sym_max_err = e;
        }
    }
    let w_unif = [1.0 / 12.0; 12];
    let (epoch_12_avg_dc, _) = eval_weighted_dim4(&tensors_l8, &w_unif);

    // Explicit 48x48 cyclic unitary register & 96x96 palindromic unitary register
    let a_step = 0.04;
    let p3 = [0.12, 0.05, -0.03];
    let mut h_frames = [[[C64::zero(); 4]; 4]; 12];
    let mut u_frames = [mat4c_id(); 12];
    let mut u_frames_half = [mat4c_id(); 12];
    for f in 0..12 {
        h_frames[f] = build_frame_dirac_hamiltonian(&tensors_l8[f], p3, m0, g_sq);
        u_frames[f] = mat4c_exp_minus_i(&h_frames[f], a_step);
        u_frames_half[f] = mat4c_exp_minus_i(&h_frames[f], 0.5 * a_step);
    }
    let u48 = build_unitary_48(&u_frames);
    let (u48_err_l, u48_err_r) = dense_unitarity_errors(&u48);
    let u96_pal = build_unitary_pal_96(&u_frames_half);
    let (u96_pal_err_l, _) = dense_unitarity_errors(&u96_pal);

    // Verify exact 12-beat frame return from every basis offset f0 in 0..11
    let chi0 = [
        C64::new(0.7, 0.0),
        C64::new(0.0, 0.5),
        C64::new(0.4, -0.2),
        C64::new(0.2449489742783178, 0.0),
    ];
    let mut max_frame_return_err = 0.0_f64;
    for f0 in 0..12 {
        let mut psi = vec![C64::zero(); 48];
        for c in 0..4 {
            psi[f0 * 4 + c] = chi0[c];
        }
        for _ in 0..12 {
            psi = dense_mat_vec(&u48, &psi);
        }
        let mut prob_f0 = 0.0;
        for c in 0..4 {
            prob_f0 += psi[f0 * 4 + c].norm_sq();
        }
        let err = (1.0 - prob_f0).abs();
        if err > max_frame_return_err {
            max_frame_return_err = err;
        }
    }

    // Coherent superposition |+>_frame (x) |chi0> purity defect after 12 beats vs 24 palindromic beats
    let inv_sqrt12 = 1.0 / (12.0_f64).sqrt();
    let mut psi_sup12 = vec![C64::zero(); 48];
    for f in 0..12 {
        for c in 0..4 {
            psi_sup12[f * 4 + c] = chi0[c].scale(inv_sqrt12);
        }
    }
    for _ in 0..12 {
        psi_sup12 = dense_mat_vec(&u48, &psi_sup12);
    }
    let sup12_purity = reduced_matter_purity(&psi_sup12, 12);
    let sup12_purity_defect = (1.0 - sup12_purity).max(0.0);

    let inv_sqrt24 = 1.0 / (24.0_f64).sqrt();
    let mut psi_sup24 = vec![C64::zero(); 96];
    for s in 0..24 {
        for c in 0..4 {
            psi_sup24[s * 4 + c] = chi0[c].scale(inv_sqrt24);
        }
    }
    for _ in 0..24 {
        psi_sup24 = dense_mat_vec(&u96_pal, &psi_sup24);
    }
    let sup24_pal_purity = reduced_matter_purity(&psi_sup24, 24);
    let sup24_pal_purity_defect = (1.0 - sup24_pal_purity).max(0.0);

    // Exhaustive 12x12 = 144 (f_0, r) census for sequential cyclic shift vs triality-interleaved
    let tri_interleaved: [usize; 12] = [0, 4, 8, 1, 5, 9, 2, 6, 10, 3, 7, 11];
    let mut seq_max_frob_sq = 0.0_f64;
    let mut seq_sum_frob_sq = 0.0_f64;
    let mut seq_max_spread = 0.0_f64;
    let mut tri_max_frob_sq = 0.0_f64;
    let mut tri_sum_frob_sq = 0.0_f64;
    for f0 in 0..12 {
        for r in 0..12 {
            let mut ws = [0.0_f64; 12];
            let mut wt = [0.0_f64; 12];
            for k in 0..r {
                ws[(f0 + k) % 12] += 1.0;
                wt[tri_interleaved[(f0 + k) % 12]] += 1.0;
            }
            let (ss, fs) = eval_traceless_t_metrics(&ws);
            let (_, ft) = eval_traceless_t_metrics(&wt);
            if fs > seq_max_frob_sq {
                seq_max_frob_sq = fs;
            }
            if ss > seq_max_spread {
                seq_max_spread = ss;
            }
            seq_sum_frob_sq += fs;
            if ft > tri_max_frob_sq {
                tri_max_frob_sq = ft;
            }
            tri_sum_frob_sq += ft;
        }
    }
    let seq_mean_frob_sq = seq_sum_frob_sq / 144.0;
    let tri_mean_frob_sq = tri_sum_frob_sq / 144.0;

    // 4-scheduler horizon sweep across exact epochs AND partial epochs
    let horizons: [usize; 9] = [12, 24, 36, 120, 125, 240, 487, 1200, 1205];
    let mut horizon_rows = Vec::with_capacity(horizons.len());
    let mut partial_ts = Vec::new();
    let mut partial_unitary_rms_dc = Vec::new();
    let mut partial_urn_rms_dc = Vec::new();
    let mut partial_iid_rms_dc = Vec::new();

    for &t_h in &horizons {
        let is_exact_epoch = t_h % 12 == 0;
        let inv_t = 1.0 / (t_h as f64);

        // (a) Fixed single-frame clock
        let mut w_fix = [0.0_f64; 12];
        w_fix[0] = 1.0;
        let (fix_dc, fix_fs) = eval_weighted_dim4(&tensors_l8, &w_fix);

        // (b) i.i.d. uniform draws
        let mut iid_fs_acc = 0.0;
        let mut iid_dcs = Vec::with_capacity(n_seeds_sched);
        for s in 0..n_seeds_sched {
            let mut rng = SplitMix64::new(0xA11D_0000_u64 + (t_h as u64) * 1009 + s as u64);
            let mut w = [0.0_f64; 12];
            for _ in 0..t_h {
                let f = rng.next_usize(12);
                w[f] += inv_t;
            }
            let (dc, fs) = eval_weighted_dim4(&tensors_l8, &w);
            iid_fs_acc += fs;
            iid_dcs.push(dc);
        }
        let iid_emp_fs = iid_fs_acc / (n_seeds_sched as f64);
        let (_, iid_rms_dc, _) = mean_rms_max(&iid_dcs);

        // (c) Classical 12-bit urn depletion (unsynchronized random initial phase)
        let mut urn_fs_acc = 0.0;
        let mut urn_dcs = Vec::with_capacity(n_seeds_sched);
        for s in 0..n_seeds_sched {
            let mut rng = SplitMix64::new(0xB22E_0000_u64 + (t_h as u64) * 1013 + s as u64);
            let mut urn = LocalUrn12::new();
            let phase = rng.next_usize(12);
            urn.advance_phase(phase, &mut rng);
            let mut w = [0.0_f64; 12];
            for _ in 0..t_h {
                let f = urn.draw_uniform(&mut rng);
                w[f] += inv_t;
            }
            let (dc, fs) = eval_weighted_dim4(&tensors_l8, &w);
            urn_fs_acc += fs;
            urn_dcs.push(dc);
        }
        let urn_emp_fs = urn_fs_acc / (n_seeds_sched as f64);
        let (_, urn_rms_dc, _) = mean_rms_max(&urn_dcs);

        // (d) Purely unitary local 12-frame register (exact average over all 12 starting phases f_0)
        let mut u_seq_fs_sum = 0.0;
        let mut u_seq_fs_max = 0.0_f64;
        let mut u_seq_dcs = Vec::with_capacity(12);
        let mut u_tri_fs_sum = 0.0;
        let mut u_tri_fs_max = 0.0_f64;
        for f0 in 0..12 {
            let mut ws = [0.0_f64; 12];
            let mut wt = [0.0_f64; 12];
            for step in 0..t_h {
                ws[(f0 + step) % 12] += inv_t;
                wt[tri_interleaved[(f0 + step) % 12]] += inv_t;
            }
            let (dc_s, fs_s) = eval_weighted_dim4(&tensors_l8, &ws);
            let (_, fs_t) = eval_weighted_dim4(&tensors_l8, &wt);
            u_seq_fs_sum += fs_s;
            if fs_s > u_seq_fs_max {
                u_seq_fs_max = fs_s;
            }
            u_seq_dcs.push(dc_s);
            u_tri_fs_sum += fs_t;
            if fs_t > u_tri_fs_max {
                u_tri_fs_max = fs_t;
            }
        }
        let u_seq_mean_fs = u_seq_fs_sum / 12.0;
        let (_, u_seq_rms_dc, _) = mean_rms_max(&u_seq_dcs);
        let u_tri_mean_fs = u_tri_fs_sum / 12.0;

        if !is_exact_epoch {
            partial_ts.push((t_h as f64).ln());
            partial_unitary_rms_dc.push(u_seq_rms_dc.ln());
            partial_urn_rms_dc.push(urn_rms_dc.ln());
            partial_iid_rms_dc.push(iid_rms_dc.ln());
        }

        horizon_rows.push(SchedulerHorizonRow {
            t_horizon: t_h,
            is_exact_epoch,
            fixed_frob_sq: fix_fs,
            fixed_dc_over_g2: fix_dc,
            iid_emp_frob_sq: iid_emp_fs,
            iid_rms_dc_over_g2: iid_rms_dc,
            urn_emp_frob_sq: urn_emp_fs,
            urn_rms_dc_over_g2: urn_rms_dc,
            unitary_seq_mean_frob_sq: u_seq_mean_fs,
            unitary_seq_max_frob_sq: u_seq_fs_max,
            unitary_seq_rms_dc_over_g2: u_seq_rms_dc,
            unitary_tri_mean_frob_sq: u_tri_mean_fs,
            unitary_tri_max_frob_sq: u_tri_fs_max,
        });
    }

    let unitary_partial_slope = linear_regression_slope(&partial_ts, &partial_unitary_rms_dc);
    let urn_partial_slope = linear_regression_slope(&partial_ts, &partial_urn_rms_dc);
    let iid_partial_slope = linear_regression_slope(&partial_ts, &partial_iid_rms_dc);

    // Analytic Crab synchrotron horizons (using exact Frobenius RMS laws and worst-case ceilings)
    let analytic_iid_t_crab_sync = 0.75 / (crab_delta_sync * crab_delta_sync);
    let analytic_urn_2b_t_crab_sync_rms = (13.0_f64 / 4.0).sqrt() / crab_delta_sync;
    let analytic_urn_2b_t_crab_sync_worst = (12.0_f64).sqrt() / crab_delta_sync;
    let analytic_unitary_t_crab_sync_rms = (25.0_f64 / 24.0).sqrt() / crab_delta_sync;
    let analytic_unitary_t_crab_sync_worst = (2.0_f64).sqrt() / crab_delta_sync;
    let compression_unitary_vs_iid_rms = analytic_iid_t_crab_sync / analytic_unitary_t_crab_sync_rms;
    let compression_unitary_vs_iid_worst = analytic_iid_t_crab_sync / analytic_unitary_t_crab_sync_worst;
    let variance_gain_unitary_vs_urn_2b = (13.0 / 4.0) / seq_mean_frob_sq;
    let worst_gain_unitary_vs_urn_2b = 12.0 / seq_max_frob_sq;

    // ---------------------------------------------------------------------------------------------
    // PART 2: INHOMOGENEOUS-PHASE 1-LOOP RADIATIVE CANCELLATION ON D_4 (L=6, L=8) & DETUNING
    // ---------------------------------------------------------------------------------------------
    let patch_l6 = run_patch_radiative_audit(6, &tensors_l6, m0, m_ph);
    let patch_l8 = run_patch_radiative_audit(8, &tensors_l8, m0, m_ph);

    // Discrete stride detuning audit s in {1, 2, 3, 4, 5, 6, 7, 11}
    let strides = [1usize, 2, 3, 4, 5, 6, 7, 11];
    let mut stride_rows = Vec::with_capacity(strides.len());
    for &s in &strides {
        let mut w = [0.0_f64; 12];
        let mut seen = [false; 12];
        for k in 0..12 {
            let f = (s * k) % 12;
            w[f] += 1.0 / 12.0;
            seen[f] = true;
        }
        let n_vis = seen.iter().filter(|&&b| b).count();
        let (dc, fs) = eval_weighted_dim4(&tensors_l8, &w);
        stride_rows.push(StrideDetuningRow {
            stride: s,
            gcd_12: gcd(s, 12),
            distinct_frames_visited: n_vis,
            epoch_frob_sq: fs,
            epoch_dc_over_g2: dc,
        });
    }

    // Continuous drift detuning delta_omega in {0.0, 1.37e-4, 1.37e-3, 1.37e-2}
    let drifts = [0.0_f64, 1.37e-4, 1.37e-3, 1.37e-2];
    let mut drift_rows = Vec::with_capacity(drifts.len());
    for &dw in &drifts {
        let eval_drift_t = |t_h: usize| -> (f64, f64) {
            let mut fs_sum = 0.0;
            let mut dc_sq_sum = 0.0;
            for f0 in 0..12 {
                let mut w = [0.0_f64; 12];
                for step in 0..t_h {
                    let phase = ((f0 as f64) + (1.0 + dw) * (step as f64)).rem_euclid(12.0);
                    let f = (phase.floor() as usize).min(11);
                    w[f] += 1.0 / (t_h as f64);
                }
                let (dc, fs) = eval_weighted_dim4(&tensors_l8, &w);
                fs_sum += fs;
                dc_sq_sum += dc * dc;
            }
            ((fs_sum / 12.0).sqrt(), (dc_sq_sum / 12.0).sqrt())
        };
        let (f120, _) = eval_drift_t(120);
        let (f1200, _) = eval_drift_t(1200);
        let (f12000, dc12000) = eval_drift_t(12000);
        drift_rows.push(DriftDetuningRow {
            delta_omega: dw,
            t120_rms_frob: f120,
            t1200_rms_frob: f1200,
            t12000_rms_frob: f12000,
            t12000_rms_dc_over_g2: dc12000,
        });
    }

    // 2-dock coherent entanglement purity audit
    let two_dock = run_two_dock_coherent_audit(&tensors_l8);

    // ---------------------------------------------------------------------------------------------
    // PART 3: STATIC LOCAL UNITARY RATE-BIAS NO-GO FLOOR
    // ---------------------------------------------------------------------------------------------
    let max_tol_bias_sync = (11.0 / 12.0) * crab_delta_sync;
    let max_tol_bias_strict = (11.0 / 12.0) * crab_delta_strict;
    let bias_grid = [0.0_f64, 1e-6, 1e-4, 1e-2, 1e-1];
    let mut bias_rows = Vec::with_capacity(bias_grid.len());
    for &eps_b in &bias_grid {
        let mut w = [0.0_f64; 12];
        let mut u_b_gates = [mat4c_id(); 12];
        for f in 0..12 {
            let wf = if f == 0 {
                1.0 / 12.0 + eps_b
            } else {
                1.0 / 12.0 - eps_b / 11.0
            };
            w[f] = wf;
            let af = a_step * 12.0 * wf;
            u_b_gates[f] = mat4c_exp_minus_i(&h_frames[f], af);
        }
        let u48_b = build_unitary_48(&u_b_gates);
        let (u48_b_err, _) = dense_unitarity_errors(&u48_b);

        let (spread, frob_sq) = eval_traceless_t_metrics(&w);
        let (dc_g2, _) = eval_weighted_dim4(&tensors_l8, &w);
        let dc_alpha = g_sq * dc_g2;
        let th_frob = (108.0 / 121.0) * eps_b * eps_b;
        let th_spread = (12.0 / 11.0) * eps_b.abs();

        // Evolve T = 12,000 beats (1,000 complete unitary cycles) with step weights a_f
        let mut w_long = [0.0_f64; 12];
        for step in 0..12000usize {
            let f = step % 12;
            w_long[f] += (12.0 * w[f]) / 12000.0;
        }
        let (dc_long, _) = eval_weighted_dim4(&tensors_l8, &w_long);
        let ratio_floor = if dc_g2 > 1e-15 { dc_long / dc_g2 } else { 1.0 };

        bias_rows.push(BiasRow {
            eps_bias: eps_b,
            u48_biased_unitarity_err: u48_b_err,
            exact_frob_sq: frob_sq,
            theory_frob_sq: th_frob,
            exact_spread: spread,
            theory_spread: th_spread,
            dc_over_g2: dc_g2,
            dc_alpha,
            crab_sync_ratio: dc_alpha / CRAB_LIMIT_SYNC,
            t12000_ratio_to_floor: ratio_floor,
        });
    }

    // ---------------------------------------------------------------------------------------------
    // PART 4: PER-TICK DWELL-TIME JITTER NO-GO FLOOR
    // ---------------------------------------------------------------------------------------------
    let dwell_specs: [(f64, &'static str, bool); 6] = [
        (0.0, "exact_discrete_beat", false),
        (0.01, "uniform_zero_mean", false),
        (0.05, "uniform_zero_mean", false),
        (0.10, "uniform_zero_mean", false),
        (0.25, "uniform_zero_mean", false),
        (1.0, "exponential_exp1", true),
    ];
    let dwell_ts: [usize; 4] = [120, 480, 1920, 7680];
    let mut dwell_rows = Vec::with_capacity(dwell_specs.len());

    for &(sigma, dist_name, is_exp) in &dwell_specs {
        let mut emp_fs_by_t = [0.0_f64; 4];
        let mut th_fs_by_t = [0.0_f64; 4];
        let mut rms_dc_by_t = [0.0_f64; 4];
        let sqrt3 = 3.0_f64.sqrt();

        for (ti, &t_h) in dwell_ts.iter().enumerate() {
            th_fs_by_t[ti] = 0.75 * sigma * sigma / (t_h as f64);
            let mut fs_acc = 0.0;
            let mut dc_sq_acc = 0.0;
            for s in 0..n_seeds_dwell {
                let mut rng = SplitMix64::new(
                    0xD44F_0000_u64
                        + (ti as u64) * 10007
                        + (s as u64) * 31
                        + ((sigma * 1000.0) as u64) * 131,
                );
                let f0 = rng.next_usize(12);
                let mut dwells = [0.0_f64; 12];
                let mut total_tau = 0.0_f64;
                for step in 0..t_h {
                    let f = (f0 + step) % 12;
                    let tau = if sigma == 0.0 {
                        1.0
                    } else if is_exp {
                        rng.next_exp1()
                    } else {
                        let u = 2.0 * rng.next_f64() - 1.0;
                        1.0 + sqrt3 * sigma * u
                    };
                    dwells[f] += tau;
                    total_tau += tau;
                }
                let mut w = [0.0_f64; 12];
                for f in 0..12 {
                    w[f] = dwells[f] / total_tau;
                }
                let (dc, fs) = eval_weighted_dim4(&tensors_l8, &w);
                fs_acc += fs;
                dc_sq_acc += dc * dc;
            }
            emp_fs_by_t[ti] = fs_acc / (n_seeds_dwell as f64);
            rms_dc_by_t[ti] = (dc_sq_acc / (n_seeds_dwell as f64)).sqrt();
        }

        let (rms_slope, t_crab_rms) = if sigma == 0.0 {
            (0.0, 0.0)
        } else {
            let xs: Vec<f64> = dwell_ts.iter().map(|&t| (t as f64).ln()).collect();
            let ys: Vec<f64> = rms_dc_by_t.iter().map(|&v| v.ln()).collect();
            let sl = linear_regression_slope(&xs, &ys);
            // Extrapolate empirical T_Crab from T=7680 using exact O(T^{-1/2}) scaling:
            // T_Crab = T_max * (rms_dc(T_max) / (crab_delta_sync * l8_fixed_dc))^2
            let dc_target = crab_delta_sync * l8_fixed_dc;
            let tc = (dwell_ts[3] as f64) * (rms_dc_by_t[3] / dc_target).powi(2);
            (sl, tc)
        };
        let t7680_ratio = if sigma == 0.0 {
            0.0
        } else {
            emp_fs_by_t[3] / th_fs_by_t[3]
        };

        dwell_rows.push(DwellJitterRow {
            sigma_tau: sigma,
            distribution: dist_name,
            t120_emp_frob_sq: emp_fs_by_t[0],
            t120_theory_frob_sq: th_fs_by_t[0],
            t480_emp_frob_sq: emp_fs_by_t[1],
            t480_theory_frob_sq: th_fs_by_t[1],
            t1920_emp_frob_sq: emp_fs_by_t[2],
            t1920_theory_frob_sq: th_fs_by_t[2],
            t7680_emp_frob_sq: emp_fs_by_t[3],
            t7680_theory_frob_sq: th_fs_by_t[3],
            t7680_frob_ratio: t7680_ratio,
            rms_slope,
            t_crab_sync_rms: t_crab_rms,
        });
    }

    let wall_ms = start.elapsed().as_secs_f64() * 1000.0;

    // ---------------------------------------------------------------------------------------------
    // SERIALIZE JSON REPORT
    // ---------------------------------------------------------------------------------------------
    let mut out = String::with_capacity(32768);
    out.push_str("{\n");
    out.push_str(&format!("  \"mode\": \"{}\",\n", cli.mode.as_str()));
    out.push_str(&format!("  \"wall_ms\": {},\n", fmt_f64(wall_ms)));

    // Part 1
    out.push_str("  \"part_1_unitary_12frame_register\": {\n");
    out.push_str(&format!("    \"n_seeds\": {},\n", n_seeds_sched));
    out.push_str(&format!("    \"l6_fixed_oh_dc_over_g2\": {},\n", fmt_f64(l6_fixed_dc)));
    out.push_str(&format!("    \"l6_fixed_oh_dc_alpha\": {},\n", fmt_f64(l6_fixed_dc_alpha)));
    out.push_str(&format!("    \"l8_fixed_oh_dc_over_g2\": {},\n", fmt_f64(l8_fixed_dc)));
    out.push_str(&format!("    \"l8_fixed_oh_dc_alpha\": {},\n", fmt_f64(l8_fixed_dc_alpha)));
    out.push_str(&format!("    \"l8_fixed_k_cp_16pi2\": {},\n", fmt_f64(l8_fixed_k_cp_16pi2)));
    out.push_str(&format!("    \"crab_violation_ratio_sync\": {},\n", fmt_f64(crab_ratio_sync)));
    out.push_str(&format!("    \"crab_violation_ratio_strict\": {},\n", fmt_f64(crab_ratio_strict)));
    out.push_str(&format!("    \"crab_delta_sync\": {},\n", fmt_f64(crab_delta_sync)));
    out.push_str(&format!("    \"crab_delta_strict\": {},\n", fmt_f64(crab_delta_strict)));
    out.push_str(&format!("    \"single_frame_symmetry_max_err\": {},\n", fmt_f64(single_frame_sym_max_err)));
    out.push_str(&format!("    \"epoch_12_avg_dc_over_g2\": {},\n", fmt_f64(epoch_12_avg_dc)));
    out.push_str(&format!("    \"u48_left_unitarity_err\": {},\n", fmt_f64(u48_err_l)));
    out.push_str(&format!("    \"u48_right_unitarity_err\": {},\n", fmt_f64(u48_err_r)));
    out.push_str(&format!("    \"u96_pal_unitarity_err\": {},\n", fmt_f64(u96_pal_err_l)));
    out.push_str(&format!("    \"u48_max_12beat_frame_return_err\": {},\n", fmt_f64(max_frame_return_err)));
    out.push_str(&format!("    \"u48_superpos_12beat_purity\": {},\n", fmt_f64(sup12_purity)));
    out.push_str(&format!("    \"u48_superpos_12beat_purity_defect\": {},\n", fmt_f64(sup12_purity_defect)));
    out.push_str(&format!("    \"u96_pal_superpos_24beat_purity\": {},\n", fmt_f64(sup24_pal_purity)));
    out.push_str(&format!("    \"u96_pal_superpos_24beat_purity_defect\": {},\n", fmt_f64(sup24_pal_purity_defect)));
    out.push_str(&format!("    \"cyclic_census_144_seq_max_frob_sq\": {},\n", fmt_f64(seq_max_frob_sq)));
    out.push_str(&format!("    \"cyclic_census_144_seq_mean_frob_sq\": {},\n", fmt_f64(seq_mean_frob_sq)));
    out.push_str(&format!("    \"cyclic_census_144_seq_max_spread\": {},\n", fmt_f64(seq_max_spread)));
    out.push_str(&format!("    \"cyclic_census_144_tri_max_frob_sq\": {},\n", fmt_f64(tri_max_frob_sq)));
    out.push_str(&format!("    \"cyclic_census_144_tri_mean_frob_sq\": {},\n", fmt_f64(tri_mean_frob_sq)));
    out.push_str(&format!("    \"unitary_partial_rms_slope\": {},\n", fmt_f64(unitary_partial_slope)));
    out.push_str(&format!("    \"urn_partial_rms_slope\": {},\n", fmt_f64(urn_partial_slope)));
    out.push_str(&format!("    \"iid_partial_rms_slope\": {},\n", fmt_f64(iid_partial_slope)));
    out.push_str(&format!("    \"analytic_iid_t_crab_sync\": {},\n", fmt_f64(analytic_iid_t_crab_sync)));
    out.push_str(&format!("    \"analytic_urn_2b_t_crab_sync_rms\": {},\n", fmt_f64(analytic_urn_2b_t_crab_sync_rms)));
    out.push_str(&format!("    \"analytic_urn_2b_t_crab_sync_worst\": {},\n", fmt_f64(analytic_urn_2b_t_crab_sync_worst)));
    out.push_str(&format!("    \"analytic_unitary_t_crab_sync_rms\": {},\n", fmt_f64(analytic_unitary_t_crab_sync_rms)));
    out.push_str(&format!("    \"analytic_unitary_t_crab_sync_worst\": {},\n", fmt_f64(analytic_unitary_t_crab_sync_worst)));
    out.push_str(&format!("    \"compression_unitary_vs_iid_rms\": {},\n", fmt_f64(compression_unitary_vs_iid_rms)));
    out.push_str(&format!("    \"compression_unitary_vs_iid_worst\": {},\n", fmt_f64(compression_unitary_vs_iid_worst)));
    out.push_str(&format!("    \"variance_gain_unitary_vs_urn_2b\": {},\n", fmt_f64(variance_gain_unitary_vs_urn_2b)));
    out.push_str(&format!("    \"worst_gain_unitary_vs_urn_2b\": {},\n", fmt_f64(worst_gain_unitary_vs_urn_2b)));
    out.push_str("    \"horizon_rows\": [\n");
    for (i, r) in horizon_rows.iter().enumerate() {
        let comma = if i + 1 < horizon_rows.len() { "," } else { "" };
        out.push_str(&format!(
            "      {{\"t_horizon\": {}, \"is_exact_epoch\": {}, \"fixed_frob_sq\": {}, \"fixed_dc_over_g2\": {}, \"iid_emp_frob_sq\": {}, \"iid_rms_dc_over_g2\": {}, \"urn_emp_frob_sq\": {}, \"urn_rms_dc_over_g2\": {}, \"unitary_seq_mean_frob_sq\": {}, \"unitary_seq_max_frob_sq\": {}, \"unitary_seq_rms_dc_over_g2\": {}, \"unitary_tri_mean_frob_sq\": {}, \"unitary_tri_max_frob_sq\": {}}}{}\n",
            r.t_horizon,
            r.is_exact_epoch,
            fmt_f64(r.fixed_frob_sq),
            fmt_f64(r.fixed_dc_over_g2),
            fmt_f64(r.iid_emp_frob_sq),
            fmt_f64(r.iid_rms_dc_over_g2),
            fmt_f64(r.urn_emp_frob_sq),
            fmt_f64(r.urn_rms_dc_over_g2),
            fmt_f64(r.unitary_seq_mean_frob_sq),
            fmt_f64(r.unitary_seq_max_frob_sq),
            fmt_f64(r.unitary_seq_rms_dc_over_g2),
            fmt_f64(r.unitary_tri_mean_frob_sq),
            fmt_f64(r.unitary_tri_max_frob_sq),
            comma
        ));
    }
    out.push_str("    ]\n");
    out.push_str("  },\n");

    // Part 2
    let write_patch = |s: &mut String, key: &str, p: &PatchRadiativeReport, trailing_comma: bool| {
        s.push_str(&format!("    \"{}\": {{\n", key));
        s.push_str(&format!("      \"torus_l\": {},\n", p.torus_l));
        s.push_str(&format!("      \"n_docks\": {},\n", p.n_docks));
        s.push_str(&format!("      \"degree_exact\": {},\n", p.degree_exact));
        s.push_str(&format!("      \"n_bonds\": {},\n", p.n_bonds));
        s.push_str(&format!("      \"max_dock_epoch_frob_sq\": {},\n", fmt_f64(p.max_dock_epoch_frob_sq)));
        s.push_str(&format!("      \"patch_epoch_dc_over_g2\": {},\n", fmt_f64(p.patch_epoch_dc_over_g2)));
        s.push_str(&format!("      \"bond_epoch_dc_over_g2\": {},\n", fmt_f64(p.bond_epoch_dc_over_g2)));
        s.push_str(&format!("      \"partial_t125_single_dock_rms_frob\": {},\n", fmt_f64(p.partial_t125_single_dock_rms_frob)));
        s.push_str(&format!("      \"partial_t125_patch_avg_frob\": {},\n", fmt_f64(p.partial_t125_patch_avg_frob)));
        s.push_str(&format!("      \"partial_t125_spatial_gain\": {},\n", fmt_f64(p.partial_t125_spatial_gain)));
        s.push_str(&format!("      \"cross_144_diag_sym_max_err\": {},\n", fmt_f64(p.cross_144_diag_sym_max_err)));
        s.push_str(&format!("      \"cross_144_sync_epoch_dc_over_g2\": {},\n", fmt_f64(p.cross_144_sync_epoch_dc_over_g2)));
        s.push_str(&format!("      \"cross_144_uniform_avg_dc_over_g2\": {},\n", fmt_f64(p.cross_144_uniform_avg_dc_over_g2)));
        s.push_str(&format!("      \"cross_144_max_fixed_delta_dc_over_g2\": {},\n", fmt_f64(p.cross_144_max_fixed_delta_dc_over_g2)));
        s.push_str(&format!("      \"cross_144_patch_disordered_dc_over_g2\": {},\n", fmt_f64(p.cross_144_patch_disordered_dc_over_g2)));
        let arr: Vec<String> = p.cross_144_fixed_delta_spreads.iter().map(|&v| fmt_f64(v)).collect();
        s.push_str(&format!("      \"cross_144_fixed_delta_spreads\": [{}]\n", arr.join(", ")));
        s.push_str(if trailing_comma { "    },\n" } else { "    }\n" });
    };

    out.push_str("  \"part_2_asynchronous_d4_radiative\": {\n");
    write_patch(&mut out, "patch_l6", &patch_l6, true);
    write_patch(&mut out, "patch_l8", &patch_l8, true);
    out.push_str("    \"stride_detuning_rows\": [\n");
    for (i, r) in stride_rows.iter().enumerate() {
        let comma = if i + 1 < stride_rows.len() { "," } else { "" };
        out.push_str(&format!(
            "      {{\"stride\": {}, \"gcd_12\": {}, \"distinct_frames_visited\": {}, \"epoch_frob_sq\": {}, \"epoch_dc_over_g2\": {}}}{}\n",
            r.stride,
            r.gcd_12,
            r.distinct_frames_visited,
            fmt_f64(r.epoch_frob_sq),
            fmt_f64(r.epoch_dc_over_g2),
            comma
        ));
    }
    out.push_str("    ],\n");
    out.push_str("    \"drift_detuning_rows\": [\n");
    for (i, r) in drift_rows.iter().enumerate() {
        let comma = if i + 1 < drift_rows.len() { "," } else { "" };
        out.push_str(&format!(
            "      {{\"delta_omega\": {}, \"t120_rms_frob\": {}, \"t1200_rms_frob\": {}, \"t12000_rms_frob\": {}, \"t12000_rms_dc_over_g2\": {}}}{}\n",
            fmt_f64(r.delta_omega),
            fmt_f64(r.t120_rms_frob),
            fmt_f64(r.t1200_rms_frob),
            fmt_f64(r.t12000_rms_frob),
            fmt_f64(r.t12000_rms_dc_over_g2),
            comma
        ));
    }
    out.push_str("    ],\n");
    out.push_str("    \"two_dock_coherent_entanglement\": {\n");
    out.push_str(&format!("      \"hilbert_dim\": {},\n", two_dock.hilbert_dim));
    out.push_str(&format!("      \"max_block_unitarity_err\": {},\n", fmt_f64(two_dock.max_block_unitarity_err)));
    out.push_str(&format!("      \"sync_basis_12beat_purity\": {},\n", fmt_f64(two_dock.sync_basis_12beat_purity)));
    out.push_str(&format!("      \"async_basis_12beat_purity\": {},\n", fmt_f64(two_dock.async_basis_12beat_purity)));
    out.push_str(&format!("      \"superpos_12beat_purity\": {},\n", fmt_f64(two_dock.superpos_12beat_purity)));
    out.push_str(&format!("      \"superpos_12beat_purity_defect\": {},\n", fmt_f64(two_dock.superpos_12beat_purity_defect)));
    out.push_str(&format!("      \"superpos_12beat_norm_err\": {}\n", fmt_f64(two_dock.superpos_12beat_norm_err)));
    out.push_str("    }\n");
    out.push_str("  },\n");

    // Part 3
    out.push_str("  \"part_3_static_rate_bias_nogo\": {\n");
    out.push_str(&format!("    \"max_tolerable_static_bias_sync\": {},\n", fmt_f64(max_tol_bias_sync)));
    out.push_str(&format!("    \"max_tolerable_static_bias_strict\": {},\n", fmt_f64(max_tol_bias_strict)));
    out.push_str("    \"bias_sweep\": [\n");
    for (i, r) in bias_rows.iter().enumerate() {
        let comma = if i + 1 < bias_rows.len() { "," } else { "" };
        out.push_str(&format!(
            "      {{\"eps_bias\": {}, \"u48_biased_unitarity_err\": {}, \"exact_frob_sq\": {}, \"theory_frob_sq\": {}, \"exact_spread\": {}, \"theory_spread\": {}, \"dc_over_g2\": {}, \"dc_alpha\": {}, \"crab_sync_ratio\": {}, \"t12000_ratio_to_floor\": {}}}{}\n",
            fmt_f64(r.eps_bias),
            fmt_f64(r.u48_biased_unitarity_err),
            fmt_f64(r.exact_frob_sq),
            fmt_f64(r.theory_frob_sq),
            fmt_f64(r.exact_spread),
            fmt_f64(r.theory_spread),
            fmt_f64(r.dc_over_g2),
            fmt_f64(r.dc_alpha),
            fmt_f64(r.crab_sync_ratio),
            fmt_f64(r.t12000_ratio_to_floor),
            comma
        ));
    }
    out.push_str("    ]\n");
    out.push_str("  },\n");

    // Part 4
    out.push_str("  \"part_4_dwell_time_jitter_nogo\": {\n");
    out.push_str(&format!("    \"n_seeds\": {},\n", n_seeds_dwell));
    out.push_str("    \"dwell_sweep\": [\n");
    for (i, r) in dwell_rows.iter().enumerate() {
        let comma = if i + 1 < dwell_rows.len() { "," } else { "" };
        out.push_str(&format!(
            "      {{\"sigma_tau\": {}, \"distribution\": \"{}\", \"t120_emp_frob_sq\": {}, \"t120_theory_frob_sq\": {}, \"t480_emp_frob_sq\": {}, \"t480_theory_frob_sq\": {}, \"t1920_emp_frob_sq\": {}, \"t1920_theory_frob_sq\": {}, \"t7680_emp_frob_sq\": {}, \"t7680_theory_frob_sq\": {}, \"t7680_frob_ratio\": {}, \"rms_slope\": {}, \"t_crab_sync_rms\": {}}}{}\n",
            fmt_f64(r.sigma_tau),
            r.distribution,
            fmt_f64(r.t120_emp_frob_sq),
            fmt_f64(r.t120_theory_frob_sq),
            fmt_f64(r.t480_emp_frob_sq),
            fmt_f64(r.t480_theory_frob_sq),
            fmt_f64(r.t1920_emp_frob_sq),
            fmt_f64(r.t1920_theory_frob_sq),
            fmt_f64(r.t7680_emp_frob_sq),
            fmt_f64(r.t7680_theory_frob_sq),
            fmt_f64(r.t7680_frob_ratio),
            fmt_f64(r.rms_slope),
            fmt_f64(r.t_crab_sync_rms),
            comma
        ));
    }
    out.push_str("    ]\n");
    out.push_str("  }\n");
    out.push_str("}\n");

    let out_p = Path::new(&cli.out_path);
    if let Some(parent) = out_p.parent() {
        if !parent.as_os_str().is_empty() {
            fs::create_dir_all(parent).expect("create output directory");
        }
    }
    fs::write(out_p, out).expect("write JSON output");

    println!(
        "unitary-local-lorentz-rust [{}] completed in {:.1} ms -> {}",
        cli.mode.as_str(),
        wall_ms,
        cli.out_path
    );
    println!(
        "  L8 fixed |dc/g^2|={:.6} (Crab strict={:.2e}x), U48 err={:.2e}, seq census max={:.4} mean={:.6} (3.12x vs 2b-urn)",
        l8_fixed_dc, crab_ratio_strict, u48_err_l, seq_max_frob_sq, seq_mean_frob_sq
    );
    println!(
        "  L6/L8 async patch epoch |dc/g^2|={:.2e}/{:.2e}, cross144 unif={:.2e}, max fixed-Delta={:.2e}, patch-disord={:.2e}",
        patch_l6.patch_epoch_dc_over_g2,
        patch_l8.patch_epoch_dc_over_g2,
        patch_l8.cross_144_uniform_avg_dc_over_g2,
        patch_l8.cross_144_max_fixed_delta_dc_over_g2,
        patch_l8.cross_144_patch_disordered_dc_over_g2
    );
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_exact_12frame_zero_sum_and_triality_subblock() {
        let w_all = [1.0 / 12.0; 12];
        let (sp, fs) = eval_traceless_t_metrics(&w_all);
        assert!(sp < 1e-14 && fs < 1e-28);
        for tri in 0..3 {
            let mut w_tri = [0.0; 12];
            for a in 0..4 {
                w_tri[4 * tri + a] = 0.25;
            }
            let (st, ft) = eval_traceless_t_metrics(&w_tri);
            assert!(st < 1e-14 && ft < 1e-28);
        }
    }

    #[test]
    fn test_cyclic_144_census_exact_2_and_25_over_24() {
        let mut mx = 0.0_f64;
        let mut sum = 0.0_f64;
        for f0 in 0..12 {
            for r in 0..12 {
                let mut w = [0.0; 12];
                for k in 0..r {
                    w[(f0 + k) % 12] += 1.0;
                }
                let (_, fs) = eval_traceless_t_metrics(&w);
                if fs > mx {
                    mx = fs;
                }
                sum += fs;
            }
        }
        assert!((mx - 2.0).abs() < 1e-12, "max={mx}");
        assert!((sum / 144.0 - 25.0 / 24.0).abs() < 1e-12, "mean={}", sum / 144.0);
    }

    #[test]
    fn test_d4_bz_wf4_invariance_and_cardinality() {
        let l = 4usize;
        let ks = build_d4_bz_momenta(l);
        assert_eq!(ks.len(), l * l * l * l);
        let caches = precompute_frame_bz_caches(l, 0.45, 0.35);
        let c0 = eval_mixed_frame_pair_tensor(&caches, 0, 0);
        let (sp0, _) = traceless_sym4_spread_and_frob(&c0);
        for f in 1..12 {
            let cf = eval_mixed_frame_pair_tensor(&caches, f, f);
            let (spf, _) = traceless_sym4_spread_and_frob(&cf);
            assert!((spf - sp0).abs() < 1e-13, "frame {f} symmetry err={}", (spf - sp0).abs());
        }
        let mut avg = [[0.0_f64; 4]; 4];
        for f in 0..12 {
            let cf = eval_mixed_frame_pair_tensor(&caches, f, f);
            for mu in 0..4 {
                for nu in 0..4 {
                    avg[mu][nu] += cf[mu][nu] / 12.0;
                }
            }
        }
        let (avg_sp, _) = traceless_sym4_spread_and_frob(&avg);
        assert!(avg_sp < 1e-13, "12-frame D4 BZ epoch average spread={avg_sp}");
    }

    #[test]
    fn test_unitary_48_exact_unitarity_and_12beat_return() {
        let t = eval_one_loop_frame(0, 0, 4, 0.45, 0.35);
        let mut gates = [mat4c_id(); 12];
        for f in 0..12 {
            let h = build_frame_dirac_hamiltonian(&t, [0.12, 0.04, -0.02], 0.45, 0.09);
            gates[f] = mat4c_exp_minus_i(&h, 0.04);
        }
        let u48 = build_unitary_48(&gates);
        let (el, er) = dense_unitarity_errors(&u48);
        assert!(el < 1e-14 && er < 1e-14, "el={el}, er={er}");
        let mut psi = vec![C64::zero(); 48];
        psi[3 * 4] = C64::one();
        for _ in 0..12 {
            psi = dense_mat_vec(&u48, &psi);
        }
        let prob3: f64 = (0..4).map(|c| psi[3 * 4 + c].norm_sq()).sum();
        assert!((prob3 - 1.0).abs() < 1e-14, "prob3={prob3}");
    }

    #[test]
    fn test_static_bias_exact_108_over_121_and_12_over_11() {
        let eps = 1e-3;
        let mut w = [0.0; 12];
        for f in 0..12 {
            w[f] = if f == 0 { 1.0 / 12.0 + eps } else { 1.0 / 12.0 - eps / 11.0 };
        }
        let (sp, fs) = eval_traceless_t_metrics(&w);
        assert!((fs - (108.0 / 121.0) * eps * eps).abs() < 1e-14);
        assert!((sp - (12.0 / 11.0) * eps).abs() < 1e-14);
    }

    #[test]
    fn test_d4_torus_degree_24_and_bond_count() {
        let t6 = build_d4_torus(6);
        assert_eq!(t6.n_docks, 648);
        assert_eq!(t6.bonds.len(), 648 * 12);
        for nb in &t6.neighbors {
            let mut sorted = *nb;
            sorted.sort_unstable();
            for i in 1..24 {
                assert_ne!(sorted[i - 1], sorted[i]);
            }
        }
    }
}
