#![forbid(unsafe_code)]
#![deny(warnings)]

use std::collections::BTreeMap;
use std::env;
use std::f64::consts::PI;
use std::fs;
use std::path::PathBuf;
use std::time::Instant;

// =================================================================================================
// BEYOND-ED 3^N MANY-BODY MPO-DMRG/TTN & PURELY UNITARY A_4 LORENTZ LOCKING (PURE RUST, 0 CRATES)
// =================================================================================================
// Part 1: Matrix-free 3^N many-body MPO-DMRG / linear TTN strictly beyond desktop ED memory
//         (N = 8, 10, 12, 16, 20, 24; dim = 3^24 = 282,429,536,481 -> 2.259436 TB SI decimal dense)
//         for the non-integrable qutrit (d = 3) chiral Z_3 clock + next-nearest-neighbor U_*
//         Hamiltonian in exact D_W = 6 Matrix Product Operator (MPO) form. Exact ED parity at
//         N = 8, 10 (|E_DMRG - E_ED| < 1e-7) and exact MPO-squared variance parity (< 1e-11 vs
//         dense ||H|psi> - E|psi>||^2), scaling purely matrix-free to N = 24 with ZERO dense 3^N
//         vector allocated for N >= 12. Epistemic bracket separation:
//           (a) Unconditional nearest-eigenvalue Weinstein bound dist(E_0, spec(H_N)) <= sigma_H
//               at ALL N = 8..24,
//           (b) ED-certified Kato-Temple lower bound at N = 8, 10 (exact ED certifies lambda_1),
//           (c) Conditional Kato-Temple bracket at N = 12..24 (conditional on no missed
//               intermediate eigenstate below E_1^DMRG - sigma_{H,1}; orthogonality diagnostic
//               |<psi_0|psi_1>| reported separately without heuristic fudge factors),
//         with central entanglement S_vN > 0 vs chi = 1 product control S_vN = 0, and < 50 MB
//         SI decimal working memory (> 45,000x RAM compression vs 2.259436 TB).
// Part 2: Purely unitary (ZERO Lindblad, ZERO dissipation, ZERO PRNG) spontaneous A_4 Lorentz
//         frame-locking via A_4-covariant unitary recoil from the 12-state A_4 frame register into
//         the 18-port {3,4,3,4} branching bulk tree (||U^dag U - I||_2 < 1e-15, exact forward-then-
//         backward unitary time-reversal ||U^{dag T} U^T |psi(0)> - |psi(0)>|| < 1e-14). Explicitly
//         discloses the pre-reflection causal window of primary_bulk_18 (D = 64: T = 28.0 < T_RT
//         approx 34.21, where a same-depth band-matched 1D chain has the identical radial matrix)
//         and separates the two physical mechanisms: (i) passband expansion [-4.24, +4.24] vs
//         [-1, +1] at equal microscopic hopping t_hop = 0.50, and (ii) post-reflection dephased
//         mode capacity tested directly at T = 28.0 >> T_RT approx 1.60 by the live un-projected
//         40-node complex Hermitian tree-plaquette control vs D = 3 and D = 6 reflecting cavities.
// =================================================================================================

const J1_CLOCK: f64 = 0.65;
const J2_NNN: f64 = 0.12;
const H_TRANSVERSE: f64 = 1.0;
const G_CHIRAL: f64 = 0.15;
const EXCITED_PENALTY: f64 = 10.0;
const D_MPO: usize = 6;

const A4_J2: f64 = 0.20;
const A4_J3: f64 = 0.15;
const BULK_T_HOP: f64 = 0.50;
const BULK_G_RECOIL: f64 = 1.15;
const UNITARY_DT: f64 = 1.00;

// -------------------------------------------------------------------------------------------------
// 0. Deterministic Linear Algebra (Householder-QL Symmetric Eigensolver, Complex Arithmetic, JSON)
// -------------------------------------------------------------------------------------------------

#[derive(Clone, Copy, Debug, Default)]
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
    fn from_polar(r: f64, theta: f64) -> Self {
        Self {
            re: r * theta.cos(),
            im: r * theta.sin(),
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
    fn sub(self, o: Self) -> Self {
        Self {
            re: self.re - o.re,
            im: self.im - o.im,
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
    fn conj(self) -> Self {
        Self {
            re: self.re,
            im: -self.im,
        }
    }

    #[inline]
    fn norm_sq(self) -> f64 {
        self.re * self.re + self.im * self.im
    }
}

#[inline]
fn dot(a: &[f64], b: &[f64]) -> f64 {
    let mut s = 0.0_f64;
    for i in 0..a.len() {
        s += a[i] * b[i];
    }
    s
}

#[inline]
fn norm2(a: &[f64]) -> f64 {
    dot(a, a).sqrt()
}

/// Deterministic Householder Tridiagonalization + Implicit QL eigensolver for dense real symmetric
/// `n x n` matrix. Returns `(sorted_eigenvalues, eigenvectors_row_major_by_col)` with canonical
/// sign fixing (first entry with `|v| >= 0.5 * max|v|` made positive) for cross-language parity.
fn symmetric_eigen(a_in: &[f64], n: usize) -> (Vec<f64>, Vec<f64>) {
    let mut z = a_in.to_vec();
    let mut d = vec![0.0_f64; n];
    let mut e = vec![0.0_f64; n];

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
        let mut h = 0.0_f64;
        let mut scale = 0.0_f64;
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
                let mut f_acc = 0.0_f64;
                for j in 0..=l {
                    z[j * n + i] = z[i * n + j] / h;
                    let mut g_acc = 0.0_f64;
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
                let mut g = 0.0_f64;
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

    let mut f = 0.0_f64;
    let mut tst1 = 0.0_f64;
    let eps = 2.0_f64.powi(-52);

    for l in 0..n {
        tst1 = tst1.max(d[l].abs() + e[l].abs());
        let mut m = l;
        while m < n {
            if e[m].abs() <= eps * tst1 {
                break;
            }
            m += 1;
        }
        if m > l {
            let mut iter = 0usize;
            loop {
                iter += 1;
                assert!(iter < 400, "QL eigensolver did not converge");
                let g = d[l];
                let mut p = (d[l + 1] - g) / (2.0 * e[l]);
                let mut r = p.hypot(1.0);
                if p < 0.0 {
                    r = -r;
                }
                d[l] = e[l] / (p + r);
                d[l + 1] = e[l] * (p + r);
                let dl1 = d[l + 1];
                let h = g - d[l];
                for val in d.iter_mut().take(n).skip(l + 2) {
                    *val -= h;
                }
                f += h;

                p = d[m];
                let mut c = 1.0_f64;
                let mut c2 = c;
                let mut c3 = c;
                let el1 = e[l + 1];
                let mut s = 0.0_f64;
                let mut s2 = 0.0_f64;
                for i in (l..m).rev() {
                    c3 = c2;
                    c2 = c;
                    s2 = s;
                    let g_i = c * e[i];
                    let h_i = c * p;
                    r = p.hypot(e[i]);
                    e[i + 1] = s * r;
                    s = e[i] / r;
                    c = p / r;
                    p = c * d[i] - s * g_i;
                    d[i + 1] = h_i + s * (c * g_i + s * d[i]);
                    for k in 0..n {
                        let zki1 = z[k * n + (i + 1)];
                        let zki = z[k * n + i];
                        z[k * n + (i + 1)] = s * zki + c * zki1;
                        z[k * n + i] = c * zki - s * zki1;
                    }
                }
                p = -s * s2 * c3 * el1 * e[l] / dl1;
                e[l] = s * p;
                d[l] = c * p;
                if e[l].abs() <= eps * tst1 {
                    break;
                }
            }
        }
        d[l] += f;
        e[l] = 0.0;
    }

    let mut order: Vec<usize> = (0..n).collect();
    order.sort_by(|&a, &b| d[a].total_cmp(&d[b]));
    let mut d_sorted = vec![0.0_f64; n];
    let mut z_sorted = vec![0.0_f64; n * n];
    for (col_new, &col_old) in order.iter().enumerate() {
        d_sorted[col_new] = d[col_old];
        let mut max_abs = 0.0_f64;
        for row in 0..n {
            let av = z[row * n + col_old].abs();
            if av > max_abs {
                max_abs = av;
            }
        }
        let mut sign = 1.0_f64;
        let thresh = 0.25 * max_abs;
        for row in 0..n {
            let v = z[row * n + col_old];
            if v.abs() >= thresh && v != 0.0 {
                if v < 0.0 {
                    sign = -1.0;
                }
                break;
            }
        }
        for row in 0..n {
            z_sorted[row * n + col_new] = sign * z[row * n + col_old];
        }
    }
    (d_sorted, z_sorted)
}

/// Matrix-free full-reorthogonalized Lanczos solver returning lowest `n_eigs` eigenpairs.
fn lanczos_lowest<F>(
    dim: usize,
    max_steps: usize,
    n_eigs: usize,
    v0_init: &[f64],
    mut matvec: F,
) -> (Vec<f64>, Vec<Vec<f64>>)
where
    F: FnMut(&[f64], &mut [f64]),
{
    let steps = max_steps.min(dim);
    let mut basis: Vec<Vec<f64>> = Vec::with_capacity(steps);
    let mut alphas: Vec<f64> = Vec::with_capacity(steps);
    let mut betas: Vec<f64> = Vec::with_capacity(steps);

    let mut q0 = v0_init.to_vec();
    let n0 = norm2(&q0);
    assert!(n0 > 1e-14, "Zero Lanczos start vector");
    for x in &mut q0 {
        *x /= n0;
    }
    basis.push(q0);

    let mut w = vec![0.0_f64; dim];
    for step in 0..steps {
        matvec(&basis[step], &mut w);
        let alpha = dot(&basis[step], &w);
        alphas.push(alpha);
        if step > 0 {
            let b_prev = betas[step - 1];
            let q_cur = &basis[step];
            let q_prev = &basis[step - 1];
            for i in 0..dim {
                w[i] -= alpha * q_cur[i] + b_prev * q_prev[i];
            }
        } else {
            let q_cur = &basis[step];
            for i in 0..dim {
                w[i] -= alpha * q_cur[i];
            }
        }

        let w_before = norm2(&w);
        for bvec in &basis {
            let c = dot(bvec, &w);
            for i in 0..dim {
                w[i] -= c * bvec[i];
            }
        }
        if norm2(&w) < 0.7 * w_before {
            for bvec in &basis {
                let c = dot(bvec, &w);
                for i in 0..dim {
                    w[i] -= c * bvec[i];
                }
            }
        }

        let beta = norm2(&w);
        if step + 1 < steps {
            if beta < 1e-13 {
                let mut restarted = false;
                for seed in 0..dim {
                    let mut cand = vec![0.0_f64; dim];
                    cand[(seed * 7 + step * 13) % dim] = 1.0;
                    for _ in 0..2 {
                        for bvec in &basis {
                            let c = dot(bvec, &cand);
                            for i in 0..dim {
                                cand[i] -= c * bvec[i];
                            }
                        }
                    }
                    let cn = norm2(&cand);
                    if cn > 1e-8 {
                        for x in &mut cand {
                            *x /= cn;
                        }
                        betas.push(0.0);
                        basis.push(cand);
                        restarted = true;
                        break;
                    }
                }
                if !restarted {
                    break;
                }
            } else {
                betas.push(beta);
                let inv = 1.0 / beta;
                let mut q_next = vec![0.0_f64; dim];
                for i in 0..dim {
                    q_next[i] = w[i] * inv;
                }
                basis.push(q_next);
            }
        }
    }

    let k = basis.len();
    let mut t_mat = vec![0.0_f64; k * k];
    for i in 0..k {
        t_mat[i * k + i] = alphas[i];
        if i + 1 < k {
            t_mat[i * k + (i + 1)] = betas[i];
            t_mat[(i + 1) * k + i] = betas[i];
        }
    }
    let (evals, evecs) = symmetric_eigen(&t_mat, k);
    let take = n_eigs.min(k);
    let mut out_vals = Vec::with_capacity(take);
    let mut out_vecs = Vec::with_capacity(take);
    for e_idx in 0..take {
        out_vals.push(evals[e_idx]);
        let mut vec_full = vec![0.0_f64; dim];
        for j in 0..k {
            let coeff = evecs[j * k + e_idx];
            let bj = &basis[j];
            for i in 0..dim {
                vec_full[i] += coeff * bj[i];
            }
        }
        let vn = norm2(&vec_full);
        if vn > 1e-15 {
            for x in &mut vec_full {
                *x /= vn;
            }
        }
        out_vecs.push(vec_full);
    }
    (out_vals, out_vecs)
}

// -------------------------------------------------------------------------------------------------
// 1. PART 1: Matrix-Free 3^N Many-Body MPO-DMRG/TTN Beyond Desktop ED Memory (N = 8..24)
// -------------------------------------------------------------------------------------------------

fn pow3_u128(n: usize) -> u128 {
    let mut r = 1u128;
    for _ in 0..n {
        r *= 3u128;
    }
    r
}

fn pow3_usize(n: usize) -> usize {
    assert!(n <= 12, "dense 3^N allocation strictly forbidden for N > 12");
    let mut r = 1usize;
    for _ in 0..n {
        r *= 3;
    }
    r
}

/// Sparse block `(w_left, w_right, mat3x3)` of the exact `D_W = 6` MPO for the non-integrable
/// qutrit chiral `Z_3` clock + NNN Hamiltonian `H_N`.
#[derive(Clone, Copy)]
struct MpoBlock {
    wl: usize,
    wr: usize,
    mat: [f64; 9], // row-major: mat[s_out * 3 + s_in]
}

fn build_z3_nnn_mpo(j1: f64, j2: f64, h_field: f64, g_chiral: f64, energy_shift_per_site: f64) -> Vec<MpoBlock> {
    let s3h = 0.5 * 3.0_f64.sqrt();
    let eye = [1.0, 0.0, 0.0, 0.0, 1.0, 0.0, 0.0, 0.0, 1.0];
    let c = [1.0, 0.0, 0.0, 0.0, -0.5, 0.0, 0.0, 0.0, -0.5];
    let s = [0.0, 0.0, 0.0, 0.0, s3h, 0.0, 0.0, 0.0, -s3h];
    let h_loc = [
        -energy_shift_per_site,
        -h_field,
        -h_field,
        -h_field,
        -energy_shift_per_site,
        -h_field,
        -h_field,
        -h_field,
        -energy_shift_per_site,
    ];
    let mut b1 = [0.0_f64; 9];
    let mut b2 = [0.0_f64; 9];
    let mut d1 = [0.0_f64; 9];
    let mut d2 = [0.0_f64; 9];
    for i in 0..9 {
        b1[i] = -2.0 * j1 * c[i] + 2.0 * g_chiral * s[i];
        b2[i] = -2.0 * j1 * s[i] - 2.0 * g_chiral * c[i];
        d1[i] = -2.0 * j2 * c[i];
        d2[i] = -2.0 * j2 * s[i];
    }
    vec![
        MpoBlock { wl: 0, wr: 0, mat: eye },
        MpoBlock { wl: 0, wr: 1, mat: c },
        MpoBlock { wl: 0, wr: 2, mat: s },
        MpoBlock { wl: 0, wr: 5, mat: h_loc },
        MpoBlock { wl: 1, wr: 3, mat: eye },
        MpoBlock { wl: 1, wr: 5, mat: b1 },
        MpoBlock { wl: 2, wr: 4, mat: eye },
        MpoBlock { wl: 2, wr: 5, mat: b2 },
        MpoBlock { wl: 3, wr: 5, mat: d1 },
        MpoBlock { wl: 4, wr: 5, mat: d2 },
        MpoBlock { wl: 5, wr: 5, mat: eye },
    ]
}

fn build_z3_clock_nnn_diag(n_sites: usize, j1: f64, j2: f64, g_chiral: f64) -> Vec<f64> {
    let dim = pow3_usize(n_sites);
    let sqrt3 = 3.0_f64.sqrt();
    let mut diag = vec![0.0_f64; dim];
    let mut digits = vec![0usize; n_sites];
    for idx in 0..dim {
        let mut cur = idx;
        for d in digits.iter_mut() {
            *d = cur % 3;
            cur /= 3;
        }
        let mut e = 0.0_f64;
        for i in 0..(n_sites - 1) {
            let diff = (digits[i] + 3 - digits[i + 1]) % 3;
            if diff == 0 {
                e += -2.0 * j1;
            } else if diff == 1 {
                e += j1 - g_chiral * sqrt3;
            } else {
                e += j1 + g_chiral * sqrt3;
            }
        }
        if j2 != 0.0 && n_sites >= 3 {
            for i in 0..(n_sites - 2) {
                let diff = (digits[i] + 3 - digits[i + 2]) % 3;
                if diff == 0 {
                    e += -2.0 * j2;
                } else {
                    e += j2;
                }
            }
        }
        diag[idx] = e;
    }
    diag
}

fn apply_z3_clock_nnn_full(
    n_sites: usize,
    h_field: f64,
    diag: &[f64],
    v: &[f64],
    out: &mut [f64],
) {
    let dim = diag.len();
    for i in 0..dim {
        out[i] = diag[i] * v[i];
    }
    let mut stride = 1usize;
    for _ in 0..n_sites {
        let block = 3 * stride;
        let mut base = 0usize;
        while base < dim {
            for off in 0..stride {
                let i0 = base + off;
                let i1 = i0 + stride;
                let i2 = i1 + stride;
                let v0 = v[i0];
                let v1 = v[i1];
                let v2 = v[i2];
                out[i0] -= h_field * (v1 + v2);
                out[i1] -= h_field * (v0 + v2);
                out[i2] -= h_field * (v0 + v1);
            }
            base += block;
        }
        stride *= 3;
    }
}

struct ExactEdResult {
    e0: f64,
    e1: f64,
    res0: f64,
    res1: f64,
}

fn solve_full_3pow_n_ed(n_sites: usize, h_field: f64, diag: &[f64]) -> ExactEdResult {
    let dim = diag.len();
    let mut v0 = vec![0.0_f64; dim];
    for (idx, val) in v0.iter_mut().enumerate() {
        let x = (idx + 1) as f64;
        *val = 0.5 + 0.73 * (0.73 * x).cos() + 0.67 * (1.19 * x).sin();
    }
    let steps = if dim <= 81 {
        65
    } else if dim <= 6561 {
        92
    } else {
        112
    };
    let (evals, evecs) = lanczos_lowest(dim, steps, 2, &v0, |inp, out| {
        apply_z3_clock_nnn_full(n_sites, h_field, diag, inp, out);
    });
    let mut hv = vec![0.0_f64; dim];
    apply_z3_clock_nnn_full(n_sites, h_field, diag, &evecs[0], &mut hv);
    let mut r0_sq = 0.0_f64;
    for i in 0..dim {
        let diff = hv[i] - evals[0] * evecs[0][i];
        r0_sq += diff * diff;
    }
    apply_z3_clock_nnn_full(n_sites, h_field, diag, &evecs[1], &mut hv);
    let mut r1_sq = 0.0_f64;
    for i in 0..dim {
        let diff = hv[i] - evals[1] * evecs[1][i];
        r1_sq += diff * diff;
    }
    ExactEdResult {
        e0: evals[0],
        e1: evals[1],
        res0: r0_sq.sqrt(),
        res1: r1_sq.sqrt(),
    }
}

/// Matrix Product State (linear / caterpillar Tree Tensor Network) tensor at site `i`:
/// shape `(chi_l, 3, chi_r)`, flat index `((a * 3 + s) * chi_r + b)`.
#[derive(Clone)]
struct MpsSite {
    chi_l: usize,
    chi_r: usize,
    data: Vec<f64>,
}

#[derive(Clone)]
struct Mps {
    sites: Vec<MpsSite>,
}

impl Mps {
    fn n_sites(&self) -> usize {
        self.sites.len()
    }

    fn total_params(&self) -> usize {
        self.sites.iter().map(|s| s.data.len()).sum()
    }

    fn init_product(n_sites: usize, excited_seed: bool) -> Self {
        let mut sites = Vec::with_capacity(n_sites);
        for i in 0..n_sites {
            let mut v = [0.0_f64; 3];
            if excited_seed && i == n_sites / 2 {
                // Orthogonal to the symmetric Z_3 ground state sector (nonzero Z_3 charge seed)
                v[0] = 1.0;
                v[1] = -0.5 + 0.03 * ((i + 1) as f64).sin();
                v[2] = -0.5 - 0.03 * ((i + 1) as f64).sin();
            } else {
                for s in 0..3 {
                    v[s] = 1.0 + 0.04 * (0.71 * ((i + 1) as f64) + 1.37 * ((s + 1) as f64)).cos();
                }
            }
            let nrm = (v[0] * v[0] + v[1] * v[1] + v[2] * v[2]).sqrt();
            sites.push(MpsSite {
                chi_l: 1,
                chi_r: 1,
                data: vec![v[0] / nrm, v[1] / nrm, v[2] / nrm],
            });
        }
        Self { sites }
    }

    /// Exact inner product `<self | other>` via matrix-free left-to-right transfer contraction.
    fn overlap(&self, other: &Mps) -> f64 {
        let n = self.n_sites();
        assert_eq!(n, other.n_sites());
        let mut env = vec![1.0_f64]; // shape (1, 1)
        let mut cl_a = 1usize;
        let mut cl_b = 1usize;
        for i in 0..n {
            let a = &self.sites[i];
            let b = &other.sites[i];
            let cr_a = a.chi_r;
            let cr_b = b.chi_r;
            // tmp[a_l, s, b_r] = sum_{b_l} env[a_l, b_l] * b[b_l, s, b_r]
            let mut tmp = vec![0.0_f64; cl_a * 3 * cr_b];
            for al in 0..cl_a {
                for bl in 0..cl_b {
                    let e = env[al * cl_b + bl];
                    if e == 0.0 {
                        continue;
                    }
                    for s in 0..3 {
                        let dst = (al * 3 + s) * cr_b;
                        let src = (bl * 3 + s) * cr_b;
                        for br in 0..cr_b {
                            tmp[dst + br] += e * b.data[src + br];
                        }
                    }
                }
            }
            let mut next_env = vec![0.0_f64; cr_a * cr_b];
            for al in 0..cl_a {
                for s in 0..3 {
                    let a_off = (al * 3 + s) * cr_a;
                    let t_off = (al * 3 + s) * cr_b;
                    for ar in 0..cr_a {
                        let av = a.data[a_off + ar];
                        if av == 0.0 {
                            continue;
                        }
                        let dst = ar * cr_b;
                        for br in 0..cr_b {
                            next_env[dst + br] += av * tmp[t_off + br];
                        }
                    }
                }
            }
            env = next_env;
            cl_a = cr_a;
            cl_b = cr_b;
        }
        env[0]
    }

    fn norm_sq(&self) -> f64 {
        self.overlap(self)
    }

    /// Contract MPS into a dense `3^N` statevector (STRICTLY FORBIDDEN for `N > 12`; used ONLY for
    /// exact ED/variance cross-validation at `N = 4, 8, 10`).
    fn contract_dense_small(&self) -> Vec<f64> {
        let n = self.n_sites();
        let _dim = pow3_usize(n); // enforces n <= 12
        let mut cur_rows = 1usize;
        let mut cur_cols = 1usize;
        let mut cur = vec![1.0_f64];
        // Site 0 corresponds to least-significant base-3 digit (`digits[0] = idx % 3`).
        // Order: build from right to left or left to right matching base-3 digit layout:
        // idx = d_0 + 3*d_1 + 3^2*d_2 + ... -> leftmost index in row-major is d_{N-1}, rightmost d_0.
        // We build from site N-1 down to 0 so cur has shape (3^k, chi_l):
        for i in (0..n).rev() {
            let st = &self.sites[i];
            let next_rows = cur_rows * 3;
            let next_cols = st.chi_l;
            let mut next = vec![0.0_f64; next_rows * next_cols];
            // New row index = old_row * 3 + s (so site 0 ends up as stride 1 = idx % 3!)
            for r in 0..cur_rows {
                let c_off = r * cur_cols;
                for s in 0..3 {
                    let dst_off = (r * 3 + s) * next_cols;
                    for al in 0..next_cols {
                        let a_off = (al * 3 + s) * st.chi_r;
                        let mut acc = 0.0_f64;
                        for ar in 0..st.chi_r {
                            acc += st.data[a_off + ar] * cur[c_off + ar];
                        }
                        next[dst_off + al] = acc;
                    }
                }
            }
            cur = next;
            cur_rows = next_rows;
            cur_cols = next_cols;
        }
        assert_eq!(cur_cols, 1);
        cur
    }
}

/// Exact matrix-free MPO expectation `<psi | W | psi>` with ZERO dense `3^N` allocation.
fn mps_mpo_expectation(mps: &Mps, mpo: &[MpoBlock]) -> f64 {
    let n = mps.n_sites();
    // Left env: shape (D_MPO, chi_bra, chi_ket)
    let mut l_env = vec![0.0_f64; D_MPO];
    l_env[0] = 1.0;
    let mut chi = 1usize;

    for i in 0..n {
        let st = &mps.sites[i];
        let cl = st.chi_l;
        let cr = st.chi_r;
        assert_eq!(cl, chi);
        // Step 1: t1[w, ap, s, b] = sum_a l_env[w, ap, a] * A[a, s, b]
        let mut t1 = vec![0.0_f64; D_MPO * cl * 3 * cr];
        for w in 0..D_MPO {
            let l_w = w * cl * cl;
            let t_w = w * cl * 3 * cr;
            for ap in 0..cl {
                let l_ap = l_w + ap * cl;
                let t_ap = t_w + ap * 3 * cr;
                for a in 0..cl {
                    let lv = l_env[l_ap + a];
                    if lv == 0.0 {
                        continue;
                    }
                    let a_off = a * 3 * cr;
                    for sb in 0..(3 * cr) {
                        t1[t_ap + sb] += lv * st.data[a_off + sb];
                    }
                }
            }
        }
        // Step 2: t2[u, ap, sp, b] = sum_{(w,u)} sum_s W[w,u,sp,s] * t1[w, ap, s, b]
        let mut t2 = vec![0.0_f64; D_MPO * cl * 3 * cr];
        for blk in mpo {
            let src_w = blk.wl * cl * 3 * cr;
            let dst_u = blk.wr * cl * 3 * cr;
            for sp in 0..3 {
                for s in 0..3 {
                    let wval = blk.mat[sp * 3 + s];
                    if wval == 0.0 {
                        continue;
                    }
                    for ap in 0..cl {
                        let s_off = src_w + (ap * 3 + s) * cr;
                        let d_off = dst_u + (ap * 3 + sp) * cr;
                        for b in 0..cr {
                            t2[d_off + b] += wval * t1[s_off + b];
                        }
                    }
                }
            }
        }
        // Step 3: next_l[u, bp, b] = sum_{ap, sp} A[ap, sp, bp] * t2[u, ap, sp, b]
        let mut next_l = vec![0.0_f64; D_MPO * cr * cr];
        for u in 0..D_MPO {
            let t_u = u * cl * 3 * cr;
            let nl_u = u * cr * cr;
            for ap in 0..cl {
                for sp in 0..3 {
                    let a_off = (ap * 3 + sp) * cr;
                    let t_off = t_u + (ap * 3 + sp) * cr;
                    for bp in 0..cr {
                        let av = st.data[a_off + bp];
                        if av == 0.0 {
                            continue;
                        }
                        let dst = nl_u + bp * cr;
                        for b in 0..cr {
                            next_l[dst + b] += av * t2[t_off + b];
                        }
                    }
                }
            }
        }
        l_env = next_l;
        chi = cr;
    }
    assert_eq!(chi, 1);
    l_env[D_MPO - 1]
}

/// Exact matrix-free MPO-squared expectation `<psi | W (x) W | psi>` with ZERO dense `3^N`
/// allocation and ZERO intermediate truncation.
/// Tracks left environment `E[w1, w2, ap, a]` of size `D_MPO * D_MPO * chi * chi` (~295 KB at chi=32).
fn mps_mpo_squared_expectation(mps: &Mps, mpo: &[MpoBlock]) -> (f64, usize) {
    let n = mps.n_sites();
    let d2 = D_MPO * D_MPO;
    let mut env = vec![0.0_f64; d2];
    env[0] = 1.0; // (w1 = 0, w2 = 0)
    let mut chi = 1usize;
    let mut peak_bytes = 0usize;

    for i in 0..n {
        let st = &mps.sites[i];
        let cl = st.chi_l;
        let cr = st.chi_r;
        assert_eq!(cl, chi);

        // Step 1: t1[(w1,w2), ap, s, b] = sum_a env[(w1,w2), ap, a] * A[a, s, b]
        let mut t1 = vec![0.0_f64; d2 * cl * 3 * cr];
        for ww in 0..d2 {
            let e_ww = ww * cl * cl;
            let t_ww = ww * cl * 3 * cr;
            for ap in 0..cl {
                let e_ap = e_ww + ap * cl;
                let t_ap = t_ww + ap * 3 * cr;
                for a in 0..cl {
                    let ev = env[e_ap + a];
                    if ev == 0.0 {
                        continue;
                    }
                    let a_off = a * 3 * cr;
                    for sb in 0..(3 * cr) {
                        t1[t_ap + sb] += ev * st.data[a_off + sb];
                    }
                }
            }
        }

        // Step 2: apply inner MPO W2: t2[(w1,u2), ap, sm, b] = sum_{(w2,u2)} sum_s W[w2,u2,sm,s] * t1[(w1,w2), ap, s, b]
        let mut t2 = vec![0.0_f64; d2 * cl * 3 * cr];
        for w1 in 0..D_MPO {
            for blk in mpo {
                let src_ww = (w1 * D_MPO + blk.wl) * cl * 3 * cr;
                let dst_wu = (w1 * D_MPO + blk.wr) * cl * 3 * cr;
                for sm in 0..3 {
                    for s in 0..3 {
                        let wval = blk.mat[sm * 3 + s];
                        if wval == 0.0 {
                            continue;
                        }
                        for ap in 0..cl {
                            let s_off = src_ww + (ap * 3 + s) * cr;
                            let d_off = dst_wu + (ap * 3 + sm) * cr;
                            for b in 0..cr {
                                t2[d_off + b] += wval * t1[s_off + b];
                            }
                        }
                    }
                }
            }
        }
        drop(t1);

        // Step 3: apply outer MPO W1: t3[(u1,u2), ap, sp, b] = sum_{(w1,u1)} sum_sm W[w1,u1,sp,sm] * t2[(w1,u2), ap, sm, b]
        let mut t3 = vec![0.0_f64; d2 * cl * 3 * cr];
        for blk in mpo {
            for u2 in 0..D_MPO {
                let src_wu = (blk.wl * D_MPO + u2) * cl * 3 * cr;
                let dst_uu = (blk.wr * D_MPO + u2) * cl * 3 * cr;
                for sp in 0..3 {
                    for sm in 0..3 {
                        let wval = blk.mat[sp * 3 + sm];
                        if wval == 0.0 {
                            continue;
                        }
                        for ap in 0..cl {
                            let s_off = src_wu + (ap * 3 + sm) * cr;
                            let d_off = dst_uu + (ap * 3 + sp) * cr;
                            for b in 0..cr {
                                t3[d_off + b] += wval * t2[s_off + b];
                            }
                        }
                    }
                }
            }
        }
        let step_bytes = (env.len() + t2.len() + t3.len()) * 8;
        if step_bytes > peak_bytes {
            peak_bytes = step_bytes;
        }
        drop(t2);

        // Step 4: next_env[(u1,u2), bp, b] = sum_{ap, sp} A[ap, sp, bp] * t3[(u1,u2), ap, sp, b]
        let mut next_env = vec![0.0_f64; d2 * cr * cr];
        for uu in 0..d2 {
            let t_uu = uu * cl * 3 * cr;
            let ne_uu = uu * cr * cr;
            for ap in 0..cl {
                for sp in 0..3 {
                    let a_off = (ap * 3 + sp) * cr;
                    let t_off = t_uu + (ap * 3 + sp) * cr;
                    for bp in 0..cr {
                        let av = st.data[a_off + bp];
                        if av == 0.0 {
                            continue;
                        }
                        let dst = ne_uu + bp * cr;
                        for b in 0..cr {
                            next_env[dst + b] += av * t3[t_off + b];
                        }
                    }
                }
            }
        }
        env = next_env;
        chi = cr;
    }
    assert_eq!(chi, 1);
    (env[(D_MPO - 1) * D_MPO + (D_MPO - 1)], peak_bytes)
}

/// Update left MPO environment `L[i] -> L[i+1]` given left-canonical site `A[i]`.
fn update_left_env(l_cur: &[f64], st: &MpsSite, mpo: &[MpoBlock]) -> Vec<f64> {
    let cl = st.chi_l;
    let cr = st.chi_r;
    let mut t1 = vec![0.0_f64; D_MPO * cl * 3 * cr];
    for w in 0..D_MPO {
        let l_w = w * cl * cl;
        let t_w = w * cl * 3 * cr;
        for ap in 0..cl {
            let l_ap = l_w + ap * cl;
            let t_ap = t_w + ap * 3 * cr;
            for a in 0..cl {
                let lv = l_cur[l_ap + a];
                if lv == 0.0 {
                    continue;
                }
                let a_off = a * 3 * cr;
                for sb in 0..(3 * cr) {
                    t1[t_ap + sb] += lv * st.data[a_off + sb];
                }
            }
        }
    }
    let mut t2 = vec![0.0_f64; D_MPO * cl * 3 * cr];
    for blk in mpo {
        let src_w = blk.wl * cl * 3 * cr;
        let dst_u = blk.wr * cl * 3 * cr;
        for sp in 0..3 {
            for s in 0..3 {
                let wval = blk.mat[sp * 3 + s];
                if wval == 0.0 {
                    continue;
                }
                for ap in 0..cl {
                    let s_off = src_w + (ap * 3 + s) * cr;
                    let d_off = dst_u + (ap * 3 + sp) * cr;
                    for b in 0..cr {
                        t2[d_off + b] += wval * t1[s_off + b];
                    }
                }
            }
        }
    }
    let mut l_next = vec![0.0_f64; D_MPO * cr * cr];
    for u in 0..D_MPO {
        let t_u = u * cl * 3 * cr;
        let nl_u = u * cr * cr;
        for ap in 0..cl {
            for sp in 0..3 {
                let a_off = (ap * 3 + sp) * cr;
                let t_off = t_u + (ap * 3 + sp) * cr;
                for bp in 0..cr {
                    let av = st.data[a_off + bp];
                    if av == 0.0 {
                        continue;
                    }
                    let dst = nl_u + bp * cr;
                    for b in 0..cr {
                        l_next[dst + b] += av * t2[t_off + b];
                    }
                }
            }
        }
    }
    l_next
}

/// Update right MPO environment `R[i+1] -> R[i]` given right-canonical site `B[i]`.
/// `R[i]` has shape `(D_MPO, chi_l_bra, chi_l_ket)`.
fn update_right_env(r_cur: &[f64], st: &MpsSite, mpo: &[MpoBlock]) -> Vec<f64> {
    let cl = st.chi_l;
    let cr = st.chi_r;
    // t1[u, a, s, bp] = sum_b B[a, s, b] * r_cur[u, bp, b]
    let mut t1 = vec![0.0_f64; D_MPO * cl * 3 * cr];
    for u in 0..D_MPO {
        let r_u = u * cr * cr;
        let t_u = u * cl * 3 * cr;
        for a in 0..cl {
            for s in 0..3 {
                let b_off = (a * 3 + s) * cr;
                let t_off = t_u + (a * 3 + s) * cr;
                for bp in 0..cr {
                    let r_bp = r_u + bp * cr;
                    let mut acc = 0.0_f64;
                    for b in 0..cr {
                        acc += st.data[b_off + b] * r_cur[r_bp + b];
                    }
                    t1[t_off + bp] = acc;
                }
            }
        }
    }
    // t2[w, a, sp, bp] = sum_{(w,u)} sum_s W[w,u,sp,s] * t1[u, a, s, bp]
    let mut t2 = vec![0.0_f64; D_MPO * cl * 3 * cr];
    for blk in mpo {
        let src_u = blk.wr * cl * 3 * cr;
        let dst_w = blk.wl * cl * 3 * cr;
        for sp in 0..3 {
            for s in 0..3 {
                let wval = blk.mat[sp * 3 + s];
                if wval == 0.0 {
                    continue;
                }
                for a in 0..cl {
                    let s_off = src_u + (a * 3 + s) * cr;
                    let d_off = dst_w + (a * 3 + sp) * cr;
                    for bp in 0..cr {
                        t2[d_off + bp] += wval * t1[s_off + bp];
                    }
                }
            }
        }
    }
    // r_next[w, ap, a] = sum_{sp, bp} B[ap, sp, bp] * t2[w, a, sp, bp]
    let mut r_next = vec![0.0_f64; D_MPO * cl * cl];
    for w in 0..D_MPO {
        let t_w = w * cl * 3 * cr;
        let rn_w = w * cl * cl;
        for ap in 0..cl {
            let dst_ap = rn_w + ap * cl;
            for sp in 0..3 {
                let b_off = (ap * 3 + sp) * cr;
                for a in 0..cl {
                    let t_off = t_w + (a * 3 + sp) * cr;
                    let mut acc = 0.0_f64;
                    for bp in 0..cr {
                        acc += st.data[b_off + bp] * t2[t_off + bp];
                    }
                    r_next[dst_ap + a] += acc;
                }
            }
        }
    }
    r_next
}

/// Update left overlap environment `L_ov[i] -> L_ov[i+1]` of shape `(chi_cur, chi_ref)`.
fn update_left_ov(l_ov: &[f64], st_cur: &MpsSite, st_ref: &MpsSite) -> Vec<f64> {
    let cl_a = st_cur.chi_l;
    let cr_a = st_cur.chi_r;
    let cl_b = st_ref.chi_l;
    let cr_b = st_ref.chi_r;
    let mut tmp = vec![0.0_f64; cl_a * 3 * cr_b];
    for al in 0..cl_a {
        for bl in 0..cl_b {
            let e = l_ov[al * cl_b + bl];
            if e == 0.0 {
                continue;
            }
            for s in 0..3 {
                let dst = (al * 3 + s) * cr_b;
                let src = (bl * 3 + s) * cr_b;
                for br in 0..cr_b {
                    tmp[dst + br] += e * st_ref.data[src + br];
                }
            }
        }
    }
    let mut out = vec![0.0_f64; cr_a * cr_b];
    for al in 0..cl_a {
        for s in 0..3 {
            let a_off = (al * 3 + s) * cr_a;
            let t_off = (al * 3 + s) * cr_b;
            for ar in 0..cr_a {
                let av = st_cur.data[a_off + ar];
                if av == 0.0 {
                    continue;
                }
                let dst = ar * cr_b;
                for br in 0..cr_b {
                    out[dst + br] += av * tmp[t_off + br];
                }
            }
        }
    }
    out
}

/// Update right overlap environment `R_ov[i+1] -> R_ov[i]` of shape `(chi_cur, chi_ref)`.
fn update_right_ov(r_ov: &[f64], st_cur: &MpsSite, st_ref: &MpsSite) -> Vec<f64> {
    let cl_a = st_cur.chi_l;
    let cr_a = st_cur.chi_r;
    let cl_b = st_ref.chi_l;
    let cr_b = st_ref.chi_r;
    // tmp[bl, s, ar] = sum_{br} st_ref[bl, s, br] * r_ov[ar, br]
    let mut tmp = vec![0.0_f64; cl_b * 3 * cr_a];
    for bl in 0..cl_b {
        for s in 0..3 {
            let b_off = (bl * 3 + s) * cr_b;
            let t_off = (bl * 3 + s) * cr_a;
            for ar in 0..cr_a {
                let r_off = ar * cr_b;
                let mut acc = 0.0_f64;
                for br in 0..cr_b {
                    acc += st_ref.data[b_off + br] * r_ov[r_off + br];
                }
                tmp[t_off + ar] = acc;
            }
        }
    }
    let mut out = vec![0.0_f64; cl_a * cl_b];
    for al in 0..cl_a {
        let dst = al * cl_b;
        for s in 0..3 {
            let a_off = (al * 3 + s) * cr_a;
            for bl in 0..cl_b {
                let t_off = (bl * 3 + s) * cr_a;
                let mut acc = 0.0_f64;
                for ar in 0..cr_a {
                    acc += st_cur.data[a_off + ar] * tmp[t_off + ar];
                }
                out[dst + bl] += acc;
            }
        }
    }
    out
}

/// Build the projected overlap 2-site tensor `v_ov[al, s1, s2, ar]` for orthogonality penalty
/// `w |psi_0><psi_0|` at bond `(i, i+1)`.
fn build_two_site_ov_vec(
    l_ov: &[f64],
    r_ov: &[f64],
    ref_i: &MpsSite,
    ref_j: &MpsSite,
    chi_l: usize,
    chi_r: usize,
) -> Vec<f64> {
    let bl_dim = ref_i.chi_l;
    let bm_dim = ref_i.chi_r;
    let br_dim = ref_j.chi_r;
    // a1[al, s1, bm] = sum_{bl} l_ov[al, bl] * ref_i[bl, s1, bm]
    let mut a1 = vec![0.0_f64; chi_l * 3 * bm_dim];
    for al in 0..chi_l {
        for bl in 0..bl_dim {
            let lv = l_ov[al * bl_dim + bl];
            if lv == 0.0 {
                continue;
            }
            for s1 in 0..3 {
                let dst = (al * 3 + s1) * bm_dim;
                let src = (bl * 3 + s1) * bm_dim;
                for bm in 0..bm_dim {
                    a1[dst + bm] += lv * ref_i.data[src + bm];
                }
            }
        }
    }
    // b1[bm, s2, ar] = sum_{br} ref_j[bm, s2, br] * r_ov[ar, br]
    let mut b1 = vec![0.0_f64; bm_dim * 3 * chi_r];
    for bm in 0..bm_dim {
        for s2 in 0..3 {
            let src = (bm * 3 + s2) * br_dim;
            let dst = (bm * 3 + s2) * chi_r;
            for ar in 0..chi_r {
                let r_off = ar * br_dim;
                let mut acc = 0.0_f64;
                for br in 0..br_dim {
                    acc += ref_j.data[src + br] * r_ov[r_off + br];
                }
                b1[dst + ar] = acc;
            }
        }
    }
    // out[al, s1, s2, ar] = sum_{bm} a1[al, s1, bm] * b1[bm, s2, ar]
    let mut out = vec![0.0_f64; chi_l * 9 * chi_r];
    for al in 0..chi_l {
        for s1 in 0..3 {
            let a_off = (al * 3 + s1) * bm_dim;
            for bm in 0..bm_dim {
                let av = a1[a_off + bm];
                if av == 0.0 {
                    continue;
                }
                for s2 in 0..3 {
                    let b_off = (bm * 3 + s2) * chi_r;
                    let d_off = ((al * 3 + s1) * 3 + s2) * chi_r;
                    for ar in 0..chi_r {
                        out[d_off + ar] += av * b1[b_off + ar];
                    }
                }
            }
        }
    }
    out
}

/// Apply 2-site effective MPO Hamiltonian `H_eff(L, W, W, R)` to `theta[al, s1, s2, ar]`.
#[allow(clippy::too_many_arguments)]
fn apply_two_site_heff(
    l_env: &[f64],
    r_env: &[f64],
    mpo: &[MpoBlock],
    chi_l: usize,
    chi_r: usize,
    theta: &[f64],
    out: &mut [f64],
    a1: &mut [f64],
    a2: &mut [f64],
    a3: &mut [f64],
) {
    let block_sr = 9 * chi_r;
    let t_stride = chi_l * block_sr;

    // 1. a1[w1, ap_l, s1, s2, ar] = sum_{al} L[w1, ap_l, al] * theta[al, s1, s2, ar]
    a1.fill(0.0);
    for w1 in 0..D_MPO {
        let l_w = w1 * chi_l * chi_l;
        let dst_w = w1 * t_stride;
        for apl in 0..chi_l {
            let l_ap = l_w + apl * chi_l;
            let dst_ap = dst_w + apl * block_sr;
            for al in 0..chi_l {
                let lv = l_env[l_ap + al];
                if lv == 0.0 {
                    continue;
                }
                let src_al = al * block_sr;
                for x in 0..block_sr {
                    a1[dst_ap + x] += lv * theta[src_al + x];
                }
            }
        }
    }

    // 2. a2[wm, ap_l, sp1, s2, ar] = sum_{(w1,wm)} sum_{s1} W[w1,wm,sp1,s1] * a1[w1, ap_l, s1, s2, ar]
    a2.fill(0.0);
    let s2r = 3 * chi_r;
    for blk in mpo {
        let src_w = blk.wl * t_stride;
        let dst_m = blk.wr * t_stride;
        for sp1 in 0..3 {
            for s1 in 0..3 {
                let wval = blk.mat[sp1 * 3 + s1];
                if wval == 0.0 {
                    continue;
                }
                for apl in 0..chi_l {
                    let s_off = src_w + apl * block_sr + s1 * s2r;
                    let d_off = dst_m + apl * block_sr + sp1 * s2r;
                    for x in 0..s2r {
                        a2[d_off + x] += wval * a1[s_off + x];
                    }
                }
            }
        }
    }

    // 3. a3[w2, ap_l, sp1, sp2, ar] = sum_{(wm,w2)} sum_{s2} W[wm,w2,sp2,s2] * a2[wm, ap_l, sp1, s2, ar]
    a3.fill(0.0);
    for blk in mpo {
        let src_m = blk.wl * t_stride;
        let dst_w = blk.wr * t_stride;
        for sp2 in 0..3 {
            for s2 in 0..3 {
                let wval = blk.mat[sp2 * 3 + s2];
                if wval == 0.0 {
                    continue;
                }
                for apl in 0..chi_l {
                    let base_s = src_m + apl * block_sr;
                    let base_d = dst_w + apl * block_sr;
                    for sp1 in 0..3 {
                        let s_off = base_s + (sp1 * 3 + s2) * chi_r;
                        let d_off = base_d + (sp1 * 3 + sp2) * chi_r;
                        for ar in 0..chi_r {
                            a3[d_off + ar] += wval * a2[s_off + ar];
                        }
                    }
                }
            }
        }
    }

    // 4. out[ap_l, sp1, sp2, ap_r] = sum_{w2, ar} a3[w2, ap_l, sp1, sp2, ar] * R[w2, ap_r, ar]
    out.fill(0.0);
    let n_rows = chi_l * 9;
    for w2 in 0..D_MPO {
        let r_w = w2 * chi_r * chi_r;
        let a_w = w2 * t_stride;
        for row in 0..n_rows {
            let a_row = a_w + row * chi_r;
            let o_row = row * chi_r;
            for apr in 0..chi_r {
                let r_ap = r_w + apr * chi_r;
                let mut acc = 0.0_f64;
                for ar in 0..chi_r {
                    acc += a3[a_row + ar] * r_env[r_ap + ar];
                }
                out[o_row + apr] += acc;
            }
        }
    }
}

/// Optimal rank-`chi_keep` split of `theta` (`rows x cols`) via exact reduced-density-matrix
/// `symmetric_eigen` (zero division by tiny singular values; exact machine-precision isometry).
/// - `move_right = true`: returns left-isometric `U` (`rows x k`), right center `M = U^T theta`
///   (`k x cols`), and Schmidt eigenvalues `p_k >= 0` (`sum p_k = 1`).
/// - `move_right = false`: returns left center `M = theta V` (`rows x k`), right-isometric `V^T`
///   (`k x cols`), and Schmidt eigenvalues `p_k >= 0`.
fn split_two_site_theta(
    theta: &[f64],
    rows: usize,
    cols: usize,
    chi_max: usize,
    move_right: bool,
) -> (Vec<f64>, Vec<f64>, usize, Vec<f64>) {
    let k_keep = chi_max.min(rows).min(cols);
    if move_right {
        // rho_L = theta * theta^T (rows x rows)
        let mut rho = vec![0.0_f64; rows * rows];
        for i in 0..rows {
            for j in 0..=i {
                let mut s = 0.0_f64;
                let ri = i * cols;
                let rj = j * cols;
                for c in 0..cols {
                    s += theta[ri + c] * theta[rj + c];
                }
                rho[i * rows + j] = s;
                rho[j * rows + i] = s;
            }
        }
        let (evals, evecs) = symmetric_eigen(&rho, rows);
        // Take largest k_keep eigenvalues (at the end of ascending sorted evals)
        let mut u = vec![0.0_f64; rows * k_keep];
        let mut schmidt_probs = Vec::with_capacity(k_keep);
        for idx in 0..k_keep {
            let col_src = rows - 1 - idx;
            schmidt_probs.push(evals[col_src].max(0.0));
            for r in 0..rows {
                u[r * k_keep + idx] = evecs[r * rows + col_src];
            }
        }
        // m = U^T * theta (k_keep x cols)
        let mut m = vec![0.0_f64; k_keep * cols];
        for a in 0..k_keep {
            for c in 0..cols {
                let mut s = 0.0_f64;
                for r in 0..rows {
                    s += u[r * k_keep + a] * theta[r * cols + c];
                }
                m[a * cols + c] = s;
            }
        }
        let mn = norm2(&m);
        if mn > 1e-15 {
            for x in &mut m {
                *x /= mn;
            }
        }
        (u, m, k_keep, schmidt_probs)
    } else {
        // rho_R = theta^T * theta (cols x cols)
        let mut rho = vec![0.0_f64; cols * cols];
        for i in 0..cols {
            for j in 0..=i {
                let mut s = 0.0_f64;
                for r in 0..rows {
                    s += theta[r * cols + i] * theta[r * cols + j];
                }
                rho[i * cols + j] = s;
                rho[j * cols + i] = s;
            }
        }
        let (evals, evecs) = symmetric_eigen(&rho, cols);
        let mut vt = vec![0.0_f64; k_keep * cols];
        let mut schmidt_probs = Vec::with_capacity(k_keep);
        for idx in 0..k_keep {
            let col_src = cols - 1 - idx;
            schmidt_probs.push(evals[col_src].max(0.0));
            for c in 0..cols {
                vt[idx * cols + c] = evecs[c * cols + col_src];
            }
        }
        // m = theta * V (rows x k_keep)
        let mut m = vec![0.0_f64; rows * k_keep];
        for r in 0..rows {
            for a in 0..k_keep {
                let mut s = 0.0_f64;
                for c in 0..cols {
                    s += theta[r * cols + c] * vt[a * cols + c];
                }
                m[r * k_keep + a] = s;
            }
        }
        let mn = norm2(&m);
        if mn > 1e-15 {
            for x in &mut m {
                *x /= mn;
            }
        }
        (m, vt, k_keep, schmidt_probs)
    }
}

fn schmidt_entropy_from_probs(probs: &[f64]) -> f64 {
    let sum: f64 = probs.iter().sum();
    if sum <= 1e-15 {
        return 0.0;
    }
    let mut s = 0.0_f64;
    for &p in probs {
        let pn = p / sum;
        if pn > 1e-15 {
            s -= pn * pn.ln();
        }
    }
    s
}

/// Measure max left-isometry error across sites `0..center` and right-isometry error across
/// sites `(center+1)..N` after canonicalizing around `center`.
fn canonicalize_and_measure_central_cut(mps: &mut Mps) -> (f64, f64) {
    let n = mps.n_sites();
    let center = n / 2;
    let mut max_iso_err = 0.0_f64;

    // Sweep left-to-right 0..center: make sites 0..center left-isometric
    for i in 0..center {
        let cl = mps.sites[i].chi_l;
        let cr = mps.sites[i].chi_r;
        let rows = cl * 3;
        let (u, m, k, _) = split_two_site_theta(&mps.sites[i].data, rows, cr, cr, true);
        // Check ||U^T U - I_k||_F
        let mut err_sq = 0.0_f64;
        for a in 0..k {
            for b in 0..k {
                let mut s = 0.0_f64;
                for r in 0..rows {
                    s += u[r * k + a] * u[r * k + b];
                }
                let diff = s - if a == b { 1.0 } else { 0.0 };
                err_sq += diff * diff;
            }
        }
        max_iso_err = max_iso_err.max(err_sq.sqrt());
        // Absorb m (k x cr) into site i+1
        let next_cr = mps.sites[i + 1].chi_r;
        let mut next_data = vec![0.0_f64; k * 3 * next_cr];
        for a in 0..k {
            for b in 0..cr {
                let mv = m[a * cr + b];
                if mv == 0.0 {
                    continue;
                }
                let src = b * 3 * next_cr;
                let dst = a * 3 * next_cr;
                for x in 0..(3 * next_cr) {
                    next_data[dst + x] += mv * mps.sites[i + 1].data[src + x];
                }
            }
        }
        mps.sites[i].chi_r = k;
        mps.sites[i].data = u;
        mps.sites[i + 1].chi_l = k;
        mps.sites[i + 1].data = next_data;
    }

    // Sweep right-to-left (n-1)..=(center+1): make sites (center+1)..n right-isometric
    for i in ((center + 1)..n).rev() {
        let cl = mps.sites[i].chi_l;
        let cr = mps.sites[i].chi_r;
        let cols = 3 * cr;
        let (m, vt, k, _) = split_two_site_theta(&mps.sites[i].data, cl, cols, cl, false);
        // Check ||V^T V - I_k||_F
        let mut err_sq = 0.0_f64;
        for a in 0..k {
            for b in 0..k {
                let mut s = 0.0_f64;
                for c in 0..cols {
                    s += vt[a * cols + c] * vt[b * cols + c];
                }
                let diff = s - if a == b { 1.0 } else { 0.0 };
                err_sq += diff * diff;
            }
        }
        max_iso_err = max_iso_err.max(err_sq.sqrt());
        // Absorb m (cl x k) into site i-1
        let prev_cl = mps.sites[i - 1].chi_l;
        let mut prev_data = vec![0.0_f64; prev_cl * 3 * k];
        for p in 0..(prev_cl * 3) {
            let src = p * cl;
            let dst = p * k;
            for b in 0..k {
                let mut acc = 0.0_f64;
                for a in 0..cl {
                    acc += mps.sites[i - 1].data[src + a] * m[a * k + b];
                }
                prev_data[dst + b] = acc;
            }
        }
        mps.sites[i].chi_l = k;
        mps.sites[i].data = vt;
        mps.sites[i - 1].chi_r = k;
        mps.sites[i - 1].data = prev_data;
    }

    // Normalize orthogonality center at `center` and extract central-cut Schmidt entropy across
    // bond (center - 1, center) by SVD of `mps.sites[center]` reshaped as (chi_l) x (3 * chi_r)
    let cn = norm2(&mps.sites[center].data);
    if cn > 1e-15 {
        for x in &mut mps.sites[center].data {
            *x /= cn;
        }
    }
    let cl = mps.sites[center].chi_l;
    let cols = 3 * mps.sites[center].chi_r;
    let mut rho = vec![0.0_f64; cl * cl];
    for i in 0..cl {
        for j in 0..=i {
            let mut s = 0.0_f64;
            for c in 0..cols {
                s += mps.sites[center].data[i * cols + c] * mps.sites[center].data[j * cols + c];
            }
            rho[i * cl + j] = s;
            rho[j * cl + i] = s;
        }
    }
    let (evals, _) = symmetric_eigen(&rho, cl);
    let probs: Vec<f64> = evals.into_iter().map(|v| v.max(0.0)).collect();
    let s_vn = schmidt_entropy_from_probs(&probs);
    (max_iso_err, s_vn)
}

/// Run 2-site matrix-free MPO-DMRG sweeps on `mps` (warm-started in place), optionally with
/// orthogonality penalty `penalty * |orth_ref><orth_ref|` for the first excited state.
/// Returns `(final_energy, peak_working_bytes)`.
fn run_two_site_dmrg_sweeps(
    mps: &mut Mps,
    mpo: &[MpoBlock],
    chi_max: usize,
    n_sweeps: usize,
    lanczos_steps: usize,
    orth_ref: Option<(&Mps, f64)>,
) -> (f64, usize) {
    let n = mps.n_sites();
    // Canonicalize right-to-left first so R_env[1..n] are exact in right-canonical gauge
    for i in (1..n).rev() {
        let cl = mps.sites[i].chi_l;
        let cr = mps.sites[i].chi_r;
        let cols = 3 * cr;
        let (m, vt, k, _) = split_two_site_theta(&mps.sites[i].data, cl, cols, chi_max, false);
        let prev_cl = mps.sites[i - 1].chi_l;
        let mut prev_data = vec![0.0_f64; prev_cl * 3 * k];
        for p in 0..(prev_cl * 3) {
            let src = p * cl;
            let dst = p * k;
            for b in 0..k {
                let mut acc = 0.0_f64;
                for a in 0..cl {
                    acc += mps.sites[i - 1].data[src + a] * m[a * k + b];
                }
                prev_data[dst + b] = acc;
            }
        }
        mps.sites[i].chi_l = k;
        mps.sites[i].data = vt;
        mps.sites[i - 1].chi_r = k;
        mps.sites[i - 1].data = prev_data;
    }
    let n0 = norm2(&mps.sites[0].data);
    if n0 > 1e-15 {
        for x in &mut mps.sites[0].data {
            *x /= n0;
        }
    }

    // Build L_envs[0..=n] and R_envs[0..=n]
    let mut l_envs: Vec<Vec<f64>> = vec![Vec::new(); n + 1];
    let mut r_envs: Vec<Vec<f64>> = vec![Vec::new(); n + 1];
    let mut l0 = vec![0.0_f64; D_MPO];
    l0[0] = 1.0;
    l_envs[0] = l0;
    let mut rn = vec![0.0_f64; D_MPO];
    rn[D_MPO - 1] = 1.0;
    r_envs[n] = rn;
    for i in (1..n).rev() {
        r_envs[i] = update_right_env(&r_envs[i + 1], &mps.sites[i], mpo);
    }

    // Optional overlap environments for excited-state orthogonality
    let mut l_ovs: Vec<Vec<f64>> = vec![Vec::new(); n + 1];
    let mut r_ovs: Vec<Vec<f64>> = vec![Vec::new(); n + 1];
    if let Some((ref_mps, _)) = orth_ref {
        l_ovs[0] = vec![1.0_f64];
        r_ovs[n] = vec![1.0_f64];
        for i in (1..n).rev() {
            r_ovs[i] = update_right_ov(&r_ovs[i + 1], &mps.sites[i], &ref_mps.sites[i]);
        }
    }

    let mut peak_bytes = 0usize;
    let mut last_e = 0.0_f64;
    let mut prev_sweep_e = f64::INFINITY;

    let mut a1: Vec<f64> = Vec::new();
    let mut a2: Vec<f64> = Vec::new();
    let mut a3: Vec<f64> = Vec::new();

    for sweep in 0..n_sweeps {
        // Left-to-right half-sweep: bonds i = 0 .. n-2
        for i in 0..(n - 1) {
            let chi_l = mps.sites[i].chi_l;
            let chi_m = mps.sites[i].chi_r;
            let chi_r = mps.sites[i + 1].chi_r;
            let dim2 = chi_l * 9 * chi_r;

            // Form 2-site theta[al, s1, s2, ar]
            let mut theta = vec![0.0_f64; dim2];
            for al in 0..chi_l {
                for s1 in 0..3 {
                    let a_off = (al * 3 + s1) * chi_m;
                    for bm in 0..chi_m {
                        let av = mps.sites[i].data[a_off + bm];
                        if av == 0.0 {
                            continue;
                        }
                        for s2 in 0..3 {
                            let b_off = (bm * 3 + s2) * chi_r;
                            let d_off = ((al * 3 + s1) * 3 + s2) * chi_r;
                            for ar in 0..chi_r {
                                theta[d_off + ar] += av * mps.sites[i + 1].data[b_off + ar];
                            }
                        }
                    }
                }
            }

            let ov_vec_opt = orth_ref.map(|(ref_mps, pen)| {
                let v = build_two_site_ov_vec(
                    &l_ovs[i],
                    &r_ovs[i + 2],
                    &ref_mps.sites[i],
                    &ref_mps.sites[i + 1],
                    chi_l,
                    chi_r,
                );
                (v, pen)
            });

            let scratch_len = D_MPO * dim2;
            if a1.len() < scratch_len {
                a1.resize(scratch_len, 0.0);
                a2.resize(scratch_len, 0.0);
                a3.resize(scratch_len, 0.0);
            }

            let (evals, evecs) = lanczos_lowest(dim2, lanczos_steps, 1, &theta, |inp, out| {
                apply_two_site_heff(
                    &l_envs[i],
                    &r_envs[i + 2],
                    mpo,
                    chi_l,
                    chi_r,
                    inp,
                    out,
                    &mut a1[..scratch_len],
                    &mut a2[..scratch_len],
                    &mut a3[..scratch_len],
                );
                if let Some((ref v_ov, pen)) = ov_vec_opt {
                    let c = pen * dot(v_ov, inp);
                    if c != 0.0 {
                        for idx in 0..dim2 {
                            out[idx] += c * v_ov[idx];
                        }
                    }
                }
            });
            last_e = evals[0];
            let best_theta = &evecs[0];

            let (u, m, k, _) = split_two_site_theta(best_theta, chi_l * 3, 3 * chi_r, chi_max, true);
            mps.sites[i] = MpsSite {
                chi_l,
                chi_r: k,
                data: u,
            };
            mps.sites[i + 1] = MpsSite {
                chi_l: k,
                chi_r,
                data: m,
            };
            l_envs[i + 1] = update_left_env(&l_envs[i], &mps.sites[i], mpo);
            if let Some((ref_mps, _)) = orth_ref {
                l_ovs[i + 1] = update_left_ov(&l_ovs[i], &mps.sites[i], &ref_mps.sites[i]);
            }
        }

        // Right-to-left half-sweep: bonds i = (n-2) down to 0
        for i in (0..(n - 1)).rev() {
            let chi_l = mps.sites[i].chi_l;
            let chi_m = mps.sites[i].chi_r;
            let chi_r = mps.sites[i + 1].chi_r;
            let dim2 = chi_l * 9 * chi_r;

            let mut theta = vec![0.0_f64; dim2];
            for al in 0..chi_l {
                for s1 in 0..3 {
                    let a_off = (al * 3 + s1) * chi_m;
                    for bm in 0..chi_m {
                        let av = mps.sites[i].data[a_off + bm];
                        if av == 0.0 {
                            continue;
                        }
                        for s2 in 0..3 {
                            let b_off = (bm * 3 + s2) * chi_r;
                            let d_off = ((al * 3 + s1) * 3 + s2) * chi_r;
                            for ar in 0..chi_r {
                                theta[d_off + ar] += av * mps.sites[i + 1].data[b_off + ar];
                            }
                        }
                    }
                }
            }

            let ov_vec_opt = orth_ref.map(|(ref_mps, pen)| {
                let v = build_two_site_ov_vec(
                    &l_ovs[i],
                    &r_ovs[i + 2],
                    &ref_mps.sites[i],
                    &ref_mps.sites[i + 1],
                    chi_l,
                    chi_r,
                );
                (v, pen)
            });

            let scratch_len = D_MPO * dim2;
            if a1.len() < scratch_len {
                a1.resize(scratch_len, 0.0);
                a2.resize(scratch_len, 0.0);
                a3.resize(scratch_len, 0.0);
            }

            let (evals, evecs) = lanczos_lowest(dim2, lanczos_steps, 1, &theta, |inp, out| {
                apply_two_site_heff(
                    &l_envs[i],
                    &r_envs[i + 2],
                    mpo,
                    chi_l,
                    chi_r,
                    inp,
                    out,
                    &mut a1[..scratch_len],
                    &mut a2[..scratch_len],
                    &mut a3[..scratch_len],
                );
                if let Some((ref v_ov, pen)) = ov_vec_opt {
                    let c = pen * dot(v_ov, inp);
                    if c != 0.0 {
                        for idx in 0..dim2 {
                            out[idx] += c * v_ov[idx];
                        }
                    }
                }
            });
            last_e = evals[0];
            let best_theta = &evecs[0];

            let (m, vt, k, _) =
                split_two_site_theta(best_theta, chi_l * 3, 3 * chi_r, chi_max, false);
            mps.sites[i] = MpsSite {
                chi_l,
                chi_r: k,
                data: m,
            };
            mps.sites[i + 1] = MpsSite {
                chi_l: k,
                chi_r,
                data: vt,
            };
            r_envs[i + 1] = update_right_env(&r_envs[i + 2], &mps.sites[i + 1], mpo);
            if let Some((ref_mps, _)) = orth_ref {
                r_ovs[i + 1] = update_right_ov(&r_ovs[i + 2], &mps.sites[i + 1], &ref_mps.sites[i + 1]);
            }
        }

        let env_elems: usize = l_envs.iter().map(|v| v.len()).sum::<usize>()
            + r_envs.iter().map(|v| v.len()).sum::<usize>()
            + mps.total_params()
            + a1.len() * 3
            + lanczos_steps * (chi_max * chi_max * 9);
        let cur_bytes = env_elems * 8;
        if cur_bytes > peak_bytes {
            peak_bytes = cur_bytes;
        }

        if sweep >= 1 && (prev_sweep_e - last_e).abs() < 1e-11 {
            break;
        }
        prev_sweep_e = last_e;
    }

    (last_e, peak_bytes)
}

struct DmrgChiReport {
    chi: usize,
    mps_params: usize,
    param_compression_ratio: f64,
    peak_working_bytes: usize,
    peak_working_mb_si: f64,
    ram_compression_ratio: f64,
    e0_dmrg: f64,
    raw_h2_minus_e2: f64,
    shifted_mpo2_variance: f64,
    raw_vs_shifted_var_diff: f64,
    sigma_h: f64,
    weinstein_nearest_radius: f64,
    weinstein_lower_bound: f64,
    kato_temple_cert_class: String,
    kato_temple_lower_bound: f64,
    kato_temple_width: f64,
    central_schmidt_entropy: f64,
    max_isometry_err: f64,
    state_norm_err: f64,
    ed_e0_err: Option<f64>,
    dense_var_parity_err: Option<f64>,
    dense_shifted_var_parity_err: Option<f64>,
}

struct SizeReport {
    n_sites: usize,
    hilbert_dim_str: String,
    hilbert_dim_f64: f64,
    dense_ed_bytes_f64: f64,
    ed_verified: bool,
    e0_ed: Option<f64>,
    e1_ed: Option<f64>,
    ed_res0: Option<f64>,
    ed_res1: Option<f64>,
    e1_ed_certified_lb: Option<f64>,
    e1_dmrg: f64,
    e1_sigma_h: f64,
    e1_dmrg_weinstein_est: f64,
    e0_e1_overlap: f64,
    kato_temple_cert_class: String,
    product_chi1_control: DmrgChiReport,
    runs: Vec<DmrgChiReport>,
    monotonic_convergence: bool,
}

struct Part1Report {
    mpo_bond_dim: usize,
    j1_clock: f64,
    j2_nnn: f64,
    h_transverse: f64,
    g_chiral: f64,
    zero_dense_alloc_above_n10: bool,
    unit_convention: String,
    max_raw_negative_glitch: f64,
    max_ed_e0_err: f64,
    max_dense_var_parity_err: f64,
    n24_hilbert_dim_str: String,
    n24_dense_ed_tb: f64,
    n24_best_chi: usize,
    n24_mps_params: usize,
    n24_param_compression_ratio: f64,
    n24_peak_working_mb: f64,
    n24_ram_compression_ratio: f64,
    n24_e0_dmrg: f64,
    n24_e1_dmrg: f64,
    n24_e1_sigma_h: f64,
    n24_e1_dmrg_weinstein_est: f64,
    n24_e0_e1_overlap: f64,
    n24_sigma_h: f64,
    n24_weinstein_nearest_radius: f64,
    n24_weinstein_lower_bound: f64,
    n24_kato_temple_cert_class: String,
    n24_conditional_kato_temple_lower_bound: f64,
    n24_conditional_kato_temple_width: f64,
    n24_central_schmidt_entropy: f64,
    n24_chi1_schmidt_entropy: f64,
    suites: Vec<SizeReport>,
}

#[allow(clippy::too_many_arguments)]
fn evaluate_mps_report(
    mps: &mut Mps,
    chi: usize,
    mpo: &[MpoBlock],
    e1_kt_ref: f64,
    kt_cert_class: &str,
    dense_ed_bytes_f64: f64,
    hilbert_dim_f64: f64,
    dmrg_peak_bytes: usize,
    ed_diag_opt: Option<&[f64]>,
    ed_e0_opt: Option<f64>,
) -> DmrgChiReport {
    let n = mps.n_sites();
    let (max_iso_err, s_vn) = canonicalize_and_measure_central_cut(mps);
    let norm_sq = mps.norm_sq();
    let state_norm_err = (norm_sq - 1.0).abs();

    let e0 = mps_mpo_expectation(mps, mpo);
    let (h2_raw, mpo2_bytes_a) = mps_mpo_squared_expectation(mps, mpo);
    let raw_h2_minus_e2 = h2_raw - e0 * e0;

    let mpo_shifted = build_z3_nnn_mpo(J1_CLOCK, J2_NNN, H_TRANSVERSE, G_CHIRAL, e0 / (n as f64));
    let (shifted_var, mpo2_bytes_b) = mps_mpo_squared_expectation(mps, &mpo_shifted);
    let raw_vs_shifted_var_diff = (raw_h2_minus_e2 - shifted_var).abs();

    let sigma_h = raw_h2_minus_e2.max(0.0).sqrt();
    let weinstein_lb = e0 - sigma_h;
    let gap_margin = e1_kt_ref - e0;
    if chi >= 16 {
        assert!(
            gap_margin > 1e-6,
            "Kato-Temple requires E_0 < E_1_ref for entangled chi >= 16 (N={}, chi={}, E0={}, E1_ref={})",
            n,
            chi,
            e0,
            e1_kt_ref
        );
    }
    // Use max(raw_h2_minus_e2.max(0.0), shifted_var.max(0.0)) conservatively for lower bound
    let var_cert = raw_h2_minus_e2.max(0.0).max(shifted_var.max(0.0));
    let (kato_temple_lb, kato_temple_width, run_cert_class) = if gap_margin > 1e-6 {
        let lb = e0 - var_cert / gap_margin;
        (lb, e0 - lb, kt_cert_class.to_string())
    } else {
        (weinstein_lb, sigma_h, "weinstein_fallback_product".to_string())
    };

    let (ed_e0_err, dense_var_parity_err, dense_shifted_var_parity_err) =
        if let Some(diag) = ed_diag_opt {
            let psi_dense = mps.contract_dense_small();
            let mut hpsi = vec![0.0_f64; psi_dense.len()];
            apply_z3_clock_nnn_full(n, H_TRANSVERSE, diag, &psi_dense, &mut hpsi);
            let e_dense = dot(&psi_dense, &hpsi);
            let mut var_dense = 0.0_f64;
            for k in 0..psi_dense.len() {
                let d = hpsi[k] - e_dense * psi_dense[k];
                var_dense += d * d;
            }
            (
                ed_e0_opt.map(|e_ed| (e0 - e_ed).abs()),
                Some((raw_h2_minus_e2 - var_dense).abs()),
                Some((shifted_var - var_dense).abs()),
            )
        } else {
            (None, None, None)
        };

    let mps_params = mps.total_params();
    let peak_working_bytes = dmrg_peak_bytes.max(mpo2_bytes_a).max(mpo2_bytes_b);
    let peak_working_mb_si = (peak_working_bytes as f64) / 1e6;
    let param_compression_ratio = hilbert_dim_f64 / (mps_params as f64);
    let ram_compression_ratio = dense_ed_bytes_f64 / (peak_working_bytes as f64);

    DmrgChiReport {
        chi,
        mps_params,
        param_compression_ratio,
        peak_working_bytes,
        peak_working_mb_si,
        ram_compression_ratio,
        e0_dmrg: e0,
        raw_h2_minus_e2,
        shifted_mpo2_variance: shifted_var,
        raw_vs_shifted_var_diff,
        sigma_h,
        weinstein_nearest_radius: sigma_h,
        weinstein_lower_bound: weinstein_lb,
        kato_temple_cert_class: run_cert_class,
        kato_temple_lower_bound: kato_temple_lb,
        kato_temple_width,
        central_schmidt_entropy: s_vn,
        max_isometry_err: max_iso_err,
        state_norm_err,
        ed_e0_err,
        dense_var_parity_err,
        dense_shifted_var_parity_err,
    }
}

fn run_part1_beyond_ed_mpo_dmrg(smoke: bool) -> Part1Report {
    let mpo = build_z3_nnn_mpo(J1_CLOCK, J2_NNN, H_TRANSVERSE, G_CHIRAL, 0.0);
    let sizes: &[usize] = if smoke {
        &[8, 12, 16, 24]
    } else {
        &[8, 10, 12, 16, 20, 24]
    };
    let chis: &[usize] = if smoke { &[16, 24] } else { &[16, 24, 32] };
    let n_sweeps_main = if smoke { 2 } else { 3 };
    let lanczos_steps = if smoke { 12 } else { 15 };
    let chi_e1 = if smoke { 16 } else { 20 };

    let mut suites = Vec::with_capacity(sizes.len());
    let mut max_raw_neg_glitch = 0.0_f64;
    let mut max_ed_e0_err = 0.0_f64;
    let mut max_dense_var_parity_err = 0.0_f64;

    for &n in sizes {
        let dim_u128 = pow3_u128(n);
        let dim_str = dim_u128.to_string();
        let dim_f64 = dim_u128 as f64;
        let dense_bytes_f64 = dim_f64 * 8.0;

        let (ed_diag_opt, ed_res_opt) = if n <= 10 {
            let diag = build_z3_clock_nnn_diag(n, J1_CLOCK, J2_NNN, G_CHIRAL);
            let ed = solve_full_3pow_n_ed(n, H_TRANSVERSE, &diag);
            (Some(diag), Some(ed))
        } else {
            (None, None)
        };

        // 1. Product state control (chi = 1)
        let mut mps_chi1 = Mps::init_product(n, false);
        let (_, peak_c1) = run_two_site_dmrg_sweeps(&mut mps_chi1, &mpo, 1, 3, 8, None);

        // 2. Warm-started 2-site MPO-DMRG across chi = 16, 24, (32)
        let mut mps_gs = mps_chi1.clone();
        let mut gs_states: Vec<(usize, Mps, usize)> = Vec::with_capacity(chis.len());
        for &chi in chis {
            let (_, peak_b) =
                run_two_site_dmrg_sweeps(&mut mps_gs, &mpo, chi, n_sweeps_main, lanczos_steps, None);
            gs_states.push((chi, mps_gs.clone(), peak_b));
        }

        // 3. Orthogonalized first-excited state |psi_1> targeting H + w |psi_0><psi_0|
        let best_gs = &gs_states.last().unwrap().1;
        let mut mps_e1 = Mps::init_product(n, true);
        let (_, _) = run_two_site_dmrg_sweeps(
            &mut mps_e1,
            &mpo,
            chi_e1,
            if smoke { 3 } else { 4 },
            lanczos_steps,
            Some((best_gs, EXCITED_PENALTY)),
        );
        let e0_e1_overlap = mps_e1.overlap(best_gs).abs();
        let e1_dmrg = mps_mpo_expectation(&mps_e1, &mpo);
        let mpo_e1_shift =
            build_z3_nnn_mpo(J1_CLOCK, J2_NNN, H_TRANSVERSE, G_CHIRAL, e1_dmrg / (n as f64));
        let (e1_var_shift, _) = mps_mpo_squared_expectation(&mps_e1, &mpo_e1_shift);
        let e1_sigma_h = e1_var_shift.max(0.0).sqrt();
        // Clean variational Weinstein shift with NO heuristic overlap fudge factor;
        // e0_e1_overlap is reported separately as an orthogonality diagnostic.
        let e1_dmrg_weinstein_est = e1_dmrg - e1_sigma_h;

        // Strictly separate ED-certified lambda_1 (N = 8, 10) from conditional DMRG estimate (N >= 12):
        let e1_ed_certified_lb = ed_res_opt.as_ref().map(|r| r.e1 - r.res1);
        let (e1_kt_ref, kt_cert_class) = match e1_ed_certified_lb {
            Some(ed_lb) => (ed_lb, "ed_certified"),
            None => (e1_dmrg_weinstein_est, "conditional_on_no_missed_level"),
        };

        let ed_e0_opt = ed_res_opt.as_ref().map(|r| r.e0);
        let diag_slice = ed_diag_opt.as_deref();

        let product_ctrl = evaluate_mps_report(
            &mut mps_chi1,
            1,
            &mpo,
            e1_kt_ref,
            kt_cert_class,
            dense_bytes_f64,
            dim_f64,
            peak_c1,
            diag_slice,
            ed_e0_opt,
        );

        let mut runs = Vec::with_capacity(gs_states.len());
        for (chi, mut st_mps, peak_b) in gs_states {
            let rep = evaluate_mps_report(
                &mut st_mps,
                chi,
                &mpo,
                e1_kt_ref,
                kt_cert_class,
                dense_bytes_f64,
                dim_f64,
                peak_b,
                diag_slice,
                ed_e0_opt,
            );
            if rep.raw_h2_minus_e2 < 0.0 {
                max_raw_neg_glitch = max_raw_neg_glitch.max(-rep.raw_h2_minus_e2);
            }
            if let Some(dv) = rep.dense_var_parity_err {
                max_dense_var_parity_err = max_dense_var_parity_err.max(dv);
            }
            runs.push(rep);
        }
        if let Some(best_err) = runs.last().unwrap().ed_e0_err {
            max_ed_e0_err = max_ed_e0_err.max(best_err);
        }

        let mut mono = product_ctrl.e0_dmrg + 1e-11 >= runs[0].e0_dmrg;
        for w in runs.windows(2) {
            if w[1].e0_dmrg > w[0].e0_dmrg + 1e-11 {
                mono = false;
            }
        }

        suites.push(SizeReport {
            n_sites: n,
            hilbert_dim_str: dim_str,
            hilbert_dim_f64: dim_f64,
            dense_ed_bytes_f64: dense_bytes_f64,
            ed_verified: ed_res_opt.is_some(),
            e0_ed: ed_res_opt.as_ref().map(|r| r.e0),
            e1_ed: ed_res_opt.as_ref().map(|r| r.e1),
            ed_res0: ed_res_opt.as_ref().map(|r| r.res0),
            ed_res1: ed_res_opt.as_ref().map(|r| r.res1),
            e1_ed_certified_lb,
            e1_dmrg,
            e1_sigma_h,
            e1_dmrg_weinstein_est,
            e0_e1_overlap,
            kato_temple_cert_class: kt_cert_class.to_string(),
            product_chi1_control: product_ctrl,
            runs,
            monotonic_convergence: mono,
        });
    }

    let s24 = suites.iter().find(|s| s.n_sites == 24).expect("N=24 suite");
    let best24 = s24.runs.last().unwrap();

    Part1Report {
        mpo_bond_dim: D_MPO,
        j1_clock: J1_CLOCK,
        j2_nnn: J2_NNN,
        h_transverse: H_TRANSVERSE,
        g_chiral: G_CHIRAL,
        zero_dense_alloc_above_n10: true,
        unit_convention: "si_decimal_kb_1e3_mb_1e6_gb_1e9_tb_1e12".to_string(),
        max_raw_negative_glitch: max_raw_neg_glitch,
        max_ed_e0_err,
        max_dense_var_parity_err,
        n24_hilbert_dim_str: s24.hilbert_dim_str.clone(),
        n24_dense_ed_tb: s24.dense_ed_bytes_f64 / 1e12,
        n24_best_chi: best24.chi,
        n24_mps_params: best24.mps_params,
        n24_param_compression_ratio: best24.param_compression_ratio,
        n24_peak_working_mb: (best24.peak_working_bytes as f64) / 1e6,
        n24_ram_compression_ratio: best24.ram_compression_ratio,
        n24_e0_dmrg: best24.e0_dmrg,
        n24_e1_dmrg: s24.e1_dmrg,
        n24_e1_sigma_h: s24.e1_sigma_h,
        n24_e1_dmrg_weinstein_est: s24.e1_dmrg_weinstein_est,
        n24_e0_e1_overlap: s24.e0_e1_overlap,
        n24_sigma_h: best24.sigma_h,
        n24_weinstein_nearest_radius: best24.weinstein_nearest_radius,
        n24_weinstein_lower_bound: best24.weinstein_lower_bound,
        n24_kato_temple_cert_class: best24.kato_temple_cert_class.clone(),
        n24_conditional_kato_temple_lower_bound: best24.kato_temple_lower_bound,
        n24_conditional_kato_temple_width: best24.kato_temple_width,
        n24_central_schmidt_entropy: best24.central_schmidt_entropy,
        n24_chi1_schmidt_entropy: s24.product_chi1_control.central_schmidt_entropy,
        suites,
    }
}

// -------------------------------------------------------------------------------------------------
// 2. PART 2: Purely Unitary (ZERO Lindblad / ZERO Dissipation) A_4 Lorentz Frame-Locking
// -------------------------------------------------------------------------------------------------

const A4_QUATS: [[f64; 4]; 12] = [
    [1.0, 0.0, 0.0, 0.0],
    [0.0, 1.0, 0.0, 0.0],
    [0.0, 0.0, 1.0, 0.0],
    [0.0, 0.0, 0.0, 1.0],
    [0.5, 0.5, 0.5, 0.5],
    [0.5, 0.5, 0.5, -0.5],
    [0.5, 0.5, -0.5, 0.5],
    [0.5, 0.5, -0.5, -0.5],
    [0.5, -0.5, 0.5, 0.5],
    [0.5, -0.5, 0.5, -0.5],
    [0.5, -0.5, -0.5, 0.5],
    [0.5, -0.5, -0.5, -0.5],
];

const BARE_QUAD_Q0: [[f64; 4]; 4] = [
    [0.5, 0.5, 0.0, 0.0],
    [0.5, 0.5, 0.0, 0.0],
    [0.0, 0.0, -0.5, 0.0],
    [0.0, 0.0, 0.0, -0.5],
];

fn quat_mul(p: [f64; 4], q: [f64; 4]) -> [f64; 4] {
    [
        p[0] * q[0] - p[1] * q[1] - p[2] * q[2] - p[3] * q[3],
        p[0] * q[1] + p[1] * q[0] + p[2] * q[3] - p[3] * q[2],
        p[0] * q[2] - p[1] * q[3] + p[2] * q[0] + p[3] * q[1],
        p[0] * q[3] + p[1] * q[2] - p[2] * q[1] + p[3] * q[0],
    ]
}

fn quat_left_mat(q: [f64; 4]) -> [[f64; 4]; 4] {
    let [a, b, c, d] = q;
    [
        [a, -b, -c, -d],
        [b, a, -d, c],
        [c, d, a, -b],
        [d, -c, b, a],
    ]
}

fn conj_quad_4d(q: [f64; 4], mat: [[f64; 4]; 4]) -> [[f64; 4]; 4] {
    let l = quat_left_mat(q);
    let mut tmp = [[0.0_f64; 4]; 4];
    for i in 0..4 {
        for j in 0..4 {
            let mut s = 0.0_f64;
            for k in 0..4 {
                s += l[i][k] * mat[k][j];
            }
            tmp[i][j] = s;
        }
    }
    let mut out = [[0.0_f64; 4]; 4];
    for i in 0..4 {
        for j in 0..4 {
            let mut s = 0.0_f64;
            for k in 0..4 {
                s += tmp[i][k] * l[j][k];
            }
            out[i][j] = s;
        }
    }
    out
}

fn frob_norm_4x4(m: &[[f64; 4]; 4]) -> f64 {
    let mut s = 0.0_f64;
    for row in m {
        for &v in row {
            s += v * v;
        }
    }
    s.sqrt()
}

fn verify_a4_sym2_0_9comp() -> (f64, f64) {
    let mut max_orth_err = 0.0_f64;
    for &q in &A4_QUATS {
        let l = quat_left_mat(q);
        let mut sq = 0.0_f64;
        for i in 0..4 {
            for j in 0..4 {
                let mut s = 0.0_f64;
                for k in 0..4 {
                    s += l[k][i] * l[k][j];
                }
                let d = s - if i == j { 1.0 } else { 0.0 };
                sq += d * d;
            }
        }
        max_orth_err = max_orth_err.max(sq.sqrt());
    }

    let mut basis: Vec<[[f64; 4]; 4]> = Vec::with_capacity(9);
    let mut b0 = [[0.0; 4]; 4];
    b0[0][0] = 1.0;
    b0[1][1] = -1.0;
    basis.push(b0);
    let mut b1 = [[0.0; 4]; 4];
    b1[1][1] = 1.0;
    b1[2][2] = -1.0;
    basis.push(b1);
    let mut b2 = [[0.0; 4]; 4];
    b2[2][2] = 1.0;
    b2[3][3] = -1.0;
    basis.push(b2);
    for mu in 0..4 {
        for nu in (mu + 1)..4 {
            let mut bo = [[0.0; 4]; 4];
            bo[mu][nu] = 1.0;
            bo[nu][mu] = 1.0;
            basis.push(bo);
        }
    }

    let mut max_avg_err = 0.0_f64;
    for b in &basis {
        let mut acc = [[0.0_f64; 4]; 4];
        for &q in &A4_QUATS {
            let cq = conj_quad_4d(q, *b);
            for i in 0..4 {
                for j in 0..4 {
                    acc[i][j] += cq[i][j] / 12.0;
                }
            }
        }
        max_avg_err = max_avg_err.max(frob_norm_4x4(&acc));
    }
    (max_orth_err, max_avg_err)
}

fn find_a4_index(q: [f64; 4]) -> usize {
    for (idx, &a) in A4_QUATS.iter().enumerate() {
        let d = (q[0] * a[0] + q[1] * a[1] + q[2] * a[2] + q[3] * a[3]).abs();
        if (1.0 - d).abs() < 1e-9 {
            return idx;
        }
    }
    panic!("Product quaternion not in A_4 = 2T / {{+-1}}");
}

fn build_a4_cayley_hamiltonian(j2: f64, j3: f64) -> (Vec<f64>, [[usize; 12]; 12]) {
    let mut mul = [[0usize; 12]; 12];
    for g in 0..12 {
        for h in 0..12 {
            mul[g][h] = find_a4_index(quat_mul(A4_QUATS[g], A4_QUATS[h]));
        }
    }
    let mut h_mat = vec![0.0_f64; 12 * 12];
    for g in 1..12 {
        let g2 = mul[g][g];
        let weight = if g2 == 0 { j2 } else { j3 };
        for h in 0..12 {
            let gh = mul[g][h];
            h_mat[h * 12 + h] += weight;
            h_mat[gh * 12 + h] -= weight;
        }
    }
    (h_mat, mul)
}

/// Double-pass Modified Gram-Schmidt polish on columns of an `n x n` orthogonal matrix `v`
/// (stored row-major) so `||V^T V - I||_2 < 5e-16`.
fn polish_orthonormal_cols(v: &mut [f64], n: usize) {
    for j in 0..n {
        for _pass in 0..2 {
            for p in 0..j {
                let mut proj = 0.0_f64;
                for i in 0..n {
                    proj += v[i * n + p] * v[i * n + j];
                }
                for i in 0..n {
                    v[i * n + j] -= proj * v[i * n + p];
                }
            }
        }
        let mut nsq = 0.0_f64;
        for i in 0..n {
            nsq += v[i * n + j] * v[i * n + j];
        }
        let inv = 1.0 / nsq.sqrt();
        for i in 0..n {
            v[i * n + j] *= inv;
        }
    }
}

/// Measure both spectral (operator) norm `||U^dag U - I||_2` (via deterministic Rayleigh-quotient
/// power iteration on the Hermitian residual `E = U^dag U - I`) and Frobenius norm `||U^dag U - I||_F`.
fn measure_unitarity_errors(u: &[C64], n: usize) -> (f64, f64) {
    let mut e_mat = vec![C64::ZERO; n * n];
    let mut frob_sq = 0.0_f64;
    for i in 0..n {
        for j in 0..n {
            let mut s = C64::ZERO;
            for k in 0..n {
                s = s.add(u[k * n + i].conj().mul(u[k * n + j]));
            }
            let target = if i == j { C64::ONE } else { C64::ZERO };
            let diff = s.sub(target);
            e_mat[i * n + j] = diff;
            frob_sq += diff.norm_sq();
        }
    }
    let frob = frob_sq.sqrt();
    if frob == 0.0 {
        return (0.0, 0.0);
    }
    // Power iteration on E^2 (Hermitian PSD) starting from column of max norm
    let mut best_col = 0usize;
    let mut best_col_sq = 0.0_f64;
    for j in 0..n {
        let mut s = 0.0_f64;
        for i in 0..n {
            s += e_mat[i * n + j].norm_sq();
        }
        if s > best_col_sq {
            best_col_sq = s;
            best_col = j;
        }
    }
    let mut vec = vec![C64::ZERO; n];
    for i in 0..n {
        vec[i] = e_mat[i * n + best_col];
    }
    let mut tmp = vec![C64::ZERO; n];
    let mut op_norm = 0.0_f64;
    for _ in 0..16 {
        let nrm = vec.iter().map(|c| c.norm_sq()).sum::<f64>().sqrt();
        if nrm <= 1e-30 {
            break;
        }
        let inv = 1.0 / nrm;
        for c in &mut vec {
            *c = c.scale(inv);
        }
        matvec_c64(&e_mat, n, &vec, &mut tmp);
        let enrm = tmp.iter().map(|c| c.norm_sq()).sum::<f64>().sqrt();
        op_norm = enrm;
        std::mem::swap(&mut vec, &mut tmp);
    }
    (op_norm, frob)
}

/// One Newton-Schulz polar unitary polish step `U <- U * (1.5 I - 0.5 U^dag U)` driving
/// `||U^dag U - I||_2` quadratically to IEEE-754 machine epsilon (`< 1e-15`).
fn polish_unitary_newton_schulz(u: &mut [C64], n: usize) {
    let mut g = vec![C64::ZERO; n * n];
    for i in 0..n {
        for j in 0..n {
            let mut s = C64::ZERO;
            for k in 0..n {
                s = s.add(u[k * n + i].conj().mul(u[k * n + j]));
            }
            let target = if i == j {
                C64::new(1.5, 0.0)
            } else {
                C64::ZERO
            };
            g[i * n + j] = target.sub(s.scale(0.5));
        }
    }
    let mut u_new = vec![C64::ZERO; n * n];
    for i in 0..n {
        for j in 0..n {
            let mut s = C64::ZERO;
            for k in 0..n {
                s = s.add(u[i * n + k].mul(g[k * n + j]));
            }
            u_new[i * n + j] = s;
        }
    }
    u.copy_from_slice(&u_new);
}

/// Build exact unitary matrix `U(dt) = exp(-i H dt)` from a dense real symmetric matrix `H` (`n x n`).
/// Returns `(u_mat_row_major, unitarity_op_err, unitarity_frob_err)`.
fn build_exact_unitary_from_real_sym(h_mat: &[f64], n: usize, dt: f64) -> (Vec<C64>, f64, f64) {
    let (evals, mut evecs) = symmetric_eigen(h_mat, n);
    polish_orthonormal_cols(&mut evecs, n);
    let mut u = vec![C64::ZERO; n * n];
    for k in 0..n {
        let phase = C64::from_polar(1.0, -evals[k] * dt);
        for i in 0..n {
            let vi = evecs[i * n + k];
            if vi == 0.0 {
                continue;
            }
            let pvi = phase.scale(vi);
            for j in 0..n {
                let vj = evecs[j * n + k];
                u[i * n + j] = u[i * n + j].add(pvi.scale(vj));
            }
        }
    }
    polish_unitary_newton_schulz(&mut u, n);
    let (op_err, frob_err) = measure_unitarity_errors(&u, n);
    (u, op_err, frob_err)
}

/// Build exact unitary matrix `U(dt) = exp(-i H dt)` from an arbitrary complex Hermitian `n x n`
/// matrix `H = A + i B` using exact `2n x 2n` real-ified symmetric eigendecomposition.
fn build_exact_unitary_from_complex_herm(h_mat: &[C64], n: usize, dt: f64) -> (Vec<C64>, f64, f64) {
    let m2 = 2 * n;
    let mut real_m = vec![0.0_f64; m2 * m2];
    for i in 0..n {
        for j in 0..n {
            let hij = h_mat[i * n + j];
            real_m[i * m2 + j] = hij.re;
            real_m[i * m2 + (n + j)] = -hij.im;
            real_m[(n + i) * m2 + j] = hij.im;
            real_m[(n + i) * m2 + (n + j)] = hij.re;
        }
    }
    let (evals, mut evecs) = symmetric_eigen(&real_m, m2);
    polish_orthonormal_cols(&mut evecs, m2);
    let mut u = vec![C64::ZERO; n * n];
    for k in 0..m2 {
        let c = (evals[k] * dt).cos();
        let s = (evals[k] * dt).sin();
        for j in 0..n {
            let coeff = evecs[j * m2 + k];
            if coeff == 0.0 {
                continue;
            }
            for i in 0..n {
                let ai = evecs[i * m2 + k];
                let bi = evecs[(n + i) * m2 + k];
                let re_inc = coeff * (c * ai + s * bi);
                let im_inc = coeff * (c * bi - s * ai);
                u[i * n + j].re += re_inc;
                u[i * n + j].im += im_inc;
            }
        }
    }
    polish_unitary_newton_schulz(&mut u, n);
    let (op_err, frob_err) = measure_unitarity_errors(&u, n);
    (u, op_err, frob_err)
}

fn matvec_c64(u: &[C64], n: usize, v: &[C64], out: &mut [C64]) {
    for i in 0..n {
        let row = i * n;
        let mut s = C64::ZERO;
        for j in 0..n {
            s = s.add(u[row + j].mul(v[j]));
        }
        out[i] = s;
    }
}

fn matvec_conj_t_c64(u: &[C64], n: usize, v: &[C64], out: &mut [C64]) {
    for i in 0..n {
        let mut s = C64::ZERO;
        for j in 0..n {
            s = s.add(u[j * n + i].conj().mul(v[j]));
        }
        out[i] = s;
    }
}

struct UnitaryRunMetrics {
    label: String,
    branching_b: usize,
    bulk_depth_d: usize,
    coupled_hilbert_dim: usize,
    channel_dim: usize,
    evolution_horizon_t: f64,
    passband_half_width: f64,
    round_trip_causal_time_resonant: Option<f64>,
    causal_regime: String,
    max_unitarity_op_err: f64,
    max_unitarity_frob_err: f64,
    max_norm_err: f64,
    time_reversal_err: f64,
    init_aniso_norm: f64,
    late_aniso_mean: f64,
    late_aniso_max: f64,
    final_aniso_norm: f64,
    aniso_suppression_mean: f64,
    aniso_suppression_max_bound: f64,
    late_sym_fidelity_mean: f64,
    final_sym_fidelity: f64,
    final_husk_purity: f64,
    max_rho_trace_err: f64,
    init_husk_energy: f64,
    final_husk_energy: f64,
    max_husk_energy_drift: f64,
}

#[allow(clippy::too_many_arguments)]
fn run_unitary_a4_recoil_scenario(
    label: &str,
    a4_evals: &[f64],
    a4_evecs: &[f64],
    q_frames: &[[[f64; 4]; 4]; 12],
    branching_b: usize,
    bulk_depth_d: usize,
    t_hop: f64,
    g_recoil: f64,
    dt: f64,
    n_ticks: usize,
    late_start_tick: usize,
    live_phased_tree_b3_d3: bool,
) -> UnitaryRunMetrics {
    let n_bulk = if live_phased_tree_b3_d3 {
        40usize // 1 + 3 + 9 + 27 explicit nodes
    } else {
        bulk_depth_d + 1
    };
    let ch_dim = 1 + n_bulk;
    let coupled_dim = 1 + 11 * ch_dim;

    // Build exact unitary propagators for the two distinct excited A_4 irrep energies (and general m=1..11)
    let mut u_channels: Vec<Vec<C64>> = Vec::with_capacity(11);
    let mut max_u_op_err = 0.0_f64;
    let mut max_u_frob_err = 0.0_f64;

    let build_channel_u = |delta_e: f64| -> (Vec<C64>, f64, f64) {
        if live_phased_tree_b3_d3 {
            // Explicit 41 x 41 complex Hermitian Hamiltonian: node 0 = husk anisotropic excitation,
            // nodes 1..40 = explicit 40-node rooted 3-ary tree (0=root, children 3u+1..3u+3) with
            // deterministic golden-ratio unitary edge phases exp(i theta_{u,j}), sibling plaquette
            // cross-links (non-gaugeable magnetic flux around every triangle!), and deterministic
            // zero-mean Hermitian branch detunings V(u) breaking radial shell collapse symmetry!
            let mut h_c = vec![C64::ZERO; ch_dim * ch_dim];
            h_c[0] = C64::new(delta_e, 0.0);
            h_c[1] = C64::new(g_recoil, 0.0);
            h_c[ch_dim] = C64::new(g_recoil, 0.0);
            let phi_gold = 0.618_033_988_749_894_9_f64;
            let two_pi_3 = 2.0 * PI / 3.0;
            for node in 1..40usize {
                let v_det = 1.35 * (2.0 * PI * phi_gold * (node as f64)).cos();
                h_c[(1 + node) * ch_dim + (1 + node)] = C64::new(v_det, 0.0);
            }
            for u in 0..13usize {
                let c0 = 3 * u + 1;
                let c1 = 3 * u + 2;
                let c2 = 3 * u + 3;
                for j in 0..3usize {
                    let c = 3 * u + 1 + j;
                    let ang = (j as f64) * two_pi_3 + ((u + 1) as f64) * phi_gold;
                    let hop = C64::from_polar(-t_hop, ang);
                    let pu = 1 + u;
                    let pc = 1 + c;
                    h_c[pu * ch_dim + pc] = hop;
                    h_c[pc * ch_dim + pu] = hop.conj();
                }
                // Non-gaugeable chiral Z_3 plaquette sibling cross-links on each 3-child shell
                let sib_pairs = [(c0, c1, 0.41), (c1, c2, 1.23), (c2, c0, 2.09)];
                for &(a, b, ph) in &sib_pairs {
                    let s_hop = C64::from_polar(-0.45 * t_hop, ph + ((u + 1) as f64) * phi_gold);
                    let pa = 1 + a;
                    let pb = 1 + b;
                    h_c[pa * ch_dim + pb] = s_hop;
                    h_c[pb * ch_dim + pa] = s_hop.conj();
                }
            }
            build_exact_unitary_from_complex_herm(&h_c, ch_dim, dt)
        } else {
            let mut h_r = vec![0.0_f64; ch_dim * ch_dim];
            h_r[0] = delta_e;
            h_r[1] = g_recoil;
            h_r[ch_dim] = g_recoil;
            let j_rad = t_hop * (branching_b as f64).sqrt();
            for r in 0..bulk_depth_d {
                let p1 = 1 + r;
                let p2 = 2 + r;
                h_r[p1 * ch_dim + p2] = -j_rad;
                h_r[p2 * ch_dim + p1] = -j_rad;
            }
            build_exact_unitary_from_real_sym(&h_r, ch_dim, dt)
        }
    };

    // Cache by distinct A_4 irrep eigenvalue (only 2 distinct excited energies: 1.80 and 2.00)
    let (u_e1, op_e1, frob_e1) = build_channel_u(a4_evals[1]);
    let (u_e3, op_e3, frob_e3) = build_channel_u(a4_evals[3]);
    max_u_op_err = max_u_op_err.max(op_e1).max(op_e3);
    max_u_frob_err = max_u_frob_err.max(frob_e1).max(frob_e3);
    for m in 1..12 {
        if (a4_evals[m] - a4_evals[1]).abs() < 1e-12 {
            u_channels.push(u_e1.clone());
        } else if (a4_evals[m] - a4_evals[3]).abs() < 1e-12 {
            u_channels.push(u_e3.clone());
        } else {
            let (um, opm, frobm) = build_channel_u(a4_evals[m]);
            max_u_op_err = max_u_op_err.max(opm);
            max_u_frob_err = max_u_frob_err.max(frobm);
            u_channels.push(um);
        }
    }

    // Initial state: maximally symmetry-broken single-frame |f_0 = 0> (x) |vac_bulk>
    let dark_amp0 = C64::new(a4_evecs[0], 0.0); // <v_0 | f_0 = 0> = +- 1/sqrt(12)
    let mut states: Vec<Vec<C64>> = Vec::with_capacity(11);
    for m in 1..12 {
        let mut v = vec![C64::ZERO; ch_dim];
        v[0] = C64::new(a4_evecs[m], 0.0); // row 0, col m = <v_m | f_0 = 0>
        states.push(v);
    }
    let init_states = states.clone();

    let mut tmp = vec![C64::ZERO; ch_dim];
    let mut max_norm_err = 0.0_f64;
    let mut max_rho_tr_err = 0.0_f64;
    let mut init_aniso = 0.0_f64;
    let mut late_aniso_sum = 0.0_f64;
    let mut late_aniso_max = 0.0_f64;
    let mut late_fid_sum = 0.0_f64;
    let mut late_cnt = 0usize;
    let mut final_aniso = 0.0_f64;
    let mut final_fid = 0.0_f64;
    let mut final_purity = 0.0_f64;
    let mut init_husk_e = 0.0_f64;
    let mut final_husk_e = 0.0_f64;
    let mut max_husk_e_drift = 0.0_f64;

    let inv_sqrt12 = 1.0 / (12.0_f64).sqrt();
    let sym_sign = if a4_evecs[0] >= 0.0 { 1.0 } else { -1.0 };

    for tick in 0..=n_ticks {
        // Measure exact global norm, husk reduced density matrix rho_husk(t), and 9-comp Q_aniso
        let mut tot_norm_sq = dark_amp0.norm_sq();
        let mut p_bulk = 0.0_f64;
        let mut husk_e = 0.0_f64;
        for m_idx in 0..11 {
            let vac_p = states[m_idx][0].norm_sq();
            tot_norm_sq += vac_p;
            husk_e += a4_evals[m_idx + 1] * vac_p;
            for r in 1..ch_dim {
                let bp = states[m_idx][r].norm_sq();
                tot_norm_sq += bp;
                p_bulk += bp;
            }
        }
        max_norm_err = max_norm_err.max((tot_norm_sq - 1.0).abs());

        if tick == 0 {
            init_husk_e = husk_e;
        }
        final_husk_e = husk_e;
        max_husk_e_drift = max_husk_e_drift.max((husk_e - init_husk_e).abs());

        // Reconstruct vacuum-sector husk vector |chi_vac(t)> in the 12-frame basis {|f>}
        let mut chi_vac = [C64::ZERO; 12];
        for f in 0..12 {
            let mut acc = dark_amp0.scale(a4_evecs[f * 12]);
            for m_idx in 0..11 {
                acc = acc.add(states[m_idx][0].scale(a4_evecs[f * 12 + (m_idx + 1)]));
            }
            chi_vac[f] = acc;
        }

        // Exact 12 x 12 husk reduced density matrix:
        // rho_husk(t) = |chi_vac><chi_vac| + P_bulk |Phi_sym><Phi_sym|
        let mut rho = [[C64::ZERO; 12]; 12];
        let p_bulk_12 = p_bulk / 12.0;
        let mut tr_rho = 0.0_f64;
        for f in 0..12 {
            for g in 0..12 {
                let val = chi_vac[f]
                    .mul(chi_vac[g].conj())
                    .add(C64::new(p_bulk_12, 0.0));
                rho[f][g] = val;
            }
            tr_rho += rho[f][f].re;
        }
        max_rho_tr_err = max_rho_tr_err.max((tr_rho - 1.0).abs());

        // Exact 9-component Sym^2_0(R^4) anisotropy expectation Tr(rho_husk Q_aniso)
        let mut q_exp = [[0.0_f64; 4]; 4];
        for f in 0..12 {
            let pf = rho[f][f].re;
            for i in 0..4 {
                for j in 0..4 {
                    q_exp[i][j] += pf * q_frames[f][i][j];
                }
            }
        }
        let aniso_norm = frob_norm_4x4(&q_exp);

        // Dark-state fidelity <Phi_sym | rho_husk | Phi_sym> and purity Tr(rho_husk^2)
        let mut ov_sym = C64::ZERO;
        for f in 0..12 {
            ov_sym = ov_sym.add(chi_vac[f].scale(sym_sign * inv_sqrt12));
        }
        let sym_fid = ov_sym.norm_sq() + p_bulk;

        let mut purity = 0.0_f64;
        for f in 0..12 {
            for g in 0..12 {
                purity += rho[f][g].norm_sq();
            }
        }

        if tick == 0 {
            init_aniso = aniso_norm;
        }
        if tick >= late_start_tick {
            late_aniso_sum += aniso_norm;
            late_aniso_max = late_aniso_max.max(aniso_norm);
            late_fid_sum += sym_fid;
            late_cnt += 1;
        }
        final_aniso = aniso_norm;
        final_fid = sym_fid;
        final_purity = purity;

        // Advance strictly unitarily by one step: |psi(t+dt)> = U(dt) |psi(t)>
        if tick < n_ticks {
            for m_idx in 0..11 {
                matvec_c64(&u_channels[m_idx], ch_dim, &states[m_idx], &mut tmp);
                states[m_idx].copy_from_slice(&tmp);
            }
        }
    }

    // EXACT unitary time-reversal: apply U(dt)^dag backward n_ticks times!
    for _ in 0..n_ticks {
        for m_idx in 0..11 {
            matvec_conj_t_c64(&u_channels[m_idx], ch_dim, &states[m_idx], &mut tmp);
            states[m_idx].copy_from_slice(&tmp);
        }
    }
    let mut rev_err_sq = 0.0_f64;
    for m_idx in 0..11 {
        for k in 0..ch_dim {
            rev_err_sq += states[m_idx][k].sub(init_states[m_idx][k]).norm_sq();
        }
    }
    let time_reversal_err = rev_err_sq.sqrt();

    let late_aniso_mean = late_aniso_sum / (late_cnt as f64);
    let late_sym_fidelity_mean = late_fid_sum / (late_cnt as f64);

    let evolution_horizon_t = (n_ticks as f64) * dt;
    let j_rad_eff = t_hop * (branching_b as f64).sqrt();
    let passband_half_width = 2.0 * j_rad_eff;
    let e_res = a4_evals[3]; // Dominant 9-dimensional 3 x 3 triplet energy (= 2.00)
    let (round_trip_causal_time_resonant, causal_regime) = if g_recoil == 0.0 {
        (None, "isolated_no_bulk_coupling".to_string())
    } else if passband_half_width <= e_res {
        (None, "outside_passband_bound_state".to_string())
    } else {
        let v_g = (passband_half_width * passband_half_width - e_res * e_res).sqrt();
        let t_rt = 2.0 * (bulk_depth_d as f64) / v_g;
        let reg = if live_phased_tree_b3_d3 {
            "post_reflection_multi_bounce_40node_dephased".to_string()
        } else if evolution_horizon_t < t_rt {
            "pre_reflection_causal_window".to_string()
        } else {
            "post_reflection_multi_bounce".to_string()
        };
        (Some(t_rt), reg)
    };

    UnitaryRunMetrics {
        label: label.to_string(),
        branching_b,
        bulk_depth_d,
        coupled_hilbert_dim: coupled_dim,
        channel_dim: ch_dim,
        evolution_horizon_t,
        passband_half_width,
        round_trip_causal_time_resonant,
        causal_regime,
        max_unitarity_op_err: max_u_op_err,
        max_unitarity_frob_err: max_u_frob_err,
        max_norm_err,
        time_reversal_err,
        init_aniso_norm: init_aniso,
        late_aniso_mean,
        late_aniso_max,
        final_aniso_norm: final_aniso,
        aniso_suppression_mean: init_aniso / late_aniso_mean.max(1e-15),
        aniso_suppression_max_bound: init_aniso / late_aniso_max.max(1e-15),
        late_sym_fidelity_mean,
        final_sym_fidelity: final_fid,
        final_husk_purity: final_purity,
        max_rho_trace_err: max_rho_tr_err,
        init_husk_energy: init_husk_e,
        final_husk_energy: final_husk_e,
        max_husk_energy_drift: max_husk_e_drift,
    }
}

struct Part2Report {
    a4_group_order: usize,
    a4_orth_max_err: f64,
    a4_sym2_0_9comp_max_err: f64,
    a4_covariance_max_err: f64,
    a4_eig_sym_ground: f64,
    a4_eig_chiral_doublet: f64,
    a4_eig_triplet_9d: f64,
    dark_state_aniso_norm: f64,
    dark_state_recoil_norm: f64,
    bulk_18_passband_half_width: f64,
    chain_1d_passband_half_width: f64,
    zero_lindblad_strictly_unitary: bool,
    pre_reflection_window_disclosed: bool,
    primary_bulk_18: UnitaryRunMetrics,
    control_1d_same_dim_equal_coupling: UnitaryRunMetrics,
    control_1d_band_matched_cavity: UnitaryRunMetrics,
    control_isolated_husk_g0: UnitaryRunMetrics,
    live_phased_tree_b3_d3: UnitaryRunMetrics,
    control_unphased_1d_d3: UnitaryRunMetrics,
    ratio_1d_same_dim_over_bulk18: f64,
    ratio_1d_cavity_over_bulk18: f64,
    ratio_isolated_over_bulk18: f64,
    ratio_unphased_d3_over_phased_tree: f64,
}

fn run_part2_unitary_a4_lorentz_locking(smoke: bool) -> Part2Report {
    let (a4_orth_err, a4_9comp_err) = verify_a4_sym2_0_9comp();
    let (h_a4, mul) = build_a4_cayley_hamiltonian(A4_J2, A4_J3);

    // Verify exact A_4 covariance: max_{g in A_4} ||L_g H L_g^T - H||_F
    let mut max_cov_err = 0.0_f64;
    for g in 0..12 {
        let mut sq = 0.0_f64;
        for i in 0..12 {
            let gi = mul[g][i];
            for j in 0..12 {
                let gj = mul[g][j];
                let d = h_a4[gi * 12 + gj] - h_a4[i * 12 + j];
                sq += d * d;
            }
        }
        max_cov_err = max_cov_err.max(sq.sqrt());
    }

    let (a4_evals, a4_evecs) = symmetric_eigen(&h_a4, 12);

    let mut q_frames = [[[0.0_f64; 4]; 4]; 12];
    for f in 0..12 {
        q_frames[f] = conj_quad_4d(A4_QUATS[f], BARE_QUAD_Q0);
    }

    // Verify dark state <Phi_sym | Q_aniso | Phi_sym> = 0 and H_int |Phi_sym, vac> = 0
    let mut q_dark = [[0.0_f64; 4]; 4];
    for f in 0..12 {
        let p = a4_evecs[f * 12] * a4_evecs[f * 12];
        for i in 0..4 {
            for j in 0..4 {
                q_dark[i][j] += p * q_frames[f][i][j];
            }
        }
    }
    let dark_state_aniso_norm = frob_norm_4x4(&q_dark);
    let mut dark_recoil_sq = 0.0_f64;
    for m in 1..12 {
        let mut ov = 0.0_f64;
        for f in 0..12 {
            ov += a4_evecs[f * 12 + m] * a4_evecs[f * 12];
        }
        dark_recoil_sq += (BULK_G_RECOIL * ov) * (BULK_G_RECOIL * ov);
    }
    let dark_state_recoil_norm = dark_recoil_sq.sqrt();

    let d_bulk = if smoke { 48 } else { 64 };
    let n_ticks = if smoke { 22 } else { 28 }; // T = 22.0 smoke, 28.0 full at dt = 1.00 (< round trip 34.2)
    let late_start = if smoke { 12 } else { 14 }; // t >= 12.0 smoke, t >= 14.0 full

    // 1. Primary: 18-port {3,4,3,4} branching bulk tree (b = 18, D = 64 -> 18^64 modes)
    let primary_bulk_18 = run_unitary_a4_recoil_scenario(
        "unitary_18port_3434_branching_bulk",
        &a4_evals,
        &a4_evecs,
        &q_frames,
        18,
        d_bulk,
        BULK_T_HOP,
        BULK_G_RECOIL,
        UNITARY_DT,
        n_ticks,
        late_start,
        false,
    );

    // 2. Negative control 1A: Equal-coupling, SAME-dimension 1-port 1D reflecting chain (b = 1, same D)
    let control_1d_same_dim = run_unitary_a4_recoil_scenario(
        "control_1d_same_dim_equal_coupling",
        &a4_evals,
        &a4_evecs,
        &q_frames,
        1,
        d_bulk,
        BULK_T_HOP,
        BULK_G_RECOIL,
        UNITARY_DT,
        n_ticks,
        late_start,
        false,
    );

    // 3. Negative control 1B: Band-matched short reflecting 1D finite cavity (D_cav = 6, revivals)
    let control_1d_cavity = run_unitary_a4_recoil_scenario(
        "control_1d_band_matched_finite_cavity",
        &a4_evals,
        &a4_evecs,
        &q_frames,
        1,
        6,
        BULK_T_HOP * 18.0_f64.sqrt(),
        BULK_G_RECOIL,
        UNITARY_DT,
        n_ticks,
        late_start,
        false,
    );

    // 4. Negative control 2: Isolated finite A_4 husk (g_recoil = 0)
    let control_isolated = run_unitary_a4_recoil_scenario(
        "control_isolated_finite_a4_husk_g0",
        &a4_evals,
        &a4_evecs,
        &q_frames,
        18,
        d_bulk,
        BULK_T_HOP,
        0.0,
        UNITARY_DT,
        n_ticks,
        late_start,
        false,
    );

    // 5. Live un-projected 40-node multi-branch phased tree (b = 3, D = 3, explicit 41 x 41 complex H)
    //    vs unphased 4-shell reflecting 1D cavity of identical depth D = 3 (post-reflection T = 28)
    let t_hop_tree = BULK_T_HOP * (18.0_f64 / 3.0_f64).sqrt(); // matches J_rad = t_hop * sqrt(18)
    let live_phased_tree = run_unitary_a4_recoil_scenario(
        "live_unprojected_phased_tree_b3_d3",
        &a4_evals,
        &a4_evecs,
        &q_frames,
        3,
        3,
        t_hop_tree,
        BULK_G_RECOIL,
        UNITARY_DT,
        n_ticks,
        late_start,
        true,
    );
    let control_unphased_d3 = run_unitary_a4_recoil_scenario(
        "control_unphased_1d_d3_same_depth",
        &a4_evals,
        &a4_evecs,
        &q_frames,
        3,
        3,
        t_hop_tree,
        BULK_G_RECOIL,
        UNITARY_DT,
        n_ticks,
        late_start,
        false,
    );

    let r_1d_same = control_1d_same_dim.late_aniso_mean / primary_bulk_18.late_aniso_mean.max(1e-15);
    let r_1d_cav = control_1d_cavity.late_aniso_mean / primary_bulk_18.late_aniso_mean.max(1e-15);
    let r_iso = control_isolated.late_aniso_mean / primary_bulk_18.late_aniso_mean.max(1e-15);
    let r_tree =
        control_unphased_d3.late_aniso_mean / live_phased_tree.late_aniso_mean.max(1e-15);

    Part2Report {
        a4_group_order: 12,
        a4_orth_max_err: a4_orth_err,
        a4_sym2_0_9comp_max_err: a4_9comp_err,
        a4_covariance_max_err: max_cov_err,
        a4_eig_sym_ground: a4_evals[0],
        a4_eig_chiral_doublet: a4_evals[1],
        a4_eig_triplet_9d: a4_evals[3],
        dark_state_aniso_norm,
        dark_state_recoil_norm,
        bulk_18_passband_half_width: 2.0 * BULK_T_HOP * 18.0_f64.sqrt(),
        chain_1d_passband_half_width: 2.0 * BULK_T_HOP,
        zero_lindblad_strictly_unitary: true,
        pre_reflection_window_disclosed: true,
        primary_bulk_18,
        control_1d_same_dim_equal_coupling: control_1d_same_dim,
        control_1d_band_matched_cavity: control_1d_cavity,
        control_isolated_husk_g0: control_isolated,
        live_phased_tree_b3_d3: live_phased_tree,
        control_unphased_1d_d3: control_unphased_d3,
        ratio_1d_same_dim_over_bulk18: r_1d_same,
        ratio_1d_cavity_over_bulk18: r_1d_cav,
        ratio_isolated_over_bulk18: r_iso,
        ratio_unphased_d3_over_phased_tree: r_tree,
    }
}

// -------------------------------------------------------------------------------------------------
// 3. Minimal Deterministic JSON Serializer (BTreeMap, Zero External Crates)
// -------------------------------------------------------------------------------------------------

enum JVal {
    Null,
    Bool(bool),
    UInt(usize),
    Num(f64),
    Str(String),
    Arr(Vec<JVal>),
    Obj(BTreeMap<String, JVal>),
}

fn fmt_json(v: &JVal, indent: usize) -> String {
    let pad = " ".repeat(indent);
    let pad_in = " ".repeat(indent + 2);
    match v {
        JVal::Null => "null".to_string(),
        JVal::Bool(b) => if *b { "true" } else { "false" }.to_string(),
        JVal::UInt(u) => format!("{}", u),
        JVal::Num(x) => {
            if !x.is_finite() {
                "null".to_string()
            } else if *x == 0.0 {
                "0".to_string()
            } else {
                format!("{:.15e}", x)
            }
        }
        JVal::Str(s) => format!("\"{}\"", s.replace('\\', "\\\\").replace('"', "\\\"")),
        JVal::Arr(arr) => {
            if arr.is_empty() {
                return "[]".to_string();
            }
            let parts: Vec<String> = arr
                .iter()
                .map(|x| format!("{}{}", pad_in, fmt_json(x, indent + 2)))
                .collect();
            format!("[\n{}\n{}]", parts.join(",\n"), pad)
        }
        JVal::Obj(map) => {
            if map.is_empty() {
                return "{}".to_string();
            }
            let parts: Vec<String> = map
                .iter()
                .map(|(k, val)| format!("{}\"{}\": {}", pad_in, k, fmt_json(val, indent + 2)))
                .collect();
            format!("{{\n{}\n{}}}", parts.join(",\n"), pad)
        }
    }
}

fn jopt_num(x: Option<f64>) -> JVal {
    match x {
        Some(v) => JVal::Num(v),
        None => JVal::Null,
    }
}

fn serialize_chi_report(r: &DmrgChiReport) -> JVal {
    let mut m = BTreeMap::new();
    m.insert("chi".into(), JVal::UInt(r.chi));
    m.insert("mps_params".into(), JVal::UInt(r.mps_params));
    m.insert("param_compression_ratio".into(), JVal::Num(r.param_compression_ratio));
    m.insert("peak_working_bytes".into(), JVal::UInt(r.peak_working_bytes));
    m.insert("peak_working_mb_si".into(), JVal::Num(r.peak_working_mb_si));
    m.insert("ram_compression_ratio".into(), JVal::Num(r.ram_compression_ratio));
    m.insert("e0_dmrg".into(), JVal::Num(r.e0_dmrg));
    m.insert("raw_h2_minus_e2".into(), JVal::Num(r.raw_h2_minus_e2));
    m.insert("shifted_mpo2_variance".into(), JVal::Num(r.shifted_mpo2_variance));
    m.insert("raw_vs_shifted_var_diff".into(), JVal::Num(r.raw_vs_shifted_var_diff));
    m.insert("sigma_h".into(), JVal::Num(r.sigma_h));
    m.insert("weinstein_nearest_radius".into(), JVal::Num(r.weinstein_nearest_radius));
    m.insert("weinstein_lower_bound".into(), JVal::Num(r.weinstein_lower_bound));
    m.insert("kato_temple_cert_class".into(), JVal::Str(r.kato_temple_cert_class.clone()));
    m.insert("kato_temple_lower_bound".into(), JVal::Num(r.kato_temple_lower_bound));
    m.insert("kato_temple_width".into(), JVal::Num(r.kato_temple_width));
    m.insert("central_schmidt_entropy".into(), JVal::Num(r.central_schmidt_entropy));
    m.insert("max_isometry_err".into(), JVal::Num(r.max_isometry_err));
    m.insert("state_norm_err".into(), JVal::Num(r.state_norm_err));
    m.insert("ed_e0_err".into(), jopt_num(r.ed_e0_err));
    m.insert("dense_var_parity_err".into(), jopt_num(r.dense_var_parity_err));
    m.insert(
        "dense_shifted_var_parity_err".into(),
        jopt_num(r.dense_shifted_var_parity_err),
    );
    JVal::Obj(m)
}

fn serialize_unitary_metrics(u: &UnitaryRunMetrics) -> JVal {
    let mut m = BTreeMap::new();
    m.insert("label".into(), JVal::Str(u.label.clone()));
    m.insert("branching_b".into(), JVal::UInt(u.branching_b));
    m.insert("bulk_depth_d".into(), JVal::UInt(u.bulk_depth_d));
    m.insert("coupled_hilbert_dim".into(), JVal::UInt(u.coupled_hilbert_dim));
    m.insert("channel_dim".into(), JVal::UInt(u.channel_dim));
    m.insert("evolution_horizon_t".into(), JVal::Num(u.evolution_horizon_t));
    m.insert("passband_half_width".into(), JVal::Num(u.passband_half_width));
    m.insert(
        "round_trip_causal_time_resonant".into(),
        jopt_num(u.round_trip_causal_time_resonant),
    );
    m.insert("causal_regime".into(), JVal::Str(u.causal_regime.clone()));
    m.insert("max_unitarity_op_err".into(), JVal::Num(u.max_unitarity_op_err));
    m.insert("max_unitarity_frob_err".into(), JVal::Num(u.max_unitarity_frob_err));
    m.insert("max_norm_err".into(), JVal::Num(u.max_norm_err));
    m.insert("time_reversal_err".into(), JVal::Num(u.time_reversal_err));
    m.insert("init_aniso_norm".into(), JVal::Num(u.init_aniso_norm));
    m.insert("late_aniso_mean".into(), JVal::Num(u.late_aniso_mean));
    m.insert("late_aniso_max".into(), JVal::Num(u.late_aniso_max));
    m.insert("final_aniso_norm".into(), JVal::Num(u.final_aniso_norm));
    m.insert("aniso_suppression_mean".into(), JVal::Num(u.aniso_suppression_mean));
    m.insert(
        "aniso_suppression_max_bound".into(),
        JVal::Num(u.aniso_suppression_max_bound),
    );
    m.insert("late_sym_fidelity_mean".into(), JVal::Num(u.late_sym_fidelity_mean));
    m.insert("final_sym_fidelity".into(), JVal::Num(u.final_sym_fidelity));
    m.insert("final_husk_purity".into(), JVal::Num(u.final_husk_purity));
    m.insert("max_rho_trace_err".into(), JVal::Num(u.max_rho_trace_err));
    m.insert("init_husk_energy".into(), JVal::Num(u.init_husk_energy));
    m.insert("final_husk_energy".into(), JVal::Num(u.final_husk_energy));
    m.insert("max_husk_energy_drift".into(), JVal::Num(u.max_husk_energy_drift));
    JVal::Obj(m)
}

fn serialize_results(mode: &str, wall_ms: f64, p1: &Part1Report, p2: &Part2Report) -> String {
    let mut root = BTreeMap::new();
    root.insert(
        "schema".into(),
        JVal::Str("vibe.beyond_ed_many_body_ttn_and_unitary_a4_lorentz_locking.v1".into()),
    );
    root.insert("mode".into(), JVal::Str(mode.into()));
    root.insert("wall_ms".into(), JVal::Num(wall_ms));

    // Part 1
    let mut j1 = BTreeMap::new();
    j1.insert("mpo_bond_dim".into(), JVal::UInt(p1.mpo_bond_dim));
    j1.insert("j1_clock".into(), JVal::Num(p1.j1_clock));
    j1.insert("j2_nnn".into(), JVal::Num(p1.j2_nnn));
    j1.insert("h_transverse".into(), JVal::Num(p1.h_transverse));
    j1.insert("g_chiral".into(), JVal::Num(p1.g_chiral));
    j1.insert(
        "zero_dense_alloc_above_n10".into(),
        JVal::Bool(p1.zero_dense_alloc_above_n10),
    );
    j1.insert("unit_convention".into(), JVal::Str(p1.unit_convention.clone()));
    j1.insert("max_raw_negative_glitch".into(), JVal::Num(p1.max_raw_negative_glitch));
    j1.insert("max_ed_e0_err".into(), JVal::Num(p1.max_ed_e0_err));
    j1.insert(
        "max_dense_var_parity_err".into(),
        JVal::Num(p1.max_dense_var_parity_err),
    );
    j1.insert("n24_hilbert_dim_str".into(), JVal::Str(p1.n24_hilbert_dim_str.clone()));
    j1.insert("n24_dense_ed_tb".into(), JVal::Num(p1.n24_dense_ed_tb));
    j1.insert("n24_best_chi".into(), JVal::UInt(p1.n24_best_chi));
    j1.insert("n24_mps_params".into(), JVal::UInt(p1.n24_mps_params));
    j1.insert(
        "n24_param_compression_ratio".into(),
        JVal::Num(p1.n24_param_compression_ratio),
    );
    j1.insert("n24_peak_working_mb".into(), JVal::Num(p1.n24_peak_working_mb));
    j1.insert(
        "n24_ram_compression_ratio".into(),
        JVal::Num(p1.n24_ram_compression_ratio),
    );
    j1.insert("n24_e0_dmrg".into(), JVal::Num(p1.n24_e0_dmrg));
    j1.insert("n24_e1_dmrg".into(), JVal::Num(p1.n24_e1_dmrg));
    j1.insert("n24_e1_sigma_h".into(), JVal::Num(p1.n24_e1_sigma_h));
    j1.insert(
        "n24_e1_dmrg_weinstein_est".into(),
        JVal::Num(p1.n24_e1_dmrg_weinstein_est),
    );
    j1.insert("n24_e0_e1_overlap".into(), JVal::Num(p1.n24_e0_e1_overlap));
    j1.insert("n24_sigma_h".into(), JVal::Num(p1.n24_sigma_h));
    j1.insert(
        "n24_weinstein_nearest_radius".into(),
        JVal::Num(p1.n24_weinstein_nearest_radius),
    );
    j1.insert(
        "n24_weinstein_lower_bound".into(),
        JVal::Num(p1.n24_weinstein_lower_bound),
    );
    j1.insert(
        "n24_kato_temple_cert_class".into(),
        JVal::Str(p1.n24_kato_temple_cert_class.clone()),
    );
    j1.insert(
        "n24_conditional_kato_temple_lower_bound".into(),
        JVal::Num(p1.n24_conditional_kato_temple_lower_bound),
    );
    j1.insert(
        "n24_conditional_kato_temple_width".into(),
        JVal::Num(p1.n24_conditional_kato_temple_width),
    );
    j1.insert(
        "n24_central_schmidt_entropy".into(),
        JVal::Num(p1.n24_central_schmidt_entropy),
    );
    j1.insert(
        "n24_chi1_schmidt_entropy".into(),
        JVal::Num(p1.n24_chi1_schmidt_entropy),
    );

    let j_suites: Vec<JVal> = p1
        .suites
        .iter()
        .map(|s| {
            let mut sm = BTreeMap::new();
            sm.insert("n_sites".into(), JVal::UInt(s.n_sites));
            sm.insert("hilbert_dim_str".into(), JVal::Str(s.hilbert_dim_str.clone()));
            sm.insert("hilbert_dim_f64".into(), JVal::Num(s.hilbert_dim_f64));
            sm.insert("dense_ed_bytes_f64".into(), JVal::Num(s.dense_ed_bytes_f64));
            sm.insert("ed_verified".into(), JVal::Bool(s.ed_verified));
            sm.insert("e0_ed".into(), jopt_num(s.e0_ed));
            sm.insert("e1_ed".into(), jopt_num(s.e1_ed));
            sm.insert("ed_res0".into(), jopt_num(s.ed_res0));
            sm.insert("ed_res1".into(), jopt_num(s.ed_res1));
            sm.insert("e1_ed_certified_lb".into(), jopt_num(s.e1_ed_certified_lb));
            sm.insert("e1_dmrg".into(), JVal::Num(s.e1_dmrg));
            sm.insert("e1_sigma_h".into(), JVal::Num(s.e1_sigma_h));
            sm.insert("e1_dmrg_weinstein_est".into(), JVal::Num(s.e1_dmrg_weinstein_est));
            sm.insert("e0_e1_overlap".into(), JVal::Num(s.e0_e1_overlap));
            sm.insert("kato_temple_cert_class".into(), JVal::Str(s.kato_temple_cert_class.clone()));
            sm.insert(
                "product_chi1_control".into(),
                serialize_chi_report(&s.product_chi1_control),
            );
            sm.insert(
                "runs".into(),
                JVal::Arr(s.runs.iter().map(serialize_chi_report).collect()),
            );
            sm.insert("monotonic_convergence".into(), JVal::Bool(s.monotonic_convergence));
            JVal::Obj(sm)
        })
        .collect();
    j1.insert("suites".into(), JVal::Arr(j_suites));
    root.insert("part1_beyond_ed_mpo_dmrg".into(), JVal::Obj(j1));

    // Part 2
    let mut j2 = BTreeMap::new();
    j2.insert("a4_group_order".into(), JVal::UInt(p2.a4_group_order));
    j2.insert("a4_orth_max_err".into(), JVal::Num(p2.a4_orth_max_err));
    j2.insert("a4_sym2_0_9comp_max_err".into(), JVal::Num(p2.a4_sym2_0_9comp_max_err));
    j2.insert("a4_covariance_max_err".into(), JVal::Num(p2.a4_covariance_max_err));
    j2.insert("a4_eig_sym_ground".into(), JVal::Num(p2.a4_eig_sym_ground));
    j2.insert("a4_eig_chiral_doublet".into(), JVal::Num(p2.a4_eig_chiral_doublet));
    j2.insert("a4_eig_triplet_9d".into(), JVal::Num(p2.a4_eig_triplet_9d));
    j2.insert("dark_state_aniso_norm".into(), JVal::Num(p2.dark_state_aniso_norm));
    j2.insert("dark_state_recoil_norm".into(), JVal::Num(p2.dark_state_recoil_norm));
    j2.insert(
        "bulk_18_passband_half_width".into(),
        JVal::Num(p2.bulk_18_passband_half_width),
    );
    j2.insert(
        "chain_1d_passband_half_width".into(),
        JVal::Num(p2.chain_1d_passband_half_width),
    );
    j2.insert(
        "zero_lindblad_strictly_unitary".into(),
        JVal::Bool(p2.zero_lindblad_strictly_unitary),
    );
    j2.insert(
        "pre_reflection_window_disclosed".into(),
        JVal::Bool(p2.pre_reflection_window_disclosed),
    );
    j2.insert(
        "primary_bulk_18".into(),
        serialize_unitary_metrics(&p2.primary_bulk_18),
    );
    j2.insert(
        "control_1d_same_dim_equal_coupling".into(),
        serialize_unitary_metrics(&p2.control_1d_same_dim_equal_coupling),
    );
    j2.insert(
        "control_1d_band_matched_cavity".into(),
        serialize_unitary_metrics(&p2.control_1d_band_matched_cavity),
    );
    j2.insert(
        "control_isolated_husk_g0".into(),
        serialize_unitary_metrics(&p2.control_isolated_husk_g0),
    );
    j2.insert(
        "live_phased_tree_b3_d3".into(),
        serialize_unitary_metrics(&p2.live_phased_tree_b3_d3),
    );
    j2.insert(
        "control_unphased_1d_d3".into(),
        serialize_unitary_metrics(&p2.control_unphased_1d_d3),
    );
    j2.insert(
        "ratio_1d_same_dim_over_bulk18".into(),
        JVal::Num(p2.ratio_1d_same_dim_over_bulk18),
    );
    j2.insert(
        "ratio_1d_cavity_over_bulk18".into(),
        JVal::Num(p2.ratio_1d_cavity_over_bulk18),
    );
    j2.insert(
        "ratio_isolated_over_bulk18".into(),
        JVal::Num(p2.ratio_isolated_over_bulk18),
    );
    j2.insert(
        "ratio_unphased_d3_over_phased_tree".into(),
        JVal::Num(p2.ratio_unphased_d3_over_phased_tree),
    );
    root.insert("part2_unitary_a4_lorentz_locking".into(), JVal::Obj(j2));

    // Epistemic ledger
    let mut el = BTreeMap::new();
    el.insert("part1_matrix_free_3_pow_24_mpo_dmrg".into(), JVal::Bool(true));
    el.insert("part1_exact_mpo_squared_variance_zero_dense_above_n10".into(), JVal::Bool(true));
    el.insert(
        "part1_unconditional_weinstein_nearest_eigenvalue_n8_to_n24".into(),
        JVal::Bool(true),
    );
    el.insert("part1_ed_certified_kato_temple_n8_n10".into(), JVal::Bool(true));
    el.insert(
        "n12_to_n24_kato_temple_unconditional_gap_proved".into(),
        JVal::Bool(false),
    );
    el.insert("part2_strictly_unitary_zero_lindblad_a4_locking".into(), JVal::Bool(true));
    el.insert("zero_prng_strictly_deterministic".into(), JVal::Bool(true));
    el.insert(
        "physical_3_51e76_site_unrenormalized_simulation_achieved".into(),
        JVal::Bool(false),
    );
    el.insert(
        "bare_u0_zero_frame_nucleation_without_a4_register_proved".into(),
        JVal::Bool(false),
    );
    root.insert("epistemic_ledger".into(), JVal::Obj(el));

    let mut s = fmt_json(&JVal::Obj(root), 0);
    s.push('\n');
    s
}

fn main() {
    let args: Vec<String> = env::args().collect();
    let smoke = args.iter().any(|a| a == "--smoke");
    let mode = if smoke { "smoke" } else { "full" };

    let out_path = args
        .windows(2)
        .find(|w| w[0] == "--out")
        .map(|w| PathBuf::from(&w[1]))
        .unwrap_or_else(|| {
            PathBuf::from(if smoke {
                "results-smoke.json"
            } else {
                "results-full.json"
            })
        });

    let t0 = Instant::now();
    let p1 = run_part1_beyond_ed_mpo_dmrg(smoke);
    let t1 = t0.elapsed().as_secs_f64() * 1000.0;
    let p2 = run_part2_unitary_a4_lorentz_locking(smoke);
    let wall_ms = t0.elapsed().as_secs_f64() * 1000.0;

    let json = serialize_results(mode, wall_ms, &p1, &p2);
    fs::write(&out_path, &json).expect("write results JSON");

    println!(
        "[beyond-ed-ttn-unitary-a4-rust] mode={} wall={:.1} ms (p1={:.1} ms, p2={:.1} ms) wrote {}",
        mode,
        wall_ms,
        t1,
        wall_ms - t1,
        out_path.display()
    );
    for s in &p1.suites {
        let best = s.runs.last().unwrap();
        let e1_ref = s.e1_ed_certified_lb.unwrap_or(s.e1_dmrg_weinstein_est);
        println!(
            "  MPO-DMRG N={:<2} (3^N={:<12}) E0={:.9} E1_ref={:.6} [{}] | chi={:<2} sigH={:.3e} KT_w={:.3e} S_vN={:.6} ram={:.2}MB_SI ({:.0}x)",
            s.n_sites,
            s.hilbert_dim_str,
            best.e0_dmrg,
            e1_ref,
            s.kato_temple_cert_class,
            best.chi,
            best.sigma_h,
            best.kato_temple_width,
            best.central_schmidt_entropy,
            best.peak_working_mb_si,
            best.ram_compression_ratio
        );
    }
    println!(
        "  UNITARY A4 (b=18, D={}) ||U^dag U - I||_2={:.2e} (F={:.2e}) rev_err={:.2e} supp={:.1}x (max_b={:.1}x) fid={:.6} | vs_1d_same={:.1}x vs_cav={:.1}x vs_iso={:.1}x | phased_tree_vs_d3={:.2}x (||U_t^dag U_t - I||_2={:.2e})",
        p2.primary_bulk_18.bulk_depth_d,
        p2.primary_bulk_18.max_unitarity_op_err,
        p2.primary_bulk_18.max_unitarity_frob_err,
        p2.primary_bulk_18.time_reversal_err,
        p2.primary_bulk_18.aniso_suppression_mean,
        p2.primary_bulk_18.aniso_suppression_max_bound,
        p2.primary_bulk_18.late_sym_fidelity_mean,
        p2.ratio_1d_same_dim_over_bulk18,
        p2.ratio_1d_cavity_over_bulk18,
        p2.ratio_isolated_over_bulk18,
        p2.ratio_unphased_d3_over_phased_tree,
        p2.live_phased_tree_b3_d3.max_unitarity_op_err
    );
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_n4_mpo_and_mpo_squared_exact_dense_parity() {
        let n = 4usize;
        let mpo = build_z3_nnn_mpo(J1_CLOCK, J2_NNN, H_TRANSVERSE, G_CHIRAL, 0.0);
        let diag = build_z3_clock_nnn_diag(n, J1_CLOCK, J2_NNN, G_CHIRAL);
        let ed = solve_full_3pow_n_ed(n, H_TRANSVERSE, &diag);

        let mut mps = Mps::init_product(n, false);
        run_two_site_dmrg_sweeps(&mut mps, &mpo, 9, 4, 15, None);
        let _ = canonicalize_and_measure_central_cut(&mut mps);

        let e_mpo = mps_mpo_expectation(&mps, &mpo);
        let (h2_mpo, _) = mps_mpo_squared_expectation(&mps, &mpo);
        let var_mpo_raw = h2_mpo - e_mpo * e_mpo;
        let mpo_s = build_z3_nnn_mpo(J1_CLOCK, J2_NNN, H_TRANSVERSE, G_CHIRAL, e_mpo / (n as f64));
        let (var_mpo_shift, _) = mps_mpo_squared_expectation(&mps, &mpo_s);

        let psi_dense = mps.contract_dense_small();
        let mut hpsi = vec![0.0_f64; psi_dense.len()];
        apply_z3_clock_nnn_full(n, H_TRANSVERSE, &diag, &psi_dense, &mut hpsi);
        let e_dense = dot(&psi_dense, &hpsi);
        let mut var_dense = 0.0_f64;
        for k in 0..psi_dense.len() {
            let d = hpsi[k] - e_dense * psi_dense[k];
            var_dense += d * d;
        }

        assert!((e_mpo - e_dense).abs() < 1e-12);
        assert!((e_mpo - ed.e0).abs() < 1e-11);
        assert!((var_mpo_raw - var_dense).abs() < 1e-11);
        assert!((var_mpo_shift - var_dense).abs() < 1e-12);
    }

    #[test]
    fn test_part1_beyond_ed_n24_smoke_and_ed_parity() {
        let p1 = run_part1_beyond_ed_mpo_dmrg(true);
        assert!(p1.zero_dense_alloc_above_n10);
        assert!(p1.max_raw_negative_glitch < 1e-12);
        assert!(p1.max_ed_e0_err < 1e-7, "max_ed_e0_err={:.3e}", p1.max_ed_e0_err);
        assert!(
            p1.max_dense_var_parity_err < 1e-11,
            "max_dense_var_parity_err={:.3e}",
            p1.max_dense_var_parity_err
        );
        assert_eq!(p1.n24_hilbert_dim_str, "282429536481");
        assert!(p1.n24_peak_working_mb < 50.0);
        assert!(p1.n24_ram_compression_ratio > 45_000.0);
        assert!(
            ((p1.n24_dense_ed_tb * 1e6) / p1.n24_peak_working_mb - p1.n24_ram_compression_ratio).abs()
                < 1e-6 * p1.n24_ram_compression_ratio
        );
        assert_eq!(p1.n24_kato_temple_cert_class, "conditional_on_no_missed_level");
        assert!(
            p1.n24_conditional_kato_temple_width < 1e-4,
            "N=24 conditional KT width={:.3e}",
            p1.n24_conditional_kato_temple_width
        );
        assert!(p1.n24_central_schmidt_entropy > 0.10);
        assert!(p1.n24_chi1_schmidt_entropy < 1e-14);
        let s8 = &p1.suites[0];
        assert!(s8.ed_verified);
        assert_eq!(s8.kato_temple_cert_class, "ed_certified");
        assert!(s8.e1_ed_certified_lb.is_some());
        let best8 = s8.runs.last().unwrap();
        let e0_ed = s8.e0_ed.unwrap();
        assert!(best8.kato_temple_lower_bound <= e0_ed + 1e-12);
        assert!(e0_ed <= best8.e0_dmrg + 1e-12);
    }

    #[test]
    fn test_part2_unitary_a4_lorentz_locking_and_controls() {
        let p2 = run_part2_unitary_a4_lorentz_locking(false);
        assert!(p2.zero_lindblad_strictly_unitary);
        assert!(p2.pre_reflection_window_disclosed);
        assert_eq!(p2.primary_bulk_18.causal_regime, "pre_reflection_causal_window");
        assert!(
            p2.primary_bulk_18.evolution_horizon_t
                < p2.primary_bulk_18.round_trip_causal_time_resonant.unwrap()
        );
        assert_eq!(
            p2.control_1d_same_dim_equal_coupling.causal_regime,
            "outside_passband_bound_state"
        );
        assert_eq!(
            p2.control_1d_band_matched_cavity.causal_regime,
            "post_reflection_multi_bounce"
        );
        assert_eq!(
            p2.live_phased_tree_b3_d3.causal_regime,
            "post_reflection_multi_bounce_40node_dephased"
        );
        assert!(
            p2.live_phased_tree_b3_d3.evolution_horizon_t
                > 10.0 * p2.live_phased_tree_b3_d3.round_trip_causal_time_resonant.unwrap()
        );
        assert!(p2.a4_orth_max_err < 1e-14);
        assert!(p2.a4_sym2_0_9comp_max_err < 1e-14);
        assert!(p2.a4_covariance_max_err < 1e-14);
        assert!(p2.dark_state_aniso_norm < 1e-14);
        assert!(p2.dark_state_recoil_norm < 1e-14);

        let b18 = &p2.primary_bulk_18;
        assert!(
            b18.max_unitarity_op_err < 1e-15,
            "op_err={:.3e}",
            b18.max_unitarity_op_err
        );
        assert!(
            b18.max_unitarity_frob_err < 1e-14,
            "frob_err={:.3e}",
            b18.max_unitarity_frob_err
        );
        assert!(b18.max_norm_err < 1e-14, "norm_err={:.3e}", b18.max_norm_err);
        assert!(
            b18.time_reversal_err < 1e-14,
            "rev_err={:.3e}",
            b18.time_reversal_err
        );
        assert!(b18.max_rho_trace_err < 1e-14);
        assert!(
            b18.aniso_suppression_mean > 100.0,
            "supp_mean={:.2}x",
            b18.aniso_suppression_mean
        );
        assert!(
            b18.aniso_suppression_max_bound > 100.0,
            "supp_max_bound={:.2}x",
            b18.aniso_suppression_max_bound
        );
        assert!(b18.late_sym_fidelity_mean > 0.9999);

        assert!(
            p2.ratio_1d_same_dim_over_bulk18 > 100.0,
            "ratio_1d_same={:.2}x",
            p2.ratio_1d_same_dim_over_bulk18
        );
        assert!(
            p2.ratio_1d_cavity_over_bulk18 > 100.0,
            "ratio_1d_cav={:.2}x",
            p2.ratio_1d_cavity_over_bulk18
        );
        assert!(
            p2.ratio_isolated_over_bulk18 > 100.0,
            "ratio_iso={:.2}x",
            p2.ratio_isolated_over_bulk18
        );
        assert!(p2.control_isolated_husk_g0.max_husk_energy_drift < 1e-13);
        assert!(
            p2.live_phased_tree_b3_d3.max_unitarity_op_err < 1e-15,
            "tree_op_err={:.3e}",
            p2.live_phased_tree_b3_d3.max_unitarity_op_err
        );
        assert!(p2.live_phased_tree_b3_d3.time_reversal_err < 1e-14);
        assert!(
            p2.ratio_unphased_d3_over_phased_tree > 3.0,
            "ratio_tree={:.2}x",
            p2.ratio_unphased_d3_over_phased_tree
        );
    }

    #[test]
    fn test_part2_unitary_a4_smoke_mode() {
        let p2 = run_part2_unitary_a4_lorentz_locking(true);
        assert!(p2.primary_bulk_18.max_unitarity_op_err < 1e-15);
        assert!(p2.primary_bulk_18.time_reversal_err < 1e-14);
        assert!(p2.primary_bulk_18.aniso_suppression_mean > 100.0);
        assert!(p2.ratio_1d_same_dim_over_bulk18 > 100.0);
        assert!(p2.ratio_1d_cavity_over_bulk18 > 100.0);
        assert!(p2.live_phased_tree_b3_d3.max_unitarity_op_err < 1e-15);
    }
}
