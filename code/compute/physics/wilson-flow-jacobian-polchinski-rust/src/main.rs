// Non-Local 4D Wilson-Flow Jacobian Bounds Across g ~ 1 and Polchinski-HJB Renormalization Flow
//
// Zero external crate dependencies (pure Rust std + std::thread::scope).
// Deterministic fixed-seed SplitMix64 + Xoshiro256** PRNG for heatbath thermalization in Parts 1A/1B.
// Zero-PRNG exact Peter-Weyl / Chebyshev-U and Fourier spectral heat-kernel evolution in Part 2.
// CLI: [--smoke | --full | --mode smoke|full] [--out <path>]

use std::collections::HashMap;
use std::env;
use std::f64::consts::PI;
use std::fs::{self, File};
use std::io::Write;
use std::path::PathBuf;
use std::process;
use std::thread;
use std::time::Instant;

// =================================================================================================
// 1. CLI, CLEAN JSON FORMATTING, DETERMINISTIC PRNG & SU(2) QUATERNION ALGEBRA
// =================================================================================================

const FIXED_MC_BASE_SEED: u64 = 0x5746_4A50_24C4_5333;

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
    let mut i = 1usize;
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
    assert!(x.is_finite(), "non-finite f64 in JSON output: {x}");
    if x.abs() < 1e-15 {
        0.0
    } else {
        x
    }
}

fn fmt_f64(x: f64) -> String {
    let v = clean_zero(x);
    if v == 0.0 {
        "0.0".to_string()
    } else {
        let s = format!("{:.14e}", v);
        if s.starts_with("-0.00000000000000e0") {
            "0.0".to_string()
        } else {
            s
        }
    }
}

fn fmt_f64_exact(x: f64) -> String {
    assert!(x.is_finite(), "non-finite exact f64 in JSON output: {x}");
    if x.abs() < 1e-300 {
        "0.0".to_string()
    } else {
        let s = format!("{:.14e}", x);
        if s.starts_with("-0.00000000000000e0") {
            "0.0".to_string()
        } else {
            s
        }
    }
}

fn fmt_opt_f64(opt: Option<f64>) -> String {
    match opt {
        Some(v) => fmt_f64(v),
        None => "null".to_string(),
    }
}

#[derive(Clone)]
struct DetRng {
    s: [u64; 4],
}

impl DetRng {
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
    fn next_f64(&mut self) -> f64 {
        let u = (self.next_u64() >> 11) as f64 * (1.0 / ((1u64 << 53) as f64));
        if u <= 1e-16 {
            1e-16
        } else if u >= 1.0 - 1e-16 {
            1.0 - 1e-16
        } else {
            u
        }
    }

    fn random_su2(&mut self) -> Su2 {
        let u1 = self.next_f64();
        let u2 = self.next_f64();
        let u3 = self.next_f64();
        let s1 = (1.0 - u1).sqrt();
        let s2 = u1.sqrt();
        let th1 = 2.0 * PI * u2;
        let th2 = 2.0 * PI * u3;
        Su2::new(
            s1 * th1.sin(),
            s1 * th1.cos(),
            s2 * th2.sin(),
            s2 * th2.cos(),
        )
        .normalize()
    }
}

/// Unit quaternion representation of SU(2): U = a0 * I + i * (a1 * sigma_1 + a2 * sigma_2 + a3 * sigma_3).
#[derive(Clone, Copy, Debug)]
struct Su2 {
    a: [f64; 4],
}

impl Su2 {
    #[inline]
    fn id() -> Self {
        Self {
            a: [1.0, 0.0, 0.0, 0.0],
        }
    }

    #[inline]
    fn zero() -> Self {
        Self {
            a: [0.0, 0.0, 0.0, 0.0],
        }
    }

    #[inline]
    fn new(a0: f64, a1: f64, a2: f64, a3: f64) -> Self {
        Self {
            a: [a0, a1, a2, a3],
        }
    }

    #[inline]
    fn add(self, o: Self) -> Self {
        Self {
            a: [
                self.a[0] + o.a[0],
                self.a[1] + o.a[1],
                self.a[2] + o.a[2],
                self.a[3] + o.a[3],
            ],
        }
    }

    #[inline]
    fn scale(self, s: f64) -> Self {
        Self {
            a: [self.a[0] * s, self.a[1] * s, self.a[2] * s, self.a[3] * s],
        }
    }

    #[inline]
    fn dag(self) -> Self {
        Self {
            a: [self.a[0], -self.a[1], -self.a[2], -self.a[3]],
        }
    }

    #[inline]
    fn norm_sq(self) -> f64 {
        self.a[0] * self.a[0]
            + self.a[1] * self.a[1]
            + self.a[2] * self.a[2]
            + self.a[3] * self.a[3]
    }

    #[inline]
    fn norm(self) -> f64 {
        self.norm_sq().sqrt()
    }

    #[inline]
    fn normalize(self) -> Self {
        let n = self.norm();
        if n < 1e-15 {
            Self::id()
        } else {
            self.scale(1.0 / n)
        }
    }

    /// Exact SU(2) product:
    /// (a0 I + i a.sigma)(b0 I + i b.sigma) = (a0 b0 - a.b) I + i (a0 b + b0 a - a x b).sigma
    #[inline]
    fn mul(self, o: Self) -> Self {
        let a = self.a;
        let b = o.a;
        Self {
            a: [
                a[0] * b[0] - a[1] * b[1] - a[2] * b[2] - a[3] * b[3],
                a[0] * b[1] + a[1] * b[0] - (a[2] * b[3] - a[3] * b[2]),
                a[0] * b[2] + a[2] * b[0] - (a[3] * b[1] - a[1] * b[3]),
                a[0] * b[3] + a[3] * b[0] - (a[1] * b[2] - a[2] * b[1]),
            ],
        }
    }

    /// Exponential map exp(i * (xi . sigma) / 2)
    #[inline]
    fn exp_su2(xi: [f64; 3]) -> Self {
        let n = (xi[0] * xi[0] + xi[1] * xi[1] + xi[2] * xi[2]).sqrt();
        let half = 0.5 * n;
        let c = half.cos();
        let s = if n < 1e-8 {
            0.5 - (n * n) / 48.0 + (n * n * n * n) / 3840.0
        } else {
            half.sin() / n
        };
        Self {
            a: [c, s * xi[0], s * xi[1], s * xi[2]],
        }
    }

    /// Exact logarithm returning xi in R^3 such that exp_su2(xi) = +/- self (shortest geodesic near I)
    #[inline]
    fn log_su2(self) -> [f64; 3] {
        let u = if self.a[0] < 0.0 {
            self.scale(-1.0)
        } else {
            self
        };
        let s = (u.a[1] * u.a[1] + u.a[2] * u.a[2] + u.a[3] * u.a[3]).sqrt();
        let scale = if s < 1e-8 {
            let r = s / u.a[0].max(1e-15);
            (2.0 / u.a[0].max(1e-15)) * (1.0 - (r * r) / 3.0 + (r * r * r * r) / 5.0)
        } else {
            2.0 * s.atan2(u.a[0]) / s
        };
        [scale * u.a[1], scale * u.a[2], scale * u.a[3]]
    }

    /// Adjoint SO(3) matrix R(U) satisfying U * (i v . sigma) * U^dag = i (R(U) v) . sigma
    #[inline]
    fn adjoint_so3(self) -> [[f64; 3]; 3] {
        let mut r = [[0.0f64; 3]; 3];
        let u_dag = self.dag();
        for col in 0..3 {
            let mut basis = [0.0f64; 4];
            basis[col + 1] = 1.0;
            let res = self.mul(Su2 { a: basis }).mul(u_dag);
            r[0][col] = res.a[1];
            r[1][col] = res.a[2];
            r[2][col] = res.a[3];
        }
        r
    }

    #[inline]
    fn half_tr(self) -> f64 {
        self.a[0]
    }
}

#[inline]
fn cross3(a: [f64; 3], b: [f64; 3]) -> [f64; 3] {
    [
        a[1] * b[2] - a[2] * b[1],
        a[2] * b[0] - a[0] * b[2],
        a[0] * b[1] - a[1] * b[0],
    ]
}

/// Exact inverse differential of exponential on su(2) for Munthe-Kaas RK4:
/// dexp_{-Theta}^{-1}(omega) = omega - (1/2)(Theta x omega) + alpha(|Theta|) (Theta x (Theta x omega))
#[inline]
fn dexp_inv_neg(theta: [f64; 3], omega: [f64; 3]) -> [f64; 3] {
    let r2 = theta[0] * theta[0] + theta[1] * theta[1] + theta[2] * theta[2];
    if r2 < 1e-24 {
        return omega;
    }
    let txw = cross3(theta, omega);
    let txtxw = cross3(theta, txw);
    let alpha = if r2 < 1e-6 {
        (1.0 / 12.0) + r2 / 720.0 + (r2 * r2) / 30240.0
    } else {
        let r = r2.sqrt();
        let h = 0.5 * r;
        (1.0 - h / h.tan()) / r2
    };
    [
        omega[0] - 0.5 * txw[0] + alpha * txtxw[0],
        omega[1] - 0.5 * txw[1] + alpha * txtxw[1],
        omega[2] - 0.5 * txw[2] + alpha * txtxw[2],
    ]
}

#[inline]
fn mat3_mul(a: [[f64; 3]; 3], b: [[f64; 3]; 3]) -> [[f64; 3]; 3] {
    let mut c = [[0.0f64; 3]; 3];
    for i in 0..3 {
        for j in 0..3 {
            c[i][j] = a[i][0] * b[0][j] + a[i][1] * b[1][j] + a[i][2] * b[2][j];
        }
    }
    c
}

#[inline]
fn mat3_scale(a: [[f64; 3]; 3], s: f64) -> [[f64; 3]; 3] {
    let mut c = [[0.0f64; 3]; 3];
    for i in 0..3 {
        for j in 0..3 {
            c[i][j] = a[i][j] * s;
        }
    }
    c
}

/// Kennedy-Pendleton SU(2) heatbath draw from exp(beta * Re Tr(U * S^dag) / 2)
fn su2_heatbath(beta: f64, staple: Su2, rng: &mut DetRng) -> Su2 {
    let k = staple.norm();
    let alpha = beta * k;
    if alpha < 1e-12 {
        return rng.random_su2();
    }
    let v_hat = staple.scale(1.0 / k);
    let a0 = if alpha > 0.2 {
        let mut x0 = 1.0f64;
        for _ in 0..10000 {
            let r1 = rng.next_f64();
            let r2 = rng.next_f64();
            let r3 = rng.next_f64();
            let r4 = rng.next_f64();
            let c = (2.0 * PI * r3).cos();
            let lam2 = -(r1.ln() + c * c * r2.ln()) / (2.0 * alpha);
            if r4 * r4 <= 1.0 - lam2 {
                x0 = 1.0 - 2.0 * lam2;
                break;
            }
        }
        x0.clamp(-1.0, 1.0)
    } else {
        let max_w = alpha.exp();
        let mut x0 = 0.0f64;
        for _ in 0..10000 {
            let x = 2.0 * rng.next_f64() - 1.0;
            let w = (1.0 - x * x).max(0.0).sqrt() * (alpha * x).exp();
            if rng.next_f64() * max_w <= w {
                x0 = x;
                break;
            }
        }
        x0
    };
    let rad = (1.0 - a0 * a0).max(0.0).sqrt();
    let cos_th = 2.0 * rng.next_f64() - 1.0;
    let sin_th = (1.0 - cos_th * cos_th).max(0.0).sqrt();
    let phi = 2.0 * PI * rng.next_f64();
    let x = Su2::new(
        a0,
        rad * sin_th * phi.cos(),
        rad * sin_th * phi.sin(),
        rad * cos_th,
    );
    x.mul(v_hat).normalize()
}

#[inline]
fn su2_overrelax(u: Su2, staple: Su2) -> Su2 {
    let k = staple.norm();
    if k < 1e-12 {
        return u;
    }
    let v = staple.scale(1.0 / k);
    v.mul(u.dag()).mul(v).normalize()
}

// =================================================================================================
// 2. EXACT DENSE LINEAR ALGEBRA (LU, INVERSE, LOG-DET, JACOBI SYMMETRIC EIGENSOLVER)
// =================================================================================================

struct LuFactor {
    n: usize,
    lu: Vec<f64>,
    piv: Vec<usize>,
    perm_sign: f64,
}

fn lu_decompose(n: usize, mat: &[f64]) -> LuFactor {
    let mut lu = mat.to_vec();
    let mut piv: Vec<usize> = (0..n).collect();
    let mut perm_sign = 1.0f64;
    for k in 0..n {
        let mut p = k;
        let mut max_abs = lu[k * n + k].abs();
        for i in (k + 1)..n {
            let v = lu[i * n + k].abs();
            if v > max_abs {
                max_abs = v;
                p = i;
            }
        }
        assert!(max_abs > 1e-15, "singular matrix encountered in LU decomposition");
        if p != k {
            for j in 0..n {
                lu.swap(k * n + j, p * n + j);
            }
            piv.swap(k, p);
            perm_sign = -perm_sign;
        }
        let diag = lu[k * n + k];
        for i in (k + 1)..n {
            let factor = lu[i * n + k] / diag;
            lu[i * n + k] = factor;
            for j in (k + 1)..n {
                lu[i * n + j] -= factor * lu[k * n + j];
            }
        }
    }
    LuFactor {
        n,
        lu,
        piv,
        perm_sign,
    }
}

impl LuFactor {
    fn log_det_signed(&self) -> (f64, f64) {
        let mut log_abs = 0.0f64;
        let mut sgn = self.perm_sign;
        for i in 0..self.n {
            let d = self.lu[i * self.n + i];
            if d < 0.0 {
                sgn = -sgn;
            }
            log_abs += d.abs().ln();
        }
        (log_abs, sgn)
    }

    /// Solve A x = b
    fn solve(&self, b: &[f64]) -> Vec<f64> {
        let n = self.n;
        let mut z = vec![0.0f64; n];
        for i in 0..n {
            let mut s = b[self.piv[i]];
            for j in 0..i {
                s -= self.lu[i * n + j] * z[j];
            }
            z[i] = s;
        }
        let mut x = vec![0.0f64; n];
        for i in (0..n).rev() {
            let mut s = z[i];
            for j in (i + 1)..n {
                s -= self.lu[i * n + j] * x[j];
            }
            x[i] = s / self.lu[i * n + i];
        }
        x
    }

    /// Solve A^T x = b using A = P^T L U so A^T = U^T L^T P
    fn solve_transpose(&self, b: &[f64]) -> Vec<f64> {
        let n = self.n;
        let mut y = vec![0.0f64; n];
        for i in 0..n {
            let mut s = b[i];
            for j in 0..i {
                s -= self.lu[j * n + i] * y[j];
            }
            y[i] = s / self.lu[i * n + i];
        }
        let mut z = vec![0.0f64; n];
        for i in (0..n).rev() {
            let mut s = y[i];
            for j in (i + 1)..n {
                s -= self.lu[j * n + i] * z[j];
            }
            z[i] = s;
        }
        let mut x = vec![0.0f64; n];
        for i in 0..n {
            x[self.piv[i]] = z[i];
        }
        x
    }

    fn invert(&self) -> Vec<f64> {
        let n = self.n;
        let mut inv = vec![0.0f64; n * n];
        let mut rhs = vec![0.0f64; n];
        for col in 0..n {
            rhs[col] = 1.0;
            let x = self.solve(&rhs);
            for row in 0..n {
                inv[row * n + col] = x[row];
            }
            rhs[col] = 0.0;
        }
        inv
    }
}

fn mat_mul_rect(m: usize, k: usize, n: usize, a: &[f64], b: &[f64]) -> Vec<f64> {
    let mut c = vec![0.0f64; m * n];
    for i in 0..m {
        for p in 0..k {
            let aip = a[i * k + p];
            if aip == 0.0 {
                continue;
            }
            let row_c = &mut c[i * n..(i + 1) * n];
            let row_b = &b[p * n..(p + 1) * n];
            for j in 0..n {
                row_c[j] += aip * row_b[j];
            }
        }
    }
    c
}

fn mat_transpose_mul_vec(rows: usize, cols: usize, a: &[f64], v: &[f64]) -> Vec<f64> {
    let mut out = vec![0.0f64; cols];
    for r in 0..rows {
        let vr = v[r];
        if vr == 0.0 {
            continue;
        }
        let row = &a[r * cols..(r + 1) * cols];
        for c in 0..cols {
            out[c] += row[c] * vr;
        }
    }
    out
}

fn mat_inf_err_id(n: usize, a: &[f64], b: &[f64]) -> f64 {
    let prod = mat_mul_rect(n, n, n, a, b);
    let mut max_err = 0.0f64;
    for i in 0..n {
        for j in 0..n {
            let target = if i == j { 1.0 } else { 0.0 };
            let e = (prod[i * n + j] - target).abs();
            if e > max_err {
                max_err = e;
            }
        }
    }
    max_err
}

fn mat_sym_err(n: usize, a: &[f64]) -> f64 {
    let mut max_e = 0.0f64;
    for i in 0..n {
        for j in (i + 1)..n {
            let e = (a[i * n + j] - a[j * n + i]).abs();
            if e > max_e {
                max_e = e;
            }
        }
    }
    max_e
}

fn symmetrize_copy(n: usize, a: &[f64]) -> Vec<f64> {
    let mut out = vec![0.0f64; n * n];
    for i in 0..n {
        out[i * n + i] = a[i * n + i];
        for j in (i + 1)..n {
            let avg = 0.5 * (a[i * n + j] + a[j * n + i]);
            out[i * n + j] = avg;
            out[j * n + i] = avg;
        }
    }
    out
}

/// Exact dense real symmetric Jacobi eigensolver returning sorted ascending (eigenvalues, eigenvectors)
fn jacobi_sym_eigs(n: usize, mat_in: &[f64]) -> (Vec<f64>, Vec<f64>) {
    let mut a = mat_in.to_vec();
    let mut v = vec![0.0f64; n * n];
    for i in 0..n {
        v[i * n + i] = 1.0;
    }
    for _sweep in 0..80 {
        let mut max_off = 0.0f64;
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
                    if r == p || r == q {
                        continue;
                    }
                    let arp = a[r * n + p];
                    let arq = a[r * n + q];
                    let nrp = c * arp - s * arq;
                    let nrq = s * arp + c * arq;
                    a[r * n + p] = nrp;
                    a[p * n + r] = nrp;
                    a[r * n + q] = nrq;
                    a[q * n + r] = nrq;
                }
                for r in 0..n {
                    let vrp = v[r * n + p];
                    let vrq = v[r * n + q];
                    v[r * n + p] = c * vrp - s * vrq;
                    v[r * n + q] = s * vrp + c * vrq;
                }
            }
        }
    }
    let mut idx: Vec<usize> = (0..n).collect();
    idx.sort_by(|&i, &j| {
        a[i * n + i]
            .partial_cmp(&a[j * n + j])
            .unwrap_or(std::cmp::Ordering::Equal)
    });
    let mut vals = Vec::with_capacity(n);
    let mut vecs = vec![0.0f64; n * n];
    for (col_new, &col_old) in idx.iter().enumerate() {
        vals.push(a[col_old * n + col_old]);
        for r in 0..n {
            vecs[r * n + col_new] = v[r * n + col_old];
        }
    }
    (vals, vecs)
}

/// Fast eigenvalues-only dense symmetric Jacobi eigensolver returning sorted ascending eigenvalues
fn jacobi_sym_eigs_only_vals(n: usize, mat_in: &[f64]) -> Vec<f64> {
    let mut a = mat_in.to_vec();
    for _sweep in 0..80 {
        let mut max_off = 0.0f64;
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
                    if r == p || r == q {
                        continue;
                    }
                    let arp = a[r * n + p];
                    let arq = a[r * n + q];
                    let nrp = c * arp - s * arq;
                    let nrq = s * arp + c * arq;
                    a[r * n + p] = nrp;
                    a[p * n + r] = nrp;
                    a[r * n + q] = nrq;
                    a[q * n + r] = nrq;
                }
            }
        }
    }
    let mut vals: Vec<f64> = (0..n).map(|i| a[i * n + i]).collect();
    vals.sort_by(|x, y| x.partial_cmp(y).unwrap_or(std::cmp::Ordering::Equal));
    vals
}

/// Exact extremal singular values (sigma_min, sigma_max) of an n x n matrix M:
/// sigma_max via symmetric Jacobi on M^T M, sigma_min polished via LU inverse iteration on (M^T M)^{-1}
fn extremal_singular_values(n: usize, m: &[f64]) -> (f64, f64) {
    let mut g = vec![0.0f64; n * n];
    for i in 0..n {
        for j in i..n {
            let mut s = 0.0f64;
            for r in 0..n {
                s += m[r * n + i] * m[r * n + j];
            }
            g[i * n + j] = s;
            g[j * n + i] = s;
        }
    }
    let eigs = jacobi_sym_eigs_only_vals(n, &g);
    let sigma_max = eigs[n - 1].max(0.0).sqrt();
    let jac_smin = eigs[0].max(0.0).sqrt();

    let lu = lu_decompose(n, m);
    let mut best_inv_smin_sq = 0.0f64;
    for seed_idx in 0..3usize {
        let mut v = vec![0.0f64; n];
        let mut norm_sq = 0.0f64;
        for i in 0..n {
            let x = ((i + 1) as f64) * (1.137 + 0.419 * (seed_idx as f64));
            let val = x.sin() + 0.37 * (2.31 * x + (seed_idx as f64)).cos();
            v[i] = val;
            norm_sq += val * val;
        }
        let inv_n = 1.0 / norm_sq.sqrt();
        for x in &mut v {
            *x *= inv_n;
        }
        let mut ray = 0.0f64;
        for _ in 0..45 {
            let u = lu.solve_transpose(&v);
            let w = lu.solve(&u);
            let mut rq = 0.0f64;
            let mut wn2 = 0.0f64;
            for i in 0..n {
                rq += v[i] * w[i];
                wn2 += w[i] * w[i];
            }
            ray = rq;
            let inv_wn = 1.0 / wn2.sqrt().max(1e-300);
            for i in 0..n {
                v[i] = w[i] * inv_wn;
            }
        }
        if ray > best_inv_smin_sq {
            best_inv_smin_sq = ray;
        }
    }
    let lu_smin = if best_inv_smin_sq > 0.0 {
        1.0 / best_inv_smin_sq.sqrt()
    } else {
        jac_smin
    };
    let sigma_min = if jac_smin > 0.0 && lu_smin > 0.0 {
        lu_smin.min(jac_smin)
    } else {
        lu_smin.max(jac_smin)
    };
    (sigma_min, sigma_max)
}

// =================================================================================================
// 3. D_4 COMPLEXES (SINGLE OCTAHEDRON & 24-CELL), GAUGE SUBSPACES, EXACT TANGENT ODE & RK4
// =================================================================================================

const D4_ROOTS: [[i32; 4]; 24] = [
    [1, 1, 0, 0],
    [1, -1, 0, 0],
    [-1, 1, 0, 0],
    [-1, -1, 0, 0],
    [1, 0, 1, 0],
    [1, 0, -1, 0],
    [-1, 0, 1, 0],
    [-1, 0, -1, 0],
    [1, 0, 0, 1],
    [1, 0, 0, -1],
    [-1, 0, 0, 1],
    [-1, 0, 0, -1],
    [0, 1, 1, 0],
    [0, 1, -1, 0],
    [0, -1, 1, 0],
    [0, -1, -1, 0],
    [0, 1, 0, 1],
    [0, 1, 0, -1],
    [0, -1, 0, 1],
    [0, -1, 0, -1],
    [0, 0, 1, 1],
    [0, 0, 1, -1],
    [0, 0, -1, 1],
    [0, 0, -1, -1],
];

struct GaugeComplex {
    n_verts: usize,
    edges: Vec<(usize, usize)>,
    tris: Vec<[(usize, i8); 3]>,
    edge_tris: Vec<Vec<(usize, usize)>>,
}

struct HorizontalBasis {
    q_hor: Vec<f64>,
    u_vert: Vec<f64>,
    n_phys: usize,
    rank_g: usize,
    max_hor_orth_err: f64,
}

impl GaugeComplex {
    fn new(n_verts: usize, edges: Vec<(usize, usize)>, tris: Vec<[(usize, i8); 3]>) -> Self {
        let mut edge_tris = vec![Vec::new(); edges.len()];
        for (ti, tri) in tris.iter().enumerate() {
            for (slot, &(eid, _)) in tri.iter().enumerate() {
                edge_tris[eid].push((ti, slot));
            }
        }
        Self {
            n_verts,
            edges,
            tris,
            edge_tris,
        }
    }

    #[inline]
    fn dim(&self) -> usize {
        3 * self.edges.len()
    }

    #[inline]
    fn plaq_product(&self, links: &[Su2], tri: [(usize, i8); 3]) -> Su2 {
        let mut p = Su2::id();
        for &(eid, sgn) in &tri {
            let u = if sgn > 0 { links[eid] } else { links[eid].dag() };
            p = p.mul(u);
        }
        p
    }

    fn action(&self, links: &[Su2]) -> f64 {
        let mut s = 0.0f64;
        for tri in &self.tris {
            s += 1.0 - self.plaq_product(links, *tri).half_tr();
        }
        s
    }

    fn staple_for_edge(&self, links: &[Su2], eid: usize) -> Su2 {
        let mut st = Su2::zero();
        for &(ti, slot) in &self.edge_tris[eid] {
            let tri = self.tris[ti];
            let sgn = tri[slot].1;
            let (e1, s1) = tri[(slot + 1) % 3];
            let (e2, s2) = tri[(slot + 2) % 3];
            let u1 = if s1 > 0 { links[e1] } else { links[e1].dag() };
            let u2 = if s2 > 0 { links[e2] } else { links[e2].dag() };
            let rest = u1.mul(u2);
            let contrib = if sgn > 0 { rest.dag() } else { rest };
            st = st.add(contrib);
        }
        st
    }

    fn heatbath_sweep(&self, links: &mut [Su2], beta: f64, rng: &mut DetRng) {
        for eid in 0..self.edges.len() {
            let st = self.staple_for_edge(links, eid);
            links[eid] = su2_heatbath(beta, st, rng);
        }
    }

    fn overrelax_sweep(&self, links: &mut [Su2]) {
        for eid in 0..self.edges.len() {
            let st = self.staple_for_edge(links, eid);
            links[eid] = su2_overrelax(links[eid], st);
        }
    }

    fn plaq_and_transport(&self, links: &[Su2], tri: [(usize, i8); 3]) -> (Su2, [[[f64; 3]; 3]; 3]) {
        let mut prefix = Su2::id();
        let mut qs = [[[0.0f64; 3]; 3]; 3];
        for k in 0..3 {
            let (eid, sgn) = tri[k];
            let u = links[eid];
            if sgn > 0 {
                let next_pref = prefix.mul(u);
                qs[k] = next_pref.adjoint_so3();
                prefix = next_pref;
            } else {
                qs[k] = mat3_scale(prefix.adjoint_so3(), -1.0);
                prefix = prefix.mul(u.dag());
            }
        }
        (prefix, qs)
    }

    /// Exact right-invariant gradient g_{e,a} = dS / d(xi_{e,a})
    fn gradient(&self, links: &[Su2]) -> Vec<[f64; 3]> {
        let mut grad = vec![[0.0f64; 3]; self.edges.len()];
        for tri in &self.tris {
            let (p, qs) = self.plaq_and_transport(links, *tri);
            let pv = [p.a[1], p.a[2], p.a[3]];
            for k in 0..3 {
                let eid = tri[k].0;
                for a in 0..3 {
                    let dot = qs[k][0][a] * pv[0] + qs[k][1][a] * pv[1] + qs[k][2][a] * pv[2];
                    grad[eid][a] += 0.5 * dot;
                }
            }
        }
        grad
    }

    /// Exact unit-speed S^3 Hessian trace Tr(Hess_{S^3} S_W) = 9 * sum_p p0
    fn hessian_trace_s3(&self, links: &[Su2]) -> f64 {
        let mut s = 0.0f64;
        for tri in &self.tris {
            s += self.plaq_product(links, *tri).half_tr();
        }
        9.0 * s
    }

    /// Exact dense symmetric Hessian Hess_xi^{sym} S_W (dim x dim)
    fn exact_hessian(&self, links: &[Su2]) -> Vec<f64> {
        let dim = self.dim();
        let mut h = vec![0.0f64; dim * dim];
        for tri in &self.tris {
            let (p, qs) = self.plaq_and_transport(links, *tri);
            let p0 = p.a[0];
            let pv = [p.a[1], p.a[2], p.a[3]];
            let kp = [
                [0.0, pv[2], -pv[1]],
                [-pv[2], 0.0, pv[0]],
                [pv[1], -pv[0], 0.0],
            ];
            for r in 0..3 {
                let er = tri[r].0;
                for c in 0..3 {
                    let ec = tri[c].0;
                    let mut mid = [[0.0f64; 3]; 3];
                    for i in 0..3 {
                        mid[i][i] = 0.25 * p0;
                        if r < c {
                            for j in 0..3 {
                                mid[i][j] -= 0.25 * kp[i][j];
                            }
                        } else if r > c {
                            for j in 0..3 {
                                mid[i][j] += 0.25 * kp[i][j];
                            }
                        }
                    }
                    let mq = mat3_mul(mid, qs[c]);
                    for a in 0..3 {
                        for b in 0..3 {
                            let mut val = 0.0f64;
                            for m in 0..3 {
                                val += qs[r][m][a] * mq[m][b];
                            }
                            h[(3 * er + a) * dim + (3 * ec + b)] += val;
                        }
                    }
                }
            }
        }
        for i in 0..dim {
            for j in (i + 1)..dim {
                let avg = 0.5 * (h[i * dim + j] + h[j * dim + i]);
                h[i * dim + j] = avg;
                h[j * dim + i] = avg;
            }
        }
        h
    }

    /// Triangle-sparse application of Hess_xi^{sym} S_W to a single vector v (exact O(|T|))
    fn apply_hess_sym_vec(&self, links: &[Su2], v: &[f64]) -> Vec<f64> {
        let dim = self.dim();
        let mut out = vec![0.0f64; dim];
        for tri in &self.tris {
            let (p, qs) = self.plaq_and_transport(links, *tri);
            let p0 = p.a[0];
            let pv = [p.a[1], p.a[2], p.a[3]];
            let kp = [
                [0.0, pv[2], -pv[1]],
                [-pv[2], 0.0, pv[0]],
                [pv[1], -pv[0], 0.0],
            ];
            let mut qv = [[0.0f64; 3]; 3];
            for c in 0..3 {
                let ec = tri[c].0;
                for m in 0..3 {
                    qv[c][m] = qs[c][m][0] * v[3 * ec]
                        + qs[c][m][1] * v[3 * ec + 1]
                        + qs[c][m][2] * v[3 * ec + 2];
                }
            }
            for r in 0..3 {
                let er = tri[r].0;
                let mut acc = [0.0f64; 3];
                for c in 0..3 {
                    for i in 0..3 {
                        acc[i] += 0.25 * p0 * qv[c][i];
                        if r < c {
                            for j in 0..3 {
                                acc[i] -= 0.25 * kp[i][j] * qv[c][j];
                            }
                        } else if r > c {
                            for j in 0..3 {
                                acc[i] += 0.25 * kp[i][j] * qv[c][j];
                            }
                        }
                    }
                }
                for a in 0..3 {
                    out[3 * er + a] +=
                        qs[r][0][a] * acc[0] + qs[r][1][a] * acc[1] + qs[r][2][a] * acc[2];
                }
            }
        }
        out
    }

    /// Exact triangle-sparse application of the tangent operator
    /// A(U) = -4 * Hess_xi^{sym}(U) - (2 * ad_{g(U)} if with_connection else 0)
    /// to a dim x cols matrix j_in, writing into j_out
    fn apply_tangent_op_mat(
        &self,
        links: &[Su2],
        grad: &[[f64; 3]],
        cols: usize,
        j_in: &[f64],
        j_out: &mut [f64],
        with_connection: bool,
    ) {
        for x in j_out.iter_mut() {
            *x = 0.0;
        }
        // Contribution of -4 * Hess_xi^{sym}(U) * J
        // Factor -4 cancels the 1/4 in Hess_xi^{sym} cleanly:
        // -4 * (0.25 * p0 * I +/- 0.25 * K(p)) = -p0 * I -/+ K(p)
        let mut qj = vec![0.0f64; 9 * cols];
        let mut tmp = vec![0.0f64; 3 * cols];
        for tri in &self.tris {
            let (p, qs) = self.plaq_and_transport(links, *tri);
            let p0 = p.a[0];
            let pv = [p.a[1], p.a[2], p.a[3]];
            let kp = [
                [0.0, pv[2], -pv[1]],
                [-pv[2], 0.0, pv[0]],
                [pv[1], -pv[0], 0.0],
            ];
            for c in 0..3 {
                let ec = tri[c].0;
                let r0 = &j_in[(3 * ec) * cols..(3 * ec + 1) * cols];
                let r1 = &j_in[(3 * ec + 1) * cols..(3 * ec + 2) * cols];
                let r2 = &j_in[(3 * ec + 2) * cols..(3 * ec + 3) * cols];
                for m in 0..3 {
                    let q0 = qs[c][m][0];
                    let q1 = qs[c][m][1];
                    let q2 = qs[c][m][2];
                    let dst = &mut qj[(3 * c + m) * cols..(3 * c + m + 1) * cols];
                    for col in 0..cols {
                        dst[col] = q0 * r0[col] + q1 * r1[col] + q2 * r2[col];
                    }
                }
            }
            for r in 0..3 {
                let er = tri[r].0;
                for x in tmp.iter_mut() {
                    *x = 0.0;
                }
                for c in 0..3 {
                    for i in 0..3 {
                        let dst = &mut tmp[i * cols..(i + 1) * cols];
                        let src_i = &qj[(3 * c + i) * cols..(3 * c + i + 1) * cols];
                        for col in 0..cols {
                            dst[col] -= p0 * src_i[col];
                        }
                        if r < c {
                            for j in 0..3 {
                                let k_ij = kp[i][j];
                                if k_ij != 0.0 {
                                    let src_j = &qj[(3 * c + j) * cols..(3 * c + j + 1) * cols];
                                    for col in 0..cols {
                                        dst[col] += k_ij * src_j[col];
                                    }
                                }
                            }
                        } else if r > c {
                            for j in 0..3 {
                                let k_ij = kp[i][j];
                                if k_ij != 0.0 {
                                    let src_j = &qj[(3 * c + j) * cols..(3 * c + j + 1) * cols];
                                    for col in 0..cols {
                                        dst[col] -= k_ij * src_j[col];
                                    }
                                }
                            }
                        }
                    }
                }
                let t0 = &tmp[0..cols];
                let t1 = &tmp[cols..2 * cols];
                let t2 = &tmp[2 * cols..3 * cols];
                for a in 0..3 {
                    let q0 = qs[r][0][a];
                    let q1 = qs[r][1][a];
                    let q2 = qs[r][2][a];
                    let dst = &mut j_out[(3 * er + a) * cols..(3 * er + a + 1) * cols];
                    for col in 0..cols {
                        dst[col] += q0 * t0[col] + q1 * t1[col] + q2 * t2[col];
                    }
                }
            }
        }
        // Contribution of -2 * ad_{g_e} J_e where (ad_g v) = g x v
        if with_connection {
            for e in 0..self.edges.len() {
                let g = grad[e];
                let r0 = &j_in[(3 * e) * cols..(3 * e + 1) * cols];
                let r1 = &j_in[(3 * e + 1) * cols..(3 * e + 2) * cols];
                let r2 = &j_in[(3 * e + 2) * cols..(3 * e + 3) * cols];
                let (head, tail) = j_out.split_at_mut((3 * e + 1) * cols);
                let out0 = &mut head[(3 * e) * cols..(3 * e + 1) * cols];
                let (out1, rest) = tail.split_at_mut(cols);
                let out2 = &mut rest[0..cols];
                for col in 0..cols {
                    let v0 = r0[col];
                    let v1 = r1[col];
                    let v2 = r2[col];
                    out0[col] -= 2.0 * (g[1] * v2 - g[2] * v1);
                    out1[col] -= 2.0 * (g[2] * v0 - g[0] * v2);
                    out2[col] -= 2.0 * (g[0] * v1 - g[1] * v0);
                }
            }
        }
    }

    /// Deterministic symmetric Lanczos (72 steps with 2-pass full reorthogonalization) for exact
    /// extremal eigenvalues (lambda_min, lambda_max) of Hess_xi^{sym} S_W
    fn lanczos_extremal_eigs_hess(&self, links: &[Su2]) -> (f64, f64) {
        let dim = self.dim();
        let m_steps = 72usize.min(dim);
        let mut q0 = vec![0.0f64; dim];
        let mut n2 = 0.0f64;
        for i in 0..dim {
            let x = (i as f64) + 1.0;
            let val = (1.137 * x).sin() + 0.53 * (2.713 * x + 0.4).cos();
            q0[i] = val;
            n2 += val * val;
        }
        let inv_n = 1.0 / n2.sqrt();
        for x in &mut q0 {
            *x *= inv_n;
        }

        let mut qs: Vec<Vec<f64>> = Vec::with_capacity(m_steps);
        let mut alphas: Vec<f64> = Vec::with_capacity(m_steps);
        let mut betas: Vec<f64> = Vec::with_capacity(m_steps);
        qs.push(q0);

        for k in 0..m_steps {
            let mut w = self.apply_hess_sym_vec(links, &qs[k]);
            let mut alpha = 0.0f64;
            for i in 0..dim {
                alpha += qs[k][i] * w[i];
            }
            alphas.push(alpha);
            for _pass in 0..2 {
                for j in 0..=k {
                    let mut c = 0.0f64;
                    for i in 0..dim {
                        c += qs[j][i] * w[i];
                    }
                    for i in 0..dim {
                        w[i] -= c * qs[j][i];
                    }
                }
            }
            let mut b2 = 0.0f64;
            for &x in &w {
                b2 += x * x;
            }
            let beta = b2.sqrt();
            if beta < 1e-13 || k + 1 == m_steps {
                break;
            }
            betas.push(beta);
            let inv_b = 1.0 / beta;
            for x in &mut w {
                *x *= inv_b;
            }
            qs.push(w);
        }

        let sz = alphas.len();
        let mut t_mat = vec![0.0f64; sz * sz];
        for i in 0..sz {
            t_mat[i * sz + i] = alphas[i];
            if i + 1 < sz {
                t_mat[i * sz + (i + 1)] = betas[i];
                t_mat[(i + 1) * sz + i] = betas[i];
            }
        }
        let vals = jacobi_sym_eigs_only_vals(sz, &t_mat);
        (vals[0], vals[sz - 1])
    }

    /// Exact gauge-orbit matrix D(U): R^{3V} -> R^{3E}, (D alpha)_e = R(U_e^dag) alpha_u - alpha_v
    fn gauge_orbit_matrix(&self, links: &[Su2]) -> Vec<f64> {
        let rows = self.dim();
        let cols = 3 * self.n_verts;
        let mut d = vec![0.0f64; rows * cols];
        for (eid, &(u, v)) in self.edges.iter().enumerate() {
            let radj = links[eid].dag().adjoint_so3();
            for a in 0..3 {
                for b in 0..3 {
                    d[(3 * eid + a) * cols + (3 * u + b)] += radj[a][b];
                }
                d[(3 * eid + a) * cols + (3 * v + a)] -= 1.0;
            }
        }
        d
    }

    /// Exact orthonormal basis Q_hor (dim x n_phys) of ker(D^T) and U_vert (dim x rank_g) of im(D)
    fn horizontal_basis(&self, links: &[Su2]) -> HorizontalBasis {
        let rows = self.dim();
        let cols = 3 * self.n_verts;
        let d = self.gauge_orbit_matrix(links);
        let mut mfp = vec![0.0f64; cols * cols];
        for i in 0..cols {
            for j in i..cols {
                let mut s = 0.0f64;
                for r in 0..rows {
                    s += d[r * cols + i] * d[r * cols + j];
                }
                mfp[i * cols + j] = s;
                mfp[j * cols + i] = s;
            }
        }
        let (fp_vals, fp_vecs) = jacobi_sym_eigs(cols, &mfp);
        let mut basis_cols: Vec<Vec<f64>> = Vec::with_capacity(rows);
        for k in 0..cols {
            if fp_vals[k] > 1e-10 {
                let inv_sqrt = 1.0 / fp_vals[k].sqrt();
                let mut col_vec = vec![0.0f64; rows];
                for r in 0..rows {
                    let mut s = 0.0f64;
                    for c in 0..cols {
                        s += d[r * cols + c] * fp_vecs[c * cols + k];
                    }
                    col_vec[r] = s * inv_sqrt;
                }
                basis_cols.push(col_vec);
            }
        }
        let rank_g = basis_cols.len();
        let n_phys = rows - rank_g;

        // Extend U_vert to a full orthonormal basis via 2-pass pivoted Modified Gram-Schmidt
        let mut used = vec![false; rows];
        let mut rem_norm_sq = vec![1.0f64; rows];
        for u in &basis_cols {
            for r in 0..rows {
                rem_norm_sq[r] -= u[r] * u[r];
            }
        }
        for _ in 0..n_phys {
            let mut best_i = 0usize;
            let mut best_val = -1.0f64;
            for i in 0..rows {
                if !used[i] && rem_norm_sq[i] > best_val {
                    best_val = rem_norm_sq[i];
                    best_i = i;
                }
            }
            used[best_i] = true;
            let mut v = vec![0.0f64; rows];
            v[best_i] = 1.0;
            for _pass in 0..2 {
                for b in &basis_cols {
                    let mut dot = 0.0f64;
                    for r in 0..rows {
                        dot += b[r] * v[r];
                    }
                    for r in 0..rows {
                        v[r] -= dot * b[r];
                    }
                }
            }
            let mut n2 = 0.0f64;
            for &x in &v {
                n2 += x * x;
            }
            let inv_n = 1.0 / n2.sqrt();
            for x in &mut v {
                *x *= inv_n;
            }
            for r in 0..rows {
                rem_norm_sq[r] -= v[r] * v[r];
            }
            basis_cols.push(v);
        }

        let mut u_vert = vec![0.0f64; rows * rank_g];
        for a in 0..rank_g {
            for r in 0..rows {
                u_vert[r * rank_g + a] = basis_cols[a][r];
            }
        }
        let mut q_hor = vec![0.0f64; rows * n_phys];
        for a in 0..n_phys {
            let col = &basis_cols[rank_g + a];
            for r in 0..rows {
                q_hor[r * n_phys + a] = col[r];
            }
        }

        // Verify ||Q_hor^T D||_inf
        let mut max_orth = 0.0f64;
        for a in 0..n_phys {
            let qa = &basis_cols[rank_g + a];
            for c in 0..cols {
                let mut s = 0.0f64;
                for r in 0..rows {
                    s += qa[r] * d[r * cols + c];
                }
                if s.abs() > max_orth {
                    max_orth = s.abs();
                }
            }
        }

        HorizontalBasis {
            q_hor,
            u_vert,
            n_phys,
            rank_g,
            max_hor_orth_err: max_orth,
        }
    }

    /// Exact Munthe-Kaas 4th-order RK4 step jointly integrating (links, j_mat, grad_f_opt, liouville_log_det)
    fn rk4_joint_step(
        &self,
        links: &mut [Su2],
        j_mat: &mut [f64],
        j_cols: usize,
        mut grad_f_opt: Option<&mut [f64]>,
        liouville_log_det: &mut f64,
        dt: f64,
        with_connection: bool,
    ) {
        let ne = self.edges.len();
        let dim = self.dim();
        let j_len = dim * j_cols;
        let u0: Vec<Su2> = links.to_vec();
        let j0: Vec<f64> = j_mat.to_vec();

        let mut u_stage = vec![Su2::id(); ne];
        let mut j_stage = vec![0.0f64; j_len];
        let mut th_stage = vec![[0.0f64; 3]; ne];

        // Stage 1
        let g1 = self.gradient(&u0);
        let mut kth1 = vec![[0.0f64; 3]; ne];
        for e in 0..ne {
            kth1[e] = [-4.0 * g1[e][0], -4.0 * g1[e][1], -4.0 * g1[e][2]];
        }
        let mut kj1 = vec![0.0f64; j_len];
        self.apply_tangent_op_mat(&u0, &g1, j_cols, &j0, &mut kj1, with_connection);
        let kl1 = -self.hessian_trace_s3(&u0);
        let kf1 = if grad_f_opt.is_some() {
            let g1_flat = flatten_grad(&g1);
            let mut v = mat_transpose_mul_vec(dim, j_cols, &j0, &g1_flat);
            for x in &mut v {
                *x *= 9.0;
            }
            v
        } else {
            Vec::new()
        };

        // Stage 2
        for e in 0..ne {
            th_stage[e] = [
                0.5 * dt * kth1[e][0],
                0.5 * dt * kth1[e][1],
                0.5 * dt * kth1[e][2],
            ];
            u_stage[e] = u0[e].mul(Su2::exp_su2(th_stage[e])).normalize();
        }
        for idx in 0..j_len {
            j_stage[idx] = j0[idx] + 0.5 * dt * kj1[idx];
        }
        let g2 = self.gradient(&u_stage);
        let mut kth2 = vec![[0.0f64; 3]; ne];
        for e in 0..ne {
            let om = [-4.0 * g2[e][0], -4.0 * g2[e][1], -4.0 * g2[e][2]];
            kth2[e] = dexp_inv_neg(th_stage[e], om);
        }
        let mut kj2 = vec![0.0f64; j_len];
        self.apply_tangent_op_mat(&u_stage, &g2, j_cols, &j_stage, &mut kj2, with_connection);
        let kl2 = -self.hessian_trace_s3(&u_stage);
        let kf2 = if grad_f_opt.is_some() {
            let g2_flat = flatten_grad(&g2);
            let mut v = mat_transpose_mul_vec(dim, j_cols, &j_stage, &g2_flat);
            for x in &mut v {
                *x *= 9.0;
            }
            v
        } else {
            Vec::new()
        };

        // Stage 3
        for e in 0..ne {
            th_stage[e] = [
                0.5 * dt * kth2[e][0],
                0.5 * dt * kth2[e][1],
                0.5 * dt * kth2[e][2],
            ];
            u_stage[e] = u0[e].mul(Su2::exp_su2(th_stage[e])).normalize();
        }
        for idx in 0..j_len {
            j_stage[idx] = j0[idx] + 0.5 * dt * kj2[idx];
        }
        let g3 = self.gradient(&u_stage);
        let mut kth3 = vec![[0.0f64; 3]; ne];
        for e in 0..ne {
            let om = [-4.0 * g3[e][0], -4.0 * g3[e][1], -4.0 * g3[e][2]];
            kth3[e] = dexp_inv_neg(th_stage[e], om);
        }
        let mut kj3 = vec![0.0f64; j_len];
        self.apply_tangent_op_mat(&u_stage, &g3, j_cols, &j_stage, &mut kj3, with_connection);
        let kl3 = -self.hessian_trace_s3(&u_stage);
        let kf3 = if grad_f_opt.is_some() {
            let g3_flat = flatten_grad(&g3);
            let mut v = mat_transpose_mul_vec(dim, j_cols, &j_stage, &g3_flat);
            for x in &mut v {
                *x *= 9.0;
            }
            v
        } else {
            Vec::new()
        };

        // Stage 4
        for e in 0..ne {
            th_stage[e] = [dt * kth3[e][0], dt * kth3[e][1], dt * kth3[e][2]];
            u_stage[e] = u0[e].mul(Su2::exp_su2(th_stage[e])).normalize();
        }
        for idx in 0..j_len {
            j_stage[idx] = j0[idx] + dt * kj3[idx];
        }
        let g4 = self.gradient(&u_stage);
        let mut kth4 = vec![[0.0f64; 3]; ne];
        for e in 0..ne {
            let om = [-4.0 * g4[e][0], -4.0 * g4[e][1], -4.0 * g4[e][2]];
            kth4[e] = dexp_inv_neg(th_stage[e], om);
        }
        let mut kj4 = vec![0.0f64; j_len];
        self.apply_tangent_op_mat(&u_stage, &g4, j_cols, &j_stage, &mut kj4, with_connection);
        let kl4 = -self.hessian_trace_s3(&u_stage);
        let kf4 = if grad_f_opt.is_some() {
            let g4_flat = flatten_grad(&g4);
            let mut v = mat_transpose_mul_vec(dim, j_cols, &j_stage, &g4_flat);
            for x in &mut v {
                *x *= 9.0;
            }
            v
        } else {
            Vec::new()
        };

        // Combine RK4 increments
        let dt6 = dt / 6.0;
        for e in 0..ne {
            let th_fin = [
                dt6 * (kth1[e][0] + 2.0 * kth2[e][0] + 2.0 * kth3[e][0] + kth4[e][0]),
                dt6 * (kth1[e][1] + 2.0 * kth2[e][1] + 2.0 * kth3[e][1] + kth4[e][1]),
                dt6 * (kth1[e][2] + 2.0 * kth2[e][2] + 2.0 * kth3[e][2] + kth4[e][2]),
            ];
            links[e] = u0[e].mul(Su2::exp_su2(th_fin)).normalize();
        }
        for idx in 0..j_len {
            j_mat[idx] = j0[idx] + dt6 * (kj1[idx] + 2.0 * kj2[idx] + 2.0 * kj3[idx] + kj4[idx]);
        }
        if let Some(gf) = grad_f_opt.as_deref_mut() {
            for idx in 0..j_cols {
                gf[idx] += dt6 * (kf1[idx] + 2.0 * kf2[idx] + 2.0 * kf3[idx] + kf4[idx]);
            }
        }
        *liouville_log_det += dt6 * (kl1 + 2.0 * kl2 + 2.0 * kl3 + kl4);
    }

    /// Pure field-only Munthe-Kaas RK4 step (used for fast direct finite-difference cross-checks)
    fn rk4_field_only_step(&self, links: &mut [Su2], liouville_log_det: &mut f64, dt: f64) {
        let ne = self.edges.len();
        let u0: Vec<Su2> = links.to_vec();
        let mut u_stage = vec![Su2::id(); ne];
        let mut th_stage = vec![[0.0f64; 3]; ne];

        let g1 = self.gradient(&u0);
        let mut kth1 = vec![[0.0f64; 3]; ne];
        for e in 0..ne {
            kth1[e] = [-4.0 * g1[e][0], -4.0 * g1[e][1], -4.0 * g1[e][2]];
        }
        let kl1 = -self.hessian_trace_s3(&u0);

        for e in 0..ne {
            th_stage[e] = [
                0.5 * dt * kth1[e][0],
                0.5 * dt * kth1[e][1],
                0.5 * dt * kth1[e][2],
            ];
            u_stage[e] = u0[e].mul(Su2::exp_su2(th_stage[e])).normalize();
        }
        let g2 = self.gradient(&u_stage);
        let mut kth2 = vec![[0.0f64; 3]; ne];
        for e in 0..ne {
            let om = [-4.0 * g2[e][0], -4.0 * g2[e][1], -4.0 * g2[e][2]];
            kth2[e] = dexp_inv_neg(th_stage[e], om);
        }
        let kl2 = -self.hessian_trace_s3(&u_stage);

        for e in 0..ne {
            th_stage[e] = [
                0.5 * dt * kth2[e][0],
                0.5 * dt * kth2[e][1],
                0.5 * dt * kth2[e][2],
            ];
            u_stage[e] = u0[e].mul(Su2::exp_su2(th_stage[e])).normalize();
        }
        let g3 = self.gradient(&u_stage);
        let mut kth3 = vec![[0.0f64; 3]; ne];
        for e in 0..ne {
            let om = [-4.0 * g3[e][0], -4.0 * g3[e][1], -4.0 * g3[e][2]];
            kth3[e] = dexp_inv_neg(th_stage[e], om);
        }
        let kl3 = -self.hessian_trace_s3(&u_stage);

        for e in 0..ne {
            th_stage[e] = [dt * kth3[e][0], dt * kth3[e][1], dt * kth3[e][2]];
            u_stage[e] = u0[e].mul(Su2::exp_su2(th_stage[e])).normalize();
        }
        let g4 = self.gradient(&u_stage);
        let mut kth4 = vec![[0.0f64; 3]; ne];
        for e in 0..ne {
            let om = [-4.0 * g4[e][0], -4.0 * g4[e][1], -4.0 * g4[e][2]];
            kth4[e] = dexp_inv_neg(th_stage[e], om);
        }
        let kl4 = -self.hessian_trace_s3(&u_stage);

        let dt6 = dt / 6.0;
        for e in 0..ne {
            let th_fin = [
                dt6 * (kth1[e][0] + 2.0 * kth2[e][0] + 2.0 * kth3[e][0] + kth4[e][0]),
                dt6 * (kth1[e][1] + 2.0 * kth2[e][1] + 2.0 * kth3[e][1] + kth4[e][1]),
                dt6 * (kth1[e][2] + 2.0 * kth2[e][2] + 2.0 * kth3[e][2] + kth4[e][2]),
            ];
            links[e] = u0[e].mul(Su2::exp_su2(th_fin)).normalize();
        }
        *liouville_log_det += dt6 * (kl1 + 2.0 * kl2 + 2.0 * kl3 + kl4);
    }
}

fn flatten_grad(g: &[[f64; 3]]) -> Vec<f64> {
    let mut out = Vec::with_capacity(3 * g.len());
    for v in g {
        out.push(v[0]);
        out.push(v[1]);
        out.push(v[2]);
    }
    out
}

fn identity_mat(n: usize) -> Vec<f64> {
    let mut m = vec![0.0f64; n * n];
    for i in 0..n {
        m[i * n + i] = 1.0;
    }
    m
}

fn perturb_links(links: &[Su2], xi_flat: &[f64], scale: f64) -> Vec<Su2> {
    let mut out = Vec::with_capacity(links.len());
    for (e, &u) in links.iter().enumerate() {
        let step = [
            scale * xi_flat[3 * e],
            scale * xi_flat[3 * e + 1],
            scale * xi_flat[3 * e + 2],
        ];
        out.push(u.mul(Su2::exp_su2(step)).normalize());
    }
    out
}

fn perturb_single_dof(links: &[Su2], dof: usize, eps: f64) -> Vec<Su2> {
    let mut out = links.to_vec();
    let e = dof / 3;
    let a = dof % 3;
    let mut step = [0.0f64; 3];
    step[a] = eps;
    out[e] = out[e].mul(Su2::exp_su2(step)).normalize();
    out
}

/// Add s * ad_v (block-diagonal 3 x 3 per edge) to a dim x dim matrix
fn add_block_ad(dim: usize, mat: &mut [f64], v_flat: &[f64], s: f64) {
    let ne = dim / 3;
    for e in 0..ne {
        let v0 = s * v_flat[3 * e];
        let v1 = s * v_flat[3 * e + 1];
        let v2 = s * v_flat[3 * e + 2];
        let b = 3 * e;
        mat[b * dim + (b + 1)] += -v2;
        mat[b * dim + (b + 2)] += v1;
        mat[(b + 1) * dim + b] += v2;
        mat[(b + 1) * dim + (b + 2)] += -v0;
        mat[(b + 2) * dim + b] += -v1;
        mat[(b + 2) * dim + (b + 1)] += v0;
    }
}

/// Build block-diagonal ad_v matrix (dim x dim)
fn block_ad_matrix(dim: usize, v_flat: &[f64]) -> Vec<f64> {
    let mut m = vec![0.0f64; dim * dim];
    add_block_ad(dim, &mut m, v_flat, 1.0);
    m
}

/// Build exact D_4 single octahedron (6 vertices, 12 edges, 8 equilateral triangles)
/// Vertices are the 6 D_4 roots with first coordinate +1: (1, +/-1, 0, 0), (1, 0, +/-1, 0), (1, 0, 0, +/-1)
fn build_d4_octahedron() -> GaugeComplex {
    let verts: [[i32; 4]; 6] = [
        [1, 1, 0, 0],
        [1, -1, 0, 0],
        [1, 0, 1, 0],
        [1, 0, -1, 0],
        [1, 0, 0, 1],
        [1, 0, 0, -1],
    ];
    let mut edges: Vec<(usize, usize)> = Vec::new();
    let mut edge_map: HashMap<(usize, usize), usize> = HashMap::new();
    for i in 0..6 {
        for j in (i + 1)..6 {
            let dot: i32 = (0..4).map(|m| verts[i][m] * verts[j][m]).sum();
            if dot == 1 {
                let id = edges.len();
                edges.push((i, j));
                edge_map.insert((i, j), id);
            }
        }
    }
    assert_eq!(edges.len(), 12);
    let mut tris: Vec<[(usize, i8); 3]> = Vec::new();
    for i in 0..6 {
        for j in (i + 1)..6 {
            if !edge_map.contains_key(&(i, j)) {
                continue;
            }
            for k in (j + 1)..6 {
                if edge_map.contains_key(&(i, k)) && edge_map.contains_key(&(j, k)) {
                    tris.push([
                        (edge_map[&(i, j)], 1),
                        (edge_map[&(j, k)], 1),
                        (edge_map[&(i, k)], -1),
                    ]);
                }
            }
        }
    }
    assert_eq!(tris.len(), 8);
    GaugeComplex::new(6, edges, tris)
}

/// Build exact 24-cell complex (24 vertices, 96 edges, 96 equilateral triangles)
fn build_24cell_complex() -> GaugeComplex {
    let mut edges: Vec<(usize, usize)> = Vec::new();
    let mut edge_map: HashMap<(usize, usize), usize> = HashMap::new();
    for i in 0..24 {
        for j in (i + 1)..24 {
            let dot: i32 = (0..4).map(|m| D4_ROOTS[i][m] * D4_ROOTS[j][m]).sum();
            if dot == 1 {
                let id = edges.len();
                edges.push((i, j));
                edge_map.insert((i, j), id);
            }
        }
    }
    assert_eq!(edges.len(), 96);
    let mut tris: Vec<[(usize, i8); 3]> = Vec::new();
    for i in 0..24 {
        for j in (i + 1)..24 {
            if !edge_map.contains_key(&(i, j)) {
                continue;
            }
            for k in (j + 1)..24 {
                if edge_map.contains_key(&(i, k)) && edge_map.contains_key(&(j, k)) {
                    tris.push([
                        (edge_map[&(i, j)], 1),
                        (edge_map[&(j, k)], 1),
                        (edge_map[&(i, k)], -1),
                    ]);
                }
            }
        }
    }
    assert_eq!(tris.len(), 96);
    GaugeComplex::new(24, edges, tris)
}

// =================================================================================================
// 4. PART 1A: EXACT 36x36 D_4 OCTAHEDRON PUSHFORWARD HESSIAN DECOMPOSITION
// =================================================================================================

struct FlowSnapshot {
    links: Vec<Su2>,
    j_mat: Vec<f64>,
    grad_f: Vec<f64>,
    liouville_log_det: f64,
}

fn integrate_with_snapshots(
    cx: &GaugeComplex,
    u0: &[Su2],
    dt: f64,
    snap_steps: &[usize],
    with_connection: bool,
) -> Vec<FlowSnapshot> {
    let dim = cx.dim();
    let mut links = u0.to_vec();
    let mut j_mat = identity_mat(dim);
    let mut grad_f = vec![0.0f64; dim];
    let mut liouville = 0.0f64;
    let max_step = *snap_steps.last().unwrap_or(&0);
    let mut snaps = Vec::with_capacity(snap_steps.len());
    let mut next_snap_idx = 0usize;
    for step in 1..=max_step {
        cx.rk4_joint_step(
            &mut links,
            &mut j_mat,
            dim,
            Some(&mut grad_f),
            &mut liouville,
            dt,
            with_connection,
        );
        while next_snap_idx < snap_steps.len() && snap_steps[next_snap_idx] == step {
            snaps.push(FlowSnapshot {
                links: links.clone(),
                j_mat: j_mat.clone(),
                grad_f: grad_f.clone(),
                liouville_log_det: liouville,
            });
            next_snap_idx += 1;
        }
    }
    snaps
}

struct PushforwardHessResult {
    h_bare: Vec<f64>,
    h_coord: Vec<f64>,
    h_jac: Vec<f64>,
    h_total: Vec<f64>,
    grad_v: Vec<f64>,
    inv_err: f64,
    sym_err_coord: f64,
    sym_err_jac: f64,
    sym_err_total: f64,
    decomp_err: f64,
    grad_fd_err: f64,
    ln_det_j: f64,
    liouville_integral: f64,
}

fn project_sym_eigs(dim: usize, n_phys: usize, q_hor: &[f64], mat_sym: &[f64]) -> (f64, f64, f64) {
    // M_phys = Q_hor^T * mat_sym * Q_hor (n_phys x n_phys)
    let mq = mat_mul_rect(dim, dim, n_phys, mat_sym, q_hor);
    let mut m_phys = vec![0.0f64; n_phys * n_phys];
    for i in 0..n_phys {
        for j in i..n_phys {
            let mut s = 0.0f64;
            for r in 0..dim {
                s += q_hor[r * n_phys + i] * mq[r * n_phys + j];
            }
            m_phys[i * n_phys + j] = s;
            m_phys[j * n_phys + i] = s;
        }
    }
    let mut frob2 = 0.0f64;
    for &x in &m_phys {
        frob2 += x * x;
    }
    let eigs = jacobi_sym_eigs_only_vals(n_phys, &m_phys);
    (eigs[0], eigs[n_phys - 1], frob2.sqrt())
}

/// Compute exact 36x36 pushforward Hessian decomposition at all snapshot times for one octahedron config
fn compute_octa_pushforward_all_times(
    cx: &GaugeComplex,
    u0: &[Su2],
    beta: f64,
    dt: f64,
    snap_steps: &[usize],
    fd_eps: f64,
    check_wj_fd: bool,
) -> (Vec<FlowSnapshot>, Vec<PushforwardHessResult>) {
    let dim = cx.dim();
    let base_snaps = integrate_with_snapshots(cx, u0, dt, snap_steps, true);
    let g0_flat = flatten_grad(&cx.gradient(u0));
    let mut beta_g0 = vec![0.0f64; dim];
    for i in 0..dim {
        beta_g0[i] = beta * g0_flat[i];
    }
    let h0_sym = cx.exact_hessian(u0);
    let ad_g0 = block_ad_matrix(dim, &g0_flat);

    let n_snaps = snap_steps.len();
    let mut d_coord_u0 = vec![vec![0.0f64; dim * dim]; n_snaps];
    let mut d_jac_u0 = vec![vec![0.0f64; dim * dim]; n_snaps];
    let mut grad_ftot_u0_fd = vec![vec![0.0f64; dim]; n_snaps];

    for k in 0..dim {
        let up = perturb_single_dof(u0, k, fd_eps);
        let um = perturb_single_dof(u0, k, -fd_eps);
        let sp = integrate_with_snapshots(cx, &up, dt, snap_steps, true);
        let sm = integrate_with_snapshots(cx, &um, dt, snap_steps, true);
        let s0_p = cx.action(&up);
        let s0_m = cx.action(&um);
        let inv_2e = 1.0 / (2.0 * fd_eps);

        for si in 0..n_snaps {
            let lup = lu_decompose(dim, &sp[si].j_mat);
            let lum = lu_decompose(dim, &sm[si].j_mat);
            let (ld_p, sg_p) = lup.log_det_signed();
            let (ld_m, sg_m) = lum.log_det_signed();
            assert!(sg_p > 0.0 && sg_m > 0.0, "Jacobian determinant sign flip");
            let ftot_p = beta * s0_p + ld_p;
            let ftot_m = beta * s0_m + ld_m;
            grad_ftot_u0_fd[si][k] = (ftot_p - ftot_m) * inv_2e;

            // h_coord(U) = (J(U)^{-1})^T * (beta g(U_0))
            let hc_p = lup.solve_transpose(&beta_g0);
            let hc_m = lum.solve_transpose(&beta_g0);
            // h_jac(U) = (J(U)^{-1})^T * grad_F(U)
            let hj_p = lup.solve_transpose(&sp[si].grad_f);
            let hj_m = lum.solve_transpose(&sm[si].grad_f);

            for i in 0..dim {
                d_coord_u0[si][i * dim + k] = (hc_p[i] - hc_m[i]) * inv_2e;
                d_jac_u0[si][i * dim + k] = (hj_p[i] - hj_m[i]) * inv_2e;
            }
        }
    }

    let mut results = Vec::with_capacity(n_snaps);
    for si in 0..n_snaps {
        let snap = &base_snaps[si];
        let lu = lu_decompose(dim, &snap.j_mat);
        let (ln_det_j, sgn) = lu.log_det_signed();
        assert!(sgn > 0.0, "base Jacobian determinant must stay positive");
        let j_inv = lu.invert();
        let inv_err = mat_inf_err_id(dim, &snap.j_mat, &j_inv);

        // Pushforward gradients
        let g_v_0 = lu.solve_transpose(&beta_g0);
        let g_v_f = lu.solve_transpose(&snap.grad_f);
        let mut grad_v = vec![0.0f64; dim];
        for i in 0..dim {
            grad_v[i] = g_v_0[i] + g_v_f[i];
        }

        // Cross-check pushed-forward gradient against canonical FD and optional direct w_j FD
        let grad_v_canon_fd = lu.solve_transpose(&grad_ftot_u0_fd[si]);
        let mut grad_fd_err = 0.0f64;
        for i in 0..dim {
            let e = (grad_v[i] - grad_v_canon_fd[i]).abs();
            if e > grad_fd_err {
                grad_fd_err = e;
            }
        }
        if check_wj_fd && si == 2 {
            // Direct forward central FD along w_j = J(t)^{-1} e_j (zero backward integration)
            let n_steps = snap_steps[si];
            for j in [0usize, 5, 11, 18, 27, 35] {
                let mut wj = vec![0.0f64; dim];
                for r in 0..dim {
                    wj[r] = j_inv[r * dim + j];
                }
                let mut w_norm = 0.0f64;
                for &x in &wj {
                    w_norm += x * x;
                }
                let eps_w = 1e-6 / w_norm.sqrt().max(1.0);
                let mut lp = perturb_links(u0, &wj, eps_w);
                let mut lm = perturb_links(u0, &wj, -eps_w);
                let sp0 = cx.action(&lp);
                let sm0 = cx.action(&lm);
                let mut ldp = 0.0f64;
                let mut ldm = 0.0f64;
                for _ in 0..n_steps {
                    cx.rk4_field_only_step(&mut lp, &mut ldp, dt);
                    cx.rk4_field_only_step(&mut lm, &mut ldm, dt);
                }
                let fd_j = ((beta * sp0 + ldp) - (beta * sm0 + ldm)) / (2.0 * eps_w);
                let e = (grad_v[j] - fd_j).abs();
                if e > grad_fd_err {
                    grad_fd_err = e;
                }
            }
        }

        // 1. H_bare^push = (J^{-1})^T (beta H_0^{sym}) J^{-1}
        let mut beta_h0 = vec![0.0f64; dim * dim];
        for i in 0..(dim * dim) {
            beta_h0[i] = beta * h0_sym[i];
        }
        let bh0_jinv = mat_mul_rect(dim, dim, dim, &beta_h0, &j_inv);
        let mut jinv_t = vec![0.0f64; dim * dim];
        for i in 0..dim {
            for j in 0..dim {
                jinv_t[i * dim + j] = j_inv[j * dim + i];
            }
        }
        let h_bare = mat_mul_rect(dim, dim, dim, &jinv_t, &bh0_jinv);

        // 2. H_coord^push = M_coord - (beta/2) (J^{-1})^T ad_{g0} J^{-1} + (1/2) ad_{g_v_0}
        let mut h_coord = mat_mul_rect(dim, dim, dim, &d_coord_u0[si], &j_inv);
        let ad_jinv = mat_mul_rect(dim, dim, dim, &ad_g0, &j_inv);
        let pull_ad = mat_mul_rect(dim, dim, dim, &jinv_t, &ad_jinv);
        for idx in 0..(dim * dim) {
            h_coord[idx] -= 0.5 * beta * pull_ad[idx];
        }
        add_block_ad(dim, &mut h_coord, &g_v_0, 0.5);

        // 3. H_jac^push = M_jac + (1/2) ad_{g_v_f}
        let mut h_jac = mat_mul_rect(dim, dim, dim, &d_jac_u0[si], &j_inv);
        add_block_ad(dim, &mut h_jac, &g_v_f, 0.5);

        let mut h_total = vec![0.0f64; dim * dim];
        for idx in 0..(dim * dim) {
            h_total[idx] = h_bare[idx] + h_coord[idx] + h_jac[idx];
        }

        let sym_err_coord = mat_sym_err(dim, &h_coord);
        let sym_err_jac = mat_sym_err(dim, &h_jac);
        let sym_err_total = mat_sym_err(dim, &h_total);

        let h_bare_s = symmetrize_copy(dim, &h_bare);
        let h_coord_s = symmetrize_copy(dim, &h_coord);
        let h_jac_s = symmetrize_copy(dim, &h_jac);
        let h_total_s = symmetrize_copy(dim, &h_total);

        let mut decomp_err = 0.0f64;
        for idx in 0..(dim * dim) {
            let e = ((h_bare_s[idx] + h_coord_s[idx] + h_jac_s[idx]) - h_total_s[idx]).abs();
            if e > decomp_err {
                decomp_err = e;
            }
        }

        results.push(PushforwardHessResult {
            h_bare: h_bare_s,
            h_coord: h_coord_s,
            h_jac: h_jac_s,
            h_total: h_total_s,
            grad_v,
            inv_err,
            sym_err_coord,
            sym_err_jac,
            sym_err_total,
            decomp_err,
            grad_fd_err,
            ln_det_j,
            liouville_integral: snap.liouville_log_det,
        });
    }
    (base_snaps, results)
}

struct OctaConfigRow {
    s0: f64,
    st: f64,
    ln_det_j: f64,
    liouville_integral: f64,
    inv_err: f64,
    sym_err: f64,
    decomp_err: f64,
    grad_fd_err: f64,
    hor_orth_err: f64,
    bare_flowed_lam_min: f64,
    h_bare_lam_min: f64,
    h_bare_lam_max: f64,
    h_coord_lam_min: f64,
    h_coord_lam_max: f64,
    h_jac_lam_min: f64,
    h_jac_lam_max: f64,
    h_jac_frob: f64,
    h_total_lam_min: f64,
    h_total_lam_max: f64,
}

struct OctaBetaTimeRow {
    beta: f64,
    t: f64,
    configs: Vec<OctaConfigRow>,
}

fn run_part1a_octahedron(mode: RunMode) -> Vec<OctaBetaTimeRow> {
    let betas = [0.10f64, 0.25, 0.50, 0.80, 1.00, 1.25, 1.50];
    let dt = 0.0025f64;
    let snap_steps = [8usize, 20, 40, 80];
    let snap_times = [0.02f64, 0.05, 0.10, 0.20];
    let fd_eps = 1e-5f64;
    let (n_cfgs, n_burn, n_sep) = match mode {
        RunMode::Smoke => (3usize, 60usize, 15usize),
        RunMode::Full => (8usize, 200usize, 40usize),
    };

    let cx = build_d4_octahedron();
    let mut beta_configs: Vec<(usize, f64, Vec<Vec<Su2>>)> = Vec::new();
    for (bi, &beta) in betas.iter().enumerate() {
        let mut rng = DetRng::from_seed(FIXED_MC_BASE_SEED ^ ((bi as u64 + 1) * 0xA11C_0001));
        let mut links: Vec<Su2> = (0..cx.edges.len()).map(|_| rng.random_su2()).collect();
        for _ in 0..n_burn {
            cx.heatbath_sweep(&mut links, beta, &mut rng);
            cx.overrelax_sweep(&mut links);
        }
        let mut cfgs = Vec::with_capacity(n_cfgs);
        for _ in 0..n_cfgs {
            for _ in 0..n_sep {
                cx.heatbath_sweep(&mut links, beta, &mut rng);
                cx.overrelax_sweep(&mut links);
            }
            cfgs.push(links.clone());
        }
        beta_configs.push((bi, beta, cfgs));
    }

    // Parallelize over all (beta, cfg) pairs
    let mut flat_jobs: Vec<(usize, usize, f64, Vec<Su2>)> = Vec::new();
    for (bi, beta, cfgs) in beta_configs {
        for (ci, cfg) in cfgs.into_iter().enumerate() {
            flat_jobs.push((bi, ci, beta, cfg));
        }
    }

    let n_threads = thread::available_parallelism()
        .map(|n| n.get())
        .unwrap_or(4)
        .min(12)
        .min(flat_jobs.len().max(1));
    let total_jobs = flat_jobs.len();
    let chunk_size = total_jobs.div_ceil(n_threads);

    let cx_ref = &cx;
    let mut job_results: Vec<(usize, usize, Vec<OctaConfigRow>)> = thread::scope(|s| {
        let mut handles = Vec::new();
        for chunk in flat_jobs.chunks(chunk_size) {
            handles.push(s.spawn(move || {
                let mut local = Vec::with_capacity(chunk.len());
                for &(bi, ci, beta, ref cfg) in chunk {
                    let s0 = cx_ref.action(cfg);
                    let (snaps, res_vec) = compute_octa_pushforward_all_times(
                        cx_ref,
                        cfg,
                        beta,
                        dt,
                        &snap_steps,
                        fd_eps,
                        ci == 0,
                    );
                    let dim = cx_ref.dim();
                    let mut rows = Vec::with_capacity(snap_steps.len());
                    for si in 0..snap_steps.len() {
                        let st = cx_ref.action(&snaps[si].links);
                        let hb = cx_ref.horizontal_basis(&snaps[si].links);
                        assert_eq!(hb.n_phys, 18, "octahedron physical dimension must be 18 on generic non-Abelian links");
                        let mut h_v_bare = cx_ref.exact_hessian(&snaps[si].links);
                        for x in &mut h_v_bare {
                            *x *= beta;
                        }
                        let (bare_fl_min, _, _) =
                            project_sym_eigs(dim, hb.n_phys, &hb.q_hor, &h_v_bare);
                        let r = &res_vec[si];
                        let (hb_min, hb_max, _) =
                            project_sym_eigs(dim, hb.n_phys, &hb.q_hor, &r.h_bare);
                        let (hc_min, hc_max, _) =
                            project_sym_eigs(dim, hb.n_phys, &hb.q_hor, &r.h_coord);
                        let (hj_min, hj_max, hj_frob) =
                            project_sym_eigs(dim, hb.n_phys, &hb.q_hor, &r.h_jac);
                        let (ht_min, ht_max, _) =
                            project_sym_eigs(dim, hb.n_phys, &hb.q_hor, &r.h_total);
                        let sym_err = r
                            .sym_err_coord
                            .max(r.sym_err_jac)
                            .max(r.sym_err_total);
                        rows.push(OctaConfigRow {
                            s0,
                            st,
                            ln_det_j: r.ln_det_j,
                            liouville_integral: r.liouville_integral,
                            inv_err: r.inv_err,
                            sym_err,
                            decomp_err: r.decomp_err,
                            grad_fd_err: r.grad_fd_err,
                            hor_orth_err: hb.max_hor_orth_err,
                            bare_flowed_lam_min: bare_fl_min,
                            h_bare_lam_min: hb_min,
                            h_bare_lam_max: hb_max,
                            h_coord_lam_min: hc_min,
                            h_coord_lam_max: hc_max,
                            h_jac_lam_min: hj_min,
                            h_jac_lam_max: hj_max,
                            h_jac_frob: hj_frob,
                            h_total_lam_min: ht_min,
                            h_total_lam_max: ht_max,
                        });
                    }
                    local.push((bi, ci, rows));
                }
                local
            }));
        }
        let mut merged = Vec::with_capacity(total_jobs);
        for h in handles {
            merged.extend(h.join().unwrap());
        }
        merged
    });
    job_results.sort_by_key(|&(bi, ci, _)| (bi, ci));

    let mut out = Vec::with_capacity(betas.len() * snap_times.len());
    for (bi, &beta) in betas.iter().enumerate() {
        for (si, &t_val) in snap_times.iter().enumerate() {
            let mut configs = Vec::with_capacity(n_cfgs);
            for (r_bi, _, r_rows) in &job_results {
                if *r_bi == bi {
                    let c = &r_rows[si];
                    configs.push(OctaConfigRow {
                        s0: c.s0,
                        st: c.st,
                        ln_det_j: c.ln_det_j,
                        liouville_integral: c.liouville_integral,
                        inv_err: c.inv_err,
                        sym_err: c.sym_err,
                        decomp_err: c.decomp_err,
                        grad_fd_err: c.grad_fd_err,
                        hor_orth_err: c.hor_orth_err,
                        bare_flowed_lam_min: c.bare_flowed_lam_min,
                        h_bare_lam_min: c.h_bare_lam_min,
                        h_bare_lam_max: c.h_bare_lam_max,
                        h_coord_lam_min: c.h_coord_lam_min,
                        h_coord_lam_max: c.h_coord_lam_max,
                        h_jac_lam_min: c.h_jac_lam_min,
                        h_jac_lam_max: c.h_jac_lam_max,
                        h_jac_frob: c.h_jac_frob,
                        h_total_lam_min: c.h_total_lam_min,
                        h_total_lam_max: c.h_total_lam_max,
                    });
                }
            }
            out.push(OctaBetaTimeRow {
                beta,
                t: t_val,
                configs,
            });
        }
    }
    out
}

// =================================================================================================
// 5. PART 1B: EXACT 288x288 24-CELL TANGENT VARIATIONAL ODE & PHYSICAL SVD ACROSS g ~ 1
// =================================================================================================

struct Cell24FdCheck {
    beta: f64,
    t: f64,
    fd_err_with_connection: f64,
    fd_err_without_connection: f64,
}

struct Cell24ConfigRow {
    s0: f64,
    st: f64,
    n_phys: usize,
    ln_det_j: f64,
    liouville_integral: f64,
    gauge_equiv_err: f64,
    hor_orth_err: f64,
    sigma_min: f64,
    sigma_max: f64,
    kappa: f64,
    gronwall_lo: f64,
    gronwall_hi: f64,
}

struct Cell24BetaTimeRow {
    beta: f64,
    t: f64,
    configs: Vec<Cell24ConfigRow>,
}

fn check_24cell_fd_columns(
    cx: &GaugeComplex,
    u0: &[Su2],
    dt: f64,
    steps: usize,
    j_with: &[f64],
    j_without: &[f64],
) -> (f64, f64) {
    let dim = cx.dim();
    let mut v_base = u0.to_vec();
    let mut ld_base = 0.0f64;
    for _ in 0..steps {
        cx.rk4_field_only_step(&mut v_base, &mut ld_base, dt);
    }
    let eps = 1e-6f64;
    let test_cols = [0usize, 1, 2, 45, 111, 210];
    let mut max_err_with = 0.0f64;
    let mut max_err_without = 0.0f64;
    for &col in &test_cols {
        let mut vp = perturb_single_dof(u0, col, eps);
        let mut vm = perturb_single_dof(u0, col, -eps);
        let mut ldp = 0.0f64;
        let mut ldm = 0.0f64;
        for _ in 0..steps {
            cx.rk4_field_only_step(&mut vp, &mut ldp, dt);
            cx.rk4_field_only_step(&mut vm, &mut ldm, dt);
        }
        for e in 0..cx.edges.len() {
            let xip = v_base[e].dag().mul(vp[e]).log_su2();
            let xim = v_base[e].dag().mul(vm[e]).log_su2();
            for a in 0..3 {
                let row = 3 * e + a;
                let fd_val = (xip[a] - xim[a]) / (2.0 * eps);
                let ew = (j_with[row * dim + col] - fd_val).abs();
                let ewo = (j_without[row * dim + col] - fd_val).abs();
                if ew > max_err_with {
                    max_err_with = ew;
                }
                if ewo > max_err_without {
                    max_err_without = ewo;
                }
            }
        }
    }
    (max_err_with, max_err_without)
}

fn run_part1b_cell24(mode: RunMode) -> (Vec<Cell24FdCheck>, Vec<Cell24BetaTimeRow>) {
    let betas = [0.05f64, 0.10, 0.25, 0.50, 0.80, 1.00, 1.25, 1.50];
    let dt = 0.00125f64;
    let snap_steps = [40usize, 120];
    let snap_times = [0.05f64, 0.15];
    let (n_cfgs, n_burn, n_sep) = match mode {
        RunMode::Smoke => (4usize, 60usize, 15usize),
        RunMode::Full => (16usize, 200usize, 30usize),
    };

    let cx = build_24cell_complex();
    let mut flat_jobs: Vec<(usize, usize, f64, Vec<Su2>)> = Vec::new();
    for (bi, &beta) in betas.iter().enumerate() {
        let mut rng = DetRng::from_seed(FIXED_MC_BASE_SEED ^ ((bi as u64 + 1) * 0x24C4_B101));
        let mut links: Vec<Su2> = (0..cx.edges.len()).map(|_| rng.random_su2()).collect();
        for _ in 0..n_burn {
            cx.heatbath_sweep(&mut links, beta, &mut rng);
            cx.overrelax_sweep(&mut links);
        }
        for ci in 0..n_cfgs {
            for _ in 0..n_sep {
                cx.heatbath_sweep(&mut links, beta, &mut rng);
                cx.overrelax_sweep(&mut links);
            }
            flat_jobs.push((bi, ci, beta, links.clone()));
        }
    }

    let n_threads = thread::available_parallelism()
        .map(|n| n.get())
        .unwrap_or(4)
        .min(12)
        .min(flat_jobs.len().max(1));

    let cx_ref = &cx;
    let total_jobs = flat_jobs.len();
    let chunk_size = total_jobs.div_ceil(n_threads);

    let mut all_job_out: Vec<(usize, usize, Vec<Cell24ConfigRow>, Vec<Cell24FdCheck>)> =
        thread::scope(|s| {
            let mut handles = Vec::new();
            for chunk in flat_jobs.chunks(chunk_size) {
                handles.push(s.spawn(move || {
                    let dim = cx_ref.dim();
                    let mut local_out = Vec::with_capacity(chunk.len());
                    for &(bi, ci, beta, ref cfg) in chunk {
                        let s0 = cx_ref.action(cfg);
                        let hb0 = cx_ref.horizontal_basis(cfg);
                        let mut links = cfg.clone();
                        let mut j_mat = identity_mat(dim);
                        let mut liouville = 0.0f64;

                        // Also integrate a no-connection control for FD check on ci == 0 at beta = 0.50, 1.25
                        let do_fd_check = ci == 0 && ((beta - 0.50).abs() < 1e-9 || (beta - 1.25).abs() < 1e-9);
                        let mut links_nc = if do_fd_check { cfg.clone() } else { Vec::new() };
                        let mut j_nc = if do_fd_check { identity_mat(dim) } else { Vec::new() };
                        let mut liouv_nc = 0.0f64;

                        let (mut prev_lmin, mut prev_lmax) = cx_ref.lanczos_extremal_eigs_hess(&links);
                        let mut int_lmin = 0.0f64;
                        let mut int_lmax = 0.0f64;

                        let mut snap_rows = Vec::with_capacity(snap_steps.len());
                        let mut fd_checks = Vec::new();
                        let mut snap_idx = 0usize;
                        let max_step = *snap_steps.last().unwrap();

                        for step in 1..=max_step {
                            cx_ref.rk4_joint_step(
                                &mut links,
                                &mut j_mat,
                                dim,
                                None,
                                &mut liouville,
                                dt,
                                true,
                            );
                            if do_fd_check {
                                cx_ref.rk4_joint_step(
                                    &mut links_nc,
                                    &mut j_nc,
                                    dim,
                                    None,
                                    &mut liouv_nc,
                                    dt,
                                    false,
                                );
                            }
                            let (cur_lmin, cur_lmax) = cx_ref.lanczos_extremal_eigs_hess(&links);
                            int_lmin += 0.5 * dt * (prev_lmin + cur_lmin);
                            int_lmax += 0.5 * dt * (prev_lmax + cur_lmax);
                            prev_lmin = cur_lmin;
                            prev_lmax = cur_lmax;

                            if snap_idx < snap_steps.len() && step == snap_steps[snap_idx] {
                                let t_val = snap_times[snap_idx];
                                let st = cx_ref.action(&links);
                                let lu = lu_decompose(dim, &j_mat);
                                let (ln_det_j, sgn) = lu.log_det_signed();
                                assert!(sgn > 0.0, "24-cell Jacobian det must stay positive");

                                let hbv = cx_ref.horizontal_basis(&links);
                                assert_eq!(
                                    hb0.n_phys, hbv.n_phys,
                                    "physical horizontal dimension must match across flow"
                                );
                                let n_phys = hbv.n_phys;

                                // Verify gauge equivariance ||Q_hor(V)^T J(t) U_vert(U_0)||_inf
                                let ju_vert = mat_mul_rect(dim, dim, hb0.rank_g, &j_mat, &hb0.u_vert);
                                let mut gauge_equiv_err = 0.0f64;
                                for a in 0..n_phys {
                                    for b in 0..hb0.rank_g {
                                        let mut sum = 0.0f64;
                                        for r in 0..dim {
                                            sum += hbv.q_hor[r * n_phys + a] * ju_vert[r * hb0.rank_g + b];
                                        }
                                        if sum.abs() > gauge_equiv_err {
                                            gauge_equiv_err = sum.abs();
                                        }
                                    }
                                }

                                // J_phys = Q_hor(V)^T * J(t) * Q_hor(U_0)
                                let jq0 = mat_mul_rect(dim, dim, n_phys, &j_mat, &hb0.q_hor);
                                let mut j_phys = vec![0.0f64; n_phys * n_phys];
                                for i in 0..n_phys {
                                    for j in 0..n_phys {
                                        let mut sum = 0.0f64;
                                        for r in 0..dim {
                                            sum += hbv.q_hor[r * n_phys + i] * jq0[r * n_phys + j];
                                        }
                                        j_phys[i * n_phys + j] = sum;
                                    }
                                }

                                let (sigma_min, sigma_max) = extremal_singular_values(n_phys, &j_phys);
                                let kappa = sigma_max / sigma_min;
                                let gronwall_lo = (-4.0 * int_lmax).exp();
                                let gronwall_hi = (-4.0 * int_lmin).exp();

                                snap_rows.push(Cell24ConfigRow {
                                    s0,
                                    st,
                                    n_phys,
                                    ln_det_j,
                                    liouville_integral: liouville,
                                    gauge_equiv_err,
                                    hor_orth_err: hb0.max_hor_orth_err.max(hbv.max_hor_orth_err),
                                    sigma_min,
                                    sigma_max,
                                    kappa,
                                    gronwall_lo,
                                    gronwall_hi,
                                });

                                if do_fd_check {
                                    let (ew, ewo) = check_24cell_fd_columns(
                                        cx_ref,
                                        cfg,
                                        dt,
                                        step,
                                        &j_mat,
                                        &j_nc,
                                    );
                                    fd_checks.push(Cell24FdCheck {
                                        beta,
                                        t: t_val,
                                        fd_err_with_connection: ew,
                                        fd_err_without_connection: ewo,
                                    });
                                }
                                snap_idx += 1;
                            }
                        }
                        local_out.push((bi, ci, snap_rows, fd_checks));
                    }
                    local_out
                }));
            }
            let mut merged = Vec::with_capacity(total_jobs);
            for h in handles {
                merged.extend(h.join().unwrap());
            }
            merged
        });

    all_job_out.sort_by_key(|&(bi, ci, _, _)| (bi, ci));
    let mut fd_checks_all = Vec::new();
    for (_, _, _, fds) in &all_job_out {
        for fd in fds {
            fd_checks_all.push(Cell24FdCheck {
                beta: fd.beta,
                t: fd.t,
                fd_err_with_connection: fd.fd_err_with_connection,
                fd_err_without_connection: fd.fd_err_without_connection,
            });
        }
    }

    let mut rows_out = Vec::with_capacity(betas.len() * snap_times.len());
    for (bi, &beta) in betas.iter().enumerate() {
        for (si, &t_val) in snap_times.iter().enumerate() {
            let mut configs = Vec::with_capacity(n_cfgs);
            for (r_bi, _, r_snaps, _) in &all_job_out {
                if *r_bi == bi {
                    let c = &r_snaps[si];
                    configs.push(Cell24ConfigRow {
                        s0: c.s0,
                        st: c.st,
                        n_phys: c.n_phys,
                        ln_det_j: c.ln_det_j,
                        liouville_integral: c.liouville_integral,
                        gauge_equiv_err: c.gauge_equiv_err,
                        hor_orth_err: c.hor_orth_err,
                        sigma_min: c.sigma_min,
                        sigma_max: c.sigma_max,
                        kappa: c.kappa,
                        gronwall_lo: c.gronwall_lo,
                        gronwall_hi: c.gronwall_hi,
                    });
                }
            }
            rows_out.push(Cell24BetaTimeRow {
                beta,
                t: t_val,
                configs,
            });
        }
    }
    (fd_checks_all, rows_out)
}

// =================================================================================================
// 6. PART 2: ZERO-PRNG EXACT S^3 VS U(1) POLCHINSKI-HJB SPECTRAL HEAT-KERNEL EVOLUTION
// =================================================================================================

const J_MAX: usize = 64;
const N_GRID: usize = 257;

/// Exact modified Bessel function I_n(x) via converging power series (exact to machine precision)
fn bessel_i(n: usize, x: f64) -> f64 {
    let half = 0.5 * x;
    let h2 = half * half;
    let mut term = 1.0f64;
    for k in 1..=n {
        term *= half / (k as f64);
    }
    let mut sum = term;
    for m in 1..=80 {
        term *= h2 / ((m as f64) * ((n + m) as f64));
        sum += term;
        if term <= 1e-16 * sum.abs() {
            break;
        }
    }
    sum
}

/// Exact S^3 Peter-Weyl coefficient c_j(beta) = 2 (j + 1) I_{j+1}(beta) / beta
fn s3_pw_coeff(j: usize, beta: f64) -> f64 {
    if beta.abs() < 1e-15 {
        return if j == 0 { 1.0 } else { 0.0 };
    }
    2.0 * ((j + 1) as f64) * bessel_i(j + 1, beta) / beta
}

struct S3Eval {
    u: f64,
    v: f64,
    v1: f64,
    v2: f64,
    trans_hess: f64,
    lap_v: f64,
    dv_dt: f64,
    pde_err: f64,
}

/// Evaluate exact S^3 heat-kernel solution u(t, theta) = sum_{j=0}^{J_max} c_j exp(-(t/2) j(j+2)) U_j(cos theta)
/// and V_t = -ln u using exact 3-term Chebyshev-U recurrence (zero pole singularity at theta = 0 or pi)
fn eval_s3_hjb(coeffs: &[f64], t: f64, theta: f64) -> S3Eval {
    let x = theta.cos();
    let s = theta.sin();
    let s2 = s * s;

    let mut u_prev2 = 0.0f64;
    let mut u_prev1 = 1.0f64;
    let mut du_prev2 = 0.0f64;
    let mut du_prev1 = 0.0f64;
    let mut d2u_prev2 = 0.0f64;
    let mut d2u_prev1 = 0.0f64;

    let mut u_val = 0.0f64;
    let mut u_x = 0.0f64;
    let mut u_xx = 0.0f64;
    let mut du_dt = 0.0f64;

    for (j, &cj) in coeffs.iter().enumerate() {
        let (uj, duj, d2uj) = if j == 0 {
            (1.0, 0.0, 0.0)
        } else if j == 1 {
            (2.0 * x, 2.0, 0.0)
        } else {
            let uk = 2.0 * x * u_prev1 - u_prev2;
            let duk = 2.0 * u_prev1 + 2.0 * x * du_prev1 - du_prev2;
            let d2uk = 4.0 * du_prev1 + 2.0 * x * d2u_prev1 - d2u_prev2;
            (uk, duk, d2uk)
        };
        if j >= 1 {
            u_prev2 = u_prev1;
            u_prev1 = uj;
            du_prev2 = du_prev1;
            du_prev1 = duj;
            d2u_prev2 = d2u_prev1;
            d2u_prev1 = d2uj;
        }
        let eig = (j * (j + 2)) as f64;
        let w = cj * (-0.5 * t * eig).exp();
        u_val += w * uj;
        u_x += w * duj;
        u_xx += w * d2uj;
        du_dt += -0.5 * eig * w * uj;
    }

    // Exact derivatives wrt theta (zero pole singularity):
    // u_theta = -sin(theta) * u_x
    // u_theta_theta = -cos(theta) * u_x + sin^2(theta) * u_xx
    // cot(theta) * V'(theta) = cos(theta) * (u_x / u)
    let u_th = -s * u_x;
    let u_thth = -x * u_x + s2 * u_xx;
    let v = -u_val.ln();
    let v1 = -u_th / u_val;
    let v2 = -u_thth / u_val + v1 * v1;
    let trans_hess = x * (u_x / u_val);
    let lap_v = v2 + 2.0 * trans_hess;
    let dv_dt = -du_dt / u_val;
    let rhs = 0.5 * lap_v - 0.5 * v1 * v1;
    let pde_err = (dv_dt - rhs).abs();

    S3Eval {
        u: u_val,
        v,
        v1,
        v2,
        trans_hess,
        lap_v,
        dv_dt,
        pde_err,
    }
}

struct U1Eval {
    u: f64,
    v: f64,
    v2: f64,
    pde_err: f64,
}

fn eval_u1_hjb(bessels: &[f64], t: f64, theta: f64) -> U1Eval {
    let mut u_val = bessels[0];
    let mut u_th = 0.0f64;
    let mut u_thth = 0.0f64;
    let mut du_dt = 0.0f64;
    for (n, &in_val) in bessels.iter().enumerate().skip(1) {
        let nf = n as f64;
        let n2 = nf * nf;
        let w = 2.0 * in_val * (-0.5 * t * n2).exp();
        let nt = nf * theta;
        let c = nt.cos();
        let s = nt.sin();
        u_val += w * c;
        u_th += -w * nf * s;
        u_thth += -w * n2 * c;
        du_dt += -0.5 * n2 * w * c;
    }
    let v = -u_val.ln();
    let v1 = -u_th / u_val;
    let v2 = -u_thth / u_val + v1 * v1;
    let dv_dt = -du_dt / u_val;
    let pde_err = (dv_dt - (0.5 * v2 - 0.5 * v1 * v1)).abs();
    U1Eval {
        u: u_val,
        v,
        v2,
        pde_err,
    }
}

fn s3_min_ric_plus_v2(coeffs: &[f64], t: f64) -> (f64, f64, f64) {
    let mut min_rad = f64::INFINITY;
    let mut min_full = f64::INFINITY;
    let mut max_pde = 0.0f64;
    for k in 0..N_GRID {
        let theta = PI * (k as f64) / ((N_GRID - 1) as f64);
        let ev = eval_s3_hjb(coeffs, t, theta);
        let rad = 2.0 + ev.v2;
        let full = rad.min(2.0 + ev.trans_hess);
        if rad < min_rad {
            min_rad = rad;
        }
        if full < min_full {
            min_full = full;
        }
        if ev.pde_err > max_pde {
            max_pde = ev.pde_err;
        }
    }
    (min_rad, min_full, max_pde)
}

fn find_s3_t_pos(coeffs: &[f64]) -> f64 {
    // Scan a dense grid on [0, 1] without short-circuiting on t = 0 so interior negative lobes
    // (such as beta = 2.0 where 2 + V_0''(pi) = 0 has initial slope d/dt V_t''(pi)|_0 = -1.0)
    // are always detected before bisecting the final zero crossing of min_theta(2 + V_t'', 2 + cot V_t').
    let mut scan_ts = Vec::with_capacity(104);
    scan_ts.push(0.0f64);
    scan_ts.push(0.002f64);
    scan_ts.push(0.005f64);
    for k in 1..=100 {
        scan_ts.push(0.01 * (k as f64));
    }

    let mut last_neg_idx: Option<usize> = None;
    for (idx, &t) in scan_ts.iter().enumerate() {
        let (_, min_full, _) = s3_min_ric_plus_v2(coeffs, t);
        if min_full < -1e-12 {
            last_neg_idx = Some(idx);
        }
    }

    let Some(neg_idx) = last_neg_idx else {
        return 0.0;
    };

    let mut lo = scan_ts[neg_idx];
    let mut hi = if neg_idx + 1 < scan_ts.len() {
        scan_ts[neg_idx + 1]
    } else {
        let mut h = 2.0f64;
        while s3_min_ric_plus_v2(coeffs, h).1 < 0.0 && h < 100.0 {
            lo = h;
            h *= 2.0;
        }
        h
    };
    while s3_min_ric_plus_v2(coeffs, hi).1 < 0.0 && hi < 100.0 {
        lo = hi;
        hi *= 2.0;
    }

    for _ in 0..64 {
        let mid = 0.5 * (lo + hi);
        if s3_min_ric_plus_v2(coeffs, mid).1 < 0.0 {
            lo = mid;
        } else {
            hi = mid;
        }
    }
    0.5 * (lo + hi)
}

struct PolchinskiBetaSummary {
    beta: f64,
    s3_t_pos: f64,
    d4_t_stall: Option<f64>,
    s3_min_ric_plus_v2_t0: f64,
    s3_min_ric_plus_v2_t100: f64,
    u1_min_ric_plus_v2_t0: f64,
    u1_min_ric_plus_v2_t100: f64,
}

struct PolchinskiGridRow {
    beta: f64,
    t: f64,
    s3_hjb_pde_err: f64,
    u1_hjb_pde_err: f64,
    s3_min_ric_plus_v2: f64,
    s3_min_full_be_curv: f64,
    u1_min_ric_plus_v2: f64,
    s3_v_at_0: f64,
    s3_v_at_pi: f64,
    s3_v2_at_pi: f64,
    u1_v2_at_pi: f64,
}

struct PolchinskiSpotCheck {
    beta: f64,
    t: f64,
    theta: f64,
    s3_v: f64,
    s3_v1: f64,
    s3_v2: f64,
    s3_lap_v: f64,
    s3_dv_dt: f64,
    u1_v: f64,
    u1_v2: f64,
}

struct Part2Result {
    max_s3_t0_recon_err: f64,
    max_u1_t0_recon_err: f64,
    max_s3_hjb_pde_err: f64,
    max_u1_hjb_pde_err: f64,
    beta_summaries: Vec<PolchinskiBetaSummary>,
    grid_rows: Vec<PolchinskiGridRow>,
    spot_checks: Vec<PolchinskiSpotCheck>,
}

fn run_part2_polchinski_hjb() -> Part2Result {
    let betas = [
        0.05f64,
        1.0 / 12.0,
        0.25,
        0.50,
        0.80,
        1.00,
        1.25,
        1.50,
        2.00,
        3.00,
        4.00,
    ];
    let times = [0.0f64, 0.01, 0.05, 0.10, 0.25, 0.50, 1.00];

    let mut max_s3_recon = 0.0f64;
    let mut max_u1_recon = 0.0f64;
    let mut max_s3_pde = 0.0f64;
    let mut max_u1_pde = 0.0f64;
    let mut beta_summaries = Vec::with_capacity(betas.len());
    let mut grid_rows = Vec::with_capacity(betas.len() * times.len());
    let mut spot_checks = Vec::new();

    for &beta in &betas {
        let coeffs: Vec<f64> = (0..=J_MAX).map(|j| s3_pw_coeff(j, beta)).collect();
        let bessels: Vec<f64> = (0..=J_MAX).map(|n| bessel_i(n, beta)).collect();

        // Verify exact t = 0 reconstruction across grid
        for k in 0..N_GRID {
            let theta = PI * (k as f64) / ((N_GRID - 1) as f64);
            let target = (beta * theta.cos()).exp();
            let ev_s3 = eval_s3_hjb(&coeffs, 0.0, theta);
            let ev_u1 = eval_u1_hjb(&bessels, 0.0, theta);
            let e3 = (ev_s3.u - target).abs() / target.max(1.0);
            let e1 = (ev_u1.u - target).abs() / target.max(1.0);
            if e3 > max_s3_recon {
                max_s3_recon = e3;
            }
            if e1 > max_u1_recon {
                max_u1_recon = e1;
            }
        }

        let s3_t_pos = find_s3_t_pos(&coeffs);
        let d4_t_stall = if beta > (1.0 / 12.0) + 1e-12 {
            Some(1.0 / (24.0 * beta - 2.0))
        } else {
            None
        };

        let mut s3_m0 = 0.0f64;
        let mut s3_m100 = 0.0f64;
        let mut u1_m0 = 0.0f64;
        let mut u1_m100 = 0.0f64;

        for &t in &times {
            let (s3_min_rad_spec, s3_min_full_spec, s3_pde_t) = s3_min_ric_plus_v2(&coeffs, t);
            let mut u1_min_rad_spec = f64::INFINITY;
            let mut u1_pde_t = 0.0f64;
            for k in 0..N_GRID {
                let theta = PI * (k as f64) / ((N_GRID - 1) as f64);
                let ev_u1 = eval_u1_hjb(&bessels, t, theta);
                if ev_u1.v2 < u1_min_rad_spec {
                    u1_min_rad_spec = ev_u1.v2;
                }
                if ev_u1.pde_err > u1_pde_t {
                    u1_pde_t = ev_u1.pde_err;
                }
            }
            if s3_pde_t > max_s3_pde {
                max_s3_pde = s3_pde_t;
            }
            if u1_pde_t > max_u1_pde {
                max_u1_pde = u1_pde_t;
            }

            let (s3_min_rad, s3_min_full, u1_min_rad, s3_v_at_0, s3_v_at_pi, s3_v2_at_pi, u1_v2_at_pi) =
                if t == 0.0 {
                    // Verify spectral series matches exact V_0(theta) = -beta cos(theta) at t = 0
                    // while reporting exact closed-form initial curvature (so 2 + V_0''(pi) = 0.0
                    // identically at beta = 2.0 with zero floating-point cancellation residue).
                    assert!(
                        (s3_min_rad_spec - (2.0 - beta)).abs() < 1e-12
                            && (s3_min_full_spec - (2.0 - beta)).abs() < 1e-12
                            && (u1_min_rad_spec - (-beta)).abs() < 1e-12,
                        "spectral t=0 curvature deviated from exact V_0(theta) = -beta cos(theta)"
                    );
                    (2.0 - beta, 2.0 - beta, -beta, -beta, beta, -beta, -beta)
                } else {
                    let ev_s3_0 = eval_s3_hjb(&coeffs, t, 0.0);
                    let ev_s3_pi = eval_s3_hjb(&coeffs, t, PI);
                    let ev_u1_pi = eval_u1_hjb(&bessels, t, PI);
                    (
                        s3_min_rad_spec,
                        s3_min_full_spec,
                        u1_min_rad_spec,
                        ev_s3_0.v,
                        ev_s3_pi.v,
                        ev_s3_pi.v2,
                        ev_u1_pi.v2,
                    )
                };

            if t == 0.0 {
                s3_m0 = s3_min_rad;
                u1_m0 = u1_min_rad;
            }
            if (t - 1.0).abs() < 1e-12 {
                s3_m100 = s3_min_rad;
                u1_m100 = u1_min_rad;
            }

            grid_rows.push(PolchinskiGridRow {
                beta,
                t,
                s3_hjb_pde_err: s3_pde_t,
                u1_hjb_pde_err: u1_pde_t,
                s3_min_ric_plus_v2: s3_min_rad,
                s3_min_full_be_curv: s3_min_full,
                u1_min_ric_plus_v2: u1_min_rad,
                s3_v_at_0,
                s3_v_at_pi,
                s3_v2_at_pi,
                u1_v2_at_pi,
            });
        }

        beta_summaries.push(PolchinskiBetaSummary {
            beta,
            s3_t_pos,
            d4_t_stall,
            s3_min_ric_plus_v2_t0: s3_m0,
            s3_min_ric_plus_v2_t100: s3_m100,
            u1_min_ric_plus_v2_t0: u1_m0,
            u1_min_ric_plus_v2_t100: u1_m100,
        });

        // Export exact spot checks at beta = 1/12 and beta = 1.25 for independent TS verification
        if (beta - 1.0 / 12.0).abs() < 1e-12 || (beta - 1.25).abs() < 1e-12 {
            for &t in &[0.05f64, 0.25] {
                for &theta in &[0.0f64, PI / 3.0, PI / 2.0, 2.0 * PI / 3.0, PI] {
                    let s3 = eval_s3_hjb(&coeffs, t, theta);
                    let u1 = eval_u1_hjb(&bessels, t, theta);
                    spot_checks.push(PolchinskiSpotCheck {
                        beta,
                        t,
                        theta,
                        s3_v: s3.v,
                        s3_v1: s3.v1,
                        s3_v2: s3.v2,
                        s3_lap_v: s3.lap_v,
                        s3_dv_dt: s3.dv_dt,
                        u1_v: u1.v,
                        u1_v2: u1.v2,
                    });
                }
            }
        }
    }

    Part2Result {
        max_s3_t0_recon_err: max_s3_recon,
        max_u1_t0_recon_err: max_u1_recon,
        max_s3_hjb_pde_err: max_s3_pde,
        max_u1_hjb_pde_err: max_u1_pde,
        beta_summaries,
        grid_rows,
        spot_checks,
    }
}

// =================================================================================================
// 7. BUILT-IN SELF-TESTS (EXACT DERIVATIVE, TANGENT ODE, SCALAR 2ND-DIFF, LANCZOS, HJB PDE)
// =================================================================================================

struct SelfTestsResult {
    all_passed: bool,
    grad_deriv_vs_fd_err: f64,
    octa_j_fd_err_with_conn: f64,
    octa_j_fd_err_without_conn: f64,
    octa_liouville_err: f64,
    octa_hess_decomp_err: f64,
    octa_hess_sym_err: f64,
    octa_hess_scalar_fd_err: f64,
    cell24_lanczos_vs_jacobi_err: f64,
    s3_hjb_pde_max_err: f64,
    u1_hjb_pde_max_err: f64,
    s3_t0_recon_err: f64,
    u1_t0_recon_err: f64,
}

fn run_self_tests() -> SelfTestsResult {
    let octa = build_d4_octahedron();
    let dim = octa.dim();
    let mut rng = DetRng::from_seed(FIXED_MC_BASE_SEED ^ 0x5E1F_7E57);
    let u0: Vec<Su2> = (0..octa.edges.len()).map(|_| rng.random_su2()).collect();

    // 1. Verify D_xi g = Hess_xi^{sym} - (1/2) ad_g against central FD (< 1e-9)
    let g0 = flatten_grad(&octa.gradient(&u0));
    let mut dg_analytic = octa.exact_hessian(&u0);
    add_block_ad(dim, &mut dg_analytic, &g0, -0.5);
    let eps_g = 1e-6f64;
    let mut grad_deriv_vs_fd_err = 0.0f64;
    for j in 0..dim {
        let gp = flatten_grad(&octa.gradient(&perturb_single_dof(&u0, j, eps_g)));
        let gm = flatten_grad(&octa.gradient(&perturb_single_dof(&u0, j, -eps_g)));
        for i in 0..dim {
            let fd = (gp[i] - gm[i]) / (2.0 * eps_g);
            let e = (dg_analytic[i * dim + j] - fd).abs();
            if e > grad_deriv_vs_fd_err {
                grad_deriv_vs_fd_err = e;
            }
        }
    }

    // 2. Verify RK4 tangent ODE J(t) with -2 ad_g vs direct FD (< 1e-7) and failure without -2 ad_g
    let dt = 0.002f64;
    let steps = 40usize;
    let mut v_with = u0.clone();
    let mut j_with = identity_mat(dim);
    let mut liouv_with = 0.0f64;
    let mut v_without = u0.clone();
    let mut j_without = identity_mat(dim);
    let mut liouv_without = 0.0f64;
    for _ in 0..steps {
        octa.rk4_joint_step(&mut v_with, &mut j_with, dim, None, &mut liouv_with, dt, true);
        octa.rk4_joint_step(&mut v_without, &mut j_without, dim, None, &mut liouv_without, dt, false);
    }
    let (ln_det_j, sgn) = lu_decompose(dim, &j_with).log_det_signed();
    assert!(sgn > 0.0);
    let octa_liouville_err = (ln_det_j - liouv_with).abs();

    let eps_j = 1e-6f64;
    let mut octa_j_fd_err_with_conn = 0.0f64;
    let mut octa_j_fd_err_without_conn = 0.0f64;
    for col in 0..dim {
        let mut vp = perturb_single_dof(&u0, col, eps_j);
        let mut vm = perturb_single_dof(&u0, col, -eps_j);
        let mut ldp = 0.0f64;
        let mut ldm = 0.0f64;
        for _ in 0..steps {
            octa.rk4_field_only_step(&mut vp, &mut ldp, dt);
            octa.rk4_field_only_step(&mut vm, &mut ldm, dt);
        }
        for e in 0..octa.edges.len() {
            let xip = v_with[e].dag().mul(vp[e]).log_su2();
            let xim = v_with[e].dag().mul(vm[e]).log_su2();
            for a in 0..3 {
                let row = 3 * e + a;
                let fd = (xip[a] - xim[a]) / (2.0 * eps_j);
                let ew = (j_with[row * dim + col] - fd).abs();
                let ewo = (j_without[row * dim + col] - fd).abs();
                if ew > octa_j_fd_err_with_conn {
                    octa_j_fd_err_with_conn = ew;
                }
                if ewo > octa_j_fd_err_without_conn {
                    octa_j_fd_err_without_conn = ewo;
                }
            }
        }
    }

    // 3. Verify pushforward Hessian symmetry, decomposition, and independent scalar 2nd-diff along w = J^{-1} v
    let beta_t = 0.75f64;
    let (snaps, res_vec) =
        compute_octa_pushforward_all_times(&octa, &u0, beta_t, 0.0025, &[24], 1e-5, false);
    let r = &res_vec[0];
    let snap = &snaps[0];
    let octa_hess_decomp_err = r.decomp_err;
    let octa_hess_sym_err = r.sym_err_coord.max(r.sym_err_jac).max(r.sym_err_total);

    let lu_snap = lu_decompose(dim, &snap.j_mat);
    let mut v_dir = vec![0.0f64; dim];
    let mut vn2 = 0.0f64;
    for i in 0..dim {
        let val = ((i as f64) * 0.73 + 0.21).sin();
        v_dir[i] = val;
        vn2 += val * val;
    }
    let inv_vn = 1.0 / vn2.sqrt();
    for x in &mut v_dir {
        *x *= inv_vn;
    }
    let w_dir = lu_snap.solve(&v_dir);
    let eps2 = 2e-4f64;
    let u0_p = perturb_links(&u0, &w_dir, eps2);
    let u0_m = perturb_links(&u0, &w_dir, -eps2);
    let f0 = beta_t * octa.action(&u0) + snap.liouville_log_det;
    let mut vp2 = u0_p.clone();
    let mut vm2 = u0_m.clone();
    let mut ldp2 = 0.0f64;
    let mut ldm2 = 0.0f64;
    for _ in 0..24 {
        octa.rk4_field_only_step(&mut vp2, &mut ldp2, 0.0025);
        octa.rk4_field_only_step(&mut vm2, &mut ldm2, 0.0025);
    }
    let fp2 = beta_t * octa.action(&u0_p) + ldp2;
    let fm2 = beta_t * octa.action(&u0_m) + ldm2;
    let mut c_dot_grad = 0.0f64;
    for e in 0..octa.edges.len() {
        let xip = snap.links[e].dag().mul(vp2[e]).log_su2();
        let xim = snap.links[e].dag().mul(vm2[e]).log_su2();
        for a in 0..3 {
            let c_ea = (xip[a] + xim[a]) / (eps2 * eps2);
            c_dot_grad += c_ea * r.grad_v[3 * e + a];
        }
    }
    let scalar_d2 = (fp2 - 2.0 * f0 + fm2) / (eps2 * eps2) - c_dot_grad;
    let mut mat_d2 = 0.0f64;
    for i in 0..dim {
        for j in 0..dim {
            mat_d2 += v_dir[i] * r.h_total[i * dim + j] * v_dir[j];
        }
    }
    let octa_hess_scalar_fd_err = (scalar_d2 - mat_d2).abs();

    // 4. Verify 24-cell Lanczos extremal eigenvalues match dense 288x288 Jacobi (< 1e-10)
    let c24 = build_24cell_complex();
    let u24: Vec<Su2> = (0..c24.edges.len()).map(|_| rng.random_su2()).collect();
    let (lan_min, lan_max) = c24.lanczos_extremal_eigs_hess(&u24);
    let h24 = c24.exact_hessian(&u24);
    let jac24 = jacobi_sym_eigs_only_vals(c24.dim(), &h24);
    let cell24_lanczos_vs_jacobi_err =
        (lan_min - jac24[0]).abs().max((lan_max - jac24[jac24.len() - 1]).abs());

    // 5. Verify S^3 and U(1) Polchinski-HJB PDE residuals & t = 0 reconstruction
    let p2_check = run_part2_polchinski_hjb();

    let all_passed = grad_deriv_vs_fd_err < 1e-9
        && octa_j_fd_err_with_conn < 1e-7
        && octa_j_fd_err_without_conn > 1e-2
        && octa_liouville_err < 1e-10
        && octa_hess_decomp_err < 1e-12
        && octa_hess_sym_err < 1e-6
        && octa_hess_scalar_fd_err < 1e-4
        && cell24_lanczos_vs_jacobi_err < 1e-8
        && p2_check.max_s3_hjb_pde_err < 1e-10
        && p2_check.max_u1_hjb_pde_err < 1e-10
        && p2_check.max_s3_t0_recon_err < 1e-13
        && p2_check.max_u1_t0_recon_err < 1e-13;

    SelfTestsResult {
        all_passed,
        grad_deriv_vs_fd_err,
        octa_j_fd_err_with_conn,
        octa_j_fd_err_without_conn,
        octa_liouville_err,
        octa_hess_decomp_err,
        octa_hess_sym_err,
        octa_hess_scalar_fd_err,
        cell24_lanczos_vs_jacobi_err,
        s3_hjb_pde_max_err: p2_check.max_s3_hjb_pde_err,
        u1_hjb_pde_max_err: p2_check.max_u1_hjb_pde_err,
        s3_t0_recon_err: p2_check.max_s3_t0_recon_err,
        u1_t0_recon_err: p2_check.max_u1_t0_recon_err,
    }
}

// =================================================================================================
// 8. JSON SERIALIZATION & MAIN
// =================================================================================================

fn format_json(
    mode: RunMode,
    threads: usize,
    elapsed_sec: f64,
    st: &SelfTestsResult,
    p1a: &[OctaBetaTimeRow],
    p1b_fds: &[Cell24FdCheck],
    p1b: &[Cell24BetaTimeRow],
    p2: &Part2Result,
) -> String {
    let mut s = String::with_capacity(256 * 1024);
    s.push_str("{\n");
    s.push_str("  \"schema\": \"vibe.wilson_flow_jacobian_polchinski.v1\",\n");
    s.push_str(&format!("  \"mode\": \"{}\",\n", mode.as_str()));
    s.push_str(&format!("  \"threads\": {},\n", threads));
    s.push_str(&format!("  \"total_elapsed_sec\": {},\n", fmt_f64(elapsed_sec)));

    // self_tests
    s.push_str("  \"self_tests\": {\n");
    s.push_str(&format!("    \"all_passed\": {},\n", st.all_passed));
    s.push_str(&format!(
        "    \"grad_deriv_vs_fd_err\": {},\n",
        fmt_f64_exact(st.grad_deriv_vs_fd_err)
    ));
    s.push_str(&format!(
        "    \"octa_j_fd_err_with_conn\": {},\n",
        fmt_f64_exact(st.octa_j_fd_err_with_conn)
    ));
    s.push_str(&format!(
        "    \"octa_j_fd_err_without_conn\": {},\n",
        fmt_f64_exact(st.octa_j_fd_err_without_conn)
    ));
    s.push_str(&format!(
        "    \"octa_liouville_err\": {},\n",
        fmt_f64_exact(st.octa_liouville_err)
    ));
    s.push_str(&format!(
        "    \"octa_hess_decomp_err\": {},\n",
        fmt_f64_exact(st.octa_hess_decomp_err)
    ));
    s.push_str(&format!(
        "    \"octa_hess_sym_err\": {},\n",
        fmt_f64_exact(st.octa_hess_sym_err)
    ));
    s.push_str(&format!(
        "    \"octa_hess_scalar_fd_err\": {},\n",
        fmt_f64_exact(st.octa_hess_scalar_fd_err)
    ));
    s.push_str(&format!(
        "    \"cell24_lanczos_vs_jacobi_err\": {},\n",
        fmt_f64_exact(st.cell24_lanczos_vs_jacobi_err)
    ));
    s.push_str(&format!(
        "    \"s3_hjb_pde_max_err\": {},\n",
        fmt_f64_exact(st.s3_hjb_pde_max_err)
    ));
    s.push_str(&format!(
        "    \"u1_hjb_pde_max_err\": {},\n",
        fmt_f64_exact(st.u1_hjb_pde_max_err)
    ));
    s.push_str(&format!(
        "    \"s3_t0_recon_err\": {},\n",
        fmt_f64_exact(st.s3_t0_recon_err)
    ));
    s.push_str(&format!(
        "    \"u1_t0_recon_err\": {}\n",
        fmt_f64_exact(st.u1_t0_recon_err)
    ));
    s.push_str("  },\n");

    // part1a_octahedron_pushforward_hessian
    let mut p1a_max_inv = 0.0f64;
    let mut p1a_max_sym = 0.0f64;
    let mut p1a_max_dec = 0.0f64;
    let mut p1a_max_gfd = 0.0f64;
    let mut p1a_max_liouv = 0.0f64;
    let mut p1a_max_orth = 0.0f64;
    let p1a_cfgs = if p1a.is_empty() {
        0
    } else {
        p1a[0].configs.len()
    };
    for row in p1a {
        for c in &row.configs {
            p1a_max_inv = p1a_max_inv.max(c.inv_err);
            p1a_max_sym = p1a_max_sym.max(c.sym_err);
            p1a_max_dec = p1a_max_dec.max(c.decomp_err);
            p1a_max_gfd = p1a_max_gfd.max(c.grad_fd_err);
            p1a_max_liouv = p1a_max_liouv.max((c.ln_det_j - c.liouville_integral).abs());
            p1a_max_orth = p1a_max_orth.max(c.hor_orth_err);
        }
    }
    s.push_str("  \"part1a_octahedron_pushforward_hessian\": {\n");
    s.push_str("    \"n_verts\": 6,\n");
    s.push_str("    \"n_edges\": 12,\n");
    s.push_str("    \"n_tris\": 8,\n");
    s.push_str("    \"dim\": 36,\n");
    s.push_str("    \"n_phys_expected\": 18,\n");
    s.push_str("    \"dt\": 2.500000000000e-3,\n");
    s.push_str(&format!("    \"configs_per_beta\": {},\n", p1a_cfgs));
    s.push_str("    \"fd_eps\": 1.000000000000e-5,\n");
    s.push_str(&format!("    \"max_inv_err\": {},\n", fmt_f64_exact(p1a_max_inv)));
    s.push_str(&format!("    \"max_sym_err\": {},\n", fmt_f64_exact(p1a_max_sym)));
    s.push_str(&format!("    \"max_decomp_err\": {},\n", fmt_f64_exact(p1a_max_dec)));
    s.push_str(&format!("    \"max_grad_fd_err\": {},\n", fmt_f64_exact(p1a_max_gfd)));
    s.push_str(&format!("    \"max_liouville_err\": {},\n", fmt_f64_exact(p1a_max_liouv)));
    s.push_str(&format!("    \"max_hor_orth_err\": {},\n", fmt_f64_exact(p1a_max_orth)));
    s.push_str("    \"rows\": [\n");
    for (ri, row) in p1a.iter().enumerate() {
        let nf = row.configs.len() as f64;
        let mean_s0 = row.configs.iter().map(|c| c.s0).sum::<f64>() / nf;
        let mean_st = row.configs.iter().map(|c| c.st).sum::<f64>() / nf;
        let mean_ld = row.configs.iter().map(|c| c.ln_det_j).sum::<f64>() / nf;
        let mean_liouv = row.configs.iter().map(|c| c.liouville_integral).sum::<f64>() / nf;
        let r_max_liouv = row
            .configs
            .iter()
            .map(|c| (c.ln_det_j - c.liouville_integral).abs())
            .fold(0.0f64, f64::max);
        let r_min_lo = row
            .configs
            .iter()
            .map(|c| c.ln_det_j - (-9.0 * 8.0 * row.t))
            .fold(f64::INFINITY, f64::min);
        let r_min_hi = row
            .configs
            .iter()
            .map(|c| (-9.0 * (8.0 - c.s0) * row.t) - c.ln_det_j)
            .fold(f64::INFINITY, f64::min);
        let r_max_inv = row.configs.iter().map(|c| c.inv_err).fold(0.0f64, f64::max);
        let r_max_sym = row.configs.iter().map(|c| c.sym_err).fold(0.0f64, f64::max);
        let r_max_dec = row.configs.iter().map(|c| c.decomp_err).fold(0.0f64, f64::max);
        let r_max_gfd = row.configs.iter().map(|c| c.grad_fd_err).fold(0.0f64, f64::max);
        let r_max_orth = row.configs.iter().map(|c| c.hor_orth_err).fold(0.0f64, f64::max);

        let mean_bf_min = row.configs.iter().map(|c| c.bare_flowed_lam_min).sum::<f64>() / nf;
        let frac_bf_pos =
            (row.configs.iter().filter(|c| c.bare_flowed_lam_min > -1e-9).count() as f64) / nf;
        let mean_hb_min = row.configs.iter().map(|c| c.h_bare_lam_min).sum::<f64>() / nf;
        let mean_hb_max = row.configs.iter().map(|c| c.h_bare_lam_max).sum::<f64>() / nf;
        let mean_hc_min = row.configs.iter().map(|c| c.h_coord_lam_min).sum::<f64>() / nf;
        let mean_hc_max = row.configs.iter().map(|c| c.h_coord_lam_max).sum::<f64>() / nf;
        let mean_hj_min = row.configs.iter().map(|c| c.h_jac_lam_min).sum::<f64>() / nf;
        let mean_hj_max = row.configs.iter().map(|c| c.h_jac_lam_max).sum::<f64>() / nf;
        let mean_hj_frob = row.configs.iter().map(|c| c.h_jac_frob).sum::<f64>() / nf;
        let mean_ht_min = row.configs.iter().map(|c| c.h_total_lam_min).sum::<f64>() / nf;
        let mean_ht_max = row.configs.iter().map(|c| c.h_total_lam_max).sum::<f64>() / nf;
        let frac_tot_neg =
            (row.configs.iter().filter(|c| c.h_total_lam_min < -1e-9).count() as f64) / nf;
        let frac_bp_tn = (row
            .configs
            .iter()
            .filter(|c| c.bare_flowed_lam_min > -1e-9 && c.h_total_lam_min < -1e-9)
            .count() as f64)
            / nf;

        s.push_str("      {\n");
        s.push_str(&format!("        \"beta\": {},\n", fmt_f64(row.beta)));
        s.push_str(&format!("        \"t\": {},\n", fmt_f64(row.t)));
        s.push_str(&format!("        \"n_configs\": {},\n", row.configs.len()));
        s.push_str(&format!("        \"mean_s0\": {},\n", fmt_f64(mean_s0)));
        s.push_str(&format!("        \"mean_st\": {},\n", fmt_f64(mean_st)));
        s.push_str(&format!("        \"mean_ln_det_j\": {},\n", fmt_f64(mean_ld)));
        s.push_str(&format!(
            "        \"mean_liouville_integral\": {},\n",
            fmt_f64(mean_liouv)
        ));
        s.push_str(&format!(
            "        \"max_liouville_err\": {},\n",
            fmt_f64_exact(r_max_liouv)
        ));
        s.push_str(&format!(
            "        \"min_band_margin_lo\": {},\n",
            fmt_f64(r_min_lo)
        ));
        s.push_str(&format!(
            "        \"min_band_margin_hi\": {},\n",
            fmt_f64(r_min_hi)
        ));
        s.push_str(&format!("        \"max_inv_err\": {},\n", fmt_f64_exact(r_max_inv)));
        s.push_str(&format!("        \"max_sym_err\": {},\n", fmt_f64_exact(r_max_sym)));
        s.push_str(&format!(
            "        \"max_decomp_err\": {},\n",
            fmt_f64_exact(r_max_dec)
        ));
        s.push_str(&format!(
            "        \"max_grad_fd_err\": {},\n",
            fmt_f64_exact(r_max_gfd)
        ));
        s.push_str(&format!(
            "        \"max_hor_orth_err\": {},\n",
            fmt_f64_exact(r_max_orth)
        ));
        s.push_str(&format!(
            "        \"mean_bare_flowed_lam_min\": {},\n",
            fmt_f64(mean_bf_min)
        ));
        s.push_str(&format!(
            "        \"frac_bare_flowed_pos\": {},\n",
            fmt_f64(frac_bf_pos)
        ));
        s.push_str(&format!(
            "        \"mean_h_bare_lam_min\": {},\n",
            fmt_f64(mean_hb_min)
        ));
        s.push_str(&format!(
            "        \"mean_h_bare_lam_max\": {},\n",
            fmt_f64(mean_hb_max)
        ));
        s.push_str(&format!(
            "        \"mean_h_coord_lam_min\": {},\n",
            fmt_f64(mean_hc_min)
        ));
        s.push_str(&format!(
            "        \"mean_h_coord_lam_max\": {},\n",
            fmt_f64(mean_hc_max)
        ));
        s.push_str(&format!(
            "        \"mean_h_jac_lam_min\": {},\n",
            fmt_f64(mean_hj_min)
        ));
        s.push_str(&format!(
            "        \"mean_h_jac_lam_max\": {},\n",
            fmt_f64(mean_hj_max)
        ));
        s.push_str(&format!(
            "        \"mean_h_jac_frob\": {},\n",
            fmt_f64(mean_hj_frob)
        ));
        s.push_str(&format!(
            "        \"mean_h_total_lam_min\": {},\n",
            fmt_f64(mean_ht_min)
        ));
        s.push_str(&format!(
            "        \"mean_h_total_lam_max\": {},\n",
            fmt_f64(mean_ht_max)
        ));
        s.push_str(&format!(
            "        \"frac_total_neg\": {},\n",
            fmt_f64(frac_tot_neg)
        ));
        s.push_str(&format!(
            "        \"frac_bare_pos_but_total_neg\": {},\n",
            fmt_f64(frac_bp_tn)
        ));
        s.push_str("        \"configs\": [\n");
        for (ci, c) in row.configs.iter().enumerate() {
            s.push_str(&format!(
                "          {{\"s0\": {}, \"st\": {}, \"ln_det_j\": {}, \"liouville_integral\": {}, \"inv_err\": {}, \"sym_err\": {}, \"decomp_err\": {}, \"grad_fd_err\": {}, \"hor_orth_err\": {}, \"bare_flowed_lam_min\": {}, \"h_bare_lam_min\": {}, \"h_bare_lam_max\": {}, \"h_coord_lam_min\": {}, \"h_coord_lam_max\": {}, \"h_jac_lam_min\": {}, \"h_jac_lam_max\": {}, \"h_jac_frob\": {}, \"h_total_lam_min\": {}, \"h_total_lam_max\": {}}}",
                fmt_f64(c.s0),
                fmt_f64(c.st),
                fmt_f64(c.ln_det_j),
                fmt_f64(c.liouville_integral),
                fmt_f64_exact(c.inv_err),
                fmt_f64_exact(c.sym_err),
                fmt_f64_exact(c.decomp_err),
                fmt_f64_exact(c.grad_fd_err),
                fmt_f64_exact(c.hor_orth_err),
                fmt_f64(c.bare_flowed_lam_min),
                fmt_f64(c.h_bare_lam_min),
                fmt_f64(c.h_bare_lam_max),
                fmt_f64(c.h_coord_lam_min),
                fmt_f64(c.h_coord_lam_max),
                fmt_f64(c.h_jac_lam_min),
                fmt_f64(c.h_jac_lam_max),
                fmt_f64(c.h_jac_frob),
                fmt_f64(c.h_total_lam_min),
                fmt_f64(c.h_total_lam_max)
            ));
            if ci + 1 < row.configs.len() {
                s.push(',');
            }
            s.push('\n');
        }
        s.push_str("        ]\n");
        s.push_str("      }");
        if ri + 1 < p1a.len() {
            s.push(',');
        }
        s.push('\n');
    }
    s.push_str("    ]\n");
    s.push_str("  },\n");

    // part1b_cell24_tangent_ode_and_svd
    let mut p1b_max_liouv = 0.0f64;
    let mut p1b_max_geq = 0.0f64;
    let mut p1b_max_orth = 0.0f64;
    let p1b_cfgs = if p1b.is_empty() {
        0
    } else {
        p1b[0].configs.len()
    };
    for row in p1b {
        for c in &row.configs {
            p1b_max_liouv = p1b_max_liouv.max((c.ln_det_j - c.liouville_integral).abs());
            p1b_max_geq = p1b_max_geq.max(c.gauge_equiv_err);
            p1b_max_orth = p1b_max_orth.max(c.hor_orth_err);
        }
    }
    s.push_str("  \"part1b_cell24_tangent_ode_and_svd\": {\n");
    s.push_str("    \"n_verts\": 24,\n");
    s.push_str("    \"n_edges\": 96,\n");
    s.push_str("    \"n_tris\": 96,\n");
    s.push_str("    \"dim\": 288,\n");
    s.push_str("    \"n_phys_expected\": 216,\n");
    s.push_str("    \"dt\": 1.250000000000e-3,\n");
    s.push_str(&format!("    \"configs_per_beta\": {},\n", p1b_cfgs));
    s.push_str(&format!(
        "    \"max_liouville_err\": {},\n",
        fmt_f64_exact(p1b_max_liouv)
    ));
    s.push_str(&format!(
        "    \"max_gauge_equiv_err\": {},\n",
        fmt_f64_exact(p1b_max_geq)
    ));
    s.push_str(&format!(
        "    \"max_hor_orth_err\": {},\n",
        fmt_f64_exact(p1b_max_orth)
    ));
    s.push_str("    \"fd_checks\": [\n");
    for (fi, fd) in p1b_fds.iter().enumerate() {
        s.push_str(&format!(
            "      {{\"beta\": {}, \"t\": {}, \"fd_err_with_connection\": {}, \"fd_err_without_connection\": {}}}",
            fmt_f64(fd.beta),
            fmt_f64(fd.t),
            fmt_f64_exact(fd.fd_err_with_connection),
            fmt_f64_exact(fd.fd_err_without_connection)
        ));
        if fi + 1 < p1b_fds.len() {
            s.push(',');
        }
        s.push('\n');
    }
    s.push_str("    ],\n");
    s.push_str("    \"rows\": [\n");
    for (ri, row) in p1b.iter().enumerate() {
        let nf = row.configs.len() as f64;
        let mean_s0 = row.configs.iter().map(|c| c.s0).sum::<f64>() / nf;
        let mean_st = row.configs.iter().map(|c| c.st).sum::<f64>() / nf;
        let mean_ld = row.configs.iter().map(|c| c.ln_det_j).sum::<f64>() / nf;
        let mean_liouv = row.configs.iter().map(|c| c.liouville_integral).sum::<f64>() / nf;
        let r_max_liouv = row
            .configs
            .iter()
            .map(|c| (c.ln_det_j - c.liouville_integral).abs())
            .fold(0.0f64, f64::max);
        let r_min_lo = row
            .configs
            .iter()
            .map(|c| c.ln_det_j - (-9.0 * 96.0 * row.t))
            .fold(f64::INFINITY, f64::min);
        let r_min_hi = row
            .configs
            .iter()
            .map(|c| (-9.0 * (96.0 - c.s0) * row.t) - c.ln_det_j)
            .fold(f64::INFINITY, f64::min);
        let r_max_geq = row.configs.iter().map(|c| c.gauge_equiv_err).fold(0.0f64, f64::max);
        let r_max_orth = row.configs.iter().map(|c| c.hor_orth_err).fold(0.0f64, f64::max);
        let mean_smin = row.configs.iter().map(|c| c.sigma_min).sum::<f64>() / nf;
        let mean_smax = row.configs.iter().map(|c| c.sigma_max).sum::<f64>() / nf;
        let mean_kap = row.configs.iter().map(|c| c.kappa).sum::<f64>() / nf;
        let max_kap = row.configs.iter().map(|c| c.kappa).fold(0.0f64, f64::max);
        let geom_kap = (row.configs.iter().map(|c| c.kappa.ln()).sum::<f64>() / nf).exp();
        let mean_glo = row.configs.iter().map(|c| c.gronwall_lo).sum::<f64>() / nf;
        let mean_ghi = row.configs.iter().map(|c| c.gronwall_hi).sum::<f64>() / nf;
        let min_glo_rat = row
            .configs
            .iter()
            .map(|c| c.sigma_min / c.gronwall_lo)
            .fold(f64::INFINITY, f64::min);
        let max_ghi_rat = row
            .configs
            .iter()
            .map(|c| c.sigma_max / c.gronwall_hi)
            .fold(0.0f64, f64::max);

        s.push_str("      {\n");
        s.push_str(&format!("        \"beta\": {},\n", fmt_f64(row.beta)));
        s.push_str(&format!("        \"t\": {},\n", fmt_f64(row.t)));
        s.push_str(&format!("        \"n_configs\": {},\n", row.configs.len()));
        s.push_str(&format!("        \"mean_s0\": {},\n", fmt_f64(mean_s0)));
        s.push_str(&format!("        \"mean_st\": {},\n", fmt_f64(mean_st)));
        s.push_str(&format!("        \"mean_ln_det_j\": {},\n", fmt_f64(mean_ld)));
        s.push_str(&format!(
            "        \"mean_liouville_integral\": {},\n",
            fmt_f64(mean_liouv)
        ));
        s.push_str(&format!(
            "        \"max_liouville_err\": {},\n",
            fmt_f64_exact(r_max_liouv)
        ));
        s.push_str(&format!(
            "        \"min_band_margin_lo\": {},\n",
            fmt_f64(r_min_lo)
        ));
        s.push_str(&format!(
            "        \"min_band_margin_hi\": {},\n",
            fmt_f64(r_min_hi)
        ));
        s.push_str(&format!(
            "        \"max_gauge_equiv_err\": {},\n",
            fmt_f64_exact(r_max_geq)
        ));
        s.push_str(&format!(
            "        \"max_hor_orth_err\": {},\n",
            fmt_f64_exact(r_max_orth)
        ));
        s.push_str(&format!(
            "        \"mean_sigma_min\": {},\n",
            fmt_f64(mean_smin)
        ));
        s.push_str(&format!(
            "        \"mean_sigma_max\": {},\n",
            fmt_f64(mean_smax)
        ));
        s.push_str(&format!("        \"mean_kappa\": {},\n", fmt_f64(mean_kap)));
        s.push_str(&format!("        \"max_kappa\": {},\n", fmt_f64(max_kap)));
        s.push_str(&format!(
            "        \"geom_mean_kappa\": {},\n",
            fmt_f64(geom_kap)
        ));
        s.push_str(&format!(
            "        \"mean_gronwall_lo\": {},\n",
            fmt_f64(mean_glo)
        ));
        s.push_str(&format!(
            "        \"mean_gronwall_hi\": {},\n",
            fmt_f64(mean_ghi)
        ));
        s.push_str(&format!(
            "        \"min_gronwall_lo_ratio\": {},\n",
            fmt_f64(min_glo_rat)
        ));
        s.push_str(&format!(
            "        \"max_gronwall_hi_ratio\": {},\n",
            fmt_f64(max_ghi_rat)
        ));
        s.push_str("        \"configs\": [\n");
        for (ci, c) in row.configs.iter().enumerate() {
            s.push_str(&format!(
                "          {{\"s0\": {}, \"st\": {}, \"n_phys\": {}, \"ln_det_j\": {}, \"liouville_integral\": {}, \"gauge_equiv_err\": {}, \"hor_orth_err\": {}, \"sigma_min\": {}, \"sigma_max\": {}, \"kappa\": {}, \"gronwall_lo\": {}, \"gronwall_hi\": {}}}",
                fmt_f64(c.s0),
                fmt_f64(c.st),
                c.n_phys,
                fmt_f64(c.ln_det_j),
                fmt_f64(c.liouville_integral),
                fmt_f64_exact(c.gauge_equiv_err),
                fmt_f64_exact(c.hor_orth_err),
                fmt_f64(c.sigma_min),
                fmt_f64(c.sigma_max),
                fmt_f64(c.kappa),
                fmt_f64(c.gronwall_lo),
                fmt_f64(c.gronwall_hi)
            ));
            if ci + 1 < row.configs.len() {
                s.push(',');
            }
            s.push('\n');
        }
        s.push_str("        ]\n");
        s.push_str("      }");
        if ri + 1 < p1b.len() {
            s.push(',');
        }
        s.push('\n');
    }
    s.push_str("    ]\n");
    s.push_str("  },\n");

    // part2_polchinski_hjb_s3_vs_u1
    s.push_str("  \"part2_polchinski_hjb_s3_vs_u1\": {\n");
    s.push_str(&format!("    \"j_max\": {},\n", J_MAX));
    s.push_str(&format!("    \"n_grid\": {},\n", N_GRID));
    s.push_str("    \"ric_s3\": 2.000000000000e0,\n");
    s.push_str("    \"ric_u1\": 0.0,\n");
    s.push_str(&format!(
        "    \"be_threshold_d4\": {},\n",
        fmt_f64(1.0 / 12.0)
    ));
    s.push_str(&format!(
        "    \"max_s3_t0_recon_err\": {},\n",
        fmt_f64_exact(p2.max_s3_t0_recon_err)
    ));
    s.push_str(&format!(
        "    \"max_u1_t0_recon_err\": {},\n",
        fmt_f64_exact(p2.max_u1_t0_recon_err)
    ));
    s.push_str(&format!(
        "    \"max_s3_hjb_pde_err\": {},\n",
        fmt_f64_exact(p2.max_s3_hjb_pde_err)
    ));
    s.push_str(&format!(
        "    \"max_u1_hjb_pde_err\": {},\n",
        fmt_f64_exact(p2.max_u1_hjb_pde_err)
    ));
    s.push_str("    \"beta_summaries\": [\n");
    for (bi, b) in p2.beta_summaries.iter().enumerate() {
        s.push_str(&format!(
            "      {{\"beta\": {}, \"s3_t_pos\": {}, \"d4_t_stall\": {}, \"s3_min_ric_plus_v2_t0\": {}, \"s3_min_ric_plus_v2_t100\": {}, \"u1_min_ric_plus_v2_t0\": {}, \"u1_min_ric_plus_v2_t100\": {}}}",
            fmt_f64(b.beta),
            fmt_f64(b.s3_t_pos),
            fmt_opt_f64(b.d4_t_stall),
            fmt_f64(b.s3_min_ric_plus_v2_t0),
            fmt_f64(b.s3_min_ric_plus_v2_t100),
            fmt_f64(b.u1_min_ric_plus_v2_t0),
            fmt_f64(b.u1_min_ric_plus_v2_t100)
        ));
        if bi + 1 < p2.beta_summaries.len() {
            s.push(',');
        }
        s.push('\n');
    }
    s.push_str("    ],\n");
    s.push_str("    \"grid_rows\": [\n");
    for (gi, g) in p2.grid_rows.iter().enumerate() {
        s.push_str(&format!(
            "      {{\"beta\": {}, \"t\": {}, \"s3_hjb_pde_err\": {}, \"u1_hjb_pde_err\": {}, \"s3_min_ric_plus_v2\": {}, \"s3_min_full_be_curv\": {}, \"u1_min_ric_plus_v2\": {}, \"s3_v_at_0\": {}, \"s3_v_at_pi\": {}, \"s3_v2_at_pi\": {}, \"u1_v2_at_pi\": {}}}",
            fmt_f64(g.beta),
            fmt_f64(g.t),
            fmt_f64_exact(g.s3_hjb_pde_err),
            fmt_f64_exact(g.u1_hjb_pde_err),
            fmt_f64(g.s3_min_ric_plus_v2),
            fmt_f64(g.s3_min_full_be_curv),
            fmt_f64(g.u1_min_ric_plus_v2),
            fmt_f64(g.s3_v_at_0),
            fmt_f64(g.s3_v_at_pi),
            fmt_f64(g.s3_v2_at_pi),
            fmt_f64(g.u1_v2_at_pi)
        ));
        if gi + 1 < p2.grid_rows.len() {
            s.push(',');
        }
        s.push('\n');
    }
    s.push_str("    ],\n");
    s.push_str("    \"spot_checks\": [\n");
    for (si, sp) in p2.spot_checks.iter().enumerate() {
        s.push_str(&format!(
            "      {{\"beta\": {}, \"t\": {}, \"theta\": {}, \"s3_v\": {}, \"s3_v1\": {}, \"s3_v2\": {}, \"s3_lap_v\": {}, \"s3_dv_dt\": {}, \"u1_v\": {}, \"u1_v2\": {}}}",
            fmt_f64(sp.beta),
            fmt_f64(sp.t),
            fmt_f64(sp.theta),
            fmt_f64(sp.s3_v),
            fmt_f64(sp.s3_v1),
            fmt_f64(sp.s3_v2),
            fmt_f64(sp.s3_lap_v),
            fmt_f64(sp.s3_dv_dt),
            fmt_f64(sp.u1_v),
            fmt_f64(sp.u1_v2)
        ));
        if si + 1 < p2.spot_checks.len() {
            s.push(',');
        }
        s.push('\n');
    }
    s.push_str("    ]\n");
    s.push_str("  },\n");

    // epistemic_boundaries
    s.push_str("  \"epistemic_boundaries\": {\n");
    s.push_str("    \"nonlocal_wilson_flow_hessian_closed\": false,\n");
    s.push_str("    \"liouville_global_band_proved\": true,\n");
    s.push_str("    \"polchinski_hjb_uv_band_proved\": true,\n");
    s.push_str("    \"clay_millennium_proved\": false,\n");
    s.push_str("    \"proved_in_tier_a\": \"Exact SU(2) Liouville trace and monotonicity band, skew Maurer-Cartan connection trace and quadratic invariance, continuous Gronwall singular-value envelope, 1D pushforward Hessian decomposition with explicit concavity witnesses, exact Cole-Hopf HJB and Prekopa-Leindler Riccati ODE, and 4D D_4 Polchinski UV-band stall scale t_stall(beta) = 1 / (24 beta - 2).\",\n");
    s.push_str("    \"remaining_analytic_gap\": \"Proving a uniform non-local lower bound on the pushed-forward Wilson-flow Hessian Hess_V S_t(V) or closing an unconditional multi-scale log-Sobolev inequality across g ~ 1 in 4D pure SU(N) Yang-Mills remains open.\"\n");
    s.push_str("  }\n");
    s.push_str("}\n");
    s
}

fn main() {
    let t_start = Instant::now();
    let cli = parse_cli();
    let threads = thread::available_parallelism()
        .map(|n| n.get())
        .unwrap_or(4);

    let st = run_self_tests();
    assert!(st.all_passed, "built-in self-tests failed");

    let p1a = run_part1a_octahedron(cli.mode);
    let (p1b_fds, p1b) = run_part1b_cell24(cli.mode);
    let p2 = run_part2_polchinski_hjb();

    let elapsed_sec = t_start.elapsed().as_secs_f64();
    let json = format_json(cli.mode, threads, elapsed_sec, &st, &p1a, &p1b_fds, &p1b, &p2);

    if let Some(path) = cli.out_path {
        if let Some(parent) = path.parent() {
            if !parent.as_os_str().is_empty() {
                fs::create_dir_all(parent).expect("failed to create output directory");
            }
        }
        let mut f = File::create(&path).expect("failed to create output file");
        f.write_all(json.as_bytes()).expect("failed to write JSON");
        eprintln!(
            "wilson-flow-jacobian-polchinski-rust ({}) finished in {:.2}s -> {}",
            cli.mode.as_str(),
            elapsed_sec,
            path.display()
        );
    } else {
        print!("{json}");
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_grad_derivative_equals_hess_minus_half_ad() {
        let st = run_self_tests();
        assert!(
            st.grad_deriv_vs_fd_err < 1e-9,
            "D_xi g vs Hess_sym - 0.5 ad_g error too large: {}",
            st.grad_deriv_vs_fd_err
        );
    }

    #[test]
    fn test_tangent_ode_vs_fd_and_connection_necessity() {
        let st = run_self_tests();
        assert!(
            st.octa_j_fd_err_with_conn < 1e-7,
            "RK4 J(t) with -2 ad_g vs FD error too large: {}",
            st.octa_j_fd_err_with_conn
        );
        assert!(
            st.octa_j_fd_err_without_conn > 1e-2,
            "omitting -2 ad_g must produce large error (> 1e-2), got {}",
            st.octa_j_fd_err_without_conn
        );
    }

    #[test]
    fn test_liouville_trace_identity_and_monotonicity() {
        let octa = build_d4_octahedron();
        let mut rng = DetRng::from_seed(FIXED_MC_BASE_SEED ^ 0x1100_2200);
        let u0: Vec<Su2> = (0..octa.edges.len()).map(|_| rng.random_su2()).collect();
        let s0 = octa.action(&u0);
        let dt = 0.002f64;
        let steps = 50usize;
        let t = dt * (steps as f64);
        let mut links = u0;
        let mut j_mat = identity_mat(octa.dim());
        let mut liouv = 0.0f64;
        for _ in 0..steps {
            octa.rk4_joint_step(&mut links, &mut j_mat, octa.dim(), None, &mut liouv, dt, true);
        }
        let (ln_det_j, sgn) = lu_decompose(octa.dim(), &j_mat).log_det_signed();
        assert!(sgn > 0.0);
        assert!((ln_det_j - liouv).abs() < 1e-10);
        let lo = -9.0 * 8.0 * t;
        let hi = -9.0 * (8.0 - s0) * t;
        assert!(ln_det_j >= lo - 1e-10 && ln_det_j <= hi + 1e-10);
    }

    #[test]
    fn test_octahedron_pushforward_hessian_symmetry_decomp_and_scalar_fd() {
        let st = run_self_tests();
        assert!(st.octa_hess_decomp_err < 1e-12);
        assert!(st.octa_hess_sym_err < 1e-6);
        assert!(st.octa_hess_scalar_fd_err < 1e-4);
    }

    #[test]
    fn test_s3_and_u1_polchinski_hjb_pde_residual() {
        let st = run_self_tests();
        assert!(st.s3_t0_recon_err < 1e-13);
        assert!(st.u1_t0_recon_err < 1e-13);
        assert!(st.s3_hjb_pde_max_err < 1e-10);
        assert!(st.u1_hjb_pde_max_err < 1e-10);
    }

    #[test]
    fn test_s3_interior_negative_lobe_at_beta2() {
        let coeffs_2: Vec<f64> = (0..=J_MAX).map(|j| s3_pw_coeff(j, 2.0)).collect();
        let (_, min_lobe, _) = s3_min_ric_plus_v2(&coeffs_2, 0.096);
        assert!(
            min_lobe < -0.05 && min_lobe > -0.06,
            "expected beta = 2.0 interior negative lobe near -0.0522, got {min_lobe}"
        );
        let t_pos_2 = find_s3_t_pos(&coeffs_2);
        assert!(
            t_pos_2 > 0.185 && t_pos_2 < 0.187,
            "expected s3_t_pos(2.0) in (0.185, 0.187), got {t_pos_2}"
        );
        let coeffs_15: Vec<f64> = (0..=J_MAX).map(|j| s3_pw_coeff(j, 1.5)).collect();
        assert_eq!(find_s3_t_pos(&coeffs_15), 0.0);
    }

    #[test]
    fn test_lanczos_matches_dense_jacobi_24cell() {
        let st = run_self_tests();
        assert!(st.cell24_lanczos_vs_jacobi_err < 1e-8);
    }
}
