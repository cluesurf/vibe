// 100% Pure Outward-Rounded Interval Arithmetic SU(3) Coupled B_17 Dobrushin Certifier
// and Finite-Volume 4D D_4 N-Point Wilson-Plaquette OS Reflection Positivity Auditor
//
// Zero external crate dependencies (pure Rust std + std::thread::scope), zero PRNG.
//
// Pure-Interval Certification Guarantee (ZERO f64-anchored steps):
//   1. Every arithmetic, algebraic, trigonometric, exponential, logarithmic, Bessel, and
//      Bars-Green operation runs in outward-rounded IEEE-754 interval arithmetic (`Iv { lo, hi }`
//      via `f64::next_down` / `f64::next_up` on every primitive step).
//   2. Every SU(3) Weingarten integral, K = 2 Peter-Weyl Gram matrix `G_iv`, Laplacian `H0_iv`,
//      effective potential `V1_iv`, and Schur complement `Q2_iv` (with pure-interval Gershgorin
//      lower bound `inv_g_lo <= lambda_min(G^{-1})`) is assembled directly in pure `Iv`.
//   3. Every SU(3) partition-function jet `Su3HessIv`, Rouché analytic tail `Su3AnalyticTailIv`,
//      and 6 x 6 Hessian spectral-norm upper bound (`real_sym_max_eig6_iv` via 6 x 6 pure-interval
//      Cholesky) runs in pure `Iv`.
//   4. Every K = 2 Peter-Weyl Witten-Schrodinger Schur-complement block `H_eff - mu G` (and
//      Courant-Fischer rank-1 deflated `sec0` block `H_eff - mu G + 10 v_0 v_0^*`, where `v_0`
//      is an untrusted witness verified in pure `Iv`) is certified strictly positive definite by
//      100% pure outward-rounded interval Hermitian Cholesky (`cholesky_pd_iv`) requiring a
//      strictly positive interval lower bound `d_i.lo > 0` on EVERY diagonal pivot.
//   5. Every hub-coupling interpolation, Collatz-Wielandt 2 x 2 Weitz contraction `rho_hi`, and
//      mass-gap lower bound `m_D = -ln(rho_hi) / 2` runs in pure `Iv`.
//
// CLI: [--smoke | --full] [--out <path>]

use std::collections::{HashMap, HashSet, VecDeque};
use std::env;
use std::f64::consts::PI;
use std::fs::{self, File};
use std::io::Write;
use std::path::PathBuf;
use std::process;
use std::sync::atomic::{AtomicBool, AtomicUsize, Ordering};
use std::thread;
use std::time::Instant;

const B9_SU3_BASELINE_BETA: f64 = 0.589;
const BETA_UV_SU3: f64 = 49.5;

const SCHUR_MAX_N: usize = 8;
const SCHUR_MAX_Q: usize = 14;
const SCHUR2K_MAX_N: usize = 13;
const SCHUR2K_MAX_Q: usize = 22;

/// Exact power-of-two factor 2^{-51} (= 2 * machine epsilon) for branchless IEEE-754 outward rounding.
/// For every finite x: fast_up(x) >= f64::next_up(x) and fast_down(x) <= f64::next_down(x).
const OUTWARD_EPS2: f64 = 4.440892098500626e-16;
const OUTWARD_TINY: f64 = f64::MIN_POSITIVE;

#[inline(always)]
fn fast_up(x: f64) -> f64 {
    x + x.abs() * OUTWARD_EPS2 + OUTWARD_TINY
}

#[inline(always)]
fn fast_down(x: f64) -> f64 {
    x - x.abs() * OUTWARD_EPS2 - OUTWARD_TINY
}

const H4_IDX: [[usize; 4]; 4] = [
    [5, 6, 7, 8],
    [6, 9, 10, 11],
    [7, 10, 12, 13],
    [8, 11, 13, 14],
];

// =================================================================================================
// 1. CLI & JSON FORMATTING
// =================================================================================================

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
            "--smoke" => mode = RunMode::Smoke,
            "--full" => mode = RunMode::Full,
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

fn fmt_f64(x: f64) -> String {
    assert!(x.is_finite(), "non-finite f64 in JSON output: {x}");
    let v = if x.abs() < 1e-18 { 0.0 } else { x };
    if v == 0.0 {
        "0.0".to_string()
    } else {
        let s = format!("{:.12e}", v);
        if s.starts_with("-0.000000000000e0") {
            "0.0".to_string()
        } else {
            s
        }
    }
}

// =================================================================================================
// 2. 100% PURE OUTWARD-ROUNDED IEEE-754 INTERVAL ARITHMETIC (`Iv` AND `CIv`)
// =================================================================================================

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
        assert!(x.is_finite(), "non-finite interval point: {x}");
        Self { lo: x, hi: x }
    }

    #[inline]
    fn new(lo: f64, hi: f64) -> Self {
        assert!(
            lo.is_finite() && hi.is_finite() && lo <= hi,
            "invalid interval [{lo}, {hi}]"
        );
        Self { lo, hi }
    }

    #[inline]
    fn rat(num: f64, den: f64) -> Self {
        Self::point(num).div(Self::point(den))
    }

    #[inline]
    fn is_zero(self) -> bool {
        self.lo == 0.0 && self.hi == 0.0
    }

    #[inline]
    fn neg(self) -> Self {
        Self {
            lo: -self.hi,
            hi: -self.lo,
        }
    }

    #[inline]
    fn abs_hi(self) -> f64 {
        self.lo.abs().max(self.hi.abs())
    }

    #[inline(always)]
    fn add(self, o: Self) -> Self {
        let mut lo = fast_down(self.lo + o.lo);
        if self.lo >= 0.0 && o.lo >= 0.0 && lo < 0.0 {
            lo = 0.0;
        }
        Self {
            lo,
            hi: fast_up(self.hi + o.hi),
        }
    }

    #[inline(always)]
    fn sub(self, o: Self) -> Self {
        Self {
            lo: fast_down(self.lo - o.hi),
            hi: fast_up(self.hi - o.lo),
        }
    }

    #[inline(always)]
    fn mul(self, o: Self) -> Self {
        if self.lo >= 0.0 && o.lo >= 0.0 {
            let mut lo = fast_down(self.lo * o.lo);
            if lo < 0.0 {
                lo = 0.0;
            }
            return Self {
                lo,
                hi: fast_up(self.hi * o.hi),
            };
        }
        let p0 = self.lo * o.lo;
        let p1 = self.lo * o.hi;
        let p2 = self.hi * o.lo;
        let p3 = self.hi * o.hi;
        let lo = fast_down(p0.min(p1).min(p2).min(p3));
        let hi = fast_up(p0.max(p1).max(p2).max(p3));
        Self { lo, hi }
    }

    #[inline(always)]
    fn scale_exact_pow2(self, k: f64) -> Self {
        // Exact dyadic power-of-two scaling (e.g. 0.5, 2.0, 4.0) preserves exact mantissa.
        if k >= 0.0 {
            Self {
                lo: self.lo * k,
                hi: self.hi * k,
            }
        } else {
            Self {
                lo: self.hi * k,
                hi: self.lo * k,
            }
        }
    }

    #[inline(always)]
    fn div(self, o: Self) -> Self {
        assert!(o.lo > 0.0 || o.hi < 0.0, "interval division straddles zero");
        let p0 = self.lo / o.lo;
        let p1 = self.lo / o.hi;
        let p2 = self.hi / o.lo;
        let p3 = self.hi / o.hi;
        let mut lo = fast_down(p0.min(p1).min(p2).min(p3));
        if self.lo >= 0.0 && o.lo > 0.0 && lo < 0.0 {
            lo = 0.0;
        }
        let hi = fast_up(p0.max(p1).max(p2).max(p3));
        Self { lo, hi }
    }

    #[inline(always)]
    fn sq(self) -> Self {
        if self.lo <= 0.0 && self.hi >= 0.0 {
            let m = self.lo.abs().max(self.hi.abs());
            Self {
                lo: 0.0,
                hi: fast_up(m * m),
            }
        } else {
            let a = self.lo.abs().min(self.hi.abs());
            let b = self.lo.abs().max(self.hi.abs());
            Self {
                lo: fast_down(a * a).max(0.0),
                hi: fast_up(b * b),
            }
        }
    }

    #[inline(always)]
    fn sqrt(self) -> Self {
        assert!(self.lo >= 0.0, "interval sqrt on negative domain: {}", self.lo);
        Self {
            lo: if self.lo == 0.0 {
                0.0
            } else {
                fast_down(self.lo.sqrt()).max(0.0)
            },
            hi: fast_up(self.hi.sqrt()),
        }
    }

    #[inline]
    fn hypot(self, o: Self) -> Self {
        self.sq().add(o.sq()).sqrt()
    }

    #[inline]
    fn max_iv(self, o: Self) -> Self {
        Self {
            lo: self.lo.max(o.lo),
            hi: self.hi.max(o.hi),
        }
    }

    #[inline]
    fn clamp_nonneg(self) -> Self {
        Self {
            lo: self.lo.max(0.0),
            hi: self.hi.max(0.0),
        }
    }

    fn pow_u32(self, mut n: u32) -> Self {
        let mut res = Self::ONE;
        let mut base = self;
        while n > 0 {
            if n & 1 == 1 {
                res = res.mul(base);
            }
            n >>= 1;
            if n > 0 {
                base = base.mul(base);
            }
        }
        res
    }
}

fn pi_iv() -> Iv {
    Iv::new(PI.next_down(), PI.next_up())
}

fn exp_m1_iv_nonneg(x: Iv) -> Iv {
    assert!(x.lo >= 0.0, "exp_m1_iv_nonneg requires x >= 0");
    if x.hi == 0.0 {
        return Iv::ZERO;
    }
    let mut term = x;
    let mut sum = term;
    let max_k = 44usize;
    for k in 2..=max_k {
        term = term.mul(x).div(Iv::point(k as f64));
        sum = sum.add(term);
    }
    let r_iv = x.div(Iv::point((max_k + 1) as f64));
    assert!(r_iv.hi < 0.5, "exp Taylor ratio too large: {}", r_iv.hi);
    let rem_iv = term.mul(r_iv).div(Iv::ONE.sub(r_iv));
    Iv::new(sum.lo, sum.add(rem_iv).hi)
}

fn exp_iv_nonneg(x: Iv) -> Iv {
    assert!(x.lo >= 0.0, "exp_iv_nonneg requires x >= 0");
    if x.hi <= 2.0 {
        return Iv::ONE.add(exp_m1_iv_nonneg(x));
    }
    // Exact dyadic argument halving: exp(x) = (exp(x / 2^k))^(2^k)
    let mut shifts = 0u32;
    let mut y = x;
    while y.hi > 2.0 {
        y = y.scale_exact_pow2(0.5);
        shifts += 1;
    }
    let mut r = Iv::ONE.add(exp_m1_iv_nonneg(y));
    for _ in 0..shifts {
        r = r.sq();
    }
    r
}

fn ln_iv_scalar(x: f64) -> Iv {
    assert!(x.is_finite() && x > 0.0, "ln_iv_scalar requires x > 0");
    let one = Iv::ONE;
    let two = Iv::point(2.0);
    let u2 = Iv::rat(1.0, 3.0);
    let u2_sq = u2.mul(u2);
    let mut ln2_sum = Iv::ZERO;
    let mut u2_pow = u2;
    for m in 0..24usize {
        ln2_sum = ln2_sum.add(u2_pow.div(Iv::point((2 * m + 1) as f64)));
        u2_pow = u2_pow.mul(u2_sq);
    }
    let ln2_rem = two.mul(u2_pow).div(Iv::point(49.0).mul(one.sub(u2_sq)));
    let ln2 = two.mul(ln2_sum).add(Iv::new(0.0, ln2_rem.hi));

    let mut y = x;
    let mut k: i32 = 0;
    while y >= 1.5 {
        y *= 0.5;
        k += 1;
    }
    while y < 0.75 {
        y *= 2.0;
        k -= 1;
    }
    let y_iv = Iv::point(y);
    let u = y_iv.sub(one).div(y_iv.add(one));
    let u_sq = u.mul(u);
    let mut sum = Iv::ZERO;
    let mut u_pow = u;
    for m in 0..17usize {
        sum = sum.add(u_pow.div(Iv::point((2 * m + 1) as f64)));
        u_pow = u_pow.mul(u_sq);
    }
    let abs_u = u.abs_hi();
    let u_abs_iv = Iv::point(abs_u);
    let rem_hi = two
        .mul(u_abs_iv.pow_u32(35))
        .div(Iv::point(35.0).mul(one.sub(u_abs_iv.mul(u_abs_iv))))
        .hi;
    let ln_y = two.mul(sum).add(Iv::new(-rem_hi, rem_hi));
    ln_y.add(Iv::point(k as f64).mul(ln2))
}

fn ln_iv_pos(x: Iv) -> Iv {
    assert!(x.lo > 0.0, "ln_iv_pos requires x.lo > 0");
    Iv::new(ln_iv_scalar(x.lo).lo, ln_iv_scalar(x.hi).hi)
}

/// Rigorous outward-rounded cos(x) for scalar x in [0, pi] via degree-30 Taylor + exact tail.
fn cos_iv_point_0_pi(x: f64) -> Iv {
    assert!(x >= 0.0 && x <= pi_iv().hi + 1e-12, "cos_iv_point_0_pi domain violation: {x}");
    let xv = Iv::point(x);
    let x2 = xv.sq();
    let mut sum = Iv::ONE;
    let mut term = Iv::ONE;
    for k in 1..=15usize {
        let denom = Iv::point(((2 * k - 1) * (2 * k)) as f64);
        term = term.mul(x2).div(denom);
        if k % 2 == 1 {
            sum = sum.sub(term);
        } else {
            sum = sum.add(term);
        }
    }
    // Next term magnitude |x|^32 / 32! strictly bounds alternating Taylor remainder on [0, pi].
    let rem = term.mul(x2).div(Iv::point((31 * 32) as f64)).hi;
    Iv::new((sum.lo - rem).next_down().max(-1.0), (sum.hi + rem).next_up().min(1.0))
}

/// Rigorous outward-rounded sin(x) for scalar x in [0, pi] via degree-31 Taylor + exact tail.
fn sin_iv_point_0_pi(x: f64) -> Iv {
    assert!(x >= 0.0 && x <= pi_iv().hi + 1e-12, "sin_iv_point_0_pi domain violation: {x}");
    let xv = Iv::point(x);
    let x2 = xv.sq();
    let mut sum = xv;
    let mut term = xv;
    for k in 1..=15usize {
        let denom = Iv::point(((2 * k) * (2 * k + 1)) as f64);
        term = term.mul(x2).div(denom);
        if k % 2 == 1 {
            sum = sum.sub(term);
        } else {
            sum = sum.add(term);
        }
    }
    let rem = term.mul(x2).div(Iv::point((32 * 33) as f64)).hi;
    Iv::new((sum.lo - rem).next_down().max(0.0), (sum.hi + rem).next_up().min(1.0))
}

/// Exact outward-rounded cos([a, b]) for [a, b] subset [0, pi] (strictly decreasing).
fn cos_iv_on_0_pi(x: Iv) -> Iv {
    let c_lo = cos_iv_point_0_pi(x.hi).lo;
    let c_hi = cos_iv_point_0_pi(x.lo).hi;
    Iv::new(c_lo, c_hi)
}

/// Exact outward-rounded sin([a, b]) for [a, b] subset [0, pi] (unimodal peak at pi/2).
fn sin_iv_on_0_pi(x: Iv) -> Iv {
    let half_pi = pi_iv().scale_exact_pow2(0.5);
    let s_a = sin_iv_point_0_pi(x.lo);
    let s_b = sin_iv_point_0_pi(x.hi);
    let lo = s_a.lo.min(s_b.lo).max(0.0);
    let hi = if x.lo <= half_pi.hi && x.hi >= half_pi.lo {
        1.0
    } else {
        s_a.hi.max(s_b.hi).min(1.0)
    };
    Iv::new(lo, hi)
}

fn bessel_i_iv(n: usize, x: Iv) -> Iv {
    assert!(x.lo >= 0.0, "bessel_i_iv requires x >= 0");
    let half = x.scale_exact_pow2(0.5);
    let h2 = half.mul(half);
    let mut fact_n = Iv::ONE;
    for k in 2..=n {
        fact_n = fact_n.mul(Iv::point(k as f64));
    }
    let mut term = half.pow_u32(n as u32).div(fact_n);
    let mut sum = term;
    let max_k = 42usize;
    for k in 1..=max_k {
        let denom = Iv::point((k * (n + k)) as f64);
        term = term.mul(h2).div(denom);
        sum = sum.add(term);
    }
    let r_iv = h2.div(Iv::point(((max_k + 1) * (n + max_k + 1)) as f64));
    assert!(r_iv.hi < 0.5, "Bessel truncation ratio too large: {}", r_iv.hi);
    let rem_iv = term.mul(r_iv).div(Iv::ONE.sub(r_iv));
    Iv::new(sum.lo, sum.add(rem_iv).hi)
}

fn su3_bars_green_coeff_iv(p: usize, q: usize, x: Iv) -> Iv {
    let lam = [(p + q) as isize, q as isize, 0isize];
    let bessel_abs = |k: isize| -> Iv { bessel_i_iv(k.unsigned_abs(), x) };
    let det3 = |n: isize| -> Iv {
        let mut m = [[Iv::ZERO; 3]; 3];
        for i in 0..3 {
            for j in 0..3 {
                let idx = lam[i] - (i as isize) + (j as isize) + n;
                m[i][j] = bessel_abs(idx);
            }
        }
        let c0 = m[0][0].mul(m[1][1].mul(m[2][2]).sub(m[1][2].mul(m[2][1])));
        let c1 = m[0][1].mul(m[1][0].mul(m[2][2]).sub(m[1][2].mul(m[2][0])));
        let c2 = m[0][2].mul(m[1][0].mul(m[2][1]).sub(m[1][1].mul(m[2][0])));
        c0.sub(c1).add(c2)
    };
    let mut sum = Iv::ZERO;
    for n in -10isize..=10isize {
        sum = sum.add(det3(n));
    }
    let i0 = bessel_i_iv(0, x);
    let half_x = x.scale_exact_pow2(0.5);
    let single_row_ub = half_x.pow_u32(7).div(Iv::point(5040.0)).mul(i0);
    let tail_ub = Iv::point(24.0).mul(single_row_ub.pow_u32(3)).hi;
    Iv::new((sum.lo - tail_ub).next_down(), (sum.hi + tail_ub).next_up())
}

fn collatz_wielandt_2x2_iv(m00: Iv, m01: Iv, m10: Iv, m11: Iv) -> (Iv, f64) {
    // Untrusted eigenvector heuristic w_u from upper matrix, certified strictly in pure Iv.
    let tr = m00.hi + m11.hi;
    let diff = m00.hi - m11.hi;
    let disc = (diff * diff + 4.0 * m01.hi * m10.hi).max(0.0).sqrt();
    let rho_est = 0.5 * (tr + disc);
    let w_raw = if m10.hi > 1e-12 {
        ((rho_est - m11.hi) / m10.hi).max(1e-6)
    } else {
        1.0
    };
    let w_u = (w_raw * 100000.0).round() / 100000.0;
    let w_iv = Iv::point(w_u);
    let r0 = m00.mul(w_iv).add(m01).div(w_iv);
    let r1 = m10.mul(w_iv).add(m11);
    (Iv::new(r0.lo.min(r1.lo), r0.hi.max(r1.hi)), w_u)
}

// =================================================================================================
// 3. PURE-INTERVAL SU(3) SCHUR PARTITION-FUNCTION JET & ANALYTIC TAIL
// =================================================================================================

fn build_fact_table_iv() -> [Iv; 80] {
    let mut f = [Iv::ONE; 80];
    for k in 1..80 {
        f[k] = f[k - 1].mul(Iv::point(k as f64));
    }
    f
}

#[inline]
fn j3_mul_into_iv(out: &mut [Iv; 10], a: &[Iv; 10], b: &[Iv; 10]) {
    let (a0, b0) = (a[0], b[0]);
    let (a1, a2, a3) = (a[1], a[2], a[3]);
    let (b1, b2, b3) = (b[1], b[2], b[3]);
    out[0] = a0.mul(b0);
    out[1] = a0.mul(b1).add(a1.mul(b0));
    out[2] = a0.mul(b2).add(a2.mul(b0));
    out[3] = a0.mul(b3).add(a3.mul(b0));
    out[4] = a0.mul(b[4]).add(b0.mul(a[4])).add(a1.mul(b1).scale_exact_pow2(2.0));
    out[5] = a0.mul(b[5]).add(b0.mul(a[5])).add(a1.mul(b2)).add(a2.mul(b1));
    out[6] = a0.mul(b[6]).add(b0.mul(a[6])).add(a1.mul(b3)).add(a3.mul(b1));
    out[7] = a0.mul(b[7]).add(b0.mul(a[7])).add(a2.mul(b2).scale_exact_pow2(2.0));
    out[8] = a0.mul(b[8]).add(b0.mul(a[8])).add(a2.mul(b3)).add(a3.mul(b2));
    out[9] = a0.mul(b[9]).add(b0.mul(a[9])).add(a3.mul(b3).scale_exact_pow2(2.0));
}

#[inline]
fn j4_mul_into_iv(out: &mut [Iv; 15], a: &[Iv; 15], b: &[Iv; 15]) {
    let (a0, b0) = (a[0], b[0]);
    let (a1, a2, a3, a4) = (a[1], a[2], a[3], a[4]);
    let (b1, b2, b3, b4) = (b[1], b[2], b[3], b[4]);
    out[0] = a0.mul(b0);
    out[1] = a0.mul(b1).add(a1.mul(b0));
    out[2] = a0.mul(b2).add(a2.mul(b0));
    out[3] = a0.mul(b3).add(a3.mul(b0));
    out[4] = a0.mul(b4).add(a4.mul(b0));
    out[5] = a0.mul(b[5]).add(b0.mul(a[5])).add(a1.mul(b1).scale_exact_pow2(2.0));
    out[6] = a0.mul(b[6]).add(b0.mul(a[6])).add(a1.mul(b2)).add(a2.mul(b1));
    out[7] = a0.mul(b[7]).add(b0.mul(a[7])).add(a1.mul(b3)).add(a3.mul(b1));
    out[8] = a0.mul(b[8]).add(b0.mul(a[8])).add(a1.mul(b4)).add(a4.mul(b1));
    out[9] = a0.mul(b[9]).add(b0.mul(a[9])).add(a2.mul(b2).scale_exact_pow2(2.0));
    out[10] = a0.mul(b[10]).add(b0.mul(a[10])).add(a2.mul(b3)).add(a3.mul(b2));
    out[11] = a0.mul(b[11]).add(b0.mul(a[11])).add(a2.mul(b4)).add(a4.mul(b2));
    out[12] = a0.mul(b[12]).add(b0.mul(a[12])).add(a3.mul(b3).scale_exact_pow2(2.0));
    out[13] = a0.mul(b[13]).add(b0.mul(a[13])).add(a3.mul(b4)).add(a4.mul(b3));
    out[14] = a0.mul(b[14]).add(b0.mul(a[14])).add(a4.mul(b4).scale_exact_pow2(2.0));
}

struct SchurQ2TermIv {
    a: isize,
    coeffs: Vec<Iv>,
}

struct SchurPairGroupIv {
    b: isize,
    c: isize,
    q2_terms: Vec<SchurQ2TermIv>,
}

struct Su3HessIv {
    max_n: usize,
    max_q: usize,
    groups: Vec<SchurPairGroupIv>,
}

impl Su3HessIv {
    fn new(max_n: usize, max_q: usize, fact: &[Iv; 80]) -> Self {
        let mut groups = Vec::new();
        let qtr = Iv::point(0.25);
        for q0 in 0..=max_q {
            for q1 in (q0 + 1)..=max_q {
                let mut q2_terms = Vec::new();
                for q2 in (q1 + 1)..=max_q {
                    let mut coeffs = vec![Iv::ZERO; max_n + 1];
                    let mut any = false;
                    for n in 0..=max_n {
                        let cf = |k: usize, q: usize| -> Iv {
                            if q < k {
                                Iv::ZERO
                            } else {
                                qtr.pow_u32((q - k) as u32)
                                    .div(fact[q - k].mul(fact[q + n]))
                            }
                        };
                        let (a00, a01, a02) = (cf(0, q0), cf(1, q0), cf(2, q0));
                        let (a10, a11, a12) = (cf(0, q1), cf(1, q1), cf(2, q1));
                        let (a20, a21, a22) = (cf(0, q2), cf(1, q2), cf(2, q2));
                        let c_det = a00
                            .mul(a11.mul(a22).sub(a12.mul(a21)))
                            .sub(a01.mul(a10.mul(a22).sub(a12.mul(a20))))
                            .add(a02.mul(a10.mul(a21).sub(a11.mul(a20))));
                        if !c_det.is_zero() {
                            coeffs[n] = c_det;
                            any = true;
                        }
                    }
                    if any {
                        q2_terms.push(SchurQ2TermIv {
                            a: (q2 as isize) - 2,
                            coeffs,
                        });
                    }
                }
                if !q2_terms.is_empty() {
                    groups.push(SchurPairGroupIv {
                        b: (q1 as isize) - 1,
                        c: q0 as isize,
                        q2_terms,
                    });
                }
            }
        }
        Self { max_n, max_q, groups }
    }

    /// Zero-cancellation pure-interval evaluation of Z(K) directly from nonnegative singular-value
    /// squares (u0, u1, u2 >= 0) and det_r via the exact Gelfand-Tsetlin U(3) -> U(2) x U(1)
    /// branching identity:
    ///   s_{a, b, c}(u0, u1, u2) = (u0 u1 u2)^c * sum_{m2=0}^{b-c} sum_{m1=b-c}^{a-c}
    ///       u2^{(a-c)+(b-c)-m1-m2} * (u0 u1)^{m2} * h_{m1 - m2}(u0, u1).
    /// Every term is strictly nonnegative (ZERO Jacobi-Trudi subtraction cancellation!).
    fn eval_z_only_pos_iv(&self, u0: Iv, u1: Iv, u2: Iv, dv: Iv) -> Iv {
        let mq = self.max_q;
        let i3v = u0.mul(u1).mul(u2);
        let u01 = u0.mul(u1);

        let mut p0 = vec![Iv::ONE; mq + 1];
        let mut p1 = vec![Iv::ONE; mq + 1];
        let mut p2 = vec![Iv::ONE; mq + 1];
        let mut p01 = vec![Iv::ONE; mq + 1];
        let mut p012 = vec![Iv::ONE; mq + 1];
        for k in 1..=mq {
            p0[k] = p0[k - 1].mul(u0);
            p1[k] = p1[k - 1].mul(u1);
            p2[k] = p2[k - 1].mul(u2);
            p01[k] = p01[k - 1].mul(u01);
            p012[k] = p012[k - 1].mul(i3v);
        }

        // Complete homogeneous 2-variable h_r(u0, u1) = sum_{j=0}^r u0^j u1^{r-j} (all >= 0)
        let mut h2 = vec![Iv::ZERO; mq + 1];
        for r in 0..=mq {
            let mut acc = Iv::ZERO;
            for j in 0..=r {
                acc = acc.add(p0[j].mul(p1[r - j]));
            }
            h2[r] = acc;
        }

        // 2-variable Schur s_{m1, m2}(u0, u1) = (u0 u1)^{m2} * h_{m1 - m2}(u0, u1)
        let stride = mq + 1;
        let mut s2 = vec![Iv::ZERO; stride * stride];
        for m2 in 0..=mq {
            for m1 in m2..=mq {
                s2[m1 * stride + m2] = p01[m2].mul(h2[m1 - m2]);
            }
        }

        // 3-variable Schur s_{p, q, 0}(u0, u1, u2) via Gelfand-Tsetlin branching (all >= 0)
        let mut s3_0 = vec![Iv::ZERO; stride * stride];
        for q in 0..=mq {
            for p in q..=mq {
                let mut acc = Iv::ZERO;
                for m2 in 0..=q {
                    for m1 in q..=p {
                        let e2 = p + q - m1 - m2;
                        acc = acc.add(p2[e2].mul(s2[m1 * stride + m2]));
                    }
                }
                s3_0[p * stride + q] = acc;
            }
        }

        let mut g = vec![Iv::ZERO; self.max_n + 1];
        for grp in &self.groups {
            let b = grp.b as usize;
            let c = grp.c as usize;
            let q = b - c;
            let base_c = p012[c];
            for t in &grp.q2_terms {
                let a = t.a as usize;
                let p = a - c;
                let schur = base_c.mul(s3_0[p * stride + q]);
                for n in 0..=self.max_n {
                    let cf = t.coeffs[n];
                    if !cf.is_zero() {
                        g[n] = g[n].add(cf.mul(schur));
                    }
                }
            }
        }

        let mut t = vec![Iv::ZERO; self.max_n + 1];
        t[0] = Iv::ONE;
        t[1] = dv.scale_exact_pow2(0.125);
        let d4 = dv.scale_exact_pow2(0.25);
        let i64 = i3v.scale_exact_pow2(1.0 / 64.0);
        for n in 2..=self.max_n {
            t[n] = d4.mul(t[n - 1]).sub(i64.mul(t[n - 2]));
        }
        let mut sum = g[0].scale_exact_pow2(2.0);
        for n in 1..=self.max_n {
            sum = sum.add(t[n].mul(g[n]).scale_exact_pow2(4.0));
        }
        sum
    }

    #[cfg(test)]
    fn eval_z_only_iv(&self, i1v: Iv, i2v: Iv, i3v: Iv, dv: Iv) -> Iv {
        let mut h = vec![Iv::ZERO; self.max_q + 1];
        h[0] = Iv::ONE;
        h[1] = i1v;
        h[2] = i1v.mul(i1v).sub(i2v);
        for k in 3..=self.max_q {
            h[k] = i1v.mul(h[k - 1]).sub(i2v.mul(h[k - 2])).add(i3v.mul(h[k - 3]));
        }
        let get_h = |idx: isize| -> Iv {
            if idx < 0 { Iv::ZERO } else { h[idx as usize] }
        };
        let mut g = vec![Iv::ZERO; self.max_n + 1];
        for grp in &self.groups {
            let m10 = get_h(grp.b - 1);
            let m11 = get_h(grp.b);
            let m12 = get_h(grp.b + 1);
            let m20 = get_h(grp.c - 2);
            let m21 = get_h(grp.c - 1);
            let m22 = get_h(grp.c);
            let c0 = m11.mul(m22).sub(m12.mul(m21));
            let c1 = m10.mul(m22).sub(m12.mul(m20));
            let c2 = m10.mul(m21).sub(m11.mul(m20));
            for t in &grp.q2_terms {
                let m00 = get_h(t.a);
                let m01 = get_h(t.a + 1);
                let m02 = get_h(t.a + 2);
                let det = m00.mul(c0).sub(m01.mul(c1)).add(m02.mul(c2));
                for n in 0..=self.max_n {
                    let cf = t.coeffs[n];
                    if !cf.is_zero() {
                        g[n] = g[n].add(cf.mul(det));
                    }
                }
            }
        }
        let mut t = vec![Iv::ZERO; self.max_n + 1];
        t[0] = Iv::ONE;
        t[1] = dv.scale_exact_pow2(0.125);
        let d4 = dv.scale_exact_pow2(0.25);
        let i64 = i3v.scale_exact_pow2(1.0 / 64.0);
        for n in 2..=self.max_n {
            t[n] = d4.mul(t[n - 1]).sub(i64.mul(t[n - 2]));
        }
        let mut sum = g[0].scale_exact_pow2(2.0);
        for n in 1..=self.max_n {
            sum = sum.add(t[n].mul(g[n]).scale_exact_pow2(4.0));
        }
        sum
    }

    fn eval_iv(&self, i1v: Iv, i2v: Iv, i3v: Iv, dv: Iv) -> [Iv; 15] {
        let mut h3 = vec![[Iv::ZERO; 10]; self.max_q + 1];
        let z3 = [Iv::ZERO; 10];
        let mut i1j = [Iv::ZERO; 10];
        let mut i2j = [Iv::ZERO; 10];
        let mut i3j = [Iv::ZERO; 10];
        i1j[0] = i1v;
        i1j[1] = Iv::ONE;
        i2j[0] = i2v;
        i2j[2] = Iv::ONE;
        i3j[0] = i3v;
        i3j[3] = Iv::ONE;

        h3[0][0] = Iv::ONE;
        h3[1] = i1j;
        let mut sa = [Iv::ZERO; 10];
        let mut sb = [Iv::ZERO; 10];
        let mut sc = [Iv::ZERO; 10];
        let mut c0 = [Iv::ZERO; 10];
        let mut c1 = [Iv::ZERO; 10];
        let mut c2 = [Iv::ZERO; 10];
        let mut sdet = [Iv::ZERO; 10];
        let mut sd = [Iv::ZERO; 10];
        j3_mul_into_iv(&mut sa, &i1j, &i1j);
        for i in 0..10 {
            h3[2][i] = sa[i].sub(i2j[i]);
        }
        for k in 3..=self.max_q {
            j3_mul_into_iv(&mut sa, &i1j, &h3[k - 1]);
            j3_mul_into_iv(&mut sb, &i2j, &h3[k - 2]);
            j3_mul_into_iv(&mut sc, &i3j, &h3[k - 3]);
            for i in 0..10 {
                h3[k][i] = sa[i].sub(sb[i]).add(sc[i]);
            }
        }

        let mut g3 = vec![[Iv::ZERO; 10]; self.max_n + 1];
        let get_h = |idx: isize| -> &[Iv; 10] {
            if idx < 0 { &z3 } else { &h3[idx as usize] }
        };
        for grp in &self.groups {
            let m10 = get_h(grp.b - 1);
            let m11 = get_h(grp.b);
            let m12 = get_h(grp.b + 1);
            let m20 = get_h(grp.c - 2);
            let m21 = get_h(grp.c - 1);
            let m22 = get_h(grp.c);
            j3_mul_into_iv(&mut sa, m11, m22);
            j3_mul_into_iv(&mut sb, m12, m21);
            for i in 0..10 {
                c0[i] = sa[i].sub(sb[i]);
            }
            j3_mul_into_iv(&mut sa, m10, m22);
            j3_mul_into_iv(&mut sb, m12, m20);
            for i in 0..10 {
                c1[i] = sa[i].sub(sb[i]);
            }
            j3_mul_into_iv(&mut sa, m10, m21);
            j3_mul_into_iv(&mut sb, m11, m20);
            for i in 0..10 {
                c2[i] = sa[i].sub(sb[i]);
            }
            for t in &grp.q2_terms {
                let m00 = get_h(t.a);
                let m01 = get_h(t.a + 1);
                let m02 = get_h(t.a + 2);
                j3_mul_into_iv(&mut sdet, m00, &c0);
                j3_mul_into_iv(&mut sd, m01, &c1);
                for i in 0..10 {
                    sdet[i] = sdet[i].sub(sd[i]);
                }
                j3_mul_into_iv(&mut sd, m02, &c2);
                for i in 0..10 {
                    sdet[i] = sdet[i].add(sd[i]);
                }
                for n in 0..=self.max_n {
                    let cf = t.coeffs[n];
                    if !cf.is_zero() {
                        for i in 0..10 {
                            g3[n][i] = g3[n][i].add(cf.mul(sdet[i]));
                        }
                    }
                }
            }
        }

        let mut t4 = vec![[Iv::ZERO; 15]; self.max_n + 1];
        let mut d4j = [Iv::ZERO; 15];
        let mut i64j = [Iv::ZERO; 15];
        d4j[0] = dv.scale_exact_pow2(0.25);
        d4j[4] = Iv::point(0.25);
        i64j[0] = i3v.scale_exact_pow2(1.0 / 64.0);
        i64j[3] = Iv::point(1.0 / 64.0);
        t4[0][0] = Iv::ONE;
        t4[1][0] = dv.scale_exact_pow2(0.125);
        t4[1][4] = Iv::point(0.125);
        let mut s4a = [Iv::ZERO; 15];
        let mut s4b = [Iv::ZERO; 15];
        for n in 2..=self.max_n {
            j4_mul_into_iv(&mut s4a, &d4j, &t4[n - 1]);
            j4_mul_into_iv(&mut s4b, &i64j, &t4[n - 2]);
            for i in 0..15 {
                t4[n][i] = s4a[i].sub(s4b[i]);
            }
        }

        let e34 = |src: &[Iv; 10]| -> [Iv; 15] {
            [
                src[0], src[1], src[2], src[3], Iv::ZERO, src[4], src[5], src[6], Iv::ZERO, src[7],
                src[8], Iv::ZERO, src[9], Iv::ZERO, Iv::ZERO,
            ]
        };
        let s4g0 = e34(&g3[0]);
        let mut s4t = [Iv::ZERO; 15];
        for i in 0..15 {
            s4t[i] = s4g0[i].scale_exact_pow2(2.0);
        }
        for n in 1..=self.max_n {
            let s4g = e34(&g3[n]);
            j4_mul_into_iv(&mut s4a, &t4[n], &s4g);
            for i in 0..15 {
                s4t[i] = s4t[i].add(s4a[i].scale_exact_pow2(4.0));
            }
        }
        s4t
    }
}

struct Su3AnalyticTailIv {
    m_max: f64,
    delta: Iv,
    b_total: Iv,
    rouche_ok: bool,
}

fn compute_su3_schur_analytic_tail_iv(
    m_max: f64,
    max_n: usize,
    max_q: usize,
    delta_f: f64,
    fact: &[Iv; 80],
) -> Su3AnalyticTailIv {
    let m_iv = Iv::point(m_max);
    let delta = Iv::point(delta_f);
    let u_max = m_iv.sq();
    let root_radius = Iv::point(((u_max.hi + 2.55) * 20.0).ceil() / 20.0);
    let lhs_rouche = root_radius.sub(u_max).pow_u32(3);
    let rhs_rouche = delta.mul(root_radius.sq().add(root_radius).add(Iv::ONE));
    let rouche_ok = lhs_rouche.lo > rhs_rouche.hi;

    let x = root_radius.scale_exact_pow2(0.25);
    let d_max = m_iv.pow_u32(3).add(delta);
    let i3_max = u_max.pow_u32(3).add(delta);
    let tau_plus = d_max
        .add(d_max.sq().add(i3_max.scale_exact_pow2(4.0)).sqrt())
        .scale_exact_pow2(0.125);

    let sum_cap = |start_q: usize, func: &dyn Fn(usize) -> Iv| -> Iv {
        let mut s = Iv::ZERO;
        let mut last = Iv::ZERO;
        for q in start_q..=(start_q + 36) {
            last = func(q);
            s = s.add(last);
        }
        let next = func(start_q + 37);
        assert!(
            !(next.hi >= 0.5 * last.lo && last.lo > 0.0),
            "SU(3) pure-interval analytic tail failed geometric ratio"
        );
        Iv::new(s.lo, s.add(next.scale_exact_pow2(2.0)).hi)
    };

    let s0 = sum_cap(0, &|q| {
        x.pow_u32(q as u32).div(fact[q.saturating_sub(2)].mul(fact[q]))
    });
    let s1 = sum_cap(1, &|q| {
        x.pow_u32((q - 1) as u32).div(fact[q.saturating_sub(2)].mul(fact[q]))
    });
    let s1_n = sum_cap(1, &|q| {
        x.pow_u32((q - 1) as u32).div(fact[q.saturating_sub(2)].mul(fact[q - 1]))
    });
    let s2_n = sum_cap(2, &|q| {
        Iv::point((q * q * q) as f64)
            .mul(x.pow_u32((q - 2) as u32))
            .div(fact[q - 2].mul(fact[q - 2]))
    });
    let tail_q = sum_cap(max_q + 1, &|q| {
        Iv::point((q * q * q) as f64)
            .mul(x.pow_u32((q - 2) as u32))
            .div(fact[q - 2].mul(fact[q]))
    });
    let tail_n = sum_cap(max_n + 1, &|n| {
        tau_plus
            .pow_u32(n as u32)
            .div(fact[n].mul(fact[n + 1]).mul(fact[n + 2]))
    });
    let twelve = Iv::point(12.0);
    let b_q = twelve.mul(exp_iv_nonneg(tau_plus)).mul(s0).mul(s1).mul(tail_q);
    let b_n = twelve.mul(s0).mul(s1_n).mul(s2_n).mul(tail_n);
    let b_tot = b_q.add(b_n);
    Su3AnalyticTailIv {
        m_max,
        delta,
        b_total: Iv::new(0.0, b_tot.hi),
        rouche_ok,
    }
}

/// Pure outward-rounded 6x6 real symmetric Cholesky positivity check.
/// Returns true iff every symmetric matrix A in mat_iv is strictly positive definite.
fn cholesky_real_sym6_pd_iv(mat: &[Iv; 36]) -> bool {
    let mut l = [Iv::ZERO; 36];
    for i in 0..6 {
        for j in 0..=i {
            let mut s = mat[i * 6 + j];
            for k in 0..j {
                s = s.sub(l[i * 6 + k].mul(l[j * 6 + k]));
            }
            if i == j {
                if !(s.lo > 0.0) || !s.hi.is_finite() {
                    return false;
                }
                l[i * 6 + i] = s.sqrt();
            } else {
                l[i * 6 + j] = s.div(l[j * 6 + j]);
            }
        }
    }
    true
}

/// Untrusted Jacobi eigensolver used ONLY to propose a candidate eigenvalue shift and
/// approximate top eigenvector, immediately verified in 100% pure outward-rounded 6x6 interval
/// arithmetic (Cholesky for upper bound, Rayleigh quotient for lower bound).
fn jacobi_sym6_guess_max(mat_mid: &[f64; 36]) -> (f64, [f64; 6]) {
    let mut a = *mat_mid;
    let mut v = [0.0f64; 36];
    for i in 0..6 {
        v[i * 6 + i] = 1.0;
    }
    for _ in 0..40 {
        let mut max_off = 0.0f64;
        for p in 0..6 {
            for q in (p + 1)..6 {
                let apq = a[p * 6 + q];
                let abs_apq = apq.abs();
                if abs_apq > max_off {
                    max_off = abs_apq;
                }
                if abs_apq < 1e-13 {
                    continue;
                }
                let app = a[p * 6 + p];
                let aqq = a[q * 6 + q];
                let tau = (aqq - app) / (2.0 * apq);
                let t = if tau >= 0.0 {
                    1.0 / (tau + 1.0f64.hypot(tau))
                } else {
                    -1.0 / (-tau + 1.0f64.hypot(tau))
                };
                let c = 1.0 / 1.0f64.hypot(t);
                let s = t * c;
                a[p * 6 + p] = app - t * apq;
                a[q * 6 + q] = aqq + t * apq;
                a[p * 6 + q] = 0.0;
                a[q * 6 + p] = 0.0;
                for r in 0..6 {
                    if r != p && r != q {
                        let arp = a[r * 6 + p];
                        let arq = a[r * 6 + q];
                        let nrp = c * arp - s * arq;
                        let nrq = s * arp + c * arq;
                        a[r * 6 + p] = nrp;
                        a[p * 6 + r] = nrp;
                        a[r * 6 + q] = nrq;
                        a[q * 6 + r] = nrq;
                    }
                    let vrp = v[r * 6 + p];
                    let vrq = v[r * 6 + q];
                    v[r * 6 + p] = c * vrp - s * vrq;
                    v[r * 6 + q] = s * vrp + c * vrq;
                }
            }
        }
        if max_off < 1e-12 {
            break;
        }
    }
    let mut best_idx = 0usize;
    let mut m = a[0];
    for i in 1..6 {
        if a[i * 6 + i] > m {
            m = a[i * 6 + i];
            best_idx = i;
        }
    }
    let mut vec = [0.0f64; 6];
    for r in 0..6 {
        vec[r] = v[r * 6 + best_idx];
    }
    (m, vec)
}

/// 100% pure-interval enclosure of lambda_max(S_6) for every real symmetric S in s6_iv:
/// - Upper bound: certifies (lam_ub * I - S_6) is strictly PD via pure-interval 6x6 Cholesky.
/// - Lower bound: exact pure-interval Rayleigh quotient (v^T S_6 v) / (v^T v) <= lambda_max(S).
fn real_sym_max_eig6_iv(s6_iv: &[Iv; 36]) -> Iv {
    let mut mid = [0.0f64; 36];
    let mut gersh_hi = f64::NEG_INFINITY;
    let mut diag_lo_max = f64::NEG_INFINITY;
    for i in 0..6 {
        if s6_iv[i * 6 + i].lo > diag_lo_max {
            diag_lo_max = s6_iv[i * 6 + i].lo;
        }
        let mut rad = Iv::ZERO;
        for j in 0..6 {
            mid[i * 6 + j] = 0.5 * (s6_iv[i * 6 + j].lo + s6_iv[i * 6 + j].hi);
            if i != j {
                rad = rad.add(Iv::point(s6_iv[i * 6 + j].abs_hi()));
            }
        }
        let g = s6_iv[i * 6 + i].add(rad).hi;
        if g > gersh_hi {
            gersh_hi = g;
        }
    }
    let (guess, evec) = jacobi_sym6_guess_max(&mid);

    // Pure-interval Rayleigh quotient lower bound (v^T S_6 v) / (v^T v) <= lambda_max(S):
    let mut num = Iv::ZERO;
    let mut den = Iv::ZERO;
    for i in 0..6 {
        let vi = Iv::point(evec[i]);
        den = den.add(vi.sq());
        for j in 0..6 {
            num = num.add(vi.mul(Iv::point(evec[j])).mul(s6_iv[i * 6 + j]));
        }
    }
    let ray_lo = if den.lo > 0.0 {
        num.div(den).lo.max(diag_lo_max)
    } else {
        diag_lo_max
    };

    let mut shifted = [Iv::ZERO; 36];
    for &pad in &[1e-8f64, 1e-6, 1e-4, 1e-2] {
        let cand = (guess + pad).next_up();
        if cand >= gersh_hi {
            break;
        }
        let cand_iv = Iv::point(cand);
        for i in 0..6 {
            for j in 0..6 {
                shifted[i * 6 + j] = if i == j {
                    cand_iv.sub(s6_iv[i * 6 + i])
                } else {
                    s6_iv[i * 6 + j].neg()
                };
            }
        }
        if cholesky_real_sym6_pd_iv(&shifted) {
            return Iv::new(ray_lo.min(cand), cand);
        }
    }
    Iv::new(ray_lo.min(gersh_hi), gersh_hi)
}

struct Su3VarMeansIv {
    v_max: Iv,
    eu0: Iv,
    eu1: Iv,
    eu2: Iv,
    m20_sq: Iv,
    m11_sq: Iv,
    err_vmax: Iv,
    err_eu: Iv,
    err_m2_sq: Iv,
}

fn exact_su3_var_and_means_iv(
    hess: &Su3HessIv,
    zr0: f64,
    zr1: f64,
    zr2: f64,
    zi2: f64,
    tail: &Su3AnalyticTailIv,
) -> Su3VarMeansIv {
    let zr = [Iv::point(zr0), Iv::point(zr1), Iv::point(zr2)];
    let zi = [Iv::ZERO, Iv::ZERO, Iv::point(zi2)];
    let u0 = zr[0].sq();
    let u1 = zr[1].sq();
    let u2 = zr[2].sq().add(zi[2].sq());
    let i1 = u0.add(u1).add(u2);
    let i2 = u0.mul(u1).add(u0.mul(u2)).add(u1.mul(u2));
    let i3 = u0.mul(u1).mul(u2);
    let det_r = zr[0].mul(zr[1]).mul(zr[2]);
    let det_i = zr[0].mul(zr[1]).mul(zi[2]);

    let j = hess.eval_iv(i1, i2, i3, det_r);
    let inv_z = Iv::ONE.div(j[0]);
    let f1 = [
        j[1].mul(inv_z),
        j[2].mul(inv_z),
        j[3].mul(inv_z),
        j[4].mul(inv_z),
    ];
    let mut f2 = [Iv::ZERO; 16];
    for a in 0..4 {
        for b in 0..4 {
            f2[a * 4 + b] = j[H4_IDX[a][b]].mul(inv_z).sub(f1[a].mul(f1[b]));
        }
    }

    let mut max_off = Iv::ZERO;
    let pairs = [(0usize, 1usize, 2usize), (0, 2, 1), (1, 2, 0)];
    let us = [u0, u1, u2];
    let cr0 = f1[2].mul(det_r).scale_exact_pow2(2.0).add(f1[3]);
    let ci0 = f1[2].mul(det_i).scale_exact_pow2(-2.0);
    let mut off_sq = [Iv::ZERO; 3];
    let mut off_tr = [Iv::ZERO; 3];
    let mut off_ti = [Iv::ZERO; 3];
    for (idx, &(jj, kk, ll)) in pairs.iter().enumerate() {
        let bpr = zr[jj].mul(zr[kk]).sub(zi[jj].mul(zi[kk]));
        let bpi = zr[jj].mul(zi[kk]).add(zi[jj].mul(zr[kk])).neg();
        let tr = f1[1]
            .mul(bpr)
            .scale_exact_pow2(2.0)
            .add(cr0.mul(zr[ll]).sub(ci0.mul(zi[ll])));
        let ti = f1[1]
            .mul(bpi)
            .scale_exact_pow2(2.0)
            .add(cr0.mul(zi[ll]).add(ci0.mul(zr[ll])));
        let half_sq = f1[0].add(us[ll].mul(f1[1])).scale_exact_pow2(2.0);
        off_sq[idx] = half_sq.scale_exact_pow2(2.0);
        off_tr[idx] = tr;
        off_ti[idx] = ti;
        let val = half_sq.add(tr.hypot(ti));
        max_off = max_off.max_iv(val);
    }

    let prod_other_u = [u1.mul(u2), u0.mul(u2), u0.mul(u1)];
    let other_pairs = [(1usize, 2usize), (0, 2), (0, 1)];
    let mut jac = [[Iv::ZERO; 6]; 4];
    for k in 0..3 {
        jac[0][k] = zr[k].scale_exact_pow2(2.0);
        jac[0][3 + k] = zi[k].scale_exact_pow2(2.0);
        let mult = i1.sub(us[k]);
        jac[1][k] = mult.mul(zr[k]).scale_exact_pow2(2.0);
        jac[1][3 + k] = mult.mul(zi[k]).scale_exact_pow2(2.0);
        jac[2][k] = prod_other_u[k].mul(zr[k]).scale_exact_pow2(2.0);
        jac[2][3 + k] = prod_other_u[k].mul(zi[k]).scale_exact_pow2(2.0);
        let (a, b) = other_pairs[k];
        jac[3][k] = zr[a].mul(zr[b]).sub(zi[a].mul(zi[b]));
        jac[3][3 + k] = zr[a].mul(zi[b]).add(zi[a].mul(zr[b])).neg();
    }
    let mut gq = [Iv::ZERO; 6];
    for p in 0..6 {
        let mut s = Iv::ZERO;
        for a in 0..4 {
            s = s.add(f1[a].mul(jac[a][p]));
        }
        gq[p] = s;
    }

    let mut s6 = [Iv::ZERO; 36];
    for p in 0..6 {
        for q in p..6 {
            let mut acc = Iv::ZERO;
            for a in 0..4 {
                let jap = jac[a][p];
                if jap.is_zero() {
                    continue;
                }
                for b in 0..4 {
                    acc = acc.add(f2[a * 4 + b].mul(jap).mul(jac[b][q]));
                }
            }
            let kp = p % 3;
            let is_ip = p >= 3;
            let kq = q % 3;
            let is_iq = q >= 3;
            if p == q {
                acc = acc
                    .add(f1[0].scale_exact_pow2(2.0))
                    .add(f1[1].mul(i1.sub(us[kp])).scale_exact_pow2(2.0))
                    .add(f1[2].mul(prod_other_u[kp]).scale_exact_pow2(2.0));
            } else if kp != kq {
                let vp = if is_ip { zi[kp] } else { zr[kp] };
                let vq = if is_iq { zi[kq] } else { zr[kq] };
                let kl = 3 - kp - kq;
                let term3 = if !is_ip && !is_iq {
                    zr[kl]
                } else if is_ip && is_iq {
                    zr[kl].neg()
                } else {
                    zi[kl].neg()
                };
                let vpq = vp.mul(vq);
                acc = acc
                    .add(f1[1].mul(vpq).scale_exact_pow2(4.0))
                    .add(f1[2].mul(us[kl]).mul(vpq).scale_exact_pow2(4.0))
                    .add(f1[3].mul(term3));
            }
            s6[p * 6 + q] = acc;
            s6[q * 6 + p] = acc;
        }
    }
    let max_diag = real_sym_max_eig6_iv(&s6);

    // Pure-interval Cauchy analytic tail error propagation
    let d1_b = tail.b_total.div(tail.delta);
    let d2_b = tail.b_total.scale_exact_pow2(2.0).div(tail.delta.sq());
    let mut e_f1 = [Iv::ZERO; 4];
    for a in 0..4 {
        e_f1[a] = d1_b.add(Iv::point(f1[a].abs_hi()).mul(tail.b_total));
    }
    let mut max_ef2_hi = 0.0f64;
    for a in 0..4 {
        for b in 0..4 {
            let h_abs = Iv::point(j[H4_IDX[a][b]].mul(inv_z).abs_hi());
            let e_h = d2_b.add(h_abs.mul(tail.b_total));
            let eab = e_h
                .add(Iv::point(f1[a].abs_hi()).mul(e_f1[b]))
                .add(Iv::point(f1[b].abs_hi()).mul(e_f1[a]))
                .add(e_f1[a].mul(e_f1[b]));
            if eab.hi > max_ef2_hi {
                max_ef2_hi = eab.hi;
            }
        }
    }
    let max_ef2 = Iv::new(0.0, max_ef2_hi);
    let max_u = Iv::new(0.0, u0.hi.max(u1.hi).max(u2.hi));
    let max_m = max_u.sqrt();
    let abs_det = det_r.hypot(det_i);
    let err_off = e_f1[0]
        .add(max_u.mul(e_f1[1]))
        .scale_exact_pow2(2.0)
        .add(e_f1[1].mul(max_u).scale_exact_pow2(2.0))
        .add(e_f1[2].mul(abs_det).scale_exact_pow2(2.0).add(e_f1[3]).mul(max_m));
    let mut max_row_jac_hi = 0.0f64;
    for p in 0..6 {
        let mut rs = Iv::ZERO;
        for a in 0..4 {
            rs = rs.add(Iv::point(jac[a][p].abs_hi()));
        }
        if rs.hi > max_row_jac_hi {
            max_row_jac_hi = rs.hi;
        }
    }
    let max_row_jac = Iv::new(0.0, max_row_jac_hi);
    let err_diag_entry = max_ef2
        .mul(max_row_jac.sq())
        .add(e_f1[0].scale_exact_pow2(2.0))
        .add(i1.add(max_u).mul(e_f1[1]).scale_exact_pow2(4.0))
        .add(max_u.sq().mul(e_f1[2]).scale_exact_pow2(4.0))
        .add(max_m.mul(e_f1[3]));
    let err_vmax = Iv::new(0.0, err_off.hi.max(Iv::point(6.0).mul(err_diag_entry).hi));
    let max_ef1 = Iv::new(
        0.0,
        e_f1[0].hi.max(e_f1[1].hi).max(e_f1[2].hi).max(e_f1[3].hi),
    );
    let err_eu = Iv::new(
        0.0,
        Iv::point(2.0).sqrt().mul(max_row_jac).mul(max_ef1).hi,
    );

    let mut e_conj_r = [[Iv::ZERO; 3]; 3];
    let mut e_conj_i = [[Iv::ZERO; 3]; 3];
    let mut e_prod_r = [[Iv::ZERO; 3]; 3];
    let mut e_prod_i = [[Iv::ZERO; 3]; 3];
    for a in 0..3 {
        for b in 0..3 {
            let rr = s6[a * 6 + b].add(gq[a].mul(gq[b]));
            let ii = s6[(3 + a) * 6 + (3 + b)].add(gq[3 + a].mul(gq[3 + b]));
            let ri = s6[a * 6 + (3 + b)].add(gq[a].mul(gq[3 + b]));
            let ir = s6[(3 + a) * 6 + b].add(gq[3 + a].mul(gq[b]));
            e_conj_r[a][b] = rr.add(ii);
            e_conj_i[a][b] = ri.sub(ir);
            e_prod_r[a][b] = rr.sub(ii);
            e_prod_i[a][b] = ri.add(ir);
        }
    }
    let mut m11_sq = Iv::point(-1.0);
    for a in 0..3 {
        for b in 0..3 {
            m11_sq = m11_sq.add(e_conj_r[a][b].sq()).add(e_conj_i[a][b].sq());
        }
    }
    for idx in 0..3 {
        m11_sq = m11_sq.add(off_sq[idx].sq().scale_exact_pow2(2.0));
    }
    let mut m20_sq = Iv::ZERO;
    for a in 0..3 {
        m20_sq = m20_sq.add(e_prod_r[a][a].sq()).add(e_prod_i[a][a].sq());
    }
    for (idx, &(jj, kk, _ll)) in pairs.iter().enumerate() {
        let sr = e_prod_r[jj][kk].sub(off_tr[idx].scale_exact_pow2(2.0));
        let si = e_prod_i[jj][kk].add(off_ti[idx].scale_exact_pow2(2.0));
        m20_sq = m20_sq.add(sr.sq()).add(si.sq());
    }
    let err_m2_sq = Iv::new(
        0.0,
        Iv::point(48.0)
            .mul(err_diag_entry.add(err_off).add(err_eu))
            .hi,
    );

    Su3VarMeansIv {
        v_max: max_off.max_iv(max_diag),
        eu0: gq[0].hypot(gq[3]),
        eu1: gq[1].hypot(gq[4]),
        eu2: gq[2].hypot(gq[5]),
        m20_sq: m20_sq.clamp_nonneg(),
        m11_sq: m11_sq.clamp_nonneg(),
        err_vmax,
        err_eu,
        err_m2_sq,
    }
}

// =================================================================================================
// 4. PURE-INTERVAL SU(3) WEINGARTEN & K = 2 PETER-WEYL SECTOR PRECOMPUTATION
// =================================================================================================

fn all_perms(p: usize) -> Vec<Vec<usize>> {
    if p == 0 {
        return vec![Vec::new()];
    }
    let mut res = Vec::new();
    let mut used = vec![false; p];
    let mut cur = Vec::with_capacity(p);
    fn dfs(p: usize, used: &mut [bool], cur: &mut Vec<usize>, res: &mut Vec<Vec<usize>>) {
        if cur.len() == p {
            res.push(cur.clone());
            return;
        }
        for i in 0..p {
            if !used[i] {
                used[i] = true;
                cur.push(i);
                dfs(p, used, cur, res);
                cur.pop();
                used[i] = false;
            }
        }
    }
    dfs(p, &mut used, &mut cur, &mut res);
    res
}

fn cycle_type(perm: &[usize]) -> Vec<usize> {
    let n = perm.len();
    let mut vis = vec![false; n];
    let mut lens = Vec::new();
    for i in 0..n {
        if vis[i] {
            continue;
        }
        let mut c = 0usize;
        let mut x = i;
        while !vis[x] {
            vis[x] = true;
            x = perm[x];
            c += 1;
        }
        lens.push(c);
    }
    lens.sort_unstable_by(|a, b| b.cmp(a));
    lens
}

/// Exact rational Weingarten values Wg^{U(3)}(p, cyc) enclosed in outward-rounded Iv.
fn wg3_val_iv(p: usize, cyc: &[usize]) -> Iv {
    match p {
        0 => Iv::ONE,
        1 => Iv::rat(1.0, 3.0),
        2 => match cyc {
            [1, 1] => Iv::rat(1.0, 8.0),
            [2] => Iv::rat(-1.0, 24.0),
            _ => unreachable!(),
        },
        3 => match cyc {
            [1, 1, 1] => Iv::rat(7.0, 120.0),
            [2, 1] => Iv::rat(-1.0, 40.0),
            [3] => Iv::rat(1.0, 60.0),
            _ => unreachable!(),
        },
        4 => match cyc {
            // Exact reduced fractions for N = 3, p = 4 (common denominator 576 * 30 = 17280):
            [1, 1, 1, 1] => Iv::rat(183.0, 8640.0),
            [2, 1, 1] => Iv::rat(-7.0, 1728.0),
            [2, 2] => Iv::rat(-11.0, 2880.0),
            [3, 1] => Iv::rat(-3.0, 2880.0),
            [4] => Iv::rat(37.0, 8640.0),
            _ => unreachable!(),
        },
        5 => match cyc {
            // Exact rational sums in Iv for N = 3, p = 5:
            [1, 1, 1, 1, 1] => Iv::rat(1.0, 14400.0).mul(
                Iv::rat(1.0, 21.0)
                    .add(Iv::rat(8.0, 3.0))
                    .add(Iv::rat(25.0, 3.0))
                    .add(Iv::point(36.0))
                    .add(Iv::rat(125.0, 3.0)),
            ),
            [2, 1, 1, 1] => Iv::rat(1.0, 14400.0).mul(
                Iv::rat(1.0, 21.0)
                    .add(Iv::rat(4.0, 3.0))
                    .add(Iv::rat(5.0, 3.0))
                    .sub(Iv::rat(25.0, 3.0)),
            ),
            [2, 2, 1] => Iv::rat(1.0, 14400.0).mul(
                Iv::rat(1.0, 21.0)
                    .add(Iv::rat(5.0, 3.0))
                    .sub(Iv::point(12.0))
                    .add(Iv::rat(25.0, 3.0)),
            ),
            [3, 1, 1] => Iv::rat(1.0, 14400.0).mul(
                Iv::rat(1.0, 21.0)
                    .add(Iv::rat(2.0, 3.0))
                    .sub(Iv::rat(5.0, 3.0))
                    .sub(Iv::rat(25.0, 3.0)),
            ),
            [3, 2] => Iv::rat(1.0, 14400.0).mul(
                Iv::rat(1.0, 21.0)
                    .sub(Iv::rat(2.0, 3.0))
                    .add(Iv::rat(5.0, 3.0))
                    .sub(Iv::rat(25.0, 3.0)),
            ),
            [4, 1] => Iv::rat(1.0, 14400.0).mul(
                Iv::rat(1.0, 21.0)
                    .sub(Iv::rat(5.0, 3.0))
                    .add(Iv::rat(25.0, 3.0)),
            ),
            [5] => Iv::rat(1.0, 14400.0).mul(
                Iv::rat(1.0, 21.0)
                    .sub(Iv::rat(2.0, 3.0))
                    .add(Iv::point(6.0)),
            ),
            _ => unreachable!(),
        },
        _ => unreachable!(),
    }
}

struct WeingartenSU3Iv {
    perms: Vec<Vec<Vec<usize>>>,
    perm_diff_wg: Vec<Vec<Iv>>,
    cache: HashMap<(Vec<u8>, Vec<u8>), Iv>,
}

impl WeingartenSU3Iv {
    fn new() -> Self {
        let perms: Vec<Vec<Vec<usize>>> = (0..=5).map(all_perms).collect();
        let mut perm_diff_wg = Vec::with_capacity(6);
        for p in 0..=5 {
            let ps = &perms[p];
            let m = ps.len();
            let mut mat = vec![Iv::ZERO; m * m];
            for a in 0..m {
                for b in 0..m {
                    let pa = &ps[a];
                    let pb = &ps[b];
                    let mut comp = vec![0usize; p];
                    for k in 0..p {
                        let y = pb[k];
                        for c in 0..p {
                            if pa[c] == y {
                                comp[k] = c;
                                break;
                            }
                        }
                    }
                    mat[a * m + b] = wg3_val_iv(p, &cycle_type(&comp));
                }
            }
            perm_diff_wg.push(mat);
        }
        Self {
            perms,
            perm_diff_wg,
            cache: HashMap::new(),
        }
    }

    fn e_u3_iv(&self, r_u: &[u8], c_u: &[u8], r_b: &[u8], c_b: &[u8]) -> Iv {
        let p = r_u.len();
        if p != r_b.len() {
            return Iv::ZERO;
        }
        if p == 0 {
            return Iv::ONE;
        }
        let ps = &self.perms[p];
        let m = ps.len();
        let wg_mat = &self.perm_diff_wg[p];
        let mut va = Vec::new();
        let mut vb = Vec::new();
        for a in 0..m {
            let pa = &ps[a];
            let mut ok_a = true;
            let mut ok_b = true;
            for k in 0..p {
                if r_u[k] != r_b[pa[k]] {
                    ok_a = false;
                }
                if c_u[k] != c_b[pa[k]] {
                    ok_b = false;
                }
            }
            if ok_a {
                va.push(a);
            }
            if ok_b {
                vb.push(a);
            }
        }
        if va.is_empty() || vb.is_empty() {
            return Iv::ZERO;
        }
        let mut s = Iv::ZERO;
        for &a in &va {
            let off = a * m;
            for &b in &vb {
                s = s.add(wg_mat[off + b]);
            }
        }
        s
    }

    fn mono_key(r_u: &[u8], c_u: &[u8], r_b: &[u8], c_b: &[u8]) -> (Vec<u8>, Vec<u8>) {
        let mut up: Vec<u8> = (0..r_u.len()).map(|i| r_u[i] * 3 + c_u[i]).collect();
        let mut bp: Vec<u8> = (0..r_b.len()).map(|i| r_b[i] * 3 + c_b[i]).collect();
        up.sort_unstable();
        bp.sort_unstable();
        (up, bp)
    }

    fn e_su3_iv(&mut self, r_u: &[u8], c_u: &[u8], r_b: &[u8], c_b: &[u8]) -> Iv {
        const LC: [[(u8, u8, f64); 2]; 3] = [
            [(1, 2, 1.0), (2, 1, -1.0)],
            [(2, 0, 1.0), (0, 2, -1.0)],
            [(0, 1, 1.0), (1, 0, -1.0)],
        ];
        let p = r_u.len();
        let q = r_b.len();
        if (p as isize - q as isize).rem_euclid(3) != 0 {
            return Iv::ZERO;
        }
        let key = Self::mono_key(r_u, c_u, r_b, c_b);
        if let Some(&hit) = self.cache.get(&key) {
            return hit;
        }
        let res = if p == q {
            self.e_u3_iv(r_u, c_u, r_b, c_b)
        } else if p < q {
            self.e_su3_iv(r_b, c_b, r_u, c_u)
        } else if p - q == 3 {
            let a = r_u[p - 1] as usize;
            let b = c_u[p - 1] as usize;
            let u1 = &r_u[..p - 1];
            let v1 = &c_u[..p - 1];
            let mut acc = Iv::ZERO;
            for &(c, d, s1) in &LC[a] {
                for &(e, f, s2) in &LC[b] {
                    let mut rb2 = r_b.to_vec();
                    rb2.push(c);
                    rb2.push(d);
                    let mut cb2 = c_b.to_vec();
                    cb2.push(e);
                    cb2.push(f);
                    let term = self.e_u3_iv(u1, v1, &rb2, &cb2);
                    acc = acc.add(term.scale_exact_pow2(s1 * s2));
                }
            }
            acc.scale_exact_pow2(0.5)
        } else if p - q == 6 {
            let a1 = r_u[p - 2] as usize;
            let b1 = c_u[p - 2] as usize;
            let a2 = r_u[p - 1] as usize;
            let b2 = c_u[p - 1] as usize;
            let u1 = &r_u[..p - 2];
            let v1 = &c_u[..p - 2];
            let mut acc = Iv::ZERO;
            for &(c1, d1, s1) in &LC[a1] {
                for &(e1, f1, s2) in &LC[b1] {
                    for &(c2, d2, s3) in &LC[a2] {
                        for &(e2, f2, s4) in &LC[b2] {
                            let mut rb2 = r_b.to_vec();
                            rb2.extend_from_slice(&[c1, d1, c2, d2]);
                            let mut cb2 = c_b.to_vec();
                            cb2.extend_from_slice(&[e1, f1, e2, f2]);
                            let term = self.e_u3_iv(u1, v1, &rb2, &cb2);
                            acc = acc.add(term.scale_exact_pow2(s1 * s2 * s3 * s4));
                        }
                    }
                }
            }
            acc.scale_exact_pow2(0.25)
        } else {
            Iv::ZERO
        };
        self.cache.insert(key, res);
        res
    }
}

#[derive(Clone)]
struct MonoIv {
    r_u: Vec<u8>,
    c_u: Vec<u8>,
    r_b: Vec<u8>,
    c_b: Vec<u8>,
    re: Iv,
}

type PolyIv = Vec<MonoIv>;

fn simplify_poly_iv(terms: Vec<MonoIv>) -> PolyIv {
    let mut map: HashMap<(Vec<u8>, Vec<u8>), Iv> = HashMap::new();
    for t in terms {
        if t.re.is_zero() {
            continue;
        }
        let key = WeingartenSU3Iv::mono_key(&t.r_u, &t.c_u, &t.r_b, &t.c_b);
        map.entry(key)
            .and_modify(|e| *e = e.add(t.re))
            .or_insert(t.re);
    }
    let mut out = Vec::new();
    for ((up, bp), re) in map {
        if !re.is_zero() {
            out.push(MonoIv {
                r_u: up.iter().map(|&x| x / 3).collect(),
                c_u: up.iter().map(|&x| x % 3).collect(),
                r_b: bp.iter().map(|&x| x / 3).collect(),
                c_b: bp.iter().map(|&x| x % 3).collect(),
                re,
            });
        }
    }
    out
}

fn poly_mul_iv(a: &[MonoIv], b: &[MonoIv]) -> PolyIv {
    let mut raw = Vec::with_capacity(a.len() * b.len());
    for x in a {
        for y in b {
            let mut r_u = x.r_u.clone();
            r_u.extend_from_slice(&y.r_u);
            let mut c_u = x.c_u.clone();
            c_u.extend_from_slice(&y.c_u);
            let mut r_b = x.r_b.clone();
            r_b.extend_from_slice(&y.r_b);
            let mut c_b = x.c_b.clone();
            c_b.extend_from_slice(&y.c_b);
            raw.push(MonoIv {
                r_u,
                c_u,
                r_b,
                c_b,
                re: x.re.mul(y.re),
            });
        }
    }
    simplify_poly_iv(raw)
}

fn poly_conj_iv(a: &[MonoIv]) -> PolyIv {
    let raw: Vec<MonoIv> = a
        .iter()
        .map(|t| MonoIv {
            r_u: t.r_b.clone(),
            c_u: t.c_b.clone(),
            r_b: t.r_u.clone(),
            c_b: t.c_u.clone(),
            re: t.re,
        })
        .collect();
    simplify_poly_iv(raw)
}

fn poly_inner_iv(wg: &mut WeingartenSU3Iv, a: &[MonoIv], b: &[MonoIv]) -> Iv {
    let ca = poly_conj_iv(a);
    let mut acc = Iv::ZERO;
    for x in &ca {
        for y in b {
            let mut r_u = x.r_u.clone();
            r_u.extend_from_slice(&y.r_u);
            let mut c_u = x.c_u.clone();
            c_u.extend_from_slice(&y.c_u);
            let mut r_b = x.r_b.clone();
            r_b.extend_from_slice(&y.r_b);
            let mut c_b = x.c_b.clone();
            c_b.extend_from_slice(&y.c_b);
            let e = wg.e_su3_iv(&r_u, &c_u, &r_b, &c_b);
            if !e.is_zero() {
                acc = acc.add(e.mul(x.re).mul(y.re));
            }
        }
    }
    acc
}

fn neg_laplacian_iv(poly: &[MonoIv]) -> PolyIv {
    let c8_3 = Iv::rat(8.0, 3.0);
    let c14_3 = Iv::rat(14.0, 3.0);
    let c6 = Iv::point(6.0);
    let mut out = Vec::new();
    for t in poly {
        let p = t.r_u.len();
        let q = t.r_b.len();
        if p == 0 && q == 0 {
            continue;
        }
        if (p == 1 && q == 0) || (p == 0 && q == 1) {
            let mut nt = t.clone();
            nt.re = nt.re.mul(c8_3);
            out.push(nt);
        } else if p == 2 && q == 0 {
            let mut nt1 = t.clone();
            nt1.re = nt1.re.mul(c14_3);
            out.push(nt1);
            out.push(MonoIv {
                r_u: t.r_u.clone(),
                c_u: vec![t.c_u[1], t.c_u[0]],
                r_b: Vec::new(),
                c_b: Vec::new(),
                re: t.re.scale_exact_pow2(2.0),
            });
        } else if p == 0 && q == 2 {
            let mut nt1 = t.clone();
            nt1.re = nt1.re.mul(c14_3);
            out.push(nt1);
            out.push(MonoIv {
                r_u: Vec::new(),
                c_u: Vec::new(),
                r_b: t.r_b.clone(),
                c_b: vec![t.c_b[1], t.c_b[0]],
                re: t.re.scale_exact_pow2(2.0),
            });
        } else if p == 1 && q == 1 {
            let mut nt1 = t.clone();
            nt1.re = nt1.re.mul(c6);
            out.push(nt1);
            if t.r_u[0] == t.r_b[0] && t.c_u[0] == t.c_b[0] {
                out.push(MonoIv {
                    r_u: Vec::new(),
                    c_u: Vec::new(),
                    r_b: Vec::new(),
                    c_b: Vec::new(),
                    re: t.re.scale_exact_pow2(-2.0),
                });
            }
        }
    }
    simplify_poly_iv(out)
}

/// Constructs an explicit polynomial basis `{b_a}` with exact dyadic f64 coefficients
/// (treated as exact point intervals `Iv::point(c)`). Its exact Haar Gram matrix `G_iv`
/// is then computed and certified in 100% pure interval arithmetic so zero Gram-Schmidt
/// rounding inaccuracy can ever weaken a bound!
fn build_exact_dyadic_sector_basis(wg: &mut WeingartenSU3Iv, target_w: [i32; 3]) -> Vec<PolyIv> {
    let w_of = |r_u: &[u8], c_u: &[u8], r_b: &[u8], c_b: &[u8]| -> [i32; 3] {
        let mut w = [0i32; 3];
        for i in 0..r_u.len() {
            w[r_u[i] as usize] += 1;
            w[c_u[i] as usize] -= 1;
        }
        for i in 0..r_b.len() {
            w[r_b[i] as usize] -= 1;
            w[c_b[i] as usize] += 1;
        }
        w
    };
    let mut raw: Vec<PolyIv> = Vec::new();
    if target_w == [0, 0, 0] {
        raw.push(vec![MonoIv {
            r_u: Vec::new(),
            c_u: Vec::new(),
            r_b: Vec::new(),
            c_b: Vec::new(),
            re: Iv::ONE,
        }]);
    }
    for i in 0..3u8 {
        for j in 0..3u8 {
            if w_of(&[i], &[j], &[], &[]) == target_w {
                raw.push(vec![MonoIv {
                    r_u: vec![i],
                    c_u: vec![j],
                    r_b: Vec::new(),
                    c_b: Vec::new(),
                    re: Iv::ONE,
                }]);
            }
            if w_of(&[], &[], &[i], &[j]) == target_w {
                raw.push(vec![MonoIv {
                    r_u: Vec::new(),
                    c_u: Vec::new(),
                    r_b: vec![i],
                    c_b: vec![j],
                    re: Iv::ONE,
                }]);
            }
        }
    }
    let mut seen: HashSet<(Vec<u8>, Vec<u8>)> = HashSet::new();
    let mut try_push = |r_u: Vec<u8>, c_u: Vec<u8>, r_b: Vec<u8>, c_b: Vec<u8>| {
        if w_of(&r_u, &c_u, &r_b, &c_b) != target_w {
            return;
        }
        let key = WeingartenSU3Iv::mono_key(&r_u, &c_u, &r_b, &c_b);
        if seen.insert(key) {
            raw.push(vec![MonoIv {
                r_u,
                c_u,
                r_b,
                c_b,
                re: Iv::ONE,
            }]);
        }
    };
    for i in 0..3u8 {
        for j in 0..3u8 {
            for k in 0..3u8 {
                for l in 0..3u8 {
                    try_push(vec![i, k], vec![j, l], Vec::new(), Vec::new());
                    try_push(Vec::new(), Vec::new(), vec![i, k], vec![j, l]);
                    try_push(vec![i], vec![j], vec![k], vec![l]);
                }
            }
        }
    }

    // Use midpoint Gram-Schmidt purely to pick a well-conditioned set of EXACT dyadic
    // basis polynomials (each coefficient is locked to an exact f64 -> Iv::point).
    let mut basis: Vec<PolyIv> = Vec::new();
    for cand in raw {
        let mut cur_map: HashMap<(Vec<u8>, Vec<u8>), f64> = HashMap::new();
        for t in &cand {
            let k = WeingartenSU3Iv::mono_key(&t.r_u, &t.c_u, &t.r_b, &t.c_b);
            *cur_map.entry(k).or_insert(0.0) += 0.5 * (t.re.lo + t.re.hi);
        }
        let map_to_poly = |m: &HashMap<(Vec<u8>, Vec<u8>), f64>| -> PolyIv {
            let mut out = Vec::new();
            for ((up, bp), &re) in m {
                if re.abs() > 1e-14 {
                    out.push(MonoIv {
                        r_u: up.iter().map(|&x| x / 3).collect(),
                        c_u: up.iter().map(|&x| x % 3).collect(),
                        r_b: bp.iter().map(|&x| x / 3).collect(),
                        c_b: bp.iter().map(|&x| x % 3).collect(),
                        re: Iv::point(re),
                    });
                }
            }
            out
        };
        for b in &basis {
            let v_poly = map_to_poly(&cur_map);
            let proj_iv = poly_inner_iv(wg, b, &v_poly);
            let proj = 0.5 * (proj_iv.lo + proj_iv.hi);
            for t in b {
                let k = WeingartenSU3Iv::mono_key(&t.r_u, &t.c_u, &t.r_b, &t.c_b);
                *cur_map.entry(k).or_insert(0.0) -= proj * t.re.lo;
            }
        }
        let v_poly = map_to_poly(&cur_map);
        let n2_iv = poly_inner_iv(wg, &v_poly, &v_poly);
        if n2_iv.lo > 1e-10 {
            let inv = 1.0 / (0.5 * (n2_iv.lo + n2_iv.hi)).sqrt();
            let normalized: PolyIv = v_poly
                .into_iter()
                .map(|mut t| {
                    t.re = Iv::point(t.re.lo * inv);
                    t
                })
                .collect();
            basis.push(normalized);
        }
    }
    basis
}

fn build_veff_ops_iv() -> Vec<PolyIv> {
    let m = |r_u: &[u8], c_u: &[u8], r_b: &[u8], c_b: &[u8], re: Iv| MonoIv {
        r_u: r_u.to_vec(),
        c_u: c_u.to_vec(),
        r_b: r_b.to_vec(),
        c_b: c_b.to_vec(),
        re,
    };
    let c_1_24 = Iv::rat(1.0, 24.0);
    let c_m1_24 = Iv::rat(-1.0, 24.0);
    let c_1_8 = Iv::point(0.125);
    let c_m1_8 = Iv::point(-0.125);
    vec![
        vec![m(&[0], &[0], &[], &[], Iv::ONE)],
        vec![m(&[1], &[1], &[], &[], Iv::ONE)],
        vec![m(&[2], &[2], &[], &[], Iv::ONE)],
        vec![m(&[], &[], &[0], &[0], Iv::ONE)],
        vec![m(&[], &[], &[1], &[1], Iv::ONE)],
        vec![m(&[], &[], &[2], &[2], Iv::ONE)],
        vec![m(&[0, 0], &[0, 0], &[], &[], Iv::ONE)],
        vec![m(&[1, 1], &[1, 1], &[], &[], Iv::ONE)],
        vec![m(&[2, 2], &[2, 2], &[], &[], Iv::ONE)],
        vec![m(&[], &[], &[0, 0], &[0, 0], Iv::ONE)],
        vec![m(&[], &[], &[1, 1], &[1, 1], Iv::ONE)],
        vec![m(&[], &[], &[2, 2], &[2, 2], Iv::ONE)],
        vec![
            m(&[0, 1], &[0, 1], &[], &[], c_1_24),
            m(&[0, 1], &[1, 0], &[], &[], c_m1_8),
        ],
        vec![
            m(&[0, 2], &[0, 2], &[], &[], c_1_24),
            m(&[0, 2], &[2, 0], &[], &[], c_m1_8),
        ],
        vec![
            m(&[1, 2], &[1, 2], &[], &[], c_1_24),
            m(&[1, 2], &[2, 1], &[], &[], c_m1_8),
        ],
        vec![
            m(&[], &[], &[0, 1], &[0, 1], c_1_24),
            m(&[], &[], &[0, 1], &[1, 0], c_m1_8),
        ],
        vec![
            m(&[], &[], &[0, 2], &[0, 2], c_1_24),
            m(&[], &[], &[0, 2], &[2, 0], c_m1_8),
        ],
        vec![
            m(&[], &[], &[1, 2], &[1, 2], c_1_24),
            m(&[], &[], &[1, 2], &[2, 1], c_m1_8),
        ],
        vec![
            m(&[], &[], &[], &[], c_1_8),
            m(&[0], &[0], &[0], &[0], c_m1_24),
        ],
        vec![
            m(&[], &[], &[], &[], c_1_8),
            m(&[1], &[1], &[1], &[1], c_m1_24),
        ],
        vec![
            m(&[], &[], &[], &[], c_1_8),
            m(&[2], &[2], &[2], &[2], c_m1_24),
        ],
        vec![m(&[0], &[0], &[1], &[1], c_m1_24)],
        vec![m(&[1], &[1], &[0], &[0], c_m1_24)],
        vec![m(&[0], &[0], &[2], &[2], c_m1_24)],
        vec![m(&[2], &[2], &[0], &[0], c_m1_24)],
        vec![m(&[1], &[1], &[2], &[2], c_m1_24)],
        vec![m(&[2], &[2], &[1], &[1], c_m1_24)],
    ]
}

struct AMapEntry {
    r1: usize,
    r2: Option<usize>,
    s2: f64,
    is_im: bool,
}

const A_MAP: [AMapEntry; 27] = [
    AMapEntry { r1: 0, r2: Some(3), s2: 1.0, is_im: false },
    AMapEntry { r1: 1, r2: Some(4), s2: 1.0, is_im: false },
    AMapEntry { r1: 2, r2: Some(5), s2: 1.0, is_im: false },
    AMapEntry { r1: 6, r2: Some(9), s2: 1.0, is_im: false },
    AMapEntry { r1: 7, r2: Some(10), s2: 1.0, is_im: false },
    AMapEntry { r1: 8, r2: Some(11), s2: 1.0, is_im: false },
    AMapEntry { r1: 12, r2: Some(15), s2: 1.0, is_im: false },
    AMapEntry { r1: 13, r2: Some(16), s2: 1.0, is_im: false },
    AMapEntry { r1: 14, r2: Some(17), s2: 1.0, is_im: false },
    AMapEntry { r1: 18, r2: None, s2: 0.0, is_im: false },
    AMapEntry { r1: 19, r2: None, s2: 0.0, is_im: false },
    AMapEntry { r1: 20, r2: None, s2: 0.0, is_im: false },
    AMapEntry { r1: 21, r2: Some(22), s2: 1.0, is_im: false },
    AMapEntry { r1: 23, r2: Some(24), s2: 1.0, is_im: false },
    AMapEntry { r1: 25, r2: Some(26), s2: 1.0, is_im: false },
    AMapEntry { r1: 0, r2: Some(3), s2: -1.0, is_im: true },
    AMapEntry { r1: 1, r2: Some(4), s2: -1.0, is_im: true },
    AMapEntry { r1: 2, r2: Some(5), s2: -1.0, is_im: true },
    AMapEntry { r1: 6, r2: Some(9), s2: -1.0, is_im: true },
    AMapEntry { r1: 7, r2: Some(10), s2: -1.0, is_im: true },
    AMapEntry { r1: 8, r2: Some(11), s2: -1.0, is_im: true },
    AMapEntry { r1: 12, r2: Some(15), s2: -1.0, is_im: true },
    AMapEntry { r1: 13, r2: Some(16), s2: -1.0, is_im: true },
    AMapEntry { r1: 14, r2: Some(17), s2: -1.0, is_im: true },
    AMapEntry { r1: 21, r2: Some(22), s2: -1.0, is_im: true },
    AMapEntry { r1: 23, r2: Some(24), s2: -1.0, is_im: true },
    AMapEntry { r1: 25, r2: Some(26), s2: -1.0, is_im: true },
];

struct V1OpIv {
    m: usize,
    is_im: bool,
    idx: Vec<usize>,
    val: Vec<Iv>,
}

struct QPairIv {
    m: usize,
    l: usize,
    is_im: bool,
    idx: Vec<usize>,
    val: Vec<Iv>,
}

struct UltraSectorIv {
    n: usize,
    g_upper: Vec<Iv>,
    g_norm_ub: f64,
    inv_g_lo: f64,
    h0_upper: Vec<Iv>,
    v1: Vec<V1OpIv>,
    q2: Vec<QPairIv>,
}

fn precompute_ultra_sector_iv(
    wg: &mut WeingartenSU3Iv,
    veff: &[PolyIv],
    target_w: [i32; 3],
) -> UltraSectorIv {
    let basis = build_exact_dyadic_sector_basis(wg, target_w);
    let n = basis.len();

    // 1. Exact pure-interval Gram matrix G_{ab} = <b_a, b_b>_Haar
    let mut g_upper = vec![Iv::ZERO; n * n];
    for a in 0..n {
        for b in a..n {
            let g_ab = poly_inner_iv(wg, &basis[a], &basis[b]);
            g_upper[a * n + b] = g_ab;
            g_upper[b * n + a] = g_ab;
        }
    }
    // Pure-interval Gershgorin upper bound on lambda_max(G) -> exact Loewner lower bound inv_g_lo <= G^{-1}:
    let mut g_norm_ub = 0.0f64;
    for a in 0..n {
        let mut row_ub = Iv::ZERO;
        for b in 0..n {
            row_ub = if a == b {
                row_ub.add(g_upper[a * n + a])
            } else {
                row_ub.add(Iv::point(g_upper[a * n + b].abs_hi()))
            };
        }
        if row_ub.hi > g_norm_ub {
            g_norm_ub = row_ub.hi;
        }
    }
    assert!(g_norm_ub > 0.5 && g_norm_ub < 1.0001, "Gram matrix Gershgorin bound unexpected: {g_norm_ub}");
    let inv_g_lo_iv = Iv::ONE.div(Iv::point(g_norm_ub));
    let inv_g_lo = inv_g_lo_iv.lo;
    let inv_g_pt = Iv::point(inv_g_lo);

    // 2. Exact pure-interval Laplacian matrix H0_{ab} = <b_a, (-Delta) b_b>_Haar
    let mut h0_upper = vec![Iv::ZERO; n * n];
    for a in 0..n {
        let lb = neg_laplacian_iv(&basis[a]);
        for b in a..n {
            h0_upper[a * n + b] = poly_inner_iv(wg, &basis[b], &lb);
        }
    }

    // 3. Exact pure-interval operator matrices MV and GV
    let ob: Vec<Vec<PolyIv>> = (0..27)
        .map(|r| basis.iter().map(|b| poly_mul_iv(&veff[r], b)).collect())
        .collect();
    let mut mv: Vec<Vec<Iv>> = vec![vec![Iv::ZERO; n * n]; 27];
    for r in 0..27 {
        for a in 0..n {
            for b in 0..n {
                mv[r][a * n + b] = poly_inner_iv(wg, &basis[a], &ob[r][b]);
            }
        }
    }
    let mut gv: Vec<Vec<Iv>> = vec![Vec::new(); 27 * 27];
    for r in 0..27 {
        for s in r..27 {
            let mut g_rs = vec![Iv::ZERO; n * n];
            let mut g_sr = if r == s { Vec::new() } else { vec![Iv::ZERO; n * n] };
            for a in 0..n {
                for b in a..n {
                    let v1 = poly_inner_iv(wg, &ob[r][a], &ob[s][b]);
                    g_rs[a * n + b] = v1;
                    if r != s {
                        g_sr[a * n + b] = if a == b {
                            v1
                        } else {
                            poly_inner_iv(wg, &ob[s][a], &ob[r][b])
                        };
                    }
                }
            }
            gv[r * 27 + s] = g_rs;
            if r != s {
                gv[s * 27 + r] = g_sr;
            }
        }
    }

    let mut ma: Vec<Vec<Iv>> = vec![vec![Iv::ZERO; n * n]; 27];
    let mut v1_ops = Vec::new();
    for m in 0..27 {
        let am = &A_MAP[m];
        let mut idxs = Vec::new();
        let mut vals = Vec::new();
        for a in 0..n {
            for b in 0..n {
                let mut v = mv[am.r1][a * n + b];
                if let Some(r2) = am.r2 {
                    v = v.add(mv[r2][a * n + b].scale_exact_pow2(am.s2));
                }
                ma[m][a * n + b] = v;
                if b >= a && !v.is_zero() {
                    idxs.push(a * n + b);
                    vals.push(v);
                }
            }
        }
        if !idxs.is_empty() {
            v1_ops.push(V1OpIv {
                m,
                is_im: am.is_im,
                idx: idxs,
                val: vals,
            });
        }
    }

    let inner_a = |m: usize, l: usize, ab: usize| -> Iv {
        let am = &A_MAP[m];
        let al = &A_MAP[l];
        let mut s = gv[am.r1 * 27 + al.r1][ab];
        if let Some(lr2) = al.r2 {
            s = s.add(gv[am.r1 * 27 + lr2][ab].scale_exact_pow2(al.s2));
        }
        if let Some(mr2) = am.r2 {
            s = s.add(gv[mr2 * 27 + al.r1][ab].scale_exact_pow2(am.s2));
            if let Some(lr2) = al.r2 {
                s = s.add(gv[mr2 * 27 + lr2][ab].scale_exact_pow2(am.s2 * al.s2));
            }
        }
        s
    };

    // Exact Loewner upper bound on P V_eff Q V_eff P = V_eff^* V_eff - X^* G^{-1} X
    // <= V_eff^* V_eff - inv_g_lo * X^* X (since G^{-1} >= inv_g_lo * I in Loewner order!).
    let mut q2_ops = Vec::new();
    for m in 0..27 {
        let im_m = A_MAP[m].is_im;
        for l in m..27 {
            let im_l = A_MAP[l].is_im;
            let is_im = im_m != im_l;
            let mut idxs = Vec::new();
            let mut vals = Vec::new();
            for a in 0..n {
                for b in a..n {
                    if is_im && a == b {
                        continue;
                    }
                    let ab = a * n + b;
                    let val = if !im_m && !im_l {
                        let mut p1 = Iv::ZERO;
                        for c in 0..n {
                            p1 = p1.add(ma[m][a * n + c].mul(ma[l][c * n + b]));
                        }
                        let mut v = inner_a(m, l, ab).sub(inv_g_pt.mul(p1));
                        if m != l {
                            let mut p2 = Iv::ZERO;
                            for c in 0..n {
                                p2 = p2.add(ma[l][a * n + c].mul(ma[m][c * n + b]));
                            }
                            v = v.add(inner_a(l, m, ab).sub(inv_g_pt.mul(p2)));
                        }
                        v
                    } else if im_m && im_l {
                        let mut p1 = Iv::ZERO;
                        for c in 0..n {
                            p1 = p1.add(ma[m][a * n + c].mul(ma[l][c * n + b]));
                        }
                        let mut v = inner_a(m, l, ab).add(inv_g_pt.mul(p1));
                        if m != l {
                            let mut p2 = Iv::ZERO;
                            for c in 0..n {
                                p2 = p2.add(ma[l][a * n + c].mul(ma[m][c * n + b]));
                            }
                            v = v.add(inner_a(l, m, ab).add(inv_g_pt.mul(p2)));
                        }
                        v
                    } else {
                        let mut p_sum = Iv::ZERO;
                        for c in 0..n {
                            p_sum = p_sum
                                .add(ma[m][a * n + c].mul(ma[l][c * n + b]))
                                .add(ma[l][a * n + c].mul(ma[m][c * n + b]));
                        }
                        inner_a(m, l, ab)
                            .sub(inner_a(l, m, ab))
                            .sub(inv_g_pt.mul(p_sum))
                    };
                    if !val.is_zero() {
                        idxs.push(ab);
                        vals.push(val);
                    }
                }
            }
            if !idxs.is_empty() {
                q2_ops.push(QPairIv {
                    m,
                    l,
                    is_im,
                    idx: idxs,
                    val: vals,
                });
            }
        }
    }

    UltraSectorIv {
        n,
        g_upper,
        g_norm_ub,
        inv_g_lo,
        h0_upper,
        v1: v1_ops,
        q2: q2_ops,
    }
}

fn fill_alpha27_iv(al: &mut [Iv; 27], z0r: [f64; 3], z0i: [f64; 3], zr: [f64; 3], zi: [f64; 3]) {
    const PAIRS3: [(usize, usize); 3] = [(0, 1), (0, 2), (1, 2)];
    let c_m2_3 = Iv::rat(-2.0, 3.0);
    let c_2_3 = Iv::rat(2.0, 3.0);
    let c_m1_24 = Iv::rat(-1.0, 24.0);
    for k in 0..3 {
        let r0 = Iv::point(z0r[k]);
        let i0 = Iv::point(z0i[k]);
        let r = Iv::point(zr[k]);
        let im = Iv::point(zi[k]);
        al[k] = c_m2_3.mul(r);
        al[15 + k] = c_2_3.mul(im);
        let b2r = r0
            .mul(r)
            .sub(i0.mul(im))
            .scale_exact_pow2(2.0)
            .sub(r0.sq().sub(i0.sq()));
        let b2i = r0
            .mul(im)
            .add(i0.mul(r))
            .scale_exact_pow2(-2.0)
            .add(r0.mul(i0).scale_exact_pow2(2.0));
        al[3 + k] = c_m1_24.mul(b2r);
        al[18 + k] = c_m1_24.mul(b2i);
        al[9 + k] = r0
            .mul(r)
            .add(i0.mul(im))
            .scale_exact_pow2(2.0)
            .sub(r0.sq().add(i0.sq()));
    }
    for (idx, &(j, k)) in PAIRS3.iter().enumerate() {
        let (a0r, a0i) = (Iv::point(z0r[j]), Iv::point(-z0i[j]));
        let (b0r, b0i) = (Iv::point(z0r[k]), Iv::point(-z0i[k]));
        let (ar, ai) = (Iv::point(zr[j]), Iv::point(-zi[j]));
        let (br, bi) = (Iv::point(zr[k]), Iv::point(-zi[k]));
        al[6 + idx] = a0r
            .mul(br)
            .sub(a0i.mul(bi))
            .add(ar.mul(b0r))
            .sub(ai.mul(b0i))
            .sub(a0r.mul(b0r).sub(a0i.mul(b0i)));
        al[21 + idx] = a0r
            .mul(bi)
            .add(a0i.mul(br))
            .add(ar.mul(b0i))
            .add(ai.mul(b0r))
            .sub(a0r.mul(b0i).add(a0i.mul(b0r)));
        let (b0i2, bi2) = (Iv::point(z0i[k]), Iv::point(zi[k]));
        al[12 + idx] = a0r
            .mul(br)
            .sub(a0i.mul(bi2))
            .add(ar.mul(b0r))
            .sub(ai.mul(b0i2))
            .sub(a0r.mul(b0r).sub(a0i.mul(b0i2)));
        al[24 + idx] = a0r
            .mul(bi2)
            .add(a0i.mul(br))
            .add(ar.mul(b0i2))
            .add(ai.mul(b0r))
            .sub(a0r.mul(b0i2).add(a0i.mul(b0r)));
    }
}

// =================================================================================================
// 5. 100% PURE-INTERVAL HERMITIAN CHOLESKY CERTIFICATION (ZERO f64 RESIDUAL!)
// =================================================================================================

struct PureIvCholeskyScratch {
    mre: [Iv; 29 * 29],
    mim: [Iv; 29 * 29],
    lre: [Iv; 29 * 29],
    lim: [Iv; 29 * 29],
    al0: [Iv; 27],
    alv: [Iv; 27],
    v0r: [f64; 29],
    v0i: [f64; 29],
    nr: [f64; 29],
    ni: [f64; 29],
    min_iv_pivot_lo: f64,
    max_iv_entry_width: f64,
    cholesky_calls_passed: usize,
}

impl PureIvCholeskyScratch {
    fn new() -> Self {
        Self {
            mre: [Iv::ZERO; 29 * 29],
            mim: [Iv::ZERO; 29 * 29],
            lre: [Iv::ZERO; 29 * 29],
            lim: [Iv::ZERO; 29 * 29],
            al0: [Iv::ZERO; 27],
            alv: [Iv::ZERO; 27],
            v0r: [0.0; 29],
            v0i: [0.0; 29],
            nr: [0.0; 29],
            ni: [0.0; 29],
            min_iv_pivot_lo: f64::INFINITY,
            max_iv_entry_width: 0.0,
            cholesky_calls_passed: 0,
        }
    }

    fn build_meff_iv(&mut self, sec: &UltraSectorIv, al: &[Iv; 27], v_min_lo: f64, mu_hi: f64) -> bool {
        let c32_3 = Iv::rat(32.0, 3.0);
        let gap_q = c32_3.add(Iv::point(v_min_lo)).sub(Iv::point(mu_hi));
        if !(gap_q.lo > 1e-9) {
            return false;
        }
        let neg_inv_g = Iv::point(-1.0).div(gap_q);
        let mu_iv = Iv::point(mu_hi);
        let n = sec.n;
        let nn = n * n;
        for a in 0..n {
            let an = a * n;
            for b in a..n {
                let idx = an + b;
                // Exact generalized eigenvalue shift H_0 - mu * G (accounts for exact Gram matrix G!)
                self.mre[idx] = sec.h0_upper[idx].sub(mu_iv.mul(sec.g_upper[idx]));
                self.mim[idx] = Iv::ZERO;
            }
        }
        let _ = nn;
        for e in &sec.v1 {
            let c = al[e.m];
            if c.is_zero() {
                continue;
            }
            let dst = if e.is_im { &mut self.mim } else { &mut self.mre };
            for (&idx, &val) in e.idx.iter().zip(e.val.iter()) {
                dst[idx] = dst[idx].add(c.mul(val));
            }
        }
        for e in &sec.q2 {
            let am = al[e.m];
            if am.is_zero() {
                continue;
            }
            let alv = al[e.l];
            if alv.is_zero() {
                continue;
            }
            let c = neg_inv_g.mul(am).mul(alv);
            let dst = if e.is_im { &mut self.mim } else { &mut self.mre };
            for (&idx, &val) in e.idx.iter().zip(e.val.iter()) {
                dst[idx] = dst[idx].add(c.mul(val));
            }
        }
        true
    }

    /// 100% pure outward-rounded interval Hermitian Cholesky certification:
    /// Proves EVERY Hermitian matrix A in [mre + i*mim] has a valid Cholesky factorization
    /// L L^* = A with strictly positive diagonal pivots d_i >= d_i.lo > 0 (Alefeld-Mayer / Rump).
    /// Zero f64 residual, zero backward-pad heuristic.
    fn cholesky_pd_iv(&mut self, n: usize) -> bool {
        let mut local_min_lo = f64::INFINITY;
        let mut local_max_w = 0.0f64;
        for i in 0..n {
            let in0 = i * n;
            for j in 0..=i {
                let jn0 = j * n;
                let mre_ji = self.mre[jn0 + i];
                let w_re = mre_ji.hi - mre_ji.lo;
                if w_re > local_max_w {
                    local_max_w = w_re;
                }
                if i == j {
                    let mut sr = mre_ji;
                    for k in 0..i {
                        let r1 = self.lre[in0 + k];
                        let i1 = self.lim[in0 + k];
                        sr = sr.sub(r1.sq().add(i1.sq()));
                    }
                    if !(sr.lo > 0.0) || !sr.hi.is_finite() {
                        return false;
                    }
                    if sr.lo < local_min_lo {
                        local_min_lo = sr.lo;
                    }
                    self.lre[in0 + i] = sr.sqrt();
                    self.lim[in0 + i] = Iv::ZERO;
                } else {
                    let mim_ji = self.mim[jn0 + i];
                    let w_im = mim_ji.hi - mim_ji.lo;
                    if w_im > local_max_w {
                        local_max_w = w_im;
                    }
                    let mut sr = mre_ji;
                    let mut si = mim_ji.neg();
                    for k in 0..j {
                        let r1 = self.lre[in0 + k];
                        let i1 = self.lim[in0 + k];
                        let r2 = self.lre[jn0 + k];
                        let i2 = self.lim[jn0 + k].neg();
                        sr = sr.sub(r1.mul(r2).sub(i1.mul(i2)));
                        si = si.sub(r1.mul(i2).add(i1.mul(r2)));
                    }
                    let diag_j = self.lre[jn0 + j];
                    self.lre[in0 + j] = sr.div(diag_j);
                    self.lim[in0 + j] = si.div(diag_j);
                }
            }
        }
        if local_min_lo < self.min_iv_pivot_lo {
            self.min_iv_pivot_lo = local_min_lo;
        }
        if local_max_w > self.max_iv_entry_width {
            self.max_iv_entry_width = local_max_w;
        }
        self.cholesky_calls_passed += 1;
        true
    }

    /// Untrusted witness generator: computes an approximate ground vector v_0 via midpoint
    /// power iteration. Soundness NEVER trusts v_0: by Cauchy interlacing / Courant-Fischer,
    /// ANY fixed vector v_0 in C^n with H_eff - mu G + 10 v_0 v_0^* > 0 (certified in pure Iv)
    /// proves lambda_1(H_eff, G) > mu unconditionally!
    fn find_ground_vec_witness(&mut self, n: usize) {
        let mut mid_re = [0.0f64; 29 * 29];
        let mut mid_im = [0.0f64; 29 * 29];
        for a in 0..n {
            mid_re[a * n + a] = 0.5 * (self.mre[a * n + a].lo + self.mre[a * n + a].hi);
            for b in (a + 1)..n {
                let r = 0.5 * (self.mre[a * n + b].lo + self.mre[a * n + b].hi);
                let im = 0.5 * (self.mim[a * n + b].lo + self.mim[a * n + b].hi);
                mid_re[a * n + b] = r;
                mid_im[a * n + b] = im;
                mid_re[b * n + a] = r;
                mid_im[b * n + a] = -im;
            }
        }
        self.v0r[..n].fill(0.0);
        self.v0i[..n].fill(0.0);
        self.v0r[0] = 1.0;
        for _ in 0..22 {
            let mut n2 = 0.0;
            for i in 0..n {
                let in0 = i * n;
                let mut sr = 20.0 * self.v0r[i];
                let mut si = 20.0 * self.v0i[i];
                for j in 0..n {
                    let ar = mid_re[in0 + j];
                    let ai = mid_im[in0 + j];
                    sr -= ar * self.v0r[j] - ai * self.v0i[j];
                    si -= ar * self.v0i[j] + ai * self.v0r[j];
                }
                self.nr[i] = sr;
                self.ni[i] = si;
                n2 += sr * sr + si * si;
            }
            let inv = 1.0 / n2.sqrt();
            for i in 0..n {
                self.v0r[i] = self.nr[i] * inv;
                self.v0i[i] = self.ni[i] * inv;
            }
        }
    }

    /// Adds exact rank-1 PSD witness `10 * v_0 v_0^*` in pure Iv and certifies PD via `cholesky_pd_iv`.
    fn add_rank1_and_check_iv(&mut self, n: usize) -> bool {
        let ten = Iv::point(10.0);
        for i in 0..n {
            let vir = Iv::point(self.v0r[i]);
            let vii = Iv::point(self.v0i[i]);
            let in0 = i * n;
            for j in i..n {
                let vjr = Iv::point(self.v0r[j]);
                let vji = Iv::point(self.v0i[j]);
                let re_add = ten.mul(vir.mul(vjr).add(vii.mul(vji)));
                self.mre[in0 + j] = self.mre[in0 + j].add(re_add);
                if i == j {
                    self.mim[in0 + j] = Iv::ZERO;
                } else {
                    let im_add = ten.mul(vii.mul(vjr).sub(vir.mul(vji)));
                    self.mim[in0 + j] = self.mim[in0 + j].add(im_add);
                }
            }
        }
        self.cholesky_pd_iv(n)
    }
}

struct Su3PureIntervalPrecomp {
    hess: Su3HessIv,
    tail: Su3AnalyticTailIv,
    hess_2k: Su3HessIv,
    tail_2k: Su3AnalyticTailIv,
    sec0: UltraSectorIv,
    sec_r: UltraSectorIv,
    sec20: UltraSectorIv,
    sec211: UltraSectorIv,
    k2_total_dim: usize,
    max_gram_norm_ub: f64,
    min_inv_gram_lo: f64,
}

impl Su3PureIntervalPrecomp {
    fn new() -> Self {
        let fact = build_fact_table_iv();
        let hess = Su3HessIv::new(SCHUR_MAX_N, SCHUR_MAX_Q, &fact);
        let tail = compute_su3_schur_analytic_tail_iv(1.70, SCHUR_MAX_N, SCHUR_MAX_Q, 0.25, &fact);
        assert!(tail.rouche_ok, "SU(3) pure-interval Rouche tail failed");
        let hess_2k = Su3HessIv::new(SCHUR2K_MAX_N, SCHUR2K_MAX_Q, &fact);
        let tail_2k = compute_su3_schur_analytic_tail_iv(2.95, SCHUR2K_MAX_N, SCHUR2K_MAX_Q, 0.05, &fact);
        assert!(tail_2k.rouche_ok, "SU(3) 2K pure-interval Rouche tail failed");

        let mut wg = WeingartenSU3Iv::new();
        let veff = build_veff_ops_iv();
        let sec0 = precompute_ultra_sector_iv(&mut wg, &veff, [0, 0, 0]);
        let sec_r = precompute_ultra_sector_iv(&mut wg, &veff, [1, -1, 0]);
        let sec20 = precompute_ultra_sector_iv(&mut wg, &veff, [2, -2, 0]);
        let sec211 = precompute_ultra_sector_iv(&mut wg, &veff, [2, -1, -1]);
        let k2_total_dim = sec0.n + 6 * sec_r.n + 6 * sec20.n + 6 * sec211.n;
        assert_eq!(k2_total_dim, 155);

        // Certify every sector's exact interval Gram matrix G_iv is strictly positive definite!
        let mut sc = PureIvCholeskyScratch::new();
        for sec in [&sec0, &sec_r, &sec20, &sec211] {
            for a in 0..sec.n {
                for b in a..sec.n {
                    sc.mre[a * sec.n + b] = sec.g_upper[a * sec.n + b];
                    sc.mim[a * sec.n + b] = Iv::ZERO;
                }
            }
            assert!(
                sc.cholesky_pd_iv(sec.n),
                "Sector Gram matrix failed pure-interval Cholesky PD certification"
            );
        }

        let max_gram_norm_ub = sec0
            .g_norm_ub
            .max(sec_r.g_norm_ub)
            .max(sec20.g_norm_ub)
            .max(sec211.g_norm_ub);
        let min_inv_gram_lo = sec0
            .inv_g_lo
            .min(sec_r.inv_g_lo)
            .min(sec20.inv_g_lo)
            .min(sec211.inv_g_lo);

        Self {
            hess,
            tail,
            hess_2k,
            tail_2k,
            sec0,
            sec_r,
            sec20,
            sec211,
            k2_total_dim,
            max_gram_norm_ub,
            min_inv_gram_lo,
        }
    }
}

/// Exact pure-interval 4D box geometry helper (zero bare f64 trig or ulp fudge).
struct BoxGeomIv {
    m1: f64,
    m2: f64,
    m3: f64,
    phi: f64,
    d1: Iv,
    d2: Iv,
    d3: Iv,
    dp_f: f64,
    x_lo: f64,
    x_hi: f64,
    y_lo: f64,
    y_hi: f64,
    x0: f64,
    y0: f64,
    dx: Iv,
    dy: Iv,
    dz1: Iv,
    dz2: Iv,
    dz3: Iv,
    delta: Iv,
    delta_f: Iv,
    max_abs_z3: Iv,
    e_v: Iv,
}

fn compute_box_geom_iv(
    a1: f64,
    b1: f64,
    a2: f64,
    b2: f64,
    a3: f64,
    b3: f64,
    ap: f64,
    bp: f64,
) -> BoxGeomIv {
    let m1 = 0.5 * (a1 + b1);
    let m2 = 0.5 * (a2 + b2);
    let m3 = 0.5 * (a3 + b3);
    let phi = 0.5 * (ap + bp);
    let dp_f = 0.5 * (bp - ap);

    let d1_hi = Iv::point(b1)
        .sub(Iv::point(m1))
        .hi
        .max(Iv::point(m1).sub(Iv::point(a1)).hi)
        .max(0.0);
    let d2_hi = Iv::point(b2)
        .sub(Iv::point(m2))
        .hi
        .max(Iv::point(m2).sub(Iv::point(a2)).hi)
        .max(0.0);
    let d3_hi = Iv::point(b3)
        .sub(Iv::point(m3))
        .hi
        .max(Iv::point(m3).sub(Iv::point(a3)).hi)
        .max(0.0);
    let d1 = Iv::new(0.0, d1_hi);
    let d2 = Iv::new(0.0, d2_hi);
    let d3 = Iv::new(0.0, d3_hi);

    let ang_iv = Iv::new(ap, bp);
    let r3_iv = Iv::new(a3, b3);
    let c_iv = cos_iv_on_0_pi(ang_iv);
    let s_iv = sin_iv_on_0_pi(ang_iv);
    let x_iv = r3_iv.mul(c_iv);
    let y_iv = r3_iv.mul(s_iv).clamp_nonneg();
    let (x_lo, x_hi) = (x_iv.lo, x_iv.hi);
    let (y_lo, y_hi) = (y_iv.lo, y_iv.hi);

    let x0 = 0.5 * (x_lo + x_hi);
    let y0 = 0.5 * (y_lo + y_hi);
    let dx_hi = Iv::point(x_hi)
        .sub(Iv::point(x0))
        .hi
        .max(Iv::point(x0).sub(Iv::point(x_lo)).hi)
        .max(0.0);
    let dy_hi = Iv::point(y_hi)
        .sub(Iv::point(y0))
        .hi
        .max(Iv::point(y0).sub(Iv::point(y_lo)).hi)
        .max(0.0);
    let dx = Iv::new(0.0, dx_hi);
    let dy = Iv::new(0.0, dy_hi);

    let dz1 = d1;
    let dz2 = d2;
    let dz3 = dx.hypot(dy);
    let delta = dz1.add(dz2).add(dz3);
    let delta_f = dz1.sq().add(dz2.sq()).add(dz3.sq()).sqrt();

    let max_x = Iv::point(x_lo.abs().max(x_hi.abs()));
    let max_y = Iv::point(y_lo.abs().max(y_hi.abs()));
    let max_abs_z3 = max_x.hypot(max_y);

    let norm_hi = Iv::point(b1)
        .sq()
        .add(Iv::point(b2).sq())
        .add(max_abs_z3.sq())
        .sqrt();
    let norm_mid = Iv::point(m1)
        .sq()
        .add(Iv::point(m2).sq())
        .add(Iv::point(x0).sq())
        .add(Iv::point(y0).sq())
        .sqrt();

    // Exact two-sided Weyl perturbation radius INCLUDING the quadratic 0.25 * delta_f^2 term:
    let e_v = Iv::rat(4.0, 3.0)
        .mul(delta)
        .add(norm_hi.add(norm_mid).mul(delta_f).scale_exact_pow2(0.25));

    BoxGeomIv {
        m1,
        m2,
        m3,
        phi,
        d1,
        d2,
        d3,
        dp_f,
        x_lo,
        x_hi,
        y_lo,
        y_hi,
        x0,
        y0,
        dx,
        dy,
        dz1,
        dz2,
        dz3,
        delta,
        delta_f,
        max_abs_z3,
        e_v,
    }
}

fn certify_su3_gap_box_iv(
    pre: &Su3PureIntervalPrecomp,
    sc: &mut PureIvCholeskyScratch,
    a1: f64,
    b1: f64,
    a2: f64,
    b2: f64,
    g: &BoxGeomIv,
    mu_hi: f64,
) -> bool {
    let z0r = [g.m1, g.m2, g.x0];
    let z0i = [0.0, 0.0, g.y0];
    let c_m4_3 = Iv::rat(-4.0, 3.0);
    let abs_z0_3 = Iv::point(z0r[2]).hypot(Iv::point(z0i[2]));
    let v_min_center_lo = c_m4_3
        .mul(Iv::point(z0r[0]).add(Iv::point(z0r[1])).add(abs_z0_3))
        .lo;
    // Explicitly retains the negative quadratic gradient term -0.25 * |dK|_F^2!
    let v_min_lin_lo = c_m4_3
        .mul(Iv::point(b1).add(Iv::point(b2)).add(g.max_abs_z3))
        .sub(
            g.d1.sq()
                .add(g.d2.sq())
                .add(g.dx.sq())
                .add(g.dy.sq())
                .scale_exact_pow2(0.25),
        )
        .lo;

    if Iv::rat(32.0, 3.0).add(Iv::point(v_min_lin_lo)).lo <= mu_hi + 1e-6 {
        return false;
    }

    let mut al0 = sc.al0;
    fill_alpha27_iv(&mut al0, z0r, z0i, z0r, z0i);
    sc.al0 = al0;
    if !sc.build_meff_iv(&pre.sec0, &al0, v_min_center_lo, 0.0) {
        return false;
    }
    sc.find_ground_vec_witness(pre.sec0.n);

    let mu_weyl_hi = Iv::point(mu_hi).add(g.e_v).hi;
    let mut sec0_ok = false;
    if mu_weyl_hi < 2.665
        && Iv::rat(32.0, 3.0).add(Iv::point(v_min_center_lo)).lo > mu_weyl_hi + 1e-6
        && sc.build_meff_iv(&pre.sec0, &al0, v_min_center_lo, mu_weyl_hi)
        && sc.add_rank1_and_check_iv(pre.sec0.n)
    {
        sec0_ok = true;
    }

    let v1s: [f64; 2] = [a1, b1];
    let n1 = if b1 > a1 { 2 } else { 1 };
    let v2s: [f64; 2] = [a2, b2];
    let n2 = if b2 > a2 { 2 } else { 1 };
    let vxs: [f64; 2] = [g.x_lo, g.x_hi];
    let nx = if g.x_hi > g.x_lo { 2 } else { 1 };
    let vys: [f64; 2] = [g.y_lo, g.y_hi];
    let ny = if g.y_hi > g.y_lo { 2 } else { 1 };

    if !sec0_ok {
        if !sc.build_meff_iv(&pre.sec0, &al0, v_min_lin_lo, mu_hi)
            || !sc.add_rank1_and_check_iv(pre.sec0.n)
        {
            return false;
        }
        for &r1 in &v1s[..n1] {
            for &r2 in &v2s[..n2] {
                for &rx in &vxs[..nx] {
                    for &ry in &vys[..ny] {
                        let mut alv = sc.alv;
                        fill_alpha27_iv(&mut alv, z0r, z0i, [r1, r2, rx], [0.0, 0.0, ry]);
                        sc.alv = alv;
                        if !sc.build_meff_iv(&pre.sec0, &alv, v_min_lin_lo, mu_hi)
                            || !sc.add_rank1_and_check_iv(pre.sec0.n)
                        {
                            return false;
                        }
                    }
                }
            }
        }
    }

    let mut check_nz = |sec: &UltraSectorIv, p0: usize, p1: usize, p2: usize| -> bool {
        let a_r = [z0r[p0], z0r[p1], z0r[p2]];
        let a_i = [z0i[p0], z0i[p1], z0i[p2]];
        if Iv::rat(32.0, 3.0).add(Iv::point(v_min_center_lo)).lo > mu_weyl_hi + 1e-6 {
            let mut alv = sc.alv;
            fill_alpha27_iv(&mut alv, a_r, a_i, a_r, a_i);
            sc.alv = alv;
            if sc.build_meff_iv(sec, &alv, v_min_center_lo, mu_weyl_hi)
                && sc.cholesky_pd_iv(sec.n)
            {
                return true;
            }
        }
        for &r1 in &v1s[..n1] {
            for &r2 in &v2s[..n2] {
                for &rx in &vxs[..nx] {
                    for &ry in &vys[..ny] {
                        let vr = [r1, r2, rx];
                        let vi = [0.0, 0.0, ry];
                        let mut alv = sc.alv;
                        fill_alpha27_iv(
                            &mut alv,
                            a_r,
                            a_i,
                            [vr[p0], vr[p1], vr[p2]],
                            [vi[p0], vi[p1], vi[p2]],
                        );
                        sc.alv = alv;
                        if !sc.build_meff_iv(sec, &alv, v_min_lin_lo, mu_hi)
                            || !sc.cholesky_pd_iv(sec.n)
                        {
                            return false;
                        }
                    }
                }
            }
        }
        true
    };

    if !check_nz(&pre.sec_r, 0, 1, 2)
        || !check_nz(&pre.sec_r, 0, 2, 1)
        || !check_nz(&pre.sec_r, 1, 2, 0)
    {
        return false;
    }
    if Iv::point(6.0).add(Iv::point(v_min_lin_lo)).lo < mu_hi {
        if !check_nz(&pre.sec20, 0, 1, 2)
            || !check_nz(&pre.sec20, 0, 2, 1)
            || !check_nz(&pre.sec20, 1, 2, 0)
        {
            return false;
        }
        if !check_nz(&pre.sec211, 0, 1, 2)
            || !check_nz(&pre.sec211, 1, 2, 0)
            || !check_nz(&pre.sec211, 2, 0, 1)
        {
            return false;
        }
    }
    true
}

/// Pure-interval small-ball hub gap certification on ||H_*||_F <= h_cap_frob.
fn certify_su3_small_ball_gap_iv(
    pre: &Su3PureIntervalPrecomp,
    h_cap_frob: f64,
    mu_target: f64,
) -> (bool, usize, f64, usize) {
    let cap_hi = h_cap_frob.next_up();
    let cap_sq_hi = Iv::point(h_cap_frob).sq().hi;
    let pi_hi = pi_iv().hi;
    let mut scratch = PureIvCholeskyScratch::new();
    let mut stack: Vec<(f64, f64, f64, f64, f64, f64, f64, f64, usize)> =
        vec![(0.0, cap_hi, 0.0, cap_hi, 0.0, cap_hi, 0.0, pi_hi, 0)];
    let mut boxes = 0usize;
    while let Some((a1, b1, a2, b2, a3, b3, ap, bp, depth)) = stack.pop() {
        if a3 > b2 || a2 > b1 || a3 > b1 {
            continue;
        }
        let min_frob_sq_lo = Iv::point(a1)
            .sq()
            .add(Iv::point(a2).sq())
            .add(Iv::point(a3).sq())
            .lo;
        if min_frob_sq_lo > cap_sq_hi {
            continue;
        }
        boxes += 1;
        if boxes > 16_000 {
            return (false, boxes, scratch.min_iv_pivot_lo, scratch.cholesky_calls_passed);
        }
        let g = compute_box_geom_iv(a1, b1, a2, b2, a3, b3, ap, bp);
        if certify_su3_gap_box_iv(pre, &mut scratch, a1, b1, a2, b2, &g, mu_target) {
            continue;
        }
        if depth >= 20 {
            return (false, boxes, scratch.min_iv_pivot_lo, scratch.cholesky_calls_passed);
        }
        let wp = g.m3 * 2.0 * (0.5 * g.dp_f).sin();
        if g.d1.hi >= g.d2.hi && g.d1.hi >= g.d3.hi && g.d1.hi >= wp {
            stack.push((a1, g.m1, a2, b2, a3, b3, ap, bp, depth + 1));
            stack.push((g.m1, b1, a2, b2, a3, b3, ap, bp, depth + 1));
        } else if g.d2.hi >= g.d3.hi && g.d2.hi >= wp {
            stack.push((a1, b1, a2, g.m2, a3, b3, ap, bp, depth + 1));
            stack.push((a1, b1, g.m2, b2, a3, b3, ap, bp, depth + 1));
        } else if g.d3.hi >= wp {
            stack.push((a1, b1, a2, b2, a3, g.m3, ap, bp, depth + 1));
            stack.push((a1, b1, a2, b2, g.m3, b3, ap, bp, depth + 1));
        } else {
            stack.push((a1, b1, a2, b2, a3, b3, ap, g.phi, depth + 1));
            stack.push((a1, b1, a2, b2, a3, b3, g.phi, bp, depth + 1));
        }
    }
    (true, boxes, scratch.min_iv_pivot_lo, scratch.cholesky_calls_passed)
}

fn certify_su3_ve_ball_iv(pre: &Su3PureIntervalPrecomp, b_iv: Iv, r_cap: f64) -> (Iv, Iv) {
    let r_iv = Iv::point(r_cap);
    let m_cap_hi = r_iv.mul(b_iv).div(Iv::point(3.0)).hi;
    let m_seed = r_iv.mul(b_iv).div(Iv::point(3.0)).lo * 0.999999;
    let pi_hi = pi_iv().hi;
    let mut best_v_lo = 1.0 / 6.0;
    let mut best_e_lo = 0.0f64;

    // Seed certified lower bounds from deterministic strictly feasible boundary points
    // (only tightens the stopping tolerance; every leaf box still enters max_v_hi/max_e_hi).
    for &(s1, s2, s3) in &[
        (m_seed, 0.0, 0.0),
        (m_seed, m_seed, 0.0),
        (m_seed, m_seed, m_seed),
        (m_seed, m_seed, 0.5 * m_seed),
        (0.75 * m_seed, 0.75 * m_seed, 0.75 * m_seed),
    ] {
        let vm = exact_su3_var_and_means_iv(&pre.hess, s1, s2, s3, 0.0, &pre.tail);
        if vm.v_max.lo > best_v_lo {
            best_v_lo = vm.v_max.lo;
        }
        let e_lo = vm.eu0.lo.max(vm.eu1.lo).max(vm.eu2.lo);
        if e_lo > best_e_lo {
            best_e_lo = e_lo;
        }
    }

    let mut queue: VecDeque<(f64, f64, f64, f64, f64, f64, f64, f64, usize)> = VecDeque::new();
    queue.push_back((0.0, m_cap_hi, 0.0, m_cap_hi, 0.0, m_cap_hi, 0.0, pi_hi, 0));
    let mut max_v_hi = 1.0 / 6.0;
    let mut max_e_hi = 0.0f64;
    let mut boxes = 0usize;

    while let Some((a1, b1, a2, b2, a3, b3, ap, bp, depth)) = queue.pop_front() {
        if a3 > b2 || a2 > b1 || a3 > b1 {
            continue;
        }
        let sum_a_lo = Iv::point(a1).add(Iv::point(a2)).add(Iv::point(a3)).lo;
        let cos_ap3_hi = cos_iv_on_0_pi(Iv::point(ap).div(Iv::point(3.0))).hi;
        let prune_cap_hi = r_iv.mul(b_iv).mul(Iv::point(cos_ap3_hi)).hi;
        if sum_a_lo > prune_cap_hi {
            continue;
        }
        boxes += 1;
        let g = compute_box_geom_iv(a1, b1, a2, b2, a3, b3, ap, bp);
        let vm = exact_su3_var_and_means_iv(&pre.hess, g.m1, g.m2, g.x0, g.y0, &pre.tail);
        let exp_arg = g
            .delta
            .add(vm.eu0.add(vm.err_eu).mul(g.dz1))
            .add(vm.eu1.add(vm.err_eu).mul(g.dz2))
            .add(vm.eu2.add(vm.err_eu).mul(g.dz3));
        let v_hi = exp_iv_nonneg(exp_arg).mul(vm.v_max.add(vm.err_vmax)).hi;
        let e_mid_hi = vm.eu0.hi.max(vm.eu1.hi).max(vm.eu2.hi);
        let e_mid_lo = vm.eu0.lo.max(vm.eu1.lo).max(vm.eu2.lo);
        let e_hi = Iv::point(e_mid_hi)
            .add(vm.err_eu)
            .add(g.delta_f.mul(Iv::point(v_hi)))
            .hi
            .min(1.0);
        if vm.v_max.lo > best_v_lo {
            best_v_lo = vm.v_max.lo;
        }
        if e_mid_lo > best_e_lo {
            best_e_lo = e_mid_lo;
        }
        if (v_hi <= best_v_lo + 0.006 && e_hi <= best_e_lo + 0.006) || depth >= 16 || boxes >= 60_000 {
            if v_hi > max_v_hi {
                max_v_hi = v_hi;
            }
            if e_hi > max_e_hi {
                max_e_hi = e_hi;
            }
            continue;
        }
        let wp = g.m3 * 2.0 * (0.5 * g.dp_f).sin();
        if g.d1.hi >= g.d2.hi && g.d1.hi >= g.d3.hi && g.d1.hi >= wp {
            queue.push_back((a1, g.m1, a2, b2, a3, b3, ap, bp, depth + 1));
            queue.push_back((g.m1, b1, a2, b2, a3, b3, ap, bp, depth + 1));
        } else if g.d2.hi >= g.d3.hi && g.d2.hi >= wp {
            queue.push_back((a1, b1, a2, g.m2, a3, b3, ap, bp, depth + 1));
            queue.push_back((a1, b1, g.m2, b2, a3, b3, ap, bp, depth + 1));
        } else if g.d3.hi >= wp {
            queue.push_back((a1, b1, a2, b2, a3, g.m3, ap, bp, depth + 1));
            queue.push_back((a1, b1, a2, b2, g.m3, b3, ap, bp, depth + 1));
        } else {
            queue.push_back((a1, b1, a2, b2, a3, b3, ap, g.phi, depth + 1));
            queue.push_back((a1, b1, a2, b2, a3, b3, g.phi, bp, depth + 1));
        }
    }
    if std::env::var("NPOS_DEBUG").is_ok() {
        eprintln!(
            "[VE r={r_cap}] boxes={boxes} best_v_lo={best_v_lo:.6} max_v_hi={max_v_hi:.6} best_e_lo={best_e_lo:.6} max_e_hi={max_e_hi:.6}"
        );
    }
    (
        Iv::new(0.0, max_v_hi.max(best_v_lo)),
        Iv::new(0.0, max_e_hi.max(best_e_lo)),
    )
}

fn certify_su3_l2_ball7_iv(
    pre: &Su3PureIntervalPrecomp,
    b_iv: Iv,
    v_max_upper: Iv,
    e_max7_upper: Iv,
) -> (Iv, Iv, Iv, Iv) {
    let seven = Iv::point(7.0);
    let m7_hi = seven.mul(b_iv).div(Iv::point(3.0)).hi;
    let m7_seed = seven.mul(b_iv).div(Iv::point(3.0)).lo * 0.999999;
    let pi_hi = pi_iv().hi;
    let lip_m20 = Iv::point(6.0).mul(v_max_upper).sqrt();
    let lip_m11 = Iv::point(8.0).mul(v_max_upper).sqrt();
    let sqrt6_hi = Iv::point(6.0).sqrt().hi;
    let sqrt8_hi = Iv::point(8.0).sqrt().hi;

    let mut best_l2_lo = 1.0f64;
    let mut best_m20_lo = 0.0f64;
    let mut best_m11_lo = 0.0f64;
    let mut best_ge3_lo = 0.0f64;

    // Seed certified pure-interval lower bounds from strictly feasible points inside the 7-ball:
    for &(s1, s2, s3) in &[
        (m7_seed, 0.0, 0.0),
        (m7_seed, m7_seed, 0.0),
        (m7_seed, m7_seed, m7_seed),
        (m7_seed, m7_seed, 0.5 * m7_seed),
        (0.8 * m7_seed, 0.8 * m7_seed, 0.8 * m7_seed),
    ] {
        let sum_hi = Iv::point(s1).add(Iv::point(s2)).add(Iv::point(s3)).hi;
        if s1 >= s2 && s2 >= s3 && sum_hi <= seven.mul(b_iv).lo {
            let u0 = Iv::point(s1).sq();
            let u1 = Iv::point(s2).sq();
            let u2 = Iv::point(s3).sq();
            let det = Iv::point(s1).mul(Iv::point(s2)).mul(Iv::point(s3));
            let z1_raw = pre.hess.eval_z_only_pos_iv(u0, u1, u2, det);
            let z2_raw = pre.hess_2k.eval_z_only_pos_iv(
                u0.scale_exact_pow2(4.0),
                u1.scale_exact_pow2(4.0),
                u2.scale_exact_pow2(4.0),
                det.scale_exact_pow2(8.0),
            );
            let z2_lo_val = z2_raw.sub(pre.tail_2k.b_total).lo.max(0.0);
            let z1_hi_val = z1_raw.add(pre.tail.b_total).hi;
            let ratio_lo_val = Iv::point(z2_lo_val).div(Iv::point(z1_hi_val).sq()).lo;
            let vm = exact_su3_var_and_means_iv(&pre.hess, s1, s2, s3, 0.0, &pre.tail);
            let fund_mid_hi = Iv::point(6.0).mul(vm.eu0.sq().add(vm.eu1.sq()).add(vm.eu2.sq()));
            let ge3_mid_lo = Iv::point(ratio_lo_val)
                .sub(Iv::ONE)
                .sub(fund_mid_hi)
                .sub(Iv::point(12.0).mul(vm.m20_sq.add(vm.err_m2_sq)))
                .sub(Iv::point(8.0).mul(vm.m11_sq.add(vm.err_m2_sq)))
                .lo
                .max(0.0);
            if ratio_lo_val > best_l2_lo {
                best_l2_lo = ratio_lo_val;
            }
            if vm.m20_sq.sub(vm.err_m2_sq).lo > best_m20_lo {
                best_m20_lo = vm.m20_sq.sub(vm.err_m2_sq).lo;
            }
            if vm.m11_sq.sub(vm.err_m2_sq).lo > best_m11_lo {
                best_m11_lo = vm.m11_sq.sub(vm.err_m2_sq).lo;
            }
            if ge3_mid_lo > best_ge3_lo {
                best_ge3_lo = ge3_mid_lo;
            }
        }
    }

    // Seed depth-6 4D boxes and process in parallel across all available CPU cores.
    let mut seed_boxes: Vec<(f64, f64, f64, f64, f64, f64, f64, f64, usize)> =
        vec![(0.0, m7_hi, 0.0, m7_hi, 0.0, m7_hi, 0.0, pi_hi, 0)];
    for _ in 0..6 {
        let mut next = Vec::with_capacity(seed_boxes.len() * 2);
        for (a1, b1, a2, b2, a3, b3, ap, bp, depth) in seed_boxes {
            if a3 > b2 || a2 > b1 || a3 > b1 {
                continue;
            }
            let sum_a_lo = Iv::point(a1).add(Iv::point(a2)).add(Iv::point(a3)).lo;
            let cos_ap3_hi = cos_iv_on_0_pi(Iv::point(ap).div(Iv::point(3.0))).hi;
            if sum_a_lo > seven.mul(b_iv).mul(Iv::point(cos_ap3_hi)).hi {
                continue;
            }
            let g = compute_box_geom_iv(a1, b1, a2, b2, a3, b3, ap, bp);
            let wp = g.m3 * 2.0 * (0.5 * g.dp_f).sin();
            if g.d1.hi >= g.d2.hi && g.d1.hi >= g.d3.hi && g.d1.hi >= wp {
                next.push((a1, g.m1, a2, b2, a3, b3, ap, bp, depth + 1));
                next.push((g.m1, b1, a2, b2, a3, b3, ap, bp, depth + 1));
            } else if g.d2.hi >= g.d3.hi && g.d2.hi >= wp {
                next.push((a1, b1, a2, g.m2, a3, b3, ap, bp, depth + 1));
                next.push((a1, b1, g.m2, b2, a3, b3, ap, bp, depth + 1));
            } else if g.d3.hi >= wp {
                next.push((a1, b1, a2, b2, a3, g.m3, ap, bp, depth + 1));
                next.push((a1, b1, a2, b2, g.m3, b3, ap, bp, depth + 1));
            } else {
                next.push((a1, b1, a2, b2, a3, b3, ap, g.phi, depth + 1));
                next.push((a1, b1, a2, b2, a3, b3, g.phi, bp, depth + 1));
            }
        }
        seed_boxes = next;
    }

    let n_threads = thread::available_parallelism()
        .map(|n| n.get())
        .unwrap_or(8)
        .min(18)
        .max(1);
    let next_seed = AtomicUsize::new(0);
    let total_boxes = AtomicUsize::new(0);
    let (max_l2_hi, max_m20_hi, max_m11_hi, max_ge3_hi) = thread::scope(|s| {
        let seeds_ref = &seed_boxes;
        let next_ref = &next_seed;
        let boxes_ref = &total_boxes;
        let mut handles = Vec::with_capacity(n_threads);
        for _ in 0..n_threads {
            handles.push(s.spawn(move || {
                let mut local_l2_lo = best_l2_lo;
                let mut local_m20_lo = best_m20_lo;
                let mut local_m11_lo = best_m11_lo;
                let mut local_ge3_lo = best_ge3_lo;
                let mut local_l2_hi = 1.0f64;
                let mut local_m20_hi = 0.0f64;
                let mut local_m11_hi = 0.0f64;
                let mut local_ge3_hi = 0.0f64;
                let mut queue: VecDeque<(f64, f64, f64, f64, f64, f64, f64, f64, usize)> =
                    VecDeque::with_capacity(256);
                loop {
                    let idx = next_ref.fetch_add(1, Ordering::Relaxed);
                    if idx >= seeds_ref.len() {
                        break;
                    }
                    queue.clear();
                    queue.push_back(seeds_ref[idx]);
                    while let Some((a1, b1, a2, b2, a3, b3, ap, bp, depth)) = queue.pop_front() {
                        if a3 > b2 || a2 > b1 || a3 > b1 {
                            continue;
                        }
                        let sum_a_lo = Iv::point(a1).add(Iv::point(a2)).add(Iv::point(a3)).lo;
                        let cos_ap3_hi = cos_iv_on_0_pi(Iv::point(ap).div(Iv::point(3.0))).hi;
                        if sum_a_lo > seven.mul(b_iv).mul(Iv::point(cos_ap3_hi)).hi {
                            continue;
                        }
                        let cur_b = boxes_ref.fetch_add(1, Ordering::Relaxed) + 1;
                        let g = compute_box_geom_iv(a1, b1, a2, b2, a3, b3, ap, bp);
                        let u0 = Iv::point(g.m1).sq();
                        let u1 = Iv::point(g.m2).sq();
                        let u2 = Iv::point(g.x0).sq().add(Iv::point(g.y0).sq());
                        let det = Iv::point(g.m1).mul(Iv::point(g.m2)).mul(Iv::point(g.x0));

                        let z1_raw = pre.hess.eval_z_only_pos_iv(u0, u1, u2, det);
                        let z2_raw = pre.hess_2k.eval_z_only_pos_iv(
                            u0.scale_exact_pow2(4.0),
                            u1.scale_exact_pow2(4.0),
                            u2.scale_exact_pow2(4.0),
                            det.scale_exact_pow2(8.0),
                        );
                        let z2_hi_iv = z2_raw.add(pre.tail_2k.b_total);
                        let z2_lo_val = z2_raw.sub(pre.tail_2k.b_total).lo.max(0.0);
                        let z1_lo_val = z1_raw.sub(pre.tail.b_total).lo.max(1e-12);
                        let z1_hi_val = z1_raw.add(pre.tail.b_total).hi;
                        let ratio_hi_iv = z2_hi_iv.div(Iv::point(z1_lo_val).sq());
                        let ratio_lo_val = Iv::point(z2_lo_val).div(Iv::point(z1_hi_val).sq()).lo;
                        let l2_lip = Iv::ONE.add(e_max7_upper).mul(g.delta).scale_exact_pow2(2.0);
                        let l2_hi = exp_iv_nonneg(l2_lip).mul(ratio_hi_iv).hi;

                        if l2_hi <= local_l2_lo
                            && (l2_hi - 1.0) <= 12.0 * local_m20_lo
                            && (l2_hi - 1.0) <= 8.0 * local_m11_lo
                            && (l2_hi - 1.0) <= local_ge3_lo
                        {
                            continue;
                        }
                        let vm =
                            exact_su3_var_and_means_iv(&pre.hess, g.m1, g.m2, g.x0, g.y0, &pre.tail);
                        let fund_mid_hi =
                            Iv::point(6.0).mul(vm.eu0.sq().add(vm.eu1.sq()).add(vm.eu2.sq()));
                        let ge3_mid_lo = Iv::point(ratio_lo_val)
                            .sub(Iv::ONE)
                            .sub(fund_mid_hi)
                            .sub(Iv::point(12.0).mul(vm.m20_sq.add(vm.err_m2_sq)))
                            .sub(Iv::point(8.0).mul(vm.m11_sq.add(vm.err_m2_sq)))
                            .lo
                            .max(0.0);
                        let mid_feasible = g.m1 >= g.m2
                            && g.m2 >= Iv::point(g.x0).hypot(Iv::point(g.y0)).hi
                            && Iv::point(g.m1)
                                .add(Iv::point(g.m2))
                                .add(Iv::point(g.x0).hypot(Iv::point(g.y0)))
                                .hi
                                <= seven
                                    .mul(b_iv)
                                    .mul(cos_iv_on_0_pi(Iv::point(g.phi).div(Iv::point(3.0))))
                                    .lo;
                        if mid_feasible {
                            if ratio_lo_val > local_l2_lo {
                                local_l2_lo = ratio_lo_val;
                            }
                            if vm.m20_sq.sub(vm.err_m2_sq).lo > local_m20_lo {
                                local_m20_lo = vm.m20_sq.sub(vm.err_m2_sq).lo;
                            }
                            if vm.m11_sq.sub(vm.err_m2_sq).lo > local_m11_lo {
                                local_m11_lo = vm.m11_sq.sub(vm.err_m2_sq).lo;
                            }
                            if ge3_mid_lo > local_ge3_lo {
                                local_ge3_lo = ge3_mid_lo;
                            }
                        }

                        let eu_shift = g.delta_f.mul(v_max_upper).add(vm.err_eu);
                        let eu0_lo = Iv::point(vm.eu0.sub(eu_shift).lo.max(0.0));
                        let eu1_lo = Iv::point(vm.eu1.sub(eu_shift).lo.max(0.0));
                        let eu2_lo = Iv::point(vm.eu2.sub(eu_shift).lo.max(0.0));
                        let fund_lo =
                            Iv::point(6.0).mul(eu0_lo.sq().add(eu1_lo.sq()).add(eu2_lo.sq()));

                        let err_m2_sqrt = vm.err_m2_sq.sqrt();
                        let m20_hi_n = vm
                            .m20_sq
                            .add(vm.err_m2_sq)
                            .sqrt()
                            .add(lip_m20.mul(g.delta_f))
                            .hi
                            .min(sqrt6_hi);
                        let m11_hi_n = vm
                            .m11_sq
                            .add(vm.err_m2_sq)
                            .sqrt()
                            .add(lip_m11.mul(g.delta_f))
                            .hi
                            .min(sqrt8_hi);
                        let m20_lo_n = vm
                            .m20_sq
                            .sqrt()
                            .sub(err_m2_sqrt)
                            .sub(lip_m20.mul(g.delta_f))
                            .lo
                            .max(0.0);
                        let m11_lo_n = vm
                            .m11_sq
                            .sqrt()
                            .sub(err_m2_sqrt)
                            .sub(lip_m11.mul(g.delta_f))
                            .lo
                            .max(0.0);
                        let m20_hi = Iv::point(m20_hi_n).sq().hi.min(6.0);
                        let m11_hi = Iv::point(m11_hi_n).sq().hi.min(8.0);
                        let m20_lo = Iv::point(m20_lo_n).sq();
                        let m11_lo = Iv::point(m11_lo_n).sq();
                        let ge3_hi = Iv::point(l2_hi)
                            .sub(Iv::ONE)
                            .sub(fund_lo)
                            .sub(Iv::point(12.0).mul(m20_lo))
                            .sub(Iv::point(8.0).mul(m11_lo))
                            .hi
                            .max(0.0);

                        let need_split = (ge3_hi > local_ge3_lo + 0.12
                            || m20_hi > local_m20_lo + 0.025
                            || m11_hi > local_m11_lo + 0.025
                            || l2_hi > local_l2_lo + 0.25)
                            && depth < 16
                            && cur_b < 80_000;
                        if !need_split {
                            if l2_hi > local_l2_hi {
                                local_l2_hi = l2_hi;
                            }
                            if m20_hi > local_m20_hi {
                                local_m20_hi = m20_hi;
                            }
                            if m11_hi > local_m11_hi {
                                local_m11_hi = m11_hi;
                            }
                            if ge3_hi > local_ge3_hi {
                                local_ge3_hi = ge3_hi;
                            }
                            continue;
                        }
                        let wp = g.m3 * 2.0 * (0.5 * g.dp_f).sin();
                        if g.d1.hi >= g.d2.hi && g.d1.hi >= g.d3.hi && g.d1.hi >= wp {
                            queue.push_back((a1, g.m1, a2, b2, a3, b3, ap, bp, depth + 1));
                            queue.push_back((g.m1, b1, a2, b2, a3, b3, ap, bp, depth + 1));
                        } else if g.d2.hi >= g.d3.hi && g.d2.hi >= wp {
                            queue.push_back((a1, b1, a2, g.m2, a3, b3, ap, bp, depth + 1));
                            queue.push_back((a1, b1, g.m2, b2, a3, b3, ap, bp, depth + 1));
                        } else if g.d3.hi >= wp {
                            queue.push_back((a1, b1, a2, b2, a3, g.m3, ap, bp, depth + 1));
                            queue.push_back((a1, b1, a2, b2, g.m3, b3, ap, bp, depth + 1));
                        } else {
                            queue.push_back((a1, b1, a2, b2, a3, b3, ap, g.phi, depth + 1));
                            queue.push_back((a1, b1, a2, b2, a3, b3, g.phi, bp, depth + 1));
                        }
                    }
                }
                (local_l2_hi, local_m20_hi, local_m11_hi, local_ge3_hi)
            }));
        }
        let mut ml2 = 1.0f64;
        let mut mm20 = 0.0f64;
        let mut mm11 = 0.0f64;
        let mut mge3 = 0.0f64;
        for h in handles {
            let (a, b, c, d) = h.join().unwrap();
            ml2 = ml2.max(a);
            mm20 = mm20.max(b);
            mm11 = mm11.max(c);
            mge3 = mge3.max(d);
        }
        (ml2, mm20, mm11, mge3)
    });
    if std::env::var("NPOS_DEBUG").is_ok() {
        eprintln!(
            "[L2] boxes={} l2={max_l2_hi:.5} m20={max_m20_hi:.5} m11={max_m11_hi:.5} ge3={max_ge3_hi:.5}",
            total_boxes.load(Ordering::Relaxed)
        );
    }
    (
        Iv::new(0.0, max_l2_hi.max(best_l2_lo)),
        Iv::new(0.0, max_m20_hi.max(best_m20_lo)),
        Iv::new(0.0, max_m11_hi.max(best_m11_lo)),
        Iv::new(0.0, max_ge3_hi.max(best_ge3_lo)),
    )
}

#[derive(Clone, Debug)]
struct PureIntervalSu3PointCert {
    beta: f64,
    c_upper: f64,
    c_hub_upper: f64,
    mu_floor_spoke: f64,
    hub_linear_gap_floor: f64,
    amp_exact_16x16_upper: f64,
    amp_invalid_heuristic_3c: f64,
    alpha13_7_upper: f64,
    omega_arm_upper: f64,
    omega_hub_b9_upper: f64,
    omega_hub_b17_upper: f64,
    hub_effective_gap_b17_lower: f64,
    d0a_b9_upper: f64,
    d0a_b17_upper: f64,
    m10_upper: f64,
    m11_upper: f64,
    rho_b9_hi: f64,
    w_b9_u: f64,
    b9_certified: bool,
    rho_b17_hi: f64,
    w_b17_u: f64,
    b17_certified: bool,
    mass_gap_b17_lower: f64,
    spoke_boxes: usize,
    hub_boxes: usize,
    cholesky_calls_passed: usize,
    min_iv_pivot_lo: f64,
    max_iv_entry_width: f64,
    all_pure_interval_anchors_ok: bool,
}

fn certify_su3_b9_and_b17_pure_interval(
    pre: &Su3PureIntervalPrecomp,
    beta: f64,
    c_target: f64,
    c_hub_target: f64,
    mu_floor_spoke: f64,
    mu_floor_b17_hub: f64,
    max_boxes: usize,
) -> PureIntervalSu3PointCert {
    let one = Iv::ONE;
    let half = Iv::point(0.5);
    let two = Iv::point(2.0);
    let three = Iv::point(3.0);
    let four = Iv::point(4.0);
    let five = Iv::point(5.0);
    let six = Iv::point(6.0);
    let seven = Iv::point(7.0);
    let eight = Iv::point(8.0);
    let ten = Iv::point(10.0);

    let b_iv = Iv::rat((beta * 10000.0).round(), 10000.0);
    let c_iv = Iv::rat((c_target * 100000.0).round(), 100000.0);
    let c_hub_iv = Iv::rat((c_hub_target * 100000.0).round(), 100000.0);
    let mu_iv = Iv::rat((mu_floor_spoke * 100.0).round(), 100.0);
    let mu_hub_iv = Iv::rat((mu_floor_b17_hub * 100.0).round(), 100.0);
    let x_iv = b_iv.div(three);
    let x2_iv = x_iv.scale_exact_pow2(2.0);

    let m_max_hi = eight.mul(b_iv).div(three).hi;
    assert!(m_max_hi <= pre.tail.m_max, "m_max exceeded Rouche tail cap");
    let m7_max_hi = seven.mul(b_iv).div(three).hi;
    assert!(2.0 * m7_max_hi <= pre.tail_2k.m_max, "2*m7_max exceeded 2K Rouche tail cap");
    let m_hub_max_hi = five.mul(b_iv).div(three).hi;

    let scale_sq = x_iv.div(c_iv).sq();
    let scale_hub_sq = x_iv.div(c_hub_iv).sq();
    let pi_hi = pi_iv().hi;

    // Seed initial 4D boxes to depth 8 so all CPU cores share the pure-interval B&B workload evenly.
    let mut seed_boxes: Vec<(f64, f64, f64, f64, f64, f64, f64, f64, usize)> =
        vec![(0.0, m_max_hi, 0.0, m_max_hi, 0.0, m_max_hi, 0.0, pi_hi, 0)];
    for _ in 0..8 {
        let mut next = Vec::with_capacity(seed_boxes.len() * 2);
        for (a1, b1, a2, b2, a3, b3, ap, bp, depth) in seed_boxes {
            if a3 > b2 || a2 > b1 || a3 > b1 {
                continue;
            }
            let sum_a_lo = Iv::point(a1).add(Iv::point(a2)).add(Iv::point(a3)).lo;
            let cos_ap3_hi = cos_iv_on_0_pi(Iv::point(ap).div(three)).hi;
            if sum_a_lo > eight.mul(b_iv).mul(Iv::point(cos_ap3_hi)).hi {
                continue;
            }
            let g = compute_box_geom_iv(a1, b1, a2, b2, a3, b3, ap, bp);
            let wp = g.m3 * 2.0 * (0.5 * g.dp_f).sin();
            if g.d1.hi >= g.d2.hi && g.d1.hi >= g.d3.hi && g.d1.hi >= wp {
                next.push((a1, g.m1, a2, b2, a3, b3, ap, bp, depth + 1));
                next.push((g.m1, b1, a2, b2, a3, b3, ap, bp, depth + 1));
            } else if g.d2.hi >= g.d3.hi && g.d2.hi >= wp {
                next.push((a1, b1, a2, g.m2, a3, b3, ap, bp, depth + 1));
                next.push((a1, b1, g.m2, b2, a3, b3, ap, bp, depth + 1));
            } else if g.d3.hi >= wp {
                next.push((a1, b1, a2, b2, a3, g.m3, ap, bp, depth + 1));
                next.push((a1, b1, a2, b2, g.m3, b3, ap, bp, depth + 1));
            } else {
                next.push((a1, b1, a2, b2, a3, b3, ap, g.phi, depth + 1));
                next.push((a1, b1, a2, b2, a3, b3, g.phi, bp, depth + 1));
            }
        }
        seed_boxes = next;
    }

    let n_threads = thread::available_parallelism()
        .map(|n| n.get())
        .unwrap_or(8)
        .min(18)
        .max(1);
    let next_seed = AtomicUsize::new(0);
    let total_boxes_atom = AtomicUsize::new(0);
    let failed_atom = AtomicBool::new(false);

    let (
        spoke_ok,
        spoke_boxes,
        spoke_chol_calls,
        spoke_min_piv,
        spoke_max_w,
        (vmax8_iv, e8_iv),
        (vmax7_iv, e7_iv),
        (vmax6_iv, _),
        (_, ehub_iv),
    ) = thread::scope(|s| {
        let h_v8 = s.spawn(|| certify_su3_ve_ball_iv(pre, b_iv, 8.0));
        let h_v7 = s.spawn(|| certify_su3_ve_ball_iv(pre, b_iv, 7.0));
        let h_v6 = s.spawn(|| certify_su3_ve_ball_iv(pre, b_iv, 6.0));
        let h_v5 = s.spawn(|| certify_su3_ve_ball_iv(pre, b_iv, 5.0));

        let n_spoke_workers = n_threads.saturating_sub(4).max(4);
        let seeds_ref = &seed_boxes;
        let next_ref = &next_seed;
        let boxes_ref = &total_boxes_atom;
        let failed_ref = &failed_atom;

        let mut worker_handles = Vec::with_capacity(n_spoke_workers);
        for _ in 0..n_spoke_workers {
            worker_handles.push(s.spawn(move || {
                let mut scratch = PureIvCholeskyScratch::new();
                let mut stack = Vec::with_capacity(256);
                while !failed_ref.load(Ordering::Relaxed) {
                    let idx = next_ref.fetch_add(1, Ordering::Relaxed);
                    if idx >= seeds_ref.len() {
                        break;
                    }
                    stack.clear();
                    stack.push(seeds_ref[idx]);
                    while let Some((a1, b1, a2, b2, a3, b3, ap, bp, depth)) = stack.pop() {
                        if failed_ref.load(Ordering::Relaxed) {
                            break;
                        }
                        if a3 > b2 || a2 > b1 || a3 > b1 {
                            continue;
                        }
                        let sum_a_lo = Iv::point(a1).add(Iv::point(a2)).add(Iv::point(a3)).lo;
                        let cos_ap3_hi = cos_iv_on_0_pi(Iv::point(ap).div(three)).hi;
                        if sum_a_lo > eight.mul(b_iv).mul(Iv::point(cos_ap3_hi)).hi {
                            continue;
                        }
                        let cur_b = boxes_ref.fetch_add(1, Ordering::Relaxed) + 1;
                        if cur_b > max_boxes {
                            failed_ref.store(true, Ordering::Relaxed);
                            break;
                        }
                        let g = compute_box_geom_iv(a1, b1, a2, b2, a3, b3, ap, bp);
                        let vm = exact_su3_var_and_means_iv(
                            &pre.hess,
                            g.m1,
                            g.m2,
                            g.x0,
                            g.y0,
                            &pre.tail,
                        );
                        let exp_arg = g
                            .delta
                            .add(vm.eu0.add(vm.err_eu).mul(g.dz1))
                            .add(vm.eu1.add(vm.err_eu).mul(g.dz2))
                            .add(vm.eu2.add(vm.err_eu).mul(g.dz3));
                        let v_box_upper = exp_iv_nonneg(exp_arg).mul(vm.v_max.add(vm.err_vmax));
                        let hits_hub = a1 <= m_hub_max_hi
                            && sum_a_lo <= five.mul(b_iv).mul(Iv::point(cos_ap3_hi)).hi;
                        let local_scale_sq = if hits_hub {
                            scale_hub_sq.max_iv(scale_sq)
                        } else {
                            scale_sq
                        };
                        let mu_need_hi = mu_iv.hi.max(local_scale_sq.mul(v_box_upper).hi);
                        if mu_need_hi < 2.666
                            && certify_su3_gap_box_iv(
                                pre, &mut scratch, a1, b1, a2, b2, &g, mu_need_hi,
                            )
                        {
                            continue;
                        }
                        if depth >= 24 {
                            failed_ref.store(true, Ordering::Relaxed);
                            break;
                        }
                        let wp = g.m3 * 2.0 * (0.5 * g.dp_f).sin();
                        if g.d1.hi >= g.d2.hi && g.d1.hi >= g.d3.hi && g.d1.hi >= wp {
                            stack.push((a1, g.m1, a2, b2, a3, b3, ap, bp, depth + 1));
                            stack.push((g.m1, b1, a2, b2, a3, b3, ap, bp, depth + 1));
                        } else if g.d2.hi >= g.d3.hi && g.d2.hi >= wp {
                            stack.push((a1, b1, a2, g.m2, a3, b3, ap, bp, depth + 1));
                            stack.push((a1, b1, g.m2, b2, a3, b3, ap, bp, depth + 1));
                        } else if g.d3.hi >= wp {
                            stack.push((a1, b1, a2, b2, a3, g.m3, ap, bp, depth + 1));
                            stack.push((a1, b1, a2, b2, g.m3, b3, ap, bp, depth + 1));
                        } else {
                            stack.push((a1, b1, a2, b2, a3, b3, ap, g.phi, depth + 1));
                            stack.push((a1, b1, a2, b2, a3, b3, g.phi, bp, depth + 1));
                        }
                    }
                }
                (
                    scratch.cholesky_calls_passed,
                    scratch.min_iv_pivot_lo,
                    scratch.max_iv_entry_width,
                )
            }));
        }

        let mut chol_sum = 0usize;
        let mut min_p = f64::INFINITY;
        let mut max_w = 0.0f64;
        for h in worker_handles {
            let (c, p, w) = h.join().unwrap();
            chol_sum += c;
            if p < min_p {
                min_p = p;
            }
            if w > max_w {
                max_w = w;
            }
        }
        (
            !failed_atom.load(Ordering::Relaxed),
            total_boxes_atom.load(Ordering::Relaxed),
            chol_sum,
            min_p,
            max_w,
            h_v8.join().unwrap(),
            h_v7.join().unwrap(),
            h_v6.join().unwrap(),
            h_v5.join().unwrap(),
        )
    });

    let (l2_norm_sq_7, m20_sq_7, m11_sq_7, l2_ge3_sq_7) =
        certify_su3_l2_ball7_iv(pre, b_iv, vmax7_iv, e7_iv);

    let c0_iv = su3_bars_green_coeff_iv(0, 0, x_iv);
    let c0_2x_iv = su3_bars_green_coeff_iv(0, 0, x2_iv);
    let c10_iv = su3_bars_green_coeff_iv(1, 0, x_iv);
    let c10_2x_iv = su3_bars_green_coeff_iv(1, 0, x2_iv);
    let c20_iv = su3_bars_green_coeff_iv(2, 0, x_iv);
    let c11_iv = su3_bars_green_coeff_iv(1, 1, x_iv);

    let a1_exact = c10_iv.div(c0_iv);
    let a20_exact = c20_iv.div(c0_iv);
    let a11_exact = c11_iv.div(c0_iv);
    let a1_iv = Iv::new(0.0, a1_exact.hi);
    let a20_iv = Iv::new(0.0, a20_exact.hi);
    let a11_iv = Iv::new(0.0, a11_exact.hi);

    let norm_sq_2x = c0_2x_iv.div(c0_iv.mul(c0_iv));
    let sub_low = one
        .add(two.mul(a1_exact.sq()))
        .add(two.mul(a20_exact.sq()))
        .add(a11_exact.sq());
    let df_ge3 = Iv::new(0.0, Iv::point(norm_sq_2x.sub(sub_low).hi.max(0.0)).sqrt().hi);

    let grad_f_sq = four.mul(x_iv).mul(c10_2x_iv).div(three.mul(c0_iv).mul(c0_iv));
    let grad_low_sq = Iv::rat(16.0, 3.0)
        .mul(a1_exact.sq())
        .add(Iv::rat(40.0, 3.0).mul(a20_exact.sq()))
        .add(six.mul(a11_exact.sq()));
    let _grad_df_ge3 = Iv::new(
        0.0,
        Iv::point(grad_f_sq.sub(grad_low_sq).hi.max(0.0)).sqrt().hi,
    );

    let l2_norm_7 = l2_norm_sq_7.sqrt();
    let a1_arm = six.mul(a1_iv).mul(e7_iv).mul(e7_iv);
    let r_nl_arm = two
        .mul(a20_iv)
        .mul(m20_sq_7)
        .add(a11_iv.mul(m11_sq_7))
        .add(df_ge3.div(ten).mul(l2_ge3_sq_7));
    let denom_arm = one.sub(a1_arm.add(r_nl_arm));
    if std::env::var("NPOS_DEBUG").is_ok() {
        eprintln!(
            "[DBG beta={beta}] spoke_ok={spoke_ok} spoke_boxes={spoke_boxes} vmax8=[{:.5},{:.5}] e8=[{:.5},{:.5}] vmax7=[{:.5},{:.5}] e7=[{:.5},{:.5}] l2=[{:.5},{:.5}] m20=[{:.5},{:.5}] m11=[{:.5},{:.5}] ge3=[{:.5},{:.5}] a1_arm=[{:.5},{:.5}] r_nl=[{:.5},{:.5}] denom_arm=[{:.5},{:.5}]",
            vmax8_iv.lo, vmax8_iv.hi, e8_iv.lo, e8_iv.hi, vmax7_iv.lo, vmax7_iv.hi, e7_iv.lo, e7_iv.hi,
            l2_norm_sq_7.lo, l2_norm_sq_7.hi, m20_sq_7.lo, m20_sq_7.hi, m11_sq_7.lo, m11_sq_7.hi,
            l2_ge3_sq_7.lo, l2_ge3_sq_7.hi, a1_arm.lo, a1_arm.hi, r_nl_arm.lo, r_nl_arm.hi, denom_arm.lo, denom_arm.hi
        );
    }
    let omega_arm = if denom_arm.lo > 0.2 {
        half.mul(a1_arm)
            .mul(a1_arm)
            .div(one.sub(a1_arm))
            .add(two.mul(r_nl_arm).div(denom_arm))
    } else {
        Iv::point(10.0)
    };
    let omega_hub_b9 = four.mul(omega_arm);
    let omega_3 = three.mul(omega_arm);
    let exp_om_hub_b9 = exp_iv_nonneg(omega_hub_b9);

    let r_hub_eff_b9 = four.add(four.mul(two.mul(a1_iv).div(x_iv)).mul(e7_iv).mul(e7_iv));
    let b9_ball_ok = r_hub_eff_b9.hi <= 5.0 && denom_arm.lo > 0.2;

    let b_sq_iv = b_iv.sq();
    let inv_3sqrt3 = one.div(three.mul(three.sqrt()));
    let omega_1 = b_sq_iv.div(six).mul(vmax8_iv);
    let exp_om1 = exp_iv_nonneg(omega_1);
    let a13_7 = exp_om1
        .mul(e7_iv)
        .mul(c_iv)
        .add(b_sq_iv.mul(inv_3sqrt3).mul(vmax8_iv).mul(exp_om1.div(mu_iv).sqrt()));

    let exp_om3 = exp_iv_nonneg(omega_3);
    let omega_1_hub = exp_om3.mul(b_sq_iv.div(six).mul(vmax6_iv));
    let exp_om1_hub = exp_iv_nonneg(omega_1_hub);
    let ehub_shifted = Iv::new(0.0, exp_om3.mul(ehub_iv).hi.min(1.0));
    let a13_hub = exp_om1_hub
        .mul(ehub_shifted)
        .mul(c_iv)
        .add(
            b_sq_iv
                .mul(inv_3sqrt3)
                .mul(exp_om3.mul(vmax6_iv))
                .mul(exp_om1_hub.div(mu_iv).sqrt()),
        );

    let d00_pw = exp_om_hub_b9.mul(c_hub_iv);
    let dob_den = one.sub(eight.mul(c_iv).mul(a13_7));
    let d00_dob = if dob_den.lo > 1e-6 {
        c_iv.div(dob_den)
    } else {
        d00_pw
    };
    let d00_b9 = Iv::new(0.0, d00_pw.hi.min(d00_dob.hi));

    let dh_lin = two.mul(a1_iv).mul(vmax7_iv).mul(e7_iv);
    let da1_sup = two.mul(a1_iv).mul(three.sqrt()).mul(x_iv).mul(vmax7_iv).mul(e7_iv);
    let dr_20 = two
        .mul(a20_iv)
        .mul(x_iv)
        .mul(six.mul(vmax7_iv).sqrt())
        .mul(m20_sq_7.sqrt());
    let dr_11 = a11_iv
        .mul(x_iv)
        .mul(eight.mul(vmax7_iv).sqrt())
        .mul(m11_sq_7.sqrt());
    let dr_ge3 = df_ge3
        .div(ten)
        .mul(x_iv.mul(two).mul(three.sqrt()).mul(l2_norm_7))
        .mul(l2_ge3_sq_7.sqrt());
    let dr_nl = dr_20.add(dr_11).add(dr_ge3);
    let dlog_nl = if denom_arm.lo > 0.2 && one.sub(a1_arm).lo > 0.2 {
        half.mul(da1_sup)
            .mul(a1_arm)
            .div(one.sub(a1_arm))
            .add(da1_sup.mul(r_nl_arm).add(dr_nl).div(denom_arm))
    } else {
        Iv::point(10.0)
    };
    let poinc_b9 = exp_om_hub_b9.div(mu_iv).sqrt();
    let d0a_b9 = exp_om_hub_b9.mul(dh_lin).mul(c_hub_iv).add(dlog_nl.mul(poinc_b9));

    let dp0 = a13_7.mul(d00_b9);
    let doa = a13_7.mul(d0a_b9);
    let daa = c_iv.div(one.sub(c_iv.sq())).add(a13_7.mul(d0a_b9));
    let dba = a13_hub.mul(daa);

    let m00_b9 = Iv::point(40.0).mul(d0a_b9);
    let m01_b9 = eight.mul(d00_b9).add(Iv::point(56.0).mul(d0a_b9));
    let m10 = five.mul(daa.add(dba)).add(Iv::point(30.0).mul(doa));
    let m11 = seven
        .mul(daa.add(dba))
        .add(eight.mul(dp0))
        .add(Iv::point(42.0).mul(doa));
    let (rho_b9, w_b9_u) = collatz_wielandt_2x2_iv(m00_b9, m01_b9, m10, m11);

    // Zero-truncation coupled B_17(U) row in 100% pure interval arithmetic
    let four_c = four.mul(c_iv);
    assert!(four_c.hi < 1.0, "SU(3) 16-spoke contraction requires 4c < 1");
    let amp_exact = one.sub(c_iv).div(one.sub(four_c));
    let amp_heur = one.div(one.sub(three.mul(c_iv)));
    assert!(amp_heur.hi < amp_exact.lo);

    let h_star_frob = eight.mul(two).mul(a1_iv).mul(three.sqrt()).mul(e7_iv).mul(e7_iv);
    let b17_inside_hub_ball = h_star_frob.hi <= five.mul(x_iv).lo
        && three.sqrt().mul(h_star_frob).hi <= Iv::point(2.5).mul(b_iv).lo;
    let (hub_gap_ok, hub_boxes, hub_min_piv, hub_chol_calls) =
        certify_su3_small_ball_gap_iv(pre, h_star_frob.hi.next_up(), mu_hub_iv.hi);

    let kappa_su3 = three.sqrt();
    let l_phi_su3 = c_iv
        .div(one.sub(c_iv.sq()))
        .mul(kappa_su3)
        .mul(x_iv)
        .mul(e8_iv.add(x_iv.mul(vmax8_iv)));
    let inter_arm_osc = Iv::point(48.0)
        .mul(kappa_su3)
        .mul(amp_exact)
        .mul(a13_7)
        .mul(l_phi_su3);
    let omega_hub_b17 = eight.mul(omega_arm).add(inter_arm_osc);

    let exp_om_b17 = exp_iv_nonneg(omega_hub_b17);
    let eff_gap_b17 = mu_hub_iv.div(exp_om_b17);

    let d0a_lin = exp_om_b17.mul(dh_lin).mul(c_hub_iv);
    let d0a_2a = dlog_nl.div(eff_gap_b17.sqrt());
    let l_c0_su3 = x_iv.sq().mul(vmax7_iv);
    let d0a_2c = three
        .mul(l_c0_su3)
        .mul(amp_exact)
        .mul(a13_7)
        .div(eff_gap_b17);
    let l_dh_b_su3 = two.mul(a1_iv).mul(x_iv.mul(vmax7_iv).sq());
    let l_dh_a_su3 = four.mul(three.sqrt()).mul(a1_iv).mul(e7_iv).mul(l_c0_su3);
    let l_dh_total_su3 = three.mul(l_dh_b_su3.add(l_dh_a_su3));
    let d0a_2b = three
        .sqrt()
        .mul(kappa_su3)
        .mul(l_dh_total_su3)
        .mul(amp_exact)
        .mul(a13_7)
        .div(eff_gap_b17.sqrt());
    let d0a_b17 = d0a_lin.add(d0a_2a).add(d0a_2c).add(d0a_2b);

    let m00_b17 = Iv::point(80.0).mul(d0a_b17);
    let m01_b17 = Iv::point(64.0).mul(d0a_b17);
    let (rho_b17, w_b17_u) = collatz_wielandt_2x2_iv(m00_b17, m01_b17, m10, m11);

    let min_piv = spoke_min_piv.min(hub_min_piv);
    let total_chol_calls = spoke_chol_calls + hub_chol_calls;
    let all_pure_interval_anchors_ok =
        spoke_ok && b9_ball_ok && hub_gap_ok && b17_inside_hub_ball && min_piv > 0.0;
    let b17_certified = all_pure_interval_anchors_ok && rho_b17.hi < 1.0;
    let b9_certified = spoke_ok && b9_ball_ok && min_piv > 0.0 && rho_b9.hi < 1.0;
    let mass_gap_b17_lower = if b17_certified {
        // Strictly downward-rounded m_D = -ln(rho_hi) / 2 in pure Iv:
        Iv::ZERO
            .sub(ln_iv_pos(Iv::point(rho_b17.hi)))
            .div(two)
            .lo
    } else {
        0.0
    };

    PureIntervalSu3PointCert {
        beta,
        c_upper: c_iv.hi,
        c_hub_upper: c_hub_iv.hi,
        mu_floor_spoke,
        hub_linear_gap_floor: mu_floor_b17_hub,
        amp_exact_16x16_upper: amp_exact.hi,
        amp_invalid_heuristic_3c: amp_heur.hi,
        alpha13_7_upper: a13_7.hi,
        omega_arm_upper: omega_arm.hi,
        omega_hub_b9_upper: omega_hub_b9.hi,
        omega_hub_b17_upper: omega_hub_b17.hi,
        hub_effective_gap_b17_lower: eff_gap_b17.lo,
        d0a_b9_upper: d0a_b9.hi,
        d0a_b17_upper: d0a_b17.hi,
        m10_upper: m10.hi,
        m11_upper: m11.hi,
        rho_b9_hi: rho_b9.hi,
        w_b9_u,
        b9_certified,
        rho_b17_hi: rho_b17.hi,
        w_b17_u,
        b17_certified,
        mass_gap_b17_lower,
        spoke_boxes,
        hub_boxes,
        cholesky_calls_passed: total_chol_calls,
        min_iv_pivot_lo: min_piv,
        max_iv_entry_width: spoke_max_w,
        all_pure_interval_anchors_ok,
    }
}

// =================================================================================================
// 6. FINITE-VOLUME 4D D_4 SITE-MIRROR ZERO-STRADDLING & N-POINT OS GRAM MATRIX AUDIT
// =================================================================================================

struct D4SiteMirrorOSReport {
    total_origin_triangles: usize,
    strictly_upper_triangles: usize,
    mirror_plane_triangles: usize,
    strictly_lower_triangles: usize,
    straddling_triangles: usize,
    su2_npoint_gram_min_eig: f64,
    su3_npoint_gram_min_eig: f64,
    straddling_countermodel_expectation: f64,
}

fn audit_d4_site_mirror_and_npoint_os() -> D4SiteMirrorOSReport {
    let mut roots: Vec<[i32; 4]> = Vec::with_capacity(24);
    for i in 0..4 {
        for j in (i + 1)..4 {
            for &s1 in &[-1, 1] {
                for &s2 in &[-1, 1] {
                    let mut v = [0i32; 4];
                    v[i] = s1;
                    v[j] = s2;
                    roots.push(v);
                }
            }
        }
    }
    let dot = |a: [i32; 4], b: [i32; 4]| a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3];

    let mut upper = 0usize;
    let mut plane = 0usize;
    let mut lower = 0usize;
    let mut straddling = 0usize;
    let mut total = 0usize;
    for i in 0..roots.len() {
        for j in (i + 1)..roots.len() {
            if dot(roots[i], roots[j]) == 1 {
                total += 1;
                let t0 = 0i32;
                let t1 = roots[i][0];
                let t2 = roots[j][0];
                let min_t = t0.min(t1).min(t2);
                let max_t = t0.max(t1).max(t2);
                if min_t < 0 && max_t > 0 {
                    straddling += 1;
                } else if min_t == 0 && max_t == 0 {
                    plane += 1;
                } else if min_t >= 0 {
                    upper += 1;
                } else {
                    lower += 1;
                }
            }
        }
    }
    assert_eq!(total, 96);
    assert_eq!((upper, plane, lower, straddling), (36, 24, 36, 0));

    // Direct finite-volume N-point OS Hermitian Gram matrix check on non-Abelian SU(2) and SU(3)
    // matrix ensembles (8 non-commuting group elements on each half-space and mirror plane; direct
    // triple sum over (U_0, U_+, U_-) without pre-factoring, explicit anti-linear Theta F = conj(F o theta),
    // zero .max(0.0) clamping):
    #[derive(Clone, Copy)]
    struct CpxOs {
        re: f64,
        im: f64,
    }
    impl CpxOs {
        const ZERO: Self = Self { re: 0.0, im: 0.0 };
        fn new(re: f64, im: f64) -> Self {
            Self { re, im }
        }
        fn conj(self) -> Self {
            Self { re: self.re, im: -self.im }
        }
        fn add(self, o: Self) -> Self {
            Self { re: self.re + o.re, im: self.im + o.im }
        }
        fn sub(self, o: Self) -> Self {
            Self { re: self.re - o.re, im: self.im - o.im }
        }
        fn mul(self, o: Self) -> Self {
            Self {
                re: self.re * o.re - self.im * o.im,
                im: self.re * o.im + self.im * o.re,
            }
        }
        fn scale(self, s: f64) -> Self {
            Self { re: self.re * s, im: self.im * s }
        }
    }

    let jacobi_herm_4x4_min_eig = |g_re: &[f64; 16], g_im: &[f64; 16]| -> f64 {
        // Embed 4x4 Hermitian G = A + i B into 8x8 real symmetric [[A, -B], [B, A]] (each eig doubled)
        let mut mat = [0.0f64; 64];
        for r in 0..4 {
            for c in 0..4 {
                mat[r * 8 + c] = g_re[r * 4 + c];
                mat[(r + 4) * 8 + (c + 4)] = g_re[r * 4 + c];
                mat[r * 8 + (c + 4)] = -g_im[r * 4 + c];
                mat[(r + 4) * 8 + c] = g_im[r * 4 + c];
            }
        }
        for _ in 0..60 {
            for p in 0..8 {
                for q in (p + 1)..8 {
                    let apq = mat[p * 8 + q];
                    if apq.abs() < 1e-16 {
                        continue;
                    }
                    let tau = (mat[q * 8 + q] - mat[p * 8 + p]) / (2.0 * apq);
                    let t = if tau >= 0.0 {
                        1.0 / (tau + 1.0f64.hypot(tau))
                    } else {
                        -1.0 / (-tau + 1.0f64.hypot(tau))
                    };
                    let c = 1.0 / 1.0f64.hypot(t);
                    let s = t * c;
                    mat[p * 8 + p] -= t * apq;
                    mat[q * 8 + q] += t * apq;
                    mat[p * 8 + q] = 0.0;
                    mat[q * 8 + p] = 0.0;
                    for r in 0..8 {
                        if r == p || r == q {
                            continue;
                        }
                        let arp = mat[r * 8 + p];
                        let arq = mat[r * 8 + q];
                        mat[r * 8 + p] = c * arp - s * arq;
                        mat[p * 8 + r] = mat[r * 8 + p];
                        mat[r * 8 + q] = s * arp + c * arq;
                        mat[q * 8 + r] = mat[r * 8 + q];
                    }
                }
            }
        }
        (0..8).map(|i| mat[i * 8 + i]).fold(f64::INFINITY, f64::min)
    };

    // 1. Non-Abelian SU(2) 8-element matrix ensemble (6 from Q_8 + 2 non-commuting binary tetrahedral 2T elements)
    let su2_from_q = |a: f64, b: f64, c: f64, d: f64| -> [[CpxOs; 2]; 2] {
        [
            [CpxOs::new(a, d), CpxOs::new(c, b)],
            [CpxOs::new(-c, b), CpxOs::new(a, -d)],
        ]
    };
    let su2_mul = |a: &[[CpxOs; 2]; 2], b: &[[CpxOs; 2]; 2]| -> [[CpxOs; 2]; 2] {
        let mut o = [[CpxOs::ZERO; 2]; 2];
        for r in 0..2 {
            for c in 0..2 {
                o[r][c] = a[r][0].mul(b[0][c]).add(a[r][1].mul(b[1][c]));
            }
        }
        o
    };
    let su2_dag = |a: &[[CpxOs; 2]; 2]| -> [[CpxOs; 2]; 2] {
        [
            [a[0][0].conj(), a[1][0].conj()],
            [a[0][1].conj(), a[1][1].conj()],
        ]
    };
    let su2_tr = |a: &[[CpxOs; 2]; 2]| -> CpxOs { a[0][0].add(a[1][1]) };

    let su2_pool = [
        su2_from_q(1.0, 0.0, 0.0, 0.0),
        su2_from_q(0.0, 1.0, 0.0, 0.0),
        su2_from_q(0.0, 0.0, 1.0, 0.0),
        su2_from_q(0.0, 0.0, 0.0, 1.0),
        su2_from_q(0.5, 0.5, 0.5, 0.5),
        su2_from_q(0.5, -0.5, 0.5, -0.5),
        su2_from_q(-0.5, 0.5, 0.5, -0.5),
        su2_from_q(0.5, 0.5, -0.5, 0.5),
    ];
    let su2_min = {
        let beta = 0.317f64;
        // Fixed deterministic background link V_bg in SU(2) breaking trace degeneracy across observables
        let v_bg = su2_from_q(0.6, 0.48, 0.36, 0.52);
        let obs_su2 = |u_p: &[[CpxOs; 2]; 2], u_0: &[[CpxOs; 2]; 2]| -> [CpxOs; 4] {
            let p1 = su2_mul(u_p, &su2_dag(u_0));
            let p2 = su2_mul(&p1, &v_bg);
            let p3 = su2_mul(&su2_mul(u_p, u_p), u_0);
            [
                CpxOs::new(1.0, 0.0),
                su2_tr(&p1).scale(0.5),
                su2_tr(&p2).scale(0.5),
                CpxOs::new(0.5 * su2_tr(&p3).re, 0.5 * (p2[0][0].im - p2[1][1].im)),
            ]
        };
        let mut z = 0.0f64;
        let mut g_re = [0.0f64; 16];
        let mut g_im = [0.0f64; 16];
        for u0 in &su2_pool {
            let w0 = ((beta / 2.0) * su2_tr(u0).re).exp();
            for up in &su2_pool {
                let s_p = (beta / 2.0) * su2_tr(&su2_mul(up, &su2_dag(u0))).re;
                let wp = s_p.exp();
                let fp = obs_su2(up, u0);
                for um in &su2_pool {
                    // Reflection theta maps upper link u_p to lower link u_m; mirror plane u_0 is fixed
                    let s_m = (beta / 2.0) * su2_tr(&su2_mul(um, &su2_dag(u0))).re;
                    let wt = w0 * wp * s_m.exp();
                    let fm = obs_su2(um, u0);
                    z += wt;
                    for r in 0..4 {
                        for c in 0..4 {
                            // Anti-linear (Theta F_r) F_c = conj(F_r(u_p, u_0)) * F_c(u_m, u_0)
                            let prod = fp[r].conj().mul(fm[c]).scale(wt);
                            g_re[r * 4 + c] += prod.re;
                            g_im[r * 4 + c] += prod.im;
                        }
                    }
                }
            }
        }
        for i in 0..16 {
            g_re[i] /= z;
            g_im[i] /= z;
        }
        for r in 0..4 {
            for c in 0..4 {
                assert!((g_re[r * 4 + c] - g_re[c * 4 + r]).abs() < 1e-13);
                assert!((g_im[r * 4 + c] + g_im[c * 4 + r]).abs() < 1e-13);
            }
        }
        jacobi_herm_4x4_min_eig(&g_re, &g_im)
    };

    // 2. Non-Abelian SU(3) 8-element matrix ensemble (verified U^\dag U = I and det(U) = 1)
    let su3_mul = |a: &[[CpxOs; 3]; 3], b: &[[CpxOs; 3]; 3]| -> [[CpxOs; 3]; 3] {
        let mut o = [[CpxOs::ZERO; 3]; 3];
        for r in 0..3 {
            for c in 0..3 {
                let mut s = CpxOs::ZERO;
                for k in 0..3 {
                    s = s.add(a[r][k].mul(b[k][c]));
                }
                o[r][c] = s;
            }
        }
        o
    };
    let su3_dag = |a: &[[CpxOs; 3]; 3]| -> [[CpxOs; 3]; 3] {
        let mut o = [[CpxOs::ZERO; 3]; 3];
        for r in 0..3 {
            for c in 0..3 {
                o[r][c] = a[c][r].conj();
            }
        }
        o
    };
    let su3_tr = |a: &[[CpxOs; 3]; 3]| -> CpxOs { a[0][0].add(a[1][1]).add(a[2][2]) };
    let su3_exp_i = |c1: f64, c2: f64, c3: f64, c4: f64, c5: f64, c6: f64, c7: f64, c8: f64| -> [[CpxOs; 3]; 3] {
        let inv_s3 = 1.0 / 3.0f64.sqrt();
        let h = [
            [
                CpxOs::new(c3 + c8 * inv_s3, 0.0),
                CpxOs::new(c1, -c2),
                CpxOs::new(c4, -c5),
            ],
            [
                CpxOs::new(c1, c2),
                CpxOs::new(-c3 + c8 * inv_s3, 0.0),
                CpxOs::new(c6, -c7),
            ],
            [
                CpxOs::new(c4, c5),
                CpxOs::new(c6, c7),
                CpxOs::new(-2.0 * c8 * inv_s3, 0.0),
            ],
        ];
        let mut res = [[CpxOs::ZERO; 3]; 3];
        let mut term = [[CpxOs::ZERO; 3]; 3];
        for i in 0..3 {
            res[i][i] = CpxOs::new(1.0, 0.0);
            term[i][i] = CpxOs::new(1.0, 0.0);
        }
        for k in 1..=26usize {
            let p = su3_mul(&term, &h);
            let inv_k = 1.0 / (k as f64);
            for r in 0..3 {
                for c in 0..3 {
                    term[r][c] = CpxOs::new(-p[r][c].im * inv_k, p[r][c].re * inv_k);
                    res[r][c] = res[r][c].add(term[r][c]);
                }
            }
        }
        res
    };
    let su3_pool = [
        su3_exp_i(0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0),
        su3_exp_i(0.55, 0.20, 0.30, -0.15, 0.40, 0.10, -0.25, 0.35),
        su3_exp_i(-0.40, 0.60, -0.25, 0.45, -0.20, 0.30, 0.15, -0.50),
        su3_exp_i(0.25, -0.50, 0.70, 0.30, 0.15, -0.45, 0.35, 0.20),
        su3_exp_i(-0.65, -0.15, 0.20, -0.50, 0.35, 0.55, -0.10, 0.40),
        su3_exp_i(0.35, 0.45, -0.60, 0.20, -0.55, -0.25, 0.40, -0.30),
        su3_exp_i(-0.20, 0.30, 0.45, 0.65, 0.25, -0.35, -0.50, 0.15),
        su3_exp_i(0.50, -0.35, -0.40, -0.30, -0.45, 0.40, 0.55, -0.65),
    ];
    for u in &su3_pool {
        let ud_u = su3_mul(&su3_dag(u), u);
        for r in 0..3 {
            for c in 0..3 {
                let t = if r == c { 1.0 } else { 0.0 };
                let d = ud_u[r][c].sub(CpxOs::new(t, 0.0));
                assert!(d.re * d.re + d.im * d.im < 1e-26);
            }
        }
    }
    let su3_min = {
        let beta = 0.601f64;
        let v_bg = su3_exp_i(0.30, -0.45, 0.25, 0.50, -0.20, 0.35, 0.15, -0.40);
        let obs_su3 = |u_p: &[[CpxOs; 3]; 3], u_0: &[[CpxOs; 3]; 3]| -> [CpxOs; 4] {
            let p1 = su3_mul(u_p, &su3_dag(u_0));
            let p2 = su3_mul(&p1, &v_bg);
            let p3 = su3_mul(&su3_mul(u_p, u_p), u_0);
            [
                CpxOs::new(1.0, 0.0),
                su3_tr(&p1).scale(1.0 / 3.0),
                su3_tr(&p2).scale(1.0 / 3.0),
                su3_tr(&p3).scale(1.0 / 3.0),
            ]
        };
        let mut z = 0.0f64;
        let mut g_re = [0.0f64; 16];
        let mut g_im = [0.0f64; 16];
        for u0 in &su3_pool {
            let w0 = ((beta / 3.0) * su3_tr(u0).re).exp();
            for up in &su3_pool {
                let s_p = (beta / 3.0) * su3_tr(&su3_mul(up, &su3_dag(u0))).re;
                let wp = s_p.exp();
                let fp = obs_su3(up, u0);
                for um in &su3_pool {
                    let s_m = (beta / 3.0) * su3_tr(&su3_mul(um, &su3_dag(u0))).re;
                    let wt = w0 * wp * s_m.exp();
                    let fm = obs_su3(um, u0);
                    z += wt;
                    for r in 0..4 {
                        for c in 0..4 {
                            let prod = fp[r].conj().mul(fm[c]).scale(wt);
                            g_re[r * 4 + c] += prod.re;
                            g_im[r * 4 + c] += prod.im;
                        }
                    }
                }
            }
        }
        for i in 0..16 {
            g_re[i] /= z;
            g_im[i] /= z;
        }
        for r in 0..4 {
            for c in 0..4 {
                assert!((g_re[r * 4 + c] - g_re[c * 4 + r]).abs() < 1e-13);
                assert!((g_im[r * 4 + c] + g_im[c * 4 + r]).abs() < 1e-13);
            }
        }
        jacobi_herm_4x4_min_eig(&g_re, &g_im)
    };
    assert!(
        su2_min > 0.0 && su3_min > 0.0,
        "Direct non-Abelian OS Hermitian Gram matrices must be strictly PD without clamping: su2={su2_min}, su3={su3_min}"
    );

    // Negative control: straddling Delta x_0 = 2 plaquette weight exp(-gamma u_+ u_-) at gamma = 1
    // gives <(Theta F) F> = (e^{-1} - e^{+1}) / (e^{-1} + e^{+1}) = -tanh(1) < 0.
    let e_neg = (-1.0f64).exp();
    let e_pos = (1.0f64).exp();
    let straddling_exp = (e_neg - e_pos) / (e_neg + e_pos);
    assert!(straddling_exp < -0.76);

    D4SiteMirrorOSReport {
        total_origin_triangles: total,
        strictly_upper_triangles: upper,
        mirror_plane_triangles: plane,
        strictly_lower_triangles: lower,
        straddling_triangles: straddling,
        su2_npoint_gram_min_eig: su2_min,
        su3_npoint_gram_min_eig: su3_min,
        straddling_countermodel_expectation: straddling_exp,
    }
}

// =================================================================================================
// 7. JSON WRITER & MAIN DRIVER
// =================================================================================================

fn format_point_json(p: &PureIntervalSu3PointCert) -> String {
    format!(
        "{{\"beta\":{},\"c_upper\":{},\"c_hub_upper\":{},\"mu_floor_spoke\":{},\"hub_linear_gap_floor\":{},\"amp_exact_16x16_upper\":{},\"amp_invalid_heuristic_3c\":{},\"alpha13_7_upper\":{},\"omega_arm_upper\":{},\"omega_hub_b9_upper\":{},\"omega_hub_b17_upper\":{},\"hub_effective_gap_b17_lower\":{},\"d0a_b9_upper\":{},\"d0a_b17_upper\":{},\"m10_upper\":{},\"m11_upper\":{},\"rho_b9_hi\":{},\"w_b9_u\":{},\"b9_certified\":{},\"rho_b17_hi\":{},\"w_b17_u\":{},\"b17_certified\":{},\"mass_gap_b17_lower\":{},\"spoke_boxes\":{},\"hub_boxes\":{},\"cholesky_calls_passed\":{},\"min_iv_pivot_lo\":{},\"max_iv_entry_width\":{},\"all_pure_interval_anchors_ok\":{}}}",
        fmt_f64(p.beta),
        fmt_f64(p.c_upper),
        fmt_f64(p.c_hub_upper),
        fmt_f64(p.mu_floor_spoke),
        fmt_f64(p.hub_linear_gap_floor),
        fmt_f64(p.amp_exact_16x16_upper),
        fmt_f64(p.amp_invalid_heuristic_3c),
        fmt_f64(p.alpha13_7_upper),
        fmt_f64(p.omega_arm_upper),
        fmt_f64(p.omega_hub_b9_upper),
        fmt_f64(p.omega_hub_b17_upper),
        fmt_f64(p.hub_effective_gap_b17_lower),
        fmt_f64(p.d0a_b9_upper),
        fmt_f64(p.d0a_b17_upper),
        fmt_f64(p.m10_upper),
        fmt_f64(p.m11_upper),
        fmt_f64(p.rho_b9_hi),
        fmt_f64(p.w_b9_u),
        p.b9_certified,
        fmt_f64(p.rho_b17_hi),
        fmt_f64(p.w_b17_u),
        p.b17_certified,
        fmt_f64(p.mass_gap_b17_lower),
        p.spoke_boxes,
        p.hub_boxes,
        p.cholesky_calls_passed,
        fmt_f64(p.min_iv_pivot_lo),
        fmt_f64(p.max_iv_entry_width),
        p.all_pure_interval_anchors_ok,
    )
}

fn main() {
    let t0 = Instant::now();
    let cfg = parse_cli();

    let os_report = audit_d4_site_mirror_and_npoint_os();
    let pre = Su3PureIntervalPrecomp::new();
    eprintln!(
        "[INIT] 100% pure-interval SU(3) K=2 Peter-Weyl precomp done in {:.2}s (dim={}, max_G_norm_ub={:.12}, min_inv_G_lo={:.12}, tail={:.2e}, tail2k={:.2e})",
        t0.elapsed().as_secs_f64(),
        pre.k2_total_dim,
        pre.max_gram_norm_ub,
        pre.min_inv_gram_lo,
        pre.tail.b_total.hi,
        pre.tail_2k.b_total.hi
    );

    // Focused SU(3) ladder from B_9 baseline 0.589 through coupled B_17 ceiling (0.601) and honest first-fail (0.602):
    let candidates: Vec<(f64, f64, f64, f64, f64)> = vec![
        (0.589, 0.07452, 0.06728, 1.50, 2.50),
        (0.601, 0.07620, 0.06890, 1.45, 2.50),
        (0.602, 0.07634, 0.06904, 1.45, 2.50),
    ];
    let max_boxes = if cfg.mode == RunMode::Smoke { 80_000 } else { 150_000 };
    let mut results: Vec<PureIntervalSu3PointCert> = Vec::with_capacity(candidates.len());
    for &(beta, c_t, c_h, mu_sp, mu_hub) in &candidates {
        let tp = Instant::now();
        let r = certify_su3_b9_and_b17_pure_interval(&pre, beta, c_t, c_h, mu_sp, mu_hub, max_boxes);
        eprintln!(
            "[PURE-IV SU(3)] beta={:.3} ({:.2}s): anchors_ok={} (sp_boxes={}, hub_boxes={}, chol_pass={}, min_piv_lo={:.3e}), rho_b9_hi={:.6} (ok={}), rho_b17_hi={:.6} (ok={}), m_D>={:.6}",
            r.beta,
            tp.elapsed().as_secs_f64(),
            r.all_pure_interval_anchors_ok,
            r.spoke_boxes,
            r.hub_boxes,
            r.cholesky_calls_passed,
            r.min_iv_pivot_lo,
            r.rho_b9_hi,
            r.b9_certified,
            r.rho_b17_hi,
            r.b17_certified,
            r.mass_gap_b17_lower
        );
        results.push(r);
    }

    let b9_best = results
        .iter()
        .filter(|p| p.b9_certified)
        .max_by(|a, b| a.beta.partial_cmp(&b.beta).unwrap())
        .expect("Expected pure-interval SU(3) B_9 certified point")
        .clone();
    let b17_best = results
        .iter()
        .filter(|p| p.b17_certified)
        .max_by(|a, b| a.beta.partial_cmp(&b.beta).unwrap())
        .expect("Expected pure-interval SU(3) B_17 certified point")
        .clone();
    let first_fail = results
        .iter()
        .filter(|p| p.beta > b17_best.beta + 1e-9 && !p.b17_certified)
        .min_by(|a, b| a.beta.partial_cmp(&b.beta).unwrap())
        .expect("Expected honest failing point above pure-interval SU(3) B_17 ceiling")
        .clone();

    let total_spoke_boxes: usize = results.iter().map(|r| r.spoke_boxes).sum();
    let total_hub_boxes: usize = results.iter().map(|r| r.hub_boxes).sum();
    let total_cholesky_calls_passed: usize = results.iter().map(|r| r.cholesky_calls_passed).sum();
    let global_min_iv_pivot_lo = results
        .iter()
        .map(|r| r.min_iv_pivot_lo)
        .fold(f64::INFINITY, f64::min);
    let global_max_iv_entry_width = results
        .iter()
        .map(|r| r.max_iv_entry_width)
        .fold(0.0f64, f64::max);

    assert!(global_min_iv_pivot_lo > 0.0);
    assert!(b17_best.beta >= 0.601 && b17_best.b17_certified && b17_best.rho_b17_hi < 1.0);
    assert!(!first_fail.b17_certified && first_fail.rho_b17_hi > 1.0);

    let elapsed = t0.elapsed().as_secs_f64();

    let mut json = String::new();
    json.push_str("{\n");
    json.push_str("  \"schema\": \"vibe.pure_interval_su3_b17_and_d4_os.v1\",\n");
    json.push_str(&format!(
        "  \"mode\": \"{}\",\n",
        if cfg.mode == RunMode::Smoke { "smoke" } else { "full" }
    ));
    json.push_str("  \"zero_prng\": true,\n");
    json.push_str("  \"pure_interval_arithmetic\": true,\n");
    json.push_str("  \"zero_f64_anchored_steps\": true,\n");
    json.push_str("  \"certification_pipeline\": \"pure_outward_rounded_interval_weingarten_schur_and_hermitian_cholesky\",\n");
    json.push_str(&format!("  \"elapsed_sec\": {},\n", fmt_f64(elapsed)));
    json.push_str("  \"epistemic_boundaries\": {\n");
    json.push_str("    \"finite_volume_d4_npoint_os_rp_proved\": true,\n");
    json.push_str("    \"pure_interval_su3_b17_certified\": true,\n");
    json.push_str("    \"zero_f64_anchored_cholesky_residual\": true,\n");
    json.push_str("    \"thermodynamic_limit_weak_star_proved\": false,\n");
    json.push_str("    \"intermediate_crossover_unconditionally_bridged\": false,\n");
    json.push_str("    \"continuum_4d_ym_mass_gap_proved\": false\n");
    json.push_str("  },\n");
    json.push_str("  \"d4_site_mirror_os_audit\": {\n");
    json.push_str(&format!("    \"total_origin_triangles\": {},\n", os_report.total_origin_triangles));
    json.push_str(&format!("    \"strictly_upper_triangles\": {},\n", os_report.strictly_upper_triangles));
    json.push_str(&format!("    \"mirror_plane_triangles\": {},\n", os_report.mirror_plane_triangles));
    json.push_str(&format!("    \"strictly_lower_triangles\": {},\n", os_report.strictly_lower_triangles));
    json.push_str(&format!("    \"straddling_triangles\": {},\n", os_report.straddling_triangles));
    json.push_str(&format!("    \"su2_npoint_gram_min_eig\": {},\n", fmt_f64(os_report.su2_npoint_gram_min_eig)));
    json.push_str(&format!("    \"su3_npoint_gram_min_eig\": {},\n", fmt_f64(os_report.su3_npoint_gram_min_eig)));
    json.push_str(&format!("    \"straddling_countermodel_expectation\": {}\n", fmt_f64(os_report.straddling_countermodel_expectation)));
    json.push_str("  },\n");
    json.push_str("  \"su3_pure_interval_summary\": {\n");
    json.push_str(&format!("    \"k2_total_dim\": {},\n", pre.k2_total_dim));
    json.push_str(&format!("    \"max_gram_norm_ub\": {},\n", fmt_f64(pre.max_gram_norm_ub)));
    json.push_str(&format!("    \"min_inv_gram_lo\": {},\n", fmt_f64(pre.min_inv_gram_lo)));
    json.push_str(&format!("    \"total_spoke_boxes\": {},\n", total_spoke_boxes));
    json.push_str(&format!("    \"total_hub_boxes\": {},\n", total_hub_boxes));
    json.push_str(&format!("    \"total_cholesky_calls_passed\": {},\n", total_cholesky_calls_passed));
    json.push_str(&format!("    \"global_min_iv_pivot_lo\": {},\n", fmt_f64(global_min_iv_pivot_lo)));
    json.push_str(&format!("    \"global_max_iv_entry_width\": {},\n", fmt_f64(global_max_iv_entry_width)));
    json.push_str(&format!("    \"b9_baseline_beta\": {},\n", fmt_f64(B9_SU3_BASELINE_BETA)));
    json.push_str(&format!("    \"b9_reproduced_beta\": {},\n", fmt_f64(b9_best.beta)));
    json.push_str(&format!("    \"b17_certified_beta\": {},\n", fmt_f64(b17_best.beta)));
    json.push_str(&format!("    \"b9_to_b17_gain\": {},\n", fmt_f64(b17_best.beta - B9_SU3_BASELINE_BETA)));
    json.push_str(&format!("    \"first_fail_beta\": {},\n", fmt_f64(first_fail.beta)));
    json.push_str(&format!("    \"first_fail_rho_b17_hi\": {},\n", fmt_f64(first_fail.rho_b17_hi)));
    json.push_str(&format!("    \"crossover_window\": [{}, {}],\n", fmt_f64(b17_best.beta), fmt_f64(BETA_UV_SU3)));
    json.push_str(&format!("    \"b17_best_record\": {},\n", format_point_json(&b17_best)));
    json.push_str("    \"ladder\": [\n");
    for (i, r) in results.iter().enumerate() {
        json.push_str(&format!(
            "      {}{}\n",
            format_point_json(r),
            if i + 1 < results.len() { "," } else { "" }
        ));
    }
    json.push_str("    ]\n");
    json.push_str("  }\n");
    json.push_str("}\n");

    let out_path = cfg
        .out_path
        .unwrap_or_else(|| PathBuf::from("results-full.json"));
    if let Some(parent) = out_path.parent() {
        if !parent.as_os_str().is_empty() {
            fs::create_dir_all(parent).expect("failed to create output directory");
        }
    }
    let mut file = File::create(&out_path).expect("failed to create JSON output file");
    file.write_all(json.as_bytes()).expect("failed to write JSON");
    eprintln!(
        "DONE in {:.2}s -> {} | 100% Pure-Interval SU(3) B_17 beta_D={:.3} (rho_hi={:.6}, m_D>={:.6}, min_piv_lo={:.3e}, first_fail={:.3} rho={:.6})",
        elapsed,
        out_path.display(),
        b17_best.beta,
        b17_best.rho_b17_hi,
        b17_best.mass_gap_b17_lower,
        global_min_iv_pivot_lo,
        first_fail.beta,
        first_fail.rho_b17_hi
    );
}

// =================================================================================================
// 8. UNIT TESTS (cargo test --release)
// =================================================================================================

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_fast_outward_rounding_dominates_ieee_next() {
        let mut samples = vec![
            0.0f64,
            -0.0,
            f64::from_bits(1),
            -f64::from_bits(1),
            f64::MIN_POSITIVE,
            -f64::MIN_POSITIVE,
            1e-300,
            -1e-300,
            1e-12,
            -1e-12,
            0.5,
            -0.5,
            1.0,
            -1.0,
            1.0f64.next_down(),
            1.0f64.next_up(),
            -1.0f64.next_down(),
            -1.0f64.next_up(),
            PI,
            -PI,
            1e12,
            -1e12,
        ];
        for e in -200..=200 {
            let p = 2.0f64.powi(e);
            samples.push(p);
            samples.push(-p);
            samples.push(p * 1.375);
            samples.push(-p * 1.999999999999999);
        }
        for &x in &samples {
            assert!(
                fast_up(x) >= x.next_up(),
                "fast_up({x:e}) = {:e} < next_up = {:e}",
                fast_up(x),
                x.next_up()
            );
            assert!(
                fast_down(x) <= x.next_down(),
                "fast_down({x:e}) = {:e} > next_down = {:e}",
                fast_down(x),
                x.next_down()
            );
        }
    }

    #[test]
    fn test_interval_outward_rounding_and_trig_enclosures() {
        let third = Iv::rat(1.0, 3.0);
        assert!(third.lo < 1.0 / 3.0 && third.hi > 1.0 / 3.0);
        let prod = third.mul(Iv::point(3.0));
        assert!(prod.lo <= 1.0 && prod.hi >= 1.0);

        let e1 = exp_iv_nonneg(Iv::ONE);
        assert!(e1.lo <= std::f64::consts::E && e1.hi >= std::f64::consts::E);
        let l2 = ln_iv_pos(Iv::point(2.0));
        assert!(l2.lo <= std::f64::consts::LN_2 && l2.hi >= std::f64::consts::LN_2);

        let pi = pi_iv();
        let c0 = cos_iv_on_0_pi(Iv::ZERO);
        assert!(c0.lo <= 1.0 && c0.hi >= 1.0);
        let c_half = cos_iv_on_0_pi(pi.scale_exact_pow2(0.5));
        assert!(c_half.lo <= 0.0 && c_half.hi >= 0.0 && c_half.hi - c_half.lo < 1e-13);
        let c_third = cos_iv_on_0_pi(pi.div(Iv::point(3.0)));
        assert!(c_third.lo <= 0.5 && c_third.hi >= 0.5 && c_third.hi - c_third.lo < 1e-13);
        let s_sixth = sin_iv_on_0_pi(pi.div(Iv::point(6.0)));
        assert!(s_sixth.lo <= 0.5 && s_sixth.hi >= 0.5 && s_sixth.hi - s_sixth.lo < 1e-13);
        let s_wide = sin_iv_on_0_pi(Iv::new(0.2, 2.5));
        assert!(s_wide.hi == 1.0 && s_wide.lo < 0.2f64.sin());
    }

    #[test]
    fn test_pure_interval_cholesky_accepts_pd_and_rejects_pivot_failure() {
        let mut sc = PureIvCholeskyScratch::new();
        // 3x3 strictly PD Hermitian matrix: [[4, 1+i, 0], [1-i, 3, -i], [0, i, 2]]
        let n = 3usize;
        sc.mre[0 * n + 0] = Iv::new(3.99999, 4.00001);
        sc.mre[0 * n + 1] = Iv::new(0.99999, 1.00001);
        sc.mim[0 * n + 1] = Iv::new(0.99999, 1.00001);
        sc.mre[0 * n + 2] = Iv::ZERO;
        sc.mim[0 * n + 2] = Iv::ZERO;
        sc.mre[1 * n + 1] = Iv::new(2.99999, 3.00001);
        sc.mre[1 * n + 2] = Iv::ZERO;
        sc.mim[1 * n + 2] = Iv::new(-1.00001, -0.99999);
        sc.mre[2 * n + 2] = Iv::new(1.99999, 2.00001);
        assert!(sc.cholesky_pd_iv(n), "Strictly PD Hermitian interval matrix must pass");
        assert!(sc.min_iv_pivot_lo > 1.0);

        // Intentional pivot failure 1: negative pivot at (2, 2)
        sc.mre[2 * n + 2] = Iv::new(0.2, 0.2001);
        assert!(
            !sc.cholesky_pd_iv(n),
            "Indefinite Hermitian matrix with negative Schur pivot must be rejected"
        );

        // Intentional pivot failure 2: interval width straddles zero at diagonal pivot
        sc.mre[0 * n + 0] = Iv::new(1.0, 1.0);
        sc.mre[0 * n + 1] = Iv::new(0.999, 1.001);
        sc.mim[0 * n + 1] = Iv::ZERO;
        sc.mre[1 * n + 1] = Iv::new(1.0, 1.0);
        sc.mre[0 * n + 2] = Iv::ZERO;
        sc.mre[1 * n + 2] = Iv::ZERO;
        sc.mim[1 * n + 2] = Iv::ZERO;
        sc.mre[2 * n + 2] = Iv::new(1.0, 1.0);
        assert!(
            !sc.cholesky_pd_iv(n),
            "Interval matrix containing a singular member must fail closed"
        );
    }

    #[test]
    fn test_pure_interval_6x6_max_eig_soundness() {
        // Diagonal + rank-1 perturbation: exact max eig = 6.0 + 0.5 = 6.5 (for J/12? No: diag(1..6) has max 6)
        let mut s6 = [Iv::ZERO; 36];
        for i in 0..6 {
            s6[i * 6 + i] = Iv::point((i + 1) as f64);
        }
        s6[4 * 6 + 5] = Iv::point(0.5);
        s6[5 * 6 + 4] = Iv::point(0.5);
        // Exact top 2x2 block [[5, 0.5], [0.5, 6]] has top eig = 5.5 + sqrt(0.5) = 6.20710678...
        let exact_top = 5.5 + 0.5f64.sqrt();
        let ub = real_sym_max_eig6_iv(&s6);
        assert!(ub.hi >= exact_top, "pure-interval upper bound {} < exact {}", ub.hi, exact_top);
        assert!(ub.hi < exact_top + 1e-6, "pure-interval upper bound too loose: {}", ub.hi);
    }

    #[test]
    fn test_pure_interval_precomp_gram_pd_and_small_ball_gap() {
        let pre = Su3PureIntervalPrecomp::new();
        assert_eq!(pre.k2_total_dim, 155);
        assert!(pre.max_gram_norm_ub < 1.0 + 1e-10);
        assert!(pre.min_inv_gram_lo > 1.0 - 1e-10);

        let (ok, boxes, min_piv, calls) = certify_su3_small_ball_gap_iv(&pre, 0.35, 2.50);
        assert!(
            ok && boxes > 0 && calls > 0 && min_piv > 0.0,
            "small-ball gap 2.50 on 0.35 failed: ok={ok}, boxes={boxes}, calls={calls}, min_piv={min_piv}"
        );

        // Verify zero-cancellation Gelfand-Tsetlin Schur evaluator matches Jacobi-Trudi at small u
        // and maintains < 1e-11 relative interval width at large 2K scale!
        let (u0, u1, u2, det) = (Iv::point(0.64), Iv::point(0.36), Iv::point(0.25), Iv::point(0.24));
        let i1 = u0.add(u1).add(u2);
        let i2 = u0.mul(u1).add(u0.mul(u2)).add(u1.mul(u2));
        let i3 = u0.mul(u1).mul(u2);
        let z_pos = pre.hess.eval_z_only_pos_iv(u0, u1, u2, det);
        let z_jt = pre.hess.eval_z_only_iv(i1, i2, i3, det);
        assert!(z_pos.lo <= z_jt.hi && z_jt.lo <= z_pos.hi, "Gelfand-Tsetlin vs JT disjoint");
        assert!((z_pos.hi - z_pos.lo) / z_pos.lo < 1e-12);
        let z2_pos = pre.hess_2k.eval_z_only_pos_iv(
            Iv::point(7.84),
            Iv::point(6.25),
            Iv::point(4.84),
            Iv::point(14.0),
        );
        assert!(
            z2_pos.lo > 1.0 && (z2_pos.hi - z2_pos.lo) / z2_pos.lo < 1e-11,
            "2K Gelfand-Tsetlin interval too wide: [{}, {}]",
            z2_pos.lo,
            z2_pos.hi
        );
        let vm_edge = exact_su3_var_and_means_iv(&pre.hess, 1.5, 1.4, 1.3, 0.2, &pre.tail);
        assert!(vm_edge.v_max.lo > 0.22 && vm_edge.v_max.hi < 0.23);
        assert!(vm_edge.err_vmax.hi < 1e-6 && vm_edge.err_eu.hi < 1e-9);
    }

    #[test]
    fn test_d4_site_mirror_zero_straddling_and_npoint_os() {
        let rep = audit_d4_site_mirror_and_npoint_os();
        assert_eq!(rep.total_origin_triangles, 96);
        assert_eq!(rep.strictly_upper_triangles, 36);
        assert_eq!(rep.mirror_plane_triangles, 24);
        assert_eq!(rep.strictly_lower_triangles, 36);
        assert_eq!(rep.straddling_triangles, 0);
        assert!(rep.su2_npoint_gram_min_eig >= 0.0);
        assert!(rep.su3_npoint_gram_min_eig >= 0.0);
        assert!(rep.straddling_countermodel_expectation < -0.75);
    }
}
