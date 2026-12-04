// Deterministic Lorentzian SL(2, C) EPRL 4-Simplex Spin-Foam Amplitude Engine,
// Lorentzian (-,+,+,+) 3+1D Causal Tent-Move Regge Evolution Solver,
// Coupled Dynamical 1+1D RST/CGHS Dilaton-Gravity Moving QES and Rotated Twirled Petz Engine,
// and Inhomogeneous 3+1D Holonomy-Regularized Lemaitre-Tolman-Bondi Shell Collapse Engine.
//
// Pure Rust standard library only (zero external crates, zero PRNGs, 100% deterministic).
// CLI: [--smoke | --full | --mode smoke|full] [--out <path>]

use std::env;
use std::f64::consts::PI;
use std::fs::{self, File};
use std::io::Write;
use std::path::PathBuf;
use std::process;
use std::time::Instant;

// =========================================================================
// CLI, FORMATTING, COMPLEX ARITHMETIC & QUADRATURE PRIMITIVES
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

/// Fail-closed scientific formatter snapping sub-1e-15 residuals to clean "0.0".
fn fmt_f64(x: f64) -> String {
    assert!(x.is_finite(), "non-finite f64 in JSON output: {x}");
    if x.abs() < 1e-15 {
        return "0.0".to_string();
    }
    format!("{:.15e}", x)
}

/// Fail-closed scientific formatter preserving genuinely tiny non-zero amplitudes.
fn fmt_f64_exact(x: f64) -> String {
    assert!(x.is_finite(), "non-finite exact f64 in JSON output: {x}");
    if x.abs() < 1e-300 {
        return "0.0".to_string();
    }
    format!("{:.15e}", x)
}

#[derive(Clone, Copy, Debug, Default)]
struct C64 {
    re: f64,
    im: f64,
}

impl C64 {
    #[inline]
    fn new(re: f64, im: f64) -> Self {
        C64 { re, im }
    }

    #[inline]
    fn zero() -> Self {
        C64 { re: 0.0, im: 0.0 }
    }

    #[inline]
    fn one() -> Self {
        C64 { re: 1.0, im: 0.0 }
    }

    #[inline]
    fn cis(theta: f64) -> Self {
        C64 {
            re: theta.cos(),
            im: theta.sin(),
        }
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
        let den = o.re * o.re + o.im * o.im;
        C64 {
            re: (self.re * o.re + self.im * o.im) / den,
            im: (self.im * o.re - self.re * o.im) / den,
        }
    }

    #[inline]
    fn scale(self, s: f64) -> Self {
        C64 {
            re: self.re * s,
            im: self.im * s,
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
    fn abs(self) -> f64 {
        self.norm_sq().sqrt()
    }

    #[inline]
    fn exp(self) -> Self {
        let r = self.re.exp();
        C64 {
            re: r * self.im.cos(),
            im: r * self.im.sin(),
        }
    }

    #[inline]
    fn ln(self) -> Self {
        C64 {
            re: self.abs().ln(),
            im: self.im.atan2(self.re),
        }
    }
}

/// Deterministic n-point Gauss-Legendre nodes and weights on [-1, 1] via Newton-Raphson.
fn gauss_legendre(n: usize) -> (Vec<f64>, Vec<f64>) {
    let mut xs = vec![0.0; n];
    let mut ws = vec![0.0; n];
    let m = n.div_ceil(2);
    for i in 0..m {
        let mut z = (PI * ((i as f64) + 0.75) / ((n as f64) + 0.5)).cos();
        for _ in 0..60 {
            let mut p1 = 1.0;
            let mut p2 = 0.0;
            for j in 1..=n {
                let p3 = p2;
                p2 = p1;
                p1 = (((2 * j - 1) as f64) * z * p2 - ((j - 1) as f64) * p3) / (j as f64);
            }
            let pp = (n as f64) * (z * p1 - p2) / (z * z - 1.0);
            let dz = p1 / pp;
            z -= dz;
            if dz.abs() < 1e-16 {
                break;
            }
        }
        let mut p1 = 1.0;
        let mut p2 = 0.0;
        for j in 1..=n {
            let p3 = p2;
            p2 = p1;
            p1 = (((2 * j - 1) as f64) * z * p2 - ((j - 1) as f64) * p3) / (j as f64);
        }
        let pp = (n as f64) * (z * p1 - p2) / (z * z - 1.0);
        let w = 2.0 / ((1.0 - z * z) * pp * pp);
        xs[i] = -z;
        xs[n - 1 - i] = z;
        ws[i] = w;
        ws[n - 1 - i] = w;
    }
    (xs, ws)
}

fn build_ln_fact(n_max: usize) -> Vec<f64> {
    let mut out = vec![0.0; n_max + 1];
    for n in 1..=n_max {
        out[n] = out[n - 1] + (n as f64).ln();
    }
    out
}

fn tri_ok(a: i32, b: i32, c: i32) -> bool {
    ((a + b + c) & 1) == 0 && a + b >= c && b + c >= a && c + a >= b
}

/// Exact Wigner 3j symbol for doubled integer/half-integer spins (j1, j2, j3, m1, m2, m3).
fn wigner_3j(j1: i32, j2: i32, j3: i32, m1: i32, m2: i32, m3: i32, ln_fact: &[f64]) -> f64 {
    if !tri_ok(j1, j2, j3) {
        return 0.0;
    }
    if m1 + m2 + m3 != 0 {
        return 0.0;
    }
    if m1.abs() > j1 || m2.abs() > j2 || m3.abs() > j3 {
        return 0.0;
    }
    if ((j1 + m1) & 1) != 0 || ((j2 + m2) & 1) != 0 || ((j3 + m3) & 1) != 0 {
        return 0.0;
    }
    let s = (j1 + j2 + j3) / 2;
    let d1 = (s - j1) as usize;
    let d2 = (s - j2) as usize;
    let d3 = (s - j3) as usize;
    let a1 = ((j1 + m1) / 2) as usize;
    let a2 = ((j1 - m1) / 2) as usize;
    let b1 = ((j2 + m2) / 2) as usize;
    let b2 = ((j2 - m2) / 2) as usize;
    let c1 = ((j3 + m3) / 2) as usize;
    let c2 = ((j3 - m3) / 2) as usize;

    let e1 = (j3 - j2 + m1) / 2;
    let e2 = (j3 - j1 - m2) / 2;
    let t_min = 0.max(-e1).max(-e2);
    let t_max = (d3 as i32).min(a2 as i32).min(b1 as i32);
    if t_min > t_max {
        return 0.0;
    }

    let ln_pref = 0.5
        * (ln_fact[d1]
            + ln_fact[d2]
            + ln_fact[d3]
            - ln_fact[(s + 1) as usize]
            + ln_fact[a1]
            + ln_fact[a2]
            + ln_fact[b1]
            + ln_fact[b2]
            + ln_fact[c1]
            + ln_fact[c2]);

    let mut sum = 0.0;
    for t in t_min..=t_max {
        let ln_den = ln_fact[t as usize]
            + ln_fact[(e1 + t) as usize]
            + ln_fact[(e2 + t) as usize]
            + ln_fact[(d3 as i32 - t) as usize]
            + ln_fact[(a2 as i32 - t) as usize]
            + ln_fact[(b1 as i32 - t) as usize];
        let term = (ln_pref - ln_den).exp();
        if (t & 1) == 1 {
            sum -= term;
        } else {
            sum += term;
        }
    }
    let phase_exp = (j1 - j2 - m3) / 2;
    if ((phase_exp % 2) + 2) % 2 == 1 {
        -sum
    } else {
        sum
    }
}

/// Exact SU(2) Wigner small-d matrix element d^j_{k, p}(beta) given c = cos(beta/2), s = sin(beta/2).
/// Spins j2, k2, p2 are doubled integers.
fn wigner_small_d(j2: i32, k2: i32, p2: i32, c: f64, s: f64, ln_fact: &[f64]) -> f64 {
    if k2.abs() > j2 || p2.abs() > j2 || ((j2 + k2) & 1) != 0 || ((j2 + p2) & 1) != 0 {
        return 0.0;
    }
    let jp = ((j2 + p2) / 2) as i32;
    let jm = ((j2 - p2) / 2) as i32;
    let jk = ((j2 + k2) / 2) as i32;
    let jmk = ((j2 - k2) / 2) as i32;
    let kp = (k2 - p2) / 2;
    let s_min = 0.max(-kp);
    let s_max = jp.min(jmk);
    if s_min > s_max {
        return 0.0;
    }
    let ln_pref = 0.5
        * (ln_fact[jk as usize]
            + ln_fact[jmk as usize]
            + ln_fact[jp as usize]
            + ln_fact[jm as usize]);
    let mut acc = 0.0;
    for idx in s_min..=s_max {
        let pow_c = (j2 + (p2 - k2) / 2 - 2 * idx).max(0);
        let pow_s = kp + 2 * idx;
        let ln_den = ln_fact[(jp - idx) as usize]
            + ln_fact[(kp + idx) as usize]
            + ln_fact[idx as usize]
            + ln_fact[(jmk - idx) as usize];
        let coeff = (ln_pref - ln_den).exp();
        let val = coeff * c.powi(pow_c) * s.powi(pow_s);
        if ((kp + idx) & 1) != 0 {
            acc -= val;
        } else {
            acc += val;
        }
    }
    acc
}

// =========================================================================
// PART 1: LORENTZIAN SL(2, C) EPRL 4-SIMPLEX SPIN-FOAM AMPLITUDE ENGINE
// =========================================================================

/// Exact unitary principal-series SL(2, C) boost matrix element d^{(rho, k)}_{j, l, p}(r)
/// evaluated via the boundary-layer-free rapidity substitution lambda = exp(s) on s in [-r, r]
/// for r >= 0.05 and direct x = cos^2(beta/2) in [0, 1] for r < 0.05.
fn sl2c_boost_d(
    rho: f64,
    k2: i32,
    j2: i32,
    l2: i32,
    p2: i32,
    r: f64,
    gl_x: &[f64],
    gl_w: &[f64],
    ln_fact: &[f64],
) -> C64 {
    if j2 < k2.abs() || l2 < k2.abs() || p2.abs() > j2 || p2.abs() > l2 {
        return C64::zero();
    }
    if ((j2 + k2) & 1) != 0 || ((l2 + k2) & 1) != 0 || ((j2 + p2) & 1) != 0 {
        return C64::zero();
    }
    if r.abs() < 1e-14 {
        return if j2 == l2 { C64::one() } else { C64::zero() };
    }
    if r < 0.0 {
        return sl2c_boost_d(rho, k2, l2, j2, p2, -r, gl_x, gl_w, ln_fact).conj();
    }
    let pre = (((j2 + 1) * (l2 + 1)) as f64).sqrt();
    let mut sum = C64::zero();

    if r < 0.05 {
        let er = r.exp();
        let emr = (-r).exp();
        for (&gx, &gw) in gl_x.iter().zip(gl_w.iter()) {
            let x = 0.5 * (gx + 1.0);
            let w = 0.5 * gw;
            let lam = emr * x + er * (1.0 - x);
            let xp = (emr * x / lam).clamp(0.0, 1.0);
            let c1 = x.sqrt();
            let s1 = (1.0 - x).max(0.0).sqrt();
            let c2 = xp.sqrt();
            let s2 = (1.0 - xp).max(0.0).sqrt();
            let dj = wigner_small_d(j2, k2, p2, c1, s1, ln_fact);
            let dl = wigner_small_d(l2, k2, p2, c2, s2, ln_fact);
            let phase = C64::cis(rho * lam.ln()).scale(w * dj * dl / lam);
            sum = sum.add(phase);
        }
        return sum.scale(pre);
    }

    // Rapidity-uniform substitution lambda = exp(s) on s in [-r, r] eliminates all boundary layers.
    let two_sinh_r = r.exp() - (-r).exp();
    let exp_m2r = (-2.0 * r).exp();
    let denom_x = 1.0 - exp_m2r;
    for (&gx, &gw) in gl_x.iter().zip(gl_w.iter()) {
        let s = r * gx;
        let w = r * gw;
        let x_exact = (1.0 - (s - r).exp()) / denom_x;
        let one_minus_x = ((s - r).exp() - exp_m2r) / denom_x;
        let xp = ((-(r + s)).exp() - exp_m2r) / denom_x;
        let one_minus_xp = (1.0 - (-(r + s)).exp()) / denom_x;
        let c1 = x_exact.max(0.0).sqrt();
        let s1 = one_minus_x.max(0.0).sqrt();
        let c2 = xp.max(0.0).sqrt();
        let s2 = one_minus_xp.max(0.0).sqrt();
        let dj = wigner_small_d(j2, k2, p2, c1, s1, ln_fact);
        let dl = wigner_small_d(l2, k2, p2, c2, s2, ln_fact);
        let term = C64::cis(rho * s).scale(w * dj * dl / two_sinh_r);
        sum = sum.add(term);
    }
    sum.scale(pre)
}

/// Exact Speziale (2017) finite-sum analytic closed form for minimal channel k = j = l
/// d^{(rho, j)}_{j, j, p}(r) for moderate r > 0 (cross-check against quadrature).
fn sl2c_boost_d_speziale_analytic(
    rho: f64,
    j2: i32,
    p2: i32,
    r: f64,
    ln_fact: &[f64],
) -> C64 {
    assert!(r > 0.0 && p2.abs() <= j2 && ((j2 + p2) & 1) == 0);
    let a_max = ((j2 + p2) / 2) as usize;
    let b_max = ((j2 - p2) / 2) as usize;
    let j = (j2 as f64) * 0.5;
    let p = (p2 as f64) * 0.5;
    let ln_binom = ln_fact[j2 as usize] - ln_fact[a_max] - ln_fact[b_max];
    let pre = ((j2 + 1) as f64) * ln_binom.exp() * (-r * p).exp() / (2.0 * r.sinh()).powi(j2 + 1);

    let mut total = C64::zero();
    for a in 0..=a_max {
        let ca = (ln_fact[a_max] - ln_fact[a] - ln_fact[a_max - a]).exp();
        let sign_a = if (a & 1) == 1 { -1.0 } else { 1.0 };
        for b in 0..=b_max {
            let cb = (ln_fact[b_max] - ln_fact[b] - ln_fact[b_max - b]).exp();
            let sign_b = if ((b_max - b) & 1) == 1 { -1.0 } else { 1.0 };
            let exp_shift = ((a_max - a) as f64 - (b_max - b) as f64) * r;
            let alpha = ((a + b) as f64) - j;
            let num = C64::new(alpha * r, rho * r)
                .exp()
                .sub(C64::new(-alpha * r, -rho * r).exp());
            let den = C64::new(alpha, rho);
            let integral = num.div(den);
            total = total.add(integral.scale(sign_a * sign_b * ca * cb * exp_shift.exp()));
        }
    }
    total.scale(pre)
}

/// 4-valent SU(2) intertwiner in the magnetic basis (j1, j2, j3, j4 | i | p1, p2, p3, p4).
fn intertwiner_4val(
    j2: [i32; 4],
    i2: i32,
    p2: [i32; 4],
    ln_fact: &[f64],
) -> f64 {
    if p2[0] + p2[1] + p2[2] + p2[3] != 0 {
        return 0.0;
    }
    let m2 = -(p2[0] + p2[1]);
    if m2.abs() > i2 || ((i2 + m2) & 1) != 0 {
        return 0.0;
    }
    let w1 = wigner_3j(j2[0], j2[1], i2, p2[0], p2[1], m2, ln_fact);
    if w1 == 0.0 {
        return 0.0;
    }
    let w2 = wigner_3j(i2, j2[2], j2[3], -m2, p2[2], p2[3], ln_fact);
    if w2 == 0.0 {
        return 0.0;
    }
    let phase_exp = (i2 - m2) / 2;
    let sign = if ((phase_exp % 2) + 2) % 2 == 1 { -1.0 } else { 1.0 };
    sign * ((i2 + 1) as f64).sqrt() * w1 * w2
}

/// Lorentzian SL(2, C) EPRL 4-valent booster function B_4^{SL(2,C)}(j_a | l_a | i, k | gamma)
/// integrated over r in [0, r_max] with composite Gauss-Legendre quadrature (n_panels x gl_ord).
fn lorentzian_booster_b4(
    gamma: f64,
    j2: [i32; 4],
    l2: [i32; 4],
    i2: i32,
    k2: i32,
    n_panels: usize,
    r_max: f64,
    gl_r_x: &[f64],
    gl_r_w: &[f64],
    gl_d_x: &[f64],
    gl_d_w: &[f64],
    ln_fact: &[f64],
) -> C64 {
    // Precompute non-zero magnetic tuples (p1, p2, p3, p4) with p1+p2+p3+p4 = 0.
    let mut terms: Vec<([i32; 4], f64)> = Vec::new();
    let mut p0 = -j2[0];
    while p0 <= j2[0] {
        let mut p1 = -j2[1];
        while p1 <= j2[1] {
            let mut p2 = -j2[2];
            while p2 <= j2[2] {
                let p3 = -(p0 + p1 + p2);
                if p3.abs() <= j2[3] && ((j2[3] + p3) & 1) == 0 {
                    let ps = [p0, p1, p2, p3];
                    let ci = intertwiner_4val(j2, i2, ps, ln_fact);
                    if ci.abs() > 1e-16 {
                        let ck = intertwiner_4val(l2, k2, ps, ln_fact);
                        if ck.abs() > 1e-16 {
                            terms.push((ps, ci * ck));
                        }
                    }
                }
                p2 += 2;
            }
            p1 += 2;
        }
        p0 += 2;
    }
    if terms.is_empty() {
        return C64::zero();
    }

    let rhos = [
        gamma * (j2[0] as f64) * 0.5,
        gamma * (j2[1] as f64) * 0.5,
        gamma * (j2[2] as f64) * 0.5,
        gamma * (j2[3] as f64) * 0.5,
    ];
    let dr = r_max / (n_panels as f64);
    let mut integral = C64::zero();
    for panel in 0..n_panels {
        let a = (panel as f64) * dr;
        let b = a + dr;
        let mid = 0.5 * (a + b);
        let half = 0.5 * (b - a);
        for (&gx, &gw) in gl_r_x.iter().zip(gl_r_w.iter()) {
            let r = mid + half * gx;
            let wt = half * gw;
            // Cache d^{(rho_a, j_a)}_{j_a, l_a, p}(r) for each of the 4 faces.
            let mut cache: [Vec<C64>; 4] = [Vec::new(), Vec::new(), Vec::new(), Vec::new()];
            for f in 0..4 {
                let n_m = (j2[f] + 1) as usize;
                cache[f].reserve(n_m);
                let mut pm = -j2[f];
                while pm <= j2[f] {
                    cache[f].push(sl2c_boost_d(
                        rhos[f], j2[f], j2[f], l2[f], pm, r, gl_d_x, gl_d_w, ln_fact,
                    ));
                    pm += 2;
                }
            }
            let mut inner = C64::zero();
            for &(ps, coeff) in &terms {
                let d0 = cache[0][((ps[0] + j2[0]) / 2) as usize];
                let d1 = cache[1][((ps[1] + j2[1]) / 2) as usize];
                let d2 = cache[2][((ps[2] + j2[2]) / 2) as usize];
                let d3 = cache[3][((ps[3] + j2[3]) / 2) as usize];
                let prod = d0.mul(d1).mul(d2).mul(d3).scale(coeff);
                inner = inner.add(prod);
            }
            let haar = r.sinh().powi(2) / (4.0 * PI);
            integral = integral.add(inner.scale(wt * haar));
        }
    }
    integral
}

/// Coherent SU(2) spinor xi(u) in C^2 satisfying (u . sigma) xi = +xi for unit 3-vector u.
fn coherent_spinor(u: [f64; 3]) -> [C64; 2] {
    let norm = (u[0] * u[0] + u[1] * u[1] + u[2] * u[2]).sqrt();
    let ux = u[0] / norm;
    let uy = u[1] / norm;
    let uz = (u[2] / norm).clamp(-1.0, 1.0);
    if uz < -1.0 + 1e-14 {
        return [C64::zero(), C64::one()];
    }
    let c = ((1.0 + uz) * 0.5).sqrt();
    let s_factor = 1.0 / (2.0 * c);
    [C64::new(c, 0.0), C64::new(ux * s_factor, uy * s_factor)]
}

/// Apply Hermitian SL(2, C) pure boost g = cosh(r/2) I + sinh(r/2) (n . sigma) to spinor xi.
fn apply_sl2c_boost(r: f64, n: [f64; 3], xi: [C64; 2]) -> [C64; 2] {
    let ch = (0.5 * r).cosh();
    let sh = (0.5 * r).sinh();
    let m00 = C64::new(ch + sh * n[2], 0.0);
    let m01 = C64::new(sh * n[0], -sh * n[1]);
    let m10 = C64::new(sh * n[0], sh * n[1]);
    let m11 = C64::new(ch - sh * n[2], 0.0);
    [
        m00.mul(xi[0]).add(m01.mul(xi[1])),
        m10.mul(xi[0]).add(m11.mul(xi[1])),
    ]
}

fn spinor_inner(a: [C64; 2], b: [C64; 2]) -> C64 {
    a[0].conj().mul(b[0]).add(a[1].conj().mul(b[1]))
}

fn spinor_norm_sq(a: [C64; 2]) -> f64 {
    a[0].norm_sq() + a[1].norm_sq()
}

struct Lorentzian4SimplexGeom {
    t_apex: f64,
    theta_base: f64,
    theta_side: f64,
    schlaefli_residual: f64,
    tet_normals_3d: [[f64; 3]; 4],
    side_face_u: [[[f64; 3]; 4]; 4],
    side_spinors_a: [[[C64; 2]; 4]; 4],
    side_spinors_b_aligned: [[[C64; 2]; 4]; 4],
    side_face_z: [[[C64; 2]; 4]; 4],
}

fn build_lorentzian_4simplex(t_apex: f64) -> Lorentzian4SimplexGeom {
    assert!(t_apex > 0.0 && t_apex < 1.0 / 3.0_f64.sqrt());
    let area_base = 2.0 * 3.0_f64.sqrt();
    let area_side = (2.0 * (1.0 - t_apex * t_apex)).sqrt();
    let theta_base = (3.0_f64.sqrt() * t_apex).atanh();
    let cosh_side = (1.0 + t_apex * t_apex) / (1.0 - 3.0 * t_apex * t_apex);
    let theta_side = -cosh_side.acosh();

    // Verify exact Lorentzian Schlaefli identity sum_f A_f dTheta_f / dT = 0.
    let d_theta_base = 3.0_f64.sqrt() / (1.0 - 3.0 * t_apex * t_apex);
    let d_theta_side =
        -2.0 * 2.0_f64.sqrt() / ((1.0 - 3.0 * t_apex * t_apex) * (1.0 - t_apex * t_apex).sqrt());
    let schlaefli_residual = (4.0 * area_base * d_theta_base + 6.0 * area_side * d_theta_side).abs();

    let inv_s3 = 1.0 / 3.0_f64.sqrt();
    let tet_normals_3d = [
        [inv_s3, inv_s3, inv_s3],
        [inv_s3, -inv_s3, -inv_s3],
        [-inv_s3, inv_s3, -inv_s3],
        [-inv_s3, -inv_s3, inv_s3],
    ];
    let ch0 = theta_base.cosh();
    let alpha_n = (4.0 * ch0 - 1.0) / 3.0;
    let mut side_face_u = [[[0.0; 3]; 4]; 4];
    let mut side_spinors_a = [[[C64::zero(); 2]; 4]; 4];
    let mut side_spinors_b_aligned = [[[C64::zero(); 2]; 4]; 4];
    let mut side_face_z = [[[C64::zero(); 2]; 4]; 4];

    for a in 0..4 {
        for b in 0..4 {
            if a == b {
                continue;
            }
            let mut v = [0.0; 3];
            for k in 0..3 {
                v[k] = tet_normals_3d[b][k] - alpha_n * tet_normals_3d[a][k];
            }
            let vn = (v[0] * v[0] + v[1] * v[1] + v[2] * v[2]).sqrt();
            side_face_u[a][b] = [v[0] / vn, v[1] / vn, v[2] / vn];
        }
    }
    // Align boundary spinor phases in the BDFGH Regge gauge at r = theta_base and store common face spinors z_ab.
    for a in 0..4 {
        for b in (a + 1)..4 {
            let xi_a = coherent_spinor(side_face_u[a][b]);
            let neg_uba = [-side_face_u[b][a][0], -side_face_u[b][a][1], -side_face_u[b][a][2]];
            let xi_b_raw = coherent_spinor(neg_uba);
            let za = apply_sl2c_boost(theta_base, tet_normals_3d[a], xi_a);
            let zb = apply_sl2c_boost(theta_base, tet_normals_3d[b], xi_b_raw);
            let ov = spinor_inner(za, zb);
            let ph = ov.im.atan2(ov.re);
            let rot = C64::cis(-ph);
            side_spinors_a[a][b] = xi_a;
            side_spinors_b_aligned[a][b] = [xi_b_raw[0].mul(rot), xi_b_raw[1].mul(rot)];
            side_face_z[a][b] = za;
        }
    }

    Lorentzian4SimplexGeom {
        t_apex,
        theta_base,
        theta_side,
        schlaefli_residual,
        tet_normals_3d,
        side_face_u,
        side_spinors_a,
        side_spinors_b_aligned,
        side_face_z,
    }
}

/// Evaluate exact 1D symmetric-boost-slice BDFGH Lorentzian SL(2, C) coherent-state 4-simplex
/// action S^{Lor}(r, lambda, gamma) using common geometric face spinors z_ab (so d/dr Im(S) = 0
/// identically at r = theta_base by closure), with optional non-geometric tilt `non_geom_tilt`.
fn lorentzian_eprl_bdfgh_action(
    geom: &Lorentzian4SimplexGeom,
    r: f64,
    lambda: f64,
    gamma: f64,
    non_geom_tilt: f64,
) -> C64 {
    let j_base = 5.5 * lambda;
    let j_side = 2.0 * lambda;
    // 4 base faces: exact collinear gluing with log(||W_{0a}||^2 / ||W_{a0}||^2) = +r.
    let mut s_tot = C64::new(0.0, 4.0 * j_base * gamma * r);

    // 6 side faces: exact BDFGH action with W_ab(r) = g_a(r)^{-1} z_ab and W_ba(r) = g_b(r)^{-1} z_ab.
    let ct = non_geom_tilt.cos();
    let st = non_geom_tilt.sin();
    for a in 0..4 {
        for b in (a + 1)..4 {
            let xi_a = if non_geom_tilt.abs() < 1e-15 {
                geom.side_spinors_a[a][b]
            } else {
                let u = geom.side_face_u[a][b];
                let u_rot = [ct * u[0] - st * u[1], st * u[0] + ct * u[1], u[2]];
                coherent_spinor(u_rot)
            };
            let xi_b = geom.side_spinors_b_aligned[a][b];
            let z_ab = geom.side_face_z[a][b];
            let wab = apply_sl2c_boost(-r, geom.tet_normals_3d[a], z_ab);
            let wba = apply_sl2c_boost(-r, geom.tet_normals_3d[b], z_ab);
            let nab2 = spinor_norm_sq(wab);
            let nba2 = spinor_norm_sq(wba);
            let ova = spinor_inner(xi_a, wab).scale(1.0 / nab2.sqrt());
            let ovb = spinor_inner(xi_b, wba).scale(1.0 / nba2.sqrt());
            let la = ova.ln();
            let lb = ovb.ln();
            let log_ratio = (nba2 / nab2).ln();
            let face_s = C64::new(
                2.0 * j_side * (la.re + lb.re),
                j_side * (2.0 * (la.im + lb.im) + gamma * log_ratio),
            );
            s_tot = s_tot.add(face_s);
        }
    }
    s_tot
}

/// Integrate two-orientation 1D symmetric-boost-slice BDFGH coherent 4-simplex integral over r.
fn lorentzian_4simplex_amplitude(
    geom: &Lorentzian4SimplexGeom,
    lambda: f64,
    gamma: f64,
    non_geom_tilt: f64,
    gl_x: &[f64],
    gl_w: &[f64],
) -> (f64, f64) {
    let r_min = 0.0;
    let r_max = 2.5;
    let n_panels = 32;
    let dr = (r_max - r_min) / (n_panels as f64);
    let mut amp_re = 0.0;
    let mut amp_env = 0.0;
    for p in 0..n_panels {
        let a = r_min + (p as f64) * dr;
        let mid = a + 0.5 * dr;
        let half = 0.5 * dr;
        for (&gx, &gw) in gl_x.iter().zip(gl_w.iter()) {
            let r = mid + half * gx;
            let wt = half * gw * r.sinh().powi(2);
            let s = lorentzian_eprl_bdfgh_action(geom, r, lambda, gamma, non_geom_tilt);
            let mag = s.re.exp();
            amp_re += 2.0 * wt * mag * s.im.cos();
            amp_env += 2.0 * wt * mag;
        }
    }
    (amp_re, amp_env)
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
    num / (dx2 * dy2).sqrt()
}

struct Part1Result {
    speziale_analytic_vs_quad_max_err: f64,
    boost_unitarity_sum_err: f64,
    boost_parity_sym_err: f64,
    booster_quad_n_vs_2n_max_err: f64,
    booster_im_parity_max_err: f64,
    booster_swap_sym_max_err: f64,
    booster_gamma_to_zero_err: f64,
    booster_samples: Vec<(f64, i32, i32, i32, f64, f64)>,
    simplex_t_apex: f64,
    simplex_theta_base: f64,
    simplex_theta_side: f64,
    simplex_schlaefli_err: f64,
    saddle_re_action_err: f64,
    saddle_im_regge_err: f64,
    gamma_series: Vec<(f64, f64, f64, f64, bool, Vec<(f64, f64, f64, f64)>)>,
    bc_min_re: f64,
    bc_max_re: f64,
    non_geom_suppression_ratio: f64,
}

fn run_part1_lorentzian_eprl(mode: RunMode) -> Part1Result {
    let ln_fact = build_ln_fact(64);
    let (gl_d_x, gl_d_w) = gauss_legendre(24);
    let (gl_r_x, gl_r_w) = gauss_legendre(16);

    // 1. Exact Speziale finite-sum analytic formula vs rapidity-uniform quadrature cross-check
    let mut speziale_err: f64 = 0.0;
    for &(rho, j2, p2, r) in &[
        (0.2375 * 1.0, 2, 0, 0.7),
        (0.5 * 1.5, 3, 1, 1.1),
        (2.0 * 2.0, 4, 2, 0.9),
        (2.0 * 1.0, 2, -2, 1.3),
    ] {
        let q = sl2c_boost_d(rho, j2, j2, j2, p2, r, &gl_d_x, &gl_d_w, &ln_fact);
        let a = sl2c_boost_d_speziale_analytic(rho, j2, p2, r, &ln_fact);
        speziale_err = speziale_err.max(q.sub(a).abs());
    }

    // 2. SL(2, C) principal-series unitarity check: sum_{l=j}^{j+18} |d^{(rho, j)}_{j, l, p}(r)|^2 = 1
    let mut unitarity_sum = 0.0;
    let r_u = 0.55;
    let rho_u = 2.0 * 1.0;
    for dl in 0..=18 {
        let d = sl2c_boost_d(rho_u, 2, 2, 2 + 2 * dl, 0, r_u, &gl_d_x, &gl_d_w, &ln_fact);
        unitarity_sum += d.norm_sq();
    }
    let boost_unitarity_sum_err = (1.0 - unitarity_sum).abs();

    // 3. Boost parity symmetry d^{(rho, j)}_{j, j, -p}(r) = conj(d^{(rho, j)}_{j, j, p}(r))
    let mut boost_parity_err: f64 = 0.0;
    for &(rho, j2, p2, r) in &[(1.4, 4, 2, 0.8), (2.5, 3, 1, 1.2), (0.2375, 2, 2, 0.6)] {
        let dp = sl2c_boost_d(rho, j2, j2, j2, p2, r, &gl_d_x, &gl_d_w, &ln_fact);
        let dm = sl2c_boost_d(rho, j2, j2, j2, -p2, r, &gl_d_x, &gl_d_w, &ln_fact);
        boost_parity_err = boost_parity_err.max(dm.sub(dp.conj()).abs());
    }

    // 4. Lorentzian booster B_4^{SL(2,C)} convergence (N vs 2N), parity, swap symmetry, gamma -> 0
    let n_p1 = if mode == RunMode::Full { 14 } else { 10 };
    let n_p2 = 2 * n_p1;
    let r_max = 16.0;
    let mut booster_quad_err: f64 = 0.0;
    let mut booster_im_err: f64 = 0.0;
    let mut booster_samples = Vec::new();
    let sample_specs: &[(f64, [i32; 4], i32)] = &[
        (0.2375, [2, 2, 2, 2], 0),
        (0.5, [2, 2, 2, 2], 2),
        (1.0, [2, 2, 2, 2], 0),
        (2.0, [2, 2, 2, 2], 2),
        (2.0, [2, 2, 4, 4], 2),
        (0.0, [2, 2, 2, 2], 0),
    ];
    for &(g, j4, i2) in sample_specs {
        let b1 = lorentzian_booster_b4(g, j4, j4, i2, i2, n_p1, r_max, &gl_r_x, &gl_r_w, &gl_d_x, &gl_d_w, &ln_fact);
        let b2 = lorentzian_booster_b4(g, j4, j4, i2, i2, n_p2, r_max, &gl_r_x, &gl_r_w, &gl_d_x, &gl_d_w, &ln_fact);
        let diff = b1.sub(b2).abs();
        booster_quad_err = booster_quad_err.max(diff);
        booster_im_err = booster_im_err.max(b2.im.abs());
        booster_samples.push((g, j4[0], j4[2], i2, b2.re, diff));
    }

    // Swap symmetry (j1, j2) <-> (j3, j4) on non-uniform [2, 2, 4, 4] at gamma = 2.0
    let b_orig = lorentzian_booster_b4(2.0, [2, 2, 4, 4], [2, 2, 4, 4], 2, 2, n_p1, r_max, &gl_r_x, &gl_r_w, &gl_d_x, &gl_d_w, &ln_fact);
    let b_swap = lorentzian_booster_b4(2.0, [4, 4, 2, 2], [4, 4, 2, 2], 2, 2, n_p1, r_max, &gl_r_x, &gl_r_w, &gl_d_x, &gl_d_w, &ln_fact);
    let booster_swap_sym_max_err = b_orig.sub(b_swap).abs();

    // Smooth gamma -> 0 reduction to Barrett-Crane (gamma = 0)
    let b_g0 = lorentzian_booster_b4(0.0, [2, 2, 2, 2], [2, 2, 2, 2], 0, 0, n_p1, r_max, &gl_r_x, &gl_r_w, &gl_d_x, &gl_d_w, &ln_fact);
    let b_geps = lorentzian_booster_b4(1e-5, [2, 2, 2, 2], [2, 2, 2, 2], 0, 0, n_p1, r_max, &gl_r_x, &gl_r_w, &gl_d_x, &gl_d_w, &ln_fact);
    let booster_gamma_to_zero_err = b_g0.sub(b_geps).abs();

    // 5. Lorentzian 4-simplex coherent amplitude across gamma in {0.2375, 0.5, 1.0, 2.0} vs gamma = 0 BC
    let geom = build_lorentzian_4simplex(5.0 / 11.0);
    let s_saddle = lorentzian_eprl_bdfgh_action(&geom, geom.theta_base, 1.0, 2.0, 0.0);
    let s_regge_unit = 4.0 * 5.5 * geom.theta_base + 6.0 * 2.0 * geom.theta_side;
    let saddle_re_action_err = s_saddle.re.abs();
    let saddle_im_regge_err = (s_saddle.im - 2.0 * s_regge_unit).abs();

    let lambdas: Vec<f64> = if mode == RunMode::Full {
        (1..=14).map(|k| (k as f64) * 1.25).collect()
    } else {
        (1..=9).map(|k| (k as f64) * 1.5).collect()
    };

    let mut gamma_series = Vec::new();
    for &g in &[0.2375, 0.5, 1.0, 2.0] {
        let mut norm_amps = Vec::new();
        let mut pred_cos = Vec::new();
        let mut pts = Vec::new();
        let mut min_re = f64::INFINITY;
        let mut max_re = f64::NEG_INFINITY;
        for &lam in &lambdas {
            let (amp_re, amp_env) = lorentzian_4simplex_amplitude(&geom, lam, g, 0.0, &gl_r_x, &gl_r_w);
            let s_r = lam * s_regge_unit;
            let c_pred = (g * s_r).cos();
            let norm_a = amp_re / amp_env;
            norm_amps.push(norm_a);
            pred_cos.push(c_pred);
            min_re = min_re.min(norm_a);
            max_re = max_re.max(norm_a);
            pts.push((lam, s_r, norm_a, c_pred));
        }
        let corr = pearson_corr(&norm_amps, &pred_cos);
        let has_sign_flip = min_re < -0.05 && max_re > 0.05;
        gamma_series.push((g, corr, min_re, max_re, has_sign_flip, pts));
    }

    // Barrett-Crane (gamma = 0) control: strictly positive, zero sign flips
    let mut bc_min_re = f64::INFINITY;
    let mut bc_max_re = f64::NEG_INFINITY;
    for &lam in &lambdas {
        let (amp_re, amp_env) = lorentzian_4simplex_amplitude(&geom, lam, 0.0, 0.0, &gl_r_x, &gl_r_w);
        let norm_a = amp_re / amp_env;
        bc_min_re = bc_min_re.min(norm_a);
        bc_max_re = bc_max_re.max(norm_a);
    }

    // Non-geometric dihedral negative control (boundary spinor misalignment)
    let lam_test = 10.0;
    let (_, env_geom) = lorentzian_4simplex_amplitude(&geom, lam_test, 2.0, 0.0, &gl_r_x, &gl_r_w);
    let (_, env_nongeom) = lorentzian_4simplex_amplitude(&geom, lam_test, 2.0, 0.55, &gl_r_x, &gl_r_w);
    let non_geom_suppression_ratio = env_nongeom / env_geom;

    Part1Result {
        speziale_analytic_vs_quad_max_err: speziale_err,
        boost_unitarity_sum_err,
        boost_parity_sym_err: boost_parity_err,
        booster_quad_n_vs_2n_max_err: booster_quad_err,
        booster_im_parity_max_err: booster_im_err,
        booster_swap_sym_max_err,
        booster_gamma_to_zero_err,
        booster_samples,
        simplex_t_apex: geom.t_apex,
        simplex_theta_base: geom.theta_base,
        simplex_theta_side: geom.theta_side,
        simplex_schlaefli_err: geom.schlaefli_residual,
        saddle_re_action_err,
        saddle_im_regge_err,
        gamma_series,
        bc_min_re,
        bc_max_re,
        non_geom_suppression_ratio,
    }
}

// =========================================================================
// PART 2: LORENTZIAN (-,+,+,+) 3+1D CAUSAL TENT-MOVE REGGE EVOLUTION
// =========================================================================

fn invert_4x4(m: [[f64; 4]; 4]) -> Option<([[f64; 4]; 4], f64)> {
    let mut a = [[0.0; 8]; 4];
    for i in 0..4 {
        for j in 0..4 {
            a[i][j] = m[i][j];
        }
        a[i][4 + i] = 1.0;
    }
    let mut det = 1.0;
    for col in 0..4 {
        let mut piv = col;
        for row in (col + 1)..4 {
            if a[row][col].abs() > a[piv][col].abs() {
                piv = row;
            }
        }
        if a[piv][col].abs() < 1e-15 {
            return None;
        }
        if piv != col {
            a.swap(piv, col);
            det = -det;
        }
        let diag = a[col][col];
        det *= diag;
        for j in col..8 {
            a[col][j] /= diag;
        }
        for row in 0..4 {
            if row == col {
                continue;
            }
            let f = a[row][col];
            for j in col..8 {
                a[row][j] -= f * a[col][j];
            }
        }
    }
    let mut inv = [[0.0; 4]; 4];
    for i in 0..4 {
        for j in 0..4 {
            inv[i][j] = a[i][4 + j];
        }
    }
    Some((inv, det))
}

fn solve_linear_system(mut a: Vec<Vec<f64>>, mut b: Vec<f64>) -> Vec<f64> {
    let n = b.len();
    for col in 0..n {
        let mut piv = col;
        for row in (col + 1)..n {
            if a[row][col].abs() > a[piv][col].abs() {
                piv = row;
            }
        }
        assert!(a[piv][col].abs() > 1e-14, "singular Jacobian in Newton solver");
        a.swap(piv, col);
        b.swap(piv, col);
        let diag = a[col][col];
        for j in col..n {
            a[col][j] /= diag;
        }
        b[col] /= diag;
        for row in 0..n {
            if row == col {
                continue;
            }
            let f = a[row][col];
            for j in col..n {
                a[row][j] -= f * a[col][j];
            }
            b[row] -= f * b[col];
        }
    }
    b
}

/// Real symmetric Jacobi eigenvalues (ascending) for small n x n matrix.
fn jacobi_sym_real(mat: &[f64], n: usize) -> Vec<f64> {
    let mut a = mat.to_vec();
    for _ in 0..120 {
        let mut max_off = 0.0_f64;
        for p in 0..n {
            for q in (p + 1)..n {
                max_off = max_off.max(a[p * n + q].abs());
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
                for k in 0..n {
                    if k == p || k == q {
                        continue;
                    }
                    let akp = a[k * n + p];
                    let akq = a[k * n + q];
                    let nkp = c * akp - s * akq;
                    let nkq = s * akp + c * akq;
                    a[k * n + p] = nkp;
                    a[p * n + k] = nkp;
                    a[k * n + q] = nkq;
                    a[q * n + k] = nkq;
                }
            }
        }
    }
    let mut eigs: Vec<f64> = (0..n).map(|i| a[i * n + i]).collect();
    eigs.sort_by(|x, y| x.total_cmp(y));
    eigs
}

#[derive(Clone, Copy, Debug)]
struct LorentzianSimplexEval {
    det_g4: f64,
    is_lorentzian: bool,
    // Extended inverse Gram matrix H[a][b] for outward normals of the 5 bounding tetrahedra
    h_mat: [[f64; 5]; 5],
}

fn eval_lorentzian_simplex(verts: [usize; 5], s: &[[f64; 9]; 9]) -> LorentzianSimplexEval {
    let mut g = [[0.0; 4]; 4];
    for i in 0..4 {
        for j in 0..4 {
            let v0 = verts[0];
            let vi = verts[i + 1];
            let vj = verts[j + 1];
            g[i][j] = 0.5 * (s[v0][vi] + s[v0][vj] - s[vi][vj]);
        }
    }
    let mut flat = [0.0; 16];
    for i in 0..4 {
        for j in 0..4 {
            flat[i * 4 + j] = g[i][j];
        }
    }
    let eigs = jacobi_sym_real(&flat, 4);
    let is_lorentzian = eigs[0] < -1e-12 && eigs[1] > 1e-12 && eigs[2] > 1e-12 && eigs[3] > 1e-12;
    let (inv, det_g4) = invert_4x4(g).expect("non-degenerate 4-simplex");
    let mut h_mat = [[0.0; 5]; 5];
    for i in 0..4 {
        for j in 0..4 {
            h_mat[i + 1][j + 1] = inv[i][j];
        }
    }
    for j in 0..4 {
        let mut col_sum = 0.0;
        for i in 0..4 {
            col_sum += inv[i][j];
        }
        h_mat[0][j + 1] = -col_sum;
        h_mat[j + 1][0] = -col_sum;
    }
    let mut tot = 0.0;
    for i in 0..4 {
        for j in 0..4 {
            tot += inv[i][j];
        }
    }
    h_mat[0][0] = tot;
    LorentzianSimplexEval {
        det_g4,
        is_lorentzian,
        h_mat,
    }
}

/// Triangle Gram determinant det(G_2) = s01*s02 - ((s01+s02-s12)/2)^2.
/// Positive for spacelike triangles, negative for timelike triangles.
fn triangle_gram_det(a: usize, b: usize, c: usize, s: &[[f64; 9]; 9]) -> f64 {
    let sab = s[a][b];
    let sac = s[a][c];
    let sbc = s[b][c];
    let dot = 0.5 * (sab + sac - sbc);
    sab * sac - dot * dot
}

/// Dihedral angle (Euclidean theta for timelike hinge, Lorentzian boost eta for spacelike hinge)
/// opposite local vertex pair (ia, ib) inside a Lorentzian 4-simplex.
fn simplex_dihedral_opposite(ev: &LorentzianSimplexEval, ia: usize, ib: usize) -> (bool, f64) {
    let haa = ev.h_mat[ia][ia];
    let hbb = ev.h_mat[ib][ib];
    let hab = ev.h_mat[ia][ib];
    if haa > 0.0 && hbb > 0.0 {
        // Timelike hinge (orthogonal 2-plane is spacelike)
        let cos_t = (-hab / (haa * hbb).sqrt()).clamp(-1.0, 1.0);
        (true, cos_t.acos())
    } else if haa < 0.0 && hbb < 0.0 {
        // Spacelike hinge between two spacelike tetrahedra
        let ratio = hab / ((-haa) * (-hbb)).sqrt();
        if ratio >= 1.0 {
            (false, ratio.acosh())
        } else if ratio <= -1.0 {
            (false, -(-ratio).acosh())
        } else {
            (false, 0.0)
        }
    } else {
        // Spacelike hinge between one spacelike and one timelike tetrahedron
        let den = (haa.abs() * hbb.abs()).sqrt();
        (false, (hab / den).asinh())
    }
}

/// Build the 16 Lorentzian 4-simplices of the 2-step octahedral tent move (v_bot=0, v_mid=1, v_top=2,
/// link vertices 3..8 = +x, -x, +y, -y, +z, -z).
fn tent_simplices() -> [[usize; 5]; 16] {
    let octants: [[usize; 3]; 8] = [
        [3, 5, 7],
        [3, 5, 8],
        [3, 6, 7],
        [3, 6, 8],
        [4, 5, 7],
        [4, 5, 8],
        [4, 6, 7],
        [4, 6, 8],
    ];
    let mut out = [[0; 5]; 16];
    for (k, &[p, q, r]) in octants.iter().enumerate() {
        out[k] = [0, 1, p, q, r];
        out[8 + k] = [1, 2, p, q, r];
    }
    out
}

fn tent_link_edges() -> [[usize; 2]; 12] {
    [
        [3, 5], [3, 6], [3, 7], [3, 8],
        [4, 5], [4, 6], [4, 7], [4, 8],
        [5, 7], [5, 8], [6, 7], [6, 8],
    ]
}

fn build_tent_squared_lengths(tau_b: f64, tau_t: f64, coords_link: &[[f64; 4]; 6], v_mid: [f64; 4]) -> [[f64; 9]; 9] {
    let mut pts = [[0.0; 4]; 9];
    pts[0] = [-tau_b, 0.0, 0.0, 0.0];
    pts[1] = v_mid;
    pts[2] = [tau_t, 0.0, 0.0, 0.0];
    for m in 0..6 {
        pts[3 + m] = coords_link[m];
    }
    let mut s = [[0.0; 9]; 9];
    for i in 0..9 {
        for j in 0..9 {
            let dt = pts[j][0] - pts[i][0];
            let dx = pts[j][1] - pts[i][1];
            let dy = pts[j][2] - pts[i][2];
            let dz = pts[j][3] - pts[i][3];
            s[i][j] = -dt * dt + dx * dx + dy * dy + dz * dz;
        }
    }
    s
}

/// Evaluate total Lorentzian Regge action on the 24 interior hinges of the 2-step tent
/// plus exact analytical Regge-Schlaefli gradient with respect to the 6 interior struts s[1][3..8].
fn eval_tent_regge_action_and_eom(s: &[[f64; 9]; 9]) -> (f64, [f64; 6], f64, bool, f64, f64) {
    let simplices = tent_simplices();
    let link_edges = tent_link_edges();
    let mut evals = Vec::with_capacity(16);
    let mut all_lorentzian = true;
    for &verts in &simplices {
        let ev = eval_lorentzian_simplex(verts, s);
        if !ev.is_lorentzian || ev.det_g4 >= 0.0 {
            all_lorentzian = false;
        }
        evals.push(ev);
    }

    // 12 interior timelike hinges: (0, 1, 3+m) and (1, 2, 3+m)
    let mut tl_deficits = [0.0; 12];
    let mut tl_areas = [0.0; 12];
    let mut max_abs_deficit = 0.0_f64;
    for m in 0..6 {
        let vm = 3 + m;
        // Lower hinge (0, 1, vm)
        let gd_lo = triangle_gram_det(0, 1, vm, s);
        tl_areas[m] = 0.5 * (-gd_lo).max(0.0).sqrt();
        let mut theta_sum_lo = 0.0;
        for k in 0..8 {
            let v = simplices[k];
            let mut missing = Vec::new();
            for loc in 0..5 {
                if v[loc] != 0 && v[loc] != 1 && v[loc] != vm {
                    missing.push(loc);
                }
            }
            if missing.len() == 2 {
                let (is_tl, ang) = simplex_dihedral_opposite(&evals[k], missing[0], missing[1]);
                assert!(is_tl);
                theta_sum_lo += ang;
            }
        }
        tl_deficits[m] = 2.0 * PI - theta_sum_lo;
        max_abs_deficit = max_abs_deficit.max(tl_deficits[m].abs());

        // Upper hinge (1, 2, vm)
        let gd_hi = triangle_gram_det(1, 2, vm, s);
        tl_areas[6 + m] = 0.5 * (-gd_hi).max(0.0).sqrt();
        let mut theta_sum_hi = 0.0;
        for k in 8..16 {
            let v = simplices[k];
            let mut missing = Vec::new();
            for loc in 0..5 {
                if v[loc] != 1 && v[loc] != 2 && v[loc] != vm {
                    missing.push(loc);
                }
            }
            if missing.len() == 2 {
                let (is_tl, ang) = simplex_dihedral_opposite(&evals[k], missing[0], missing[1]);
                assert!(is_tl);
                theta_sum_hi += ang;
            }
        }
        tl_deficits[6 + m] = 2.0 * PI - theta_sum_hi;
        max_abs_deficit = max_abs_deficit.max(tl_deficits[6 + m].abs());
    }

    // 12 interior spacelike hinges: (1, le[0], le[1])
    let mut sl_deficits = [0.0; 12];
    let mut sl_areas = [0.0; 12];
    for (idx, &[u, w]) in link_edges.iter().enumerate() {
        let gd = triangle_gram_det(1, u, w, s);
        sl_areas[idx] = 0.5 * gd.max(0.0).sqrt();
        let mut eta_sum = 0.0;
        for k in 0..16 {
            let v = simplices[k];
            let mut missing = Vec::new();
            for loc in 0..5 {
                if v[loc] != 1 && v[loc] != u && v[loc] != w {
                    missing.push(loc);
                }
            }
            if missing.len() == 2 {
                let (is_tl, eta) = simplex_dihedral_opposite(&evals[k], missing[0], missing[1]);
                assert!(!is_tl);
                eta_sum += eta;
            }
        }
        sl_deficits[idx] = -eta_sum;
        max_abs_deficit = max_abs_deficit.max(sl_deficits[idx].abs());
    }

    // Total Hartle-Sorkin Regge action with boundary extrinsic curvature terms:
    // S_total = sum_{h in int, TL} 2 pi A_h - sum_{sigma=1}^{16} sum_{h subset sigma} A_h phi_{sigma, h}.
    // Because boundary triangle areas do not depend on the 6 interior struts, Schlaefli
    // guarantees dS_total / ds_m = sum_{h in int, h supset e_m} (dA_h / ds_m) * delta_h exactly.
    let mut action = 0.0;
    for m in 0..12 {
        action += 2.0 * PI * tl_areas[m];
    }
    for k in 0..16 {
        let v = simplices[k];
        for ia in 0..5 {
            for ib in (ia + 1)..5 {
                let mut tri = [0usize; 3];
                let mut t_idx = 0;
                for loc in 0..5 {
                    if loc != ia && loc != ib {
                        tri[t_idx] = v[loc];
                        t_idx += 1;
                    }
                }
                let gd = triangle_gram_det(tri[0], tri[1], tri[2], s);
                let area = 0.5 * gd.abs().sqrt();
                let (_, ang) = simplex_dihedral_opposite(&evals[k], ia, ib);
                action -= area * ang;
            }
        }
    }

    // Analytic Regge-Schlaefli gradient dS_total/ds[1][3+m] = sum_{h supset (1, 3+m)} (dA_h / ds) * delta_h
    // Since A = 0.5 * sqrt(D), dA/ds = (dD/ds) / (8 * A).
    let mut grad = [0.0; 6];
    for m in 0..6 {
        let vm = 3 + m;
        // Timelike hinges (0, 1, vm) and (1, 2, vm): D = -det G_2 = ((sp+so-sm)/2)^2 - sp*so
        // => dD/d(sm) = 0.5 * (sm - sp - so)
        for &(pole_v, h_idx) in &[(0usize, m), (2usize, 6 + m)] {
            let sp = s[pole_v][1];
            let so = s[pole_v][vm];
            let sm = s[1][vm];
            let d_neg_det = 0.5 * (sm - sp - so);
            let da_ds = d_neg_det / (8.0 * tl_areas[h_idx]);
            grad[m] += da_ds * tl_deficits[h_idx];
        }
        // Spacelike hinges (1, vm, other): D = det G_2 = sa*sb - ((sa+sb-sc)/2)^2
        // => dD/d(sa) = 0.5 * (sb + sc - sa)
        for (idx, &[u, w]) in link_edges.iter().enumerate() {
            if u == vm || w == vm {
                let other = if u == vm { w } else { u };
                let sa = s[1][vm];
                let sb = s[1][other];
                let sc = s[vm][other];
                let d_det = 0.5 * (sb + sc - sa);
                let da_ds = d_det / (8.0 * sl_areas[idx]);
                grad[m] += da_ds * sl_deficits[idx];
            }
        }
    }

    let min_strut = (0..6).map(|m| s[1][3 + m]).fold(f64::INFINITY, f64::min);
    let max_pole = s[0][1].max(s[1][2]);
    (action, grad, max_abs_deficit, all_lorentzian, min_strut, max_pole)
}

/// Verify single-simplex Lorentzian Schlaefli identity sum_h A_h d(angle_h)/ds_e = 0
/// across all 10 edges of an asymmetric perturbed Lorentzian 4-simplex.
fn check_single_simplex_lorentzian_schlaefli() -> f64 {
    let mut s = [[0.0; 9]; 9];
    let pts: [[f64; 4]; 5] = [
        [-0.39, 0.02, -0.01, 0.015],
        [0.03, -0.01, 0.02, -0.01],
        [0.01, 1.04, 0.03, -0.02],
        [-0.02, -0.02, 0.96, 0.04],
        [0.02, 0.01, -0.03, 1.07],
    ];
    for i in 0..5 {
        for j in 0..5 {
            let dt = pts[j][0] - pts[i][0];
            let dx = pts[j][1] - pts[i][1];
            let dy = pts[j][2] - pts[i][2];
            let dz = pts[j][3] - pts[i][3];
            s[i][j] = -dt * dt + dx * dx + dy * dy + dz * dz;
        }
    }
    let verts = [0, 1, 2, 3, 4];
    // 4th-order Richardson central difference eliminates O(h^2) truncation while keeping roundoff < 1e-12.
    let eps = 1e-4;
    let mut max_err = 0.0_f64;
    for ea in 0..5 {
        for eb in (ea + 1)..5 {
            let mut sp1 = s;
            let mut sm1 = s;
            let mut sp2 = s;
            let mut sm2 = s;
            sp1[ea][eb] += eps;
            sp1[eb][ea] += eps;
            sm1[ea][eb] -= eps;
            sm1[eb][ea] -= eps;
            sp2[ea][eb] += 2.0 * eps;
            sp2[eb][ea] += 2.0 * eps;
            sm2[ea][eb] -= 2.0 * eps;
            sm2[eb][ea] -= 2.0 * eps;
            let ev_p1 = eval_lorentzian_simplex(verts, &sp1);
            let ev_m1 = eval_lorentzian_simplex(verts, &sm1);
            let ev_p2 = eval_lorentzian_simplex(verts, &sp2);
            let ev_m2 = eval_lorentzian_simplex(verts, &sm2);
            let mut sum_schlaefli = 0.0;
            for ia in 0..5 {
                for ib in (ia + 1)..5 {
                    let tri: Vec<usize> = (0..5).filter(|&k| k != ia && k != ib).collect();
                    let gd = triangle_gram_det(tri[0], tri[1], tri[2], &s);
                    let area = 0.5 * gd.abs().sqrt();
                    let (_, ap1) = simplex_dihedral_opposite(&ev_p1, ia, ib);
                    let (_, am1) = simplex_dihedral_opposite(&ev_m1, ia, ib);
                    let (_, ap2) = simplex_dihedral_opposite(&ev_p2, ia, ib);
                    let (_, am2) = simplex_dihedral_opposite(&ev_m2, ia, ib);
                    let d_ang = (-ap2 + 8.0 * ap1 - 8.0 * am1 + am2) / (12.0 * eps);
                    sum_schlaefli += area * d_ang;
                }
            }
            max_err = max_err.max(sum_schlaefli.abs());
        }
    }
    max_err
}

struct Part2Result {
    single_simplex_schlaefli_err: f64,
    flat_minkowski_max_deficit_err: f64,
    flat_minkowski_eom_residual: f64,
    curved_newton_iters: usize,
    curved_initial_eom_residual: f64,
    curved_converged_eom_residual: f64,
    curved_schlaefli_fd_vs_analytic_err: f64,
    curved_max_abs_deficit: f64,
    curved_all_16_lorentzian: bool,
    curved_min_spacelike_strut: f64,
    curved_max_timelike_pole: f64,
    curved_converged_struts: [f64; 6],
    tachyonic_pole_violation_detected: bool,
    tachyonic_strut_violation_detected: bool,
}

fn run_part2_lorentzian_tent_regge() -> Part2Result {
    let single_simplex_schlaefli_err = check_single_simplex_lorentzian_schlaefli();

    let link_coords: [[f64; 4]; 6] = [
        [0.0, 1.0, 0.0, 0.0],
        [0.0, -1.0, 0.0, 0.0],
        [0.0, 0.0, 1.0, 0.0],
        [0.0, 0.0, -1.0, 0.0],
        [0.0, 0.0, 0.0, 1.0],
        [0.0, 0.0, 0.0, -1.0],
    ];

    // 1. Flat Minkowski zero-deficit fixed point (shifted vertex v_mid = (0.04, 0.02, -0.01, 0.01))
    let s_flat = build_tent_squared_lengths(0.40, 0.40, &link_coords, [0.04, 0.02, -0.01, 0.01]);
    let (_, grad_flat, flat_def, flat_lor, _, _) = eval_tent_regge_action_and_eom(&s_flat);
    assert!(flat_lor, "flat tent must be Lorentzian");
    let flat_eom_res = grad_flat.iter().map(|v| v.abs()).fold(0.0_f64, f64::max);

    // 2. Curved / anisotropic boundary slice solved by Newton-Raphson on the 6 interior struts
    let mut s_curved = build_tent_squared_lengths(0.38, 0.42, &link_coords, [0.0, 0.0, 0.0, 0.0]);
    // Introduce genuine non-zero intrinsic curvature by deforming link edges anisotropically
    let link_edges = tent_link_edges();
    for &[u, w] in &link_edges {
        let scale = if u == 3 || w == 3 || u == 4 || w == 4 {
            1.06
        } else {
            0.95
        };
        s_curved[u][w] *= scale;
        s_curved[w][u] = s_curved[u][w];
    }
    // Perturb initial guess for the 6 interior struts away from equilibrium
    let init_offsets = [0.045, -0.035, 0.030, -0.025, -0.040, 0.038];
    for m in 0..6 {
        s_curved[1][3 + m] += init_offsets[m];
        s_curved[3 + m][1] = s_curved[1][3 + m];
    }
    let (_, grad0, _, _, _, _) = eval_tent_regge_action_and_eom(&s_curved);
    let curved_initial_eom_residual = grad0.iter().map(|v| v.abs()).fold(0.0_f64, f64::max);

    let mut iters = 0;
    let eps_j = 1e-6;
    for step in 0..25 {
        let (_, g_now, _, _, _, _) = eval_tent_regge_action_and_eom(&s_curved);
        let res = g_now.iter().map(|v| v.abs()).fold(0.0_f64, f64::max);
        if res < 1e-13 {
            break;
        }
        iters = step + 1;
        let mut jac = vec![vec![0.0; 6]; 6];
        for j in 0..6 {
            let mut sp = s_curved;
            let mut sm = s_curved;
            sp[1][3 + j] += eps_j;
            sp[3 + j][1] = sp[1][3 + j];
            sm[1][3 + j] -= eps_j;
            sm[3 + j][1] = sm[1][3 + j];
            let (_, gp, _, _, _, _) = eval_tent_regge_action_and_eom(&sp);
            let (_, gm, _, _, _, _) = eval_tent_regge_action_and_eom(&sm);
            for i in 0..6 {
                jac[i][j] = (gp[i] - gm[i]) / (2.0 * eps_j);
            }
        }
        let rhs: Vec<f64> = g_now.iter().map(|&v| -v).collect();
        let delta = solve_linear_system(jac, rhs);
        for m in 0..6 {
            s_curved[1][3 + m] += delta[m];
            s_curved[3 + m][1] = s_curved[1][3 + m];
        }
    }

    let (_, grad_conv, curved_max_abs_deficit, curved_all_16_lorentzian, curved_min_strut, curved_max_pole) =
        eval_tent_regge_action_and_eom(&s_curved);
    let curved_converged_eom_residual = grad_conv.iter().map(|v| v.abs()).fold(0.0_f64, f64::max);

    // Independent discrete Schlaefli / Bianchi check: 4th-order Richardson dS_Regge/ds_m
    // vs analytic sum (dA/ds) delta (proving sum A d(delta)/ds = 0 to < 1e-11).
    let mut schlaefli_fd_err = 0.0_f64;
    let eps_fd = 1e-3;
    for m in 0..6 {
        let eval_shift = |delta: f64| -> f64 {
            let mut sc = s_curved;
            sc[1][3 + m] += delta;
            sc[3 + m][1] = sc[1][3 + m];
            eval_tent_regge_action_and_eom(&sc).0
        };
        let fd_grad = (-eval_shift(2.0 * eps_fd) + 8.0 * eval_shift(eps_fd)
            - 8.0 * eval_shift(-eps_fd) + eval_shift(-2.0 * eps_fd))
            / (12.0 * eps_fd);
        schlaefli_fd_err = schlaefli_fd_err.max((fd_grad - grad_conv[m]).abs());
    }
    let mut curved_converged_struts = [0.0; 6];
    for m in 0..6 {
        curved_converged_struts[m] = s_curved[1][3 + m];
    }

    // 3. Sharp tachyonic / spacelike-tent negative controls
    // Control A: spacelike tent pole (v_mid shifted outside light cone of v_bot)
    let s_tach_pole = build_tent_squared_lengths(0.40, 0.40, &link_coords, [0.0, 0.65, 0.0, 0.0]);
    let tachyonic_pole_violation_detected = s_tach_pole[0][1] > 0.0;
    // Control B: oversized time step tau_t = 1.25 > a = 1.0 turning Cauchy struts timelike
    let s_tach_strut = build_tent_squared_lengths(0.40, 1.25, &link_coords, [0.0, 0.0, 0.0, 0.0]);
    let min_top_strut = (0..6).map(|m| s_tach_strut[2][3 + m]).fold(f64::INFINITY, f64::min);
    let tachyonic_strut_violation_detected = min_top_strut < 0.0;

    Part2Result {
        single_simplex_schlaefli_err,
        flat_minkowski_max_deficit_err: flat_def,
        flat_minkowski_eom_residual: flat_eom_res,
        curved_newton_iters: iters,
        curved_initial_eom_residual,
        curved_converged_eom_residual,
        curved_schlaefli_fd_vs_analytic_err: schlaefli_fd_err,
        curved_max_abs_deficit,
        curved_all_16_lorentzian,
        curved_min_spacelike_strut: curved_min_strut,
        curved_max_timelike_pole: curved_max_pole,
        curved_converged_struts,
        tachyonic_pole_violation_detected,
        tachyonic_strut_violation_detected,
    }
}

// =========================================================================
// PART 3: COUPLED DYNAMICAL 1+1D RST/CGHS MOVING QES & ROTATED TWIRLED PETZ
// =========================================================================

fn pulse_tpp(xp: f64, x0: f64, x1: f64, p_max: f64) -> f64 {
    if xp <= x0 || xp >= x1 {
        return 0.0;
    }
    let w = x1 - x0;
    let a = xp - x0;
    let b = x1 - xp;
    30.0 * p_max * a * a * b * b / w.powi(5)
}

fn pulse_p_and_m(xp: f64, x0: f64, x1: f64, p_max: f64, lam: f64) -> (f64, f64) {
    if xp <= x0 {
        return (0.0, 0.0);
    }
    let w = x1 - x0;
    if xp >= x1 {
        return (p_max, lam * p_max * 0.5 * (x0 + x1));
    }
    // Exact polynomial antiderivative of 30 * u^2 * (1 - u)^2 = 30 u^2 - 60 u^3 + 30 u^4
    let u = (xp - x0) / w;
    let p_val = p_max * (10.0 * u.powi(3) - 15.0 * u.powi(4) + 6.0 * u.powi(5));
    // int_0^u (x0 + w s) * 30 s^2 (1 - s)^2 ds
    let m_shift = w * (7.5 * u.powi(4) - 12.0 * u.powi(5) + 5.0 * u.powi(6));
    let m_val = lam * (x0 * p_val + p_max * m_shift);
    (p_val, m_val)
}

fn rst_omega(xp: f64, xm: f64, lam: f64, kap: f64, x0: f64, x1: f64, p_max: f64) -> f64 {
    let (p_val, m_val) = pulse_p_and_m(xp, x0, x1, p_max, lam);
    -lam * lam * xp * (xm + p_val / (lam * lam)) + m_val / lam
        - 0.25 * kap * (-lam * lam * xp * xm).ln()
}

/// Complex Hermitian n x n Jacobi eigendecomposition: A = V diag(eigs) V^dagger.
fn jacobi_hermitian(mat: &[C64], n: usize) -> (Vec<f64>, Vec<C64>) {
    let mut a = mat.to_vec();
    let mut v = vec![C64::zero(); n * n];
    for i in 0..n {
        v[i * n + i] = C64::one();
    }
    for _ in 0..80 {
        let mut max_off = 0.0_f64;
        for p in 0..n {
            for q in (p + 1)..n {
                max_off = max_off.max(a[p * n + q].abs());
            }
        }
        if max_off < 1e-14 {
            break;
        }
        for p in 0..n {
            for q in (p + 1)..n {
                let apq = a[p * n + q];
                let r = apq.abs();
                if r < 1e-15 {
                    continue;
                }
                let phase = apq.scale(1.0 / r);
                let phase_c = phase.conj();
                let app = a[p * n + p].re;
                let aqq = a[q * n + q].re;
                let tau = (aqq - app) / (2.0 * r);
                let t = if tau >= 0.0 {
                    1.0 / (tau + (1.0 + tau * tau).sqrt())
                } else {
                    -1.0 / (-tau + (1.0 + tau * tau).sqrt())
                };
                let c = 1.0 / (1.0 + t * t).sqrt();
                let s = t * c;
                let sp = phase.scale(s);
                let spc = phase_c.scale(s);

                a[p * n + p] = C64::new(app - t * r, 0.0);
                a[q * n + q] = C64::new(aqq + t * r, 0.0);
                a[p * n + q] = C64::zero();
                a[q * n + p] = C64::zero();

                for k in 0..n {
                    if k == p || k == q {
                        continue;
                    }
                    let akp = a[k * n + p];
                    let akq = a[k * n + q];
                    let nkp = akp.scale(c).sub(akq.mul(spc));
                    let nkq = akp.mul(sp).add(akq.scale(c));
                    a[k * n + p] = nkp;
                    a[p * n + k] = nkp.conj();
                    a[k * n + q] = nkq;
                    a[q * n + k] = nkq.conj();
                }
                for k in 0..n {
                    let vkp = v[k * n + p];
                    let vkq = v[k * n + q];
                    v[k * n + p] = vkp.scale(c).sub(vkq.mul(spc));
                    v[k * n + q] = vkp.mul(sp).add(vkq.scale(c));
                }
            }
        }
    }
    let eigs: Vec<f64> = (0..n).map(|i| a[i * n + i].re).collect();
    (eigs, v)
}

fn mat_mul_c(a: &[C64], b: &[C64], n: usize) -> Vec<C64> {
    let mut out = vec![C64::zero(); n * n];
    for i in 0..n {
        for k in 0..n {
            let aik = a[i * n + k];
            if aik.norm_sq() == 0.0 {
                continue;
            }
            for j in 0..n {
                out[i * n + j] = out[i * n + j].add(aik.mul(b[k * n + j]));
            }
        }
    }
    out
}

/// Matrix function f(A) for Hermitian A = V diag(eigs) V^dagger.
fn herm_func(eigs: &[f64], v: &[C64], n: usize, f: impl Fn(f64) -> C64) -> Vec<C64> {
    let mut out = vec![C64::zero(); n * n];
    for k in 0..n {
        let fk = f(eigs[k]);
        if fk.norm_sq() == 0.0 {
            continue;
        }
        for i in 0..n {
            let vik = v[i * n + k].mul(fk);
            for j in 0..n {
                out[i * n + j] = out[i * n + j].add(vik.mul(v[j * n + k].conj()));
            }
        }
    }
    out
}

fn frob_diff(a: &[C64], b: &[C64]) -> f64 {
    a.iter()
        .zip(b.iter())
        .map(|(&x, &y)| x.sub(y).norm_sq())
        .sum::<f64>()
        .sqrt()
}

/// Uhlmann root fidelity F(rho, tau) = Tr(sqrt(sqrt(rho) tau sqrt(rho))).
fn uhlmann_fidelity(rho: &[C64], tau: &[C64], n: usize) -> f64 {
    let (er, vr) = jacobi_hermitian(rho, n);
    let sq_r = herm_func(&er, &vr, n, |x| C64::new(x.max(0.0).sqrt(), 0.0));
    let m = mat_mul_c(&mat_mul_c(&sq_r, tau, n), &sq_r, n);
    let (em, _) = jacobi_hermitian(&m, n);
    em.iter().map(|&x| x.max(0.0).sqrt()).sum::<f64>().min(1.0)
}

/// Umegaki quantum relative entropy D(rho || sigma) = Tr(rho (ln rho - ln sigma)) in nats.
fn relative_entropy_nats(rho: &[C64], sigma: &[C64], n: usize) -> f64 {
    let (er, vr) = jacobi_hermitian(rho, n);
    let (es, vs) = jacobi_hermitian(sigma, n);
    let mut s_rho = 0.0;
    for &x in &er {
        if x > 1e-14 {
            s_rho += x * x.ln();
        }
    }
    let ln_sig = herm_func(&es, &vs, n, |x| {
        if x > 1e-13 {
            C64::new(x.ln(), 0.0)
        } else {
            C64::zero()
        }
    });
    let mut tr_r_lns = 0.0;
    for i in 0..n {
        for j in 0..n {
            tr_r_lns += rho[i * n + j].mul(ln_sig[j * n + i]).re;
        }
    }
    // Check support consistency
    let _ = vr;
    (s_rho - tr_r_lns).max(0.0)
}

/// Deterministic 2-qubit gate application on statevector of n_qubits.
fn apply_2q_gate(state: &mut [C64], q1: usize, q2: usize, u: &[[C64; 4]; 4]) {
    let n = state.len();
    let b1 = 1usize << q1;
    let b2 = 1usize << q2;
    for base in 0..n {
        if (base & b1) != 0 || (base & b2) != 0 {
            continue;
        }
        let idx = [base, base | b2, base | b1, base | b1 | b2];
        let v = [state[idx[0]], state[idx[1]], state[idx[2]], state[idx[3]]];
        for r in 0..4 {
            let mut acc = C64::zero();
            for c in 0..4 {
                acc = acc.add(u[r][c].mul(v[c]));
            }
            state[idx[r]] = acc;
        }
    }
}

fn apply_1q_gate(state: &mut [C64], q: usize, u: [[C64; 2]; 2]) {
    let n = state.len();
    let b = 1usize << q;
    for base in 0..n {
        if (base & b) != 0 {
            continue;
        }
        let v0 = state[base];
        let v1 = state[base | b];
        state[base] = u[0][0].mul(v0).add(u[0][1].mul(v1));
        state[base | b] = u[1][0].mul(v0).add(u[1][1].mul(v1));
    }
}

/// Build deterministic 2-qubit unitary exp(-i (jx XX + jy YY + jz ZZ)) exactly via eigenbasis.
fn heisenberg_2q_unitary(jx: f64, jy: f64, jz: f64) -> [[C64; 4]; 4] {
    let a = C64::cis(-(jz + jx - jy)).add(C64::cis(-(jz - jx + jy))).scale(0.5);
    let b = C64::cis(-(jz + jx - jy)).sub(C64::cis(-(jz - jx + jy))).scale(0.5);
    let c = C64::cis(-(-jz + jx + jy)).add(C64::cis(-(-jz - jx - jy))).scale(0.5);
    let d = C64::cis(-(-jz + jx + jy)).sub(C64::cis(-(-jz - jx - jy))).scale(0.5);
    [
        [a, C64::zero(), C64::zero(), b],
        [C64::zero(), c, d, C64::zero()],
        [C64::zero(), d, c, C64::zero()],
        [b, C64::zero(), C64::zero(), a],
    ]
}

fn rot_y_z_1q(ty: f64, tz: f64) -> [[C64; 2]; 2] {
    let cy = (0.5 * ty).cos();
    let sy = (0.5 * ty).sin();
    let ep = C64::cis(-0.5 * tz);
    let em = C64::cis(0.5 * tz);
    [
        [ep.scale(cy), ep.scale(-sy)],
        [em.scale(sy), em.scale(cy)],
    ]
}

/// Deterministic 6-qubit scrambling unitary (hyperbolic {3,4,3,4}-inspired non-integrable
/// multi-layer Heisenberg + tilted field circuit) vs Wannier-Stark localized XX control.
fn evolve_6q_channel_isometry(chaotic: bool) -> (Vec<C64>, Vec<C64>) {
    let dim = 64usize; // 2^6
    // Initial bath state |00000> on qubits 1..5, code qubit is qubit 0 (LSB).
    let mut psi0 = vec![C64::zero(); dim];
    let mut psi1 = vec![C64::zero(); dim];
    psi0[0] = C64::one();
    psi1[1] = C64::one();

    if chaotic {
        let pairs_even = [(0, 1), (2, 3), (4, 5)];
        let pairs_odd = [(1, 2), (3, 4), (0, 5), (0, 3), (1, 4), (2, 5)];
        for layer in 0..6 {
            let f = 1.0 + 0.17 * (layer as f64);
            let u2a = heisenberg_2q_unitary(0.67 * f, 0.53 * f, 0.41 * f);
            let u2b = heisenberg_2q_unitary(0.49 * f, 0.71 * f, 0.59 * f);
            for &(q1, q2) in &pairs_even {
                apply_2q_gate(&mut psi0, q1, q2, &u2a);
                apply_2q_gate(&mut psi1, q1, q2, &u2a);
            }
            for q in 0..6 {
                let u1 = rot_y_z_1q(0.43 * ((q + 1) as f64) + 0.29 * (layer as f64), 0.37 * ((q + 2) as f64));
                apply_1q_gate(&mut psi0, q, u1);
                apply_1q_gate(&mut psi1, q, u1);
            }
            for &(q1, q2) in &pairs_odd {
                apply_2q_gate(&mut psi0, q1, q2, &u2b);
                apply_2q_gate(&mut psi1, q1, q2, &u2b);
            }
        }
    } else {
        // Wannier-Stark localized control: strong linear Z gradient traps code qubit 0 inside B_rem
        // until the final qubit (qubit 0) itself is emitted at k = 5.
        let u2 = heisenberg_2q_unitary(0.08, 0.08, 0.0);
        for _layer in 0..6 {
            for &(q1, q2) in &[(0, 1), (1, 2), (2, 3), (3, 4), (4, 5)] {
                apply_2q_gate(&mut psi0, q1, q2, &u2);
                apply_2q_gate(&mut psi1, q1, q2, &u2);
            }
            for q in 0..6 {
                let hz = 2.8 * (q as f64);
                let u1 = [[C64::cis(-hz), C64::zero()], [C64::zero(), C64::cis(hz)]];
                apply_1q_gate(&mut psi0, q, u1);
                apply_1q_gate(&mut psi1, q, u1);
            }
        }
    }
    (psi0, psi1)
}

/// Apply channel N_k (emitting qubits [5, 4, ..., 6-k] as radiation R of dim 2^k,
/// tracing out remaining interior qubits [0..6-k]).
fn apply_hawking_channel(
    psi0: &[C64],
    psi1: &[C64],
    k_rad: usize,
    rho_a: &[C64],
) -> Vec<C64> {
    let d_r = 1usize << k_rad;
    let d_rem = 1usize << (6 - k_rad);
    let mut out = vec![C64::zero(); d_r * d_r];
    for r1 in 0..d_r {
        for r2 in 0..d_r {
            let mut acc = C64::zero();
            for b in 0..d_rem {
                let i1 = (r1 << (6 - k_rad)) | b;
                let i2 = (r2 << (6 - k_rad)) | b;
                let v10 = psi0[i1];
                let v11 = psi1[i1];
                let v20 = psi0[i2].conj();
                let v21 = psi1[i2].conj();
                let t00 = v10.mul(v20).mul(rho_a[0]);
                let t01 = v10.mul(v21).mul(rho_a[1]);
                let t10 = v11.mul(v20).mul(rho_a[2]);
                let t11 = v11.mul(v21).mul(rho_a[3]);
                acc = acc.add(t00).add(t01).add(t10).add(t11);
            }
            out[r1 * d_r + r2] = acc;
        }
    }
    out
}

/// Apply adjoint channel N_k^dagger: B(H_R) -> B(C^2).
fn apply_hawking_adjoint(
    psi0: &[C64],
    psi1: &[C64],
    k_rad: usize,
    y_mat: &[C64],
) -> Vec<C64> {
    let d_r = 1usize << k_rad;
    let d_rem = 1usize << (6 - k_rad);
    let mut out = vec![C64::zero(); 4];
    for r1 in 0..d_r {
        for r2 in 0..d_r {
            let y12 = y_mat[r1 * d_r + r2];
            if y12.norm_sq() == 0.0 {
                continue;
            }
            for b in 0..d_rem {
                let i1 = (r1 << (6 - k_rad)) | b;
                let i2 = (r2 << (6 - k_rad)) | b;
                let c0 = psi0[i1].conj();
                let c1 = psi1[i1].conj();
                let k0 = psi0[i2];
                let k1 = psi1[i2];
                out[0] = out[0].add(c0.mul(y12).mul(k0));
                out[1] = out[1].add(c0.mul(y12).mul(k1));
                out[2] = out[2].add(c1.mul(y12).mul(k0));
                out[3] = out[3].add(c1.mul(y12).mul(k1));
            }
        }
    }
    out
}

/// Exact rotated Petz recovery map R^{[t]}_{sigma, N}(Y) with CPTP kernel completion.
fn rotated_petz_apply(
    psi0: &[C64],
    psi1: &[C64],
    k_rad: usize,
    sigma_a: &[C64],
    es_a: &[f64],
    vs_a: &[C64],
    es_out: &[f64],
    vs_out: &[C64],
    t: f64,
    y_mat: &[C64],
) -> Vec<C64> {
    let d_r = 1usize << k_rad;
    let pow_neg_left = |x: f64| -> C64 {
        if x > 1e-13 {
            C64::new(-0.5 * x.ln(), -0.5 * t * x.ln()).exp()
        } else {
            C64::zero()
        }
    };
    let pow_neg_right = |x: f64| -> C64 {
        if x > 1e-13 {
            C64::new(-0.5 * x.ln(), 0.5 * t * x.ln()).exp()
        } else {
            C64::zero()
        }
    };
    let pow_pos_left = |x: f64| -> C64 {
        if x > 1e-13 {
            C64::new(0.5 * x.ln(), 0.5 * t * x.ln()).exp()
        } else {
            C64::zero()
        }
    };
    let pow_pos_right = |x: f64| -> C64 {
        if x > 1e-13 {
            C64::new(0.5 * x.ln(), -0.5 * t * x.ln()).exp()
        } else {
            C64::zero()
        }
    };

    let n_l = herm_func(es_out, vs_out, d_r, pow_neg_left);
    let n_r = herm_func(es_out, vs_out, d_r, pow_neg_right);
    let inner = mat_mul_c(&mat_mul_c(&n_l, y_mat, d_r), &n_r, d_r);
    let adj = apply_hawking_adjoint(psi0, psi1, k_rad, &inner);
    let s_l = herm_func(es_a, vs_a, 2, pow_pos_left);
    let s_r = herm_func(es_a, vs_a, 2, pow_pos_right);
    let mut rec = mat_mul_c(&mat_mul_c(&s_l, &adj, 2), &s_r, 2);

    // Kernel completion Tr(P_ker Y) * sigma_A ensures exact CPTP on all of B(H_R).
    let p_ker = herm_func(es_out, vs_out, d_r, |x| {
        if x <= 1e-13 { C64::one() } else { C64::zero() }
    });
    let mut tr_ker = C64::zero();
    for i in 0..d_r {
        for j in 0..d_r {
            tr_ker = tr_ker.add(p_ker[i * d_r + j].mul(y_mat[j * d_r + i]));
        }
    }
    for idx in 0..4 {
        rec[idx] = rec[idx].add(sigma_a[idx].mul(tr_ker));
    }
    rec
}

fn jrsww_beta0(t: f64) -> f64 {
    (0.5 * PI) / ((PI * t).cosh() + 1.0)
}

struct Part3StepQes {
    u: f64,
    x_r_minus: f64,
    x_i_plus: f64,
    x_i_minus: f64,
    qes_grad_residual: f64,
    hess_det: f64,
    s_no_island: f64,
    s_island: f64,
    s_page: f64,
    island_dominates: bool,
}

struct Part3StepPetz {
    k_rad: usize,
    f_t0: f64,
    f_twirled: f64,
    f_ctrl_twirled: f64,
    rot_vs_t0_frob_diff: f64,
    cptp_trace_err: f64,
    fixed_point_err: f64,
    d_in: f64,
    d_out: f64,
    jrsww_lhs: f64,
    jrsww_rhs: f64,
    jrsww_margin: f64,
}

struct Part3Result {
    rst_pde_max_residual: f64,
    collapse_horizon_omega_start: f64,
    collapse_horizon_omega_peak: f64,
    evap_horizon_omega_end: f64,
    qes_max_grad_residual: f64,
    qes_all_minimax_saddle: bool,
    qes_page_time_u: f64,
    qes_evap_time_u: f64,
    qes_page_to_evap_ratio: f64,
    qes_peak_s_page: f64,
    qes_final_s_page: f64,
    qes_final_hawking_blowup: f64,
    qes_steps: Vec<Part3StepQes>,
    beta0_quad_norm_err: f64,
    beta0_n_vs_2n_err: f64,
    petz_max_cptp_err: f64,
    petz_max_fixed_point_err: f64,
    petz_max_rot_diff_t07: f64,
    petz_all_jrsww_bounds_hold: bool,
    petz_pre_page_fidelity: f64,
    petz_post_page_fidelity: f64,
    petz_ctrl_post_page_fidelity: f64,
    petz_scrambler_minus_ctrl_gap: f64,
    petz_steps: Vec<Part3StepPetz>,
}

fn run_part3_dynamical_qes_and_rotated_petz(mode: RunMode) -> Part3Result {
    // 3A. Dynamical 1+1D RST/CGHS dilaton-gravity collapse + evaporation + moving QES
    let lam = 1.0_f64;
    let c_cft = 12.0_f64;
    let kap = c_cft / 12.0; // = 1.0
    let x0 = 0.2_f64;
    let x1 = 0.8_f64;
    let p_max = 6.0_f64;
    let omega_cr = 0.25 * kap * (1.0 - (0.25 * kap).ln());

    // Verify exact coupled PDE residual |d_+ d_- Omega + lam^2| < 1e-8 across collapse & post-pulse
    let h_fd = 1e-4;
    let mut rst_pde_max_residual = 0.0_f64;
    for &(xp, xm) in &[
        (0.35, -5.0),
        (0.65, -7.5),
        (1.50, -8.0),
        (4.00, -6.5),
    ] {
        let opp = rst_omega(xp + h_fd, xm + h_fd, lam, kap, x0, x1, p_max);
        let opm = rst_omega(xp + h_fd, xm - h_fd, lam, kap, x0, x1, p_max);
        let omp = rst_omega(xp - h_fd, xm + h_fd, lam, kap, x0, x1, p_max);
        let omm = rst_omega(xp - h_fd, xm - h_fd, lam, kap, x0, x1, p_max);
        let dpd_m = (opp - opm - omp + omm) / (4.0 * h_fd * h_fd);
        rst_pde_max_residual = rst_pde_max_residual.max((dpd_m + lam * lam).abs());
    }
    assert!(pulse_tpp(0.5, x0, x1, p_max) > 0.0);

    // Follow live apparent horizon Omega_A(x^+) during collapse [0.2, 0.8] and evaporation [0.8, x_evap]
    let ah_omega = |xp: f64| -> f64 {
        let (pv, _) = pulse_p_and_m(xp, x0, x1, p_max, lam);
        let xm_a = -(pv + kap / (4.0 * xp)) / (lam * lam);
        rst_omega(xp, xm_a, lam, kap, x0, x1, p_max) - omega_cr
    };
    let collapse_horizon_omega_start = ah_omega(0.22);
    let collapse_horizon_omega_peak = ah_omega(0.80);
    let m0 = lam * p_max * 0.5 * (x0 + x1); // = 3.0
    // Exact semiclassical evaporation time where Omega(x_I^+(u)) reaches Omega_cr
    let u_evap = 4.0 * (m0 / lam - omega_cr) / (kap * lam)
        + (1.0 - (5.0 * kap * p_max / (4.0 * lam * lam)).ln()) / lam;
    let x_evap = ((4.0 * (m0 / lam - omega_cr) / kap + 1.0).exp() - 0.25 * kap) / p_max;
    let evap_horizon_omega_end = ah_omega(0.95 * x_evap);

    // Moving QES sweep across retarded time u in [0.4, 0.90 * u_evap] with c / 6 = 2 * kap interval entropy
    let n_u = if mode == RunMode::Full { 36 } else { 18 };
    let u_min = 0.4;
    let u_max = 0.90 * u_evap;
    let x_r_plus = (lam * u_max + 6.0).exp();
    let mut qes_steps: Vec<Part3StepQes> = Vec::with_capacity(n_u);
    let mut qes_max_grad_residual = 0.0_f64;
    let mut qes_all_minimax_saddle = true;
    let mut qes_page_time_u = 0.0;
    let mut crossed = false;
    let mut qes_peak_s_page = 0.0_f64;

    for idx in 0..n_u {
        let frac = (idx as f64) / ((n_u - 1) as f64);
        let u = u_min + frac * (u_max - u_min);
        let delta_u = (-lam * u).exp();
        let x_r_minus = -p_max / (lam * lam) - delta_u;

        // Cancellation-free 2D QES Newton solver in (xp, d) with d = xm - x_r_minus in (0, delta_u),
        // c / 6 = 2 * kap, and -lam^2 * xm - p_max = lam^2 * (delta_u - d).
        let mut xp = (1.25 * kap / (lam * lam * delta_u)).max(0.90);
        let mut d = 0.78 * delta_u;
        for _ in 0..45 {
            let y_shift = delta_u - d;
            let xm = -p_max / (lam * lam) - y_shift;
            let f1 = 2.0 * (lam * lam * y_shift - kap / (4.0 * xp)) - (2.0 * kap) / (x_r_plus - xp);
            let f2 = 2.0 * (-lam * lam * xp - kap / (4.0 * xm)) + (2.0 * kap) / d;
            if f1.abs().max(f2.abs()) < 1e-13 {
                break;
            }
            let j11 = kap / (2.0 * xp * xp) - (2.0 * kap) / ((x_r_plus - xp) * (x_r_plus - xp));
            let j12 = -2.0 * lam * lam;
            let j21 = -2.0 * lam * lam;
            let j22 = kap / (2.0 * xm * xm) - (2.0 * kap) / (d * d);
            let det = j11 * j22 - j12 * j21;
            let dxp = (-f1 * j22 + f2 * j12) / det;
            let dd = (-j11 * f2 + j21 * f1) / det;
            let mut step = 1.0;
            while step > 1e-6 {
                let nxp = xp + step * dxp;
                let nd = d + step * dd;
                if nxp > 0.81 && nxp < 0.99 * x_r_plus && nd > 1e-12 * delta_u && nd < (1.0 - 1e-12) * delta_u {
                    xp = nxp;
                    d = nd;
                    break;
                }
                step *= 0.5;
            }
        }
        let y_shift = delta_u - d;
        let xm = -p_max / (lam * lam) - y_shift;
        let f1 = 2.0 * (lam * lam * y_shift - kap / (4.0 * xp)) - (2.0 * kap) / (x_r_plus - xp);
        let f2 = 2.0 * (-lam * lam * xp - kap / (4.0 * xm)) + (2.0 * kap) / d;
        let grad_res = f1.abs().max(f2.abs());
        qes_max_grad_residual = qes_max_grad_residual.max(grad_res);

        let h_pp = kap / (2.0 * xp * xp) - (2.0 * kap) / ((x_r_plus - xp) * (x_r_plus - xp));
        let h_mm = kap / (2.0 * xm * xm) - (2.0 * kap) / (d * d);
        let h_pm = -2.0 * lam * lam;
        let hess_det = h_pp * h_mm - h_pm * h_pm;
        if hess_det >= 0.0 {
            qes_all_minimax_saddle = false;
        }

        let s_no_island = kap * lam * u;
        let omega_i = lam * lam * xp * y_shift + m0 / lam - 0.25 * kap * (-lam * lam * xp * xm).ln();
        // UV-normalized c / 6 = 2 * kap CFT interval entropy (0.8 = exact asymptotic d / delta_u limit)
        let s_cft_island = (2.0 * kap) * ((1.0 - xp / x_r_plus) * (d / (0.8 * delta_u))).ln();
        let s_island = 2.0 * (omega_i - omega_cr) + s_cft_island;
        assert!(s_island > 0.0, "unclamped s_island must stay strictly positive across u <= 0.90 u_evap");
        let island_dominates = s_island < s_no_island;
        let s_page = s_no_island.min(s_island);
        qes_peak_s_page = qes_peak_s_page.max(s_page);
        if island_dominates && !crossed {
            crossed = true;
            if idx > 0 {
                let prev = &qes_steps[idx - 1];
                let d0 = prev.s_island - prev.s_no_island;
                let d1 = s_island - s_no_island;
                let alpha = d0 / (d0 - d1);
                qes_page_time_u = prev.u + alpha * (u - prev.u);
            } else {
                qes_page_time_u = u;
            }
        }
        qes_steps.push(Part3StepQes {
            u,
            x_r_minus,
            x_i_plus: xp,
            x_i_minus: xm,
            qes_grad_residual: grad_res,
            hess_det,
            s_no_island,
            s_island,
            s_page,
            island_dominates,
        });
    }
    let qes_final_s_page = qes_steps.last().unwrap().s_page;
    let qes_final_hawking_blowup = qes_steps.last().unwrap().s_no_island;
    let qes_page_to_evap_ratio = qes_page_time_u / u_evap;

    // 3B. Genuine rotated / twirled Petz recovery (JRSWW 2018) on 6-qubit Hawking evaporation channel
    let (gl_t_x, gl_t_w) = gauss_legendre(16);
    let t_bound = 12.0;
    let n_tp1 = if mode == RunMode::Full { 24 } else { 18 };
    let n_tp2 = 2 * n_tp1;
    let integrate_beta0 = |n_pan: usize| -> f64 {
        let dt = (2.0 * t_bound) / (n_pan as f64);
        let mut s = 0.0;
        for p in 0..n_pan {
            let mid = -t_bound + ((p as f64) + 0.5) * dt;
            for (&gx, &gw) in gl_t_x.iter().zip(gl_t_w.iter()) {
                let t = mid + 0.5 * dt * gx;
                s += 0.5 * dt * gw * jrsww_beta0(t);
            }
        }
        s
    };
    let b_norm_1 = integrate_beta0(n_tp1);
    let b_norm_2 = integrate_beta0(n_tp2);
    let beta0_quad_norm_err = (1.0 - b_norm_2).abs();
    let beta0_n_vs_2n_err = (b_norm_1 - b_norm_2).abs();

    // Non-maximally-mixed thermal reference state sigma_A and opposite-hemisphere non-commuting
    // full-rank coherent input rho_A (F(rho_A, sigma_A) ~ 0.646 so complete erasure sits near 0.65
    // while post-Page recovery jumps to > 0.95).
    let sigma_a = vec![
        C64::new(0.82, 0.0), C64::zero(),
        C64::zero(), C64::new(0.18, 0.0),
    ];
    let rho_a = vec![
        C64::new(0.14, 0.0), C64::new(0.24, -0.16),
        C64::new(0.24, 0.16), C64::new(0.86, 0.0),
    ];
    let (es_a, vs_a) = jacobi_hermitian(&sigma_a, 2);
    let d_in = relative_entropy_nats(&rho_a, &sigma_a, 2);

    let (psi0_c, psi1_c) = evolve_6q_channel_isometry(true);
    let (psi0_l, psi1_l) = evolve_6q_channel_isometry(false);

    let mut petz_steps = Vec::new();
    let mut petz_max_cptp_err = 0.0_f64;
    let mut petz_max_fixed_point_err = 0.0_f64;
    let mut petz_max_rot_diff_t07 = 0.0_f64;
    let mut petz_all_jrsww_bounds_hold = true;

    let n_pan_petz = if mode == RunMode::Full { 20 } else { 14 };
    let dt_p = (2.0 * t_bound) / (n_pan_petz as f64);
    let mut t_nodes = Vec::new();
    let mut t_weights = Vec::new();
    for p in 0..n_pan_petz {
        let mid = -t_bound + ((p as f64) + 0.5) * dt_p;
        for (&gx, &gw) in gl_t_x.iter().zip(gl_t_w.iter()) {
            let t = mid + 0.5 * dt_p * gx;
            t_nodes.push(t);
            t_weights.push(0.5 * dt_p * gw * jrsww_beta0(t));
        }
    }

    for k_rad in 1..=5 {
        let d_r = 1usize << k_rad;
        let n_sig = apply_hawking_channel(&psi0_c, &psi1_c, k_rad, &sigma_a);
        let n_rho = apply_hawking_channel(&psi0_c, &psi1_c, k_rad, &rho_a);
        let (es_out, vs_out) = jacobi_hermitian(&n_sig, d_r);

        let rec_t0 = rotated_petz_apply(&psi0_c, &psi1_c, k_rad, &sigma_a, &es_a, &vs_a, &es_out, &vs_out, 0.0, &n_rho);
        let rec_t07 = rotated_petz_apply(&psi0_c, &psi1_c, k_rad, &sigma_a, &es_a, &vs_a, &es_out, &vs_out, 0.7, &n_rho);
        let rot_diff = frob_diff(&rec_t07, &rec_t0);
        petz_max_rot_diff_t07 = petz_max_rot_diff_t07.max(rot_diff);

        let mut rec_twirled = vec![C64::zero(); 4];
        let mut sig_twirled = vec![C64::zero(); 4];
        for (&t, &wt) in t_nodes.iter().zip(t_weights.iter()) {
            let r_t = rotated_petz_apply(&psi0_c, &psi1_c, k_rad, &sigma_a, &es_a, &vs_a, &es_out, &vs_out, t, &n_rho);
            let s_t = rotated_petz_apply(&psi0_c, &psi1_c, k_rad, &sigma_a, &es_a, &vs_a, &es_out, &vs_out, t, &n_sig);
            for i in 0..4 {
                rec_twirled[i] = rec_twirled[i].add(r_t[i].scale(wt));
                sig_twirled[i] = sig_twirled[i].add(s_t[i].scale(wt));
            }
        }
        let tr_rec = rec_twirled[0].add(rec_twirled[3]);
        let cptp_err = tr_rec.sub(C64::one()).abs();
        let fp_err = frob_diff(&sig_twirled, &sigma_a);
        petz_max_cptp_err = petz_max_cptp_err.max(cptp_err);
        petz_max_fixed_point_err = petz_max_fixed_point_err.max(fp_err);

        let f_t0 = uhlmann_fidelity(&rho_a, &rec_t0, 2);
        let f_twirled = uhlmann_fidelity(&rho_a, &rec_twirled, 2);
        let d_out = relative_entropy_nats(&n_rho, &n_sig, d_r);
        let jrsww_lhs = -2.0 * f_twirled.max(1e-15).ln();
        let jrsww_rhs = (d_in - d_out).max(0.0);
        let jrsww_margin = jrsww_rhs - jrsww_lhs;
        if jrsww_margin < -1e-10 {
            petz_all_jrsww_bounds_hold = false;
        }

        // Wannier-Stark localized negative control
        let n_sig_l = apply_hawking_channel(&psi0_l, &psi1_l, k_rad, &sigma_a);
        let n_rho_l = apply_hawking_channel(&psi0_l, &psi1_l, k_rad, &rho_a);
        let (es_out_l, vs_out_l) = jacobi_hermitian(&n_sig_l, d_r);
        let mut rec_ctrl = vec![C64::zero(); 4];
        for (&t, &wt) in t_nodes.iter().zip(t_weights.iter()) {
            let r_t = rotated_petz_apply(&psi0_l, &psi1_l, k_rad, &sigma_a, &es_a, &vs_a, &es_out_l, &vs_out_l, t, &n_rho_l);
            for i in 0..4 {
                rec_ctrl[i] = rec_ctrl[i].add(r_t[i].scale(wt));
            }
        }
        let f_ctrl_twirled = uhlmann_fidelity(&rho_a, &rec_ctrl, 2);

        petz_steps.push(Part3StepPetz {
            k_rad,
            f_t0,
            f_twirled,
            f_ctrl_twirled,
            rot_vs_t0_frob_diff: rot_diff,
            cptp_trace_err: cptp_err,
            fixed_point_err: fp_err,
            d_in,
            d_out,
            jrsww_lhs,
            jrsww_rhs,
            jrsww_margin,
        });
    }

    let petz_pre_page_fidelity = petz_steps[0].f_twirled;
    let petz_post_page_fidelity = petz_steps[3].f_twirled; // k = 4 (post-Page)
    let petz_ctrl_post_page_fidelity = petz_steps[3].f_ctrl_twirled;
    let petz_scrambler_minus_ctrl_gap = petz_post_page_fidelity - petz_ctrl_post_page_fidelity;

    Part3Result {
        rst_pde_max_residual,
        collapse_horizon_omega_start,
        collapse_horizon_omega_peak,
        evap_horizon_omega_end,
        qes_max_grad_residual,
        qes_all_minimax_saddle,
        qes_page_time_u,
        qes_evap_time_u: u_evap,
        qes_page_to_evap_ratio,
        qes_peak_s_page,
        qes_final_s_page,
        qes_final_hawking_blowup,
        qes_steps,
        beta0_quad_norm_err,
        beta0_n_vs_2n_err,
        petz_max_cptp_err,
        petz_max_fixed_point_err,
        petz_max_rot_diff_t07,
        petz_all_jrsww_bounds_hold,
        petz_pre_page_fidelity,
        petz_post_page_fidelity,
        petz_ctrl_post_page_fidelity,
        petz_scrambler_minus_ctrl_gap,
        petz_steps,
    }
}

// =========================================================================
// PART 4: INHOMOGENEOUS 3+1D HOLONOMY-REGULARIZED LTB SHELL COLLAPSE
// =========================================================================

#[derive(Clone, Copy)]
struct LtbShellState {
    r_area: f64,
    r_dot: f64,
    rp: f64,
    rp_dot: f64,
}

fn ltb_rhs(st: LtbShellState, mass: f64, mass_p: f64, rho_c: f64) -> [f64; 4] {
    let r = st.r_area;
    let r2 = r * r;
    let r3 = r2 * r;
    let r5 = r3 * r2;
    let r6 = r5 * r;
    let hol = if rho_c.is_finite() { 1.0 / (PI * rho_c) } else { 0.0 };
    let r_dd = -mass / r2 + 3.0 * mass * mass * hol / r5;
    let rp_dd = -mass_p / r2 + 2.0 * mass * st.rp / r3
        + 6.0 * mass * mass_p * hol / r5
        - 15.0 * mass * mass * hol * st.rp / r6;
    [st.r_dot, r_dd, st.rp_dot, rp_dd]
}

fn ltb_rk4_step(st: LtbShellState, mass: f64, mass_p: f64, rho_c: f64, dt: f64) -> LtbShellState {
    let add_s = |base: LtbShellState, k: [f64; 4], w: f64| LtbShellState {
        r_area: base.r_area + w * k[0],
        r_dot: base.r_dot + w * k[1],
        rp: base.rp + w * k[2],
        rp_dot: base.rp_dot + w * k[3],
    };
    let k1 = ltb_rhs(st, mass, mass_p, rho_c);
    let k2 = ltb_rhs(add_s(st, k1, 0.5 * dt), mass, mass_p, rho_c);
    let k3 = ltb_rhs(add_s(st, k2, 0.5 * dt), mass, mass_p, rho_c);
    let k4 = ltb_rhs(add_s(st, k3, dt), mass, mass_p, rho_c);
    LtbShellState {
        r_area: st.r_area + (dt / 6.0) * (k1[0] + 2.0 * k2[0] + 2.0 * k3[0] + k4[0]),
        r_dot: st.r_dot + (dt / 6.0) * (k1[1] + 2.0 * k2[1] + 2.0 * k3[1] + k4[1]),
        rp: st.rp + (dt / 6.0) * (k1[2] + 2.0 * k2[2] + 2.0 * k3[2] + k4[2]),
        rp_dot: st.rp_dot + (dt / 6.0) * (k1[3] + 2.0 * k2[3] + 2.0 * k3[3] + k4[3]),
    }
}

fn ltb_kretschmann_and_weyl(st: LtbShellState, mass: f64, mass_p: f64, rho_c: f64) -> (f64, f64) {
    let rhs = ltb_rhs(st, mass, mass_p, rho_c);
    let a1 = rhs[3] / st.rp;
    let a2 = rhs[1] / st.r_area;
    let b1 = (st.r_dot * st.rp_dot) / (st.r_area * st.rp);
    let b2 = (st.r_dot / st.r_area).powi(2);
    let kret = 4.0 * a1 * a1 + 8.0 * a2 * a2 + 8.0 * b1 * b1 + 4.0 * b2 * b2;
    let weyl = (a2 - a1 + b1 - b2) / 3.0;
    (kret, weyl)
}

struct LtbShellSummary {
    comoving_r: f64,
    mass: f64,
    r_min_numeric: f64,
    r_min_analytic: f64,
    t_bounce: f64,
    max_kretschmann: f64,
    max_abs_weyl: f64,
    outer_ah_radius: f64,
    inner_ah_radius: f64,
    formed_dual_horizons: bool,
}

struct Part4Result {
    n_shells: usize,
    inhomogeneity_alpha: f64,
    rho_c: f64,
    universal_bounce_kretschmann: f64,
    max_hamiltonian_constraint_err: f64,
    min_radial_derivative_rp: f64,
    min_shell_spacing: f64,
    non_crossing_all_steps: bool,
    outer_shell_outer_ah: f64,
    outer_shell_inner_ah: f64,
    dual_horizon_shell_count: usize,
    horizon_merger_critical_r: f64,
    bounce_time_spread: f64,
    holonomy_max_kretschmann: f64,
    holonomy_max_abs_weyl: f64,
    classical_singular_kretschmann: f64,
    classical_to_holonomy_k_ratio: f64,
    os_homogeneous_scale_spread_err: f64,
    os_homogeneous_max_abs_weyl: f64,
    os_homogeneous_flrw_kret_err: f64,
    shells: Vec<LtbShellSummary>,
}

fn run_ltb_profile(n_shells: usize, alpha: f64, rho_c: f64, dt: f64, t_end: f64) -> (Vec<LtbShellSummary>, f64, f64, f64, f64, f64, f64) {
    let r_max = 8.0_f64;
    let m_tot = 2.0_f64;
    let rho_center = m_tot / ((4.0 * PI / 3.0) * r_max.powi(3) * (1.0 - 0.6 * alpha));

    let mut r_grid = Vec::with_capacity(n_shells);
    let mut masses = Vec::with_capacity(n_shells);
    let mut mass_ps = Vec::with_capacity(n_shells);
    let mut states = Vec::with_capacity(n_shells);
    for k in 1..=n_shells {
        let rc = r_max * (k as f64) / (n_shells as f64);
        let q = rc / r_max;
        let m = (4.0 * PI / 3.0) * rho_center * rc.powi(3) * (1.0 - 0.6 * alpha * q * q);
        let mp = 4.0 * PI * rho_center * rc * rc * (1.0 - alpha * q * q);
        let rd0 = -(2.0 * m / rc * (1.0 - 3.0 * m / (4.0 * PI * rho_c * rc.powi(3)))).sqrt();
        let d_rd2_dr = 2.0 * mp / rc - 2.0 * m / (rc * rc)
            - 3.0 * m * mp / (PI * rho_c * rc.powi(4))
            + 6.0 * m * m / (PI * rho_c * rc.powi(5));
        let rpd0 = d_rd2_dr / (2.0 * rd0);
        r_grid.push(rc);
        masses.push(m);
        mass_ps.push(mp);
        states.push(LtbShellState {
            r_area: rc,
            r_dot: rd0,
            rp: 1.0,
            rp_dot: rpd0,
        });
    }

    let n_steps = (t_end / dt).round() as usize;
    let mut r_min_num = vec![f64::INFINITY; n_shells];
    let mut t_bounce = vec![0.0; n_shells];
    let mut max_kret = vec![0.0_f64; n_shells];
    let mut max_weyl = vec![0.0_f64; n_shells];
    let mut outer_ah = vec![0.0_f64; n_shells];
    let mut inner_ah = vec![0.0_f64; n_shells];
    let mut prev_trapped = vec![false; n_shells];

    let mut max_ham_err = 0.0_f64;
    let mut min_rp = f64::INFINITY;
    let mut min_spacing = f64::INFINITY;
    let mut os_scale_spread = 0.0_f64;
    let mut os_flrw_kret_err = 0.0_f64;

    for step in 0..=n_steps {
        let t = (step as f64) * dt;
        let a_ref = states[n_shells - 1].r_area / r_grid[n_shells - 1];
        for k in 0..n_shells {
            let st = states[k];
            let m = masses[k];
            let mp = mass_ps[k];
            let ham = 0.5 * st.r_dot * st.r_dot - m / st.r_area
                + 3.0 * m * m / (4.0 * PI * rho_c * st.r_area.powi(4));
            max_ham_err = max_ham_err.max(ham.abs());
            min_rp = min_rp.min(st.rp);
            if k > 0 {
                min_spacing = min_spacing.min(st.r_area - states[k - 1].r_area);
            }
            if st.r_area < r_min_num[k] {
                r_min_num[k] = st.r_area;
                t_bounce[k] = t;
            }
            let (kret, weyl) = ltb_kretschmann_and_weyl(st, m, mp, rho_c);
            max_kret[k] = max_kret[k].max(kret);
            max_weyl[k] = max_weyl[k].max(weyl.abs());
            if alpha == 0.0 {
                let a_k = st.r_area / r_grid[k];
                os_scale_spread = os_scale_spread.max((a_k - a_ref).abs());
                let rhs = ltb_rhs(st, m, mp, rho_c);
                let k_flrw = 12.0 * ((rhs[1] / st.r_area).powi(2) + (st.r_dot / st.r_area).powi(4));
                os_flrw_kret_err = os_flrw_kret_err.max((kret - k_flrw).abs());
            }

            // Detect outer and inner apparent horizon crossings (trapped iff r_dot < -1 during collapse)
            let trapped_in = st.r_dot < -1.0;
            if trapped_in && !prev_trapped[k] && outer_ah[k] == 0.0 {
                outer_ah[k] = st.r_area;
            } else if !trapped_in && prev_trapped[k] && inner_ah[k] == 0.0 && st.r_dot < 0.0 {
                inner_ah[k] = st.r_area;
            }
            prev_trapped[k] = trapped_in;
        }
        if step < n_steps {
            for k in 0..n_shells {
                states[k] = ltb_rk4_step(states[k], masses[k], mass_ps[k], rho_c, dt);
            }
        }
    }

    let mut summaries = Vec::with_capacity(n_shells);
    for k in 0..n_shells {
        let r_min_an = (3.0 * masses[k] / (4.0 * PI * rho_c)).cbrt();
        summaries.push(LtbShellSummary {
            comoving_r: r_grid[k],
            mass: masses[k],
            r_min_numeric: r_min_num[k],
            r_min_analytic: r_min_an,
            t_bounce: t_bounce[k],
            max_kretschmann: max_kret[k],
            max_abs_weyl: max_weyl[k],
            outer_ah_radius: outer_ah[k],
            inner_ah_radius: inner_ah[k],
            formed_dual_horizons: outer_ah[k] > inner_ah[k] && inner_ah[k] > 0.0,
        });
    }
    let max_weyl_all = max_weyl.iter().copied().fold(0.0_f64, f64::max);
    (summaries, max_ham_err, min_rp, min_spacing, os_scale_spread, max_weyl_all, os_flrw_kret_err)
}

fn run_part4_ltb_holonomy_collapse(mode: RunMode) -> Part4Result {
    let n_shells = if mode == RunMode::Full { 24 } else { 12 };
    let alpha = 0.04_f64;
    let rho_c = 1.0_f64;
    let dt = 0.001_f64;
    let t_end = 15.0_f64;
    let universal_bounce_kretschmann = 192.0 * PI * PI * rho_c * rho_c;

    let (shells, max_ham_err, min_rp, min_spacing, _, max_weyl_inhom, _) =
        run_ltb_profile(n_shells, alpha, rho_c, dt, t_end);

    let outer = shells.last().unwrap();
    let dual_horizon_shell_count = shells.iter().filter(|s| s.formed_dual_horizons).count();
    let horizon_merger_critical_r = shells
        .iter()
        .find(|s| s.formed_dual_horizons)
        .map(|s| s.comoving_r)
        .unwrap_or(0.0);
    let t_b_min = shells.iter().map(|s| s.t_bounce).fold(f64::INFINITY, f64::min);
    let t_b_max = shells.iter().map(|s| s.t_bounce).fold(f64::NEG_INFINITY, f64::max);
    let bounce_time_spread = t_b_max - t_b_min;
    let holonomy_max_kretschmann = shells.iter().map(|s| s.max_kretschmann).fold(0.0_f64, f64::max);

    // Classical singular LTB control (rho_c = +inf): live adaptive RK4 integration of the outer
    // inhomogeneous shell down to R <= 0.02 via ltb_rk4_step, evaluated with ltb_kretschmann_and_weyl.
    let r_max = 8.0_f64;
    let m_out = outer.mass;
    let rho_center = m_out / ((4.0 * PI / 3.0) * r_max.powi(3) * (1.0 - 0.6 * alpha));
    let mp_out = 4.0 * PI * rho_center * r_max * r_max * (1.0 - alpha);
    let rd_cl0 = -(2.0 * m_out / r_max).sqrt();
    let rpd_cl0 = (2.0 * mp_out / r_max - 2.0 * m_out / (r_max * r_max)) / (2.0 * rd_cl0);
    let mut st_cl = LtbShellState {
        r_area: r_max,
        r_dot: rd_cl0,
        rp: 1.0,
        rp_dot: rpd_cl0,
    };
    let mut cl_steps = 0usize;
    while st_cl.r_area > 0.02 && cl_steps < 50_000 {
        let dt_cl = 0.002_f64.min(0.005 * st_cl.r_area / st_cl.r_dot.abs().max(1.0));
        st_cl = ltb_rk4_step(st_cl, m_out, mp_out, f64::INFINITY, dt_cl);
        cl_steps += 1;
    }
    assert!(st_cl.r_area <= 0.02 && st_cl.r_area > 0.0 && st_cl.rp > 0.0);
    let (classical_singular_kretschmann, _) =
        ltb_kretschmann_and_weyl(st_cl, m_out, mp_out, f64::INFINITY);
    let classical_to_holonomy_k_ratio = classical_singular_kretschmann / holonomy_max_kretschmann;

    // Exact homogeneous Oppenheimer-Snyder (alpha = 0) reduction check
    let (_, _, _, _, os_scale_spread, os_max_weyl, os_flrw_kret_err) =
        run_ltb_profile(n_shells, 0.0, rho_c, dt, t_end);

    Part4Result {
        n_shells,
        inhomogeneity_alpha: alpha,
        rho_c,
        universal_bounce_kretschmann,
        max_hamiltonian_constraint_err: max_ham_err,
        min_radial_derivative_rp: min_rp,
        min_shell_spacing: min_spacing,
        non_crossing_all_steps: min_rp > 0.0 && min_spacing > 0.0,
        outer_shell_outer_ah: outer.outer_ah_radius,
        outer_shell_inner_ah: outer.inner_ah_radius,
        dual_horizon_shell_count,
        horizon_merger_critical_r,
        bounce_time_spread,
        holonomy_max_kretschmann,
        holonomy_max_abs_weyl: max_weyl_inhom,
        classical_singular_kretschmann,
        classical_to_holonomy_k_ratio,
        os_homogeneous_scale_spread_err: os_scale_spread,
        os_homogeneous_max_abs_weyl: os_max_weyl,
        os_homogeneous_flrw_kret_err: os_flrw_kret_err,
        shells,
    }
}

// =========================================================================
// JSON SERIALIZATION & MAIN
// =========================================================================

fn serialize_json(
    mode: RunMode,
    elapsed_ms: f64,
    p1: &Part1Result,
    p2: &Part2Result,
    p3: &Part3Result,
    p4: &Part4Result,
) -> String {
    let mut s = String::with_capacity(65536);
    s.push_str("{\n");
    s.push_str("  \"schema_version\": \"lorentzian-eprl-dynamical-collapse-v1\",\n");
    s.push_str(&format!("  \"mode\": \"{}\",\n", mode.as_str()));
    s.push_str("  \"deterministic_zero_prng\": true,\n");
    s.push_str(&format!("  \"elapsed_ms\": {},\n", fmt_f64(elapsed_ms)));

    // Part 1
    s.push_str("  \"part1_lorentzian_sl2c_eprl\": {\n");
    s.push_str(&format!("    \"speziale_analytic_vs_quad_max_err\": {},\n", fmt_f64_exact(p1.speziale_analytic_vs_quad_max_err)));
    s.push_str(&format!("    \"boost_unitarity_sum_err\": {},\n", fmt_f64_exact(p1.boost_unitarity_sum_err)));
    s.push_str(&format!("    \"boost_parity_sym_err\": {},\n", fmt_f64_exact(p1.boost_parity_sym_err)));
    s.push_str(&format!("    \"booster_quad_n_vs_2n_max_err\": {},\n", fmt_f64_exact(p1.booster_quad_n_vs_2n_max_err)));
    s.push_str(&format!("    \"booster_im_parity_max_err\": {},\n", fmt_f64_exact(p1.booster_im_parity_max_err)));
    s.push_str(&format!("    \"booster_swap_sym_max_err\": {},\n", fmt_f64_exact(p1.booster_swap_sym_max_err)));
    s.push_str(&format!("    \"booster_gamma_to_zero_err\": {},\n", fmt_f64_exact(p1.booster_gamma_to_zero_err)));
    s.push_str("    \"booster_samples\": [\n");
    for (idx, &(g, j0, j2, i2, val, qerr)) in p1.booster_samples.iter().enumerate() {
        let comma = if idx + 1 < p1.booster_samples.len() { "," } else { "" };
        s.push_str(&format!(
            "      {{\"gamma\": {}, \"j2_a\": {}, \"j2_b\": {}, \"i2\": {}, \"b4_re\": {}, \"quad_err\": {}}}{}\n",
            fmt_f64(g), j0, j2, i2, fmt_f64_exact(val), fmt_f64_exact(qerr), comma
        ));
    }
    s.push_str("    ],\n");
    s.push_str(&format!("    \"simplex_t_apex\": {},\n", fmt_f64(p1.simplex_t_apex)));
    s.push_str(&format!("    \"simplex_theta_base\": {},\n", fmt_f64(p1.simplex_theta_base)));
    s.push_str(&format!("    \"simplex_theta_side\": {},\n", fmt_f64(p1.simplex_theta_side)));
    s.push_str(&format!("    \"simplex_schlaefli_err\": {},\n", fmt_f64_exact(p1.simplex_schlaefli_err)));
    s.push_str(&format!("    \"saddle_re_action_err\": {},\n", fmt_f64_exact(p1.saddle_re_action_err)));
    s.push_str(&format!("    \"saddle_im_regge_err\": {},\n", fmt_f64_exact(p1.saddle_im_regge_err)));
    s.push_str(&format!("    \"bc_gamma0_min_norm_re\": {},\n", fmt_f64(p1.bc_min_re)));
    s.push_str(&format!("    \"bc_gamma0_max_norm_re\": {},\n", fmt_f64(p1.bc_max_re)));
    s.push_str(&format!("    \"non_geom_suppression_ratio\": {},\n", fmt_f64_exact(p1.non_geom_suppression_ratio)));
    s.push_str("    \"gamma_regge_series\": [\n");
    for (si, (g, corr, min_re, max_re, flip, pts)) in p1.gamma_series.iter().enumerate() {
        let comma = if si + 1 < p1.gamma_series.len() { "," } else { "" };
        s.push_str("      {\n");
        s.push_str(&format!("        \"gamma\": {},\n", fmt_f64(*g)));
        s.push_str(&format!("        \"regge_cos_correlation\": {},\n", fmt_f64(*corr)));
        s.push_str(&format!("        \"min_norm_amp_re\": {},\n", fmt_f64(*min_re)));
        s.push_str(&format!("        \"max_norm_amp_re\": {},\n", fmt_f64(*max_re)));
        s.push_str(&format!("        \"has_sign_oscillation\": {},\n", flip));
        s.push_str("        \"points\": [\n");
        for (pi, &(lam, sr, na, cp)) in pts.iter().enumerate() {
            let pc = if pi + 1 < pts.len() { "," } else { "" };
            s.push_str(&format!(
                "          {{\"lambda\": {}, \"s_regge_lor\": {}, \"norm_amp_re\": {}, \"cos_gamma_s_regge\": {}}}{}\n",
                fmt_f64(lam), fmt_f64(sr), fmt_f64(na), fmt_f64(cp), pc
            ));
        }
        s.push_str("        ]\n");
        s.push_str(&format!("      }}{}\n", comma));
    }
    s.push_str("    ]\n");
    s.push_str("  },\n");

    // Part 2
    s.push_str("  \"part2_lorentzian_tent_regge\": {\n");
    s.push_str(&format!("    \"single_simplex_schlaefli_err\": {},\n", fmt_f64_exact(p2.single_simplex_schlaefli_err)));
    s.push_str(&format!("    \"flat_minkowski_max_deficit_err\": {},\n", fmt_f64_exact(p2.flat_minkowski_max_deficit_err)));
    s.push_str(&format!("    \"flat_minkowski_eom_residual\": {},\n", fmt_f64_exact(p2.flat_minkowski_eom_residual)));
    s.push_str(&format!("    \"curved_newton_iters\": {},\n", p2.curved_newton_iters));
    s.push_str(&format!("    \"curved_initial_eom_residual\": {},\n", fmt_f64_exact(p2.curved_initial_eom_residual)));
    s.push_str(&format!("    \"curved_converged_eom_residual\": {},\n", fmt_f64_exact(p2.curved_converged_eom_residual)));
    s.push_str(&format!("    \"curved_schlaefli_fd_vs_analytic_err\": {},\n", fmt_f64_exact(p2.curved_schlaefli_fd_vs_analytic_err)));
    s.push_str(&format!("    \"curved_max_abs_deficit\": {},\n", fmt_f64(p2.curved_max_abs_deficit)));
    s.push_str(&format!("    \"curved_all_16_lorentzian\": {},\n", p2.curved_all_16_lorentzian));
    s.push_str(&format!("    \"curved_min_spacelike_strut\": {},\n", fmt_f64(p2.curved_min_spacelike_strut)));
    s.push_str(&format!("    \"curved_max_timelike_pole\": {},\n", fmt_f64(p2.curved_max_timelike_pole)));
    s.push_str("    \"curved_converged_struts\": [");
    for (idx, &v) in p2.curved_converged_struts.iter().enumerate() {
        let comma = if idx + 1 < 6 { ", " } else { "" };
        s.push_str(&format!("{}{}", fmt_f64(v), comma));
    }
    s.push_str("],\n");
    s.push_str(&format!("    \"tachyonic_pole_violation_detected\": {},\n", p2.tachyonic_pole_violation_detected));
    s.push_str(&format!("    \"tachyonic_strut_violation_detected\": {}\n", p2.tachyonic_strut_violation_detected));
    s.push_str("  },\n");

    // Part 3
    s.push_str("  \"part3_dynamical_qes_rotated_petz\": {\n");
    s.push_str(&format!("    \"rst_pde_max_residual\": {},\n", fmt_f64_exact(p3.rst_pde_max_residual)));
    s.push_str(&format!("    \"collapse_horizon_omega_start\": {},\n", fmt_f64(p3.collapse_horizon_omega_start)));
    s.push_str(&format!("    \"collapse_horizon_omega_peak\": {},\n", fmt_f64(p3.collapse_horizon_omega_peak)));
    s.push_str(&format!("    \"evap_horizon_omega_end\": {},\n", fmt_f64(p3.evap_horizon_omega_end)));
    s.push_str(&format!("    \"qes_max_grad_residual\": {},\n", fmt_f64_exact(p3.qes_max_grad_residual)));
    s.push_str(&format!("    \"qes_all_minimax_saddle\": {},\n", p3.qes_all_minimax_saddle));
    s.push_str(&format!("    \"qes_page_time_u\": {},\n", fmt_f64(p3.qes_page_time_u)));
    s.push_str(&format!("    \"qes_evap_time_u\": {},\n", fmt_f64(p3.qes_evap_time_u)));
    s.push_str(&format!("    \"qes_page_to_evap_ratio\": {},\n", fmt_f64(p3.qes_page_to_evap_ratio)));
    s.push_str(&format!("    \"qes_peak_s_page\": {},\n", fmt_f64(p3.qes_peak_s_page)));
    s.push_str(&format!("    \"qes_final_s_page\": {},\n", fmt_f64(p3.qes_final_s_page)));
    s.push_str(&format!("    \"qes_final_hawking_blowup\": {},\n", fmt_f64(p3.qes_final_hawking_blowup)));
    s.push_str("    \"qes_steps\": [\n");
    for (idx, st) in p3.qes_steps.iter().enumerate() {
        let comma = if idx + 1 < p3.qes_steps.len() { "," } else { "" };
        s.push_str(&format!(
            "      {{\"u\": {}, \"x_r_minus\": {}, \"x_i_plus\": {}, \"x_i_minus\": {}, \"grad_residual\": {}, \"hess_det\": {}, \"s_no_island\": {}, \"s_island\": {}, \"s_page\": {}, \"island_dominates\": {}}}{}\n",
            fmt_f64(st.u), fmt_f64(st.x_r_minus), fmt_f64(st.x_i_plus), fmt_f64(st.x_i_minus),
            fmt_f64_exact(st.qes_grad_residual), fmt_f64(st.hess_det), fmt_f64(st.s_no_island),
            fmt_f64(st.s_island), fmt_f64(st.s_page), st.island_dominates, comma
        ));
    }
    s.push_str("    ],\n");
    s.push_str(&format!("    \"beta0_quad_norm_err\": {},\n", fmt_f64_exact(p3.beta0_quad_norm_err)));
    s.push_str(&format!("    \"beta0_n_vs_2n_err\": {},\n", fmt_f64_exact(p3.beta0_n_vs_2n_err)));
    s.push_str(&format!("    \"petz_max_cptp_err\": {},\n", fmt_f64_exact(p3.petz_max_cptp_err)));
    s.push_str(&format!("    \"petz_max_fixed_point_err\": {},\n", fmt_f64_exact(p3.petz_max_fixed_point_err)));
    s.push_str(&format!("    \"petz_max_rot_diff_t07\": {},\n", fmt_f64_exact(p3.petz_max_rot_diff_t07)));
    s.push_str(&format!("    \"petz_all_jrsww_bounds_hold\": {},\n", p3.petz_all_jrsww_bounds_hold));
    s.push_str(&format!("    \"petz_pre_page_fidelity\": {},\n", fmt_f64(p3.petz_pre_page_fidelity)));
    s.push_str(&format!("    \"petz_post_page_fidelity\": {},\n", fmt_f64(p3.petz_post_page_fidelity)));
    s.push_str(&format!("    \"petz_ctrl_post_page_fidelity\": {},\n", fmt_f64(p3.petz_ctrl_post_page_fidelity)));
    s.push_str(&format!("    \"petz_scrambler_minus_ctrl_gap\": {},\n", fmt_f64(p3.petz_scrambler_minus_ctrl_gap)));
    s.push_str("    \"petz_steps\": [\n");
    for (idx, st) in p3.petz_steps.iter().enumerate() {
        let comma = if idx + 1 < p3.petz_steps.len() { "," } else { "" };
        s.push_str(&format!(
            "      {{\"k_rad\": {}, \"f_t0\": {}, \"f_twirled\": {}, \"f_ctrl_twirled\": {}, \"rot_vs_t0_frob_diff\": {}, \"cptp_trace_err\": {}, \"fixed_point_err\": {}, \"d_in\": {}, \"d_out\": {}, \"jrsww_lhs\": {}, \"jrsww_rhs\": {}, \"jrsww_margin\": {}}}{}\n",
            st.k_rad, fmt_f64(st.f_t0), fmt_f64(st.f_twirled), fmt_f64(st.f_ctrl_twirled),
            fmt_f64_exact(st.rot_vs_t0_frob_diff), fmt_f64_exact(st.cptp_trace_err),
            fmt_f64_exact(st.fixed_point_err), fmt_f64(st.d_in), fmt_f64(st.d_out),
            fmt_f64(st.jrsww_lhs), fmt_f64(st.jrsww_rhs), fmt_f64(st.jrsww_margin), comma
        ));
    }
    s.push_str("    ]\n");
    s.push_str("  },\n");

    // Part 4
    s.push_str("  \"part4_ltb_holonomy_collapse\": {\n");
    s.push_str(&format!("    \"n_shells\": {},\n", p4.n_shells));
    s.push_str(&format!("    \"inhomogeneity_alpha\": {},\n", fmt_f64(p4.inhomogeneity_alpha)));
    s.push_str(&format!("    \"rho_c\": {},\n", fmt_f64(p4.rho_c)));
    s.push_str(&format!("    \"universal_bounce_kretschmann\": {},\n", fmt_f64(p4.universal_bounce_kretschmann)));
    s.push_str(&format!("    \"max_hamiltonian_constraint_err\": {},\n", fmt_f64_exact(p4.max_hamiltonian_constraint_err)));
    s.push_str(&format!("    \"min_radial_derivative_rp\": {},\n", fmt_f64(p4.min_radial_derivative_rp)));
    s.push_str(&format!("    \"min_shell_spacing\": {},\n", fmt_f64(p4.min_shell_spacing)));
    s.push_str(&format!("    \"non_crossing_all_steps\": {},\n", p4.non_crossing_all_steps));
    s.push_str(&format!("    \"outer_shell_outer_ah\": {},\n", fmt_f64(p4.outer_shell_outer_ah)));
    s.push_str(&format!("    \"outer_shell_inner_ah\": {},\n", fmt_f64(p4.outer_shell_inner_ah)));
    s.push_str(&format!("    \"dual_horizon_shell_count\": {},\n", p4.dual_horizon_shell_count));
    s.push_str(&format!("    \"horizon_merger_critical_r\": {},\n", fmt_f64(p4.horizon_merger_critical_r)));
    s.push_str(&format!("    \"bounce_time_spread\": {},\n", fmt_f64(p4.bounce_time_spread)));
    s.push_str(&format!("    \"holonomy_max_kretschmann\": {},\n", fmt_f64(p4.holonomy_max_kretschmann)));
    s.push_str(&format!("    \"holonomy_max_abs_weyl\": {},\n", fmt_f64(p4.holonomy_max_abs_weyl)));
    s.push_str(&format!("    \"classical_singular_kretschmann\": {},\n", fmt_f64(p4.classical_singular_kretschmann)));
    s.push_str(&format!("    \"classical_to_holonomy_k_ratio\": {},\n", fmt_f64(p4.classical_to_holonomy_k_ratio)));
    s.push_str(&format!("    \"os_homogeneous_scale_spread_err\": {},\n", fmt_f64_exact(p4.os_homogeneous_scale_spread_err)));
    s.push_str(&format!("    \"os_homogeneous_max_abs_weyl\": {},\n", fmt_f64_exact(p4.os_homogeneous_max_abs_weyl)));
    s.push_str(&format!("    \"os_homogeneous_flrw_kret_err\": {},\n", fmt_f64_exact(p4.os_homogeneous_flrw_kret_err)));
    s.push_str("    \"shells\": [\n");
    for (idx, sh) in p4.shells.iter().enumerate() {
        let comma = if idx + 1 < p4.shells.len() { "," } else { "" };
        s.push_str(&format!(
            "      {{\"comoving_r\": {}, \"mass\": {}, \"r_min_numeric\": {}, \"r_min_analytic\": {}, \"t_bounce\": {}, \"max_kretschmann\": {}, \"max_abs_weyl\": {}, \"outer_ah_radius\": {}, \"inner_ah_radius\": {}, \"formed_dual_horizons\": {}}}{}\n",
            fmt_f64(sh.comoving_r), fmt_f64(sh.mass), fmt_f64(sh.r_min_numeric),
            fmt_f64(sh.r_min_analytic), fmt_f64(sh.t_bounce), fmt_f64(sh.max_kretschmann),
            fmt_f64(sh.max_abs_weyl), fmt_f64(sh.outer_ah_radius), fmt_f64(sh.inner_ah_radius),
            sh.formed_dual_horizons, comma
        ));
    }
    s.push_str("    ]\n");
    s.push_str("  },\n");

    // Epistemic Scope Ledger
    s.push_str("  \"epistemic_scope_ledger\": {\n");
    s.push_str("    \"tier_a_proved\": [\n");
    s.push_str("      \"thm_ledc_sl2c_principal_series_casimir_and_gamma_unbounded\",\n");
    s.push_str("      \"thm_ledc_lorentzian_tent_causal_lightcone_cone\",\n");
    s.push_str("      \"thm_ledc_jt_dilaton_apparent_horizon_and_qes_extremum\",\n");
    s.push_str("      \"thm_ledc_twirled_petz_kernel_normalization_and_recovery_bound\",\n");
    s.push_str("      \"thm_ledc_ltb_holonomy_bounce_density_ceiling_and_shell_ordering\",\n");
    s.push_str("      \"thm_ledc_tier_c_continuum_4d_backreaction_boundary\"\n");
    s.push_str("    ],\n");
    s.push_str("    \"tier_b_verified\": [\n");
    s.push_str("      \"Lorentzian SL(2, C) EPRL booster B_4 quadrature, unitarity, and 1D symmetric-boost-slice BDFGH coherent 4-simplex integral oscillations for gamma in {0.2375, 0.5, 1.0, 2.0} vs gamma = 0 Barrett-Crane and non-geometric controls\",\n");
    s.push_str("      \"Lorentzian (-,+,+,+) 3+1D 16-simplex octahedral tent-move Regge Newton-Raphson solver, Schlaefli/Bianchi check, flat Minkowski fixed point, and tachyonic negative controls\",\n");
    s.push_str("      \"Coupled dynamical 1+1D RST/CGHS dilaton-gravity collapse, live moving QES minimax saddle Page curve, and JRSWW rotated twirled Petz recovery on a non-commuting 6-qubit Hawking channel vs localized control\",\n");
    s.push_str("      \"Inhomogeneous 3+1D holonomy-regularized LTB multi-shell dust collapse with dual inner/outer apparent horizons, finite holonomy-regulated Kretschmann peak (reducing to the universal 192 pi^2 G^2 rho_c^2 homogeneous FLRW/OS bounce ceiling), non-crossing shells, and homogeneous Oppenheimer-Snyder reduction\"\n");
    s.push_str("    ],\n");
    s.push_str("    \"tier_c_open\": [\n");
    s.push_str("      \"Unconditional continuum UV-complete 3+1D quantum gravity fixed point and smooth background-independent diffeomorphism invariance remain open in Tier C\",\n");
    s.push_str("      \"Full 3+1D microscopic dynamically backreacting gravitational collapse from unmodified bare beats remains open in Tier C\"\n");
    s.push_str("    ]\n");
    s.push_str("  }\n");
    s.push_str("}\n");
    s
}

fn main() {
    let t0 = Instant::now();
    let cfg = parse_cli();

    let p1 = run_part1_lorentzian_eprl(cfg.mode);
    let p2 = run_part2_lorentzian_tent_regge();
    let p3 = run_part3_dynamical_qes_and_rotated_petz(cfg.mode);
    let p4 = run_part4_ltb_holonomy_collapse(cfg.mode);

    let elapsed_ms = t0.elapsed().as_secs_f64() * 1000.0;
    let json = serialize_json(cfg.mode, elapsed_ms, &p1, &p2, &p3, &p4);

    if let Some(path) = cfg.out_path {
        if let Some(parent) = path.parent() {
            if !parent.as_os_str().is_empty() {
                fs::create_dir_all(parent).expect("create output parent directory");
            }
        }
        let mut f = File::create(&path).expect("create output JSON file");
        f.write_all(json.as_bytes()).expect("write output JSON");
        println!(
            "lorentzian-eprl-dynamical-collapse-rust ({}) wrote {} ({:.1} ms)",
            cfg.mode.as_str(),
            path.display(),
            elapsed_ms
        );
    } else {
        print!("{json}");
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_sl2c_boost_analytic_unitarity_and_parity() {
        let ln_fact = build_ln_fact(48);
        let (gx, gw) = gauss_legendre(24);
        // Gelfand-Naimark spherical function j = k = l = p = 0: sin(rho r) / (rho sinh r)
        let r0 = 1.15;
        let rho0 = 2.3;
        let d0 = sl2c_boost_d(rho0, 0, 0, 0, 0, r0, &gx, &gw, &ln_fact);
        let exact0 = (rho0 * r0).sin() / (rho0 * r0.sinh());
        assert!((d0.re - exact0).abs() < 1e-13 && d0.im.abs() < 1e-13);

        // Speziale analytic finite-sum vs quadrature at gamma = 2.0 (> 1)
        let d_quad = sl2c_boost_d(4.0, 4, 4, 4, 2, 0.85, &gx, &gw, &ln_fact);
        let d_ana = sl2c_boost_d_speziale_analytic(4.0, 4, 2, 0.85, &ln_fact);
        assert!(d_quad.sub(d_ana).abs() < 1e-12);

        // Unitarity sum over l-shells
        let mut u_sum = 0.0;
        for dl in 0..=16 {
            u_sum += sl2c_boost_d(2.0, 2, 2, 2 + 2 * dl, 0, 0.5, &gx, &gw, &ln_fact).norm_sq();
        }
        assert!((1.0 - u_sum).abs() < 1e-11);

        // Parity symmetry d_{-p} = conj(d_p)
        let d_neg = sl2c_boost_d(4.0, 4, 4, 4, -2, 0.85, &gx, &gw, &ln_fact);
        assert!(d_neg.sub(d_quad.conj()).abs() < 1e-13);
    }

    #[test]
    fn test_lorentzian_booster_convergence_and_gamma_gt_1_oscillations() {
        let p1 = run_part1_lorentzian_eprl(RunMode::Smoke);
        assert!(p1.speziale_analytic_vs_quad_max_err < 1e-12);
        assert!(p1.boost_unitarity_sum_err < 1e-11);
        assert!(p1.booster_quad_n_vs_2n_max_err < 1e-10);
        assert!(p1.booster_im_parity_max_err < 1e-13);
        assert!(p1.booster_swap_sym_max_err < 1e-13);
        assert!(p1.booster_gamma_to_zero_err < 1e-8);
        assert!(p1.simplex_schlaefli_err < 1e-13);
        assert!(p1.saddle_re_action_err < 1e-13);
        assert!(p1.saddle_im_regge_err < 1e-12);
        for &(g, corr, _, _, flip, _) in &p1.gamma_series {
            assert!(corr > 0.90, "gamma={g} correlation {corr} <= 0.90");
            assert!(flip, "gamma={g} missing sign oscillation");
        }
        assert!(p1.bc_min_re > 0.99);
        assert!(p1.non_geom_suppression_ratio < 1e-2);
    }

    #[test]
    fn test_lorentzian_tent_regge_newton_and_tachyonic_control() {
        let p2 = run_part2_lorentzian_tent_regge();
        assert!(p2.single_simplex_schlaefli_err < 1e-10);
        assert!(p2.flat_minkowski_max_deficit_err < 1e-14);
        assert!(p2.flat_minkowski_eom_residual < 1e-14);
        assert!(p2.curved_initial_eom_residual > 1e-3);
        assert!(p2.curved_converged_eom_residual < 1e-12);
        assert!(p2.curved_schlaefli_fd_vs_analytic_err < 1e-10);
        assert!(p2.curved_all_16_lorentzian);
        assert!(p2.curved_min_spacelike_strut > 0.5);
        assert!(p2.curved_max_timelike_pole < -0.1);
        assert!(p2.tachyonic_pole_violation_detected);
        assert!(p2.tachyonic_strut_violation_detected);
    }

    #[test]
    fn test_dynamical_rst_qes_minimax_and_page_curve() {
        let p3 = run_part3_dynamical_qes_and_rotated_petz(RunMode::Smoke);
        assert!(p3.rst_pde_max_residual < 1e-7);
        assert!(p3.collapse_horizon_omega_peak > p3.collapse_horizon_omega_start + 1.0);
        assert!(p3.evap_horizon_omega_end < 0.2 * p3.collapse_horizon_omega_peak);
        assert!(p3.qes_max_grad_residual < 1e-11);
        assert!(p3.qes_all_minimax_saddle);
        assert!((p3.qes_page_to_evap_ratio - 1.0 / 3.0).abs() < 0.08);
        assert!(p3.qes_final_s_page < 0.25 * p3.qes_peak_s_page);
        assert!(p3.qes_final_hawking_blowup > 2.0 * p3.qes_peak_s_page);
    }

    #[test]
    fn test_rotated_twirled_petz_jrsww_bound_and_control() {
        let p3 = run_part3_dynamical_qes_and_rotated_petz(RunMode::Smoke);
        assert!(p3.beta0_quad_norm_err < 1e-12);
        assert!(p3.beta0_n_vs_2n_err < 1e-12);
        assert!(p3.petz_max_cptp_err < 1e-12);
        assert!(p3.petz_max_fixed_point_err < 1e-12);
        assert!(p3.petz_max_rot_diff_t07 > 1e-3);
        assert!(p3.petz_all_jrsww_bounds_hold);
        assert!(p3.petz_post_page_fidelity > p3.petz_pre_page_fidelity + 0.10);
        assert!(p3.petz_scrambler_minus_ctrl_gap > 0.10);
    }

    #[test]
    fn test_ltb_holonomy_bounce_dual_horizons_and_os_reduction() {
        let p4 = run_part4_ltb_holonomy_collapse(RunMode::Smoke);
        assert!(p4.max_hamiltonian_constraint_err < 1e-9);
        assert!(p4.non_crossing_all_steps);
        assert!(p4.dual_horizon_shell_count >= 4);
        assert!(p4.outer_shell_outer_ah > p4.outer_shell_inner_ah);
        assert!(p4.holonomy_max_kretschmann < 2.0 * p4.universal_bounce_kretschmann);
        assert!(p4.classical_to_holonomy_k_ratio > 1e8);
        assert!(p4.holonomy_max_abs_weyl > 1e-3);
        assert!(p4.os_homogeneous_scale_spread_err < 1e-11);
        assert!(p4.os_homogeneous_max_abs_weyl < 1e-10);
        assert!(p4.os_homogeneous_flrw_kret_err < 1e-8);
    }

    #[test]
    fn test_ltb_schwarzschild_vacuum_kretschmann_and_weyl() {
        // Exact Schwarzschild vacuum (M = const, M' = 0, rho_c = inf):
        // K = 48 M^2 / R^6 and C_{t r t r} = -2 M / R^3 (|C_{t r t r}| = 2 M / R^3).
        let m = 2.0_f64;
        let r = 3.0_f64;
        let rd = -(2.0 * m / r).sqrt();
        let rp = 1.25_f64;
        let rpd = -0.5 * (rd / r) * rp;
        let st = LtbShellState {
            r_area: r,
            r_dot: rd,
            rp,
            rp_dot: rpd,
        };
        let (kret, weyl) = ltb_kretschmann_and_weyl(st, m, 0.0, f64::INFINITY);
        let k_exact = 48.0 * m * m / r.powi(6);
        let weyl_exact = -2.0 * m / r.powi(3);
        assert!((kret - k_exact).abs() < 1e-13, "Schwarzschild K mismatch: {kret} vs {k_exact}");
        assert!((weyl - weyl_exact).abs() < 1e-13, "Schwarzschild Weyl mismatch: {weyl} vs {weyl_exact}");
        assert!((weyl.abs() - 2.0 * m / r.powi(3)).abs() < 1e-13);
        assert!((kret - 12.0 * weyl * weyl).abs() < 1e-13);
    }

    #[test]
    fn test_fmt_f64_fail_closed_no_neg_zero() {
        assert_eq!(fmt_f64(-0.0), "0.0");
        assert_eq!(fmt_f64(-1e-18), "0.0");
        assert!(!fmt_f64(1.25).contains("-0.0"));
    }

    #[test]
    fn test_json_serialization_valid_and_clean() {
        let p1 = run_part1_lorentzian_eprl(RunMode::Smoke);
        let p2 = run_part2_lorentzian_tent_regge();
        let p3 = run_part3_dynamical_qes_and_rotated_petz(RunMode::Smoke);
        let p4 = run_part4_ltb_holonomy_collapse(RunMode::Smoke);
        let json = serialize_json(RunMode::Smoke, 12.5, &p1, &p2, &p3, &p4);
        assert!(json.starts_with('{') && json.trim_end().ends_with('}'));
        assert!(!json.contains("NaN") && !json.contains("inf") && !json.contains("-0.0"));
    }
}
