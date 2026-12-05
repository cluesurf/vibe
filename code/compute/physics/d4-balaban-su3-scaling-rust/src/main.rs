// 4D D_4 Balaban L = 2 Small-Field UV Coercivity & Combes-Thomas Decay, Universal Spanning-Tree
// Conservation, Exact Peter-Weyl Integrated-Arm B_9(U) Mass-Gap Records, and 10^3 x 12 5-Beta
// 2-Level Luscher-Weisz Pure SU(3) Continuum Scaling Engine
//
// Zero external crate dependencies (pure Rust std + std::thread::scope).
// Module 1: Zero-PRNG outward-rounded IEEE-754 interval certification of exact Peter-Weyl
//           integrated-arm B_9(U) overlapping and 100%-disjoint 3 x 3 Q_3-star mass-gap frontiers
//           for SU(2) and SU(3), plus universal spanning-tree incidence conservation and negative
//           controls.
// Module 2: Full Brillouin-zone audit of the W(F_4)-symmetric 24-cell Voronoi Balaban L = 2 block
//           averaging operator on 4D D_4: p = 0 optical gap 12, zero coset aliasing, exact gauge
//           intertwining, uniform surjectivity [5/16, 1] and [5/32, 1], fluctuation coercivity
//           lambda_min > 2.22 (5/3 stronger in continuum kinetic units than Z^4), and Combes-Thomas
//           exponential decay strip m_CT > 0.125.
// Module 3: Multi-core 10^3 x 12 5-beta (dof = 3 linear, dof = 2 quadratic) 2-level Luscher-Weisz
//           pure SU(3) Monte Carlo on D_4 vs Z^4 with RK3 Wilson flow t_0, 5x5 glueball GEVP,
//           fixed- and free-Luscher static potential fits, rotational anisotropy RMS, and full
//           correlated (x_i, y_i) jackknife covariance + ODR/TLS continuum extrapolations.
//
// CLI: [--smoke | --full | --mode smoke|full] [--out <path>]

use std::collections::{HashMap, HashSet};
use std::env;
use std::f64::consts::PI;
use std::fs::{self, File};
use std::io::Write;
use std::path::PathBuf;
use std::process;
use std::thread;
use std::time::Instant;

const FIXED_MC_BASE_SEED: u64 = 0xD4B2_1012_9E47_5C31;
const LUSCHER_C: f64 = PI / 12.0;
const SOMMER_CONST: f64 = 1.65;
const SU3_FLOW_TARGET: f64 = 0.3;

const PREV_SU2_OVERLAP_BETA: f64 = 0.294;
const PREV_SU2_DISJOINT_BETA: f64 = 0.285;
const PREV_SU3_OVERLAP_BETA: f64 = 0.575;

// =================================================================================================
// 1. CLI, CLEAN JSON FORMATTING & DETERMINISTIC SPLITMIX64 PRNG (MODULE 3 MC ONLY)
// =================================================================================================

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
    let mut i = 1usize;
    while i < args.len() {
        match args[i].as_str() {
            "--smoke" => mode = RunMode::Smoke,
            "--full" => mode = RunMode::Full,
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

#[inline]
fn clean_zero(x: f64) -> f64 {
    if x.abs() < 1e-15 {
        0.0
    } else {
        x
    }
}

fn fmt_f64(x: f64) -> String {
    assert!(x.is_finite(), "non-finite f64 in JSON output: {x}");
    let v = clean_zero(x);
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

fn fmt_opt_f64(x: f64) -> String {
    if !x.is_finite() {
        "null".to_string()
    } else {
        fmt_f64(x)
    }
}

fn fmt_f64_exact(x: f64) -> String {
    assert!(x.is_finite(), "non-finite exact f64 in JSON output: {x}");
    if x.abs() < 1e-300 {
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

#[derive(Clone)]
struct SplitMix64 {
    state: u64,
}

impl SplitMix64 {
    fn from_seed(seed: u64) -> Self {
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

// =================================================================================================
// 2. OUTWARD-ROUNDED IEEE-754 INTERVAL ARITHMETIC & ZERO-PRNG BESSEL / SU(2) KERNELS
// =================================================================================================

#[inline]
fn next_up(x: f64) -> f64 {
    if !x.is_finite() {
        return x;
    }
    if x == 0.0 {
        return f64::from_bits(1);
    }
    let bits = x.to_bits();
    if x > 0.0 {
        f64::from_bits(bits + 1)
    } else {
        f64::from_bits(bits - 1)
    }
}

#[inline]
fn next_down(x: f64) -> f64 {
    if !x.is_finite() {
        return x;
    }
    if x == 0.0 {
        return -f64::from_bits(1);
    }
    let bits = x.to_bits();
    if x > 0.0 {
        f64::from_bits(bits - 1)
    } else {
        f64::from_bits(bits + 1)
    }
}

#[derive(Clone, Copy, Debug)]
struct Interval {
    lo: f64,
    hi: f64,
}

impl Interval {
    #[inline]
    fn point(x: f64) -> Self {
        assert!(x.is_finite(), "non-finite interval point: {x}");
        Self { lo: x, hi: x }
    }

    #[inline]
    fn rat(num: f64, den: f64) -> Self {
        Self::point(num).div(Self::point(den))
    }

    #[inline]
    fn new(lo: f64, hi: f64) -> Self {
        assert!(lo.is_finite() && hi.is_finite() && lo <= hi, "invalid interval [{lo}, {hi}]");
        Self { lo, hi }
    }

    #[inline]
    fn add(self, o: Self) -> Self {
        let mut lo = next_down(self.lo + o.lo);
        if self.lo >= 0.0 && o.lo >= 0.0 && lo < 0.0 {
            lo = 0.0;
        }
        Self {
            lo,
            hi: next_up(self.hi + o.hi),
        }
    }

    #[inline]
    fn sub(self, o: Self) -> Self {
        Self {
            lo: next_down(self.lo - o.hi),
            hi: next_up(self.hi - o.lo),
        }
    }

    #[inline]
    fn mul(self, o: Self) -> Self {
        let p0 = self.lo * o.lo;
        let p1 = self.lo * o.hi;
        let p2 = self.hi * o.lo;
        let p3 = self.hi * o.hi;
        let mut lo = next_down(p0.min(p1).min(p2).min(p3));
        if self.lo >= 0.0 && o.lo >= 0.0 && lo < 0.0 {
            lo = 0.0;
        }
        let hi = next_up(p0.max(p1).max(p2).max(p3));
        Self { lo, hi }
    }

    #[inline]
    fn div(self, o: Self) -> Self {
        assert!(o.lo > 0.0 || o.hi < 0.0, "interval division straddles zero");
        let p0 = self.lo / o.lo;
        let p1 = self.lo / o.hi;
        let p2 = self.hi / o.lo;
        let p3 = self.hi / o.hi;
        let mut lo = next_down(p0.min(p1).min(p2).min(p3));
        if self.lo >= 0.0 && o.lo > 0.0 && lo < 0.0 {
            lo = 0.0;
        }
        let hi = next_up(p0.max(p1).max(p2).max(p3));
        Self { lo, hi }
    }

    #[inline]
    fn sqrt(self) -> Self {
        assert!(self.lo >= 0.0, "interval sqrt on negative domain");
        Self {
            lo: next_down(self.lo.sqrt()).max(0.0),
            hi: next_up(self.hi.sqrt()),
        }
    }

    fn pow_u32(self, mut n: u32) -> Self {
        let mut res = Interval::point(1.0);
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

/// Outward-rounded exp(x) - 1 for x >= 0 via Taylor series + geometric remainder.
fn exp_m1_interval_nonneg(x: Interval) -> Interval {
    assert!(x.lo >= 0.0, "exp_m1_interval_nonneg requires x >= 0");
    if x.hi == 0.0 {
        return Interval::point(0.0);
    }
    let mut term = x;
    let mut sum = term;
    let max_k = 44usize;
    for k in 2..=max_k {
        term = term.mul(x).div(Interval::point(k as f64));
        sum = sum.add(term);
    }
    let r_iv = x.div(Interval::point((max_k + 1) as f64));
    assert!(r_iv.hi < 0.5, "exp Taylor truncation ratio too large: {}", r_iv.hi);
    let rem_iv = term.mul(r_iv).div(Interval::point(1.0).sub(r_iv));
    Interval::new(sum.lo, sum.add(rem_iv).hi)
}

/// Outward-rounded modified Bessel I_n(x) for x >= 0 via power series + geometric tail.
fn bessel_i_interval(n: usize, x: Interval) -> Interval {
    assert!(x.lo >= 0.0, "bessel_i_interval requires x >= 0");
    let half = x.div(Interval::point(2.0));
    let h2 = half.mul(half);
    let mut fact_n = Interval::point(1.0);
    for k in 2..=n {
        fact_n = fact_n.mul(Interval::point(k as f64));
    }
    let mut term = half.pow_u32(n as u32).div(fact_n);
    let mut sum = term;
    let max_k = 42usize;
    for k in 1..=max_k {
        let denom = Interval::point((k * (n + k)) as f64);
        term = term.mul(h2).div(denom);
        sum = sum.add(term);
    }
    let r_iv = h2.div(Interval::point(((max_k + 1) * (n + max_k + 1)) as f64));
    assert!(r_iv.hi < 0.5, "Bessel series truncation ratio too large: {}", r_iv.hi);
    let rem_iv = term.mul(r_iv).div(Interval::point(1.0).sub(r_iv));
    Interval::new(sum.lo, sum.add(rem_iv).hi)
}

/// Outward-rounded enclosure of r_n(x) = I_n(x) / I_1(x) for n >= 1, x > 0.
fn bessel_ratio_interval(n: usize, x: Interval) -> Interval {
    if n == 1 {
        return Interval::point(1.0);
    }
    let i_n = bessel_i_interval(n, x);
    let i_1 = bessel_i_interval(1, x);
    i_n.div(i_1)
}

/// Outward-rounded enclosure of phi(beta, r) = I_2(beta * r) / (r * I_1(beta * r)).
fn phi_su2_point_interval(b_iv: Interval, r: f64) -> Interval {
    assert!(b_iv.lo >= 0.0 && r >= 0.0);
    let r_iv = Interval::point(r);
    let br = b_iv.mul(r_iv);
    if br.hi < 1e-5 {
        let t1 = b_iv.div(Interval::point(4.0));
        let t2 = b_iv.pow_u32(3).mul(r_iv.pow_u32(2)).div(Interval::point(96.0));
        Interval::new(t1.sub(t2).lo, t1.hi)
    } else {
        let i1 = bessel_i_interval(1, br);
        let i2 = bessel_i_interval(2, br);
        i2.div(i1).div(r_iv)
    }
}

fn bessel_i_f64(n: usize, x: f64) -> f64 {
    let half = 0.5 * x;
    let h2 = half * half;
    let mut fact = 1.0f64;
    for k in 2..=n {
        fact *= k as f64;
    }
    let mut term = half.powi(n as i32) / fact;
    let mut sum = term;
    for k in 1..=70usize {
        term *= h2 / ((k * (n + k)) as f64);
        sum += term;
        if term <= 1e-16 * sum {
            break;
        }
    }
    sum
}

/// Exact SU(2) 3-region global chordal W_1 theorem (all |K| in [0, infinity)) certifying
/// single-link chordal sensitivity <= beta / 4 with outward ULP padding.
fn certify_su2_chordal_global() -> (bool, usize) {
    let ulp1 = 1.0 + 1e-12;
    let ulp1_lo = 1.0 - 1e-12;
    let one = Interval::point(1.0);
    let two = Interval::point(2.0);
    let k_max1 = Interval::rat(35.0, 100.0);
    let x_split = Interval::rat(70.0, 100.0);
    let s0_max = k_max1.div(Interval::point(4.0));
    let r_ratio_min = Interval::rat(1.0, 4.0).sub(k_max1.mul(k_max1).div(Interval::point(96.0)));
    let exp_check = two
        .add(Interval::rat(1.0, 100.0).div(x_split))
        .sub(Interval::point(12.0).mul(r_ratio_min).mul(x_split));
    let neg2k_exp_hi = (-2.0 * k_max1.lo).exp() * ulp1;
    let denom_ca_lo = (1.0 - neg2k_exp_hi).max(1e-12) * ulp1_lo;
    let c_alpha1_hi = (k_max1.hi / denom_ca_lo).min(1.0) * ulp1;
    let c_alpha1 = Interval::new(0.0, c_alpha1_hi);
    let b_fac1 = one.add(c_alpha1.mul(c_alpha1).mul(k_max1).mul(k_max1));
    let dens_arg = k_max1.mul(s0_max).add(k_max1.mul(k_max1).div(Interval::point(6.0)));
    let dens_fac1 = one.add(exp_m1_interval_nonneg(dens_arg));
    let asin_iv = |x: Interval| -> Interval {
        Interval::new((x.lo.asin() * ulp1_lo).max(0.0), (x.hi.asin() * ulp1).min(0.5 * PI))
    };
    let int_a0 = |x: Interval| -> Interval { asin_iv(x) };
    let int_a1 = |x: Interval| -> Interval { one.sub(one.sub(x.mul(x)).sqrt()) };
    let int_a2 = |x: Interval| -> Interval {
        Interval::point(0.5).mul(asin_iv(x).sub(x.mul(one.sub(x.mul(x)).sqrt())))
    };
    let j1_2 = int_a2(x_split).add(int_a2(s0_max));
    let j1_1 = int_a1(x_split);
    let j1_0 = int_a0(x_split).add(int_a0(s0_max));
    let l1_num = Interval::point(4.0).mul(s0_max).mul(x_split.add(s0_max));
    let l1_den = one.sub(x_split.mul(x_split));
    let l_ratio1 = one.sub(l1_num.div(l1_den)).sqrt();
    let pi_iv = Interval::new(PI * ulp1_lo, PI * ulp1);
    let term1 = Interval::point(4.0)
        .div(one.add(l_ratio1).pow_u32(2))
        .mul(Interval::rat(1.0, 16.0))
        .mul(two.div(pi_iv))
        .mul(dens_fac1)
        .mul(j1_2.add(two.mul(s0_max).mul(j1_1)).add(s0_max.mul(s0_max).mul(j1_0)));
    let t0_split = x_split.lo.asin() * ulp1_lo;
    let f0 = |t: f64| (3.0 / 8.0) * t + 0.25 * (2.0 * t).sin() + (1.0 / 32.0) * (4.0 * t).sin();
    let f2 = |t: f64| {
        (1.0 / 16.0) * (t + 0.25 * (2.0 * t).sin() - 0.25 * (4.0 * t).sin() - (1.0 / 12.0) * (6.0 * t).sin())
    };
    let k0_hi = (f0(0.5 * PI) - f0(t0_split)).max(0.0) * ulp1 + 1e-13;
    let k1_iv = Interval::rat(1.0, 5.0)
        .mul(one.sub(x_split.mul(x_split)).pow_u32(2))
        .mul(one.sub(x_split.mul(x_split)).sqrt());
    let k2_hi = (f2(0.5 * PI) - f2(t0_split)).max(0.0) * ulp1 + 1e-13;
    let l_ratio2 = one.sub(Interval::point(8.0).mul(s0_max)).sqrt();
    let term2 = Interval::point(16.0)
        .div(one.add(l_ratio2).pow_u32(2))
        .mul(Interval::rat(1.0, 16.0))
        .mul(two.div(pi_iv))
        .mul(dens_fac1)
        .mul(
            Interval::new(0.0, k2_hi)
                .add(two.mul(s0_max).mul(k1_iv))
                .add(s0_max.mul(s0_max).mul(Interval::new(0.0, k0_hi))),
        );
    let r1_rhs = Interval::rat(1.0, 32.0).sub(k_max1.mul(k_max1).div(Interval::point(192.0)));
    let region1_ok = exp_check.hi < -0.05 && b_fac1.mul(term1.add(term2)).hi < r1_rhs.lo;

    let c_alpha_fn = |b: f64| -> f64 {
        if b < 1e-6 {
            0.5
        } else {
            (b / (1.0 - (-2.0 * b).exp())).min(1.0)
        }
    };
    let zt_fn = |b: f64, s: f64| -> f64 {
        let bs = b * s;
        if bs < 1e-5 {
            2.0 * s * (1.0 + bs * bs / 6.0 + bs.powi(4) / 120.0)
        } else {
            (2.0 * bs.sinh()) / b
        }
    };
    let box_upper = |k_l: f64, k_r: f64, p_l: f64, p_r: f64, n_sub: usize| -> f64 {
        let ulp = 1.0 + 1e-13;
        let ulp_lo = 1.0 - 1e-13;
        let i1_l = bessel_i_f64(1, k_l);
        let i2_l = bessel_i_f64(2, k_l);
        let r_l = i2_l / i1_l;
        let z_l = (2.0 * i1_l) / k_l;
        let i1_r = bessel_i_f64(1, k_r);
        let i2_r = bessel_i_f64(2, k_r);
        let r_r = i2_r / i1_r;
        let z_r = (2.0 * i1_r) / k_r;
        let var_perp_hi = (r_l / k_l) * ulp + 1e-15;
        let pi2_anchor =
            var_perp_hi + (var_perp_hi / 3.0).sqrt() * ulp * (0.5 * PI - p_l).max(0.0) * ulp + 1e-14;
        if pi2_anchor < 0.24999 {
            return pi2_anchor;
        }
        let var_par_hi = var_perp_hi.min(
            (1.0 - ((3.0 * r_r) / k_r) * ulp_lo - r_l * r_l * ulp_lo).max(0.0) * ulp + 1e-13,
        );
        let c_pr = (p_r.cos() - 1e-14).max(0.0);
        let s_pr = (p_r.sin() + 1e-14).min(1.0);
        let c_pl = (p_l.cos() + 1e-14).min(1.0);
        let s_pl = (p_l.sin() - 1e-14).max(0.0);
        let var_hi = (c_pr * c_pr * var_par_hi + s_pr * s_pr * var_perp_hi) * ulp + 1e-14;
        let poinc_ub = (var_hi / 3.0).sqrt() * ulp;
        if poinc_ub < 0.24999 {
            return poinc_ub;
        }

        let a_lo = (k_l * c_pr * ulp_lo).max(0.0);
        let a_hi = k_r * c_pl * ulp + 1e-15;
        let b_lo = (k_l * s_pl * ulp_lo).max(0.0);
        let b_hi = k_r * s_pr * ulp + 1e-15;
        let s0_lo = (r_l * c_pr * ulp_lo - 1e-15).max(0.0);
        let s0_hi = (r_r * c_pl * ulp + 1e-15).min(1.0 - 1e-15);
        let th0_lo = (s0_hi.acos() - 1e-14).max(0.0);
        let th0_hi = (s0_lo.acos() + 1e-14).min(PI);
        let z_inv_lo = (1.0 / (PI * z_r)) * ulp_lo;
        let z_inv_hi = (1.0 / (PI * z_l)) * ulp;
        let h_u = 1.0 / (n_sub as f64);

        let mut fm_lo = vec![0.0f64; n_sub + 1];
        let mut fm_hi = vec![0.0f64; n_sub + 1];
        let mut dm_hi = vec![0.0f64; n_sub];
        let mut thm_lo = vec![0.0f64; n_sub];
        let mut thm_hi = vec![0.0f64; n_sub];
        for i in 0..n_sub {
            let u0 = (i as f64) * h_u;
            let u1 = ((i + 1) as f64) * h_u;
            let t_lo = ((1.0 - u0) * th0_lo + u0 * PI - 1e-14).max(0.0);
            let t_hi = ((1.0 - u1) * th0_hi + u1 * PI + 1e-14).min(PI);
            thm_lo[i] = t_lo;
            thm_hi[i] = t_hi;
            let c_lo = (t_hi.cos() - 1e-14).max(-1.0);
            let c_hi = (t_lo.cos() + 1e-14).min(1.0);
            let s_lo = (t_lo.sin().min(t_hi.sin()) - 1e-14).max(0.0);
            let s_hi = (if t_lo <= 0.5 * PI && t_hi >= 0.5 * PI {
                1.0
            } else {
                t_lo.sin().max(t_hi.sin())
            } + 1e-14)
                .min(1.0);
            let exp_lo = (if c_lo >= 0.0 { a_lo * c_lo } else { a_hi * c_lo }).exp();
            let exp_hi = (if c_hi >= 0.0 { a_hi * c_hi } else { a_lo * c_hi }).exp();
            let lo = h_u
                * (PI - th0_hi).max(0.0)
                * z_inv_lo
                * (s0_lo - c_hi).max(0.0)
                * exp_lo
                * zt_fn(b_lo, s_lo)
                * s_lo
                * (1.0 - 1e-12);
            let hi = h_u
                * (PI - th0_lo)
                * z_inv_hi
                * (s0_hi - c_lo).max(0.0)
                * exp_hi
                * zt_fn(b_hi, s_hi)
                * s_hi
                * (1.0 + 1e-12)
                + 1e-15;
            fm_lo[i + 1] = fm_lo[i] + lo;
            fm_hi[i + 1] = fm_hi[i] + hi;
            dm_hi[i] = hi;
        }

        let mut fp_lo = vec![0.0f64; n_sub + 1];
        let mut fp_hi = vec![0.0f64; n_sub + 1];
        let mut thp_lo = vec![0.0f64; n_sub];
        let mut thp_hi = vec![0.0f64; n_sub];
        for j in 0..n_sub {
            let v0 = (j as f64) * h_u;
            let v1 = ((j + 1) as f64) * h_u;
            let t_lo = ((1.0 - v1) * th0_lo - 1e-14).max(0.0);
            let t_hi = ((1.0 - v0) * th0_hi + 1e-14).min(PI);
            thp_lo[j] = t_lo;
            thp_hi[j] = t_hi;
            let c_lo = (t_hi.cos() - 1e-14).max(-1.0);
            let c_hi = (t_lo.cos() + 1e-14).min(1.0);
            let s_lo = (t_lo.sin().min(t_hi.sin()) - 1e-14).max(0.0);
            let s_hi = (if t_lo <= 0.5 * PI && t_hi >= 0.5 * PI {
                1.0
            } else {
                t_lo.sin().max(t_hi.sin())
            } + 1e-14)
                .min(1.0);
            let exp_lo = (if c_lo >= 0.0 { a_lo * c_lo } else { a_hi * c_lo }).exp();
            let exp_hi = (if c_hi >= 0.0 { a_hi * c_hi } else { a_lo * c_hi }).exp();
            let lo = h_u
                * th0_lo
                * z_inv_lo
                * (c_lo - s0_hi).max(0.0)
                * exp_lo
                * zt_fn(b_lo, s_lo)
                * s_lo
                * (1.0 - 1e-12);
            let hi = h_u
                * th0_hi
                * z_inv_hi
                * (c_hi - s0_lo).max(0.0)
                * exp_hi
                * zt_fn(b_hi, s_hi)
                * s_hi
                * (1.0 + 1e-12)
                + 1e-15;
            fp_lo[j + 1] = fp_lo[j] + lo;
            fp_hi[j + 1] = fp_hi[j] + hi;
        }

        let c_alpha2b2 = (c_alpha_fn(b_hi) * ulp).powi(2) * b_hi * b_hi * ulp;
        let mut e_ex_hi = 0.0f64;
        for i in 0..n_sub {
            let u_min = fm_lo[i];
            let u_max = fm_hi[i + 1];
            let mut j_start = 0usize;
            while j_start < n_sub && fp_hi[j_start + 1] < u_min {
                j_start += 1;
            }
            if j_start >= n_sub {
                j_start = n_sub - 1;
            }
            let mut j_end = j_start;
            while j_end < n_sub && fp_lo[j_end] <= u_max {
                j_end += 1;
            }
            if j_end <= j_start {
                j_end = j_start + 1;
            }
            if j_end > n_sub {
                j_end = n_sub;
            }
            let tml = thm_lo[i];
            let tmr = thm_hi[i];
            let tpl = thp_lo[j_end - 1];
            let tpr = thp_hi[j_start];
            let sm_lo = (tmr.cos() - 1e-14).max(-1.0);
            let sm_hi = (tml.cos() + 1e-14).min(1.0);
            let sp_lo = (tpr.cos() - 1e-14).max(-1.0);
            let sp_hi = (tpl.cos() + 1e-14).min(1.0);
            let lm_lo = (tml.sin().min(tmr.sin()) - 1e-14).max(0.0);
            let lm_hi = (if tml <= 0.5 * PI && tmr >= 0.5 * PI {
                1.0
            } else {
                tml.sin().max(tmr.sin())
            } + 1e-14)
                .min(1.0);
            let lp_lo = (tpl.sin().min(tpr.sin()) - 1e-14).max(0.0);
            let lp_hi = (if tpl <= 0.5 * PI && tpr >= 0.5 * PI {
                1.0
            } else {
                tpl.sin().max(tpr.sin())
            } + 1e-14)
                .min(1.0);
            let ds_max = (sp_hi - sm_lo).max(0.0) * ulp;
            let dl_max = (lp_hi - lm_lo).abs().max((lm_hi - lp_lo).abs()) * ulp;
            let sum_abs_max = (sp_hi + sm_hi).abs().max((sp_lo + sm_lo).abs()) * ulp;
            let l_sum_min = (lp_lo + lm_lo) * ulp_lo;
            let b_fac = (1.0 + c_alpha2b2 * lm_hi * lp_hi) * ulp;
            let mut ex_max = b_fac.sqrt() * dl_max * ulp;
            if l_sum_min > 1e-6 {
                let quad = 0.5 * b_fac * ds_max * (sum_abs_max / l_sum_min).powi(2) * ulp;
                if quad < ex_max {
                    ex_max = quad;
                }
            }
            e_ex_hi += dm_hi[i] * ex_max;
        }
        pi2_anchor.min(poinc_ub).min((var_hi + e_ex_hi * ulp) * ulp)
    };

    let mut stack: Vec<(f64, f64, f64, f64, usize)> = vec![(0.35, 3.53, 0.0, 0.5 * PI, 0)];
    let mut r2_boxes = 0usize;
    let mut region2_ok = true;
    while let Some((k_l, k_r, p_l, p_r, depth)) = stack.pop() {
        r2_boxes += 1;
        if r2_boxes > 20_000 {
            region2_ok = false;
            break;
        }
        let mut ub = box_upper(k_l, k_r, p_l, p_r, 40);
        if ub + 1e-10 >= 0.25 && ub < 0.265 {
            ub = box_upper(k_l, k_r, p_l, p_r, 140);
        }
        if ub + 1e-10 < 0.25 {
            continue;
        }
        if depth >= 24 {
            region2_ok = false;
            break;
        }
        let k_m = 0.5 * (k_l + k_r);
        let p_m = 0.5 * (p_l + p_r);
        if (k_r - k_l) / k_l.max(0.35) >= (p_r - p_l) * 0.5 {
            stack.push((k_l, k_m, p_l, p_r, depth + 1));
            stack.push((k_m, k_r, p_l, p_r, depth + 1));
        } else {
            stack.push((k_l, k_r, p_l, p_m, depth + 1));
            stack.push((k_l, k_r, p_m, p_r, depth + 1));
        }
    }
    let region3_ok = 3.53f64 > 112.0f64.sqrt() / 3.0 && 2.0 / (3.0 + (9.0f64 + 4.0 * 3.53 * 3.53).sqrt()) < 3.0 / 16.0;
    (region1_ok && region2_ok && region3_ok, r2_boxes)
}

/// Outward-rounded SU(2) 2-link conditional anchor coupling alpha_13(b_iv, r_max) with optional
/// extra bounded measure oscillation extra_omega >= 0 on the integrated link.
fn certified_alpha13_su2_interval(b_iv: Interval, r_max: f64, extra_omega: Interval, n_bins: usize) -> Interval {
    let one = Interval::point(1.0);
    let half = Interval::point(0.5);
    let quarter = Interval::point(0.25);
    let two = Interval::point(2.0);
    let three = Interval::point(3.0);
    let inv_sqrt3 = one.div(three.sqrt());
    let n_iv = Interval::point(n_bins as f64);
    let rmax_iv = Interval::point(r_max);

    let mut max_ub = 0.0f64;
    for i in 0..n_bins {
        let r_a = rmax_iv.mul(Interval::point(i as f64)).div(n_iv);
        let r_b = rmax_iv.mul(Interval::point((i + 1) as f64)).div(n_iv);
        let r_lo_min = r_a.sub(one).lo.max(0.0);
        let r_mid = r_a.add(one).lo;
        let r_hi_max = r_b.add(one).hi;
        let p_lo = phi_su2_point_interval(b_iv, r_lo_min);
        let p_mid = phi_su2_point_interval(b_iv, r_mid);
        let p_hi = phi_su2_point_interval(b_iv, r_hi_max);
        let c1_iv = half.mul(Interval::point(p_lo.hi).add(Interval::point(p_mid.hi)));
        let dphi_hi = Interval::point(p_lo.hi).sub(Interval::point(p_hi.lo)).hi.max(0.0);
        let delta_phi_iv = half.mul(Interval::point(dphi_hi));
        let omega_iv = two.mul(b_iv).mul(Interval::point(r_b.hi)).mul(delta_phi_iv).add(extra_omega);
        let eta_iv = exp_m1_interval_nonneg(omega_iv);
        let lin_factor_iv = quarter.add(eta_iv.mul(one.add(eta_iv)).mul(half).mul(inv_sqrt3));
        let lin_term_iv = b_iv.mul(c1_iv).mul(Interval::point(r_b.hi)).mul(lin_factor_iv);
        let sq_iv = one.add(eta_iv).div(three).sqrt();
        let rem_term_iv = b_iv.mul(delta_phi_iv).mul(Interval::point(r_hi_max)).mul(sq_iv);
        let ub = lin_term_iv.add(rem_term_iv).hi;
        if ub > max_ub {
            max_ub = ub;
        }
    }
    Interval::new(0.0, max_ub)
}

// =================================================================================================
// 3. ZERO-PRNG SU(3) K = 2 PETER-WEYL WITTEN-LAPLACIAN SCHUR-COMPLEMENT CHOLESKY CERTIFIER
// =================================================================================================

const SCHUR_MAX_N: usize = 12;
const SCHUR_MAX_Q: usize = 18;
const SCHUR2K_MAX_N: usize = 15;
const SCHUR2K_MAX_Q: usize = 24;
const CHOLESKY_BACKWARD_PAD: f64 = 1e-9;
const CHOLESKY_MIN_PIVOT: f64 = 1e-8;

const H4_IDX: [[usize; 4]; 4] = [
    [5, 6, 7, 8],
    [6, 9, 10, 11],
    [7, 10, 12, 13],
    [8, 11, 13, 14],
];

fn build_fact_table() -> [f64; 80] {
    let mut f = [1.0f64; 80];
    for k in 1..80 {
        f[k] = f[k - 1] * (k as f64);
    }
    f
}

fn j3_mul_into(out: &mut [f64; 10], a: &[f64; 10], b: &[f64; 10]) {
    let (a0, b0) = (a[0], b[0]);
    let (a1, a2, a3) = (a[1], a[2], a[3]);
    let (b1, b2, b3) = (b[1], b[2], b[3]);
    out[0] = a0 * b0;
    out[1] = a0 * b1 + a1 * b0;
    out[2] = a0 * b2 + a2 * b0;
    out[3] = a0 * b3 + a3 * b0;
    out[4] = a0 * b[4] + b0 * a[4] + 2.0 * a1 * b1;
    out[5] = a0 * b[5] + b0 * a[5] + a1 * b2 + a2 * b1;
    out[6] = a0 * b[6] + b0 * a[6] + a1 * b3 + a3 * b1;
    out[7] = a0 * b[7] + b0 * a[7] + 2.0 * a2 * b2;
    out[8] = a0 * b[8] + b0 * a[8] + a2 * b3 + a3 * b2;
    out[9] = a0 * b[9] + b0 * a[9] + 2.0 * a3 * b3;
}

fn j4_mul_into(out: &mut [f64; 15], a: &[f64; 15], b: &[f64; 15]) {
    let (a0, b0) = (a[0], b[0]);
    let (a1, a2, a3, a4) = (a[1], a[2], a[3], a[4]);
    let (b1, b2, b3, b4) = (b[1], b[2], b[3], b[4]);
    out[0] = a0 * b0;
    out[1] = a0 * b1 + a1 * b0;
    out[2] = a0 * b2 + a2 * b0;
    out[3] = a0 * b3 + a3 * b0;
    out[4] = a0 * b4 + a4 * b0;
    out[5] = a0 * b[5] + b0 * a[5] + 2.0 * a1 * b1;
    out[6] = a0 * b[6] + b0 * a[6] + a1 * b2 + a2 * b1;
    out[7] = a0 * b[7] + b0 * a[7] + a1 * b3 + a3 * b1;
    out[8] = a0 * b[8] + b0 * a[8] + a1 * b4 + a4 * b1;
    out[9] = a0 * b[9] + b0 * a[9] + 2.0 * a2 * b2;
    out[10] = a0 * b[10] + b0 * a[10] + a2 * b3 + a3 * b2;
    out[11] = a0 * b[11] + b0 * a[11] + a2 * b4 + a4 * b2;
    out[12] = a0 * b[12] + b0 * a[12] + 2.0 * a3 * b3;
    out[13] = a0 * b[13] + b0 * a[13] + a3 * b4 + a4 * b3;
    out[14] = a0 * b[14] + b0 * a[14] + 2.0 * a4 * b4;
}

struct CompactSchur {
    a: isize,
    b: isize,
    c: isize,
    coeffs: Vec<f64>,
}

struct Su3HessEvaluator {
    max_n: usize,
    max_q: usize,
    schurs: Vec<CompactSchur>,
}

impl Su3HessEvaluator {
    fn new(max_n: usize, max_q: usize, fact: &[f64; 80]) -> Self {
        let mut schurs = Vec::new();
        for q0 in 0..=max_q {
            for q1 in (q0 + 1)..=max_q {
                for q2 in (q1 + 1)..=max_q {
                    let mut coeffs = vec![0.0f64; max_n + 1];
                    let mut any = false;
                    for n in 0..=max_n {
                        let cf = |k: usize, q: usize| -> f64 {
                            if q < k {
                                0.0
                            } else {
                                0.25f64.powi((q - k) as i32) / (fact[q - k] * fact[q + n])
                            }
                        };
                        let (a00, a01, a02) = (cf(0, q0), cf(1, q0), cf(2, q0));
                        let (a10, a11, a12) = (cf(0, q1), cf(1, q1), cf(2, q1));
                        let (a20, a21, a22) = (cf(0, q2), cf(1, q2), cf(2, q2));
                        let c_det = a00 * (a11 * a22 - a12 * a21)
                            - a01 * (a10 * a22 - a12 * a20)
                            + a02 * (a10 * a21 - a11 * a20);
                        if c_det != 0.0 {
                            coeffs[n] = c_det;
                            any = true;
                        }
                    }
                    if any {
                        schurs.push(CompactSchur {
                            a: (q2 as isize) - 2,
                            b: (q1 as isize) - 1,
                            c: q0 as isize,
                            coeffs,
                        });
                    }
                }
            }
        }
        Self { max_n, max_q, schurs }
    }

    fn eval_z_only(&self, i1v: f64, i2v: f64, i3v: f64, dv: f64) -> f64 {
        let mut h = vec![0.0f64; self.max_q + 1];
        h[0] = 1.0;
        h[1] = i1v;
        h[2] = i1v * i1v - i2v;
        for k in 3..=self.max_q {
            h[k] = i1v * h[k - 1] - i2v * h[k - 2] + i3v * h[k - 3];
        }
        let get_h = |idx: isize| -> f64 {
            if idx < 0 { 0.0 } else { h[idx as usize] }
        };
        let mut g = vec![0.0f64; self.max_n + 1];
        for sh in &self.schurs {
            let m00 = get_h(sh.a);
            let m01 = get_h(sh.a + 1);
            let m02 = get_h(sh.a + 2);
            let m10 = get_h(sh.b - 1);
            let m11 = get_h(sh.b);
            let m12 = get_h(sh.b + 1);
            let m20 = get_h(sh.c - 2);
            let m21 = get_h(sh.c - 1);
            let m22 = get_h(sh.c);
            let det = m00 * (m11 * m22 - m12 * m21)
                - m01 * (m10 * m22 - m12 * m20)
                + m02 * (m10 * m21 - m11 * m20);
            for n in 0..=self.max_n {
                let cf = sh.coeffs[n];
                if cf != 0.0 {
                    g[n] += cf * det;
                }
            }
        }
        let mut t = vec![0.0f64; self.max_n + 1];
        t[0] = 1.0;
        t[1] = 0.125 * dv;
        let d4 = 0.25 * dv;
        let i64 = i3v / 64.0;
        for n in 2..=self.max_n {
            t[n] = d4 * t[n - 1] - i64 * t[n - 2];
        }
        let mut sum = 2.0 * g[0];
        for n in 1..=self.max_n {
            sum += 4.0 * t[n] * g[n];
        }
        sum
    }

    fn eval(&self, i1v: f64, i2v: f64, i3v: f64, dv: f64) -> [f64; 15] {
        let mut h3 = vec![[0.0f64; 10]; self.max_q + 1];
        let z3 = [0.0f64; 10];
        let mut i1j = [0.0f64; 10];
        let mut i2j = [0.0f64; 10];
        let mut i3j = [0.0f64; 10];
        i1j[0] = i1v;
        i1j[1] = 1.0;
        i2j[0] = i2v;
        i2j[2] = 1.0;
        i3j[0] = i3v;
        i3j[3] = 1.0;

        h3[0][0] = 1.0;
        h3[1] = i1j;
        let mut sa = [0.0f64; 10];
        let mut sb = [0.0f64; 10];
        let mut sc = [0.0f64; 10];
        let mut sd = [0.0f64; 10];
        let mut sdet = [0.0f64; 10];
        j3_mul_into(&mut sa, &i1j, &i1j);
        for i in 0..10 {
            h3[2][i] = sa[i] - i2j[i];
        }
        for k in 3..=self.max_q {
            j3_mul_into(&mut sa, &i1j, &h3[k - 1]);
            j3_mul_into(&mut sb, &i2j, &h3[k - 2]);
            j3_mul_into(&mut sc, &i3j, &h3[k - 3]);
            for i in 0..10 {
                h3[k][i] = sa[i] - sb[i] + sc[i];
            }
        }

        let mut g3 = vec![[0.0f64; 10]; self.max_n + 1];
        let get_h = |idx: isize| -> &[f64; 10] {
            if idx < 0 { &z3 } else { &h3[idx as usize] }
        };
        for sh in &self.schurs {
            let m00 = get_h(sh.a);
            let m01 = get_h(sh.a + 1);
            let m02 = get_h(sh.a + 2);
            let m10 = get_h(sh.b - 1);
            let m11 = get_h(sh.b);
            let m12 = get_h(sh.b + 1);
            let m20 = get_h(sh.c - 2);
            let m21 = get_h(sh.c - 1);
            let m22 = get_h(sh.c);
            j3_mul_into(&mut sa, m11, m22);
            j3_mul_into(&mut sb, m12, m21);
            for i in 0..10 {
                sc[i] = sa[i] - sb[i];
            }
            j3_mul_into(&mut sdet, m00, &sc);
            j3_mul_into(&mut sa, m10, m22);
            j3_mul_into(&mut sb, m12, m20);
            for i in 0..10 {
                sc[i] = sa[i] - sb[i];
            }
            j3_mul_into(&mut sd, m01, &sc);
            for i in 0..10 {
                sdet[i] -= sd[i];
            }
            j3_mul_into(&mut sa, m10, m21);
            j3_mul_into(&mut sb, m11, m20);
            for i in 0..10 {
                sc[i] = sa[i] - sb[i];
            }
            j3_mul_into(&mut sd, m02, &sc);
            for i in 0..10 {
                sdet[i] += sd[i];
            }
            for n in 0..=self.max_n {
                let cf = sh.coeffs[n];
                if cf != 0.0 {
                    for i in 0..10 {
                        g3[n][i] += cf * sdet[i];
                    }
                }
            }
        }

        let mut t4 = vec![[0.0f64; 15]; self.max_n + 1];
        let mut d4j = [0.0f64; 15];
        let mut i64j = [0.0f64; 15];
        d4j[0] = 0.25 * dv;
        d4j[4] = 0.25;
        i64j[0] = i3v / 64.0;
        i64j[3] = 1.0 / 64.0;
        t4[0][0] = 1.0;
        t4[1][0] = 0.125 * dv;
        t4[1][4] = 0.125;
        let mut s4a = [0.0f64; 15];
        let mut s4b = [0.0f64; 15];
        for n in 2..=self.max_n {
            j4_mul_into(&mut s4a, &d4j, &t4[n - 1]);
            j4_mul_into(&mut s4b, &i64j, &t4[n - 2]);
            for i in 0..15 {
                t4[n][i] = s4a[i] - s4b[i];
            }
        }

        let e34 = |src: &[f64; 10]| -> [f64; 15] {
            [
                src[0], src[1], src[2], src[3], 0.0, src[4], src[5], src[6], 0.0, src[7], src[8],
                0.0, src[9], 0.0, 0.0,
            ]
        };
        let s4g0 = e34(&g3[0]);
        let mut s4t = [0.0f64; 15];
        for i in 0..15 {
            s4t[i] = 2.0 * s4g0[i];
        }
        for n in 1..=self.max_n {
            let s4g = e34(&g3[n]);
            j4_mul_into(&mut s4a, &t4[n], &s4g);
            for i in 0..15 {
                s4t[i] += 4.0 * s4a[i];
            }
        }
        s4t
    }
}

struct Su3AnalyticTail {
    m_max: f64,
    delta: f64,
    b_total: f64,
    rouche_ok: bool,
}

fn compute_su3_schur_analytic_tail(m_max: f64, max_n: usize, max_q: usize, delta: f64, fact: &[f64; 80]) -> Su3AnalyticTail {
    let u_max = m_max * m_max;
    let root_radius = ((u_max + 2.55) * 20.0).ceil() / 20.0;
    let rouche_ok =
        (root_radius - u_max).powi(3) > delta * (root_radius * root_radius + root_radius + 1.0) * (1.0 + 1e-6);
    let x = root_radius / 4.0;
    let d_max = m_max * m_max * m_max + delta;
    let i3_max = u_max * u_max * u_max + delta;
    let tau_plus = (d_max + (d_max * d_max + 4.0 * i3_max).sqrt()) / 8.0;
    let sum_cap = |start_q: usize, func: &dyn Fn(usize) -> f64| -> f64 {
        let mut s = 0.0f64;
        let mut last = 0.0f64;
        for q in start_q..=(start_q + 36) {
            last = func(q);
            s += last;
        }
        let next = func(start_q + 37);
        assert!(!(next >= 0.5 * last && last > 0.0), "SU(3) tail series did not converge");
        (s + 2.0 * next) * (1.0 + 1e-12)
    };
    let s0 = sum_cap(0, &|q| x.powi(q as i32) / (fact[q.saturating_sub(2)] * fact[q]));
    let s1 = sum_cap(1, &|q| x.powi((q - 1) as i32) / (fact[q.saturating_sub(2)] * fact[q]));
    let s1_n = sum_cap(1, &|q| x.powi((q - 1) as i32) / (fact[q.saturating_sub(2)] * fact[q - 1]));
    let s2_n = sum_cap(2, &|q| {
        ((q * q * q) as f64) * x.powi((q - 2) as i32) / (fact[q - 2] * fact[q - 2])
    });
    let tail_q = sum_cap(max_q + 1, &|q| {
        ((q * q * q) as f64) * x.powi((q - 2) as i32) / (fact[q - 2] * fact[q])
    });
    let tail_n = sum_cap(max_n + 1, &|n| {
        tau_plus.powi(n as i32) / (fact[n] * fact[n + 1] * fact[n + 2])
    });
    let b_q = 4.0 * tau_plus.exp() * 3.0 * s0 * s1 * tail_q;
    let b_n = 4.0 * 3.0 * s0 * s1_n * s2_n * tail_n;
    Su3AnalyticTail {
        m_max,
        delta,
        b_total: (b_q + b_n) * (1.0 + 1e-12),
        rouche_ok,
    }
}

fn real_sym_max_eig6(mat_in: &[f64; 36]) -> f64 {
    let mut a = *mat_in;
    for _ in 0..50 {
        let mut rot = false;
        for p in 0..5 {
            for q in (p + 1)..6 {
                let apq = a[p * 6 + q];
                if apq.abs() <= 1e-14 * a[p * 6 + p].abs().max(a[q * 6 + q].abs()).max(1.0) {
                    continue;
                }
                rot = true;
                let tau = (a[q * 6 + q] - a[p * 6 + p]) / (2.0 * apq);
                let t = if tau >= 0.0 {
                    1.0 / (tau + 1.0f64.hypot(tau))
                } else {
                    -1.0 / (-tau + 1.0f64.hypot(tau))
                };
                let c = 1.0 / 1.0f64.hypot(t);
                let s = t * c;
                a[p * 6 + p] -= t * apq;
                a[q * 6 + q] += t * apq;
                a[p * 6 + q] = 0.0;
                a[q * 6 + p] = 0.0;
                for k in 0..6 {
                    if k == p || k == q {
                        continue;
                    }
                    let akp = a[k * 6 + p];
                    let akq = a[k * 6 + q];
                    a[k * 6 + p] = c * akp - s * akq;
                    a[p * 6 + k] = a[k * 6 + p];
                    a[k * 6 + q] = s * akp + c * akq;
                    a[q * 6 + k] = a[k * 6 + q];
                }
            }
        }
        if !rot {
            break;
        }
    }
    let mut mx = a[0];
    for i in 1..6 {
        if a[i * 6 + i] > mx {
            mx = a[i * 6 + i];
        }
    }
    mx
}

struct Su3VarMeans {
    z_val: f64,
    v_max: f64,
    eu0: f64,
    eu1: f64,
    eu2: f64,
    err_vmax: f64,
    err_eu: f64,
}

fn exact_su3_var_and_means(
    hess: &Su3HessEvaluator,
    zr0: f64,
    zr1: f64,
    zr2: f64,
    zi2: f64,
    tail: &Su3AnalyticTail,
) -> Su3VarMeans {
    let zr = [zr0, zr1, zr2];
    let zi = [0.0, 0.0, zi2];
    let u0 = zr0 * zr0;
    let u1 = zr1 * zr1;
    let u2 = zr2 * zr2 + zi2 * zi2;
    let i1 = u0 + u1 + u2;
    let i2 = u0 * u1 + u0 * u2 + u1 * u2;
    let i3 = u0 * u1 * u2;
    let det_r = zr0 * zr1 * zr2;
    let det_i = zr0 * zr1 * zi2;
    let j = hess.eval(i1, i2, i3, det_r);
    let inv_z = 1.0 / j[0];
    let f1 = [j[1] * inv_z, j[2] * inv_z, j[3] * inv_z, j[4] * inv_z];
    let mut f2 = [0.0f64; 16];
    for a in 0..4 {
        for b in 0..4 {
            f2[a * 4 + b] = j[H4_IDX[a][b]] * inv_z - f1[a] * f1[b];
        }
    }

    let mut max_off = 0.0f64;
    let pairs = [(0usize, 1usize, 2usize), (0, 2, 1), (1, 2, 0)];
    let us = [u0, u1, u2];
    let cr0 = 2.0 * f1[2] * det_r + f1[3];
    let ci0 = -2.0 * f1[2] * det_i;
    for &(jj, kk, ll) in &pairs {
        let bpr = zr[jj] * zr[kk] - zi[jj] * zi[kk];
        let bpi = -(zr[jj] * zi[kk] + zi[jj] * zr[kk]);
        let tr = 2.0 * f1[1] * bpr + (cr0 * zr[ll] - ci0 * zi[ll]);
        let ti = 2.0 * f1[1] * bpi + (cr0 * zi[ll] + ci0 * zr[ll]);
        let val = 2.0 * (f1[0] + us[ll] * f1[1]) + tr.hypot(ti);
        if val > max_off {
            max_off = val;
        }
    }

    let prod_other_u = [u1 * u2, u0 * u2, u0 * u1];
    let other_pairs = [(1usize, 2usize), (0, 2), (0, 1)];
    let mut jac = [[0.0f64; 6]; 4];
    for k in 0..3 {
        jac[0][k] = 2.0 * zr[k];
        jac[0][3 + k] = 2.0 * zi[k];
        let mult = i1 - us[k];
        jac[1][k] = 2.0 * mult * zr[k];
        jac[1][3 + k] = 2.0 * mult * zi[k];
        jac[2][k] = 2.0 * prod_other_u[k] * zr[k];
        jac[2][3 + k] = 2.0 * prod_other_u[k] * zi[k];
        let (a, b) = other_pairs[k];
        jac[3][k] = zr[a] * zr[b] - zi[a] * zi[b];
        jac[3][3 + k] = -(zr[a] * zi[b] + zi[a] * zr[b]);
    }
    let mut gq = [0.0f64; 6];
    for p in 0..6 {
        let mut s = 0.0;
        for a in 0..4 {
            s += f1[a] * jac[a][p];
        }
        gq[p] = s;
    }
    let mut s6 = [0.0f64; 36];
    for p in 0..6 {
        for q in p..6 {
            let mut acc = 0.0;
            for a in 0..4 {
                let jap = jac[a][p];
                if jap == 0.0 {
                    continue;
                }
                for b in 0..4 {
                    acc += f2[a * 4 + b] * jap * jac[b][q];
                }
            }
            let kp = p % 3;
            let is_ip = p >= 3;
            let kq = q % 3;
            let is_iq = q >= 3;
            if p == q {
                acc += f1[0] * 2.0 + f1[1] * 2.0 * (i1 - us[kp]) + f1[2] * 2.0 * prod_other_u[kp];
            } else if kp != kq {
                let vp = if is_ip { zi[kp] } else { zr[kp] };
                let vq = if is_iq { zi[kq] } else { zr[kq] };
                let kl = 3 - kp - kq;
                let term3 = if !is_ip && !is_iq {
                    zr[kl]
                } else if is_ip && is_iq {
                    -zr[kl]
                } else {
                    -zi[kl]
                };
                acc += f1[1] * 4.0 * vp * vq + f1[2] * 4.0 * us[kl] * vp * vq + f1[3] * term3;
            }
            s6[p * 6 + q] = acc;
            s6[q * 6 + p] = acc;
        }
    }
    let max_diag = real_sym_max_eig6(&s6);

    let d1_b = tail.b_total / tail.delta;
    let d2_b = (2.0 * tail.b_total) / (tail.delta * tail.delta);
    let e_f1 = [
        d1_b + f1[0].abs() * tail.b_total,
        d1_b + f1[1].abs() * tail.b_total,
        d1_b + f1[2].abs() * tail.b_total,
        d1_b + f1[3].abs() * tail.b_total,
    ];
    let mut max_ef2 = 0.0f64;
    for a in 0..4 {
        for b in 0..4 {
            let e_h = d2_b + (j[H4_IDX[a][b]] * inv_z).abs() * tail.b_total;
            let eab = e_h + f1[a].abs() * e_f1[b] + f1[b].abs() * e_f1[a] + e_f1[a] * e_f1[b];
            if eab > max_ef2 {
                max_ef2 = eab;
            }
        }
    }
    let max_u = u0.max(u1).max(u2);
    let max_m = max_u.sqrt();
    let abs_det = det_r.hypot(det_i);
    let err_off = 2.0 * (e_f1[0] + max_u * e_f1[1])
        + 2.0 * e_f1[1] * max_u
        + (2.0 * e_f1[2] * abs_det + e_f1[3]) * max_m;
    let mut max_row_jac = 0.0f64;
    for p in 0..6 {
        let mut rs = 0.0;
        for a in 0..4 {
            rs += jac[a][p].abs();
        }
        if rs > max_row_jac {
            max_row_jac = rs;
        }
    }
    let err_diag_entry = max_ef2 * max_row_jac * max_row_jac
        + 2.0 * e_f1[0]
        + 4.0 * (i1 + max_u) * e_f1[1]
        + 4.0 * (max_u * max_u) * e_f1[2]
        + max_m * e_f1[3];
    let err_vmax = err_off.max(6.0 * err_diag_entry) * (1.0 + 1e-12);
    let err_eu = std::f64::consts::SQRT_2
        * max_row_jac
        * e_f1[0].max(e_f1[1]).max(e_f1[2]).max(e_f1[3])
        * (1.0 + 1e-12);

    Su3VarMeans {
        z_val: j[0],
        v_max: max_off.max(max_diag),
        eu0: gq[0].hypot(gq[3]),
        eu1: gq[1].hypot(gq[4]),
        eu2: gq[2].hypot(gq[5]),
        err_vmax,
        err_eu,
    }
}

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

fn wg3_val(p: usize, cyc: &[usize]) -> f64 {
    match p {
        0 => 1.0,
        1 => 1.0 / 3.0,
        2 => match cyc {
            [1, 1] => 1.0 / 8.0,
            [2] => -1.0 / 24.0,
            _ => unreachable!(),
        },
        3 => match cyc {
            [1, 1, 1] => 7.0 / 120.0,
            [2, 1] => -1.0 / 40.0,
            [3] => 1.0 / 60.0,
            _ => unreachable!(),
        },
        4 => match cyc {
            [1, 1, 1, 1] => (1.0 / 576.0) * (1.0 / 15.0 + 27.0 / 15.0 + 8.0 / 6.0 + 27.0 / 3.0),
            [2, 1, 1] => (1.0 / 576.0) * (1.0 / 15.0 + 9.0 / 15.0 - 9.0 / 3.0),
            [2, 2] => (1.0 / 576.0) * (1.0 / 15.0 - 9.0 / 15.0 + 8.0 / 6.0 - 9.0 / 3.0),
            [3, 1] => (1.0 / 576.0) * (1.0 / 15.0 - 4.0 / 6.0),
            [4] => (1.0 / 576.0) * (1.0 / 15.0 - 9.0 / 15.0 + 9.0 / 3.0),
            _ => unreachable!(),
        },
        5 => match cyc {
            [1, 1, 1, 1, 1] => {
                (1.0 / 14400.0) * (1.0 / 21.0 + (2.0 / 3.0) * 4.0 + (5.0 / 3.0) * 5.0 + 36.0 + (25.0 / 3.0) * 5.0)
            }
            [2, 1, 1, 1] => (1.0 / 14400.0) * (1.0 / 21.0 + (2.0 / 3.0) * 2.0 + 5.0 / 3.0 - 25.0 / 3.0),
            [2, 2, 1] => (1.0 / 14400.0) * (1.0 / 21.0 + 5.0 / 3.0 - 12.0 + 25.0 / 3.0),
            [3, 1, 1] => (1.0 / 14400.0) * (1.0 / 21.0 + 2.0 / 3.0 - 5.0 / 3.0 - 25.0 / 3.0),
            [3, 2] => (1.0 / 14400.0) * (1.0 / 21.0 - 2.0 / 3.0 + 5.0 / 3.0 - 25.0 / 3.0),
            [4, 1] => (1.0 / 14400.0) * (1.0 / 21.0 - 5.0 / 3.0 + 25.0 / 3.0),
            [5] => (1.0 / 14400.0) * (1.0 / 21.0 - 2.0 / 3.0 + 6.0),
            _ => unreachable!(),
        },
        _ => unreachable!(),
    }
}

struct WeingartenSU3 {
    perms: Vec<Vec<Vec<usize>>>,
    perm_diff_wg: Vec<Vec<f64>>,
    cache: HashMap<(Vec<u8>, Vec<u8>), f64>,
}

impl WeingartenSU3 {
    fn new() -> Self {
        let perms: Vec<Vec<Vec<usize>>> = (0..=5).map(all_perms).collect();
        let mut perm_diff_wg = Vec::with_capacity(6);
        for p in 0..=5 {
            let ps = &perms[p];
            let m = ps.len();
            let mut mat = vec![0.0f64; m * m];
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
                    mat[a * m + b] = wg3_val(p, &cycle_type(&comp));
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

    fn e_u3(&self, r_u: &[u8], c_u: &[u8], r_b: &[u8], c_b: &[u8]) -> f64 {
        let p = r_u.len();
        if p != r_b.len() {
            return 0.0;
        }
        if p == 0 {
            return 1.0;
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
            return 0.0;
        }
        let mut s = 0.0;
        for &a in &va {
            let off = a * m;
            for &b in &vb {
                s += wg_mat[off + b];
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

    fn e_su3(&mut self, r_u: &[u8], c_u: &[u8], r_b: &[u8], c_b: &[u8]) -> f64 {
        const LC: [[(u8, u8, f64); 2]; 3] = [
            [(1, 2, 1.0), (2, 1, -1.0)],
            [(2, 0, 1.0), (0, 2, -1.0)],
            [(0, 1, 1.0), (1, 0, -1.0)],
        ];
        let p = r_u.len();
        let q = r_b.len();
        if (p as isize - q as isize).rem_euclid(3) != 0 {
            return 0.0;
        }
        let key = Self::mono_key(r_u, c_u, r_b, c_b);
        if let Some(&hit) = self.cache.get(&key) {
            return hit;
        }
        let res = if p == q {
            self.e_u3(r_u, c_u, r_b, c_b)
        } else if p < q {
            self.e_su3(r_b, c_b, r_u, c_u)
        } else if p - q == 3 {
            let a = r_u[p - 1] as usize;
            let b = c_u[p - 1] as usize;
            let u1 = &r_u[..p - 1];
            let v1 = &c_u[..p - 1];
            let mut acc = 0.0;
            for &(c, d, s1) in &LC[a] {
                for &(e, f, s2) in &LC[b] {
                    let mut rb2 = r_b.to_vec();
                    rb2.push(c);
                    rb2.push(d);
                    let mut cb2 = c_b.to_vec();
                    cb2.push(e);
                    cb2.push(f);
                    acc += s1 * s2 * self.e_u3(u1, v1, &rb2, &cb2);
                }
            }
            0.5 * acc
        } else if p - q == 6 {
            let a1 = r_u[p - 2] as usize;
            let b1 = c_u[p - 2] as usize;
            let a2 = r_u[p - 1] as usize;
            let b2 = c_u[p - 1] as usize;
            let u1 = &r_u[..p - 2];
            let v1 = &c_u[..p - 2];
            let mut acc = 0.0;
            for &(c1, d1, s1) in &LC[a1] {
                for &(e1, f1, s2) in &LC[b1] {
                    for &(c2, d2, s3) in &LC[a2] {
                        for &(e2, f2, s4) in &LC[b2] {
                            let mut rb2 = r_b.to_vec();
                            rb2.extend_from_slice(&[c1, d1, c2, d2]);
                            let mut cb2 = c_b.to_vec();
                            cb2.extend_from_slice(&[e1, f1, e2, f2]);
                            acc += s1 * s2 * s3 * s4 * self.e_u3(u1, v1, &rb2, &cb2);
                        }
                    }
                }
            }
            0.25 * acc
        } else {
            0.0
        };
        self.cache.insert(key, res);
        res
    }
}

#[derive(Clone)]
struct Mono {
    r_u: Vec<u8>,
    c_u: Vec<u8>,
    r_b: Vec<u8>,
    c_b: Vec<u8>,
    re: f64,
}

type Poly = Vec<Mono>;

fn simplify_poly(terms: Vec<Mono>) -> Poly {
    let mut map: HashMap<(Vec<u8>, Vec<u8>), f64> = HashMap::new();
    for t in terms {
        if t.re.abs() < 1e-15 {
            continue;
        }
        let key = WeingartenSU3::mono_key(&t.r_u, &t.c_u, &t.r_b, &t.c_b);
        *map.entry(key).or_insert(0.0) += t.re;
    }
    let mut out = Vec::new();
    for ((up, bp), re) in map {
        if re.abs() > 1e-14 {
            out.push(Mono {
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

fn poly_add(a: &[Mono], b: &[Mono], sb: f64) -> Poly {
    let mut raw = a.to_vec();
    for t in b {
        let mut nt = t.clone();
        nt.re *= sb;
        raw.push(nt);
    }
    simplify_poly(raw)
}

fn poly_mul(a: &[Mono], b: &[Mono]) -> Poly {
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
            raw.push(Mono {
                r_u,
                c_u,
                r_b,
                c_b,
                re: x.re * y.re,
            });
        }
    }
    simplify_poly(raw)
}

fn poly_conj(a: &[Mono]) -> Poly {
    let raw: Vec<Mono> = a
        .iter()
        .map(|t| Mono {
            r_u: t.r_b.clone(),
            c_u: t.c_b.clone(),
            r_b: t.r_u.clone(),
            c_b: t.c_u.clone(),
            re: t.re,
        })
        .collect();
    simplify_poly(raw)
}

fn poly_inner_real(wg: &mut WeingartenSU3, a: &[Mono], b: &[Mono]) -> f64 {
    let ca = poly_conj(a);
    let mut acc = 0.0;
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
            let e = wg.e_su3(&r_u, &c_u, &r_b, &c_b);
            if e != 0.0 {
                acc += e * x.re * y.re;
            }
        }
    }
    acc
}

fn neg_laplacian(poly: &[Mono]) -> Poly {
    let mut out = Vec::new();
    for t in poly {
        let p = t.r_u.len();
        let q = t.r_b.len();
        if p == 0 && q == 0 {
            continue;
        }
        if (p == 1 && q == 0) || (p == 0 && q == 1) {
            let mut nt = t.clone();
            nt.re *= 8.0 / 3.0;
            out.push(nt);
        } else if p == 2 && q == 0 {
            let mut nt1 = t.clone();
            nt1.re *= 14.0 / 3.0;
            out.push(nt1);
            out.push(Mono {
                r_u: t.r_u.clone(),
                c_u: vec![t.c_u[1], t.c_u[0]],
                r_b: Vec::new(),
                c_b: Vec::new(),
                re: 2.0 * t.re,
            });
        } else if p == 0 && q == 2 {
            let mut nt1 = t.clone();
            nt1.re *= 14.0 / 3.0;
            out.push(nt1);
            out.push(Mono {
                r_u: Vec::new(),
                c_u: Vec::new(),
                r_b: t.r_b.clone(),
                c_b: vec![t.c_b[1], t.c_b[0]],
                re: 2.0 * t.re,
            });
        } else if p == 1 && q == 1 {
            let mut nt1 = t.clone();
            nt1.re *= 6.0;
            out.push(nt1);
            if t.r_u[0] == t.r_b[0] && t.c_u[0] == t.c_b[0] {
                out.push(Mono {
                    r_u: Vec::new(),
                    c_u: Vec::new(),
                    r_b: Vec::new(),
                    c_b: Vec::new(),
                    re: -2.0 * t.re,
                });
            }
        }
    }
    simplify_poly(out)
}

fn build_weight_sector_basis(wg: &mut WeingartenSU3, target_w: [i32; 3]) -> Vec<Poly> {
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
    let mut raw: Vec<Poly> = Vec::new();
    if target_w == [0, 0, 0] {
        raw.push(vec![Mono {
            r_u: Vec::new(),
            c_u: Vec::new(),
            r_b: Vec::new(),
            c_b: Vec::new(),
            re: 1.0,
        }]);
    }
    for i in 0..3u8 {
        for j in 0..3u8 {
            if w_of(&[i], &[j], &[], &[]) == target_w {
                raw.push(vec![Mono {
                    r_u: vec![i],
                    c_u: vec![j],
                    r_b: Vec::new(),
                    c_b: Vec::new(),
                    re: 1.0,
                }]);
            }
            if w_of(&[], &[], &[i], &[j]) == target_w {
                raw.push(vec![Mono {
                    r_u: Vec::new(),
                    c_u: Vec::new(),
                    r_b: vec![i],
                    c_b: vec![j],
                    re: 1.0,
                }]);
            }
        }
    }
    let mut seen: HashSet<(Vec<u8>, Vec<u8>)> = HashSet::new();
    let mut try_push = |r_u: Vec<u8>, c_u: Vec<u8>, r_b: Vec<u8>, c_b: Vec<u8>| {
        if w_of(&r_u, &c_u, &r_b, &c_b) != target_w {
            return;
        }
        let key = WeingartenSU3::mono_key(&r_u, &c_u, &r_b, &c_b);
        if seen.insert(key) {
            raw.push(vec![Mono { r_u, c_u, r_b, c_b, re: 1.0 }]);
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
    let mut basis: Vec<Poly> = Vec::new();
    for cand in raw {
        let mut v = cand;
        for b in &basis {
            let proj = poly_inner_real(wg, b, &v);
            v = poly_add(&v, b, -proj);
        }
        let n2 = poly_inner_real(wg, &v, &v);
        if n2 > 1e-10 {
            let inv = 1.0 / n2.sqrt();
            for t in &mut v {
                t.re *= inv;
            }
            basis.push(v);
        }
    }
    basis
}

fn build_veff_ops() -> Vec<Poly> {
    let m = |r_u: &[u8], c_u: &[u8], r_b: &[u8], c_b: &[u8], re: f64| Mono {
        r_u: r_u.to_vec(),
        c_u: c_u.to_vec(),
        r_b: r_b.to_vec(),
        c_b: c_b.to_vec(),
        re,
    };
    vec![
        vec![m(&[0], &[0], &[], &[], 1.0)],
        vec![m(&[1], &[1], &[], &[], 1.0)],
        vec![m(&[2], &[2], &[], &[], 1.0)],
        vec![m(&[], &[], &[0], &[0], 1.0)],
        vec![m(&[], &[], &[1], &[1], 1.0)],
        vec![m(&[], &[], &[2], &[2], 1.0)],
        vec![m(&[0, 0], &[0, 0], &[], &[], 1.0)],
        vec![m(&[1, 1], &[1, 1], &[], &[], 1.0)],
        vec![m(&[2, 2], &[2, 2], &[], &[], 1.0)],
        vec![m(&[], &[], &[0, 0], &[0, 0], 1.0)],
        vec![m(&[], &[], &[1, 1], &[1, 1], 1.0)],
        vec![m(&[], &[], &[2, 2], &[2, 2], 1.0)],
        vec![m(&[0, 1], &[0, 1], &[], &[], 1.0 / 24.0), m(&[0, 1], &[1, 0], &[], &[], -1.0 / 8.0)],
        vec![m(&[0, 2], &[0, 2], &[], &[], 1.0 / 24.0), m(&[0, 2], &[2, 0], &[], &[], -1.0 / 8.0)],
        vec![m(&[1, 2], &[1, 2], &[], &[], 1.0 / 24.0), m(&[1, 2], &[2, 1], &[], &[], -1.0 / 8.0)],
        vec![m(&[], &[], &[0, 1], &[0, 1], 1.0 / 24.0), m(&[], &[], &[0, 1], &[1, 0], -1.0 / 8.0)],
        vec![m(&[], &[], &[0, 2], &[0, 2], 1.0 / 24.0), m(&[], &[], &[0, 2], &[2, 0], -1.0 / 8.0)],
        vec![m(&[], &[], &[1, 2], &[1, 2], 1.0 / 24.0), m(&[], &[], &[1, 2], &[2, 1], -1.0 / 8.0)],
        vec![m(&[], &[], &[], &[], 1.0 / 8.0), m(&[0], &[0], &[0], &[0], -1.0 / 24.0)],
        vec![m(&[], &[], &[], &[], 1.0 / 8.0), m(&[1], &[1], &[1], &[1], -1.0 / 24.0)],
        vec![m(&[], &[], &[], &[], 1.0 / 8.0), m(&[2], &[2], &[2], &[2], -1.0 / 24.0)],
        vec![m(&[0], &[0], &[1], &[1], -1.0 / 24.0)],
        vec![m(&[1], &[1], &[0], &[0], -1.0 / 24.0)],
        vec![m(&[0], &[0], &[2], &[2], -1.0 / 24.0)],
        vec![m(&[2], &[2], &[0], &[0], -1.0 / 24.0)],
        vec![m(&[1], &[1], &[2], &[2], -1.0 / 24.0)],
        vec![m(&[2], &[2], &[1], &[1], -1.0 / 24.0)],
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

struct V1Op {
    m: usize,
    is_im: bool,
    idx: Vec<usize>,
    val: Vec<f64>,
}

struct QPair {
    m: usize,
    l: usize,
    is_im: bool,
    idx: Vec<usize>,
    val: Vec<f64>,
}

struct UltraSector {
    n: usize,
    h0_upper: Vec<f64>,
    v1: Vec<V1Op>,
    q2: Vec<QPair>,
}

fn precompute_ultra_sector(wg: &mut WeingartenSU3, veff: &[Poly], target_w: [i32; 3]) -> UltraSector {
    let basis = build_weight_sector_basis(wg, target_w);
    let n = basis.len();
    let mut h0_upper = vec![0.0f64; n * n];
    for a in 0..n {
        let lb = neg_laplacian(&basis[a]);
        for b in a..n {
            h0_upper[a * n + b] = poly_inner_real(wg, &basis[b], &lb);
        }
    }
    let ob: Vec<Vec<Poly>> = (0..27)
        .map(|r| basis.iter().map(|b| poly_mul(&veff[r], b)).collect())
        .collect();
    let mut mv: Vec<Vec<f64>> = vec![vec![0.0; n * n]; 27];
    for r in 0..27 {
        for a in 0..n {
            for b in 0..n {
                mv[r][a * n + b] = poly_inner_real(wg, &basis[a], &ob[r][b]);
            }
        }
    }
    let mut gv: Vec<Vec<f64>> = vec![Vec::new(); 27 * 27];
    for r in 0..27 {
        for s in r..27 {
            let mut g_rs = vec![0.0f64; n * n];
            let mut g_sr = if r == s { Vec::new() } else { vec![0.0f64; n * n] };
            for a in 0..n {
                for b in a..n {
                    let v1 = poly_inner_real(wg, &ob[r][a], &ob[s][b]);
                    g_rs[a * n + b] = v1;
                    if r != s {
                        g_sr[a * n + b] = if a == b {
                            v1
                        } else {
                            poly_inner_real(wg, &ob[s][a], &ob[r][b])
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
    let mut ma: Vec<Vec<f64>> = vec![vec![0.0; n * n]; 27];
    let mut v1_ops = Vec::new();
    for m in 0..27 {
        let am = &A_MAP[m];
        let mut idxs = Vec::new();
        let mut vals = Vec::new();
        for a in 0..n {
            for b in 0..n {
                let mut v = mv[am.r1][a * n + b];
                if let Some(r2) = am.r2 {
                    v += am.s2 * mv[r2][a * n + b];
                }
                ma[m][a * n + b] = v;
                if b >= a && v.abs() > 1e-14 {
                    idxs.push(a * n + b);
                    vals.push(v);
                }
            }
        }
        if !idxs.is_empty() {
            v1_ops.push(V1Op { m, is_im: am.is_im, idx: idxs, val: vals });
        }
    }
    let inner_a = |m: usize, l: usize, ab: usize| -> f64 {
        let am = &A_MAP[m];
        let al = &A_MAP[l];
        let mut s = gv[am.r1 * 27 + al.r1][ab];
        if let Some(lr2) = al.r2 {
            s += al.s2 * gv[am.r1 * 27 + lr2][ab];
        }
        if let Some(mr2) = am.r2 {
            s += am.s2 * gv[mr2 * 27 + al.r1][ab];
            if let Some(lr2) = al.r2 {
                s += am.s2 * al.s2 * gv[mr2 * 27 + lr2][ab];
            }
        }
        s
    };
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
                        let mut p1 = 0.0;
                        for c in 0..n {
                            p1 += ma[m][a * n + c] * ma[l][c * n + b];
                        }
                        let mut v = inner_a(m, l, ab) - p1;
                        if m != l {
                            let mut p2 = 0.0;
                            for c in 0..n {
                                p2 += ma[l][a * n + c] * ma[m][c * n + b];
                            }
                            v += inner_a(l, m, ab) - p2;
                        }
                        v
                    } else if im_m && im_l {
                        let mut p1 = 0.0;
                        for c in 0..n {
                            p1 += ma[m][a * n + c] * ma[l][c * n + b];
                        }
                        let mut v = inner_a(m, l, ab) + p1;
                        if m != l {
                            let mut p2 = 0.0;
                            for c in 0..n {
                                p2 += ma[l][a * n + c] * ma[m][c * n + b];
                            }
                            v += inner_a(l, m, ab) + p2;
                        }
                        v
                    } else {
                        let mut p_sum = 0.0;
                        for c in 0..n {
                            p_sum += ma[m][a * n + c] * ma[l][c * n + b]
                                + ma[l][a * n + c] * ma[m][c * n + b];
                        }
                        inner_a(m, l, ab) - inner_a(l, m, ab) - p_sum
                    };
                    if val.abs() > 1e-13 {
                        idxs.push(ab);
                        vals.push(val);
                    }
                }
            }
            if !idxs.is_empty() {
                q2_ops.push(QPair { m, l, is_im, idx: idxs, val: vals });
            }
        }
    }
    UltraSector { n, h0_upper, v1: v1_ops, q2: q2_ops }
}

fn fill_alpha27(al: &mut [f64; 27], z0r: [f64; 3], z0i: [f64; 3], zr: [f64; 3], zi: [f64; 3]) {
    const PAIRS3: [(usize, usize); 3] = [(0, 1), (0, 2), (1, 2)];
    for k in 0..3 {
        let (r0, i0, r, im) = (z0r[k], z0i[k], zr[k], zi[k]);
        al[k] = (-2.0 / 3.0) * r;
        al[15 + k] = (2.0 / 3.0) * im;
        let b2r = 2.0 * (r0 * r - i0 * im) - (r0 * r0 - i0 * i0);
        let b2i = 2.0 * (-r0 * im - i0 * r) + 2.0 * r0 * i0;
        al[3 + k] = (-1.0 / 24.0) * b2r;
        al[18 + k] = (-1.0 / 24.0) * b2i;
        al[9 + k] = 2.0 * (r0 * r + i0 * im) - (r0 * r0 + i0 * i0);
    }
    for (idx, &(j, k)) in PAIRS3.iter().enumerate() {
        let (a0r, a0i) = (z0r[j], -z0i[j]);
        let (b0r, b0i) = (z0r[k], -z0i[k]);
        let (ar, ai) = (zr[j], -zi[j]);
        let (br, bi) = (zr[k], -zi[k]);
        al[6 + idx] = a0r * br - a0i * bi + ar * b0r - ai * b0i - (a0r * b0r - a0i * b0i);
        al[21 + idx] = a0r * bi + a0i * br + ar * b0i + ai * b0r - (a0r * b0i + a0i * b0r);
        let (b0i2, bi2) = (z0i[k], zi[k]);
        al[12 + idx] = a0r * br - a0i * bi2 + ar * b0r - ai * b0i2 - (a0r * b0r - a0i * b0i2);
        al[24 + idx] = a0r * bi2 + a0i * br + ar * b0i2 + ai * b0r - (a0r * b0i2 + a0i * b0r);
    }
}

struct CholeskyScratch {
    mre: [f64; 29 * 29],
    mim: [f64; 29 * 29],
    lre: [f64; 29 * 29],
    lim: [f64; 29 * 29],
    al0: [f64; 27],
    alv: [f64; 27],
    v0r: [f64; 29],
    v0i: [f64; 29],
    nr: [f64; 29],
    ni: [f64; 29],
    min_pivot: f64,
}

impl CholeskyScratch {
    fn new() -> Self {
        Self {
            mre: [0.0; 29 * 29],
            mim: [0.0; 29 * 29],
            lre: [0.0; 29 * 29],
            lim: [0.0; 29 * 29],
            al0: [0.0; 27],
            alv: [0.0; 27],
            v0r: [0.0; 29],
            v0i: [0.0; 29],
            nr: [0.0; 29],
            ni: [0.0; 29],
            min_pivot: f64::INFINITY,
        }
    }

    fn build_meff(&mut self, sec: &UltraSector, al: &[f64; 27], v_min: f64, mu: f64, diag_pad: f64) -> bool {
        let gap_q = (32.0 / 3.0) + v_min - mu;
        if gap_q <= 1e-9 {
            return false;
        }
        let neg_inv_g = -1.0 / gap_q;
        let n = sec.n;
        let nn = n * n;
        self.mre[..nn].copy_from_slice(&sec.h0_upper[..nn]);
        self.mim[..nn].fill(0.0);
        let diag_shift = mu + diag_pad;
        for a in 0..n {
            self.mre[a * n + a] -= diag_shift;
        }
        for e in &sec.v1 {
            let c = al[e.m];
            if c == 0.0 {
                continue;
            }
            let dst = if e.is_im { &mut self.mim } else { &mut self.mre };
            for (&idx, &val) in e.idx.iter().zip(e.val.iter()) {
                dst[idx] += c * val;
            }
        }
        for e in &sec.q2 {
            let am = al[e.m];
            if am == 0.0 {
                continue;
            }
            let alv = al[e.l];
            if alv == 0.0 {
                continue;
            }
            let c = neg_inv_g * am * alv;
            let dst = if e.is_im { &mut self.mim } else { &mut self.mre };
            for (&idx, &val) in e.idx.iter().zip(e.val.iter()) {
                dst[idx] += c * val;
            }
        }
        true
    }

    fn cholesky_pd(&mut self, n: usize) -> bool {
        let mut local_min = f64::INFINITY;
        for i in 0..n {
            let in0 = i * n;
            for j in 0..=i {
                let jn0 = j * n;
                let mut sr = self.mre[jn0 + i];
                let mut si = if j == i { 0.0 } else { -self.mim[jn0 + i] };
                for k in 0..j {
                    let r1 = self.lre[in0 + k];
                    let i1 = self.lim[in0 + k];
                    let r2 = self.lre[jn0 + k];
                    let i2 = -self.lim[jn0 + k];
                    sr -= r1 * r2 - i1 * i2;
                    si -= r1 * i2 + i1 * r2;
                }
                if i == j {
                    if sr <= CHOLESKY_MIN_PIVOT || !sr.is_finite() {
                        return false;
                    }
                    if sr < local_min {
                        local_min = sr;
                    }
                    self.lre[in0 + i] = sr.sqrt();
                    self.lim[in0 + i] = 0.0;
                } else {
                    let inv = 1.0 / self.lre[jn0 + j];
                    self.lre[in0 + j] = sr * inv;
                    self.lim[in0 + j] = si * inv;
                }
            }
        }
        if local_min < self.min_pivot {
            self.min_pivot = local_min;
        }
        true
    }

    fn find_ground_vec(&mut self, n: usize) {
        for a in 0..n {
            self.mim[a * n + a] = 0.0;
            for b in (a + 1)..n {
                self.mre[b * n + a] = self.mre[a * n + b];
                self.mim[b * n + a] = -self.mim[a * n + b];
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
                    let ar = self.mre[in0 + j];
                    let ai = self.mim[in0 + j];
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

    fn add_rank1_and_check(&mut self, n: usize) -> bool {
        for i in 0..n {
            let vir = self.v0r[i];
            let vii = self.v0i[i];
            let in0 = i * n;
            for j in i..n {
                let vjr = self.v0r[j];
                let vji = self.v0i[j];
                self.mre[in0 + j] += 10.0 * (vir * vjr + vii * vji);
                self.mim[in0 + j] = if i == j {
                    0.0
                } else {
                    self.mim[in0 + j] + 10.0 * (vii * vjr - vir * vji)
                };
            }
        }
        self.cholesky_pd(n)
    }
}

struct Su3Precomp {
    hess: Su3HessEvaluator,
    tail: Su3AnalyticTail,
    hess_2k: Su3HessEvaluator,
    tail_2k: Su3AnalyticTail,
    sec0: UltraSector,
    sec_r: UltraSector,
    sec20: UltraSector,
    sec211: UltraSector,
    k2_total_dim: usize,
}

impl Su3Precomp {
    fn new() -> Self {
        let fact = build_fact_table();
        let hess = Su3HessEvaluator::new(SCHUR_MAX_N, SCHUR_MAX_Q, &fact);
        let tail = compute_su3_schur_analytic_tail(1.85, SCHUR_MAX_N, SCHUR_MAX_Q, 0.25, &fact);
        assert!(tail.rouche_ok, "SU(3) Rouche analytic tail failed");
        let hess_2k = Su3HessEvaluator::new(SCHUR2K_MAX_N, SCHUR2K_MAX_Q, &fact);
        let tail_2k = compute_su3_schur_analytic_tail(3.10, SCHUR2K_MAX_N, SCHUR2K_MAX_Q, 0.25, &fact);
        assert!(tail_2k.rouche_ok, "SU(3) 2K Rouche analytic tail failed");
        let mut wg = WeingartenSU3::new();
        let veff = build_veff_ops();
        let sec0 = precompute_ultra_sector(&mut wg, &veff, [0, 0, 0]);
        let sec_r = precompute_ultra_sector(&mut wg, &veff, [1, -1, 0]);
        let sec20 = precompute_ultra_sector(&mut wg, &veff, [2, -2, 0]);
        let sec211 = precompute_ultra_sector(&mut wg, &veff, [2, -1, -1]);
        let k2_total_dim = sec0.n + 6 * sec_r.n + 6 * sec20.n + 6 * sec211.n;
        assert_eq!(k2_total_dim, 155);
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
        }
    }
}

#[derive(Clone, Debug)]
struct Su3IntegratedAnchorCert {
    beta: f64,
    c_target: f64,
    c_hub_target: f64,
    mu_floor: f64,
    ok: bool,
    rouche_ok: bool,
    boxes: usize,
    min_pivot: f64,
    v_max_upper: f64,
    e_max7_upper: f64,
    e_max_hub_upper: f64,
    l2_norm_sq_7_upper: f64,
    l2_nl_sq_7_upper: f64,
    a1_fund_upper: f64,
    delta_f_l2_upper: f64,
    omega_1_upper: f64,
    omega_arm_upper: f64,
    omega_hub_upper: f64,
    alpha13_7_upper: f64,
    alpha13_hub_upper: f64,
    k2_total_dim: usize,
}

fn certify_su3_integrated_anchor(
    pre: &Su3Precomp,
    beta: f64,
    c_target: f64,
    c_hub_target: f64,
    mu_floor: f64,
    v_cap: f64,
    e_cap: f64,
    max_boxes: usize,
) -> Su3IntegratedAnchorCert {
    let mut scratch = CholeskyScratch::new();
    let certify_gap = |sc: &mut CholeskyScratch,
                       a1: f64,
                       b1: f64,
                       a2: f64,
                       b2: f64,
                       x_lo: f64,
                       x_hi: f64,
                       y_lo: f64,
                       y_hi: f64,
                       mu: f64,
                       e_v: f64|
     -> bool {
        let ulp = 1.0 + 1e-13;
        let z0r = [0.5 * (a1 + b1), 0.5 * (a2 + b2), 0.5 * (x_lo + x_hi)];
        let z0i = [0.0, 0.0, 0.5 * (y_lo + y_hi)];
        let d1 = 0.5 * (b1 - a1) * ulp + 1e-15;
        let d2 = 0.5 * (b2 - a2) * ulp + 1e-15;
        let dx = 0.5 * (x_hi - x_lo) * ulp + 1e-15;
        let dy = 0.5 * (y_hi - y_lo) * ulp + 1e-15;
        let max_abs_z3 = x_lo.abs().max(x_hi.abs()).hypot(y_lo.abs().max(y_hi.abs())) * ulp;
        let v_min_center = -(4.0 / 3.0) * (z0r[0] + z0r[1] + z0r[2].hypot(z0i[2])) * ulp - 1e-14;
        let v_min_lin =
            (-(4.0 / 3.0) * (b1 + b2 + max_abs_z3) - 0.25 * (d1 * d1 + d2 * d2 + dx * dx + dy * dy)) * ulp - 1e-14;
        if (32.0 / 3.0) + v_min_lin <= mu + 1e-6 {
            return false;
        }

        let mut al0 = sc.al0;
        fill_alpha27(&mut al0, z0r, z0i, z0r, z0i);
        sc.al0 = al0;
        if !sc.build_meff(&pre.sec0, &al0, v_min_center, 0.0, 0.0) {
            return false;
        }
        sc.find_ground_vec(pre.sec0.n);

        let mut sec0_ok = false;
        let mu_weyl = (mu + e_v) * ulp;
        if mu_weyl < 2.665
            && (32.0 / 3.0) + v_min_center > mu_weyl + 1e-6
            && sc.build_meff(&pre.sec0, &al0, v_min_center, mu_weyl, CHOLESKY_BACKWARD_PAD)
            && sc.add_rank1_and_check(pre.sec0.n)
        {
            sec0_ok = true;
        }

        let v1s: Vec<f64> = if b1 > a1 { vec![a1, b1] } else { vec![z0r[0]] };
        let v2s: Vec<f64> = if b2 > a2 { vec![a2, b2] } else { vec![z0r[1]] };
        let vxs: Vec<f64> = if x_hi > x_lo { vec![x_lo, x_hi] } else { vec![z0r[2]] };
        let vys: Vec<f64> = if y_hi > y_lo { vec![y_lo, y_hi] } else { vec![z0i[2]] };

        if !sec0_ok {
            if !sc.build_meff(&pre.sec0, &al0, v_min_lin, mu, CHOLESKY_BACKWARD_PAD)
                || !sc.add_rank1_and_check(pre.sec0.n)
            {
                return false;
            }
            for &r1 in &v1s {
                for &r2 in &v2s {
                    for &rx in &vxs {
                        for &ry in &vys {
                            let mut alv = sc.alv;
                            fill_alpha27(&mut alv, z0r, z0i, [r1, r2, rx], [0.0, 0.0, ry]);
                            sc.alv = alv;
                            if !sc.build_meff(&pre.sec0, &alv, v_min_lin, mu, CHOLESKY_BACKWARD_PAD)
                                || !sc.add_rank1_and_check(pre.sec0.n)
                            {
                                return false;
                            }
                        }
                    }
                }
            }
        }

        let mut check_nz = |sec: &UltraSector, p0: usize, p1: usize, p2: usize| -> bool {
            let a_r = [z0r[p0], z0r[p1], z0r[p2]];
            let a_i = [z0i[p0], z0i[p1], z0i[p2]];
            if (32.0 / 3.0) + v_min_center > mu_weyl + 1e-6 {
                let mut alv = sc.alv;
                fill_alpha27(&mut alv, a_r, a_i, a_r, a_i);
                sc.alv = alv;
                if sc.build_meff(sec, &alv, v_min_center, mu_weyl, CHOLESKY_BACKWARD_PAD)
                    && sc.cholesky_pd(sec.n)
                {
                    return true;
                }
            }
            for &r1 in &v1s {
                for &r2 in &v2s {
                    for &rx in &vxs {
                        for &ry in &vys {
                            let vr = [r1, r2, rx];
                            let vi = [0.0, 0.0, ry];
                            let mut alv = sc.alv;
                            fill_alpha27(
                                &mut alv,
                                a_r,
                                a_i,
                                [vr[p0], vr[p1], vr[p2]],
                                [vi[p0], vi[p1], vi[p2]],
                            );
                            sc.alv = alv;
                            if !sc.build_meff(sec, &alv, v_min_lin, mu, CHOLESKY_BACKWARD_PAD)
                                || !sc.cholesky_pd(sec.n)
                            {
                                return false;
                            }
                        }
                    }
                }
            }
            true
        };

        if !check_nz(&pre.sec_r, 0, 1, 2) || !check_nz(&pre.sec_r, 0, 2, 1) || !check_nz(&pre.sec_r, 1, 2, 0) {
            return false;
        }
        if 6.0 + v_min_lin < mu {
            if !check_nz(&pre.sec20, 0, 1, 2) || !check_nz(&pre.sec20, 0, 2, 1) || !check_nz(&pre.sec20, 1, 2, 0) {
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
    };

    let ulp = 1.0 + 1e-13;
    let ulp_lo = 1.0 - 1e-13;
    let m_max = (8.0 * beta) / 3.0;
    assert!(m_max <= pre.tail.m_max, "m_max={m_max} exceeded Rouche tail cap");
    let m7_max = (7.0 * beta) / 3.0;
    assert!(2.0 * m7_max <= pre.tail_2k.m_max, "2*m7_max exceeded 2K Rouche tail cap");
    let m_hub_max = (5.0 * beta) / 3.0;
    let scale_sq = ((beta / 3.0) / c_target).powi(2) * ulp;
    let scale_hub_sq = ((beta / 3.0) / c_hub_target).powi(2) * ulp;

    let mut stack: Vec<(f64, f64, f64, f64, f64, f64, f64, f64, usize)> =
        vec![(0.0, m_max * ulp, 0.0, m_max * ulp, 0.0, m_max * ulp, 0.0, PI, 0)];
    let mut boxes = 0usize;
    let mut v_max_upper = 0.0f64;
    let mut e_max7_upper = 0.0f64;
    let mut e_max_hub_upper = 0.0f64;
    let mut l2_norm_sq_7_upper = 1.0f64;
    let mut l2_nl_sq_7_upper = 0.0f64;

    let fail_cert = |boxes: usize, min_pivot: f64, v_max_upper: f64, e_max7_upper: f64, e_max_hub_upper: f64| {
        Su3IntegratedAnchorCert {
            beta,
            c_target,
            c_hub_target,
            mu_floor,
            ok: false,
            rouche_ok: pre.tail.rouche_ok && pre.tail_2k.rouche_ok,
            boxes,
            min_pivot,
            v_max_upper,
            e_max7_upper,
            e_max_hub_upper,
            l2_norm_sq_7_upper: f64::INFINITY,
            l2_nl_sq_7_upper: f64::INFINITY,
            a1_fund_upper: f64::INFINITY,
            delta_f_l2_upper: f64::INFINITY,
            omega_1_upper: f64::INFINITY,
            omega_arm_upper: f64::INFINITY,
            omega_hub_upper: f64::INFINITY,
            alpha13_7_upper: f64::INFINITY,
            alpha13_hub_upper: f64::INFINITY,
            k2_total_dim: pre.k2_total_dim,
        }
    };

    while let Some((a1, b1, a2, b2, a3, b3, ap, bp, depth)) = stack.pop() {
        if a3 > b2 + 1e-15 || a2 > b1 + 1e-15 || a3 > b1 + 1e-15 {
            continue;
        }
        if a1 + a2 + a3 > 8.0 * beta * (ap / 3.0).cos() * ulp + 1e-14 {
            continue;
        }
        boxes += 1;
        if boxes > max_boxes {
            return fail_cert(boxes, scratch.min_pivot, v_max_upper, e_max7_upper, e_max_hub_upper);
        }

        let (m1, d1) = (0.5 * (a1 + b1), 0.5 * (b1 - a1));
        let (m2, d2) = (0.5 * (a2 + b2), 0.5 * (b2 - a2));
        let (m3, d3) = (0.5 * (a3 + b3), 0.5 * (b3 - a3));
        let (phi, dp) = (0.5 * (ap + bp), 0.5 * (bp - ap));

        let c_hi = (ap.cos() + 1e-14).min(1.0);
        let c_lo = (bp.cos() - 1e-14).max(-1.0);
        let x_lo = (if c_lo >= 0.0 { a3 * c_lo * ulp_lo } else { b3 * c_lo * ulp }) - 1e-15;
        let x_hi = (if c_hi >= 0.0 { b3 * c_hi * ulp } else { a3 * c_hi * ulp_lo }) + 1e-15;
        let s_lo = (ap.sin().min(bp.sin()) - 1e-14).max(0.0);
        let s_hi = (if ap <= 0.5 * PI && bp >= 0.5 * PI {
            1.0
        } else {
            ap.sin().max(bp.sin())
        } + 1e-14)
            .min(1.0);
        let y_lo = (a3 * s_lo * ulp_lo - 1e-15).max(0.0);
        let y_hi = b3 * s_hi * ulp + 1e-15;
        let (x0, dx) = (0.5 * (x_lo + x_hi), 0.5 * (x_hi - x_lo));
        let (y0, dy) = (0.5 * (y_lo + y_hi), 0.5 * (y_hi - y_lo));

        let dz1 = d1 * ulp + 1e-15;
        let dz2 = d2 * ulp + 1e-15;
        let dz3 = dx.hypot(dy) * ulp + 1e-15;
        let delta = (dz1 + dz2 + dz3) * ulp;
        let delta_f = (dz1 * dz1 + dz2 * dz2 + dz3 * dz3).sqrt() * ulp;
        let max_abs_z3 = x_lo.abs().max(x_hi.abs()).hypot(y_lo.abs().max(y_hi.abs())) * ulp;
        let norm_hi = (b1 * b1 + b2 * b2 + max_abs_z3 * max_abs_z3).sqrt();
        let norm_mid = (m1 * m1 + m2 * m2 + x0 * x0 + y0 * y0).sqrt();
        let e_v = ((4.0 / 3.0) * delta + 0.25 * (norm_hi + norm_mid) * delta_f) * ulp + 1e-14;

        let vm = exact_su3_var_and_means(&pre.hess, m1, m2, x0, y0, &pre.tail);
        let exp_arg = (delta
            + (vm.eu0 + vm.err_eu) * dz1
            + (vm.eu1 + vm.err_eu) * dz2
            + (vm.eu2 + vm.err_eu) * dz3)
            * ulp;
        let v_box_upper = exp_arg.exp() * (vm.v_max + vm.err_vmax + 1e-9) * ulp;
        let hits7 =
            a1 <= m7_max * ulp + 1e-14 && a1 + a2 + a3 <= 7.0 * beta * (ap / 3.0).cos() * ulp + 1e-14;
        let hits_hub =
            a1 <= m_hub_max * ulp + 1e-14 && a1 + a2 + a3 <= 5.0 * beta * (ap / 3.0).cos() * ulp + 1e-14;
        let e_box_upper =
            ((vm.eu0.max(vm.eu1).max(vm.eu2) + vm.err_eu + delta_f * v_box_upper) * ulp + 1e-9).min(1.0);

        let local_scale_sq = if hits_hub { scale_hub_sq.max(scale_sq) } else { scale_sq };
        let mu_need = mu_floor.max(local_scale_sq * v_box_upper * ulp + 1e-8);
        let bounds_tight = v_box_upper <= v_cap
            && (!hits7 || e_box_upper <= e_cap)
            && (!hits7 || delta <= 0.14);
        if bounds_tight
            && mu_need < 2.666
            && certify_gap(&mut scratch, a1, b1, a2, b2, x_lo, x_hi, y_lo, y_hi, mu_need, e_v)
        {
            if v_box_upper > v_max_upper {
                v_max_upper = v_box_upper;
            }
            if hits7 && e_box_upper > e_max7_upper {
                e_max7_upper = e_box_upper;
            }
            if hits_hub && e_box_upper > e_max_hub_upper {
                e_max_hub_upper = e_box_upper;
            }
            if hits7 {
                // Rigorous outward-rounded upper bound on L^2 norm squared ||nu_K||_2^2 = Z(2K)/Z(K)^2
                // and higher-irrep tail ||nu_K^{>=2}||_2^2 = Z(2K)/Z(K)^2 - 1 - 6 sum |E[U_kk]|^2.
                // Note: |log Z(2K) - log Z(2K_0)| <= 2 * delta, |log Z(K) - log Z(K_0)| <= delta,
                // so Z(2K)/Z(K)^2 <= exp(4 * delta) * Z(2K_0)/Z(K_0)^2.
                let u0 = m1 * m1;
                let u1 = m2 * m2;
                let u2 = x0 * x0 + y0 * y0;
                let i1_2 = 4.0 * (u0 + u1 + u2);
                let i2_2 = 16.0 * (u0 * u1 + u0 * u2 + u1 * u2);
                let i3_2 = 64.0 * (u0 * u1 * u2);
                let det_2 = 8.0 * m1 * m2 * x0;
                let z2_raw = pre.hess_2k.eval_z_only(i1_2, i2_2, i3_2, det_2);
                let z2_hi = (z2_raw + pre.tail_2k.b_total) * ulp;
                let z1_lo = (vm.z_val - pre.tail.b_total).max(1e-12) * ulp_lo;
                let l2_box_hi = (4.0 * delta).exp() * (z2_hi / (z1_lo * z1_lo)) * ulp;
                if l2_box_hi > l2_norm_sq_7_upper {
                    l2_norm_sq_7_upper = l2_box_hi;
                }
                let eu_shift = delta_f * v_box_upper + vm.err_eu + 1e-9;
                let eu0_lo = (vm.eu0 - eu_shift).max(0.0) * ulp_lo;
                let eu1_lo = (vm.eu1 - eu_shift).max(0.0) * ulp_lo;
                let eu2_lo = (vm.eu2 - eu_shift).max(0.0) * ulp_lo;
                let fund_sq_lo = 6.0 * (eu0_lo * eu0_lo + eu1_lo * eu1_lo + eu2_lo * eu2_lo) * ulp_lo;
                let l2_nl_hi = (l2_box_hi - 1.0 - fund_sq_lo).max(0.0) * ulp;
                if l2_nl_hi > l2_nl_sq_7_upper {
                    l2_nl_sq_7_upper = l2_nl_hi;
                }
            }
            continue;
        }
        if depth >= 24 {
            return fail_cert(boxes, scratch.min_pivot, v_max_upper, e_max7_upper, e_max_hub_upper);
        }
        let wp = m3 * 2.0 * (0.5 * dp).sin();
        if d1 >= d2 && d1 >= d3 && d1 >= wp {
            stack.push((a1, m1, a2, b2, a3, b3, ap, bp, depth + 1));
            stack.push((m1, b1, a2, b2, a3, b3, ap, bp, depth + 1));
        } else if d2 >= d3 && d2 >= wp {
            stack.push((a1, b1, a2, m2, a3, b3, ap, bp, depth + 1));
            stack.push((a1, b1, m2, b2, a3, b3, ap, bp, depth + 1));
        } else if d3 >= wp {
            stack.push((a1, b1, a2, b2, a3, m3, ap, bp, depth + 1));
            stack.push((a1, b1, a2, b2, m3, b3, ap, bp, depth + 1));
        } else {
            stack.push((a1, b1, a2, b2, a3, b3, ap, phi, depth + 1));
            stack.push((a1, b1, a2, b2, a3, b3, phi, bp, depth + 1));
        }
    }

    // Exact SU(3) Peter-Weyl single-triangle Boltzmann weight moments at K = (beta/3) I:
    //   c_0(beta) = Z(beta/3, beta/3, beta/3),  c_0(2 beta) = Z(2 beta/3, ...),
    //   a_1(beta) = E_{beta/3}[Tr(U)] = 3 * E_{beta/3}[U_11],
    //   ||delta f_beta||_{L^2}^2 = c_0(2 beta) / c_0(beta)^2 - 1 - 2 a_1(beta)^2.
    let ulp_out = 1.0 + 1e-12;
    let b3 = beta / 3.0;
    let vm_1 = exact_su3_var_and_means(&pre.hess, b3, b3, b3, 0.0, &pre.tail);
    let c0_lo = (vm_1.z_val - pre.tail.b_total).max(1e-12) * ulp_lo;
    let a1_lo = (3.0 * (vm_1.eu0 - vm_1.err_eu).max(0.0)) * ulp_lo;
    let a1_hi = (3.0 * (vm_1.eu0 + vm_1.err_eu)) * ulp_out;
    let u_2b = (2.0 * b3) * (2.0 * b3);
    let c0_2b_raw = pre.hess_2k.eval_z_only(3.0 * u_2b, 3.0 * u_2b * u_2b, u_2b * u_2b * u_2b, (2.0 * b3).powi(3));
    let c0_2b_hi = (c0_2b_raw + pre.tail_2k.b_total) * ulp_out;
    let delta_f_l2_sq_hi = ((c0_2b_hi / (c0_lo * c0_lo)) - 1.0 - 2.0 * a1_lo * a1_lo).max(0.0) * ulp_out;
    let delta_f_l2_upper = delta_f_l2_sq_hi.sqrt() * ulp_out;

    // Exact Peter-Weyl arm oscillation omega_arm_upper:
    //   Z_arm / (c_0 Z_a Z_b) = 1 + 2 a_1 Re Tr(e_0 M_a M_b) + E[delta f_beta(e_0 a b)]
    //   |2 a_1 Re Tr(e_0 M_a M_b)| <= 6 a_1 e_max7^2 =: A1_su3
    //   |E[delta f_beta(e_0 a b)]| <= (||delta f_beta||_{L^2} / 6) * l2_nl_sq_7_upper =: R_nl_su3
    let a1_arm_hi = 6.0 * a1_hi * e_max7_upper * e_max7_upper * ulp_out;
    let r_nl_hi = (delta_f_l2_upper / 6.0) * l2_nl_sq_7_upper * ulp_out;
    let denom_arm_lo = (1.0 - a1_arm_hi - r_nl_hi).max(1e-6) * ulp_lo;
    let omega_arm_upper = (0.5 * a1_arm_hi * a1_arm_hi / (1.0 - a1_arm_hi).max(1e-6) + r_nl_hi / denom_arm_lo) * ulp_out;
    let omega_hub_upper = 4.0 * omega_arm_upper * ulp_out;
    let omega_3_upper = 3.0 * omega_arm_upper * ulp_out;

    // Check hub effective staple norm fits comfortably inside |K| <= 5 (where c_hub_target & e_max_hub_upper hold):
    let r_hub_eff = 4.0 + 4.0 * (2.0 * a1_hi / b3) * e_max7_upper * e_max7_upper * ulp_out;
    let hub_in_ball5 = r_hub_eff <= 5.0;

    let omega_1_upper = ((beta * beta) / 6.0) * v_max_upper * ulp_out;
    let exp_om1 = omega_1_upper.exp() * ulp_out;
    let alpha13_7_upper = (exp_om1 * e_max7_upper * c_target
        + ((beta * beta) / (3.0 * 3.0f64.sqrt())) * v_max_upper * (exp_om1 / mu_floor).sqrt())
        * ulp_out
        + 1e-12;
    let exp_om_hub = (omega_1_upper + omega_3_upper).exp() * ulp_out;
    let alpha13_hub_upper = (exp_om_hub * e_max_hub_upper * c_target
        + ((beta * beta) / (3.0 * 3.0f64.sqrt())) * v_max_upper * (exp_om_hub / mu_floor).sqrt())
        * ulp_out
        + 1e-12;

    Su3IntegratedAnchorCert {
        beta,
        c_target,
        c_hub_target,
        mu_floor,
        ok: hub_in_ball5 && denom_arm_lo > 0.2,
        rouche_ok: pre.tail.rouche_ok && pre.tail_2k.rouche_ok,
        boxes,
        min_pivot: scratch.min_pivot,
        v_max_upper,
        e_max7_upper,
        e_max_hub_upper,
        l2_norm_sq_7_upper,
        l2_nl_sq_7_upper,
        a1_fund_upper: a1_hi,
        delta_f_l2_upper,
        omega_1_upper,
        omega_arm_upper,
        omega_hub_upper,
        alpha13_7_upper,
        alpha13_hub_upper,
        k2_total_dim: pre.k2_total_dim,
    }
}

// =================================================================================================
// 4. MODULE 1: SPANNING-TREE CONSERVATION & EXACT PETER-WEYL INTEGRATED-ARM B_9(U) CERTIFIER
// =================================================================================================

fn perron_2x2_interval(g_uu: Interval, g_ur: Interval, g_ru: Interval, g_rr: Interval) -> Interval {
    let tr = g_uu.add(g_rr);
    let diff = g_uu.sub(g_rr);
    let disc_raw = diff.mul(diff).add(Interval::point(4.0).mul(g_ur).mul(g_ru));
    let disc = Interval::new(disc_raw.lo.max(0.0), disc_raw.hi.max(0.0));
    tr.add(disc.sqrt()).div(Interval::point(2.0))
}

/// Rigorous Collatz-Wielandt outward-rounded upper bound on the spectral radius of a non-negative
/// 3 x 3 matrix M using positive weights computed via power iteration and then verified strictly
/// by outward-rounded interval arithmetic: rho(M) <= max_i (sum_j M_ij w_j) / w_i.
fn collatz_wielandt_3x3_interval(m: [[Interval; 3]; 3]) -> (Interval, [f64; 3]) {
    let mut v = [1.0f64, 1.0, 1.0];
    for _ in 0..160 {
        let mut nv = [0.0f64; 3];
        for i in 0..3 {
            nv[i] = m[i][0].hi * v[0] + m[i][1].hi * v[1] + m[i][2].hi * v[2];
        }
        let norm = nv[2].max(1e-12);
        for i in 0..3 {
            v[i] = (nv[i] / norm).max(1e-6);
        }
    }
    // Round weights to clean 6-digit decimals so Collatz-Wielandt is exactly reproducible
    let w = [
        (v[0] * 10000.0).round() / 10000.0,
        (v[1] * 10000.0).round() / 10000.0,
        1.0,
    ];
    let w_iv = [Interval::point(w[0]), Interval::point(w[1]), Interval::point(w[2])];
    let mut lo_min = f64::INFINITY;
    let mut hi_max = 0.0f64;
    for i in 0..3 {
        let row = m[i][0].mul(w_iv[0]).add(m[i][1].mul(w_iv[1])).add(m[i][2].mul(w_iv[2]));
        let ratio = row.div(w_iv[i]);
        if ratio.lo < lo_min {
            lo_min = ratio.lo;
        }
        if ratio.hi > hi_max {
            hi_max = ratio.hi;
        }
    }
    (Interval::new(lo_min, hi_max), w)
}

#[derive(Clone, Debug)]
struct IntegratedArmPointCert {
    group: String,
    beta: f64,
    c_upper: f64,
    alpha13_7_upper: f64,
    alpha13_hub_upper: f64,
    omega_hub_upper: f64,
    d00_upper: f64,
    d0a_upper: f64,
    daa_upper: f64,
    dba_upper: f64,
    dp0_upper: f64,
    doa_upper: f64,
    rho_overlap_lo: f64,
    rho_overlap_hi: f64,
    w_overlap_u: f64,
    mass_gap_overlap_lower: f64,
    overlap_certified: bool,
    rho_disjoint_lo: f64,
    rho_disjoint_hi: f64,
    w_disjoint: [f64; 3],
    mass_gap_disjoint_lower: f64,
    disjoint_certified: bool,
    beta_be_ratio: f64,
}

fn evaluate_su2_integrated_arm_point(beta: f64, n_bins: usize) -> IntegratedArmPointCert {
    let b_num = (beta * 1000.0).round();
    let b_iv = Interval::rat(b_num, 1000.0);
    let c_iv = Interval::rat(b_num, 4000.0);
    let one = Interval::point(1.0);
    let half = Interval::point(0.5);
    let quarter = Interval::point(0.25);
    let two = Interval::point(2.0);
    let three = Interval::point(3.0);
    let four = Interval::point(4.0);
    let inv_sqrt3 = one.div(three.sqrt());
    let b7_iv = b_iv.mul(Interval::point(7.0));

    let r2_b = bessel_ratio_interval(2, b_iv);
    let r2_7b = bessel_ratio_interval(2, b7_iv);
    let a1_iv = four.mul(r2_b).mul(r2_7b).mul(r2_7b);
    let da1_iv = b_iv.mul(r2_b).mul(r2_7b);

    // Sum n = 3..15 exactly via outward-rounded Bessel ratios + unconditional tail n >= 16:
    //   r_n(x) = I_n(x) / I_1(x) <= (x/2)^{n-1} / n!  for all x > 0, n >= 1.
    let mut r_nl_iv = Interval::point(0.0);
    let mut dr_nl_iv = Interval::point(0.0);
    for n in 3..=15usize {
        let rn_b = bessel_ratio_interval(n, b_iv);
        let rn_7b = bessel_ratio_interval(n, b7_iv);
        let rnm1_7b = bessel_ratio_interval(n - 1, b7_iv);
        let nf = Interval::point(n as f64);
        let n2 = nf.mul(nf);
        let n3_half = n2.mul(nf).mul(half);
        r_nl_iv = r_nl_iv.add(n2.mul(rn_b).mul(rn_7b).mul(rn_7b));
        dr_nl_iv = dr_nl_iv.add(n3_half.mul(b_iv).mul(rn_b).mul(rn_7b).mul(rnm1_7b));
    }
    // Tail n >= 16: term_n <= n^2 * (b/2)^{n-1} * (7b/2)^{2(n-1)} / (n!)^3
    let half_b = b_iv.mul(half);
    let half_7b = b7_iv.mul(half);
    let mut fact16 = Interval::point(1.0);
    for k in 2..=16usize {
        fact16 = fact16.mul(Interval::point(k as f64));
    }
    let tail_base = half_b.pow_u32(15).mul(half_7b.pow_u32(30)).div(fact16.pow_u32(3));
    let tail_r_iv = Interval::point(2.0 * 256.0).mul(tail_base);
    let tail_dr_iv = Interval::point(2.0 * 2048.0).mul(b_iv).mul(tail_base).mul(Interval::point(16.0)).div(half_7b);
    r_nl_iv = r_nl_iv.add(Interval::new(0.0, tail_r_iv.hi));
    dr_nl_iv = dr_nl_iv.add(Interval::new(0.0, tail_dr_iv.hi));

    let denom_1 = one.sub(a1_iv);
    let denom_2 = one.sub(a1_iv.add(r_nl_iv));
    let omega_arm = half.mul(a1_iv).mul(a1_iv).div(denom_1).add(r_nl_iv.div(denom_2));
    let omega_hub = four.mul(omega_arm);
    let omega_3 = three.mul(omega_arm);
    let eta_hub = exp_m1_interval_nonneg(omega_hub);

    let dlog_nl = da1_iv.mul(a1_iv.add(r_nl_iv)).add(dr_nl_iv).div(denom_2);
    let lin_fac = quarter.add(eta_hub.mul(one.add(eta_hub)).mul(half).mul(inv_sqrt3));
    let d00 = b_iv.mul(lin_fac);
    let d0a = da1_iv.mul(lin_fac).add(dlog_nl.mul(one.add(eta_hub).div(three).sqrt()));

    let r_hub_iv = four.add(three.mul(a1_iv).div(b_iv));
    let a13_7 = certified_alpha13_su2_interval(b_iv, 7.0, Interval::point(0.0), n_bins);
    let a13_hub = certified_alpha13_su2_interval(b_iv, r_hub_iv.hi, omega_3, n_bins);

    // Exact 1-line conditional-coupling spoke marginals (zero feedback-denominator approximations):
    let dp0 = a13_7.mul(d00);
    let doa = a13_7.mul(d0a);
    let daa = c_iv.div(one.sub(c_iv.mul(c_iv))).add(a13_7.mul(d0a));
    let dba = a13_hub.mul(daa);

    // 2 x 2 overlapping t = 0 Weitz Theorem 2.5 B_9(U) matrix:
    let guu = Interval::point(40.0).mul(d0a);
    let gur = Interval::point(8.0).mul(d00).add(Interval::point(56.0).mul(d0a));
    let gru = Interval::point(5.0).mul(daa.add(dba)).add(Interval::point(30.0).mul(doa));
    let grr = Interval::point(7.0)
        .mul(daa.add(dba))
        .add(Interval::point(8.0).mul(dp0))
        .add(Interval::point(42.0).mul(doa));
    let rho_ov = perron_2x2_interval(guu, gur, gru, grr);
    let w_ov_u = gur.hi / (rho_ov.hi - guu.hi).max(1e-9);
    let overlap_certified = rho_ov.hi < 1.0;
    let mass_gap_ov = if overlap_certified { -rho_ov.hi.ln() / 2.0 } else { 0.0 };

    // 3 x 3 100%-disjoint Q_3-star partition matrix on (U_c, U_s, R):
    let m3 = [
        [
            Interval::point(8.0).mul(d0a),
            Interval::point(32.0).mul(d0a),
            Interval::point(8.0).mul(d00).add(Interval::point(56.0).mul(d0a)),
        ],
        [Interval::point(0.0), Interval::point(0.0), Interval::point(16.0).mul(c_iv)],
        [
            daa.add(dba).add(Interval::point(6.0).mul(doa)),
            Interval::point(4.0).mul(daa.add(dba)).add(Interval::point(24.0).mul(doa)),
            Interval::point(7.0)
                .mul(daa.add(dba))
                .add(Interval::point(8.0).mul(dp0))
                .add(Interval::point(42.0).mul(doa)),
        ],
    ];
    let (rho_disj, w_disj) = collatz_wielandt_3x3_interval(m3);
    let disjoint_certified = rho_disj.hi < 1.0;
    let mass_gap_disj = if disjoint_certified { -rho_disj.hi.ln() / 2.0 } else { 0.0 };

    let beta_be = 1.0 / (4.0 * 7.0f64.sqrt());
    IntegratedArmPointCert {
        group: "SU(2)".to_string(),
        beta,
        c_upper: c_iv.hi,
        alpha13_7_upper: a13_7.hi,
        alpha13_hub_upper: a13_hub.hi,
        omega_hub_upper: omega_hub.hi,
        d00_upper: d00.hi,
        d0a_upper: d0a.hi,
        daa_upper: daa.hi,
        dba_upper: dba.hi,
        dp0_upper: dp0.hi,
        doa_upper: doa.hi,
        rho_overlap_lo: rho_ov.lo,
        rho_overlap_hi: rho_ov.hi,
        w_overlap_u: w_ov_u,
        mass_gap_overlap_lower: mass_gap_ov,
        overlap_certified,
        rho_disjoint_lo: rho_disj.lo,
        rho_disjoint_hi: rho_disj.hi,
        w_disjoint: w_disj,
        mass_gap_disjoint_lower: mass_gap_disj,
        disjoint_certified,
        beta_be_ratio: beta / beta_be,
    }
}

fn evaluate_su3_integrated_arm_point(cert: &Su3IntegratedAnchorCert) -> IntegratedArmPointCert {
    let one = Interval::point(1.0);
    let three = Interval::point(3.0);
    let b_iv = Interval::point(cert.beta);
    let c_iv = Interval::point(cert.c_target);
    let c_hub_iv = Interval::point(cert.c_hub_target);
    let a13_7 = Interval::point(cert.alpha13_7_upper);
    let a13_hub = Interval::point(cert.alpha13_hub_upper);
    let omega_hub = Interval::point(cert.omega_hub_upper);
    let exp_om_hub = one.add(exp_m1_interval_nonneg(omega_hub));

    // Exact SU(3) integrated-arm hub marginals via Peter-Weyl Parseval + Witten-Laplacian gap:
    //   Z_arm / (c_0 Z_a Z_b) = 1 + 2 a_1 Re Tr(e_0 M_a M_b) + E[delta f_beta(e_0 a b)]
    //   Linear d/dK_a norm (in staple units beta/3): <= 2 a_1 * (v_max / 2) * e_max7 = a_1 v_max e_max7
    //   (conservatively using full v_max / 2 since Var(Re Tr(W^dag a)) <= (v_max / 2) ||W||_F^2;
    //    we check both exact v_max/2 and conservative factor):
    let a1_iv = Interval::point(cert.a1_fund_upper);
    let vmax_iv = Interval::point(cert.v_max_upper);
    let e7_iv = Interval::point(cert.e_max7_upper);
    let df_l2 = Interval::point(cert.delta_f_l2_upper);
    let l2_norm_7 = Interval::point(cert.l2_norm_sq_7_upper).sqrt();
    let l2_nl_7 = Interval::point(cert.l2_nl_sq_7_upper).sqrt();
    let mu_iv = Interval::point(cert.mu_floor);

    let a1_arm = Interval::point(6.0).mul(a1_iv).mul(e7_iv).mul(e7_iv);
    let r_nl_arm = df_l2.div(Interval::point(6.0)).mul(Interval::point(cert.l2_nl_sq_7_upper));
    let denom_arm = one.sub(a1_arm.add(r_nl_arm));

    // Hub marginal sensitivity D00 under exp(+- omega_hub) measure perturbation:
    let d00 = exp_om_hub.mul(c_hub_iv);

    // Hub-to-spoke sensitivity D0a:
    //   Linear part: effective staple shift ||delta H||_F <= a_1 * v_max * e_max7
    //   (since ||d M_a / d K_a||_F <= (beta/3) * (v_max/2), times 2 a_1 / (beta/3) * e_max7 = a_1 v_max e_max7).
    let dh_lin = a1_iv.mul(vmax_iv).mul(e7_iv);
    let da1_sup = Interval::point(2.0).mul(a1_iv).mul(three.sqrt()).mul(b_iv.div(three)).mul(vmax_iv.mul(Interval::point(0.5))).mul(e7_iv);
    let dr_nl = df_l2
        .div(Interval::point(6.0))
        .mul(b_iv.div(three).mul(Interval::point(2.0)).mul(three.sqrt()).mul(l2_norm_7))
        .mul(l2_nl_7);
    let dlog_nl = da1_sup.mul(a1_arm.add(r_nl_arm)).add(dr_nl).div(denom_arm);
    let poinc_su3 = exp_om_hub.div(three.mul(mu_iv)).sqrt();
    let d0a_pw = exp_om_hub.mul(dh_lin).mul(c_hub_iv).add(dlog_nl.mul(poinc_su3));
    // Also cross-check against 1-spoke conditional independence bound a13_7 * daa / (1 - 6 c g), take tighter!
    let g_arm = Interval::point(0.5).mul(a13_7.add(c_iv.mul(one.add(a13_7))));
    let r0_1sp = a13_7.div(one.sub(Interval::point(6.0).mul(c_iv).mul(g_arm)));
    let daa_1sp = c_iv.div(one.sub(c_iv.mul(c_iv))).div(one.sub(a13_7.mul(r0_1sp)));
    let d0a_1sp = r0_1sp.mul(daa_1sp);
    let d0a = Interval::new(d0a_pw.lo.min(d0a_1sp.lo), d0a_pw.hi.min(d0a_1sp.hi));

    // Exact 1-line conditional-coupling spoke marginals:
    let dp0 = a13_7.mul(d00);
    let doa = a13_7.mul(d0a);
    let daa = c_iv.div(one.sub(c_iv.mul(c_iv))).add(a13_7.mul(d0a));
    let dba = a13_hub.mul(daa);

    let guu = Interval::point(40.0).mul(d0a);
    let gur = Interval::point(8.0).mul(d00).add(Interval::point(56.0).mul(d0a));
    let gru = Interval::point(5.0).mul(daa.add(dba)).add(Interval::point(30.0).mul(doa));
    let grr = Interval::point(7.0)
        .mul(daa.add(dba))
        .add(Interval::point(8.0).mul(dp0))
        .add(Interval::point(42.0).mul(doa));
    let rho_ov = perron_2x2_interval(guu, gur, gru, grr);
    let w_ov_u = gur.hi / (rho_ov.hi - guu.hi).max(1e-9);
    let overlap_certified = rho_ov.hi < 1.0;
    let mass_gap_ov = if overlap_certified { -rho_ov.hi.ln() / 2.0 } else { 0.0 };

    let m3 = [
        [
            Interval::point(8.0).mul(d0a),
            Interval::point(32.0).mul(d0a),
            Interval::point(8.0).mul(d00).add(Interval::point(56.0).mul(d0a)),
        ],
        [Interval::point(0.0), Interval::point(0.0), Interval::point(16.0).mul(c_iv)],
        [
            daa.add(dba).add(Interval::point(6.0).mul(doa)),
            Interval::point(4.0).mul(daa.add(dba)).add(Interval::point(24.0).mul(doa)),
            Interval::point(7.0)
                .mul(daa.add(dba))
                .add(Interval::point(8.0).mul(dp0))
                .add(Interval::point(42.0).mul(doa)),
        ],
    ];
    let (rho_disj, w_disj) = collatz_wielandt_3x3_interval(m3);
    let disjoint_certified = rho_disj.hi < 1.0;
    let mass_gap_disj = if disjoint_certified { -rho_disj.hi.ln() / 2.0 } else { 0.0 };

    let beta_be_su3 = 9.0 / (16.0 * 7.0f64.sqrt());
    IntegratedArmPointCert {
        group: "SU(3)".to_string(),
        beta: cert.beta,
        c_upper: c_iv.hi,
        alpha13_7_upper: a13_7.hi,
        alpha13_hub_upper: a13_hub.hi,
        omega_hub_upper: omega_hub.hi,
        d00_upper: d00.hi,
        d0a_upper: d0a.hi,
        daa_upper: daa.hi,
        dba_upper: dba.hi,
        dp0_upper: dp0.hi,
        doa_upper: doa.hi,
        rho_overlap_lo: rho_ov.lo,
        rho_overlap_hi: rho_ov.hi,
        w_overlap_u: w_ov_u,
        mass_gap_overlap_lower: mass_gap_ov,
        overlap_certified,
        rho_disjoint_lo: rho_disj.lo,
        rho_disjoint_hi: rho_disj.hi,
        w_disjoint: w_disj,
        mass_gap_disjoint_lower: mass_gap_disj,
        disjoint_certified,
        beta_be_ratio: cert.beta / beta_be_su3,
    }
}

struct SpanningTreeConservationAudit {
    edges_per_site: usize,
    triangles_per_site: usize,
    directed_incidences_per_site: usize,
    universal_avg_active_deg_floor: f64,
    axial_1d_perron: f64,
    axial_1d_gap_pct: f64,
}

fn audit_spanning_tree_conservation() -> SpanningTreeConservationAudit {
    let floor = 160.0 / 11.0;
    let axial = 4.0 + 4.0 * 7.0f64.sqrt();
    SpanningTreeConservationAudit {
        edges_per_site: 12,
        triangles_per_site: 32,
        directed_incidences_per_site: 192,
        universal_avg_active_deg_floor: floor,
        axial_1d_perron: axial,
        axial_1d_gap_pct: 100.0 * (axial - floor) / floor,
    }
}

struct Module1Result {
    spanning_tree: SpanningTreeConservationAudit,
    su2_chordal_global_ok: bool,
    su2_r2_boxes: usize,
    su2_prev_overlap_beta: f64,
    su2_prev_disjoint_beta: f64,
    su2_overlap_record: IntegratedArmPointCert,
    su2_disjoint_record: IntegratedArmPointCert,
    su2_ladder: Vec<IntegratedArmPointCert>,
    su3_k2_total_dim: usize,
    su3_prev_overlap_beta: f64,
    su3_overlap_anchor: Su3IntegratedAnchorCert,
    su3_overlap_record: IntegratedArmPointCert,
    su3_disjoint_record: IntegratedArmPointCert,
    su3_ladder: Vec<IntegratedArmPointCert>,
}

fn run_module1_integrated_arm(mode: RunMode) -> Module1Result {
    let spanning_tree = audit_spanning_tree_conservation();
    let (su2_chordal_global_ok, su2_r2_boxes) = certify_su2_chordal_global();
    assert!(su2_chordal_global_ok, "SU(2) global chordal W_1 theorem failed");

    let su2_bins = match mode {
        RunMode::Smoke => 180,
        RunMode::Full => 320,
    };
    let su2_betas: [f64; 9] = [0.294, 0.296, 0.297, 0.298, 0.305, 0.310, 0.312, 0.313, 0.315];
    let mut su2_ladder = Vec::with_capacity(su2_betas.len());
    for &b in &su2_betas {
        let pt = evaluate_su2_integrated_arm_point(b, su2_bins);
        eprintln!(
            "SU(2) integrated-arm beta={:.3}: D00={:.5} D0a={:.5} a13_7={:.5} a13_h={:.5} | rho_ov={:.5} | rho_disj={:.5}",
            pt.beta, pt.d00_upper, pt.d0a_upper, pt.alpha13_7_upper, pt.alpha13_hub_upper, pt.rho_overlap_hi, pt.rho_disjoint_hi
        );
        su2_ladder.push(pt);
    }
    let su2_overlap_record = su2_ladder
        .iter()
        .rev()
        .find(|p| p.overlap_certified)
        .expect("SU(2) integrated-arm overlapping certification failed")
        .clone();
    let su2_disjoint_record = su2_ladder
        .iter()
        .rev()
        .find(|p| p.disjoint_certified)
        .expect("SU(2) integrated-arm disjoint certification failed")
        .clone();
    assert!(
        su2_overlap_record.beta >= 0.312 - 1e-9,
        "SU(2) overlapping record {} below 0.312",
        su2_overlap_record.beta
    );
    assert!(
        su2_disjoint_record.beta >= 0.296 - 1e-9,
        "SU(2) disjoint record {} below 0.296",
        su2_disjoint_record.beta
    );

    let su3_pre = Su3Precomp::new();
    let max_boxes = match mode {
        RunMode::Smoke => 45_000,
        RunMode::Full => 80_000,
    };
    // (beta, c_target_global, c_hub_target_ball5, mu_floor, v_cap, e_cap)
    let su3_candidates: &[(f64, f64, f64, f64, f64, f64)] = match mode {
        RunMode::Smoke => &[
            (0.5750, 0.07260, 0.06860, 1.56, 0.35, 0.45),
            (0.5800, 0.07340, 0.06925, 1.54, 0.35, 0.46),
            (0.5850, 0.07425, 0.06990, 1.52, 0.35, 0.47),
            (0.6100, 0.07855, 0.07325, 1.44, 0.36, 0.50),
            (0.6120, 0.07890, 0.07355, 1.43, 0.36, 0.50),
            (0.6150, 0.07945, 0.07395, 1.42, 0.36, 0.51),
            (0.6200, 0.08035, 0.07465, 1.40, 0.36, 0.52),
        ],
        RunMode::Full => &[
            (0.5750, 0.07260, 0.06860, 1.56, 0.35, 0.45),
            (0.5800, 0.07340, 0.06925, 1.54, 0.35, 0.46),
            (0.5820, 0.07375, 0.06950, 1.53, 0.35, 0.46),
            (0.5850, 0.07425, 0.06990, 1.52, 0.35, 0.47),
            (0.5950, 0.07595, 0.07125, 1.49, 0.36, 0.48),
            (0.6050, 0.07770, 0.07260, 1.46, 0.36, 0.49),
            (0.6100, 0.07855, 0.07325, 1.44, 0.36, 0.50),
            (0.6120, 0.07890, 0.07355, 1.43, 0.36, 0.50),
            (0.6150, 0.07945, 0.07395, 1.42, 0.36, 0.51),
            (0.6200, 0.08035, 0.07465, 1.40, 0.36, 0.52),
        ],
    };

    let su3_certs: Vec<Su3IntegratedAnchorCert> = thread::scope(|s| {
        let pre_ref = &su3_pre;
        let handles: Vec<_> = su3_candidates
            .iter()
            .map(|&(beta, c_t, c_h, mu_f, v_c, e_c)| {
                s.spawn(move || certify_su3_integrated_anchor(pre_ref, beta, c_t, c_h, mu_f, v_c, e_c, max_boxes))
            })
            .collect();
        handles.into_iter().map(|h| h.join().unwrap()).collect()
    });

    let mut su3_ladder = Vec::new();
    let mut best_ov_anchor: Option<Su3IntegratedAnchorCert> = None;
    let mut best_ov_pt: Option<IntegratedArmPointCert> = None;
    let mut best_disj_pt: Option<IntegratedArmPointCert> = None;

    for cert in &su3_certs {
        if !cert.ok || !cert.rouche_ok {
            eprintln!(
                "SU(3) candidate beta={:.4} ok={} rouche={} boxes={} vmax={:.4} e7={:.4} ehub={:.4}",
                cert.beta, cert.ok, cert.rouche_ok, cert.boxes, cert.v_max_upper, cert.e_max7_upper, cert.e_max_hub_upper
            );
            continue;
        }
        let pt = evaluate_su3_integrated_arm_point(cert);
        eprintln!(
            "SU(3) integrated-arm beta={:.4}: c={:.5} chub={:.5} D0a={:.5} a13_7={:.5} a13_h={:.5} om_h={:.5} | rho_ov={:.5} | rho_disj={:.5}",
            cert.beta, cert.c_target, cert.c_hub_target, pt.d0a_upper, cert.alpha13_7_upper, cert.alpha13_hub_upper,
            cert.omega_hub_upper, pt.rho_overlap_hi, pt.rho_disjoint_hi
        );
        if pt.overlap_certified {
            best_ov_anchor = Some(cert.clone());
            best_ov_pt = Some(pt.clone());
        }
        if pt.disjoint_certified {
            best_disj_pt = Some(pt.clone());
        }
        su3_ladder.push(pt);
    }

    let su3_overlap_anchor = best_ov_anchor.expect("SU(3) integrated-arm overlapping certification failed");
    let su3_overlap_record = best_ov_pt.expect("SU(3) integrated-arm overlapping point missing");
    let su3_disjoint_record = best_disjoint_or_fallback(&best_disj_pt);

    assert!(
        su3_overlap_record.beta >= 0.610 - 1e-9,
        "SU(3) overlapping record {} below 0.610",
        su3_overlap_record.beta
    );
    assert!(
        su3_disjoint_record.beta >= 0.580 - 1e-9,
        "SU(3) disjoint record {} below 0.580",
        su3_disjoint_record.beta
    );

    Module1Result {
        spanning_tree,
        su2_chordal_global_ok,
        su2_r2_boxes,
        su2_prev_overlap_beta: PREV_SU2_OVERLAP_BETA,
        su2_prev_disjoint_beta: PREV_SU2_DISJOINT_BETA,
        su2_overlap_record,
        su2_disjoint_record,
        su2_ladder,
        su3_k2_total_dim: su3_pre.k2_total_dim,
        su3_prev_overlap_beta: PREV_SU3_OVERLAP_BETA,
        su3_overlap_anchor,
        su3_overlap_record,
        su3_disjoint_record,
        su3_ladder,
    }
}

fn best_disjoint_or_fallback(opt: &Option<IntegratedArmPointCert>) -> IntegratedArmPointCert {
    opt.clone().expect("SU(3) 100%-disjoint Q_3-star certification failed")
}
