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
        Iv::new((sum.lo - rem.hi).max(-1.0), (sum.hi + rem.hi).min(1.0))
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
        Iv::new((sum.lo - rem.hi).max(-1.0), (sum.hi + rem.hi).min(1.0))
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

/// Pure outward-rounded SU(2) centered plaquette L^2 and L^4 norms for ANY real coupling beta:
///   f(U) = exp(beta * Re Tr(U) / 2) / c_0(beta) - 1,  dU = (2/pi) sin^2(theta) dtheta.
pub(crate) fn su2_centered_lp_norms_iv(beta_iv: Iv, n_bins: usize) -> (Iv, Iv, Iv) {
    let pi_v = pi_iv();
    let two_over_pi = Iv::point(2.0).div(pi_v);
    let n_iv = Iv::point(n_bins as f64);
    let mut c0_lo = 0.0f64;
    let mut c0_hi = 0.0f64;
    for i in 0..n_bins {
        let ta = if i == 0 { 0.0 } else { pi_v.mul(Iv::point(i as f64)).div(n_iv).lo };
        let tb = if i + 1 == n_bins { pi_v.hi } else { pi_v.mul(Iv::point((i + 1) as f64)).div(n_iv).hi };
        let th = Iv::new(ta, tb);
        let dth = Iv::point(tb).sub(Iv::point(ta));
        let w = two_over_pi.mul(sin_iv_on_0_pi(th).sq()).mul(dth);
        let e = exp_iv_any(beta_iv.mul(cos_iv_on_0_pi(th)));
        let term = w.mul(e);
        c0_lo = Iv::point(c0_lo).add(Iv::point(term.lo)).lo;
        c0_hi = Iv::point(c0_hi).add(Iv::point(term.hi)).hi;
    }
    let c0 = Iv::new(c0_lo.max(1e-12), c0_hi);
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
///   f(U) = exp((beta/3) * (cos t1 + cos t2 + cos(t1+t2))) / c_0(beta) - 1,
///   Weyl measure on [0, 2pi]^2: (8 / (3 pi^2)) sin^2((t1-t2)/2) sin^2((2t1+t2)/2) sin^2((t1+2t2)/2) dt1 dt2.
pub(crate) fn su3_centered_lp_norms_iv(beta_iv: Iv, n_grid: usize) -> (Iv, Iv, Iv) {
    let pi_v = pi_iv();
    let two_pi = pi_v.scale_exact_pow2(2.0);
    let x_iv = beta_iv.div(Iv::point(3.0));
    let w_pref = Iv::point(8.0).div(Iv::point(3.0).mul(pi_v.sq()));
    let n_iv = Iv::point(n_grid as f64);
    let half = Iv::point(0.5);
    let two = Iv::point(2.0);

    // Precompute cell weights and exp values once for exact two-pass (c0 then L^2/L^4)
    let mut cells: Vec<(Iv, Iv)> = Vec::with_capacity(n_grid * n_grid);
    let mut c0_lo = 0.0f64;
    let mut c0_hi = 0.0f64;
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
            let e_cell = exp_iv_any(x_iv.mul(c1.add(c2).add(c3)));
            let term = w_cell.mul(e_cell);
            c0_lo = Iv::point(c0_lo).add(Iv::point(term.lo)).lo;
            c0_hi = Iv::point(c0_hi).add(Iv::point(term.hi)).hi;
            cells.push((w_cell, e_cell));
        }
    }
    let c0 = Iv::new(c0_lo.max(1e-12), c0_hi);
    let mut s2_lo = 0.0f64;
    let mut s2_hi = 0.0f64;
    let mut s4_lo = 0.0f64;
    let mut s4_hi = 0.0f64;
    for &(w_cell, e_cell) in &cells {
        let f = e_cell.div(c0).sub(Iv::ONE);
        let f2 = f.sq();
        let f4 = f2.sq();
        let t2 = w_cell.mul(f2);
        let t4 = w_cell.mul(f4);
        s2_lo = Iv::point(s2_lo).add(Iv::point(t2.lo)).lo;
        s2_hi = Iv::point(s2_hi).add(Iv::point(t2.hi)).hi;
        s4_lo = Iv::point(s4_lo).add(Iv::point(t4.lo)).lo;
        s4_hi = Iv::point(s4_hi).add(Iv::point(t4.hi)).hi;
    }
    let l2 = Iv::new(s2_lo.max(0.0), s2_hi).sqrt();
    let l4 = Iv::new(s4_lo.max(0.0), s4_hi).sqrt().sqrt();
    (c0, l2, l4)
}
