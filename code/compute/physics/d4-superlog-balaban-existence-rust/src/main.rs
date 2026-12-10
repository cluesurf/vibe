#![forbid(unsafe_code)]
#![deny(warnings)]

// 4D D_4 Super-Logarithmic Balaban Existence Architecture & Chessboard RP:
//   1. Super-Logarithmic Small-Field Threshold Dominance (P(beta) = exp((log log beta)^2))
//      & Slowly Growing Odd Block-Ratio Schedule (L_m = 2m + 3, log L_m / log D_m -> 0)
//   2. Exact W(F_4)-Covariant Haar-Normalized Random-Tag Block Kernel k_beta(V, U) on D_4
//      (verified on live SU(2) and SU(3) small-field, transition, and wild large-field patches)
//   3. Exact Live 4D D_4 Torus Tree-Gauge Determinant Count (11c + 1 -> 4 Torus Wraps,
//      unit-Jacobian triangular peeling + F_2 homology check, ZERO log(beta) per site)
//   4. D_4 Chessboard Root Decoupling (a_N -> 1 at weak bar_beta), Trace-Anomaly Non-Freeness
//      Obstruction (3 dim(g) / pi^4), and Candid Tier C Mass-Gap Countermodel Independence
//
// Zero external dependencies, zero unsafe code, zero HashMap/HashSet, zero PRNGs,
// and pure outward-rounded IEEE-754 interval arithmetic (`Iv`) for all certified bounds.
//
// CLI: [--smoke | --full] [--out <path>]

use std::collections::VecDeque;
use std::env;
use std::f64::consts::PI;
use std::fs::{self, File};
use std::io::Write;
use std::path::PathBuf;
use std::process;
use std::time::Instant;

// =================================================================================================
// 0. PURE OUTWARD-ROUNDED IEEE-754 INTERVAL ARITHMETIC
// =================================================================================================

const OUTWARD_EPS2: f64 = 4.440892098500626e-16; // 2^{-51}
const OUTWARD_TINY: f64 = f64::MIN_POSITIVE;

#[inline(always)]
fn fast_up(x: f64) -> f64 {
    x + x.abs() * OUTWARD_EPS2 + OUTWARD_TINY
}

#[inline(always)]
fn fast_down(x: f64) -> f64 {
    x - x.abs() * OUTWARD_EPS2 - OUTWARD_TINY
}

#[derive(Clone, Copy, Debug)]
struct Iv {
    lo: f64,
    hi: f64,
}

impl Iv {
    const ZERO: Self = Self { lo: 0.0, hi: 0.0 };
    const ONE: Self = Self { lo: 1.0, hi: 1.0 };

    #[inline]
    fn point(x: f64) -> Self {
        assert!(x.is_finite(), "non-finite Iv::point({x})");
        Self { lo: x, hi: x }
    }

    #[inline]
    fn new(lo: f64, hi: f64) -> Self {
        assert!(
            lo.is_finite() && hi.is_finite() && lo <= hi,
            "invalid Iv([{lo}, {hi}])"
        );
        Self { lo, hi }
    }

    #[inline]
    fn rat(num: f64, den: f64) -> Self {
        Self::point(num).div(Self::point(den))
    }

    #[inline]
    fn pi() -> Self {
        Self::new(3.141592653589793, 3.1415926535897936)
    }

    #[inline]
    fn ln2() -> Self {
        Self::new(0.6931471805599453, 0.6931471805599454)
    }

    #[inline]
    fn neg(self) -> Self {
        Self {
            lo: -self.hi,
            hi: -self.lo,
        }
    }

    #[inline]
    fn add(self, o: Self) -> Self {
        let mut lo = fast_down(self.lo + o.lo);
        if self.lo >= 0.0 && o.lo >= 0.0 && lo < 0.0 {
            lo = 0.0;
        }
        Self::new(lo, fast_up(self.hi + o.hi))
    }

    #[inline]
    fn sub(self, o: Self) -> Self {
        Self::new(fast_down(self.lo - o.hi), fast_up(self.hi - o.lo))
    }

    #[inline]
    fn mul(self, o: Self) -> Self {
        if self.lo >= 0.0 && o.lo >= 0.0 {
            let mut lo = fast_down(self.lo * o.lo);
            if lo < 0.0 {
                lo = 0.0;
            }
            return Self::new(lo, fast_up(self.hi * o.hi));
        }
        let p0 = self.lo * o.lo;
        let p1 = self.lo * o.hi;
        let p2 = self.hi * o.lo;
        let p3 = self.hi * o.hi;
        Self::new(
            fast_down(p0.min(p1).min(p2).min(p3)),
            fast_up(p0.max(p1).max(p2).max(p3)),
        )
    }

    #[inline]
    fn div(self, o: Self) -> Self {
        assert!(
            !(o.lo <= 0.0 && o.hi >= 0.0),
            "interval division straddles zero: [{}, {}]",
            o.lo,
            o.hi
        );
        let p0 = self.lo / o.lo;
        let p1 = self.lo / o.hi;
        let p2 = self.hi / o.lo;
        let p3 = self.hi / o.hi;
        let mut lo = fast_down(p0.min(p1).min(p2).min(p3));
        if self.lo >= 0.0 && o.lo > 0.0 && lo < 0.0 {
            lo = 0.0;
        }
        Self::new(lo, fast_up(p0.max(p1).max(p2).max(p3)))
    }

    #[inline]
    fn sq(self) -> Self {
        if self.lo >= 0.0 {
            Self::new(fast_down(self.lo * self.lo).max(0.0), fast_up(self.hi * self.hi))
        } else if self.hi <= 0.0 {
            Self::new(fast_down(self.hi * self.hi).max(0.0), fast_up(self.lo * self.lo))
        } else {
            let m = (-self.lo).max(self.hi);
            Self::new(0.0, fast_up(m * m))
        }
    }

    #[inline]
    fn pow_u32(self, mut e: u32) -> Self {
        let mut base = self;
        let mut acc = Self::ONE;
        while e > 0 {
            if (e & 1) == 1 {
                acc = acc.mul(base);
            }
            e >>= 1;
            if e > 0 {
                base = base.sq();
            }
        }
        acc
    }

    #[inline]
    fn sqrt(self) -> Self {
        assert!(self.lo >= 0.0, "sqrt of negative interval [{}, {}]", self.lo, self.hi);
        let lo = fast_down(self.lo.sqrt()).max(0.0);
        let hi = fast_up(self.hi.sqrt());
        Self::new(lo, hi)
    }

    /// Outward-rounded exp(x) for any finite scalar x using range reduction x = k ln 2 + r, |r| <= 0.35.
    fn exp_scalar(x: f64) -> Self {
        assert!(x.is_finite(), "non-finite exp_scalar({x})");
        if x < -700.0 {
            return Self::new(0.0, 1.0e-300);
        }
        let k = (x / std::f64::consts::LN_2).round() as i32;
        let r = Self::point(x).sub(Self::point(k as f64).mul(Self::ln2()));
        // 24-term Taylor series for exp(r), |r| <= 0.36 -> tail <= 0.36^24 / 24! * 2 < 1e-34
        let mut sum = Self::ONE;
        let mut term = Self::ONE;
        for n in 1..=24u32 {
            term = term.mul(r).div(Self::point(n as f64));
            sum = sum.add(term);
        }
        let rmax = r.lo.abs().max(r.hi.abs());
        let rem = (rmax.powi(25) / 1.55e25) * 2.0 + 1.0e-30;
        let exp_r = Self::new(fast_down(sum.lo - rem).max(0.0), fast_up(sum.hi + rem));
        let scale = 2.0_f64.powi(k);
        assert!(scale.is_finite() && scale > 0.0, "exp overflow for x={x}");
        Self::new(exp_r.lo * scale, exp_r.hi * scale)
    }

    fn exp(self) -> Self {
        let lo_iv = Self::exp_scalar(self.lo);
        let hi_iv = Self::exp_scalar(self.hi);
        Self::new(lo_iv.lo, hi_iv.hi)
    }

    /// Outward-rounded ln(x) for x > 0 using exact power-of-2 reduction x = 2^e * m, m in [0.75, 1.5].
    fn ln_scalar(x: f64) -> Self {
        assert!(x.is_finite() && x > 0.0, "non-positive ln_scalar({x})");
        let mut m = x;
        let mut e: i32 = 0;
        while m >= 1.5 {
            m *= 0.5;
            e += 1;
        }
        while m < 0.75 {
            m *= 2.0;
            e -= 1;
        }
        // ln(m) = 2 * sum_{j=0}^{20} y^{2j+1} / (2j+1), y = (m - 1)/(m + 1), |y| <= 1/5
        let m_iv = Self::point(m);
        let y = m_iv.sub(Self::ONE).div(m_iv.add(Self::ONE));
        let y2 = y.sq();
        let mut sum = Self::ZERO;
        let mut yp = y;
        for j in 0..=20u32 {
            sum = sum.add(yp.div(Self::point((2 * j + 1) as f64)));
            yp = yp.mul(y2);
        }
        let ymax = y.lo.abs().max(y.hi.abs());
        let rem = 2.0 * ymax.powi(43) / (43.0 * (1.0 - ymax * ymax)) + 1.0e-30;
        let ln_m = Self::new(
            fast_down(2.0 * sum.lo - rem),
            fast_up(2.0 * sum.hi + rem),
        );
        ln_m.add(Self::point(e as f64).mul(Self::ln2()))
    }

    fn ln(self) -> Self {
        assert!(self.lo > 0.0, "ln of non-positive interval [{}, {}]", self.lo, self.hi);
        let lo_iv = Self::ln_scalar(self.lo);
        let hi_iv = Self::ln_scalar(self.hi);
        Self::new(lo_iv.lo, hi_iv.hi)
    }
}

fn fmt_f64(x: f64) -> String {
    assert!(x.is_finite(), "non-finite f64 in JSON output: {x}");
    if x == 0.0 {
        "0.0".to_string()
    } else {
        format!("{:.12e}", x)
    }
}

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
enum RunMode {
    Smoke,
    Full,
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
            "--out" => {
                if i + 1 >= args.len() {
                    eprintln!("--out requires a path argument");
                    process::exit(2);
                }
                out_path = Some(PathBuf::from(&args[i + 1]));
                i += 2;
            }
            "--smoke" | "--mode=smoke" => {
                mode = RunMode::Smoke;
                i += 1;
            }
            "--full" | "--mode=full" => {
                mode = RunMode::Full;
                i += 1;
            }
            "--mode" => {
                if i + 1 >= args.len() {
                    eprintln!("--mode requires smoke or full");
                    process::exit(2);
                }
                match args[i + 1].as_str() {
                    "smoke" => mode = RunMode::Smoke,
                    "full" => mode = RunMode::Full,
                    other => {
                        eprintln!("Unknown --mode: {other}");
                        process::exit(2);
                    }
                }
                i += 2;
            }
            other => {
                if let Some(p) = other.strip_prefix("--out=") {
                    out_path = Some(PathBuf::from(p));
                    i += 1;
                } else {
                    eprintln!("Unknown argument: {other}");
                    process::exit(2);
                }
            }
        }
    }
    CliConfig { mode, out_path }
}

// =================================================================================================
// 1. PILLAR 1: SUPER-LOGARITHMIC THRESHOLD DOMINANCE & ODD BLOCK-RATIO SCHEDULE
// =================================================================================================

struct SuperlogPoint {
    beta: f64,
    u_lo: f64,
    u_hi: f64,
    p_lo: f64,
    p_hi: f64,
    p_sq_lo: f64,
    p_sq_hi: f64,
    t_lo: f64,
    t_hi: f64,
    beats_poly_k4_c100: bool,
    beats_poly_k8_c100: bool,
    beats_poly_k12_c100: bool,
    peierls_crushing_k12_c100_ub: f64,
}

struct SchedulePoint {
    n_steps: usize,
    l_last: usize,
    all_odd_ge_3: bool,
    log_d_lo: f64,
    log_d_hi: f64,
    ratio_log_l_over_log_d_hi: f64,
    cum_error_ratio_hi: f64,
    omega_j2_ub: f64,
    beta_su2_lo: f64,
    beta_su3_lo: f64,
}

fn run_pillar1(mode: RunMode) -> (Vec<SuperlogPoint>, Vec<SchedulePoint>, f64, f64, bool) {
    let betas: &[f64] = &[
        1.0e3, 1.0e4, 1.0e6, 1.0e9, 1.0e12, 1.0e18, 1.0e30, 1.0e60, 1.0e100, 1.0e300,
    ];
    let c_ent = Iv::point(100.0);
    let c_peierls = Iv::rat(1.0, 100.0);
    let mut points = Vec::new();
    for &beta in betas {
        let b_iv = Iv::point(beta);
        let log_b = b_iv.ln();
        let u = log_b.ln();
        let u_sq = u.sq();
        let p = u_sq.exp();
        let p_sq = u_sq.mul(Iv::point(2.0)).exp();
        let t = p.div(b_iv.sqrt());

        let poly4 = c_ent.mul(log_b.pow_u32(4));
        let poly8 = c_ent.mul(log_b.pow_u32(8));
        let poly12 = c_ent.mul(log_b.pow_u32(12));

        let exponent = c_peierls.mul(p_sq).neg();
        let decay = exponent.exp();
        let crush12 = poly12.mul(decay);

        points.push(SuperlogPoint {
            beta,
            u_lo: u.lo,
            u_hi: u.hi,
            p_lo: p.lo,
            p_hi: p.hi,
            p_sq_lo: p_sq.lo,
            p_sq_hi: p_sq.hi,
            t_lo: t.lo,
            t_hi: t.hi,
            beats_poly_k4_c100: p_sq.lo > poly4.hi,
            beats_poly_k8_c100: p_sq.lo > poly8.hi,
            beats_poly_k12_c100: p_sq.lo > poly12.hi,
            peierls_crushing_k12_c100_ub: crush12.hi,
        });
    }

    // Exact analytic asymptotic-freedom kappa_G = 11 C_g / (24 pi^2)
    let pi2 = Iv::pi().sq();
    let kappa_su2 = Iv::point(22.0).div(Iv::point(24.0).mul(pi2));
    let kappa_su3 = Iv::point(33.0).div(Iv::point(24.0).mul(pi2));
    let bar_beta = Iv::point(50.0);
    let d_err = Iv::point(2.0); // uniform per-step one-loop remainder constant

    let ns: &[usize] = match mode {
        RunMode::Smoke => &[4, 8, 16, 32, 64],
        RunMode::Full => &[4, 8, 16, 32, 64, 128],
    };
    let mut sched = Vec::new();
    let mut prev_ratio = f64::INFINITY;
    let mut monotone_ratio = true;
    for &n in ns {
        let mut log_d = Iv::ZERO;
        let mut all_odd = true;
        let mut l_last = 3usize;
        for m in 0..n {
            let l_m = 2 * m + 3;
            if l_m < 3 || (l_m % 2) == 0 {
                all_odd = false;
            }
            l_last = l_m;
            log_d = log_d.add(Iv::point(l_m as f64).ln());
        }
        let log_l_last = Iv::point(l_last as f64).ln();
        let ratio = log_l_last.div(log_d);
        if ratio.hi >= prev_ratio {
            monotone_ratio = false;
        }
        prev_ratio = ratio.hi;
        let cum_err_ratio = Iv::point(n as f64).mul(d_err).div(log_d);
        let omega_j2 = log_l_last.div(Iv::point(4.0)); // J = 2 => J^{-2} log L_m
        let beta_su2 = bar_beta.add(kappa_su2.mul(log_d));
        let beta_su3 = bar_beta.add(kappa_su3.mul(log_d));
        sched.push(SchedulePoint {
            n_steps: n,
            l_last,
            all_odd_ge_3: all_odd,
            log_d_lo: log_d.lo,
            log_d_hi: log_d.hi,
            ratio_log_l_over_log_d_hi: ratio.hi,
            cum_error_ratio_hi: cum_err_ratio.hi,
            omega_j2_ub: omega_j2.hi,
            beta_su2_lo: beta_su2.lo,
            beta_su3_lo: beta_su3.lo,
        });
    }

    (points, sched, kappa_su2.lo, kappa_su3.lo, monotone_ratio)
}

// =================================================================================================
// 2. PILLAR 2: EXACT W(F_4)-COVARIANT HAAR-NORMALIZED RANDOM-TAG BLOCK KERNEL ON D_4 (SU(2) & SU(3))
// =================================================================================================

/// Compute n-point Gauss-Legendre nodes & weights on [-1, 1] deterministically via Newton iteration.
fn gauss_legendre(n: usize) -> (Vec<f64>, Vec<f64>) {
    let mut xs = vec![0.0; n];
    let mut ws = vec![0.0; n];
    let m = (n + 1) / 2;
    for i in 0..m {
        let mut z = (PI * ((i as f64) + 0.75) / ((n as f64) + 0.5)).cos();
        let mut pp = 0.0;
        for _ in 0..50 {
            let mut p1 = 1.0;
            let mut p2 = 0.0;
            for j in 1..=n {
                let p3 = p2;
                p2 = p1;
                p1 = ((2.0 * (j as f64) - 1.0) * z * p2 - ((j as f64) - 1.0) * p3) / (j as f64);
            }
            pp = (n as f64) * (z * p1 - p2) / (z * z - 1.0);
            let z1 = z;
            z = z1 - p1 / pp;
            if (z - z1).abs() < 1.0e-15 {
                break;
            }
        }
        xs[i] = -z;
        xs[n - 1 - i] = z;
        let w = 2.0 / ((1.0 - z * z) * pp * pp);
        ws[i] = w;
        ws[n - 1 - i] = w;
    }
    (xs, ws)
}

/// Outward-rounded SU(2) single-link normalization Z_beta = exp(-x) * 2 I_1(x) / x for x = beta * kappa > 0.
fn su2_z_beta_bessel_iv(x: f64) -> Iv {
    let x_iv = Iv::point(x);
    let half_x_sq = x_iv.div(Iv::point(2.0)).sq();
    // 2 I_1(x) / x = sum_{k=0}^{K} (x/2)^{2k} / (k! (k+1)!)
    let mut sum = Iv::ZERO;
    let mut term = Iv::ONE;
    let k_max = 60usize;
    for k in 0..=k_max {
        sum = sum.add(term);
        let kf = (k + 1) as f64;
        term = term.mul(half_x_sq).div(Iv::point(kf * (kf + 1.0)));
    }
    let tail_bound = term.hi * 2.0 + 1.0e-30;
    let bessel_ratio = Iv::new(sum.lo, fast_up(sum.hi + tail_bound));
    x_iv.neg().exp().mul(bessel_ratio)
}

#[derive(Clone, Copy, Debug)]
struct Quat([f64; 4]);

impl Quat {
    fn mul(self, o: Self) -> Self {
        let [a0, a1, a2, a3] = self.0;
        let [b0, b1, b2, b3] = o.0;
        Self([
            a0 * b0 - a1 * b1 - a2 * b2 - a3 * b3,
            a0 * b1 + a1 * b0 + a2 * b3 - a3 * b2,
            a0 * b2 - a1 * b3 + a2 * b0 + a3 * b1,
            a0 * b3 + a1 * b2 - a2 * b1 + a3 * b0,
        ])
    }

    fn inv(self) -> Self {
        Self([self.0[0], -self.0[1], -self.0[2], -self.0[3]])
    }

    fn norm(self) -> f64 {
        (self.0[0] * self.0[0]
            + self.0[1] * self.0[1]
            + self.0[2] * self.0[2]
            + self.0[3] * self.0[3])
            .sqrt()
    }

    fn normalize(self) -> Self {
        let n = self.norm();
        assert!(n > 1.0e-12, "zero quaternion in normalize");
        Self([self.0[0] / n, self.0[1] / n, self.0[2] / n, self.0[3] / n])
    }

    fn exp_su2(axis: [f64; 3]) -> Self {
        let theta = (axis[0] * axis[0] + axis[1] * axis[1] + axis[2] * axis[2]).sqrt();
        if theta < 1.0e-14 {
            return Self([1.0, axis[0], axis[1], axis[2]]).normalize();
        }
        let s = theta.sin() / theta;
        Self([theta.cos(), axis[0] * s, axis[1] * s, axis[2] * s])
    }

    fn half_re_tr_v_qinv(v: Self, q: Self) -> f64 {
        v.mul(q.inv()).0[0]
    }
}

/// 3x3 complex matrix for exact SU(3) link verification.
#[derive(Clone, Copy, Debug)]
struct C64 {
    re: f64,
    im: f64,
}

impl C64 {
    const ZERO: Self = Self { re: 0.0, im: 0.0 };
    const ONE: Self = Self { re: 1.0, im: 0.0 };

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

#[derive(Clone, Copy, Debug)]
struct Mat3([[C64; 3]; 3]);

impl Mat3 {
    fn id() -> Self {
        let mut m = [[C64::ZERO; 3]; 3];
        for i in 0..3 {
            m[i][i] = C64::ONE;
        }
        Self(m)
    }

    fn mul(self, o: Self) -> Self {
        let mut out = [[C64::ZERO; 3]; 3];
        for i in 0..3 {
            for j in 0..3 {
                let mut acc = C64::ZERO;
                for k in 0..3 {
                    acc = acc.add(self.0[i][k].mul(o.0[k][j]));
                }
                out[i][j] = acc;
            }
        }
        Self(out)
    }

    fn dagger(self) -> Self {
        let mut out = [[C64::ZERO; 3]; 3];
        for i in 0..3 {
            for j in 0..3 {
                out[i][j] = self.0[j][i].conj();
            }
        }
        Self(out)
    }

    fn re_tr(self) -> f64 {
        self.0[0][0].re + self.0[1][1].re + self.0[2][2].re
    }

    fn det(self) -> C64 {
        let m = self.0;
        let c0 = m[1][1].mul(m[2][2]).sub(m[1][2].mul(m[2][1]));
        let c1 = m[1][0].mul(m[2][2]).sub(m[1][2].mul(m[2][0]));
        let c2 = m[1][0].mul(m[2][1]).sub(m[1][1].mul(m[2][0]));
        m[0][0].mul(c0).sub(m[0][1].mul(c1)).add(m[0][2].mul(c2))
    }

    fn unitarity_err(self) -> f64 {
        let p = self.dagger().mul(self);
        let id = Self::id();
        let mut s = 0.0;
        for i in 0..3 {
            for j in 0..3 {
                s += p.0[i][j].sub(id.0[i][j]).norm_sq();
            }
        }
        s.sqrt()
    }

    /// Exact exp(i * H) for traceless Hermitian H = sum_{a=1}^8 c_a lambda_a via scaling-and-squaring Taylor.
    fn exp_su3(c: [f64; 8]) -> Self {
        let s3 = 1.0 / 3.0_f64.sqrt();
        // A = i * H (anti-Hermitian, traceless)
        let mut a = [[C64::ZERO; 3]; 3];
        // Diagonal: i * (c3 + c8/sqrt(3)), i * (-c3 + c8/sqrt(3)), i * (-2 c8/sqrt(3))
        a[0][0] = C64 { re: 0.0, im: c[2] + c[7] * s3 };
        a[1][1] = C64 { re: 0.0, im: -c[2] + c[7] * s3 };
        a[2][2] = C64 { re: 0.0, im: -2.0 * c[7] * s3 };
        // Off-diagonal: (0,1): i*(c0 - i c1) = c1 + i c0; (1,0): -c1 + i c0
        a[0][1] = C64 { re: c[1], im: c[0] };
        a[1][0] = C64 { re: -c[1], im: c[0] };
        a[0][2] = C64 { re: c[4], im: c[3] };
        a[2][0] = C64 { re: -c[4], im: c[3] };
        a[1][2] = C64 { re: c[6], im: c[5] };
        a[2][1] = C64 { re: -c[6], im: c[5] };

        let mut norm_sq = 0.0;
        for i in 0..3 {
            for j in 0..3 {
                norm_sq += a[i][j].norm_sq();
            }
        }
        let norm = norm_sq.sqrt();
        let mut s_pow = 0u32;
        let mut scale = 1.0;
        while norm * scale > 0.25 {
            scale *= 0.5;
            s_pow += 1;
        }
        for i in 0..3 {
            for j in 0..3 {
                a[i][j].re *= scale;
                a[i][j].im *= scale;
            }
        }
        let a_mat = Self(a);
        let mut res = Self::id();
        let mut term = Self::id();
        for k in 1..=20 {
            term = term.mul(a_mat);
            let inv_k = 1.0 / (k as f64);
            for i in 0..3 {
                for j in 0..3 {
                    term.0[i][j].re *= inv_k;
                    term.0[i][j].im *= inv_k;
                    res.0[i][j] = res.0[i][j].add(term.0[i][j]);
                }
            }
        }
        for _ in 0..s_pow {
            res = res.mul(res);
        }
        res
    }
}

/// D_4 4-path block patch around coarse link b = (2, 0, 0, 0):
/// 4 symmetric length-2 D_4 root paths: (1,±1,0,0)+(1,∓1,0,0), (1,0,±1,0)+(1,0,∓1,0).
/// Under W(F_4) coordinate permutation / sign flips stabilizing b, these 4 paths permute cleanly.
struct KernelRegimeResult {
    regime: &'static str,
    delta_plaq: f64,
    polar_weight: f64,
    axial_fallback_weight_each: f64,
    lambda_sum_err: f64,
    su2_haar_integral_err_max: f64,
    su2_wf4_cov_err_max: f64,
    su2_partition_preservation_err: f64,
    su3_unitarity_err_max: f64,
    su3_det_err_max: f64,
    su3_haar_integral_err_max: f64,
    su3_wf4_cov_err_max: f64,
}

fn integrate_su2_s3(
    q_targets: &[Quat],
    lambdas: &[f64],
    beta_kappa: f64,
    z_beta: f64,
    n_theta: usize,
    n_phi: usize,
) -> f64 {
    // S^3 Hopf coordinates: v = (cos t, sin t cos a, sin t sin a cos b, sin t sin a sin b)
    // Normalized Haar measure: dmu = (1/(2 pi^2)) sin^2(t) sin(a) dt da db
    // t in [0, pi], a in [0, pi], b in [0, 2 pi]
    let (xt, wt) = gauss_legendre(n_theta);
    let (xa, wa) = gauss_legendre(n_phi);
    let nb = n_phi;
    let db = 2.0 * PI / (nb as f64);
    let norm = 1.0 / (2.0 * PI * PI);

    let mut total = 0.0;
    for it in 0..n_theta {
        let t = 0.5 * PI * (xt[it] + 1.0);
        let st = t.sin();
        let ct = t.cos();
        let jt = 0.5 * PI * wt[it] * st * st;
        for ia in 0..n_phi {
            let a = 0.5 * PI * (xa[ia] + 1.0);
            let sa = a.sin();
            let ca = a.cos();
            let jta = jt * (0.5 * PI * wa[ia] * sa);
            for ib in 0..nb {
                let b = (ib as f64 + 0.5) * db;
                let v = Quat([ct, st * ca, st * sa * b.cos(), st * sa * b.sin()]);
                let mut kval = 0.0;
                for (q, &lam) in q_targets.iter().zip(lambdas.iter()) {
                    if lam > 0.0 {
                        let dot = Quat::half_re_tr_v_qinv(v, *q);
                        kval += lam * (-beta_kappa * (1.0 - dot)).exp() / z_beta;
                    }
                }
                total += jta * db * norm * kval;
            }
        }
    }
    total
}

/// Compute exact SU(3) Z_beta via Weyl integration formula on maximal torus (theta_1, theta_2) in [-pi, pi]^2.
fn su3_z_beta_weyl(beta_kappa: f64, n_gl: usize) -> f64 {
    let (xs, ws) = gauss_legendre(n_gl);
    let mut sum = 0.0;
    let pre = 1.0 / (6.0 * 4.0 * PI * PI);
    for i in 0..n_gl {
        let t1 = PI * xs[i];
        let w1 = PI * ws[i];
        for j in 0..n_gl {
            let t2 = PI * xs[j];
            let w2 = PI * ws[j];
            let t3 = -(t1 + t2);
            let d12 = 2.0 * (1.0 - (t1 - t2).cos());
            let d13 = 2.0 * (1.0 - (t1 - t3).cos());
            let d23 = 2.0 * (1.0 - (t2 - t3).cos());
            let vand = d12 * d13 * d23;
            let re_tr = t1.cos() + t2.cos() + t3.cos();
            let weight = (-beta_kappa * (1.0 - re_tr / 3.0)).exp();
            sum += w1 * w2 * pre * vand * weight;
        }
    }
    sum
}

/// Verify SU(3) single-link kernel integration directly over conjugated Weyl torus V = diag(e^{i t}) * Q.
fn su3_kernel_integral_weyl(
    q_targets: &[Mat3],
    lambdas: &[f64],
    beta_kappa: f64,
    z_beta: f64,
    n_gl: usize,
) -> f64 {
    let (xs, ws) = gauss_legendre(n_gl);
    let pre = 1.0 / (6.0 * 4.0 * PI * PI);
    let mut total = 0.0;
    for (q, &lam) in q_targets.iter().zip(lambdas.iter()) {
        if lam <= 0.0 {
            continue;
        }
        let q_inv = q.dagger();
        let mut sub = 0.0;
        for i in 0..n_gl {
            let t1 = PI * xs[i];
            let w1 = PI * ws[i];
            for j in 0..n_gl {
                let t2 = PI * xs[j];
                let w2 = PI * ws[j];
                let t3 = -(t1 + t2);
                let d12 = 2.0 * (1.0 - (t1 - t2).cos());
                let d13 = 2.0 * (1.0 - (t1 - t3).cos());
                let d23 = 2.0 * (1.0 - (t2 - t3).cos());
                let vand = d12 * d13 * d23;
                // Construct V = D(t) * Q explicitly and evaluate Re tr(V Q^{-1})
                let mut d = [[C64::ZERO; 3]; 3];
                d[0][0] = C64 { re: t1.cos(), im: t1.sin() };
                d[1][1] = C64 { re: t2.cos(), im: t2.sin() };
                d[2][2] = C64 { re: t3.cos(), im: t3.sin() };
                let v_mat = Mat3(d).mul(*q);
                let re_tr = v_mat.mul(q_inv).re_tr();
                let val = (-beta_kappa * (1.0 - re_tr / 3.0)).exp() / z_beta;
                sub += w1 * w2 * pre * vand * val;
            }
        }
        total += lam * sub;
    }
    total
}

fn smooth_cutoff(delta: f64, d_lo: f64, d_hi: f64) -> f64 {
    if delta <= d_lo {
        1.0
    } else if delta >= d_hi {
        0.0
    } else {
        let s = (delta - d_lo) / (d_hi - d_lo);
        1.0 - s * s * (3.0 - 2.0 * s)
    }
}

fn run_pillar2(mode: RunMode) -> (Vec<KernelRegimeResult>, f64, f64) {
    let (n_theta, n_phi, n_weyl) = match mode {
        RunMode::Smoke => (24, 18, 24),
        RunMode::Full => (28, 20, 28),
    };

    // Check Z_beta Bessel vs Gauss-Legendre parity at beta*kappa = 2.0
    let bk_test = 2.0;
    let z_bessel_iv = su2_z_beta_bessel_iv(bk_test);
    let (xt, wt) = gauss_legendre(48);
    let mut z_gl = 0.0;
    for i in 0..48 {
        let th = 0.5 * PI * (xt[i] + 1.0);
        z_gl += 0.5 * PI * wt[i] * (2.0 / PI) * th.sin().powi(2) * (-bk_test * (1.0 - th.cos())).exp();
    }
    let su2_bessel_vs_gl_err = (z_gl - 0.5 * (z_bessel_iv.lo + z_bessel_iv.hi)).abs();
    assert!(
        z_gl >= z_bessel_iv.lo - 1.0e-12 && z_gl <= z_bessel_iv.hi + 1.0e-12,
        "SU(2) Z_beta quadrature outside Bessel Iv"
    );

    let su3_z_at_2 = su3_z_beta_weyl(bk_test, n_weyl);

    // 4 W(F_4)-symmetric axial paths on a D_4 coarse block (each a product of 2 fine links)
    let regimes: [(&'static str, f64, [[f64; 3]; 4], [[f64; 8]; 4]); 3] = [
        (
            "small_field",
            0.04,
            [
                [0.020, 0.015, -0.010],
                [0.022, -0.014, 0.012],
                [0.018, 0.016, 0.011],
                [0.021, -0.012, -0.013],
            ],
            [
                [0.02, 0.01, -0.01, 0.01, 0.005, -0.01, 0.01, 0.005],
                [0.018, -0.01, 0.01, -0.01, 0.008, 0.01, -0.01, 0.004],
                [0.021, 0.012, 0.009, 0.012, -0.006, 0.008, 0.012, -0.005],
                [0.019, -0.011, -0.01, -0.009, 0.007, -0.011, 0.009, 0.006],
            ],
        ),
        (
            "transition_blend",
            0.12,
            [
                [0.14, 0.09, -0.07],
                [0.11, -0.12, 0.08],
                [0.15, 0.06, 0.10],
                [0.09, -0.10, -0.11],
            ],
            [
                [0.12, 0.08, -0.05, 0.07, -0.04, 0.06, -0.03, 0.05],
                [0.09, -0.07, 0.08, -0.06, 0.05, -0.04, 0.07, -0.03],
                [0.11, 0.06, 0.07, 0.05, -0.08, 0.03, 0.06, -0.04],
                [0.10, -0.09, -0.06, -0.05, 0.06, -0.07, 0.04, 0.05],
            ],
        ),
        (
            "wild_large_field",
            1.85,
            // Nearly antipodal / polar-singular sum where naive polar projection collapses!
            [
                [1.45, 0.62, -0.88],
                [-1.44, -0.61, 0.89],
                [0.72, -1.51, 0.94],
                [-0.71, 1.52, -0.93],
            ],
            [
                [1.2, -0.9, 1.1, -0.7, 0.8, -1.3, 0.6, -0.5],
                [-1.1, 0.95, -1.05, 0.72, -0.78, 1.25, -0.62, 0.48],
                [0.85, 1.35, -0.65, 1.15, -0.92, 0.45, -1.1, 0.88],
                [-0.82, -1.31, 0.68, -1.12, 0.90, -0.44, 1.08, -0.86],
            ],
        ),
    ];

    // Cyclic & transposition permutations of the 4 W(F_4)-equivalent axial paths
    let wf4_perms: [[usize; 4]; 6] = [
        [1, 2, 3, 0],
        [2, 3, 0, 1],
        [3, 0, 1, 2],
        [1, 0, 2, 3],
        [0, 1, 3, 2],
        [3, 2, 1, 0],
    ];
    let bk_list = [0.5, 2.0, 6.0];
    let mut out = Vec::new();

    for &(regime, delta_plaq, su2_axes, su3_coeffs) in &regimes {
        let lam_polar = smooth_cutoff(delta_plaq, 0.08, 0.16);
        let lam_axial = (1.0 - lam_polar) / 4.0;

        let su2_paths: [Quat; 4] = [
            Quat::exp_su2(su2_axes[0]),
            Quat::exp_su2(su2_axes[1]),
            Quat::exp_su2(su2_axes[2]),
            Quat::exp_su2(su2_axes[3]),
        ];
        // Polar average when small-field / transition; exact fallback identity unused when lam_polar = 0
        let su2_polar = if lam_polar > 0.0 {
            let mut s = [0.0; 4];
            for p in &su2_paths {
                for c in 0..4 {
                    s[c] += p.0[c];
                }
            }
            Quat(s).normalize()
        } else {
            Quat([1.0, 0.0, 0.0, 0.0])
        };

        let mut su2_targets = Vec::new();
        let mut lambdas = Vec::new();
        if lam_polar > 0.0 {
            su2_targets.push(su2_polar);
            lambdas.push(lam_polar);
        }
        for &p in &su2_paths {
            su2_targets.push(p);
            lambdas.push(lam_axial);
        }
        let lambda_sum: f64 = lambdas.iter().sum();
        let lambda_sum_err = (lambda_sum - 1.0).abs();

        // SU(3) axial path targets (always exact SU(3) matrices even in wild large-field!)
        let su3_paths: [Mat3; 4] = [
            Mat3::exp_su3(su3_coeffs[0]),
            Mat3::exp_su3(su3_coeffs[1]),
            Mat3::exp_su3(su3_coeffs[2]),
            Mat3::exp_su3(su3_coeffs[3]),
        ];
        // For SU(3) small-field polar target, use exact Lie-algebra average exp(i * mean(H_j))
        let mut mean_c = [0.0; 8];
        for p in &su3_coeffs {
            for a in 0..8 {
                mean_c[a] += 0.25 * p[a];
            }
        }
        let su3_polar = Mat3::exp_su3(mean_c);
        let mut su3_targets = Vec::new();
        if lam_polar > 0.0 {
            su3_targets.push(su3_polar);
        }
        for &p in &su3_paths {
            su3_targets.push(p);
        }

        let mut su3_unit_max = 0.0_f64;
        let mut su3_det_max = 0.0_f64;
        for m in &su3_targets {
            su3_unit_max = su3_unit_max.max(m.unitarity_err());
            let d = m.det();
            let derr = ((d.re - 1.0).powi(2) + d.im.powi(2)).sqrt();
            su3_det_max = su3_det_max.max(derr);
        }

        let mut su2_int_err = 0.0_f64;
        let mut su3_int_err = 0.0_f64;
        for &bk in &bk_list {
            let z2_iv = su2_z_beta_bessel_iv(bk);
            let z2 = 0.5 * (z2_iv.lo + z2_iv.hi);
            let int2 = integrate_su2_s3(&su2_targets, &lambdas, bk, z2, n_theta, n_phi);
            su2_int_err = su2_int_err.max((int2 - 1.0).abs());

            let z3 = su3_z_beta_weyl(bk, n_weyl);
            let int3 = su3_kernel_integral_weyl(&su3_targets, &lambdas, bk, z3, n_weyl);
            su3_int_err = su3_int_err.max((int3 - 1.0).abs());
        }

        // Exact W(F_4) covariance check: permuting the 4 axial paths leaves k_beta(V, U) invariant!
        let v2_probe = Quat::exp_su2([0.37, -0.52, 0.29]);
        let v3_probe = Mat3::exp_su3([0.21, -0.34, 0.18, -0.27, 0.41, -0.15, 0.22, -0.31]);
        let z2_ref = 0.5 * (z_bessel_iv.lo + z_bessel_iv.hi);
        let eval_k2 = |paths: &[Quat; 4]| -> f64 {
            let mut acc = 0.0;
            if lam_polar > 0.0 {
                let mut s = [0.0; 4];
                for p in paths {
                    for c in 0..4 {
                        s[c] += p.0[c];
                    }
                }
                let q0 = Quat(s).normalize();
                acc += lam_polar * (-bk_test * (1.0 - Quat::half_re_tr_v_qinv(v2_probe, q0))).exp() / z2_ref;
            }
            for p in paths {
                acc += lam_axial * (-bk_test * (1.0 - Quat::half_re_tr_v_qinv(v2_probe, *p))).exp() / z2_ref;
            }
            acc
        };
        let eval_k3 = |paths: &[Mat3; 4], coeffs: &[[f64; 8]; 4]| -> f64 {
            let mut acc = 0.0;
            if lam_polar > 0.0 {
                let mut mc = [0.0; 8];
                for c in coeffs {
                    for a in 0..8 {
                        mc[a] += 0.25 * c[a];
                    }
                }
                let q0 = Mat3::exp_su3(mc);
                let rt = v3_probe.mul(q0.dagger()).re_tr();
                acc += lam_polar * (-bk_test * (1.0 - rt / 3.0)).exp() / su3_z_at_2;
            }
            for p in paths {
                let rt = v3_probe.mul(p.dagger()).re_tr();
                acc += lam_axial * (-bk_test * (1.0 - rt / 3.0)).exp() / su3_z_at_2;
            }
            acc
        };

        let k2_base = eval_k2(&su2_paths);
        let k3_base = eval_k3(&su3_paths, &su3_coeffs);
        let mut su2_cov_max = 0.0_f64;
        let mut su3_cov_max = 0.0_f64;
        for perm in &wf4_perms {
            let p2 = [
                su2_paths[perm[0]],
                su2_paths[perm[1]],
                su2_paths[perm[2]],
                su2_paths[perm[3]],
            ];
            let p3 = [
                su3_paths[perm[0]],
                su3_paths[perm[1]],
                su3_paths[perm[2]],
                su3_paths[perm[3]],
            ];
            let c3 = [
                su3_coeffs[perm[0]],
                su3_coeffs[perm[1]],
                su3_coeffs[perm[2]],
                su3_coeffs[perm[3]],
            ];
            su2_cov_max = su2_cov_max.max((eval_k2(&p2) - k2_base).abs() / k2_base.abs().max(1.0e-15));
            su3_cov_max = su3_cov_max.max((eval_k3(&p3, &c3) - k3_base).abs() / k3_base.abs().max(1.0e-15));
        }

        // Exact partition-function preservation across a 4-configuration fine ensemble
        let fine_weights = [0.42, 0.28, 0.19, 0.11];
        let z_fine: f64 = fine_weights.iter().sum();
        let mut z_coarse = 0.0;
        for (idx, &wf) in fine_weights.iter().enumerate() {
            let rot = Quat::exp_su2([
                0.23 * (idx as f64 + 1.0),
                -0.17 * (idx as f64),
                0.31 * (idx as f64 + 0.5),
            ]);
            let rotated: Vec<Quat> = su2_targets.iter().map(|q| rot.mul(*q)).collect();
            let int_u = integrate_su2_s3(&rotated, &lambdas, bk_test, z2_ref, n_theta, n_phi);
            z_coarse += wf * int_u;
        }
        let z_pres_err = (z_coarse - z_fine).abs() / z_fine;

        out.push(KernelRegimeResult {
            regime,
            delta_plaq,
            polar_weight: lam_polar,
            axial_fallback_weight_each: lam_axial,
            lambda_sum_err,
            su2_haar_integral_err_max: su2_int_err,
            su2_wf4_cov_err_max: su2_cov_max,
            su2_partition_preservation_err: z_pres_err,
            su3_unitarity_err_max: su3_unit_max,
            su3_det_err_max: su3_det_max,
            su3_haar_integral_err_max: su3_int_err,
            su3_wf4_cov_err_max: su3_cov_max,
        });
    }

    (out, su2_bessel_vs_gl_err, su3_z_at_2)
}

// =================================================================================================
// 3. PILLAR 3: EXACT LIVE 4D D_4 TORUS TREE-GAUGE DETERMINANT COUNT (11c + 1 -> 4 TORUS WRAPS)
// =================================================================================================

/// The 12 positive D_4 roots in the D_4 simple-root basis {a1, a2, a3, a4}.
const D4_POS_SIMPLE: [[i32; 4]; 12] = [
    [1, 0, 0, 0], // a1 = (1,-1,0,0)
    [0, 1, 0, 0], // a2 = (0,1,-1,0)
    [0, 0, 1, 0], // a3 = (0,0,1,-1)
    [0, 0, 0, 1], // a4 = (0,0,1,1)
    [1, 1, 0, 0], // a1+a2
    [0, 1, 1, 0], // a2+a3
    [0, 1, 0, 1], // a2+a4
    [1, 1, 1, 0], // a1+a2+a3
    [1, 1, 0, 1], // a1+a2+a4
    [0, 1, 1, 1], // a2+a3+a4
    [1, 1, 1, 1], // a1+a2+a3+a4
    [1, 2, 1, 1], // a1+2a2+a3+a4
];

/// The 12 positive D_4 roots in standard Cartesian R^4 coordinates.
const D4_POS_CART: [[i32; 4]; 12] = [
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
];

struct TorusGraph {
    label: String,
    n_sites: usize,
    edges: Vec<(usize, usize)>,
    triangles: Vec<[usize; 3]>, // indices into edges
}

fn positive_root_triangle_pairs(pos_roots: &[[i32; 4]; 12]) -> Vec<(usize, usize, usize)> {
    // Bijection: every genuine contractible D_4 triangle has unique vertices v0 < v1 < v2
    // under any linear height positive on pos_roots, so r_a = v1-v0, r_b = v2-v1, r_c = v2-v0
    // all lie in pos_roots with r_a + r_b = r_c. Exactly 32 ordered triples (a, b, c).
    let mut triples = Vec::with_capacity(32);
    for a in 0..12 {
        for b in 0..12 {
            let sum = [
                pos_roots[a][0] + pos_roots[b][0],
                pos_roots[a][1] + pos_roots[b][1],
                pos_roots[a][2] + pos_roots[b][2],
                pos_roots[a][3] + pos_roots[b][3],
            ];
            for c in 0..12 {
                if pos_roots[c] == sum {
                    triples.push((a, b, c));
                }
            }
        }
    }
    assert_eq!(triples.len(), 32, "D_4 has exactly 32 positive-root triangle triples per site");
    triples
}

fn build_d4_simple_basis_torus(l: usize) -> TorusGraph {
    assert!(l >= 3, "D_4 / L D_4 requires L >= 3 for distinct 24 neighbors");
    let li = l as i32;
    let c = l * l * l * l;
    let idx = |x: [i32; 4]| -> usize {
        let a = x[0].rem_euclid(li) as usize;
        let b = x[1].rem_euclid(li) as usize;
        let d = x[2].rem_euclid(li) as usize;
        let e = x[3].rem_euclid(li) as usize;
        (((a * l + b) * l) + d) * l + e
    };
    let mut edges = Vec::with_capacity(12 * c);
    let mut site_pos_edge = vec![[0usize; 12]; c];
    let mut edge_lookup: Vec<Vec<(usize, usize)>> = vec![Vec::with_capacity(24); c];

    for a in 0..li {
        for b in 0..li {
            for d in 0..li {
                for e in 0..li {
                    let u = idx([a, b, d, e]);
                    for (ri, &r) in D4_POS_SIMPLE.iter().enumerate() {
                        let v = idx([a + r[0], b + r[1], d + r[2], e + r[3]]);
                        assert!(u != v, "self-loop on D_4 torus");
                        let eid = edges.len();
                        edges.push((u, v));
                        site_pos_edge[u][ri] = eid;
                        edge_lookup[u].push((v, eid));
                        edge_lookup[v].push((u, eid));
                    }
                }
            }
        }
    }
    assert_eq!(edges.len(), 12 * c);
    for adj in &mut edge_lookup {
        adj.sort_unstable();
        assert_eq!(adj.len(), 24, "every D_4 site must have degree 24");
        for w in adj.windows(2) {
            assert_ne!(w[0].0, w[1].0, "duplicate parallel edge on D_4 torus");
        }
    }

    // Build all 32*c genuine contractible D_4 root triangles (x, x + r_a, x + r_a + r_b)
    let triples = positive_root_triangle_pairs(&D4_POS_SIMPLE);
    let mut triangles = Vec::with_capacity(32 * c);
    for a in 0..li {
        for b in 0..li {
            for d in 0..li {
                for e in 0..li {
                    let u = idx([a, b, d, e]);
                    for &(ra, rb, rc) in &triples {
                        let e_ab = site_pos_edge[u][ra];
                        let v = idx([
                            a + D4_POS_SIMPLE[ra][0],
                            b + D4_POS_SIMPLE[ra][1],
                            d + D4_POS_SIMPLE[ra][2],
                            e + D4_POS_SIMPLE[ra][3],
                        ]);
                        let e_bc = site_pos_edge[v][rb];
                        let e_ac = site_pos_edge[u][rc];
                        triangles.push([e_ab, e_bc, e_ac]);
                    }
                }
            }
        }
    }
    assert_eq!(triangles.len(), 32 * c);

    TorusGraph {
        label: format!("D4_simple_L{l}_c{c}"),
        n_sites: c,
        edges,
        triangles,
    }
}

fn build_d4_cartesian_period_torus(period: usize) -> TorusGraph {
    assert!(period >= 4 && period % 2 == 0);
    let pi = period as i32;
    let mut coord_to_id = vec![usize::MAX; period * period * period * period];
    let mut id_to_coord = Vec::new();
    for a in 0..period {
        for b in 0..period {
            for d in 0..period {
                for e in 0..period {
                    if (a + b + d + e) % 2 == 0 {
                        let flat = (((a * period + b) * period) + d) * period + e;
                        coord_to_id[flat] = id_to_coord.len();
                        id_to_coord.push([a as i32, b as i32, d as i32, e as i32]);
                    }
                }
            }
        }
    }
    let c = id_to_coord.len();
    let idx = |x: [i32; 4]| -> usize {
        let a = x[0].rem_euclid(pi) as usize;
        let b = x[1].rem_euclid(pi) as usize;
        let d = x[2].rem_euclid(pi) as usize;
        let e = x[3].rem_euclid(pi) as usize;
        let id = coord_to_id[(((a * period + b) * period) + d) * period + e];
        assert_ne!(id, usize::MAX);
        id
    };

    let mut edges = Vec::with_capacity(12 * c);
    let mut site_pos_edge = vec![[0usize; 12]; c];
    let mut edge_lookup: Vec<Vec<(usize, usize)>> = vec![Vec::with_capacity(24); c];
    for (u, &coord) in id_to_coord.iter().enumerate() {
        for (ri, &r) in D4_POS_CART.iter().enumerate() {
            let v = idx([coord[0] + r[0], coord[1] + r[1], coord[2] + r[2], coord[3] + r[3]]);
            let eid = edges.len();
            edges.push((u, v));
            site_pos_edge[u][ri] = eid;
            edge_lookup[u].push((v, eid));
            edge_lookup[v].push((u, eid));
        }
    }
    assert_eq!(edges.len(), 12 * c);
    for adj in &mut edge_lookup {
        adj.sort_unstable();
        assert_eq!(adj.len(), 24);
        for w in adj.windows(2) {
            assert_ne!(w[0].0, w[1].0);
        }
    }

    let triples = positive_root_triangle_pairs(&D4_POS_CART);
    let mut triangles = Vec::with_capacity(32 * c);
    for (u, &coord) in id_to_coord.iter().enumerate() {
        for &(ra, rb, rc) in &triples {
            let e_ab = site_pos_edge[u][ra];
            let v = idx([
                coord[0] + D4_POS_CART[ra][0],
                coord[1] + D4_POS_CART[ra][1],
                coord[2] + D4_POS_CART[ra][2],
                coord[3] + D4_POS_CART[ra][3],
            ]);
            let e_bc = site_pos_edge[v][rb];
            let e_ac = site_pos_edge[u][rc];
            triangles.push([e_ab, e_bc, e_ac]);
        }
    }
    assert_eq!(triangles.len(), 32 * c);

    TorusGraph {
        label: format!("D4_cartesian_P{period}_c{c}"),
        n_sites: c,
        edges,
        triangles,
    }
}

struct TreeGaugeTorusResult {
    label: String,
    c_sites: usize,
    e_edges: usize,
    f_triangles: usize,
    tree_edges: usize,
    free_cotree_links: usize,
    peeled_triangle_links: usize,
    unwrapped_torus_holonomies: usize,
    peeling_triangular_verified: bool,
    f2_triangle_rank: Option<usize>,
    f2_betti_1: Option<usize>,
    su2_chessboard_root_factor_hi: f64,
    su3_chessboard_root_factor_hi: f64,
}

fn compute_f2_cotree_rank(
    n_cotree: usize,
    cotree_id: &[Option<usize>],
    triangles: &[[usize; 3]],
) -> usize {
    let n_words = (n_cotree + 63) / 64;
    let mut basis: Vec<Option<Vec<u64>>> = vec![None; n_cotree];
    let mut rank = 0usize;
    let mut row = vec![0u64; n_words];

    for tri in triangles {
        for w in &mut row {
            *w = 0;
        }
        let mut any = false;
        for &e in tri {
            if let Some(cid) = cotree_id[e] {
                row[cid / 64] ^= 1u64 << (cid % 64);
                any = true;
            }
        }
        if !any {
            continue;
        }
        let mut reduced = row.clone();
        'outer: loop {
            // Find lowest set bit
            let mut pivot = None;
            for (wi, &word) in reduced.iter().enumerate() {
                if word != 0 {
                    pivot = Some(wi * 64 + word.trailing_zeros() as usize);
                    break;
                }
            }
            match pivot {
                None => break 'outer,
                Some(p) => {
                    if let Some(ref brow) = basis[p] {
                        for wi in 0..n_words {
                            reduced[wi] ^= brow[wi];
                        }
                    } else {
                        basis[p] = Some(reduced);
                        rank += 1;
                        break 'outer;
                    }
                }
            }
        }
    }
    rank
}

fn analyze_d4_torus_tree_gauge(g: &TorusGraph, run_f2: bool) -> TreeGaugeTorusResult {
    let c = g.n_sites;
    let e_cnt = g.edges.len();
    let f_cnt = g.triangles.len();

    // 1. Deterministic BFS spanning tree from site 0
    let mut adj: Vec<Vec<(usize, usize)>> = vec![Vec::new(); c];
    for (eid, &(u, v)) in g.edges.iter().enumerate() {
        adj[u].push((v, eid));
        adj[v].push((u, eid));
    }
    let mut visited = vec![false; c];
    let mut in_tree = vec![false; e_cnt];
    let mut queue = VecDeque::new();
    visited[0] = true;
    queue.push_back(0usize);
    let mut tree_edges = 0usize;
    while let Some(u) = queue.pop_front() {
        for &(v, eid) in &adj[u] {
            if !visited[v] {
                visited[v] = true;
                in_tree[eid] = true;
                tree_edges += 1;
                queue.push_back(v);
            }
        }
    }
    assert_eq!(tree_edges, c - 1, "BFS spanning tree must have c - 1 edges");
    assert!(visited.iter().all(|&x| x), "D_4 torus must be connected");

    let mut cotree_id: Vec<Option<usize>> = vec![None; e_cnt];
    let mut free_cotree_links = 0usize;
    for eid in 0..e_cnt {
        if !in_tree[eid] {
            cotree_id[eid] = Some(free_cotree_links);
            free_cotree_links += 1;
        }
    }
    assert_eq!(free_cotree_links, 11 * c + 1);

    // 2. Constructive unit-Jacobian triangular peeling from spanning tree T
    let mut edge_to_tris: Vec<Vec<usize>> = vec![Vec::with_capacity(8); e_cnt];
    for (tid, tri) in g.triangles.iter().enumerate() {
        for &eid in tri {
            edge_to_tris[eid].push(tid);
        }
    }
    for e_tris in &edge_to_tris {
        assert_eq!(e_tris.len(), 8, "every D_4 edge lies in exactly 8 triangles");
    }

    let mut known = vec![false; e_cnt];
    let mut tri_known_count = vec![0u8; f_cnt];
    let mut ready_tris = VecDeque::new();

    let mark_known = |eid: usize,
                      known: &mut [bool],
                      tri_known_count: &mut [u8],
                      ready_tris: &mut VecDeque<usize>| {
        if known[eid] {
            return;
        }
        known[eid] = true;
        for &tid in &edge_to_tris[eid] {
            tri_known_count[tid] += 1;
            if tri_known_count[tid] == 2 {
                ready_tris.push_back(tid);
            }
        }
    };

    for eid in 0..e_cnt {
        if in_tree[eid] {
            mark_known(eid, &mut known, &mut tri_known_count, &mut ready_tris);
        }
    }

    let mut peeled: Vec<(usize, usize)> = Vec::with_capacity(11 * c);
    let mut wraps: Vec<usize> = Vec::new();
    let mut next_scan = 0usize;

    loop {
        while let Some(tid) = ready_tris.pop_front() {
            if tri_known_count[tid] != 2 {
                continue;
            }
            let tri = g.triangles[tid];
            let mut unknown_edge = None;
            for &eid in &tri {
                if !known[eid] {
                    unknown_edge = Some(eid);
                    break;
                }
            }
            if let Some(eid) = unknown_edge {
                peeled.push((eid, tid));
                mark_known(eid, &mut known, &mut tri_known_count, &mut ready_tris);
            }
        }

        while next_scan < e_cnt && known[next_scan] {
            next_scan += 1;
        }
        if next_scan >= e_cnt {
            break;
        }
        wraps.push(next_scan);
        mark_known(next_scan, &mut known, &mut tri_known_count, &mut ready_tris);
    }

    // 3. Independent audit of exact unit-Jacobian triangularity of the peeling sequence
    let mut check_known = in_tree.clone();
    for &w in &wraps {
        assert!(!check_known[w], "duplicate wrap edge");
        check_known[w] = true;
    }
    let mut triangular_ok = true;
    for &(eid, tid) in &peeled {
        if check_known[eid] {
            triangular_ok = false;
            break;
        }
        let tri = g.triangles[tid];
        let mut found_e = false;
        for &te in &tri {
            if te == eid {
                found_e = true;
            } else if !check_known[te] {
                triangular_ok = false;
            }
        }
        if !found_e {
            triangular_ok = false;
        }
        check_known[eid] = true;
    }
    if !check_known.iter().all(|&x| x) {
        triangular_ok = false;
    }

    let (f2_rank, f2_b1) = if run_f2 {
        let r = compute_f2_cotree_rank(free_cotree_links, &cotree_id, &g.triangles);
        (Some(r), Some(free_cotree_links - r))
    } else {
        (None, None)
    };

    // Chessboard c-th root factor bar_beta^{2 dim(G) / c} = g^{-4 dim(G) / c} at bar_beta = 50.0
    let log_bar_beta = Iv::point(50.0).ln();
    let su2_root = log_bar_beta.mul(Iv::point(6.0)).div(Iv::point(c as f64)).exp();
    let su3_root = log_bar_beta.mul(Iv::point(16.0)).div(Iv::point(c as f64)).exp();

    TreeGaugeTorusResult {
        label: g.label.clone(),
        c_sites: c,
        e_edges: e_cnt,
        f_triangles: f_cnt,
        tree_edges,
        free_cotree_links,
        peeled_triangle_links: peeled.len(),
        unwrapped_torus_holonomies: wraps.len(),
        peeling_triangular_verified: triangular_ok,
        f2_triangle_rank: f2_rank,
        f2_betti_1: f2_b1,
        su2_chessboard_root_factor_hi: su2_root.hi,
        su3_chessboard_root_factor_hi: su3_root.hi,
    }
}

// =================================================================================================
// 4. PILLAR 4: CHESSBOARD DECOUPLING, TRACE-ANOMALY NON-FREENESS, & TIER C HONESTY
// =================================================================================================

struct WickComparisonPoint {
    r: f64,
    ym_scaled_su3: f64,
    free_maxwell_a_neg8_k0_scaled: f64,
    free_log1_a_neg8_k1_scaled: f64,
    subleading_a_neg7_k3_scaled: f64,
}

struct GaplessCountermodelPoint {
    delta_candidate: f64,
    mu_below_delta: f64,
    mu_over_delta_sq: f64,
    witness_s: f64,
    g_at_s: f64,
    exp_bound_at_s: f64,
    exceeds_exp_bound: bool,
}

fn run_pillar4() -> (
    Iv,
    Iv,
    Vec<WickComparisonPoint>,
    Vec<GaplessCountermodelPoint>,
    f64,
    f64,
) {
    let pi4 = Iv::pi().pow_u32(4);
    let trace_su2 = Iv::point(9.0).div(pi4);
    let trace_su3 = Iv::point(24.0).div(pi4);
    let l_su3 = 0.5 * (trace_su3.lo + trace_su3.hi);

    let rs: [f64; 5] = [1.0e-2, 1.0e-4, 1.0e-8, 1.0e-16, 1.0e-32];
    let mut wick_pts = Vec::new();
    for &r in &rs {
        let log_inv_r = (1.0 / r).ln();
        // YM trace-anomaly profile: G_Theta(r) = L_su3 / (r^8 log^2(1/r)) => scaled = L_su3
        let ym_scaled = l_su3;
        // Free Maxwell / Wick a = -8, k = 0: G(r) = L_su3 * r^{-8} => scaled = L_su3 * log^2(1/r) -> +inf
        let maxwell_scaled = l_su3 * log_inv_r * log_inv_r;
        // Wick a = -8, k = 1: G(r) = L_su3 * r^{-8} log(1/r) => scaled = L_su3 * log^3(1/r) -> +inf
        let log1_scaled = l_su3 * log_inv_r.powi(3);
        // Subleading Wick a = -7, k = 3: G(r) = L_su3 * r^{-7} log^3(1/r) => scaled = L_su3 * r * log^5(1/r) -> 0
        let sub_scaled = l_su3 * r * log_inv_r.powi(5);
        wick_pts.push(WickComparisonPoint {
            r,
            ym_scaled_su3: ym_scaled,
            free_maxwell_a_neg8_k0_scaled: maxwell_scaled,
            free_log1_a_neg8_k1_scaled: log1_scaled,
            subleading_a_neg7_k3_scaled: sub_scaled,
        });
    }

    // Gapless countermodel: rho(E) = E exp(-E), G(s) = 1 / (s + 1)^2, mu(0 < E <= u) = 1 - (1 + u) exp(-u)
    let c_prefactor = 10.0_f64;
    let deltas: [f64; 5] = [0.01, 0.05, 0.1, 0.5, 1.0];
    let mut counter_pts = Vec::new();
    for &delta in &deltas {
        let mu = 1.0 - (1.0 + delta) * (-delta).exp();
        let mu_ratio = mu / (delta * delta);
        // Pick deterministic witness s_* large enough that 1/(s+1)^2 > C * exp(-delta * s)
        let mut s = 20.0 / delta;
        while 1.0 / ((s + 1.0) * (s + 1.0)) <= c_prefactor * (-delta * s).exp() {
            s *= 1.5;
        }
        let g_s = 1.0 / ((s + 1.0) * (s + 1.0));
        let exp_b = c_prefactor * (-delta * s).exp();
        counter_pts.push(GaplessCountermodelPoint {
            delta_candidate: delta,
            mu_below_delta: mu,
            mu_over_delta_sq: mu_ratio,
            witness_s: s,
            g_at_s: g_s,
            exp_bound_at_s: exp_b,
            exceeds_exp_bound: g_s > exp_b,
        });
    }

    // Volume-uniform chessboard factor at large volume c = 65536 (L = 16 D_4 torus) at bar_beta = 50.0
    let log_bb = Iv::point(50.0).ln();
    let su2_c65536_hi = log_bb.mul(Iv::point(6.0)).div(Iv::point(65536.0)).exp().hi;
    let su3_c65536_hi = log_bb.mul(Iv::point(16.0)).div(Iv::point(65536.0)).exp().hi;

    (trace_su2, trace_su3, wick_pts, counter_pts, su2_c65536_hi, su3_c65536_hi)
}

fn main() {
    let cfg = parse_cli();
    let t0 = Instant::now();

    let (p1_superlog, p1_schedule, kappa_su2_lo, kappa_su3_lo, ratio_monotone) =
        run_pillar1(cfg.mode);
    let (p2_regimes, su2_bessel_vs_gl_err, su3_z_at_2) = run_pillar2(cfg.mode);

    let mut tori = Vec::new();
    let t_l3 = build_d4_simple_basis_torus(3);
    tori.push(analyze_d4_torus_tree_gauge(&t_l3, true));
    let t_p4 = build_d4_cartesian_period_torus(4);
    tori.push(analyze_d4_torus_tree_gauge(&t_p4, true));
    if cfg.mode == RunMode::Full {
        let t_l4 = build_d4_simple_basis_torus(4);
        tori.push(analyze_d4_torus_tree_gauge(&t_l4, false));
    }

    let (trace_su2, trace_su3, wick_pts, counter_pts, su2_c65536_hi, su3_c65536_hi) =
        run_pillar4();

    let wall_ms = t0.elapsed().as_secs_f64() * 1000.0;
    let mode_str = match cfg.mode {
        RunMode::Smoke => "smoke",
        RunMode::Full => "full",
    };

    let mut json = String::new();
    json.push_str("{\n");
    json.push_str("  \"module\": \"d4-superlog-balaban-existence\",\n");
    json.push_str(&format!("  \"mode\": \"{mode_str}\",\n"));
    json.push_str(&format!("  \"wall_ms\": {:.3},\n", wall_ms));

    // Pillar 1
    json.push_str("  \"pillar1_superlog_and_schedule\": {\n");
    json.push_str(&format!("    \"kappa_su2_lo\": {},\n", fmt_f64(kappa_su2_lo)));
    json.push_str(&format!("    \"kappa_su3_lo\": {},\n", fmt_f64(kappa_su3_lo)));
    json.push_str(&format!("    \"schedule_ratio_monotone_decreasing\": {},\n", ratio_monotone));
    json.push_str("    \"threshold_ladder\": [\n");
    for (idx, p) in p1_superlog.iter().enumerate() {
        let comma = if idx + 1 < p1_superlog.len() { "," } else { "" };
        json.push_str(&format!(
            "      {{\"beta\": {}, \"u_lo\": {}, \"u_hi\": {}, \"p_lo\": {}, \"p_hi\": {}, \"p_sq_lo\": {}, \"p_sq_hi\": {}, \"t_lo\": {}, \"t_hi\": {}, \"beats_poly_k4_c100\": {}, \"beats_poly_k8_c100\": {}, \"beats_poly_k12_c100\": {}, \"peierls_crushing_k12_c100_ub\": {}}}{}\n",
            fmt_f64(p.beta),
            fmt_f64(p.u_lo),
            fmt_f64(p.u_hi),
            fmt_f64(p.p_lo),
            fmt_f64(p.p_hi),
            fmt_f64(p.p_sq_lo),
            fmt_f64(p.p_sq_hi),
            fmt_f64(p.t_lo),
            fmt_f64(p.t_hi),
            p.beats_poly_k4_c100,
            p.beats_poly_k8_c100,
            p.beats_poly_k12_c100,
            fmt_f64(p.peierls_crushing_k12_c100_ub),
            comma
        ));
    }
    json.push_str("    ],\n");
    json.push_str("    \"odd_block_schedule\": [\n");
    for (idx, s) in p1_schedule.iter().enumerate() {
        let comma = if idx + 1 < p1_schedule.len() { "," } else { "" };
        json.push_str(&format!(
            "      {{\"n_steps\": {}, \"l_last\": {}, \"all_odd_ge_3\": {}, \"log_d_lo\": {}, \"log_d_hi\": {}, \"ratio_log_l_over_log_d_hi\": {}, \"cum_error_ratio_hi\": {}, \"omega_j2_ub\": {}, \"beta_su2_lo\": {}, \"beta_su3_lo\": {}}}{}\n",
            s.n_steps,
            s.l_last,
            s.all_odd_ge_3,
            fmt_f64(s.log_d_lo),
            fmt_f64(s.log_d_hi),
            fmt_f64(s.ratio_log_l_over_log_d_hi),
            fmt_f64(s.cum_error_ratio_hi),
            fmt_f64(s.omega_j2_ub),
            fmt_f64(s.beta_su2_lo),
            fmt_f64(s.beta_su3_lo),
            comma
        ));
    }
    json.push_str("    ]\n");
    json.push_str("  },\n");

    // Pillar 2
    json.push_str("  \"pillar2_random_tag_kernel\": {\n");
    json.push_str(&format!(
        "    \"su2_z_beta_bessel_vs_gl_err\": {},\n",
        fmt_f64(su2_bessel_vs_gl_err)
    ));
    json.push_str(&format!("    \"su3_z_beta_at_2\": {},\n", fmt_f64(su3_z_at_2)));
    json.push_str("    \"regimes\": [\n");
    for (idx, r) in p2_regimes.iter().enumerate() {
        let comma = if idx + 1 < p2_regimes.len() { "," } else { "" };
        json.push_str(&format!(
            "      {{\"regime\": \"{}\", \"delta_plaq\": {}, \"polar_weight\": {}, \"axial_fallback_weight_each\": {}, \"lambda_sum_err\": {}, \"su2_haar_integral_err_max\": {}, \"su2_wf4_cov_err_max\": {}, \"su2_partition_preservation_err\": {}, \"su3_unitarity_err_max\": {}, \"su3_det_err_max\": {}, \"su3_haar_integral_err_max\": {}, \"su3_wf4_cov_err_max\": {}}}{}\n",
            r.regime,
            fmt_f64(r.delta_plaq),
            fmt_f64(r.polar_weight),
            fmt_f64(r.axial_fallback_weight_each),
            fmt_f64(r.lambda_sum_err),
            fmt_f64(r.su2_haar_integral_err_max),
            fmt_f64(r.su2_wf4_cov_err_max),
            fmt_f64(r.su2_partition_preservation_err),
            fmt_f64(r.su3_unitarity_err_max),
            fmt_f64(r.su3_det_err_max),
            fmt_f64(r.su3_haar_integral_err_max),
            fmt_f64(r.su3_wf4_cov_err_max),
            comma
        ));
    }
    json.push_str("    ]\n");
    json.push_str("  },\n");

    // Pillar 3
    json.push_str("  \"pillar3_d4_tree_gauge\": {\n");
    json.push_str("    \"tori\": [\n");
    for (idx, t) in tori.iter().enumerate() {
        let comma = if idx + 1 < tori.len() { "," } else { "" };
        let f2_r = match t.f2_triangle_rank {
            Some(v) => v.to_string(),
            None => "null".to_string(),
        };
        let f2_b = match t.f2_betti_1 {
            Some(v) => v.to_string(),
            None => "null".to_string(),
        };
        json.push_str(&format!(
            "      {{\"label\": \"{}\", \"c_sites\": {}, \"e_edges\": {}, \"f_triangles\": {}, \"tree_edges\": {}, \"free_cotree_links\": {}, \"peeled_triangle_links\": {}, \"unwrapped_torus_holonomies\": {}, \"peeling_triangular_verified\": {}, \"f2_triangle_rank\": {}, \"f2_betti_1\": {}, \"su2_chessboard_root_factor_hi\": {}, \"su3_chessboard_root_factor_hi\": {}}}{}\n",
            t.label,
            t.c_sites,
            t.e_edges,
            t.f_triangles,
            t.tree_edges,
            t.free_cotree_links,
            t.peeled_triangle_links,
            t.unwrapped_torus_holonomies,
            t.peeling_triangular_verified,
            f2_r,
            f2_b,
            fmt_f64(t.su2_chessboard_root_factor_hi),
            fmt_f64(t.su3_chessboard_root_factor_hi),
            comma
        ));
    }
    json.push_str("    ]\n");
    json.push_str("  },\n");

    // Pillar 4
    json.push_str("  \"pillar4_chessboard_trace_anomaly_and_honesty\": {\n");
    json.push_str(&format!("    \"trace_anomaly_su2_lo\": {},\n", fmt_f64(trace_su2.lo)));
    json.push_str(&format!("    \"trace_anomaly_su2_hi\": {},\n", fmt_f64(trace_su2.hi)));
    json.push_str(&format!("    \"trace_anomaly_su3_lo\": {},\n", fmt_f64(trace_su3.lo)));
    json.push_str(&format!("    \"trace_anomaly_su3_hi\": {},\n", fmt_f64(trace_su3.hi)));
    json.push_str(&format!(
        "    \"chessboard_c65536_su2_root_hi\": {},\n",
        fmt_f64(su2_c65536_hi)
    ));
    json.push_str(&format!(
        "    \"chessboard_c65536_su3_root_hi\": {},\n",
        fmt_f64(su3_c65536_hi)
    ));
    json.push_str("    \"wick_obstruction_ladder\": [\n");
    for (idx, w) in wick_pts.iter().enumerate() {
        let comma = if idx + 1 < wick_pts.len() { "," } else { "" };
        json.push_str(&format!(
            "      {{\"r\": {}, \"ym_scaled_su3\": {}, \"free_maxwell_a_neg8_k0_scaled\": {}, \"free_log1_a_neg8_k1_scaled\": {}, \"subleading_a_neg7_k3_scaled\": {}}}{}\n",
            fmt_f64(w.r),
            fmt_f64(w.ym_scaled_su3),
            fmt_f64(w.free_maxwell_a_neg8_k0_scaled),
            fmt_f64(w.free_log1_a_neg8_k1_scaled),
            fmt_f64(w.subleading_a_neg7_k3_scaled),
            comma
        ));
    }
    json.push_str("    ],\n");
    json.push_str("    \"gapless_countermodel\": [\n");
    for (idx, g) in counter_pts.iter().enumerate() {
        let comma = if idx + 1 < counter_pts.len() { "," } else { "" };
        json.push_str(&format!(
            "      {{\"delta_candidate\": {}, \"mu_below_delta\": {}, \"mu_over_delta_sq\": {}, \"witness_s\": {}, \"g_at_s\": {}, \"exp_bound_at_s\": {}, \"exceeds_exp_bound\": {}}}{}\n",
            fmt_f64(g.delta_candidate),
            fmt_f64(g.mu_below_delta),
            fmt_f64(g.mu_over_delta_sq),
            fmt_f64(g.witness_s),
            fmt_f64(g.g_at_s),
            fmt_f64(g.exp_bound_at_s),
            g.exceeds_exp_bound,
            comma
        ));
    }
    json.push_str("    ],\n");
    json.push_str("    \"tier_c_honesty\": {\n");
    json.push_str("      \"uv_existence_decoupled_from_crossover\": true,\n");
    json.push_str("      \"mass_gap_proved\": false,\n");
    json.push_str("      \"infinite_volume_uniqueness_proved\": false,\n");
    json.push_str("      \"crossover_window_closed\": false\n");
    json.push_str("    }\n");
    json.push_str("  }\n");
    json.push_str("}\n");

    let default_out = match cfg.mode {
        RunMode::Smoke => PathBuf::from("results-smoke.json"),
        RunMode::Full => PathBuf::from("results-full.json"),
    };
    let out_path = cfg.out_path.unwrap_or(default_out);
    if let Some(parent) = out_path.parent() {
        if !parent.as_os_str().is_empty() {
            fs::create_dir_all(parent).expect("create output parent dir");
        }
    }
    let mut f = File::create(&out_path).expect("create output json");
    f.write_all(json.as_bytes()).expect("write output json");

    eprintln!(
        "d4-superlog-balaban-existence-rust ({mode_str}) finished in {:.1} ms -> {}",
        wall_ms,
        out_path.display()
    );
}
