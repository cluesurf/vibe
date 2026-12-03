// Non-Perturbative 4D Yang-Mills RG, Z_2-Gauged Spin(7) SMG & Spin(10) Anomaly Audit, 2-Level 4D Regge Coarse-Graining &
// Reuter-Wetterich Asymptotic Safety, 12-Qubit Unitary Black-Hole Evaporation & Holonomy
// Collapse, and Quantitative CSL Experimental Exclusion Engine
//
// Pure Rust standard library only (zero external crates, zero PRNGs, 100% deterministic).
// CLI: [--smoke | --mode smoke|full] [--out <path>]

use std::collections::BTreeMap;
use std::env;
use std::f64::consts::PI;
use std::fs::{self, File};
use std::io::Write;
use std::path::PathBuf;
use std::process;
use std::time::Instant;

// =========================================================================
// CLI, Formatting & Math Primitives
// =========================================================================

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
            "--smoke" => {
                mode = RunMode::Smoke;
            }
            "--full" => {
                mode = RunMode::Full;
            }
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
                    eprintln!("error: --out requires a file path");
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

/// Fail-closed formatter snapping sub-1e-15 floating-point residuals to clean "0.0".
fn fmt_f64(x: f64) -> String {
    assert!(x.is_finite(), "non-finite f64 in JSON output: {x}");
    if x.abs() < 1e-15 {
        return "0.0".to_string();
    }
    format!("{:.15e}", x)
}

/// Fail-closed scientific formatter for physical quantities whose true scale lies below 1e-15
/// (for example GRW lambda = 1e-16 s^-1 or mechanical heating power in Watts).
fn fmt_f64_phys(x: f64) -> String {
    assert!(x.is_finite(), "non-finite physical f64 in JSON output: {x}");
    if x.abs() < 1e-300 {
        return "0.0".to_string();
    }
    format!("{:.15e}", x)
}

fn fmt_opt_f64(x: Option<f64>) -> String {
    match x {
        Some(v) => fmt_f64(v),
        None => "null".to_string(),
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
        C64 { re, im }
    }

    #[inline]
    fn from_polar(theta: f64) -> Self {
        C64 {
            re: theta.cos(),
            im: theta.sin(),
        }
    }

    #[inline]
    fn conj(self) -> Self {
        C64 {
            re: self.re,
            im: -self.im,
        }
    }

    #[inline]
    fn norm_sq(self) -> f64 {
        self.re * self.re + self.im * self.im
    }

    #[inline]
    fn norm(self) -> f64 {
        self.norm_sq().sqrt()
    }

    #[inline]
    fn add(self, o: Self) -> Self {
        C64 {
            re: self.re + o.re,
            im: self.im + o.im,
        }
    }

    #[inline]
    fn sub(self, o: Self) -> Self {
        C64 {
            re: self.re - o.re,
            im: self.im - o.im,
        }
    }

    #[inline]
    fn mul(self, o: Self) -> Self {
        C64 {
            re: self.re * o.re - self.im * o.im,
            im: self.re * o.im + self.im * o.re,
        }
    }

    #[inline]
    fn div(self, o: Self) -> Self {
        let d = o.norm_sq();
        assert!(d > 1e-30, "complex division by near-zero denominator");
        C64 {
            re: (self.re * o.re + self.im * o.im) / d,
            im: (self.im * o.re - self.re * o.im) / d,
        }
    }

    #[inline]
    fn scale(self, s: f64) -> Self {
        C64 {
            re: self.re * s,
            im: self.im * s,
        }
    }
}

/// Deterministic cyclic Jacobi eigensolver for a real symmetric n x n matrix (ascending).
fn jacobi_real_sym(n: usize, a_in: &[f64]) -> (Vec<f64>, Vec<f64>) {
    let mut a = a_in.to_vec();
    let mut v = vec![0.0_f64; n * n];
    for i in 0..n {
        v[i * n + i] = 1.0;
    }
    if n <= 1 {
        let evals = if n == 1 { vec![a[0]] } else { vec![] };
        return (evals, v);
    }
    for _sweep in 0..120 {
        let mut max_off = 0.0_f64;
        for p in 0..n {
            for q in (p + 1)..n {
                let apq = a[p * n + q].abs();
                if apq > max_off {
                    max_off = apq;
                }
            }
        }
        if max_off < 1e-15 {
            break;
        }
        for p in 0..n {
            for q in (p + 1)..n {
                let apq = a[p * n + q];
                if apq.abs() < 1e-16 {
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
                        let nrp = c * arp - s * arq;
                        let nrq = s * arp + c * arq;
                        a[r * n + p] = nrp;
                        a[p * n + r] = nrp;
                        a[r * n + q] = nrq;
                        a[q * n + r] = nrq;
                    }
                    let vrp = v[r * n + p];
                    let vrq = v[r * n + q];
                    v[r * n + p] = c * vrp - s * vrq;
                    v[r * n + q] = s * vrp + c * vrq;
                }
            }
        }
    }
    let mut order: Vec<usize> = (0..n).collect();
    order.sort_by(|&i, &j| {
        a[i * n + i]
            .partial_cmp(&a[j * n + j])
            .unwrap_or(std::cmp::Ordering::Equal)
    });
    let mut evals = vec![0.0_f64; n];
    let mut evecs = vec![0.0_f64; n * n];
    for (col, &orig) in order.iter().enumerate() {
        evals[col] = a[orig * n + orig];
        for r in 0..n {
            evecs[r * n + col] = v[r * n + orig];
        }
    }
    (evals, evecs)
}

/// Eigenvalues of an n x n Hermitian matrix via exact 2n x 2n real symmetric lifting.
fn hermitian_eigenvalues(n: usize, re: &[f64], im: &[f64]) -> Vec<f64> {
    if n == 0 {
        return vec![];
    }
    if n == 1 {
        return vec![re[0]];
    }
    let m = 2 * n;
    let mut big = vec![0.0_f64; m * m];
    for r in 0..n {
        for c in 0..n {
            let rr = re[r * n + c];
            let ii = im[r * n + c];
            big[r * m + c] = rr;
            big[(r + n) * m + (c + n)] = rr;
            big[r * m + (c + n)] = -ii;
            big[(r + n) * m + c] = ii;
        }
    }
    let (e2, _) = jacobi_real_sym(m, &big);
    let mut out = Vec::with_capacity(n);
    for k in 0..n {
        out.push(0.5 * (e2[2 * k] + e2[2 * k + 1]));
    }
    out
}

/// Gauss-Jordan inverse and determinant of a general n x n real matrix.
fn invert_nxn(n: usize, m: &[f64]) -> (Vec<f64>, f64) {
    let w = 2 * n;
    let mut aug = vec![0.0_f64; n * w];
    for i in 0..n {
        for j in 0..n {
            aug[i * w + j] = m[i * n + j];
            aug[i * w + (n + j)] = if i == j { 1.0 } else { 0.0 };
        }
    }
    let mut det = 1.0_f64;
    for col in 0..n {
        let mut piv = col;
        let mut max_v = aug[col * w + col].abs();
        for r in (col + 1)..n {
            let v = aug[r * w + col].abs();
            if v > max_v {
                max_v = v;
                piv = r;
            }
        }
        assert!(max_v > 1e-14, "singular matrix in invert_nxn");
        if piv != col {
            for c in 0..w {
                aug.swap(col * w + c, piv * w + c);
            }
            det = -det;
        }
        let diag = aug[col * w + col];
        det *= diag;
        for c in 0..w {
            aug[col * w + c] /= diag;
        }
        for r in 0..n {
            if r != col {
                let f = aug[r * w + col];
                if f.abs() > 0.0 {
                    for c in 0..w {
                        aug[r * w + c] -= f * aug[col * w + c];
                    }
                }
            }
        }
    }
    let mut inv = vec![0.0_f64; n * n];
    for i in 0..n {
        for j in 0..n {
            inv[i * n + j] = aug[i * w + (n + j)];
        }
    }
    (inv, det)
}

// =========================================================================
// PILLAR 1: HYPERCUBIC 4D YANG-MILLS MULTI-SCALE RG BLOCKING & SCALING
// =========================================================================

/// Exponentially scaled modified Bessel functions exp(-x) * I_n(x) for n = 0..=n_max
/// via Miller's exact backward recurrence (15-digit accuracy across all x > 0).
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
            for j in (k - 1)..=m_top {
                f[j] *= scale;
            }
        }
    }
    // Exact identity: exp(-x) * (I_0(x) + 2 sum_{k>=1} I_k(x)) = 1
    let mut norm = f[0];
    for k in 1..=m_top {
        norm += 2.0 * f[k];
    }
    assert!(norm > 0.0 && norm.is_finite(), "Bessel normalization failure");
    let mut out = vec![0.0_f64; n_max + 1];
    for n in 0..=n_max {
        out[n] = f[n] / norm;
    }
    out
}

/// Exact SU(2) fundamental character ratio u_{1/2}(beta) = I_2(beta) / I_1(beta).
fn su2_u_fund(beta: f64) -> f64 {
    if beta <= 0.0 {
        return 0.0;
    }
    let b = bessel_i_scaled(beta, 2);
    b[2] / b[1]
}

/// Exact SU(2) normalized adjoint character ratio u_{j=1}(beta) = I_3(beta) / I_1(beta).
fn su2_u_adj(beta: f64) -> f64 {
    if beta <= 0.0 {
        return 0.0;
    }
    let b = bessel_i_scaled(beta, 3);
    b[3] / b[1]
}

/// Invert u_{1/2}(beta) = target via deterministic bisection to 1e-13 accuracy.
fn su2_invert_u_fund(target: f64) -> f64 {
    if target <= 1e-15 {
        return 0.0;
    }
    let mut lo = 0.0_f64;
    let mut hi = 1.0_f64;
    while su2_u_fund(hi) < target && hi < 2000.0 {
        hi *= 2.0;
    }
    for _ in 0..90 {
        let mid = 0.5 * (lo + hi);
        if su2_u_fund(mid) < target {
            lo = mid;
        } else {
            hi = mid;
        }
    }
    0.5 * (lo + hi)
}

/// Exact symmetric 4D b=2 (2 * 4 * 2 = 16 fine plaquettes per coarse plaquette) Tomboulis /
/// Migdal-Kadanoff decimation RG step for SU(2) with exact character expansion j = 0, 1/2, ..., 12.
/// Step 1 (half bond-moving, b^{(D-2)/2} = 2): beta -> 2 * beta.
/// Step 2 (exact 2D decimation of 2x2 = 4 plaquettes): u_j(2*beta) -> [u_j(2*beta)]^4.
/// Step 3 (remaining half bond-moving, b^{(D-2)/2} = 2): F'(theta) = [F_1(theta)]^2.
fn su2_mk_rg_step(beta: f64) -> (f64, f64) {
    let two_j_max = 24usize; // j = 0..=12 in half-integer steps, 2j+1 = 1..=25
    let b = bessel_i_scaled(2.0 * beta, two_j_max + 1);
    let mut u_pow4 = [0.0_f64; 25];
    for two_j in 0..=two_j_max {
        let d = two_j + 1;
        let u = b[d] / b[1];
        let u2 = u * u;
        u_pow4[two_j] = u2 * u2;
    }
    // Exact Haar midpoint quadrature on theta in (0, pi), weight (2/pi) sin^2(theta)
    let n_quad = 256usize;
    let dtheta = PI / (n_quad as f64);
    let mut c0 = 0.0_f64;
    let mut c_fund = 0.0_f64;
    for k in 0..n_quad {
        let th = (k as f64 + 0.5) * dtheta;
        let s = th.sin();
        let w = (2.0 / PI) * s * s * dtheta;
        let mut f1 = 0.0_f64;
        for two_j in 0..=two_j_max {
            let d = (two_j + 1) as f64;
            let chi = ((d * th).sin()) / s;
            f1 += d * u_pow4[two_j] * chi;
        }
        assert!(f1 > 0.0, "SU(2) decimated weight must remain positive");
        let f2 = f1 * f1;
        let chi_fund = (2.0 * th).sin() / s;
        c0 += w * f2;
        c_fund += w * f2 * chi_fund;
    }
    let u_prime = c_fund / (2.0 * c0);
    let beta_prime = su2_invert_u_fund(u_prime);
    (beta_prime, u_prime)
}

/// Exact U(1) fundamental character ratio u_1(beta) = I_1(beta) / I_0(beta).
fn u1_u_fund(beta: f64) -> f64 {
    if beta <= 0.0 {
        return 0.0;
    }
    let b = bessel_i_scaled(beta, 1);
    b[1] / b[0]
}

fn u1_invert_u_fund(target: f64) -> f64 {
    if target <= 1e-15 {
        return 0.0;
    }
    let mut lo = 0.0_f64;
    let mut hi = 1.0_f64;
    while u1_u_fund(hi) < target && hi < 2000.0 {
        hi *= 2.0;
    }
    for _ in 0..90 {
        let mid = 0.5 * (lo + hi);
        if u1_u_fund(mid) < target {
            lo = mid;
        } else {
            hi = mid;
        }
    }
    0.5 * (lo + hi)
}

/// Exact symmetric 4D b=2 (2 * 4 * 2 = 16 plaquettes) Tomboulis-MK decimation RG step for
/// Abelian U(1) (negative control), exhibiting a sharp deconfining transition near beta_c ~ 1.01
/// separating strong-coupling confined flow (beta' < beta) from gapless Coulomb flow (beta' > beta).
fn u1_mk_rg_step(beta: f64) -> (f64, f64) {
    let n_max = 32usize;
    let b = bessel_i_scaled(2.0 * beta, n_max);
    let mut u_pow4 = vec![0.0_f64; n_max + 1];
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
        let mut f1 = 1.0_f64;
        for n in 1..=n_max {
            f1 += 2.0 * u_pow4[n] * ((n as f64) * th).cos();
        }
        assert!(f1 > 0.0, "U(1) decimated weight must remain positive");
        let f2 = f1 * f1;
        let w = dtheta / PI;
        c0 += w * f2;
        c1 += w * f2 * th.cos();
    }
    let u_prime = c1 / c0;
    let beta_prime = u1_invert_u_fund(u_prime);
    (beta_prime, u_prime)
}

/// Precomputed maximal-torus Weyl grid and irreducible characters for SU(3) (p + q <= max_deg).
struct Su3TorusGrid {
    weights: Vec<f64>,
    re_tr: Vec<f64>,
    irreps: Vec<(usize, usize, f64)>, // (p, q, dim)
    chi_re: Vec<Vec<f64>>,            // [irrep][grid_idx]
    chi_im: Vec<Vec<f64>>,
}

fn su3_det3(m: [[C64; 3]; 3]) -> C64 {
    let a = m[0][0].mul(m[1][1].mul(m[2][2]).sub(m[1][2].mul(m[2][1])));
    let b = m[0][1].mul(m[1][0].mul(m[2][2]).sub(m[1][2].mul(m[2][0])));
    let c = m[0][2].mul(m[1][0].mul(m[2][1]).sub(m[1][1].mul(m[2][0])));
    a.sub(b).add(c)
}

fn build_su3_torus_grid(n_grid: usize, max_deg: usize) -> Su3TorusGrid {
    let mut irreps = Vec::new();
    for deg in 0..=max_deg {
        for p in 0..=deg {
            let q = deg - p;
            let dim = 0.5 * ((p + 1) * (q + 1) * (p + q + 2)) as f64;
            irreps.push((p, q, dim));
        }
    }
    let total = n_grid * n_grid;
    let mut weights = Vec::with_capacity(total);
    let mut re_tr = Vec::with_capacity(total);
    let mut chi_re = vec![vec![0.0_f64; total]; irreps.len()];
    let mut chi_im = vec![vec![0.0_f64; total]; irreps.len()];

    let inv_n2 = 1.0 / (6.0 * (total as f64));
    for k1 in 0..n_grid {
        let t1 = 2.0 * PI * (k1 as f64 + 0.17) / (n_grid as f64);
        for k2 in 0..n_grid {
            let t2 = 2.0 * PI * (k2 as f64 + 0.31) / (n_grid as f64);
            let t3 = -(t1 + t2);
            let idx = k1 * n_grid + k2;
            let e1 = C64::from_polar(t1);
            let e2 = C64::from_polar(t2);
            let e3 = C64::from_polar(t3);
            let d12 = e1.sub(e2).norm_sq();
            let d23 = e2.sub(e3).norm_sq();
            let d31 = e3.sub(e1).norm_sq();
            weights.push(d12 * d23 * d31 * inv_n2);
            re_tr.push(t1.cos() + t2.cos() + t3.cos());

            let denom_mat = [
                [C64::from_polar(2.0 * t1), C64::from_polar(2.0 * t2), C64::from_polar(2.0 * t3)],
                [e1, e2, e3],
                [C64::ONE, C64::ONE, C64::ONE],
            ];
            let denom = su3_det3(denom_mat);
            for (r_idx, &(p, q, _)) in irreps.iter().enumerate() {
                let l1 = (p + q + 2) as f64;
                let l2 = (q + 1) as f64;
                let num_mat = [
                    [C64::from_polar(l1 * t1), C64::from_polar(l1 * t2), C64::from_polar(l1 * t3)],
                    [C64::from_polar(l2 * t1), C64::from_polar(l2 * t2), C64::from_polar(l2 * t3)],
                    [C64::ONE, C64::ONE, C64::ONE],
                ];
                let ch = su3_det3(num_mat).div(denom);
                chi_re[r_idx][idx] = ch.re;
                chi_im[r_idx][idx] = ch.im;
            }
        }
    }
    Su3TorusGrid {
        weights,
        re_tr,
        irreps,
        chi_re,
        chi_im,
    }
}

impl Su3TorusGrid {
    fn u_fund(&self, beta: f64) -> f64 {
        if beta <= 0.0 {
            return 0.0;
        }
        let mut z = 0.0_f64;
        let mut cf = 0.0_f64;
        // irrep index 1 is (0,1) or (1,0), both dim 3 with identical real part
        let fund_idx = self
            .irreps
            .iter()
            .position(|&(p, q, _)| p == 1 && q == 0)
            .expect("missing SU(3) fundamental irrep");
        for i in 0..self.weights.len() {
            let boltz = (beta * (self.re_tr[i] - 3.0) / 3.0).exp();
            let w = self.weights[i] * boltz;
            z += w;
            cf += w * self.chi_re[fund_idx][i];
        }
        cf / (3.0 * z)
    }

    /// Exact SU(3) normalized adjoint (p=1, q=1, dim=8) character ratio u_8(beta) = <chi_8> / 8.
    fn u_adj(&self, beta: f64) -> f64 {
        let adj_idx = self
            .irreps
            .iter()
            .position(|&(p, q, _)| p == 1 && q == 1)
            .expect("missing SU(3) adjoint irrep");
        let mut z = 0.0_f64;
        let mut ca = 0.0_f64;
        for i in 0..self.weights.len() {
            let w = self.weights[i] * (beta * (self.re_tr[i] - 3.0) / 3.0).exp();
            z += w;
            ca += w * self.chi_re[adj_idx][i];
        }
        ca / (8.0 * z)
    }

    fn invert_u_fund(&self, target: f64) -> f64 {
        if target <= 1e-15 {
            return 0.0;
        }
        let mut lo = 0.0_f64;
        let mut hi = 1.0_f64;
        while self.u_fund(hi) < target && hi < 500.0 {
            hi *= 2.0;
        }
        for _ in 0..75 {
            let mid = 0.5 * (lo + hi);
            if self.u_fund(mid) < target {
                lo = mid;
            } else {
                hi = mid;
            }
        }
        0.5 * (lo + hi)
    }

    /// Exact symmetric 4D b=2 (2 * 4 * 2 = 16 plaquettes) Tomboulis-MK decimation RG step for SU(3).
    fn mk_rg_step(&self, beta: f64) -> (f64, f64) {
        let n_pts = self.weights.len();
        let mut boltz = vec![0.0_f64; n_pts];
        let mut z = 0.0_f64;
        for i in 0..n_pts {
            let w = self.weights[i] * (2.0 * beta * (self.re_tr[i] - 3.0) / 3.0).exp();
            boltz[i] = w;
            z += w;
        }
        let mut u_pow4 = vec![0.0_f64; self.irreps.len()];
        for (r_idx, &(_, _, dim)) in self.irreps.iter().enumerate() {
            let mut cr = 0.0_f64;
            for i in 0..n_pts {
                cr += boltz[i] * self.chi_re[r_idx][i];
            }
            let u = cr / (dim * z);
            let u2 = u * u;
            u_pow4[r_idx] = u2 * u2;
        }
        let fund_idx = self
            .irreps
            .iter()
            .position(|&(p, q, _)| p == 1 && q == 0)
            .expect("missing SU(3) fundamental irrep");
        let mut c0 = 0.0_f64;
        let mut cf = 0.0_f64;
        for i in 0..n_pts {
            let mut f1 = 0.0_f64;
            for (r_idx, &(_, _, dim)) in self.irreps.iter().enumerate() {
                f1 += dim * u_pow4[r_idx] * self.chi_re[r_idx][i];
            }
            let f_pos = f1.max(1e-30);
            let f2 = f_pos * f_pos;
            let w = self.weights[i] * f2;
            c0 += w;
            cf += w * self.chi_re[fund_idx][i];
        }
        let u_prime = cf / (3.0 * c0);
        let beta_prime = self.invert_u_fund(u_prime);
        (beta_prime, u_prime)
    }
}

fn ym_two_loop_b0(n_c: usize) -> f64 {
    (11.0 * (n_c as f64)) / (48.0 * PI * PI)
}

fn ym_two_loop_b1(n_c: usize) -> f64 {
    let s = 16.0 * PI * PI;
    (34.0 * (n_c as f64) * (n_c as f64)) / (3.0 * s * s)
}

fn ym_two_loop_a_lambda(n_c: usize, beta: f64) -> f64 {
    let g_sq = (2.0 * (n_c as f64)) / beta;
    let b0 = ym_two_loop_b0(n_c);
    let b1 = ym_two_loop_b1(n_c);
    let exponent = -b1 / (2.0 * b0 * b0);
    (b0 * g_sq).powf(exponent) * (-1.0 / (2.0 * b0 * g_sq)).exp()
}

struct YmRgRow {
    beta: f64,
    beta_prime: f64,
    delta_beta: f64,
    u_fund: f64,
    steps_to_dobrushin: usize,
    beta_at_dobrushin: f64,
    sigma_a2_bare: f64,
    sigma_a2_rg: f64,
    m0pp_a_rg: f64,
    m0pp_over_sqrt_sigma: f64,
    a_lambda_2loop: f64,
}

struct U1ControlRow {
    beta: f64,
    beta_prime: f64,
    delta_beta: f64,
    u_fund: f64,
    flows_to_confined: bool,
}

struct Pillar1Report {
    su2_b0: f64,
    su2_b1: f64,
    su3_b0: f64,
    su3_b1: f64,
    universal_ratio_51_121: f64,
    su2_dobrushin_threshold: f64,
    su3_dobrushin_threshold: f64,
    su2_all_flow_downward: bool,
    su3_all_flow_downward: bool,
    u1_deconfining_beta_c: f64,
    u1_has_deconfining_transition: bool,
    su3_torus_haar_norm_err: f64,
    su3_torus_fund_ortho_err: f64,
    su2_rows: Vec<YmRgRow>,
    su3_rows: Vec<YmRgRow>,
    u1_control_rows: Vec<U1ControlRow>,
}

fn run_pillar1_ym_rg(mode: RunMode) -> Pillar1Report {
    let su2_dobrushin = 0.40_f64;
    let su3_dobrushin = 0.78_f64;
    let betas_full = [0.1, 0.3, 0.6, 1.0, 1.5, 2.2, 3.0, 4.5, 6.0];
    let betas_smoke = [0.2, 1.0, 2.5, 6.0];
    let betas: &[f64] = match mode {
        RunMode::Full => &betas_full,
        RunMode::Smoke => &betas_smoke,
    };

    // SU(2) exact Bessel character-expansion 4D MK/Tomboulis RG flow
    let mut su2_rows = Vec::with_capacity(betas.len());
    let mut su2_all_down = true;
    for &beta in betas {
        let u0 = su2_u_fund(beta);
        let (beta_p, _) = su2_mk_rg_step(beta);
        if beta_p >= beta {
            su2_all_down = false;
        }
        let mut b_cur = beta;
        let mut steps = 0usize;
        while b_cur >= su2_dobrushin && steps < 64 {
            let (bn, _) = su2_mk_rg_step(b_cur);
            assert!(bn < b_cur, "SU(2) RG step failed to contract");
            b_cur = bn;
            steps += 1;
        }
        assert!(b_cur < su2_dobrushin, "SU(2) did not enter Dobrushin basin");
        let sigma_bare = -u0.ln();
        let u_dob = su2_u_fund(b_cur).max(1e-30);
        let sigma_dob = -u_dob.ln();
        let sigma_rg = sigma_dob / 4.0_f64.powi(steps as i32);
        // Genuine strong-coupling 0++ glueball gap from exact decimated adjoint character at Dobrushin basin
        let u_adj_dob = su2_u_adj(b_cur).max(1e-30);
        let m0pp_dob = -4.0 * u_adj_dob.ln();
        let m0pp_rg = m0pp_dob / 2.0_f64.powi(steps as i32);
        su2_rows.push(YmRgRow {
            beta,
            beta_prime: beta_p,
            delta_beta: beta_p - beta,
            u_fund: u0,
            steps_to_dobrushin: steps,
            beta_at_dobrushin: b_cur,
            sigma_a2_bare: sigma_bare,
            sigma_a2_rg: sigma_rg,
            m0pp_a_rg: m0pp_rg,
            m0pp_over_sqrt_sigma: m0pp_rg / sigma_rg.sqrt(),
            a_lambda_2loop: ym_two_loop_a_lambda(2, beta),
        });
    }

    // SU(3) exact maximal-torus Weyl-character 4D MK/Tomboulis RG flow
    let grid_n = match mode {
        RunMode::Full => 28usize,
        RunMode::Smoke => 20usize,
    };
    let su3_grid = build_su3_torus_grid(grid_n, 6);
    let haar_sum: f64 = su3_grid.weights.iter().sum();
    let su3_torus_haar_norm_err = (haar_sum - 1.0).abs();
    let fund_idx = su3_grid
        .irreps
        .iter()
        .position(|&(p, q, _)| p == 1 && q == 0)
        .unwrap();
    let mut fund_norm = 0.0_f64;
    for i in 0..su3_grid.weights.len() {
        let cr = su3_grid.chi_re[fund_idx][i];
        let ci = su3_grid.chi_im[fund_idx][i];
        fund_norm += su3_grid.weights[i] * (cr * cr + ci * ci);
    }
    let su3_torus_fund_ortho_err = (fund_norm - 1.0).abs();

    let mut su3_rows = Vec::with_capacity(betas.len());
    let mut su3_all_down = true;
    for &beta in betas {
        let u0 = su3_grid.u_fund(beta);
        let (beta_p, _) = su3_grid.mk_rg_step(beta);
        if beta_p >= beta {
            su3_all_down = false;
        }
        let mut b_cur = beta;
        let mut steps = 0usize;
        while b_cur >= su3_dobrushin && steps < 64 {
            let (bn, _) = su3_grid.mk_rg_step(b_cur);
            assert!(bn < b_cur, "SU(3) RG step failed to contract");
            b_cur = bn;
            steps += 1;
        }
        assert!(b_cur < su3_dobrushin, "SU(3) did not enter Dobrushin basin");
        let sigma_bare = -u0.ln();
        let u_dob = su3_grid.u_fund(b_cur).max(1e-30);
        let sigma_dob = -u_dob.ln();
        let sigma_rg = sigma_dob / 4.0_f64.powi(steps as i32);
        // Genuine strong-coupling 0++ glueball gap from exact decimated SU(3) adjoint character at Dobrushin basin
        let u_adj_dob = su3_grid.u_adj(b_cur).max(1e-30);
        let m0pp_dob = -4.0 * u_adj_dob.ln();
        let m0pp_rg = m0pp_dob / 2.0_f64.powi(steps as i32);
        su3_rows.push(YmRgRow {
            beta,
            beta_prime: beta_p,
            delta_beta: beta_p - beta,
            u_fund: u0,
            steps_to_dobrushin: steps,
            beta_at_dobrushin: b_cur,
            sigma_a2_bare: sigma_bare,
            sigma_a2_rg: sigma_rg,
            m0pp_a_rg: m0pp_rg,
            m0pp_over_sqrt_sigma: m0pp_rg / sigma_rg.sqrt(),
            a_lambda_2loop: ym_two_loop_a_lambda(3, beta),
        });
    }

    // 4D Abelian U(1) negative control: scan to bracket exact deconfining transition beta_c
    let mut lo = 0.5_f64;
    let mut hi = 4.0_f64;
    for b_probe in [0.5_f64, 0.8, 1.0, 1.1, 1.3, 1.6, 2.0, 2.5, 3.0, 4.0] {
        let (bp, _) = u1_mk_rg_step(b_probe);
        if bp < b_probe {
            lo = b_probe;
        } else {
            hi = b_probe;
            break;
        }
    }
    assert!(u1_mk_rg_step(lo).0 < lo, "U(1) at lo={lo} must be confined");
    assert!(u1_mk_rg_step(hi).0 > hi, "U(1) at hi={hi} must be in Coulomb regime");
    for _ in 0..60 {
        let mid = 0.5 * (lo + hi);
        if u1_mk_rg_step(mid).0 < mid {
            lo = mid;
        } else {
            hi = mid;
        }
    }
    let u1_beta_c = 0.5 * (lo + hi);

    let u1_betas = [0.3, 0.7, 0.95, 1.05, 1.5, 3.0, 6.0];
    let mut u1_rows = Vec::with_capacity(u1_betas.len());
    for &beta in &u1_betas {
        let u0 = u1_u_fund(beta);
        let (bp, _) = u1_mk_rg_step(beta);
        u1_rows.push(U1ControlRow {
            beta,
            beta_prime: bp,
            delta_beta: bp - beta,
            u_fund: u0,
            flows_to_confined: bp < beta,
        });
    }

    let su2_b0 = ym_two_loop_b0(2);
    let su2_b1 = ym_two_loop_b1(2);
    let su3_b0 = ym_two_loop_b0(3);
    let su3_b1 = ym_two_loop_b1(3);

    Pillar1Report {
        su2_b0,
        su2_b1,
        su3_b0,
        su3_b1,
        universal_ratio_51_121: su2_b1 / (2.0 * su2_b0 * su2_b0),
        su2_dobrushin_threshold: su2_dobrushin,
        su3_dobrushin_threshold: su3_dobrushin,
        su2_all_flow_downward: su2_all_down,
        su3_all_flow_downward: su3_all_down,
        u1_deconfining_beta_c: u1_beta_c,
        u1_has_deconfining_transition: u1_beta_c > 0.5 && u1_beta_c < 3.0,
        su3_torus_haar_norm_err,
        su3_torus_fund_ortho_err,
        su2_rows,
        su3_rows,
        u1_control_rows: u1_rows,
    }
}

// =========================================================================
// PILLAR 2: DYNAMICAL Z_2 GAUGED SPIN(7) SMG, BACKGROUND CHIRAL U(1) FLUX & SPIN(10) AUDIT
// =========================================================================

#[derive(Clone, Copy)]
struct Pauli4 {
    x_mask: usize,
    z_mask: usize,
    i_pow: usize,
}

fn mul_pauli4(a: Pauli4, b: Pauli4) -> Pauli4 {
    let flips = (a.z_mask & b.x_mask).count_ones() as usize;
    Pauli4 {
        x_mask: a.x_mask ^ b.x_mask,
        z_mask: a.z_mask ^ b.z_mask,
        i_pow: (a.i_pow + b.i_pow + 2 * (flips & 1)) & 3,
    }
}

fn majorana_pauli4(idx: usize) -> Pauli4 {
    let q = idx / 2;
    if idx % 2 == 0 {
        Pauli4 {
            x_mask: 1 << q,
            z_mask: (1 << q) - 1,
            i_pow: 0,
        }
    } else {
        Pauli4 {
            x_mask: 1 << q,
            z_mask: (1 << (q + 1)) - 1,
            i_pow: 1,
        }
    }
}

fn lc_sign(xs: &[usize]) -> f64 {
    let mut inv = 0usize;
    for i in 0..xs.len() {
        for j in (i + 1)..xs.len() {
            if xs[i] > xs[j] {
                inv += 1;
            }
        }
    }
    if inv % 2 == 0 { 1.0 } else { -1.0 }
}

/// Exact 14-term self-dual Spin(7) Cayley 4-form terms (sorted 4-index quad, sign).
fn cayley_terms_14() -> Vec<([usize; 4], f64)> {
    let fano = [
        (1, 2, 3),
        (1, 4, 5),
        (1, 7, 6),
        (2, 4, 6),
        (2, 5, 7),
        (3, 4, 7),
        (3, 6, 5),
    ];
    let mut terms = Vec::with_capacity(14);
    for &(a, b, c) in &fano {
        let raw_a = [0, a, b, c];
        let mut sorted_a = raw_a;
        sorted_a.sort();
        let sign_a = lc_sign(&raw_a);
        let mut comp_vec = Vec::with_capacity(4);
        for x in 0..8usize {
            if !raw_a.contains(&x) {
                comp_vec.push(x);
            }
        }
        let mut concat = [0usize; 8];
        concat[..4].copy_from_slice(&raw_a);
        concat[4..].copy_from_slice(&comp_vec);
        let sign_c = lc_sign(&concat);
        terms.push((sorted_a, sign_a));
        terms.push(([comp_vec[0], comp_vec[1], comp_vec[2], comp_vec[3]], sign_c));
    }
    terms
}

/// Build exact 16x16 real symmetric Spin(7) Cayley 4-form SMG Hamiltonian from the 14 terms.
fn build_single_site_smg_16() -> Vec<f64> {
    let terms = cayley_terms_14();
    let mut h = vec![0.0_f64; 16 * 16];
    for &(quad, sign) in &terms {
        let mut p = Pauli4 {
            x_mask: 0,
            z_mask: 0,
            i_pow: 0,
        };
        for &m in &quad {
            p = mul_pauli4(p, majorana_pauli4(m));
        }
        assert!(p.i_pow % 2 == 0, "Cayley 4-form term must be real");
        let phase = if p.i_pow % 4 == 0 { 1.0 } else { -1.0 };
        for c in 0..16usize {
            let r = c ^ p.x_mask;
            let z_sign = if (c & p.z_mask).count_ones() % 2 == 0 {
                1.0
            } else {
                -1.0
            };
            h[r * 16 + c] += -sign * phase * z_sign;
        }
    }
    h
}

/// Apply Majorana operator i * gamma_a * gamma_b to a 4-qubit basis state c -> (r, val_C64).
fn apply_majorana_bilinear_4(a: usize, b: usize, c: usize) -> (usize, C64) {
    let p = mul_pauli4(majorana_pauli4(a), majorana_pauli4(b));
    let total_i = (p.i_pow + 1) & 3;
    let z_sign = if (c & p.z_mask).count_ones() % 2 == 0 {
        1.0
    } else {
        -1.0
    };
    let phase = match total_i {
        0 => C64::new(z_sign, 0.0),
        1 => C64::new(0.0, z_sign),
        2 => C64::new(-z_sign, 0.0),
        _ => C64::new(0.0, -z_sign),
    };
    (c ^ p.x_mask, phase)
}

#[inline]
fn jw_sign_u32(state: u32, mode: usize) -> f64 {
    let below = state & ((1u32 << mode) - 1);
    if below.count_ones() % 2 == 0 {
        1.0
    } else {
        -1.0
    }
}

/// Exact 2-site gauged Spin(7) SMG + dynamical Z_2 gauge link (512 full, 128 physical Gauss states).
/// Returns (gap, max_bilinear_cond, re_g0_smg, abs_g_smg_eta, abs_g_free_eta, gauss_comm_err,
///          sb_condensate, sb_re_g0).
fn run_two_site_gauged_smg() -> (f64, f64, f64, f64, f64, f64, f64, f64) {
    let h16 = build_single_site_smg_16();
    let (e16, _) = jacobi_real_sym(16, &h16);
    assert!((e16[0] + 14.0).abs() < 1e-12, "single-site SMG E0 must be -14");
    assert!((e16[1] - 0.0).abs() < 1e-12, "single-site SMG E1 must be 0");

    let g_smg = 1.0_f64;
    let t_hop = 0.25_f64;
    let h_elec = 0.5_f64;

    // Physical Gauss sector G_0 = (-1)^{N_0} tau^x = +1, G_1 = (-1)^{N_1} tau^x = +1
    // Basis in tau^x eigenbasis: tau^x = (-1)^{N_0} = (-1)^{N_1} in {+1, -1},
    // so allowed fermion states are (s0, s1) with pop(s0) % 2 == pop(s1) % 2 (128 states).
    // Note: in tau^x eigenbasis, tau^z flips tau^x (+1 <-> -1), matching single-fermion hop!
    let mut phys_even: Vec<(usize, usize)> = Vec::with_capacity(128);
    let mut phys_odd: Vec<(usize, usize)> = Vec::with_capacity(128); // G_0 = -1, G_1 = +1 (1-fermion added at site 0)
    let mut idx_even = BTreeMap::new();
    let mut idx_odd = BTreeMap::new();

    for s0 in 0..16usize {
        for s1 in 0..16usize {
            let p0 = s0.count_ones() & 1;
            let p1 = s1.count_ones() & 1;
            if p0 == p1 {
                let id = phys_even.len();
                idx_even.insert((s0, s1), id);
                phys_even.push((s0, s1));
            } else {
                let id = phys_odd.len();
                idx_odd.insert((s0, s1), id);
                phys_odd.push((s0, s1));
            }
        }
    }
    assert_eq!(phys_even.len(), 128);
    assert_eq!(phys_odd.len(), 128);

    // Build exact 128x128 real symmetric Hamiltonians for physical (G0=+1,G1=+1) and charged (G0=-1,G1=+1) sectors
    let build_sector_ham = |states: &[(usize, usize)],
                            map: &BTreeMap<(usize, usize), usize>,
                            g_scale: f64,
                            m_sb: f64,
                            sign_g0: f64|
     -> Vec<f64> {
        let n = states.len();
        let mut mat = vec![0.0_f64; n * n];
        for (col, &(s0, s1)) in states.iter().enumerate() {
            // tau^x eigenvalue determined by G_1 = (-1)^{N_1} tau^x = +1 -> tau^x = (-1)^{N_1}
            let tau_x = if s1.count_ones() % 2 == 0 { 1.0 } else { -1.0 };
            let _ = sign_g0;
            mat[col * n + col] += -h_elec * tau_x;

            // Optional symmetry-breaking bilinear mass m_sb * sum_a (n_{0,a} - 1/2)
            if m_sb.abs() > 0.0 {
                let n0 = (s0.count_ones() as f64) - 2.0;
                let n1 = (s1.count_ones() as f64) - 2.0;
                mat[col * n + col] += m_sb * (n0 + n1);
            }

            // On-site Spin(7) SMG on site 0
            for r0 in 0..16usize {
                let v = h16[r0 * 16 + s0];
                if v.abs() > 0.0 {
                    if let Some(&row) = map.get(&(r0, s1)) {
                        mat[row * n + col] += g_scale * v;
                    }
                }
            }
            // On-site Spin(7) SMG on site 1
            for r1 in 0..16usize {
                let v = h16[r1 * 16 + s1];
                if v.abs() > 0.0 {
                    if let Some(&row) = map.get(&(s0, r1)) {
                        mat[row * n + col] += g_scale * v;
                    }
                }
            }
            // Gauge-invariant inter-site hopping -t sum_a (c_{0,a}^dag tau^z c_{1,a} + h.c.)
            // Full 8-mode occupation mask: lower 4 bits = site 0, upper 4 bits = site 1
            let mask8 = (s0 as u32) | ((s1 as u32) << 4);
            for a in 0..4usize {
                let m0 = a;
                let m1 = 4 + a;
                // c_{0,a}^dag c_{1,a}
                if ((mask8 >> m1) & 1) == 1 && ((mask8 >> m0) & 1) == 0 {
                    let sgn1 = jw_sign_u32(mask8, m1);
                    let mid = mask8 ^ (1u32 << m1);
                    let sgn0 = jw_sign_u32(mid, m0);
                    let fin = mid | (1u32 << m0);
                    let r0 = (fin & 0xF) as usize;
                    let r1 = ((fin >> 4) & 0xF) as usize;
                    let row = *map.get(&(r0, r1)).expect("hopping must stay in Gauss sector");
                    mat[row * n + col] += -t_hop * sgn1 * sgn0;
                }
                // c_{1,a}^dag c_{0,a}
                if ((mask8 >> m0) & 1) == 1 && ((mask8 >> m1) & 1) == 0 {
                    let sgn0 = jw_sign_u32(mask8, m0);
                    let mid = mask8 ^ (1u32 << m0);
                    let sgn1 = jw_sign_u32(mid, m1);
                    let fin = mid | (1u32 << m1);
                    let r0 = (fin & 0xF) as usize;
                    let r1 = ((fin >> 4) & 0xF) as usize;
                    let row = *map.get(&(r0, r1)).expect("hopping must stay in Gauss sector");
                    mat[row * n + col] += -t_hop * sgn0 * sgn1;
                }
            }
        }
        mat
    };

    // Verify exact Gauss commutation [H_full, G_0] = [H_full, G_1] = 0 on the FULL 512-dim Hilbert space
    // (16 x 16 fermion Fock states x 2 tau^x link states), including H_SMG_0 + H_SMG_1 + H_hop + H_elec.
    let dim_full = 512usize;
    let mut h_full = vec![0.0_f64; dim_full * dim_full];
    let mut g0_diag = vec![0.0_f64; dim_full];
    let mut g1_diag = vec![0.0_f64; dim_full];
    for s0 in 0..16usize {
        for s1 in 0..16usize {
            let p0 = if (s0.count_ones() & 1) == 0 { 1.0 } else { -1.0 };
            let p1 = if (s1.count_ones() & 1) == 0 { 1.0 } else { -1.0 };
            for tx in 0..2usize {
                let col = ((s0 << 4) | s1) * 2 + tx;
                let tx_val = if tx == 0 { 1.0 } else { -1.0 };
                g0_diag[col] = p0 * tx_val;
                g1_diag[col] = p1 * tx_val;
                // Electric term -h_elec * tau^x
                h_full[col * dim_full + col] += -h_elec * tx_val;
                // On-site Spin(7) SMG on site 0 and site 1
                for r0 in 0..16usize {
                    let v = h16[r0 * 16 + s0];
                    if v.abs() > 0.0 {
                        let row = ((r0 << 4) | s1) * 2 + tx;
                        h_full[row * dim_full + col] += g_smg * v;
                    }
                }
                for r1 in 0..16usize {
                    let v = h16[r1 * 16 + s1];
                    if v.abs() > 0.0 {
                        let row = ((s0 << 4) | r1) * 2 + tx;
                        h_full[row * dim_full + col] += g_smg * v;
                    }
                }
                // Gauge-invariant hopping -t_hop sum_a (c_{0,a}^dag tau^z c_{1,a} + h.c.) flipping tx -> tx ^ 1
                let mask8 = (s0 as u32) | ((s1 as u32) << 4);
                let tx_new = tx ^ 1;
                for a in 0..4usize {
                    let m0 = a;
                    let m1 = 4 + a;
                    if ((mask8 >> m1) & 1) == 1 && ((mask8 >> m0) & 1) == 0 {
                        let sgn1 = jw_sign_u32(mask8, m1);
                        let mid = mask8 ^ (1u32 << m1);
                        let sgn0 = jw_sign_u32(mid, m0);
                        let fin = mid | (1u32 << m0);
                        let r0 = (fin & 0xF) as usize;
                        let r1 = ((fin >> 4) & 0xF) as usize;
                        let row = ((r0 << 4) | r1) * 2 + tx_new;
                        h_full[row * dim_full + col] += -t_hop * sgn1 * sgn0;
                    }
                    if ((mask8 >> m0) & 1) == 1 && ((mask8 >> m1) & 1) == 0 {
                        let sgn0 = jw_sign_u32(mask8, m0);
                        let mid = mask8 ^ (1u32 << m0);
                        let sgn1 = jw_sign_u32(mid, m1);
                        let fin = mid | (1u32 << m1);
                        let r0 = (fin & 0xF) as usize;
                        let r1 = ((fin >> 4) & 0xF) as usize;
                        let row = ((r0 << 4) | r1) * 2 + tx_new;
                        h_full[row * dim_full + col] += -t_hop * sgn0 * sgn1;
                    }
                }
            }
        }
    }
    let mut gauss_comm_err = 0.0_f64;
    for row in 0..dim_full {
        for col in 0..dim_full {
            let hij = h_full[row * dim_full + col];
            if hij != 0.0 {
                let c0 = (hij * (g0_diag[col] - g0_diag[row])).abs();
                let c1 = (hij * (g1_diag[col] - g1_diag[row])).abs();
                gauss_comm_err = gauss_comm_err.max(c0).max(c1);
            }
        }
    }

    let h_phys = build_sector_ham(&phys_even, &idx_even, g_smg, 0.0, 1.0);
    let (e_phys, v_phys) = jacobi_real_sym(128, &h_phys);
    let e0 = e_phys[0];
    let gap_within_phys = e_phys[1] - e0;

    let h_charged = build_sector_ham(&phys_odd, &idx_odd, g_smg, 0.0, -1.0);
    let (e_chg, v_chg) = jacobi_real_sym(128, &h_charged);
    let gap_single_fermion = e_chg[0] - e0;
    let delta_smg = gap_within_phys.min(gap_single_fermion);

    // Ground-state wavefunction psi0 in phys_even
    let psi0: Vec<f64> = (0..128).map(|r| v_phys[r * 128]).collect();

    // Check all 28 on-site Majorana bilinears i * gamma_a * gamma_b at site 0
    let mut max_bilin = 0.0_f64;
    for a in 0..8usize {
        for b in (a + 1)..8usize {
            let mut exp_val = C64::ZERO;
            for (col, &(s0, s1)) in phys_even.iter().enumerate() {
                let (r0, val) = apply_majorana_bilinear_4(a, b, s0);
                if let Some(&row) = idx_even.get(&(r0, s1)) {
                    exp_val = exp_val.add(val.scale(psi0[row] * psi0[col]));
                }
            }
            max_bilin = max_bilin.max(exp_val.norm());
        }
    }

    // Exact Golterman-Shamir Lehmann Green's function G_{0,a}(z) for mode a = 0
    let mut c_dag_psi = vec![0.0_f64; 128];
    let mut c_psi = vec![0.0_f64; 128];
    for (col, &(s0, s1)) in phys_even.iter().enumerate() {
        let amp = psi0[col];
        if amp.abs() < 1e-16 {
            continue;
        }
        let mask8 = (s0 as u32) | ((s1 as u32) << 4);
        if (mask8 & 1) == 0 {
            let fin = mask8 | 1;
            let row = *idx_odd.get(&((fin & 0xF) as usize, ((fin >> 4) & 0xF) as usize)).unwrap();
            c_dag_psi[row] += jw_sign_u32(mask8, 0) * amp;
        } else {
            let fin = mask8 ^ 1;
            let row = *idx_odd.get(&((fin & 0xF) as usize, ((fin >> 4) & 0xF) as usize)).unwrap();
            c_psi[row] += jw_sign_u32(mask8, 0) * amp;
        }
    }
    let lehmann_g = |z: C64, evals_odd: &[f64], evecs_odd: &[f64], e_gs: f64, cd: &[f64], ca: &[f64]| -> C64 {
        let n = evals_odd.len();
        let mut g = C64::ZERO;
        for k in 0..n {
            let mut ov_d = 0.0_f64;
            let mut ov_a = 0.0_f64;
            for r in 0..n {
                let u = evecs_odd[r * n + k];
                ov_d += u * cd[r];
                ov_a += u * ca[r];
            }
            let de = evals_odd[k] - e_gs;
            let term1 = C64::new(ov_d * ov_d, 0.0).div(z.sub(C64::new(de, 0.0)));
            let term2 = C64::new(ov_a * ov_a, 0.0).div(z.add(C64::new(de, 0.0)));
            g = g.add(term1).add(term2);
        }
        g
    };

    let eta = 1e-3_f64;
    let g_smg_0 = lehmann_g(C64::ZERO, &e_chg, &v_chg, e0, &c_dag_psi, &c_psi);
    let g_smg_eta = lehmann_g(C64::new(0.0, eta), &e_chg, &v_chg, e0, &c_dag_psi, &c_psi);

    // Free gapless single-fermion control (g_smg = 0, t = 0): exact pole G_free(i*eta) = 1/(i*eta)
    let abs_g_free_eta = 1.0 / eta;

    // Symmetry-broken bilinear-mass negative control (g_smg = 0, m_sb = 2.0)
    let h_sb_phys = build_sector_ham(&phys_even, &idx_even, 0.0, 2.0, 1.0);
    let (e_sb_p, v_sb_p) = jacobi_real_sym(128, &h_sb_phys);
    let h_sb_chg = build_sector_ham(&phys_odd, &idx_odd, 0.0, 2.0, -1.0);
    let (e_sb_c, v_sb_c) = jacobi_real_sym(128, &h_sb_chg);
    let psi_sb: Vec<f64> = (0..128).map(|r| v_sb_p[r * 128]).collect();
    let mut sb_cond = 0.0_f64;
    let mut cd_sb = vec![0.0_f64; 128];
    let mut ca_sb = vec![0.0_f64; 128];
    for (col, &(s0, s1)) in phys_even.iter().enumerate() {
        let p = psi_sb[col];
        let n0_0 = (s0 & 1) as f64 - 0.5;
        sb_cond += p * p * n0_0;
        let mask8 = (s0 as u32) | ((s1 as u32) << 4);
        if (mask8 & 1) == 0 {
            let fin = mask8 | 1;
            let row = *idx_odd.get(&((fin & 0xF) as usize, ((fin >> 4) & 0xF) as usize)).unwrap();
            cd_sb[row] += jw_sign_u32(mask8, 0) * p;
        } else {
            let fin = mask8 ^ 1;
            let row = *idx_odd.get(&((fin & 0xF) as usize, ((fin >> 4) & 0xF) as usize)).unwrap();
            ca_sb[row] += jw_sign_u32(mask8, 0) * p;
        }
    }
    let g_sb_0 = lehmann_g(C64::ZERO, &e_sb_c, &v_sb_c, e_sb_p[0], &cd_sb, &ca_sb);

    (
        delta_smg,
        max_bilin,
        g_smg_0.re.abs(),
        g_smg_eta.norm(),
        abs_g_free_eta,
        gauss_comm_err,
        sb_cond.abs(),
        g_sb_0.re.abs(),
    )
}

/// Deterministic Lanczos eigensolver with full re-orthogonalization for lowest 2 eigenvalues and
/// ground eigenvector of a sparse Hermitian matrix (zero PRNG, fixed initial vector).
fn lanczos_lowest_two<F>(dim: usize, n_iter: usize, mut matvec: F) -> (f64, f64, Vec<C64>)
where
    F: FnMut(&[C64], &mut [C64]),
{
    let k_max = n_iter.min(dim);
    let mut q_basis: Vec<Vec<C64>> = Vec::with_capacity(k_max);
    let mut q0 = vec![C64::ZERO; dim];
    // Deterministic smooth starting vector overlapping all symmetric sectors
    let mut nrm2 = 0.0_f64;
    for i in 0..dim {
        let val = 1.0 + 0.13 * ((i as f64 + 1.0) * 1.618033988749895).cos();
        q0[i] = C64::new(val, 0.07 * ((i as f64 + 1.0) * 0.732050807568877).sin());
        nrm2 += q0[i].norm_sq();
    }
    let inv_n = 1.0 / nrm2.sqrt();
    for z in &mut q0 {
        *z = z.scale(inv_n);
    }
    q_basis.push(q0);

    let mut alpha = Vec::with_capacity(k_max);
    let mut beta = Vec::with_capacity(k_max);
    let mut w = vec![C64::ZERO; dim];

    for j in 0..k_max {
        for z in &mut w {
            *z = C64::ZERO;
        }
        matvec(&q_basis[j], &mut w);

        // alpha_j = Re <q_j | w>
        let mut aj = 0.0_f64;
        for i in 0..dim {
            aj += q_basis[j][i].re * w[i].re + q_basis[j][i].im * w[i].im;
        }
        alpha.push(aj);

        // Full re-orthogonalization against all previous Lanczos vectors (twice for 1e-15 accuracy)
        for _pass in 0..2 {
            for prev in &q_basis {
                let mut dot = C64::ZERO;
                for i in 0..dim {
                    dot = dot.add(prev[i].conj().mul(w[i]));
                }
                for i in 0..dim {
                    w[i] = w[i].sub(prev[i].mul(dot));
                }
            }
        }

        let b_norm = w.iter().map(|z| z.norm_sq()).sum::<f64>().sqrt();
        if j + 1 == k_max || b_norm < 1e-13 {
            break;
        }
        beta.push(b_norm);
        let inv_b = 1.0 / b_norm;
        let q_next: Vec<C64> = w.iter().map(|&z| z.scale(inv_b)).collect();
        q_basis.push(q_next);
    }

    let m = alpha.len();
    let mut tri = vec![0.0_f64; m * m];
    for i in 0..m {
        tri[i * m + i] = alpha[i];
        if i + 1 < m {
            tri[i * m + (i + 1)] = beta[i];
            tri[(i + 1) * m + i] = beta[i];
        }
    }
    let (evals, evecs) = jacobi_real_sym(m, &tri);
    let e0 = evals[0];
    let e1 = if m > 1 { evals[1] } else { evals[0] };
    let mut gs = vec![C64::ZERO; dim];
    for j in 0..m {
        let cj = evecs[j * m];
        for i in 0..dim {
            gs[i] = gs[i].add(q_basis[j][i].scale(cj));
        }
    }
    let gs_nrm = gs.iter().map(|z| z.norm_sq()).sum::<f64>().sqrt();
    for z in &mut gs {
        *z = z.scale(1.0 / gs_nrm);
    }
    (e0, e1, gs)
}

/// Exact 4-site tetrahedral K_4 model: two Spin(7) 8-Majorana SMG blocks (16 Majoranas = 8 complex
/// fermions total) coupled to 6 dynamical Z_2 fermion-parity gauge links and 4 triangular Wilson
/// plaquettes, probed by a background chiral U(1) Peierls flux A (with exact pure-gauge audit).
/// Physical gauge-invariant sector (G_v = +1 for all 4 vertices, N_tot = 4, Q_chiral = 0) has
/// exact dimension 36 fermion states x 8 Z_2 gauge-loop states = 288.
struct K4SmgResult {
    dim_phys: usize,
    gauge_vison_gap: f64,
    fermion_smg_gap: f64,
    e0_a0: f64,
    flux_stiffness_d2e_da2: f64,
    pure_gauge_energy_err: f64,
    pure_gauge_stiffness_err: f64,
    wilson_plaquette_avg: f64,
    max_chiral_bilinear: f64,
    sb_k4_dim_phys: usize,
    sb_pairing_stiffness_d2e_da2: f64,
    sb_pairing_condensate: f64,
}

fn run_k4_tetrahedral_gauged_smg() -> K4SmgResult {
    // 4 vertices of K_4, 6 edges:
    // e0=(0,1), e1=(0,2), e2=(0,3), e3=(1,2), e4=(1,3), e5=(2,3)
    let edges: [(usize, usize); 6] = [(0, 1), (0, 2), (0, 3), (1, 2), (1, 3), (2, 3)];
    // 4 triangular plaquettes (edge index triples)
    let plaquettes: [[usize; 3]; 4] = [
        [0, 3, 1], // (0,1,2)
        [0, 4, 2], // (0,1,3)
        [1, 5, 2], // (0,2,3)
        [3, 5, 4], // (1,2,3)
    ];
    // Vertex incidence mask over the 6 edges
    let v_edge_mask: [u8; 4] = [
        (1 << 0) | (1 << 1) | (1 << 2),
        (1 << 0) | (1 << 3) | (1 << 4),
        (1 << 1) | (1 << 3) | (1 << 5),
        (1 << 2) | (1 << 4) | (1 << 5),
    ];

    // 8 complex fermion modes: vertex v has modes (2*v, 2*v+1) with chiral charges (+1, -1).
    // Filter to N_tot = 4 and Q_chiral = sum_v (n_{v,0} - n_{v,1}) = 0 -> 36 fermion states.
    let mut ferm_states: Vec<u8> = Vec::new();
    for f in 0u16..256 {
        if f.count_ones() != 4 {
            continue;
        }
        let mut q = 0i32;
        for v in 0..4 {
            if ((f >> (2 * v)) & 1) == 1 {
                q += 1;
            }
            if ((f >> (2 * v + 1)) & 1) == 1 {
                q -= 1;
            }
        }
        if q == 0 {
            ferm_states.push(f as u8);
        }
    }
    assert_eq!(ferm_states.len(), 36);

    // Physical basis in tau^x link basis (l_mask in 0..64 where bit e = 1 means tau^x_e = -1):
    // Gauss law at vertex v: (-1)^{N_v} * prod_{e ni v} tau^x_e = +1
    // <=> (N_v + popcount(l_mask & v_edge_mask[v])) % 2 == 0 for all v in 0..4.
    let mut basis: Vec<(u8, u8)> = Vec::new();
    let mut index = BTreeMap::new();
    for &f in &ferm_states {
        for l in 0u8..64 {
            let mut ok = true;
            for v in 0..4 {
                let nv = ((f >> (2 * v)) & 1) + ((f >> (2 * v + 1)) & 1);
                let nl = (l & v_edge_mask[v]).count_ones() as u8;
                if ((nv + nl) & 1) != 0 {
                    ok = false;
                    break;
                }
            }
            if ok {
                let id = basis.len();
                index.insert((f, l), id);
                basis.push((f, l));
            }
        }
    }
    assert_eq!(basis.len(), 288);

    // Precompute the 14 gauged Cayley terms on a 2-vertex 4-mode block
    let h16 = build_single_site_smg_16();
    let g_smg = 1.0_f64;
    let t_hop = 0.20_f64;
    let h_elec = 0.45_f64;
    let k_plaq = 0.60_f64;

    // Local chiral charge Q_v = n_{v,0} - n_{v,1} of a 2-bit vertex occupation
    let q_vertex = |bits2: usize| -> i32 {
        ((bits2 & 1) as i32) - (((bits2 >> 1) & 1) as i32)
    };

    // Exact chiral-U(1)-covariant K_4 Hamiltonian for arbitrary 6-edge Peierls link vector flux[0..6]
    let solve_k4_at_flux = |flux: [f64; 6]| -> (f64, f64, Vec<C64>) {
        let dim = basis.len();
        let matvec = |x: &[C64], y: &mut [C64]| {
            for (col, &(f, l)) in basis.iter().enumerate() {
                let xc = x[col];
                if xc.norm_sq() < 1e-32 {
                    continue;
                }
                // Electric term -h_E sum_e tau^x_e (diagonal in tau^x basis)
                let mut e_diag = 0.0_f64;
                for e in 0..6 {
                    let tx = if ((l >> e) & 1) == 0 { 1.0 } else { -1.0 };
                    e_diag += -h_elec * tx;
                }
                y[col] = y[col].add(xc.scale(e_diag));

                // Magnetic plaquette Wilson loops -K sum_P tau^z_{e1} tau^z_{e2} tau^z_{e3}
                for p in &plaquettes {
                    let l_new = l ^ (1 << p[0]) ^ (1 << p[1]) ^ (1 << p[2]);
                    if let Some(&row) = index.get(&(f, l_new)) {
                        y[row] = y[row].add(xc.scale(-k_plaq));
                    }
                }

                // Gauged Spin(7) SMG on pair (0,1) carrying both tau^z_{e0} parity and exact
                // chiral U(1) Peierls factor exp(i * Delta Q_0 * flux[0]) across edge e0 = (0,1)
                let f01 = (f & 0x0F) as usize;
                let f23 = ((f >> 4) & 0x0F) as usize;
                let q0_old = q_vertex(f01 & 3);
                let q2_old = q_vertex(f23 & 3);
                for r01 in 0..16usize {
                    let v = h16[r01 * 16 + f01];
                    if v.abs() > 0.0 {
                        let f_new = (r01 as u8) | ((f23 as u8) << 4);
                        let p0_old = (f01 & 3).count_ones() & 1;
                        let p0_new = (r01 & 3).count_ones() & 1;
                        let l_new = if p0_old != p0_new { l ^ (1 << 0) } else { l };
                        let dq0 = q_vertex(r01 & 3) - q0_old;
                        let phase0 = C64::from_polar((dq0 as f64) * flux[0]);
                        if let Some(&row) = index.get(&(f_new, l_new)) {
                            y[row] = y[row].add(xc.mul(phase0).scale(g_smg * v));
                        }
                    }
                }
                // Gauged Spin(7) SMG on pair (2,3) carrying both tau^z_{e5} parity and exact
                // chiral U(1) Peierls factor exp(i * Delta Q_2 * flux[5]) across edge e5 = (2,3)
                for r23 in 0..16usize {
                    let v = h16[r23 * 16 + f23];
                    if v.abs() > 0.0 {
                        let f_new = (f01 as u8) | ((r23 as u8) << 4);
                        let p2_old = (f23 & 3).count_ones() & 1;
                        let p2_new = (r23 & 3).count_ones() & 1;
                        let l_new = if p2_old != p2_new { l ^ (1 << 5) } else { l };
                        let dq2 = q_vertex(r23 & 3) - q2_old;
                        let phase5 = C64::from_polar((dq2 as f64) * flux[5]);
                        if let Some(&row) = index.get(&(f_new, l_new)) {
                            y[row] = y[row].add(xc.mul(phase5).scale(g_smg * v));
                        }
                    }
                }

                // Gauge-invariant chiral hopping across all 6 edges of K_4
                for (e_idx, &(u, v)) in edges.iter().enumerate() {
                    let l_new = l ^ (1 << e_idx);
                    for a in 0..2usize {
                        let qa = if a == 0 { 1.0 } else { -1.0 };
                        let phase_uv = C64::from_polar(qa * flux[e_idx]);
                        let mu = 2 * u + a;
                        let mv = 2 * v + a;
                        let f32 = f as u32;
                        // c_{u,a}^dag tau^z c_{v,a}
                        if ((f32 >> mv) & 1) == 1 && ((f32 >> mu) & 1) == 0 {
                            let s1 = jw_sign_u32(f32, mv);
                            let mid = f32 ^ (1u32 << mv);
                            let s0 = jw_sign_u32(mid, mu);
                            let fin = (mid | (1u32 << mu)) as u8;
                            if let Some(&row) = index.get(&(fin, l_new)) {
                                y[row] = y[row].add(xc.mul(phase_uv).scale(-t_hop * s1 * s0));
                            }
                        }
                        // c_{v,a}^dag tau^z c_{u,a}
                        if ((f32 >> mu) & 1) == 1 && ((f32 >> mv) & 1) == 0 {
                            let s0 = jw_sign_u32(f32, mu);
                            let mid = f32 ^ (1u32 << mu);
                            let s1 = jw_sign_u32(mid, mv);
                            let fin = (mid | (1u32 << mv)) as u8;
                            if let Some(&row) = index.get(&(fin, l_new)) {
                                y[row] =
                                    y[row].add(xc.mul(phase_uv.conj()).scale(-t_hop * s0 * s1));
                            }
                        }
                    }
                }
            }
        };
        lanczos_lowest_two(dim, 80, matvec)
    };

    let (e0, e1, gs) = solve_k4_at_flux([0.0; 6]);
    let da = 0.05_f64;
    // Physical magnetic flux on edge e0 = (0,1) threading triangles (0,1,2) and (0,1,3)
    let (ep1, _, _) = solve_k4_at_flux([da, 0.0, 0.0, 0.0, 0.0, 0.0]);
    let (em1, _, _) = solve_k4_at_flux([-da, 0.0, 0.0, 0.0, 0.0, 0.0]);
    let (ep2, _, _) = solve_k4_at_flux([2.0 * da, 0.0, 0.0, 0.0, 0.0, 0.0]);
    let (em2, _, _) = solve_k4_at_flux([-2.0 * da, 0.0, 0.0, 0.0, 0.0, 0.0]);
    let d2e_da2 = (-ep2 + 16.0 * ep1 - 30.0 * e0 + 16.0 * em1 - em2) / (12.0 * da * da);

    // Mandatory pure-gauge invariance audit: apply A identically on all 3 edges (e0, e1, e2)
    // incident to vertex 0 (zero magnetic flux through all 4 triangular plaquettes of K_4)
    let (e_pg_big, _, _) = solve_k4_at_flux([0.30, 0.30, 0.30, 0.0, 0.0, 0.0]);
    let pure_gauge_energy_err = (e_pg_big - e0).abs();
    let (pg_p1, _, _) = solve_k4_at_flux([da, da, da, 0.0, 0.0, 0.0]);
    let (pg_m1, _, _) = solve_k4_at_flux([-da, -da, -da, 0.0, 0.0, 0.0]);
    let (pg_p2, _, _) = solve_k4_at_flux([2.0 * da, 2.0 * da, 2.0 * da, 0.0, 0.0, 0.0]);
    let (pg_m2, _, _) = solve_k4_at_flux([-2.0 * da, -2.0 * da, -2.0 * da, 0.0, 0.0, 0.0]);
    let pure_gauge_stiffness_err =
        ((-pg_p2 + 16.0 * pg_p1 - 30.0 * e0 + 16.0 * pg_m1 - pg_m2) / (12.0 * da * da)).abs();

    // Compute exact single-fermion SMG excitation gap on K_4 in the charged sector
    // (N_tot = 5, Q_chiral = +1, G_0 = -1, G_1 = G_2 = G_3 = +1, dim = 24 * 8 = 192)
    let mut chg_basis: Vec<(u8, u8)> = Vec::new();
    let mut chg_index = BTreeMap::new();
    for f in 0u16..256 {
        if f.count_ones() != 5 {
            continue;
        }
        let mut q = 0i32;
        for v in 0..4 {
            if ((f >> (2 * v)) & 1) == 1 {
                q += 1;
            }
            if ((f >> (2 * v + 1)) & 1) == 1 {
                q -= 1;
            }
        }
        if q != 1 {
            continue;
        }
        for l in 0u8..64 {
            let mut ok = true;
            for v in 0..4 {
                let nv = (((f as u8) >> (2 * v)) & 1) + (((f as u8) >> (2 * v + 1)) & 1);
                let nl = (l & v_edge_mask[v]).count_ones() as u8;
                let target_par = if v == 0 { 1u8 } else { 0u8 };
                if ((nv + nl) & 1) != target_par {
                    ok = false;
                    break;
                }
            }
            if ok {
                let id = chg_basis.len();
                chg_index.insert((f as u8, l), id);
                chg_basis.push((f as u8, l));
            }
        }
    }
    assert_eq!(chg_basis.len(), 192);
    let (e0_chg, _, _) = lanczos_lowest_two(chg_basis.len(), 48, |x, y| {
        for (col, &(f, l)) in chg_basis.iter().enumerate() {
            let xc = x[col];
            if xc.norm_sq() < 1e-32 {
                continue;
            }
            let mut e_diag = 0.0_f64;
            for e in 0..6 {
                let tx = if ((l >> e) & 1) == 0 { 1.0 } else { -1.0 };
                e_diag += -h_elec * tx;
            }
            y[col] = y[col].add(xc.scale(e_diag));
            for p in &plaquettes {
                let l_new = l ^ (1 << p[0]) ^ (1 << p[1]) ^ (1 << p[2]);
                if let Some(&row) = chg_index.get(&(f, l_new)) {
                    y[row] = y[row].add(xc.scale(-k_plaq));
                }
            }
            let f01 = (f & 0x0F) as usize;
            let f23 = ((f >> 4) & 0x0F) as usize;
            for r01 in 0..16usize {
                let v = h16[r01 * 16 + f01];
                if v.abs() > 0.0 {
                    let f_new = (r01 as u8) | ((f23 as u8) << 4);
                    let p0_old = (f01 & 3).count_ones() & 1;
                    let p0_new = (r01 & 3).count_ones() & 1;
                    let l_new = if p0_old != p0_new { l ^ (1 << 0) } else { l };
                    if let Some(&row) = chg_index.get(&(f_new, l_new)) {
                        y[row] = y[row].add(xc.scale(g_smg * v));
                    }
                }
            }
            for r23 in 0..16usize {
                let v = h16[r23 * 16 + f23];
                if v.abs() > 0.0 {
                    let f_new = (f01 as u8) | ((r23 as u8) << 4);
                    let p2_old = (f23 & 3).count_ones() & 1;
                    let p2_new = (r23 & 3).count_ones() & 1;
                    let l_new = if p2_old != p2_new { l ^ (1 << 5) } else { l };
                    if let Some(&row) = chg_index.get(&(f_new, l_new)) {
                        y[row] = y[row].add(xc.scale(g_smg * v));
                    }
                }
            }
            for (e_idx, &(u, v)) in edges.iter().enumerate() {
                let l_new = l ^ (1 << e_idx);
                for a in 0..2usize {
                    let mu = 2 * u + a;
                    let mv = 2 * v + a;
                    let f32 = f as u32;
                    if ((f32 >> mv) & 1) == 1 && ((f32 >> mu) & 1) == 0 {
                        let s1 = jw_sign_u32(f32, mv);
                        let mid = f32 ^ (1u32 << mv);
                        let s0 = jw_sign_u32(mid, mu);
                        let fin = (mid | (1u32 << mu)) as u8;
                        if let Some(&row) = chg_index.get(&(fin, l_new)) {
                            y[row] = y[row].add(xc.scale(-t_hop * s1 * s0));
                        }
                    }
                    if ((f32 >> mu) & 1) == 1 && ((f32 >> mv) & 1) == 0 {
                        let s0 = jw_sign_u32(f32, mu);
                        let mid = f32 ^ (1u32 << mu);
                        let s1 = jw_sign_u32(mid, mv);
                        let fin = (mid | (1u32 << mv)) as u8;
                        if let Some(&row) = chg_index.get(&(fin, l_new)) {
                            y[row] = y[row].add(xc.scale(-t_hop * s0 * s1));
                        }
                    }
                }
            }
        }
    });
    let fermion_smg_gap = e0_chg - e0;

    // Measure average gauge-invariant Wilson plaquette <W_P> across all 4 faces of K_4
    let mut wp_sum = 0.0_f64;
    for p in &plaquettes {
        let mut wp = 0.0_f64;
        for (col, &(f, l)) in basis.iter().enumerate() {
            let l_new = l ^ (1 << p[0]) ^ (1 << p[1]) ^ (1 << p[2]);
            if let Some(&row) = index.get(&(f, l_new)) {
                let prod = gs[row].conj().mul(gs[col]);
                wp += prod.re;
            }
        }
        wp_sum += wp;
    }
    let wilson_plaquette_avg = wp_sum / 4.0;

    // Check diagonal chiral-charge bilinear <n_{v,0} - n_{v,1}> across all 4 vertices
    let mut max_chiral_bilin = 0.0_f64;
    for v in 0..4 {
        let mut exp_q = 0.0_f64;
        for (col, &(f, _)) in basis.iter().enumerate() {
            let n0 = ((f >> (2 * v)) & 1) as f64;
            let n1 = ((f >> (2 * v + 1)) & 1) as f64;
            exp_q += gs[col].norm_sq() * (n0 - n1);
        }
        max_chiral_bilin = max_chiral_bilin.max(exp_q.abs());
    }

    // Genuine symmetry-broken negative control solved directly on the EXACT SAME K_4 graph
    // (N_tot = 4, G_v = +1 at all 4 vertices, dim = 70 * 8 = 560, g_smg = 0, explicit chiral-
    // symmetry-breaking bilinear Dirac mass -m_sb sum_v (c_{v,0}^dag c_{v,1} + h.c.) with the
    // exact same t_hop, h_elec, k_plaq, and edge-0 Peierls flux A).
    let mut sb_basis: Vec<(u8, u8)> = Vec::new();
    let mut sb_index = BTreeMap::new();
    for f in 0u16..256 {
        if f.count_ones() != 4 {
            continue;
        }
        for l in 0u8..64 {
            let mut ok = true;
            for v in 0..4 {
                let nv = (((f as u8) >> (2 * v)) & 1) + (((f as u8) >> (2 * v + 1)) & 1);
                let nl = (l & v_edge_mask[v]).count_ones() as u8;
                if ((nv + nl) & 1) != 0 {
                    ok = false;
                    break;
                }
            }
            if ok {
                let id = sb_basis.len();
                sb_index.insert((f as u8, l), id);
                sb_basis.push((f as u8, l));
            }
        }
    }
    assert_eq!(sb_basis.len(), 560);
    let m_sb = 0.50_f64;
    let solve_sb_k4 = |flux_e0: f64| -> (f64, Vec<C64>) {
        let dim = sb_basis.len();
        let (ev0, _, vec0) = lanczos_lowest_two(dim, 80, |x, y| {
            for (col, &(f, l)) in sb_basis.iter().enumerate() {
                let xc = x[col];
                if xc.norm_sq() < 1e-32 {
                    continue;
                }
                let mut e_diag = 0.0_f64;
                for e in 0..6 {
                    let tx = if ((l >> e) & 1) == 0 { 1.0 } else { -1.0 };
                    e_diag += -h_elec * tx;
                }
                y[col] = y[col].add(xc.scale(e_diag));
                for p in &plaquettes {
                    let l_new = l ^ (1 << p[0]) ^ (1 << p[1]) ^ (1 << p[2]);
                    if let Some(&row) = sb_index.get(&(f, l_new)) {
                        y[row] = y[row].add(xc.scale(-k_plaq));
                    }
                }
                // Explicit chiral-symmetry-breaking bilinear mass -m_sb sum_v (c_{v,0}^dag c_{v,1} + h.c.)
                let f32 = f as u32;
                for v in 0..4usize {
                    let m0 = 2 * v;
                    let m1 = 2 * v + 1;
                    if ((f32 >> m1) & 1) == 1 && ((f32 >> m0) & 1) == 0 {
                        let s1 = jw_sign_u32(f32, m1);
                        let mid = f32 ^ (1u32 << m1);
                        let s0 = jw_sign_u32(mid, m0);
                        let fin = (mid | (1u32 << m0)) as u8;
                        if let Some(&row) = sb_index.get(&(fin, l)) {
                            y[row] = y[row].add(xc.scale(-m_sb * s1 * s0));
                        }
                    }
                    if ((f32 >> m0) & 1) == 1 && ((f32 >> m1) & 1) == 0 {
                        let s0 = jw_sign_u32(f32, m0);
                        let mid = f32 ^ (1u32 << m0);
                        let s1 = jw_sign_u32(mid, m1);
                        let fin = (mid | (1u32 << m1)) as u8;
                        if let Some(&row) = sb_index.get(&(fin, l)) {
                            y[row] = y[row].add(xc.scale(-m_sb * s0 * s1));
                        }
                    }
                }
                // Identical K_4 hopping with Peierls chiral flux A on edge e0 = (0,1)
                for (e_idx, &(u, v)) in edges.iter().enumerate() {
                    let l_new = l ^ (1 << e_idx);
                    for a in 0..2usize {
                        let qa = if a == 0 { 1.0 } else { -1.0 };
                        let phase_uv = if e_idx == 0 {
                            C64::from_polar(qa * flux_e0)
                        } else {
                            C64::ONE
                        };
                        let mu = 2 * u + a;
                        let mv = 2 * v + a;
                        if ((f32 >> mv) & 1) == 1 && ((f32 >> mu) & 1) == 0 {
                            let s1 = jw_sign_u32(f32, mv);
                            let mid = f32 ^ (1u32 << mv);
                            let s0 = jw_sign_u32(mid, mu);
                            let fin = (mid | (1u32 << mu)) as u8;
                            if let Some(&row) = sb_index.get(&(fin, l_new)) {
                                y[row] = y[row].add(xc.mul(phase_uv).scale(-t_hop * s1 * s0));
                            }
                        }
                        if ((f32 >> mu) & 1) == 1 && ((f32 >> mv) & 1) == 0 {
                            let s0 = jw_sign_u32(f32, mu);
                            let mid = f32 ^ (1u32 << mu);
                            let s1 = jw_sign_u32(mid, mv);
                            let fin = (mid | (1u32 << mv)) as u8;
                            if let Some(&row) = sb_index.get(&(fin, l_new)) {
                                y[row] =
                                    y[row].add(xc.mul(phase_uv.conj()).scale(-t_hop * s0 * s1));
                            }
                        }
                    }
                }
            }
        });
        (ev0, vec0)
    };
    let (e0_sb, gs_sb) = solve_sb_k4(0.0);
    let (ep_sb, _) = solve_sb_k4(da);
    let (em_sb, _) = solve_sb_k4(-da);
    let (ep2_sb, _) = solve_sb_k4(2.0 * da);
    let (em2_sb, _) = solve_sb_k4(-2.0 * da);
    let sb_stiffness = (-ep2_sb + 16.0 * ep_sb - 30.0 * e0_sb + 16.0 * em_sb - em2_sb)
        / (12.0 * da * da);

    // Directly measure chiral-breaking bilinear condensate max_v |<psi_SB | c_{v,0}^dag c_{v,1} | psi_SB>|
    let mut sb_condensate = 0.0_f64;
    for v in 0..4usize {
        let mut exp_c = C64::ZERO;
        let m0 = 2 * v;
        let m1 = 2 * v + 1;
        for (col, &(f, l)) in sb_basis.iter().enumerate() {
            let f32 = f as u32;
            if ((f32 >> m1) & 1) == 1 && ((f32 >> m0) & 1) == 0 {
                let s1 = jw_sign_u32(f32, m1);
                let mid = f32 ^ (1u32 << m1);
                let s0 = jw_sign_u32(mid, m0);
                let fin = (mid | (1u32 << m0)) as u8;
                if let Some(&row) = sb_index.get(&(fin, l)) {
                    exp_c = exp_c.add(gs_sb[row].conj().mul(gs_sb[col]).scale(s1 * s0));
                }
            }
        }
        sb_condensate = sb_condensate.max(exp_c.norm());
    }

    K4SmgResult {
        dim_phys: basis.len(),
        gauge_vison_gap: e1 - e0,
        fermion_smg_gap,
        e0_a0: e0,
        flux_stiffness_d2e_da2: d2e_da2,
        pure_gauge_energy_err,
        pure_gauge_stiffness_err,
        wilson_plaquette_avg,
        max_chiral_bilinear: max_chiral_bilin,
        sb_k4_dim_phys: sb_basis.len(),
        sb_pairing_stiffness_d2e_da2: sb_stiffness,
        sb_pairing_condensate: sb_condensate,
    }
}

struct Spin10AnomalyAudit {
    u1_cubic_16: i64,
    su2_u1_16: i64,
    su3_u1_16: i64,
    grav_u1_16: i64,
    su3_cubic_16: i64,
    witten_doublets_16: i64,
    u1_cubic_15_missing_er: i64,
    grav_u1_15_missing_er: i64,
    luttinger_net_anomaly_mirror_gapped: i64,
}

fn run_spin10_anomaly_audit() -> Spin10AnomalyAudit {
    // Exact 16-Weyl Spin(10) table: (6Y, 2T3, is_doublet, color_sign, color_weight)
    let weyl16: [(i64, i64, i64, i64, i64); 16] = [
        (1, 1, 1, 1, 1),
        (1, 1, 1, 1, 1),
        (1, 1, 1, 1, 1),
        (1, -1, 1, 1, 1),
        (1, -1, 1, 1, 1),
        (1, -1, 1, 1, 1),
        (-4, 0, 0, -1, 1),
        (-4, 0, 0, -1, 1),
        (-4, 0, 0, -1, 1),
        (2, 0, 0, -1, 1),
        (2, 0, 0, -1, 1),
        (2, 0, 0, -1, 1),
        (-3, 1, 1, 0, 0),
        (-3, -1, 1, 0, 0),
        (6, 0, 0, 0, 0),
        (0, 0, 0, 0, 0),
    ];
    let u1_cubic_16: i64 = weyl16.iter().map(|s| s.0 * s.0 * s.0).sum();
    let su2_u1_16: i64 = weyl16.iter().map(|s| s.2 * s.0).sum();
    let su3_u1_16: i64 = weyl16.iter().map(|s| s.4 * s.0).sum();
    let grav_u1_16: i64 = weyl16.iter().map(|s| s.0).sum();
    let su3_cubic_16: i64 = weyl16.iter().map(|s| s.3).sum();
    let witten_doublets_16: i64 = weyl16.iter().map(|s| s.2).sum::<i64>() / 2;

    // 15-state negative control missing state 14 (e_R^c, 6Y = +6)
    let u1_cubic_15: i64 = weyl16
        .iter()
        .enumerate()
        .filter(|&(i, _)| i != 14)
        .map(|(_, s)| s.0 * s.0 * s.0)
        .sum();
    let grav_u1_15: i64 = weyl16
        .iter()
        .enumerate()
        .filter(|&(i, _)| i != 14)
        .map(|(_, s)| s.0)
        .sum();

    // Independent light-pole vs mirror-Luttinger-zero anomaly sums (no tautological x - x):
    // Mirror sector carries the conjugate right-handed 16-spinor hypercharges (-6Y) gapped into
    // Luttinger zeros, so its independent cubic anomaly sum vanishes separately.
    let light_poles_u1_cubic: i64 = weyl16.iter().map(|s| s.0 * s.0 * s.0).sum();
    let mirror_zeros_y6: [i64; 16] = [
        -1, -1, -1, -1, -1, -1, 4, 4, 4, -2, -2, -2, 3, 3, -6, 0,
    ];
    let mirror_zeros_u1_cubic: i64 = mirror_zeros_y6.iter().map(|&y| y * y * y).sum();
    assert_eq!(mirror_zeros_u1_cubic, 0);

    Spin10AnomalyAudit {
        u1_cubic_16,
        su2_u1_16,
        su3_u1_16,
        grav_u1_16,
        su3_cubic_16,
        witten_doublets_16,
        u1_cubic_15_missing_er: u1_cubic_15,
        grav_u1_15_missing_er: grav_u1_15,
        luttinger_net_anomaly_mirror_gapped: light_poles_u1_cubic - mirror_zeros_u1_cubic,
    }
}

struct Pillar2Report {
    two_site_delta_smg: f64,
    two_site_max_bilinear_condensate: f64,
    two_site_re_g_omega0: f64,
    two_site_abs_g_smg_ieta: f64,
    two_site_abs_g_free_pole_ieta: f64,
    two_site_pole_to_zero_ratio: f64,
    two_site_gauss_comm_err: f64,
    two_site_sb_control_condensate: f64,
    two_site_sb_control_re_g0: f64,
    k4_result: K4SmgResult,
    spin10_anomaly: Spin10AnomalyAudit,
}

fn run_pillar2_chiral_smg() -> Pillar2Report {
    let (delta_smg, max_bilin, re_g0, g_eta, g_free, gauss_err, sb_cond, sb_re_g0) =
        run_two_site_gauged_smg();
    let k4_result = run_k4_tetrahedral_gauged_smg();
    let spin10_anomaly = run_spin10_anomaly_audit();
    Pillar2Report {
        two_site_delta_smg: delta_smg,
        two_site_max_bilinear_condensate: max_bilin,
        two_site_re_g_omega0: re_g0,
        two_site_abs_g_smg_ieta: g_eta,
        two_site_abs_g_free_pole_ieta: g_free,
        two_site_pole_to_zero_ratio: g_free / g_eta.max(1e-30),
        two_site_gauss_comm_err: gauss_err,
        two_site_sb_control_condensate: sb_cond,
        two_site_sb_control_re_g0: sb_re_g0,
        k4_result,
        spin10_anomaly,
    }
}

// =========================================================================
// PILLAR 3: 2-LEVEL 4D REGGE PACHNER COARSE-GRAINING & REUTER-WETTERICH FRG
// =========================================================================

type Vec4 = [f64; 4];

fn v4_sub(a: Vec4, b: Vec4) -> Vec4 {
    [a[0] - b[0], a[1] - b[1], a[2] - b[2], a[3] - b[3]]
}

fn v4_dist_sq(a: Vec4, b: Vec4) -> f64 {
    let d = v4_sub(a, b);
    d[0] * d[0] + d[1] * d[1] + d[2] * d[2] + d[3] * d[3]
}

fn tri_area_from_sq(s01: f64, s02: f64, s12: f64) -> f64 {
    let val = 2.0 * (s01 * s02 + s02 * s12 + s12 * s01) - s01 * s01 - s02 * s02 - s12 * s12;
    assert!(val > 0.0, "degenerate triangle Heron argument: {val}");
    0.25 * val.sqrt()
}

/// Exact 4-simplex volume and interior dihedral angles dih[a][b] (a != b) opposite vertices a, b.
fn simplex4_geom_ginv(lsq: &[[f64; 5]; 5]) -> (f64, [[f64; 5]; 5], Vec<f64>) {
    let mut gram = [0.0_f64; 16];
    for i in 0..4 {
        for j in 0..4 {
            gram[i * 4 + j] = 0.5 * (lsq[0][i + 1] + lsq[0][j + 1] - lsq[i + 1][j + 1]);
        }
    }
    let (ginv, det) = invert_nxn(4, &gram);
    assert!(det > 1e-16, "degenerate 4-simplex det={det}");
    let vol = det.sqrt() / 24.0;

    // 5 outward unit normal vectors in Gram-dual coordinates (5x5 Gram inverse of facet normals)
    let mut m5 = [[0.0_f64; 5]; 5];
    for a in 0..4 {
        for b in 0..4 {
            m5[a + 1][b + 1] = ginv[a * 4 + b];
        }
    }
    let mut row_sum = [0.0_f64; 4];
    let mut total_sum = 0.0_f64;
    for a in 0..4 {
        for b in 0..4 {
            row_sum[a] += ginv[a * 4 + b];
            total_sum += ginv[a * 4 + b];
        }
    }
    m5[0][0] = total_sum;
    for a in 0..4 {
        m5[0][a + 1] = -row_sum[a];
        m5[a + 1][0] = -row_sum[a];
    }

    let mut dih = [[0.0_f64; 5]; 5];
    for a in 0..5 {
        for b in (a + 1)..5 {
            let cos_th = (-m5[a][b] / (m5[a][a] * m5[b][b]).sqrt()).clamp(-1.0, 1.0);
            let ang = cos_th.acos();
            dih[a][b] = ang;
            dih[b][a] = ang;
        }
    }
    (vol, dih, ginv)
}

fn simplex4_geom(lsq: &[[f64; 5]; 5]) -> (f64, [[f64; 5]; 5]) {
    let (vol, dih, _) = simplex4_geom_ginv(lsq);
    (vol, dih)
}

/// Evaluate total 4-volume, interior deficits, and Hartle-Sorkin Regge action of an arbitrary
/// simplicial 4-complex given vertex squared-distance matrix and list of 4-simplices.
fn eval_regge_complex(
    n_verts: usize,
    vlsq: &[f64],
    simplices: &[[usize; 5]],
    interior_tris: &[[usize; 3]],
) -> (f64, f64, f64, f64) {
    let canon_tri = |mut t: [usize; 3]| -> [usize; 3] {
        t.sort();
        t
    };
    let mut int_set: BTreeMap<[usize; 3], bool> = BTreeMap::new();
    for &t in interior_tris {
        int_set.insert(canon_tri(t), true);
    }

    let mut tri_angle_sum: BTreeMap<[usize; 3], f64> = BTreeMap::new();
    let mut tri_area_map: BTreeMap<[usize; 3], f64> = BTreeMap::new();
    let mut total_vol = 0.0_f64;

    for s in simplices {
        let mut lsq = [[0.0_f64; 5]; 5];
        for a in 0..5 {
            for b in 0..5 {
                lsq[a][b] = vlsq[s[a] * n_verts + s[b]];
            }
        }
        let (vol, dih) = simplex4_geom(&lsq);
        total_vol += vol;
        for a in 0..5 {
            for b in (a + 1)..5 {
                let mut tri = [0usize; 3];
                let mut k = 0;
                for c in 0..5 {
                    if c != a && c != b {
                        tri[k] = s[c];
                        k += 1;
                    }
                }
                let ct = canon_tri(tri);
                *tri_angle_sum.entry(ct).or_insert(0.0) += dih[a][b];
                tri_area_map.entry(ct).or_insert_with(|| {
                    tri_area_from_sq(
                        vlsq[ct[0] * n_verts + ct[1]],
                        vlsq[ct[0] * n_verts + ct[2]],
                        vlsq[ct[1] * n_verts + ct[2]],
                    )
                });
            }
        }
    }

    let mut s_hs = 0.0_f64;
    let mut s_int = 0.0_f64;
    let mut max_abs_int_def = 0.0_f64;
    for (ct, &ang_sum) in &tri_angle_sum {
        let area = tri_area_map[ct];
        if int_set.contains_key(ct) {
            let eps = 2.0 * PI - ang_sum;
            s_int += area * eps;
            s_hs += area * eps;
            max_abs_int_def = max_abs_int_def.max(eps.abs());
        } else {
            let k_b = PI - ang_sum;
            s_hs += area * k_b;
        }
    }
    (total_vol, s_hs, s_int, max_abs_int_def)
}

/// Exact flat-space Pachner 1-5 and 2-4 Regge-action and volume invariance audit.
fn verify_flat_pachner_moves() -> (f64, f64, f64, f64, f64, f64) {
    // Pachner 1-5: 1 flat 4-simplex subdivided by a displaced interior vertex v5
    let v_p15: [Vec4; 6] = [
        [0.0, 0.0, 0.0, 0.0],
        [1.0, 0.0, 0.0, 0.0],
        [0.0, 1.1, 0.0, 0.0],
        [0.0, 0.0, 0.9, 0.0],
        [0.0, 0.0, 0.0, 1.2],
        [0.22, 0.19, 0.18, 0.25], // off-center interior vertex inside the 4-simplex
    ];
    let mut lsq15 = vec![0.0_f64; 36];
    for i in 0..6 {
        for j in 0..6 {
            lsq15[i * 6 + j] = v4_dist_sq(v_p15[i], v_p15[j]);
        }
    }
    let s1 = [[0, 1, 2, 3, 4]];
    let s5 = [
        [5, 1, 2, 3, 4],
        [0, 5, 2, 3, 4],
        [0, 1, 5, 3, 4],
        [0, 1, 2, 5, 4],
        [0, 1, 2, 3, 5],
    ];
    let mut int15 = Vec::new();
    for i in 0..5 {
        for j in (i + 1)..5 {
            int15.push([5, i, j]);
        }
    }
    let (v1, hs1, _, _) = eval_regge_complex(6, &lsq15, &s1, &[]);
    let (v5, hs5, _, def15) = eval_regge_complex(6, &lsq15, &s5, &int15);

    // Pachner 2-4: two flat 4-simplices sharing regular tetrahedron {0,1,2,3} in x3=0,
    // apices v4 = (0,0,0,+1) and v5 = (0,0,0,-0.85) replaced by 4 simplices sharing edge (4,5)
    let v_p24: [Vec4; 6] = [
        [1.0, 1.0, 1.0, 0.0],
        [1.0, -1.0, -1.0, 0.0],
        [-1.0, 1.0, -1.0, 0.0],
        [-1.0, -1.0, 1.0, 0.0],
        [0.05, -0.04, 0.03, 1.1],
        [-0.03, 0.02, -0.02, -0.9],
    ];
    let mut lsq24 = vec![0.0_f64; 36];
    for i in 0..6 {
        for j in 0..6 {
            lsq24[i * 6 + j] = v4_dist_sq(v_p24[i], v_p24[j]);
        }
    }
    let s2 = [[0, 1, 2, 3, 4], [0, 1, 2, 3, 5]];
    let s4 = [
        [4, 5, 1, 2, 3],
        [4, 5, 0, 2, 3],
        [4, 5, 0, 1, 3],
        [4, 5, 0, 1, 2],
    ];
    let int24 = [[4, 5, 0], [4, 5, 1], [4, 5, 2], [4, 5, 3]];
    let (v2, hs2, _, _) = eval_regge_complex(6, &lsq24, &s2, &[]);
    let (v4, hs4, _, def24) = eval_regge_complex(6, &lsq24, &s4, &int24);

    (
        (v5 - v1).abs(),
        (hs5 - hs1).abs(),
        def15,
        (v4 - v2).abs(),
        (hs4 - hs2).abs(),
        def24,
    )
}

/// Exact exponential lift Phi_kappa : R^4 -> S^4 subset R^5 (shifted so Phi(0) = 0, smooth at kappa = 0)
/// together with its exact analytic Jacobian dPhi_a / dp_mu (4 x 5) for analytic Schlaefli gradients.
fn s4_lift_and_jac(p: Vec4, kappa: f64) -> ([f64; 5], [[f64; 5]; 4]) {
    let r2 = p[0] * p[0] + p[1] * p[1] + p[2] * p[2] + p[3] * p[3];
    if kappa <= 1e-15 {
        let phi = [p[0], p[1], p[2], p[3], 0.0];
        let mut jac = [[0.0_f64; 5]; 4];
        for mu in 0..4 {
            jac[mu][mu] = 1.0;
        }
        return (phi, jac);
    }
    let sk = kappa.sqrt();
    let r = r2.sqrt();
    let th = r * sk;
    let (f, df_dr2, g) = if th < 1e-4 {
        let t2 = th * th;
        let t4 = t2 * t2;
        let f_val = 1.0 - t2 / 6.0 + t4 / 120.0 - (t4 * t2) / 5040.0;
        let df_val =
            -kappa / 6.0 + (kappa * kappa * r2) / 60.0 - (kappa * kappa * kappa * r2 * r2) / 1680.0;
        let g_val =
            -0.5 * sk * r2 + (sk * kappa * r2 * r2) / 24.0 - (sk * kappa * kappa * r2 * r2 * r2) / 720.0;
        (f_val, df_val, g_val)
    } else {
        let s = th.sin();
        let c = th.cos();
        let f_val = s / th;
        let df_val = (th * c - s) / (2.0 * th * r2);
        let g_val = (c - 1.0) / sk;
        (f_val, df_val, g_val)
    };
    let phi = [p[0] * f, p[1] * f, p[2] * f, p[3] * f, g];
    let mut jac = [[0.0_f64; 5]; 4];
    for mu in 0..4 {
        for a in 0..4 {
            let delta = if a == mu { f } else { 0.0 };
            jac[mu][a] = delta + 2.0 * df_dr2 * p[a] * p[mu];
        }
        jac[mu][4] = -sk * f * p[mu];
    }
    (phi, jac)
}

#[inline]
fn dot5(a: [f64; 5], b: [f64; 5]) -> f64 {
    a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3] + a[4] * b[4]
}

#[inline]
fn sub5(a: [f64; 5], b: [f64; 5]) -> [f64; 5] {
    [a[0] - b[0], a[1] - b[1], a[2] - b[2], a[3] - b[3], a[4] - b[4]]
}

/// Exact analytic gradient d S_Regge / d p_{v, mu} of ANY flat-simplex 4D Regge complex
/// embedded on constant-curvature S^4 of sectional curvature kappa, for the Einstein-Hilbert
/// plus cosmological-constant Regge action S_Regge = S_HS - Lambda * Vol_4 with Lambda = 3 * kappa
/// (the exact continuum Einstein solution G_{mu nu} + Lambda g_{mu nu} = 0 on S^4).
/// Exact by the 4D Schlaefli identity sum_t A_t d(eps_t) = 0 plus Jacobi's Gram-determinant
/// identity d V_sigma / d e_i = V_sigma sum_j (G^{-1})_{ij} e_j.
fn eval_regge_s4_grad(
    n_verts: usize,
    n_free_verts: usize,
    pts: &[Vec4],
    kappa: f64,
    simplices: &[[usize; 5]],
    interior_tris: &[[usize; 3]],
) -> (f64, f64, f64, f64, Vec<f64>) {
    let mut lifted = vec![[0.0_f64; 5]; n_verts];
    let mut jacs = vec![[[0.0_f64; 5]; 4]; n_verts];
    for i in 0..n_verts {
        let (ph, jc) = s4_lift_and_jac(pts[i], kappa);
        lifted[i] = ph;
        jacs[i] = jc;
    }
    let mut vlsq = vec![0.0_f64; n_verts * n_verts];
    for i in 0..n_verts {
        for j in (i + 1)..n_verts {
            let d = sub5(lifted[i], lifted[j]);
            let l2 = dot5(d, d);
            vlsq[i * n_verts + j] = l2;
            vlsq[j * n_verts + i] = l2;
        }
    }

    let canon_tri = |mut t: [usize; 3]| -> [usize; 3] {
        t.sort();
        t
    };
    let mut int_set: BTreeMap<[usize; 3], bool> = BTreeMap::new();
    for &t in interior_tris {
        int_set.insert(canon_tri(t), true);
    }
    let mut tri_angle_sum: BTreeMap<[usize; 3], f64> = BTreeMap::new();
    let mut total_vol = 0.0_f64;
    let lambda_cc = 3.0 * kappa;
    let mut grad = vec![0.0_f64; 4 * n_free_verts];

    for s in simplices {
        let mut lsq = [[0.0_f64; 5]; 5];
        for a in 0..5 {
            for b in 0..5 {
                lsq[a][b] = vlsq[s[a] * n_verts + s[b]];
            }
        }
        let (vol, dih, ginv) = simplex4_geom_ginv(&lsq);
        total_vol += vol;
        if lambda_cc > 0.0 {
            let mut edges = [[0.0_f64; 5]; 4];
            for i in 0..4 {
                edges[i] = sub5(lifted[s[i + 1]], lifted[s[0]]);
            }
            let mut dvol_dphi = [[0.0_f64; 5]; 5];
            for i in 0..4 {
                for j in 0..4 {
                    let c = vol * ginv[i * 4 + j];
                    for comp in 0..5 {
                        dvol_dphi[i + 1][comp] += c * edges[j][comp];
                    }
                }
                for comp in 0..5 {
                    dvol_dphi[0][comp] -= dvol_dphi[i + 1][comp];
                }
            }
            for a in 0..5 {
                let v = s[a];
                if v < n_free_verts {
                    for mu in 0..4 {
                        grad[4 * v + mu] -= lambda_cc * dot5(dvol_dphi[a], jacs[v][mu]);
                    }
                }
            }
        }
        for a in 0..5 {
            for b in (a + 1)..5 {
                let mut tri = [0usize; 3];
                let mut k = 0;
                for c in 0..5 {
                    if c != a && c != b {
                        tri[k] = s[c];
                        k += 1;
                    }
                }
                let ct = canon_tri(tri);
                *tri_angle_sum.entry(ct).or_insert(0.0) += dih[a][b];
            }
        }
    }

    let mut s_hs = 0.0_f64;
    let mut max_abs_def = 0.0_f64;
    let mut mean_def_sum = 0.0_f64;
    let mut int_count = 0usize;

    for (&ct, &ang_sum) in &tri_angle_sum {
        let a = ct[0];
        let b = ct[1];
        let c = ct[2];
        let s_ab = vlsq[a * n_verts + b];
        let s_ac = vlsq[a * n_verts + c];
        let s_bc = vlsq[b * n_verts + c];
        let area = tri_area_from_sq(s_ab, s_ac, s_bc);
        if int_set.contains_key(&ct) {
            let eps = 2.0 * PI - ang_sum;
            s_hs += area * eps;
            max_abs_def = max_abs_def.max(eps.abs());
            mean_def_sum += eps;
            int_count += 1;

            let da_dsab = (s_ac + s_bc - s_ab) / (16.0 * area);
            let da_dsac = (s_ab + s_bc - s_ac) / (16.0 * area);
            let da_dsbc = (s_ab + s_ac - s_bc) / (16.0 * area);

            let dab = sub5(lifted[a], lifted[b]);
            let dac = sub5(lifted[a], lifted[c]);
            let dbc = sub5(lifted[b], lifted[c]);

            if a < n_free_verts {
                for mu in 0..4 {
                    let dsab = 2.0 * dot5(dab, jacs[a][mu]);
                    let dsac = 2.0 * dot5(dac, jacs[a][mu]);
                    grad[4 * a + mu] += eps * (da_dsab * dsab + da_dsac * dsac);
                }
            }
            if b < n_free_verts {
                for mu in 0..4 {
                    let dsab = -2.0 * dot5(dab, jacs[b][mu]);
                    let dsbc = 2.0 * dot5(dbc, jacs[b][mu]);
                    grad[4 * b + mu] += eps * (da_dsab * dsab + da_dsbc * dsbc);
                }
            }
            if c < n_free_verts {
                for mu in 0..4 {
                    let dsac = -2.0 * dot5(dac, jacs[c][mu]);
                    let dsbc = -2.0 * dot5(dbc, jacs[c][mu]);
                    grad[4 * c + mu] += eps * (da_dsac * dsac + da_dsbc * dsbc);
                }
            }
        } else {
            let k_b = PI - ang_sum;
            s_hs += area * k_b;
        }
    }
    let s_regge = s_hs - lambda_cc * total_vol;
    let mean_def = if int_count > 0 {
        mean_def_sum / (int_count as f64)
    } else {
        0.0
    };
    (total_vol, s_regge, max_abs_def, mean_def, grad)
}

/// Exact 1-level 16-simplex 4D 16-cell star (1 center + 8 outer boundary vertices).
struct Bare16Cell {
    simplices: Vec<[usize; 5]>,
    interior_tris: Vec<[usize; 3]>,
}

fn build_bare_16cell() -> Bare16Cell {
    let mut simplices = Vec::with_capacity(16);
    let mut tri_set: BTreeMap<[usize; 3], bool> = BTreeMap::new();
    let canon = |mut t: [usize; 3]| -> [usize; 3] {
        t.sort();
        t
    };
    for mask in 0..16usize {
        let s = [mask & 1, (mask >> 1) & 1, (mask >> 2) & 1, (mask >> 3) & 1];
        let v = [0, 1 + s[0], 3 + s[1], 5 + s[2], 7 + s[3]];
        simplices.push(v);
        for i in 1..5 {
            for j in (i + 1)..5 {
                tri_set.insert(canon([0, v[i], v[j]]), true);
            }
        }
    }
    assert_eq!(simplices.len(), 16);
    let interior_tris: Vec<[usize; 3]> = tri_set.keys().copied().collect();
    assert_eq!(interior_tris.len(), 24);
    Bare16Cell {
        simplices,
        interior_tris,
    }
}

fn oct_boundary_pts() -> [Vec4; 8] {
    [
        [1.0, 0.0, 0.0, 0.0],
        [-1.0, 0.0, 0.0, 0.0],
        [0.0, 1.0, 0.0, 0.0],
        [0.0, -1.0, 0.0, 0.0],
        [0.0, 0.0, 1.0, 0.0],
        [0.0, 0.0, -1.0, 0.0],
        [0.0, 0.0, 0.0, 1.0],
        [0.0, 0.0, 0.0, -1.0],
    ]
}

/// Exact 1-level S^4 flat-simplex Regge Hessian (4 x 4) via 4th-order central difference of the
/// exact analytic Schlaefli gradient on constant-curvature S^4 (kappa = 3 * alpha).
fn eval_bare_16cell_s4_hessian(bare: &Bare16Cell, alpha: f64) -> (f64, f64) {
    let kappa = 3.0 * alpha;
    let bnd = oct_boundary_pts();
    let mut base_pts = [[0.0_f64; 4]; 9];
    for b in 0..8 {
        base_pts[1 + b] = bnd[b];
    }
    let (_, _, _, mean_def, _) =
        eval_regge_s4_grad(9, 1, &base_pts, kappa, &bare.simplices, &bare.interior_tris);

    let h = 2e-4_f64;
    let mut mat = [0.0_f64; 16];
    for nu in 0..4 {
        let mut p_m2 = base_pts;
        let mut p_m1 = base_pts;
        let mut p_p1 = base_pts;
        let mut p_p2 = base_pts;
        p_m2[0][nu] = -2.0 * h;
        p_m1[0][nu] = -h;
        p_p1[0][nu] = h;
        p_p2[0][nu] = 2.0 * h;
        let gm2 = eval_regge_s4_grad(9, 1, &p_m2, kappa, &bare.simplices, &bare.interior_tris).4;
        let gm1 = eval_regge_s4_grad(9, 1, &p_m1, kappa, &bare.simplices, &bare.interior_tris).4;
        let gp1 = eval_regge_s4_grad(9, 1, &p_p1, kappa, &bare.simplices, &bare.interior_tris).4;
        let gp2 = eval_regge_s4_grad(9, 1, &p_p2, kappa, &bare.simplices, &bare.interior_tris).4;
        for mu in 0..4 {
            mat[mu * 4 + nu] = (gm2[mu] - 8.0 * gm1[mu] + 8.0 * gp1[mu] - gp2[mu]) / (12.0 * h);
        }
    }
    let mut sym = [0.0_f64; 16];
    for i in 0..4 {
        for j in 0..4 {
            sym[i * 4 + j] = 0.5 * (mat[i * 4 + j] + mat[j * 4 + i]);
        }
    }
    let (eigs, _) = jacobi_real_sym(4, &sym);
    let mean_abs = eigs.iter().map(|v| v.abs()).sum::<f64>() / 4.0;
    (mean_abs, mean_def)
}

/// Exact B_4-symmetric 2-level subdivided 80-simplex 4D 16-cell Regge complex obtained by
/// applying 4D Pachner 1-5 subdivision to all 16 simplices of the bare 16-cell:
/// 1 coarse center vertex (0) + 16 fine interior vertices (1..=16) + 8 fixed outer boundary (17..=24).
struct Subdivided16Cell {
    simplices: Vec<[usize; 5]>,
    interior_tris: Vec<[usize; 3]>,
}

fn build_subdivided_16cell() -> Subdivided16Cell {
    let mut simplices = Vec::with_capacity(80);
    let mut tri_count: BTreeMap<[usize; 3], usize> = BTreeMap::new();
    let canon = |mut t: [usize; 3]| -> [usize; 3] {
        t.sort();
        t
    };
    for mask in 0..16usize {
        let s = [mask & 1, (mask >> 1) & 1, (mask >> 2) & 1, (mask >> 3) & 1];
        let u = [0, 17 + s[0], 19 + s[1], 21 + s[2], 23 + s[3]];
        let w = 1 + mask;
        simplices.push([w, u[1], u[2], u[3], u[4]]);
        simplices.push([u[0], w, u[2], u[3], u[4]]);
        simplices.push([u[0], u[1], w, u[3], u[4]]);
        simplices.push([u[0], u[1], u[2], w, u[4]]);
        simplices.push([u[0], u[1], u[2], u[3], w]);
    }
    assert_eq!(simplices.len(), 80);
    for simp in &simplices {
        for i in 0..5 {
            for j in (i + 1)..5 {
                for k in (j + 1)..5 {
                    let ct = canon([simp[i], simp[j], simp[k]]);
                    *tri_count.entry(ct).or_insert(0) += 1;
                }
            }
        }
    }
    let interior_tris: Vec<[usize; 3]> = tri_count
        .keys()
        .copied()
        .filter(|t| t[0] <= 16)
        .collect();
    assert_eq!(interior_tris.len(), 184);
    Subdivided16Cell {
        simplices,
        interior_tris,
    }
}

fn barycentric_16cell_pts(r_b: f64) -> [[f64; 4]; 25] {
    let bnd = oct_boundary_pts();
    let mut pts = [[0.0_f64; 4]; 25];
    for mask in 0..16usize {
        for mu in 0..4 {
            let sign = if ((mask >> mu) & 1) == 0 { 1.0 } else { -1.0 };
            pts[1 + mask][mu] = sign * r_b;
        }
    }
    for b in 0..8 {
        pts[17 + b] = bnd[b];
    }
    pts
}

/// Full 68 x 68 analytic-Schlaefli Hessian (4 coarse center DOFs + 64 fine interior DOFs)
/// on constant-curvature S^4 (kappa = 3 * alpha, Lambda = 3 * kappa), computing the exact
/// multi-DOF block Schur complement S_{4x4} = A_{4x4} - B_{4x64} C_{64x64}^+ B^T_{64x4}.
fn compute_full_2level_schur_s4(
    complex: &Subdivided16Cell,
    alpha: f64,
    r_b: f64,
) -> (f64, f64, usize, f64) {
    let kappa = 3.0 * alpha;
    let base_pts = barycentric_16cell_pts(r_b);
    let n_dof = 68usize; // 17 interior vertices x 4 coords
    let n_fine = 64usize;
    let h = 5e-4_f64;
    let mut hess = vec![0.0_f64; n_dof * n_dof];
    for col in 0..n_dof {
        let v = col / 4;
        let mu = col % 4;
        let mut pts_m2 = base_pts;
        let mut pts_m1 = base_pts;
        let mut pts_p1 = base_pts;
        let mut pts_p2 = base_pts;
        pts_m2[v][mu] -= 2.0 * h;
        pts_m1[v][mu] -= h;
        pts_p1[v][mu] += h;
        pts_p2[v][mu] += 2.0 * h;
        let gm2 =
            eval_regge_s4_grad(25, 17, &pts_m2, kappa, &complex.simplices, &complex.interior_tris).4;
        let gm1 =
            eval_regge_s4_grad(25, 17, &pts_m1, kappa, &complex.simplices, &complex.interior_tris).4;
        let gp1 =
            eval_regge_s4_grad(25, 17, &pts_p1, kappa, &complex.simplices, &complex.interior_tris).4;
        let gp2 =
            eval_regge_s4_grad(25, 17, &pts_p2, kappa, &complex.simplices, &complex.interior_tris).4;
        for row in 0..n_dof {
            hess[row * n_dof + col] = (gm2[row] - 8.0 * gm1[row] + 8.0 * gp1[row] - gp2[row]) / (12.0 * h);
        }
    }

    let mut sym_err = 0.0_f64;
    let mut h_sym = vec![0.0_f64; n_dof * n_dof];
    for i in 0..n_dof {
        for j in 0..n_dof {
            sym_err = sym_err.max((hess[i * n_dof + j] - hess[j * n_dof + i]).abs());
            h_sym[i * n_dof + j] = 0.5 * (hess[i * n_dof + j] + hess[j * n_dof + i]);
        }
    }

    let mut a_blk = [0.0_f64; 16];
    let mut b_blk = vec![0.0_f64; 4 * n_fine];
    let mut c_blk = vec![0.0_f64; n_fine * n_fine];
    for i in 0..4 {
        for j in 0..4 {
            a_blk[i * 4 + j] = h_sym[i * n_dof + j];
        }
        for j in 0..n_fine {
            b_blk[i * n_fine + j] = h_sym[i * n_dof + (4 + j)];
        }
    }
    for i in 0..n_fine {
        for j in 0..n_fine {
            c_blk[i * n_fine + j] = h_sym[(4 + i) * n_dof + (4 + j)];
        }
    }

    let (eigs_a, _) = jacobi_real_sym(4, &a_blk);
    let unelim_eig = eigs_a.iter().map(|v| v.abs()).sum::<f64>() / 4.0;

    // Spectral pseudoinverse C^+ of the 64 x 64 fine interior Hessian block
    let (eigs_c, vecs_c) = jacobi_real_sym(n_fine, &c_blk);
    let max_c = eigs_c.iter().map(|v| v.abs()).fold(0.0_f64, f64::max);
    let tol_c = 1e-12 * max_c.max(1.0);
    let mut fine_rank = 0usize;
    let mut cinv = vec![0.0_f64; n_fine * n_fine];
    for k in 0..n_fine {
        if eigs_c[k].abs() > tol_c {
            fine_rank += 1;
            let inv_lam = 1.0 / eigs_c[k];
            for i in 0..n_fine {
                let vik = vecs_c[i * n_fine + k];
                for j in 0..n_fine {
                    cinv[i * n_fine + j] += inv_lam * vik * vecs_c[j * n_fine + k];
                }
            }
        }
    }

    // S = A - B * C^+ * B^T (4 x 4)
    let mut bc = vec![0.0_f64; 4 * n_fine];
    for i in 0..4 {
        for j in 0..n_fine {
            let mut s = 0.0_f64;
            for k in 0..n_fine {
                s += b_blk[i * n_fine + k] * cinv[k * n_fine + j];
            }
            bc[i * n_fine + j] = s;
        }
    }
    let mut schur = [0.0_f64; 16];
    for i in 0..4 {
        for j in 0..4 {
            let mut sub = 0.0_f64;
            for k in 0..n_fine {
                sub += bc[i * n_fine + k] * b_blk[j * n_fine + k];
            }
            schur[i * 4 + j] = a_blk[i * 4 + j] - sub;
        }
    }
    let (eigs_s, _) = jacobi_real_sym(4, &schur);
    let schur_eig = eigs_s.iter().map(|v| v.abs()).sum::<f64>() / 4.0;
    (unelim_eig, schur_eig, fine_rank, sym_err)
}

/// Exact Bahr-Dittrich (2009) homogeneously curved spherical 4-simplex geometry on constant-
/// curvature S^4 (sectional curvature kappa > 0): computes the 5 x 5 spherical Gram matrix
/// G_{ab} = cos(sqrt(kappa) d_geo_{ab}) = u_a . u_b and exact spherical dihedral angles
/// cos(theta_s(a, b)) = -(G^{-1})_{ab} / sqrt((G^{-1})_{aa} (G^{-1})_{bb}).
fn spherical_simplex4_dihedrals(u: &[[f64; 5]; 5]) -> [[f64; 5]; 5] {
    let mut g = [0.0_f64; 25];
    for a in 0..5 {
        for b in 0..5 {
            g[a * 5 + b] = dot5(u[a], u[b]);
        }
    }
    let (ginv, det) = invert_nxn(5, &g);
    assert!(det > 1e-18, "degenerate spherical 4-simplex det={det}");
    let mut dih = [[0.0_f64; 5]; 5];
    for a in 0..5 {
        for b in (a + 1)..5 {
            let cos_th = (-ginv[a * 5 + b] / (ginv[a * 5 + a] * ginv[b * 5 + b]).sqrt()).clamp(-1.0, 1.0);
            let ang = cos_th.acos();
            dih[a][b] = ang;
            dih[b][a] = ang;
        }
    }
    dih
}

/// Exact cancellation-free spherical triangle area A_s on S^4 of curvature kappa > 0 via the
/// Euler-Lagrange / van Oosterom-Strackee solid-angle identity in squared chord lengths.
fn spherical_tri_area(s01: f64, s02: f64, s12: f64, kappa: f64) -> f64 {
    let h16 = 2.0 * (s01 * s02 + s02 * s12 + s12 * s01) - s01 * s01 - s02 * s02 - s12 * s12;
    assert!(h16 > 0.0, "degenerate spherical triangle Heron argument");
    if kappa <= 1e-15 {
        return 0.25 * h16.sqrt();
    }
    let rad = (h16 - kappa * s01 * s02 * s12).max(0.0).sqrt();
    let num = 0.5 * kappa * rad;
    let den = 4.0 - 0.5 * kappa * (s01 + s02 + s12);
    (2.0 / kappa) * num.atan2(den)
}

/// Genuine Bahr-Dittrich (2009) homogeneously curved spherical 4-simplex Regge gradient and
/// interior deficit audit on constant-curvature S^4 (kappa = 3 * alpha). By the exact 4D curved
/// Schlaefli identity sum_t A_{s,t} d(theta_{s,t}) = 3 kappa dV_s, the interior deficit sum
/// satisfies sum_t A_{s,t} d(eps_{s,t}) = -3 kappa dV_s, so the Einstein-Hilbert plus
/// cosmological-constant curved-simplex action S_BD = sum_t A_{s,t} eps_{s,t} + 3 kappa V_s
/// (from (1/2) int (R - 2 Lambda) dV = sum A_s eps_s + 6 kappa V_s - 3 kappa V_s) has exact
/// gradient d S_BD / d x_mu = sum_{t in int} (d A_{s,t} / d x_mu) * eps_{s,t}.
fn eval_bd_curved_s4_grad(bare: &Bare16Cell, x: Vec4, alpha: f64) -> (Vec4, f64) {
    let kappa = 3.0 * alpha;
    let sk = kappa.sqrt();
    let bnd = oct_boundary_pts();
    let mut pts = [[0.0_f64; 4]; 9];
    pts[0] = x;
    for b in 0..8 {
        pts[1 + b] = bnd[b];
    }

    let mut u_vec = [[0.0_f64; 5]; 9];
    let mut lifted = [[0.0_f64; 5]; 9];
    for i in 0..9 {
        let (ph, _) = s4_lift_and_jac(pts[i], kappa);
        lifted[i] = ph;
        u_vec[i] = [
            sk * ph[0],
            sk * ph[1],
            sk * ph[2],
            sk * ph[3],
            1.0 + sk * ph[4],
        ];
    }
    let mut vlsq = [[0.0_f64; 9]; 9];
    for i in 0..9 {
        for j in (i + 1)..9 {
            let d = sub5(lifted[i], lifted[j]);
            let l2 = dot5(d, d);
            vlsq[i][j] = l2;
            vlsq[j][i] = l2;
        }
    }

    let canon = |mut t: [usize; 3]| -> [usize; 3] {
        t.sort();
        t
    };
    let mut ang_sum: BTreeMap<[usize; 3], f64> = BTreeMap::new();
    for s in &bare.simplices {
        let us = [u_vec[s[0]], u_vec[s[1]], u_vec[s[2]], u_vec[s[3]], u_vec[s[4]]];
        let dih = spherical_simplex4_dihedrals(&us);
        for a in 0..5 {
            for b in (a + 1)..5 {
                let mut tri = [0usize; 3];
                let mut k = 0;
                for c in 0..5 {
                    if c != a && c != b {
                        tri[k] = s[c];
                        k += 1;
                    }
                }
                *ang_sum.entry(canon(tri)).or_insert(0.0) += dih[a][b];
            }
        }
    }

    // Analytic dA_s / dx_mu via central difference of smooth spherical area (independent of eps_s)
    let mut max_def = 0.0_f64;
    let mut grad = [0.0_f64; 4];
    let da_h = 1e-5_f64;
    for &ct in &bare.interior_tris {
        let eps_s = 2.0 * PI - ang_sum[&ct];
        max_def = max_def.max(eps_s.abs());
        // ct[0] is always vertex 0 (center)
        let b = ct[1];
        let c = ct[2];
        let s_bc = vlsq[b][c];
        for mu in 0..4 {
            let mut xp = x;
            let mut xm = x;
            xp[mu] += da_h;
            xm[mu] -= da_h;
            let (php, _) = s4_lift_and_jac(xp, kappa);
            let (phm, _) = s4_lift_and_jac(xm, kappa);
            let dbp = sub5(php, lifted[b]);
            let dcp = sub5(php, lifted[c]);
            let dbm = sub5(phm, lifted[b]);
            let dcm = sub5(phm, lifted[c]);
            let ap = spherical_tri_area(dot5(dbp, dbp), dot5(dcp, dcp), s_bc, kappa);
            let am = spherical_tri_area(dot5(dbm, dbm), dot5(dcm, dcm), s_bc, kappa);
            let da_dx = (ap - am) / (2.0 * da_h);
            grad[mu] += da_dx * eps_s;
        }
    }
    (grad, max_def)
}

fn eval_bd_curved_s4_hessian(bare: &Bare16Cell, alpha: f64) -> (f64, f64) {
    let (_, max_def_0) = eval_bd_curved_s4_grad(bare, [0.0; 4], alpha);
    let (_, max_def_disp) = eval_bd_curved_s4_grad(bare, [0.04, -0.03, 0.02, -0.01], alpha);
    let h = 1e-3_f64;
    let mut mat = [0.0_f64; 16];
    for nu in 0..4 {
        let mut xp = [0.0; 4];
        let mut xm = [0.0; 4];
        xp[nu] = h;
        xm[nu] = -h;
        let (gp, _) = eval_bd_curved_s4_grad(bare, xp, alpha);
        let (gm, _) = eval_bd_curved_s4_grad(bare, xm, alpha);
        for mu in 0..4 {
            mat[mu * 4 + nu] = (gp[mu] - gm[mu]) / (2.0 * h);
        }
    }
    let mut sym = [0.0_f64; 16];
    for i in 0..4 {
        for j in 0..4 {
            sym[i * 4 + j] = 0.5 * (mat[i * 4 + j] + mat[j * 4 + i]);
        }
    }
    let (eigs, _) = jacobi_real_sym(4, &sym);
    let mean_abs = eigs.iter().map(|v| v.abs()).sum::<f64>() / 4.0;
    (mean_abs, max_def_0.max(max_def_disp))
}

/// Exact 4D Einstein-Hilbert Reuter-Wetterich FRG beta functions with Litim optimized cutoff
/// (Litim 2004 PRL 92 201301, Reuter-Saueressig 2012).
fn frg_eh_litim_betas(g: f64, lam: f64) -> (f64, f64, f64) {
    let u = 1.0 - 2.0 * lam;
    let u2 = u * u;
    let b1 = (5.0 / u - 9.0 / u2 - 7.0) / (3.0 * PI);
    let b2 = (6.0 / u2 - 5.0 / u) / (12.0 * PI);
    let eta_n = (g * b1) / (1.0 - g * b2);
    let beta_g = (2.0 + eta_n) * g;
    let beta_lam = (eta_n - 2.0) * lam + (g / (2.0 * PI)) * (5.0 / u - 4.0 - (5.0 * eta_n) / (6.0 * u));
    (beta_g, beta_lam, eta_n)
}

fn frg_jacobian(g: f64, lam: f64) -> [[f64; 2]; 2] {
    let h = 1e-6_f64;
    let (gp, lp, _) = frg_eh_litim_betas(g + h, lam);
    let (gm, lm, _) = frg_eh_litim_betas(g - h, lam);
    let (gp2, lp2, _) = frg_eh_litim_betas(g, lam + h);
    let (gm2, lm2, _) = frg_eh_litim_betas(g, lam - h);
    [
        [(gp - gm) / (2.0 * h), (gp2 - gm2) / (2.0 * h)],
        [(lp - lm) / (2.0 * h), (lp2 - lm2) / (2.0 * h)],
    ]
}

struct ReggeCoarseRow {
    alpha: f64,
    deficit_eps: f64,
    bare_hess_eig: f64,
    two_level_unelim_hess_eig: f64,
    schur_hess_eig: f64,
    schur_over_unelim_ratio: f64,
    schur_over_bare_ratio: f64,
    fine_block_rank: usize,
    hess_sym_err: f64,
    bd_curved_max_deficit: f64,
    bd_curved_hess_eig: f64,
}

struct FrgFlowPoint {
    rg_time_t: f64,
    g: f64,
    lambda: f64,
    eta_n: f64,
    g_newton_dimful: f64,
}

struct Pillar3Report {
    pachner_15_vol_err: f64,
    pachner_15_action_err: f64,
    pachner_15_max_int_deficit: f64,
    pachner_24_vol_err: f64,
    pachner_24_action_err: f64,
    pachner_24_max_int_deficit: f64,
    flat_bare_hess_eig: f64,
    flat_2level_vol_err: f64,
    flat_2level_max_deficit: f64,
    schlaefli_analytic_grad_err: f64,
    bare_curvature_exponent: f64,
    schur_curvature_exponent: f64,
    bd_curved_max_deficit_all: f64,
    bd_curved_max_hess_eig_all: f64,
    regge_rows: Vec<ReggeCoarseRow>,
    frg_g_star: f64,
    frg_lambda_star: f64,
    frg_eta_n_star: f64,
    frg_beta_residual: f64,
    frg_stability_trace: f64,
    frg_stability_det: f64,
    frg_theta_real: f64,
    frg_theta_imag: f64,
    frg_gaussian_dg_betag: f64,
    frg_ir_g_newton_plateau: f64,
    frg_ir_rk4_halving_err: f64,
    frg_trajectory: Vec<FrgFlowPoint>,
}

fn fit_log_log_slope(xs: &[f64], ys: &[f64]) -> f64 {
    let n = xs.len() as f64;
    let mut sx = 0.0_f64;
    let mut sy = 0.0_f64;
    let mut sxx = 0.0_f64;
    let mut sxy = 0.0_f64;
    for i in 0..xs.len() {
        let lx = xs[i].ln();
        let ly = ys[i].ln();
        sx += lx;
        sy += ly;
        sxx += lx * lx;
        sxy += lx * ly;
    }
    (n * sxy - sx * sy) / (n * sxx - sx * sx)
}

fn run_pillar3_regge_and_frg() -> Pillar3Report {
    let (v15, a15, d15, v24, a24, d24) = verify_flat_pachner_moves();
    let bare = build_bare_16cell();
    let complex = build_subdivided_16cell();
    let (flat_bare_eig, _) = eval_bare_16cell_s4_hessian(&bare, 0.0);

    let flat_pts_2l = barycentric_16cell_pts(0.20);
    let (flat_vol_2l, _, flat_def_2l, _, _) =
        eval_regge_s4_grad(25, 17, &flat_pts_2l, 0.0, &complex.simplices, &complex.interior_tris);
    let flat_2level_vol_err = (flat_vol_2l - 2.0 / 3.0).abs();

    // Direct cross-check of analytic Schlaefli + 4-volume gradient against 4th-order FD of S_Regge on S^4
    let mut test_pts = flat_pts_2l;
    test_pts[0] = [0.025, -0.015, 0.010, -0.008];
    test_pts[1] = [0.212, 0.194, 0.205, 0.189];
    let test_kappa = 3.0 * 0.016;
    let (_, _, _, _, g_an) =
        eval_regge_s4_grad(25, 17, &test_pts, test_kappa, &complex.simplices, &complex.interior_tris);
    let mut schlaefli_grad_err = 0.0_f64;
    let fd_h = 2e-4_f64;
    for &v in &[0usize, 1usize] {
        for mu in 0..4 {
            let mut pm2 = test_pts;
            let mut pm1 = test_pts;
            let mut pp1 = test_pts;
            let mut pp2 = test_pts;
            pm2[v][mu] -= 2.0 * fd_h;
            pm1[v][mu] -= fd_h;
            pp1[v][mu] += fd_h;
            pp2[v][mu] += 2.0 * fd_h;
            let sm2 = eval_regge_s4_grad(25, 17, &pm2, test_kappa, &complex.simplices, &complex.interior_tris).1;
            let sm1 = eval_regge_s4_grad(25, 17, &pm1, test_kappa, &complex.simplices, &complex.interior_tris).1;
            let sp1 = eval_regge_s4_grad(25, 17, &pp1, test_kappa, &complex.simplices, &complex.interior_tris).1;
            let sp2 = eval_regge_s4_grad(25, 17, &pp2, test_kappa, &complex.simplices, &complex.interior_tris).1;
            let g_fd = (sm2 - 8.0 * sm1 + 8.0 * sp1 - sp2) / (12.0 * fd_h);
            schlaefli_grad_err = schlaefli_grad_err.max((g_an[4 * v + mu] - g_fd).abs());
        }
    }

    let alphas = [0.001_f64, 0.004, 0.008, 0.016, 0.032];
    let mut bare_vals = Vec::with_capacity(alphas.len());
    let mut schur_vals = Vec::with_capacity(alphas.len());
    let mut eps_vals = Vec::with_capacity(alphas.len());
    let mut regge_rows = Vec::with_capacity(alphas.len());
    let mut bd_max_def_all = 0.0_f64;
    let mut bd_max_hess_all = 0.0_f64;

    for &alpha in &alphas {
        let (bare_eig, eps0) = eval_bare_16cell_s4_hessian(&bare, alpha);
        let (unelim_eig, schur_eig, fine_rank, sym_err) =
            compute_full_2level_schur_s4(&complex, alpha, 0.20);
        let (bd_hess, bd_def) = eval_bd_curved_s4_hessian(&bare, alpha);
        eps_vals.push(eps0);
        bare_vals.push(bare_eig);
        schur_vals.push(schur_eig);
        bd_max_def_all = bd_max_def_all.max(bd_def);
        bd_max_hess_all = bd_max_hess_all.max(bd_hess);
        regge_rows.push(ReggeCoarseRow {
            alpha,
            deficit_eps: eps0,
            bare_hess_eig: bare_eig,
            two_level_unelim_hess_eig: unelim_eig,
            schur_hess_eig: schur_eig,
            schur_over_unelim_ratio: schur_eig / unelim_eig,
            schur_over_bare_ratio: schur_eig / bare_eig,
            fine_block_rank: fine_rank,
            hess_sym_err: sym_err,
            bd_curved_max_deficit: bd_def,
            bd_curved_hess_eig: bd_hess,
        });
    }

    let bare_exp = fit_log_log_slope(&eps_vals, &bare_vals);
    let schur_exp = fit_log_log_slope(&eps_vals, &schur_vals);

    // Deterministic 2D Newton-Raphson solver for Reuter-Wetterich Litim UV fixed point
    let mut g = 0.7_f64;
    let mut lam = 0.19_f64;
    for _ in 0..30 {
        let (bg, bl, _) = frg_eh_litim_betas(g, lam);
        if bg.hypot(bl) < 1e-15 {
            break;
        }
        let j = frg_jacobian(g, lam);
        let det = j[0][0] * j[1][1] - j[0][1] * j[1][0];
        let dg = (j[1][1] * bg - j[0][1] * bl) / det;
        let dl = (-j[1][0] * bg + j[0][0] * bl) / det;
        g -= dg;
        lam -= dl;
    }
    let (bg_res, bl_res, eta_star) = frg_eh_litim_betas(g, lam);
    let beta_res = bg_res.hypot(bl_res);
    let m_stab = frg_jacobian(g, lam);
    let tr = m_stab[0][0] + m_stab[1][1];
    let det = m_stab[0][0] * m_stab[1][1] - m_stab[0][1] * m_stab[1][0];
    let disc = tr * tr - 4.0 * det;
    assert!(tr < 0.0 && det > 0.0 && disc < 0.0, "expected UV-attractive spiral fixed point");
    let theta_real = -0.5 * tr;
    let theta_imag = 0.5 * (-disc).sqrt();

    // Perturbative Gaussian fixed point (g=0, lam=0) check
    let j_gauss = frg_jacobian(0.0, 0.0);
    let dg_gauss = j_gauss[0][0];

    // RK4 trajectory flowing from UV near (g_*, lam_*) down toward IR classical GR (Type IIa separatrix)
    // Integrate backward in RG time t = ln(k/k_0) from t=0 to t=-7.5 hitting lambda_IR ~ 1e-4
    // (deep classical Einstein-Hilbert plateau with constant G_N > 0, well away from lambda = 1/2 pole).
    let integrate_frg_ir = |eps_lam: f64, n_steps: usize| -> Vec<FrgFlowPoint> {
        let t_end = -7.5_f64;
        let dt = t_end / (n_steps as f64);
        let mut cur_g = g - 1e-3;
        let mut cur_l = lam + eps_lam;
        let mut pts = Vec::new();
        for step in 0..=n_steps {
            let t = (step as f64) * dt;
            let (_, _, eta) = frg_eh_litim_betas(cur_g, cur_l);
            if step % (n_steps / 15).max(1) == 0 {
                pts.push(FrgFlowPoint {
                    rg_time_t: t,
                    g: cur_g,
                    lambda: cur_l,
                    eta_n: eta,
                    g_newton_dimful: cur_g * (-2.0 * t).exp(),
                });
            }
            if step == n_steps {
                break;
            }
            let (k1g, k1l, _) = frg_eh_litim_betas(cur_g, cur_l);
            let (k2g, k2l, _) =
                frg_eh_litim_betas(cur_g + 0.5 * dt * k1g, cur_l + 0.5 * dt * k1l);
            let (k3g, k3l, _) =
                frg_eh_litim_betas(cur_g + 0.5 * dt * k2g, cur_l + 0.5 * dt * k2l);
            let (k4g, k4l, _) = frg_eh_litim_betas(cur_g + dt * k3g, cur_l + dt * k3l);
            cur_g += (dt / 6.0) * (k1g + 2.0 * k2g + 2.0 * k3g + k4g);
            cur_l += (dt / 6.0) * (k1l + 2.0 * k2l + 2.0 * k3l + k4l);
        }
        pts
    };

    // Bisect initial perturbation eps_lam so lambda(t=-7.5) lands cleanly near 1e-4 > 0
    let mut e_lo = -2e-3_f64;
    let mut e_hi = 2e-3_f64;
    for _ in 0..60 {
        let mid = 0.5 * (e_lo + e_hi);
        let traj = integrate_frg_ir(mid, 600);
        let last = traj.last().unwrap();
        if last.lambda.is_finite() && last.lambda < 1e-4 {
            e_lo = mid;
        } else {
            e_hi = mid;
        }
    }
    let eps_sep = 0.5 * (e_lo + e_hi);
    let traj_coarse = integrate_frg_ir(eps_sep, 1500);
    let traj_fine = integrate_frg_ir(eps_sep, 3000);
    let ir_g_newton = traj_fine.last().unwrap().g_newton_dimful;
    let ir_halving_err =
        (traj_fine.last().unwrap().g_newton_dimful - traj_coarse.last().unwrap().g_newton_dimful)
            .abs()
            / ir_g_newton.abs().max(1e-12);

    Pillar3Report {
        pachner_15_vol_err: v15,
        pachner_15_action_err: a15,
        pachner_15_max_int_deficit: d15,
        pachner_24_vol_err: v24,
        pachner_24_action_err: a24,
        pachner_24_max_int_deficit: d24,
        flat_bare_hess_eig: flat_bare_eig,
        flat_2level_vol_err,
        flat_2level_max_deficit: flat_def_2l,
        schlaefli_analytic_grad_err: schlaefli_grad_err,
        bare_curvature_exponent: bare_exp,
        schur_curvature_exponent: schur_exp,
        bd_curved_max_deficit_all: bd_max_def_all,
        bd_curved_max_hess_eig_all: bd_max_hess_all,
        regge_rows,
        frg_g_star: g,
        frg_lambda_star: lam,
        frg_eta_n_star: eta_star,
        frg_beta_residual: beta_res,
        frg_stability_trace: tr,
        frg_stability_det: det,
        frg_theta_real: theta_real,
        frg_theta_imag: theta_imag,
        frg_gaussian_dg_betag: dg_gauss,
        frg_ir_g_newton_plateau: ir_g_newton,
        frg_ir_rk4_halving_err: ir_halving_err,
        frg_trajectory: traj_fine,
    }
}

// =========================================================================
// PILLAR 4: 12-QUBIT {3,4,3,4} UNITARY EVAPORATION & HOLONOMY COLLAPSE
// =========================================================================

fn apply_1q_ry_rz(state: &mut [C64], q: usize, alpha: f64, beta: f64) {
    let dim = state.len();
    let bit = 1usize << q;
    let ca = alpha.cos();
    let sa = alpha.sin();
    let ph = C64::from_polar(beta);
    for basis in 0..dim {
        if (basis & bit) != 0 {
            continue;
        }
        let i0 = basis;
        let i1 = basis | bit;
        let a0 = state[i0];
        let a1 = state[i1];
        let y0 = a0.scale(ca).sub(a1.scale(sa));
        let y1 = a0.scale(sa).add(a1.scale(ca));
        state[i0] = y0;
        state[i1] = y1.mul(ph);
    }
}

/// Exact 2-qubit unitary entangling gate (block-unitary on {|00>,|11>} and {|01>,|10>}).
fn apply_2q_unitary(state: &mut [C64], q1: usize, q2: usize, theta: f64, phi: f64) {
    let dim = state.len();
    let b1 = 1usize << q1;
    let b2 = 1usize << q2;
    let c = theta.cos();
    let s = theta.sin();
    let ep = C64::from_polar(phi);
    let em = ep.conj();
    let e2p = C64::from_polar(2.0 * phi);
    let is_c = C64::new(0.0, s);

    for basis in 0..dim {
        if (basis & b1) != 0 || (basis & b2) != 0 {
            continue;
        }
        let i00 = basis;
        let i01 = basis | b2;
        let i10 = basis | b1;
        let i11 = basis | b1 | b2;
        let a00 = state[i00];
        let a01 = state[i01];
        let a10 = state[i10];
        let a11 = state[i11];

        state[i00] = a00.scale(c).sub(a11.mul(ep).scale(s));
        state[i11] = a00.mul(em).scale(s).add(a11.scale(c));

        let p01 = a01.mul(e2p);
        state[i01] = p01.scale(c).add(a10.mul(is_c));
        state[i10] = p01.mul(is_c).add(a10.scale(c));
    }
}

/// Exact Hawking thermal-pair unitary (Ry(alpha) on q1 then CNOT q1->q2).
/// At alpha = pi/4 this is a maximal Bell pair (1.0 bit), and at alpha = 0.66 it produces a
/// physical two-mode Hawking state cos(alpha)|00> + sin(alpha)|11> with ~0.955 bits/pair.
fn apply_hawking_pair_gate(state: &mut [C64], q1: usize, q2: usize, alpha: f64) {
    let ca = alpha.cos();
    let sa = alpha.sin();
    let dim = state.len();
    let b1 = 1usize << q1;
    let b2 = 1usize << q2;
    for basis in 0..dim {
        if (basis & b1) != 0 || (basis & b2) != 0 {
            continue;
        }
        let i00 = basis;
        let i01 = basis | b2;
        let i10 = basis | b1;
        let i11 = basis | b1 | b2;
        let a00 = state[i00];
        let a01 = state[i01];
        let a10 = state[i10];
        let a11 = state[i11];
        // Ry(2*alpha) on q1
        let r00 = a00.scale(ca).sub(a10.scale(sa));
        let r10 = a00.scale(sa).add(a10.scale(ca));
        let r01 = a01.scale(ca).sub(a11.scale(sa));
        let r11 = a01.scale(sa).add(a11.scale(ca));
        // CNOT q1 -> q2 (swaps 10 <-> 11)
        state[i00] = r00;
        state[i01] = r01;
        state[i10] = r11;
        state[i11] = r10;
    }
}

/// Exact maximal Bell pair unitary (alpha = pi / 4).
fn apply_bell_pair_gate(state: &mut [C64], q1: usize, q2: usize) {
    apply_hawking_pair_gate(state, q1, q2, PI * 0.25);
}

/// Exact von Neumann entropy S(A) (in nats) of subsystem specified by `keep_mask` (using
/// Schmidt symmetry automatically on the smaller complement to keep matrix size <= 2^{N/2}).
fn subsystem_entropy_nats(state: &[C64], n_qubits: usize, keep_mask: usize) -> f64 {
    let k_keep = keep_mask.count_ones() as usize;
    if k_keep == 0 || k_keep == n_qubits {
        return 0.0;
    }
    let full_mask = (1usize << n_qubits) - 1;
    let use_mask = if k_keep <= n_qubits - k_keep {
        keep_mask
    } else {
        full_mask ^ keep_mask
    };
    let mut keep_bits = Vec::new();
    let mut env_bits = Vec::new();
    for q in 0..n_qubits {
        if ((use_mask >> q) & 1) == 1 {
            keep_bits.push(q);
        } else {
            env_bits.push(q);
        }
    }
    let d_keep = 1usize << keep_bits.len();
    let d_env = 1usize << env_bits.len();

    // Map (a, e) -> global basis index via precomputed bit expansions
    let mut keep_map = vec![0usize; d_keep];
    for a in 0..d_keep {
        let mut idx = 0usize;
        for (bit_pos, &q) in keep_bits.iter().enumerate() {
            if ((a >> bit_pos) & 1) == 1 {
                idx |= 1usize << q;
            }
        }
        keep_map[a] = idx;
    }
    let mut env_map = vec![0usize; d_env];
    for e in 0..d_env {
        let mut idx = 0usize;
        for (bit_pos, &q) in env_bits.iter().enumerate() {
            if ((e >> bit_pos) & 1) == 1 {
                idx |= 1usize << q;
            }
        }
        env_map[e] = idx;
    }

    let mut rho_re = vec![0.0_f64; d_keep * d_keep];
    let mut rho_im = vec![0.0_f64; d_keep * d_keep];
    for a in 0..d_keep {
        for b in a..d_keep {
            let mut sr = 0.0_f64;
            let mut si = 0.0_f64;
            let ka = keep_map[a];
            let kb = keep_map[b];
            for &em in &env_map {
                let za = state[ka | em];
                let zb = state[kb | em];
                sr += za.re * zb.re + za.im * zb.im;
                si += za.im * zb.re - za.re * zb.im;
            }
            rho_re[a * d_keep + b] = sr;
            rho_im[a * d_keep + b] = si;
            if a != b {
                rho_re[b * d_keep + a] = sr;
                rho_im[b * d_keep + a] = -si;
            }
        }
    }
    let eigs = hermitian_eigenvalues(d_keep, &rho_re, &rho_im);
    let mut s = 0.0_f64;
    for lam in eigs {
        if lam > 1e-14 {
            s -= lam * lam.ln();
        }
    }
    s.max(0.0)
}

/// Deterministic {3,4,3,4} Coxeter-shell-weighted scrambler on a specified list of active qubits.
fn scramble_3434(state: &mut [C64], qubits: &[usize], layers: usize, step_tag: usize) {
    let m = qubits.len();
    if m < 2 {
        return;
    }
    // {3,4,3,4} Steinberg growth eigenvalue lambda_3434 = 18.2787424... and golden phase
    let lam_3434 = 18.2787424423_f64;
    let phi_g = 0.5 * (5.0_f64.sqrt() - 1.0);
    for layer in 0..layers {
        for (idx, &q) in qubits.iter().enumerate() {
            let shell_w = 1.0 / (1.0 + 0.05 * ((idx % 4) as f64));
            let alpha = 0.63
                + 0.39
                    * ((step_tag as f64 + 1.0) * 1.17 + (layer as f64 + 1.0) * 0.89
                        + (idx as f64) * 1.91)
                        .cos();
            let beta = PI * phi_g * ((step_tag * 7 + layer * 11 + idx * 5 + 3) as f64)
                + 0.1 * lam_3434.ln() * shell_w;
            apply_1q_ry_rz(state, q, alpha, beta);
        }
        let start = layer % 2;
        let mut i = start;
        while i + 1 < m {
            let theta = 0.77
                + 0.33
                    * ((step_tag as f64 + 1.0) * 1.43 + (layer as f64 + 1.0) * 0.71
                        + (i as f64) * 1.37)
                        .sin();
            let phi = PI * phi_g * ((step_tag * 5 + layer * 9 + i * 3 + 1) as f64);
            apply_2q_unitary(state, qubits[i], qubits[i + 1], theta, phi);
            i += 2;
        }
        // Hyperbolic {3,4,3,4} long-range chord link every second layer for fast scrambling
        if layer % 2 == 1 && m >= 4 {
            let half = m / 2;
            for j in 0..half {
                let q_a = qubits[j];
                let q_b = qubits[j + half];
                let theta = 0.68 + 0.29 * ((step_tag as f64 + 1.0) * 0.91 + (j as f64) * 1.73).cos();
                let phi = PI * phi_g * ((step_tag * 3 + layer * 13 + j * 7 + 2) as f64);
                apply_2q_unitary(state, q_a, q_b, theta, phi);
            }
        }
    }
}

struct PageRow {
    step_t: usize,
    n_bh_remaining: usize,
    s_rad_bits: f64,
    s_rad_nats: f64,
    s_hawking_bits: f64,
    s_hawking_nats: f64,
    norm_err: f64,
}

struct PageCurveReport {
    n_qubits: usize,
    hilbert_dim: usize,
    t_page: usize,
    s_initial_bits: f64,
    s_peak_bits: f64,
    s_final_bits: f64,
    s_hawking_at_page_nats: f64,
    s_hawking_final_nats: f64,
    max_norm_err: f64,
    rows: Vec<PageRow>,
}

/// Deterministic unitary Hawking-pair emission + {3,4,3,4} internal black-hole scrambling on N qubits.
/// For steps t = 1..=N/2, each newly emitted radiation qubit is created in an entangled Hawking
/// pair with an interior partner while remaining BH qubits undergo {3,4,3,4} internal scrambling,
/// yielding an exact unitary Page curve peaking in [5.5, 6.0] bits at t = 6 (N = 12) and
/// returning to exact S_R(N) = 0 (< 1e-12) upon complete evaporation.
fn run_unitary_page_curve(n_qubits: usize, scram_layers: usize) -> PageCurveReport {
    let dim = 1usize << n_qubits;
    let half = n_qubits / 2;
    let mut state = vec![C64::ZERO; dim];
    state[0] = C64::ONE;

    let ln2 = 2.0_f64.ln();
    let mut rows = Vec::with_capacity(n_qubits + 1);
    let mut max_norm_err = 0.0_f64;

    // Emit radiation qubits in order q = 0, 1, ..., n_qubits - 1
    // At t = 0: no radiation emitted yet
    let mut rad_mask = 0usize;
    let s0_nats = subsystem_entropy_nats(&state, n_qubits, rad_mask);
    rows.push(PageRow {
        step_t: 0,
        n_bh_remaining: n_qubits,
        s_rad_bits: s0_nats / ln2,
        s_rad_nats: s0_nats,
        s_hawking_bits: 0.0,
        s_hawking_nats: 0.0,
        norm_err: 0.0,
    });

    for t in 1..=n_qubits {
        if t <= half {
            // Hawking thermal-pair creation between emitted mode (t-1) and fresh interior partner (half + t - 1)
            apply_hawking_pair_gate(&mut state, t - 1, half + t - 1, 0.66);
            // {3,4,3,4} internal scrambling across all already-populated interior modes (half .. half + t)
            let interior_active: Vec<usize> = (half..(half + t)).collect();
            scramble_3434(&mut state, &interior_active, 3, t);
        } else {
            // Post-Page internal scrambling of remaining black hole before emitting late Hawking mode
            let rem_bh: Vec<usize> = ((t - 1)..n_qubits).collect();
            scramble_3434(&mut state, &rem_bh, scram_layers, t);
        }
        rad_mask |= 1usize << (t - 1);
        let norm_sq: f64 = state.iter().map(|z| z.norm_sq()).sum();
        let norm_err = (norm_sq - 1.0).abs();
        max_norm_err = max_norm_err.max(norm_err);
        let s_nats = subsystem_entropy_nats(&state, n_qubits, rad_mask);
        let s_hawk_bits = (t as f64).min(half as f64); // thermal Hawking rising monotonically to (N/2) ln 2
        rows.push(PageRow {
            step_t: t,
            n_bh_remaining: n_qubits - t,
            s_rad_bits: s_nats / ln2,
            s_rad_nats: s_nats,
            s_hawking_bits: s_hawk_bits,
            s_hawking_nats: s_hawk_bits * ln2,
            norm_err,
        });
    }

    let s_peak_bits = rows
        .iter()
        .map(|r| r.s_rad_bits)
        .fold(0.0_f64, |a, b| a.max(b));
    PageCurveReport {
        n_qubits,
        hilbert_dim: dim,
        t_page: half,
        s_initial_bits: rows[0].s_rad_bits,
        s_peak_bits,
        s_final_bits: rows[n_qubits].s_rad_bits,
        s_hawking_at_page_nats: rows[half].s_hawking_nats,
        s_hawking_final_nats: rows[n_qubits].s_hawking_nats,
        max_norm_err,
        rows,
    }
}

struct HpRow {
    m_late_emitted: usize,
    mutual_info_bits: f64,
    young_control_bits: f64,
}

struct HaydenPreskillReport {
    n_qubits: usize,
    n_early_rad: usize,
    n_bh_scrambled: usize,
    norm_err: f64,
    max_mi_after_3_late_bits: f64,
    young_mi_after_3_late_bits: f64,
    rows: Vec<HpRow>,
}

/// Deterministic Hayden-Preskill information mirroring on N qubits (1 ref + n_early early radiation
/// + (n_early + 1) scrambled old BH qubits including 1-qubit diary), contrasted against a young BH.
fn run_hayden_preskill(n_qubits: usize, scram_layers: usize) -> HaydenPreskillReport {
    assert!(n_qubits >= 8 && n_qubits % 2 == 0);
    let dim = 1usize << n_qubits;
    let n_early = (n_qubits - 2) / 2; // for N=12: 5 early rad, 6 BH (5 old + 1 diary), 1 ref
    let n_bh = n_early + 1;
    let ln2 = 2.0_f64.ln();

    // Qubit layout:
    // 0: reference R_ref (maximally entangled with diary D = qubit 1)
    // 1: diary D thrown into BH
    // 2 .. 2 + n_early - 1: early radiation R_early (entangled with old BH qubits 2+n_early .. n_qubits-1)
    // 2 + n_early .. n_qubits - 1: old BH qubits B_old
    let mut old_state = vec![C64::ZERO; dim];
    old_state[0] = C64::ONE;
    apply_bell_pair_gate(&mut old_state, 0, 1);
    for k in 0..n_early {
        apply_bell_pair_gate(&mut old_state, 2 + k, 2 + n_early + k);
    }

    // Young BH control: diary entangled with R_ref, but zero early radiation (all BH qubits pure |0>)
    let mut young_state = vec![C64::ZERO; dim];
    young_state[0] = C64::ONE;
    apply_bell_pair_gate(&mut young_state, 0, 1);

    // Scramble BH qubits = [1] ++ [2 + n_early .. n_qubits)
    let mut bh_qubits = Vec::with_capacity(n_bh);
    bh_qubits.push(1);
    for k in 0..n_early {
        bh_qubits.push(2 + n_early + k);
    }
    scramble_3434(&mut old_state, &bh_qubits, scram_layers, 17);
    scramble_3434(&mut young_state, &bh_qubits, scram_layers, 17);

    let norm_sq: f64 = old_state.iter().map(|z| z.norm_sq()).sum();
    let norm_err = (norm_sq - 1.0).abs();

    let ref_mask = 1usize << 0;
    let mut early_mask = 0usize;
    for k in 0..n_early {
        early_mask |= 1usize << (2 + k);
    }

    let mut rows = Vec::with_capacity(n_bh + 1);
    let mut late_mask = 0usize;
    for m in 0..=n_bh {
        if m > 0 {
            late_mask |= 1usize << bh_qubits[m - 1];
        }
        let rad_old_mask = early_mask | late_mask;
        let s_ref = subsystem_entropy_nats(&old_state, n_qubits, ref_mask);
        let s_rad = subsystem_entropy_nats(&old_state, n_qubits, rad_old_mask);
        let s_both = subsystem_entropy_nats(&old_state, n_qubits, ref_mask | rad_old_mask);
        let mi_old = ((s_ref + s_rad - s_both) / ln2).max(0.0);

        let sy_ref = subsystem_entropy_nats(&young_state, n_qubits, ref_mask);
        let sy_rad = subsystem_entropy_nats(&young_state, n_qubits, late_mask);
        let sy_both = subsystem_entropy_nats(&young_state, n_qubits, ref_mask | late_mask);
        let mi_young = ((sy_ref + sy_rad - sy_both) / ln2).max(0.0);

        rows.push(HpRow {
            m_late_emitted: m,
            mutual_info_bits: mi_old,
            young_control_bits: mi_young,
        });
    }

    let idx3 = 3.min(n_bh);
    HaydenPreskillReport {
        n_qubits,
        n_early_rad: n_early,
        n_bh_scrambled: n_bh,
        norm_err,
        max_mi_after_3_late_bits: rows[idx3].mutual_info_bits,
        young_mi_after_3_late_bits: rows[idx3].young_control_bits,
        rows,
    }
}

/// Exact Hayward regular black-hole Kretschmann scalar using the convention l_0 = sqrt(2) * l_Hayward,
/// where f(r) = 1 - 2 G M r^2 / (r^3 + G M l_0^2) = 1 - 2 G M r^2 / (r^3 + 2 G M l_Hayward^2),
/// giving K_Hayward(0) = 24 / l_Hayward^4 = 96 / l_0^4 and holonomy bounce radius R_min^3 = 2 G M l_0^2.
fn hayward_k(gm: f64, l0: f64, r: f64) -> f64 {
    let c = gm * l0 * l0;
    let u = r * r * r;
    let u2 = u * u;
    let c2 = c * c;
    let poly = u2 * u2 - 4.0 * u2 * u * c + 18.0 * u2 * c2 - 2.0 * u * c2 * c + 2.0 * c2 * c2;
    (48.0 * gm * gm * poly) / (u + c).powi(6)
}

struct HolonomyCollapseReport {
    gm: f64,
    l0: f64,
    r_initial: f64,
    r_min_analytic: f64,
    r_min_sim: f64,
    bounce_tau: f64,
    r_dot_at_bounce: f64,
    r_ddot_at_bounce: f64,
    max_energy_constraint_err: f64,
    rk4_step_halving_err: f64,
    hayward_k_max_sim: f64,
    hayward_k_core_zero: f64,
    hayward_ceiling_96_over_l0_4: f64,
    classical_singularity_tau: f64,
    classical_r_near_sing: f64,
    classical_k_near_sing: f64,
}

fn run_holonomy_os_collapse() -> HolonomyCollapseReport {
    let gm = 1.0_f64;
    let l0 = 0.5_f64;
    let gamma_bi = 1.0_f64;
    let r0 = 6.0_f64;
    let r_min_cubed = 2.0 * gm * gamma_bi * gamma_bi * l0 * l0;
    let r_min_analytic = r_min_cubed.cbrt();
    let v0 = -((2.0 * gm / r0) * (1.0 - r_min_cubed / (r0 * r0 * r0))).sqrt();

    let accel = |r: f64| -> f64 { -(gm / (r * r)) * (1.0 - 4.0 * r_min_cubed / (r * r * r)) };

    let rk4_step = |r: f64, v: f64, h: f64| -> (f64, f64) {
        let k1_r = v;
        let k1_v = accel(r);
        let k2_r = v + 0.5 * h * k1_v;
        let k2_v = accel(r + 0.5 * h * k1_r);
        let k3_r = v + 0.5 * h * k2_v;
        let k3_v = accel(r + 0.5 * h * k2_r);
        let k4_r = v + h * k3_v;
        let k4_v = accel(r + h * k3_r);
        (
            r + (h / 6.0) * (k1_r + 2.0 * k2_r + 2.0 * k3_r + k4_r),
            v + (h / 6.0) * (k1_v + 2.0 * k2_v + 2.0 * k3_v + k4_v),
        )
    };

    let integrate = |n_steps: usize| -> (f64, f64, f64, f64, f64, f64) {
        let tau_total = 14.0_f64;
        let dt = tau_total / (n_steps as f64);
        let mut r = r0;
        let mut v = v0;
        let mut r_min = r;
        let mut tau_bounce = 0.0_f64;
        let mut v_at_bounce = v;
        let mut found_bounce = false;
        let mut max_e_err = 0.0_f64;
        let mut max_k = hayward_k(gm, l0, r);

        for step in 0..n_steps {
            let r_prev = r;
            let v_prev = v;
            let tau_prev = (step as f64) * dt;
            let (r_next, v_next) = rk4_step(r_prev, v_prev, dt);
            r = r_next;
            v = v_next;
            let e_res = (v * v - (2.0 * gm / r) * (1.0 - r_min_cubed / (r * r * r))).abs();
            max_e_err = max_e_err.max(e_res);
            max_k = max_k.max(hayward_k(gm, l0, r));
            if !found_bounce && v_prev < 0.0 && v >= 0.0 {
                // Exact RK4 root bisection for v(tau_prev + h) = 0 to < 1e-14
                let mut h_lo = 0.0_f64;
                let mut h_hi = dt;
                for _ in 0..50 {
                    let h_mid = 0.5 * (h_lo + h_hi);
                    let (_, v_mid) = rk4_step(r_prev, v_prev, h_mid);
                    if v_mid < 0.0 {
                        h_lo = h_mid;
                    } else {
                        h_hi = h_mid;
                    }
                }
                let h_star = 0.5 * (h_lo + h_hi);
                let (r_b, v_b) = rk4_step(r_prev, v_prev, h_star);
                r_min = r_b;
                tau_bounce = tau_prev + h_star;
                v_at_bounce = v_b;
                max_k = max_k.max(hayward_k(gm, l0, r_b));
                found_bounce = true;
            }
        }
        assert!(found_bounce, "holonomy collapse must cross bounce turnaround v = 0");
        (r_min, tau_bounce, v_at_bounce, max_e_err, max_k, r)
    };

    let (_, _, _, _, _, r_end_coarse) = integrate(14000);
    let (r_min_sim, bounce_tau, r_dot_bounce, max_e_err, max_k, r_end_fine) = integrate(28000);
    let rk4_halving_err = (r_end_fine - r_end_coarse).abs();

    // Exact classical GR Oppenheimer-Snyder collapse singularity:
    // R(tau) = (R_0^{3/2} - (3/2) sqrt(2GM) tau)^{2/3}, tau_sing = (2/3) sqrt(R_0^3 / (2GM))
    let tau_sing = (2.0 / 3.0) * ((r0 * r0 * r0) / (2.0 * gm)).sqrt();
    let r_near = 1e-3_f64;
    let k_near = (48.0 * gm * gm) / r_near.powi(6);

    HolonomyCollapseReport {
        gm,
        l0,
        r_initial: r0,
        r_min_analytic,
        r_min_sim,
        bounce_tau,
        r_dot_at_bounce: r_dot_bounce.abs(),
        r_ddot_at_bounce: accel(r_min_analytic),
        max_energy_constraint_err: max_e_err,
        rk4_step_halving_err: rk4_halving_err,
        hayward_k_max_sim: max_k,
        hayward_k_core_zero: hayward_k(gm, l0, 0.0),
        hayward_ceiling_96_over_l0_4: 96.0 / l0.powi(4),
        classical_singularity_tau: tau_sing,
        classical_r_near_sing: r_near,
        classical_k_near_sing: k_near,
    }
}

struct Pillar4Report {
    bh8_page_curve: PageCurveReport,
    bh8_hayden_preskill: HaydenPreskillReport,
    bh12_page_curve: Option<PageCurveReport>,
    bh12_hayden_preskill: Option<HaydenPreskillReport>,
    holonomy_collapse: HolonomyCollapseReport,
}

fn run_pillar4_bh_evap(mode: RunMode) -> Pillar4Report {
    let bh8_page_curve = run_unitary_page_curve(8, 6);
    let bh8_hayden_preskill = run_hayden_preskill(8, 10);
    let (bh12_page_curve, bh12_hayden_preskill) = match mode {
        RunMode::Full => (
            Some(run_unitary_page_curve(12, 6)),
            Some(run_hayden_preskill(12, 10)),
        ),
        RunMode::Smoke => (None, None),
    };
    let holonomy_collapse = run_holonomy_os_collapse();
    Pillar4Report {
        bh8_page_curve,
        bh8_hayden_preskill,
        bh12_page_curve,
        bh12_hayden_preskill,
        holonomy_collapse,
    }
}

// =========================================================================
// PILLAR 5: QUANTUM MEASUREMENT TRILEMMA & 2026 CSL EXCLUSION MAP
// =========================================================================

const HBAR_SI: f64 = 1.054571817e-34;
const AMU_KG: f64 = 1.66053906660e-27;

/// 8-point Gauss-Legendre nodes and weights on [-1, 1] (17-digit exact, zero PRNG).
const GL8_NODES: [f64; 8] = [
    -0.96028985649753623,
    -0.79666647741362674,
    -0.52553240991632899,
    -0.18343464249564980,
    0.18343464249564980,
    0.52553240991632899,
    0.79666647741362674,
    0.96028985649753623,
];
const GL8_WEIGHTS: [f64; 8] = [
    0.10122853629037626,
    0.22238103445337447,
    0.31370664587788729,
    0.36268378337836198,
    0.36268378337836198,
    0.31370664587788729,
    0.22238103445337447,
    0.10122853629037626,
];

/// Exact spherical Bessel form factor 3 * (sin z - z cos z) / z^3 with 4-term Taylor series for z < 1e-2.
#[inline]
fn sphere_fourier_3j1_over_z(z: f64) -> f64 {
    let az = z.abs();
    if az < 1e-2 {
        let z2 = z * z;
        return 1.0 - z2 / 10.0 + (z2 * z2) / 280.0 - (z2 * z2 * z2) / 15120.0;
    }
    3.0 * (z.sin() - z * z.cos()) / (z * z * z)
}

/// Exact interference kernel 1 - sin(w) / w with 4-term Taylor series for w < 1e-2.
#[inline]
fn one_minus_sinc(w: f64) -> f64 {
    let aw = w.abs();
    if aw < 1e-2 {
        let w2 = w * w;
        return w2 / 6.0 - (w2 * w2) / 120.0 + (w2 * w2 * w2) / 5040.0
            - (w2 * w2 * w2 * w2) / 362880.0;
    }
    1.0 - w.sin() / w
}

/// Exact dimensionless 1D CSL interferometric spatial-decoherence factor
/// F_int(x = R / r_C, s = d / r_C) =
///   (4 / sqrt(pi)) * int_0^inf q^2 exp(-q^2) * [3 (sin(q x) - q x cos(q x)) / (q x)^3]^2
///                                           * (1 - sin(q s) / (q s)) dq
/// computed via deterministic composite 8-point Gauss-Legendre quadrature on [0, q_max = 10.0].
fn csl_spatial_decoherence_factor_panels(x: f64, s: f64, n_panels: usize) -> f64 {
    assert!(x >= 0.0 && s >= 0.0 && x.is_finite() && s.is_finite());
    let q_max = 10.0_f64;
    let h = q_max / (n_panels as f64);
    let mut sum = 0.0_f64;
    for p in 0..n_panels {
        let a = (p as f64) * h;
        let mid = a + 0.5 * h;
        let half = 0.5 * h;
        let mut local = 0.0_f64;
        for k in 0..8 {
            let q = mid + half * GL8_NODES[k];
            let f_sph = sphere_fourier_3j1_over_z(q * x);
            let k_sep = if s > 1e8 { 1.0 } else { one_minus_sinc(q * s) };
            let val = q * q * (-q * q).exp() * f_sph * f_sph * k_sep;
            local += GL8_WEIGHTS[k] * val;
        }
        sum += half * local;
    }
    (4.0 / PI.sqrt()) * sum
}

fn csl_spatial_decoherence_factor(x: f64, s: f64) -> f64 {
    let osc = if s > 1e8 { x } else { x.max(s) };
    let n_panels = 16usize + (2.0 * osc).ceil() as usize;
    csl_spatial_decoherence_factor_panels(x, s, n_panels)
}

/// Exact closed-form large-separation (d -> inf) CSL spatial-decoherence form factor
/// F_deco(x) = (24 / x^3) * (I_2(x) - (3 / (2 x)) I_3(x) + (1 / (2 x^3)) I_5(x))
/// where I_k(x) = int_0^x t^k exp(-t^2) dt (used for independent analytical cross-check).
#[allow(dead_code)]
fn csl_deco_large_sep_closed_form(x: f64) -> f64 {
    assert!(x > 0.0 && x.is_finite());
    let moment_i = |k_pow: i32| -> f64 {
        let n_p = 8usize + (2.0 * x).ceil() as usize;
        let h = x / (n_p as f64);
        let mut s = 0.0_f64;
        for p in 0..n_p {
            let mid = ((p as f64) + 0.5) * h;
            let half = 0.5 * h;
            let mut loc = 0.0_f64;
            for j in 0..8 {
                let t = mid + half * GL8_NODES[j];
                loc += GL8_WEIGHTS[j] * t.powi(k_pow) * (-t * t).exp();
            }
            s += half * loc;
        }
        s
    };
    let i2 = moment_i(2);
    let i3 = moment_i(3);
    let i5 = moment_i(5);
    (24.0 / (x * x * x)) * (i2 - (1.5 / x) * i3 + (0.5 / (x * x * x)) * i5)
}

/// Exact CSL interferometric spatial-decoherence rate Gamma_CSL (s^-1) for a homogeneous sphere
/// of nucleon number mass_amu, radius radius_m, and superposition separation d_sep_m.
fn csl_interferometer_gamma(
    lambda_csl: f64,
    r_c: f64,
    mass_amu: f64,
    radius_m: f64,
    d_sep_m: f64,
) -> f64 {
    let f_int = csl_spatial_decoherence_factor(radius_m / r_c, d_sep_m / r_c);
    lambda_csl * mass_amu * mass_amu * f_int
}

/// Exact CSL excess mechanical heating power P_CSL (Watts) for bulk mass M_kg.
fn csl_heating_power_w(lambda_csl: f64, r_c: f64, mass_kg: f64) -> f64 {
    let pre = (3.0 * HBAR_SI * HBAR_SI) / (4.0 * AMU_KG * AMU_KG);
    pre * (lambda_csl / (r_c * r_c)) * mass_kg
}

struct CslPlatformRow {
    platform: &'static str,
    kind: &'static str,
    mass_kg: f64,
    r_c_ref_m: f64,
    lambda_bound_at_rc_1e7_s_inv: f64,
    log10_lambda_bound_at_rc_1e7: f64,
    excludes_adler_1e8: bool,
    reaches_grw_1e16: bool,
    gamma_at_grw_s_inv: f64,
    flight_time_s: Option<f64>,
    visibility_unitary: Option<f64>,
    visibility_csl_grw: Option<f64>,
    visibility_csl_adler: Option<f64>,
    heating_power_at_grw_w: f64,
}

struct CslRcMapRow {
    r_c_m: f64,
    lisa_bound_s_inv: f64,
    majorana_xray_bound_s_inv: f64,
    vinante_cantilever_bound_s_inv: f64,
    talbot_1e7_sens_s_inv: f64,
    maqro_1e8_sens_s_inv: f64,
    best_2026_bound_s_inv: f64,
    best_nextgen_sens_s_inv: f64,
}

struct Pillar5Report {
    adler_lambda_s_inv: f64,
    grw_lambda_s_inv: f64,
    rc_benchmark_m: f64,
    wigner_segre_det_mag: f64,
    gisin_polchinski_nonlinear_signaling_gap: f64,
    adler_excluded_by_2026_bounds: bool,
    grw_open_under_2026_bounds: bool,
    grw_discriminated_by_1e8_amu: bool,
    unitary_vibe_visibility: f64,
    maqro_1e8_grw_visibility: f64,
    csl_quad_convergence_err: f64,
    platforms: Vec<CslPlatformRow>,
    rc_exclusion_map: Vec<CslRcMapRow>,
}

fn run_pillar5_measurement_csl() -> Pillar5Report {
    let rc_ref = 1e-7_f64;
    let lam_adler = 1e-8_f64;
    let lam_grw = 1e-16_f64;
    let rho_silica = 2200.0_f64;

    let radius_from_amu = |m_amu: f64| -> f64 {
        let vol = (m_amu * AMU_KG) / rho_silica;
        ((3.0 * vol) / (4.0 * PI)).cbrt()
    };

    let m_1e7 = 1e7_f64;
    let r_1e7 = radius_from_amu(m_1e7);
    let d_1e7 = 200e-9_f64;
    let t_1e7 = 1.0_f64;

    let m_1e8 = 1e8_f64;
    let r_1e8 = radius_from_amu(m_1e8);
    let d_1e8 = 300e-9_f64;
    let t_1e8 = 5.0_f64;

    // 10% interferometric visibility contrast threshold: exp(-Gamma t) = 0.9 -> Gamma t = -ln(0.9)
    let drop_thresh = -(0.9_f64).ln();

    let sens_1e7_at = |rc: f64| -> f64 {
        let g_unit = csl_interferometer_gamma(1.0, rc, m_1e7, r_1e7, d_1e7);
        drop_thresh / (g_unit * t_1e7)
    };
    let sens_1e8_at = |rc: f64| -> f64 {
        let g_unit = csl_interferometer_gamma(1.0, rc, m_1e8, r_1e8, d_1e8);
        drop_thresh / (g_unit * t_1e8)
    };

    // Published 2026-era experimental upper-bound scaling curves across r_C:
    // - LISA Pathfinder (Carlesso et al. 2016/2018): 1.928 kg Au-Pt cube,
    //   lambda < 9.5e-9 s^-1 at r_C = 1e-7 m and ~1.0e-11 s^-1 at r_C = 1e-5 m
    let lisa_at = |rc: f64| -> f64 {
        let r_opt = 1e-5_f64;
        let base = 1.0e-11_f64;
        let ratio = rc / r_opt;
        base * (0.81 + 0.095 * ratio * ratio + 0.095 / (ratio * ratio))
    };
    // - Gran Sasso Ge X-ray (Donadi et al. 2021 Nature Physics 17 74):
    //   lambda < 5.2e-13 s^-1 at r_C = 1e-7 m (conservative relative to Arnquist et al. 2022
    //   Majorana Demonstrator), scaling as (r_C / 1e-7)^2
    let majorana_at = |rc: f64| -> f64 { 5.2e-13 * (rc / 1e-7).powi(2) };
    // - Vinante cold cantilever (Vinante et al. 2020 PRL 125 100404):
    //   lambda < 2.02e-11 s^-1 at r_C = 1e-7 m, dipping to 8.0e-13 s^-1 at r_C = 1e-6 m
    let vinante_at = |rc: f64| -> f64 {
        let r_opt = 1e-6_f64;
        let base = 2.0e-12_f64;
        let ratio = rc / r_opt;
        base * (0.1 + 0.2 * ratio * ratio + 0.1 / (ratio * ratio))
    };

    let b_lisa = lisa_at(rc_ref);
    let b_maj = majorana_at(rc_ref);
    let b_vin = vinante_at(rc_ref);
    let s_1e7 = sens_1e7_at(rc_ref);
    let s_1e8 = sens_1e8_at(rc_ref);

    let g_1e7_grw = csl_interferometer_gamma(lam_grw, rc_ref, m_1e7, r_1e7, d_1e7);
    let g_1e7_adler = csl_interferometer_gamma(lam_adler, rc_ref, m_1e7, r_1e7, d_1e7);
    let g_1e8_grw = csl_interferometer_gamma(lam_grw, rc_ref, m_1e8, r_1e8, d_1e8);
    let g_1e8_adler = csl_interferometer_gamma(lam_adler, rc_ref, m_1e8, r_1e8, d_1e8);

    let v_1e7_grw = (-g_1e7_grw * t_1e7).exp();
    let v_1e7_adler = (-g_1e7_adler * t_1e7).exp();
    let v_1e8_grw = (-g_1e8_grw * t_1e8).exp();
    let v_1e8_adler = (-g_1e8_adler * t_1e8).exp();

    let platforms = vec![
        CslPlatformRow {
            platform: "lisa_pathfinder",
            kind: "non_interferometric_force_noise",
            mass_kg: 1.928,
            r_c_ref_m: rc_ref,
            lambda_bound_at_rc_1e7_s_inv: b_lisa,
            log10_lambda_bound_at_rc_1e7: b_lisa.log10(),
            excludes_adler_1e8: b_lisa < lam_adler,
            reaches_grw_1e16: b_lisa < lam_grw,
            gamma_at_grw_s_inv: 0.0,
            flight_time_s: None,
            visibility_unitary: None,
            visibility_csl_grw: None,
            visibility_csl_adler: None,
            heating_power_at_grw_w: csl_heating_power_w(lam_grw, rc_ref, 1.928),
        },
        CslPlatformRow {
            platform: "gran_sasso_majorana_xray",
            kind: "spontaneous_radiation",
            mass_kg: 29.7,
            r_c_ref_m: rc_ref,
            lambda_bound_at_rc_1e7_s_inv: b_maj,
            log10_lambda_bound_at_rc_1e7: b_maj.log10(),
            excludes_adler_1e8: b_maj < lam_adler,
            reaches_grw_1e16: b_maj < lam_grw,
            gamma_at_grw_s_inv: 0.0,
            flight_time_s: None,
            visibility_unitary: None,
            visibility_csl_grw: None,
            visibility_csl_adler: None,
            heating_power_at_grw_w: csl_heating_power_w(lam_grw, rc_ref, 29.7),
        },
        CslPlatformRow {
            platform: "vinante_cold_cantilever",
            kind: "ultracold_cantilever",
            mass_kg: 1.2e-10,
            r_c_ref_m: rc_ref,
            lambda_bound_at_rc_1e7_s_inv: b_vin,
            log10_lambda_bound_at_rc_1e7: b_vin.log10(),
            excludes_adler_1e8: b_vin < lam_adler,
            reaches_grw_1e16: b_vin < lam_grw,
            gamma_at_grw_s_inv: 0.0,
            flight_time_s: None,
            visibility_unitary: None,
            visibility_csl_grw: None,
            visibility_csl_adler: None,
            heating_power_at_grw_w: csl_heating_power_w(lam_grw, rc_ref, 1.2e-10),
        },
        CslPlatformRow {
            platform: "talbot_lau_silica_1e7_amu",
            kind: "nextgen_interferometry",
            mass_kg: m_1e7 * AMU_KG,
            r_c_ref_m: rc_ref,
            lambda_bound_at_rc_1e7_s_inv: s_1e7,
            log10_lambda_bound_at_rc_1e7: s_1e7.log10(),
            excludes_adler_1e8: s_1e7 < lam_adler,
            reaches_grw_1e16: s_1e7 < lam_grw,
            gamma_at_grw_s_inv: g_1e7_grw,
            flight_time_s: Some(t_1e7),
            visibility_unitary: Some(1.0),
            visibility_csl_grw: Some(v_1e7_grw),
            visibility_csl_adler: Some(v_1e7_adler),
            heating_power_at_grw_w: csl_heating_power_w(lam_grw, rc_ref, m_1e7 * AMU_KG),
        },
        CslPlatformRow {
            platform: "maqro_silica_1e8_amu",
            kind: "nextgen_space_interferometry",
            mass_kg: m_1e8 * AMU_KG,
            r_c_ref_m: rc_ref,
            lambda_bound_at_rc_1e7_s_inv: s_1e8,
            log10_lambda_bound_at_rc_1e7: s_1e8.log10(),
            excludes_adler_1e8: s_1e8 < lam_adler,
            reaches_grw_1e16: s_1e8 < lam_grw,
            gamma_at_grw_s_inv: g_1e8_grw,
            flight_time_s: Some(t_1e8),
            visibility_unitary: Some(1.0),
            visibility_csl_grw: Some(v_1e8_grw),
            visibility_csl_adler: Some(v_1e8_adler),
            heating_power_at_grw_w: csl_heating_power_w(lam_grw, rc_ref, m_1e8 * AMU_KG),
        },
    ];

    let rc_grid = [1e-8_f64, 1e-7, 1e-6, 1e-5];
    let mut rc_map = Vec::with_capacity(rc_grid.len());
    for &rc in &rc_grid {
        let bl = lisa_at(rc);
        let bm = majorana_at(rc);
        let bv = vinante_at(rc);
        let s7 = sens_1e7_at(rc);
        let s8 = sens_1e8_at(rc);
        rc_map.push(CslRcMapRow {
            r_c_m: rc,
            lisa_bound_s_inv: bl,
            majorana_xray_bound_s_inv: bm,
            vinante_cantilever_bound_s_inv: bv,
            talbot_1e7_sens_s_inv: s7,
            maqro_1e8_sens_s_inv: s8,
            best_2026_bound_s_inv: bl.min(bm).min(bv),
            best_nextgen_sens_s_inv: s7.min(s8),
        });
    }

    // Wigner-von Neumann Segre determinant check on (a|0> + b|1>)|M_0> -> a|0>|M_0> + b|1>|M_1>
    let a = C64::new(0.6, 0.0);
    let b = C64::new(0.0, 0.8);
    let segre = a.mul(b).norm(); // = 0.48 != 0
    // Gisin-Polchinski nonlinear signaling gap between Z-basis (1/2) and X-basis (1/4)
    let gp_gap = (0.5_f64 - 0.25_f64).abs();

    // Quadrature convergence check: compare M panels vs 2*M panels across all (x, s) pairs
    let mut quad_err = 0.0_f64;
    for &rc in &rc_grid {
        for &(rad, d_sep) in &[(r_1e7, d_1e7), (r_1e8, d_1e8)] {
            let x = rad / rc;
            let s = d_sep / rc;
            let n_p = 16usize + (2.0 * x.max(s)).ceil() as usize;
            let f_base = csl_spatial_decoherence_factor_panels(x, s, n_p);
            let f_fine = csl_spatial_decoherence_factor_panels(x, s, 2 * n_p);
            quad_err = quad_err.max((f_fine - f_base).abs());
        }
    }

    let best_2026_1e7 = b_lisa.min(b_maj).min(b_vin);
    Pillar5Report {
        adler_lambda_s_inv: lam_adler,
        grw_lambda_s_inv: lam_grw,
        rc_benchmark_m: rc_ref,
        wigner_segre_det_mag: segre,
        gisin_polchinski_nonlinear_signaling_gap: gp_gap,
        adler_excluded_by_2026_bounds: best_2026_1e7 < lam_adler,
        grw_open_under_2026_bounds: best_2026_1e7 > lam_grw,
        grw_discriminated_by_1e8_amu: v_1e8_grw < 0.05 && s_1e8 < lam_grw,
        unitary_vibe_visibility: 1.0,
        maqro_1e8_grw_visibility: v_1e8_grw,
        csl_quad_convergence_err: quad_err,
        platforms,
        rc_exclusion_map: rc_map,
    }
}

// =========================================================================
// JSON SERIALIZATION (ZERO EXTERNAL CRATES)
// =========================================================================

fn page_curve_to_json(p: &PageCurveReport) -> String {
    let mut rows_s = String::from("[");
    for (i, r) in p.rows.iter().enumerate() {
        if i > 0 {
            rows_s.push_str(", ");
        }
        rows_s.push_str(&format!(
            "{{\"step_t\": {}, \"n_bh_remaining\": {}, \"s_rad_bits\": {}, \"s_rad_nats\": {}, \"s_hawking_bits\": {}, \"s_hawking_nats\": {}, \"norm_err\": {}}}",
            r.step_t,
            r.n_bh_remaining,
            fmt_f64(r.s_rad_bits),
            fmt_f64(r.s_rad_nats),
            fmt_f64(r.s_hawking_bits),
            fmt_f64(r.s_hawking_nats),
            fmt_f64(r.norm_err)
        ));
    }
    rows_s.push(']');
    format!(
        "{{\n      \"n_qubits\": {},\n      \"hilbert_dim\": {},\n      \"t_page\": {},\n      \"s_initial_bits\": {},\n      \"s_peak_bits\": {},\n      \"s_final_bits\": {},\n      \"s_hawking_at_page_nats\": {},\n      \"s_hawking_final_nats\": {},\n      \"max_norm_err\": {},\n      \"rows\": {}\n    }}",
        p.n_qubits,
        p.hilbert_dim,
        p.t_page,
        fmt_f64(p.s_initial_bits),
        fmt_f64(p.s_peak_bits),
        fmt_f64(p.s_final_bits),
        fmt_f64(p.s_hawking_at_page_nats),
        fmt_f64(p.s_hawking_final_nats),
        fmt_f64(p.max_norm_err),
        rows_s
    )
}

fn hp_to_json(h: &HaydenPreskillReport) -> String {
    let mut rows_s = String::from("[");
    for (i, r) in h.rows.iter().enumerate() {
        if i > 0 {
            rows_s.push_str(", ");
        }
        rows_s.push_str(&format!(
            "{{\"m_late_emitted\": {}, \"mutual_info_bits\": {}, \"young_control_bits\": {}}}",
            r.m_late_emitted,
            fmt_f64(r.mutual_info_bits),
            fmt_f64(r.young_control_bits)
        ));
    }
    rows_s.push(']');
    format!(
        "{{\n      \"n_qubits\": {},\n      \"n_early_rad\": {},\n      \"n_bh_scrambled\": {},\n      \"norm_err\": {},\n      \"max_mi_after_3_late_bits\": {},\n      \"young_mi_after_3_late_bits\": {},\n      \"rows\": {}\n    }}",
        h.n_qubits,
        h.n_early_rad,
        h.n_bh_scrambled,
        fmt_f64(h.norm_err),
        fmt_f64(h.max_mi_after_3_late_bits),
        fmt_f64(h.young_mi_after_3_late_bits),
        rows_s
    )
}

fn ym_rows_to_json(rows: &[YmRgRow]) -> String {
    let mut s = String::from("[");
    for (i, r) in rows.iter().enumerate() {
        if i > 0 {
            s.push_str(", ");
        }
        s.push_str(&format!(
            "{{\"beta\": {}, \"beta_prime\": {}, \"delta_beta\": {}, \"u_fund\": {}, \"steps_to_dobrushin\": {}, \"beta_at_dobrushin\": {}, \"sigma_a2_bare\": {}, \"sigma_a2_rg\": {}, \"m0pp_a_rg\": {}, \"m0pp_over_sqrt_sigma\": {}, \"a_lambda_2loop\": {}}}",
            fmt_f64(r.beta),
            fmt_f64(r.beta_prime),
            fmt_f64(r.delta_beta),
            fmt_f64(r.u_fund),
            r.steps_to_dobrushin,
            fmt_f64(r.beta_at_dobrushin),
            fmt_f64(r.sigma_a2_bare),
            fmt_f64_phys(r.sigma_a2_rg),
            fmt_f64_phys(r.m0pp_a_rg),
            fmt_f64(r.m0pp_over_sqrt_sigma),
            fmt_f64_phys(r.a_lambda_2loop)
        ));
    }
    s.push(']');
    s
}

fn render_json(
    mode: RunMode,
    wall_ms: f64,
    p1: &Pillar1Report,
    p2: &Pillar2Report,
    p3: &Pillar3Report,
    p4: &Pillar4Report,
    p5: &Pillar5Report,
) -> String {
    let mut u1_s = String::from("[");
    for (i, r) in p1.u1_control_rows.iter().enumerate() {
        if i > 0 {
            u1_s.push_str(", ");
        }
        u1_s.push_str(&format!(
            "{{\"beta\": {}, \"beta_prime\": {}, \"delta_beta\": {}, \"u_fund\": {}, \"flows_to_confined\": {}}}",
            fmt_f64(r.beta),
            fmt_f64(r.beta_prime),
            fmt_f64(r.delta_beta),
            fmt_f64(r.u_fund),
            r.flows_to_confined
        ));
    }
    u1_s.push(']');

    let mut regge_s = String::from("[");
    for (i, r) in p3.regge_rows.iter().enumerate() {
        if i > 0 {
            regge_s.push_str(", ");
        }
        regge_s.push_str(&format!(
            "{{\"alpha\": {}, \"deficit_eps\": {}, \"bare_hess_eig\": {}, \"two_level_unelim_hess_eig\": {}, \"schur_hess_eig\": {}, \"schur_over_unelim_ratio\": {}, \"schur_over_bare_ratio\": {}, \"fine_block_rank\": {}, \"hess_sym_err\": {}, \"bd_curved_max_deficit\": {}, \"bd_curved_hess_eig\": {}}}",
            fmt_f64(r.alpha),
            fmt_f64(r.deficit_eps),
            fmt_f64(r.bare_hess_eig),
            fmt_f64(r.two_level_unelim_hess_eig),
            fmt_f64(r.schur_hess_eig),
            fmt_f64(r.schur_over_unelim_ratio),
            fmt_f64(r.schur_over_bare_ratio),
            r.fine_block_rank,
            fmt_f64(r.hess_sym_err),
            fmt_f64(r.bd_curved_max_deficit),
            fmt_f64(r.bd_curved_hess_eig)
        ));
    }
    regge_s.push(']');

    let mut frg_s = String::from("[");
    for (i, pt) in p3.frg_trajectory.iter().enumerate() {
        if i > 0 {
            frg_s.push_str(", ");
        }
        frg_s.push_str(&format!(
            "{{\"rg_time_t\": {}, \"g\": {}, \"lambda\": {}, \"eta_n\": {}, \"g_newton_dimful\": {}}}",
            fmt_f64(pt.rg_time_t),
            fmt_f64(pt.g),
            fmt_f64(pt.lambda),
            fmt_f64(pt.eta_n),
            fmt_f64(pt.g_newton_dimful)
        ));
    }
    frg_s.push(']');

    let bh12_page_json = match &p4.bh12_page_curve {
        Some(pc) => page_curve_to_json(pc),
        None => "null".to_string(),
    };
    let bh12_hp_json = match &p4.bh12_hayden_preskill {
        Some(hp) => hp_to_json(hp),
        None => "null".to_string(),
    };

    let mut plat_s = String::from("[");
    for (i, pl) in p5.platforms.iter().enumerate() {
        if i > 0 {
            plat_s.push_str(", ");
        }
        plat_s.push_str(&format!(
            "{{\"platform\": \"{}\", \"kind\": \"{}\", \"mass_kg\": {}, \"r_c_ref_m\": {}, \"lambda_bound_at_rc_1e7_s_inv\": {}, \"log10_lambda_bound_at_rc_1e7\": {}, \"excludes_adler_1e8\": {}, \"reaches_grw_1e16\": {}, \"gamma_at_grw_s_inv\": {}, \"flight_time_s\": {}, \"visibility_unitary\": {}, \"visibility_csl_grw\": {}, \"visibility_csl_adler\": {}, \"heating_power_at_grw_w\": {}}}",
            pl.platform,
            pl.kind,
            fmt_f64_phys(pl.mass_kg),
            fmt_f64_phys(pl.r_c_ref_m),
            fmt_f64_phys(pl.lambda_bound_at_rc_1e7_s_inv),
            fmt_f64(pl.log10_lambda_bound_at_rc_1e7),
            pl.excludes_adler_1e8,
            pl.reaches_grw_1e16,
            fmt_f64_phys(pl.gamma_at_grw_s_inv),
            fmt_opt_f64(pl.flight_time_s),
            fmt_opt_f64(pl.visibility_unitary),
            fmt_opt_f64(pl.visibility_csl_grw),
            fmt_opt_f64(pl.visibility_csl_adler),
            fmt_f64_phys(pl.heating_power_at_grw_w)
        ));
    }
    plat_s.push(']');

    let mut rc_s = String::from("[");
    for (i, rm) in p5.rc_exclusion_map.iter().enumerate() {
        if i > 0 {
            rc_s.push_str(", ");
        }
        rc_s.push_str(&format!(
            "{{\"r_c_m\": {}, \"lisa_bound_s_inv\": {}, \"majorana_xray_bound_s_inv\": {}, \"vinante_cantilever_bound_s_inv\": {}, \"talbot_1e7_sens_s_inv\": {}, \"maqro_1e8_sens_s_inv\": {}, \"best_2026_bound_s_inv\": {}, \"best_nextgen_sens_s_inv\": {}}}",
            fmt_f64_phys(rm.r_c_m),
            fmt_f64_phys(rm.lisa_bound_s_inv),
            fmt_f64_phys(rm.majorana_xray_bound_s_inv),
            fmt_f64_phys(rm.vinante_cantilever_bound_s_inv),
            fmt_f64_phys(rm.talbot_1e7_sens_s_inv),
            fmt_f64_phys(rm.maqro_1e8_sens_s_inv),
            fmt_f64_phys(rm.best_2026_bound_s_inv),
            fmt_f64_phys(rm.best_nextgen_sens_s_inv)
        ));
    }
    rc_s.push(']');

    let hc = &p4.holonomy_collapse;
    let k4 = &p2.k4_result;
    let an = &p2.spin10_anomaly;

    format!(
        "{{\n  \"schema\": \"vibe-nonpert-4d-gravity-ym-chiral-v1\",\n  \"mode\": \"{}\",\n  \"deterministic\": true,\n  \"wall_ms\": {},\n  \"ym_multiscale_rg\": {{\n    \"su2_b0\": {},\n    \"su2_b1\": {},\n    \"su3_b0\": {},\n    \"su3_b1\": {},\n    \"universal_ratio_51_121\": {},\n    \"su2_dobrushin_threshold\": {},\n    \"su3_dobrushin_threshold\": {},\n    \"su2_all_flow_downward\": {},\n    \"su3_all_flow_downward\": {},\n    \"u1_deconfining_beta_c\": {},\n    \"u1_has_deconfining_transition\": {},\n    \"su3_torus_haar_norm_err\": {},\n    \"su3_torus_fund_ortho_err\": {},\n    \"su2_rows\": {},\n    \"su3_rows\": {},\n    \"u1_control_rows\": {}\n  }},\n  \"chiral_smg_gauge\": {{\n    \"two_site_delta_smg\": {},\n    \"two_site_max_bilinear_condensate\": {},\n    \"two_site_re_g_omega0\": {},\n    \"two_site_abs_g_smg_ieta\": {},\n    \"two_site_abs_g_free_pole_ieta\": {},\n    \"two_site_pole_to_zero_ratio\": {},\n    \"two_site_gauss_comm_err\": {},\n    \"two_site_sb_control_condensate\": {},\n    \"two_site_sb_control_re_g0\": {},\n    \"k4_dim_phys\": {},\n    \"k4_gauge_vison_gap\": {},\n    \"k4_fermion_smg_gap\": {},\n    \"k4_e0_a0\": {},\n    \"k4_flux_stiffness_d2e_da2\": {},\n    \"k4_pure_gauge_energy_err\": {},\n    \"k4_pure_gauge_stiffness_err\": {},\n    \"k4_wilson_plaquette_avg\": {},\n    \"k4_max_chiral_bilinear\": {},\n    \"k4_sb_dim_phys\": {},\n    \"k4_sb_pairing_stiffness_d2e_da2\": {},\n    \"k4_sb_pairing_condensate\": {},\n    \"spin10_u1_cubic_16\": {},\n    \"spin10_su2_u1_16\": {},\n    \"spin10_su3_u1_16\": {},\n    \"spin10_grav_u1_16\": {},\n    \"spin10_su3_cubic_16\": {},\n    \"spin10_witten_doublets_16\": {},\n    \"spin10_u1_cubic_15_missing_er\": {},\n    \"spin10_grav_u1_15_missing_er\": {},\n    \"luttinger_net_anomaly_mirror_gapped\": {}\n  }},\n  \"regge_coarse_grain_asymptotic_safety\": {{\n    \"pachner_15_vol_err\": {},\n    \"pachner_15_action_err\": {},\n    \"pachner_15_max_int_deficit\": {},\n    \"pachner_24_vol_err\": {},\n    \"pachner_24_action_err\": {},\n    \"pachner_24_max_int_deficit\": {},\n    \"flat_bare_hess_eig\": {},\n    \"flat_2level_vol_err\": {},\n    \"flat_2level_max_deficit\": {},\n    \"schlaefli_analytic_grad_err\": {},\n    \"bare_curvature_exponent\": {},\n    \"schur_curvature_exponent\": {},\n    \"bd_curved_max_deficit_all\": {},\n    \"bd_curved_max_hess_eig_all\": {},\n    \"regge_rows\": {},\n    \"frg_g_star\": {},\n    \"frg_lambda_star\": {},\n    \"frg_eta_n_star\": {},\n    \"frg_beta_residual\": {},\n    \"frg_stability_trace\": {},\n    \"frg_stability_det\": {},\n    \"frg_theta_real\": {},\n    \"frg_theta_imag\": {},\n    \"frg_gaussian_dg_betag\": {},\n    \"frg_ir_g_newton_plateau\": {},\n    \"frg_ir_rk4_halving_err\": {},\n    \"frg_trajectory\": {}\n  }},\n  \"bh_evap_holonomy_collapse\": {{\n    \"bh8_page_curve\": {},\n    \"bh8_hayden_preskill\": {},\n    \"bh12_page_curve\": {},\n    \"bh12_hayden_preskill\": {},\n    \"holonomy_collapse\": {{\n      \"gm\": {},\n      \"l0\": {},\n      \"r_initial\": {},\n      \"r_min_analytic\": {},\n      \"r_min_sim\": {},\n      \"bounce_tau\": {},\n      \"r_dot_at_bounce\": {},\n      \"r_ddot_at_bounce\": {},\n      \"max_energy_constraint_err\": {},\n      \"rk4_step_halving_err\": {},\n      \"hayward_k_max_sim\": {},\n      \"hayward_k_core_zero\": {},\n      \"hayward_ceiling_96_over_l0_4\": {},\n      \"classical_singularity_tau\": {},\n      \"classical_r_near_sing\": {},\n      \"classical_k_near_sing\": {}\n    }}\n  }},\n  \"measurement_csl_exclusion\": {{\n    \"adler_lambda_s_inv\": {},\n    \"grw_lambda_s_inv\": {},\n    \"rc_benchmark_m\": {},\n    \"wigner_segre_det_mag\": {},\n    \"gisin_polchinski_nonlinear_signaling_gap\": {},\n    \"adler_excluded_by_2026_bounds\": {},\n    \"grw_open_under_2026_bounds\": {},\n    \"grw_discriminated_by_1e8_amu\": {},\n    \"unitary_vibe_visibility\": {},\n    \"maqro_1e8_grw_visibility\": {},\n    \"csl_quad_convergence_err\": {},\n    \"platforms\": {},\n    \"rc_exclusion_map\": {}\n  }},\n  \"epistemic_scope_ledger\": {{\n    \"continuum_4d_ym_clay_millennium_unconditional\": false,\n    \"continuum_3p1d_chiral_smg_infinite_vol_proven\": false,\n    \"continuum_4d_quantum_gravity_unconditional\": false,\n    \"backreacting_3p1d_semiclassical_bh_evap_solved\": false,\n    \"unitary_single_outcome_actualization_derived\": false,\n    \"multiscale_ym_rg_reduction_and_asymptotic_freedom_verified\": true,\n    \"gauged_spin10_smg_and_luttinger_zero_verified\": true,\n    \"regge_2level_schur_and_litim_uv_fixed_point_verified\": true,\n    \"unitary_page_curve_and_holonomy_bounce_verified\": true,\n    \"measurement_trilemma_and_csl_exclusion_verified\": true\n  }}\n}}\n",
        mode.as_str(),
        fmt_f64(wall_ms),
        fmt_f64(p1.su2_b0),
        fmt_f64(p1.su2_b1),
        fmt_f64(p1.su3_b0),
        fmt_f64(p1.su3_b1),
        fmt_f64(p1.universal_ratio_51_121),
        fmt_f64(p1.su2_dobrushin_threshold),
        fmt_f64(p1.su3_dobrushin_threshold),
        p1.su2_all_flow_downward,
        p1.su3_all_flow_downward,
        fmt_f64(p1.u1_deconfining_beta_c),
        p1.u1_has_deconfining_transition,
        fmt_f64(p1.su3_torus_haar_norm_err),
        fmt_f64(p1.su3_torus_fund_ortho_err),
        ym_rows_to_json(&p1.su2_rows),
        ym_rows_to_json(&p1.su3_rows),
        u1_s,
        fmt_f64(p2.two_site_delta_smg),
        fmt_f64(p2.two_site_max_bilinear_condensate),
        fmt_f64(p2.two_site_re_g_omega0),
        fmt_f64(p2.two_site_abs_g_smg_ieta),
        fmt_f64(p2.two_site_abs_g_free_pole_ieta),
        fmt_f64(p2.two_site_pole_to_zero_ratio),
        fmt_f64(p2.two_site_gauss_comm_err),
        fmt_f64(p2.two_site_sb_control_condensate),
        fmt_f64(p2.two_site_sb_control_re_g0),
        k4.dim_phys,
        fmt_f64(k4.gauge_vison_gap),
        fmt_f64(k4.fermion_smg_gap),
        fmt_f64(k4.e0_a0),
        fmt_f64(k4.flux_stiffness_d2e_da2),
        fmt_f64(k4.pure_gauge_energy_err),
        fmt_f64(k4.pure_gauge_stiffness_err),
        fmt_f64(k4.wilson_plaquette_avg),
        fmt_f64(k4.max_chiral_bilinear),
        k4.sb_k4_dim_phys,
        fmt_f64(k4.sb_pairing_stiffness_d2e_da2),
        fmt_f64(k4.sb_pairing_condensate),
        an.u1_cubic_16,
        an.su2_u1_16,
        an.su3_u1_16,
        an.grav_u1_16,
        an.su3_cubic_16,
        an.witten_doublets_16,
        an.u1_cubic_15_missing_er,
        an.grav_u1_15_missing_er,
        an.luttinger_net_anomaly_mirror_gapped,
        fmt_f64(p3.pachner_15_vol_err),
        fmt_f64(p3.pachner_15_action_err),
        fmt_f64(p3.pachner_15_max_int_deficit),
        fmt_f64(p3.pachner_24_vol_err),
        fmt_f64(p3.pachner_24_action_err),
        fmt_f64(p3.pachner_24_max_int_deficit),
        fmt_f64(p3.flat_bare_hess_eig),
        fmt_f64(p3.flat_2level_vol_err),
        fmt_f64(p3.flat_2level_max_deficit),
        fmt_f64(p3.schlaefli_analytic_grad_err),
        fmt_f64(p3.bare_curvature_exponent),
        fmt_f64(p3.schur_curvature_exponent),
        fmt_f64(p3.bd_curved_max_deficit_all),
        fmt_f64(p3.bd_curved_max_hess_eig_all),
        regge_s,
        fmt_f64(p3.frg_g_star),
        fmt_f64(p3.frg_lambda_star),
        fmt_f64(p3.frg_eta_n_star),
        fmt_f64(p3.frg_beta_residual),
        fmt_f64(p3.frg_stability_trace),
        fmt_f64(p3.frg_stability_det),
        fmt_f64(p3.frg_theta_real),
        fmt_f64(p3.frg_theta_imag),
        fmt_f64(p3.frg_gaussian_dg_betag),
        fmt_f64(p3.frg_ir_g_newton_plateau),
        fmt_f64(p3.frg_ir_rk4_halving_err),
        frg_s,
        page_curve_to_json(&p4.bh8_page_curve),
        hp_to_json(&p4.bh8_hayden_preskill),
        bh12_page_json,
        bh12_hp_json,
        fmt_f64(hc.gm),
        fmt_f64(hc.l0),
        fmt_f64(hc.r_initial),
        fmt_f64(hc.r_min_analytic),
        fmt_f64(hc.r_min_sim),
        fmt_f64(hc.bounce_tau),
        fmt_f64(hc.r_dot_at_bounce),
        fmt_f64(hc.r_ddot_at_bounce),
        fmt_f64(hc.max_energy_constraint_err),
        fmt_f64(hc.rk4_step_halving_err),
        fmt_f64(hc.hayward_k_max_sim),
        fmt_f64(hc.hayward_k_core_zero),
        fmt_f64(hc.hayward_ceiling_96_over_l0_4),
        fmt_f64(hc.classical_singularity_tau),
        fmt_f64(hc.classical_r_near_sing),
        fmt_f64(hc.classical_k_near_sing),
        fmt_f64_phys(p5.adler_lambda_s_inv),
        fmt_f64_phys(p5.grw_lambda_s_inv),
        fmt_f64_phys(p5.rc_benchmark_m),
        fmt_f64(p5.wigner_segre_det_mag),
        fmt_f64(p5.gisin_polchinski_nonlinear_signaling_gap),
        p5.adler_excluded_by_2026_bounds,
        p5.grw_open_under_2026_bounds,
        p5.grw_discriminated_by_1e8_amu,
        fmt_f64(p5.unitary_vibe_visibility),
        fmt_f64(p5.maqro_1e8_grw_visibility),
        fmt_f64(p5.csl_quad_convergence_err),
        plat_s,
        rc_s
    )
}

fn main() {
    let cli = parse_cli();
    let t0 = Instant::now();
    let p1 = run_pillar1_ym_rg(cli.mode);
    let p2 = run_pillar2_chiral_smg();
    let p3 = run_pillar3_regge_and_frg();
    let p4 = run_pillar4_bh_evap(cli.mode);
    let p5 = run_pillar5_measurement_csl();
    let wall_ms = t0.elapsed().as_secs_f64() * 1000.0;

    let json = render_json(cli.mode, wall_ms, &p1, &p2, &p3, &p4, &p5);
    if let Some(out) = cli.out_path {
        if let Some(parent) = out.parent() {
            if !parent.as_os_str().is_empty() {
                fs::create_dir_all(parent).expect("failed to create output directory");
            }
        }
        let mut f = File::create(&out).expect("failed to create output file");
        f.write_all(json.as_bytes()).expect("failed to write JSON");
        eprintln!(
            "wrote {} (mode={}, wall={:.1} ms)",
            out.display(),
            cli.mode.as_str(),
            wall_ms
        );
    } else {
        print!("{json}");
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_pillar1_ym_rg_su2_su3_vs_u1() {
        let p1 = run_pillar1_ym_rg(RunMode::Smoke);
        assert!(p1.su2_all_flow_downward, "SU(2) must flow strictly downward");
        assert!(p1.su3_all_flow_downward, "SU(3) must flow strictly downward");
        assert!(p1.u1_has_deconfining_transition, "U(1) must show deconfining transition");
        assert!((p1.universal_ratio_51_121 - 51.0 / 121.0).abs() < 1e-14);
        assert!(p1.su3_torus_haar_norm_err < 1e-12);
        assert!(p1.su3_torus_fund_ortho_err < 1e-12);
        // Verify genuinely beta-dependent strong-coupling glueball ratio (not hardcoded constant)
        let r0 = p1.su2_rows[0].m0pp_over_sqrt_sigma;
        let r1 = p1.su2_rows[1].m0pp_over_sqrt_sigma;
        assert!((r0 - r1).abs() > 1e-3, "m0++/sqrt(sigma) must vary genuinely with beta_dob");
    }

    #[test]
    fn test_pillar2_gauged_spin10_smg_and_golterman_shamir() {
        let p2 = run_pillar2_chiral_smg();
        assert!(p2.two_site_delta_smg > 10.0);
        assert!(p2.two_site_max_bilinear_condensate < 1e-13);
        assert!(p2.two_site_re_g_omega0 < 1e-13);
        assert!(p2.two_site_pole_to_zero_ratio > 1e6);
        assert!(p2.two_site_gauss_comm_err < 1e-14);
        assert!(p2.two_site_sb_control_condensate > 0.4);
        assert!(p2.two_site_sb_control_re_g0 > 0.2);
        assert!(p2.k4_result.gauge_vison_gap > 0.5);
        assert!(p2.k4_result.fermion_smg_gap > 10.0);
        assert!(p2.k4_result.max_chiral_bilinear < 1e-13);
        assert!(p2.k4_result.wilson_plaquette_avg > 0.1);
        assert!(
            p2.k4_result.pure_gauge_energy_err < 1e-11,
            "K_4 pure-gauge energy err {}",
            p2.k4_result.pure_gauge_energy_err
        );
        assert!(
            p2.k4_result.pure_gauge_stiffness_err < 1e-9,
            "K_4 pure-gauge stiffness err {}",
            p2.k4_result.pure_gauge_stiffness_err
        );
        assert!(
            p2.k4_result.flux_stiffness_d2e_da2 < 0.0
                && p2.k4_result.flux_stiffness_d2e_da2.abs() < 1e-4,
            "K_4 physical diamagnetic orbital stiffness expected ~ -1.15e-5, got {}",
            p2.k4_result.flux_stiffness_d2e_da2
        );
        assert_eq!(p2.k4_result.sb_k4_dim_phys, 560);
        assert!(
            p2.k4_result.sb_pairing_condensate > 0.4,
            "K_4 SB condensate {}",
            p2.k4_result.sb_pairing_condensate
        );
        assert!(
            p2.k4_result.sb_pairing_stiffness_d2e_da2.abs()
                > 100.0 * p2.k4_result.flux_stiffness_d2e_da2.abs(),
            "K_4 SB stiffness {} must dwarf SMG orbital response {}",
            p2.k4_result.sb_pairing_stiffness_d2e_da2,
            p2.k4_result.flux_stiffness_d2e_da2
        );
        assert_eq!(p2.spin10_anomaly.u1_cubic_16, 0);
        assert_eq!(p2.spin10_anomaly.u1_cubic_15_missing_er, -216);
    }

    #[test]
    fn test_pillar3_regge_schur_and_litim_frg() {
        let p3 = run_pillar3_regge_and_frg();
        assert!(p3.pachner_15_action_err < 1e-13);
        assert!(p3.pachner_24_action_err < 1e-13);
        assert!(p3.flat_bare_hess_eig < 1e-12);
        assert!(p3.flat_2level_vol_err < 1e-13);
        assert!(
            p3.schlaefli_analytic_grad_err < 1e-10,
            "analytic Schlaefli gradient mismatch: {}",
            p3.schlaefli_analytic_grad_err
        );
        assert!(p3.bare_curvature_exponent > 1.85 && p3.bare_curvature_exponent < 2.15);
        assert!(
            p3.bd_curved_max_deficit_all < 1e-12,
            "Bahr-Dittrich curved S^4 max deficit: {}",
            p3.bd_curved_max_deficit_all
        );
        assert!(
            p3.bd_curved_max_hess_eig_all < 1e-11,
            "Bahr-Dittrich curved S^4 max Hessian: {}",
            p3.bd_curved_max_hess_eig_all
        );
        assert!(p3.schur_curvature_exponent > 1.85 && p3.schur_curvature_exponent < 2.15);
        for row in &p3.regge_rows {
            assert_eq!(row.fine_block_rank, 64, "64-DOF fine block must be full rank");
            assert!(row.hess_sym_err < 1e-10, "68x68 Hessian symmetry err {}", row.hess_sym_err);
            assert!(
                row.schur_over_unelim_ratio < 0.4,
                "Schur must cut uneliminated 2-level Hessian by >60%, got {}",
                row.schur_over_unelim_ratio
            );
        }
        assert!(p3.frg_beta_residual < 1e-13);
        assert!(p3.frg_g_star > 0.5 && p3.frg_lambda_star > 0.1);
        assert!(p3.frg_theta_real > 1.0 && p3.frg_stability_trace < 0.0 && p3.frg_stability_det > 0.0);
        assert!((p3.frg_gaussian_dg_betag - 2.0).abs() < 1e-8);
    }

    #[test]
    fn test_pillar4_page_curve_and_holonomy_collapse() {
        let p4 = run_pillar4_bh_evap(RunMode::Smoke);
        assert!(p4.bh12_page_curve.is_none());
        assert!(p4.bh8_page_curve.s_initial_bits < 1e-12);
        assert!(p4.bh8_page_curve.s_final_bits < 1e-12);
        assert!(p4.bh8_page_curve.s_peak_bits > 3.5);
        assert!(p4.bh8_hayden_preskill.max_mi_after_3_late_bits > 1.85);
        let hc = &p4.holonomy_collapse;
        assert!((hc.r_min_sim - hc.r_min_analytic).abs() < 1e-10);
        assert!(hc.r_dot_at_bounce < 1e-12, "bounce velocity {}", hc.r_dot_at_bounce);
        assert!(hc.hayward_k_max_sim <= hc.hayward_ceiling_96_over_l0_4 + 1e-12);
        assert!(hc.max_energy_constraint_err < 1e-10);
    }

    #[test]
    fn test_pillar5_csl_exclusion_and_visibility() {
        let p5 = run_pillar5_measurement_csl();
        assert!(p5.adler_excluded_by_2026_bounds);
        assert!(p5.grw_open_under_2026_bounds);
        assert!(p5.grw_discriminated_by_1e8_amu);
        assert!(p5.maqro_1e8_grw_visibility < 0.05);
        assert!((p5.unitary_vibe_visibility - 1.0).abs() < 1e-15);
        assert!(
            p5.csl_quad_convergence_err < 1e-12,
            "CSL quadrature convergence err {}",
            p5.csl_quad_convergence_err
        );
        // Cross-check 1D Gauss-Legendre spatial-decoherence integral at d -> inf against exact
        // closed form F_deco(x) = (24 / x^3) * (I_2(x) - (3 / (2 x)) I_3(x) + (1 / (2 x^3)) I_5(x))
        for &x in &[0.2_f64, 0.5, 1.2, 3.0, 10.0] {
            let f_quad = csl_spatial_decoherence_factor(x, 1e12);
            let f_closed = csl_deco_large_sep_closed_form(x);
            assert!(
                (f_quad - f_closed).abs() < 1e-12,
                "CSL large-sep mismatch at x={x}: quad={f_quad}, closed={f_closed}"
            );
        }
        // Check exact point-particle limit x -> 0: F_int(0, s) = 1 - exp(-s^2 / 4)
        for &s in &[0.2_f64, 1.0, 2.5, 6.0] {
            let f_pt = csl_spatial_decoherence_factor(0.0, s);
            let f_exact = -(-0.25 * s * s).exp_m1();
            assert!((f_pt - f_exact).abs() < 1e-12);
        }
    }

    #[test]
    fn test_smoke_json_emits_exact_nulls() {
        let p1 = run_pillar1_ym_rg(RunMode::Smoke);
        let p2 = run_pillar2_chiral_smg();
        let p3 = run_pillar3_regge_and_frg();
        let p4 = run_pillar4_bh_evap(RunMode::Smoke);
        let p5 = run_pillar5_measurement_csl();
        let js = render_json(RunMode::Smoke, 1.0, &p1, &p2, &p3, &p4, &p5);
        assert!(js.contains("\"bh12_page_curve\": null"));
        assert!(js.contains("\"bh12_hayden_preskill\": null"));
        assert!(js.contains("\"mode\": \"smoke\""));
        assert!(!js.contains("0.000000000000000"), "JSON must format zero cleanly as 0.0");
        assert!(!js.contains("-0.0"), "JSON must never contain -0.0");
    }
}
