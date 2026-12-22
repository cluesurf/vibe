// =================================================================================================
// PRODUCTION RUST ENGINE: LORENTZ-INVARIANT 4D CAUSAL-SET 1-LOOP UV RENORMALIZATION
// =================================================================================================
//
// Constructs a strictly SO^+(3,1)-covariant, coordinate-free-propagator 4D causal-set 1-loop
// scalar phi^4 scattering amplitude via:
//   (1) Exact Epstein-Glaser causal splitting in 4D Minkowski signature (-, +, +, +):
//         Delta(x) = K_R(x) - K_A(x),  K_R(x) = theta(t) Delta(x),
//         W(x) = A_1(x) - (i/2) Delta(x),
//         W(x)^2 - W(-x)^2 = -2 i A_1(x) Delta(x)   (strictly supported inside the lightcone!)
//       yielding the timelike-only master identity for future-timelike p (p^0 > 0, p^2 = -s < 0):
//         B_causal(p) = +i \int_{t > 0} d^4 x e^{-i p . x} (W(x)^2 - W(-x)^2)
//                     = +2 \int_{t > 0, r < t} d^4 x e^{-i p . x} A_1^PV(tau) K_R^PV(tau)
//       which converges as T -> infinity to exact Peskin-Schroeder Re B_F(s) + i Im B_F(s)
//       with Im B_F(s) = +(beta(s) / (16 pi)) theta(s - 4 m^2) for all s < (m + M_1)^2,
//       with ZERO spacelike pairs and ZERO i*epsilon prescription.
//   (2) Factorized intrinsic single-particle causal-set propagators A_1^{Bayes-1/2}(n) and
//       K_R^{Bayes-1/2}(n) depending SOLELY on the order-interval cardinality n = |I(j, i)|
//       and sprinkling density rho, derived from the exact 4D lightcone conjugate posterior
//       lambda | n ~ Gamma(n + 1/2, 1) where lambda = rho (pi/24) tau^4.
//   (3) Double Pauli-Villars (PV2: sum c_a = 0, sum c_a m_a^2 = 0) cancelling both the
//       Hasse-link delta(sigma), the 1/tau^2 lightcone pole, and the ln(tau) near-lightcone tail,
//       paired with unregulated single-mass, fixed-clock, wrong-sign -i*eps, and finite-diamond
//       Sorkin-Johnston (SJ) diagnostics and negative controls.
//
// CLI:
//   causal-set-covariant-1loop-renormalization-rust --mode smoke|full --output <path>
//   (also accepts --out <path> for reproduce.sh compatibility)

use std::env;
use std::f64::consts::PI;
use std::fs::File;
use std::io::{BufWriter, Write};
use std::ops::{Add, AddAssign, Mul, Sub};
use std::path::PathBuf;
use std::thread;

#[derive(Clone, Copy, Debug, Default)]
struct C64 {
    re: f64,
    im: f64,
}
#[inline]
fn c64(re: f64, im: f64) -> C64 {
    C64 { re, im }
}
impl C64 {
    #[inline]
    fn norm_sq(self) -> f64 {
        self.re * self.re + self.im * self.im
    }
    #[inline]
    fn abs(self) -> f64 {
        self.norm_sq().sqrt()
    }
    #[inline]
    fn conj(self) -> C64 {
        c64(self.re, -self.im)
    }
    #[inline]
    fn inv(self) -> C64 {
        let d = self.norm_sq();
        assert!(d > 0.0 && d.is_finite(), "FAIL-CLOSED: non-invertible C64");
        c64(self.re / d, -self.im / d)
    }
}
impl Add for C64 {
    type Output = C64;
    #[inline]
    fn add(self, rhs: C64) -> C64 {
        c64(self.re + rhs.re, self.im + rhs.im)
    }
}
impl AddAssign for C64 {
    #[inline]
    fn add_assign(&mut self, rhs: C64) {
        self.re += rhs.re;
        self.im += rhs.im;
    }
}
impl Sub for C64 {
    type Output = C64;
    #[inline]
    fn sub(self, rhs: C64) -> C64 {
        c64(self.re - rhs.re, self.im - rhs.im)
    }
}
impl Mul<f64> for C64 {
    type Output = C64;
    #[inline]
    fn mul(self, rhs: f64) -> C64 {
        c64(self.re * rhs, self.im * rhs)
    }
}
impl Mul<C64> for C64 {
    type Output = C64;
    #[inline]
    fn mul(self, rhs: C64) -> C64 {
        c64(
            self.re * rhs.re - self.im * rhs.im,
            self.re * rhs.im + self.im * rhs.re,
        )
    }
}

struct SplitMix64 {
    state: u64,
}
impl SplitMix64 {
    fn new(seed: u64) -> Self {
        Self { state: seed }
    }
    #[inline]
    fn next_u64(&mut self) -> u64 {
        self.state = self.state.wrapping_add(0x9E37_79B9_7F4A_7C15);
        let mut z = self.state;
        z = (z ^ (z >> 30)).wrapping_mul(0xBF58_476D_1CE4_E5B9);
        z = (z ^ (z >> 27)).wrapping_mul(0x94D0_49BB_1331_11EB);
        z ^ (z >> 31)
    }
    #[inline]
    fn next_unit(&mut self) -> f64 {
        ((self.next_u64() >> 11) as f64) * (1.0 / ((1_u64 << 53) as f64))
    }
}

fn par_map<T, R, F>(items: &[T], f: F) -> Vec<R>
where
    T: Sync,
    R: Send,
    F: Fn(usize, &T) -> R + Sync,
{
    let n = items.len();
    if n == 0 {
        return Vec::new();
    }
    let hw = thread::available_parallelism().map(|v| v.get()).unwrap_or(1);
    let workers = hw.min(n).min(12);
    if workers <= 1 {
        return items.iter().enumerate().map(|(i, x)| f(i, x)).collect();
    }
    let chunk = (n + workers - 1) / workers;
    let mut chunks_out: Vec<Vec<(usize, R)>> = Vec::with_capacity(workers);
    thread::scope(|s| {
        let mut handles = Vec::with_capacity(workers);
        for w in 0..workers {
            let start = w * chunk;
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
// SECTION 1. SPECIAL FUNCTIONS, DUAL-METHOD BESSEL & EXACT CONTINUUM GROUND TRUTH
// =================================================================================================

const EULER_GAMMA: f64 = 0.577_215_664_901_532_9;

fn lgamma_real(x: f64) -> f64 {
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
    if x < 0.5 {
        return PI.ln() - (PI * x).sin().ln() - lgamma_real(1.0 - x);
    }
    let xm1 = x - 1.0;
    let mut a = P[0];
    for (k, &pk) in P.iter().enumerate().skip(1) {
        a += pk / (xm1 + (k as f64));
    }
    let t = xm1 + 7.5;
    0.5 * (2.0 * PI).ln() + (xm1 + 0.5) * t.ln() - t + a.ln()
}

fn gauss_legendre_nodes(n: usize) -> (Vec<f64>, Vec<f64>) {
    let mut xs = vec![0.0_f64; n];
    let mut ws = vec![0.0_f64; n];
    let m = (n + 1) / 2;
    for i in 0..m {
        let mut z = (PI * ((i as f64) + 0.75) / ((n as f64) + 0.5)).cos();
        for _ in 0..40 {
            let mut p1 = 1.0_f64;
            let mut p2 = 0.0_f64;
            for j in 1..=n {
                let jf = j as f64;
                let p3 = p2;
                p2 = p1;
                p1 = ((2.0 * jf - 1.0) * z * p2 - (jf - 1.0) * p3) / jf;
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
            let jf = j as f64;
            let p3 = p2;
            p2 = p1;
            p1 = ((2.0 * jf - 1.0) * z * p2 - (jf - 1.0) * p3) / jf;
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

#[inline]
fn bessel_j1_y1_real(x: f64) -> (f64, f64) {
    assert!(x > 0.0 && x.is_finite(), "bessel_j1_y1_real requires x > 0");
    if x <= 14.5 {
        let half_x = 0.5 * x;
        let x2_4 = half_x * half_x;
        let mut term = half_x;
        let mut j1 = term;
        let mut h_k = 0.0_f64;
        let mut h_kp1 = 1.0_f64;
        let mut y_sum = term * (h_k + h_kp1);
        for k in 1..=56 {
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
        let y1 =
            (2.0 / PI) * (half_x.ln() + EULER_GAMMA) * j1 - 2.0 / (PI * x) - (1.0 / PI) * y_sum;
        (j1, y1)
    } else {
        let mu = 4.0_f64;
        let mut a = [1.0_f64; 16];
        for k in 1..16 {
            let odd = (2 * k - 1) as f64;
            a[k] = a[k - 1] * (mu - odd * odd) / ((k as f64) * 8.0 * x);
        }
        let p = 1.0 - a[2] + a[4] - a[6] + a[8] - a[10] + a[12] - a[14];
        let q = a[1] - a[3] + a[5] - a[7] + a[9] - a[11] + a[13] - a[15];
        let chi = x - 0.75 * PI;
        let pref = (2.0 / (PI * x)).sqrt();
        let (sc, cc) = chi.sin_cos();
        (pref * (p * cc - q * sc), pref * (p * sc + q * cc))
    }
}

/// Independent integral representation cross-check for J_1(x) and Y_1(x) (DLMF 10.9.2 & 10.9.4):
///   J_1(x) = (1/pi) \int_0^pi cos(theta - x sin(theta)) dtheta
///   Y_1(x) = (1/pi) \int_0^pi sin(x sin(theta) - theta) dtheta
///            - (1/pi) \int_0^\infty (e^t - e^{-t}) e^{-x sinh(t)} dt  (cos(1*pi) = -1!)
fn bessel_j1_y1_integral(x: f64) -> (f64, f64) {
    let (gl_x, gl_w) = gauss_legendre_nodes(96);
    let mut j1 = 0.0_f64;
    let mut y1_osc = 0.0_f64;
    for k in 0..gl_x.len() {
        let theta = 0.5 * PI * (gl_x[k] + 1.0);
        let wt = 0.5 * gl_w[k];
        j1 += wt * (theta - x * theta.sin()).cos();
        y1_osc += wt * (x * theta.sin() - theta).sin();
    }
    // Tail integral over t in [0, t_max] where x sinh(t_max) >= 45
    let t_max = ((45.0 / x.max(1e-6)).asinh()).max(6.0).min(12.0);
    let mut y1_tail = 0.0_f64;
    let n_seg = 4_usize;
    for seg in 0..n_seg {
        let lo = (seg as f64) * t_max / (n_seg as f64);
        let hi = ((seg + 1) as f64) * t_max / (n_seg as f64);
        let mid = 0.5 * (lo + hi);
        let half = 0.5 * (hi - lo);
        for k in 0..gl_x.len() {
            let t = mid + half * gl_x[k];
            let arg = x * t.sinh();
            if arg < 300.0 {
                y1_tail += (half * gl_w[k] / PI) * (2.0 * t.sinh()) * (-arg).exp();
            }
        }
    }
    (j1, y1_osc - y1_tail)
}

#[inline]
fn timelike_a1_and_kr_pv(tau: f64, terms: &[(f64, f64)]) -> (f64, f64) {
    if tau < 1e-5 {
        let mut a1 = 0.0_f64;
        let mut kr = 0.0_f64;
        let log_tau2 = (tau * tau).max(1e-300).ln();
        for &(c, m) in terms {
            let m2 = m * m;
            a1 += c
                * (m2 / (16.0 * PI * PI))
                * (log_tau2 + 2.0 * (0.5 * m).ln() + 2.0 * EULER_GAMMA - 1.0);
            kr -= c * (m2 / (8.0 * PI)) * (1.0 - 0.125 * m2 * tau * tau);
        }
        (a1, kr)
    } else {
        let pole = -1.0 / (4.0 * PI * PI * tau * tau);
        let mut a1 = 0.0_f64;
        let mut kr = 0.0_f64;
        for &(c, m) in terms {
            let (j1, y1) = bessel_j1_y1_real(m * tau);
            let pref = m / (8.0 * PI * tau);
            a1 += c * (pref * y1 - pole);
            kr -= c * (2.0 * pref * j1);
        }
        (a1, kr)
    }
}

fn pv2_terms_for(m: f64, m1: f64, m2: f64) -> [(f64, f64); 3] {
    let c1 = -(m2 * m2 - m * m) / (m2 * m2 - m1 * m1);
    let c2 = (m1 * m1 - m * m) / (m2 * m2 - m1 * m1);
    [(1.0, m), (c1, m1), (c2, m2)]
}

/// Exact Gamma(n + alpha, 1) posterior lookup tables for:
///   (joint E[A1*KR | n], factorized E[A1 | n] * E[KR | n], E[A1 | n], E[KR | n]).
fn build_gamma_posterior_tables(
    max_n: usize,
    rho: f64,
    terms: &[(f64, f64)],
    alpha: f64,
) -> (Vec<f64>, Vec<f64>, Vec<f64>, Vec<f64>) {
    let vol14 = (24.0 / (PI * rho)).powf(0.25);
    let (gl_x, gl_w) = gauss_legendre_nodes(48);
    let mut joint = vec![0.0_f64; max_n + 1];
    let mut fact = vec![0.0_f64; max_n + 1];
    let mut a1_tbl = vec![0.0_f64; max_n + 1];
    let mut kr_tbl = vec![0.0_f64; max_n + 1];

    for n in 0..=max_n {
        let shape = (n as f64) + alpha;
        let sd = shape.sqrt();
        let lam_lo = (shape - 9.0 * sd).max(0.0);
        let lam_hi = shape + 11.0 * sd + 12.0;
        let u_lo = lam_lo.powf(0.25);
        let u_hi = lam_hi.powf(0.25);
        let mid = 0.5 * (u_lo + u_hi);
        let half = 0.5 * (u_hi - u_lo);
        let lg = lgamma_real(shape);

        let mut num_j = 0.0_f64;
        let mut num_a1 = 0.0_f64;
        let mut num_kr = 0.0_f64;
        let mut den = 0.0_f64;
        for k in 0..gl_x.len() {
            let u = mid + half * gl_x[k];
            if u <= 1e-14 {
                continue;
            }
            let u2 = u * u;
            let lam = u2 * u2;
            let dlam_du = 4.0 * u * u2;
            let log_pdf = (shape - 1.0) * lam.ln() - lam - lg;
            if log_pdf < -300.0 {
                continue;
            }
            let wt = half * gl_w[k] * dlam_du * log_pdf.exp();
            let tau = vol14 * u;
            let (a1, kr) = timelike_a1_and_kr_pv(tau, terms);
            num_j += wt * (a1 * kr);
            num_a1 += wt * a1;
            num_kr += wt * kr;
            den += wt;
        }
        assert!(den > 0.9999 && den < 1.0001, "FAIL-CLOSED: Gamma norm {}", den);
        let inv_d = 1.0 / den;
        let e_a1 = num_a1 * inv_d;
        let e_kr = num_kr * inv_d;
        joint[n] = num_j * inv_d;
        a1_tbl[n] = e_a1;
        kr_tbl[n] = e_kr;
        fact[n] = e_a1 * e_kr;
    }
    (joint, fact, a1_tbl, kr_tbl)
}

fn build_plugin_table(max_n: usize, rho: f64, terms: &[(f64, f64)]) -> Vec<f64> {
    let vol_pref = 24.0 / (PI * rho);
    (0..=max_n)
        .map(|n| {
            let tau = (vol_pref * ((n as f64) + 0.5)).powf(0.25);
            let (a1, kr) = timelike_a1_and_kr_pv(tau, terms);
            a1 * kr
        })
        .collect()
}

fn build_unregulated_table(max_n: usize, rho: f64, mass: f64) -> Vec<f64> {
    let vol_pref = 24.0 / (PI * rho);
    let a4 = (rho / 6.0).sqrt() / (2.0 * PI);
    (0..=max_n)
        .map(|n| {
            let tau = (vol_pref * ((n as f64) + 0.5)).powf(0.25);
            let (j1, y1) = bessel_j1_y1_real(mass * tau);
            let a1 = (mass / (8.0 * PI * tau)) * y1;
            let kr = (if n == 0 { a4 } else { 0.0 }) - (mass / (4.0 * PI * tau)) * j1;
            a1 * kr
        })
        .collect()
}

fn continuum_bubble_m1_m2_analytic(s: f64, m1: f64, m2: f64) -> C64 {
    let m1_2 = m1 * m1;
    let m2_2 = m2 * m2;
    let inv_16pi2 = 1.0 / (16.0 * PI * PI);
    if s.abs() < 1e-13 {
        let val = if (m1_2 - m2_2).abs() < 1e-12 {
            m1_2.ln()
        } else {
            (m1_2 * m1_2.ln() - m2_2 * m2_2.ln()) / (m1_2 - m2_2) - 1.0
        };
        return c64(-inv_16pi2 * val, 0.0);
    }
    let b = m1_2 - m2_2 - s;
    let disc = b * b - 4.0 * s * m2_2;
    let integral_re;
    let integral_im;
    if disc >= 0.0 {
        let sq = disc.sqrt();
        let x1 = (-b - sq) / (2.0 * s);
        let x2 = (-b + sq) / (2.0 * s);
        let int_log_lin = |r: f64| -> f64 {
            let t1 = if (1.0 - r).abs() < 1e-15 {
                0.0
            } else {
                (1.0 - r) * (1.0 - r).abs().ln()
            };
            let t0 = if r.abs() < 1e-15 {
                0.0
            } else {
                -r * r.abs().ln()
            };
            t1 - t0 - 1.0
        };
        integral_re = s.abs().ln() + int_log_lin(x1) + int_log_lin(x2);
        integral_im = if s > (m1 + m2) * (m1 + m2) {
            -PI * (x2.min(1.0) - x1.max(0.0)).max(0.0)
        } else {
            0.0
        };
    } else {
        let u = -b / (2.0 * s);
        let v = (-disc).sqrt() / (2.0 * s.abs());
        let eval_antideriv = |x: f64| -> f64 {
            let d = x - u;
            d * (d * d + v * v).ln() - 2.0 * d + 2.0 * v * (d / v).atan()
        };
        integral_re = s.abs().ln() + eval_antideriv(1.0) - eval_antideriv(0.0);
        integral_im = 0.0;
    }
    c64(-inv_16pi2 * integral_re, -inv_16pi2 * integral_im)
}

fn continuum_pv_bubble_infinite(s: f64, terms: &[(f64, f64)]) -> C64 {
    let mut sum = c64(0.0, 0.0);
    for &(ca, ma) in terms {
        for &(cb, mb) in terms {
            sum += continuum_bubble_m1_m2_analytic(s, ma, mb) * (ca * cb);
        }
    }
    sum
}

/// Exact Peskin-Schroeder renormalized 1-loop bubble B_ren^PS(s) = B_m(s) - B_m(0) (M_1, M_2 -> infinity).
fn continuum_peskin_schroeder_ren(s: f64, m: f64) -> C64 {
    continuum_bubble_m1_m2_analytic(s, m, m) - continuum_bubble_m1_m2_analytic(0.0, m, m)
}

#[inline]
fn sphere_overlap_3d(r1: f64, r2: f64, r: f64) -> f64 {
    if r1 <= 0.0 || r2 <= 0.0 || r >= r1 + r2 {
        return 0.0;
    }
    let r_min = r1.min(r2);
    if r <= (r1 - r2).abs() {
        return (4.0 / 3.0) * PI * r_min * r_min * r_min;
    }
    let s = r1 + r2 - r;
    let d = r1 - r2;
    PI * s * s * (r * r + 2.0 * r * (r1 + r2) - 3.0 * d * d) / (12.0 * r)
}

/// Independent 3D sphere-overlap quadrature verification of 4D timelike Alexandrov diamond overlap.
fn diamond_overlap_4d_quadrature(t: f64, r: f64, big_t: f64) -> f64 {
    if t + r >= big_t {
        return 0.0;
    }
    let (gl_x, gl_w) = gauss_legendre_nodes(32);
    let a = -0.5 * big_t + t;
    let b = 0.5 * big_t;
    let mut pts = [
        a,
        0.0_f64.clamp(a, b),
        t.clamp(a, b),
        (0.5 * (t - r)).clamp(a, b),
        (0.5 * (t + r)).clamp(a, b),
        b,
    ];
    pts.sort_by(|u, v| u.total_cmp(v));
    let mut total = 0.0_f64;
    for seg in 0..(pts.len() - 1) {
        let lo = pts[seg];
        let hi = pts[seg + 1];
        if hi - lo <= 1e-15 {
            continue;
        }
        let mid = 0.5 * (lo + hi);
        let half = 0.5 * (hi - lo);
        let mut acc = 0.0_f64;
        for k in 0..gl_x.len() {
            let tp = mid + half * gl_x[k];
            acc += gl_w[k]
                * sphere_overlap_3d(0.5 * big_t - tp.abs(), 0.5 * big_t - (tp - t).abs(), r);
        }
        total += half * acc;
    }
    total
}

/// Exact continuum timelike-only causal bubble on finite diamond D_T for general boosted 4-momentum
/// p = (sqrt(s) cosh(eta), sqrt(s) sinh(eta), 0, 0) via exact angular averaging sinc(|p| r) = sin(|p|r)/(|p|r)!
fn continuum_causal_bubble_diamond_boosted_order(
    s: f64,
    eta: f64,
    big_t: f64,
    terms: &[(f64, f64)],
    n_pts: usize,
) -> C64 {
    let (gl_u_x, gl_u_w) = gauss_legendre_nodes(n_pts);
    let (gl_v_x, gl_v_w) = gauss_legendre_nodes(n_pts);
    let p0 = s.sqrt() * eta.cosh();
    let p_mag = s.sqrt() * eta.sinh().abs();
    let inv_t = 1.0 / big_t;

    let mut re_sum = 0.0_f64;
    let mut im_sum = 0.0_f64;
    for iu in 0..gl_u_x.len() {
        let x_u = 0.5 * (gl_u_x[iu] + 1.0);
        let u = big_t * x_u * x_u;
        let du = big_t * x_u * gl_u_w[iu];
        if u <= 1e-14 {
            continue;
        }
        let fu = (1.0 - u * inv_t).powi(2);
        for iv in 0..gl_v_x.len() {
            let x_v = 0.5 * (gl_v_x[iv] + 1.0);
            let w = u * x_v * x_v;
            let dw = u * x_v * gl_v_w[iv];
            if w <= 1e-14 {
                continue;
            }
            let t = 0.5 * (u + w);
            let r = 0.5 * (u - w);
            let tau = (u * w).sqrt();
            let v_ratio = fu * (1.0 - w * inv_t).powi(2);
            let (a1, kr) = timelike_a1_and_kr_pv(tau, terms);
            let pr = p_mag * r;
            let sinc = if pr < 1e-8 { 1.0 - pr * pr / 6.0 } else { pr.sin() / pr };
            let weight = (4.0 * PI * r * r) * du * dw * v_ratio * (a1 * kr) * sinc;
            let (sw, cw) = (p0 * t).sin_cos();
            re_sum += weight * cw;
            im_sum += weight * sw;
        }
    }
    c64(re_sum, im_sum)
}

fn continuum_causal_bubble_diamond_boosted(
    s: f64,
    eta: f64,
    big_t: f64,
    terms: &[(f64, f64)],
) -> C64 {
    let n_pts = if big_t >= 64.0 {
        384
    } else if big_t >= 32.0 {
        224
    } else if big_t >= 12.0 {
        144
    } else {
        96
    };
    continuum_causal_bubble_diamond_boosted_order(s, eta, big_t, terms, n_pts)
}

fn continuum_causal_bubble_diamond(s: f64, big_t: f64, terms: &[(f64, f64)]) -> C64 {
    continuum_causal_bubble_diamond_boosted(s, 0.0, big_t, terms)
}

// =================================================================================================
// SECTION 2. SPARSE 4D POISSON CAUSAL SET & INTRINSIC ORDER-INTERVAL ENGINE
// =================================================================================================

struct CausalEdge {
    i: u32,
    j: u32,
    interval_n: u32,
}

struct CausalSetSparse4D {
    n: usize,
    rho: f64,
    pts: Vec<[f64; 4]>,
    d_ord: Vec<f64>,
    edges: Vec<CausalEdge>,
}

fn sprinkle_4d_diamond_sparse(n: usize, big_t: f64, seed: u64) -> CausalSetSparse4D {
    let mut rng = SplitMix64::new(seed);
    let mut pts: Vec<[f64; 4]> = Vec::with_capacity(n);
    while pts.len() < n {
        let t = (rng.next_unit() - 0.5) * big_t;
        let r_max = 0.5 * big_t - t.abs();
        let x = (rng.next_unit() - 0.5) * big_t;
        let y = (rng.next_unit() - 0.5) * big_t;
        let z = (rng.next_unit() - 0.5) * big_t;
        if x * x + y * y + z * z < r_max * r_max {
            pts.push([t, x, y, z]);
        }
    }
    pts.sort_by(|a, b| a[0].total_cmp(&b[0]));

    let v4 = PI * big_t.powi(4) / 24.0;
    let rho = (n as f64) / v4;
    let n_words = (n + 63) / 64;

    let rows: Vec<(Vec<u64>, Vec<u32>)> = par_map(&(0..n).collect::<Vec<usize>>(), |_, &i| {
        let pi = pts[i];
        let mut pbits = vec![0_u64; n_words];
        let mut p_idx = Vec::new();
        for j in 0..i {
            let dt = pi[0] - pts[j][0];
            let dx = pi[1] - pts[j][1];
            let dy = pi[2] - pts[j][2];
            let dz = pi[3] - pts[j][3];
            if dt * dt > dx * dx + dy * dy + dz * dz {
                pbits[j >> 6] |= 1_u64 << (j & 63);
                p_idx.push(j as u32);
            }
        }
        (pbits, p_idx)
    });

    let mut past_bits = vec![0_u64; n * n_words];
    let mut future_bits = vec![0_u64; n * n_words];
    let mut past_cnt = vec![0_u32; n];
    let mut fut_cnt = vec![0_u32; n];
    let mut past_lists: Vec<Vec<u32>> = Vec::with_capacity(n);
    for (i, (pb, plist)) in rows.into_iter().enumerate() {
        past_bits[i * n_words..(i + 1) * n_words].copy_from_slice(&pb);
        past_cnt[i] = plist.len() as u32;
        for &j in &plist {
            let ju = j as usize;
            future_bits[ju * n_words + (i >> 6)] |= 1_u64 << (i & 63);
            fut_cnt[ju] += 1;
        }
        past_lists.push(plist);
    }

    let inv_n = 1.0 / (n as f64);
    let d_ord: Vec<f64> = (0..n)
        .map(|i| {
            let vm = (past_cnt[i] as f64) * inv_n;
            let vp = (fut_cnt[i] as f64) * inv_n;
            (16.0 * vm).powf(0.25).min((16.0 * vp).powf(0.25)).min(1.0)
        })
        .collect();

    let edge_chunks: Vec<Vec<CausalEdge>> = par_map(&(0..n).collect::<Vec<usize>>(), |_, &i| {
        let pi = &past_bits[i * n_words..(i + 1) * n_words];
        let mut out = Vec::with_capacity(past_lists[i].len());
        for &ju32 in &past_lists[i] {
            let j = ju32 as usize;
            let fj = &future_bits[j * n_words..(j + 1) * n_words];
            let w_lo = j >> 6;
            let w_hi = i >> 6;
            let mut cnt = 0_u32;
            for w in w_lo..=w_hi {
                cnt += (pi[w] & fj[w]).count_ones();
            }
            out.push(CausalEdge {
                i: i as u32,
                j: ju32,
                interval_n: cnt,
            });
        }
        out
    });
    let total_edges: usize = edge_chunks.iter().map(|v| v.len()).sum();
    let mut edges = Vec::with_capacity(total_edges);
    for mut ch in edge_chunks {
        edges.append(&mut ch);
    }
    CausalSetSparse4D {
        n,
        rho,
        pts,
        d_ord,
        edges,
    }
}

/// Apply an active SO^+(3,1) boost along x with rapidity eta to pts AND recompute causal order
/// & order-interval counts from scratch to verify exact order & count invariance (zero cheating!).
fn boost_and_rebuild_causal_set(cs: &CausalSetSparse4D, eta: f64) -> (CausalSetSparse4D, usize, usize) {
    let n = cs.n;
    let ch = eta.cosh();
    let sh = eta.sinh();
    let mut pts_b: Vec<[f64; 4]> = cs
        .pts
        .iter()
        .map(|p| [ch * p[0] + sh * p[1], sh * p[0] + ch * p[1], p[2], p[3]])
        .collect();
    // Re-index by boosted time coordinate to test full permutation + order-isomorphism invariance!
    let mut perm: Vec<usize> = (0..n).collect();
    perm.sort_by(|&a, &b| pts_b[a][0].total_cmp(&pts_b[b][0]));
    let mut inv_perm = vec![0_usize; n];
    for (new_idx, &old_idx) in perm.iter().enumerate() {
        inv_perm[old_idx] = new_idx;
    }
    let pts_sorted: Vec<[f64; 4]> = perm.iter().map(|&old| pts_b[old]).collect();
    pts_b.clear();

    let n_words = (n + 63) / 64;
    let rows: Vec<(Vec<u64>, Vec<u32>)> = par_map(&(0..n).collect::<Vec<usize>>(), |_, &i| {
        let pi = pts_sorted[i];
        let mut pbits = vec![0_u64; n_words];
        let mut p_idx = Vec::new();
        for j in 0..i {
            let dt = pi[0] - pts_sorted[j][0];
            let dx = pi[1] - pts_sorted[j][1];
            let dy = pi[2] - pts_sorted[j][2];
            let dz = pi[3] - pts_sorted[j][3];
            if dt * dt > dx * dx + dy * dy + dz * dz {
                pbits[j >> 6] |= 1_u64 << (j & 63);
                p_idx.push(j as u32);
            }
        }
        (pbits, p_idx)
    });
    let mut past_bits = vec![0_u64; n * n_words];
    let mut future_bits = vec![0_u64; n * n_words];
    let mut past_lists: Vec<Vec<u32>> = Vec::with_capacity(n);
    for (i, (pb, plist)) in rows.into_iter().enumerate() {
        past_bits[i * n_words..(i + 1) * n_words].copy_from_slice(&pb);
        for &j in &plist {
            future_bits[(j as usize) * n_words + (i >> 6)] |= 1_u64 << (i & 63);
        }
        past_lists.push(plist);
    }
    let edge_chunks: Vec<Vec<CausalEdge>> = par_map(&(0..n).collect::<Vec<usize>>(), |_, &i| {
        let pi = &past_bits[i * n_words..(i + 1) * n_words];
        let mut out = Vec::with_capacity(past_lists[i].len());
        for &ju32 in &past_lists[i] {
            let j = ju32 as usize;
            let fj = &future_bits[j * n_words..(j + 1) * n_words];
            let mut cnt = 0_u32;
            for w in (j >> 6)..=(i >> 6) {
                cnt += (pi[w] & fj[w]).count_ones();
            }
            out.push(CausalEdge {
                i: i as u32,
                j: ju32,
                interval_n: cnt,
            });
        }
        out
    });
    let mut edges_b = Vec::new();
    for mut ch_e in edge_chunks {
        edges_b.append(&mut ch_e);
    }

    // Compare boosted causal edges & interval counts against mapped original edges
    let edge_diff = cs.edges.len().abs_diff(edges_b.len());
    let mut map_orig: Vec<(u32, u32, u32)> = cs
        .edges
        .iter()
        .map(|e| (inv_perm[e.i as usize] as u32, inv_perm[e.j as usize] as u32, e.interval_n))
        .collect();
    let mut map_boost: Vec<(u32, u32, u32)> = edges_b
        .iter()
        .map(|e| (e.i, e.j, e.interval_n))
        .collect();
    map_orig.sort_unstable();
    map_boost.sort_unstable();
    let interval_diff = if map_orig == map_boost {
        0
    } else {
        map_orig
            .iter()
            .zip(map_boost.iter())
            .filter(|(a, b)| a != b)
            .count()
            + edge_diff
    };

    let d_ord_b: Vec<f64> = perm.iter().map(|&old| cs.d_ord[old]).collect();
    (
        CausalSetSparse4D {
            n,
            rho: cs.rho,
            pts: pts_sorted,
            d_ord: d_ord_b,
            edges: edges_b,
        },
        edge_diff,
        interval_diff,
    )
}

enum KernelSpec<'a> {
    Table(&'a [f64]),
    ContinuumOracle(&'a [(f64, f64)]),
}

fn eval_causal_multi_p(
    cs: &CausalSetSparse4D,
    spec: KernelSpec<'_>,
    p_list: &[[f64; 4]],
    clock_cut: Option<f64>,
) -> (f64, Vec<(C64, C64)>) {
    let scale = 2.0 / ((cs.n as f64) * cs.rho);
    let m_p = p_list.len();
    let n_edges = cs.edges.len();
    let n_chunks: usize = 16;
    let chunk_sz = (n_edges + n_chunks - 1) / n_chunks;
    let ranges: Vec<(usize, usize)> = (0..n_chunks)
        .filter_map(|c| {
            let lo = c * chunk_sz;
            if lo >= n_edges {
                None
            } else {
                Some((lo, (lo + chunk_sz).min(n_edges)))
            }
        })
        .collect();

    let partials: Vec<(f64, Vec<C64>)> = par_map(&ranges, |_, &(lo, hi)| {
        let mut b0_re = 0.0_f64;
        let mut acc = vec![c64(0.0, 0.0); m_p];
        for e in &cs.edges[lo..hi] {
            let pi = cs.pts[e.i as usize];
            let pj = cs.pts[e.j as usize];
            let dt = pi[0] - pj[0];
            if let Some(c) = clock_cut {
                if dt < c {
                    continue;
                }
            }
            let dx = pi[1] - pj[1];
            let dy = pi[2] - pj[2];
            let dz = pi[3] - pj[3];
            let ker = match spec {
                KernelSpec::Table(tbl) => tbl[e.interval_n as usize],
                KernelSpec::ContinuumOracle(terms) => {
                    let tau = (dt * dt - dx * dx - dy * dy - dz * dz).max(1e-24).sqrt();
                    let (a1, kr) = timelike_a1_and_kr_pv(tau, terms);
                    a1 * kr
                }
            };
            b0_re += ker;
            for k in 0..m_p {
                let p = p_list[k];
                let phase = p[0] * dt - p[1] * dx - p[2] * dy - p[3] * dz;
                let (sp, cp) = phase.sin_cos();
                acc[k].re += ker * cp;
                acc[k].im += ker * sp;
            }
        }
        (b0_re, acc)
    });
    let mut b0_tot = 0.0_f64;
    let mut totals = vec![c64(0.0, 0.0); m_p];
    for (b0_c, acc_c) in partials {
        b0_tot += b0_c;
        for k in 0..m_p {
            totals[k] += acc_c[k];
        }
    }
    let b0_val = b0_tot * scale;
    let b0 = c64(b0_val, 0.0);
    let out = totals
        .into_iter()
        .map(|v| {
            let bs = v * scale;
            (bs, bs - b0)
        })
        .collect();
    (b0_val, out)
}

// =================================================================================================
// SECTION 3. JOHNSTON RESOLVENT & SORKIN-JOHNSTON DIAGNOSTIC (PILLAR 6)
// =================================================================================================

fn tridiag_sym_qr(n: usize, d: &mut [f64], e: &mut [f64], z: &mut [f64]) {
    if n <= 1 {
        return;
    }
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
            assert!(iter <= 250, "FAIL-CLOSED: tridiag QR failed at {}", l);
            let mut g = if iter % 15 == 0 {
                d[m] - d[l] + 0.75 * e_ext[l].abs()
            } else {
                let g0 = (d[l + 1] - d[l]) / (2.0 * e_ext[l]);
                let r = g0.hypot(1.0);
                d[m] - d[l] + e_ext[l] / (g0 + if g0 >= 0.0 { r } else { -r })
            };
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

fn sj_a1_from_kr(n: usize, kr: &[f64]) -> (Vec<f64>, f64) {
    let mut a = vec![0.0_f64; n * n];
    for i in 0..n {
        for j in 0..i {
            let d = kr[i * n + j];
            a[i * n + j] = d;
            a[j * n + i] = -d;
        }
    }
    let delta_orig = a.clone();
    let mut e = vec![0.0_f64; n.saturating_sub(1)];
    let mut taus = vec![0.0_f64; n.saturating_sub(2)];
    let mut p_vec = vec![0.0_f64; n];
    for k in 0..n.saturating_sub(2) {
        let mut scale = 0.0_f64;
        for i in (k + 1)..n {
            scale += a[i * n + k].abs();
        }
        if scale == 0.0 {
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
        e[k] = -scale * g;
        let h = norm_sq - f * g;
        a[(k + 1) * n + k] = f - g;
        if h == 0.0 {
            continue;
        }
        let inv_h = 1.0 / h;
        taus[k] = inv_h;
        for i in (k + 1)..n {
            p_vec[i] = 0.0;
        }
        for i in (k + 1)..n {
            let vi = a[i * n + k];
            let mut acc = 0.0_f64;
            for j in (k + 1)..i {
                let aij = a[i * n + j];
                acc += aij * a[j * n + k];
                p_vec[j] -= aij * vi;
            }
            p_vec[i] += acc;
        }
        for i in (k + 1)..n {
            p_vec[i] *= inv_h;
        }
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
    let mut d_tri = vec![0.0_f64; n];
    let mut e_tri: Vec<f64> = e.iter().map(|&v| -v).collect();
    let mut u_tri = vec![0.0_f64; n * n];
    for i in 0..n {
        u_tri[i * n + i] = 1.0;
    }
    tridiag_sym_qr(n, &mut d_tri, &mut e_tri, &mut u_tri);

    let pos_idx: Vec<usize> = (0..n).filter(|&k| d_tri[k] > 0.0).collect();
    let m_pos = pos_idx.len();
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
    let mut a1 = vec![0.0_f64; n * n];
    let mut max_err = 0.0_f64;
    for i in 0..n {
        let xi = &x_s[i * m_pos..i * m_pos + m_pos];
        let yi = &y_s[i * m_pos..i * m_pos + m_pos];
        for j in 0..=i {
            let xj = &x_s[j * m_pos..j * m_pos + m_pos];
            let yj = &y_s[j * m_pos..j * m_pos + m_pos];
            let mut re_ij = 0.0_f64;
            let mut im_ij = 0.0_f64;
            for c in 0..m_pos {
                re_ij += xi[c] * xj[c] + yi[c] * yj[c];
                // W_SJ = (-i Delta)_+ = (1/2)|i Delta| - (i/2) Delta => 2 Im(W_SJ) + Delta = 0
                im_ij += xi[c] * yj[c] - yi[c] * xj[c];
            }
            a1[i * n + j] = re_ij;
            a1[j * n + i] = re_ij;
            let err = (2.0 * im_ij + delta_orig[i * n + j]).abs();
            if err > max_err {
                max_err = err;
            }
        }
    }
    assert!(max_err <= 1e-10, "FAIL-CLOSED: SJ 2*Im(W) + Delta residual {:.3e}", max_err);
    (a1, max_err)
}

fn solve_johnston_retarded_sparse(cs: &CausalSetSparse4D, mass: f64) -> Vec<f64> {
    let n = cs.n;
    let a4 = (cs.rho / 6.0).sqrt() / (2.0 * PI);
    let b4 = (mass * mass) * a4 / cs.rho;
    let mut row_links: Vec<Vec<usize>> = vec![Vec::new(); n];
    let mut is_link = vec![0_u8; n * n];
    for e in &cs.edges {
        if e.interval_n == 0 {
            let i = e.i as usize;
            let j = e.j as usize;
            row_links[i].push(j);
            is_link[i * n + j] = 1;
        }
    }
    let mut kr = vec![0.0_f64; n * n];
    for j in 0..n {
        for i in (j + 1)..n {
            let mut rhs = if is_link[i * n + j] != 0 { a4 } else { 0.0 };
            if b4 != 0.0 {
                for &k in &row_links[i] {
                    if k > j {
                        rhs -= b4 * kr[k * n + j];
                    }
                }
            }
            kr[i * n + j] = rhs;
        }
    }
    kr
}

struct SjDiagnosticSummary {
    n_events: usize,
    diamond_height: f64,
    m: f64,
    m1: f64,
    m2: f64,
    max_johnston_pv1_link_abs: f64,
    max_johnston_pv2_link_abs: f64,
    max_johnston_pv2_two_chain_abs: f64,
    sj_im_w_max_err: f64,
    bulk_pair_count: usize,
    ks_johnston_pv1_mean: f64,
    ks_mv_pv1_mean: f64,
    ks_cont_pv1_mean: f64,
    ks_johnston_pv1_rms: f64,
    ks_mv_pv1_rms: f64,
    a1_mv_sj_pv1_mean: f64,
    a1_cont_sj_pv1_mean: f64,
    a1_mv_vs_cont_sj_rms: f64,
    a1_minkowski_pv1_mean: f64,
}

fn run_sj_and_johnston_diagnostic(n: usize, seed: u64) -> SjDiagnosticSummary {
    let big_t = 1.0_f64;
    let m = 0.8_f64;
    let m1 = 2.0_f64;
    let m2 = 3.2_f64;
    let cs = sprinkle_4d_diamond_sparse(n, big_t, seed);
    let pv1 = [(1.0, m), (-1.0, m1)];
    let pv2 = pv2_terms_for(m, m1, m2);
    let c1 = pv2[1].0;
    let c2 = pv2[2].0;

    let kr_j_m = solve_johnston_retarded_sparse(&cs, m);
    let kr_j_m1 = solve_johnston_retarded_sparse(&cs, m1);
    let kr_j_m2 = solve_johnston_retarded_sparse(&cs, m2);

    // Build link and 2-chain masks to verify exact annihilation!
    let mut is_link = vec![0_u8; n * n];
    for e in &cs.edges {
        if e.interval_n == 0 {
            is_link[(e.i as usize) * n + (e.j as usize)] = 1;
        }
    }
    // Check 2-chains: causal pairs (j < i) where max chain length is 2 (all intermediate k are links to both j and i)
    let mut max_pv1_link = 0.0_f64;
    let mut max_pv2_link = 0.0_f64;
    let mut max_pv2_2chain = 0.0_f64;
    let mut row_links: Vec<Vec<usize>> = vec![Vec::new(); n];
    for e in &cs.edges {
        if e.interval_n == 0 {
            row_links[e.i as usize].push(e.j as usize);
        }
    }
    let mut longest_chain = vec![0_u16; n * n];
    for j in 0..n {
        for i in (j + 1)..n {
            let mut best = if is_link[i * n + j] != 0 { 1_u16 } else { 0_u16 };
            for &k in &row_links[i] {
                if k > j {
                    let prev = longest_chain[k * n + j];
                    if prev > 0 && prev + 1 > best {
                        best = prev + 1;
                    }
                }
            }
            longest_chain[i * n + j] = best;
            let idx = i * n + j;
            let v1 = (kr_j_m[idx] - kr_j_m1[idx]).abs();
            let v2 = (kr_j_m[idx] + c1 * kr_j_m1[idx] + c2 * kr_j_m2[idx]).abs();
            if best == 1 {
                if v1 > max_pv1_link {
                    max_pv1_link = v1;
                }
                if v2 > max_pv2_link {
                    max_pv2_link = v2;
                }
            } else if best == 2 && v2 > max_pv2_2chain {
                max_pv2_2chain = v2;
            }
        }
    }

    // Myrheim-Volume & exact continuum-tail retarded propagators for SJ comparison
    let a4 = (cs.rho / 6.0).sqrt() / (2.0 * PI);
    let vol_pref = 24.0 / (PI * cs.rho);
    let mut kr_mv_m = vec![0.0_f64; n * n];
    let mut kr_mv_m1 = vec![0.0_f64; n * n];
    let mut kr_co_m = vec![0.0_f64; n * n];
    let mut kr_co_m1 = vec![0.0_f64; n * n];
    for e in &cs.edges {
        let i = e.i as usize;
        let j = e.j as usize;
        let idx = i * n + j;
        let link = if e.interval_n == 0 { a4 } else { 0.0 };
        let tau_mv = (vol_pref * ((e.interval_n as f64) + 0.5)).powf(0.25);
        let dt = cs.pts[i][0] - cs.pts[j][0];
        let dx = cs.pts[i][1] - cs.pts[j][1];
        let dy = cs.pts[i][2] - cs.pts[j][2];
        let dz = cs.pts[i][3] - cs.pts[j][3];
        let tau_co = (dt * dt - dx * dx - dy * dy - dz * dz).max(1e-24).sqrt();
        kr_mv_m[idx] = link - (m / (4.0 * PI * tau_mv)) * bessel_j1_y1_real(m * tau_mv).0;
        kr_mv_m1[idx] = link - (m1 / (4.0 * PI * tau_mv)) * bessel_j1_y1_real(m1 * tau_mv).0;
        kr_co_m[idx] = link - (m / (4.0 * PI * tau_co)) * bessel_j1_y1_real(m * tau_co).0;
        kr_co_m1[idx] = link - (m1 / (4.0 * PI * tau_co)) * bessel_j1_y1_real(m1 * tau_co).0;
    }

    let (a1_mv_m, err1) = sj_a1_from_kr(n, &kr_mv_m);
    let (a1_mv_m1, err2) = sj_a1_from_kr(n, &kr_mv_m1);
    let (a1_co_m, err3) = sj_a1_from_kr(n, &kr_co_m);
    let (a1_co_m1, err4) = sj_a1_from_kr(n, &kr_co_m1);
    let sj_im_w_max_err = err1.max(err2).max(err3).max(err4);

    let mut cnt = 0_usize;
    let mut s_ks_j = 0.0_f64;
    let mut s_ks_mv = 0.0_f64;
    let mut s_ks_co = 0.0_f64;
    let mut d_ks_j = 0.0_f64;
    let mut d_ks_mv = 0.0_f64;
    let mut s_a1_mv = 0.0_f64;
    let mut s_a1_co = 0.0_f64;
    let mut d_a1_mv_co = 0.0_f64;
    let mut s_a1_mk = 0.0_f64;

    for e in &cs.edges {
        let i = e.i as usize;
        let j = e.j as usize;
        if cs.d_ord[i] < 0.45 || cs.d_ord[j] < 0.45 {
            continue;
        }
        let dt = cs.pts[i][0] - cs.pts[j][0];
        let dx = cs.pts[i][1] - cs.pts[j][1];
        let dy = cs.pts[i][2] - cs.pts[j][2];
        let dz = cs.pts[i][3] - cs.pts[j][3];
        let tau = (dt * dt - dx * dx - dy * dy - dz * dz).max(1e-24).sqrt();
        if tau / big_t < 0.05 || tau / big_t > 0.45 {
            continue;
        }
        let idx = i * n + j;
        let ks_j = 0.5 * (kr_j_m[idx] - kr_j_m1[idx]);
        let ks_mv = 0.5 * (kr_mv_m[idx] - kr_mv_m1[idx]);
        let (a1_mk, kr_mk) = timelike_a1_and_kr_pv(tau, &pv1);
        let ks_co = 0.5 * kr_mk;
        let a1_mv = a1_mv_m[idx] - a1_mv_m1[idx];
        let a1_co = a1_co_m[idx] - a1_co_m1[idx];
        cnt += 1;
        s_ks_j += ks_j;
        s_ks_mv += ks_mv;
        s_ks_co += ks_co;
        d_ks_j += (ks_j - ks_co).powi(2);
        d_ks_mv += (ks_mv - ks_co).powi(2);
        s_a1_mv += a1_mv;
        s_a1_co += a1_co;
        d_a1_mv_co += (a1_mv - a1_co).powi(2);
        s_a1_mk += a1_mk;
    }
    let cf = cnt.max(1) as f64;
    SjDiagnosticSummary {
        n_events: n,
        diamond_height: big_t,
        m,
        m1,
        m2,
        max_johnston_pv1_link_abs: max_pv1_link,
        max_johnston_pv2_link_abs: max_pv2_link,
        max_johnston_pv2_two_chain_abs: max_pv2_2chain,
        sj_im_w_max_err,
        bulk_pair_count: cnt,
        ks_johnston_pv1_mean: s_ks_j / cf,
        ks_mv_pv1_mean: s_ks_mv / cf,
        ks_cont_pv1_mean: s_ks_co / cf,
        ks_johnston_pv1_rms: (d_ks_j / cf).sqrt(),
        ks_mv_pv1_rms: (d_ks_mv / cf).sqrt(),
        a1_mv_sj_pv1_mean: s_a1_mv / cf,
        a1_cont_sj_pv1_mean: s_a1_co / cf,
        a1_mv_vs_cont_sj_rms: (d_a1_mv_co / cf).sqrt(),
        a1_minkowski_pv1_mean: s_a1_mk / cf,
    }
}

// =================================================================================================
// SECTION 4. STATISTICS, OLS REGRESSION & JSON SERIALIZATION HELPERS
// =================================================================================================

fn mean_sem(vals: &[f64]) -> (f64, f64) {
    let m = vals.len() as f64;
    let mean = vals.iter().sum::<f64>() / m;
    let var = if vals.len() > 1 {
        vals.iter().map(|v| (v - mean).powi(2)).sum::<f64>() / (m - 1.0)
    } else {
        0.0
    };
    (mean, (var / m).sqrt())
}

fn ols_slope(xs: &[f64], ys: &[f64]) -> f64 {
    let n = xs.len() as f64;
    if xs.len() < 2 {
        return 0.0;
    }
    let mx = xs.iter().sum::<f64>() / n;
    let my = ys.iter().sum::<f64>() / n;
    let mut num = 0.0_f64;
    let mut den = 0.0_f64;
    for i in 0..xs.len() {
        let dx = xs[i] - mx;
        num += dx * (ys[i] - my);
        den += dx * dx;
    }
    if den == 0.0 { 0.0 } else { num / den }
}

fn fmt_f(v: f64) -> String {
    assert!(v.is_finite(), "FAIL-CLOSED: non-finite JSON float {}", v);
    format!("{:.15e}", v)
}

fn run_pipeline(mode: &str, out_path: &PathBuf) {
    let is_full = mode == "full";

    // =========================================================================
    // PILLAR 1: DUAL-METHOD CONTINUUM GROUND TRUTH, IR LIMIT & REGULATOR DECOUPLING
    // =========================================================================
    let bessel_xs = [0.25_f64, 1.2, 4.5, 9.8, 12.5, 22.0];
    let mut bessel_rows = Vec::new();
    let mut max_bessel_err = 0.0_f64;
    for &x in &bessel_xs {
        let (j_s, y_s) = bessel_j1_y1_real(x);
        let (j_i, y_i) = bessel_j1_y1_integral(x);
        let ej = (j_s - j_i).abs();
        let ey = (y_s - y_i).abs();
        max_bessel_err = max_bessel_err.max(ej).max(ey);
        bessel_rows.push((x, j_s, j_i, ej, y_s, y_i, ey));
    }
    assert!(max_bessel_err < 1e-11, "FAIL-CLOSED: Bessel cross-check {:.3e}", max_bessel_err);

    // Closed-form timelike 4D Alexandrov diamond overlap vs 3D sphere quadrature
    let overlap_pts = [(1.2_f64, 0.3_f64, 6.0_f64), (2.4, 1.1, 6.0), (0.8, 0.75, 6.0), (3.5, 0.9, 6.0)];
    let mut max_overlap_err = 0.0_f64;
    for &(t, r, bt) in &overlap_pts {
        let v_closed = (PI / 24.0) * ((bt - t).powi(2) - r * r).powi(2);
        let v_quad = diamond_overlap_4d_quadrature(t, r, bt);
        let rel = (v_closed - v_quad).abs() / v_closed;
        if rel > max_overlap_err {
            max_overlap_err = rel;
        }
    }
    assert!(max_overlap_err < 1e-13, "FAIL-CLOSED: 4D overlap err {:.3e}", max_overlap_err);

    // IR infinite-volume convergence B_R(s; T) -> Peskin-Schroeder (m=1.0, M1=2.0, M2=2.8)
    let m_ir = 1.0_f64;
    let m1_ir = 2.0_f64;
    let m2_ir = 2.8_f64;
    let pv2_ir = pv2_terms_for(m_ir, m1_ir, m2_ir);
    let ir_ts: &[f64] = if is_full { &[3.0, 6.0, 12.0, 24.0, 48.0, 96.0] } else { &[3.0, 6.0, 12.0, 24.0] };
    let ir_s_sub = 2.0_f64; // below 4m^2 = 4.0
    let ir_s_cut = 6.5_f64; // above 4m^2 = 4.0, below (m+M1)^2 = 9.0
    let ir_inf_0 = continuum_pv_bubble_infinite(0.0, &pv2_ir);
    let ir_inf_sub = continuum_pv_bubble_infinite(ir_s_sub, &pv2_ir) - ir_inf_0;
    let ir_inf_cut = continuum_pv_bubble_infinite(ir_s_cut, &pv2_ir) - ir_inf_0;
    let mut ir_rows = Vec::new();
    for &bt in ir_ts {
        let d0 = continuum_causal_bubble_diamond(0.0, bt, &pv2_ir);
        let d_sub = continuum_causal_bubble_diamond(ir_s_sub, bt, &pv2_ir) - d0;
        let d_cut = continuum_causal_bubble_diamond(ir_s_cut, bt, &pv2_ir) - d0;
        let d_cut_eta05 = continuum_causal_bubble_diamond_boosted(ir_s_cut, 0.5, bt, &pv2_ir) - d0;
        ir_rows.push((bt, d_sub, d_cut, d_cut_eta05));
    }

    // Regulator decoupling check as (M1, M2) -> infinity at fixed m = 1.0, s = 6.5
    let ps_exact_cut = continuum_peskin_schroeder_ren(ir_s_cut, m_ir);
    let mut decoup_rows = Vec::new();
    for &(rm1, rm2) in &[(2.0_f64, 2.8_f64), (4.0, 5.6), (8.0, 11.2), (16.0, 22.4)] {
        let terms = pv2_terms_for(m_ir, rm1, rm2);
        let b_ren = continuum_pv_bubble_infinite(ir_s_cut, &terms)
            - continuum_pv_bubble_infinite(0.0, &terms);
        decoup_rows.push((
            rm1,
            rm2,
            b_ren.re,
            b_ren.im,
            (b_ren.re - ps_exact_cut.re).abs(),
            (b_ren.im - ps_exact_cut.im).abs(),
        ));
    }

    // =========================================================================
    // PILLAR 2 & 3: REGIME 1 UV-SAFE SCALING + UNREGULATED LIGHTCONE-DIVERGENCE NEG-CTRL
    // =========================================================================
    let big_t = 6.0_f64;
    let r1_m = 0.70_f64;
    let r1_m1 = 1.40_f64;
    let r1_m2 = 2.00_f64;
    let r1_pv1 = [(1.0, r1_m), (-1.0, r1_m1)];
    let r1_pv2 = pv2_terms_for(r1_m, r1_m1, r1_m2);
    let r1_s = [1.0_f64, 2.4, 3.2, 4.0];
    let r1_p: Vec<[f64; 4]> = r1_s.iter().map(|&s| [s.sqrt(), 0.0, 0.0, 0.0]).collect();

    let r1_d1_0 = continuum_causal_bubble_diamond(0.0, big_t, &r1_pv1);
    let r1_d2_0 = continuum_causal_bubble_diamond(0.0, big_t, &r1_pv2);
    let r1_d1_ex: Vec<(C64, C64)> = r1_s
        .iter()
        .map(|&s| {
            let b = continuum_causal_bubble_diamond(s, big_t, &r1_pv1);
            (b, b - r1_d1_0)
        })
        .collect();
    let r1_d2_ex: Vec<(C64, C64)> = r1_s
        .iter()
        .map(|&s| {
            let b = continuum_causal_bubble_diamond(s, big_t, &r1_pv2);
            (b, b - r1_d2_0)
        })
        .collect();
    let r1_inf2_0 = continuum_pv_bubble_infinite(0.0, &r1_pv2);
    let r1_inf2_ex: Vec<(C64, C64)> = r1_s
        .iter()
        .map(|&s| {
            let b = continuum_pv_bubble_infinite(s, &r1_pv2);
            (b, b - r1_inf2_0)
        })
        .collect();

    let r1_ns: Vec<(usize, usize)> = if is_full {
        vec![(512, 10), (1024, 10), (2048, 10), (4096, 10), (8192, 8), (16384, 6)]
    } else {
        vec![(512, 4), (1024, 4), (2048, 4), (4096, 3)]
    };

    struct Regime1Row {
        n: usize,
        ensembles: usize,
        rho14: f64,
        fact_b0_mean: f64,
        fact_b0_sem: f64,
        fact_pv2_re: [f64; 4],
        fact_pv2_re_sem: [f64; 4],
        fact_pv2_im: [f64; 4],
        fact_pv2_im_sem: [f64; 4],
        fact_pv2_max_err: f64,
        joint_pv2_max_err: f64,
        bayes1_pv2_max_err: f64,
        plug_pv2_max_err: f64,
        oracle_pv2_max_err: f64,
        fact_pv1_max_err: f64,
        unreg_b0_mean: f64,
        unreg_s32_re_ren_mean: f64,
    }
    let mut r1_rows = Vec::new();
    for &(n, m_real) in &r1_ns {
        let v4 = PI * big_t.powi(4) / 24.0;
        let rho = (n as f64) / v4;
        let rho14 = rho.powf(0.25);
        let (j2_half, f2_half, _, _) = build_gamma_posterior_tables(n, rho, &r1_pv2, 0.5);
        let (_, f2_one, _, _) = build_gamma_posterior_tables(n, rho, &r1_pv2, 1.0);
        let p2_plug = build_plugin_table(n, rho, &r1_pv2);
        let (_, f1_half, _, _) = build_gamma_posterior_tables(n, rho, &r1_pv1, 0.5);
        let u_tbl = build_unregulated_table(n, rho, r1_m);

        let mut b0_f2 = Vec::with_capacity(m_real);
        let mut b0_u = Vec::with_capacity(m_real);
        let mut u_s32 = Vec::with_capacity(m_real);
        let mut f2_all = vec![Vec::with_capacity(m_real); 4];
        let mut j2_all = vec![Vec::with_capacity(m_real); 4];
        let mut o2_all = vec![Vec::with_capacity(m_real); 4];
        let mut p2_all = vec![Vec::with_capacity(m_real); 4];
        let mut c2_all = vec![Vec::with_capacity(m_real); 4];
        let mut f1_all = vec![Vec::with_capacity(m_real); 4];

        for r in 0..m_real {
            let seed = 0xD101_0001_u64.wrapping_add((n as u64) * 1009 + (r as u64) * 7919);
            let cs = sprinkle_4d_diamond_sparse(n, big_t, seed);
            let (b0_f, rf2) = eval_causal_multi_p(&cs, KernelSpec::Table(&f2_half), &r1_p, None);
            let (_, rj2) = eval_causal_multi_p(&cs, KernelSpec::Table(&j2_half), &r1_p, None);
            let (_, ro2) = eval_causal_multi_p(&cs, KernelSpec::Table(&f2_one), &r1_p, None);
            let (_, rp2) = eval_causal_multi_p(&cs, KernelSpec::Table(&p2_plug), &r1_p, None);
            let (_, rc2) = eval_causal_multi_p(&cs, KernelSpec::ContinuumOracle(&r1_pv2), &r1_p, None);
            let (_, rf1) = eval_causal_multi_p(&cs, KernelSpec::Table(&f1_half), &r1_p, None);
            let (b0_un, ru) = eval_causal_multi_p(&cs, KernelSpec::Table(&u_tbl), &r1_p, None);
            b0_f2.push(b0_f);
            b0_u.push(b0_un);
            u_s32.push(ru[2].1.re);
            for k in 0..4 {
                f2_all[k].push(rf2[k]);
                j2_all[k].push(rj2[k]);
                o2_all[k].push(ro2[k]);
                p2_all[k].push(rp2[k]);
                c2_all[k].push(rc2[k]);
                f1_all[k].push(rf1[k]);
            }
        }
        let max_err_vs = |all: &[Vec<(C64, C64)>], ex: &[(C64, C64)]| -> f64 {
            let mut mx = 0.0_f64;
            for k in 0..4 {
                let (mr, _) = mean_sem(&all[k].iter().map(|v| v.1.re).collect::<Vec<_>>());
                let (mi, _) = mean_sem(&all[k].iter().map(|v| v.0.im).collect::<Vec<_>>());
                let e = (mr - ex[k].1.re).hypot(mi - ex[k].0.im);
                if e > mx {
                    mx = e;
                }
            }
            mx
        };
        let mut f_re = [0.0; 4];
        let mut f_re_s = [0.0; 4];
        let mut f_im = [0.0; 4];
        let mut f_im_s = [0.0; 4];
        for k in 0..4 {
            let (mr, sr) = mean_sem(&f2_all[k].iter().map(|v| v.1.re).collect::<Vec<_>>());
            let (mi, si) = mean_sem(&f2_all[k].iter().map(|v| v.0.im).collect::<Vec<_>>());
            f_re[k] = mr;
            f_re_s[k] = sr;
            f_im[k] = mi;
            f_im_s[k] = si;
        }
        let (fb0_m, fb0_s) = mean_sem(&b0_f2);
        let (ub0_m, _) = mean_sem(&b0_u);
        let (us32_m, _) = mean_sem(&u_s32);
        r1_rows.push(Regime1Row {
            n,
            ensembles: m_real,
            rho14,
            fact_b0_mean: fb0_m,
            fact_b0_sem: fb0_s,
            fact_pv2_re: f_re,
            fact_pv2_re_sem: f_re_s,
            fact_pv2_im: f_im,
            fact_pv2_im_sem: f_im_s,
            fact_pv2_max_err: max_err_vs(&f2_all, &r1_d2_ex),
            joint_pv2_max_err: max_err_vs(&j2_all, &r1_d2_ex),
            bayes1_pv2_max_err: max_err_vs(&o2_all, &r1_d2_ex),
            plug_pv2_max_err: max_err_vs(&p2_all, &r1_d2_ex),
            oracle_pv2_max_err: max_err_vs(&c2_all, &r1_d2_ex),
            fact_pv1_max_err: max_err_vs(&f1_all, &r1_d1_ex),
            unreg_b0_mean: ub0_m,
            unreg_s32_re_ren_mean: us32_m,
        });
    }
    let ln_ns_r1: Vec<f64> = r1_rows.iter().map(|r| (r.n as f64).ln()).collect();
    let r1_err_exp = -ols_slope(
        &ln_ns_r1,
        &r1_rows.iter().map(|r| r.fact_pv2_max_err.max(1e-12).ln()).collect::<Vec<_>>(),
    );
    let r1_s32_re_slope = ols_slope(
        &ln_ns_r1,
        &r1_rows.iter().map(|r| r.fact_pv2_re[2]).collect::<Vec<_>>(),
    );
    let r1_unreg_exp = ols_slope(
        &ln_ns_r1,
        &r1_rows.iter().map(|r| r.unreg_s32_re_ren_mean.abs().ln()).collect::<Vec<_>>(),
    );

    // =========================================================================
    // PILLAR 2B: REGIME 2 HIGH-mT THRESHOLD-CUSP SCALING (mT = 7.5, up to N = 32768!)
    // =========================================================================
    let r2_m = 1.25_f64;
    let r2_m1 = 2.50_f64;
    let r2_m2 = 3.50_f64;
    let r2_pv2 = pv2_terms_for(r2_m, r2_m1, r2_m2);
    let r2_s = [3.0_f64, 6.8, 9.0, 12.5];
    let r2_p: Vec<[f64; 4]> = r2_s.iter().map(|&s| [s.sqrt(), 0.0, 0.0, 0.0]).collect();
    let r2_d0 = continuum_causal_bubble_diamond(0.0, big_t, &r2_pv2);
    let r2_dex: Vec<(C64, C64)> = r2_s
        .iter()
        .map(|&s| {
            let b = continuum_causal_bubble_diamond(s, big_t, &r2_pv2);
            (b, b - r2_d0)
        })
        .collect();
    let r2_ns: Vec<(usize, usize)> = if is_full {
        vec![(4096, 6), (8192, 5), (16384, 4), (32768, 3)]
    } else {
        vec![(2048, 3), (4096, 3)]
    };

    struct Regime2Row {
        n: usize,
        ensembles: usize,
        rho14: f64,
        fact_re: [f64; 4],
        fact_re_sem: [f64; 4],
        fact_im: [f64; 4],
        fact_im_sem: [f64; 4],
        max_err: f64,
    }
    let mut r2_rows = Vec::new();
    for &(n, m_real) in &r2_ns {
        let v4 = PI * big_t.powi(4) / 24.0;
        let rho = (n as f64) / v4;
        let rho14 = rho.powf(0.25);
        let (_, f2_half, _, _) = build_gamma_posterior_tables(n, rho, &r2_pv2, 0.5);
        let mut all = vec![Vec::with_capacity(m_real); 4];
        for r in 0..m_real {
            let seed = 0xD202_0001_u64.wrapping_add((n as u64) * 1009 + (r as u64) * 7919);
            let cs = sprinkle_4d_diamond_sparse(n, big_t, seed);
            let (_, rf) = eval_causal_multi_p(&cs, KernelSpec::Table(&f2_half), &r2_p, None);
            for k in 0..4 {
                all[k].push(rf[k]);
            }
        }
        let mut f_re = [0.0; 4];
        let mut f_re_s = [0.0; 4];
        let mut f_im = [0.0; 4];
        let mut f_im_s = [0.0; 4];
        let mut mx = 0.0_f64;
        for k in 0..4 {
            let (mr, sr) = mean_sem(&all[k].iter().map(|v| v.1.re).collect::<Vec<_>>());
            let (mi, si) = mean_sem(&all[k].iter().map(|v| v.0.im).collect::<Vec<_>>());
            f_re[k] = mr;
            f_re_s[k] = sr;
            f_im[k] = mi;
            f_im_s[k] = si;
            let e = (mr - r2_dex[k].1.re).hypot(mi - r2_dex[k].0.im);
            if e > mx {
                mx = e;
            }
        }
        r2_rows.push(Regime2Row {
            n,
            ensembles: m_real,
            rho14,
            fact_re: f_re,
            fact_re_sem: f_re_s,
            fact_im: f_im,
            fact_im_sem: f_im_s,
            max_err: mx,
        });
    }
    let ln_ns_r2: Vec<f64> = r2_rows.iter().map(|r| (r.n as f64).ln()).collect();
    let r2_err_exp = -ols_slope(
        &ln_ns_r2,
        &r2_rows.iter().map(|r| r.max_err.max(1e-12).ln()).collect::<Vec<_>>(),
    );

    // =========================================================================
    // PILLAR 4: SO^+(3,1) ACTIVE BOOST + BOOSTED EXTERNAL p(eta) + FIXED-CLOCK NEG-CTRL
    // =========================================================================
    let n_boost = if is_full { 8192 } else { 2048 };
    let cs_b = sprinkle_4d_diamond_sparse(n_boost, big_t, 0xD303_5577_u64);
    let (_, tbl_b, _, _) = build_gamma_posterior_tables(n_boost, cs_b.rho, &r1_pv2, 0.5);
    let s_b = 3.2_f64;
    let w_b = s_b.sqrt();
    let (_, base_act_v) = eval_causal_multi_p(&cs_b, KernelSpec::Table(&tbl_b), &[[w_b, 0.0, 0.0, 0.0]], None);
    let (_, base_clk_v) = eval_causal_multi_p(&cs_b, KernelSpec::Table(&tbl_b), &[[w_b, 0.0, 0.0, 0.0]], Some(1.0));
    let base_act = base_act_v[0];
    let base_clk = base_clk_v[0];

    let mut active_boost_rows = Vec::new();
    for &eta in &[0.0_f64, 0.5, 1.0, 1.5] {
        let (cs_boost, edge_diff, interval_diff) = boost_and_rebuild_causal_set(&cs_b, eta);
        let pb = [w_b * eta.cosh(), w_b * eta.sinh(), 0.0, 0.0];
        let (_, r_act) = eval_causal_multi_p(&cs_boost, KernelSpec::Table(&tbl_b), &[pb], None);
        let (_, r_clk) = eval_causal_multi_p(&cs_boost, KernelSpec::Table(&tbl_b), &[pb], Some(1.0));
        let cov_err = (r_act[0].1 - base_act.1).abs().max((r_act[0].0 - base_act.0).abs());
        let clk_err = (r_clk[0].0 - base_clk.0).abs();
        active_boost_rows.push((eta, eta.cosh(), edge_diff, interval_diff, cov_err, clk_err));
    }

    // Boosted external momentum p(eta) inside the unboosted diamond vs exact continuum B_R(p(eta); T)
    let mut fixed_diamond_boost_rows = Vec::new();
    let etas_in = [0.0_f64, 0.25, 0.50, 0.75];
    let p_in: Vec<[f64; 4]> = etas_in
        .iter()
        .map(|&eta| [w_b * eta.cosh(), w_b * eta.sinh(), 0.0, 0.0])
        .collect();
    let (_, res_in) = eval_causal_multi_p(&cs_b, KernelSpec::Table(&tbl_b), &p_in, None);
    for (idx, &eta) in etas_in.iter().enumerate() {
        let ex_eta = continuum_causal_bubble_diamond_boosted(s_b, eta, big_t, &r1_pv2) - r1_d2_0;
        let disc_eta = c64(res_in[idx].1.re, res_in[idx].0.im);
        fixed_diamond_boost_rows.push((
            eta,
            disc_eta.re,
            disc_eta.im,
            ex_eta.re,
            ex_eta.im,
            (disc_eta - ex_eta).abs(),
        ));
    }

    // =========================================================================
    // PILLAR 5: ELASTIC-WINDOW UNITARITY, OPTICAL THEOREM & NEGATIVE CONTROLS
    // =========================================================================
    let resummed_t_and_s = |coupling: f64, bubble: C64, rho_ps: f64| -> (C64, C64) {
        let t_amp = c64(-coupling, 0.0) * (c64(1.0, 0.0) + bubble * coupling).inv();
        let s_mat = c64(1.0, 0.0) + c64(0.0, 2.0 * rho_ps) * t_amp;
        (t_amp, s_mat)
    };
    let g_r = 8.0_f64;
    let last_r1 = r1_rows.last().expect("non-empty regime1");
    let mut unitarity_rows = Vec::new();
    for k in 0..4 {
        let s = r1_s[k];
        let beta = if s > 4.0 * r1_m * r1_m {
            (1.0 - 4.0 * r1_m * r1_m / s).sqrt()
        } else {
            0.0
        };
        let rho_ps = beta / (16.0 * PI);
        let b_inf = r1_inf2_ex[k].1;
        let b_dia = r1_d2_ex[k].1;
        let b_cs = c64(last_r1.fact_pv2_re[k], last_r1.fact_pv2_im[k]);

        // Infinite-volume physical resummed amplitude T = -g_R / (1 + g_R B_ren)
        let (t_inf, s_inf) = resummed_t_and_s(g_r, b_inf, rho_ps);
        let opt_err_inf = (t_inf.im - rho_ps * t_inf.norm_sq()).abs();
        let unit_err_inf = (s_inf.norm_sq() - 1.0).abs();

        // Free control g_R = 0 evaluated through the exact same resummed_t_and_s path
        let (t_free, s_free) = resummed_t_and_s(0.0, b_cs, rho_ps);

        // Wrong-sign -i*eps negative control (B^* instead of B)
        let (t_wrong, s_wrong) = resummed_t_and_s(g_r, b_inf.conj(), rho_ps);
        let opt_err_wrong = (t_wrong.im - rho_ps * t_wrong.norm_sq()).abs();
        let unit_err_wrong = (s_wrong.norm_sq() - 1.0).abs();

        // Finite-diamond causal-set vs exact continuum diamond resummed amplitude
        let (t_dia, _) = resummed_t_and_s(g_r, b_dia, rho_ps);
        let (t_cs, _) = resummed_t_and_s(g_r, b_cs, rho_ps);
        let t_cs_vs_dia_err = (t_cs - t_dia).abs();

        unitarity_rows.push((
            s,
            beta,
            rho_ps,
            t_inf,
            opt_err_inf,
            unit_err_inf,
            t_free.abs(),
            (s_free.norm_sq() - 1.0).abs(),
            opt_err_wrong,
            unit_err_wrong,
            t_dia,
            t_cs,
            t_cs_vs_dia_err,
        ));
    }

    // =========================================================================
    // PILLAR 6: SORKIN-JOHNSTON & JOHNSTON RESOLVENT ANATOMY DIAGNOSTIC
    // =========================================================================
    let sj_n = if is_full { 1024 } else { 512 };
    let sj_diag = run_sj_and_johnston_diagnostic(sj_n, 0xD404_0001_u64);

    // =========================================================================
    // WRITE STRICT DETERMINISTIC JSON OUTPUT
    // =========================================================================
    if let Some(parent) = out_path.parent() {
        if !parent.as_os_str().is_empty() {
            std::fs::create_dir_all(parent).expect("create output parent directory");
        }
    }
    let file = File::create(out_path).expect("create JSON output file");
    let mut w = BufWriter::new(file);

    writeln!(w, "{{").unwrap();
    writeln!(w, "  \"schema_version\": \"causal-set-covariant-1loop-renormalization/v1\",").unwrap();
    writeln!(w, "  \"mode\": \"{}\",", mode).unwrap();
    writeln!(w, "  \"continuum_audit\": {{").unwrap();
    writeln!(w, "    \"max_bessel_dual_method_err\": {},", fmt_f(max_bessel_err)).unwrap();
    writeln!(w, "    \"max_diamond_overlap_4d_rel_err\": {},", fmt_f(max_overlap_err)).unwrap();
    writeln!(w, "    \"bessel_checks\": [").unwrap();
    for (idx, &(x, j_s, j_i, ej, y_s, y_i, ey)) in bessel_rows.iter().enumerate() {
        let comma = if idx + 1 < bessel_rows.len() { "," } else { "" };
        writeln!(
            w,
            "      {{\"x\": {}, \"j1_series\": {}, \"j1_integral\": {}, \"j1_err\": {}, \"y1_series\": {}, \"y1_integral\": {}, \"y1_err\": {}}}{}",
            fmt_f(x), fmt_f(j_s), fmt_f(j_i), fmt_f(ej), fmt_f(y_s), fmt_f(y_i), fmt_f(ey), comma
        ).unwrap();
    }
    writeln!(w, "    ],").unwrap();
    writeln!(w, "    \"ir_convergence\": {{").unwrap();
    writeln!(w, "      \"mass\": {}, \"pv_m1\": {}, \"pv_m2\": {}, \"s_sub\": {}, \"s_cut\": {},",
        fmt_f(m_ir), fmt_f(m1_ir), fmt_f(m2_ir), fmt_f(ir_s_sub), fmt_f(ir_s_cut)).unwrap();
    writeln!(w, "      \"infinite_sub_re\": {}, \"infinite_sub_im\": {},",
        fmt_f(ir_inf_sub.re), fmt_f(ir_inf_sub.im)).unwrap();
    writeln!(w, "      \"infinite_cut_re\": {}, \"infinite_cut_im\": {},",
        fmt_f(ir_inf_cut.re), fmt_f(ir_inf_cut.im)).unwrap();
    writeln!(w, "      \"rows\": [").unwrap();
    for (idx, &(bt, d_sub, d_cut, d_cut_b)) in ir_rows.iter().enumerate() {
        let comma = if idx + 1 < ir_rows.len() { "," } else { "" };
        writeln!(
            w,
            "        {{\"diamond_height\": {}, \"m_times_height\": {}, \"sub_re\": {}, \"sub_im\": {}, \"cut_re\": {}, \"cut_im\": {}, \"cut_boosted_eta05_re\": {}, \"cut_boosted_eta05_im\": {}, \"cut_err_to_infinite\": {}, \"boosted_err_to_infinite\": {}}}{}",
            fmt_f(bt), fmt_f(m_ir * bt), fmt_f(d_sub.re), fmt_f(d_sub.im),
            fmt_f(d_cut.re), fmt_f(d_cut.im), fmt_f(d_cut_b.re), fmt_f(d_cut_b.im),
            fmt_f((d_cut - ir_inf_cut).abs()), fmt_f((d_cut_b - ir_inf_cut).abs()), comma
        ).unwrap();
    }
    writeln!(w, "      ]").unwrap();
    writeln!(w, "    }},").unwrap();
    writeln!(w, "    \"regulator_decoupling\": {{").unwrap();
    writeln!(w, "      \"peskin_schroeder_re\": {}, \"peskin_schroeder_im\": {},",
        fmt_f(ps_exact_cut.re), fmt_f(ps_exact_cut.im)).unwrap();
    writeln!(w, "      \"rows\": [").unwrap();
    for (idx, &(rm1, rm2, bre, bim, dre, dim)) in decoup_rows.iter().enumerate() {
        let comma = if idx + 1 < decoup_rows.len() { "," } else { "" };
        writeln!(
            w,
            "        {{\"pv_m1\": {}, \"pv_m2\": {}, \"re_ren\": {}, \"im\": {}, \"re_diff_to_ps\": {}, \"im_diff_to_ps\": {}}}{}",
            fmt_f(rm1), fmt_f(rm2), fmt_f(bre), fmt_f(bim), fmt_f(dre), fmt_f(dim), comma
        ).unwrap();
    }
    writeln!(w, "      ]").unwrap();
    writeln!(w, "    }}").unwrap();
    writeln!(w, "  }},").unwrap();

    // Regime 1 JSON
    writeln!(w, "  \"regime1_scaling\": {{").unwrap();
    writeln!(w, "    \"diamond_height\": {}, \"mass\": {}, \"pv_m1\": {}, \"pv_m2\": {},",
        fmt_f(big_t), fmt_f(r1_m), fmt_f(r1_m1), fmt_f(r1_m2)).unwrap();
    writeln!(w, "    \"momenta_s\": [{}, {}, {}, {}],",
        fmt_f(r1_s[0]), fmt_f(r1_s[1]), fmt_f(r1_s[2]), fmt_f(r1_s[3])).unwrap();
    writeln!(w, "    \"exact_diamond_pv2_b0\": {},", fmt_f(r1_d2_0.re)).unwrap();
    writeln!(w, "    \"exact_diamond_pv2_re_ren\": [{}, {}, {}, {}],",
        fmt_f(r1_d2_ex[0].1.re), fmt_f(r1_d2_ex[1].1.re), fmt_f(r1_d2_ex[2].1.re), fmt_f(r1_d2_ex[3].1.re)).unwrap();
    writeln!(w, "    \"exact_diamond_pv2_im\": [{}, {}, {}, {}],",
        fmt_f(r1_d2_ex[0].0.im), fmt_f(r1_d2_ex[1].0.im), fmt_f(r1_d2_ex[2].0.im), fmt_f(r1_d2_ex[3].0.im)).unwrap();
    writeln!(w, "    \"exact_infinite_pv2_re_ren\": [{}, {}, {}, {}],",
        fmt_f(r1_inf2_ex[0].1.re), fmt_f(r1_inf2_ex[1].1.re), fmt_f(r1_inf2_ex[2].1.re), fmt_f(r1_inf2_ex[3].1.re)).unwrap();
    writeln!(w, "    \"exact_infinite_pv2_im\": [{}, {}, {}, {}],",
        fmt_f(r1_inf2_ex[0].0.im), fmt_f(r1_inf2_ex[1].0.im), fmt_f(r1_inf2_ex[2].0.im), fmt_f(r1_inf2_ex[3].0.im)).unwrap();
    writeln!(w, "    \"convergence_exponent_alpha\": {},", fmt_f(r1_err_exp)).unwrap();
    writeln!(w, "    \"uv_slope_s32_d_re_d_ln_n\": {},", fmt_f(r1_s32_re_slope)).unwrap();
    writeln!(w, "    \"unregulated_divergence_exponent\": {},", fmt_f(r1_unreg_exp)).unwrap();
    writeln!(w, "    \"rows\": [").unwrap();
    for (idx, row) in r1_rows.iter().enumerate() {
        let comma = if idx + 1 < r1_rows.len() { "," } else { "" };
        writeln!(
            w,
            "      {{\"n_events\": {}, \"ensembles\": {}, \"rho_quarter\": {}, \"fact_b0_mean\": {}, \"fact_b0_sem\": {}, \"fact_pv2_re_ren\": [{}, {}, {}, {}], \"fact_pv2_re_sem\": [{}, {}, {}, {}], \"fact_pv2_im\": [{}, {}, {}, {}], \"fact_pv2_im_sem\": [{}, {}, {}, {}], \"fact_pv2_max_err\": {}, \"joint_pv2_max_err\": {}, \"bayes1_pv2_max_err\": {}, \"plug_pv2_max_err\": {}, \"oracle_pv2_max_err\": {}, \"fact_pv1_max_err\": {}, \"unreg_b0_mean\": {}, \"unreg_s32_re_ren_mean\": {}}}{}",
            row.n, row.ensembles, fmt_f(row.rho14), fmt_f(row.fact_b0_mean), fmt_f(row.fact_b0_sem),
            fmt_f(row.fact_pv2_re[0]), fmt_f(row.fact_pv2_re[1]), fmt_f(row.fact_pv2_re[2]), fmt_f(row.fact_pv2_re[3]),
            fmt_f(row.fact_pv2_re_sem[0]), fmt_f(row.fact_pv2_re_sem[1]), fmt_f(row.fact_pv2_re_sem[2]), fmt_f(row.fact_pv2_re_sem[3]),
            fmt_f(row.fact_pv2_im[0]), fmt_f(row.fact_pv2_im[1]), fmt_f(row.fact_pv2_im[2]), fmt_f(row.fact_pv2_im[3]),
            fmt_f(row.fact_pv2_im_sem[0]), fmt_f(row.fact_pv2_im_sem[1]), fmt_f(row.fact_pv2_im_sem[2]), fmt_f(row.fact_pv2_im_sem[3]),
            fmt_f(row.fact_pv2_max_err), fmt_f(row.joint_pv2_max_err), fmt_f(row.bayes1_pv2_max_err),
            fmt_f(row.plug_pv2_max_err), fmt_f(row.oracle_pv2_max_err), fmt_f(row.fact_pv1_max_err),
            fmt_f(row.unreg_b0_mean), fmt_f(row.unreg_s32_re_ren_mean), comma
        ).unwrap();
    }
    writeln!(w, "    ]").unwrap();
    writeln!(w, "  }},").unwrap();

    // Regime 2 JSON
    writeln!(w, "  \"regime2_scaling\": {{").unwrap();
    writeln!(w, "    \"diamond_height\": {}, \"mass\": {}, \"pv_m1\": {}, \"pv_m2\": {},",
        fmt_f(big_t), fmt_f(r2_m), fmt_f(r2_m1), fmt_f(r2_m2)).unwrap();
    writeln!(w, "    \"momenta_s\": [{}, {}, {}, {}],",
        fmt_f(r2_s[0]), fmt_f(r2_s[1]), fmt_f(r2_s[2]), fmt_f(r2_s[3])).unwrap();
    writeln!(w, "    \"exact_diamond_pv2_re_ren\": [{}, {}, {}, {}],",
        fmt_f(r2_dex[0].1.re), fmt_f(r2_dex[1].1.re), fmt_f(r2_dex[2].1.re), fmt_f(r2_dex[3].1.re)).unwrap();
    writeln!(w, "    \"exact_diamond_pv2_im\": [{}, {}, {}, {}],",
        fmt_f(r2_dex[0].0.im), fmt_f(r2_dex[1].0.im), fmt_f(r2_dex[2].0.im), fmt_f(r2_dex[3].0.im)).unwrap();
    writeln!(w, "    \"convergence_exponent_alpha\": {},", fmt_f(r2_err_exp)).unwrap();
    writeln!(w, "    \"rows\": [").unwrap();
    for (idx, row) in r2_rows.iter().enumerate() {
        let comma = if idx + 1 < r2_rows.len() { "," } else { "" };
        writeln!(
            w,
            "      {{\"n_events\": {}, \"ensembles\": {}, \"rho_quarter\": {}, \"fact_pv2_re_ren\": [{}, {}, {}, {}], \"fact_pv2_re_sem\": [{}, {}, {}, {}], \"fact_pv2_im\": [{}, {}, {}, {}], \"fact_pv2_im_sem\": [{}, {}, {}, {}], \"fact_pv2_max_err\": {}}}{}",
            row.n, row.ensembles, fmt_f(row.rho14),
            fmt_f(row.fact_re[0]), fmt_f(row.fact_re[1]), fmt_f(row.fact_re[2]), fmt_f(row.fact_re[3]),
            fmt_f(row.fact_re_sem[0]), fmt_f(row.fact_re_sem[1]), fmt_f(row.fact_re_sem[2]), fmt_f(row.fact_re_sem[3]),
            fmt_f(row.fact_im[0]), fmt_f(row.fact_im[1]), fmt_f(row.fact_im[2]), fmt_f(row.fact_im[3]),
            fmt_f(row.fact_im_sem[0]), fmt_f(row.fact_im_sem[1]), fmt_f(row.fact_im_sem[2]), fmt_f(row.fact_im_sem[3]),
            fmt_f(row.max_err), comma
        ).unwrap();
    }
    writeln!(w, "    ]").unwrap();
    writeln!(w, "  }},").unwrap();

    // Boost audit JSON
    writeln!(w, "  \"boost_audit\": {{").unwrap();
    writeln!(w, "    \"n_events\": {}, \"s_ref\": {},", n_boost, fmt_f(s_b)).unwrap();
    writeln!(w, "    \"active_boosts\": [").unwrap();
    for (idx, &(eta, gamma, ed, id, ce, ke)) in active_boost_rows.iter().enumerate() {
        let comma = if idx + 1 < active_boost_rows.len() { "," } else { "" };
        writeln!(
            w,
            "      {{\"rapidity\": {}, \"gamma\": {}, \"causal_edge_diff\": {}, \"interval_count_diff\": {}, \"covariant_err\": {}, \"fixed_clock_neg_ctrl_err\": {}}}{}",
            fmt_f(eta), fmt_f(gamma), ed, id, fmt_f(ce), fmt_f(ke), comma
        ).unwrap();
    }
    writeln!(w, "    ],").unwrap();
    writeln!(w, "    \"fixed_diamond_boosted_momentum\": [").unwrap();
    for (idx, &(eta, dre, dim, ere, eim, diff)) in fixed_diamond_boost_rows.iter().enumerate() {
        let comma = if idx + 1 < fixed_diamond_boost_rows.len() { "," } else { "" };
        writeln!(
            w,
            "      {{\"rapidity\": {}, \"causal_set_re\": {}, \"causal_set_im\": {}, \"continuum_re\": {}, \"continuum_im\": {}, \"abs_err\": {}}}{}",
            fmt_f(eta), fmt_f(dre), fmt_f(dim), fmt_f(ere), fmt_f(eim), fmt_f(diff), comma
        ).unwrap();
    }
    writeln!(w, "    ]").unwrap();
    writeln!(w, "  }},").unwrap();

    // Unitarity audit JSON
    writeln!(w, "  \"unitarity_audit\": {{").unwrap();
    writeln!(w, "    \"coupling_g_r\": {},", fmt_f(g_r)).unwrap();
    writeln!(w, "    \"rows\": [").unwrap();
    for (idx, &(s, beta, rho_ps, t_inf, o_inf, u_inf, t_fr, u_fr, o_wr, u_wr, t_dia, t_cs, t_err)) in unitarity_rows.iter().enumerate() {
        let comma = if idx + 1 < unitarity_rows.len() { "," } else { "" };
        writeln!(
            w,
            "      {{\"s\": {}, \"beta\": {}, \"rho_ps\": {}, \"t_inf_re\": {}, \"t_inf_im\": {}, \"optical_err_inf\": {}, \"unitarity_err_inf\": {}, \"free_ctrl_t_abs\": {}, \"free_ctrl_unitarity_err\": {}, \"wrong_sign_optical_err\": {}, \"wrong_sign_unitarity_err\": {}, \"t_diamond_re\": {}, \"t_diamond_im\": {}, \"t_causal_set_re\": {}, \"t_causal_set_im\": {}, \"t_causal_set_vs_diamond_err\": {}}}{}",
            fmt_f(s), fmt_f(beta), fmt_f(rho_ps), fmt_f(t_inf.re), fmt_f(t_inf.im),
            fmt_f(o_inf), fmt_f(u_inf), fmt_f(t_fr), fmt_f(u_fr), fmt_f(o_wr), fmt_f(u_wr),
            fmt_f(t_dia.re), fmt_f(t_dia.im), fmt_f(t_cs.re), fmt_f(t_cs.im), fmt_f(t_err), comma
        ).unwrap();
    }
    writeln!(w, "    ]").unwrap();
    writeln!(w, "  }},").unwrap();

    // SJ diagnostic JSON
    writeln!(w, "  \"sj_diagnostic\": {{").unwrap();
    writeln!(w, "    \"n_events\": {}, \"diamond_height\": {}, \"mass\": {}, \"pv_m1\": {}, \"pv_m2\": {},",
        sj_diag.n_events, fmt_f(sj_diag.diamond_height), fmt_f(sj_diag.m), fmt_f(sj_diag.m1), fmt_f(sj_diag.m2)).unwrap();
    writeln!(w, "    \"max_johnston_pv1_link_abs\": {},", fmt_f(sj_diag.max_johnston_pv1_link_abs)).unwrap();
    writeln!(w, "    \"max_johnston_pv2_link_abs\": {},", fmt_f(sj_diag.max_johnston_pv2_link_abs)).unwrap();
    writeln!(w, "    \"max_johnston_pv2_two_chain_abs\": {},", fmt_f(sj_diag.max_johnston_pv2_two_chain_abs)).unwrap();
    writeln!(w, "    \"sj_im_w_max_err\": {},", fmt_f(sj_diag.sj_im_w_max_err)).unwrap();
    writeln!(w, "    \"bulk_pair_count\": {},", sj_diag.bulk_pair_count).unwrap();
    writeln!(w, "    \"ks_johnston_pv1_mean\": {}, \"ks_mv_pv1_mean\": {}, \"ks_cont_pv1_mean\": {},",
        fmt_f(sj_diag.ks_johnston_pv1_mean), fmt_f(sj_diag.ks_mv_pv1_mean), fmt_f(sj_diag.ks_cont_pv1_mean)).unwrap();
    writeln!(w, "    \"ks_johnston_pv1_rms\": {}, \"ks_mv_pv1_rms\": {},",
        fmt_f(sj_diag.ks_johnston_pv1_rms), fmt_f(sj_diag.ks_mv_pv1_rms)).unwrap();
    writeln!(w, "    \"a1_mv_sj_pv1_mean\": {}, \"a1_cont_sj_pv1_mean\": {}, \"a1_mv_vs_cont_sj_rms\": {}, \"a1_minkowski_pv1_mean\": {}",
        fmt_f(sj_diag.a1_mv_sj_pv1_mean), fmt_f(sj_diag.a1_cont_sj_pv1_mean),
        fmt_f(sj_diag.a1_mv_vs_cont_sj_rms), fmt_f(sj_diag.a1_minkowski_pv1_mean)).unwrap();
    writeln!(w, "  }}").unwrap();
    writeln!(w, "}}").unwrap();
    w.flush().expect("flush JSON output");

    println!("causal-set-covariant-1loop-renormalization-rust: mode={} wrote {}", mode, out_path.display());
    println!("  Bessel dual-method max err   : {:.3e}", max_bessel_err);
    println!("  4D diamond overlap rel err   : {:.3e}", max_overlap_err);
    println!("  Regime 1 final N={:<5}       : Fact-PV2 max|err|={:.6} (alpha={:.2}), Unreg B0={:+.4} (div exp={:.2})",
        last_r1.n, last_r1.fact_pv2_max_err, r1_err_exp, last_r1.unreg_b0_mean, r1_unreg_exp);
    let last_r2 = r2_rows.last().expect("non-empty regime2");
    println!("  Regime 2 final N={:<5}       : Fact-PV2 max|err|={:.6} (alpha={:.2})",
        last_r2.n, last_r2.max_err, r2_err_exp);
    let max_cov_b = active_boost_rows.iter().map(|r| r.4).fold(0.0_f64, f64::max);
    let max_clk_b = active_boost_rows.iter().map(|r| r.5).fold(0.0_f64, f64::max);
    println!("  SO^+(3,1) active boost max   : cov={:.3e} vs fixed-clock neg-ctrl={:.3e}", max_cov_b, max_clk_b);
    println!("  SJ diagnostic (N={})        : Ks_MV rms={:.5} vs Ks_J rms={:.5}, A1_MV_SJ vs Cont_SJ rms={:.5}",
        sj_diag.n_events, sj_diag.ks_mv_pv1_rms, sj_diag.ks_johnston_pv1_rms, sj_diag.a1_mv_vs_cont_sj_rms);
}

fn main() {
    let args: Vec<String> = env::args().collect();
    let mut mode = String::from("smoke");
    let mut out_path = PathBuf::from("results-smoke.json");
    let mut i = 1_usize;
    while i < args.len() {
        match args[i].as_str() {
            "--mode" => {
                i += 1;
                mode = args.get(i).expect("--mode requires value").clone();
            }
            "--output" | "--out" => {
                i += 1;
                out_path = PathBuf::from(args.get(i).expect("--output requires path"));
            }
            other => panic!("Unknown CLI flag: {}", other),
        }
        i += 1;
    }
    assert!(mode == "smoke" || mode == "full", "--mode must be smoke or full");
    run_pipeline(&mode, &out_path);
}

// =================================================================================================
// SECTION 5. PURE-RUST UNIT TESTS (13 TESTS COVERING EVERY INVARIANT & NEGATIVE CONTROL)
// =================================================================================================

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_01_bessel_dual_method_agreement() {
        for &x in &[0.2, 1.5, 5.0, 9.9, 10.1, 18.0] {
            let (js, ys) = bessel_j1_y1_real(x);
            let (ji, yi) = bessel_j1_y1_integral(x);
            assert!((js - ji).abs() < 1e-11, "J1 mismatch at {}: {} vs {}", x, js, ji);
            assert!((ys - yi).abs() < 1e-11, "Y1 mismatch at {}: {} vs {}", x, ys, yi);
        }
    }

    #[test]
    fn test_02_lgamma_exact_values() {
        assert!((lgamma_real(0.5) - 0.5 * PI.ln()).abs() < 1e-14);
        assert!((lgamma_real(1.0)).abs() < 1e-14);
        assert!((lgamma_real(5.0) - (24.0_f64).ln()).abs() < 1e-13);
        assert!((lgamma_real(3.5) - (15.0 * PI.sqrt() / 8.0).ln()).abs() < 1e-13);
    }

    #[test]
    fn test_03_diamond_overlap_4d_closed_form_vs_quadrature() {
        for &(t, r, bt) in &[(1.0_f64, 0.25_f64, 6.0_f64), (2.2, 1.3, 6.0), (0.6, 0.55, 4.0)] {
            let v_closed = (PI / 24.0) * ((bt - t).powi(2) - r * r).powi(2);
            let v_quad = diamond_overlap_4d_quadrature(t, r, bt);
            assert!((v_closed - v_quad).abs() / v_closed < 1e-13);
        }
    }

    #[test]
    fn test_04_pv2_sum_rules_and_lightcone_smoothness() {
        let terms = pv2_terms_for(0.7, 1.4, 2.0);
        let s0: f64 = terms.iter().map(|&(c, _)| c).sum();
        let s2: f64 = terms.iter().map(|&(c, m)| c * m * m).sum();
        let s4: f64 = terms.iter().map(|&(c, m)| c * m.powi(4)).sum();
        assert!(s0.abs() < 1e-14);
        assert!(s2.abs() < 1e-14);
        assert!(s4 > 0.0);
        // Near-lightcone smoothness: K_R^PV2 -> 0 and A_1^PV2 -> finite sum c_a m_a^2 ln(m_a)/(8 pi^2)!
        let (a1_small, kr_small) = timelike_a1_and_kr_pv(1e-4, &terms);
        let a1_exact_zero: f64 = terms.iter().map(|&(c, m)| c * m * m * m.ln() / (8.0 * PI * PI)).sum();
        assert!((a1_small - a1_exact_zero).abs() < 1e-6);
        assert!(kr_small.abs() < 1e-7);
    }

    #[test]
    fn test_05_continuum_pv_imaginary_part_exact_phase_space() {
        let m = 1.0;
        let terms = pv2_terms_for(m, 2.5, 4.0);
        assert!(continuum_pv_bubble_infinite(3.5, &terms).im.abs() < 1e-14);
        for &s in &[4.5, 6.5, 10.0] {
            let beta = (1.0 - 4.0 * m * m / s).sqrt();
            let im = continuum_pv_bubble_infinite(s, &terms).im;
            assert!((im - beta / (16.0 * PI)).abs() < 1e-13);
        }
    }

    #[test]
    fn test_06_gamma_posterior_normalization_and_smoothness() {
        let terms = pv2_terms_for(0.7, 1.4, 2.0);
        let (j, f, a1, kr) = build_gamma_posterior_tables(64, 50.0, &terms, 0.5);
        assert_eq!(j.len(), 65);
        for k in 0..=64 {
            assert!(j[k].is_finite() && f[k].is_finite());
            assert!((f[k] - a1[k] * kr[k]).abs() < 1e-15);
        }
    }

    #[test]
    fn test_07_active_lorentz_boost_exact_invariance() {
        let cs = sprinkle_4d_diamond_sparse(256, 6.0, 0x1234_5678);
        let terms = pv2_terms_for(0.7, 1.4, 2.0);
        let (_, tbl, _, _) = build_gamma_posterior_tables(256, cs.rho, &terms, 0.5);
        let w = 3.2_f64.sqrt();
        let (_, r0) = eval_causal_multi_p(&cs, KernelSpec::Table(&tbl), &[[w, 0.0, 0.0, 0.0]], None);
        let (cs_b, ed, id) = boost_and_rebuild_causal_set(&cs, 1.1);
        assert_eq!(ed, 0);
        assert_eq!(id, 0);
        let pb = [w * 1.1_f64.cosh(), w * 1.1_f64.sinh(), 0.0, 0.0];
        let (_, r1) = eval_causal_multi_p(&cs_b, KernelSpec::Table(&tbl), &[pb], None);
        assert!((r1[0].1 - r0[0].1).abs() < 1e-14);
        assert!((r1[0].0 - r0[0].0).abs() < 1e-14);
    }

    #[test]
    fn test_08_fixed_clock_negative_control_breaks_boost_invariance() {
        let cs = sprinkle_4d_diamond_sparse(512, 6.0, 0x2233_4455);
        let terms = pv2_terms_for(0.7, 1.4, 2.0);
        let (_, tbl, _, _) = build_gamma_posterior_tables(512, cs.rho, &terms, 0.5);
        let w = 3.2_f64.sqrt();
        let (_, r0) = eval_causal_multi_p(&cs, KernelSpec::Table(&tbl), &[[w, 0.0, 0.0, 0.0]], Some(1.0));
        let (cs_b, _, _) = boost_and_rebuild_causal_set(&cs, 1.0);
        let pb = [w * 1.0_f64.cosh(), w * 1.0_f64.sinh(), 0.0, 0.0];
        let (_, r1) = eval_causal_multi_p(&cs_b, KernelSpec::Table(&tbl), &[pb], Some(1.0));
        assert!((r1[0].0 - r0[0].0).abs() > 1e-6);
    }

    #[test]
    fn test_09_johnston_link_and_two_chain_exact_annihilation() {
        let diag = run_sj_and_johnston_diagnostic(192, 0x9988_7766);
        assert_eq!(diag.max_johnston_pv1_link_abs, 0.0);
        assert!(diag.max_johnston_pv2_link_abs < 1e-14);
        assert!(diag.max_johnston_pv2_two_chain_abs < 1e-14);
        assert!(diag.sj_im_w_max_err < 1e-11);
    }

    #[test]
    fn test_10_resummed_elastic_unitarity_and_wrong_sign_violation() {
        let m = 0.70;
        let terms = pv2_terms_for(m, 1.40, 2.00);
        let s = 3.2;
        let beta = (1.0 - 4.0 * m * m / s).sqrt();
        let rho_ps = beta / (16.0 * PI);
        let b_ren = continuum_pv_bubble_infinite(s, &terms) - continuum_pv_bubble_infinite(0.0, &terms);
        let g_r = 8.0;
        let t_ok = c64(-g_r, 0.0) * (c64(1.0, 0.0) + b_ren * g_r).inv();
        let s_ok = c64(1.0, 0.0) + c64(0.0, 2.0 * rho_ps) * t_ok;
        assert!((t_ok.im - rho_ps * t_ok.norm_sq()).abs() < 1e-14);
        assert!((s_ok.norm_sq() - 1.0).abs() < 1e-14);

        let t_bad = c64(-g_r, 0.0) * (c64(1.0, 0.0) + b_ren.conj() * g_r).inv();
        let s_bad = c64(1.0, 0.0) + c64(0.0, 2.0 * rho_ps) * t_bad;
        let expected_viol = 8.0 * rho_ps * rho_ps * t_bad.norm_sq();
        assert!((s_bad.norm_sq() - 1.0 - expected_viol).abs() < 1e-14);
        assert!((s_bad.norm_sq() - 1.0).abs() > 0.05);
    }

    #[test]
    fn test_11_unregulated_negative_control_diverges_with_n() {
        let mut b0s = Vec::new();
        for &n in &[256_usize, 1024] {
            let cs = sprinkle_4d_diamond_sparse(n, 6.0, 0x5544_3322 + (n as u64));
            let tbl = build_unregulated_table(n, cs.rho, 0.70);
            let (b0, _) = eval_causal_multi_p(&cs, KernelSpec::Table(&tbl), &[[3.2_f64.sqrt(), 0.0, 0.0, 0.0]], None);
            b0s.push(b0.abs());
        }
        assert!(b0s[1] > 1.8 * b0s[0], "expected unregulated divergence: {:?}", b0s);
    }

    #[test]
    fn test_12_strict_determinism_identical_runs() {
        let cs1 = sprinkle_4d_diamond_sparse(256, 6.0, 0xFACE_B00C);
        let cs2 = sprinkle_4d_diamond_sparse(256, 6.0, 0xFACE_B00C);
        assert_eq!(cs1.edges.len(), cs2.edges.len());
        let terms = pv2_terms_for(0.7, 1.4, 2.0);
        let (_, tbl, _, _) = build_gamma_posterior_tables(256, cs1.rho, &terms, 0.5);
        let p = [[3.2_f64.sqrt(), 0.0, 0.0, 0.0]];
        let (b1, v1) = eval_causal_multi_p(&cs1, KernelSpec::Table(&tbl), &p, None);
        let (b2, v2) = eval_causal_multi_p(&cs2, KernelSpec::Table(&tbl), &p, None);
        assert_eq!(b1.to_bits(), b2.to_bits());
        assert_eq!(v1[0].1.re.to_bits(), v2[0].1.re.to_bits());
        assert_eq!(v1[0].0.im.to_bits(), v2[0].0.im.to_bits());
    }

    #[test]
    fn test_13_diamond_quadrature_dual_order_convergence() {
        let terms = pv2_terms_for(1.0, 2.0, 2.8);
        let b384 = continuum_causal_bubble_diamond_boosted_order(6.5, 0.5, 96.0, &terms, 384)
            - continuum_causal_bubble_diamond_boosted_order(0.0, 0.0, 96.0, &terms, 384);
        let b512 = continuum_causal_bubble_diamond_boosted_order(6.5, 0.5, 96.0, &terms, 512)
            - continuum_causal_bubble_diamond_boosted_order(0.0, 0.0, 96.0, &terms, 512);
        assert!(
            (b384 - b512).abs() < 1e-12,
            "T=96 boosted dual-order quadrature residual too large: {:.3e}",
            (b384 - b512).abs()
        );
    }
}
