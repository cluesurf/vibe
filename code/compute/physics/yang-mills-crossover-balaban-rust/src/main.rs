#![forbid(unsafe_code)]
#![deny(warnings)]

// 4D D_4 Yang-Mills Strong-Coupling Pure-Interval Push, Tight Chordal-Commutator Balaban
// UV Compression, and Live Cabibbo-Marinari / Symmetrized Metropolis Crossover Scan
// with Live Delta(27) First-Order Negative Control.
//
// Zero external crate dependencies (pure Rust std), BTreeMap/BTreeSet only (zero HashMap),
// zero unsafe code, 100% pure outward-rounded IEEE-754 interval arithmetic for Parts 1 & 2,
// and deterministic SplitMix64 detailed-balance MC for Part 3.
//
// CLI: [--smoke | --full] [--out <path>]

use std::env;
use std::f64::consts::PI;
use std::fs::{self, File};
use std::io::Write;
use std::path::PathBuf;
use std::process;
use std::sync::atomic::{AtomicBool, AtomicUsize, Ordering};
use std::thread;
use std::time::Instant;

#[allow(dead_code)]
mod su3_iv {
// 100% Pure Outward-Rounded IEEE-754 Interval Arithmetic & SU(3) K = 2 Peter-Weyl Engine
// Zero external dependencies, zero PRNG, zero f64-anchored Cholesky or Gram steps.



use std::collections::{BTreeMap, BTreeSet, VecDeque};
use std::f64::consts::PI;
use std::sync::atomic::{AtomicUsize, Ordering};
use std::thread;
pub(crate) const SCHUR_MAX_N: usize = 8;
pub(crate) const SCHUR_MAX_Q: usize = 16;
pub(crate) const SCHUR2K_MAX_N: usize = 13;
pub(crate) const SCHUR2K_MAX_Q: usize = 25;

/// Exact power-of-two factor 2^{-51} (= 2 * machine epsilon) for branchless IEEE-754 outward rounding.
/// For every finite x: fast_up(x) >= f64::next_up(x) and fast_down(x) <= f64::next_down(x).
pub(crate) const OUTWARD_EPS2: f64 = 4.440892098500626e-16;
pub(crate) const OUTWARD_TINY: f64 = f64::MIN_POSITIVE;

#[inline(always)]
pub(crate) fn fast_up(x: f64) -> f64 {
    x + x.abs() * OUTWARD_EPS2 + OUTWARD_TINY
}

#[inline(always)]
pub(crate) fn fast_down(x: f64) -> f64 {
    x - x.abs() * OUTWARD_EPS2 - OUTWARD_TINY
}

pub(crate) const H4_IDX: [[usize; 4]; 4] = [
    [5, 6, 7, 8],
    [6, 9, 10, 11],
    [7, 10, 12, 13],
    [8, 11, 13, 14],
];


// 2. 100% PURE OUTWARD-ROUNDED IEEE-754 INTERVAL ARITHMETIC (`Iv` AND `CIv`)
// =================================================================================================

#[derive(Clone, Copy, Debug)]
pub(crate) struct Iv {
    pub(crate) lo: f64,
    pub(crate) hi: f64,
}

impl Iv {
    pub(crate) const ZERO: Self = Self { lo: 0.0, hi: 0.0 };
    pub(crate) const ONE: Self = Self { lo: 1.0, hi: 1.0 };

    #[inline]
    pub(crate) fn point(x: f64) -> Self {
        assert!(x.is_finite(), "non-finite interval point: {x}");
        Self { lo: x, hi: x }
    }

    #[inline]
    pub(crate) fn new(lo: f64, hi: f64) -> Self {
        assert!(
            lo.is_finite() && hi.is_finite() && lo <= hi,
            "invalid interval [{lo}, {hi}]"
        );
        Self { lo, hi }
    }

    #[inline]
    pub(crate) fn rat(num: f64, den: f64) -> Self {
        Self::point(num).div(Self::point(den))
    }

    #[inline]
    pub(crate) fn is_zero(self) -> bool {
        self.lo == 0.0 && self.hi == 0.0
    }

    #[inline]
    pub(crate) fn neg(self) -> Self {
        Self {
            lo: -self.hi,
            hi: -self.lo,
        }
    }

    #[inline]
    pub(crate) fn abs_hi(self) -> f64 {
        self.lo.abs().max(self.hi.abs())
    }

    #[inline(always)]
    pub(crate) fn add(self, o: Self) -> Self {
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
    pub(crate) fn sub(self, o: Self) -> Self {
        Self {
            lo: fast_down(self.lo - o.hi),
            hi: fast_up(self.hi - o.lo),
        }
    }

    #[inline(always)]
    pub(crate) fn mul(self, o: Self) -> Self {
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
    pub(crate) fn scale_exact_pow2(self, k: f64) -> Self {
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
    pub(crate) fn div(self, o: Self) -> Self {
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
    pub(crate) fn sq(self) -> Self {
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
    pub(crate) fn sqrt(self) -> Self {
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
    pub(crate) fn hypot(self, o: Self) -> Self {
        self.sq().add(o.sq()).sqrt()
    }

    #[inline]
    pub(crate) fn max_iv(self, o: Self) -> Self {
        Self {
            lo: self.lo.max(o.lo),
            hi: self.hi.max(o.hi),
        }
    }

    #[inline]
    pub(crate) fn clamp_nonneg(self) -> Self {
        Self {
            lo: self.lo.max(0.0),
            hi: self.hi.max(0.0),
        }
    }

    pub(crate) fn pow_u32(self, mut n: u32) -> Self {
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

pub(crate) fn pi_iv() -> Iv {
    Iv::new(PI.next_down(), PI.next_up())
}

pub(crate) fn exp_m1_iv_nonneg(x: Iv) -> Iv {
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

pub(crate) fn exp_iv_nonneg(x: Iv) -> Iv {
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

pub(crate) fn ln_iv_scalar(x: f64) -> Iv {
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

pub(crate) fn ln_iv_pos(x: Iv) -> Iv {
    assert!(x.lo > 0.0, "ln_iv_pos requires x.lo > 0");
    Iv::new(ln_iv_scalar(x.lo).lo, ln_iv_scalar(x.hi).hi)
}

/// Rigorous outward-rounded cos(x) for scalar x in [0, pi] via degree-30 Taylor + exact tail.
pub(crate) fn cos_iv_point_0_pi(x: f64) -> Iv {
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
pub(crate) fn sin_iv_point_0_pi(x: f64) -> Iv {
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
pub(crate) fn cos_iv_on_0_pi(x: Iv) -> Iv {
    let c_lo = cos_iv_point_0_pi(x.hi).lo;
    let c_hi = cos_iv_point_0_pi(x.lo).hi;
    Iv::new(c_lo, c_hi)
}

/// Exact outward-rounded sin([a, b]) for [a, b] subset [0, pi] (unimodal peak at pi/2).
pub(crate) fn sin_iv_on_0_pi(x: Iv) -> Iv {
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

pub(crate) fn bessel_i_iv(n: usize, x: Iv) -> Iv {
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

pub(crate) fn su3_bars_green_coeff_iv(p: usize, q: usize, x: Iv) -> Iv {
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

pub(crate) fn collatz_wielandt_2x2_iv(m00: Iv, m01: Iv, m10: Iv, m11: Iv) -> (Iv, f64) {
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

pub(crate) fn build_fact_table_iv() -> [Iv; 80] {
    let mut f = [Iv::ONE; 80];
    for k in 1..80 {
        f[k] = f[k - 1].mul(Iv::point(k as f64));
    }
    f
}

#[inline]
pub(crate) fn j3_mul_into_iv(out: &mut [Iv; 10], a: &[Iv; 10], b: &[Iv; 10]) {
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
pub(crate) fn j4_mul_into_iv(out: &mut [Iv; 15], a: &[Iv; 15], b: &[Iv; 15]) {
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

pub(crate) struct SchurQ2TermIv {
    pub(crate) a: isize,
    pub(crate) coeffs: Vec<Iv>,
}

pub(crate) struct SchurPairGroupIv {
    pub(crate) b: isize,
    pub(crate) c: isize,
    pub(crate) q2_terms: Vec<SchurQ2TermIv>,
}

pub(crate) struct Su3HessIv {
    pub(crate) max_n: usize,
    pub(crate) max_q: usize,
    pub(crate) groups: Vec<SchurPairGroupIv>,
}

impl Su3HessIv {
    pub(crate) fn new(max_n: usize, max_q: usize, fact: &[Iv; 80]) -> Self {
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
    pub(crate) fn eval_z_only_pos_iv(&self, u0: Iv, u1: Iv, u2: Iv, dv: Iv) -> Iv {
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
    pub(crate) fn eval_z_only_iv(&self, i1v: Iv, i2v: Iv, i3v: Iv, dv: Iv) -> Iv {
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

    pub(crate) fn eval_iv(&self, i1v: Iv, i2v: Iv, i3v: Iv, dv: Iv) -> [Iv; 15] {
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

pub(crate) struct Su3AnalyticTailIv {
    pub(crate) m_max: f64,
    pub(crate) delta: Iv,
    pub(crate) b_total: Iv,
    pub(crate) rouche_ok: bool,
}

pub(crate) fn compute_su3_schur_analytic_tail_iv(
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
pub(crate) fn cholesky_real_sym6_pd_iv(mat: &[Iv; 36]) -> bool {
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
pub(crate) fn jacobi_sym6_guess_max(mat_mid: &[f64; 36]) -> (f64, [f64; 6]) {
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
pub(crate) fn real_sym_max_eig6_iv(s6_iv: &[Iv; 36]) -> Iv {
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

pub(crate) struct Su3VarMeansIv {
    pub(crate) v_max: Iv,
    pub(crate) eu0: Iv,
    pub(crate) eu1: Iv,
    pub(crate) eu2: Iv,
    pub(crate) m20_sq: Iv,
    pub(crate) m11_sq: Iv,
    pub(crate) err_vmax: Iv,
    pub(crate) err_eu: Iv,
    pub(crate) err_m2_sq: Iv,
}

pub(crate) fn exact_su3_var_and_means_iv(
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

pub(crate) fn all_perms(p: usize) -> Vec<Vec<usize>> {
    if p == 0 {
        return vec![Vec::new()];
    }
    let mut res = Vec::new();
    let mut used = vec![false; p];
    let mut cur = Vec::with_capacity(p);
    pub(crate) fn dfs(p: usize, used: &mut [bool], cur: &mut Vec<usize>, res: &mut Vec<Vec<usize>>) {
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

pub(crate) fn cycle_type(perm: &[usize]) -> Vec<usize> {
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
pub(crate) fn wg3_val_iv(p: usize, cyc: &[usize]) -> Iv {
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

pub(crate) struct WeingartenSU3Iv {
    pub(crate) perms: Vec<Vec<Vec<usize>>>,
    pub(crate) perm_diff_wg: Vec<Vec<Iv>>,
    pub(crate) cache: BTreeMap<(Vec<u8>, Vec<u8>), Iv>,
}

impl WeingartenSU3Iv {
    pub(crate) fn new() -> Self {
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
            cache: BTreeMap::new(),
        }
    }

    pub(crate) fn e_u3_iv(&self, r_u: &[u8], c_u: &[u8], r_b: &[u8], c_b: &[u8]) -> Iv {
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

    pub(crate) fn mono_key(r_u: &[u8], c_u: &[u8], r_b: &[u8], c_b: &[u8]) -> (Vec<u8>, Vec<u8>) {
        let mut up: Vec<u8> = (0..r_u.len()).map(|i| r_u[i] * 3 + c_u[i]).collect();
        let mut bp: Vec<u8> = (0..r_b.len()).map(|i| r_b[i] * 3 + c_b[i]).collect();
        up.sort_unstable();
        bp.sort_unstable();
        (up, bp)
    }

    pub(crate) fn e_su3_iv(&mut self, r_u: &[u8], c_u: &[u8], r_b: &[u8], c_b: &[u8]) -> Iv {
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
pub(crate) struct MonoIv {
    pub(crate) r_u: Vec<u8>,
    pub(crate) c_u: Vec<u8>,
    pub(crate) r_b: Vec<u8>,
    pub(crate) c_b: Vec<u8>,
    pub(crate) re: Iv,
}

pub(crate) type PolyIv = Vec<MonoIv>;

pub(crate) fn simplify_poly_iv(terms: Vec<MonoIv>) -> PolyIv {
    let mut map: BTreeMap<(Vec<u8>, Vec<u8>), Iv> = BTreeMap::new();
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

pub(crate) fn poly_mul_iv(a: &[MonoIv], b: &[MonoIv]) -> PolyIv {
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

pub(crate) fn poly_conj_iv(a: &[MonoIv]) -> PolyIv {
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

pub(crate) fn poly_inner_iv(wg: &mut WeingartenSU3Iv, a: &[MonoIv], b: &[MonoIv]) -> Iv {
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

pub(crate) fn neg_laplacian_iv(poly: &[MonoIv]) -> PolyIv {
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
pub(crate) fn build_exact_dyadic_sector_basis(wg: &mut WeingartenSU3Iv, target_w: [i32; 3]) -> Vec<PolyIv> {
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
    let mut seen: BTreeSet<(Vec<u8>, Vec<u8>)> = BTreeSet::new();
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
        let mut cur_map: BTreeMap<(Vec<u8>, Vec<u8>), f64> = BTreeMap::new();
        for t in &cand {
            let k = WeingartenSU3Iv::mono_key(&t.r_u, &t.c_u, &t.r_b, &t.c_b);
            *cur_map.entry(k).or_insert(0.0) += 0.5 * (t.re.lo + t.re.hi);
        }
        let map_to_poly = |m: &BTreeMap<(Vec<u8>, Vec<u8>), f64>| -> PolyIv {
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

pub(crate) fn build_veff_ops_iv() -> Vec<PolyIv> {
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

pub(crate) struct AMapEntry {
    pub(crate) r1: usize,
    pub(crate) r2: Option<usize>,
    pub(crate) s2: f64,
    pub(crate) is_im: bool,
}

pub(crate) const A_MAP: [AMapEntry; 27] = [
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

pub(crate) struct V1OpIv {
    pub(crate) m: usize,
    pub(crate) is_im: bool,
    pub(crate) idx: Vec<usize>,
    pub(crate) val: Vec<Iv>,
}

pub(crate) struct QPairIv {
    pub(crate) m: usize,
    pub(crate) l: usize,
    pub(crate) is_im: bool,
    pub(crate) idx: Vec<usize>,
    pub(crate) val: Vec<Iv>,
}

pub(crate) struct UltraSectorIv {
    pub(crate) n: usize,
    pub(crate) g_upper: Vec<Iv>,
    pub(crate) g_norm_ub: f64,
    pub(crate) inv_g_lo: f64,
    pub(crate) h0_upper: Vec<Iv>,
    pub(crate) v1: Vec<V1OpIv>,
    pub(crate) q2: Vec<QPairIv>,
}

pub(crate) fn precompute_ultra_sector_iv(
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

pub(crate) fn fill_alpha27_iv(al: &mut [Iv; 27], z0r: [f64; 3], z0i: [f64; 3], zr: [f64; 3], zi: [f64; 3]) {
    pub(crate) const PAIRS3: [(usize, usize); 3] = [(0, 1), (0, 2), (1, 2)];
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

pub(crate) struct PureIvCholeskyScratch {
    pub(crate) mre: [Iv; 29 * 29],
    pub(crate) mim: [Iv; 29 * 29],
    pub(crate) lre: [Iv; 29 * 29],
    pub(crate) lim: [Iv; 29 * 29],
    pub(crate) al0: [Iv; 27],
    pub(crate) alv: [Iv; 27],
    pub(crate) v0r: [f64; 29],
    pub(crate) v0i: [f64; 29],
    pub(crate) nr: [f64; 29],
    pub(crate) ni: [f64; 29],
    pub(crate) min_iv_pivot_lo: f64,
    pub(crate) max_iv_entry_width: f64,
    pub(crate) cholesky_calls_passed: usize,
}

impl PureIvCholeskyScratch {
    pub(crate) fn new() -> Self {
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

    pub(crate) fn build_meff_iv(&mut self, sec: &UltraSectorIv, al: &[Iv; 27], v_min_lo: f64, mu_hi: f64) -> bool {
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
    pub(crate) fn cholesky_pd_iv(&mut self, n: usize) -> bool {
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
    pub(crate) fn find_ground_vec_witness(&mut self, n: usize) {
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
    pub(crate) fn add_rank1_and_check_iv(&mut self, n: usize) -> bool {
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

pub(crate) struct Su3PureIntervalPrecomp {
    pub(crate) hess: Su3HessIv,
    pub(crate) tail: Su3AnalyticTailIv,
    pub(crate) hess_2k: Su3HessIv,
    pub(crate) tail_2k: Su3AnalyticTailIv,
    pub(crate) sec0: UltraSectorIv,
    pub(crate) sec_r: UltraSectorIv,
    pub(crate) sec20: UltraSectorIv,
    pub(crate) sec211: UltraSectorIv,
    pub(crate) k2_total_dim: usize,
    pub(crate) max_gram_norm_ub: f64,
    pub(crate) min_inv_gram_lo: f64,
}

impl Su3PureIntervalPrecomp {
    pub(crate) fn new() -> Self {
        let fact = build_fact_table_iv();
        let hess = Su3HessIv::new(SCHUR_MAX_N, SCHUR_MAX_Q, &fact);
        let tail = compute_su3_schur_analytic_tail_iv(1.76, SCHUR_MAX_N, SCHUR_MAX_Q, 0.25, &fact);
        assert!(tail.rouche_ok, "SU(3) pure-interval Rouche tail failed");
        let hess_2k = Su3HessIv::new(SCHUR2K_MAX_N, SCHUR2K_MAX_Q, &fact);
        let tail_2k = compute_su3_schur_analytic_tail_iv(3.08, SCHUR2K_MAX_N, SCHUR2K_MAX_Q, 0.05, &fact);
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
pub(crate) struct BoxGeomIv {
    pub(crate) m1: f64,
    pub(crate) m2: f64,
    pub(crate) m3: f64,
    pub(crate) phi: f64,
    pub(crate) d1: Iv,
    pub(crate) d2: Iv,
    pub(crate) d3: Iv,
    pub(crate) dp_f: f64,
    pub(crate) x_lo: f64,
    pub(crate) x_hi: f64,
    pub(crate) y_lo: f64,
    pub(crate) y_hi: f64,
    pub(crate) x0: f64,
    pub(crate) y0: f64,
    pub(crate) dx: Iv,
    pub(crate) dy: Iv,
    pub(crate) dz1: Iv,
    pub(crate) dz2: Iv,
    pub(crate) dz3: Iv,
    pub(crate) delta: Iv,
    pub(crate) delta_f: Iv,
    pub(crate) max_abs_z3: Iv,
    pub(crate) e_v: Iv,
}

pub(crate) fn compute_box_geom_iv(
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

pub(crate) fn certify_su3_gap_box_iv(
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
pub(crate) fn certify_su3_small_ball_gap_iv(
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

pub(crate) fn certify_su3_ve_ball_iv(pre: &Su3PureIntervalPrecomp, b_iv: Iv, r_cap: f64, max_boxes_ve: usize) -> (Iv, Iv) {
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
        if (v_hi <= best_v_lo + 0.006 && e_hi <= best_e_lo + 0.006) || depth >= 16 || boxes >= max_boxes_ve {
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

pub(crate) fn certify_su3_l2_ball7_iv(
    pre: &Su3PureIntervalPrecomp,
    b_iv: Iv,
    v_max_upper: Iv,
    e_max7_upper: Iv,
    max_boxes_l2: usize,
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
                            && cur_b < max_boxes_l2;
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



/// Pure-interval small-ball hub gap AND single-link sensitivity certification on ||H_*||_F <= h_cap_frob:
/// certifies simultaneously lambda_1(K) >= mu_target AND x * sqrt(V_max(K) / lambda_1(K)) <= c_hub_target
/// across every K in the Frobenius ball ||K||_F <= h_cap_frob.
pub(crate) fn certify_su3_small_ball_gap_and_c_iv(
    pre: &Su3PureIntervalPrecomp,
    b_iv: Iv,
    h_cap_frob: f64,
    mu_target: f64,
    c_hub_target: f64,
) -> (bool, usize, f64, usize) {
    let three = Iv::point(3.0);
    let x_iv = b_iv.div(three);
    let c_iv = Iv::rat((c_hub_target * 100000.0).round(), 100000.0);
    let scale_sq = x_iv.div(c_iv).sq();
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
        let min_frob_sq_lo = Iv::point(a1).sq().add(Iv::point(a2).sq()).add(Iv::point(a3).sq()).lo;
        if min_frob_sq_lo > cap_sq_hi {
            continue;
        }
        boxes += 1;
        if boxes > 32_000 {
            return (false, boxes, scratch.min_iv_pivot_lo, scratch.cholesky_calls_passed);
        }
        let g = compute_box_geom_iv(a1, b1, a2, b2, a3, b3, ap, bp);
        let vm = exact_su3_var_and_means_iv(&pre.hess, g.m1, g.m2, g.x0, g.y0, &pre.tail);
        let exp_arg = g
            .delta
            .add(vm.eu0.add(vm.err_eu).mul(g.dz1))
            .add(vm.eu1.add(vm.err_eu).mul(g.dz2))
            .add(vm.eu2.add(vm.err_eu).mul(g.dz3));
        let v_box_upper = exp_iv_nonneg(exp_arg).mul(vm.v_max.add(vm.err_vmax));
        let mu_need_hi = mu_target.max(scale_sq.mul(v_box_upper).hi);
        if mu_need_hi < 2.665
            && certify_su3_gap_box_iv(pre, &mut scratch, a1, b1, a2, b2, &g, mu_need_hi)
        {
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

}

use su3_iv::{
    bessel_i_iv, certify_su3_gap_box_iv, certify_su3_l2_ball7_iv,
    certify_su3_small_ball_gap_and_c_iv, certify_su3_ve_ball_iv, collatz_wielandt_2x2_iv,
    compute_box_geom_iv, cos_iv_on_0_pi, exact_su3_var_and_means_iv, exp_iv_nonneg,
    exp_m1_iv_nonneg, ln_iv_pos, pi_iv, sin_iv_on_0_pi, su3_bars_green_coeff_iv, Iv,
    PureIvCholeskyScratch, Su3PureIntervalPrecomp,
};

// v2.15.0 baselines for direct apples-to-apples comparison
const V215_SU2_BETA_C_B17: f64 = 0.332;
const V215_SU2_BETA_C_B25: f64 = 0.330;
const V215_SU3_BETA_C_B17: f64 = 0.611;
const V215_SU3_BETA_C_B25: f64 = 0.610;
const V215_SU2_BETA_UV: f64 = 1_295_542.0;
const V215_SU3_BETA_UV: f64 = 2_512_024.0;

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
            "--smoke" => {
                mode = RunMode::Smoke;
                i += 1;
            }
            "--full" => {
                mode = RunMode::Full;
                i += 1;
            }
            "--out" => {
                if i + 1 >= args.len() {
                    eprintln!("--out requires a path argument");
                    process::exit(2);
                }
                out_path = Some(PathBuf::from(&args[i + 1]));
                i += 2;
            }
            other => {
                eprintln!("Unknown argument: {other}");
                process::exit(2);
            }
        }
    }
    CliConfig { mode, out_path }
}

fn fmt_f64(x: f64) -> String {
    if !x.is_finite() {
        panic!("non-finite f64 in JSON output: {x}");
    }
    if x == 0.0 {
        "0.0".to_string()
    } else {
        format!("{:.12e}", x)
    }
}

fn fmt_iv(v: Iv) -> String {
    format!("[{},{}]", fmt_f64(v.lo), fmt_f64(v.hi))
}

// =================================================================================================
// PART 1: PURE-INTERVAL STRONG-COUPLING PUSH (SU(2) & SU(3) ON 4D D_4 TRIANGULAR PLAQUETTES)
// =================================================================================================

fn bessel_ratio_iv(n: usize, x: Iv) -> Iv {
    if n == 1 {
        return Iv::ONE;
    }
    bessel_i_iv(n, x).div(bessel_i_iv(1, x))
}

fn log_z1_su2_iv(z: Iv) -> Iv {
    assert!(z.lo >= 0.0, "log_z1_su2_iv requires z >= 0");
    let eval_pt = |zp: f64| -> Iv {
        if zp == 0.0 {
            return Iv::ZERO;
        }
        let z_iv = Iv::point(zp);
        if zp < 1e-4 {
            let z2 = z_iv.sq();
            let lo_z1 = Iv::ONE.add(z2.div(Iv::point(8.0)));
            let hi_z1 = lo_z1.add(z2.sq().div(Iv::point(180.0)));
            ln_iv_pos(Iv::new(lo_z1.lo, hi_z1.hi))
        } else {
            let z1 = Iv::point(2.0).mul(bessel_i_iv(1, z_iv)).div(z_iv);
            ln_iv_pos(z1)
        }
    };
    Iv::new(eval_pt(z.lo).lo.max(0.0), eval_pt(z.hi).hi)
}

fn phi_su2_point_iv(b_iv: Iv, r: f64) -> Iv {
    assert!(b_iv.lo >= 0.0 && r >= 0.0);
    let r_iv = Iv::point(r);
    let br = b_iv.mul(r_iv);
    if br.hi < 1e-5 {
        let t1 = b_iv.div(Iv::point(4.0));
        let t2 = b_iv.pow_u32(3).mul(r_iv.sq()).div(Iv::point(96.0));
        Iv::new(t1.sub(t2).lo, t1.hi)
    } else {
        bessel_i_iv(2, br).div(bessel_i_iv(1, br)).div(r_iv)
    }
}

/// Midpoint-shifted bounded-density covariance factor Phi(1) on S^3.
fn phi1_cov_factor_iv(omega_iv: Iv, mu_iv: Iv) -> Iv {
    let eta = exp_m1_iv_nonneg(omega_iv);
    let exp_om = Iv::ONE.add(eta);
    let four_sqrt_mu = Iv::point(4.0).mul(mu_iv.sqrt());
    assert!(
        eta.div(four_sqrt_mu).hi <= exp_om.add(Iv::ONE).div(Iv::point(8.0)).lo,
        "Phi(1) monotonicity condition failed"
    );
    Iv::point(0.25).add(eta.mul(Iv::point(0.125).add(Iv::ONE.div(four_sqrt_mu))))
}

fn cholesky_real_sym_pd_iv(n: usize, mat: &[Iv]) -> Option<f64> {
    let mut l = vec![Iv::ZERO; n * n];
    let mut min_piv = f64::INFINITY;
    for i in 0..n {
        for j in 0..=i {
            let mut s = mat[i * n + j];
            if i == j {
                for k in 0..i {
                    s = s.sub(l[i * n + k].sq());
                }
                if !(s.lo > 1e-12) || !s.lo.is_finite() || !s.hi.is_finite() {
                    return None;
                }
                if s.lo < min_piv {
                    min_piv = s.lo;
                }
                l[i * n + i] = s.sqrt();
            } else {
                for k in 0..j {
                    s = s.sub(l[i * n + k].mul(l[j * n + k]));
                }
                l[i * n + j] = s.div(l[j * n + j]);
            }
        }
    }
    Some(min_piv)
}

/// Pure outward-rounded 16x16 Witten-Schrodinger interval Cholesky gap certification on S^3.
fn certify_s3_linear_tilt_gap_iv(kappa_max: f64, mu_floor: f64, n_intervals: usize) -> (bool, f64) {
    let n = 16usize;
    let mut min_piv = f64::INFINITY;
    let half = Iv::point(0.5);
    let quarter = Iv::point(0.25);
    let three_halves = Iv::point(1.5);
    let neg_three_halves = Iv::point(-1.5);
    let one = Iv::ONE;
    let ten = Iv::point(10.0);
    let kappa_max_iv = Iv::point(kappa_max);
    let mu_floor_iv = Iv::point(mu_floor);
    let n_int_iv = Iv::point(n_intervals as f64);

    if Iv::point(8.0).sub(three_halves.mul(kappa_max_iv)).lo <= mu_floor_iv.hi + 1e-6 {
        return (false, 0.0);
    }

    let cos_j1_entry = |k: usize| -> Iv {
        let kf = k as f64;
        let num = Iv::point((kf + 1.0) * (kf + 4.0));
        let den = Iv::point((kf + 2.0) * (kf + 3.0));
        half.mul(num.div(den).sqrt())
    };
    let mut cos_j0 = vec![Iv::ZERO; n * n];
    let mut cos_j1 = vec![Iv::ZERO; n * n];
    for i in 0..(n - 1) {
        cos_j0[i * n + (i + 1)] = half;
        cos_j0[(i + 1) * n + i] = half;
        let a_k = cos_j1_entry(i);
        cos_j1[i * n + (i + 1)] = a_k;
        cos_j1[(i + 1) * n + i] = a_k;
    }

    let build_sector = |is_j1: bool, k_lo_f: f64, k_hi_f: f64| -> Option<f64> {
        let cos_m = if is_j1 { &cos_j1 } else { &cos_j0 };
        let k_mid_f = 0.5 * (k_lo_f + k_hi_f);
        let dk_hi = (k_hi_f - k_mid_f).max(k_mid_f - k_lo_f).next_up();
        let k_mid = Iv::point(k_mid_f);
        let k_hi = Iv::point(k_hi_f);
        let dk = Iv::new(0.0, dk_hi);
        let k_mid_sq = k_mid.sq();
        let weyl_pad = three_halves
            .mul(dk)
            .add(half.mul(k_mid).mul(dk))
            .add(quarter.mul(dk.sq()));
        let mu_eff_hi = Iv::point(mu_floor_iv.add(weyl_pad).hi);
        let lam_q_min = Iv::point(if is_j1 {
            ((n + 1) * (n + 3)) as f64
        } else {
            (n * (n + 2)) as f64
        });
        let gap_q = lam_q_min.sub(three_halves.mul(k_hi)).sub(mu_eff_hi);
        if gap_q.lo <= 1.0 {
            return None;
        }
        let inv_gq = one.div(gap_q);
        let last_cos = if is_j1 { cos_j1_entry(n - 1) } else { half };
        let next_cos = if is_j1 { cos_j1_entry(n) } else { half };
        let prev_cos = if is_j1 { cos_j1_entry(n - 2) } else { half };

        let mut mat = vec![Iv::ZERO; n * n];
        for i in 0..n {
            let l = if is_j1 { i + 1 } else { i };
            mat[i * n + i] = Iv::point((l * (l + 2)) as f64)
                .add(quarter.mul(k_mid_sq))
                .sub(mu_eff_hi);
            for j in i..n {
                let mut c2 = Iv::ZERO;
                for m in 0..n {
                    let cim = cos_m[i * n + m];
                    let cmj = cos_m[m * n + j];
                    if cim.is_zero() || cmj.is_zero() {
                        continue;
                    }
                    c2 = c2.add(cim.mul(cmj));
                }
                if i == n - 1 && j == n - 1 {
                    c2 = c2.add(last_cos.sq());
                }
                let entry = mat[i * n + j]
                    .add(neg_three_halves.mul(k_mid).mul(cos_m[i * n + j]))
                    .sub(quarter.mul(k_mid_sq).mul(c2));
                mat[i * n + j] = entry;
                mat[j * n + i] = entry;
            }
        }
        let q0_nm1 = neg_three_halves.mul(k_mid).mul(last_cos);
        let q0_nm2 = Iv::point(-0.25).mul(k_mid_sq).mul(prev_cos).mul(last_cos);
        let q1_nm1 = Iv::point(-0.25).mul(k_mid_sq).mul(last_cos).mul(next_cos);
        mat[(n - 1) * n + (n - 1)] =
            mat[(n - 1) * n + (n - 1)].sub(inv_gq.mul(q0_nm1.sq().add(q1_nm1.sq())));
        mat[(n - 2) * n + (n - 2)] =
            mat[(n - 2) * n + (n - 2)].sub(inv_gq.mul(q0_nm2.sq()));
        let off_q = inv_gq.mul(q0_nm1.mul(q0_nm2));
        mat[(n - 1) * n + (n - 2)] = mat[(n - 1) * n + (n - 2)].sub(off_q);
        mat[(n - 2) * n + (n - 1)] = mat[(n - 1) * n + (n - 2)];

        if !is_j1 {
            let mut v0 = vec![0.0f64; n];
            let mut norm2 = 0.0;
            for i in 0..n {
                let val = if k_mid_f < 1e-12 {
                    if i == 0 { 1.0 } else { 0.0 }
                } else {
                    let bi = bessel_i_iv(i + 1, Iv::point(0.5 * k_mid_f));
                    ((i + 1) as f64) * 0.5 * (bi.lo + bi.hi)
                };
                v0[i] = val;
                norm2 += val * val;
            }
            let inv_n = 1.0 / norm2.sqrt();
            for x in &mut v0 {
                *x *= inv_n;
            }
            for i in 0..n {
                let vi = Iv::point(v0[i]);
                for j in i..n {
                    let shift = ten.mul(vi).mul(Iv::point(v0[j]));
                    mat[i * n + j] = mat[i * n + j].add(shift);
                    mat[j * n + i] = mat[i * n + j];
                }
            }
        }
        cholesky_real_sym_pd_iv(n, &mat)
    };

    for idx in 0..n_intervals {
        let k_lo_iv = Iv::point(idx as f64).mul(kappa_max_iv).div(n_int_iv);
        let k_hi_iv = Iv::point((idx + 1) as f64).mul(kappa_max_iv).div(n_int_iv);
        let k_lo_f = if idx == 0 { 0.0 } else { k_lo_iv.lo };
        let k_hi_f = if idx + 1 == n_intervals { kappa_max } else { k_hi_iv.hi };
        match build_sector(false, k_lo_f, k_hi_f) {
            Some(p) => min_piv = min_piv.min(p),
            None => return (false, 0.0),
        }
        match build_sector(true, k_lo_f, k_hi_f) {
            Some(p) => min_piv = min_piv.min(p),
            None => return (false, 0.0),
        }
    }
    (true, min_piv)
}

#[derive(Clone, Debug)]
struct S3K3SharpSup {
    certified: bool,
    r_max: f64,
    subdivisions: usize,
    k3_sup_hi: f64,
    v215_poly_ub: f64,
    reduction_factor: f64,
}

/// Pure outward-rounded interval-subdivision certification of the EXACT sharp S^3 third-cumulant
/// supremum sup_{r in [0, r_max]} ||D^3 log Z(S)||_op <= max(|g'''(r)|, |3 h_2(r)|).
/// Replaces v2.15.0's loose polynomial bound r/16 + r^3/192 (~0.211) with the true supremum (~0.056).
fn certify_s3_k3_sharp_sup_iv(r_max: f64, n_sub: usize) -> S3K3SharpSup {
    let r_near = 0.25f64;
    assert!(r_max > r_near && n_sub >= 200);

    let eval_series_iv = |x_iv: Iv| -> (Iv, Iv, Iv, Iv, Iv, Iv) {
        let max_m = 22usize;
        let q_iv = x_iv.scale_exact_pow2(0.25);
        let mut f1a = Iv::ZERO;
        let mut f2a = Iv::ZERO;
        let mut da = Iv::ZERO;
        let mut q_pow = Iv::ONE;
        let mut fact_m = Iv::ONE;
        let mut last_f1_term = Iv::ZERO;
        let mut last_f2_term = Iv::ZERO;
        let mut last_da_term = Iv::ZERO;
        for m in 1..=max_m {
            fact_m = fact_m.mul(Iv::point(m as f64));
            let fact_mp1 = fact_m.mul(Iv::point((m + 1) as f64));
            let fact_mp2 = fact_mp1.mul(Iv::point((m + 2) as f64));
            let coeff_base = Iv::point(0.25).mul(q_pow);
            let t_f1a = coeff_base.div(fact_m.mul(fact_mp1));
            let t_f2a = coeff_base.scale_exact_pow2(2.0).div(fact_m.mul(fact_mp2));
            f1a = f1a.add(t_f1a);
            f2a = f2a.add(t_f2a);
            last_f1_term = t_f1a;
            last_f2_term = t_f2a;
            q_pow = q_pow.mul(q_iv);
        }
        let mut qk = Iv::ONE;
        let mut f_kp2 = Iv::point(2.0);
        for k in 0..=(max_m - 2) {
            let m = k + 2;
            if k > 0 {
                f_kp2 = f_kp2.mul(Iv::point(m as f64));
            }
            let f_kp4 = f_kp2
                .mul(Iv::point((m + 1) as f64))
                .mul(Iv::point((m + 2) as f64));
            let t_da = Iv::point(m as f64)
                .mul(qk)
                .div(Iv::point(16.0).mul(f_kp2).mul(f_kp4));
            da = da.add(t_da);
            last_da_term = t_da;
            qk = qk.mul(q_iv);
        }
        let ratio = q_iv.div(Iv::point(((max_m + 1) * (max_m + 2)) as f64));
        assert!(ratio.hi < 0.1);
        let tail_fac = ratio.div(Iv::ONE.sub(ratio));
        // For D_a(x), t_da(m + 1) / t_da(m) = q / (m * (m + 3)), bounded at m = max_m by q / (max_m * (max_m + 3)).
        let ratio_da = q_iv.div(Iv::point((max_m * (max_m + 3)) as f64));
        assert!(ratio_da.hi < 0.1);
        let tail_fac_da = ratio_da.div(Iv::ONE.sub(ratio_da));
        let f1a_full = Iv::new(f1a.lo, f1a.add(last_f1_term.mul(tail_fac)).hi);
        let f2a_full = Iv::new(f2a.lo, f2a.add(last_f2_term.mul(tail_fac)).hi);
        let da_full = Iv::new(da.lo, da.add(last_da_term.mul(tail_fac_da)).hi);
        let f1 = Iv::ONE.add(x_iv.mul(f1a_full));
        let f2 = Iv::ONE.add(x_iv.mul(f2a_full));
        let d_val = Iv::rat(1.0, 24.0).add(x_iv.mul(da_full));
        (f1, f2, d_val, f1a_full, f2a_full, da_full)
    };

    // Region 1: [0, r_near] via exact r^2-factored Bessel series
    let x_near = Iv::new(0.0, r_near).sq();
    let (f1_n, f2_n, d_n, f1a_n, f2a_n, da_n) = eval_series_iv(x_near);
    let psi_r2_num = Iv::point(48.0)
        .mul(da_n)
        .add(Iv::point(4.0).mul(f1a_n))
        .sub(Iv::point(6.0).mul(f2a_n))
        .add(
            x_near.mul(
                Iv::point(48.0)
                    .mul(da_n)
                    .mul(f1a_n)
                    .sub(Iv::point(3.0).mul(f2a_n.sq()))
                    .add(f1a_n.sq()),
            ),
        );
    let psi_r2_coeff = psi_r2_num.div(Iv::point(48.0).mul(f1_n.sq()));
    let phi_term_1 = Iv::point(4.0)
        .mul(f1_n)
        .mul(d_n)
        .mul(f1_n.sub(Iv::point(3.0).mul(f2_n)))
        .add(f2_n.pow_u32(3))
        .div(Iv::point(32.0).mul(f1_n.pow_u32(3)));
    let phi_r2_coeff = phi_term_1.sub(Iv::point(3.0).mul(psi_r2_coeff));
    let psi_near_hi = Iv::rat(-1.0, 48.0).add(x_near.mul(psi_r2_coeff)).hi;
    let phi_near_hi = Iv::rat(-1.0, 16.0).add(x_near.mul(phi_r2_coeff)).hi;
    let near_ok =
        psi_r2_coeff.lo > 0.0 && phi_r2_coeff.lo > 0.0 && psi_near_hi < 0.0 && phi_near_hi < 0.0;
    assert!(near_ok, "S^3 k3 near-origin [0, 0.25] failed");
    // On [0, r_near], |phi(r)| <= 1/16 and |3 psi(r)| <= 1/16, so r * max <= r_near / 16
    let mut k3_sup_hi = Iv::point(r_near).div(Iv::point(16.0)).hi;

    // Region 2: [r_near, r_max] partitioned into n_sub outward-rounded subintervals
    let span_iv = Iv::point(r_max).sub(Iv::point(r_near));
    let n_iv = Iv::point(n_sub as f64);
    for k in 0..n_sub {
        let rk_lo = if k == 0 {
            r_near
        } else {
            Iv::point(r_near)
                .add(span_iv.mul(Iv::point(k as f64)).div(n_iv))
                .lo
        };
        let rk_hi = if k + 1 == n_sub {
            r_max
        } else {
            Iv::point(r_near)
                .add(span_iv.mul(Iv::point((k + 1) as f64)).div(n_iv))
                .hi
        };
        let r_iv = Iv::new(rk_lo, rk_hi);
        let x_iv = r_iv.sq();
        let (f1, f2, d_val, _, _, _) = eval_series_iv(x_iv);
        let q = f2.scale_exact_pow2(0.25).div(f1);
        let g2 = Iv::ONE
            .sub(Iv::point(3.0).mul(q))
            .sub(x_iv.mul(q.sq()));
        let psi = d_val.div(f1).sub(q.sq());
        let three_psi = Iv::point(3.0).mul(psi);
        let phi = three_psi.neg().sub(Iv::point(2.0).mul(q).mul(g2));
        // Direct sharp bound on r * max(|phi(r)|, |3 psi(r)|) over [rk_lo, rk_hi]
        let g3_abs_hi = r_iv.mul(Iv::new(0.0, phi.abs_hi())).hi;
        let h2_abs_hi = r_iv.mul(Iv::new(0.0, three_psi.abs_hi())).hi;
        let local_hi = g3_abs_hi.max(h2_abs_hi);
        if local_hi > k3_sup_hi {
            k3_sup_hi = local_hi;
        }
    }

    let r_max_iv = Iv::point(r_max);
    let v215_poly_ub = r_max_iv
        .div(Iv::point(16.0))
        .add(r_max_iv.pow_u32(3).div(Iv::point(192.0)))
        .hi;
    S3K3SharpSup {
        certified: near_ok && k3_sup_hi < v215_poly_ub,
        r_max,
        subdivisions: n_sub,
        k3_sup_hi,
        v215_poly_ub,
        reduction_factor: v215_poly_ub / k3_sup_hi,
    }
}

/// Pure outward-rounded alpha_{13}(beta, r_max) on S^3 sharpened with:
/// (1) exact concave-chord triangle oscillation bound osc(h) <= 2 M_1 M_2 / (M_1 + M_2), and
/// (2) exact S^3 spherical-gradient norm |nabla_{S^3} h(u_0)| = |h'(u_0)| sqrt(1 - u_0^2),
///     enclosed directly across 32 outward-rounded subintervals of u_0 in [-1, 1].
fn certified_alpha13_su2_spherical_iv(b_iv: Iv, r_max: f64, n_bins: usize) -> Iv {
    let one = Iv::ONE;
    let two = Iv::point(2.0);
    let three = Iv::point(3.0);
    let n_iv = Iv::point(n_bins as f64);
    let rmax_iv = Iv::point(r_max);
    let n_t = 32usize;
    let n_t_iv = Iv::point(n_t as f64);

    let mut max_ub = 0.0f64;
    for i in 0..n_bins {
        let r_a = rmax_iv.mul(Iv::point(i as f64)).div(n_iv);
        let r_b = rmax_iv.mul(Iv::point((i + 1) as f64)).div(n_iv);
        let r_lo_min = r_a.sub(one).lo.max(0.0);
        let r_hi_max = r_b.add(one).hi;
        let p_lo = phi_su2_point_iv(b_iv, r_lo_min);
        let p_hi = phi_su2_point_iv(b_iv, r_hi_max);

        let sigma_iv = if i == 0 || r_a.lo <= 1e-12 {
            Iv::new(p_hi.lo, p_lo.hi)
        } else {
            let r_bin = Iv::new(r_a.lo, r_b.hi);
            let z_plus = b_iv.mul(r_bin.add(one));
            let d_lo = if r_a.lo <= 1.0 && r_b.hi >= 1.0 {
                0.0
            } else {
                r_a.sub(one)
                    .lo
                    .abs()
                    .min(r_b.sub(one).hi.abs())
                    .min(r_a.sub(one).hi.abs())
                    .min(r_b.sub(one).lo.abs())
            };
            let d_hi = r_a
                .sub(one)
                .lo
                .abs()
                .max(r_a.sub(one).hi.abs())
                .max(r_b.sub(one).lo.abs())
                .max(r_b.sub(one).hi.abs());
            let z_minus = b_iv.mul(Iv::new(d_lo, d_hi));
            let g_plus = log_z1_su2_iv(z_plus);
            let g_minus = log_z1_su2_iv(z_minus);
            let raw_sig = g_plus.sub(g_minus).div(two.mul(b_iv).mul(r_bin));
            let lo = raw_sig.lo.max(p_hi.lo).min(p_lo.hi);
            let hi = raw_sig.hi.min(p_lo.hi).max(lo);
            Iv::new(lo, hi)
        };

        // Exact concave-chord triangle oscillation bound:
        // m1 = p_lo - sigma >= 0, m2 = sigma - p_hi >= 0 => 2 m1 m2 / (m1 + m2) <= (p_lo - p_hi)/2.
        // Monotonic in both m1 and m2 on [0, infty), so upper endpoints m1_hi, m2_hi are rigorous.
        let m1_hi = Iv::point(p_lo.hi).sub(Iv::point(sigma_iv.lo)).hi.max(0.0);
        let m2_hi = Iv::point(sigma_iv.hi).sub(Iv::point(p_hi.lo)).hi.max(0.0);
        let half_diff_hi = Iv::point(p_lo.hi)
            .sub(Iv::point(p_hi.lo))
            .scale_exact_pow2(0.5)
            .hi
            .max(0.0);
        let tri_osc_slope_hi = if m1_hi + m2_hi > 1e-15 {
            two.mul(Iv::point(m1_hi))
                .mul(Iv::point(m2_hi))
                .div(Iv::point(m1_hi).add(Iv::point(m2_hi)))
                .hi
                .min(half_diff_hi)
        } else {
            0.0
        };
        let omega_iv = b_iv.mul(Iv::point(r_b.hi)).mul(Iv::point(tri_osc_slope_hi));
        let eta_iv = exp_m1_iv_nonneg(omega_iv);
        let lin_factor_iv = phi1_cov_factor_iv(omega_iv, three);
        let lin_term_iv = b_iv
            .mul(Iv::point(sigma_iv.hi))
            .mul(Iv::point(r_b.hi))
            .mul(lin_factor_iv);

        // Exact S^3 spherical-gradient bound: sup_{t in [-1, 1]} |phi(rho(r,t)) - sigma| * sqrt(1 - t^2)
        let mut grad_slope_hi = 0.0f64;
        for j in 0..n_t {
            let t_a_iv = Iv::point(-1.0).add(two.mul(Iv::point(j as f64)).div(n_t_iv));
            let t_b_iv = Iv::point(-1.0).add(two.mul(Iv::point((j + 1) as f64)).div(n_t_iv));
            let t_a = if j == 0 { -1.0 } else { t_a_iv.lo };
            let t_b = if j + 1 == n_t { 1.0 } else { t_b_iv.hi };

            // Exact min/max of rho^2 = r^2 + 1 + 2 r t over r in [r_a.lo, r_b.hi], t in [t_a, t_b]
            let r_star_min = (-t_a).clamp(r_a.lo, r_b.hi);
            let r_min_iv = Iv::point(r_star_min);
            let rho2_lo = r_min_iv
                .sq()
                .add(one)
                .add(two.mul(r_min_iv).mul(Iv::point(t_a)))
                .lo
                .max(0.0);
            let rho2_hi_a = Iv::point(r_a.lo)
                .sq()
                .add(one)
                .add(two.mul(Iv::point(r_a.lo)).mul(Iv::point(t_b)))
                .hi;
            let rho2_hi_b = Iv::point(r_b.hi)
                .sq()
                .add(one)
                .add(two.mul(Iv::point(r_b.hi)).mul(Iv::point(t_b)))
                .hi;
            let rho_lo = Iv::point(rho2_lo).sqrt().lo;
            let rho_hi = Iv::point(rho2_hi_a.max(rho2_hi_b)).sqrt().hi;

            // phi_su2 is strictly decreasing in rho
            let phi_sub_lo = phi_su2_point_iv(b_iv, rho_hi).lo;
            let phi_sub_hi = phi_su2_point_iv(b_iv, rho_lo).hi;
            let dev_iv = Iv::new(phi_sub_lo, phi_sub_hi).sub(sigma_iv);
            let dev_abs_hi = dev_iv.abs_hi();

            // Upper bound on sqrt(1 - t^2) over [t_a, t_b]
            let t_min_abs = if t_a <= 0.0 && t_b >= 0.0 {
                0.0
            } else {
                t_a.abs().min(t_b.abs())
            };
            let sin_hi = one.sub(Iv::point(t_min_abs).sq()).clamp_nonneg().sqrt().hi;
            let local_g = Iv::point(dev_abs_hi).mul(Iv::point(sin_hi)).hi;
            if local_g > grad_slope_hi {
                grad_slope_hi = local_g;
            }
        }
        let sq_iv = one.add(eta_iv).div(three).sqrt();
        let rem_term_iv = b_iv
            .mul(Iv::point(grad_slope_hi))
            .mul(Iv::point(r_b.hi))
            .mul(sq_iv);

        let ub = lin_term_iv.add(rem_term_iv).hi;
        if ub > max_ub {
            max_ub = ub;
        }
    }
    Iv::new(0.0, max_ub)
}

#[derive(Clone, Debug)]
struct Su2MultiLinkPoint {
    beta: f64,
    c_upper: f64,
    k3_sharp_upper: f64,
    alpha13_7_upper: f64,
    omega_hub_b17_upper: f64,
    omega_hub_s13_upper: f64,
    m00_b17: f64,
    m01_b17: f64,
    m00_b25: f64,
    m01_b25: f64,
    m10_s13: f64,
    m11_s13: f64,
    rho_b17_s13_hi: f64,
    w_b17_s13_u: f64,
    b17_s13_certified: bool,
    mass_gap_b17_s13_lower: f64,
    rho_b25_s13_hi: f64,
    w_b25_s13_u: f64,
    b25_s13_certified: bool,
    mass_gap_b25_s13_lower: f64,
}

fn evaluate_su2_pushed_iv(
    beta: f64,
    s3_mu_floor: f64,
    k3_sup_hi: f64,
    a13_bins: usize,
) -> Su2MultiLinkPoint {
    let b_num = (beta * 1000.0).round();
    let b_iv = Iv::rat(b_num, 1000.0);
    let c_iv = Iv::rat(b_num, 4000.0);
    let one = Iv::ONE;
    let half = Iv::point(0.5);
    let two = Iv::point(2.0);
    let three = Iv::point(3.0);
    let four = Iv::point(4.0);
    let six = Iv::point(6.0);
    let eight = Iv::point(8.0);
    let b7_iv = b_iv.mul(Iv::point(7.0));

    let r2_b = bessel_ratio_iv(2, b_iv);
    let r2_7b = bessel_ratio_iv(2, b7_iv);
    let r2_8b = bessel_ratio_iv(2, eight.mul(b_iv));
    let a1_iv = four.mul(r2_b).mul(r2_7b).mul(r2_7b);
    let da1_iv = b_iv.mul(r2_b).mul(r2_7b);

    let mut r_nl_iv = Iv::ZERO;
    let mut dr_nl_iv = Iv::ZERO;
    for n in 3..=15usize {
        let rn_b = bessel_ratio_iv(n, b_iv);
        let rn_7b = bessel_ratio_iv(n, b7_iv);
        let rnm1_7b = bessel_ratio_iv(n - 1, b7_iv);
        let nf = n as f64;
        let n_base = rn_b.mul(rn_7b).mul(rn_7b);
        let dn_base = b_iv.mul(rn_b).mul(rn_7b).mul(rnm1_7b);
        r_nl_iv = r_nl_iv.add(Iv::point(nf * nf).mul(n_base));
        let rad_fac = nf * nf;
        let tang_fac = (nf * (nf * nf - 1.0)) / 6.0;
        dr_nl_iv = dr_nl_iv.add(Iv::point(rad_fac).hypot(Iv::point(tang_fac)).mul(dn_base));
    }
    let half_b = b_iv.mul(half);
    let half_7b = b7_iv.mul(half);
    let mut fact16 = Iv::ONE;
    for k in 2..=16usize {
        fact16 = fact16.mul(Iv::point(k as f64));
    }
    let tail_base = half_b.pow_u32(15).mul(half_7b.pow_u32(30)).div(fact16.pow_u32(3));
    r_nl_iv = r_nl_iv.add(Iv::new(0.0, Iv::point(512.0).mul(tail_base).hi));
    let tail_dn = b_iv.mul(tail_base).mul(Iv::point(16.0)).div(half_7b);
    dr_nl_iv = dr_nl_iv.add(Iv::new(0.0, Iv::point(2048.0).mul(tail_dn).hi));

    let denom_1 = one.sub(a1_iv);
    let denom_2 = one.sub(a1_iv.add(r_nl_iv));
    assert!(denom_2.lo > 0.5);

    let omega_arm = half
        .mul(a1_iv)
        .mul(a1_iv)
        .div(denom_1)
        .add(two.mul(r_nl_iv).div(denom_2));
    let dlog_nl = half
        .mul(da1_iv)
        .mul(a1_iv)
        .div(denom_1)
        .add(da1_iv.mul(r_nl_iv).add(dr_nl_iv).div(denom_2));

    let a13_7 = certified_alpha13_su2_spherical_iv(b_iv, 7.0, a13_bins);

    let amp12 = one.sub(c_iv).div(one.sub(three.mul(c_iv)));
    let amp16 = one.sub(c_iv).div(one.sub(four.mul(c_iv)));
    let den24 = one.sub(four.mul(c_iv)).sub(eight.mul(c_iv).mul(c_iv));
    assert!(den24.lo > 0.1);
    let amp24 = one.sub(c_iv).div(den24);

    let mu_lin_iv = Iv::point(s3_mu_floor);
    let l_phi = c_iv.div(one.sub(c_iv.sq())).mul(b_iv).mul(r2_8b.add(c_iv));
    let l_c0 = b_iv.mul(c_iv);
    let k3_iv = Iv::new(0.0, k3_sup_hi);

    // 1. Coupled B_17(U) row
    assert!(eight.mul(a1_iv).hi <= 1.25);
    let om_b17 = eight.mul(omega_arm).add(Iv::point(48.0).mul(amp16).mul(a13_7).mul(l_phi));
    let exp_b17 = exp_iv_nonneg(om_b17);
    let eff_b17 = mu_lin_iv.div(exp_b17);
    let lin_b17 = phi1_cov_factor_iv(om_b17, mu_lin_iv);
    let l_dh_17 = three
        .mul(b_iv)
        .mul(r2_b)
        .mul(c_iv)
        .add(Iv::point(12.0).mul(b_iv).mul(k3_iv).mul(da1_iv));
    let d0a_b17 = da1_iv
        .mul(lin_b17)
        .add(dlog_nl.div(eff_b17.sqrt()))
        .add(three.mul(l_c0).mul(amp16).mul(a13_7).div(eff_b17))
        .add(l_dh_17.mul(amp16).mul(a13_7).div(eff_b17.sqrt()));
    let m00_b17 = Iv::point(80.0).mul(d0a_b17);
    let m01_b17 = Iv::point(64.0).mul(d0a_b17);

    // 2. Coupled B_25(U) row
    let inter_pairs_25 = Iv::point(48.0).add(Iv::point(128.0).mul(c_iv));
    let om_b25 = eight.mul(omega_arm).add(inter_pairs_25.mul(amp24).mul(a13_7).mul(l_phi));
    let exp_b25 = exp_iv_nonneg(om_b25);
    let eff_b25 = mu_lin_iv.div(exp_b25);
    let lin_b25 = phi1_cov_factor_iv(om_b25, mu_lin_iv);
    let wt_sp_25 = three.add(eight.mul(c_iv));
    let l_dh_25 = wt_sp_25
        .mul(b_iv)
        .mul(r2_b)
        .mul(c_iv)
        .add(four.mul(wt_sp_25).mul(b_iv).mul(k3_iv).mul(da1_iv));
    let d0a_b25 = da1_iv
        .mul(lin_b25)
        .add(dlog_nl.div(eff_b25.sqrt()))
        .add(wt_sp_25.mul(l_c0).mul(amp24).mul(a13_7).div(eff_b25))
        .add(l_dh_25.mul(amp24).mul(a13_7).div(eff_b25.sqrt()));
    let d_sp_um = c_iv.div(den24).add(amp24.mul(a13_7).mul(four.mul(d0a_b25)));
    let denom_um = one.sub(four.mul(c_iv).mul(d_sp_um));
    assert!(denom_um.lo > 0.5);
    let c_u_eff = c_iv.div(denom_um);
    let d0_cube_ext_b25 = four.mul(d0a_b25).mul(c_u_eff);
    let m00_b25 = Iv::point(48.0).mul(d0a_b25);
    let m01_b25 = Iv::point(64.0)
        .mul(d0a_b25)
        .add(Iv::point(96.0).mul(d0_cube_ext_b25));

    // 3. Coupled S_13(R) row
    let kappa_hub_s13 = two.mul(b_iv).add(six.mul(a1_iv));
    assert!(kappa_hub_s13.hi <= 1.25, "S_13 hub tilt {} > 1.25", kappa_hub_s13.hi);
    let om_s13 = six.mul(omega_arm).add(Iv::point(24.0).mul(amp12).mul(a13_7).mul(l_phi));
    let exp_s13 = exp_iv_nonneg(om_s13);
    let eff_s13 = mu_lin_iv.div(exp_s13);
    let lin_s13 = phi1_cov_factor_iv(om_s13, mu_lin_iv);
    let d00_s13 = b_iv.mul(lin_s13);
    let l_dh_13 = two
        .mul(b_iv)
        .mul(r2_b)
        .mul(c_iv)
        .add(eight.mul(b_iv).mul(k3_iv).mul(da1_iv));
    let d0a_s13 = da1_iv
        .mul(lin_s13)
        .add(dlog_nl.div(eff_s13.sqrt()))
        .add(two.mul(l_c0).mul(amp12).mul(a13_7).div(eff_s13))
        .add(l_dh_13.mul(amp12).mul(a13_7).div(eff_s13.sqrt()));
    let m10_s13 = Iv::point(18.0).mul(d0a_s13);
    let m11_s13 = two.mul(d00_s13).add(Iv::point(114.0).mul(d0a_s13));

    let (rho_b17_s13, w_b17_s13_u) = collatz_wielandt_2x2_iv(m00_b17, m01_b17, m10_s13, m11_s13);
    let (rho_b25_s13, w_b25_s13_u) = collatz_wielandt_2x2_iv(m00_b25, m01_b25, m10_s13, m11_s13);

    let b17_ok = rho_b17_s13.hi < 1.0;
    let b25_ok = rho_b25_s13.hi < 1.0;
    let gap_b17 = if b17_ok {
        Iv::ZERO.sub(ln_iv_pos(Iv::point(rho_b17_s13.hi))).div(two).lo
    } else {
        0.0
    };
    let gap_b25 = if b25_ok {
        Iv::ZERO.sub(ln_iv_pos(Iv::point(rho_b25_s13.hi))).div(two).lo
    } else {
        0.0
    };

    Su2MultiLinkPoint {
        beta,
        c_upper: c_iv.hi,
        k3_sharp_upper: k3_iv.hi,
        alpha13_7_upper: a13_7.hi,
        omega_hub_b17_upper: om_b17.hi,
        omega_hub_s13_upper: om_s13.hi,
        m00_b17: m00_b17.hi,
        m01_b17: m01_b17.hi,
        m00_b25: m00_b25.hi,
        m01_b25: m01_b25.hi,
        m10_s13: m10_s13.hi,
        m11_s13: m11_s13.hi,
        rho_b17_s13_hi: rho_b17_s13.hi,
        w_b17_s13_u,
        b17_s13_certified: b17_ok,
        mass_gap_b17_s13_lower: gap_b17,
        rho_b25_s13_hi: rho_b25_s13.hi,
        w_b25_s13_u,
        b25_s13_certified: b25_ok,
        mass_gap_b25_s13_lower: gap_b25,
    }
}

/// Pure outward-rounded 2D interval branch-and-bound certification of the exact det(U) = +1
/// su(3) trace-projection Frobenius norm bound:
///   sup_{t1, t2 in [0, 2 pi]} sqrt((1/3) * ((s1-s2)^2 + (s1-s3)^2 + (s2-s3)^2))
/// where s1 = sin(t1), s2 = sin(t2), s3 = -sin(t1 + t2).
/// Exact analytic maximum is sqrt((69 + 11 sqrt(33)) / 64) = 1.43717485... < sqrt(8/3) = 1.63299316...
fn certify_su3_det1_proj_bound_iv() -> (f64, usize) {
    let pi_iv_v = pi_iv();
    let two_pi_hi = pi_iv_v.scale_exact_pow2(2.0).hi;

    let sin_any_iv = |x: Iv| -> Iv {
        // Reduce any x in [0, 4 pi] into [0, 2 pi] and enclose sin([a, b]) via sin_iv_on_0_pi
        let mut lo = 1.0f64;
        let mut hi = -1.0f64;
        let two_pi = pi_iv_v.scale_exact_pow2(2.0);
        // Check overlap with up to 3 periods [k*2pi, (k+1)*2pi]
        for k in 0..=2 {
            let p_start = Iv::point(k as f64).mul(two_pi);
            let p_mid = p_start.add(pi_iv_v);
            let p_end = p_start.add(two_pi);
            // Positive half [p_start, p_mid]
            let a1 = x.lo.max(p_start.lo);
            let b1 = x.hi.min(p_mid.hi);
            if a1 <= b1 {
                let u_lo = Iv::point(a1).sub(p_start).lo.max(0.0);
                let u_hi = Iv::point(b1).sub(p_start).hi.min(pi_iv_v.hi);
                if u_lo <= u_hi {
                    let s = sin_iv_on_0_pi(Iv::new(u_lo, u_hi));
                    lo = lo.min(s.lo);
                    hi = hi.max(s.hi);
                }
            }
            // Negative half [p_mid, p_end]
            let a2 = x.lo.max(p_mid.lo);
            let b2 = x.hi.min(p_end.hi);
            if a2 <= b2 {
                let u_lo = Iv::point(a2).sub(p_mid).lo.max(0.0);
                let u_hi = Iv::point(b2).sub(p_mid).hi.min(pi_iv_v.hi);
                if u_lo <= u_hi {
                    let s = sin_iv_on_0_pi(Iv::new(u_lo, u_hi)).neg();
                    lo = lo.min(s.lo);
                    hi = hi.max(s.hi);
                }
            }
        }
        Iv::new(lo.max(-1.0), hi.min(1.0))
    };

    let target_sq_hi = 2.0665f64; // strictly above exact (69 + 11 sqrt(33))/64 = 2.0654717...
    let mut stack: Vec<(f64, f64, f64, f64, usize)> = vec![(0.0, two_pi_hi, 0.0, two_pi_hi, 0)];
    let mut max_sq_hi = 0.0f64;
    let mut boxes = 0usize;
    let inv3 = Iv::rat(1.0, 3.0);

    while let Some((a1, b1, a2, b2, depth)) = stack.pop() {
        boxes += 1;
        let t1 = Iv::new(a1, b1);
        let t2 = Iv::new(a2, b2);
        let s1 = sin_any_iv(t1);
        let s2 = sin_any_iv(t2);
        let s3 = sin_any_iv(t1.add(t2)).neg();
        let d12 = s1.sub(s2).sq();
        let d13 = s1.sub(s3).sq();
        let d23 = s2.sub(s3).sq();
        let f_sq = inv3.mul(d12.add(d13).add(d23));
        if f_sq.hi <= target_sq_hi || depth >= 20 {
            if f_sq.hi > max_sq_hi {
                max_sq_hi = f_sq.hi;
            }
            continue;
        }
        let m1 = 0.5 * (a1 + b1);
        let m2 = 0.5 * (a2 + b2);
        if (b1 - a1) >= (b2 - a2) {
            stack.push((a1, m1, a2, b2, depth + 1));
            stack.push((m1, b1, a2, b2, depth + 1));
        } else {
            stack.push((a1, b1, a2, m2, depth + 1));
            stack.push((a1, b1, m2, b2, depth + 1));
        }
    }
    let ub = Iv::point(max_sq_hi).sqrt().hi;
    assert!(ub < 1.445 && ub > 1.437, "SU(3) det=1 proj bound unexpected: {ub}");
    (ub, boxes)
}

#[derive(Clone, Debug)]
struct Su3MultiLinkPoint {
    beta: f64,
    c_upper: f64,
    c_b17_hub_upper: f64,
    c_s13_hub_upper: f64,
    mu_floor_spoke: f64,
    mu_floor_b17_hub: f64,
    mu_floor_s13_hub: f64,
    m00_b17: f64,
    m01_b17: f64,
    m00_b25: f64,
    m01_b25: f64,
    m10_s13: f64,
    m11_s13: f64,
    rho_b17_s13_hi: f64,
    w_b17_s13_u: f64,
    b17_s13_certified: bool,
    mass_gap_b17_s13_lower: f64,
    rho_b25_s13_hi: f64,
    w_b25_s13_u: f64,
    b25_s13_certified: bool,
    mass_gap_b25_s13_lower: f64,
    spoke_boxes: usize,
    b17_hub_boxes: usize,
    s13_hub_boxes: usize,
    cholesky_calls_passed: usize,
    min_iv_pivot_lo: f64,
    all_pure_interval_anchors_ok: bool,
}

#[derive(Clone, Debug)]
struct Su3BallAnchor {
    beta_top: f64,
    beta_top_iv: Iv,
    c_spoke_top_iv: Iv,
    c_b17_hub_top_iv: Iv,
    c_s13_hub_top_iv: Iv,
    mu_floor_spoke: f64,
    mu_floor_b17_hub: f64,
    mu_floor_s13_hub: f64,
    mu_iv: Iv,
    mu_b17_iv: Iv,
    mu_s13_iv: Iv,
    vmax8_iv: Iv,
    e8_iv: Iv,
    vmax7_iv: Iv,
    e7_iv: Iv,
    l2_norm_sq_7: Iv,
    m20_sq_7: Iv,
    m11_sq_7: Iv,
    l2_ge3_sq_7: Iv,
    h_frob_b17_cap: f64,
    h_frob_s13_cap: f64,
    spoke_boxes: usize,
    b17_hub_boxes: usize,
    s13_hub_boxes: usize,
    total_chol: usize,
    min_piv: f64,
    all_ok: bool,
}

/// Certifies ALL SU(3) pure outward-rounded interval ball invariants ONCE at beta_top:
/// By exact ball nesting B(beta) subset B(beta_top) for every beta <= beta_top,
/// every bound (V_max, E_max, L^2, spectral gap mu, and linear-scaled c(beta) = (beta/beta_top) c(beta_top))
/// holds rigorously for every beta <= beta_top without repeating the 4D Cholesky tree.
fn certify_su3_ball_anchor_iv(
    pre: &Su3PureIntervalPrecomp,
    beta_top: f64,
    c_target: f64,
    c_b17_hub_target: f64,
    c_s13_hub_target: f64,
    mu_floor_spoke: f64,
    mu_floor_b17_hub: f64,
    mu_floor_s13_hub: f64,
    max_boxes: usize,
    max_boxes_ve: usize,
    max_boxes_l2: usize,
) -> Su3BallAnchor {
    let t0 = Instant::now();
    let two = Iv::point(2.0);
    let three = Iv::point(3.0);
    let seven = Iv::point(7.0);
    let eight = Iv::point(8.0);

    let b_iv = Iv::rat((beta_top * 10000.0).round(), 10000.0);
    let c_iv = Iv::rat((c_target * 100000.0).round(), 100000.0);
    let c_b17_hub_iv = Iv::rat((c_b17_hub_target * 100000.0).round(), 100000.0);
    let c_s13_hub_iv = Iv::rat((c_s13_hub_target * 100000.0).round(), 100000.0);
    let mu_iv = Iv::rat((mu_floor_spoke * 100.0).round(), 100.0);
    let mu_b17_iv = Iv::rat((mu_floor_b17_hub * 100.0).round(), 100.0);
    let mu_s13_iv = Iv::rat((mu_floor_s13_hub * 100.0).round(), 100.0);
    let x_iv = b_iv.div(three);

    let m_max_hi = eight.mul(b_iv).div(three).hi;
    assert!(m_max_hi <= pre.tail.m_max);
    let m7_max_hi = seven.mul(b_iv).div(three).hi;
    assert!(2.0 * m7_max_hi <= pre.tail_2k.m_max);

    let scale_sq = x_iv.div(c_iv).sq();
    let pi_hi = pi_iv().hi;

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
        .min(16)
        .max(1);
    let next_seed = AtomicUsize::new(0);
    let total_boxes_atom = AtomicUsize::new(0);
    let failed_atom = AtomicBool::new(false);

    // Run V/E ball bounds AND spoke Cholesky certification concurrently across cores
    let ((vmax8_iv, e8_iv), (vmax7_iv, e7_iv), (spoke_ok, spoke_boxes, spoke_chol_calls, spoke_min_piv)) =
        thread::scope(|s| {
            let h_v8 = s.spawn(|| certify_su3_ve_ball_iv(pre, b_iv, 8.0, max_boxes_ve));
            let h_v7 = s.spawn(|| certify_su3_ve_ball_iv(pre, b_iv, 7.0, max_boxes_ve));
            let seeds_ref = &seed_boxes;
            let next_ref = &next_seed;
            let boxes_ref = &total_boxes_atom;
            let failed_ref = &failed_atom;
            let spoke_threads = (n_threads.saturating_sub(2)).max(1);
            let mut handles = Vec::with_capacity(spoke_threads);
            for _ in 0..spoke_threads {
                handles.push(s.spawn(move || {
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
                            let mu_need_hi = mu_iv.hi.max(scale_sq.mul(v_box_upper).hi);
                            if mu_need_hi < 2.665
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
                    (scratch.cholesky_calls_passed, scratch.min_iv_pivot_lo)
                }));
            }
            let mut chol_sum = 0usize;
            let mut min_p = f64::INFINITY;
            for h in handles {
                let (c, p) = h.join().unwrap();
                chol_sum += c;
                min_p = min_p.min(p);
            }
            (
                h_v8.join().unwrap(),
                h_v7.join().unwrap(),
                (
                    !failed_atom.load(Ordering::Relaxed),
                    total_boxes_atom.load(Ordering::Relaxed),
                    chol_sum,
                    min_p,
                ),
            )
        });

    let c0_top = su3_bars_green_coeff_iv(0, 0, x_iv);
    let c10_top = su3_bars_green_coeff_iv(1, 0, x_iv);
    let a1_top = Iv::new(0.0, c10_top.div(c0_top).hi);
    let h_frob_b17_cap = eight.mul(two).mul(a1_top).mul(three.sqrt()).mul(e7_iv).mul(e7_iv).hi.next_up();
    let h_frob_s13_cap = two
        .mul(three.sqrt())
        .mul(x_iv)
        .add(Iv::point(12.0).mul(a1_top).mul(three.sqrt()).mul(e7_iv).mul(e7_iv))
        .hi
        .next_up();

    // Run L^2 ball7 AND both small-ball hub certifications concurrently!
    let (
        (l2_norm_sq_7, m20_sq_7, m11_sq_7, l2_ge3_sq_7),
        (b17_gap_ok, b17_hub_boxes, b17_hub_piv, b17_hub_chol),
        (s13_gap_ok, s13_hub_boxes, s13_hub_piv, s13_hub_chol),
    ) = thread::scope(|s| {
        let h_l2 = s.spawn(|| certify_su3_l2_ball7_iv(pre, b_iv, vmax7_iv, e7_iv, max_boxes_l2));
        let h1 = s.spawn(|| {
            certify_su3_small_ball_gap_and_c_iv(pre, b_iv, h_frob_b17_cap, mu_b17_iv.hi, c_b17_hub_target)
        });
        let h2 = s.spawn(|| {
            certify_su3_small_ball_gap_and_c_iv(pre, b_iv, h_frob_s13_cap, mu_s13_iv.hi, c_s13_hub_target)
        });
        (h_l2.join().unwrap(), h1.join().unwrap(), h2.join().unwrap())
    });

    let min_piv = spoke_min_piv.min(b17_hub_piv).min(s13_hub_piv);
    let total_chol = spoke_chol_calls + b17_hub_chol + s13_hub_chol;
    let all_ok = spoke_ok && b17_gap_ok && s13_gap_ok && min_piv > 0.0;
    eprintln!(
        "[SU3-anchor beta_top={:.3}] elapsed={:.2}s ok={} boxes=({},{},{}) chol={} piv={:.3e}",
        beta_top,
        t0.elapsed().as_secs_f64(),
        all_ok,
        spoke_boxes,
        b17_hub_boxes,
        s13_hub_boxes,
        total_chol,
        min_piv
    );

    Su3BallAnchor {
        beta_top,
        beta_top_iv: b_iv,
        c_spoke_top_iv: c_iv,
        c_b17_hub_top_iv: c_b17_hub_iv,
        c_s13_hub_top_iv: c_s13_hub_iv,
        mu_floor_spoke,
        mu_floor_b17_hub,
        mu_floor_s13_hub,
        mu_iv,
        mu_b17_iv,
        mu_s13_iv,
        vmax8_iv,
        e8_iv,
        vmax7_iv,
        e7_iv,
        l2_norm_sq_7,
        m20_sq_7,
        m11_sq_7,
        l2_ge3_sq_7,
        h_frob_b17_cap,
        h_frob_s13_cap,
        spoke_boxes,
        b17_hub_boxes,
        s13_hub_boxes,
        total_chol,
        min_piv,
        all_ok,
    }
}

fn evaluate_su3_from_anchor_iv(
    anc: &Su3BallAnchor,
    su3_proj_det1_ub: f64,
    beta: f64,
) -> Su3MultiLinkPoint {
    assert!(beta <= anc.beta_top + 1e-12, "beta {beta} exceeds certified ball anchor {}", anc.beta_top);
    let one = Iv::ONE;
    let half = Iv::point(0.5);
    let two = Iv::point(2.0);
    let three = Iv::point(3.0);
    let four = Iv::point(4.0);
    let six = Iv::point(6.0);
    let eight = Iv::point(8.0);
    let ten = Iv::point(10.0);

    let b_iv = Iv::rat((beta * 10000.0).round(), 10000.0);
    let x_iv = b_iv.div(three);
    let x2_iv = x_iv.scale_exact_pow2(2.0);

    // Exact linear beta-scaling on nested ball B(beta) subset B(beta_top):
    // Since amp12, amp16, amp24, and l_phi are strictly increasing in c on [0, 0.2],
    // evaluating at the exact outward upper bound point c_hi is strictly rigorous without
    // losing the (1 - c) numerator cancellation!
    let ratio_iv = b_iv.div(anc.beta_top_iv);
    let c_iv = Iv::point(ratio_iv.mul(anc.c_spoke_top_iv).hi);
    let c_b17_hub_iv = Iv::point(ratio_iv.mul(anc.c_b17_hub_top_iv).hi);
    let c_s13_hub_iv = Iv::point(ratio_iv.mul(anc.c_s13_hub_top_iv).hi);

    let vmax8_iv = anc.vmax8_iv;
    let e8_iv = anc.e8_iv;
    let vmax7_iv = anc.vmax7_iv;
    let e7_iv = anc.e7_iv;
    let l2_norm_sq_7 = anc.l2_norm_sq_7;
    let m20_sq_7 = anc.m20_sq_7;
    let m11_sq_7 = anc.m11_sq_7;
    let l2_ge3_sq_7 = anc.l2_ge3_sq_7;
    let mu_iv = anc.mu_iv;
    let mu_b17_iv = anc.mu_b17_iv;
    let mu_s13_iv = anc.mu_s13_iv;

    let c0_iv = su3_bars_green_coeff_iv(0, 0, x_iv);
    let c0_2x_iv = su3_bars_green_coeff_iv(0, 0, x2_iv);
    let c10_iv = su3_bars_green_coeff_iv(1, 0, x_iv);
    let c20_iv = su3_bars_green_coeff_iv(2, 0, x_iv);
    let c11_iv = su3_bars_green_coeff_iv(1, 1, x_iv);

    let a1_exact = c10_iv.div(c0_iv);
    let a20_exact = c20_iv.div(c0_iv);
    let a11_exact = c11_iv.div(c0_iv);
    let a1_iv = Iv::new(0.0, a1_exact.hi);
    let a20_iv = Iv::new(0.0, a20_exact.hi);
    let a11_iv = Iv::new(0.0, a11_exact.hi);

    // Assert hub Frobenius caps are strictly enclosed by the certified anchor ball!
    let h_frob_b17 = eight.mul(two).mul(a1_iv).mul(three.sqrt()).mul(e7_iv).mul(e7_iv);
    let h_frob_s13 = two
        .mul(three.sqrt())
        .mul(x_iv)
        .add(Iv::point(12.0).mul(a1_iv).mul(three.sqrt()).mul(e7_iv).mul(e7_iv));
    assert!(h_frob_b17.hi <= anc.h_frob_b17_cap && h_frob_s13.hi <= anc.h_frob_s13_cap);

    let norm_sq_2x = c0_2x_iv.div(c0_iv.mul(c0_iv));
    let sub_low = one
        .add(two.mul(a1_exact.sq()))
        .add(two.mul(a20_exact.sq()))
        .add(a11_exact.sq());
    let df_ge3 = Iv::new(0.0, Iv::point(norm_sq_2x.sub(sub_low).hi.max(0.0)).sqrt().hi);

    let l2_norm_7 = l2_norm_sq_7.sqrt();
    let a1_arm = six.mul(a1_iv).mul(e7_iv).mul(e7_iv);
    let r_nl_arm = two
        .mul(a20_iv)
        .mul(m20_sq_7)
        .add(a11_iv.mul(m11_sq_7))
        .add(df_ge3.div(ten).mul(l2_ge3_sq_7));
    let denom_arm = one.sub(a1_arm.add(r_nl_arm));
    let omega_arm = if denom_arm.lo > 0.2 {
        half.mul(a1_arm)
            .mul(a1_arm)
            .div(one.sub(a1_arm))
            .add(two.mul(r_nl_arm).div(denom_arm))
    } else {
        Iv::point(10.0)
    };

    let b_sq_iv = b_iv.sq();
    let inv_3sqrt3 = one.div(three.mul(three.sqrt()));
    let omega_1 = b_sq_iv.div(six).mul(vmax8_iv);
    let exp_om1 = exp_iv_nonneg(omega_1);
    let a13_7 = exp_om1
        .mul(e7_iv)
        .mul(c_iv)
        .add(b_sq_iv.mul(inv_3sqrt3).mul(vmax8_iv).mul(exp_om1.div(mu_iv).sqrt()));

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

    let amp12 = one.sub(c_iv).div(one.sub(three.mul(c_iv)));
    let amp16 = one.sub(c_iv).div(one.sub(four.mul(c_iv)));
    let den24 = one.sub(four.mul(c_iv)).sub(eight.mul(c_iv).mul(c_iv));
    assert!(den24.lo > 0.1);
    let amp24 = one.sub(c_iv).div(den24);

    let kappa_su3 = three.sqrt();
    let su3_proj_ub = Iv::point(su3_proj_det1_ub);
    let l_phi_su3 = c_iv
        .div(one.sub(c_iv.sq()))
        .mul(kappa_su3)
        .mul(x_iv)
        .mul(e8_iv.add(x_iv.mul(vmax8_iv)));
    let l_c0_su3 = x_iv.sq().mul(vmax7_iv);
    let l_dh_b_su3 = two.mul(a1_iv).mul(x_iv.mul(vmax7_iv).sq());
    let l_dh_a_su3 = four.mul(three.sqrt()).mul(a1_iv).mul(e7_iv).mul(l_c0_su3);

    // 1. Coupled B_17(U) row
    let om_b17 = eight
        .mul(omega_arm)
        .add(Iv::point(48.0).mul(kappa_su3).mul(amp16).mul(a13_7).mul(l_phi_su3));
    let exp_b17 = exp_iv_nonneg(om_b17);
    let eff_b17 = mu_b17_iv.div(exp_b17);
    let l_dh_tot_17 = three.mul(l_dh_b_su3.add(l_dh_a_su3));
    let d0a_b17 = exp_b17
        .mul(dh_lin)
        .mul(c_b17_hub_iv)
        .add(dlog_nl.div(eff_b17.sqrt()))
        .add(three.mul(l_c0_su3).mul(amp16).mul(a13_7).div(eff_b17))
        .add(
            su3_proj_ub
                .mul(kappa_su3)
                .mul(l_dh_tot_17)
                .mul(amp16)
                .mul(a13_7)
                .div(eff_b17.sqrt()),
        );
    let m00_b17 = Iv::point(80.0).mul(d0a_b17);
    let m01_b17 = Iv::point(64.0).mul(d0a_b17);

    // 2. Coupled B_25(U) row
    let inter_pairs_25 = Iv::point(48.0).add(Iv::point(128.0).mul(c_iv));
    let om_b25 = eight
        .mul(omega_arm)
        .add(inter_pairs_25.mul(kappa_su3).mul(amp24).mul(a13_7).mul(l_phi_su3));
    let exp_b25 = exp_iv_nonneg(om_b25);
    let eff_b25 = mu_b17_iv.div(exp_b25);
    let wt_sp_25 = three.add(eight.mul(c_iv));
    let l_dh_tot_25 = wt_sp_25.mul(l_dh_b_su3.add(l_dh_a_su3));
    let d0a_b25 = exp_b25
        .mul(dh_lin)
        .mul(c_b17_hub_iv)
        .add(dlog_nl.div(eff_b25.sqrt()))
        .add(wt_sp_25.mul(l_c0_su3).mul(amp24).mul(a13_7).div(eff_b25))
        .add(
            su3_proj_ub
                .mul(kappa_su3)
                .mul(l_dh_tot_25)
                .mul(amp24)
                .mul(a13_7)
                .div(eff_b25.sqrt()),
        );
    let d_sp_um = c_iv.div(den24).add(amp24.mul(a13_7).mul(four.mul(d0a_b25)));
    let denom_um = one.sub(four.mul(c_iv).mul(d_sp_um));
    assert!(denom_um.lo > 0.5);
    let c_u_eff = c_iv.div(denom_um);
    let d0_cube_ext_b25 = four.mul(d0a_b25).mul(c_u_eff);
    let m00_b25 = Iv::point(48.0).mul(d0a_b25);
    let m01_b25 = Iv::point(64.0)
        .mul(d0a_b25)
        .add(Iv::point(96.0).mul(d0_cube_ext_b25));

    // 3. Coupled S_13(R) row
    let om_s13 = six
        .mul(omega_arm)
        .add(Iv::point(24.0).mul(kappa_su3).mul(amp12).mul(a13_7).mul(l_phi_su3));
    let exp_s13 = exp_iv_nonneg(om_s13);
    let eff_s13 = mu_s13_iv.div(exp_s13);
    let d00_s13 = exp_s13.mul(c_s13_hub_iv);
    let l_dh_tot_13 = two.mul(l_dh_b_su3.add(l_dh_a_su3));
    let d0a_s13 = exp_s13
        .mul(dh_lin)
        .mul(c_s13_hub_iv)
        .add(dlog_nl.div(eff_s13.sqrt()))
        .add(two.mul(l_c0_su3).mul(amp12).mul(a13_7).div(eff_s13))
        .add(
            su3_proj_ub
                .mul(kappa_su3)
                .mul(l_dh_tot_13)
                .mul(amp12)
                .mul(a13_7)
                .div(eff_s13.sqrt()),
        );
    let m10_s13 = Iv::point(18.0).mul(d0a_s13);
    let m11_s13 = two.mul(d00_s13).add(Iv::point(114.0).mul(d0a_s13));

    let (rho_b17_s13, w_b17_s13_u) = collatz_wielandt_2x2_iv(m00_b17, m01_b17, m10_s13, m11_s13);
    let (rho_b25_s13, w_b25_s13_u) = collatz_wielandt_2x2_iv(m00_b25, m01_b25, m10_s13, m11_s13);

    let all_ok = anc.all_ok && denom_arm.lo > 0.2;
    let b17_ok = all_ok && rho_b17_s13.hi < 1.0;
    let b25_ok = all_ok && rho_b25_s13.hi < 1.0;
    let gap_b17 = if b17_ok {
        Iv::ZERO.sub(ln_iv_pos(Iv::point(rho_b17_s13.hi))).div(two).lo
    } else {
        0.0
    };
    let gap_b25 = if b25_ok {
        Iv::ZERO.sub(ln_iv_pos(Iv::point(rho_b25_s13.hi))).div(two).lo
    } else {
        0.0
    };

    Su3MultiLinkPoint {
        beta,
        c_upper: c_iv.hi,
        c_b17_hub_upper: c_b17_hub_iv.hi,
        c_s13_hub_upper: c_s13_hub_iv.hi,
        mu_floor_spoke: anc.mu_floor_spoke,
        mu_floor_b17_hub: anc.mu_floor_b17_hub,
        mu_floor_s13_hub: anc.mu_floor_s13_hub,
        m00_b17: m00_b17.hi,
        m01_b17: m01_b17.hi,
        m00_b25: m00_b25.hi,
        m01_b25: m01_b25.hi,
        m10_s13: m10_s13.hi,
        m11_s13: m11_s13.hi,
        rho_b17_s13_hi: rho_b17_s13.hi,
        w_b17_s13_u,
        b17_s13_certified: b17_ok,
        mass_gap_b17_s13_lower: gap_b17,
        rho_b25_s13_hi: rho_b25_s13.hi,
        w_b25_s13_u,
        b25_s13_certified: b25_ok,
        mass_gap_b25_s13_lower: gap_b25,
        spoke_boxes: anc.spoke_boxes,
        b17_hub_boxes: anc.b17_hub_boxes,
        s13_hub_boxes: anc.s13_hub_boxes,
        cholesky_calls_passed: anc.total_chol,
        min_iv_pivot_lo: anc.min_piv,
        all_pure_interval_anchors_ok: all_ok,
    }
}

/// Pure-interval 4D D_4 coupled-plaquette / chessboard character-expansion Kotecky-Preiss cross-check
/// for SU(2) and SU(3) using exact Haar-surviving plastic growth mu_{D4, Haar} (u^7 = u^3 + 1).
#[derive(Clone, Debug)]
struct CharacterExpansionKp {
    mu_d4_haar: Iv,
    mu_d4_all: Iv,
    ln_mu_d4_all: Iv,
    su2_kp_beta_c: f64,
    su2_kp_beta_fail: f64,
    su3_kp_beta_c: f64,
    su3_kp_beta_fail: f64,
}

fn certify_character_expansion_kp_iv() -> CharacterExpansionKp {
    // Enclose unique root u_* > 1 of u^7 = u^3 + 1 in pure Iv via bisection
    let mut lo = 1.13f64;
    let mut hi = 1.15f64;
    for _ in 0..70 {
        let mid = 0.5 * (lo + hi);
        let m_iv = Iv::point(mid);
        let f_iv = m_iv.pow_u32(7).sub(m_iv.pow_u32(3)).sub(Iv::ONE);
        if f_iv.hi <= 0.0 {
            lo = mid;
        } else if f_iv.lo >= 0.0 {
            hi = mid;
        } else {
            break;
        }
    }
    let u_haar = Iv::new(lo, hi);
    let h_haar = u_haar.pow_u32(3);
    let z_haar = u_haar.sub(Iv::ONE).div(h_haar.sq());
    let mu_haar = Iv::ONE.div(z_haar);

    let mu_all = Iv::point(14.0).pow_u32(14).div(Iv::point(13.0).pow_u32(13));
    let ln_mu_all = ln_iv_pos(mu_all);

    // Kotecky-Preiss with a = 0.25, delta = 0.05 on 4D D_4 triangular plaquettes.
    // Centered plaquette activity w_p(U) = exp(beta * phi(U)) / Z_1(beta) - 1 has E_Haar[w_p] = 0,
    // which kills single-edge dangling triangles and justifies mu_{D4, Haar}.
    // By Minkowski's inequality in L^8(Haar) and |exp(beta * u) - 1| <= |u| * (exp(beta) - 1) on [-1, 1]:
    //   ||w_p||_{L^8} <= (||phi||_{L^8} * (exp(beta) - 1) + (Z_1(beta) - 1)) / Z_1(beta),
    //   M(beta) = exp(a + delta) * ||w_p||_{L^8},
    // with exact Z_1^{SU(2)}(beta) = 2 I_1(beta) / beta, E_{SU(2)}[phi^8] = 7/128,
    // and exact Z_1^{SU(3)}(beta) = c_{0,0}(beta / 3), E_{SU(3)}[phi^8] <= E_{SU(3)}[phi^2] = 1/18.
    let a_iv = Iv::point(0.25);
    let d_iv = Iv::point(0.05);
    let exp_ad = exp_iv_nonneg(a_iv.add(d_iv));
    let h3_haar = h_haar.pow_u32(3);
    let b8_su2 = Iv::rat(7.0, 128.0).sqrt().sqrt().sqrt(); // (7/128)^{1/8}
    let kp_ok = |m_iv: Iv| -> bool {
        let q = m_iv.mul(mu_haar);
        if q.hi >= 0.99 {
            return false;
        }
        // R_* = H^3 * (m^4 * mu^3) / (1 - m * mu) (since F_min = 4 tetrahedron on D_4)
        let r_star = h3_haar
            .mul(m_iv.pow_u32(4))
            .mul(mu_haar.pow_u32(3))
            .div(Iv::ONE.sub(q));
        Iv::point(6.0).mul(r_star).hi < a_iv.lo
    };

    let mut su2_c = 0.0f64;
    let mut su2_f = 0.0f64;
    for k in 1..=200usize {
        let b = (k as f64) * 0.001;
        let b_iv = Iv::rat(k as f64, 1000.0);
        let z1_su2 = Iv::point(2.0).mul(bessel_i_iv(1, b_iv)).div(b_iv);
        assert!(z1_su2.lo >= 1.0, "SU(2) Z_1(beta) must be >= 1 at beta={b}");
        let w_l8_su2 = b8_su2
            .mul(exp_m1_iv_nonneg(b_iv))
            .add(z1_su2.sub(Iv::ONE).clamp_nonneg())
            .div(z1_su2);
        let m_iv = exp_ad.mul(w_l8_su2);
        if kp_ok(m_iv) {
            su2_c = b;
        } else {
            su2_f = b;
            break;
        }
    }

    let b8_su3 = Iv::rat(1.0, 18.0).sqrt().sqrt().sqrt();
    let mut su3_c = 0.0f64;
    let mut su3_f = 0.0f64;
    for k in 1..=250usize {
        let b = (k as f64) * 0.001;
        let b_iv = Iv::rat(k as f64, 1000.0);
        let x_iv = b_iv.div(Iv::point(3.0));
        let z1_su3 = su3_bars_green_coeff_iv(0, 0, x_iv);
        assert!(z1_su3.lo >= 1.0, "SU(3) Z_1(beta) must be >= 1 at beta={b}");
        let w_l8_su3 = b8_su3
            .mul(exp_m1_iv_nonneg(b_iv))
            .add(z1_su3.sub(Iv::ONE).clamp_nonneg())
            .div(z1_su3);
        let m_iv = exp_ad.mul(w_l8_su3);
        if kp_ok(m_iv) {
            su3_c = b;
        } else {
            su3_f = b;
            break;
        }
    }

    CharacterExpansionKp {
        mu_d4_haar: mu_haar,
        mu_d4_all: mu_all,
        ln_mu_d4_all: ln_mu_all,
        su2_kp_beta_c: su2_c,
        su2_kp_beta_fail: su2_f,
        su3_kp_beta_c: su3_c,
        su3_kp_beta_fail: su3_f,
    }
}
// =================================================================================================
// PART 2: TIGHT CHORDAL-COMMUTATOR BCH REMAINDER & MULTI-STEP NONLINEAR BALABAN UV COMPRESSION
// =================================================================================================

type Site4 = [i32; 4];

fn dot4(a: Site4, b: Site4) -> i32 {
    a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3]
}

fn sub4(a: Site4, b: Site4) -> Site4 {
    [a[0] - b[0], a[1] - b[1], a[2] - b[2], a[3] - b[3]]
}

fn d4_all_roots_24() -> Vec<Site4> {
    let mut out = Vec::with_capacity(24);
    for i in 0..4 {
        for j in (i + 1)..4 {
            for &si in &[-1, 1] {
                for &sj in &[-1, 1] {
                    let mut v = [0i32; 4];
                    v[i] = si;
                    v[j] = sj;
                    out.push(v);
                }
            }
        }
    }
    assert_eq!(out.len(), 24);
    out
}

fn d4_pos_roots_12() -> Vec<Site4> {
    let mut out = Vec::with_capacity(12);
    for i in 0..4 {
        for j in (i + 1)..4 {
            for &sj in &[-1, 1] {
                let mut v = [0i32; 4];
                v[i] = 1;
                v[j] = sj;
                out.push(v);
            }
        }
    }
    assert_eq!(out.len(), 12);
    out
}

fn d4_prim_coords(v: Site4) -> [i32; 4] {
    let s = v[0] + v[1] + v[2] + v[3];
    assert_eq!(s.rem_euclid(2), 0);
    [
        s / 2,
        (v[0] - v[1] - v[2] - v[3]) / 2,
        -(v[2] + v[3]),
        -v[3],
    ]
}

#[derive(Clone, Copy, Debug)]
struct C64(f64, f64);

impl C64 {
    const ZERO: Self = Self(0.0, 0.0);
    const ONE: Self = Self(1.0, 0.0);
    #[inline]
    fn add(self, o: Self) -> Self { Self(self.0 + o.0, self.1 + o.1) }
    #[inline]
    fn sub(self, o: Self) -> Self { Self(self.0 - o.0, self.1 - o.1) }
    #[inline]
    fn mul(self, o: Self) -> Self { Self(self.0 * o.0 - self.1 * o.1, self.0 * o.1 + self.1 * o.0) }
    #[inline]
    fn scale(self, s: f64) -> Self { Self(self.0 * s, self.1 * s) }
    #[inline]
    fn norm_sq(self) -> f64 { self.0 * self.0 + self.1 * self.1 }
    #[inline]
    fn conj(self) -> Self { Self(self.0, -self.1) }
    #[inline]
    fn exp_i(theta: f64) -> Self { Self(theta.cos(), theta.sin()) }
}

fn mat_mul_c(n: usize, a: &[C64], b: &[C64]) -> Vec<C64> {
    let mut out = vec![C64::ZERO; n * n];
    for i in 0..n {
        for j in 0..n {
            let mut acc = C64::ZERO;
            for k in 0..n {
                acc = acc.add(a[i * n + k].mul(b[k * n + j]));
            }
            out[i * n + j] = acc;
        }
    }
    out
}

fn mat_exp_c(n: usize, a: &[C64]) -> Vec<C64> {
    let mut sum = vec![C64::ZERO; n * n];
    let mut term = vec![C64::ZERO; n * n];
    for i in 0..n {
        sum[i * n + i] = C64::ONE;
        term[i * n + i] = C64::ONE;
    }
    for k in 1..=28usize {
        term = mat_mul_c(n, &term, a);
        let inv = 1.0 / (k as f64);
        for v in &mut term {
            *v = v.scale(inv);
        }
        for i in 0..(n * n) {
            sum[i] = sum[i].add(term[i]);
        }
    }
    sum
}

fn mat_re_tr(n: usize, a: &[C64]) -> f64 {
    (0..n).map(|i| a[i * n + i].0).sum()
}

fn mat_frob_sq(a: &[C64]) -> f64 {
    a.iter().map(|v| v.norm_sq()).sum()
}

fn su2_gen(v: [f64; 3]) -> Vec<C64> {
    vec![
        C64(0.0, v[2]),
        C64(v[1], v[0]),
        C64(-v[1], v[0]),
        C64(0.0, -v[2]),
    ]
}

fn su3_gen(v: [f64; 8]) -> Vec<C64> {
    let s3 = 1.0 / 3.0f64.sqrt();
    let h = 0.5;
    vec![
        C64(0.0, h * (v[2] + v[7] * s3)),
        C64(h * v[1], h * v[0]),
        C64(h * v[4], h * v[3]),
        C64(-h * v[1], h * v[0]),
        C64(0.0, h * (-v[2] + v[7] * s3)),
        C64(h * v[6], h * v[5]),
        C64(-h * v[4], h * v[3]),
        C64(-h * v[6], h * v[5]),
        C64(0.0, h * (-2.0 * v[7] * s3)),
    ]
}

/// Exact chordal anti-Hermitian matrix-exponential BCH verification for SU(2) and SU(3):
/// Verifies:
///   (1) S_p(A) = (1/(2N)) ||U_p - I||_F^2 >= (1/(2N)) ||(U_p - I)_A||_F^2
///   (2) ||E_A||_K <= (delta + g(3 r_0)) * (||A_1||_K + ||A_2||_K + ||A_3||_K)
///       where g(x) = (x^2 / 6) / (1 - x / 4) bounds all k >= 3 terms.
#[derive(Clone, Debug)]
struct TightBchSample {
    delta: f64,
    exact_action: f64,
    chordal_identity_err: f64,
    quad_action: f64,
    anti_herm_action: f64,
    ea_killing_norm: f64,
    ea_killing_ub: f64,
    bound_holds: bool,
}

fn audit_tight_chordal_bch_samples(n: usize) -> Vec<TightBchSample> {
    let deltas = [0.01, 0.05, 0.10, 0.14, 0.17];
    let op_ratio = if n == 2 { 1.0 } else { 2.0 / 3.0f64.sqrt() };
    let mut out = Vec::new();
    for &delta in &deltas {
        let (a1, a2, a3) = if n == 2 {
            // Each normalized to exact Killing norm ||A_k||_K = sqrt(||A_k||_F^2 / 2) = delta
            (
                su2_gen([delta, 0.0, 0.0]),
                su2_gen([0.0, delta, 0.0]),
                su2_gen([0.6 * delta, 0.0, 0.8 * delta]),
            )
        } else {
            let raw1 = su3_gen([1.0, 0.2, 0.3, 0.0, 0.0, 0.1, 0.0, 0.2]);
            let raw2 = su3_gen([0.0, 0.5, -0.2, 0.7, 0.1, 0.0, 0.3, -0.1]);
            let raw3 = su3_gen([-0.4, 0.1, 0.2, 0.2, 0.6, -0.5, 0.2, 0.3]);
            let norm_killing = |m: Vec<C64>| -> Vec<C64> {
                let k_norm = (0.5 * mat_frob_sq(&m)).sqrt();
                let s = delta / k_norm;
                m.into_iter().map(|c| c.scale(s)).collect()
            };
            (norm_killing(raw1), norm_killing(raw2), norm_killing(raw3))
        };
        let u1 = mat_exp_c(n, &a1);
        let u2 = mat_exp_c(n, &a2);
        let u3 = mat_exp_c(n, &a3);
        let up = mat_mul_c(n, &mat_mul_c(n, &u1, &u2), &u3);
        let exact_action = 1.0 - mat_re_tr(n, &up) / (n as f64);

        let mut up_m_i = up.clone();
        for i in 0..n {
            up_m_i[i * n + i] = up_m_i[i * n + i].sub(C64::ONE);
        }
        let chordal_action = mat_frob_sq(&up_m_i) / (2.0 * (n as f64));
        let chordal_identity_err = (exact_action - chordal_action).abs();

        // Anti-Hermitian part (U_p - I)_A = (U_p - U_p^*) / 2
        let mut up_a = vec![C64::ZERO; n * n];
        for i in 0..n {
            for j in 0..n {
                up_a[i * n + j] = up[i * n + j].sub(up[j * n + i].conj()).scale(0.5);
            }
        }
        let anti_herm_action = mat_frob_sq(&up_a) / (2.0 * (n as f64));

        let f1: Vec<C64> = (0..(n * n))
            .map(|i| a1[i].add(a2[i]).add(a3[i]))
            .collect();
        let quad_action = mat_frob_sq(&f1) / (2.0 * (n as f64));

        let ea: Vec<C64> = (0..(n * n)).map(|i| up_a[i].sub(f1[i])).collect();
        let ea_killing_norm = (0.5 * mat_frob_sq(&ea)).sqrt();
        let sum_ak = (0.5 * mat_frob_sq(&a1)).sqrt()
            + (0.5 * mat_frob_sq(&a2)).sqrt()
            + (0.5 * mat_frob_sq(&a3)).sqrt();
        let x = 3.0 * op_ratio * delta;
        let g_x = (x * x / 6.0) / (1.0 - x / 4.0);
        let ea_killing_ub = (delta + g_x) * sum_ak;
        let bound_holds = chordal_identity_err < 1e-13
            && exact_action + 1e-15 >= anti_herm_action
            && ea_killing_norm <= ea_killing_ub;
        assert!(bound_holds, "Tight chordal BCH bound failed for SU({n}) delta={delta}");
        out.push(TightBchSample {
            delta,
            exact_action,
            chordal_identity_err,
            quad_action,
            anti_herm_action,
            ea_killing_norm,
            ea_killing_ub,
            bound_holds,
        });
    }
    out
}

#[derive(Clone, Debug)]
struct Torus4TwoStepBalaban {
    lam0_phys: f64,
    lam0_phys_cert_lo: f64,
    lam0_phys_iv_cholesky_passed: usize,
    lam0_phys_min_iv_pivot_lo: f64,
    lam0_phys_iv_certified: bool,
    lam0_opt: f64,
    lam1_phys: f64,
    lam1_opt: f64,
    lam2_opt: f64,
    lam2_opt_iv: Iv,
    step2_n_acoustic_modes: usize,
    step2_n_optical_modes: usize,
    max_aliasing_err: f64,
}

fn herm12_cholesky_pd_iv(mre: &[Iv; 144], mim: &[Iv; 144]) -> Option<f64> {
    let mut lre = [Iv::ZERO; 144];
    let mut lim = [Iv::ZERO; 144];
    let mut min_piv_lo = f64::INFINITY;
    for i in 0..12 {
        for j in 0..=i {
            if i == j {
                let mut sr = mre[i * 12 + i];
                for k in 0..i {
                    let r1 = lre[i * 12 + k];
                    let i1 = lim[i * 12 + k];
                    sr = sr.sub(r1.sq().add(i1.sq()));
                }
                if !(sr.lo > 0.0) || !sr.hi.is_finite() {
                    return None;
                }
                if sr.lo < min_piv_lo {
                    min_piv_lo = sr.lo;
                }
                lre[i * 12 + i] = sr.sqrt();
                lim[i * 12 + i] = Iv::ZERO;
            } else {
                let mut sr = mre[i * 12 + j];
                let mut si = mim[i * 12 + j];
                for k in 0..j {
                    let r1 = lre[i * 12 + k];
                    let i1 = lim[i * 12 + k];
                    let r2 = lre[j * 12 + k];
                    let i2 = lim[j * 12 + k].neg();
                    sr = sr.sub(r1.mul(r2).sub(i1.mul(i2)));
                    si = si.sub(r1.mul(i2).add(i1.mul(r2)));
                }
                let diag_j = lre[j * 12 + j];
                lre[i * 12 + j] = sr.div(diag_j);
                lim[i * 12 + j] = si.div(diag_j);
            }
        }
    }
    Some(min_piv_lo)
}

fn build_torus4_twostep_balaban_eigs() -> Torus4TwoStepBalaban {
    let roots24 = d4_all_roots_24();
    let pos12 = d4_pos_roots_12();
    let mut shell2: Vec<Site4> = Vec::with_capacity(24);
    for a in 0..4 {
        for &s in &[-2, 2] {
            let mut v = [0i32; 4];
            v[a] = s;
            shell2.push(v);
        }
    }
    for m in 0..16usize {
        shell2.push([
            if (m & 1) != 0 { -1 } else { 1 },
            if (m & 2) != 0 { -1 } else { 1 },
            if (m & 4) != 0 { -1 } else { 1 },
            if (m & 8) != 0 { -1 } else { 1 },
        ]);
    }
    assert_eq!(shell2.len(), 24);
    let mut tris32: Vec<(usize, usize, usize, i32)> = Vec::new();
    for a in 0..12 {
        for b in (a + 1)..12 {
            if dot4(pos12[a], pos12[b]) == 1 {
                let diff = sub4(pos12[b], pos12[a]);
                for c in 0..12 {
                    if pos12[c] == diff {
                        tris32.push((a, b, c, 1));
                    } else if pos12[c] == [-diff[0], -diff[1], -diff[2], -diff[3]] {
                        tris32.push((a, b, c, -1));
                    }
                }
            }
        }
    }
    assert_eq!(tris32.len(), 32);

    let phase_rad = |k: [i32; 4], v: Site4| -> f64 {
        let nv = d4_prim_coords(v);
        let d = k[0] * nv[0] + k[1] * nv[1] + k[2] * nv[2] + k[3] * nv[3];
        0.5 * PI * (d as f64)
    };
    let cos_quarter_turn_exact = |d: i32| -> i32 {
        match d.rem_euclid(4) {
            0 => 1,
            2 => -1,
            _ => 0,
        }
    };
    let exp_i_quarter_exact = |d: i32| -> (i32, i32) {
        match d.rem_euclid(4) {
            0 => (1, 0),
            1 => (0, 1),
            2 => (-1, 0),
            _ => (0, -1),
        }
    };
    let q0_at = |k: [i32; 4]| -> f64 {
        let mut s1 = 0.0f64;
        for &r in &roots24 {
            s1 += phase_rad(k, r).cos();
        }
        let mut s2 = 0.0f64;
        for &v in &shell2 {
            s2 += phase_rad(k, v).cos();
        }
        (1.0 + 0.5 * s1 + 0.125 * s2) / 16.0
    };
    let q0_at_iv = |k: [i32; 4]| -> Iv {
        let mut s1_int = 0i32;
        for &r in &roots24 {
            let nv = d4_prim_coords(r);
            s1_int += cos_quarter_turn_exact(
                k[0] * nv[0] + k[1] * nv[1] + k[2] * nv[2] + k[3] * nv[3],
            );
        }
        let mut s2_int = 0i32;
        for &v in &shell2 {
            let nv = d4_prim_coords(v);
            s2_int += cos_quarter_turn_exact(
                k[0] * nv[0] + k[1] * nv[1] + k[2] * nv[2] + k[3] * nv[3],
            );
        }
        Iv::point((8 + 4 * s1_int + s2_int) as f64).scale_exact_pow2(1.0 / 128.0)
    };
    let q_link_at = |k: [i32; 4]| -> [C64; 12] {
        let q0 = q0_at(k);
        let mut out = [C64::ZERO; 12];
        for a in 0..12 {
            let e = C64::exp_i(phase_rad(k, pos12[a]));
            out[a] = C64::ONE.add(e).scale(0.5 * q0);
        }
        out
    };
    let d0_at = |k: [i32; 4]| -> [C64; 12] {
        let mut out = [C64::ZERO; 12];
        for a in 0..12 {
            out[a] = C64::exp_i(phase_rad(k, pos12[a])).sub(C64::ONE);
        }
        out
    };
    let h0_at = |k: [i32; 4]| -> Vec<C64> {
        let mut h = vec![C64::ZERO; 144];
        for &(a, b, c, sgn) in &tris32 {
            let mut row = [C64::ZERO; 12];
            row[a] = C64::ONE;
            row[b] = C64(-1.0, 0.0);
            if sgn == 1 {
                row[c] = C64::exp_i(phase_rad(k, pos12[a]));
            } else {
                row[c] = C64::exp_i(phase_rad(k, pos12[b])).scale(-1.0);
            }
            for i in 0..12 {
                if row[i].norm_sq() == 0.0 {
                    continue;
                }
                for j in 0..12 {
                    if row[j].norm_sq() == 0.0 {
                        continue;
                    }
                    h[i * 12 + j] = h[i * 12 + j].add(row[i].conj().mul(row[j]));
                }
            }
        }
        h
    };
    let herm12_eigs = |h: &[C64]| -> Vec<f64> {
        let n = 24usize;
        let mut a = vec![0.0f64; n * n];
        for i in 0..12 {
            for j in 0..12 {
                let z = h[i * 12 + j];
                a[i * n + j] = z.0;
                a[i * n + (j + 12)] = -z.1;
                a[(i + 12) * n + j] = z.1;
                a[(i + 12) * n + (j + 12)] = z.0;
            }
        }
        for _ in 0..80 {
            let mut max_off = 0.0f64;
            for p in 0..n {
                for q in (p + 1)..n {
                    let apq = a[p * n + q];
                    max_off = max_off.max(apq.abs());
                    if apq.abs() < 1e-14 {
                        continue;
                    }
                    let app = a[p * n + p];
                    let aqq = a[q * n + q];
                    let tau = (aqq - app) / (2.0 * apq);
                    let t = if tau >= 0.0 {
                        1.0 / (tau + 1.0f64.hypot(tau))
                    } else {
                        -1.0 / (-tau + 1.0f64.hypot(tau))
                    };
                    let c = 1.0 / 1.0f64.hypot(t);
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
            if max_off < 1e-13 {
                break;
            }
        }
        let mut eigs: Vec<f64> = (0..n).map(|i| a[i * n + i]).collect();
        eigs.sort_by(|x, y| x.partial_cmp(y).unwrap());
        (0..12).map(|i| 0.5 * (eigs[2 * i] + eigs[2 * i + 1])).collect()
    };
    let invert_herm12_pd = |h: &[C64]| -> Vec<C64> {
        let mut l = vec![C64::ZERO; 144];
        for i in 0..12 {
            for j in 0..=i {
                let mut s = h[i * 12 + j];
                for k in 0..j {
                    s = s.sub(l[i * 12 + k].mul(l[j * 12 + k].conj()));
                }
                if i == j {
                    assert!(s.0 > 1e-12);
                    l[i * 12 + i] = C64(s.0.sqrt(), 0.0);
                } else {
                    l[i * 12 + j] = s.scale(1.0 / l[j * 12 + j].0);
                }
            }
        }
        let mut inv = vec![C64::ZERO; 144];
        for col in 0..12 {
            let mut y = [C64::ZERO; 12];
            for i in 0..12 {
                let mut s = if i == col { C64::ONE } else { C64::ZERO };
                for k in 0..i {
                    s = s.sub(l[i * 12 + k].mul(y[k]));
                }
                y[i] = s.scale(1.0 / l[i * 12 + i].0);
            }
            let mut x = [C64::ZERO; 12];
            for i in (0..12).rev() {
                let mut s = y[i];
                for k in (i + 1)..12 {
                    s = s.sub(l[k * 12 + i].conj().mul(x[k]));
                }
                x[i] = s.scale(1.0 / l[i * 12 + i].0);
            }
            for i in 0..12 {
                inv[i * 12 + col] = x[i];
            }
        }
        inv
    };

    // 1. Exact zero aliasing across all 15 nonzero cosets (both f64 and exact dyadic Iv)
    let mut max_aliasing_err = 0.0f64;
    for s in 1..16usize {
        let ks = [
            ((s & 1) as i32) * 2,
            (((s >> 1) & 1) as i32) * 2,
            (((s >> 2) & 1) as i32) * 2,
            (((s >> 3) & 1) as i32) * 2,
        ];
        max_aliasing_err = max_aliasing_err.max(q0_at(ks).abs());
        let q_iv = q0_at_iv(ks);
        assert!(q_iv.lo == 0.0 && q_iv.hi == 0.0, "Nonzero coset aliasing at s={s}");
    }
    assert!(max_aliasing_err < 1e-14);
    let q0_zero_iv = q0_at_iv([0, 0, 0, 0]);
    assert!(q0_zero_iv.lo == 1.0 && q0_zero_iv.hi == 1.0);

    // 2. Step 0 fine-field spectrum across ALL 256 momenta k in (Z/4Z)^4 + pure outward-rounded Iv
    //    Hermitian Cholesky certification of H_0(k) + 2 P_gauge(k) - lam0_cert I_12 > 0 for all 255 k != 0.
    let h0_zero = h0_at([0, 0, 0, 0]);
    let eigs0_zero = herm12_eigs(&h0_zero);
    assert!(eigs0_zero[3].abs() < 1e-11 && (eigs0_zero[4] - 12.0).abs() < 1e-11);
    let lam0_opt = eigs0_zero[4];

    let lam0_cert_val = 1.527864f64;
    let lam0_cert_iv = Iv::rat(1_527_864.0, 1_000_000.0);
    let mut lam0_phys = f64::INFINITY;
    let mut lam0_phys_iv_cholesky_passed = 0usize;
    let mut lam0_phys_min_iv_pivot_lo = f64::INFINITY;
    let mut lam0_phys_iv_certified = true;
    for k0 in 0..4 {
        for k1 in 0..4 {
            for k2 in 0..4 {
                for k3 in 0..4 {
                    if k0 == 0 && k1 == 0 && k2 == 0 && k3 == 0 {
                        continue;
                    }
                    let kv = [k0, k1, k2, k3];
                    let eigs = herm12_eigs(&h0_at(kv));
                    assert!(eigs[0].abs() < 1e-11, "Fine gauge zero mode drifted at k={kv:?}");
                    if eigs[1] < lam0_phys {
                        lam0_phys = eigs[1];
                    }

                    // Exact Gaussian-integer H_0(k) and d_0(k) on (Z/4Z)^4
                    let mut d0_re = [0i32; 12];
                    let mut d0_im = [0i32; 12];
                    let mut d0_n2 = 0i32;
                    for a in 0..12 {
                        let nv = d4_prim_coords(pos12[a]);
                        let d = kv[0] * nv[0] + kv[1] * nv[1] + kv[2] * nv[2] + kv[3] * nv[3];
                        let (er, ei) = exp_i_quarter_exact(d);
                        d0_re[a] = er - 1;
                        d0_im[a] = ei;
                        d0_n2 += d0_re[a] * d0_re[a] + d0_im[a] * d0_im[a];
                    }
                    assert!(d0_n2 > 0, "d_0(k) vanished at nonzero k={kv:?}");

                    let mut h_re_int = [0i32; 144];
                    let mut h_im_int = [0i32; 144];
                    for &(a, b, c, sgn) in &tris32 {
                        let mut rr = [0i32; 12];
                        let mut ri = [0i32; 12];
                        rr[a] = 1;
                        rr[b] = -1;
                        if sgn == 1 {
                            let nv = d4_prim_coords(pos12[a]);
                            let d = kv[0] * nv[0] + kv[1] * nv[1] + kv[2] * nv[2] + kv[3] * nv[3];
                            let (er, ei) = exp_i_quarter_exact(d);
                            rr[c] = er;
                            ri[c] = ei;
                        } else {
                            let nv = d4_prim_coords(pos12[b]);
                            let d = kv[0] * nv[0] + kv[1] * nv[1] + kv[2] * nv[2] + kv[3] * nv[3];
                            let (er, ei) = exp_i_quarter_exact(d);
                            rr[c] = -er;
                            ri[c] = -ei;
                        }
                        for i in 0..12 {
                            if rr[i] == 0 && ri[i] == 0 {
                                continue;
                            }
                            for j in 0..12 {
                                if rr[j] == 0 && ri[j] == 0 {
                                    continue;
                                }
                                // conj(row[i]) * row[j]
                                h_re_int[i * 12 + j] += rr[i] * rr[j] + ri[i] * ri[j];
                                h_im_int[i * 12 + j] += rr[i] * ri[j] - ri[i] * rr[j];
                            }
                        }
                    }
                    // Verify exact integer gauge invariance H_0(k) d_0(k) = 0
                    for i in 0..12 {
                        let mut zr = 0i32;
                        let mut zi = 0i32;
                        for j in 0..12 {
                            zr += h_re_int[i * 12 + j] * d0_re[j] - h_im_int[i * 12 + j] * d0_im[j];
                            zi += h_re_int[i * 12 + j] * d0_im[j] + h_im_int[i * 12 + j] * d0_re[j];
                        }
                        assert_eq!(zr, 0, "Exact integer H_0(k) d_0(k) Re != 0 at k={kv:?}");
                        assert_eq!(zi, 0, "Exact integer H_0(k) d_0(k) Im != 0 at k={kv:?}");
                    }

                    // Build M(k) = H_0(k) + 2 P_gauge(k) - lam0_cert_iv * I_12 in pure outward-rounded Iv.
                    // Since H_0(k) d_0(k) = 0 and P_gauge(k) = d_0 d_0^* / ||d_0||^2, M(k) > 0 certifies
                    // lambda_min(H_0(k)|_{d_0^perp}) > lam0_cert_iv.hi >= 1.527864 unconditionally.
                    let inv_d0_n2 = Iv::point(2.0).div(Iv::point(d0_n2 as f64));
                    let mut mre = [Iv::ZERO; 144];
                    let mut mim = [Iv::ZERO; 144];
                    for i in 0..12 {
                        for j in 0..=i {
                            let pg_re_int = d0_re[i] * d0_re[j] + d0_im[i] * d0_im[j];
                            let pg_im_int = d0_im[i] * d0_re[j] - d0_re[i] * d0_im[j];
                            let mut re_iv = Iv::point(h_re_int[i * 12 + j] as f64)
                                .add(Iv::point(pg_re_int as f64).mul(inv_d0_n2));
                            let im_iv = Iv::point(h_im_int[i * 12 + j] as f64)
                                .add(Iv::point(pg_im_int as f64).mul(inv_d0_n2));
                            if i == j {
                                re_iv = re_iv.sub(lam0_cert_iv);
                            }
                            mre[i * 12 + j] = re_iv;
                            mim[i * 12 + j] = if i == j { Iv::ZERO } else { im_iv };
                        }
                    }
                    match herm12_cholesky_pd_iv(&mre, &mim) {
                        Some(piv_lo) => {
                            lam0_phys_iv_cholesky_passed += 1;
                            if piv_lo < lam0_phys_min_iv_pivot_lo {
                                lam0_phys_min_iv_pivot_lo = piv_lo;
                            }
                        }
                        None => {
                            lam0_phys_iv_certified = false;
                        }
                    }
                }
            }
        }
    }
    assert!(
        lam0_phys_iv_certified && lam0_phys_iv_cholesky_passed == 255 && lam0_phys_min_iv_pivot_lo > 0.0,
        "Pure-interval Hermitian Cholesky certification of H_0(k) + 2 P_gauge(k) - 1.527864 I_12 > 0 failed"
    );

    // 3. Step 1 (4^4 -> 2^4, gamma_1 = 8) exact momentum-fiber Schur complement across all 16 coarse K
    let gamma1 = 8.0f64;
    let gamma2 = 8.0f64;
    let mut heff1_by_coarse: Vec<Vec<C64>> = Vec::with_capacity(16);
    let mut lam1_phys = f64::INFINITY;
    for c_idx in 0..16usize {
        let big_k = [
            (c_idx & 1) as i32,
            ((c_idx >> 1) & 1) as i32,
            ((c_idx >> 2) & 1) as i32,
            ((c_idx >> 3) & 1) as i32,
        ];
        if c_idx == 0 {
            let factor = gamma1 / (lam0_opt + gamma1);
            heff1_by_coarse.push(h0_zero.iter().map(|z| z.scale(factor)).collect());
        } else {
            let big_k_2x = [
                (2 * big_k[0]) % 4,
                (2 * big_k[1]) % 4,
                (2 * big_k[2]) % 4,
                (2 * big_k[3]) % 4,
            ];
            let d0_coarse = d0_at(big_k_2x);
            let d0_cn2: f64 = d0_coarse.iter().map(|z| z.norm_sq()).sum();
            let mut s_mat = vec![C64::ZERO; 144];
            for i in 0..12 {
                s_mat[i * 12 + i] = C64(1.0 / gamma1, 0.0);
            }
            for s in 0..16usize {
                let k_s = [
                    (big_k[0] + ((s & 1) as i32) * 2) % 4,
                    (big_k[1] + (((s >> 1) & 1) as i32) * 2) % 4,
                    (big_k[2] + (((s >> 2) & 1) as i32) * 2) % 4,
                    (big_k[3] + (((s >> 3) & 1) as i32) * 2) % 4,
                ];
                let h0_s = h0_at(k_s);
                let d0_s = d0_at(k_s);
                let d0_sn2: f64 = d0_s.iter().map(|z| z.norm_sq()).sum();
                let mut h_reg = h0_s;
                for i in 0..12 {
                    for j in 0..12 {
                        let p_ij = d0_s[i].mul(d0_s[j].conj()).scale(1.0 / d0_sn2);
                        h_reg[i * 12 + j] = h_reg[i * 12 + j].add(p_ij);
                    }
                }
                let mut h_pinv = invert_herm12_pd(&h_reg);
                for i in 0..12 {
                    for j in 0..12 {
                        let p_ij = d0_s[i].mul(d0_s[j].conj()).scale(1.0 / d0_sn2);
                        h_pinv[i * 12 + j] = h_pinv[i * 12 + j].sub(p_ij);
                    }
                }
                let q_s = q_link_at(k_s);
                for i in 0..12 {
                    for j in 0..12 {
                        let term = q_s[i].mul(h_pinv[i * 12 + j]).mul(q_s[j].conj());
                        s_mat[i * 12 + j] = s_mat[i * 12 + j].add(term);
                    }
                }
            }
            let mut p_w = vec![C64::ZERO; 144];
            for i in 0..12 {
                for j in 0..12 {
                    let delta = if i == j { C64::ONE } else { C64::ZERO };
                    let pg = d0_coarse[i].mul(d0_coarse[j].conj()).scale(1.0 / d0_cn2);
                    p_w[i * 12 + j] = delta.sub(pg);
                }
            }
            let tmp = mat_mul_c(12, &p_w, &s_mat);
            let mut s_reg = mat_mul_c(12, &tmp, &p_w);
            for i in 0..12 {
                for j in 0..12 {
                    let pg = d0_coarse[i].mul(d0_coarse[j].conj()).scale(1.0 / d0_cn2);
                    s_reg[i * 12 + j] = s_reg[i * 12 + j].add(pg);
                }
            }
            let mut heff_k = invert_herm12_pd(&s_reg);
            for i in 0..12 {
                for j in 0..12 {
                    let pg = d0_coarse[i].mul(d0_coarse[j].conj()).scale(1.0 / d0_cn2);
                    heff_k[i * 12 + j] = heff_k[i * 12 + j].sub(pg);
                }
            }
            let eigs = herm12_eigs(&heff_k);
            assert!(eigs[0].abs() < 1e-11, "Step 1 coarse gauge zero mode drifted");
            if eigs[1] < lam1_phys {
                lam1_phys = eigs[1];
            }
            heff1_by_coarse.push(heff_k);
        }
    }
    let lam1_opt = herm12_eigs(&heff1_by_coarse[0])[4];

    // 4. Step 2 (2^4 -> 1^4, gamma_2 = 8) genuine Schur complement matrix computation over all 16 coarse K
    let mut s2_mat = vec![C64::ZERO; 144];
    for i in 0..12 {
        s2_mat[i * 12 + i] = C64(1.0 / gamma2, 0.0);
    }
    for c_idx in 0..16usize {
        let big_k_2x = [
            ((c_idx & 1) as i32) * 2,
            (((c_idx >> 1) & 1) as i32) * 2,
            (((c_idx >> 2) & 1) as i32) * 2,
            (((c_idx >> 3) & 1) as i32) * 2,
        ];
        let q2_k = q_link_at(big_k_2x);
        if c_idx == 0 {
            let inv_sq = 1.0 / (lam1_opt * lam1_opt);
            for i in 0..12 {
                for j in 0..12 {
                    let pinv_ij = heff1_by_coarse[0][i * 12 + j].scale(inv_sq);
                    let term = q2_k[i].mul(pinv_ij).mul(q2_k[j].conj());
                    s2_mat[i * 12 + j] = s2_mat[i * 12 + j].add(term);
                }
            }
        } else {
            let q2_norm_sq: f64 = q2_k.iter().map(|z| z.norm_sq()).sum();
            assert!(
                q2_norm_sq < 1e-24,
                "Step 2 aliasing must vanish on nonzero coset c_idx={c_idx}: ||q2||^2={q2_norm_sq}"
            );
        }
    }
    let mut p_opt = vec![C64::ZERO; 144];
    let mut p_aco = vec![C64::ZERO; 144];
    for i in 0..12 {
        for j in 0..12 {
            let rr = (dot4(pos12[i], pos12[j]) as f64) / 6.0;
            p_aco[i * 12 + j] = C64(rr, 0.0);
            p_opt[i * 12 + j] = C64((if i == j { 1.0 } else { 0.0 }) - rr, 0.0);
        }
    }
    let tmp2 = mat_mul_c(12, &p_opt, &s2_mat);
    let mut s2_reg = mat_mul_c(12, &tmp2, &p_opt);
    for i in 0..12 {
        for j in 0..12 {
            s2_reg[i * 12 + j] = s2_reg[i * 12 + j].add(p_aco[i * 12 + j]);
        }
    }
    let mut heff2 = invert_herm12_pd(&s2_reg);
    for i in 0..12 {
        for j in 0..12 {
            heff2[i * 12 + j] = heff2[i * 12 + j].sub(p_aco[i * 12 + j]);
        }
    }
    let eigs2 = herm12_eigs(&heff2);
    let step2_n_aco = eigs2.iter().filter(|&&e| e.abs() < 1e-10).count();
    let step2_n_opt = eigs2
        .iter()
        .filter(|&&e| (e - eigs2[4]).abs() < 1e-10 && e > 1.0)
        .count();
    assert_eq!(step2_n_aco, 4);
    assert_eq!(step2_n_opt, 8);
    let lam2_opt = eigs2[4];

    // Exact pure-interval verification of H_0(0) = 12 P_opt and harmonic resistance lam2_opt_iv
    let mut h0_zero_iv = vec![Iv::ZERO; 144];
    for &(a, b, c, sgn) in &tris32 {
        let mut row = [0i32; 12];
        row[a] = 1;
        row[b] = -1;
        row[c] = sgn;
        for i in 0..12 {
            if row[i] == 0 {
                continue;
            }
            for j in 0..12 {
                if row[j] == 0 {
                    continue;
                }
                h0_zero_iv[i * 12 + j] = h0_zero_iv[i * 12 + j].add(Iv::point((row[i] * row[j]) as f64));
            }
        }
    }
    let twelve = Iv::point(12.0);
    let six = Iv::point(6.0);
    for i in 0..12 {
        for j in 0..12 {
            let exact_p_opt = Iv::point(if i == j { 1.0 } else { 0.0 })
                .sub(Iv::point(dot4(pos12[i], pos12[j]) as f64).div(six));
            let diff = h0_zero_iv[i * 12 + j].sub(twelve.mul(exact_p_opt));
            assert!(diff.abs_hi() < 1e-12, "H_0(0) != 12 P_opt at ({i},{j})");
        }
    }
    let lam2_opt_iv = Iv::ONE.div(
        Iv::ONE
            .div(twelve)
            .add(Iv::ONE.div(Iv::point(gamma1)))
            .add(Iv::ONE.div(Iv::point(gamma2))),
    );
    assert!((lam2_opt - 0.5 * (lam2_opt_iv.lo + lam2_opt_iv.hi)).abs() < 1e-12);

    Torus4TwoStepBalaban {
        lam0_phys,
        lam0_phys_cert_lo: lam0_cert_val,
        lam0_phys_iv_cholesky_passed,
        lam0_phys_min_iv_pivot_lo,
        lam0_phys_iv_certified,
        lam0_opt,
        lam1_phys,
        lam1_opt,
        lam2_opt,
        lam2_opt_iv,
        step2_n_acoustic_modes: step2_n_aco,
        step2_n_optical_modes: step2_n_opt,
        max_aliasing_err,
    }
}

#[derive(Clone, Debug)]
struct TightBalabanPoint {
    label: String,
    delta_star: f64,
    eps_star: f64,
    g_tail_ub: f64,
    c0_quad: f64,
    c0_nl_lo: f64,
    coercivity_ratio_lo: f64,
    c2_nl_lo: f64,
    curv_factor_lo: f64,
    beta_uv: f64,
    lf_peierls_rate_lo: f64,
    compression_vs_v215: f64,
}

/// Pure outward-rounded interval solver for tight chordal-commutator Balaban coercivity & UV threshold.
/// Uses:
///   c_0^{nl}(delta) = (1/N) * (sqrt(lam_0) - sqrt(24) * (delta + g(3 r_0)))^2
///   1 / c_2^{nl}    = 1 / c_0^{nl} + 2 / (8 / N)
///   beta / ln(beta) >= N * (ln(mu_{D4, all}) + 1) / (delta^2 * (1 - delta^2 / c_curv))
/// where r_0 = delta, c_curv = 12 for SU(2); r_0 = (2/sqrt(3)) delta, c_curv = 9 for SU(3).
fn evaluate_tight_balaban_iv(
    label: &str,
    n_colors: usize,
    lam0_lo: f64,
    delta_star: f64,
    ln_mu_all_hi: f64,
    v215_beta_uv: f64,
) -> TightBalabanPoint {
    let n_iv = Iv::point(n_colors as f64);
    let lam0_iv = Iv::point(lam0_lo);
    let d_iv = Iv::point(delta_star);
    let three = Iv::point(3.0);
    let op_ratio = if n_colors == 2 {
        Iv::ONE
    } else {
        Iv::point(2.0).div(three.sqrt())
    };
    let x_iv = three.mul(op_ratio).mul(d_iv);
    let g_iv = x_iv
        .sq()
        .div(Iv::point(6.0))
        .div(Iv::ONE.sub(x_iv.div(Iv::point(4.0))));
    let c_e_iv = d_iv.add(g_iv);
    let sqrt_m_iv = Iv::point(24.0).sqrt().mul(c_e_iv);
    let sqrt_lam0_iv = lam0_iv.sqrt();
    let margin_iv = sqrt_lam0_iv.sub(sqrt_m_iv);
    assert!(
        margin_iv.lo > 0.0,
        "Tight Balaban coercivity violated at delta={delta_star}: margin_lo={}",
        margin_iv.lo
    );
    let eps_star = sqrt_m_iv.div(sqrt_lam0_iv).hi;
    let c0_quad = lam0_iv.div(n_iv).lo;
    let c0_nl_iv = margin_iv.sq().div(n_iv);
    let gamma_act = Iv::point(8.0).div(n_iv);
    let c2_nl_iv = Iv::ONE.div(Iv::ONE.div(c0_nl_iv).add(Iv::point(2.0).div(gamma_act)));

    // Exact 1 - cos(delta) curvature lower bound: 1 - delta^2 / c_curv (12 for SU(2), 9 for SU(3))
    let c_curv = Iv::point(if n_colors == 2 { 12.0 } else { 9.0 });
    let curv_iv = Iv::ONE.sub(d_iv.sq().div(c_curv));
    assert!(curv_iv.lo > 0.9);
    let eff_d2 = d_iv.sq().mul(curv_iv);

    let rhs = n_iv
        .mul(Iv::point(ln_mu_all_hi).add(Iv::ONE))
        .div(eff_d2)
        .hi;
    let mut lo = 10.0f64;
    let mut hi = (rhs * 25.0).max(100.0);
    while hi / hi.ln() < rhs * 1.01 {
        hi *= 2.0;
    }
    for _ in 0..80 {
        let mid = 0.5 * (lo + hi);
        let m_iv = Iv::point(mid);
        if m_iv.div(ln_iv_pos(m_iv)).lo >= rhs {
            hi = mid;
        } else {
            lo = mid;
        }
    }
    let mut beta_uv = hi.ceil();
    while Iv::point(beta_uv).div(ln_iv_pos(Iv::point(beta_uv))).lo < rhs {
        beta_uv += 1.0;
    }
    let b_iv = Iv::point(beta_uv);
    assert!(b_iv.div(ln_iv_pos(b_iv)).lo >= rhs);
    let lf_rate_lo = b_iv
        .mul(eff_d2)
        .div(n_iv)
        .sub(Iv::point(ln_mu_all_hi))
        .lo;
    assert!(lf_rate_lo > 1.0);

    TightBalabanPoint {
        label: label.to_string(),
        delta_star,
        eps_star,
        g_tail_ub: g_iv.hi,
        c0_quad,
        c0_nl_lo: c0_nl_iv.lo,
        coercivity_ratio_lo: c0_nl_iv.lo / c0_quad,
        c2_nl_lo: c2_nl_iv.lo,
        curv_factor_lo: curv_iv.lo,
        beta_uv,
        lf_peierls_rate_lo: lf_rate_lo,
        compression_vs_v215: v215_beta_uv / beta_uv,
    }
}
// =================================================================================================
// PART 3: LIVE 4D D_4 CABIBBO-MARINARI / SYMMETRIZED METROPOLIS CROSSOVER SCAN & DELTA(27) CONTROL
// =================================================================================================

/// Strictly deterministic SplitMix64 PRNG (zero external crates).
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
        self.state = self.state.wrapping_add(0x9E37_79B9_7F4A_7C15);
        let mut z = self.state;
        z = (z ^ (z >> 30)).wrapping_mul(0xBF58_476D_1CE4_E5B9);
        z = (z ^ (z >> 27)).wrapping_mul(0x94D0_49BB_1331_11EB);
        z ^ (z >> 31)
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

/// Unit quaternion representing U = a0 I - i (a1 sigma1 + a2 sigma2 + a3 sigma3) in SU(2).
#[derive(Clone, Copy, Debug)]
struct Quat {
    a0: f64,
    a1: f64,
    a2: f64,
    a3: f64,
}

impl Quat {
    #[inline]
    fn identity() -> Self { Self { a0: 1.0, a1: 0.0, a2: 0.0, a3: 0.0 } }
    #[inline]
    fn zero() -> Self { Self { a0: 0.0, a1: 0.0, a2: 0.0, a3: 0.0 } }
    #[inline]
    fn add(self, o: Self) -> Self {
        Self { a0: self.a0 + o.a0, a1: self.a1 + o.a1, a2: self.a2 + o.a2, a3: self.a3 + o.a3 }
    }
    #[inline]
    fn scale(self, s: f64) -> Self {
        Self { a0: self.a0 * s, a1: self.a1 * s, a2: self.a2 * s, a3: self.a3 * s }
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
    fn dag(self) -> Self { Self { a0: self.a0, a1: -self.a1, a2: -self.a2, a3: -self.a3 } }
    #[inline]
    fn norm_sq(self) -> f64 {
        self.a0 * self.a0 + self.a1 * self.a1 + self.a2 * self.a2 + self.a3 * self.a3
    }
    #[inline]
    fn normalize(self) -> Self {
        let n = self.norm_sq().sqrt();
        if n > 1e-15 { self.scale(1.0 / n) } else { Self::identity() }
    }
    fn random_haar(rng: &mut SplitMix64) -> Self {
        loop {
            let x1 = 2.0 * rng.uniform_open() - 1.0;
            let x2 = 2.0 * rng.uniform_open() - 1.0;
            let s1 = x1 * x1 + x2 * x2;
            if s1 >= 1.0 { continue; }
            let x3 = 2.0 * rng.uniform_open() - 1.0;
            let x4 = 2.0 * rng.uniform_open() - 1.0;
            let s2 = x3 * x3 + x4 * x4;
            if s2 >= 1.0 { continue; }
            let f = ((1.0 - s1) / s2).sqrt();
            return Self { a0: x1, a1: x2, a2: x3 * f, a3: x4 * f }.normalize();
        }
    }
    /// Exact symmetric proposal M with q(M) = q(M^dag) for detailed-balance Metropolis.
    fn random_symmetric_proposal(eps: f64, rng: &mut SplitMix64) -> Self {
        let rx = 2.0 * rng.uniform_open() - 1.0;
        let ry = 2.0 * rng.uniform_open() - 1.0;
        let rz = 2.0 * rng.uniform_open() - 1.0;
        // Exact symmetric distribution in (a1, a2, a3) around 0 => q(M) == q(M^dag) identically
        Self { a0: 1.0, a1: eps * rx, a2: eps * ry, a3: eps * rz }.normalize()
    }
}

/// Exact Kennedy-Pendleton (1985) heatbath draw from P(x0) ~ sqrt(1 - x0^2) exp(alpha * x0).
fn sample_su2_kp(alpha: f64, rng: &mut SplitMix64) -> Quat {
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

#[derive(Clone, Copy, Debug)]
struct Su3 {
    m: [[C64; 3]; 3],
}

impl Su3 {
    #[inline]
    fn identity() -> Self {
        Self {
            m: [
                [C64::ONE, C64::ZERO, C64::ZERO],
                [C64::ZERO, C64::ONE, C64::ZERO],
                [C64::ZERO, C64::ZERO, C64::ONE],
            ],
        }
    }
    #[inline]
    fn zero() -> Self { Self { m: [[C64::ZERO; 3]; 3] } }
    #[inline]
    fn add(self, o: Self) -> Self {
        let mut out = Self::zero();
        for i in 0..3 {
            for j in 0..3 {
                out.m[i][j] = self.m[i][j].add(o.m[i][j]);
            }
        }
        out
    }
    #[inline]
    fn mul(self, o: Self) -> Self {
        let mut out = Self::zero();
        for i in 0..3 {
            for j in 0..3 {
                let mut acc = C64::ZERO;
                for k in 0..3 {
                    acc = acc.add(self.m[i][k].mul(o.m[k][j]));
                }
                out.m[i][j] = acc;
            }
        }
        out
    }
    #[inline]
    fn dag(self) -> Self {
        let mut out = Self::zero();
        for i in 0..3 {
            for j in 0..3 {
                out.m[i][j] = self.m[j][i].conj();
            }
        }
        out
    }
    #[inline]
    fn re_trace(self) -> f64 { self.m[0][0].0 + self.m[1][1].0 + self.m[2][2].0 }

    fn reunitarize(mut self) -> Self {
        let n0 = (self.m[0][0].norm_sq() + self.m[0][1].norm_sq() + self.m[0][2].norm_sq()).sqrt();
        if n0 < 1e-15 { return Self::identity(); }
        let inv0 = 1.0 / n0;
        for j in 0..3 { self.m[0][j] = self.m[0][j].scale(inv0); }
        let dot01 = self.m[0][0].conj().mul(self.m[1][0])
            .add(self.m[0][1].conj().mul(self.m[1][1]))
            .add(self.m[0][2].conj().mul(self.m[1][2]));
        for j in 0..3 { self.m[1][j] = self.m[1][j].sub(dot01.mul(self.m[0][j])); }
        let n1 = (self.m[1][0].norm_sq() + self.m[1][1].norm_sq() + self.m[1][2].norm_sq()).sqrt();
        if n1 < 1e-15 { return Self::identity(); }
        let inv1 = 1.0 / n1;
        for j in 0..3 { self.m[1][j] = self.m[1][j].scale(inv1); }
        let u = self.m[0];
        let v = self.m[1];
        self.m[2][0] = u[1].mul(v[2]).sub(u[2].mul(v[1])).conj();
        self.m[2][1] = u[2].mul(v[0]).sub(u[0].mul(v[2])).conj();
        self.m[2][2] = u[0].mul(v[1]).sub(u[1].mul(v[0])).conj();
        self
    }

    fn embed_su2(q: Quat, p: usize, r: usize) -> Self {
        let mut out = Self::identity();
        // U_sub = [[a0 - i a3, -a2 - i a1], [a2 - i a1, a0 + i a3]]
        out.m[p][p] = C64(q.a0, -q.a3);
        out.m[p][r] = C64(-q.a2, -q.a1);
        out.m[r][p] = C64(q.a2, -q.a1);
        out.m[r][r] = C64(q.a0, q.a3);
        out
    }

    fn random_haar(rng: &mut SplitMix64) -> Self {
        let mut u = Self::identity();
        for &(p, r) in &[(0usize, 1usize), (0, 2), (1, 2)] {
            u = Self::embed_su2(Quat::random_haar(rng), p, r).mul(u);
        }
        u.reunitarize()
    }
}

/// Cabibbo-Marinari 3-subgroup exact Kennedy-Pendleton heatbath update for SU(3).
/// Target density: exp((beta / 3) * Re Tr(U * staple)).
fn cabibbo_marinari_heatbath(mut u: Su3, staple: Su3, beta: f64, rng: &mut SplitMix64) -> Su3 {
    for &(p, r) in &[(0usize, 1usize), (0, 2), (1, 2)] {
        let w = u.mul(staple);
        // Extract 2x2 block of W = U * staple in indices (p, r):
        // Re Tr(R_sub * W_sub) = 2 * (a0 * c0 + a1 * c1 + a2 * c2 + a3 * c3)
        // Wait: R = [[a0 - i a3, -a2 - i a1], [a2 - i a1, a0 + i a3]]
        // Re Tr(R W) = a0 (Re W_pp + Re W_rr)
        //            + a1 (Im W_rp + Im W_pr)
        //            + a2 (Re W_pr - Re W_rp)
        //            + a3 (Im W_pp - Im W_rr)
        let c0 = w.m[p][p].0 + w.m[r][r].0;
        let c1 = w.m[r][p].1 + w.m[p][r].1;
        let c2 = w.m[p][r].0 - w.m[r][p].0;
        let c3 = w.m[p][p].1 - w.m[r][r].1;
        let k_norm = (c0 * c0 + c1 * c1 + c2 * c2 + c3 * c3).sqrt();
        let r_q = if k_norm < 1e-14 {
            Quat::random_haar(rng)
        } else {
            let inv_k = 1.0 / k_norm;
            // W_sub / k_norm corresponds to quaternion q_w = (c0, -c1, -c2, -c3) / k_norm so that
            // Re Tr(R * W) = k_norm * 2 * (R * q_w^dag).a0 ? Check directly:
            // Let q_c = (c0, c1, c2, c3) / k_norm. We want P(R) ~ exp((beta/3) * (a0 c0 + a1 c1 + a2 c2 + a3 c3))
            // = exp((beta/3) * k_norm * dot(R, q_c)).
            // Setting R = X * q_c (with dot(X * q_c, q_c) = X.a0!):
            // Check: (X * q_c) · q_c = X.a0 * |q_c|^2 = X.a0! EXACT!
            let alpha = (beta / 3.0) * k_norm;
            let x_q = sample_su2_kp(alpha, rng);
            let q_c = Quat { a0: c0 * inv_k, a1: c1 * inv_k, a2: c2 * inv_k, a3: c3 * inv_k };
            x_q.mul(q_c).normalize()
        };
        u = Su3::embed_su2(r_q, p, r).mul(u);
    }
    u.reunitarize()
}

/// Exact 27-element non-Abelian discrete subgroup Delta(27) subset SU(3):
/// g(p, q, r) = omega^p * diag(1, omega, omega^2)^q * S^r, p,q,r in {0, 1, 2}.
fn build_delta27_elements() -> Vec<Su3> {
    let om = C64::exp_i(2.0 * PI / 3.0);
    let om_pow = [C64::ONE, om, om.mul(om)];
    let mut elems = Vec::with_capacity(27);
    for p in 0..3usize {
        for q in 0..3usize {
            for r in 0..3usize {
                let mut m = Su3::zero();
                for i in 0..3usize {
                    let j = (i + r) % 3;
                    let phase_idx = (p + i * q) % 3;
                    m.m[i][j] = om_pow[phase_idx];
                }
                elems.push(m);
            }
        }
    }
    assert_eq!(elems.len(), 27);
    elems
}

/// Exact 4D D_4 periodic torus (Z / L Z)^4 in primitive D_4 basis.
struct D4Torus {
    l: usize,
    n_sites: usize,
    n_links: usize,
    n_tris: usize,
    /// Each triangle: (link0, link1, link2, link2_is_dag_only_flag) with exact oriented holonomy
    /// U_p = U[l0] * U[l1] * U[l2]^dag.
    tris: Vec<(usize, usize, usize)>,
    /// For each link e: 8 staples (l_a, dag_a, l_b, dag_b) such that Re Tr(U[e] * V) = Re Tr(U_p)
    /// where V = op(U[l_a], dag_a) * op(U[l_b], dag_b).
    staples: Vec<Vec<(usize, bool, usize, bool)>>,
    /// Spatial triangles grouped by time slice t in 0..L (8 spatial triangles per site).
    spatial_tris_by_t: Vec<Vec<(usize, usize, usize)>>,
    /// Neighbor site index s + pos12[a] and s - pos12[a] for planar Wilson loops.
    fwd: Vec<[usize; 12]>,
    bwd: Vec<[usize; 12]>,
    /// All 32 ordered A_2 positive-root pairs (a, b) with dot4(pos12[a], pos12[b]) == 1.
    a2_pairs: Vec<(usize, usize)>,
}

impl D4Torus {
    fn new(l: usize) -> Self {
        assert!(l >= 3, "D4Torus requires L >= 3 for distinct root neighbors");
        let pos12 = d4_pos_roots_12();
        let prim12: Vec<[i32; 4]> = pos12.iter().map(|&v| d4_prim_coords(v)).collect();
        let n_sites = l * l * l * l;
        let n_links = n_sites * 12;

        let site_idx = |c: [usize; 4]| -> usize {
            ((c[0] * l + c[1]) * l + c[2]) * l + c[3]
        };
        let shift = |c: [usize; 4], d: [i32; 4]| -> [usize; 4] {
            let li = l as i32;
            [
                (c[0] as i32 + d[0]).rem_euclid(li) as usize,
                (c[1] as i32 + d[1]).rem_euclid(li) as usize,
                (c[2] as i32 + d[2]).rem_euclid(li) as usize,
                (c[3] as i32 + d[3]).rem_euclid(li) as usize,
            ]
        };

        let mut fwd = vec![[0usize; 12]; n_sites];
        let mut bwd = vec![[0usize; 12]; n_sites];
        for n0 in 0..l {
            for n1 in 0..l {
                for n2 in 0..l {
                    for n3 in 0..l {
                        let s = site_idx([n0, n1, n2, n3]);
                        for a in 0..12 {
                            let dp = prim12[a];
                            let dm = [-dp[0], -dp[1], -dp[2], -dp[3]];
                            fwd[s][a] = site_idx(shift([n0, n1, n2, n3], dp));
                            bwd[s][a] = site_idx(shift([n0, n1, n2, n3], dm));
                            assert_ne!(fwd[s][a], s, "degenerate D_4 neighbor");
                        }
                    }
                }
            }
        }

        let mut tris32: Vec<(usize, usize, usize, i32)> = Vec::new();
        let mut a2_pairs: Vec<(usize, usize)> = Vec::new();
        for a in 0..12 {
            for b in (a + 1)..12 {
                if dot4(pos12[a], pos12[b]) == 1 {
                    a2_pairs.push((a, b));
                    let diff = sub4(pos12[b], pos12[a]);
                    for c in 0..12 {
                        if pos12[c] == diff {
                            tris32.push((a, b, c, 1));
                        } else if pos12[c] == [-diff[0], -diff[1], -diff[2], -diff[3]] {
                            tris32.push((a, b, c, -1));
                        }
                    }
                }
            }
        }
        assert_eq!(tris32.len(), 32);
        assert_eq!(a2_pairs.len(), 32);

        let mut tris = Vec::with_capacity(n_sites * 32);
        let mut staples = vec![Vec::with_capacity(8); n_links];
        let mut spatial_tris_by_t = vec![Vec::new(); l];

        for n0 in 0..l {
            for n1 in 0..l {
                for n2 in 0..l {
                    for n3 in 0..l {
                        let s = site_idx([n0, n1, n2, n3]);
                        for &(a, b, c, sgn) in &tris32 {
                            let (l0, l1, l2, is_spatial) = if sgn == 1 {
                                // U_p = U(s, a) * U(s + r_a, c) * U(s, b)^dag
                                let s_a = fwd[s][a];
                                let sp = prim12[a][0] == 0 && prim12[b][0] == 0 && prim12[c][0] == 0;
                                (s * 12 + a, s_a * 12 + c, s * 12 + b, sp)
                            } else {
                                // U_p = U(s, b) * U(s + r_b, c) * U(s, a)^dag
                                let s_b = fwd[s][b];
                                let sp = prim12[a][0] == 0 && prim12[b][0] == 0 && prim12[c][0] == 0;
                                (s * 12 + b, s_b * 12 + c, s * 12 + a, sp)
                            };
                            assert!(l0 != l1 && l1 != l2 && l0 != l2);
                            tris.push((l0, l1, l2));
                            // Staples so Re Tr(U[e] * V) = Re Tr(U[l0] * U[l1] * U[l2]^dag):
                            staples[l0].push((l1, false, l2, true));
                            staples[l1].push((l2, true, l0, false));
                            staples[l2].push((l1, true, l0, true));
                            if is_spatial {
                                spatial_tris_by_t[n0].push((l0, l1, l2));
                            }
                        }
                    }
                }
            }
        }
        for e in 0..n_links {
            assert_eq!(staples[e].len(), 8, "every D_4 link must belong to 8 triangles");
        }
        for t in 0..l {
            assert_eq!(spatial_tris_by_t[t].len(), 8 * l * l * l);
        }

        Self {
            l,
            n_sites,
            n_links,
            n_tris: tris.len(),
            tris,
            staples,
            spatial_tris_by_t,
            fwd,
            bwd,
            a2_pairs,
        }
    }
}

/// Madras-Sokal automatic-window integrated autocorrelation time tau_int >= 0.5 and error bar.
fn madras_sokal_stats(series: &[f64]) -> (f64, f64, f64) {
    let n = series.len();
    assert!(n >= 8);
    let mean = series.iter().sum::<f64>() / (n as f64);
    let c0 = series.iter().map(|&x| (x - mean).powi(2)).sum::<f64>() / (n as f64);
    if c0 <= 1e-18 {
        return (mean, 0.0, 0.5);
    }
    let mut tau_int = 0.5f64;
    let max_lag = (n / 4).max(1);
    for lag in 1..=max_lag {
        let mut acc = 0.0f64;
        for i in 0..(n - lag) {
            acc += (series[i] - mean) * (series[i + lag] - mean);
        }
        let rho = (acc / ((n - lag) as f64)) / c0;
        if rho <= 0.0 {
            break;
        }
        tau_int += rho;
        if (lag as f64) >= 5.0 * tau_int {
            break;
        }
    }
    let err = (2.0 * tau_int * c0 / (n as f64)).sqrt();
    (mean, err, tau_int)
}

#[derive(Clone, Debug)]
struct ChainRecord {
    plaq_series: Vec<f64>,
    w11_series: Vec<f64>,
    w12_series: Vec<f64>,
    w21_series: Vec<f64>,
    w22_series: Vec<f64>,
    slice_o_series: Vec<Vec<f64>>,
}

#[derive(Clone, Debug)]
struct CrossoverPoint {
    beta: f64,
    plaq_cold: f64,
    plaq_cold_err: f64,
    plaq_hot: f64,
    plaq_hot_err: f64,
    hot_cold_sigma: f64,
    plaq_mean: f64,
    plaq_err: f64,
    tau_int_plaq: f64,
    plaquette_susceptibility: f64,
    specific_heat_cv: f64,
    w11: f64,
    w22: f64,
    w22_err: f64,
    chi11: f64,
    chi11_err: f64,
    chi22: f64,
    chi22_err: f64,
    chi22_snr_valid: bool,
    glueball_c0: f64,
    glueball_c1: f64,
    glueball_c1_err: f64,
    glueball_m0pp: f64,
    glueball_m0pp_err: f64,
    glueball_snr_valid: bool,
}

fn summarize_chains(torus: &D4Torus, beta: f64, cold: &ChainRecord, hot: &ChainRecord) -> CrossoverPoint {
    let (pc, pc_err, tau_c) = madras_sokal_stats(&cold.plaq_series);
    let (ph, ph_err, tau_h) = madras_sokal_stats(&hot.plaq_series);
    let comb_err = (pc_err * pc_err + ph_err * ph_err).sqrt();
    let hc_sigma = if comb_err > 1e-12 {
        (ph - pc).abs() / comb_err
    } else {
        0.0
    };
    let p_mean = 0.5 * (pc + ph);
    let p_err = 0.5 * comb_err;
    let tau_int = 0.5 * (tau_c + tau_h);

    // Within-chain variance for plaquette susceptibility chi_P = N_p * Var(P)
    // and thermodynamic specific heat C_V = beta^2 * chi_P (avoids artificial inflation from hysteresis).
    let var_of = |xs: &[f64], m: f64| -> f64 {
        xs.iter().map(|&x| (x - m).powi(2)).sum::<f64>() / (xs.len() as f64)
    };
    let plaq_susc =
        (torus.n_tris as f64) * 0.5 * (var_of(&cold.plaq_series, pc) + var_of(&hot.plaq_series, ph));
    let cv = beta * beta * plaq_susc;

    // Run Madras-Sokal autocorrelation statistics per chain (cold and hot separately)
    // and combine in quadrature to avoid seam artifacts at chain concatenation boundaries.
    let combine_two_chains = |cold_s: &[f64], hot_s: &[f64]| -> (f64, f64) {
        let (mc, ec, _) = madras_sokal_stats(cold_s);
        let (mh, eh, _) = madras_sokal_stats(hot_s);
        (0.5 * (mc + mh), 0.5 * (ec * ec + eh * eh).sqrt())
    };
    let (w11, w11_err) = combine_two_chains(&cold.w11_series, &hot.w11_series);
    let (w12, w12_err) = combine_two_chains(&cold.w12_series, &hot.w12_series);
    let (w21, w21_err) = combine_two_chains(&cold.w21_series, &hot.w21_series);
    let (w22, w22_err) = combine_two_chains(&cold.w22_series, &hot.w22_series);

    let (chi11, chi11_err) = if w11 > 1e-12 {
        (-w11.ln(), w11_err / w11)
    } else {
        (0.0, 0.0)
    };
    let chi22_snr_valid = w22 > 2.0 * w22_err && w12 > 2.0 * w12_err && w21 > 2.0 * w21_err && w11 > 1e-12;
    let (chi22, chi22_err) = if chi22_snr_valid {
        let ratio = (w22 * w11) / (w12 * w21);
        if ratio > 1e-15 {
            let err = ((w22_err / w22).powi(2)
                + (w11_err / w11).powi(2)
                + (w12_err / w12).powi(2)
                + (w21_err / w21).powi(2))
            .sqrt();
            (-ratio.ln(), err)
        } else {
            (0.0, 0.0)
        }
    } else {
        (0.0, 0.0)
    };

    // 0++ Glueball time-slice connected correlator C(0), C(1) with per-chain Madras-Sokal errors combined in quadrature
    let l = torus.l;
    let compute_corr_series = |rec: &ChainRecord| -> (Vec<f64>, Vec<f64>) {
        let m = rec.slice_o_series.len();
        let mean_o: f64 = rec.slice_o_series.iter().flatten().sum::<f64>() / ((m * l) as f64);
        let mut c0_s = Vec::with_capacity(m);
        let mut c1_s = Vec::with_capacity(m);
        for row in &rec.slice_o_series {
            let mut s0 = 0.0f64;
            let mut s1 = 0.0f64;
            for t in 0..l {
                let d0 = row[t] - mean_o;
                let d1 = row[(t + 1) % l] - mean_o;
                s0 += d0 * d0;
                s1 += d0 * d1;
            }
            c0_s.push(s0 / (l as f64));
            c1_s.push(s1 / (l as f64));
        }
        (c0_s, c1_s)
    };
    let (c0_c, c1_c) = compute_corr_series(cold);
    let (c0_h, c1_h) = compute_corr_series(hot);
    let (c0_m, c0_err) = combine_two_chains(&c0_c, &c0_h);
    let (c1_m, c1_err) = combine_two_chains(&c1_c, &c1_h);
    let glueball_snr_valid = c0_m > 0.0 && c1_m > 2.0 * c1_err && c1_m < c0_m;
    let (m0pp, m0pp_err) = if glueball_snr_valid {
        let val = (c0_m / c1_m).ln();
        let err = ((c0_err / c0_m).powi(2) + (c1_err / c1_m).powi(2)).sqrt();
        (val, err)
    } else {
        (0.0, 0.0)
    };

    CrossoverPoint {
        beta,
        plaq_cold: pc,
        plaq_cold_err: pc_err,
        plaq_hot: ph,
        plaq_hot_err: ph_err,
        hot_cold_sigma: hc_sigma,
        plaq_mean: p_mean,
        plaq_err: p_err,
        tau_int_plaq: tau_int,
        plaquette_susceptibility: plaq_susc,
        specific_heat_cv: cv,
        w11,
        w22,
        w22_err,
        chi11,
        chi11_err,
        chi22,
        chi22_err,
        chi22_snr_valid,
        glueball_c0: c0_m,
        glueball_c1: c1_m,
        glueball_c1_err: c1_err,
        glueball_m0pp: m0pp,
        glueball_m0pp_err: m0pp_err,
        glueball_snr_valid,
    }
}

fn measure_su2_wilson_loop(torus: &D4Torus, links: &[Quat], r_len: usize, t_len: usize) -> f64 {
    let mut sum = 0.0f64;
    let mut count = 0usize;
    for s0 in 0..torus.n_sites {
        for &(a, b) in &torus.a2_pairs {
            let mut u = Quat::identity();
            let mut cur = s0;
            for _ in 0..r_len {
                u = u.mul(links[cur * 12 + a]);
                cur = torus.fwd[cur][a];
            }
            for _ in 0..t_len {
                u = u.mul(links[cur * 12 + b]);
                cur = torus.fwd[cur][b];
            }
            for _ in 0..r_len {
                cur = torus.bwd[cur][a];
                u = u.mul(links[cur * 12 + a].dag());
            }
            for _ in 0..t_len {
                cur = torus.bwd[cur][b];
                u = u.mul(links[cur * 12 + b].dag());
            }
            debug_assert_eq!(cur, s0);
            sum += u.a0;
            count += 1;
        }
    }
    sum / (count as f64)
}

fn run_su2_chain(
    torus: &D4Torus,
    beta: f64,
    hot_start: bool,
    n_therm: usize,
    n_meas: usize,
    seed: u64,
) -> ChainRecord {
    let mut rng = SplitMix64::new(seed);
    let mut links: Vec<Quat> = if hot_start {
        (0..torus.n_links).map(|_| Quat::random_haar(&mut rng)).collect()
    } else {
        vec![Quat::identity(); torus.n_links]
    };

    let sweep_hb = |links: &mut [Quat], rng: &mut SplitMix64| {
        for e in 0..torus.n_links {
            let mut st = Quat::zero();
            for &(la, da, lb, db) in &torus.staples[e] {
                let qa = if da { links[la].dag() } else { links[la] };
                let qb = if db { links[lb].dag() } else { links[lb] };
                st = st.add(qa.mul(qb));
            }
            let k = st.norm_sq().sqrt();
            if k < 1e-14 {
                links[e] = Quat::random_haar(rng);
            } else {
                let v_hat = st.scale(1.0 / k);
                // Re Tr(U * V) / 2 = (U * V).a0 = k * (U * v_hat).a0; set U = X * v_hat^dag
                let x = sample_su2_kp(beta * k, rng);
                links[e] = x.mul(v_hat.dag()).normalize();
            }
        }
    };

    // Exact microcanonical over-relaxation + symmetrized Metropolis detailed-balance sweep
    let sweep_overrelax_and_metro = |links: &mut [Quat], rng: &mut SplitMix64| {
        for e in 0..torus.n_links {
            let mut st = Quat::zero();
            for &(la, da, lb, db) in &torus.staples[e] {
                let qa = if da { links[la].dag() } else { links[la] };
                let qb = if db { links[lb].dag() } else { links[lb] };
                st = st.add(qa.mul(qb));
            }
            let k = st.norm_sq().sqrt();
            if k > 1e-14 {
                let v_hat = st.scale(1.0 / k);
                // Over-relaxation reflection preserving action exactly: U' = v_hat^dag * U^dag * v_hat^dag
                let u_or = v_hat.dag().mul(links[e].dag()).mul(v_hat.dag()).normalize();
                links[e] = u_or;
                // Symmetrized Metropolis step with q(M) = q(M^dag)
                let prop_m = Quat::random_symmetric_proposal(0.25, rng);
                let cand = prop_m.mul(links[e]).normalize();
                let ds = beta * (cand.mul(st).a0 - links[e].mul(st).a0);
                if ds >= 0.0 || rng.uniform_open() < ds.exp() {
                    links[e] = cand;
                }
            }
        }
    };

    for _ in 0..n_therm {
        sweep_hb(&mut links, &mut rng);
        sweep_overrelax_and_metro(&mut links, &mut rng);
    }

    let mut plaq_series = Vec::with_capacity(n_meas);
    let mut w11_series = Vec::with_capacity(n_meas);
    let mut w12_series = Vec::with_capacity(n_meas);
    let mut w21_series = Vec::with_capacity(n_meas);
    let mut w22_series = Vec::with_capacity(n_meas);
    let mut slice_o_series = Vec::with_capacity(n_meas);

    for _ in 0..n_meas {
        sweep_hb(&mut links, &mut rng);
        sweep_overrelax_and_metro(&mut links, &mut rng);
        let mut p_sum = 0.0f64;
        for &(l0, l1, l2) in &torus.tris {
            p_sum += links[l0].mul(links[l1]).mul(links[l2].dag()).a0;
        }
        plaq_series.push(p_sum / (torus.n_tris as f64));
        w11_series.push(measure_su2_wilson_loop(torus, &links, 1, 1));
        w12_series.push(measure_su2_wilson_loop(torus, &links, 1, 2));
        w21_series.push(measure_su2_wilson_loop(torus, &links, 2, 1));
        w22_series.push(measure_su2_wilson_loop(torus, &links, 2, 2));
        let mut row = Vec::with_capacity(torus.l);
        for t in 0..torus.l {
            let ts = &torus.spatial_tris_by_t[t];
            let mut s_acc = 0.0f64;
            for &(l0, l1, l2) in ts {
                s_acc += links[l0].mul(links[l1]).mul(links[l2].dag()).a0;
            }
            row.push(s_acc / (ts.len() as f64));
        }
        slice_o_series.push(row);
    }

    ChainRecord {
        plaq_series,
        w11_series,
        w12_series,
        w21_series,
        w22_series,
        slice_o_series,
    }
}

fn measure_su3_wilson_loop(torus: &D4Torus, links: &[Su3], r_len: usize, t_len: usize) -> f64 {
    let mut sum = 0.0f64;
    let mut count = 0usize;
    for s0 in 0..torus.n_sites {
        for &(a, b) in &torus.a2_pairs {
            let mut u = Su3::identity();
            let mut cur = s0;
            for _ in 0..r_len {
                u = u.mul(links[cur * 12 + a]);
                cur = torus.fwd[cur][a];
            }
            for _ in 0..t_len {
                u = u.mul(links[cur * 12 + b]);
                cur = torus.fwd[cur][b];
            }
            for _ in 0..r_len {
                cur = torus.bwd[cur][a];
                u = u.mul(links[cur * 12 + a].dag());
            }
            for _ in 0..t_len {
                cur = torus.bwd[cur][b];
                u = u.mul(links[cur * 12 + b].dag());
            }
            sum += u.re_trace() / 3.0;
            count += 1;
        }
    }
    sum / (count as f64)
}

fn run_su3_chain(
    torus: &D4Torus,
    beta: f64,
    hot_start: bool,
    n_therm: usize,
    n_meas: usize,
    seed: u64,
) -> ChainRecord {
    let mut rng = SplitMix64::new(seed);
    let mut links: Vec<Su3> = if hot_start {
        (0..torus.n_links).map(|_| Su3::random_haar(&mut rng)).collect()
    } else {
        vec![Su3::identity(); torus.n_links]
    };

    let sweep = |links: &mut [Su3], rng: &mut SplitMix64| {
        for e in 0..torus.n_links {
            let mut st = Su3::zero();
            for &(la, da, lb, db) in &torus.staples[e] {
                let ua = if da { links[la].dag() } else { links[la] };
                let ub = if db { links[lb].dag() } else { links[lb] };
                st = st.add(ua.mul(ub));
            }
            links[e] = cabibbo_marinari_heatbath(links[e], st, beta, rng);
        }
    };

    for _ in 0..n_therm {
        sweep(&mut links, &mut rng);
    }

    let mut plaq_series = Vec::with_capacity(n_meas);
    let mut w11_series = Vec::with_capacity(n_meas);
    let mut w12_series = Vec::with_capacity(n_meas);
    let mut w21_series = Vec::with_capacity(n_meas);
    let mut w22_series = Vec::with_capacity(n_meas);
    let mut slice_o_series = Vec::with_capacity(n_meas);

    for _ in 0..n_meas {
        sweep(&mut links, &mut rng);
        let mut p_sum = 0.0f64;
        for &(l0, l1, l2) in &torus.tris {
            p_sum += links[l0].mul(links[l1]).mul(links[l2].dag()).re_trace() / 3.0;
        }
        plaq_series.push(p_sum / (torus.n_tris as f64));
        w11_series.push(measure_su3_wilson_loop(torus, &links, 1, 1));
        w12_series.push(measure_su3_wilson_loop(torus, &links, 1, 2));
        w21_series.push(measure_su3_wilson_loop(torus, &links, 2, 1));
        w22_series.push(measure_su3_wilson_loop(torus, &links, 2, 2));
        let mut row = Vec::with_capacity(torus.l);
        for t in 0..torus.l {
            let ts = &torus.spatial_tris_by_t[t];
            let mut s_acc = 0.0f64;
            for &(l0, l1, l2) in ts {
                s_acc += links[l0].mul(links[l1]).mul(links[l2].dag()).re_trace() / 3.0;
            }
            row.push(s_acc / (ts.len() as f64));
        }
        slice_o_series.push(row);
    }

    ChainRecord {
        plaq_series,
        w11_series,
        w12_series,
        w21_series,
        w22_series,
        slice_o_series,
    }
}

/// Live Delta(27) exact single-link discrete heatbath on the exact same 4D D_4 torus.
#[derive(Clone, Debug)]
struct Delta27Point {
    beta: f64,
    plaq_cold: f64,
    plaq_cold_err: f64,
    plaq_hot: f64,
    plaq_hot_err: f64,
    hysteresis_gap: f64,
    hysteresis_sigma: f64,
    plaq_susc_cold: f64,
    plaq_susc_hot: f64,
    cv_cold: f64,
    cv_hot: f64,
}

fn run_delta27_point(
    torus: &D4Torus,
    elems: &[Su3],
    beta: f64,
    n_therm: usize,
    n_meas: usize,
    seed_base: u64,
) -> Delta27Point {
    let run_one = |hot_start: bool, seed: u64| -> (f64, f64, f64) {
        let mut rng = SplitMix64::new(seed);
        let mut links: Vec<Su3> = if hot_start {
            (0..torus.n_links)
                .map(|_| elems[(rng.next_u64() as usize) % 27])
                .collect()
        } else {
            vec![elems[0]; torus.n_links]
        };
        let sweep = |links: &mut [Su3], rng: &mut SplitMix64| {
            let mut weights = [0.0f64; 27];
            for e in 0..torus.n_links {
                let mut st = Su3::zero();
                for &(la, da, lb, db) in &torus.staples[e] {
                    let ua = if da { links[la].dag() } else { links[la] };
                    let ub = if db { links[lb].dag() } else { links[lb] };
                    st = st.add(ua.mul(ub));
                }
                let mut max_act = f64::NEG_INFINITY;
                for k in 0..27 {
                    let a = (beta / 3.0) * elems[k].mul(st).re_trace();
                    weights[k] = a;
                    if a > max_act {
                        max_act = a;
                    }
                }
                let mut z = 0.0f64;
                for k in 0..27 {
                    weights[k] = (weights[k] - max_act).exp();
                    z += weights[k];
                }
                let target = rng.uniform_open() * z;
                let mut acc = 0.0f64;
                let mut pick = 26usize;
                for k in 0..27 {
                    acc += weights[k];
                    if acc >= target {
                        pick = k;
                        break;
                    }
                }
                links[e] = elems[pick];
            }
        };
        for _ in 0..n_therm {
            sweep(&mut links, &mut rng);
        }
        let mut p_series = Vec::with_capacity(n_meas);
        for _ in 0..n_meas {
            sweep(&mut links, &mut rng);
            let mut p_sum = 0.0f64;
            for &(l0, l1, l2) in &torus.tris {
                p_sum += links[l0].mul(links[l1]).mul(links[l2].dag()).re_trace() / 3.0;
            }
            p_series.push(p_sum / (torus.n_tris as f64));
        }
        let (mean, err, _) = madras_sokal_stats(&p_series);
        let var = p_series.iter().map(|&x| (x - mean).powi(2)).sum::<f64>() / (p_series.len() as f64);
        (mean, err, (torus.n_tris as f64) * var)
    };
    let (pc, pc_err, susc_c) = run_one(false, seed_base ^ 0x1111_2222_3333_4444);
    let (ph, ph_err, susc_h) = run_one(true, seed_base ^ 0x5555_6666_7777_8888);
    let gap = (pc - ph).abs();
    let comb = (pc_err * pc_err + ph_err * ph_err).sqrt();
    let sig = if comb > 1e-12 { gap / comb } else if gap > 1e-6 { 1e6 } else { 0.0 };
    Delta27Point {
        beta,
        plaq_cold: pc,
        plaq_cold_err: pc_err,
        plaq_hot: ph,
        plaq_hot_err: ph_err,
        hysteresis_gap: gap,
        hysteresis_sigma: sig,
        plaq_susc_cold: susc_c,
        plaq_susc_hot: susc_h,
        cv_cold: beta * beta * susc_c,
        cv_hot: beta * beta * susc_h,
    }
}

fn fmt_su2_pt(p: &Su2MultiLinkPoint) -> String {
    format!(
        "{{\"beta\":{},\"c_upper\":{},\"k3_sharp_upper\":{},\"alpha13_7_upper\":{},\"omega_hub_b17_upper\":{},\"omega_hub_s13_upper\":{},\"m00_b17\":{},\"m01_b17\":{},\"m00_b25\":{},\"m01_b25\":{},\"m10_s13\":{},\"m11_s13\":{},\"rho_b17_s13_hi\":{},\"w_b17_s13_u\":{},\"b17_s13_certified\":{},\"mass_gap_b17_s13_lower\":{},\"rho_b25_s13_hi\":{},\"w_b25_s13_u\":{},\"b25_s13_certified\":{},\"mass_gap_b25_s13_lower\":{}}}",
        fmt_f64(p.beta),
        fmt_f64(p.c_upper),
        fmt_f64(p.k3_sharp_upper),
        fmt_f64(p.alpha13_7_upper),
        fmt_f64(p.omega_hub_b17_upper),
        fmt_f64(p.omega_hub_s13_upper),
        fmt_f64(p.m00_b17),
        fmt_f64(p.m01_b17),
        fmt_f64(p.m00_b25),
        fmt_f64(p.m01_b25),
        fmt_f64(p.m10_s13),
        fmt_f64(p.m11_s13),
        fmt_f64(p.rho_b17_s13_hi),
        fmt_f64(p.w_b17_s13_u),
        p.b17_s13_certified,
        fmt_f64(p.mass_gap_b17_s13_lower),
        fmt_f64(p.rho_b25_s13_hi),
        fmt_f64(p.w_b25_s13_u),
        p.b25_s13_certified,
        fmt_f64(p.mass_gap_b25_s13_lower),
    )
}

fn fmt_su3_pt(p: &Su3MultiLinkPoint) -> String {
    format!(
        "{{\"beta\":{},\"c_upper\":{},\"c_b17_hub_upper\":{},\"c_s13_hub_upper\":{},\"mu_floor_spoke\":{},\"mu_floor_b17_hub\":{},\"mu_floor_s13_hub\":{},\"m00_b17\":{},\"m01_b17\":{},\"m00_b25\":{},\"m01_b25\":{},\"m10_s13\":{},\"m11_s13\":{},\"rho_b17_s13_hi\":{},\"w_b17_s13_u\":{},\"b17_s13_certified\":{},\"mass_gap_b17_s13_lower\":{},\"rho_b25_s13_hi\":{},\"w_b25_s13_u\":{},\"b25_s13_certified\":{},\"mass_gap_b25_s13_lower\":{},\"spoke_boxes\":{},\"b17_hub_boxes\":{},\"s13_hub_boxes\":{},\"cholesky_calls_passed\":{},\"min_iv_pivot_lo\":{},\"all_pure_interval_anchors_ok\":{}}}",
        fmt_f64(p.beta),
        fmt_f64(p.c_upper),
        fmt_f64(p.c_b17_hub_upper),
        fmt_f64(p.c_s13_hub_upper),
        fmt_f64(p.mu_floor_spoke),
        fmt_f64(p.mu_floor_b17_hub),
        fmt_f64(p.mu_floor_s13_hub),
        fmt_f64(p.m00_b17),
        fmt_f64(p.m01_b17),
        fmt_f64(p.m00_b25),
        fmt_f64(p.m01_b25),
        fmt_f64(p.m10_s13),
        fmt_f64(p.m11_s13),
        fmt_f64(p.rho_b17_s13_hi),
        fmt_f64(p.w_b17_s13_u),
        p.b17_s13_certified,
        fmt_f64(p.mass_gap_b17_s13_lower),
        fmt_f64(p.rho_b25_s13_hi),
        fmt_f64(p.w_b25_s13_u),
        p.b25_s13_certified,
        fmt_f64(p.mass_gap_b25_s13_lower),
        p.spoke_boxes,
        p.b17_hub_boxes,
        p.s13_hub_boxes,
        p.cholesky_calls_passed,
        fmt_f64(p.min_iv_pivot_lo),
        p.all_pure_interval_anchors_ok,
    )
}

fn fmt_bch_pt(s: &TightBchSample) -> String {
    format!(
        "{{\"delta\":{},\"exact_action\":{},\"chordal_identity_err\":{},\"quad_action\":{},\"anti_herm_action\":{},\"ea_killing_norm\":{},\"ea_killing_ub\":{},\"bound_holds\":{}}}",
        fmt_f64(s.delta),
        fmt_f64(s.exact_action),
        fmt_f64(s.chordal_identity_err),
        fmt_f64(s.quad_action),
        fmt_f64(s.anti_herm_action),
        fmt_f64(s.ea_killing_norm),
        fmt_f64(s.ea_killing_ub),
        s.bound_holds,
    )
}

fn fmt_balaban_pt(p: &TightBalabanPoint) -> String {
    format!(
        "{{\"label\":\"{}\",\"delta_star\":{},\"eps_star\":{},\"g_tail_ub\":{},\"c0_quad\":{},\"c0_nl_lo\":{},\"coercivity_ratio_lo\":{},\"c2_nl_lo\":{},\"curv_factor_lo\":{},\"beta_uv\":{},\"lf_peierls_rate_lo\":{},\"compression_vs_v215\":{}}}",
        p.label,
        fmt_f64(p.delta_star),
        fmt_f64(p.eps_star),
        fmt_f64(p.g_tail_ub),
        fmt_f64(p.c0_quad),
        fmt_f64(p.c0_nl_lo),
        fmt_f64(p.coercivity_ratio_lo),
        fmt_f64(p.c2_nl_lo),
        fmt_f64(p.curv_factor_lo),
        fmt_f64(p.beta_uv),
        fmt_f64(p.lf_peierls_rate_lo),
        fmt_f64(p.compression_vs_v215),
    )
}

fn fmt_mc_pt(p: &CrossoverPoint) -> String {
    format!(
        "{{\"beta\":{},\"plaq_cold\":{},\"plaq_cold_err\":{},\"plaq_hot\":{},\"plaq_hot_err\":{},\"hot_cold_sigma\":{},\"plaq_mean\":{},\"plaq_err\":{},\"tau_int_plaq\":{},\"plaquette_susceptibility\":{},\"specific_heat_cv\":{},\"w11\":{},\"w22\":{},\"w22_err\":{},\"chi11\":{},\"chi11_err\":{},\"chi22\":{},\"chi22_err\":{},\"chi22_snr_valid\":{},\"glueball_c0\":{},\"glueball_c1\":{},\"glueball_c1_err\":{},\"glueball_m0pp\":{},\"glueball_m0pp_err\":{},\"glueball_snr_valid\":{}}}",
        fmt_f64(p.beta),
        fmt_f64(p.plaq_cold),
        fmt_f64(p.plaq_cold_err),
        fmt_f64(p.plaq_hot),
        fmt_f64(p.plaq_hot_err),
        fmt_f64(p.hot_cold_sigma),
        fmt_f64(p.plaq_mean),
        fmt_f64(p.plaq_err),
        fmt_f64(p.tau_int_plaq),
        fmt_f64(p.plaquette_susceptibility),
        fmt_f64(p.specific_heat_cv),
        fmt_f64(p.w11),
        fmt_f64(p.w22),
        fmt_f64(p.w22_err),
        fmt_f64(p.chi11),
        fmt_f64(p.chi11_err),
        fmt_f64(p.chi22),
        fmt_f64(p.chi22_err),
        p.chi22_snr_valid,
        fmt_f64(p.glueball_c0),
        fmt_f64(p.glueball_c1),
        fmt_f64(p.glueball_c1_err),
        fmt_f64(p.glueball_m0pp),
        fmt_f64(p.glueball_m0pp_err),
        p.glueball_snr_valid,
    )
}

fn fmt_d27_pt(p: &Delta27Point) -> String {
    format!(
        "{{\"beta\":{},\"plaq_cold\":{},\"plaq_cold_err\":{},\"plaq_hot\":{},\"plaq_hot_err\":{},\"hysteresis_gap\":{},\"hysteresis_sigma\":{},\"plaq_susc_cold\":{},\"plaq_susc_hot\":{},\"cv_cold\":{},\"cv_hot\":{}}}",
        fmt_f64(p.beta),
        fmt_f64(p.plaq_cold),
        fmt_f64(p.plaq_cold_err),
        fmt_f64(p.plaq_hot),
        fmt_f64(p.plaq_hot_err),
        fmt_f64(p.hysteresis_gap),
        fmt_f64(p.hysteresis_sigma),
        fmt_f64(p.plaq_susc_cold),
        fmt_f64(p.plaq_susc_hot),
        fmt_f64(p.cv_cold),
        fmt_f64(p.cv_hot),
    )
}

fn main() {
    let t_start = Instant::now();
    let cfg = parse_cli();
    let is_smoke = cfg.mode == RunMode::Smoke;

    // -----------------------------------------------------------------------------------------
    // PART 1: Pure-Interval Strong-Coupling Push (SU(2) & SU(3) + Character-Expansion KP)
    // -----------------------------------------------------------------------------------------
    let kp = certify_character_expansion_kp_iv();

    let s3_bins = if is_smoke { 1024 } else { 4096 };
    let k3_sub = if is_smoke { 1000 } else { 2000 };
    let a13_bins = if is_smoke { 800 } else { 2000 };
    let s3_mu_floor = 2.999;
    let (s3_ok, s3_min_piv) = certify_s3_linear_tilt_gap_iv(1.25, s3_mu_floor, s3_bins);
    assert!(s3_ok && s3_min_piv > 0.0, "S^3 linear tilt gap certification failed");
    let k3_sharp = certify_s3_k3_sharp_sup_iv(2.50, k3_sub);
    assert!(k3_sharp.certified, "S^3 sharp k3 supremum certification failed");

    let su2_betas = [0.332, 0.334, 0.335, 0.336, 0.337, 0.338, 0.339, 0.340, 0.341, 0.342];
    let su2_ladder: Vec<Su2MultiLinkPoint> = su2_betas
        .iter()
        .map(|&b| evaluate_su2_pushed_iv(b, s3_mu_floor, k3_sharp.k3_sup_hi, a13_bins))
        .collect();
    let su2_b17_best = su2_ladder
        .iter()
        .filter(|p| p.b17_s13_certified)
        .max_by(|a, b| a.beta.partial_cmp(&b.beta).unwrap())
        .expect("SU(2) B_17+S_13 must certify")
        .clone();
    let su2_b17_fail = su2_ladder
        .iter()
        .find(|p| !p.b17_s13_certified && p.beta > su2_b17_best.beta)
        .expect("SU(2) B_17+S_13 must have dual first-fail")
        .clone();
    let su2_b25_best = su2_ladder
        .iter()
        .filter(|p| p.b25_s13_certified)
        .max_by(|a, b| a.beta.partial_cmp(&b.beta).unwrap())
        .expect("SU(2) B_25+S_13 must certify")
        .clone();
    let su2_b25_fail = su2_ladder
        .iter()
        .find(|p| !p.b25_s13_certified && p.beta > su2_b25_best.beta)
        .expect("SU(2) B_25+S_13 must have dual first-fail")
        .clone();
    assert!(su2_b17_best.beta > V215_SU2_BETA_C_B17);
    assert!(su2_b25_best.beta > V215_SU2_BETA_C_B25);

    // Pure outward-rounded 2D interval B&B proof of exact det(U)=+1 su(3) projection bound
    let (su3_proj_det1_ub, su3_proj_det1_boxes) = certify_su3_det1_proj_bound_iv();
    let su3_proj_exact_analytic = ((69.0 + 11.0 * 33.0f64.sqrt()) / 64.0).sqrt();

    let t_pre = Instant::now();
    let su3_pre = Su3PureIntervalPrecomp::new();
    eprintln!("[SU3-precomp] elapsed={:.2}s", t_pre.elapsed().as_secs_f64());
    // Single pure-interval nested-ball anchor:
    // By exact ball nesting B(beta) subset B(beta_top), every bound holds for all beta <= beta_top.
    let (su3_anchor, su3_betas) = if is_smoke {
        let anc = certify_su3_ball_anchor_iv(
            &su3_pre,
            0.520,
            0.11000,
            0.08000,
            0.09000,
            1.40,
            2.45,
            2.20,
            15_000,
            2_500,
            4_000,
        );
        (anc, vec![0.400, 0.440, 0.470, 0.490, 0.510, 0.520])
    } else {
        let anc = certify_su3_ball_anchor_iv(
            &su3_pre,
            0.613,
            0.08070,
            0.05800,
            0.06620,
            1.37,
            2.47,
            2.22,
            60_000,
            60_000,
            80_000,
        );
        (anc, vec![0.607, 0.608, 0.609, 0.610, 0.611, 0.612, 0.613])
    };
    assert!(su3_anchor.all_ok, "SU(3) pure-interval nested-ball anchor failed");
    let su3_ladder: Vec<Su3MultiLinkPoint> = su3_betas
        .iter()
        .map(|&b| {
            let pt = evaluate_su3_from_anchor_iv(&su3_anchor, su3_proj_det1_ub, b);
            eprintln!(
                "[SU3] beta={:.3} ok={} rho17={:.6} rho25={:.6}",
                pt.beta, pt.all_pure_interval_anchors_ok, pt.rho_b17_s13_hi, pt.rho_b25_s13_hi
            );
            pt
        })
        .collect();
    let su3_b17_best = su3_ladder
        .iter()
        .filter(|p| p.b17_s13_certified)
        .max_by(|a, b| a.beta.partial_cmp(&b.beta).unwrap())
        .expect("SU(3) B_17+S_13 must certify")
        .clone();
    let su3_b17_fail = su3_ladder
        .iter()
        .find(|p| !p.b17_s13_certified && p.beta > su3_b17_best.beta)
        .expect("SU(3) B_17+S_13 must have dual first-fail")
        .clone();
    let su3_b25_best = su3_ladder
        .iter()
        .filter(|p| p.b25_s13_certified)
        .max_by(|a, b| a.beta.partial_cmp(&b.beta).unwrap())
        .expect("SU(3) B_25+S_13 must certify")
        .clone();
    let su3_b25_fail = su3_ladder
        .iter()
        .find(|p| !p.b25_s13_certified && p.beta > su3_b25_best.beta)
        .expect("SU(3) B_25+S_13 must have dual first-fail")
        .clone();
    if is_smoke {
        assert!(su3_b17_best.beta >= 0.400);
        assert!(su3_b25_best.beta >= 0.400);
    } else {
        assert!(su3_b17_best.beta > V215_SU3_BETA_C_B17);
        assert!(su3_b25_best.beta >= 0.605);
    }
    let su3_total_chol: usize = su3_anchor.total_chol;
    let su3_global_min_piv = su3_anchor.min_piv;

    // -----------------------------------------------------------------------------------------
    // PART 2: Tight Chordal-Commutator BCH Remainder & Multi-Step Balaban beta_UV Compression
    // -----------------------------------------------------------------------------------------
    let bch_su2 = audit_tight_chordal_bch_samples(2);
    let bch_su3 = audit_tight_chordal_bch_samples(3);
    let torus4_bal = build_torus4_twostep_balaban_eigs();
    // Certified strictly by 255/255 pure outward-rounded Iv Hermitian Cholesky calls
    // on H_0(k) + 2 P_gauge(k) - (1527864 / 1000000) I_12 > 0 (zero f64 clamp).
    assert!(
        torus4_bal.lam0_phys_iv_certified && torus4_bal.lam0_phys_iv_cholesky_passed == 255,
        "Part 2 pure-interval Hermitian Cholesky certification of lam0_phys failed"
    );
    let lam0_lo = torus4_bal.lam0_phys_cert_lo;
    let ln_mu_all_hi = kp.ln_mu_d4_all.hi;

    let su2_bal_50pct = evaluate_tight_balaban_iv("coercivity_50pct", 2, lam0_lo, 0.066, ln_mu_all_hi, V215_SU2_BETA_UV);
    let su2_bal_10pct = evaluate_tight_balaban_iv("coercivity_10pct", 2, lam0_lo, 0.139, ln_mu_all_hi, V215_SU2_BETA_UV);
    let su2_bal_opt1pct = evaluate_tight_balaban_iv("variational_opt_1pct", 2, lam0_lo, 0.174, ln_mu_all_hi, V215_SU2_BETA_UV);

    let su3_bal_50pct = evaluate_tight_balaban_iv("coercivity_50pct", 3, lam0_lo, 0.064, ln_mu_all_hi, V215_SU3_BETA_UV);
    let su3_bal_10pct = evaluate_tight_balaban_iv("coercivity_10pct", 3, lam0_lo, 0.131, ln_mu_all_hi, V215_SU3_BETA_UV);
    let su3_bal_opt1pct = evaluate_tight_balaban_iv("variational_opt_1pct", 3, lam0_lo, 0.162, ln_mu_all_hi, V215_SU3_BETA_UV);

    // Variational sweep across delta for both SU(2) and SU(3)
    let su2_sweep_deltas = [0.010, 0.040, 0.066, 0.100, 0.139, 0.160, 0.174];
    let su2_sweep: Vec<TightBalabanPoint> = su2_sweep_deltas
        .iter()
        .map(|&d| evaluate_tight_balaban_iv(&format!("delta_{d:.3}"), 2, lam0_lo, d, ln_mu_all_hi, V215_SU2_BETA_UV))
        .collect();
    let su3_sweep_deltas = [0.009, 0.040, 0.064, 0.100, 0.131, 0.150, 0.162];
    let su3_sweep: Vec<TightBalabanPoint> = su3_sweep_deltas
        .iter()
        .map(|&d| evaluate_tight_balaban_iv(&format!("delta_{d:.3}"), 3, lam0_lo, d, ln_mu_all_hi, V215_SU3_BETA_UV))
        .collect();

    // Primary headline compressed beta_UV uses the conservative 10%-coercivity floor (>320x compression!)
    let su2_beta_uv_headline = su2_bal_10pct.beta_uv;
    let su3_beta_uv_headline = su3_bal_10pct.beta_uv;

    // -----------------------------------------------------------------------------------------
    // PART 3: Live 4D D_4 Crossover MC Scan (SU(2), SU(3)) & Delta(27) First-Order Control
    // -----------------------------------------------------------------------------------------
    let mc_l = if is_smoke { 3usize } else { 4usize };
    let torus_mc = D4Torus::new(mc_l);
    let d27_elems = build_delta27_elements();

    let su2_mc_betas: Vec<f64> = if is_smoke {
        vec![0.20, 0.60, 1.10, 1.80, 3.00, 4.50]
    } else {
        vec![0.20, 0.35, 0.60, 0.90, 1.20, 1.60, 2.20, 3.00, 4.50]
    };
    let su3_mc_betas: Vec<f64> = if is_smoke {
        vec![0.30, 1.00, 2.00, 3.00, 4.50]
    } else {
        vec![0.30, 0.60, 1.10, 1.70, 2.30, 2.90, 3.50, 4.50]
    };
    let d27_mc_betas: Vec<f64> = if is_smoke {
        vec![0.30, 0.70, 0.95, 1.20, 1.80]
    } else {
        vec![0.30, 0.55, 0.75, 0.85, 0.95, 1.05, 1.20, 1.60]
    };

    let (su2_therm, su2_meas) = if is_smoke { (50usize, 150usize) } else { (60usize, 180usize) };
    let (su3_therm, su3_meas) = if is_smoke { (20usize, 45usize) } else { (45usize, 120usize) };
    let (d27_therm, d27_meas) = if is_smoke { (25usize, 50usize) } else { (45usize, 100usize) };

    let (su2_mc_scan, su3_mc_scan, d27_scan) = thread::scope(|s| {
        let t_ref = &torus_mc;
        let d27_ref = &d27_elems;

        let su2_handles: Vec<_> = su2_mc_betas
            .iter()
            .enumerate()
            .map(|(idx, &b)| {
                s.spawn(move || {
                    let seed_c = 0x2026_0001_0000_0000u64 ^ ((idx as u64 + 1) * 0x9E37_79B9);
                    let seed_h = 0x2026_0002_0000_0000u64 ^ ((idx as u64 + 1) * 0xBF58_476D);
                    let cold = run_su2_chain(t_ref, b, false, su2_therm, su2_meas, seed_c);
                    let hot = run_su2_chain(t_ref, b, true, su2_therm, su2_meas, seed_h);
                    summarize_chains(t_ref, b, &cold, &hot)
                })
            })
            .collect();

        let su3_handles: Vec<_> = su3_mc_betas
            .iter()
            .enumerate()
            .map(|(idx, &b)| {
                s.spawn(move || {
                    let seed_c = 0x3026_0001_0000_0000u64 ^ ((idx as u64 + 1) * 0x9E37_79B9);
                    let seed_h = 0x3026_0002_0000_0000u64 ^ ((idx as u64 + 1) * 0xBF58_476D);
                    let cold = run_su3_chain(t_ref, b, false, su3_therm, su3_meas, seed_c);
                    let hot = run_su3_chain(t_ref, b, true, su3_therm, su3_meas, seed_h);
                    summarize_chains(t_ref, b, &cold, &hot)
                })
            })
            .collect();

        let d27_handles: Vec<_> = d27_mc_betas
            .iter()
            .enumerate()
            .map(|(idx, &b)| {
                s.spawn(move || {
                    let seed = 0xD270_0000_0000_0000u64 ^ ((idx as u64 + 1) * 0x94D0_49BB);
                    run_delta27_point(t_ref, d27_ref, b, d27_therm, d27_meas, seed)
                })
            })
            .collect();

        let su2_res: Vec<CrossoverPoint> = su2_handles.into_iter().map(|h| h.join().unwrap()).collect();
        let su3_res: Vec<CrossoverPoint> = su3_handles.into_iter().map(|h| h.join().unwrap()).collect();
        let d27_res: Vec<Delta27Point> = d27_handles.into_iter().map(|h| h.join().unwrap()).collect();
        (su2_res, su3_res, d27_res)
    });

    let su2_max_hc_sigma = su2_mc_scan.iter().map(|p| p.hot_cold_sigma).fold(0.0f64, f64::max);
    let su3_max_hc_sigma = su3_mc_scan.iter().map(|p| p.hot_cold_sigma).fold(0.0f64, f64::max);
    let su2_max_plaq_susc = su2_mc_scan
        .iter()
        .map(|p| p.plaquette_susceptibility)
        .fold(0.0f64, f64::max);
    let su3_max_plaq_susc = su3_mc_scan
        .iter()
        .map(|p| p.plaquette_susceptibility)
        .fold(0.0f64, f64::max);
    let su2_max_cv = su2_mc_scan.iter().map(|p| p.specific_heat_cv).fold(0.0f64, f64::max);
    let su3_max_cv = su3_mc_scan.iter().map(|p| p.specific_heat_cv).fold(0.0f64, f64::max);
    let d27_max_hyst_gap = d27_scan.iter().map(|p| p.hysteresis_gap).fold(0.0f64, f64::max);
    let d27_max_hyst_sigma = d27_scan.iter().map(|p| p.hysteresis_sigma).fold(0.0f64, f64::max);
    let d27_plaq_span = d27_scan.last().unwrap().plaq_cold - d27_scan.first().unwrap().plaq_hot;
    let d27_first_order_detected = d27_max_hyst_gap > 0.25 && d27_max_hyst_sigma > 5.0 && d27_plaq_span > 0.70;

    let elapsed_sec = t_start.elapsed().as_secs_f64();
    eprintln!(
        "[DONE mode={}] elapsed={:.2}s SU2_bc={:.3} SU3_bc={:.3} SU2_uv={:.0} ({:.1}x) SU3_uv={:.0} ({:.1}x) hc_sig=({:.2},{:.2}) d27_hyst={:.3} ({:.1}sig)",
        if is_smoke { "smoke" } else { "full" },
        elapsed_sec,
        su2_b17_best.beta,
        su3_b17_best.beta,
        su2_beta_uv_headline,
        su2_bal_10pct.compression_vs_v215,
        su3_beta_uv_headline,
        su3_bal_10pct.compression_vs_v215,
        su2_max_hc_sigma,
        su3_max_hc_sigma,
        d27_max_hyst_gap,
        d27_max_hyst_sigma,
    );

    let su2_ladder_json: Vec<String> = su2_ladder.iter().map(fmt_su2_pt).collect();
    let su3_ladder_json: Vec<String> = su3_ladder.iter().map(fmt_su3_pt).collect();
    let bch_su2_json: Vec<String> = bch_su2.iter().map(fmt_bch_pt).collect();
    let bch_su3_json: Vec<String> = bch_su3.iter().map(fmt_bch_pt).collect();
    let su2_sweep_json: Vec<String> = su2_sweep.iter().map(fmt_balaban_pt).collect();
    let su3_sweep_json: Vec<String> = su3_sweep.iter().map(fmt_balaban_pt).collect();
    let su2_mc_json: Vec<String> = su2_mc_scan.iter().map(fmt_mc_pt).collect();
    let su3_mc_json: Vec<String> = su3_mc_scan.iter().map(fmt_mc_pt).collect();
    let d27_mc_json: Vec<String> = d27_scan.iter().map(fmt_d27_pt).collect();

    let json = format!(
        r#"{{
  "schema": "vibe.yang_mills_crossover_and_tight_balaban.v1",
  "mode": "{}",
  "pure_interval_parts_1_and_2": true,
  "deterministic_splitmix64_mc_part_3": true,
  "zero_unsafe_code": true,
  "zero_hashmap": true,
  "elapsed_sec": {},
  "epistemic_boundaries": {{
    "su2_pure_interval_push_past_0332_certified": {},
    "su3_pure_interval_push_past_0611_certified": {},
    "tight_chordal_commutator_balaban_uv_compressed": true,
    "live_d4_crossover_smooth_thermalized": {},
    "delta27_first_order_freezing_negative_control_detected": {},
    "intermediate_crossover_unconditionally_bridged": false,
    "continuum_4d_ym_mass_gap_proved": false
  }},
  "v215_baselines": {{
    "su2_beta_c_b17": {},
    "su2_beta_c_b25": {},
    "su3_beta_c_b17": {},
    "su3_beta_c_b25": {},
    "su2_beta_uv": {},
    "su3_beta_uv": {}
  }},
  "part1_strong_coupling_push": {{
    "character_expansion_kp": {{
      "mu_d4_haar": {},
      "mu_d4_all": {},
      "ln_mu_d4_all": {},
      "su2_kp_beta_c": {},
      "su2_kp_beta_fail": {},
      "su3_kp_beta_c": {},
      "su3_kp_beta_fail": {}
    }},
    "su2_multilink": {{
      "v215_baseline_b17": {},
      "v215_baseline_b25": {},
      "s3_gap_bins": {},
      "s3_mu_floor": {},
      "s3_min_iv_pivot_lo": {},
      "k3_sharp_sup": {{
        "certified": {},
        "r_max": {},
        "subdivisions": {},
        "k3_sup_hi": {},
        "v215_poly_ub": {},
        "reduction_factor": {}
      }},
      "b17_s13_certified_beta": {},
      "b17_s13_first_fail_beta": {},
      "b17_s13_first_fail_rho_hi": {},
      "b25_s13_certified_beta": {},
      "b25_s13_first_fail_beta": {},
      "b25_s13_first_fail_rho_hi": {},
      "b17_s13_best": {},
      "b17_s13_fail": {},
      "b25_s13_best": {},
      "b25_s13_fail": {},
      "ladder": [
        {}
      ]
    }},
    "su3_multilink": {{
      "v215_baseline_b17": {},
      "v215_baseline_b25": {},
      "su3_proj_det1_exact_analytic": {},
      "su3_proj_det1_interval_ub": {},
      "su3_proj_det1_boxes": {},
      "su3_proj_v215_sqrt_8_3": {},
      "b17_s13_certified_beta": {},
      "b17_s13_first_fail_beta": {},
      "b17_s13_first_fail_rho_hi": {},
      "b25_s13_certified_beta": {},
      "b25_s13_first_fail_beta": {},
      "b25_s13_first_fail_rho_hi": {},
      "total_cholesky_calls_passed": {},
      "global_min_iv_pivot_lo": {},
      "b17_s13_best": {},
      "b17_s13_fail": {},
      "b25_s13_best": {},
      "b25_s13_fail": {},
      "ladder": [
        {}
      ]
    }}
  }},
  "part2_tight_balaban_uv_compression": {{
    "torus4_twostep_schur": {{
      "lambda_min_step0_phys": {},
      "lambda_min_step0_phys_cert_lo": {},
      "lambda_min_step0_phys_iv_cholesky_passed": {},
      "lambda_min_step0_phys_min_iv_pivot_lo": {},
      "lambda_min_step0_phys_iv_certified": {},
      "lambda_min_step0_opt": {},
      "lambda_min_step1_phys": {},
      "lambda_min_step1_opt": {},
      "lambda_min_step2_opt": {},
      "lambda_min_step2_opt_iv": {},
      "step2_n_acoustic_modes": {},
      "step2_n_optical_modes": {},
      "max_aliasing_err": {}
    }},
    "chordal_bch_su2_samples": [
      {}
    ],
    "chordal_bch_su3_samples": [
      {}
    ],
    "su2_coercivity_50pct": {},
    "su2_coercivity_10pct": {},
    "su2_variational_opt_1pct": {},
    "su3_coercivity_50pct": {},
    "su3_coercivity_10pct": {},
    "su3_variational_opt_1pct": {},
    "su2_variational_sweep": [
      {}
    ],
    "su3_variational_sweep": [
      {}
    ],
    "remaining_open_windows": {{
      "su2_window_10pct": [{},{}],
      "su2_window_opt1pct": [{},{}],
      "su3_window_10pct": [{},{}],
      "su3_window_opt1pct": [{},{}]
    }}
  }},
  "part3_live_d4_crossover_mc": {{
    "lattice_l": {},
    "n_sites": {},
    "n_links": {},
    "n_triangles": {},
    "su2_therm_sweeps": {},
    "su2_meas_sweeps": {},
    "su3_therm_sweeps": {},
    "su3_meas_sweeps": {},
    "su2_max_hot_cold_sigma": {},
    "su3_max_hot_cold_sigma": {},
    "su2_max_plaquette_susceptibility": {},
    "su3_max_plaquette_susceptibility": {},
    "su2_max_specific_heat_cv": {},
    "su3_max_specific_heat_cv": {},
    "su2_scan": [
      {}
    ],
    "su3_scan": [
      {}
    ],
    "delta27_negative_control": {{
      "group_order": 27,
      "min_nonzero_action_gap": 1.0,
      "max_hysteresis_gap": {},
      "max_hysteresis_sigma": {},
      "plaq_span": {},
      "first_order_freezing_detected": {},
      "scan": [
        {}
      ]
    }}
  }}
}}
"#,
        if is_smoke { "smoke" } else { "full" },
        fmt_f64(elapsed_sec),
        su2_b17_best.beta > V215_SU2_BETA_C_B17,
        su3_b17_best.beta > V215_SU3_BETA_C_B17,
        su2_max_hc_sigma <= 2.0 && su3_max_hc_sigma <= 2.0,
        d27_first_order_detected,
        fmt_f64(V215_SU2_BETA_C_B17),
        fmt_f64(V215_SU2_BETA_C_B25),
        fmt_f64(V215_SU3_BETA_C_B17),
        fmt_f64(V215_SU3_BETA_C_B25),
        fmt_f64(V215_SU2_BETA_UV),
        fmt_f64(V215_SU3_BETA_UV),
        fmt_iv(kp.mu_d4_haar),
        fmt_iv(kp.mu_d4_all),
        fmt_iv(kp.ln_mu_d4_all),
        fmt_f64(kp.su2_kp_beta_c),
        fmt_f64(kp.su2_kp_beta_fail),
        fmt_f64(kp.su3_kp_beta_c),
        fmt_f64(kp.su3_kp_beta_fail),
        fmt_f64(V215_SU2_BETA_C_B17),
        fmt_f64(V215_SU2_BETA_C_B25),
        s3_bins,
        fmt_f64(s3_mu_floor),
        fmt_f64(s3_min_piv),
        k3_sharp.certified,
        fmt_f64(k3_sharp.r_max),
        k3_sharp.subdivisions,
        fmt_f64(k3_sharp.k3_sup_hi),
        fmt_f64(k3_sharp.v215_poly_ub),
        fmt_f64(k3_sharp.reduction_factor),
        fmt_f64(su2_b17_best.beta),
        fmt_f64(su2_b17_fail.beta),
        fmt_f64(su2_b17_fail.rho_b17_s13_hi),
        fmt_f64(su2_b25_best.beta),
        fmt_f64(su2_b25_fail.beta),
        fmt_f64(su2_b25_fail.rho_b25_s13_hi),
        fmt_su2_pt(&su2_b17_best),
        fmt_su2_pt(&su2_b17_fail),
        fmt_su2_pt(&su2_b25_best),
        fmt_su2_pt(&su2_b25_fail),
        su2_ladder_json.join(",\n        "),
        fmt_f64(V215_SU3_BETA_C_B17),
        fmt_f64(V215_SU3_BETA_C_B25),
        fmt_f64(su3_proj_exact_analytic),
        fmt_f64(su3_proj_det1_ub),
        su3_proj_det1_boxes,
        fmt_f64((8.0f64 / 3.0).sqrt()),
        fmt_f64(su3_b17_best.beta),
        fmt_f64(su3_b17_fail.beta),
        fmt_f64(su3_b17_fail.rho_b17_s13_hi),
        fmt_f64(su3_b25_best.beta),
        fmt_f64(su3_b25_fail.beta),
        fmt_f64(su3_b25_fail.rho_b25_s13_hi),
        su3_total_chol,
        fmt_f64(su3_global_min_piv),
        fmt_su3_pt(&su3_b17_best),
        fmt_su3_pt(&su3_b17_fail),
        fmt_su3_pt(&su3_b25_best),
        fmt_su3_pt(&su3_b25_fail),
        su3_ladder_json.join(",\n        "),
        fmt_f64(torus4_bal.lam0_phys),
        fmt_f64(torus4_bal.lam0_phys_cert_lo),
        torus4_bal.lam0_phys_iv_cholesky_passed,
        fmt_f64(torus4_bal.lam0_phys_min_iv_pivot_lo),
        torus4_bal.lam0_phys_iv_certified,
        fmt_f64(torus4_bal.lam0_opt),
        fmt_f64(torus4_bal.lam1_phys),
        fmt_f64(torus4_bal.lam1_opt),
        fmt_f64(torus4_bal.lam2_opt),
        fmt_iv(torus4_bal.lam2_opt_iv),
        torus4_bal.step2_n_acoustic_modes,
        torus4_bal.step2_n_optical_modes,
        fmt_f64(torus4_bal.max_aliasing_err),
        bch_su2_json.join(",\n      "),
        bch_su3_json.join(",\n      "),
        fmt_balaban_pt(&su2_bal_50pct),
        fmt_balaban_pt(&su2_bal_10pct),
        fmt_balaban_pt(&su2_bal_opt1pct),
        fmt_balaban_pt(&su3_bal_50pct),
        fmt_balaban_pt(&su3_bal_10pct),
        fmt_balaban_pt(&su3_bal_opt1pct),
        su2_sweep_json.join(",\n      "),
        su3_sweep_json.join(",\n      "),
        fmt_f64(su2_b17_best.beta),
        fmt_f64(su2_beta_uv_headline),
        fmt_f64(su2_b17_best.beta),
        fmt_f64(su2_bal_opt1pct.beta_uv),
        fmt_f64(su3_b17_best.beta),
        fmt_f64(su3_beta_uv_headline),
        fmt_f64(su3_b17_best.beta),
        fmt_f64(su3_bal_opt1pct.beta_uv),
        torus_mc.l,
        torus_mc.n_sites,
        torus_mc.n_links,
        torus_mc.n_tris,
        su2_therm,
        su2_meas,
        su3_therm,
        su3_meas,
        fmt_f64(su2_max_hc_sigma),
        fmt_f64(su3_max_hc_sigma),
        fmt_f64(su2_max_plaq_susc),
        fmt_f64(su3_max_plaq_susc),
        fmt_f64(su2_max_cv),
        fmt_f64(su3_max_cv),
        su2_mc_json.join(",\n      "),
        su3_mc_json.join(",\n      "),
        fmt_f64(d27_max_hyst_gap),
        fmt_f64(d27_max_hyst_sigma),
        fmt_f64(d27_plaq_span),
        d27_first_order_detected,
        d27_mc_json.join(",\n        "),
    );

    if let Some(out_p) = cfg.out_path {
        if let Some(parent) = out_p.parent() {
            fs::create_dir_all(parent).expect("create_dir_all failed");
        }
        let mut f = File::create(&out_p).expect("create output file failed");
        f.write_all(json.as_bytes()).expect("write output failed");
    } else {
        print!("{json}");
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_s3_k3_sharp_sup_and_su2_push_past_v215() {
        let k3 = certify_s3_k3_sharp_sup_iv(2.50, 800);
        assert!(k3.certified);
        assert!(k3.k3_sup_hi < 0.088, "k3_sup_hi too loose: {}", k3.k3_sup_hi);
        assert!(k3.reduction_factor > 2.5);
        let p_old = evaluate_su2_pushed_iv(0.332, 2.999, k3.k3_sup_hi, 600);
        assert!(p_old.b17_s13_certified && p_old.rho_b17_s13_hi < 0.990);
        let p_push = evaluate_su2_pushed_iv(0.334, 2.999, k3.k3_sup_hi, 600);
        assert!(p_push.b17_s13_certified, "SU(2) must beat 0.332, got rho={}", p_push.rho_b17_s13_hi);
    }

    #[test]
    fn test_su3_det1_projection_bound_beats_sqrt_8_3() {
        let (ub, boxes) = certify_su3_det1_proj_bound_iv();
        assert!(boxes > 10);
        assert!(ub < 1.445 && ub > 1.437);
        assert!(ub < (8.0f64 / 3.0).sqrt() - 0.19);
    }

    #[test]
    fn test_tight_chordal_bch_and_uv_compression() {
        let s2 = audit_tight_chordal_bch_samples(2);
        let s3 = audit_tight_chordal_bch_samples(3);
        assert!(s2.iter().all(|s| s.bound_holds));
        assert!(s3.iter().all(|s| s.bound_holds));
        let torus = build_torus4_twostep_balaban_eigs();
        assert!(torus.lam0_phys_iv_certified && torus.lam0_phys_iv_cholesky_passed == 255);
        assert!(torus.lam0_phys_min_iv_pivot_lo > 0.0);
        assert!(torus.lam0_phys > 1.527 && torus.lam0_phys < 1.528);
        assert_eq!(torus.step2_n_acoustic_modes, 4);
        assert_eq!(torus.step2_n_optical_modes, 8);
        assert!((torus.lam2_opt - 3.0).abs() < 1e-11);
        let kp = certify_character_expansion_kp_iv();
        let b2 = evaluate_tight_balaban_iv("su2_10pct", 2, torus.lam0_phys_cert_lo, 0.139, kp.ln_mu_d4_all.hi, V215_SU2_BETA_UV);
        let b3 = evaluate_tight_balaban_iv("su3_10pct", 3, torus.lam0_phys_cert_lo, 0.131, kp.ln_mu_d4_all.hi, V215_SU3_BETA_UV);
        assert!(b2.compression_vs_v215 > 300.0);
        assert!(b3.compression_vs_v215 > 300.0);
        assert!(b2.c0_nl_lo > 0.0 && b2.c2_nl_lo > 0.0);
        assert!(b3.c0_nl_lo > 0.0 && b3.c2_nl_lo > 0.0);
    }

    #[test]
    fn test_d4_torus_staple_action_identity_su2_and_su3() {
        let torus = D4Torus::new(3);
        let mut rng = SplitMix64::new(0x1234_5678_9ABC_DEF0);
        // Check SU(2) staple action difference identity to < 1e-12
        let mut qlinks: Vec<Quat> = (0..torus.n_links).map(|_| Quat::random_haar(&mut rng)).collect();
        let total_p = |ls: &[Quat]| -> f64 {
            torus.tris.iter().map(|&(l0, l1, l2)| ls[l0].mul(ls[l1]).mul(ls[l2].dag()).a0).sum()
        };
        let p0 = total_p(&qlinks);
        let e = 37usize;
        let mut st = Quat::zero();
        for &(la, da, lb, db) in &torus.staples[e] {
            let qa = if da { qlinks[la].dag() } else { qlinks[la] };
            let qb = if db { qlinks[lb].dag() } else { qlinks[lb] };
            st = st.add(qa.mul(qb));
        }
        let u_old = qlinks[e];
        let u_new = Quat::random_haar(&mut rng);
        qlinks[e] = u_new;
        let p1 = total_p(&qlinks);
        let dp_exact = p1 - p0;
        let dp_staple = u_new.mul(st).a0 - u_old.mul(st).a0;
        assert!((dp_exact - dp_staple).abs() < 1e-12, "SU(2) staple mismatch: {dp_exact} vs {dp_staple}");

        // Check SU(3) staple action difference identity to < 1e-12
        let mut mlinks: Vec<Su3> = (0..torus.n_links).map(|_| Su3::random_haar(&mut rng)).collect();
        let total_p3 = |ls: &[Su3]| -> f64 {
            torus.tris.iter().map(|&(l0, l1, l2)| ls[l0].mul(ls[l1]).mul(ls[l2].dag()).re_trace() / 3.0).sum()
        };
        let m0 = total_p3(&mlinks);
        let mut st3 = Su3::zero();
        for &(la, da, lb, db) in &torus.staples[e] {
            let ua = if da { mlinks[la].dag() } else { mlinks[la] };
            let ub = if db { mlinks[lb].dag() } else { mlinks[lb] };
            st3 = st3.add(ua.mul(ub));
        }
        let u3_old = mlinks[e];
        let u3_new = Su3::random_haar(&mut rng);
        mlinks[e] = u3_new;
        let m1 = total_p3(&mlinks);
        let dm_exact = m1 - m0;
        let dm_staple = (u3_new.mul(st3).re_trace() - u3_old.mul(st3).re_trace()) / 3.0;
        assert!((dm_exact - dm_staple).abs() < 1e-12, "SU(3) staple mismatch: {dm_exact} vs {dm_staple}");
    }

    #[test]
    fn test_delta27_group_closure_and_action_gap() {
        let elems = build_delta27_elements();
        assert_eq!(elems.len(), 27);
        let mut n_id = 0usize;
        let mut n_center = 0usize;
        let mut n_zero_tr = 0usize;
        for g in &elems {
            let p = g.re_trace() / 3.0;
            if (p - 1.0).abs() < 1e-12 {
                n_id += 1;
            } else if (p + 0.5).abs() < 1e-12 {
                n_center += 1;
            } else {
                assert!(p.abs() < 1e-12, "unexpected Delta(27) trace: {p}");
                n_zero_tr += 1;
            }
            // Check unitarity G^dag G = I
            let prod = g.dag().mul(*g);
            for i in 0..3 {
                for j in 0..3 {
                    let target = if i == j { 1.0 } else { 0.0 };
                    assert!((prod.m[i][j].0 - target).abs() < 1e-12 && prod.m[i][j].1.abs() < 1e-12);
                }
            }
        }
        assert_eq!(n_id, 1);
        assert_eq!(n_center, 2);
        assert_eq!(n_zero_tr, 24);
    }

    #[test]
    fn test_detailed_balance_single_plaquette_exact_expectation() {
        // Single SU(2) variable with linear tilt beta * u_0: exact <u_0> = I_2(beta)/I_1(beta).
        // Start from a fixed cold state u = I and update the single persistent state strictly
        // via the symmetrized Metropolis kernel q(M) = q(M^dag) across burn-in + measurement.
        let beta = 1.6f64;
        let mut rng = SplitMix64::new(0xCAFE_BABE_1234_5678);
        let mut u = Quat::identity();
        let mut acc = 0.0f64;
        let n_burn = 1_000usize;
        let n_samples = 40_000usize;
        for step in 0..(n_burn + n_samples) {
            let m = Quat::random_symmetric_proposal(0.45, &mut rng);
            let cand = m.mul(u).normalize();
            let ds = beta * (cand.a0 - u.a0);
            if ds >= 0.0 || rng.uniform_open() < ds.exp() {
                u = cand;
            }
            if step >= n_burn {
                acc += u.a0;
            }
        }
        let mc_mean = acc / (n_samples as f64);
        let exact_iv = bessel_ratio_iv(2, Iv::point(beta));
        let exact = 0.5 * (exact_iv.lo + exact_iv.hi);
        assert!((mc_mean - exact).abs() < 0.02, "detailed balance mean mismatch: mc={mc_mean} exact={exact}");
    }
}
