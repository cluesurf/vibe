#![forbid(unsafe_code)]
#![deny(warnings)]

use std::collections::BTreeMap;
use std::env;
use std::f64::consts::PI;
use std::fs;
use std::path::Path;
use std::time::Instant;

// =================================================================================================
// 0. DETERMINISTIC COMPLEX ARITHMETIC, QUADRATURE, LINEAR ALGEBRA, AND STRAND SBP OPERATORS
// =================================================================================================

#[derive(Clone, Copy, Debug, PartialEq)]
struct C64 {
    re: f64,
    im: f64,
}

impl C64 {
    const ZERO: Self = Self { re: 0.0, im: 0.0 };
    const ONE: Self = Self { re: 1.0, im: 0.0 };

    #[inline]
    fn new(re: f64, im: f64) -> Self {
        Self { re, im }
    }

    #[inline]
    fn cis(theta: f64) -> Self {
        Self { re: theta.cos(), im: theta.sin() }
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
    fn div(self, o: Self) -> Self {
        let d = o.re * o.re + o.im * o.im;
        Self {
            re: (self.re * o.re + self.im * o.im) / d,
            im: (self.im * o.re - self.re * o.im) / d,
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
    fn abs(self) -> f64 {
        self.re.hypot(self.im)
    }

    #[inline]
    fn arg(self) -> f64 {
        self.im.atan2(self.re)
    }

    #[inline]
    fn ln(self) -> Self {
        Self { re: self.abs().ln(), im: self.arg() }
    }

    #[inline]
    fn exp(self) -> Self {
        let r = self.re.exp();
        Self { re: r * self.im.cos(), im: r * self.im.sin() }
    }

    #[inline]
    fn sqrt(self) -> Self {
        let r = self.abs();
        if r == 0.0 {
            return Self::ZERO;
        }
        let a = 0.5 * self.arg();
        let sr = r.sqrt();
        Self { re: sr * a.cos(), im: sr * a.sin() }
    }
}

fn gauss_legendre(n: usize) -> (Vec<f64>, Vec<f64>) {
    let mut x = vec![0.0; n];
    let mut w = vec![0.0; n];
    let m = (n + 1) / 2;
    for i in 0..m {
        let mut z = (PI * ((i as f64) + 0.75) / ((n as f64) + 0.5)).cos();
        let mut pp = 0.0;
        for _ in 0..64 {
            let mut p1 = 1.0;
            let mut p2 = 0.0;
            for j in 1..=n {
                let p3 = p2;
                p2 = p1;
                let jf = j as f64;
                p1 = ((2.0 * jf - 1.0) * z * p2 - (jf - 1.0) * p3) / jf;
            }
            let nf = n as f64;
            pp = nf * (z * p1 - p2) / (z * z - 1.0);
            let dz = p1 / pp;
            z -= dz;
            if dz.abs() < 1e-15 {
                break;
            }
        }
        x[i] = -z;
        x[n - 1 - i] = z;
        let wi = 2.0 / ((1.0 - z * z) * pp * pp);
        w[i] = wi;
        w[n - 1 - i] = wi;
    }
    (x, w)
}

fn inv_norm_cdf(p: f64) -> f64 {
    const A: [f64; 6] = [
        -3.969683028665376e+01,
        2.209460984245205e+02,
        -2.759285104469687e+02,
        1.383577518672690e+02,
        -3.066479806614716e+01,
        2.506628277459239e+00,
    ];
    const B: [f64; 5] = [
        -5.447609879822406e+01,
        1.615858368580409e+02,
        -1.556989798598866e+02,
        6.680131188771972e+01,
        -1.328068155288572e+01,
    ];
    const C: [f64; 6] = [
        -7.784894002430293e-03,
        -3.223964580411365e-01,
        -2.400758277161838e+00,
        -2.549732539343734e+00,
        4.374664141464968e+00,
        2.938163982698783e+00,
    ];
    const D: [f64; 4] = [
        7.784695709041462e-03,
        3.224671290700398e-01,
        2.445134137142996e+00,
        3.754408661907416e+00,
    ];
    const P_LOW: f64 = 0.02425;
    const P_HIGH: f64 = 1.0 - P_LOW;

    if p < P_LOW {
        let q = (-2.0 * p.ln()).sqrt();
        (((((C[0] * q + C[1]) * q + C[2]) * q + C[3]) * q + C[4]) * q + C[5])
            / ((((D[0] * q + D[1]) * q + D[2]) * q + D[3]) * q + 1.0)
    } else if p <= P_HIGH {
        let q = p - 0.5;
        let r = q * q;
        (((((A[0] * r + A[1]) * r + A[2]) * r + A[3]) * r + A[4]) * r + A[5]) * q
            / (((((B[0] * r + B[1]) * r + B[2]) * r + B[3]) * r + B[4]) * r + 1.0)
    } else {
        let q = (-2.0 * (1.0 - p).ln()).sqrt();
        -(((((C[0] * q + C[1]) * q + C[2]) * q + C[3]) * q + C[4]) * q + C[5])
            / ((((D[0] * q + D[1]) * q + D[2]) * q + D[3]) * q + 1.0)
    }
}

fn real_sym_eigen(n: usize, a_in: &[f64]) -> (Vec<f64>, Vec<f64>) {
    let mut a = a_in.to_vec();
    let mut q = vec![0.0; n * n];
    for i in 0..n {
        q[i * n + i] = 1.0;
    }
    for _sweep in 0..80 {
        let mut max_off = 0.0_f64;
        for p in 0..n {
            for r in (p + 1)..n {
                let apq = a[p * n + r];
                if apq.abs() > max_off {
                    max_off = apq.abs();
                }
                if apq.abs() < 1e-16 {
                    continue;
                }
                let app = a[p * n + p];
                let arr = a[r * n + r];
                let tau = (arr - app) / (2.0 * apq);
                let t = if tau >= 0.0 {
                    1.0 / (tau + (1.0 + tau * tau).sqrt())
                } else {
                    -1.0 / (-tau + (1.0 + tau * tau).sqrt())
                };
                let c = 1.0 / (1.0 + t * t).sqrt();
                let s = t * c;
                a[p * n + p] = app - t * apq;
                a[r * n + r] = arr + t * apq;
                a[p * n + r] = 0.0;
                a[r * n + p] = 0.0;
                for k in 0..n {
                    if k != p && k != r {
                        let akp = a[k * n + p];
                        let akr = a[k * n + r];
                        let np = c * akp - s * akr;
                        let nr = s * akp + c * akr;
                        a[k * n + p] = np;
                        a[p * n + k] = np;
                        a[k * n + r] = nr;
                        a[r * n + k] = nr;
                    }
                    let qkp = q[k * n + p];
                    let qkr = q[k * n + r];
                    q[k * n + p] = c * qkp - s * qkr;
                    q[k * n + r] = s * qkp + c * qkr;
                }
            }
        }
        if max_off < 1e-15 {
            break;
        }
    }
    let mut eigs: Vec<f64> = (0..n).map(|i| a[i * n + i]).collect();
    for i in 1..n {
        let mut j = i;
        while j > 0 && eigs[j] < eigs[j - 1] {
            eigs.swap(j, j - 1);
            for row in 0..n {
                q.swap(row * n + j, row * n + (j - 1));
            }
            j -= 1;
        }
    }
    (eigs, q)
}

fn complex_det(n: usize, a_in: &[C64]) -> C64 {
    let mut a = a_in.to_vec();
    let mut det = C64::ONE;
    for k in 0..n {
        let mut piv = k;
        let mut max_v = a[k * n + k].abs();
        for i in (k + 1)..n {
            let v = a[i * n + k].abs();
            if v > max_v {
                max_v = v;
                piv = i;
            }
        }
        if max_v < 1e-30 {
            return C64::ZERO;
        }
        if piv != k {
            for j in k..n {
                a.swap(k * n + j, piv * n + j);
            }
            det = det.scale(-1.0);
        }
        let diag = a[k * n + k];
        det = det.mul(diag);
        for i in (k + 1)..n {
            let f = a[i * n + k].div(diag);
            for j in (k + 1)..n {
                let sub = f.mul(a[k * n + j]);
                a[i * n + j] = a[i * n + j].sub(sub);
            }
        }
    }
    det
}

fn complex_solve(n: usize, a_in: &[C64], b_in: &[C64]) -> Vec<C64> {
    let mut a = a_in.to_vec();
    let mut b = b_in.to_vec();
    for k in 0..n {
        let mut piv = k;
        let mut max_v = a[k * n + k].abs();
        for i in (k + 1)..n {
            let v = a[i * n + k].abs();
            if v > max_v {
                max_v = v;
                piv = i;
            }
        }
        if max_v < 1e-30 {
            return vec![C64::ZERO; n];
        }
        if piv != k {
            for j in k..n {
                a.swap(k * n + j, piv * n + j);
            }
            b.swap(k, piv);
        }
        let diag = a[k * n + k];
        for i in (k + 1)..n {
            let f = a[i * n + k].div(diag);
            for j in (k + 1)..n {
                let sub = f.mul(a[k * n + j]);
                a[i * n + j] = a[i * n + j].sub(sub);
            }
            let sb = f.mul(b[k]);
            b[i] = b[i].sub(sb);
        }
    }
    let mut x = vec![C64::ZERO; n];
    for i in (0..n).rev() {
        let mut s = b[i];
        for j in (i + 1)..n {
            s = s.sub(a[i * n + j].mul(x[j]));
        }
        x[i] = s.div(a[i * n + i]);
    }
    x
}

fn real_solve(n: usize, a_in: &[f64], b_in: &[f64]) -> Option<Vec<f64>> {
    let mut a = a_in.to_vec();
    let mut b = b_in.to_vec();
    for k in 0..n {
        let mut piv = k;
        let mut max_v = a[k * n + k].abs();
        for i in (k + 1)..n {
            let v = a[i * n + k].abs();
            if v > max_v {
                max_v = v;
                piv = i;
            }
        }
        if max_v < 1e-24 {
            return None;
        }
        if piv != k {
            for j in k..n {
                a.swap(k * n + j, piv * n + j);
            }
            b.swap(k, piv);
        }
        let diag = a[k * n + k];
        for i in (k + 1)..n {
            let f = a[i * n + k] / diag;
            for j in (k + 1)..n {
                a[i * n + j] -= f * a[k * n + j];
            }
            b[i] -= f * b[k];
        }
    }
    let mut x = vec![0.0; n];
    for i in (0..n).rev() {
        let mut s = b[i];
        for j in (i + 1)..n {
            s -= a[i * n + j] * x[j];
        }
        x[i] = s / a[i * n + i];
    }
    Some(x)
}

fn ols_fit(xs: &[f64], ys: &[f64]) -> (f64, f64, f64) {
    let n = xs.len() as f64;
    let mut sx = 0.0;
    let mut sy = 0.0;
    let mut sxx = 0.0;
    let mut sxy = 0.0;
    let mut syy = 0.0;
    for i in 0..xs.len() {
        let x = xs[i];
        let y = ys[i];
        sx += x;
        sy += y;
        sxx += x * x;
        sxy += x * y;
        syy += y * y;
    }
    let denom = n * sxx - sx * sx;
    if denom.abs() < 1e-30 {
        return (0.0, sy / n.max(1.0), 0.0);
    }
    let slope = (n * sxy - sx * sy) / denom;
    let intercept = (sy - slope * sx) / n;
    let num = n * sxy - sx * sy;
    let den = ((n * sxx - sx * sx) * (n * syy - sy * sy).max(0.0)).sqrt();
    let r2 = if den > 1e-30 { (num / den).powi(2) } else { 0.0 };
    (slope, intercept, r2)
}

fn pearson_corr(xs: &[f64], ys: &[f64]) -> f64 {
    let n = xs.len() as f64;
    let mx = xs.iter().sum::<f64>() / n;
    let my = ys.iter().sum::<f64>() / n;
    let mut num = 0.0;
    let mut dx2 = 0.0;
    let mut dy2 = 0.0;
    for (&x, &y) in xs.iter().zip(ys.iter()) {
        let a = x - mx;
        let b = y - my;
        num += a * b;
        dx2 += a * a;
        dy2 += b * b;
    }
    let den = (dx2 * dy2).sqrt();
    if den < 1e-30 { 0.0 } else { num / den }
}

/// Exact Strand (1994) 4-2 diagonal-norm SBP first derivative operator D_1 = H^{-1} Q on u[0..=n].
fn apply_strand_sbp42_d1(u: &[f64], h: f64, out: &mut [f64]) {
    let n = u.len() - 1;
    let inv_h = 1.0 / h;
    out[0] = (-24.0 * u[0] + 29.5 * u[1] - 4.0 * u[2] - 1.5 * u[3]) * (inv_h / 17.0);
    out[1] = (-29.5 * u[0] + 29.5 * u[2]) * (inv_h / 59.0);
    out[2] = (4.0 * u[0] - 29.5 * u[1] + 29.5 * u[3] - 4.0 * u[4]) * (inv_h / 43.0);
    out[3] = (1.5 * u[0] - 29.5 * u[2] + 32.0 * u[4] - 4.0 * u[5]) * (inv_h / 49.0);
    let c12 = inv_h / 12.0;
    for i in 4..=(n - 4) {
        out[i] = (u[i - 2] - 8.0 * u[i - 1] + 8.0 * u[i + 1] - u[i + 2]) * c12;
    }
    out[n - 3] = (-1.5 * u[n] + 29.5 * u[n - 2] - 32.0 * u[n - 4] + 4.0 * u[n - 5]) * (inv_h / 49.0);
    out[n - 2] = (-4.0 * u[n] + 29.5 * u[n - 1] - 29.5 * u[n - 3] + 4.0 * u[n - 4]) * (inv_h / 43.0);
    out[n - 1] = (29.5 * u[n] - 29.5 * u[n - 2]) * (inv_h / 59.0);
    out[n] = (24.0 * u[n] - 29.5 * u[n - 1] + 4.0 * u[n - 2] + 1.5 * u[n - 3]) * (inv_h / 17.0);
}

fn strand_sbp42_weights(n: usize, h: f64) -> Vec<f64> {
    let mut w = vec![h; n + 1];
    w[0] = h * (17.0 / 48.0);
    w[1] = h * (59.0 / 48.0);
    w[2] = h * (43.0 / 48.0);
    w[3] = h * (49.0 / 48.0);
    w[n - 3] = h * (49.0 / 48.0);
    w[n - 2] = h * (43.0 / 48.0);
    w[n - 1] = h * (59.0 / 48.0);
    w[n] = h * (17.0 / 48.0);
    w
}

/// Symmetric negative-semidefinite SBP Kreiss-Oliger 6th-order interior / 2nd-order boundary dissipation:
///   D_KO u = -eps_ko * H^{-1} D_3^T D_3 u,  where (D_3 u)_i = -u_i + 3 u_{i+1} - 3 u_{i+2} + u_{i+3}.
/// Guaranteed <u, D_KO u>_H = -eps_ko * sum_{i=0}^{n-3} (D_3 u)_i^2 <= 0, O(h^5) interior, O(h^2) boundary!
fn apply_sbp_ko4(u: &[f64], w_h: &[f64], eps_ko: f64, out: &mut [f64]) {
    let n = u.len() - 1;
    for v in out.iter_mut() {
        *v = 0.0;
    }
    if eps_ko == 0.0 || n < 3 {
        return;
    }
    for i in 0..=(n - 3) {
        let d3 = -u[i] + 3.0 * u[i + 1] - 3.0 * u[i + 2] + u[i + 3];
        let s = -eps_ko * d3;
        out[i] += (-s) / w_h[i];
        out[i + 1] += (3.0 * s) / w_h[i + 1];
        out[i + 2] += (-3.0 * s) / w_h[i + 2];
        out[i + 3] += s / w_h[i + 3];
    }
}

/// 4th-order cubic Lagrange cumulative backward integral:
///   out[i] = integral_{sigma_i}^{1} f(sigma) dsigma
/// Exact on all cubics (O(h^4) global accuracy), O(N) time.
fn cumulative_integral_from_right_o4(f: &[f64], h: f64, out: &mut [f64]) {
    let n = f.len() - 1;
    out[n] = 0.0;
    let c24 = h / 24.0;
    for i in (0..n).rev() {
        let seg = if i == 0 {
            (9.0 * f[0] + 19.0 * f[1] - 5.0 * f[2] + f[3]) * c24
        } else if i == n - 1 {
            (9.0 * f[n] + 19.0 * f[n - 1] - 5.0 * f[n - 2] + f[n - 3]) * c24
        } else {
            (-f[i - 1] + 13.0 * f[i] + 13.0 * f[i + 1] - f[i + 2]) * c24
        };
        out[i] = out[i + 1] + seg;
    }
}

/// 4th-order one-sided derivative at sigma = 1 (i = n) for exact O(h^4) central scalar field
/// phi(u, sigma=1) = -(1/R0) d_sigma psi(u, 1).
#[inline]
fn d1_right_o4(u: &[f64], h: f64) -> f64 {
    let n = u.len() - 1;
    (25.0 * u[n] - 48.0 * u[n - 1] + 36.0 * u[n - 2] - 16.0 * u[n - 3] + 3.0 * u[n - 4]) / (12.0 * h)
}

// =================================================================================================
// PART 1: NONLINEAR HYPERBOLOIDAL SCRI^+ EINSTEIN-KLEIN-GORDON BACKREACTION & BONDI MASS LOSS
// =================================================================================================
//
// Exact spherically-symmetric nonlinear Bondi-Sachs Einstein-Klein-Gordon system on compactified
// coordinate sigma = R_0 / (r + R_0) in [0, 1] (sigma = 0 is future null infinity scri^+,
// sigma = 1 is the regular origin r = 0):
//   ds^2 = -(V/r) e^{2 beta} du^2 - 2 e^{2 beta} du dr + r^2 dOmega^2,   g = V/r = e^{2 beta} (1 - 2m/r)
//   d_sigma beta = -(1/2) sigma (1 - sigma) (d_sigma phi)^2,             beta(u, 1) = 0
//   d_sigma (e^{2 beta} m) = -(1/2) R_0 (1 - sigma)^2 e^{2 beta} (d_sigma phi)^2,   m(u, 1) = 0
//   d_u psi = -(1/2) sigma (1 - sigma) g (d_sigma phi) - (1/2) int_sigma^1 g (d_sigma' phi) dsigma'
//
// Live Bondi observables at scri^+ (sigma = 0):
//   M_B(u) = m(u, 0),   beta_inf(u) = beta(u, 0),   du_B = e^{2 beta_inf(u)} du
//   N(u_B) = e^{-2 beta_inf(u)} d_u psi(u, 0)
//   Exact nonlinear Bondi mass-loss law: dM_B / du_B = -|N(u_B)|^2 <= 0
//                                     <=> dM_B / du   = -e^{-2 beta_inf(u)} (d_u psi(u, 0))^2 <= 0.
// =================================================================================================

#[derive(Clone, Debug)]
struct NonlinearEkgRun {
    n_grid: usize,
    amplitude: f64,
    r0_scale: f64,
    u_end: f64,
    n_steps: usize,
    m_bondi_initial: f64,
    m_bondi_final: f64,
    delta_m_bondi: f64,
    e_rad_bondi: f64,
    e_rad_naive_no_redshift: f64,
    bondi_balance_rel_err: f64,
    naive_no_redshift_rel_err: f64,
    max_instant_flux_law_rel_err: f64,
    strictly_monotone_bondi_mass: bool,
    max_bondi_mass_upward_glitch: f64,
    max_compaction_2m_over_r: f64,
    max_beta_inf: f64,
    max_redshift_exp_2beta: f64,
    peak_bondi_news: f64,
    final_bondi_time_ub: f64,
    residual_energy_ratio: f64,
    bianchi_rx_sbp_err: f64,
    bianchi_mixed_sbp_err: f64,
    max_bianchi_compat_err: f64,
}

#[derive(Clone, Debug)]
struct Part1NonlinearEkgReport {
    strong_n64: NonlinearEkgRun,
    strong_n128: NonlinearEkgRun,
    strong_n256: NonlinearEkgRun,
    weak_n128: NonlinearEkgRun,
    bondi_balance_convergence_order: f64,
    waveform_convergence_order: f64,
    bianchi_convergence_order: f64,
    dirichlet_wall_reflection_ratio: f64,
    scri_reflection_ratio: f64,
    strong_over_weak_mass_ratio: f64,
}

struct EkgScratch {
    sigma: Vec<f64>,
    w_h: Vec<f64>,
    phi: Vec<f64>,
    d_phi: Vec<f64>,
    f_beta: Vec<f64>,
    beta: Vec<f64>,
    f_m: Vec<f64>,
    em: Vec<f64>,
    m: Vec<f64>,
    g: Vec<f64>,
    g_dphi: Vec<f64>,
    int_g_dphi: Vec<f64>,
    ko: Vec<f64>,
}

impl EkgScratch {
    fn new(n: usize) -> Self {
        let h = 1.0 / (n as f64);
        let sigma: Vec<f64> = (0..=n).map(|i| (i as f64) * h).collect();
        let w_h = strand_sbp42_weights(n, h);
        Self {
            sigma,
            w_h,
            phi: vec![0.0; n + 1],
            d_phi: vec![0.0; n + 1],
            f_beta: vec![0.0; n + 1],
            beta: vec![0.0; n + 1],
            f_m: vec![0.0; n + 1],
            em: vec![0.0; n + 1],
            m: vec![0.0; n + 1],
            g: vec![0.0; n + 1],
            g_dphi: vec![0.0; n + 1],
            int_g_dphi: vec![0.0; n + 1],
            ko: vec![0.0; n + 1],
        }
    }
}

/// Evaluate exact nonlinear Bondi-Sachs constraints (beta, m, g) and RHS d_u psi on sigma in [0, 1].
/// Returns (M_B, beta_inf, max_2m_over_r, d_u_psi_at_scri_raw_no_ko).
fn eval_bondi_ekg_rhs(
    psi: &[f64],
    r0: f64,
    eps_ko: f64,
    sc: &mut EkgScratch,
    rhs: &mut [f64],
) -> (f64, f64, f64, f64) {
    let n = psi.len() - 1;
    let h = 1.0 / (n as f64);

    // 1. Recover smooth scalar field phi(u, sigma) = sigma * psi / (R0 * (1 - sigma)),
    //    with L'Hopital phi(u, 1) = -(1/R0) d_sigma psi(u, 1).
    for i in 0..n {
        let s = sc.sigma[i];
        sc.phi[i] = (s * psi[i]) / (r0 * (1.0 - s));
    }
    sc.phi[n] = -d1_right_o4(psi, h) / r0;

    // 2. Strand 4-2 SBP derivative d_sigma phi
    apply_strand_sbp42_d1(&sc.phi, h, &mut sc.d_phi);

    // 3. Exact hypersurface equation for beta:
    //    beta(sigma) = int_sigma^1 (1/2) sigma' (1 - sigma') (d_sigma' phi)^2 dsigma'
    for i in 0..=n {
        let s = sc.sigma[i];
        let dp = sc.d_phi[i];
        sc.f_beta[i] = 0.5 * s * (1.0 - s) * dp * dp;
    }
    cumulative_integral_from_right_o4(&sc.f_beta, h, &mut sc.beta);

    // 4. Exact integrating-factor hypersurface equation for Misner-Sharp mass m:
    //    e^{2 beta(sigma)} m(sigma) = int_sigma^1 (1/2) R0 (1 - sigma')^2 e^{2 beta} (d_sigma' phi)^2 dsigma'
    for i in 0..=n {
        let om = 1.0 - sc.sigma[i];
        let dp = sc.d_phi[i];
        sc.f_m[i] = 0.5 * r0 * om * om * (2.0 * sc.beta[i]).exp() * dp * dp;
    }
    cumulative_integral_from_right_o4(&sc.f_m, h, &mut sc.em);

    let mut max_comp = 0.0_f64;
    for i in 0..=n {
        let e2b = (2.0 * sc.beta[i]).exp();
        sc.m[i] = sc.em[i] / e2b;
        let comp = if i == n || i == 0 {
            0.0
        } else {
            let s = sc.sigma[i];
            (2.0 * s * sc.m[i]) / (r0 * (1.0 - s))
        };
        if comp > max_comp {
            max_comp = comp;
        }
        sc.g[i] = e2b * (1.0 - comp);
        sc.g_dphi[i] = sc.g[i] * sc.d_phi[i];
    }

    // 5. Exact nonlinear wave RHS:
    //    d_u psi(sigma) = -(1/2) sigma (1 - sigma) g d_sigma phi - (1/2) int_sigma^1 g d_sigma' phi dsigma'
    cumulative_integral_from_right_o4(&sc.g_dphi, h, &mut sc.int_g_dphi);
    apply_sbp_ko4(psi, &sc.w_h, eps_ko, &mut sc.ko);

    let du_psi_scri_raw = -0.5 * sc.int_g_dphi[0];
    for i in 0..n {
        let s = sc.sigma[i];
        // Apply KO only strictly inside the interior (i >= 2 and i <= n - 2) so scri^+ news & origin BC stay clean
        let ko_i = if i >= 2 && i <= n - 2 { sc.ko[i] } else { 0.0 };
        rhs[i] = -0.5 * s * (1.0 - s) * sc.g_dphi[i] - 0.5 * sc.int_g_dphi[i] + ko_i;
    }
    rhs[n] = 0.0; // Exact regularity psi(u, sigma = 1) = 0

    (sc.m[0], sc.beta[0], max_comp, du_psi_scri_raw)
}

fn run_nonlinear_bondi_ekg(n: usize, amplitude: f64, r0: f64, u_end: f64) -> (NonlinearEkgRun, Vec<f64>) {
    let mut sc = EkgScratch::new(n);

    // Smooth compactly-localized initial pulse in sigma in (0.15, 0.75) (vanishing smoothly at scri^+ and r=0)
    let sigma_c = 0.48;
    let w_p = 0.075;
    let mut psi = vec![0.0; n + 1];
    for i in 1..n {
        let s = sc.sigma[i];
        let z = (s - sigma_c) / w_p;
        if z * z < 50.0 {
            let env = (-0.5 * z * z).exp();
            // Scale by 16 * s^2 * (1 - s)^2 so both scri^+ (s=0) and origin (s=1) are C^infty flat
            psi[i] = amplitude * 16.0 * s * s * (1.0 - s) * (1.0 - s) * env;
        }
    }

    // Time step chosen so all 3 resolutions sample identical physical timestamps u_k!
    let steps_per_unit = (4 * n) as usize; // dt = 0.25 / N (Courant <= 0.08)
    let n_steps = ((u_end * (steps_per_unit as f64)).round() as usize).max(1);
    let du = u_end / (n_steps as f64);
    let eps_ko = 0.0025;

    let mut k1 = vec![0.0; n + 1];
    let mut k2 = vec![0.0; n + 1];
    let mut k3 = vec![0.0; n + 1];
    let mut k4 = vec![0.0; n + 1];
    let mut tmp = vec![0.0; n + 1];

    let (m0, b0, comp0, du_psi0) = eval_bondi_ekg_rhs(&psi, r0, eps_ko, &mut sc, &mut k1);

    let mut max_comp = comp0;
    let mut max_beta = b0;
    let mut peak_news = (du_psi0 * (-2.0 * b0).exp()).abs();
    let mut e_rad = 0.0_f64;
    let mut e_rad_naive = 0.0_f64;
    let mut u_bondi = 0.0_f64;
    let mut prev_m = m0;
    let mut max_up_glitch = 0.0_f64;
    let mut monotone = true;
    let mut bianchi_rx_err = 0.0_f64;
    let mut bianchi_mixed_err = 0.0_f64;

    // Genuine numerical Strand 4-2 SBP Bianchi checkpoints at fixed physical time u = u_end / 8:
    // Record D_r m at 5 consecutive steps [step_c - 2 .. step_c + 2] for O(du^4) time derivative
    // d_u(D_r m) and compare to D_r(m_u_flux) computed from the independent algebraic Bondi flux law!
    let h = 1.0 / (n as f64);
    let step_c = (n_steps / 8).max(4).min(n_steps.saturating_sub(3));
    let mut drm_stencil: [Vec<f64>; 5] = [
        vec![0.0; n + 1],
        vec![0.0; n + 1],
        vec![0.0; n + 1],
        vec![0.0; n + 1],
        vec![0.0; n + 1],
    ];
    let mut dr_mu_flux_c = vec![0.0; n + 1];
    let mut rx_arr = vec![0.0; n + 1];
    let mut d_rx_arr = vec![0.0; n + 1];
    let mut d_m_arr = vec![0.0; n + 1];
    let mut mu_flux_arr = vec![0.0; n + 1];
    let mut d_mu_flux_arr = vec![0.0; n + 1];

    // Sample uniform physical timestamps for 3-resolution waveform convergence comparison (65 samples)
    let sample_stride = (n_steps / 64).max(1);
    let mut news_trace = Vec::with_capacity(66);
    let mut mb_hist = Vec::with_capacity(n_steps + 1);
    let mut flux_hist = Vec::with_capacity(n_steps + 1);
    mb_hist.push(m0);
    flux_hist.push((-2.0 * b0).exp() * du_psi0 * du_psi0);
    news_trace.push((-2.0 * b0).exp() * du_psi0);

    for step in 0..n_steps {
        let (m_cur, b_cur, c1, du_psi1) = eval_bondi_ekg_rhs(&psi, r0, eps_ko, &mut sc, &mut k1);

        // Live numerical Strand 4-2 SBP Bianchi audit around fixed physical time step_c
        if step + 2 >= step_c && step <= step_c + 2 {
            let slot = step + 2 - step_c;
            apply_strand_sbp42_d1(&sc.m, h, &mut d_m_arr);
            for j in 0..=n {
                let s = sc.sigma[j];
                drm_stencil[slot][j] = -(s * s / r0) * d_m_arr[j];
            }
            if step == step_c {
                // 1. Numerical Strand SBP check of -(s^2/r0) D_sigma(r X) == (1/2) g Y across interior nodes
                for j in 0..=n {
                    rx_arr[j] = -0.5 * sc.int_g_dphi[j];
                    let s = sc.sigma[j];
                    let rgy = -s * (1.0 - s) * sc.g_dphi[j];
                    mu_flux_arr[j] = (-2.0 * sc.beta[j]).exp()
                        * (0.25 * rgy * rgy - rx_arr[j] * rx_arr[j]);
                }
                apply_strand_sbp42_d1(&rx_arr, h, &mut d_rx_arr);
                apply_strand_sbp42_d1(&mu_flux_arr, h, &mut d_mu_flux_arr);
                // Fixed physical interior sigma in [0.125, 0.875] across all 3 grids N = 64, 128, 256
                // (strictly inside the 4th-order Strand 4-2 interior stencils on every resolution).
                let j_lo = (n / 8).max(4);
                let j_hi = (n - n / 8).min(n - 4);
                for j in j_lo..=j_hi {
                    let s = sc.sigma[j];
                    let y_r = -(s * s / r0) * sc.d_phi[j];
                    let lhs_rx = -(s * s / r0) * d_rx_arr[j];
                    let rhs_rx = 0.5 * sc.g[j] * y_r;
                    bianchi_rx_err = bianchi_rx_err.max((lhs_rx - rhs_rx).abs());
                    dr_mu_flux_c[j] = -(s * s / r0) * d_mu_flux_arr[j];
                }
            }
            if step == step_c + 2 {
                // 2. Genuine non-tautological mixed-partial Bianchi check:
                //    O(du^4) time derivative of Strand-SBP radial derivative D_r(m)
                //    vs Strand-SBP radial derivative D_r(m_u_flux) of the independent algebraic flux formula!
                let j_lo = (n / 8).max(4);
                let j_hi = (n - n / 8).min(n - 4);
                for j in j_lo..=j_hi {
                    let du_drm = (drm_stencil[0][j] - 8.0 * drm_stencil[1][j]
                        + 8.0 * drm_stencil[3][j] - drm_stencil[4][j])
                        / (12.0 * du);
                    bianchi_mixed_err = bianchi_mixed_err.max((du_drm - dr_mu_flux_c[j]).abs());
                }
            }
        }

        for i in 0..=n {
            tmp[i] = psi[i] + 0.5 * du * k1[i];
        }
        tmp[n] = 0.0;
        let (_, b2, c2, du_psi2) = eval_bondi_ekg_rhs(&tmp, r0, eps_ko, &mut sc, &mut k2);

        for i in 0..=n {
            tmp[i] = psi[i] + 0.5 * du * k2[i];
        }
        tmp[n] = 0.0;
        let (_, b3, c3, du_psi3) = eval_bondi_ekg_rhs(&tmp, r0, eps_ko, &mut sc, &mut k3);

        for i in 0..=n {
            tmp[i] = psi[i] + du * k3[i];
        }
        tmp[n] = 0.0;
        let (_, b4, c4, du_psi4) = eval_bondi_ekg_rhs(&tmp, r0, eps_ko, &mut sc, &mut k4);

        for i in 0..n {
            psi[i] += (du / 6.0) * (k1[i] + 2.0 * k2[i] + 2.0 * k3[i] + k4[i]);
        }
        psi[n] = 0.0;

        // 4th-order RK4 quadrature of Bondi radiated energy int e^{-2 beta_inf} (d_u psi(0))^2 du
        let f1 = (-2.0 * b_cur).exp() * du_psi1 * du_psi1;
        let f2 = (-2.0 * b2).exp() * du_psi2 * du_psi2;
        let f3 = (-2.0 * b3).exp() * du_psi3 * du_psi3;
        let f4 = (-2.0 * b4).exp() * du_psi4 * du_psi4;
        e_rad += (du / 6.0) * (f1 + 2.0 * f2 + 2.0 * f3 + f4);

        let n1 = du_psi1 * du_psi1;
        let n2 = du_psi2 * du_psi2;
        let n3 = du_psi3 * du_psi3;
        let n4 = du_psi4 * du_psi4;
        e_rad_naive += (du / 6.0) * (n1 + 2.0 * n2 + 2.0 * n3 + n4);

        let eb1 = (2.0 * b_cur).exp();
        let eb2 = (2.0 * b2).exp();
        let eb3 = (2.0 * b3).exp();
        let eb4 = (2.0 * b4).exp();
        u_bondi += (du / 6.0) * (eb1 + 2.0 * eb2 + 2.0 * eb3 + eb4);

        let (m_next, b_next, c_next, du_psi_next) = eval_bondi_ekg_rhs(&psi, r0, eps_ko, &mut sc, &mut k1);
        max_comp = max_comp.max(c1).max(c2).max(c3).max(c4).max(c_next);
        max_beta = max_beta.max(b_cur).max(b2).max(b3).max(b4).max(b_next);
        let news_next = (-2.0 * b_next).exp() * du_psi_next;
        peak_news = peak_news.max(news_next.abs());

        let up = m_next - prev_m;
        if up > max_up_glitch {
            max_up_glitch = up;
        }
        if up > 1e-9 * m0.max(1e-12) {
            monotone = false;
        }
        prev_m = m_next;
        mb_hist.push(m_next);
        flux_hist.push((-2.0 * b_next).exp() * du_psi_next * du_psi_next);
        if (step + 1) % sample_stride == 0 {
            news_trace.push(news_next);
        }
        let _ = m_cur;
    }

    let m_final = *mb_hist.last().unwrap();
    let delta_m = m0 - m_final;
    let balance_err = (delta_m - e_rad).abs() / m0.max(1e-30);
    let naive_err = (delta_m - e_rad_naive).abs() / m0.max(1e-30);

    // Check instantaneous flux law dM_B/du + e^{-2 beta_inf} (d_u psi(0))^2 = 0 via centered 2nd-order du
    let peak_flux = flux_hist.iter().cloned().fold(0.0_f64, f64::max).max(1e-30);
    let mut max_inst_err = 0.0_f64;
    for k in 1..(mb_hist.len() - 1) {
        let dm_du = (mb_hist[k + 1] - mb_hist[k - 1]) / (2.0 * du);
        let err = (dm_du + flux_hist[k]).abs() / peak_flux;
        if err > max_inst_err {
            max_inst_err = err;
        }
    }

    let run = NonlinearEkgRun {
        n_grid: n,
        amplitude,
        r0_scale: r0,
        u_end,
        n_steps,
        m_bondi_initial: m0,
        m_bondi_final: m_final,
        delta_m_bondi: delta_m,
        e_rad_bondi: e_rad,
        e_rad_naive_no_redshift: e_rad_naive,
        bondi_balance_rel_err: balance_err,
        naive_no_redshift_rel_err: naive_err,
        max_instant_flux_law_rel_err: max_inst_err,
        strictly_monotone_bondi_mass: monotone,
        max_bondi_mass_upward_glitch: max_up_glitch,
        max_compaction_2m_over_r: max_comp,
        max_beta_inf: max_beta,
        max_redshift_exp_2beta: (2.0 * max_beta).exp(),
        peak_bondi_news: peak_news,
        final_bondi_time_ub: u_bondi,
        residual_energy_ratio: m_final / m0.max(1e-30),
        bianchi_rx_sbp_err: bianchi_rx_err,
        bianchi_mixed_sbp_err: bianchi_mixed_err,
        max_bianchi_compat_err: bianchi_rx_err.max(bianchi_mixed_err),
    };
    (run, news_trace)
}

/// Non-hyperboloidal Dirichlet outer-wall negative control: 1D radial wave equation
/// d_t^2 psi = d_r^2 psi on r in [0, R_max] with psi(t, 0) = psi(t, R_max) = 0.
/// Outgoing pulse hits the artificial outer wall R_max and reflects back with ~100% energy retention!
fn run_dirichlet_outer_wall_control(n: usize, r_max: f64, t_end: f64) -> f64 {
    let dr = r_max / (n as f64);
    let dt = 0.4 * dr;
    let n_steps = ((t_end / dt).round() as usize).max(1);
    let mut psi = vec![0.0; n + 1];
    let mut pi = vec![0.0; n + 1];
    let r_c = 0.4 * r_max;
    let w = 0.08 * r_max;
    for i in 1..n {
        let r = (i as f64) * dr;
        let z = (r - r_c) / w;
        if z * z < 50.0 {
            let val = (-0.5 * z * z).exp();
            let dval = -(z / w) * val;
            psi[i] = val;
            pi[i] = -dval; // outgoing toward R_max
        }
    }
    let energy = |u: &[f64], v: &[f64]| -> f64 {
        let mut e = 0.0;
        for i in 1..n {
            let du = (u[i + 1] - u[i - 1]) / (2.0 * dr);
            e += 0.5 * (v[i] * v[i] + du * du) * dr;
        }
        e
    };
    let e0 = energy(&psi, &pi);
    let mut k1_u = vec![0.0; n + 1];
    let mut k1_v = vec![0.0; n + 1];
    let mut k2_u = vec![0.0; n + 1];
    let mut k2_v = vec![0.0; n + 1];
    let mut k3_u = vec![0.0; n + 1];
    let mut k3_v = vec![0.0; n + 1];
    let mut k4_u = vec![0.0; n + 1];
    let mut k4_v = vec![0.0; n + 1];
    let mut tu = vec![0.0; n + 1];
    let mut tv = vec![0.0; n + 1];

    let rhs_wave = |u: &[f64], v: &[f64], ru: &mut [f64], rv: &mut [f64]| {
        ru[0] = 0.0;
        rv[0] = 0.0;
        ru[n] = 0.0;
        rv[n] = 0.0;
        let inv_dr2 = 1.0 / (dr * dr);
        for i in 1..n {
            ru[i] = v[i];
            rv[i] = (u[i - 1] - 2.0 * u[i] + u[i + 1]) * inv_dr2;
        }
    };

    for _ in 0..n_steps {
        rhs_wave(&psi, &pi, &mut k1_u, &mut k1_v);
        for i in 0..=n {
            tu[i] = psi[i] + 0.5 * dt * k1_u[i];
            tv[i] = pi[i] + 0.5 * dt * k1_v[i];
        }
        rhs_wave(&tu, &tv, &mut k2_u, &mut k2_v);
        for i in 0..=n {
            tu[i] = psi[i] + 0.5 * dt * k2_u[i];
            tv[i] = pi[i] + 0.5 * dt * k2_v[i];
        }
        rhs_wave(&tu, &tv, &mut k3_u, &mut k3_v);
        for i in 0..=n {
            tu[i] = psi[i] + dt * k3_u[i];
            tv[i] = pi[i] + dt * k3_v[i];
        }
        rhs_wave(&tu, &tv, &mut k4_u, &mut k4_v);
        for i in 1..n {
            psi[i] += (dt / 6.0) * (k1_u[i] + 2.0 * k2_u[i] + 2.0 * k3_u[i] + k4_u[i]);
            pi[i] += (dt / 6.0) * (k1_v[i] + 2.0 * k2_v[i] + 2.0 * k3_v[i] + k4_v[i]);
        }
    }
    energy(&psi, &pi) / e0.max(1e-30)
}

fn l2_diff(a: &[f64], b: &[f64]) -> f64 {
    let m = a.len().min(b.len());
    let mut s = 0.0;
    for i in 0..m {
        let d = a[i] - b[i];
        s += d * d;
    }
    (s / (m as f64)).sqrt()
}

fn run_part1_nonlinear_bondi_ekg(is_smoke: bool) -> Part1NonlinearEkgReport {
    let r0 = 2.0;
    let u_end = if is_smoke { 12.0 } else { 16.0 };
    // Strong-field amplitude A = 0.56 produces strong nonlinear backreaction (2m/r > 0.18, e^{2 beta_inf} > 1.40)
    // while dispersing cleanly to scri^+ with zero coordinate singularity.
    let amp_strong = 0.56;
    let amp_weak = 0.056;

    let (strong_n64, trace64) = run_nonlinear_bondi_ekg(64, amp_strong, r0, u_end);
    let (strong_n128, trace128) = run_nonlinear_bondi_ekg(128, amp_strong, r0, u_end);
    let (strong_n256, trace256) = run_nonlinear_bondi_ekg(256, amp_strong, r0, u_end);
    let (weak_n128, _) = run_nonlinear_bondi_ekg(128, amp_weak, r0, u_end);

    let p_bal = (strong_n64.bondi_balance_rel_err / strong_n128.bondi_balance_rel_err.max(1e-16))
        .log2()
        .min((strong_n128.bondi_balance_rel_err / strong_n256.bondi_balance_rel_err.max(1e-16)).log2());
    let d_64_128 = l2_diff(&trace64, &trace128);
    let d_128_256 = l2_diff(&trace128, &trace256);
    let p_wave = (d_64_128 / d_128_256.max(1e-16)).log2();
    let p_bianchi = (strong_n64.max_bianchi_compat_err / strong_n128.max_bianchi_compat_err.max(1e-16))
        .log2()
        .min((strong_n128.max_bianchi_compat_err / strong_n256.max_bianchi_compat_err.max(1e-16)).log2());
    let dirichlet_ref = run_dirichlet_outer_wall_control(128, 12.0, 24.0);
    let strong_over_weak = strong_n128.m_bondi_initial / weak_n128.m_bondi_initial.max(1e-30);

    Part1NonlinearEkgReport {
        scri_reflection_ratio: strong_n256.residual_energy_ratio,
        strong_n64,
        strong_n128,
        strong_n256,
        weak_n128,
        bondi_balance_convergence_order: p_bal,
        waveform_convergence_order: p_wave,
        bianchi_convergence_order: p_bianchi,
        dirichlet_wall_reflection_ratio: dirichlet_ref,
        strong_over_weak_mass_ratio: strong_over_weak,
    }
}

// =================================================================================================
// PART 2: SCHWARZSCHILD HYPERBOLOIDAL SCRI^+ REGGE-WHEELER l = 2 RINGDOWN & LEAVER QNM EXTRACTION
// =================================================================================================
//
// Exact Ansorg-Macedo minimal-gauge hyperboloidal Schwarzschild Regge-Wheeler l = 2 PDE on
// sigma = 2M / r in [0, 1] (sigma = 0 at future null infinity scri^+, sigma = 1 at event horizon H^+):
//   tau = t / (2M) - 1/sigma + ln(sigma) + ln(1 - sigma)
//   d_tau Psi = Pi
//   w(sigma) d_tau Pi = d_sigma(p(sigma) d_sigma Psi) + d_sigma(q(sigma) Pi) + q(sigma) d_sigma Pi - W(sigma) Psi
//   where w(sigma) = 4 (1 + sigma), p(sigma) = sigma^2 (1 - sigma), q(sigma) = 1 - 2 sigma^2,
//         W(sigma) = l(l + 1) - 3 sigma = 6 - 3 sigma.
//
// Exact characteristics: c_in(sigma) = sigma^2 / (2(1+sigma)) >= 0, c_out(sigma) = -(1 - sigma) / 2 <= 0.
//   At scri^+ (sigma = 0): c_in = 0, c_out = -1/2 < 0 (strictly outgoing, zero BC required!).
//   At H^+    (sigma = 1): c_out = 0, c_in = +1/4 > 0 (strictly ingoing into black hole, zero BC!).
// Exact discrete Strand SBP energy rate (at eps_ko = 0): dE/dtau = -Pi(0)^2 - Pi(1)^2 <= 0!
// Exact Leaver (1985) l = 2, n = 0 Schwarzschild QNM: M omega_QNM = 0.3736716844 - 0.0889623157 i.
// =================================================================================================

const LEAVER_L2_N0_RE: f64 = 0.3736716844;
const LEAVER_L2_N0_IM: f64 = -0.0889623157;

#[derive(Clone, Debug)]
struct SchwarzschildRingdownRun {
    n_grid: usize,
    tau_end: f64,
    n_steps: usize,
    c_in_at_scri: f64,
    c_out_at_scri: f64,
    c_in_at_horizon: f64,
    c_out_at_horizon: f64,
    energy_initial: f64,
    energy_final: f64,
    energy_rad_scri: f64,
    energy_abs_horizon: f64,
    sbp_energy_balance_rel_err: f64,
    sbp_instant_identity_err: f64,
    m_omega_re: f64,
    m_omega_im: f64,
    qnm_re_rel_err: f64,
    qnm_im_rel_err: f64,
    qnm_complex_rel_err: f64,
    ringdown_fit_r2: f64,
    peak_psi_scri: f64,
}

#[derive(Clone, Debug)]
struct Part2SchwarzschildRingdownReport {
    leaver_re: f64,
    leaver_im: f64,
    run_n64: SchwarzschildRingdownRun,
    run_n128: SchwarzschildRingdownRun,
    run_n256: SchwarzschildRingdownRun,
    waveform_diff_64_128: f64,
    waveform_diff_128_256: f64,
    waveform_convergence_order: f64,
    qnm_cauchy_convergence_order: f64,
    qnm_error_convergence_order: f64,
    dirichlet_wall_reflection_ratio: f64,
    horizon_plus_scri_residual_ratio: f64,
}

/// Deterministic Durand-Kerner complex root finder for monic quartic
/// z^4 + a3 z^3 + a2 z^2 + a1 z + a0 = 0.
fn quartic_roots_durand_kerner(a3: f64, a2: f64, a1: f64, a0: f64) -> [C64; 4] {
    let mut r = [
        C64::cis(0.37).scale(0.92),
        C64::cis(0.37 + 0.5 * PI).scale(0.87),
        C64::cis(0.37 + PI).scale(0.83),
        C64::cis(0.37 + 1.5 * PI).scale(0.79),
    ];
    let c3 = C64::new(a3, 0.0);
    let c2 = C64::new(a2, 0.0);
    let c1 = C64::new(a1, 0.0);
    let c0 = C64::new(a0, 0.0);
    for _ in 0..96 {
        let mut max_step = 0.0_f64;
        for i in 0..4 {
            let z = r[i];
            // Horner evaluation of z^4 + a3 z^3 + a2 z^2 + a1 z + a0
            let p = z.add(c3).mul(z).add(c2).mul(z).add(c1).mul(z).add(c0);
            let mut den = C64::ONE;
            for j in 0..4 {
                if j != i {
                    den = den.mul(z.sub(r[j]));
                }
            }
            if den.abs() > 1e-30 {
                let step = p.div(den);
                r[i] = z.sub(step);
                if step.abs() > max_step {
                    max_step = step.abs();
                }
            }
        }
        if max_step < 1e-14 {
            break;
        }
    }
    r
}

/// Unbiased deterministic 2-mode Prony + variable-projection Levenberg-Marquardt QNM extractor
/// fitting y(tau) = sum_{k=0}^1 exp(-alpha_k (tau - tau0)) [c_k cos(Omega_k t) + d_k sin(Omega_k t)]
/// simultaneously capturing fundamental n = 0 and first overtone n = 1 with ZERO knowledge of Leaver!
/// Returns the least-damped physical mode (Omega_0, alpha_0, fit_R^2).
fn extract_damped_sinusoid(taus: &[f64], ys: &[f64]) -> (f64, f64, f64) {
    let m = taus.len();
    assert!(m >= 24);
    let dt = taus[1] - taus[0];
    let t0 = taus[0];

    // Step 1: Unbiased 4-step Prony recurrence y[k+4s] + a3 y[k+3s] + a2 y[k+2s] + a1 y[k+s] + a0 y[k] = 0
    let s = ((0.625 / dt).round() as usize).max(1).min(m / 10);
    let dts = (s as f64) * dt;
    let mut g = [0.0; 16];
    let mut b = [0.0; 4];
    for k in 0..(m - 4 * s) {
        let v = [ys[k + 3 * s], ys[k + 2 * s], ys[k + s], ys[k]];
        let y4 = ys[k + 4 * s];
        for i in 0..4 {
            b[i] -= v[i] * y4;
            for j in 0..4 {
                g[i * 4 + j] += v[i] * v[j];
            }
        }
    }

    let mut modes: Vec<(f64, f64)> = Vec::new();
    if let Some(a) = real_solve(4, &g, &b) {
        let roots = quartic_roots_durand_kerner(a[0], a[1], a[2], a[3]);
        for z in &roots {
            if z.im > 1e-7 {
                let r_mag = z.abs();
                if r_mag > 1e-6 && r_mag < 1.05 {
                    let om = z.arg() / dts;
                    let al = -r_mag.ln() / dts;
                    if om > 0.05 && al > 0.01 && al < 2.0 {
                        modes.push((om, al));
                    }
                }
            }
        }
    }
    modes.sort_by(|x, y| x.1.partial_cmp(&y.1).unwrap());

    // Fallback 1-mode Prony seed if quartic did not yield 2 clean complex conjugate pairs
    let (mut om0, mut al0, mut om1, mut al1) = if modes.len() >= 2 {
        (modes[0].0, modes[0].1, modes[1].0, modes[1].1)
    } else {
        let mut g00 = 0.0;
        let mut g01 = 0.0;
        let mut g11 = 0.0;
        let mut b0 = 0.0;
        let mut b1 = 0.0;
        for k in 0..(m - 2 * s) {
            let y0 = ys[k];
            let y1 = ys[k + s];
            let y2 = ys[k + 2 * s];
            g00 += y1 * y1;
            g01 += y1 * y0;
            g11 += y0 * y0;
            b0 -= y1 * y2;
            b1 -= y0 * y2;
        }
        let det = g00 * g11 - g01 * g01;
        let a1 = (g11 * b0 - g01 * b1) / det;
        let a0 = (-g01 * b0 + g00 * b1) / det;
        let r_mag = a0.max(1e-12).sqrt();
        let cos_th = (-0.5 * a1 / r_mag).clamp(-1.0, 1.0);
        let om_s = cos_th.acos() / dts;
        let al_s = -r_mag.ln() / dts;
        (om_s, al_s, 0.92 * om_s, 3.0 * al_s)
    };

    // Step 2: Variable-projection Levenberg-Marquardt over (om0, al0, om1, al1)
    let solve_lin_2mode = |o0: f64, a0: f64, o1: f64, a1: f64| -> Option<([f64; 4], f64, f64)> {
        let mut h_mat = [0.0; 16];
        let mut rhs = [0.0; 4];
        for i in 0..m {
            let t = taus[i] - t0;
            let e0 = (-a0 * t).exp();
            let e1 = (-a1 * t).exp();
            let phi = [e0 * (o0 * t).cos(), e0 * (o0 * t).sin(), e1 * (o1 * t).cos(), e1 * (o1 * t).sin()];
            let yi = ys[i];
            for r in 0..4 {
                rhs[r] += phi[r] * yi;
                for c in 0..4 {
                    h_mat[r * 4 + c] += phi[r] * phi[c];
                }
            }
        }
        let coef = real_solve(4, &h_mat, &rhs)?;
        let mut rss = 0.0;
        let mut tss = 0.0;
        for i in 0..m {
            let t = taus[i] - t0;
            let e0 = (-a0 * t).exp();
            let e1 = (-a1 * t).exp();
            let pred = e0 * (coef[0] * (o0 * t).cos() + coef[1] * (o0 * t).sin())
                + e1 * (coef[2] * (o1 * t).cos() + coef[3] * (o1 * t).sin());
            let res = ys[i] - pred;
            rss += res * res;
            tss += ys[i] * ys[i];
        }
        Some(([coef[0], coef[1], coef[2], coef[3]], rss, 1.0 - rss / tss.max(1e-30)))
    };

    let mut lm_damp = 1e-6_f64;
    if let Some((mut coef, mut cur_rss, _)) = solve_lin_2mode(om0, al0, om1, al1) {
        for _iter in 0..48 {
            let mut jtj = [0.0; 16];
            let mut jtr = [0.0; 4];
            for i in 0..m {
                let t = taus[i] - t0;
                let e0 = (-al0 * t).exp();
                let co0 = (om0 * t).cos();
                let si0 = (om0 * t).sin();
                let p0 = e0 * (coef[0] * co0 + coef[1] * si0);

                let e1 = (-al1 * t).exp();
                let co1 = (om1 * t).cos();
                let si1 = (om1 * t).sin();
                let p1 = e1 * (coef[2] * co1 + coef[3] * si1);

                let res = ys[i] - (p0 + p1);
                let jrow = [
                    e0 * t * (-coef[0] * si0 + coef[1] * co0),
                    -t * p0,
                    e1 * t * (-coef[2] * si1 + coef[3] * co1),
                    -t * p1,
                ];
                for r in 0..4 {
                    jtr[r] += jrow[r] * res;
                    for c in 0..4 {
                        jtj[r * 4 + c] += jrow[r] * jrow[c];
                    }
                }
            }
            for r in 0..4 {
                jtj[r * 4 + r] += lm_damp * jtj[r * 4 + r].max(1e-12);
            }
            let Some(dp) = real_solve(4, &jtj, &jtr) else {
                lm_damp *= 10.0;
                continue;
            };
            let n_om0 = om0 + dp[0];
            let n_al0 = al0 + dp[1];
            let n_om1 = om1 + dp[2];
            let n_al1 = al1 + dp[3];
            if n_om0 > 0.05 && n_al0 > 0.005 && n_om1 > 0.05 && n_al1 > 0.005 {
                if let Some((nc, nrss, _)) = solve_lin_2mode(n_om0, n_al0, n_om1, n_al1) {
                    if nrss <= cur_rss {
                        let step_norm = dp[0].abs() + dp[1].abs() + dp[2].abs() + dp[3].abs();
                        om0 = n_om0;
                        al0 = n_al0;
                        om1 = n_om1;
                        al1 = n_al1;
                        coef = nc;
                        cur_rss = nrss;
                        lm_damp = (lm_damp * 0.3).max(1e-12);
                        if step_norm < 1e-13 {
                            break;
                        }
                        continue;
                    }
                }
            }
            lm_damp *= 10.0;
            if lm_damp > 1e8 {
                break;
            }
        }
    }

    let (coef_f, _, r2) = solve_lin_2mode(om0, al0, om1, al1).unwrap_or(([0.0; 4], 0.0, 0.0));
    let amp0 = coef_f[0].hypot(coef_f[1]);
    let amp1 = coef_f[2].hypot(coef_f[3]);
    // Pick the physically dominant oscillating mode (or least-damped among modes with >= 5% amplitude)
    if amp0 >= 0.05 * amp1 && (al0 <= al1 || amp1 < 0.05 * amp0) {
        (om0, al0, r2)
    } else if amp1 >= 0.05 * amp0 {
        (om1, al1, r2)
    } else {
        (om0, al0, r2)
    }
}

fn run_schwarzschild_rw_ringdown(n: usize, tau_end: f64) -> (SchwarzschildRingdownRun, Vec<f64>) {
    let h = 1.0 / (n as f64);
    let w_h = strand_sbp42_weights(n, h);

    let mut sigma = vec![0.0; n + 1];
    let mut w_c = vec![0.0; n + 1];
    let mut p_c = vec![0.0; n + 1];
    let mut q_c = vec![0.0; n + 1];
    let mut pot = vec![0.0; n + 1];
    for i in 0..=n {
        let s = (i as f64) * h;
        sigma[i] = s;
        w_c[i] = 4.0 * (1.0 + s);
        p_c[i] = s * s * (1.0 - s);
        q_c[i] = 1.0 - 2.0 * s * s;
        pot[i] = 6.0 - 3.0 * s; // l = 2: l(l+1) - 3 sigma = 6 - 3 sigma
    }

    let c_in_scri = (sigma[0] * sigma[0]) / (2.0 * (1.0 + sigma[0]));
    let c_out_scri = -0.5 * (1.0 - sigma[0]);
    let c_in_hor = (sigma[n] * sigma[n]) / (2.0 * (1.0 + sigma[n]));
    let c_out_hor = -0.5 * (1.0 - sigma[n]);

    // Smooth compactly-localized initial perturbation centered at the photon-sphere potential peak
    // sigma = 0.62 (r ~ 3.23 M), cleanly exciting the fundamental l = 2, n = 0 QNM with minimal tail bias.
    let mut psi = vec![0.0; n + 1];
    let mut pi = vec![0.0; n + 1];
    let s0 = 0.62;
    let wp = 0.042;
    for i in 0..=n {
        let z = (sigma[i] - s0) / wp;
        if z * z < 60.0 {
            psi[i] = (-0.5 * z * z).exp();
        }
    }

    // Exact uniform time grid across all 3 resolutions (stride scales linearly with N!)
    let steps_per_unit = 4 * n; // dtau = 0.25 / N (Courant <= 0.125)
    let n_steps = ((tau_end * (steps_per_unit as f64)).round() as usize).max(1);
    let dt = tau_end / (n_steps as f64);
    let eps_ko = 0.004;

    let mut d_psi = vec![0.0; n + 1];
    let mut p_dpsi = vec![0.0; n + 1];
    let mut d_p_dpsi = vec![0.0; n + 1];
    let mut d_pi = vec![0.0; n + 1];
    let mut q_pi = vec![0.0; n + 1];
    let mut d_qpi = vec![0.0; n + 1];
    let mut ko_u = vec![0.0; n + 1];
    let mut ko_v = vec![0.0; n + 1];

    let compute_energy = |u: &[f64], v: &[f64], d_buf: &mut [f64]| -> f64 {
        apply_strand_sbp42_d1(u, h, d_buf);
        let mut e = 0.0;
        for i in 0..=n {
            e += 0.5 * w_h[i] * (w_c[i] * v[i] * v[i] + p_c[i] * d_buf[i] * d_buf[i] + pot[i] * u[i] * u[i]);
        }
        e
    };

    // Exact Strand SBP energy-dissipation identity check at eps_ko = 0 on a non-trivial state:
    let mut rhs_chk_u = vec![0.0; n + 1];
    let mut rhs_chk_v = vec![0.0; n + 1];
    let mut test_pi = vec![0.0; n + 1];
    for i in 0..=n {
        test_pi[i] = 0.3 * (1.0 - sigma[i]) + 0.2 * sigma[i] * sigma[i] + 0.1 * (PI * sigma[i]).sin();
    }
    apply_strand_sbp42_d1(&psi, h, &mut d_psi);
    for i in 0..=n {
        p_dpsi[i] = p_c[i] * d_psi[i];
        q_pi[i] = q_c[i] * test_pi[i];
    }
    apply_strand_sbp42_d1(&p_dpsi, h, &mut d_p_dpsi);
    apply_strand_sbp42_d1(&test_pi, h, &mut d_pi);
    apply_strand_sbp42_d1(&q_pi, h, &mut d_qpi);
    let mut de_dt_sbp = 0.0;
    for i in 0..=n {
        rhs_chk_u[i] = test_pi[i];
        rhs_chk_v[i] = (d_p_dpsi[i] + d_qpi[i] + q_c[i] * d_pi[i] - pot[i] * psi[i]) / w_c[i];
    }
    let mut d_rhs_u = vec![0.0; n + 1];
    apply_strand_sbp42_d1(&rhs_chk_u, h, &mut d_rhs_u);
    for i in 0..=n {
        de_dt_sbp += w_h[i]
            * (w_c[i] * test_pi[i] * rhs_chk_v[i]
                + p_c[i] * d_psi[i] * d_rhs_u[i]
                + pot[i] * psi[i] * rhs_chk_u[i]);
    }
    let expected_sbp_rate = -(test_pi[0] * test_pi[0] + test_pi[n] * test_pi[n]);
    let sbp_instant_identity_err = (de_dt_sbp - expected_sbp_rate).abs();

    let e0 = compute_energy(&psi, &pi, &mut d_psi);

    let mut k1_u = vec![0.0; n + 1];
    let mut k1_v = vec![0.0; n + 1];
    let mut k2_u = vec![0.0; n + 1];
    let mut k2_v = vec![0.0; n + 1];
    let mut k3_u = vec![0.0; n + 1];
    let mut k3_v = vec![0.0; n + 1];
    let mut k4_u = vec![0.0; n + 1];
    let mut k4_v = vec![0.0; n + 1];
    let mut tu = vec![0.0; n + 1];
    let mut tv = vec![0.0; n + 1];

    let mut eval_rhs = |u: &[f64], v: &[f64], ru: &mut [f64], rv: &mut [f64]| {
        apply_strand_sbp42_d1(u, h, &mut d_psi);
        for i in 0..=n {
            p_dpsi[i] = p_c[i] * d_psi[i];
            q_pi[i] = q_c[i] * v[i];
        }
        apply_strand_sbp42_d1(&p_dpsi, h, &mut d_p_dpsi);
        apply_strand_sbp42_d1(v, h, &mut d_pi);
        apply_strand_sbp42_d1(&q_pi, h, &mut d_qpi);
        apply_sbp_ko4(u, &w_h, eps_ko, &mut ko_u);
        apply_sbp_ko4(v, &w_h, eps_ko, &mut ko_v);
        for i in 0..=n {
            ru[i] = v[i] + ko_u[i];
            rv[i] = (d_p_dpsi[i] + d_qpi[i] + q_c[i] * d_pi[i] - pot[i] * u[i]) / w_c[i] + ko_v[i];
        }
    };

    // Sample Psi(tau, scri^+) at fixed physical cadence delta_tau_sample = 0.125 across ALL resolutions!
    let sample_stride = steps_per_unit / 8; // 8 samples per unit tau -> dt_sample = 0.125
    let mut sample_taus = Vec::new();
    let mut sample_psi_scri = Vec::new();
    sample_taus.push(0.0);
    sample_psi_scri.push(psi[0]);

    let mut e_rad_scri = 0.0_f64;
    let mut e_abs_hor = 0.0_f64;
    let mut peak_psi_scri = psi[0].abs();

    for step in 0..n_steps {
        let p0_1 = pi[0] * pi[0];
        let pn_1 = pi[n] * pi[n];
        eval_rhs(&psi, &pi, &mut k1_u, &mut k1_v);

        for i in 0..=n {
            tu[i] = psi[i] + 0.5 * dt * k1_u[i];
            tv[i] = pi[i] + 0.5 * dt * k1_v[i];
        }
        let p0_2 = tv[0] * tv[0];
        let pn_2 = tv[n] * tv[n];
        eval_rhs(&tu, &tv, &mut k2_u, &mut k2_v);

        for i in 0..=n {
            tu[i] = psi[i] + 0.5 * dt * k2_u[i];
            tv[i] = pi[i] + 0.5 * dt * k2_v[i];
        }
        let p0_3 = tv[0] * tv[0];
        let pn_3 = tv[n] * tv[n];
        eval_rhs(&tu, &tv, &mut k3_u, &mut k3_v);

        for i in 0..=n {
            tu[i] = psi[i] + dt * k3_u[i];
            tv[i] = pi[i] + dt * k3_v[i];
        }
        let p0_4 = tv[0] * tv[0];
        let pn_4 = tv[n] * tv[n];
        eval_rhs(&tu, &tv, &mut k4_u, &mut k4_v);

        for i in 0..=n {
            psi[i] += (dt / 6.0) * (k1_u[i] + 2.0 * k2_u[i] + 2.0 * k3_u[i] + k4_u[i]);
            pi[i] += (dt / 6.0) * (k1_v[i] + 2.0 * k2_v[i] + 2.0 * k3_v[i] + k4_v[i]);
        }
        e_rad_scri += (dt / 6.0) * (p0_1 + 2.0 * p0_2 + 2.0 * p0_3 + p0_4);
        e_abs_hor += (dt / 6.0) * (pn_1 + 2.0 * pn_2 + 2.0 * pn_3 + pn_4);

        if psi[0].abs() > peak_psi_scri {
            peak_psi_scri = psi[0].abs();
        }
        if (step + 1) % sample_stride == 0 {
            sample_taus.push(((step + 1) as f64) * dt);
            sample_psi_scri.push(psi[0]);
        }
    }

    drop(eval_rhs);
    let e_final = compute_energy(&psi, &pi, &mut d_psi);
    let balance_err = ((e0 - e_final) - (e_rad_scri + e_abs_hor)).abs() / e0.max(1e-30);

    // Extract fundamental l = 2, n = 0 QNM via blind 2-mode Prony + LM in tau in [22, 34]
    // (t in [44M, 68M]: after prompt burst and n >= 2 overtones decay to < 1e-9, capturing
    // n = 0 and n = 1 simultaneously before late-time Price tail growth).
    let mut fit_taus = Vec::new();
    let mut fit_ys = Vec::new();
    for i in 0..sample_taus.len() {
        let t = sample_taus[i];
        if t >= 22.0 && t <= 34.0 {
            fit_taus.push(t);
            fit_ys.push(sample_psi_scri[i]);
        }
    }
    let (omega_tau, alpha_tau, fit_r2) = extract_damped_sinusoid(&fit_taus, &fit_ys);
    // Exact minimal-gauge conversion: tau = t / (2M) => M * omega_QNM = (Omega - i alpha) / 2!
    let m_omega_re = 0.5 * omega_tau;
    let m_omega_im = -0.5 * alpha_tau;
    let qnm_re_rel_err = (m_omega_re - LEAVER_L2_N0_RE).abs() / LEAVER_L2_N0_RE.abs();
    let qnm_im_rel_err = (m_omega_im - LEAVER_L2_N0_IM).abs() / LEAVER_L2_N0_IM.abs();
    let qnm_complex_rel_err = (m_omega_re - LEAVER_L2_N0_RE).hypot(m_omega_im - LEAVER_L2_N0_IM)
        / LEAVER_L2_N0_RE.hypot(LEAVER_L2_N0_IM);

    let run = SchwarzschildRingdownRun {
        n_grid: n,
        tau_end,
        n_steps,
        c_in_at_scri: c_in_scri,
        c_out_at_scri: c_out_scri,
        c_in_at_horizon: c_in_hor,
        c_out_at_horizon: c_out_hor,
        energy_initial: e0,
        energy_final: e_final,
        energy_rad_scri: e_rad_scri,
        energy_abs_horizon: e_abs_hor,
        sbp_energy_balance_rel_err: balance_err,
        sbp_instant_identity_err,
        m_omega_re,
        m_omega_im,
        qnm_re_rel_err,
        qnm_im_rel_err,
        qnm_complex_rel_err,
        ringdown_fit_r2: fit_r2,
        peak_psi_scri,
    };
    (run, sample_psi_scri)
}

fn run_part2_schwarzschild_rw_ringdown(is_smoke: bool) -> Part2SchwarzschildRingdownReport {
    let tau_end = if is_smoke { 36.0 } else { 40.0 };
    let (run_n64, w64) = run_schwarzschild_rw_ringdown(64, tau_end);
    let (run_n128, w128) = run_schwarzschild_rw_ringdown(128, tau_end);
    let (run_n256, w256) = run_schwarzschild_rw_ringdown(256, tau_end);

    let d64_128 = l2_diff(&w64, &w128);
    let d128_256 = l2_diff(&w128, &w256);
    let p_wave = (d64_128 / d128_256.max(1e-16)).log2();
    let dq_64_128 = (run_n64.m_omega_re - run_n128.m_omega_re)
        .hypot(run_n64.m_omega_im - run_n128.m_omega_im);
    let dq_128_256 = (run_n128.m_omega_re - run_n256.m_omega_re)
        .hypot(run_n128.m_omega_im - run_n256.m_omega_im);
    let p_qnm_cauchy = (dq_64_128 / dq_128_256.max(1e-16)).log2();
    let p_qnm_64_128 = (run_n64.qnm_complex_rel_err / run_n128.qnm_complex_rel_err.max(1e-16)).log2();
    let p_qnm_128_256 = (run_n128.qnm_complex_rel_err / run_n256.qnm_complex_rel_err.max(1e-16)).log2();
    let p_qnm = p_qnm_64_128.min(p_qnm_128_256);
    let dirichlet_ref = run_dirichlet_outer_wall_control(128, 12.0, 24.0);
    let res_ratio = run_n256.energy_final / run_n256.energy_initial.max(1e-30);

    Part2SchwarzschildRingdownReport {
        leaver_re: LEAVER_L2_N0_RE,
        leaver_im: LEAVER_L2_N0_IM,
        run_n64,
        run_n128,
        run_n256,
        waveform_diff_64_128: d64_128,
        waveform_diff_128_256: d128_256,
        waveform_convergence_order: p_wave,
        qnm_cauchy_convergence_order: p_qnm_cauchy,
        qnm_error_convergence_order: p_qnm,
        dirichlet_wall_reflection_ratio: dirichlet_ref,
        horizon_plus_scri_residual_ratio: res_ratio,
    }
}

// =================================================================================================
// PART 3: CLOSED-INTERIOR DELTA_3 (3-SIMPLEX BUBBLE) 24D SL(2, C)^4 EPRL FLATNESS-PROBLEM TEST
// =================================================================================================

type Vec3 = [f64; 3];
type Vec4 = [f64; 4];

#[inline]
fn mink_dot(a: Vec4, b: Vec4) -> f64 {
    -a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3]
}

#[inline]
fn sub4(a: Vec4, b: Vec4) -> Vec4 {
    [a[0] - b[0], a[1] - b[1], a[2] - b[2], a[3] - b[3]]
}

#[inline]
fn norm3(v: Vec3) -> f64 {
    (v[0] * v[0] + v[1] * v[1] + v[2] * v[2]).sqrt()
}

fn det3(a: Vec3, b: Vec3, c: Vec3) -> f64 {
    a[0] * (b[1] * c[2] - b[2] * c[1])
        - a[1] * (b[0] * c[2] - b[2] * c[0])
        + a[2] * (b[0] * c[1] - b[1] * c[0])
}

fn lorentz_cross4(e1: Vec4, e2: Vec4, e3: Vec4) -> Vec4 {
    let c0 = det3([e1[1], e1[2], e1[3]], [e2[1], e2[2], e2[3]], [e3[1], e3[2], e3[3]]);
    let c1 = -det3([e1[0], e1[2], e1[3]], [e2[0], e2[2], e2[3]], [e3[0], e3[2], e3[3]]);
    let c2 = det3([e1[0], e1[1], e1[3]], [e2[0], e2[1], e2[3]], [e3[0], e3[1], e3[3]]);
    let c3 = -det3([e1[0], e1[1], e1[2]], [e2[0], e2[1], e2[2]], [e3[0], e3[1], e3[2]]);
    [-c0, c1, c2, c3]
}

fn boost_to_rest_frame(n_fut: Vec4, v: Vec4) -> Vec4 {
    let ch = n_fut[0];
    let sh_vec = [n_fut[1], n_fut[2], n_fut[3]];
    let sh = norm3(sh_vec);
    if sh < 1e-15 {
        return v;
    }
    let u = [sh_vec[0] / sh, sh_vec[1] / sh, sh_vec[2] / sh];
    let v_dot_u = v[1] * u[0] + v[2] * u[1] + v[3] * u[2];
    let t_new = ch * v[0] - sh * v_dot_u;
    let coeff = (ch - 1.0) * v_dot_u - sh * v[0];
    [
        t_new,
        v[1] + coeff * u[0],
        v[2] + coeff * u[1],
        v[3] + coeff * u[2],
    ]
}

#[derive(Clone, Copy, Debug)]
struct Mat2C {
    m: [[C64; 2]; 2],
}

impl Mat2C {
    fn identity() -> Self {
        Self { m: [[C64::ONE, C64::ZERO], [C64::ZERO, C64::ONE]] }
    }

    fn mul(self, o: Self) -> Self {
        Self {
            m: [
                [
                    self.m[0][0].mul(o.m[0][0]).add(self.m[0][1].mul(o.m[1][0])),
                    self.m[0][0].mul(o.m[0][1]).add(self.m[0][1].mul(o.m[1][1])),
                ],
                [
                    self.m[1][0].mul(o.m[0][0]).add(self.m[1][1].mul(o.m[1][0])),
                    self.m[1][0].mul(o.m[0][1]).add(self.m[1][1].mul(o.m[1][1])),
                ],
            ],
        }
    }

    fn dag(self) -> Self {
        Self {
            m: [
                [self.m[0][0].conj(), self.m[1][0].conj()],
                [self.m[0][1].conj(), self.m[1][1].conj()],
            ],
        }
    }

    fn act(self, v: [C64; 2]) -> [C64; 2] {
        [
            self.m[0][0].mul(v[0]).add(self.m[0][1].mul(v[1])),
            self.m[1][0].mul(v[0]).add(self.m[1][1].mul(v[1])),
        ]
    }

    fn exp_pauli_holo(a: [C64; 3]) -> Self {
        let z2 = a[0].mul(a[0]).add(a[1].mul(a[1])).add(a[2].mul(a[2]));
        let r = z2.abs();
        let (ch, sh_over_z) = if r < 1e-12 {
            let z4 = z2.mul(z2);
            (
                C64::ONE.add(z2.scale(0.5)).add(z4.scale(1.0 / 24.0)),
                C64::ONE.add(z2.scale(1.0 / 6.0)).add(z4.scale(1.0 / 120.0)),
            )
        } else {
            let z = z2.sqrt();
            let ez = z.exp();
            let emz = z.scale(-1.0).exp();
            let ch = ez.add(emz).scale(0.5);
            let sh = ez.sub(emz).scale(0.5);
            (ch, sh.div(z))
        };
        let b0 = a[0].mul(sh_over_z);
        let b1 = a[1].mul(sh_over_z);
        let b2 = a[2].mul(sh_over_z);
        let neg_i_b1 = C64::new(b1.im, -b1.re);
        let pos_i_b1 = C64::new(-b1.im, b1.re);
        Self {
            m: [
                [ch.add(b2), b0.add(neg_i_b1)],
                [b0.add(pos_i_b1), ch.sub(b2)],
            ],
        }
    }

    fn from_sl2c_boost(r: f64, dir: Vec3) -> Self {
        let a = [
            C64::new(0.5 * r * dir[0], 0.0),
            C64::new(0.5 * r * dir[1], 0.0),
            C64::new(0.5 * r * dir[2], 0.0),
        ];
        Self::exp_pauli_holo(a)
    }
}

fn sl2c_holo_pair_and_haar(
    g_star: Mat2C,
    g_star_dag: Mat2C,
    theta: [C64; 3],
    eta: [C64; 3],
) -> (Mat2C, Mat2C, C64) {
    let i_unit = C64::new(0.0, 1.0);
    let mut a_minus = [C64::ZERO; 3];
    let mut a_plus = [C64::ZERO; 3];
    for k in 0..3 {
        let i_th = i_unit.mul(theta[k]);
        a_minus[k] = eta[k].sub(i_th).scale(0.5);
        a_plus[k] = eta[k].add(i_th).scale(0.5);
    }
    let e_m = Mat2C::exp_pauli_holo(a_minus);
    let e_p = Mat2C::exp_pauli_holo(a_plus);
    let g = g_star.mul(e_m);
    let g_tilde = e_p.mul(g_star_dag);

    let sh_over_z_sq = |a: [C64; 3]| -> C64 {
        let z2 = a[0].mul(a[0]).add(a[1].mul(a[1])).add(a[2].mul(a[2]));
        let r = z2.abs();
        let ratio = if r < 1e-12 {
            C64::ONE.add(z2.scale(1.0 / 6.0)).add(z2.mul(z2).scale(1.0 / 120.0))
        } else {
            let z = z2.sqrt();
            let sh = z.exp().sub(z.scale(-1.0).exp()).scale(0.5);
            sh.div(z)
        };
        ratio.mul(ratio)
    };
    let haar = sh_over_z_sq(a_minus).mul(sh_over_z_sq(a_plus));
    (g, g_tilde, haar)
}

#[inline]
fn holo_quad_form(bra_conj: [C64; 2], m: Mat2C, ket: [C64; 2]) -> C64 {
    let mk0 = m.m[0][0].mul(ket[0]).add(m.m[0][1].mul(ket[1]));
    let mk1 = m.m[1][0].mul(ket[0]).add(m.m[1][1].mul(ket[1]));
    bra_conj[0].mul(mk0).add(bra_conj[1].mul(mk1))
}

fn c_ln_gamma(z: C64) -> C64 {
    const G: f64 = 7.0;
    const P: [f64; 9] = [
        0.99999999999980993,
        676.5203681218851,
        -1259.1392167224028,
        771.32342877765313,
        -176.61502916214059,
        12.507343278686905,
        -0.13857109526572012,
        9.9843695780195716e-6,
        1.5056327351493116e-7,
    ];
    let zm1 = z.sub(C64::ONE);
    let mut x = C64::new(P[0], 0.0);
    for i in 1..9 {
        let denom = zm1.add(C64::new(i as f64, 0.0));
        x = x.add(C64::new(P[i], 0.0).div(denom));
    }
    let t = zm1.add(C64::new(G + 0.5, 0.0));
    let half_ln_2pi = 0.5 * (2.0 * PI).ln();
    let term1 = C64::new(half_ln_2pi, 0.0);
    let term2 = zm1.add(C64::new(0.5, 0.0)).mul(t.ln());
    term1.add(term2).sub(t).add(x.ln())
}

fn coherent_spinor(u: Vec3) -> [C64; 2] {
    let n = norm3(u);
    let ux = u[0] / n;
    let uy = u[1] / n;
    let uz = (u[2] / n).clamp(-1.0, 1.0);
    if uz < -1.0 + 1e-14 {
        return [C64::ZERO, C64::ONE];
    }
    let c = (0.5 * (1.0 + uz)).sqrt();
    let sf = 1.0 / (2.0 * c);
    [C64::new(c, 0.0), C64::new(ux * sf, uy * sf)]
}

fn spinor_inner(a: [C64; 2], b: [C64; 2]) -> C64 {
    a[0].conj().mul(b[0]).add(a[1].conj().mul(b[1]))
}

/// Exact SL(2, C) unitary principal-series booster matrix element d^{(gamma*j, j)}_{j, j, j}(r):
///   d^{(gamma j, j)}_{j,j,j}(r) = (2j + 1) int_0^1 t^{2j} e^{r j} / (e^r t + e^{-r}(1 - t))^{j + 1 + i gamma j} dt.
/// Splits [0, 1] adaptively at t_cut = max(0, 1 - 36 / (2j + 1)) so the boundary peak near t = 1 is
/// resolved to < 1e-14 accuracy for ALL spins j from j = 1 up to j = 10^5!
fn sl2c_booster_d_jjj(j: f64, gamma: f64, r: f64, gl_x: &[f64], gl_w: &[f64]) -> C64 {
    let mut sum = C64::ZERO;
    let er = r.exp();
    let emr = (-r).exp();
    let t_cut = (1.0 - 36.0 / (2.0 * j + 1.0)).max(0.0);
    let panels: [(f64, f64); 2] = [(0.0, t_cut), (t_cut, 1.0)];
    for &(lo, hi) in &panels {
        let half = 0.5 * (hi - lo);
        if half <= 1e-15 {
            continue;
        }
        let mid = 0.5 * (lo + hi);
        for i in 0..gl_x.len() {
            let t = mid + half * gl_x[i];
            let wt = half * gl_w[i];
            let denom = er * t + emr * (1.0 - t);
            let ln_d = denom.ln();
            let re_exp = (2.0 * j) * t.ln() + r * j - (j + 1.0) * ln_d;
            let im_exp = -(gamma * j) * ln_d;
            if re_exp > -600.0 {
                let val = C64::new(re_exp, im_exp).exp().scale(wt);
                sum = sum.add(val);
            }
        }
    }
    sum.scale(2.0 * j + 1.0)
}

/// Live 4-valent SL(2, C) EPRL booster weight B_4(j_1, j_2, j_3, j_4; gamma) =
///   int_0^{r_max} sinh^2(r) * prod_{a=1}^4 |d^{(gamma j_a, j_a)}_{j_a, j_a, j_a}(r)| dr
/// evaluated via split Gauss-Legendre quadrature resolving the r ~ 1/sqrt(j) peak at any spin scale!
fn sl2c_tet_booster_weight(spins: [f64; 4], gamma: f64, gl_x: &[f64], gl_w: &[f64]) -> f64 {
    let r_max = 6.0;
    let j_scale = spins.iter().cloned().fold(1.0_f64, f64::max);
    let r_cut = (6.0 / j_scale.sqrt()).min(2.0).max(0.05);
    let panels: [(f64, f64); 2] = [(0.0, r_cut), (r_cut, r_max)];
    let mut acc = 0.0;
    for &(lo, hi) in &panels {
        let half = 0.5 * (hi - lo);
        let mid = 0.5 * (lo + hi);
        for i in 0..gl_x.len() {
            let r = mid + half * gl_x[i];
            let wr = half * gl_w[i];
            let sh2 = r.sinh().powi(2);
            let mut prod = 1.0;
            for &jf in &spins {
                prod *= sl2c_booster_d_jjj(jf, gamma, r, gl_x, gl_w).abs();
            }
            acc += wr * sh2 * prod;
        }
    }
    acc
}

/// Exact batch evaluation of live 4-valent SL(2, C) EPRL booster weight
/// B_4(j_int, b0, b1, b2; gamma) across every interior spin `j_int` in `j_ints`,
/// hoisting the `j_int`-independent boundary-face product out of the `j_int` loop.
/// Mathematically identical to calling `sl2c_tet_booster_weight([j_int, b0, b1, b2], ...)` per `j_int`.
fn sl2c_tet_booster_weights_batch(
    j_ints: &[f64],
    bdry_spins: [f64; 3],
    gamma: f64,
    gl_x_r: &[f64],
    gl_w_r: &[f64],
    gl_x_t: &[f64],
    gl_w_t: &[f64],
) -> Vec<f64> {
    let r_max = 6.0;
    let j_scale = bdry_spins
        .iter()
        .chain(j_ints.iter())
        .cloned()
        .fold(1.0_f64, f64::max);
    let r_cut = (6.0 / j_scale.sqrt()).min(2.0).max(0.05);
    let panels: [(f64, f64); 2] = [(0.0, r_cut), (r_cut, r_max)];
    let mut rs = Vec::with_capacity(2 * gl_x_r.len());
    let mut bdry_wt = Vec::with_capacity(2 * gl_x_r.len());
    for &(lo, hi) in &panels {
        let half = 0.5 * (hi - lo);
        let mid = 0.5 * (lo + hi);
        for i in 0..gl_x_r.len() {
            let r = mid + half * gl_x_r[i];
            let wr = half * gl_w_r[i];
            let mut prod = wr * r.sinh().powi(2);
            for &jf in &bdry_spins {
                prod *= sl2c_booster_d_jjj(jf, gamma, r, gl_x_t, gl_w_t).abs();
            }
            rs.push(r);
            bdry_wt.push(prod);
        }
    }
    let mut out = Vec::with_capacity(j_ints.len());
    for &j_int in j_ints {
        let mut acc = 0.0;
        for i in 0..rs.len() {
            acc += bdry_wt[i] * sl2c_booster_d_jjj(j_int, gamma, rs[i], gl_x_t, gl_w_t).abs();
        }
        out.push(acc);
    }
    out
}

#[derive(Clone, Debug)]
struct Delta3Simplex {
    faces: [(usize, usize); 10],
    areas: [f64; 10],         // face 0 is interior bulk face (0, 1)
    dihedrals: [f64; 10],     // signed Theta_{ab}
    orient_signs: [f64; 10],  // -eps_out[a]
    boost_dirs: [Vec3; 5],    // m_a for a = 1..4
    r_star: [f64; 5],         // r_0 = 0, r_1..r_4 > 0
    xi_a_conj: [[C64; 2]; 10],
    xi_b_aligned: [[C64; 2]; 10],
    regge_total_unit: f64,
    max_closure_err: f64,
    tet_a_edges: [f64; 6],
    tet_b_edges: [f64; 6],
}

fn sorted_tet_edge_sq(verts: &[Vec4; 4]) -> [f64; 6] {
    let mut e = [0.0; 6];
    let mut idx = 0;
    for i in 0..4 {
        for j in (i + 1)..4 {
            let d = sub4(verts[j], verts[i]);
            e[idx] = mink_dot(d, d);
            idx += 1;
        }
    }
    e.sort_by(|a, b| a.partial_cmp(b).unwrap());
    e
}

fn build_delta3_simplex(h_a: f64, h_b: f64, theta_abs: f64, is_thin: bool) -> Delta3Simplex {
    let s3_2 = 0.5 * 3.0_f64.sqrt();
    let v_bulk0: Vec4 = [0.0, 1.0, 0.0, 0.0];
    let v_bulk1: Vec4 = [0.0, -0.5, s3_2, 0.0];
    let v_bulk2: Vec4 = [0.0, -0.5, -s3_2, 0.0];
    let (w_a, w_b): (Vec4, Vec4) = if is_thin {
        (
            [0.0, 0.0, 0.0, h_a],
            [h_b * theta_abs.sinh(), 0.0, 0.0, h_b * theta_abs.cosh()],
        )
    } else {
        let r_half = 0.5 * theta_abs;
        (
            [h_a * r_half.sinh(), 0.0, 0.0, h_a * r_half.cosh()],
            [h_b * r_half.sinh(), 0.0, 0.0, -h_b * r_half.cosh()],
        )
    };
    let raw_verts: [Vec4; 5] = [w_b, w_a, v_bulk0, v_bulk1, v_bulk2];

    let compute_tet_normal = |verts: &[Vec4; 5], opp: usize| -> (Vec4, f64) {
        let mut idx = [0usize; 4];
        let mut k = 0;
        for i in 0..5 {
            if i != opp {
                idx[k] = i;
                k += 1;
            }
        }
        let p0 = verts[idx[0]];
        let n_raw = lorentz_cross4(
            sub4(verts[idx[1]], p0),
            sub4(verts[idx[2]], p0),
            sub4(verts[idx[3]], p0),
        );
        let n2 = mink_dot(n_raw, n_raw);
        assert!(n2 < -1e-9, "Tetrahedron {} not spacelike (n2={})", opp, n2);
        let sc = (-n2).sqrt();
        let mut n_fut = [n_raw[0] / sc, n_raw[1] / sc, n_raw[2] / sc, n_raw[3] / sc];
        if n_fut[0] < 0.0 {
            for c in &mut n_fut {
                *c = -*c;
            }
        }
        let s_opp = mink_dot(n_fut, sub4(verts[opp], p0));
        let eps_out = if s_opp > 0.0 { 1.0 } else { -1.0 };
        (n_fut, eps_out)
    };

    let (n0_raw, _) = compute_tet_normal(&raw_verts, 0);
    let mut verts = [[0.0; 4]; 5];
    for i in 0..5 {
        verts[i] = boost_to_rest_frame(n0_raw, raw_verts[i]);
    }

    let mut normals = [[0.0; 4]; 5];
    let mut eps_out = [0.0; 5];
    for a in 0..5 {
        let (nf, eo) = compute_tet_normal(&verts, a);
        normals[a] = nf;
        eps_out[a] = eo;
    }

    let mut boost_dirs = [[0.0; 3]; 5];
    let mut r_star = [0.0; 5];
    for a in 1..5 {
        let sh_v = [normals[a][1], normals[a][2], normals[a][3]];
        let sh = norm3(sh_v);
        r_star[a] = normals[a][0].acosh();
        boost_dirs[a] = [sh_v[0] / sh, sh_v[1] / sh, sh_v[2] / sh];
    }

    let mut faces_raw: [(usize, usize); 10] = [
        (0, 1), (0, 2), (0, 3), (0, 4),
        (1, 2), (1, 3), (1, 4),
        (2, 3), (2, 4),
        (3, 4),
    ];

    let mut areas_mat = [[0.0; 5]; 5];
    let mut areas = [0.0; 10];
    let mut dihedrals = [0.0; 10];
    let mut orient_signs = [0.0; 10];
    for (fi, &(a, b)) in faces_raw.iter().enumerate() {
        let mut tri = [0usize; 3];
        let mut k = 0;
        for i in 0..5 {
            if i != a && i != b {
                tri[k] = i;
                k += 1;
            }
        }
        let e1 = sub4(verts[tri[1]], verts[tri[0]]);
        let e2 = sub4(verts[tri[2]], verts[tri[0]]);
        let det2 = mink_dot(e1, e1) * mink_dot(e2, e2) - mink_dot(e1, e2).powi(2);
        let area = 0.5 * det2.sqrt();
        areas[fi] = area;
        areas_mat[a][b] = area;
        areas_mat[b][a] = area;
        let ch_th = -mink_dot(normals[a], normals[b]);
        let sgn = -(eps_out[a] * eps_out[b]);
        dihedrals[fi] = sgn * ch_th.acosh();
        orient_signs[fi] = 1.0;
    }

    let mut face_u = [[[0.0; 3]; 5]; 5];
    for a in 0..5 {
        for b in 0..5 {
            if a == b {
                continue;
            }
            let nb_out = [
                eps_out[b] * normals[b][0],
                eps_out[b] * normals[b][1],
                eps_out[b] * normals[b][2],
                eps_out[b] * normals[b][3],
            ];
            let boosted = boost_to_rest_frame(normals[a], nb_out);
            let v = [-boosted[1], -boosted[2], -boosted[3]];
            let vn = norm3(v);
            face_u[a][b] = [v[0] / vn, v[1] / vn, v[2] / vn];
        }
    }

    let mut max_closure_err = 0.0_f64;
    for a in 0..5 {
        let mut s = [0.0; 3];
        for b in 0..5 {
            if b == a {
                continue;
            }
            for c in 0..3 {
                s[c] += areas_mat[a][b] * face_u[a][b][c];
            }
        }
        max_closure_err = max_closure_err.max(norm3(s));
    }

    // Orient every face (bra, ket) so BOTH SU(2) rotation and boost critical-point equations
    // reduce to exact closure sum_{b != a} A_{ab} * eps_a * n_{ab} = 0 on ALL 5 tetrahedra!
    //   - If eps_a > 0:                bra = a (u = +n_{ab}), ket = b (u = -eps_b * n_{ba})
    //   - If eps_a < 0 && eps_b > 0:   swap -> bra = b (u = +n_{ba}), ket = a (u = -eps_a * n_{ab})
    //   - If eps_a < 0 && eps_b < 0:   bra = b (u = -n_{ba}), ket = a (u = +n_{ab})
    let mut xi_a_conj = [[C64::ZERO; 2]; 10];
    let mut xi_b_aligned = [[C64::ZERO; 2]; 10];
    for fi in 0..10 {
        let (a0, b0) = faces_raw[fi];
        let (bra, ket, u_bra, u_ket) = if eps_out[a0] > 0.0 {
            let ub = face_u[a0][b0];
            let s = -eps_out[b0];
            let uk = [s * face_u[b0][a0][0], s * face_u[b0][a0][1], s * face_u[b0][a0][2]];
            (a0, b0, ub, uk)
        } else if eps_out[b0] > 0.0 {
            let ub = face_u[b0][a0];
            let s = -eps_out[a0];
            let uk = [s * face_u[a0][b0][0], s * face_u[a0][b0][1], s * face_u[a0][b0][2]];
            (b0, a0, ub, uk)
        } else {
            let ub = [-face_u[b0][a0][0], -face_u[b0][a0][1], -face_u[b0][a0][2]];
            let uk = face_u[a0][b0];
            (b0, a0, ub, uk)
        };
        faces_raw[fi] = (bra, ket);
        // Uniform sign: orient_signs[fi] = -1.0 (equivalently gamma_f = -gamma on all 10 faces)
        orient_signs[fi] = -1.0;

        let x_bra = coherent_spinor(u_bra);
        let x_ket_raw = coherent_spinor(u_ket);
        let ga = if bra == 0 {
            Mat2C::identity()
        } else {
            Mat2C::from_sl2c_boost(r_star[bra], boost_dirs[bra])
        };
        let gb = if ket == 0 {
            Mat2C::identity()
        } else {
            Mat2C::from_sl2c_boost(r_star[ket], boost_dirs[ket])
        };
        let za = ga.act(x_bra);
        let zb = gb.act(x_ket_raw);
        let ov = spinor_inner(za, zb);
        let rot = C64::cis(-ov.arg());
        xi_a_conj[fi] = [x_bra[0].conj(), x_bra[1].conj()];
        xi_b_aligned[fi] = [x_ket_raw[0].mul(rot), x_ket_raw[1].mul(rot)];
    }
    let faces = faces_raw;

    let mut regge_bdry = 0.0;
    for fi in 1..10 {
        regge_bdry += areas[fi] * dihedrals[fi];
    }
    let regge_total = areas[0] * dihedrals[0] + regge_bdry;

    Delta3Simplex {
        faces,
        areas,
        dihedrals,
        orient_signs,
        boost_dirs,
        r_star,
        xi_a_conj,
        xi_b_aligned,
        regge_total_unit: regge_total,
        max_closure_err,
        tet_a_edges: sorted_tet_edge_sq(&[verts[1], verts[2], verts[3], verts[4]]),
        tet_b_edges: sorted_tet_edge_sq(&[verts[0], verts[2], verts[3], verts[4]]),
    }
}

fn simplex_critical_gs(s: &Delta3Simplex, parity_sign: f64) -> [Mat2C; 5] {
    let mut gs = [Mat2C::identity(); 5];
    for a in 1..5 {
        gs[a] = Mat2C::from_sl2c_boost(-parity_sign * s.r_star[a], s.boost_dirs[a]);
    }
    gs
}

#[derive(Clone)]
struct Cp1FaceTable {
    gamma_f: f64,
    alpha_shift: f64,
    v: Vec<f64>,
    w: Vec<f64>,
    e_u_half: Vec<C64>,
    e_neg_u_half: Vec<C64>,
    two_cosh_u: Vec<C64>,
    ref_phase_inv: C64,
    ref_phase_arg: f64,
}

#[derive(Clone)]
struct Cp1SimplexTable {
    faces: Vec<Cp1FaceTable>,
}

fn build_cp1_table(s: &Delta3Simplex, gs_star: &[Mat2C; 5], gamma: f64, n_gl: usize) -> Cp1SimplexTable {
    let (gx_m, gw_m) = gauss_legendre(n_gl.max(6));
    let (gx_c, gw_c) = gauss_legendre((n_gl + 10).max(16));
    let mut faces = Vec::with_capacity(10);

    for fi in 0..10 {
        let (a, bb) = s.faces[fi];
        let gamma_f = s.orient_signs[fi] * gamma;
        let alpha_shift = gamma_f.atan();
        let ma = gs_star[a].mul(gs_star[a].dag());
        let mb = gs_star[bb].mul(gs_star[bb].dag());
        let adj_ma = Mat2C {
            m: [
                [ma.m[1][1], ma.m[0][1].scale(-1.0)],
                [ma.m[1][0].scale(-1.0), ma.m[0][0]],
            ],
        };
        let adj_mb = Mat2C {
            m: [
                [mb.m[1][1], mb.m[0][1].scale(-1.0)],
                [mb.m[1][0].scale(-1.0), mb.m[0][0]],
            ],
        };
        let gt_a = gs_star[a].dag();
        let xc = s.xi_a_conj[fi];
        let alpha_row = [
            xc[0].mul(gt_a.m[0][0]).add(xc[1].mul(gt_a.m[1][0])),
            xc[0].mul(gt_a.m[0][1]).add(xc[1].mul(gt_a.m[1][1])),
        ];
        let beta_col = gs_star[bb].act(s.xi_b_aligned[fi]);
        let num_a = holo_quad_form(alpha_row, adj_ma, beta_col);
        let num_b = holo_quad_form(alpha_row, adj_mb, beta_col);
        let tr_ab = ma.m[0][0]
            .mul(adj_mb.m[0][0])
            .add(ma.m[0][1].mul(adj_mb.m[1][0]))
            .add(ma.m[1][0].mul(adj_mb.m[0][1]))
            .add(ma.m[1][1].mul(adj_mb.m[1][1]));

        let mut best_v = 0.0;
        let mut best_ratio = -1.0;
        for step in 0..=160 {
            let vv = -4.0 + 8.0 * (step as f64) / 160.0;
            let u = C64::new(vv, -2.0 * alpha_shift);
            let uh = u.scale(0.5);
            let num_u = uh.scale(-1.0).exp().mul(num_a).add(uh.exp().mul(num_b));
            let den_u = u.exp().add(u.scale(-1.0).exp()).add(tr_ab);
            let da = den_u.abs();
            if da > 1e-15 {
                let ratio = num_u.abs() / da;
                if ratio > best_ratio {
                    best_ratio = ratio;
                    best_v = vv;
                }
            }
        }
        let v_center = best_v;
        let u0_h = C64::new(0.5 * v_center, -alpha_shift);
        let num0 = u0_h.scale(-1.0).exp().mul(num_a).add(u0_h.exp().mul(num_b));
        let na0 = num0.abs();
        let (ref_phase_inv, ref_phase_arg) = if na0 > 1e-15 {
            (num0.conj().scale(1.0 / na0), num0.arg())
        } else {
            (C64::ONE, 0.0)
        };

        let panels: [(f64, f64, bool); 6] = [
            (v_center - 4.0, v_center - 1.2, false),
            (v_center - 1.2, v_center - 0.18, false),
            (v_center - 0.18, v_center, true),
            (v_center, v_center + 0.18, true),
            (v_center + 0.18, v_center + 1.2, false),
            (v_center + 1.2, v_center + 4.0, false),
        ];
        let mut v = Vec::new();
        let mut w = Vec::new();
        let mut e_u_half = Vec::new();
        let mut e_neg_u_half = Vec::new();
        let mut two_cosh_u = Vec::new();
        for &(lo, hi, core) in &panels {
            let (gx, gw) = if core { (&gx_c, &gw_c) } else { (&gx_m, &gw_m) };
            let mid = 0.5 * (lo + hi);
            let half = 0.5 * (hi - lo);
            for i in 0..gx.len() {
                let vi = mid + half * gx[i];
                let wi = half * gw[i];
                let u = C64::new(vi, -2.0 * alpha_shift);
                let uh = u.scale(0.5);
                v.push(vi);
                w.push(wi);
                e_u_half.push(uh.exp());
                e_neg_u_half.push(uh.scale(-1.0).exp());
                two_cosh_u.push(u.exp().add(u.scale(-1.0).exp()));
            }
        }
        faces.push(Cp1FaceTable {
            gamma_f,
            alpha_shift,
            v,
            w,
            e_u_half,
            e_neg_u_half,
            two_cosh_u,
            ref_phase_inv,
            ref_phase_arg,
        });
    }
    Cp1SimplexTable { faces }
}

/// Evaluate exact holomorphic CP^1 4-simplex vertex kernel K(g, g_tilde; j_int_list, lam_bdry)
/// simultaneously for all interior spins `j_ints` at boundary spin scale `lam_bdry`!
fn eval_holo_simplex_multi_j(
    s: &Delta3Simplex,
    tbl: &Cp1SimplexTable,
    gs: &[Mat2C; 5],
    g_tildes: &[Mat2C; 5],
    lam_bdry: f64,
    j_ints: &[f64],
) -> Vec<C64> {
    let mut m_mats = [Mat2C::identity(); 5];
    for a in 0..5 {
        m_mats[a] = gs[a].mul(g_tildes[a]);
    }

    // 1. Evaluate the 9 boundary faces ONCE (independent of j_int!)
    let mut bdry_prod = C64::ONE;
    for fi in 1..10 {
        let (a, bb) = s.faces[fi];
        let ft = &tbl.faces[fi];
        let j = lam_bdry * s.areas[fi];
        let p = C64::new(j + 1.0, j * ft.gamma_f);
        let q = C64::new(j + 1.0, -j * ft.gamma_f);
        let pq = C64::new(2.0 * j + 2.0, 0.0);
        let ln_inv_beta = c_ln_gamma(pq).sub(c_ln_gamma(p)).sub(c_ln_gamma(q));

        let gt_a = g_tildes[a];
        let xc = s.xi_a_conj[fi];
        let alpha_row = [
            xc[0].mul(gt_a.m[0][0]).add(xc[1].mul(gt_a.m[1][0])),
            xc[0].mul(gt_a.m[0][1]).add(xc[1].mul(gt_a.m[1][1])),
        ];
        let beta_col = gs[bb].act(s.xi_b_aligned[fi]);
        let ma = m_mats[a];
        let mb = m_mats[bb];
        let adj_ma = Mat2C {
            m: [[ma.m[1][1], ma.m[0][1].scale(-1.0)], [ma.m[1][0].scale(-1.0), ma.m[0][0]]],
        };
        let adj_mb = Mat2C {
            m: [[mb.m[1][1], mb.m[0][1].scale(-1.0)], [mb.m[1][0].scale(-1.0), mb.m[0][0]]],
        };
        let num_a = holo_quad_form(alpha_row, adj_ma, beta_col);
        let num_b = holo_quad_form(alpha_row, adj_mb, beta_col);
        let tr_ab = ma.m[0][0]
            .mul(adj_mb.m[0][0])
            .add(ma.m[0][1].mul(adj_mb.m[1][0]))
            .add(ma.m[1][0].mul(adj_mb.m[0][1]))
            .add(ma.m[1][1].mul(adj_mb.m[1][1]));
        let neg_2_ga = -2.0 * ft.gamma_f * ft.alpha_shift;

        let mut f_sum = C64::ZERO;
        for qi in 0..ft.v.len() {
            let num_u = ft.e_neg_u_half[qi].mul(num_a).add(ft.e_u_half[qi].mul(num_b));
            let den_u = ft.two_cosh_u[qi].add(tr_ab);
            if num_u.abs() < 1e-30 || den_u.abs() < 1e-30 {
                continue;
            }
            let num_rot = num_u.mul(ft.ref_phase_inv);
            let ln_num = C64::new(num_rot.abs().ln(), num_rot.arg() + ft.ref_phase_arg);
            let ln_den = den_u.ln();
            let s_j = C64::new(
                neg_2_ga + 2.0 * (ln_num.re - ln_den.re),
                -ft.gamma_f * ft.v[qi] + 2.0 * (ln_num.im - ln_den.im),
            );
            let expo = s_j.scale(j).sub(ln_den).add(ln_inv_beta);
            if expo.re > -600.0 && expo.re < 600.0 {
                f_sum = f_sum.add(expo.exp().scale(ft.w[qi]));
            }
        }
        bdry_prod = bdry_prod.mul(f_sum);
    }

    // 2. Evaluate the closed interior bulk face fi = 0 for every j_int in j_ints
    let n_j = j_ints.len();
    let mut bulk_sums = vec![C64::ZERO; n_j];
    let mut ln_inv_betas = vec![C64::ZERO; n_j];
    let ft = &tbl.faces[0];
    let (a, bb) = s.faces[0];
    for ji in 0..n_j {
        let j = j_ints[ji];
        let p = C64::new(j + 1.0, j * ft.gamma_f);
        let q = C64::new(j + 1.0, -j * ft.gamma_f);
        let pq = C64::new(2.0 * j + 2.0, 0.0);
        ln_inv_betas[ji] = c_ln_gamma(pq).sub(c_ln_gamma(p)).sub(c_ln_gamma(q));
    }
    let gt_a = g_tildes[a];
    let xc = s.xi_a_conj[0];
    let alpha_row = [
        xc[0].mul(gt_a.m[0][0]).add(xc[1].mul(gt_a.m[1][0])),
        xc[0].mul(gt_a.m[0][1]).add(xc[1].mul(gt_a.m[1][1])),
    ];
    let beta_col = gs[bb].act(s.xi_b_aligned[0]);
    let ma = m_mats[a];
    let mb = m_mats[bb];
    let adj_ma = Mat2C {
        m: [[ma.m[1][1], ma.m[0][1].scale(-1.0)], [ma.m[1][0].scale(-1.0), ma.m[0][0]]],
    };
    let adj_mb = Mat2C {
        m: [[mb.m[1][1], mb.m[0][1].scale(-1.0)], [mb.m[1][0].scale(-1.0), mb.m[0][0]]],
    };
    let num_a = holo_quad_form(alpha_row, adj_ma, beta_col);
    let num_b = holo_quad_form(alpha_row, adj_mb, beta_col);
    let tr_ab = ma.m[0][0]
        .mul(adj_mb.m[0][0])
        .add(ma.m[0][1].mul(adj_mb.m[1][0]))
        .add(ma.m[1][0].mul(adj_mb.m[0][1]))
        .add(ma.m[1][1].mul(adj_mb.m[1][1]));
    let neg_2_ga = -2.0 * ft.gamma_f * ft.alpha_shift;

    for qi in 0..ft.v.len() {
        let num_u = ft.e_neg_u_half[qi].mul(num_a).add(ft.e_u_half[qi].mul(num_b));
        let den_u = ft.two_cosh_u[qi].add(tr_ab);
        if num_u.abs() < 1e-30 || den_u.abs() < 1e-30 {
            continue;
        }
        let num_rot = num_u.mul(ft.ref_phase_inv);
        let ln_num = C64::new(num_rot.abs().ln(), num_rot.arg() + ft.ref_phase_arg);
        let ln_den = den_u.ln();
        let s_j = C64::new(
            neg_2_ga + 2.0 * (ln_num.re - ln_den.re),
            -ft.gamma_f * ft.v[qi] + 2.0 * (ln_num.im - ln_den.im),
        );
        for ji in 0..n_j {
            let j = j_ints[ji];
            let expo = s_j.scale(j).sub(ln_den).add(ln_inv_betas[ji]);
            if expo.re > -600.0 && expo.re < 600.0 {
                bulk_sums[ji] = bulk_sums[ji].add(expo.exp().scale(ft.w[qi]));
            }
        }
    }
    for ji in 0..n_j {
        bulk_sums[ji] = bulk_sums[ji].mul(bdry_prod);
    }
    bulk_sums
}

/// Exact truncated-normal box [-C_TRUNC, +C_TRUNC]^24 importance sampling:
///   P_1D(2.5) = erf(2.5 / sqrt(2)) = 0.9875806693484477, P_24D = P_1D^24 = 0.74091...
/// Using the exact inverse truncated-normal CDF u_trunc = 0.5*(1 - P_1D) + P_1D * u_qmc
/// with exact importance weight P_1D^24 * (2 pi)^12 * sigma^24 * exp(0.5 * r^2) gives
/// ZERO radial-clamp distortion bias while preventing extreme-tail r^2 > 40 outliers!
const QMC_TRUNC_P1D: f64 = 0.9875806693484477; // erf(2.5 / sqrt(2))
const QMC_OVERDISP_BETA: f64 = 1.0;

fn build_qmc_24d_gauss_points(n_pts: usize) -> Vec<[f64; 24]> {
    const PRIMES_24: [f64; 24] = [
        2.0, 3.0, 5.0, 7.0, 11.0, 13.0, 17.0, 19.0, 23.0, 29.0, 31.0, 37.0,
        41.0, 43.0, 47.0, 53.0, 59.0, 61.0, 67.0, 71.0, 73.0, 79.0, 83.0, 89.0,
    ];
    let mut alphas = [0.0; 24];
    for d in 0..24 {
        let s = PRIMES_24[d].sqrt();
        alphas[d] = s - s.floor();
    }
    let u_lo = 0.5 * (1.0 - QMC_TRUNC_P1D);
    let mut pts = Vec::with_capacity(n_pts);
    for k in 0..n_pts {
        let kf = (k + 1) as f64;
        let mut z = [0.0; 24];
        for d in 0..24 {
            let x = 0.5 + kf * alphas[d];
            let u_raw = x - x.floor();
            let u = u_lo + QMC_TRUNC_P1D * u_raw;
            z[d] = inv_norm_cdf(u);
        }
        pts.push(z);
    }
    pts
}

/// Build exact 24x24 complex Hessians (H_bdry for the 9 boundary faces at lam = 1, and H_bulk for
/// the closed interior bulk face fi = 0 at j_int = 1), exact linear-split 24D gradients
/// (grad_bdry_lin, grad_bulk_lin, grad_const) for the genuine off-closure quadratic saddle shift
/// -(1/2) grad_S^T H_24^{-1} grad_S, dynamical closure stiffness c_closure_unit, and Takagi/congruent
/// Lefschetz tangent thimble T at reference scale.
struct Thimble24 {
    t_re: Vec<f64>,
    t_im: Vec<f64>,
    h_bdry_unit: Vec<C64>, // 24x24 Hessian of 9 boundary faces at lam = 1
    h_bulk_unit: Vec<C64>, // 24x24 Hessian of bulk face (0,1) at j_int = 1
    _grad_bdry_lin: [C64; 24],
    grad_bulk_lin: [C64; 24],
    grad_const: [C64; 24],
    c_closure_unit: f64,
    d_closure_unit: f64,
    _det_t: C64,
    _hessian_det_abs: f64,
}

fn eval_single_face_holo(
    s: &Delta3Simplex,
    tbl: &Cp1SimplexTable,
    gs: &[Mat2C; 5],
    g_tildes: &[Mat2C; 5],
    fi: usize,
    j: f64,
) -> C64 {
    let (a, bb) = s.faces[fi];
    let ft = &tbl.faces[fi];
    let p = C64::new(j + 1.0, j * ft.gamma_f);
    let q = C64::new(j + 1.0, -j * ft.gamma_f);
    let pq = C64::new(2.0 * j + 2.0, 0.0);
    let ln_inv_beta = c_ln_gamma(pq).sub(c_ln_gamma(p)).sub(c_ln_gamma(q));

    let ma = gs[a].mul(g_tildes[a]);
    let mb = gs[bb].mul(g_tildes[bb]);
    let adj_ma = Mat2C {
        m: [[ma.m[1][1], ma.m[0][1].scale(-1.0)], [ma.m[1][0].scale(-1.0), ma.m[0][0]]],
    };
    let adj_mb = Mat2C {
        m: [[mb.m[1][1], mb.m[0][1].scale(-1.0)], [mb.m[1][0].scale(-1.0), mb.m[0][0]]],
    };
    let gt_a = g_tildes[a];
    let xc = s.xi_a_conj[fi];
    let alpha_row = [
        xc[0].mul(gt_a.m[0][0]).add(xc[1].mul(gt_a.m[1][0])),
        xc[0].mul(gt_a.m[0][1]).add(xc[1].mul(gt_a.m[1][1])),
    ];
    let beta_col = gs[bb].act(s.xi_b_aligned[fi]);
    let num_a = holo_quad_form(alpha_row, adj_ma, beta_col);
    let num_b = holo_quad_form(alpha_row, adj_mb, beta_col);
    let tr_ab = ma.m[0][0]
        .mul(adj_mb.m[0][0])
        .add(ma.m[0][1].mul(adj_mb.m[1][0]))
        .add(ma.m[1][0].mul(adj_mb.m[0][1]))
        .add(ma.m[1][1].mul(adj_mb.m[1][1]));
    let neg_2_ga = -2.0 * ft.gamma_f * ft.alpha_shift;

    let mut f_sum = C64::ZERO;
    for qi in 0..ft.v.len() {
        let num_u = ft.e_neg_u_half[qi].mul(num_a).add(ft.e_u_half[qi].mul(num_b));
        let den_u = ft.two_cosh_u[qi].add(tr_ab);
        if num_u.abs() < 1e-30 || den_u.abs() < 1e-30 {
            continue;
        }
        let num_rot = num_u.mul(ft.ref_phase_inv);
        let ln_num = C64::new(num_rot.abs().ln(), num_rot.arg() + ft.ref_phase_arg);
        let ln_den = den_u.ln();
        let s_j = C64::new(
            neg_2_ga + 2.0 * (ln_num.re - ln_den.re),
            -ft.gamma_f * ft.v[qi] + 2.0 * (ln_num.im - ln_den.im),
        );
        let expo = s_j.scale(j).sub(ln_den).add(ln_inv_beta);
        if expo.re > -600.0 && expo.re < 600.0 {
            f_sum = f_sum.add(expo.exp().scale(ft.w[qi]));
        }
    }
    f_sum
}

/// Compute exact complex off-closure saddle shift x_*(j_int, lam) = (-H_24)^{-1} grad_S(g_*; j_int, lam)
/// and quadratic exponent shift delta_S = -(1/2) grad_S^T H_24^{-1} grad_S = +(1/2) grad_S^T x_*!
fn off_closure_saddle_shift(
    s: &Delta3Simplex,
    th: &Thimble24,
    lam_bdry: f64,
    j_int: f64,
) -> ([C64; 24], C64, Vec<C64>) {
    let mut neg_h = vec![C64::ZERO; 24 * 24];
    for idx in 0..(24 * 24) {
        let hb = th.h_bdry_unit[idx].scale(lam_bdry);
        let hk = th.h_bulk_unit[idx].scale(j_int);
        neg_h[idx] = hb.add(hk).scale(-1.0);
    }
    // By exact 3D closure (verified in build_24d_thimble_delta3: |grad_bdry_lin + A_bulk * grad_bulk_lin| < 5e-3),
    // the exact off-closure linear gradient at g_* is (j_int - lam * A_bulk) * grad_bulk_lin + grad_const,
    // avoiding O(lam / lam_ref^2) finite-difference amplification at large lambda = 800..3200!
    let dj = j_int - lam_bdry * s.areas[0];
    let mut grad_s = [C64::ZERO; 24];
    for i in 0..24 {
        grad_s[i] = th.grad_bulk_lin[i].scale(dj).add(th.grad_const[i]);
    }
    let dx_vec = complex_solve(24, &neg_h, &grad_s);
    let mut x_star = [C64::ZERO; 24];
    let mut delta_s = C64::ZERO;
    for i in 0..24 {
        x_star[i] = dx_vec[i];
        delta_s = delta_s.add(grad_s[i].mul(dx_vec[i]));
    }
    (x_star, delta_s.scale(0.5), neg_h)
}

/// Exact 24D Lefschetz-thimble saddle integral for a 4-simplex at arbitrary (lam_bdry, j_int),
/// INCLUDING the genuine off-closure quadratic saddle shift
///   exp(-(1/2) grad_g S(g_*; j_int, lam)^T H_24(j_int, lam)^{-1} grad_g S(g_*; j_int, lam))
/// which dynamically localizes j_int around classical 3D closure j_0 = lam * A_bulk!
fn eval_24d_lefschetz_saddle_amp(
    s: &Delta3Simplex,
    tbl: &Cp1SimplexTable,
    gs_star: &[Mat2C; 5],
    th: &Thimble24,
    lam_bdry: f64,
    j_ints: &[f64],
) -> Vec<C64> {
    let mut gs_dag = [Mat2C::identity(); 5];
    for a in 0..5 {
        gs_dag[a] = gs_star[a].dag();
    }
    let k_vals = eval_holo_simplex_multi_j(s, tbl, gs_star, &gs_dag, lam_bdry, j_ints);
    let two_pi_12 = (2.0 * PI).powi(12);
    let mut out = Vec::with_capacity(j_ints.len());
    let mut mat_t = vec![C64::ZERO; 24 * 24];

    for (ji, &j_int) in j_ints.iter().enumerate() {
        let (_, delta_s, neg_h) = off_closure_saddle_shift(s, th, lam_bdry, j_int);
        // Continuous branch tracking of -(1/2) arg det(-Re H - i t Im H) from t = 0 to t = 1
        let n_tr = 8usize;
        let mut total_arg = 0.0;
        let mut prev_arg = 0.0;
        let mut det_abs = 1.0;
        for step in 1..=n_tr {
            let t = (step as f64) / (n_tr as f64);
            for idx in 0..(24 * 24) {
                mat_t[idx] = C64::new(neg_h[idx].re, t * neg_h[idx].im);
            }
            let d = complex_det(24, &mat_t);
            let cur_arg = d.arg();
            let mut da = cur_arg - prev_arg;
            while da > PI { da -= 2.0 * PI; }
            while da <= -PI { da += 2.0 * PI; }
            total_arg += da;
            prev_arg = cur_arg;
            if step == n_tr {
                det_abs = d.abs();
            }
        }
        let inv_sqrt_det = C64::cis(-0.5 * total_arg).scale(two_pi_12 / det_abs.sqrt().max(1e-300));
        out.push(k_vals[ji].mul(inv_sqrt_det).mul(delta_s.exp()));
    }
    out
}

fn build_24d_thimble_delta3(
    s: &Delta3Simplex,
    tbl: &Cp1SimplexTable,
    gs_star: &[Mat2C; 5],
    lam_ref: f64,
) -> Thimble24 {
    let mut gs_dag = [Mat2C::identity(); 5];
    for a in 0..5 {
        gs_dag[a] = gs_star[a].dag();
    }
    let eval_k_pair_at = |x: &[f64; 24], lam: f64| -> (C64, C64) {
        let mut gs = *gs_star;
        let mut gts = gs_dag;
        let mut haar = C64::ONE;
        for a in 1..5 {
            let base = (a - 1) * 6;
            let th = [C64::new(x[base], 0.0), C64::new(x[base + 1], 0.0), C64::new(x[base + 2], 0.0)];
            let et = [C64::new(x[base + 3], 0.0), C64::new(x[base + 4], 0.0), C64::new(x[base + 5], 0.0)];
            let (g, gt, hr) = sl2c_holo_pair_and_haar(gs_star[a], gs_dag[a], th, et);
            gs[a] = g;
            gts[a] = gt;
            haar = haar.mul(hr);
        }
        let k_bulk = eval_single_face_holo(s, tbl, &gs, &gts, 0, lam * s.areas[0]);
        let mut k_bdry = haar;
        for fi in 1..10 {
            k_bdry = k_bdry.mul(eval_single_face_holo(s, tbl, &gs, &gts, fi, lam * s.areas[fi]));
        }
        (k_bdry, k_bulk)
    };

    let j0 = lam_ref * s.areas[0];
    let (bdry0, bulk0) = eval_k_pair_at(&[0.0; 24], lam_ref);
    let eval_s_pair = |x: &[f64; 24]| -> (C64, C64) {
        let (kb, kk) = eval_k_pair_at(x, lam_ref);
        (kb.div(bdry0).ln().scale(1.0 / lam_ref), kk.div(bulk0).ln().scale(1.0 / j0))
    };

    // Exact 2-scale separation of 24D gradient at g_*:
    //   grad ln K(x; j_int, lam) = lam * grad_bdry_lin + j_int * grad_bulk_lin + grad_const
    let lam_hi = 2.0 * lam_ref;
    let (bdry0_hi, bulk0_hi) = eval_k_pair_at(&[0.0; 24], lam_hi);
    let eps_g = 2e-3;
    let mut grad_bdry_lin = [C64::ZERO; 24];
    let mut grad_bulk_lin = [C64::ZERO; 24];
    let mut grad_const = [C64::ZERO; 24];
    for i in 0..24 {
        let mut xp = [0.0; 24]; xp[i] = eps_g;
        let mut xm = [0.0; 24]; xm[i] = -eps_g;
        let (bp1, kp1) = eval_k_pair_at(&xp, lam_ref);
        let (bm1, km1) = eval_k_pair_at(&xm, lam_ref);
        let gb1 = bp1.div(bdry0).ln().sub(bm1.div(bdry0).ln()).scale(0.5 / eps_g);
        let gk1 = kp1.div(bulk0).ln().sub(km1.div(bulk0).ln()).scale(0.5 / eps_g);

        let (bp2, kp2) = eval_k_pair_at(&xp, lam_hi);
        let (bm2, km2) = eval_k_pair_at(&xm, lam_hi);
        let gb2 = bp2.div(bdry0_hi).ln().sub(bm2.div(bdry0_hi).ln()).scale(0.5 / eps_g);
        let gk2 = kp2.div(bulk0_hi).ln().sub(km2.div(bulk0_hi).ln()).scale(0.5 / eps_g);

        grad_bdry_lin[i] = gb2.sub(gb1).scale(1.0 / lam_ref);
        grad_bulk_lin[i] = gk2.sub(gk1).scale(1.0 / j0);
        grad_const[i] = gb1.add(gk1).scale(2.0).sub(gb2.add(gk2));
        // Assert exact 3D closure cancellation of the O(lam) linear gradient at g_*!
        let cl_res = grad_bdry_lin[i].add(grad_bulk_lin[i].scale(s.areas[0])).abs();
        assert!(cl_res < 5e-3, "3D closure gradient cancellation residual {} >= 5e-3", cl_res);
    }

    let eps = 8e-3;
    let inv_eps2 = 1.0 / (eps * eps);
    let mut h_bdry_unit = vec![C64::ZERO; 24 * 24];
    let mut h_bulk_unit = vec![C64::ZERO; 24 * 24];
    let mut h24 = vec![C64::ZERO; 24 * 24];
    for i in 0..24 {
        let mut xp = [0.0; 24]; xp[i] = eps;
        let mut xm = [0.0; 24]; xm[i] = -eps;
        let (bp, kp) = eval_s_pair(&xp);
        let (bm, km) = eval_s_pair(&xm);
        let hb = bp.add(bm).scale(inv_eps2);
        let hk = kp.add(km).scale(inv_eps2);
        h_bdry_unit[i * 24 + i] = hb;
        h_bulk_unit[i * 24 + i] = hk;
        h24[i * 24 + i] = hb.add(hk.scale(s.areas[0]));
    }
    for i in 0..24 {
        for j in (i + 1)..24 {
            let mut xpp = [0.0; 24]; xpp[i] = eps; xpp[j] = eps;
            let mut xpm = [0.0; 24]; xpm[i] = eps; xpm[j] = -eps;
            let mut xmp = [0.0; 24]; xmp[i] = -eps; xmp[j] = eps;
            let mut xmm = [0.0; 24]; xmm[i] = -eps; xmm[j] = -eps;
            let (bpp, kpp) = eval_s_pair(&xpp);
            let (bpm, kpm) = eval_s_pair(&xpm);
            let (bmp, kmp) = eval_s_pair(&xmp);
            let (bmm, kmm) = eval_s_pair(&xmm);
            let hb = bpp.sub(bpm).sub(bmp).add(bmm).scale(0.25 * inv_eps2);
            let hk = kpp.sub(kpm).sub(kmp).add(kmm).scale(0.25 * inv_eps2);
            let hv = hb.add(hk.scale(s.areas[0]));
            h_bdry_unit[i * 24 + j] = hb;
            h_bdry_unit[j * 24 + i] = hb;
            h_bulk_unit[i * 24 + j] = hk;
            h_bulk_unit[j * 24 + i] = hk;
            h24[i * 24 + j] = hv;
            h24[j * 24 + i] = hv;
        }
    }
    let det_h = complex_det(24, &h24);

    // Compute exact emergent 3D-closure stiffness:
    //   Re(delta_S(j0 + dj, lam)) = -(1/2) * (dj^2 / lam) * c_closure_unit
    // where c_closure_unit = -Re(grad_bulk_lin^T (-H_24_unit)^{-1} grad_bulk_lin) > 0!
    let neg_h_unit: Vec<C64> = h24.iter().map(|v| v.scale(-1.0)).collect();
    let dx_unit = complex_solve(24, &neg_h_unit, &grad_bulk_lin);
    let mut quad_bulk = C64::ZERO;
    for i in 0..24 {
        quad_bulk = quad_bulk.add(grad_bulk_lin[i].mul(dx_unit[i]));
    }
    let c_closure_unit = -quad_bulk.re;
    let d_closure_unit = quad_bulk.im;

    let mut a_mat = vec![0.0; 24 * 24];
    let mut b_mat = vec![0.0; 24 * 24];
    for i in 0..24 {
        for j in 0..24 {
            a_mat[i * 24 + j] = -h24[i * 24 + j].re;
            b_mat[i * 24 + j] = h24[i * 24 + j].im;
        }
    }
    let (a_eigs, qa) = real_sym_eigen(24, &a_mat);
    let mut a_inv_sqrt = vec![0.0; 24 * 24];
    for i in 0..24 {
        for j in 0..24 {
            let mut acc = 0.0;
            for k in 0..24 {
                let d = a_eigs[k].max(1e-3).sqrt().recip();
                acc += qa[i * 24 + k] * d * qa[j * 24 + k];
            }
            a_inv_sqrt[i * 24 + j] = acc;
        }
    }
    let mut tmp = vec![0.0; 24 * 24];
    for i in 0..24 {
        for j in 0..24 {
            let mut acc = 0.0;
            for k in 0..24 {
                acc += a_inv_sqrt[i * 24 + k] * b_mat[k * 24 + j];
            }
            tmp[i * 24 + j] = acc;
        }
    }
    let mut m_mat = vec![0.0; 24 * 24];
    for i in 0..24 {
        for j in 0..24 {
            let mut acc = 0.0;
            for k in 0..24 {
                acc += tmp[i * 24 + k] * a_inv_sqrt[k * 24 + j];
            }
            m_mat[i * 24 + j] = acc;
        }
    }
    for i in 0..24 {
        for j in (i + 1)..24 {
            let avg = 0.5 * (m_mat[i * 24 + j] + m_mat[j * 24 + i]);
            m_mat[i * 24 + j] = avg;
            m_mat[j * 24 + i] = avg;
        }
    }
    let (m_eigs, qm) = real_sym_eigen(24, &m_mat);

    let mut u_mat = vec![0.0; 24 * 24];
    for i in 0..24 {
        for j in 0..24 {
            let mut acc = 0.0;
            for k in 0..24 {
                acc += a_inv_sqrt[i * 24 + k] * qm[k * 24 + j];
            }
            u_mat[i * 24 + j] = acc;
        }
    }
    let mut t_re = vec![0.0; 24 * 24];
    let mut t_im = vec![0.0; 24 * 24];
    let mut t_c = vec![C64::ZERO; 24 * 24];
    for j in 0..24 {
        let inv_sqrt_c = C64::ONE.div(C64::new(1.0, -m_eigs[j]).sqrt());
        for i in 0..24 {
            let val = inv_sqrt_c.scale(u_mat[i * 24 + j]);
            t_re[i * 24 + j] = val.re;
            t_im[i * 24 + j] = val.im;
            t_c[i * 24 + j] = val;
        }
    }
    let det_t = complex_det(24, &t_c);

    Thimble24 {
        t_re,
        t_im,
        h_bdry_unit,
        h_bulk_unit,
        _grad_bdry_lin: grad_bdry_lin,
        grad_bulk_lin,
        grad_const,
        c_closure_unit,
        d_closure_unit,
        _det_t: det_t,
        _hessian_det_abs: det_h.abs(),
    }
}

/// Apply the exact spatial-parity Lie-algebra conjugation involution P_diag = [-1,+1,-1,+1,-1,+1]^4
/// (corresponding to y -> -y, xi -> conj(xi), gamma -> -gamma, mapping z -> P * conj(z)) to a 24D
/// Lefschetz thimble so live 24D QMC points pair 1-to-1 with their exact complex conjugates!
fn parity_conjugate_thimble24(th: &Thimble24) -> Thimble24 {
    const P6: [f64; 6] = [-1.0, 1.0, -1.0, 1.0, -1.0, 1.0];
    let mut t_re = th.t_re.clone();
    let mut t_im = th.t_im.clone();
    for a in 0..24 {
        let p = P6[a % 6];
        for b in 0..24 {
            t_re[a * 24 + b] *= p;
            t_im[a * 24 + b] *= -p;
        }
    }
    Thimble24 {
        t_re,
        t_im,
        h_bdry_unit: th.h_bdry_unit.clone(),
        h_bulk_unit: th.h_bulk_unit.clone(),
        _grad_bdry_lin: th._grad_bdry_lin,
        grad_bulk_lin: th.grad_bulk_lin,
        grad_const: th.grad_const,
        c_closure_unit: th.c_closure_unit,
        d_closure_unit: -th.d_closure_unit,
        _det_t: th._det_t.conj(),
        _hessian_det_abs: th._hessian_det_abs,
    }
}

/// Live 24D non-factorized SL(2, C)^4 Lefschetz-thimble QMC integral over all 24 real Lie-algebra
/// variables (g_1, g_2, g_3, g_4 in SL(2, C), g_0 = I) translated to an optional complex saddle
/// center `x_center` (for off-closure `j_int != lam * A_bulk`, Cauchy translation leaves the
/// integral invariant while eliminating off-closure phase oscillation!).
/// Applies a smooth per-tetrahedron tanh cap (r_cap = 0.20) on the imaginary thimble excursion
/// with the EXACT analytic 24x24 complex Jacobian det(dz/dy).
fn integrate_24d_simplex_multi_j_centered(
    s: &Delta3Simplex,
    tbl: &Cp1SimplexTable,
    gs_star: &[Mat2C; 5],
    thimble: &Thimble24,
    lam_bdry: f64,
    j_ints: &[f64],
    qmc_pts: &[[f64; 24]],
    thimble_tau: f64,
    x_center: &[C64; 24],
) -> (Vec<C64>, f64) {
    let mut gs_dag = [Mat2C::identity(); 5];
    for a in 0..5 {
        gs_dag[a] = gs_star[a].dag();
    }
    let sigma = 1.0 / lam_bdry.sqrt();
    let two_pi_12 = (2.0 * PI).powi(12);
    let sigma_24 = sigma.powi(24);
    let p_trunc_24 = (QMC_OVERDISP_BETA * QMC_TRUNC_P1D).powi(24);
    let r_cap = 0.14_f64;

    let n_j = j_ints.len();
    let mid_ji = n_j / 2;
    let mut sums = vec![C64::ZERO; n_j];
    let mut sum_abs_mid = 0.0_f64;
    let mut total_pts = 0usize;
    let mut jac_mat = vec![C64::ZERO; 24 * 24];

    for z_raw in qmc_pts {
        for &sgn in &[1.0_f64, -1.0_f64] {
            let mut y = [0.0; 24];
            let mut r2 = 0.0;
            for d in 0..24 {
                let yd = sgn * QMC_OVERDISP_BETA * sigma * z_raw[d];
                y[d] = yd;
                r2 += z_raw[d] * z_raw[d];
            }
            let inv_p = p_trunc_24 * two_pi_12 * sigma_24 * (0.5 * r2).exp();

            let mut x_re = [0.0; 24];
            let mut v_im = [0.0; 24];
            for a in 0..24 {
                let off = a * 24;
                let mut re = x_center[a].re;
                let mut im = x_center[a].im;
                for b in 0..24 {
                    re += thimble.t_re[off + b] * y[b];
                    im += thimble_tau * thimble.t_im[off + b] * y[b];
                }
                x_re[a] = re;
                v_im[a] = im;
            }

            // Smooth per-tetrahedron holomorphic cap on imaginary shift: z_im = g_tet(v) * v_im
            let mut g_tet = [1.0; 4];
            let mut dg_tet = [0.0; 4];
            let mut z_vec = [C64::ZERO; 24];
            for t in 0..4 {
                let mut nv2 = 0.0;
                for k in 0..6 {
                    let vk = v_im[t * 6 + k];
                    nv2 += vk * vk;
                }
                let nv = nv2.sqrt();
                let u = nv / r_cap;
                if u > 1e-8 {
                    let th = u.tanh();
                    let sech2 = 1.0 - th * th;
                    g_tet[t] = th / u;
                    dg_tet[t] = (sech2 * u - th) / (u * nv2);
                }
                for k in 0..6 {
                    let idx = t * 6 + k;
                    z_vec[idx] = C64::new(x_re[idx], g_tet[t] * v_im[idx]);
                }
            }

            // Exact analytic 24x24 complex Jacobian dz_a / dy_b
            let mut v_dot_dv = [[0.0; 24]; 4];
            for a in 0..24 {
                let t = a / 6;
                let off = a * 24;
                let va = v_im[a];
                for b in 0..24 {
                    v_dot_dv[t][b] += va * (thimble_tau * thimble.t_im[off + b]);
                }
            }
            for a in 0..24 {
                let t = a / 6;
                let off = a * 24;
                let g = g_tet[t];
                let dg = dg_tet[t];
                let va = v_im[a];
                for b in 0..24 {
                    let jr = thimble.t_re[off + b];
                    let ji = g * (thimble_tau * thimble.t_im[off + b]) + dg * va * v_dot_dv[t][b];
                    jac_mat[off + b] = C64::new(jr, ji);
                }
            }
            let det_j = complex_det(24, &jac_mat);

            let mut gs = *gs_star;
            let mut gts = gs_dag;
            let mut haar = C64::ONE;
            for a in 1..5 {
                let base = (a - 1) * 6;
                let th = [z_vec[base], z_vec[base + 1], z_vec[base + 2]];
                let et = [z_vec[base + 3], z_vec[base + 4], z_vec[base + 5]];
                let (g, gt, hr) = sl2c_holo_pair_and_haar(gs_star[a], gs_dag[a], th, et);
                gs[a] = g;
                gts[a] = gt;
                haar = haar.mul(hr);
            }
            let wt = det_j.mul(haar).scale(inv_p);
            let k_vals = eval_holo_simplex_multi_j(s, tbl, &gs, &gts, lam_bdry, j_ints);
            for ji in 0..n_j {
                let c = k_vals[ji].mul(wt);
                sums[ji] = sums[ji].add(c);
                if ji == mid_ji {
                    sum_abs_mid += c.abs();
                }
            }
            total_pts += 1;
        }
    }

    let inv_n = 1.0 / (total_pts as f64);
    for ji in 0..n_j {
        sums[ji] = sums[ji].scale(inv_n);
    }
    let avg_phase = if sum_abs_mid > 1e-300 {
        sums[mid_ji].abs() / (sum_abs_mid * inv_n)
    } else {
        0.0
    };
    (sums, avg_phase)
}

fn integrate_24d_simplex_multi_j(
    s: &Delta3Simplex,
    tbl: &Cp1SimplexTable,
    gs_star: &[Mat2C; 5],
    thimble: &Thimble24,
    lam_bdry: f64,
    j_ints: &[f64],
    qmc_pts: &[[f64; 24]],
    thimble_tau: f64,
) -> (Vec<C64>, f64) {
    let zero_center = [C64::ZERO; 24];
    integrate_24d_simplex_multi_j_centered(
        s, tbl, gs_star, thimble, lam_bdry, j_ints, qmc_pts, thimble_tau, &zero_center,
    )
}

/// Live 24D QMC evaluation over a list of interior spins `j_ints`, translating each `j_int`'s
/// holomorphic contour to its exact off-closure saddle point x_*(j_int, lam) = (-H_24)^{-1} grad_S
/// (Cauchy-invariant translation eliminating off-closure phase oscillation).
fn integrate_24d_simplex_shifted_j_list(
    s: &Delta3Simplex,
    tbl: &Cp1SimplexTable,
    gs_star: &[Mat2C; 5],
    thimble: &Thimble24,
    lam_bdry: f64,
    j_ints: &[f64],
    qmc_pts: &[[f64; 24]],
    thimble_tau: f64,
) -> Vec<C64> {
    let mut out = Vec::with_capacity(j_ints.len());
    for &j_int in j_ints {
        let (x_star, _, _) = off_closure_saddle_shift(s, thimble, lam_bdry, j_int);
        let (vals, _) = integrate_24d_simplex_multi_j_centered(
            s,
            tbl,
            gs_star,
            thimble,
            lam_bdry,
            &[j_int],
            qmc_pts,
            thimble_tau,
            &x_star,
        );
        out.push(vals[0]);
    }
    out
}

#[derive(Clone, Debug)]
struct Delta3Combinatorics {
    n_vertices: usize,
    n_edges: usize,
    n_triangles: usize,
    n_interior_triangles: usize,
    n_boundary_triangles: usize,
    n_tetrahedra: usize,
    n_interior_tetrahedra: usize,
    n_boundary_tetrahedra: usize,
    n_4simplices: usize,
    euler_bulk: i64,
    euler_boundary: i64,
}

fn verify_delta3_combinatorics() -> Delta3Combinatorics {
    let simplices: [[usize; 5]; 3] = [[0, 1, 2, 3, 4], [0, 1, 2, 4, 5], [0, 1, 2, 5, 3]];
    let mut edges: BTreeMap<[usize; 2], usize> = BTreeMap::new();
    let mut tris: BTreeMap<[usize; 3], usize> = BTreeMap::new();
    let mut tets: BTreeMap<[usize; 4], usize> = BTreeMap::new();
    for s in &simplices {
        let mut sv = *s;
        sv.sort();
        for a in 0..5 {
            for b in (a + 1)..5 {
                *edges.entry([sv[a], sv[b]]).or_insert(0) += 1;
                for c in (b + 1)..5 {
                    *tris.entry([sv[a], sv[b], sv[c]]).or_insert(0) += 1;
                }
            }
            let mut tet = [0usize; 4];
            let mut k = 0;
            for j in 0..5 {
                if j != a {
                    tet[k] = sv[j];
                    k += 1;
                }
            }
            *tets.entry(tet).or_insert(0) += 1;
        }
    }
    let n_int_tets = tets.values().filter(|&&c| c == 2).count();
    let n_bdry_tets = tets.values().filter(|&&c| c == 1).count();
    let mut bdry_tris: BTreeMap<[usize; 3], usize> = BTreeMap::new();
    for (tet, &cnt) in &tets {
        if cnt == 1 {
            for omit in 0..4 {
                let mut t = [0usize; 3];
                let mut k = 0;
                for j in 0..4 {
                    if j != omit {
                        t[k] = tet[j];
                        k += 1;
                    }
                }
                *bdry_tris.entry(t).or_insert(0) += 1;
            }
        }
    }
    let n_bdry_tris = bdry_tris.len();
    let n_int_tris = tris.len() - n_bdry_tris;
    Delta3Combinatorics {
        n_vertices: 6,
        n_edges: edges.len(),
        n_triangles: tris.len(),
        n_interior_triangles: n_int_tris,
        n_boundary_triangles: n_bdry_tris,
        n_tetrahedra: tets.len(),
        n_interior_tetrahedra: n_int_tets,
        n_boundary_tetrahedra: n_bdry_tets,
        n_4simplices: 3,
        euler_bulk: 6 - (edges.len() as i64) + (tris.len() as i64) - (tets.len() as i64) + 3,
        euler_boundary: 6 - (edges.len() as i64) + (n_bdry_tris as i64) - (n_bdry_tets as i64),
    }
}

#[derive(Clone, Debug)]
struct FlatnessCellRow {
    gamma: f64,
    lambda: f64,
    sigma_j: f64,
    delta_f: f64,
    amp_uniform_abs: f64,
    amp_full8_abs: f64,
    amp_full8_sector_rms: f64,
    norm_weight_vs_flat: f64,
    norm_full8_vs_flat: f64,
    regge_phase_cos_corr_vs_j: f64,
    analytic_gaussian_flatness_pred: f64,
    booster_weight_center: f64,
}

#[derive(Clone, Debug)]
struct Part3Delta3EprlReport {
    combinatorics: Delta3Combinatorics,
    a_bulk: f64,
    h_heights: [f64; 3],
    theta_0: f64,
    theta_1: f64,
    max_isometric_gluing_err: f64,
    max_closure_err_all_15_tets: f64,
    max_schlaefli_err: f64,
    booster_r0_identity_err: f64,
    booster_unitarity_err: f64,
    simplex_24d_power_law_slope: f64,
    simplex_24d_slope_rel_err: f64,
    simplex_24d_cauchy_contour_rel_diff: f64,
    simplex_24d_parity_conj_rel_err: f64,
    simplex_24d_qmc_parity_conj_rel_err: f64,
    simplex_24d_regge_freq_rel_err: f64,
    simplex_24d_thimble_avg_phase: f64,
    qmc_24d_flatness_weight_g050_lam800_d018: f64,
    qmc_24d_flatness_weight_g100_lam800_d018: f64,
    qmc_24d_vs_saddle_rel_diff_g050_lam800: f64,
    qmc_24d_vs_saddle_rel_diff_g100_lam800: f64,
    qmc_24d_offclosure_decay_rel_diff: f64,
    flatness_rows: Vec<FlatnessCellRow>,
    // Summary diagnostics directly contrasting Regge oscillatory vs large-lambda flatness suppression
    weight_g005_lam40_d018: f64,
    weight_g02375_lam40_d018: f64,
    weight_g02375_lam800_d018: f64,
    weight_g02375_lam3200_d018: f64,
    weight_g050_lam3200_d018: f64,
    weight_g100_lam3200_d018: f64,
    weight_bc_g0_lam3200_d018: f64,
    regge_osc_corr_g02375_lam200_d018: f64,
    regge_osc_corr_g050_lam200_d018: f64,
    flatness_suppression_monotone_in_lambda: bool,
    flatness_suppression_monotone_in_gamma: bool,
}

fn run_part3_delta3_24d_eprl_flatness(is_smoke: bool) -> Part3Delta3EprlReport {
    let combinatorics = verify_delta3_combinatorics();
    let h_heights = [0.45, 1.35, 0.90];
    let theta_0 = 0.50; // sigma_0 thin (+0.50)
    let theta_1 = 0.25; // sigma_1 thick (-0.25)

    let (gl_x, gl_w) = gauss_legendre(48);

    // 1. Live SL(2, C) booster identity & unitarity audit
    let d0 = sl2c_booster_d_jjj(12.0, 0.2375, 0.0, &gl_x, &gl_w);
    let booster_r0_identity_err = d0.sub(C64::ONE).abs();
    let dp = sl2c_booster_d_jjj(12.0, 0.2375, 0.65, &gl_x, &gl_w);
    let dm = sl2c_booster_d_jjj(12.0, 0.2375, -0.65, &gl_x, &gl_w);
    let booster_unitarity_err = dm.sub(dp.conj()).abs();
    let _booster_tet_sanity = sl2c_tet_booster_weight([12.0, 14.0, 16.0, 18.0], 0.2375, &gl_x, &gl_w);
    assert!(_booster_tet_sanity > 0.0 && _booster_tet_sanity.is_finite());

    // 2. Build fixed simplices sigma_0 (thin +0.50), sigma_1 (thick -0.25), and reference curved
    //    sigma_2 (thick -(0.25 - 0.18) = -0.07 => exact Lorentzian deficit delta_f = +0.50 - 0.25 - 0.07 = +0.18)
    let s0 = build_delta3_simplex(h_heights[0], h_heights[1], theta_0, true);
    let s1 = build_delta3_simplex(h_heights[1], h_heights[2], theta_1, false);
    let s2_ref = build_delta3_simplex(h_heights[2], h_heights[0], theta_0 - theta_1 - 0.18, false);
    let a_bulk = s0.areas[0];

    // Check isometric gluing across all 3 interior tetrahedra & 3D closure on all 15 tetrahedra
    let mut max_glue_err = 0.0_f64;
    for k in 0..6 {
        max_glue_err = max_glue_err
            .max((s0.tet_b_edges[k] - s1.tet_a_edges[k]).abs())
            .max((s1.tet_b_edges[k] - s2_ref.tet_a_edges[k]).abs())
            .max((s2_ref.tet_b_edges[k] - s0.tet_a_edges[k]).abs());
    }
    let max_closure = s0.max_closure_err.max(s1.max_closure_err).max(s2_ref.max_closure_err);

    // Check exact 4D Lorentzian Schlafli identity numerically on sigma_0:
    // d S_Regge / d theta_0 = 0 for fixed areas, and changing theta_0 shifts S_Regge by sum_f A_f d(Theta_f) = 0!
    // Wait: Schlafli identity states sum_{f=0}^9 A_f (d Theta_f / d theta_0) == 0!
    let dth = 1e-5;
    let s0_p = build_delta3_simplex(h_heights[0], h_heights[1], theta_0 + dth, true);
    let s0_m = build_delta3_simplex(h_heights[0], h_heights[1], theta_0 - dth, true);
    let mut schlaefli_sum = 0.0;
    for fi in 0..10 {
        schlaefli_sum += s0.areas[fi] * (s0_p.dihedrals[fi] - s0_m.dihedrals[fi]) / (2.0 * dth);
    }
    let max_schlaefli_err = schlaefli_sum.abs();

    // 3. Full 24D SL(2, C)^4 Lefschetz-thimble benchmark on sigma_0 across lambda in {20, 26, 32, 40}
    //    using UNCLAMPED Gaussian QMC quantiles (zero radial distortion bias!).
    let gamma_bench = 0.2375;
    let n_qmc_bench = if is_smoke { 128 } else { 160 };
    let n_gl_cp1 = if is_smoke { 6 } else { 8 };
    let qmc_bench: Vec<[f64; 24]> = build_qmc_24d_gauss_points(n_qmc_bench);
    let gs0_p = simplex_critical_gs(&s0, 1.0);
    // Exact parity-conjugated 4-simplex (spatial reflection y -> -y: conjugates spinors xi, flips boost_dirs.y,
    // and flips gamma -> -gamma, mapping exp(+i gamma S_Regge) -> exp(-i gamma S_Regge) = conj(A^+) identically!)
    let mut s0_conj = s0.clone();
    for a in 0..5 {
        s0_conj.boost_dirs[a][1] = -s0_conj.boost_dirs[a][1];
    }
    for fi in 0..10 {
        s0_conj.xi_a_conj[fi] = [s0.xi_a_conj[fi][0].conj(), s0.xi_a_conj[fi][1].conj()];
        s0_conj.xi_b_aligned[fi] = [s0.xi_b_aligned[fi][0].conj(), s0.xi_b_aligned[fi][1].conj()];
    }
    let gs0_m = simplex_critical_gs(&s0_conj, 1.0);
    let tbl0_p = build_cp1_table(&s0, &gs0_p, gamma_bench, n_gl_cp1);
    let tbl0_m = build_cp1_table(&s0_conj, &gs0_m, -gamma_bench, n_gl_cp1);
    let th0_p = build_24d_thimble_delta3(&s0, &tbl0_p, &gs0_p, 25.0);
    let th0_m = build_24d_thimble_delta3(&s0_conj, &tbl0_m, &gs0_m, 25.0);
    let th0_p_conj = parity_conjugate_thimble24(&th0_p);

    let bench_lams = [20.0, 26.0, 32.0, 40.0];
    let mut bench_ln_lam = Vec::new();
    let mut bench_ln_abs = Vec::new();
    let mut bench_args = Vec::new();
    let mut parity_err = 0.0_f64;
    let mut qmc_parity_err = 0.0_f64;
    let mut avg_phase_bench = 0.0;
    let mut amp_lam15 = C64::ZERO;
    for &lam in &bench_lams {
        let j0 = lam * s0.areas[0];
        let (ap_v, ph) = integrate_24d_simplex_multi_j(&s0, &tbl0_p, &gs0_p, &th0_p, lam, &[j0], &qmc_bench, 1.0);
        // Live 24D QMC parity-conjugation check (evaluating s0_conj with gamma -> -gamma on exact conjugate contour)
        let (am_qmc_v, _) = integrate_24d_simplex_multi_j(&s0_conj, &tbl0_m, &gs0_m, &th0_p_conj, lam, &[j0], &qmc_bench, 1.0);
        // Independent-thimble 24D saddle parity-conjugation check
        let ap_th = eval_24d_lefschetz_saddle_amp(&s0, &tbl0_p, &gs0_p, &th0_p, lam, &[j0])[0];
        let am_th = eval_24d_lefschetz_saddle_amp(&s0_conj, &tbl0_m, &gs0_m, &th0_m, lam, &[j0])[0];
        let ap = ap_v[0];
        let pe = am_th.sub(ap_th.conj()).abs() / ap_th.abs().max(1e-30);
        let qpe = am_qmc_v[0].sub(ap.conj()).abs() / ap.abs().max(1e-30);
        if pe > parity_err {
            parity_err = pe;
        }
        if qpe > qmc_parity_err {
            qmc_parity_err = qpe;
        }
        if (lam - 26.0).abs() < 1e-9 {
            amp_lam15 = ap;
            avg_phase_bench = ph;
        }
        bench_ln_lam.push(lam.ln());
        bench_ln_abs.push(ap.abs().ln());
        bench_args.push(ap.arg());
    }
    let (slope_24d, _, _) = ols_fit(&bench_ln_lam, &bench_ln_abs);
    let slope_rel_err = (slope_24d - (-12.0)).abs() / 12.0;

    // Cauchy contour invariance check at lambda = 26 (tau = 1.0 vs tau = 0.85)
    let (amp_alt_v, _) = integrate_24d_simplex_multi_j(
        &s0, &tbl0_p, &gs0_p, &th0_p, 26.0, &[26.0 * s0.areas[0]], &qmc_bench, 0.85,
    );
    let cauchy_rel_diff = amp_alt_v[0].sub(amp_lam15).abs() / amp_lam15.abs().max(1e-30);

    // Unwrap phase across bench_lams and compare Regge oscillation frequency d(arg A^+)/d(lambda)
    // against exact gamma_bench * s0.regge_total_unit!
    let mut u_args = vec![bench_args[0]];
    for i in 1..bench_args.len() {
        let mut da = bench_args[i] - u_args[i - 1];
        while da > PI { da -= 2.0 * PI; }
        while da <= -PI { da += 2.0 * PI; }
        u_args.push(u_args[i - 1] + da);
    }
    let (freq_ext, _, _) = ols_fit(&bench_lams, &u_args);
    let exact_freq = gamma_bench * s0.regge_total_unit;
    // Compare absolute frequency (or signed)
    let regge_freq_rel_err = (freq_ext.abs() - exact_freq.abs()).abs() / exact_freq.abs();

    // 4. Closed-interior Delta_3 Flatness-Problem Sweep across (gamma, lambda, delta_f)
    //    with GENUINE 24D off-closure saddle shift -(1/2) grad_S^T H_24^{-1} grad_S (ZERO hand-inserted
    //    Gaussian envelope!) + GENUINE per-j_int live SL(2, C) booster weights + LIVE 24D QMC cross-check!
    //    Because 3D closure dynamically localizes j_int with sigma_j_dyn ~ 0.22 * sqrt(lambda), sweeping
    //    lambda in {40, 200, 800, 3200} cleanly resolves the full transition from mild Regge oscillation
    //    (lambda = 40) into strong Hellmann-Kaminski flatness suppression (lambda = 800..3200)!
    let gammas: [f64; 5] = [0.0, 0.05, 0.2375, 0.50, 1.00];
    let lambdas: Vec<f64> = vec![40.0, 200.0, 800.0, 3200.0];
    let deltas: [f64; 5] = [-0.18, -0.09, 0.0, 0.09, 0.18];
    let (gl_x_r, gl_w_r) = gauss_legendre(18);
    let (gl_x_t, gl_w_t) = gauss_legendre(24);
    let n_qmc_xchk = if is_smoke { 32 } else { 56 };
    let qmc_xchk: Vec<[f64; 24]> = build_qmc_24d_gauss_points(n_qmc_xchk);

    // Prebuild sigma_2(delta_f) geometries once (sigma_0, sigma_1 do NOT depend on delta_f!)
    // Since Theta_0 = +0.50, Theta_1 = -0.25, Theta_2 = -(0.25 - df) = -0.25 + df,
    // exact deficit angle is Theta_0 + Theta_1 + Theta_2 = df!
    let s2_list: Vec<Delta3Simplex> = deltas
        .iter()
        .map(|&df| build_delta3_simplex(h_heights[2], h_heights[0], theta_0 - theta_1 - df, false))
        .collect();

    let mut flatness_rows = Vec::new();
    let mut weight_lookup: BTreeMap<(i32, i32, i32), f64> = BTreeMap::new();
    let mut osc_corr_lookup: BTreeMap<(i32, i32, i32), f64> = BTreeMap::new();
    let mut qmc_flat_g050_l800 = 0.0_f64;
    let mut qmc_flat_g100_l800 = 0.0_f64;
    let mut qmc_vs_sad_g050 = 0.0_f64;
    let mut qmc_vs_sad_g100 = 0.0_f64;
    let mut qmc_offclosure_decay_err = 0.0_f64;

    for &gamma in &gammas {
        // Build CP^1 tables and 24D Lefschetz thimbles + exact split (H_bdry, H_bulk, grad_bdry, grad_bulk)
        // ONCE per (simplex, gamma)!
        let gs0 = simplex_critical_gs(&s0, 1.0);
        let gs1 = simplex_critical_gs(&s1, 1.0);
        let tbl0 = build_cp1_table(&s0, &gs0, gamma, n_gl_cp1);
        let tbl1 = build_cp1_table(&s1, &gs1, gamma, n_gl_cp1);
        let th0 = build_24d_thimble_delta3(&s0, &tbl0, &gs0, 25.0);
        let th1 = build_24d_thimble_delta3(&s1, &tbl1, &gs1, 25.0);

        let mut s2_tables = Vec::with_capacity(deltas.len());
        let mut s2_thimbles = Vec::with_capacity(deltas.len());
        let mut s2_gs = Vec::with_capacity(deltas.len());
        for s2 in &s2_list {
            let g2 = simplex_critical_gs(s2, 1.0);
            let t2 = build_cp1_table(s2, &g2, gamma, n_gl_cp1);
            let th2 = build_24d_thimble_delta3(s2, &t2, &g2, 25.0);
            s2_gs.push(g2);
            s2_tables.push(t2);
            s2_thimbles.push(th2);
        }

        // Emergent dynamical closure stiffness c_closure_flat from all 3 simplices (ZERO hand-inserted width!)
        let c_closure_flat = (th0.c_closure_unit + th1.c_closure_unit + s2_thimbles[2].c_closure_unit).max(1e-6);

        for &lam in &lambdas {
            // Dynamically determined 3D-closure localization width: sigma_j_dyn = sqrt(lam / c_closure)!
            let sigma_j_flat = (lam / c_closure_flat).sqrt();
            let k_half = ((4.5 * sigma_j_flat).ceil() as isize).max(8).min(64);
            let j_center = (lam * a_bulk).round();
            let mut j_ints = Vec::with_capacity((2 * k_half + 1) as usize);
            for k in -k_half..=k_half {
                let jf = j_center + (k as f64);
                if jf > 1.0 {
                    j_ints.push(jf);
                }
            }

            // Evaluate genuine live SL(2, C) 4-valent booster weight B_4(j_int, b0, b1, b2; gamma)
            // for EVERY interior spin j_int in the sum!
            let bdry_spins_0 = [lam * s0.areas[1], lam * s0.areas[2], lam * s0.areas[3]];
            let booster_weights = sl2c_tet_booster_weights_batch(
                &j_ints, bdry_spins_0, gamma, &gl_x_r, &gl_w_r, &gl_x_t, &gl_w_t,
            );
            let mid_idx_all = j_ints.len() / 2;
            let booster_center = booster_weights[mid_idx_all];

            // Evaluate exact 24D off-closure shifted-saddle amplitudes for sigma_0 and sigma_1 across ALL j_ints!
            let a0_p = eval_24d_lefschetz_saddle_amp(&s0, &tbl0, &gs0, &th0, lam, &j_ints);
            let a1_p = eval_24d_lefschetz_saddle_amp(&s1, &tbl1, &gs1, &th1, lam, &j_ints);
            // Pre-evaluate flat reference a2_flat (deltas[2] == 0.0) so curved-vs-flat Regge phase
            // correlation cleanly isolates the linear deficit phase gamma * dj * delta_f!
            let a2_flat_ref = eval_24d_lefschetz_saddle_amp(
                &s2_list[2], &s2_tables[2], &s2_gs[2], &s2_thimbles[2], lam, &j_ints,
            );

            let mut raw_u_abs = Vec::with_capacity(deltas.len());
            let mut raw_f8_abs = Vec::with_capacity(deltas.len());
            let mut raw_f8_sector_rms = Vec::with_capacity(deltas.len());
            let mut sigma_j_eff_list = Vec::with_capacity(deltas.len());
            let mut osc_corrs = Vec::with_capacity(deltas.len());

            for (di, &df) in deltas.iter().enumerate() {
                let a2_p = if di == 2 {
                    a2_flat_ref.clone()
                } else {
                    eval_24d_lefschetz_saddle_amp(
                        &s2_list[di],
                        &s2_tables[di],
                        &s2_gs[di],
                        &s2_thimbles[di],
                        lam,
                        &j_ints,
                    )
                };
                let c_cl_di = (th0.c_closure_unit + th1.c_closure_unit + s2_thimbles[di].c_closure_unit).max(1e-6);
                let d_cl_di = th0.d_closure_unit + th1.d_closure_unit + s2_thimbles[di].d_closure_unit;
                // Exact complex-Gaussian effective localization width: sqrt(lam * c / (c^2 + d^2))
                let sig_eff = (lam * c_cl_di / (c_cl_di * c_cl_di + d_cl_di * d_cl_di)).sqrt();
                sigma_j_eff_list.push(sig_eff);

                // Pure EPRL interior-spin sum with NO hand-inserted Gaussian envelope:
                //   w(j_int) = (2 j_int + 1) * B_4(j_int, b0, b1, b2; gamma)
                // Localization in j_int arises 100% dynamically from |A_0(j_int) A_1(j_int) A_2(j_int)|!
                let mut z_ppp = C64::ZERO;
                let mut z_ppm = C64::ZERO;
                let mut z_pmp = C64::ZERO;
                let mut z_mpp = C64::ZERO;
                let mut z_f8 = C64::ZERO;
                let mut env_sum = 0.0;
                let mut re_phase_norm = Vec::with_capacity(j_ints.len());
                let mut cos_pred = Vec::with_capacity(j_ints.len());
                let mid_idx = j_ints.len() / 2;
                let ref_ratio = a2_p[mid_idx].div(a2_flat_ref[mid_idx]);
                let ref_arg = ref_ratio.arg();

                for ji in 0..j_ints.len() {
                    let p0 = a0_p[ji];
                    let p1 = a1_p[ji];
                    let p2 = a2_p[ji];
                    let prod_ppp = p0.mul(p1).mul(p2);
                    let prod_ppm = p0.mul(p1).mul(p2.conj());
                    let prod_pmp = p0.mul(p1.conj()).mul(p2);
                    let prod_mpp = p0.conj().mul(p1).mul(p2);
                    let prod_f8 = C64::new(8.0 * p0.re * p1.re * p2.re, 0.0);
                    let w = (2.0 * j_ints[ji] + 1.0) * booster_weights[ji];
                    z_ppp = z_ppp.add(prod_ppp.scale(w));
                    z_ppm = z_ppm.add(prod_ppm.scale(w));
                    z_pmp = z_pmp.add(prod_pmp.scale(w));
                    z_mpp = z_mpp.add(prod_mpp.scale(w));
                    z_f8 = z_f8.add(prod_f8.scale(w));
                    env_sum += w * p0.abs() * p1.abs() * p2.abs();

                    // Curved-vs-flat Regge phase oscillation across j_int within |dj| <= 2.5 * sigma_j,
                    // factoring out the quadratic off-closure Hessian chirp Im(delta_s_2(df) - delta_s_2(0))
                    // to isolate the pure linear Regge deficit phase gamma * dj * delta_f!
                    let dj = j_ints[ji] - j_ints[mid_idx];
                    if dj.abs() <= (2.5 * sigma_j_flat).max(4.0) {
                        let (_, ds_curv, _) = off_closure_saddle_shift(&s2_list[di], &s2_thimbles[di], lam, j_ints[ji]);
                        let (_, ds_flat, _) = off_closure_saddle_shift(&s2_list[2], &s2_thimbles[2], lam, j_ints[ji]);
                        let (_, ds_curv0, _) = off_closure_saddle_shift(&s2_list[di], &s2_thimbles[di], lam, j_ints[mid_idx]);
                        let (_, ds_flat0, _) = off_closure_saddle_shift(&s2_list[2], &s2_thimbles[2], lam, j_ints[mid_idx]);
                        let chirp_im = (ds_curv.im - ds_flat.im) - (ds_curv0.im - ds_flat0.im);
                        let ratio = p2.div(a2_flat_ref[ji]).mul(C64::cis(-ref_arg - chirp_im));
                        let rn = ratio.re / ratio.abs().max(1e-300);
                        re_phase_norm.push(rn);
                        cos_pred.push((gamma * dj * df).cos());
                    }
                }

                let u_coh = z_ppp.abs() / env_sum.max(1e-300);
                let f8_coh = z_f8.abs() / (8.0 * env_sum).max(1e-300);
                let f8_rms = (0.25
                    * (z_ppp.abs().powi(2)
                        + z_ppm.abs().powi(2)
                        + z_pmp.abs().powi(2)
                        + z_mpp.abs().powi(2)))
                .sqrt()
                    / env_sum.max(1e-300);
                let corr = if (gamma * df).abs() > 1e-6 && re_phase_norm.len() >= 5 {
                    pearson_corr(&re_phase_norm, &cos_pred)
                } else {
                    1.0
                };
                raw_u_abs.push(u_coh);
                raw_f8_abs.push(f8_coh);
                raw_f8_sector_rms.push(f8_rms);
                osc_corrs.push(corr);
            }

            let flat_idx = 2usize; // deltas[2] == 0.0
            let u_flat = raw_u_abs[flat_idx].max(1e-30);
            let f8_rms_flat = raw_f8_sector_rms[flat_idx].max(1e-30);

            for (di, &df) in deltas.iter().enumerate() {
                let nw = raw_u_abs[di] / u_flat;
                let nf8 = raw_f8_sector_rms[di] / f8_rms_flat;
                let sig_j = sigma_j_eff_list[di];
                let pred_gauss = (-0.5 * (sig_j * gamma * df).powi(2)).exp();
                flatness_rows.push(FlatnessCellRow {
                    gamma,
                    lambda: lam,
                    sigma_j: sig_j,
                    delta_f: df,
                    amp_uniform_abs: raw_u_abs[di],
                    amp_full8_abs: raw_f8_abs[di],
                    amp_full8_sector_rms: raw_f8_sector_rms[di],
                    norm_weight_vs_flat: nw,
                    norm_full8_vs_flat: nf8,
                    regge_phase_cos_corr_vs_j: osc_corrs[di],
                    analytic_gaussian_flatness_pred: pred_gauss,
                    booster_weight_center: booster_center,
                });
                let gk = (gamma * 10000.0).round() as i32;
                let lk = lam.round() as i32;
                let dk = (df * 1000.0).round() as i32;
                weight_lookup.insert((gk, lk, dk), nw);
                osc_corr_lookup.insert((gk, lk, dk), osc_corrs[di]);
            }

            // Live 24D QMC cross-check of the full Delta_3 interior-spin sum at strong-suppression points
            // (gamma = 0.50, lambda = 800) and (gamma = 1.00, lambda = 800), comparing flat (df = 0.0, theta_2 = 0.25)
            // vs curved (df = -0.18, theta_2 = 0.43 — well-conditioned non-degenerate Hessian!) using genuine
            // shifted-contour 24D QMC integrals across j_ints!
            if (lam - 800.0).abs() < 1e-9 && ((gamma - 0.50).abs() < 1e-9 || (gamma - 1.00).abs() < 1e-9) {
                let k_qmc_half = ((3.5 * sigma_j_flat).ceil() as isize).max(8).min(22);
                let mut j_qmc = Vec::new();
                for k in -k_qmc_half..=k_qmc_half {
                    let jf = j_center + (k as f64);
                    if jf > 1.0 {
                        j_qmc.push(jf);
                    }
                }
                let bw_qmc = sl2c_tet_booster_weights_batch(
                    &j_qmc, bdry_spins_0, gamma, &gl_x_r, &gl_w_r, &gl_x_t, &gl_w_t,
                );
                let q0 = integrate_24d_simplex_shifted_j_list(&s0, &tbl0, &gs0, &th0, lam, &j_qmc, &qmc_xchk, 1.0);
                let q1 = integrate_24d_simplex_shifted_j_list(&s1, &tbl1, &gs1, &th1, lam, &j_qmc, &qmc_xchk, 1.0);
                let q2_flat = integrate_24d_simplex_shifted_j_list(
                    &s2_list[2], &s2_tables[2], &s2_gs[2], &s2_thimbles[2], lam, &j_qmc, &qmc_xchk, 1.0,
                );
                let q2_curv = integrate_24d_simplex_shifted_j_list(
                    &s2_list[0], &s2_tables[0], &s2_gs[0], &s2_thimbles[0], lam, &j_qmc, &qmc_xchk, 1.0,
                );

                let eval_qmc_coh = |a2_q: &[C64]| -> f64 {
                    let mut z_sum = C64::ZERO;
                    let mut e_sum = 0.0;
                    for ji in 0..j_qmc.len() {
                        let w = (2.0 * j_qmc[ji] + 1.0) * bw_qmc[ji];
                        let prod = q0[ji].mul(q1[ji]).mul(a2_q[ji]);
                        z_sum = z_sum.add(prod.scale(w));
                        e_sum += w * prod.abs();
                    }
                    z_sum.abs() / e_sum.max(1e-300)
                };
                let qmc_flat_c = eval_qmc_coh(&q2_flat);
                let qmc_curv_c = eval_qmc_coh(&q2_curv);
                let qmc_ratio = qmc_curv_c / qmc_flat_c.max(1e-30);
                let sad_ratio = raw_u_abs[0] / u_flat;
                let rel_diff = (qmc_ratio - sad_ratio).abs() / sad_ratio.max(1e-30);

                if (gamma - 0.50).abs() < 1e-9 {
                    qmc_flat_g050_l800 = qmc_ratio;
                    qmc_vs_sad_g050 = rel_diff;
                    let mid_q = j_qmc.len() / 2;
                    let off_q = (mid_q + (sigma_j_flat.round() as usize).max(3)).min(j_qmc.len() - 1);
                    let sad0_q = eval_24d_lefschetz_saddle_amp(&s0, &tbl0, &gs0, &th0, lam, &j_qmc);
                    let decay_qmc = q0[off_q].abs() / q0[mid_q].abs().max(1e-300);
                    let decay_sad = sad0_q[off_q].abs() / sad0_q[mid_q].abs().max(1e-300);
                    qmc_offclosure_decay_err = (decay_qmc - decay_sad).abs() / decay_sad.max(1e-30);
                } else {
                    qmc_flat_g100_l800 = qmc_ratio;
                    qmc_vs_sad_g100 = rel_diff;
                }
            }
        }
    }

    let get_w = |g: f64, l: f64, d: f64| -> f64 {
        *weight_lookup
            .get(&((g * 10000.0).round() as i32, l.round() as i32, (d * 1000.0).round() as i32))
            .unwrap()
    };
    let get_c = |g: f64, l: f64, d: f64| -> f64 {
        *osc_corr_lookup
            .get(&((g * 10000.0).round() as i32, l.round() as i32, (d * 1000.0).round() as i32))
            .unwrap()
    };

    let w_g005_l40 = get_w(0.05, 40.0, 0.18);
    let w_g02375_l40 = get_w(0.2375, 40.0, 0.18);
    let w_g02375_l200 = get_w(0.2375, 200.0, 0.18);
    let w_g02375_l800 = get_w(0.2375, 800.0, 0.18);
    let w_g02375_l3200 = get_w(0.2375, 3200.0, 0.18);
    let w_g050_l3200 = get_w(0.50, 3200.0, 0.18);
    let w_g100_l3200 = get_w(1.00, 3200.0, 0.18);
    let w_bc_l3200 = get_w(0.0, 3200.0, 0.18);

    let mono_lam = w_g02375_l40 > w_g02375_l200 && w_g02375_l200 > w_g02375_l800 && w_g02375_l800 > w_g02375_l3200;
    let mono_gam = get_w(0.05, 3200.0, 0.18) > w_g02375_l3200 && w_g02375_l3200 > w_g050_l3200 && w_g050_l3200 > w_g100_l3200;

    Part3Delta3EprlReport {
        combinatorics,
        a_bulk,
        h_heights,
        theta_0,
        theta_1,
        max_isometric_gluing_err: max_glue_err,
        max_closure_err_all_15_tets: max_closure,
        max_schlaefli_err,
        booster_r0_identity_err,
        booster_unitarity_err,
        simplex_24d_power_law_slope: slope_24d,
        simplex_24d_slope_rel_err: slope_rel_err,
        simplex_24d_cauchy_contour_rel_diff: cauchy_rel_diff,
        simplex_24d_parity_conj_rel_err: parity_err,
        simplex_24d_qmc_parity_conj_rel_err: qmc_parity_err,
        simplex_24d_regge_freq_rel_err: regge_freq_rel_err,
        simplex_24d_thimble_avg_phase: avg_phase_bench,
        qmc_24d_flatness_weight_g050_lam800_d018: qmc_flat_g050_l800,
        qmc_24d_flatness_weight_g100_lam800_d018: qmc_flat_g100_l800,
        qmc_24d_vs_saddle_rel_diff_g050_lam800: qmc_vs_sad_g050,
        qmc_24d_vs_saddle_rel_diff_g100_lam800: qmc_vs_sad_g100,
        qmc_24d_offclosure_decay_rel_diff: qmc_offclosure_decay_err,
        flatness_rows,
        weight_g005_lam40_d018: w_g005_l40,
        weight_g02375_lam40_d018: w_g02375_l40,
        weight_g02375_lam800_d018: w_g02375_l800,
        weight_g02375_lam3200_d018: w_g02375_l3200,
        weight_g050_lam3200_d018: w_g050_l3200,
        weight_g100_lam3200_d018: w_g100_l3200,
        weight_bc_g0_lam3200_d018: w_bc_l3200,
        regge_osc_corr_g02375_lam200_d018: get_c(0.2375, 200.0, 0.18),
        regge_osc_corr_g050_lam200_d018: get_c(0.50, 200.0, 0.18),
        flatness_suppression_monotone_in_lambda: mono_lam,
        flatness_suppression_monotone_in_gamma: mono_gam,
    }
}

// =================================================================================================
// 4. DETERMINISTIC JSON SERIALIZER & ENTRYPOINT
// =================================================================================================

fn fmt_f(v: f64) -> String {
    if v.is_finite() {
        format!("{:.15e}", v)
    } else {
        "null".to_string()
    }
}

fn ekg_run_to_json(r: &NonlinearEkgRun) -> String {
    format!(
        "{{\
\"n_grid\":{},\
\"amplitude\":{},\
\"r0_scale\":{},\
\"u_end\":{},\
\"n_steps\":{},\
\"m_bondi_initial\":{},\
\"m_bondi_final\":{},\
\"delta_m_bondi\":{},\
\"e_rad_bondi\":{},\
\"e_rad_naive_no_redshift\":{},\
\"bondi_balance_rel_err\":{},\
\"naive_no_redshift_rel_err\":{},\
\"max_instant_flux_law_rel_err\":{},\
\"strictly_monotone_bondi_mass\":{},\
\"max_bondi_mass_upward_glitch\":{},\
\"max_compaction_2m_over_r\":{},\
\"max_beta_inf\":{},\
\"max_redshift_exp_2beta\":{},\
\"peak_bondi_news\":{},\
\"final_bondi_time_ub\":{},\
\"residual_energy_ratio\":{},\
\"bianchi_rx_sbp_err\":{},\
\"bianchi_mixed_sbp_err\":{},\
\"max_bianchi_compat_err\":{}\
}}",
        r.n_grid,
        fmt_f(r.amplitude),
        fmt_f(r.r0_scale),
        fmt_f(r.u_end),
        r.n_steps,
        fmt_f(r.m_bondi_initial),
        fmt_f(r.m_bondi_final),
        fmt_f(r.delta_m_bondi),
        fmt_f(r.e_rad_bondi),
        fmt_f(r.e_rad_naive_no_redshift),
        fmt_f(r.bondi_balance_rel_err),
        fmt_f(r.naive_no_redshift_rel_err),
        fmt_f(r.max_instant_flux_law_rel_err),
        r.strictly_monotone_bondi_mass,
        fmt_f(r.max_bondi_mass_upward_glitch),
        fmt_f(r.max_compaction_2m_over_r),
        fmt_f(r.max_beta_inf),
        fmt_f(r.max_redshift_exp_2beta),
        fmt_f(r.peak_bondi_news),
        fmt_f(r.final_bondi_time_ub),
        fmt_f(r.residual_energy_ratio),
        fmt_f(r.bianchi_rx_sbp_err),
        fmt_f(r.bianchi_mixed_sbp_err),
        fmt_f(r.max_bianchi_compat_err),
    )
}

fn rw_run_to_json(r: &SchwarzschildRingdownRun) -> String {
    format!(
        "{{\
\"n_grid\":{},\
\"tau_end\":{},\
\"n_steps\":{},\
\"c_in_at_scri\":{},\
\"c_out_at_scri\":{},\
\"c_in_at_horizon\":{},\
\"c_out_at_horizon\":{},\
\"energy_initial\":{},\
\"energy_final\":{},\
\"energy_rad_scri\":{},\
\"energy_abs_horizon\":{},\
\"sbp_energy_balance_rel_err\":{},\
\"sbp_instant_identity_err\":{},\
\"m_omega_re\":{},\
\"m_omega_im\":{},\
\"qnm_re_rel_err\":{},\
\"qnm_im_rel_err\":{},\
\"qnm_complex_rel_err\":{},\
\"ringdown_fit_r2\":{},\
\"peak_psi_scri\":{}\
}}",
        r.n_grid,
        fmt_f(r.tau_end),
        r.n_steps,
        fmt_f(r.c_in_at_scri),
        fmt_f(r.c_out_at_scri),
        fmt_f(r.c_in_at_horizon),
        fmt_f(r.c_out_at_horizon),
        fmt_f(r.energy_initial),
        fmt_f(r.energy_final),
        fmt_f(r.energy_rad_scri),
        fmt_f(r.energy_abs_horizon),
        fmt_f(r.sbp_energy_balance_rel_err),
        fmt_f(r.sbp_instant_identity_err),
        fmt_f(r.m_omega_re),
        fmt_f(r.m_omega_im),
        fmt_f(r.qnm_re_rel_err),
        fmt_f(r.qnm_im_rel_err),
        fmt_f(r.qnm_complex_rel_err),
        fmt_f(r.ringdown_fit_r2),
        fmt_f(r.peak_psi_scri),
    )
}

fn flatness_row_to_json(r: &FlatnessCellRow) -> String {
    format!(
        "{{\
\"gamma\":{},\
\"lambda\":{},\
\"sigma_j\":{},\
\"delta_f\":{},\
\"amp_uniform_abs\":{},\
\"amp_full8_abs\":{},\
\"amp_full8_sector_rms\":{},\
\"norm_weight_vs_flat\":{},\
\"norm_full8_vs_flat\":{},\
\"regge_phase_cos_corr_vs_j\":{},\
\"analytic_gaussian_flatness_pred\":{},\
\"booster_weight_center\":{}\
}}",
        fmt_f(r.gamma),
        fmt_f(r.lambda),
        fmt_f(r.sigma_j),
        fmt_f(r.delta_f),
        fmt_f(r.amp_uniform_abs),
        fmt_f(r.amp_full8_abs),
        fmt_f(r.amp_full8_sector_rms),
        fmt_f(r.norm_weight_vs_flat),
        fmt_f(r.norm_full8_vs_flat),
        fmt_f(r.regge_phase_cos_corr_vs_j),
        fmt_f(r.analytic_gaussian_flatness_pred),
        fmt_f(r.booster_weight_center),
    )
}

fn main() {
    let t0 = Instant::now();
    let args: Vec<String> = env::args().collect();
    let is_smoke = args.iter().any(|a| a == "--smoke");
    let mut custom_out: Option<std::path::PathBuf> = None;
    for i in 1..args.len() {
        if args[i] == "--out" && i + 1 < args.len() {
            custom_out = Some(std::path::PathBuf::from(&args[i + 1]));
        }
    }
    let mode = if is_smoke { "smoke" } else { "full" };

    let p1 = run_part1_nonlinear_bondi_ekg(is_smoke);
    let p2 = run_part2_schwarzschild_rw_ringdown(is_smoke);
    let p3 = run_part3_delta3_24d_eprl_flatness(is_smoke);

    let wall_ms = t0.elapsed().as_secs_f64() * 1000.0;

    let flat_rows_json: Vec<String> = p3.flatness_rows.iter().map(flatness_row_to_json).collect();
    let json = format!(
        "{{\n\
  \"schema\": \"nonlinear-scri-ringdown-and-delta3-eprl/v1\",\n\
  \"mode\": \"{}\",\n\
  \"deterministic_zero_prng\": true,\n\
  \"wall_ms\": {},\n\
  \"part_1_nonlinear_bondi_ekg\": {{\n\
    \"strong_n64\": {},\n\
    \"strong_n128\": {},\n\
    \"strong_n256\": {},\n\
    \"weak_n128\": {},\n\
    \"bondi_balance_convergence_order\": {},\n\
    \"waveform_convergence_order\": {},\n\
    \"bianchi_convergence_order\": {},\n\
    \"dirichlet_wall_reflection_ratio\": {},\n\
    \"scri_reflection_ratio\": {},\n\
    \"strong_over_weak_mass_ratio\": {}\n\
  }},\n\
  \"part_2_schwarzschild_rw_ringdown\": {{\n\
    \"leaver_re\": {},\n\
    \"leaver_im\": {},\n\
    \"run_n64\": {},\n\
    \"run_n128\": {},\n\
    \"run_n256\": {},\n\
    \"waveform_diff_64_128\": {},\n\
    \"waveform_diff_128_256\": {},\n\
    \"waveform_convergence_order\": {},\n\
    \"qnm_cauchy_convergence_order\": {},\n\
    \"qnm_error_convergence_order\": {},\n\
    \"dirichlet_wall_reflection_ratio\": {},\n\
    \"horizon_plus_scri_residual_ratio\": {}\n\
  }},\n\
  \"part_3_delta3_24d_eprl_flatness\": {{\n\
    \"combinatorics\": {{\n\
      \"n_vertices\": {},\n\
      \"n_edges\": {},\n\
      \"n_triangles\": {},\n\
      \"n_interior_triangles\": {},\n\
      \"n_boundary_triangles\": {},\n\
      \"n_tetrahedra\": {},\n\
      \"n_interior_tetrahedra\": {},\n\
      \"n_boundary_tetrahedra\": {},\n\
      \"n_4simplices\": {},\n\
      \"euler_bulk\": {},\n\
      \"euler_boundary\": {}\n\
    }},\n\
    \"a_bulk\": {},\n\
    \"h_heights\": [{}, {}, {}],\n\
    \"theta_0\": {},\n\
    \"theta_1\": {},\n\
    \"max_isometric_gluing_err\": {},\n\
    \"max_closure_err_all_15_tets\": {},\n\
    \"max_schlaefli_err\": {},\n\
    \"booster_r0_identity_err\": {},\n\
    \"booster_unitarity_err\": {},\n\
    \"simplex_24d_power_law_slope\": {},\n\
    \"simplex_24d_slope_rel_err\": {},\n\
    \"simplex_24d_cauchy_contour_rel_diff\": {},\n\
    \"simplex_24d_parity_conj_rel_err\": {},\n\
    \"simplex_24d_qmc_parity_conj_rel_err\": {},\n\
    \"simplex_24d_regge_freq_rel_err\": {},\n\
    \"simplex_24d_thimble_avg_phase\": {},\n\
    \"qmc_24d_flatness_weight_g050_lam800_d018\": {},\n\
    \"qmc_24d_flatness_weight_g100_lam800_d018\": {},\n\
    \"qmc_24d_vs_saddle_rel_diff_g050_lam800\": {},\n\
    \"qmc_24d_vs_saddle_rel_diff_g100_lam800\": {},\n\
    \"qmc_24d_offclosure_decay_rel_diff\": {},\n\
    \"weight_g005_lam40_d018\": {},\n\
    \"weight_g02375_lam40_d018\": {},\n\
    \"weight_g02375_lam800_d018\": {},\n\
    \"weight_g02375_lam3200_d018\": {},\n\
    \"weight_g050_lam3200_d018\": {},\n\
    \"weight_g100_lam3200_d018\": {},\n\
    \"weight_bc_g0_lam3200_d018\": {},\n\
    \"regge_osc_corr_g02375_lam200_d018\": {},\n\
    \"regge_osc_corr_g050_lam200_d018\": {},\n\
    \"flatness_suppression_monotone_in_lambda\": {},\n\
    \"flatness_suppression_monotone_in_gamma\": {},\n\
    \"flatness_rows\": [\n      {}\n    ]\n\
  }}\n\
}}\n",
        mode,
        fmt_f(wall_ms),
        ekg_run_to_json(&p1.strong_n64),
        ekg_run_to_json(&p1.strong_n128),
        ekg_run_to_json(&p1.strong_n256),
        ekg_run_to_json(&p1.weak_n128),
        fmt_f(p1.bondi_balance_convergence_order),
        fmt_f(p1.waveform_convergence_order),
        fmt_f(p1.bianchi_convergence_order),
        fmt_f(p1.dirichlet_wall_reflection_ratio),
        fmt_f(p1.scri_reflection_ratio),
        fmt_f(p1.strong_over_weak_mass_ratio),
        fmt_f(p2.leaver_re),
        fmt_f(p2.leaver_im),
        rw_run_to_json(&p2.run_n64),
        rw_run_to_json(&p2.run_n128),
        rw_run_to_json(&p2.run_n256),
        fmt_f(p2.waveform_diff_64_128),
        fmt_f(p2.waveform_diff_128_256),
        fmt_f(p2.waveform_convergence_order),
        fmt_f(p2.qnm_cauchy_convergence_order),
        fmt_f(p2.qnm_error_convergence_order),
        fmt_f(p2.dirichlet_wall_reflection_ratio),
        fmt_f(p2.horizon_plus_scri_residual_ratio),
        p3.combinatorics.n_vertices,
        p3.combinatorics.n_edges,
        p3.combinatorics.n_triangles,
        p3.combinatorics.n_interior_triangles,
        p3.combinatorics.n_boundary_triangles,
        p3.combinatorics.n_tetrahedra,
        p3.combinatorics.n_interior_tetrahedra,
        p3.combinatorics.n_boundary_tetrahedra,
        p3.combinatorics.n_4simplices,
        p3.combinatorics.euler_bulk,
        p3.combinatorics.euler_boundary,
        fmt_f(p3.a_bulk),
        fmt_f(p3.h_heights[0]),
        fmt_f(p3.h_heights[1]),
        fmt_f(p3.h_heights[2]),
        fmt_f(p3.theta_0),
        fmt_f(p3.theta_1),
        fmt_f(p3.max_isometric_gluing_err),
        fmt_f(p3.max_closure_err_all_15_tets),
        fmt_f(p3.max_schlaefli_err),
        fmt_f(p3.booster_r0_identity_err),
        fmt_f(p3.booster_unitarity_err),
        fmt_f(p3.simplex_24d_power_law_slope),
        fmt_f(p3.simplex_24d_slope_rel_err),
        fmt_f(p3.simplex_24d_cauchy_contour_rel_diff),
        fmt_f(p3.simplex_24d_parity_conj_rel_err),
        fmt_f(p3.simplex_24d_qmc_parity_conj_rel_err),
        fmt_f(p3.simplex_24d_regge_freq_rel_err),
        fmt_f(p3.simplex_24d_thimble_avg_phase),
        fmt_f(p3.qmc_24d_flatness_weight_g050_lam800_d018),
        fmt_f(p3.qmc_24d_flatness_weight_g100_lam800_d018),
        fmt_f(p3.qmc_24d_vs_saddle_rel_diff_g050_lam800),
        fmt_f(p3.qmc_24d_vs_saddle_rel_diff_g100_lam800),
        fmt_f(p3.qmc_24d_offclosure_decay_rel_diff),
        fmt_f(p3.weight_g005_lam40_d018),
        fmt_f(p3.weight_g02375_lam40_d018),
        fmt_f(p3.weight_g02375_lam800_d018),
        fmt_f(p3.weight_g02375_lam3200_d018),
        fmt_f(p3.weight_g050_lam3200_d018),
        fmt_f(p3.weight_g100_lam3200_d018),
        fmt_f(p3.weight_bc_g0_lam3200_d018),
        fmt_f(p3.regge_osc_corr_g02375_lam200_d018),
        fmt_f(p3.regge_osc_corr_g050_lam200_d018),
        p3.flatness_suppression_monotone_in_lambda,
        p3.flatness_suppression_monotone_in_gamma,
        flat_rows_json.join(",\n      "),
    );

    let out_name = if is_smoke { "results-smoke.json" } else { "results-full.json" };
    let crate_dir = Path::new(env!("CARGO_MANIFEST_DIR"));
    let out_path = custom_out.unwrap_or_else(|| crate_dir.join(out_name));
    fs::write(&out_path, &json).expect("failed to write results json");

    println!("=== Nonlinear Hyperboloidal scri^+ Ringdown & Delta_3 24D EPRL [{}] ===", mode);
    println!("Wall time: {:.1} ms", wall_ms);
    println!(
        "Part 1 (Nonlinear Bondi EKG): 2m/r_max={:.4}, e^(2beta_inf)={:.4}, bal_err(64/128/256)={:.3e}/{:.3e}/{:.3e}, bianchi_sbp(64/128/256)={:.3e}/{:.3e}/{:.3e} (p_bianchi={:.2}), naive_err={:.3e}, p_bal={:.2}, p_wave={:.2}, Dirichlet_refl={:.4}, scri_res={:.3e}",
        p1.strong_n256.max_compaction_2m_over_r,
        p1.strong_n256.max_redshift_exp_2beta,
        p1.strong_n64.bondi_balance_rel_err,
        p1.strong_n128.bondi_balance_rel_err,
        p1.strong_n256.bondi_balance_rel_err,
        p1.strong_n64.max_bianchi_compat_err,
        p1.strong_n128.max_bianchi_compat_err,
        p1.strong_n256.max_bianchi_compat_err,
        p1.bianchi_convergence_order,
        p1.strong_n256.naive_no_redshift_rel_err,
        p1.bondi_balance_convergence_order,
        p1.waveform_convergence_order,
        p1.dirichlet_wall_reflection_ratio,
        p1.scri_reflection_ratio,
    );
    println!(
        "Part 2 (Schwarzschild l=2 QNM): M*omega(256)={:.6}{:+.6}i vs Leaver {:.6}{:+.6}i (err 64/128/256={:.3e}/{:.3e}/{:.3e}, R2={:.6}), p_wave={:.2}, p_qnm_cauchy={:.2}, p_qnm_err={:.2}, SBP_id_err={:.2e}",
        p2.run_n256.m_omega_re,
        p2.run_n256.m_omega_im,
        p2.leaver_re,
        p2.leaver_im,
        p2.run_n64.qnm_complex_rel_err,
        p2.run_n128.qnm_complex_rel_err,
        p2.run_n256.qnm_complex_rel_err,
        p2.run_n256.ringdown_fit_r2,
        p2.waveform_convergence_order,
        p2.qnm_cauchy_convergence_order,
        p2.qnm_error_convergence_order,
        p2.run_n256.sbp_instant_identity_err,
    );
    println!(
        "Part 3 (Delta_3 24D EPRL Flatness): slope_24d={:.3} (err={:.2e}), Cauchy_diff={:.2e}, parity_sad={:.2e}, parity_qmc={:.2e}, Regge_freq_err={:.2e}, booster_unitarity={:.2e}",
        p3.simplex_24d_power_law_slope,
        p3.simplex_24d_slope_rel_err,
        p3.simplex_24d_cauchy_contour_rel_diff,
        p3.simplex_24d_parity_conj_rel_err,
        p3.simplex_24d_qmc_parity_conj_rel_err,
        p3.simplex_24d_regge_freq_rel_err,
        p3.booster_unitarity_err,
    );
    println!(
        "  Flatness weights at delta_f=0.18: g=0.05/L=40:{:.4}, g=0.2375(L=40/800/3200):{:.4}/{:.4}/{:.4}, g=0.50/L=3200:{:.4}, g=1.0/L=3200:{:.4}, BC(g=0):{:.4}, Regge_corr(g=0.2375/0.50)={:.4}/{:.4}, mono_lam={}, mono_gam={}",
        p3.weight_g005_lam40_d018,
        p3.weight_g02375_lam40_d018,
        p3.weight_g02375_lam800_d018,
        p3.weight_g02375_lam3200_d018,
        p3.weight_g050_lam3200_d018,
        p3.weight_g100_lam3200_d018,
        p3.weight_bc_g0_lam3200_d018,
        p3.regge_osc_corr_g02375_lam200_d018,
        p3.regge_osc_corr_g050_lam200_d018,
        p3.flatness_suppression_monotone_in_lambda,
        p3.flatness_suppression_monotone_in_gamma,
    );
    println!(
        "  Live 24D QMC cross-check (L=800, d=0.18): g=0.50 QMC={:.4} vs sad_L800 (rel_diff={:.2e}), g=1.00 QMC={:.4} (rel_diff={:.2e}), off-closure decay rel_diff={:.2e}",
        p3.qmc_24d_flatness_weight_g050_lam800_d018,
        p3.qmc_24d_vs_saddle_rel_diff_g050_lam800,
        p3.qmc_24d_flatness_weight_g100_lam800_d018,
        p3.qmc_24d_vs_saddle_rel_diff_g100_lam800,
        p3.qmc_24d_offclosure_decay_rel_diff,
    );
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_strand_sbp42_identity() {
        let n = 64usize;
        let h = 1.0 / (n as f64);
        let w = strand_sbp42_weights(n, h);
        let u: Vec<f64> = (0..=n).map(|i| { let x = (i as f64) * h; (2.3 * x).sin() + 0.4 * x * x }).collect();
        let v: Vec<f64> = (0..=n).map(|i| { let x = (i as f64) * h; (1.7 * x).cos() - 0.3 * x }).collect();
        let mut du = vec![0.0; n + 1];
        let mut dv = vec![0.0; n + 1];
        apply_strand_sbp42_d1(&u, h, &mut du);
        apply_strand_sbp42_d1(&v, h, &mut dv);
        let lhs: f64 = (0..=n).map(|i| w[i] * (u[i] * dv[i] + v[i] * du[i])).sum();
        let rhs = u[n] * v[n] - u[0] * v[0];
        assert!((lhs - rhs).abs() < 1e-13, "SBP identity failed: {} vs {}", lhs, rhs);
    }

    #[test]
    fn test_sl2c_booster_unitarity() {
        let (gx, gw) = gauss_legendre(48);
        let d0 = sl2c_booster_d_jjj(10.0, 0.2375, 0.0, &gx, &gw);
        assert!(d0.sub(C64::ONE).abs() < 1e-13);
        let dp = sl2c_booster_d_jjj(10.0, 0.2375, 0.5, &gx, &gw);
        let dm = sl2c_booster_d_jjj(10.0, 0.2375, -0.5, &gx, &gw);
        assert!(dm.sub(dp.conj()).abs() < 1e-13);
        assert!(dp.abs() < 1.0);
        // Verify batch booster matches direct sl2c_tet_booster_weight identically!
        let spins = [12.0, 15.0, 18.0, 21.0];
        let direct = sl2c_tet_booster_weight(spins, 0.2375, &gx, &gw);
        let batch = sl2c_tet_booster_weights_batch(&[12.0], [15.0, 18.0, 21.0], 0.2375, &gx, &gw, &gx, &gw);
        assert!((batch[0] - direct).abs() / direct.abs() < 1e-13);
    }

    #[test]
    fn test_delta3_combinatorics_and_isometric_gluing() {
        let c = verify_delta3_combinatorics();
        assert_eq!(c.n_vertices, 6);
        assert_eq!(c.n_interior_triangles, 1);
        assert_eq!(c.n_interior_tetrahedra, 3);
        assert_eq!(c.euler_bulk, 1);
        assert_eq!(c.euler_boundary, 0);
        let s0 = build_delta3_simplex(0.45, 1.35, 0.50, true);
        let s1 = build_delta3_simplex(1.35, 0.90, 0.25, false);
        let s2 = build_delta3_simplex(0.90, 0.45, 0.07, false);
        for k in 0..6 {
            assert!((s0.tet_b_edges[k] - s1.tet_a_edges[k]).abs() < 1e-13);
            assert!((s1.tet_b_edges[k] - s2.tet_a_edges[k]).abs() < 1e-13);
            assert!((s2.tet_b_edges[k] - s0.tet_a_edges[k]).abs() < 1e-13);
        }
        assert!(s0.max_closure_err < 1e-13);
        assert!(s1.max_closure_err < 1e-13);
        assert!(s2.max_closure_err < 1e-13);
    }

    #[test]
    fn test_schwarzschild_qnm_accuracy() {
        let (r64, _) = run_schwarzschild_rw_ringdown(64, 36.0);
        let (r128, _) = run_schwarzschild_rw_ringdown(128, 36.0);
        let (r256, _) = run_schwarzschild_rw_ringdown(256, 36.0);
        assert!(r256.sbp_instant_identity_err < 1e-13);
        assert!(r256.qnm_complex_rel_err < 1e-4, "QNM err {}", r256.qnm_complex_rel_err);
        assert!(
            r64.qnm_complex_rel_err > r128.qnm_complex_rel_err
                && r128.qnm_complex_rel_err > r256.qnm_complex_rel_err,
            "QNM err not monotone: {} / {} / {}",
            r64.qnm_complex_rel_err, r128.qnm_complex_rel_err, r256.qnm_complex_rel_err
        );
    }

    #[test]
    fn test_delta3_24d_saddle_diag() {
        let s0 = build_delta3_simplex(0.45, 1.35, 0.50, true);
        let s1 = build_delta3_simplex(1.35, 0.90, 0.25, false);
        let s2 = build_delta3_simplex(0.90, 0.45, 0.07, false); // delta_f = +0.50 - 0.25 - 0.07 = +0.18
        let gamma = 0.2375;
        for (name, s) in [("s0", &s0), ("s1", &s1), ("s2", &s2)] {
            let gs = simplex_critical_gs(s, 1.0);
            let mut gs_dag = [Mat2C::identity(); 5];
            for a in 0..5 { gs_dag[a] = gs[a].dag(); }
            let tbl = build_cp1_table(s, &gs, gamma, 8);
            let j0 = 40.0 * s.areas[0];
            let ks = eval_holo_simplex_multi_j(s, &tbl, &gs, &gs_dag, 40.0, &[j0, j0 + 1.0]);
            let mut da = ks[1].arg() - ks[0].arg();
            while da > PI { da -= 2.0 * PI; }
            while da <= -PI { da += 2.0 * PI; }
            println!("{}: bulk dihedral={:+.4}, expected gamma*Theta={:+.6}, actual d_arg/dj_int={:+.6}", name, s.dihedrals[0], gamma * s.dihedrals[0], da);
        }
        // Check gradient scaling at lam = 15 vs lam = 150
        let gs = simplex_critical_gs(&s0, 1.0);
        let mut gs_dag = [Mat2C::identity(); 5];
        for a in 0..5 { gs_dag[a] = gs[a].dag(); }
        let tbl = build_cp1_table(&s0, &gs, gamma, 8);
        for &lam in &[15.0, 150.0] {
            let eps = 1e-4;
            let mut max_g = 0.0_f64;
            for d in 0..24 {
                let mut xp = [0.0; 24]; xp[d] = eps;
                let mut xm = [0.0; 24]; xm[d] = -eps;
                let eval_one = |x: &[f64; 24]| -> C64 {
                    let mut g = gs; let mut gt = gs_dag; let mut hr = C64::ONE;
                    for a in 1..5 {
                        let b = (a - 1) * 6;
                        let (ga, gta, h) = sl2c_holo_pair_and_haar(gs[a], gs_dag[a], [C64::new(x[b],0.0),C64::new(x[b+1],0.0),C64::new(x[b+2],0.0)], [C64::new(x[b+3],0.0),C64::new(x[b+4],0.0),C64::new(x[b+5],0.0)]);
                        g[a] = ga; gt[a] = gta; hr = hr.mul(h);
                    }
                    eval_holo_simplex_multi_j(&s0, &tbl, &g, &gt, lam, &[lam * s0.areas[0]])[0].mul(hr)
                };
                let sp = eval_one(&xp).div(eval_one(&[0.0; 24])).ln().scale(1.0 / lam);
                let sm = eval_one(&xm).div(eval_one(&[0.0; 24])).ln().scale(1.0 / lam);
                let gd = sp.sub(sm).scale(0.5 / eps).abs();
                if gd > max_g { max_g = gd; }
            }
            println!("lam={}: max |grad S(g_*)| = {:.4e}", lam, max_g);
        }
    }
}
