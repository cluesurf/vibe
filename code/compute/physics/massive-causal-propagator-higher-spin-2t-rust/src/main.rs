#![forbid(unsafe_code)]
#![deny(warnings)]
// =================================================================================================
// EXACT MASSIVE 4D JOHNSTON CAUSAL-SET PROPAGATOR (K_m & K_1/H_1^(2)) BPHZ SCATTERING AND
// UNITARY j <= 3/2 (30-DIM) 2T QUANTUM LINKS WITH UNPROJECTED FOCK-SPACE STRING BREAKING
// =================================================================================================
//
// Strictly deterministic, pure safe stdlib Rust (zero external dependencies):
//   - Zero ambient randomness, zero wall-clock seeds, zero silent clamp sentinels.
//   - Explicit SplitMix64 fixed seeds, BTreeMap canonical ordering, std::thread::scope deterministic
//     index-ordered parallel execution.
//   - Two integrated physics parts:
//       Part 1: Exact 4D massive Johnston retarded propagator K_m = K_0 (I + (m^2/rho) K_0)^{-1}
//               from K_0 = (1/(2 pi)) sqrt(rho/6) L, exact Sorkin-Johnston massive Feynman
//               propagator G_F = K_m + i W_m via skew-symmetric Householder + symmetric tridiagonal
//               QR positive-frequency projection of i (K_m - K_m^T), exact continuum massive 4D
//               Feynman kernel (K_1(m sqrt(sigma)) spacelike, H_1^(2)(m sqrt(-sigma)) = J_1 - i Y_1
//               timelike, cross-checked to < 1e-12 against integral quadrature), side-by-side BPHZ
//               scattering comparison across N in {128, 256, 512, 1024} (m = 8 realizations per N):
//                 (a) exact massive Johnston K_m + SJ G_F (with SO^+(3,1) boost invariance <= 1e-13
//                     vs fixed-clock D_{3,1} preferred-frame control),
//                 (b) continuum-kernel massive K_1/H_1^(2) (spacelike K_1 included vs timelike-only
//                     truncation), and
//                 (c) massless Hasse-link K_0 + SJ G_F^(0) baseline.
//       Part 2: Exact 30-dim j in {0, 1/2, 1, 3/2} Peter-Weyl 2T = SL(2, 3) quantum-link algebra
//               (1^2 + 2^2 + 3^2 + 4^2 = 30), exact Clebsch-Gordan W_e^{a b} for 1/2 x 0 = 1/2,
//               1/2 x 1/2 = 0 + 1, and 1/2 x 1 = 1/2 + 3/2, exact full-2T Gauss covariance <= 1e-15,
//               exact Peter-Weyl sum rule = 2 on j = 0, 1/2, AND 1 (curing the j <= 1 drop 2 -> 2/3)
//               dropping to exact 3/4 at the j = 3/2 ceiling, unitary 480-dim edge gate, 27,000-dim
//               single plaquette and 24,300,000-dim sparse 3D 2-plaquette hinge with dynamical
//               j = 3/2 population > 0, strong-coupling Casimir ratios sigma_1/sigma_{1/2} -> 8/3
//               and sigma_{3/2}/sigma_{1/2} -> 5 (dual-verified on 810,000-dim square plaquette),
//               and direct unprojected Gauss-invariant j <= 1 (14-dim link) 3-link / 4-site
//               staggered matter Fock-space exact diagonalization vs reduced effective spin-channel
//               string breaking, plus paired negative controls.
//
// CLI:
//   massive-causal-propagator-higher-spin-2t-rust [--mode smoke|full] [--out <path>] [--json]
// =================================================================================================

use std::collections::BTreeMap;
use std::env;
use std::f64::consts::{FRAC_1_SQRT_2, PI};
use std::fs;
use std::ops::{Add, AddAssign, Div, Mul, MulAssign, Neg, Sub, SubAssign};
use std::path::PathBuf;
use std::thread;

// =================================================================================================
// SECTION 0. COMPLEX NUMBERS, DETERMINISTIC PRNG, JSON WRITER & LINEAR ALGEBRA (PURE STDLIB)
// =================================================================================================

#[derive(Copy, Clone, Debug, Default, PartialEq)]
struct C64 {
    re: f64,
    im: f64,
}

impl C64 {
    #[inline]
    const fn new(re: f64, im: f64) -> Self {
        Self { re, im }
    }

    #[inline]
    fn conj(self) -> Self {
        Self {
            re: self.re,
            im: -self.im,
        }
    }

    #[inline]
    fn norm_sqr(self) -> f64 {
        self.re * self.re + self.im * self.im
    }

    #[inline]
    fn norm(self) -> f64 {
        self.re.hypot(self.im)
    }

    #[inline]
    fn sqrt_principal(self) -> Self {
        let r = self.norm();
        if r == 0.0 {
            return Self::new(0.0, 0.0);
        }
        let u = (0.5 * (r + self.re.abs())).sqrt();
        let v = self.im / (2.0 * u);
        if self.re >= 0.0 {
            Self::new(u, v)
        } else if self.im >= 0.0 {
            Self::new(v.abs(), u)
        } else {
            Self::new(v.abs(), -u)
        }
    }

    #[inline]
    fn ln_principal(self) -> Self {
        Self::new(self.norm().ln(), self.im.atan2(self.re))
    }

    #[inline]
    fn exp(self) -> Self {
        let er = self.re.exp();
        Self::new(er * self.im.cos(), er * self.im.sin())
    }
}

#[inline]
const fn c64(re: f64, im: f64) -> C64 {
    C64::new(re, im)
}

impl Add for C64 {
    type Output = Self;
    #[inline]
    fn add(self, rhs: Self) -> Self {
        Self::new(self.re + rhs.re, self.im + rhs.im)
    }
}

impl AddAssign for C64 {
    #[inline]
    fn add_assign(&mut self, rhs: Self) {
        self.re += rhs.re;
        self.im += rhs.im;
    }
}

impl Sub for C64 {
    type Output = Self;
    #[inline]
    fn sub(self, rhs: Self) -> Self {
        Self::new(self.re - rhs.re, self.im - rhs.im)
    }
}

impl SubAssign for C64 {
    #[inline]
    fn sub_assign(&mut self, rhs: Self) {
        self.re -= rhs.re;
        self.im -= rhs.im;
    }
}

impl Neg for C64 {
    type Output = Self;
    #[inline]
    fn neg(self) -> Self {
        Self::new(-self.re, -self.im)
    }
}

impl Mul for C64 {
    type Output = Self;
    #[inline]
    fn mul(self, rhs: Self) -> Self {
        Self::new(
            self.re * rhs.re - self.im * rhs.im,
            self.re * rhs.im + self.im * rhs.re,
        )
    }
}

impl Mul<f64> for C64 {
    type Output = Self;
    #[inline]
    fn mul(self, rhs: f64) -> Self {
        Self::new(self.re * rhs, self.im * rhs)
    }
}

impl MulAssign for C64 {
    #[inline]
    fn mul_assign(&mut self, rhs: Self) {
        *self = *self * rhs;
    }
}

impl MulAssign<f64> for C64 {
    #[inline]
    fn mul_assign(&mut self, rhs: f64) {
        self.re *= rhs;
        self.im *= rhs;
    }
}

impl Div for C64 {
    type Output = Self;
    #[inline]
    fn div(self, rhs: Self) -> Self {
        let d = rhs.norm_sqr();
        Self::new(
            (self.re * rhs.re + self.im * rhs.im) / d,
            (self.im * rhs.re - self.re * rhs.im) / d,
        )
    }
}

impl Div<f64> for C64 {
    type Output = Self;
    #[inline]
    fn div(self, rhs: f64) -> Self {
        Self::new(self.re / rhs, self.im / rhs)
    }
}

#[derive(Copy, Clone, Debug, Eq, PartialEq)]
enum RunMode {
    Smoke,
    Full,
}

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
    fn next_unit(&mut self) -> f64 {
        (((self.next_u64() >> 11) as f64) + 0.5) * (1.0 / 9_007_199_254_740_992.0)
    }
}

fn json_escape(s: &str) -> String {
    let mut out = String::with_capacity(s.len() + 2);
    out.push('"');
    for ch in s.chars() {
        match ch {
            '"' => out.push_str("\\\""),
            '\\' => out.push_str("\\\\"),
            '\n' => out.push_str("\\n"),
            '\r' => out.push_str("\\r"),
            '\t' => out.push_str("\\t"),
            c => out.push(c),
        }
    }
    out.push('"');
    out
}

fn json_f64(x: f64) -> String {
    assert!(
        x.is_finite(),
        "FAIL-CLOSED JSON SERIALIZATION ERROR: non-finite f64 encountered"
    );
    if x == 0.0 {
        "0.0".to_string()
    } else {
        format!("{:?}", x)
    }
}

/// Deterministic parallel map collecting results strictly in index order `0..len`.
fn par_map<T, R, F>(items: &[T], f: F) -> Vec<R>
where
    T: Sync,
    R: Send,
    F: Fn(usize, &T) -> R + Sync,
{
    let n = items.len();
    if n <= 1 {
        return items.iter().enumerate().map(|(i, x)| f(i, x)).collect();
    }
    let n_threads = thread::available_parallelism()
        .map(|p| p.get())
        .unwrap_or(4)
        .min(n)
        .min(8);
    let chunk = (n + n_threads - 1) / n_threads;
    let mut chunks_out: Vec<Vec<(usize, R)>> = Vec::with_capacity(n_threads);
    thread::scope(|s| {
        let mut handles = Vec::with_capacity(n_threads);
        for t in 0..n_threads {
            let start = t * chunk;
            if start >= n {
                break;
            }
            let end = (start + chunk).min(n);
            let f_ref = &f;
            handles.push(s.spawn(move || {
                let mut local = Vec::with_capacity(end - start);
                for idx in start..end {
                    local.push((idx, f_ref(idx, &items[idx])));
                }
                local
            }));
        }
        for h in handles {
            chunks_out.push(h.join().expect("worker thread panicked"));
        }
    });
    let mut indexed: Vec<(usize, R)> = chunks_out.into_iter().flatten().collect();
    indexed.sort_by_key(|(idx, _)| *idx);
    indexed.into_iter().map(|(_, v)| v).collect()
}

// =================================================================================================
// SECTION 0B. FAST PURE-STDLIB REAL/COMPLEX LINEAR ALGEBRA (HOUSEHOLDER + IMPLICIT QR + LU)
// =================================================================================================

/// Implicit symmetric tridiagonal QR algorithm with Wilkinson shift.
/// Diagonal `d[0..n]`, off-diagonal `e[0..n-1]`, accumulating orthogonal eigenvectors in columns
/// of `z` (internally transposed to row-major `z_t` so Givens rotations are unit-stride SIMD!).
fn tridiag_sym_qr(n: usize, d: &mut [f64], e: &mut [f64], z: &mut [f64]) {
    if n <= 1 {
        return;
    }
    // Transpose z -> z_t so eigenvector `i` is contiguous row `z_t[i * n .. (i+1) * n]`
    let mut z_t = vec![0.0_f64; n * n];
    for r in 0..n {
        for c in 0..n {
            z_t[c * n + r] = z[r * n + c];
        }
    }
    let eps = f64::EPSILON;
    let mut e_ext = vec![0.0_f64; n];
    for i in 0..(n - 1) {
        e_ext[i] = e[i];
    }
    for l in 0..n {
        let mut iter = 0_usize;
        loop {
            let mut m = l;
            while m + 1 < n {
                let dd = d[m].abs() + d[m + 1].abs();
                if e_ext[m].abs() <= eps * dd || e_ext[m].abs() <= 1e-300 {
                    e_ext[m] = 0.0;
                    break;
                }
                m += 1;
            }
            if m == l {
                break;
            }
            iter += 1;
            assert!(
                iter <= 100,
                "FAIL-CLOSED: symmetric tridiagonal QR failed to converge at index {}",
                l
            );
            let mut g = (d[l + 1] - d[l]) / (2.0 * e_ext[l]);
            let r = g.hypot(1.0);
            g = d[m] - d[l] + e_ext[l] / (g + if g >= 0.0 { r } else { -r });
            let mut s = 1.0_f64;
            let mut c = 1.0_f64;
            let mut p = 0.0_f64;
            let mut broke = false;
            for i in (l..m).rev() {
                let f = s * e_ext[i];
                let b = c * e_ext[i];
                let r_val = f.hypot(g);
                e_ext[i + 1] = r_val;
                if r_val == 0.0 {
                    d[i + 1] -= p;
                    e_ext[m] = 0.0;
                    broke = true;
                    break;
                }
                s = f / r_val;
                c = g / r_val;
                let g_new = d[i + 1] - p;
                let r2 = (d[i] - g_new) * s + 2.0 * c * b;
                p = s * r2;
                d[i + 1] = g_new + p;
                g = c * r2 - b;
                // Contiguous unit-stride Givens rotation on rows `i` and `i+1` of `z_t`!
                let (left, right) = z_t.split_at_mut((i + 1) * n);
                let row_i = &mut left[i * n..(i + 1) * n];
                let row_i1 = &mut right[0..n];
                for k in 0..n {
                    let zi = row_i[k];
                    let zi1 = row_i1[k];
                    row_i1[k] = s * zi + c * zi1;
                    row_i[k] = c * zi - s * zi1;
                }
            }
            if !broke {
                d[l] -= p;
                e_ext[l] = g;
                e_ext[m] = 0.0;
            }
        }
    }
    for i in 0..(n - 1) {
        e[i] = e_ext[i];
    }
    for r in 0..n {
        for c in 0..n {
            z[r * n + c] = z_t[c * n + r];
        }
    }
}

/// Real symmetric eigendecomposition `A = Q diag(evals) Q^T` via Householder tridiagonalization
/// and implicit QR with Wilkinson shift. `a_in` is row-major `n x n`. Returns `(evals, q_row_major)`.
fn real_sym_eig(n: usize, a_in: &[f64]) -> (Vec<f64>, Vec<f64>) {
    if n == 0 {
        return (Vec::new(), Vec::new());
    }
    if n == 1 {
        return (vec![a_in[0]], vec![1.0]);
    }
    let mut a = a_in.to_vec();
    // Symmetrize explicitly
    for i in 0..n {
        for j in (i + 1)..n {
            let avg = 0.5 * (a[i * n + j] + a[j * n + i]);
            a[i * n + j] = avg;
            a[j * n + i] = avg;
        }
    }
    let mut d = vec![0.0_f64; n];
    let mut e = vec![0.0_f64; n - 1];
    let mut taus = vec![0.0_f64; n.saturating_sub(2)];
    let mut p_vec = vec![0.0_f64; n];

    // Householder reduction to tridiagonal form (working on lower triangle + full symmetric updates)
    for k in 0..n.saturating_sub(2) {
        let mut scale = 0.0_f64;
        for i in (k + 1)..n {
            scale += a[i * n + k].abs();
        }
        if scale == 0.0 {
            e[k] = 0.0;
            taus[k] = 0.0;
            continue;
        }
        let inv_scale = 1.0 / scale;
        let mut norm_sq = 0.0_f64;
        for i in (k + 1)..n {
            let v = a[i * n + k] * inv_scale;
            a[i * n + k] = v;
            norm_sq += v * v;
        }
        let f = a[(k + 1) * n + k];
        let g = if f >= 0.0 { -norm_sq.sqrt() } else { norm_sq.sqrt() };
        e[k] = scale * g;
        let h = norm_sq - f * g; // = 0.5 * ||v||^2
        a[(k + 1) * n + k] = f - g;
        if h == 0.0 {
            taus[k] = 0.0;
            continue;
        }
        let inv_h = 1.0 / h;
        taus[k] = inv_h;
        // Compute p = (1/h) A_{k+1.., k+1..} v (symmetric)
        for i in (k + 1)..n {
            p_vec[i] = 0.0;
        }
        for i in (k + 1)..n {
            let vi = a[i * n + k];
            let mut sum = a[i * n + i] * vi;
            for j in (i + 1)..n {
                let aij = a[j * n + i];
                sum += aij * a[j * n + k];
                p_vec[j] += aij * vi;
            }
            p_vec[i] += sum;
        }
        let mut v_dot_p = 0.0_f64;
        for i in (k + 1)..n {
            p_vec[i] *= inv_h;
            v_dot_p += a[i * n + k] * p_vec[i];
        }
        let alpha = 0.5 * inv_h * v_dot_p;
        for i in (k + 1)..n {
            p_vec[i] -= alpha * a[i * n + k];
        }
        // Rank-2 update of lower triangle: A_{ij} -= v_i w_j + w_i v_j
        for i in (k + 1)..n {
            let vi = a[i * n + k];
            let wi = p_vec[i];
            let row = i * n;
            for j in (k + 1)..=i {
                a[row + j] -= vi * p_vec[j] + wi * a[j * n + k];
            }
        }
    }
    for i in 0..n {
        d[i] = a[i * n + i];
    }
    if n >= 2 {
        e[n - 2] = a[(n - 1) * n + (n - 2)];
    }

    // Accumulate orthogonal Q backward from Householder vectors stored in lower triangle of `a`
    let mut q = vec![0.0_f64; n * n];
    for i in 0..n {
        q[i * n + i] = 1.0;
    }
    let mut w_tmp = vec![0.0_f64; n];
    for k in (0..n.saturating_sub(2)).rev() {
        let inv_h = taus[k];
        if inv_h == 0.0 {
            continue;
        }
        // Apply H_k = I - inv_h v v^T from the left to Q[k+1..n, k+1..n]
        for j in (k + 1)..n {
            w_tmp[j] = 0.0;
        }
        for i in (k + 1)..n {
            let vi = a[i * n + k];
            if vi == 0.0 {
                continue;
            }
            let qrow = &q[i * n..i * n + n];
            for j in (k + 1)..n {
                w_tmp[j] += vi * qrow[j];
            }
        }
        for j in (k + 1)..n {
            w_tmp[j] *= inv_h;
        }
        for i in (k + 1)..n {
            let vi = a[i * n + k];
            if vi == 0.0 {
                continue;
            }
            let qrow = &mut q[i * n..i * n + n];
            for j in (k + 1)..n {
                qrow[j] -= vi * w_tmp[j];
            }
        }
    }

    tridiag_sym_qr(n, &mut d, &mut e, &mut q);
    (d, q)
}

/// Exact Sorkin-Johnston positive-frequency projection `W = Pos(i Delta) = A_1 + (i/2) Delta` for
/// a real skew-symmetric `n x n` Pauli-Jordan matrix `Delta` (`Delta^T = -Delta`).
/// Uses skew-symmetric Householder reduction `Q^T Delta Q = T_skew`, exact diagonal unitary
/// `D = diag(1, i, -1, -i, ...)` mapping `i T_skew` to a real symmetric tridiagonal matrix with
/// zero diagonal and off-diagonal `-e_k`, and implicit tridiagonal QR.
/// Zero squaring of condition number! Returns `(a1_row_major, max_w_im_err)`.
fn sorkin_johnston_positive_part(n: usize, delta_in: &[f64]) -> (Vec<f64>, f64) {
    let mut a = delta_in.to_vec();
    let mut e = vec![0.0_f64; n.saturating_sub(1)];
    let mut taus = vec![0.0_f64; n.saturating_sub(2)];
    let mut p_vec = vec![0.0_f64; n];

    // Skew-symmetric Householder tridiagonalization:
    // For skew-symmetric A (A^T = -A) and reflection H = I - tau v v^T (tau = 1/h, h = 0.5 ||v||^2):
    //   H A H = A - v p^T + p v^T, where p = tau A v (note v^T A v = 0 identically for skew A!).
    for k in 0..n.saturating_sub(2) {
        let mut scale = 0.0_f64;
        for i in (k + 1)..n {
            scale += a[i * n + k].abs();
        }
        if scale == 0.0 {
            e[k] = 0.0;
            taus[k] = 0.0;
            continue;
        }
        let inv_scale = 1.0 / scale;
        let mut norm_sq = 0.0_f64;
        for i in (k + 1)..n {
            let v = a[i * n + k] * inv_scale;
            a[i * n + k] = v;
            norm_sq += v * v;
        }
        let f = a[(k + 1) * n + k];
        let g = if f >= 0.0 { -norm_sq.sqrt() } else { norm_sq.sqrt() };
        // Subdiagonal (k+1, k) becomes scale * g; superdiagonal (k, k+1) becomes -scale * g.
        e[k] = -scale * g; // e[k] = T_skew[k, k+1]
        let h = norm_sq - f * g;
        a[(k + 1) * n + k] = f - g;
        if h == 0.0 {
            taus[k] = 0.0;
            continue;
        }
        let inv_h = 1.0 / h;
        taus[k] = inv_h;

        // Compute p_i = inv_h * sum_{j=k+1..n} A_{i,j} v_j using strict lower triangle (A_{i,j} = -A_{j,i})
        for i in (k + 1)..n {
            p_vec[i] = 0.0;
        }
        for i in (k + 1)..n {
            let vi = a[i * n + k];
            let mut acc = 0.0_f64;
            for j in (k + 1)..i {
                let aij = a[i * n + j];
                acc += aij * a[j * n + k];
                p_vec[j] -= aij * vi; // because A_{j,i} = -A_{i,j}
            }
            p_vec[i] += acc;
        }
        for i in (k + 1)..n {
            p_vec[i] *= inv_h;
        }
        // Skew-symmetric rank-2 update on strict lower triangle (i > j):
        //   (H A H)_{i, j} = A_{i, j} + p_i v_j - v_i p_j
        // Check: H A H = (I - tau v v^T) A (I - tau v v^T)
        //              = A - v (tau v^T A) - (tau A v) v^T + tau^2 v (v^T A v) v^T
        // Since A^T = -A: v^T A = -(A v)^T, so -v (tau v^T A) = +v p^T, and -(tau A v) v^T = -p v^T!
        // Thus (H A H)_{i, j} = A_{i, j} + v_i p_j - p_i v_j!
        for i in (k + 1)..n {
            let vi = a[i * n + k];
            let pi = p_vec[i];
            let row = i * n;
            for j in (k + 1)..i {
                a[row + j] += vi * p_vec[j] - pi * a[j * n + k];
            }
        }
    }
    if n >= 2 {
        e[n - 2] = -a[(n - 1) * n + (n - 2)];
    }

    // Accumulate Q from Householder vectors
    let mut q = vec![0.0_f64; n * n];
    for i in 0..n {
        q[i * n + i] = 1.0;
    }
    let mut w_tmp = vec![0.0_f64; n];
    for k in (0..n.saturating_sub(2)).rev() {
        let inv_h = taus[k];
        if inv_h == 0.0 {
            continue;
        }
        for j in (k + 1)..n {
            w_tmp[j] = 0.0;
        }
        for i in (k + 1)..n {
            let vi = a[i * n + k];
            if vi == 0.0 {
                continue;
            }
            let qrow = &q[i * n..i * n + n];
            for j in (k + 1)..n {
                w_tmp[j] += vi * qrow[j];
            }
        }
        for j in (k + 1)..n {
            w_tmp[j] *= inv_h;
        }
        for i in (k + 1)..n {
            let vi = a[i * n + k];
            if vi == 0.0 {
                continue;
            }
            let qrow = &mut q[i * n..i * n + n];
            for j in (k + 1)..n {
                qrow[j] -= vi * w_tmp[j];
            }
        }
    }

    // Diagonal unitary D_p = i^p maps i * T_skew (T_{k,k+1} = e_k, T_{k+1,k} = -e_k)
    // into real symmetric tridiagonal S with diagonal 0 and off-diagonal -e_k.
    let mut d_tri = vec![0.0_f64; n];
    let mut e_tri: Vec<f64> = e.iter().map(|&v| -v).collect();
    let mut u_tri = vec![0.0_f64; n * n];
    for i in 0..n {
        u_tri[i * n + i] = 1.0;
    }
    tridiag_sym_qr(n, &mut d_tri, &mut e_tri, &mut u_tri);

    // Collect positive eigenvalues lambda_k > 0 and build X = Q Re(D U_+), Y = Q Im(D U_+)
    let pos_idx: Vec<usize> = (0..n).filter(|&k| d_tri[k] > 0.0).collect();
    let m_pos = pos_idx.len();

    // Scale columns by sqrt(lambda_k) so A_1 = X_s X_s^T + Y_s Y_s^T and (1/2) Delta = Y_s X_s^T - X_s Y_s^T
    let mut m_re = vec![0.0_f64; n * m_pos];
    let mut m_im = vec![0.0_f64; n * m_pos];
    for (c, &k) in pos_idx.iter().enumerate() {
        let s_lam = d_tri[k].sqrt();
        for p in 0..n {
            let upk = u_tri[p * n + k] * s_lam;
            match p & 3 {
                0 => m_re[p * m_pos + c] = upk,
                1 => m_im[p * m_pos + c] = upk,
                2 => m_re[p * m_pos + c] = -upk,
                _ => m_im[p * m_pos + c] = -upk,
            }
        }
    }
    // Multiply X_s = Q * m_re, Y_s = Q * m_im (row-major n x m_pos)
    let mut x_s = vec![0.0_f64; n * m_pos];
    let mut y_s = vec![0.0_f64; n * m_pos];
    for i in 0..n {
        let qrow = &q[i * n..i * n + n];
        let xrow = &mut x_s[i * m_pos..i * m_pos + m_pos];
        let yrow = &mut y_s[i * m_pos..i * m_pos + m_pos];
        for p in 0..n {
            let qip = qrow[p];
            if qip == 0.0 {
                continue;
            }
            if (p & 1) == 0 {
                let mrow = &m_re[p * m_pos..p * m_pos + m_pos];
                for c in 0..m_pos {
                    xrow[c] += qip * mrow[c];
                }
            } else {
                let mrow = &m_im[p * m_pos..p * m_pos + m_pos];
                for c in 0..m_pos {
                    yrow[c] += qip * mrow[c];
                }
            }
        }
    }

    // Assemble A_1 = X_s X_s^T + Y_s Y_s^T and verify 2 Im(W) = 2 (Y_s X_s^T - X_s Y_s^T) == Delta
    let mut a1 = vec![0.0_f64; n * n];
    let mut max_im_err = 0.0_f64;
    for i in 0..n {
        let xi = &x_s[i * m_pos..i * m_pos + m_pos];
        let yi = &y_s[i * m_pos..i * m_pos + m_pos];
        for j in 0..=i {
            let xj = &x_s[j * m_pos..j * m_pos + m_pos];
            let yj = &y_s[j * m_pos..j * m_pos + m_pos];
            let mut s_re = 0.0_f64;
            let mut s_im = 0.0_f64;
            for c in 0..m_pos {
                s_re += xi[c] * xj[c] + yi[c] * yj[c];
                s_im += yi[c] * xj[c] - xi[c] * yj[c];
            }
            a1[i * n + j] = s_re;
            a1[j * n + i] = s_re;
            let err_ij = (2.0 * s_im - delta_in[i * n + j]).abs();
            if err_ij > max_im_err {
                max_im_err = err_ij;
            }
        }
    }
    (a1, max_im_err)
}

/// Complex dense LU solve `A X = B` (`A`, `B` row-major `n x n`) with partial pivoting.
fn complex_lu_solve_mat(n: usize, a_in: &[C64], b_in: &[C64]) -> Vec<C64> {
    let mut lu = a_in.to_vec();
    let mut x = b_in.to_vec();
    let mut piv: Vec<usize> = (0..n).collect();

    for k in 0..n {
        let mut best_r = k;
        let mut best_v = lu[k * n + k].norm_sqr();
        for r in (k + 1)..n {
            let v = lu[r * n + k].norm_sqr();
            if v > best_v {
                best_v = v;
                best_r = r;
            }
        }
        assert!(
            best_v > 1e-30,
            "FAIL-CLOSED: singular matrix in complex_lu_solve_mat at pivot {}",
            k
        );
        if best_r != k {
            piv.swap(k, best_r);
            for j in 0..n {
                lu.swap(k * n + j, best_r * n + j);
            }
        }
        let inv_diag = c64(1.0, 0.0) / lu[k * n + k];
        for i in (k + 1)..n {
            let factor = lu[i * n + k] * inv_diag;
            lu[i * n + k] = factor;
            if factor.norm_sqr() == 0.0 {
                continue;
            }
            let i_row = i * n;
            let k_row = k * n;
            for j in (k + 1)..n {
                let ukj = lu[k_row + j];
                lu[i_row + j] -= factor * ukj;
            }
        }
    }

    // Permute RHS rows into `y`
    let mut y = vec![c64(0.0, 0.0); n * n];
    for i in 0..n {
        let src = piv[i] * n;
        let dst = i * n;
        y[dst..dst + n].copy_from_slice(&x[src..src + n]);
    }

    // Forward substitution: L Y = P B
    for i in 1..n {
        let i_row = i * n;
        for k in 0..i {
            let lik = lu[i_row + k];
            if lik.norm_sqr() == 0.0 {
                continue;
            }
            let k_row = k * n;
            for j in 0..n {
                let ykj = y[k_row + j];
                y[i_row + j] -= lik * ykj;
            }
        }
    }

    // Back substitution: U X = Y
    for i in (0..n).rev() {
        let i_row = i * n;
        for k in (i + 1)..n {
            let uik = lu[i_row + k];
            if uik.norm_sqr() == 0.0 {
                continue;
            }
            let k_row = k * n;
            for j in 0..n {
                let ykj = y[k_row + j];
                y[i_row + j] -= uik * ykj;
            }
        }
        let inv_diag = c64(1.0, 0.0) / lu[i_row + i];
        for j in 0..n {
            y[i_row + j] *= inv_diag;
        }
    }
    x.copy_from_slice(&y);
    x
}

fn dense_mul_c64(n: usize, a: &[C64], b: &[C64]) -> Vec<C64> {
    let mut c = vec![c64(0.0, 0.0); n * n];
    for i in 0..n {
        let i_row = i * n;
        for k in 0..n {
            let aik = a[i_row + k];
            if aik.norm_sqr() == 0.0 {
                continue;
            }
            let k_row = k * n;
            for j in 0..n {
                c[i_row + j] += aik * b[k_row + j];
            }
        }
    }
    c
}

fn dense_dag_c64(n: usize, a: &[C64]) -> Vec<C64> {
    let mut out = vec![c64(0.0, 0.0); n * n];
    for i in 0..n {
        for j in 0..n {
            out[j * n + i] = a[i * n + j].conj();
        }
    }
    out
}

fn dense_unitarity_err_c64(n: usize, u: &[C64]) -> f64 {
    let ud = dense_dag_c64(n, u);
    let prod = dense_mul_c64(n, &ud, u);
    let mut err_sq = 0.0_f64;
    for i in 0..n {
        for j in 0..n {
            let target = if i == j { c64(1.0, 0.0) } else { c64(0.0, 0.0) };
            err_sq += (prod[i * n + j] - target).norm_sqr();
        }
    }
    err_sq.sqrt()
}

fn dense_commutator_norm_c64(n: usize, a: &[C64], b: &[C64]) -> f64 {
    let ab = dense_mul_c64(n, a, b);
    let ba = dense_mul_c64(n, b, a);
    let mut s = 0.0_f64;
    for idx in 0..(n * n) {
        s += (ab[idx] - ba[idx]).norm_sqr();
    }
    s.sqrt()
}

/// Matrix exponential `exp(i * alpha * A)` via scaling-and-squaring degree-18 Taylor series.
fn general_expi_c64(n: usize, a: &[C64], alpha: f64) -> Vec<C64> {
    let mut m = vec![c64(0.0, 0.0); n * n];
    let mut norm_sq = 0.0_f64;
    for idx in 0..(n * n) {
        let v = c64(0.0, alpha) * a[idx];
        norm_sq += v.norm_sqr();
        m[idx] = v;
    }
    let norm = norm_sq.sqrt();
    let mut squarings = 0_u32;
    let mut scale = 1.0_f64;
    while norm / scale > 0.25 {
        scale *= 2.0;
        squarings += 1;
    }
    for v in &mut m {
        *v = *v / scale;
    }
    let mut acc = vec![c64(0.0, 0.0); n * n];
    let mut term = vec![c64(0.0, 0.0); n * n];
    for i in 0..n {
        acc[i * n + i] = c64(1.0, 0.0);
        term[i * n + i] = c64(1.0, 0.0);
    }
    for k in 1..=18 {
        term = dense_mul_c64(n, &term, &m);
        let inv_k = 1.0 / (k as f64);
        for idx in 0..(n * n) {
            term[idx] *= inv_k;
            acc[idx] += term[idx];
        }
    }
    for _ in 0..squarings {
        acc = dense_mul_c64(n, &acc, &acc);
    }
    acc
}

fn fit_power_law_exponent(xs: &[f64], ys: &[f64]) -> f64 {
    let m = xs.len() as f64;
    let lx: Vec<f64> = xs.iter().map(|x| x.ln()).collect();
    let ly: Vec<f64> = ys.iter().map(|y| y.abs().max(1e-30).ln()).collect();
    let mx = lx.iter().sum::<f64>() / m;
    let my = ly.iter().sum::<f64>() / m;
    let mut num = 0.0_f64;
    let mut den = 0.0_f64;
    for i in 0..xs.len() {
        num += (lx[i] - mx) * (ly[i] - my);
        den += (lx[i] - mx).powi(2);
    }
    num / den
}

fn bessel_mean_rms(vals: &[f64]) -> (f64, f64, f64) {
    let m = vals.len() as f64;
    let mean = vals.iter().sum::<f64>() / m;
    let denom = if vals.len() > 1 {
        (vals.len() - 1) as f64
    } else {
        1.0
    };
    let var = vals.iter().map(|v| (v - mean).powi(2)).sum::<f64>() / denom;
    let rms = var.sqrt();
    (mean, rms, rms / (mean.abs() + 1e-30))
}

// =================================================================================================
// SECTION 1. SPECIAL FUNCTIONS: EXACT BESSEL J_1, Y_1, K_1 & COMPLEX K_1(z) (Re z > 0)
// =================================================================================================

const EULER_GAMMA: f64 = 0.577_215_664_901_532_9;

/// Exact real Bessel J_1(x) and Y_1(x) for x > 0 via convergent power series (x <= 10)
/// and Hankel asymptotic expansion (x > 10), accurate to < 1e-13.
fn bessel_j1_y1_real(x: f64) -> (f64, f64) {
    assert!(x > 0.0, "bessel_j1_y1_real requires x > 0");
    if x <= 10.0 {
        let half_x = 0.5 * x;
        let x2_4 = half_x * half_x;
        let mut term = half_x; // (x/2)^(2k+1) / (k! (k+1)!) with sign (-1)^k
        let mut j1 = term;
        let mut h_k = 0.0_f64;
        let mut h_kp1 = 1.0_f64;
        let mut y_sum = term * (h_k + h_kp1);
        for k in 1..=36 {
            let kf = k as f64;
            term *= -x2_4 / (kf * (kf + 1.0));
            j1 += term;
            h_k = h_kp1;
            h_kp1 += 1.0 / (kf + 1.0);
            y_sum += term * (h_k + h_kp1);
            if term.abs() * (h_k + h_kp1) < 1e-16 * (j1.abs() + 1.0) {
                break;
            }
        }
        let y1 = (2.0 / PI) * (half_x.ln() + EULER_GAMMA) * j1
            - 2.0 / (PI * x)
            - (1.0 / PI) * y_sum;
        (j1, y1)
    } else {
        // Hankel asymptotic expansion for nu = 1:
        //   J_1(x) = sqrt(2/(pi x)) (P_1(x) cos(chi) - Q_1(x) sin(chi))
        //   Y_1(x) = sqrt(2/(pi x)) (P_1(x) sin(chi) + Q_1(x) cos(chi)), chi = x - 3 pi / 4
        let mu = 4.0_f64; // 4 * nu^2 for nu = 1
        let inv_8x = 1.0 / (8.0 * x);
        let mut a = [1.0_f64; 12];
        for k in 1..12 {
            let odd = (2 * k - 1) as f64;
            a[k] = a[k - 1] * (mu - odd * odd) / ((k as f64) * 8.0 * x);
        }
        let p = 1.0 - a[2] + a[4] - a[6] + a[8] - a[10];
        let q = a[1] - a[3] + a[5] - a[7] + a[9] - a[11];
        let _ = inv_8x;
        let chi = x - 0.75 * PI;
        let pref = (2.0 / (PI * x)).sqrt();
        let (sc, cc) = chi.sin_cos();
        (pref * (p * cc - q * sc), pref * (p * sc + q * cc))
    }
}

/// Exact modified Bessel K_1(z) for Re(z) > 0 (covers both spacelike real x > 0 and regulated
/// complex first-quadrant z = m sqrt(sigma + i eps^2)).
/// Power series for |z| <= 10.5 (exact to < 1e-13), asymptotic expansion for |z| > 10.5 (< 1e-14).
fn bessel_k1_complex(z: C64) -> C64 {
    let r = z.norm();
    assert!(r > 0.0, "bessel_k1_complex requires |z| > 0");
    if r <= 10.5 {
        let half_z = z * 0.5;
        let z2_4 = half_z * half_z;
        let mut term = half_z;
        let mut i1 = term;
        let mut h_k = 0.0_f64;
        let mut h_kp1 = 1.0_f64;
        let mut sum_h = term * (h_k + h_kp1);
        for k in 1..=36 {
            let kf = k as f64;
            term = (term * z2_4) / (kf * (kf + 1.0));
            i1 += term;
            h_k = h_kp1;
            h_kp1 += 1.0 / (kf + 1.0);
            sum_h += term * (h_k + h_kp1);
            if term.norm() * (h_k + h_kp1) < 1e-16 * (i1.norm() + 1.0) {
                break;
            }
        }
        let log_term = half_z.ln_principal() + c64(EULER_GAMMA, 0.0);
        (c64(1.0, 0.0) / z) + log_term * i1 - sum_h * 0.5
    } else {
        // Asymptotic expansion K_1(z) ~ sqrt(pi/(2 z)) e^{-z} sum_{k=0}^K a_k / (8 z)^k
        let mu = 4.0_f64;
        let inv_8z = c64(1.0, 0.0) / (z * 8.0);
        let mut sum = c64(1.0, 0.0);
        let mut term = c64(1.0, 0.0);
        for k in 1..=14 {
            let odd = (2 * k - 1) as f64;
            term = term * inv_8z * ((mu - odd * odd) / (k as f64));
            sum += term;
            if term.norm() < 1e-16 {
                break;
            }
        }
        let pref = (c64(PI / 2.0, 0.0) / z).sqrt_principal() * (-z).exp();
        pref * sum
    }
}

/// Independent dual-method integral quadrature for K_1(z) (Re z > 0):
///   K_1(z) = int_0^inf exp(-z cosh t) cosh t dt
/// via composite midpoint rule on t in [0, t_max] (super-exponentially decaying integrand!).
fn bessel_k1_quadrature(z: C64) -> C64 {
    assert!(z.re > 0.0, "bessel_k1_quadrature requires Re(z) > 0");
    // Choose t_max such that z.re * cosh(t_max) >= 42 -> exp(-42) < 6e-19
    let t_max = ((42.0 / z.re).max(2.0)).acosh().max(4.5).min(14.0);
    let n_pts = 4096_usize;
    let h = t_max / (n_pts as f64);
    let mut acc = c64(0.0, 0.0);
    for k in 0..n_pts {
        let t = ((k as f64) + 0.5) * h;
        let ct = t.cosh();
        let ex = (-z * ct).exp();
        acc += ex * (ct * h);
    }
    acc
}

/// Exact analytic continuum 4D one-loop BPHZ bubble B_ren^{cont}(s; 0) for scalar mass m.
fn continuum_bphz_bubble_analytic(s: f64, mass_m: f64) -> C64 {
    let m2 = mass_m * mass_m;
    let inv_16pi2 = 1.0 / (16.0 * PI * PI);
    if s <= 0.0 {
        if s.abs() < 1e-15 {
            return c64(0.0, 0.0);
        }
        let beta = (1.0 - 4.0 * m2 / s).sqrt();
        let re = inv_16pi2 * (2.0 - beta * ((beta + 1.0) / (beta - 1.0)).ln());
        c64(re, 0.0)
    } else if s < 4.0 * m2 {
        let a = (4.0 * m2 / s - 1.0).sqrt();
        let re = inv_16pi2 * (2.0 - 2.0 * a * (1.0 / a).atan());
        c64(re, 0.0)
    } else {
        let beta = (1.0 - 4.0 * m2 / s).sqrt();
        let re = inv_16pi2 * (2.0 - beta * ((1.0 + beta) / (1.0 - beta)).ln());
        let im = beta / (16.0 * PI);
        c64(re, im)
    }
}

/// Exact continuum massive 4D Feynman propagator G_F^{(eps)}(sigma) = (m / (4 pi^2 w)) K_1(m w),
/// where w = sqrt(sigma + i eps^2) lies strictly in the first quadrant for all real sigma.
#[inline]
fn continuum_massive_gf_regulated(sigma: f64, mass_m: f64, eps2: f64) -> C64 {
    let w = c64(sigma, eps2).sqrt_principal();
    let mw = w * mass_m;
    let k1 = bessel_k1_complex(mw);
    (k1 * (mass_m / (4.0 * PI * PI))) / w
}

/// Exact sharp-split continuum massive 4D Feynman propagator away from the lightcone (|sigma| > 0):
///   sigma > 0 (spacelike, r = sqrt(sigma)):   (m / (4 pi^2 r)) K_1(m r)
///   sigma < 0 (timelike, tau = sqrt(-sigma)): (m / (8 pi tau)) (Y_1(m tau) + i J_1(m tau))
#[inline]
fn continuum_massive_gf_exact_split(sigma: f64, mass_m: f64) -> C64 {
    if sigma > 0.0 {
        let r = sigma.sqrt();
        let k1 = bessel_k1_complex(c64(mass_m * r, 0.0)).re;
        c64(mass_m * k1 / (4.0 * PI * PI * r), 0.0)
    } else {
        let tau = (-sigma).sqrt();
        let (j1, y1) = bessel_j1_y1_real(mass_m * tau);
        let pref = mass_m / (8.0 * PI * tau);
        c64(pref * y1, pref * j1)
    }
}

// =================================================================================================
// SECTION 2. PART 1 - MASSIVE 4D JOHNSTON PROPAGATOR & MASSIVE K_1/H_1^(2) BPHZ SCATTERING
// =================================================================================================

fn sprinkle_4d_diamond(n: usize, seed: u64) -> Vec<[f64; 4]> {
    let mut rng = SplitMix64::new(seed);
    let mut pts: Vec<[f64; 4]> = Vec::with_capacity(n);
    while pts.len() < n {
        let t = rng.next_unit() - 0.5;
        let r_max = 0.5 - t.abs();
        let x = rng.next_unit() - 0.5;
        let y = rng.next_unit() - 0.5;
        let z = rng.next_unit() - 0.5;
        if x * x + y * y + z * z < r_max * r_max {
            pts.push([t, x, y, z]);
        }
    }
    pts.sort_by(|a, b| a[0].total_cmp(&b[0]));
    pts
}

fn build_causal_and_link_matrices_4d(pts: &[[f64; 4]]) -> (Vec<u8>, Vec<u8>, usize, usize) {
    let n = pts.len();
    let n_words = (n + 63) / 64;
    let mut c_mat = vec![0_u8; n * n];
    let mut past_bits = vec![0_u64; n * n_words];
    let mut future_bits = vec![0_u64; n * n_words];
    let mut causal_pairs = 0_usize;

    for i in 0..n {
        for j in 0..i {
            let dt = pts[i][0] - pts[j][0];
            if dt <= 0.0 {
                continue;
            }
            let dx = pts[i][1] - pts[j][1];
            let dy = pts[i][2] - pts[j][2];
            let dz = pts[i][3] - pts[j][3];
            if dt * dt > dx * dx + dy * dy + dz * dz {
                c_mat[i * n + j] = 1;
                past_bits[i * n_words + (j / 64)] |= 1_u64 << (j % 64);
                future_bits[j * n_words + (i / 64)] |= 1_u64 << (i % 64);
                causal_pairs += 1;
            }
        }
    }

    let mut l_mat = vec![0_u8; n * n];
    let mut link_count = 0_usize;
    for i in 0..n {
        let pi = &past_bits[i * n_words..(i + 1) * n_words];
        for j in 0..i {
            if c_mat[i * n + j] == 0 {
                continue;
            }
            let fj = &future_bits[j * n_words..(j + 1) * n_words];
            let mut has_mid = false;
            for w in 0..n_words {
                if (pi[w] & fj[w]) != 0 {
                    has_mid = true;
                    break;
                }
            }
            if !has_mid {
                l_mat[i * n + j] = 1;
                link_count += 1;
            }
        }
    }
    (c_mat, l_mat, causal_pairs, link_count)
}

/// Solve exact strictly lower-triangular Johnston resolvent:
///   (I + (m^2 / rho) K_0) K_m = K_0, where K_0 = a_4 * M (a_4 = sqrt(rho/6) / (2 pi)).
fn solve_johnston_retarded(n: usize, m_mat: &[u8], a_coeff: f64, b_coeff: f64) -> (Vec<f64>, f64) {
    let mut row_nz: Vec<Vec<usize>> = vec![Vec::new(); n];
    for i in 0..n {
        for k in 0..i {
            if m_mat[i * n + k] != 0 {
                row_nz[i].push(k);
            }
        }
    }
    let mut kr = vec![0.0_f64; n * n];
    for j in 0..n {
        for i in (j + 1)..n {
            let mut rhs = if m_mat[i * n + j] != 0 { a_coeff } else { 0.0 };
            if b_coeff != 0.0 {
                for &k in &row_nz[i] {
                    if k > j {
                        rhs -= b_coeff * kr[k * n + j];
                    }
                }
            }
            kr[i * n + j] = rhs;
        }
    }
    let mut res_sq = 0.0_f64;
    let mut ref_sq = 0.0_f64;
    for i in 0..n {
        for j in 0..i {
            let mut lhs = kr[i * n + j];
            if b_coeff != 0.0 {
                for &k in &row_nz[i] {
                    if k > j {
                        lhs += b_coeff * kr[k * n + j];
                    }
                }
            }
            let rhs = if m_mat[i * n + j] != 0 { a_coeff } else { 0.0 };
            res_sq += (lhs - rhs).powi(2);
            ref_sq += rhs * rhs;
        }
    }
    (kr, res_sq.sqrt() / (ref_sq.sqrt() + 1e-30))
}

fn build_exact_lorentz_boosts() -> ([(&'static str, [[f64; 4]; 4]); 4], f64) {
    let lam_x_5_3: [[f64; 4]; 4] = [
        [5.0 / 3.0, 4.0 / 3.0, 0.0, 0.0],
        [4.0 / 3.0, 5.0 / 3.0, 0.0, 0.0],
        [0.0, 0.0, 1.0, 0.0],
        [0.0, 0.0, 0.0, 1.0],
    ];
    let lam_111_2: [[f64; 4]; 4] = [
        [2.0, 1.0, 1.0, 1.0],
        [1.0, 4.0 / 3.0, 1.0 / 3.0, 1.0 / 3.0],
        [1.0, 1.0 / 3.0, 4.0 / 3.0, 1.0 / 3.0],
        [1.0, 1.0 / 3.0, 1.0 / 3.0, 4.0 / 3.0],
    ];
    let lam_xy_z3: [[f64; 4]; 4] = [
        [3.0, 2.0, 2.0, 0.0],
        [2.0, 2.0, 1.0, 0.0],
        [2.0, 1.0, 2.0, 0.0],
        [0.0, 0.0, 0.0, 1.0],
    ];
    let lam_111_z7: [[f64; 4]; 4] = [
        [7.0, 4.0, 4.0, 4.0],
        [4.0, 3.0, 2.0, 2.0],
        [4.0, 2.0, 3.0, 2.0],
        [4.0, 2.0, 2.0, 3.0],
    ];
    let boosts = [
        ("Lambda_x_gamma_5_3", lam_x_5_3),
        ("Lambda_111_gamma_2", lam_111_2),
        ("Lambda_xy_Z_gamma_3", lam_xy_z3),
        ("Lambda_111_Z_gamma_7", lam_111_z7),
    ];
    let eta = [-1.0_f64, 1.0, 1.0, 1.0];
    let mut max_eta_err = 0.0_f64;
    for &(_, lam) in &boosts {
        for i in 0..4 {
            for j in 0..4 {
                let mut s = 0.0_f64;
                for k in 0..4 {
                    s += lam[k][i] * eta[k] * lam[k][j];
                }
                let target = if i == j { eta[i] } else { 0.0 };
                max_eta_err = max_eta_err.max((s - target).abs());
            }
        }
    }
    (boosts, max_eta_err)
}

#[inline]
fn apply_lorentz_vec(lam: &[[f64; 4]; 4], p: [f64; 4]) -> [f64; 4] {
    let mut q = [0.0_f64; 4];
    for i in 0..4 {
        for j in 0..4 {
            q[i] += lam[i][j] * p[j];
        }
    }
    q
}

#[inline]
fn minkowski_dot(a: [f64; 4], b: [f64; 4]) -> f64 {
    -a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3]
}

fn boost_4d_points(pts: &[[f64; 4]], lam: &[[f64; 4]; 4]) -> Vec<[f64; 4]> {
    let mut out: Vec<[f64; 4]> = pts.iter().map(|&p| apply_lorentz_vec(lam, p)).collect();
    out.sort_by(|a, b| a[0].total_cmp(&b[0]));
    out
}

fn eval_single_channel_scattering(
    g_r: f64,
    re_b: f64,
    rho_eff: f64,
    wrong_sign_ieps: bool,
) -> (C64, C64, f64, f64) {
    let im_b = if wrong_sign_ieps { -rho_eff } else { rho_eff };
    let denom = c64(1.0 - g_r * re_b, -g_r * im_b);
    let t = c64(g_r, 0.0) / denom;
    let s = c64(1.0, 0.0) + c64(0.0, 2.0 * rho_eff) * t;
    let opt_err = (t.im - rho_eff * t.norm_sqr()).abs();
    let unit_err = (s.norm_sqr() - 1.0).abs();
    (t, s, opt_err, unit_err)
}

#[derive(Clone, Debug)]
struct SjPropagatorScatteringResult {
    kr_solve_residual: f64,
    sj_im_w_err: f64,
    gf_identity_err: f64,
    min_a_bare_eig: f64,
    b_bare_re: f64,
    b_bare_s0_re: f64,
    b_ren_re: f64,
    rho_eff_s: f64,
    t_ren_re: f64,
    t_ren_im: f64,
    t_ren_abs: f64,
    s_ren_re: f64,
    s_ren_im: f64,
    s_ren_minus_1_abs: f64,
    optical_err_s: f64,
    unitarity_err_s: f64,
    wrong_sign_optical_err: f64,
    wrong_sign_unitarity_err: f64,
    sigma_mat_bphz_ren: f64,
    mat_bphz_optical_err: f64,
    mat_bphz_unitarity_err: f64,
}

/// Evaluate exact Sorkin-Johnston BPHZ scattering for a given strictly lower-triangular retarded
/// matrix `kr` (`K_m` or `K_0`), verifying `W = Pos(i(K - K^T)) = A_1 + (i/2) Delta` and exact
/// Feynman identity `G_F = K + i W = K_sym + i A_1`.
fn eval_sj_from_retarded(
    n: usize,
    rho: f64,
    kr: &[f64],
    kr_solve_residual: f64,
    cos_p: &[f64],
    sin_p: &[f64],
    cos_p0: &[f64],
    sin_p0: &[f64],
    g_r: f64,
    eval_matrix_channel: bool,
) -> SjPropagatorScatteringResult {
    let mut k_sym = vec![0.0_f64; n * n];
    let mut delta = vec![0.0_f64; n * n];
    for i in 0..n {
        for j in 0..n {
            let kij = kr[i * n + j];
            let kji = kr[j * n + i];
            k_sym[i * n + j] = 0.5 * (kij + kji);
            delta[i * n + j] = kij - kji;
        }
    }

    let (a1, sj_im_w_err) = sorkin_johnston_positive_part(n, &delta);
    assert!(
        sj_im_w_err <= 1e-11,
        "FAIL-CLOSED SJ WIGHTMAN VIOLATION: max |2 Im(W) - Delta| = {:.3e}",
        sj_im_w_err
    );

    // Explicit identity check: G_F = K_R + i W = K_R + i(A_1 + (i/2) Delta) == K_sym + i A_1
    let mut gf_id_err = 0.0_f64;
    for idx in 0..(n * n) {
        let gf_from_w = c64(kr[idx] - 0.5 * delta[idx], a1[idx]);
        let gf_sym = c64(k_sym[idx], a1[idx]);
        gf_id_err = gf_id_err.max((gf_from_w - gf_sym).norm());
    }

    let inv_rho = 1.0 / rho;
    let mut k_bare = vec![0.0_f64; n * n];
    let mut a_bare = vec![0.0_f64; n * n];
    for idx in 0..(n * n) {
        let ks = k_sym[idx];
        let ae = a1[idx];
        let de = delta[idx];
        k_bare[idx] = 2.0 * inv_rho * ks * ae;
        a_bare[idx] = inv_rho * (ae * ae - 0.25 * de * de);
    }

    let (sa, ua) = real_sym_eig(n, &a_bare);
    let min_a_bare_eig = sa.iter().copied().fold(f64::INFINITY, f64::min);
    assert!(
        min_a_bare_eig >= -1e-11,
        "FAIL-CLOSED PSD VIOLATION: min eigenvalue of Cutkosky A_bare is {:.3e}",
        min_a_bare_eig
    );

    let mut b_bare_re_sum = 0.0_f64;
    let mut b_bare_s0_re_sum = 0.0_f64;
    let mut rho_eff_sum = 0.0_f64;
    for i in 0..n {
        let ci = cos_p[i];
        let si = sin_p[i];
        let ci0 = cos_p0[i];
        let si0 = sin_p0[i];
        let i_row = i * n;
        for j in 0..n {
            let cos_diff = ci * cos_p[j] + si * sin_p[j];
            let cos_diff0 = ci0 * cos_p0[j] + si0 * sin_p0[j];
            let kij = k_bare[i_row + j];
            b_bare_re_sum += cos_diff * kij;
            b_bare_s0_re_sum += cos_diff0 * kij;
            rho_eff_sum += cos_diff * a_bare[i_row + j];
        }
    }
    let inv_n = 1.0 / (n as f64);
    let b_bare_re = b_bare_re_sum * inv_n;
    let b_bare_s0_re = b_bare_s0_re_sum * inv_n;
    let b_ren_re = b_bare_re - b_bare_s0_re;
    let rho_eff_s = rho_eff_sum * inv_n;
    assert!(
        rho_eff_s >= -1e-12,
        "FAIL-CLOSED PHASE-SPACE VIOLATION: rho_eff_s = {:.3e} < 0",
        rho_eff_s
    );

    let (t_ren, s_ren, optical_err_s, unitarity_err_s) =
        eval_single_channel_scattering(g_r, b_ren_re, rho_eff_s, false);
    let (_t_bad, _s_bad, wrong_sign_optical_err, wrong_sign_unitarity_err) =
        eval_single_channel_scattering(g_r, b_ren_re, rho_eff_s, true);

    let (sigma_mat_bphz_ren, mat_bphz_optical_err, mat_bphz_unitarity_err) =
        if eval_matrix_channel {
            // Compute B = A_bare^{1/2} = U diag(sqrt(lam_+)) U^T with unit-stride transposed U^T
            let mut b_sqrt = vec![0.0_f64; n * n];
            let mut u_scaled = vec![0.0_f64; n * n];
            let mut ua_t = vec![0.0_f64; n * n];
            for k in 0..n {
                let rlam = if sa[k] > 0.0 { sa[k].sqrt() } else { 0.0 };
                for i in 0..n {
                    let uik = ua[i * n + k];
                    u_scaled[i * n + k] = uik * rlam;
                    ua_t[k * n + i] = uik;
                }
            }
            for i in 0..n {
                let b_row = &mut b_sqrt[i * n..(i + 1) * n];
                let us_row = &u_scaled[i * n..(i + 1) * n];
                for k in 0..n {
                    let uik = us_row[k];
                    if uik == 0.0 {
                        continue;
                    }
                    let ut_row = &ua_t[k * n..(k + 1) * n];
                    for j in 0..n {
                        b_row[j] += uik * ut_row[j];
                    }
                }
            }
            let mut lhs = vec![c64(0.0, 0.0); n * n];
            let mut rhs = vec![c64(0.0, 0.0); n * n];
            for i in 0..n {
                rhs[i * n + i] = c64(g_r, 0.0);
                for j in 0..n {
                    let diag = if i == j { 1.0 } else { 0.0 };
                    let k_ren_ij = k_bare[i * n + j] - if i == j { b_bare_s0_re } else { 0.0 };
                    lhs[i * n + j] = c64(diag - g_r * k_ren_ij, -g_r * a_bare[i * n + j]);
                }
            }
            let t_mat = complex_lu_solve_mat(n, &lhs, &rhs);
            let t_dag = dense_dag_c64(n, &t_mat);
            // Multi-channel optical residual: Im(T) - T^dag A T
            let mut at = vec![c64(0.0, 0.0); n * n];
            for i in 0..n {
                for k in 0..n {
                    let aik = a_bare[i * n + k];
                    if aik == 0.0 {
                        continue;
                    }
                    for j in 0..n {
                        at[i * n + j] += t_mat[k * n + j] * aik;
                    }
                }
            }
            let rhs_opt = dense_mul_c64(n, &t_dag, &at);
            let mut opt_sq = 0.0_f64;
            for idx in 0..(n * n) {
                let im_t = (t_mat[idx] - t_dag[idx]) / c64(0.0, 2.0);
                opt_sq += (im_t - rhs_opt[idx]).norm_sqr();
            }
            // S = I + 2 i B T B
            let mut bt = vec![c64(0.0, 0.0); n * n];
            for i in 0..n {
                for k in 0..n {
                    let bik = b_sqrt[i * n + k];
                    if bik == 0.0 {
                        continue;
                    }
                    for j in 0..n {
                        bt[i * n + j] += t_mat[k * n + j] * bik;
                    }
                }
            }
            let mut s_mat = vec![c64(0.0, 0.0); n * n];
            let mut s_m1_sq = 0.0_f64;
            for i in 0..n {
                for k in 0..n {
                    let btk = bt[i * n + k];
                    if btk.norm_sqr() == 0.0 {
                        continue;
                    }
                    for j in 0..n {
                        s_mat[i * n + j] += btk * b_sqrt[k * n + j];
                    }
                }
                for j in 0..n {
                    let shift = c64(0.0, 2.0) * s_mat[i * n + j];
                    s_m1_sq += shift.norm_sqr();
                    s_mat[i * n + j] = shift + if i == j { c64(1.0, 0.0) } else { c64(0.0, 0.0) };
                }
            }
            let unit_err = dense_unitarity_err_c64(n, &s_mat);
            (0.5 * s_m1_sq, opt_sq.sqrt(), unit_err)
        } else {
            (0.0, 0.0, 0.0)
        };

    SjPropagatorScatteringResult {
        kr_solve_residual,
        sj_im_w_err,
        gf_identity_err: gf_id_err,
        min_a_bare_eig,
        b_bare_re,
        b_bare_s0_re,
        b_ren_re,
        rho_eff_s,
        t_ren_re: t_ren.re,
        t_ren_im: t_ren.im,
        t_ren_abs: t_ren.norm(),
        s_ren_re: s_ren.re,
        s_ren_im: s_ren.im,
        s_ren_minus_1_abs: (s_ren - c64(1.0, 0.0)).norm(),
        optical_err_s,
        unitarity_err_s,
        wrong_sign_optical_err,
        wrong_sign_unitarity_err,
        sigma_mat_bphz_ren,
        mat_bphz_optical_err,
        mat_bphz_unitarity_err,
    }
}

#[derive(Clone, Debug)]
struct DiamondComparisonSample {
    causal_pairs: usize,
    link_count: usize,
    km_vs_k0_rel_diff: f64,
    // (a) Exact massive Johnston K_m + SJ G_F
    sj_massive: SjPropagatorScatteringResult,
    // (c) Massless Hasse-link K_0 + SJ G_F^(0) baseline
    sj_massless: SjPropagatorScatteringResult,
    // (b1) Continuum massive K_1 (spacelike) + H_1^(2) (timelike) regulated kernel
    cont_full_b_bare_re: f64,
    cont_full_b_ren_re: f64,
    cont_full_b_bare_im: f64,
    cont_full_t_ren_abs: f64,
    cont_full_s_ren_minus_1: f64,
    // (b2) Continuum massive H_1^(2) timelike-only truncation (dropping spacelike K_1!)
    cont_tl_b_bare_re: f64,
    cont_tl_b_ren_re: f64,
    cont_tl_b_bare_im: f64,
    // (b3) Sharp-split exact K_1 / H_1^(2) outside |sigma| > eps_rho^2
    cont_sharp_full_b_ren_re: f64,
    cont_sharp_tl_b_ren_re: f64,
}

fn eval_4d_diamond_side_by_side(
    pts: &[[f64; 4]],
    mass_m: f64,
    g_r: f64,
    p_ext: [f64; 4],
    p_sub: [f64; 4],
    eval_matrix_channel: bool,
) -> DiamondComparisonSample {
    let n = pts.len();
    let v4 = PI / 24.0;
    let rho = (n as f64) / v4;
    let (_c_mat, l_mat, causal_pairs, link_count) = build_causal_and_link_matrices_4d(pts);

    let a4 = (rho / 6.0).sqrt() / (2.0 * PI);
    let b4 = (mass_m * mass_m) * a4 / rho;
    let (k_m, km_res) = solve_johnston_retarded(n, &l_mat, a4, b4);
    let (k_0, k0_res) = solve_johnston_retarded(n, &l_mat, a4, 0.0);

    let mut diff_sq = 0.0_f64;
    let mut ref_sq = 0.0_f64;
    for idx in 0..(n * n) {
        diff_sq += (k_m[idx] - k_0[idx]).powi(2);
        ref_sq += k_0[idx] * k_0[idx];
    }
    let km_vs_k0_rel_diff = diff_sq.sqrt() / (ref_sq.sqrt() + 1e-30);

    let mut cos_p = Vec::with_capacity(n);
    let mut sin_p = Vec::with_capacity(n);
    let mut cos_p0 = Vec::with_capacity(n);
    let mut sin_p0 = Vec::with_capacity(n);
    for &x in pts {
        let ph = minkowski_dot(p_ext, x);
        let ph0 = minkowski_dot(p_sub, x);
        cos_p.push(ph.cos());
        sin_p.push(ph.sin());
        cos_p0.push(ph0.cos());
        sin_p0.push(ph0.sin());
    }

    let sj_massive = eval_sj_from_retarded(
        n,
        rho,
        &k_m,
        km_res,
        &cos_p,
        &sin_p,
        &cos_p0,
        &sin_p0,
        g_r,
        eval_matrix_channel,
    );
    let sj_massless = eval_sj_from_retarded(
        n,
        rho,
        &k_0,
        k0_res,
        &cos_p,
        &sin_p,
        &cos_p0,
        &sin_p0,
        g_r,
        eval_matrix_channel,
    );

    // Continuum massive 4D Feynman propagator kernel G_F^(eps)(sigma) = (m/(4 pi^2 w)) K_1(m w),
    // B(P) = +i int d^4 x cos(P . x) [G_F(x)]^2 => Re B = -Im(G_F^2), Im B = +Re(G_F^2).
    // Compare full spacetime (spacelike K_1 + timelike H_1^(2)) vs timelike-only truncation (sigma < 0).
    let c_eps = 0.35_f64;
    let eps2 = (c_eps * rho.powf(-0.25)).powi(2);
    let mut full_re_p = 0.0_f64;
    let mut full_re_0 = 0.0_f64;
    let mut full_im_p = 0.0_f64;
    let mut tl_re_p = 0.0_f64;
    let mut tl_re_0 = 0.0_f64;
    let mut tl_im_p = 0.0_f64;
    let mut sharp_full_re_p = 0.0_f64;
    let mut sharp_full_re_0 = 0.0_f64;
    let mut sharp_tl_re_p = 0.0_f64;
    let mut sharp_tl_re_0 = 0.0_f64;

    for i in 0..n {
        let ci = cos_p[i];
        let si = sin_p[i];
        let ci0 = cos_p0[i];
        let si0 = sin_p0[i];
        for j in 0..i {
            let dt = pts[i][0] - pts[j][0];
            let dx = pts[i][1] - pts[j][1];
            let dy = pts[i][2] - pts[j][2];
            let dz = pts[i][3] - pts[j][3];
            let sigma = -(dt * dt) + dx * dx + dy * dy + dz * dz;
            let cos_diff = ci * cos_p[j] + si * sin_p[j];
            let cos_diff0 = ci0 * cos_p0[j] + si0 * sin_p0[j];

            let gf = continuum_massive_gf_regulated(sigma, mass_m, eps2);
            let gf2 = gf * gf;
            let re_b_ij = -gf2.im;
            let im_b_ij = gf2.re;
            full_re_p += cos_diff * re_b_ij;
            full_re_0 += cos_diff0 * re_b_ij;
            full_im_p += cos_diff * im_b_ij;
            if sigma < 0.0 {
                tl_re_p += cos_diff * re_b_ij;
                tl_re_0 += cos_diff0 * re_b_ij;
                tl_im_p += cos_diff * im_b_ij;
            }
            if sigma.abs() > eps2 {
                let gfs = continuum_massive_gf_exact_split(sigma, mass_m);
                let gfs2 = gfs * gfs;
                let s_re = -gfs2.im;
                sharp_full_re_p += cos_diff * s_re;
                sharp_full_re_0 += cos_diff0 * s_re;
                if sigma < 0.0 {
                    sharp_tl_re_p += cos_diff * s_re;
                    sharp_tl_re_0 += cos_diff0 * s_re;
                }
            }
        }
    }
    let scale = 2.0 / ((n as f64) * rho);
    let cont_full_b_bare_re = full_re_p * scale;
    let cont_full_b_ren_re = (full_re_p - full_re_0) * scale;
    let cont_full_b_bare_im = full_im_p * scale;
    let cont_tl_b_bare_re = tl_re_p * scale;
    let cont_tl_b_ren_re = (tl_re_p - tl_re_0) * scale;
    let cont_tl_b_bare_im = tl_im_p * scale;
    let cont_sharp_full_b_ren_re = (sharp_full_re_p - sharp_full_re_0) * scale;
    let cont_sharp_tl_b_ren_re = (sharp_tl_re_p - sharp_tl_re_0) * scale;

    // Continuum phase space at s = 12, m = 1.5: rho_cont = beta / (16 pi)
    let beta = (1.0 - 4.0 * mass_m * mass_m / (-minkowski_dot(p_ext, p_ext))).sqrt();
    let rho_cont = beta / (16.0 * PI);
    let (t_cf, s_cf, _, _) = eval_single_channel_scattering(g_r, cont_full_b_ren_re, rho_cont, false);

    DiamondComparisonSample {
        causal_pairs,
        link_count,
        km_vs_k0_rel_diff,
        sj_massive,
        sj_massless,
        cont_full_b_bare_re,
        cont_full_b_ren_re,
        cont_full_b_bare_im,
        cont_full_t_ren_abs: t_cf.norm(),
        cont_full_s_ren_minus_1: (s_cf - c64(1.0, 0.0)).norm(),
        cont_tl_b_bare_re,
        cont_tl_b_ren_re,
        cont_tl_b_bare_im,
        cont_sharp_full_b_ren_re,
        cont_sharp_tl_b_ren_re,
    }
}

struct BesselCrossCheckRow {
    label: String,
    z_re: f64,
    z_im: f64,
    series_re: f64,
    series_im: f64,
    quad_re: f64,
    quad_im: f64,
    abs_err: f64,
}

struct BoostAuditRow {
    boost_name: String,
    causal_pair_diff: i64,
    link_count_diff: i64,
    km_b_ren_drift: f64,
    km_t_ren_drift: f64,
    km_s_ren_drift: f64,
    km_sigma_mat_drift: f64,
    cont_full_b_ren_drift: f64,
    cont_tl_b_ren_drift: f64,
    optical_err_boosted: f64,
    unitarity_err_boosted: f64,
}

struct DensityComparisonRow {
    n_events: usize,
    ensembles: usize,
    mean_km_vs_k0_rel_diff: f64,
    // (a) Exact massive Johnston K_m + SJ G_F
    km_mean_b_bare_re: f64,
    km_mean_b_bare_s0_re: f64,
    km_mean_b_ren_re: f64,
    km_rms_b_ren_re: f64,
    km_sem_b_ren_re: f64,
    km_rel_rms_b_ren_re: f64,
    km_mean_rho_eff_s: f64,
    km_mean_t_ren_abs: f64,
    km_mean_s_ren_minus_1: f64,
    km_mean_sigma_mat: f64,
    km_rel_rms_sigma_mat: f64,
    km_max_optical_err_s: f64,
    km_max_unitarity_err_s: f64,
    km_max_mat_optical_err: f64,
    km_max_mat_unitarity_err: f64,
    km_min_wrong_sign_optical_err: f64,
    km_min_wrong_sign_unitarity_err: f64,
    km_min_a_bare_eig: f64,
    km_max_solve_res: f64,
    km_max_sj_im_w_err: f64,
    // (c) Massless Hasse-link K_0 + SJ G_F^(0) baseline
    k0_mean_b_bare_re: f64,
    k0_mean_b_ren_re: f64,
    k0_rel_rms_b_ren_re: f64,
    k0_mean_rho_eff_s: f64,
    k0_mean_t_ren_abs: f64,
    k0_mean_s_ren_minus_1: f64,
    k0_mean_sigma_mat: f64,
    // (b1) Two-sided +i eps^2 lightcone-collar regulated continuum massive kernel (sigma unconstrained;
    //      T_ren/S_ren evaluated with analytic continuum phase space rho_cont)
    cont_full_mean_b_bare_re: f64,
    cont_full_mean_b_ren_re: f64,
    cont_full_rms_b_ren_re: f64,
    cont_full_sem_b_ren_re: f64,
    cont_full_rel_rms_b_ren_re: f64,
    cont_full_mean_b_bare_im: f64,
    cont_full_mean_t_ren_abs: f64,
    cont_full_mean_s_ren_minus_1: f64,
    // (b2) One-sided lightcone-collar chop (sigma < 0 only, dropping the spacelike side of +i eps^2)
    cont_tl_mean_b_bare_re: f64,
    cont_tl_mean_b_ren_re: f64,
    cont_tl_rel_rms_b_ren_re: f64,
    cont_tl_mean_b_bare_im: f64,
    // (b3) Sharp-split exact K_1 (sigma > 0, purely real => -Im(D_F^2) === 0) vs H_1^(2) (sigma < 0)
    cont_sharp_full_mean_b_ren_re: f64,
    cont_sharp_tl_mean_b_ren_re: f64,
}

struct FixedClockControlRow {
    lattice_name: String,
    n_rest_sites: usize,
    n_boosted_sites: usize,
    b_ren_rest: f64,
    b_ren_boosted: f64,
    sigma_mat_rest: f64,
    sigma_mat_boosted: f64,
    relative_b_ren_shift: f64,
    relative_sigma_shift: f64,
}

struct Part1Report {
    mass_m: f64,
    mandelstam_s: f64,
    subtraction_s0: f64,
    renormalized_coupling_g_r: f64,
    c_eps_lightcone: f64,
    lorentz_boost_eta_err: f64,
    continuum_analytic_b_ren_re: f64,
    continuum_analytic_b_ren_im: f64,
    bessel_k1_quadrature_max_err: f64,
    bessel_timelike_continuation_max_err: f64,
    bessel_cross_checks: Vec<BesselCrossCheckRow>,
    free_control_t_ren_abs: f64,
    free_control_s_minus_1_abs: f64,
    boost_invariance_n256: Vec<BoostAuditRow>,
    density_comparison: Vec<DensityComparisonRow>,
    // Candid N_min -> N_max mean drifts, scaling slopes, and two-sided collar cancellation diagnostics
    km_b_ren_drift_fraction: f64,
    km_b_ren_power_slope: f64,
    km_s_ren_drift_fraction: f64,
    km_sigma_mat_drift_fraction: f64,
    k0_b_ren_drift_fraction: f64,
    k0_b_ren_power_slope: f64,
    cont_tl_b_ren_drift_fraction: f64,
    cont_tl_b_ren_power_slope: f64,
    cont_sharp_full_vs_tl_max_diff: f64,
    cont_full_vs_tl_nmax_suppression_ratio: f64,
    km_rms_slope_b_ren: f64,
    fixed_clock_control: FixedClockControlRow,
}

fn run_part1(mode: RunMode) -> Part1Report {
    let mass_m = 1.5_f64;
    let mandelstam_s = 12.0_f64;
    let subtraction_s0 = 0.0_f64;
    let g_r = 40.0_f64;
    let c_eps = 0.35_f64;
    let p_ext = [mandelstam_s.sqrt(), 0.0, 0.0, 0.0];
    let p_sub = [0.0, 0.0, 0.0, 0.0];

    let (boosts_4d, lorentz_boost_eta_err) = build_exact_lorentz_boosts();
    let cont_exact = continuum_bphz_bubble_analytic(mandelstam_s, mass_m);

    // 1. Dual-method verification of K_1(z) (series/asymptotic vs 4096-point composite midpoint
    //    quadrature) and timelike continuation K_1(i x) = -(pi/2)(J_1(x) - i Y_1(x)) to < 1e-12!
    let k1_test_points: [(&str, C64); 7] = [
        ("spacelike_z0.25", c64(0.25, 0.0)),
        ("spacelike_z1.50", c64(1.50, 0.0)),
        ("spacelike_z4.20", c64(4.20, 0.0)),
        ("spacelike_z8.50", c64(8.50, 0.0)),
        ("spacelike_asymptotic_z12.0", c64(12.0, 0.0)),
        ("lightcone_quadrant_0.6+0.6i", c64(0.6, 0.6)),
        ("timelike_reg_0.25+1.4i", c64(0.25, 1.4)),
    ];
    let mut bessel_cross_checks = Vec::new();
    let mut bessel_k1_quadrature_max_err = 0.0_f64;
    for &(label, z) in &k1_test_points {
        let s_val = bessel_k1_complex(z);
        let q_val = bessel_k1_quadrature(z);
        let err = (s_val - q_val).norm();
        bessel_k1_quadrature_max_err = bessel_k1_quadrature_max_err.max(err);
        bessel_cross_checks.push(BesselCrossCheckRow {
            label: label.to_string(),
            z_re: z.re,
            z_im: z.im,
            series_re: s_val.re,
            series_im: s_val.im,
            quad_re: q_val.re,
            quad_im: q_val.im,
            abs_err: err,
        });
    }
    let mut bessel_timelike_continuation_max_err = 0.0_f64;
    for &x in &[0.2_f64, 0.75, 1.5, 3.0, 5.5] {
        let k1_ix = bessel_k1_complex(c64(0.0, x));
        let (j1, y1) = bessel_j1_y1_real(x);
        let h1_2_target = c64(-0.5 * PI * j1, 0.5 * PI * y1); // -(pi/2)(J_1 - i Y_1)
        bessel_timelike_continuation_max_err =
            bessel_timelike_continuation_max_err.max((k1_ix - h1_2_target).norm());
    }

    // 2. Exact SO^+(3,1) boost invariance on N = 256 diamond + g_R = 0 free control
    let pts_ref = sprinkle_4d_diamond(256, 0x4d17_2026_0001);
    let ref_sample = eval_4d_diamond_side_by_side(&pts_ref, mass_m, g_r, p_ext, p_sub, true);
    let free_sample = eval_4d_diamond_side_by_side(&pts_ref, mass_m, 0.0, p_ext, p_sub, false);

    let boost_invariance_n256: Vec<BoostAuditRow> = par_map(&boosts_4d, |_, &(name, lam)| {
        let pts_b = boost_4d_points(&pts_ref, &lam);
        let p_ext_b = apply_lorentz_vec(&lam, p_ext);
        let p_sub_b = apply_lorentz_vec(&lam, p_sub);
        let sb = eval_4d_diamond_side_by_side(&pts_b, mass_m, g_r, p_ext_b, p_sub_b, true);
        let km_b_ren_drift = ((sb.sj_massive.b_ren_re - ref_sample.sj_massive.b_ren_re).powi(2)
            + (sb.sj_massive.rho_eff_s - ref_sample.sj_massive.rho_eff_s).powi(2))
        .sqrt();
        let km_t_ren_drift = ((sb.sj_massive.t_ren_re - ref_sample.sj_massive.t_ren_re).powi(2)
            + (sb.sj_massive.t_ren_im - ref_sample.sj_massive.t_ren_im).powi(2))
        .sqrt();
        let km_s_ren_drift = ((sb.sj_massive.s_ren_re - ref_sample.sj_massive.s_ren_re).powi(2)
            + (sb.sj_massive.s_ren_im - ref_sample.sj_massive.s_ren_im).powi(2))
        .sqrt();
        BoostAuditRow {
            boost_name: name.to_string(),
            causal_pair_diff: (sb.causal_pairs as i64) - (ref_sample.causal_pairs as i64),
            link_count_diff: (sb.link_count as i64) - (ref_sample.link_count as i64),
            km_b_ren_drift,
            km_t_ren_drift,
            km_s_ren_drift,
            km_sigma_mat_drift: (sb.sj_massive.sigma_mat_bphz_ren
                - ref_sample.sj_massive.sigma_mat_bphz_ren)
                .abs(),
            cont_full_b_ren_drift: (sb.cont_full_b_ren_re - ref_sample.cont_full_b_ren_re).abs(),
            cont_tl_b_ren_drift: (sb.cont_tl_b_ren_re - ref_sample.cont_tl_b_ren_re).abs(),
            optical_err_boosted: sb
                .sj_massive
                .optical_err_s
                .max(sb.sj_massive.mat_bphz_optical_err),
            unitarity_err_boosted: sb
                .sj_massive
                .unitarity_err_s
                .max(sb.sj_massive.mat_bphz_unitarity_err),
        }
    });

    // 3. Density scaling across N in {128, 256, 512, 1024} (m = 8 realizations per N in full mode!)
    let schedule: Vec<(usize, usize)> = if mode == RunMode::Smoke {
        vec![(128, 4), (256, 4)]
    } else {
        vec![(128, 8), (256, 8), (512, 8), (1024, 8)]
    };

    let density_comparison: Vec<DensityComparisonRow> = schedule
        .iter()
        .map(|&(n, ens)| {
            let indices: Vec<usize> = (0..ens).collect();
            let samples = par_map(&indices, |_, &e| {
                let seed = 0x4d17_0000_0000_u64 ^ ((n as u64) << 16) ^ ((e as u64) + 1);
                let pts = sprinkle_4d_diamond(n, seed);
                eval_4d_diamond_side_by_side(&pts, mass_m, g_r, p_ext, p_sub, true)
            });

            let rel_diffs: Vec<f64> = samples.iter().map(|s| s.km_vs_k0_rel_diff).collect();
            let km_bb: Vec<f64> = samples.iter().map(|s| s.sj_massive.b_bare_re).collect();
            let km_bs0: Vec<f64> = samples.iter().map(|s| s.sj_massive.b_bare_s0_re).collect();
            let km_br: Vec<f64> = samples.iter().map(|s| s.sj_massive.b_ren_re).collect();
            let km_rho: Vec<f64> = samples.iter().map(|s| s.sj_massive.rho_eff_s).collect();
            let km_t: Vec<f64> = samples.iter().map(|s| s.sj_massive.t_ren_abs).collect();
            let km_sm1: Vec<f64> = samples.iter().map(|s| s.sj_massive.s_ren_minus_1_abs).collect();
            let km_sig: Vec<f64> = samples.iter().map(|s| s.sj_massive.sigma_mat_bphz_ren).collect();

            let k0_bb: Vec<f64> = samples.iter().map(|s| s.sj_massless.b_bare_re).collect();
            let k0_br: Vec<f64> = samples.iter().map(|s| s.sj_massless.b_ren_re).collect();
            let k0_rho: Vec<f64> = samples.iter().map(|s| s.sj_massless.rho_eff_s).collect();
            let k0_t: Vec<f64> = samples.iter().map(|s| s.sj_massless.t_ren_abs).collect();
            let k0_sm1: Vec<f64> = samples.iter().map(|s| s.sj_massless.s_ren_minus_1_abs).collect();
            let k0_sig: Vec<f64> = samples.iter().map(|s| s.sj_massless.sigma_mat_bphz_ren).collect();

            let cf_bb: Vec<f64> = samples.iter().map(|s| s.cont_full_b_bare_re).collect();
            let cf_br: Vec<f64> = samples.iter().map(|s| s.cont_full_b_ren_re).collect();
            let cf_im: Vec<f64> = samples.iter().map(|s| s.cont_full_b_bare_im).collect();
            let cf_t: Vec<f64> = samples.iter().map(|s| s.cont_full_t_ren_abs).collect();
            let cf_sm1: Vec<f64> = samples.iter().map(|s| s.cont_full_s_ren_minus_1).collect();

            let tl_bb: Vec<f64> = samples.iter().map(|s| s.cont_tl_b_bare_re).collect();
            let tl_br: Vec<f64> = samples.iter().map(|s| s.cont_tl_b_ren_re).collect();
            let tl_im: Vec<f64> = samples.iter().map(|s| s.cont_tl_b_bare_im).collect();

            let sh_f: Vec<f64> = samples.iter().map(|s| s.cont_sharp_full_b_ren_re).collect();
            let sh_t: Vec<f64> = samples.iter().map(|s| s.cont_sharp_tl_b_ren_re).collect();

            let (mean_km_vs_k0_rel_diff, _, _) = bessel_mean_rms(&rel_diffs);
            let (km_mean_b_bare_re, _, _) = bessel_mean_rms(&km_bb);
            let (km_mean_b_bare_s0_re, _, _) = bessel_mean_rms(&km_bs0);
            let (km_mean_b_ren_re, km_rms_b_ren_re, km_rel_rms_b_ren_re) = bessel_mean_rms(&km_br);
            let (km_mean_rho_eff_s, _, _) = bessel_mean_rms(&km_rho);
            let (km_mean_t_ren_abs, _, _) = bessel_mean_rms(&km_t);
            let (km_mean_s_ren_minus_1, _, _) = bessel_mean_rms(&km_sm1);
            let (km_mean_sigma_mat, _, km_rel_rms_sigma_mat) = bessel_mean_rms(&km_sig);

            let (k0_mean_b_bare_re, _, _) = bessel_mean_rms(&k0_bb);
            let (k0_mean_b_ren_re, _, k0_rel_rms_b_ren_re) = bessel_mean_rms(&k0_br);
            let (k0_mean_rho_eff_s, _, _) = bessel_mean_rms(&k0_rho);
            let (k0_mean_t_ren_abs, _, _) = bessel_mean_rms(&k0_t);
            let (k0_mean_s_ren_minus_1, _, _) = bessel_mean_rms(&k0_sm1);
            let (k0_mean_sigma_mat, _, _) = bessel_mean_rms(&k0_sig);

            let (cont_full_mean_b_bare_re, _, _) = bessel_mean_rms(&cf_bb);
            let (cont_full_mean_b_ren_re, cont_full_rms_b_ren_re, cont_full_rel_rms_b_ren_re) =
                bessel_mean_rms(&cf_br);
            let (cont_full_mean_b_bare_im, _, _) = bessel_mean_rms(&cf_im);
            let (cont_full_mean_t_ren_abs, _, _) = bessel_mean_rms(&cf_t);
            let (cont_full_mean_s_ren_minus_1, _, _) = bessel_mean_rms(&cf_sm1);

            let (cont_tl_mean_b_bare_re, _, _) = bessel_mean_rms(&tl_bb);
            let (cont_tl_mean_b_ren_re, _, cont_tl_rel_rms_b_ren_re) = bessel_mean_rms(&tl_br);
            let (cont_tl_mean_b_bare_im, _, _) = bessel_mean_rms(&tl_im);

            let (cont_sharp_full_mean_b_ren_re, _, _) = bessel_mean_rms(&sh_f);
            let (cont_sharp_tl_mean_b_ren_re, _, _) = bessel_mean_rms(&sh_t);

            let sqrt_m = (samples.len() as f64).sqrt();
            let km_sem_b_ren_re = km_rms_b_ren_re / sqrt_m;
            let cont_full_sem_b_ren_re = cont_full_rms_b_ren_re / sqrt_m;

            DensityComparisonRow {
                n_events: n,
                ensembles: samples.len(),
                mean_km_vs_k0_rel_diff,
                km_mean_b_bare_re,
                km_mean_b_bare_s0_re,
                km_mean_b_ren_re,
                km_rms_b_ren_re,
                km_sem_b_ren_re,
                km_rel_rms_b_ren_re,
                km_mean_rho_eff_s,
                km_mean_t_ren_abs,
                km_mean_s_ren_minus_1,
                km_mean_sigma_mat,
                km_rel_rms_sigma_mat,
                km_max_optical_err_s: samples
                    .iter()
                    .map(|s| s.sj_massive.optical_err_s)
                    .fold(0.0_f64, f64::max),
                km_max_unitarity_err_s: samples
                    .iter()
                    .map(|s| s.sj_massive.unitarity_err_s)
                    .fold(0.0_f64, f64::max),
                km_max_mat_optical_err: samples
                    .iter()
                    .map(|s| s.sj_massive.mat_bphz_optical_err)
                    .fold(0.0_f64, f64::max),
                km_max_mat_unitarity_err: samples
                    .iter()
                    .map(|s| s.sj_massive.mat_bphz_unitarity_err)
                    .fold(0.0_f64, f64::max),
                km_min_wrong_sign_optical_err: samples
                    .iter()
                    .map(|s| s.sj_massive.wrong_sign_optical_err)
                    .fold(f64::INFINITY, f64::min),
                km_min_wrong_sign_unitarity_err: samples
                    .iter()
                    .map(|s| s.sj_massive.wrong_sign_unitarity_err)
                    .fold(f64::INFINITY, f64::min),
                km_min_a_bare_eig: samples
                    .iter()
                    .map(|s| s.sj_massive.min_a_bare_eig)
                    .fold(f64::INFINITY, f64::min),
                km_max_solve_res: samples
                    .iter()
                    .map(|s| s.sj_massive.kr_solve_residual)
                    .fold(0.0_f64, f64::max),
                km_max_sj_im_w_err: samples
                    .iter()
                    .map(|s| s.sj_massive.sj_im_w_err.max(s.sj_massive.gf_identity_err))
                    .fold(0.0_f64, f64::max),
                k0_mean_b_bare_re,
                k0_mean_b_ren_re,
                k0_rel_rms_b_ren_re,
                k0_mean_rho_eff_s,
                k0_mean_t_ren_abs,
                k0_mean_s_ren_minus_1,
                k0_mean_sigma_mat,
                cont_full_mean_b_bare_re,
                cont_full_mean_b_ren_re,
                cont_full_rms_b_ren_re,
                cont_full_sem_b_ren_re,
                cont_full_rel_rms_b_ren_re,
                cont_full_mean_b_bare_im,
                cont_full_mean_t_ren_abs,
                cont_full_mean_s_ren_minus_1,
                cont_tl_mean_b_bare_re,
                cont_tl_mean_b_ren_re,
                cont_tl_rel_rms_b_ren_re,
                cont_tl_mean_b_bare_im,
                cont_sharp_full_mean_b_ren_re,
                cont_sharp_tl_mean_b_ren_re,
            }
        })
        .collect();

    let first_r = density_comparison.first().unwrap();
    let last_r = density_comparison.last().unwrap();
    let rel_drift = |a: f64, b: f64| -> f64 { (b - a).abs() / (a.abs() + 1e-30) };
    let ns: Vec<f64> = density_comparison.iter().map(|r| r.n_events as f64).collect();

    let km_b_ren_drift_fraction = rel_drift(first_r.km_mean_b_ren_re, last_r.km_mean_b_ren_re);
    let km_b_ren_power_slope = fit_power_law_exponent(
        &ns,
        &density_comparison
            .iter()
            .map(|r| r.km_mean_b_ren_re.abs())
            .collect::<Vec<_>>(),
    );
    let km_s_ren_drift_fraction =
        rel_drift(first_r.km_mean_s_ren_minus_1, last_r.km_mean_s_ren_minus_1);
    let km_sigma_mat_drift_fraction = rel_drift(first_r.km_mean_sigma_mat, last_r.km_mean_sigma_mat);
    let k0_b_ren_drift_fraction = rel_drift(first_r.k0_mean_b_ren_re, last_r.k0_mean_b_ren_re);
    let k0_b_ren_power_slope = fit_power_law_exponent(
        &ns,
        &density_comparison
            .iter()
            .map(|r| r.k0_mean_b_ren_re.abs())
            .collect::<Vec<_>>(),
    );
    let cont_tl_b_ren_drift_fraction =
        rel_drift(first_r.cont_tl_mean_b_ren_re, last_r.cont_tl_mean_b_ren_re);
    let cont_tl_b_ren_power_slope = fit_power_law_exponent(
        &ns,
        &density_comparison
            .iter()
            .map(|r| r.cont_tl_mean_b_ren_re.abs())
            .collect::<Vec<_>>(),
    );
    let cont_sharp_full_vs_tl_max_diff = density_comparison
        .iter()
        .map(|r| (r.cont_sharp_full_mean_b_ren_re - r.cont_sharp_tl_mean_b_ren_re).abs())
        .fold(0.0_f64, f64::max);
    let cont_full_vs_tl_nmax_suppression_ratio =
        last_r.cont_full_mean_b_ren_re.abs() / (last_r.cont_tl_mean_b_ren_re.abs() + 1e-30);
    let km_rms_slope_b_ren = fit_power_law_exponent(
        &ns,
        &density_comparison
            .iter()
            .map(|r| r.km_rel_rms_b_ren_re)
            .collect::<Vec<_>>(),
    );

    // 4. Fixed-clock 4D D_{3,1} lattice preferred-frame negative control (Lambda_111, gamma = 2)
    let a4_lat = 0.145_f64;
    let eval_fixed_clock_d31 = |lam_inv: &[[f64; 4]; 4], p_frame: [f64; 4]| -> (usize, f64, f64) {
        let mut pts: Vec<[f64; 4]> = Vec::new();
        let mut int_coords: Vec<[i32; 4]> = Vec::new();
        let bound = (1.1 / a4_lat).ceil() as i32;
        for it in -bound..=bound {
            for ix in -bound..=bound {
                for iy in -bound..=bound {
                    for iz in -bound..=bound {
                        if (it + ix + iy + iz).rem_euclid(2) != 0 {
                            continue;
                        }
                        let p = [
                            (it as f64) * a4_lat,
                            (ix as f64) * a4_lat,
                            (iy as f64) * a4_lat,
                            (iz as f64) * a4_lat,
                        ];
                        let p0 = apply_lorentz_vec(lam_inv, p);
                        let r0 = (p0[1] * p0[1] + p0[2] * p0[2] + p0[3] * p0[3]).sqrt();
                        if p0[0].abs() + r0 < 0.5 {
                            pts.push(p);
                            int_coords.push([it, ix, iy, iz]);
                        }
                    }
                }
            }
        }
        let mut idx_ord: Vec<usize> = (0..pts.len()).collect();
        idx_ord.sort_by_key(|&k| {
            (
                int_coords[k][0],
                int_coords[k][1],
                int_coords[k][2],
                int_coords[k][3],
            )
        });
        let sorted_pts: Vec<[f64; 4]> = idx_ord.iter().map(|&k| pts[k]).collect();
        let sorted_int: Vec<[i32; 4]> = idx_ord.iter().map(|&k| int_coords[k]).collect();
        let n = sorted_int.len();
        let mut step_mat = vec![0_u8; n * n];
        for i in 0..n {
            for j in 0..i {
                if sorted_int[i][0] - sorted_int[j][0] != 1 {
                    continue;
                }
                let manh = (sorted_int[i][1] - sorted_int[j][1]).abs()
                    + (sorted_int[i][2] - sorted_int[j][2]).abs()
                    + (sorted_int[i][3] - sorted_int[j][3]).abs();
                if manh == 1 {
                    step_mat[i * n + j] = 1;
                }
            }
        }
        let rho_lat = 0.5 / a4_lat.powi(4);
        let a_c = (rho_lat / 6.0).sqrt() / (2.0 * PI);
        let b_c = (mass_m * mass_m) * a_c / rho_lat;
        let (kr, kr_res) = solve_johnston_retarded(n, &step_mat, a_c, b_c);
        let cos_p: Vec<f64> = sorted_pts
            .iter()
            .map(|&x| minkowski_dot(p_frame, x).cos())
            .collect();
        let sin_p: Vec<f64> = sorted_pts
            .iter()
            .map(|&x| minkowski_dot(p_frame, x).sin())
            .collect();
        let cos_p0 = vec![1.0_f64; n];
        let sin_p0 = vec![0.0_f64; n];
        let sj = eval_sj_from_retarded(
            n, rho_lat, &kr, kr_res, &cos_p, &sin_p, &cos_p0, &sin_p0, g_r, true,
        );
        (n, sj.b_ren_re, sj.sigma_mat_bphz_ren)
    };

    let id4 = [
        [1.0, 0.0, 0.0, 0.0],
        [0.0, 1.0, 0.0, 0.0],
        [0.0, 0.0, 1.0, 0.0],
        [0.0, 0.0, 0.0, 1.0],
    ];
    let lam_111 = boosts_4d[1].1;
    let lam_111_inv = [
        [2.0, -1.0, -1.0, -1.0],
        [-1.0, 4.0 / 3.0, 1.0 / 3.0, 1.0 / 3.0],
        [-1.0, 1.0 / 3.0, 4.0 / 3.0, 1.0 / 3.0],
        [-1.0, 1.0 / 3.0, 1.0 / 3.0, 4.0 / 3.0],
    ];
    let (n_fc_rest, b_fc_rest, sig_fc_rest) = eval_fixed_clock_d31(&id4, p_ext);
    let (n_fc_boost, b_fc_boost, sig_fc_boost) =
        eval_fixed_clock_d31(&lam_111_inv, apply_lorentz_vec(&lam_111, p_ext));
    let fixed_clock_control = FixedClockControlRow {
        lattice_name: "4D_fixed_clock_D31_vs_Lambda_111_gamma_2".to_string(),
        n_rest_sites: n_fc_rest,
        n_boosted_sites: n_fc_boost,
        b_ren_rest: b_fc_rest,
        b_ren_boosted: b_fc_boost,
        sigma_mat_rest: sig_fc_rest,
        sigma_mat_boosted: sig_fc_boost,
        relative_b_ren_shift: (b_fc_boost - b_fc_rest).abs() / (b_fc_rest.abs() + 1e-30),
        relative_sigma_shift: (sig_fc_boost - sig_fc_rest).abs() / (sig_fc_rest.abs() + 1e-30),
    };

    Part1Report {
        mass_m,
        mandelstam_s,
        subtraction_s0,
        renormalized_coupling_g_r: g_r,
        c_eps_lightcone: c_eps,
        lorentz_boost_eta_err,
        continuum_analytic_b_ren_re: cont_exact.re,
        continuum_analytic_b_ren_im: cont_exact.im,
        bessel_k1_quadrature_max_err,
        bessel_timelike_continuation_max_err,
        bessel_cross_checks,
        free_control_t_ren_abs: free_sample.sj_massive.t_ren_abs,
        free_control_s_minus_1_abs: free_sample.sj_massive.s_ren_minus_1_abs,
        boost_invariance_n256,
        density_comparison,
        km_b_ren_drift_fraction,
        km_b_ren_power_slope,
        km_s_ren_drift_fraction,
        km_sigma_mat_drift_fraction,
        k0_b_ren_drift_fraction,
        k0_b_ren_power_slope,
        cont_tl_b_ren_drift_fraction,
        cont_tl_b_ren_power_slope,
        cont_sharp_full_vs_tl_max_diff,
        cont_full_vs_tl_nmax_suppression_ratio,
        km_rms_slope_b_ren,
        fixed_clock_control,
    }
}

// =================================================================================================
// SECTION 3. PART 2 - EXACT 30-DIM j <= 3/2 PETER-WEYL 2T QUANTUM LINKS & UNPROJECTED STRING BREAKING
// =================================================================================================

const LINK_DIM_14: usize = 14;
const LINK_DIM_30: usize = 30;

fn mat2_mul(a: &[[C64; 2]; 2], b: &[[C64; 2]; 2]) -> [[C64; 2]; 2] {
    let mut out = [[c64(0.0, 0.0); 2]; 2];
    for i in 0..2 {
        for j in 0..2 {
            out[i][j] = a[i][0] * b[0][j] + a[i][1] * b[1][j];
        }
    }
    out
}

fn mat2_dag(a: &[[C64; 2]; 2]) -> [[C64; 2]; 2] {
    [
        [a[0][0].conj(), a[1][0].conj()],
        [a[0][1].conj(), a[1][1].conj()],
    ]
}

fn mat2_det(a: &[[C64; 2]; 2]) -> C64 {
    a[0][0] * a[1][1] - a[0][1] * a[1][0]
}

fn mat2_dist(a: &[[C64; 2]; 2], b: &[[C64; 2]; 2]) -> f64 {
    let mut s = 0.0_f64;
    for i in 0..2 {
        for j in 0..2 {
            s += (a[i][j] - b[i][j]).norm_sqr();
        }
    }
    s.sqrt()
}

fn mat3_mul(a: &[[C64; 3]; 3], b: &[[C64; 3]; 3]) -> [[C64; 3]; 3] {
    let mut out = [[c64(0.0, 0.0); 3]; 3];
    for i in 0..3 {
        for j in 0..3 {
            let mut acc = c64(0.0, 0.0);
            for k in 0..3 {
                acc += a[i][k] * b[k][j];
            }
            out[i][j] = acc;
        }
    }
    out
}

fn mat3_dag(a: &[[C64; 3]; 3]) -> [[C64; 3]; 3] {
    let mut out = [[c64(0.0, 0.0); 3]; 3];
    for i in 0..3 {
        for j in 0..3 {
            out[j][i] = a[i][j].conj();
        }
    }
    out
}

fn mat3_dist(a: &[[C64; 3]; 3], b: &[[C64; 3]; 3]) -> f64 {
    let mut s = 0.0_f64;
    for i in 0..3 {
        for j in 0..3 {
            s += (a[i][j] - b[i][j]).norm_sqr();
        }
    }
    s.sqrt()
}

fn mat4_mul(a: &[[C64; 4]; 4], b: &[[C64; 4]; 4]) -> [[C64; 4]; 4] {
    let mut out = [[c64(0.0, 0.0); 4]; 4];
    for i in 0..4 {
        for j in 0..4 {
            let mut acc = c64(0.0, 0.0);
            for k in 0..4 {
                acc += a[i][k] * b[k][j];
            }
            out[i][j] = acc;
        }
    }
    out
}

fn mat4_dag(a: &[[C64; 4]; 4]) -> [[C64; 4]; 4] {
    let mut out = [[c64(0.0, 0.0); 4]; 4];
    for i in 0..4 {
        for j in 0..4 {
            out[j][i] = a[i][j].conj();
        }
    }
    out
}

fn mat4_dist(a: &[[C64; 4]; 4], b: &[[C64; 4]; 4]) -> f64 {
    let mut s = 0.0_f64;
    for i in 0..4 {
        for j in 0..4 {
            s += (a[i][j] - b[i][j]).norm_sqr();
        }
    }
    s.sqrt()
}

fn d_three_half_from_ab(a: C64, b: C64) -> [[C64; 4]; 4] {
    let s3 = 3.0_f64.sqrt();
    let ac = a.conj();
    let bc = b.conj();
    let na = a.norm_sqr();
    let nb = b.norm_sqr();
    [
        [a * a * a, a * a * b * s3, a * b * b * s3, b * b * b],
        [
            -(a * a * bc) * s3,
            a * (na - 2.0 * nb),
            b * (2.0 * na - nb),
            ac * b * b * s3,
        ],
        [
            a * bc * bc * s3,
            -bc * (2.0 * na - nb),
            ac * (na - 2.0 * nb),
            ac * ac * b * s3,
        ],
        [
            -(bc * bc * bc),
            ac * bc * bc * s3,
            -(ac * ac * bc) * s3,
            ac * ac * ac,
        ],
    ]
}

fn d_one_from_ab(a: C64, b: C64) -> [[C64; 3]; 3] {
    let s2 = 2.0_f64.sqrt();
    [
        [a * a, a * b * s2, b * b],
        [
            -(a * b.conj()) * s2,
            c64(a.norm_sqr() - b.norm_sqr(), 0.0),
            a.conj() * b * s2,
        ],
        [
            b.conj() * b.conj(),
            -(a.conj() * b.conj()) * s2,
            a.conj() * a.conj(),
        ],
    ]
}

/// Build all 24 elements of 2T = SL(2, 3) subset SU(2) in j = 1/2, j = 1, and j = 3/2 reps.
fn build_2t_reps_up_to_3_2() -> (
    Vec<[[C64; 2]; 2]>,
    Vec<[[C64; 3]; 3]>,
    Vec<[[C64; 4]; 4]>,
    f64,
    f64,
    f64,
    f64,
    usize,
) {
    let mut quats: Vec<[f64; 4]> = Vec::with_capacity(24);
    for axis in 0..4 {
        for &sgn in &[1.0, -1.0] {
            let mut q = [0.0; 4];
            q[axis] = sgn;
            quats.push(q);
        }
    }
    for &s0 in &[0.5, -0.5] {
        for &s1 in &[0.5, -0.5] {
            for &s2 in &[0.5, -0.5] {
                for &s3 in &[0.5, -0.5] {
                    quats.push([s0, s1, s2, s3]);
                }
            }
        }
    }
    let eye2 = [
        [c64(1.0, 0.0), c64(0.0, 0.0)],
        [c64(0.0, 0.0), c64(1.0, 0.0)],
    ];
    let eye3 = [
        [c64(1.0, 0.0), c64(0.0, 0.0), c64(0.0, 0.0)],
        [c64(0.0, 0.0), c64(1.0, 0.0), c64(0.0, 0.0)],
        [c64(0.0, 0.0), c64(0.0, 0.0), c64(1.0, 0.0)],
    ];
    let eye4 = [
        [c64(1.0, 0.0), c64(0.0, 0.0), c64(0.0, 0.0), c64(0.0, 0.0)],
        [c64(0.0, 0.0), c64(1.0, 0.0), c64(0.0, 0.0), c64(0.0, 0.0)],
        [c64(0.0, 0.0), c64(0.0, 0.0), c64(1.0, 0.0), c64(0.0, 0.0)],
        [c64(0.0, 0.0), c64(0.0, 0.0), c64(0.0, 0.0), c64(1.0, 0.0)],
    ];

    let mut d_half = Vec::with_capacity(24);
    let mut d_one = Vec::with_capacity(24);
    let mut d_three_half = Vec::with_capacity(24);
    let mut max_u2 = 0.0_f64;
    let mut max_u3 = 0.0_f64;
    let mut max_u4 = 0.0_f64;

    for &[w, x, y, z] in &quats {
        let a = c64(w, z);
        let b = c64(x, y);
        let m2 = [[a, b], [-b.conj(), a.conj()]];
        let m3 = d_one_from_ab(a, b);
        let m4 = d_three_half_from_ab(a, b);
        max_u2 = max_u2.max(mat2_dist(&mat2_mul(&mat2_dag(&m2), &m2), &eye2));
        max_u3 = max_u3.max(mat3_dist(&mat3_mul(&mat3_dag(&m3), &m3), &eye3));
        max_u4 = max_u4.max(mat4_dist(&mat4_mul(&mat4_dag(&m4), &m4), &eye4));
        d_half.push(m2);
        d_one.push(m3);
        d_three_half.push(m4);
    }

    let mut max_hom4 = 0.0_f64;
    for i in 0..24 {
        for j in 0..24 {
            let p2 = mat2_mul(&d_half[i], &d_half[j]);
            let m4_dir = d_three_half_from_ab(p2[0][0], p2[0][1]);
            let m4_mul = mat4_mul(&d_three_half[i], &d_three_half[j]);
            max_hom4 = max_hom4.max(mat4_dist(&m4_dir, &m4_mul));
        }
    }

    let mut unique_d32: Vec<[[C64; 4]; 4]> = Vec::new();
    for m in &d_three_half {
        if unique_d32.iter().all(|prev| mat4_dist(prev, m) > 1e-6) {
            unique_d32.push(*m);
        }
    }
    (
        d_half,
        d_one,
        d_three_half,
        max_u2.max(max_u3),
        max_u4,
        max_hom4,
        max_u2,
        unique_d32.len(),
    )
}

#[inline]
fn eps2(a: usize, b: usize) -> f64 {
    match (a, b) {
        (0, 1) => 1.0,
        (1, 0) => -1.0,
        _ => 0.0,
    }
}

#[inline]
fn link30_casimir(idx: usize) -> f64 {
    if idx == 0 {
        0.0
    } else if idx < 5 {
        0.75
    } else if idx < 14 {
        2.0
    } else {
        3.75
    }
}

#[inline]
fn cg_half_half_to_one(m_tot: usize, alpha: usize, m: usize) -> f64 {
    match (m_tot, alpha, m) {
        (0, 0, 0) => 1.0,
        (1, 0, 1) | (1, 1, 0) => FRAC_1_SQRT_2,
        (2, 1, 1) => 1.0,
        _ => 0.0,
    }
}

#[inline]
fn cg_half_one_to_half(mp: usize, alpha: usize, m_big: usize) -> f64 {
    let sgn = if alpha == 0 { 1.0 } else { -1.0 };
    sgn * (2.0_f64 / 3.0).sqrt() * cg_half_half_to_one(m_big, 1 - alpha, mp)
}

/// Exact Condon-Shortley CG <3/2, Q | 1/2, alpha; 1, M> (Q in 0..4, alpha in 0..2, M in 0..3).
#[inline]
fn cg_half_one_to_three_half(q: usize, alpha: usize, m_big: usize) -> f64 {
    match (q, alpha, m_big) {
        (0, 0, 0) => 1.0,
        (1, 0, 1) => (2.0_f64 / 3.0).sqrt(),
        (1, 1, 0) => (1.0_f64 / 3.0).sqrt(),
        (2, 0, 2) => (1.0_f64 / 3.0).sqrt(),
        (2, 1, 1) => (2.0_f64 / 3.0).sqrt(),
        (3, 1, 2) => 1.0,
        _ => 0.0,
    }
}

/// Exact Condon-Shortley CG <1, M' | 1/2, alpha; 3/2, Q> = (-1)^alpha sqrt(3/4) <3/2, Q | 1/2, 1-alpha; 1, M'>.
#[inline]
fn cg_half_three_half_to_one(mp: usize, alpha: usize, q: usize) -> f64 {
    let sgn = if alpha == 0 { 1.0 } else { -1.0 };
    sgn * (0.75_f64).sqrt() * cg_half_one_to_three_half(q, 1 - alpha, mp)
}

fn link30_left_mat(g2: &[[C64; 2]; 2], g3: &[[C64; 3]; 3], g4: &[[C64; 4]; 4]) -> Vec<C64> {
    let mut m = vec![c64(0.0, 0.0); LINK_DIM_30 * LINK_DIM_30];
    m[0] = c64(1.0, 0.0);
    for a in 0..2 {
        for b in 0..2 {
            let col = 1 + 2 * a + b;
            for ap in 0..2 {
                m[(1 + 2 * ap + b) * LINK_DIM_30 + col] = g2[ap][a];
            }
        }
    }
    for ml in 0..3 {
        for mr in 0..3 {
            let col = 5 + 3 * ml + mr;
            for mlp in 0..3 {
                m[(5 + 3 * mlp + mr) * LINK_DIM_30 + col] = g3[mlp][ml];
            }
        }
    }
    for ql in 0..4 {
        for qr in 0..4 {
            let col = 14 + 4 * ql + qr;
            for qlp in 0..4 {
                m[(14 + 4 * qlp + qr) * LINK_DIM_30 + col] = g4[qlp][ql];
            }
        }
    }
    m
}

fn link30_right_mat(h2: &[[C64; 2]; 2], h3: &[[C64; 3]; 3], h4: &[[C64; 4]; 4]) -> Vec<C64> {
    let h2d = mat2_dag(h2);
    let h3d = mat3_dag(h3);
    let h4d = mat4_dag(h4);
    let mut m = vec![c64(0.0, 0.0); LINK_DIM_30 * LINK_DIM_30];
    m[0] = c64(1.0, 0.0);
    for a in 0..2 {
        for b in 0..2 {
            let col = 1 + 2 * a + b;
            for bp in 0..2 {
                m[(1 + 2 * a + bp) * LINK_DIM_30 + col] = h2d[b][bp];
            }
        }
    }
    for ml in 0..3 {
        for mr in 0..3 {
            let col = 5 + 3 * ml + mr;
            for mrp in 0..3 {
                m[(5 + 3 * ml + mrp) * LINK_DIM_30 + col] = h3d[mr][mrp];
            }
        }
    }
    for ql in 0..4 {
        for qr in 0..4 {
            let col = 14 + 4 * ql + qr;
            for qrp in 0..4 {
                m[(14 + 4 * ql + qrp) * LINK_DIM_30 + col] = h4d[qr][qrp];
            }
        }
    }
    m
}

/// Exact 30x30 Peter-Weyl Clebsch-Gordan covariant shift operator W^{alpha, beta} on j in {0, 1/2, 1, 3/2}.
fn link30_w_op(alpha: usize, beta: usize, scale_up_32: f64, scale_m0_only: f64) -> Vec<C64> {
    let mut m = vec![c64(0.0, 0.0); LINK_DIM_30 * LINK_DIM_30];
    let s_2_3 = (2.0_f64 / 3.0).sqrt();
    let s_3_2 = (3.0_f64 / 2.0).sqrt();
    let s_3_4 = (3.0_f64 / 4.0).sqrt();
    let s_4_3 = (4.0_f64 / 3.0).sqrt();

    // 1. j=0 -> j'=1/2
    m[(1 + 2 * alpha + beta) * LINK_DIM_30 + 0] = c64(FRAC_1_SQRT_2, 0.0);

    // 2. j=1/2 -> j'=0
    let ml_0 = 1 - alpha;
    let mr_0 = 1 - beta;
    m[0 * LINK_DIM_30 + (1 + 2 * ml_0 + mr_0)] =
        c64(FRAC_1_SQRT_2 * eps2(alpha, ml_0) * eps2(beta, mr_0), 0.0);

    // 3. j=1/2 -> j'=1
    for ml in 0..2 {
        for mr in 0..2 {
            let col = 1 + 2 * ml + mr;
            for bl in 0..3 {
                let cl = cg_half_half_to_one(bl, alpha, ml);
                if cl == 0.0 {
                    continue;
                }
                for br in 0..3 {
                    let cr = cg_half_half_to_one(br, beta, mr);
                    if cr == 0.0 {
                        continue;
                    }
                    let fac = if bl == 1 { s_2_3 * scale_m0_only } else { s_2_3 };
                    m[(5 + 3 * bl + br) * LINK_DIM_30 + col] = c64(fac * cl * cr, 0.0);
                }
            }
        }
    }

    // 4. j=1 -> j'=1/2
    for bl in 0..3 {
        for br in 0..3 {
            let col = 5 + 3 * bl + br;
            for mlp in 0..2 {
                let cl = cg_half_one_to_half(mlp, alpha, bl);
                if cl == 0.0 {
                    continue;
                }
                for mrp in 0..2 {
                    let cr = cg_half_one_to_half(mrp, beta, br);
                    if cr == 0.0 {
                        continue;
                    }
                    let fac = if bl == 1 { s_3_2 * scale_m0_only } else { s_3_2 };
                    m[(1 + 2 * mlp + mrp) * LINK_DIM_30 + col] = c64(fac * cl * cr, 0.0);
                }
            }
        }
    }

    // 5. j=1 -> j'=3/2: sqrt(3/4) <3/2, QL | 1/2, a; 1, ML> <3/2, QR | 1/2, b; 1, MR>
    for bl in 0..3 {
        for br in 0..3 {
            let col = 5 + 3 * bl + br;
            for ql in 0..4 {
                let cl = cg_half_one_to_three_half(ql, alpha, bl);
                if cl == 0.0 {
                    continue;
                }
                for qr in 0..4 {
                    let cr = cg_half_one_to_three_half(qr, beta, br);
                    if cr == 0.0 {
                        continue;
                    }
                    let fac = s_3_4 * scale_up_32 * if bl == 1 { scale_m0_only } else { 1.0 };
                    m[(14 + 4 * ql + qr) * LINK_DIM_30 + col] = c64(fac * cl * cr, 0.0);
                }
            }
        }
    }

    // 6. j=3/2 -> j'=1: sqrt(4/3) <1, ML' | 1/2, a; 3/2, QL> <1, MR' | 1/2, b; 3/2, QR>
    for ql in 0..4 {
        for qr in 0..4 {
            let col = 14 + 4 * ql + qr;
            for bl in 0..3 {
                let cl = cg_half_three_half_to_one(bl, alpha, ql);
                if cl == 0.0 {
                    continue;
                }
                for br in 0..3 {
                    let cr = cg_half_three_half_to_one(br, beta, qr);
                    if cr == 0.0 {
                        continue;
                    }
                    let fac = s_4_3 * if bl == 1 { scale_m0_only } else { 1.0 };
                    m[(5 + 3 * bl + br) * LINK_DIM_30 + col] = c64(fac * cl * cr, 0.0);
                }
            }
        }
    }
    m
}

/// Exact 14x14 Peter-Weyl W^{alpha, beta} (for j <= 1 vs j <= 3/2 comparison and unprojected 3-link chain).
fn link14_w_op(alpha: usize, beta: usize) -> Vec<C64> {
    let w30 = link30_w_op(alpha, beta, 1.0, 1.0);
    let mut w14 = vec![c64(0.0, 0.0); LINK_DIM_14 * LINK_DIM_14];
    for r in 0..LINK_DIM_14 {
        for c in 0..LINK_DIM_14 {
            w14[r * LINK_DIM_14 + c] = w30[r * LINK_DIM_30 + c];
        }
    }
    w14
}

fn link14_left_mat(g2: &[[C64; 2]; 2], g3: &[[C64; 3]; 3]) -> Vec<C64> {
    let mut m = vec![c64(0.0, 0.0); LINK_DIM_14 * LINK_DIM_14];
    m[0] = c64(1.0, 0.0);
    for a in 0..2 {
        for b in 0..2 {
            let col = 1 + 2 * a + b;
            for ap in 0..2 {
                m[(1 + 2 * ap + b) * LINK_DIM_14 + col] = g2[ap][a];
            }
        }
    }
    for ml in 0..3 {
        for mr in 0..3 {
            let col = 5 + 3 * ml + mr;
            for mlp in 0..3 {
                m[(5 + 3 * mlp + mr) * LINK_DIM_14 + col] = g3[mlp][ml];
            }
        }
    }
    m
}

fn link14_right_mat(h2: &[[C64; 2]; 2], h3: &[[C64; 3]; 3]) -> Vec<C64> {
    let h2d = mat2_dag(h2);
    let h3d = mat3_dag(h3);
    let mut m = vec![c64(0.0, 0.0); LINK_DIM_14 * LINK_DIM_14];
    m[0] = c64(1.0, 0.0);
    for a in 0..2 {
        for b in 0..2 {
            let col = 1 + 2 * a + b;
            for bp in 0..2 {
                m[(1 + 2 * a + bp) * LINK_DIM_14 + col] = h2d[b][bp];
            }
        }
    }
    for ml in 0..3 {
        for mr in 0..3 {
            let col = 5 + 3 * ml + mr;
            for mrp in 0..3 {
                m[(5 + 3 * ml + mrp) * LINK_DIM_14 + col] = h3d[mr][mrp];
            }
        }
    }
    m
}

/// Local 480-dim (16 matter x 30 link) covariant hopping generator M_e on j <= 3/2.
fn build_local_edge_hop_480(scale_up_32: f64, scale_m0_only: f64) -> Vec<C64> {
    let dim = 16 * LINK_DIM_30; // 480
    let mut m = vec![c64(0.0, 0.0); dim * dim];
    let mut w_ops = [[Vec::new(), Vec::new()], [Vec::new(), Vec::new()]];
    for a in 0..2 {
        for b in 0..2 {
            w_ops[a][b] = link30_w_op(a, b, scale_up_32, scale_m0_only);
        }
    }
    for f_in in 0..16_usize {
        for a in 0..2_usize {
            for b in 0..2_usize {
                let bu = a;
                let bv = 2 + b;
                let w = &w_ops[a][b];
                if ((f_in >> bv) & 1 == 1) && ((f_in >> bu) & 1 == 0) {
                    let s_ann = if ((f_in & ((1 << bv) - 1)).count_ones() & 1) == 1 {
                        -1.0
                    } else {
                        1.0
                    };
                    let f_mid = f_in ^ (1 << bv);
                    let s_cre = if ((f_mid & ((1 << bu) - 1)).count_ones() & 1) == 1 {
                        -1.0
                    } else {
                        1.0
                    };
                    let f_out = f_mid | (1 << bu);
                    let sgn = s_ann * s_cre;
                    for lr in 0..LINK_DIM_30 {
                        for lc in 0..LINK_DIM_30 {
                            let val = w[lc * LINK_DIM_30 + lr].conj();
                            if val.norm_sqr() == 0.0 {
                                continue;
                            }
                            m[(f_out * LINK_DIM_30 + lr) * dim + (f_in * LINK_DIM_30 + lc)] +=
                                val * sgn;
                        }
                    }
                }
                let w_src = if (scale_up_32 - 1.0).abs() > 1e-12 {
                    link30_w_op(a, b, 1.0, scale_m0_only)
                } else {
                    w.clone()
                };
                if ((f_in >> bu) & 1 == 1) && ((f_in >> bv) & 1 == 0) {
                    let s_ann = if ((f_in & ((1 << bu) - 1)).count_ones() & 1) == 1 {
                        -1.0
                    } else {
                        1.0
                    };
                    let f_mid = f_in ^ (1 << bu);
                    let s_cre = if ((f_mid & ((1 << bv) - 1)).count_ones() & 1) == 1 {
                        -1.0
                    } else {
                        1.0
                    };
                    let f_out = f_mid | (1 << bv);
                    let sgn = s_ann * s_cre;
                    for lr in 0..LINK_DIM_30 {
                        for lc in 0..LINK_DIM_30 {
                            let val = w_src[lr * LINK_DIM_30 + lc];
                            if val.norm_sqr() == 0.0 {
                                continue;
                            }
                            m[(f_out * LINK_DIM_30 + lr) * dim + (f_in * LINK_DIM_30 + lc)] +=
                                val * sgn;
                        }
                    }
                }
            }
        }
    }
    m
}

fn build_local_edge_gauge_480(
    gu2: &[[C64; 2]; 2],
    gu3: &[[C64; 3]; 3],
    gu4: &[[C64; 4]; 4],
    gv2: &[[C64; 2]; 2],
    gv3: &[[C64; 3]; 3],
    gv4: &[[C64; 4]; 4],
) -> Vec<C64> {
    let dim = 16 * LINK_DIM_30;
    let site_mat = |g: &[[C64; 2]; 2]| -> [[C64; 4]; 4] {
        let mut s = [[c64(0.0, 0.0); 4]; 4];
        s[0][0] = c64(1.0, 0.0);
        s[1][1] = g[0][0];
        s[2][1] = g[1][0];
        s[1][2] = g[0][1];
        s[2][2] = g[1][1];
        s[3][3] = mat2_det(g);
        s
    };
    let su = site_mat(gu2);
    let sv = site_mat(gv2);
    let lu = link30_left_mat(gu2, gu3, gu4);
    let rv = link30_right_mat(gv2, gv3, gv4);
    let l_mat = dense_mul_c64(LINK_DIM_30, &lu, &rv);

    let mut out = vec![c64(0.0, 0.0); dim * dim];
    for fu_r in 0..4 {
        for fu_c in 0..4 {
            let cu = su[fu_r][fu_c];
            if cu.norm_sqr() == 0.0 {
                continue;
            }
            for fv_r in 0..4 {
                for fv_c in 0..4 {
                    let cuv = cu * sv[fv_r][fv_c];
                    if cuv.norm_sqr() == 0.0 {
                        continue;
                    }
                    let fr = fu_r | (fv_r << 2);
                    let fc = fu_c | (fv_c << 2);
                    for lr in 0..LINK_DIM_30 {
                        for lc in 0..LINK_DIM_30 {
                            let lv = l_mat[lr * LINK_DIM_30 + lc];
                            if lv.norm_sqr() == 0.0 {
                                continue;
                            }
                            out[(fr * LINK_DIM_30 + lr) * dim + (fc * LINK_DIM_30 + lc)] = cuv * lv;
                        }
                    }
                }
            }
        }
    }
    out
}

/// Sparse exact unitary evolution on single `30^3 = 27,000`-dim triangular plaquette and
/// `30^5 = 24,300,000`-dim 3D 2-plaquette orthogonal hinge using exact `30`-dim `W_e^{a b}`!
fn run_sparse_30dim_plaquette_and_hinge(
    d_half: &[[[C64; 2]; 2]],
    d_one: &[[[C64; 3]; 3]],
    d_three_half: &[[[C64; 4]; 4]],
) -> (usize, f64, f64, f64, usize, f64, f64, f64, f64, f64) {
    // Precompute sparse W_30^{a, b} lists: for each column c -> Vec<(r, val)>
    let mut w_cols: [[Vec<Vec<(u8, C64)>>; 2]; 2] = [
        [vec![Vec::new(); LINK_DIM_30], vec![Vec::new(); LINK_DIM_30]],
        [vec![Vec::new(); LINK_DIM_30], vec![Vec::new(); LINK_DIM_30]],
    ];
    for a in 0..2 {
        for b in 0..2 {
            let w = link30_w_op(a, b, 1.0, 1.0);
            for c in 0..LINK_DIM_30 {
                for r in 0..LINK_DIM_30 {
                    let v = w[r * LINK_DIM_30 + c];
                    if v.norm_sqr() > 1e-28 {
                        w_cols[a][b][c].push((r as u8, v));
                    }
                }
            }
        }
    }

    type Key3 = [u8; 3];
    type Sparse3 = BTreeMap<Key3, C64>;

    let apply_hb_tri3 = |st: &Sparse3| -> Sparse3 {
        let mut out: Sparse3 = BTreeMap::new();
        for (&[c0, c1, c2], &amp) in st {
            for a in 0..2 {
                for b in 0..2 {
                    for c in 0..2 {
                        for &(r0, v0) in &w_cols[a][b][c0 as usize] {
                            let a0 = amp * v0;
                            for &(r1, v1) in &w_cols[b][c][c1 as usize] {
                                let a01 = a0 * v1;
                                for &(r2, v2) in &w_cols[c][a][c2 as usize] {
                                    // Tr(W_1 W_2 W_3) is real-symmetric on the Hermitian plaquette + h.c. = 2 * real
                                    *out.entry([r0, r1, r2]).or_insert(c64(0.0, 0.0)) +=
                                        a01 * v2 * 2.0;
                                }
                            }
                        }
                    }
                }
            }
        }
        out.retain(|_, v| v.norm_sqr() > 1e-32);
        out
    };

    let expi_tri3 = |st: &Sparse3, alpha: f64| -> Sparse3 {
        let mut acc = st.clone();
        let mut term = st.clone();
        let ia = c64(0.0, alpha);
        for k in 1..=32 {
            let ht = apply_hb_tri3(&term);
            let fac = ia / (k as f64);
            let mut nxt: Sparse3 = BTreeMap::new();
            let mut max_n2 = 0.0_f64;
            for (key, val) in ht {
                let tv = val * fac;
                let n2 = tv.norm_sqr();
                if n2 > 1e-34 {
                    max_n2 = max_n2.max(n2);
                    nxt.insert(key, tv);
                    *acc.entry(key).or_insert(c64(0.0, 0.0)) += tv;
                }
            }
            term = nxt;
            if max_n2 < 1e-34 {
                break;
            }
        }
        acc.retain(|_, v| v.norm_sqr() > 1e-30);
        acc
    };

    // Single 30^3 = 27,000-dim triangular plaquette: U_B(+g_B) |0,0,0> and check U_B(-g_B) U_B(+g_B) = I,
    // 2T Gauss law at all 3 vertices, and dynamical j = 3/2 population > 0!
    let g_b_tri = 0.45_f64;
    let mut vac3: Sparse3 = BTreeMap::new();
    vac3.insert([0, 0, 0], c64(1.0, 0.0));
    let evolved3 = expi_tri3(&vac3, g_b_tri);
    let back3 = expi_tri3(&evolved3, -g_b_tri);
    let diff3 = |a: &Sparse3, b: &Sparse3| -> f64 {
        let mut s = 0.0_f64;
        for (k, &va) in a {
            s += (va - b.get(k).copied().unwrap_or_default()).norm_sqr();
        }
        for (k, &vb) in b {
            if !a.contains_key(k) {
                s += vb.norm_sqr();
            }
        }
        s.sqrt()
    };
    let single_tri_unit_err = diff3(&back3, &vac3);
    let single_tri_j32_pop: f64 = evolved3
        .iter()
        .filter(|(&[l0, l1, l2], _)| l0 >= 14 || l1 >= 14 || l2 >= 14)
        .map(|(_, v)| v.norm_sqr())
        .sum();

    // Verify 2T Gauss law on evolved3 across generator indices {1, 2, 4, 8, 13} at vertices 0, 1, 2
    // Triangle edges: e0=(0->1), e1=(1->2), e2=(2->0).
    let apply_gauss3 = |st: &Sparse3, v: usize, gi: usize| -> Sparse3 {
        let lg = link30_left_mat(&d_half[gi], &d_one[gi], &d_three_half[gi]);
        let rg = link30_right_mat(&d_half[gi], &d_one[gi], &d_three_half[gi]);
        let out_edge = v;
        let in_edge = (v + 2) % 3;
        let mut mid: Sparse3 = BTreeMap::new();
        for (&k, &amp) in st {
            let lc = k[out_edge] as usize;
            for lr in 0..LINK_DIM_30 {
                let c = lg[lr * LINK_DIM_30 + lc];
                if c.norm_sqr() < 1e-28 {
                    continue;
                }
                let mut k2 = k;
                k2[out_edge] = lr as u8;
                *mid.entry(k2).or_insert(c64(0.0, 0.0)) += c * amp;
            }
        }
        let mut out: Sparse3 = BTreeMap::new();
        for (&k, &amp) in &mid {
            let lc = k[in_edge] as usize;
            for lr in 0..LINK_DIM_30 {
                let c = rg[lr * LINK_DIM_30 + lc];
                if c.norm_sqr() < 1e-28 {
                    continue;
                }
                let mut k2 = k;
                k2[in_edge] = lr as u8;
                *out.entry(k2).or_insert(c64(0.0, 0.0)) += c * amp;
            }
        }
        out.retain(|_, val| val.norm_sqr() > 1e-30);
        out
    };
    let mut single_tri_gauss_err = 0.0_f64;
    for v in 0..3 {
        for &gi in &[1_usize, 2, 4, 8, 13] {
            let acted = apply_gauss3(&evolved3, v, gi);
            single_tri_gauss_err = single_tri_gauss_err.max(diff3(&acted, &evolved3));
        }
    }

    // 3D 2-plaquette orthogonal hinge: 4 vertices (0, 1, 2, 3), 5 edges:
    //   e0=(0->1), e1=(1->2), e2=(2->0), e3=(1->3), e4=(3->0)
    // Plaquette 0 = (e0, e1, e2), Plaquette 1 = (e0, e3, e4). Unprojected dim = 30^5 = 24,300,000!
    type Key5 = [u8; 5];
    type Sparse5 = BTreeMap<Key5, C64>;

    let apply_hb_hinge = |st: &Sparse5, edges: [usize; 3]| -> Sparse5 {
        let mut out: Sparse5 = BTreeMap::new();
        for (&k, &amp) in st {
            let c0 = k[edges[0]] as usize;
            let c1 = k[edges[1]] as usize;
            let c2 = k[edges[2]] as usize;
            for a in 0..2 {
                for b in 0..2 {
                    for c in 0..2 {
                        for &(r0, v0) in &w_cols[a][b][c0] {
                            let a0 = amp * v0;
                            for &(r1, v1) in &w_cols[b][c][c1] {
                                let a01 = a0 * v1;
                                for &(r2, v2) in &w_cols[c][a][c2] {
                                    let mut k2 = k;
                                    k2[edges[0]] = r0;
                                    k2[edges[1]] = r1;
                                    k2[edges[2]] = r2;
                                    *out.entry(k2).or_insert(c64(0.0, 0.0)) += a01 * v2 * 2.0;
                                }
                            }
                        }
                    }
                }
            }
        }
        out.retain(|_, v| v.norm_sqr() > 1e-32);
        out
    };

    let expi_hinge = |st: &Sparse5, edges: [usize; 3], alpha: f64| -> Sparse5 {
        let mut acc = st.clone();
        let mut term = st.clone();
        let ia = c64(0.0, alpha);
        for k in 1..=28 {
            let ht = apply_hb_hinge(&term, edges);
            let fac = ia / (k as f64);
            let mut nxt: Sparse5 = BTreeMap::new();
            let mut max_n2 = 0.0_f64;
            for (key, val) in ht {
                let tv = val * fac;
                let n2 = tv.norm_sqr();
                if n2 > 1e-34 {
                    max_n2 = max_n2.max(n2);
                    nxt.insert(key, tv);
                    *acc.entry(key).or_insert(c64(0.0, 0.0)) += tv;
                }
            }
            term = nxt;
            if max_n2 < 1e-34 {
                break;
            }
        }
        acc.retain(|_, v| v.norm_sqr() > 1e-30);
        acc
    };

    let apply_electric_hinge = |st: &Sparse5, g_e: f64| -> Sparse5 {
        let mut phases = [c64(1.0, 0.0); LINK_DIM_30];
        for l in 0..LINK_DIM_30 {
            let ang = -g_e * link30_casimir(l);
            phases[l] = c64(ang.cos(), ang.sin());
        }
        let mut out: Sparse5 = BTreeMap::new();
        for (&k, &amp) in st {
            let mut ph = c64(1.0, 0.0);
            for &l in &k {
                ph *= phases[l as usize];
            }
            out.insert(k, amp * ph);
        }
        out
    };

    let diff5 = |a: &Sparse5, b: &Sparse5| -> f64 {
        let mut s = 0.0_f64;
        for (k, &va) in a {
            s += (va - b.get(k).copied().unwrap_or_default()).norm_sqr();
        }
        for (k, &vb) in b {
            if !a.contains_key(k) {
                s += vb.norm_sqr();
            }
        }
        s.sqrt()
    };

    let p0_edges = [0_usize, 1, 2];
    let p1_edges = [0_usize, 3, 4];
    let g_b = 0.35_f64;
    let g_e = 0.70_f64;

    let mut vac5: Sparse5 = BTreeMap::new();
    vac5.insert([0, 0, 0, 0, 0], c64(1.0, 0.0));
    let u_dyn_vac = expi_hinge(
        &expi_hinge(&apply_electric_hinge(&vac5, g_e), p0_edges, g_b),
        p1_edges,
        g_b,
    );
    let back5 = apply_electric_hinge(
        &expi_hinge(&expi_hinge(&u_dyn_vac, p1_edges, -g_b), p0_edges, -g_b),
        -g_e,
    );
    let hinge_unit_err = diff5(&back5, &vac5);
    let hinge_j32_pop: f64 = u_dyn_vac
        .iter()
        .filter(|(&k, _)| k.iter().any(|&l| l >= 14))
        .map(|(_, v)| v.norm_sqr())
        .sum();

    // Non-commutation checks on u_dyn_vac (nontrivial gauge-invariant state):
    let ub0_ub1 = expi_hinge(&expi_hinge(&u_dyn_vac, p1_edges, g_b), p0_edges, g_b);
    let ub1_ub0 = expi_hinge(&expi_hinge(&u_dyn_vac, p0_edges, g_b), p1_edges, g_b);
    let hinge_comm_ub0_ub1 = diff5(&ub0_ub1, &ub1_ub0);

    let ub_ue = expi_hinge(&apply_electric_hinge(&u_dyn_vac, g_e), p0_edges, g_b);
    let ue_ub = apply_electric_hinge(&expi_hinge(&u_dyn_vac, p0_edges, g_b), g_e);
    let hinge_comm_ub_ue = diff5(&ub_ue, &ue_ub);

    // 2T Gauss check at all 4 vertices on u_dyn_vac:
    let hinge_edges = [(0_usize, 1_usize), (1, 2), (2, 0), (1, 3), (3, 0)];
    let mut hinge_gauss_err = 0.0_f64;
    for v in 0..4 {
        for &gi in &[1_usize, 4, 8, 13] {
            let lg = link30_left_mat(&d_half[gi], &d_one[gi], &d_three_half[gi]);
            let rg = link30_right_mat(&d_half[gi], &d_one[gi], &d_three_half[gi]);
            let mut cur = u_dyn_vac.clone();
            for (ei, &(u_v, w_v)) in hinge_edges.iter().enumerate() {
                let mat_opt = if u_v == v {
                    Some(&lg)
                } else if w_v == v {
                    Some(&rg)
                } else {
                    None
                };
                if let Some(mat) = mat_opt {
                    let mut nxt: Sparse5 = BTreeMap::new();
                    for (&k, &amp) in &cur {
                        let lc = k[ei] as usize;
                        for lr in 0..LINK_DIM_30 {
                            let c = mat[lr * LINK_DIM_30 + lc];
                            if c.norm_sqr() < 1e-28 {
                                continue;
                            }
                            let mut k2 = k;
                            k2[ei] = lr as u8;
                            *nxt.entry(k2).or_insert(c64(0.0, 0.0)) += c * amp;
                        }
                    }
                    nxt.retain(|_, val| val.norm_sqr() > 1e-30);
                    cur = nxt;
                }
            }
            hinge_gauss_err = hinge_gauss_err.max(diff5(&cur, &u_dyn_vac));
        }
    }

    (
        LINK_DIM_30 * LINK_DIM_30 * LINK_DIM_30, // 27,000
        single_tri_unit_err,
        single_tri_gauss_err,
        single_tri_j32_pop,
        LINK_DIM_30.pow(5), // 24,300,000
        hinge_unit_err,
        hinge_gauss_err,
        hinge_j32_pop,
        hinge_comm_ub0_ub1,
        hinge_comm_ub_ue,
    )
}

/// Exact Wigner 6j symbol { j1 j2 j3 ; j4 j5 j6 } with inputs as twice-spins (2j).
fn wigner_6j_twoj(tj1: i32, tj2: i32, tj3: i32, tj4: i32, tj5: i32, tj6: i32) -> f64 {
    let tri_ok = |a: i32, b: i32, c: i32| -> bool {
        (a + b + c) % 2 == 0 && a + b >= c && a + c >= b && b + c >= a && a >= 0 && b >= 0 && c >= 0
    };
    if !tri_ok(tj1, tj2, tj3)
        || !tri_ok(tj1, tj5, tj6)
        || !tri_ok(tj4, tj2, tj6)
        || !tri_ok(tj4, tj5, tj3)
    {
        return 0.0;
    }
    let fact = |n: i32| -> f64 {
        let mut r = 1.0_f64;
        for k in 2..=n {
            r *= k as f64;
        }
        r
    };
    let delta = |a: i32, b: i32, c: i32| -> f64 {
        let s1 = (a + b - c) / 2;
        let s2 = (a - b + c) / 2;
        let s3 = (-a + b + c) / 2;
        let s4 = (a + b + c) / 2 + 1;
        (fact(s1) * fact(s2) * fact(s3) / fact(s4)).sqrt()
    };
    let pref =
        delta(tj1, tj2, tj3) * delta(tj1, tj5, tj6) * delta(tj4, tj2, tj6) * delta(tj4, tj5, tj3);
    let t_min = [
        (tj1 + tj2 + tj3) / 2,
        (tj1 + tj5 + tj6) / 2,
        (tj4 + tj2 + tj6) / 2,
        (tj4 + tj5 + tj3) / 2,
    ]
    .into_iter()
    .max()
    .unwrap();
    let t_max = [
        (tj1 + tj2 + tj4 + tj5) / 2,
        (tj2 + tj3 + tj5 + tj6) / 2,
        (tj3 + tj1 + tj6 + tj4) / 2,
    ]
    .into_iter()
    .min()
    .unwrap();
    let mut sum = 0.0_f64;
    for t in t_min..=t_max {
        let sgn = if t % 2 == 0 { 1.0 } else { -1.0 };
        let den = fact(t - (tj1 + tj2 + tj3) / 2)
            * fact(t - (tj1 + tj5 + tj6) / 2)
            * fact(t - (tj4 + tj2 + tj6) / 2)
            * fact(t - (tj4 + tj5 + tj3) / 2)
            * fact((tj1 + tj2 + tj4 + tj5) / 2 - t)
            * fact((tj2 + tj3 + tj5 + tj6) / 2 - t)
            * fact((tj3 + tj1 + tj6 + tj4) / 2 - t);
        sum += sgn * fact(t + 1) / den;
    }
    pref * sum
}

fn tri_admissible(tj1: usize, tj2: usize, tj3: usize) -> bool {
    (tj1 + tj2 + tj3) % 2 == 0 && tj1 + tj2 >= tj3 && tj1 + tj3 >= tj2 && tj2 + tj3 >= tj1
}

/// Exact spin-network diagonalization of an L-square-plaquette ladder (L in {1, 2, 3}) with
/// j in {0, 1/2, 1, 3/2} (`2j in {0, 1, 2, 3}`) and static sources `two_j_ext in {0, 1, 2, 3}`.
fn build_ladder_spin_network_j32(
    l_plaqs: usize,
    two_j_ext: usize,
) -> (Vec<Vec<usize>>, Vec<f64>, Vec<f64>) {
    let n_edges = 3 * l_plaqs + 1;
    let n_verts = 2 * (l_plaqs + 1);
    let mut vert_edges: Vec<Vec<usize>> = vec![Vec::new(); n_verts];
    for x in 0..l_plaqs {
        vert_edges[x].push(x);
        vert_edges[x + 1].push(x);
        vert_edges[l_plaqs + 1 + x].push(l_plaqs + x);
        vert_edges[l_plaqs + 1 + x + 1].push(l_plaqs + x);
    }
    for x in 0..=l_plaqs {
        let e = 2 * l_plaqs + x;
        vert_edges[x].push(e);
        vert_edges[l_plaqs + 1 + x].push(e);
    }
    let mut ext_spin = vec![0_usize; n_verts];
    ext_spin[0] = two_j_ext;
    ext_spin[l_plaqs] = two_j_ext;

    let mut basis: Vec<Vec<usize>> = Vec::new();
    let mut cur = vec![0_usize; n_edges];
    fn dfs(
        e: usize,
        n_edges: usize,
        cur: &mut [usize],
        vert_edges: &[Vec<usize>],
        ext_spin: &[usize],
        basis: &mut Vec<Vec<usize>>,
    ) {
        if e == n_edges {
            for v in 0..vert_edges.len() {
                let mut spins: Vec<usize> = vert_edges[v].iter().map(|&ed| cur[ed]).collect();
                if ext_spin[v] > 0 {
                    spins.push(ext_spin[v]);
                }
                while spins.len() < 3 {
                    spins.push(0);
                }
                if !tri_admissible(spins[0], spins[1], spins[2]) {
                    return;
                }
            }
            basis.push(cur.to_vec());
            return;
        }
        for tj in 0..=3_usize {
            cur[e] = tj;
            dfs(e + 1, n_edges, cur, vert_edges, ext_spin, basis);
        }
    }
    dfs(0, n_edges, &mut cur, &vert_edges, &ext_spin, &mut basis);

    let dim = basis.len();
    let mut state_to_idx: BTreeMap<Vec<usize>, usize> = BTreeMap::new();
    for (i, st) in basis.iter().enumerate() {
        state_to_idx.insert(st.clone(), i);
    }
    let casimir_2j = |tj: usize| -> f64 {
        match tj {
            0 => 0.0,
            1 => 0.75,
            2 => 2.0,
            3 => 3.75,
            _ => unreachable!(),
        }
    };
    let e_diag: Vec<f64> = basis
        .iter()
        .map(|st| st.iter().map(|&tj| casimir_2j(tj)).sum::<f64>())
        .collect();

    let mut hb = vec![0.0_f64; dim * dim];
    for p in 0..l_plaqs {
        let p_edges = [p, 2 * l_plaqs + p + 1, l_plaqs + p, 2 * l_plaqs + p];
        let p_verts = [p, p + 1, l_plaqs + 1 + p + 1, l_plaqs + 1 + p];
        for (col, st) in basis.iter().enumerate() {
            let mut ks = [0_usize; 4];
            for a in 0..4 {
                let v = p_verts[a];
                let ea_prev = p_edges[(a + 3) % 4];
                let ea_curr = p_edges[a];
                let mut k_val = ext_spin[v];
                for &ed in &vert_edges[v] {
                    if ed != ea_prev && ed != ea_curr {
                        k_val = st[ed];
                    }
                }
                ks[a] = k_val;
            }
            for mask in 0..16_usize {
                let mut next = st.clone();
                let mut valid = true;
                for a in 0..4 {
                    let old = st[p_edges[a]] as i32;
                    let delta = if ((mask >> a) & 1) == 1 { 1 } else { -1 };
                    let nw = old + delta;
                    if !(0..=3).contains(&nw) {
                        valid = false;
                        break;
                    }
                    next[p_edges[a]] = nw as usize;
                }
                if !valid {
                    continue;
                }
                if let Some(&row) = state_to_idx.get(&next) {
                    let mut amp = 1.0_f64;
                    for a in 0..4 {
                        let tj_prev = st[p_edges[(a + 3) % 4]] as i32;
                        let tj_curr = st[p_edges[a]] as i32;
                        let tj_prev_p = next[p_edges[(a + 3) % 4]] as i32;
                        let tj_curr_p = next[p_edges[a]] as i32;
                        let tk = ks[a] as i32;
                        let phase_exp = (tj_prev + tj_curr_p + tk + 1) / 2;
                        let sgn = if phase_exp % 2 == 0 { 1.0 } else { -1.0 };
                        let dim_fac = (((tj_curr + 1) * (tj_curr_p + 1)) as f64).sqrt();
                        let s6j = wigner_6j_twoj(tk, tj_prev, tj_curr, 1, tj_curr_p, tj_prev_p);
                        amp *= sgn * dim_fac * s6j;
                    }
                    hb[row * dim + col] += 2.0 * amp;
                }
            }
        }
    }
    (basis, e_diag, hb)
}

fn lowest_eig_real_sym(dim: usize, e_diag: &[f64], hb: &[f64], g_e_sq: f64, g_b: f64) -> f64 {
    let mut m = vec![0.0_f64; dim * dim];
    for i in 0..dim {
        for j in 0..dim {
            let mut v = -g_b * hb[i * dim + j];
            if i == j {
                v += g_e_sq * e_diag[i];
            }
            m[i * dim + j] = v;
        }
    }
    let (evals, _) = real_sym_eig(dim, &m);
    evals.into_iter().fold(f64::INFINITY, f64::min)
}

/// Dual-method verification: build exact unprojected `30^4 = 810,000`-dim single square plaquette
/// Wilson loop `Tr(W_1 W_2 W_3 W_4) + h.c.` projected onto the 4-dim vacuum basis `|j,j,j,j>`
/// (`j in {0, 1/2, 1, 3/2}`) and verify exact agreement with the 4x4 Wigner-6j spin-network matrix!
fn verify_unprojected_810000_single_plaquette(hb_sn_4x4: &[f64]) -> f64 {
    let mut vecs: [BTreeMap<[u8; 4], f64>; 4] = [
        BTreeMap::new(),
        BTreeMap::new(),
        BTreeMap::new(),
        BTreeMap::new(),
    ];
    vecs[0].insert([0, 0, 0, 0], 1.0);
    for a in 0..2_u8 {
        for b in 0..2_u8 {
            for c in 0..2_u8 {
                for d in 0..2_u8 {
                    vecs[1].insert(
                        [1 + 2 * a + b, 1 + 2 * b + c, 1 + 2 * c + d, 1 + 2 * d + a],
                        1.0 / 4.0,
                    );
                }
            }
        }
    }
    for a in 0..3_u8 {
        for b in 0..3_u8 {
            for c in 0..3_u8 {
                for d in 0..3_u8 {
                    vecs[2].insert(
                        [5 + 3 * a + b, 5 + 3 * b + c, 5 + 3 * c + d, 5 + 3 * d + a],
                        1.0 / 9.0,
                    );
                }
            }
        }
    }
    for a in 0..4_u8 {
        for b in 0..4_u8 {
            for c in 0..4_u8 {
                for d in 0..4_u8 {
                    vecs[3].insert(
                        [
                            14 + 4 * a + b,
                            14 + 4 * b + c,
                            14 + 4 * c + d,
                            14 + 4 * d + a,
                        ],
                        1.0 / 16.0,
                    );
                }
            }
        }
    }

    let mut w_cols: [[Vec<Vec<(u8, f64)>>; 2]; 2] = [
        [vec![Vec::new(); LINK_DIM_30], vec![Vec::new(); LINK_DIM_30]],
        [vec![Vec::new(); LINK_DIM_30], vec![Vec::new(); LINK_DIM_30]],
    ];
    for a in 0..2 {
        for b in 0..2 {
            let w = link30_w_op(a, b, 1.0, 1.0);
            for c in 0..LINK_DIM_30 {
                for r in 0..LINK_DIM_30 {
                    let v = w[r * LINK_DIM_30 + c].re;
                    if v.abs() > 1e-14 {
                        w_cols[a][b][c].push((r as u8, v));
                    }
                }
            }
        }
    }

    let mut mat_unproj = [0.0_f64; 16];
    for col in 0..4 {
        let mut out: BTreeMap<[u8; 4], f64> = BTreeMap::new();
        for (&[c0, c1, c2, c3], &amp_in) in &vecs[col] {
            for a in 0..2 {
                for b in 0..2 {
                    for c in 0..2 {
                        for d in 0..2 {
                            for &(r0, v0) in &w_cols[a][b][c0 as usize] {
                                let a0 = 2.0 * amp_in * v0;
                                for &(r1, v1) in &w_cols[b][c][c1 as usize] {
                                    let a01 = a0 * v1;
                                    for &(r2, v2) in &w_cols[c][d][c2 as usize] {
                                        let a012 = a01 * v2;
                                        for &(r3, v3) in &w_cols[d][a][c3 as usize] {
                                            *out.entry([r0, r1, r2, r3]).or_insert(0.0) += a012 * v3;
                                        }
                                    }
                                }
                            }
                        }
                    }
                }
            }
        }
        for row in 0..4 {
            let mut inner = 0.0_f64;
            for (k, &a_row) in &vecs[row] {
                if let Some(&v) = out.get(k) {
                    inner += a_row * v;
                }
            }
            mat_unproj[row * 4 + col] = inner;
        }
    }
    let mut max_err = 0.0_f64;
    for i in 0..16 {
        max_err = max_err.max((mat_unproj[i] - hb_sn_4x4[i]).abs());
    }
    max_err
}

// -------------------------------------------------------------------------------------------------
// DIRECT UNPROJECTED GAUSS-INVARIANT j <= 1 (14-DIM LINK) 3-LINK / 4-SITE STAGGERED FOCK-SPACE ED
// VS REDUCED EFFECTIVE SPIN-CHANNEL STRING BREAKING
// -------------------------------------------------------------------------------------------------

/// Compute orthonormal basis of 2T-invariant singlets at a single chain site `x` for fixed
/// `(j_left, j_right, n_matter, has_ext)` by exact Reynolds projection `P = (1/24) sum_{g in 2T} G(g)`.
/// Preserves ALL singlet intertwiner multiplicities (e.g., d = 2 at 4-valent j = 1/2 sites!).
/// Local basis index ordering: `(((ml * dr + mr) * dm + fm) * de + fe)`, where:
///   - `ml in 0..dl` (right end of left link, transforms via `D^{(j_left)}(g)^*` -> `R(g)`!),
///   - `mr in 0..dr` (left end of right link, transforms via `D^{(j_right)}(g)` -> `L(g)`!),
///   - `fm in 0..dm` (matter spin state for fixed occupation `n_matter`: `n=0 -> |0>`, `n=1 -> {|up>, |dn>}`, `n=2 -> |up dn>`),
///   - `fe in 0..de` (static external source: `has_ext ? 2 : 1`, transforms as `D^{(1/2)}(g)`).
fn site_2t_singlet_basis(
    two_jl: usize,
    two_jr: usize,
    n_matter: usize,
    has_ext: bool,
    d_half: &[[[C64; 2]; 2]],
    d_one: &[[[C64; 3]; 3]],
) -> Vec<Vec<C64>> {
    let dl = two_jl + 1;
    let dr = two_jr + 1;
    let dm = if n_matter == 1 { 2 } else { 1 };
    let de = if has_ext { 2 } else { 1 };
    let dim = dl * dr * dm * de;

    let rep_entry = |two_j: usize, conj_rep: bool, gi: usize, r: usize, c: usize| -> C64 {
        match two_j {
            0 => c64(1.0, 0.0),
            1 => {
                if conj_rep {
                    d_half[gi][r][c].conj()
                } else {
                    d_half[gi][r][c]
                }
            }
            2 => {
                if conj_rep {
                    d_one[gi][r][c].conj()
                } else {
                    d_one[gi][r][c]
                }
            }
            _ => unreachable!(),
        }
    };

    // Build real/complex Hermitian Reynolds projector P = (1/24) sum_g G(g)
    // Note: in SU(2) / 2T, all representations {0, 1/2, 1} have real Clebsch-Gordan intertwiners
    // when conjugated properly, so check if P has any imaginary part (for j in {0, 1/2, 1} P is
    // strictly Hermitian; we use Hermitian power/Gram-Schmidt over columns of P!).
    let mut proj = vec![c64(0.0, 0.0); dim * dim];
    let inv_24 = 1.0 / 24.0;
    for gi in 0..24 {
        for r_l in 0..dl {
            for c_l in 0..dl {
                let vl = rep_entry(two_jl, true, gi, r_l, c_l);
                if vl.norm_sqr() == 0.0 {
                    continue;
                }
                for r_r in 0..dr {
                    for c_r in 0..dr {
                        let vlr = vl * rep_entry(two_jr, false, gi, r_r, c_r);
                        if vlr.norm_sqr() == 0.0 {
                            continue;
                        }
                        for r_m in 0..dm {
                            for c_m in 0..dm {
                                let vm = if dm == 1 {
                                    c64(1.0, 0.0)
                                } else {
                                    d_half[gi][r_m][c_m]
                                };
                                let vlrm = vlr * vm;
                                if vlrm.norm_sqr() == 0.0 {
                                    continue;
                                }
                                for r_e in 0..de {
                                    for c_e in 0..de {
                                        let ve = if de == 1 {
                                            c64(1.0, 0.0)
                                        } else {
                                            d_half[gi][r_e][c_e]
                                        };
                                        let row = ((r_l * dr + r_r) * dm + r_m) * de + r_e;
                                        let col = ((c_l * dr + c_r) * dm + c_m) * de + c_e;
                                        proj[row * dim + col] += vlrm * ve * inv_24;
                                    }
                                }
                            }
                        }
                    }
                }
            }
        }
    }

    // Trace of projector = exact integer singlet multiplicity!
    let tr_re: f64 = (0..dim).map(|i| proj[i * dim + i].re).sum();
    let mult = tr_re.round() as usize;
    assert!(
        (tr_re - (mult as f64)).abs() < 1e-11,
        "FAIL-CLOSED: non-integer Reynolds trace {:.6}",
        tr_re
    );
    if mult == 0 {
        return Vec::new();
    }

    // Extract exact orthonormal basis of Im(P) via pivoted modified Gram-Schmidt on columns of P
    let mut basis: Vec<Vec<C64>> = Vec::with_capacity(mult);
    for col in 0..dim {
        if basis.len() == mult {
            break;
        }
        let mut v: Vec<C64> = (0..dim).map(|r| proj[r * dim + col]).collect();
        for b in &basis {
            let mut dot = c64(0.0, 0.0);
            for i in 0..dim {
                dot += b[i].conj() * v[i];
            }
            for i in 0..dim {
                v[i] -= dot * b[i];
            }
        }
        let nrm = v.iter().map(|z| z.norm_sqr()).sum::<f64>().sqrt();
        if nrm > 1e-8 {
            for z in &mut v {
                *z = *z / nrm;
            }
            // Verify P v == v to < 1e-12
            let mut err_sq = 0.0_f64;
            for r in 0..dim {
                let mut pv = c64(0.0, 0.0);
                for c in 0..dim {
                    pv += proj[r * dim + c] * v[c];
                }
                err_sq += (pv - v[r]).norm_sqr();
            }
            assert!(
                err_sq.sqrt() < 1e-11,
                "FAIL-CLOSED: site singlet eigenvector residual {:.3e}",
                err_sq.sqrt()
            );
            basis.push(v);
        }
    }
    assert_eq!(basis.len(), mult, "FAIL-CLOSED: missed site singlet vectors");
    basis
}

/// Exact unprojected Gauss-invariant `j <= 1` (`14`-dim link) 3-link / 4-site staggered Kogut-Susskind
/// Fock-space exact diagonalization (half-filling `N_F = 4`, preserving ALL 4-valent singlet
/// multiplicities and exact `14`-dim `W_e^{a b}` matrix elements!).
/// Returns `(gauss_dim, max_4valent_mult, max_gauss_err, max_herm_err, ground_energy, mid_flux, dyn_nq)`.
fn solve_unprojected_3link_staggered_ed(
    r_sep: usize,
    g_e_sq: f64,
    mass_q: f64,
    g_h: f64,
    allow_dynamical_matter: bool,
    d_half: &[[[C64; 2]; 2]],
    d_one: &[[[C64; 3]; 3]],
) -> (usize, usize, f64, f64, f64, f64, f64) {
    // 4 sites (0..4), 3 links (e0=(0->1), e1=(1->2), e2=(2->3)).
    // Static j = 1/2 sources at x = 0 and x = r_sep (if r_sep > 0).
    let mut has_ext = [false; 4];
    if r_sep > 0 {
        has_ext[0] = true;
        has_ext[r_sep] = true;
    }

    // Global unprojected state key: (ext_bits, fock_mask_8bit, l0, l1, l2)
    // where fock_mask bit `2*x + spin` (spin in {0, 1}), link index in 0..14.
    type FullKey = (u8, u8, u8, u8, u8);
    type FullVec = BTreeMap<FullKey, C64>;

    let link_offset = |two_j: usize| -> usize {
        match two_j {
            0 => 0,
            1 => 1,
            2 => 5,
            _ => unreachable!(),
        }
    };

    // Enumerate ALL exact 2T-Gauss-invariant basis vectors in the unprojected 4 x 70 x 2,744 space!
    let mut basis_vecs: Vec<FullVec> = Vec::new();
    let mut basis_meta: Vec<([usize; 3], [usize; 4])> = Vec::new();
    let mut max_site_mult = 0_usize;

    // Cache site singlet bases for (two_jl, two_jr, n_m, has_ext)
    let mut site_cache: BTreeMap<(usize, usize, usize, bool), Vec<Vec<C64>>> = BTreeMap::new();
    for jl in 0..=2 {
        for jr in 0..=2 {
            for nm in 0..=2 {
                for &he in &[false, true] {
                    let b = site_2t_singlet_basis(jl, jr, nm, he, d_half, d_one);
                    site_cache.insert((jl, jr, nm, he), b);
                }
            }
        }
    }

    let matter_patterns: Vec<[usize; 4]> = if allow_dynamical_matter {
        let mut pats = Vec::new();
        for n0 in 0..=2 {
            for n1 in 0..=2 {
                for n2 in 0..=2 {
                    for n3 in 0..=2 {
                        if n0 + n1 + n2 + n3 == 4 {
                            pats.push([n0, n1, n2, n3]);
                        }
                    }
                }
            }
        }
        pats
    } else {
        // Quenched Dirac vacuum: |0>_0 |up dn>_1 |0>_2 |up dn>_3
        vec![[0, 2, 0, 2]]
    };

    let fock_bits_for_site = |n_m: usize, fm: usize| -> u8 {
        match n_m {
            0 => 0b00,
            1 => 1_u8 << fm,
            2 => 0b11,
            _ => unreachable!(),
        }
    };

    for j0 in 0..=2 {
        for j1 in 0..=2 {
            for j2 in 0..=2 {
                let js = [j0, j1, j2];
                for &ns in &matter_patterns {
                    let b0 = &site_cache[&(0, j0, ns[0], has_ext[0])];
                    let b1 = &site_cache[&(j0, j1, ns[1], has_ext[1])];
                    let b2 = &site_cache[&(j1, j2, ns[2], has_ext[2])];
                    let b3 = &site_cache[&(j2, 0, ns[3], has_ext[3])];
                    if b0.is_empty() || b1.is_empty() || b2.is_empty() || b3.is_empty() {
                        continue;
                    }
                    max_site_mult = max_site_mult
                        .max(b0.len())
                        .max(b1.len())
                        .max(b2.len())
                        .max(b3.len());
                    let d = [j0 + 1, j1 + 1, j2 + 1];
                    let dm = [
                        if ns[0] == 1 { 2 } else { 1 },
                        if ns[1] == 1 { 2 } else { 1 },
                        if ns[2] == 1 { 2 } else { 1 },
                        if ns[3] == 1 { 2 } else { 1 },
                    ];
                    let de = [
                        if has_ext[0] { 2 } else { 1 },
                        if has_ext[1] { 2 } else { 1 },
                        if has_ext[2] { 2 } else { 1 },
                        if has_ext[3] { 2 } else { 1 },
                    ];
                    let off0 = link_offset(j0);
                    let off1 = link_offset(j1);
                    let off2 = link_offset(j2);

                    for v0 in b0 {
                        for v1 in b1 {
                            for v2 in b2 {
                                for v3 in b3 {
                                    // Tensor product of the 4 site singlets into unprojected space
                                    let mut full: FullVec = BTreeMap::new();
                                    for (idx0, &c0) in v0.iter().enumerate() {
                                        if c0.norm_sqr() < 1e-26 {
                                            continue;
                                        }
                                        let fe0 = idx0 % de[0];
                                        let t0 = idx0 / de[0];
                                        let fm0 = t0 % dm[0];
                                        let l0_l = t0 / dm[0];
                                        let f0 = fock_bits_for_site(ns[0], fm0);
                                        for (idx1, &c1) in v1.iter().enumerate() {
                                            if c1.norm_sqr() < 1e-26 {
                                                continue;
                                            }
                                            let c01 = c0 * c1;
                                            let fe1 = idx1 % de[1];
                                            let t1 = idx1 / de[1];
                                            let fm1 = t1 % dm[1];
                                            let t1b = t1 / dm[1];
                                            let l1_l = t1b % d[1];
                                            let l0_r = t1b / d[1];
                                            let l0 = (off0 + l0_l * d[0] + l0_r) as u8;
                                            let f01 = f0 | (fock_bits_for_site(ns[1], fm1) << 2);
                                            for (idx2, &c2) in v2.iter().enumerate() {
                                                if c2.norm_sqr() < 1e-26 {
                                                    continue;
                                                }
                                                let c012 = c01 * c2;
                                                let fe2 = idx2 % de[2];
                                                let t2 = idx2 / de[2];
                                                let fm2 = t2 % dm[2];
                                                let t2b = t2 / dm[2];
                                                let l2_l = t2b % d[2];
                                                let l1_r = t2b / d[2];
                                                let l1 = (off1 + l1_l * d[1] + l1_r) as u8;
                                                let f012 =
                                                    f01 | (fock_bits_for_site(ns[2], fm2) << 4);
                                                for (idx3, &c3) in v3.iter().enumerate() {
                                                    if c3.norm_sqr() < 1e-26 {
                                                        continue;
                                                    }
                                                    let fe3 = idx3 % de[3];
                                                    let t3 = idx3 / de[3];
                                                    let fm3 = t3 % dm[3];
                                                    let l2_r = t3 / dm[3];
                                                    let l2 = (off2 + l2_l * d[2] + l2_r) as u8;
                                                    let f_all = f012
                                                        | (fock_bits_for_site(ns[3], fm3) << 6);
                                                    let ext_b = (fe0 as u8)
                                                        | ((fe1 as u8) << 1)
                                                        | ((fe2 as u8) << 2)
                                                        | ((fe3 as u8) << 3);
                                                    *full
                                                        .entry((ext_b, f_all, l0, l1, l2))
                                                        .or_insert(c64(0.0, 0.0)) += c012 * c3;
                                                }
                                            }
                                        }
                                    }
                                    full.retain(|_, v| v.norm_sqr() > 1e-28);
                                    basis_vecs.push(full);
                                    basis_meta.push((js, ns));
                                }
                            }
                        }
                    }
                }
            }
        }
    }

    let dim = basis_vecs.len();
    assert!(dim > 0, "FAIL-CLOSED: empty unprojected Gauss subspace");

    // Verify exact 2T Gauss invariance directly in the unprojected 4 x 70 x 2,744 Hilbert space on
    // EVERY basis vector (including all j = 1 and mult = 3 states) across generators Q_i and H at all 4 vertices!
    let mut max_gauss_err = 0.0_f64;
    for v in 0..4 {
        for &gi in &[2_usize, 8] {
            let g2 = &d_half[gi];
            let g3 = &d_one[gi];
            let lg = link14_left_mat(g2, g3);
            let rg = link14_right_mat(g2, g3);
            let mut sm = [[c64(0.0, 0.0); 4]; 4];
            sm[0][0] = c64(1.0, 0.0);
            sm[1][1] = g2[0][0];
            sm[2][1] = g2[1][0];
            sm[1][2] = g2[0][1];
            sm[2][2] = g2[1][1];
            sm[3][3] = mat2_det(g2);

            let shift = 2 * v;
            let clear = !(3_u8 << shift);
            for basis_vec in &basis_vecs {
                let mut cur = basis_vec.clone();
                // 1. Matter at vertex v
                let mut nxt: FullVec = BTreeMap::new();
                for (&(eb, fm, l0, l1, l2), &amp) in &cur {
                    let loc_in = ((fm >> shift) & 3) as usize;
                    let rest = fm & clear;
                    for loc_out in 0..4 {
                        let c = sm[loc_out][loc_in];
                        if c.norm_sqr() < 1e-28 {
                            continue;
                        }
                        *nxt.entry((eb, rest | ((loc_out as u8) << shift), l0, l1, l2))
                            .or_insert(c64(0.0, 0.0)) += c * amp;
                    }
                }
                cur = nxt;
                // 2. External source at vertex v (if any)
                if has_ext[v] {
                    let mut nxt2: FullVec = BTreeMap::new();
                    for (&(eb, fm, l0, l1, l2), &amp) in &cur {
                        let e_in = ((eb >> v) & 1) as usize;
                        let rest = eb & !(1_u8 << v);
                        for e_out in 0..2 {
                            let c = g2[e_out][e_in];
                            if c.norm_sqr() < 1e-28 {
                                continue;
                            }
                            *nxt2
                                .entry((rest | ((e_out as u8) << v), fm, l0, l1, l2))
                                .or_insert(c64(0.0, 0.0)) += c * amp;
                        }
                    }
                    cur = nxt2;
                }
                // 3. Left link e_{v-1} (R(g)) and right link e_v (L(g))
                if v > 0 {
                    let ei = v - 1;
                    let mut nxt3: FullVec = BTreeMap::new();
                    for (&(eb, fm, l0, l1, l2), &amp) in &cur {
                        let ls = [l0, l1, l2];
                        let lc = ls[ei] as usize;
                        for lr in 0..LINK_DIM_14 {
                            let c = rg[lr * LINK_DIM_14 + lc];
                            if c.norm_sqr() < 1e-28 {
                                continue;
                            }
                            let mut ls2 = ls;
                            ls2[ei] = lr as u8;
                            *nxt3
                                .entry((eb, fm, ls2[0], ls2[1], ls2[2]))
                                .or_insert(c64(0.0, 0.0)) += c * amp;
                        }
                    }
                    cur = nxt3;
                }
                if v < 3 {
                    let ei = v;
                    let mut nxt4: FullVec = BTreeMap::new();
                    for (&(eb, fm, l0, l1, l2), &amp) in &cur {
                        let ls = [l0, l1, l2];
                        let lc = ls[ei] as usize;
                        for lr in 0..LINK_DIM_14 {
                            let c = lg[lr * LINK_DIM_14 + lc];
                            if c.norm_sqr() < 1e-28 {
                                continue;
                            }
                            let mut ls2 = ls;
                            ls2[ei] = lr as u8;
                            *nxt4
                                .entry((eb, fm, ls2[0], ls2[1], ls2[2]))
                                .or_insert(c64(0.0, 0.0)) += c * amp;
                        }
                    }
                    cur = nxt4;
                }
                let mut diff_sq = 0.0_f64;
                for (k, &va) in &cur {
                    let vb = basis_vec.get(k).copied().unwrap_or_default();
                    diff_sq += (va - vb).norm_sqr();
                }
                for (k, &vb) in basis_vec {
                    if !cur.contains_key(k) {
                        diff_sq += vb.norm_sqr();
                    }
                }
                max_gauss_err = max_gauss_err.max(diff_sq.sqrt());
            }
        }
    }

    // Build exact microscopic Hamiltonian matrix H_{row, col} = <psi_row | H_micro | psi_col>
    // directly using exact unprojected 14-dim W_e^{a b} and Jordan-Wigner fermion operators!
    let mut w14 = [[Vec::new(), Vec::new()], [Vec::new(), Vec::new()]];
    for a in 0..2 {
        for b in 0..2 {
            w14[a][b] = link14_w_op(a, b);
        }
    }
    let casimir = |tj: usize| -> f64 {
        match tj {
            0 => 0.0,
            1 => 0.75,
            2 => 2.0,
            _ => unreachable!(),
        }
    };
    let dyn_particles = |ns: &[usize; 4]| -> usize {
        // Staggered quark/antiquark occupation: even sites = ns[x], odd sites = 2 - ns[x]
        ns[0] + (2 - ns[1]) + ns[2] + (2 - ns[3])
    };

    // Index basis vectors by their (js, ns) sector for O(1) sector lookup during hopping
    let mut sector_to_basis: BTreeMap<([usize; 3], [usize; 4]), Vec<usize>> = BTreeMap::new();
    for (idx, &meta) in basis_meta.iter().enumerate() {
        sector_to_basis.entry(meta).or_default().push(idx);
    }

    let mut h_c64 = vec![c64(0.0, 0.0); dim * dim];
    for col in 0..dim {
        let (js, ns) = basis_meta[col];
        let e_el: f64 = js.iter().map(|&tj| g_e_sq * casimir(tj)).sum();
        let e_m: f64 = mass_q * (dyn_particles(&ns) as f64);
        h_c64[col * dim + col] = c64(e_el + e_m, 0.0);

        if !allow_dynamical_matter {
            continue;
        }
        // Apply H_hop = -g_h sum_{e=0..3} sum_{a,b} (c_{e,a}^dag (W_e^{a b})^dag c_{e+1,b} + c_{e+1,b}^dag W_e^{a b} c_{e,a})
        let mut h_psi: FullVec = BTreeMap::new();
        for (&(eb, fm, l0, l1, l2), &amp) in &basis_vecs[col] {
            let ls = [l0, l1, l2];
            for e in 0..3 {
                let lc = ls[e] as usize;
                for a in 0..2 {
                    for b in 0..2 {
                        let bu = 2 * e + a;
                        let bv = 2 * (e + 1) + b;
                        let w = &w14[a][b];
                        // Term 1: c_{u,a}^dag c_{v,b} (W_e^{a b})^dag
                        if ((fm >> bv) & 1 == 1) && ((fm >> bu) & 1 == 0) {
                            let s_ann = if ((fm & ((1_u8 << bv) - 1)).count_ones() & 1) == 1 {
                                -1.0
                            } else {
                                1.0
                            };
                            let f_mid = fm ^ (1_u8 << bv);
                            let s_cre = if ((f_mid & ((1_u8 << bu) - 1)).count_ones() & 1) == 1 {
                                -1.0
                            } else {
                                1.0
                            };
                            let f_out = f_mid | (1_u8 << bu);
                            let coeff = amp * (-g_h * s_ann * s_cre);
                            for lr in 0..LINK_DIM_14 {
                                let wv = w[lc * LINK_DIM_14 + lr].conj();
                                if wv.norm_sqr() < 1e-28 {
                                    continue;
                                }
                                let mut ls2 = ls;
                                ls2[e] = lr as u8;
                                *h_psi
                                    .entry((eb, f_out, ls2[0], ls2[1], ls2[2]))
                                    .or_insert(c64(0.0, 0.0)) += coeff * wv;
                            }
                        }
                        // Term 2: c_{v,b}^dag c_{u,a} W_e^{a b}
                        if ((fm >> bu) & 1 == 1) && ((fm >> bv) & 1 == 0) {
                            let s_ann = if ((fm & ((1_u8 << bu) - 1)).count_ones() & 1) == 1 {
                                -1.0
                            } else {
                                1.0
                            };
                            let f_mid = fm ^ (1_u8 << bu);
                            let s_cre = if ((f_mid & ((1_u8 << bv) - 1)).count_ones() & 1) == 1 {
                                -1.0
                            } else {
                                1.0
                            };
                            let f_out = f_mid | (1_u8 << bv);
                            let coeff = amp * (-g_h * s_ann * s_cre);
                            for lr in 0..LINK_DIM_14 {
                                let wv = w[lr * LINK_DIM_14 + lc];
                                if wv.norm_sqr() < 1e-28 {
                                    continue;
                                }
                                let mut ls2 = ls;
                                ls2[e] = lr as u8;
                                *h_psi
                                    .entry((eb, f_out, ls2[0], ls2[1], ls2[2]))
                                    .or_insert(c64(0.0, 0.0)) += coeff * wv;
                            }
                        }
                    }
                }
            }
        }
        // Project h_psi onto candidate neighbor sectors only
        for e in 0..3 {
            for &dn in &[-1_i32, 1_i32] {
                let n_u = (ns[e] as i32) + dn;
                let n_v = (ns[e + 1] as i32) - dn;
                if !(0..=2).contains(&n_u) || !(0..=2).contains(&n_v) {
                    continue;
                }
                let mut ns_new = ns;
                ns_new[e] = n_u as usize;
                ns_new[e + 1] = n_v as usize;
                for &dj in &[-1_i32, 1_i32] {
                    let j_new = (js[e] as i32) + dj;
                    if !(0..=2).contains(&j_new) {
                        continue;
                    }
                    let mut js_new = js;
                    js_new[e] = j_new as usize;
                    if let Some(rows) = sector_to_basis.get(&(js_new, ns_new)) {
                        for &row in rows {
                            let mut inner = c64(0.0, 0.0);
                            for (k, &v_row) in &basis_vecs[row] {
                                if let Some(&v_hp) = h_psi.get(k) {
                                    inner += v_row.conj() * v_hp;
                                }
                            }
                            h_c64[row * dim + col] += inner;
                        }
                    }
                }
            }
        }
    }

    // Verify exact Hermiticity and check whether H is purely real (all CGs are real!)
    let mut max_herm_err = 0.0_f64;
    let mut max_imag = 0.0_f64;
    for i in 0..dim {
        for j in 0..dim {
            let hij = h_c64[i * dim + j];
            let hji = h_c64[j * dim + i].conj();
            max_herm_err = max_herm_err.max((hij - hji).norm());
            max_imag = max_imag.max(hij.im.abs());
        }
    }
    assert!(
        max_herm_err < 1e-12 && max_imag < 1e-12,
        "FAIL-CLOSED: unprojected H_micro Hermiticity/reality violated (herm={:.3e}, im={:.3e})",
        max_herm_err,
        max_imag
    );
    let h_real: Vec<f64> = h_c64.iter().map(|z| z.re).collect();
    let (evals, evecs) = real_sym_eig(dim, &h_real);
    let mut best_k = 0;
    let mut best_e = f64::INFINITY;
    for k in 0..dim {
        if evals[k] < best_e {
            best_e = evals[k];
            best_k = k;
        }
    }
    let mid_link = if r_sep >= 2 { r_sep / 2 } else { 0 };
    let mut exp_mid_flux = 0.0_f64;
    let mut exp_nq = 0.0_f64;
    for i in 0..dim {
        let p = evecs[i * dim + best_k].powi(2);
        let (js, ns) = basis_meta[i];
        exp_mid_flux += p * casimir(js[mid_link]);
        exp_nq += p * (dyn_particles(&ns) as f64);
    }
    (
        dim,
        max_site_mult,
        max_gauss_err,
        max_herm_err,
        best_e,
        exp_mid_flux,
        exp_nq,
    )
}

/// Reduced effective spin-channel 3-link / 4-site string-breaking chain (matching 0056's reduced
/// model on identical 3-link geometry for direct apples-to-apples comparison!).
fn solve_reduced_3link_string_breaking(
    r_sep: usize,
    g_e_sq: f64,
    mass_q: f64,
    g_h: f64,
    allow_dynamical_matter: bool,
) -> (usize, f64, f64, f64) {
    let mut ext = [0_usize; 4];
    if r_sep > 0 {
        ext[0] = 1;
        ext[r_sep] = 1;
    }
    let fuse_ok = |a: usize, b: usize, c: usize, d: usize| -> bool {
        if (a + b + c + d) % 2 != 0 {
            return false;
        }
        for k in 0..=4 {
            if tri_admissible(a, b, k) && tri_admissible(c, d, k) {
                return true;
            }
        }
        false
    };
    let mut basis: Vec<([usize; 3], [usize; 4])> = Vec::new();
    for j0 in 0..=2 {
        for j1 in 0..=2 {
            for j2 in 0..=2 {
                let js = [j0, j1, j2];
                let mask_limit = if allow_dynamical_matter { 16_usize } else { 1_usize };
                for n_mask in 0..mask_limit {
                    let ns = [
                        n_mask & 1,
                        (n_mask >> 1) & 1,
                        (n_mask >> 2) & 1,
                        (n_mask >> 3) & 1,
                    ];
                    let mut ok = true;
                    for x in 0..4 {
                        let jl = if x == 0 { 0 } else { js[x - 1] };
                        let jr = if x == 3 { 0 } else { js[x] };
                        if !fuse_ok(jl, jr, ext[x], ns[x]) {
                            ok = false;
                            break;
                        }
                    }
                    if ok {
                        basis.push((js, ns));
                    }
                }
            }
        }
    }
    let dim = basis.len();
    let mut idx_map: BTreeMap<([usize; 3], [usize; 4]), usize> = BTreeMap::new();
    for (i, &st) in basis.iter().enumerate() {
        idx_map.insert(st, i);
    }
    let casimir = |tj: usize| -> f64 {
        match tj {
            0 => 0.0,
            1 => 0.75,
            2 => 2.0,
            _ => unreachable!(),
        }
    };
    let mut h_mat = vec![0.0_f64; dim * dim];
    for (col, &(js, ns)) in basis.iter().enumerate() {
        let e_el: f64 = js.iter().map(|&tj| g_e_sq * casimir(tj)).sum();
        let e_m: f64 = ns.iter().map(|&nx| mass_q * (nx as f64)).sum();
        h_mat[col * dim + col] = e_el + e_m;
        for e in 0..3 {
            let mut ns_new = ns;
            ns_new[e] ^= 1;
            ns_new[e + 1] ^= 1;
            for delta in [-1_i32, 1_i32] {
                let nw = (js[e] as i32) + delta;
                if !(0..=2).contains(&nw) {
                    continue;
                }
                let mut js_new = js;
                js_new[e] = nw as usize;
                if let Some(&row) = idx_map.get(&(js_new, ns_new)) {
                    let w_amp = if js[e] == 0 || nw == 0 {
                        FRAC_1_SQRT_2
                    } else {
                        (2.0_f64 / 3.0).sqrt()
                    };
                    h_mat[row * dim + col] -= g_h * w_amp;
                }
            }
        }
    }
    let (evals, evecs) = real_sym_eig(dim, &h_mat);
    let mut best_k = 0;
    let mut best_e = f64::INFINITY;
    for k in 0..dim {
        if evals[k] < best_e {
            best_e = evals[k];
            best_k = k;
        }
    }
    let mid_link = if r_sep >= 2 { r_sep / 2 } else { 0 };
    let mut exp_mid_flux = 0.0_f64;
    let mut exp_nq = 0.0_f64;
    for (i, &(js, ns)) in basis.iter().enumerate() {
        let p = evecs[i * dim + best_k].powi(2);
        exp_mid_flux += p * casimir(js[mid_link]);
        exp_nq += p * (ns.iter().sum::<usize>() as f64);
    }
    (dim, best_e, exp_mid_flux, exp_nq)
}

struct Casimir32Row {
    g_e_sq: f64,
    g_b: f64,
    v_half_r1: f64,
    v_half_r2: f64,
    v_half_r3: f64,
    v_one_r1: f64,
    v_one_r2: f64,
    v_one_r3: f64,
    v_three_half_r1: f64,
    v_three_half_r2: f64,
    v_three_half_r3: f64,
    // Short-distance R = 1 single-tube Casimir ratios (converge to exact 8/3 and 5.0!)
    ratio_1_r1: f64,
    err_1_r1_from_8_3: f64,
    ratio_32_r1: f64,
    err_32_r1_from_5: f64,
    // Step-by-step SU(2) ladder strong-coupling ratios:
    //   j=1: R=1->2 -> 8/3; R=2->3 -> 8/3 (with glue-lump degeneracy 6*g_E^2 at R=3, screening for R>=4)
    //   j=3/2: R=1 (5) -> R=1->2 two-rail 3/2->1+1/2 splitting (13/3) -> R=2->3 pure-gauge gluon
    //          screening 3/2->1/2 (3, then asymptotic N-ality slope 1 for R>=4)!
    step_1_to_2_ratio_1: f64,
    err_step_1_to_2_1_from_8_3: f64,
    step_2_to_3_ratio_1: f64,
    step_1_to_2_ratio_32: f64,
    err_step_1_to_2_32_from_13_3: f64,
    step_2_to_3_ratio_32: f64,
    err_step_2_to_3_32_from_3: f64,
}

struct StringBreakingComparisonRow {
    separation_r: usize,
    quenched_v: f64,
    quenched_mid_flux: f64,
    // Direct unprojected Gauss-invariant 14-dim staggered Fock-space ED
    unproj_gauss_dim: usize,
    unproj_max_site_mult: usize,
    unproj_gauss_err: f64,
    unproj_v: f64,
    unproj_mid_flux: f64,
    unproj_matter_number: f64,
    unproj_string_broken: bool,
    // Reduced effective spin-channel chain (0056 model on same 3-link geometry)
    reduced_dim: usize,
    reduced_v: f64,
    reduced_mid_flux: f64,
    reduced_matter_number: f64,
    reduced_string_broken: bool,
}

struct Part2Report {
    group_2t_order: usize,
    d_three_half_distinct_order: usize,
    d_half_d_one_unitarity_err: f64,
    d_three_half_unitarity_err: f64,
    d_three_half_homomorphism_err: f64,
    link_dim_30: usize,
    link30_lr_comm_err: f64,
    link30_w_covariance_err: f64,
    link30_w_pseudoreality_err: f64,
    // Peter-Weyl sum rule on j <= 3/2 (30-dim) vs j <= 1 (14-dim ceiling control)
    sum_rule_30_j0: f64,
    sum_rule_30_jhalf: f64,
    sum_rule_30_j1_restored: f64,
    sum_rule_30_j32_ceiling: f64,
    sum_rule_14_j1_ceiling_control: f64,
    // Local 480-dim edge gate + dynamical j=3/2 population + broken-CG negative controls
    local_edge_dim_480: usize,
    local_hop_unitarity_err: f64,
    local_hop_gauss_2t_max_err: f64,
    local_dynamical_j32_population: f64,
    broken_cg_asym_32_unitarity_violation: f64,
    broken_cg_m0_w_covariance_violation: f64,
    broken_cg_m0_gauss_2t_violation: f64,
    // Single 30^3=27,000 plaquette & 30^5=24,300,000 3D 2-plaquette hinge
    single_tri_dim: usize,
    single_tri_unitarity_err: f64,
    single_tri_gauss_2t_err: f64,
    single_tri_dynamical_j32_pop: f64,
    hinge_dim: usize,
    hinge_unitarity_err: f64,
    hinge_gauss_2t_err: f64,
    hinge_dynamical_j32_pop: f64,
    hinge_comm_ub0_ub1_norm: f64,
    hinge_comm_ub_ue_norm: f64,
    // Strong-coupling Casimir ratios 8/3 & 5 (dual-verified on 810,000-dim square plaquette)
    single_plaquette_810000_dual_err: f64,
    analytic_gb0_ratio_1_over_half: f64,
    analytic_gb0_ratio_32_over_half: f64,
    casimir_scaling_rows: Vec<Casimir32Row>,
    // Direct unprojected 3-link / 4-site 14-dim staggered Fock-space ED vs reduced chain
    sb_mass_q: f64,
    sb_g_e_sq: f64,
    sb_g_h: f64,
    sb_unprojected_vacuum_dim: usize,
    sb_unprojected_vacuum_gauss_err: f64,
    sb_comparison_rows: Vec<StringBreakingComparisonRow>,
}

fn run_part2(mode: RunMode) -> Part2Report {
    let (d_half, d_one, d_three_half, d_half_d_one_u, d_32_u, d_32_hom, _u2, d_32_order) =
        build_2t_reps_up_to_3_2();

    // Build exact 30x30 W^{a, b} operators
    let mut w30 = [[Vec::new(), Vec::new()], [Vec::new(), Vec::new()]];
    for a in 0..2 {
        for b in 0..2 {
            w30[a][b] = link30_w_op(a, b, 1.0, 1.0);
        }
    }

    // Check [L(g), R(h)] = 0 and full order-24 2T left/right covariance of W^{a, b}
    let mut lr_comm_err = 0.0_f64;
    let mut w_cov_err = 0.0_f64;
    for gi in 0..24 {
        let lg = link30_left_mat(&d_half[gi], &d_one[gi], &d_three_half[gi]);
        let lgd = dense_dag_c64(LINK_DIM_30, &lg);
        for &hi in &[0_usize, 1, 2, 4, 8, 13, 19] {
            let rh = link30_right_mat(&d_half[hi], &d_one[hi], &d_three_half[hi]);
            let rhd = dense_dag_c64(LINK_DIM_30, &rh);
            lr_comm_err = lr_comm_err.max(dense_commutator_norm_c64(LINK_DIM_30, &lg, &rh));
            let u_lr = dense_mul_c64(LINK_DIM_30, &lg, &rh);
            let u_lrd = dense_mul_c64(LINK_DIM_30, &rhd, &lgd);
            for a in 0..2 {
                for b in 0..2 {
                    let lhs = dense_mul_c64(
                        LINK_DIM_30,
                        &dense_mul_c64(LINK_DIM_30, &u_lr, &w30[a][b]),
                        &u_lrd,
                    );
                    let mut rhs = vec![c64(0.0, 0.0); LINK_DIM_30 * LINK_DIM_30];
                    for ap in 0..2 {
                        for bp in 0..2 {
                            let fac = d_half[gi][ap][a] * d_half[hi][bp][b].conj();
                            for idx in 0..(LINK_DIM_30 * LINK_DIM_30) {
                                rhs[idx] += w30[ap][bp][idx] * fac;
                            }
                        }
                    }
                    let mut err_sq = 0.0_f64;
                    for idx in 0..(LINK_DIM_30 * LINK_DIM_30) {
                        err_sq += (lhs[idx] - rhs[idx]).norm_sqr();
                    }
                    w_cov_err = w_cov_err.max(err_sq.sqrt());
                }
            }
        }
    }

    // Check pseudoreality: (W^{a,b})^dag == eps_{a, 1-a} eps_{b, 1-b} W^{1-a, 1-b}
    let mut w_pseudo_err = 0.0_f64;
    for a in 0..2 {
        for b in 0..2 {
            let wd = dense_dag_c64(LINK_DIM_30, &w30[a][b]);
            let sgn = eps2(a, 1 - a) * eps2(b, 1 - b);
            let target = &w30[1 - a][1 - b];
            let mut e_sq = 0.0_f64;
            for idx in 0..(LINK_DIM_30 * LINK_DIM_30) {
                e_sq += (wd[idx] - target[idx] * sgn).norm_sqr();
            }
            w_pseudo_err = w_pseudo_err.max(e_sq.sqrt());
        }
    }

    // Peter-Weyl sum rule sum_{a,b} (W^{a,b})^dag W^{a,b} on 30-dim vs 14-dim control
    let mut sum30 = vec![c64(0.0, 0.0); LINK_DIM_30 * LINK_DIM_30];
    for a in 0..2 {
        for b in 0..2 {
            let wd = dense_dag_c64(LINK_DIM_30, &w30[a][b]);
            let p = dense_mul_c64(LINK_DIM_30, &wd, &w30[a][b]);
            for idx in 0..(LINK_DIM_30 * LINK_DIM_30) {
                sum30[idx] += p[idx];
            }
        }
    }
    let sum_rule_30_j0 = sum30[0].re;
    let sum_rule_30_jhalf = sum30[1 * LINK_DIM_30 + 1].re;
    let sum_rule_30_j1_restored = sum30[5 * LINK_DIM_30 + 5].re;
    let sum_rule_30_j32_ceiling = sum30[14 * LINK_DIM_30 + 14].re;
    // Verify constancy across every state in each sector and zero off-diagonals
    for r in 0..LINK_DIM_30 {
        for c in 0..LINK_DIM_30 {
            if r != c {
                assert!(
                    sum30[r * LINK_DIM_30 + c].norm() < 1e-13,
                    "FAIL-CLOSED: non-diagonal sum30[{}, {}]",
                    r,
                    c
                );
            } else {
                let target = if r == 0 {
                    2.0
                } else if r < 5 {
                    2.0
                } else if r < 14 {
                    2.0
                } else {
                    0.75
                };
                assert!(
                    (sum30[r * LINK_DIM_30 + r] - c64(target, 0.0)).norm() < 1e-13,
                    "FAIL-CLOSED: sum30[{0},{0}] = {1:?} != {2}",
                    r,
                    sum30[r * LINK_DIM_30 + r],
                    target
                );
            }
        }
    }

    // 14-dim j <= 1 ceiling control: sum rule at j = 1 is 2/3
    let mut sum14 = vec![c64(0.0, 0.0); LINK_DIM_14 * LINK_DIM_14];
    for a in 0..2 {
        for b in 0..2 {
            let w14 = link14_w_op(a, b);
            let w14d = dense_dag_c64(LINK_DIM_14, &w14);
            let p = dense_mul_c64(LINK_DIM_14, &w14d, &w14);
            for idx in 0..(LINK_DIM_14 * LINK_DIM_14) {
                sum14[idx] += p[idx];
            }
        }
    }
    let sum_rule_14_j1_ceiling_control = sum14[5 * LINK_DIM_14 + 5].re;

    // Local 480-dim edge matter-link gate + dynamical j=3/2 population + broken-CG negative controls
    let g_h_edge = 0.65_f64;
    let dim480 = 16 * LINK_DIM_30;
    let m_edge = build_local_edge_hop_480(1.0, 1.0);
    let u_edge = general_expi_c64(dim480, &m_edge, g_h_edge);
    let local_hop_unitarity_err = dense_unitarity_err_c64(dim480, &u_edge);

    // Check 2T Gauss commutation across 2T generators on 480-dim edge gate
    let mut local_hop_gauss_2t_max_err = 0.0_f64;
    for &gi in &[1_usize, 2, 4, 8, 13] {
        let g_u = build_local_edge_gauge_480(
            &d_half[gi],
            &d_one[gi],
            &d_three_half[gi],
            &d_half[0],
            &d_one[0],
            &d_three_half[0],
        );
        let g_v = build_local_edge_gauge_480(
            &d_half[0],
            &d_one[0],
            &d_three_half[0],
            &d_half[gi],
            &d_one[gi],
            &d_three_half[gi],
        );
        local_hop_gauss_2t_max_err = local_hop_gauss_2t_max_err
            .max(dense_commutator_norm_c64(dim480, &u_edge, &g_u))
            .max(dense_commutator_norm_c64(dim480, &u_edge, &g_v));
    }

    // Dynamical j = 3/2 population from initial |u_up> (x) |j=1; +1, +1> (fock = 1, link = 5)
    let init_col = 1 * LINK_DIM_30 + 5;
    let mut local_dynamical_j32_population = 0.0_f64;
    for row in 0..dim480 {
        let link_idx = row % LINK_DIM_30;
        if link_idx >= 14 {
            local_dynamical_j32_population += u_edge[row * dim480 + init_col].norm_sqr();
        }
    }

    // Paired broken-CG negative controls on 480-dim edge gate:
    // (1) Asymmetric 1.25x scaling of j = 1 -> 3/2 breaks unitarity
    let m_bad_asym = build_local_edge_hop_480(1.25, 1.0);
    let u_bad_asym = general_expi_c64(dim480, &m_bad_asym, g_h_edge);
    let broken_cg_asym_32_unitarity_violation = dense_unitarity_err_c64(dim480, &u_bad_asym);
    // (2) Symmetric 1.25x perturbation of M = 0 CG breaks W covariance & 2T H Gauss commutation
    let mut w_bad_m0 = [[Vec::new(), Vec::new()], [Vec::new(), Vec::new()]];
    for a in 0..2 {
        for b in 0..2 {
            w_bad_m0[a][b] = link30_w_op(a, b, 1.0, 1.25);
        }
    }
    let gi_h = 8_usize; // H = (1+i+j+k)/2
    let lh = link30_left_mat(&d_half[gi_h], &d_one[gi_h], &d_three_half[gi_h]);
    let lhd = dense_dag_c64(LINK_DIM_30, &lh);
    let mut broken_cg_m0_w_covariance_violation = 0.0_f64;
    for a in 0..2 {
        for b in 0..2 {
            let lhs = dense_mul_c64(
                LINK_DIM_30,
                &dense_mul_c64(LINK_DIM_30, &lh, &w_bad_m0[a][b]),
                &lhd,
            );
            let mut rhs = vec![c64(0.0, 0.0); LINK_DIM_30 * LINK_DIM_30];
            for ap in 0..2 {
                let fac = d_half[gi_h][ap][a];
                for idx in 0..(LINK_DIM_30 * LINK_DIM_30) {
                    rhs[idx] += w_bad_m0[ap][b][idx] * fac;
                }
            }
            let mut e_sq = 0.0_f64;
            for idx in 0..(LINK_DIM_30 * LINK_DIM_30) {
                e_sq += (lhs[idx] - rhs[idx]).norm_sqr();
            }
            broken_cg_m0_w_covariance_violation =
                broken_cg_m0_w_covariance_violation.max(e_sq.sqrt());
        }
    }
    let m_bad_m0 = build_local_edge_hop_480(1.0, 1.25);
    let u_bad_m0 = general_expi_c64(dim480, &m_bad_m0, g_h_edge);
    let g_u_h = build_local_edge_gauge_480(
        &d_half[gi_h],
        &d_one[gi_h],
        &d_three_half[gi_h],
        &d_half[0],
        &d_one[0],
        &d_three_half[0],
    );
    let broken_cg_m0_gauss_2t_violation = dense_commutator_norm_c64(dim480, &u_bad_m0, &g_u_h);

    // Single 30^3 = 27,000-dim triangular plaquette & 30^5 = 24,300,000-dim 3D 2-plaquette hinge
    let (
        single_tri_dim,
        single_tri_unitarity_err,
        single_tri_gauss_2t_err,
        single_tri_dynamical_j32_pop,
        hinge_dim,
        hinge_unitarity_err,
        hinge_gauss_2t_err,
        hinge_dynamical_j32_pop,
        hinge_comm_ub0_ub1_norm,
        hinge_comm_ub_ue_norm,
    ) = run_sparse_30dim_plaquette_and_hinge(&d_half, &d_one, &d_three_half);

    // Strong-coupling Casimir ratios sigma_1 / sigma_{1/2} -> 8/3 AND sigma_{3/2} / sigma_{1/2} -> 5
    // on L = 1, 2, 3 square-plaquette j <= 3/2 ladders + unprojected 810,000-dim dual verification!
    let (_b0_1, e0_1, hb0_1) = build_ladder_spin_network_j32(1, 0);
    let single_plaquette_810000_dual_err = verify_unprojected_810000_single_plaquette(&hb0_1);

    let max_l = if mode == RunMode::Smoke { 2 } else { 3 };
    let mut ladders: Vec<Vec<(usize, Vec<f64>, Vec<f64>)>> = Vec::new();
    for two_j in 0..=3 {
        let mut by_l = Vec::new();
        for l in 1..=max_l {
            let (b, ed, hb) = build_ladder_spin_network_j32(l, two_j);
            by_l.push((b.len(), ed, hb));
        }
        ladders.push(by_l);
    }

    // Exact g_B = 0 analytic Casimir ratios from ladder eigenvalues
    let v_gb0 = |two_j: usize, l_idx: usize| -> f64 {
        let (d_j, ref ed_j, ref hb_j) = ladders[two_j][l_idx];
        let (d_0, ref ed_0, ref hb_0) = ladders[0][l_idx];
        lowest_eig_real_sym(d_j, ed_j, hb_j, 2.0, 0.0)
            - lowest_eig_real_sym(d_0, ed_0, hb_0, 2.0, 0.0)
    };
    let analytic_gb0_ratio_1_over_half = v_gb0(2, 0) / v_gb0(1, 0);
    let analytic_gb0_ratio_32_over_half = v_gb0(3, 0) / v_gb0(1, 0);

    let g_b_cas = 0.25_f64;
    let g_e_list: &[f64] = if mode == RunMode::Smoke {
        &[2.0, 8.0]
    } else {
        &[1.0, 2.0, 4.0, 8.0]
    };
    let casimir_scaling_rows: Vec<Casimir32Row> = g_e_list
        .iter()
        .map(|&g_e_sq| {
            let mut v = [[0.0_f64; 3]; 4];
            for l in 0..max_l {
                let (d0, ref ed0, ref hb0) = ladders[0][l];
                let e_vac = lowest_eig_real_sym(d0, ed0, hb0, g_e_sq, g_b_cas);
                for two_j in 1..=3 {
                    let (dj, ref edj, ref hbj) = ladders[two_j][l];
                    v[two_j][l] = lowest_eig_real_sym(dj, edj, hbj, g_e_sq, g_b_cas) - e_vac;
                }
            }
            let d_half_12 = v[1][1] - v[1][0];
            let step_1_to_2_ratio_1 = (v[2][1] - v[2][0]) / d_half_12;
            let step_1_to_2_ratio_32 = (v[3][1] - v[3][0]) / d_half_12;
            let (step_2_to_3_ratio_1, step_2_to_3_ratio_32) = if max_l == 3 {
                let d_half_23 = v[1][2] - v[1][1];
                (
                    (v[2][2] - v[2][1]) / d_half_23,
                    (v[3][2] - v[3][1]) / d_half_23,
                )
            } else {
                (0.0, 0.0)
            };
            let r1_r1 = v[2][0] / v[1][0];
            let r32_r1 = v[3][0] / v[1][0];
            Casimir32Row {
                g_e_sq,
                g_b: g_b_cas,
                v_half_r1: v[1][0],
                v_half_r2: v[1][1],
                v_half_r3: v[1][2],
                v_one_r1: v[2][0],
                v_one_r2: v[2][1],
                v_one_r3: v[2][2],
                v_three_half_r1: v[3][0],
                v_three_half_r2: v[3][1],
                v_three_half_r3: v[3][2],
                ratio_1_r1: r1_r1,
                err_1_r1_from_8_3: (r1_r1 - 8.0 / 3.0).abs(),
                ratio_32_r1: r32_r1,
                err_32_r1_from_5: (r32_r1 - 5.0).abs(),
                step_1_to_2_ratio_1,
                err_step_1_to_2_1_from_8_3: (step_1_to_2_ratio_1 - 8.0 / 3.0).abs(),
                step_2_to_3_ratio_1,
                step_1_to_2_ratio_32,
                err_step_1_to_2_32_from_13_3: (step_1_to_2_ratio_32 - 13.0 / 3.0).abs(),
                step_2_to_3_ratio_32,
                err_step_2_to_3_32_from_3: if max_l == 3 {
                    (step_2_to_3_ratio_32 - 3.0).abs()
                } else {
                    0.0
                },
            }
        })
        .collect();

    // Direct unprojected Gauss-invariant j <= 1 (14-dim link) 3-link / 4-site staggered Fock-space ED
    // side-by-side against the reduced effective spin-channel chain!
    let sb_mass_q = 1.4_f64;
    let sb_g_e_sq = 2.0_f64;
    let sb_g_h = 0.30_f64;

    let (unproj_vac_dim, _vm, unproj_vac_g_err, _vh, e0_unproj, _, _) =
        solve_unprojected_3link_staggered_ed(0, sb_g_e_sq, sb_mass_q, sb_g_h, true, &d_half, &d_one);
    let (_, _, _, _, e0_quenched, _, _) = solve_unprojected_3link_staggered_ed(
        0, sb_g_e_sq, sb_mass_q, sb_g_h, false, &d_half, &d_one,
    );
    let (_, e0_reduced, _, _) =
        solve_reduced_3link_string_breaking(0, sb_g_e_sq, sb_mass_q, sb_g_h, true);

    let mut sb_comparison_rows = Vec::new();
    for r_sep in 1..=3 {
        let (_, _, _, _, e_q, q_flux, _) = solve_unprojected_3link_staggered_ed(
            r_sep, sb_g_e_sq, sb_mass_q, sb_g_h, false, &d_half, &d_one,
        );
        let (u_dim, u_mult, u_gerr, _uherr, e_u, u_flux, u_nq) =
            solve_unprojected_3link_staggered_ed(
                r_sep, sb_g_e_sq, sb_mass_q, sb_g_h, true, &d_half, &d_one,
            );
        let (r_dim, e_r, r_flux, r_nq) =
            solve_reduced_3link_string_breaking(r_sep, sb_g_e_sq, sb_mass_q, sb_g_h, true);
        sb_comparison_rows.push(StringBreakingComparisonRow {
            separation_r: r_sep,
            quenched_v: e_q - e0_quenched,
            quenched_mid_flux: q_flux,
            unproj_gauss_dim: u_dim,
            unproj_max_site_mult: u_mult,
            unproj_gauss_err: u_gerr,
            unproj_v: e_u - e0_unproj,
            unproj_mid_flux: u_flux,
            unproj_matter_number: u_nq,
            unproj_string_broken: u_flux < 0.25 && u_nq > 1.5,
            reduced_dim: r_dim,
            reduced_v: e_r - e0_reduced,
            reduced_mid_flux: r_flux,
            reduced_matter_number: r_nq,
            reduced_string_broken: r_flux < 0.25 && r_nq > 1.5,
        });
    }

    let _ = (e0_1, d_half_d_one_u);
    Part2Report {
        group_2t_order: 24,
        d_three_half_distinct_order: d_32_order,
        d_half_d_one_unitarity_err: d_half_d_one_u,
        d_three_half_unitarity_err: d_32_u,
        d_three_half_homomorphism_err: d_32_hom,
        link_dim_30: LINK_DIM_30,
        link30_lr_comm_err: lr_comm_err,
        link30_w_covariance_err: w_cov_err,
        link30_w_pseudoreality_err: w_pseudo_err,
        sum_rule_30_j0,
        sum_rule_30_jhalf,
        sum_rule_30_j1_restored,
        sum_rule_30_j32_ceiling,
        sum_rule_14_j1_ceiling_control,
        local_edge_dim_480: dim480,
        local_hop_unitarity_err,
        local_hop_gauss_2t_max_err,
        local_dynamical_j32_population,
        broken_cg_asym_32_unitarity_violation,
        broken_cg_m0_w_covariance_violation,
        broken_cg_m0_gauss_2t_violation,
        single_tri_dim,
        single_tri_unitarity_err,
        single_tri_gauss_2t_err,
        single_tri_dynamical_j32_pop,
        hinge_dim,
        hinge_unitarity_err,
        hinge_gauss_2t_err,
        hinge_dynamical_j32_pop,
        hinge_comm_ub0_ub1_norm,
        hinge_comm_ub_ue_norm,
        single_plaquette_810000_dual_err,
        analytic_gb0_ratio_1_over_half,
        analytic_gb0_ratio_32_over_half,
        casimir_scaling_rows,
        sb_mass_q,
        sb_g_e_sq,
        sb_g_h,
        sb_unprojected_vacuum_dim: unproj_vac_dim,
        sb_unprojected_vacuum_gauss_err: unproj_vac_g_err,
        sb_comparison_rows,
    }
}

// =================================================================================================
// SECTION 4. DETERMINISTIC JSON SERIALIZER & CLI ENTRYPOINT
// =================================================================================================

fn serialize_report_json(mode: RunMode, param_disc: &str, p1: &Part1Report, p2: &Part2Report) -> String {
    let mut s = String::with_capacity(32_768);
    s.push_str("{\n");
    s.push_str(&format!(
        "  \"mode\": {},\n",
        json_escape(if mode == RunMode::Smoke { "smoke" } else { "full" })
    ));
    s.push_str(&format!(
        "  \"parameter_disclosure\": {},\n",
        json_escape(param_disc)
    ));

    // Part 1
    s.push_str("  \"part1_massive_causal_propagator\": {\n");
    s.push_str(&format!("    \"mass_m\": {},\n", json_f64(p1.mass_m)));
    s.push_str(&format!("    \"mandelstam_s\": {},\n", json_f64(p1.mandelstam_s)));
    s.push_str(&format!("    \"subtraction_s0\": {},\n", json_f64(p1.subtraction_s0)));
    s.push_str(&format!(
        "    \"renormalized_coupling_g_r\": {},\n",
        json_f64(p1.renormalized_coupling_g_r)
    ));
    s.push_str(&format!("    \"c_eps_lightcone\": {},\n", json_f64(p1.c_eps_lightcone)));
    s.push_str(&format!(
        "    \"lorentz_boost_eta_err\": {},\n",
        json_f64(p1.lorentz_boost_eta_err)
    ));
    s.push_str(&format!(
        "    \"continuum_analytic_b_ren_re\": {},\n",
        json_f64(p1.continuum_analytic_b_ren_re)
    ));
    s.push_str(&format!(
        "    \"continuum_analytic_b_ren_im\": {},\n",
        json_f64(p1.continuum_analytic_b_ren_im)
    ));
    s.push_str(&format!(
        "    \"bessel_k1_quadrature_max_err\": {},\n",
        json_f64(p1.bessel_k1_quadrature_max_err)
    ));
    s.push_str(&format!(
        "    \"bessel_timelike_continuation_max_err\": {},\n",
        json_f64(p1.bessel_timelike_continuation_max_err)
    ));
    s.push_str("    \"bessel_cross_checks\": [\n");
    for (i, r) in p1.bessel_cross_checks.iter().enumerate() {
        let comma = if i + 1 < p1.bessel_cross_checks.len() { "," } else { "" };
        s.push_str(&format!(
            "      {{\"label\": {}, \"z_re\": {}, \"z_im\": {}, \"series_re\": {}, \"series_im\": {}, \"quad_re\": {}, \"quad_im\": {}, \"abs_err\": {}}}{}\n",
            json_escape(&r.label),
            json_f64(r.z_re),
            json_f64(r.z_im),
            json_f64(r.series_re),
            json_f64(r.series_im),
            json_f64(r.quad_re),
            json_f64(r.quad_im),
            json_f64(r.abs_err),
            comma
        ));
    }
    s.push_str("    ],\n");
    s.push_str(&format!(
        "    \"free_control_t_ren_abs\": {},\n",
        json_f64(p1.free_control_t_ren_abs)
    ));
    s.push_str(&format!(
        "    \"free_control_s_minus_1_abs\": {},\n",
        json_f64(p1.free_control_s_minus_1_abs)
    ));
    s.push_str("    \"boost_invariance_n256\": [\n");
    for (i, b) in p1.boost_invariance_n256.iter().enumerate() {
        let comma = if i + 1 < p1.boost_invariance_n256.len() { "," } else { "" };
        s.push_str(&format!(
            "      {{\"boost_name\": {}, \"causal_pair_diff\": {}, \"link_count_diff\": {}, \"km_b_ren_drift\": {}, \"km_t_ren_drift\": {}, \"km_s_ren_drift\": {}, \"km_sigma_mat_drift\": {}, \"cont_full_b_ren_drift\": {}, \"cont_tl_b_ren_drift\": {}, \"optical_err_boosted\": {}, \"unitarity_err_boosted\": {}}}{}\n",
            json_escape(&b.boost_name),
            b.causal_pair_diff,
            b.link_count_diff,
            json_f64(b.km_b_ren_drift),
            json_f64(b.km_t_ren_drift),
            json_f64(b.km_s_ren_drift),
            json_f64(b.km_sigma_mat_drift),
            json_f64(b.cont_full_b_ren_drift),
            json_f64(b.cont_tl_b_ren_drift),
            json_f64(b.optical_err_boosted),
            json_f64(b.unitarity_err_boosted),
            comma
        ));
    }
    s.push_str("    ],\n");
    s.push_str("    \"density_comparison\": [\n");
    for (i, d) in p1.density_comparison.iter().enumerate() {
        let comma = if i + 1 < p1.density_comparison.len() { "," } else { "" };
        s.push_str(&format!(
            "      {{\n        \"n_events\": {},\n        \"ensembles\": {},\n        \"mean_km_vs_k0_rel_diff\": {},\n        \"km_mean_b_bare_re\": {},\n        \"km_mean_b_bare_s0_re\": {},\n        \"km_mean_b_ren_re\": {},\n        \"km_rms_b_ren_re\": {},\n        \"km_sem_b_ren_re\": {},\n        \"km_rel_rms_b_ren_re\": {},\n        \"km_mean_rho_eff_s\": {},\n        \"km_mean_t_ren_abs\": {},\n        \"km_mean_s_ren_minus_1\": {},\n        \"km_mean_sigma_mat\": {},\n        \"km_rel_rms_sigma_mat\": {},\n        \"km_max_optical_err_s\": {},\n        \"km_max_unitarity_err_s\": {},\n        \"km_max_mat_optical_err\": {},\n        \"km_max_mat_unitarity_err\": {},\n        \"km_min_wrong_sign_optical_err\": {},\n        \"km_min_wrong_sign_unitarity_err\": {},\n        \"km_min_a_bare_eig\": {},\n        \"km_max_solve_res\": {},\n        \"km_max_sj_im_w_err\": {},\n        \"k0_mean_b_bare_re\": {},\n        \"k0_mean_b_ren_re\": {},\n        \"k0_rel_rms_b_ren_re\": {},\n        \"k0_mean_rho_eff_s\": {},\n        \"k0_mean_t_ren_abs\": {},\n        \"k0_mean_s_ren_minus_1\": {},\n        \"k0_mean_sigma_mat\": {},\n        \"cont_full_mean_b_bare_re\": {},\n        \"cont_full_mean_b_ren_re\": {},\n        \"cont_full_rms_b_ren_re\": {},\n        \"cont_full_sem_b_ren_re\": {},\n        \"cont_full_rel_rms_b_ren_re\": {},\n        \"cont_full_mean_b_bare_im\": {},\n        \"cont_full_mean_t_ren_abs\": {},\n        \"cont_full_mean_s_ren_minus_1\": {},\n        \"cont_tl_mean_b_bare_re\": {},\n        \"cont_tl_mean_b_ren_re\": {},\n        \"cont_tl_rel_rms_b_ren_re\": {},\n        \"cont_tl_mean_b_bare_im\": {},\n        \"cont_sharp_full_mean_b_ren_re\": {},\n        \"cont_sharp_tl_mean_b_ren_re\": {}\n      }}{}\n",
            d.n_events,
            d.ensembles,
            json_f64(d.mean_km_vs_k0_rel_diff),
            json_f64(d.km_mean_b_bare_re),
            json_f64(d.km_mean_b_bare_s0_re),
            json_f64(d.km_mean_b_ren_re),
            json_f64(d.km_rms_b_ren_re),
            json_f64(d.km_sem_b_ren_re),
            json_f64(d.km_rel_rms_b_ren_re),
            json_f64(d.km_mean_rho_eff_s),
            json_f64(d.km_mean_t_ren_abs),
            json_f64(d.km_mean_s_ren_minus_1),
            json_f64(d.km_mean_sigma_mat),
            json_f64(d.km_rel_rms_sigma_mat),
            json_f64(d.km_max_optical_err_s),
            json_f64(d.km_max_unitarity_err_s),
            json_f64(d.km_max_mat_optical_err),
            json_f64(d.km_max_mat_unitarity_err),
            json_f64(d.km_min_wrong_sign_optical_err),
            json_f64(d.km_min_wrong_sign_unitarity_err),
            json_f64(d.km_min_a_bare_eig),
            json_f64(d.km_max_solve_res),
            json_f64(d.km_max_sj_im_w_err),
            json_f64(d.k0_mean_b_bare_re),
            json_f64(d.k0_mean_b_ren_re),
            json_f64(d.k0_rel_rms_b_ren_re),
            json_f64(d.k0_mean_rho_eff_s),
            json_f64(d.k0_mean_t_ren_abs),
            json_f64(d.k0_mean_s_ren_minus_1),
            json_f64(d.k0_mean_sigma_mat),
            json_f64(d.cont_full_mean_b_bare_re),
            json_f64(d.cont_full_mean_b_ren_re),
            json_f64(d.cont_full_rms_b_ren_re),
            json_f64(d.cont_full_sem_b_ren_re),
            json_f64(d.cont_full_rel_rms_b_ren_re),
            json_f64(d.cont_full_mean_b_bare_im),
            json_f64(d.cont_full_mean_t_ren_abs),
            json_f64(d.cont_full_mean_s_ren_minus_1),
            json_f64(d.cont_tl_mean_b_bare_re),
            json_f64(d.cont_tl_mean_b_ren_re),
            json_f64(d.cont_tl_rel_rms_b_ren_re),
            json_f64(d.cont_tl_mean_b_bare_im),
            json_f64(d.cont_sharp_full_mean_b_ren_re),
            json_f64(d.cont_sharp_tl_mean_b_ren_re),
            comma
        ));
    }
    s.push_str("    ],\n");
    s.push_str(&format!(
        "    \"km_b_ren_drift_fraction\": {},\n",
        json_f64(p1.km_b_ren_drift_fraction)
    ));
    s.push_str(&format!(
        "    \"km_b_ren_power_slope\": {},\n",
        json_f64(p1.km_b_ren_power_slope)
    ));
    s.push_str(&format!(
        "    \"km_s_ren_drift_fraction\": {},\n",
        json_f64(p1.km_s_ren_drift_fraction)
    ));
    s.push_str(&format!(
        "    \"km_sigma_mat_drift_fraction\": {},\n",
        json_f64(p1.km_sigma_mat_drift_fraction)
    ));
    s.push_str(&format!(
        "    \"k0_b_ren_drift_fraction\": {},\n",
        json_f64(p1.k0_b_ren_drift_fraction)
    ));
    s.push_str(&format!(
        "    \"k0_b_ren_power_slope\": {},\n",
        json_f64(p1.k0_b_ren_power_slope)
    ));
    s.push_str(&format!(
        "    \"cont_tl_b_ren_drift_fraction\": {},\n",
        json_f64(p1.cont_tl_b_ren_drift_fraction)
    ));
    s.push_str(&format!(
        "    \"cont_tl_b_ren_power_slope\": {},\n",
        json_f64(p1.cont_tl_b_ren_power_slope)
    ));
    s.push_str(&format!(
        "    \"cont_sharp_full_vs_tl_max_diff\": {},\n",
        json_f64(p1.cont_sharp_full_vs_tl_max_diff)
    ));
    s.push_str(&format!(
        "    \"cont_full_vs_tl_nmax_suppression_ratio\": {},\n",
        json_f64(p1.cont_full_vs_tl_nmax_suppression_ratio)
    ));
    s.push_str(&format!(
        "    \"km_rms_slope_b_ren\": {},\n",
        json_f64(p1.km_rms_slope_b_ren)
    ));
    let fc = &p1.fixed_clock_control;
    s.push_str(&format!(
        "    \"fixed_clock_control\": {{\"lattice_name\": {}, \"n_rest_sites\": {}, \"n_boosted_sites\": {}, \"b_ren_rest\": {}, \"b_ren_boosted\": {}, \"sigma_mat_rest\": {}, \"sigma_mat_boosted\": {}, \"relative_b_ren_shift\": {}, \"relative_sigma_shift\": {}}}\n",
        json_escape(&fc.lattice_name),
        fc.n_rest_sites,
        fc.n_boosted_sites,
        json_f64(fc.b_ren_rest),
        json_f64(fc.b_ren_boosted),
        json_f64(fc.sigma_mat_rest),
        json_f64(fc.sigma_mat_boosted),
        json_f64(fc.relative_b_ren_shift),
        json_f64(fc.relative_sigma_shift)
    ));
    s.push_str("  },\n");

    // Part 2
    s.push_str("  \"part2_higher_spin_2t_links\": {\n");
    s.push_str(&format!("    \"group_2t_order\": {},\n", p2.group_2t_order));
    s.push_str(&format!(
        "    \"d_three_half_distinct_order\": {},\n",
        p2.d_three_half_distinct_order
    ));
    s.push_str(&format!(
        "    \"d_half_d_one_unitarity_err\": {},\n",
        json_f64(p2.d_half_d_one_unitarity_err)
    ));
    s.push_str(&format!(
        "    \"d_three_half_unitarity_err\": {},\n",
        json_f64(p2.d_three_half_unitarity_err)
    ));
    s.push_str(&format!(
        "    \"d_three_half_homomorphism_err\": {},\n",
        json_f64(p2.d_three_half_homomorphism_err)
    ));
    s.push_str(&format!("    \"link_dim_30\": {},\n", p2.link_dim_30));
    s.push_str(&format!(
        "    \"link30_lr_comm_err\": {},\n",
        json_f64(p2.link30_lr_comm_err)
    ));
    s.push_str(&format!(
        "    \"link30_w_covariance_err\": {},\n",
        json_f64(p2.link30_w_covariance_err)
    ));
    s.push_str(&format!(
        "    \"link30_w_pseudoreality_err\": {},\n",
        json_f64(p2.link30_w_pseudoreality_err)
    ));
    s.push_str(&format!("    \"sum_rule_30_j0\": {},\n", json_f64(p2.sum_rule_30_j0)));
    s.push_str(&format!(
        "    \"sum_rule_30_jhalf\": {},\n",
        json_f64(p2.sum_rule_30_jhalf)
    ));
    s.push_str(&format!(
        "    \"sum_rule_30_j1_restored\": {},\n",
        json_f64(p2.sum_rule_30_j1_restored)
    ));
    s.push_str(&format!(
        "    \"sum_rule_30_j32_ceiling\": {},\n",
        json_f64(p2.sum_rule_30_j32_ceiling)
    ));
    s.push_str(&format!(
        "    \"sum_rule_14_j1_ceiling_control\": {},\n",
        json_f64(p2.sum_rule_14_j1_ceiling_control)
    ));
    s.push_str(&format!(
        "    \"local_edge_dim_480\": {},\n",
        p2.local_edge_dim_480
    ));
    s.push_str(&format!(
        "    \"local_hop_unitarity_err\": {},\n",
        json_f64(p2.local_hop_unitarity_err)
    ));
    s.push_str(&format!(
        "    \"local_hop_gauss_2t_max_err\": {},\n",
        json_f64(p2.local_hop_gauss_2t_max_err)
    ));
    s.push_str(&format!(
        "    \"local_dynamical_j32_population\": {},\n",
        json_f64(p2.local_dynamical_j32_population)
    ));
    s.push_str(&format!(
        "    \"broken_cg_asym_32_unitarity_violation\": {},\n",
        json_f64(p2.broken_cg_asym_32_unitarity_violation)
    ));
    s.push_str(&format!(
        "    \"broken_cg_m0_w_covariance_violation\": {},\n",
        json_f64(p2.broken_cg_m0_w_covariance_violation)
    ));
    s.push_str(&format!(
        "    \"broken_cg_m0_gauss_2t_violation\": {},\n",
        json_f64(p2.broken_cg_m0_gauss_2t_violation)
    ));
    s.push_str(&format!("    \"single_tri_dim\": {},\n", p2.single_tri_dim));
    s.push_str(&format!(
        "    \"single_tri_unitarity_err\": {},\n",
        json_f64(p2.single_tri_unitarity_err)
    ));
    s.push_str(&format!(
        "    \"single_tri_gauss_2t_err\": {},\n",
        json_f64(p2.single_tri_gauss_2t_err)
    ));
    s.push_str(&format!(
        "    \"single_tri_dynamical_j32_pop\": {},\n",
        json_f64(p2.single_tri_dynamical_j32_pop)
    ));
    s.push_str(&format!("    \"hinge_dim\": {},\n", p2.hinge_dim));
    s.push_str(&format!(
        "    \"hinge_unitarity_err\": {},\n",
        json_f64(p2.hinge_unitarity_err)
    ));
    s.push_str(&format!(
        "    \"hinge_gauss_2t_err\": {},\n",
        json_f64(p2.hinge_gauss_2t_err)
    ));
    s.push_str(&format!(
        "    \"hinge_dynamical_j32_pop\": {},\n",
        json_f64(p2.hinge_dynamical_j32_pop)
    ));
    s.push_str(&format!(
        "    \"hinge_comm_ub0_ub1_norm\": {},\n",
        json_f64(p2.hinge_comm_ub0_ub1_norm)
    ));
    s.push_str(&format!(
        "    \"hinge_comm_ub_ue_norm\": {},\n",
        json_f64(p2.hinge_comm_ub_ue_norm)
    ));
    s.push_str(&format!(
        "    \"single_plaquette_810000_dual_err\": {},\n",
        json_f64(p2.single_plaquette_810000_dual_err)
    ));
    s.push_str(&format!(
        "    \"analytic_gb0_ratio_1_over_half\": {},\n",
        json_f64(p2.analytic_gb0_ratio_1_over_half)
    ));
    s.push_str(&format!(
        "    \"analytic_gb0_ratio_32_over_half\": {},\n",
        json_f64(p2.analytic_gb0_ratio_32_over_half)
    ));
    s.push_str("    \"casimir_scaling_rows\": [\n");
    for (i, r) in p2.casimir_scaling_rows.iter().enumerate() {
        let comma = if i + 1 < p2.casimir_scaling_rows.len() { "," } else { "" };
        s.push_str(&format!(
            "      {{\"g_e_sq\": {}, \"g_b\": {}, \"v_half_r1\": {}, \"v_half_r2\": {}, \"v_half_r3\": {}, \"v_one_r1\": {}, \"v_one_r2\": {}, \"v_one_r3\": {}, \"v_three_half_r1\": {}, \"v_three_half_r2\": {}, \"v_three_half_r3\": {}, \"ratio_1_r1\": {}, \"err_1_r1_from_8_3\": {}, \"ratio_32_r1\": {}, \"err_32_r1_from_5\": {}, \"step_1_to_2_ratio_1\": {}, \"err_step_1_to_2_1_from_8_3\": {}, \"step_2_to_3_ratio_1\": {}, \"step_1_to_2_ratio_32\": {}, \"err_step_1_to_2_32_from_13_3\": {}, \"step_2_to_3_ratio_32\": {}, \"err_step_2_to_3_32_from_3\": {}}}{}\n",
            json_f64(r.g_e_sq),
            json_f64(r.g_b),
            json_f64(r.v_half_r1),
            json_f64(r.v_half_r2),
            json_f64(r.v_half_r3),
            json_f64(r.v_one_r1),
            json_f64(r.v_one_r2),
            json_f64(r.v_one_r3),
            json_f64(r.v_three_half_r1),
            json_f64(r.v_three_half_r2),
            json_f64(r.v_three_half_r3),
            json_f64(r.ratio_1_r1),
            json_f64(r.err_1_r1_from_8_3),
            json_f64(r.ratio_32_r1),
            json_f64(r.err_32_r1_from_5),
            json_f64(r.step_1_to_2_ratio_1),
            json_f64(r.err_step_1_to_2_1_from_8_3),
            json_f64(r.step_2_to_3_ratio_1),
            json_f64(r.step_1_to_2_ratio_32),
            json_f64(r.err_step_1_to_2_32_from_13_3),
            json_f64(r.step_2_to_3_ratio_32),
            json_f64(r.err_step_2_to_3_32_from_3),
            comma
        ));
    }
    s.push_str("    ],\n");
    s.push_str(&format!("    \"sb_mass_q\": {},\n", json_f64(p2.sb_mass_q)));
    s.push_str(&format!("    \"sb_g_e_sq\": {},\n", json_f64(p2.sb_g_e_sq)));
    s.push_str(&format!("    \"sb_g_h\": {},\n", json_f64(p2.sb_g_h)));
    s.push_str(&format!(
        "    \"sb_unprojected_vacuum_dim\": {},\n",
        p2.sb_unprojected_vacuum_dim
    ));
    s.push_str(&format!(
        "    \"sb_unprojected_vacuum_gauss_err\": {},\n",
        json_f64(p2.sb_unprojected_vacuum_gauss_err)
    ));
    s.push_str("    \"sb_comparison_rows\": [\n");
    for (i, r) in p2.sb_comparison_rows.iter().enumerate() {
        let comma = if i + 1 < p2.sb_comparison_rows.len() { "," } else { "" };
        s.push_str(&format!(
            "      {{\"separation_r\": {}, \"quenched_v\": {}, \"quenched_mid_flux\": {}, \"unproj_gauss_dim\": {}, \"unproj_max_site_mult\": {}, \"unproj_gauss_err\": {}, \"unproj_v\": {}, \"unproj_mid_flux\": {}, \"unproj_matter_number\": {}, \"unproj_string_broken\": {}, \"reduced_dim\": {}, \"reduced_v\": {}, \"reduced_mid_flux\": {}, \"reduced_matter_number\": {}, \"reduced_string_broken\": {}}}{}\n",
            r.separation_r,
            json_f64(r.quenched_v),
            json_f64(r.quenched_mid_flux),
            r.unproj_gauss_dim,
            r.unproj_max_site_mult,
            json_f64(r.unproj_gauss_err),
            json_f64(r.unproj_v),
            json_f64(r.unproj_mid_flux),
            json_f64(r.unproj_matter_number),
            r.unproj_string_broken,
            r.reduced_dim,
            json_f64(r.reduced_v),
            json_f64(r.reduced_mid_flux),
            json_f64(r.reduced_matter_number),
            r.reduced_string_broken,
            comma
        ));
    }
    s.push_str("    ]\n");
    s.push_str("  }\n");
    s.push_str("}\n");
    s
}

fn main() {
    let args: Vec<String> = env::args().collect();
    let mut mode = RunMode::Full;
    let mut out_path: Option<PathBuf> = None;
    let mut print_json = false;
    let mut i = 1;
    while i < args.len() {
        match args[i].as_str() {
            "--mode" => {
                i += 1;
                assert!(i < args.len(), "missing value after --mode");
                mode = match args[i].as_str() {
                    "smoke" => RunMode::Smoke,
                    "full" => RunMode::Full,
                    other => panic!("unsupported --mode value: {}", other),
                };
            }
            "--out" | "--output" => {
                i += 1;
                assert!(i < args.len(), "missing value after --out");
                out_path = Some(PathBuf::from(&args[i]));
            }
            "--json" => {
                print_json = true;
            }
            other => panic!("unknown argument: {}", other),
        }
        i += 1;
    }

    let param_disc = if mode == RunMode::Smoke {
        "Part 1: k_continuous = 5 (m=1.5, s=12.0, s_0=0.0, g_R=40.0, c_eps=0.35), k_discrete = 2 (4D Alexandrov diamond V_4=pi/24, N in {128,256}, m=4 realizations/N). Part 2: k_continuous = 6 (g_h=0.65 edge, g_B=0.45 tri / 0.35 hinge / 0.25 Casimir, g_E=0.70 hinge / g_E^2 in {2,8}, M_q=1.4, g_h_sb=0.30), k_discrete = 4 (|2T|=24, dim_link=30 for j<=3/2 SU(2) Peter-Weyl vs 14 for j<=1, 1..2-plaquette SU(2) ladders, 3-link/4-site staggered half-filling N_F=4 chain)."
    } else {
        "Part 1: k_continuous = 5 (m=1.5, s=12.0, s_0=0.0, g_R=40.0, c_eps=0.35), k_discrete = 2 (4D Alexandrov diamond V_4=pi/24, N in {128,256,512,1024}, m=8 realizations/N). Part 2: k_continuous = 6 (g_h=0.65 edge, g_B=0.45 tri / 0.35 hinge / 0.25 Casimir, g_E=0.70 hinge / g_E^2 in {1,2,4,8}, M_q=1.4, g_h_sb=0.30), k_discrete = 4 (|2T|=24, dim_link=30 for j<=3/2 SU(2) Peter-Weyl vs 14 for j<=1, 1..3-plaquette SU(2) ladders, 3-link/4-site staggered half-filling N_F=4 chain)."
    };

    let p1 = run_part1(mode);
    let p2 = run_part2(mode);
    let json = serialize_report_json(mode, param_disc, &p1, &p2);

    if let Some(path) = out_path {
        fs::write(&path, &json).expect("failed to write JSON output");
    }
    if print_json {
        print!("{}", json);
    } else {
        println!(
            "MASSIVE 4D JOHNSTON PROPAGATOR & j<=3/2 2T QUANTUM LINKS [mode={}]",
            if mode == RunMode::Smoke { "smoke" } else { "full" }
        );
        println!(
            "  Part 1: K_1 quad err={:.3e}, timelike cont err={:.3e}, eta_err={:.3e}",
            p1.bessel_k1_quadrature_max_err,
            p1.bessel_timelike_continuation_max_err,
            p1.lorentz_boost_eta_err
        );
        for d in &p1.density_comparison {
            println!(
                "  N={:4} (m={}): K_m B_ren={:+.5} (SD {:.1}%, SEM {:.5}), K_0={:+.5}, 2-sided collar={:+.5} (SEM {:.5}), 1-sided chop={:+.5}, opt={:.2e}",
                d.n_events,
                d.ensembles,
                d.km_mean_b_ren_re,
                100.0 * d.km_rel_rms_b_ren_re,
                d.km_sem_b_ren_re,
                d.k0_mean_b_ren_re,
                d.cont_full_mean_b_ren_re,
                d.cont_full_sem_b_ren_re,
                d.cont_tl_mean_b_ren_re,
                d.km_max_optical_err_s
            );
        }
        println!(
            "  Drifts: K_m={:.1}% (slope {:+.3}), K_0={:.1}% (slope {:+.3}), 1-sided chop={:.1}% (slope {:+.3}), sharp_full_vs_tl={:.2e}, 2-sided/1-sided@Nmax={:.4}",
            100.0 * p1.km_b_ren_drift_fraction,
            p1.km_b_ren_power_slope,
            100.0 * p1.k0_b_ren_drift_fraction,
            p1.k0_b_ren_power_slope,
            100.0 * p1.cont_tl_b_ren_drift_fraction,
            p1.cont_tl_b_ren_power_slope,
            p1.cont_sharp_full_vs_tl_max_diff,
            p1.cont_full_vs_tl_nmax_suppression_ratio
        );
        println!(
            "  Part 2: dim=30, W_cov={:.2e}, sum_rule=(j0:{:.4}, j1/2:{:.4}, j1:{:.4}, j3/2:{:.4} vs j<=1 j1:{:.4})",
            p2.link30_w_covariance_err,
            p2.sum_rule_30_j0,
            p2.sum_rule_30_jhalf,
            p2.sum_rule_30_j1_restored,
            p2.sum_rule_30_j32_ceiling,
            p2.sum_rule_14_j1_ceiling_control
        );
        println!(
            "  Edge(480): unit={:.2e}, 2T={:.2e}, dyn_j32={:.4} | Tri(27k): j32={:.5} | Hinge(24.3M): unit={:.2e}, 2T={:.2e}, j32={:.5}",
            p2.local_hop_unitarity_err,
            p2.local_hop_gauss_2t_max_err,
            p2.local_dynamical_j32_population,
            p2.single_tri_dynamical_j32_pop,
            p2.hinge_unitarity_err,
            p2.hinge_gauss_2t_err,
            p2.hinge_dynamical_j32_pop
        );
        for r in &p2.casimir_scaling_rows {
            println!(
                "  Casimir g_E^2={:.1}: R=1 (1/1/2={:.6} err {:.2e}, 3/2/1/2={:.6} err {:.2e}) | step1->2 (1:{:.6}, 3/2:{:.6} err_13/3 {:.2e}) | step2->3 (1:{:.6}, 3/2:{:.6} err_3 {:.2e})",
                r.g_e_sq,
                r.ratio_1_r1,
                r.err_1_r1_from_8_3,
                r.ratio_32_r1,
                r.err_32_r1_from_5,
                r.step_1_to_2_ratio_1,
                r.step_1_to_2_ratio_32,
                r.err_step_1_to_2_32_from_13_3,
                r.step_2_to_3_ratio_1,
                r.step_2_to_3_ratio_32,
                r.err_step_2_to_3_32_from_3
            );
        }
        for r in &p2.sb_comparison_rows {
            println!(
                "  SB R={}: quenched V={:.4} | unproj(dim={},mult={}) V={:.4} flux={:.4} <Nq>={:.3} [{}] | reduced(dim={}) V={:.4} flux={:.4} <Nq>={:.3} [{}]",
                r.separation_r,
                r.quenched_v,
                r.unproj_gauss_dim,
                r.unproj_max_site_mult,
                r.unproj_v,
                r.unproj_mid_flux,
                r.unproj_matter_number,
                if r.unproj_string_broken { "BROKEN" } else { "STRING" },
                r.reduced_dim,
                r.reduced_v,
                r.reduced_mid_flux,
                r.reduced_matter_number,
                if r.reduced_string_broken { "BROKEN" } else { "STRING" }
            );
        }
    }
}

// =================================================================================================
// SECTION 5. REAL PHYSICS-INVARIANT UNIT TESTS (>= 10 TESTS)
// =================================================================================================

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_01_bessel_k1_quadrature_and_timelike_hankel_continuation() {
        for &z in &[
            c64(0.3, 0.0),
            c64(1.75, 0.0),
            c64(5.2, 0.0),
            c64(8.0, 0.0),
            c64(12.0, 0.0),
            c64(0.5, 0.9),
            c64(0.2, 1.8),
        ] {
            let s = bessel_k1_complex(z);
            let q = bessel_k1_quadrature(z);
            assert!(
                (s - q).norm() < 1e-12,
                "K_1({:?}) series vs quad err = {:.3e}",
                z,
                (s - q).norm()
            );
        }
        for &x in &[0.35_f64, 1.2, 2.8, 5.0] {
            let k1_ix = bessel_k1_complex(c64(0.0, x));
            let (j1, y1) = bessel_j1_y1_real(x);
            let target = c64(-0.5 * PI * j1, 0.5 * PI * y1);
            assert!(
                (k1_ix - target).norm() < 1e-13,
                "K_1(i*{}) vs -(pi/2)H_1^(2) err = {:.3e}",
                x,
                (k1_ix - target).norm()
            );
        }
    }

    #[test]
    fn test_02_skew_householder_sorkin_johnston_identity_and_psd() {
        let pts = sprinkle_4d_diamond(64, 0x1111_2222);
        let (_, l_mat, _, _) = build_causal_and_link_matrices_4d(&pts);
        let rho = 64.0 / (PI / 24.0);
        let a4 = (rho / 6.0).sqrt() / (2.0 * PI);
        let b4 = (1.5 * 1.5) * a4 / rho;
        let (k_m, res) = solve_johnston_retarded(64, &l_mat, a4, b4);
        assert!(res < 1e-13, "Johnston solve residual {:.3e}", res);
        let mut delta = vec![0.0_f64; 64 * 64];
        for i in 0..64 {
            for j in 0..64 {
                delta[i * 64 + j] = k_m[i * 64 + j] - k_m[j * 64 + i];
            }
        }
        let (a1, im_err) = sorkin_johnston_positive_part(64, &delta);
        assert!(im_err < 1e-12, "2 Im(W) - Delta err {:.3e}", im_err);
        let mut a_bare = vec![0.0_f64; 64 * 64];
        for idx in 0..(64 * 64) {
            a_bare[idx] = (a1[idx] * a1[idx] - 0.25 * delta[idx] * delta[idx]) / rho;
        }
        let (evals, _) = real_sym_eig(64, &a_bare);
        let min_eig = evals.into_iter().fold(f64::INFINITY, f64::min);
        assert!(min_eig >= -1e-12, "A_bare PSD violated: {:.3e}", min_eig);
    }

    #[test]
    fn test_03_exact_so31_boost_invariance_of_km_and_k1_h1() {
        let pts = sprinkle_4d_diamond(48, 0x2222_3333);
        let (boosts, eta_err) = build_exact_lorentz_boosts();
        assert!(eta_err < 1e-14);
        let p_ext = [12.0_f64.sqrt(), 0.0, 0.0, 0.0];
        let p_sub = [0.0; 4];
        let base = eval_4d_diamond_side_by_side(&pts, 1.5, 40.0, p_ext, p_sub, true);
        for &(name, lam) in &boosts {
            let pts_b = boost_4d_points(&pts, &lam);
            let sb = eval_4d_diamond_side_by_side(
                &pts_b,
                1.5,
                40.0,
                apply_lorentz_vec(&lam, p_ext),
                apply_lorentz_vec(&lam, p_sub),
                true,
            );
            assert_eq!(sb.causal_pairs, base.causal_pairs, "boost {} C diff", name);
            assert_eq!(sb.link_count, base.link_count, "boost {} L diff", name);
            assert!(
                (sb.sj_massive.b_ren_re - base.sj_massive.b_ren_re).abs() < 1e-13,
                "boost {} K_m B_ren drift",
                name
            );
            assert!(
                (sb.cont_full_b_ren_re - base.cont_full_b_ren_re).abs() < 1e-13,
                "boost {} K_1+H_1 B_ren drift",
                name
            );
            assert!(
                (sb.sj_massive.sigma_mat_bphz_ren - base.sj_massive.sigma_mat_bphz_ren).abs()
                    < 1e-11,
                "boost {} sigma_mat drift",
                name
            );
        }
    }

    #[test]
    fn test_04_optical_theorem_vs_wrong_sign_ieps_control() {
        let (t, s, opt, unit) = eval_single_channel_scattering(40.0, -0.0005, 0.008, false);
        assert!(opt < 1e-14 && unit < 1e-14);
        assert!(t.norm() > 10.0 && (s - c64(1.0, 0.0)).norm() > 0.1);
        let (_, _, bad_opt, bad_unit) = eval_single_channel_scattering(40.0, -0.0005, 0.008, true);
        assert!(bad_opt > 5.0 && bad_unit > 0.1);
    }

    #[test]
    fn test_05_d_three_half_2t_unitarity_homomorphism_and_spinor_phase() {
        let (d_half, _d_one, d_32, u23, u4, hom4, _, order) = build_2t_reps_up_to_3_2();
        assert_eq!(d_half.len(), 24);
        assert_eq!(order, 24);
        assert!(u23 < 1e-14 && u4 < 1e-14 && hom4 < 1e-14);
        // -I_2 is element index 1 -> D^(3/2)(-I_2) = -I_4 (spinor 2pi phase -1)
        for i in 0..4 {
            assert!((d_32[1][i][i] - c64(-1.0, 0.0)).norm() < 1e-14);
        }
    }

    #[test]
    fn test_06_link30_peter_weyl_covariance_and_j1_sum_rule_restoration() {
        let (d_half, d_one, d_32, _, _, _, _, _) = build_2t_reps_up_to_3_2();
        let mut sum30 = vec![c64(0.0, 0.0); LINK_DIM_30 * LINK_DIM_30];
        let mut w30 = [[Vec::new(), Vec::new()], [Vec::new(), Vec::new()]];
        for a in 0..2 {
            for b in 0..2 {
                w30[a][b] = link30_w_op(a, b, 1.0, 1.0);
                let wd = dense_dag_c64(LINK_DIM_30, &w30[a][b]);
                let p = dense_mul_c64(LINK_DIM_30, &wd, &w30[a][b]);
                for idx in 0..(LINK_DIM_30 * LINK_DIM_30) {
                    sum30[idx] += p[idx];
                }
            }
        }
        // j=0, j=1/2, AND j=1 all equal 2.0; j=3/2 ceiling drops to 0.75
        assert!((sum30[0].re - 2.0).abs() < 1e-14);
        for i in 1..5 {
            assert!((sum30[i * LINK_DIM_30 + i].re - 2.0).abs() < 1e-14);
        }
        for i in 5..14 {
            assert!((sum30[i * LINK_DIM_30 + i].re - 2.0).abs() < 1e-14);
        }
        for i in 14..30 {
            assert!((sum30[i * LINK_DIM_30 + i].re - 0.75).abs() < 1e-14);
        }
        // Covariance under tetrahedral H (index 8)
        let lh = link30_left_mat(&d_half[8], &d_one[8], &d_32[8]);
        let lhd = dense_dag_c64(LINK_DIM_30, &lh);
        let lhs = dense_mul_c64(LINK_DIM_30, &dense_mul_c64(LINK_DIM_30, &lh, &w30[0][0]), &lhd);
        let mut rhs = vec![c64(0.0, 0.0); LINK_DIM_30 * LINK_DIM_30];
        for ap in 0..2 {
            let fac = d_half[8][ap][0];
            for idx in 0..(LINK_DIM_30 * LINK_DIM_30) {
                rhs[idx] += w30[ap][0][idx] * fac;
            }
        }
        let err: f64 = lhs
            .iter()
            .zip(rhs.iter())
            .map(|(x, y)| (*x - *y).norm_sqr())
            .sum::<f64>()
            .sqrt();
        assert!(err < 1e-14, "W30 H-covariance err {:.3e}", err);
    }

    #[test]
    fn test_07_edge480_unitarity_dynamical_j32_and_broken_cg_controls() {
        let m = build_local_edge_hop_480(1.0, 1.0);
        let u = general_expi_c64(480, &m, 0.65);
        assert!(dense_unitarity_err_c64(480, &u) < 1e-12);
        let init_col = 1 * LINK_DIM_30 + 5;
        let pop_j32: f64 = (0..480)
            .filter(|r| r % LINK_DIM_30 >= 14)
            .map(|r| u[r * 480 + init_col].norm_sqr())
            .sum();
        assert!(pop_j32 > 0.05, "expected dynamical j=3/2 pop > 0.05, got {}", pop_j32);

        let m_bad = build_local_edge_hop_480(1.25, 1.0);
        let u_bad = general_expi_c64(480, &m_bad, 0.65);
        assert!(dense_unitarity_err_c64(480, &u_bad) > 0.5);
    }

    #[test]
    fn test_08_unprojected_810000_plaquette_matches_wigner6j_and_casimir_ratios() {
        let (b0, e0, hb0) = build_ladder_spin_network_j32(1, 0);
        assert_eq!(b0.len(), 4);
        let dual_err = verify_unprojected_810000_single_plaquette(&hb0);
        assert!(dual_err < 1e-13, "810,000-dim dual err {:.3e}", dual_err);
        let (_, e1, hb1) = build_ladder_spin_network_j32(1, 1);
        let (_, e2, hb2) = build_ladder_spin_network_j32(1, 2);
        let (_, e3, hb3) = build_ladder_spin_network_j32(1, 3);
        let v0 = lowest_eig_real_sym(b0.len(), &e0, &hb0, 2.0, 0.0);
        let v1 = lowest_eig_real_sym(e1.len(), &e1, &hb1, 2.0, 0.0) - v0;
        let v2 = lowest_eig_real_sym(e2.len(), &e2, &hb2, 2.0, 0.0) - v0;
        let v3 = lowest_eig_real_sym(e3.len(), &e3, &hb3, 2.0, 0.0) - v0;
        assert!((v2 / v1 - 8.0 / 3.0).abs() < 1e-13);
        assert!((v3 / v1 - 5.0).abs() < 1e-13);
    }

    #[test]
    fn test_09_sparse_27k_tri_and_24m_hinge_unitarity_and_j32_population() {
        let (d_half, d_one, d_32, _, _, _, _, _) = build_2t_reps_up_to_3_2();
        let (tdim, tu, tg, tj32, hdim, hu, hg, hj32, c01, cbe) =
            run_sparse_30dim_plaquette_and_hinge(&d_half, &d_one, &d_32);
        assert_eq!(tdim, 27_000);
        assert_eq!(hdim, 24_300_000);
        assert!(tu < 1e-13 && tg < 1e-13 && tj32 > 1e-4);
        assert!(hu < 1e-13 && hg < 1e-13 && hj32 > 1e-5);
        assert!(c01 > 1e-2 && cbe > 1e-2);
    }

    #[test]
    fn test_10_unprojected_3link_staggered_ed_preserves_mult2_and_breaks_at_r3() {
        let (d_half, d_one, _, _, _, _, _, _) = build_2t_reps_up_to_3_2();
        let (vdim, _, vg, vh, e0, _, _) =
            solve_unprojected_3link_staggered_ed(0, 2.0, 1.4, 0.30, true, &d_half, &d_one);
        let (r1dim, r1m, r1g, _, e1, f1, n1) =
            solve_unprojected_3link_staggered_ed(1, 2.0, 1.4, 0.30, true, &d_half, &d_one);
        let (r2dim, r2m, r2g, _, _e2, _f2, _n2) =
            solve_unprojected_3link_staggered_ed(2, 2.0, 1.4, 0.30, true, &d_half, &d_one);
        let (r3dim, r3m, r3g, _, e3, f3, n3) =
            solve_unprojected_3link_staggered_ed(3, 2.0, 1.4, 0.30, true, &d_half, &d_one);
        assert!(vdim > 10 && r1dim > 30 && r2dim > 30 && r3dim > 30);
        assert!(
            r1m >= 2 && r2m >= 2 && r3m == 1,
            "interior 4-valent vertices (R=1,2) must have mult >= 2, boundary R=3 has mult=1; got ({}, {}, {})",
            r1m,
            r2m,
            r3m
        );
        assert!(vg < 1e-13 && vh < 1e-13 && r1g < 1e-13 && r2g < 1e-13 && r3g < 1e-13);
        assert!(f1 > 0.5 && n1 < 0.5, "R=1 must be confining");
        assert!(f3 < 0.1 && n3 > 1.8 && (e3 - e0) < 3.0, "R=3 must break string");
        assert!((e1 - e0) > 1.0 && (e1 - e0) < 1.6);
    }
}
