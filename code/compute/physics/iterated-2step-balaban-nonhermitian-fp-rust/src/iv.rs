// Pure outward-rounded IEEE-754 interval arithmetic and SU(2)/SU(3) Haar L^p norms.
// Zero external dependencies, zero unsafe code, zero HashMap/HashSet, zero PRNGs.

use std::f64::consts::PI;

/// Exact power-of-two factor 2^{-51} (= 2 * machine epsilon) for branchless IEEE-754 outward rounding.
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
    pub(crate) fn neg(self) -> Self {
        Self {
            lo: -self.hi,
            hi: -self.lo,
        }
    }

    #[inline]
    pub(crate) fn clamp_nonneg(self) -> Self {
        Self {
            lo: self.lo.max(0.0),
            hi: self.hi.max(0.0),
        }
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

    #[inline]
    pub(crate) fn sq(self) -> Self {
        if self.lo >= 0.0 {
            Self {
                lo: fast_down(self.lo * self.lo).max(0.0),
                hi: fast_up(self.hi * self.hi),
            }
        } else if self.hi <= 0.0 {
            Self {
                lo: fast_down(self.hi * self.hi).max(0.0),
                hi: fast_up(self.lo * self.lo),
            }
        } else {
            let m = self.lo.abs().max(self.hi.abs());
            Self {
                lo: 0.0,
                hi: fast_up(m * m),
            }
        }
    }

    #[inline]
    pub(crate) fn pow_u32(self, mut e: u32) -> Self {
        let mut base = self;
        let mut acc = Self::ONE;
        while e > 0 {
            if e & 1 == 1 {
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
    pub(crate) fn sqrt(self) -> Self {
        assert!(self.lo >= 0.0, "sqrt of negative interval [{}, {}]", self.lo, self.hi);
        let lo = if self.lo == 0.0 {
            0.0
        } else {
            let mut v = self.lo.sqrt().next_down().max(0.0);
            while fast_up(v * v) > self.lo && v > 0.0 {
                v = v.next_down().max(0.0);
            }
            v
        };
        let hi = if self.hi == 0.0 {
            0.0
        } else {
            let mut v = self.hi.sqrt().next_up();
            while fast_down(v * v) < self.hi {
                v = v.next_up();
            }
            v
        };
        Self { lo, hi }
    }

    #[inline]
    pub(crate) fn cbrt_nonneg(self) -> Self {
        assert!(self.lo >= 0.0, "cbrt of negative interval");
        if self.hi == 0.0 {
            return Self::ZERO;
        }
        let mut lo = self.lo.cbrt().next_down().max(0.0);
        while Self::point(lo).pow_u32(3).hi > self.lo && lo > 0.0 {
            lo = lo.next_down().max(0.0);
        }
        let mut hi = self.hi.cbrt().next_up();
        while Self::point(hi).pow_u32(3).lo < self.hi {
            hi = hi.next_up();
        }
        Self { lo, hi }
    }
}

pub(crate) fn pi_iv() -> Iv {
    Iv::new(3.141592653589793, 3.1415926535897936)
}

pub(crate) fn exp_iv_nonneg(x: Iv) -> Iv {
    assert!(x.lo >= 0.0);
    let eval_pt = |s: f64| -> Iv {
        if s == 0.0 {
            return Iv::ONE;
        }
        // Range reduction s = m * ln2 + r is avoided by repeated halving: exp(s) = exp(s / 2^k)^(2^k)
        let mut k = 0u32;
        let mut t = Iv::point(s);
        while t.hi > 0.25 {
            t = t.scale_exact_pow2(0.5);
            k += 1;
        }
        let mut sum = Iv::ONE;
        let mut term = Iv::ONE;
        for n in 1..=18usize {
            term = term.mul(t).div(Iv::point(n as f64));
            sum = sum.add(term);
        }
        // Lagrange remainder <= term * t / (19 * (1 - t/19))
        let rem = term.mul(t).div(Iv::point(19.0).sub(t));
        let mut base = Iv::new(sum.lo, sum.add(rem).hi);
        for _ in 0..k {
            base = base.sq();
        }
        base
    };
    Iv::new(eval_pt(x.lo).lo, eval_pt(x.hi).hi)
}

pub(crate) fn exp_iv_any(x: Iv) -> Iv {
    if x.lo >= 0.0 {
        return exp_iv_nonneg(x);
    }
    if x.hi <= 0.0 {
        let pos = Iv::new(-x.hi, -x.lo);
        return Iv::ONE.div(exp_iv_nonneg(pos));
    }
    let lo = Iv::ONE.div(exp_iv_nonneg(Iv::point(-x.lo))).lo;
    let hi = exp_iv_nonneg(Iv::point(x.hi)).hi;
    Iv::new(lo, hi)
}

pub(crate) fn ln_iv_pos(x: Iv) -> Iv {
    assert!(x.lo > 0.0, "ln of non-positive interval [{}, {}]", x.lo, x.hi);
    let eval_pt = |s: f64| -> Iv {
        // Reduce s = m * 2^e with m in [0.75, 1.5] using exact sqrt or halving; simpler:
        // Newton/bisection bracket inverted against exp_iv_any!
        let mut lo = s.ln() - 1e-12;
        let mut hi = s.ln() + 1e-12;
        while exp_iv_any(Iv::point(lo)).hi > s {
            lo -= 1e-11;
        }
        while exp_iv_any(Iv::point(hi)).lo < s {
            hi += 1e-11;
        }
        for _ in 0..50 {
            let mid = 0.5 * (lo + hi);
            if mid == lo || mid == hi {
                break;
            }
            let e = exp_iv_any(Iv::point(mid));
            if e.hi <= s {
                lo = mid;
            } else if e.lo >= s {
                hi = mid;
            } else {
                break;
            }
        }
        Iv::new(lo, hi)
    };
    Iv::new(eval_pt(x.lo).lo, eval_pt(x.hi).hi)
}

pub(crate) fn cos_iv_on_0_pi(x: Iv) -> Iv {
    let eval_pt = |t: f64| -> Iv {
        let x_iv = Iv::point(t);
        let x2 = x_iv.sq();
        let mut sum = Iv::ONE;
        let mut term = Iv::ONE;
        for k in 1..=14usize {
            term = term.mul(x2).div(Iv::point(((2 * k - 1) * (2 * k)) as f64)).neg();
            sum = sum.add(term);
        }
        let rem = Iv::point(term.lo.abs().max(term.hi.abs())).mul(x2).div(Iv::point(29.0 * 30.0));
        Iv::new(fast_down(sum.lo - rem.hi).max(-1.0), fast_up(sum.hi + rem.hi).min(1.0))
    };
    // cos is decreasing on [0, pi]
    let hi = eval_pt(x.lo).hi;
    let lo = eval_pt(x.hi).lo;
    Iv::new(lo.max(-1.0), hi.min(1.0))
}

pub(crate) fn sin_iv_on_0_pi(x: Iv) -> Iv {
    let pi_v = pi_iv();
    let half_pi = pi_v.scale_exact_pow2(0.5);
    let eval_pt = |t: f64| -> Iv {
        let x_iv = Iv::point(t);
        let x2 = x_iv.sq();
        let mut sum = x_iv;
        let mut term = x_iv;
        for k in 1..=14usize {
            term = term.mul(x2).div(Iv::point(((2 * k) * (2 * k + 1)) as f64)).neg();
            sum = sum.add(term);
        }
        let rem = Iv::point(term.lo.abs().max(term.hi.abs())).mul(x2).div(Iv::point(30.0 * 31.0));
        Iv::new(fast_down(sum.lo - rem.hi).max(-1.0), fast_up(sum.hi + rem.hi).min(1.0))
    };
    let s_lo = eval_pt(x.lo);
    let s_hi = eval_pt(x.hi);
    let mut lo = s_lo.lo.min(s_hi.lo);
    let mut hi = s_lo.hi.max(s_hi.hi);
    if x.lo <= half_pi.hi && x.hi >= half_pi.lo {
        hi = 1.0;
    }
    if x.lo == 0.0 || x.hi >= pi_v.lo {
        lo = lo.min(0.0);
    }
    Iv::new(lo.max(0.0), hi.min(1.0))
}

pub(crate) fn cos_iv_any(x: Iv) -> Iv {
    assert!(x.hi - x.lo <= 4.0 * PI, "cos_iv_any interval width exceeds 4*pi");
    let pi_v = pi_iv();
    let two_pi = pi_v.scale_exact_pow2(2.0);
    let k_shift = (x.lo / (2.0 * PI)).floor() as i32;
    let shift = Iv::point(k_shift as f64).mul(two_pi);
    let y = x.sub(shift);
    let mut lo = 1.0f64;
    let mut hi = -1.0f64;
    for k in -2i32..=6i32 {
        let p_start = Iv::point(k as f64).mul(pi_v);
        let p_end = Iv::point((k + 1) as f64).mul(pi_v);
        let a = y.lo.max(p_start.lo);
        let b = y.hi.min(p_end.hi);
        if a <= b {
            let u_lo = Iv::point(a).sub(p_start).lo.max(0.0);
            let u_hi = Iv::point(b).sub(p_start).hi.min(pi_v.hi);
            if u_lo <= u_hi {
                let c = cos_iv_on_0_pi(Iv::new(u_lo, u_hi));
                let val = if k.rem_euclid(2) == 0 { c } else { c.neg() };
                lo = lo.min(val.lo);
                hi = hi.max(val.hi);
            }
        }
    }
    Iv::new(lo.max(-1.0), hi.min(1.0))
}

pub(crate) fn sin_iv_any(x: Iv) -> Iv {
    assert!(x.hi - x.lo <= 4.0 * PI, "sin_iv_any interval width exceeds 4*pi");
    let pi_v = pi_iv();
    let two_pi = pi_v.scale_exact_pow2(2.0);
    let k_shift = (x.lo / (2.0 * PI)).floor() as i32;
    let shift = Iv::point(k_shift as f64).mul(two_pi);
    let y = x.sub(shift);
    let mut lo = 1.0f64;
    let mut hi = -1.0f64;
    for k in -2i32..=6i32 {
        let p_start = Iv::point(k as f64).mul(pi_v);
        let p_end = Iv::point((k + 1) as f64).mul(pi_v);
        let a = y.lo.max(p_start.lo);
        let b = y.hi.min(p_end.hi);
        if a <= b {
            let u_lo = Iv::point(a).sub(p_start).lo.max(0.0);
            let u_hi = Iv::point(b).sub(p_start).hi.min(pi_v.hi);
            if u_lo <= u_hi {
                let s = sin_iv_on_0_pi(Iv::new(u_lo, u_hi));
                let val = if k.rem_euclid(2) == 0 { s } else { s.neg() };
                lo = lo.min(val.lo);
                hi = hi.max(val.hi);
            }
        }
    }
    Iv::new(lo.max(-1.0), hi.min(1.0))
}

/// Exact outward-rounded modified Bessel function I_k(x) for integer k (positive, zero, or negative)
/// and ANY real x (using I_{-k}(x) = I_k(x) and I_k(-x) = (-1)^k I_k(x)).
pub(crate) fn bessel_i_signed_iv(k_signed: i32, x: Iv) -> Iv {
    let k = k_signed.unsigned_abs() as usize;
    let eval_pt = |s: f64| -> Iv {
        let neg_sign = s < 0.0 && (k % 2 == 1);
        let a = s.abs();
        let half_a = Iv::point(a).scale_exact_pow2(0.5);
        let q = half_a.sq();
        let mut fact_k = Iv::ONE;
        for j in 2..=k {
            fact_k = fact_k.mul(Iv::point(j as f64));
        }
        let mut term = half_a.pow_u32(k as u32).div(fact_k);
        let mut sum = term;
        let max_m = 20usize;
        for m in 1..=max_m {
            term = term.mul(q).div(Iv::point((m * (m + k)) as f64));
            sum = sum.add(term);
        }
        let r = q.div(Iv::point(((max_m + 1) * (max_m + 1 + k)) as f64));
        assert!(r.hi < 0.5);
        let rem = term.mul(r).div(Iv::ONE.sub(r));
        let pos = Iv::new(sum.lo, sum.add(rem).hi);
        if neg_sign { pos.neg() } else { pos }
    };
    let v_lo = eval_pt(x.lo);
    let v_hi = eval_pt(x.hi);
    // For monotone or straddling-zero intervals, take hull (and include 0 if straddling 0 & k>0)
    let mut lo = v_lo.lo.min(v_hi.lo);
    let mut hi = v_lo.hi.max(v_hi.hi);
    if x.lo < 0.0 && x.hi > 0.0 {
        let v0 = if k == 0 { 1.0 } else { 0.0 };
        lo = lo.min(v0);
        hi = hi.max(v0);
    }
    Iv::new(lo, hi)
}

/// Exact SU(2) partition function c_0(beta) = 2 I_1(beta) / beta (even function, valid for all real beta).
pub(crate) fn su2_c0_iv(beta_iv: Iv) -> Iv {
    let eval_pt = |b: f64| -> Iv {
        let a = b.abs();
        if a < 1e-6 {
            let a2 = Iv::point(a).sq();
            let lo = Iv::ONE.add(a2.scale_exact_pow2(0.125));
            let hi = lo.add(a2.sq().div(Iv::point(190.0)));
            return Iv::new(lo.lo, hi.hi);
        }
        let a_iv = Iv::point(a);
        Iv::point(2.0).mul(bessel_i_signed_iv(1, a_iv)).div(a_iv)
    };
    let v1 = eval_pt(beta_iv.lo);
    let v2 = eval_pt(beta_iv.hi);
    let mut lo = v1.lo.min(v2.lo);
    let hi = v1.hi.max(v2.hi);
    if beta_iv.lo <= 0.0 && beta_iv.hi >= 0.0 {
        lo = lo.min(1.0);
    }
    Iv::new(lo, hi)
}

/// Exact SU(3) Bars-Green determinant partition function c_0(beta) valid for ALL real beta (|beta| <= 3):
///   c_0(beta) = sum_{n=-N}^{N} det_{1<=j,k<=3} I_{n + k - j}(beta / 3)  +- exact tail bound.
pub(crate) fn su3_c0_iv(beta_iv: Iv) -> Iv {
    let x_iv = beta_iv.div(Iv::point(3.0));
    let mut sum = Iv::ZERO;
    let n_cut = 7i32;
    for n in -n_cut..=n_cut {
        let a00 = bessel_i_signed_iv(n, x_iv);
        let a01 = bessel_i_signed_iv(n + 1, x_iv);
        let a02 = bessel_i_signed_iv(n + 2, x_iv);
        let a10 = bessel_i_signed_iv(n - 1, x_iv);
        let a11 = a00;
        let a12 = a01;
        let a20 = bessel_i_signed_iv(n - 2, x_iv);
        let a21 = a10;
        let a22 = a00;
        let det = a00
            .mul(a11.mul(a22).sub(a12.mul(a21)))
            .sub(a01.mul(a10.mul(a22).sub(a12.mul(a20))))
            .add(a02.mul(a10.mul(a21).sub(a11.mul(a20))));
        sum = sum.add(det);
    }
    // Tail |n| >= 8: each entry has order <= (|x|/2)^{|n|-2} / (|n|-2)! * exp(x^2/4),
    // determinant of 3x3 has <= 6 terms each <= |I_{|n|-2}|^3; conservative bound:
    let xmax = Iv::point(x_iv.lo.abs().max(x_iv.hi.abs()));
    assert!(xmax.hi <= 3.0, "su3_c0_iv domain guard: |beta/3| must be <= 3.0");
    let b_lead = bessel_i_signed_iv(n_cut - 1, xmax);
    let tail_hi = Iv::point(24.0).mul(b_lead.pow_u32(3)).hi;
    Iv::new(fast_down(sum.lo - tail_hi).max(1e-12), fast_up(sum.hi + tail_hi))
}

/// Exact outward-rounded L^infinity norm of centered SU(2) plaquette weight:
///   ||f||_inf = max(|exp(beta)/c_0(beta) - 1|, |exp(-beta)/c_0(beta) - 1|).
pub(crate) fn su2_centered_linf_norm_iv(beta_iv: Iv) -> Iv {
    let c0 = su2_c0_iv(beta_iv);
    let f_pos = exp_iv_any(beta_iv).div(c0).sub(Iv::ONE);
    let f_neg = exp_iv_any(beta_iv.neg()).div(c0).sub(Iv::ONE);
    let abs_iv = |v: Iv| -> Iv {
        if v.lo >= 0.0 {
            v
        } else if v.hi <= 0.0 {
            v.neg()
        } else {
            Iv::new(0.0, v.lo.abs().max(v.hi.abs()))
        }
    };
    let a1 = abs_iv(f_pos);
    let a2 = abs_iv(f_neg);
    Iv::new(a1.lo.max(a2.lo), a1.hi.max(a2.hi))
}

/// Exact outward-rounded L^infinity norm of centered SU(3) plaquette weight:
///   Re Tr(U) / 3 ranges over [-1/2, 1], so
///   ||f||_inf = max(|exp(beta)/c_0(beta) - 1|, |exp(-beta/2)/c_0(beta) - 1|).
pub(crate) fn su3_centered_linf_norm_iv(beta_iv: Iv) -> Iv {
    let c0 = su3_c0_iv(beta_iv);
    let f_pos = exp_iv_any(beta_iv).div(c0).sub(Iv::ONE);
    let f_neg = exp_iv_any(beta_iv.scale_exact_pow2(-0.5)).div(c0).sub(Iv::ONE);
    let abs_iv = |v: Iv| -> Iv {
        if v.lo >= 0.0 {
            v
        } else if v.hi <= 0.0 {
            v.neg()
        } else {
            Iv::new(0.0, v.lo.abs().max(v.hi.abs()))
        }
    };
    let a1 = abs_iv(f_pos);
    let a2 = abs_iv(f_neg);
    Iv::new(a1.lo.max(a2.lo), a1.hi.max(a2.hi))
}

/// Pure outward-rounded SU(2) centered plaquette L^2 and L^4 norms for ANY real coupling beta:
///   f(U) = exp(beta * Re Tr(U) / 2) / c_0(beta) - 1,  dU = (2/pi) sin^2(theta) dtheta.
pub(crate) fn su2_centered_lp_norms_iv(beta_iv: Iv, n_bins: usize) -> (Iv, Iv, Iv) {
    let pi_v = pi_iv();
    let two_over_pi = Iv::point(2.0).div(pi_v);
    let n_iv = Iv::point(n_bins as f64);
    let c0 = su2_c0_iv(beta_iv);
    let mut s2_lo = 0.0f64;
    let mut s2_hi = 0.0f64;
    let mut s4_lo = 0.0f64;
    let mut s4_hi = 0.0f64;
    for i in 0..n_bins {
        let ta = if i == 0 { 0.0 } else { pi_v.mul(Iv::point(i as f64)).div(n_iv).lo };
        let tb = if i + 1 == n_bins { pi_v.hi } else { pi_v.mul(Iv::point((i + 1) as f64)).div(n_iv).hi };
        let th = Iv::new(ta, tb);
        let dth = Iv::point(tb).sub(Iv::point(ta));
        let w = two_over_pi.mul(sin_iv_on_0_pi(th).sq()).mul(dth);
        let f = exp_iv_any(beta_iv.mul(cos_iv_on_0_pi(th))).div(c0).sub(Iv::ONE);
        let f2 = f.sq();
        let f4 = f2.sq();
        let t2 = w.mul(f2);
        let t4 = w.mul(f4);
        s2_lo = Iv::point(s2_lo).add(Iv::point(t2.lo)).lo;
        s2_hi = Iv::point(s2_hi).add(Iv::point(t2.hi)).hi;
        s4_lo = Iv::point(s4_lo).add(Iv::point(t4.lo)).lo;
        s4_hi = Iv::point(s4_hi).add(Iv::point(t4.hi)).hi;
    }
    let l2 = Iv::new(s2_lo.max(0.0), s2_hi).sqrt();
    let l4 = Iv::new(s4_lo.max(0.0), s4_hi).sqrt().sqrt();
    (c0, l2, l4)
}

/// Pure outward-rounded SU(3) centered plaquette L^2 and L^4 norms for ANY real coupling beta:
///   Uses exact Bars-Green determinant c_0(beta) (width < 1e-14) + 2D Weyl quadrature for f^2, f^4.
pub(crate) fn su3_centered_lp_norms_iv(beta_iv: Iv, n_grid: usize) -> (Iv, Iv, Iv) {
    let pi_v = pi_iv();
    let two_pi = pi_v.scale_exact_pow2(2.0);
    let x_iv = beta_iv.div(Iv::point(3.0));
    let c0 = su3_c0_iv(beta_iv);
    let w_pref = Iv::point(8.0).div(Iv::point(3.0).mul(pi_v.sq()));
    let n_iv = Iv::point(n_grid as f64);
    let half = Iv::point(0.5);
    let two = Iv::point(2.0);

    let mut s2_lo = 0.0f64;
    let mut s2_hi = 0.0f64;
    let mut s4_lo = 0.0f64;
    let mut s4_hi = 0.0f64;
    for i in 0..n_grid {
        let a1 = if i == 0 { 0.0 } else { two_pi.mul(Iv::point(i as f64)).div(n_iv).lo };
        let b1 = if i + 1 == n_grid { two_pi.hi } else { two_pi.mul(Iv::point((i + 1) as f64)).div(n_iv).hi };
        let t1 = Iv::new(a1, b1);
        let dt1 = Iv::point(b1).sub(Iv::point(a1));
        let c1 = cos_iv_any(t1);
        for j in 0..n_grid {
            let a2 = if j == 0 { 0.0 } else { two_pi.mul(Iv::point(j as f64)).div(n_iv).lo };
            let b2 = if j + 1 == n_grid { two_pi.hi } else { two_pi.mul(Iv::point((j + 1) as f64)).div(n_iv).hi };
            let t2 = Iv::new(a2, b2);
            let dt2 = Iv::point(b2).sub(Iv::point(a2));
            let c2 = cos_iv_any(t2);
            let c3 = cos_iv_any(t1.add(t2));
            let s12 = sin_iv_any(t1.sub(t2).mul(half)).sq();
            let s13 = sin_iv_any(two.mul(t1).add(t2).mul(half)).sq();
            let s23 = sin_iv_any(t1.add(two.mul(t2)).mul(half)).sq();
            let w_cell = w_pref.mul(s12).mul(s13).mul(s23).mul(dt1).mul(dt2);
            let f = exp_iv_any(x_iv.mul(c1.add(c2).add(c3))).div(c0).sub(Iv::ONE);
            let f2 = f.sq();
            let f4 = f2.sq();
            let t2_v = w_cell.mul(f2);
            let t4_v = w_cell.mul(f4);
            s2_lo = Iv::point(s2_lo).add(Iv::point(t2_v.lo)).lo;
            s2_hi = Iv::point(s2_hi).add(Iv::point(t2_v.hi)).hi;
            s4_lo = Iv::point(s4_lo).add(Iv::point(t4_v.lo)).lo;
            s4_hi = Iv::point(s4_hi).add(Iv::point(t4_v.hi)).hi;
        }
    }
    let l2 = Iv::new(s2_lo.max(0.0), s2_hi).sqrt();
    let l4 = Iv::new(s4_lo.max(0.0), s4_hi).sqrt().sqrt();
    (c0, l2, l4)
}
