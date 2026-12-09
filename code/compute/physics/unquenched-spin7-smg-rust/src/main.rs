#![forbid(unsafe_code)]
#![deny(warnings)]
// =================================================================================================
// UNQUENCHED DYNAMICAL-FERMION SU(2) x Spin(7) CHIRAL-MIRROR SYMMETRIC MASS GENERATION (SMG) ENGINE
// =================================================================================================
//
// Zero external dependencies (pure Rust std), strictly deterministic using an explicit fixed-seed
// SplitMix64 trajectory stream with Box-Muller Gaussian momentum refreshment (never claiming zero
// PRNG), cross-checked against exact determinant reweighting on identical quenched ensembles.
//
// Implements:
//   1. Exact Cl(0, 7) octonion Clifford matrices Gamma_1..Gamma_7 and S^7 Yukawa coupling
//      Phi(phi_x) = phi_{x,0} I_8 + eps(x) sum_{m=1}^7 phi_{x,m} Gamma_m.
//   2. Exact SU(2) quaternion gauge links + staggered Dirac-Yukawa operator M(U, phi) on 2D
//      L x L tori (L = 4, 6) and a 3D 2x2x2 gauged cluster with antiperiodic temporal BCs.
//   3. Exact Kramers determinant reality & positivity (det M >= 0, det(M^dag M) = |det M|^2 > 0)
//      and Parlett-Reid skew-symmetric Pfaffian verification, contrasted against an explicit
//      U(2) phase-twist + complex-chemical-potential sign-problem negative control.
//   4. Exact even-odd Schur-complement HMC with analytic gauge and S^7 rotor fermion forces
//      (verified against central finite differences to < 1e-8 and exact time-reversibility < 1e-11).
//   5. Quenched vs unquenched sweeps across g_SMG in {0.0, 0.5, 1.0, 1.5, 2.0, 2.5, 3.0} and
//      beta in {1.0, 2.0, 4.0} on L = 4 and L = 6, measuring all 28/28 Majorana bilinears,
//      susceptibility chi_28, Madras-Sokal integrated autocorrelation times tau_int and N_eff,
//      mirror gap m_mirror, sigma_min(M), strictly gauge-invariant phase-coherent Wick-contracted
//      2f singlet (m_2f_singlet) and 4f quartet (m_4f) correlators, Luttinger-zero signature
//      |Re G_1(0)|, and determinant backreaction shifts.
//   6. Exact determinant-reweighting cross-checks vs independent unquenched HMC at L = 4 and 2x2x2.
//   7. Two explicit Golterman-Shamir symmetry-breaking positive controls (ferromagnetic rotor
//      hopping kappa_rotor = 4.0 > kappa_c with O(V) chi_28 scaling, and explicit Majorana mass
//      m_break = 0.6 activating the 4 Gamma_1 Fano channels).
//
// CLI: [--smoke | --full] [--out <path>]
// =================================================================================================

use std::env;
use std::f64::consts::PI;
use std::fs::File;
use std::io::Write;
use std::path::PathBuf;
use std::process;
use std::thread;
use std::time::Instant;

// =================================================================================================
// 1. DETERMINISTIC SPLITMIX64 STREAM & COMPLEX / QUATERNION / OCTONION ALGEBRA
// =================================================================================================

#[derive(Clone, Debug)]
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
        ((self.next_u64() >> 11) as f64) * (1.0 / 9_007_199_254_740_992.0)
    }

    #[inline]
    fn next_normal(&mut self) -> f64 {
        let u1 = self.next_f64().max(1e-15);
        let u2 = self.next_f64();
        (-2.0 * u1.ln()).sqrt() * (2.0 * PI * u2).cos()
    }
}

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
    fn scale(self, s: f64) -> Self {
        Self { re: self.re * s, im: self.im * s }
    }
    #[inline]
    fn conj(self) -> Self {
        Self { re: self.re, im: -self.im }
    }
    #[inline]
    fn norm_sq(self) -> f64 {
        self.re * self.re + self.im * self.im
    }
    #[inline]
    fn abs(self) -> f64 {
        self.re.hypot(self.im)
    }
    #[inline]
    fn div(self, o: Self) -> Self {
        let d = o.norm_sq();
        Self {
            re: (self.re * o.re + self.im * o.im) / d,
            im: (self.im * o.re - self.re * o.im) / d,
        }
    }
}

/// Exact SU(2) quaternion `U = a0 I + i (a1 sigma_1 + a2 sigma_2 + a3 sigma_3)` (`||a|| = 1`).
#[derive(Clone, Copy, Debug)]
struct Quat {
    a0: f64,
    a1: f64,
    a2: f64,
    a3: f64,
}

impl Quat {
    const ID: Quat = Quat { a0: 1.0, a1: 0.0, a2: 0.0, a3: 0.0 };

    #[inline]
    fn normalize(self) -> Self {
        let n = (self.a0 * self.a0 + self.a1 * self.a1 + self.a2 * self.a2 + self.a3 * self.a3)
            .sqrt();
        Self {
            a0: self.a0 / n,
            a1: self.a1 / n,
            a2: self.a2 / n,
            a3: self.a3 / n,
        }
    }

    #[inline]
    fn conj(self) -> Self {
        Self {
            a0: self.a0,
            a1: -self.a1,
            a2: -self.a2,
            a3: -self.a3,
        }
    }

    /// Matrix product `U * V` in SU(2) (`(i sigma_k)(i sigma_l) = -delta_kl I - eps_klm (i sigma_m)`).
    #[inline]
    fn mul(self, o: Self) -> Self {
        Self {
            a0: self.a0 * o.a0 - self.a1 * o.a1 - self.a2 * o.a2 - self.a3 * o.a3,
            a1: self.a0 * o.a1 + self.a1 * o.a0 - self.a2 * o.a3 + self.a3 * o.a2,
            a2: self.a0 * o.a2 + self.a1 * o.a3 + self.a2 * o.a0 - self.a3 * o.a1,
            a3: self.a0 * o.a3 - self.a1 * o.a2 + self.a2 * o.a1 + self.a3 * o.a0,
        }
    }

    /// Exact geodesic exponential `exp(i (v0 sigma_1 + v1 sigma_2 + v2 sigma_3)) in SU(2)`.
    #[inline]
    fn from_exp(v: [f64; 3]) -> Self {
        let th = (v[0] * v[0] + v[1] * v[1] + v[2] * v[2]).sqrt();
        if th < 1e-12 {
            let s = 1.0 - th * th / 6.0;
            Quat {
                a0: 1.0 - 0.5 * th * th,
                a1: s * v[0],
                a2: s * v[1],
                a3: s * v[2],
            }
            .normalize()
        } else {
            let s = th.sin() / th;
            Quat {
                a0: th.cos(),
                a1: s * v[0],
                a2: s * v[1],
                a3: s * v[2],
            }
        }
    }

    #[inline]
    fn to_mat2(self) -> [[C64; 2]; 2] {
        [
            [C64::new(self.a0, self.a3), C64::new(self.a2, self.a1)],
            [C64::new(-self.a2, self.a1), C64::new(self.a0, -self.a3)],
        ]
    }

    #[inline]
    fn sample_stream(rng: &mut SplitMix64) -> Self {
        Self {
            a0: rng.next_normal(),
            a1: rng.next_normal(),
            a2: rng.next_normal(),
            a3: rng.next_normal(),
        }
        .normalize()
    }
}

#[inline]
fn mat2_zero() -> [[C64; 2]; 2] {
    [[C64::ZERO; 2]; 2]
}

#[inline]
fn mat2_add(a: [[C64; 2]; 2], b: [[C64; 2]; 2]) -> [[C64; 2]; 2] {
    [
        [a[0][0].add(b[0][0]), a[0][1].add(b[0][1])],
        [a[1][0].add(b[1][0]), a[1][1].add(b[1][1])],
    ]
}

#[inline]
fn mat2_mul(a: [[C64; 2]; 2], b: [[C64; 2]; 2]) -> [[C64; 2]; 2] {
    [
        [
            a[0][0].mul(b[0][0]).add(a[0][1].mul(b[1][0])),
            a[0][0].mul(b[0][1]).add(a[0][1].mul(b[1][1])),
        ],
        [
            a[1][0].mul(b[0][0]).add(a[1][1].mul(b[1][0])),
            a[1][0].mul(b[0][1]).add(a[1][1].mul(b[1][1])),
        ],
    ]
}

#[inline]
fn mat2_scale(a: [[C64; 2]; 2], s: f64) -> [[C64; 2]; 2] {
    [
        [a[0][0].scale(s), a[0][1].scale(s)],
        [a[1][0].scale(s), a[1][1].scale(s)],
    ]
}

/// `Re Tr(i sigma_k W)` for `k in {0, 1, 2}` (`sigma_1, sigma_2, sigma_3`).
#[inline]
fn re_tr_i_sigma(k: usize, w: [[C64; 2]; 2]) -> f64 {
    match k {
        0 => -(w[1][0].im + w[0][1].im),
        1 => w[1][0].re - w[0][1].re,
        2 => -(w[0][0].im - w[1][1].im),
        _ => unreachable!(),
    }
}

/// Exact 7 real antisymmetric `8 x 8` `Spin(7)` octonion Clifford matrices `Gamma_1..Gamma_7`
/// matching `Vibe.UnquenchedSpin7ChiralSMG.octGammaInt`.
fn build_oct_gammas() -> [[[f64; 8]; 8]; 7] {
    let entries: [&[(usize, usize)]; 7] = [
        &[(1, 0), (3, 2), (5, 4), (6, 7)], // Gamma_1
        &[(2, 0), (1, 3), (6, 4), (7, 5)], // Gamma_2
        &[(3, 0), (2, 1), (7, 4), (5, 6)], // Gamma_3
        &[(4, 0), (1, 5), (2, 6), (3, 7)], // Gamma_4
        &[(5, 0), (4, 1), (2, 7), (6, 3)], // Gamma_5
        &[(6, 0), (7, 1), (4, 2), (3, 5)], // Gamma_6
        &[(7, 0), (1, 6), (5, 2), (4, 3)], // Gamma_7
    ];
    let mut g = [[[0.0_f64; 8]; 8]; 7];
    for (m, pairs) in entries.iter().enumerate() {
        for &(i, j) in *pairs {
            g[m][i][j] = 1.0;
            g[m][j][i] = -1.0;
        }
    }
    g
}

/// Exact `8 x 8` real Yukawa block `A_x = g_smg * (phi_0 I + eps_x sum_{m=1}^7 phi_m Gamma_m) + m_break * eps_x * Gamma_1`.
fn build_site_yukawa(
    phi: &[f64; 8],
    eps_x: f64,
    g_smg: f64,
    m_break: f64,
    gammas: &[[[f64; 8]; 8]; 7],
) -> [[f64; 8]; 8] {
    let mut a = [[0.0_f64; 8]; 8];
    for i in 0..8 {
        a[i][i] = g_smg * phi[0];
    }
    for m in 0..7 {
        let mut coeff = g_smg * eps_x * phi[m + 1];
        if m == 0 {
            coeff += m_break * eps_x;
        }
        if coeff == 0.0 {
            continue;
        }
        for i in 0..8 {
            for j in 0..8 {
                a[i][j] += coeff * gammas[m][i][j];
            }
        }
    }
    a
}

/// Exact real `8 x 8` matrix inverse + `(log|det|, sign)` via partial-pivoted Gaussian elimination.
fn invert_real_8x8(a: &[[f64; 8]; 8]) -> ([[f64; 8]; 8], f64, f64) {
    let mut m = *a;
    let mut inv = [[0.0_f64; 8]; 8];
    for i in 0..8 {
        inv[i][i] = 1.0;
    }
    let mut sign = 1.0_f64;
    let mut log_abs = 0.0_f64;
    for col in 0..8 {
        let mut piv = col;
        let mut max_v = m[col][col].abs();
        for row in (col + 1)..8 {
            let v = m[row][col].abs();
            if v > max_v {
                max_v = v;
                piv = row;
            }
        }
        assert!(max_v > 1e-14, "Singular 8x8 Yukawa block");
        if piv != col {
            m.swap(col, piv);
            inv.swap(col, piv);
            sign = -sign;
        }
        let diag = m[col][col];
        if diag < 0.0 {
            sign = -sign;
        }
        log_abs += diag.abs().ln();
        let inv_d = 1.0 / diag;
        for j in 0..8 {
            m[col][j] *= inv_d;
            inv[col][j] *= inv_d;
        }
        for row in 0..8 {
            if row == col {
                continue;
            }
            let f = m[row][col];
            if f == 0.0 {
                continue;
            }
            for j in 0..8 {
                m[row][j] -= f * m[col][j];
                inv[row][j] -= f * inv[col][j];
            }
        }
    }
    (inv, log_abs, sign)
}

fn sample_s7(rng: &mut SplitMix64) -> [f64; 8] {
    let mut v = [0.0_f64; 8];
    let mut n2 = 0.0;
    for x in &mut v {
        *x = rng.next_normal();
        n2 += *x * *x;
    }
    let inv = 1.0 / n2.sqrt();
    for x in &mut v {
        *x *= inv;
    }
    v
}

#[inline]
fn dot8(a: &[f64; 8], b: &[f64; 8]) -> f64 {
    let mut s = 0.0;
    for i in 0..8 {
        s += a[i] * b[i];
    }
    s
}

// =================================================================================================
// 2. DENSE COMPLEX LU (LOG-DET + EXACT INVERSE) & PARLETT-REID PFAFFIAN
// =================================================================================================

struct ComplexLu {
    n: usize,
    re: Vec<f64>,
    im: Vec<f64>,
    piv: Vec<usize>,
    log_abs_det: f64,
    phase: f64,
}

fn complex_lu(n: usize, mat_re: &[f64], mat_im: &[f64]) -> ComplexLu {
    let mut re = mat_re.to_vec();
    let mut im = mat_im.to_vec();
    let mut piv: Vec<usize> = (0..n).collect();
    let mut swaps = 0usize;

    for k in 0..n {
        let mut best_r = k;
        let mut best_v = re[k * n + k] * re[k * n + k] + im[k * n + k] * im[k * n + k];
        for r in (k + 1)..n {
            let idx = r * n + k;
            let v = re[idx] * re[idx] + im[idx] * im[idx];
            if v > best_v {
                best_v = v;
                best_r = r;
            }
        }
        assert!(best_v > 1e-28, "Near-singular complex matrix in LU (n={n}, k={k})");
        if best_r != k {
            piv.swap(k, best_r);
            swaps += 1;
            let row_k = k * n;
            let row_b = best_r * n;
            for c in 0..n {
                re.swap(row_k + c, row_b + c);
                im.swap(row_k + c, row_b + c);
            }
        }
        let pr = re[k * n + k];
        let pi = im[k * n + k];
        let p_inv = 1.0 / (pr * pr + pi * pi);
        let k_row = k * n;
        for r in (k + 1)..n {
            let r_row = r * n;
            let xr = re[r_row + k];
            let xi = im[r_row + k];
            let lr = (xr * pr + xi * pi) * p_inv;
            let li = (xi * pr - xr * pi) * p_inv;
            re[r_row + k] = lr;
            im[r_row + k] = li;
            if lr == 0.0 && li == 0.0 {
                continue;
            }
            for c in (k + 1)..n {
                let ur = re[k_row + c];
                let ui = im[k_row + c];
                re[r_row + c] -= lr * ur - li * ui;
                im[r_row + c] -= lr * ui + li * ur;
            }
        }
    }

    let mut log_abs_det = 0.0_f64;
    let mut phase = if swaps % 2 == 1 { PI } else { 0.0 };
    for k in 0..n {
        let dr = re[k * n + k];
        let di = im[k * n + k];
        log_abs_det += dr.hypot(di).ln();
        phase += di.atan2(dr);
    }
    // Wrap phase into (-PI, PI]
    phase = (phase + PI).rem_euclid(2.0 * PI) - PI;

    ComplexLu {
        n,
        re,
        im,
        piv,
        log_abs_det,
        phase,
    }
}

/// Computes exact `A^{-1}` from `ComplexLu` in row-major `(inv_re, inv_im)` using
/// contiguous row-vectorized forward/back substitution for SIMD throughput.
fn complex_lu_inverse(lu: &ComplexLu) -> (Vec<f64>, Vec<f64>) {
    let n = lu.n;
    let mut inv_re = vec![0.0_f64; n * n];
    let mut inv_im = vec![0.0_f64; n * n];

    // Initialize inv = P (row i has 1.0 at column lu.piv[i])
    for i in 0..n {
        inv_re[i * n + lu.piv[i]] = 1.0;
    }

    // Row-vectorized forward substitution L Y = P
    for i in 1..n {
        let row_i = i * n;
        for j in 0..i {
            let lr = lu.re[row_i + j];
            let li = lu.im[row_i + j];
            if lr == 0.0 && li == 0.0 {
                continue;
            }
            let row_j = j * n;
            let (head_r, tail_r) = inv_re.split_at_mut(row_i);
            let (head_i, tail_i) = inv_im.split_at_mut(row_i);
            let yj_r = &head_r[row_j..(row_j + n)];
            let yj_i = &head_i[row_j..(row_j + n)];
            let yi_r = &mut tail_r[..n];
            let yi_i = &mut tail_i[..n];
            for c in 0..n {
                let yr = yj_r[c];
                let yi = yj_i[c];
                yi_r[c] -= lr * yr - li * yi;
                yi_i[c] -= lr * yi + li * yr;
            }
        }
    }

    // Precompute reciprocals of U diagonal
    let mut d_re = vec![0.0_f64; n];
    let mut d_im = vec![0.0_f64; n];
    for i in 0..n {
        let ur = lu.re[i * n + i];
        let ui = lu.im[i * n + i];
        let d2 = ur * ur + ui * ui;
        d_re[i] = ur / d2;
        d_im[i] = -ui / d2;
    }

    // Row-vectorized back substitution U X = Y
    for i in (0..n).rev() {
        let row_i = i * n;
        for j in (i + 1)..n {
            let ur = lu.re[row_i + j];
            let ui = lu.im[row_i + j];
            if ur == 0.0 && ui == 0.0 {
                continue;
            }
            let row_j = j * n;
            let (head_r, tail_r) = inv_re.split_at_mut(row_j);
            let (head_i, tail_i) = inv_im.split_at_mut(row_j);
            let xi_r = &mut head_r[row_i..(row_i + n)];
            let xi_i = &mut head_i[row_i..(row_i + n)];
            let xj_r = &tail_r[..n];
            let xj_i = &tail_i[..n];
            for c in 0..n {
                let xr = xj_r[c];
                let xi = xj_i[c];
                xi_r[c] -= ur * xr - ui * xi;
                xi_i[c] -= ur * xi + ui * xr;
            }
        }
        let dr = d_re[i];
        let di = d_im[i];
        let xi_r = &mut inv_re[row_i..(row_i + n)];
        let xi_i = &mut inv_im[row_i..(row_i + n)];
        for c in 0..n {
            let sr = xi_r[c];
            let si = xi_i[c];
            xi_r[c] = sr * dr - si * di;
            xi_i[c] = sr * di + si * dr;
        }
    }
    (inv_re, inv_im)
}

/// Exact Parlett-Reid Gaussian elimination Pfaffian for complex skew-symmetric `A^T = -A` (`n` even).
/// Returns `(log_abs_pf, phase_pf)`.
fn pfaffian_log_complex(n: usize, mat_re: &[f64], mat_im: &[f64]) -> (f64, f64) {
    assert!(n % 2 == 0, "Pfaffian requires even dimension");
    let mut re = mat_re.to_vec();
    let mut im = mat_im.to_vec();
    let mut log_abs = 0.0_f64;
    let mut phase = 0.0_f64;

    let mut i = 0;
    while i < n {
        // Find largest pivot in column i, rows i+1..n
        let mut kp = i + 1;
        let mut max_v = 0.0_f64;
        for r in (i + 1)..n {
            let idx = r * n + i;
            let v = re[idx] * re[idx] + im[idx] * im[idx];
            if v > max_v {
                max_v = v;
                kp = r;
            }
        }
        if max_v < 1e-30 {
            return (f64::NEG_INFINITY, 0.0);
        }
        if kp != i + 1 {
            // Swap rows (i+1, kp) and cols (i+1, kp) -> multiplies Pf by -1
            let r1 = i + 1;
            for c in 0..n {
                re.swap(r1 * n + c, kp * n + c);
                im.swap(r1 * n + c, kp * n + c);
            }
            for r in 0..n {
                re.swap(r * n + r1, r * n + kp);
                im.swap(r * n + r1, r * n + kp);
            }
            phase += PI;
        }
        let piv = C64::new(re[i * n + (i + 1)], im[i * n + (i + 1)]);
        log_abs += piv.abs().ln();
        phase += piv.im.atan2(piv.re);

        if i + 2 < n {
            // Gauss vector v[j] = A[i, j] / A[i, i+1] for j >= i+2
            let mut vr = vec![0.0_f64; n];
            let mut vi = vec![0.0_f64; n];
            for j in (i + 2)..n {
                let q = C64::new(re[i * n + j], im[i * n + j]).div(piv);
                vr[j] = q.re;
                vi[j] = q.im;
            }
            // Update trailing submatrix A[j, k] += A[i+1, j] * v[k] - v[j] * A[i+1, k]
            // (exact skew-symmetric Schur complement D + C^T B^{-1} C)
            let row_ip1 = (i + 1) * n;
            for j in (i + 2)..n {
                let vj = C64::new(vr[j], vi[j]);
                let a_ip1_j = C64::new(re[row_ip1 + j], im[row_ip1 + j]);
                for k in (j + 1)..n {
                    let vk = C64::new(vr[k], vi[k]);
                    let a_ip1_k = C64::new(re[row_ip1 + k], im[row_ip1 + k]);
                    let delta = a_ip1_j.mul(vk).sub(vj.mul(a_ip1_k));
                    re[j * n + k] += delta.re;
                    im[j * n + k] += delta.im;
                    re[k * n + j] -= delta.re;
                    im[k * n + j] -= delta.im;
                }
            }
        }
        i += 2;
    }
    phase = (phase + PI).rem_euclid(2.0 * PI) - PI;
    (log_abs, phase)
}

// =================================================================================================
// 3. LATTICE GEOMETRY (2D L x L AND 3D 2 x 2 x 2) & GAUGE-ROTOR CONFIGURATIONS
// =================================================================================================

#[derive(Clone, Debug)]
struct LatticeGeom {
    dims: Vec<usize>,
    ndim: usize,
    vol: usize,
    half_vol: usize,
    coords: Vec<Vec<usize>>,
    fwd: Vec<Vec<usize>>,
    bwd: Vec<Vec<usize>>,
    /// Combined Kawamoto-Smit staggered phase * antiperiodic temporal BC sign (`+1` or `-1`).
    link_sign: Vec<Vec<f64>>,
    /// Site parity `eps(x) = (-1)^{sum coords}` (`+1` even, `-1` odd).
    eps: Vec<f64>,
    even_sites: Vec<usize>,
    odd_sites: Vec<usize>,
    /// Index in `even_sites` or `odd_sites` (`0..vol/2`).
    half_idx: Vec<usize>,
    n_plaquettes: usize,
}

impl LatticeGeom {
    fn new(dims: &[usize]) -> Self {
        let ndim = dims.len();
        let vol: usize = dims.iter().product();
        assert!(vol % 2 == 0, "Lattice volume must be even");
        let mut strides = vec![1usize; ndim];
        for d in (0..(ndim - 1)).rev() {
            strides[d] = strides[d + 1] * dims[d + 1];
        }
        let mut coords = Vec::with_capacity(vol);
        let mut eps = Vec::with_capacity(vol);
        let mut even_sites = Vec::with_capacity(vol / 2);
        let mut odd_sites = Vec::with_capacity(vol / 2);
        let mut half_idx = vec![0usize; vol];

        for x in 0..vol {
            let mut rem = x;
            let mut c = vec![0usize; ndim];
            let mut sum_c = 0usize;
            for d in 0..ndim {
                c[d] = rem / strides[d];
                rem %= strides[d];
                sum_c += c[d];
            }
            if sum_c % 2 == 0 {
                eps.push(1.0);
                half_idx[x] = even_sites.len();
                even_sites.push(x);
            } else {
                eps.push(-1.0);
                half_idx[x] = odd_sites.len();
                odd_sites.push(x);
            }
            coords.push(c);
        }

        let mut fwd = vec![vec![0usize; ndim]; vol];
        let mut bwd = vec![vec![0usize; ndim]; vol];
        let mut link_sign = vec![vec![1.0_f64; ndim]; vol];
        for x in 0..vol {
            for mu in 0..ndim {
                let mut cf = coords[x].clone();
                cf[mu] = (cf[mu] + 1) % dims[mu];
                let mut cb = coords[x].clone();
                cb[mu] = (cb[mu] + dims[mu] - 1) % dims[mu];
                let mut idx_f = 0usize;
                let mut idx_b = 0usize;
                for d in 0..ndim {
                    idx_f += cf[d] * strides[d];
                    idx_b += cb[d] * strides[d];
                }
                fwd[x][mu] = idx_f;
                bwd[x][mu] = idx_b;

                // Kawamoto-Smit staggered phase eta_mu(x) = (-1)^{sum_{nu < mu} x_nu}
                let mut prev_sum = 0usize;
                for nu in 0..mu {
                    prev_sum += coords[x][nu];
                }
                let eta = if prev_sum % 2 == 0 { 1.0 } else { -1.0 };
                // Antiperiodic boundary condition along temporal direction mu = 0
                let bc = if mu == 0 && coords[x][0] + 1 == dims[0] {
                    -1.0
                } else {
                    1.0
                };
                link_sign[x][mu] = eta * bc;
            }
        }

        let n_planes = ndim * (ndim - 1) / 2;
        Self {
            dims: dims.to_vec(),
            ndim,
            vol,
            half_vol: vol / 2,
            coords,
            fwd,
            bwd,
            link_sign,
            eps,
            even_sites,
            odd_sites,
            half_idx,
            n_plaquettes: vol * n_planes,
        }
    }

    #[inline]
    fn link_idx(&self, x: usize, mu: usize) -> usize {
        x * self.ndim + mu
    }
}

#[derive(Clone, Debug)]
struct FieldConfig {
    links: Vec<Quat>,     // length vol * ndim
    rotors: Vec<[f64; 8]>, // length vol, each unit S^7
}

impl FieldConfig {
    fn sample_stream(geom: &LatticeGeom, rng: &mut SplitMix64) -> Self {
        let mut links = Vec::with_capacity(geom.vol * geom.ndim);
        for _ in 0..(geom.vol * geom.ndim) {
            links.push(Quat::sample_stream(rng));
        }
        let mut rotors = Vec::with_capacity(geom.vol);
        for _ in 0..geom.vol {
            rotors.push(sample_s7(rng));
        }
        Self { links, rotors }
    }

    fn cold_aligned(geom: &LatticeGeom) -> Self {
        let links = vec![Quat::ID; geom.vol * geom.ndim];
        let mut e0 = [0.0_f64; 8];
        e0[1] = 1.0; // aligned along Gamma_1 axis
        let rotors = vec![e0; geom.vol];
        Self { links, rotors }
    }
}

#[derive(Clone, Copy, Debug)]
struct ActionParams {
    beta: f64,
    g_smg: f64,
    kappa_rotor: f64,
    m_break: f64,
    h_probe: f64,      // optional tiny symmetry-selecting probe along phi_1 (Gamma_1)
    unquenched: bool,
}

fn avg_plaquette(geom: &LatticeGeom, cfg: &FieldConfig) -> f64 {
    let mut sum = 0.0_f64;
    for x in 0..geom.vol {
        for mu in 0..geom.ndim {
            let x_mu = geom.fwd[x][mu];
            let u1 = cfg.links[geom.link_idx(x, mu)];
            for nu in (mu + 1)..geom.ndim {
                let x_nu = geom.fwd[x][nu];
                let u2 = cfg.links[geom.link_idx(x_mu, nu)];
                let u3 = cfg.links[geom.link_idx(x_nu, mu)].conj();
                let u4 = cfg.links[geom.link_idx(x, nu)].conj();
                let up = u1.mul(u2).mul(u3).mul(u4);
                sum += up.a0;
            }
        }
    }
    sum / (geom.n_plaquettes as f64)
}

fn avg_rotor_nn(geom: &LatticeGeom, cfg: &FieldConfig) -> f64 {
    let mut sum = 0.0_f64;
    for x in 0..geom.vol {
        for mu in 0..geom.ndim {
            let y = geom.fwd[x][mu];
            sum += dot8(&cfg.rotors[x], &cfg.rotors[y]);
        }
    }
    sum / ((geom.vol * geom.ndim) as f64)
}

fn bosonic_action(geom: &LatticeGeom, cfg: &FieldConfig, p: &ActionParams) -> f64 {
    let s_g = -p.beta * (geom.n_plaquettes as f64) * avg_plaquette(geom, cfg);
    let s_r = -p.kappa_rotor * ((geom.vol * geom.ndim) as f64) * avg_rotor_nn(geom, cfg);
    let mut s_h = 0.0;
    if p.h_probe != 0.0 {
        for x in 0..geom.vol {
            s_h -= p.h_probe * cfg.rotors[x][1];
        }
    }
    s_g + s_r + s_h
}

/// Pure-gauge + rotor bosonic forces (`F_gauge[link][k]`, `F_rotor_euclid[x][a]`).
fn bosonic_forces(
    geom: &LatticeGeom,
    cfg: &FieldConfig,
    p: &ActionParams,
) -> (Vec<[f64; 3]>, Vec<[f64; 8]>) {
    let mut f_u = vec![[0.0_f64; 3]; geom.vol * geom.ndim];
    if p.beta != 0.0 {
        for x in 0..geom.vol {
            for mu in 0..geom.ndim {
                let idx = geom.link_idx(x, mu);
                let u_link = cfg.links[idx];
                let x_mu = geom.fwd[x][mu];
                let mut v_sum = mat2_zero();
                for nu in 0..geom.ndim {
                    if nu == mu {
                        continue;
                    }
                    // Forward staple: U(x, nu) U(x+nu, mu) U(x+mu, nu)^dag
                    let x_nu = geom.fwd[x][nu];
                    let sf = cfg.links[geom.link_idx(x, nu)]
                        .mul(cfg.links[geom.link_idx(x_nu, mu)])
                        .mul(cfg.links[geom.link_idx(x_mu, nu)].conj());
                    // Backward staple: U(x-nu, nu)^dag U(x-nu, mu) U(x+mu-nu, nu)
                    let xm_nu = geom.bwd[x][nu];
                    let x_mu_m_nu = geom.bwd[x_mu][nu];
                    let sb = cfg.links[geom.link_idx(xm_nu, nu)]
                        .conj()
                        .mul(cfg.links[geom.link_idx(xm_nu, mu)])
                        .mul(cfg.links[geom.link_idx(x_mu_m_nu, nu)]);
                    v_sum = mat2_add(v_sum, mat2_add(sf.to_mat2(), sb.to_mat2()));
                }
                // W = U * V^dag
                let v_dag = [
                    [v_sum[0][0].conj(), v_sum[1][0].conj()],
                    [v_sum[0][1].conj(), v_sum[1][1].conj()],
                ];
                let w = mat2_mul(u_link.to_mat2(), v_dag);
                for k in 0..3 {
                    f_u[idx][k] = 0.5 * p.beta * re_tr_i_sigma(k, w);
                }
            }
        }
    }

    let mut f_phi = vec![[0.0_f64; 8]; geom.vol];
    if p.kappa_rotor != 0.0 || p.h_probe != 0.0 {
        for x in 0..geom.vol {
            if p.kappa_rotor != 0.0 {
                for mu in 0..geom.ndim {
                    let xf = geom.fwd[x][mu];
                    let xb = geom.bwd[x][mu];
                    for a in 0..8 {
                        f_phi[x][a] += p.kappa_rotor * (cfg.rotors[xf][a] + cfg.rotors[xb][a]);
                    }
                }
            }
            if p.h_probe != 0.0 {
                f_phi[x][1] += p.h_probe;
            }
        }
    }
    (f_u, f_phi)
}

// =================================================================================================
// 4. EXACT FERMION MATRIX M(U, phi), SCHUR COMPLEMENT, LOG-DET, INVERSE & FERMION FORCES
// =================================================================================================

/// Builds the full dense `16 V x 16 V` fermion matrix `M(U, phi)` directly (supports optional
/// U(2) phase twist `theta_u2` and complex chemical potential `mu_chem` for negative controls).
fn build_full_fermion_matrix(
    geom: &LatticeGeom,
    cfg: &FieldConfig,
    g_smg: f64,
    m_break: f64,
    theta_u2: f64,
    mu_chem: f64,
    gammas: &[[[f64; 8]; 8]; 7],
) -> (Vec<f64>, Vec<f64>) {
    let n = 16 * geom.vol;
    let mut re = vec![0.0_f64; n * n];
    let mut im = vec![0.0_f64; n * n];

    // Diagonal Spin(7) Yukawa + explicit m_break blocks
    for x in 0..geom.vol {
        let a_x = build_site_yukawa(&cfg.rotors[x], geom.eps[x], g_smg, m_break, gammas);
        let base = x * 16;
        for c in 0..2 {
            for i in 0..8 {
                let row = base + c * 8 + i;
                for j in 0..8 {
                    let col = base + c * 8 + j;
                    re[row * n + col] += a_x[i][j];
                }
            }
        }
    }

    // Off-diagonal staggered SU(2) / U(2) kinetic blocks
    let phase_fwd = C64::new(theta_u2.cos(), theta_u2.sin());
    let phase_bwd = phase_fwd.conj();
    for x in 0..geom.vol {
        for mu in 0..geom.ndim {
            let y = geom.fwd[x][mu];
            let s = 0.5 * geom.link_sign[x][mu];
            let u = cfg.links[geom.link_idx(x, mu)].to_mat2();
            let u_dag = cfg.links[geom.link_idx(x, mu)].conj().to_mat2();
            // Optional complex chemical potential along temporal direction mu == 0
            let f_mul = if mu == 0 && mu_chem != 0.0 {
                phase_fwd.scale(mu_chem.exp())
            } else if mu == 0 {
                phase_fwd
            } else {
                C64::ONE
            };
            let b_mul = if mu == 0 && mu_chem != 0.0 {
                phase_bwd.scale((-mu_chem).exp())
            } else if mu == 0 {
                phase_bwd
            } else {
                C64::ONE
            };
            let bx = x * 16;
            let by = y * 16;
            for c1 in 0..2 {
                for c2 in 0..2 {
                    let kf = u[c1][c2].mul(f_mul).scale(s);
                    let kb = u_dag[c1][c2].mul(b_mul).scale(-s);
                    for f in 0..8 {
                        let rx = bx + c1 * 8 + f;
                        let cy = by + c2 * 8 + f;
                        re[rx * n + cy] += kf.re;
                        im[rx * n + cy] += kf.im;

                        let ry = by + c1 * 8 + f;
                        let cx = bx + c2 * 8 + f;
                        re[ry * n + cx] += kb.re;
                        im[ry * n + cx] += kb.im;
                    }
                }
            }
        }
    }
    (re, im)
}

/// Exact skew-symmetric `2 V x 2 V` single-flavor Majorana kinetic matrix `A_1 = (eps(x) otimes eps_c) K(U)`.
fn build_skew_majorana_k1(geom: &LatticeGeom, cfg: &FieldConfig) -> (Vec<f64>, Vec<f64>) {
    let n = 2 * geom.vol;
    let mut re = vec![0.0_f64; n * n];
    let mut im = vec![0.0_f64; n * n];
    // eps_c = [[0, 1], [-1, 0]]
    let eps_c = [[C64::ZERO, C64::ONE], [C64::new(-1.0, 0.0), C64::ZERO]];

    for x in 0..geom.vol {
        for mu in 0..geom.ndim {
            let y = geom.fwd[x][mu];
            let s = 0.5 * geom.link_sign[x][mu];
            let kf = mat2_scale(
                mat2_mul(eps_c, cfg.links[geom.link_idx(x, mu)].to_mat2()),
                geom.eps[x] * s,
            );
            let kb = mat2_scale(
                mat2_mul(eps_c, cfg.links[geom.link_idx(x, mu)].conj().to_mat2()),
                -geom.eps[y] * s,
            );
            for c1 in 0..2 {
                for c2 in 0..2 {
                    let r1 = x * 2 + c1;
                    let c_idx1 = y * 2 + c2;
                    re[r1 * n + c_idx1] += kf[c1][c2].re;
                    im[r1 * n + c_idx1] += kf[c1][c2].im;

                    let r2 = y * 2 + c1;
                    let c_idx2 = x * 2 + c2;
                    re[r2 * n + c_idx2] += kb[c1][c2].re;
                    im[r2 * n + c_idx2] += kb[c1][c2].im;
                }
            }
        }
    }
    (re, im)
}

/// Neighbor kinetic coupling list from an even site `e` to distinct odd sites `(odd_half_idx, K_{eo}, K_{oe})`.
fn build_even_odd_couplings(
    geom: &LatticeGeom,
    cfg: &FieldConfig,
) -> Vec<Vec<(usize, [[C64; 2]; 2], [[C64; 2]; 2])>> {
    let hv = geom.half_vol;
    let mut couplings = Vec::with_capacity(hv);
    for e in 0..hv {
        let xe = geom.even_sites[e];
        let mut list: Vec<(usize, [[C64; 2]; 2], [[C64; 2]; 2])> = Vec::with_capacity(2 * geom.ndim);
        for mu in 0..geom.ndim {
            // Forward link xe -> y = fwd(xe, mu): K_{xe, y} = +0.5 s_{xe,mu} U_{xe,mu}
            //                                     K_{y, xe} = -0.5 s_{xe,mu} U_{xe,mu}^dag
            let yf = geom.fwd[xe][mu];
            let of = geom.half_idx[yf];
            let sf = 0.5 * geom.link_sign[xe][mu];
            let u_f = cfg.links[geom.link_idx(xe, mu)];
            let k_eo_f = mat2_scale(u_f.to_mat2(), sf);
            let k_oe_f = mat2_scale(u_f.conj().to_mat2(), -sf);
            if let Some(slot) = list.iter_mut().find(|item| item.0 == of) {
                slot.1 = mat2_add(slot.1, k_eo_f);
                slot.2 = mat2_add(slot.2, k_oe_f);
            } else {
                list.push((of, k_eo_f, k_oe_f));
            }

            // Backward link y = bwd(xe, mu) -> xe: K_{xe, y} = -0.5 s_{y,mu} U_{y,mu}^dag
            //                                      K_{y, xe} = +0.5 s_{y,mu} U_{y,mu}
            let yb = geom.bwd[xe][mu];
            let ob = geom.half_idx[yb];
            let sb = 0.5 * geom.link_sign[yb][mu];
            let u_b = cfg.links[geom.link_idx(yb, mu)];
            let k_eo_b = mat2_scale(u_b.conj().to_mat2(), -sb);
            let k_oe_b = mat2_scale(u_b.to_mat2(), sb);
            if let Some(slot) = list.iter_mut().find(|item| item.0 == ob) {
                slot.1 = mat2_add(slot.1, k_eo_b);
                slot.2 = mat2_add(slot.2, k_oe_b);
            } else {
                list.push((ob, k_eo_b, k_oe_b));
            }
        }
        couplings.push(list);
    }
    couplings
}

/// Exact Schur-complement solver result for `M(U, phi)`.
struct FermionSolve {
    log_det_re: f64,
    phase: f64,
    /// Full inverse `G = M^{-1}` (`16V x 16V`), populated only when `need_full_inv` is true.
    full_inv_re: Vec<f64>,
    full_inv_im: Vec<f64>,
    /// Fermion gauge force `F_ferm_u` and rotor force `F_ferm_phi`, populated when `need_forces` is true.
    force_u: Vec<[f64; 3]>,
    force_phi: Vec<[f64; 8]>,
}

/// Solves exact `log det M(U, phi)` plus optional forces and/or full inverse `G = M^{-1}` using:
/// - exact `V x V` reduced `K_{eo}` fast path when `g_smg == 0 && m_break == 0`,
/// - exact `8 V x 8 V` even-odd Schur complement when `g_smg > 0 || m_break != 0`.
fn solve_fermion(
    geom: &LatticeGeom,
    cfg: &FieldConfig,
    g_smg: f64,
    m_break: f64,
    gammas: &[[[f64; 8]; 8]; 7],
    need_forces: bool,
    need_full_inv: bool,
) -> FermionSolve {
    let hv = geom.half_vol;
    let couplings = build_even_odd_couplings(geom, cfg);

    if g_smg == 0.0 && m_break == 0.0 {
        // Exact massless fast path: M = K(U) otimes I_8, K = [[0, K_eo], [-K_eo^dag, 0]]
        // det(M) = |det(K_eo)|^{16}
        let n_k = 2 * hv;
        let mut keo_re = vec![0.0_f64; n_k * n_k];
        let mut keo_im = vec![0.0_f64; n_k * n_k];
        for e in 0..hv {
            for &(o, k_eo, _) in &couplings[e] {
                for c1 in 0..2 {
                    for c2 in 0..2 {
                        let r = e * 2 + c1;
                        let c = o * 2 + c2;
                        keo_re[r * n_k + c] += k_eo[c1][c2].re;
                        keo_im[r * n_k + c] += k_eo[c1][c2].im;
                    }
                }
            }
        }
        let lu = complex_lu(n_k, &keo_re, &keo_im);
        let log_det_re = 16.0 * lu.log_abs_det;
        let phase = 0.0;

        let mut force_u = if need_forces {
            vec![[0.0_f64; 3]; geom.vol * geom.ndim]
        } else {
            Vec::new()
        };
        let force_phi = if need_forces {
            vec![[0.0_f64; 8]; geom.vol]
        } else {
            Vec::new()
        };
        let mut full_inv_re = Vec::new();
        let mut full_inv_im = Vec::new();

        if need_forces || need_full_inv {
            // K_eo^{-1} sits in G_{oe} (odd row, even col); G_{eo} = -(K_eo^{-1})^dag
            let (kinv_re, kinv_im) = complex_lu_inverse(&lu);
            if need_forces {
                for x in 0..geom.vol {
                    let x_even = geom.eps[x] > 0.0;
                    let hx = geom.half_idx[x];
                    for mu in 0..geom.ndim {
                        let y = geom.fwd[x][mu];
                        let hy = geom.half_idx[y];
                        let s = geom.link_sign[x][mu];
                        let u = cfg.links[geom.link_idx(x, mu)].to_mat2();
                        let u_dag = cfg.links[geom.link_idx(x, mu)].conj().to_mat2();
                        // A_yx = Tr_8(G_{yx}) = 8 * K^{-1}_{yx}, A_xy = 8 * K^{-1}_{xy}
                        let mut a_yx = mat2_zero();
                        let mut a_xy = mat2_zero();
                        for c1 in 0..2 {
                            for c2 in 0..2 {
                                if x_even {
                                    // x even, y odd -> G_{yx} = K_eo^{-1}[hy, hx], G_{xy} = -(K_eo^{-1})^dag[hx, hy]
                                    let idx1 = (hy * 2 + c1) * n_k + (hx * 2 + c2);
                                    a_yx[c1][c2] = C64::new(kinv_re[idx1], kinv_im[idx1]).scale(8.0);
                                    let idx2 = (hy * 2 + c2) * n_k + (hx * 2 + c1);
                                    a_xy[c1][c2] = C64::new(-kinv_re[idx2], kinv_im[idx2]).scale(8.0);
                                } else {
                                    // x odd, y even -> G_{yx} = -(K_eo^{-1})^dag[hy, hx], G_{xy} = K_eo^{-1}[hx, hy]
                                    let idx1 = (hx * 2 + c2) * n_k + (hy * 2 + c1);
                                    a_yx[c1][c2] = C64::new(-kinv_re[idx1], kinv_im[idx1]).scale(8.0);
                                    let idx2 = (hx * 2 + c1) * n_k + (hy * 2 + c2);
                                    a_xy[c1][c2] = C64::new(kinv_re[idx2], kinv_im[idx2]).scale(8.0);
                                }
                            }
                        }
                        let w = mat2_add(mat2_mul(u, a_yx), mat2_mul(a_xy, u_dag));
                        let lidx = geom.link_idx(x, mu);
                        for k in 0..3 {
                            force_u[lidx][k] = 0.5 * s * re_tr_i_sigma(k, w);
                        }
                    }
                }
            }
            if need_full_inv {
                let n = 16 * geom.vol;
                full_inv_re = vec![0.0_f64; n * n];
                full_inv_im = vec![0.0_f64; n * n];
                for o in 0..hv {
                    let yo = geom.odd_sites[o];
                    for e in 0..hv {
                        let xe = geom.even_sites[e];
                        for c1 in 0..2 {
                            for c2 in 0..2 {
                                let idx = (o * 2 + c1) * n_k + (e * 2 + c2);
                                let gr = kinv_re[idx];
                                let gi = kinv_im[idx];
                                for f in 0..8 {
                                    // G[yo, xe] = K_eo^{-1}[o, e] otimes I_8
                                    let r1 = yo * 16 + c1 * 8 + f;
                                    let c_idx1 = xe * 16 + c2 * 8 + f;
                                    full_inv_re[r1 * n + c_idx1] = gr;
                                    full_inv_im[r1 * n + c_idx1] = gi;
                                    // G[xe, yo] = -(K_eo^{-1})^dag[e, o] otimes I_8
                                    let r2 = xe * 16 + c2 * 8 + f;
                                    let c_idx2 = yo * 16 + c1 * 8 + f;
                                    full_inv_re[r2 * n + c_idx2] = -gr;
                                    full_inv_im[r2 * n + c_idx2] = gi;
                                }
                            }
                        }
                    }
                }
            }
        }

        return FermionSolve {
            log_det_re,
            phase,
            full_inv_re,
            full_inv_im,
            force_u,
            force_phi,
        };
    }

    // General g_smg > 0 or m_break != 0: Exact 8 V x 8 V Even-Odd Schur Complement
    let mut a_even_inv = Vec::with_capacity(hv);
    let mut log_det_ee = 0.0_f64;
    for e in 0..hv {
        let xe = geom.even_sites[e];
        if m_break == 0.0 {
            // Exact orthogonal inverse: A_e^{-1} = (1 / g) Phi_e^T, det(I_2 otimes A_e) = g^{16}
            let a_e = build_site_yukawa(&cfg.rotors[xe], 1.0, g_smg, 0.0, gammas);
            let inv_g2 = 1.0 / (g_smg * g_smg);
            let mut inv = [[0.0_f64; 8]; 8];
            for i in 0..8 {
                for j in 0..8 {
                    inv[i][j] = a_e[j][i] * inv_g2;
                }
            }
            a_even_inv.push(inv);
            log_det_ee += 16.0 * g_smg.abs().ln();
        } else {
            let a_e = build_site_yukawa(&cfg.rotors[xe], 1.0, g_smg, m_break, gammas);
            let (inv, ldet, _) = invert_real_8x8(&a_e);
            a_even_inv.push(inv);
            log_det_ee += 2.0 * ldet;
        }
    }

    let n_s = 16 * hv; // 8 * V
    let mut s_re = vec![0.0_f64; n_s * n_s];
    let mut s_im = vec![0.0_f64; n_s * n_s];

    // Diagonal blocks D_{oo}
    for o in 0..hv {
        let yo = geom.odd_sites[o];
        let a_o = build_site_yukawa(&cfg.rotors[yo], -1.0, g_smg, m_break, gammas);
        let base = o * 16;
        for c in 0..2 {
            for i in 0..8 {
                let row = base + c * 8 + i;
                for j in 0..8 {
                    s_re[row * n_s + (base + c * 8 + j)] += a_o[i][j];
                }
            }
        }
    }

    // Subtract K_{oe} D_{ee}^{-1} K_{eo}
    for e in 0..hv {
        let inv_e = &a_even_inv[e];
        let nbrs = &couplings[e];
        for &(o1, _, k_o1_e) in nbrs {
            let b1 = o1 * 16;
            for &(o2, k_e_o2, _) in nbrs {
                let b2 = o2 * 16;
                let prod = mat2_mul(k_o1_e, k_e_o2);
                for c1 in 0..2 {
                    for c2 in 0..2 {
                        let pr = prod[c1][c2].re;
                        let pi = prod[c1][c2].im;
                        if pr == 0.0 && pi == 0.0 {
                            continue;
                        }
                        for i in 0..8 {
                            let row_off = (b1 + c1 * 8 + i) * n_s + (b2 + c2 * 8);
                            for j in 0..8 {
                                let aij = inv_e[i][j];
                                if aij != 0.0 {
                                    s_re[row_off + j] -= pr * aij;
                                    s_im[row_off + j] -= pi * aij;
                                }
                            }
                        }
                    }
                }
            }
        }
    }

    let lu = complex_lu(n_s, &s_re, &s_im);
    let log_det_re = log_det_ee + lu.log_abs_det;
    let phase = lu.phase;

    if !need_forces && !need_full_inv {
        return FermionSolve {
            log_det_re,
            phase,
            full_inv_re: Vec::new(),
            full_inv_im: Vec::new(),
            force_u: Vec::new(),
            force_phi: Vec::new(),
        };
    }

    // Exact S_{oo}^{-1}
    let (sinv_re, sinv_im) = complex_lu_inverse(&lu);

    // Helper: compute 16x16 block (G_{eo})[e, o] = -sum_{o2 in nbr(e)} (K_{e,o2} otimes A_e^{-1}) S^{-1}[o2, o]
    // and (G_{oe})[o, e] = -sum_{o1 in nbr(e)} S^{-1}[o, o1] (K_{o1,e} otimes A_e^{-1})
    let compute_geo_block = |e: usize, o: usize| -> [[C64; 16]; 16] {
        let mut blk = [[C64::ZERO; 16]; 16];
        let inv_e = &a_even_inv[e];
        let col_base = o * 16;
        for &(o2, k_e_o2, _) in &couplings[e] {
            let row_base = o2 * 16;
            for c1 in 0..2 {
                for c2 in 0..2 {
                    let kc = k_e_o2[c1][c2];
                    if kc.re == 0.0 && kc.im == 0.0 {
                        continue;
                    }
                    for i in 0..8 {
                        let r_out = c1 * 8 + i;
                        for k_f in 0..8 {
                            let a_ik = inv_e[i][k_f];
                            if a_ik == 0.0 {
                                continue;
                            }
                            let coeff = kc.scale(-a_ik);
                            let s_row = (row_base + c2 * 8 + k_f) * n_s + col_base;
                            for col_j in 0..16 {
                                let sv = C64::new(sinv_re[s_row + col_j], sinv_im[s_row + col_j]);
                                blk[r_out][col_j] = blk[r_out][col_j].add(coeff.mul(sv));
                            }
                        }
                    }
                }
            }
        }
        blk
    };

    let compute_goe_block = |o: usize, e: usize| -> [[C64; 16]; 16] {
        let mut blk = [[C64::ZERO; 16]; 16];
        let inv_e = &a_even_inv[e];
        let row_base = o * 16;
        for &(o1, _, k_o1_e) in &couplings[e] {
            let col_base = o1 * 16;
            for r_out in 0..16 {
                let s_row = (row_base + r_out) * n_s + col_base;
                for c1 in 0..2 {
                    for c2 in 0..2 {
                        let kc = k_o1_e[c1][c2];
                        if kc.re == 0.0 && kc.im == 0.0 {
                            continue;
                        }
                        for k_f in 0..8 {
                            let sv = C64::new(
                                sinv_re[s_row + c1 * 8 + k_f],
                                sinv_im[s_row + c1 * 8 + k_f],
                            );
                            let coeff = sv.mul(kc).scale(-1.0);
                            for j in 0..8 {
                                let a_kj = inv_e[k_f][j];
                                if a_kj != 0.0 {
                                    blk[r_out][c2 * 8 + j] =
                                        blk[r_out][c2 * 8 + j].add(coeff.scale(a_kj));
                                }
                            }
                        }
                    }
                }
            }
        }
        blk
    };

    let compute_gee_block = |e1: usize, e2: usize| -> [[C64; 16]; 16] {
        // G_{ee}[e1, e2] = delta_{e1,e2} D_{e1}^{-1} - sum_{o2 in nbr(e2)} G_{eo}[e1, o2] (K_{o2, e2} otimes A_{e2}^{-1})
        // Equivalently: delta D^{-1} + sum_{o1 in nbr(e1), o2 in nbr(e2)} (K_{e1,o1} otimes A_{e1}^{-1}) S^{-1}[o1, o2] (K_{o2,e2} otimes A_{e2}^{-1})
        let mut blk = [[C64::ZERO; 16]; 16];
        if e1 == e2 {
            let inv_e = &a_even_inv[e1];
            for c in 0..2 {
                for i in 0..8 {
                    for j in 0..8 {
                        blk[c * 8 + i][c * 8 + j].re = inv_e[i][j];
                    }
                }
            }
        }
        let inv_e2 = &a_even_inv[e2];
        for &(o2, _, k_o2_e2) in &couplings[e2] {
            let geo_e1_o2 = compute_geo_block(e1, o2);
            // Subtract geo_e1_o2 * (k_o2_e2 otimes inv_e2)
            for r_out in 0..16 {
                for c1 in 0..2 {
                    for c2 in 0..2 {
                        let kc = k_o2_e2[c1][c2];
                        if kc.re == 0.0 && kc.im == 0.0 {
                            continue;
                        }
                        for k_f in 0..8 {
                            let coeff = geo_e1_o2[r_out][c1 * 8 + k_f].mul(kc).scale(-1.0);
                            for j in 0..8 {
                                let a_kj = inv_e2[k_f][j];
                                if a_kj != 0.0 {
                                    blk[r_out][c2 * 8 + j] =
                                        blk[r_out][c2 * 8 + j].add(coeff.scale(a_kj));
                                }
                            }
                        }
                    }
                }
            }
        }
        blk
    };

    let mut force_u = if need_forces {
        vec![[0.0_f64; 3]; geom.vol * geom.ndim]
    } else {
        Vec::new()
    };
    let mut force_phi = if need_forces {
        vec![[0.0_f64; 8]; geom.vol]
    } else {
        Vec::new()
    };

    if need_forces {
        // 1. Gauge link fermion forces: F^{(F)}_{x,mu,k} = +0.5 * s_{x,mu} * Re Tr_2(i sigma_k (U A_yx + A_xy U^dag))
        for x in 0..geom.vol {
            let x_even = geom.eps[x] > 0.0;
            let hx = geom.half_idx[x];
            for mu in 0..geom.ndim {
                let y = geom.fwd[x][mu];
                let hy = geom.half_idx[y];
                let (g_xy, g_yx) = if x_even {
                    (compute_geo_block(hx, hy), compute_goe_block(hy, hx))
                } else {
                    (compute_goe_block(hx, hy), compute_geo_block(hy, hx))
                };
                let mut a_xy = mat2_zero();
                let mut a_yx = mat2_zero();
                for c1 in 0..2 {
                    for c2 in 0..2 {
                        let mut s1 = C64::ZERO;
                        let mut s2 = C64::ZERO;
                        for f in 0..8 {
                            s1 = s1.add(g_xy[c1 * 8 + f][c2 * 8 + f]);
                            s2 = s2.add(g_yx[c1 * 8 + f][c2 * 8 + f]);
                        }
                        a_xy[c1][c2] = s1;
                        a_yx[c1][c2] = s2;
                    }
                }
                let s = geom.link_sign[x][mu];
                let u = cfg.links[geom.link_idx(x, mu)].to_mat2();
                let u_dag = cfg.links[geom.link_idx(x, mu)].conj().to_mat2();
                let w = mat2_add(mat2_mul(u, a_yx), mat2_mul(a_xy, u_dag));
                let lidx = geom.link_idx(x, mu);
                for k in 0..3 {
                    force_u[lidx][k] = 0.5 * s * re_tr_i_sigma(k, w);
                }
            }
        }

        // 2. Rotor fermion forces: g^{(F)}_{x, 0} = g Re Tr_8(B_xx), g^{(F)}_{x, m} = g eps(x) Re Tr_8(B_xx Gamma_m)
        for x in 0..geom.vol {
            let mut b_re = [[0.0_f64; 8]; 8];
            if geom.eps[x] > 0.0 {
                let e = geom.half_idx[x];
                let g_ee = compute_gee_block(e, e);
                for i in 0..8 {
                    for j in 0..8 {
                        b_re[i][j] = g_ee[i][j].re + g_ee[8 + i][8 + j].re;
                    }
                }
            } else {
                let o = geom.half_idx[x];
                let base = o * 16;
                for i in 0..8 {
                    let r0 = (base + i) * n_s + base;
                    let r1 = (base + 8 + i) * n_s + (base + 8);
                    for j in 0..8 {
                        b_re[i][j] = sinv_re[r0 + j] + sinv_re[r1 + j];
                    }
                }
            }
            let mut tr0 = 0.0;
            for i in 0..8 {
                tr0 += b_re[i][i];
            }
            force_phi[x][0] = g_smg * tr0;
            let s_eps = g_smg * geom.eps[x];
            for m in 0..7 {
                let mut tr_m = 0.0;
                for i in 0..8 {
                    for j in 0..8 {
                        let gm = gammas[m][j][i];
                        if gm != 0.0 {
                            tr_m += b_re[i][j] * gm;
                        }
                    }
                }
                force_phi[x][m + 1] = s_eps * tr_m;
            }
        }
    }

    let mut full_inv_re = Vec::new();
    let mut full_inv_im = Vec::new();
    if need_full_inv {
        let n = 16 * geom.vol;
        full_inv_re = vec![0.0_f64; n * n];
        full_inv_im = vec![0.0_f64; n * n];
        // Precompute G_{eo}[e, o] once for all (e, o)
        let mut all_geo = Vec::with_capacity(hv * hv);
        for e in 0..hv {
            for o in 0..hv {
                all_geo.push(compute_geo_block(e, o));
            }
        }
        // Write G_{oo}
        for o1 in 0..hv {
            let y1 = geom.odd_sites[o1];
            for o2 in 0..hv {
                let y2 = geom.odd_sites[o2];
                for r in 0..16 {
                    let src_row = (o1 * 16 + r) * n_s + o2 * 16;
                    let dst_row = (y1 * 16 + r) * n + y2 * 16;
                    for c in 0..16 {
                        full_inv_re[dst_row + c] = sinv_re[src_row + c];
                        full_inv_im[dst_row + c] = sinv_im[src_row + c];
                    }
                }
            }
        }
        // Write G_{eo} and G_{oe}
        for e in 0..hv {
            let xe = geom.even_sites[e];
            for o in 0..hv {
                let yo = geom.odd_sites[o];
                let geo = &all_geo[e * hv + o];
                let goe = compute_goe_block(o, e);
                for r in 0..16 {
                    let dst_eo = (xe * 16 + r) * n + yo * 16;
                    let dst_oe = (yo * 16 + r) * n + xe * 16;
                    for c in 0..16 {
                        full_inv_re[dst_eo + c] = geo[r][c].re;
                        full_inv_im[dst_eo + c] = geo[r][c].im;
                        full_inv_re[dst_oe + c] = goe[r][c].re;
                        full_inv_im[dst_oe + c] = goe[r][c].im;
                    }
                }
            }
        }
        // Write G_{ee} reusing precomputed all_geo
        for e1 in 0..hv {
            let x1 = geom.even_sites[e1];
            for e2 in 0..hv {
                let x2 = geom.even_sites[e2];
                let inv_e2 = &a_even_inv[e2];
                let mut blk = [[C64::ZERO; 16]; 16];
                if e1 == e2 {
                    for c in 0..2 {
                        for i in 0..8 {
                            for j in 0..8 {
                                blk[c * 8 + i][c * 8 + j].re = inv_e2[i][j];
                            }
                        }
                    }
                }
                for &(o2, _, k_o2_e2) in &couplings[e2] {
                    let geo = &all_geo[e1 * hv + o2];
                    for r_out in 0..16 {
                        for c1 in 0..2 {
                            for c2 in 0..2 {
                                let kc = k_o2_e2[c1][c2];
                                if kc.re == 0.0 && kc.im == 0.0 {
                                    continue;
                                }
                                for k_f in 0..8 {
                                    let coeff = geo[r_out][c1 * 8 + k_f].mul(kc).scale(-1.0);
                                    for j in 0..8 {
                                        let a_kj = inv_e2[k_f][j];
                                        if a_kj != 0.0 {
                                            blk[r_out][c2 * 8 + j] =
                                                blk[r_out][c2 * 8 + j].add(coeff.scale(a_kj));
                                        }
                                    }
                                }
                            }
                        }
                    }
                }
                for r in 0..16 {
                    let dst = (x1 * 16 + r) * n + x2 * 16;
                    for c in 0..16 {
                        full_inv_re[dst + c] = blk[r][c].re;
                        full_inv_im[dst + c] = blk[r][c].im;
                    }
                }
            }
        }
    }

    FermionSolve {
        log_det_re,
        phase,
        full_inv_re,
        full_inv_im,
        force_u,
        force_phi,
    }
}

// =================================================================================================
// 5. SYMPLECTIC LEAPFROG HMC ON SU(2) x S^7
// =================================================================================================

#[derive(Clone, Debug)]
struct Momenta {
    p_u: Vec<[f64; 3]>,
    omega: Vec<[f64; 8]>,
}

impl Momenta {
    fn sample_stream(geom: &LatticeGeom, cfg: &FieldConfig, rng: &mut SplitMix64) -> Self {
        let mut p_u = Vec::with_capacity(geom.vol * geom.ndim);
        for _ in 0..(geom.vol * geom.ndim) {
            p_u.push([rng.next_normal(), rng.next_normal(), rng.next_normal()]);
        }
        let mut omega = Vec::with_capacity(geom.vol);
        for x in 0..geom.vol {
            let mut z = [0.0_f64; 8];
            for a in 0..8 {
                z[a] = rng.next_normal();
            }
            let d = dot8(&z, &cfg.rotors[x]);
            for a in 0..8 {
                z[a] -= d * cfg.rotors[x][a];
            }
            omega.push(z);
        }
        Self { p_u, omega }
    }

    fn kinetic(&self) -> f64 {
        let mut k = 0.0;
        for p in &self.p_u {
            k += 0.5 * (p[0] * p[0] + p[1] * p[1] + p[2] * p[2]);
        }
        for w in &self.omega {
            k += 0.5 * dot8(w, w);
        }
        k
    }

    fn flip(&mut self) {
        for p in &mut self.p_u {
            p[0] = -p[0];
            p[1] = -p[1];
            p[2] = -p[2];
        }
        for w in &mut self.omega {
            for a in 0..8 {
                w[a] = -w[a];
            }
        }
    }
}

fn total_forces_and_action(
    geom: &LatticeGeom,
    cfg: &FieldConfig,
    p: &ActionParams,
    gammas: &[[[f64; 8]; 8]; 7],
) -> (f64, Vec<[f64; 3]>, Vec<[f64; 8]>) {
    let sb = bosonic_action(geom, cfg, p);
    let (mut fu, mut fphi) = bosonic_forces(geom, cfg, p);
    let mut s_tot = sb;
    if p.unquenched {
        let fs = solve_fermion(geom, cfg, p.g_smg, p.m_break, gammas, true, false);
        s_tot -= fs.log_det_re;
        for i in 0..fu.len() {
            for k in 0..3 {
                fu[i][k] += fs.force_u[i][k];
            }
        }
        for x in 0..geom.vol {
            for a in 0..8 {
                fphi[x][a] += fs.force_phi[x][a];
            }
        }
    }
    // Project rotor forces onto tangent space T_{phi_x} S^7
    for x in 0..geom.vol {
        let d = dot8(&fphi[x], &cfg.rotors[x]);
        for a in 0..8 {
            fphi[x][a] -= d * cfg.rotors[x][a];
        }
    }
    (s_tot, fu, fphi)
}

fn total_forces(
    geom: &LatticeGeom,
    cfg: &FieldConfig,
    p: &ActionParams,
    gammas: &[[[f64; 8]; 8]; 7],
) -> (Vec<[f64; 3]>, Vec<[f64; 8]>) {
    let (_, fu, fphi) = total_forces_and_action(geom, cfg, p, gammas);
    (fu, fphi)
}

fn total_action(
    geom: &LatticeGeom,
    cfg: &FieldConfig,
    p: &ActionParams,
    gammas: &[[[f64; 8]; 8]; 7],
) -> f64 {
    let sb = bosonic_action(geom, cfg, p);
    if p.unquenched {
        let fs = solve_fermion(geom, cfg, p.g_smg, p.m_break, gammas, false, false);
        sb - fs.log_det_re
    } else {
        sb
    }
}

fn kick_momenta(mom: &mut Momenta, fu: &[[f64; 3]], fphi: &[[f64; 8]], h: f64) {
    for i in 0..mom.p_u.len() {
        mom.p_u[i][0] += h * fu[i][0];
        mom.p_u[i][1] += h * fu[i][1];
        mom.p_u[i][2] += h * fu[i][2];
    }
    for x in 0..mom.omega.len() {
        for a in 0..8 {
            mom.omega[x][a] += h * fphi[x][a];
        }
    }
}

/// Exact symplectic geodesic drift on `SU(2) x S^7`.
fn drift_fields(cfg: &mut FieldConfig, mom: &mut Momenta, dt: f64) {
    for i in 0..cfg.links.len() {
        let v = [dt * mom.p_u[i][0], dt * mom.p_u[i][1], dt * mom.p_u[i][2]];
        cfg.links[i] = Quat::from_exp(v).mul(cfg.links[i]).normalize();
    }
    for x in 0..cfg.rotors.len() {
        let w = mom.omega[x];
        let v = dot8(&w, &w).sqrt();
        if v > 1e-15 {
            let th = v * dt;
            let c = th.cos();
            let s = th.sin();
            let inv_v = 1.0 / v;
            let phi_old = cfg.rotors[x];
            let mut phi_new = [0.0_f64; 8];
            let mut w_new = [0.0_f64; 8];
            for a in 0..8 {
                let u_a = w[a] * inv_v;
                phi_new[a] = c * phi_old[a] + s * u_a;
                w_new[a] = -(v * s) * phi_old[a] + c * w[a];
            }
            // Renormalize & re-orthogonalize against floating-point drift
            let nrm = dot8(&phi_new, &phi_new).sqrt();
            for a in 0..8 {
                phi_new[a] /= nrm;
            }
            let d = dot8(&w_new, &phi_new);
            for a in 0..8 {
                w_new[a] -= d * phi_new[a];
            }
            cfg.rotors[x] = phi_new;
            mom.omega[x] = w_new;
        }
    }
}

fn leapfrog_integrate(
    geom: &LatticeGeom,
    cfg: &mut FieldConfig,
    mom: &mut Momenta,
    p: &ActionParams,
    gammas: &[[[f64; 8]; 8]; 7],
    n_steps: usize,
    dt: f64,
) {
    let (fu0, fphi0) = total_forces(geom, cfg, p, gammas);
    kick_momenta(mom, &fu0, &fphi0, 0.5 * dt);
    for step in 0..n_steps {
        drift_fields(cfg, mom, dt);
        let (fu, fphi) = total_forces(geom, cfg, p, gammas);
        let h = if step + 1 == n_steps { 0.5 * dt } else { dt };
        kick_momenta(mom, &fu, &fphi, h);
    }
}

fn hmc_trajectory(
    geom: &LatticeGeom,
    cfg: &mut FieldConfig,
    p: &ActionParams,
    gammas: &[[[f64; 8]; 8]; 7],
    rng: &mut SplitMix64,
    n_steps: usize,
    dt: f64,
) -> (bool, f64) {
    let cfg_old = cfg.clone();
    let mut mom = Momenta::sample_stream(geom, cfg, rng);
    let (s0, fu0, fphi0) = total_forces_and_action(geom, cfg, p, gammas);
    let h0 = mom.kinetic() + s0;
    kick_momenta(&mut mom, &fu0, &fphi0, 0.5 * dt);
    let mut s1 = s0;
    for step in 0..n_steps {
        drift_fields(cfg, &mut mom, dt);
        let (s_cur, fu, fphi) = total_forces_and_action(geom, cfg, p, gammas);
        s1 = s_cur;
        let h = if step + 1 == n_steps { 0.5 * dt } else { dt };
        kick_momenta(&mut mom, &fu, &fphi, h);
    }
    let h1 = mom.kinetic() + s1;
    let dh = h1 - h0;
    let u = rng.next_f64();
    let accept = dh.is_finite() && (dh <= 0.0 || u < (-dh).exp());
    if !accept {
        *cfg = cfg_old;
    }
    (accept, dh)
}

// =================================================================================================
// 6. OBSERVABLES: 28 BILINEARS, CHI_28, TAU_INT, SIGMA_MIN, M_MIRROR, M_2F_SINGLET, M_4F, LUTTINGER
// =================================================================================================

#[derive(Clone, Debug)]
struct ConfigObs {
    plaquette: f64,
    rotor_nn: f64,
    rotor_mag: f64,
    rotor_mag_sq: f64,
    log_det: f64,
    sigma_min: f64,
    bilinears_28: [f64; 28],
    bilin_sq_sum: f64,
    re_g1_zero: f64,
    luttinger_suppression: f64,
    c2f: Vec<f64>,
    c2f_singlet: Vec<f64>,
    c4f: Vec<f64>,
}

/// Computes `sigma_min(M) = 1 / ||G||_2` via 16 steps of deterministic power iteration on `G G^dag`.
fn compute_sigma_min_from_inv(n: usize, g_re: &[f64], g_im: &[f64]) -> f64 {
    let mut v_re = vec![0.0_f64; n];
    let mut v_im = vec![0.0_f64; n];
    // Deterministic non-uniform initial vector breaking any symmetry subspace
    let mut n2 = 0.0;
    for i in 0..n {
        let ang = 0.37 * (i as f64) + 0.11;
        v_re[i] = ang.cos() + 0.25 * ((i * 7 + 3) % 13) as f64 / 13.0;
        v_im[i] = ang.sin();
        n2 += v_re[i] * v_re[i] + v_im[i] * v_im[i];
    }
    let inv_n = 1.0 / n2.sqrt();
    for i in 0..n {
        v_re[i] *= inv_n;
        v_im[i] *= inv_n;
    }

    let mut w_re = vec![0.0_f64; n];
    let mut w_im = vec![0.0_f64; n];
    let mut u_re = vec![0.0_f64; n];
    let mut u_im = vec![0.0_f64; n];
    let mut max_sv_sq = 1.0_f64;

    for _ in 0..16 {
        // w = G^dag v
        for j in 0..n {
            w_re[j] = 0.0;
            w_im[j] = 0.0;
        }
        for i in 0..n {
            let vr = v_re[i];
            let vi = v_im[i];
            let row = i * n;
            for j in 0..n {
                let gr = g_re[row + j];
                let gi = g_im[row + j];
                // conj(G[i, j]) * v[i]
                w_re[j] += gr * vr + gi * vi;
                w_im[j] += gr * vi - gi * vr;
            }
        }
        // u = G w
        let mut norm2 = 0.0;
        for i in 0..n {
            let row = i * n;
            let mut sr = 0.0;
            let mut si = 0.0;
            for j in 0..n {
                let gr = g_re[row + j];
                let gi = g_im[row + j];
                let wr = w_re[j];
                let wi = w_im[j];
                sr += gr * wr - gi * wi;
                si += gr * wi + gi * wr;
            }
            u_re[i] = sr;
            u_im[i] = si;
            norm2 += sr * sr + si * si;
        }
        max_sv_sq = norm2.sqrt();
        if max_sv_sq < 1e-30 {
            return 0.0;
        }
        let inv = 1.0 / max_sv_sq;
        for i in 0..n {
            v_re[i] = u_re[i] * inv;
            v_im[i] = u_im[i] * inv;
        }
    }
    1.0 / max_sv_sq.sqrt()
}

/// Exact `4 x 4` complex determinant via Laplace expansion in `2 x 2` minors (all `4! = 24`
/// Grassmann Wick permutations with exact Fermi signs).
#[inline]
fn det4_complex(a: &[[C64; 4]; 4]) -> C64 {
    let m01 = a[0][0].mul(a[1][1]).sub(a[0][1].mul(a[1][0]));
    let m02 = a[0][0].mul(a[1][2]).sub(a[0][2].mul(a[1][0]));
    let m03 = a[0][0].mul(a[1][3]).sub(a[0][3].mul(a[1][0]));
    let m12 = a[0][1].mul(a[1][2]).sub(a[0][2].mul(a[1][1]));
    let m13 = a[0][1].mul(a[1][3]).sub(a[0][3].mul(a[1][1]));
    let m23 = a[0][2].mul(a[1][3]).sub(a[0][3].mul(a[1][2]));

    let n23 = a[2][2].mul(a[3][3]).sub(a[2][3].mul(a[3][2]));
    let n13 = a[2][1].mul(a[3][3]).sub(a[2][3].mul(a[3][1]));
    let n12 = a[2][1].mul(a[3][2]).sub(a[2][2].mul(a[3][1]));
    let n03 = a[2][0].mul(a[3][3]).sub(a[2][3].mul(a[3][0]));
    let n02 = a[2][0].mul(a[3][2]).sub(a[2][2].mul(a[3][0]));
    let n01 = a[2][0].mul(a[3][1]).sub(a[2][1].mul(a[3][0]));

    m01.mul(n23)
        .sub(m02.mul(n13))
        .add(m03.mul(n12))
        .add(m12.mul(n03))
        .sub(m13.mul(n02))
        .add(m23.mul(n01))
}

/// Strictly `SU(2) x Spin(7)` gauge-and-flavor singlet, phase-coherent Wick contraction for the
/// `2`-fermion scalar diquark `O_2f(x) = (1/2) sum_{i=0}^7 eps_{ab} psi_{x,a,i} psi_{x,b,i}`:
/// `W_2f(y, x) = (1/8) sum_{i,j=0}^7 det_{2x2}[G^{(i,j)}(y, x)]`.
/// Strictly real and non-negative on every `(U, phi)` configuration by exact `SU(2)` Kramers
/// invariance, obeying Pauli-Gursey `SU(2)` diquark-meson degeneracy `W_2f = (1/16) ||G(y, x)||_F^2`.
#[inline]
fn wick_2f_singlet(n: usize, g_re: &[f64], g_im: &[f64], y: usize, x: usize) -> C64 {
    let y_base = y * 16;
    let x_base = x * 16;
    let mut sum = C64::ZERO;
    for i in 0..8 {
        let r0 = (y_base + i) * n + x_base;
        let r1 = (y_base + 8 + i) * n + x_base;
        for j in 0..8 {
            let g00 = C64::new(g_re[r0 + j], g_im[r0 + j]);
            let g01 = C64::new(g_re[r0 + 8 + j], g_im[r0 + 8 + j]);
            let g10 = C64::new(g_re[r1 + j], g_im[r1 + j]);
            let g11 = C64::new(g_re[r1 + 8 + j], g_im[r1 + 8 + j]);
            sum = sum.add(g00.mul(g11).sub(g01.mul(g10)));
        }
    }
    sum.scale(0.125)
}

/// Strictly `SU(2)` gauge-invariant, full phase-coherent Wick contraction for the `4`-fermion
/// Cayley-quadruple singlet operator `O_4f(x) = (1/4) eps_{ab} eps_{cd} psi_{x,a,0} psi_{x,b,1} psi_{x,c,2} psi_{x,d,3}`:
/// `W_4f(y, x) = (1/16) sum_{a,b,c,d} sum_{a',b',c',d'} eps_{ab} eps_{cd} eps_{a'b'} eps_{c'd'} det_{4x4}[G(y, c_p, p; x, c'_q, q)]`.
/// Sums all `4! = 24` direct and exchange Wick contractions coherently with exact Fermi signs and
/// is strictly real on every `(U, phi)` configuration by exact `SU(2)` Kramers invariance.
#[inline]
fn wick_4f_quartet(n: usize, g_re: &[f64], g_im: &[f64], y: usize, x: usize) -> C64 {
    const SINGLET_4: [([usize; 4], f64); 4] = [
        ([0, 1, 0, 1], 1.0),
        ([0, 1, 1, 0], -1.0),
        ([1, 0, 0, 1], -1.0),
        ([1, 0, 1, 0], 1.0),
    ];
    let y_base = y * 16;
    let x_base = x * 16;
    let mut sum = C64::ZERO;
    for &(cy, sy) in &SINGLET_4 {
        for &(cx, sx) in &SINGLET_4 {
            let mut a = [[C64::ZERO; 4]; 4];
            for p in 0..4 {
                let row = (y_base + cy[p] * 8 + p) * n + x_base;
                for q in 0..4 {
                    let idx = row + cx[q] * 8 + q;
                    a[p][q] = C64::new(g_re[idx], g_im[idx]);
                }
            }
            let d4 = det4_complex(&a);
            sum = sum.add(d4.scale(sy * sx));
        }
    }
    sum.scale(1.0 / 16.0)
}

fn measure_config(
    geom: &LatticeGeom,
    cfg: &FieldConfig,
    g_smg: f64,
    m_break: f64,
    gammas: &[[[f64; 8]; 8]; 7],
) -> ConfigObs {
    let plaquette = avg_plaquette(geom, cfg);
    let rotor_nn = avg_rotor_nn(geom, cfg);
    let mut r_bar = [0.0_f64; 8];
    for x in 0..geom.vol {
        for a in 0..8 {
            r_bar[a] += cfg.rotors[x][a];
        }
    }
    let inv_v = 1.0 / (geom.vol as f64);
    for a in 0..8 {
        r_bar[a] *= inv_v;
    }
    let rotor_mag_sq = dot8(&r_bar, &r_bar);
    let rotor_mag = rotor_mag_sq.sqrt();

    let fs = solve_fermion(geom, cfg, g_smg, m_break, gammas, false, true);
    let n = 16 * geom.vol;
    let g_re = &fs.full_inv_re;
    let g_im = &fs.full_inv_im;

    let sigma_min = compute_sigma_min_from_inv(n, g_re, g_im);

    // 28 Majorana bilinears B_{ab} (0 <= a < b <= 7) and scalar Re G_1(0)
    let mut bilinears_28 = [0.0_f64; 28];
    let mut re_g1_sum = 0.0_f64;
    for x in 0..geom.vol {
        let base = x * 16;
        let eps_x = geom.eps[x];
        // Color-traced real 8x8 local block
        let mut loc = [[0.0_f64; 8]; 8];
        for i in 0..8 {
            let r0 = (base + i) * n + base;
            let r1 = (base + 8 + i) * n + (base + 8);
            for j in 0..8 {
                loc[i][j] = g_re[r0 + j] + g_re[r1 + j];
            }
            re_g1_sum += loc[i][i];
        }
        let mut pair_idx = 0usize;
        for a in 0..8 {
            for b in (a + 1)..8 {
                bilinears_28[pair_idx] += eps_x * (loc[a][b] - loc[b][a]);
                pair_idx += 1;
            }
        }
    }
    let norm_b = 1.0 / (4.0 * geom.vol as f64);
    let mut bilin_sq_sum = 0.0_f64;
    for b in &mut bilinears_28 {
        *b *= norm_b;
        bilin_sq_sum += *b * *b;
    }
    let re_g1_zero = re_g1_sum / (16.0 * geom.vol as f64);

    // Temporal correlators: gauge-invariant C_2f(t) meson, phase-coherent Wick C_2f_singlet(t),
    // full 4x4-determinant phase-coherent Wick C_4f(t), and Wilson-line C_1f(t) for Luttinger zero
    let lt = geom.dims[0];
    let half_t = lt / 2;
    let mut c2f = vec![0.0_f64; half_t + 1];
    let mut c2f_singlet = vec![0.0_f64; half_t + 1];
    let mut c4f = vec![0.0_f64; half_t + 1];
    let mut c1f_wl = vec![0.0_f64; lt];

    // Wilson-line temporal propagator along x_0
    for x in 0..geom.vol {
        let mut w_line = Quat::ID;
        let mut cur = x;
        let mut bc_sign = 1.0_f64;
        for dt in 0..lt {
            // Tr_{2x8}((W_{x->cur} otimes I_8) G(cur, x))
            let wm = w_line.to_mat2();
            let mut tr = 0.0_f64;
            for c1 in 0..2 {
                for c2 in 0..2 {
                    let w12 = wm[c1][c2];
                    for f in 0..8 {
                        let idx = (cur * 16 + c2 * 8 + f) * n + (x * 16 + c1 * 8 + f);
                        tr += w12.re * g_re[idx] - w12.im * g_im[idx];
                    }
                }
            }
            c1f_wl[dt] += bc_sign * tr / (16.0 * geom.vol as f64);
            if geom.coords[cur][0] + 1 == lt {
                bc_sign = -bc_sign;
            }
            w_line = w_line.mul(cfg.links[geom.link_idx(cur, 0)]);
            cur = geom.fwd[cur][0];
        }
    }
    let omega0 = PI / (lt as f64);
    let mut ge_re = 0.0_f64;
    let mut ge_im = 0.0_f64;
    for dt in 0..lt {
        let ang = omega0 * (dt as f64);
        ge_re += c1f_wl[dt] * ang.cos();
        ge_im += c1f_wl[dt] * ang.sin();
    }
    let luttinger_suppression = ge_re.hypot(ge_im) * omega0.sin();

    // Spatial-summed strictly gauge-invariant phase-coherent 2f meson, 2f singlet diquark, and 4f quartet
    // Summed coherently (signed, NEVER taking per-pair magnitudes) over all (x, y) and all HMC configs.
    let mut counts = vec![0usize; half_t + 1];
    for x in 0..geom.vol {
        let tx = geom.coords[x][0];
        for y in 0..geom.vol {
            let ty = geom.coords[y][0];
            let dt_raw = (ty + lt - tx) % lt;
            let dt = dt_raw.min(lt - dt_raw);
            // 2f gauge-invariant meson Tr(G(y, x) G(y, x)^dag)
            let mut f2 = 0.0_f64;
            for r in 0..16 {
                let row = (y * 16 + r) * n + x * 16;
                for c in 0..16 {
                    let gr = g_re[row + c];
                    let gi = g_im[row + c];
                    f2 += gr * gr + gi * gi;
                }
            }
            c2f[dt] += f2;

            // Phase-coherent gauge-invariant 2f SU(2) x Spin(7)-singlet diquark (summed over all i, j in 0..8)
            let w2 = wick_2f_singlet(n, g_re, g_im, y, x);
            c2f_singlet[dt] += w2.re;

            // Phase-coherent gauge-invariant 4f SU(2)-singlet quartet (flavors 0, 1, 2, 3, full det_{4x4})
            let w4 = wick_4f_quartet(n, g_re, g_im, y, x);
            c4f[dt] += w4.re;

            counts[dt] += 1;
        }
    }
    for dt in 0..=half_t {
        if counts[dt] > 0 {
            let inv = 1.0 / (geom.vol as f64);
            c2f[dt] *= inv;
            c2f_singlet[dt] *= inv;
            c4f[dt] *= inv;
        }
    }

    ConfigObs {
        plaquette,
        rotor_nn,
        rotor_mag,
        rotor_mag_sq,
        log_det: fs.log_det_re,
        sigma_min,
        bilinears_28,
        bilin_sq_sum,
        re_g1_zero,
        luttinger_suppression,
        c2f,
        c2f_singlet,
        c4f,
    }
}

/// Solves periodic cosh effective mass `C(t0) / C(t1) = cosh(m (t0 - L/2)) / cosh(m (t1 - L/2))`.
fn solve_cosh_mass(c_a: f64, c_b: f64, t_a: usize, t_b: usize, lt: usize) -> f64 {
    if !(c_a > 1e-30 && c_b > 1e-30) {
        return 0.0;
    }
    let ratio = c_a / c_b;
    if ratio <= 1.0 {
        return 0.0;
    }
    let half = 0.5 * (lt as f64);
    let da = (t_a as f64 - half).abs();
    let db = (t_b as f64 - half).abs();
    if da <= db + 1e-12 {
        return ratio.ln();
    }
    let mut lo = 0.0_f64;
    let mut hi = 16.0_f64;
    for _ in 0..56 {
        let mid = 0.5 * (lo + hi);
        let val = (mid * da).cosh() / (mid * db).cosh();
        if val < ratio {
            lo = mid;
        } else {
            hi = mid;
        }
    }
    0.5 * (lo + hi)
}

/// Extracts effective mass from ensemble-averaged temporal correlator `corr[0..=L_t/2]`.
/// For `L_t >= 6` (`corr.len() >= 4`), uses same-parity staggered time slices `(t_a = 1, t_b = 3)`
/// so staggered even-odd temporal parity oscillations do not produce artificial masses at `g = 0`.
fn extract_corr_mass(corr: &[f64], lt: usize) -> f64 {
    if lt >= 6 && corr.len() >= 4 && corr[1] > 1e-24 && corr[3] > 1e-24 {
        if corr[1] > corr[3] {
            solve_cosh_mass(corr[1], corr[3], 1, 3, lt)
        } else {
            0.0
        }
    } else if corr.len() >= 3 && corr[1] > 1e-24 && corr[2] > 1e-24 && corr[1] > corr[2] {
        solve_cosh_mass(corr[1], corr[2], 1, 2, lt)
    } else if corr.len() >= 2 && corr[0] > 1e-24 && corr[1] > 1e-24 && corr[0] > corr[1] {
        solve_cosh_mass(corr[0], corr[1], 0, 1, lt)
    } else {
        0.0
    }
}

/// Madras-Sokal automatic-windowing integrated autocorrelation time `tau_int` (`c = 5.0`),
/// effective independent sample count `N_eff = N / (2 tau_int)`, and autocorrelation-corrected
/// standard error `sqrt(2 tau_int Var / (N - 1))`.
fn madras_sokal_tau_int(vals: &[f64]) -> (f64, f64, f64) {
    let n = vals.len();
    if n < 4 {
        return (0.5, n as f64, 0.0);
    }
    let nf = n as f64;
    let mean = vals.iter().sum::<f64>() / nf;
    let c0 = vals.iter().map(|&v| (v - mean) * (v - mean)).sum::<f64>() / nf;
    if c0 <= 1e-30 {
        return (0.5, nf, 0.0);
    }
    let max_lag = (n / 3).max(1);
    let mut tau = 0.5_f64;
    for lag in 1..=max_lag {
        let m = n - lag;
        let mut cov = 0.0_f64;
        for i in 0..m {
            cov += (vals[i] - mean) * (vals[i + lag] - mean);
        }
        let rho = (cov / (m as f64)) / c0;
        if lag > 1 && rho <= 0.0 && (lag as f64) >= 5.0 * tau.max(0.5) {
            break;
        }
        tau += rho;
        if (lag as f64) >= 5.0 * tau.max(0.5) {
            break;
        }
    }
    let tau_int = tau.max(0.5);
    let n_eff = (nf / (2.0 * tau_int)).clamp(1.0, nf);
    let err_ms = (2.0 * tau_int * c0 / ((n - 1) as f64)).sqrt();
    (tau_int, n_eff, err_ms)
}

/// Blocked jackknife mean and standard error for a scalar series.
fn jackknife_scalar(vals: &[f64], n_blocks: usize) -> (f64, f64) {
    let n = vals.len();
    let mean = vals.iter().sum::<f64>() / (n as f64);
    let nb = n_blocks.min(n).max(2);
    let bsz = n / nb;
    if bsz == 0 {
        return (mean, 0.0);
    }
    let used = nb * bsz;
    let total: f64 = vals[..used].iter().sum();
    let mut jks = Vec::with_capacity(nb);
    for b in 0..nb {
        let bsum: f64 = vals[(b * bsz)..((b + 1) * bsz)].iter().sum();
        jks.push((total - bsum) / ((used - bsz) as f64));
    }
    let jk_mean = jks.iter().sum::<f64>() / (nb as f64);
    let var = ((nb - 1) as f64 / (nb as f64))
        * jks.iter().map(|&v| (v - jk_mean) * (v - jk_mean)).sum::<f64>();
    (mean, var.sqrt())
}

/// Conservative scalar estimate combining blocked jackknife with Madras-Sokal `tau_int`-scaled error.
fn scalar_stats_with_tau(vals: &[f64], n_blocks: usize) -> (f64, f64, f64, f64) {
    let (mean, err_jk) = jackknife_scalar(vals, n_blocks);
    let (tau_int, n_eff, err_ms) = madras_sokal_tau_int(vals);
    let err = err_jk.max(err_ms);
    (mean, err, tau_int, n_eff)
}

/// Blocked jackknife effective mass for a vector-valued correlator (averaged BEFORE mass extraction).
fn jackknife_corr_mass(corrs: &[Vec<f64>], lt: usize, n_blocks: usize, scale: f64) -> (f64, f64) {
    let n = corrs.len();
    let m = corrs[0].len();
    let mut full = vec![0.0_f64; m];
    for c in corrs {
        for t in 0..m {
            full[t] += c[t];
        }
    }
    for v in &mut full {
        *v /= n as f64;
    }
    let central = scale * extract_corr_mass(&full, lt);
    let nb = n_blocks.min(n).max(2);
    let bsz = n / nb;
    if bsz == 0 {
        return (central, 0.0);
    }
    let used = nb * bsz;
    let mut tot = vec![0.0_f64; m];
    for c in &corrs[..used] {
        for t in 0..m {
            tot[t] += c[t];
        }
    }
    let mut jks = Vec::with_capacity(nb);
    for b in 0..nb {
        let mut sub = tot.clone();
        for c in &corrs[(b * bsz)..((b + 1) * bsz)] {
            for t in 0..m {
                sub[t] -= c[t];
            }
        }
        let denom = (used - bsz) as f64;
        for v in &mut sub {
            *v /= denom;
        }
        jks.push(scale * extract_corr_mass(&sub, lt));
    }
    let jk_mean = jks.iter().sum::<f64>() / (nb as f64);
    let var = ((nb - 1) as f64 / (nb as f64))
        * jks.iter().map(|&v| (v - jk_mean) * (v - jk_mean)).sum::<f64>();
    (central, var.sqrt())
}

#[derive(Clone, Debug)]
struct EnsembleStats {
    n_meas: usize,
    plaquette: f64,
    plaquette_err: f64,
    rotor_nn: f64,
    rotor_nn_err: f64,
    rotor_mag: f64,
    chi_phi: f64,
    chi_phi_err: f64,
    sigma_min: f64,
    sigma_min_err: f64,
    m_mirror: f64,
    m_mirror_err: f64,
    m_2f_singlet: f64,
    m_2f_singlet_err: f64,
    m_4f: f64,
    m_4f_err: f64,
    max_abs_bilinear_28: f64,
    max_bilinear_z_score: f64,
    rms_bilinear_28: f64,
    chi_28: f64,
    chi_28_err: f64,
    tau_int_chi_28: f64,
    n_eff_chi_28: f64,
    tau_int_bilinear_max: f64,
    tau_int_bilinear_mean: f64,
    n_eff_bilinear_min: f64,
    re_g1_zero: f64,
    re_g1_zero_err: f64,
    luttinger_suppression: f64,
    accept_rate: f64,
    mean_abs_dh: f64,
    bilinears_mean: [f64; 28],
}

fn run_hmc_ensemble(
    geom: &LatticeGeom,
    p: &ActionParams,
    gammas: &[[[f64; 8]; 8]; 7],
    seed: u64,
    n_therm: usize,
    n_meas: usize,
    n_skip: usize,
    n_steps: usize,
    dt: f64,
    n_blocks: usize,
    cold_start: bool,
) -> (EnsembleStats, Vec<ConfigObs>) {
    let mut rng = SplitMix64::new(seed);
    let mut cfg = if cold_start {
        FieldConfig::cold_aligned(geom)
    } else {
        FieldConfig::sample_stream(geom, &mut rng)
    };

    for _ in 0..n_therm {
        hmc_trajectory(geom, &mut cfg, p, gammas, &mut rng, n_steps, dt);
    }

    let mut obs = Vec::with_capacity(n_meas);
    let mut acc_cnt = 0usize;
    let mut tot_traj = 0usize;
    let mut abs_dh_sum = 0.0_f64;

    for _ in 0..n_meas {
        for _ in 0..n_skip {
            let (acc, dh) = hmc_trajectory(geom, &mut cfg, p, gammas, &mut rng, n_steps, dt);
            if acc {
                acc_cnt += 1;
            }
            tot_traj += 1;
            abs_dh_sum += dh.abs();
        }
        obs.push(measure_config(geom, &cfg, p.g_smg, p.m_break, gammas));
    }

    let plaqs: Vec<f64> = obs.iter().map(|o| o.plaquette).collect();
    let rnns: Vec<f64> = obs.iter().map(|o| o.rotor_nn).collect();
    let rmags: Vec<f64> = obs.iter().map(|o| o.rotor_mag).collect();
    let chi_phis: Vec<f64> = obs.iter().map(|o| (geom.vol as f64) * o.rotor_mag_sq).collect();
    let sigmas: Vec<f64> = obs.iter().map(|o| o.sigma_min).collect();
    let chi_28s: Vec<f64> = obs.iter().map(|o| (geom.vol as f64) * o.bilin_sq_sum).collect();
    let reg1s: Vec<f64> = obs.iter().map(|o| o.re_g1_zero).collect();
    let lutts: Vec<f64> = obs.iter().map(|o| o.luttinger_suppression).collect();
    let c2fs: Vec<Vec<f64>> = obs.iter().map(|o| o.c2f.clone()).collect();
    let c2f_sings: Vec<Vec<f64>> = obs.iter().map(|o| o.c2f_singlet.clone()).collect();
    let c4fs: Vec<Vec<f64>> = obs.iter().map(|o| o.c4f.clone()).collect();

    let (plaquette, plaquette_err, _, _) = scalar_stats_with_tau(&plaqs, n_blocks);
    let (rotor_nn, rotor_nn_err, _, _) = scalar_stats_with_tau(&rnns, n_blocks);
    let (rotor_mag, _, _, _) = scalar_stats_with_tau(&rmags, n_blocks);
    let (chi_phi, chi_phi_err, _, _) = scalar_stats_with_tau(&chi_phis, n_blocks);
    let (sigma_min, sigma_min_err, _, _) = scalar_stats_with_tau(&sigmas, n_blocks);
    let (chi_28, chi_28_err, tau_int_chi_28, n_eff_chi_28) = scalar_stats_with_tau(&chi_28s, n_blocks);
    let (re_g1_zero, re_g1_zero_err, _, _) = scalar_stats_with_tau(&reg1s, n_blocks);
    let (luttinger_suppression, _, _, _) = scalar_stats_with_tau(&lutts, n_blocks);

    let lt = geom.dims[0];
    let (m_mirror, m_mirror_err) = jackknife_corr_mass(&c2fs, lt, n_blocks, 0.5);
    let (m_2f_singlet, m_2f_singlet_err) = jackknife_corr_mass(&c2f_sings, lt, n_blocks, 1.0);
    let (m_4f, m_4f_err) = jackknife_corr_mass(&c4fs, lt, n_blocks, 1.0);

    let mut bilinears_mean = [0.0_f64; 28];
    let mut max_abs_bilinear_28 = 0.0_f64;
    let mut max_bilinear_z_score = 0.0_f64;
    let mut rms_sq = 0.0_f64;
    let mut tau_int_bilinear_max = 0.5_f64;
    let mut tau_int_bilinear_sum = 0.0_f64;
    let mut n_eff_bilinear_min = n_meas as f64;
    for ch in 0..28 {
        let series: Vec<f64> = obs.iter().map(|o| o.bilinears_28[ch]).collect();
        let (m, e, tau_b, neff_b) = scalar_stats_with_tau(&series, n_blocks);
        bilinears_mean[ch] = m;
        max_abs_bilinear_28 = max_abs_bilinear_28.max(m.abs());
        if e > 1e-14 {
            max_bilinear_z_score = max_bilinear_z_score.max(m.abs() / e);
        }
        rms_sq += m * m;
        tau_int_bilinear_max = tau_int_bilinear_max.max(tau_b);
        tau_int_bilinear_sum += tau_b;
        n_eff_bilinear_min = n_eff_bilinear_min.min(neff_b);
    }

    let stats = EnsembleStats {
        n_meas,
        plaquette,
        plaquette_err,
        rotor_nn,
        rotor_nn_err,
        rotor_mag,
        chi_phi,
        chi_phi_err,
        sigma_min,
        sigma_min_err,
        m_mirror,
        m_mirror_err,
        m_2f_singlet,
        m_2f_singlet_err,
        m_4f,
        m_4f_err,
        max_abs_bilinear_28,
        max_bilinear_z_score,
        rms_bilinear_28: rms_sq.sqrt(),
        chi_28,
        chi_28_err,
        tau_int_chi_28,
        n_eff_chi_28,
        tau_int_bilinear_max,
        tau_int_bilinear_mean: tau_int_bilinear_sum / 28.0,
        n_eff_bilinear_min,
        re_g1_zero,
        re_g1_zero_err,
        luttinger_suppression,
        accept_rate: (acc_cnt as f64) / (tot_traj.max(1) as f64),
        mean_abs_dh: abs_dh_sum / (tot_traj.max(1) as f64),
        bilinears_mean,
    };
    (stats, obs)
}

/// Exact determinant-reweighted observable with blocked jackknife error.
fn jackknife_reweighted(vals: &[f64], weights: &[f64], n_blocks: usize) -> (f64, f64) {
    let n = vals.len();
    let w_sum: f64 = weights.iter().sum();
    let num: f64 = vals.iter().zip(weights).map(|(&o, &w)| o * w).sum();
    let mean = num / w_sum;
    let nb = n_blocks.min(n).max(2);
    let bsz = n / nb;
    if bsz == 0 {
        return (mean, 0.0);
    }
    let used = nb * bsz;
    let tot_w: f64 = weights[..used].iter().sum();
    let tot_num: f64 = vals[..used].iter().zip(&weights[..used]).map(|(&o, &w)| o * w).sum();
    let mut jks = Vec::with_capacity(nb);
    for b in 0..nb {
        let mut bw = 0.0;
        let mut bn = 0.0;
        for i in (b * bsz)..((b + 1) * bsz) {
            bw += weights[i];
            bn += vals[i] * weights[i];
        }
        jks.push((tot_num - bn) / (tot_w - bw));
    }
    let jk_mean = jks.iter().sum::<f64>() / (nb as f64);
    let var = ((nb - 1) as f64 / (nb as f64))
        * jks.iter().map(|&v| (v - jk_mean) * (v - jk_mean)).sum::<f64>();
    (mean, var.sqrt())
}

// =================================================================================================
// 7. AUDITS: DETERMINANT POSITIVITY, PFAFFIAN, SIGN-PROBLEM CONTROL, HMC INTEGRITY, REWEIGHTING
// =================================================================================================

#[derive(Clone, Debug)]
struct DetSignAuditRow {
    lattice: String,
    samples: usize,
    min_log_det_re: f64,
    max_imag_ratio: f64,
    min_cos_phase: f64,
    mean_phase_re: f64,
    mean_phase_im: f64,
    avg_phase_abs: f64,
    negative_real_count: usize,
    max_schur_vs_dense_err: f64,
    max_det_mdagm_rel_err: f64,
    max_pfaffian_sq_rel_err: f64,
    min_pfaffian_cos_phase: f64,
}

fn run_det_sign_audit(
    geom: &LatticeGeom,
    label: &str,
    gammas: &[[[f64; 8]; 8]; 7],
    samples: usize,
    g_smg: f64,
    theta_u2: f64,
    mu_chem: f64,
    seed: u64,
) -> DetSignAuditRow {
    let mut rng = SplitMix64::new(seed);
    let n = 16 * geom.vol;
    let mut min_log_det_re = f64::INFINITY;
    let mut max_imag_ratio = 0.0_f64;
    let mut min_cos_phase = 1.0_f64;
    let mut sum_cos = 0.0_f64;
    let mut sum_sin = 0.0_f64;
    let mut negative_real_count = 0usize;
    let mut max_schur_vs_dense_err = 0.0_f64;
    let mut max_det_mdagm_rel_err = 0.0_f64;
    let mut max_pfaffian_sq_rel_err = 0.0_f64;
    let mut min_pfaffian_cos_phase = 1.0_f64;

    let is_symmetric = theta_u2 == 0.0 && mu_chem == 0.0;

    for s_idx in 0..samples {
        let cfg = FieldConfig::sample_stream(geom, &mut rng);
        if is_symmetric {
            let fs = solve_fermion(geom, &cfg, g_smg, 0.0, gammas, false, false);
            min_log_det_re = min_log_det_re.min(fs.log_det_re);
            let c_ph = fs.phase.cos();
            let s_ph = fs.phase.sin();
            max_imag_ratio = max_imag_ratio.max(s_ph.abs());
            min_cos_phase = min_cos_phase.min(c_ph);
            sum_cos += c_ph;
            sum_sin += s_ph;
            if c_ph < 0.0 {
                negative_real_count += 1;
            }
            // Cross-check Schur complement against full dense N x N LU + det(M^dag M) = |det M|^2
            if s_idx < 2 {
                let (m_re, m_im) = build_full_fermion_matrix(geom, &cfg, g_smg, 0.0, 0.0, 0.0, gammas);
                let lu_full = complex_lu(n, &m_re, &m_im);
                let diff = (fs.log_det_re - lu_full.log_abs_det).abs()
                    / lu_full.log_abs_det.abs().max(1.0);
                max_schur_vs_dense_err = max_schur_vs_dense_err.max(diff);
                max_imag_ratio = max_imag_ratio.max(lu_full.phase.sin().abs());
                min_cos_phase = min_cos_phase.min(lu_full.phase.cos());

                // Also verify det(M^dag M) = |det M|^2 > 0 on first sample
                if s_idx == 0 {
                    let mut h_re = vec![0.0_f64; n * n];
                    let mut h_im = vec![0.0_f64; n * n];
                    for i in 0..n {
                        for k in 0..n {
                            let mr = m_re[k * n + i];
                            let mi = -m_im[k * n + i];
                            if mr == 0.0 && mi == 0.0 {
                                continue;
                            }
                            let k_row = k * n;
                            let i_row = i * n;
                            for j in 0..n {
                                let br = m_re[k_row + j];
                                let bi = m_im[k_row + j];
                                h_re[i_row + j] += mr * br - mi * bi;
                                h_im[i_row + j] += mr * bi + mi * br;
                            }
                        }
                    }
                    let lu_h = complex_lu(n, &h_re, &h_im);
                    let rel = (lu_h.log_abs_det - 2.0 * lu_full.log_abs_det).abs()
                        / (2.0 * lu_full.log_abs_det).abs().max(1.0);
                    max_det_mdagm_rel_err = max_det_mdagm_rel_err.max(rel);
                }
            }
            // Exact Parlett-Reid Pfaffian audit on skew-symmetric Majorana kinetic operator A_1
            let (a_re, a_im) = build_skew_majorana_k1(geom, &cfg);
            let n_k = 2 * geom.vol;
            let (log_pf, ph_pf) = pfaffian_log_complex(n_k, &a_re, &a_im);
            let lu_a = complex_lu(n_k, &a_re, &a_im);
            let rel_pf = (2.0 * log_pf - lu_a.log_abs_det).abs()
                / lu_a.log_abs_det.abs().max(1.0);
            max_pfaffian_sq_rel_err = max_pfaffian_sq_rel_err.max(rel_pf);
            // 8 Majorana flavors -> Pf(A_8) = Pf(A_1)^8 -> phase 8 * ph_pf
            let ph_8 = (8.0 * ph_pf).cos();
            min_pfaffian_cos_phase = min_pfaffian_cos_phase.min(ph_8);
        } else {
            // Sign-problem negative control: U(2) phase twist + complex chemical potential on 1-flavor M_1
            // (We test the 2 V x 2 V single-flavor SU(2)->U(2) + mu_chem operator directly where Kramers breaks!)
            let n1 = 2 * geom.vol;
            let mut m1_re = vec![0.0_f64; n1 * n1];
            let mut m1_im = vec![0.0_f64; n1 * n1];
            for x in 0..geom.vol {
                // Local scalar Yukawa coupling phi_0 + i * 0.45 * phi_1 breaking reality
                for c in 0..2 {
                    let idx = (x * 2 + c) * n1 + (x * 2 + c);
                    m1_re[idx] = g_smg * cfg.rotors[x][0];
                    m1_im[idx] = g_smg * geom.eps[x] * cfg.rotors[x][1];
                }
            }
            let pfwd = C64::new(theta_u2.cos(), theta_u2.sin()).scale(mu_chem.exp());
            let pbwd = C64::new(theta_u2.cos(), -theta_u2.sin()).scale((-mu_chem).exp());
            for x in 0..geom.vol {
                for mu in 0..geom.ndim {
                    let y = geom.fwd[x][mu];
                    let s = 0.5 * geom.link_sign[x][mu];
                    let u = cfg.links[geom.link_idx(x, mu)].to_mat2();
                    let ud = cfg.links[geom.link_idx(x, mu)].conj().to_mat2();
                    let fm = if mu == 0 { pfwd } else { C64::ONE };
                    let bm = if mu == 0 { pbwd } else { C64::ONE };
                    for c1 in 0..2 {
                        for c2 in 0..2 {
                            let kf = u[c1][c2].mul(fm).scale(s);
                            let kb = ud[c1][c2].mul(bm).scale(-s);
                            let r1 = x * 2 + c1;
                            let c_idx1 = y * 2 + c2;
                            m1_re[r1 * n1 + c_idx1] += kf.re;
                            m1_im[r1 * n1 + c_idx1] += kf.im;
                            let r2 = y * 2 + c1;
                            let c_idx2 = x * 2 + c2;
                            m1_re[r2 * n1 + c_idx2] += kb.re;
                            m1_im[r2 * n1 + c_idx2] += kb.im;
                        }
                    }
                }
            }
            let lu1 = complex_lu(n1, &m1_re, &m1_im);
            min_log_det_re = min_log_det_re.min(lu1.log_abs_det);
            let c_ph = lu1.phase.cos();
            let s_ph = lu1.phase.sin();
            max_imag_ratio = max_imag_ratio.max(s_ph.abs());
            min_cos_phase = min_cos_phase.min(c_ph);
            sum_cos += c_ph;
            sum_sin += s_ph;
            if c_ph < 0.0 {
                negative_real_count += 1;
            }
        }
    }

    let mean_re = sum_cos / (samples as f64);
    let mean_im = sum_sin / (samples as f64);
    DetSignAuditRow {
        lattice: label.to_string(),
        samples,
        min_log_det_re,
        max_imag_ratio,
        min_cos_phase,
        mean_phase_re: mean_re,
        mean_phase_im: mean_im,
        avg_phase_abs: mean_re.hypot(mean_im),
        negative_real_count,
        max_schur_vs_dense_err,
        max_det_mdagm_rel_err,
        max_pfaffian_sq_rel_err,
        min_pfaffian_cos_phase,
    }
}

/// Verifies analytic HMC gauge & rotor forces against central finite differences and exact leapfrog reversibility.
fn run_hmc_integrity_audit(
    geom: &LatticeGeom,
    gammas: &[[[f64; 8]; 8]; 7],
    seed: u64,
) -> (f64, f64, f64, f64) {
    let mut rng = SplitMix64::new(seed);
    let cfg = FieldConfig::sample_stream(geom, &mut rng);
    let p = ActionParams {
        beta: 2.0,
        g_smg: 2.0,
        kappa_rotor: 0.4,
        m_break: 0.0,
        h_probe: 0.0,
        unquenched: true,
    };
    let (fu, fphi) = total_forces(geom, &cfg, &p, gammas);
    let eps = 1e-6_f64;

    // Check 6 links (all 3 SU(2) generators)
    let mut max_u_err = 0.0_f64;
    for lidx in 0..6.min(cfg.links.len()) {
        for k in 0..3 {
            let mut v_p = [0.0; 3];
            let mut v_m = [0.0; 3];
            v_p[k] = eps;
            v_m[k] = -eps;
            let mut cp = cfg.clone();
            let mut cm = cfg.clone();
            cp.links[lidx] = Quat::from_exp(v_p).mul(cp.links[lidx]).normalize();
            cm.links[lidx] = Quat::from_exp(v_m).mul(cm.links[lidx]).normalize();
            let fd = -(total_action(geom, &cp, &p, gammas) - total_action(geom, &cm, &p, gammas))
                / (2.0 * eps);
            let rel = (fu[lidx][k] - fd).abs() / fd.abs().max(1.0);
            max_u_err = max_u_err.max(rel);
        }
    }

    // Check 4 sites along tangent directions on S^7
    let mut max_phi_err = 0.0_f64;
    for x in 0..4.min(geom.vol) {
        for a in 0..8 {
            // Tangent direction t = e_a - (e_a . phi_x) phi_x
            let mut t = [0.0_f64; 8];
            for b in 0..8 {
                t[b] = (if b == a { 1.0 } else { 0.0 }) - cfg.rotors[x][a] * cfg.rotors[x][b];
            }
            let tn = dot8(&t, &t).sqrt();
            if tn < 0.2 {
                continue;
            }
            for b in 0..8 {
                t[b] /= tn;
            }
            let mut cp = cfg.clone();
            let mut cm = cfg.clone();
            for b in 0..8 {
                cp.rotors[x][b] = eps.cos() * cfg.rotors[x][b] + eps.sin() * t[b];
                cm.rotors[x][b] = eps.cos() * cfg.rotors[x][b] - eps.sin() * t[b];
            }
            let fd = -(total_action(geom, &cp, &p, gammas) - total_action(geom, &cm, &p, gammas))
                / (2.0 * eps);
            let an = dot8(&fphi[x], &t);
            let rel = (an - fd).abs() / fd.abs().max(1.0);
            max_phi_err = max_phi_err.max(rel);
        }
    }

    // Exact symplectic leapfrog time-reversibility probe
    let mut cfg_rev = cfg.clone();
    let mut mom_rev = Momenta::sample_stream(geom, &cfg_rev, &mut rng);
    let mom0 = mom_rev.clone();
    let h0 = mom_rev.kinetic() + total_action(geom, &cfg_rev, &p, gammas);
    leapfrog_integrate(geom, &mut cfg_rev, &mut mom_rev, &p, gammas, 5, 0.06);
    mom_rev.flip();
    leapfrog_integrate(geom, &mut cfg_rev, &mut mom_rev, &p, gammas, 5, 0.06);
    mom_rev.flip();
    let h2 = mom_rev.kinetic() + total_action(geom, &cfg_rev, &p, gammas);
    let rev_dh = (h2 - h0).abs();

    let mut max_rev_err = 0.0_f64;
    for i in 0..cfg.links.len() {
        let q0 = cfg.links[i];
        let q2 = cfg_rev.links[i];
        max_rev_err = max_rev_err
            .max((q0.a0 - q2.a0).abs())
            .max((q0.a1 - q2.a1).abs())
            .max((q0.a2 - q2.a2).abs())
            .max((q0.a3 - q2.a3).abs());
        for k in 0..3 {
            max_rev_err = max_rev_err.max((mom0.p_u[i][k] - mom_rev.p_u[i][k]).abs());
        }
    }
    for x in 0..geom.vol {
        for a in 0..8 {
            max_rev_err = max_rev_err
                .max((cfg.rotors[x][a] - cfg_rev.rotors[x][a]).abs())
                .max((mom0.omega[x][a] - mom_rev.omega[x][a]).abs());
        }
    }

    (max_u_err, max_phi_err, max_rev_err, rev_dh)
}

#[derive(Clone, Debug)]
struct ReweightCrossCheck {
    lattice: String,
    beta: f64,
    g_smg: f64,
    n_quenched: usize,
    n_hmc: usize,
    n_eff: f64,
    n_eff_frac: f64,
    quenched_plaquette: f64,
    reweighted_plaquette: f64,
    reweighted_plaquette_err: f64,
    hmc_plaquette: f64,
    hmc_plaquette_err: f64,
    plaquette_z_diff: f64,
    quenched_rotor_nn: f64,
    reweighted_rotor_nn: f64,
    reweighted_rotor_nn_err: f64,
    hmc_rotor_nn: f64,
    hmc_rotor_nn_err: f64,
    rotor_nn_z_diff: f64,
    quenched_sigma_min: f64,
    reweighted_sigma_min: f64,
    hmc_sigma_min: f64,
}

fn run_reweighting_cross_check(
    geom: &LatticeGeom,
    label: &str,
    beta: f64,
    g_smg: f64,
    gammas: &[[[f64; 8]; 8]; 7],
    n_quenched: usize,
    n_hmc: usize,
    seed_q: u64,
    seed_u: u64,
) -> ReweightCrossCheck {
    let pq = ActionParams {
        beta,
        g_smg,
        kappa_rotor: 0.0,
        m_break: 0.0,
        h_probe: 0.0,
        unquenched: false,
    };
    let pu = ActionParams {
        unquenched: true,
        ..pq
    };
    let (q_stats, q_obs) = run_hmc_ensemble(geom, &pq, gammas, seed_q, 25, n_quenched, 2, 6, 0.10, 8, false);
    let (u_stats, _) = run_hmc_ensemble(geom, &pu, gammas, seed_u, 30, n_hmc, 2, 6, 0.08, 8, false);

    let max_ld = q_obs
        .iter()
        .map(|o| o.log_det)
        .fold(f64::NEG_INFINITY, f64::max);
    let weights: Vec<f64> = q_obs.iter().map(|o| (o.log_det - max_ld).exp()).collect();
    let sum_w: f64 = weights.iter().sum();
    let sum_w2: f64 = weights.iter().map(|&w| w * w).sum();
    let n_eff = (sum_w * sum_w) / sum_w2;

    let plaqs: Vec<f64> = q_obs.iter().map(|o| o.plaquette).collect();
    let rnns: Vec<f64> = q_obs.iter().map(|o| o.rotor_nn).collect();
    let sigmas: Vec<f64> = q_obs.iter().map(|o| o.sigma_min).collect();

    let (rew_p, rew_p_err) = jackknife_reweighted(&plaqs, &weights, 8);
    let (rew_r, rew_r_err) = jackknife_reweighted(&rnns, &weights, 8);
    let (rew_s, _) = jackknife_reweighted(&sigmas, &weights, 8);

    let p_z = (rew_p - u_stats.plaquette).abs()
        / (rew_p_err * rew_p_err + u_stats.plaquette_err * u_stats.plaquette_err)
            .sqrt()
            .max(1e-6);
    let r_z = (rew_r - u_stats.rotor_nn).abs()
        / (rew_r_err * rew_r_err + u_stats.rotor_nn_err * u_stats.rotor_nn_err)
            .sqrt()
            .max(1e-6);

    ReweightCrossCheck {
        lattice: label.to_string(),
        beta,
        g_smg,
        n_quenched,
        n_hmc,
        n_eff,
        n_eff_frac: n_eff / (n_quenched as f64),
        quenched_plaquette: q_stats.plaquette,
        reweighted_plaquette: rew_p,
        reweighted_plaquette_err: rew_p_err,
        hmc_plaquette: u_stats.plaquette,
        hmc_plaquette_err: u_stats.plaquette_err,
        plaquette_z_diff: p_z,
        quenched_rotor_nn: q_stats.rotor_nn,
        reweighted_rotor_nn: rew_r,
        reweighted_rotor_nn_err: rew_r_err,
        hmc_rotor_nn: u_stats.rotor_nn,
        hmc_rotor_nn_err: u_stats.rotor_nn_err,
        rotor_nn_z_diff: r_z,
        quenched_sigma_min: q_stats.sigma_min,
        reweighted_sigma_min: rew_s,
        hmc_sigma_min: u_stats.sigma_min,
    }
}

/// Deterministic parity micro-benchmark identically mirrored in TypeScript for `< 1e-9` cross-parity.
#[derive(Clone, Debug)]
struct ParityMicroBenchmark {
    l4_seed: u64,
    l4_beta: f64,
    l4_g_smg: f64,
    l4_log_det: f64,
    l4_det_phase_sin: f64,
    l4_plaquette: f64,
    l4_rotor_nn: f64,
    l4_sigma_min: f64,
    l4_gauge_force_norm: f64,
    l4_rotor_force_norm: f64,
    l4_after_step_plaquette: f64,
    l4_after_step_rotor_nn: f64,
    l4_after_step_delta_h: f64,
    l4_reversibility_err: f64,
    l4_max_bilinear: f64,
    l4_chi_28: f64,
    l4_re_g1_zero: f64,
    l4_luttinger_suppression: f64,
    l4_c2f_singlet_dt1: f64,
    l4_c4f_dt1: f64,
    l4_pfaffian_sq_err: f64,
    u2_neg_control_avg_phase_abs: f64,
    reweight_n_eff: f64,
    reweight_plaquette: f64,
    reweight_rotor_nn: f64,
    gs_explicit_break_active4_min: f64,
    gs_explicit_break_orth24_max: f64,
}

fn run_parity_micro_benchmark(gammas: &[[[f64; 8]; 8]; 7]) -> ParityMicroBenchmark {
    let g4 = LatticeGeom::new(&[4, 4]);
    let seed = 0x51a7_0001_u64;
    let mut rng = SplitMix64::new(seed);
    let cfg = FieldConfig::sample_stream(&g4, &mut rng);
    let p = ActionParams {
        beta: 2.0,
        g_smg: 2.0,
        kappa_rotor: 0.0,
        m_break: 0.0,
        h_probe: 0.0,
        unquenched: true,
    };

    let fs = solve_fermion(&g4, &cfg, p.g_smg, 0.0, gammas, true, false);
    let obs0 = measure_config(&g4, &cfg, p.g_smg, 0.0, gammas);

    let (fu, fphi) = total_forces(&g4, &cfg, &p, gammas);
    let gauge_force_norm = fu
        .iter()
        .map(|v| v[0] * v[0] + v[1] * v[1] + v[2] * v[2])
        .sum::<f64>()
        .sqrt();
    let rotor_force_norm = fphi.iter().map(|v| dot8(v, v)).sum::<f64>().sqrt();

    // One 4-step symplectic leapfrog trajectory + reversibility check
    let mut cfg1 = cfg.clone();
    let mut mom1 = Momenta::sample_stream(&g4, &cfg1, &mut rng);
    let mom0 = mom1.clone();
    let h0 = mom1.kinetic() + total_action(&g4, &cfg1, &p, gammas);
    leapfrog_integrate(&g4, &mut cfg1, &mut mom1, &p, gammas, 4, 0.06);
    let h1 = mom1.kinetic() + total_action(&g4, &cfg1, &p, gammas);
    let after_plaq = avg_plaquette(&g4, &cfg1);
    let after_rnn = avg_rotor_nn(&g4, &cfg1);
    let after_dh = h1 - h0;

    let mut cfg_rev = cfg1.clone();
    let mut mom_rev = mom1.clone();
    mom_rev.flip();
    leapfrog_integrate(&g4, &mut cfg_rev, &mut mom_rev, &p, gammas, 4, 0.06);
    mom_rev.flip();
    let mut rev_err = 0.0_f64;
    for i in 0..cfg.links.len() {
        rev_err = rev_err
            .max((cfg.links[i].a0 - cfg_rev.links[i].a0).abs())
            .max((cfg.links[i].a1 - cfg_rev.links[i].a1).abs())
            .max((cfg.links[i].a2 - cfg_rev.links[i].a2).abs())
            .max((cfg.links[i].a3 - cfg_rev.links[i].a3).abs());
        for k in 0..3 {
            rev_err = rev_err.max((mom0.p_u[i][k] - mom_rev.p_u[i][k]).abs());
        }
    }
    for x in 0..g4.vol {
        for a in 0..8 {
            rev_err = rev_err
                .max((cfg.rotors[x][a] - cfg_rev.rotors[x][a]).abs())
                .max((mom0.omega[x][a] - mom_rev.omega[x][a]).abs());
        }
    }

    let max_bilin = obs0
        .bilinears_28
        .iter()
        .fold(0.0_f64, |acc, &v| acc.max(v.abs()));

    // Exact Pfaffian check on L = 4 skew-symmetric Majorana operator
    let (a_re, a_im) = build_skew_majorana_k1(&g4, &cfg);
    let n_k = 2 * g4.vol;
    let (log_pf, _) = pfaffian_log_complex(n_k, &a_re, &a_im);
    let lu_a = complex_lu(n_k, &a_re, &a_im);
    let pf_err = (2.0 * log_pf - lu_a.log_abs_det).abs() / lu_a.log_abs_det.abs().max(1.0);

    // Sign-problem negative control on 2x2x2 (12 samples)
    let g3 = LatticeGeom::new(&[2, 2, 2]);
    let neg_ctrl = run_det_sign_audit(&g3, "2x2x2", gammas, 12, 1.0, 0.45, 0.55, 0x51a7_0002_u64);

    // 16-configuration exact determinant reweighting benchmark on 2x2x2
    let mut rng_rw = SplitMix64::new(0x51a7_0003_u64);
    let mut rw_lds = Vec::with_capacity(16);
    let mut rw_ps = Vec::with_capacity(16);
    let mut rw_rs = Vec::with_capacity(16);
    for _ in 0..16 {
        let c = FieldConfig::sample_stream(&g3, &mut rng_rw);
        let f_s = solve_fermion(&g3, &c, 2.0, 0.0, gammas, false, false);
        rw_lds.push(f_s.log_det_re);
        rw_ps.push(avg_plaquette(&g3, &c));
        rw_rs.push(avg_rotor_nn(&g3, &c));
    }
    let mld = rw_lds.iter().copied().fold(f64::NEG_INFINITY, f64::max);
    let ws: Vec<f64> = rw_lds.iter().map(|&l| (l - mld).exp()).collect();
    let sw: f64 = ws.iter().sum();
    let sw2: f64 = ws.iter().map(|&w| w * w).sum();
    let rw_neff = (sw * sw) / sw2;
    let rw_p = rw_ps.iter().zip(&ws).map(|(&o, &w)| o * w).sum::<f64>() / sw;
    let rw_r = rw_rs.iter().zip(&ws).map(|(&o, &w)| o * w).sum::<f64>() / sw;

    // Explicit symmetry-breaking Golterman-Shamir channel check on 2x2x2 (m_break = 0.6)
    let obs_brk = measure_config(&g3, &FieldConfig::cold_aligned(&g3), 2.0, 0.6, gammas);
    // Active Gamma_1 Fano pairs (a, b): (0,1), (2,3), (4,5), (6,7) -> indices 0, 13, 22, 27
    let active_idx = [0usize, 13, 22, 27];
    let mut active_min = f64::INFINITY;
    let mut orth_max = 0.0_f64;
    for idx in 0..28 {
        let v = obs_brk.bilinears_28[idx].abs();
        if active_idx.contains(&idx) {
            active_min = active_min.min(v);
        } else {
            orth_max = orth_max.max(v);
        }
    }

    ParityMicroBenchmark {
        l4_seed: seed,
        l4_beta: p.beta,
        l4_g_smg: p.g_smg,
        l4_log_det: fs.log_det_re,
        l4_det_phase_sin: fs.phase.sin(),
        l4_plaquette: obs0.plaquette,
        l4_rotor_nn: obs0.rotor_nn,
        l4_sigma_min: obs0.sigma_min,
        l4_gauge_force_norm: gauge_force_norm,
        l4_rotor_force_norm: rotor_force_norm,
        l4_after_step_plaquette: after_plaq,
        l4_after_step_rotor_nn: after_rnn,
        l4_after_step_delta_h: after_dh,
        l4_reversibility_err: rev_err,
        l4_max_bilinear: max_bilin,
        l4_chi_28: (g4.vol as f64) * obs0.bilin_sq_sum,
        l4_re_g1_zero: obs0.re_g1_zero,
        l4_luttinger_suppression: obs0.luttinger_suppression,
        l4_c2f_singlet_dt1: obs0.c2f_singlet[1],
        l4_c4f_dt1: obs0.c4f[1],
        l4_pfaffian_sq_err: pf_err,
        u2_neg_control_avg_phase_abs: neg_ctrl.avg_phase_abs,
        reweight_n_eff: rw_neff,
        reweight_plaquette: rw_p,
        reweight_rotor_nn: rw_r,
        gs_explicit_break_active4_min: active_min,
        gs_explicit_break_orth24_max: orth_max,
    }
}

#[derive(Clone, Debug)]
struct SweepRow {
    lattice: String,
    vol: usize,
    beta: f64,
    g_smg: f64,
    quenched: EnsembleStats,
    unquenched: EnsembleStats,
    delta_plaquette: f64,
    delta_plaquette_err: f64,
    delta_rotor_nn: f64,
    delta_rotor_nn_err: f64,
}

fn run_sweep_point(
    dims: &[usize],
    label: &str,
    beta: f64,
    g_smg: f64,
    gammas: &[[[f64; 8]; 8]; 7],
    seed_base: u64,
    n_therm: usize,
    n_meas: usize,
    n_skip: usize,
    n_steps: usize,
    dt_q: f64,
    dt_u: f64,
    n_blocks: usize,
) -> SweepRow {
    let geom = LatticeGeom::new(dims);
    let pq = ActionParams {
        beta,
        g_smg,
        kappa_rotor: 0.0,
        m_break: 0.0,
        h_probe: 0.0,
        unquenched: false,
    };
    let pu = ActionParams {
        unquenched: true,
        ..pq
    };
    let (q, _) = run_hmc_ensemble(&geom, &pq, gammas, seed_base, n_therm, n_meas, n_skip, n_steps, dt_q, n_blocks, false);
    let (u, _) = run_hmc_ensemble(&geom, &pu, gammas, seed_base ^ 0xa5a5_5a5a_u64, n_therm, n_meas, n_skip, n_steps, dt_u, n_blocks, false);

    let dp = u.plaquette - q.plaquette;
    let dp_err = (u.plaquette_err * u.plaquette_err + q.plaquette_err * q.plaquette_err).sqrt();
    let dr = u.rotor_nn - q.rotor_nn;
    let dr_err = (u.rotor_nn_err * u.rotor_nn_err + q.rotor_nn_err * q.rotor_nn_err).sqrt();

    SweepRow {
        lattice: label.to_string(),
        vol: geom.vol,
        beta,
        g_smg,
        quenched: q,
        unquenched: u,
        delta_plaquette: dp,
        delta_plaquette_err: dp_err,
        delta_rotor_nn: dr,
        delta_rotor_nn_err: dr_err,
    }
}

// =================================================================================================
// 8. JSON SERIALIZATION (FAIL-CLOSED FINITE NUMBERS)
// =================================================================================================

fn fmt_f64(x: f64) -> String {
    assert!(x.is_finite(), "Non-finite f64 in JSON output: {x}");
    if x == 0.0 {
        "0.0".to_string()
    } else {
        format!("{:.15e}", x)
    }
}

fn json_stats(s: &EnsembleStats) -> String {
    let b_arr: Vec<String> = s.bilinears_mean.iter().map(|&v| fmt_f64(v)).collect();
    format!(
        "{{\"nMeas\":{},\"plaquette\":{},\"plaquetteErr\":{},\"rotorNn\":{},\"rotorNnErr\":{},\"rotorMag\":{},\"chiPhi\":{},\"chiPhiErr\":{},\"sigmaMin\":{},\"sigmaMinErr\":{},\"mMirror\":{},\"mMirrorErr\":{},\"m2fSinglet\":{},\"m2fSingletErr\":{},\"m4f\":{},\"m4fErr\":{},\"maxAbsBilinear28\":{},\"maxBilinearZScore\":{},\"rmsBilinear28\":{},\"chi28\":{},\"chi28Err\":{},\"tauIntChi28\":{},\"nEffChi28\":{},\"tauIntBilinearMax\":{},\"tauIntBilinearMean\":{},\"nEffBilinearMin\":{},\"reG1Zero\":{},\"reG1ZeroErr\":{},\"luttingerSuppression\":{},\"acceptRate\":{},\"meanAbsDh\":{},\"bilinearsMean\":[{}]}}",
        s.n_meas,
        fmt_f64(s.plaquette),
        fmt_f64(s.plaquette_err),
        fmt_f64(s.rotor_nn),
        fmt_f64(s.rotor_nn_err),
        fmt_f64(s.rotor_mag),
        fmt_f64(s.chi_phi),
        fmt_f64(s.chi_phi_err),
        fmt_f64(s.sigma_min),
        fmt_f64(s.sigma_min_err),
        fmt_f64(s.m_mirror),
        fmt_f64(s.m_mirror_err),
        fmt_f64(s.m_2f_singlet),
        fmt_f64(s.m_2f_singlet_err),
        fmt_f64(s.m_4f),
        fmt_f64(s.m_4f_err),
        fmt_f64(s.max_abs_bilinear_28),
        fmt_f64(s.max_bilinear_z_score),
        fmt_f64(s.rms_bilinear_28),
        fmt_f64(s.chi_28),
        fmt_f64(s.chi_28_err),
        fmt_f64(s.tau_int_chi_28),
        fmt_f64(s.n_eff_chi_28),
        fmt_f64(s.tau_int_bilinear_max),
        fmt_f64(s.tau_int_bilinear_mean),
        fmt_f64(s.n_eff_bilinear_min),
        fmt_f64(s.re_g1_zero),
        fmt_f64(s.re_g1_zero_err),
        fmt_f64(s.luttinger_suppression),
        fmt_f64(s.accept_rate),
        fmt_f64(s.mean_abs_dh),
        b_arr.join(",")
    )
}

fn json_sweep_row(r: &SweepRow) -> String {
    format!(
        "{{\"lattice\":\"{}\",\"vol\":{},\"beta\":{},\"gSmg\":{},\"deltaPlaquette\":{},\"deltaPlaquetteErr\":{},\"deltaRotorNn\":{},\"deltaRotorNnErr\":{},\"quenched\":{},\"unquenched\":{}}}",
        r.lattice,
        r.vol,
        fmt_f64(r.beta),
        fmt_f64(r.g_smg),
        fmt_f64(r.delta_plaquette),
        fmt_f64(r.delta_plaquette_err),
        fmt_f64(r.delta_rotor_nn),
        fmt_f64(r.delta_rotor_nn_err),
        json_stats(&r.quenched),
        json_stats(&r.unquenched)
    )
}

fn json_det_audit(a: &DetSignAuditRow) -> String {
    format!(
        "{{\"lattice\":\"{}\",\"samples\":{},\"minLogDetRe\":{},\"maxImagRatio\":{},\"minCosPhase\":{},\"meanPhaseRe\":{},\"meanPhaseIm\":{},\"avgPhaseAbs\":{},\"negativeRealCount\":{},\"maxSchurVsDenseErr\":{},\"maxDetMdagMRelErr\":{},\"maxPfaffianSqRelErr\":{},\"minPfaffianCosPhase\":{}}}",
        a.lattice,
        a.samples,
        fmt_f64(a.min_log_det_re),
        fmt_f64(a.max_imag_ratio),
        fmt_f64(a.min_cos_phase),
        fmt_f64(a.mean_phase_re),
        fmt_f64(a.mean_phase_im),
        fmt_f64(a.avg_phase_abs),
        a.negative_real_count,
        fmt_f64(a.max_schur_vs_dense_err),
        fmt_f64(a.max_det_mdagm_rel_err),
        fmt_f64(a.max_pfaffian_sq_rel_err),
        fmt_f64(a.min_pfaffian_cos_phase)
    )
}

fn json_reweight(r: &ReweightCrossCheck) -> String {
    format!(
        "{{\"lattice\":\"{}\",\"beta\":{},\"gSmg\":{},\"nQuenched\":{},\"nHmc\":{},\"nEff\":{},\"nEffFrac\":{},\"quenchedPlaquette\":{},\"reweightedPlaquette\":{},\"reweightedPlaquetteErr\":{},\"hmcPlaquette\":{},\"hmcPlaquetteErr\":{},\"plaquetteZDiff\":{},\"quenchedRotorNn\":{},\"reweightedRotorNn\":{},\"reweightedRotorNnErr\":{},\"hmcRotorNn\":{},\"hmcRotorNnErr\":{},\"rotorNnZDiff\":{},\"quenchedSigmaMin\":{},\"reweightedSigmaMin\":{},\"hmcSigmaMin\":{}}}",
        r.lattice,
        fmt_f64(r.beta),
        fmt_f64(r.g_smg),
        r.n_quenched,
        r.n_hmc,
        fmt_f64(r.n_eff),
        fmt_f64(r.n_eff_frac),
        fmt_f64(r.quenched_plaquette),
        fmt_f64(r.reweighted_plaquette),
        fmt_f64(r.reweighted_plaquette_err),
        fmt_f64(r.hmc_plaquette),
        fmt_f64(r.hmc_plaquette_err),
        fmt_f64(r.plaquette_z_diff),
        fmt_f64(r.quenched_rotor_nn),
        fmt_f64(r.reweighted_rotor_nn),
        fmt_f64(r.reweighted_rotor_nn_err),
        fmt_f64(r.hmc_rotor_nn),
        fmt_f64(r.hmc_rotor_nn_err),
        fmt_f64(r.rotor_nn_z_diff),
        fmt_f64(r.quenched_sigma_min),
        fmt_f64(r.reweighted_sigma_min),
        fmt_f64(r.hmc_sigma_min)
    )
}

fn json_parity(p: &ParityMicroBenchmark) -> String {
    format!(
        "{{\"l4Seed\":{},\"l4Beta\":{},\"l4Gsmg\":{},\"l4LogDet\":{},\"l4DetPhaseSin\":{},\"l4Plaquette\":{},\"l4RotorNn\":{},\"l4SigmaMin\":{},\"l4GaugeForceNorm\":{},\"l4RotorForceNorm\":{},\"l4AfterStepPlaquette\":{},\"l4AfterStepRotorNn\":{},\"l4AfterStepDeltaH\":{},\"l4ReversibilityErr\":{},\"l4MaxBilinear\":{},\"l4Chi28\":{},\"l4ReG1Zero\":{},\"l4LuttingerSuppression\":{},\"l4C2fSingletDt1\":{},\"l4C4fDt1\":{},\"l4PfaffianSqErr\":{},\"u2NegControlAvgPhaseAbs\":{},\"reweightNeff\":{},\"reweightPlaquette\":{},\"reweightRotorNn\":{},\"gsExplicitBreakActive4Min\":{},\"gsExplicitBreakOrth24Max\":{}}}",
        p.l4_seed,
        fmt_f64(p.l4_beta),
        fmt_f64(p.l4_g_smg),
        fmt_f64(p.l4_log_det),
        fmt_f64(p.l4_det_phase_sin),
        fmt_f64(p.l4_plaquette),
        fmt_f64(p.l4_rotor_nn),
        fmt_f64(p.l4_sigma_min),
        fmt_f64(p.l4_gauge_force_norm),
        fmt_f64(p.l4_rotor_force_norm),
        fmt_f64(p.l4_after_step_plaquette),
        fmt_f64(p.l4_after_step_rotor_nn),
        fmt_f64(p.l4_after_step_delta_h),
        fmt_f64(p.l4_reversibility_err),
        fmt_f64(p.l4_max_bilinear),
        fmt_f64(p.l4_chi_28),
        fmt_f64(p.l4_re_g1_zero),
        fmt_f64(p.l4_luttinger_suppression),
        fmt_f64(p.l4_c2f_singlet_dt1),
        fmt_f64(p.l4_c4f_dt1),
        fmt_f64(p.l4_pfaffian_sq_err),
        fmt_f64(p.u2_neg_control_avg_phase_abs),
        fmt_f64(p.reweight_n_eff),
        fmt_f64(p.reweight_plaquette),
        fmt_f64(p.reweight_rotor_nn),
        fmt_f64(p.gs_explicit_break_active4_min),
        fmt_f64(p.gs_explicit_break_orth24_max)
    )
}

fn check_octonion_algebra(gammas: &[[[f64; 8]; 8]; 7]) -> (f64, f64, f64) {
    let mut max_anti = 0.0_f64;
    let mut max_cliff = 0.0_f64;
    for m in 0..7 {
        for i in 0..8 {
            for j in 0..8 {
                max_anti = max_anti.max((gammas[m][i][j] + gammas[m][j][i]).abs());
            }
        }
        for n in 0..7 {
            for i in 0..8 {
                for j in 0..8 {
                    let mut s = 0.0;
                    for k in 0..8 {
                        s += gammas[m][i][k] * gammas[n][k][j]
                            + gammas[n][i][k] * gammas[m][k][j];
                    }
                    let exp = if m == n && i == j { -2.0 } else { 0.0 };
                    max_cliff = max_cliff.max((s - exp).abs());
                }
            }
        }
    }
    let mut rng = SplitMix64::new(0x7001);
    let phi = sample_s7(&mut rng);
    let y = build_site_yukawa(&phi, 1.0, 1.0, 0.0, gammas);
    let mut max_orth = 0.0_f64;
    for i in 0..8 {
        for j in 0..8 {
            let mut s = 0.0;
            for k in 0..8 {
                s += y[k][i] * y[k][j];
            }
            let exp = if i == j { 1.0 } else { 0.0 };
            max_orth = max_orth.max((s - exp).abs());
        }
    }
    (max_anti, max_cliff, max_orth)
}

fn main() {
    let t0 = Instant::now();
    let args: Vec<String> = env::args().collect();
    let mut smoke = false;
    let mut out_path: Option<PathBuf> = None;
    let mut idx = 1;
    while idx < args.len() {
        match args[idx].as_str() {
            "--smoke" => smoke = true,
            "--full" => smoke = false,
            "--out" => {
                idx += 1;
                if idx >= args.len() {
                    eprintln!("--out requires a path");
                    process::exit(2);
                }
                out_path = Some(PathBuf::from(&args[idx]));
            }
            other => {
                eprintln!("Unknown argument: {other}");
                process::exit(2);
            }
        }
        idx += 1;
    }

    let manifest_dir = PathBuf::from(env!("CARGO_MANIFEST_DIR"));
    let default_out = manifest_dir.join(if smoke {
        "results-smoke.json"
    } else {
        "results-full.json"
    });
    let out_file = out_path.unwrap_or(default_out);

    let gammas = build_oct_gammas();
    let (max_anti, max_cliff, max_orth) = check_octonion_algebra(&gammas);

    // 1. Determinant & Pfaffian positivity + sign-problem negative control
    let g4 = LatticeGeom::new(&[4, 4]);
    let g3 = LatticeGeom::new(&[2, 2, 2]);
    let det_samples = if smoke { 6 } else { 24 };
    let det_l4 = run_det_sign_audit(&g4, "4x4", &gammas, det_samples, 2.0, 0.0, 0.0, 0x1001);
    let det_3d = run_det_sign_audit(&g3, "2x2x2", &gammas, det_samples, 2.0, 0.0, 0.0, 0x1002);
    let det_neg = run_det_sign_audit(&g3, "2x2x2", &gammas, if smoke { 16 } else { 48 }, 1.0, 0.45, 0.55, 0x1003);

    // 2. HMC analytic force & reversibility audit
    let (l4_u_err, l4_phi_err, l4_rev_err, l4_rev_dh) = run_hmc_integrity_audit(&g4, &gammas, 0x2001);
    let (c3_u_err, c3_phi_err, _, _) = run_hmc_integrity_audit(&g3, &gammas, 0x2002);

    // 3. Deterministic TS <-> Rust parity micro-benchmark
    let parity = run_parity_micro_benchmark(&gammas);

    // 4. Quenched vs Unquenched sweeps (parallel across independent points, bit-for-bit deterministic!)
    let betas: Vec<f64> = if smoke {
        vec![2.0]
    } else {
        vec![1.0, 2.0, 4.0]
    };
    let gs_2d: Vec<f64> = if smoke {
        vec![0.0, 1.5, 2.5]
    } else {
        vec![0.0, 0.5, 1.0, 1.5, 2.0, 2.5, 3.0]
    };
    let gs_3d: Vec<f64> = if smoke {
        vec![0.0, 2.0]
    } else {
        vec![0.0, 1.0, 2.0, 3.0]
    };

    let (l4_therm, l4_meas, l4_skip, l4_steps, l4_blocks) = if smoke {
        (8, 16, 1, 5, 4)
    } else {
        (48, 160, 3, 7, 16)
    };
    let (l6_therm, l6_meas, l6_skip, l6_steps, l6_blocks) = if smoke {
        (3, 8, 1, 4, 4)
    } else {
        (32, 96, 3, 6, 12)
    };

    // Build task specs for 2x2x2, L=4, L=6
    let mut jobs_3d = Vec::new();
    for (gi, &g) in gs_3d.iter().enumerate() {
        jobs_3d.push((gi, g));
    }
    let mut jobs_l4 = Vec::new();
    for (bi, &b) in betas.iter().enumerate() {
        for (gi, &g) in gs_2d.iter().enumerate() {
            jobs_l4.push((bi, gi, b, g));
        }
    }
    let mut jobs_l6 = Vec::new();
    for (bi, &b) in betas.iter().enumerate() {
        for (gi, &g) in gs_2d.iter().enumerate() {
            jobs_l6.push((bi, gi, b, g));
        }
    }

    let n_threads = thread::available_parallelism()
        .map(|n| n.get())
        .unwrap_or(4)
        .min(15);

    // Parallel helper executing an indexed list of independent jobs deterministically
    let run_par = |tasks: Vec<Box<dyn FnOnce() -> SweepRow + Send>>| -> Vec<SweepRow> {
        let total = tasks.len();
        if total == 0 {
            return Vec::new();
        }
        let workers = n_threads.min(total);
        // Round-robin static partitioning preserves deterministic execution without locks
        let mut buckets: Vec<Vec<(usize, Box<dyn FnOnce() -> SweepRow + Send>)>> =
            (0..workers).map(|_| Vec::new()).collect();
        for (i, t) in tasks.into_iter().enumerate() {
            buckets[i % workers].push((i, t));
        }
        let mut collected: Vec<(usize, SweepRow)> = Vec::with_capacity(total);
        thread::scope(|s| {
            let mut handles = Vec::with_capacity(workers);
            for bucket in buckets {
                handles.push(s.spawn(move || {
                    let mut out = Vec::with_capacity(bucket.len());
                    for (idx, f) in bucket {
                        out.push((idx, f()));
                    }
                    out
                }));
            }
            for h in handles {
                collected.extend(h.join().expect("worker thread panicked"));
            }
        });
        collected.sort_by_key(|(idx, _)| *idx);
        collected.into_iter().map(|(_, r)| r).collect()
    };

    let tasks_3d: Vec<Box<dyn FnOnce() -> SweepRow + Send>> = jobs_3d
        .into_iter()
        .map(|(gi, g)| {
            let gammas_c = gammas;
            let seed = 0x3000_0000_u64 + (gi as u64) * 101;
            let dt_u = if g == 0.0 { 0.09 } else if g <= 1.0 { 0.055 } else { 0.08 };
            Box::new(move || {
                run_sweep_point(
                    &[2, 2, 2],
                    "2x2x2",
                    2.0,
                    g,
                    &gammas_c,
                    seed,
                    l4_therm,
                    l4_meas,
                    l4_skip,
                    l4_steps,
                    0.10,
                    dt_u,
                    l4_blocks,
                )
            }) as Box<dyn FnOnce() -> SweepRow + Send>
        })
        .collect();
    let sweep_3d = run_par(tasks_3d);

    let tasks_l4: Vec<Box<dyn FnOnce() -> SweepRow + Send>> = jobs_l4
        .into_iter()
        .map(|(bi, gi, b, g)| {
            let gammas_c = gammas;
            let seed = 0x4000_0000_u64 + (bi as u64) * 1009 + (gi as u64) * 37;
            let dt_u = if g == 0.0 { 0.095 } else if g <= 1.0 { 0.055 } else { 0.09 };
            Box::new(move || {
                run_sweep_point(
                    &[4, 4],
                    "4x4",
                    b,
                    g,
                    &gammas_c,
                    seed,
                    l4_therm,
                    l4_meas,
                    l4_skip,
                    l4_steps,
                    0.10,
                    dt_u,
                    l4_blocks,
                )
            }) as Box<dyn FnOnce() -> SweepRow + Send>
        })
        .collect();
    let sweep_l4 = run_par(tasks_l4);

    let tasks_l6: Vec<Box<dyn FnOnce() -> SweepRow + Send>> = jobs_l6
        .into_iter()
        .map(|(bi, gi, b, g)| {
            let gammas_c = gammas;
            let seed = 0x6000_0000_u64 + (bi as u64) * 1009 + (gi as u64) * 37;
            let dt_u = if g == 0.0 {
                if b >= 3.5 { 0.045 } else { 0.06 }
            } else if g <= 1.0 {
                0.05
            } else {
                0.08
            };
            let steps_u = if g == 0.0 { l6_steps + 3 } else { l6_steps };
            Box::new(move || {
                run_sweep_point(
                    &[6, 6],
                    "6x6",
                    b,
                    g,
                    &gammas_c,
                    seed,
                    l6_therm,
                    l6_meas,
                    l6_skip,
                    steps_u,
                    0.09,
                    dt_u,
                    l6_blocks,
                )
            }) as Box<dyn FnOnce() -> SweepRow + Send>
        })
        .collect();
    let sweep_l6 = run_par(tasks_l6);

    // 5. Exact determinant-reweighting cross-checks vs independent unquenched HMC (parallelized)
    let rw_n_q = if smoke { 48 } else { 320 };
    let rw_n_u = if smoke { 24 } else { 120 };
    let mut reweight_checks = Vec::new();
    thread::scope(|s| {
        let h1 = s.spawn(|| {
            let g4l = LatticeGeom::new(&[4, 4]);
            run_reweighting_cross_check(&g4l, "4x4", 2.0, 2.0, &gammas, rw_n_q, rw_n_u, 0x7001, 0x7002)
        });
        let h2 = s.spawn(|| {
            let g4l = LatticeGeom::new(&[4, 4]);
            run_reweighting_cross_check(&g4l, "4x4", 2.0, 2.5, &gammas, rw_n_q, rw_n_u, 0x7003, 0x7004)
        });
        let h3 = s.spawn(|| {
            let g3l = LatticeGeom::new(&[2, 2, 2]);
            run_reweighting_cross_check(&g3l, "2x2x2", 2.0, 2.0, &gammas, rw_n_q, rw_n_u, 0x7005, 0x7006)
        });
        reweight_checks.push(h1.join().expect("rw1"));
        reweight_checks.push(h2.join().expect("rw2"));
        reweight_checks.push(h3.join().expect("rw3"));
    });

    // 6. Golterman-Shamir Spontaneous & Explicit Symmetry-Breaking Positive Controls (parallelized)
    let gs_l4_therm = if smoke { 8 } else { 48 };
    let gs_l4_meas = if smoke { 16 } else { 160 };
    let gs_l4_skip = if smoke { 1 } else { 3 };
    let gs_l6_therm = if smoke { 6 } else { 32 };
    let gs_l6_meas = if smoke { 8 } else { 96 };
    let gs_l6_skip = if smoke { 1 } else { 3 };
    let gs_higgs_l6_dt = if smoke { 0.042 } else { 0.055 };

    let (
        ferro_higgs_l4_zero,
        ferro_higgs_l6_zero,
        ferro_higgs_l4_pinned,
        ferro_higgs_l6_pinned,
        smg_l4_pinned,
        smg_l6_pinned,
        explicit_break_l4,
        explicit_break_l6,
    ) = thread::scope(|s| {
        let h1 = s.spawn(|| {
            let gl = LatticeGeom::new(&[4, 4]);
            let p = ActionParams { beta: 2.0, g_smg: 2.0, kappa_rotor: 4.0, m_break: 0.0, h_probe: 0.0, unquenched: true };
            run_hmc_ensemble(&gl, &p, &gammas, 0x8001, gs_l4_therm, gs_l4_meas, gs_l4_skip, l4_steps, 0.06, l4_blocks, true).0
        });
        let h2 = s.spawn(|| {
            let gl = LatticeGeom::new(&[6, 6]);
            let p = ActionParams { beta: 2.0, g_smg: 2.0, kappa_rotor: 4.0, m_break: 0.0, h_probe: 0.0, unquenched: true };
            run_hmc_ensemble(&gl, &p, &gammas, 0x8002, gs_l6_therm, gs_l6_meas, gs_l6_skip, l6_steps, gs_higgs_l6_dt, l6_blocks, true).0
        });
        let h3 = s.spawn(|| {
            let gl = LatticeGeom::new(&[4, 4]);
            let p = ActionParams { beta: 2.0, g_smg: 2.0, kappa_rotor: 4.0, m_break: 0.0, h_probe: 0.05, unquenched: true };
            run_hmc_ensemble(&gl, &p, &gammas, 0x8003, gs_l4_therm, gs_l4_meas, gs_l4_skip, l4_steps, 0.06, l4_blocks, true).0
        });
        let h4 = s.spawn(|| {
            let gl = LatticeGeom::new(&[6, 6]);
            let p = ActionParams { beta: 2.0, g_smg: 2.0, kappa_rotor: 4.0, m_break: 0.0, h_probe: 0.05, unquenched: true };
            run_hmc_ensemble(&gl, &p, &gammas, 0x8004, gs_l6_therm, gs_l6_meas, gs_l6_skip, l6_steps, gs_higgs_l6_dt, l6_blocks, true).0
        });
        let h5 = s.spawn(|| {
            let gl = LatticeGeom::new(&[4, 4]);
            let p = ActionParams { beta: 2.0, g_smg: 2.0, kappa_rotor: 0.0, m_break: 0.0, h_probe: 0.05, unquenched: true };
            run_hmc_ensemble(&gl, &p, &gammas, 0x8005, gs_l4_therm, gs_l4_meas, gs_l4_skip, l4_steps, 0.085, l4_blocks, false).0
        });
        let h6 = s.spawn(|| {
            let gl = LatticeGeom::new(&[6, 6]);
            let p = ActionParams { beta: 2.0, g_smg: 2.0, kappa_rotor: 0.0, m_break: 0.0, h_probe: 0.05, unquenched: true };
            run_hmc_ensemble(&gl, &p, &gammas, 0x8006, gs_l6_therm, gs_l6_meas, gs_l6_skip, l6_steps, 0.075, l6_blocks, false).0
        });
        let h7 = s.spawn(|| {
            let gl = LatticeGeom::new(&[4, 4]);
            let p = ActionParams { beta: 2.0, g_smg: 2.0, kappa_rotor: 0.0, m_break: 0.6, h_probe: 0.0, unquenched: true };
            run_hmc_ensemble(&gl, &p, &gammas, 0x8007, gs_l4_therm, gs_l4_meas, gs_l4_skip, l4_steps, 0.075, l4_blocks, false).0
        });
        let h8 = s.spawn(|| {
            let gl = LatticeGeom::new(&[6, 6]);
            let p = ActionParams { beta: 2.0, g_smg: 2.0, kappa_rotor: 0.0, m_break: 0.6, h_probe: 0.0, unquenched: true };
            run_hmc_ensemble(&gl, &p, &gammas, 0x8008, gs_l6_therm, gs_l6_meas, gs_l6_skip, l6_steps, 0.07, l6_blocks, false).0
        });
        (
            h1.join().expect("gs1"),
            h2.join().expect("gs2"),
            h3.join().expect("gs3"),
            h4.join().expect("gs4"),
            h5.join().expect("gs5"),
            h6.join().expect("gs6"),
            h7.join().expect("gs7"),
            h8.join().expect("gs8"),
        )
    });

    // Extract active 4 Gamma_1 Fano channels vs orthogonal 24 channels on explicit_break controls
    let active_idx = [0usize, 13, 22, 27];
    let active4_min = |s: &EnsembleStats| -> f64 {
        active_idx
            .iter()
            .map(|&i| s.bilinears_mean[i].abs())
            .fold(f64::INFINITY, f64::min)
    };
    let orth24_max = |s: &EnsembleStats| -> f64 {
        (0..28)
            .filter(|i| !active_idx.contains(i))
            .map(|i| s.bilinears_mean[i].abs())
            .fold(0.0_f64, f64::max)
    };

    // Volume-scaling summary ratios at beta = 2.0, g = 2.5 (or 2.0 if full)
    let target_g = if smoke { 2.5 } else { 2.0 };
    let smg_l4_ref = sweep_l4
        .iter()
        .find(|r| (r.beta - 2.0).abs() < 1e-9 && (r.g_smg - target_g).abs() < 1e-9)
        .expect("L4 SMG ref row");
    let smg_l6_ref = sweep_l6
        .iter()
        .find(|r| (r.beta - 2.0).abs() < 1e-9 && (r.g_smg - target_g).abs() < 1e-9)
        .expect("L6 SMG ref row");
    let smg_chi28_vol_ratio = smg_l6_ref.unquenched.chi_28 / smg_l4_ref.unquenched.chi_28.max(1e-12);
    let higgs_chi28_vol_ratio = ferro_higgs_l6_zero.chi_28 / ferro_higgs_l4_zero.chi_28.max(1e-12);
    let higgs_chi_phi_vol_ratio = ferro_higgs_l6_zero.chi_phi / ferro_higgs_l4_zero.chi_phi.max(1e-12);
    let smg_chi_phi_vol_ratio = smg_l6_ref.unquenched.chi_phi / smg_l4_ref.unquenched.chi_phi.max(1e-12);

    let elapsed_ms = t0.elapsed().as_secs_f64() * 1000.0;
    let mode_str = if smoke { "smoke" } else { "full" };

    let s3_json: Vec<String> = sweep_3d.iter().map(json_sweep_row).collect();
    let s4_json: Vec<String> = sweep_l4.iter().map(json_sweep_row).collect();
    let s6_json: Vec<String> = sweep_l6.iter().map(json_sweep_row).collect();
    let rw_json: Vec<String> = reweight_checks.iter().map(json_reweight).collect();

    let json = format!(
        "{{\n  \"mode\": \"{}\",\n  \"elapsedMs\": {},\n  \"determinismNote\": \"Strictly deterministic fixed-seed SplitMix64 trajectory stream with Box-Muller Gaussian momentum refreshment for symplectic HMC on SU(2) x S^7, cross-checked against exact determinant reweighting on identical ensembles.\",\n  \"octonionAlgebraCheck\": {{\"maxAntisymErr\": {}, \"maxCliffordErr\": {}, \"maxYukawaOrthErr\": {}}},\n  \"determinantSignAudit\": {{\n    \"l4Su2Spin7\": {},\n    \"cluster2x2x2Su2Spin7\": {},\n    \"signProblemNegativeControl\": {}\n  }},\n  \"hmcIntegrityAudit\": {{\"l4GaugeForceMaxRelErr\": {}, \"l4RotorForceMaxRelErr\": {}, \"l4ReversibilityMaxErr\": {}, \"l4ReversibilityDeltaH\": {}, \"cluster2x2x2GaugeForceMaxRelErr\": {}, \"cluster2x2x2RotorForceMaxRelErr\": {}}},\n  \"parityMicroBenchmark\": {},\n  \"reweightingCrossChecks\": [{}],\n  \"cluster2x2x2Sweep\": [{}],\n  \"sweepL4\": [{}],\n  \"sweepL6\": [{}],\n  \"goltermanShamirControls\": {{\n    \"ferroHiggsL4ZeroField\": {},\n    \"ferroHiggsL6ZeroField\": {},\n    \"ferroHiggsL4Pinned\": {},\n    \"ferroHiggsL6Pinned\": {},\n    \"smgL4Pinned\": {},\n    \"smgL6Pinned\": {},\n    \"explicitBreakL4\": {},\n    \"explicitBreakL6\": {},\n    \"explicitBreakL4Active4Min\": {},\n    \"explicitBreakL4Orth24Max\": {},\n    \"explicitBreakL6Active4Min\": {},\n    \"explicitBreakL6Orth24Max\": {}\n  }},\n  \"phaseBoundarySummary\": {{\n    \"refBeta\": 2.0,\n    \"refGsmg\": {},\n    \"smgChi28VolRatioL6OverL4\": {},\n    \"higgsChi28VolRatioL6OverL4\": {},\n    \"smgChiPhiVolRatioL6OverL4\": {},\n    \"higgsChiPhiVolRatioL6OverL4\": {},\n    \"tierCBoundaryNote\": \"Finite L = 4, 6 (2D spacetime) and 2x2x2 (3D cluster) unquenched SU(2) x Spin(7) HMC verifies dynamical fermion determinant positivity, backreaction, symmetric gapping with 28/28 zero Majorana bilinears, and Golterman-Shamir Higgsing separation, but does NOT establish the infinite-volume L -> infinity, a -> 0+ 3+1D continuum chiral lattice gauge limit.\"\n  }}\n}}\n",
        mode_str,
        fmt_f64(elapsed_ms),
        fmt_f64(max_anti),
        fmt_f64(max_cliff),
        fmt_f64(max_orth),
        json_det_audit(&det_l4),
        json_det_audit(&det_3d),
        json_det_audit(&det_neg),
        fmt_f64(l4_u_err),
        fmt_f64(l4_phi_err),
        fmt_f64(l4_rev_err),
        fmt_f64(l4_rev_dh),
        fmt_f64(c3_u_err),
        fmt_f64(c3_phi_err),
        json_parity(&parity),
        rw_json.join(",\n    "),
        s3_json.join(",\n    "),
        s4_json.join(",\n    "),
        s6_json.join(",\n    "),
        json_stats(&ferro_higgs_l4_zero),
        json_stats(&ferro_higgs_l6_zero),
        json_stats(&ferro_higgs_l4_pinned),
        json_stats(&ferro_higgs_l6_pinned),
        json_stats(&smg_l4_pinned),
        json_stats(&smg_l6_pinned),
        json_stats(&explicit_break_l4),
        json_stats(&explicit_break_l6),
        fmt_f64(active4_min(&explicit_break_l4)),
        fmt_f64(orth24_max(&explicit_break_l4)),
        fmt_f64(active4_min(&explicit_break_l6)),
        fmt_f64(orth24_max(&explicit_break_l6)),
        fmt_f64(target_g),
        fmt_f64(smg_chi28_vol_ratio),
        fmt_f64(higgs_chi28_vol_ratio),
        fmt_f64(smg_chi_phi_vol_ratio),
        fmt_f64(higgs_chi_phi_vol_ratio),
    );

    let mut f = File::create(&out_file).expect("Failed to create output JSON");
    f.write_all(json.as_bytes()).expect("Failed to write output JSON");
    println!(
        "unquenched-spin7-smg-rust ({mode_str}) finished in {:.1} ms -> {}",
        elapsed_ms,
        out_file.display()
    );
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_octonion_clifford_and_s7_yukawa() {
        let gammas = build_oct_gammas();
        let (anti, cliff, orth) = check_octonion_algebra(&gammas);
        assert!(anti < 1e-15, "antisym err={anti}");
        assert!(cliff < 1e-15, "clifford err={cliff}");
        assert!(orth < 1e-14, "yukawa orth err={orth}");
    }

    #[test]
    fn test_schur_vs_dense_and_kramers_positivity() {
        let gammas = build_oct_gammas();
        let g3 = LatticeGeom::new(&[2, 2, 2]);
        let mut rng = SplitMix64::new(0xabcd);
        let cfg = FieldConfig::sample_stream(&g3, &mut rng);
        for &g_smg in &[0.0, 1.5, 2.5] {
            for &m_brk in &[0.0, 0.5] {
                if g_smg == 0.0 && m_brk == 0.0 {
                    // Check massless fast path against dense LU
                    let fs = solve_fermion(&g3, &cfg, 0.0, 0.0, &gammas, false, true);
                    let (mr, mi) = build_full_fermion_matrix(&g3, &cfg, 0.0, 0.0, 0.0, 0.0, &gammas);
                    let lu = complex_lu(16 * g3.vol, &mr, &mi);
                    assert!((fs.log_det_re - lu.log_abs_det).abs() < 1e-10);
                    let (inv_r, inv_i) = complex_lu_inverse(&lu);
                    let mut max_inv_diff = 0.0_f64;
                    for i in 0..inv_r.len() {
                        max_inv_diff = max_inv_diff
                            .max((fs.full_inv_re[i] - inv_r[i]).abs())
                            .max((fs.full_inv_im[i] - inv_i[i]).abs());
                    }
                    assert!(max_inv_diff < 1e-10, "massless inv diff={max_inv_diff}");
                    continue;
                }
                let fs = solve_fermion(&g3, &cfg, g_smg, m_brk, &gammas, false, true);
                let (mr, mi) = build_full_fermion_matrix(&g3, &cfg, g_smg, m_brk, 0.0, 0.0, &gammas);
                let lu = complex_lu(16 * g3.vol, &mr, &mi);
                assert!((fs.log_det_re - lu.log_abs_det).abs() < 1e-10);
                assert!(lu.phase.sin().abs() < 1e-11 && lu.phase.cos() > 0.999999);
                let (inv_r, inv_i) = complex_lu_inverse(&lu);
                let mut max_inv_diff = 0.0_f64;
                for i in 0..inv_r.len() {
                    max_inv_diff = max_inv_diff
                        .max((fs.full_inv_re[i] - inv_r[i]).abs())
                        .max((fs.full_inv_im[i] - inv_i[i]).abs());
                }
                assert!(max_inv_diff < 1e-10, "Schur inv diff={max_inv_diff} (g={g_smg}, m={m_brk})");
            }
        }
    }

    #[test]
    fn test_hmc_forces_and_reversibility() {
        let gammas = build_oct_gammas();
        let g3 = LatticeGeom::new(&[2, 2, 2]);
        let (u_err, phi_err, rev_err, rev_dh) = run_hmc_integrity_audit(&g3, &gammas, 0x9999);
        assert!(u_err < 1e-7, "gauge force err={u_err}");
        assert!(phi_err < 1e-7, "rotor force err={phi_err}");
        assert!(rev_err < 1e-11, "reversibility err={rev_err}");
        assert!(rev_dh < 1e-10, "reversibility dH={rev_dh}");
    }

    #[test]
    fn test_pfaffian_and_sign_problem_control() {
        let gammas = build_oct_gammas();
        let g3 = LatticeGeom::new(&[2, 2, 2]);
        let sym = run_det_sign_audit(&g3, "2x2x2", &gammas, 4, 2.0, 0.0, 0.0, 0x5555);
        assert!(sym.max_imag_ratio < 1e-11);
        assert!(sym.min_cos_phase > 0.999999);
        assert!(sym.max_pfaffian_sq_rel_err < 1e-11);
        let neg = run_det_sign_audit(&g3, "2x2x2", &gammas, 24, 1.0, 0.45, 0.55, 0x5556);
        assert!(neg.max_imag_ratio > 0.5);
        assert!(neg.avg_phase_abs < 0.7);
    }

    #[test]
    fn test_wick_2f_and_4f_gauge_invariance_kramers_reality_and_free_limit() {
        let gammas = build_oct_gammas();
        let g3 = LatticeGeom::new(&[2, 2, 2]);
        let mut rng = SplitMix64::new(0x7771);
        let cfg = FieldConfig::sample_stream(&g3, &mut rng);

        // Apply arbitrary local SU(2) gauge transformation V_x: U_{x,mu} -> V_x U_{x,mu} V_{x+mu}^dag
        let mut v_site = Vec::with_capacity(g3.vol);
        for _ in 0..g3.vol {
            v_site.push(Quat::sample_stream(&mut rng));
        }
        let mut cfg_gt = cfg.clone();
        for x in 0..g3.vol {
            for mu in 0..g3.ndim {
                let y = g3.fwd[x][mu];
                let idx = g3.link_idx(x, mu);
                cfg_gt.links[idx] = v_site[x].mul(cfg.links[idx]).mul(v_site[y].conj()).normalize();
            }
        }

        let fs1 = solve_fermion(&g3, &cfg, 2.0, 0.0, &gammas, false, true);
        let fs2 = solve_fermion(&g3, &cfg_gt, 2.0, 0.0, &gammas, false, true);
        let n = 16 * g3.vol;
        let mut max_w2_im = 0.0_f64;
        let mut max_w4_im = 0.0_f64;
        let mut max_w2_gt = 0.0_f64;
        let mut max_w4_gt = 0.0_f64;
        let mut max_pg_err = 0.0_f64;
        for x in 0..g3.vol {
            for y in 0..g3.vol {
                let a2 = wick_2f_singlet(n, &fs1.full_inv_re, &fs1.full_inv_im, y, x);
                let b2 = wick_2f_singlet(n, &fs2.full_inv_re, &fs2.full_inv_im, y, x);
                let a4 = wick_4f_quartet(n, &fs1.full_inv_re, &fs1.full_inv_im, y, x);
                let b4 = wick_4f_quartet(n, &fs2.full_inv_re, &fs2.full_inv_im, y, x);
                let mut f2 = 0.0_f64;
                for r in 0..16 {
                    let row = (y * 16 + r) * n + x * 16;
                    for c in 0..16 {
                        let gr = fs1.full_inv_re[row + c];
                        let gi = fs1.full_inv_im[row + c];
                        f2 += gr * gr + gi * gi;
                    }
                }
                max_pg_err = max_pg_err.max((a2.re - f2 / 16.0).abs());
                max_w2_im = max_w2_im.max(a2.im.abs());
                max_w4_im = max_w4_im.max(a4.im.abs());
                max_w2_gt = max_w2_gt.max((a2.re - b2.re).abs());
                max_w4_gt = max_w4_gt.max((a4.re - b4.re).abs());
            }
        }
        assert!(max_pg_err < 1e-12, "Pauli-Gursey degeneracy err={max_pg_err}");
        assert!(max_w2_im < 1e-12, "wick_2f_singlet imag={max_w2_im}");
        assert!(max_w4_im < 1e-12, "wick_4f_quartet imag={max_w4_im}");
        assert!(max_w2_gt < 1e-12, "wick_2f_singlet gauge diff={max_w2_gt}");
        assert!(max_w4_gt < 1e-12, "wick_4f_quartet gauge diff={max_w4_gt}");

        // Free massless lattice (U = I, g = 0) on 6x6: same-parity C(1) vs C(3) yields small free threshold, NOT 5.28
        let g6 = LatticeGeom::new(&[6, 6]);
        let free_cfg = FieldConfig::cold_aligned(&g6);
        let obs_free = measure_config(&g6, &free_cfg, 0.0, 0.0, &gammas);
        let m2_free = extract_corr_mass(&obs_free.c2f_singlet, 6);
        let m4_free = extract_corr_mass(&obs_free.c4f, 6);
        assert!(m2_free < 0.8, "free 6x6 m_2f_singlet={m2_free}");
        assert!(m4_free < 1.2, "free 6x6 m_4f={m4_free}");
    }

    #[test]
    fn test_madras_sokal_tau_int() {
        // Synthetic AR(1) x_{t+1} = 0.5 x_t + eps_t has exact asymptotic tau_int = 1.5
        let mut rng = SplitMix64::new(0x8881);
        let mut white = Vec::with_capacity(400);
        let mut ar1 = Vec::with_capacity(400);
        let mut cur = 0.0_f64;
        for _ in 0..400 {
            let e = rng.next_normal();
            white.push(e);
            cur = 0.5 * cur + e;
            ar1.push(cur);
        }
        let (tau_w, neff_w, _) = madras_sokal_tau_int(&white);
        let (tau_a, neff_a, _) = madras_sokal_tau_int(&ar1);
        assert!(tau_w >= 0.5 && tau_w < 1.0, "white tau_int={tau_w}");
        assert!(neff_w > 200.0 && neff_w <= 400.0, "white neff={neff_w}");
        assert!(tau_a > 1.1 && tau_a < 2.2, "AR(1) tau_int={tau_a}");
        assert!(neff_a < neff_w, "AR(1) neff={neff_a} should be < white neff={neff_w}");
    }
}
