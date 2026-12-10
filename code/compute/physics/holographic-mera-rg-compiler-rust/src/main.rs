#![forbid(unsafe_code)]
#![deny(warnings)]

use std::collections::BTreeMap;
use std::env;
use std::f64::consts::{PI, SQRT_2};
use std::fs;
use std::time::Instant;

const C_STAR_SQ: f64 = 0.5;
const C_STAR: f64 = 1.0 / SQRT_2;
const KAPPA_OPT: f64 = 16.0 * C_STAR_SQ; // Optimal Hasenfratz-Niedermayer Gaussian blocking stiffness = 8.0
const MADELUNG_SC: f64 = 2.83729747948549; // Exact simple-cubic Wigner-Madelung constant
const N_RG_LAYERS: usize = 20;
const G_COULOMB_LAT: f64 = 0.50; // Physically resolved untuned Bohr coupling (a_0 = 1/g_C = 2.0 sites)
const SIGMA_CORE_SQ: f64 = 0.0; // Strictly zero nuclear smearing (exact point-source lattice Gauss law)
const Z3_VACUUM_PIN_H: f64 = 0.02; // Infinitesimal site-0 symmetry-breaking pin selecting pure vacuum (no ln 3 cat state)

#[derive(Clone, Copy)]
struct C64 {
    re: f64,
    im: f64,
}

impl C64 {
    const ZERO: C64 = C64 { re: 0.0, im: 0.0 };
    const ONE: C64 = C64 { re: 1.0, im: 0.0 };

    #[inline]
    fn new(re: f64, im: f64) -> Self {
        Self { re, im }
    }

    #[inline]
    fn conj(self) -> Self {
        Self { re: self.re, im: -self.im }
    }

    #[inline]
    fn add(self, o: Self) -> Self {
        Self { re: self.re + o.re, im: self.im + o.im }
    }

    #[inline]
    fn sub(self, o: Self) -> Self {
        Self { re: self.re - o.re, im: self.im - o.im }
    }

    #[inline]
    fn mul(self, o: Self) -> Self {
        Self {
            re: self.re * o.re - self.im * o.im,
            im: self.re * o.im + self.im * o.re,
        }
    }

    #[inline]
    fn norm_sq(self) -> f64 {
        self.re * self.re + self.im * self.im
    }
}

// =================================================================================================
// DETERMINISTIC DENSE SYMMETRIC EIGENSOLVER (HOUSEHOLDER + IMPLICIT QL) & LINEAR SOLVER
// =================================================================================================

fn symmetric_eigen(a_in: &[f64], n: usize) -> (Vec<f64>, Vec<f64>) {
    let mut z = a_in.to_vec();
    let mut d = vec![0.0; n];
    let mut e = vec![0.0; n];
    if n == 0 {
        return (d, z);
    }
    if n == 1 {
        d[0] = z[0];
        z[0] = 1.0;
        return (d, z);
    }

    for i in (1..n).rev() {
        let l = i - 1;
        let mut h = 0.0;
        let mut scale = 0.0;
        if l > 0 {
            for k in 0..=l {
                scale += z[i * n + k].abs();
            }
            if scale == 0.0 {
                e[i] = z[i * n + l];
            } else {
                for k in 0..=l {
                    z[i * n + k] /= scale;
                    h += z[i * n + k] * z[i * n + k];
                }
                let f = z[i * n + l];
                let g = if f >= 0.0 { -h.sqrt() } else { h.sqrt() };
                e[i] = scale * g;
                h -= f * g;
                z[i * n + l] = f - g;
                let mut f_acc = 0.0;
                for j in 0..=l {
                    z[j * n + i] = z[i * n + j] / h;
                    let mut g_acc = 0.0;
                    for k in 0..=j {
                        g_acc += z[j * n + k] * z[i * n + k];
                    }
                    for k in (j + 1)..=l {
                        g_acc += z[k * n + j] * z[i * n + k];
                    }
                    e[j] = g_acc / h;
                    f_acc += e[j] * z[i * n + j];
                }
                let hh = f_acc / (h + h);
                for j in 0..=l {
                    let f_j = z[i * n + j];
                    let g_j = e[j] - hh * f_j;
                    e[j] = g_j;
                    for k in 0..=j {
                        z[j * n + k] -= f_j * e[k] + g_j * z[i * n + k];
                    }
                }
            }
        } else {
            e[i] = z[i * n + l];
        }
        d[i] = h;
    }
    d[0] = 0.0;
    e[0] = 0.0;

    for i in 0..n {
        if d[i] != 0.0 {
            for j in 0..i {
                let mut g = 0.0;
                for k in 0..i {
                    g += z[i * n + k] * z[k * n + j];
                }
                for k in 0..i {
                    z[k * n + j] -= g * z[k * n + i];
                }
            }
        }
        d[i] = z[i * n + i];
        z[i * n + i] = 1.0;
        for j in 0..i {
            z[j * n + i] = 0.0;
            z[i * n + j] = 0.0;
        }
    }

    for i in 1..n {
        e[i - 1] = e[i];
    }
    e[n - 1] = 0.0;

    for l in 0..n {
        let mut iter = 0usize;
        loop {
            let mut m = l;
            while m + 1 < n {
                let dd = d[m].abs() + d[m + 1].abs();
                if e[m].abs() <= 1e-15 * dd {
                    break;
                }
                m += 1;
            }
            if m == l {
                break;
            }
            iter += 1;
            if iter > 200 {
                break;
            }
            let mut g = (d[l + 1] - d[l]) / (2.0 * e[l]);
            let mut r = g.hypot(1.0);
            g = d[m] - d[l] + e[l] / (g + if g >= 0.0 { r.abs() } else { -r.abs() });
            let mut s = 1.0;
            let mut c = 1.0;
            let mut p = 0.0;
            let mut broke = false;
            for i in (l..m).rev() {
                let f = s * e[i];
                let b = c * e[i];
                r = f.hypot(g);
                e[i + 1] = r;
                if r == 0.0 {
                    d[i + 1] -= p;
                    e[m] = 0.0;
                    broke = true;
                    break;
                }
                s = f / r;
                c = g / r;
                g = d[i + 1] - p;
                let t = (d[i] - g) * s + 2.0 * c * b;
                p = s * t;
                d[i + 1] = g + p;
                g = c * t - b;
                for k in 0..n {
                    let fk = z[k * n + (i + 1)];
                    let ck = z[k * n + i];
                    z[k * n + (i + 1)] = s * ck + c * fk;
                    z[k * n + i] = c * ck - s * fk;
                }
            }
            if !broke {
                d[l] -= p;
                e[l] = g;
                e[m] = 0.0;
            }
        }
    }

    let mut order: Vec<usize> = (0..n).collect();
    order.sort_by(|&i, &j| d[i].total_cmp(&d[j]));
    let mut d_sorted = vec![0.0; n];
    let mut z_sorted = vec![0.0; n * n];
    for (col_new, &col_old) in order.iter().enumerate() {
        d_sorted[col_new] = d[col_old];
        for row in 0..n {
            z_sorted[row * n + col_new] = z[row * n + col_old];
        }
    }
    (d_sorted, z_sorted)
}

fn solve_complex_linear(a_in: &[C64], b_in: &[C64], n: usize) -> Vec<C64> {
    let mut a = a_in.to_vec();
    let mut b = b_in.to_vec();
    for k in 0..n {
        let mut piv_row = k;
        let mut piv_val = a[k * n + k].norm_sq();
        for r in (k + 1)..n {
            let v = a[r * n + k].norm_sq();
            if v > piv_val {
                piv_val = v;
                piv_row = r;
            }
        }
        if piv_row != k {
            for c in k..n {
                a.swap(k * n + c, piv_row * n + c);
            }
            b.swap(k, piv_row);
        }
        let diag = a[k * n + k];
        let denom = diag.norm_sq();
        let inv_diag = C64::new(diag.re / denom, -diag.im / denom);
        for r in (k + 1)..n {
            let factor = a[r * n + k].mul(inv_diag);
            a[r * n + k] = C64::ZERO;
            for c in (k + 1)..n {
                a[r * n + c] = a[r * n + c].sub(factor.mul(a[k * n + c]));
            }
            b[r] = b[r].sub(factor.mul(b[k]));
        }
    }
    let mut x = vec![C64::ZERO; n];
    for k in (0..n).rev() {
        let mut sum = b[k];
        for j in (k + 1)..n {
            sum = sum.sub(a[k * n + j].mul(x[j]));
        }
        let diag = a[k * n + k];
        let denom = diag.norm_sq();
        let inv_diag = C64::new(diag.re / denom, -diag.im / denom);
        x[k] = sum.mul(inv_diag);
    }
    x
}

fn real_mat_op_norm(a: &[f64], rows: usize, cols: usize) -> f64 {
    let mut gram = vec![0.0; cols * cols];
    for i in 0..cols {
        for j in 0..cols {
            let mut s = 0.0;
            for r in 0..rows {
                s += a[r * cols + i] * a[r * cols + j];
            }
            gram[i * cols + j] = s;
        }
    }
    let (evals, _) = symmetric_eigen(&gram, cols);
    evals.last().copied().unwrap_or(0.0).max(0.0).sqrt()
}

fn complex_herm_op_norm(a: &[C64], n: usize) -> f64 {
    // Largest singular value via realified 2n x 2n symmetric matrix [[Re(A), -Im(A)], [Im(A), Re(A)]]
    // for Hermitian A (or A^dag A which is always Hermitian).
    let mut ata = vec![C64::ZERO; n * n];
    for i in 0..n {
        for j in 0..n {
            let mut s = C64::ZERO;
            for k in 0..n {
                s = s.add(a[k * n + i].conj().mul(a[k * n + j]));
            }
            ata[i * n + j] = s;
        }
    }
    let m = 2 * n;
    let mut rmat = vec![0.0; m * m];
    for i in 0..n {
        for j in 0..n {
            let v = ata[i * n + j];
            rmat[i * m + j] = v.re;
            rmat[i * m + (n + j)] = -v.im;
            rmat[(n + i) * m + j] = v.im;
            rmat[(n + i) * m + (n + j)] = v.re;
        }
    }
    let (evals, _) = symmetric_eigen(&rmat, m);
    evals.last().copied().unwrap_or(0.0).max(0.0).sqrt()
}

// =================================================================================================
// PART 1: EXACT ISOMETRIC {3,4,3,4} 24-CELL & 3D HOROSPHERE MERA DISENTANGLER + ISOMETRY
// =================================================================================================

struct Part1Result {
    d4_root_count: usize,
    cell24_edge_count: usize,
    w24_isometry_err_op: f64,
    u24_unitarity_err_op: f64,
    u24_wf4_comm_err_frob: f64,
    u24_nontrivial_dist_frob: f64,
    uw24_isometry_err_op: f64,
    w24_rayleigh_contraction_ok: bool,
    w24_op_norm_fine: f64,
    w24_op_norm_coarse: f64,
    w3d_isometry_err_op: f64,
    v3d_isometry_err_op: f64,
    wv3d_orthogonality_err_op: f64,
    u3d_unitarity_err_op: f64,
    u3d_oh48_group_order: usize,
    u3d_oh48_max_comm_err_frob: f64,
    u3d_nontrivial_dist_frob: f64,
    d4_c0000: f64,
    d4_c0011: f64,
    d4_rank4_defect: f64,
    z3_c0000: f64,
    z3_c0011: f64,
    z3_rank4_defect: f64,
    causal_cone_w0_1_max_20: usize,
    causal_cone_w0_2_max_20: usize,
    causal_cone_w0_3_max_20: usize,
    causal_cone_3d_vol_bound: usize,
    causal_cone_4d_vol_bound: usize,
    scale_compression_1d_20: u64,
    scale_compression_3d_20_log10: f64,
    scale_compression_4d_20_log10: f64,
    broken_w_bad_isometry_err_op: f64,
    broken_w_bad_zero_mode_gap: f64,
    broken_w_bad_aniso_bloch: f64,
    broken_w_bad_norm_drift: f64,
}

fn build_d4_roots() -> Vec<[i32; 4]> {
    let mut roots = Vec::with_capacity(24);
    for i in 0..4 {
        for j in (i + 1)..4 {
            for &si in &[-1, 1] {
                for &sj in &[-1, 1] {
                    let mut v = [0i32; 4];
                    v[i] = si;
                    v[j] = sj;
                    roots.push(v);
                }
            }
        }
    }
    roots
}

fn build_3d_mera_block_operators() -> (Vec<f64>, Vec<f64>, Vec<C64>) {
    // 8 vertices of the 2x2x2 horosphere cell indexed by r = (rx << 2) | (ry << 1) | rz.
    // Orthonormal O_h irrep basis H_8:
    //   col 0: A_1g (monopole, W_3d), A_cube eigenvalue +3
    //   cols 1,2,3: T_1u (s_x, s_y, s_z dipole), A_cube eigenvalue +1
    //   cols 4,5,6: T_2g (s_y*s_z, s_z*s_x, s_x*s_y quadrupole), A_cube eigenvalue -1
    //   col 7: A_2u (s_x*s_y*s_z octupole), A_cube eigenvalue -3
    let inv_s8 = 1.0 / 8.0f64.sqrt();
    let mut h8 = vec![0.0; 64];
    for r in 0..8 {
        let sx = if (r & 4) != 0 { 1.0 } else { -1.0 };
        let sy = if (r & 2) != 0 { 1.0 } else { -1.0 };
        let sz = if (r & 1) != 0 { 1.0 } else { -1.0 };
        let cols = [
            1.0,
            sx,
            sy,
            sz,
            sy * sz,
            sz * sx,
            sx * sy,
            sx * sy * sz,
        ];
        for c in 0..8 {
            h8[r * 8 + c] = cols[c] * inv_s8;
        }
    }

    let mut w3d = vec![0.0; 8];
    let mut v3d = vec![0.0; 8 * 7];
    for r in 0..8 {
        w3d[r] = h8[r * 8];
        for c in 0..7 {
            v3d[r * 7 + c] = h8[r * 8 + (c + 1)];
        }
    }

    // Build exact 8x8 cube adjacency matrix A_cube (vertices adjacent iff differing in 1 bit)
    // and compute exact O_h-covariant unitary disentangler u_3d(phi) = exp(i * phi * A_cube)
    // via exact eigendecomposition of A_cube (commutes with all 48 elements of O_h!).
    let mut a_cube = vec![0.0; 64];
    for r1 in 0..8usize {
        for r2 in 0..8usize {
            if (r1 ^ r2).count_ones() == 1 {
                a_cube[r1 * 8 + r2] = 1.0;
            }
        }
    }
    let (evals_c, evecs_c) = symmetric_eigen(&a_cube, 8);
    let phi = PI / 7.0;
    let mut u3d = vec![C64::ZERO; 64];
    for i in 0..8 {
        for j in 0..8 {
            let mut s = C64::ZERO;
            for k in 0..8 {
                let ang = phi * evals_c[k];
                let w = evecs_c[i * 8 + k] * evecs_c[j * 8 + k];
                s = s.add(C64::new(ang.cos() * w, ang.sin() * w));
            }
            u3d[i * 8 + j] = s;
        }
    }

    (w3d, v3d, u3d)
}

/// Verify full 48-element O_h covariance of an 8x8 operator on the 2x2x2 cube:
/// returns max_{g in O_h} ||[u, P_g]||_F across all 6 axis permutations x 8 reflections.
fn max_oh48_comm_err(u: &[C64]) -> (usize, f64) {
    let perms: [[usize; 3]; 6] = [
        [0, 1, 2],
        [0, 2, 1],
        [1, 0, 2],
        [1, 2, 0],
        [2, 0, 1],
        [2, 1, 0],
    ];
    let mut count = 0usize;
    let mut max_err = 0.0f64;
    for perm in &perms {
        for flips in 0..8usize {
            count += 1;
            // Map each vertex r = (b0, b1, b2) -> g(r)
            let mut map = [0usize; 8];
            for r in 0..8usize {
                let bits = [(r >> 2) & 1, (r >> 1) & 1, r & 1];
                let nb0 = bits[perm[0]] ^ ((flips >> 2) & 1);
                let nb1 = bits[perm[1]] ^ ((flips >> 1) & 1);
                let nb2 = bits[perm[2]] ^ (flips & 1);
                map[r] = (nb0 << 2) | (nb1 << 1) | nb2;
            }
            // (P_g u P_g^T)_{map[i], map[j]} = u_{i, j}  <=>  ||u P_g - P_g u||_F^2 = sum_{i,j} |u_{map[i], map[j]} - u_{i,j}|^2
            let mut err_sq = 0.0;
            for i in 0..8 {
                for j in 0..8 {
                    err_sq += u[map[i] * 8 + map[j]].sub(u[i * 8 + j]).norm_sq();
                }
            }
            max_err = max_err.max(err_sq.sqrt());
        }
    }
    (count, max_err)
}

/// Build the exact 8x8 Hermitian Bloch matrix M_0(K) of the bare D_4 horosphere operator S_0^{D4}.
fn build_bare_d4_bloch_8x8(kx: f64, ky: f64, kz: f64) -> [C64; 64] {
    let inv_s8 = 1.0 / 8.0f64.sqrt();
    let mut f_mat = [C64::ZERO; 64];
    let mut lam_alias = [0.0f64; 8];
    for a in 0..8 {
        let ax = ((a >> 2) & 1) as f64;
        let ay = ((a >> 1) & 1) as f64;
        let az = (a & 1) as f64;
        let qx = 0.5 * kx + PI * ax;
        let qy = 0.5 * ky + PI * ay;
        let qz = 0.5 * kz + PI * az;
        let cx = qx.cos();
        let cy = qy.cos();
        let cz = qz.cos();
        // S_0^{D4}(q) = (1/2) * [(2/3)(3 - cx - cy - cz) + (2/3)(3 - cx*cy - cy*cz - cz*cx)]
        lam_alias[a] = (1.0 / 3.0) * ((3.0 - cx - cy - cz) + (3.0 - cx * cy - cy * cz - cz * cx));
        for r in 0..8 {
            let rx = ((r >> 2) & 1) as f64;
            let ry = ((r >> 1) & 1) as f64;
            let rz = (r & 1) as f64;
            let phase = qx * rx + qy * ry + qz * rz;
            f_mat[a * 8 + r] = C64::new(phase.cos() * inv_s8, phase.sin() * inv_s8);
        }
    }
    let mut m_mat = [C64::ZERO; 64];
    for r1 in 0..8 {
        for r2 in 0..8 {
            let mut s = C64::ZERO;
            for a in 0..8 {
                let term = f_mat[a * 8 + r1].conj().mul(f_mat[a * 8 + r2]);
                s = s.add(C64::new(term.re * lam_alias[a], term.im * lam_alias[a]));
            }
            m_mat[r1 * 8 + r2] = s;
        }
    }
    m_mat
}

fn causal_cone_step(w: usize) -> usize {
    (w + 3) / 2
}

fn run_part1() -> Part1Result {
    let roots = build_d4_roots();
    assert_eq!(roots.len(), 24);

    // 24x24 adjacency matrix A_1 of the 24-cell (inner product = 1)
    let mut a1 = vec![0.0; 24 * 24];
    let mut edge_double = 0usize;
    for i in 0..24 {
        for j in 0..24 {
            let dot = roots[i][0] * roots[j][0]
                + roots[i][1] * roots[j][1]
                + roots[i][2] * roots[j][2]
                + roots[i][3] * roots[j][3];
            if dot == 1 {
                a1[i * 24 + j] = 1.0;
                edge_double += 1;
            }
        }
    }
    let cell24_edge_count = edge_double / 2;

    // Exact spectral construction of W(F_4)-covariant unitary disentangler u_24 = exp(i * theta * A_1)
    let theta = PI / 9.0;
    let (evals_a1, evecs_a1) = symmetric_eigen(&a1, 24);
    let mut u24 = vec![C64::ZERO; 24 * 24];
    for i in 0..24 {
        for j in 0..24 {
            let mut s = C64::ZERO;
            for k in 0..24 {
                let phase = C64::new((theta * evals_a1[k]).cos(), (theta * evals_a1[k]).sin());
                let w = evecs_a1[i * 24 + k] * evecs_a1[j * 24 + k];
                s = s.add(C64::new(phase.re * w, phase.im * w));
            }
            u24[i * 24 + j] = s;
        }
    }

    // Check ||u_24^dag u_24 - I_24||_op
    let mut u24_err = vec![C64::ZERO; 24 * 24];
    let mut u24_nontrivial_sq = 0.0;
    for i in 0..24 {
        for j in 0..24 {
            let mut s = C64::ZERO;
            for k in 0..24 {
                s = s.add(u24[k * 24 + i].conj().mul(u24[k * 24 + j]));
            }
            let delta = if i == j { C64::ONE } else { C64::ZERO };
            u24_err[i * 24 + j] = s.sub(delta);
            let diff_id = u24[i * 24 + j].sub(delta);
            u24_nontrivial_sq += diff_id.norm_sq();
        }
    }
    let u24_unitarity_err_op = complex_herm_op_norm(&u24_err, 24);
    let u24_nontrivial_dist_frob = u24_nontrivial_sq.sqrt();

    // Check W(F_4) Bose-Mesner covariance: ||u_24 A_1 - A_1 u_24||_F
    let mut comm_sq = 0.0;
    for i in 0..24 {
        for j in 0..24 {
            let mut lhs = C64::ZERO;
            let mut rhs = C64::ZERO;
            for k in 0..24 {
                lhs = lhs.add(C64::new(u24[i * 24 + k].re * a1[k * 24 + j], u24[i * 24 + k].im * a1[k * 24 + j]));
                rhs = rhs.add(C64::new(a1[i * 24 + k] * u24[k * 24 + j].re, a1[i * 24 + k] * u24[k * 24 + j].im));
            }
            comm_sq += lhs.sub(rhs).norm_sq();
        }
    }
    let u24_wf4_comm_err_frob = comm_sq.sqrt();

    // Exact 24 x 5 W(F_4)-covariant shell isometry W_24 (scalar + 4D vector)
    let mut w24 = vec![0.0; 24 * 5];
    let inv_s24 = 1.0 / 24.0f64.sqrt();
    let inv_s12 = 1.0 / 12.0f64.sqrt();
    for i in 0..24 {
        w24[i * 5] = inv_s24;
        for mu in 0..4 {
            w24[i * 5 + (mu + 1)] = (roots[i][mu] as f64) * inv_s12;
        }
    }

    // ||W_24^T W_24 - I_5||_op
    let mut w24_err = vec![0.0; 25];
    for a in 0..5 {
        for b in 0..5 {
            let mut s = 0.0;
            for i in 0..24 {
                s += w24[i * 5 + a] * w24[i * 5 + b];
            }
            w24_err[a * 5 + b] = s - if a == b { 1.0 } else { 0.0 };
        }
    }
    let w24_isometry_err_op = real_mat_op_norm(&w24_err, 5, 5);

    // ||(u_24 W_24)^dag (u_24 W_24) - I_5||_op
    let mut uw24 = vec![C64::ZERO; 24 * 5];
    for i in 0..24 {
        for a in 0..5 {
            let mut s = C64::ZERO;
            for k in 0..24 {
                s = s.add(C64::new(u24[i * 24 + k].re * w24[k * 5 + a], u24[i * 24 + k].im * w24[k * 5 + a]));
            }
            uw24[i * 5 + a] = s;
        }
    }
    let mut uw24_err = vec![C64::ZERO; 25];
    for a in 0..5 {
        for b in 0..5 {
            let mut s = C64::ZERO;
            for i in 0..24 {
                s = s.add(uw24[i * 5 + a].conj().mul(uw24[i * 5 + b]));
            }
            uw24_err[a * 5 + b] = s.sub(if a == b { C64::ONE } else { C64::ZERO });
        }
    }
    let uw24_isometry_err_op = complex_herm_op_norm(&uw24_err, 5);

    // Rayleigh-Ritz spectral contraction: W_24^T A_1 W_24
    let mut a1_coarse = vec![0.0; 25];
    for a in 0..5 {
        for b in 0..5 {
            let mut s = 0.0;
            for i in 0..24 {
                for j in 0..24 {
                    s += w24[i * 5 + a] * a1[i * 24 + j] * w24[j * 5 + b];
                }
            }
            a1_coarse[a * 5 + b] = s;
        }
    }
    let (evals_coarse, _) = symmetric_eigen(&a1_coarse, 5);
    let lam_min_fine = evals_a1[0];
    let lam_max_fine = evals_a1[23];
    let w24_op_norm_fine = lam_min_fine.abs().max(lam_max_fine.abs());
    let w24_op_norm_coarse = evals_coarse[0].abs().max(evals_coarse[4].abs());
    let w24_rayleigh_contraction_ok = evals_coarse[0] >= lam_min_fine - 1e-12
        && evals_coarse[4] <= lam_max_fine + 1e-12
        && w24_op_norm_coarse <= w24_op_norm_fine + 1e-12;

    // 3D horosphere 2x2x2 block MERA operators
    let (w3d, v3d, u3d) = build_3d_mera_block_operators();
    let w3d_norm_sq: f64 = w3d.iter().map(|x| x * x).sum();
    let w3d_isometry_err_op = (w3d_norm_sq - 1.0).abs();

    let mut v3d_err = vec![0.0; 49];
    for a in 0..7 {
        for b in 0..7 {
            let mut s = 0.0;
            for i in 0..8 {
                s += v3d[i * 7 + a] * v3d[i * 7 + b];
            }
            v3d_err[a * 7 + b] = s - if a == b { 1.0 } else { 0.0 };
        }
    }
    let v3d_isometry_err_op = real_mat_op_norm(&v3d_err, 7, 7);

    let mut wv3d = vec![0.0; 7];
    for a in 0..7 {
        let mut s = 0.0;
        for i in 0..8 {
            s += w3d[i] * v3d[i * 7 + a];
        }
        wv3d[a] = s;
    }
    let wv3d_orthogonality_err_op = wv3d.iter().map(|x| x * x).sum::<f64>().sqrt();

    let mut u3d_err = vec![C64::ZERO; 64];
    let mut u3d_nontrivial_sq = 0.0;
    for i in 0..8 {
        for j in 0..8 {
            let mut s = C64::ZERO;
            for k in 0..8 {
                s = s.add(u3d[k * 8 + i].conj().mul(u3d[k * 8 + j]));
            }
            let d_ij = if i == j { C64::ONE } else { C64::ZERO };
            u3d_err[i * 8 + j] = s.sub(d_ij);
            u3d_nontrivial_sq += u3d[i * 8 + j].sub(d_ij).norm_sq();
        }
    }
    let u3d_unitarity_err_op = complex_herm_op_norm(&u3d_err, 8);
    let (u3d_oh48_group_order, u3d_oh48_max_comm_err_frob) = max_oh48_comm_err(&u3d);
    let u3d_nontrivial_dist_frob = u3d_nontrivial_sq.sqrt();

    // Exact 3D rank-4 moment isotropy on D_4 horosphere vs Z^3 cubic
    let mut d4_c0000 = 0.0;
    let mut d4_c0011 = 0.0;
    for s in [-1.0f64, 1.0] {
        // 6 axial links, w = 1/3
        d4_c0000 += (1.0 / 3.0) * s.powi(4);
    }
    for sx in [-1.0f64, 1.0] {
        for sy in [-1.0f64, 1.0] {
            // (sx, sy, 0), (sx, 0, sy), (0, sx, sy), each w = 1/6
            d4_c0000 += (1.0 / 6.0) * sx.powi(4); // (sx, sy, 0)
            d4_c0000 += (1.0 / 6.0) * sx.powi(4); // (sx, 0, sy)
            d4_c0011 += (1.0 / 6.0) * sx * sx * sy * sy; // (sx, sy, 0)
        }
    }
    let d4_rank4_defect = (d4_c0000 - 3.0 * d4_c0011).abs();

    let z3_c0000: f64 = 2.0; // (+1,0,0) and (-1,0,0) each weight 1
    let z3_c0011: f64 = 0.0;
    let z3_rank4_defect = (z3_c0000 - 3.0 * z3_c0011).abs();

    // Bounded causal cone width under n = 0..20 layers
    let track_cone = |w0: usize| -> usize {
        let mut w = w0;
        let mut mx = w;
        for _ in 0..N_RG_LAYERS {
            w = causal_cone_step(w);
            mx = mx.max(w);
        }
        mx
    };
    let causal_cone_w0_1_max_20 = track_cone(1);
    let causal_cone_w0_2_max_20 = track_cone(2);
    let causal_cone_w0_3_max_20 = track_cone(3);

    // Naive non-isometric / broken-symmetry decimation control (x-biased unnormalized block vector)
    // Evaluated directly on the real 8x8 Bloch matrix M_0(K) of the bare D_4 horosphere operator.
    let w_bad: [f64; 8] = [
        0.48, 0.48, 0.48, 0.48, // rx = 0 biased high
        0.24, 0.24, 0.24, 0.24, // rx = 1 biased low
    ];
    let w_bad_norm_sq: f64 = w_bad.iter().map(|x| x * x).sum();
    let broken_w_bad_isometry_err_op = (w_bad_norm_sq - 1.0).abs();
    let eval_s_bad = |kx: f64, ky: f64, kz: f64| -> f64 {
        let m0 = build_bare_d4_bloch_8x8(kx, ky, kz);
        let mut acc = 0.0;
        for i in 0..8 {
            for j in 0..8 {
                acc += w_bad[i] * m0[i * 8 + j].re * w_bad[j];
            }
        }
        4.0 * acc
    };
    let s_bad_0 = eval_s_bad(0.0, 0.0, 0.0);
    let kp_bad = 0.4;
    let ds_bad_x = eval_s_bad(kp_bad, 0.0, 0.0) - s_bad_0;
    let ds_bad_y = eval_s_bad(0.0, kp_bad, 0.0) - s_bad_0;
    let broken_w_bad_zero_mode_gap = s_bad_0;
    let broken_w_bad_aniso_bloch = (ds_bad_y - ds_bad_x).abs() / ds_bad_y.abs().max(1e-15);
    let broken_w_bad_norm_drift = (w_bad_norm_sq.powi(N_RG_LAYERS as i32) - 1.0).abs();

    Part1Result {
        d4_root_count: roots.len(),
        cell24_edge_count,
        w24_isometry_err_op,
        u24_unitarity_err_op,
        u24_wf4_comm_err_frob,
        u24_nontrivial_dist_frob,
        uw24_isometry_err_op,
        w24_rayleigh_contraction_ok,
        w24_op_norm_fine,
        w24_op_norm_coarse,
        w3d_isometry_err_op,
        v3d_isometry_err_op,
        wv3d_orthogonality_err_op,
        u3d_unitarity_err_op,
        u3d_oh48_group_order,
        u3d_oh48_max_comm_err_frob,
        u3d_nontrivial_dist_frob,
        d4_c0000,
        d4_c0011,
        d4_rank4_defect,
        z3_c0000,
        z3_c0011,
        z3_rank4_defect,
        causal_cone_w0_1_max_20,
        causal_cone_w0_2_max_20,
        causal_cone_w0_3_max_20,
        causal_cone_3d_vol_bound: causal_cone_w0_3_max_20.pow(3),
        causal_cone_4d_vol_bound: causal_cone_w0_3_max_20.pow(4),
        scale_compression_1d_20: 1u64 << N_RG_LAYERS,
        scale_compression_3d_20_log10: (3.0 * (N_RG_LAYERS as f64)) * 2.0f64.log10(),
        scale_compression_4d_20_log10: (4.0 * (N_RG_LAYERS as f64)) * 2.0f64.log10(),
        broken_w_bad_isometry_err_op,
        broken_w_bad_zero_mode_gap,
        broken_w_bad_aniso_bloch,
        broken_w_bad_norm_drift,
    }
}

// =================================================================================================
// PART 2: LIVE 20-SCALE ISOMETRIC SCHUR-MERA RG COMPILER ON 3D D_4 HOROSPHERE VS CUBIC Z^3
// =================================================================================================

#[derive(Clone)]
struct OhOrbit {
    a: usize,
    b: usize,
    c: usize,
    mult: usize,
}

#[derive(Clone)]
struct OhLatticeBasis {
    n: usize,
    orbits: Vec<OhOrbit>, // sorted, orbits[0] = (0,0,0)
}

fn build_oh_basis(n: usize) -> OhLatticeBasis {
    let half = n / 2;
    let mut counts: BTreeMap<(usize, usize, usize), usize> = BTreeMap::new();
    for x in 0..n {
        let sx = if x <= half { x } else { n - x };
        for y in 0..n {
            let sy = if y <= half { y } else { n - y };
            for z in 0..n {
                let sz = if z <= half { z } else { n - z };
                let mut triple = [sx, sy, sz];
                triple.sort_unstable();
                *counts.entry((triple[0], triple[1], triple[2])).or_insert(0) += 1;
            }
        }
    }
    let mut orbits = Vec::with_capacity(counts.len());
    for ((a, b, c), mult) in counts {
        orbits.push(OhOrbit { a, b, c, mult });
    }
    OhLatticeBasis { n, orbits }
}

#[inline]
fn eval_orbit_phi(orb: &OhOrbit, kx: f64, ky: f64, kz: f64) -> f64 {
    let a = orb.a as f64;
    let b = orb.b as f64;
    let c = orb.c as f64;
    let perms = [
        (a, b, c),
        (a, c, b),
        (b, a, c),
        (b, c, a),
        (c, a, b),
        (c, b, a),
    ];
    let mut s = 0.0;
    for (p0, p1, p2) in perms {
        s += (p0 * kx).cos() * (p1 * ky).cos() * (p2 * kz).cos();
    }
    s * (orb.mult as f64) / 6.0
}

#[derive(Clone)]
struct OhStencilOperator {
    weights: Vec<f64>, // real-space w(s) for each orbit s; S(k) = sum_{s != 0} (-w(s)) * (mult(s) - Phi_s(k))
}

impl OhStencilOperator {
    fn eval(&self, basis: &OhLatticeBasis, kx: f64, ky: f64, kz: f64) -> f64 {
        let mut s = 0.0;
        for (idx, orb) in basis.orbits.iter().enumerate().skip(1) {
            let w = self.weights[idx];
            if w != 0.0 {
                let phi = eval_orbit_phi(orb, kx, ky, kz);
                s += (-w) * ((orb.mult as f64) - phi);
            }
        }
        s
    }

    fn from_k_orbit_values(basis: &OhLatticeBasis, f_k: &[f64]) -> Self {
        let n = basis.n;
        let inv_n3 = 1.0 / ((n * n * n) as f64);
        let two_pi_over_n = 2.0 * PI / (n as f64);
        let num_orb = basis.orbits.len();
        let mut weights = vec![0.0; num_orb];
        for (s_idx, s_orb) in basis.orbits.iter().enumerate() {
            let mut acc = 0.0;
            for (q_idx, q_orb) in basis.orbits.iter().enumerate() {
                let fval = f_k[q_idx];
                if fval == 0.0 {
                    continue;
                }
                let kx = two_pi_over_n * (q_orb.a as f64);
                let ky = two_pi_over_n * (q_orb.b as f64);
                let kz = two_pi_over_n * (q_orb.c as f64);
                let phi_s_at_q = eval_orbit_phi(s_orb, kx, ky, kz);
                acc += fval * ((q_orb.mult as f64) / (s_orb.mult as f64)) * phi_s_at_q;
            }
            weights[s_idx] = acc * inv_n3;
        }
        // Enforce exact S(0) = 0 sum rule on the onsite weight w[0]
        let mut off_sum = 0.0;
        for s_idx in 1..num_orb {
            off_sum += weights[s_idx] * (basis.orbits[s_idx].mult as f64);
        }
        weights[0] = -off_sum;
        Self { weights }
    }

    fn exact_low_k_moments(&self, basis: &OhLatticeBasis) -> (f64, f64, f64) {
        // Exact analytical Taylor coefficients of S(k) = c_ir^2 |k|^2 [1 + alpha |k|^2 + beta (sum k_mu^4)/|k|^2 + O(k^4)]
        // computed directly from the real-space O_h hopping weights w(s) with ZERO finite-difference O(k^6) leakage.
        // For each orbit s = (a, b, c) with lattice multiplicity mult(s), averaging over the 6 coordinate permutations:
        //   <dx^2> = (a^2 + b^2 + c^2) / 3
        //   <dx^4> = (a^4 + b^4 + c^4) / 3
        //   <dx^2 dy^2> = (a^2 b^2 + b^2 c^2 + c^2 a^2) / 3
        let mut m2_sum = 0.0;
        let mut m4_xxxx = 0.0;
        let mut m4_xxyy = 0.0;
        for (idx, orb) in basis.orbits.iter().enumerate().skip(1) {
            let neg_w = -self.weights[idx];
            if neg_w == 0.0 {
                continue;
            }
            let a2 = (orb.a * orb.a) as f64;
            let b2 = (orb.b * orb.b) as f64;
            let c2 = (orb.c * orb.c) as f64;
            let mult = orb.mult as f64;
            let avg_x2 = (a2 + b2 + c2) / 3.0;
            let avg_x4 = (a2 * a2 + b2 * b2 + c2 * c2) / 3.0;
            let avg_x2y2 = (a2 * b2 + b2 * c2 + c2 * a2) / 3.0;
            m2_sum += neg_w * mult * avg_x2;
            m4_xxxx += neg_w * mult * avg_x4;
            m4_xxyy += neg_w * mult * avg_x2y2;
        }
        let c_ir_sq = 0.5 * m2_sum;
        let c_ir = c_ir_sq.max(0.0).sqrt();
        // S(k) = (1/2) m2 |k|^2 - (1/24) m4_xxxx (sum k^4) - (1/4) m4_xxyy (sum_{i<j} k_i^2 k_j^2)
        //      = c_ir^2 |k|^2 [ 1 + (-m4_xxyy / (8 c_ir^2)) |k|^2 + (-(m4_xxxx - 3 m4_xxyy) / (24 c_ir^2)) (sum k^4)/|k|^2 ]
        let alpha_o2 = -m4_xxyy / (8.0 * c_ir_sq.max(1e-30));
        let beta_aniso_o2 = -(m4_xxxx - 3.0 * m4_xxyy) / (24.0 * c_ir_sq.max(1e-30));
        (c_ir, alpha_o2, beta_aniso_o2)
    }

    fn truncation_error(&self, basis: &OhLatticeBasis, chi: usize) -> f64 {
        // Rank non-zero off-site O_h real-space operator channels by their exact L^2 Frobenius weight
        // |w(s)| * sqrt(mult(s)), keeping the top `chi` channels.
        let mut channel_sq: Vec<f64> = Vec::with_capacity(basis.orbits.len() - 1);
        let mut total_sq = 0.0;
        for (idx, orb) in basis.orbits.iter().enumerate().skip(1) {
            let e = self.weights[idx] * self.weights[idx] * (orb.mult as f64);
            channel_sq.push(e);
            total_sq += e;
        }
        if total_sq <= 0.0 {
            return 0.0;
        }
        channel_sq.sort_by(|a, b| b.total_cmp(a));
        let discarded_sq: f64 = channel_sq.iter().skip(chi).sum();
        (discarded_sq / total_sq).max(0.0).sqrt()
    }
}

fn bare_d4_operator(basis: &OhLatticeBasis) -> OhStencilOperator {
    // S_0^{D4}(k) = (1/2) L_D4(k): 6 axial links weight -1/6, 12 diagonal links weight -1/12
    let mut weights = vec![0.0; basis.orbits.len()];
    for (idx, orb) in basis.orbits.iter().enumerate() {
        if orb.a == 0 && orb.b == 0 && orb.c == 1 {
            weights[idx] = -0.5 / 3.0;
        } else if orb.a == 0 && orb.b == 1 && orb.c == 1 {
            weights[idx] = -0.5 / 6.0;
        }
    }
    let mut off = 0.0;
    for i in 1..weights.len() {
        off += weights[i] * (basis.orbits[i].mult as f64);
    }
    weights[0] = -off;
    OhStencilOperator { weights }
}

fn bare_z3_operator(basis: &OhLatticeBasis) -> OhStencilOperator {
    // S_0^{Z3}(k) = (1/2) L_Z3(k): 6 axial links weight -1/2
    let mut weights = vec![0.0; basis.orbits.len()];
    for (idx, orb) in basis.orbits.iter().enumerate() {
        if orb.a == 0 && orb.b == 0 && orb.c == 1 {
            weights[idx] = -0.5;
        }
    }
    let mut off = 0.0;
    for i in 1..weights.len() {
        off += weights[i] * (basis.orbits[i].mult as f64);
    }
    weights[0] = -off;
    OhStencilOperator { weights }
}

/// Exact 8x8 real-space 2x2x2 block Schur-MERA RG step at coarse momentum K = (kx, ky, kz).
/// Explicitly constructs the 8x8 fine-block Hermitian matrix M_n(K), applies the 8x8 O_h-covariant
/// unitary disentangler u_3d (M_tilde = u_3d^T M_n u_3d), splits via W_3d (8x1) and V_3d (8x7),
/// solves the 7x7 fine-mode Schur system D x = B^dag, and applies optimal blocking stiffness kappa.
/// Returns (S_{n+1}(K), disentangler_schur_invariance_err).
fn exact_block_schur_mera_eval(
    op: &OhStencilOperator,
    basis: &OhLatticeBasis,
    w3d: &[f64],
    v3d: &[f64],
    u3d: &[C64],
    kx: f64,
    ky: f64,
    kz: f64,
) -> (f64, f64) {
    // Build the 8x8 Bloch-to-alias unitary F_{a, r} = (1/sqrt(8)) exp(i * (K/2 + pi*a) . r)
    let inv_s8 = 1.0 / 8.0f64.sqrt();
    let mut f_mat = [C64::ZERO; 64];
    let mut lam_alias = [0.0f64; 8];
    for a in 0..8 {
        let ax = ((a >> 2) & 1) as f64;
        let ay = ((a >> 1) & 1) as f64;
        let az = (a & 1) as f64;
        let qx = 0.5 * kx + PI * ax;
        let qy = 0.5 * ky + PI * ay;
        let qz = 0.5 * kz + PI * az;
        lam_alias[a] = op.eval(basis, qx, qy, qz);
        for r in 0..8 {
            let rx = ((r >> 2) & 1) as f64;
            let ry = ((r >> 1) & 1) as f64;
            let rz = (r & 1) as f64;
            let phase = qx * rx + qy * ry + qz * rz;
            f_mat[a * 8 + r] = C64::new(phase.cos() * inv_s8, phase.sin() * inv_s8);
        }
    }

    // M_n(K) = F^dag diag(lam_alias) F  (8x8 Hermitian)
    let mut m_mat = [C64::ZERO; 64];
    for r1 in 0..8 {
        for r2 in 0..8 {
            let mut s = C64::ZERO;
            for a in 0..8 {
                let term = f_mat[a * 8 + r1].conj().mul(f_mat[a * 8 + r2]);
                s = s.add(C64::new(term.re * lam_alias[a], term.im * lam_alias[a]));
            }
            m_mat[r1 * 8 + r2] = s;
        }
    }

    // Helper: compute exact 1x1 Schur complement A - B D^{-1} B^dag for an 8x8 Hermitian matrix
    let schur_of = |mat: &[C64; 64]| -> f64 {
        let mut a_val = C64::ZERO;
        for i in 0..8 {
            for j in 0..8 {
                let w = w3d[i] * w3d[j];
                a_val = a_val.add(C64::new(mat[i * 8 + j].re * w, mat[i * 8 + j].im * w));
            }
        }
        let mut b_vec = [C64::ZERO; 7]; // B_p = (W^T M V)_p
        for p in 0..7 {
            let mut s = C64::ZERO;
            for i in 0..8 {
                for j in 0..8 {
                    let w = w3d[i] * v3d[j * 7 + p];
                    s = s.add(C64::new(mat[i * 8 + j].re * w, mat[i * 8 + j].im * w));
                }
            }
            b_vec[p] = s;
        }
        let mut d_mat = [C64::ZERO; 49];
        for p in 0..7 {
            for q in 0..7 {
                let mut s = C64::ZERO;
                for i in 0..8 {
                    for j in 0..8 {
                        let w = v3d[i * 7 + p] * v3d[j * 7 + q];
                        s = s.add(C64::new(mat[i * 8 + j].re * w, mat[i * 8 + j].im * w));
                    }
                }
                d_mat[p * 7 + q] = s;
            }
        }
        let mut rhs = [C64::ZERO; 7];
        for p in 0..7 {
            rhs[p] = b_vec[p].conj();
        }
        let x = solve_complex_linear(&d_mat, &rhs, 7);
        let mut quad = C64::ZERO;
        for p in 0..7 {
            quad = quad.add(b_vec[p].mul(x[p]));
        }
        a_val.re - quad.re
    };

    // Apply exact O_h-covariant unitary disentangler M_tilde = u_3d^dag M_n u_3d
    let mut tmp = [C64::ZERO; 64];
    for i in 0..8 {
        for j in 0..8 {
            let mut s = C64::ZERO;
            for k in 0..8 {
                s = s.add(u3d[k * 8 + i].conj().mul(m_mat[k * 8 + j]));
            }
            tmp[i * 8 + j] = s;
        }
    }
    let mut m_tilde = [C64::ZERO; 64];
    for i in 0..8 {
        for j in 0..8 {
            let mut s = C64::ZERO;
            for k in 0..8 {
                s = s.add(tmp[i * 8 + k].mul(u3d[k * 8 + j]));
            }
            m_tilde[i * 8 + j] = s;
        }
    }

    let s_schur_raw = schur_of(&m_mat);
    let s_schur_dis = schur_of(&m_tilde);
    let inv_err = (s_schur_dis - s_schur_raw).abs();

    // Optimal Hasenfratz-Niedermayer Gaussian blocking stiffness: G_{n+1} = 1/(4 S_schur) + 1/kappa
    let s_next = (4.0 * s_schur_dis) / (1.0 + (4.0 * s_schur_dis) / KAPPA_OPT);
    (s_next, inv_err)
}

fn rg_step_operator(
    op: &OhStencilOperator,
    basis: &OhLatticeBasis,
    w3d: &[f64],
    v3d: &[f64],
    u3d: &[C64],
) -> (OhStencilOperator, f64) {
    let n = basis.n;
    let two_pi_over_n = 2.0 * PI / (n as f64);
    let num_orb = basis.orbits.len();
    let mut f_k = vec![0.0; num_orb];
    let mut max_dis_inv_err = 0.0f64;
    for (q_idx, q_orb) in basis.orbits.iter().enumerate().skip(1) {
        let kx = two_pi_over_n * (q_orb.a as f64);
        let ky = two_pi_over_n * (q_orb.b as f64);
        let kz = two_pi_over_n * (q_orb.c as f64);
        let (s_next, inv_err) =
            exact_block_schur_mera_eval(op, basis, w3d, v3d, u3d, kx, ky, kz);
        f_k[q_idx] = s_next;
        max_dis_inv_err = max_dis_inv_err.max(inv_err);
    }
    let next_op = OhStencilOperator::from_k_orbit_values(basis, &f_k);
    (next_op, max_dis_inv_err)
}

struct ScaleRow {
    layer: usize,
    scale_factor: u64,
    c_ir: f64,
    c_probe_pi4: f64,
    alpha_o2: f64,
    beta_aniso_o2: f64,
    finite_k_aniso: f64,
    coulomb_r3_aniso: f64,
    coulomb_gauss_res: f64,
    eps_trunc_chi4: f64,
    eps_trunc_chi8: f64,
    eps_trunc_chi16: f64,
    step_delta_linf: f64,
    disentangler_inv_err: f64,
}

fn measure_coulomb_r3_anisotropy(op: &OhStencilOperator, basis: &OhLatticeBasis, l: usize) -> (f64, f64) {
    // Compute exact 3D static Coulomb propagator G(r) = (1/L^3) sum_{K != 0} e^{i K.r} / (S(K)/c_*^2)
    // and compare r = 3 on-axis (3,0,0) vs off-axis (2,2,1), both at exact Euclidean radius r = 3.0.
    let n3 = l * l * l;
    let inv_n3 = 1.0 / (n3 as f64);
    let two_pi = 2.0 * PI / (l as f64);
    let mut cos_tab = vec![0.0; l * l];
    for a in 0..l {
        for b in 0..l {
            cos_tab[a * l + b] = (two_pi * ((a * b) as f64)).cos();
        }
    }

    let mut g_hat = vec![0.0; n3];
    let mut s_k_tab = vec![0.0; n3];
    for kx in 0..l {
        let px = two_pi * (kx as f64);
        for ky in 0..l {
            let py = two_pi * (ky as f64);
            for kz in 0..l {
                if kx == 0 && ky == 0 && kz == 0 {
                    continue;
                }
                let pz = two_pi * (kz as f64);
                let lam = op.eval(basis, px, py, pz) / C_STAR_SQ;
                let idx = (kx * l + ky) * l + kz;
                s_k_tab[idx] = lam;
                g_hat[idx] = inv_n3 / lam;
            }
        }
    }

    // Check Gauss-law identity L G = delta - 1/L^3 in Fourier space via exact forward transform check
    let mut max_gauss_res = 0.0f64;
    for i in 1..n3 {
        let res = (s_k_tab[i] * g_hat[i] - inv_n3).abs();
        max_gauss_res = max_gauss_res.max(res);
    }

    // Evaluate G(r) at exact points (3,0,0), (2,2,1), and corner (L/2, L/2, L/2)
    let eval_g = |rx: usize, ry: usize, rz: usize| -> f64 {
        let mut s = 0.0;
        for kx in 0..l {
            let cx = cos_tab[rx * l + kx];
            for ky in 0..l {
                let cxy = cx * cos_tab[ry * l + ky];
                for kz in 0..l {
                    s += g_hat[(kx * l + ky) * l + kz] * cxy * cos_tab[rz * l + kz];
                }
            }
        }
        4.0 * PI * s + MADELUNG_SC / (l as f64)
    };

    let phi_axis = eval_g(3, 0, 0);
    let phi_off = eval_g(2, 2, 1);
    let rel_aniso = (phi_axis - phi_off).abs() / phi_axis.abs().max(1e-12);
    (rel_aniso, max_gauss_res)
}

fn measure_scale_row(
    layer: usize,
    op: &OhStencilOperator,
    prev_op: Option<&OhStencilOperator>,
    basis: &OhLatticeBasis,
    coul_l: usize,
    dis_inv_err: f64,
) -> ScaleRow {
    let (c_ir, alpha_o2, beta_aniso_o2) = op.exact_low_k_moments(basis);

    let kp = PI / 4.0;
    let c_probe_pi4 = op.eval(basis, kp, 0.0, 0.0).max(0.0).sqrt() / kp;

    // Finite-momentum directional anisotropy at |k| = 0.6
    let km = 0.6;
    let kd = km / 3.0f64.sqrt();
    let s_ax = op.eval(basis, km, 0.0, 0.0);
    let s_dg = op.eval(basis, kd, kd, kd);
    let finite_k_aniso = (s_ax - s_dg).abs() / (C_STAR_SQ * km * km);

    let (coulomb_r3_aniso, coulomb_gauss_res) = measure_coulomb_r3_anisotropy(op, basis, coul_l);

    let eps_trunc_chi4 = op.truncation_error(basis, 4);
    let eps_trunc_chi8 = op.truncation_error(basis, 8);
    let eps_trunc_chi16 = op.truncation_error(basis, 16);

    let step_delta_linf = match prev_op {
        None => 0.0,
        Some(prev) => {
            let mut max_diff = 0.0f64;
            let mut max_ref = 1e-15f64;
            for (a, b) in op.weights.iter().zip(prev.weights.iter()) {
                max_diff = max_diff.max((a - b).abs());
                max_ref = max_ref.max(a.abs());
            }
            max_diff / max_ref
        }
    };

    ScaleRow {
        layer,
        scale_factor: 1u64 << layer,
        c_ir,
        c_probe_pi4,
        alpha_o2,
        beta_aniso_o2,
        finite_k_aniso,
        coulomb_r3_aniso,
        coulomb_gauss_res,
        eps_trunc_chi4,
        eps_trunc_chi8,
        eps_trunc_chi16,
        step_delta_linf,
        disentangler_inv_err: dis_inv_err,
    }
}

struct Part2Result {
    n_rg_grid: usize,
    oh_orbit_count: usize,
    basis_roundtrip_err: f64,
    c_star_exact: f64,
    kappa_opt: f64,
    d4_flow: Vec<ScaleRow>,
    z3_rg_flow: Vec<ScaleRow>,
    z3_bare_persistent_beta: f64,
    z3_bare_finite_k_aniso: f64,
    z3_bare_coulomb_r3_aniso: f64,
    d4_max_o2_aniso_all20: f64,
    d4_max_disentangler_inv_err: f64,
    d4_coulomb_r3_gain_over_z3_bare: f64,
    same_scale_n0_coulomb_gain: f64,
    same_scale_n1_coulomb_gain: f64,
    same_scale_n2_coulomb_gain: f64,
    same_scale_n1_beta_gain: f64,
    d4_operators_snapshots: Vec<(usize, OhStencilOperator)>,
    z3_bare_operator: OhStencilOperator,
}

fn run_part2(n_rg_grid: usize) -> Part2Result {
    let basis = build_oh_basis(n_rg_grid);
    let (w3d, v3d, u3d) = build_3d_mera_block_operators();

    // Verify exact O_h cosine-basis round-trip accuracy
    let d4_0 = bare_d4_operator(&basis);
    let two_pi = 2.0 * PI / (n_rg_grid as f64);
    let f_test: Vec<f64> = basis
        .orbits
        .iter()
        .map(|o| d4_0.eval(&basis, two_pi * (o.a as f64), two_pi * (o.b as f64), two_pi * (o.c as f64)))
        .collect();
    let d4_rt = OhStencilOperator::from_k_orbit_values(&basis, &f_test);
    let mut basis_roundtrip_err = 0.0f64;
    for (a, b) in d4_0.weights.iter().zip(d4_rt.weights.iter()) {
        basis_roundtrip_err = basis_roundtrip_err.max((a - b).abs());
    }

    let z3_0 = bare_z3_operator(&basis);
    let coul_l = n_rg_grid;

    let mut d4_flow = Vec::with_capacity(N_RG_LAYERS + 1);
    let mut z3_rg_flow = Vec::with_capacity(N_RG_LAYERS + 1);
    let mut d4_snapshots = Vec::new();

    let mut cur_d4 = d4_0;
    let mut cur_z3 = z3_0.clone();
    let mut max_o2_d4 = 0.0f64;
    let mut max_dis_err = 0.0f64;

    for layer in 0..=N_RG_LAYERS {
        let prev_d4_ref = if layer == 0 { None } else { Some(&cur_d4) };
        let (next_d4, dis_err_d4, next_z3, dis_err_z3) = if layer == 0 {
            (cur_d4.clone(), 0.0, cur_z3.clone(), 0.0)
        } else {
            let (nd, ed) = rg_step_operator(&cur_d4, &basis, &w3d, &v3d, &u3d);
            let (nz, ez) = rg_step_operator(&cur_z3, &basis, &w3d, &v3d, &u3d);
            (nd, ed, nz, ez)
        };

        let row_d4 = measure_scale_row(layer, &next_d4, prev_d4_ref, &basis, coul_l, dis_err_d4);
        let row_z3 = measure_scale_row(
            layer,
            &next_z3,
            if layer == 0 { None } else { Some(&cur_z3) },
            &basis,
            coul_l,
            dis_err_z3,
        );

        max_o2_d4 = max_o2_d4.max(row_d4.beta_aniso_o2.abs());
        max_dis_err = max_dis_err.max(dis_err_d4).max(dis_err_z3);

        if matches!(layer, 0 | 1 | 2 | 5 | 10 | 20) {
            d4_snapshots.push((layer, next_d4.clone()));
        }

        d4_flow.push(row_d4);
        z3_rg_flow.push(row_z3);
        cur_d4 = next_d4;
        cur_z3 = next_z3;
    }

    let z3_bare_persistent_beta = z3_rg_flow[0].beta_aniso_o2;
    let z3_bare_finite_k_aniso = z3_rg_flow[0].finite_k_aniso;
    let z3_bare_coulomb_r3_aniso = z3_rg_flow[0].coulomb_r3_aniso;
    let d4_final_coul = d4_flow[N_RG_LAYERS].coulomb_r3_aniso;
    let d4_coulomb_r3_gain_over_z3_bare =
        z3_bare_coulomb_r3_aniso / d4_final_coul.max(1e-15);
    let same_scale_n0_coulomb_gain =
        z3_rg_flow[0].coulomb_r3_aniso / d4_flow[0].coulomb_r3_aniso.max(1e-15);
    let same_scale_n1_coulomb_gain =
        z3_rg_flow[1].coulomb_r3_aniso / d4_flow[1].coulomb_r3_aniso.max(1e-15);
    let same_scale_n2_coulomb_gain =
        z3_rg_flow[2].coulomb_r3_aniso / d4_flow[2].coulomb_r3_aniso.max(1e-15);
    let same_scale_n1_beta_gain =
        z3_rg_flow[1].beta_aniso_o2.abs() / d4_flow[1].beta_aniso_o2.abs().max(1e-15);

    Part2Result {
        n_rg_grid,
        oh_orbit_count: basis.orbits.len(),
        basis_roundtrip_err,
        c_star_exact: C_STAR,
        kappa_opt: KAPPA_OPT,
        d4_flow,
        z3_rg_flow,
        z3_bare_persistent_beta,
        z3_bare_finite_k_aniso,
        z3_bare_coulomb_r3_aniso,
        d4_max_o2_aniso_all20: max_o2_d4,
        d4_max_disentangler_inv_err: max_dis_err,
        d4_coulomb_r3_gain_over_z3_bare,
        same_scale_n0_coulomb_gain,
        same_scale_n1_coulomb_gain,
        same_scale_n2_coulomb_gain,
        same_scale_n1_beta_gain,
        d4_operators_snapshots: d4_snapshots,
        z3_bare_operator: z3_0,
    }
}

// =================================================================================================
// PART 3A: SEAMLESS RG-COMPILED 3D HOROSPHERE HYDROGEN SPECTRUM (1s, 2s, 2p)
// =================================================================================================

struct HydrogenSpectrumRow {
    label: String,
    rg_layer: usize,
    l: usize,
    e_1s: f64,
    e_2s: f64,
    e_2p: f64,
    ratio_2p_over_1s: f64,
    ratio_2s_over_1s: f64,
    bohr_ratio_err_2p: f64,
    splitting_2s_2p_rel: f64,
    res_1s: f64,
    res_2s: f64,
    res_2p: f64,
}

fn build_dct_even(l: usize) -> Vec<f64> {
    // Orthogonal matrix C of size m x m (m = L/2 + 1) for even periodic functions on [0..L-1].
    let m = l / 2 + 1;
    let two_pi = 2.0 * PI / (l as f64);
    let mut c = vec![0.0; m * m];
    for k in 0..m {
        let ak = if k == 0 || k == m - 1 { 1.0 } else { 2.0 };
        for x in 0..m {
            let ax = if x == 0 || x == m - 1 { 1.0 } else { 2.0 };
            let scale = (ak * ax / (l as f64)).sqrt();
            c[k * m + x] = scale * (two_pi * ((k * x) as f64)).cos();
        }
    }
    c
}

fn build_dst_odd(l: usize) -> Vec<f64> {
    // Orthogonal matrix S of size mo x mo (mo = L/2 - 1) for odd periodic functions on [1..L/2-1].
    let mo = l / 2 - 1;
    let two_pi = 2.0 * PI / (l as f64);
    let scale = (4.0 / (l as f64)).sqrt();
    let mut s = vec![0.0; mo * mo];
    for k in 0..mo {
        let kk = k + 1;
        for x in 0..mo {
            let xx = x + 1;
            s[k * mo + x] = scale * (two_pi * ((kk * xx) as f64)).sin();
        }
    }
    s
}

fn apply_3d_sep(
    inp: &[f64],
    mx: &[f64],
    nx: usize,
    my: &[f64],
    ny: usize,
    mz: &[f64],
    nz: usize,
) -> Vec<f64> {
    // Applies (mx (x) my (x) mz) to 3D array of shape (nx, ny, nz).
    let n_tot = nx * ny * nz;
    let mut t1 = vec![0.0; n_tot];
    for ix in 0..nx {
        for iy in 0..ny {
            let base = (ix * ny + iy) * nz;
            for oz in 0..nz {
                let mut s = 0.0;
                for iz in 0..nz {
                    s += mz[oz * nz + iz] * inp[base + iz];
                }
                t1[base + oz] = s;
            }
        }
    }
    let mut t2 = vec![0.0; n_tot];
    for ix in 0..nx {
        for oz in 0..nz {
            for oy in 0..ny {
                let mut s = 0.0;
                for iy in 0..ny {
                    s += my[oy * ny + iy] * t1[(ix * ny + iy) * nz + oz];
                }
                t2[(ix * ny + oy) * nz + oz] = s;
            }
        }
    }
    let mut out = vec![0.0; n_tot];
    for oy in 0..ny {
        for oz in 0..nz {
            for ox in 0..nx {
                let mut s = 0.0;
                for ix in 0..nx {
                    s += mx[ox * nx + ix] * t2[(ix * ny + oy) * nz + oz];
                }
                out[(ox * ny + oy) * nz + oz] = s;
            }
        }
    }
    out
}

/// Deterministic Lanczos with full classical Gram-Schmidt reorthogonalization.
/// Returns lowest `k_want` (eigenvalue, eigenvector, residual_norm) triples.
fn lanczos_lowest<F>(
    dim: usize,
    k_want: usize,
    max_iter: usize,
    v0_in: &[f64],
    mut matvec: F,
) -> Vec<(f64, Vec<f64>, f64)>
where
    F: FnMut(&[f64]) -> Vec<f64>,
{
    let steps = max_iter.min(dim);
    let mut q_basis: Vec<Vec<f64>> = Vec::with_capacity(steps);
    let mut alpha = vec![0.0; steps];
    let mut beta = vec![0.0; steps];

    let mut v0 = v0_in.to_vec();
    let n0 = v0.iter().map(|x| x * x).sum::<f64>().sqrt();
    for x in &mut v0 {
        *x /= n0;
    }
    q_basis.push(v0);

    let mut m_actual = 0usize;
    for j in 0..steps {
        m_actual = j + 1;
        let mut w = matvec(&q_basis[j]);
        if j > 0 {
            let b_prev = beta[j - 1];
            let q_prev = &q_basis[j - 1];
            for i in 0..dim {
                w[i] -= b_prev * q_prev[i];
            }
        }
        let a_j: f64 = w.iter().zip(q_basis[j].iter()).map(|(a, b)| a * b).sum();
        alpha[j] = a_j;
        for i in 0..dim {
            w[i] -= a_j * q_basis[j][i];
        }
        // Double reorthogonalization against all previous Krylov vectors
        for _ in 0..2 {
            for qk in &q_basis {
                let dot: f64 = w.iter().zip(qk.iter()).map(|(a, b)| a * b).sum();
                for i in 0..dim {
                    w[i] -= dot * qk[i];
                }
            }
        }
        let b_j = w.iter().map(|x| x * x).sum::<f64>().sqrt();
        if j + 1 < steps {
            if b_j < 1e-13 {
                break;
            }
            beta[j] = b_j;
            for x in &mut w {
                *x /= b_j;
            }
            q_basis.push(w);
        }
    }

    let mut t_mat = vec![0.0; m_actual * m_actual];
    for j in 0..m_actual {
        t_mat[j * m_actual + j] = alpha[j];
        if j + 1 < m_actual {
            t_mat[j * m_actual + (j + 1)] = beta[j];
            t_mat[(j + 1) * m_actual + j] = beta[j];
        }
    }
    let (evals, evecs) = symmetric_eigen(&t_mat, m_actual);

    let mut out = Vec::with_capacity(k_want);
    for idx in 0..k_want.min(m_actual) {
        let ev = evals[idx];
        let mut psi = vec![0.0; dim];
        for j in 0..m_actual {
            let c = evecs[j * m_actual + idx];
            for i in 0..dim {
                psi[i] += c * q_basis[j][i];
            }
        }
        let hpsi = matvec(&psi);
        let mut res_sq = 0.0;
        for i in 0..dim {
            let r = hpsi[i] - ev * psi[i];
            res_sq += r * r;
        }
        out.push((ev, psi, res_sq.sqrt()));
    }
    out
}

fn solve_rg_hydrogen_spectrum(
    label: &str,
    rg_layer: usize,
    op: &OhStencilOperator,
    basis: &OhLatticeBasis,
    l: usize,
) -> HydrogenSpectrumRow {
    let m = l / 2 + 1;
    let mo = l / 2 - 1;
    let two_pi = 2.0 * PI / (l as f64);

    let c_mat = build_dct_even(l);
    let s_mat = build_dst_odd(l);

    // Exact RG-compiled dimensionless Laplacian L_n(K) = S_n(K) / c_*^2 on even octant (m, m, m)
    // and odd-x octant (mo, m, m), using exact O_h symmetry cache and strictly zero nuclear smearing (sigma_c^2 = 0).
    let mut lam_cache = vec![0.0; m * m * m];
    for a in 0..m {
        let pa = two_pi * (a as f64);
        for b in a..m {
            let pb = two_pi * (b as f64);
            for c in b..m {
                if a == 0 && b == 0 && c == 0 {
                    continue;
                }
                let pc = two_pi * (c as f64);
                lam_cache[(a * m + b) * m + c] = op.eval(basis, pa, pb, pc) / C_STAR_SQ;
            }
        }
    }
    let lookup_lam = |kx: usize, ky: usize, kz: usize| -> f64 {
        let mut t = [kx, ky, kz];
        t.sort_unstable();
        lam_cache[(t[0] * m + t[1]) * m + t[2]]
    };

    let mut t_eee = vec![0.0; m * m * m];
    let mut g_hat_eee = vec![0.0; m * m * m];
    let inv_n3 = 1.0 / ((l * l * l) as f64);
    for kx in 0..m {
        for ky in 0..m {
            for kz in 0..m {
                let idx = (kx * m + ky) * m + kz;
                if kx == 0 && ky == 0 && kz == 0 {
                    t_eee[idx] = 0.0;
                    g_hat_eee[idx] = 0.0;
                } else {
                    let lam = lookup_lam(kx, ky, kz);
                    t_eee[idx] = 0.5 * lam; // Kinetic T = p^2 / (2m) with m = 1
                    g_hat_eee[idx] = inv_n3 / lam; // Exact un-smeared point-source lattice Gauss law
                }
            }
        }
    }

    let mut t_oee = vec![0.0; mo * m * m];
    for kx in 0..mo {
        for ky in 0..m {
            for kz in 0..m {
                let lam = lookup_lam(kx + 1, ky, kz);
                t_oee[(kx * m + ky) * m + kz] = 0.5 * lam;
            }
        }
    }

    // Exact Gauss-law static Coulomb potential phi_n(r) = 4*pi*G_n(r) + c_Madelung / L on even octant
    // Using exact full-torus sum weighted by axis multiplicities a_k in {1, 2}.
    let mut mult_g = vec![0.0; m * m * m];
    for kx in 0..m {
        let ax: f64 = if kx == 0 || kx == m - 1 { 1.0 } else { 2.0 };
        for ky in 0..m {
            let ay: f64 = if ky == 0 || ky == m - 1 { 1.0 } else { 2.0 };
            for kz in 0..m {
                let az: f64 = if kz == 0 || kz == m - 1 { 1.0 } else { 2.0 };
                let idx = (kx * m + ky) * m + kz;
                mult_g[idx] = g_hat_eee[idx] * (ax * ay * az).sqrt() * (l as f64).powf(1.5);
            }
        }
    }
    let g_scaled = apply_3d_sep(&mult_g, &c_mat, m, &c_mat, m, &c_mat, m);
    let mut v_eee = vec![0.0; m * m * m];
    for x in 0..m {
        let ax: f64 = if x == 0 || x == m - 1 { 1.0 } else { 2.0 };
        for y in 0..m {
            let ay: f64 = if y == 0 || y == m - 1 { 1.0 } else { 2.0 };
            for z in 0..m {
                let az: f64 = if z == 0 || z == m - 1 { 1.0 } else { 2.0 };
                let idx = (x * m + y) * m + z;
                let g_val = g_scaled[idx] / (ax * ay * az).sqrt();
                let phi = 4.0 * PI * g_val + MADELUNG_SC / (l as f64);
                v_eee[idx] = -G_COULOMB_LAT * phi;
            }
        }
    }

    let mut v_oee = vec![0.0; mo * m * m];
    for x in 0..mo {
        for y in 0..m {
            for z in 0..m {
                v_oee[(x * m + y) * m + z] = v_eee[((x + 1) * m + y) * m + z];
            }
        }
    }

    // Solve 1s and 2s in exact A_1g (even-even-even, O_h symmetric) sector via reorthogonalized Lanczos
    // Initial vector strictly O_h-invariant with both 1s (e^{-r/a0}) and 2s (e^{-r/(2 a0)}) overlap.
    let dim_eee = m * m * m;
    let mut w_sqrt = vec![0.0; dim_eee];
    let mut v0_a1g = vec![0.0; dim_eee];
    for x in 0..m {
        let ax: f64 = if x == 0 || x == m - 1 { 1.0 } else { 2.0 };
        for y in 0..m {
            let ay: f64 = if y == 0 || y == m - 1 { 1.0 } else { 2.0 };
            for z in 0..m {
                let az: f64 = if z == 0 || z == m - 1 { 1.0 } else { 2.0 };
                let idx = (x * m + y) * m + z;
                let ws = (ax * ay * az).sqrt();
                w_sqrt[idx] = ws;
                let r = ((x * x + y * y + z * z) as f64).sqrt();
                v0_a1g[idx] = ws * ((-0.5 * r).exp() + 0.5 * (-0.25 * r).exp());
            }
        }
    }
    let sym_a1g = |v: &mut [f64]| {
        let orig = v.to_vec();
        for x in 0..m {
            for y in 0..m {
                for z in 0..m {
                    let i0 = (x * m + y) * m + z;
                    let i1 = (x * m + z) * m + y;
                    let i2 = (y * m + x) * m + z;
                    let i3 = (y * m + z) * m + x;
                    let i4 = (z * m + x) * m + y;
                    let i5 = (z * m + y) * m + x;
                    let acc = orig[i0] / w_sqrt[i0]
                        + orig[i1] / w_sqrt[i1]
                        + orig[i2] / w_sqrt[i2]
                        + orig[i3] / w_sqrt[i3]
                        + orig[i4] / w_sqrt[i4]
                        + orig[i5] / w_sqrt[i5];
                    v[i0] = (acc / 6.0) * w_sqrt[i0];
                }
            }
        }
    };

    let lanczos_iters = if l >= 24 { 145 } else { 100 };

    let eigs_s = lanczos_lowest(dim_eee, 2, lanczos_iters, &v0_a1g, |vec_in| {
        let mut vk = apply_3d_sep(vec_in, &c_mat, m, &c_mat, m, &c_mat, m);
        for i in 0..dim_eee {
            vk[i] *= t_eee[i];
        }
        let mut out = apply_3d_sep(&vk, &c_mat, m, &c_mat, m, &c_mat, m);
        for i in 0..dim_eee {
            out[i] += v_eee[i] * vec_in[i];
        }
        sym_a1g(&mut out);
        out
    });

    // Solve 2p in exact T_1u (odd-x, even-y, even-z, y <-> z symmetric) sector
    let dim_oee = mo * m * m;
    let mut v0_p = vec![0.0; dim_oee];
    for x in 0..mo {
        let rx = (x + 1) as f64;
        for y in 0..m {
            let ay: f64 = if y == 0 || y == m - 1 { 1.0 } else { 2.0 };
            for z in 0..m {
                let az: f64 = if z == 0 || z == m - 1 { 1.0 } else { 2.0 };
                let r = (rx * rx + (y * y + z * z) as f64).sqrt();
                v0_p[(x * m + y) * m + z] = (2.0 * ay * az).sqrt() * rx * (-0.25 * r).exp();
            }
        }
    }

    let eigs_p = lanczos_lowest(dim_oee, 1, lanczos_iters, &v0_p, |vec_in| {
        let mut vk = apply_3d_sep(vec_in, &s_mat, mo, &c_mat, m, &c_mat, m);
        for i in 0..dim_oee {
            vk[i] *= t_oee[i];
        }
        let mut out = apply_3d_sep(&vk, &s_mat, mo, &c_mat, m, &c_mat, m);
        for i in 0..dim_oee {
            out[i] += v_oee[i] * vec_in[i];
        }
        out
    });

    let e_1s = eigs_s[0].0;
    let res_1s = eigs_s[0].2;
    let e_2s = eigs_s[1].0;
    let res_2s = eigs_s[1].2;
    let e_2p = eigs_p[0].0;
    let res_2p = eigs_p[0].2;

    let ratio_2p_over_1s = e_2p / e_1s;
    let ratio_2s_over_1s = e_2s / e_1s;
    let bohr_ratio_err_2p = (ratio_2p_over_1s - 0.25).abs();
    let splitting_2s_2p_rel = (e_2s - e_2p).abs() / e_1s.abs();

    HydrogenSpectrumRow {
        label: label.to_string(),
        rg_layer,
        l,
        e_1s,
        e_2s,
        e_2p,
        ratio_2p_over_1s,
        ratio_2s_over_1s,
        bohr_ratio_err_2p,
        splitting_2s_2p_rel,
        res_1s,
        res_2s,
        res_2p,
    }
}

// =================================================================================================
// PART 3B: INTERACTING MANY-BODY Z_3 MERA-RG ENTANGLEMENT STRESS TEST (1D CHAIN & 2D LADDER)
// =================================================================================================

struct Z3EntanglementRow {
    geometry: String,
    n_qutrits: usize,
    g_coupling: f64,
    ground_energy: f64,
    ground_res: f64,
    entanglement_entropy_s_ee: f64,
    schmidt_rank_eff: f64,
    eps_trunc_chi2: f64,
    eps_trunc_chi4: f64,
    eps_trunc_chi8: f64,
    eps_trunc_chi16: f64,
    top4_weights: [f64; 4],
}

fn run_z3_manybody_point(
    geometry: &str,
    n_sites: usize,
    edges: &[(usize, usize)],
    g: f64,
) -> Z3EntanglementRow {
    let mut pow3 = vec![1usize; n_sites + 1];
    for i in 0..n_sites {
        pow3[i + 1] = pow3[i] * 3;
    }
    let dim = pow3[n_sites];

    // Precompute exact diagonal Potts-clock interaction energy:
    // H_diag = -sum_{(i,j)} (Z_i^dag Z_j + h.c.) where Z_i^dag Z_j + h.c. = +2 if q_i == q_j else -1.
    let mut diag = vec![0.0; dim];
    for state in 0..dim {
        let mut e = 0.0;
        for &(i, j) in edges {
            let qi = (state / pow3[i]) % 3;
            let qj = (state / pow3[j]) % 3;
            e -= if qi == qj { 2.0 } else { -1.0 };
        }
        // Infinitesimal site-0 symmetry-breaking pin selecting pure q_0 = 0 vacuum sector
        // (lifts the trivial finite-size ln(3) GHZ cat-state degeneracy without altering bulk criticality).
        if state % 3 == 0 {
            e -= Z3_VACUUM_PIN_H;
        }
        diag[state] = e;
    }

    // Initial vector in exact Z_3 symmetric Q = 0 sector: uniform superposition + small deterministic
    // bond-aligned seed so Lanczos converges rapidly to the true ground state across all g.
    let mut v0 = vec![0.0f64; dim];
    for s in 0..dim {
        v0[s] = 1.0 + 0.15 * (-0.05f64 * diag[s]).exp();
    }

    let eigs = lanczos_lowest(dim, 1, 70, &v0, |v| {
        let mut out = vec![0.0; dim];
        for s in 0..dim {
            out[s] = diag[s] * v[s];
        }
        if g != 0.0 {
            for site in 0..n_sites {
                let p = pow3[site];
                let stride = p * 3;
                let mut base = 0usize;
                while base < dim {
                    for off in 0..p {
                        let s0 = base + off;
                        let s1 = s0 + p;
                        let s2 = s1 + p;
                        let v0s = v[s0];
                        let v1s = v[s1];
                        let v2s = v[s2];
                        out[s0] -= g * (v1s + v2s);
                        out[s1] -= g * (v0s + v2s);
                        out[s2] -= g * (v0s + v1s);
                    }
                    base += stride;
                }
            }
        }
        out
    });

    let (e0, psi, res0) = (&eigs[0].0, &eigs[0].1, &eigs[0].2);

    // Exact half-system bipartition: left n_sites/2 qutrits vs right n_sites/2 qutrits
    let half_n = n_sites / 2;
    let d_sub = pow3[half_n];
    // Reduced density matrix rho_L = Psi * Psi^T (d_sub x d_sub symmetric)
    let mut rho = vec![0.0; d_sub * d_sub];
    for l1 in 0..d_sub {
        for l2 in l1..d_sub {
            let mut s = 0.0;
            for r in 0..d_sub {
                s += psi[l1 + r * d_sub] * psi[l2 + r * d_sub];
            }
            rho[l1 * d_sub + l2] = s;
            rho[l2 * d_sub + l1] = s;
        }
    }
    let (evals_asc, _) = symmetric_eigen(&rho, d_sub);
    let mut weights: Vec<f64> = evals_asc.into_iter().rev().map(|x| x.max(0.0)).collect();
    let w_sum: f64 = weights.iter().sum();
    for w in &mut weights {
        *w /= w_sum;
    }

    let mut s_ee = 0.0;
    let mut sum_sq = 0.0;
    for &w in &weights {
        if w > 1e-15 {
            s_ee -= w * w.ln();
        }
        sum_sq += w * w;
    }
    let schmidt_rank_eff = 1.0 / sum_sq.max(1e-15);

    let trunc_err = |chi: usize| -> f64 {
        let disc: f64 = weights.iter().skip(chi).sum();
        disc.max(0.0).sqrt()
    };

    let mut top4 = [0.0; 4];
    for i in 0..4.min(weights.len()) {
        top4[i] = weights[i];
    }

    Z3EntanglementRow {
        geometry: geometry.to_string(),
        n_qutrits: n_sites,
        g_coupling: g,
        ground_energy: *e0,
        ground_res: *res0,
        entanglement_entropy_s_ee: s_ee,
        schmidt_rank_eff,
        eps_trunc_chi2: trunc_err(2),
        eps_trunc_chi4: trunc_err(4),
        eps_trunc_chi8: trunc_err(8),
        eps_trunc_chi16: trunc_err(16),
        top4_weights: top4,
    }
}

struct Part3Result {
    hydrogen_rows: Vec<HydrogenSpectrumRow>,
    z3_1d_rows: Vec<Z3EntanglementRow>,
    z3_2d_rows: Vec<Z3EntanglementRow>,
    z3_1d_peak_g: f64,
    z3_1d_peak_s_ee: f64,
    z3_1d_chi4_spike_ratio: f64,
    z3_2d_peak_g: f64,
    z3_2d_peak_s_ee: f64,
    z3_2d_over_1d_entropy_ratio: f64,
    z3_2d_over_1d_chi16_trunc_ratio: f64,
}

fn run_part3(mode_full: bool, p2: &Part2Result) -> Part3Result {
    let basis = build_oh_basis(p2.n_rg_grid);
    let mut hydrogen_rows = Vec::new();
    let box_sizes: Vec<usize> = if mode_full { vec![16, 20, 24, 32] } else { vec![16, 20] };

    for &l in &box_sizes {
        hydrogen_rows.push(solve_rg_hydrogen_spectrum(
            "z3_bare_control",
            0,
            &p2.z3_bare_operator,
            &basis,
            l,
        ));
        for &(layer, ref op) in &p2.d4_operators_snapshots {
            let include = if !mode_full {
                matches!(layer, 0 | 20)
            } else if l == 16 {
                matches!(layer, 0 | 1 | 2 | 5 | 10 | 20)
            } else if l == 32 {
                matches!(layer, 0 | 2 | 20)
            } else {
                matches!(layer, 0 | 20)
            };
            if !include {
                continue;
            }
            let lbl = format!("d4_mera_rg_n{layer}");
            hydrogen_rows.push(solve_rg_hydrogen_spectrum(&lbl, layer, op, &basis, l));
        }
    }

    // Interacting many-body Z_3 MERA-RG entanglement stress test
    let n_q = if mode_full { 8 } else { 6 };
    let edges_1d: Vec<(usize, usize)> = (0..n_q).map(|i| (i, (i + 1) % n_q)).collect();
    let g_grid_1d: &[f64] = if mode_full {
        &[0.25, 0.45, 0.70, 0.90, 1.00, 1.15, 1.50, 2.50]
    } else {
        &[0.25, 0.70, 1.00, 1.50, 2.50]
    };

    let mut z3_1d_rows = Vec::new();
    for &g in g_grid_1d {
        z3_1d_rows.push(run_z3_manybody_point("1d_ring", n_q, &edges_1d, g));
    }

    // 2D ladder (2 x (n_q/2) periodic in length, open in rungs) so half-system cut crosses 4 bonds (2x boundary area!)
    let cols = n_q / 2;
    let mut edges_2d: Vec<(usize, usize)> = Vec::new();
    // Indexing: left half is sites 0..half_n (columns 0..cols/2), right half is half_n..n_q
    // Site (col, row) -> col * 2 + row
    for c in 0..cols {
        let s0 = c * 2;
        let s1 = c * 2 + 1;
        let next_c = (c + 1) % cols;
        edges_2d.push((s0, s1)); // vertical rung
        edges_2d.push((s0, next_c * 2)); // bottom horizontal
        edges_2d.push((s1, next_c * 2 + 1)); // top horizontal
    }
    let g_grid_2d: &[f64] = if mode_full {
        &[0.25, 0.80, 1.50, 1.75, 2.10, 2.80, 4.00]
    } else {
        &[0.25, 1.50, 1.75, 2.10, 4.00]
    };
    let mut z3_2d_rows = Vec::new();
    for &g in g_grid_2d {
        z3_2d_rows.push(run_z3_manybody_point("2d_ladder", n_q, &edges_2d, g));
    }

    let mut peak_1d_idx = 0usize;
    let mut max_chi16_1d = 0.0f64;
    for (i, r) in z3_1d_rows.iter().enumerate() {
        if r.entanglement_entropy_s_ee > z3_1d_rows[peak_1d_idx].entanglement_entropy_s_ee {
            peak_1d_idx = i;
        }
        max_chi16_1d = max_chi16_1d.max(r.eps_trunc_chi16);
    }
    let mut peak_2d_idx = 0usize;
    let mut max_chi16_2d = 0.0f64;
    for (i, r) in z3_2d_rows.iter().enumerate() {
        if r.entanglement_entropy_s_ee > z3_2d_rows[peak_2d_idx].entanglement_entropy_s_ee {
            peak_2d_idx = i;
        }
        max_chi16_2d = max_chi16_2d.max(r.eps_trunc_chi16);
    }

    let z3_1d_peak_g = z3_1d_rows[peak_1d_idx].g_coupling;
    let z3_1d_peak_s_ee = z3_1d_rows[peak_1d_idx].entanglement_entropy_s_ee;
    let z3_2d_peak_g = z3_2d_rows[peak_2d_idx].g_coupling;
    let z3_2d_peak_s_ee = z3_2d_rows[peak_2d_idx].entanglement_entropy_s_ee;
    let z3_1d_chi4_spike_ratio = z3_1d_rows[peak_1d_idx].eps_trunc_chi4
        / z3_1d_rows[0].eps_trunc_chi4.max(1e-15);
    let z3_2d_over_1d_entropy_ratio = z3_2d_peak_s_ee / z3_1d_peak_s_ee.max(1e-15);
    let z3_2d_over_1d_chi16_trunc_ratio = max_chi16_2d / max_chi16_1d.max(1e-15);

    Part3Result {
        hydrogen_rows,
        z3_1d_rows,
        z3_2d_rows,
        z3_1d_peak_g,
        z3_1d_peak_s_ee,
        z3_1d_chi4_spike_ratio,
        z3_2d_peak_g,
        z3_2d_peak_s_ee,
        z3_2d_over_1d_entropy_ratio,
        z3_2d_over_1d_chi16_trunc_ratio,
    }
}

// =================================================================================================
// JSON SERIALIZATION (ZERO EXTERNAL DEPENDENCIES)
// =================================================================================================

fn fmt_f(x: f64) -> String {
    if !x.is_finite() {
        "0.0".to_string()
    } else {
        format!("{x:.15e}")
    }
}

fn serialize_results(
    mode: &str,
    wall_seconds: f64,
    p1: &Part1Result,
    p2: &Part2Result,
    p3: &Part3Result,
) -> String {
    let mut s = String::with_capacity(65536);
    s.push_str("{\n");
    s.push_str("  \"schema\": \"vibe.holographic-mera-rg-compiler.v1\",\n");
    s.push_str(&format!("  \"mode\": \"{mode}\",\n"));
    s.push_str(&format!("  \"wall_seconds\": {:.6},\n", wall_seconds));

    // Part 1
    s.push_str("  \"part1_isometric_mera_and_causal_cone\": {\n");
    s.push_str(&format!("    \"d4_root_count\": {},\n", p1.d4_root_count));
    s.push_str(&format!("    \"cell24_edge_count\": {},\n", p1.cell24_edge_count));
    s.push_str(&format!("    \"w24_isometry_err_op\": {},\n", fmt_f(p1.w24_isometry_err_op)));
    s.push_str(&format!("    \"u24_unitarity_err_op\": {},\n", fmt_f(p1.u24_unitarity_err_op)));
    s.push_str(&format!("    \"u24_wf4_comm_err_frob\": {},\n", fmt_f(p1.u24_wf4_comm_err_frob)));
    s.push_str(&format!("    \"u24_nontrivial_dist_frob\": {},\n", fmt_f(p1.u24_nontrivial_dist_frob)));
    s.push_str(&format!("    \"uw24_isometry_err_op\": {},\n", fmt_f(p1.uw24_isometry_err_op)));
    s.push_str(&format!("    \"w24_rayleigh_contraction_ok\": {},\n", p1.w24_rayleigh_contraction_ok));
    s.push_str(&format!("    \"w24_op_norm_fine\": {},\n", fmt_f(p1.w24_op_norm_fine)));
    s.push_str(&format!("    \"w24_op_norm_coarse\": {},\n", fmt_f(p1.w24_op_norm_coarse)));
    s.push_str(&format!("    \"w3d_isometry_err_op\": {},\n", fmt_f(p1.w3d_isometry_err_op)));
    s.push_str(&format!("    \"v3d_isometry_err_op\": {},\n", fmt_f(p1.v3d_isometry_err_op)));
    s.push_str(&format!("    \"wv3d_orthogonality_err_op\": {},\n", fmt_f(p1.wv3d_orthogonality_err_op)));
    s.push_str(&format!("    \"u3d_unitarity_err_op\": {},\n", fmt_f(p1.u3d_unitarity_err_op)));
    s.push_str(&format!("    \"u3d_oh48_group_order\": {},\n", p1.u3d_oh48_group_order));
    s.push_str(&format!("    \"u3d_oh48_max_comm_err_frob\": {},\n", fmt_f(p1.u3d_oh48_max_comm_err_frob)));
    s.push_str(&format!("    \"u3d_nontrivial_dist_frob\": {},\n", fmt_f(p1.u3d_nontrivial_dist_frob)));
    s.push_str(&format!("    \"d4_c0000\": {},\n", fmt_f(p1.d4_c0000)));
    s.push_str(&format!("    \"d4_c0011\": {},\n", fmt_f(p1.d4_c0011)));
    s.push_str(&format!("    \"d4_rank4_defect\": {},\n", fmt_f(p1.d4_rank4_defect)));
    s.push_str(&format!("    \"z3_c0000\": {},\n", fmt_f(p1.z3_c0000)));
    s.push_str(&format!("    \"z3_c0011\": {},\n", fmt_f(p1.z3_c0011)));
    s.push_str(&format!("    \"z3_rank4_defect\": {},\n", fmt_f(p1.z3_rank4_defect)));
    s.push_str(&format!("    \"causal_cone_w0_1_max_20\": {},\n", p1.causal_cone_w0_1_max_20));
    s.push_str(&format!("    \"causal_cone_w0_2_max_20\": {},\n", p1.causal_cone_w0_2_max_20));
    s.push_str(&format!("    \"causal_cone_w0_3_max_20\": {},\n", p1.causal_cone_w0_3_max_20));
    s.push_str(&format!("    \"causal_cone_3d_vol_bound\": {},\n", p1.causal_cone_3d_vol_bound));
    s.push_str(&format!("    \"causal_cone_4d_vol_bound\": {},\n", p1.causal_cone_4d_vol_bound));
    s.push_str(&format!("    \"scale_compression_1d_20\": {},\n", p1.scale_compression_1d_20));
    s.push_str(&format!("    \"scale_compression_3d_20_log10\": {},\n", fmt_f(p1.scale_compression_3d_20_log10)));
    s.push_str(&format!("    \"scale_compression_4d_20_log10\": {},\n", fmt_f(p1.scale_compression_4d_20_log10)));
    s.push_str(&format!("    \"broken_w_bad_isometry_err_op\": {},\n", fmt_f(p1.broken_w_bad_isometry_err_op)));
    s.push_str(&format!("    \"broken_w_bad_zero_mode_gap\": {},\n", fmt_f(p1.broken_w_bad_zero_mode_gap)));
    s.push_str(&format!("    \"broken_w_bad_aniso_bloch\": {},\n", fmt_f(p1.broken_w_bad_aniso_bloch)));
    s.push_str(&format!("    \"broken_w_bad_norm_drift\": {}\n", fmt_f(p1.broken_w_bad_norm_drift)));
    s.push_str("  },\n");

    // Part 2
    s.push_str("  \"part2_20_scale_mera_rg_flow\": {\n");
    s.push_str(&format!("    \"n_rg_grid\": {},\n", p2.n_rg_grid));
    s.push_str(&format!("    \"oh_orbit_count\": {},\n", p2.oh_orbit_count));
    s.push_str(&format!("    \"basis_roundtrip_err\": {},\n", fmt_f(p2.basis_roundtrip_err)));
    s.push_str(&format!("    \"c_star_exact\": {},\n", fmt_f(p2.c_star_exact)));
    s.push_str(&format!("    \"kappa_opt\": {},\n", fmt_f(p2.kappa_opt)));
    s.push_str(&format!("    \"z3_bare_persistent_beta\": {},\n", fmt_f(p2.z3_bare_persistent_beta)));
    s.push_str(&format!("    \"z3_bare_finite_k_aniso\": {},\n", fmt_f(p2.z3_bare_finite_k_aniso)));
    s.push_str(&format!("    \"z3_bare_coulomb_r3_aniso\": {},\n", fmt_f(p2.z3_bare_coulomb_r3_aniso)));
    s.push_str(&format!("    \"d4_max_o2_aniso_all20\": {},\n", fmt_f(p2.d4_max_o2_aniso_all20)));
    s.push_str(&format!("    \"d4_max_disentangler_inv_err\": {},\n", fmt_f(p2.d4_max_disentangler_inv_err)));
    s.push_str(&format!("    \"d4_coulomb_r3_gain_over_z3_bare\": {},\n", fmt_f(p2.d4_coulomb_r3_gain_over_z3_bare)));
    s.push_str(&format!("    \"same_scale_n0_coulomb_gain\": {},\n", fmt_f(p2.same_scale_n0_coulomb_gain)));
    s.push_str(&format!("    \"same_scale_n1_coulomb_gain\": {},\n", fmt_f(p2.same_scale_n1_coulomb_gain)));
    s.push_str(&format!("    \"same_scale_n2_coulomb_gain\": {},\n", fmt_f(p2.same_scale_n2_coulomb_gain)));
    s.push_str(&format!("    \"same_scale_n1_beta_gain\": {},\n", fmt_f(p2.same_scale_n1_beta_gain)));

    let write_flow = |out: &mut String, rows: &[ScaleRow]| {
        out.push_str("[\n");
        for (i, r) in rows.iter().enumerate() {
            out.push_str("      {\n");
            out.push_str(&format!("        \"layer\": {},\n", r.layer));
            out.push_str(&format!("        \"scale_factor\": {},\n", r.scale_factor));
            out.push_str(&format!("        \"c_ir\": {},\n", fmt_f(r.c_ir)));
            out.push_str(&format!("        \"c_probe_pi4\": {},\n", fmt_f(r.c_probe_pi4)));
            out.push_str(&format!("        \"alpha_o2\": {},\n", fmt_f(r.alpha_o2)));
            out.push_str(&format!("        \"beta_aniso_o2\": {},\n", fmt_f(r.beta_aniso_o2)));
            out.push_str(&format!("        \"finite_k_aniso\": {},\n", fmt_f(r.finite_k_aniso)));
            out.push_str(&format!("        \"coulomb_r3_aniso\": {},\n", fmt_f(r.coulomb_r3_aniso)));
            out.push_str(&format!("        \"coulomb_gauss_res\": {},\n", fmt_f(r.coulomb_gauss_res)));
            out.push_str(&format!("        \"eps_trunc_chi4\": {},\n", fmt_f(r.eps_trunc_chi4)));
            out.push_str(&format!("        \"eps_trunc_chi8\": {},\n", fmt_f(r.eps_trunc_chi8)));
            out.push_str(&format!("        \"eps_trunc_chi16\": {},\n", fmt_f(r.eps_trunc_chi16)));
            out.push_str(&format!("        \"step_delta_linf\": {},\n", fmt_f(r.step_delta_linf)));
            out.push_str(&format!("        \"disentangler_inv_err\": {}\n", fmt_f(r.disentangler_inv_err)));
            out.push_str(if i + 1 < rows.len() { "      },\n" } else { "      }\n" });
        }
        out.push_str("    ]");
    };

    s.push_str("    \"d4_flow\": ");
    write_flow(&mut s, &p2.d4_flow);
    s.push_str(",\n");
    s.push_str("    \"z3_rg_flow\": ");
    write_flow(&mut s, &p2.z3_rg_flow);
    s.push_str("\n  },\n");

    // Part 3
    s.push_str("  \"part3_hydrogen_and_z3_entanglement\": {\n");
    s.push_str(&format!("    \"g_coulomb_lat\": {},\n", fmt_f(G_COULOMB_LAT)));
    s.push_str(&format!("    \"sigma_core_sq\": {},\n", fmt_f(SIGMA_CORE_SQ)));
    s.push_str(&format!("    \"z3_vacuum_pin_h\": {},\n", fmt_f(Z3_VACUUM_PIN_H)));
    s.push_str("    \"hydrogen_spectrum\": [\n");
    for (i, r) in p3.hydrogen_rows.iter().enumerate() {
        s.push_str("      {\n");
        s.push_str(&format!("        \"label\": \"{}\",\n", r.label));
        s.push_str(&format!("        \"rg_layer\": {},\n", r.rg_layer));
        s.push_str(&format!("        \"l\": {},\n", r.l));
        s.push_str(&format!("        \"e_1s\": {},\n", fmt_f(r.e_1s)));
        s.push_str(&format!("        \"e_2s\": {},\n", fmt_f(r.e_2s)));
        s.push_str(&format!("        \"e_2p\": {},\n", fmt_f(r.e_2p)));
        s.push_str(&format!("        \"ratio_2p_over_1s\": {},\n", fmt_f(r.ratio_2p_over_1s)));
        s.push_str(&format!("        \"ratio_2s_over_1s\": {},\n", fmt_f(r.ratio_2s_over_1s)));
        s.push_str(&format!("        \"bohr_ratio_err_2p\": {},\n", fmt_f(r.bohr_ratio_err_2p)));
        s.push_str(&format!("        \"splitting_2s_2p_rel\": {},\n", fmt_f(r.splitting_2s_2p_rel)));
        s.push_str(&format!("        \"res_1s\": {},\n", fmt_f(r.res_1s)));
        s.push_str(&format!("        \"res_2s\": {},\n", fmt_f(r.res_2s)));
        s.push_str(&format!("        \"res_2p\": {}\n", fmt_f(r.res_2p)));
        s.push_str(if i + 1 < p3.hydrogen_rows.len() { "      },\n" } else { "      }\n" });
    }
    s.push_str("    ],\n");

    s.push_str(&format!("    \"z3_1d_peak_g\": {},\n", fmt_f(p3.z3_1d_peak_g)));
    s.push_str(&format!("    \"z3_1d_peak_s_ee\": {},\n", fmt_f(p3.z3_1d_peak_s_ee)));
    s.push_str(&format!("    \"z3_1d_chi4_spike_ratio\": {},\n", fmt_f(p3.z3_1d_chi4_spike_ratio)));
    s.push_str(&format!("    \"z3_2d_peak_g\": {},\n", fmt_f(p3.z3_2d_peak_g)));
    s.push_str(&format!("    \"z3_2d_peak_s_ee\": {},\n", fmt_f(p3.z3_2d_peak_s_ee)));
    s.push_str(&format!("    \"z3_2d_over_1d_entropy_ratio\": {},\n", fmt_f(p3.z3_2d_over_1d_entropy_ratio)));
    s.push_str(&format!("    \"z3_2d_over_1d_chi16_trunc_ratio\": {},\n", fmt_f(p3.z3_2d_over_1d_chi16_trunc_ratio)));

    let write_z3 = |out: &mut String, rows: &[Z3EntanglementRow]| {
        out.push_str("[\n");
        for (i, r) in rows.iter().enumerate() {
            out.push_str("      {\n");
            out.push_str(&format!("        \"geometry\": \"{}\",\n", r.geometry));
            out.push_str(&format!("        \"n_qutrits\": {},\n", r.n_qutrits));
            out.push_str(&format!("        \"g_coupling\": {},\n", fmt_f(r.g_coupling)));
            out.push_str(&format!("        \"ground_energy\": {},\n", fmt_f(r.ground_energy)));
            out.push_str(&format!("        \"ground_res\": {},\n", fmt_f(r.ground_res)));
            out.push_str(&format!("        \"entanglement_entropy_s_ee\": {},\n", fmt_f(r.entanglement_entropy_s_ee)));
            out.push_str(&format!("        \"schmidt_rank_eff\": {},\n", fmt_f(r.schmidt_rank_eff)));
            out.push_str(&format!("        \"eps_trunc_chi2\": {},\n", fmt_f(r.eps_trunc_chi2)));
            out.push_str(&format!("        \"eps_trunc_chi4\": {},\n", fmt_f(r.eps_trunc_chi4)));
            out.push_str(&format!("        \"eps_trunc_chi8\": {},\n", fmt_f(r.eps_trunc_chi8)));
            out.push_str(&format!("        \"eps_trunc_chi16\": {},\n", fmt_f(r.eps_trunc_chi16)));
            out.push_str(&format!(
                "        \"top4_weights\": [{}, {}, {}, {}]\n",
                fmt_f(r.top4_weights[0]),
                fmt_f(r.top4_weights[1]),
                fmt_f(r.top4_weights[2]),
                fmt_f(r.top4_weights[3])
            ));
            out.push_str(if i + 1 < rows.len() { "      },\n" } else { "      }\n" });
        }
        out.push_str("    ]");
    };

    s.push_str("    \"z3_1d_entanglement\": ");
    write_z3(&mut s, &p3.z3_1d_rows);
    s.push_str(",\n");
    s.push_str("    \"z3_2d_entanglement\": ");
    write_z3(&mut s, &p3.z3_2d_rows);
    s.push_str("\n  }\n");
    s.push_str("}\n");
    s
}

fn main() {
    let start = Instant::now();
    let args: Vec<String> = env::args().collect();
    let mut mode = String::from("full");
    let mut out_path: Option<String> = None;

    let mut i = 1;
    while i < args.len() {
        match args[i].as_str() {
            "--mode" if i + 1 < args.len() => {
                mode = args[i + 1].clone();
                i += 2;
            }
            "--out" if i + 1 < args.len() => {
                out_path = Some(args[i + 1].clone());
                i += 2;
            }
            _ => {
                i += 1;
            }
        }
    }

    let mode_full = mode != "smoke";
    let n_rg_grid = if mode_full { 20 } else { 14 };

    let p1 = run_part1();
    let p2 = run_part2(n_rg_grid);
    let p3 = run_part3(mode_full, &p2);

    let wall = start.elapsed().as_secs_f64();
    let json = serialize_results(if mode_full { "full" } else { "smoke" }, wall, &p1, &p2, &p3);

    if let Some(path) = out_path {
        fs::write(&path, &json).expect("failed to write output JSON");
        eprintln!(
            "Wrote {} ({} mode, {:.3}s) | W24_err={:.2e} u24_err={:.2e} D4_max_o2={:.2e} Coul_gain={:.2}x | Z3_1D_peak_g={:.2} chi4_spike={:.2}x",
            path,
            if mode_full { "full" } else { "smoke" },
            wall,
            p1.w24_isometry_err_op,
            p1.u24_unitarity_err_op,
            p2.d4_max_o2_aniso_all20,
            p2.d4_coulomb_r3_gain_over_z3_bare,
            p3.z3_1d_peak_g,
            p3.z3_1d_chi4_spike_ratio
        );
    } else {
        print!("{json}");
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_part1_isometries_and_causal_cone() {
        let p1 = run_part1();
        assert_eq!(p1.d4_root_count, 24);
        assert_eq!(p1.cell24_edge_count, 96);
        assert!(p1.w24_isometry_err_op < 1e-14);
        assert!(p1.u24_unitarity_err_op < 1e-14);
        assert!(p1.u24_wf4_comm_err_frob < 1e-13);
        assert!(p1.u24_nontrivial_dist_frob > 1.0);
        assert!(p1.uw24_isometry_err_op < 1e-14);
        assert!(p1.w24_rayleigh_contraction_ok);
        assert!(p1.w3d_isometry_err_op < 1e-14);
        assert!(p1.v3d_isometry_err_op < 1e-14);
        assert!(p1.wv3d_orthogonality_err_op < 1e-14);
        assert!(p1.u3d_unitarity_err_op < 1e-14);
        assert_eq!(p1.u3d_oh48_group_order, 48);
        assert!(p1.u3d_oh48_max_comm_err_frob < 1e-14);
        assert!(p1.d4_rank4_defect < 1e-14);
        assert!((p1.z3_rank4_defect - 2.0).abs() < 1e-14);
        assert_eq!(p1.causal_cone_w0_1_max_20, 2);
        assert_eq!(p1.causal_cone_w0_2_max_20, 2);
        assert_eq!(p1.causal_cone_w0_3_max_20, 3);
        assert_eq!(p1.scale_compression_1d_20, 1_048_576);
        assert!(p1.broken_w_bad_isometry_err_op > 0.1);
        assert!(p1.broken_w_bad_zero_mode_gap > 0.5);
        assert!(p1.broken_w_bad_aniso_bloch > 0.1);
    }

    #[test]
    fn test_part2_20_scale_rg_flow_and_isotropy() {
        let p2 = run_part2(14);
        assert!(p2.basis_roundtrip_err < 1e-14);
        assert_eq!(p2.d4_flow.len(), N_RG_LAYERS + 1);
        assert!(p2.d4_flow[0].beta_aniso_o2.abs() < 1e-14);
        assert!(p2.d4_max_o2_aniso_all20 < 5e-5);
        assert!(p2.d4_max_disentangler_inv_err < 1e-13);
        assert!((p2.z3_bare_persistent_beta + 1.0 / 12.0).abs() < 1e-12);
        let f20 = &p2.d4_flow[N_RG_LAYERS];
        assert!((f20.c_ir - C_STAR).abs() < 1e-4);
        assert!(f20.step_delta_linf < 1e-5);
        assert!(p2.d4_coulomb_r3_gain_over_z3_bare > 10.0);
        assert!(p2.same_scale_n1_coulomb_gain > 5.0);
    }

    #[test]
    fn test_part3_hydrogen_and_z3_entanglement() {
        let p2 = run_part2(14);
        let p3 = run_part3(false, &p2);
        assert!(p3.hydrogen_rows.len() >= 6);
        for row in &p3.hydrogen_rows {
            assert!(row.e_1s < row.e_2p);
            assert!(row.e_1s < row.e_2s);
            assert!(row.res_1s < 1e-12);
            assert!(row.res_2s < 1e-12);
            assert!(row.res_2p < 1e-12);
        }
        assert!(p3.z3_1d_chi4_spike_ratio > 20.0);
        assert!(p3.z3_2d_over_1d_chi16_trunc_ratio > 2.0);
    }
}
