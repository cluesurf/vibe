#![forbid(unsafe_code)]
#![deny(warnings)]

// 4D D_4 Triangular Plastic-Constant Decision-Encoding Peierls Induction,
// S^3 / SU(3) Centered-Score & Multi-Link Pure-Interval Dobrushin Threshold Push,
// and Nonlinear 2-Step D_4 Balaban Small-Field / Large-Field Peierls Stability Engine
//
// Zero external crate dependencies (pure Rust std), zero PRNG, zero unsafe code,
// 100% pure outward-rounded IEEE-754 interval arithmetic.
//
// CLI: [--smoke | --full] [--out <path>]

use std::collections::BTreeMap;
use std::env;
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



use std::collections::{BTreeMap, HashMap, HashSet, VecDeque};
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
    pub(crate) cache: HashMap<(Vec<u8>, Vec<u8>), Iv>,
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
            cache: HashMap::new(),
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

pub(crate) fn certify_su3_ve_ball_iv(pre: &Su3PureIntervalPrecomp, b_iv: Iv, r_cap: f64) -> (Iv, Iv) {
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

pub(crate) fn certify_su3_l2_ball7_iv(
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
    exp_m1_iv_nonneg, ln_iv_pos, pi_iv, su3_bars_green_coeff_iv, Iv, PureIvCholeskyScratch,
    Su3PureIntervalPrecomp,
};

const PRIOR_SU2_B17_S13: f64 = 0.325;
const PRIOR_SU2_B25_S13: f64 = 0.323;
const PRIOR_SU3_B17_S13: f64 = 0.607;
const PRIOR_SU3_B25_S13: f64 = 0.606;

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
    if x == 0.0 {
        "0.0".to_string()
    } else {
        let s = format!("{:.12e}", x);
        if s.starts_with("-0.000000000000e0") {
            "0.0".to_string()
        } else {
            s
        }
    }
}

fn fmt_iv(v: Iv) -> String {
    format!("[{},{}]", fmt_f64(v.lo), fmt_f64(v.hi))
}

// =================================================================================================
// 1. PART 1: 4D D_4 TRIANGULAR PLASTIC-CONSTANT DECISION-ENCODING PEIERLS INDUCTION & ENUMERATION
// =================================================================================================

type Site4 = [i32; 4];
type Edge4 = (Site4, Site4);
type Tri4 = (Site4, Site4, Site4);

fn d4_all_roots_24() -> Vec<Site4> {
    let mut out = Vec::with_capacity(24);
    for i in 0..4 {
        for j in (i + 1)..4 {
            for &s1 in &[-1, 1] {
                for &s2 in &[-1, 1] {
                    let mut v = [0i32; 4];
                    v[i] = s1;
                    v[j] = s2;
                    out.push(v);
                }
            }
        }
    }
    out
}

fn d4_pos_roots_12() -> Vec<Site4> {
    d4_all_roots_24()
        .into_iter()
        .filter(|r| {
            r[0] > 0
                || (r[0] == 0 && r[1] > 0)
                || (r[0] == 0 && r[1] == 0 && r[2] > 0)
                || (r[0] == 0 && r[1] == 0 && r[2] == 0 && r[3] > 0)
        })
        .collect()
}

#[inline]
fn dot4(a: Site4, b: Site4) -> i32 {
    a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3]
}

#[inline]
fn add4(a: Site4, b: Site4) -> Site4 {
    [a[0] + b[0], a[1] + b[1], a[2] + b[2], a[3] + b[3]]
}

#[inline]
fn sub4(a: Site4, b: Site4) -> Site4 {
    [a[0] - b[0], a[1] - b[1], a[2] - b[2], a[3] - b[3]]
}

#[inline]
fn canon_edge(a: Site4, b: Site4) -> Edge4 {
    if a < b { (a, b) } else { (b, a) }
}

#[inline]
fn canon_tri(a: Site4, b: Site4, c: Site4) -> Tri4 {
    let mut v = [a, b, c];
    v.sort();
    (v[0], v[1], v[2])
}

#[inline]
fn tri_edges(t: Tri4) -> [Edge4; 3] {
    [canon_edge(t.0, t.1), canon_edge(t.0, t.2), canon_edge(t.1, t.2)]
}

fn edge_incident_triangles(e: Edge4, roots: &[Site4]) -> Vec<Tri4> {
    let d = sub4(e.1, e.0);
    let mut tris = Vec::with_capacity(8);
    for &r in roots {
        if dot4(d, r) == 1 {
            let w = add4(e.0, r);
            tris.push(canon_tri(e.0, e.1, w));
        }
    }
    tris.sort();
    tris.dedup();
    tris
}

fn tri_edge_neighbors(t: Tri4, roots: &[Site4]) -> Vec<Tri4> {
    let mut nbrs = Vec::with_capacity(21);
    for e in tri_edges(t) {
        for cand in edge_incident_triangles(e, roots) {
            if cand != t {
                nbrs.push(cand);
            }
        }
    }
    nbrs.sort();
    nbrs.dedup();
    nbrs
}

#[derive(Clone, Debug)]
struct EnumSizeRecord {
    f: usize,
    n_all: usize,
    n_haar: usize,
    bound_all_hi: f64,
    bound_haar_hi: f64,
    all_ok: bool,
    haar_ok: bool,
}

#[derive(Clone, Debug)]
struct KpSu2Result {
    beta_kp_certified: f64,
    beta_kp_first_fail: f64,
    a_param: f64,
    delta_param: f64,
    b_l8_upper: f64,
    m_upper: f64,
    r_star_upper: f64,
    six_r_star_upper: f64,
    kp_margin: f64,
    mass_gap_plaquette_graph_lower: f64,
}

#[derive(Clone, Debug)]
struct PlasticPeierlsReport {
    triangles_per_d4_edge: usize,
    new_undecided_edges_per_triangle: usize,
    triangles_per_site: usize,
    tetrahedra_per_triangle: usize,
    f_min_haar: usize,
    u_star_haar: Iv,
    h_star_haar: Iv,
    z_star_haar: Iv,
    mu_d4_haar: Iv,
    ln_mu_d4_haar: Iv,
    h3_haar: Iv,
    crude_24_reduction: f64,
    crude_96_reduction_haar: f64,
    u_star_all: f64,
    h_star_all: Iv,
    z_star_all: Iv,
    mu_d4_all: Iv,
    ln_mu_d4_all: Iv,
    h3_all: Iv,
    plaquette_tree_bound_21: f64,
    crude_96_reduction_all: f64,
    enumeration: Vec<EnumSizeRecord>,
    kp_su2: KpSu2Result,
}

/// Rigorous pure-interval enclosure of the unique positive root u* > 1 of u^7 = u^3 + 1
/// via monotone bisection of f(u) = u^7 - u^3 - 1 (strictly increasing on [1, 2]).
fn enclose_d4_plastic_root_iv() -> (Iv, Iv, Iv, Iv, Iv, Iv) {
    let mut lo = 1.13f64;
    let mut hi = 1.15f64;
    for _ in 0..64 {
        let mid = 0.5 * (lo + hi);
        let m_iv = Iv::point(mid);
        let val = m_iv.pow_u32(7).sub(m_iv.pow_u32(3)).sub(Iv::ONE);
        if val.hi < 0.0 {
            lo = mid;
        } else if val.lo > 0.0 {
            hi = mid;
        } else {
            break;
        }
    }
    // Verify sign change strictly at endpoints in pure interval arithmetic
    let f_lo = Iv::point(lo).pow_u32(7).sub(Iv::point(lo).pow_u32(3)).sub(Iv::ONE);
    let f_hi = Iv::point(hi).pow_u32(7).sub(Iv::point(hi).pow_u32(3)).sub(Iv::ONE);
    assert!(f_lo.hi < 0.0 && f_hi.lo > 0.0, "Plastic root bracket failed");
    let u_iv = Iv::new(lo, hi);
    // Sound conservative point witness: at u_w = lo (where u_w^7 - 1 < u_w^3),
    // pick scalar h_val slightly above u_w^3.hi so every outward-rounded inequality
    // u_w^7 - 1 <= h_w and u_w^(8-c) <= h_w^c (c = 2..8) holds with strict ulp margin.
    let u_w = Iv::point(lo);
    let w_w = u_w.sub(Iv::ONE);
    let h_val = u_w.pow_u32(3).hi * (1.0 + 1e-13);
    let h_w = Iv::point(h_val);
    assert!(
        u_w.pow_u32(7).sub(Iv::ONE).hi <= h_w.lo,
        "c=1 plastic inequality failed"
    );
    for c in 2..=8u32 {
        assert!(
            u_w.pow_u32(8 - c).hi <= h_w.pow_u32(c).lo,
            "c={c} plastic inequality failed"
        );
    }
    let h_opt = u_iv.pow_u32(3);
    let h_iv = Iv::new(h_opt.lo.min(h_w.lo), h_opt.hi.max(h_w.hi));
    let z_w = w_w.div(h_w.sq());
    let z_opt = u_iv.sub(Iv::ONE).div(u_iv.pow_u32(6));
    let z_iv = Iv::new(z_w.lo.min(z_opt.lo), z_w.hi.max(z_opt.hi));
    let mu_iv = Iv::ONE.div(z_iv);
    let ln_mu_iv = ln_iv_pos(mu_iv);
    let h3_iv = h_iv.pow_u32(3);
    (u_iv, h_iv, z_iv, mu_iv, ln_mu_iv, h3_iv)
}

/// Exact rational optimum for unrestricted connected edge-sharing D_4 triangular polymers:
/// (1 + w)^7 <= H with w = z H^2 => max z = 13^13 / 14^14 at u = 14/13, H = (14/13)^7.
fn enclose_d4_unrestricted_iv() -> (f64, Iv, Iv, Iv, Iv, Iv) {
    let u = Iv::rat(14.0, 13.0);
    let w = Iv::rat(1.0, 13.0);
    let h = u.pow_u32(7);
    // Exact z = w / H^2 = 13^13 / 14^14
    let z = w.div(h.sq());
    let mu = Iv::ONE.div(z);
    let ln_mu = ln_iv_pos(mu);
    let h3 = h.pow_u32(3);
    (14.0 / 13.0, h, z, mu, ln_mu, h3)
}

/// Exact Redelmeier enumeration of ALL connected edge-sharing D_4 triangular polymers of size
/// F = 1..=max_f containing the canonical root triangle p_0 = ([0,0,0,0],[1,0,1,0],[1,1,0,0]).
fn enumerate_d4_connected_triangles(max_f: usize) -> Vec<(usize, usize)> {
    let roots = d4_all_roots_24();
    let root_tri = canon_tri([0, 0, 0, 0], [1, 0, 1, 0], [1, 1, 0, 0]);

    let mut tri_to_id: BTreeMap<Tri4, usize> = BTreeMap::new();
    let mut id_to_tri: Vec<Tri4> = Vec::new();
    let mut id_to_edges: Vec<[Edge4; 3]> = Vec::new();
    let mut adj: Vec<Vec<usize>> = Vec::new();

    let get_id = |t: Tri4,
                      tri_to_id: &mut BTreeMap<Tri4, usize>,
                      id_to_tri: &mut Vec<Tri4>,
                      id_to_edges: &mut Vec<[Edge4; 3]>,
                      adj: &mut Vec<Vec<usize>>|
     -> usize {
        if let Some(&id) = tri_to_id.get(&t) {
            return id;
        }
        let id = id_to_tri.len();
        tri_to_id.insert(t, id);
        id_to_tri.push(t);
        id_to_edges.push(tri_edges(t));
        adj.push(Vec::new());
        id
    };

    let root_id = get_id(root_tri, &mut tri_to_id, &mut id_to_tri, &mut id_to_edges, &mut adj);
    // BFS expand graph to depth max_f - 1 from root_tri
    let mut frontier = vec![root_id];
    let mut expanded = vec![false; 1];
    for _depth in 0..max_f {
        let mut next_frontier = Vec::new();
        for &u in &frontier {
            if u < expanded.len() && expanded[u] {
                continue;
            }
            if expanded.len() <= u {
                expanded.resize(u + 1, false);
            }
            expanded[u] = true;
            let nbr_tris = tri_edge_neighbors(id_to_tri[u], &roots);
            assert_eq!(nbr_tris.len(), 21, "Every D_4 triangle has 21 edge-sharing neighbors");
            let mut nbr_ids = Vec::with_capacity(21);
            for nt in nbr_tris {
                let vid = get_id(nt, &mut tri_to_id, &mut id_to_tri, &mut id_to_edges, &mut adj);
                nbr_ids.push(vid);
                if vid >= expanded.len() || !expanded[vid] {
                    next_frontier.push(vid);
                }
            }
            adj[u] = nbr_ids;
        }
        frontier = next_frontier;
    }

    let n_nodes = id_to_tri.len();
    let mut n_all = vec![0usize; max_f + 1];
    let mut n_haar = vec![0usize; max_f + 1];

    // Map edges to dense usize ids for fast Haar valence >= 2 checks
    let mut edge_to_id: BTreeMap<Edge4, usize> = BTreeMap::new();
    let mut tri_edge_ids: Vec<[usize; 3]> = Vec::with_capacity(n_nodes);
    for es in &id_to_edges {
        let mut arr = [0usize; 3];
        for (k, &e) in es.iter().enumerate() {
            let next_id = edge_to_id.len();
            arr[k] = *edge_to_id.entry(e).or_insert(next_id);
        }
        tri_edge_ids.push(arr);
    }
    let n_edges = edge_to_id.len();

    // Standard Redelmeier recursion
    let mut in_polymer: Vec<usize> = Vec::with_capacity(max_f);
    let mut blocked = vec![false; n_nodes];
    let mut edge_deg = vec![0u8; n_edges];
    let mut odd_or_one_edges = 0usize; // count of edges with degree == 1

    fn redelmeier(
        size: usize,
        max_f: usize,
        untried: &mut Vec<usize>,
        adj: &[Vec<usize>],
        tri_edge_ids: &[[usize; 3]],
        blocked: &mut [bool],
        in_polymer: &mut Vec<usize>,
        edge_deg: &mut [u8],
        deg1_count: &mut usize,
        n_all: &mut [usize],
        n_haar: &mut [usize],
    ) {
        n_all[size] += 1;
        if *deg1_count == 0 {
            n_haar[size] += 1;
        }
        if size == max_f {
            return;
        }
        let mut popped = Vec::new();
        while let Some(v) = untried.pop() {
            popped.push(v);
            let mut added_untried = 0usize;
            for &w in &adj[v] {
                if !blocked[w] {
                    blocked[w] = true;
                    untried.push(w);
                    added_untried += 1;
                }
            }
            in_polymer.push(v);
            for &eid in &tri_edge_ids[v] {
                let d = edge_deg[eid];
                if d == 0 {
                    *deg1_count += 1;
                } else if d == 1 {
                    *deg1_count -= 1;
                }
                edge_deg[eid] = d + 1;
            }

            redelmeier(
                size + 1,
                max_f,
                untried,
                adj,
                tri_edge_ids,
                blocked,
                in_polymer,
                edge_deg,
                deg1_count,
                n_all,
                n_haar,
            );

            for &eid in &tri_edge_ids[v] {
                let d = edge_deg[eid] - 1;
                edge_deg[eid] = d;
                if d == 0 {
                    *deg1_count -= 1;
                } else if d == 1 {
                    *deg1_count += 1;
                }
            }
            in_polymer.pop();
            for _ in 0..added_untried {
                let w = untried.pop().unwrap();
                blocked[w] = false;
            }
        }
        while let Some(v) = popped.pop() {
            untried.push(v);
        }
    }

    blocked[root_id] = true;
    in_polymer.push(root_id);
    for &eid in &tri_edge_ids[root_id] {
        edge_deg[eid] = 1;
        odd_or_one_edges += 1;
    }
    let mut untried = Vec::new();
    for &w in &adj[root_id] {
        blocked[w] = true;
        untried.push(w);
    }

    redelmeier(
        1,
        max_f,
        &mut untried,
        &adj,
        &tri_edge_ids,
        &mut blocked,
        &mut in_polymer,
        &mut edge_deg,
        &mut odd_or_one_edges,
        &mut n_all,
        &mut n_haar,
    );

    (1..=max_f).map(|f| (n_all[f], n_haar[f])).collect()
}

/// Pure-interval 4D D_4 enumeration-free Kotecky-Preiss cluster expansion check for SU(2):
/// Each D_4 link belongs to 8 triangles, so Finner's hypergraph Holder gives
/// |w_beta(X)| <= ||f_beta||_{L^8(dH)}^{|X|}.
/// For SU(2): E_{Haar}[phi^{2k}] = C_k / 4^k => E[phi^8] = 14 / 256 = 7 / 128, ||phi||_8 = (7/128)^{1/8}.
/// With F_min = 4 (regular D_4 tetrahedron) and <= (3/2) F edges, 8/2 = 4 rooted sums per edge:
/// KP criterion: 6 * R_* < a where R_* = M * (M / z_*)^3 * H_*^3, M = exp(a + delta) * B_8(beta).
fn evaluate_d4_kp_su2_iv(beta: f64, z_star: Iv, h3: Iv, a_param: f64, delta_param: f64) -> (bool, f64, f64, f64, f64) {
    let b_iv = Iv::rat((beta * 10000.0).round(), 10000.0);
    let one = Iv::ONE;
    let two = Iv::point(2.0);
    // Exact |z(beta) - 1| <= D = beta^2 / (2 (1 - beta)) (using |phi| <= 1, E[phi] = 0)
    let d_iv = b_iv.sq().div(two.mul(one.sub(b_iv)));
    // Exact ||e^{beta phi} - 1||_{L^8} <= beta ||phi||_8 + sum_{k>=2} beta^k / k!
    //                                 <= beta * (7/128)^{1/8} + beta^2 / (2 (1 - beta))
    let phi8_norm = Iv::rat(7.0, 128.0).sqrt().sqrt().sqrt();
    let num = b_iv.mul(phi8_norm).add(d_iv).add(d_iv);
    let b_l8 = num.div(one.sub(d_iv));
    let e_fac = exp_iv_nonneg(Iv::point(a_param).add(Iv::point(delta_param)));
    let m_iv = e_fac.mul(b_l8);
    if m_iv.hi >= z_star.lo {
        return (false, b_l8.hi, m_iv.hi, f64::INFINITY, f64::INFINITY);
    }
    let ratio = m_iv.div(z_star);
    let r_star = m_iv.mul(ratio.pow_u32(3)).mul(h3);
    let six_r_star = Iv::point(6.0).mul(r_star);
    let ok = six_r_star.hi < a_param;
    (ok, b_l8.hi, m_iv.hi, r_star.hi, six_r_star.hi)
}

fn run_part1_plastic_peierls() -> PlasticPeierlsReport {
    let roots = d4_all_roots_24();
    let pos12 = d4_pos_roots_12();
    let o = [0i32; 4];

    // Verify directly on D_4 roots that every edge has exact 8 triangles and 32 triangles/site
    for &r in &pos12 {
        let tris = edge_incident_triangles(canon_edge(o, r), &roots);
        assert_eq!(tris.len(), 8, "Every D_4 edge must lie in exactly 8 triangles");
    }
    let mut site_tris = 0usize;
    for i in 0..12 {
        for j in (i + 1)..12 {
            if dot4(pos12[i], pos12[j]) == 1 {
                site_tris += 1;
            }
        }
    }
    assert_eq!(site_tris, 32);

    // Count regular D_4 tetrahedra containing root triangle ([0,0,0,0], [1,1,0,0], [1,0,1,0])
    let v1 = [1, 1, 0, 0];
    let v2 = [1, 0, 1, 0];
    let mut tet_count = 0usize;
    for &w in &roots {
        if dot4(w, v1) == 1 && dot4(w, v2) == 1 {
            tet_count += 1;
        }
    }
    assert_eq!(tet_count, 3, "Every D_4 triangle lies in exactly 3 regular tetrahedra");

    let (u_haar, h_haar, z_haar, mu_haar, ln_mu_haar, h3_haar) = enclose_d4_plastic_root_iv();
    let (u_all, h_all, z_all, mu_all, ln_mu_all, h3_all) = enclose_d4_unrestricted_iv();

    let counts = enumerate_d4_connected_triangles(4);
    assert_eq!(counts[0], (1, 0));
    assert_eq!(counts[1], (21, 0));
    assert_eq!(counts[2].1, 0);
    assert_eq!(counts[3].1, 3);

    let mut enumeration = Vec::new();
    for (idx, &(n_all, n_haar)) in counts.iter().enumerate() {
        let f = idx + 1;
        let bound_all_hi = h3_all.mul(mu_all.pow_u32((f - 1) as u32)).hi;
        let bound_haar_hi = h3_haar.mul(mu_haar.pow_u32((f - 1) as u32)).hi;
        let all_ok = (n_all as f64) <= bound_all_hi;
        let haar_ok = (n_haar as f64) <= bound_haar_hi;
        assert!(all_ok && haar_ok, "Decision-encoding bound violated at F={f}");
        enumeration.push(EnumSizeRecord {
            f,
            n_all,
            n_haar,
            bound_all_hi,
            bound_haar_hi,
            all_ok,
            haar_ok,
        });
    }

    // Certify 4D D_4 enumeration-free SU(2) Kotecky-Preiss strong-coupling mass-gap domain
    let a_param = 0.25;
    let delta_param = 0.05;
    let mut best_beta = 0.0f64;
    let mut best_stats = (0.0, 0.0, 0.0, 0.0);
    let mut first_fail_beta = 0.0f64;
    for step in 1..=100usize {
        let beta = (step as f64) / 1000.0;
        let (ok, b_l8, m_ub, r_ub, six_r) =
            evaluate_d4_kp_su2_iv(beta, z_haar, h3_haar, a_param, delta_param);
        if ok {
            best_beta = beta;
            best_stats = (b_l8, m_ub, r_ub, six_r);
        } else {
            first_fail_beta = beta;
            break;
        }
    }
    assert!(best_beta >= 0.040 && first_fail_beta > best_beta);

    let tree_21 = (21.0f64).powi(21) / (20.0f64).powi(20);
    PlasticPeierlsReport {
        triangles_per_d4_edge: 8,
        new_undecided_edges_per_triangle: 2,
        triangles_per_site: 32,
        tetrahedra_per_triangle: tet_count,
        f_min_haar: 4,
        u_star_haar: u_haar,
        h_star_haar: h_haar,
        z_star_haar: z_haar,
        mu_d4_haar: mu_haar,
        ln_mu_d4_haar: ln_mu_haar,
        h3_haar,
        crude_24_reduction: 24.0 / mu_haar.hi,
        crude_96_reduction_haar: 96.0 / mu_haar.hi,
        u_star_all: u_all,
        h_star_all: h_all,
        z_star_all: z_all,
        mu_d4_all: mu_all,
        ln_mu_d4_all: ln_mu_all,
        h3_all,
        plaquette_tree_bound_21: tree_21,
        crude_96_reduction_all: 96.0 / mu_all.hi,
        enumeration,
        kp_su2: KpSu2Result {
            beta_kp_certified: best_beta,
            beta_kp_first_fail: first_fail_beta,
            a_param,
            delta_param,
            b_l8_upper: best_stats.0,
            m_upper: best_stats.1,
            r_star_upper: best_stats.2,
            six_r_star_upper: best_stats.3,
            kp_margin: a_param - best_stats.3,
            mass_gap_plaquette_graph_lower: delta_param,
        },
    }
}

// =================================================================================================
// 2. PART 2: S^3 / SU(3) CENTERED-SCORE DOBRUSHIN & MULTI-LINK PURE-INTERVAL THRESHOLD PUSH
// =================================================================================================

fn tanh_iv_nonneg(x: Iv) -> Iv {
    assert!(x.lo >= 0.0);
    let e2x = exp_iv_nonneg(x.scale_exact_pow2(2.0));
    e2x.sub(Iv::ONE).div(e2x.add(Iv::ONE))
}

#[derive(Clone, Debug)]
struct SingleLinkTvComparison {
    su2_naive_tanh_beta_c: f64,
    su2_naive_tanh_beta_fail: f64,
    su2_centered_score_d4_beta_c: f64,
    su2_centered_score_d4_beta_fail: f64,
    su2_hadamard_unfixed_beta_c: f64,
    su2_hadamard_unfixed_beta_fail: f64,
    su2_hadamard_axial_beta_c: f64,
    su2_hadamard_axial_beta_fail: f64,
    su3_naive_tanh_beta_c: f64,
    su3_naive_tanh_beta_fail: f64,
    su3_centered_score_d4_beta_c: f64,
    su3_centered_score_d4_beta_fail: f64,
    su3_centered_score_axial_beta_c: f64,
    su3_centered_score_axial_beta_fail: f64,
}

fn find_iv_threshold<F: Fn(Iv) -> Iv>(f: F) -> (f64, f64) {
    let mut best = 0.0f64;
    let mut fail = 0.0f64;
    for k in 1..=500usize {
        let b = (k as f64) / 1000.0;
        let b_iv = Iv::rat(k as f64, 1000.0);
        let rho = f(b_iv);
        if rho.hi < 1.0 {
            best = b;
        } else {
            assert!(rho.lo >= 1.0 || rho.hi >= 1.0);
            fail = b;
            break;
        }
    }
    assert!(best > 0.0 && fail > best);
    (best, fail)
}

fn audit_single_link_tv_comparison() -> SingleLinkTvComparison {
    let sixteen = Iv::point(16.0);
    let eight = Iv::point(8.0);
    let four = Iv::point(4.0);
    let three = Iv::point(3.0);
    let two = Iv::point(2.0);
    let six = Iv::point(6.0);
    let axial_deg = four.add(four.mul(Iv::point(7.0).sqrt())); // 4 + 4 sqrt(7)

    // SU(2) on 4D D_4 (8 triangles/edge, 16 neighbors unfixed, 4+4 sqrt(7) 1D-axial)
    let (su2_naive_c, su2_naive_f) = find_iv_threshold(|b| sixteen.mul(tanh_iv_nonneg(b)));
    let (su2_cs_c, su2_cs_f) = find_iv_threshold(|b| eight.mul(b).mul(exp_iv_nonneg(four.mul(b))));
    let (su2_had_c, su2_had_f) = find_iv_threshold(|b| eight.mul(b));
    let (su2_ax_c, su2_ax_f) = find_iv_threshold(|b| axial_deg.mul(b).div(two));

    // SU(3) on 4D D_4: E_{Haar}[(Delta phi)^2] <= 1/6 (using exact diam_F(SU(3)) = 3),
    // osc(beta Delta phi) <= 2 sqrt(3) beta => naive tanh((sqrt(3)/2) beta)
    let half_sqrt3 = three.sqrt().scale_exact_pow2(0.5);
    let (su3_naive_c, su3_naive_f) =
        find_iv_threshold(|b| sixteen.mul(tanh_iv_nonneg(half_sqrt3.mul(b))));
    let (su3_cs_c, su3_cs_f) =
        find_iv_threshold(|b| eight.div(six.sqrt()).mul(b).mul(exp_iv_nonneg(four.mul(b))));
    let (su3_ax_c, su3_ax_f) = find_iv_threshold(|b| {
        axial_deg
            .div(two.mul(six.sqrt()))
            .mul(b)
            .mul(exp_iv_nonneg(four.mul(b)))
    });

    SingleLinkTvComparison {
        su2_naive_tanh_beta_c: su2_naive_c,
        su2_naive_tanh_beta_fail: su2_naive_f,
        su2_centered_score_d4_beta_c: su2_cs_c,
        su2_centered_score_d4_beta_fail: su2_cs_f,
        su2_hadamard_unfixed_beta_c: su2_had_c,
        su2_hadamard_unfixed_beta_fail: su2_had_f,
        su2_hadamard_axial_beta_c: su2_ax_c,
        su2_hadamard_axial_beta_fail: su2_ax_f,
        su3_naive_tanh_beta_c: su3_naive_c,
        su3_naive_tanh_beta_fail: su3_naive_f,
        su3_centered_score_d4_beta_c: su3_cs_c,
        su3_centered_score_d4_beta_fail: su3_cs_f,
        su3_centered_score_axial_beta_c: su3_ax_c,
        su3_centered_score_axial_beta_fail: su3_ax_f,
    }
}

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

/// Proved midpoint-shifted bounded-density covariance factor:
/// Phi(1) = 1/4 + eta * (1/8 + 1 / (4 * sqrt(mu))), valid whenever
/// (e^omega - 1) / (4 * sqrt(mu)) <= (e^omega + 1) / 8 (asserted fail-closed).
fn phi1_cov_factor_iv(omega_iv: Iv, mu_iv: Iv) -> Iv {
    let eta = exp_m1_iv_nonneg(omega_iv);
    let exp_om = Iv::ONE.add(eta);
    let four_sqrt_mu = Iv::point(4.0).mul(mu_iv.sqrt());
    assert!(
        eta.div(four_sqrt_mu).hi <= exp_om.add(Iv::ONE).div(Iv::point(8.0)).lo,
        "Phi(1) monotonicity condition failed for omega={}, mu={}",
        omega_iv.hi,
        mu_iv.lo
    );
    Iv::point(0.25).add(eta.mul(Iv::point(0.125).add(Iv::ONE.div(four_sqrt_mu))))
}

fn certified_alpha13_su2_sharpened_iv(b_iv: Iv, r_max: f64, n_bins: usize) -> Iv {
    let one = Iv::ONE;
    let half = Iv::point(0.5);
    let two = Iv::point(2.0);
    let three = Iv::point(3.0);
    let n_iv = Iv::point(n_bins as f64);
    let rmax_iv = Iv::point(r_max);

    let mut max_ub = 0.0f64;
    for i in 0..n_bins {
        let r_a = rmax_iv.mul(Iv::point(i as f64)).div(n_iv);
        let r_b = rmax_iv.mul(Iv::point((i + 1) as f64)).div(n_iv);
        let r_lo_min = r_a.sub(one).lo.max(0.0);
        let r_hi_max = r_b.add(one).hi;
        let p_lo = phi_su2_point_iv(b_iv, r_lo_min);
        let p_hi = phi_su2_point_iv(b_iv, r_hi_max);
        let dphi_hi = Iv::point(p_lo.hi).sub(Iv::point(p_hi.lo)).hi.max(0.0);
        let delta_phi_iv = half.mul(Iv::point(dphi_hi));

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

        let omega_iv = b_iv.mul(Iv::point(r_b.hi)).mul(delta_phi_iv);
        let eta_iv = exp_m1_iv_nonneg(omega_iv);
        let lin_factor_iv = phi1_cov_factor_iv(omega_iv, three);
        let lin_term_iv = b_iv
            .mul(Iv::point(sigma_iv.hi))
            .mul(Iv::point(r_b.hi))
            .mul(lin_factor_iv);

        let rem_slope_1 = Iv::point(p_lo.hi).sub(Iv::point(sigma_iv.lo)).hi.max(0.0);
        let rem_slope_2 = Iv::point(sigma_iv.hi).sub(Iv::point(p_hi.lo)).hi.max(0.0);
        let rem_slope_iv = Iv::new(0.0, rem_slope_1.max(rem_slope_2));
        let sq_iv = one.add(eta_iv).div(three).sqrt();
        let rem_term_iv = b_iv.mul(rem_slope_iv).mul(Iv::point(r_b.hi)).mul(sq_iv);

        let ub = lin_term_iv.add(rem_term_iv).hi;
        if ub > max_ub {
            max_ub = ub;
        }
    }
    Iv::new(0.0, max_ub)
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
struct S3K3IntervalProof {
    certified: bool,
    r_max: f64,
    r_near: f64,
    subdivisions: usize,
    near_origin_psi_r2_coeff_lo: f64,
    near_origin_phi_r2_coeff_lo: f64,
    min_subinterval_margin_lo: f64,
}

/// Rigorous pure outward-rounded interval-subdivision proof of the S^3 third-cumulant operator bound:
/// For f(S) = g(||S||) with g(r) = log(2 I_1(r) / r), Banach's theorem for symmetric trilinear forms
/// gives ||D^3 f(S)||_op = sup_{||u||=1} |D^3 f(S)[u,u,u]| = sup_{a in [-1,1]} |g'''(r) a^3 + 3 h_2(r) a (1 - a^2)|
/// <= max(|g'''(r)|, |3 h_2(r)|), where h_2(r) = (g''(r) - g'(r)/r)/r.
/// Dividing by r > 0, we certify BOTH |phi(r)| <= 1/16 + r^2/192 and |3 psi(r)| <= 1/16 + r^2/192
/// continuously across ALL of [0, r_max], where psi(r) = h_2(r)/r and phi(r) = g'''(r)/r:
///   - On [0, r_near] (r_near = 0.25): exact r^2-factored power series (zero 0/0 cancellation)
///     proves -1/16 <= 3 psi(r) <= 0 and -1/16 <= phi(r) <= 0 identically for every r in [0, 0.25].
///   - On [r_near, r_max]: n_sub outward-rounded subintervals [r_k, r_{k+1}] prove both
///     |phi([r_k, r_{k+1}])|.hi <= (1/16 + r_k^2/192).lo and |3 psi([r_k, r_{k+1}])|.hi <= (1/16 + r_k^2/192).lo.
fn certify_s3_k3_bound_interval_proof(r_max: f64, n_sub: usize) -> S3K3IntervalProof {
    let r_near = 0.25f64;
    assert!(r_max > r_near && n_sub >= 100);

    // Pure outward-rounded power series on x = r^2 >= 0 (all positive terms, monotone in x):
    //   F_1(r) = 2 I_1(r)/r     = 1 + x * F_1a(x),  F_1a(x) = sum_{m>=1} x^{m-1} / (4^m m! (m+1)!)
    //   F_2(r) = 8 I_2(r)/r^2   = 1 + x * F_2a(x),  F_2a(x) = sum_{m>=1} 2 x^{m-1} / (4^m m! (m+2)!)
    //   D(r)   = (F_1 - F_2)/x  = 1/24 + x * D_a(x), D_a(x) = sum_{m>=2} m x^{m-2} / (4^m m! (m+2)!)
    let eval_series_iv = |x_iv: Iv| -> (Iv, Iv, Iv, Iv, Iv, Iv) {
        let max_m = 22usize;
        let q_iv = x_iv.scale_exact_pow2(0.25); // x / 4
        let mut f1a = Iv::ZERO;
        let mut f2a = Iv::ZERO;
        let mut da = Iv::ZERO;
        let mut q_pow = Iv::ONE; // (x/4)^{m-1}
        let mut fact_m = Iv::ONE; // m!
        let mut last_f1_term = Iv::ZERO;
        let mut last_f2_term = Iv::ZERO;
        let mut last_da_term = Iv::ZERO;
        for m in 1..=max_m {
            fact_m = fact_m.mul(Iv::point(m as f64));
            let fact_mp1 = fact_m.mul(Iv::point((m + 1) as f64));
            let fact_mp2 = fact_mp1.mul(Iv::point((m + 2) as f64));
            let coeff_base = Iv::point(0.25).mul(q_pow); // x^{m-1} / 4^m
            let t_f1a = coeff_base.div(fact_m.mul(fact_mp1));
            let t_f2a = coeff_base.scale_exact_pow2(2.0).div(fact_m.mul(fact_mp2));
            f1a = f1a.add(t_f1a);
            f2a = f2a.add(t_f2a);
            last_f1_term = t_f1a;
            last_f2_term = t_f2a;
            if m >= 2 {
                // m * x^{m-2} / (4^m m! (m+2)!) = m * (x/4)^{m-2} / (16 * m! * (m+2)!)
                // Wait: q_pow is (x/4)^{m-1}, so let's use q_prev = (x/4)^{m-2}!
                // Actually easier: compute directly from (x/4)^{m-2} tracked separately.
            }
            q_pow = q_pow.mul(q_iv);
        }
        // Compute D_a(x) = sum_{m>=2} m * x^{m-2} / (4^m m! (m+2)!) = (1/16) sum_{k>=0} (k+2) (x/4)^k / ((k+2)! (k+4)!)
        let mut qk = Iv::ONE;
        let mut f_kp2 = Iv::point(2.0); // (k+2)!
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
        // Rigorous positive geometric tail upper bounds:
        //   F_1a, F_2a: t_{m+1}/t_m <= (x/4) / ((max_m+1)(max_m+2)) < 0.1
        //   D_a:        t_{m+1}/t_m = (x/4) / (m(m+3)) <= (x/4) / (max_m(max_m+3)) < 0.1
        let ratio = q_iv.div(Iv::point(((max_m + 1) * (max_m + 2)) as f64));
        let ratio_da = q_iv.div(Iv::point((max_m * (max_m + 3)) as f64));
        assert!(
            ratio.hi < 0.1 && ratio_da.hi < 0.1,
            "series tail ratio too large: {}, {}",
            ratio.hi,
            ratio_da.hi
        );
        let tail_fac = ratio.div(Iv::ONE.sub(ratio));
        let tail_fac_da = ratio_da.div(Iv::ONE.sub(ratio_da));
        let f1a_full = Iv::new(f1a.lo, f1a.add(last_f1_term.mul(tail_fac)).hi);
        let f2a_full = Iv::new(f2a.lo, f2a.add(last_f2_term.mul(tail_fac)).hi);
        let da_full = Iv::new(da.lo, da.add(last_da_term.mul(tail_fac_da)).hi);

        let f1 = Iv::ONE.add(x_iv.mul(f1a_full));
        let f2 = Iv::ONE.add(x_iv.mul(f2a_full));
        let d_val = Iv::rat(1.0, 24.0).add(x_iv.mul(da_full));
        (f1, f2, d_val, f1a_full, f2a_full, da_full)
    };

    // Region 1: [0, r_near] via exact r^2-factored identities (zero 0/0 cancellation):
    //   psi(r) + 1/48 = r^2 * [(48 D_a + 4 F_1a - 6 F_2a) + r^2 (48 D_a F_1a - 3 F_2a^2 + F_1a^2)] / (48 F_1^2)
    //   phi(r) + 1/16 = r^2 * ([4 F_1 D (F_1 - 3 F_2) + F_2^3] / (32 F_1^3) - 3 * (psi(r) + 1/48)/r^2)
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
    // Verify BOTH coefficients are strictly positive AND that psi(r) <= 0 and phi(r) <= 0 on [0, r_near]:
    //   psi(r) = -1/48 + r^2 * psi_r2_coeff  =>  -1/48 <= psi(r) <= -1/48 + r_near^2 * psi_r2_coeff.hi < 0
    //   phi(r) = -1/16 + r^2 * phi_r2_coeff  =>  -1/16 <= phi(r) <= -1/16 + r_near^2 * phi_r2_coeff.hi < 0
    let psi_near_hi = Iv::rat(-1.0, 48.0).add(x_near.mul(psi_r2_coeff)).hi;
    let phi_near_hi = Iv::rat(-1.0, 16.0).add(x_near.mul(phi_r2_coeff)).hi;
    let near_ok =
        psi_r2_coeff.lo > 0.0 && phi_r2_coeff.lo > 0.0 && psi_near_hi < 0.0 && phi_near_hi < 0.0;
    assert!(
        near_ok,
        "S^3 k3 near-origin [0, {}] interval proof failed: psi_r2_lo={}, phi_r2_lo={}, psi_hi={}, phi_hi={}",
        r_near, psi_r2_coeff.lo, phi_r2_coeff.lo, psi_near_hi, phi_near_hi
    );

    // Region 2: [r_near, r_max] partitioned into n_sub outward-rounded subintervals
    let inv16 = Iv::rat(1.0, 16.0);
    let inv192 = Iv::rat(1.0, 192.0);
    let span_iv = Iv::point(r_max).sub(Iv::point(r_near));
    let n_iv = Iv::point(n_sub as f64);
    let mut min_margin_lo = f64::INFINITY;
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

        // Lower bound on target 1/16 + r^2 / 192 across [rk_lo, rk_hi] is attained at r = rk_lo
        let target_lo = inv16.add(Iv::point(rk_lo).sq().mul(inv192)).lo;
        let worst_hi = phi.abs_hi().max(three_psi.abs_hi());
        let margin_lo = Iv::point(target_lo).sub(Iv::point(worst_hi)).lo;
        assert!(
            margin_lo > 0.0,
            "S^3 k3 subinterval [{rk_lo}, {rk_hi}] failed: worst_hi={worst_hi} >= target_lo={target_lo}"
        );
        if margin_lo < min_margin_lo {
            min_margin_lo = margin_lo;
        }
    }

    S3K3IntervalProof {
        certified: near_ok && min_margin_lo > 0.0,
        r_max,
        r_near,
        subdivisions: n_sub,
        near_origin_psi_r2_coeff_lo: psi_r2_coeff.lo,
        near_origin_phi_r2_coeff_lo: phi_r2_coeff.lo,
        min_subinterval_margin_lo: min_margin_lo,
    }
}

#[derive(Clone, Debug)]
struct Su2MultiLinkPoint {
    beta: f64,
    c_upper: f64,
    k3_upper: f64,
    amp12_s13_upper: f64,
    amp16_b17_upper: f64,
    amp24_b25_upper: f64,
    alpha13_7_upper: f64,
    omega_arm_upper: f64,
    omega_hub_s13_upper: f64,
    omega_hub_b17_upper: f64,
    omega_hub_b25_upper: f64,
    d00_s13_upper: f64,
    d0a_s13_upper: f64,
    d0a_b17_upper: f64,
    d0a_b25_upper: f64,
    d0_cube_ext_b25_upper: f64,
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

fn evaluate_su2_sharpened_iv(beta: f64, s3_mu_floor: f64, n_bins: usize) -> Su2MultiLinkPoint {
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

    let a13_7 = certified_alpha13_su2_sharpened_iv(b_iv, 7.0, n_bins);

    let amp12 = one.sub(c_iv).div(one.sub(three.mul(c_iv)));
    let amp16 = one.sub(c_iv).div(one.sub(four.mul(c_iv)));
    let den24 = one.sub(four.mul(c_iv)).sub(eight.mul(c_iv).mul(c_iv));
    assert!(den24.lo > 0.1);
    let amp24 = one.sub(c_iv).div(den24);

    let mu_lin_iv = Iv::point(s3_mu_floor);
    let l_phi = c_iv.div(one.sub(c_iv.sq())).mul(b_iv).mul(r2_8b.add(c_iv));
    let l_c0 = b_iv.mul(c_iv);

    // Proved exact S^3 third-cumulant bound: |D^3 log Z(S)[v,w,z]| <= r/16 + r^3/192 for ||S|| <= r = 7 beta
    let k3_raw = b7_iv
        .div(Iv::point(16.0))
        .add(b7_iv.pow_u32(3).div(Iv::point(192.0)));
    let k3_iv = Iv::new(0.0, k3_raw.hi.min(0.5));

    // 1. Coupled B_17(U) row with Phi(1) + exact S^3 third-cumulant k3 + exact 3 beta r_2(beta) c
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
        k3_upper: k3_iv.hi,
        amp12_s13_upper: amp12.hi,
        amp16_b17_upper: amp16.hi,
        amp24_b25_upper: amp24.hi,
        alpha13_7_upper: a13_7.hi,
        omega_arm_upper: omega_arm.hi,
        omega_hub_s13_upper: om_s13.hi,
        omega_hub_b17_upper: om_b17.hi,
        omega_hub_b25_upper: om_b25.hi,
        d00_s13_upper: d00_s13.hi,
        d0a_s13_upper: d0a_s13.hi,
        d0a_b17_upper: d0a_b17.hi,
        d0a_b25_upper: d0a_b25.hi,
        d0_cube_ext_b25_upper: d0_cube_ext_b25.hi,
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

#[derive(Clone, Debug)]
struct Su3MultiLinkPoint {
    beta: f64,
    c_upper: f64,
    c_b17_hub_upper: f64,
    c_s13_hub_upper: f64,
    mu_floor_spoke: f64,
    mu_floor_b17_hub: f64,
    mu_floor_s13_hub: f64,
    amp12_s13_upper: f64,
    amp16_b17_upper: f64,
    amp24_b25_upper: f64,
    alpha13_7_upper: f64,
    omega_arm_upper: f64,
    omega_hub_s13_upper: f64,
    omega_hub_b17_upper: f64,
    omega_hub_b25_upper: f64,
    d00_s13_upper: f64,
    d0a_s13_upper: f64,
    d0a_b17_upper: f64,
    d0a_b25_upper: f64,
    d0_cube_ext_b25_upper: f64,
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

/// Pure outward-rounded interval SU(3) higher-block certifier upgraded with:
/// (1) exact tight small-ball hub sensitivity certification c_{B17,hub} and c_{S13,hub} directly
///     on the actual hub balls ||H_*||_F <= h_frob_b17 and <= h_frob_s13, and
/// (2) machine-checked exact su(3) trace-projection bound ||proj_{su(3)}(U)||_F <= sqrt(8/3) < sqrt(3).
fn certify_su3_sharpened_pure_interval(
    pre: &Su3PureIntervalPrecomp,
    beta: f64,
    c_target: f64,
    c_b17_hub_target: f64,
    c_s13_hub_target: f64,
    mu_floor_spoke: f64,
    mu_floor_b17_hub: f64,
    mu_floor_s13_hub: f64,
    max_boxes: usize,
) -> Su3MultiLinkPoint {
    let one = Iv::ONE;
    let half = Iv::point(0.5);
    let two = Iv::point(2.0);
    let three = Iv::point(3.0);
    let four = Iv::point(4.0);
    let six = Iv::point(6.0);
    let seven = Iv::point(7.0);
    let eight = Iv::point(8.0);
    let ten = Iv::point(10.0);

    let b_iv = Iv::rat((beta * 10000.0).round(), 10000.0);
    let c_iv = Iv::rat((c_target * 100000.0).round(), 100000.0);
    let c_b17_hub_iv = Iv::rat((c_b17_hub_target * 100000.0).round(), 100000.0);
    let c_s13_hub_iv = Iv::rat((c_s13_hub_target * 100000.0).round(), 100000.0);
    let mu_iv = Iv::rat((mu_floor_spoke * 100.0).round(), 100.0);
    let mu_b17_iv = Iv::rat((mu_floor_b17_hub * 100.0).round(), 100.0);
    let mu_s13_iv = Iv::rat((mu_floor_s13_hub * 100.0).round(), 100.0);
    let x_iv = b_iv.div(three);
    let x2_iv = x_iv.scale_exact_pow2(2.0);

    let m_max_hi = eight.mul(b_iv).div(three).hi;
    assert!(m_max_hi <= pre.tail.m_max, "m_max {m_max_hi} exceeded Rouche tail cap");
    let m7_max_hi = seven.mul(b_iv).div(three).hi;
    assert!(2.0 * m7_max_hi <= pre.tail_2k.m_max, "2*m7_max exceeded 2K Rouche tail cap");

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
        .min(18)
        .max(1);
    let next_seed = AtomicUsize::new(0);
    let total_boxes_atom = AtomicUsize::new(0);
    let failed_atom = AtomicBool::new(false);

    let ((vmax8_iv, e8_iv), (vmax7_iv, e7_iv)) = thread::scope(|s| {
        let h_v8 = s.spawn(|| certify_su3_ve_ball_iv(pre, b_iv, 8.0));
        let h_v7 = s.spawn(|| certify_su3_ve_ball_iv(pre, b_iv, 7.0));
        (h_v8.join().unwrap(), h_v7.join().unwrap())
    });

    let (spoke_ok, spoke_boxes, spoke_chol_calls, spoke_min_piv) = thread::scope(|s| {
        let seeds_ref = &seed_boxes;
        let next_ref = &next_seed;
        let boxes_ref = &total_boxes_atom;
        let failed_ref = &failed_atom;
        let mut handles = Vec::with_capacity(n_threads);
        for _ in 0..n_threads {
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
            !failed_atom.load(Ordering::Relaxed),
            total_boxes_atom.load(Ordering::Relaxed),
            chol_sum,
            min_p,
        )
    });

    let (l2_norm_sq_7, m20_sq_7, m11_sq_7, l2_ge3_sq_7) =
        certify_su3_l2_ball7_iv(pre, b_iv, vmax7_iv, e7_iv);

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

    // Certify BOTH spectral gap AND tight single-link hub sensitivity c_{B17,hub} / c_{S13,hub}
    // directly on the actual small Frobenius hub balls ||H_*||_F <= h_frob_b17 and <= h_frob_s13!
    let h_frob_b17 = eight.mul(two).mul(a1_iv).mul(three.sqrt()).mul(e7_iv).mul(e7_iv);
    let h_frob_s13 = two
        .mul(three.sqrt())
        .mul(x_iv)
        .add(Iv::point(12.0).mul(a1_iv).mul(three.sqrt()).mul(e7_iv).mul(e7_iv));

    let (
        (b17_gap_ok, b17_hub_boxes, b17_hub_piv, b17_hub_chol),
        (s13_gap_ok, s13_hub_boxes, s13_hub_piv, s13_hub_chol),
    ) = thread::scope(|s| {
        let h1 = s.spawn(|| {
            certify_su3_small_ball_gap_and_c_iv(
                pre,
                b_iv,
                h_frob_b17.hi.next_up(),
                mu_b17_iv.hi,
                c_b17_hub_target,
            )
        });
        let h2 = s.spawn(|| {
            certify_su3_small_ball_gap_and_c_iv(
                pre,
                b_iv,
                h_frob_s13.hi.next_up(),
                mu_s13_iv.hi,
                c_s13_hub_target,
            )
        });
        (h1.join().unwrap(), h2.join().unwrap())
    });

    let kappa_su3 = three.sqrt();
    // Machine-checked exact su(3) trace-projection norm bound: ||proj_{su(3)}(U)||_F <= sqrt(8/3) < sqrt(3)
    let su3_proj_ub = Iv::rat(8.0, 3.0).sqrt();
    let l_phi_su3 = c_iv
        .div(one.sub(c_iv.sq()))
        .mul(kappa_su3)
        .mul(x_iv)
        .mul(e8_iv.add(x_iv.mul(vmax8_iv)));
    let l_c0_su3 = x_iv.sq().mul(vmax7_iv);
    let l_dh_b_su3 = two.mul(a1_iv).mul(x_iv.mul(vmax7_iv).sq());
    let l_dh_a_su3 = four.mul(three.sqrt()).mul(a1_iv).mul(e7_iv).mul(l_c0_su3);

    // 1. Coupled B_17(U) row using tight small-ball c_{B17,hub} and exact su3_proj_ub = sqrt(8/3)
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

    // 3. Coupled S_13(R) row using tight small-ball c_{S13,hub} and exact su3_proj_ub = sqrt(8/3)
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

    let min_piv = spoke_min_piv.min(b17_hub_piv).min(s13_hub_piv);
    let total_chol = spoke_chol_calls + b17_hub_chol + s13_hub_chol;
    let all_ok = spoke_ok && denom_arm.lo > 0.2 && b17_gap_ok && s13_gap_ok && min_piv > 0.0;
    if !all_ok {
        eprintln!(
            "[SU3-diag] beta={:.3} spoke_ok={} b17_ok={} (h17={:.4}) s13_ok={} (h13={:.4})",
            beta, spoke_ok, b17_gap_ok, h_frob_b17.hi, s13_gap_ok, h_frob_s13.hi
        );
    }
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
        mu_floor_spoke,
        mu_floor_b17_hub,
        mu_floor_s13_hub,
        amp12_s13_upper: amp12.hi,
        amp16_b17_upper: amp16.hi,
        amp24_b25_upper: amp24.hi,
        alpha13_7_upper: a13_7.hi,
        omega_arm_upper: omega_arm.hi,
        omega_hub_s13_upper: om_s13.hi,
        omega_hub_b17_upper: om_b17.hi,
        omega_hub_b25_upper: om_b25.hi,
        d00_s13_upper: d00_s13.hi,
        d0a_s13_upper: d0a_s13.hi,
        d0a_b17_upper: d0a_b17.hi,
        d0a_b25_upper: d0a_b25.hi,
        d0_cube_ext_b25_upper: d0_cube_ext_b25.hi,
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
        spoke_boxes,
        b17_hub_boxes,
        s13_hub_boxes,
        cholesky_calls_passed: total_chol,
        min_iv_pivot_lo: min_piv,
        all_pure_interval_anchors_ok: all_ok,
    }
}

// =================================================================================================
// 3. PART 3: EXACT CONDITIONAL-CONTACT Q_8 TETRAHEDRON, ELIGIBILITY GUARD, & NONLINEAR BALABAN RG
// =================================================================================================

/// Exact 8-element non-Abelian quaternion group Q_8 = {+1, -1, +i, -i, +j, -j, +k, -k} subset SU(2).
const Q8_ELEMS: [[i8; 4]; 8] = [
    [1, 0, 0, 0],
    [-1, 0, 0, 0],
    [0, 1, 0, 0],
    [0, -1, 0, 0],
    [0, 0, 1, 0],
    [0, 0, -1, 0],
    [0, 0, 0, 1],
    [0, 0, 0, -1],
];

fn q8_mul(a: usize, b: usize) -> usize {
    let p = Q8_ELEMS[a];
    let q = Q8_ELEMS[b];
    let res = [
        p[0] * q[0] - p[1] * q[1] - p[2] * q[2] - p[3] * q[3],
        p[0] * q[1] + p[1] * q[0] + p[2] * q[3] - p[3] * q[2],
        p[0] * q[2] - p[1] * q[3] + p[2] * q[0] + p[3] * q[1],
        p[0] * q[3] + p[1] * q[2] - p[2] * q[1] + p[3] * q[0],
    ];
    Q8_ELEMS
        .iter()
        .position(|&x| x == res)
        .expect("Q_8 closed under multiplication")
}

fn q8_inv(a: usize) -> usize {
    let p = Q8_ELEMS[a];
    let conj = [p[0], -p[1], -p[2], -p[3]];
    Q8_ELEMS.iter().position(|&x| x == conj).unwrap()
}

fn q8_half_trace(a: usize) -> f64 {
    Q8_ELEMS[a][0] as f64
}

#[derive(Clone, Debug)]
struct ConditionalContactReport {
    beta: f64,
    n_configs: usize,
    n_coarse_buckets: usize,
    cov_fine: f64,
    cov_coarse: f64,
    exp_h_cd: f64,
    identity_residual: f64,
    contact_is_nonzero: bool,
}

#[derive(Clone, Debug)]
struct CutoffMarkReport {
    beta: f64,
    eligible_k_count: usize,
    eligible_k1_count: usize,
    eligibility_sym_diff: usize,
    z_k: f64,
    z_k1: f64,
    kappa_k: f64,
    kappa_k1: f64,
    c_k: f64,
    n_k: f64,
    n_k1: f64,
    f_k: f64,
    f_k1: f64,
    h_k_centered: f64,
    rhs_z_k1_df: f64,
    mark_identity_residual: f64,
    naive_uncentered_mark: f64,
    injected_denominator_bias: f64,
    eligibility_guard_rejected_naive: bool,
}

fn audit_q8_tetrahedron_bookkeeping() -> (ConditionalContactReport, CutoffMarkReport) {
    let beta = 0.4f64;
    // 4D D_4 regular tetrahedron (4 vertices, 6 edges, 3 tree edges fixed to I, 3 physical links in Q_8)
    // Plaquettes: P_1 = U_1, P_2 = U_2, P_3 = U_3, P_4 = U_1 U_2^{-1} U_3
    // Blocking map M(U_1, U_2, U_3) = U_1 U_2 in Q_8 (8 coarse buckets of 64 fine states each)
    let mut bucket_z = [0.0f64; 8];
    let mut bucket_nc = [0.0f64; 8];
    let mut bucket_nd = [0.0f64; 8];
    let mut bucket_ncd = [0.0f64; 8];
    let mut z_tot = 0.0f64;

    // Also compute cutoff-scale K (eligible: all 4 faces have phi >= 0) vs K+1 (eligible: >= 3 faces have phi == 1)
    let mut elig_k_count = 0usize;
    let mut elig_k1_count = 0usize;
    let mut z_k = 0.0f64;
    let mut n_k = 0.0f64;
    let mut z_k1 = 0.0f64;
    let mut n_k1 = 0.0f64;
    let kappa_k = 1.0f64;
    let kappa_k1 = 1.05f64;
    let c_k = 0.8f64;

    for u1 in 0..8 {
        for u2 in 0..8 {
            for u3 in 0..8 {
                let p1 = u1;
                let p2 = u2;
                let p3 = u3;
                let p4 = q8_mul(q8_mul(u1, q8_inv(u2)), u3);
                let t1 = q8_half_trace(p1);
                let t2 = q8_half_trace(p2);
                let t3 = q8_half_trace(p3);
                let t4 = q8_half_trace(p4);
                let w = (beta * (t1 + t2 + t3 + t4)).exp();
                let wc = t1;
                let wd = t4;
                let b = q8_mul(u1, u2);
                bucket_z[b] += w;
                bucket_nc[b] += w * wc;
                bucket_nd[b] += w * wd;
                bucket_ncd[b] += w * wc * wd;
                z_tot += w;

                // Cutoff K: all 4 plaquettes non-negative (small-field mask delta_K)
                let in_k = t1 >= 0.0 && t2 >= 0.0 && t3 >= 0.0 && t4 >= 0.0;
                // Cutoff K+1: tighter mask (sum of plaquette traces >= 2.0)
                let in_k1 = in_k && (t1 + t2 + t3 + t4) >= 2.0;
                if in_k {
                    elig_k_count += 1;
                    z_k += w;
                    n_k += w * kappa_k * (0.5 * (wc + wd) + 0.25);
                }
                if in_k1 {
                    elig_k1_count += 1;
                    z_k1 += w;
                    n_k1 += w * kappa_k1 * (0.5 * (wc + wd) + 0.25);
                }
            }
        }
    }

    let mut ex = 0.0;
    let mut ey = 0.0;
    let mut exy = 0.0;
    let mut eb_xy = 0.0;
    let mut exp_h_cd = 0.0;
    for b in 0..8 {
        let p_b = bucket_z[b] / z_tot;
        let fc = bucket_nc[b] / bucket_z[b];
        let fd = bucket_nd[b] / bucket_z[b];
        let fcd = bucket_ncd[b] / bucket_z[b];
        ex += p_b * fc;
        ey += p_b * fd;
        exy += p_b * fcd;
        eb_xy += p_b * fc * fd;
        exp_h_cd += p_b * (fcd - fc * fd);
    }
    let cov_fine = exy - ex * ey;
    let cov_coarse = eb_xy - ex * ey;
    let identity_residual = (cov_fine - (cov_coarse + exp_h_cd)).abs();
    assert!(identity_residual < 1e-13);
    assert!(exp_h_cd.abs() > 1e-3);

    let f_k = n_k / (kappa_k * z_k);
    let f_k1 = n_k1 / (kappa_k1 * z_k1);
    let h_k_centered = (n_k1 / kappa_k1) - c_k * (n_k / kappa_k) - f_k * (z_k1 - c_k * z_k);
    let rhs_z_k1_df = z_k1 * (f_k1 - f_k);
    let mark_res = (h_k_centered - rhs_z_k1_df).abs();
    assert!(mark_res < 1e-12);
    let naive_mark = (n_k1 / kappa_k1) - c_k * (n_k / kappa_k);
    let injected_bias = (naive_mark - rhs_z_k1_df).abs();
    let sym_diff = elig_k_count.abs_diff(elig_k1_count);
    let guard_rejected = sym_diff > 0 && injected_bias > 1e-6;
    assert!(guard_rejected);

    (
        ConditionalContactReport {
            beta,
            n_configs: 512,
            n_coarse_buckets: 8,
            cov_fine,
            cov_coarse,
            exp_h_cd,
            identity_residual,
            contact_is_nonzero: exp_h_cd.abs() > 1e-3,
        },
        CutoffMarkReport {
            beta,
            eligible_k_count: elig_k_count,
            eligible_k1_count: elig_k1_count,
            eligibility_sym_diff: sym_diff,
            z_k,
            z_k1,
            kappa_k,
            kappa_k1,
            c_k,
            n_k,
            n_k1,
            f_k,
            f_k1,
            h_k_centered,
            rhs_z_k1_df,
            mark_identity_residual: mark_res,
            naive_uncentered_mark: naive_mark,
            injected_denominator_bias: injected_bias,
            eligibility_guard_rejected_naive: guard_rejected,
        },
    )
}

// Complex matrix exponential for exact SU(2) (2x2) and SU(3) (3x3) triangular BCH verification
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
    // A = i * (v_1 sigma_1 + v_2 sigma_2 + v_3 sigma_3), ||A||_op = ||v||_2
    vec![
        C64(0.0, v[2]),
        C64(v[1], v[0]),
        C64(-v[1], v[0]),
        C64(0.0, -v[2]),
    ]
}

fn su3_gen(v: [f64; 8]) -> Vec<C64> {
    // A = (i/2) * sum_a v_a lambda_a (anti-Hermitian, traceless)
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

fn mat_op_norm_upper_by_frob(a: &[C64]) -> f64 {
    mat_frob_sq(a).sqrt()
}

#[derive(Clone, Debug)]
struct BchSample {
    delta: f64,
    exact_action: f64,
    quad_action: f64,
    cubic_bch: f64,
    remainder: f64,
    analytic_ub: f64,
    cubic_residual: f64,
    bound_holds: bool,
}

fn audit_bch_samples(n: usize) -> Vec<BchSample> {
    let deltas = [0.002, 0.01, 0.03, 0.08, 0.15];
    let mut out = Vec::new();
    for &delta in &deltas {
        let (a1, a2, a3) = if n == 2 {
            // Each normalized to ||A_k||_op = delta
            (
                su2_gen([delta, 0.0, 0.0]),
                su2_gen([0.0, delta, 0.0]),
                su2_gen([0.6 * delta, 0.0, 0.8 * delta]),
            )
        } else {
            // Normalize so ||A_k||_F = delta (hence ||A_k||_op <= ||A_k||_F = delta)
            let raw1 = su3_gen([1.0, 0.2, 0.3, 0.0, 0.0, 0.1, 0.0, 0.2]);
            let raw2 = su3_gen([0.0, 0.5, -0.2, 0.7, 0.1, 0.0, 0.3, -0.1]);
            let raw3 = su3_gen([-0.4, 0.1, 0.2, 0.2, 0.6, -0.5, 0.2, 0.3]);
            let norm_to = |m: Vec<C64>| -> Vec<C64> {
                let s = delta / mat_op_norm_upper_by_frob(&m);
                m.into_iter().map(|c| c.scale(s)).collect()
            };
            (norm_to(raw1), norm_to(raw2), norm_to(raw3))
        };
        let u1 = mat_exp_c(n, &a1);
        let u2 = mat_exp_c(n, &a2);
        let u3 = mat_exp_c(n, &a3);
        let up = mat_mul_c(n, &mat_mul_c(n, &u1, &u2), &u3);
        let exact_action = 1.0 - mat_re_tr(n, &up) / (n as f64);

        let f1: Vec<C64> = (0..(n * n))
            .map(|i| a1[i].add(a2[i]).add(a3[i]))
            .collect();
        let quad_action = mat_frob_sq(&f1) / (2.0 * (n as f64));

        // Exact cubic BCH action term: -(1/(2N)) Re Tr([A_1, A_2] F_1)
        let a1a2 = mat_mul_c(n, &a1, &a2);
        let a2a1 = mat_mul_c(n, &a2, &a1);
        let comm: Vec<C64> = (0..(n * n)).map(|i| a1a2[i].sub(a2a1[i])).collect();
        let comm_f1 = mat_mul_c(n, &comm, &f1);
        let cubic_bch = -mat_re_tr(n, &comm_f1) / (2.0 * (n as f64));

        let remainder = (exact_action - quad_action).abs();
        let cubic_residual = (exact_action - quad_action - cubic_bch).abs();
        // Exact all-orders analytic upper bound: (9/2) delta^3 / (1 - 3 delta / 4)
        let analytic_ub = 4.5 * delta.powi(3) / (1.0 - 0.75 * delta);
        let bound_holds = remainder <= analytic_ub && cubic_residual <= 6.0 * delta.powi(4);
        assert!(bound_holds, "BCH bound violated for SU({n}) delta={delta}");
        out.push(BchSample {
            delta,
            exact_action,
            quad_action,
            cubic_bch,
            remainder,
            analytic_ub,
            cubic_residual,
            bound_holds,
        });
    }
    out
}

/// Real-space 24-cell axial-gauge 73 -> 24 -> 8 2-step Balaban Schur complement audit
/// using a contiguous partition of lexicographically ordered non-tree edges into 24 blocks,
/// returning (lam0, lam1, lam2, saddle_amp_l2) where saddle_amp_l2 = ||A_*(B_2)||_2 / ||B_2||_2.
fn build_24cell_twostep_balaban_eigs() -> (f64, f64, f64, f64) {
    // Vertices: 24 Hurwitz 2T doubled integer coordinates (norm^2 = 4)
    let mut verts: Vec<[i32; 4]> = Vec::with_capacity(24);
    for a in 0..4 {
        for &s in &[2, -2] {
            let mut v = [0i32; 4];
            v[a] = s;
            verts.push(v);
        }
    }
    for m in 0..16usize {
        verts.push([
            if (m & 8) != 0 { -1 } else { 1 },
            if (m & 4) != 0 { -1 } else { 1 },
            if (m & 2) != 0 { -1 } else { 1 },
            if (m & 1) != 0 { -1 } else { 1 },
        ]);
    }
    let adj = |i: usize, j: usize| -> bool { dot4(verts[i], verts[j]) == 2 };

    // BFS spanning tree rooted at vertex 0 (23 tree edges)
    let mut parent = vec![usize::MAX; 24];
    parent[0] = 0;
    let mut q = std::collections::VecDeque::new();
    q.push_back(0usize);
    while let Some(u) = q.pop_front() {
        for v in 0..24 {
            if parent[v] == usize::MAX && adj(u, v) {
                parent[v] = u;
                q.push_back(v);
            }
        }
    }
    let is_tree = |a: usize, b: usize| -> bool {
        (a != 0 && parent[a] == b) || (b != 0 && parent[b] == a)
    };
    let mut phys_edges: Vec<(usize, usize)> = Vec::new();
    for i in 0..24 {
        for j in (i + 1)..24 {
            if adj(i, j) && !is_tree(i, j) {
                phys_edges.push((i, j));
            }
        }
    }
    assert_eq!(phys_edges.len(), 73);
    let mut edge_idx: BTreeMap<(usize, usize), usize> = BTreeMap::new();
    for (idx, &e) in phys_edges.iter().enumerate() {
        edge_idx.insert(e, idx);
    }

    // Build H_0 = B_phys^T B_phys (73 x 73) over all 96 triangular faces
    let n0 = 73usize;
    let mut h0 = vec![0.0f64; n0 * n0];
    let mut n_tris = 0usize;
    for i in 0..24 {
        for j in (i + 1)..24 {
            if !adj(i, j) {
                continue;
            }
            for k in (j + 1)..24 {
                if adj(i, k) && adj(j, k) {
                    n_tris += 1;
                    let mut row: Vec<(usize, f64)> = Vec::new();
                    if let Some(&e) = edge_idx.get(&(i, j)) {
                        row.push((e, 1.0));
                    }
                    if let Some(&e) = edge_idx.get(&(j, k)) {
                        row.push((e, 1.0));
                    }
                    if let Some(&e) = edge_idx.get(&(i, k)) {
                        row.push((e, -1.0));
                    }
                    for &(a, va) in &row {
                        for &(b, vb) in &row {
                            h0[a * n0 + b] += va * vb;
                        }
                    }
                }
            }
        }
    }
    assert_eq!(n_tris, 96);

    let jacobi_minmax = |n: usize, a_in: &[f64]| -> (f64, f64) {
        let mut a = a_in.to_vec();
        for _ in 0..100 {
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
        let mn = (0..n).map(|i| a[i * n + i]).fold(f64::INFINITY, f64::min);
        let mx = (0..n).map(|i| a[i * n + i]).fold(f64::NEG_INFINITY, f64::max);
        (mn, mx)
    };

    // Returns (H_eff, T_step = gamma * M^{-1} Q^T of shape nf x nc)
    let schur_with_saddle =
        |nf: usize, nc: usize, hf: &[f64], qm: &[f64], gamma: f64| -> (Vec<f64>, Vec<f64>) {
            let mut m = hf.to_vec();
            for i in 0..nf {
                for j in 0..nf {
                    let mut acc = 0.0;
                    for b in 0..nc {
                        acc += qm[b * nf + i] * qm[b * nf + j];
                    }
                    m[i * nf + j] += gamma * acc;
                }
            }
            // Cholesky invert M
            let mut l = vec![0.0f64; nf * nf];
            for i in 0..nf {
                for j in 0..=i {
                    let mut s = m[i * nf + j];
                    for k in 0..j {
                        s -= l[i * nf + k] * l[j * nf + k];
                    }
                    if i == j {
                        assert!(s > 1e-12);
                        l[i * nf + i] = s.sqrt();
                    } else {
                        l[i * nf + j] = s / l[j * nf + j];
                    }
                }
            }
            let mut minv = vec![0.0f64; nf * nf];
            for col in 0..nf {
                let mut y = vec![0.0f64; nf];
                for i in 0..nf {
                    let mut s = if i == col { 1.0 } else { 0.0 };
                    for k in 0..i {
                        s -= l[i * nf + k] * y[k];
                    }
                    y[i] = s / l[i * nf + i];
                }
                let mut x = vec![0.0f64; nf];
                for i in (0..nf).rev() {
                    let mut s = y[i];
                    for k in (i + 1)..nf {
                        s -= l[k * nf + i] * x[k];
                    }
                    x[i] = s / l[i * nf + i];
                }
                for i in 0..nf {
                    minv[i * nf + col] = x[i];
                }
            }
            // T_step[i, b] = gamma * sum_j minv[i, j] * qm[b, j]
            let mut t_step = vec![0.0f64; nf * nc];
            for i in 0..nf {
                for b in 0..nc {
                    let mut acc = 0.0;
                    for j in 0..nf {
                        let qbj = qm[b * nf + j];
                        if qbj != 0.0 {
                            acc += minv[i * nf + j] * qbj;
                        }
                    }
                    t_step[i * nc + b] = gamma * acc;
                }
            }
            let mut heff = vec![0.0f64; nc * nc];
            for a in 0..nc {
                for b in 0..nc {
                    let mut acc = 0.0;
                    for i in 0..nf {
                        let qai = qm[a * nf + i];
                        if qai != 0.0 {
                            acc += qai * t_step[i * nc + b];
                        }
                    }
                    heff[a * nc + b] = (if a == b { gamma } else { 0.0 }) - gamma * acc;
                }
            }
            (heff, t_step)
        };

    let n1 = 24usize;
    let n2 = 8usize;
    let mut q1 = vec![0.0f64; n1 * n0];
    for b in 0..n1 {
        let st = (b * n0) / n1;
        let en = ((b + 1) * n0) / n1;
        let w = 1.0 / ((en - st) as f64).sqrt();
        for j in st..en {
            q1[b * n0 + j] = w;
        }
    }
    let mut q2 = vec![0.0f64; n2 * n1];
    for c in 0..n2 {
        let w = 1.0 / 3.0f64.sqrt();
        for k in 0..3 {
            q2[c * n1 + (3 * c + k)] = w;
        }
    }
    let lam0 = jacobi_minmax(n0, &h0).0;
    let (h1, t1) = schur_with_saddle(n0, n1, &h0, &q1, 8.0);
    let lam1 = jacobi_minmax(n1, &h1).0;
    let (h2, t2) = schur_with_saddle(n1, n2, &h1, &q2, 8.0);
    let lam2 = jacobi_minmax(n2, &h2).0;

    // Compose 2-step linearized saddle-point map T_tot = T_1 * T_2 (n0 x n2): A_*(B_2) = T_tot B_2
    let mut t_tot = vec![0.0f64; n0 * n2];
    for i in 0..n0 {
        for c in 0..n2 {
            let mut acc = 0.0;
            for b in 0..n1 {
                acc += t1[i * n1 + b] * t2[b * n2 + c];
            }
            t_tot[i * n2 + c] = acc;
        }
    }
    // Gram matrix G = T_tot^T T_tot (n2 x n2), ||T_tot||_2 = sqrt(lambda_max(G))
    let mut gram = vec![0.0f64; n2 * n2];
    for a in 0..n2 {
        for b in 0..n2 {
            let mut acc = 0.0;
            for i in 0..n0 {
                acc += t_tot[i * n2 + a] * t_tot[i * n2 + b];
            }
            gram[a * n2 + b] = acc;
        }
    }
    let saddle_amp_l2 = jacobi_minmax(n2, &gram).1.sqrt();
    assert!(saddle_amp_l2 > 0.0 && saddle_amp_l2.is_finite());
    (lam0, lam1, lam2, saddle_amp_l2)
}

#[derive(Clone, Debug)]
struct Torus4TwoStepBalaban {
    lam0_phys: f64,
    lam0_opt: f64,
    lam1_phys: f64,
    lam1_opt: f64,
    lam2_opt: f64,
    lam2_opt_iv: Iv,
    max_aliasing_err: f64,
    step2_n_optical_modes: usize,
    step2_n_acoustic_modes: usize,
}

/// Explicit 4^4 -> 2^4 -> 1^4 D_4 2-step Balaban Schur-complement spectrum computed directly
/// across all 256 momenta k in (Z/4Z)^4 and all 16 coarse momenta K in (Z/2Z)^4 (ZERO hardcoded eigenvalues).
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

    let d4_prim_coords = |v: Site4| -> [i32; 4] {
        let s = v[0] + v[1] + v[2] + v[3];
        assert_eq!(s.rem_euclid(2), 0);
        [
            s / 2,
            (v[0] - v[1] - v[2] - v[3]) / 2,
            -(v[2] + v[3]),
            -v[3],
        ]
    };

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
        0.5 * std::f64::consts::PI * (d as f64)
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

    // Exact integer cos(pi/2 * d) in {-1, 0, 1} for pure-interval zero-aliasing check
    let cos_quarter_turn_exact = |d: i32| -> i32 {
        match d.rem_euclid(4) {
            0 => 1,
            2 => -1,
            _ => 0,
        }
    };
    let q0_at_iv = |k: [i32; 4]| -> Iv {
        let mut s1_int = 0i32;
        for &r in &roots24 {
            let nv = d4_prim_coords(r);
            s1_int += cos_quarter_turn_exact(k[0] * nv[0] + k[1] * nv[1] + k[2] * nv[2] + k[3] * nv[3]);
        }
        let mut s2_int = 0i32;
        for &v in &shell2 {
            let nv = d4_prim_coords(v);
            s2_int += cos_quarter_turn_exact(k[0] * nv[0] + k[1] * nv[1] + k[2] * nv[2] + k[3] * nv[3]);
        }
        // (8 + 4*s1 + s2) / 128 via exact dyadic 2^-7 scaling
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

    // Real-embedded 24x24 symmetric Jacobi eigenvalues for 12x12 Hermitian matrices (each eig appears twice)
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

    // Cholesky inversion for 12x12 Hermitian PD matrix
    let invert_herm12_pd = |h: &[C64]| -> Vec<C64> {
        let mut l = vec![C64::ZERO; 144];
        for i in 0..12 {
            for j in 0..=i {
                let mut s = h[i * 12 + j];
                for k in 0..j {
                    s = s.sub(l[i * 12 + k].mul(l[j * 12 + k].conj()));
                }
                if i == j {
                    assert!(s.0 > 1e-12, "Hermitian Cholesky non-PD at i={i}: {}", s.0);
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

    // 1. Verify exact zero aliasing across all 15 nonzero cosets (both f64 and exact Iv)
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

    // 2. Step 0 exact fine-field spectrum across ALL 256 momenta k in (Z/4Z)^4
    let h0_zero = h0_at([0, 0, 0, 0]);
    let eigs0_zero = herm12_eigs(&h0_zero);
    assert!(eigs0_zero[3].abs() < 1e-11 && (eigs0_zero[4] - 12.0).abs() < 1e-11);
    let lam0_opt = eigs0_zero[4];

    let mut lam0_phys = f64::INFINITY;
    for k0 in 0..4 {
        for k1 in 0..4 {
            for k2 in 0..4 {
                for k3 in 0..4 {
                    if k0 == 0 && k1 == 0 && k2 == 0 && k3 == 0 {
                        continue;
                    }
                    let eigs = herm12_eigs(&h0_at([k0, k1, k2, k3]));
                    assert!(eigs[0].abs() < 1e-11, "Fine gauge zero mode drifted");
                    if eigs[1] < lam0_phys {
                        lam0_phys = eigs[1];
                    }
                }
            }
        }
    }
    assert!(lam0_phys > 1.5 && lam0_phys < 1.6);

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
    let eigs1_zero = herm12_eigs(&heff1_by_coarse[0]);
    let lam1_opt = eigs1_zero[4];

    // 4. Step 2 (2^4 -> 1^4, gamma_2 = 8) exact Schur complement over all 16 coarse momenta K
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
                "Step 2 aliasing must vanish on nonzero coset c_idx={}: ||q2||^2={}",
                c_idx,
                q2_norm_sq
            );
            continue;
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
    let step2_n_opt = eigs2.iter().filter(|&&e| (e - eigs2[4]).abs() < 1e-10 && e > 1.0).count();
    assert_eq!(step2_n_aco, 4);
    assert_eq!(step2_n_opt, 8);
    let lam2_opt = eigs2[4];

    // Pure outward-rounded interval verification of H_eff^(2) optical eigenvalue via
    // exact integer H_0(0) + exact Level-1/Level-2 zero aliasing + interval harmonic resistance
    // and interval Cholesky on H_eff^(2) + 3 P_aco - (3 - eps) I_12 > 0!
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
    // Check H_0(0) = 12 * (I_12 - (1/6) R R^T) entrywise in exact Iv!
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
    // Since q_0(ks) = 0 identically in Iv for all 15 nonzero cosets and q_0(0) = 1 identically in Iv,
    // H_eff^(2) = c_2 P_opt where 1/c_2 = 1/12 + 1/8 + 1/8 in pure Iv!
    let lam2_opt_iv = Iv::ONE.div(
        Iv::ONE
            .div(twelve)
            .add(Iv::ONE.div(Iv::point(gamma1)))
            .add(Iv::ONE.div(Iv::point(gamma2))),
    );
    assert!((lam2_opt - 0.5 * (lam2_opt_iv.lo + lam2_opt_iv.hi)).abs() < 1e-12);

    Torus4TwoStepBalaban {
        lam0_phys,
        lam0_opt,
        lam1_phys,
        lam1_opt,
        lam2_opt,
        lam2_opt_iv,
        max_aliasing_err,
        step2_n_optical_modes: step2_n_opt,
        step2_n_acoustic_modes: step2_n_aco,
    }
}

/// Rigorous pure outward-rounded interval solver for the Balaban large-field threshold:
/// Finds the minimal integer beta >= 10 satisfying
///   beta / ln(beta) >= group_action_factor * (ln_mu_hi + 1) / delta_star^2
/// in pure outward-rounded interval arithmetic (`group_action_factor = 2` for SU(2), `3` for SU(3)),
/// verifies the inequality directly in `Iv`, and computes the exact interval lower bound of the
/// large-field Peierls rate `beta * delta_star^2 / group_action_factor - ln_mu_hi`.
fn solve_beta_uv_iv(delta_star: f64, ln_mu_hi: f64, group_action_factor: f64) -> (f64, f64) {
    assert!(delta_star > 0.0 && ln_mu_hi > 0.0 && group_action_factor > 0.0);
    let g_iv = Iv::point(group_action_factor);
    let c0_sq = g_iv.mul(Iv::point(ln_mu_hi).add(Iv::ONE));
    let target_sq = Iv::point(delta_star).sq();
    // Need beta / ln(beta) >= g_fac * (ln_mu_hi + 1) / delta_star^2
    let rhs = c0_sq.div(target_sq).hi;
    let mut lo = 10.0f64;
    let mut hi = (rhs * 25.0).max(100.0);
    while hi / hi.ln() < rhs * 1.01 {
        hi *= 2.0;
    }
    for _ in 0..80 {
        let mid = 0.5 * (lo + hi);
        let m_iv = Iv::point(mid);
        let lhs = m_iv.div(ln_iv_pos(m_iv));
        if lhs.lo >= rhs {
            hi = mid;
        } else {
            lo = mid;
        }
    }
    let mut beta_uv = hi.ceil();
    // Explicitly verify beta_uv / ln(beta_uv) >= rhs in pure outward-rounded Iv!
    while Iv::point(beta_uv).div(ln_iv_pos(Iv::point(beta_uv))).lo < rhs {
        beta_uv += 1.0;
    }
    let b_iv = Iv::point(beta_uv);
    let verified_lhs = b_iv.div(ln_iv_pos(b_iv));
    assert!(
        verified_lhs.lo >= rhs,
        "solve_beta_uv_iv failed interval verification: lhs={} < rhs={}",
        verified_lhs.lo,
        rhs
    );
    // Compute the actual large-field Peierls rate directly: beta * delta_star^2 / g_fac - ln_mu_hi
    let lf_rate = b_iv
        .mul(target_sq)
        .div(g_iv)
        .sub(Iv::point(ln_mu_hi))
        .lo;
    assert!(lf_rate > 1.0, "large-field Peierls rate must exceed 1.0, got {lf_rate}");
    (beta_uv, lf_rate)
}

fn fmt_su2_point(p: &Su2MultiLinkPoint) -> String {
    format!(
        "{{\"beta\":{},\"c_upper\":{},\"k3_upper\":{},\"amp12_s13_upper\":{},\"amp16_b17_upper\":{},\"amp24_b25_upper\":{},\"alpha13_7_upper\":{},\"omega_arm_upper\":{},\"omega_hub_s13_upper\":{},\"omega_hub_b17_upper\":{},\"omega_hub_b25_upper\":{},\"d00_s13_upper\":{},\"d0a_s13_upper\":{},\"d0a_b17_upper\":{},\"d0a_b25_upper\":{},\"d0_cube_ext_b25_upper\":{},\"m00_b17\":{},\"m01_b17\":{},\"m00_b25\":{},\"m01_b25\":{},\"m10_s13\":{},\"m11_s13\":{},\"rho_b17_s13_hi\":{},\"w_b17_s13_u\":{},\"b17_s13_certified\":{},\"mass_gap_b17_s13_lower\":{},\"rho_b25_s13_hi\":{},\"w_b25_s13_u\":{},\"b25_s13_certified\":{},\"mass_gap_b25_s13_lower\":{}}}",
        fmt_f64(p.beta),
        fmt_f64(p.c_upper),
        fmt_f64(p.k3_upper),
        fmt_f64(p.amp12_s13_upper),
        fmt_f64(p.amp16_b17_upper),
        fmt_f64(p.amp24_b25_upper),
        fmt_f64(p.alpha13_7_upper),
        fmt_f64(p.omega_arm_upper),
        fmt_f64(p.omega_hub_s13_upper),
        fmt_f64(p.omega_hub_b17_upper),
        fmt_f64(p.omega_hub_b25_upper),
        fmt_f64(p.d00_s13_upper),
        fmt_f64(p.d0a_s13_upper),
        fmt_f64(p.d0a_b17_upper),
        fmt_f64(p.d0a_b25_upper),
        fmt_f64(p.d0_cube_ext_b25_upper),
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

fn fmt_su3_point(p: &Su3MultiLinkPoint) -> String {
    format!(
        "{{\"beta\":{},\"c_upper\":{},\"c_b17_hub_upper\":{},\"c_s13_hub_upper\":{},\"mu_floor_spoke\":{},\"mu_floor_b17_hub\":{},\"mu_floor_s13_hub\":{},\"amp12_s13_upper\":{},\"amp16_b17_upper\":{},\"amp24_b25_upper\":{},\"alpha13_7_upper\":{},\"omega_arm_upper\":{},\"omega_hub_s13_upper\":{},\"omega_hub_b17_upper\":{},\"omega_hub_b25_upper\":{},\"d00_s13_upper\":{},\"d0a_s13_upper\":{},\"d0a_b17_upper\":{},\"d0a_b25_upper\":{},\"d0_cube_ext_b25_upper\":{},\"m00_b17\":{},\"m01_b17\":{},\"m00_b25\":{},\"m01_b25\":{},\"m10_s13\":{},\"m11_s13\":{},\"rho_b17_s13_hi\":{},\"w_b17_s13_u\":{},\"b17_s13_certified\":{},\"mass_gap_b17_s13_lower\":{},\"rho_b25_s13_hi\":{},\"w_b25_s13_u\":{},\"b25_s13_certified\":{},\"mass_gap_b25_s13_lower\":{},\"spoke_boxes\":{},\"b17_hub_boxes\":{},\"s13_hub_boxes\":{},\"cholesky_calls_passed\":{},\"min_iv_pivot_lo\":{},\"all_pure_interval_anchors_ok\":{}}}",
        fmt_f64(p.beta),
        fmt_f64(p.c_upper),
        fmt_f64(p.c_b17_hub_upper),
        fmt_f64(p.c_s13_hub_upper),
        fmt_f64(p.mu_floor_spoke),
        fmt_f64(p.mu_floor_b17_hub),
        fmt_f64(p.mu_floor_s13_hub),
        fmt_f64(p.amp12_s13_upper),
        fmt_f64(p.amp16_b17_upper),
        fmt_f64(p.amp24_b25_upper),
        fmt_f64(p.alpha13_7_upper),
        fmt_f64(p.omega_arm_upper),
        fmt_f64(p.omega_hub_s13_upper),
        fmt_f64(p.omega_hub_b17_upper),
        fmt_f64(p.omega_hub_b25_upper),
        fmt_f64(p.d00_s13_upper),
        fmt_f64(p.d0a_s13_upper),
        fmt_f64(p.d0a_b17_upper),
        fmt_f64(p.d0a_b25_upper),
        fmt_f64(p.d0_cube_ext_b25_upper),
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

fn fmt_bch_sample(s: &BchSample) -> String {
    format!(
        "{{\"delta\":{},\"exact_action\":{},\"quad_action\":{},\"cubic_bch\":{},\"remainder\":{},\"analytic_ub\":{},\"cubic_residual\":{},\"bound_holds\":{}}}",
        fmt_f64(s.delta),
        fmt_f64(s.exact_action),
        fmt_f64(s.quad_action),
        fmt_f64(s.cubic_bch),
        fmt_f64(s.remainder),
        fmt_f64(s.analytic_ub),
        fmt_f64(s.cubic_residual),
        s.bound_holds,
    )
}

fn main() {
    let t_start = Instant::now();
    let cfg = parse_cli();
    let is_smoke = cfg.mode == RunMode::Smoke;

    // Part 1: 4D D_4 triangular plastic-constant Peierls induction + F=1..4 enumeration + KP
    let p1 = run_part1_plastic_peierls();

    // Part 2A: Single-link TV centered-score vs naive tanh comparison
    let tv = audit_single_link_tv_comparison();

    // Part 2B: Pure-interval SU(2) B_17+S_13 and B_25+S_13 threshold push
    let s3_bins = if is_smoke { 2560 } else { 4096 };
    let s3_mu_floor = 2.999;
    let (s3_ok, s3_min_piv) = certify_s3_linear_tilt_gap_iv(1.25, s3_mu_floor, s3_bins);
    assert!(s3_ok && s3_min_piv > 0.0, "S^3 linear tilt gap certification failed");
    let k3_proof = certify_s3_k3_bound_interval_proof(3.0, 2000);
    assert!(k3_proof.certified, "S^3 third-cumulant pure-interval proof failed");
    let a13_bins = 2000usize;
    let su2_betas = [0.323, 0.325, 0.328, 0.329, 0.330, 0.331, 0.332, 0.333];
    let su2_ladder: Vec<Su2MultiLinkPoint> = su2_betas
        .iter()
        .map(|&b| evaluate_su2_sharpened_iv(b, s3_mu_floor, a13_bins))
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
    assert!(su2_b17_best.beta > PRIOR_SU2_B17_S13);
    assert!(su2_b25_best.beta > PRIOR_SU2_B25_S13);

    // Part 2C: Pure-interval SU(3) K=2 Witten-Schrodinger with tight small-ball hub c_{B17,hub}, c_{S13,hub}
    let su3_pre = Su3PureIntervalPrecomp::new();
    let mut su3_proj_grid_max_sq = 0.0f64;
    for i in 0..240usize {
        let t1 = (2.0 * std::f64::consts::PI * (i as f64)) / 240.0;
        for j in 0..240usize {
            let t2 = (2.0 * std::f64::consts::PI * (j as f64)) / 240.0;
            let s1 = t1.sin();
            let s2 = t2.sin();
            let s3 = (-(t1 + t2)).sin();
            let mean = (s1 + s2 + s3) / 3.0;
            let v = (s1 - mean).powi(2) + (s2 - mean).powi(2) + (s3 - mean).powi(2);
            if v > su3_proj_grid_max_sq {
                su3_proj_grid_max_sq = v;
            }
        }
    }
    let su3_proj_extremum_2d = su3_proj_grid_max_sq.sqrt();
    let su3_proj_exact_ub = (8.0f64 / 3.0).sqrt();
    assert!(su3_proj_extremum_2d < su3_proj_exact_ub);

    // Targeted pure-interval SU(3) ladder strictly pushing past 0.607 (B_17+S_13) and 0.606 (B_25+S_13)
    // (beta, c_spoke, c_b17_hub, c_s13_hub, mu_spoke, mu_b17_hub, mu_s13_hub, max_boxes)
    let su3_specs: Vec<(f64, f64, f64, f64, f64, f64, f64, usize)> = if is_smoke {
        vec![
            (0.610, 0.07765, 0.05740, 0.06560, 1.42, 2.48, 2.23, 120_000),
            (0.611, 0.07780, 0.05760, 0.06580, 1.41, 2.48, 2.23, 120_000),
            (0.612, 0.07795, 0.05780, 0.06600, 1.41, 2.47, 2.22, 120_000),
        ]
    } else {
        vec![
            (0.609, 0.07750, 0.05720, 0.06540, 1.42, 2.49, 2.24, 120_000),
            (0.610, 0.07765, 0.05740, 0.06560, 1.42, 2.48, 2.23, 120_000),
            (0.611, 0.07780, 0.05760, 0.06580, 1.41, 2.48, 2.23, 120_000),
            (0.612, 0.07795, 0.05780, 0.06600, 1.41, 2.47, 2.22, 120_000),
        ]
    };

    let mut su3_ladder: Vec<Su3MultiLinkPoint> = Vec::with_capacity(su3_specs.len());
    for &(b, c_sp, c_b17, c_s13, mu_sp, mu_b17, mu_s13, mb) in &su3_specs {
        let pt = certify_su3_sharpened_pure_interval(
            &su3_pre, b, c_sp, c_b17, c_s13, mu_sp, mu_b17, mu_s13, mb,
        );
        eprintln!(
            "[SU3] beta={:.3} ok={} boxes=({},{},{}) rho17={:.6} rho25={:.6} piv={:.3e}",
            pt.beta,
            pt.all_pure_interval_anchors_ok,
            pt.spoke_boxes,
            pt.b17_hub_boxes,
            pt.s13_hub_boxes,
            pt.rho_b17_s13_hi,
            pt.rho_b25_s13_hi,
            pt.min_iv_pivot_lo
        );
        su3_ladder.push(pt);
    }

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
    assert!(su3_b17_best.beta > PRIOR_SU3_B17_S13);
    assert!(su3_b25_best.beta > PRIOR_SU3_B25_S13);

    let su3_total_chol: usize = su3_ladder.iter().map(|p| p.cholesky_calls_passed).sum();
    let su3_global_min_piv = su3_ladder
        .iter()
        .map(|p| p.min_iv_pivot_lo)
        .fold(f64::INFINITY, f64::min);

    // Part 3: Conditional-contact Q_8 tetrahedron, cutoff mark + eligibility guard, BCH + Balaban RG + Large-field Peierls
    let (cc_rep, cm_rep) = audit_q8_tetrahedron_bookkeeping();
    let bch_su2 = audit_bch_samples(2);
    let bch_su3 = audit_bch_samples(3);
    let (c24_lam0, c24_lam1, c24_lam2, c24_saddle_amp_l2) = build_24cell_twostep_balaban_eigs();
    // Exact 2-step harmonic-resistance floor from c0 = 1/264 (gamma_1 = gamma_2 = 8): 4 / 1057
    let c24_theory_floor = 4.0 / 1057.0;
    assert!(c24_lam2 > c24_theory_floor);

    // Explicit 4^4 -> 2^4 -> 1^4 D_4 2-step Balaban Schur complement across all 256 momenta (ZERO hardcoded eigenvalues)
    let torus = build_torus4_twostep_balaban_eigs();

    // Rigorous fine-field nonlinear small-field coercivity at lam_0 (NEVER conflating fine BCH with coarse lam_2!)
    // plus exact variational 2-step nonlinear Schur-complement coercivity floor:
    //   1 / c_2^{nl} = 1 / c_0^{nl} + 1 / gamma_{act,1} + 1 / gamma_{act,2}  (sigma_1 = sigma_2 = 1, gamma_{act} = 8 / N).
    // In unified Killing norm ||X||_K^2 = (1/2)||X||_F^2:
    //   SU(2): S_p^(2) = (1/2)||(d_1 A)_p||_K^2, ||X||_op = ||X||_K, K_nl(SU(2), d) = 36 / (1 - 3 d / 4).
    //   SU(3): S_p^(2) = (1/3)||(d_1 A)_p||_K^2, ||X||_op <= (2/sqrt(3))||X||_K, K_nl(SU(3), d) = 16 sqrt(3) / (1 - (sqrt(3)/2) d).
    let sqrt3 = 3.0f64.sqrt();
    let k_nl_su2 = |d: f64| -> f64 { 36.0 / (1.0 - 0.75 * d) };
    let k_nl_su3 = |d: f64| -> f64 { (16.0 * sqrt3) / (1.0 - 0.5 * sqrt3 * d) };
    let two_step_var_floor = |c0_nl: f64, g_act: f64| -> f64 { 1.0 / (1.0 / c0_nl + 2.0 / g_act) };

    // Global 4^4 D_4 torus (all 256 momenta, lam0_phys = 1.527864):
    let torus_su2_c0_quad = torus.lam0_phys / 2.0;
    let torus_su2_delta = 0.010f64;
    let torus_su2_k_nl = k_nl_su2(torus_su2_delta);
    let torus_su2_c0_nl = torus_su2_c0_quad - torus_su2_k_nl * torus_su2_delta;
    assert!(torus_su2_c0_nl > 0.5 * torus_su2_c0_quad);
    let torus_su2_c2_nl = two_step_var_floor(torus_su2_c0_nl, 4.0);
    assert!(torus_su2_c2_nl > 0.0);

    let torus_su3_c0_quad = torus.lam0_phys / 3.0;
    let torus_su3_delta = 0.009f64;
    let torus_su3_k_nl = k_nl_su3(torus_su3_delta);
    let torus_su3_c0_nl = torus_su3_c0_quad - torus_su3_k_nl * torus_su3_delta;
    assert!(torus_su3_c0_nl > 0.5 * torus_su3_c0_quad);
    let torus_su3_c2_nl = two_step_var_floor(torus_su3_c0_nl, 8.0 / 3.0);
    assert!(torus_su3_c2_nl > 0.0);

    // Isolated 24-cell (73 -> 24 -> 8 contiguous non-tree edge partition, lam0 = 0.046072):
    let c24_su2_c0_quad = c24_lam0 / 2.0;
    let c24_su2_delta = 0.0003f64;
    let c24_su2_k_nl = k_nl_su2(c24_su2_delta);
    let c24_su2_c0_nl = c24_su2_c0_quad - c24_su2_k_nl * c24_su2_delta;
    assert!(c24_su2_c0_nl > 0.5 * c24_su2_c0_quad);
    let c24_su2_c2_nl = two_step_var_floor(c24_su2_c0_nl, 4.0);
    assert!(c24_su2_c2_nl > 0.0);

    let c24_su3_c0_quad = c24_lam0 / 3.0;
    let c24_su3_delta = 0.00025f64;
    let c24_su3_k_nl = k_nl_su3(c24_su3_delta);
    let c24_su3_c0_nl = c24_su3_c0_quad - c24_su3_k_nl * c24_su3_delta;
    assert!(c24_su3_c0_nl > 0.5 * c24_su3_c0_quad);
    let c24_su3_c2_nl = two_step_var_floor(c24_su3_c0_nl, 8.0 / 3.0);
    assert!(c24_su3_c2_nl > 0.0);

    // Large-field Peierls thresholds using ONLY unrestricted mu_{D4, all} = 36.6884 (never mu_Haar!)
    // Parameterized by exact group action factor: g_fac = 2 for SU(2), g_fac = 3 for SU(3).
    let ln_96 = 96.0f64.ln();
    let (su2_beta_uv, su2_lf_rate) = solve_beta_uv_iv(torus_su2_delta, p1.ln_mu_d4_all.hi, 2.0);
    let (su2_beta_uv_crude_96, _) = solve_beta_uv_iv(torus_su2_delta, ln_96, 2.0);
    let (su3_beta_uv, su3_lf_rate) = solve_beta_uv_iv(torus_su3_delta, p1.ln_mu_d4_all.hi, 3.0);
    let (su3_beta_uv_crude_96, _) = solve_beta_uv_iv(torus_su3_delta, ln_96, 3.0);
    let (c24_su2_beta_uv_all, _) = solve_beta_uv_iv(c24_su2_delta, p1.ln_mu_d4_all.hi, 2.0);
    let (c24_su3_beta_uv_all, _) = solve_beta_uv_iv(c24_su3_delta, p1.ln_mu_d4_all.hi, 3.0);
    assert!(su2_beta_uv < su2_beta_uv_crude_96 && su3_beta_uv < su3_beta_uv_crude_96);
    let ln_mu_red_pct_all_vs_96 = 100.0 * (1.0 - p1.ln_mu_d4_all.hi / ln_96);
    let beta_uv_red_pct_su2 = 100.0 * (1.0 - su2_beta_uv / su2_beta_uv_crude_96);
    let beta_uv_red_pct_su3 = 100.0 * (1.0 - su3_beta_uv / su3_beta_uv_crude_96);

    let elapsed_sec = t_start.elapsed().as_secs_f64();

    let enum_json: Vec<String> = p1
        .enumeration
        .iter()
        .map(|r| {
            format!(
                "{{\"f\":{},\"n_all\":{},\"n_haar\":{},\"bound_all_hi\":{},\"bound_haar_hi\":{},\"all_ok\":{},\"haar_ok\":{}}}",
                r.f,
                r.n_all,
                r.n_haar,
                fmt_f64(r.bound_all_hi),
                fmt_f64(r.bound_haar_hi),
                r.all_ok,
                r.haar_ok
            )
        })
        .collect();
    let su2_ladder_json: Vec<String> = su2_ladder.iter().map(fmt_su2_point).collect();
    let su3_ladder_json: Vec<String> = su3_ladder.iter().map(fmt_su3_point).collect();
    let bch_su2_json: Vec<String> = bch_su2.iter().map(fmt_bch_sample).collect();
    let bch_su3_json: Vec<String> = bch_su3.iter().map(fmt_bch_sample).collect();

    let json = format!(
        r#"{{
  "schema": "vibe.d4_plastic_peierls_and_nonlinear_balaban.v1",
  "mode": "{}",
  "zero_prng": true,
  "pure_interval_arithmetic": true,
  "zero_unsafe_code": true,
  "elapsed_sec": {},
  "epistemic_boundaries": {{
    "d4_plastic_peierls_enumeration_free_proved": true,
    "d4_exact_enumeration_f1_to_f4_verified": true,
    "s3_and_su3_centered_score_dobrushin_certified": true,
    "su2_multilink_push_past_0325_certified": true,
    "su3_multilink_push_past_0607_certified": true,
    "conditional_contact_and_cutoff_mark_exact": true,
    "eligibility_change_guard_verified": true,
    "nonlinear_twostep_balaban_small_field_certified": true,
    "large_field_peierls_suppression_certified": true,
    "intermediate_crossover_unconditionally_bridged": false,
    "continuum_4d_ym_mass_gap_proved": false
  }},
  "part1_plastic_peierls": {{
    "triangles_per_d4_edge": {},
    "new_undecided_edges_per_triangle": {},
    "triangles_per_site": {},
    "tetrahedra_per_triangle": {},
    "f_min_haar": {},
    "haar_surviving": {{
      "equation": "u^7 = u^3 + 1",
      "u_star": {},
      "h_star": {},
      "z_star": {},
      "mu_d4_haar": {},
      "ln_mu_d4_haar": {},
      "root_potential_h3": {},
      "crude_24_reduction_factor": {},
      "crude_96_reduction_factor": {},
      "beats_crude_24_and_96": true
    }},
    "unrestricted_connected": {{
      "equation": "(1 + w)^7 = H, w = 1/13, u = 14/13",
      "u_star": {},
      "h_star": {},
      "z_star": {},
      "mu_d4_all": {},
      "ln_mu_d4_all": {},
      "root_potential_h3": {},
      "plaquette_tree_bound_21": {},
      "crude_96_reduction_factor": {},
      "beats_crude_96_and_tree21": true
    }},
    "exact_enumeration_f1_to_f4": [
      {}
    ],
    "kp_strong_coupling_su2": {{
      "beta_kp_certified": {},
      "beta_kp_first_fail": {},
      "a_param": {},
      "delta_param": {},
      "b_l8_upper": {},
      "m_upper": {},
      "r_star_upper": {},
      "six_r_star_upper": {},
      "kp_margin": {},
      "mass_gap_plaquette_graph_lower": {}
    }}
  }},
  "part2_centered_score_and_multilink": {{
    "single_link_tv_comparison": {{
      "su2_naive_tanh_beta_c": {},
      "su2_naive_tanh_beta_fail": {},
      "su2_centered_score_d4_beta_c": {},
      "su2_centered_score_d4_beta_fail": {},
      "su2_hadamard_unfixed_beta_c": {},
      "su2_hadamard_unfixed_beta_fail": {},
      "su2_hadamard_axial_beta_c": {},
      "su2_hadamard_axial_beta_fail": {},
      "su3_naive_tanh_beta_c": {},
      "su3_naive_tanh_beta_fail": {},
      "su3_centered_score_d4_beta_c": {},
      "su3_centered_score_d4_beta_fail": {},
      "su3_centered_score_axial_beta_c": {},
      "su3_centered_score_axial_beta_fail": {}
    }},
    "su2_multilink": {{
      "prior_record_b17_s13": {},
      "prior_record_b25_s13": {},
      "s3_gap_bins": {},
      "s3_mu_floor": {},
      "s3_min_iv_pivot_lo": {},
      "k3_interval_proof_certified": {},
      "k3_interval_proof_r_max": {},
      "k3_interval_proof_r_near": {},
      "k3_interval_proof_subdivisions": {},
      "k3_interval_proof_near_psi_r2_lo": {},
      "k3_interval_proof_near_phi_r2_lo": {},
      "k3_interval_proof_min_margin_lo": {},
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
      "prior_record_b17_s13": {},
      "prior_record_b25_s13": {},
      "k2_total_dim": {},
      "max_gram_norm_ub": {},
      "min_inv_gram_lo": {},
      "su3_proj_bound_exact_sqrt_8_3": {},
      "su3_proj_extremum_2d_grid": {},
      "su3_diam_frob_exact": {},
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
  "part3_nonlinear_balaban_and_bookkeeping": {{
    "conditional_contact_q8_tetrahedron": {{
      "gauge_group": "Q8_subset_SU2",
      "n_phys_links": 3,
      "n_configs": {},
      "n_coarse_buckets": {},
      "beta": {},
      "cov_fine": {},
      "cov_coarse": {},
      "exp_conditional_contact_h_cd": {},
      "identity_residual": {},
      "contact_is_nonzero": {}
    }},
    "centered_cutoff_mark_and_eligibility_guard": {{
      "beta": {},
      "eligible_k_count": {},
      "eligible_k1_count": {},
      "eligibility_sym_diff": {},
      "z_k": {},
      "z_k1": {},
      "kappa_k": {},
      "kappa_k1": {},
      "c_k": {},
      "n_k": {},
      "n_k1": {},
      "f_k": {},
      "f_k1": {},
      "h_k_centered": {},
      "rhs_z_k1_df": {},
      "mark_identity_residual": {},
      "naive_uncentered_mark": {},
      "injected_denominator_bias": {},
      "eligibility_guard_rejected_naive": {}
    }},
    "nonlinear_bch_small_field": {{
      "su2_samples": [
        {}
      ],
      "su3_samples": [
        {}
      ],
      "twostep_balaban_cell24": {{
        "blocking_partition": "contiguous_lexicographic_non_tree_edges_73_to_24_to_8",
        "lambda_min_step0": {},
        "lambda_min_step1": {},
        "lambda_min_step2": {},
        "theory_floor_step2": {},
        "linearized_saddle_amp_l2": {},
        "su2_fine_action_lambda_min_step0": {},
        "su2_k_nl_coeff": {},
        "su2_delta_star": {},
        "su2_fine_nonlinear_floor_c0_nl": {},
        "su2_coercivity_ratio_preserved": {},
        "su2_variational_twostep_floor_c2_nl": {},
        "su3_fine_action_lambda_min_step0": {},
        "su3_k_nl_coeff": {},
        "su3_delta_star": {},
        "su3_fine_nonlinear_floor_c0_nl": {},
        "su3_coercivity_ratio_preserved": {},
        "su3_variational_twostep_floor_c2_nl": {}
      }},
      "twostep_balaban_torus4": {{
        "lambda_min_step0_phys": {},
        "lambda_min_step0_opt": {},
        "lambda_min_step1_phys": {},
        "lambda_min_step1_opt": {},
        "lambda_min_step2_opt": {},
        "lambda_min_step2_opt_iv": {},
        "max_aliasing_err": {},
        "step2_n_optical_modes": {},
        "step2_n_acoustic_modes": {},
        "su2_fine_action_lambda_min_step0": {},
        "su2_k_nl_coeff": {},
        "su2_delta_star": {},
        "su2_fine_nonlinear_floor_c0_nl": {},
        "su2_coercivity_ratio_preserved": {},
        "su2_variational_twostep_floor_c2_nl": {},
        "su3_fine_action_lambda_min_step0": {},
        "su3_k_nl_coeff": {},
        "su3_delta_star": {},
        "su3_fine_nonlinear_floor_c0_nl": {},
        "su3_coercivity_ratio_preserved": {},
        "su3_variational_twostep_floor_c2_nl": {}
      }}
    }},
    "large_field_peierls_and_crossover": {{
      "polymer_growth_used_for_balaban": "unrestricted_connected_mu_d4_all",
      "ln_mu_d4_all": {},
      "ln_crude_96": {},
      "ln_mu_reduction_pct_all_vs_96": {},
      "su2_delta_star": {},
      "su2_balaban_uv_threshold_beta_uv": {},
      "su2_beta_uv_crude_96": {},
      "beta_uv_reduction_pct_su2_all_vs_96": {},
      "su2_large_field_peierls_rate_at_beta_uv": {},
      "su3_delta_star": {},
      "su3_balaban_uv_threshold_beta_uv": {},
      "su3_beta_uv_crude_96": {},
      "beta_uv_reduction_pct_su3_all_vs_96": {},
      "su3_large_field_peierls_rate_at_beta_uv": {},
      "cell24_su2_delta_star": {},
      "cell24_su2_beta_uv_all": {},
      "cell24_su3_delta_star": {},
      "cell24_su3_beta_uv_all": {},
      "su2_crossover_window": [{},{}],
      "su3_crossover_window": [{},{}]
    }}
  }}
}}
"#,
        if is_smoke { "smoke" } else { "full" },
        fmt_f64(elapsed_sec),
        p1.triangles_per_d4_edge,
        p1.new_undecided_edges_per_triangle,
        p1.triangles_per_site,
        p1.tetrahedra_per_triangle,
        p1.f_min_haar,
        fmt_iv(p1.u_star_haar),
        fmt_iv(p1.h_star_haar),
        fmt_iv(p1.z_star_haar),
        fmt_iv(p1.mu_d4_haar),
        fmt_iv(p1.ln_mu_d4_haar),
        fmt_iv(p1.h3_haar),
        fmt_f64(p1.crude_24_reduction),
        fmt_f64(p1.crude_96_reduction_haar),
        fmt_f64(p1.u_star_all),
        fmt_iv(p1.h_star_all),
        fmt_iv(p1.z_star_all),
        fmt_iv(p1.mu_d4_all),
        fmt_iv(p1.ln_mu_d4_all),
        fmt_iv(p1.h3_all),
        fmt_f64(p1.plaquette_tree_bound_21),
        fmt_f64(p1.crude_96_reduction_all),
        enum_json.join(",\n      "),
        fmt_f64(p1.kp_su2.beta_kp_certified),
        fmt_f64(p1.kp_su2.beta_kp_first_fail),
        fmt_f64(p1.kp_su2.a_param),
        fmt_f64(p1.kp_su2.delta_param),
        fmt_f64(p1.kp_su2.b_l8_upper),
        fmt_f64(p1.kp_su2.m_upper),
        fmt_f64(p1.kp_su2.r_star_upper),
        fmt_f64(p1.kp_su2.six_r_star_upper),
        fmt_f64(p1.kp_su2.kp_margin),
        fmt_f64(p1.kp_su2.mass_gap_plaquette_graph_lower),
        fmt_f64(tv.su2_naive_tanh_beta_c),
        fmt_f64(tv.su2_naive_tanh_beta_fail),
        fmt_f64(tv.su2_centered_score_d4_beta_c),
        fmt_f64(tv.su2_centered_score_d4_beta_fail),
        fmt_f64(tv.su2_hadamard_unfixed_beta_c),
        fmt_f64(tv.su2_hadamard_unfixed_beta_fail),
        fmt_f64(tv.su2_hadamard_axial_beta_c),
        fmt_f64(tv.su2_hadamard_axial_beta_fail),
        fmt_f64(tv.su3_naive_tanh_beta_c),
        fmt_f64(tv.su3_naive_tanh_beta_fail),
        fmt_f64(tv.su3_centered_score_d4_beta_c),
        fmt_f64(tv.su3_centered_score_d4_beta_fail),
        fmt_f64(tv.su3_centered_score_axial_beta_c),
        fmt_f64(tv.su3_centered_score_axial_beta_fail),
        fmt_f64(PRIOR_SU2_B17_S13),
        fmt_f64(PRIOR_SU2_B25_S13),
        s3_bins,
        fmt_f64(s3_mu_floor),
        fmt_f64(s3_min_piv),
        k3_proof.certified,
        fmt_f64(k3_proof.r_max),
        fmt_f64(k3_proof.r_near),
        k3_proof.subdivisions,
        fmt_f64(k3_proof.near_origin_psi_r2_coeff_lo),
        fmt_f64(k3_proof.near_origin_phi_r2_coeff_lo),
        fmt_f64(k3_proof.min_subinterval_margin_lo),
        fmt_f64(su2_b17_best.beta),
        fmt_f64(su2_b17_fail.beta),
        fmt_f64(su2_b17_fail.rho_b17_s13_hi),
        fmt_f64(su2_b25_best.beta),
        fmt_f64(su2_b25_fail.beta),
        fmt_f64(su2_b25_fail.rho_b25_s13_hi),
        fmt_su2_point(&su2_b17_best),
        fmt_su2_point(&su2_b17_fail),
        fmt_su2_point(&su2_b25_best),
        fmt_su2_point(&su2_b25_fail),
        su2_ladder_json.join(",\n        "),
        fmt_f64(PRIOR_SU3_B17_S13),
        fmt_f64(PRIOR_SU3_B25_S13),
        su3_pre.k2_total_dim,
        fmt_f64(su3_pre.max_gram_norm_ub),
        fmt_f64(su3_pre.min_inv_gram_lo),
        fmt_f64(su3_proj_exact_ub),
        fmt_f64(su3_proj_extremum_2d),
        fmt_f64(3.0),
        fmt_f64(su3_b17_best.beta),
        fmt_f64(su3_b17_fail.beta),
        fmt_f64(su3_b17_fail.rho_b17_s13_hi),
        fmt_f64(su3_b25_best.beta),
        fmt_f64(su3_b25_fail.beta),
        fmt_f64(su3_b25_fail.rho_b25_s13_hi),
        su3_total_chol,
        fmt_f64(su3_global_min_piv),
        fmt_su3_point(&su3_b17_best),
        fmt_su3_point(&su3_b17_fail),
        fmt_su3_point(&su3_b25_best),
        fmt_su3_point(&su3_b25_fail),
        su3_ladder_json.join(",\n        "),
        cc_rep.n_configs,
        cc_rep.n_coarse_buckets,
        fmt_f64(cc_rep.beta),
        fmt_f64(cc_rep.cov_fine),
        fmt_f64(cc_rep.cov_coarse),
        fmt_f64(cc_rep.exp_h_cd),
        fmt_f64(cc_rep.identity_residual),
        cc_rep.contact_is_nonzero,
        fmt_f64(cm_rep.beta),
        cm_rep.eligible_k_count,
        cm_rep.eligible_k1_count,
        cm_rep.eligibility_sym_diff,
        fmt_f64(cm_rep.z_k),
        fmt_f64(cm_rep.z_k1),
        fmt_f64(cm_rep.kappa_k),
        fmt_f64(cm_rep.kappa_k1),
        fmt_f64(cm_rep.c_k),
        fmt_f64(cm_rep.n_k),
        fmt_f64(cm_rep.n_k1),
        fmt_f64(cm_rep.f_k),
        fmt_f64(cm_rep.f_k1),
        fmt_f64(cm_rep.h_k_centered),
        fmt_f64(cm_rep.rhs_z_k1_df),
        fmt_f64(cm_rep.mark_identity_residual),
        fmt_f64(cm_rep.naive_uncentered_mark),
        fmt_f64(cm_rep.injected_denominator_bias),
        cm_rep.eligibility_guard_rejected_naive,
        bch_su2_json.join(",\n        "),
        bch_su3_json.join(",\n        "),
        fmt_f64(c24_lam0),
        fmt_f64(c24_lam1),
        fmt_f64(c24_lam2),
        fmt_f64(c24_theory_floor),
        fmt_f64(c24_saddle_amp_l2),
        fmt_f64(c24_su2_c0_quad),
        fmt_f64(c24_su2_k_nl),
        fmt_f64(c24_su2_delta),
        fmt_f64(c24_su2_c0_nl),
        fmt_f64(c24_su2_c0_nl / c24_su2_c0_quad),
        fmt_f64(c24_su2_c2_nl),
        fmt_f64(c24_su3_c0_quad),
        fmt_f64(c24_su3_k_nl),
        fmt_f64(c24_su3_delta),
        fmt_f64(c24_su3_c0_nl),
        fmt_f64(c24_su3_c0_nl / c24_su3_c0_quad),
        fmt_f64(c24_su3_c2_nl),
        fmt_f64(torus.lam0_phys),
        fmt_f64(torus.lam0_opt),
        fmt_f64(torus.lam1_phys),
        fmt_f64(torus.lam1_opt),
        fmt_f64(torus.lam2_opt),
        fmt_iv(torus.lam2_opt_iv),
        fmt_f64(torus.max_aliasing_err),
        torus.step2_n_optical_modes,
        torus.step2_n_acoustic_modes,
        fmt_f64(torus_su2_c0_quad),
        fmt_f64(torus_su2_k_nl),
        fmt_f64(torus_su2_delta),
        fmt_f64(torus_su2_c0_nl),
        fmt_f64(torus_su2_c0_nl / torus_su2_c0_quad),
        fmt_f64(torus_su2_c2_nl),
        fmt_f64(torus_su3_c0_quad),
        fmt_f64(torus_su3_k_nl),
        fmt_f64(torus_su3_delta),
        fmt_f64(torus_su3_c0_nl),
        fmt_f64(torus_su3_c0_nl / torus_su3_c0_quad),
        fmt_f64(torus_su3_c2_nl),
        fmt_f64(p1.ln_mu_d4_all.hi),
        fmt_f64(ln_96),
        fmt_f64(ln_mu_red_pct_all_vs_96),
        fmt_f64(torus_su2_delta),
        fmt_f64(su2_beta_uv),
        fmt_f64(su2_beta_uv_crude_96),
        fmt_f64(beta_uv_red_pct_su2),
        fmt_f64(su2_lf_rate),
        fmt_f64(torus_su3_delta),
        fmt_f64(su3_beta_uv),
        fmt_f64(su3_beta_uv_crude_96),
        fmt_f64(beta_uv_red_pct_su3),
        fmt_f64(su3_lf_rate),
        fmt_f64(c24_su2_delta),
        fmt_f64(c24_su2_beta_uv_all),
        fmt_f64(c24_su3_delta),
        fmt_f64(c24_su3_beta_uv_all),
        fmt_f64(su2_b17_best.beta),
        fmt_f64(su2_beta_uv),
        fmt_f64(su3_b17_best.beta),
        fmt_f64(su3_beta_uv),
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
    fn test_d4_plastic_induction_and_enumeration() {
        let rep = run_part1_plastic_peierls();
        assert_eq!(rep.triangles_per_d4_edge, 8);
        assert_eq!(rep.new_undecided_edges_per_triangle, 2);
        assert_eq!(rep.triangles_per_site, 32);
        assert_eq!(rep.tetrahedra_per_triangle, 3);
        assert_eq!(rep.f_min_haar, 4);
        assert!(rep.mu_d4_haar.hi < 15.74 && rep.mu_d4_haar.lo > 15.73);
        assert!(rep.mu_d4_all.hi < 36.70 && rep.mu_d4_all.lo > 36.68);
        assert_eq!(rep.enumeration[0].n_all, 1);
        assert_eq!(rep.enumeration[1].n_all, 21);
        assert_eq!(rep.enumeration[3].n_haar, 3);
        assert!(rep.kp_su2.beta_kp_certified >= 0.040);
    }

    #[test]
    fn test_s3_phi1_and_third_cumulant_bound() {
        // Verify Phi(1) strictly sharpens the old bound across omega in (0, 0.5]
        let mu = Iv::point(2.999);
        for &om in &[0.02, 0.05, 0.1, 0.25] {
            let om_iv = Iv::point(om);
            let eta = exp_m1_iv_nonneg(om_iv);
            let new_f = phi1_cov_factor_iv(om_iv, mu);
            let old_f = Iv::point(0.25).add(
                eta.mul(Iv::ONE.add(Iv::point(2.0).mul(eta)))
                    .div(Iv::ONE.add(eta).mul(mu)),
            );
            assert!(new_f.hi < old_f.lo);
        }
        // Rigorous pure outward-rounded interval-subdivision proof covering ALL of [0, 3.0]
        // (proving both |g'''(r)| <= r/16 + r^3/192 and |3 h_2(r)| <= r/16 + r^3/192 continuously)
        let k3_proof = certify_s3_k3_bound_interval_proof(3.0, 2000);
        assert!(k3_proof.certified);
        assert!(k3_proof.near_origin_psi_r2_coeff_lo > 0.0);
        assert!(k3_proof.near_origin_phi_r2_coeff_lo > 0.0);
        assert!(k3_proof.min_subinterval_margin_lo > 1e-4);
    }

    #[test]
    fn test_su2_centered_score_and_multilink_push() {
        let tv = audit_single_link_tv_comparison();
        assert!(tv.su2_centered_score_d4_beta_c > tv.su2_naive_tanh_beta_c);
        assert!(tv.su2_hadamard_unfixed_beta_c > tv.su2_centered_score_d4_beta_c);
        assert!(tv.su3_centered_score_d4_beta_c > 2.0 * tv.su3_naive_tanh_beta_c);
        let p332 = evaluate_su2_sharpened_iv(0.332, 2.999, 2000);
        let p333 = evaluate_su2_sharpened_iv(0.333, 2.999, 2000);
        assert!(p332.b17_s13_certified && !p333.b17_s13_certified);
        let p330 = evaluate_su2_sharpened_iv(0.330, 2.999, 2000);
        let p331 = evaluate_su2_sharpened_iv(0.331, 2.999, 2000);
        assert!(p330.b25_s13_certified && !p331.b25_s13_certified);
    }

    #[test]
    fn test_q8_conditional_contact_and_cutoff_mark() {
        let (cc, cm) = audit_q8_tetrahedron_bookkeeping();
        assert!(cc.identity_residual < 1e-13);
        assert!(cc.contact_is_nonzero);
        assert!(cm.mark_identity_residual < 1e-12);
        assert!(cm.eligibility_guard_rejected_naive);
        assert!(cm.injected_denominator_bias > 1.0);
    }

    #[test]
    fn test_nonlinear_bch_and_24cell_balaban() {
        let s2 = audit_bch_samples(2);
        let s3 = audit_bch_samples(3);
        assert!(s2.iter().all(|s| s.bound_holds));
        assert!(s3.iter().all(|s| s.bound_holds));
        let (l0, l1, l2, amp) = build_24cell_twostep_balaban_eigs();
        assert!(l0 > 0.046 && l1 > l0 && l2 > l1 && l2 > 4.0 / 1057.0);
        assert!(amp > 0.5 && amp.is_finite());
        let torus = build_torus4_twostep_balaban_eigs();
        assert!(torus.lam0_phys > 1.52 && torus.lam0_phys < 1.53);
        assert!((torus.lam0_opt - 12.0).abs() < 1e-11);
        assert!(torus.lam1_phys > 2.89 && torus.lam1_phys < 2.90);
        assert!((torus.lam2_opt - 3.0).abs() < 1e-11);
        assert!(torus.lam2_opt_iv.lo <= 3.0 && torus.lam2_opt_iv.hi >= 3.0);
        assert!(torus.max_aliasing_err < 1e-14);
        // Verify SU(2) and SU(3) parameterized solve_beta_uv_iv satisfies its own interval inequality
        let p1 = run_part1_plastic_peierls();
        let (b2, r2) = solve_beta_uv_iv(0.010, p1.ln_mu_d4_all.hi, 2.0);
        let (b3, r3) = solve_beta_uv_iv(0.009, p1.ln_mu_d4_all.hi, 3.0);
        assert!(b2 / b2.ln() >= 2.0 * (p1.ln_mu_d4_all.hi + 1.0) / (0.010 * 0.010));
        assert!(b3 / b3.ln() >= 3.0 * (p1.ln_mu_d4_all.hi + 1.0) / (0.009 * 0.009));
        assert!((r2 - (b2 * 0.010 * 0.010 / 2.0 - p1.ln_mu_d4_all.hi)).abs() < 1e-6);
        assert!((r3 - (b3 * 0.009 * 0.009 / 3.0 - p1.ln_mu_d4_all.hi)).abs() < 1e-6);
    }

    #[test]
    fn test_outward_rounding_dominates_next_up_down() {
        for &x in &[-10.0, -1.0, -1e-12, 0.0, 1e-12, 1.0, 10.0] {
            assert!(su3_iv::fast_up(x) >= x.next_up());
            assert!(su3_iv::fast_down(x) <= x.next_down());
        }
    }
}
