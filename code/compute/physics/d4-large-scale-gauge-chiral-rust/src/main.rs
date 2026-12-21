#![forbid(unsafe_code)]
#![deny(warnings)]
// =================================================================================================
// LARGE-SCALE NATIVE 4D D_4 SIMPLE-QUOTIENT GAUGE (N = 128, 256, 648), SIMPLE-D_4 GAUGED Spin(7)
// SMG (N = 128, 256), AND NATIVE 4D D_4 MASSLESS GINSPARG-WILSON NEUBERGER OVERLAP FERMIONS
// =================================================================================================
//
// Strictly deterministic, pure safe Rust:
//   - Zero ambient RNG, zero wall-clock seeds, zero silent clamp sentinels.
//   - Pinned 64-bit SplitMix64 seeding per-task 32-bit xoshiro128** (MC loops) and SplitMix64
//     (topology & overlap ensembles), with rayon parallelization collected in deterministic index
//     order so stdout is 100% bit-identical across repeated runs.
//   - Explicit (k_continuous = 0, k_discrete = 0) disclosure, paired negative controls, and
//     dual-method numerical cross-checks (Bessel free-leaf, analytical beta_gauge=0 single-link,
//     Parlett-Reid/LU/QR determinant checks, native D_4 vs Z^4 head-to-head overlap comparison).
//
// CLI:
//   d4-large-scale-gauge-chiral-rust [--json] [--output <path>]
// =================================================================================================

use clap::Parser;
use faer::{Mat, Side};
use num_complex::Complex64;
use rayon::prelude::*;
use serde::Serialize;
use std::collections::{BTreeMap, BTreeSet};
use std::f64::consts::PI;
use std::fs;
use std::path::PathBuf;
use std::time::Instant;

type C64 = Complex64;

#[derive(Parser, Debug)]
#[command(name = "d4-large-scale-gauge-chiral-rust")]
struct CliArgs {
    /// Print complete deterministic JSON payload to stdout instead of human-readable tables
    #[arg(long)]
    json: bool,
    /// Optional path to write deterministic JSON output
    #[arg(long)]
    output: Option<PathBuf>,
}

// =================================================================================================
// SECTION 0. DETERMINISTIC PRNGS, QUATERNIONS, BESSEL, GAUSS-LEGENDRE & LINEAR ALGEBRA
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
    fn next_open_unit(&mut self) -> f64 {
        (((self.next_u64() >> 11) as f64) + 0.5) * (1.0 / 9_007_199_254_740_992.0)
    }

    #[inline]
    fn next_standard_normal(&mut self) -> f64 {
        let u1 = self.next_open_unit();
        let u2 = self.next_open_unit();
        (-2.0 * u1.ln()).sqrt() * (2.0 * PI * u2).cos()
    }
}

#[derive(Clone, Debug)]
struct Xoshiro128StarStar {
    s0: u32,
    s1: u32,
    s2: u32,
    s3: u32,
    spare_normal: Option<f64>,
}

impl Xoshiro128StarStar {
    fn new(seed: u64) -> Self {
        let mut seeder = SplitMix64::new(seed);
        let w0 = seeder.next_u64();
        let w1 = seeder.next_u64();
        let mut s0 = (w0 & 0xffff_ffff) as u32;
        let s1 = (w0 >> 32) as u32;
        let s2 = (w1 & 0xffff_ffff) as u32;
        let s3 = (w1 >> 32) as u32;
        if (s0 | s1 | s2 | s3) == 0 {
            s0 = 0x9e37_79b9;
        }
        Self {
            s0,
            s1,
            s2,
            s3,
            spare_normal: None,
        }
    }

    #[inline]
    fn next_u32(&mut self) -> u32 {
        let result = self.s1.wrapping_mul(5).rotate_left(7).wrapping_mul(9);
        let t = self.s1 << 9;
        self.s2 ^= self.s0;
        self.s3 ^= self.s1;
        self.s1 ^= self.s2;
        self.s0 ^= self.s3;
        self.s2 ^= t;
        self.s3 = self.s3.rotate_left(11);
        result
    }

    #[inline]
    fn next_open_unit(&mut self) -> f64 {
        ((self.next_u32() as f64) + 0.5) * (1.0 / 4_294_967_296.0)
    }

    #[inline]
    fn next_standard_normal(&mut self) -> f64 {
        if let Some(val) = self.spare_normal.take() {
            return val;
        }
        let u1 = self.next_open_unit();
        let u2 = self.next_open_unit();
        let radius = (-2.0 * u1.ln()).sqrt();
        let angle = 2.0 * PI * u2;
        self.spare_normal = Some(radius * angle.sin());
        radius * angle.cos()
    }
}

#[derive(Clone, Copy, Debug)]
struct Quat {
    a0: f64,
    a1: f64,
    a2: f64,
    a3: f64,
}

impl Quat {
    const ID: Self = Self {
        a0: 1.0,
        a1: 0.0,
        a2: 0.0,
        a3: 0.0,
    };

    #[inline]
    fn new(a0: f64, a1: f64, a2: f64, a3: f64) -> Self {
        Self { a0, a1, a2, a3 }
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

    #[inline]
    fn neg(self) -> Self {
        Self {
            a0: -self.a0,
            a1: -self.a1,
            a2: -self.a2,
            a3: -self.a3,
        }
    }

    #[inline]
    fn norm(self) -> f64 {
        (self.a0 * self.a0 + self.a1 * self.a1 + self.a2 * self.a2 + self.a3 * self.a3).sqrt()
    }

    #[inline]
    fn normalize(self) -> Self {
        let n = self.norm();
        assert!(n > 0.0 && n.is_finite(), "Zero or non-finite quaternion norm");
        let inv = 1.0 / n;
        Self {
            a0: self.a0 * inv,
            a1: self.a1 * inv,
            a2: self.a2 * inv,
            a3: self.a3 * inv,
        }
    }

    #[inline]
    fn dot(self, b: Self) -> f64 {
        self.a0 * b.a0 + self.a1 * b.a1 + self.a2 * b.a2 + self.a3 * b.a3
    }

    #[inline]
    fn mul(self, b: Self) -> Self {
        // Matches TypeScript quaternionMultiply(a, b) exact sign convention:
        // (a0 + i a1 + j a2 + k a3)(b0 + i b1 + j b2 + k b3) with i*j = -k convention used in
        // existing Vibe SU(2) quaternion labs:
        //   r0 = a0 b0 - a1 b1 - a2 b2 - a3 b3
        //   r1 = a0 b1 + a1 b0 - a2 b3 + a3 b2
        //   r2 = a0 b2 + a2 b0 - a3 b1 + a1 b3
        //   r3 = a0 b3 + a3 b0 - a1 b2 + a2 b1
        Self {
            a0: self.a0 * b.a0 - self.a1 * b.a1 - self.a2 * b.a2 - self.a3 * b.a3,
            a1: self.a0 * b.a1 + self.a1 * b.a0 - self.a2 * b.a3 + self.a3 * b.a2,
            a2: self.a0 * b.a2 + self.a2 * b.a0 - self.a3 * b.a1 + self.a1 * b.a3,
            a3: self.a0 * b.a3 + self.a3 * b.a0 - self.a1 * b.a2 + self.a2 * b.a1,
        }
    }

    #[inline]
    fn add_scaled(self, b: Self, s: f64) -> Self {
        Self {
            a0: self.a0 + s * b.a0,
            a1: self.a1 + s * b.a1,
            a2: self.a2 + s * b.a2,
            a3: self.a3 + s * b.a3,
        }
    }

    #[inline]
    fn to_su2_matrix(self) -> [[C64; 2]; 2] {
        [
            [C64::new(self.a0, self.a3), C64::new(self.a2, self.a1)],
            [C64::new(-self.a2, self.a1), C64::new(self.a0, -self.a3)],
        ]
    }
}

#[inline]
fn sample_haar_su2_xoshiro(rng: &mut Xoshiro128StarStar) -> Quat {
    Quat::new(
        rng.next_standard_normal(),
        rng.next_standard_normal(),
        rng.next_standard_normal(),
        rng.next_standard_normal(),
    )
    .normalize()
}

#[inline]
fn sample_haar_su2_splitmix(rng: &mut SplitMix64) -> Quat {
    Quat::new(
        rng.next_standard_normal(),
        rng.next_standard_normal(),
        rng.next_standard_normal(),
        rng.next_standard_normal(),
    )
    .normalize()
}

/// Exact Creutz / Kennedy-Pendleton SU(2) heat-bath sampler for component a0 with density
/// proportional to sqrt(1 - a0^2) exp(alpha * a0).
#[inline]
fn sample_su2_a0_xoshiro(alpha: f64, rng: &mut Xoshiro128StarStar) -> f64 {
    if alpha < 1e-12 {
        loop {
            let cand = 2.0 * rng.next_open_unit() - 1.0;
            let r = (1.0 - cand * cand).sqrt();
            if rng.next_open_unit() <= r {
                return cand;
            }
        }
    }
    if alpha < 1.5 {
        let lower = (-2.0 * alpha).exp();
        loop {
            let u = lower + (1.0 - lower) * rng.next_open_unit();
            let cand = 1.0 + u.ln() / alpha;
            if (-1.0..=1.0).contains(&cand) {
                let r = (1.0 - cand * cand).sqrt();
                if rng.next_open_unit() <= r {
                    return cand;
                }
            }
        }
    }
    loop {
        let u1 = rng.next_open_unit();
        let u2 = rng.next_open_unit();
        let u3 = rng.next_open_unit();
        let c = (2.0 * PI * u2).cos();
        let lambda_sq = -(u1.ln() + c * c * u3.ln()) / (2.0 * alpha);
        if lambda_sq > 1.0 {
            continue;
        }
        let acc = rng.next_open_unit();
        if acc * acc <= 1.0 - lambda_sq {
            return 1.0 - 2.0 * lambda_sq;
        }
    }
}

#[inline]
fn sample_su2_from_staple(staple: Quat, rng: &mut Xoshiro128StarStar) -> Quat {
    let s_norm = staple.norm();
    if s_norm < 1e-13 {
        return sample_haar_su2_xoshiro(rng);
    }
    let c0 = sample_su2_a0_xoshiro(s_norm, rng);
    let sin_theta = (1.0 - c0 * c0).max(0.0).sqrt();
    let cos_phi = 2.0 * rng.next_open_unit() - 1.0;
    let sin_phi = (1.0 - cos_phi * cos_phi).max(0.0).sqrt();
    let az = 2.0 * PI * rng.next_open_unit();
    let a = Quat::new(
        c0,
        sin_theta * sin_phi * az.cos(),
        sin_theta * sin_phi * az.sin(),
        sin_theta * cos_phi,
    );
    let inv_s = 1.0 / s_norm;
    let s_hat_conj = Quat::new(
        staple.a0 * inv_s,
        -staple.a1 * inv_s,
        -staple.a2 * inv_s,
        -staple.a3 * inv_s,
    );
    a.mul(s_hat_conj).normalize()
}

#[inline]
fn reflect_su2_across_staple(u: Quat, staple: Quat) -> Quat {
    let s_norm = staple.norm();
    if s_norm < 1e-13 {
        return u;
    }
    let inv_s = 1.0 / s_norm;
    let v = Quat::new(
        staple.a0 * inv_s,
        -staple.a1 * inv_s,
        -staple.a2 * inv_s,
        -staple.a3 * inv_s,
    );
    let dot = u.dot(v);
    Quat::new(
        2.0 * dot * v.a0 - u.a0,
        2.0 * dot * v.a1 - u.a1,
        2.0 * dot * v.a2 - u.a2,
        2.0 * dot * v.a3 - u.a3,
    )
    .normalize()
}

/// Scaled modified Bessel function `e^{-x} I_n(x)` for integer `n >= 0`, `x >= 0`, via exact
/// Gauss-Legendre integration on `[0, pi]` for moderate `x` and power series for small `x`.
fn scaled_bessel_i(n: i32, x: f64) -> f64 {
    assert!(n >= 0 && x >= 0.0 && x.is_finite());
    let (nodes, weights) = gauss_legendre_rule(64);
    let mut sum = 0.0_f64;
    for (&t, &w) in nodes.iter().zip(weights.iter()) {
        let theta = 0.5 * PI * (t + 1.0);
        sum += w * (x * (theta.cos() - 1.0)).exp() * ((n as f64) * theta).cos();
    }
    0.5 * sum
}

fn solve_critical_horosphere_beta(z_h: usize) -> f64 {
    let target = 1.0 / ((z_h - 1) as f64).sqrt();
    let mut lo = 1e-6_f64;
    let mut hi = 40.0_f64;
    for _ in 0..90 {
        let mid = 0.5 * (lo + hi);
        let ratio = scaled_bessel_i(2, mid) / scaled_bessel_i(1, mid);
        if ratio < target {
            lo = mid;
        } else {
            hi = mid;
        }
    }
    0.5 * (lo + hi)
}

fn gauss_legendre_rule(n: usize) -> (Vec<f64>, Vec<f64>) {
    let mut nodes = vec![0.0_f64; n];
    let mut weights = vec![0.0_f64; n];
    let m = n.div_ceil(2);
    for i in 0..m {
        let mut z = (PI * ((i as f64) + 0.75) / ((n as f64) + 0.5)).cos();
        for _ in 0..40 {
            let mut p1 = 1.0_f64;
            let mut p2 = 0.0_f64;
            for j in 1..=n {
                let p3 = p2;
                p2 = p1;
                p1 = (((2 * j - 1) as f64) * z * p2 - ((j - 1) as f64) * p3) / (j as f64);
            }
            let pp = (n as f64) * (z * p1 - p2) / (z * z - 1.0);
            let dz = p1 / pp;
            z -= dz;
            if dz.abs() < 1e-15 {
                break;
            }
        }
        let mut p1 = 1.0_f64;
        let mut p2 = 0.0_f64;
        for j in 1..=n {
            let p3 = p2;
            p2 = p1;
            p1 = (((2 * j - 1) as f64) * z * p2 - ((j - 1) as f64) * p3) / (j as f64);
        }
        let pp = (n as f64) * (z * p1 - p2) / (z * z - 1.0);
        let w = 2.0 / ((1.0 - z * z) * pp * pp);
        nodes[i] = -z;
        nodes[n - 1 - i] = z;
        weights[i] = w;
        weights[n - 1 - i] = w;
    }
    (nodes, weights)
}

fn block_mean_se(values: &[f64]) -> (f64, f64) {
    assert!(values.len() >= 2, "Need at least 2 blocks for standard error");
    let n = values.len() as f64;
    let mean = values.iter().sum::<f64>() / n;
    let var = values.iter().map(|v| (v - mean) * (v - mean)).sum::<f64>();
    let se = (var / (n * (n - 1.0))).sqrt();
    (mean, se)
}

#[inline]
fn wrap_angle_rad(angle: f64) -> f64 {
    let mut w = angle % (2.0 * PI);
    if w <= -PI {
        w += 2.0 * PI;
    }
    if w > PI {
        w -= 2.0 * PI;
    }
    w
}

#[inline]
fn circular_phase_distance(a: f64, b: f64) -> f64 {
    (a.cos() - b.cos()).hypot(a.sin() - b.sin())
}

#[inline]
fn require_valid_cosine(val: f64, ctx: &str) -> f64 {
    assert!(
        val.is_finite() && (-1.0 - 1e-11..=1.0 + 1e-11).contains(&val),
        "Out-of-domain cosine {val} in {ctx}"
    );
    val.clamp(-1.0, 1.0)
}

/// Complex Hermitian eigensolver via `faer` with fail-closed Hermiticity guard.
/// Returns `(eigenvalues_ascending, column_major_eigenvectors, hermiticity_frobenius_error)`.
fn hermitian_eig(mat: &[C64], n: usize) -> (Vec<f64>, Vec<C64>, f64) {
    let mut herm_sq = 0.0_f64;
    for r in 0..n {
        for c in r..n {
            let d = mat[r * n + c] - mat[c * n + r].conj();
            let mult = if r == c { 1.0 } else { 2.0 };
            herm_sq += mult * d.norm_sqr();
        }
    }
    let herm_err = herm_sq.sqrt();
    assert!(
        herm_err < 1e-11,
        "Non-Hermitian matrix passed to hermitian_eig: frob_err={herm_err}"
    );
    let m = Mat::from_fn(n, n, |r, c| {
        let v = (mat[r * n + c] + mat[c * n + r].conj()) * 0.5;
        faer::complex_native::c64::new(v.re, v.im)
    });
    let eig = m.selfadjoint_eigendecomposition(Side::Lower);
    let s = eig.s().column_vector();
    let u = eig.u();
    let mut order: Vec<usize> = (0..n).collect();
    order.sort_by(|&i, &j| s[i].re.total_cmp(&s[j].re));
    let mut vals = vec![0.0_f64; n];
    let mut vecs = vec![C64::new(0.0, 0.0); n * n];
    for (k, &idx) in order.iter().enumerate() {
        vals[k] = s[idx].re;
        let dst = k * n;
        for r in 0..n {
            let e = u[(r, idx)];
            vecs[dst + r] = C64::new(e.re, e.im);
        }
    }
    (vals, vecs, herm_err)
}

fn cmat_mul(a: &[C64], a_rows: usize, a_cols: usize, b: &[C64], b_cols: usize) -> Vec<C64> {
    let mut out = vec![C64::new(0.0, 0.0); a_rows * b_cols];
    for i in 0..a_rows {
        let a_row = i * a_cols;
        let o_row = i * b_cols;
        for k in 0..a_cols {
            let aik = a[a_row + k];
            if aik.re == 0.0 && aik.im == 0.0 {
                continue;
            }
            let b_row = k * b_cols;
            for j in 0..b_cols {
                out[o_row + j] += aik * b[b_row + j];
            }
        }
    }
    out
}

fn cmat_dag(a: &[C64], rows: usize, cols: usize) -> Vec<C64> {
    let mut out = vec![C64::new(0.0, 0.0); rows * cols];
    for r in 0..rows {
        for c in 0..cols {
            out[c * rows + r] = a[r * cols + c].conj();
        }
    }
    out
}

fn cmat_frob_norm(a: &[C64]) -> f64 {
    a.iter().map(|v| v.norm_sqr()).sum::<f64>().sqrt()
}

fn cmat_frob_diff(a: &[C64], b: &[C64]) -> f64 {
    a.iter()
        .zip(b.iter())
        .map(|(x, y)| (*x - *y).norm_sqr())
        .sum::<f64>()
        .sqrt()
}

/// Complex LU determinant with partial pivoting. Returns `Some((log_abs_det, phase_rad))` or `None` if singular.
fn complex_lu_det(mat: &[C64], n: usize) -> Option<(f64, f64)> {
    let mut a = mat.to_vec();
    let max_entry = a.iter().map(|z| z.norm()).fold(0.0_f64, f64::max);
    let tol = 1e-13 * max_entry.max(1.0);
    let mut swaps = 0_usize;
    let mut log_mag = 0.0_f64;
    let mut phase = 0.0_f64;

    for col in 0..n {
        let mut piv = col;
        let mut best = a[col * n + col].norm();
        for row in (col + 1)..n {
            let v = a[row * n + col].norm();
            if v > best {
                best = v;
                piv = row;
            }
        }
        if best <= tol || !best.is_finite() {
            return None;
        }
        if piv != col {
            swaps += 1;
            for j in col..n {
                a.swap(col * n + j, piv * n + j);
            }
        }
        let diag = a[col * n + col];
        log_mag += diag.norm().ln();
        phase += diag.arg();
        let inv_diag = C64::new(1.0, 0.0) / diag;
        for row in (col + 1)..n {
            let factor = a[row * n + col] * inv_diag;
            if factor.re == 0.0 && factor.im == 0.0 {
                continue;
            }
            for j in (col + 1)..n {
                let sub = factor * a[col * n + j];
                a[row * n + j] -= sub;
            }
        }
    }
    if (swaps & 1) == 1 {
        phase += PI;
    }
    Some((log_mag, wrap_angle_rad(phase)))
}

/// Independent dual-method Householder QR determinant (`A = Q R`, `det A = det Q * prod R_ii`).
fn complex_qr_det(mat: &[C64], n: usize) -> Option<(f64, f64)> {
    let mut r_mat = mat.to_vec();
    let max_entry = r_mat.iter().map(|z| z.norm()).fold(0.0_f64, f64::max);
    let tol = 1e-13 * max_entry.max(1.0);
    let mut log_mag = 0.0_f64;
    let mut phase = 0.0_f64;

    for k in 0..n {
        let mut col_norm_sq = 0.0_f64;
        for i in k..n {
            col_norm_sq += r_mat[i * n + k].norm_sqr();
        }
        let col_norm = col_norm_sq.sqrt();
        if col_norm <= tol || !col_norm.is_finite() {
            return None;
        }
        let x0 = r_mat[k * n + k];
        let x0_abs = x0.norm();
        // Phase factor e^{i phi} so alpha = -e^{i phi} * col_norm avoids cancellation in v0 = x0 - alpha
        let e_phi = if x0_abs > 1e-15 {
            x0 / x0_abs
        } else {
            C64::new(1.0, 0.0)
        };
        let alpha = -e_phi * col_norm;
        let mut v = vec![C64::new(0.0, 0.0); n - k];
        v[0] = x0 - alpha;
        for i in (k + 1)..n {
            v[i - k] = r_mat[i * n + k];
        }
        let v_norm_sq: f64 = v.iter().map(|z| z.norm_sqr()).sum();
        if v_norm_sq > 1e-30 {
            let beta = 2.0 / v_norm_sq;
            // det(I - beta v v^dag) = -1 identically for any nonzero Householder reflector
            phase += PI;
            for j in k..n {
                let mut dot = C64::new(0.0, 0.0);
                for i in k..n {
                    dot += v[i - k].conj() * r_mat[i * n + j];
                }
                let scale = dot * beta;
                for i in k..n {
                    r_mat[i * n + j] -= v[i - k] * scale;
                }
            }
        }
        let diag = r_mat[k * n + k];
        if diag.norm() <= tol {
            return None;
        }
        log_mag += diag.norm().ln();
        phase += diag.arg();
    }
    Some((log_mag, wrap_angle_rad(phase)))
}

// =================================================================================================
// SECTION 1. EXACT D_4 ROOT SYSTEM & STRICTLY SIMPLE 2-CYCLE-FREE QUOTIENTS
// =================================================================================================

fn d4_positive_roots() -> [[i32; 4]; 12] {
    let mut axes = [[0i32; 4]; 12];
    let mut idx = 0;
    for mu in 0..4 {
        for nu in (mu + 1)..4 {
            for s_nu in [-1, 1] {
                let mut v = [0i32; 4];
                v[mu] = 1;
                v[nu] = s_nu;
                axes[idx] = v;
                idx += 1;
            }
        }
    }
    axes
}

fn d4_all_24_roots() -> [[i32; 4]; 24] {
    let pos = d4_positive_roots();
    let mut roots = [[0i32; 4]; 24];
    for (i, r) in pos.iter().enumerate() {
        roots[2 * i] = *r;
        roots[2 * i + 1] = [-r[0], -r[1], -r[2], -r[3]];
    }
    roots
}

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
enum D4QuotientSpec {
    Ortho([i32; 4]),
    IsotropicScaled(i32), // D_4 / (k D_4), N = k^4 sites (k = 2 -> 16, k = 4 -> 256)
}

#[derive(Clone, Debug)]
struct D4QuotientData {
    label: String,
    site_count: usize,
    coords: Vec<[i32; 4]>, // canonical representative in D_4
    // Directed 24-root neighbor table: neighbor_by_root[site][root_idx] = (target_site, bc_sign_x0)
    pos_root_target: Vec<[usize; 12]>,
    pos_root_bc_x0: Vec<[f64; 12]>,
    // Undirected simple edges & multiplicity (for simple quotients, ALL mult == 1!)
    simple_edge_count: usize,
    parallel_two_cycle_count: usize,
    distinct_neighbors_per_site: usize,
    root_triangle_count: usize,
    simple_triangle_count: usize,
    edges: Vec<(usize, usize, usize)>, // (a, b, root_mult)
    // Simple triangles (a < b < c) with edge indices, directions, and root multiplicity
    triangles: Vec<(usize, i8, usize, i8, usize, i8, usize)>,
    // Z_2 Polyakov cuts along all 4 axes (exact Delta S_gauge == 0)
    z2_cuts: Vec<Vec<usize>>,
}

fn build_d4_quotient(spec: D4QuotientSpec) -> D4QuotientData {
    let pos_roots = d4_positive_roots();
    let all_roots = d4_all_24_roots();

    let (label, coords, index_by_key, canon_fn): (
        String,
        Vec<[i32; 4]>,
        BTreeMap<[i32; 5], usize>,
        Box<dyn Fn([i32; 4]) -> ([i32; 5], f64)>,
    ) = match spec {
        D4QuotientSpec::Ortho(l) => {
            let mut sites = Vec::new();
            let mut map = BTreeMap::new();
            for x0 in 0..l[0] {
                for x1 in 0..l[1] {
                    for x2 in 0..l[2] {
                        for x3 in 0..l[3] {
                            if ((x0 + x1 + x2 + x3) & 1) == 0 {
                                let idx = sites.len();
                                sites.push([x0, x1, x2, x3]);
                                map.insert([x0, x1, x2, x3, 0], idx);
                            }
                        }
                    }
                }
            }
            let lbl = format!(
                "[{},{},{},{}] D_4 (N={})",
                l[0],
                l[1],
                l[2],
                l[3],
                sites.len()
            );
            let f = move |x: [i32; 4]| -> ([i32; 5], f64) {
                let key = [
                    x[0].rem_euclid(l[0]),
                    x[1].rem_euclid(l[1]),
                    x[2].rem_euclid(l[2]),
                    x[3].rem_euclid(l[3]),
                    0,
                ];
                let wrap_x0 = x[0].div_euclid(l[0]);
                let bc = if (wrap_x0 & 1) != 0 { -1.0 } else { 1.0 };
                (key, bc)
            };
            (lbl, sites, map, Box::new(f))
        }
        D4QuotientSpec::IsotropicScaled(k) => {
            assert!(k >= 2 && (k & 1) == 0);
            let mut sites = Vec::new();
            let mut map = BTreeMap::new();
            for p in 0..2 {
                for r0 in 0..k {
                    for r1 in 0..k {
                        for r2 in 0..k {
                            for r3 in 0..k {
                                if ((r0 + r1 + r2 + r3) & 1) == 0 {
                                    let idx = sites.len();
                                    // Canonical D_4 representative: (r0 + k*p, r1, r2, r3) has q = (p,0,0,0) -> sum(q) = p
                                    sites.push([r0 + k * p, r1, r2, r3]);
                                    map.insert([r0, r1, r2, r3, p], idx);
                                }
                            }
                        }
                    }
                }
            }
            let lbl = format!("D_4 / ({k} D_4) isotropic (N={})", sites.len());
            let f = move |x: [i32; 4]| -> ([i32; 5], f64) {
                let r0 = x[0].rem_euclid(k);
                let r1 = x[1].rem_euclid(k);
                let r2 = x[2].rem_euclid(k);
                let r3 = x[3].rem_euclid(k);
                let q0 = x[0].div_euclid(k);
                let q1 = x[1].div_euclid(k);
                let q2 = x[2].div_euclid(k);
                let q3 = x[3].div_euclid(k);
                let p = (q0 + q1 + q2 + q3).rem_euclid(2);
                let bc = if (q0 & 1) != 0 { -1.0 } else { 1.0 };
                ([r0, r1, r2, r3, p], bc)
            };
            (lbl, sites, map, Box::new(f))
        }
    };

    let n = coords.len();
    let mut pos_root_target = vec![[0usize; 12]; n];
    let mut pos_root_bc_x0 = vec![[1.0_f64; 12]; n];
    let mut distinct_nbrs: Vec<BTreeSet<usize>> = vec![BTreeSet::new(); n];
    let mut pair_mult: BTreeMap<(usize, usize), usize> = BTreeMap::new();

    for (site, &x) in coords.iter().enumerate() {
        let (_, base_bc) = canon_fn(x);
        for (r_idx, &r) in pos_roots.iter().enumerate() {
            let y = [x[0] + r[0], x[1] + r[1], x[2] + r[2], x[3] + r[3]];
            let (y_key, y_bc) = canon_fn(y);
            let target = *index_by_key.get(&y_key).expect("D_4 target site missing");
            assert_ne!(target, site, "Self-loop detected on {label}");
            pos_root_target[site][r_idx] = target;
            pos_root_bc_x0[site][r_idx] = base_bc * y_bc;
            distinct_nbrs[site].insert(target);
            distinct_nbrs[target].insert(site);
            let pair = if site < target {
                (site, target)
            } else {
                (target, site)
            };
            *pair_mult.entry(pair).or_insert(0) += 1;
        }
    }

    let simple_edge_count = pair_mult.len();
    let mut parallel_two_cycle_count = 0usize;
    let mut edges = Vec::with_capacity(simple_edge_count);
    let mut edge_index_by_pair: BTreeMap<(usize, usize), usize> = BTreeMap::new();
    for (&(a, b), &mult) in &pair_mult {
        parallel_two_cycle_count += mult * (mult - 1) / 2;
        let idx = edges.len();
        edge_index_by_pair.insert((a, b), idx);
        edges.push((a, b, mult));
    }
    let distinct_neighbors_per_site = distinct_nbrs[0].len();
    for s in 0..n {
        assert_eq!(
            distinct_nbrs[s].len(),
            distinct_neighbors_per_site,
            "Non-vertex-transitive neighbor count on {label}"
        );
    }

    // Count exact root-labelled equilateral triangles (32 N) and simple vertex-triple triangles
    let root_set: BTreeSet<[i32; 4]> = all_roots.iter().copied().collect();
    let mut tri_ordered_counts: BTreeMap<(usize, usize, usize), usize> = BTreeMap::new();
    let mut ordered_root_triangles = 0usize;
    for (site, &x) in coords.iter().enumerate() {
        for &r1 in &all_roots {
            let y = *index_by_key
                .get(&canon_fn([x[0] + r1[0], x[1] + r1[1], x[2] + r1[2], x[3] + r1[3]]).0)
                .unwrap();
            for &r2 in &all_roots {
                let diff = [r1[0] - r2[0], r1[1] - r2[1], r1[2] - r2[2], r1[3] - r2[3]];
                if !root_set.contains(&diff) {
                    continue;
                }
                let z = *index_by_key
                    .get(&canon_fn([x[0] + r2[0], x[1] + r2[1], x[2] + r2[2], x[3] + r2[3]]).0)
                    .unwrap();
                if site != y && site != z && y != z {
                    ordered_root_triangles += 1;
                    let mut triple = [site, y, z];
                    triple.sort_unstable();
                    *tri_ordered_counts
                        .entry((triple[0], triple[1], triple[2]))
                        .or_insert(0) += 1;
                }
            }
        }
    }
    assert_eq!(ordered_root_triangles % 6, 0);
    let root_triangle_count = ordered_root_triangles / 6;
    assert_eq!(
        root_triangle_count,
        32 * n,
        "Expected 32 N root triangles on {label}, got {root_triangle_count}"
    );
    let simple_triangle_count = tri_ordered_counts.len();

    let mut triangles = Vec::with_capacity(simple_triangle_count);
    for (&(a, b, c), &ord_cnt) in &tri_ordered_counts {
        assert_eq!(ord_cnt % 6, 0);
        let mult = ord_cnt / 6;
        let e_ab = *edge_index_by_pair.get(&(a, b)).unwrap();
        let e_bc = *edge_index_by_pair.get(&(b, c)).unwrap();
        let e_ac = *edge_index_by_pair.get(&(a, c)).unwrap();
        triangles.push((e_ab, 1i8, e_bc, 1i8, e_ac, -1i8, mult));
    }

    // Build exact Wilson-action-preserving Z_2 Polyakov cuts for strictly simple quotients (L >= 4)
    let mut z2_cuts = Vec::new();
    if parallel_two_cycle_count == 0 {
        // Every simple edge (a, b) corresponds to a unique root shift r from a to b.
        let mut edge_crossing_axis: Vec<[bool; 4]> = vec![[false; 4]; simple_edge_count];
        let period_of = |mu: usize| -> i32 {
            match spec {
                D4QuotientSpec::Ortho(l) => l[mu],
                D4QuotientSpec::IsotropicScaled(k) => k,
            }
        };
        for (site, &x) in coords.iter().enumerate() {
            for (r_idx, &r) in pos_roots.iter().enumerate() {
                let target = pos_root_target[site][r_idx];
                let pair = if site < target {
                    (site, target)
                } else {
                    (target, site)
                };
                let e_idx = *edge_index_by_pair.get(&pair).unwrap();
                for mu in 0..4 {
                    let per = period_of(mu);
                    let crossed =
                        ((x[mu] + r[mu]).div_euclid(per) - x[mu].div_euclid(per)) & 1 != 0;
                    edge_crossing_axis[e_idx][mu] = crossed;
                }
            }
        }
        for mu in 0..4 {
            let mut cut_edges = Vec::new();
            let mut in_cut = vec![0u8; simple_edge_count];
            for (e_idx, flags) in edge_crossing_axis.iter().enumerate() {
                if flags[mu] {
                    cut_edges.push(e_idx);
                    in_cut[e_idx] = 1;
                }
            }
            // Fail-closed verification: every triangle crosses the cut an even number of times!
            for &(e_ab, _, e_bc, _, e_ca, _, _) in &triangles {
                let parity = (in_cut[e_ab] + in_cut[e_bc] + in_cut[e_ca]) & 1;
                assert_eq!(
                    parity, 0,
                    "Z_2 cut along axis {mu} on {label} broke triangle plaquette invariance"
                );
            }
            z2_cuts.push(cut_edges);
        }
    }

    D4QuotientData {
        label,
        site_count: n,
        coords,
        pos_root_target,
        pos_root_bc_x0,
        simple_edge_count,
        parallel_two_cycle_count,
        distinct_neighbors_per_site,
        root_triangle_count,
        simple_triangle_count,
        edges,
        triangles,
        z2_cuts,
    }
}

// =================================================================================================
// SECTION 2. PART A: SAME-TOPOLOGY SIMPLE-QUOTIENT LOOPY 4D D_4 BINDER CROSSING (N = 128, 256, 648)
// =================================================================================================

const BETA_UV_SHALLOW: f64 = 8.88;
const BETA_UV_HOLONOMY: f64 = 8.88;
const SLAB_DEPTH_L5: usize = 6;
const GOLDEN_RATIO_PHI: f64 = 1.618_033_988_749_895;

fn compute_isometric_radial_betas() -> [f64; SLAB_DEPTH_L5] {
    let w = 1.0 / (GOLDEN_RATIO_PHI * GOLDEN_RATIO_PHI);
    let mut betas = [0.0_f64; SLAB_DEPTH_L5];
    for (step, b) in betas.iter_mut().enumerate() {
        *b = BETA_UV_SHALLOW * w.powi(step as i32);
    }
    betas
}

#[derive(Clone, Debug)]
struct HorosphereGraph {
    label: String,
    kind: String,
    site_count: usize,
    coordination: usize,
    horizontal_edge_count: usize,
    simple_edge_count: usize,
    parallel_two_cycle_count: usize,
    distinct_neighbors_per_site: usize,
    root_triangle_count: usize,
    simple_triangle_count: usize,
    edge_a: Vec<usize>,
    edge_b: Vec<usize>,
}

fn horosphere_from_d4(q: &D4QuotientData) -> HorosphereGraph {
    assert_eq!(
        q.parallel_two_cycle_count, 0,
        "Part A requires strictly simple 2-cycle-free D_4 quotients"
    );
    let mut edge_a = Vec::with_capacity(12 * q.site_count);
    let mut edge_b = Vec::with_capacity(12 * q.site_count);
    for site in 0..q.site_count {
        for r_idx in 0..12 {
            edge_a.push(site);
            edge_b.push(q.pos_root_target[site][r_idx]);
        }
    }
    HorosphereGraph {
        label: q.label.clone(),
        kind: "LOOPY_D4_SIMPLE".to_string(),
        site_count: q.site_count,
        coordination: 24,
        horizontal_edge_count: edge_a.len(),
        simple_edge_count: q.simple_edge_count,
        parallel_two_cycle_count: q.parallel_two_cycle_count,
        distinct_neighbors_per_site: q.distinct_neighbors_per_site,
        root_triangle_count: q.root_triangle_count,
        simple_triangle_count: q.simple_triangle_count,
        edge_a,
        edge_b,
    }
}

/// Strictly simple, triangle-free, 2-cycle-free z_h = 24 random-regular bipartite control graph.
fn build_random_24_regular_bipartite(site_count: usize, seed: u64) -> HorosphereGraph {
    assert!(site_count >= 48 && (site_count & 1) == 0);
    let half = site_count / 2;
    let mut rng = SplitMix64::new(seed);
    let mut left_perm: Vec<usize> = (0..half).collect();
    let mut right_perm: Vec<usize> = (0..half).collect();
    let mut shift_order: Vec<usize> = (0..half).collect();
    let shuffle = |arr: &mut [usize], r: &mut SplitMix64| {
        for i in (1..arr.len()).rev() {
            let j = (r.next_u64() as usize) % (i + 1);
            arr.swap(i, j);
        }
    };
    shuffle(&mut left_perm, &mut rng);
    shuffle(&mut right_perm, &mut rng);
    shuffle(&mut shift_order, &mut rng);

    let mut adj: Vec<BTreeSet<usize>> = vec![BTreeSet::new(); site_count];
    let mut left_neighbors: Vec<Vec<usize>> = vec![Vec::with_capacity(24); half];
    for &shift in shift_order.iter().take(24) {
        for u in 0..half {
            let a = left_perm[u];
            let b = half + right_perm[(u + shift) % half];
            left_neighbors[a].push(b);
            adj[a].insert(b);
            adj[b].insert(a);
        }
    }

    let switch_steps = 12_000 * (site_count / 128).max(1);
    for _ in 0..switch_steps {
        let a1 = (rng.next_u64() as usize) % half;
        let a2 = (rng.next_u64() as usize) % half;
        if a1 == a2 {
            continue;
        }
        let s1 = (rng.next_u64() as usize) % 24;
        let s2 = (rng.next_u64() as usize) % 24;
        let b1 = left_neighbors[a1][s1];
        let b2 = left_neighbors[a2][s2];
        if b1 == b2 || adj[a1].contains(&b2) || adj[a2].contains(&b1) {
            continue;
        }
        adj[a1].remove(&b1);
        adj[b1].remove(&a1);
        adj[a2].remove(&b2);
        adj[b2].remove(&a2);
        adj[a1].insert(b2);
        adj[b2].insert(a1);
        adj[a2].insert(b1);
        adj[b1].insert(a2);
        left_neighbors[a1][s1] = b2;
        left_neighbors[a2][s2] = b1;
    }

    let mut edge_a = Vec::with_capacity(12 * site_count);
    let mut edge_b = Vec::with_capacity(12 * site_count);
    for (a, nbrs) in left_neighbors.iter().enumerate() {
        for &b in nbrs {
            edge_a.push(a);
            edge_b.push(b);
        }
    }
    for v in 0..site_count {
        assert_eq!(adj[v].len(), 24, "Bipartite control vertex {v} degree != 24");
    }
    // Verify 0 triangles directly
    let mut tri_cnt = 0usize;
    for a in 0..site_count {
        for &b in &adj[a] {
            if b <= a {
                continue;
            }
            for &c in &adj[b] {
                if c <= b {
                    continue;
                }
                if adj[a].contains(&c) {
                    tri_cnt += 1;
                }
            }
        }
    }
    assert_eq!(tri_cnt, 0, "Expected 0 triangles in bipartite control");

    HorosphereGraph {
        label: format!("Simple z_h=24 bipartite control (N={site_count})"),
        kind: "RANDOM_REGULAR_BIPARTITE_CONTROL".to_string(),
        site_count,
        coordination: 24,
        horizontal_edge_count: edge_a.len(),
        simple_edge_count: edge_a.len(),
        parallel_two_cycle_count: 0,
        distinct_neighbors_per_site: 24,
        root_triangle_count: 0,
        simple_triangle_count: 0,
        edge_a,
        edge_b,
    }
}

struct StripComplex {
    graph: HorosphereGraph,
    node_count: usize,
    radial_parent: Vec<usize>,
    radial_child: Vec<usize>,
    radial_step: Vec<usize>,
    horiz_a: Vec<usize>,
    horiz_b: Vec<usize>,
    ir_leaf_nodes: Vec<usize>,
    ir_radial_edges: Vec<usize>,
    incident_radial: Vec<Vec<usize>>,
    incident_horiz: Vec<Vec<usize>>,
}

impl StripComplex {
    fn build(graph: HorosphereGraph) -> Self {
        let n = graph.site_count;
        let node_count = 1 + SLAB_DEPTH_L5 * n;
        let rad_count = SLAB_DEPTH_L5 * n;
        let mut radial_parent = Vec::with_capacity(rad_count);
        let mut radial_child = Vec::with_capacity(rad_count);
        let mut radial_step = Vec::with_capacity(rad_count);
        let mut ir_leaf_nodes = vec![0usize; n];
        let mut ir_radial_edges = vec![0usize; n];
        let node_of = |depth: usize, site: usize| -> usize {
            if depth == 0 {
                0
            } else {
                1 + (depth - 1) * n + site
            }
        };
        for site in 0..n {
            for step in 0..SLAB_DEPTH_L5 {
                let e_idx = radial_parent.len();
                radial_parent.push(node_of(step, site));
                radial_child.push(node_of(step + 1, site));
                radial_step.push(step);
                if step == SLAB_DEPTH_L5 - 1 {
                    ir_radial_edges[site] = e_idx;
                }
            }
            ir_leaf_nodes[site] = node_of(SLAB_DEPTH_L5, site);
        }
        let mut horiz_a = Vec::with_capacity(graph.horizontal_edge_count);
        let mut horiz_b = Vec::with_capacity(graph.horizontal_edge_count);
        for e in 0..graph.horizontal_edge_count {
            horiz_a.push(ir_leaf_nodes[graph.edge_a[e]]);
            horiz_b.push(ir_leaf_nodes[graph.edge_b[e]]);
        }
        let mut incident_radial = vec![Vec::new(); node_count];
        for e in 0..rad_count {
            incident_radial[radial_parent[e]].push(e);
            incident_radial[radial_child[e]].push(e);
        }
        let mut incident_horiz = vec![Vec::new(); node_count];
        for e in 0..graph.horizontal_edge_count {
            incident_horiz[horiz_a[e]].push(e);
            incident_horiz[horiz_b[e]].push(e);
        }
        Self {
            graph,
            node_count,
            radial_parent,
            radial_child,
            radial_step,
            horiz_a,
            horiz_b,
            ir_leaf_nodes,
            ir_radial_edges,
            incident_radial,
            incident_horiz,
        }
    }
}

struct StripLinks {
    lateral: Vec<[Quat; 2]>,
    radial: Vec<[Quat; 2]>,
    horiz: Vec<[Quat; 2]>,
}

impl StripLinks {
    fn new_cold(c: &StripComplex) -> Self {
        Self {
            lateral: vec![[Quat::ID; 2]; c.node_count],
            radial: vec![[Quat::ID; 2]; c.radial_parent.len()],
            horiz: vec![[Quat::ID; 2]; c.horiz_a.len()],
        }
    }

    fn new_hot(c: &StripComplex, rng: &mut Xoshiro128StarStar) -> Self {
        Self {
            lateral: (0..c.node_count)
                .map(|_| [sample_haar_su2_xoshiro(rng), sample_haar_su2_xoshiro(rng)])
                .collect(),
            radial: (0..c.radial_parent.len())
                .map(|_| [sample_haar_su2_xoshiro(rng), sample_haar_su2_xoshiro(rng)])
                .collect(),
            horiz: (0..c.horiz_a.len())
                .map(|_| [sample_haar_su2_xoshiro(rng), sample_haar_su2_xoshiro(rng)])
                .collect(),
        }
    }
}

#[inline]
fn strip_plaq_t0(u: [Quat; 2], va: [Quat; 2], vb: [Quat; 2]) -> f64 {
    u[0].mul(vb[0]).dot(va[0].mul(u[1]))
}

#[inline]
fn strip_plaq_avg(u: [Quat; 2], va: [Quat; 2], vb: [Quat; 2]) -> f64 {
    let t0 = u[0].mul(vb[0]).dot(va[0].mul(u[1]));
    let t1 = u[1].mul(vb[1]).dot(va[1].mul(u[0]));
    0.5 * (t0 + t1)
}

fn compute_strip_action(
    c: &StripComplex,
    links: &StripLinks,
    rad_betas: &[f64; SLAB_DEPTH_L5],
    beta_h: f64,
    beta_uv_hol: f64,
) -> f64 {
    let mut act = -beta_uv_hol * links.lateral[0][0].mul(links.lateral[0][1]).a0;
    for e in 0..c.radial_parent.len() {
        let beta = rad_betas[c.radial_step[e]];
        act -= 2.0
            * beta
            * strip_plaq_avg(
                links.radial[e],
                links.lateral[c.radial_parent[e]],
                links.lateral[c.radial_child[e]],
            );
    }
    if beta_h > 0.0 {
        for e in 0..c.horiz_a.len() {
            act -= 2.0
                * beta_h
                * strip_plaq_avg(
                    links.horiz[e],
                    links.lateral[c.horiz_a[e]],
                    links.lateral[c.horiz_b[e]],
                );
        }
    }
    act
}

fn verify_strip_local_gauge_invariance(
    c: &StripComplex,
    rad_betas: &[f64; SLAB_DEPTH_L5],
    beta_h: f64,
    beta_uv_hol: f64,
    seed: u64,
) -> f64 {
    let mut rng = Xoshiro128StarStar::new(seed);
    let links = StripLinks::new_hot(c, &mut rng);
    let act_before = compute_strip_action(c, &links, rad_betas, beta_h, beta_uv_hol);
    let gauge: Vec<[Quat; 2]> = (0..c.node_count)
        .map(|_| [sample_haar_su2_xoshiro(&mut rng), sample_haar_su2_xoshiro(&mut rng)])
        .collect();
    let lateral: Vec<[Quat; 2]> = (0..c.node_count)
        .map(|node| {
            let g0 = gauge[node][0];
            let g1 = gauge[node][1];
            [
                g0.mul(links.lateral[node][0]).mul(g1.conj()),
                g1.mul(links.lateral[node][1]).mul(g0.conj()),
            ]
        })
        .collect();
    let radial: Vec<[Quat; 2]> = (0..c.radial_parent.len())
        .map(|e| {
            let a = c.radial_parent[e];
            let b = c.radial_child[e];
            [
                gauge[a][0].mul(links.radial[e][0]).mul(gauge[b][0].conj()),
                gauge[a][1].mul(links.radial[e][1]).mul(gauge[b][1].conj()),
            ]
        })
        .collect();
    let horiz: Vec<[Quat; 2]> = (0..c.horiz_a.len())
        .map(|e| {
            let a = c.horiz_a[e];
            let b = c.horiz_b[e];
            [
                gauge[a][0].mul(links.horiz[e][0]).mul(gauge[b][0].conj()),
                gauge[a][1].mul(links.horiz[e][1]).mul(gauge[b][1].conj()),
            ]
        })
        .collect();
    let transformed = StripLinks {
        lateral,
        radial,
        horiz,
    };
    let act_after = compute_strip_action(c, &transformed, rad_betas, beta_h, beta_uv_hol);
    (act_after - act_before).abs() / act_before.abs().max(1.0)
}

#[inline]
fn strip_u0_staple(u1: Quat, va: [Quat; 2], vb: [Quat; 2], beta: f64) -> Quat {
    let u1d = u1.conj();
    let st_a = vb[0].mul(u1d).mul(va[0].conj());
    let st_b = vb[1].conj().mul(u1d).mul(va[1]);
    Quat::new(
        beta * (st_a.a0 + st_b.a0),
        beta * (st_a.a1 + st_b.a1),
        beta * (st_a.a2 + st_b.a2),
        beta * (st_a.a3 + st_b.a3),
    )
}

#[inline]
fn strip_u1_staple(u0: Quat, va: [Quat; 2], vb: [Quat; 2], beta: f64) -> Quat {
    let u0d = u0.conj();
    let st_a = vb[0].conj().mul(u0d).mul(va[0]);
    let st_b = vb[1].mul(u0d).mul(va[1].conj());
    Quat::new(
        beta * (st_a.a0 + st_b.a0),
        beta * (st_a.a1 + st_b.a1),
        beta * (st_a.a2 + st_b.a2),
        beta * (st_a.a3 + st_b.a3),
    )
}

#[inline]
fn lateral_strip_contrib(u: [Quat; 2], v_other: Quat, x: usize, is_a: bool, beta: f64) -> Quat {
    let a = if is_a { u[1 - x] } else { u[1 - x].conj() };
    let c = if is_a { u[x].conj() } else { u[x] };
    let m = a.mul(v_other.conj()).mul(c);
    Quat::new(beta * m.a0, beta * m.a1, beta * m.a2, beta * m.a3)
}

fn sweep_strip_full_heatbath(
    c: &StripComplex,
    links: &mut StripLinks,
    rad_betas: &[f64; SLAB_DEPTH_L5],
    beta_h: f64,
    beta_uv_hol: f64,
    rng: &mut Xoshiro128StarStar,
) {
    for e in 0..c.radial_parent.len() {
        let va = links.lateral[c.radial_parent[e]];
        let vb = links.lateral[c.radial_child[e]];
        let beta = rad_betas[c.radial_step[e]];
        let st0 = strip_u0_staple(links.radial[e][1], va, vb, beta);
        links.radial[e][0] = sample_su2_from_staple(st0, rng);
        let st1 = strip_u1_staple(links.radial[e][0], va, vb, beta);
        links.radial[e][1] = sample_su2_from_staple(st1, rng);
    }
    if beta_h > 0.0 {
        for e in 0..c.horiz_a.len() {
            let va = links.lateral[c.horiz_a[e]];
            let vb = links.lateral[c.horiz_b[e]];
            let st0 = strip_u0_staple(links.horiz[e][1], va, vb, beta_h);
            links.horiz[e][0] = sample_su2_from_staple(st0, rng);
            let st1 = strip_u1_staple(links.horiz[e][0], va, vb, beta_h);
            links.horiz[e][1] = sample_su2_from_staple(st1, rng);
        }
    } else {
        for e in 0..c.horiz_a.len() {
            links.horiz[e][0] = sample_haar_su2_xoshiro(rng);
            links.horiz[e][1] = sample_haar_su2_xoshiro(rng);
        }
    }
    for node in 0..c.node_count {
        for x in 0..2 {
            let mut st = Quat::new(0.0, 0.0, 0.0, 0.0);
            if node == 0 && beta_uv_hol > 0.0 {
                st = st.add_scaled(links.lateral[0][1 - x], beta_uv_hol);
            }
            for &e in &c.incident_radial[node] {
                let p = c.radial_parent[e];
                let ch = c.radial_child[e];
                let beta = rad_betas[c.radial_step[e]];
                let (is_a, other) = if node == p { (true, ch) } else { (false, p) };
                let contrib = lateral_strip_contrib(links.radial[e], links.lateral[other][x], x, is_a, beta);
                st = st.add_scaled(contrib, 1.0);
            }
            if beta_h > 0.0 {
                for &e in &c.incident_horiz[node] {
                    let a = c.horiz_a[e];
                    let b = c.horiz_b[e];
                    let (is_a, other) = if node == a { (true, b) } else { (false, a) };
                    let contrib = lateral_strip_contrib(links.horiz[e], links.lateral[other][x], x, is_a, beta_h);
                    st = st.add_scaled(contrib, 1.0);
                }
            }
            links.lateral[node][x] = sample_su2_from_staple(st, rng);
        }
    }
}

fn sweep_ir_heatbath_only(
    c: &StripComplex,
    links: &mut StripLinks,
    rad_betas: &[f64; SLAB_DEPTH_L5],
    beta_h: f64,
    rng: &mut Xoshiro128StarStar,
) {
    if beta_h <= 0.0 {
        return;
    }
    for e in 0..c.horiz_a.len() {
        let va = links.lateral[c.horiz_a[e]];
        let vb = links.lateral[c.horiz_b[e]];
        let st0 = strip_u0_staple(links.horiz[e][1], va, vb, beta_h);
        links.horiz[e][0] = sample_su2_from_staple(st0, rng);
        let st1 = strip_u1_staple(links.horiz[e][0], va, vb, beta_h);
        links.horiz[e][1] = sample_su2_from_staple(st1, rng);
    }
    let ir_rad_beta = rad_betas[SLAB_DEPTH_L5 - 1];
    for site in 0..c.graph.site_count {
        let node = c.ir_leaf_nodes[site];
        let rad_e = c.ir_radial_edges[site];
        let rad_parent = c.radial_parent[rad_e];
        for x in 0..2 {
            let mut st = lateral_strip_contrib(
                links.radial[rad_e],
                links.lateral[rad_parent][x],
                x,
                false,
                ir_rad_beta,
            );
            for &e in &c.incident_horiz[node] {
                let a = c.horiz_a[e];
                let b = c.horiz_b[e];
                let (is_a, other) = if node == a { (true, b) } else { (false, a) };
                let contrib = lateral_strip_contrib(links.horiz[e], links.lateral[other][x], x, is_a, beta_h);
                st = st.add_scaled(contrib, 1.0);
            }
            links.lateral[node][x] = sample_su2_from_staple(st, rng);
        }
    }
}

fn sweep_ir_overrelaxation(
    c: &StripComplex,
    links: &mut StripLinks,
    rad_betas: &[f64; SLAB_DEPTH_L5],
    beta_h: f64,
) {
    if beta_h <= 0.0 {
        return;
    }
    for e in 0..c.horiz_a.len() {
        let va = links.lateral[c.horiz_a[e]];
        let vb = links.lateral[c.horiz_b[e]];
        let st0 = strip_u0_staple(links.horiz[e][1], va, vb, beta_h);
        links.horiz[e][0] = reflect_su2_across_staple(links.horiz[e][0], st0);
        let st1 = strip_u1_staple(links.horiz[e][0], va, vb, beta_h);
        links.horiz[e][1] = reflect_su2_across_staple(links.horiz[e][1], st1);
    }
    let ir_rad_beta = rad_betas[SLAB_DEPTH_L5 - 1];
    for site in 0..c.graph.site_count {
        let node = c.ir_leaf_nodes[site];
        let rad_e = c.ir_radial_edges[site];
        let rad_parent = c.radial_parent[rad_e];
        for x in 0..2 {
            let mut st = lateral_strip_contrib(
                links.radial[rad_e],
                links.lateral[rad_parent][x],
                x,
                false,
                ir_rad_beta,
            );
            for &e in &c.incident_horiz[node] {
                let a = c.horiz_a[e];
                let b = c.horiz_b[e];
                let (is_a, other) = if node == a { (true, b) } else { (false, a) };
                let contrib = lateral_strip_contrib(links.horiz[e], links.lateral[other][x], x, is_a, beta_h);
                st = st.add_scaled(contrib, 1.0);
            }
            links.lateral[node][x] = reflect_su2_across_staple(links.lateral[node][x], st);
        }
    }
}

fn verify_overrelaxation_conservation(
    c: &StripComplex,
    rad_betas: &[f64; SLAB_DEPTH_L5],
    beta_h: f64,
    beta_uv_hol: f64,
    seed: u64,
) -> f64 {
    let mut rng = Xoshiro128StarStar::new(seed);
    let mut links = StripLinks::new_hot(c, &mut rng);
    let before = compute_strip_action(c, &links, rad_betas, beta_h, beta_uv_hol);
    sweep_ir_overrelaxation(c, &mut links, rad_betas, beta_h);
    let after = compute_strip_action(c, &links, rad_betas, beta_h, beta_uv_hol);
    (after - before).abs() / before.abs().max(1.0)
}

fn sweep_ir_z2_wolff_clusters(
    c: &StripComplex,
    links: &mut StripLinks,
    ir_rad_beta: f64,
    beta_h: f64,
    flips: usize,
    rng: &mut Xoshiro128StarStar,
    in_cluster: &mut [u8],
    queue: &mut [usize],
) {
    if beta_h <= 0.0 || flips == 0 {
        return;
    }
    let n = c.graph.site_count;
    let ir_base = c.ir_leaf_nodes[0];
    for _ in 0..flips {
        in_cluster.fill(0);
        let seed_site = (rng.next_u32() as usize) % n;
        in_cluster[seed_site] = 1;
        queue[0] = seed_site;
        let mut head = 0usize;
        let mut tail = 1usize;

        while head < tail {
            let site = queue[head];
            head += 1;
            let node = c.ir_leaf_nodes[site];
            for &e in &c.incident_horiz[node] {
                let a = c.horiz_a[e];
                let b = c.horiz_b[e];
                let other_node = if node == a { b } else { a };
                let other_site = other_node - ir_base;
                if in_cluster[other_site] != 0 {
                    continue;
                }
                let j_bond = beta_h * strip_plaq_t0(links.horiz[e], links.lateral[a], links.lateral[b]);
                if j_bond > 0.0 {
                    let p_act = 1.0 - (-2.0 * j_bond).exp();
                    if rng.next_open_unit() < p_act {
                        in_cluster[other_site] = 1;
                        queue[tail] = other_site;
                        tail += 1;
                    }
                }
            }
        }

        let mut delta_s_ext = 0.0_f64;
        for &site in &queue[0..tail] {
            let rad_e = c.ir_radial_edges[site];
            let t0 = strip_plaq_t0(
                links.radial[rad_e],
                links.lateral[c.radial_parent[rad_e]],
                links.lateral[c.radial_child[rad_e]],
            );
            delta_s_ext += 2.0 * ir_rad_beta * t0;
        }
        if delta_s_ext <= 0.0 || rng.next_open_unit().ln() < -delta_s_ext {
            for &site in &queue[0..tail] {
                let leaf = c.ir_leaf_nodes[site];
                links.lateral[leaf][0] = links.lateral[leaf][0].neg();
            }
        }
    }
}

#[derive(Clone, Debug, Serialize)]
struct PartATopologyAudit {
    label: String,
    kind: String,
    site_count: usize,
    coordination: usize,
    horizontal_edge_count: usize,
    simple_edge_count: usize,
    parallel_two_cycle_count: usize,
    distinct_neighbors_per_site: usize,
    root_triangle_count: usize,
    simple_triangle_count: usize,
    local_gauge_invariance_error: f64,
}

#[derive(Clone, Debug, Serialize)]
struct PartAScanPoint {
    graph_label: String,
    graph_kind: String,
    site_count: usize,
    beta_horiz: f64,
    horizontal_plaquette_u: f64,
    horizontal_plaquette_se: f64,
    abs_holonomy_m: f64,
    abs_holonomy_se: f64,
    susceptibility_chi: f64,
    susceptibility_chi_se: f64,
    raw_susceptibility_n_m2: f64,
    raw_susceptibility_n_m2_se: f64,
    binder_u4: f64,
    binder_u4_se: f64,
    hot_vs_cold_abs_m_diff: f64,
    ir_radial_disorder_1_minus_u5: f64,
    ir_radial_disorder_se: f64,
}

#[derive(Clone, Debug, Serialize)]
struct BinderCrossing {
    family: String,
    smaller_volume: usize,
    larger_volume: usize,
    pair_label: String,
    bracket_found: bool,
    sign_change_count_in_critical_window: usize,
    crossing_beta: Option<f64>,
    crossing_se: Option<f64>,
    delta_beta_vs_bp: Option<f64>,
    susceptibility_gamma_over_d_nu: Option<f64>,
    susceptibility_gamma_over_d_nu_se: Option<f64>,
}

#[derive(Clone, Debug, Serialize)]
struct BinderShiftComparison {
    pair_label: String,
    same_torus_shape_family: bool,
    d4_crossing_beta: f64,
    d4_crossing_se: f64,
    bipartite_crossing_beta: f64,
    bipartite_crossing_se: f64,
    delta_d4_minus_bipartite: f64,
    combined_se: f64,
    z_sigma: f64,
}

#[derive(Clone, Debug, Serialize)]
struct PartAResult {
    beta_uv: f64,
    warp_factor_w: f64,
    slab_depth_l5: usize,
    bethe_peierls_beta_c_z24: f64,
    exact_free_leaf_radial_disorder_ir5: f64,
    overrelaxation_action_conservation_error: f64,
    topology_audits: Vec<PartATopologyAudit>,
    beta_horiz_grid: Vec<f64>,
    d4_128_rows: Vec<PartAScanPoint>,
    d4_256_rows: Vec<PartAScanPoint>,
    d4_648_rows: Vec<PartAScanPoint>,
    bipartite_128_rows: Vec<PartAScanPoint>,
    bipartite_256_rows: Vec<PartAScanPoint>,
    bipartite_648_rows: Vec<PartAScanPoint>,
    d4_binder_crossings: Vec<BinderCrossing>,
    bipartite_binder_crossings: Vec<BinderCrossing>,
    d4_vs_bipartite_comparisons: Vec<BinderShiftComparison>,
    max_hot_vs_cold_near_critical_diff: f64,
    free_leaf_zero_horiz_bessel_residual_max: f64,
    congruent_unwarped_d4_128_gauge_inv_error: f64,
    congruent_unwarped_d4_128_u_h: f64,
    congruent_unwarped_d4_128_abs_m: f64,
    congruent_unwarped_d4_128_radial_disorder: f64,
    congruent_unwarped_d4_128_radial_disorder_se: f64,
}

fn simulate_strip_point(
    c: &StripComplex,
    rad_betas: &[f64; SLAB_DEPTH_L5],
    beta_h: f64,
    beta_uv_hol: f64,
    therm_sweeps: usize,
    meas_sweeps: usize,
    overrelax_per_sweep: usize,
    wolff_per_sweep: usize,
    blocks: usize,
    seed: u64,
) -> PartAScanPoint {
    let n = c.graph.site_count;
    let ir_rad_beta = rad_betas[SLAB_DEPTH_L5 - 1];

    // Parallelize independent blocks deterministically via rayon!
    let block_results: Vec<(bool, f64, f64, f64, f64, f64, f64)> = (0..blocks)
        .into_par_iter()
        .map(|block_idx| {
            let is_hot = (block_idx & 1) == 1;
            let b_seed = seed.wrapping_add(((block_idx + 1) as u64).wrapping_mul(0x0001_0001));
            let mut rng = Xoshiro128StarStar::new(b_seed);
            let mut links = if is_hot {
                StripLinks::new_hot(c, &mut rng)
            } else {
                StripLinks::new_cold(c)
            };
            let mut in_cluster = vec![0u8; n];
            let mut queue = vec![0usize; n];

            for sweep in 0..therm_sweeps {
                if beta_h == 0.0 || (sweep & 3) == 0 {
                    sweep_strip_full_heatbath(c, &mut links, rad_betas, beta_h, beta_uv_hol, &mut rng);
                } else {
                    sweep_ir_heatbath_only(c, &mut links, rad_betas, beta_h, &mut rng);
                }
                for _ in 0..overrelax_per_sweep {
                    sweep_ir_overrelaxation(c, &mut links, rad_betas, beta_h);
                }
                sweep_ir_z2_wolff_clusters(
                    c,
                    &mut links,
                    ir_rad_beta,
                    beta_h,
                    wolff_per_sweep,
                    &mut rng,
                    &mut in_cluster,
                    &mut queue,
                );
            }

            let mut uh_sum = 0.0_f64;
            let mut abs_m_sum = 0.0_f64;
            let mut m2_sum = 0.0_f64;
            let mut m4_sum = 0.0_f64;
            let mut rad_dis_sum = 0.0_f64;

            for sweep in 0..meas_sweeps {
                if beta_h == 0.0 || (sweep & 3) == 0 {
                    sweep_strip_full_heatbath(c, &mut links, rad_betas, beta_h, beta_uv_hol, &mut rng);
                } else {
                    sweep_ir_heatbath_only(c, &mut links, rad_betas, beta_h, &mut rng);
                }
                for _ in 0..overrelax_per_sweep {
                    sweep_ir_overrelaxation(c, &mut links, rad_betas, beta_h);
                }
                sweep_ir_z2_wolff_clusters(
                    c,
                    &mut links,
                    ir_rad_beta,
                    beta_h,
                    wolff_per_sweep,
                    &mut rng,
                    &mut in_cluster,
                    &mut queue,
                );

                let mut w_sum = 0.0_f64;
                for &leaf in &c.ir_leaf_nodes {
                    w_sum += links.lateral[leaf][0].mul(links.lateral[leaf][1]).a0;
                }
                let m = w_sum / (n as f64);
                let m2 = m * m;
                abs_m_sum += m.abs();
                m2_sum += m2;
                m4_sum += m2 * m2;

                let mut h_sum = 0.0_f64;
                for e in 0..c.horiz_a.len() {
                    h_sum += strip_plaq_avg(
                        links.horiz[e],
                        links.lateral[c.horiz_a[e]],
                        links.lateral[c.horiz_b[e]],
                    );
                }
                uh_sum += h_sum / (c.horiz_a.len() as f64);

                let mut r_sum = 0.0_f64;
                for &rad_e in &c.ir_radial_edges {
                    r_sum += strip_plaq_avg(
                        links.radial[rad_e],
                        links.lateral[c.radial_parent[rad_e]],
                        links.lateral[c.radial_child[rad_e]],
                    );
                }
                rad_dis_sum += 1.0 - r_sum / (n as f64);
            }

            let inv_m = 1.0 / (meas_sweeps as f64);
            let mean_abs_m = abs_m_sum * inv_m;
            let mean_m2 = m2_sum * inv_m;
            let mean_m4 = m4_sum * inv_m;
            let chi = (n as f64) * (mean_m2 - mean_abs_m * mean_abs_m).max(0.0);
            (
                is_hot,
                uh_sum * inv_m,
                mean_abs_m,
                mean_m2,
                mean_m4,
                chi,
                rad_dis_sum * inv_m,
            )
        })
        .collect();

    let uhs: Vec<f64> = block_results.iter().map(|r| r.1).collect();
    let abs_ms: Vec<f64> = block_results.iter().map(|r| r.2).collect();
    let m2s: Vec<f64> = block_results.iter().map(|r| r.3).collect();
    let m4s: Vec<f64> = block_results.iter().map(|r| r.4).collect();
    let chis: Vec<f64> = block_results.iter().map(|r| r.5).collect();
    let raw_chis: Vec<f64> = m2s.iter().map(|&m2| (n as f64) * m2).collect();
    let rad_diss: Vec<f64> = block_results.iter().map(|r| r.6).collect();

    // Jackknife Binder cumulant U_4 = 1 - <m^4> / (3 <m^2>^2) across all blocks (unbiased ratio estimator!)
    let total_m2: f64 = m2s.iter().sum();
    let total_m4: f64 = m4s.iter().sum();
    let b_f = blocks as f64;
    let u4_full = if total_m2 > 1e-15 {
        1.0 - (total_m4 / b_f) / (3.0 * (total_m2 / b_f).powi(2))
    } else {
        0.0
    };
    let mut jack_u4 = Vec::with_capacity(blocks);
    for k in 0..blocks {
        let jm2 = (total_m2 - m2s[k]) / (b_f - 1.0);
        let jm4 = (total_m4 - m4s[k]) / (b_f - 1.0);
        let ju = if jm2 > 1e-15 {
            1.0 - jm4 / (3.0 * jm2 * jm2)
        } else {
            0.0
        };
        jack_u4.push(ju);
    }
    let jack_mean = jack_u4.iter().sum::<f64>() / b_f;
    let jack_var = jack_u4
        .iter()
        .map(|&v| (v - jack_mean) * (v - jack_mean))
        .sum::<f64>()
        * ((b_f - 1.0) / b_f);
    let u4_se = jack_var.sqrt();

    let (uh_mean, uh_se) = block_mean_se(&uhs);
    let (m_mean, m_se) = block_mean_se(&abs_ms);
    let (chi_mean, chi_se) = block_mean_se(&chis);
    let (rchi_mean, rchi_se) = block_mean_se(&raw_chis);
    let (rd_mean, rd_se) = block_mean_se(&rad_diss);

    let hot_ms: Vec<f64> = block_results
        .iter()
        .filter(|r| r.0)
        .map(|r| r.2)
        .collect();
    let cold_ms: Vec<f64> = block_results
        .iter()
        .filter(|r| !r.0)
        .map(|r| r.2)
        .collect();
    let hot_mean = hot_ms.iter().sum::<f64>() / (hot_ms.len() as f64);
    let cold_mean = cold_ms.iter().sum::<f64>() / (cold_ms.len() as f64);

    PartAScanPoint {
        graph_label: c.graph.label.clone(),
        graph_kind: c.graph.kind.clone(),
        site_count: n,
        beta_horiz: beta_h,
        horizontal_plaquette_u: uh_mean,
        horizontal_plaquette_se: uh_se,
        abs_holonomy_m: m_mean,
        abs_holonomy_se: m_se,
        susceptibility_chi: chi_mean,
        susceptibility_chi_se: chi_se,
        raw_susceptibility_n_m2: rchi_mean,
        raw_susceptibility_n_m2_se: rchi_se,
        binder_u4: u4_full,
        binder_u4_se: u4_se,
        hot_vs_cold_abs_m_diff: (hot_mean - cold_mean).abs(),
        ir_radial_disorder_1_minus_u5: rd_mean,
        ir_radial_disorder_se: rd_se,
    }
}

fn extract_binder_crossing(
    family: &str,
    smaller: &[PartAScanPoint],
    larger: &[PartAScanPoint],
    beta_bp: f64,
) -> BinderCrossing {
    let n1 = smaller[0].site_count;
    let n2 = larger[0].site_count;
    let pair_label = format!("{n1}v{n2}");
    let mut sign_changes = 0usize;
    for i in 0..(smaller.len() - 1) {
        let b0 = smaller[i].beta_horiz;
        let b1 = smaller[i + 1].beta_horiz;
        if b0 < 0.5 || b1 > 1.5 {
            continue;
        }
        let d0 = smaller[i].binder_u4 - larger[i].binder_u4;
        let d1 = smaller[i + 1].binder_u4 - larger[i + 1].binder_u4;
        if (d0 > 0.0 && d1 <= 0.0) || (d0 < 0.0 && d1 >= 0.0) {
            sign_changes += 1;
        }
    }
    // Scan downward from the ordered side so we locate the definitive transition crossing into
    // U_4(N_large) > U_4(N_small) rather than a sub-sigma noise graze in the disordered tail.
    for i in (0..(smaller.len() - 1)).rev() {
        let b0 = smaller[i].beta_horiz;
        let b1 = smaller[i + 1].beta_horiz;
        if b0 < 0.5 || b1 > 1.5 {
            continue;
        }
        let d0 = smaller[i].binder_u4 - larger[i].binder_u4;
        let d1 = smaller[i + 1].binder_u4 - larger[i + 1].binder_u4;
        if d0 > 0.0 && d1 <= 0.0 && d0 != d1 {
            let denom = d0 - d1;
            let frac = d0 / denom;
            let crossing_beta = b0 + frac * (b1 - b0);
            let var_d0 =
                smaller[i].binder_u4_se.powi(2) + larger[i].binder_u4_se.powi(2);
            let var_d1 =
                smaller[i + 1].binder_u4_se.powi(2) + larger[i + 1].binder_u4_se.powi(2);
            let se_frac = (d1 * d1 * var_d0 + d0 * d0 * var_d1).sqrt() / (denom * denom);
            let se = (b1 - b0) * se_frac;
            let c1_0 = smaller[i].raw_susceptibility_n_m2;
            let c1_1 = smaller[i + 1].raw_susceptibility_n_m2;
            let c2_0 = larger[i].raw_susceptibility_n_m2;
            let c2_1 = larger[i + 1].raw_susceptibility_n_m2;
            let chi1 = c1_0 + frac * (c1_1 - c1_0);
            let chi2 = c2_0 + frac * (c2_1 - c2_0);
            let log_vol = ((n2 as f64) / (n1 as f64)).ln();
            let (gamma_over_d_nu, gamma_over_d_nu_se) = if chi1 > 0.0 && chi2 > 0.0 {
                let g_val = (chi2 / chi1).ln() / log_vol;
                let dg_dfrac = ((c2_1 - c2_0) / chi2 - (c1_1 - c1_0) / chi1) / log_vol;
                let dg_dc10 = -((1.0 - frac) / chi1) / log_vol;
                let dg_dc11 = -(frac / chi1) / log_vol;
                let dg_dc20 = ((1.0 - frac) / chi2) / log_vol;
                let dg_dc21 = (frac / chi2) / log_vol;
                let g_var = (dg_dfrac * se_frac).powi(2)
                    + (dg_dc10 * smaller[i].raw_susceptibility_n_m2_se).powi(2)
                    + (dg_dc11 * smaller[i + 1].raw_susceptibility_n_m2_se).powi(2)
                    + (dg_dc20 * larger[i].raw_susceptibility_n_m2_se).powi(2)
                    + (dg_dc21 * larger[i + 1].raw_susceptibility_n_m2_se).powi(2);
                (Some(g_val), Some(g_var.sqrt()))
            } else {
                (None, None)
            };
            return BinderCrossing {
                family: family.to_string(),
                smaller_volume: n1,
                larger_volume: n2,
                pair_label,
                bracket_found: true,
                sign_change_count_in_critical_window: sign_changes,
                crossing_beta: Some(crossing_beta),
                crossing_se: Some(se),
                delta_beta_vs_bp: Some(crossing_beta - beta_bp),
                susceptibility_gamma_over_d_nu: gamma_over_d_nu,
                susceptibility_gamma_over_d_nu_se: gamma_over_d_nu_se,
            };
        }
    }
    BinderCrossing {
        family: family.to_string(),
        smaller_volume: n1,
        larger_volume: n2,
        pair_label,
        bracket_found: false,
        sign_change_count_in_critical_window: sign_changes,
        crossing_beta: None,
        crossing_se: None,
        delta_beta_vs_bp: None,
        susceptibility_gamma_over_d_nu: None,
        susceptibility_gamma_over_d_nu_se: None,
    }
}

fn run_part_a(q128: &D4QuotientData, q256: &D4QuotientData, q648: &D4QuotientData) -> PartAResult {
    let rad_betas = compute_isometric_radial_betas();
    let beta_bp = solve_critical_horosphere_beta(24);
    let ir5_beta = rad_betas[SLAB_DEPTH_L5 - 1];
    let exact_free_leaf_dis = 1.0 - scaled_bessel_i(2, ir5_beta) / scaled_bessel_i(1, ir5_beta);

    let g_d4_128 = horosphere_from_d4(q128);
    let g_d4_256 = horosphere_from_d4(q256);
    let g_d4_648 = horosphere_from_d4(q648);
    let g_bp_128 = build_random_24_regular_bipartite(128, 0xaa12_8001);
    let g_bp_256 = build_random_24_regular_bipartite(256, 0xaa25_6001);
    let g_bp_648 = build_random_24_regular_bipartite(648, 0xaa64_8001);

    let complexes = [
        StripComplex::build(g_d4_128),
        StripComplex::build(g_d4_256),
        StripComplex::build(g_d4_648),
        StripComplex::build(g_bp_128),
        StripComplex::build(g_bp_256),
        StripComplex::build(g_bp_648),
    ];

    let overrelax_err =
        verify_overrelaxation_conservation(&complexes[0], &rad_betas, 0.87, BETA_UV_HOLONOMY, 0xa100_0999);

    let topology_audits: Vec<PartATopologyAudit> = complexes
        .iter()
        .enumerate()
        .map(|(idx, c)| PartATopologyAudit {
            label: c.graph.label.clone(),
            kind: c.graph.kind.clone(),
            site_count: c.graph.site_count,
            coordination: c.graph.coordination,
            horizontal_edge_count: c.graph.horizontal_edge_count,
            simple_edge_count: c.graph.simple_edge_count,
            parallel_two_cycle_count: c.graph.parallel_two_cycle_count,
            distinct_neighbors_per_site: c.graph.distinct_neighbors_per_site,
            root_triangle_count: c.graph.root_triangle_count,
            simple_triangle_count: c.graph.simple_triangle_count,
            local_gauge_invariance_error: verify_strip_local_gauge_invariance(
                c,
                &rad_betas,
                1.25,
                BETA_UV_HOLONOMY,
                0xa100_0010 + (idx as u64) * 97,
            ),
        })
        .collect();

    // Tight critical-window scan [0.83..0.895] plus exact free-leaf 0.0 and deep-ordered 2.50
    let beta_grid = vec![0.0, 0.83, 0.850, 0.859335, 0.868, 0.876, 0.884, 0.895, 2.50];

    let scan_complex = |c: &StripComplex, therm_crit: usize, meas_crit: usize, blocks_crit: usize, seed_base: u64| -> Vec<PartAScanPoint> {
        beta_grid
            .iter()
            .enumerate()
            .map(|(idx, &beta_h)| {
                let is_zero = beta_h == 0.0;
                let is_crit = (0.82..=0.90).contains(&beta_h);
                let therm = if is_zero {
                    8
                } else if is_crit {
                    therm_crit
                } else {
                    24
                };
                let meas = if is_zero {
                    40
                } else if is_crit {
                    meas_crit
                } else {
                    60
                };
                let overrelax = if is_zero { 0 } else if is_crit { 2 } else { 1 };
                let wolff = if is_zero { 0 } else if is_crit { 4 } else { 1 };
                let blocks = if is_crit { blocks_crit } else { 8 };
                simulate_strip_point(
                    c,
                    &rad_betas,
                    beta_h,
                    BETA_UV_HOLONOMY,
                    therm,
                    meas,
                    overrelax,
                    wolff,
                    blocks,
                    seed_base + (idx as u64) * 10_007,
                )
            })
            .collect()
    };

    let d4_128_rows = scan_complex(&complexes[0], 140, 400, 12, 0xa300_0000);
    let d4_256_rows = scan_complex(&complexes[1], 160, 480, 16, 0xa400_0000);
    let d4_648_rows = scan_complex(&complexes[2], 120, 320, 8, 0xa500_0000);
    let bp_128_rows = scan_complex(&complexes[3], 140, 400, 12, 0xa600_0000);
    let bp_256_rows = scan_complex(&complexes[4], 160, 480, 16, 0xa700_0000);
    let bp_648_rows = scan_complex(&complexes[5], 120, 320, 8, 0xa800_0000);

    let d4_binder_crossings = vec![
        extract_binder_crossing("LOOPY_D4_SIMPLE", &d4_128_rows, &d4_256_rows, beta_bp),
        extract_binder_crossing("LOOPY_D4_SIMPLE", &d4_256_rows, &d4_648_rows, beta_bp),
        extract_binder_crossing("LOOPY_D4_SIMPLE", &d4_128_rows, &d4_648_rows, beta_bp),
    ];
    let bipartite_binder_crossings = vec![
        extract_binder_crossing("RANDOM_REGULAR_BIPARTITE_CONTROL", &bp_128_rows, &bp_256_rows, beta_bp),
        extract_binder_crossing("RANDOM_REGULAR_BIPARTITE_CONTROL", &bp_256_rows, &bp_648_rows, beta_bp),
        extract_binder_crossing("RANDOM_REGULAR_BIPARTITE_CONTROL", &bp_128_rows, &bp_648_rows, beta_bp),
    ];
    let mut d4_vs_bipartite_comparisons = Vec::with_capacity(3);
    for (d4c, bpc) in d4_binder_crossings.iter().zip(bipartite_binder_crossings.iter()) {
        if let (Some(b_d4), Some(se_d4), Some(b_bp), Some(se_bp)) = (
            d4c.crossing_beta,
            d4c.crossing_se,
            bpc.crossing_beta,
            bpc.crossing_se,
        ) {
            let delta = b_d4 - b_bp;
            let comb_se = se_d4.hypot(se_bp);
            let z = if comb_se > 1e-15 { delta / comb_se } else { 0.0 };
            d4_vs_bipartite_comparisons.push(BinderShiftComparison {
                pair_label: d4c.pair_label.clone(),
                same_torus_shape_family: d4c.pair_label == "128v648",
                d4_crossing_beta: b_d4,
                d4_crossing_se: se_d4,
                bipartite_crossing_beta: b_bp,
                bipartite_crossing_se: se_bp,
                delta_d4_minus_bipartite: delta,
                combined_se: comb_se,
                z_sigma: z,
            });
        }
    }

    let all_rows = [
        &d4_128_rows,
        &d4_256_rows,
        &d4_648_rows,
        &bp_128_rows,
        &bp_256_rows,
        &bp_648_rows,
    ];
    let mut max_hot_cold = 0.0_f64;
    let mut max_bessel_res = 0.0_f64;
    for rows in all_rows {
        max_bessel_res = max_bessel_res
            .max(rows[0].horizontal_plaquette_u.abs())
            .max((rows[0].ir_radial_disorder_1_minus_u5 - exact_free_leaf_dis).abs());
        for r in rows {
            if (0.83..=0.905).contains(&r.beta_horiz) {
                max_hot_cold = max_hot_cold.max(r.hot_vs_cold_abs_m_diff);
            }
        }
    }

    // Congruent unwarped simple N = 128 D_4 control (all 2-cells carry beta_cell = 8.88)
    let congruent_betas = [BETA_UV_SHALLOW; SLAB_DEPTH_L5];
    let cong_gauge = verify_strip_local_gauge_invariance(
        &complexes[0],
        &congruent_betas,
        BETA_UV_SHALLOW,
        BETA_UV_HOLONOMY,
        0xa900_0001,
    );
    let cong_pt = simulate_strip_point(
        &complexes[0],
        &congruent_betas,
        BETA_UV_SHALLOW,
        BETA_UV_HOLONOMY,
        24,
        48,
        1,
        0,
        4,
        0xa900_0010,
    );

    PartAResult {
        beta_uv: BETA_UV_SHALLOW,
        warp_factor_w: 1.0 / (GOLDEN_RATIO_PHI * GOLDEN_RATIO_PHI),
        slab_depth_l5: SLAB_DEPTH_L5,
        bethe_peierls_beta_c_z24: beta_bp,
        exact_free_leaf_radial_disorder_ir5: exact_free_leaf_dis,
        overrelaxation_action_conservation_error: overrelax_err,
        topology_audits,
        beta_horiz_grid: beta_grid,
        d4_128_rows,
        d4_256_rows,
        d4_648_rows,
        bipartite_128_rows: bp_128_rows,
        bipartite_256_rows: bp_256_rows,
        bipartite_648_rows: bp_648_rows,
        d4_binder_crossings,
        bipartite_binder_crossings,
        d4_vs_bipartite_comparisons,
        max_hot_vs_cold_near_critical_diff: max_hot_cold,
        free_leaf_zero_horiz_bessel_residual_max: max_bessel_res,
        congruent_unwarped_d4_128_gauge_inv_error: cong_gauge,
        congruent_unwarped_d4_128_u_h: cong_pt.horizontal_plaquette_u,
        congruent_unwarped_d4_128_abs_m: cong_pt.abs_holonomy_m,
        congruent_unwarped_d4_128_radial_disorder: cong_pt.ir_radial_disorder_1_minus_u5,
        congruent_unwarped_d4_128_radial_disorder_se: cong_pt.ir_radial_disorder_se,
    }
}

// =================================================================================================
// SECTION 3. PART B: SIMPLE-4D-D_4 (N = 128, 256) DYNAMICAL SU(2)_L-GAUGED Spin(7) SMG PHASE AUDIT
// =================================================================================================

const YUKAWA_COUPLING: f64 = 1.0;
const CLUSTER_HOPPING: f64 = 1.0;
const CLUSTER_BETA_T: f64 = 2.0;
const LANDAU_GRADIENT_TOL: f64 = 4e-8;
const LANDAU_OMEGA: f64 = 1.5;

const OCTONION_CLIFFORD_PAIRS: [[(usize, usize); 4]; 7] = [
    [(1, 0), (3, 2), (5, 4), (6, 7)],
    [(2, 0), (1, 3), (6, 4), (7, 5)],
    [(3, 0), (2, 1), (7, 4), (5, 6)],
    [(4, 0), (1, 5), (2, 6), (3, 7)],
    [(5, 0), (4, 1), (2, 7), (6, 3)],
    [(6, 0), (7, 1), (4, 2), (3, 5)],
    [(7, 0), (1, 6), (5, 2), (4, 3)],
];

struct Spin7Basis {
    hop_e: Vec<C64>,
    hop_o: Vec<C64>,
    cay_e: Vec<C64>,
    cay_o: Vec<C64>,
    y0_e: Vec<C64>,
    y0_o: Vec<C64>,
    y1c_e: Vec<C64>,
    y1c_o: Vec<C64>,
    y1s_e: Vec<C64>,
    y1s_o: Vec<C64>,
}

fn apply_majorana_product(indices: &[usize], state: usize) -> (usize, C64) {
    let mut cur = state;
    let mut coeff = C64::new(1.0, 0.0);
    for &m_idx in indices.iter().rev() {
        let mode = m_idx >> 1;
        let is_y = (m_idx & 1) == 1;
        let lower_mask = (1usize << mode) - 1;
        let jw = if (cur & lower_mask).count_ones() & 1 == 0 {
            1.0
        } else {
            -1.0
        };
        let bit = (cur >> mode) & 1;
        let step = if is_y {
            C64::new(0.0, if bit == 0 { jw } else { -jw })
        } else {
            C64::new(jw, 0.0)
        };
        coeff *= step;
        cur ^= 1usize << mode;
    }
    (cur, coeff)
}

fn build_spin7_basis() -> Spin7Basis {
    let mut gammas = vec![[0i32; 64]; 7];
    for (k, pairs) in OCTONION_CLIFFORD_PAIRS.iter().enumerate() {
        for &(a, b) in pairs {
            gammas[k][a * 8 + b] = 1;
            gammas[k][b * 8 + a] = -1;
        }
    }
    let mut quartets = Vec::new();
    for a in 0..8 {
        for b in (a + 1)..8 {
            for c in (b + 1)..8 {
                for d in (c + 1)..8 {
                    let mut sum = 0i32;
                    for g in &gammas {
                        sum += g[a * 8 + b] * g[c * 8 + d]
                            + g[a * 8 + c] * g[d * 8 + b]
                            + g[a * 8 + d] * g[b * 8 + c];
                    }
                    if sum == 3 || sum == -3 {
                        quartets.push(([a, b, c, d], if sum == 3 { -1.0 } else { 1.0 }));
                    }
                }
            }
        }
    }
    assert_eq!(quartets.len(), 14, "Expected exactly 14 Spin(7) Cayley quartets");

    let mut parity_slot = [0usize; 256];
    let mut ev = 0usize;
    let mut od = 0usize;
    for s in 0..256usize {
        if (s.count_ones() & 1) == 0 {
            parity_slot[s] = ev;
            ev += 1;
        } else {
            parity_slot[s] = od;
            od += 1;
        }
    }
    let dim = 128usize;
    let len = dim * dim;
    let add_term = |me: &mut [C64], mo: &mut [C64], indices: &[usize], coeff: C64| {
        for s in 0..256usize {
            let (ns, v) = apply_majorana_product(indices, s);
            let prod = coeff * v;
            if prod.re == 0.0 && prod.im == 0.0 {
                continue;
            }
            let r = parity_slot[ns];
            let c = parity_slot[s];
            if (s.count_ones() & 1) == 0 {
                me[r * dim + c] += prod;
            } else {
                mo[r * dim + c] += prod;
            }
        }
    };

    let mut hop_e = vec![C64::new(0.0, 0.0); len];
    let mut hop_o = vec![C64::new(0.0, 0.0); len];
    for f in 0..8 {
        add_term(&mut hop_e, &mut hop_o, &[f, 8 + f], C64::new(0.0, 1.0));
    }

    let mut cay_e = vec![C64::new(0.0, 0.0); len];
    let mut cay_o = vec![C64::new(0.0, 0.0); len];
    for off in [0usize, 8] {
        for &(q, sgn) in &quartets {
            add_term(
                &mut cay_e,
                &mut cay_o,
                &[off + q[0], off + q[1], off + q[2], off + q[3]],
                C64::new(sgn, 0.0),
            );
        }
    }

    let mut y0_e = vec![C64::new(0.0, 0.0); len];
    let mut y0_o = vec![C64::new(0.0, 0.0); len];
    let mut y1c_e = vec![C64::new(0.0, 0.0); len];
    let mut y1c_o = vec![C64::new(0.0, 0.0); len];
    let mut y1s_e = vec![C64::new(0.0, 0.0); len];
    let mut y1s_o = vec![C64::new(0.0, 0.0); len];
    for &(a, b) in &OCTONION_CLIFFORD_PAIRS[3] {
        add_term(&mut y0_e, &mut y0_o, &[a, b], C64::new(0.0, 1.0));
        add_term(&mut y1c_e, &mut y1c_o, &[8 + a, 8 + b], C64::new(0.0, 1.0));
    }
    for &(a, b) in &OCTONION_CLIFFORD_PAIRS[4] {
        add_term(&mut y1s_e, &mut y1s_o, &[8 + a, 8 + b], C64::new(0.0, 1.0));
    }

    Spin7Basis {
        hop_e,
        hop_o,
        cay_e,
        cay_o,
        y0_e,
        y0_o,
        y1c_e,
        y1c_o,
        y1s_e,
        y1s_o,
    }
}

struct Spin7Profile {
    cosines: Vec<f64>,
    haar_weights: Vec<f64>,
    log_trace: Vec<f64>,
    interp_angles: Vec<f64>,
    interp_log_trace: Vec<f64>,
    interp_mirror_gap: Vec<f64>,
    interp_delta_smg: Vec<f64>,
}

fn solve_two_site_cluster(basis: &Spin7Basis, c: f64, s: f64, g4f: f64) -> (f64, f64, f64) {
    let dim = 128usize;
    let len = dim * dim;
    let c1_cos = -YUKAWA_COUPLING * c;
    let c1_sin = -YUKAWA_COUPLING * s;
    let mut he = vec![C64::new(0.0, 0.0); len];
    let mut ho = vec![C64::new(0.0, 0.0); len];
    for i in 0..len {
        he[i] = basis.hop_e[i] * CLUSTER_HOPPING - basis.cay_e[i] * g4f
            + basis.y0_e[i] * YUKAWA_COUPLING
            + basis.y1c_e[i] * c1_cos
            + basis.y1s_e[i] * c1_sin;
        ho[i] = basis.hop_o[i] * CLUSTER_HOPPING - basis.cay_o[i] * g4f
            + basis.y0_o[i] * YUKAWA_COUPLING
            + basis.y1c_o[i] * c1_cos
            + basis.y1s_o[i] * c1_sin;
    }
    let (ev_e, _, _) = hermitian_eig(&he, dim);
    let (ev_o, _, _) = hermitian_eig(&ho, dim);
    let ground = ev_e[0].min(ev_o[0]);
    let mut trace = 0.0_f64;
    for i in 0..dim {
        trace += (-CLUSTER_BETA_T * (ev_e[i] - ground)).exp();
        trace += (-CLUSTER_BETA_T * (ev_o[i] - ground)).exp();
    }
    (
        ev_o[0] - ev_e[0],
        ev_e[1] - ev_e[0],
        -CLUSTER_BETA_T * ground + trace.ln(),
    )
}

fn build_spin7_profile(basis: &Spin7Basis, g4f: f64, n_quad: usize) -> Spin7Profile {
    let (nodes, weights) = gauss_legendre_rule(n_quad);
    let mut angles = Vec::with_capacity(n_quad + 2);
    angles.push(0.0);
    for &t in &nodes {
        angles.push(0.5 * PI * (t + 1.0));
    }
    angles.push(PI);

    let solved: Vec<(f64, f64, f64)> = angles
        .par_iter()
        .map(|&theta| solve_two_site_cluster(basis, theta.cos(), theta.sin(), g4f))
        .collect();

    let mut cosines = Vec::with_capacity(n_quad);
    let mut haar_weights = Vec::with_capacity(n_quad);
    let mut log_trace = Vec::with_capacity(n_quad);
    for i in 0..n_quad {
        let theta = angles[i + 1];
        cosines.push(theta.cos());
        haar_weights.push(weights[i] * theta.sin().powi(2));
        log_trace.push(solved[i + 1].2);
    }

    Spin7Profile {
        cosines,
        haar_weights,
        log_trace,
        interp_angles: angles,
        interp_log_trace: solved.iter().map(|r| r.2).collect(),
        interp_mirror_gap: solved.iter().map(|r| r.0).collect(),
        interp_delta_smg: solved.iter().map(|r| r.1).collect(),
    }
}

impl Spin7Profile {
    #[inline]
    fn eval(&self, cosine: f64) -> (f64, f64, f64) {
        let valid = require_valid_cosine(cosine, "Spin7Profile::eval");
        let theta = valid.acos();
        let cnt = self.interp_angles.len();
        if theta <= 0.0 {
            return (
                self.interp_log_trace[0],
                self.interp_mirror_gap[0],
                self.interp_delta_smg[0],
            );
        }
        if theta >= PI {
            return (
                self.interp_log_trace[cnt - 1],
                self.interp_mirror_gap[cnt - 1],
                self.interp_delta_smg[cnt - 1],
            );
        }
        let mut lo = 0usize;
        let mut hi = cnt - 1;
        while hi - lo > 1 {
            let mid = (lo + hi) >> 1;
            if self.interp_angles[mid] <= theta {
                lo = mid;
            } else {
                hi = mid;
            }
        }
        let start = lo.saturating_sub(1).min(cnt - 4);
        let mut lt = 0.0_f64;
        let mut mg = 0.0_f64;
        let mut ds = 0.0_f64;
        for i in 0..4 {
            let xi = self.interp_angles[start + i];
            let mut w = 1.0_f64;
            for j in 0..4 {
                if i != j {
                    let xj = self.interp_angles[start + j];
                    w *= (theta - xj) / (xi - xj);
                }
            }
            lt += w * self.interp_log_trace[start + i];
            mg += w * self.interp_mirror_gap[start + i];
            ds += w * self.interp_delta_smg[start + i];
        }
        (lt, mg, ds)
    }

    fn exact_zero_beta_link_overlap(&self, beta_bond: f64, fermion_weight: f64) -> f64 {
        let mut max_log = f64::NEG_INFINITY;
        let logs: Vec<f64> = (0..self.cosines.len())
            .map(|i| {
                let v = beta_bond * self.cosines[i] + fermion_weight * self.log_trace[i];
                if v > max_log {
                    max_log = v;
                }
                v
            })
            .collect();
        let mut z_sum = 0.0_f64;
        let mut c_sum = 0.0_f64;
        for i in 0..self.cosines.len() {
            let w = self.haar_weights[i] * (logs[i] - max_log).exp();
            z_sum += w;
            c_sum += w * self.cosines[i];
        }
        c_sum / z_sum
    }
}

struct BfsTree {
    order: Vec<usize>,
    parent: Vec<usize>,
    edge: Vec<usize>,
    dir: Vec<i8>,
}

struct SimpleD4GaugeLattice {
    label: String,
    site_count: usize,
    edges: Vec<(usize, usize)>,
    neighbors: Vec<Vec<(usize, usize)>>, // (nbr_site, edge_idx)
    triangles: Vec<(usize, i8, usize, i8, usize, i8)>,
    incident_tris: Vec<Vec<usize>>,
    staggered_modes: Vec<Vec<f64>>,
    bfs_trees: Vec<BfsTree>,
    z2_cuts: Vec<Vec<usize>>,
}

impl SimpleD4GaugeLattice {
    fn from_quotient(q: &D4QuotientData) -> Self {
        assert_eq!(
            q.parallel_two_cycle_count, 0,
            "Part B requires strictly simple 2-cycle-free D_4 quotients"
        );
        let n = q.site_count;
        let edges: Vec<(usize, usize)> = q
            .edges
            .iter()
            .map(|&(a, b, m)| {
                assert_eq!(m, 1, "Expected unit edge multiplicity on simple D_4");
                (a, b)
            })
            .collect();
        let mut neighbors = vec![Vec::with_capacity(24); n];
        for (e_idx, &(a, b)) in edges.iter().enumerate() {
            neighbors[a].push((b, e_idx));
            neighbors[b].push((a, e_idx));
        }
        let mut incident_tris = vec![Vec::with_capacity(8); edges.len()];
        let mut triangles = Vec::with_capacity(q.triangles.len());
        for &(eab, dab, ebc, dbc, eca, dca, m) in &q.triangles {
            assert_eq!(m, 1, "Expected unit triangle multiplicity on simple D_4");
            let tid = triangles.len();
            triangles.push((eab, dab, ebc, dbc, eca, dca));
            incident_tris[eab].push(tid);
            incident_tris[ebc].push(tid);
            incident_tris[eca].push(tid);
        }
        for (e_idx, inc) in incident_tris.iter().enumerate() {
            assert_eq!(
                inc.len(),
                8,
                "Edge {e_idx} on {} has {} incident triangles != 8",
                q.label,
                inc.len()
            );
        }

        // Exact 6 staggered AF modes (-1)^{x_mu + x_nu}
        let mut staggered_modes = Vec::with_capacity(6);
        for mu in 0..4 {
            for nu in (mu + 1)..4 {
                let pat: Vec<f64> = q
                    .coords
                    .iter()
                    .map(|c| if ((c[mu] + c[nu]) & 1) == 0 { 1.0 } else { -1.0 })
                    .collect();
                // Verify exact eigenvalue -8 on D_4
                let mut rayleigh = 0.0_f64;
                for s in 0..n {
                    let ns: f64 = neighbors[s].iter().map(|&(nb, _)| pat[nb]).sum();
                    rayleigh += pat[s] * ns;
                }
                assert!(
                    ((rayleigh / (n as f64)) + 8.0).abs() < 1e-12,
                    "Staggered AF mode Rayleigh quotient != -8 on {}",
                    q.label
                );
                staggered_modes.push(pat);
            }
        }

        // Deterministic BFS shortest-path parallel transport trees rooted at every site
        let mut bfs_trees = Vec::with_capacity(n);
        for root in 0..n {
            let mut visited = vec![false; n];
            let mut order = Vec::with_capacity(n);
            let mut parent = vec![0usize; n];
            let mut edge = vec![0usize; n];
            let mut dir = vec![0i8; n];
            visited[root] = true;
            order.push(root);
            let mut head = 0usize;
            while head < order.len() {
                let cur = order[head];
                head += 1;
                for &(nxt, e_idx) in &neighbors[cur] {
                    if visited[nxt] {
                        continue;
                    }
                    visited[nxt] = true;
                    let slot = order.len();
                    order.push(nxt);
                    parent[slot] = cur;
                    edge[slot] = e_idx;
                    dir[slot] = if edges[e_idx].0 == cur { 1 } else { -1 };
                }
            }
            assert_eq!(order.len(), n);
            bfs_trees.push(BfsTree {
                order,
                parent,
                edge,
                dir,
            });
        }

        Self {
            label: q.label.clone(),
            site_count: n,
            edges,
            neighbors,
            triangles,
            incident_tris,
            staggered_modes,
            bfs_trees,
            z2_cuts: q.z2_cuts.clone(),
        }
    }
}

#[inline]
fn signed_quat(u: Quat, dir: i8) -> Quat {
    if dir >= 0 {
        u
    } else {
        u.conj()
    }
}

#[inline]
fn gauged_edge_overlap(lat: &SimpleD4GaugeLattice, rotors: &[Quat], links: &[Quat], e_idx: usize) -> f64 {
    let (a, b) = lat.edges[e_idx];
    rotors[a].dot(links[e_idx].mul(rotors[b]))
}

fn compute_landau_susceptibilities(
    lat: &SimpleD4GaugeLattice,
    rotors: &[Quat],
    links: &[Quat],
    is_quenched: bool,
) -> (f64, f64, f64, usize) {
    let n = lat.site_count;
    let mut max_grad = 0.0_f64;
    let mut sweeps_used = 0usize;
    let rotated: Vec<Quat> = if is_quenched {
        rotors.to_vec()
    } else {
        let mut g = vec![Quat::ID; n];
        let site_sum = |site: usize, g_arr: &[Quat]| -> Quat {
            let mut s = Quat::new(0.0, 0.0, 0.0, 0.0);
            for &(nbr, e_idx) in &lat.neighbors[site] {
                let u_sign = if lat.edges[e_idx].0 == site { -1i8 } else { 1i8 };
                let prod = g_arr[nbr].mul(signed_quat(links[e_idx], u_sign));
                s = s.add_scaled(prod, 1.0);
            }
            s
        };
        let eval_max_grad = |g_arr: &[Quat]| -> f64 {
            let mut gm = 0.0_f64;
            for site in 0..n {
                let s = site_sum(site, g_arr);
                let d = g_arr[site].mul(s.conj());
                let gn = (d.a1 * d.a1 + d.a2 * d.a2 + d.a3 * d.a3).sqrt() / 24.0;
                if gn > gm {
                    gm = gn;
                }
            }
            gm
        };

        for sweep in 1..=800 {
            sweeps_used = sweep;
            let omega = if sweep <= 2 { 1.0 } else { LANDAU_OMEGA };
            for site in 0..n {
                let s = site_sum(site, &g);
                let sn = s.norm();
                if sn > 1e-12 {
                    let target = Quat::new(s.a0 / sn, s.a1 / sn, s.a2 / sn, s.a3 / sn);
                    if omega == 1.0 {
                        g[site] = target;
                    } else {
                        let o = g[site];
                        let h = target.mul(o.conj());
                        let sin_t = (h.a1 * h.a1 + h.a2 * h.a2 + h.a3 * h.a3).sqrt();
                        if h.a0 <= 0.0 || sin_t < 1e-15 {
                            g[site] = target;
                        } else {
                            let theta = sin_t.atan2(h.a0);
                            let ot = omega * theta;
                            let sc = ot.sin() / sin_t;
                            let ho = Quat::new(ot.cos(), h.a1 * sc, h.a2 * sc, h.a3 * sc);
                            g[site] = ho.mul(o).normalize();
                        }
                    }
                }
            }
            if sweep >= 4 && ((sweep & 1) == 0 || sweep == 800) {
                max_grad = eval_max_grad(&g);
                if max_grad < LANDAU_GRADIENT_TOL {
                    break;
                }
            }
        }
        if max_grad >= LANDAU_GRADIENT_TOL {
            for polish in 1..=12_000 {
                sweeps_used += 1;
                for site in 0..n {
                    let s = site_sum(site, &g);
                    let sn = s.norm();
                    if sn > 1e-12 {
                        g[site] = Quat::new(s.a0 / sn, s.a1 / sn, s.a2 / sn, s.a3 / sn);
                    }
                }
                if polish % 20 == 0 || polish == 12_000 {
                    max_grad = eval_max_grad(&g);
                    if max_grad < LANDAU_GRADIENT_TOL {
                        break;
                    }
                }
            }
        }
        (0..n).map(|s| g[s].mul(rotors[s])).collect()
    };

    let mut m = Quat::new(0.0, 0.0, 0.0, 0.0);
    for &r in &rotated {
        m = m.add_scaled(r, 1.0);
    }
    let chi_l = (m.a0 * m.a0 + m.a1 * m.a1 + m.a2 * m.a2 + m.a3 * m.a3) / (n as f64);

    let mut six_sum = 0.0_f64;
    for pat in &lat.staggered_modes {
        let mut q = Quat::new(0.0, 0.0, 0.0, 0.0);
        for s in 0..n {
            q = q.add_scaled(rotated[s], pat[s]);
        }
        six_sum += (q.a0 * q.a0 + q.a1 * q.a1 + q.a2 * q.a2 + q.a3 * q.a3) / (n as f64);
    }
    (chi_l, six_sum / 6.0, max_grad, sweeps_used)
}

struct GaugedObs {
    action: f64,
    plaq: f64,
    link_overlap: f64,
    chi_gauge: f64,
    chi_stag_gauge: f64,
    chi_landau: f64,
    chi_stag_landau: f64,
    landau_grad: f64,
    landau_sweeps: usize,
    mirror_gap: f64,
    delta_smg: f64,
}

fn compute_gauged_obs(
    lat: &SimpleD4GaugeLattice,
    rotors: &[Quat],
    links: &[Quat],
    profile: &Spin7Profile,
    beta_rotor: f64,
    beta_gauge: f64,
    compute_bfs_chi: bool,
) -> GaugedObs {
    let mut plaq_sum = 0.0_f64;
    for &(eab, dab, ebc, dbc, eca, dca) in &lat.triangles {
        let a = signed_quat(links[eab], dab);
        let b = signed_quat(links[ebc], dbc);
        let c = signed_quat(links[eca], dca);
        plaq_sum += a.mul(b).mul(c).a0;
    }
    let plaq = plaq_sum / (lat.triangles.len() as f64);
    let mut action = if beta_gauge.is_finite() {
        -beta_gauge * plaq_sum
    } else {
        0.0
    };
    let mut ov_sum = 0.0_f64;
    let mut mg_sum = 0.0_f64;
    let mut ds_sum = 0.0_f64;
    for e_idx in 0..lat.edges.len() {
        let ov = gauged_edge_overlap(lat, rotors, links, e_idx);
        let (lt, mg, ds) = profile.eval(ov);
        action -= 0.25 * beta_rotor * ov + (1.0 / 24.0) * lt;
        ov_sum += ov;
        mg_sum += mg;
        ds_sum += ds;
    }

    let n = lat.site_count;
    let (chi_gauge, chi_stag_gauge) = if compute_bfs_chi {
        let mut cg = 0.0_f64;
        let mut csg = 0.0_f64;
        let mut trans = vec![Quat::ID; n];
        let mut trot = vec![Quat::ID; n];
        // Average over all N roots (deterministic, exact local gauge invariance!)
        for root in 0..n {
            let tree = &lat.bfs_trees[root];
            trans[root] = Quat::ID;
            trot[root] = rotors[root];
            for slot in 1..n {
                let child = tree.order[slot];
                let par = tree.parent[slot];
                let t = trans[par].mul(signed_quat(links[tree.edge[slot]], tree.dir[slot]));
                trans[child] = t;
                trot[child] = t.mul(rotors[child]);
            }
            let mut m = Quat::new(0.0, 0.0, 0.0, 0.0);
            for &r in &trot {
                m = m.add_scaled(r, 1.0);
            }
            cg += (m.a0 * m.a0 + m.a1 * m.a1 + m.a2 * m.a2 + m.a3 * m.a3) / (n as f64);
            let mut six = 0.0_f64;
            for pat in &lat.staggered_modes {
                let mut q = Quat::new(0.0, 0.0, 0.0, 0.0);
                for s in 0..n {
                    q = q.add_scaled(trot[s], pat[s]);
                }
                six += (q.a0 * q.a0 + q.a1 * q.a1 + q.a2 * q.a2 + q.a3 * q.a3) / (n as f64);
            }
            csg += six / 6.0;
        }
        (cg / (n as f64), csg / (n as f64))
    } else {
        (0.0, 0.0)
    };

    let (chi_l, chi_sl, grad, sweeps) =
        compute_landau_susceptibilities(lat, rotors, links, !beta_gauge.is_finite());

    GaugedObs {
        action,
        plaq,
        link_overlap: ov_sum / (lat.edges.len() as f64),
        chi_gauge,
        chi_stag_gauge,
        chi_landau: chi_l,
        chi_stag_landau: chi_sl,
        landau_grad: grad,
        landau_sweeps: sweeps,
        mirror_gap: mg_sum / (lat.edges.len() as f64),
        delta_smg: ds_sum / (lat.edges.len() as f64),
    }
}

fn sweep_gauged_smg(
    lat: &SimpleD4GaugeLattice,
    rotors: &mut [Quat],
    links: &mut [Quat],
    profile: &Spin7Profile,
    beta_rotor: f64,
    beta_gauge: f64,
    proposal_scale: f64,
    rng: &mut Xoshiro128StarStar,
) {
    let is_quenched = !beta_gauge.is_finite();
    if !is_quenched {
        for e_idx in 0..lat.edges.len() {
            let (a, b) = lat.edges[e_idx];
            let beta_bond = 0.25 * beta_rotor;
            let fermion_w = 1.0 / 24.0;
            let mut st = Quat::new(0.0, 0.0, 0.0, 0.0);
            if beta_gauge > 0.0 {
                for &tid in &lat.incident_tris[e_idx] {
                    let (eab, dab, ebc, dbc, eca, dca) = lat.triangles[tid];
                    let (f_e, f_s, s_e, s_s, self_s) = if eab == e_idx {
                        (ebc, dbc, eca, dca, dab)
                    } else if ebc == e_idx {
                        (eca, dca, eab, dab, dbc)
                    } else {
                        (eab, dab, ebc, dbc, dca)
                    };
                    let prod = signed_quat(links[f_e], f_s).mul(signed_quat(links[s_e], s_s));
                    st = st.add_scaled(signed_quat(prod, self_s), beta_gauge);
                }
            }
            if beta_bond != 0.0 {
                let rst = rotors[b].mul(rotors[a].conj());
                st = st.add_scaled(rst, beta_bond);
            }
            let old_f = fermion_w * profile.eval(gauged_edge_overlap(lat, rotors, links, e_idx)).0;
            let old_u = links[e_idx];
            links[e_idx] = sample_su2_from_staple(st, rng);
            let new_f = fermion_w * profile.eval(gauged_edge_overlap(lat, rotors, links, e_idx)).0;
            if new_f < old_f && rng.next_open_unit().ln() >= new_f - old_f {
                links[e_idx] = old_u;
            }
        }
        // Exact Z_2 Polyakov-loop tunneling along all 4 axes
        for cut in &lat.z2_cuts {
            let mut dw = 0.0_f64;
            for &e_idx in cut {
                let ov = gauged_edge_overlap(lat, rotors, links, e_idx);
                let old_f = profile.eval(ov).0;
                let new_f = profile.eval(-ov).0;
                dw += 0.25 * beta_rotor * (-2.0 * ov) + (1.0 / 24.0) * (new_f - old_f);
            }
            if dw >= 0.0 || rng.next_open_unit().ln() < dw {
                for &e_idx in cut {
                    links[e_idx] = links[e_idx].neg();
                }
            }
        }
    }

    for site in 0..lat.site_count {
        let mut old_w = 0.0_f64;
        for &(_, e_idx) in &lat.neighbors[site] {
            let ov = gauged_edge_overlap(lat, rotors, links, e_idx);
            old_w += 0.25 * beta_rotor * ov + (1.0 / 24.0) * profile.eval(ov).0;
        }
        let old_r = rotors[site];
        rotors[site] = Quat::new(
            old_r.a0 + proposal_scale * rng.next_standard_normal(),
            old_r.a1 + proposal_scale * rng.next_standard_normal(),
            old_r.a2 + proposal_scale * rng.next_standard_normal(),
            old_r.a3 + proposal_scale * rng.next_standard_normal(),
        )
        .normalize();
        let mut new_w = 0.0_f64;
        for &(_, e_idx) in &lat.neighbors[site] {
            let ov = gauged_edge_overlap(lat, rotors, links, e_idx);
            new_w += 0.25 * beta_rotor * ov + (1.0 / 24.0) * profile.eval(ov).0;
        }
        if new_w < old_w && rng.next_open_unit().ln() >= new_w - old_w {
            rotors[site] = old_r;
        }
    }
}

#[derive(Clone, Debug, Serialize)]
struct PartBGaugeInvAudit {
    label: String,
    site_count: usize,
    simple_edge_count: usize,
    simple_triangle_count: usize,
    parallel_two_cycle_count: usize,
    action_error: f64,
    link_overlap_error: f64,
    plaquette_error: f64,
    chi_gauge_error: f64,
    chi_stag_gauge_error: f64,
}

#[derive(Clone, Debug, Serialize)]
struct PartBGribovAudit {
    label: String,
    site_count: usize,
    beta_gauge: f64,
    orbit_copies: usize,
    max_landau_grad: f64,
    max_landau_sweeps: usize,
    chi_landau_orbit_spread: f64,
    chi_stag_landau_orbit_spread: f64,
    strict_gauge_inv_diff: f64,
}

#[derive(Clone, Debug, Serialize)]
struct PartBVolumePoint {
    site_count: usize,
    mean_plaquette: f64,
    link_higgs_overlap: f64,
    link_higgs_overlap_se: f64,
    chi_gauge: f64,
    chi_stag_gauge: f64,
    chi_landau: f64,
    chi_landau_se: f64,
    chi_stag_landau: f64,
    chi_stag_landau_se: f64,
    max_landau_grad: f64,
    hot_vs_cold_link_overlap_diff: f64,
    hot_vs_cold_chi_landau_rel_diff: f64,
    hot_vs_cold_chi_stag_landau_rel_diff: f64,
    mean_mirror_gap: f64,
    mean_delta_smg: f64,
    exact_zero_beta_overlap: Option<f64>,
    zero_beta_z_score: Option<f64>,
}

#[derive(Clone, Debug, Serialize)]
struct PartBFssRow {
    regime_label: String,
    beta_rotor: f64,
    four_fermion_g: f64,
    beta_gauge_label: String,
    beta_gauge_finite: Option<f64>,
    volume_128: PartBVolumePoint,
    volume_256: PartBVolumePoint,
    alpha_chi_landau_128_to_256: f64,
    alpha_chi_stag_landau_128_to_256: f64,
    verdict: String,
}

#[derive(Clone, Debug, Serialize)]
struct PartBResult {
    gauge_invariance_audits: Vec<PartBGaugeInvAudit>,
    gribov_orbit_audits: Vec<PartBGribovAudit>,
    max_zero_beta_abs_residual: f64,
    max_zero_beta_z_score: f64,
    max_landau_grad_all_runs: f64,
    max_hot_vs_cold_smg_link_overlap_diff: f64,
    max_hot_vs_cold_smg_chi_rel_diff: f64,
    fss_rows: Vec<PartBFssRow>,
}

fn verify_simple_d4_local_gauge_inv(
    lat: &SimpleD4GaugeLattice,
    profile: &Spin7Profile,
    seed: u64,
) -> PartBGaugeInvAudit {
    let mut rng = Xoshiro128StarStar::new(seed);
    let rotors: Vec<Quat> = (0..lat.site_count)
        .map(|_| sample_haar_su2_xoshiro(&mut rng))
        .collect();
    let links: Vec<Quat> = (0..lat.edges.len())
        .map(|_| sample_haar_su2_xoshiro(&mut rng))
        .collect();
    let gauge: Vec<Quat> = (0..lat.site_count)
        .map(|_| sample_haar_su2_xoshiro(&mut rng))
        .collect();

    let before = compute_gauged_obs(lat, &rotors, &links, profile, 0.25, 2.0, true);
    let rotors_p: Vec<Quat> = (0..lat.site_count)
        .map(|s| gauge[s].mul(rotors[s]))
        .collect();
    let links_p: Vec<Quat> = (0..lat.edges.len())
        .map(|e| {
            let (a, b) = lat.edges[e];
            gauge[a].mul(links[e]).mul(gauge[b].conj())
        })
        .collect();
    let after = compute_gauged_obs(lat, &rotors_p, &links_p, profile, 0.25, 2.0, true);

    PartBGaugeInvAudit {
        label: lat.label.clone(),
        site_count: lat.site_count,
        simple_edge_count: lat.edges.len(),
        simple_triangle_count: lat.triangles.len(),
        parallel_two_cycle_count: 0,
        action_error: (after.action - before.action).abs() / before.action.abs().max(1.0),
        link_overlap_error: (after.link_overlap - before.link_overlap).abs(),
        plaquette_error: (after.plaq - before.plaq).abs(),
        chi_gauge_error: (after.chi_gauge - before.chi_gauge).abs(),
        chi_stag_gauge_error: (after.chi_stag_gauge - before.chi_stag_gauge).abs(),
    }
}

fn run_gribov_orbit_audit(
    lat: &SimpleD4GaugeLattice,
    profile: &Spin7Profile,
    beta_gauge: f64,
    seed: u64,
) -> PartBGribovAudit {
    let mut rng = Xoshiro128StarStar::new(seed);
    let mut rotors: Vec<Quat> = (0..lat.site_count)
        .map(|_| sample_haar_su2_xoshiro(&mut rng))
        .collect();
    let mut links: Vec<Quat> = (0..lat.edges.len())
        .map(|_| sample_haar_su2_xoshiro(&mut rng))
        .collect();
    for _ in 0..24 {
        sweep_gauged_smg(lat, &mut rotors, &mut links, profile, 0.0, beta_gauge, 1.2, &mut rng);
    }
    let base = compute_gauged_obs(lat, &rotors, &links, profile, 0.0, beta_gauge, true);
    let mut chi_l_vals = vec![base.chi_landau];
    let mut chi_sl_vals = vec![base.chi_stag_landau];
    let mut max_grad = base.landau_grad;
    let mut max_sweeps = base.landau_sweeps;
    let mut strict_diff = 0.0_f64;

    for _ in 0..4 {
        let gauge: Vec<Quat> = (0..lat.site_count)
            .map(|_| sample_haar_su2_xoshiro(&mut rng))
            .collect();
        let rp: Vec<Quat> = (0..lat.site_count)
            .map(|s| gauge[s].mul(rotors[s]))
            .collect();
        let lp: Vec<Quat> = (0..lat.edges.len())
            .map(|e| {
                let (a, b) = lat.edges[e];
                gauge[a].mul(links[e]).mul(gauge[b].conj())
            })
            .collect();
        let obs = compute_gauged_obs(lat, &rp, &lp, profile, 0.0, beta_gauge, true);
        chi_l_vals.push(obs.chi_landau);
        chi_sl_vals.push(obs.chi_stag_landau);
        max_grad = max_grad.max(obs.landau_grad);
        max_sweeps = max_sweeps.max(obs.landau_sweeps);
        strict_diff = strict_diff
            .max((obs.chi_gauge - base.chi_gauge).abs())
            .max((obs.chi_stag_gauge - base.chi_stag_gauge).abs());
    }
    let spread = |v: &[f64]| {
        v.iter().copied().fold(f64::NEG_INFINITY, f64::max)
            - v.iter().copied().fold(f64::INFINITY, f64::min)
    };
    PartBGribovAudit {
        label: lat.label.clone(),
        site_count: lat.site_count,
        beta_gauge,
        orbit_copies: 5,
        max_landau_grad: max_grad,
        max_landau_sweeps: max_sweeps,
        chi_landau_orbit_spread: spread(&chi_l_vals),
        chi_stag_landau_orbit_spread: spread(&chi_sl_vals),
        strict_gauge_inv_diff: strict_diff,
    }
}

fn simulate_gauged_smg_point(
    lat: &SimpleD4GaugeLattice,
    profile: &Spin7Profile,
    beta_rotor: f64,
    beta_gauge: f64,
    therm: usize,
    meas: usize,
    seed: u64,
) -> PartBVolumePoint {
    let blocks = if beta_gauge == 0.0 { 8 } else { 6 };
    let is_quenched = !beta_gauge.is_finite();
    let proposal_scale = if beta_rotor.abs() > 1.5 {
        0.65
    } else if beta_rotor > 0.2 {
        0.85
    } else {
        1.4
    };

    let block_out: Vec<(bool, f64, f64, f64, f64, f64, f64, f64, f64, f64)> = (0..blocks)
        .into_par_iter()
        .map(|b_idx| {
            let is_hot = (b_idx & 1) == 1;
            let mut rng =
                Xoshiro128StarStar::new(seed.wrapping_add(((b_idx + 1) as u64).wrapping_mul(65_537)));
            let mut rotors = if !is_hot {
                if beta_rotor < -1.0 {
                    // Seed AF cold start in an actual staggered AF Néel ground state (-1)^{x_0 + x_1} * I
                    (0..lat.site_count)
                        .map(|s| Quat::new(lat.staggered_modes[0][s], 0.0, 0.0, 0.0))
                        .collect()
                } else {
                    vec![Quat::ID; lat.site_count]
                }
            } else {
                (0..lat.site_count)
                    .map(|_| sample_haar_su2_xoshiro(&mut rng))
                    .collect()
            };
            let mut links = if is_quenched || !is_hot {
                vec![Quat::ID; lat.edges.len()]
            } else {
                (0..lat.edges.len())
                    .map(|_| sample_haar_su2_xoshiro(&mut rng))
                    .collect()
            };

            for _ in 0..therm {
                sweep_gauged_smg(
                    lat,
                    &mut rotors,
                    &mut links,
                    profile,
                    beta_rotor,
                    beta_gauge,
                    proposal_scale,
                    &mut rng,
                );
            }

            let mut p_sum = 0.0_f64;
            let mut o_sum = 0.0_f64;
            let mut cg_sum = 0.0_f64;
            let mut csg_sum = 0.0_f64;
            let mut cl_sum = 0.0_f64;
            let mut csl_sum = 0.0_f64;
            let mut mg_sum = 0.0_f64;
            let mut ds_sum = 0.0_f64;
            let mut max_grad = 0.0_f64;
            let mut n_bfs = 0usize;
            let mut n_meas = 0usize;

            for m_step in 0..meas {
                sweep_gauged_smg(
                    lat,
                    &mut rotors,
                    &mut links,
                    profile,
                    beta_rotor,
                    beta_gauge,
                    proposal_scale,
                    &mut rng,
                );
                if (m_step & 1) == 0 {
                    let do_bfs = (m_step % 8) == 0;
                    let obs = compute_gauged_obs(
                        lat, &rotors, &links, profile, beta_rotor, beta_gauge, do_bfs,
                    );
                    p_sum += obs.plaq;
                    o_sum += obs.link_overlap;
                    if do_bfs {
                        cg_sum += obs.chi_gauge;
                        csg_sum += obs.chi_stag_gauge;
                        n_bfs += 1;
                    }
                    cl_sum += obs.chi_landau;
                    csl_sum += obs.chi_stag_landau;
                    mg_sum += obs.mirror_gap;
                    ds_sum += obs.delta_smg;
                    max_grad = max_grad.max(obs.landau_grad);
                    n_meas += 1;
                }
            }
            let inv = 1.0 / (n_meas as f64);
            let inv_b = 1.0 / (n_bfs.max(1) as f64);
            (
                is_hot,
                p_sum * inv,
                o_sum * inv,
                cg_sum * inv_b,
                csg_sum * inv_b,
                cl_sum * inv,
                csl_sum * inv,
                max_grad,
                mg_sum * inv,
                ds_sum * inv,
            )
        })
        .collect();

    let (plaq, _) = block_mean_se(&block_out.iter().map(|r| r.1).collect::<Vec<_>>());
    let (ov, ov_se) = block_mean_se(&block_out.iter().map(|r| r.2).collect::<Vec<_>>());
    let (cg, _) = block_mean_se(&block_out.iter().map(|r| r.3).collect::<Vec<_>>());
    let (csg, _) = block_mean_se(&block_out.iter().map(|r| r.4).collect::<Vec<_>>());
    let (cl, cl_se) = block_mean_se(&block_out.iter().map(|r| r.5).collect::<Vec<_>>());
    let (csl, csl_se) = block_mean_se(&block_out.iter().map(|r| r.6).collect::<Vec<_>>());
    let max_grad = block_out.iter().map(|r| r.7).fold(0.0_f64, f64::max);
    let (mg, _) = block_mean_se(&block_out.iter().map(|r| r.8).collect::<Vec<_>>());
    let (ds, _) = block_mean_se(&block_out.iter().map(|r| r.9).collect::<Vec<_>>());

    let mean_subset = |hot_flag: bool, f: fn(&(bool, f64, f64, f64, f64, f64, f64, f64, f64, f64)) -> f64| -> f64 {
        let vals: Vec<f64> = block_out.iter().filter(|r| r.0 == hot_flag).map(f).collect();
        vals.iter().sum::<f64>() / (vals.len().max(1) as f64)
    };
    let hc_ov_diff = (mean_subset(true, |r| r.2) - mean_subset(false, |r| r.2)).abs();
    let hc_cl_rel = (mean_subset(true, |r| r.5) - mean_subset(false, |r| r.5)).abs() / cl.abs().max(1.0);
    let hc_csl_rel = (mean_subset(true, |r| r.6) - mean_subset(false, |r| r.6)).abs() / csl.abs().max(1.0);

    let (exact_zero, z_score) = if beta_gauge == 0.0 {
        let ex = profile.exact_zero_beta_link_overlap(0.25 * beta_rotor, 1.0 / 24.0);
        let z = if ov_se > 1e-12 {
            (ov - ex).abs() / ov_se
        } else {
            0.0
        };
        (Some(ex), Some(z))
    } else {
        (None, None)
    };

    PartBVolumePoint {
        site_count: lat.site_count,
        mean_plaquette: plaq,
        link_higgs_overlap: ov,
        link_higgs_overlap_se: ov_se,
        chi_gauge: cg,
        chi_stag_gauge: csg,
        chi_landau: cl,
        chi_landau_se: cl_se,
        chi_stag_landau: csl,
        chi_stag_landau_se: csl_se,
        max_landau_grad: max_grad,
        hot_vs_cold_link_overlap_diff: hc_ov_diff,
        hot_vs_cold_chi_landau_rel_diff: hc_cl_rel,
        hot_vs_cold_chi_stag_landau_rel_diff: hc_csl_rel,
        mean_mirror_gap: mg,
        mean_delta_smg: ds,
        exact_zero_beta_overlap: exact_zero,
        zero_beta_z_score: z_score,
    }
}

fn run_part_b(q128: &D4QuotientData, q256: &D4QuotientData) -> PartBResult {
    let basis = build_spin7_basis();
    let prof_g0 = build_spin7_profile(&basis, 0.0, 16);
    let prof_g1 = build_spin7_profile(&basis, 1.0, 16);
    let prof_g2 = build_spin7_profile(&basis, 2.0, 16);

    let lat128 = SimpleD4GaugeLattice::from_quotient(q128);
    let lat256 = SimpleD4GaugeLattice::from_quotient(q256);

    let gauge_invariance_audits = vec![
        verify_simple_d4_local_gauge_inv(&lat128, &prof_g1, 0xb100_0010),
        verify_simple_d4_local_gauge_inv(&lat256, &prof_g1, 0xb100_0020),
    ];

    let gribov_orbit_audits = vec![
        run_gribov_orbit_audit(&lat128, &prof_g1, 1.0, 0xb150_0001),
        run_gribov_orbit_audit(&lat256, &prof_g1, 1.0, 0xb150_0002),
        run_gribov_orbit_audit(&lat128, &prof_g1, 2.0, 0xb150_0005),
        run_gribov_orbit_audit(&lat256, &prof_g1, 2.0, 0xb150_0006),
        run_gribov_orbit_audit(&lat128, &prof_g1, 4.0, 0xb150_0003),
        run_gribov_orbit_audit(&lat256, &prof_g1, 4.0, 0xb150_0004),
    ];

    let regimes: [(&str, f64, f64, &Spin7Profile); 6] = [
        ("Ordered Higgs FM (+0.8, 0.0)", 0.8, 0.0, &prof_g0),
        ("Smit-Swift Higgs (0.0, 0.0)", 0.0, 0.0, &prof_g0),
        ("Unfrustrated SMG (0.0, 1.0)", 0.0, 1.0, &prof_g1),
        ("Strong SMG (0.0, 2.0)", 0.0, 2.0, &prof_g2),
        ("Frustrated SMG (-0.5, 1.0)", -0.5, 1.0, &prof_g1),
        ("AF Neel control (-4.0, 2.0)", -4.0, 2.0, &prof_g2),
    ];
    let beta_gauges: [(&str, f64); 5] = [
        ("0.0", 0.0),
        ("1.0", 1.0),
        ("2.0", 2.0),
        ("4.0", 4.0),
        ("Inf", f64::INFINITY),
    ];

    let mut fss_rows = Vec::with_capacity(regimes.len() * beta_gauges.len());
    let mut max_zero_res = 0.0_f64;
    let mut max_zero_z = 0.0_f64;
    let mut max_grad_all = 0.0_f64;
    let mut max_smg_hc_ov = 0.0_f64;
    let mut max_smg_hc_chi = 0.0_f64;

    for (r_idx, &(label, beta_r, g4f, prof)) in regimes.iter().enumerate() {
        let is_ordered_ctrl = beta_r > 0.2 || beta_r < -1.5;
        let is_smg = g4f >= 1.0 && beta_r >= -1.0;
        for (bg_idx, &(bg_label, beta_g)) in beta_gauges.iter().enumerate() {
            let seed_base = 0xb200_0000 + ((r_idx * 10 + bg_idx) as u64) * 100_003;
            let (therm_128, meas_128) = if beta_g == 0.0 {
                (16, 40)
            } else if is_ordered_ctrl {
                (80, 120)
            } else {
                (48, 88)
            };
            let (therm_256, meas_256) = if beta_g == 0.0 {
                (16, 40)
            } else if is_ordered_ctrl {
                (72, 112)
            } else {
                (44, 80)
            };

            let v128 = simulate_gauged_smg_point(
                &lat128, prof, beta_r, beta_g, therm_128, meas_128, seed_base,
            );
            let v256 = simulate_gauged_smg_point(
                &lat256,
                prof,
                beta_r,
                beta_g,
                therm_256,
                meas_256,
                seed_base + 50_001,
            );

            max_grad_all = max_grad_all
                .max(v128.max_landau_grad)
                .max(v256.max_landau_grad);
            if is_smg {
                max_smg_hc_ov = max_smg_hc_ov
                    .max(v128.hot_vs_cold_link_overlap_diff)
                    .max(v256.hot_vs_cold_link_overlap_diff);
                max_smg_hc_chi = max_smg_hc_chi
                    .max(v128.hot_vs_cold_chi_landau_rel_diff)
                    .max(v128.hot_vs_cold_chi_stag_landau_rel_diff)
                    .max(v256.hot_vs_cold_chi_landau_rel_diff)
                    .max(v256.hot_vs_cold_chi_stag_landau_rel_diff);
            }
            if let (Some(ex), Some(z)) = (v128.exact_zero_beta_overlap, v128.zero_beta_z_score) {
                max_zero_res = max_zero_res.max((v128.link_higgs_overlap - ex).abs());
                max_zero_z = max_zero_z.max(z);
            }
            if let (Some(ex), Some(z)) = (v256.exact_zero_beta_overlap, v256.zero_beta_z_score) {
                max_zero_res = max_zero_res.max((v256.link_higgs_overlap - ex).abs());
                max_zero_z = max_zero_z.max(z);
            }

            let alpha_l = (v256.chi_landau / v128.chi_landau).ln() / 2.0_f64.ln();
            let alpha_sl = (v256.chi_stag_landau / v128.chi_stag_landau).ln() / 2.0_f64.ln();

            let verdict = if alpha_l > 0.40 && v256.chi_landau > 6.0 {
                "GAUGED_ORDERED_HIGGS_GROWING"
            } else if alpha_sl > 0.40 && v256.chi_stag_landau > 6.0 {
                "GAUGED_AF_NEEL_GROWING"
            } else if g4f >= 1.0
                && beta_r >= -1.0
                && alpha_l.abs() < 0.25
                && alpha_sl.abs() < 0.25
                && v256.chi_landau < 2.0
                && v256.chi_stag_landau < 2.0
            {
                "GAUGED_PARAMAGNETIC_SMG_O1_BOUNDED"
            } else {
                "GAUGED_STRONG_COUPLING_OR_CROSSOVER"
            }
            .to_string();

            fss_rows.push(PartBFssRow {
                regime_label: label.to_string(),
                beta_rotor: beta_r,
                four_fermion_g: g4f,
                beta_gauge_label: bg_label.to_string(),
                beta_gauge_finite: if beta_g.is_finite() { Some(beta_g) } else { None },
                volume_128: v128,
                volume_256: v256,
                alpha_chi_landau_128_to_256: alpha_l,
                alpha_chi_stag_landau_128_to_256: alpha_sl,
                verdict,
            });
        }
    }

    PartBResult {
        gauge_invariance_audits,
        gribov_orbit_audits,
        max_zero_beta_abs_residual: max_zero_res,
        max_zero_beta_z_score: max_zero_z,
        max_landau_grad_all_runs: max_grad_all,
        max_hot_vs_cold_smg_link_overlap_diff: max_smg_hc_ov,
        max_hot_vs_cold_smg_chi_rel_diff: max_smg_hc_chi,
        fss_rows,
    }
}

// =================================================================================================
// SECTION 4. PART C: NATIVE 4D D_4 MASSLESS GINSPARG-WILSON NEUBERGER OVERLAP VS 4D Z^4
// =================================================================================================

const OVERLAP_MASS_M0: f64 = 1.0; // Exact symmetric midpoint of single-species window (0, 2) for BOTH D_4 and Z^4!
const OVERLAP_WILSON_R: f64 = 1.0;
const OVERLAP_HW_GAP_FLOOR: f64 = 1e-8;
const OVERLAP_FRAME_FLOOR: f64 = 1e-8;

fn dirac_gammas() -> [[[C64; 4]; 4]; 4] {
    let z = C64::new(0.0, 0.0);
    let o = C64::new(1.0, 0.0);
    let m = C64::new(-1.0, 0.0);
    let i = C64::new(0.0, 1.0);
    let mi = C64::new(0.0, -1.0);
    let g0 = [[z, z, o, z], [z, z, z, o], [o, z, z, z], [z, o, z, z]];
    let g1 = [[z, z, z, i], [z, z, i, z], [z, mi, z, z], [mi, z, z, z]];
    let g2 = [[z, z, z, o], [z, z, m, z], [z, m, z, z], [o, z, z, z]];
    let g3 = [[z, z, i, z], [z, z, z, mi], [mi, z, z, z], [z, i, z, z]];
    [g0, g1, g2, g3]
}

#[derive(Clone, Debug)]
struct OverlapLattice {
    label: String,
    site_count: usize,
    dirs_per_site: usize, // 12 for native D_4, 4 for Z^4
    dir_vectors: Vec<[i32; 4]>,
    hop_scale: f64, // 1/12 for D_4, 1/2 for Z^4
    diag_wilson: f64, // 2*r for D_4, 4*r for Z^4
    target: Vec<Vec<usize>>, // [site][dir]
    bc_sign: Vec<Vec<f64>>,  // [site][dir]
}

#[derive(Clone, Debug, Serialize)]
struct PartCTopologyAudit {
    lattice_label: String,
    family: String,
    site_count: usize,
    dirs_per_site: usize,
    distinct_neighbors_per_site: usize,
    parallel_two_cycle_count: usize,
    self_loop_count: usize,
    is_self_loop_free: bool,
    is_two_cycle_free: bool,
}

impl OverlapLattice {
    fn audit_topology(&self, family: &str) -> PartCTopologyAudit {
        let n = self.site_count;
        let mut distinct_nbrs: Vec<BTreeSet<usize>> = vec![BTreeSet::new(); n];
        let mut pair_mult: BTreeMap<(usize, usize), usize> = BTreeMap::new();
        let mut self_loops = 0usize;
        for s in 0..n {
            for d in 0..self.dirs_per_site {
                let tgt = self.target[s][d];
                if tgt == s {
                    self_loops += 1;
                } else {
                    distinct_nbrs[s].insert(tgt);
                    distinct_nbrs[tgt].insert(s);
                    let pair = if s < tgt { (s, tgt) } else { (tgt, s) };
                    *pair_mult.entry(pair).or_insert(0) += 1;
                }
            }
        }
        let d_nbr = distinct_nbrs[0].len();
        for s in 0..n {
            assert_eq!(
                distinct_nbrs[s].len(),
                d_nbr,
                "Non-vertex-transitive neighbor count on {}",
                self.label
            );
        }
        let mut two_cycles = 0usize;
        for &m in pair_mult.values() {
            two_cycles += m * (m - 1) / 2;
        }
        PartCTopologyAudit {
            lattice_label: self.label.clone(),
            family: family.to_string(),
            site_count: n,
            dirs_per_site: self.dirs_per_site,
            distinct_neighbors_per_site: d_nbr,
            parallel_two_cycle_count: two_cycles,
            self_loop_count: self_loops,
            is_self_loop_free: self_loops == 0,
            is_two_cycle_free: self_loops == 0 && two_cycles == 0,
        }
    }

    fn from_d4(q: &D4QuotientData) -> Self {
        let pos_roots = d4_positive_roots();
        let target: Vec<Vec<usize>> = q.pos_root_target.iter().map(|arr| arr.to_vec()).collect();
        let bc_sign: Vec<Vec<f64>> = q.pos_root_bc_x0.iter().map(|arr| arr.to_vec()).collect();
        Self {
            label: format!("Native 4D {}", q.label),
            site_count: q.site_count,
            dirs_per_site: 12,
            dir_vectors: pos_roots.to_vec(),
            hop_scale: 1.0 / 12.0,
            diag_wilson: 2.0 * OVERLAP_WILSON_R,
            target,
            bc_sign,
        }
    }

    fn from_z4(dims: [usize; 4]) -> Self {
        let n = dims[0] * dims[1] * dims[2] * dims[3];
        let idx_of = |x: [usize; 4]| -> usize {
            ((x[3] * dims[2] + x[2]) * dims[1] + x[1]) * dims[0] + x[0]
        };
        let mut target = vec![vec![0usize; 4]; n];
        let mut bc_sign = vec![vec![1.0_f64; 4]; n];
        for x3 in 0..dims[3] {
            for x2 in 0..dims[2] {
                for x1 in 0..dims[1] {
                    for x0 in 0..dims[0] {
                        let s = idx_of([x0, x1, x2, x3]);
                        let nx0 = (x0 + 1) % dims[0];
                        target[s][0] = idx_of([nx0, x1, x2, x3]);
                        bc_sign[s][0] = if x0 + 1 == dims[0] { -1.0 } else { 1.0 };
                        target[s][1] = idx_of([x0, (x1 + 1) % dims[1], x2, x3]);
                        target[s][2] = idx_of([x0, x1, (x2 + 1) % dims[2], x3]);
                        target[s][3] = idx_of([x0, x1, x2, (x3 + 1) % dims[3]]);
                    }
                }
            }
        }
        Self {
            label: format!("Hypercubic 4D Z^4 [{},{},{},{}] (N={n})", dims[0], dims[1], dims[2], dims[3]),
            site_count: n,
            dirs_per_site: 4,
            dir_vectors: vec![[1, 0, 0, 0], [0, 1, 0, 0], [0, 0, 1, 0], [0, 0, 0, 1]],
            hop_scale: 0.5,
            diag_wilson: 4.0 * OVERLAP_WILSON_R,
            target,
            bc_sign,
        }
    }
}

struct OverlapOp {
    dim: usize,
    d_ov: Vec<C64>,
    p_hat_l: Vec<C64>,
    min_abs_hw: f64,
    top_q: i32,
    gw_err: f64,
    gh5_sq_err: f64,
    chiral_err: f64,
}

fn build_hermitian_wilson_kernel(
    lat: &OverlapLattice,
    u1_angles: &[f64],
    su2_links: Option<&[Quat]>,
    q6y: i32,
    u1_scale: f64,
) -> Vec<C64> {
    let color_dim = if su2_links.is_some() { 2usize } else { 1usize };
    let n = lat.site_count * 4 * color_dim;
    let mut dw = vec![C64::new(0.0, 0.0); n * n];
    let diag = lat.diag_wilson - OVERLAP_MASS_M0;
    for i in 0..n {
        dw[i * n + i] = C64::new(diag, 0.0);
    }
    let gammas = dirac_gammas();
    let idx_of = |site: usize, spin: usize, color: usize| -> usize {
        (site * 4 + spin) * color_dim + color
    };

    // Precompute (-r I + gamma . dir_vec) and (-r I - gamma . dir_vec) scaled by hop_scale
    let mut fwd_spin = vec![[[C64::new(0.0, 0.0); 4]; 4]; lat.dirs_per_site];
    let mut bwd_spin = vec![[[C64::new(0.0, 0.0); 4]; 4]; lat.dirs_per_site];
    for (d, vec) in lat.dir_vectors.iter().enumerate() {
        for sr in 0..4 {
            for sc in 0..4 {
                let mut g_dot_r = C64::new(0.0, 0.0);
                for mu in 0..4 {
                    if vec[mu] != 0 {
                        g_dot_r += gammas[mu][sr][sc] * (vec[mu] as f64);
                    }
                }
                let diag_s = if sr == sc {
                    C64::new(-OVERLAP_WILSON_R, 0.0)
                } else {
                    C64::new(0.0, 0.0)
                };
                fwd_spin[d][sr][sc] = (diag_s + g_dot_r) * lat.hop_scale;
                bwd_spin[d][sr][sc] = (diag_s - g_dot_r) * lat.hop_scale;
            }
        }
    }

    for site in 0..lat.site_count {
        for d in 0..lat.dirs_per_site {
            let target = lat.target[site][d];
            let bc = lat.bc_sign[site][d];
            let link_idx = site * lat.dirs_per_site + d;
            let theta = u1_scale * (q6y as f64) * u1_angles[link_idx];
            let u1 = C64::new(bc * theta.cos(), bc * theta.sin());

            let link_mat: [[C64; 2]; 2] = if let Some(su2_arr) = su2_links {
                let m = su2_arr[link_idx].to_su2_matrix();
                [
                    [m[0][0] * u1, m[0][1] * u1],
                    [m[1][0] * u1, m[1][1] * u1],
                ]
            } else {
                [[u1, C64::new(0.0, 0.0)], [C64::new(0.0, 0.0), u1]]
            };

            for sr in 0..4 {
                for sc in 0..4 {
                    let fs = fwd_spin[d][sr][sc];
                    let bs = bwd_spin[d][sr][sc];
                    if fs.norm_sqr() == 0.0 && bs.norm_sqr() == 0.0 {
                        continue;
                    }
                    for cr in 0..color_dim {
                        for cc in 0..color_dim {
                            let fl = link_mat[cr][cc];
                            let bl = link_mat[cc][cr].conj();
                            let fr = idx_of(site, sr, cr);
                            let fc = idx_of(target, sc, cc);
                            dw[fr * n + fc] += fs * fl;
                            let br = idx_of(target, sr, cr);
                            let bc_idx = idx_of(site, sc, cc);
                            dw[br * n + bc_idx] += bs * bl;
                        }
                    }
                }
            }
        }
    }

    // H_W = gamma_5 (D_W - m_0)
    let mut hw = vec![C64::new(0.0, 0.0); n * n];
    for site in 0..lat.site_count {
        for spin in 0..4 {
            let g5 = if spin < 2 { 1.0 } else { -1.0 };
            for color in 0..color_dim {
                let row = idx_of(site, spin, color);
                for col in 0..n {
                    hw[row * n + col] = dw[row * n + col] * g5;
                }
            }
        }
    }
    hw
}

fn build_overlap_op(
    lat: &OverlapLattice,
    u1_angles: &[f64],
    su2_links: Option<&[Quat]>,
    q6y: i32,
    u1_scale: f64,
    verify_ids: bool,
) -> Option<OverlapOp> {
    let color_dim = if su2_links.is_some() { 2usize } else { 1usize };
    let hw = build_hermitian_wilson_kernel(lat, u1_angles, su2_links, q6y, u1_scale);
    let n = lat.site_count * 4 * color_dim;
    let (vals, vecs, _) = hermitian_eig(&hw, n);

    let mut min_abs = f64::INFINITY;
    let mut trace_sgn = 0i32;
    for &lam in &vals {
        min_abs = min_abs.min(lam.abs());
        trace_sgn += if lam >= 0.0 { 1 } else { -1 };
    }
    if min_abs < OVERLAP_HW_GAP_FLOOR {
        return None;
    }

    // sgn(H_W) = V diag(sgn(lambda)) V^dag via faer GEMM for fast O(n^3)
    let mut sgn_mat = vec![C64::new(0.0, 0.0); n * n];
    // V_cols[r, k] = vecs[k * n + r]
    let v_scaled = Mat::from_fn(n, n, |r, k| {
        let sk = if vals[k] >= 0.0 { 1.0 } else { -1.0 };
        let z = vecs[k * n + r] * sk;
        faer::complex_native::c64::new(z.re, z.im)
    });
    let v_dag = Mat::from_fn(n, n, |k, c| {
        let z = vecs[k * n + c].conj();
        faer::complex_native::c64::new(z.re, z.im)
    });
    let prod = &v_scaled * &v_dag;
    for i in 0..n {
        for j in 0..n {
            let e = prod[(i, j)];
            sgn_mat[i * n + j] = C64::new(e.re, e.im);
        }
    }

    let g5_of = |idx: usize| -> f64 {
        if ((idx / color_dim) & 3) < 2 {
            1.0
        } else {
            -1.0
        }
    };
    let mut d_ov = vec![C64::new(0.0, 0.0); n * n];
    let mut gamma_hat_5 = vec![C64::new(0.0, 0.0); n * n];
    let mut p_hat_l = vec![C64::new(0.0, 0.0); n * n];

    for i in 0..n {
        let gi = g5_of(i);
        for j in 0..n {
            let id = if i == j { 1.0 } else { 0.0 };
            let d = C64::new(id, 0.0) + sgn_mat[i * n + j] * gi;
            d_ov[i * n + j] = d;
            let gh = (C64::new(id, 0.0) - d) * gi;
            gamma_hat_5[i * n + j] = gh;
            p_hat_l[i * n + j] = (C64::new(id, 0.0) - gh) * 0.5;
        }
    }

    let (gw_err, gh5_sq_err, chiral_err) = if verify_ids {
        let mut g5_d = vec![C64::new(0.0, 0.0); n * n];
        for i in 0..n {
            let gi = g5_of(i);
            for j in 0..n {
                g5_d[i * n + j] = d_ov[i * n + j] * gi;
            }
        }
        let dg5d = cmat_mul(&d_ov, n, n, &g5_d, n);
        let mut gw_res = vec![C64::new(0.0, 0.0); n * n];
        for i in 0..n {
            let gi = g5_of(i);
            for j in 0..n {
                let gj = g5_of(j);
                gw_res[i * n + j] = d_ov[i * n + j] * (gi + gj) - dg5d[i * n + j];
            }
        }
        let mut gh_sq = cmat_mul(&gamma_hat_5, n, n, &gamma_hat_5, n);
        for i in 0..n {
            gh_sq[i * n + i] -= C64::new(1.0, 0.0);
        }
        let d_phl = cmat_mul(&d_ov, n, n, &p_hat_l, n);
        let mut ch_res = vec![C64::new(0.0, 0.0); n * n];
        for i in 0..n {
            let pr = if g5_of(i) > 0.0 { 1.0 } else { 0.0 };
            for j in 0..n {
                ch_res[i * n + j] = d_phl[i * n + j] - d_ov[i * n + j] * pr;
            }
        }
        (
            cmat_frob_norm(&gw_res),
            cmat_frob_norm(&gh_sq),
            cmat_frob_norm(&ch_res),
        )
    } else {
        (0.0, 0.0, 0.0)
    };

    Some(OverlapOp {
        dim: n,
        d_ov,
        p_hat_l,
        min_abs_hw: min_abs,
        top_q: trace_sgn / 2,
        gw_err,
        gh5_sq_err,
        chiral_err,
    })
}

struct ReferenceFrames {
    n_singlet: usize,
    m_singlet: usize,
    w0_dag_singlet: Vec<C64>, // m x n
    v0_singlet: Vec<C64>, // n x m
    v0_dag_singlet: Vec<C64>, // m x n
    w0_doublet: Vec<C64>,
    w0_dag_doublet: Vec<C64>,
    v0_doublet: Vec<C64>,
    v0_dag_doublet: Vec<C64>,
    v0_ortho_err: f64,
    v0_proj_err: f64,
    v0_kramers_err: f64,
    free_min_abs_hw: f64,
    free_gw_err: f64,
    free_gh5_sq_err: f64,
    free_chiral_err: f64,
}

fn build_reference_frames(lat: &OverlapLattice) -> ReferenceFrames {
    let zero_u1 = vec![0.0_f64; lat.site_count * lat.dirs_per_site];
    let free = build_overlap_op(lat, &zero_u1, None, 0, 0.0, true)
        .expect("Free overlap operator must have nonzero spectral gap");
    assert_eq!(free.top_q, 0, "Free overlap must have Q_top = 0");

    let n = free.dim;
    let m = n / 2;

    let mut w0 = vec![C64::new(0.0, 0.0); n * m];
    let mut cw = 0usize;
    for site in 0..lat.site_count {
        for spin in 0..2 {
            w0[(site * 4 + spin) * m + cw] = C64::new(1.0, 0.0);
            cw += 1;
        }
    }

    let apply_kramers = |u: &[C64]| -> Vec<C64> {
        let mut out = vec![C64::new(0.0, 0.0); n];
        for site in 0..lat.site_count {
            let b = site * 4;
            out[b] = u[b + 1].conj();
            out[b + 1] = -u[b].conj();
            out[b + 2] = u[b + 3].conj();
            out[b + 3] = -u[b + 2].conj();
        }
        out
    };

    let (p_vals, p_vecs, _) = hermitian_eig(&free.p_hat_l, n);
    let mut pool: Vec<Vec<C64>> = Vec::new();
    for k in 0..n {
        if (p_vals[k] - 1.0).abs() < 1e-10 {
            pool.push(p_vecs[k * n..(k + 1) * n].to_vec());
        }
    }
    assert_eq!(pool.len(), m, "Expected rank {m} for free P_hat_L(I)");

    let mut chosen: Vec<Vec<C64>> = Vec::with_capacity(m);
    for _pair in 0..(m / 2) {
        let mut best_norm = -1.0_f64;
        let mut best_vec: Option<Vec<C64>> = None;
        for cand_orig in &pool {
            let mut cand = cand_orig.clone();
            for _pass in 0..2 {
                for b in &chosen {
                    let mut dot = C64::new(0.0, 0.0);
                    for i in 0..n {
                        dot += b[i].conj() * cand[i];
                    }
                    for i in 0..n {
                        cand[i] -= dot * b[i];
                    }
                }
            }
            let nm = cand.iter().map(|z| z.norm_sqr()).sum::<f64>().sqrt();
            if nm > best_norm {
                best_norm = nm;
                best_vec = Some(cand);
            }
        }
        assert!(best_norm > 1e-6);
        let mut v = best_vec.unwrap();
        for z in &mut v {
            *z /= best_norm;
        }
        let partner = apply_kramers(&v);
        chosen.push(v);
        chosen.push(partner);
    }

    let mut v0 = vec![C64::new(0.0, 0.0); n * m];
    for c in 0..m {
        for r in 0..n {
            v0[r * m + c] = chosen[c][r];
        }
    }

    let v0_dag = cmat_dag(&v0, n, m);
    let mut gram = cmat_mul(&v0_dag, m, n, &v0, m);
    for i in 0..m {
        gram[i * m + i] -= C64::new(1.0, 0.0);
    }
    let v0_ortho_err = cmat_frob_norm(&gram);
    let v0_proj_err = cmat_frob_diff(&cmat_mul(&free.p_hat_l, n, n, &v0, m), &v0);

    let mut v0_kramers_err = 0.0_f64;
    for pair in 0..(m / 2) {
        let ka = apply_kramers(&chosen[2 * pair]);
        let kb = apply_kramers(&chosen[2 * pair + 1]);
        for i in 0..n {
            v0_kramers_err = v0_kramers_err
                .max((ka[i] - chosen[2 * pair + 1][i]).norm())
                .max((kb[i] + chosen[2 * pair][i]).norm());
        }
    }

    // Fix global U-independent orientation sign of W_0 so free det(W_0^dag D_ov(I) V_0) > 0
    let mut w0_dag = cmat_dag(&w0, n, m);
    let m_free = cmat_mul(&cmat_mul(&w0_dag, m, n, &free.d_ov, n), m, n, &v0, m);
    let (_, free_ph) = complex_lu_det(&m_free, m).expect("Free chiral block must be invertible");
    if free_ph.cos() < 0.0 {
        for r in 0..n {
            w0[r * m] = -w0[r * m];
        }
        w0_dag = cmat_dag(&w0, n, m);
    }

    // Lift to SU(2) doublet (2n x 2m)
    let lift = |mat: &[C64], rows: usize, cols: usize| -> Vec<C64> {
        let mut out = vec![C64::new(0.0, 0.0); (2 * rows) * (2 * cols)];
        for r in 0..rows {
            for c in 0..cols {
                let v = mat[r * cols + c];
                for color in 0..2 {
                    out[(2 * r + color) * (2 * cols) + (2 * c + color)] = v;
                }
            }
        }
        out
    };
    let w0_d = lift(&w0, n, m);
    let v0_d = lift(&v0, n, m);
    let w0_dag_d = cmat_dag(&w0_d, 2 * n, 2 * m);
    let v0_dag_d = cmat_dag(&v0_d, 2 * n, 2 * m);

    ReferenceFrames {
        n_singlet: n,
        m_singlet: m,
        w0_dag_singlet: w0_dag,
        v0_singlet: v0,
        v0_dag_singlet: v0_dag,
        w0_doublet: w0_d,
        w0_dag_doublet: w0_dag_d,
        v0_doublet: v0_d,
        v0_dag_doublet: v0_dag_d,
        v0_ortho_err,
        v0_proj_err,
        v0_kramers_err,
        free_min_abs_hw: free.min_abs_hw,
        free_gw_err: free.gw_err,
        free_gh5_sq_err: free.gh5_sq_err,
        free_chiral_err: free.chiral_err,
    }
}

struct ProjectedChiralBlock {
    m_ov: Vec<C64>,
    m_dim: usize,
    v_frame: Vec<C64>,
    log_det: f64,
    phase: f64,
    min_abs_hw: f64,
    gw_err: f64,
    gh5_sq_err: f64,
    chiral_err: f64,
    v_ortho_err: f64,
}

fn eval_chiral_overlap_block(
    lat: &OverlapLattice,
    frames: &ReferenceFrames,
    u1_angles: &[f64],
    su2_links: Option<&[Quat]>,
    q6y: i32,
    u1_scale: f64,
    verify_ids: bool,
) -> Option<ProjectedChiralBlock> {
    let op = build_overlap_op(lat, u1_angles, su2_links, q6y, u1_scale, verify_ids)?;
    if op.top_q != 0 {
        return None;
    }
    let is_doublet = su2_links.is_some();
    let n = if is_doublet {
        2 * frames.n_singlet
    } else {
        frames.n_singlet
    };
    let m = if is_doublet {
        2 * frames.m_singlet
    } else {
        frames.m_singlet
    };
    let w0_dag = if is_doublet {
        &frames.w0_dag_doublet
    } else {
        &frames.w0_dag_singlet
    };
    let v0 = if is_doublet {
        &frames.v0_doublet
    } else {
        &frames.v0_singlet
    };
    let v0_dag = if is_doublet {
        &frames.v0_dag_doublet
    } else {
        &frames.v0_dag_singlet
    };

    let p_v0 = cmat_mul(&op.p_hat_l, n, n, v0, m);
    let g_mat = cmat_mul(v0_dag, m, n, &p_v0, m);
    let (g_vals, g_vecs, _) = hermitian_eig(&g_mat, m);
    let min_g = g_vals[0];
    if min_g < OVERLAP_FRAME_FLOOR {
        return None;
    }

    // G^{-1/2} = sum_k lambda_k^{-1/2} |u_k><u_k|
    let mut g_inv_sqrt = vec![C64::new(0.0, 0.0); m * m];
    for k in 0..m {
        let sc = 1.0 / g_vals[k].sqrt();
        let k_off = k * m;
        for i in 0..m {
            let ui = g_vecs[k_off + i] * sc;
            for j in 0..m {
                g_inv_sqrt[i * m + j] += ui * g_vecs[k_off + j].conj();
            }
        }
    }

    let v_frame = cmat_mul(&p_v0, n, m, &g_inv_sqrt, m);
    let w0d_dov = cmat_mul(w0_dag, m, n, &op.d_ov, n);
    let m_ov = cmat_mul(&w0d_dov, m, n, &v_frame, m);
    let (log_det, phase) = complex_lu_det(&m_ov, m)?;

    let v_ortho_err = if verify_ids {
        let v_dag = cmat_dag(&v_frame, n, m);
        let mut gr = cmat_mul(&v_dag, m, n, &v_frame, m);
        for i in 0..m {
            gr[i * m + i] -= C64::new(1.0, 0.0);
        }
        cmat_frob_norm(&gr)
    } else {
        0.0
    };

    Some(ProjectedChiralBlock {
        m_ov,
        m_dim: m,
        v_frame,
        log_det,
        phase,
        min_abs_hw: op.min_abs_hw,
        gw_err: op.gw_err,
        gh5_sq_err: op.gh5_sq_err,
        chiral_err: op.chiral_err,
        v_ortho_err,
    })
}

/// Evaluate exact free momentum-space Wilson doubler spectrum for native 4D D_4 vs hypercubic Z^4.
#[derive(Clone, Debug, Serialize)]
struct DoublerSpectrumComparison {
    d4_w_zero: f64,
    d4_w_min_doubler: f64,
    d4_w_max_bz: f64,
    d4_doubler_levels: BTreeMap<String, f64>,
    d4_optimal_m0_midpoint: f64,
    d4_condition_ratio_at_m0_1: f64,
    z4_w_zero: f64,
    z4_w_min_doubler: f64,
    z4_w_max_bz: f64,
    z4_doubler_levels: BTreeMap<String, f64>,
    z4_condition_ratio_at_m0_1: f64,
    d4_vs_z4_bandwidth_compression_factor: f64,
}

fn compute_doubler_spectrum_comparison() -> DoublerSpectrumComparison {
    let w_d4 = |p: [f64; 4]| -> f64 {
        let c = [p[0].cos(), p[1].cos(), p[2].cos(), p[3].cos()];
        let mut sum_pairs = 0.0;
        for mu in 0..4 {
            for nu in (mu + 1)..4 {
                sum_pairs += c[mu] * c[nu];
            }
        }
        2.0 - sum_pairs / 3.0
    };
    let w_z4 = |p: [f64; 4]| -> f64 {
        (1.0 - p[0].cos()) + (1.0 - p[1].cos()) + (1.0 - p[2].cos()) + (1.0 - p[3].cos())
    };
    let mut d4_levels = BTreeMap::new();
    d4_levels.insert("01_physical_0_0_0_0".to_string(), w_d4([0.0, 0.0, 0.0, 0.0]));
    d4_levels.insert("02_typeA_pi_0_0_0_x4".to_string(), w_d4([PI, 0.0, 0.0, 0.0]));
    d4_levels.insert(
        "03_halfpi_all4_x8".to_string(),
        w_d4([0.5 * PI, 0.5 * PI, 0.5 * PI, 0.5 * PI]),
    );
    d4_levels.insert(
        "04_three_coords_two_thirds_pi".to_string(),
        w_d4([2.0 * PI / 3.0, 2.0 * PI / 3.0, 2.0 * PI / 3.0, 0.0]),
    );
    d4_levels.insert(
        "05_halfpi_pair_0_pi".to_string(),
        w_d4([0.5 * PI, 0.5 * PI, 0.0, PI]),
    );
    d4_levels.insert("06_typeB_pi_pi_0_0_x3".to_string(), w_d4([PI, PI, 0.0, 0.0]));

    let mut z4_levels = BTreeMap::new();
    z4_levels.insert("01_physical_0_0_0_0".to_string(), w_z4([0.0, 0.0, 0.0, 0.0]));
    z4_levels.insert("02_1pi_x4".to_string(), w_z4([PI, 0.0, 0.0, 0.0]));
    z4_levels.insert("03_2pi_x6".to_string(), w_z4([PI, PI, 0.0, 0.0]));
    z4_levels.insert("04_3pi_x4".to_string(), w_z4([PI, PI, PI, 0.0]));
    z4_levels.insert("05_4pi_x1".to_string(), w_z4([PI, PI, PI, PI]));

    let d4_max = 8.0 / 3.0;
    let z4_max = 8.0;
    DoublerSpectrumComparison {
        d4_w_zero: 0.0,
        d4_w_min_doubler: 2.0,
        d4_w_max_bz: d4_max,
        d4_doubler_levels: d4_levels,
        d4_optimal_m0_midpoint: 1.0,
        d4_condition_ratio_at_m0_1: (d4_max - 1.0) / 1.0,
        z4_w_zero: 0.0,
        z4_w_min_doubler: 2.0,
        z4_w_max_bz: z4_max,
        z4_doubler_levels: z4_levels,
        z4_condition_ratio_at_m0_1: (z4_max - 1.0) / 1.0,
        d4_vs_z4_bandwidth_compression_factor: z4_max / d4_max,
    }
}

#[derive(Clone, Debug, Serialize)]
struct NativeD4IdentityAudit {
    lattice_label: String,
    site_count: usize,
    singlet_dim: usize,
    doublet_dim: usize,
    gw_identity_frob_error: f64,
    gamma_hat_5_sq_frob_error: f64,
    modified_chiral_sym_frob_error: f64,
    v_frame_orthonormality_error: f64,
    v0_orthonormality_error: f64,
    v0_projector_error: f64,
    v0_kramers_error: f64,
    lu_vs_qr_log_det_error: f64,
    lu_vs_qr_phase_error: f64,
    charge_conjugation_odd_error: f64,
    su2_doublet_y0_kramers_accepted: usize,
    su2_doublet_y0_kramers_max_sin_arg: f64,
    luscher_modulus_gauge_inv_error: f64,
    luscher_cocycle_phase_error: f64,
}

#[derive(Clone, Debug, Serialize)]
struct NativeD4SmoothAnomalyAudit {
    lattice_label: String,
    site_count: usize,
    singlet_dim: usize,
    free_gw_err: f64,
    interacting_g08_gw_err: f64,
    smooth_g03_sm16_rms: f64,
    smooth_g08_sm16_rms: f64,
    sm16_scaling_exponent: f64,
    smooth_g03_cubic_anom_rms: f64,
    smooth_g08_cubic_anom_rms: f64,
    cubic_anom_scaling_exponent: f64,
    smooth_g03_linear_anom_rms: f64,
    smooth_g08_linear_anom_rms: f64,
    linear_anom_scaling_exponent: f64,
    curved_gauge_var_g03_sm16: f64,
    curved_gauge_var_sm16_exponent: f64,
    curved_gauge_var_g03_cubic_anom: f64,
    curved_gauge_var_cubic_anom_exponent: f64,
    curved_gauge_var_g03_linear_anom: f64,
    curved_gauge_var_linear_anom_exponent: f64,
    vector_like_rms_max: f64,
}

#[derive(Clone, Debug, Serialize)]
struct RoughHaarComparisonRow {
    volume_n: usize,
    singlet_dim: usize,
    ensemble_mode: String, // "INDEPENDENT_LINKS" or "MATCHED_4V_FIELD"
    d4_label: String,
    z4_label: String,
    d4_accepted: usize,
    d4_rejected: usize,
    d4_min_abs_hw: f64,
    d4_sm16_mean_cos: f64,
    d4_sm16_rms_phase: f64,
    d4_sm16_rms_phase_se: f64,
    d4_vector_like_rms: f64,
    z4_accepted: usize,
    z4_rejected: usize,
    z4_min_abs_hw: f64,
    z4_sm16_mean_cos: f64,
    z4_sm16_rms_phase: f64,
    z4_sm16_rms_phase_se: f64,
    z4_vector_like_rms: f64,
    rms_ratio_d4_over_z4: f64,
    rms_ratio_d4_over_z4_se: f64,
}

#[derive(Clone, Debug, Serialize)]
struct TsCrossParitySample {
    lattice_label: String,
    q6y: i32,
    u1_angles: Vec<f64>,
    free_min_abs_hw: f64,
    gw_err: f64,
    log_det: f64,
    phase_rad: f64,
}

#[derive(Clone, Debug, Serialize)]
struct PartCResult {
    overlap_mass_m0: f64,
    wilson_r: f64,
    topology_audits: Vec<PartCTopologyAudit>,
    doubler_spectrum: DoublerSpectrumComparison,
    native_d4_identity_audit_n16: NativeD4IdentityAudit,
    native_d4_smooth_anomaly_audit_n32: NativeD4SmoothAnomalyAudit,
    rough_haar_head_to_head: Vec<RoughHaarComparisonRow>,
    ts_cross_parity_n8: TsCrossParitySample,
}

/// Evaluate SM 16_L, CubicAnom, LinAnom, and VectorLike (6Y = +/-6) phases on a U(1)_Y link array.
fn eval_sm16_phases_u1(
    lat: &OverlapLattice,
    frames: &ReferenceFrames,
    u1_angles: &[f64],
) -> Option<(f64, f64, f64, f64, f64)> {
    let b1 = eval_chiral_overlap_block(lat, frames, u1_angles, None, 1, 1.0, false)?;
    let bm4 = eval_chiral_overlap_block(lat, frames, u1_angles, None, -4, 1.0, false)?;
    let b2 = eval_chiral_overlap_block(lat, frames, u1_angles, None, 2, 1.0, false)?;
    let bm3 = eval_chiral_overlap_block(lat, frames, u1_angles, None, -3, 1.0, false)?;
    let b6 = eval_chiral_overlap_block(lat, frames, u1_angles, None, 6, 1.0, false)?;
    let bm6 = eval_chiral_overlap_block(lat, frames, u1_angles, None, -6, 1.0, false)?;
    let b3 = eval_chiral_overlap_block(lat, frames, u1_angles, None, 3, 1.0, false)?;

    let min_hw = b1
        .min_abs_hw
        .min(bm4.min_abs_hw)
        .min(b2.min_abs_hw)
        .min(bm3.min_abs_hw)
        .min(b6.min_abs_hw)
        .min(bm6.min_abs_hw)
        .min(b3.min_abs_hw);

    let th_sm16 = wrap_angle_rad(
        6.0 * b1.phase + 3.0 * bm4.phase + 3.0 * b2.phase + 2.0 * bm3.phase + b6.phase,
    );
    let th_cub = wrap_angle_rad(
        6.0 * b1.phase + 3.0 * bm4.phase + 2.0 * bm3.phase + 4.0 * b3.phase,
    );
    let th_lin = wrap_angle_rad(
        6.0 * b1.phase + 3.0 * bm4.phase + 3.0 * b2.phase + 2.0 * bm3.phase - b6.phase,
    );
    let th_vl = wrap_angle_rad(b6.phase + bm6.phase);
    Some((th_sm16, th_cub, th_lin, th_vl, min_hw))
}

fn eval_sm16_and_vl_only(
    lat: &OverlapLattice,
    frames: &ReferenceFrames,
    u1_angles: &[f64],
) -> Option<(f64, f64, f64)> {
    let b1 = eval_chiral_overlap_block(lat, frames, u1_angles, None, 1, 1.0, false)?;
    let bm4 = eval_chiral_overlap_block(lat, frames, u1_angles, None, -4, 1.0, false)?;
    let b2 = eval_chiral_overlap_block(lat, frames, u1_angles, None, 2, 1.0, false)?;
    let bm3 = eval_chiral_overlap_block(lat, frames, u1_angles, None, -3, 1.0, false)?;
    let b6 = eval_chiral_overlap_block(lat, frames, u1_angles, None, 6, 1.0, false)?;
    let bm6 = eval_chiral_overlap_block(lat, frames, u1_angles, None, -6, 1.0, false)?;

    let min_hw = b1
        .min_abs_hw
        .min(bm4.min_abs_hw)
        .min(b2.min_abs_hw)
        .min(bm3.min_abs_hw)
        .min(b6.min_abs_hw)
        .min(bm6.min_abs_hw);
    let th_sm16 = wrap_angle_rad(
        6.0 * b1.phase + 3.0 * bm4.phase + 3.0 * b2.phase + 2.0 * bm3.phase + b6.phase,
    );
    let th_vl = wrap_angle_rad(b6.phase + bm6.phase);
    Some((th_sm16, th_vl, min_hw))
}

fn project_site_vector_field_to_links(lat: &OverlapLattice, a_site: &[[f64; 4]]) -> Vec<f64> {
    // Forward link projection theta_{x, d} = sum_mu r_mu * A_mu(x):
    // On Z^4 (r = e_mu) this is literally the exact 4*N-link i.i.d. Haar U(1) lattice gauge field;
    // on D_4 (r = e_mu +/- e_nu) it maps the identical 4*N rough site degrees of freedom onto the 12*N root links.
    let mut out = vec![0.0_f64; lat.site_count * lat.dirs_per_site];
    for s in 0..lat.site_count {
        for d in 0..lat.dirs_per_site {
            let rv = lat.dir_vectors[d];
            let mut val = 0.0_f64;
            for mu in 0..4 {
                if rv[mu] != 0 {
                    val += (rv[mu] as f64) * a_site[s][mu];
                }
            }
            out[s * lat.dirs_per_site + d] = val;
        }
    }
    out
}

fn run_part_c() -> PartCResult {
    let doubler_spectrum = compute_doubler_spectrum_comparison();

    let q_d4_8 = build_d4_quotient(D4QuotientSpec::Ortho([2, 2, 2, 2]));
    let q_d4_16 = build_d4_quotient(D4QuotientSpec::IsotropicScaled(2));
    let q_d4_32 = build_d4_quotient(D4QuotientSpec::Ortho([4, 4, 2, 2]));

    let lat_d4_8 = OverlapLattice::from_d4(&q_d4_8);
    let lat_d4_16 = OverlapLattice::from_d4(&q_d4_16);
    let lat_d4_32 = OverlapLattice::from_d4(&q_d4_32);

    let lat_z4_8 = OverlapLattice::from_z4([2, 2, 2, 1]);
    let lat_z4_16 = OverlapLattice::from_z4([2, 2, 2, 2]);
    let lat_z4_32 = OverlapLattice::from_z4([4, 2, 2, 2]);

    let topology_audits = vec![
        lat_d4_8.audit_topology("D4"),
        lat_d4_16.audit_topology("D4"),
        lat_d4_32.audit_topology("D4"),
        lat_z4_8.audit_topology("Z4"),
        lat_z4_16.audit_topology("Z4"),
        lat_z4_32.audit_topology("Z4"),
    ];

    let fr_d4_8 = build_reference_frames(&lat_d4_8);
    let fr_d4_16 = build_reference_frames(&lat_d4_16);
    let fr_d4_32 = build_reference_frames(&lat_d4_32);
    let fr_z4_8 = build_reference_frames(&lat_z4_8);
    let fr_z4_16 = build_reference_frames(&lat_z4_16);
    let fr_z4_32 = build_reference_frames(&lat_z4_32);

    // 1. Native 4D D_4 (N = 16 isotropic D_4 / 2 D_4, 64x64 singlets / 128x128 SU(2) doublets)
    //    Exact GW, gamma_hat_5^2, chiral symmetry, LU vs QR, charge-conjugation oddness,
    //    Y=0 SU(2)_L doublet Kramers reality, and Luscher gauge-transformation cocycle audit!
    let mut cal_rng = SplitMix64::new(0xc416_0001);
    let n_links_16 = lat_d4_16.site_count * lat_d4_16.dirs_per_site;
    let cal_u1_16: Vec<f64> = (0..n_links_16)
        .map(|_| 0.12 * (2.0 * cal_rng.next_open_unit() - 1.0))
        .collect();
    let cal_su2_16: Vec<Quat> = (0..n_links_16)
        .map(|_| {
            let v1 = 0.20 * cal_rng.next_standard_normal();
            let v2 = 0.20 * cal_rng.next_standard_normal();
            let v3 = 0.20 * cal_rng.next_standard_normal();
            let ang = (v1 * v1 + v2 * v2 + v3 * v3).sqrt();
            if ang < 1e-15 {
                Quat::ID
            } else {
                let s = ang.sin() / ang;
                Quat::new(ang.cos(), v1 * s, v2 * s, v3 * s)
            }
        })
        .collect();

    let cal_dbl = eval_chiral_overlap_block(
        &lat_d4_16,
        &fr_d4_16,
        &cal_u1_16,
        Some(&cal_su2_16),
        -3,
        1.0,
        true,
    )
    .expect("Calibration doublet on D_4/2D_4 must be invertible");
    let (qr_log, qr_ph) =
        complex_qr_det(&cal_dbl.m_ov, cal_dbl.m_dim).expect("Calibration QR must succeed");
    let lu_vs_qr_log = (cal_dbl.log_det - qr_log).abs();
    let lu_vs_qr_ph = circular_phase_distance(cal_dbl.phase, qr_ph);

    // Charge-conjugation oddness theta(-Y) + theta(+Y) = 0 on native D_4
    let s_pos = eval_chiral_overlap_block(&lat_d4_16, &fr_d4_16, &cal_u1_16, None, 6, 1.0, true)
        .expect("s_pos");
    let s_neg = eval_chiral_overlap_block(&lat_d4_16, &fr_d4_16, &cal_u1_16, None, -6, 1.0, true)
        .expect("s_neg");
    let cc_odd_err = circular_phase_distance(s_neg.phase, -s_pos.phase);

    // SU(2)_L doublet Y = 0 Kramers reality on native D_4 (4 rough SU(2) draws, fail-closed)
    let mut kramers_max_sin = 0.0_f64;
    let mut kramers_accepted = 0usize;
    let zero_u1_16 = vec![0.0_f64; n_links_16];
    for draw in 0..4 {
        let mut kr_rng = SplitMix64::new(0xc416_7700 + draw);
        let su2_draw: Vec<Quat> = (0..n_links_16)
            .map(|_| sample_haar_su2_splitmix(&mut kr_rng))
            .collect();
        let blk = eval_chiral_overlap_block(
            &lat_d4_16,
            &fr_d4_16,
            &zero_u1_16,
            Some(&su2_draw),
            0,
            0.0,
            false,
        )
        .expect("SU(2)_L Y=0 Kramers rough draw on D_4/2D_4 must be invertible in Q_top=0");
        kramers_accepted += 1;
        kramers_max_sin = kramers_max_sin.max(blk.phase.sin().abs());
    }
    assert_eq!(
        kramers_accepted, 4,
        "Expected all 4 SU(2)_L Y=0 Kramers draws accepted"
    );

    // Exact Luscher gauge-transformation cocycle law on native 4D D_4 / 2 D_4:
    //   det M_ov(U^g) = det(g_R) * det(V(U)^dag g^dag V(U^g)) * det M_ov(U)
    let g_su2: Vec<Quat> = (0..lat_d4_16.site_count)
        .map(|_| sample_haar_su2_splitmix(&mut cal_rng))
        .collect();
    let g_u1: Vec<f64> = (0..lat_d4_16.site_count)
        .map(|_| 0.09 * (2.0 * cal_rng.next_open_unit() - 1.0))
        .collect();
    let mut cal_u1_p = vec![0.0_f64; n_links_16];
    let mut cal_su2_p = vec![Quat::ID; n_links_16];
    for s in 0..lat_d4_16.site_count {
        for d in 0..lat_d4_16.dirs_per_site {
            let tgt = lat_d4_16.target[s][d];
            let l_idx = s * lat_d4_16.dirs_per_site + d;
            cal_u1_p[l_idx] = cal_u1_16[l_idx] + g_u1[s] - g_u1[tgt];
            cal_su2_p[l_idx] = g_su2[s].mul(cal_su2_16[l_idx]).mul(g_su2[tgt].conj());
        }
    }
    let cal_dbl_p = eval_chiral_overlap_block(
        &lat_d4_16,
        &fr_d4_16,
        &cal_u1_p,
        Some(&cal_su2_p),
        -3,
        1.0,
        true,
    )
    .expect("Gauge-transformed doublet must be invertible");

    let n_d16 = 2 * fr_d4_16.n_singlet;
    let m_d16 = 2 * fr_d4_16.m_singlet;
    let mut g_dirac = vec![C64::new(0.0, 0.0); n_d16 * n_d16];
    for s in 0..lat_d4_16.site_count {
        let phi = (-3.0) * g_u1[s];
        let u1 = C64::new(phi.cos(), phi.sin());
        let sm = g_su2[s].to_su2_matrix();
        for spin in 0..4 {
            for cr in 0..2 {
                for cc in 0..2 {
                    let r = (s * 4 + spin) * 2 + cr;
                    let c = (s * 4 + spin) * 2 + cc;
                    g_dirac[r * n_d16 + c] = sm[cr][cc] * u1;
                }
            }
        }
    }
    let g_r = cmat_mul(
        &cmat_mul(&fr_d4_16.w0_dag_doublet, m_d16, n_d16, &g_dirac, n_d16),
        m_d16,
        n_d16,
        &fr_d4_16.w0_doublet,
        m_d16,
    );
    let v_dag = cmat_dag(&cal_dbl.v_frame, n_d16, m_d16);
    let g_dag = cmat_dag(&g_dirac, n_d16, n_d16);
    let omega = cmat_mul(
        &cmat_mul(&v_dag, m_d16, n_d16, &g_dag, n_d16),
        m_d16,
        n_d16,
        &cal_dbl_p.v_frame,
        m_d16,
    );
    let (_, ph_gr) = complex_lu_det(&g_r, m_d16).unwrap();
    let (_, ph_om) = complex_lu_det(&omega, m_d16).unwrap();
    let expected_ph = wrap_angle_rad(cal_dbl.phase + ph_gr + ph_om);
    let luscher_mod_err = (cal_dbl_p.log_det - cal_dbl.log_det).abs();
    let luscher_ph_err = circular_phase_distance(cal_dbl_p.phase, expected_ph);

    let native_d4_identity_audit_n16 = NativeD4IdentityAudit {
        lattice_label: lat_d4_16.label.clone(),
        site_count: lat_d4_16.site_count,
        singlet_dim: fr_d4_16.n_singlet,
        doublet_dim: n_d16,
        gw_identity_frob_error: cal_dbl
            .gw_err
            .max(cal_dbl_p.gw_err)
            .max(fr_d4_16.free_gw_err),
        gamma_hat_5_sq_frob_error: cal_dbl
            .gh5_sq_err
            .max(cal_dbl_p.gh5_sq_err)
            .max(fr_d4_16.free_gh5_sq_err),
        modified_chiral_sym_frob_error: cal_dbl
            .chiral_err
            .max(cal_dbl_p.chiral_err)
            .max(fr_d4_16.free_chiral_err),
        v_frame_orthonormality_error: cal_dbl.v_ortho_err.max(cal_dbl_p.v_ortho_err),
        v0_orthonormality_error: fr_d4_16.v0_ortho_err,
        v0_projector_error: fr_d4_16.v0_proj_err,
        v0_kramers_error: fr_d4_16.v0_kramers_err,
        lu_vs_qr_log_det_error: lu_vs_qr_log,
        lu_vs_qr_phase_error: lu_vs_qr_ph,
        charge_conjugation_odd_error: cc_odd_err,
        su2_doublet_y0_kramers_accepted: kramers_accepted,
        su2_doublet_y0_kramers_max_sin_arg: kramers_max_sin,
        luscher_modulus_gauge_inv_error: luscher_mod_err,
        luscher_cocycle_phase_error: luscher_ph_err,
    };

    // 2. Small-amplitude (|theta| <= g_1) perturbative U(1)_Y anomaly scaling & curved U -> U^g
    //    gauge variation directly on native 4D D_4 [4,4,2,2] (N=32, 128x128, zero self-loops)!
    let mut sm_rng = SplitMix64::new(0xc432_0001);
    let n_links_32 = lat_d4_32.site_count * lat_d4_32.dirs_per_site;
    let base_fields_32: Vec<Vec<f64>> = (0..6)
        .map(|_| {
            // Small-amplitude (|theta| <= g_1) perturbative link fields on [4,4,2,2] activating nonzero F_{mu nu} F~_{mu nu}
            (0..n_links_32)
                .map(|_| 2.0 * sm_rng.next_open_unit() - 1.0)
                .collect()
        })
        .collect();
    let gauge_alpha_32: Vec<f64> = (0..lat_d4_32.site_count)
        .map(|_| 2.0 * sm_rng.next_open_unit() - 1.0)
        .collect();

    // Explicitly verify interacting Ginsparg-Wilson identity at g_1 = 0.08, q6y = 6 on N = 32
    let interacting_ang_32: Vec<f64> = base_fields_32[0].iter().map(|&v| 0.08 * v).collect();
    let interacting_blk_32 =
        eval_chiral_overlap_block(&lat_d4_32, &fr_d4_32, &interacting_ang_32, None, 6, 1.0, true)
            .expect("Interacting g_1=0.08 q6y=6 block on D_4 [4,4,2,2] must be invertible");
    let interacting_g08_gw_err = interacting_blk_32.gw_err;

    let eval_smooth_batch_32 = |g1: f64| -> (f64, f64, f64, f64) {
        let res: Vec<(f64, f64, f64, f64)> = base_fields_32
            .par_iter()
            .map(|base| {
                let ang: Vec<f64> = base.iter().map(|&v| g1 * v).collect();
                let (sm, cub, lin, vl, _) =
                    eval_sm16_phases_u1(&lat_d4_32, &fr_d4_32, &ang).expect("perturbative D_4 [4,4,2,2]");
                (sm, cub, lin, vl)
            })
            .collect();
        let cnt = res.len() as f64;
        let sm_rms = (res.iter().map(|r| r.0 * r.0).sum::<f64>() / cnt).sqrt();
        let cub_rms = (res.iter().map(|r| r.1 * r.1).sum::<f64>() / cnt).sqrt();
        let lin_rms = (res.iter().map(|r| r.2 * r.2).sum::<f64>() / cnt).sqrt();
        let vl_rms = (res.iter().map(|r| r.3 * r.3).sum::<f64>() / cnt).sqrt();
        (sm_rms, cub_rms, lin_rms, vl_rms)
    };
    let s03 = eval_smooth_batch_32(0.03);
    let s08 = eval_smooth_batch_32(0.08);
    let log_r = (0.08_f64 / 0.03_f64).ln();

    // Average curved U -> U^g gauge variation (RMS) across all 6 configurations
    let eval_curved_gv_32 = |scale: f64| -> (f64, f64, f64) {
        let res: Vec<(f64, f64, f64)> = base_fields_32
            .par_iter()
            .map(|base| {
                let u0: Vec<f64> = base.iter().map(|&v| scale * v).collect();
                let mut u1 = vec![0.0_f64; n_links_32];
                for s in 0..lat_d4_32.site_count {
                    for d in 0..lat_d4_32.dirs_per_site {
                        let tgt = lat_d4_32.target[s][d];
                        let idx = s * lat_d4_32.dirs_per_site + d;
                        u1[idx] = u0[idx] + scale * (gauge_alpha_32[s] - gauge_alpha_32[tgt]);
                    }
                }
                let (sm0, cub0, lin0, _, _) =
                    eval_sm16_phases_u1(&lat_d4_32, &fr_d4_32, &u0).unwrap();
                let (sm1, cub1, lin1, _, _) =
                    eval_sm16_phases_u1(&lat_d4_32, &fr_d4_32, &u1).unwrap();
                (
                    wrap_angle_rad(sm1 - sm0),
                    wrap_angle_rad(cub1 - cub0),
                    wrap_angle_rad(lin1 - lin0),
                )
            })
            .collect();
        let cnt = res.len() as f64;
        (
            (res.iter().map(|r| r.0 * r.0).sum::<f64>() / cnt).sqrt(),
            (res.iter().map(|r| r.1 * r.1).sum::<f64>() / cnt).sqrt(),
            (res.iter().map(|r| r.2 * r.2).sum::<f64>() / cnt).sqrt(),
        )
    };
    let gv03 = eval_curved_gv_32(0.03);
    let gv08 = eval_curved_gv_32(0.08);

    let native_d4_smooth_anomaly_audit_n32 = NativeD4SmoothAnomalyAudit {
        lattice_label: lat_d4_32.label.clone(),
        site_count: lat_d4_32.site_count,
        singlet_dim: fr_d4_32.n_singlet,
        free_gw_err: fr_d4_32.free_gw_err,
        interacting_g08_gw_err,
        smooth_g03_sm16_rms: s03.0,
        smooth_g08_sm16_rms: s08.0,
        sm16_scaling_exponent: (s08.0 / s03.0).ln() / log_r,
        smooth_g03_cubic_anom_rms: s03.1,
        smooth_g08_cubic_anom_rms: s08.1,
        cubic_anom_scaling_exponent: (s08.1 / s03.1).ln() / log_r,
        smooth_g03_linear_anom_rms: s03.2,
        smooth_g08_linear_anom_rms: s08.2,
        linear_anom_scaling_exponent: (s08.2 / s03.2).ln() / log_r,
        curved_gauge_var_g03_sm16: gv03.0,
        curved_gauge_var_sm16_exponent: (gv08.0 / gv03.0).ln() / log_r,
        curved_gauge_var_g03_cubic_anom: gv03.1,
        curved_gauge_var_cubic_anom_exponent: (gv08.1 / gv03.1).ln() / log_r,
        curved_gauge_var_g03_linear_anom: gv03.2,
        curved_gauge_var_linear_anom_exponent: (gv08.2 / gv03.2).ln() / log_r,
        vector_like_rms_max: s03.3.max(s08.3),
    };

    // 3. Direct Head-to-Head Rough-Haar U(1)_Y Complex-Phase RMS Test: Native 4D D_4 vs Matched 4D Z^4!
    //    Tested under BOTH:
    //      (a) INDEPENDENT_LINKS: every link drawn i.i.d. Haar U(1) in [-pi, pi)
    //      (b) MATCHED_4V_FIELD: identical 4*N site potential A_mu(x) in [-pi, pi) projected onto D_4 vs Z^4!
    let run_haar_pair = |lat_d4: &OverlapLattice,
                         fr_d4: &ReferenceFrames,
                         lat_z4: &OverlapLattice,
                         fr_z4: &ReferenceFrames,
                         mode: &str,
                         target_samples: usize,
                         max_draws: usize,
                         seed: u64|
     -> RoughHaarComparisonRow {
        let eval_ensemble = |lat: &OverlapLattice, fr: &ReferenceFrames, is_matched_field: bool, e_seed: u64| {
            // Generate deterministic batch of max_draws candidates and evaluate in parallel via rayon,
            // then take the first `target_samples` accepted Q_top=0 draws in exact index order!
            let candidates: Vec<Vec<f64>> = (0..max_draws)
                .map(|draw| {
                    let mut r = SplitMix64::new(e_seed.wrapping_add((draw as u64).wrapping_mul(10_007)));
                    if is_matched_field {
                        let a_site: Vec<[f64; 4]> = (0..lat.site_count)
                            .map(|_| {
                                [
                                    (2.0 * r.next_open_unit() - 1.0) * PI,
                                    (2.0 * r.next_open_unit() - 1.0) * PI,
                                    (2.0 * r.next_open_unit() - 1.0) * PI,
                                    (2.0 * r.next_open_unit() - 1.0) * PI,
                                ]
                            })
                            .collect();
                        project_site_vector_field_to_links(lat, &a_site)
                    } else {
                        (0..(lat.site_count * lat.dirs_per_site))
                            .map(|_| (2.0 * r.next_open_unit() - 1.0) * PI)
                            .collect()
                    }
                })
                .collect();

            let evaluated: Vec<Option<(f64, f64, f64)>> = candidates
                .par_iter()
                .map(|ang| eval_sm16_and_vl_only(lat, fr, ang))
                .collect();

            let mut sm_list = Vec::with_capacity(target_samples);
            let mut vl_list = Vec::with_capacity(target_samples);
            let mut rejected = 0usize;
            let mut min_hw = f64::INFINITY;
            for item in evaluated {
                if sm_list.len() >= target_samples {
                    break;
                }
                match item {
                    Some((sm, vl, hw)) => {
                        sm_list.push(sm);
                        vl_list.push(vl);
                        min_hw = min_hw.min(hw);
                    }
                    None => rejected += 1,
                }
            }
            let acc = sm_list.len();
            assert!(acc >= 4, "Too few Q_top=0 accepted rough Haar samples on {}: {acc}", lat.label);
            let acc_f = acc as f64;
            let mean_cos = sm_list.iter().map(|t| t.cos()).sum::<f64>() / acc_f;
            let sum_sq: f64 = sm_list.iter().map(|t| t * t).sum();
            let sm_rms = (sum_sq / acc_f).sqrt();
            // Leave-one-out jackknife standard error on the RMS estimator
            let jack_rms: Vec<f64> = sm_list
                .iter()
                .map(|&t| ((sum_sq - t * t).max(0.0) / (acc_f - 1.0)).sqrt())
                .collect();
            let j_mean = jack_rms.iter().sum::<f64>() / acc_f;
            let sm_rms_se = (jack_rms
                .iter()
                .map(|&v| (v - j_mean) * (v - j_mean))
                .sum::<f64>()
                * ((acc_f - 1.0) / acc_f))
                .sqrt();
            let vl_rms = (vl_list.iter().map(|t| t * t).sum::<f64>() / acc_f).sqrt();
            (acc, rejected, min_hw, mean_cos, sm_rms, sm_rms_se, vl_rms)
        };

        let is_matched = mode == "MATCHED_4V_FIELD";
        let d4_res = eval_ensemble(lat_d4, fr_d4, is_matched, seed);
        let z4_res = eval_ensemble(lat_z4, fr_z4, is_matched, if is_matched { seed } else { seed + 0x0010_0000 });
        let ratio = d4_res.4 / z4_res.4.max(1e-15);
        let ratio_se = ratio
            * (d4_res.5 / d4_res.4.max(1e-15)).hypot(z4_res.5 / z4_res.4.max(1e-15));
        RoughHaarComparisonRow {
            volume_n: lat_d4.site_count,
            singlet_dim: fr_d4.n_singlet,
            ensemble_mode: mode.to_string(),
            d4_label: lat_d4.label.clone(),
            z4_label: lat_z4.label.clone(),
            d4_accepted: d4_res.0,
            d4_rejected: d4_res.1,
            d4_min_abs_hw: d4_res.2,
            d4_sm16_mean_cos: d4_res.3,
            d4_sm16_rms_phase: d4_res.4,
            d4_sm16_rms_phase_se: d4_res.5,
            d4_vector_like_rms: d4_res.6,
            z4_accepted: z4_res.0,
            z4_rejected: z4_res.1,
            z4_min_abs_hw: z4_res.2,
            z4_sm16_mean_cos: z4_res.3,
            z4_sm16_rms_phase: z4_res.4,
            z4_sm16_rms_phase_se: z4_res.5,
            z4_vector_like_rms: z4_res.6,
            rms_ratio_d4_over_z4: ratio,
            rms_ratio_d4_over_z4_se: ratio_se,
        }
    };

    let rough_haar_head_to_head = vec![
        run_haar_pair(&lat_d4_8, &fr_d4_8, &lat_z4_8, &fr_z4_8, "INDEPENDENT_LINKS", 24, 96, 0xc508_0001),
        run_haar_pair(&lat_d4_16, &fr_d4_16, &lat_z4_16, &fr_z4_16, "INDEPENDENT_LINKS", 20, 96, 0xc516_0001),
        run_haar_pair(&lat_d4_32, &fr_d4_32, &lat_z4_32, &fr_z4_32, "INDEPENDENT_LINKS", 12, 64, 0xc532_0001),
        run_haar_pair(&lat_d4_8, &fr_d4_8, &lat_z4_8, &fr_z4_8, "MATCHED_4V_FIELD", 24, 96, 0xc608_0001),
        run_haar_pair(&lat_d4_16, &fr_d4_16, &lat_z4_16, &fr_z4_16, "MATCHED_4V_FIELD", 20, 96, 0xc616_0001),
        run_haar_pair(&lat_d4_32, &fr_d4_32, &lat_z4_32, &fr_z4_32, "MATCHED_4V_FIELD", 12, 64, 0xc632_0001),
    ];

    // 4. Export an exact N = 8 native 4D D_4 [2,2,2,2] (32x32) U(1)_Y sample for independent pure-TS cross-parity check!
    let mut par_rng = SplitMix64::new(0xc777_0001);
    let par_u1_8: Vec<f64> = (0..(lat_d4_8.site_count * lat_d4_8.dirs_per_site))
        .map(|_| 0.15 * (2.0 * par_rng.next_open_unit() - 1.0))
        .collect();
    let par_blk = eval_chiral_overlap_block(&lat_d4_8, &fr_d4_8, &par_u1_8, None, 2, 1.0, true)
        .expect("Parity N=8 block must succeed");
    let ts_cross_parity_n8 = TsCrossParitySample {
        lattice_label: lat_d4_8.label.clone(),
        q6y: 2,
        u1_angles: par_u1_8,
        free_min_abs_hw: fr_d4_8.free_min_abs_hw,
        gw_err: par_blk.gw_err,
        log_det: par_blk.log_det,
        phase_rad: par_blk.phase,
    };

    PartCResult {
        overlap_mass_m0: OVERLAP_MASS_M0,
        wilson_r: OVERLAP_WILSON_R,
        topology_audits,
        doubler_spectrum,
        native_d4_identity_audit_n16,
        native_d4_smooth_anomaly_audit_n32,
        rough_haar_head_to_head,
        ts_cross_parity_n8,
    }
}

// =================================================================================================
// SECTION 5. TOP-LEVEL PAYLOAD, DISCLOSURE & HUMAN-READABLE STDOUT
// =================================================================================================

#[derive(Clone, Debug, Serialize)]
struct ParameterDisclosure {
    k_continuous: usize,
    k_discrete: usize,
    deterministic_prng_spec: String,
    continuous_controls: Vec<String>,
    discrete_controls: Vec<String>,
    regulators_and_tolerances: Vec<String>,
}

#[derive(Clone, Debug, Serialize)]
struct FullLabOutput {
    disclosure: ParameterDisclosure,
    part_a: PartAResult,
    part_b: PartBResult,
    part_c: PartCResult,
}

fn print_human_summary(out: &FullLabOutput) {
    println!("========================================================================================================");
    println!("LARGE-SCALE NATIVE 4D D_4 SIMPLE-QUOTIENT GAUGE, SIMPLE-D_4 GAUGED Spin(7) SMG & NATIVE 4D D_4 OVERLAP");
    println!("========================================================================================================");
    println!(
        "Disclosure: k_continuous = {}, k_discrete = {} (zero empirical curve fitting)",
        out.disclosure.k_continuous, out.disclosure.k_discrete
    );
    println!("PRNG: {}", out.disclosure.deterministic_prng_spec);

    println!("\n--- PART A: SAME-TOPOLOGY SIMPLE-QUOTIENT LOOPY 4D D_4 BINDER CROSSING (N = 128, 256, 648) ---");
    println!(
        "beta_BP(z_h=24) = {:.6} | exact (1-u_5)_Bess = {:.6} | overrelax dS = {:.2e} | max hot-cold near-crit = {:.4} | max Bessel res = {:.5}",
        out.part_a.bethe_peierls_beta_c_z24,
        out.part_a.exact_free_leaf_radial_disorder_ir5,
        out.part_a.overrelaxation_action_conservation_error,
        out.part_a.max_hot_vs_cold_near_critical_diff,
        out.part_a.free_leaf_zero_horiz_bessel_residual_max
    );
    for t in &out.part_a.topology_audits {
        println!(
            "  {:<44} | N={:>3} | sEdges={:>4} | 2cyc={} | dNbr={:>2} | simpTri={:>5} | gaugeInv={:.2e}",
            t.label,
            t.site_count,
            t.simple_edge_count,
            t.parallel_two_cycle_count,
            t.distinct_neighbors_per_site,
            t.simple_triangle_count,
            t.local_gauge_invariance_error
        );
    }
    println!("Simple D_4 Binder crossings (0 parallel 2-cycles on ALL volumes):");
    for c in &out.part_a.d4_binder_crossings {
        if let (Some(bc), Some(se), Some(db)) =
            (c.crossing_beta, c.crossing_se, c.delta_beta_vs_bp)
        {
            println!(
                "  D_4 U4({:<7}): beta_c = {:.5} +/- {:.5} | Delta beta_c vs BP = {:+.5} | gamma/(d*nu) = {:.3} +/- {:.3} | flips={}",
                c.pair_label,
                bc,
                se,
                db,
                c.susceptibility_gamma_over_d_nu.unwrap_or(0.0),
                c.susceptibility_gamma_over_d_nu_se.unwrap_or(0.0),
                c.sign_change_count_in_critical_window
            );
        } else {
            println!("  D_4 U4({:<7}): no sign-change crossing in scan", c.pair_label);
        }
    }
    println!("Matched triangle-free simple z_h=24 bipartite control crossings:");
    for c in &out.part_a.bipartite_binder_crossings {
        if let (Some(bc), Some(se), Some(db)) =
            (c.crossing_beta, c.crossing_se, c.delta_beta_vs_bp)
        {
            println!(
                "  Rnd U4({:<7}): beta_c = {:.5} +/- {:.5} | Delta beta_c vs BP = {:+.5} | gamma/(d*nu) = {:.3} +/- {:.3} | flips={}",
                c.pair_label,
                bc,
                se,
                db,
                c.susceptibility_gamma_over_d_nu.unwrap_or(0.0),
                c.susceptibility_gamma_over_d_nu_se.unwrap_or(0.0),
                c.sign_change_count_in_critical_window
            );
        } else {
            println!("  Rnd U4({:<7}): no sign-change crossing in scan", c.pair_label);
        }
    }
    for cmp in &out.part_a.d4_vs_bipartite_comparisons {
        println!(
            "  D_4 - Rnd ({:<7}, sameShape={}): Delta = {:+.5} +/- {:.5} ({:+.2} sigma)",
            cmp.pair_label,
            cmp.same_torus_shape_family,
            cmp.delta_d4_minus_bipartite,
            cmp.combined_se,
            cmp.z_sigma
        );
    }

    println!("\n--- PART B: SIMPLE-4D-D_4 (N = 128 -> 256, 0 2-CYCLES) GAUGED Spin(7) SMG ---");
    println!(
        "max beta_g=0 residual = {:.5} (max Z = {:.2}) | max Landau grad (all runs) = {:.3e} | max SMG hot-cold (L_H={:.4}, chiRel={:.3})",
        out.part_b.max_zero_beta_abs_residual,
        out.part_b.max_zero_beta_z_score,
        out.part_b.max_landau_grad_all_runs,
        out.part_b.max_hot_vs_cold_smg_link_overlap_diff,
        out.part_b.max_hot_vs_cold_smg_chi_rel_diff
    );
    for r in &out.part_b.fss_rows {
        println!(
            "  {:<30} | bg={:<3} | P(256)={:>6.4} | LH(256)={:>+7.4} | chiG={:>5.2}->{:>5.2} | stagG={:>5.2}->{:>5.2} | chiL={:>6.2}->{:>6.2} (aL={:>+5.2}) | stagL={:>6.2}->{:>6.2} (asL={:>+5.2}) | {}",
            r.regime_label,
            r.beta_gauge_label,
            r.volume_256.mean_plaquette,
            r.volume_256.link_higgs_overlap,
            r.volume_128.chi_gauge,
            r.volume_256.chi_gauge,
            r.volume_128.chi_stag_gauge,
            r.volume_256.chi_stag_gauge,
            r.volume_128.chi_landau,
            r.volume_256.chi_landau,
            r.alpha_chi_landau_128_to_256,
            r.volume_128.chi_stag_landau,
            r.volume_256.chi_stag_landau,
            r.alpha_chi_stag_landau_128_to_256,
            r.verdict
        );
    }

    println!("\n--- PART C: NATIVE 4D D_4 MASSLESS OVERLAP FERMIONS & HEAD-TO-HEAD ROUGH-HAAR U(1)_Y (D_4 vs Z^4) ---");
    for t in &out.part_c.topology_audits {
        println!(
            "  Topo {:<44} | N={:>2} | dirs={:>2} | dNbr={:>2} | 2cyc={:>3} | selfLoop={:>2} | slFree={} | 2cycFree={}",
            t.lattice_label,
            t.site_count,
            t.dirs_per_site,
            t.distinct_neighbors_per_site,
            t.parallel_two_cycle_count,
            t.self_loop_count,
            t.is_self_loop_free,
            t.is_two_cycle_free
        );
    }
    let id = &out.part_c.native_d4_identity_audit_n16;
    println!(
        "D_4/2D_4 (N=16, 64x64 / 128x128): GW={:.2e} | gh5^2={:.2e} | chiral={:.2e} | V_ortho={:.2e} | LU/QR=({:.2e},{:.2e}) | ccOdd={:.2e} | Kramers({}/4)={:.2e} | Luscher=({:.2e},{:.2e})",
        id.gw_identity_frob_error,
        id.gamma_hat_5_sq_frob_error,
        id.modified_chiral_sym_frob_error,
        id.v_frame_orthonormality_error,
        id.lu_vs_qr_log_det_error,
        id.lu_vs_qr_phase_error,
        id.charge_conjugation_odd_error,
        id.su2_doublet_y0_kramers_accepted,
        id.su2_doublet_y0_kramers_max_sin_arg,
        id.luscher_modulus_gauge_inv_error,
        id.luscher_cocycle_phase_error
    );
    let sm = &out.part_c.native_d4_smooth_anomaly_audit_n32;
    println!(
        "Native D_4 [4,4,2,2] (N=32, 128x128) small-amp g1=0.03->0.08: GW(free={:.2e}, g08={:.2e}) | SM16 exp={:.2} | CubicAnom exp={:.2} | Lin+CubAnom exp={:.2} | curved GV(6-cfg) exps=({:.2},{:.2},{:.2}) | VecLike={:.2e}",
        sm.free_gw_err,
        sm.interacting_g08_gw_err,
        sm.sm16_scaling_exponent,
        sm.cubic_anom_scaling_exponent,
        sm.linear_anom_scaling_exponent,
        sm.curved_gauge_var_sm16_exponent,
        sm.curved_gauge_var_cubic_anom_exponent,
        sm.curved_gauge_var_linear_anom_exponent,
        sm.vector_like_rms_max
    );
    for row in &out.part_c.rough_haar_head_to_head {
        println!(
            "  N={:>2} ({:<17}): D_4 RMS={:.4}+/-{:.4} (<cos>={:.4}, acc={}/rej={}) vs Z^4 RMS={:.4}+/-{:.4} (<cos>={:.4}, acc={}/rej={}) | D_4/Z^4={:.3}+/-{:.3} | VL=({:.2e},{:.2e})",
            row.volume_n,
            row.ensemble_mode,
            row.d4_sm16_rms_phase,
            row.d4_sm16_rms_phase_se,
            row.d4_sm16_mean_cos,
            row.d4_accepted,
            row.d4_rejected,
            row.z4_sm16_rms_phase,
            row.z4_sm16_rms_phase_se,
            row.z4_sm16_mean_cos,
            row.z4_accepted,
            row.z4_rejected,
            row.rms_ratio_d4_over_z4,
            row.rms_ratio_d4_over_z4_se,
            row.d4_vector_like_rms,
            row.z4_vector_like_rms
        );
    }
}

fn main() {
    let args = CliArgs::parse();
    let t0 = Instant::now();

    let q128 = build_d4_quotient(D4QuotientSpec::Ortho([4, 4, 4, 4]));
    let q256 = build_d4_quotient(D4QuotientSpec::IsotropicScaled(4));
    let q648 = build_d4_quotient(D4QuotientSpec::Ortho([6, 6, 6, 6]));

    let t_a = Instant::now();
    let part_a = run_part_a(&q128, &q256, &q648);
    let dur_a = t_a.elapsed().as_secs_f64();

    let t_b = Instant::now();
    let part_b = run_part_b(&q128, &q256);
    let dur_b = t_b.elapsed().as_secs_f64();

    let t_c = Instant::now();
    let part_c = run_part_c();
    let dur_c = t_c.elapsed().as_secs_f64();

    let disclosure = ParameterDisclosure {
        k_continuous: 0,
        k_discrete: 0,
        deterministic_prng_spec: "Pinned 64-bit SplitMix64 seeding per-task 32-bit xoshiro128** (Parts A & B) and 64-bit SplitMix64 (topology & Part C); deterministic rayon index collection; zero wall-clock or ambient RNG".to_string(),
        continuous_controls: vec![
            "Part A: beta_UV = 8.88, w = phi^-2 = 0.381966011250, L_5 = 6, beta_horiz in {0.0, 0.83, 0.850, 0.859335, 0.868, 0.876, 0.884, 0.895, 2.50}".to_string(),
            "Part B: Spin(7) cluster y_Yuk = 1.0, beta_T = 2.0, t_hop = 1.0, (beta_rotor, g_4f) in {(+0.8,0), (0,0), (0,1), (0,2), (-0.5,1), (-4.0,2)}, beta_gauge in {0.0, 1.0, 2.0, 4.0, Inf}".to_string(),
            "Part C: native 4D D_4 vs Z^4 Neuberger overlap m_0 = 1.00 (exact midpoint of single-species window (0, 2)), r_W = 1.00, small-amplitude (|theta| <= g_1) g_1 in {0.03, 0.08}, rough Haar U(1) in [-pi, pi)".to_string(),
        ],
        discrete_controls: vec![
            "Part A: strictly simple 2-cycle-free 4D D_4 quotients N=128 ([4,4,4,4], 4096 tri) & N=648 ([6,6,6,6], 20736 tri) [same orthogonal torus family] + N=256 (D_4/4D_4 isotropic, 8192 tri) paired against matched simple triangle-free z_h=24 random bipartite controls (N=128, 256, 648)".to_string(),
            "Part B: strictly simple 2-cycle-free 4D D_4 gauge lattices N=128 ([4,4,4,4], 1536 unit-mult edges, 4096 unit-mult triangles) and N=256 (D_4/4D_4, 3072 unit-mult edges, 8192 unit-mult triangles), exact Z_2 Polyakov cuts along all 4 axes".to_string(),
            "Part C: self-loop-free native 4D D_4 tori N=8 ([2,2,2,2], 32x32, period-2 2-cycles), N=16 (D_4/2D_4 isotropic, 64x64 / 128x128 doublet, period-2 2-cycles), N=32 ([4,4,2,2], 128x128, period-2 2-cycles along L_2=L_3=2) paired head-to-head against matched-volume 4D Z^4 tori ([2,2,2,1] with L_3=1 self-loop axis, [2,2,2,2], [4,2,2,2])".to_string(),
        ],
        regulators_and_tolerances: vec![
            "Part A: 12/16/8 independent hot/cold critical blocks at N=128/256/648, jackknife U_4 +/- SE, propagated gamma/(d*nu) +/- SE, Kennedy-Pendleton heat-bath + overrelaxation (dS < 1e-13) + embedded-Ising Z_2 Wolff clusters".to_string(),
            "Part B: N_q=16 Gauss-Legendre S^3 quadrature, 6 hot/cold blocks (8 at beta_gauge=0) with AF-seeded cold starts for AF Neel, converged overrelaxed Landau gauge fixing (max |d_mu A_mu| < 4e-8) + 6 five-copy Gribov audits (beta_g = 1, 2, 4)".to_string(),
            "Part C: faer complex Hermitian eigendecomposition with fail-closed Hermiticity (< 1e-11), |lambda(H_W)| > 1e-8, min lambda(V_0^dag P_hat_L V_0) > 1e-8, Q_top = 0 enforcement, dual LU & Householder QR determinants, jackknife RMS SEs".to_string(),
        ],
    };

    let output = FullLabOutput {
        disclosure,
        part_a,
        part_b,
        part_c,
    };

    if let Some(ref path) = args.output {
        let json_str = serde_json::to_string_pretty(&output).expect("JSON serialization failed");
        fs::write(path, json_str).expect("Failed to write JSON output file");
    }

    if args.json {
        let json_str = serde_json::to_string(&output).expect("JSON serialization failed");
        println!("{json_str}");
    } else {
        print_human_summary(&output);
    }

    eprintln!(
        "[timing] total={:.3}s (PartA={:.3}s, PartB={:.3}s, PartC={:.3}s)",
        t0.elapsed().as_secs_f64(),
        dur_a,
        dur_b,
        dur_c
    );
}
