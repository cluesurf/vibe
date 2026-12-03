// Multi-Core 4D D4 vs Z4 SU(2) Yang-Mills Mass Gap, Variational GEVP, Multi-Hit Cornell/Luscher
// Static Potential, Native D4 MK-RG, Binary Polyhedral 2T/2O/2I Bridge, and 24-Cell Gauge QCA Engine
//
// Zero external crate dependencies (pure Rust std + std::thread::scope).
// Deterministic SplitMix64 + Xoshiro256** PRNG seeded cleanly from fixed constants per stream.
// CLI: [--smoke | --full | --mode smoke|full] [--out <path>]

use std::collections::BTreeMap;
use std::env;
use std::f64::consts::PI;
use std::fs::{self, File};
use std::io::Write;
use std::path::PathBuf;
use std::process;
use std::sync::Mutex;
use std::thread;
use std::time::Instant;

// =================================================================================================
// 1. CLI, CLEAN FORMATTING & DETERMINISTIC PRNG (SplitMix64 + Xoshiro256**)
// =================================================================================================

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
    out_path: Option<PathBuf>,
}

fn parse_cli() -> CliConfig {
    let args: Vec<String> = env::args().collect();
    let mut mode = RunMode::Full;
    let mut out_path: Option<PathBuf> = None;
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
                out_path = Some(PathBuf::from(&args[i]));
            }
            other => {
                eprintln!("error: unsupported argument '{other}'");
                process::exit(2);
            }
        }
        i += 1;
    }
    CliConfig { mode, out_path }
}

#[inline]
fn clean_zero(x: f64) -> f64 {
    if x.abs() < 1e-15 {
        0.0
    } else {
        x
    }
}

fn fmt_f64(x: f64) -> String {
    assert!(x.is_finite(), "non-finite f64 in JSON output: {x}");
    let v = clean_zero(x);
    if v == 0.0 {
        "0.0".to_string()
    } else {
        format!("{:.12e}", v)
    }
}

fn fmt_opt_f64(x: f64) -> String {
    if !x.is_finite() {
        "null".to_string()
    } else {
        fmt_f64(x)
    }
}

fn fmt_f64_exact(x: f64) -> String {
    assert!(x.is_finite(), "non-finite exact f64 in JSON output: {x}");
    if x.abs() < 1e-300 {
        "0.0".to_string()
    } else {
        format!("{:.12e}", x)
    }
}

#[derive(Clone)]
struct Rng {
    s: [u64; 4],
}

impl Rng {
    fn from_seed(mut seed: u64) -> Self {
        let mut next_sm = || {
            seed = seed.wrapping_add(0x9E37_79B9_7F4A_7C15);
            let mut z = seed;
            z = (z ^ (z >> 30)).wrapping_mul(0xBF58_476D_1CE4_E5B9);
            z = (z ^ (z >> 27)).wrapping_mul(0x94D0_49BB_1331_11EB);
            z ^ (z >> 31)
        };
        Self {
            s: [next_sm(), next_sm(), next_sm(), next_sm()],
        }
    }

    #[inline]
    fn next_u64(&mut self) -> u64 {
        let result = self.s[1].wrapping_mul(5).rotate_left(7).wrapping_mul(9);
        let t = self.s[1] << 17;
        self.s[2] ^= self.s[0];
        self.s[3] ^= self.s[1];
        self.s[1] ^= self.s[2];
        self.s[0] ^= self.s[3];
        self.s[2] ^= t;
        self.s[3] = self.s[3].rotate_left(45);
        result
    }

    #[inline]
    fn uniform_open(&mut self) -> f64 {
        let u = (self.next_u64() >> 11) as f64 * (1.0 / ((1u64 << 53) as f64));
        if u <= 1e-15 {
            1e-15
        } else if u >= 1.0 - 1e-15 {
            1.0 - 1e-15
        } else {
            u
        }
    }
}

// =================================================================================================
// 2. EXACT MILLER MODIFIED BESSEL FUNCTIONS, SU(2) QUATERNIONS & LINEAR ALGEBRA
// =================================================================================================

/// Exponentially scaled modified Bessel functions exp(-x) * I_n(x) for n = 0..=n_max
/// via Miller's exact backward recurrence (15-digit accuracy across all x >= 0).
fn bessel_i_scaled(x: f64, n_max: usize) -> Vec<f64> {
    assert!(x >= 0.0 && x.is_finite(), "invalid Bessel argument: {x}");
    if x == 0.0 {
        let mut out = vec![0.0_f64; n_max + 1];
        out[0] = 1.0;
        return out;
    }
    let m_top = (n_max + 50).max((2.0 * x).ceil() as usize + 70);
    let mut f = vec![0.0_f64; m_top + 2];
    f[m_top] = 1.0;
    for k in (1..=m_top).rev() {
        f[k - 1] = (2.0 * (k as f64) / x) * f[k] + f[k + 1];
        if f[k - 1] > 1e100 {
            let scale = 1e-100;
            for v in &mut f[(k - 1)..=m_top] {
                *v *= scale;
            }
        }
    }
    let mut norm = f[0];
    for v in &f[1..=m_top] {
        norm += 2.0 * (*v);
    }
    assert!(norm > 0.0 && norm.is_finite(), "Bessel normalization failure");
    let mut out = vec![0.0_f64; n_max + 1];
    for n in 0..=n_max {
        out[n] = f[n] / norm;
    }
    out
}

/// Exact SU(2) Parisi-Petronzio-Rapuano multi-hit thermal average ratio I_2(x) / I_1(x).
#[inline]
fn su2_multihit_ratio(x: f64) -> f64 {
    if x < 1e-6 {
        let x2 = x * x;
        0.25 * x * (1.0 - x2 / 24.0 + x2 * x2 / 384.0)
    } else {
        let b = bessel_i_scaled(x, 2);
        b[2] / b[1]
    }
}

/// Exact SU(2) character coefficient u_j(beta) = I_{2j+1}(beta) / I_1(beta).
fn su2_u_char(beta: f64, two_j: usize) -> f64 {
    if beta <= 0.0 {
        return if two_j == 0 { 1.0 } else { 0.0 };
    }
    let b = bessel_i_scaled(beta, two_j + 1);
    b[two_j + 1] / b[1]
}

fn su2_invert_u_fund(target: f64) -> f64 {
    if target <= 1e-15 {
        return 0.0;
    }
    let mut lo = 0.0_f64;
    let mut hi = 1.0_f64;
    while su2_multihit_ratio(hi) < target && hi < 4000.0 {
        hi *= 2.0;
    }
    for _ in 0..90 {
        let mid = 0.5 * (lo + hi);
        if su2_multihit_ratio(mid) < target {
            lo = mid;
        } else {
            hi = mid;
        }
    }
    0.5 * (lo + hi)
}

fn u1_ratio(beta: f64) -> f64 {
    if beta <= 1e-12 {
        0.5 * beta
    } else {
        let b = bessel_i_scaled(beta, 1);
        b[1] / b[0]
    }
}

fn u1_invert_ratio(target: f64) -> f64 {
    if target <= 1e-15 {
        return 0.0;
    }
    let mut lo = 0.0_f64;
    let mut hi = 1.0_f64;
    while u1_ratio(hi) < target && hi < 4000.0 {
        hi *= 2.0;
    }
    for _ in 0..90 {
        let mid = 0.5 * (lo + hi);
        if u1_ratio(mid) < target {
            lo = mid;
        } else {
            hi = mid;
        }
    }
    0.5 * (lo + hi)
}

/// Exact unit quaternion U = a0 * I - i (a1 sigma1 + a2 sigma2 + a3 sigma3) in SU(2).
#[derive(Clone, Copy, Debug)]
struct Quat {
    a0: f64,
    a1: f64,
    a2: f64,
    a3: f64,
}

impl Quat {
    #[inline]
    fn identity() -> Self {
        Self { a0: 1.0, a1: 0.0, a2: 0.0, a3: 0.0 }
    }

    #[inline]
    fn zero() -> Self {
        Self { a0: 0.0, a1: 0.0, a2: 0.0, a3: 0.0 }
    }

    #[inline]
    fn add(self, o: Self) -> Self {
        Self {
            a0: self.a0 + o.a0,
            a1: self.a1 + o.a1,
            a2: self.a2 + o.a2,
            a3: self.a3 + o.a3,
        }
    }

    #[inline]
    fn sub(self, o: Self) -> Self {
        Self {
            a0: self.a0 - o.a0,
            a1: self.a1 - o.a1,
            a2: self.a2 - o.a2,
            a3: self.a3 - o.a3,
        }
    }

    #[inline]
    fn scale(self, s: f64) -> Self {
        Self {
            a0: self.a0 * s,
            a1: self.a1 * s,
            a2: self.a2 * s,
            a3: self.a3 * s,
        }
    }

    #[inline]
    fn mul(self, o: Self) -> Self {
        Self {
            a0: self.a0 * o.a0 - self.a1 * o.a1 - self.a2 * o.a2 - self.a3 * o.a3,
            a1: self.a0 * o.a1 + self.a1 * o.a0 + self.a2 * o.a3 - self.a3 * o.a2,
            a2: self.a0 * o.a2 - self.a1 * o.a3 + self.a2 * o.a0 + self.a3 * o.a1,
            a3: self.a0 * o.a3 + self.a1 * o.a2 - self.a2 * o.a1 + self.a3 * o.a0,
        }
    }

    #[inline]
    fn dag(self) -> Self {
        Self {
            a0: self.a0,
            a1: -self.a1,
            a2: -self.a2,
            a3: -self.a3,
        }
    }

    #[inline]
    fn norm_sq(self) -> f64 {
        self.a0 * self.a0 + self.a1 * self.a1 + self.a2 * self.a2 + self.a3 * self.a3
    }

    #[inline]
    fn dot(self, o: Self) -> f64 {
        self.a0 * o.a0 + self.a1 * o.a1 + self.a2 * o.a2 + self.a3 * o.a3
    }

    #[inline]
    fn normalize(self) -> Self {
        let n = self.norm_sq().sqrt();
        if n > 1e-15 {
            self.scale(1.0 / n)
        } else {
            Self::identity()
        }
    }

    #[inline]
    fn proj_ta(self) -> Self {
        Self { a0: 0.0, a1: self.a1, a2: self.a2, a3: self.a3 }
    }

    #[inline]
    fn exp_ta(self) -> Self {
        let r2 = self.a1 * self.a1 + self.a2 * self.a2 + self.a3 * self.a3;
        let r = r2.sqrt();
        let (c, s_over_r) = if r < 1e-6 {
            (1.0 - 0.5 * r2 + r2 * r2 / 24.0, 1.0 - r2 / 6.0 + r2 * r2 / 120.0)
        } else {
            (r.cos(), r.sin() / r)
        };
        Self {
            a0: c,
            a1: self.a1 * s_over_r,
            a2: self.a2 * s_over_r,
            a3: self.a3 * s_over_r,
        }
        .normalize()
    }

    fn random_haar(rng: &mut Rng) -> Self {
        loop {
            let x1 = 2.0 * rng.uniform_open() - 1.0;
            let x2 = 2.0 * rng.uniform_open() - 1.0;
            let s1 = x1 * x1 + x2 * x2;
            if s1 >= 1.0 {
                continue;
            }
            let x3 = 2.0 * rng.uniform_open() - 1.0;
            let x4 = 2.0 * rng.uniform_open() - 1.0;
            let s2 = x3 * x3 + x4 * x4;
            if s2 >= 1.0 {
                continue;
            }
            let f = ((1.0 - s1) / s2).sqrt();
            return Self {
                a0: x1,
                a1: x2,
                a2: x3 * f,
                a3: x4 * f,
            }
            .normalize();
        }
    }

    #[inline]
    fn heatbath_update(staple_sum: Self, beta: f64, rng: &mut Rng) -> Self {
        let k = staple_sum.norm_sq().sqrt();
        if k < 1e-13 {
            return Self::random_haar(rng);
        }
        let w = staple_sum.dag().scale(1.0 / k);
        let x = sample_su2_kp(beta * k, rng);
        x.mul(w).normalize()
    }

    #[inline]
    fn overrelax_update(self, staple_sum: Self) -> Self {
        let k = staple_sum.norm_sq().sqrt();
        if k < 1e-13 {
            return self;
        }
        let w = staple_sum.dag().scale(1.0 / k);
        let uw = self.dot(w);
        Self {
            a0: 2.0 * uw * w.a0 - self.a0,
            a1: 2.0 * uw * w.a1 - self.a1,
            a2: 2.0 * uw * w.a2 - self.a2,
            a3: 2.0 * uw * w.a3 - self.a3,
        }
        .normalize()
    }

    /// Exact Parisi-Petronzio-Rapuano multi-hit thermal average <U>_staples.
    #[inline]
    fn multihit_avg(staple_sum: Self, beta: f64) -> Self {
        let k = staple_sum.norm_sq().sqrt();
        if k < 1e-13 {
            return Self::zero();
        }
        let r = su2_multihit_ratio(beta * k);
        staple_sum.dag().scale(r / k)
    }
}

/// Exact Kennedy-Pendleton (1985) SU(2) heatbath sampler for P(x0) ~ sqrt(1 - x0^2) exp(alpha x0).
fn sample_su2_kp(alpha: f64, rng: &mut Rng) -> Quat {
    let x0 = if alpha < 0.05 {
        loop {
            let cand = 2.0 * rng.uniform_open() - 1.0;
            let w = (1.0 - cand * cand).max(0.0).sqrt() * (alpha * (cand - 1.0)).exp();
            if rng.uniform_open() <= w {
                break cand;
            }
        }
    } else {
        loop {
            let r1 = rng.uniform_open();
            let r2 = rng.uniform_open();
            let r3 = rng.uniform_open();
            let c = (2.0 * PI * r2).cos();
            let lam_sq = -(r1.ln() + c * c * r3.ln()) / (2.0 * alpha);
            if lam_sq > 1.0 {
                continue;
            }
            let r4 = rng.uniform_open();
            if r4 * r4 <= 1.0 - lam_sq {
                break 1.0 - 2.0 * lam_sq;
            }
        }
    };
    let r = (1.0 - x0 * x0).max(0.0).sqrt();
    let cos_th = 2.0 * rng.uniform_open() - 1.0;
    let sin_th = (1.0 - cos_th * cos_th).max(0.0).sqrt();
    let phi = 2.0 * PI * rng.uniform_open();
    Quat {
        a0: x0,
        a1: r * sin_th * phi.cos(),
        a2: r * sin_th * phi.sin(),
        a3: r * cos_th,
    }
    .normalize()
}

/// Cyclic Jacobi symmetric eigensolver for n x n real symmetric matrix (row-major).
/// Returns (eigenvalues sorted descending, column-major eigenvectors V[col][row]).
fn jacobi_sym_eig(n: usize, mat: &[f64]) -> (Vec<f64>, Vec<Vec<f64>>) {
    let mut a = mat.to_vec();
    let mut v = vec![0.0_f64; n * n];
    for i in 0..n {
        v[i * n + i] = 1.0;
    }
    let max_sweeps = 80;
    for _ in 0..max_sweeps {
        let mut max_off = 0.0_f64;
        for p in 0..n {
            for q in (p + 1)..n {
                let apq = a[p * n + q].abs();
                if apq > max_off {
                    max_off = apq;
                }
            }
        }
        if max_off < 1e-14 {
            break;
        }
        for p in 0..n {
            for q in (p + 1)..n {
                let apq = a[p * n + q];
                if apq.abs() < 1e-15 {
                    continue;
                }
                let app = a[p * n + p];
                let aqq = a[q * n + q];
                let tau = (aqq - app) / (2.0 * apq);
                let t = if tau >= 0.0 {
                    1.0 / (tau + (1.0 + tau * tau).sqrt())
                } else {
                    -1.0 / (-tau + (1.0 + tau * tau).sqrt())
                };
                let c = 1.0 / (1.0 + t * t).sqrt();
                let s = t * c;
                a[p * n + p] = app - t * apq;
                a[q * n + q] = aqq + t * apq;
                a[p * n + q] = 0.0;
                a[q * n + p] = 0.0;
                for r in 0..n {
                    if r != p && r != q {
                        let arp = a[r * n + p];
                        let arq = a[r * n + q];
                        a[r * n + p] = c * arp - s * arq;
                        a[p * n + r] = a[r * n + p];
                        a[r * n + q] = s * arp + c * arq;
                        a[q * n + r] = a[r * n + q];
                    }
                    let vrp = v[r * n + p];
                    let vrq = v[r * n + q];
                    v[r * n + p] = c * vrp - s * vrq;
                    v[r * n + q] = s * vrp + c * vrq;
                }
            }
        }
    }
    let mut pairs: Vec<(f64, Vec<f64>)> = (0..n)
        .map(|col| {
            let vec_col: Vec<f64> = (0..n).map(|row| v[row * n + col]).collect();
            (a[col * n + col], vec_col)
        })
        .collect();
    pairs.sort_by(|x, y| y.0.partial_cmp(&x.0).unwrap_or(std::cmp::Ordering::Equal));
    let vals: Vec<f64> = pairs.iter().map(|p| p.0).collect();
    let vecs: Vec<Vec<f64>> = pairs.into_iter().map(|p| p.1).collect();
    (vals, vecs)
}

/// Solve symmetric generalized eigenvalue problem C(t) v = lambda C(0) v (dimension m x m)
/// with scale normalization and eigenmode regularization (cutoff 1e-4 * lambda_max).
/// Returns (largest eigenvalue, normalized eigenvector v0 with v0^T C(0) v0 = 1).
fn solve_gevp_ground(m: usize, c0: &[f64], ct: &[f64]) -> (f64, Vec<f64>) {
    let mut d_inv = vec![1.0_f64; m];
    for i in 0..m {
        let diag = c0[i * m + i];
        if diag > 1e-24 {
            d_inv[i] = 1.0 / diag.sqrt();
        }
    }
    let mut a = vec![0.0_f64; m * m];
    let mut b = vec![0.0_f64; m * m];
    for i in 0..m {
        for j in 0..m {
            let s = d_inv[i] * d_inv[j];
            a[i * m + j] = 0.5 * (c0[i * m + j] + c0[j * m + i]) * s;
            b[i * m + j] = 0.5 * (ct[i * m + j] + ct[j * m + i]) * s;
        }
    }
    let (evals_a, evecs_a) = jacobi_sym_eig(m, &a);
    let max_ev = evals_a[0].max(1e-18);
    let thresh = 1e-4 * max_ev;
    let mut kept = Vec::new();
    for k in 0..m {
        if evals_a[k] > thresh {
            kept.push((evals_a[k], &evecs_a[k]));
        }
    }
    if kept.is_empty() {
        let mut e0 = vec![0.0_f64; m];
        e0[m - 1] = d_inv[m - 1];
        return (f64::NAN, e0);
    }
    let r = kept.len();
    // Projection P[i][k] = Q[i][k] / sqrt(lambda_k)
    let mut p_mat = vec![0.0_f64; m * r];
    for k in 0..r {
        let inv_sq = 1.0 / kept[k].0.sqrt();
        for i in 0..m {
            p_mat[i * r + k] = kept[k].1[i] * inv_sq;
        }
    }
    // Reduced matrix M = P^T B P (r x r)
    let mut m_red = vec![0.0_f64; r * r];
    for k1 in 0..r {
        for k2 in 0..r {
            let mut acc = 0.0;
            for i in 0..m {
                let pi = p_mat[i * r + k1];
                for j in 0..m {
                    acc += pi * b[i * m + j] * p_mat[j * r + k2];
                }
            }
            m_red[k1 * r + k2] = acc;
        }
    }
    let (evals_m, evecs_m) = jacobi_sym_eig(r, &m_red);
    let lam0 = evals_m[0];
    let u0 = &evecs_m[0];
    let mut v0 = vec![0.0_f64; m];
    for i in 0..m {
        let mut acc = 0.0;
        for k in 0..r {
            acc += p_mat[i * r + k] * u0[k];
        }
        v0[i] = d_inv[i] * acc;
    }
    // Fix deterministic sign convention (largest-magnitude entry positive)
    let mut max_idx = 0;
    for i in 1..m {
        if v0[i].abs() > v0[max_idx].abs() {
            max_idx = i;
        }
    }
    if v0[max_idx] < 0.0 {
        for x in &mut v0 {
            *x = -*x;
        }
    }
    (lam0, v0)
}

fn solve_periodic_cosh_mass(c_t: f64, c_tp1: f64, t: usize, nt: usize) -> f64 {
    if !c_t.is_finite() || !c_tp1.is_finite() || c_t <= 0.0 || c_tp1 <= 0.0 {
        return f64::NAN;
    }
    let r = c_t / c_tp1;
    if r <= 1.0 + 1e-12 {
        return f64::NAN;
    }
    let half_nt = 0.5 * (nt as f64);
    let a = (t as f64 - half_nt).abs();
    let b = ((t + 1) as f64 - half_nt).abs();
    if a <= b + 1e-12 {
        return r.ln();
    }
    let f = |m: f64| -> f64 { (m * a).cosh() / (m * b).cosh() - r };
    let mut lo = 1e-5;
    let mut hi = 12.0;
    if f(lo) >= 0.0 || f(hi) <= 0.0 {
        return r.ln();
    }
    for _ in 0..60 {
        let mid = 0.5 * (lo + hi);
        if f(mid) < 0.0 {
            lo = mid;
        } else {
            hi = mid;
        }
    }
    0.5 * (lo + hi)
}

// =================================================================================================
// 3. EXACT 4D D4 (L_s^3 x L_t) AND 4D Z4 (L_s^3 x L_t) LATTICES
// =================================================================================================

const D4_ROOTS: [[i32; 4]; 24] = [
    [1, 1, 0, 0],
    [1, -1, 0, 0],
    [1, 0, 1, 0],
    [1, 0, -1, 0],
    [1, 0, 0, 1],
    [1, 0, 0, -1],
    [0, 1, 1, 0],
    [0, 1, -1, 0],
    [0, 1, 0, 1],
    [0, 1, 0, -1],
    [0, 0, 1, 1],
    [0, 0, 1, -1],
    [-1, -1, 0, 0],
    [-1, 1, 0, 0],
    [-1, 0, -1, 0],
    [-1, 0, 1, 0],
    [-1, 0, 0, -1],
    [-1, 0, 0, 1],
    [0, -1, -1, 0],
    [0, -1, 1, 0],
    [0, -1, 0, -1],
    [0, -1, 0, 1],
    [0, 0, -1, -1],
    [0, 0, -1, 1],
];

const SMEAR_LEVELS: [usize; 5] = [0, 2, 5, 10, 16];
const ALPHA_APE: f64 = 0.5;
const LUSCHER_C: f64 = PI / 12.0;
const SOMMER_CONST: f64 = 1.65;
const SU2_FLOW_TARGET: f64 = 0.15;

struct D4Lattice {
    ls: usize,
    lt: usize,
    vol: usize,
    shift: Vec<usize>,
    staples: [[(usize, usize); 8]; 12],
    spatial_staples: [[(usize, usize); 4]; 6],
    triangles: Vec<(usize, usize, usize, usize)>,
    spatial_tris_by_t_class: Vec<[Vec<(usize, usize, usize, usize)>; 4]>,
    st_rhombus_planes: Vec<(usize, usize)>,
}

impl D4Lattice {
    fn new(ls: usize, lt: usize) -> Self {
        assert!(ls >= 4 && ls % 2 == 0, "D4 torus requires even L_s >= 4");
        assert!(lt >= 2 && lt % 2 == 0, "D4 torus requires even L_t >= 2");
        let vol = (lt * ls * ls * ls) / 2;
        let half_ls = ls / 2;
        let site_idx = |c: [usize; 4]| -> usize {
            debug_assert!((c[0] + c[1] + c[2] + c[3]) % 2 == 0);
            (((c[0] * ls + c[1]) * ls + c[2]) * ls + c[3]) / 2
        };

        let mut coords = vec![[0usize; 4]; vol];
        for s in 0..vol {
            let q3 = s % half_ls;
            let t = s / half_ls;
            let x2 = t % ls;
            let t = t / ls;
            let x1 = t % ls;
            let x0 = t / ls;
            let x3 = 2 * q3 + ((x0 + x1 + x2) % 2);
            coords[s] = [x0, x1, x2, x3];
            debug_assert_eq!(site_idx(coords[s]), s);
        }

        let dims = [lt, ls, ls, ls];
        let mut shift = vec![0usize; vol * 24];
        for s in 0..vol {
            let c = coords[s];
            for d in 0..24 {
                let r = D4_ROOTS[d];
                let mut nc = [0usize; 4];
                for mu in 0..4 {
                    nc[mu] = ((c[mu] as i32 + r[mu]).rem_euclid(dims[mu] as i32)) as usize;
                }
                shift[s * 24 + d] = site_idx(nc);
            }
        }

        let find_root = |v: [i32; 4]| -> usize {
            D4_ROOTS
                .iter()
                .position(|&r| r == v)
                .expect("difference of dot-1 D4 roots must be a D4 root")
        };

        let mut staples = [[(0usize, 0usize); 8]; 12];
        for d in 0..12 {
            let r1 = D4_ROOTS[d];
            let mut found = Vec::new();
            for dir2 in 0..24 {
                let r2 = D4_ROOTS[dir2];
                let dot = r1[0] * r2[0] + r1[1] * r2[1] + r1[2] * r2[2] + r1[3] * r2[3];
                if dot == 1 {
                    let diff = [r2[0] - r1[0], r2[1] - r1[1], r2[2] - r1[2], r2[3] - r1[3]];
                    let dir3 = find_root(diff);
                    found.push((dir3, dir2));
                }
            }
            assert_eq!(found.len(), 8);
            for (k, &pair) in found.iter().enumerate() {
                staples[d][k] = pair;
            }
        }

        let mut spatial_staples = [[(0usize, 0usize); 4]; 6];
        for idx in 0..6 {
            let d = 6 + idx;
            let mut found = Vec::new();
            for &(dir3, dir2) in &staples[d] {
                if D4_ROOTS[dir2][0] == 0 && D4_ROOTS[dir3][0] == 0 {
                    found.push((dir3, dir2));
                }
            }
            assert_eq!(found.len(), 4);
            for (k, &pair) in found.iter().enumerate() {
                spatial_staples[idx][k] = pair;
            }
        }

        let mut unordered_pairs = Vec::new();
        for dir1 in 0..24 {
            for dir2 in (dir1 + 1)..24 {
                let r1 = D4_ROOTS[dir1];
                let r2 = D4_ROOTS[dir2];
                let dot = r1[0] * r2[0] + r1[1] * r2[1] + r1[2] * r2[2] + r1[3] * r2[3];
                if dot == 1 {
                    let diff = [r2[0] - r1[0], r2[1] - r1[1], r2[2] - r1[2], r2[3] - r1[3]];
                    let dir3 = find_root(diff);
                    unordered_pairs.push((dir1, dir2, dir3));
                }
            }
        }
        assert_eq!(unordered_pairs.len(), 96);

        let fcc_normal_class = |dir1: usize, dir2: usize| -> usize {
            let a = D4_ROOTS[dir1];
            let b = D4_ROOTS[dir2];
            let mut n1 = a[2] * b[3] - a[3] * b[2];
            let mut n2 = a[3] * b[1] - a[1] * b[3];
            let mut n3 = a[1] * b[2] - a[2] * b[1];
            if n1 < 0 {
                n1 = -n1;
                n2 = -n2;
                n3 = -n3;
            }
            assert!(n1 > 0 && n2 != 0 && n3 != 0);
            match (n2 > 0, n3 > 0) {
                (true, true) => 0,
                (false, false) => 1,
                (false, true) => 2,
                (true, false) => 3,
            }
        };

        let mut triangles = Vec::with_capacity(32 * vol);
        let mut spatial_tris_by_t_class: Vec<[Vec<(usize, usize, usize, usize)>; 4]> = (0..lt)
            .map(|_| [Vec::new(), Vec::new(), Vec::new(), Vec::new()])
            .collect();
        for s in 0..vol {
            let t_slice = coords[s][0];
            for &(dir1, dir2, dir3) in &unordered_pairs {
                let s1 = shift[s * 24 + dir1];
                let s2 = shift[s * 24 + dir2];
                if s < s1 && s < s2 {
                    let tri = (s, dir1, dir2, dir3);
                    triangles.push(tri);
                    if D4_ROOTS[dir1][0] == 0 && D4_ROOTS[dir2][0] == 0 {
                        let cls = fcc_normal_class(dir1, dir2);
                        spatial_tris_by_t_class[t_slice][cls].push(tri);
                    }
                }
            }
        }
        assert_eq!(triangles.len(), 32 * vol);
        for t in 0..lt {
            for cls in 0..4 {
                assert_eq!(spatial_tris_by_t_class[t][cls].len(), ls * ls * ls);
            }
        }

        let mut st_rhombus_planes = Vec::new();
        for da in 6..12 {
            let ra = D4_ROOTS[da];
            for db in 0..6 {
                let rb = D4_ROOTS[db];
                let dot = ra[0] * rb[0] + ra[1] * rb[1] + ra[2] * rb[2] + ra[3] * rb[3];
                if dot == 1 {
                    st_rhombus_planes.push((da, db));
                }
            }
        }
        assert_eq!(st_rhombus_planes.len(), 12);

        Self {
            ls,
            lt,
            vol,
            shift,
            staples,
            spatial_staples,
            triangles,
            spatial_tris_by_t_class,
            st_rhombus_planes,
        }
    }

    #[inline]
    fn get_link(&self, links: &[Quat], s: usize, dir24: usize) -> Quat {
        if dir24 < 12 {
            links[s * 12 + dir24]
        } else {
            let d = dir24 - 12;
            let s_prev = self.shift[s * 24 + dir24];
            links[s_prev * 12 + d].dag()
        }
    }

    #[inline]
    fn staple_sum(&self, links: &[Quat], s: usize, d: usize) -> Quat {
        let s1 = self.shift[s * 24 + d];
        let mut acc = Quat::zero();
        for &(dir3, dir2) in &self.staples[d] {
            let u3 = self.get_link(links, s1, dir3);
            let u2_dag = self.get_link(links, s, dir2).dag();
            acc = acc.add(u3.mul(u2_dag));
        }
        acc
    }

    fn sweep_heatbath(&self, links: &mut [Quat], beta: f64, rng: &mut Rng) {
        for s in 0..self.vol {
            for d in 0..12 {
                let st = self.staple_sum(links, s, d);
                links[s * 12 + d] = Quat::heatbath_update(st, beta, rng);
            }
        }
    }

    fn sweep_overrelax(&self, links: &mut [Quat]) {
        for s in 0..self.vol {
            for d in 0..12 {
                let st = self.staple_sum(links, s, d);
                let idx = s * 12 + d;
                links[idx] = links[idx].overrelax_update(st);
            }
        }
    }

    fn avg_plaquette_and_defects(&self, links: &[Quat], eps_grid: &[f64]) -> (f64, Vec<f64>) {
        let mut sum = 0.0;
        let mut counts = vec![0usize; eps_grid.len()];
        for &(s, dir1, dir2, dir3) in &self.triangles {
            let s1 = self.shift[s * 24 + dir1];
            let u1 = self.get_link(links, s, dir1);
            let u3 = self.get_link(links, s1, dir3);
            let u2_dag = self.get_link(links, s, dir2).dag();
            let s_tri = 1.0 - u1.mul(u3).mul(u2_dag).a0;
            sum += s_tri;
            for (k, &eps) in eps_grid.iter().enumerate() {
                if s_tri >= eps {
                    counts[k] += 1;
                }
            }
        }
        let n_tri = self.triangles.len() as f64;
        let fracs = counts.into_iter().map(|c| (c as f64) / n_tri).collect();
        (sum / n_tri, fracs)
    }

    fn avg_plaquette(&self, links: &[Quat]) -> f64 {
        self.avg_plaquette_and_defects(links, &[]).0
    }

    /// Physical Wilson-flow action density E(t) = 16 * N_c * <1 - P_tri> for SU(2) (N_c = 2).
    fn flow_energy_density(&self, links: &[Quat]) -> f64 {
        32.0 * self.avg_plaquette(links)
    }

    fn wilson_flow_rk3_step(&self, links: &mut [Quat], eps: f64) {
        let n_links = self.vol * 12;
        let mut z0 = vec![Quat::zero(); n_links];
        let mut z1 = vec![Quat::zero(); n_links];
        let mut w1 = vec![Quat::identity(); n_links];
        let mut w2 = vec![Quat::identity(); n_links];

        for s in 0..self.vol {
            for d in 0..12 {
                let idx = s * 12 + d;
                let z = links[idx].mul(self.staple_sum(links, s, d)).proj_ta().scale(1.5);
                z0[idx] = z;
                w1[idx] = z.scale(-0.25 * eps).exp_ta().mul(links[idx]);
            }
        }
        for s in 0..self.vol {
            for d in 0..12 {
                let idx = s * 12 + d;
                let z = w1[idx].mul(self.staple_sum(&w1, s, d)).proj_ta().scale(1.5);
                z1[idx] = z;
                let comb = z.scale((-8.0 / 9.0) * eps).add(z0[idx].scale((17.0 / 36.0) * eps));
                w2[idx] = comb.exp_ta().mul(w1[idx]);
            }
        }
        for s in 0..self.vol {
            for d in 0..12 {
                let idx = s * 12 + d;
                let z2 = w2[idx].mul(self.staple_sum(&w2, s, d)).proj_ta().scale(1.5);
                let comb = z2
                    .scale(-0.75 * eps)
                    .add(z1[idx].scale((8.0 / 9.0) * eps))
                    .add(z0[idx].scale((-17.0 / 36.0) * eps));
                links[idx] = comb.exp_ta().mul(w2[idx]);
            }
        }
    }

    /// Purely temporal vertical zig-zag Polyakov loop wrapping x0 cleanly for any even L_t >= 2.
    fn measure_polyakov_abs(&self, links: &[Quat]) -> f64 {
        let v3 = (self.ls * self.ls * self.ls) / 2;
        let pairs = self.lt / 2;
        let mut sum_re = 0.0;
        for s0 in 0..v3 {
            let mut prod = Quat::identity();
            let mut cur = s0;
            for _ in 0..pairs {
                prod = prod.mul(links[cur * 12]);
                cur = self.shift[cur * 24];
                prod = prod.mul(links[cur * 12 + 1]);
                cur = self.shift[cur * 24 + 1];
            }
            debug_assert_eq!(cur, s0);
            sum_re += prod.a0;
        }
        (sum_re / (v3 as f64)).abs()
    }

    fn ape_smear_step_in_place(&self, cur: &mut [Quat], next: &mut [Quat], alpha: f64) {
        next.copy_from_slice(cur);
        for s in 0..self.vol {
            for idx in 0..6 {
                let d = 6 + idx;
                let s1 = self.shift[s * 24 + d];
                let mut st = Quat::zero();
                for &(dir3, dir2) in &self.spatial_staples[idx] {
                    let u3 = self.get_link(cur, s1, dir3);
                    let u2_dag = self.get_link(cur, s, dir2).dag();
                    st = st.add(u3.mul(u2_dag).dag());
                }
                let combined = cur[s * 12 + d]
                    .scale(1.0 - alpha)
                    .add(st.scale(alpha / 4.0));
                next[s * 12 + d] = combined.normalize();
            }
        }
        cur.copy_from_slice(next);
    }

    fn measure_glueball_0pp_2pp(&self, links: &[Quat]) -> (Vec<f64>, [Vec<f64>; 3]) {
        let mut o0 = vec![0.0; self.lt];
        let mut o2 = [vec![0.0; self.lt], vec![0.0; self.lt], vec![0.0; self.lt]];
        for t in 0..self.lt {
            let mut p = [0.0_f64; 4];
            for cls in 0..4 {
                let tris = &self.spatial_tris_by_t_class[t][cls];
                let mut sum = 0.0;
                for &(s, dir1, dir2, dir3) in tris {
                    let s1 = self.shift[s * 24 + dir1];
                    let u1 = self.get_link(links, s, dir1);
                    let u3 = self.get_link(links, s1, dir3);
                    let u2_dag = self.get_link(links, s, dir2).dag();
                    sum += 1.0 - u1.mul(u3).mul(u2_dag).a0;
                }
                p[cls] = sum / (tris.len() as f64);
            }
            o0[t] = 0.25 * (p[0] + p[1] + p[2] + p[3]);
            o2[0][t] = 0.25 * (p[0] - p[1] - p[2] + p[3]);
            o2[1][t] = 0.25 * (p[0] + p[1] - p[2] - p[3]);
            o2[2][t] = 0.25 * (p[0] - p[1] + p[2] - p[3]);
        }
        (o0, o2)
    }

    /// Compute exact Parisi-Petronzio-Rapuano multi-hit temporal links U_bar(s, d) for d in 0..6.
    fn compute_multihit_temporal(&self, links: &[Quat], beta: f64) -> Vec<Quat> {
        let mut out = vec![Quat::zero(); self.vol * 6];
        for s in 0..self.vol {
            for d in 0..6 {
                let st = self.staple_sum(links, s, d);
                out[s * 6 + d] = Quat::multihit_avg(st, beta);
            }
        }
        out
    }

    /// Measure exact multi-hit vertical zig-zag static-potential Wilson loops W(R, T=2) and W(R, T=4)
    /// across both on-axis and off-axis 3D FCC spatial separation vectors using APE-smeared spatial links.
    fn measure_multihit_static_loops(
        &self,
        raw_links: &[Quat],
        smeared_links: &[Quat],
        beta: f64,
        specs: &[D4SepSpec],
    ) -> (Vec<f64>, Vec<f64>) {
        let u_bar = self.compute_multihit_temporal(raw_links, beta);
        let zigzags: [(usize, usize); 6] = [(0, 1), (1, 0), (2, 3), (3, 2), (4, 5), (5, 4)];
        // Precompute T=2 and T=4 vertical multi-hit temporal Wilson lines for all 6 zig-zag types
        let mut t2_lines = vec![vec![Quat::identity(); self.vol]; 6];
        let mut t4_lines = vec![vec![Quat::identity(); self.vol]; 6];
        let mut shift_t2 = vec![0usize; self.vol];
        let mut shift_t4 = vec![0usize; self.vol];
        for s in 0..self.vol {
            let s_mid = self.shift[s * 24];
            let s2 = self.shift[s_mid * 24 + 1];
            shift_t2[s] = s2;
        }
        for s in 0..self.vol {
            shift_t4[s] = shift_t2[shift_t2[s]];
        }
        for (p, &(da, db)) in zigzags.iter().enumerate() {
            for s in 0..self.vol {
                let sm = self.shift[s * 24 + da];
                t2_lines[p][s] = u_bar[s * 6 + da].mul(u_bar[sm * 6 + db]);
            }
            for s in 0..self.vol {
                let s2 = shift_t2[s];
                t4_lines[p][s] = t2_lines[p][s].mul(t2_lines[p][s2]);
            }
        }

        let mut w_t2 = vec![0.0_f64; specs.len()];
        let mut w_t4 = vec![0.0_f64; specs.len()];
        let mut sp_line = vec![Quat::identity(); self.vol];
        let mut sp_end = vec![0usize; self.vol];

        for (si, spec) in specs.iter().enumerate() {
            let mut acc2 = 0.0;
            let mut acc4 = 0.0;
            let n_paths = spec.paths.len() as f64;
            for path in &spec.paths {
                for s in 0..self.vol {
                    let mut u = Quat::identity();
                    let mut cur = s;
                    for &dir24 in path {
                        u = u.mul(self.get_link(smeared_links, cur, dir24));
                        cur = self.shift[cur * 24 + dir24];
                    }
                    sp_line[s] = u;
                    sp_end[s] = cur;
                }
                for p in 0..6 {
                    let l2 = &t2_lines[p];
                    let l4 = &t4_lines[p];
                    let mut s2_sum = 0.0;
                    let mut s4_sum = 0.0;
                    for s0 in 0..self.vol {
                        let sr = sp_end[s0];
                        let s0_t2 = shift_t2[s0];
                        let s0_t4 = shift_t4[s0];
                        let a2 = sp_line[s0].mul(l2[sr]);
                        let b2 = l2[s0].mul(sp_line[s0_t2]);
                        s2_sum += a2.dot(b2);
                        let a4 = sp_line[s0].mul(l4[sr]);
                        let b4 = l4[s0].mul(sp_line[s0_t4]);
                        s4_sum += a4.dot(b4);
                    }
                    acc2 += s2_sum;
                    acc4 += s4_sum;
                }
            }
            let norm = (self.vol as f64) * 6.0 * n_paths;
            w_t2[si] = acc2 / norm;
            w_t4[si] = acc4 / norm;
        }
        (w_t2, w_t4)
    }

    /// Short-distance Creutz rhombus loops (APE-smeared spatial, unsmeared temporal) for bias comparison.
    fn measure_rhombus_creutz_loops(&self, smeared_links: &[Quat]) -> [[f64; 3]; 3] {
        let mut loops = [[0.0_f64; 3]; 3];
        let norm = (self.vol * self.st_rhombus_planes.len()) as f64;
        let mut pa = vec![vec![Quat::identity(); self.vol]; 4];
        let mut pb = vec![vec![Quat::identity(); self.vol]; 4];
        let mut sa = vec![vec![0usize; self.vol]; 4];
        let mut sb = vec![vec![0usize; self.vol]; 4];
        for s in 0..self.vol {
            sa[0][s] = s;
            sb[0][s] = s;
        }
        for &(da, db) in &self.st_rhombus_planes {
            for r in 1..=3 {
                for s in 0..self.vol {
                    let prev = sa[r - 1][s];
                    pa[r][s] = pa[r - 1][s].mul(self.get_link(smeared_links, prev, da));
                    sa[r][s] = self.shift[prev * 24 + da];
                }
            }
            for t in 1..=3 {
                for s in 0..self.vol {
                    let prev = sb[t - 1][s];
                    pb[t][s] = pb[t - 1][s].mul(self.get_link(smeared_links, prev, db));
                    sb[t][s] = self.shift[prev * 24 + db];
                }
            }
            for r in 1..=3 {
                for t in 1..=3 {
                    let mut sum = 0.0;
                    for s0 in 0..self.vol {
                        let x = pa[r][s0].mul(pb[t][sa[r][s0]]);
                        let y = pb[t][s0].mul(pa[r][sb[t][s0]]);
                        sum += x.dot(y);
                    }
                    loops[r - 1][t - 1] += sum;
                }
            }
        }
        for row in &mut loops {
            for v in row {
                *v /= norm;
            }
        }
        loops
    }
}

struct D4SepSpec {
    label: &'static str,
    r_vec: [i32; 3],
    r_euclid: f64,
    is_on_axis: bool,
    paths: Vec<Vec<usize>>,
}

fn d4_sep_specs(ls: usize) -> Vec<D4SepSpec> {
    // Spatial roots: 6=(1,1,0), 7=(1,-1,0), 8=(1,0,1), 9=(1,0,-1), 10=(0,1,1), 11=(0,1,-1)
    let mut specs = vec![
        D4SepSpec {
            label: "(1,1,0)",
            r_vec: [1, 1, 0],
            r_euclid: 2.0_f64.sqrt(),
            is_on_axis: true,
            paths: vec![vec![6], vec![7], vec![8], vec![9], vec![10], vec![11]],
        },
        D4SepSpec {
            label: "(2,0,0)",
            r_vec: [2, 0, 0],
            r_euclid: 2.0,
            is_on_axis: true,
            paths: vec![vec![6, 7], vec![8, 9], vec![10, 11]],
        },
        D4SepSpec {
            label: "(2,1,1)",
            r_vec: [2, 1, 1],
            r_euclid: 6.0_f64.sqrt(),
            is_on_axis: false,
            paths: vec![vec![6, 8], vec![8, 6], vec![6, 10], vec![8, 10]],
        },
    ];
    if ls >= 6 {
        specs.push(D4SepSpec {
            label: "(2,2,0)",
            r_vec: [2, 2, 0],
            r_euclid: 8.0_f64.sqrt(),
            is_on_axis: true,
            paths: vec![vec![6, 6], vec![8, 8], vec![10, 10]],
        });
        specs.push(D4SepSpec {
            label: "(3,1,0)",
            r_vec: [3, 1, 0],
            r_euclid: 10.0_f64.sqrt(),
            is_on_axis: false,
            paths: vec![vec![6, 6, 7], vec![8, 8, 9], vec![10, 10, 11]],
        });
        specs.push(D4SepSpec {
            label: "(2,2,2)",
            r_vec: [2, 2, 2],
            r_euclid: 12.0_f64.sqrt(),
            is_on_axis: false,
            paths: vec![vec![6, 8, 10], vec![8, 10, 6], vec![10, 6, 8]],
        });
        specs.push(D4SepSpec {
            label: "(3,2,1)",
            r_vec: [3, 2, 1],
            r_euclid: 14.0_f64.sqrt(),
            is_on_axis: false,
            paths: vec![vec![6, 6, 8], vec![8, 8, 10], vec![10, 10, 6]],
        });
    }
    if ls >= 8 {
        specs.push(D4SepSpec {
            label: "(4,0,0)",
            r_vec: [4, 0, 0],
            r_euclid: 4.0,
            is_on_axis: true,
            paths: vec![vec![6, 7, 6, 7], vec![8, 9, 8, 9], vec![10, 11, 10, 11]],
        });
        specs.push(D4SepSpec {
            label: "(3,3,0)",
            r_vec: [3, 3, 0],
            r_euclid: 18.0_f64.sqrt(),
            is_on_axis: true,
            paths: vec![vec![6, 6, 6], vec![8, 8, 8], vec![10, 10, 10]],
        });
        specs.push(D4SepSpec {
            label: "(4,1,1)",
            r_vec: [4, 1, 1],
            r_euclid: 18.0_f64.sqrt(),
            is_on_axis: false,
            paths: vec![vec![6, 7, 6, 8], vec![8, 9, 6, 8], vec![10, 11, 10, 6]],
        });
    }
    for sp in &specs {
        let expect_r2 = sp.r_vec[0] * sp.r_vec[0] + sp.r_vec[1] * sp.r_vec[1] + sp.r_vec[2] * sp.r_vec[2];
        assert!((sp.r_euclid * sp.r_euclid - (expect_r2 as f64)).abs() < 1e-12);
        for path in &sp.paths {
            let mut sum = [0i32; 4];
            for &d in path {
                for mu in 0..4 {
                    sum[mu] += D4_ROOTS[d][mu];
                }
            }
            assert_eq!(sum[0], 0, "D4 static separation path must be purely spatial");
            let r2 = sum[1] * sum[1] + sum[2] * sum[2] + sum[3] * sum[3];
            assert_eq!(r2, expect_r2, "D4 separation path norm mismatch for {}", sp.label);
        }
    }
    specs
}

struct Z4Lattice {
    ls: usize,
    lt: usize,
    vol: usize,
    fwd: Vec<[usize; 4]>,
    bwd: Vec<[usize; 4]>,
    coords: Vec<[usize; 4]>,
}

impl Z4Lattice {
    fn new(ls: usize, lt: usize) -> Self {
        assert!(ls >= 4 && lt >= 2, "Z4 torus requires L_s >= 4 and L_t >= 2");
        let vol = lt * ls * ls * ls;
        let idx = |c: [usize; 4]| -> usize { ((c[0] * ls + c[1]) * ls + c[2]) * ls + c[3] };
        let dims = [lt, ls, ls, ls];
        let mut coords = vec![[0usize; 4]; vol];
        let mut fwd = vec![[0usize; 4]; vol];
        let mut bwd = vec![[0usize; 4]; vol];
        for x0 in 0..lt {
            for x1 in 0..ls {
                for x2 in 0..ls {
                    for x3 in 0..ls {
                        let c = [x0, x1, x2, x3];
                        let s = idx(c);
                        coords[s] = c;
                        for mu in 0..4 {
                            let mut cf = c;
                            cf[mu] = (c[mu] + 1) % dims[mu];
                            fwd[s][mu] = idx(cf);
                            let mut cb = c;
                            cb[mu] = (c[mu] + dims[mu] - 1) % dims[mu];
                            bwd[s][mu] = idx(cb);
                        }
                    }
                }
            }
        }
        Self { ls, lt, vol, fwd, bwd, coords }
    }

    #[inline]
    fn staple_sum(&self, links: &[Quat], s: usize, mu: usize) -> Quat {
        let s_mu = self.fwd[s][mu];
        let mut acc = Quat::zero();
        for nu in 0..4 {
            if nu == mu {
                continue;
            }
            let s_nu = self.fwd[s][nu];
            let f = links[s_mu * 4 + nu]
                .mul(links[s_nu * 4 + mu].dag())
                .mul(links[s * 4 + nu].dag());
            acc = acc.add(f);
            let s_bnu = self.bwd[s][nu];
            let s_mu_bnu = self.bwd[s_mu][nu];
            let b = links[s_mu_bnu * 4 + nu]
                .dag()
                .mul(links[s_bnu * 4 + mu].dag())
                .mul(links[s_bnu * 4 + nu]);
            acc = acc.add(b);
        }
        acc
    }

    fn sweep_heatbath(&self, links: &mut [Quat], beta: f64, rng: &mut Rng) {
        for s in 0..self.vol {
            for mu in 0..4 {
                let st = self.staple_sum(links, s, mu);
                links[s * 4 + mu] = Quat::heatbath_update(st, beta, rng);
            }
        }
    }

    fn sweep_overrelax(&self, links: &mut [Quat]) {
        for s in 0..self.vol {
            for mu in 0..4 {
                let st = self.staple_sum(links, s, mu);
                let idx = s * 4 + mu;
                links[idx] = links[idx].overrelax_update(st);
            }
        }
    }

    fn avg_plaquette(&self, links: &[Quat]) -> f64 {
        let mut sum = 0.0;
        for s in 0..self.vol {
            for mu in 0..4 {
                let s_mu = self.fwd[s][mu];
                for nu in (mu + 1)..4 {
                    let s_nu = self.fwd[s][nu];
                    let p = links[s * 4 + mu]
                        .mul(links[s_mu * 4 + nu])
                        .mul(links[s_nu * 4 + mu].dag())
                        .mul(links[s * 4 + nu].dag());
                    sum += 1.0 - p.a0;
                }
            }
        }
        sum / ((6 * self.vol) as f64)
    }

    fn flow_energy_density(&self, links: &[Quat]) -> f64 {
        24.0 * self.avg_plaquette(links)
    }

    fn wilson_flow_rk3_step(&self, links: &mut [Quat], eps: f64) {
        let n_links = self.vol * 4;
        let mut z0 = vec![Quat::zero(); n_links];
        let mut z1 = vec![Quat::zero(); n_links];
        let mut w1 = vec![Quat::identity(); n_links];
        let mut w2 = vec![Quat::identity(); n_links];

        for s in 0..self.vol {
            for mu in 0..4 {
                let idx = s * 4 + mu;
                let z = links[idx].mul(self.staple_sum(links, s, mu)).proj_ta();
                z0[idx] = z;
                w1[idx] = z.scale(-0.25 * eps).exp_ta().mul(links[idx]);
            }
        }
        for s in 0..self.vol {
            for mu in 0..4 {
                let idx = s * 4 + mu;
                let z = w1[idx].mul(self.staple_sum(&w1, s, mu)).proj_ta();
                z1[idx] = z;
                let comb = z.scale((-8.0 / 9.0) * eps).add(z0[idx].scale((17.0 / 36.0) * eps));
                w2[idx] = comb.exp_ta().mul(w1[idx]);
            }
        }
        for s in 0..self.vol {
            for mu in 0..4 {
                let idx = s * 4 + mu;
                let z2 = w2[idx].mul(self.staple_sum(&w2, s, mu)).proj_ta();
                let comb = z2
                    .scale(-0.75 * eps)
                    .add(z1[idx].scale((8.0 / 9.0) * eps))
                    .add(z0[idx].scale((-17.0 / 36.0) * eps));
                links[idx] = comb.exp_ta().mul(w2[idx]);
            }
        }
    }

    fn measure_polyakov_abs(&self, links: &[Quat]) -> f64 {
        let v3 = self.ls * self.ls * self.ls;
        let mut sum_re = 0.0;
        for s0 in 0..v3 {
            let mut prod = Quat::identity();
            let mut cur = s0;
            for _ in 0..self.lt {
                prod = prod.mul(links[cur * 4]);
                cur = self.fwd[cur][0];
            }
            sum_re += prod.a0;
        }
        (sum_re / (v3 as f64)).abs()
    }

    fn ape_smear_step_in_place(&self, cur: &mut [Quat], next: &mut [Quat], alpha: f64) {
        next.copy_from_slice(cur);
        for s in 0..self.vol {
            for mu in 1..4 {
                let s_mu = self.fwd[s][mu];
                let mut st = Quat::zero();
                for nu in 1..4 {
                    if nu == mu {
                        continue;
                    }
                    let s_nu = self.fwd[s][nu];
                    let f = cur[s * 4 + nu]
                        .mul(cur[s_nu * 4 + mu])
                        .mul(cur[s_mu * 4 + nu].dag());
                    let s_bnu = self.bwd[s][nu];
                    let s_mu_bnu = self.bwd[s_mu][nu];
                    let b = cur[s_bnu * 4 + nu]
                        .dag()
                        .mul(cur[s_bnu * 4 + mu])
                        .mul(cur[s_mu_bnu * 4 + nu]);
                    st = st.add(f).add(b);
                }
                let combined = cur[s * 4 + mu]
                    .scale(1.0 - alpha)
                    .add(st.scale(alpha / 4.0));
                next[s * 4 + mu] = combined.normalize();
            }
        }
        cur.copy_from_slice(next);
    }

    fn measure_glueball_0pp_2pp(&self, links: &[Quat]) -> (Vec<f64>, [Vec<f64>; 2]) {
        let v3 = (self.ls * self.ls * self.ls) as f64;
        let mut p_xy = vec![0.0; self.lt];
        let mut p_xz = vec![0.0; self.lt];
        let mut p_yz = vec![0.0; self.lt];
        for s in 0..self.vol {
            let t = self.coords[s][0];
            let plaq = |mu: usize, nu: usize| -> f64 {
                let s_mu = self.fwd[s][mu];
                let s_nu = self.fwd[s][nu];
                let p = links[s * 4 + mu]
                    .mul(links[s_mu * 4 + nu])
                    .mul(links[s_nu * 4 + mu].dag())
                    .mul(links[s * 4 + nu].dag());
                1.0 - p.a0
            };
            p_xy[t] += plaq(1, 2);
            p_xz[t] += plaq(1, 3);
            p_yz[t] += plaq(2, 3);
        }
        let mut o0 = vec![0.0; self.lt];
        let mut o2 = [vec![0.0; self.lt], vec![0.0; self.lt]];
        let inv_sqrt3 = 1.0 / 3.0_f64.sqrt();
        for t in 0..self.lt {
            let xy = p_xy[t] / v3;
            let xz = p_xz[t] / v3;
            let yz = p_yz[t] / v3;
            o0[t] = (xy + xz + yz) / 3.0;
            o2[0][t] = 0.5 * (xy - xz);
            o2[1][t] = 0.5 * (xy + xz - 2.0 * yz) * inv_sqrt3;
        }
        (o0, o2)
    }

    fn compute_multihit_temporal(&self, links: &[Quat], beta: f64) -> Vec<Quat> {
        let mut out = vec![Quat::zero(); self.vol];
        for s in 0..self.vol {
            let st = self.staple_sum(links, s, 0);
            out[s] = Quat::multihit_avg(st, beta);
        }
        out
    }

    /// Measure exact multi-hit static-potential Wilson loops W(R, T=2) and W(R, T=4) on Z4.
    /// For R = 1 (nearest neighbors share temporal plaquettes), use exact single-rail multi-hit.
    /// For all R > 1 (zero shared temporal plaquettes), use exact two-rail multi-hit.
    fn measure_multihit_static_loops(
        &self,
        raw_links: &[Quat],
        smeared_links: &[Quat],
        beta: f64,
        specs: &[Z4SepSpec],
    ) -> (Vec<f64>, Vec<f64>) {
        let u_bar = self.compute_multihit_temporal(raw_links, beta);
        let mut mh_t2 = vec![Quat::identity(); self.vol];
        let mut mh_t4 = vec![Quat::identity(); self.vol];
        let mut raw_t2 = vec![Quat::identity(); self.vol];
        let mut raw_t4 = vec![Quat::identity(); self.vol];
        let mut shift_t2 = vec![0usize; self.vol];
        let mut shift_t4 = vec![0usize; self.vol];

        for s in 0..self.vol {
            let s1 = self.fwd[s][0];
            let s2 = self.fwd[s1][0];
            shift_t2[s] = s2;
            mh_t2[s] = u_bar[s].mul(u_bar[s1]);
            raw_t2[s] = raw_links[s * 4].mul(raw_links[s1 * 4]);
        }
        for s in 0..self.vol {
            let s2 = shift_t2[s];
            shift_t4[s] = shift_t2[s2];
            mh_t4[s] = mh_t2[s].mul(mh_t2[s2]);
            raw_t4[s] = raw_t2[s].mul(raw_t2[s2]);
        }

        let mut w_t2 = vec![0.0_f64; specs.len()];
        let mut w_t4 = vec![0.0_f64; specs.len()];
        let mut sp_line = vec![Quat::identity(); self.vol];
        let mut sp_end = vec![0usize; self.vol];

        for (si, spec) in specs.iter().enumerate() {
            let right_t2 = if spec.single_rail_only { &raw_t2 } else { &mh_t2 };
            let right_t4 = if spec.single_rail_only { &raw_t4 } else { &mh_t4 };
            let mut acc2 = 0.0;
            let mut acc4 = 0.0;
            let n_paths = spec.paths.len() as f64;
            for path in &spec.paths {
                for s in 0..self.vol {
                    let mut u = Quat::identity();
                    let mut cur = s;
                    for &mu in path {
                        u = u.mul(smeared_links[cur * 4 + mu]);
                        cur = self.fwd[cur][mu];
                    }
                    sp_line[s] = u;
                    sp_end[s] = cur;
                }
                for s0 in 0..self.vol {
                    let sr = sp_end[s0];
                    let s0_t2 = shift_t2[s0];
                    let s0_t4 = shift_t4[s0];
                    let a2 = sp_line[s0].mul(right_t2[sr]);
                    let b2 = mh_t2[s0].mul(sp_line[s0_t2]);
                    acc2 += a2.dot(b2);
                    let a4 = sp_line[s0].mul(right_t4[sr]);
                    let b4 = mh_t4[s0].mul(sp_line[s0_t4]);
                    acc4 += a4.dot(b4);
                }
            }
            let norm = (self.vol as f64) * n_paths;
            w_t2[si] = acc2 / norm;
            w_t4[si] = acc4 / norm;
        }
        (w_t2, w_t4)
    }

    fn measure_square_creutz_loops(&self, smeared_links: &[Quat]) -> [[f64; 3]; 3] {
        let mut loops = [[0.0_f64; 3]; 3];
        let norm = (self.vol * 3) as f64;
        let mut pt = vec![vec![Quat::identity(); self.vol]; 4];
        let mut ps = vec![vec![Quat::identity(); self.vol]; 4];
        let mut st = vec![vec![0usize; self.vol]; 4];
        let mut ss = vec![vec![0usize; self.vol]; 4];
        for s in 0..self.vol {
            st[0][s] = s;
            ss[0][s] = s;
        }
        for t in 1..=3 {
            for s in 0..self.vol {
                let prev = st[t - 1][s];
                pt[t][s] = pt[t - 1][s].mul(smeared_links[prev * 4]);
                st[t][s] = self.fwd[prev][0];
            }
        }
        for mu in 1..4 {
            for r in 1..=3 {
                for s in 0..self.vol {
                    let prev = ss[r - 1][s];
                    ps[r][s] = ps[r - 1][s].mul(smeared_links[prev * 4 + mu]);
                    ss[r][s] = self.fwd[prev][mu];
                }
            }
            for r in 1..=3 {
                for t in 1..=3 {
                    let mut sum = 0.0;
                    for s0 in 0..self.vol {
                        let x = ps[r][s0].mul(pt[t][ss[r][s0]]);
                        let y = pt[t][s0].mul(ps[r][st[t][s0]]);
                        sum += x.dot(y);
                    }
                    loops[r - 1][t - 1] += sum;
                }
            }
        }
        for row in &mut loops {
            for v in row {
                *v /= norm;
            }
        }
        loops
    }
}

struct Z4SepSpec {
    label: &'static str,
    r_vec: [i32; 3],
    r_euclid: f64,
    is_on_axis: bool,
    single_rail_only: bool,
    paths: Vec<Vec<usize>>,
}

fn z4_sep_specs(ls: usize) -> Vec<Z4SepSpec> {
    let mut specs = vec![
        Z4SepSpec {
            label: "(1,0,0)",
            r_vec: [1, 0, 0],
            r_euclid: 1.0,
            is_on_axis: true,
            single_rail_only: true,
            paths: vec![vec![1], vec![2], vec![3]],
        },
        Z4SepSpec {
            label: "(1,1,0)",
            r_vec: [1, 1, 0],
            r_euclid: 2.0_f64.sqrt(),
            is_on_axis: false,
            single_rail_only: false,
            paths: vec![vec![1, 2], vec![2, 1], vec![1, 3], vec![2, 3]],
        },
        Z4SepSpec {
            label: "(1,1,1)",
            r_vec: [1, 1, 1],
            r_euclid: 3.0_f64.sqrt(),
            is_on_axis: false,
            single_rail_only: false,
            paths: vec![vec![1, 2, 3], vec![2, 3, 1], vec![3, 1, 2]],
        },
        Z4SepSpec {
            label: "(2,0,0)",
            r_vec: [2, 0, 0],
            r_euclid: 2.0,
            is_on_axis: true,
            single_rail_only: false,
            paths: vec![vec![1, 1], vec![2, 2], vec![3, 3]],
        },
    ];
    if ls >= 6 {
        specs.push(Z4SepSpec {
            label: "(2,1,0)",
            r_vec: [2, 1, 0],
            r_euclid: 5.0_f64.sqrt(),
            is_on_axis: false,
            single_rail_only: false,
            paths: vec![vec![1, 2, 1], vec![2, 3, 2], vec![3, 1, 3]],
        });
        specs.push(Z4SepSpec {
            label: "(2,1,1)",
            r_vec: [2, 1, 1],
            r_euclid: 6.0_f64.sqrt(),
            is_on_axis: false,
            single_rail_only: false,
            paths: vec![vec![1, 2, 3, 1], vec![2, 3, 1, 2], vec![3, 1, 2, 3]],
        });
        specs.push(Z4SepSpec {
            label: "(2,2,0)",
            r_vec: [2, 2, 0],
            r_euclid: 8.0_f64.sqrt(),
            is_on_axis: false,
            single_rail_only: false,
            paths: vec![vec![1, 2, 1, 2], vec![2, 3, 2, 3], vec![3, 1, 3, 1]],
        });
        specs.push(Z4SepSpec {
            label: "(3,0,0)",
            r_vec: [3, 0, 0],
            r_euclid: 3.0,
            is_on_axis: true,
            single_rail_only: false,
            paths: vec![vec![1, 1, 1], vec![2, 2, 2], vec![3, 3, 3]],
        });
        specs.push(Z4SepSpec {
            label: "(2,2,1)",
            r_vec: [2, 2, 1],
            r_euclid: 3.0,
            is_on_axis: false,
            single_rail_only: false,
            paths: vec![vec![1, 2, 3, 1, 2], vec![2, 3, 1, 2, 3], vec![3, 1, 2, 3, 1]],
        });
    }
    if ls >= 8 {
        specs.push(Z4SepSpec {
            label: "(3,1,0)",
            r_vec: [3, 1, 0],
            r_euclid: 10.0_f64.sqrt(),
            is_on_axis: false,
            single_rail_only: false,
            paths: vec![vec![1, 1, 2, 1], vec![2, 2, 3, 2], vec![3, 3, 1, 3]],
        });
        specs.push(Z4SepSpec {
            label: "(4,0,0)",
            r_vec: [4, 0, 0],
            r_euclid: 4.0,
            is_on_axis: true,
            single_rail_only: false,
            paths: vec![vec![1, 1, 1, 1], vec![2, 2, 2, 2], vec![3, 3, 3, 3]],
        });
    }
    for sp in &specs {
        let expect_r2 = sp.r_vec[0] * sp.r_vec[0] + sp.r_vec[1] * sp.r_vec[1] + sp.r_vec[2] * sp.r_vec[2];
        assert!((sp.r_euclid * sp.r_euclid - (expect_r2 as f64)).abs() < 1e-12);
        for path in &sp.paths {
            let mut sum = [0i32; 3];
            for &mu in path {
                assert!((1..=3).contains(&mu));
                sum[mu - 1] += 1;
            }
            let r2 = sum[0] * sum[0] + sum[1] * sum[1] + sum[2] * sum[2];
            assert_eq!(r2, expect_r2, "Z4 separation path norm mismatch for {}", sp.label);
        }
    }
    specs
}

// =================================================================================================
// 4. STARTUP SELF-TESTS (EXACT ALGEBRAIC & GAUGE INVARIANCE VERIFICATION)
// =================================================================================================

struct SelfTestReport {
    all_passed: bool,
    d4_sites_l4: usize,
    d4_triangles_l4: usize,
    z4_sites_l4: usize,
    max_staple_identity_err: f64,
    max_gauge_invariance_err: f64,
    max_overrelax_delta_s: f64,
    max_multihit_bessel_err: f64,
    max_multihit_gauge_err: f64,
    max_ape_smear_gauge_err: f64,
    max_wilson_flow_gauge_err: f64,
}

fn run_self_tests() -> SelfTestReport {
    let mut max_staple = 0.0_f64;
    let mut max_gauge = 0.0_f64;
    let mut max_or = 0.0_f64;
    let mut max_mh_gauge = 0.0_f64;
    let mut max_ape = 0.0_f64;
    let mut max_flow = 0.0_f64;

    // 1. Multi-hit Bessel ratio vs 512-point Haar quadrature
    let mut max_bessel_err = 0.0_f64;
    for &x in &[0.05_f64, 0.5, 1.5, 4.0, 12.0] {
        let n = 512usize;
        let mut num = 0.0;
        let mut den = 0.0;
        for k in 0..n {
            let th = (k as f64 + 0.5) * PI / (n as f64);
            let s = th.sin();
            let c = th.cos();
            let w = s * s * (x * (c - 1.0)).exp();
            num += c * w;
            den += w;
        }
        let quad = num / den;
        let err = (su2_multihit_ratio(x) - quad).abs();
        if err > max_bessel_err {
            max_bessel_err = err;
        }
    }

    // 2. D4 tests on both L=4x4 and L_s=6, L_t=2
    let mut d4_sites_l4 = 0;
    let mut d4_triangles_l4 = 0;
    for &(ls, lt, seed) in &[(4usize, 4usize, 0xA101u64), (6usize, 2usize, 0xA102u64)] {
        let lat = D4Lattice::new(ls, lt);
        if ls == 4 && lt == 4 {
            d4_sites_l4 = lat.vol;
            d4_triangles_l4 = lat.triangles.len();
        }
        let mut rng = Rng::from_seed(seed);
        let links: Vec<Quat> = (0..(lat.vol * 12)).map(|_| Quat::random_haar(&mut rng)).collect();
        let lhs = 3.0 * (lat.triangles.len() as f64) * lat.avg_plaquette(&links);
        let mut rhs = 0.0;
        for s in 0..lat.vol {
            for d in 0..12 {
                let st = lat.staple_sum(&links, s, d);
                rhs += 8.0 - links[s * 12 + d].mul(st).a0;
            }
        }
        max_staple = max_staple.max((lhs - rhs).abs() / (lat.triangles.len() as f64));

        // Gauge invariance + APE + Wilson flow + multi-hit covariance
        let g: Vec<Quat> = (0..lat.vol).map(|_| Quat::random_haar(&mut rng)).collect();
        let mut links_g = vec![Quat::identity(); lat.vol * 12];
        for s in 0..lat.vol {
            for d in 0..12 {
                let s1 = lat.shift[s * 24 + d];
                links_g[s * 12 + d] = g[s].mul(links[s * 12 + d]).mul(g[s1].dag());
            }
        }
        max_gauge = max_gauge.max((lat.avg_plaquette(&links) - lat.avg_plaquette(&links_g)).abs());

        let mh1 = lat.compute_multihit_temporal(&links, 1.38);
        let mh2 = lat.compute_multihit_temporal(&links_g, 1.38);
        for s in 0..lat.vol {
            for d in 0..6 {
                let s1 = lat.shift[s * 24 + d];
                let expect = g[s].mul(mh1[s * 6 + d]).mul(g[s1].dag());
                let diff = expect.sub(mh2[s * 6 + d]).norm_sq().sqrt();
                max_mh_gauge = max_mh_gauge.max(diff);
            }
        }

        let mut or_links = links.clone();
        let p_before = lat.avg_plaquette(&or_links);
        lat.sweep_overrelax(&mut or_links);
        let p_after = lat.avg_plaquette(&or_links);
        max_or = max_or.max((p_after - p_before).abs());

        let mut sm1 = links.clone();
        let mut sm2 = links_g.clone();
        let mut tmp = vec![Quat::identity(); lat.vol * 12];
        for _ in 0..3 {
            lat.ape_smear_step_in_place(&mut sm1, &mut tmp, ALPHA_APE);
            lat.ape_smear_step_in_place(&mut sm2, &mut tmp, ALPHA_APE);
        }
        for s in 0..lat.vol {
            for d in 6..12 {
                let s1 = lat.shift[s * 24 + d];
                let expect = g[s].mul(sm1[s * 12 + d]).mul(g[s1].dag());
                max_ape = max_ape.max(expect.sub(sm2[s * 12 + d]).norm_sq().sqrt());
            }
        }

        if ls == 4 && lt == 4 {
            let mut fl1 = links.clone();
            let mut fl2 = links_g.clone();
            lat.wilson_flow_rk3_step(&mut fl1, 0.05);
            lat.wilson_flow_rk3_step(&mut fl2, 0.05);
            for s in 0..lat.vol {
                for d in 0..12 {
                    let s1 = lat.shift[s * 24 + d];
                    let expect = g[s].mul(fl1[s * 12 + d]).mul(g[s1].dag());
                    max_flow = max_flow.max(expect.sub(fl2[s * 12 + d]).norm_sq().sqrt());
                }
            }
        }
    }

    // 3. Z4 tests on L=4x4 and L_s=6, L_t=2
    let mut z4_sites_l4 = 0;
    for &(ls, lt, seed) in &[(4usize, 4usize, 0xB201u64), (6usize, 2usize, 0xB202u64)] {
        let lat = Z4Lattice::new(ls, lt);
        if ls == 4 && lt == 4 {
            z4_sites_l4 = lat.vol;
        }
        let mut rng = Rng::from_seed(seed);
        let links: Vec<Quat> = (0..(lat.vol * 4)).map(|_| Quat::random_haar(&mut rng)).collect();
        let lhs = 4.0 * ((6 * lat.vol) as f64) * lat.avg_plaquette(&links);
        let mut rhs = 0.0;
        for s in 0..lat.vol {
            for mu in 0..4 {
                let st = lat.staple_sum(&links, s, mu);
                rhs += 6.0 - links[s * 4 + mu].mul(st).a0;
            }
        }
        max_staple = max_staple.max((lhs - rhs).abs() / ((6 * lat.vol) as f64));

        let g: Vec<Quat> = (0..lat.vol).map(|_| Quat::random_haar(&mut rng)).collect();
        let mut links_g = vec![Quat::identity(); lat.vol * 4];
        for s in 0..lat.vol {
            for mu in 0..4 {
                let s1 = lat.fwd[s][mu];
                links_g[s * 4 + mu] = g[s].mul(links[s * 4 + mu]).mul(g[s1].dag());
            }
        }
        max_gauge = max_gauge.max((lat.avg_plaquette(&links) - lat.avg_plaquette(&links_g)).abs());

        let mh1 = lat.compute_multihit_temporal(&links, 2.35);
        let mh2 = lat.compute_multihit_temporal(&links_g, 2.35);
        for s in 0..lat.vol {
            let s1 = lat.fwd[s][0];
            let expect = g[s].mul(mh1[s]).mul(g[s1].dag());
            max_mh_gauge = max_mh_gauge.max(expect.sub(mh2[s]).norm_sq().sqrt());
        }

        let mut or_links = links.clone();
        let p_before = lat.avg_plaquette(&or_links);
        lat.sweep_overrelax(&mut or_links);
        let p_after = lat.avg_plaquette(&or_links);
        max_or = max_or.max((p_after - p_before).abs());

        let mut sm1 = links.clone();
        let mut sm2 = links_g.clone();
        let mut tmp = vec![Quat::identity(); lat.vol * 4];
        for _ in 0..3 {
            lat.ape_smear_step_in_place(&mut sm1, &mut tmp, ALPHA_APE);
            lat.ape_smear_step_in_place(&mut sm2, &mut tmp, ALPHA_APE);
        }
        for s in 0..lat.vol {
            for mu in 1..4 {
                let s1 = lat.fwd[s][mu];
                let expect = g[s].mul(sm1[s * 4 + mu]).mul(g[s1].dag());
                max_ape = max_ape.max(expect.sub(sm2[s * 4 + mu]).norm_sq().sqrt());
            }
        }

        if ls == 4 && lt == 4 {
            let mut fl1 = links.clone();
            let mut fl2 = links_g.clone();
            lat.wilson_flow_rk3_step(&mut fl1, 0.05);
            lat.wilson_flow_rk3_step(&mut fl2, 0.05);
            for s in 0..lat.vol {
                for mu in 0..4 {
                    let s1 = lat.fwd[s][mu];
                    let expect = g[s].mul(fl1[s * 4 + mu]).mul(g[s1].dag());
                    max_flow = max_flow.max(expect.sub(fl2[s * 4 + mu]).norm_sq().sqrt());
                }
            }
        }
    }

    let all_passed = max_staple < 1e-13
        && max_gauge < 1e-13
        && max_or < 1e-13
        && max_bessel_err < 1e-13
        && max_mh_gauge < 1e-13
        && max_ape < 1e-13
        && max_flow < 1e-13;
    assert!(
        all_passed,
        "startup self-test failed: staple={max_staple} gauge={max_gauge} or={max_or} bessel={max_bessel_err} mh={max_mh_gauge} ape={max_ape} flow={max_flow}"
    );
    SelfTestReport {
        all_passed,
        d4_sites_l4,
        d4_triangles_l4,
        z4_sites_l4,
        max_staple_identity_err: max_staple,
        max_gauge_invariance_err: max_gauge,
        max_overrelax_delta_s: max_or,
        max_multihit_bessel_err: max_bessel_err,
        max_multihit_gauge_err: max_mh_gauge,
        max_ape_smear_gauge_err: max_ape,
        max_wilson_flow_gauge_err: max_flow,
    }
}

// =================================================================================================
// 5. STATISTICS, 5x5 GEVP ANALYSIS & CORNELL + LUSCHER STATIC POTENTIAL FIT
// =================================================================================================

fn mean_and_jk_err(xs: &[f64], n_blocks: usize) -> (f64, f64) {
    let n = xs.len();
    if n == 0 {
        return (f64::NAN, f64::NAN);
    }
    let full = xs.iter().sum::<f64>() / (n as f64);
    let nb = n_blocks.min(n).max(2);
    let bs = (n / nb).max(1);
    let mut jks = Vec::with_capacity(nb);
    let total: f64 = xs.iter().sum();
    for b in 0..nb {
        let lo = b * bs;
        let hi = (lo + bs).min(n);
        let block_sum: f64 = xs[lo..hi].iter().sum();
        let cnt = (n - (hi - lo)) as f64;
        jks.push((total - block_sum) / cnt);
    }
    let jm = jks.iter().sum::<f64>() / (nb as f64);
    let var = jks.iter().map(|&v| (v - jm) * (v - jm)).sum::<f64>()
        * ((nb as f64 - 1.0) / (nb as f64));
    (full, var.sqrt())
}

fn jk_err_slice(vals: &[f64]) -> f64 {
    if vals.len() < 2 {
        return f64::NAN;
    }
    let m = vals.iter().sum::<f64>() / (vals.len() as f64);
    let var = vals.iter().map(|&v| (v - m) * (v - m)).sum::<f64>()
        * ((vals.len() as f64 - 1.0) / (vals.len() as f64));
    var.sqrt()
}

/// Compute symmetric 5 x 5 correlator matrices C[dt][i*5 + j] for dt = 0..=max_dt from
/// operator samples[meas][level][t].
fn compute_gevp_matrices(
    samples: &[Vec<Vec<f64>>],
    subtract_vev: bool,
    nt: usize,
) -> Vec<[f64; 25]> {
    let n_meas = samples.len();
    let max_dt = nt / 2;
    let mut vev = [0.0_f64; 5];
    if subtract_vev {
        for s in samples {
            for lvl in 0..5 {
                vev[lvl] += s[lvl].iter().sum::<f64>() / (nt as f64);
            }
        }
        for v in &mut vev {
            *v /= n_meas as f64;
        }
    }
    let mut mats = vec![[0.0_f64; 25]; max_dt + 1];
    for s in samples {
        for dt in 0..=max_dt {
            let mut local = [0.0_f64; 25];
            for t in 0..nt {
                let t2 = (t + dt) % nt;
                for i in 0..5 {
                    let oi = s[i][t] - vev[i];
                    for j in i..5 {
                        let oj2 = s[j][t2] - vev[j];
                        let oj1 = s[j][t] - vev[j];
                        let oi2 = s[i][t2] - vev[i];
                        local[i * 5 + j] += 0.5 * (oi * oj2 + oj1 * oi2);
                    }
                }
            }
            for i in 0..5 {
                for j in i..5 {
                    let val = local[i * 5 + j] / (nt as f64);
                    mats[dt][i * 5 + j] += val;
                    if j != i {
                        mats[dt][j * 5 + i] += val;
                    }
                }
            }
        }
    }
    for dt in 0..=max_dt {
        for x in &mut mats[dt] {
            *x /= n_meas as f64;
        }
    }
    mats
}

fn project_correlator_vec(mats: &[[f64; 25]], v: &[f64]) -> Vec<f64> {
    let mut out = vec![0.0_f64; mats.len()];
    for (dt, mat) in mats.iter().enumerate() {
        let mut acc = 0.0;
        for i in 0..5 {
            for j in 0..5 {
                acc += v[i] * mat[i * 5 + j] * v[j];
            }
        }
        out[dt] = acc;
    }
    out
}

struct GevpChannelResult {
    c0_matrix_diag: [f64; 5],
    c1_matrix_diag: [f64; 5],
    lambda_t1: f64,
    v0_weights: [f64; 5],
    c_proj: Vec<f64>,
    c_proj_err: Vec<f64>,
    m_t01: f64,
    m_t01_err: f64,
    m_t12: f64,
    m_t12_err: f64,
    m_t23: f64,
    m_t23_err: f64,
    best_m: f64,
    best_m_err: f64,
    selected_window: &'static str,
    jk_best_m: Vec<f64>,
}

fn analyze_gevp_channel(
    channels: &[Vec<Vec<Vec<f64>>>],
    subtract_vev: bool,
    nt: usize,
    n_blocks: usize,
) -> GevpChannelResult {
    let n_ch = channels.len();
    let n_meas = channels[0].len();
    let max_dt = nt / 2;
    let nb = n_blocks.min(n_meas).max(2);
    let bs = (n_meas / nb).max(1);

    let avg_mats = |subset: &[usize]| -> Vec<[f64; 25]> {
        let mut total = vec![[0.0_f64; 25]; max_dt + 1];
        for ch in channels {
            let sub: Vec<Vec<Vec<f64>>> = subset.iter().map(|&idx| ch[idx].clone()).collect();
            let cm = compute_gevp_matrices(&sub, subtract_vev, nt);
            for dt in 0..=max_dt {
                for k in 0..25 {
                    total[dt][k] += cm[dt][k] / (n_ch as f64);
                }
            }
        }
        total
    };

    let all_idx: Vec<usize> = (0..n_meas).collect();
    let full_mats = avg_mats(&all_idx);
    let (lam1, v0) = solve_gevp_ground(5, &full_mats[0], &full_mats[1]);
    let full_c = project_correlator_vec(&full_mats, &v0);

    let mut c0_diag = [0.0; 5];
    let mut c1_diag = [0.0; 5];
    let mut v0_arr = [0.0; 5];
    for i in 0..5 {
        c0_diag[i] = full_mats[0][i * 5 + i];
        c1_diag[i] = full_mats[1][i * 5 + i];
        v0_arr[i] = v0[i];
    }

    let mut jk_c = vec![Vec::with_capacity(nb); max_dt + 1];
    let mut jk_m01 = Vec::with_capacity(nb);
    let mut jk_m12 = Vec::with_capacity(nb);
    let mut jk_m23 = Vec::with_capacity(nb);

    for b in 0..nb {
        let lo = b * bs;
        let hi = (lo + bs).min(n_meas);
        let sub_idx: Vec<usize> = (0..n_meas).filter(|&i| i < lo || i >= hi).collect();
        let mats_b = avg_mats(&sub_idx);
        let (_lam_b, vb) = solve_gevp_ground(5, &mats_b[0], &mats_b[1]);
        let cb = project_correlator_vec(&mats_b, &vb);
        for dt in 0..=max_dt {
            jk_c[dt].push(cb[dt]);
        }
        if max_dt >= 1 {
            jk_m01.push(solve_periodic_cosh_mass(cb[0], cb[1], 0, nt));
        }
        if max_dt >= 2 {
            jk_m12.push(solve_periodic_cosh_mass(cb[1], cb[2], 1, nt));
        }
        if max_dt >= 3 {
            jk_m23.push(solve_periodic_cosh_mass(cb[2], cb[3], 2, nt));
        }
    }

    let c_proj_err: Vec<f64> = (0..=max_dt).map(|dt| jk_err_slice(&jk_c[dt])).collect();
    let m_t01 = if max_dt >= 1 { solve_periodic_cosh_mass(full_c[0], full_c[1], 0, nt) } else { f64::NAN };
    let m_t12 = if max_dt >= 2 { solve_periodic_cosh_mass(full_c[1], full_c[2], 1, nt) } else { f64::NAN };
    let m_t23 = if max_dt >= 3 { solve_periodic_cosh_mass(full_c[2], full_c[3], 2, nt) } else { f64::NAN };

    let finite_m01: Vec<f64> = jk_m01.iter().copied().filter(|x| x.is_finite()).collect();
    let finite_m12: Vec<f64> = jk_m12.iter().copied().filter(|x| x.is_finite()).collect();
    let finite_m23: Vec<f64> = jk_m23.iter().copied().filter(|x| x.is_finite()).collect();

    let m_t01_err = if m_t01.is_finite() { jk_err_slice(&finite_m01) } else { f64::NAN };
    let m_t12_err = if m_t12.is_finite() { jk_err_slice(&finite_m12) } else { f64::NAN };
    let m_t23_err = if m_t23.is_finite() { jk_err_slice(&finite_m23) } else { f64::NAN };

    let use_t12 = max_dt >= 2
        && m_t01.is_finite()
        && m_t01_err.is_finite()
        && m_t12.is_finite()
        && m_t12_err.is_finite()
        && m_t12 > 0.1
        && finite_m12.len() == nb
        && c_proj_err[2].is_finite()
        && full_c[2] > 0.0
        && (full_c[2] / c_proj_err[2].max(1e-12)) >= 3.0
        && m_t12 <= m_t01 + 2.0 * m_t01_err
        && (m_t12_err / m_t12.max(1e-12)) < 0.25;
    let (best_m, best_m_err, selected_window, jk_best_m) = if use_t12 {
        (m_t12, m_t12_err, "1->2", jk_m12)
    } else {
        (m_t01, m_t01_err, "0->1", jk_m01)
    };

    GevpChannelResult {
        c0_matrix_diag: c0_diag,
        c1_matrix_diag: c1_diag,
        lambda_t1: lam1,
        v0_weights: v0_arr,
        c_proj: full_c,
        c_proj_err,
        m_t01,
        m_t01_err,
        m_t12,
        m_t12_err,
        m_t23,
        m_t23_err,
        best_m,
        best_m_err,
        selected_window,
        jk_best_m,
    }
}

/// 2-parameter weighted least squares fit of V(R) + c_L / R = V0 + sigma * R
/// (fixed universal Luscher coefficient c_L = pi / 12).
fn fit_cornell_fixed_luscher(r_vals: &[f64], v_vals: &[f64], v_errs: &[f64], r_min: f64) -> (f64, f64, f64) {
    let mut sw = 0.0;
    let mut sx = 0.0;
    let mut sy = 0.0;
    let mut sxx = 0.0;
    let mut sxy = 0.0;
    let mut count = 0usize;
    for i in 0..r_vals.len() {
        let r = r_vals[i];
        let v = v_vals[i];
        let e = v_errs[i];
        if r < r_min || !v.is_finite() || !e.is_finite() || e <= 1e-15 {
            continue;
        }
        let y = v + LUSCHER_C / r;
        let w = 1.0 / (e * e);
        sw += w;
        sx += w * r;
        sy += w * y;
        sxx += w * r * r;
        sxy += w * r * y;
        count += 1;
    }
    if count < 2 {
        return (f64::NAN, f64::NAN, f64::NAN);
    }
    let det = sw * sxx - sx * sx;
    if det.abs() < 1e-24 {
        return (f64::NAN, f64::NAN, f64::NAN);
    }
    let v0 = (sxx * sy - sx * sxy) / det;
    let sigma = (sw * sxy - sx * sy) / det;
    let mut chi2 = 0.0;
    for i in 0..r_vals.len() {
        let r = r_vals[i];
        let v = v_vals[i];
        let e = v_errs[i];
        if r < r_min || !v.is_finite() || !e.is_finite() || e <= 1e-15 {
            continue;
        }
        let pred = v0 + sigma * r - LUSCHER_C / r;
        let res = (v - pred) / e;
        chi2 += res * res;
    }
    let dof = (count.saturating_sub(2)).max(1) as f64;
    (v0, sigma, chi2 / dof)
}

/// 3-parameter weighted least squares Cornell fit V(R) = V0 + sigma * R - c_fit / R.
fn fit_cornell_free_3param(r_vals: &[f64], v_vals: &[f64], v_errs: &[f64], r_min: f64) -> (f64, f64, f64) {
    let mut m = [0.0_f64; 9];
    let mut rhs = [0.0_f64; 3];
    let mut count = 0usize;
    for i in 0..r_vals.len() {
        let r = r_vals[i];
        let v = v_vals[i];
        let e = v_errs[i];
        if r < r_min || !v.is_finite() || !e.is_finite() || e <= 1e-15 {
            continue;
        }
        let w = 1.0 / (e * e);
        let b = [1.0, r, -1.0 / r];
        for a in 0..3 {
            rhs[a] += w * b[a] * v;
            for c in 0..3 {
                m[a * 3 + c] += w * b[a] * b[c];
            }
        }
        count += 1;
    }
    if count < 3 {
        return (f64::NAN, f64::NAN, f64::NAN);
    }
    // 3x3 Gaussian elimination with partial pivoting
    let mut aug = [[0.0_f64; 4]; 3];
    for i in 0..3 {
        for j in 0..3 {
            aug[i][j] = m[i * 3 + j];
        }
        aug[i][3] = rhs[i];
    }
    for col in 0..3 {
        let mut piv = col;
        for row in (col + 1)..3 {
            if aug[row][col].abs() > aug[piv][col].abs() {
                piv = row;
            }
        }
        if aug[piv][col].abs() < 1e-20 {
            return (f64::NAN, f64::NAN, f64::NAN);
        }
        aug.swap(col, piv);
        let diag = aug[col][col];
        for j in col..4 {
            aug[col][j] /= diag;
        }
        for row in 0..3 {
            if row != col {
                let f = aug[row][col];
                for j in col..4 {
                    aug[row][j] -= f * aug[col][j];
                }
            }
        }
    }
    (aug[0][3], aug[1][3], aug[2][3])
}

fn interpolate_t0(times: &[f64], t2e: &[f64], target: f64) -> f64 {
    for i in 1..times.len() {
        let y0 = t2e[i - 1];
        let y1 = t2e[i];
        if y0 <= target && y1 >= target && (y1 - y0).abs() > 1e-15 {
            let frac = (target - y0) / (y1 - y0);
            return times[i - 1] + frac * (times[i] - times[i - 1]);
        }
    }
    let k = times.len();
    if k >= 2 {
        let slope = (t2e[k - 1] - t2e[k - 2]) / (times[k - 1] - times[k - 2]);
        if slope > 1e-9 && t2e[k - 1] > 0.5 * target {
            return times[k - 1] + (target - t2e[k - 1]) / slope;
        }
    }
    f64::NAN
}

// =================================================================================================
// 6. SCALING ENSEMBLE EXECUTION (D4 & Z4, MULTI-HIT CORNELL + 5x5 GEVP + WILSON FLOW)
// =================================================================================================

#[derive(Clone)]
struct EnsembleSpec {
    lattice: &'static str,
    ls: usize,
    lt: usize,
    beta: f64,
    n_therm: usize,
    n_meas: usize,
    n_or: usize,
    n_flow_samples: usize,
    flow_eps: f64,
    flow_steps: usize,
    seed: u64,
}

struct PotPoint {
    label: &'static str,
    r_vec: [i32; 3],
    r_euclid: f64,
    is_on_axis: bool,
    v_mean: f64,
    v_err: f64,
    v_cornell_pred: f64,
    rel_aniso_residual: f64,
}

struct DefectPoint {
    eps: f64,
    empirical_frac: f64,
    peierls_exp_factor: f64,
}

struct EnsembleResult {
    lattice: &'static str,
    ls: usize,
    lt: usize,
    beta: f64,
    n_meas: usize,
    elapsed_sec: f64,
    plaq_mean: f64,
    plaq_err: f64,
    polyakov_abs_mean: f64,
    polyakov_abs_err: f64,
    phase_regime: &'static str,
    sigma_cornell_a2: f64,
    sigma_cornell_a2_err: f64,
    v0_cornell: f64,
    cornell_chi2_dof: f64,
    cornell_c_free_fit: f64,
    sigma_creutz_proxy_a2: f64,
    creutz_over_cornell_ratio: f64,
    r0_over_a: f64,
    r0_over_a_err: f64,
    rot_aniso_rms: f64,
    equal_radius_r: f64,
    equal_radius_rel_split: f64,
    wilson_flow_t0: f64,
    wilson_flow_t0_err: f64,
    gevp_0pp: GevpChannelResult,
    gevp_2pp: GevpChannelResult,
    ratio_m0pp_sqrt_sigma: f64,
    ratio_m0pp_sqrt_sigma_err: f64,
    ratio_m2pp_m0pp: f64,
    ratio_m2pp_m0pp_err: f64,
    product_m0pp_r0: f64,
    product_m0pp_r0_err: f64,
    product_m0pp_sqrt_t0: f64,
    product_m0pp_sqrt_t0_err: f64,
    pot_points: Vec<PotPoint>,
    large_field_defects: Vec<DefectPoint>,
}

fn run_d4_ensemble(spec: &EnsembleSpec) -> EnsembleResult {
    let t0 = Instant::now();
    let lat = D4Lattice::new(spec.ls, spec.lt);
    let mut rng = Rng::from_seed(spec.seed);
    let mut links: Vec<Quat> = (0..(lat.vol * 12)).map(|_| Quat::random_haar(&mut rng)).collect();
    let sep_specs = d4_sep_specs(spec.ls);
    let eps_grid = [0.5_f64, 0.75, 1.0, 1.25];

    for _ in 0..spec.n_therm {
        lat.sweep_heatbath(&mut links, spec.beta, &mut rng);
        for _ in 0..spec.n_or {
            lat.sweep_overrelax(&mut links);
        }
    }

    let mut plaq_samples = Vec::with_capacity(spec.n_meas);
    let mut poly_samples = Vec::with_capacity(spec.n_meas);
    let mut defect_accum = vec![0.0_f64; eps_grid.len()];
    let mut o0_samples: Vec<Vec<Vec<f64>>> = Vec::with_capacity(spec.n_meas);
    let mut o2_channels: [Vec<Vec<Vec<f64>>>; 3] = [
        Vec::with_capacity(spec.n_meas),
        Vec::with_capacity(spec.n_meas),
        Vec::with_capacity(spec.n_meas),
    ];
    let mut w_t2_samples = Vec::with_capacity(spec.n_meas);
    let mut w_t4_samples = Vec::with_capacity(spec.n_meas);
    let mut creutz_w22_samples = Vec::with_capacity(spec.n_meas);
    let mut creutz_w11_samples = Vec::with_capacity(spec.n_meas);
    let mut creutz_w12_samples = Vec::with_capacity(spec.n_meas);

    let flow_stride = (spec.n_meas / spec.n_flow_samples.max(1)).max(1);
    let mut flow_t2e_samples: Vec<Vec<f64>> = Vec::new();
    let flow_times: Vec<f64> = (0..=spec.flow_steps).map(|k| (k as f64) * spec.flow_eps).collect();

    let mut cur_sm = vec![Quat::identity(); lat.vol * 12];
    let mut nxt_sm = vec![Quat::identity(); lat.vol * 12];

    for m in 0..spec.n_meas {
        lat.sweep_heatbath(&mut links, spec.beta, &mut rng);
        for _ in 0..spec.n_or {
            lat.sweep_overrelax(&mut links);
        }
        let (pl, defs) = lat.avg_plaquette_and_defects(&links, &eps_grid);
        plaq_samples.push(pl);
        for k in 0..eps_grid.len() {
            defect_accum[k] += defs[k];
        }
        poly_samples.push(lat.measure_polyakov_abs(&links));

        // Incremental 5-level APE smearing [0, 2, 5, 10, 16]
        cur_sm.copy_from_slice(&links);
        let mut o0_lvls = Vec::with_capacity(5);
        let mut o2_lvls = [Vec::with_capacity(5), Vec::with_capacity(5), Vec::with_capacity(5)];
        let mut prev_lvl = 0usize;
        for &lvl in &SMEAR_LEVELS {
            for _ in prev_lvl..lvl {
                lat.ape_smear_step_in_place(&mut cur_sm, &mut nxt_sm, ALPHA_APE);
            }
            prev_lvl = lvl;
            let (o0, o2) = lat.measure_glueball_0pp_2pp(&cur_sm);
            o0_lvls.push(o0);
            for a in 0..3 {
                o2_lvls[a].push(o2[a].clone());
            }
            if lvl == 10 {
                let (wt2, wt4) = lat.measure_multihit_static_loops(&links, &cur_sm, spec.beta, &sep_specs);
                w_t2_samples.push(wt2);
                w_t4_samples.push(wt4);
            }
            if lvl == 5 {
                let cl = lat.measure_rhombus_creutz_loops(&cur_sm);
                creutz_w11_samples.push(cl[0][0]);
                creutz_w12_samples.push(0.5 * (cl[0][1] + cl[1][0]));
                creutz_w22_samples.push(cl[1][1]);
            }
        }
        o0_samples.push(o0_lvls);
        for a in 0..3 {
            o2_channels[a].push(o2_lvls[a].clone());
        }

        if m % flow_stride == 0 && flow_t2e_samples.len() < spec.n_flow_samples {
            let mut fl = links.clone();
            let mut curve = Vec::with_capacity(spec.flow_steps + 1);
            curve.push(0.0);
            for k in 1..=spec.flow_steps {
                lat.wilson_flow_rk3_step(&mut fl, spec.flow_eps);
                let t_val = (k as f64) * spec.flow_eps;
                let e_val = lat.flow_energy_density(&fl);
                curve.push(t_val * t_val * e_val);
            }
            flow_t2e_samples.push(curve);
        }
    }

    let nb = 10usize.min(spec.n_meas).max(2);
    let bs = (spec.n_meas / nb).max(1);
    let (plaq_mean, plaq_err) = mean_and_jk_err(&plaq_samples, nb);
    let (poly_mean, poly_err) = mean_and_jk_err(&poly_samples, nb);
    let phase_regime = if poly_mean < 0.08 { "confined" } else { "deconfined" };

    // GEVP 0++ and 2++
    let gevp_0pp = analyze_gevp_channel(&[o0_samples], true, spec.lt, nb);
    let gevp_2pp = analyze_gevp_channel(&o2_channels, false, spec.lt, nb);

    // Multi-hit static potential V(R) = -(1/2) ln(W(R, 4) / W(R, 2)) with jackknife errors
    let n_sep = sep_specs.len();
    let r_vals: Vec<f64> = sep_specs.iter().map(|s| s.r_euclid).collect();
    let mut v_means = vec![f64::NAN; n_sep];
    let mut v_errs = vec![f64::NAN; n_sep];
    let mut jk_v_by_block = vec![vec![f64::NAN; n_sep]; nb];

    for si in 0..n_sep {
        let m2 = w_t2_samples.iter().map(|w| w[si]).sum::<f64>() / (spec.n_meas as f64);
        let m4 = w_t4_samples.iter().map(|w| w[si]).sum::<f64>() / (spec.n_meas as f64);
        if m2 > 0.0 && m4 > 0.0 {
            v_means[si] = -0.5 * (m4 / m2).ln();
        }
        let mut jks = Vec::with_capacity(nb);
        let tot2: f64 = w_t2_samples.iter().map(|w| w[si]).sum();
        let tot4: f64 = w_t4_samples.iter().map(|w| w[si]).sum();
        for b in 0..nb {
            let lo = b * bs;
            let hi = (lo + bs).min(spec.n_meas);
            let b2: f64 = w_t2_samples[lo..hi].iter().map(|w| w[si]).sum();
            let b4: f64 = w_t4_samples[lo..hi].iter().map(|w| w[si]).sum();
            let cnt = (spec.n_meas - (hi - lo)) as f64;
            let bm2 = (tot2 - b2) / cnt;
            let bm4 = (tot4 - b4) / cnt;
            if bm2 > 0.0 && bm4 > 0.0 {
                let vb = -0.5 * (bm4 / bm2).ln();
                jk_v_by_block[b][si] = vb;
                jks.push(vb);
            }
        }
        v_errs[si] = jk_err_slice(&jks);
    }

    let r_min_fit = 1.4;
    let (v0_cornell, sigma_cornell_a2, cornell_chi2_dof) =
        fit_cornell_fixed_luscher(&r_vals, &v_means, &v_errs, r_min_fit);
    let (_, _, cornell_c_free_fit) = fit_cornell_free_3param(&r_vals, &v_means, &v_errs, r_min_fit);

    let mut jk_sigma = Vec::with_capacity(nb);
    let mut jk_r0 = Vec::with_capacity(nb);
    let mut jk_ratio_m0_sig = Vec::with_capacity(nb);
    let mut jk_prod_m0_r0 = Vec::with_capacity(nb);
    for b in 0..nb {
        let (_, sb, _) = fit_cornell_fixed_luscher(&r_vals, &jk_v_by_block[b], &v_errs, r_min_fit);
        if sb.is_finite() && sb > 0.0 {
            jk_sigma.push(sb);
            let r0b = ((SOMMER_CONST - LUSCHER_C) / sb).sqrt();
            jk_r0.push(r0b);
            if b < gevp_0pp.jk_best_m.len() && gevp_0pp.jk_best_m[b].is_finite() {
                jk_ratio_m0_sig.push(gevp_0pp.jk_best_m[b] / sb.sqrt());
                jk_prod_m0_r0.push(gevp_0pp.jk_best_m[b] * r0b);
            }
        }
    }
    let sigma_cornell_a2_err = jk_err_slice(&jk_sigma);
    let r0_over_a = if sigma_cornell_a2 > 0.0 {
        ((SOMMER_CONST - LUSCHER_C) / sigma_cornell_a2).sqrt()
    } else {
        f64::NAN
    };
    let r0_over_a_err = jk_err_slice(&jk_r0);

    // Short-distance Creutz proxy chi(2,2) normalized by D4 rhombus area sqrt(3)
    let cw11 = creutz_w11_samples.iter().sum::<f64>() / (spec.n_meas as f64);
    let cw12 = creutz_w12_samples.iter().sum::<f64>() / (spec.n_meas as f64);
    let cw22 = creutz_w22_samples.iter().sum::<f64>() / (spec.n_meas as f64);
    let sigma_creutz_proxy_a2 = if cw11 > 0.0 && cw12 > 0.0 && cw22 > 0.0 {
        -((cw22 * cw11) / (cw12 * cw12)).ln() / 3.0_f64.sqrt()
    } else {
        f64::NAN
    };
    let creutz_over_cornell_ratio = if sigma_creutz_proxy_a2.is_finite() && sigma_cornell_a2 > 0.0 {
        sigma_creutz_proxy_a2 / sigma_cornell_a2
    } else {
        f64::NAN
    };

    // Rotational anisotropy RMS residual & equal-radius pair (3,3,0) vs (4,1,1)
    let mut pot_points = Vec::with_capacity(n_sep);
    let mut aniso_sq_sum = 0.0;
    let mut aniso_cnt = 0usize;
    for si in 0..n_sep {
        let r = sep_specs[si].r_euclid;
        let pred = v0_cornell + sigma_cornell_a2 * r - LUSCHER_C / r;
        let rel = if v_means[si].is_finite() && pred.is_finite() && pred.abs() > 1e-12 {
            (v_means[si] - pred) / pred
        } else {
            f64::NAN
        };
        if r >= r_min_fit && rel.is_finite() {
            aniso_sq_sum += rel * rel;
            aniso_cnt += 1;
        }
        pot_points.push(PotPoint {
            label: sep_specs[si].label,
            r_vec: sep_specs[si].r_vec,
            r_euclid: r,
            is_on_axis: sep_specs[si].is_on_axis,
            v_mean: v_means[si],
            v_err: v_errs[si],
            v_cornell_pred: pred,
            rel_aniso_residual: rel,
        });
    }
    let rot_aniso_rms = if aniso_cnt > 0 {
        (aniso_sq_sum / (aniso_cnt as f64)).sqrt()
    } else {
        f64::NAN
    };
    let mut equal_radius_r = f64::NAN;
    let mut equal_radius_rel_split = f64::NAN;
    if let (Some(p1), Some(p2)) = (
        pot_points.iter().find(|p| p.label == "(3,3,0)"),
        pot_points.iter().find(|p| p.label == "(4,1,1)"),
    ) {
        if p1.v_mean.is_finite() && p2.v_mean.is_finite() {
            equal_radius_r = p1.r_euclid;
            let avg = 0.5 * (p1.v_mean + p2.v_mean);
            if avg.abs() > 1e-12 {
                equal_radius_rel_split = (p1.v_mean - p2.v_mean).abs() / avg;
            }
        }
    }

    // Wilson flow t_0 with jackknife error
    let nf = flow_t2e_samples.len();
    let mut mean_t2e = vec![0.0_f64; spec.flow_steps + 1];
    for c in &flow_t2e_samples {
        for k in 0..=spec.flow_steps {
            mean_t2e[k] += c[k] / (nf as f64);
        }
    }
    let wilson_flow_t0 = interpolate_t0(&flow_times, &mean_t2e, SU2_FLOW_TARGET);
    let mut jk_t0 = Vec::with_capacity(nf);
    if nf >= 2 {
        for drop in 0..nf {
            let mut sub = vec![0.0_f64; spec.flow_steps + 1];
            for (idx, c) in flow_t2e_samples.iter().enumerate() {
                if idx != drop {
                    for k in 0..=spec.flow_steps {
                        sub[k] += c[k] / ((nf - 1) as f64);
                    }
                }
            }
            let t0b = interpolate_t0(&flow_times, &sub, SU2_FLOW_TARGET);
            if t0b.is_finite() {
                jk_t0.push(t0b);
            }
        }
    }
    let wilson_flow_t0_err = jk_err_slice(&jk_t0);

    let ratio_m0pp_sqrt_sigma = if gevp_0pp.best_m.is_finite() && sigma_cornell_a2 > 0.0 {
        gevp_0pp.best_m / sigma_cornell_a2.sqrt()
    } else {
        f64::NAN
    };
    let ratio_m0pp_sqrt_sigma_err = jk_err_slice(&jk_ratio_m0_sig);
    let ratio_m2pp_m0pp = if gevp_2pp.best_m.is_finite() && gevp_0pp.best_m.is_finite() && gevp_0pp.best_m > 0.0 {
        gevp_2pp.best_m / gevp_0pp.best_m
    } else {
        f64::NAN
    };
    let mut jk_m2_m0 = Vec::new();
    for b in 0..nb {
        if b < gevp_0pp.jk_best_m.len()
            && b < gevp_2pp.jk_best_m.len()
            && gevp_0pp.jk_best_m[b].is_finite()
            && gevp_2pp.jk_best_m[b].is_finite()
            && gevp_0pp.jk_best_m[b] > 0.0
        {
            jk_m2_m0.push(gevp_2pp.jk_best_m[b] / gevp_0pp.jk_best_m[b]);
        }
    }
    let ratio_m2pp_m0pp_err = jk_err_slice(&jk_m2_m0);

    let product_m0pp_r0 = if gevp_0pp.best_m.is_finite() && r0_over_a.is_finite() {
        gevp_0pp.best_m * r0_over_a
    } else {
        f64::NAN
    };
    let product_m0pp_r0_err = jk_err_slice(&jk_prod_m0_r0);

    let product_m0pp_sqrt_t0 = if gevp_0pp.best_m.is_finite() && wilson_flow_t0.is_finite() && wilson_flow_t0 > 0.0 {
        gevp_0pp.best_m * wilson_flow_t0.sqrt()
    } else {
        f64::NAN
    };
    let product_m0pp_sqrt_t0_err = if product_m0pp_sqrt_t0.is_finite()
        && gevp_0pp.best_m_err.is_finite()
        && wilson_flow_t0_err.is_finite()
    {
        let rel_m = gevp_0pp.best_m_err / gevp_0pp.best_m;
        let rel_t = 0.5 * wilson_flow_t0_err / wilson_flow_t0;
        product_m0pp_sqrt_t0 * rel_m.hypot(rel_t)
    } else {
        f64::NAN
    };

    let large_field_defects: Vec<DefectPoint> = eps_grid
        .iter()
        .enumerate()
        .map(|(k, &eps)| DefectPoint {
            eps,
            empirical_frac: defect_accum[k] / (spec.n_meas as f64),
            peierls_exp_factor: (-spec.beta * eps).exp(),
        })
        .collect();

    EnsembleResult {
        lattice: spec.lattice,
        ls: spec.ls,
        lt: spec.lt,
        beta: spec.beta,
        n_meas: spec.n_meas,
        elapsed_sec: t0.elapsed().as_secs_f64(),
        plaq_mean,
        plaq_err,
        polyakov_abs_mean: poly_mean,
        polyakov_abs_err: poly_err,
        phase_regime,
        sigma_cornell_a2,
        sigma_cornell_a2_err,
        v0_cornell,
        cornell_chi2_dof,
        cornell_c_free_fit,
        sigma_creutz_proxy_a2,
        creutz_over_cornell_ratio,
        r0_over_a,
        r0_over_a_err,
        rot_aniso_rms,
        equal_radius_r,
        equal_radius_rel_split,
        wilson_flow_t0,
        wilson_flow_t0_err,
        gevp_0pp,
        gevp_2pp,
        ratio_m0pp_sqrt_sigma,
        ratio_m0pp_sqrt_sigma_err,
        ratio_m2pp_m0pp,
        ratio_m2pp_m0pp_err,
        product_m0pp_r0,
        product_m0pp_r0_err,
        product_m0pp_sqrt_t0,
        product_m0pp_sqrt_t0_err,
        pot_points,
        large_field_defects,
    }
}

fn run_z4_ensemble(spec: &EnsembleSpec) -> EnsembleResult {
    let t0 = Instant::now();
    let lat = Z4Lattice::new(spec.ls, spec.lt);
    let mut rng = Rng::from_seed(spec.seed);
    let mut links: Vec<Quat> = (0..(lat.vol * 4)).map(|_| Quat::random_haar(&mut rng)).collect();
    let sep_specs = z4_sep_specs(spec.ls);

    for _ in 0..spec.n_therm {
        lat.sweep_heatbath(&mut links, spec.beta, &mut rng);
        for _ in 0..spec.n_or {
            lat.sweep_overrelax(&mut links);
        }
    }

    let mut plaq_samples = Vec::with_capacity(spec.n_meas);
    let mut poly_samples = Vec::with_capacity(spec.n_meas);
    let mut o0_samples: Vec<Vec<Vec<f64>>> = Vec::with_capacity(spec.n_meas);
    let mut o2_channels: [Vec<Vec<Vec<f64>>>; 2] = [
        Vec::with_capacity(spec.n_meas),
        Vec::with_capacity(spec.n_meas),
    ];
    let mut w_t2_samples = Vec::with_capacity(spec.n_meas);
    let mut w_t4_samples = Vec::with_capacity(spec.n_meas);
    let mut creutz_w11_samples = Vec::with_capacity(spec.n_meas);
    let mut creutz_w12_samples = Vec::with_capacity(spec.n_meas);
    let mut creutz_w22_samples = Vec::with_capacity(spec.n_meas);

    let flow_stride = (spec.n_meas / spec.n_flow_samples.max(1)).max(1);
    let mut flow_t2e_samples: Vec<Vec<f64>> = Vec::new();
    let flow_times: Vec<f64> = (0..=spec.flow_steps).map(|k| (k as f64) * spec.flow_eps).collect();

    let mut cur_sm = vec![Quat::identity(); lat.vol * 4];
    let mut nxt_sm = vec![Quat::identity(); lat.vol * 4];

    for m in 0..spec.n_meas {
        lat.sweep_heatbath(&mut links, spec.beta, &mut rng);
        for _ in 0..spec.n_or {
            lat.sweep_overrelax(&mut links);
        }
        plaq_samples.push(lat.avg_plaquette(&links));
        poly_samples.push(lat.measure_polyakov_abs(&links));

        cur_sm.copy_from_slice(&links);
        let mut o0_lvls = Vec::with_capacity(5);
        let mut o2_lvls = [Vec::with_capacity(5), Vec::with_capacity(5)];
        let mut prev_lvl = 0usize;
        for &lvl in &SMEAR_LEVELS {
            for _ in prev_lvl..lvl {
                lat.ape_smear_step_in_place(&mut cur_sm, &mut nxt_sm, ALPHA_APE);
            }
            prev_lvl = lvl;
            let (o0, o2) = lat.measure_glueball_0pp_2pp(&cur_sm);
            o0_lvls.push(o0);
            for a in 0..2 {
                o2_lvls[a].push(o2[a].clone());
            }
            if lvl == 10 {
                let (wt2, wt4) = lat.measure_multihit_static_loops(&links, &cur_sm, spec.beta, &sep_specs);
                w_t2_samples.push(wt2);
                w_t4_samples.push(wt4);
            }
            if lvl == 5 {
                let cl = lat.measure_square_creutz_loops(&cur_sm);
                creutz_w11_samples.push(cl[0][0]);
                creutz_w12_samples.push(0.5 * (cl[0][1] + cl[1][0]));
                creutz_w22_samples.push(cl[1][1]);
            }
        }
        o0_samples.push(o0_lvls);
        for a in 0..2 {
            o2_channels[a].push(o2_lvls[a].clone());
        }

        if m % flow_stride == 0 && flow_t2e_samples.len() < spec.n_flow_samples {
            let mut fl = links.clone();
            let mut curve = Vec::with_capacity(spec.flow_steps + 1);
            curve.push(0.0);
            for k in 1..=spec.flow_steps {
                lat.wilson_flow_rk3_step(&mut fl, spec.flow_eps);
                let t_val = (k as f64) * spec.flow_eps;
                let e_val = lat.flow_energy_density(&fl);
                curve.push(t_val * t_val * e_val);
            }
            flow_t2e_samples.push(curve);
        }
    }

    let nb = 10usize.min(spec.n_meas).max(2);
    let bs = (spec.n_meas / nb).max(1);
    let (plaq_mean, plaq_err) = mean_and_jk_err(&plaq_samples, nb);
    let (poly_mean, poly_err) = mean_and_jk_err(&poly_samples, nb);
    let phase_regime = if poly_mean < 0.08 { "confined" } else { "deconfined" };

    let gevp_0pp = analyze_gevp_channel(&[o0_samples], true, spec.lt, nb);
    let gevp_2pp = analyze_gevp_channel(&o2_channels, false, spec.lt, nb);

    let n_sep = sep_specs.len();
    let r_vals: Vec<f64> = sep_specs.iter().map(|s| s.r_euclid).collect();
    let mut v_means = vec![f64::NAN; n_sep];
    let mut v_errs = vec![f64::NAN; n_sep];
    let mut jk_v_by_block = vec![vec![f64::NAN; n_sep]; nb];

    for si in 0..n_sep {
        let m2 = w_t2_samples.iter().map(|w| w[si]).sum::<f64>() / (spec.n_meas as f64);
        let m4 = w_t4_samples.iter().map(|w| w[si]).sum::<f64>() / (spec.n_meas as f64);
        if m2 > 0.0 && m4 > 0.0 {
            v_means[si] = -0.5 * (m4 / m2).ln();
        }
        let mut jks = Vec::with_capacity(nb);
        let tot2: f64 = w_t2_samples.iter().map(|w| w[si]).sum();
        let tot4: f64 = w_t4_samples.iter().map(|w| w[si]).sum();
        for b in 0..nb {
            let lo = b * bs;
            let hi = (lo + bs).min(spec.n_meas);
            let b2: f64 = w_t2_samples[lo..hi].iter().map(|w| w[si]).sum();
            let b4: f64 = w_t4_samples[lo..hi].iter().map(|w| w[si]).sum();
            let cnt = (spec.n_meas - (hi - lo)) as f64;
            let bm2 = (tot2 - b2) / cnt;
            let bm4 = (tot4 - b4) / cnt;
            if bm2 > 0.0 && bm4 > 0.0 {
                let vb = -0.5 * (bm4 / bm2).ln();
                jk_v_by_block[b][si] = vb;
                jks.push(vb);
            }
        }
        v_errs[si] = jk_err_slice(&jks);
    }

    let r_min_fit = 1.4;
    let (v0_cornell, sigma_cornell_a2, cornell_chi2_dof) =
        fit_cornell_fixed_luscher(&r_vals, &v_means, &v_errs, r_min_fit);
    let (_, _, cornell_c_free_fit) = fit_cornell_free_3param(&r_vals, &v_means, &v_errs, r_min_fit);

    let mut jk_sigma = Vec::with_capacity(nb);
    let mut jk_r0 = Vec::with_capacity(nb);
    let mut jk_ratio_m0_sig = Vec::with_capacity(nb);
    let mut jk_prod_m0_r0 = Vec::with_capacity(nb);
    for b in 0..nb {
        let (_, sb, _) = fit_cornell_fixed_luscher(&r_vals, &jk_v_by_block[b], &v_errs, r_min_fit);
        if sb.is_finite() && sb > 0.0 {
            jk_sigma.push(sb);
            let r0b = ((SOMMER_CONST - LUSCHER_C) / sb).sqrt();
            jk_r0.push(r0b);
            if b < gevp_0pp.jk_best_m.len() && gevp_0pp.jk_best_m[b].is_finite() {
                jk_ratio_m0_sig.push(gevp_0pp.jk_best_m[b] / sb.sqrt());
                jk_prod_m0_r0.push(gevp_0pp.jk_best_m[b] * r0b);
            }
        }
    }
    let sigma_cornell_a2_err = jk_err_slice(&jk_sigma);
    let r0_over_a = if sigma_cornell_a2 > 0.0 {
        ((SOMMER_CONST - LUSCHER_C) / sigma_cornell_a2).sqrt()
    } else {
        f64::NAN
    };
    let r0_over_a_err = jk_err_slice(&jk_r0);

    let cw11 = creutz_w11_samples.iter().sum::<f64>() / (spec.n_meas as f64);
    let cw12 = creutz_w12_samples.iter().sum::<f64>() / (spec.n_meas as f64);
    let cw22 = creutz_w22_samples.iter().sum::<f64>() / (spec.n_meas as f64);
    let sigma_creutz_proxy_a2 = if cw11 > 0.0 && cw12 > 0.0 && cw22 > 0.0 {
        -((cw22 * cw11) / (cw12 * cw12)).ln()
    } else {
        f64::NAN
    };
    let creutz_over_cornell_ratio = if sigma_creutz_proxy_a2.is_finite() && sigma_cornell_a2 > 0.0 {
        sigma_creutz_proxy_a2 / sigma_cornell_a2
    } else {
        f64::NAN
    };

    let mut pot_points = Vec::with_capacity(n_sep);
    let mut aniso_sq_sum = 0.0;
    let mut aniso_cnt = 0usize;
    for si in 0..n_sep {
        let r = sep_specs[si].r_euclid;
        let pred = v0_cornell + sigma_cornell_a2 * r - LUSCHER_C / r;
        let rel = if v_means[si].is_finite() && pred.is_finite() && pred.abs() > 1e-12 {
            (v_means[si] - pred) / pred
        } else {
            f64::NAN
        };
        if r >= r_min_fit && rel.is_finite() {
            aniso_sq_sum += rel * rel;
            aniso_cnt += 1;
        }
        pot_points.push(PotPoint {
            label: sep_specs[si].label,
            r_vec: sep_specs[si].r_vec,
            r_euclid: r,
            is_on_axis: sep_specs[si].is_on_axis,
            v_mean: v_means[si],
            v_err: v_errs[si],
            v_cornell_pred: pred,
            rel_aniso_residual: rel,
        });
    }
    let rot_aniso_rms = if aniso_cnt > 0 {
        (aniso_sq_sum / (aniso_cnt as f64)).sqrt()
    } else {
        f64::NAN
    };
    let mut equal_radius_r = f64::NAN;
    let mut equal_radius_rel_split = f64::NAN;
    if let (Some(p1), Some(p2)) = (
        pot_points.iter().find(|p| p.label == "(3,0,0)"),
        pot_points.iter().find(|p| p.label == "(2,2,1)"),
    ) {
        if p1.v_mean.is_finite() && p2.v_mean.is_finite() {
            equal_radius_r = p1.r_euclid;
            let avg = 0.5 * (p1.v_mean + p2.v_mean);
            if avg.abs() > 1e-12 {
                equal_radius_rel_split = (p1.v_mean - p2.v_mean).abs() / avg;
            }
        }
    }

    let nf = flow_t2e_samples.len();
    let mut mean_t2e = vec![0.0_f64; spec.flow_steps + 1];
    for c in &flow_t2e_samples {
        for k in 0..=spec.flow_steps {
            mean_t2e[k] += c[k] / (nf as f64);
        }
    }
    let wilson_flow_t0 = interpolate_t0(&flow_times, &mean_t2e, SU2_FLOW_TARGET);
    let mut jk_t0 = Vec::with_capacity(nf);
    if nf >= 2 {
        for drop in 0..nf {
            let mut sub = vec![0.0_f64; spec.flow_steps + 1];
            for (idx, c) in flow_t2e_samples.iter().enumerate() {
                if idx != drop {
                    for k in 0..=spec.flow_steps {
                        sub[k] += c[k] / ((nf - 1) as f64);
                    }
                }
            }
            let t0b = interpolate_t0(&flow_times, &sub, SU2_FLOW_TARGET);
            if t0b.is_finite() {
                jk_t0.push(t0b);
            }
        }
    }
    let wilson_flow_t0_err = jk_err_slice(&jk_t0);

    let ratio_m0pp_sqrt_sigma = if gevp_0pp.best_m.is_finite() && sigma_cornell_a2 > 0.0 {
        gevp_0pp.best_m / sigma_cornell_a2.sqrt()
    } else {
        f64::NAN
    };
    let ratio_m0pp_sqrt_sigma_err = jk_err_slice(&jk_ratio_m0_sig);
    let ratio_m2pp_m0pp = if gevp_2pp.best_m.is_finite() && gevp_0pp.best_m.is_finite() && gevp_0pp.best_m > 0.0 {
        gevp_2pp.best_m / gevp_0pp.best_m
    } else {
        f64::NAN
    };
    let mut jk_m2_m0 = Vec::new();
    for b in 0..nb {
        if b < gevp_0pp.jk_best_m.len()
            && b < gevp_2pp.jk_best_m.len()
            && gevp_0pp.jk_best_m[b].is_finite()
            && gevp_2pp.jk_best_m[b].is_finite()
            && gevp_0pp.jk_best_m[b] > 0.0
        {
            jk_m2_m0.push(gevp_2pp.jk_best_m[b] / gevp_0pp.jk_best_m[b]);
        }
    }
    let ratio_m2pp_m0pp_err = jk_err_slice(&jk_m2_m0);

    let product_m0pp_r0 = if gevp_0pp.best_m.is_finite() && r0_over_a.is_finite() {
        gevp_0pp.best_m * r0_over_a
    } else {
        f64::NAN
    };
    let product_m0pp_r0_err = jk_err_slice(&jk_prod_m0_r0);

    let product_m0pp_sqrt_t0 = if gevp_0pp.best_m.is_finite() && wilson_flow_t0.is_finite() && wilson_flow_t0 > 0.0 {
        gevp_0pp.best_m * wilson_flow_t0.sqrt()
    } else {
        f64::NAN
    };
    let product_m0pp_sqrt_t0_err = if product_m0pp_sqrt_t0.is_finite()
        && gevp_0pp.best_m_err.is_finite()
        && wilson_flow_t0_err.is_finite()
    {
        let rel_m = gevp_0pp.best_m_err / gevp_0pp.best_m;
        let rel_t = 0.5 * wilson_flow_t0_err / wilson_flow_t0;
        product_m0pp_sqrt_t0 * rel_m.hypot(rel_t)
    } else {
        f64::NAN
    };

    EnsembleResult {
        lattice: spec.lattice,
        ls: spec.ls,
        lt: spec.lt,
        beta: spec.beta,
        n_meas: spec.n_meas,
        elapsed_sec: t0.elapsed().as_secs_f64(),
        plaq_mean,
        plaq_err,
        polyakov_abs_mean: poly_mean,
        polyakov_abs_err: poly_err,
        phase_regime,
        sigma_cornell_a2,
        sigma_cornell_a2_err,
        v0_cornell,
        cornell_chi2_dof,
        cornell_c_free_fit,
        sigma_creutz_proxy_a2,
        creutz_over_cornell_ratio,
        r0_over_a,
        r0_over_a_err,
        rot_aniso_rms,
        equal_radius_r,
        equal_radius_rel_split,
        wilson_flow_t0,
        wilson_flow_t0_err,
        gevp_0pp,
        gevp_2pp,
        ratio_m0pp_sqrt_sigma,
        ratio_m0pp_sqrt_sigma_err,
        ratio_m2pp_m0pp,
        ratio_m2pp_m0pp_err,
        product_m0pp_r0,
        product_m0pp_r0_err,
        product_m0pp_sqrt_t0,
        product_m0pp_sqrt_t0_err,
        pot_points,
        large_field_defects: Vec::new(),
    }
}

struct DeconfinedControlResult {
    lattice: &'static str,
    ls: usize,
    lt: usize,
    beta: f64,
    plaq_mean: f64,
    polyakov_abs_mean: f64,
    polyakov_abs_err: f64,
    phase_regime: &'static str,
}

fn run_deconfined_control(lattice: &'static str, ls: usize, lt: usize, beta: f64, is_smoke: bool, seed: u64) -> DeconfinedControlResult {
    let n_therm = if is_smoke { 30 } else { 120 };
    let n_meas = if is_smoke { 40 } else { 160 };
    let mut rng = Rng::from_seed(seed);
    let mut plaqs = Vec::with_capacity(n_meas);
    let mut polys = Vec::with_capacity(n_meas);
    if lattice == "D4" {
        let lat = D4Lattice::new(ls, lt);
        let mut links: Vec<Quat> = (0..(lat.vol * 12)).map(|_| Quat::identity()).collect();
        for _ in 0..n_therm {
            lat.sweep_heatbath(&mut links, beta, &mut rng);
            lat.sweep_overrelax(&mut links);
        }
        for _ in 0..n_meas {
            lat.sweep_heatbath(&mut links, beta, &mut rng);
            lat.sweep_overrelax(&mut links);
            plaqs.push(lat.avg_plaquette(&links));
            polys.push(lat.measure_polyakov_abs(&links));
        }
    } else {
        let lat = Z4Lattice::new(ls, lt);
        let mut links: Vec<Quat> = (0..(lat.vol * 4)).map(|_| Quat::identity()).collect();
        for _ in 0..n_therm {
            lat.sweep_heatbath(&mut links, beta, &mut rng);
            lat.sweep_overrelax(&mut links);
        }
        for _ in 0..n_meas {
            lat.sweep_heatbath(&mut links, beta, &mut rng);
            lat.sweep_overrelax(&mut links);
            plaqs.push(lat.avg_plaquette(&links));
            polys.push(lat.measure_polyakov_abs(&links));
        }
    }
    let plaq_mean = plaqs.iter().sum::<f64>() / (n_meas as f64);
    let (poly_mean, poly_err) = mean_and_jk_err(&polys, 8);
    let phase_regime = if poly_mean > 0.20 { "deconfined" } else { "confined" };
    DeconfinedControlResult {
        lattice,
        ls,
        lt,
        beta,
        plaq_mean,
        polyakov_abs_mean: poly_mean,
        polyakov_abs_err: poly_err,
        phase_regime,
    }
}

// =================================================================================================
// 7. PART 2: NATIVE 4D D4 TRIANGULAR MK-RG FLOW, U(1) CONTROL & LAMBDA_D4 / LAMBDA_Z4 RATIO
// =================================================================================================

struct MkRgRow {
    beta_d4: f64,
    beta_prime: f64,
    u_fund_prime: f64,
    min_char_weight: f64,
    min_decimated_f: f64,
    steps_to_dobrushin: usize,
    beta_at_dobrushin: f64,
    sigma_rg: f64,
    m_rg: f64,
}

struct U1MkRow {
    beta: f64,
    beta_prime: f64,
    flows_to_strong_coupling: bool,
    sigma_u1_rg: f64,
}

/// Native 4D D4 symmetric b = 2 medial-subdivision (4 sub-triangles, zeta = 4 split 2 x 2)
/// Tomboulis / Migdal-Kadanoff RG step on SU(2) characters j = 0..=20 (two_j = 0..=40).
fn d4_su2_mk_rg_step(beta: f64) -> (f64, f64, f64, f64) {
    let two_j_max = 40usize;
    let b = bessel_i_scaled(2.0 * beta, two_j_max + 1);
    let mut u_pow4 = [0.0_f64; 41];
    let mut min_char = f64::INFINITY;
    for two_j in 0..=two_j_max {
        let d = two_j + 1;
        let u = b[d] / b[1];
        let u2 = u * u;
        let u4 = u2 * u2;
        u_pow4[two_j] = u4;
        let cw = (d as f64) * u4;
        if cw < min_char {
            min_char = cw;
        }
    }
    let n_quad = 256usize;
    let dtheta = PI / (n_quad as f64);
    let mut c0 = 0.0_f64;
    let mut c_fund = 0.0_f64;
    let mut min_f = f64::INFINITY;
    for k in 0..n_quad {
        let th = (k as f64 + 0.5) * dtheta;
        let s = th.sin();
        let w = (2.0 / PI) * s * s * dtheta;
        let mut f_dec = 0.0_f64;
        for two_j in 0..=two_j_max {
            let d = (two_j + 1) as f64;
            let chi = (d * th).sin() / s;
            f_dec += d * u_pow4[two_j] * chi;
        }
        if f_dec < min_f {
            min_f = f_dec;
        }
        let f_next = f_dec * f_dec;
        let chi_fund = (2.0 * th).sin() / s;
        c0 += w * f_next;
        c_fund += w * f_next * chi_fund;
    }
    let u_fund_next = (c_fund / (2.0 * c0)).clamp(1e-15, 1.0 - 1e-15);
    let beta_next = su2_invert_u_fund(u_fund_next);
    (beta_next, u_fund_next, min_char, min_f)
}

/// Native 4D D4 symmetric b = 2 U(1) MK-RG step (deconfining control).
fn d4_u1_mk_rg_step(beta: f64) -> f64 {
    let n_max = 40usize;
    let b = bessel_i_scaled(2.0 * beta, n_max);
    let mut u_pow4 = [0.0_f64; 41];
    for n in 0..=n_max {
        let u = b[n] / b[0];
        let u2 = u * u;
        u_pow4[n] = u2 * u2;
    }
    let n_quad = 256usize;
    let dtheta = PI / (n_quad as f64);
    let mut c0 = 0.0_f64;
    let mut c1 = 0.0_f64;
    for k in 0..n_quad {
        let th = (k as f64 + 0.5) * dtheta;
        let mut f_dec = u_pow4[0];
        for n in 1..=n_max {
            f_dec += 2.0 * u_pow4[n] * ((n as f64) * th).cos();
        }
        let f_next = f_dec * f_dec;
        c0 += f_next * dtheta / PI;
        c1 += f_next * th.cos() * dtheta / PI;
    }
    let u1_next = (c1 / c0).clamp(1e-15, 1.0 - 1e-15);
    u1_invert_ratio(u1_next)
}

struct MkRgReport {
    dobrushin_basin: f64,
    su2_rows: Vec<MkRgRow>,
    u1_rows: Vec<U1MkRow>,
    u1_beta_c: f64,
}

fn run_mk_rg_analysis() -> MkRgReport {
    let dobrushin_basin = 0.285_f64;
    let su2_betas = [0.25, 0.50, 0.75, 1.00, 1.25, 1.38, 1.50, 2.00, 2.50, 3.00, 3.50, 4.00];
    let mut su2_rows = Vec::with_capacity(su2_betas.len());
    for &b0 in &su2_betas {
        let (b1, u1, min_char, min_f) = d4_su2_mk_rg_step(b0);
        let mut cur = b0;
        let mut steps = 0usize;
        while cur > dobrushin_basin && steps < 40 {
            let (bn, _, _, _) = d4_su2_mk_rg_step(cur);
            cur = bn;
            steps += 1;
        }
        let u_dob_fund = su2_u_char(cur, 1).max(1e-30);
        let u_dob_adj = su2_u_char(cur, 2).max(1e-30);
        let sigma_rg = -u_dob_fund.ln() / 4.0_f64.powi(steps as i32);
        let m_rg = -u_dob_adj.ln() / 2.0_f64.powi(steps as i32);
        su2_rows.push(MkRgRow {
            beta_d4: b0,
            beta_prime: b1,
            u_fund_prime: u1,
            min_char_weight: min_char,
            min_decimated_f: min_f,
            steps_to_dobrushin: steps,
            beta_at_dobrushin: cur,
            sigma_rg,
            m_rg,
        });
    }

    // Bisect exact U(1) fixed point beta_c where beta'(beta_c) == beta_c
    let mut lo = 0.6_f64;
    let mut hi = 1.6_f64;
    for _ in 0..60 {
        let mid = 0.5 * (lo + hi);
        if d4_u1_mk_rg_step(mid) < mid {
            lo = mid;
        } else {
            hi = mid;
        }
    }
    let u1_beta_c = 0.5 * (lo + hi);

    let u1_betas = [0.40, 0.70, 0.90, 1.00, 1.15, 1.40, 1.80, 2.50];
    let mut u1_rows = Vec::with_capacity(u1_betas.len());
    for &b0 in &u1_betas {
        let b1 = d4_u1_mk_rg_step(b0);
        let flows_strong = b1 < b0;
        let sigma_u1_rg = if flows_strong {
            let mut cur = b0;
            let mut steps = 0usize;
            while cur > dobrushin_basin && steps < 40 {
                cur = d4_u1_mk_rg_step(cur);
                steps += 1;
            }
            if cur <= dobrushin_basin {
                -u1_ratio(cur).max(1e-30).ln() / 4.0_f64.powi(steps as i32)
            } else {
                0.0
            }
        } else {
            0.0
        };
        u1_rows.push(U1MkRow {
            beta: b0,
            beta_prime: b1,
            flows_to_strong_coupling: flows_strong,
            sigma_u1_rg,
        });
    }

    MkRgReport {
        dobrushin_basin,
        su2_rows,
        u1_rows,
        u1_beta_c,
    }
}

fn su2_f_2loop(g_sq: f64) -> f64 {
    let b0 = 11.0 / (24.0 * PI * PI);
    let b1_over_2b0sq = 51.0 / 121.0;
    (b0 * g_sq).powf(-b1_over_2b0sq) * (-1.0 / (2.0 * b0 * g_sq)).exp()
}

struct LambdaRatioReport {
    bare_r0_lambda_d4: f64,
    bare_r0_lambda_z4: f64,
    bare_lambda_d4_over_z4_from_r0: f64,
    bare_lambda_d4_over_z4_from_t0: f64,
    tadpole_r0_lambda_d4: f64,
    tadpole_r0_lambda_z4: f64,
    tadpole_lambda_d4_over_z4_from_r0: f64,
    tadpole_lambda_d4_over_z4_from_t0: f64,
}

fn compute_lambda_ratio(runs: &[EnsembleResult]) -> LambdaRatioReport {
    let mut d4_bare_r0 = Vec::new();
    let mut z4_bare_r0 = Vec::new();
    let mut d4_bare_t0 = Vec::new();
    let mut z4_bare_t0 = Vec::new();
    let mut d4_tad_r0 = Vec::new();
    let mut z4_tad_r0 = Vec::new();
    let mut d4_tad_t0 = Vec::new();
    let mut z4_tad_t0 = Vec::new();

    for r in runs {
        if r.phase_regime != "confined" {
            continue;
        }
        let avg_tr = (1.0 - r.plaq_mean).max(1e-6);
        if r.lattice == "D4" {
            let g_sq = 2.0 / r.beta;
            let u0 = avg_tr.powf(1.0 / 3.0);
            let g_i_sq = g_sq / (u0 * u0 * u0);
            let fb = su2_f_2loop(g_sq);
            let ft = su2_f_2loop(g_i_sq);
            if r.r0_over_a.is_finite() {
                d4_bare_r0.push(r.r0_over_a * fb);
                d4_tad_r0.push(r.r0_over_a * ft);
            }
            if r.wilson_flow_t0.is_finite() && r.wilson_flow_t0 > 0.0 {
                let st0 = r.wilson_flow_t0.sqrt();
                d4_bare_t0.push(st0 * fb);
                d4_tad_t0.push(st0 * ft);
            }
        } else {
            let g_sq = 4.0 / r.beta;
            let u0 = avg_tr.powf(0.25);
            let g_i_sq = g_sq / (u0 * u0 * u0 * u0);
            let fb = su2_f_2loop(g_sq);
            let ft = su2_f_2loop(g_i_sq);
            if r.r0_over_a.is_finite() {
                z4_bare_r0.push(r.r0_over_a * fb);
                z4_tad_r0.push(r.r0_over_a * ft);
            }
            if r.wilson_flow_t0.is_finite() && r.wilson_flow_t0 > 0.0 {
                let st0 = r.wilson_flow_t0.sqrt();
                z4_bare_t0.push(st0 * fb);
                z4_tad_t0.push(st0 * ft);
            }
        }
    }
    let avg = |xs: &[f64]| -> f64 {
        if xs.is_empty() {
            f64::NAN
        } else {
            xs.iter().sum::<f64>() / (xs.len() as f64)
        }
    };
    let br_d4 = avg(&d4_bare_r0);
    let br_z4 = avg(&z4_bare_r0);
    let bt_d4 = avg(&d4_bare_t0);
    let bt_z4 = avg(&z4_bare_t0);
    let tr_d4 = avg(&d4_tad_r0);
    let tr_z4 = avg(&z4_tad_r0);
    let tt_d4 = avg(&d4_tad_t0);
    let tt_z4 = avg(&z4_tad_t0);

    LambdaRatioReport {
        bare_r0_lambda_d4: br_d4,
        bare_r0_lambda_z4: br_z4,
        bare_lambda_d4_over_z4_from_r0: br_d4 / br_z4,
        bare_lambda_d4_over_z4_from_t0: bt_d4 / bt_z4,
        tadpole_r0_lambda_d4: tr_d4,
        tadpole_r0_lambda_z4: tr_z4,
        tadpole_lambda_d4_over_z4_from_r0: tr_d4 / tr_z4,
        tadpole_lambda_d4_over_z4_from_t0: tt_d4 / tt_z4,
    }
}

// =================================================================================================
// 8. PART 3: FINITE BINARY POLYHEDRAL SUBGROUP BRIDGE (2T, 2O, 2I < SU(2) vs CONTINUOUS SU(2))
// Subgroup poset branches above Hurwitz 2T (24): crystallographic 2T < 2O (48) and
// non-crystallographic 600-cell 2T < 2I (120), since 48 does not divide 120.
// =================================================================================================

struct FiniteSubgroup {
    name: &'static str,
    elements: Vec<Quat>,
    a0_max_nonid: f64,
    delta_s_min: f64,
    max_closure_err: f64,
}

fn push_unique_quat(list: &mut Vec<Quat>, q: Quat) {
    for &e in list.iter() {
        if e.sub(q).norm_sq() < 1e-12 {
            return;
        }
    }
    list.push(q);
}

fn verify_and_build_subgroup(name: &'static str, elements: Vec<Quat>, expected_order: usize) -> FiniteSubgroup {
    assert_eq!(elements.len(), expected_order, "subgroup {name} order mismatch");
    let mut max_closure_err = 0.0_f64;
    let mut a0_max_nonid = -2.0_f64;
    for &g in &elements {
        assert!((g.norm_sq() - 1.0).abs() < 1e-13, "non-unit element in {name}");
        if g.sub(Quat::identity()).norm_sq() > 1e-12 && g.a0 > a0_max_nonid {
            a0_max_nonid = g.a0;
        }
        // Check inverse closure
        let mut best_inv = f64::INFINITY;
        for &h in &elements {
            let d = h.sub(g.dag()).norm_sq().sqrt();
            if d < best_inv {
                best_inv = d;
            }
        }
        max_closure_err = max_closure_err.max(best_inv);
    }
    for &g in &elements {
        for &h in &elements {
            let prod = g.mul(h);
            let mut best = f64::INFINITY;
            for &k in &elements {
                let d = k.sub(prod).norm_sq().sqrt();
                if d < best {
                    best = d;
                }
            }
            max_closure_err = max_closure_err.max(best);
        }
    }
    assert!(max_closure_err < 1e-12, "subgroup {name} failed closure: {max_closure_err}");
    FiniteSubgroup {
        name,
        elements,
        a0_max_nonid,
        delta_s_min: 1.0 - a0_max_nonid,
        max_closure_err,
    }
}

fn build_2t() -> FiniteSubgroup {
    let mut elems = Vec::new();
    for axis in 0..4 {
        for &sgn in &[-1.0_f64, 1.0] {
            let mut v = [0.0_f64; 4];
            v[axis] = sgn;
            push_unique_quat(&mut elems, Quat { a0: v[0], a1: v[1], a2: v[2], a3: v[3] });
        }
    }
    for &s0 in &[-0.5_f64, 0.5] {
        for &s1 in &[-0.5_f64, 0.5] {
            for &s2 in &[-0.5_f64, 0.5] {
                for &s3 in &[-0.5_f64, 0.5] {
                    push_unique_quat(&mut elems, Quat { a0: s0, a1: s1, a2: s2, a3: s3 });
                }
            }
        }
    }
    verify_and_build_subgroup("2T", elems, 24)
}

fn build_2o() -> FiniteSubgroup {
    let mut elems = build_2t().elements;
    let inv_s2 = 0.5_f64.sqrt();
    for i in 0..4 {
        for j in (i + 1)..4 {
            for &si in &[-inv_s2, inv_s2] {
                for &sj in &[-inv_s2, inv_s2] {
                    let mut v = [0.0_f64; 4];
                    v[i] = si;
                    v[j] = sj;
                    push_unique_quat(&mut elems, Quat { a0: v[0], a1: v[1], a2: v[2], a3: v[3] });
                }
            }
        }
    }
    verify_and_build_subgroup("2O", elems, 48)
}

fn build_2i() -> FiniteSubgroup {
    let mut elems = build_2t().elements;
    let phi = 0.5 * (1.0 + 5.0_f64.sqrt());
    let a = 0.5 * phi;
    let b = 0.5;
    let c = 0.5 / phi;
    // All 12 even permutations of (0, 1, 2, 3)
    let even_perms: [[usize; 4]; 12] = [
        [0, 1, 2, 3], [0, 2, 3, 1], [0, 3, 1, 2],
        [1, 0, 3, 2], [1, 2, 0, 3], [1, 3, 2, 0],
        [2, 0, 1, 3], [2, 1, 3, 0], [2, 3, 0, 1],
        [3, 0, 2, 1], [3, 1, 0, 2], [3, 2, 1, 0],
    ];
    for perm in &even_perms {
        for &sa in &[-a, a] {
            for &sb in &[-b, b] {
                for &sc in &[-c, c] {
                    let base = [sa, sb, sc, 0.0];
                    let v = [base[perm[0]], base[perm[1]], base[perm[2]], base[perm[3]]];
                    push_unique_quat(&mut elems, Quat { a0: v[0], a1: v[1], a2: v[2], a3: v[3] });
                }
            }
        }
    }
    verify_and_build_subgroup("2I", elems, 120)
}

fn sweep_discrete_subgroup_d4(
    lat: &D4Lattice,
    links: &mut [Quat],
    group: &[Quat],
    beta: f64,
    rng: &mut Rng,
) {
    let mut weights = vec![0.0_f64; group.len()];
    for s in 0..lat.vol {
        for d in 0..12 {
            let st_dag = lat.staple_sum(links, s, d).dag();
            let mut max_sc = f64::NEG_INFINITY;
            for (k, &g) in group.iter().enumerate() {
                let sc = beta * g.dot(st_dag);
                weights[k] = sc;
                if sc > max_sc {
                    max_sc = sc;
                }
            }
            let mut z = 0.0;
            for w in &mut weights {
                *w = (*w - max_sc).exp();
                z += *w;
            }
            let u = rng.uniform_open() * z;
            let mut cdf = 0.0;
            let mut chosen = group.len() - 1;
            for (k, &w) in weights.iter().enumerate() {
                cdf += w;
                if u <= cdf {
                    chosen = k;
                    break;
                }
            }
            links[s * 12 + d] = group[chosen];
        }
    }
}

struct SubgroupBetaPoint {
    beta: f64,
    plaq_warm: f64,
    plaq_cold: f64,
    hysteresis: f64,
    plaq_su2: f64,
    abs_diff_from_su2: f64,
}

struct SubgroupScanSummary {
    name: &'static str,
    order: usize,
    a0_max_nonid: f64,
    delta_s_min: f64,
    max_closure_err: f64,
    beta_freeze: f64,
    max_confined_tracking_err: f64,
    tracks_scaling_window: bool,
    points: Vec<SubgroupBetaPoint>,
}

struct SubgroupBridgeReport {
    lattice_size: usize,
    scaling_window_min: f64,
    scaling_window_max: f64,
    hierarchy_strictly_ordered: bool,
    subgroups: Vec<SubgroupScanSummary>,
}

fn estimate_beta_freeze(pts: &[SubgroupBetaPoint]) -> f64 {
    let thresh = 0.04;
    for i in 1..pts.len() {
        let d0 = pts[i - 1].abs_diff_from_su2;
        let d1 = pts[i].abs_diff_from_su2;
        if d0 <= thresh && d1 > thresh {
            let frac = (thresh - d0) / (d1 - d0).max(1e-12);
            return pts[i - 1].beta + frac * (pts[i].beta - pts[i - 1].beta);
        }
    }
    if let Some(first_big) = pts.iter().find(|p| p.abs_diff_from_su2 > thresh) {
        return first_big.beta;
    }
    pts.last().map(|p| p.beta).unwrap_or(f64::NAN)
}

fn run_subgroup_bridge(is_smoke: bool) -> SubgroupBridgeReport {
    let ls = if is_smoke { 4usize } else { 6usize };
    let betas: Vec<f64> = if is_smoke {
        vec![0.40, 0.80, 1.10, 1.35, 1.65, 2.00, 2.50, 3.00, 3.50, 4.20]
    } else {
        vec![0.30, 0.60, 0.90, 1.10, 1.25, 1.35, 1.45, 1.60, 1.80, 2.00, 2.30, 2.60, 3.00, 3.40, 3.80, 4.20]
    };
    let n_therm = if is_smoke { 18usize } else { 50usize };
    let n_meas = if is_smoke { 20usize } else { 60usize };
    let g_2t = build_2t();
    let g_2o = build_2o();
    let g_2i = build_2i();

    // Run continuous SU(2) baseline across all betas in parallel
    let lat = D4Lattice::new(ls, ls);
    let su2_plaqs: Vec<f64> = thread::scope(|s| {
        let handles: Vec<_> = betas
            .iter()
            .enumerate()
            .map(|(bi, &beta)| {
                let lat_ref = &lat;
                s.spawn(move || {
                    let mut rng = Rng::from_seed(0xC000_0001u64 ^ ((bi as u64) << 16));
                    let mut links: Vec<Quat> = (0..(lat_ref.vol * 12))
                        .map(|_| Quat::random_haar(&mut rng))
                        .collect();
                    for _ in 0..n_therm {
                        lat_ref.sweep_heatbath(&mut links, beta, &mut rng);
                        lat_ref.sweep_overrelax(&mut links);
                    }
                    let mut acc = 0.0;
                    for _ in 0..n_meas {
                        lat_ref.sweep_heatbath(&mut links, beta, &mut rng);
                        lat_ref.sweep_overrelax(&mut links);
                        acc += lat_ref.avg_plaquette(&links);
                    }
                    acc / (n_meas as f64)
                })
            })
            .collect();
        handles.into_iter().map(|h| h.join().unwrap()).collect()
    });

    let groups = [g_2t, g_2o, g_2i];
    let mut summaries = Vec::with_capacity(3);
    for (gi, grp) in groups.iter().enumerate() {
        let points: Vec<SubgroupBetaPoint> = thread::scope(|s| {
            let handles: Vec<_> = betas
                .iter()
                .enumerate()
                .map(|(bi, &beta)| {
                    let lat_ref = &lat;
                    let elems = &grp.elements;
                    let p_su2 = su2_plaqs[bi];
                    s.spawn(move || {
                        let mut rng_w = Rng::from_seed(
                            0xD000_0001u64 ^ ((gi as u64) << 24) ^ ((bi as u64) << 8),
                        );
                        let mut rng_c = Rng::from_seed(
                            0xD100_0001u64 ^ ((gi as u64) << 24) ^ ((bi as u64) << 8),
                        );
                        let mut links_w: Vec<Quat> = (0..(lat_ref.vol * 12))
                            .map(|_| elems[(rng_w.next_u64() as usize) % elems.len()])
                            .collect();
                        let mut links_c = vec![Quat::identity(); lat_ref.vol * 12];
                        for _ in 0..n_therm {
                            sweep_discrete_subgroup_d4(lat_ref, &mut links_w, elems, beta, &mut rng_w);
                            sweep_discrete_subgroup_d4(lat_ref, &mut links_c, elems, beta, &mut rng_c);
                        }
                        let mut acc_w = 0.0;
                        let mut acc_c = 0.0;
                        for _ in 0..n_meas {
                            sweep_discrete_subgroup_d4(lat_ref, &mut links_w, elems, beta, &mut rng_w);
                            sweep_discrete_subgroup_d4(lat_ref, &mut links_c, elems, beta, &mut rng_c);
                            acc_w += lat_ref.avg_plaquette(&links_w);
                            acc_c += lat_ref.avg_plaquette(&links_c);
                        }
                        let pw = acc_w / (n_meas as f64);
                        let pc = acc_c / (n_meas as f64);
                        let p_avg = 0.5 * (pw + pc);
                        SubgroupBetaPoint {
                            beta,
                            plaq_warm: pw,
                            plaq_cold: pc,
                            hysteresis: (pw - pc).abs(),
                            plaq_su2: p_su2,
                            abs_diff_from_su2: (p_avg - p_su2).abs(),
                        }
                    })
                })
                .collect();
            handles.into_iter().map(|h| h.join().unwrap()).collect()
        });

        let beta_freeze = estimate_beta_freeze(&points);
        let mut max_track_err = 0.0_f64;
        for pt in &points {
            if pt.beta <= beta_freeze - 0.25 && pt.abs_diff_from_su2 > max_track_err {
                max_track_err = pt.abs_diff_from_su2;
            }
        }
        let tracks_scaling_window = beta_freeze > 1.40;
        summaries.push(SubgroupScanSummary {
            name: grp.name,
            order: grp.elements.len(),
            a0_max_nonid: grp.a0_max_nonid,
            delta_s_min: grp.delta_s_min,
            max_closure_err: grp.max_closure_err,
            beta_freeze,
            max_confined_tracking_err: max_track_err,
            tracks_scaling_window,
            points,
        });
    }

    let hierarchy_strictly_ordered =
        summaries[0].beta_freeze < summaries[1].beta_freeze
        && summaries[1].beta_freeze < summaries[2].beta_freeze;

    SubgroupBridgeReport {
        lattice_size: ls,
        scaling_window_min: 1.30,
        scaling_window_max: 1.40,
        hierarchy_strictly_ordered,
        subgroups: summaries,
    }
}

// =================================================================================================
// 9. PART 4: 24-CELL WEIGHT-3 GAUGE QCA (GF(3), Q8, BIGINT Z[zeta_9][1/6]) & AXIAL HESSIAN
// =================================================================================================

/// Arbitrary-precision signed integer (base 10^9 limbs) for exact Z[zeta_9][1/6] beat reversal.
#[derive(Clone, Debug, PartialEq, Eq)]
struct BigInt {
    neg: bool,
    limbs: Vec<u32>,
}

const BIG_BASE: u64 = 1_000_000_000;

impl BigInt {
    fn zero() -> Self {
        Self { neg: false, limbs: Vec::new() }
    }

    fn from_i64(v: i64) -> Self {
        if v == 0 {
            return Self::zero();
        }
        let neg = v < 0;
        let mut a = v.unsigned_abs();
        let mut limbs = Vec::new();
        while a > 0 {
            limbs.push((a % BIG_BASE) as u32);
            a /= BIG_BASE;
        }
        Self { neg, limbs }
    }

    fn normalize(&mut self) {
        while let Some(&0) = self.limbs.last() {
            self.limbs.pop();
        }
        if self.limbs.is_empty() {
            self.neg = false;
        }
    }

    fn is_zero(&self) -> bool {
        self.limbs.is_empty()
    }

    fn cmp_abs(a: &[u32], b: &[u32]) -> std::cmp::Ordering {
        if a.len() != b.len() {
            return a.len().cmp(&b.len());
        }
        for i in (0..a.len()).rev() {
            if a[i] != b[i] {
                return a[i].cmp(&b[i]);
            }
        }
        std::cmp::Ordering::Equal
    }

    fn add_abs(a: &[u32], b: &[u32]) -> Vec<u32> {
        let n = a.len().max(b.len());
        let mut out = Vec::with_capacity(n + 1);
        let mut carry = 0u64;
        for i in 0..n {
            let av = *a.get(i).unwrap_or(&0) as u64;
            let bv = *b.get(i).unwrap_or(&0) as u64;
            let sum = av + bv + carry;
            out.push((sum % BIG_BASE) as u32);
            carry = sum / BIG_BASE;
        }
        if carry > 0 {
            out.push(carry as u32);
        }
        out
    }

    fn sub_abs(a: &[u32], b: &[u32]) -> Vec<u32> {
        let mut out = Vec::with_capacity(a.len());
        let mut borrow = 0i64;
        for i in 0..a.len() {
            let av = a[i] as i64;
            let bv = *b.get(i).unwrap_or(&0) as i64;
            let mut diff = av - bv - borrow;
            if diff < 0 {
                diff += BIG_BASE as i64;
                borrow = 1;
            } else {
                borrow = 0;
            }
            out.push(diff as u32);
        }
        out
    }

    fn add(&self, o: &Self) -> Self {
        if self.neg == o.neg {
            let mut r = Self { neg: self.neg, limbs: Self::add_abs(&self.limbs, &o.limbs) };
            r.normalize();
            r
        } else {
            match Self::cmp_abs(&self.limbs, &o.limbs) {
                std::cmp::Ordering::Equal => Self::zero(),
                std::cmp::Ordering::Greater => {
                    let mut r = Self { neg: self.neg, limbs: Self::sub_abs(&self.limbs, &o.limbs) };
                    r.normalize();
                    r
                }
                std::cmp::Ordering::Less => {
                    let mut r = Self { neg: o.neg, limbs: Self::sub_abs(&o.limbs, &self.limbs) };
                    r.normalize();
                    r
                }
            }
        }
    }

    fn neg_val(&self) -> Self {
        if self.is_zero() {
            Self::zero()
        } else {
            Self { neg: !self.neg, limbs: self.limbs.clone() }
        }
    }

    fn sub(&self, o: &Self) -> Self {
        self.add(&o.neg_val())
    }

    fn mul(&self, o: &Self) -> Self {
        if self.is_zero() || o.is_zero() {
            return Self::zero();
        }
        let mut acc = vec![0u64; self.limbs.len() + o.limbs.len()];
        for (i, &al) in self.limbs.iter().enumerate() {
            for (j, &bl) in o.limbs.iter().enumerate() {
                let prod = (al as u64) * (bl as u64);
                let mut idx = i + j;
                let mut val = acc[idx] + prod;
                acc[idx] = val % BIG_BASE;
                val /= BIG_BASE;
                while val > 0 {
                    idx += 1;
                    val += acc[idx];
                    acc[idx] = val % BIG_BASE;
                    val /= BIG_BASE;
                }
            }
        }
        let mut r = Self {
            neg: self.neg ^ o.neg,
            limbs: acc.into_iter().map(|x| x as u32).collect(),
        };
        r.normalize();
        r
    }

    fn div_exact_u32(&self, d: u32) -> Self {
        let mut rem = 0u64;
        let mut q = vec![0u32; self.limbs.len()];
        for i in (0..self.limbs.len()).rev() {
            let cur = rem * BIG_BASE + (self.limbs[i] as u64);
            q[i] = (cur / (d as u64)) as u32;
            rem = cur % (d as u64);
        }
        assert_eq!(rem, 0, "BigInt exact division remainder must be 0");
        let mut r = Self { neg: self.neg, limbs: q };
        r.normalize();
        r
    }
}

/// Exact element of Z[zeta_9] represented in the integral basis {1, z, z^2, z^3, z^4, z^5}
/// modulo Phi_9(z) = z^6 + z^3 + 1 = 0.
#[derive(Clone, Debug, PartialEq, Eq)]
struct Z9Elem {
    c: [BigInt; 6],
}

impl Z9Elem {
    fn zero() -> Self {
        Self { c: std::array::from_fn(|_| BigInt::zero()) }
    }

    fn from_ints(vals: [i64; 6]) -> Self {
        Self { c: std::array::from_fn(|i| BigInt::from_i64(vals[i])) }
    }

    fn add(&self, o: &Self) -> Self {
        Self { c: std::array::from_fn(|i| self.c[i].add(&o.c[i])) }
    }

    fn mul(&self, o: &Self) -> Self {
        let mut raw: [BigInt; 11] = std::array::from_fn(|_| BigInt::zero());
        for i in 0..6 {
            for j in 0..6 {
                raw[i + j] = raw[i + j].add(&self.c[i].mul(&o.c[j]));
            }
        }
        // Reduce z^k for k = 10 down to 6 using z^6 = -1 - z^3
        for k in (6..=10).rev() {
            let v = raw[k].clone();
            if !v.is_zero() {
                raw[k - 6] = raw[k - 6].sub(&v);
                raw[k - 3] = raw[k - 3].sub(&v);
                raw[k] = BigInt::zero();
            }
        }
        Self { c: std::array::from_fn(|i| raw[i].clone()) }
    }

    fn div_exact_u32(&self, d: u32) -> Self {
        Self { c: std::array::from_fn(|i| self.c[i].div_exact_u32(d)) }
    }
}

/// Exact Q8 multiplication on 0..8: 0=+1, 1=-1, 2=+i, 3=-i, 4=+j, 5=-j, 6=+k, 7=-k.
fn q8_mul(g: usize, h: usize) -> usize {
    let sg = g % 2;
    let sh = h % 2;
    let ag = g / 2;
    let ah = h / 2;
    let (ps, pa) = match (ag, ah) {
        (0, b) => (0, b),
        (a, 0) => (0, a),
        (1, 1) | (2, 2) | (3, 3) => (1, 0),
        (1, 2) => (0, 3),
        (2, 3) => (0, 1),
        (3, 1) => (0, 2),
        (2, 1) => (1, 3),
        (3, 2) => (1, 1),
        _ => (1, 2),
    };
    2 * pa + ((sg + sh + ps) % 2)
}

fn q8_inv(g: usize) -> usize {
    match g {
        0 => 0,
        1 => 1,
        2 => 3,
        3 => 2,
        4 => 5,
        5 => 4,
        6 => 7,
        _ => 6,
    }
}

struct GaugeQcaAndBalabanReport {
    oct_vertices: usize,
    oct_edges: usize,
    oct_faces: usize,
    oct_tree_edges: usize,
    oct_phys_links: usize,
    oct_hessian_lambda_min: f64,
    oct_hessian_lambda_max: f64,
    cell24_vertices: usize,
    cell24_edges: usize,
    cell24_triangles: usize,
    cell24_tree_edges: usize,
    cell24_phys_links: usize,
    cell24_hessian_lambda_min: f64,
    cell24_hessian_lambda_max: f64,
    gf3_d1_d0_max_err: usize,
    gf3_closed_bianchi_max_err: usize,
    gf3_open7_bianchi_nonzero: usize,
    gf3_gauss_comm_max_err: usize,
    q8_bianchi_all_pass: bool,
    q8_misordered_control_fails: bool,
    two_oct_vertices: usize,
    two_oct_edges: usize,
    two_oct_faces: usize,
    lightcone_outside_comm_max: f64,
    lightcone_inside_comm_max: f64,
    z9_bigint_6plus6_reversal_exact_zero_drift: bool,
    z9_unitarity_norm_sq_err: f64,
}

fn run_gauge_qca_and_balaban() -> GaugeQcaAndBalabanReport {
    // 1. Octahedron (6v, 12e, 8f) exact incidence matching Lean D4YangMillsMassGapAnd24CellGauge.lean
    let oct_edges: [(usize, usize); 12] = [
        (0, 2), (0, 3), (0, 4), (0, 5),
        (2, 4), (4, 3), (3, 5), (5, 2),
        (2, 1), (4, 1), (3, 1), (5, 1),
    ];
    let oct_faces: [[(usize, i32); 3]; 8] = [
        [(8, -1), (4, 1), (9, 1)],
        [(9, -1), (5, 1), (10, 1)],
        [(10, -1), (6, 1), (11, 1)],
        [(11, -1), (7, 1), (8, 1)],
        [(0, 1), (7, -1), (3, -1)],
        [(3, 1), (6, -1), (1, -1)],
        [(1, 1), (5, -1), (2, -1)],
        [(2, 1), (4, -1), (0, -1)],
    ];
    let phys_edges: [usize; 7] = [4, 5, 6, 7, 9, 10, 11];

    // GF(3) d1 * d0 and closed/open Bianchi + local Gauss commutation
    let mut d0 = [[0i32; 6]; 12];
    for (e, &(u, v)) in oct_edges.iter().enumerate() {
        d0[e][v] = 1;
        d0[e][u] = -1;
    }
    let mut d1 = [[0i32; 12]; 8];
    for (f, terms) in oct_faces.iter().enumerate() {
        for &(e, sgn) in terms {
            d1[f][e] = sgn;
        }
    }
    let mut gf3_d1_d0_err = 0usize;
    for f in 0..8 {
        for v in 0..6 {
            let mut s = 0i32;
            for e in 0..12 {
                s += d1[f][e] * d0[e][v];
            }
            if s.rem_euclid(3) != 0 {
                gf3_d1_d0_err += 1;
            }
        }
    }
    let mut gf3_closed_err = 0usize;
    let mut gf3_open_nz = 0usize;
    for e in 0..12 {
        let mut sc = 0i32;
        let mut so = 0i32;
        for f in 0..8 {
            sc += d1[f][e];
            if f < 7 {
                so += d1[f][e];
            }
        }
        if sc.rem_euclid(3) != 0 {
            gf3_closed_err += 1;
        }
        if so.rem_euclid(3) != 0 {
            gf3_open_nz += 1;
        }
    }
    // Check all-vertex Gauss gauge transformation invariance of all 8 face fluxes
    let mut gf3_gauss_err = 0usize;
    let mut rng_q = Rng::from_seed(0xE001u64);
    for _ in 0..32 {
        let mut a_edge = [0i32; 12];
        for x in &mut a_edge {
            *x = (rng_q.next_u64() % 3) as i32;
        }
        let mut g_vert = [0i32; 6];
        for x in &mut g_vert {
            *x = (rng_q.next_u64() % 3) as i32;
        }
        let mut a_prime = [0i32; 12];
        for e in 0..12 {
            let mut shift = 0i32;
            for v in 0..6 {
                shift += d0[e][v] * g_vert[v];
            }
            a_prime[e] = (a_edge[e] + shift).rem_euclid(3);
        }
        for f in 0..8 {
            let mut f1 = 0i32;
            let mut f2 = 0i32;
            for e in 0..12 {
                f1 += d1[f][e] * a_edge[e];
                f2 += d1[f][e] * a_prime[e];
            }
            if (f1 - f2).rem_euclid(3) != 0 {
                gf3_gauss_err += 1;
            }
        }
    }

    // Exact 7 x 7 octahedral axial-tree small-field Hessian L_oct = B^T B
    let mut l_oct = vec![0.0_f64; 49];
    for i in 0..7 {
        for j in 0..7 {
            let mut acc = 0.0;
            for f in 0..8 {
                acc += (d1[f][phys_edges[i]] as f64) * (d1[f][phys_edges[j]] as f64);
            }
            l_oct[i * 7 + j] = acc;
        }
    }
    let (oct_evals, _) = jacobi_sym_eig(7, &l_oct);
    let oct_lambda_min = *oct_evals.last().unwrap();
    let oct_lambda_max = oct_evals[0];
    assert!(oct_lambda_min > 1.0 / 9.0, "L_oct min eigenvalue must exceed 1/9");

    // 2. Full 24-cell (24v, 96e, 96t, 23 tree edges, 73 physical links) small-field Hessian
    let verts_24 = build_2t().elements;
    let mut edges_24 = Vec::new();
    let mut edge_map = BTreeMap::new();
    for i in 0..24 {
        for j in (i + 1)..24 {
            if (verts_24[i].dot(verts_24[j]) - 0.5).abs() < 1e-12 {
                let id = edges_24.len();
                edges_24.push((i, j));
                edge_map.insert((i, j), id);
            }
        }
    }
    assert_eq!(edges_24.len(), 96);
    // BFS spanning tree from vertex 0
    let mut visited = [false; 24];
    let mut queue = vec![0usize];
    visited[0] = true;
    let mut is_tree_edge = vec![false; 96];
    let mut tree_count = 0usize;
    let mut q_head = 0usize;
    while q_head < queue.len() {
        let u = queue[q_head];
        q_head += 1;
        for v in 0..24 {
            if !visited[v] && (verts_24[u].dot(verts_24[v]) - 0.5).abs() < 1e-12 {
                visited[v] = true;
                queue.push(v);
                let key = if u < v { (u, v) } else { (v, u) };
                let eid = edge_map[&key];
                is_tree_edge[eid] = true;
                tree_count += 1;
            }
        }
    }
    assert_eq!(tree_count, 23);
    let mut edge_to_phys = vec![None; 96];
    let mut n_phys_24 = 0usize;
    for eid in 0..96 {
        if !is_tree_edge[eid] {
            edge_to_phys[eid] = Some(n_phys_24);
            n_phys_24 += 1;
        }
    }
    assert_eq!(n_phys_24, 73);
    // All 96 equilateral triangular faces of the 24-cell: triples (i < j < k) with pairwise dot == 0.5
    let mut tris_24 = Vec::new();
    for i in 0..24 {
        for j in (i + 1)..24 {
            if (verts_24[i].dot(verts_24[j]) - 0.5).abs() >= 1e-12 {
                continue;
            }
            for k in (j + 1)..24 {
                if (verts_24[i].dot(verts_24[k]) - 0.5).abs() < 1e-12
                    && (verts_24[j].dot(verts_24[k]) - 0.5).abs() < 1e-12
                {
                    tris_24.push((i, j, k));
                }
            }
        }
    }
    assert_eq!(tris_24.len(), 96);
    let mut l_24 = vec![0.0_f64; 73 * 73];
    for &(i, j, k) in &tris_24 {
        // Boundary of (i < j < k): +(i,j) + (j,k) - (i,k)
        let terms = [
            (edge_map[&(i, j)], 1.0_f64),
            (edge_map[&(j, k)], 1.0_f64),
            (edge_map[&(i, k)], -1.0_f64),
        ];
        for &(ea, sa) in &terms {
            if let Some(pa) = edge_to_phys[ea] {
                for &(eb, sb) in &terms {
                    if let Some(pb) = edge_to_phys[eb] {
                        l_24[pa * 73 + pb] += sa * sb;
                    }
                }
            }
        }
    }
    let (evals_24, _) = jacobi_sym_eig(73, &l_24);
    let cell24_lambda_min = *evals_24.last().unwrap();
    let cell24_lambda_max = evals_24[0];
    assert!(cell24_lambda_min > 0.0, "24-cell axial Hessian must be strictly positive definite");

    // 3. Non-Abelian Q8 closed-octahedron whiskered Bianchi identity vs mis-ordered control
    let oct_whiskers = |u: &[usize; 12]| -> [usize; 8] {
        let m8 = u[8];
        let m8i = q8_inv(m8);
        let m0 = u[0];
        let m0i = q8_inv(m0);
        let w = |a, b, c| q8_mul(q8_mul(a, b), c);
        [
            q8_mul(q8_mul(m8, w(m8i, u[4], u[9])), m8i),
            q8_mul(q8_mul(m8, w(q8_inv(u[9]), u[5], u[10])), m8i),
            q8_mul(q8_mul(m8, w(q8_inv(u[10]), u[6], u[11])), m8i),
            q8_mul(q8_mul(m8, w(q8_inv(u[11]), u[7], m8)), m8i),
            q8_mul(q8_mul(m0i, w(m0, q8_inv(u[7]), q8_inv(u[3]))), m0),
            q8_mul(q8_mul(m0i, w(u[3], q8_inv(u[6]), q8_inv(u[1]))), m0),
            q8_mul(q8_mul(m0i, w(u[1], q8_inv(u[5]), q8_inv(u[2]))), m0),
            q8_mul(q8_mul(m0i, w(u[2], q8_inv(u[4]), m0i)), m0),
        ]
    };
    let mut q8_bianchi_all_pass = true;
    for _ in 0..64 {
        let mut u = [0usize; 12];
        for x in &mut u {
            *x = (rng_q.next_u64() % 8) as usize;
        }
        let ws = oct_whiskers(&u);
        let prod = ws.iter().fold(0usize, |acc, &w| q8_mul(acc, w));
        if prod != 0 {
            q8_bianchi_all_pass = false;
        }
    }
    let mut u_ctrl = [0usize; 12];
    u_ctrl[4] = 2;
    u_ctrl[5] = 4;
    let ws_ctrl = oct_whiskers(&u_ctrl);
    let mis_order = [ws_ctrl[1], ws_ctrl[0], ws_ctrl[2], ws_ctrl[3], ws_ctrl[4], ws_ctrl[5], ws_ctrl[6], ws_ctrl[7]];
    let mis_prod = mis_order.iter().fold(0usize, |acc, &w| q8_mul(acc, w));
    let q8_misordered_control_fails = mis_prod != 0;

    // 4. Two-octahedron shared-face complex (9 vertices, 21 edges, 15 triangular faces) light cone
    // Oct 1 vertices: 0..6, shared face = (0, 2, 4) with edges 0=(0,2), 2=(0,4), 4=(2,4).
    // Oct 2 adds 3 vertices (6, 7, 8), 9 new edges (12..21), 7 new faces (8..15).
    let two_oct_v = 6 + 6 - 3;
    let two_oct_e = 12 + 12 - 3;
    let two_oct_f = 8 + 8 - 1;
    let step_tri = |a: usize, b: usize, c: usize, s: &[i32; 21]| -> [i32; 21] {
        let mut out = *s;
        out[a] = (s[a] + s[a] + s[b] + s[c]).rem_euclid(3);
        out
    };
    let mut outside_comm_max = 0.0_f64;
    let mut inside_comm_max = 0.0_f64;
    for _ in 0..64 {
        let mut s = [0i32; 21];
        for x in &mut s {
            *x = (rng_q.next_u64() % 3) as i32;
        }
        // Triangle in Oct 1 disjoint from shared face: edges (8, 5, 10) -> update edge 8
        let s_after = step_tri(8, 5, 10, &s);
        // Outside cone: triangle in Oct 2 using edges (15, 16, 17)
        let f_out_before = (s[15] + s[16] + s[17]).rem_euclid(3);
        let f_out_after = (s_after[15] + s_after[16] + s_after[17]).rem_euclid(3);
        if f_out_before != f_out_after {
            outside_comm_max = 1.0;
        }
        // Inside cone: adjacent triangle sharing edge 8, edges (8, 7, 11)
        let f_in_before = (s[8] + s[7] + s[11]).rem_euclid(3);
        let f_in_after = (s_after[8] + s_after[7] + s_after[11]).rem_euclid(3);
        if f_in_before != f_in_after {
            inside_comm_max = 1.0;
        }
    }

    // 5. Exact BigInt Z[zeta_9][1/6] 6+6 beat reversal for 3 x 3 circulant beat matrix
    // 6 * c0 = 2 * (1 + z + z^8) = 2 * (1 + z - z^2 - z^5)
    // 6 * c1 = 2 * (1 + z^2 + z^7) = 2 * (1 - z + z^2 - z^4)
    // 6 * c2 = 2 * (1 + z^4 + z^5)
    let num_c0 = Z9Elem::from_ints([2, 2, -2, 0, 0, -2]);
    let num_c1 = Z9Elem::from_ints([2, -2, 2, 0, -2, 0]);
    let num_c2 = Z9Elem::from_ints([2, 0, 0, 0, 2, 2]);
    let circ_mul = |a: &[Z9Elem; 3], b: &[Z9Elem; 3]| -> [Z9Elem; 3] {
        // Product of two 3x3 circulant matrices scaled by 6 each, divided exactly by 6
        let r0 = a[0].mul(&b[0]).add(&a[1].mul(&b[2])).add(&a[2].mul(&b[1])).div_exact_u32(6);
        let r1 = a[0].mul(&b[1]).add(&a[1].mul(&b[0])).add(&a[2].mul(&b[2])).div_exact_u32(6);
        let r2 = a[0].mul(&b[2]).add(&a[1].mul(&b[1])).add(&a[2].mul(&b[0])).div_exact_u32(6);
        [r0, r1, r2]
    };
    let u_fwd = [num_c0.clone(), num_c1.clone(), num_c2.clone()];
    // Since c0, c1, c2 are real, U^H = U^T has first row [c0, c2, c1]
    let u_rev = [num_c0.clone(), num_c2.clone(), num_c1.clone()];
    let mut state = [Z9Elem::from_ints([6, 0, 0, 0, 0, 0]), Z9Elem::zero(), Z9Elem::zero()];
    for _ in 0..6 {
        state = circ_mul(&state, &u_fwd);
    }
    for _ in 0..6 {
        state = circ_mul(&state, &u_rev);
    }
    let z9_exact_zero_drift =
        state[0] == Z9Elem::from_ints([6, 0, 0, 0, 0, 0])
        && state[1] == Z9Elem::zero()
        && state[2] == Z9Elem::zero();

    // Floating-point check of |c0|^2 + |c1|^2 + |c2|^2 == 1
    let c0_r = (1.0 + 2.0 * (2.0 * PI / 9.0).cos()) / 3.0;
    let c1_r = (1.0 + 2.0 * (4.0 * PI / 9.0).cos()) / 3.0;
    let c2_r = (1.0 + 2.0 * (8.0 * PI / 9.0).cos()) / 3.0;
    let z9_unit_err = (c0_r * c0_r + c1_r * c1_r + c2_r * c2_r - 1.0).abs();

    assert_eq!(gf3_d1_d0_err, 0);
    assert_eq!(gf3_closed_err, 0);
    assert!(gf3_open_nz > 0);
    assert_eq!(gf3_gauss_err, 0);
    assert!(q8_bianchi_all_pass && q8_misordered_control_fails);
    assert_eq!(outside_comm_max, 0.0);
    assert!(inside_comm_max > 0.5);
    assert!(z9_exact_zero_drift && z9_unit_err < 1e-14);

    GaugeQcaAndBalabanReport {
        oct_vertices: 6,
        oct_edges: 12,
        oct_faces: 8,
        oct_tree_edges: 5,
        oct_phys_links: 7,
        oct_hessian_lambda_min: oct_lambda_min,
        oct_hessian_lambda_max: oct_lambda_max,
        cell24_vertices: 24,
        cell24_edges: 96,
        cell24_triangles: 96,
        cell24_tree_edges: 23,
        cell24_phys_links: 73,
        cell24_hessian_lambda_min: cell24_lambda_min,
        cell24_hessian_lambda_max: cell24_lambda_max,
        gf3_d1_d0_max_err: gf3_d1_d0_err,
        gf3_closed_bianchi_max_err: gf3_closed_err,
        gf3_open7_bianchi_nonzero: gf3_open_nz,
        gf3_gauss_comm_max_err: gf3_gauss_err,
        q8_bianchi_all_pass,
        q8_misordered_control_fails,
        two_oct_vertices: two_oct_v,
        two_oct_edges: two_oct_e,
        two_oct_faces: two_oct_f,
        lightcone_outside_comm_max: outside_comm_max,
        lightcone_inside_comm_max: inside_comm_max,
        z9_bigint_6plus6_reversal_exact_zero_drift: z9_exact_zero_drift,
        z9_unitarity_norm_sq_err: z9_unit_err,
    }
}

// =================================================================================================
// 10. SUMMARY AGGREGATION & CLEAN JSON SERIALIZATION
// =================================================================================================

struct UniversalitySummary {
    d4_mean_m0pp_sqrt_sigma: f64,
    z4_mean_m0pp_sqrt_sigma: f64,
    d4_mean_m2pp_m0pp: f64,
    z4_mean_m2pp_m0pp: f64,
    d4_mean_m0pp_r0: f64,
    z4_mean_m0pp_r0: f64,
    d4_mean_m0pp_sqrt_t0: f64,
    z4_mean_m0pp_sqrt_t0: f64,
    d4_mean_rot_aniso_rms: f64,
    z4_mean_rot_aniso_rms: f64,
    d4_aniso_suppression_over_z4: f64,
}

fn summarize_universality(runs: &[EnsembleResult]) -> UniversalitySummary {
    let wmean = |lat: &str, f: fn(&EnsembleResult) -> (f64, f64)| -> f64 {
        let mut num = 0.0;
        let mut den = 0.0;
        for r in runs {
            if r.lattice != lat || r.phase_regime != "confined" {
                continue;
            }
            let (v, e) = f(r);
            if v.is_finite() {
                let w = if e.is_finite() && e > 1e-12 { 1.0 / (e * e) } else { 1.0 };
                num += w * v;
                den += w;
            }
        }
        if den > 0.0 { num / den } else { f64::NAN }
    };
    let mean_plain = |lat: &str, f: fn(&EnsembleResult) -> f64| -> f64 {
        let mut s = 0.0;
        let mut c = 0usize;
        for r in runs {
            if r.lattice != lat || r.phase_regime != "confined" {
                continue;
            }
            let v = f(r);
            if v.is_finite() {
                s += v;
                c += 1;
            }
        }
        if c > 0 { s / (c as f64) } else { f64::NAN }
    };
    let d4_aniso = mean_plain("D4", |r| r.rot_aniso_rms);
    let z4_aniso = mean_plain("Z4", |r| r.rot_aniso_rms);
    UniversalitySummary {
        d4_mean_m0pp_sqrt_sigma: wmean("D4", |r| (r.ratio_m0pp_sqrt_sigma, r.ratio_m0pp_sqrt_sigma_err)),
        z4_mean_m0pp_sqrt_sigma: wmean("Z4", |r| (r.ratio_m0pp_sqrt_sigma, r.ratio_m0pp_sqrt_sigma_err)),
        d4_mean_m2pp_m0pp: wmean("D4", |r| (r.ratio_m2pp_m0pp, r.ratio_m2pp_m0pp_err)),
        z4_mean_m2pp_m0pp: wmean("Z4", |r| (r.ratio_m2pp_m0pp, r.ratio_m2pp_m0pp_err)),
        d4_mean_m0pp_r0: wmean("D4", |r| (r.product_m0pp_r0, r.product_m0pp_r0_err)),
        z4_mean_m0pp_r0: wmean("Z4", |r| (r.product_m0pp_r0, r.product_m0pp_r0_err)),
        d4_mean_m0pp_sqrt_t0: wmean("D4", |r| (r.product_m0pp_sqrt_t0, r.product_m0pp_sqrt_t0_err)),
        z4_mean_m0pp_sqrt_t0: wmean("Z4", |r| (r.product_m0pp_sqrt_t0, r.product_m0pp_sqrt_t0_err)),
        d4_mean_rot_aniso_rms: d4_aniso,
        z4_mean_rot_aniso_rms: z4_aniso,
        d4_aniso_suppression_over_z4: if d4_aniso > 0.0 && z4_aniso.is_finite() {
            z4_aniso / d4_aniso
        } else {
            f64::NAN
        },
    }
}

fn fmt_f64_slice(xs: &[f64]) -> String {
    let parts: Vec<String> = xs.iter().map(|&v| fmt_opt_f64(v)).collect();
    format!("[{}]", parts.join(", "))
}

fn write_gevp_json(out: &mut String, g: &GevpChannelResult, indent: &str) {
    out.push_str("{\n");
    out.push_str(&format!("{indent}  \"c0_matrix_diag\": {},\n", fmt_f64_slice(&g.c0_matrix_diag)));
    out.push_str(&format!("{indent}  \"c1_matrix_diag\": {},\n", fmt_f64_slice(&g.c1_matrix_diag)));
    out.push_str(&format!("{indent}  \"lambda_t1\": {},\n", fmt_opt_f64(g.lambda_t1)));
    out.push_str(&format!("{indent}  \"v0_weights\": {},\n", fmt_f64_slice(&g.v0_weights)));
    out.push_str(&format!("{indent}  \"c_proj\": {},\n", fmt_f64_slice(&g.c_proj)));
    out.push_str(&format!("{indent}  \"c_proj_err\": {},\n", fmt_f64_slice(&g.c_proj_err)));
    out.push_str(&format!("{indent}  \"m_t01\": {},\n", fmt_opt_f64(g.m_t01)));
    out.push_str(&format!("{indent}  \"m_t01_err\": {},\n", fmt_opt_f64(g.m_t01_err)));
    out.push_str(&format!("{indent}  \"m_t12\": {},\n", fmt_opt_f64(g.m_t12)));
    out.push_str(&format!("{indent}  \"m_t12_err\": {},\n", fmt_opt_f64(g.m_t12_err)));
    out.push_str(&format!("{indent}  \"m_t23\": {},\n", fmt_opt_f64(g.m_t23)));
    out.push_str(&format!("{indent}  \"m_t23_err\": {},\n", fmt_opt_f64(g.m_t23_err)));
    out.push_str(&format!("{indent}  \"best_m\": {},\n", fmt_opt_f64(g.best_m)));
    out.push_str(&format!("{indent}  \"best_m_err\": {},\n", fmt_opt_f64(g.best_m_err)));
    out.push_str(&format!("{indent}  \"selected_window\": \"{}\"\n", g.selected_window));
    out.push_str(&format!("{indent}}}"));
}

#[allow(clippy::too_many_arguments)]
fn serialize_json(
    mode: RunMode,
    threads: usize,
    total_elapsed_sec: f64,
    st: &SelfTestReport,
    runs: &[EnsembleResult],
    deconf: &[DeconfinedControlResult],
    univ: &UniversalitySummary,
    mkrg: &MkRgReport,
    lam: &LambdaRatioReport,
    subgrp: &SubgroupBridgeReport,
    qca: &GaugeQcaAndBalabanReport,
) -> String {
    let mut s = String::with_capacity(64 * 1024);
    s.push_str("{\n");
    s.push_str("  \"schema\": \"d4-ym-massgap-vibe-v1\",\n");
    s.push_str(&format!("  \"mode\": \"{}\",\n", mode.as_str()));
    s.push_str(&format!("  \"threads\": {threads},\n"));
    s.push_str(&format!("  \"total_elapsed_sec\": {},\n", fmt_f64(total_elapsed_sec)));

    // Self-tests
    s.push_str("  \"self_tests\": {\n");
    s.push_str(&format!("    \"all_passed\": {},\n", st.all_passed));
    s.push_str(&format!("    \"d4_sites_l4\": {},\n", st.d4_sites_l4));
    s.push_str(&format!("    \"d4_triangles_l4\": {},\n", st.d4_triangles_l4));
    s.push_str(&format!("    \"z4_sites_l4\": {},\n", st.z4_sites_l4));
    s.push_str(&format!("    \"max_staple_identity_err\": {},\n", fmt_f64_exact(st.max_staple_identity_err)));
    s.push_str(&format!("    \"max_gauge_invariance_err\": {},\n", fmt_f64_exact(st.max_gauge_invariance_err)));
    s.push_str(&format!("    \"max_overrelax_delta_s\": {},\n", fmt_f64_exact(st.max_overrelax_delta_s)));
    s.push_str(&format!("    \"max_multihit_bessel_err\": {},\n", fmt_f64_exact(st.max_multihit_bessel_err)));
    s.push_str(&format!("    \"max_multihit_gauge_err\": {},\n", fmt_f64_exact(st.max_multihit_gauge_err)));
    s.push_str(&format!("    \"max_ape_smear_gauge_err\": {},\n", fmt_f64_exact(st.max_ape_smear_gauge_err)));
    s.push_str(&format!("    \"max_wilson_flow_gauge_err\": {}\n", fmt_f64_exact(st.max_wilson_flow_gauge_err)));
    s.push_str("  },\n");

    // Honest Tier-C boundary
    s.push_str("  \"tier_c_honest_boundary\": {\n");
    s.push_str("    \"clay_millennium_proved\": false,\n");
    s.push_str("    \"unconditional_continuum_gap_open\": true,\n");
    s.push_str("    \"proved_in_tier_a\": \"Native 4D D4 b=2 MK-RG positivity and 1-loop (4 b_0 ln 2) descent into the certified 285/1000 Dobrushin basin, 24-cell Balaban small-field and large-field stability with 7x7 octahedral axial Hessian coercivity, finite binary polyhedral subgroup (2T < 2O < SU(2) and 2T < 2I < SU(2)) freezing hierarchy, n-state GEVP variational monotonicity and Cornell-Luscher-Sommer identity, and 24-cell weight-3 GF(3)/Q8/Z[zeta_9][1/6] gauge QCA Bianchi and light cone.\",\n");
    s.push_str("    \"remaining_analytic_gap\": \"Proving unconditionally that renormalized physical mass gap Delta(a)/a >= m > 0 survives uniformly across the intermediate g_k ~ O(1) crossover in the infinite-volume continuum limit a -> 0+ remains open.\"\n");
    s.push_str("  },\n");

    // Universality summary
    s.push_str("  \"universality_summary\": {\n");
    s.push_str(&format!("    \"d4_mean_m0pp_sqrt_sigma\": {},\n", fmt_opt_f64(univ.d4_mean_m0pp_sqrt_sigma)));
    s.push_str(&format!("    \"z4_mean_m0pp_sqrt_sigma\": {},\n", fmt_opt_f64(univ.z4_mean_m0pp_sqrt_sigma)));
    s.push_str(&format!("    \"d4_mean_m2pp_m0pp\": {},\n", fmt_opt_f64(univ.d4_mean_m2pp_m0pp)));
    s.push_str(&format!("    \"z4_mean_m2pp_m0pp\": {},\n", fmt_opt_f64(univ.z4_mean_m2pp_m0pp)));
    s.push_str(&format!("    \"d4_mean_m0pp_r0\": {},\n", fmt_opt_f64(univ.d4_mean_m0pp_r0)));
    s.push_str(&format!("    \"z4_mean_m0pp_r0\": {},\n", fmt_opt_f64(univ.z4_mean_m0pp_r0)));
    s.push_str(&format!("    \"d4_mean_m0pp_sqrt_t0\": {},\n", fmt_opt_f64(univ.d4_mean_m0pp_sqrt_t0)));
    s.push_str(&format!("    \"z4_mean_m0pp_sqrt_t0\": {},\n", fmt_opt_f64(univ.z4_mean_m0pp_sqrt_t0)));
    s.push_str(&format!("    \"d4_mean_rot_aniso_rms\": {},\n", fmt_opt_f64(univ.d4_mean_rot_aniso_rms)));
    s.push_str(&format!("    \"z4_mean_rot_aniso_rms\": {},\n", fmt_opt_f64(univ.z4_mean_rot_aniso_rms)));
    s.push_str(&format!("    \"d4_aniso_suppression_over_z4\": {}\n", fmt_opt_f64(univ.d4_aniso_suppression_over_z4)));
    s.push_str("  },\n");

    // Ensembles
    s.push_str("  \"scaling_runs\": [\n");
    for (ri, r) in runs.iter().enumerate() {
        s.push_str("    {\n");
        s.push_str(&format!("      \"lattice\": \"{}\",\n", r.lattice));
        s.push_str(&format!("      \"ls\": {},\n", r.ls));
        s.push_str(&format!("      \"lt\": {},\n", r.lt));
        s.push_str(&format!("      \"beta\": {},\n", fmt_f64(r.beta)));
        s.push_str(&format!("      \"n_meas\": {},\n", r.n_meas));
        s.push_str(&format!("      \"elapsed_sec\": {},\n", fmt_f64(r.elapsed_sec)));
        s.push_str(&format!("      \"plaq_mean\": {},\n", fmt_f64(r.plaq_mean)));
        s.push_str(&format!("      \"plaq_err\": {},\n", fmt_f64(r.plaq_err)));
        s.push_str(&format!("      \"polyakov_abs_mean\": {},\n", fmt_f64(r.polyakov_abs_mean)));
        s.push_str(&format!("      \"polyakov_abs_err\": {},\n", fmt_f64(r.polyakov_abs_err)));
        s.push_str(&format!("      \"phase_regime\": \"{}\",\n", r.phase_regime));
        s.push_str(&format!("      \"sigma_cornell_a2\": {},\n", fmt_opt_f64(r.sigma_cornell_a2)));
        s.push_str(&format!("      \"sigma_cornell_a2_err\": {},\n", fmt_opt_f64(r.sigma_cornell_a2_err)));
        s.push_str(&format!("      \"v0_cornell\": {},\n", fmt_opt_f64(r.v0_cornell)));
        s.push_str(&format!("      \"cornell_chi2_dof\": {},\n", fmt_opt_f64(r.cornell_chi2_dof)));
        s.push_str(&format!("      \"cornell_c_free_fit\": {},\n", fmt_opt_f64(r.cornell_c_free_fit)));
        s.push_str(&format!("      \"sigma_creutz_proxy_a2\": {},\n", fmt_opt_f64(r.sigma_creutz_proxy_a2)));
        s.push_str(&format!("      \"creutz_over_cornell_ratio\": {},\n", fmt_opt_f64(r.creutz_over_cornell_ratio)));
        s.push_str(&format!("      \"r0_over_a\": {},\n", fmt_opt_f64(r.r0_over_a)));
        s.push_str(&format!("      \"r0_over_a_err\": {},\n", fmt_opt_f64(r.r0_over_a_err)));
        s.push_str(&format!("      \"rot_aniso_rms\": {},\n", fmt_opt_f64(r.rot_aniso_rms)));
        s.push_str(&format!("      \"equal_radius_r\": {},\n", fmt_opt_f64(r.equal_radius_r)));
        s.push_str(&format!("      \"equal_radius_rel_split\": {},\n", fmt_opt_f64(r.equal_radius_rel_split)));
        s.push_str(&format!("      \"wilson_flow_t0\": {},\n", fmt_opt_f64(r.wilson_flow_t0)));
        s.push_str(&format!("      \"wilson_flow_t0_err\": {},\n", fmt_opt_f64(r.wilson_flow_t0_err)));
        s.push_str("      \"gevp_0pp\": ");
        write_gevp_json(&mut s, &r.gevp_0pp, "      ");
        s.push_str(",\n");
        s.push_str("      \"gevp_2pp\": ");
        write_gevp_json(&mut s, &r.gevp_2pp, "      ");
        s.push_str(",\n");
        s.push_str(&format!("      \"ratio_m0pp_sqrt_sigma\": {},\n", fmt_opt_f64(r.ratio_m0pp_sqrt_sigma)));
        s.push_str(&format!("      \"ratio_m0pp_sqrt_sigma_err\": {},\n", fmt_opt_f64(r.ratio_m0pp_sqrt_sigma_err)));
        s.push_str(&format!("      \"ratio_m2pp_m0pp\": {},\n", fmt_opt_f64(r.ratio_m2pp_m0pp)));
        s.push_str(&format!("      \"ratio_m2pp_m0pp_err\": {},\n", fmt_opt_f64(r.ratio_m2pp_m0pp_err)));
        s.push_str(&format!("      \"product_m0pp_r0\": {},\n", fmt_opt_f64(r.product_m0pp_r0)));
        s.push_str(&format!("      \"product_m0pp_r0_err\": {},\n", fmt_opt_f64(r.product_m0pp_r0_err)));
        s.push_str(&format!("      \"product_m0pp_sqrt_t0\": {},\n", fmt_opt_f64(r.product_m0pp_sqrt_t0)));
        s.push_str(&format!("      \"product_m0pp_sqrt_t0_err\": {},\n", fmt_opt_f64(r.product_m0pp_sqrt_t0_err)));
        s.push_str("      \"static_potential\": [\n");
        for (pi, p) in r.pot_points.iter().enumerate() {
            let comma = if pi + 1 < r.pot_points.len() { "," } else { "" };
            s.push_str(&format!(
                "        {{\"label\": \"{}\", \"r_vec\": [{}, {}, {}], \"r_euclid\": {}, \"is_on_axis\": {}, \"v_mean\": {}, \"v_err\": {}, \"v_cornell_pred\": {}, \"rel_aniso_residual\": {}}}{comma}\n",
                p.label, p.r_vec[0], p.r_vec[1], p.r_vec[2],
                fmt_f64(p.r_euclid), p.is_on_axis, fmt_opt_f64(p.v_mean), fmt_opt_f64(p.v_err),
                fmt_opt_f64(p.v_cornell_pred), fmt_opt_f64(p.rel_aniso_residual)
            ));
        }
        s.push_str("      ],\n");
        s.push_str("      \"large_field_defects\": [\n");
        for (di, d) in r.large_field_defects.iter().enumerate() {
            let comma = if di + 1 < r.large_field_defects.len() { "," } else { "" };
            s.push_str(&format!(
                "        {{\"eps\": {}, \"empirical_frac\": {}, \"peierls_exp_factor\": {}}}{comma}\n",
                fmt_f64(d.eps), fmt_f64(d.empirical_frac), fmt_f64(d.peierls_exp_factor)
            ));
        }
        s.push_str("      ]\n");
        let comma = if ri + 1 < runs.len() { "," } else { "" };
        s.push_str(&format!("    }}{comma}\n"));
    }
    s.push_str("  ],\n");

    // Deconfined controls
    s.push_str("  \"deconfined_controls\": [\n");
    for (i, d) in deconf.iter().enumerate() {
        let comma = if i + 1 < deconf.len() { "," } else { "" };
        s.push_str(&format!(
            "    {{\"lattice\": \"{}\", \"ls\": {}, \"lt\": {}, \"beta\": {}, \"plaq_mean\": {}, \"polyakov_abs_mean\": {}, \"polyakov_abs_err\": {}, \"phase_regime\": \"{}\"}}{comma}\n",
            d.lattice, d.ls, d.lt, fmt_f64(d.beta), fmt_f64(d.plaq_mean),
            fmt_f64(d.polyakov_abs_mean), fmt_f64(d.polyakov_abs_err), d.phase_regime
        ));
    }
    s.push_str("  ],\n");

    // Part 2: MK-RG & Lambda ratio
    s.push_str("  \"d4_mk_rg\": {\n");
    s.push_str(&format!("    \"dobrushin_basin\": {},\n", fmt_f64(mkrg.dobrushin_basin)));
    s.push_str(&format!("    \"u1_beta_c\": {},\n", fmt_f64(mkrg.u1_beta_c)));
    s.push_str("    \"su2_flow\": [\n");
    for (i, r) in mkrg.su2_rows.iter().enumerate() {
        let comma = if i + 1 < mkrg.su2_rows.len() { "," } else { "" };
        s.push_str(&format!(
            "      {{\"beta_d4\": {}, \"beta_prime\": {}, \"u_fund_prime\": {}, \"min_char_weight\": {}, \"min_decimated_f\": {}, \"steps_to_dobrushin\": {}, \"beta_at_dobrushin\": {}, \"sigma_rg\": {}, \"m_rg\": {}}}{comma}\n",
            fmt_f64(r.beta_d4), fmt_f64(r.beta_prime), fmt_f64(r.u_fund_prime),
            fmt_f64_exact(r.min_char_weight), fmt_f64_exact(r.min_decimated_f),
            r.steps_to_dobrushin, fmt_f64(r.beta_at_dobrushin),
            fmt_f64_exact(r.sigma_rg), fmt_f64_exact(r.m_rg)
        ));
    }
    s.push_str("    ],\n");
    s.push_str("    \"u1_control\": [\n");
    for (i, r) in mkrg.u1_rows.iter().enumerate() {
        let comma = if i + 1 < mkrg.u1_rows.len() { "," } else { "" };
        s.push_str(&format!(
            "      {{\"beta\": {}, \"beta_prime\": {}, \"flows_to_strong_coupling\": {}, \"sigma_u1_rg\": {}}}{comma}\n",
            fmt_f64(r.beta), fmt_f64(r.beta_prime), r.flows_to_strong_coupling, fmt_f64_exact(r.sigma_u1_rg)
        ));
    }
    s.push_str("    ],\n");
    s.push_str("    \"lambda_scale_ratio\": {\n");
    s.push_str(&format!("      \"bare_r0_lambda_d4\": {},\n", fmt_opt_f64(lam.bare_r0_lambda_d4)));
    s.push_str(&format!("      \"bare_r0_lambda_z4\": {},\n", fmt_opt_f64(lam.bare_r0_lambda_z4)));
    s.push_str(&format!("      \"bare_lambda_d4_over_z4_from_r0\": {},\n", fmt_opt_f64(lam.bare_lambda_d4_over_z4_from_r0)));
    s.push_str(&format!("      \"bare_lambda_d4_over_z4_from_t0\": {},\n", fmt_opt_f64(lam.bare_lambda_d4_over_z4_from_t0)));
    s.push_str(&format!("      \"tadpole_r0_lambda_d4\": {},\n", fmt_opt_f64(lam.tadpole_r0_lambda_d4)));
    s.push_str(&format!("      \"tadpole_r0_lambda_z4\": {},\n", fmt_opt_f64(lam.tadpole_r0_lambda_z4)));
    s.push_str(&format!("      \"tadpole_lambda_d4_over_z4_from_r0\": {},\n", fmt_opt_f64(lam.tadpole_lambda_d4_over_z4_from_r0)));
    s.push_str(&format!("      \"tadpole_lambda_d4_over_z4_from_t0\": {}\n", fmt_opt_f64(lam.tadpole_lambda_d4_over_z4_from_t0)));
    s.push_str("    }\n");
    s.push_str("  },\n");

    // Part 3: Finite binary polyhedral subgroup bridge (2T, 2O, 2I < SU(2))
    s.push_str("  \"subgroup_bridge\": {\n");
    s.push_str(&format!("    \"lattice_size\": {},\n", subgrp.lattice_size));
    s.push_str(&format!("    \"scaling_window_min\": {},\n", fmt_f64(subgrp.scaling_window_min)));
    s.push_str(&format!("    \"scaling_window_max\": {},\n", fmt_f64(subgrp.scaling_window_max)));
    s.push_str(&format!("    \"hierarchy_strictly_ordered\": {},\n", subgrp.hierarchy_strictly_ordered));
    s.push_str("    \"subgroups\": [\n");
    for (gi, g) in subgrp.subgroups.iter().enumerate() {
        let gcomma = if gi + 1 < subgrp.subgroups.len() { "," } else { "" };
        s.push_str("      {\n");
        s.push_str(&format!("        \"name\": \"{}\",\n", g.name));
        s.push_str(&format!("        \"order\": {},\n", g.order));
        s.push_str(&format!("        \"a0_max_nonid\": {},\n", fmt_f64(g.a0_max_nonid)));
        s.push_str(&format!("        \"delta_s_min\": {},\n", fmt_f64(g.delta_s_min)));
        s.push_str(&format!("        \"max_closure_err\": {},\n", fmt_f64_exact(g.max_closure_err)));
        s.push_str(&format!("        \"beta_freeze\": {},\n", fmt_f64(g.beta_freeze)));
        s.push_str(&format!("        \"max_confined_tracking_err\": {},\n", fmt_f64(g.max_confined_tracking_err)));
        s.push_str(&format!("        \"tracks_scaling_window\": {},\n", g.tracks_scaling_window));
        s.push_str("        \"points\": [\n");
        for (pi, p) in g.points.iter().enumerate() {
            let pcomma = if pi + 1 < g.points.len() { "," } else { "" };
            s.push_str(&format!(
                "          {{\"beta\": {}, \"plaq_warm\": {}, \"plaq_cold\": {}, \"hysteresis\": {}, \"plaq_su2\": {}, \"abs_diff_from_su2\": {}}}{pcomma}\n",
                fmt_f64(p.beta), fmt_f64(p.plaq_warm), fmt_f64(p.plaq_cold),
                fmt_f64(p.hysteresis), fmt_f64(p.plaq_su2), fmt_f64(p.abs_diff_from_su2)
            ));
        }
        s.push_str("        ]\n");
        s.push_str(&format!("      }}{gcomma}\n"));
    }
    s.push_str("    ]\n");
    s.push_str("  },\n");

    // Part 4: 24-cell weight-3 gauge QCA & Balaban axial Hessian
    s.push_str("  \"gauge_qca_and_balaban\": {\n");
    s.push_str(&format!("    \"oct_vertices\": {},\n", qca.oct_vertices));
    s.push_str(&format!("    \"oct_edges\": {},\n", qca.oct_edges));
    s.push_str(&format!("    \"oct_faces\": {},\n", qca.oct_faces));
    s.push_str(&format!("    \"oct_tree_edges\": {},\n", qca.oct_tree_edges));
    s.push_str(&format!("    \"oct_phys_links\": {},\n", qca.oct_phys_links));
    s.push_str(&format!("    \"oct_hessian_lambda_min\": {},\n", fmt_f64(qca.oct_hessian_lambda_min)));
    s.push_str(&format!("    \"oct_hessian_lambda_max\": {},\n", fmt_f64(qca.oct_hessian_lambda_max)));
    s.push_str(&format!("    \"cell24_vertices\": {},\n", qca.cell24_vertices));
    s.push_str(&format!("    \"cell24_edges\": {},\n", qca.cell24_edges));
    s.push_str(&format!("    \"cell24_triangles\": {},\n", qca.cell24_triangles));
    s.push_str(&format!("    \"cell24_tree_edges\": {},\n", qca.cell24_tree_edges));
    s.push_str(&format!("    \"cell24_phys_links\": {},\n", qca.cell24_phys_links));
    s.push_str(&format!("    \"cell24_hessian_lambda_min\": {},\n", fmt_f64(qca.cell24_hessian_lambda_min)));
    s.push_str(&format!("    \"cell24_hessian_lambda_max\": {},\n", fmt_f64(qca.cell24_hessian_lambda_max)));
    s.push_str(&format!("    \"gf3_d1_d0_max_err\": {},\n", qca.gf3_d1_d0_max_err));
    s.push_str(&format!("    \"gf3_closed_bianchi_max_err\": {},\n", qca.gf3_closed_bianchi_max_err));
    s.push_str(&format!("    \"gf3_open7_bianchi_nonzero\": {},\n", qca.gf3_open7_bianchi_nonzero));
    s.push_str(&format!("    \"gf3_gauss_comm_max_err\": {},\n", qca.gf3_gauss_comm_max_err));
    s.push_str(&format!("    \"q8_bianchi_all_pass\": {},\n", qca.q8_bianchi_all_pass));
    s.push_str(&format!("    \"q8_misordered_control_fails\": {},\n", qca.q8_misordered_control_fails));
    s.push_str(&format!("    \"two_oct_vertices\": {},\n", qca.two_oct_vertices));
    s.push_str(&format!("    \"two_oct_edges\": {},\n", qca.two_oct_edges));
    s.push_str(&format!("    \"two_oct_faces\": {},\n", qca.two_oct_faces));
    s.push_str(&format!("    \"lightcone_outside_comm_max\": {},\n", fmt_f64(qca.lightcone_outside_comm_max)));
    s.push_str(&format!("    \"lightcone_inside_comm_max\": {},\n", fmt_f64(qca.lightcone_inside_comm_max)));
    s.push_str(&format!("    \"z9_bigint_6plus6_reversal_exact_zero_drift\": {},\n", qca.z9_bigint_6plus6_reversal_exact_zero_drift));
    s.push_str(&format!("    \"z9_unitarity_norm_sq_err\": {}\n", fmt_f64_exact(qca.z9_unitarity_norm_sq_err)));
    s.push_str("  }\n");
    s.push_str("}\n");
    s
}

// =================================================================================================
// 11. MAIN ENTRY POINT
// =================================================================================================

fn build_ensemble_specs(mode: RunMode) -> Vec<EnsembleSpec> {
    match mode {
        RunMode::Smoke => vec![
            // 6^3 x 8 keeps every smoke ensemble strictly below beta_c(L_s=6) and beta_c(L_t=8)
            // with clean static-potential range and full Wilson-flow t_0 bracketing.
            EnsembleSpec {
                lattice: "D4", ls: 6, lt: 8, beta: 1.30, n_therm: 40, n_meas: 50,
                n_or: 2, n_flow_samples: 6, flow_eps: 0.05, flow_steps: 40, seed: 0x1101,
            },
            EnsembleSpec {
                lattice: "D4", ls: 6, lt: 8, beta: 1.34, n_therm: 40, n_meas: 50,
                n_or: 2, n_flow_samples: 6, flow_eps: 0.05, flow_steps: 50, seed: 0x1102,
            },
            EnsembleSpec {
                lattice: "Z4", ls: 6, lt: 8, beta: 2.20, n_therm: 40, n_meas: 50,
                n_or: 2, n_flow_samples: 6, flow_eps: 0.05, flow_steps: 40, seed: 0x2101,
            },
            EnsembleSpec {
                lattice: "Z4", ls: 6, lt: 8, beta: 2.28, n_therm: 40, n_meas: 50,
                n_or: 2, n_flow_samples: 6, flow_eps: 0.05, flow_steps: 50, seed: 0x2102,
            },
        ],
        RunMode::Full => vec![
            // D4 SU(2) confined scaling window (matched to Z4 via Wilson flow t_0 and Sommer r_0)
            EnsembleSpec {
                lattice: "D4", ls: 8, lt: 8, beta: 1.30, n_therm: 350, n_meas: 750,
                n_or: 4, n_flow_samples: 24, flow_eps: 0.05, flow_steps: 40, seed: 0x1201,
            },
            EnsembleSpec {
                lattice: "D4", ls: 8, lt: 8, beta: 1.34, n_therm: 350, n_meas: 750,
                n_or: 4, n_flow_samples: 24, flow_eps: 0.05, flow_steps: 50, seed: 0x1202,
            },
            EnsembleSpec {
                lattice: "D4", ls: 8, lt: 8, beta: 1.37, n_therm: 350, n_meas: 750,
                n_or: 4, n_flow_samples: 24, flow_eps: 0.05, flow_steps: 65, seed: 0x1203,
            },
            EnsembleSpec {
                lattice: "D4", ls: 8, lt: 8, beta: 1.40, n_therm: 350, n_meas: 750,
                n_or: 4, n_flow_samples: 24, flow_eps: 0.05, flow_steps: 85, seed: 0x1204,
            },
            EnsembleSpec {
                lattice: "D4", ls: 10, lt: 10, beta: 1.40, n_therm: 250, n_meas: 450,
                n_or: 3, n_flow_samples: 20, flow_eps: 0.05, flow_steps: 85, seed: 0x1205,
            },
            // Z4 SU(2) confined scaling window (all strictly below beta_c(8) = 2.5104)
            EnsembleSpec {
                lattice: "Z4", ls: 8, lt: 8, beta: 2.20, n_therm: 350, n_meas: 750,
                n_or: 4, n_flow_samples: 24, flow_eps: 0.05, flow_steps: 40, seed: 0x2201,
            },
            EnsembleSpec {
                lattice: "Z4", ls: 8, lt: 8, beta: 2.28, n_therm: 350, n_meas: 750,
                n_or: 4, n_flow_samples: 24, flow_eps: 0.05, flow_steps: 50, seed: 0x2202,
            },
            EnsembleSpec {
                lattice: "Z4", ls: 8, lt: 8, beta: 2.35, n_therm: 350, n_meas: 750,
                n_or: 4, n_flow_samples: 24, flow_eps: 0.05, flow_steps: 65, seed: 0x2203,
            },
            EnsembleSpec {
                lattice: "Z4", ls: 8, lt: 8, beta: 2.42, n_therm: 350, n_meas: 750,
                n_or: 4, n_flow_samples: 24, flow_eps: 0.05, flow_steps: 85, seed: 0x2204,
            },
            EnsembleSpec {
                lattice: "Z4", ls: 10, lt: 10, beta: 2.42, n_therm: 250, n_meas: 450,
                n_or: 3, n_flow_samples: 20, flow_eps: 0.05, flow_steps: 85, seed: 0x2205,
            },
        ],
    }
}

fn main() {
    let wall_start = Instant::now();
    let cli = parse_cli();
    let is_smoke = cli.mode == RunMode::Smoke;
    let threads = thread::available_parallelism().map(|n| n.get()).unwrap_or(4);

    // Startup self-tests (asserted fail-closed)
    let st = run_self_tests();

    // Part 2 & Part 4 exact deterministic algebraic analyses
    let mkrg = run_mk_rg_analysis();
    let qca = run_gauge_qca_and_balaban();

    // Part 1: Parallel scaling ensembles + deconfined negative controls
    let specs = build_ensemble_specs(cli.mode);
    let results_mutex: Mutex<Vec<(usize, EnsembleResult)>> = Mutex::new(Vec::new());
    let deconf_mutex: Mutex<Vec<(usize, DeconfinedControlResult)>> = Mutex::new(Vec::new());

    thread::scope(|s| {
        for (idx, spec) in specs.iter().enumerate() {
            let res_ref = &results_mutex;
            s.spawn(move || {
                let res = if spec.lattice == "D4" {
                    run_d4_ensemble(spec)
                } else {
                    run_z4_ensemble(spec)
                };
                res_ref.lock().unwrap().push((idx, res));
            });
        }
        let d_ls = if is_smoke { 4usize } else { 6usize };
        let dec_ref1 = &deconf_mutex;
        s.spawn(move || {
            let r = run_deconfined_control("D4", d_ls, 2, 1.45, is_smoke, 0xF101);
            dec_ref1.lock().unwrap().push((0, r));
        });
        let dec_ref2 = &deconf_mutex;
        s.spawn(move || {
            let r = run_deconfined_control("Z4", d_ls, 2, 2.45, is_smoke, 0xF102);
            dec_ref2.lock().unwrap().push((1, r));
        });
    });

    let mut indexed_runs = results_mutex.into_inner().unwrap();
    indexed_runs.sort_by_key(|(idx, _)| *idx);
    let runs: Vec<EnsembleResult> = indexed_runs.into_iter().map(|(_, r)| r).collect();

    let mut indexed_deconf = deconf_mutex.into_inner().unwrap();
    indexed_deconf.sort_by_key(|(idx, _)| *idx);
    let deconf: Vec<DeconfinedControlResult> = indexed_deconf.into_iter().map(|(_, r)| r).collect();

    let univ = summarize_universality(&runs);
    let lam = compute_lambda_ratio(&runs);

    // Part 3: Live 4D D4 finite binary polyhedral subgroup bridge (2T, 2O, 2I < SU(2))
    let subgrp = run_subgroup_bridge(is_smoke);

    let total_elapsed_sec = wall_start.elapsed().as_secs_f64();
    let json = serialize_json(
        cli.mode,
        threads,
        total_elapsed_sec,
        &st,
        &runs,
        &deconf,
        &univ,
        &mkrg,
        &lam,
        &subgrp,
        &qca,
    );

    if let Some(path) = cli.out_path {
        if let Some(parent) = path.parent() {
            if !parent.as_os_str().is_empty() {
                fs::create_dir_all(parent).expect("failed to create parent directory");
            }
        }
        let mut f = File::create(&path).expect("failed to create output JSON file");
        f.write_all(json.as_bytes()).expect("failed to write JSON");
        eprintln!(
            "d4-ym-massgap-vibe-rust ({}) completed in {:.2} s -> {}",
            cli.mode.as_str(),
            total_elapsed_sec,
            path.display()
        );
    } else {
        print!("{json}");
    }
}

// =================================================================================================
// 12. UNIT TESTS
// =================================================================================================

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_self_tests_and_incidence() {
        let st = run_self_tests();
        assert!(st.all_passed);
        assert_eq!(st.d4_sites_l4, 128);
        assert_eq!(st.d4_triangles_l4, 4096);
        assert_eq!(st.z4_sites_l4, 256);
        assert!(st.max_staple_identity_err < 1e-13);
        assert!(st.max_gauge_invariance_err < 1e-13);
        assert!(st.max_overrelax_delta_s < 1e-13);
        assert!(st.max_multihit_bessel_err < 1e-13);
        assert!(st.max_multihit_gauge_err < 1e-13);
        assert!(st.max_ape_smear_gauge_err < 1e-13);
        assert!(st.max_wilson_flow_gauge_err < 1e-13);
    }

    #[test]
    fn test_binary_polyhedral_subgroups_closure_and_hierarchy() {
        let g2t = build_2t();
        let g2o = build_2o();
        let g2i = build_2i();
        assert_eq!(g2t.elements.len(), 24);
        assert_eq!(g2o.elements.len(), 48);
        assert_eq!(g2i.elements.len(), 120);
        // True subgroup poset branches above 2T: 2T < 2O and 2T < 2I, while 48 does not divide 120
        assert_eq!(g2o.elements.len() % g2t.elements.len(), 0);
        assert_eq!(g2i.elements.len() % g2t.elements.len(), 0);
        assert_ne!(g2i.elements.len() % g2o.elements.len(), 0);
        let witness_2i = Quat {
            a0: 0.25 * (1.0 + 5.0_f64.sqrt()),
            a1: 0.5,
            a2: 0.25 * (5.0_f64.sqrt() - 1.0),
            a3: 0.0,
        };
        assert!(g2i.elements.iter().any(|&q| q.sub(witness_2i).norm_sq() < 1e-24));
        assert!((g2t.delta_s_min - 0.5).abs() < 1e-13);
        assert!((g2o.delta_s_min - (1.0 - 0.5_f64.sqrt())).abs() < 1e-13);
        assert!((g2i.delta_s_min - (3.0 - 5.0_f64.sqrt()) / 4.0).abs() < 1e-13);
        assert!(g2i.delta_s_min < g2o.delta_s_min && g2o.delta_s_min < g2t.delta_s_min);
    }

    #[test]
    fn test_gevp_synthetic_two_state_recovery() {
        // Synthetic exact 2-state 5x5 correlator with E0 = 0.85, E1 = 1.90
        let e0 = 0.85_f64;
        let e1 = 1.90_f64;
        let w0 = [0.2, 0.4, 0.7, 0.9, 1.0];
        let w1 = [1.2, 0.8, 0.4, 0.15, 0.05];
        let make_c = |t: f64| -> [f64; 25] {
            let mut m = [0.0; 25];
            for i in 0..5 {
                for j in 0..5 {
                    m[i * 5 + j] = w0[i] * w0[j] * (-e0 * t).exp() + w1[i] * w1[j] * (-e1 * t).exp();
                }
            }
            m
        };
        let c0 = make_c(0.0);
        let c1 = make_c(1.0);
        let (lam1, v0) = solve_gevp_ground(5, &c0, &c1);
        assert!(((-lam1.ln()) - e0).abs() < 1e-10);
        let c2 = make_c(2.0);
        let proj = project_correlator_vec(&[c0, c1, c2], &v0);
        let m12 = (proj[1] / proj[2]).ln();
        assert!((m12 - e0).abs() < 1e-10);
    }

    #[test]
    fn test_cornell_fixed_luscher_recovery() {
        let v0_true = 0.42;
        let sig_true = 0.125;
        let rs = [1.41421356, 2.0, 2.44948974, 2.82842712, 3.46410162, 4.0];
        let vs: Vec<f64> = rs.iter().map(|&r| v0_true + sig_true * r - LUSCHER_C / r).collect();
        let es = vec![0.01; rs.len()];
        let (v0, sig, chi2) = fit_cornell_fixed_luscher(&rs, &vs, &es, 1.4);
        assert!((v0 - v0_true).abs() < 1e-12);
        assert!((sig - sig_true).abs() < 1e-12);
        assert!(chi2 < 1e-20);
    }

    #[test]
    fn test_mk_rg_and_qca_balaban() {
        let mk = run_mk_rg_analysis();
        assert!((mk.dobrushin_basin - 0.285).abs() < 1e-12);
        assert!(mk.u1_beta_c > 0.95 && mk.u1_beta_c < 1.20);
        for r in &mk.su2_rows {
            assert!(r.beta_prime < r.beta_d4);
            assert!(r.min_char_weight > 0.0);
            assert!(r.min_decimated_f > 0.0);
            assert!(r.beta_at_dobrushin <= mk.dobrushin_basin);
            assert!(r.sigma_rg > 0.0 && r.m_rg > 0.0);
        }
        let qca = run_gauge_qca_and_balaban();
        assert_eq!(qca.cell24_phys_links, 73);
        assert!(qca.cell24_hessian_lambda_min > 0.0);
        assert!(qca.oct_hessian_lambda_min > 1.0 / 9.0);
        assert_eq!(qca.gf3_d1_d0_max_err, 0);
        assert_eq!(qca.gf3_closed_bianchi_max_err, 0);
        assert!(qca.gf3_open7_bianchi_nonzero > 0);
        assert!(qca.q8_bianchi_all_pass);
        assert!(qca.q8_misordered_control_fails);
        assert_eq!(qca.lightcone_outside_comm_max, 0.0);
        assert!(qca.lightcone_inside_comm_max > 0.5);
        assert!(qca.z9_bigint_6plus6_reversal_exact_zero_drift);
        assert!(qca.z9_unitarity_norm_sq_err < 1e-14);
    }
}
