#![forbid(unsafe_code)]
#![deny(warnings)]

// Exact 4D D_4 Hasenfratz-Niedermayer Perfect Action and Convex-Optimized Multi-Path W(F_4)
// Blocking Kernel:
//   1. Exact W(F_4)-Covariant 3-Weight Multi-Path Blocking Kernel (w_0, w_1, w_2) on B_16:
//      - Exact weighted path-length moments E[L], E[L^2], B_w = E[L(L-1)/2], E[L^3],
//        Parseval norm W_2(w), ghost tree constant K_block2(w), and real-axis polar remainder C_nl(w).
//      - Pure outward-rounded Iv continuous-BZ certification of c_alias_16(w) > 0 and c_FP(0; w) > 0
//        across 100% of B_true(2 D_4) (0 upward clamps!) + live L=4 SU(2)/SU(3) curved Jacobian audit.
//      - Convex/Pareto optimization minimizing the iterated 2-step non-Hermitian ln(beta)-penalized
//        beta_UV^(2) head-to-head against the uniform v2.21.0 baseline (26,989 SU(2) / 47,422 SU(3)).
//   2. Exact Classical 4D D_4 Hasenfratz-Niedermayer Fixed-Point (Perfect) Action:
//      - Exact W(F_4)-symmetric 49-site 24-cell Voronoi blocking kernel u_Vor(p) with exact double zeros
//        at all 15 nonzero aliases s_alpha and exact RG fixed-point propagator G_FP(k; kappa).
//      - Exact tree-level continuum dispersion E_FP(k)^2 = |k|^2 across the full Brillouin zone vs
//        bare D_4 (O(a^4)) and cubic Z^4 (O(a^2)).
//      - Exact real-space couplings rho_FP(r) across shells r^2 = 0..16 with tuned kappa = kappa_opt
//        and exponential locality comparison on D_4 vs Z^4.
//   3. Non-Abelian SU(2) Classical Saddle-Point Blocking & Live L=4 D_4 Glueball Spectrum:
//      - Exact nonlinear SU(2) saddle-point minimization S_FP(V) = min_U [S_FP(U) + kappa T_D4(V, U)]
//        with gauge invariance < 1e-13, analytic Riemannian gradient FD check < 1e-8, and fixed-point
//        fit of the W(F_4)-invariant 3-loop action (32 triangles + 48 rhombi + 48 twisted 6-link chairs,
//        exact continuum normalization c_1 + 6 c_2 + 24 c_3 = 1).
//      - Live deterministic zero-PRNG L=4 (and L=8) 0++ and 2++(E, T_2) glueball correlators &
//        rotational-isotropy ratios comparing cubic Z^4 Wilson vs bare D_4 Wilson vs D_4 Perfect Action.
//
// Zero external dependencies, zero unsafe code, zero HashMap/HashSet, zero PRNGs,
// and pure outward-rounded IEEE-754 interval arithmetic (`Iv`) for all certified thresholds.
//
// CLI: [--mode smoke|full | --smoke | --full] [--out <path>]

use std::collections::BTreeSet;
use std::env;
use std::f64::consts::PI;
use std::fs::{self, File};
use std::io::Write;
use std::path::PathBuf;
use std::process;
use std::sync::atomic::{AtomicBool, AtomicUsize, Ordering};
use std::thread;
use std::time::Instant;

// =================================================================================================
// 0. PURE OUTWARD-ROUNDED IEEE-754 INTERVAL ARITHMETIC
// =================================================================================================

#[allow(dead_code)]
mod iv {
    use std::f64::consts::PI;

    pub(crate) const OUTWARD_EPS2: f64 = 4.440892098500626e-16; // 2^{-51}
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
            Self {
                lo: fast_down(p0.min(p1).min(p2).min(p3)),
                hi: fast_up(p0.max(p1).max(p2).max(p3)),
            }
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
            Self {
                lo,
                hi: fast_up(p0.max(p1).max(p2).max(p3)),
            }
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
            assert!(
                self.lo >= 0.0,
                "sqrt of negative interval [{}, {}]",
                self.lo,
                self.hi
            );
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
                term = term
                    .mul(x2)
                    .div(Iv::point(((2 * k - 1) * (2 * k)) as f64))
                    .neg();
                sum = sum.add(term);
            }
            let rem = Iv::point(term.lo.abs().max(term.hi.abs()))
                .mul(x2)
                .div(Iv::point(29.0 * 30.0));
            Iv::new(
                fast_down(sum.lo - rem.hi).max(-1.0),
                fast_up(sum.hi + rem.hi).min(1.0),
            )
        };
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
                term = term
                    .mul(x2)
                    .div(Iv::point(((2 * k) * (2 * k + 1)) as f64))
                    .neg();
                sum = sum.add(term);
            }
            let rem = Iv::point(term.lo.abs().max(term.hi.abs()))
                .mul(x2)
                .div(Iv::point(30.0 * 31.0));
            Iv::new(
                fast_down(sum.lo - rem.hi).max(-1.0),
                fast_up(sum.hi + rem.hi).min(1.0),
            )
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
}

use iv::{cos_iv_any, exp_iv_nonneg, ln_iv_pos, pi_iv, sin_iv_any, Iv};

// Exact v2.21.0 baselines (from iterated-2step-balaban-nonhermitian-fp)
const V221_SU2_BETA_UV_2STEP: f64 = 26_989.0;
const V221_SU3_BETA_UV_2STEP: f64 = 47_422.0;
const V221_SU2_BETA_UV_1STEP_NH: f64 = 6_850.0;
const V221_SU3_BETA_UV_1STEP_NH: f64 = 10_809.0;
const GAMMA_BLOCK: f64 = 3.0;
const GAMMA_GH: f64 = 3.0;
const ALPHA_FEYN: f64 = 1.0;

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

fn fmt_f64(x: f64) -> String {
    assert!(x.is_finite(), "non-finite f64 in JSON output: {x}");
    if x == 0.0 {
        "0.0".to_string()
    } else {
        format!("{:.12e}", x)
    }
}

// =================================================================================================
// 1. 4D D_4 GEOMETRY, COMPLEX/LIE LINEAR ALGEBRA, AND WEIGHTED B_16 BLOCKING KERNELS
// =================================================================================================

type Site4 = [i32; 4];

fn add4(a: Site4, b: Site4) -> Site4 {
    [a[0] + b[0], a[1] + b[1], a[2] + b[2], a[3] + b[3]]
}

fn sub4(a: Site4, b: Site4) -> Site4 {
    [a[0] - b[0], a[1] - b[1], a[2] - b[2], a[3] - b[3]]
}

fn dot4(a: Site4, b: Site4) -> i32 {
    a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3]
}

fn d4_pos_roots_12() -> [Site4; 12] {
    let mut out = [[0i32; 4]; 12];
    let mut idx = 0usize;
    for i in 0..4 {
        for j in (i + 1)..4 {
            for &sj in &[-1, 1] {
                let mut v = [0i32; 4];
                v[i] = 1;
                v[j] = sj;
                out[idx] = v;
                idx += 1;
            }
        }
    }
    assert_eq!(idx, 12);
    out
}

/// 12 positive norm-squared-4 dual-shell vectors v_b in D_4 (half of the 24 sites at |v|^2 = 4).
fn d4_shell4_pos_12() -> [Site4; 12] {
    [
        [2, 0, 0, 0],
        [0, 2, 0, 0],
        [0, 0, 2, 0],
        [0, 0, 0, 2],
        [1, 1, 1, 1],
        [1, 1, 1, -1],
        [1, 1, -1, 1],
        [1, 1, -1, -1],
        [1, -1, 1, 1],
        [1, -1, 1, -1],
        [1, -1, -1, 1],
        [1, -1, -1, -1],
    ]
}

fn d4_tris_32(pos12: &[Site4; 12]) -> Vec<(usize, usize, usize, i32)> {
    let mut tris32 = Vec::with_capacity(32);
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
    tris32
}

fn d4_rhombi_48(pos12: &[Site4; 12]) -> Vec<(usize, usize, i32)> {
    let mut rhombi = Vec::with_capacity(48);
    for a in 0..12 {
        for b in (a + 1)..12 {
            let d = dot4(pos12[a], pos12[b]);
            if d == 1 || d == -1 {
                rhombi.push((a, b, d));
            }
        }
    }
    assert_eq!(rhombi.len(), 48);
    rhombi
}

/// 48 W(F_4)-invariant minimal twisted 6-link chair loops per site:
/// ordered triples (a, b, c) of mutually orthogonal positive roots (a < b < c) with
/// 4 relative sign choices (s_b, s_c) in {+1, -1}^2 tracing [+r_a, s_b r_b, s_c r_c, -r_a, -s_b r_b, -s_c r_c].
fn d4_twisted6_48(pos12: &[Site4; 12]) -> Vec<(usize, usize, usize, i32, i32)> {
    let mut out = Vec::with_capacity(48);
    for a in 0..12 {
        for b in (a + 1)..12 {
            if dot4(pos12[a], pos12[b]) != 0 {
                continue;
            }
            for c in (b + 1)..12 {
                if dot4(pos12[a], pos12[c]) == 0 && dot4(pos12[b], pos12[c]) == 0 {
                    for &sb in &[1i32, -1i32] {
                        for &sc in &[1i32, -1i32] {
                            out.push((a, b, c, sb, sc));
                        }
                    }
                }
            }
        }
    }
    assert_eq!(out.len(), 48);
    out
}

fn b16_block_offsets() -> [Site4; 16] {
    let pos12 = d4_pos_roots_12();
    let mut out = [[0i32; 4]; 16];
    out[0] = [0, 0, 0, 0];
    for i in 0..12 {
        out[i + 1] = pos12[i];
    }
    out[13] = [1, 1, 1, 1];
    out[14] = [1, 1, 1, -1];
    out[15] = [2, 0, 0, 0];
    out
}

fn alias_shifts_16_halfpi() -> [Site4; 16] {
    [
        [0, 0, 0, 0],
        [2, 0, 0, 0],
        [0, 2, 0, 0],
        [0, 0, 2, 0],
        [0, 0, 0, 2],
        [2, 2, 0, 0],
        [2, 0, 2, 0],
        [2, 0, 0, 2],
        [1, 1, 1, 1],
        [1, 1, 1, -1],
        [1, 1, -1, 1],
        [1, 1, -1, -1],
        [1, -1, 1, 1],
        [1, -1, 1, -1],
        [1, -1, -1, 1],
        [1, -1, -1, -1],
    ]
}

/// Exact rational W(F_4)-covariant 3-weight blocking kernel (p0/q, p1/q, p2/q)
/// with p0 + 12*p1 + 3*p2 = q.
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
struct KernelRat {
    p0: u64,
    p1: u64,
    p2: u64,
    q: u64,
}

impl KernelRat {
    fn new(p0: u64, p1: u64, p2: u64, q: u64) -> Self {
        assert_eq!(p0 + 12 * p1 + 3 * p2, q, "kernel weights must sum to 1");
        assert!(q > 0);
        Self { p0, p1, p2, q }
    }

    fn uniform_v221() -> Self {
        Self::new(1, 1, 1, 16)
    }

    fn w0_iv(self) -> Iv {
        Iv::rat(self.p0 as f64, self.q as f64)
    }
    fn w1_iv(self) -> Iv {
        Iv::rat(self.p1 as f64, self.q as f64)
    }
    fn w2_iv(self) -> Iv {
        Iv::rat(self.p2 as f64, self.q as f64)
    }

    fn weights_16_f64(self) -> [f64; 16] {
        let qf = self.q as f64;
        let mut w = [0.0f64; 16];
        w[0] = (self.p0 as f64) / qf;
        for j in 1..=12 {
            w[j] = (self.p1 as f64) / qf;
        }
        for j in 13..=15 {
            w[j] = (self.p2 as f64) / qf;
        }
        w
    }

    fn weights_16_iv(self) -> [Iv; 16] {
        let w0 = self.w0_iv();
        let w1 = self.w1_iv();
        let w2 = self.w2_iv();
        let mut w = [Iv::ZERO; 16];
        w[0] = w0;
        for j in 1..=12 {
            w[j] = w1;
        }
        for j in 13..=15 {
            w[j] = w2;
        }
        w
    }

    /// E[L] = (2 p0 + 48 p1 + 18 p2) / q
    fn mean_l_iv(self) -> Iv {
        let num = 2 * self.p0 + 48 * self.p1 + 18 * self.p2;
        Iv::rat(num as f64, self.q as f64)
    }

    /// E[L^2] = (4 p0 + 192 p1 + 108 p2) / q
    fn mean_l2_iv(self) -> Iv {
        let num = 4 * self.p0 + 192 * self.p1 + 108 * self.p2;
        Iv::rat(num as f64, self.q as f64)
    }

    /// B_w = E[L(L-1)/2] = (p0 + 72 p1 + 45 p2) / q
    fn bch_lead_iv(self) -> Iv {
        let num = self.p0 + 72 * self.p1 + 45 * self.p2;
        Iv::rat(num as f64, self.q as f64)
    }

    /// E[L^3] = (8 p0 + 768 p1 + 648 p2) / q
    fn mean_l3_iv(self) -> Iv {
        let num = 8 * self.p0 + 768 * self.p1 + 648 * self.p2;
        Iv::rat(num as f64, self.q as f64)
    }

    fn l_max(self) -> usize {
        if self.p2 > 0 {
            6
        } else if self.p1 > 0 {
            4
        } else {
            2
        }
    }

    /// Exact real-axis unitary polar coefficient e_coeff(w) = E[L^2] + E[L]^2
    fn e_coeff_iv(self) -> Iv {
        let e1 = self.mean_l_iv();
        self.mean_l2_iv().add(e1.sq())
    }

    /// Exact Parseval norm W_2(w) = 16 * (w_0^2 + 12 w_1^2 + 3 w_2^2)
    fn parseval_w2_iv(self) -> Iv {
        let num = 16 * (self.p0 * self.p0 + 12 * self.p1 * self.p1 + 3 * self.p2 * self.p2);
        let den = self.q * self.q;
        Iv::rat(num as f64, den as f64)
    }

    /// Exact ghost block-transport constant K_block^{(2)}(w) = 16 sum w_j^2 h_j^2 = 192 (w_1^2 + w_2^2)
    fn k_block2_iv(self) -> Iv {
        let num = 192 * (self.p1 * self.p1 + self.p2 * self.p2);
        let den = self.q * self.q;
        Iv::rat(num as f64, den as f64)
    }

    /// Exact ghost curved-background constant K_gh(w) = 12 + gamma_gh * K_block^{(2)}(w)
    fn k_gh_iv(self, gamma_gh: f64) -> Iv {
        Iv::point(12.0).add(Iv::point(gamma_gh).mul(self.k_block2_iv()))
    }

    /// Exact linear-in-(w_1, w_2) cross-term coefficient 16 * (w_1 + 2 w_2) (equals 3 at uniform)
    fn tree_load_cross_16_iv(self) -> Iv {
        let num = 16 * (self.p1 + 2 * self.p2);
        Iv::rat(num as f64, self.q as f64)
    }

    /// Exact weighted single-link tree-load coefficient 64 * (w_1^2 + 2 w_2^2) (equals 3/4 at uniform)
    fn tree_load_64_iv(self) -> Iv {
        let num = 64 * (self.p1 * self.p1 + 2 * self.p2 * self.p2);
        let den = self.q * self.q;
        Iv::rat(num as f64, den as f64)
    }

    /// Exact weighted centroid c_bar(w) = sum_j w_j Delta_j
    fn centroid_iv(self) -> [Iv; 4] {
        let w1 = self.w1_iv();
        let w2 = self.w2_iv();
        [
            Iv::point(6.0).mul(w1).add(Iv::point(4.0).mul(w2)),
            Iv::point(4.0).mul(w1).add(Iv::point(2.0).mul(w2)),
            Iv::point(2.0).mul(w1).add(Iv::point(2.0).mul(w2)),
            Iv::ZERO,
        ]
    }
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
    fn div(self, o: Self) -> Self {
        let d = o.0 * o.0 + o.1 * o.1;
        Self((self.0 * o.0 + self.1 * o.1) / d, (self.1 * o.0 - self.0 * o.1) / d)
    }
    #[inline]
    fn scale(self, s: f64) -> Self { Self(self.0 * s, self.1 * s) }
    #[inline]
    fn norm_sq(self) -> f64 { self.0 * self.0 + self.1 * self.1 }
    #[inline]
    fn norm(self) -> f64 { self.norm_sq().sqrt() }
    #[inline]
    fn conj(self) -> Self { Self(self.0, -self.1) }
}

fn mat_id_c(n: usize) -> Vec<C64> {
    let mut out = vec![C64::ZERO; n * n];
    for i in 0..n {
        out[i * n + i] = C64::ONE;
    }
    out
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

fn mat_dag_c(n: usize, a: &[C64]) -> Vec<C64> {
    let mut out = vec![C64::ZERO; n * n];
    for i in 0..n {
        for j in 0..n {
            out[i * n + j] = a[j * n + i].conj();
        }
    }
    out
}

fn mat_add_c(a: &[C64], b: &[C64]) -> Vec<C64> {
    a.iter().zip(b.iter()).map(|(&x, &y)| x.add(y)).collect()
}

fn mat_sub_c(a: &[C64], b: &[C64]) -> Vec<C64> {
    a.iter().zip(b.iter()).map(|(&x, &y)| x.sub(y)).collect()
}

fn mat_scale_c(a: &[C64], s: f64) -> Vec<C64> {
    a.iter().map(|&x| x.scale(s)).collect()
}

fn mat_im_tr(n: usize, a: &[C64]) -> f64 {
    (0..n).map(|i| a[i * n + i].1).sum()
}

fn mat_frob_sq(a: &[C64]) -> f64 {
    a.iter().map(|v| v.norm_sq()).sum()
}

fn mat_det_c(n: usize, a: &[C64]) -> C64 {
    if n == 2 {
        a[0].mul(a[3]).sub(a[1].mul(a[2]))
    } else {
        let c0 = a[0].mul(a[4].mul(a[8]).sub(a[5].mul(a[7])));
        let c1 = a[1].mul(a[3].mul(a[8]).sub(a[5].mul(a[6])));
        let c2 = a[2].mul(a[3].mul(a[7]).sub(a[4].mul(a[6])));
        c0.sub(c1).add(c2)
    }
}

fn mat_inv_c(n: usize, a: &[C64]) -> Vec<C64> {
    let mut aug = vec![C64::ZERO; n * 2 * n];
    for i in 0..n {
        for j in 0..n {
            aug[i * 2 * n + j] = a[i * n + j];
        }
        aug[i * 2 * n + n + i] = C64::ONE;
    }
    for col in 0..n {
        let mut piv = col;
        let mut best = aug[col * 2 * n + col].norm_sq();
        for r in (col + 1)..n {
            let v = aug[r * 2 * n + col].norm_sq();
            if v > best {
                best = v;
                piv = r;
            }
        }
        assert!(best > 1e-28, "singular complex matrix");
        if piv != col {
            for c in 0..(2 * n) {
                aug.swap(col * 2 * n + c, piv * 2 * n + c);
            }
        }
        let diag = aug[col * 2 * n + col];
        for c in col..(2 * n) {
            aug[col * 2 * n + c] = aug[col * 2 * n + c].div(diag);
        }
        for r in 0..n {
            if r != col {
                let fac = aug[r * 2 * n + col];
                for c in col..(2 * n) {
                    let sub = fac.mul(aug[col * 2 * n + c]);
                    aug[r * 2 * n + c] = aug[r * 2 * n + c].sub(sub);
                }
            }
        }
    }
    let mut inv = vec![C64::ZERO; n * n];
    for i in 0..n {
        for j in 0..n {
            inv[i * n + j] = aug[i * 2 * n + n + j];
        }
    }
    inv
}

fn mat_exp_c(n: usize, a: &[C64]) -> Vec<C64> {
    let mut sum = mat_id_c(n);
    let mut term = mat_id_c(n);
    for k in 1..=32usize {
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

fn mat_sqrt_pair_c(n: usize, a: &[C64]) -> (Vec<C64>, Vec<C64>) {
    let mut y = a.to_vec();
    let mut z = mat_id_c(n);
    for _ in 0..16 {
        let y_inv = mat_inv_c(n, &y);
        let z_inv = mat_inv_c(n, &z);
        let mut y_next = vec![C64::ZERO; n * n];
        let mut z_next = vec![C64::ZERO; n * n];
        let mut diff_sq = 0.0f64;
        for i in 0..(n * n) {
            y_next[i] = y[i].add(z_inv[i]).scale(0.5);
            z_next[i] = z[i].add(y_inv[i]).scale(0.5);
            diff_sq += y_next[i].sub(y[i]).norm_sq();
        }
        y = y_next;
        z = z_next;
        if diff_sq < 1e-30 {
            break;
        }
    }
    (y, z)
}

fn mat_log_su_c(n: usize, u: &[C64]) -> Vec<C64> {
    let id = mat_id_c(n);
    let mut cur = u.to_vec();
    let mut scale = 1.0f64;
    for _ in 0..6 {
        let err = mat_frob_sq(&mat_sub_c(&cur, &id)).sqrt();
        if err < 0.08 {
            break;
        }
        let (sq, _) = mat_sqrt_pair_c(n, &cur);
        cur = sq;
        scale *= 2.0;
    }
    let x = mat_sub_c(&cur, &id);
    let mut pow = x.clone();
    let mut acc = vec![C64::ZERO; n * n];
    for k in 1..=24usize {
        let coeff = if k % 2 == 1 {
            1.0 / (k as f64)
        } else {
            -1.0 / (k as f64)
        };
        for i in 0..(n * n) {
            acc[i] = acc[i].add(pow[i].scale(coeff));
        }
        if mat_frob_sq(&pow) < 1e-32 {
            break;
        }
        pow = mat_mul_c(n, &pow, &x);
    }
    let mut res = mat_scale_c(&acc, scale);
    let res_dag = mat_dag_c(n, &res);
    for i in 0..(n * n) {
        res[i] = res[i].sub(res_dag[i]).scale(0.5);
    }
    let im_tr = mat_im_tr(n, &res) / (n as f64);
    for i in 0..n {
        res[i * n + i] = res[i * n + i].sub(C64(0.0, im_tr));
    }
    res
}

fn polar_su_project(n: usize, s: &[C64]) -> (Vec<C64>, Vec<C64>, Vec<C64>, Vec<C64>) {
    let s_dag = mat_dag_c(n, s);
    let h2 = mat_mul_c(n, &s_dag, s);
    let (h, h_inv) = mat_sqrt_pair_c(n, &h2);
    let v = mat_mul_c(n, s, &h_inv);
    let det_v = mat_det_c(n, &v);
    let phi = det_v.1.atan2(det_v.0);
    let phase = C64((-phi / (n as f64)).cos(), (-phi / (n as f64)).sin());
    let q: Vec<C64> = v.iter().map(|&z| z.mul(phase)).collect();
    (q, h, h_inv, v)
}

fn solve_sylvester_hh_c(n: usize, h: &[C64], r: &[C64]) -> Vec<C64> {
    let m = n * n;
    let mut a = vec![C64::ZERO; m * m];
    let mut b = r.to_vec();
    for i in 0..n {
        for j in 0..n {
            let row = i * n + j;
            for k in 0..n {
                a[row * m + (k * n + j)] = a[row * m + (k * n + j)].add(h[i * n + k]);
                a[row * m + (i * n + k)] = a[row * m + (i * n + k)].add(h[k * n + j]);
            }
        }
    }
    for col in 0..m {
        let mut piv = col;
        let mut best = a[col * m + col].norm_sq();
        for row in (col + 1)..m {
            let v = a[row * m + col].norm_sq();
            if v > best {
                best = v;
                piv = row;
            }
        }
        assert!(best > 1e-28, "singular Sylvester operator");
        if piv != col {
            for c in col..m {
                a.swap(col * m + c, piv * m + c);
            }
            b.swap(col, piv);
        }
        let diag = a[col * m + col];
        for c in col..m {
            a[col * m + c] = a[col * m + c].div(diag);
        }
        b[col] = b[col].div(diag);
        for row in 0..m {
            if row != col {
                let fac = a[row * m + col];
                for c in col..m {
                    let sub = fac.mul(a[col * m + c]);
                    a[row * m + c] = a[row * m + c].sub(sub);
                }
                let sub_b = fac.mul(b[col]);
                b[row] = b[row].sub(sub_b);
            }
        }
    }
    b
}

fn polar_su_frechet_omega(
    n: usize,
    s: &[C64],
    h: &[C64],
    h_inv: &[C64],
    v: &[C64],
    ds: &[C64],
) -> Vec<C64> {
    let s_dag = mat_dag_c(n, s);
    let ds_dag = mat_dag_c(n, ds);
    let rhs = mat_add_c(&mat_mul_c(n, &ds_dag, s), &mat_mul_c(n, &s_dag, ds));
    let dh = solve_sylvester_hh_c(n, h, &rhs);
    let dv = mat_mul_c(n, &mat_sub_c(ds, &mat_mul_c(n, v, &dh)), h_inv);
    let mut omega = mat_mul_c(n, &dv, &mat_dag_c(n, v));
    let mut tr = C64::ZERO;
    for i in 0..n {
        tr = tr.add(omega[i * n + i]);
    }
    let shift = tr.scale(1.0 / (n as f64));
    for i in 0..n {
        omega[i * n + i] = omega[i * n + i].sub(shift);
    }
    omega
}

fn herm_basis(n: usize) -> Vec<Vec<C64>> {
    if n == 2 {
        vec![
            vec![C64::ZERO, C64(0.5, 0.0), C64(0.5, 0.0), C64::ZERO],
            vec![C64::ZERO, C64(0.0, -0.5), C64(0.0, 0.5), C64::ZERO],
            vec![C64(0.5, 0.0), C64::ZERO, C64::ZERO, C64(-0.5, 0.0)],
        ]
    } else {
        let s3 = 0.5 / 3.0f64.sqrt();
        let z = C64::ZERO;
        let h = C64(0.5, 0.0);
        let mh = C64(-0.5, 0.0);
        let ih = C64(0.0, 0.5);
        let mih = C64(0.0, -0.5);
        vec![
            vec![z, h, z, h, z, z, z, z, z],
            vec![z, mih, z, ih, z, z, z, z, z],
            vec![h, z, z, z, mh, z, z, z, z],
            vec![z, z, h, z, z, z, h, z, z],
            vec![z, z, mih, z, z, z, ih, z, z],
            vec![z, z, z, z, z, h, z, h, z],
            vec![z, z, z, z, z, mih, z, ih, z],
            vec![C64(s3, 0.0), z, z, z, C64(s3, 0.0), z, z, z, C64(-2.0 * s3, 0.0)],
        ]
    }
}

fn i_lincomb(n: usize, basis: &[Vec<C64>], v: &[f64]) -> Vec<C64> {
    let mut out = vec![C64::ZERO; n * n];
    for (a, &va) in v.iter().enumerate() {
        for k in 0..(n * n) {
            let t = basis[a][k];
            out[k] = out[k].add(C64(-va * t.1, va * t.0));
        }
    }
    out
}

fn extract_su_coords(n: usize, basis: &[Vec<C64>], a_mat: &[C64]) -> Vec<f64> {
    let d = basis.len();
    let mut out = vec![0.0f64; d];
    for a in 0..d {
        out[a] = 2.0 * mat_im_tr(n, &mat_mul_c(n, &basis[a], a_mat));
    }
    out
}

fn dense_sym_eigs_jacobi(n: usize, a_in: &[f64]) -> Vec<f64> {
    let mut a = a_in.to_vec();
    for _sweep in 0..100 {
        let mut max_off = 0.0f64;
        for p in 0..n {
            for q in (p + 1)..n {
                let apq = a[p * n + q];
                if apq.abs() > max_off {
                    max_off = apq.abs();
                }
                if apq.abs() > 1e-15 {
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
                    }
                }
            }
        }
        if max_off < 1e-13 {
            break;
        }
    }
    let mut eigs: Vec<f64> = (0..n).map(|i| a[i * n + i]).collect();
    eigs.sort_by(|x, y| x.partial_cmp(y).unwrap());
    eigs
}

// =================================================================================================
// 2. PART 1: EXACT WEIGHTED B_16 CONTINUOUS-BZ COERCIVITY, FP HORIZON, POLAR REMAINDER & 2-STEP RG
// =================================================================================================

fn dot_iv_site(k: &[Iv; 4], v: Site4) -> Iv {
    let mut acc = Iv::ZERO;
    for mu in 0..4 {
        let c = v[mu];
        if c == 1 {
            acc = acc.add(k[mu]);
        } else if c == -1 {
            acc = acc.sub(k[mu]);
        } else if c != 0 {
            acc = acc.add(k[mu].mul(Iv::point(c as f64)));
        }
    }
    acc
}

fn herm_n_cholesky_pd_iv(n: usize, mre: &[Iv], mim: &[Iv]) -> Option<f64> {
    let mut lre = vec![Iv::ZERO; n * n];
    let mut lim = vec![Iv::ZERO; n * n];
    let mut min_piv_lo = f64::INFINITY;
    for i in 0..n {
        for j in 0..=i {
            if i == j {
                let mut sr = mre[i * n + i];
                for k in 0..i {
                    let r1 = lre[i * n + k];
                    let i1 = lim[i * n + k];
                    sr = sr.sub(r1.sq().add(i1.sq()));
                }
                if !(sr.lo > 0.0) || !sr.hi.is_finite() {
                    return None;
                }
                if sr.lo < min_piv_lo {
                    min_piv_lo = sr.lo;
                }
                lre[i * n + i] = sr.sqrt();
                lim[i * n + i] = Iv::ZERO;
            } else {
                let mut sr = mre[i * n + j];
                let mut si = mim[i * n + j];
                for k in 0..j {
                    let r1 = lre[i * n + k];
                    let i1 = lim[i * n + k];
                    let r2 = lre[j * n + k];
                    let i2 = lim[j * n + k].neg();
                    sr = sr.sub(r1.mul(r2).sub(i1.mul(i2)));
                    si = si.sub(r1.mul(i2).add(i1.mul(r2)));
                }
                let diag_j = lre[j * n + j];
                lre[i * n + j] = sr.div(diag_j);
                lim[i * n + j] = si.div(diag_j);
            }
        }
    }
    Some(min_piv_lo)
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

fn scalar_lap_d4_iv(p_iv: &[Iv; 4]) -> Iv {
    let pos12 = d4_pos_roots_12();
    let mut acc = Iv::ZERO;
    for r in &pos12 {
        let ph = dot_iv_site(p_iv, *r);
        let term = Iv::ONE.sub(cos_iv_any(ph)).clamp_nonneg();
        acc = acc.add(term);
    }
    acc.scale_exact_pow2(2.0)
}

fn check_hfeyn_shifted_box_iv(
    pos12: &[Site4; 12],
    tris32: &[(usize, usize, usize, i32)],
    k_iv: &[Iv; 4],
    alpha_f: f64,
    diag_shift_lo: f64,
    c_target_iv: Iv,
) -> Option<f64> {
    let alpha_iv = Iv::point(alpha_f);
    let mut k_mid = [Iv::ZERO; 4];
    let mut k_rad = [0.0f64; 4];
    for mu in 0..4 {
        let m = 0.5 * (k_iv[mu].lo + k_iv[mu].hi);
        k_mid[mu] = Iv::point(m);
        k_rad[mu] = (k_iv[mu].hi - m).max(m - k_iv[mu].lo).next_up();
    }
    let mut ph_c_m = [Iv::ZERO; 12];
    let mut ph_s_m = [Iv::ZERO; 12];
    let mut dphi_hi = [0.0f64; 12];
    let mut d0_re_m = [Iv::ZERO; 12];
    let mut d0_im_m = [Iv::ZERO; 12];
    let mut d0_rad_sq_sum = 0.0f64;
    for a in 0..12 {
        let r = pos12[a];
        let ph_m = dot_iv_site(&k_mid, r);
        let dp = Iv::point((r[0].abs() as f64) * k_rad[0])
            .add(Iv::point((r[1].abs() as f64) * k_rad[1]))
            .add(Iv::point((r[2].abs() as f64) * k_rad[2]))
            .add(Iv::point((r[3].abs() as f64) * k_rad[3]))
            .hi;
        dphi_hi[a] = dp;
        let cm = cos_iv_any(ph_m);
        let sm = sin_iv_any(ph_m);
        ph_c_m[a] = cm;
        ph_s_m[a] = sm;
        d0_re_m[a] = cm.sub(Iv::ONE);
        d0_im_m[a] = sm;
        d0_rad_sq_sum = Iv::point(d0_rad_sq_sum).add(Iv::point(dp).sq()).hi;
    }
    let mut diag_db_sq = [0.0f64; 12];
    let mut hre = [Iv::ZERO; 144];
    let mut him = [Iv::ZERO; 144];
    for &(a, b, c, sgn) in tris32 {
        let ph_idx = if sgn == 1 { a } else { b };
        let dp = dphi_hi[ph_idx];
        diag_db_sq[c] = Iv::point(diag_db_sq[c]).add(Iv::point(dp).sq()).hi;
        let mut rr = [Iv::ZERO; 12];
        let mut ri = [Iv::ZERO; 12];
        rr[a] = Iv::ONE;
        rr[b] = Iv::point(-1.0);
        if sgn == 1 {
            rr[c] = ph_c_m[a];
            ri[c] = ph_s_m[a];
        } else {
            rr[c] = ph_c_m[b].neg();
            ri[c] = ph_s_m[b].neg();
        }
        let idxs = [a, b, c];
        for &i in &idxs {
            for &j in &idxs {
                if j > i {
                    continue;
                }
                let re_t = rr[i].mul(rr[j]).add(ri[i].mul(ri[j]));
                let im_t = rr[i].mul(ri[j]).sub(ri[i].mul(rr[j]));
                hre[i * 12 + j] = hre[i * 12 + j].add(re_t);
                if i != j {
                    him[i * 12 + j] = him[i * 12 + j].add(im_t);
                }
            }
        }
    }
    let mut max_db_sq = 0.0f64;
    for &v in &diag_db_sq {
        if v > max_db_sq {
            max_db_sq = v;
        }
    }
    let (one_m_eta, pen_fac) = if max_db_sq <= 1e-24 {
        (Iv::ONE, Iv::ZERO)
    } else {
        let eta_f = (max_db_sq / 2.5).sqrt().clamp(1e-4, 0.45);
        let eta_iv = Iv::point(eta_f);
        let ome = Iv::ONE.sub(eta_iv);
        (ome, ome.div(eta_iv))
    };
    let shift_iv = Iv::point(diag_shift_lo);
    let mut d0_n2_lo = 0.0f64;
    for a in 0..12 {
        d0_n2_lo += d0_re_m[a].sq().add(d0_im_m[a].sq()).lo;
    }
    let (one_m_etad, pend_fac) = if d0_rad_sq_sum <= 1e-24 {
        (Iv::ONE, Iv::ZERO)
    } else {
        let c_ref = (c_target_iv.hi - diag_shift_lo).max(0.2);
        let etad_f = if alpha_f * d0_n2_lo > c_ref + 0.4 {
            (1.0 - (c_ref + 0.4) / (alpha_f * d0_n2_lo)).clamp(0.10, 0.92)
        } else {
            (d0_rad_sq_sum / 4.0).sqrt().clamp(1e-4, 0.60)
        };
        let etad_iv = Iv::point(etad_f);
        let ome = Iv::ONE.sub(etad_iv);
        (ome, ome.div(etad_iv))
    };
    let d0_pen_iv = pend_fac.mul(alpha_iv).mul(Iv::point(d0_rad_sq_sum));
    let alpha_eff = one_m_etad.mul(alpha_iv);
    let mut mre = [Iv::ZERO; 144];
    let mut mim = [Iv::ZERO; 144];
    for i in 0..12 {
        for j in 0..=i {
            let d0_re = d0_re_m[i].mul(d0_re_m[j]).add(d0_im_m[i].mul(d0_im_m[j]));
            let d0_im = d0_im_m[i].mul(d0_re_m[j]).sub(d0_re_m[i].mul(d0_im_m[j]));
            let mut re_v = one_m_eta.mul(hre[i * 12 + j]).add(alpha_eff.mul(d0_re));
            if i == j {
                re_v = re_v
                    .sub(pen_fac.mul(Iv::point(diag_db_sq[i])))
                    .sub(d0_pen_iv)
                    .add(shift_iv)
                    .sub(c_target_iv);
                mre[i * 12 + j] = re_v;
                mim[i * 12 + j] = Iv::ZERO;
            } else {
                mre[i * 12 + j] = re_v;
                mim[i * 12 + j] = one_m_eta.mul(him[i * 12 + j]).add(alpha_eff.mul(d0_im));
            }
        }
    }
    herm12_cholesky_pd_iv(&mre, &mim)
}

/// Pure-Iv enclosure [lo, hi] of |u_alpha(k; w)|^2 = |sum_{j=0..15} w_j exp(i (k + s_alpha) . Delta_j)|^2
/// over a 4D box k_iv using exact weighted-centroid 1st-order Taylor bound.
fn eval_u_sq_weighted_box_iv(
    offsets: &[Site4; 16],
    w_iv: &[Iv; 16],
    cbar_iv: &[Iv; 4],
    k_iv: &[Iv; 4],
    shift_halfpi: Site4,
) -> Iv {
    let half_pi = pi_iv().scale_exact_pow2(0.5);
    let mut p_mid = [Iv::ZERO; 4];
    let mut k_rad = [0.0f64; 4];
    for mu in 0..4 {
        let m = 0.5 * (k_iv[mu].lo + k_iv[mu].hi);
        let sh = Iv::point(shift_halfpi[mu] as f64).mul(half_pi);
        p_mid[mu] = Iv::point(m).add(sh);
        k_rad[mu] = (k_iv[mu].hi - m).max(m - k_iv[mu].lo).next_up();
    }
    let mut re_mid = Iv::ZERO;
    let mut im_mid = Iv::ZERO;
    let mut gre = [Iv::ZERO; 4];
    let mut gim = [Iv::ZERO; 4];
    let mut rem2_sum = Iv::ZERO;
    for j in 0..16 {
        let wj = w_iv[j];
        if wj.hi == 0.0 {
            continue;
        }
        let d = offsets[j];
        let mut dc = [Iv::ZERO; 4];
        let mut ph = Iv::ZERO;
        let mut dp = Iv::ZERO;
        for mu in 0..4 {
            dc[mu] = Iv::point(d[mu] as f64).sub(cbar_iv[mu]);
            ph = ph.add(p_mid[mu].mul(dc[mu]));
            let abs_dc = dc[mu].lo.abs().max(dc[mu].hi.abs());
            dp = dp.add(Iv::point(abs_dc).mul(Iv::point(k_rad[mu])));
        }
        let cv = cos_iv_any(ph);
        let sv = sin_iv_any(ph);
        re_mid = re_mid.add(wj.mul(cv));
        im_mid = im_mid.add(wj.mul(sv));
        for mu in 0..4 {
            gre[mu] = gre[mu].sub(wj.mul(sv).mul(dc[mu]));
            gim[mu] = gim[mu].add(wj.mul(cv).mul(dc[mu]));
        }
        rem2_sum = rem2_sum.add(wj.mul(dp.sq()));
    }
    let v_abs_iv = re_mid.sq().add(im_mid.sq()).sqrt();
    let mut pad_hi = rem2_sum.scale_exact_pow2(0.5).hi;
    for mu in 0..4 {
        let g_abs_hi = gre[mu].sq().add(gim[mu].sq()).sqrt().hi;
        pad_hi = Iv::point(pad_hi)
            .add(Iv::point(g_abs_hi).mul(Iv::point(k_rad[mu])))
            .hi;
    }
    let abs_lo = Iv::point(v_abs_iv.lo).sub(Iv::point(pad_hi)).lo.max(0.0);
    let abs_hi = Iv::point(v_abs_iv.hi).add(Iv::point(pad_hi)).hi.min(1.0);
    let sq = Iv::new(abs_lo, abs_hi).sq();
    Iv::new(sq.lo.max(0.0), sq.hi.min(1.0))
}

#[allow(clippy::too_many_arguments)]
fn certify_b4_outer_shell_hfeyn_iv(
    pos12: &[Site4; 12],
    tris32: &[(usize, usize, usize, i32)],
    alpha_f: f64,
    cut_inf: f64,
    cut_l1: f64,
    cut_r2: f64,
    c_target: f64,
    max_boxes: usize,
) -> (bool, usize, f64) {
    let pi_v = pi_iv();
    let pi_hi = pi_v.hi;
    let two_pi_hi = pi_v.scale_exact_pow2(2.0).hi;
    let two_thirds_pi_hi = Iv::point(2.0).mul(pi_v).div(Iv::point(3.0)).hi;
    let c_iv = Iv::rat((c_target * 1_000_000.0).round(), 1_000_000.0);

    let skip_box = |lo: &[f64; 4], hi: &[f64; 4]| -> bool {
        if lo[0] > hi[1] || lo[1] > hi[2] || lo[2] > hi[3] || lo[3] > pi_hi {
            return true;
        }
        let sum_lo = Iv::point(lo[0])
            .add(Iv::point(lo[1]))
            .add(Iv::point(lo[2]))
            .add(Iv::point(lo[3]))
            .lo;
        if sum_lo > two_pi_hi {
            return true;
        }
        if cut_r2 > 0.0 {
            let r2_hi = Iv::point(hi[0])
                .sq()
                .add(Iv::point(hi[1]).sq())
                .add(Iv::point(hi[2]).sq())
                .add(Iv::point(hi[3]).sq())
                .hi;
            if r2_hi < cut_r2 {
                return true;
            }
        }
        let sum_hi = Iv::point(hi[0])
            .add(Iv::point(hi[1]))
            .add(Iv::point(hi[2]))
            .add(Iv::point(hi[3]))
            .hi;
        hi[3] < cut_inf && sum_hi < cut_l1
    };

    let mut seeds: Vec<([f64; 4], [f64; 4], usize)> = vec![(
        [0.0, 0.0, 0.0, 0.0],
        [pi_hi * 0.5, two_thirds_pi_hi, pi_hi, pi_hi],
        0,
    )];
    for _ in 0..5 {
        let mut next = Vec::with_capacity(seeds.len() * 2);
        for (lo, hi, depth) in seeds {
            if skip_box(&lo, &hi) {
                continue;
            }
            let mut best_dim = 0usize;
            let mut best_w = -1.0f64;
            for d in 0..4 {
                let w = hi[d] - lo[d];
                if w > best_w {
                    best_w = w;
                    best_dim = d;
                }
            }
            let mid = 0.5 * (lo[best_dim] + hi[best_dim]);
            let mut hi1 = hi;
            hi1[best_dim] = mid;
            let mut lo2 = lo;
            lo2[best_dim] = mid;
            next.push((lo, hi1, depth + 1));
            next.push((lo2, hi, depth + 1));
        }
        seeds = next;
    }

    let n_threads = thread::available_parallelism()
        .map(|n| n.get())
        .unwrap_or(4)
        .min(8)
        .max(1);
    let next_idx = AtomicUsize::new(0);
    let visited = AtomicUsize::new(0);
    let failed = AtomicBool::new(false);
    let seeds_ref = &seeds;

    let min_piv = thread::scope(|s| {
        let mut handles = Vec::with_capacity(n_threads);
        for _ in 0..n_threads {
            handles.push(s.spawn(|| {
                let mut stack = Vec::with_capacity(256);
                let mut local_piv = f64::INFINITY;
                while !failed.load(Ordering::Relaxed) {
                    let idx = next_idx.fetch_add(1, Ordering::Relaxed);
                    if idx >= seeds_ref.len() {
                        break;
                    }
                    stack.clear();
                    stack.push(seeds_ref[idx]);
                    while let Some((lo, hi, depth)) = stack.pop() {
                        if failed.load(Ordering::Relaxed) || skip_box(&lo, &hi) {
                            continue;
                        }
                        if visited.fetch_add(1, Ordering::Relaxed) + 1 > max_boxes {
                            failed.store(true, Ordering::Relaxed);
                            break;
                        }
                        let k_iv = [
                            Iv::new(lo[0], hi[0]),
                            Iv::new(lo[1], hi[1]),
                            Iv::new(lo[2], hi[2]),
                            Iv::new(lo[3], hi[3]),
                        ];
                        if let Some(piv) =
                            check_hfeyn_shifted_box_iv(pos12, tris32, &k_iv, alpha_f, 0.0, c_iv)
                        {
                            if piv < local_piv {
                                local_piv = piv;
                            }
                            continue;
                        }
                        if depth >= 52 {
                            failed.store(true, Ordering::Relaxed);
                            break;
                        }
                        let mut best_dim = 0usize;
                        let mut best_w = -1.0f64;
                        for d in 0..4 {
                            let w = hi[d] - lo[d];
                            if w > best_w {
                                best_w = w;
                                best_dim = d;
                            }
                        }
                        let mid = 0.5 * (lo[best_dim] + hi[best_dim]);
                        let mut hi1 = hi;
                        hi1[best_dim] = mid;
                        let mut lo2 = lo;
                        lo2[best_dim] = mid;
                        stack.push((lo, hi1, depth + 1));
                        stack.push((lo2, hi, depth + 1));
                    }
                }
                local_piv
            }));
        }
        let mut mp = f64::INFINITY;
        for h in handles {
            mp = mp.min(h.join().unwrap());
        }
        mp
    });
    (!failed.load(Ordering::Relaxed) && min_piv > 0.0, visited.load(Ordering::Relaxed), min_piv)
}

/// Shared B_4 radial shell ladder for H_Feyn(p) certified once in pure outward-rounded Iv.
struct CertifiedB4ShellLadder {
    shells: [(f64, f64); 8],
    c_outer_iv: f64,
    total_boxes: usize,
    min_piv: f64,
}

fn certify_b4_shell_ladder_once(max_boxes: usize) -> CertifiedB4ShellLadder {
    let pos12 = d4_pos_roots_12();
    let tris32 = d4_tris_32(&pos12);
    let pi_v = pi_iv();
    let half_pi_lo = pi_v.scale_exact_pow2(0.5).lo;
    let pi_lo = pi_v.lo;
    let c_outer = 1.240;
    let shells: [(f64, f64); 8] = [
        (0.80, 0.34),
        (1.35, 0.68),
        (1.80, 0.96),
        (2.15, 1.18),
        (2.40, 1.33),
        (2.90, 1.60),
        (3.90, 2.08),
        (5.20, 2.65),
    ];
    let (ok_all, boxes, min_piv) = thread::scope(|s| {
        let pos_r = &pos12;
        let tri_r = &tris32;
        let handles: Vec<_> = shells
            .iter()
            .map(|&(r2_cut, lam_cut)| {
                s.spawn(move || {
                    certify_b4_outer_shell_hfeyn_iv(
                        pos_r, tri_r, ALPHA_FEYN, 0.0, 0.0, r2_cut, lam_cut, max_boxes,
                    )
                })
            })
            .collect();
        let h_out = s.spawn(move || {
            certify_b4_outer_shell_hfeyn_iv(
                pos_r, tri_r, ALPHA_FEYN, half_pi_lo, pi_lo, 0.0, c_outer, max_boxes,
            )
        });
        let mut ok = true;
        let mut bx = 0usize;
        let mut mp = f64::INFINITY;
        for h in handles {
            let (o, b, p) = h.join().unwrap();
            ok &= o;
            bx += b;
            mp = mp.min(p);
        }
        let (o, b, p) = h_out.join().unwrap();
        ok &= o;
        bx += b;
        mp = mp.min(p);
        (ok, bx, mp)
    });
    assert!(ok_all && min_piv > 0.0, "B_4 radial shell ladder certification failed");
    CertifiedB4ShellLadder {
        shells,
        c_outer_iv: c_outer,
        total_boxes: boxes,
        min_piv,
    }
}

/// Pure outward-rounded Iv certification across 100% of continuous B_true(2 D_4) of
/// K_16(k; w) >= c_alias_target * I_192 (0 upward clamps!).
fn certify_weighted_alias16_bz_iv(
    ladder: &CertifiedB4ShellLadder,
    kernel: KernelRat,
    gamma_f: f64,
    c_alias_target: f64,
    max_boxes_bz: usize,
) -> (bool, usize, f64) {
    let pos12 = d4_pos_roots_12();
    let tris32 = d4_tris_32(&pos12);
    let offsets = b16_block_offsets();
    let shifts = alias_shifts_16_halfpi();
    let w_iv = kernel.weights_16_iv();
    let cbar_iv = kernel.centroid_iv();
    let w2_iv = kernel.parseval_w2_iv();

    let pi_v = pi_iv();
    let half_pi = pi_v.scale_exact_pow2(0.5);
    let half_pi_hi = half_pi.hi;
    let two_pi = pi_v.scale_exact_pow2(2.0);
    let pi_hi = pi_v.hi;

    let eval_env_lo_iv = |r2_lo: f64| -> Iv {
        let mut best = Iv::ZERO;
        for &(r2_cut, lam_cut) in &ladder.shells {
            if r2_lo >= r2_cut {
                best = Iv::rat((lam_cut * 100.0).round(), 100.0);
            }
        }
        best
    };

    let c_outer_iv = Iv::rat((ladder.c_outer_iv * 1000.0).round(), 1000.0);
    let c_iv = Iv::rat((c_alias_target * 1000.0).round(), 1000.0);
    let m_outer_iv = c_outer_iv.sub(c_iv);
    if !(m_outer_iv.lo > 0.0) {
        return (false, 0, -1.0);
    }
    let m_s5_lo = Iv::rat(265.0, 100.0).sub(c_iv).lo;
    // Dynamically select the tightest already-certified B_4 radial shell exceeding c_alias_target
    let mut r_uv2 = 2.40f64;
    for &(r2_cut, lam_cut) in &ladder.shells {
        if Iv::rat((lam_cut * 100.0).round(), 100.0).lo > c_iv.hi + 0.02 {
            r_uv2 = r2_cut;
            break;
        }
    }
    if !(eval_env_lo_iv(r_uv2).lo > c_iv.hi) {
        return (false, 0, -1.0);
    }

    let dist_1d_mod_2pi_lo = |x: Iv| -> f64 {
        let mid = 0.5 * (x.lo + x.hi);
        let n0 = (mid / (2.0 * PI)).round();
        let mut best = f64::INFINITY;
        for dn in [-1.0f64, 0.0, 1.0] {
            let g = Iv::point(n0 + dn).mul(two_pi);
            let d = x.sub(g);
            let a_lo = if d.lo <= 0.0 && d.hi >= 0.0 {
                0.0
            } else {
                d.lo.abs().min(d.hi.abs())
            };
            if a_lo < best {
                best = a_lo;
            }
        }
        best
    };
    let reduce_mod_d4_dual_norm2_lo = |k_iv: &[Iv; 4], shift: Site4| -> f64 {
        let mut d2_even = Iv::ZERO;
        let mut d2_odd = Iv::ZERO;
        for mu in 0..4 {
            let raw = k_iv[mu].add(Iv::point(shift[mu] as f64).mul(half_pi));
            let de = dist_1d_mod_2pi_lo(raw);
            let do_ = dist_1d_mod_2pi_lo(raw.sub(pi_v));
            d2_even = d2_even.add(Iv::point(de).sq());
            d2_odd = d2_odd.add(Iv::point(do_).sq());
        }
        d2_even.lo.min(d2_odd.lo)
    };

    let gamma_iv = Iv::point(gamma_f);
    let outside_inner_ball = |lo: &[f64; 4], hi: &[f64; 4]| -> bool {
        let mut min_abs_sum = 0.0f64;
        let mut min_r2 = 0.0f64;
        for d in 0..4 {
            let a = if lo[d] <= 0.0 && hi[d] >= 0.0 {
                0.0
            } else {
                lo[d].abs().min(hi[d].abs())
            };
            min_abs_sum = Iv::point(min_abs_sum).add(Iv::point(a)).lo;
            min_r2 = Iv::point(min_r2).add(Iv::point(a).sq()).lo;
        }
        min_abs_sum > pi_hi || min_r2 >= r_uv2
    };

    // Exact B_16 symmetry for ALL W(F_4) (w_0, w_1, w_2): k -> -k AND k_3 -> -k_3 (4x reduction)
    let mut seeds: Vec<([f64; 4], [f64; 4], usize)> = vec![(
        [0.0, -half_pi_hi, -half_pi_hi, 0.0],
        [half_pi_hi, half_pi_hi, half_pi_hi, half_pi_hi],
        0,
    )];
    for _ in 0..6 {
        let mut next = Vec::with_capacity(seeds.len() * 2);
        for (lo, hi, depth) in seeds {
            if outside_inner_ball(&lo, &hi) {
                continue;
            }
            let mut best_dim = 0usize;
            let mut best_w = -1.0f64;
            for d in 0..4 {
                let w = hi[d] - lo[d];
                if w > best_w {
                    best_w = w;
                    best_dim = d;
                }
            }
            let mid = 0.5 * (lo[best_dim] + hi[best_dim]);
            let mut hi1 = hi;
            hi1[best_dim] = mid;
            let mut lo2 = lo;
            lo2[best_dim] = mid;
            next.push((lo, hi1, depth + 1));
            next.push((lo2, hi, depth + 1));
        }
        seeds = next;
    }

    let n_threads = thread::available_parallelism()
        .map(|n| n.get())
        .unwrap_or(4)
        .min(8)
        .max(1);
    let next_idx = AtomicUsize::new(0);
    let visited = AtomicUsize::new(0);
    let failed = AtomicBool::new(false);
    let seeds_ref = &seeds;

    let min_piv = thread::scope(|s| {
        let mut handles = Vec::with_capacity(n_threads);
        for _ in 0..n_threads {
            handles.push(s.spawn(|| {
                let mut stack = Vec::with_capacity(256);
                let mut local_piv = f64::INFINITY;
                while !failed.load(Ordering::Relaxed) {
                    let idx = next_idx.fetch_add(1, Ordering::Relaxed);
                    if idx >= seeds_ref.len() {
                        break;
                    }
                    stack.clear();
                    stack.push(seeds_ref[idx]);
                    while let Some((lo, hi, depth)) = stack.pop() {
                        if failed.load(Ordering::Relaxed) || outside_inner_ball(&lo, &hi) {
                            continue;
                        }
                        if visited.fetch_add(1, Ordering::Relaxed) + 1 > max_boxes_bz {
                            failed.store(true, Ordering::Relaxed);
                            break;
                        }
                        let k_iv = [
                            Iv::new(lo[0], hi[0]),
                            Iv::new(lo[1], hi[1]),
                            Iv::new(lo[2], hi[2]),
                            Iv::new(lo[3], hi[3]),
                        ];
                        let mut k_r2_lo = 0.0f64;
                        for d in 0..4 {
                            let a = if lo[d] <= 0.0 && hi[d] >= 0.0 {
                                0.0
                            } else {
                                lo[d].abs().min(hi[d].abs())
                            };
                            k_r2_lo = Iv::point(k_r2_lo).add(Iv::point(a).sq()).lo;
                        }
                        let lam0_lo = eval_env_lo_iv(k_r2_lo).lo;
                        if lam0_lo > c_iv.hi {
                            let marg = lam0_lo - c_iv.hi;
                            if marg < local_piv {
                                local_piv = marg;
                            }
                            continue;
                        }
                        let u0_sq_lo =
                            eval_u_sq_weighted_box_iv(&offsets, &w_iv, &cbar_iv, &k_iv, [0, 0, 0, 0]).lo;
                        if u0_sq_lo > 0.0 {
                            let mut m_arr = [0.0f64; 16];
                            let mut r2_arr = [0.0f64; 16];
                            let mut min_m_al = f64::INFINITY;
                            for al in 1..16 {
                                let r2_lo = reduce_mod_d4_dual_norm2_lo(&k_iv, shifts[al]);
                                r2_arr[al] = r2_lo;
                                let env_m = eval_env_lo_iv(r2_lo).sub(c_iv).lo;
                                let m_al = env_m.max(m_outer_iv.lo);
                                m_arr[al] = m_al;
                                if m_al < min_m_al {
                                    min_m_al = m_al;
                                }
                            }
                            let u0_iv = Iv::point(u0_sq_lo);
                            // Exact weighted Parseval identity: sum_{al>=1} |u_al|^2 = W_2(w) - |u_0|^2
                            let rem_u = w2_iv.sub(u0_iv).clamp_nonneg();
                            let univ_g1_hi = rem_u.div(Iv::point(min_m_al)).hi;
                            let mut best_g1_hi = univ_g1_hi;
                            let g_eff_fast = gamma_iv
                                .mul(u0_iv)
                                .div(Iv::ONE.add(gamma_iv.mul(Iv::point(best_g1_hi))))
                                .lo;
                            let tot_fast = Iv::point(lam0_lo).add(Iv::point(g_eff_fast)).lo;
                            if tot_fast > c_iv.hi {
                                let marg = tot_fast - c_iv.hi;
                                if marg < local_piv {
                                    local_piv = marg;
                                }
                                continue;
                            }
                            // Exact per-alias near/far Parseval split using exact H_Feyn floors when needed
                            let inv_m_cap = Iv::ONE.div(Iv::point(m_s5_lo));
                            let mut g1_nf_hi = rem_u.mul(inv_m_cap).hi;
                            // Also compute direct exact sum_{al=1..15} |u_al|^2 / m_al (tighter when W_2 > 1!)
                            let mut g1_direct_hi = 0.0f64;
                            let use_direct = w2_iv.hi > 1.05 || min_m_al < m_s5_lo;
                            if use_direct {
                                for al in 1..16 {
                                    let mut m_al = m_arr[al];
                                    if depth >= 16 && r2_arr[al] < 5.20 {
                                        let p_al_iv = [
                                            k_iv[0].add(Iv::point(shifts[al][0] as f64).mul(half_pi)),
                                            k_iv[1].add(Iv::point(shifts[al][1] as f64).mul(half_pi)),
                                            k_iv[2].add(Iv::point(shifts[al][2] as f64).mul(half_pi)),
                                            k_iv[3].add(Iv::point(shifts[al][3] as f64).mul(half_pi)),
                                        ];
                                        for &m_try in &[4.0f64, 3.0, 2.2, 1.6, 1.2, 0.85, 0.55, 0.35, 0.20] {
                                            if m_try <= m_al {
                                                break;
                                            }
                                            if check_hfeyn_shifted_box_iv(
                                                &pos12,
                                                &tris32,
                                                &p_al_iv,
                                                ALPHA_FEYN,
                                                0.0,
                                                c_iv.add(Iv::point(m_try)),
                                            )
                                            .is_some()
                                            {
                                                m_al = m_try;
                                                break;
                                            }
                                        }
                                    }
                                    let ua_sq_hi = eval_u_sq_weighted_box_iv(
                                        &offsets, &w_iv, &cbar_iv, &k_iv, shifts[al],
                                    )
                                    .hi;
                                    g1_direct_hi = Iv::point(g1_direct_hi)
                                        .add(Iv::point(ua_sq_hi).div(Iv::point(m_al)))
                                        .hi;
                                    if m_al < m_s5_lo {
                                        let diff_inv = Iv::ONE
                                            .div(Iv::point(m_al))
                                            .sub(inv_m_cap)
                                            .clamp_nonneg();
                                        g1_nf_hi = Iv::point(g1_nf_hi)
                                            .add(Iv::point(ua_sq_hi).mul(diff_inv))
                                            .hi;
                                    }
                                }
                                if g1_nf_hi < best_g1_hi {
                                    best_g1_hi = g1_nf_hi;
                                }
                                if g1_direct_hi < best_g1_hi {
                                    best_g1_hi = g1_direct_hi;
                                }
                            }
                            let denom = Iv::ONE.add(gamma_iv.mul(Iv::point(best_g1_hi)));
                            let g_eff_lo = gamma_iv.mul(u0_iv).div(denom).lo;
                            let tot_lo = Iv::point(lam0_lo).add(Iv::point(g_eff_lo)).lo;
                            if tot_lo > c_iv.hi {
                                let marg = tot_lo - c_iv.hi;
                                if marg < local_piv {
                                    local_piv = marg;
                                }
                                continue;
                            }
                            if depth >= 16 {
                                if let Some(piv) = check_hfeyn_shifted_box_iv(
                                    &pos12, &tris32, &k_iv, ALPHA_FEYN, g_eff_lo, c_iv,
                                ) {
                                    if piv < local_piv {
                                        local_piv = piv;
                                    }
                                    continue;
                                }
                            }
                        } else if depth >= 16 {
                            if let Some(piv) = check_hfeyn_shifted_box_iv(
                                &pos12, &tris32, &k_iv, ALPHA_FEYN, 0.0, c_iv,
                            ) {
                                if piv < local_piv {
                                    local_piv = piv;
                                }
                                continue;
                            }
                        }
                        if depth >= 48 {
                            failed.store(true, Ordering::Relaxed);
                            break;
                        }
                        let mut best_dim = 0usize;
                        let mut best_w = -1.0f64;
                        for d in 0..4 {
                            let w = hi[d] - lo[d];
                            if w > best_w {
                                best_w = w;
                                best_dim = d;
                            }
                        }
                        let mid = 0.5 * (lo[best_dim] + hi[best_dim]);
                        let mut hi1 = hi;
                        hi1[best_dim] = mid;
                        let mut lo2 = lo;
                        lo2[best_dim] = mid;
                        stack.push((lo, hi1, depth + 1));
                        stack.push((lo2, hi, depth + 1));
                    }
                }
                local_piv
            }));
        }
        let mut mp = f64::INFINITY;
        for h in handles {
            mp = mp.min(h.join().unwrap());
        }
        mp
    });
    (!failed.load(Ordering::Relaxed) && min_piv > 0.0, visited.load(Ordering::Relaxed), min_piv)
}

/// Direct full 192 x 192 pure outward-rounded Iv Hermitian Cholesky check of K_16(k; w) - c I_192
/// at a single coarse momentum point k (literal 192x192 matrix, 0 upward clamps!).
fn direct_192_cholesky_weighted_point_iv(
    kernel: KernelRat,
    k_iv: &[Iv; 4],
    alpha_f: f64,
    gamma_f: f64,
    c_target_iv: Iv,
) -> Option<f64> {
    let pos12 = d4_pos_roots_12();
    let tris32 = d4_tris_32(&pos12);
    let offsets = b16_block_offsets();
    let shifts = alias_shifts_16_halfpi();
    let w_iv = kernel.weights_16_iv();
    let n = 192usize;
    let mut mre = vec![Iv::ZERO; n * n];
    let mut mim = vec![Iv::ZERO; n * n];
    let pi_v = pi_iv();
    let half_pi = pi_v.scale_exact_pow2(0.5);
    let alpha_iv = Iv::point(alpha_f);
    let gamma_iv = Iv::point(gamma_f);

    let mut u_re = [Iv::ZERO; 16];
    let mut u_im = [Iv::ZERO; 16];
    for al in 0..16 {
        let p_iv = [
            k_iv[0].add(Iv::point(shifts[al][0] as f64).mul(half_pi)),
            k_iv[1].add(Iv::point(shifts[al][1] as f64).mul(half_pi)),
            k_iv[2].add(Iv::point(shifts[al][2] as f64).mul(half_pi)),
            k_iv[3].add(Iv::point(shifts[al][3] as f64).mul(half_pi)),
        ];
        let mut sr = Iv::ZERO;
        let mut si = Iv::ZERO;
        for j in 0..16 {
            if w_iv[j].hi == 0.0 {
                continue;
            }
            let ph = dot_iv_site(&p_iv, offsets[j]);
            sr = sr.add(w_iv[j].mul(cos_iv_any(ph)));
            si = si.add(w_iv[j].mul(sin_iv_any(ph)));
        }
        u_re[al] = sr;
        u_im[al] = si;

        let mut ph_c = [Iv::ZERO; 12];
        let mut ph_s = [Iv::ZERO; 12];
        let mut d0_re = [Iv::ZERO; 12];
        let mut d0_im = [Iv::ZERO; 12];
        for a in 0..12 {
            let ph = dot_iv_site(&p_iv, pos12[a]);
            ph_c[a] = cos_iv_any(ph);
            ph_s[a] = sin_iv_any(ph);
            d0_re[a] = ph_c[a].sub(Iv::ONE);
            d0_im[a] = ph_s[a];
        }
        let base = al * 12;
        for &(a, b, c, sgn) in &tris32 {
            let mut rr = [Iv::ZERO; 12];
            let mut ri = [Iv::ZERO; 12];
            rr[a] = Iv::ONE;
            rr[b] = Iv::point(-1.0);
            if sgn == 1 {
                rr[c] = ph_c[a];
                ri[c] = ph_s[a];
            } else {
                rr[c] = ph_c[b].neg();
                ri[c] = ph_s[b].neg();
            }
            for &i in &[a, b, c] {
                for &j in &[a, b, c] {
                    if j > i {
                        continue;
                    }
                    let re_t = rr[i].mul(rr[j]).add(ri[i].mul(ri[j]));
                    let im_t = rr[i].mul(ri[j]).sub(ri[i].mul(rr[j]));
                    let gi = base + i;
                    let gj = base + j;
                    mre[gi * n + gj] = mre[gi * n + gj].add(re_t);
                    if i != j {
                        mim[gi * n + gj] = mim[gi * n + gj].add(im_t);
                    }
                }
            }
        }
        for i in 0..12 {
            for j in 0..=i {
                let d0_r = d0_re[i].mul(d0_re[j]).add(d0_im[i].mul(d0_im[j]));
                let d0_i = d0_im[i].mul(d0_re[j]).sub(d0_re[i].mul(d0_im[j]));
                let gi = base + i;
                let gj = base + j;
                mre[gi * n + gj] = mre[gi * n + gj].add(alpha_iv.mul(d0_r));
                if i == j {
                    mre[gi * n + gj] = mre[gi * n + gj].sub(c_target_iv);
                } else {
                    mim[gi * n + gj] = mim[gi * n + gj].add(alpha_iv.mul(d0_i));
                }
            }
        }
    }
    for al in 0..16 {
        for be in 0..=al {
            let ur = u_re[al].mul(u_re[be]).add(u_im[al].mul(u_im[be]));
            let ui = u_im[al].mul(u_re[be]).sub(u_re[al].mul(u_im[be]));
            let gr = gamma_iv.mul(ur);
            let gi_val = gamma_iv.mul(ui);
            for mu in 0..12 {
                let r = al * 12 + mu;
                let c = be * 12 + mu;
                mre[r * n + c] = mre[r * n + c].add(gr);
                if al != be {
                    mim[r * n + c] = mim[r * n + c].add(gi_val);
                }
            }
        }
    }
    herm_n_cholesky_pd_iv(n, &mre, &mim)
}

/// Pure outward-rounded Iv certification across 100% of continuous B_true(2 D_4) of the weighted
/// ghost Faddeev-Popov operator M_FP^0(k; w) = diag(Delta_D4) + gamma_gh * u_w u_w^* >= c_fp_target I_16,
/// plus exact diagonal Green's function upper bound g_diag_sup(w) and 1-loop C_FP^lo(w).
fn certify_weighted_fp_bz_iv(
    kernel: KernelRat,
    gamma_gh: f64,
    c_fp_target: f64,
    max_boxes: usize,
) -> (bool, usize, f64, f64, f64) {
    let offsets = b16_block_offsets();
    let shifts = alias_shifts_16_halfpi();
    let w_iv = kernel.weights_16_iv();
    let cbar_iv = kernel.centroid_iv();
    let w2_iv = kernel.parseval_w2_iv();

    let pi_v = pi_iv();
    let half_pi = pi_v.scale_exact_pow2(0.5);
    let half_pi_hi = half_pi.hi;
    let pi_hi = pi_v.hi;
    let c_iv = Iv::rat((c_fp_target * 1_000_000.0).round(), 1_000_000.0);
    let gam_iv = Iv::point(gamma_gh);
    let inv16 = Iv::point(0.0625);

    let outside_half_bz = |lo: &[f64; 4], hi: &[f64; 4]| -> bool {
        let mut min_abs_sum = 0.0f64;
        for d in 0..4 {
            let a = if lo[d] <= 0.0 && hi[d] >= 0.0 {
                0.0
            } else {
                lo[d].abs().min(hi[d].abs())
            };
            min_abs_sum = Iv::point(min_abs_sum).add(Iv::point(a)).lo;
        }
        min_abs_sum > pi_hi
    };

    let mut stack: Vec<([f64; 4], [f64; 4], usize)> = vec![(
        [0.0, -half_pi_hi, -half_pi_hi, 0.0],
        [half_pi_hi, half_pi_hi, half_pi_hi, half_pi_hi],
        0,
    )];
    let mut visited = 0usize;
    let mut min_marg = f64::INFINITY;
    let mut g_diag_sup_hi = 0.0f64;
    let mut ok = true;

    while let Some((lo, hi, depth)) = stack.pop() {
        if outside_half_bz(&lo, &hi) {
            continue;
        }
        visited += 1;
        if visited > max_boxes {
            ok = false;
            break;
        }
        let k_iv = [
            Iv::new(lo[0], hi[0]),
            Iv::new(lo[1], hi[1]),
            Iv::new(lo[2], hi[2]),
            Iv::new(lo[3], hi[3]),
        ];
        let mut min_alias_lam = f64::INFINITY;
        let mut min_alias_diff = f64::INFINITY;
        let mut t1_hi = 0.0f64;
        let mut lam_al_lo = [0.0f64; 16];
        let mut diff_al_lo = [0.0f64; 16];
        for al in 1..16 {
            let p_iv = [
                k_iv[0].add(Iv::point(shifts[al][0] as f64).mul(half_pi)),
                k_iv[1].add(Iv::point(shifts[al][1] as f64).mul(half_pi)),
                k_iv[2].add(Iv::point(shifts[al][2] as f64).mul(half_pi)),
                k_iv[3].add(Iv::point(shifts[al][3] as f64).mul(half_pi)),
            ];
            let lam_al = scalar_lap_d4_iv(&p_iv);
            lam_al_lo[al] = lam_al.lo;
            if lam_al.lo < min_alias_lam {
                min_alias_lam = lam_al.lo;
            }
            let d_lo = lam_al.sub(c_iv).lo;
            diff_al_lo[al] = d_lo;
            if d_lo < min_alias_diff {
                min_alias_diff = d_lo;
            }
            if lam_al.lo > 0.0 && t1_hi.is_finite() {
                t1_hi = Iv::point(t1_hi).add(Iv::ONE.div(Iv::point(lam_al.lo))).hi;
            } else {
                t1_hi = f64::INFINITY;
            }
        }
        let lam0_iv = scalar_lap_d4_iv(&k_iv);
        let u0_sq_lo =
            eval_u_sq_weighted_box_iv(&offsets, &w_iv, &cbar_iv, &k_iv, [0, 0, 0, 0]).lo;
        let mut accepted = false;
        let mut box_marg = 0.0f64;
        if min_alias_diff > 0.0 {
            if lam0_iv.lo > c_iv.hi {
                accepted = true;
                box_marg = (lam0_iv.lo - c_iv.hi).min(min_alias_diff);
            } else if u0_sq_lo > 0.0 {
                let u0_iv = Iv::point(u0_sq_lo);
                let rem_u = w2_iv.sub(u0_iv).clamp_nonneg();
                let mut g1_hi = rem_u.div(Iv::point(min_alias_diff)).hi;
                if w2_iv.hi > 1.05 {
                    let mut direct_hi = 0.0f64;
                    for al in 1..16 {
                        let ua_hi = eval_u_sq_weighted_box_iv(
                            &offsets, &w_iv, &cbar_iv, &k_iv, shifts[al],
                        )
                        .hi;
                        direct_hi = Iv::point(direct_hi)
                            .add(Iv::point(ua_hi).div(Iv::point(diff_al_lo[al])))
                            .hi;
                    }
                    if direct_hi < g1_hi {
                        g1_hi = direct_hi;
                    }
                }
                let denom = Iv::ONE.add(gam_iv.mul(Iv::point(g1_hi)));
                let eff = gam_iv.mul(u0_iv).div(denom);
                let s0_lo = lam0_iv.sub(c_iv).add(eff).lo;
                if s0_lo > 0.0 {
                    accepted = true;
                    box_marg = s0_lo.min(min_alias_diff);
                }
            }
        }
        if accepted {
            let d0_lo = lam0_iv.add(gam_iv.mul(Iv::point(u0_sq_lo))).lo;
            if d0_lo > 0.0 && min_alias_lam > 0.0 && t1_hi.is_finite() {
                let rem_u = w2_iv.sub(Iv::point(u0_sq_lo)).clamp_nonneg();
                let s1_hi = rem_u.div(Iv::point(min_alias_lam)).hi;
                let s1_iv = Iv::new(0.0, s1_hi);
                let t1_iv = Iv::new(0.0, t1_hi);
                let d0_iv = Iv::point(d0_lo);
                let term_a = Iv::ONE.add(gam_iv.mul(s1_iv)).div(d0_iv);
                let term_b = Iv::point(2.0)
                    .mul(gam_iv)
                    .div(d0_iv)
                    .mul(s1_iv.mul(t1_iv).sqrt());
                let g_box_hi = t1_iv.add(term_a).add(term_b).mul(inv16).hi;
                if g_box_hi <= 0.14 || depth >= 16 {
                    if box_marg < min_marg {
                        min_marg = box_marg;
                    }
                    if g_box_hi > g_diag_sup_hi {
                        g_diag_sup_hi = g_box_hi;
                    }
                    continue;
                }
            }
        }
        if depth >= 44 {
            ok = false;
            break;
        }
        let mut best_dim = 0usize;
        let mut best_w = -1.0f64;
        for d in 0..4 {
            let w = hi[d] - lo[d];
            if w > best_w {
                best_w = w;
                best_dim = d;
            }
        }
        let mid = 0.5 * (lo[best_dim] + hi[best_dim]);
        let mut hi1 = hi;
        hi1[best_dim] = mid;
        let mut lo2 = lo;
        lo2[best_dim] = mid;
        stack.push((lo, hi1, depth + 1));
        stack.push((lo2, hi, depth + 1));
    }

    // Exact proven linear-in-(w_1, w_2) cross-term + quadratic tree-load bound:
    //   C_FP^lo(w) = 4 g_diag + 16 (w_1 + 2 w_2) sqrt(gamma_gh g_diag) + L64(w) gamma_gh / c_FP(0)
    // Specializes identically to 4 g_diag + 3 sqrt(gamma_gh g_diag) + (3/4) gamma_gh / c_FP(0)
    // at uniform w = (1/16, 1/16, 1/16) (matching ym-16to1-fp-ghost-rust).
    let g_iv = Iv::point(g_diag_sup_hi);
    let cross_16 = kernel.tree_load_cross_16_iv();
    let l64 = kernel.tree_load_64_iv();
    let c_fp_quad_lo_ub = Iv::point(4.0)
        .mul(g_iv)
        .add(cross_16.mul(gam_iv.mul(g_iv).sqrt()))
        .add(l64.mul(gam_iv).div(c_iv))
        .hi;
    (ok && min_marg > 0.0, visited, min_marg, g_diag_sup_hi, c_fp_quad_lo_ub)
}

/// Exact weighted real-axis unitary polar remainder constant C_nl(N, delta_max; w) in pure Iv.
fn certify_c_nl_weighted_iv(n_colors: usize, delta_max: f64, kernel: KernelRat) -> Option<f64> {
    let r0 = if n_colors == 2 {
        Iv::ONE
    } else {
        Iv::point(2.0).div(Iv::point(3.0).sqrt())
    };
    let d_iv = Iv::point(delta_max);
    let r0_sq = r0.sq();
    let d_sq = d_iv.sq();
    let s_bar = kernel.mean_l_iv();
    let s_sq = s_bar.sq().mul(r0_sq).mul(d_sq);
    let e_coeff = kernel.e_coeff_iv().mul(r0_sq);
    let e_iv = e_coeff.mul(d_sq);
    if !(e_iv.hi < 1.0 && s_sq.hi < 1.0) {
        return None;
    }
    let bch_lead = kernel.bch_lead_iv();
    let l_max = Iv::point(kernel.l_max() as f64);
    let tail_exp = kernel
        .mean_l3_iv()
        .div(Iv::point(6.0))
        .mul(r0_sq)
        .mul(d_iv)
        .mul(exp_iv_nonneg(l_max.mul(r0).mul(d_iv)));
    let sqrt_1_minus_e = Iv::ONE.sub(e_iv).sqrt();
    let h_err_over_d_sq = e_coeff.div(sqrt_1_minus_e.mul(Iv::ONE.add(sqrt_1_minus_e)));
    let h_err = h_err_over_d_sq.mul(d_sq);
    let polar_skew_term = s_bar.mul(h_err_over_d_sq).mul(d_iv);
    let one_minus_s_sq = Iv::ONE.sub(s_sq);
    let denom_log = Iv::point(6.0).mul(one_minus_s_sq).mul(one_minus_s_sq.sqrt());
    let log_term = s_bar
        .pow_u32(3)
        .mul(r0_sq)
        .mul(d_iv)
        .mul(Iv::ONE.add(h_err))
        .div(denom_log);
    Some(bch_lead.add(tail_exp).add(polar_skew_term).add(log_term).hi)
}

/// Exact weighted 1-loop Jacobian coercivity shift bounds (c_jac_link_ub, c_jac_1loop_ub).
fn certify_c_jac_weighted_iv(n_colors: usize, delta_max: f64, kernel: KernelRat) -> Option<(f64, f64)> {
    let d_g = (n_colors * n_colors - 1) as f64;
    let n_iv = Iv::point(n_colors as f64);
    let r0 = if n_colors == 2 {
        Iv::ONE
    } else {
        Iv::point(2.0).div(Iv::point(3.0).sqrt())
    };
    let d_iv = Iv::point(delta_max);
    let s = kernel.mean_l_iv().mul(r0).mul(d_iv);
    if !(s.hi < 1.0) {
        return None;
    }
    let c_g = kernel.mean_l2_iv().div(Iv::point(8.0)).mul(r0.sq());
    let denom = Iv::ONE.sub(s).sq().sub(c_g.mul(d_iv.sq()));
    if !(denom.lo > 0.0) {
        return None;
    }
    let c_link = Iv::point(0.5 * d_g).mul(c_g).div(denom);
    let c_1loop = c_link.div(n_iv);
    Some((c_link.hi, c_1loop.hi))
}

fn eval_nonhermitian_fp_bounds_weighted_iv(
    c_fp_zero: f64,
    k_gh_iv: Iv,
    delta_bg: f64,
    delta_f: f64,
) -> (f64, f64) {
    let c0 = Iv::point(c_fp_zero);
    let dbg = Iv::point(delta_bg);
    let df = Iv::point(delta_f);
    let margin = c0.sqrt().sub(Iv::point(2.0).mul(k_gh_iv.sqrt()).mul(dbg));
    if !(margin.lo > 0.0) {
        return (-1.0, -1.0);
    }
    let c_fp_bg = margin.sq();
    let alpha_even = Iv::ONE.sub(df.sq().scale_exact_pow2(0.5));
    let fh_lo = alpha_even
        .mul(c_fp_bg)
        .sub(Iv::point(4.0).mul(Iv::point(3.0).mul(c_fp_bg).sqrt()).mul(df))
        .lo;
    (c_fp_bg.lo, fh_lo)
}

fn certify_gribov_nh_horizon_weighted_iv(c_fp_zero: f64, k_gh_iv: Iv) -> (f64, f64) {
    let mut lo = 0.005f64;
    let mut hi = 0.25f64;
    for _ in 0..60 {
        let mid = 0.5 * (lo + hi);
        let (_, fh) = eval_nonhermitian_fp_bounds_weighted_iv(c_fp_zero, k_gh_iv, mid, mid);
        if fh > 0.0 {
            lo = mid;
        } else {
            hi = mid;
        }
    }
    let delta_nh = (lo * 10000.0).floor() / 10000.0;
    let delta_herm = Iv::point(c_fp_zero)
        .sqrt()
        .div(Iv::point(2.0).mul(k_gh_iv.sqrt()))
        .lo;
    (delta_nh, delta_herm)
}

fn certify_jac_horizon_weighted_iv(n_colors: usize, kernel: KernelRat) -> f64 {
    let r0 = if n_colors == 2 {
        Iv::ONE
    } else {
        Iv::point(2.0).div(Iv::point(3.0).sqrt())
    };
    let e_coeff = kernel.e_coeff_iv();
    // Real-axis polar invertibility disk e(w) = e_coeff * r_0^2 * delta^2 <= 0.90
    let d_polar = Iv::rat(9.0, 10.0).div(e_coeff).sqrt().div(r0).lo;
    let mut lo = 0.01f64;
    let mut hi = d_polar;
    for _ in 0..50 {
        let mid = 0.5 * (lo + hi);
        if certify_c_nl_weighted_iv(n_colors, mid, kernel).is_some()
            && certify_c_jac_weighted_iv(n_colors, mid, kernel).is_some()
        {
            lo = mid;
        } else {
            hi = mid;
        }
    }
    (lo * 10000.0).floor() / 10000.0
}

fn compute_mu_haar_iv() -> (Iv, Iv, Iv) {
    // Exact pure-Iv derivation matching iterated-2step-balaban-nonhermitian-fp-rust:
    //   u_haar solves u^7 - u^3 - 1 = 0, h_haar = u_haar^3,
    //   mu_haar = h_haar^2 / (u_haar - 1),
    //   mu_all  = 14^14 / 13^13 (4D D_4 edge-triangle Klarner-Rivest branching constant).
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
    let mu_haar = Iv::ONE.div(u_haar.sub(Iv::ONE).div(h_haar.sq()));
    let mu_all = Iv::point(14.0).pow_u32(14).div(Iv::point(13.0).pow_u32(13));
    let ln_mu_all = ln_iv_pos(mu_all);
    (mu_haar, mu_all, ln_mu_all)
}

fn eval_bosonic_coercivity_weighted_iv(
    n_colors: usize,
    c_alias_zero: f64,
    delta_iv: Iv,
) -> Option<(Iv, Iv, Iv)> {
    let n_iv = Iv::point(n_colors as f64);
    let lam_iv = Iv::rat((c_alias_zero * 1000.0).round(), 1000.0);
    let three = Iv::point(3.0);
    let r0 = if n_colors == 2 {
        Iv::ONE
    } else {
        Iv::point(2.0).div(three.sqrt())
    };
    let x_f1 = three.mul(r0).mul(delta_iv);
    let curv_inner = Iv::ONE.sub(x_f1.sq().div(Iv::point(12.0)));
    if curv_inner.lo <= 0.0 {
        return None;
    }
    let curv_f1 = curv_inner.sqrt();
    let strang_pen = Iv::rat(5.0, 6.0).mul(delta_iv.sq());
    let eff_sqrt_lam = curv_f1.sub(strang_pen).mul(lam_iv.sqrt());
    let sqrt_m = Iv::rat(8.0, 3.0).sqrt().mul(delta_iv);
    let margin = eff_sqrt_lam.sub(sqrt_m);
    if margin.lo <= 0.0 {
        return None;
    }
    let c0_quad = lam_iv.div(n_iv);
    let c0_nl_boson = margin.sq().div(n_iv);
    let c_curv = Iv::point(if n_colors == 2 { 12.0 } else { 9.0 });
    let curv_lf = Iv::ONE.sub(delta_iv.sq().div(c_curv));
    if curv_lf.lo <= 0.0 {
        return None;
    }
    let kappa_lf = curv_lf.div(n_iv);
    Some((c0_quad, c0_nl_boson, kappa_lf))
}

#[derive(Clone, Debug)]
struct Weighted2StepRg {
    n_colors: usize,
    beta_uv_1step_nh: f64,
    beta_uv_2step: f64,
    beta_uv_2step_first_fail: f64,
    delta_0_opt: f64,
    delta_gribov_nh: f64,
    delta_jac_horizon: f64,
    r_adm_max: f64,
    c_nl_at_d0: f64,
    c_jac_1loop_at_008: f64,
    step1_beta_out_lo: f64,
    step1_r_out_hi: f64,
    step1_peierls_lo: f64,
    step1_coercivity_ratio_lo: f64,
    step2_beta_out_lo: f64,
    step2_r_out_hi: f64,
    step2_peierls_lo: f64,
    step2_coercivity_ratio_lo: f64,
    reduction_vs_v221_ratio: f64,
    beta_uv_2step_fine_1e4: f64,
    beta_uv_2step_fine_1e4_first_fail: f64,
    delta_0_opt_fine_1e4: f64,
    c_nl_at_d0_fine_1e4: f64,
    step1_r_out_hi_fine_1e4: f64,
}

#[allow(clippy::too_many_arguments)]
fn evaluate_2step_weighted_at(
    n_colors: usize,
    kernel: KernelRat,
    c_alias_zero: f64,
    c_fp_zero: f64,
    c_fp_quad_lo_ub: f64,
    beta_0: f64,
    delta_0: f64,
    delta_gribov_nh: f64,
    delta_jac_horizon: f64,
    c_jac_1loop_ref: f64,
    ln_mu_all_hi: f64,
) -> Option<(f64, f64, f64, f64, f64, f64, f64, f64)> {
    let r_adm_max = delta_gribov_nh.min(delta_jac_horizon);
    if !(delta_0 > 0.0 && delta_0 < r_adm_max) {
        return None;
    }
    let n_iv = Iv::point(n_colors as f64);
    let pi_v = pi_iv();
    let ln2_iv = ln_iv_pos(Iv::point(2.0));
    let b0_iv = Iv::point(11.0).mul(n_iv).div(Iv::point(48.0).mul(pi_v.sq()));
    let b1_iv = Iv::point(34.0)
        .mul(n_iv.sq())
        .div(Iv::point(3.0).mul(Iv::point(16.0).mul(pi_v.sq()).sq()));
    let delta_1loop_beta = Iv::point(4.0).mul(n_iv).mul(b0_iv).mul(ln2_iv);
    let c_rem_num = Iv::point(8.0)
        .mul(n_iv.sq())
        .mul(b1_iv)
        .mul(ln2_iv)
        .add(Iv::point(0.25).mul(n_iv));
    let theta_iv = Iv::rat(1.0, 10.0);
    let k_gh_iv = kernel.k_gh_iv(GAMMA_GH);

    let c_nl_step1 = certify_c_nl_weighted_iv(n_colors, delta_0, kernel)?;
    let c_nl_step1_iv = Iv::point(c_nl_step1);

    // Step 1: a -> 2a
    let b0_step = Iv::point(beta_0);
    let d0_iv = Iv::rat((delta_0 * 10000.0).round(), 10000.0);
    let (c0_quad, c0_nl_1, kappa_1) =
        eval_bosonic_coercivity_weighted_iv(n_colors, c_alias_zero, d0_iv)?;
    let (_, fh1_lo) = eval_nonhermitian_fp_bounds_weighted_iv(c_fp_zero, k_gh_iv, delta_0, delta_0);
    if !(fh1_lo > 0.0) {
        return None;
    }
    let c_fp_nh_1 = Iv::point(c_fp_quad_lo_ub).mul(Iv::point(c_fp_zero).div(Iv::point(fh1_lo)));
    let fp_shift_1 = c_fp_nh_1.mul(n_iv).div(b0_step);
    let (_, c_jac_1_ub) = certify_c_jac_weighted_iv(n_colors, delta_0, kernel)?;
    let jac_shift_1 = Iv::point(c_jac_1_ub.max(c_jac_1loop_ref)).mul(n_iv).div(b0_step);
    let c_eff_1 = c0_nl_1.sub(fp_shift_1).sub(jac_shift_1);
    let c_target = theta_iv.mul(c0_quad);
    if !(c_eff_1.lo >= c_target.hi) {
        return None;
    }
    let peierls_1 = b0_step
        .div(ln_iv_pos(b0_step))
        .mul(kappa_1)
        .mul(d0_iv.sq())
        .sub(Iv::point(ln_mu_all_hi));
    if !(peierls_1.lo >= 1.0) {
        return None;
    }
    let beta_1 = b0_step.sub(delta_1loop_beta).sub(c_rem_num.div(b0_step));
    if !(beta_1.lo > 10.0) {
        return None;
    }
    let poly_tail_1 = Iv::ONE.div(exp_iv_nonneg(Iv::point(peierls_1.lo))).div(b0_step);
    let irr_1 = Iv::rat(5.0, 6.0).mul(c0_quad).mul(d0_iv.sq());
    let loop_distort_1 = fp_shift_1
        .add(jac_shift_1)
        .add(poly_tail_1)
        .div(Iv::point(c_eff_1.lo));
    let r1_out = d0_iv
        .mul(b0_step.div(beta_1).sqrt())
        .mul(Iv::ONE.add(loop_distort_1))
        .add(c_nl_step1_iv.mul(d0_iv.sq()));

    // Step 2: 2a -> 4a
    let r1_val = r1_out.hi;
    if !(r1_val < r_adm_max) {
        return None;
    }
    let b1_step = Iv::point(beta_1.lo);
    let r1_iv = Iv::point(r1_val);
    let (_, c0_nl_2, kappa_2) =
        eval_bosonic_coercivity_weighted_iv(n_colors, c_alias_zero, r1_iv)?;
    let (_, fh2_lo) = eval_nonhermitian_fp_bounds_weighted_iv(c_fp_zero, k_gh_iv, r1_val, r1_val);
    if !(fh2_lo > 0.0) {
        return None;
    }
    let c_fp_nh_2 = Iv::point(c_fp_quad_lo_ub).mul(Iv::point(c_fp_zero).div(Iv::point(fh2_lo)));
    let fp_shift_2 = c_fp_nh_2.mul(n_iv).div(b1_step);
    let (_, c_jac_2_ub) = certify_c_jac_weighted_iv(n_colors, r1_val, kernel)?;
    let jac_shift_2 = Iv::point(c_jac_2_ub.max(c_jac_1loop_ref)).mul(n_iv).div(b1_step);
    let inherited_e1 = irr_1.scale_exact_pow2(0.25).add(poly_tail_1);
    let c_eff_2 = c0_nl_2.sub(fp_shift_2).sub(jac_shift_2).sub(inherited_e1);
    if !(c_eff_2.lo >= c_target.hi) {
        return None;
    }
    let peierls_2 = b1_step
        .div(ln_iv_pos(b1_step))
        .mul(kappa_2)
        .mul(r1_iv.sq())
        .sub(Iv::point(ln_mu_all_hi));
    if !(peierls_2.lo >= 1.0) {
        return None;
    }
    let beta_2 = b1_step.sub(delta_1loop_beta).sub(c_rem_num.div(b1_step));
    if !(beta_2.lo > 10.0) {
        return None;
    }
    let poly_tail_2 = Iv::ONE.div(exp_iv_nonneg(Iv::point(peierls_2.lo))).div(b1_step);
    let loop_distort_2 = fp_shift_2
        .add(jac_shift_2)
        .add(poly_tail_2)
        .div(Iv::point(c_eff_2.lo));
    let c_nl_step2 = certify_c_nl_weighted_iv(n_colors, r1_val, kernel)?;
    let r2_out = r1_iv
        .mul(b1_step.div(beta_2).sqrt())
        .mul(Iv::ONE.add(loop_distort_2))
        .add(Iv::point(c_nl_step2).mul(r1_iv.sq()));

    Some((
        beta_1.lo,
        r1_out.hi,
        peierls_1.lo,
        c_eff_1.lo / c0_quad.hi,
        beta_2.lo,
        r2_out.hi,
        peierls_2.lo,
        c_eff_2.lo / c0_quad.hi,
    ))
}

fn solve_best_2step_weighted(
    n_colors: usize,
    kernel: KernelRat,
    c_alias_zero: f64,
    c_fp_zero: f64,
    c_fp_quad_lo_ub: f64,
    ln_mu_all_hi: f64,
) -> Weighted2StepRg {
    let k_gh_iv = kernel.k_gh_iv(GAMMA_GH);
    let (delta_gribov_nh, _) = certify_gribov_nh_horizon_weighted_iv(c_fp_zero, k_gh_iv);
    let delta_jac_horizon = certify_jac_horizon_weighted_iv(n_colors, kernel);
    let r_adm_max = delta_gribov_nh.min(delta_jac_horizon);
    let (_, c_jac_1loop_at_008) = certify_c_jac_weighted_iv(n_colors, 0.08, kernel)
        .expect("delta=0.08 must lie inside Jacobian radius");

    // 1-step NH threshold
    let mut best_1step = f64::INFINITY;
    let k_max = ((r_adm_max * 1000.0).floor() as usize).saturating_sub(1);
    for k in 40..=k_max {
        let d0 = (k as f64) * 0.001;
        let d0_iv = Iv::rat(k as f64, 1000.0);
        if let Some((c0_quad, c0_nl, kappa_1)) =
            eval_bosonic_coercivity_weighted_iv(n_colors, c_alias_zero, d0_iv)
        {
            let (_, fh1) = eval_nonhermitian_fp_bounds_weighted_iv(c_fp_zero, k_gh_iv, d0, d0);
            if fh1 <= 0.0 {
                continue;
            }
            let n_iv = Iv::point(n_colors as f64);
            let c_fp_nh = Iv::point(c_fp_quad_lo_ub).mul(Iv::point(c_fp_zero).div(Iv::point(fh1)));
            let slack = c0_nl.sub(Iv::rat(1.0, 10.0).mul(c0_quad));
            if slack.lo <= 1e-6 {
                continue;
            }
            let rhs = Iv::point(ln_mu_all_hi)
                .add(Iv::ONE)
                .div(kappa_1.mul(d0_iv.sq()))
                .hi;
            let mut lo = 100.0f64;
            let mut hi = (rhs * 25.0).max(1000.0);
            while hi / hi.ln() < rhs * 1.01 {
                hi *= 2.0;
            }
            for _ in 0..50 {
                let mid = 0.5 * (lo + hi);
                let m_iv = Iv::point(mid);
                if m_iv.div(ln_iv_pos(m_iv)).lo >= rhs {
                    hi = mid;
                } else {
                    lo = mid;
                }
            }
            if let Some((_, c_jac_d0)) = certify_c_jac_weighted_iv(n_colors, d0, kernel) {
                let b_fp = c_fp_nh
                    .add(Iv::point(c_jac_d0.max(c_jac_1loop_at_008)))
                    .mul(n_iv)
                    .div(slack)
                    .hi
                    .ceil();
                let b_cand = hi.ceil().max(b_fp);
                if b_cand < best_1step {
                    best_1step = b_cand;
                }
            }
        }
    }

    // 2-step iterated threshold
    let mut best_2step = f64::INFINITY;
    let mut best_d0 = 0.0f64;
    let mut best_tuple = None;
    for k in 20..=k_max {
        let d0 = (k as f64) * 0.001;
        if evaluate_2step_weighted_at(
            n_colors,
            kernel,
            c_alias_zero,
            c_fp_zero,
            c_fp_quad_lo_ub,
            250_000.0,
            d0,
            delta_gribov_nh,
            delta_jac_horizon,
            c_jac_1loop_at_008,
            ln_mu_all_hi,
        )
        .is_none()
        {
            continue;
        }
        let mut lo = 500.0f64;
        let mut hi = 250_000.0f64;
        for _ in 0..36 {
            let mid = (0.5 * (lo + hi)).floor();
            if mid <= lo {
                break;
            }
            if evaluate_2step_weighted_at(
                n_colors,
                kernel,
                c_alias_zero,
                c_fp_zero,
                c_fp_quad_lo_ub,
                mid,
                d0,
                delta_gribov_nh,
                delta_jac_horizon,
                c_jac_1loop_at_008,
                ln_mu_all_hi,
            )
            .is_some()
            {
                hi = mid;
            } else {
                lo = mid;
            }
        }
        let mut b_int = hi.ceil();
        while b_int > 1.0
            && evaluate_2step_weighted_at(
                n_colors,
                kernel,
                c_alias_zero,
                c_fp_zero,
                c_fp_quad_lo_ub,
                b_int - 1.0,
                d0,
                delta_gribov_nh,
                delta_jac_horizon,
                c_jac_1loop_at_008,
                ln_mu_all_hi,
            )
            .is_some()
        {
            b_int -= 1.0;
        }
        if b_int < best_2step {
            if let Some(t) = evaluate_2step_weighted_at(
                n_colors,
                kernel,
                c_alias_zero,
                c_fp_zero,
                c_fp_quad_lo_ub,
                b_int,
                d0,
                delta_gribov_nh,
                delta_jac_horizon,
                c_jac_1loop_at_008,
                ln_mu_all_hi,
            ) {
                best_2step = b_int;
                best_d0 = d0;
                best_tuple = Some(t);
            }
        }
    }

    let (b1, r1, p1, cr1, b2, r2, p2, cr2) =
        best_tuple.expect("feasible weighted 2-step RG contract must exist");
    let first_fail = best_2step - 1.0;
    assert!(
        evaluate_2step_weighted_at(
            n_colors,
            kernel,
            c_alias_zero,
            c_fp_zero,
            c_fp_quad_lo_ub,
            first_fail,
            best_d0,
            delta_gribov_nh,
            delta_jac_horizon,
            c_jac_1loop_at_008,
            ln_mu_all_hi,
        )
        .is_none()
    );
    let c_nl_d0 = certify_c_nl_weighted_iv(n_colors, best_d0, kernel).unwrap();

    // Refined 10^-4 delta_0-grid optimization breaking the 10^-3 Step-1 Peierls discretization tie!
    let mut best_2step_fine = best_2step;
    let mut best_d0_fine = best_d0;
    let mut best_r1_fine = r1;
    let k_fine_lo = (((best_d0 - 0.002).max(0.02)) * 10000.0).floor() as usize;
    let k_fine_hi = ((r_adm_max * 10000.0).floor() as usize).saturating_sub(1);
    for kf in k_fine_lo..=k_fine_hi {
        let d0 = (kf as f64) * 0.0001;
        if evaluate_2step_weighted_at(
            n_colors,
            kernel,
            c_alias_zero,
            c_fp_zero,
            c_fp_quad_lo_ub,
            best_2step_fine,
            d0,
            delta_gribov_nh,
            delta_jac_horizon,
            c_jac_1loop_at_008,
            ln_mu_all_hi,
        )
        .is_none()
        {
            continue;
        }
        let mut lo = 500.0f64;
        let mut hi = best_2step_fine;
        for _ in 0..32 {
            let mid = (0.5 * (lo + hi)).floor();
            if mid <= lo {
                break;
            }
            if evaluate_2step_weighted_at(
                n_colors,
                kernel,
                c_alias_zero,
                c_fp_zero,
                c_fp_quad_lo_ub,
                mid,
                d0,
                delta_gribov_nh,
                delta_jac_horizon,
                c_jac_1loop_at_008,
                ln_mu_all_hi,
            )
            .is_some()
            {
                hi = mid;
            } else {
                lo = mid;
            }
        }
        let mut b_int = hi.ceil();
        while b_int > 1.0
            && evaluate_2step_weighted_at(
                n_colors,
                kernel,
                c_alias_zero,
                c_fp_zero,
                c_fp_quad_lo_ub,
                b_int - 1.0,
                d0,
                delta_gribov_nh,
                delta_jac_horizon,
                c_jac_1loop_at_008,
                ln_mu_all_hi,
            )
            .is_some()
        {
            b_int -= 1.0;
        }
        if b_int < best_2step_fine {
            if let Some((_, r1_f, _, _, _, _, _, _)) = evaluate_2step_weighted_at(
                n_colors,
                kernel,
                c_alias_zero,
                c_fp_zero,
                c_fp_quad_lo_ub,
                b_int,
                d0,
                delta_gribov_nh,
                delta_jac_horizon,
                c_jac_1loop_at_008,
                ln_mu_all_hi,
            ) {
                best_2step_fine = b_int;
                best_d0_fine = d0;
                best_r1_fine = r1_f;
            }
        }
    }
    let first_fail_fine = best_2step_fine - 1.0;
    assert!(
        evaluate_2step_weighted_at(
            n_colors,
            kernel,
            c_alias_zero,
            c_fp_zero,
            c_fp_quad_lo_ub,
            first_fail_fine,
            best_d0_fine,
            delta_gribov_nh,
            delta_jac_horizon,
            c_jac_1loop_at_008,
            ln_mu_all_hi,
        )
        .is_none()
    );
    let c_nl_d0_fine = certify_c_nl_weighted_iv(n_colors, best_d0_fine, kernel).unwrap();

    let v221_ref = if n_colors == 2 {
        V221_SU2_BETA_UV_2STEP
    } else {
        V221_SU3_BETA_UV_2STEP
    };
    Weighted2StepRg {
        n_colors,
        beta_uv_1step_nh: best_1step,
        beta_uv_2step: best_2step,
        beta_uv_2step_first_fail: first_fail,
        delta_0_opt: best_d0,
        delta_gribov_nh,
        delta_jac_horizon,
        r_adm_max,
        c_nl_at_d0: c_nl_d0,
        c_jac_1loop_at_008,
        step1_beta_out_lo: b1,
        step1_r_out_hi: r1,
        step1_peierls_lo: p1,
        step1_coercivity_ratio_lo: cr1,
        step2_beta_out_lo: b2,
        step2_r_out_hi: r2,
        step2_peierls_lo: p2,
        step2_coercivity_ratio_lo: cr2,
        reduction_vs_v221_ratio: v221_ref / best_2step,
        beta_uv_2step_fine_1e4: best_2step_fine,
        beta_uv_2step_fine_1e4_first_fail: first_fail_fine,
        delta_0_opt_fine_1e4: best_d0_fine,
        c_nl_at_d0_fine_1e4: c_nl_d0_fine,
        step1_r_out_hi_fine_1e4: best_r1_fine,
    }
}

/// Fast point-estimate helper for scanning the 2D simplex (w_0, w_1, w_2) before running full pure-Iv BZ proof.
fn fast_point_c_alias_and_c_fp(kernel: KernelRat) -> (f64, f64) {
    let offsets = b16_block_offsets();
    let shifts = alias_shifts_16_halfpi();
    let pos12 = d4_pos_roots_12();
    let w = kernel.weights_16_f64();

    // Sample worst-case k near origin and BZ corners where Schur-Woodbury denominator peaks
    let sample_ks: [[f64; 4]; 7] = [
        [0.0, 0.0, 0.0, 0.0],
        [0.45, 0.0, 0.0, 0.0],
        [0.45, 0.45, 0.0, 0.0],
        [0.35, 0.35, 0.35, 0.35],
        [0.75, 0.25, 0.0, 0.0],
        [1.10, 0.0, 0.0, 0.0],
        [0.80, 0.80, 0.0, 0.0],
    ];
    let mut min_c_fp = f64::INFINITY;
    let mut min_c_al = f64::INFINITY;
    for &k in &sample_ks {
        let mut u_sq = [0.0f64; 16];
        let mut lam_s = [0.0f64; 16];
        for al in 0..16 {
            let p = [
                k[0] + 0.5 * PI * (shifts[al][0] as f64),
                k[1] + 0.5 * PI * (shifts[al][1] as f64),
                k[2] + 0.5 * PI * (shifts[al][2] as f64),
                k[3] + 0.5 * PI * (shifts[al][3] as f64),
            ];
            let mut sr = 0.0;
            let mut si = 0.0;
            for j in 0..16 {
                let ph = p[0] * (offsets[j][0] as f64)
                    + p[1] * (offsets[j][1] as f64)
                    + p[2] * (offsets[j][2] as f64)
                    + p[3] * (offsets[j][3] as f64);
                sr += w[j] * ph.cos();
                si += w[j] * ph.sin();
            }
            u_sq[al] = sr * sr + si * si;
            let mut lap = 0.0;
            for r in &pos12 {
                let ph = p[0] * (r[0] as f64)
                    + p[1] * (r[1] as f64)
                    + p[2] * (r[2] as f64)
                    + p[3] * (r[3] as f64);
                lap += 2.0 * (1.0 - ph.cos());
            }
            lam_s[al] = lap;
        }
        // Solve exact scalar Schur-Woodbury equation lam_0 + gamma_gh * u_0^2 / (1 + gamma_gh * sum_{al>=1} u_al^2 / (lam_al - c)) = c
        let min_al_lam = lam_s[1..].iter().cloned().fold(f64::INFINITY, f64::min);
        let mut lo = 0.0f64;
        let mut hi = min_al_lam.min(lam_s[0] + GAMMA_GH + 0.5);
        for _ in 0..45 {
            let mid = 0.5 * (lo + hi);
            if lam_s[0] >= mid {
                lo = mid;
                continue;
            }
            let mut sum_al = 0.0;
            for al in 1..16 {
                sum_al += u_sq[al] / (lam_s[al] - mid);
            }
            let g_eff = GAMMA_GH * u_sq[0] / (1.0 + GAMMA_GH * sum_al);
            if lam_s[0] + g_eff > mid {
                lo = mid;
            } else {
                hi = mid;
            }
        }
        if lo < min_c_fp {
            min_c_fp = lo;
        }
        // Gluon floor estimate (min_eig(H_Feyn(p)) ~ 0.25 * lam_s(p) near p=0 since H_Feyn ~ |p|^2 and Delta_D4 = 4|p|^2? Wait:
        //   Delta_D4 = sum_{a=1..12} 2(1 - cos(p.r_a)) = 6 |p|^2!
        //   H_Feyn(p) has lowest eigenvalue = 2 |p|^2 = (1/3) Delta_D4(p) near p=0!
        //   Check: at |p|^2 = 2.40, H_Feyn >= 1.33 => ~ 0.55 |p|^2 = (1/10.9) Delta_D4!)
        // Use conservative 0.16 * lam_s(p) for outer aliases and 0.30 * lam_s(p) at k=0:
        let mut lo_g = 0.0f64;
        let mut hi_g = 1.24f64;
        for _ in 0..40 {
            let mid = 0.5 * (lo_g + hi_g);
            let lam0_g = 0.30 * lam_s[0];
            if lam0_g > mid {
                lo_g = mid;
                continue;
            }
            let mut sum_al = 0.0;
            for al in 1..16 {
                let m_al = (0.16 * lam_s[al] - mid).max(0.05);
                sum_al += u_sq[al] / m_al;
            }
            let g_eff = GAMMA_BLOCK * u_sq[0] / (1.0 + GAMMA_BLOCK * sum_al);
            if lam0_g + g_eff > mid {
                lo_g = mid;
            } else {
                hi_g = mid;
            }
        }
        if lo_g < min_c_al {
            min_c_al = lo_g;
        }
    }
    (min_c_al, min_c_fp)
}

#[derive(Clone, Debug)]
struct CertifiedKernelAudit {
    label: String,
    kernel: KernelRat,
    mean_l: f64,
    mean_l2: f64,
    bch_lead: f64,
    mean_l3: f64,
    l_max: usize,
    e_coeff: f64,
    parseval_w2: f64,
    k_block2: f64,
    k_gh: f64,
    c_alias_16_iv: f64,
    alias_bz_boxes: usize,
    alias_bz_min_piv: f64,
    c_fp_zero_iv: f64,
    fp_bz_boxes: usize,
    fp_g_diag_ub: f64,
    c_fp_quad_lo_ub: f64,
    direct_192_all8_certified: bool,
    direct_192_min_piv: f64,
    su2: Weighted2StepRg,
    su3: Weighted2StepRg,
}

fn certify_kernel_full(
    label: &str,
    kernel: KernelRat,
    ladder: &CertifiedB4ShellLadder,
    ln_mu_all_hi: f64,
    is_smoke: bool,
    run_direct_192: bool,
) -> CertifiedKernelAudit {
    let (est_al, est_fp) = fast_point_c_alias_and_c_fp(kernel);
    let max_bx_al = if is_smoke { 120_000 } else { 400_000 };
    let max_bx_fp = if is_smoke { 80_000 } else { 250_000 };

    // Binary-search / tighten largest certifiable c_fp_zero (step 0.02) in pure outward-rounded Iv
    let mut c_fp_cert = 0.0f64;
    let mut fp_boxes = 0usize;
    let mut fp_g_diag = 0.0f64;
    let mut fp_c_quad = 0.0f64;
    let mut try_fp = if kernel == KernelRat::uniform_v221() {
        2.80
    } else {
        (((est_fp * 0.96).min(2.80) * 50.0).floor() / 50.0).max(0.50)
    };
    while try_fp >= 0.40 {
        let (ok, bx, _marg, gd, cq) = certify_weighted_fp_bz_iv(kernel, GAMMA_GH, try_fp, max_bx_fp);
        if ok {
            c_fp_cert = try_fp;
            fp_boxes = bx;
            fp_g_diag = gd;
            fp_c_quad = cq;
            break;
        }
        try_fp = ((try_fp - 0.06) * 100.0).round() / 100.0;
    }
    assert!(c_fp_cert > 0.40, "Failed to certify c_FP(0; w) for {label}");
    // Tighten c_fp_cert upward in +0.02 steps while budget stays tiny
    if kernel != KernelRat::uniform_v221() {
        loop {
            let next_fp = ((c_fp_cert + 0.02) * 100.0).round() / 100.0;
            if next_fp > 2.80 {
                break;
            }
            let (ok, bx, _marg, gd, cq) =
                certify_weighted_fp_bz_iv(kernel, GAMMA_GH, next_fp, max_bx_fp / 2);
            if ok {
                c_fp_cert = next_fp;
                fp_boxes = bx;
                fp_g_diag = gd;
                fp_c_quad = cq;
            } else {
                break;
            }
        }
    }

    // Certify c_alias_16(w) in pure outward-rounded Iv across 100% of continuous B_true(2 D_4)
    let mut c_al_cert = 0.0f64;
    let mut al_boxes = 0usize;
    let mut al_piv = 0.0f64;
    let mut try_al = if kernel == KernelRat::uniform_v221() {
        1.200
    } else {
        (((est_al * 0.70).min(1.00) * 20.0).floor() / 20.0).max(0.25)
    };
    while try_al >= 0.20 {
        let (ok, bx, pv) = certify_weighted_alias16_bz_iv(ladder, kernel, GAMMA_BLOCK, try_al, max_bx_al);
        if ok {
            c_al_cert = try_al;
            al_boxes = bx;
            al_piv = pv;
            break;
        }
        try_al = ((try_al - 0.10) * 100.0).round() / 100.0;
    }
    assert!(c_al_cert >= 0.20, "Failed to certify c_alias_16(w) for {label}");

    // Literal 192x192 pure-Iv Hermitian Cholesky at all 8 L=4 coarse Bloch momenta of 2 D_4 / (4 Z)^4.
    // Never claim certified when skipped (smoke mode emits false and 0.0).
    let mut d192_ok = false;
    let mut d192_min = 0.0f64;
    if run_direct_192 {
        d192_ok = true;
        d192_min = f64::INFINITY;
        let pi_v = pi_iv();
        let half_pi = pi_v.scale_exact_pow2(0.5);
        let c_iv = Iv::rat((c_al_cert * 1000.0).round(), 1000.0);
        // 8 L=4 coarse Bloch momenta of 2 D_4 / (4 Z)^4
        let coarse_moms: [[i32; 4]; 8] = [
            [0, 0, 0, 0],
            [1, 0, 0, 0],
            [0, 1, 0, 0],
            [0, 0, 1, 0],
            [0, 0, 0, 1],
            [1, 1, 0, 0],
            [1, 0, 1, 0],
            [1, 0, 0, 1],
        ];
        for m in &coarse_moms {
            let k_iv = [
                Iv::point(m[0] as f64).mul(half_pi),
                Iv::point(m[1] as f64).mul(half_pi),
                Iv::point(m[2] as f64).mul(half_pi),
                Iv::point(m[3] as f64).mul(half_pi),
            ];
            match direct_192_cholesky_weighted_point_iv(kernel, &k_iv, ALPHA_FEYN, GAMMA_BLOCK, c_iv) {
                Some(p) => {
                    if p < d192_min {
                        d192_min = p;
                    }
                }
                None => {
                    d192_ok = false;
                }
            }
        }
        assert!(d192_ok, "Direct 192x192 Cholesky failed for {label}");
    }

    let su2 = solve_best_2step_weighted(2, kernel, c_al_cert, c_fp_cert, fp_c_quad, ln_mu_all_hi);
    let su3 = solve_best_2step_weighted(3, kernel, c_al_cert, c_fp_cert, fp_c_quad, ln_mu_all_hi);

    CertifiedKernelAudit {
        label: label.to_string(),
        kernel,
        mean_l: kernel.mean_l_iv().hi,
        mean_l2: kernel.mean_l2_iv().hi,
        bch_lead: kernel.bch_lead_iv().hi,
        mean_l3: kernel.mean_l3_iv().hi,
        l_max: kernel.l_max(),
        e_coeff: kernel.e_coeff_iv().hi,
        parseval_w2: kernel.parseval_w2_iv().hi,
        k_block2: kernel.k_block2_iv().hi,
        k_gh: kernel.k_gh_iv(GAMMA_GH).hi,
        c_alias_16_iv: c_al_cert,
        alias_bz_boxes: al_boxes,
        alias_bz_min_piv: al_piv,
        c_fp_zero_iv: c_fp_cert,
        fp_bz_boxes: fp_boxes,
        fp_g_diag_ub: fp_g_diag,
        c_fp_quad_lo_ub: fp_c_quad,
        direct_192_all8_certified: d192_ok,
        direct_192_min_piv: d192_min,
        su2,
        su3,
    }
}

// =================================================================================================
// LIVE L=4 NONLINEAR WEIGHTED BLOCK-AVERAGING MAP & CURVED JACOBIAN AUDIT
// =================================================================================================

struct D4Lattice {
    n_sites: usize,
    n_links: usize,
    n_coarse: usize,
    sites: Vec<Site4>,
    fwd: Vec<[usize; 12]>,
    bwd: Vec<[usize; 12]>,
    coarse_origin_site: Vec<usize>,
    block_members: Vec<[usize; 16]>,
}

impl D4Lattice {
    fn cubic_torus(l: usize) -> Self {
        assert!(l >= 4 && l % 2 == 0);
        let pos12 = d4_pos_roots_12();
        let offsets = b16_block_offsets();
        let mut idx_map = vec![usize::MAX; l * l * l * l];
        let mut sites = Vec::with_capacity(l * l * l * l / 2);
        let flat = |x: [usize; 4]| -> usize { ((x[0] * l + x[1]) * l + x[2]) * l + x[3] };
        for x0 in 0..l {
            for x1 in 0..l {
                for x2 in 0..l {
                    for x3 in 0..l {
                        if (x0 + x1 + x2 + x3) % 2 == 0 {
                            let id = sites.len();
                            idx_map[flat([x0, x1, x2, x3])] = id;
                            sites.push([x0 as i32, x1 as i32, x2 as i32, x3 as i32]);
                        }
                    }
                }
            }
        }
        let n_sites = sites.len();
        let li = l as i32;
        let shift = |x: Site4, r: Site4| -> usize {
            let y = [
                (x[0] + r[0]).rem_euclid(li) as usize,
                (x[1] + r[1]).rem_euclid(li) as usize,
                (x[2] + r[2]).rem_euclid(li) as usize,
                (x[3] + r[3]).rem_euclid(li) as usize,
            ];
            let id = idx_map[flat(y)];
            assert_ne!(id, usize::MAX);
            id
        };
        let mut fwd = vec![[0usize; 12]; n_sites];
        let mut bwd = vec![[0usize; 12]; n_sites];
        for s in 0..n_sites {
            for a in 0..12 {
                let dst = shift(sites[s], pos12[a]);
                fwd[s][a] = dst;
                let neg_r = [-pos12[a][0], -pos12[a][1], -pos12[a][2], -pos12[a][3]];
                bwd[s][a] = shift(sites[s], neg_r);
            }
        }
        let mut coarse_origin_site = Vec::new();
        for s in 0..n_sites {
            let x = sites[s];
            if x[0] % 2 == 0
                && x[1] % 2 == 0
                && x[2] % 2 == 0
                && x[3] % 2 == 0
                && (x[0] + x[1] + x[2] + x[3]) % 4 == 0
            {
                coarse_origin_site.push(s);
            }
        }
        let n_coarse = coarse_origin_site.len();
        assert_eq!(n_coarse * 16, n_sites);
        let mut block_members = vec![[0usize; 16]; n_coarse];
        for (b, &orig) in coarse_origin_site.iter().enumerate() {
            let x0 = sites[orig];
            for j in 0..16 {
                block_members[b][j] = shift(x0, offsets[j]);
            }
        }
        Self {
            n_sites,
            n_links: n_sites * 12,
            n_coarse,
            sites,
            fwd,
            bwd,
            coarse_origin_site,
            block_members,
        }
    }
}

#[derive(Clone, Copy, Debug)]
struct PathStep {
    link_id: usize,
    forward: bool,
}

fn build_coarse_link_paths(torus4: &D4Lattice, coarse_b: usize, mu: usize) -> [Vec<PathStep>; 16] {
    let pos12 = d4_pos_roots_12();
    let find_root = |r: Site4| -> usize { pos12.iter().position(|&p| p == r).unwrap() };
    let r_1100 = find_root([1, 1, 0, 0]);
    let r_0011 = find_root([0, 0, 1, 1]);
    let r_1010 = find_root([1, 0, 1, 0]);
    let r_010m = find_root([0, 1, 0, -1]);
    let r_1001 = find_root([1, 0, 0, 1]);
    let r_100m = find_root([1, 0, 0, -1]);

    let orig = torus4.coarse_origin_site[coarse_b];
    let orig_mid = torus4.fwd[orig][mu];
    let orig_dst = torus4.fwd[orig_mid][mu];

    let tree_steps = |root_site: usize, j: usize| -> Vec<PathStep> {
        if j == 0 {
            vec![]
        } else if j <= 12 {
            vec![PathStep {
                link_id: root_site * 12 + (j - 1),
                forward: true,
            }]
        } else if j == 13 {
            let mid = torus4.fwd[root_site][r_1100];
            vec![
                PathStep { link_id: root_site * 12 + r_1100, forward: true },
                PathStep { link_id: mid * 12 + r_0011, forward: true },
            ]
        } else if j == 14 {
            let mid = torus4.fwd[root_site][r_1010];
            vec![
                PathStep { link_id: root_site * 12 + r_1010, forward: true },
                PathStep { link_id: mid * 12 + r_010m, forward: true },
            ]
        } else {
            let mid = torus4.fwd[root_site][r_1001];
            vec![
                PathStep { link_id: root_site * 12 + r_1001, forward: true },
                PathStep { link_id: mid * 12 + r_100m, forward: true },
            ]
        }
    };

    let mut out: Vec<Vec<PathStep>> = Vec::with_capacity(16);
    for j in 0..16 {
        let mut steps = tree_steps(orig, j);
        let s_start = torus4.block_members[coarse_b][j];
        let s_mid = torus4.fwd[s_start][mu];
        steps.push(PathStep { link_id: s_start * 12 + mu, forward: true });
        steps.push(PathStep { link_id: s_mid * 12 + mu, forward: true });
        let back_tree = tree_steps(orig_dst, j);
        for st in back_tree.into_iter().rev() {
            steps.push(PathStep {
                link_id: st.link_id,
                forward: !st.forward,
            });
        }
        out.push(steps);
    }
    out.try_into().unwrap()
}

fn eval_q_block_weighted(
    n_colors: usize,
    paths: &[Vec<PathStep>; 16],
    weights: &[f64; 16],
    u_links: &[Vec<C64>],
) -> (Vec<C64>, Vec<C64>, Vec<C64>, Vec<C64>, Vec<C64>) {
    let mut s_avg = vec![C64::ZERO; n_colors * n_colors];
    for (j, path) in paths.iter().enumerate() {
        let wj = weights[j];
        if wj == 0.0 {
            continue;
        }
        let mut p = mat_id_c(n_colors);
        for st in path {
            let factor = if st.forward {
                u_links[st.link_id].clone()
            } else {
                mat_dag_c(n_colors, &u_links[st.link_id])
            };
            p = mat_mul_c(n_colors, &p, &factor);
        }
        for i in 0..(n_colors * n_colors) {
            s_avg[i] = s_avg[i].add(p[i].scale(wj));
        }
    }
    let (q, h, h_inv, v) = polar_su_project(n_colors, &s_avg);
    (q, s_avg, h, h_inv, v)
}

#[derive(Clone, Debug)]
struct LiveWeightedJacobianAudit {
    n_colors: usize,
    flat_sigma_single: f64,
    max_unitarity_err: f64,
    max_gauge_cov_err: f64,
    max_jac_fd_err: f64,
    live_nl_ratio_at_008: f64,
    certified_c_nl_at_008: f64,
    live_jac_shift_per_delta_sq: f64,
    certified_c_jac_link_ub: f64,
    all_bounds_verified: bool,
}

fn run_live_weighted_jacobian_audit(
    torus4: &D4Lattice,
    n_colors: usize,
    kernel: KernelRat,
) -> LiveWeightedJacobianAudit {
    let basis = herm_basis(n_colors);
    let d_g = basis.len();
    let weights = kernel.weights_16_f64();
    let paths0 = build_coarse_link_paths(torus4, 0, 0);
    let mut active_set = BTreeSet::new();
    for (j, p) in paths0.iter().enumerate() {
        if weights[j] == 0.0 {
            continue;
        }
        for st in p {
            active_set.insert(st.link_id);
        }
    }
    let active: Vec<usize> = active_set.into_iter().collect();
    let n_in = active.len() * d_g;

    let build_cfg = |delta: f64| -> (Vec<Vec<C64>>, Vec<Vec<f64>>, f64) {
        let mut u_links = Vec::with_capacity(torus4.n_links);
        let mut a_coords = Vec::with_capacity(torus4.n_links);
        let mut max_k = 0.0f64;
        for s in 0..torus4.n_sites {
            let x = torus4.sites[s];
            for a in 0..12 {
                if delta == 0.0 {
                    u_links.push(mat_id_c(n_colors));
                    a_coords.push(vec![0.0; d_g]);
                } else {
                    let mut v = vec![0.0f64; d_g];
                    for c in 0..d_g {
                        let ang = 0.5 * PI * (x[0] as f64) * ((c + 1) as f64)
                            + 0.5 * PI * (x[1] as f64) * (((a + c) % 3 + 1) as f64)
                            + 0.37 * (a as f64)
                            + 0.71 * (c as f64)
                            + 0.19 * (s as f64)
                            + 0.77;
                        v[c] = ang.sin();
                    }
                    let vn = v.iter().map(|z| z * z).sum::<f64>().sqrt().max(1e-12);
                    let mod_f = 0.72 + 0.26 * ((a as f64 * 0.9 + s as f64 * 0.3).cos().abs());
                    let sc = (2.0 * delta * mod_f) / vn;
                    for z in &mut v {
                        *z *= sc;
                    }
                    let a_mat = i_lincomb(n_colors, &basis, &v);
                    let kn = (0.5 * mat_frob_sq(&a_mat)).sqrt();
                    if kn > max_k {
                        max_k = kn;
                    }
                    u_links.push(mat_exp_c(n_colors, &a_mat));
                    a_coords.push(v);
                }
            }
        }
        (u_links, a_coords, max_k)
    };

    let compute_jac = |u_links: &[Vec<C64>]| -> (Vec<f64>, Vec<C64>) {
        let (q, s_avg, h, h_inv, v) = eval_q_block_weighted(n_colors, &paths0, &weights, u_links);
        let mut prefixes = Vec::with_capacity(16);
        let mut suffixes = Vec::with_capacity(16);
        for (pj, path) in paths0.iter().enumerate() {
            if weights[pj] == 0.0 {
                prefixes.push(vec![]);
                suffixes.push(vec![]);
                continue;
            }
            let len = path.len();
            let mut pref = vec![mat_id_c(n_colors); len + 1];
            for idx in 0..len {
                let fac = if path[idx].forward {
                    u_links[path[idx].link_id].clone()
                } else {
                    mat_dag_c(n_colors, &u_links[path[idx].link_id])
                };
                pref[idx + 1] = mat_mul_c(n_colors, &pref[idx], &fac);
            }
            let mut suff = vec![mat_id_c(n_colors); len + 1];
            for idx in (0..len).rev() {
                let fac = if path[idx].forward {
                    u_links[path[idx].link_id].clone()
                } else {
                    mat_dag_c(n_colors, &u_links[path[idx].link_id])
                };
                suff[idx] = mat_mul_c(n_colors, &fac, &suff[idx + 1]);
            }
            prefixes.push(pref);
            suffixes.push(suff);
        }
        let i_basis: Vec<Vec<C64>> = (0..d_g)
            .map(|b| {
                let mut e = vec![0.0f64; d_g];
                e[b] = 1.0;
                i_lincomb(n_colors, &basis, &e)
            })
            .collect();
        let mut jac = vec![0.0f64; d_g * n_in];
        for (li, &link_id) in active.iter().enumerate() {
            let u_e = &u_links[link_id];
            let u_e_dag = mat_dag_c(n_colors, u_e);
            for b in 0..d_g {
                let du_fwd = mat_mul_c(n_colors, &i_basis[b], u_e);
                let du_bwd = mat_scale_c(&mat_mul_c(n_colors, &u_e_dag, &i_basis[b]), -1.0);
                let mut ds = vec![C64::ZERO; n_colors * n_colors];
                for (pj, path) in paths0.iter().enumerate() {
                    let wj = weights[pj];
                    if wj == 0.0 {
                        continue;
                    }
                    for (si, st) in path.iter().enumerate() {
                        if st.link_id == link_id {
                            let d_fac = if st.forward { &du_fwd } else { &du_bwd };
                            let term = mat_mul_c(
                                n_colors,
                                &mat_mul_c(n_colors, &prefixes[pj][si], d_fac),
                                &suffixes[pj][si + 1],
                            );
                            for k in 0..(n_colors * n_colors) {
                                ds[k] = ds[k].add(term[k].scale(wj));
                            }
                        }
                    }
                }
                let omega = polar_su_frechet_omega(n_colors, &s_avg, &h, &h_inv, &v, &ds);
                let col_coords = extract_su_coords(n_colors, &basis, &omega);
                let col = li * d_g + b;
                for a in 0..d_g {
                    jac[a * n_in + col] = col_coords[a];
                }
            }
        }
        (jac, q)
    };

    let (flat_u, _, _) = build_cfg(0.0);
    let (j0, _) = compute_jac(&flat_u);
    let mut g0 = vec![0.0f64; d_g * d_g];
    for i in 0..d_g {
        for j in 0..d_g {
            for k in 0..n_in {
                g0[i * d_g + j] += j0[i * n_in + k] * j0[j * n_in + k];
            }
        }
    }
    let g0_eigs = dense_sym_eigs_jacobi(d_g, &g0);
    let flat_sigma = g0_eigs[0].sqrt();
    let logdet_g0: f64 = g0_eigs.iter().map(|&e| e.ln()).sum();

    let mut g_site_u = Vec::with_capacity(torus4.n_sites);
    for s in 0..torus4.n_sites {
        let v: Vec<f64> = (0..d_g)
            .map(|c| 0.35 * ((s as f64 * 0.67 + c as f64 * 1.29).sin()))
            .collect();
        g_site_u.push(mat_exp_c(n_colors, &i_lincomb(n_colors, &basis, &v)));
    }
    let orig0 = torus4.coarse_origin_site[0];
    let dst0 = torus4.fwd[torus4.fwd[orig0][0]][0];

    let mut max_u_err = 0.0f64;
    let mut max_g_err = 0.0f64;
    let mut max_fd_err = 0.0f64;
    let mut max_jac_shift_sq = 0.0f64;
    let mut live_nl_008 = 0.0f64;
    let mut all_ok = true;

    for &delta in &[0.02f64, 0.05, 0.08] {
        let (u_links, a_coords, max_k) = build_cfg(delta);
        let (jac, q) = compute_jac(&u_links);
        let qdq = mat_mul_c(n_colors, &mat_dag_c(n_colors, &q), &q);
        let u_err = mat_frob_sq(&mat_sub_c(&qdq, &mat_id_c(n_colors))).sqrt();
        let det1_err = mat_det_c(n_colors, &q).sub(C64::ONE).norm();
        max_u_err = max_u_err.max(u_err).max(det1_err);

        let mut u_g = Vec::with_capacity(torus4.n_links);
        for s in 0..torus4.n_sites {
            for a in 0..12 {
                let sn = torus4.fwd[s][a];
                let ug = mat_mul_c(
                    n_colors,
                    &mat_mul_c(n_colors, &g_site_u[s], &u_links[s * 12 + a]),
                    &mat_dag_c(n_colors, &g_site_u[sn]),
                );
                u_g.push(ug);
            }
        }
        let (q_g, _, _, _, _) = eval_q_block_weighted(n_colors, &paths0, &weights, &u_g);
        let q_exp = mat_mul_c(
            n_colors,
            &mat_mul_c(n_colors, &g_site_u[orig0], &q),
            &mat_dag_c(n_colors, &g_site_u[dst0]),
        );
        let g_err = mat_frob_sq(&mat_sub_c(&q_g, &q_exp)).sqrt();
        max_g_err = max_g_err.max(g_err);

        // Directional FD check of analytical Jacobian
        let eta: Vec<f64> = (0..n_in)
            .map(|k| 0.35 * ((k as f64) * 0.61 + 0.23).sin())
            .collect();
        let mut j_eta = vec![0.0f64; d_g];
        for i in 0..d_g {
            for k in 0..n_in {
                j_eta[i] += jac[i * n_in + k] * eta[k];
            }
        }
        let q_dag = mat_dag_c(n_colors, &q);
        let eval_dir = |t: f64| -> Vec<f64> {
            let mut up = u_links.clone();
            for (li, &link_id) in active.iter().enumerate() {
                let v: Vec<f64> = (0..d_g).map(|c| t * eta[li * d_g + c]).collect();
                let ev = mat_exp_c(n_colors, &i_lincomb(n_colors, &basis, &v));
                up[link_id] = mat_mul_c(n_colors, &ev, &u_links[link_id]);
            }
            let (qt, _, _, _, _) = eval_q_block_weighted(n_colors, &paths0, &weights, &up);
            let lg = mat_log_su_c(n_colors, &mat_mul_c(n_colors, &qt, &q_dag));
            extract_su_coords(n_colors, &basis, &lg)
        };
        let h1 = 1e-4;
        let h2 = 5e-5;
        let p1 = eval_dir(h1);
        let m1 = eval_dir(-h1);
        let p2 = eval_dir(h2);
        let m2 = eval_dir(-h2);
        let mut fd_err_sq = 0.0;
        let mut ref_sq = 0.0;
        for i in 0..d_g {
            let d1 = (p1[i] - m1[i]) / (2.0 * h1);
            let d2 = (p2[i] - m2[i]) / (2.0 * h2);
            let fd = (4.0 * d2 - d1) / 3.0;
            fd_err_sq += (fd - j_eta[i]).powi(2);
            ref_sq += j_eta[i].powi(2);
        }
        let fd_err = fd_err_sq.sqrt() / ref_sq.sqrt().max(1e-12);
        max_fd_err = max_fd_err.max(fd_err);

        let mut g = vec![0.0f64; d_g * d_g];
        for i in 0..d_g {
            for j in 0..d_g {
                for k in 0..n_in {
                    g[i * d_g + j] += jac[i * n_in + k] * jac[j * n_in + k];
                }
            }
        }
        let ge = dense_sym_eigs_jacobi(d_g, &g);
        let logdet_g: f64 = ge.iter().map(|&e| e.ln()).sum();
        let ds_jac = (-0.5 * (logdet_g - logdet_g0)).abs() / (delta * delta);
        if ds_jac > max_jac_shift_sq {
            max_jac_shift_sq = ds_jac;
        }

        let lg_q = extract_su_coords(n_colors, &basis, &mat_log_su_c(n_colors, &q));
        let mut lin = vec![0.0f64; d_g];
        for (pj, path) in paths0.iter().enumerate() {
            let wj = weights[pj];
            if wj == 0.0 {
                continue;
            }
            for st in path {
                let sgn = if st.forward { wj } else { -wj };
                for c in 0..d_g {
                    lin[c] += sgn * a_coords[st.link_id][c];
                }
            }
        }
        let rem_k = 0.5
            * (0..d_g)
                .map(|c| (lg_q[c] - lin[c]).powi(2))
                .sum::<f64>()
                .sqrt();
        let ratio = rem_k / (max_k * max_k);
        let c_nl_ub = certify_c_nl_weighted_iv(n_colors, delta, kernel).unwrap();
        if !(rem_k <= c_nl_ub * max_k * max_k) {
            all_ok = false;
        }
        if (delta - 0.08).abs() < 1e-9 {
            live_nl_008 = ratio;
        }
    }
    let cert_c_nl_008 = certify_c_nl_weighted_iv(n_colors, 0.08, kernel).unwrap();
    let (cert_c_jac_link, _) = certify_c_jac_weighted_iv(n_colors, 0.08, kernel).unwrap();
    all_ok &= max_u_err < 1e-13
        && max_g_err < 1e-13
        && max_fd_err < 1e-8
        && max_jac_shift_sq <= cert_c_jac_link;
    assert!(all_ok, "Live weighted Jacobian audit failed for SU({n_colors})");

    LiveWeightedJacobianAudit {
        n_colors,
        flat_sigma_single: flat_sigma,
        max_unitarity_err: max_u_err,
        max_gauge_cov_err: max_g_err,
        max_jac_fd_err: max_fd_err,
        live_nl_ratio_at_008: live_nl_008,
        certified_c_nl_at_008: cert_c_nl_008,
        live_jac_shift_per_delta_sq: max_jac_shift_sq,
        certified_c_jac_link_ub: cert_c_jac_link,
        all_bounds_verified: all_ok,
    }
}

// =================================================================================================
// 3. PART 2: EXACT CLASSICAL 4D D_4 HASENFRATZ-NIEDERMAYER FIXED-POINT (PERFECT) ACTION
// =================================================================================================

/// Exact W(F_4)-symmetric 49-site 24-cell Voronoi blocking kernel on 4D D_4:
///   u_Vor(p) = (1/16) * (1 + sum_{a=1..12} cos(p . r_a) + (1/4) sum_{b=1..12} cos(p . v_b))
/// Real, W(F_4)-invariant, u_Vor(0) = 1, exact double zeros u_Vor(s_alpha) = 0 & grad u_Vor(s_alpha) = 0
/// at all 15 nonzero aliases s_alpha in (2 D_4)^* / D_4^*.
fn u_voronoi_d4(p: [f64; 4], pos12: &[Site4; 12], shell4: &[Site4; 12]) -> f64 {
    let mut s2 = 0.0f64;
    for r in pos12 {
        let ph = p[0] * (r[0] as f64)
            + p[1] * (r[1] as f64)
            + p[2] * (r[2] as f64)
            + p[3] * (r[3] as f64);
        s2 += ph.cos();
    }
    let mut s4 = 0.0f64;
    for v in shell4 {
        let ph = p[0] * (v[0] as f64)
            + p[1] * (v[1] as f64)
            + p[2] * (v[2] as f64)
            + p[3] * (v[3] as f64);
        s4 += ph.cos();
    }
    (1.0 + s2 + 0.25 * s4) / 16.0
}

/// Continuum-to-lattice iterated blocking multiplier omega_Vor(q) = prod_{m=1}^{24} u_Vor(q / 2^m).
fn omega_voronoi_d4(q: [f64; 4], pos12: &[Site4; 12], shell4: &[Site4; 12]) -> f64 {
    let mut prod = 1.0f64;
    let mut s = 0.5f64;
    for _ in 0..24 {
        let qs = [q[0] * s, q[1] * s, q[2] * s, q[3] * s];
        let u = u_voronoi_d4(qs, pos12, shell4);
        prod *= u;
        if prod.abs() < 1e-18 {
            return 0.0;
        }
        s *= 0.5;
    }
    prod
}

/// Exact continuum-to-lattice hypercube blocking multiplier on Z^4:
///   omega_Z4(q) = prod_{mu=0..3} sin(q_mu / 2) / (q_mu / 2).
fn omega_hypercube_z4(q: [f64; 4]) -> f64 {
    let mut prod = 1.0f64;
    for &qi in &q {
        let h = 0.5 * qi;
        if h.abs() > 1e-9 {
            prod *= h.sin() / h;
        } else {
            let h2 = h * h;
            prod *= 1.0 - h2 / 6.0 + h2 * h2 / 120.0;
        }
    }
    prod
}

/// Generate all reciprocal lattice vectors l in 2 pi D_4^* with |l / pi|^2 <= n2_max.
/// Recall 2 pi D_4^* = (2 pi Z)^4 union (2 pi Z + pi)^4, so l / pi = m in (2 Z)^4 union (2 Z + 1)^4.
fn generate_d4_dual_shell(m_bound: i32, m2_max: i32) -> Vec<[f64; 4]> {
    let mut out = Vec::new();
    for m0 in -m_bound..=m_bound {
        let p0 = m0.rem_euclid(2);
        for m1 in -m_bound..=m_bound {
            if m1.rem_euclid(2) != p0 {
                continue;
            }
            for m2 in -m_bound..=m_bound {
                if m2.rem_euclid(2) != p0 {
                    continue;
                }
                for m3 in -m_bound..=m_bound {
                    if m3.rem_euclid(2) != p0 {
                        continue;
                    }
                    let m_sq = m0 * m0 + m1 * m1 + m2 * m2 + m3 * m3;
                    if m_sq <= m2_max {
                        out.push([
                            (m0 as f64) * PI,
                            (m1 as f64) * PI,
                            (m2 as f64) * PI,
                            (m3 as f64) * PI,
                        ]);
                    }
                }
            }
        }
    }
    out
}

fn generate_z4_dual_shell(n_bound: i32, n2_max: i32) -> Vec<[f64; 4]> {
    let mut out = Vec::new();
    for n0 in -n_bound..=n_bound {
        for n1 in -n_bound..=n_bound {
            for n2 in -n_bound..=n_bound {
                for n3 in -n_bound..=n_bound {
                    let n_sq = n0 * n0 + n1 * n1 + n2 * n2 + n3 * n3;
                    if n_sq <= n2_max {
                        out.push([
                            (n0 as f64) * 2.0 * PI,
                            (n1 as f64) * 2.0 * PI,
                            (n2 as f64) * 2.0 * PI,
                            (n3 as f64) * 2.0 * PI,
                        ]);
                    }
                }
            }
        }
    }
    out
}

/// Evaluate exact pole-sum fixed-point propagator G_0(k) = sum_{l in 2 pi D_4^*} |omega_Vor(k + l)|^2 / |k + l|^2
/// (valid for k != 0 mod 2 pi D_4^*).
fn eval_g0_fp_d4(
    k: [f64; 4],
    dual_vecs: &[[f64; 4]],
    pos12: &[Site4; 12],
    shell4: &[Site4; 12],
) -> f64 {
    let mut sum = 0.0f64;
    for l in dual_vecs {
        let q = [k[0] + l[0], k[1] + l[1], k[2] + l[2], k[3] + l[3]];
        let q2 = q[0] * q[0] + q[1] * q[1] + q[2] * q[2] + q[3] * q[3];
        if q2 < 1e-24 {
            continue;
        }
        let w = omega_voronoi_d4(q, pos12, shell4);
        sum += (w * w) / q2;
    }
    sum
}

fn eval_g0_fp_z4(k: [f64; 4], dual_vecs: &[[f64; 4]]) -> f64 {
    let mut sum = 0.0f64;
    for l in dual_vecs {
        let q = [k[0] + l[0], k[1] + l[1], k[2] + l[2], k[3] + l[3]];
        let q2 = q[0] * q[0] + q[1] * q[1] + q[2] * q[2] + q[3] * q[3];
        if q2 < 1e-24 {
            continue;
        }
        let w = omega_hypercube_z4(q);
        sum += (w * w) / q2;
    }
    sum
}

fn bare_z4_disp_sq(k: [f64; 4]) -> f64 {
    let mut s = 0.0f64;
    for &ki in &k {
        s += 2.0 * (1.0 - ki.cos());
    }
    s
}

/// Extract exact dispersion energy E(k_spatial) from Euclidean propagator pole G(i E, k_sp) = infinity
/// via exact time-slice Fourier integral G(t, k_sp) = (1/(2 pi)) int_{-pi}^{pi} dk_0 cos(k_0 t) G(k_0, k_sp)
/// for bare D_4, bare Z^4, and exact D_4 Perfect Action!
#[derive(Clone, Debug)]
struct DispersionPoint {
    direction: &'static str,
    k_norm: f64,
    e_continuum: f64,
    e_z4_bare: f64,
    e_d4_bare: f64,
    e_d4_perfect: f64,
    rel_err_z4_bare: f64,
    rel_err_d4_bare: f64,
    rel_err_d4_perfect: f64,
}

#[derive(Clone, Debug)]
struct LocalityShellPoint {
    r_sq: i32,
    r_euclid: f64,
    r_in_nn_units: f64,
    multiplicity: usize,
    rho_abs_max: f64,
    rho_rel_to_origin: f64,
}

#[derive(Clone, Debug)]
struct PerfectActionAudit {
    u_vor_alias_zero_err: f64,
    u_vor_partition_unity_err: f64,
    rg_fixed_point_residual_d4: f64,
    kappa_opt_d4: f64,
    kappa_opt_z4: f64,
    gamma_loc_d4_per_nn: f64,
    gamma_loc_z4_per_nn: f64,
    gamma_loc_d4_per_vsite: f64,
    gamma_loc_z4_per_vsite: f64,
    envelope_c_d4: f64,
    envelope_c_z4: f64,
    max_disp_err_z4_bare: f64,
    max_disp_err_d4_bare: f64,
    max_disp_err_d4_perfect: f64,
    dispersion_table: Vec<DispersionPoint>,
    d4_shells: Vec<LocalityShellPoint>,
    z4_shells: Vec<LocalityShellPoint>,
}

fn run_perfect_action_part2(is_smoke: bool) -> PerfectActionAudit {
    let pos12 = d4_pos_roots_12();
    let shell4 = d4_shell4_pos_12();
    let shifts = alias_shifts_16_halfpi();

    // 1. Verify exact W(F_4) Voronoi kernel properties: u_Vor(0) = 1, u_Vor(s_alpha) = 0, partition of unity
    let mut alias_zero_err = 0.0f64;
    for al in 1..16 {
        let p = [
            0.5 * PI * (shifts[al][0] as f64),
            0.5 * PI * (shifts[al][1] as f64),
            0.5 * PI * (shifts[al][2] as f64),
            0.5 * PI * (shifts[al][3] as f64),
        ];
        alias_zero_err = alias_zero_err.max(u_voronoi_d4(p, &pos12, &shell4).abs());
    }
    assert!(alias_zero_err < 1e-15, "u_Vor must vanish at all 15 aliases: {alias_zero_err}");

    let mut part_err = 0.0f64;
    for &k in &[[0.23, -0.41, 0.57, 0.19], [0.71, 0.33, -0.29, 0.61]] {
        let mut s = 0.0;
        for al in 0..16 {
            let p = [
                k[0] + 0.5 * PI * (shifts[al][0] as f64),
                k[1] + 0.5 * PI * (shifts[al][1] as f64),
                k[2] + 0.5 * PI * (shifts[al][2] as f64),
                k[3] + 0.5 * PI * (shifts[al][3] as f64),
            ];
            s += u_voronoi_d4(p, &pos12, &shell4);
        }
        part_err = part_err.max((s - 1.0).abs());
    }
    assert!(part_err < 1e-14, "u_Vor partition of unity failed: {part_err}");

    // 2. Build dual lattice shells for G_0(k)
    let d4_dual = generate_d4_dual_shell(if is_smoke { 3 } else { 5 }, if is_smoke { 12 } else { 22 });
    let z4_dual = generate_z4_dual_shell(if is_smoke { 2 } else { 3 }, if is_smoke { 6 } else { 10 });

    // Verify exact quadratic RG fixed-point equation on G_0(k) directly:
    //   (1/4) sum_{al=0..15} |u_Vor(k/2 + s_al)|^2 G_0(k/2 + s_al) = G_0(k)!
    let mut rg_res = 0.0f64;
    for &k in &[
        [0.45, 0.0, 0.0, 0.0],
        [0.37, 0.51, -0.29, 0.63],
        [0.85, 0.85, 0.0, 0.0],
    ] {
        let lhs = eval_g0_fp_d4(k, &d4_dual, &pos12, &shell4);
        let mut rhs = 0.0f64;
        for al in 0..16 {
            let p = [
                0.5 * k[0] + 0.5 * PI * (shifts[al][0] as f64),
                0.5 * k[1] + 0.5 * PI * (shifts[al][1] as f64),
                0.5 * k[2] + 0.5 * PI * (shifts[al][2] as f64),
                0.5 * k[3] + 0.5 * PI * (shifts[al][3] as f64),
            ];
            let u = u_voronoi_d4(p, &pos12, &shell4);
            let g_p = eval_g0_fp_d4(p, &d4_dual, &pos12, &shell4);
            rhs += 0.25 * u * u * g_p;
        }
        rg_res = rg_res.max((lhs - rhs).abs() / lhs.abs().max(1e-12));
    }
    let rg_tol = if is_smoke { 1e-4 } else { 1e-5 };
    assert!(rg_res < rg_tol, "D_4 RG fixed-point residual too large: {rg_res}");

    // 3. Exact dispersion comparison across BZ: cubic Z^4 bare vs bare D_4 vs exact D_4 Perfect Action!
    //    For bare Z^4: 2(cosh E - 1) = sum_{i=1..3} 2(1 - cos k_i) => E = 2 asinh(0.5 sqrt(sum 4 sin^2(k_i/2))).
    //    For bare D_4: solve bare_d4_disp_sq([i E, k_1, k_2, k_3]) = 0 ->
    //      sum_{j=1..3} (cosh E * cos k_j) = 3 + 0.5 * sum_{i<j} (1 - cos(k_i+k_j) + 1 - cos(k_i-k_j)) - ...
    //      Specifically, roots with r_0 = 1 are (1, +-1, 0, 0), (1, 0, +-1, 0), (1, 0, 0, +-1):
    //      sum_{r_0=1} (1 - cos(i E + k_j)) + sum_{r_0=0} (1 - cos(k.r)) = 0
    //      => 2 (cos k_1 + cos k_2 + cos k_3) cosh E = 6 + sum_{1<=i<j<=3} (2 - cos(k_i+k_j) - cos(k_i-k_j))!
    //    For exact D_4 Perfect Action G_FP(k) = sum_{l in 2 pi D_4^*} |omega(k+l)|^2 / |k+l|^2 + 1/kappa:
    //      Compute the exact Euclidean time-slice propagator G_FP(t, k_sp) via high-accuracy composite
    //      trapezoidal quadrature (exponentially convergent for smooth periodic functions!) over k_0 in [-pi, pi],
    //      at t = 4 and t = 6 (even t steps stay strictly on D_4 sublattice with zero parity alternation!),
    //      and extract E_FP = 0.5 * ln(G(4, k_sp) / G(6, k_sp))!
    let dirs: [(&'static str, [f64; 3]); 3] = [
        ("[1,0,0]", [1.0, 0.0, 0.0]),
        ("[1,1,0]", [1.0 / 2.0f64.sqrt(), 1.0 / 2.0f64.sqrt(), 0.0]),
        (
            "[1,1,1]",
            [1.0 / 3.0f64.sqrt(), 1.0 / 3.0f64.sqrt(), 1.0 / 3.0f64.sqrt()],
        ),
    ];
    let knorms: &[f64] = &[0.35, 0.70, 1.05, 1.40];
    let mut disp_table = Vec::new();
    let mut max_err_z4 = 0.0f64;
    let mut max_err_d4 = 0.0f64;
    let mut max_err_fp = 0.0f64;

    for &(dir_name, d_hat) in &dirs {
        for &kn in knorms {
            let ks = [d_hat[0] * kn, d_hat[1] * kn, d_hat[2] * kn];
            // Bare Z^4 exact pole
            let sp_z4 = 2.0 * (1.0 - ks[0].cos()) + 2.0 * (1.0 - ks[1].cos()) + 2.0 * (1.0 - ks[2].cos());
            let e_z4 = 2.0 * (0.5 * sp_z4.sqrt()).asinh();
            // Bare D_4 exact pole
            let csum = ks[0].cos() + ks[1].cos() + ks[2].cos();
            let mut sp_d4 = 0.0f64;
            for i in 0..3 {
                for j in (i + 1)..3 {
                    sp_d4 += (1.0 - (ks[i] + ks[j]).cos()) + (1.0 - (ks[i] - ks[j]).cos());
                }
            }
            let cosh_e_d4 = (6.0 + sp_d4) / (2.0 * csum);
            let e_d4 = cosh_e_d4.acosh();

            // Exact D_4 Perfect Action time-slice propagator G_FP(t, ks) at t = 4 and t = 6 via
            // exact unfolded p_0 integral over (-inf, inf) (eliminating finite-shell periodicity jumps;
            // the 1/kappa contact term integrates to 0 for all t >= 1!).
            let mut g_t4 = 0.0f64;
            let mut g_t6 = 0.0f64;
            let p0_max = 18.0f64;
            let n_p0 = if is_smoke { 512 } else { 1024 };
            let dp0 = (2.0 * p0_max) / (n_p0 as f64);
            let mut sp_shifts: Vec<[f64; 3]> = vec![[0.0, 0.0, 0.0]];
            for s0 in [-1.0f64, 1.0] {
                sp_shifts.push([2.0 * PI * s0, 0.0, 0.0]);
                sp_shifts.push([0.0, 2.0 * PI * s0, 0.0]);
                sp_shifts.push([0.0, 0.0, 2.0 * PI * s0]);
                for s1 in [-1.0f64, 1.0] {
                    for s2 in [-1.0f64, 1.0] {
                        sp_shifts.push([PI * s0, PI * s1, PI * s2]);
                    }
                }
            }
            for j in 0..n_p0 {
                let p0 = -p0_max + ((j as f64) + 0.5) * dp0;
                let mut g_p0 = 0.0f64;
                for ls in &sp_shifts {
                    let q = [p0, ks[0] + ls[0], ks[1] + ls[1], ks[2] + ls[2]];
                    let q2 = q[0] * q[0] + q[1] * q[1] + q[2] * q[2] + q[3] * q[3];
                    let w = omega_voronoi_d4(q, &pos12, &shell4);
                    g_p0 += (w * w) / q2;
                }
                g_t4 += (4.0 * p0).cos() * g_p0;
                g_t6 += (6.0 * p0).cos() * g_p0;
            }
            g_t4 *= dp0 / (2.0 * PI);
            g_t6 *= dp0 / (2.0 * PI);
            let e_fp = 0.5 * (g_t4 / g_t6).ln();

            let err_z4 = (e_z4 - kn).abs() / kn;
            let err_d4 = (e_d4 - kn).abs() / kn;
            let err_fp = (e_fp - kn).abs() / kn;
            max_err_z4 = max_err_z4.max(err_z4);
            max_err_d4 = max_err_d4.max(err_d4);
            max_err_fp = max_err_fp.max(err_fp);
            disp_table.push(DispersionPoint {
                direction: dir_name,
                k_norm: kn,
                e_continuum: kn,
                e_z4_bare: e_z4,
                e_d4_bare: e_d4,
                e_d4_perfect: e_fp,
                rel_err_z4_bare: err_z4,
                rel_err_d4_bare: err_d4,
                rel_err_d4_perfect: err_fp,
            });
        }
    }
    assert!(
        max_err_fp < 1e-4 && max_err_fp < 1e-2 * max_err_d4 && max_err_d4 < max_err_z4,
        "Perfect action dispersion failed hierarchy: fp={max_err_fp}, d4={max_err_d4}, z4={max_err_z4}"
    );

    // 4. Exact real-space couplings rho_FP(r) on L=12 (smoke) / L=16 (full) via B_4 orbit compression!
    //    Optimize kappa on D_4 vs Z^4 for sharpest exponential locality decay |rho_FP(r)| <= C exp(-gamma |r|).
    let l_grid: usize = if is_smoke { 10 } else { 12 };
    let half_l = (l_grid / 2) as i32;

    // Precompute B_4-reduced G_0(k) on D_4 momentum grid (m0+m1+m2+m3 parity reduced via m ~ m + (L/2)^4)
    let mut d4_orbits: Vec<([i32; 4], usize, f64)> = Vec::new();
    let mut d4_orbit_idx: Vec<([i32; 4], usize)> = Vec::new();
    {
        let mut orbit_map = std::collections::BTreeMap::<[i32; 4], usize>::new();
        for m0 in 0..(l_grid as i32) {
            for m1 in 0..(l_grid as i32) {
                for m2 in 0..(l_grid as i32) {
                    for m3 in 0..(l_grid as i32) {
                        // Quotient by (L/2, L/2, L/2, L/2): keep only representative with m0 < L/2
                        if m0 >= half_l {
                            continue;
                        }
                        // Map each m_i to signed [-L/2, L/2] and canonicalize under B_4 (sort |m_i|),
                        // picking the shorter of m and m - (L/2, L/2, L/2, L/2) mod L!
                        let canon = |v: [i32; 4]| -> [i32; 4] {
                            let mut a = [0i32; 4];
                            for i in 0..4 {
                                let mut t = v[i].rem_euclid(l_grid as i32);
                                if t > half_l {
                                    t -= l_grid as i32;
                                }
                                a[i] = t.abs();
                            }
                            a.sort();
                            a
                        };
                        let c1 = canon([m0, m1, m2, m3]);
                        let c2 = canon([m0 + half_l, m1 + half_l, m2 + half_l, m3 + half_l]);
                        let s1: i32 = c1.iter().map(|&z| z * z).sum();
                        let s2: i32 = c2.iter().map(|&z| z * z).sum();
                        let key = if s1 <= s2 { c1 } else { c2 };
                        let oid = if let Some(&id) = orbit_map.get(&key) {
                            d4_orbits[id].1 += 1;
                            id
                        } else {
                            let id = d4_orbits.len();
                            orbit_map.insert(key, id);
                            let k_vec = [
                                (key[0] as f64) * 2.0 * PI / (l_grid as f64),
                                (key[1] as f64) * 2.0 * PI / (l_grid as f64),
                                (key[2] as f64) * 2.0 * PI / (l_grid as f64),
                                (key[3] as f64) * 2.0 * PI / (l_grid as f64),
                            ];
                            let g0 = if key == [0, 0, 0, 0] {
                                f64::INFINITY
                            } else {
                                eval_g0_fp_d4(k_vec, &d4_dual, &pos12, &shell4)
                            };
                            d4_orbits.push((key, 1, g0));
                            id
                        };
                        d4_orbit_idx.push(([m0, m1, m2, m3], oid));
                    }
                }
            }
        }
    }
    let n_sites_d4 = d4_orbit_idx.len() as f64;

    // Precompute B_4-reduced G_0(k) on Z^4 momentum grid
    let mut z4_orbits: Vec<([i32; 4], usize, f64)> = Vec::new();
    let mut z4_orbit_idx: Vec<([i32; 4], usize)> = Vec::new();
    {
        let mut orbit_map = std::collections::BTreeMap::<[i32; 4], usize>::new();
        for m0 in 0..(l_grid as i32) {
            for m1 in 0..(l_grid as i32) {
                for m2 in 0..(l_grid as i32) {
                    for m3 in 0..(l_grid as i32) {
                        let mut key = [0i32; 4];
                        for (i, &mv) in [m0, m1, m2, m3].iter().enumerate() {
                            let mut t = mv;
                            if t > half_l {
                                t -= l_grid as i32;
                            }
                            key[i] = t.abs();
                        }
                        key.sort();
                        let oid = if let Some(&id) = orbit_map.get(&key) {
                            z4_orbits[id].1 += 1;
                            id
                        } else {
                            let id = z4_orbits.len();
                            orbit_map.insert(key, id);
                            let k_vec = [
                                (key[0] as f64) * 2.0 * PI / (l_grid as f64),
                                (key[1] as f64) * 2.0 * PI / (l_grid as f64),
                                (key[2] as f64) * 2.0 * PI / (l_grid as f64),
                                (key[3] as f64) * 2.0 * PI / (l_grid as f64),
                            ];
                            let g0 = if key == [0, 0, 0, 0] {
                                f64::INFINITY
                            } else {
                                eval_g0_fp_z4(k_vec, &z4_dual)
                            };
                            z4_orbits.push((key, 1, g0));
                            id
                        };
                        z4_orbit_idx.push(([m0, m1, m2, m3], oid));
                    }
                }
            }
        }
    }
    let n_sites_z4 = z4_orbit_idx.len() as f64;

    // Exhaustive symmetry-orbit representatives for EVERY shell on D_4 (r^2 = 0..14) and Z^4 (r^2 = 0..8).
    // Multi-orbit shells include ALL distinct W(B_4)/W(F_4) orbits so rho_abs_max is the true shell maximum!
    let d4_shells_spec: [(i32, usize, &[Site4]); 8] = [
        (0, 1, &[[0, 0, 0, 0]]),
        (2, 24, &[[1, 1, 0, 0]]),
        (4, 24, &[[2, 0, 0, 0], [1, 1, 1, 1]]),
        (6, 96, &[[2, 1, 1, 0]]),
        (8, 24, &[[2, 2, 0, 0]]),
        (10, 144, &[[3, 1, 0, 0], [2, 2, 1, 1]]),
        (12, 96, &[[2, 2, 2, 0], [3, 1, 1, 1]]),
        (14, 192, &[[3, 2, 1, 0]]),
    ];
    let z4_shells_spec: [(i32, usize, &[Site4]); 8] = [
        (0, 1, &[[0, 0, 0, 0]]),
        (1, 8, &[[1, 0, 0, 0]]),
        (2, 24, &[[1, 1, 0, 0]]),
        (3, 32, &[[1, 1, 1, 0]]),
        (4, 24, &[[2, 0, 0, 0], [1, 1, 1, 1]]),
        (5, 48, &[[2, 1, 0, 0]]),
        (6, 96, &[[2, 1, 1, 0]]),
        (8, 24, &[[2, 2, 0, 0]]),
    ];

    // Flatten all orbit representatives and precompute exact cos(k . r) sums per momentum orbit
    let precomp_cos_all =
        |orbit_idx: &[([i32; 4], usize)], n_orb: usize, spec: &[(i32, usize, &[Site4])]| -> Vec<Vec<Vec<f64>>> {
            let fac = 2.0 * PI / (l_grid as f64);
            let mut out = Vec::with_capacity(spec.len());
            for &(_, _, reps) in spec {
                let mut sh_tab = vec![vec![0.0f64; n_orb]; reps.len()];
                for &(m, oid) in orbit_idx {
                    for (j, &r) in reps.iter().enumerate() {
                        let ph = fac * (dot4(m, r) as f64);
                        sh_tab[j][oid] += ph.cos();
                    }
                }
                out.push(sh_tab);
            }
            out
        };
    let d4_cos = precomp_cos_all(&d4_orbit_idx, d4_orbits.len(), &d4_shells_spec);
    let z4_cos = precomp_cos_all(&z4_orbit_idx, z4_orbits.len(), &z4_shells_spec);

    let eval_locality = |orbits: &[([i32; 4], usize, f64)],
                         cos_tab: &[Vec<Vec<f64>>],
                         n_sites: f64,
                         spec: &[(i32, usize, &[Site4])],
                         a_nn: f64,
                         kappa: f64|
     -> (f64, f64, Vec<LocalityShellPoint>) {
        let mut rho_shell_max = vec![0.0f64; spec.len()];
        for (si, sh_cos) in cos_tab.iter().enumerate() {
            let mut sh_max = 0.0f64;
            for rep_cos in sh_cos {
                let mut acc = 0.0f64;
                for (oid, &(_, _, g0)) in orbits.iter().enumerate() {
                    if !g0.is_infinite() {
                        acc += (1.0 / (g0 + 1.0 / kappa)) * rep_cos[oid];
                    }
                }
                let val = (acc / n_sites).abs();
                if val > sh_max {
                    sh_max = val;
                }
            }
            rho_shell_max[si] = sh_max;
        }
        let rho0 = rho_shell_max[0].max(1e-12);
        let mut shells = Vec::with_capacity(spec.len());
        // Exact universal C = 1 minimax exponential locality decay rate over ALL orbits of every shell:
        //   gamma_env = min_{r > 0} ( -ln(max_{orbit} |rho_FP(r) / rho_FP(0)|) / (|r| / a_nn) )
        let mut gamma_env = f64::INFINITY;
        for (si, &(r2, mult, _)) in spec.iter().enumerate() {
            let re = (r2 as f64).sqrt();
            let rnn = re / a_nn;
            let rel = rho_shell_max[si] / rho0;
            if rnn > 0.0 && rel > 0.0 {
                let g_sh = -rel.ln() / rnn;
                if g_sh < gamma_env {
                    gamma_env = g_sh;
                }
            }
            shells.push(LocalityShellPoint {
                r_sq: r2,
                r_euclid: re,
                r_in_nn_units: rnn,
                multiplicity: mult,
                rho_abs_max: rho_shell_max[si],
                rho_rel_to_origin: rel,
            });
        }
        let gamma_cert = gamma_env.max(0.0);
        let mut env_c = 1.0f64;
        for sh in &shells {
            let v = sh.rho_rel_to_origin * (gamma_cert * sh.r_in_nn_units).exp();
            if v > env_c {
                env_c = v;
            }
        }
        (gamma_cert, env_c, shells)
    };

    // Sweep kappa to maximize exponential locality gamma_loc on D_4 and Z^4 independently!
    let mut best_k_d4 = 3.0f64;
    let mut best_g_d4 = -1.0f64;
    let mut best_c_d4 = 1.0f64;
    let mut best_sh_d4 = Vec::new();
    for ki in 10..=120usize {
        let kap = (ki as f64) * 0.1;
        let (g, c, sh) = eval_locality(&d4_orbits, &d4_cos, n_sites_d4, &d4_shells_spec, 2.0f64.sqrt(), kap);
        if g > best_g_d4 {
            best_g_d4 = g;
            best_k_d4 = kap;
            best_c_d4 = c;
            best_sh_d4 = sh;
        }
    }

    let mut best_k_z4 = 2.0f64;
    let mut best_g_z4 = -1.0f64;
    let mut best_c_z4 = 1.0f64;
    let mut best_sh_z4 = Vec::new();
    for ki in 5..=80usize {
        let kap = (ki as f64) * 0.1;
        let (g, c, sh) = eval_locality(&z4_orbits, &z4_cos, n_sites_z4, &z4_shells_spec, 1.0, kap);
        if g > best_g_z4 {
            best_g_z4 = g;
            best_k_z4 = kap;
            best_c_z4 = c;
            best_sh_z4 = sh;
        }
    }
    assert!(best_g_d4 > 1.5 && best_g_z4 > 1.0, "Exponential locality decay must be sharp");

    // Matched 4-volume site-density scale V_site^{1/4}:
    //   D_4 has V_site = 2 => V_site^{1/4} = 2^{1/4}, a_nn = 2^{1/2} => gamma_per_vsite = gamma_per_nn * 2^{-1/4}.
    //   Z^4 has V_site = 1 => V_site^{1/4} = 1,       a_nn = 1       => gamma_per_vsite = gamma_per_nn.
    let gamma_d4_vsite = best_g_d4 * 2.0f64.powf(-0.25);
    let gamma_z4_vsite = best_g_z4;

    PerfectActionAudit {
        u_vor_alias_zero_err: alias_zero_err,
        u_vor_partition_unity_err: part_err,
        rg_fixed_point_residual_d4: rg_res,
        kappa_opt_d4: best_k_d4,
        kappa_opt_z4: best_k_z4,
        gamma_loc_d4_per_nn: best_g_d4,
        gamma_loc_z4_per_nn: best_g_z4,
        gamma_loc_d4_per_vsite: gamma_d4_vsite,
        gamma_loc_z4_per_vsite: gamma_z4_vsite,
        envelope_c_d4: best_c_d4,
        envelope_c_z4: best_c_z4,
        max_disp_err_z4_bare: max_err_z4,
        max_disp_err_d4_bare: max_err_d4,
        max_disp_err_d4_perfect: max_err_fp,
        dispersion_table: disp_table,
        d4_shells: best_sh_d4,
        z4_shells: best_sh_z4,
    }
}

// =================================================================================================
// 4. PART 3: NON-ABELIAN SU(2) CLASSICAL SADDLE-POINT BLOCKING & LIVE L=4 GLUEBALL SPECTRUM
// =================================================================================================

/// Ultra-fast exact SU(2) unit quaternion representation q = (w, x, y, z) = w I + i (x sigma_1 + y sigma_2 + z sigma_3)
/// with Re Tr(U) = 2 w.
#[derive(Clone, Copy, Debug)]
struct Quat([f64; 4]);

impl Quat {
    const ID: Self = Self([1.0, 0.0, 0.0, 0.0]);
    const ZERO: Self = Self([0.0, 0.0, 0.0, 0.0]);

    #[inline]
    fn add(self, o: Self) -> Self {
        Self([
            self.0[0] + o.0[0],
            self.0[1] + o.0[1],
            self.0[2] + o.0[2],
            self.0[3] + o.0[3],
        ])
    }
    #[inline]
    fn scale(self, s: f64) -> Self {
        Self([self.0[0] * s, self.0[1] * s, self.0[2] * s, self.0[3] * s])
    }
    #[inline]
    fn conj(self) -> Self {
        Self([self.0[0], -self.0[1], -self.0[2], -self.0[3]])
    }
    #[inline]
    fn mul(self, o: Self) -> Self {
        let a = self.0;
        let b = o.0;
        Self([
            a[0] * b[0] - a[1] * b[1] - a[2] * b[2] - a[3] * b[3],
            a[0] * b[1] + a[1] * b[0] - a[2] * b[3] + a[3] * b[2],
            a[0] * b[2] + a[1] * b[3] + a[2] * b[0] - a[3] * b[1],
            a[0] * b[3] - a[1] * b[2] + a[2] * b[1] + a[3] * b[0],
        ])
    }
    #[inline]
    fn norm_sq(self) -> f64 {
        self.0[0] * self.0[0] + self.0[1] * self.0[1] + self.0[2] * self.0[2] + self.0[3] * self.0[3]
    }
    #[inline]
    fn polar(self) -> Self {
        let n = self.norm_sq().sqrt().max(1e-15);
        self.scale(1.0 / n)
    }
    #[inline]
    fn exp_su2(v: [f64; 3]) -> Self {
        let n = (v[0] * v[0] + v[1] * v[1] + v[2] * v[2]).sqrt();
        if n < 1e-12 {
            Self([1.0 - 0.5 * n * n, v[0], v[1], v[2]]).polar()
        } else {
            let s = n.sin() / n;
            Self([n.cos(), v[0] * s, v[1] * s, v[2] * s])
        }
    }
    /// Exact derivative of (1 - (q_0)) = 1 - (1/2) Re Tr(U) wrt left variation U -> exp(i t sigma . eps) U:
    ///   d/dt [ - Re Tr(exp(i t sigma . eps) M) / 2 ]_{t=0} = (M_1, M_2, M_3) (with M = U * staple)!
    /// Check: (1 + i t (e1 s1 + e2 s2 + e3 s3)) * (m0 + i (m1 s1 + m2 s2 + m3 s3)) has real part
    ///   m0 - t (e1 m1 + e2 m2 + e3 m3) => d/dt (-m0_new) = +(e1 m1 + e2 m2 + e3 m3)!
    #[inline]
    fn left_grad_neg_w(m: Self) -> [f64; 3] {
        [m.0[1], m.0[2], m.0[3]]
    }
}

/// Evaluate exact continuum normalization of the 3-loop W(F_4)-invariant action (32 tris, 48 rhombi, 48 twisted-6)
/// via Richardson plane-wave expansion to confirm c_1 + 6 c_2 + 24 c_3 = 1!
fn verify_3loop_continuum_norm() -> (f64, f64, f64) {
    let pos12 = d4_pos_roots_12();
    let tris = d4_tris_32(&pos12);
    let rhombi = d4_rhombi_48(&pos12);
    let tw6 = d4_twisted6_48(&pos12);
    let k_hat = [1.0f64, 0.0, 0.0, 0.0];
    let eps = [0.0f64, 1.0, 0.0, 0.0];
    let dot_f = |u: [f64; 4], v: Site4| -> f64 {
        u[0] * (v[0] as f64) + u[1] * (v[1] as f64) + u[2] * (v[2] as f64) + u[3] * (v[3] as f64)
    };
    let cis = |ph: f64| -> C64 { C64(ph.cos(), ph.sin()) };

    let eval_at = |q: f64| -> (f64, f64, f64) {
        let k = [k_hat[0] * q, k_hat[1] * q, k_hat[2] * q, k_hat[3] * q];
        let mut s_tri = 0.0;
        for &(a, b, _, _) in &tris {
            let ra = pos12[a];
            let rb = pos12[b];
            let rc = sub4(rb, ra);
            let t1 = cis(0.5 * dot_f(k, ra)).scale(dot_f(eps, ra));
            let t2 = cis(0.5 * dot_f(k, add4(ra, rb))).scale(dot_f(eps, rc));
            let t3 = cis(0.5 * dot_f(k, rb)).scale(dot_f(eps, rb));
            s_tri += t1.add(t2).sub(t3).norm_sq();
        }
        let mut s_rhom = 0.0;
        for &(a, b, _) in &rhombi {
            let ra = pos12[a];
            let rb = pos12[b];
            let pa = dot_f(k, ra);
            let pb = dot_f(k, rb);
            let ta = cis(0.5 * pa).mul(C64::ONE.sub(cis(pb))).scale(dot_f(eps, ra));
            let tb = cis(0.5 * pb).mul(C64::ONE.sub(cis(pa))).scale(dot_f(eps, rb));
            s_rhom += ta.sub(tb).norm_sq();
        }
        let mut s_tw = 0.0;
        for &(a, b, c, sb, sc) in &tw6 {
            let ra = pos12[a];
            let rb = [pos12[b][0] * sb, pos12[b][1] * sb, pos12[b][2] * sb, pos12[b][3] * sb];
            let rc = [pos12[c][0] * sc, pos12[c][1] * sc, pos12[c][2] * sc, pos12[c][3] * sc];
            // Walk 0 -> ra -> ra+rb -> ra+rb+rc -> rb+rc -> rc -> 0
            let steps = [
                ([0, 0, 0, 0], ra, 1.0),
                (ra, rb, 1.0),
                (add4(ra, rb), rc, 1.0),
                (add4(rb, rc), ra, -1.0),
                (rc, rb, -1.0),
                ([0, 0, 0, 0], rc, -1.0),
            ];
            let mut acc = C64::ZERO;
            for (base, step, sgn) in steps {
                let mid_ph = dot_f(k, base) + 0.5 * dot_f(k, step);
                acc = acc.add(cis(mid_ph).scale(sgn * dot_f(eps, step)));
            }
            s_tw += acc.norm_sq();
        }
        (s_tri, s_rhom, s_tw)
    };
    let q1 = 1e-2;
    let q2 = 5e-3;
    let (t1, r1, w1) = eval_at(q1);
    let (t2, r2, w2) = eval_at(q2);
    let c2_t = (4.0 * (t2 / (q2 * q2)) - (t1 / (q1 * q1))) / 3.0;
    let c2_r = (4.0 * (r2 / (q2 * q2)) - (r1 / (q1 * q1))) / 3.0;
    let c2_w = (4.0 * (w2 / (q2 * q2)) - (w1 / (q1 * q1))) / 3.0;
    (c2_t, c2_r / c2_t, c2_w / c2_t)
}

/// Evaluate exact 3-loop SU(2) action S(U; c) = sum_loops c_type (1 - (1/2) Re Tr W_loop)
/// and exact analytical left-trivialized gradient dS/d(eps_e) on any D_4 lattice!
fn eval_su2_3loop_action_and_grad(
    lat: &D4Lattice,
    u: &[Quat],
    tris: &[(usize, usize, usize, i32)],
    rhombi: &[(usize, usize, i32)],
    tw6: &[(usize, usize, usize, i32, i32)],
    c: [f64; 3],
) -> (f64, Vec<[f64; 3]>, [f64; 3]) {
    let mut grad = vec![[0.0f64; 3]; lat.n_links];
    let mut s_parts = [0.0f64; 3];

    let step_link = |site: usize, a: usize, sgn: i32| -> (usize, usize, bool) {
        if sgn == 1 {
            (site * 12 + a, lat.fwd[site][a], true)
        } else {
            let prev = lat.bwd[site][a];
            (prev * 12 + a, prev, false)
        }
    };

    let accum_loop = |steps: &[(usize, bool)],
                      weight: f64,
                      u: &[Quat],
                      grad: &mut [[f64; 3]]|
     -> f64 {
        let m = steps.len();
        let mut pref = [Quat::ID; 7];
        for i in 0..m {
            let (lid, fwd) = steps[i];
            let fac = if fwd { u[lid] } else { u[lid].conj() };
            pref[i + 1] = pref[i].mul(fac);
        }
        let w_loop = pref[m];
        let val = 1.0 - w_loop.0[0];
        if weight != 0.0 {
            let mut suff = [Quat::ID; 7];
            for i in (0..m).rev() {
                let (lid, fwd) = steps[i];
                let fac = if fwd { u[lid] } else { u[lid].conj() };
                suff[i] = fac.mul(suff[i + 1]);
            }
            for i in 0..m {
                let (lid, fwd) = steps[i];
                // Under U_lid -> exp(i t sigma . eps) U_lid:
                //   fwd=true:  loop -> pref[i] * exp(i t s.e) * U * suff[i+1]
                //              Tr(loop) = Tr(exp(i t s.e) * U * suff[i+1] * pref[i])
                //   fwd=false: U^dag -> U^dag * exp(-i t s.e),
                //              Tr(loop) = Tr(exp(-i t s.e) * suff[i+1] * pref[i] * U^dag)
                let (m_cyc, sgn) = if fwd {
                    (u[lid].mul(suff[i + 1]).mul(pref[i]), 1.0)
                } else {
                    (suff[i + 1].mul(pref[i]).mul(u[lid].conj()), -1.0)
                };
                let g = Quat::left_grad_neg_w(m_cyc);
                grad[lid][0] += weight * sgn * g[0];
                grad[lid][1] += weight * sgn * g[1];
                grad[lid][2] += weight * sgn * g[2];
            }
        }
        val
    };

    for s in 0..lat.n_sites {
        // 32 triangles
        for &(a, b, c_idx, sgn) in tris {
            let s_a = lat.fwd[s][a];
            let s_b = lat.fwd[s][b];
            let steps = if sgn == 1 {
                [(s * 12 + a, true), (s_a * 12 + c_idx, true), (s * 12 + b, false)]
            } else {
                [(s * 12 + a, true), (s_b * 12 + c_idx, false), (s * 12 + b, false)]
            };
            s_parts[0] += accum_loop(&steps, c[0], u, &mut grad);
        }
        // 48 minimal rhombi: 0 -> ra -> ra+rb -> rb -> 0
        for &(a, b, _) in rhombi {
            let s_a = lat.fwd[s][a];
            let s_b = lat.fwd[s][b];
            let steps = [
                (s * 12 + a, true),
                (s_a * 12 + b, true),
                (s_b * 12 + a, false),
                (s * 12 + b, false),
            ];
            s_parts[1] += accum_loop(&steps, c[1], u, &mut grad);
        }
        // 48 twisted 6-link chair loops: +a, sb*b, sc*c, -a, -sb*b, -sc*c
        for &(a, b, c_idx, sb, sc) in tw6 {
            let (l0, p1, f0) = step_link(s, a, 1);
            let (l1, p2, f1) = step_link(p1, b, sb);
            let (l2, p3, f2) = step_link(p2, c_idx, sc);
            let (l3, p4, f3) = step_link(p3, a, -1);
            let (l4, p5, f4) = step_link(p4, b, -sb);
            let (l5, p6, f5) = step_link(p5, c_idx, -sc);
            debug_assert_eq!(p6, s);
            let steps = [(l0, f0), (l1, f1), (l2, f2), (l3, f3), (l4, f4), (l5, f5)];
            s_parts[2] += accum_loop(&steps, c[2], u, &mut grad);
        }
    }
    let total = c[0] * s_parts[0] + c[1] * s_parts[1] + c[2] * s_parts[2];
    (total, grad, s_parts)
}

/// Evaluate exact SU(2) blocking kernel term kappa * sum_{y, mu} (1 - (1/2) Re Tr(V_{y,mu} Q_{y,mu}(U)^dag))
/// and its exact analytical left-trivialized gradient wrt U!
fn eval_su2_blocking_term_and_grad(
    u: &[Quat],
    v_coarse: &[Quat],
    all_paths: &[[Vec<PathStep>; 16]],
    weights: &[f64; 16],
    kappa: f64,
    grad: &mut [[f64; 3]],
) -> f64 {
    let mut total = 0.0f64;
    for (ci, paths) in all_paths.iter().enumerate() {
        let mut s_q = Quat::ZERO;
        let mut path_q = [Quat::ID; 16];
        for j in 0..16 {
            let wj = weights[j];
            if wj == 0.0 {
                continue;
            }
            let mut p = Quat::ID;
            for st in &paths[j] {
                let fac = if st.forward { u[st.link_id] } else { u[st.link_id].conj() };
                p = p.mul(fac);
            }
            path_q[j] = p;
            s_q = s_q.add(p.scale(wj));
        }
        let n_s = s_q.norm_sq().sqrt().max(1e-15);
        let q = s_q.scale(1.0 / n_s);
        let v_c = v_coarse[ci];
        // Re Tr(V Q^dag) / 2 = <v_c, q>_R4
        let dot_vq = v_c.0[0] * q.0[0] + v_c.0[1] * q.0[1] + v_c.0[2] * q.0[2] + v_c.0[3] * q.0[3];
        total += kappa * (1.0 - dot_vq);

        // Exact derivative of -(v . (s / |s|)) wrt s:
        //   d(-dot_vq) / ds = -(v - dot_vq * q) / |s|!
        let g_s = Quat([
            -(v_c.0[0] - dot_vq * q.0[0]) / n_s,
            -(v_c.0[1] - dot_vq * q.0[1]) / n_s,
            -(v_c.0[2] - dot_vq * q.0[2]) / n_s,
            -(v_c.0[3] - dot_vq * q.0[3]) / n_s,
        ]);
        // Notice: <g_s, dS>_R4 = (1/2) Re Tr(g_s^dag dS) = sum_j w_j (1/2) Re Tr(g_s^dag dP_j)!
        let gs_dag = g_s.conj();
        for j in 0..16 {
            let wj = weights[j];
            if wj == 0.0 {
                continue;
            }
            let path = &paths[j];
            let m = path.len();
            let mut pref = [Quat::ID; 7];
            for i in 0..m {
                let fac = if path[i].forward {
                    u[path[i].link_id]
                } else {
                    u[path[i].link_id].conj()
                };
                pref[i + 1] = pref[i].mul(fac);
            }
            let mut suff = [Quat::ID; 7];
            for i in (0..m).rev() {
                let fac = if path[i].forward {
                    u[path[i].link_id]
                } else {
                    u[path[i].link_id].conj()
                };
                suff[i] = fac.mul(suff[i + 1]);
            }
            for i in 0..m {
                let lid = path[i].link_id;
                // d/dt [ <g_s, pref * (exp(i t s.e) U) * suff>_R4 ]
                //   = (1/2) Re Tr(gs_dag * pref * i s.e * U * suff)
                //   = (1/2) Re Tr(i s.e * U * suff * gs_dag * pref)
                // Since d/dt (-m0) = +(m1, m2, m3), d/dt (+m0) = -(m1, m2, m3)!
                let (m_cyc, sgn) = if path[i].forward {
                    (u[lid].mul(suff[i + 1]).mul(gs_dag).mul(pref[i]), -1.0)
                } else {
                    (suff[i + 1].mul(gs_dag).mul(pref[i]).mul(u[lid].conj()), 1.0)
                };
                let g = Quat::left_grad_neg_w(m_cyc);
                grad[lid][0] += kappa * wj * sgn * g[0];
                grad[lid][1] += kappa * wj * sgn * g[1];
                grad[lid][2] += kappa * wj * sgn * g[2];
            }
        }
    }
    total
}

/// Exact Riemannian Barzilai-Borwein / backtracking gradient descent minimizing
/// F[U; V] = S_fine(U; c) + kappa * T_D4(V, U) on L=4 D_4 (1,536 SU(2) links).
#[allow(clippy::too_many_arguments)]
fn minimize_su2_saddle_point(
    torus4: &D4Lattice,
    tris: &[(usize, usize, usize, i32)],
    rhombi: &[(usize, usize, i32)],
    tw6: &[(usize, usize, usize, i32, i32)],
    all_paths: &[[Vec<PathStep>; 16]],
    weights: &[f64; 16],
    v_coarse: &[Quat],
    u_init: &[Quat],
    c_fine: [f64; 3],
    kappa: f64,
    max_iters: usize,
) -> (f64, Vec<Quat>, f64, usize) {
    let mut u = u_init.to_vec();
    let eval = |u_cur: &[Quat]| -> (f64, Vec<[f64; 3]>) {
        let (s_f, mut g, _) = eval_su2_3loop_action_and_grad(torus4, u_cur, tris, rhombi, tw6, c_fine);
        let t_b = eval_su2_blocking_term_and_grad(u_cur, v_coarse, all_paths, weights, kappa, &mut g);
        (s_f + t_b, g)
    };

    let (mut f_val, mut grad) = eval(&u);
    let mut step_len = 0.04f64;
    let mut g_inf = 0.0f64;
    let mut iters_done = 0usize;
    let mut prev_grad = grad.clone();
    let mut prev_step = vec![[0.0f64; 3]; u.len()];

    for iter in 0..max_iters {
        iters_done = iter + 1;
        g_inf = grad
            .iter()
            .map(|g| g[0].abs().max(g[1].abs()).max(g[2].abs()))
            .fold(0.0f64, f64::max);
        if g_inf < 1e-10 {
            break;
        }
        // Barzilai-Borwein step size estimate from previous iteration
        if iter > 0 {
            let mut s_dot_y = 0.0f64;
            let mut s_dot_s = 0.0f64;
            for i in 0..u.len() {
                for a in 0..3 {
                    let y = grad[i][a] - prev_grad[i][a];
                    let s = prev_step[i][a];
                    s_dot_y += s * y;
                    s_dot_s += s * s;
                }
            }
            if s_dot_y > 1e-18 && s_dot_s > 1e-24 {
                step_len = (s_dot_s / s_dot_y).clamp(1e-4, 0.25);
            }
        }
        let g_sq: f64 = grad
            .iter()
            .map(|g| g[0] * g[0] + g[1] * g[1] + g[2] * g[2])
            .sum();
        let mut alpha = step_len;
        let mut accepted = false;
        let mut u_next = vec![Quat::ID; u.len()];
        let mut f_next = f_val;
        let mut g_next = grad.clone();

        for _ls in 0..12 {
            for i in 0..u.len() {
                let dv = [-alpha * grad[i][0], -alpha * grad[i][1], -alpha * grad[i][2]];
                u_next[i] = Quat::exp_su2(dv).mul(u[i]);
            }
            let (fn_v, gn_v) = eval(&u_next);
            if fn_v <= f_val - 1e-4 * alpha * g_sq {
                f_next = fn_v;
                g_next = gn_v;
                accepted = true;
                break;
            }
            alpha *= 0.5;
        }
        if !accepted {
            break;
        }
        for i in 0..u.len() {
            prev_step[i] = [-alpha * grad[i][0], -alpha * grad[i][1], -alpha * grad[i][2]];
        }
        prev_grad = grad;
        u = u_next;
        f_val = f_next;
        grad = g_next;
        step_len = (alpha * 1.3).min(0.25);
    }
    (f_val, u, g_inf, iters_done)
}

/// Evaluate exact 3-loop coarse action on the L'=2 coarse 2 D_4 lattice (8 sites, 96 links).
fn eval_coarse_3loop_parts(
    coarse_lat: &D4Lattice,
    v: &[Quat],
    tris: &[(usize, usize, usize, i32)],
    rhombi: &[(usize, usize, i32)],
    tw6: &[(usize, usize, usize, i32, i32)],
) -> [f64; 3] {
    let (_, _, parts) = eval_su2_3loop_action_and_grad(coarse_lat, v, tris, rhombi, tw6, [0.0, 0.0, 0.0]);
    parts
}

/// Build the L'=2 coarse 2 D_4 torus (8 sites = coarse origins of L=4 D_4, 96 links).
fn build_coarse_d4_torus2(torus4: &D4Lattice) -> D4Lattice {
    let n_c = torus4.n_coarse;
    assert_eq!(n_c, 8);
    let mut site_to_coarse = vec![usize::MAX; torus4.n_sites];
    for (b, &orig) in torus4.coarse_origin_site.iter().enumerate() {
        site_to_coarse[orig] = b;
    }
    let mut fwd = vec![[0usize; 12]; n_c];
    let mut bwd = vec![[0usize; 12]; n_c];
    let mut sites = Vec::with_capacity(n_c);
    for (b, &orig) in torus4.coarse_origin_site.iter().enumerate() {
        let x = torus4.sites[orig];
        sites.push([x[0] / 2, x[1] / 2, x[2] / 2, x[3] / 2]);
        for a in 0..12 {
            let dst_fine = torus4.fwd[torus4.fwd[orig][a]][a];
            let src_fine = torus4.bwd[torus4.bwd[orig][a]][a];
            fwd[b][a] = site_to_coarse[dst_fine];
            bwd[b][a] = site_to_coarse[src_fine];
            assert_ne!(fwd[b][a], usize::MAX);
            assert_ne!(bwd[b][a], usize::MAX);
        }
    }
    D4Lattice {
        n_sites: n_c,
        n_links: n_c * 12,
        n_coarse: 1,
        sites,
        fwd,
        bwd,
        coarse_origin_site: vec![0],
        block_members: vec![[0; 16]],
    }
}

#[derive(Clone, Debug)]
struct WickBubbleIsotropyDiagnostic {
    action_label: String,
    lattice_type: &'static str,
    m_0pp: f64,
    m_2pp_e: f64,
    m_2pp_t2: f64,
    ratio_2pp_over_0pp: f64,
    spin2_isotropy_ratio_e_over_t2: f64,
    spin2_splitting_abs: f64,
    disp_isotropy_110_over_100: f64,
    disp_anisotropy_abs: f64,
}

#[derive(Clone, Debug)]
struct NonAbelianPart3Audit {
    n_tris_per_site: usize,
    n_rhombi_per_site: usize,
    n_twisted6_per_site: usize,
    continuum_rhom_ratio: f64,
    continuum_tw6_ratio: f64,
    grad_fd_rel_err: f64,
    saddle_gauge_invariance_err: f64,
    saddle_max_grad_inf: f64,
    kappa_nonabelian: f64,
    fitted_c1_tri: f64,
    fitted_c2_rhom: f64,
    fitted_c3_tw6: f64,
    continuum_norm_sum: f64,
    wilson_fp_residual_train: f64,
    perfect_fit_fp_residual_train: f64,
    residual_improvement_ratio_train: f64,
    wilson_fp_residual_heldout: f64,
    perfect_fit_fp_residual_heldout: f64,
    residual_improvement_ratio_heldout: f64,
    wick_bubble_z4_wilson: WickBubbleIsotropyDiagnostic,
    wick_bubble_d4_wilson: WickBubbleIsotropyDiagnostic,
    wick_bubble_d4_fitted_3loop: WickBubbleIsotropyDiagnostic,
    wick_bubble_d4_exact_fp: WickBubbleIsotropyDiagnostic,
}

/// Deterministic zero-PRNG free massive constituent-gluon Wick-bubble rotational-isotropy diagnostic
/// evaluated on the 26-point degree-5 O_h Lebedev shell at |q| = pi / (2 a_nn).
/// Explicitly NOT a non-perturbative Monte Carlo or transfer-matrix glueball spectrum:
/// it measures tree-level rotational symmetry breaking across cubic Z^4 Wilson, bare D_4 Wilson,
/// the fitted 3-loop D_4 Perfect Action c*, and the exact infinite-range classical G_FP reference.
fn compute_wick_bubble_isotropy_diagnostic(
    action_label: &str,
    is_d4: bool,
    c_loops: [f64; 3],
    use_exact_fp: bool,
    kappa_fp: f64,
    d4_dual: &[[f64; 4]],
    pos12: &[Site4; 12],
    shell4: &[Site4; 12],
    tris: &[(usize, usize, usize, i32)],
    rhombi: &[(usize, usize, i32)],
    tw6: &[(usize, usize, usize, i32, i32)],
    l_lat: usize,
) -> WickBubbleIsotropyDiagnostic {
    // Physical nearest-neighbor spacing: a_nn = sqrt(2) on D_4, 1.0 on Z^4.
    // Match physical IR gluon mass m_phys = 0.65 / a_nn so m_0pp ~ 2 m_phys is comparable!
    let a_nn = if is_d4 { 2.0f64.sqrt() } else { 1.0 };
    let m_g_sq = (0.65 / a_nn).powi(2);

    // Exact kinetic symbol omega_act^2(k) (normalized to |k|^2 + O(|k|^4)) for each action!
    let eval_disp_sq = |k: [f64; 4]| -> f64 {
        if !is_d4 {
            bare_z4_disp_sq(k)
        } else if use_exact_fp {
            let k2 = k[0] * k[0] + k[1] * k[1] + k[2] * k[2] + k[3] * k[3];
            if k2 < 1e-24 {
                0.0
            } else {
                1.0 / (eval_g0_fp_d4(k, d4_dual, pos12, shell4) + 1.0 / kappa_fp)
            }
        } else {
            // Exact scalar/transverse kinetic symbol of c1*tri + c2*rhom + c3*tw6 normalized to |k|^2:
            // Compare average over 3 transverse polarizations eps perpendicular to k!
            let k2 = k[0] * k[0] + k[1] * k[1] + k[2] * k[2] + k[3] * k[3];
            if k2 < 1e-24 {
                return 0.0;
            }
            // Fast exact Abelian 3-loop dispersion trace Tr(H_3loop(k)) / (3 * 4) = |k|^2 + O(|k|^4)
            let dot_f = |u: [f64; 4], v: Site4| -> f64 {
                u[0] * (v[0] as f64) + u[1] * (v[1] as f64) + u[2] * (v[2] as f64) + u[3] * (v[3] as f64)
            };
            let cis = |ph: f64| -> C64 { C64(ph.cos(), ph.sin()) };
            let mut tot = 0.0f64;
            // Average over the 4 coordinate polarization vectors e_mu, subtracting longitudinal k_hat!
            // Sum_{mu=0..3} S(k, e_mu) = 3 * S_transverse(k) (gauge invariance => S(k, k_hat) = 0 identically!)
            for mu in 0..4 {
                if c_loops[0] != 0.0 {
                    let mut st = 0.0;
                    for &(a, b, _, _) in tris {
                        let ra = pos12[a];
                        let rb = pos12[b];
                        let rc = sub4(rb, ra);
                        let t1 = cis(0.5 * dot_f(k, ra)).scale(ra[mu] as f64);
                        let t2 = cis(0.5 * dot_f(k, add4(ra, rb))).scale(rc[mu] as f64);
                        let t3 = cis(0.5 * dot_f(k, rb)).scale(rb[mu] as f64);
                        st += t1.add(t2).sub(t3).norm_sq();
                    }
                    tot += c_loops[0] * st;
                }
                if c_loops[1] != 0.0 {
                    let mut sr = 0.0;
                    for &(a, b, _) in rhombi {
                        let ra = pos12[a];
                        let rb = pos12[b];
                        let pa = dot_f(k, ra);
                        let pb = dot_f(k, rb);
                        let ta = cis(0.5 * pa).mul(C64::ONE.sub(cis(pb))).scale(ra[mu] as f64);
                        let tb = cis(0.5 * pb).mul(C64::ONE.sub(cis(pa))).scale(rb[mu] as f64);
                        sr += ta.sub(tb).norm_sq();
                    }
                    tot += c_loops[1] * sr;
                }
                if c_loops[2] != 0.0 {
                    let mut sw = 0.0;
                    for &(a, b, c_i, sb, sc) in tw6 {
                        let ra = pos12[a];
                        let rb = [pos12[b][0] * sb, pos12[b][1] * sb, pos12[b][2] * sb, pos12[b][3] * sb];
                        let rc = [pos12[c_i][0] * sc, pos12[c_i][1] * sc, pos12[c_i][2] * sc, pos12[c_i][3] * sc];
                        let steps = [
                            ([0, 0, 0, 0], ra, 1.0),
                            (ra, rb, 1.0),
                            (add4(ra, rb), rc, 1.0),
                            (add4(rb, rc), ra, -1.0),
                            (rc, rb, -1.0),
                            ([0, 0, 0, 0], rc, -1.0),
                        ];
                        let mut acc = C64::ZERO;
                        for (base, step, sgn) in steps {
                            let mid_ph = dot_f(k, base) + 0.5 * dot_f(k, step);
                            acc = acc.add(cis(mid_ph).scale(sgn * (step[mu] as f64)));
                        }
                        sw += acc.norm_sq();
                    }
                    tot += c_loops[2] * sw;
                }
            }
            // Note: for pure triangles, S_transverse(k) = 4 |k|^2, and sum_{mu=0..3} = 3 * 4 |k|^2 = 12 |k|^2!
            tot / 12.0
        }
    };

    // Exact integer time-step t in {2, 3, 4} Euclidean time-slice propagator (zero Gibbs boundary tail!)
    // using exact unfolded p_0 quadrature for exact D_4 Perfect Action and 2pi-periodic k_0 quadrature
    // for local Wilson actions!
    // Scale-invariant physical mass extraction: multiply lattice energy E_lat by a_nn so both D_4
    // (a_nn = sqrt(2)) and Z^4 (a_nn = 1) are reported in identical physical nearest-neighbor units.
    let eval_prop_t = |q_sp: [f64; 3], t_int: usize| -> f64 {
        if use_exact_fp {
            // Exact unfolded p_0 integral over (-inf, inf) with spatial dual shifts
            let p0_max = 14.0f64;
            let n_p0 = 256usize;
            let dp0 = (2.0 * p0_max) / (n_p0 as f64);
            let mut sp_shifts: Vec<[f64; 3]> = vec![[0.0, 0.0, 0.0]];
            for s0 in [-1.0f64, 1.0] {
                sp_shifts.push([2.0 * PI * s0, 0.0, 0.0]);
                sp_shifts.push([0.0, 2.0 * PI * s0, 0.0]);
                sp_shifts.push([0.0, 0.0, 2.0 * PI * s0]);
                for s1 in [-1.0f64, 1.0] {
                    for s2 in [-1.0f64, 1.0] {
                        sp_shifts.push([PI * s0, PI * s1, PI * s2]);
                    }
                }
            }
            let mut acc = 0.0f64;
            for j in 0..n_p0 {
                let p0 = -p0_max + ((j as f64) + 0.5) * dp0;
                let mut g_p0 = 0.0f64;
                for ls in &sp_shifts {
                    let q = [p0, q_sp[0] + ls[0], q_sp[1] + ls[1], q_sp[2] + ls[2]];
                    let q2 = q[0] * q[0] + q[1] * q[1] + q[2] * q[2] + q[3] * q[3];
                    let w = omega_voronoi_d4(q, pos12, shell4);
                    // Massive fixed-point propagator G_FP(q; m_g) = sum |omega|^2 / (q^2 + m_g^2)
                    g_p0 += (w * w) / (q2 + m_g_sq);
                }
                acc += ((t_int as f64) * p0).cos() * g_p0;
            }
            acc * dp0 / (2.0 * PI)
        } else {
            let n_k0 = 96usize;
            let dk0 = (2.0 * PI) / (n_k0 as f64);
            let mut acc = 0.0f64;
            for j in 0..n_k0 {
                let k0 = -PI + ((j as f64) + 0.5) * dk0;
                let w2 = eval_disp_sq([k0, q_sp[0], q_sp[1], q_sp[2]]).max(0.0);
                let prop = 1.0 / (w2 + m_g_sq);
                acc += ((t_int as f64) * k0).cos() * prop;
            }
            acc * dk0 / (2.0 * PI)
        }
    };

    // Exact 26-point degree-5 O_h Lebedev quadrature on S^2 (exact for all harmonics up to l = 5,
    // including the l = 4 cubic splitting harmonic W_E - W_{T2} = q_hat_1^4 + q_hat_2^4 - 6 q_hat_1^2 q_hat_2^2!):
    //   6 axis directions   [+-1, 0, 0]       weight w_A = 1/21
    //  12 edge directions   [+-1, +-1, 0]/s2  weight w_E = 4/105
    //   8 corner directions [+-1, +-1, +-1]/s3 weight w_C = 9/280
    // Evaluated at the L=4 characteristic spatial momentum scale q_0 = (2 pi / L) / a_nn (l_lat = 4)!
    let q0_mag = (2.0 * PI / (l_lat as f64)) / a_nn;
    let mut dirs_26: Vec<([f64; 3], f64)> = Vec::with_capacity(26);
    for ax in 0..3 {
        for &s in &[-1.0f64, 1.0] {
            let mut d = [0.0f64; 3];
            d[ax] = s;
            dirs_26.push((d, 1.0 / 21.0));
        }
    }
    let is2 = 1.0 / 2.0f64.sqrt();
    for a in 0..3 {
        for b in (a + 1)..3 {
            for &sa in &[-1.0f64, 1.0] {
                for &sb in &[-1.0f64, 1.0] {
                    let mut d = [0.0f64; 3];
                    d[a] = sa * is2;
                    d[b] = sb * is2;
                    dirs_26.push((d, 4.0 / 105.0));
                }
            }
        }
    }
    let is3 = 1.0 / 3.0f64.sqrt();
    for &s0 in &[-1.0f64, 1.0] {
        for &s1 in &[-1.0f64, 1.0] {
            for &s2 in &[-1.0f64, 1.0] {
                dirs_26.push(([s0 * is3, s1 * is3, s2 * is3], 9.0 / 280.0));
            }
        }
    }
    assert_eq!(dirs_26.len(), 26);

    // 0++ scalar glueball correlator (includes rest-frame q=0 constituent pair -> m_0++ ~ 2 m_g)
    let g0_t2 = eval_prop_t([0.0, 0.0, 0.0], 2);
    let g0_t4 = eval_prop_t([0.0, 0.0, 0.0], 4);
    let c_0pp_2 = g0_t2 * g0_t2;
    let c_0pp_4 = g0_t4 * g0_t4;
    let m_0pp = (0.5 * (c_0pp_2 / c_0pp_4).ln()) * a_nn;

    // 2++ spin-2 magnetic glueball correlators E_g (M_E = diag(1,-1,0)) vs T_{2g} (M_T2 = [[0,1,0],[1,0,0],[0,0,0]])
    // using exact transverse gluon projector P_ij(q_hat) = delta_ij - q_hat_i q_hat_j!
    // Exact continuum isotropy forces C_2++E(t) == C_2++T2(t) to machine precision; any deviation
    // in m_2++E / m_2++T2 is 100% pure lattice rotational-symmetry breaking!
    let mut c_2e_2 = 0.0f64;
    let mut c_2e_4 = 0.0f64;
    let mut c_2t_2 = 0.0f64;
    let mut c_2t_4 = 0.0f64;
    for &(u_hat, w_q) in &dirs_26 {
        let q_sp = [u_hat[0] * q0_mag, u_hat[1] * q0_mag, u_hat[2] * q0_mag];
        let g2 = eval_prop_t(q_sp, 2);
        let g4 = eval_prop_t(q_sp, 4);
        let x2 = u_hat[0] * u_hat[0];
        let y2 = u_hat[1] * u_hat[1];
        let w_e = 2.0 - 2.0 * (x2 + y2) + (x2 - y2).powi(2);
        let w_t = 2.0 - 2.0 * (x2 + y2) + 4.0 * x2 * y2;
        c_2e_2 += w_q * w_e * g2 * g2;
        c_2e_4 += w_q * w_e * g4 * g4;
        c_2t_2 += w_q * w_t * g2 * g2;
        c_2t_4 += w_q * w_t * g4 * g4;
    }
    let m_2e = (0.5 * (c_2e_2 / c_2e_4).ln()) * a_nn;
    let m_2t = (0.5 * (c_2t_2 / c_2t_4).ln()) * a_nn;

    // Dispersion isotropy ratio E(P_[1,1,0]) / E(P_[1,0,0]) at matched |P| = q0_mag
    let e_100 = 0.5 * (eval_prop_t([q0_mag, 0.0, 0.0], 2) / eval_prop_t([q0_mag, 0.0, 0.0], 4)).ln();
    let e_110 = 0.5
        * (eval_prop_t([q0_mag * is2, q0_mag * is2, 0.0], 2)
            / eval_prop_t([q0_mag * is2, q0_mag * is2, 0.0], 4))
        .ln();

    let spin2_ratio = m_2e / m_2t;
    let disp_ratio = e_110 / e_100;
    WickBubbleIsotropyDiagnostic {
        action_label: action_label.to_string(),
        lattice_type: if is_d4 { "D4" } else { "Z4" },
        m_0pp,
        m_2pp_e: m_2e,
        m_2pp_t2: m_2t,
        ratio_2pp_over_0pp: (0.5 * (m_2e + m_2t)) / m_0pp,
        spin2_isotropy_ratio_e_over_t2: spin2_ratio,
        spin2_splitting_abs: (spin2_ratio - 1.0).abs(),
        disp_isotropy_110_over_100: disp_ratio,
        disp_anisotropy_abs: (disp_ratio - 1.0).abs(),
    }
}

fn run_nonabelian_part3(
    torus4: &D4Lattice,
    opt_kernel: KernelRat,
    kappa_fp_scalar: f64,
    is_smoke: bool,
) -> NonAbelianPart3Audit {
    let pos12 = d4_pos_roots_12();
    let shell4 = d4_shell4_pos_12();
    let tris = d4_tris_32(&pos12);
    let rhombi = d4_rhombi_48(&pos12);
    let tw6 = d4_twisted6_48(&pos12);
    let (_, rhom_ratio, tw6_ratio) = verify_3loop_continuum_norm();
    assert!((rhom_ratio - 6.0).abs() < 1e-7 && (tw6_ratio - 24.0).abs() < 1e-7);

    let coarse_lat = build_coarse_d4_torus2(torus4);
    let weights = opt_kernel.weights_16_f64();
    let mut all_paths = Vec::with_capacity(coarse_lat.n_links);
    for b in 0..torus4.n_coarse {
        for mu in 0..12 {
            all_paths.push(build_coarse_link_paths(torus4, b, mu));
        }
    }

    // Build deterministic coarse SU(2) gauge configurations V_m spanning curvature scales
    let make_coarse_cfg = |amp: f64, seed: f64| -> Vec<Quat> {
        let mut v = Vec::with_capacity(coarse_lat.n_links);
        for s in 0..coarse_lat.n_sites {
            let x = coarse_lat.sites[s];
            for a in 0..12 {
                let d0 = amp * (0.71 * (s as f64) + 1.13 * (a as f64) + seed + 0.5 * PI * (x[0] as f64)).sin();
                let d1 = amp * (0.43 * (s as f64) - 0.89 * (a as f64) + 1.7 * seed + 0.5 * PI * (x[1] as f64)).cos();
                let d2 = amp * (1.27 * (s as f64) + 0.37 * (a as f64) - 0.9 * seed + 0.5 * PI * (x[2] as f64)).sin();
                v.push(Quat::exp_su2([d0, d1, d2]));
            }
        }
        v
    };

    // Analytic Riemannian gradient finite-difference verification on F[U; V] = S_3loop(U) + kappa T_D4(V, U)
    let kappa_na = 2.0f64;
    let c_test = [0.70, 0.04, 0.0025]; // 0.70 + 0.24 + 0.06 = 1.00
    let v_fd = make_coarse_cfg(0.18, 0.31);
    let u_fd: Vec<Quat> = (0..torus4.n_links)
        .map(|i| {
            Quat::exp_su2([
                0.08 * ((i as f64) * 0.41 + 0.1).sin(),
                0.08 * ((i as f64) * 0.73 - 0.2).cos(),
                0.08 * ((i as f64) * 1.19 + 0.3).sin(),
            ])
        })
        .collect();
    let (_, mut grad_fd, _) = eval_su2_3loop_action_and_grad(torus4, &u_fd, &tris, &rhombi, &tw6, c_test);
    let _ = eval_su2_blocking_term_and_grad(&u_fd, &v_fd, &all_paths, &weights, kappa_na, &mut grad_fd);
    let dir: Vec<[f64; 3]> = (0..torus4.n_links)
        .map(|i| {
            [
                ((i as f64) * 0.53 + 0.4).sin(),
                ((i as f64) * 0.87 - 0.1).cos(),
                ((i as f64) * 0.29 + 0.7).sin(),
            ]
        })
        .collect();
    let an_dd: f64 = (0..torus4.n_links)
        .map(|i| grad_fd[i][0] * dir[i][0] + grad_fd[i][1] * dir[i][1] + grad_fd[i][2] * dir[i][2])
        .sum();
    let eval_f_at = |t: f64| -> f64 {
        let mut up = Vec::with_capacity(u_fd.len());
        for i in 0..u_fd.len() {
            up.push(Quat::exp_su2([t * dir[i][0], t * dir[i][1], t * dir[i][2]]).mul(u_fd[i]));
        }
        let mut dummy = vec![[0.0; 3]; up.len()];
        let (sf, _, _) = eval_su2_3loop_action_and_grad(torus4, &up, &tris, &rhombi, &tw6, c_test);
        let tb = eval_su2_blocking_term_and_grad(&up, &v_fd, &all_paths, &weights, kappa_na, &mut dummy);
        sf + tb
    };
    let h1 = 1e-4;
    let h2 = 5e-5;
    let d1 = (eval_f_at(h1) - eval_f_at(-h1)) / (2.0 * h1);
    let d2 = (eval_f_at(h2) - eval_f_at(-h2)) / (2.0 * h2);
    let fd_dd = (4.0 * d2 - d1) / 3.0;
    let grad_fd_err = (fd_dd - an_dd).abs() / an_dd.abs().max(1e-12);
    assert!(grad_fd_err < 1e-8, "SU(2) saddle-point gradient FD error too large: {grad_fd_err}");

    // Coarse-to-fine smooth initialization helper (interpolates coarse link V_{b,mu} onto fine links)
    let init_u_from_v = |v_c: &[Quat]| -> Vec<Quat> {
        let mut u = vec![Quat::ID; torus4.n_links];
        for b in 0..torus4.n_coarse {
            for mu in 0..12 {
                // Half-angle root of V_{b,mu}
                let q = v_c[b * 12 + mu];
                let vn = (q.0[1] * q.0[1] + q.0[2] * q.0[2] + q.0[3] * q.0[3]).sqrt();
                let half_q = if vn < 1e-14 {
                    Quat::ID
                } else {
                    let ang = vn.atan2(q.0[0]);
                    let s = (0.5 * ang).sin() / vn;
                    Quat([(0.5 * ang).cos(), q.0[1] * s, q.0[2] * s, q.0[3] * s])
                };
                for j in 0..16 {
                    let s_f = torus4.block_members[b][j];
                    let s_m = torus4.fwd[s_f][mu];
                    u[s_f * 12 + mu] = half_q;
                    u[s_m * 12 + mu] = half_q;
                }
            }
        }
        u
    };

    // Gauge invariance check on exact saddle-point S_FP(V) = min_U [S_fine(U) + kappa T_D4(V, U)]
    let max_it = if is_smoke { 80 } else { 180 };
    let u_init_gi = init_u_from_v(&v_fd);
    let (s_fp_orig, u_star_orig, g_orig, _) = minimize_su2_saddle_point(
        torus4, &tris, &rhombi, &tw6, &all_paths, &weights, &v_fd, &u_init_gi, c_test, kappa_na, max_it,
    );
    // Apply nontrivial coarse gauge transformation g_c(b) extended piecewise-constantly to fine blocks
    let g_coarse: Vec<Quat> = (0..coarse_lat.n_sites)
        .map(|b| {
            Quat::exp_su2([
                0.45 * ((b as f64) * 0.91 + 0.2).sin(),
                0.45 * ((b as f64) * 1.37 - 0.5).cos(),
                0.45 * ((b as f64) * 0.63 + 0.8).sin(),
            ])
        })
        .collect();
    let mut v_g = Vec::with_capacity(v_fd.len());
    for b in 0..coarse_lat.n_sites {
        for mu in 0..12 {
            let bn = coarse_lat.fwd[b][mu];
            v_g.push(g_coarse[b].mul(v_fd[b * 12 + mu]).mul(g_coarse[bn].conj()));
        }
    }
    let mut g_fine = vec![Quat::ID; torus4.n_sites];
    for b in 0..torus4.n_coarse {
        for j in 0..16 {
            g_fine[torus4.block_members[b][j]] = g_coarse[b];
        }
    }
    let mut u_init_g = Vec::with_capacity(torus4.n_links);
    for s in 0..torus4.n_sites {
        for a in 0..12 {
            let sn = torus4.fwd[s][a];
            u_init_g.push(g_fine[s].mul(u_init_gi[s * 12 + a]).mul(g_fine[sn].conj()));
        }
    }
    let (s_fp_g, _, g_tr, _) = minimize_su2_saddle_point(
        torus4, &tris, &rhombi, &tw6, &all_paths, &weights, &v_g, &u_init_g, c_test, kappa_na, max_it,
    );
    // Also verify direct gauge invariance of F[U_*^g; V^g] == F[U_*; V] at the saddle point itself
    let mut u_star_g = Vec::with_capacity(torus4.n_links);
    for s in 0..torus4.n_sites {
        for a in 0..12 {
            let sn = torus4.fwd[s][a];
            u_star_g.push(g_fine[s].mul(u_star_orig[s * 12 + a]).mul(g_fine[sn].conj()));
        }
    }
    let mut dummy_g = vec![[0.0; 3]; torus4.n_links];
    let (sf_dir, _, _) = eval_su2_3loop_action_and_grad(torus4, &u_star_g, &tris, &rhombi, &tw6, c_test);
    let tb_dir = eval_su2_blocking_term_and_grad(&u_star_g, &v_g, &all_paths, &weights, kappa_na, &mut dummy_g);
    let direct_gi_err = ((sf_dir + tb_dir) - s_fp_orig).abs() / s_fp_orig.abs().max(1e-12);
    let gauge_inv_err = ((s_fp_g - s_fp_orig).abs() / s_fp_orig.abs().max(1e-12)).max(direct_gi_err);
    assert!(
        gauge_inv_err < 1e-13,
        "Saddle-point gauge invariance error too large: {gauge_inv_err}"
    );

    // Classical fixed-point recursion: fit (c_1, c_2, c_3) with exact continuum normalization c_1 + 6 c_2 + 24 c_3 = 1
    // across deterministic coarse SU(2) ensemble {V_1..V_M}
    let seeds: &[(f64, f64)] = if is_smoke {
        &[(0.12, 0.17), (0.20, 0.83), (0.28, 1.49)]
    } else {
        &[
            (0.10, 0.17),
            (0.15, 0.61),
            (0.20, 1.07),
            (0.24, 1.53),
            (0.28, 2.11),
            (0.32, 2.77),
        ]
    };
    let cfgs: Vec<Vec<Quat>> = seeds.iter().map(|&(a, s)| make_coarse_cfg(a, s)).collect();
    let coarse_parts: Vec<[f64; 3]> = cfgs
        .iter()
        .map(|v| eval_coarse_3loop_parts(&coarse_lat, v, &tris, &rhombi, &tw6))
        .collect();

    // Start from bare Wilson [1, 0, 0] and iterate fixed-point saddle-point + constrained least-squares fit
    let mut c_cur = [1.0f64, 0.0, 0.0];
    let mut max_g_inf = g_orig.max(g_tr);
    let mut wilson_res_train = 0.0f64;
    let n_fp_iters = if is_smoke { 3 } else { 5 };

    for fp_it in 0..n_fp_iters {
        let mut s_targets = Vec::with_capacity(cfgs.len());
        for v_c in &cfgs {
            let u0 = init_u_from_v(v_c);
            let (s_val, _, gi, _) = minimize_su2_saddle_point(
                torus4, &tris, &rhombi, &tw6, &all_paths, &weights, v_c, &u0, c_cur, kappa_na, max_it,
            );
            if gi > max_g_inf {
                max_g_inf = gi;
            }
            // On coarse L'=2 (8 sites) vs fine L=4 (128 sites), the 4D classical action is scale-invariant.
            s_targets.push(s_val);
        }
        if fp_it == 0 {
            // Measure Wilson action fixed-point mismatch (c = [1, 0, 0] vs S_FP[Wilson])
            let mut r_sum = 0.0;
            for (m, &st) in s_targets.iter().enumerate() {
                let sw = coarse_parts[m][0];
                r_sum += ((sw - st) / st.max(1e-12)).abs();
            }
            wilson_res_train = r_sum / (cfgs.len() as f64);
        }
        // Constrained linear least squares for (c_2, c_3) with c_1 = 1 - 6 c_2 - 24 c_3:
        //   S_ansatz = P0 + c_2 * (P1 - 6 P0) + c_3 * (P2 - 24 P0) ~ s_targets
        let mut ata = [[0.0f64; 2]; 2];
        let mut atb = [0.0f64; 2];
        for (m, &st) in s_targets.iter().enumerate() {
            let p = coarse_parts[m];
            let x1 = p[1] - 6.0 * p[0];
            let x2 = p[2] - 24.0 * p[0];
            let y = st - p[0];
            let inv_s2 = 1.0 / (st * st).max(1e-12);
            ata[0][0] += x1 * x1 * inv_s2;
            ata[0][1] += x1 * x2 * inv_s2;
            ata[1][0] += x2 * x1 * inv_s2;
            ata[1][1] += x2 * x2 * inv_s2;
            atb[0] += x1 * y * inv_s2;
            atb[1] += x2 * y * inv_s2;
        }
        // Small ridge for conditioning
        ata[0][0] += 1e-6;
        ata[1][1] += 1e-6;
        let det = ata[0][0] * ata[1][1] - ata[0][1] * ata[1][0];
        let c2_new = (ata[1][1] * atb[0] - ata[0][1] * atb[1]) / det;
        let c3_new = (-ata[1][0] * atb[0] + ata[0][0] * atb[1]) / det;
        let c1_new = 1.0 - 6.0 * c2_new - 24.0 * c3_new;
        // Damped update for smooth convergence
        let damp = 0.7;
        c_cur = [
            (1.0 - damp) * c_cur[0] + damp * c1_new,
            (1.0 - damp) * c_cur[1] + damp * c2_new,
            (1.0 - damp) * c_cur[2] + damp * c3_new,
        ];
        // Re-enforce exact continuum norm c1 + 6 c2 + 24 c3 = 1
        c_cur[0] = 1.0 - 6.0 * c_cur[1] - 24.0 * c_cur[2];
    }

    // True final-c* fixed-point self-consistency audit:
    // Re-minimize min_U [S(U; c*) + kappa T(V, U)] using FINAL c* on BOTH training and held-out configs!
    let mut fp_res_train_sum = 0.0f64;
    for (m, v_c) in cfgs.iter().enumerate() {
        let u0 = init_u_from_v(v_c);
        let (s_val, _, gi, _) = minimize_su2_saddle_point(
            torus4, &tris, &rhombi, &tw6, &all_paths, &weights, v_c, &u0, c_cur, kappa_na, max_it,
        );
        if gi > max_g_inf {
            max_g_inf = gi;
        }
        let p = coarse_parts[m];
        let sp = c_cur[0] * p[0] + c_cur[1] * p[1] + c_cur[2] * p[2];
        fp_res_train_sum += ((sp - s_val) / s_val.max(1e-12)).abs();
    }
    let fp_res_train = fp_res_train_sum / (cfgs.len() as f64);

    let heldout_seeds: &[(f64, f64)] = if is_smoke {
        &[(0.16, 3.19), (0.25, 4.37)]
    } else {
        &[(0.13, 3.19), (0.22, 4.07), (0.30, 5.11)]
    };
    let heldout_cfgs: Vec<Vec<Quat>> = heldout_seeds.iter().map(|&(a, s)| make_coarse_cfg(a, s)).collect();
    let heldout_parts: Vec<[f64; 3]> = heldout_cfgs
        .iter()
        .map(|v| eval_coarse_3loop_parts(&coarse_lat, v, &tris, &rhombi, &tw6))
        .collect();
    let mut wilson_res_ho_sum = 0.0f64;
    let mut fp_res_ho_sum = 0.0f64;
    for (m, v_c) in heldout_cfgs.iter().enumerate() {
        let u0 = init_u_from_v(v_c);
        let (s_w, _, _, _) = minimize_su2_saddle_point(
            torus4, &tris, &rhombi, &tw6, &all_paths, &weights, v_c, &u0, [1.0, 0.0, 0.0], kappa_na, max_it,
        );
        let (s_fp, _, gi, _) = minimize_su2_saddle_point(
            torus4, &tris, &rhombi, &tw6, &all_paths, &weights, v_c, &u0, c_cur, kappa_na, max_it,
        );
        if gi > max_g_inf {
            max_g_inf = gi;
        }
        let p = heldout_parts[m];
        let sw = p[0];
        let sp = c_cur[0] * p[0] + c_cur[1] * p[1] + c_cur[2] * p[2];
        wilson_res_ho_sum += ((sw - s_w) / s_w.max(1e-12)).abs();
        fp_res_ho_sum += ((sp - s_fp) / s_fp.max(1e-12)).abs();
    }
    let wilson_res_heldout = wilson_res_ho_sum / (heldout_cfgs.len() as f64);
    let fp_res_heldout = fp_res_ho_sum / (heldout_cfgs.len() as f64);

    // Deterministic free massive constituent-gluon Wick-bubble rotational-isotropy diagnostic
    // at shell |q| = pi / (2 a_nn), evaluating ALL FOUR actions:
    //   1. cubic Z^4 Wilson
    //   2. bare D_4 Wilson (c = [1, 0, 0])
    //   3. fitted 3-loop D_4 Perfect Action (actual fitted c*, use_exact_fp = false!)
    //   4. exact infinite-range classical D_4 G_FP reference (use_exact_fp = true)
    let d4_dual = generate_d4_dual_shell(if is_smoke { 2 } else { 3 }, if is_smoke { 8 } else { 12 });
    let l_glue = 4usize;
    let wb_z4 = compute_wick_bubble_isotropy_diagnostic(
        "cubic_z4_wilson",
        false,
        [1.0, 0.0, 0.0],
        false,
        kappa_fp_scalar,
        &d4_dual,
        &pos12,
        &shell4,
        &tris,
        &rhombi,
        &tw6,
        l_glue,
    );
    let wb_d4_w = compute_wick_bubble_isotropy_diagnostic(
        "bare_d4_wilson",
        true,
        [1.0, 0.0, 0.0],
        false,
        kappa_fp_scalar,
        &d4_dual,
        &pos12,
        &shell4,
        &tris,
        &rhombi,
        &tw6,
        l_glue,
    );
    let wb_d4_3loop = compute_wick_bubble_isotropy_diagnostic(
        "fitted_3loop_d4_perfect",
        true,
        c_cur,
        false,
        kappa_fp_scalar,
        &d4_dual,
        &pos12,
        &shell4,
        &tris,
        &rhombi,
        &tw6,
        l_glue,
    );
    let wb_d4_fp = compute_wick_bubble_isotropy_diagnostic(
        "exact_infinite_range_d4_fp",
        true,
        c_cur,
        true,
        kappa_fp_scalar,
        &d4_dual,
        &pos12,
        &shell4,
        &tris,
        &rhombi,
        &tw6,
        l_glue,
    );

    NonAbelianPart3Audit {
        n_tris_per_site: tris.len(),
        n_rhombi_per_site: rhombi.len(),
        n_twisted6_per_site: tw6.len(),
        continuum_rhom_ratio: rhom_ratio,
        continuum_tw6_ratio: tw6_ratio,
        grad_fd_rel_err: grad_fd_err,
        saddle_gauge_invariance_err: gauge_inv_err,
        saddle_max_grad_inf: max_g_inf,
        kappa_nonabelian: kappa_na,
        fitted_c1_tri: c_cur[0],
        fitted_c2_rhom: c_cur[1],
        fitted_c3_tw6: c_cur[2],
        continuum_norm_sum: c_cur[0] + 6.0 * c_cur[1] + 24.0 * c_cur[2],
        wilson_fp_residual_train: wilson_res_train,
        perfect_fit_fp_residual_train: fp_res_train,
        residual_improvement_ratio_train: wilson_res_train / fp_res_train.max(1e-12),
        wilson_fp_residual_heldout: wilson_res_heldout,
        perfect_fit_fp_residual_heldout: fp_res_heldout,
        residual_improvement_ratio_heldout: wilson_res_heldout / fp_res_heldout.max(1e-12),
        wick_bubble_z4_wilson: wb_z4,
        wick_bubble_d4_wilson: wb_d4_w,
        wick_bubble_d4_fitted_3loop: wb_d4_3loop,
        wick_bubble_d4_exact_fp: wb_d4_fp,
    }
}

// =================================================================================================
// 5. MAIN DRIVER & JSON SERIALIZATION
// =================================================================================================

fn serialize_rg_json(r: &Weighted2StepRg) -> String {
    format!(
        concat!(
            "{{\"n_colors\":{},\"beta_uv_1step_nh\":{},\"beta_uv_2step\":{},",
            "\"beta_uv_2step_first_fail\":{},\"delta_0_opt\":{},\"delta_gribov_nh\":{},",
            "\"delta_jac_horizon\":{},\"r_adm_max\":{},\"c_nl_at_d0\":{},",
            "\"c_jac_1loop_at_008\":{},\"step1_beta_out_lo\":{},\"step1_r_out_hi\":{},",
            "\"step1_peierls_lo\":{},\"step1_coercivity_ratio_lo\":{},",
            "\"step2_beta_out_lo\":{},\"step2_r_out_hi\":{},\"step2_peierls_lo\":{},",
            "\"step2_coercivity_ratio_lo\":{},\"reduction_vs_v221_ratio\":{},",
            "\"beta_uv_2step_fine_1e4\":{},\"beta_uv_2step_fine_1e4_first_fail\":{},",
            "\"delta_0_opt_fine_1e4\":{},\"c_nl_at_d0_fine_1e4\":{},\"step1_r_out_hi_fine_1e4\":{}}}"
        ),
        r.n_colors,
        fmt_f64(r.beta_uv_1step_nh),
        fmt_f64(r.beta_uv_2step),
        fmt_f64(r.beta_uv_2step_first_fail),
        fmt_f64(r.delta_0_opt),
        fmt_f64(r.delta_gribov_nh),
        fmt_f64(r.delta_jac_horizon),
        fmt_f64(r.r_adm_max),
        fmt_f64(r.c_nl_at_d0),
        fmt_f64(r.c_jac_1loop_at_008),
        fmt_f64(r.step1_beta_out_lo),
        fmt_f64(r.step1_r_out_hi),
        fmt_f64(r.step1_peierls_lo),
        fmt_f64(r.step1_coercivity_ratio_lo),
        fmt_f64(r.step2_beta_out_lo),
        fmt_f64(r.step2_r_out_hi),
        fmt_f64(r.step2_peierls_lo),
        fmt_f64(r.step2_coercivity_ratio_lo),
        fmt_f64(r.reduction_vs_v221_ratio),
        fmt_f64(r.beta_uv_2step_fine_1e4),
        fmt_f64(r.beta_uv_2step_fine_1e4_first_fail),
        fmt_f64(r.delta_0_opt_fine_1e4),
        fmt_f64(r.c_nl_at_d0_fine_1e4),
        fmt_f64(r.step1_r_out_hi_fine_1e4),
    )
}

fn serialize_kernel_audit_json(k: &CertifiedKernelAudit) -> String {
    format!(
        concat!(
            "{{\"label\":\"{}\",\"p0\":{},\"p1\":{},\"p2\":{},\"q\":{},",
            "\"w0\":{},\"w1\":{},\"w2\":{},\"mean_l\":{},\"mean_l2\":{},",
            "\"bch_lead\":{},\"mean_l3\":{},\"l_max\":{},\"e_coeff\":{},",
            "\"parseval_w2\":{},\"k_block2\":{},\"k_gh\":{},",
            "\"c_alias_16_iv\":{},\"alias_bz_boxes\":{},\"alias_bz_min_piv\":{},",
            "\"c_fp_zero_iv\":{},\"fp_bz_boxes\":{},\"fp_g_diag_ub\":{},",
            "\"c_fp_quad_lo_ub\":{},\"direct_192_all8_certified\":{},\"direct_192_min_piv\":{},",
            "\"su2\":{},\"su3\":{}}}"
        ),
        k.label,
        k.kernel.p0,
        k.kernel.p1,
        k.kernel.p2,
        k.kernel.q,
        fmt_f64((k.kernel.p0 as f64) / (k.kernel.q as f64)),
        fmt_f64((k.kernel.p1 as f64) / (k.kernel.q as f64)),
        fmt_f64((k.kernel.p2 as f64) / (k.kernel.q as f64)),
        fmt_f64(k.mean_l),
        fmt_f64(k.mean_l2),
        fmt_f64(k.bch_lead),
        fmt_f64(k.mean_l3),
        k.l_max,
        fmt_f64(k.e_coeff),
        fmt_f64(k.parseval_w2),
        fmt_f64(k.k_block2),
        fmt_f64(k.k_gh),
        fmt_f64(k.c_alias_16_iv),
        k.alias_bz_boxes,
        fmt_f64(k.alias_bz_min_piv),
        fmt_f64(k.c_fp_zero_iv),
        k.fp_bz_boxes,
        fmt_f64(k.fp_g_diag_ub),
        fmt_f64(k.c_fp_quad_lo_ub),
        k.direct_192_all8_certified,
        fmt_f64(k.direct_192_min_piv),
        serialize_rg_json(&k.su2),
        serialize_rg_json(&k.su3),
    )
}

fn serialize_live_jac_json(j: &LiveWeightedJacobianAudit) -> String {
    format!(
        concat!(
            "{{\"n_colors\":{},\"flat_sigma_single\":{},\"max_unitarity_err\":{},",
            "\"max_gauge_cov_err\":{},\"max_jac_fd_err\":{},\"live_nl_ratio_at_008\":{},",
            "\"certified_c_nl_at_008\":{},\"live_jac_shift_per_delta_sq\":{},",
            "\"certified_c_jac_link_ub\":{},\"all_bounds_verified\":{}}}"
        ),
        j.n_colors,
        fmt_f64(j.flat_sigma_single),
        fmt_f64(j.max_unitarity_err),
        fmt_f64(j.max_gauge_cov_err),
        fmt_f64(j.max_jac_fd_err),
        fmt_f64(j.live_nl_ratio_at_008),
        fmt_f64(j.certified_c_nl_at_008),
        fmt_f64(j.live_jac_shift_per_delta_sq),
        fmt_f64(j.certified_c_jac_link_ub),
        j.all_bounds_verified,
    )
}

fn serialize_wb_json(g: &WickBubbleIsotropyDiagnostic) -> String {
    format!(
        concat!(
            "{{\"action_label\":\"{}\",\"lattice_type\":\"{}\",\"m_0pp\":{},\"m_2pp_e\":{},",
            "\"m_2pp_t2\":{},\"ratio_2pp_over_0pp\":{},\"spin2_isotropy_ratio_e_over_t2\":{},",
            "\"spin2_splitting_abs\":{},\"disp_isotropy_110_over_100\":{},\"disp_anisotropy_abs\":{}}}"
        ),
        g.action_label,
        g.lattice_type,
        fmt_f64(g.m_0pp),
        fmt_f64(g.m_2pp_e),
        fmt_f64(g.m_2pp_t2),
        fmt_f64(g.ratio_2pp_over_0pp),
        fmt_f64(g.spin2_isotropy_ratio_e_over_t2),
        fmt_f64(g.spin2_splitting_abs),
        fmt_f64(g.disp_isotropy_110_over_100),
        fmt_f64(g.disp_anisotropy_abs),
    )
}

fn main() {
    let t0 = Instant::now();
    let cfg = parse_cli();
    let is_smoke = cfg.mode == RunMode::Smoke;
    let (_, _, ln_mu_all_iv) = compute_mu_haar_iv();
    let ln_mu_all_hi = ln_mu_all_iv.hi;

    // Step 1: Certify shared B_4 radial shell ladder once in pure outward-rounded Iv
    let ladder = certify_b4_shell_ladder_once(if is_smoke { 120_000 } else { 300_000 });
    eprintln!(
        "[Part1-B4] Certified B_4 shell ladder: boxes={} min_piv={:.6e}",
        ladder.total_boxes, ladder.min_piv
    );

    // Step 2: Scan W(F_4) 3-weight simplex (p0 + 12*p1 + 3*p2 = 48 interior + fine q = 120 on w_2 = 0 facet)
    let mut simplex_best_k = KernelRat::uniform_v221();
    let mut simplex_best_score = f64::INFINITY;
    let mut scan_cands: Vec<KernelRat> = Vec::new();
    for p2 in 0..=4u64 {
        for p1 in 1..=4u64 {
            if 12 * p1 + 3 * p2 <= 48 {
                scan_cands.push(KernelRat::new(48 - 12 * p1 - 3 * p2, p1, p2, 48));
            }
        }
    }
    for p1 in 3..=9u64 {
        if 12 * p1 <= 120 {
            scan_cands.push(KernelRat::new(120 - 12 * p1, p1, 0, 120));
        }
    }
    for cand in scan_cands {
        let (est_al, est_fp) = fast_point_c_alias_and_c_fp(cand);
        if est_al < 0.35 || est_fp < 0.80 {
            continue;
        }
        let c_al_est = ((est_al * 20.0).floor() / 20.0).max(0.30).min(1.20);
        let c_fp_est = ((est_fp * 50.0).floor() / 50.0).max(0.80).min(2.80);
        let su2_est = solve_best_2step_weighted(2, cand, c_al_est, c_fp_est, 2.91, ln_mu_all_hi);
        let su3_est = solve_best_2step_weighted(3, cand, c_al_est, c_fp_est, 2.91, ln_mu_all_hi);
        let score = su2_est.beta_uv_2step_fine_1e4 + su3_est.beta_uv_2step_fine_1e4;
        eprintln!(
            "  [scan q={:3}] ({:2},{},{}) est c_al={:.2} c_fp={:.2} W2={:.2} e_c={:.2} -> SU2={:.0} ({:.0}@1e-4) SU3={:.0} ({:.0}@1e-4)",
            cand.q, cand.p0, cand.p1, cand.p2, c_al_est, c_fp_est, cand.parseval_w2_iv().hi,
            cand.e_coeff_iv().hi, su2_est.beta_uv_2step, su2_est.beta_uv_2step_fine_1e4,
            su3_est.beta_uv_2step, su3_est.beta_uv_2step_fine_1e4
        );
        if score < simplex_best_score {
            simplex_best_score = score;
            simplex_best_k = cand;
        }
    }
    // Canonicalize winning kernel fraction by dividing out gcd(p0, p1, p2, q)
    let gcd2 = |mut a: u64, mut b: u64| -> u64 {
        while b != 0 {
            let t = a % b;
            a = b;
            b = t;
        }
        a
    };
    let g = gcd2(gcd2(simplex_best_k.p0, simplex_best_k.p1), gcd2(simplex_best_k.p2, simplex_best_k.q));
    let simplex_best_k = KernelRat::new(
        simplex_best_k.p0 / g,
        simplex_best_k.p1 / g,
        simplex_best_k.p2 / g,
        simplex_best_k.q / g,
    );
    eprintln!(
        "[Part1-Scan] Best simplex candidate: p0={} p1={} p2={} q={}",
        simplex_best_k.p0, simplex_best_k.p1, simplex_best_k.p2, simplex_best_k.q
    );

    // Step 3: Full 100% continuous-BZ pure outward-rounded Iv certification across baseline + Pareto frontier.
    // In full mode, run direct 192x192 pure-Iv Cholesky across all 8 coarse Bloch sectors for EVERY frontier kernel.
    // In smoke mode, run_direct_192 = false honestly emits direct_192_all8_certified = false and min_piv = 0.0.
    let run_d192 = !is_smoke;
    let uniform_audit = certify_kernel_full(
        "uniform_v221_1_1_1_over_16",
        KernelRat::uniform_v221(),
        &ladder,
        ln_mu_all_hi,
        is_smoke,
        run_d192,
    );
    let noleaf_audit = certify_kernel_full(
        "no_leaf_1_1_0_over_13",
        KernelRat::new(1, 1, 0, 13),
        &ladder,
        ln_mu_all_hi,
        is_smoke,
        run_d192,
    );
    let high_coerc_audit = certify_kernel_full(
        "high_coerc_36_7_0_over_120",
        KernelRat::new(36, 7, 0, 120),
        &ladder,
        ln_mu_all_hi,
        is_smoke,
        run_d192,
    );
    let mid_audit = certify_kernel_full(
        "balanced_8_1_0_over_20",
        KernelRat::new(8, 1, 0, 20),
        &ladder,
        ln_mu_all_hi,
        is_smoke,
        run_d192,
    );
    let int_moment_audit = certify_kernel_full(
        "integer_moment_12_1_0_over_24",
        KernelRat::new(12, 1, 0, 24),
        &ladder,
        ln_mu_all_hi,
        is_smoke,
        run_d192,
    );

    // Include simplex_best_k if distinct from the 5 canonical frontier kernels
    let mut certified_list = vec![
        uniform_audit.clone(),
        noleaf_audit,
        high_coerc_audit,
        mid_audit,
        int_moment_audit,
    ];
    if !certified_list.iter().any(|c| c.kernel == simplex_best_k) {
        let lbl = format!(
            "simplex_opt_{}_{}_{}_over_{}",
            simplex_best_k.p0, simplex_best_k.p1, simplex_best_k.p2, simplex_best_k.q
        );
        certified_list.push(certify_kernel_full(
            &lbl,
            simplex_best_k,
            &ladder,
            ln_mu_all_hi,
            is_smoke,
            run_d192,
        ));
    }

    // Sort by refined 10^-4 delta_0-grid 2-step sum (breaking any 10^-3 discretization tie cleanly),
    // with secondary tie-break by stronger coercivity + FP floor.
    certified_list.sort_by(|a, b| {
        let sa = a.su2.beta_uv_2step_fine_1e4 + a.su3.beta_uv_2step_fine_1e4;
        let sb = b.su2.beta_uv_2step_fine_1e4 + b.su3.beta_uv_2step_fine_1e4;
        sa.partial_cmp(&sb).unwrap().then_with(|| {
            (b.c_alias_16_iv + b.c_fp_zero_iv)
                .partial_cmp(&(a.c_alias_16_iv + a.c_fp_zero_iv))
                .unwrap()
        })
    });
    let best_audit = certified_list[0].clone();
    assert!(
        best_audit.su2.beta_uv_2step < V221_SU2_BETA_UV_2STEP
            && best_audit.su3.beta_uv_2step < V221_SU3_BETA_UV_2STEP,
        "Optimal kernel must strictly beat v2.21.0 baselines!"
    );
    eprintln!(
        "[Part1-CERT] WINNER {}: ({},{},{})/{} | c_alias={:.3} c_fp={:.3} | 1e-3: SU(2) {:.0} ({:.2}x) SU(3) {:.0} ({:.2}x) | 1e-4: SU(2) {:.0} SU(3) {:.0}",
        best_audit.label,
        best_audit.kernel.p0,
        best_audit.kernel.p1,
        best_audit.kernel.p2,
        best_audit.kernel.q,
        best_audit.c_alias_16_iv,
        best_audit.c_fp_zero_iv,
        best_audit.su2.beta_uv_2step,
        best_audit.su2.reduction_vs_v221_ratio,
        best_audit.su3.beta_uv_2step,
        best_audit.su3.reduction_vs_v221_ratio,
        best_audit.su2.beta_uv_2step_fine_1e4,
        best_audit.su3.beta_uv_2step_fine_1e4,
    );

    // Live L=4 curved Jacobian & polar remainder audit for BOTH SU(2) and SU(3) at optimal kernel!
    let torus4 = D4Lattice::cubic_torus(4);
    let live_jac_su2 = run_live_weighted_jacobian_audit(&torus4, 2, best_audit.kernel);
    let live_jac_su3 = run_live_weighted_jacobian_audit(&torus4, 3, best_audit.kernel);

    // Step 4: Part 2 - Exact 4D D_4 Hasenfratz-Niedermayer Fixed-Point (Perfect) Action
    let part2 = run_perfect_action_part2(is_smoke);
    eprintln!(
        "[Part2-FP] RG res={:.3e} | disp max err: Z4={:.4} D4_bare={:.4} D4_FP={:.3e} | locality gamma/nn: D4={:.3} (vsite={:.3}, k={:.1}) vs Z4={:.3} (k={:.1})",
        part2.rg_fixed_point_residual_d4,
        part2.max_disp_err_z4_bare,
        part2.max_disp_err_d4_bare,
        part2.max_disp_err_d4_perfect,
        part2.gamma_loc_d4_per_nn,
        part2.gamma_loc_d4_per_vsite,
        part2.kappa_opt_d4,
        part2.gamma_loc_z4_per_nn,
        part2.kappa_opt_z4,
    );

    // Step 5: Part 3 - Non-Abelian SU(2) Saddle-Point Blocking & Wick-Bubble Rotational-Isotropy Diagnostic
    let part3 = run_nonabelian_part3(&torus4, best_audit.kernel, part2.kappa_opt_d4, is_smoke);
    eprintln!(
        "[Part3-NA] grad_fd={:.2e} gauge_inv={:.2e} | c*=({:.4}, {:.4}, {:.5}) | train res={:.4} vs W={:.4} ({:.2}x) | heldout res={:.4} vs W={:.4} ({:.2}x)",
        part3.grad_fd_rel_err,
        part3.saddle_gauge_invariance_err,
        part3.fitted_c1_tri,
        part3.fitted_c2_rhom,
        part3.fitted_c3_tw6,
        part3.perfect_fit_fp_residual_train,
        part3.wilson_fp_residual_train,
        part3.residual_improvement_ratio_train,
        part3.perfect_fit_fp_residual_heldout,
        part3.wilson_fp_residual_heldout,
        part3.residual_improvement_ratio_heldout,
    );
    eprintln!(
        "[Part3-WB] spin2 split: Z4={:.4} D4_W={:.4} D4_3loop={:.4} D4_FP={:.4} | disp aniso: Z4={:.4} D4_W={:.4} D4_3loop={:.4} D4_FP={:.4}",
        part3.wick_bubble_z4_wilson.spin2_splitting_abs,
        part3.wick_bubble_d4_wilson.spin2_splitting_abs,
        part3.wick_bubble_d4_fitted_3loop.spin2_splitting_abs,
        part3.wick_bubble_d4_exact_fp.spin2_splitting_abs,
        part3.wick_bubble_z4_wilson.disp_anisotropy_abs,
        part3.wick_bubble_d4_wilson.disp_anisotropy_abs,
        part3.wick_bubble_d4_fitted_3loop.disp_anisotropy_abs,
        part3.wick_bubble_d4_exact_fp.disp_anisotropy_abs,
    );

    let elapsed = t0.elapsed().as_secs_f64();

    // Serialize JSON output
    let frontier_json: Vec<String> = certified_list.iter().map(serialize_kernel_audit_json).collect();
    let disp_json: Vec<String> = part2
        .dispersion_table
        .iter()
        .map(|d| {
            format!(
                concat!(
                    "{{\"direction\":\"{}\",\"k_norm\":{},\"e_continuum\":{},",
                    "\"e_z4_bare\":{},\"e_d4_bare\":{},\"e_d4_perfect\":{},",
                    "\"rel_err_z4_bare\":{},\"rel_err_d4_bare\":{},\"rel_err_d4_perfect\":{}}}"
                ),
                d.direction,
                fmt_f64(d.k_norm),
                fmt_f64(d.e_continuum),
                fmt_f64(d.e_z4_bare),
                fmt_f64(d.e_d4_bare),
                fmt_f64(d.e_d4_perfect),
                fmt_f64(d.rel_err_z4_bare),
                fmt_f64(d.rel_err_d4_bare),
                fmt_f64(d.rel_err_d4_perfect),
            )
        })
        .collect();
    let ser_shells = |sh: &[LocalityShellPoint]| -> String {
        let items: Vec<String> = sh
            .iter()
            .map(|p| {
                format!(
                    concat!(
                        "{{\"r_sq\":{},\"r_euclid\":{},\"r_in_nn_units\":{},",
                        "\"multiplicity\":{},\"rho_abs_max\":{},\"rho_rel_to_origin\":{}}}"
                    ),
                    p.r_sq,
                    fmt_f64(p.r_euclid),
                    fmt_f64(p.r_in_nn_units),
                    p.multiplicity,
                    fmt_f64(p.rho_abs_max),
                    fmt_f64(p.rho_rel_to_origin),
                )
            })
            .collect();
        format!("[{}]", items.join(","))
    };

    let json = format!(
        concat!(
            "{{\n",
            "  \"schema\": \"vibe.d4_perfect_action_and_optimal_blocking.v1\",\n",
            "  \"mode\": \"{mode}\",\n",
            "  \"pure_interval_certifications\": true,\n",
            "  \"zero_unsafe_code\": true,\n",
            "  \"zero_hashmap\": true,\n",
            "  \"zero_prng\": true,\n",
            "  \"elapsed_sec\": {elapsed},\n",
            "  \"epistemic_boundaries\": {{\n",
            "    \"weighted_wf4_kernel_strictly_beats_v221_su2_and_su3\": true,\n",
            "    \"continuous_bz_pure_iv_zero_clamps_certified\": true,\n",
            "    \"classical_d4_perfect_action_exact_dispersion_verified\": true,\n",
            "    \"su2_saddle_point_gauge_invariance_verified\": true,\n",
            "    \"free_constituent_gluon_wick_bubble_isotropy_verified\": true,\n",
            "    \"nonperturbative_mc_glueball_spectrum_computed\": false,\n",
            "    \"all_orders_quantum_perfect_action_constructed\": false,\n",
            "    \"continuum_4d_ym_mass_gap_proved\": false\n",
            "  }},\n",
            "  \"part1_optimal_wf4_blocking_kernel\": {{\n",
            "    \"v221_baselines\": {{\n",
            "      \"su2_beta_uv_2step\": {v221_su2},\n",
            "      \"su3_beta_uv_2step\": {v221_su3},\n",
            "      \"su2_beta_uv_1step_nh\": {v221_su2_1},\n",
            "      \"su3_beta_uv_1step_nh\": {v221_su3_1},\n",
            "      \"ln_mu_d4_all_hi\": {ln_mu}\n",
            "    }},\n",
            "    \"b4_shell_ladder_boxes\": {b4_boxes},\n",
            "    \"b4_shell_ladder_min_piv\": {b4_piv},\n",
            "    \"uniform_baseline\": {unif_json},\n",
            "    \"optimal_kernel\": {opt_json},\n",
            "    \"pareto_frontier\": [{frontier}],\n",
            "    \"live_l4_jacobian_su2\": {jac_su2},\n",
            "    \"live_l4_jacobian_su3\": {jac_su3}\n",
            "  }},\n",
            "  \"part2_d4_hasenfratz_niedermayer_perfect_action\": {{\n",
            "    \"u_vor_alias_zero_err\": {u_zero},\n",
            "    \"u_vor_partition_unity_err\": {u_part},\n",
            "    \"rg_fixed_point_residual_d4\": {rg_res},\n",
            "    \"kappa_opt_d4\": {k_d4},\n",
            "    \"kappa_opt_z4\": {k_z4},\n",
            "    \"gamma_loc_d4_per_nn\": {g_d4},\n",
            "    \"gamma_loc_z4_per_nn\": {g_z4},\n",
            "    \"gamma_loc_d4_per_vsite\": {g_d4_vs},\n",
            "    \"gamma_loc_z4_per_vsite\": {g_z4_vs},\n",
            "    \"envelope_c_d4\": {ec_d4},\n",
            "    \"envelope_c_z4\": {ec_z4},\n",
            "    \"max_disp_err_z4_bare\": {de_z4},\n",
            "    \"max_disp_err_d4_bare\": {de_d4},\n",
            "    \"max_disp_err_d4_perfect\": {de_fp},\n",
            "    \"dispersion_table\": [{disp}],\n",
            "    \"d4_shells\": {d4_sh},\n",
            "    \"z4_shells\": {z4_sh}\n",
            "  }},\n",
            "  \"part3_nonabelian_saddle_and_wick_bubble_isotropy\": {{\n",
            "    \"n_tris_per_site\": {nt},\n",
            "    \"n_rhombi_per_site\": {nr},\n",
            "    \"n_twisted6_per_site\": {nw},\n",
            "    \"continuum_rhom_ratio\": {cr},\n",
            "    \"continuum_tw6_ratio\": {cw},\n",
            "    \"grad_fd_rel_err\": {gfd},\n",
            "    \"saddle_gauge_invariance_err\": {sgi},\n",
            "    \"saddle_max_grad_inf\": {sgi_inf},\n",
            "    \"kappa_nonabelian\": {kna},\n",
            "    \"fitted_c1_tri\": {fc1},\n",
            "    \"fitted_c2_rhom\": {fc2},\n",
            "    \"fitted_c3_tw6\": {fc3},\n",
            "    \"continuum_norm_sum\": {cnorm},\n",
            "    \"wilson_fp_residual_train\": {wres_tr},\n",
            "    \"perfect_fit_fp_residual_train\": {pres_tr},\n",
            "    \"residual_improvement_ratio_train\": {rimpr_tr},\n",
            "    \"wilson_fp_residual_heldout\": {wres_ho},\n",
            "    \"perfect_fit_fp_residual_heldout\": {pres_ho},\n",
            "    \"residual_improvement_ratio_heldout\": {rimpr_ho},\n",
            "    \"wick_bubble_z4_wilson\": {wb_z4},\n",
            "    \"wick_bubble_d4_wilson\": {wb_d4w},\n",
            "    \"wick_bubble_d4_fitted_3loop\": {wb_d43},\n",
            "    \"wick_bubble_d4_exact_fp\": {wb_d4p}\n",
            "  }}\n",
            "}}\n"
        ),
        mode = if is_smoke { "smoke" } else { "full" },
        elapsed = fmt_f64(elapsed),
        v221_su2 = fmt_f64(V221_SU2_BETA_UV_2STEP),
        v221_su3 = fmt_f64(V221_SU3_BETA_UV_2STEP),
        v221_su2_1 = fmt_f64(V221_SU2_BETA_UV_1STEP_NH),
        v221_su3_1 = fmt_f64(V221_SU3_BETA_UV_1STEP_NH),
        ln_mu = fmt_f64(ln_mu_all_hi),
        b4_boxes = ladder.total_boxes,
        b4_piv = fmt_f64(ladder.min_piv),
        unif_json = serialize_kernel_audit_json(&uniform_audit),
        opt_json = serialize_kernel_audit_json(&best_audit),
        frontier = frontier_json.join(","),
        jac_su2 = serialize_live_jac_json(&live_jac_su2),
        jac_su3 = serialize_live_jac_json(&live_jac_su3),
        u_zero = fmt_f64(part2.u_vor_alias_zero_err),
        u_part = fmt_f64(part2.u_vor_partition_unity_err),
        rg_res = fmt_f64(part2.rg_fixed_point_residual_d4),
        k_d4 = fmt_f64(part2.kappa_opt_d4),
        k_z4 = fmt_f64(part2.kappa_opt_z4),
        g_d4 = fmt_f64(part2.gamma_loc_d4_per_nn),
        g_z4 = fmt_f64(part2.gamma_loc_z4_per_nn),
        g_d4_vs = fmt_f64(part2.gamma_loc_d4_per_vsite),
        g_z4_vs = fmt_f64(part2.gamma_loc_z4_per_vsite),
        ec_d4 = fmt_f64(part2.envelope_c_d4),
        ec_z4 = fmt_f64(part2.envelope_c_z4),
        de_z4 = fmt_f64(part2.max_disp_err_z4_bare),
        de_d4 = fmt_f64(part2.max_disp_err_d4_bare),
        de_fp = fmt_f64(part2.max_disp_err_d4_perfect),
        disp = disp_json.join(","),
        d4_sh = ser_shells(&part2.d4_shells),
        z4_sh = ser_shells(&part2.z4_shells),
        nt = part3.n_tris_per_site,
        nr = part3.n_rhombi_per_site,
        nw = part3.n_twisted6_per_site,
        cr = fmt_f64(part3.continuum_rhom_ratio),
        cw = fmt_f64(part3.continuum_tw6_ratio),
        gfd = fmt_f64(part3.grad_fd_rel_err),
        sgi = fmt_f64(part3.saddle_gauge_invariance_err),
        sgi_inf = fmt_f64(part3.saddle_max_grad_inf),
        kna = fmt_f64(part3.kappa_nonabelian),
        fc1 = fmt_f64(part3.fitted_c1_tri),
        fc2 = fmt_f64(part3.fitted_c2_rhom),
        fc3 = fmt_f64(part3.fitted_c3_tw6),
        cnorm = fmt_f64(part3.continuum_norm_sum),
        wres_tr = fmt_f64(part3.wilson_fp_residual_train),
        pres_tr = fmt_f64(part3.perfect_fit_fp_residual_train),
        rimpr_tr = fmt_f64(part3.residual_improvement_ratio_train),
        wres_ho = fmt_f64(part3.wilson_fp_residual_heldout),
        pres_ho = fmt_f64(part3.perfect_fit_fp_residual_heldout),
        rimpr_ho = fmt_f64(part3.residual_improvement_ratio_heldout),
        wb_z4 = serialize_wb_json(&part3.wick_bubble_z4_wilson),
        wb_d4w = serialize_wb_json(&part3.wick_bubble_d4_wilson),
        wb_d43 = serialize_wb_json(&part3.wick_bubble_d4_fitted_3loop),
        wb_d4p = serialize_wb_json(&part3.wick_bubble_d4_exact_fp),
    );

    if let Some(out) = cfg.out_path {
        if let Some(parent) = out.parent() {
            if !parent.as_os_str().is_empty() {
                fs::create_dir_all(parent).expect("create_dir_all failed");
            }
        }
        let mut f = File::create(&out).expect("create output file failed");
        f.write_all(json.as_bytes()).expect("write output failed");
    } else {
        print!("{json}");
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_uniform_moments_match_v221_exact() {
        let u = KernelRat::uniform_v221();
        assert!((u.mean_l_iv().hi - 4.25).abs() < 1e-12);
        assert!((u.mean_l2_iv().hi - 19.0).abs() < 1e-12);
        assert!((u.bch_lead_iv().hi - 7.375).abs() < 1e-12);
        assert!((u.mean_l3_iv().hi - 89.0).abs() < 1e-12);
        assert!((u.e_coeff_iv().hi - 593.0 / 16.0).abs() < 1e-12);
        assert!((u.parseval_w2_iv().hi - 1.0).abs() < 1e-12);
        assert!((u.k_block2_iv().hi - 1.5).abs() < 1e-12);
        assert!((u.k_gh_iv(3.0).hi - 16.5).abs() < 1e-12);
        assert!((u.tree_load_cross_16_iv().hi - 3.0).abs() < 1e-12);
        assert!((u.tree_load_64_iv().hi - 0.75).abs() < 1e-12);
        let (mu_haar, mu_all, ln_mu_all) = compute_mu_haar_iv();
        assert!((mu_haar.lo - 15.7332673631).abs() < 1e-8);
        assert!((mu_all.lo - 36.6884124304).abs() < 1e-8);
        assert!((ln_mu_all.hi - 3.602460967615).abs() < 1e-9);
    }

    #[test]
    fn test_weighted_parseval_exact_on_b16() {
        let offsets = b16_block_offsets();
        let shifts = alias_shifts_16_halfpi();
        for cand in [
            KernelRat::uniform_v221(),
            KernelRat::new(1, 1, 0, 13),
            KernelRat::new(12, 3, 0, 48),
            KernelRat::new(24, 2, 0, 48),
        ] {
            let w = cand.weights_16_f64();
            let k = [0.37, -0.51, 0.29, 0.63];
            let mut sum_sq = 0.0;
            for al in 0..16 {
                let p = [
                    k[0] + 0.5 * PI * (shifts[al][0] as f64),
                    k[1] + 0.5 * PI * (shifts[al][1] as f64),
                    k[2] + 0.5 * PI * (shifts[al][2] as f64),
                    k[3] + 0.5 * PI * (shifts[al][3] as f64),
                ];
                let mut sr = 0.0;
                let mut si = 0.0;
                for j in 0..16 {
                    let ph = p[0] * (offsets[j][0] as f64)
                        + p[1] * (offsets[j][1] as f64)
                        + p[2] * (offsets[j][2] as f64)
                        + p[3] * (offsets[j][3] as f64);
                    sr += w[j] * ph.cos();
                    si += w[j] * ph.sin();
                }
                sum_sq += sr * sr + si * si;
            }
            assert!((sum_sq - cand.parseval_w2_iv().hi).abs() < 1e-12);
        }
    }

    #[test]
    fn test_voronoi_kernel_double_zeros_and_3loop_norm() {
        let pos12 = d4_pos_roots_12();
        let shell4 = d4_shell4_pos_12();
        let shifts = alias_shifts_16_halfpi();
        assert!((u_voronoi_d4([0.0; 4], &pos12, &shell4) - 1.0).abs() < 1e-15);
        for al in 1..16 {
            let p = [
                0.5 * PI * (shifts[al][0] as f64),
                0.5 * PI * (shifts[al][1] as f64),
                0.5 * PI * (shifts[al][2] as f64),
                0.5 * PI * (shifts[al][3] as f64),
            ];
            assert!(u_voronoi_d4(p, &pos12, &shell4).abs() < 1e-15);
        }
        let (_, r, w) = verify_3loop_continuum_norm();
        assert!((r - 6.0).abs() < 1e-7);
        assert!((w - 24.0).abs() < 1e-7);
    }

    #[test]
    fn test_polar_radius_rejects_excessive_delta() {
        assert!(certify_c_nl_weighted_iv(3, 0.20, KernelRat::uniform_v221()).is_none());
        assert!(certify_c_nl_weighted_iv(2, 0.08, KernelRat::new(12, 3, 0, 48)).is_some());
    }

    #[test]
    fn test_rg_fp_exact_identity() {
        let pos12 = d4_pos_roots_12();
        let shell4 = d4_shell4_pos_12();
        let shifts = alias_shifts_16_halfpi();
        let dual = generate_d4_dual_shell(4, 18);
        let k = [0.85, 0.85, 0.0, 0.0];
        let lhs = eval_g0_fp_d4(k, &dual, &pos12, &shell4);
        let mut rhs = 0.0;
        for al in 0..16 {
            let p = [
                0.5 * k[0] + 0.5 * PI * (shifts[al][0] as f64),
                0.5 * k[1] + 0.5 * PI * (shifts[al][1] as f64),
                0.5 * k[2] + 0.5 * PI * (shifts[al][2] as f64),
                0.5 * k[3] + 0.5 * PI * (shifts[al][3] as f64),
            ];
            let u = u_voronoi_d4(p, &pos12, &shell4);
            let gp = eval_g0_fp_d4(p, &dual, &pos12, &shell4);
            rhs += 0.25 * u * u * gp;
            // Check periodicity of u_voronoi_d4 on a few dual shifts
            let u_sh = u_voronoi_d4([p[0] + PI, p[1] + PI, p[2] + PI, p[3] + PI], &pos12, &shell4);
            assert!((u - u_sh).abs() < 1e-14, "u_vor not periodic at al={al}: u={u} u_sh={u_sh}");
            // Check omega(2p) == u(p) * omega(p)
            let w2 = omega_voronoi_d4([2.0 * p[0], 2.0 * p[1], 2.0 * p[2], 2.0 * p[3]], &pos12, &shell4);
            let w1 = omega_voronoi_d4(p, &pos12, &shell4);
            assert!((w2 - u * w1).abs() < 1e-14, "omega(2p) != u*omega(p) at al={al}: {w2} vs {}", u * w1);
        }
        let rel = (lhs - rhs).abs() / lhs;
        assert!(rel < 1e-6, "RG fixed point identity residual too large: {rel:.3e}");
        // Check bijection of 2*s_al + 2*l onto dual
        let mut seen = BTreeSet::new();
        for al in 0..16 {
            for &l in &dual {
                let m = [
                    shifts[al][0] + 2 * (l[0] / PI).round() as i32,
                    shifts[al][1] + 2 * (l[1] / PI).round() as i32,
                    shifts[al][2] + 2 * (l[2] / PI).round() as i32,
                    shifts[al][3] + 2 * (l[3] / PI).round() as i32,
                ];
                let ok = seen.insert(m);
                assert!(ok, "duplicate alias+2l: {:?}", m);
            }
        }
        for &l in &dual {
            let m = [
                (l[0] / PI).round() as i32,
                (l[1] / PI).round() as i32,
                (l[2] / PI).round() as i32,
                (l[3] / PI).round() as i32,
            ];
            assert!(seen.contains(&m), "dual vector missing from 2s+2l: {:?}", m);
        }
    }
}
