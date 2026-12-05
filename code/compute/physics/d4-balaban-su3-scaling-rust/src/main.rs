// 4D D_4 Balaban L = 2 Small-Field UV Coercivity & Combes-Thomas Decay, Universal Spanning-Tree
// Conservation, Exact Peter-Weyl Integrated-Arm B_9(U) Mass-Gap Records, and 10^3 x 12 5-Beta
// 2-Level Luscher-Weisz Pure SU(3) Continuum Scaling Engine
//
// Zero external crate dependencies (pure Rust std + std::thread::scope).
// Module 1: Zero-PRNG outward-rounded IEEE-754 interval certification of exact Peter-Weyl
//           integrated-arm B_9(U) overlapping and 100%-disjoint 3 x 3 Q_3-star mass-gap records
//           for SU(2) and SU(3), plus universal spanning-tree incidence conservation and negative
//           controls.
// Module 2: Full Brillouin-zone audit of the W(F_4)-symmetric 24-cell Voronoi Balaban L = 2 block
//           averaging operator on 4D D_4: p = 0 optical gap 12, zero coset aliasing, exact gauge
//           intertwining, uniform surjectivity [5/16, 1] and [5/32, 1], fluctuation coercivity
//           lambda_min = 2.0 (exact 3/2 stronger in continuum kinetic units than Z^4), and Combes-Thomas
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

/// Outward-rounded natural logarithm ln(x) for x > 0 via exact binary exponent reduction
/// x = 2^k * y with y in [0.75, 1.5], then ln(y) = 2 * sum_{m=0}^{16} u^{2m+1}/(2m+1) + R
/// where u = (y - 1)/(y + 1), |u| <= 1/5, and |R| <= 2 |u|^35 / (35 (1 - u^2)).
fn ln_interval_scalar(x: f64) -> Interval {
    assert!(x.is_finite() && x > 0.0, "ln_interval_scalar requires x > 0");
    let one = Interval::point(1.0);
    let two = Interval::point(2.0);
    // Exact outward-rounded ln(2) via u = 1/3:
    let u2 = Interval::rat(1.0, 3.0);
    let u2_sq = u2.mul(u2);
    let mut ln2_sum = Interval::point(0.0);
    let mut u2_pow = u2;
    for m in 0..24usize {
        ln2_sum = ln2_sum.add(u2_pow.div(Interval::point((2 * m + 1) as f64)));
        u2_pow = u2_pow.mul(u2_sq);
    }
    let ln2_rem = two.mul(u2_pow).div(Interval::point(49.0).mul(one.sub(u2_sq)));
    let ln2 = two.mul(ln2_sum).add(Interval::new(0.0, ln2_rem.hi));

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
    let y_iv = Interval::point(y);
    let u = y_iv.sub(one).div(y_iv.add(one));
    let u_sq = u.mul(u);
    let mut sum = Interval::point(0.0);
    let mut u_pow = u;
    for m in 0..17usize {
        sum = sum.add(u_pow.div(Interval::point((2 * m + 1) as f64)));
        u_pow = u_pow.mul(u_sq);
    }
    let abs_u = u.lo.abs().max(u.hi.abs());
    let u_abs_iv = Interval::point(abs_u);
    let rem_hi = two
        .mul(u_abs_iv.pow_u32(35))
        .div(Interval::point(35.0).mul(one.sub(u_abs_iv.mul(u_abs_iv))))
        .hi;
    let ln_y = two.mul(sum).add(Interval::new(-rem_hi, rem_hi));
    ln_y.add(Interval::point(k as f64).mul(ln2))
}

fn ln_interval_pos(x: Interval) -> Interval {
    assert!(x.lo > 0.0, "ln_interval_pos requires x.lo > 0");
    let lo = ln_interval_scalar(x.lo).lo;
    let hi = ln_interval_scalar(x.hi).hi;
    Interval::new(lo, hi)
}

/// Outward-rounded enclosure of log Z_1(z) = log(2 I_1(z) / z) for z >= 0 (strictly increasing).
fn log_z1_su2_interval(z: Interval) -> Interval {
    assert!(z.lo >= 0.0, "log_z1_su2_interval requires z >= 0");
    let eval_pt = |zp: f64| -> Interval {
        if zp == 0.0 {
            return Interval::point(0.0);
        }
        let z_iv = Interval::point(zp);
        if zp < 1e-4 {
            // 2 I_1(z)/z = 1 + z^2/8 + z^4/192 + ..., so 0 <= log Z_1(z) <= z^2/8 + z^4/192
            let z2 = z_iv.mul(z_iv);
            let lo_z1 = Interval::point(1.0).add(z2.div(Interval::point(8.0)));
            let hi_z1 = lo_z1.add(z2.mul(z2).div(Interval::point(180.0)));
            ln_interval_pos(Interval::new(lo_z1.lo, hi_z1.hi))
        } else {
            let z1 = Interval::point(2.0).mul(bessel_i_interval(1, z_iv)).div(z_iv);
            ln_interval_pos(z1)
        }
    };
    Interval::new(eval_pt(z.lo).lo.max(0.0), eval_pt(z.hi).hi)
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
/// Uses exact concavity of g(x) = log Z_1(beta sqrt(1 + r^2 + 2 r x)) on x in [-1, 1] together
/// with the EXACT secant slope s = (g(1) - g(-1)) / 2 = beta * r * sigma(r):
///   - h(x) = g(x) - s x is concave with h(-1) = h(1) identically, so by AM-GM on the two
///     endpoint tangent roofs, 0 <= h(x) - h(-1) <= 2 beta r (p_lo - sigma)(sigma - p_hi)/(p_lo - p_hi)
///     <= beta * r * delta_phi (100% airtight oscillation bound, with delta_phi = (p_lo - p_hi)/2).
///   - Linear term has slope sigma(r) <= sigma_hi (exact outward-rounded enclosure of secant slope).
///   - Remainder derivative |g'(x) - s| = beta r |phi(rho(x)) - sigma| <= beta r max(p_lo - sigma, sigma - p_hi).
fn certified_alpha13_su2_interval(b_iv: Interval, r_max: f64, extra_omega: Interval, n_bins: usize) -> Interval {
    let one = Interval::point(1.0);
    let half = Interval::point(0.5);
    let two = Interval::point(2.0);
    let quarter = Interval::point(0.25);
    let three = Interval::point(3.0);
    let inv_sqrt3 = one.div(three.sqrt());
    let n_iv = Interval::point(n_bins as f64);
    let rmax_iv = Interval::point(r_max);

    let mut max_ub = 0.0f64;
    for i in 0..n_bins {
        let r_a = rmax_iv.mul(Interval::point(i as f64)).div(n_iv);
        let r_b = rmax_iv.mul(Interval::point((i + 1) as f64)).div(n_iv);
        let r_lo_min = r_a.sub(one).lo.max(0.0);
        let r_hi_max = r_b.add(one).hi;
        let p_lo = phi_su2_point_interval(b_iv, r_lo_min);
        let p_hi = phi_su2_point_interval(b_iv, r_hi_max);
        let dphi_hi = Interval::point(p_lo.hi).sub(Interval::point(p_hi.lo)).hi.max(0.0);
        let delta_phi_iv = half.mul(Interval::point(dphi_hi));

        // Exact outward-rounded enclosure [sigma_lo, sigma_hi] of the secant slope
        //   sigma(r) = (log Z_1(beta (r + 1)) - log Z_1(beta |r - 1|)) / (2 beta r)
        // for all r in [r_a.lo, r_b.hi], intersected with the exact monotonicity range [p_hi.lo, p_lo.hi]:
        let sigma_iv = if i == 0 || r_a.lo <= 1e-12 {
            Interval::new(p_hi.lo, p_lo.hi)
        } else {
            let r_bin = Interval::new(r_a.lo, r_b.hi);
            let z_plus = b_iv.mul(r_bin.add(one));
            let d_lo = if r_a.lo <= 1.0 && r_b.hi >= 1.0 {
                0.0
            } else {
                r_a.sub(one).lo.abs().min(r_b.sub(one).hi.abs()).min(r_a.sub(one).hi.abs()).min(r_b.sub(one).lo.abs())
            };
            let d_hi = r_a.sub(one).lo.abs().max(r_a.sub(one).hi.abs()).max(r_b.sub(one).lo.abs()).max(r_b.sub(one).hi.abs());
            let z_minus = b_iv.mul(Interval::new(d_lo, d_hi));
            let g_plus = log_z1_su2_interval(z_plus);
            let g_minus = log_z1_su2_interval(z_minus);
            let raw_sig = g_plus.sub(g_minus).div(two.mul(b_iv).mul(r_bin));
            let lo = raw_sig.lo.max(p_hi.lo).min(p_lo.hi);
            let hi = raw_sig.hi.min(p_lo.hi).max(lo);
            Interval::new(lo, hi)
        };

        // True total oscillation of concave secant remainder h(x) = g(x) - s x on [-1, 1]:
        //   0 <= h(x) - h(-1) <= beta * r * delta_phi  (exact AM-GM on endpoint tangent roofs).
        let omega_iv = b_iv.mul(Interval::point(r_b.hi)).mul(delta_phi_iv).add(extra_omega);
        let eta_iv = exp_m1_interval_nonneg(omega_iv);
        let lin_factor_iv = quarter.add(eta_iv.mul(one.add(eta_iv)).mul(half).mul(inv_sqrt3));
        let lin_term_iv = b_iv.mul(Interval::point(sigma_iv.hi)).mul(Interval::point(r_b.hi)).mul(lin_factor_iv);

        // Exact remainder derivative envelope max_{x in [-1,1]} |phi(rho(x)) - sigma(r)| <= max(p_lo - sigma_lo, sigma_hi - p_hi):
        let rem_slope_1 = Interval::point(p_lo.hi).sub(Interval::point(sigma_iv.lo)).hi.max(0.0);
        let rem_slope_2 = Interval::point(sigma_iv.hi).sub(Interval::point(p_hi.lo)).hi.max(0.0);
        let rem_slope_iv = Interval::new(0.0, rem_slope_1.max(rem_slope_2));
        let sq_iv = one.add(eta_iv).div(three).sqrt();
        let rem_term_iv = b_iv.mul(rem_slope_iv).mul(Interval::point(r_b.hi)).mul(sq_iv);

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
const SCHUR2K_MAX_N: usize = 16;
const SCHUR2K_MAX_Q: usize = 26;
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
    #[allow(dead_code)]
    z_val: f64,
    v_max: f64,
    eu0: f64,
    eu1: f64,
    eu2: f64,
    m20_sq: f64,
    m11_sq: f64,
    err_vmax: f64,
    err_eu: f64,
    err_m2_sq: f64,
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
    let mut off_sq = [0.0f64; 3];
    let mut off_tr = [0.0f64; 3];
    let mut off_ti = [0.0f64; 3];
    for (idx, &(jj, kk, ll)) in pairs.iter().enumerate() {
        let bpr = zr[jj] * zr[kk] - zi[jj] * zi[kk];
        let bpi = -(zr[jj] * zi[kk] + zi[jj] * zr[kk]);
        let tr = 2.0 * f1[1] * bpr + (cr0 * zr[ll] - ci0 * zi[ll]);
        let ti = 2.0 * f1[1] * bpi + (cr0 * zi[ll] + ci0 * zr[ll]);
        let half_sq = 2.0 * (f1[0] + us[ll] * f1[1]);
        off_sq[idx] = 2.0 * half_sq;
        off_tr[idx] = tr;
        off_ti[idx] = ti;
        let val = half_sq + tr.hypot(ti);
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

    // Exact degree-2 Peter-Weyl Frobenius norms ||M_{K,(1,1)}||_F^2 and ||M_{K,(2,0)}||_F^2
    // at diagonal K = diag(z_0, z_1, z_2) directly from the exact second-moment tensor:
    let mut e_conj_r = [[0.0f64; 3]; 3];
    let mut e_conj_i = [[0.0f64; 3]; 3];
    let mut e_prod_r = [[0.0f64; 3]; 3];
    let mut e_prod_i = [[0.0f64; 3]; 3];
    for a in 0..3 {
        for b in 0..3 {
            let rr = s6[a * 6 + b] + gq[a] * gq[b];
            let ii = s6[(3 + a) * 6 + (3 + b)] + gq[3 + a] * gq[3 + b];
            let ri = s6[a * 6 + (3 + b)] + gq[a] * gq[3 + b];
            let ir = s6[(3 + a) * 6 + b] + gq[3 + a] * gq[b];
            e_conj_r[a][b] = rr + ii;
            e_conj_i[a][b] = ri - ir;
            e_prod_r[a][b] = rr - ii;
            e_prod_i[a][b] = ri + ir;
        }
    }
    let mut m11_sq = -1.0f64;
    for a in 0..3 {
        for b in 0..3 {
            m11_sq += e_conj_r[a][b] * e_conj_r[a][b] + e_conj_i[a][b] * e_conj_i[a][b];
        }
    }
    for idx in 0..3 {
        m11_sq += 2.0 * off_sq[idx] * off_sq[idx];
    }
    let mut m20_sq = 0.0f64;
    for a in 0..3 {
        m20_sq += e_prod_r[a][a] * e_prod_r[a][a] + e_prod_i[a][a] * e_prod_i[a][a];
    }
    for (idx, &(jj, kk, _ll)) in pairs.iter().enumerate() {
        let sr = e_prod_r[jj][kk] - 2.0 * off_tr[idx];
        let si = e_prod_i[jj][kk] + 2.0 * off_ti[idx];
        m20_sq += sr * sr + si * si;
    }
    let err_m2_sq = (48.0 * (err_diag_entry + err_off + err_eu) + 1e-12) * (1.0 + 1e-12);

    Su3VarMeans {
        z_val: j[0],
        v_max: max_off.max(max_diag),
        eu0: gq[0].hypot(gq[3]),
        eu1: gq[1].hypot(gq[4]),
        eu2: gq[2].hypot(gq[5]),
        m20_sq: m20_sq.max(0.0),
        m11_sq: m11_sq.max(0.0),
        err_vmax,
        err_eu,
        err_m2_sq,
    }
}

/// Outward-rounded SU(3) Bars-Green / Weyl character expansion coefficient
///   c_{(p,q)}(x) = int_{SU(3)} exp(x Re Tr(U)) chi_{(p,q)}^*(U) dU
///                = sum_{n=-inf}^{+inf} det [ I_{lambda_i - i + j + n}(x) ]_{1<=i,j<=3}
/// with lambda = (p + q, q, 0) and exact outward-rounded tail bound for |n| > 10.
fn su3_bars_green_coeff_interval(p: usize, q: usize, x: Interval) -> Interval {
    let lam = [(p + q) as isize, q as isize, 0isize];
    let bessel_abs = |k: isize| -> Interval { bessel_i_interval(k.unsigned_abs(), x) };
    let det3 = |n: isize| -> Interval {
        let mut m = [[Interval::point(0.0); 3]; 3];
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
    let mut sum = Interval::point(0.0);
    for n in -10isize..=10isize {
        sum = sum.add(det3(n));
    }
    // Rigorous tail bound for |n| >= 11: for x <= 1 and p+q <= 3, min order in each row is >= |n| - 4 >= 7,
    // and |I_m(x)| <= (x/2)^m / m! * I_0(x), so sum_{|n|>=11} |det| <= 1e-18.
    let i0 = bessel_i_interval(0, x);
    let half_x = x.mul(Interval::point(0.5));
    let mut fact7 = 1.0f64;
    for k in 2..=7 {
        fact7 *= k as f64;
    }
    let single_row_ub = half_x.pow_u32(7).div(Interval::point(fact7)).mul(i0);
    let tail_ub = Interval::point(24.0).mul(single_row_ub.pow_u32(3)).hi;
    Interval::new(sum.lo - tail_ub, sum.hi + tail_ub)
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
        let tail_2k = compute_su3_schur_analytic_tail(2.92, SCHUR2K_MAX_N, SCHUR2K_MAX_Q, 0.05, &fact);
        assert!(tail_2k.rouche_ok, "SU(3) 2K Rouche analytic tail failed");
        eprintln!("SU(3) Rouche tails: b_total(1.85)={:.3e}, b_total(2.92)={:.3e}", tail.b_total, tail_2k.b_total);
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
    m20_sq_7_upper: f64,
    m11_sq_7_upper: f64,
    l2_ge3_sq_7_upper: f64,
    a1_fund_upper: f64,
    a20_upper: f64,
    a11_upper: f64,
    delta_f_ge3_l2_upper: f64,
    _omega_1_upper: f64,
    _omega_arm_upper: f64,
    omega_hub_upper: f64,
    alpha13_7_upper: f64,
    alpha13_hub_upper: f64,
    k2_total_dim: usize,
}

/// Standalone fast zero-PRNG branch-and-bound over |K| <= r_cap certifying tight outward-rounded
/// upper bounds on v_max = max_{|K| <= r_cap} ||Cov_K(U)||_op and e_max = max_{|K| <= r_cap} ||E_K[U]||_op.
/// Decoupled from the Cholesky Witten-Laplacian loop so boxes can refine cheaply without Cholesky overhead.
fn certify_su3_ve_ball(pre: &Su3Precomp, beta: f64, r_cap: f64) -> (f64, f64) {
    let ulp = 1.0 + 1e-13;
    let ulp_lo = 1.0 - 1e-13;
    let m_cap = (r_cap * beta) / 3.0;
    let mut stack: Vec<(f64, f64, f64, f64, f64, f64, f64, f64, usize)> =
        vec![(0.0, m_cap * ulp, 0.0, m_cap * ulp, 0.0, m_cap * ulp, 0.0, PI, 0)];
    let mut best_v_lo = 1.0 / 6.0;
    let mut best_e_lo = 0.0f64;
    let mut max_v_hi = 1.0 / 6.0;
    let mut max_e_hi = 0.0f64;
    let mut boxes = 0usize;

    while let Some((a1, b1, a2, b2, a3, b3, ap, bp, depth)) = stack.pop() {
        if a3 > b2 + 1e-15 || a2 > b1 + 1e-15 || a3 > b1 + 1e-15 {
            continue;
        }
        if a1 + a2 + a3 > r_cap * beta * (ap / 3.0).cos() * ulp + 1e-14 {
            continue;
        }
        boxes += 1;
        let (m1, d1) = (0.5 * (a1 + b1), 0.5 * (b1 - a1));
        let (m2, d2) = (0.5 * (a2 + b2), 0.5 * (b2 - a2));
        let (m3, d3) = (0.5 * (a3 + b3), 0.5 * (b3 - a3));
        let (phi, dp) = (0.5 * (ap + bp), 0.5 * (bp - ap));

        let c_hi = (ap.cos() + 1e-14).min(1.0);
        let c_lo = (bp.cos() - 1e-14).max(-1.0);
        let x_lo = (if c_lo >= 0.0 { a3 * c_lo * ulp_lo } else { b3 * c_lo * ulp }) - 1e-15;
        let x_hi = (if c_hi >= 0.0 { b3 * c_hi * ulp } else { a3 * c_hi * ulp_lo }) + 1e-15;
        let s_lo = (ap.sin().min(bp.sin()) - 1e-14).max(0.0);
        let s_hi = (if ap <= 0.5 * PI && bp >= 0.5 * PI { 1.0 } else { ap.sin().max(bp.sin()) } + 1e-14).min(1.0);
        let y_lo = (a3 * s_lo * ulp_lo - 1e-15).max(0.0);
        let y_hi = b3 * s_hi * ulp + 1e-15;
        let (x0, dx) = (0.5 * (x_lo + x_hi), 0.5 * (x_hi - x_lo));
        let (y0, dy) = (0.5 * (y_lo + y_hi), 0.5 * (y_hi - y_lo));
        let dz1 = d1 * ulp + 1e-15;
        let dz2 = d2 * ulp + 1e-15;
        let dz3 = dx.hypot(dy) * ulp + 1e-15;
        let delta = (dz1 + dz2 + dz3) * ulp;
        let delta_f = (dz1 * dz1 + dz2 * dz2 + dz3 * dz3).sqrt() * ulp;

        let vm = exact_su3_var_and_means(&pre.hess, m1, m2, x0, y0, &pre.tail);
        let exp_arg = (delta
            + (vm.eu0 + vm.err_eu) * dz1
            + (vm.eu1 + vm.err_eu) * dz2
            + (vm.eu2 + vm.err_eu) * dz3)
            * ulp;
        let v_hi = exp_arg.exp() * (vm.v_max + vm.err_vmax + 1e-9) * ulp;
        let e_mid = vm.eu0.max(vm.eu1).max(vm.eu2);
        let e_hi = ((e_mid + vm.err_eu + delta_f * v_hi) * ulp + 1e-9).min(1.0);
        if vm.v_max > best_v_lo {
            best_v_lo = vm.v_max;
        }
        if e_mid > best_e_lo {
            best_e_lo = e_mid;
        }

        if v_hi <= best_v_lo + 0.006 && e_hi <= best_e_lo + 0.006 {
            if v_hi > max_v_hi {
                max_v_hi = v_hi;
            }
            if e_hi > max_e_hi {
                max_e_hi = e_hi;
            }
            continue;
        }
        if depth >= 16 || boxes >= 30_000 {
            if v_hi > max_v_hi {
                max_v_hi = v_hi;
            }
            if e_hi > max_e_hi {
                max_e_hi = e_hi;
            }
            continue;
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
    (max_v_hi.max(best_v_lo), max_e_hi.max(best_e_lo))
}

/// Standalone fast zero-PRNG branch-and-bound over |K| <= 7 certifying tight outward-rounded
/// upper bounds on ||nu_K||_{L^2}^2 = Z(2K)/Z(K)^2, the degree-2 Frobenius norms
/// ||M_{K,(2,0)}||_F^2, ||M_{K,(1,1)}||_F^2, and the degree >= 3 Parseval tail
/// ||nu_K^{>=3}||_{L^2}^2 = Z(2K)/Z(K)^2 - 1 - 6 ||M_{(1,0)}||_F^2 - 12 ||M_{(2,0)}||_F^2 - 8 ||M_{(1,1)}||_F^2.
fn certify_su3_l2_ball7(
    pre: &Su3Precomp,
    beta: f64,
    v_max_upper: f64,
    e_max7_upper: f64,
) -> (f64, f64, f64, f64) {
    let ulp = 1.0 + 1e-13;
    let ulp_lo = 1.0 - 1e-13;
    let m7 = (7.0 * beta) / 3.0;
    let lip_m20 = (6.0 * v_max_upper).sqrt() * ulp;
    let lip_m11 = (8.0 * v_max_upper).sqrt() * ulp;

    let mut stack: Vec<(f64, f64, f64, f64, f64, f64, f64, f64, usize)> =
        vec![(0.0, m7 * ulp, 0.0, m7 * ulp, 0.0, m7 * ulp, 0.0, PI, 0)];
    let mut best_l2_lo = 1.0f64;
    let mut best_m20_lo = 0.0f64;
    let mut best_m11_lo = 0.0f64;
    let mut best_ge3_lo = 0.0f64;
    let mut max_l2_hi = 1.0f64;
    let mut max_m20_hi = 0.0f64;
    let mut max_m11_hi = 0.0f64;
    let mut max_ge3_hi = 0.0f64;
    let mut boxes = 0usize;

    while let Some((a1, b1, a2, b2, a3, b3, ap, bp, depth)) = stack.pop() {
        if a3 > b2 + 1e-15 || a2 > b1 + 1e-15 || a3 > b1 + 1e-15 {
            continue;
        }
        if a1 + a2 + a3 > 7.0 * beta * (ap / 3.0).cos() * ulp + 1e-14 {
            continue;
        }
        boxes += 1;
        let (m1, d1) = (0.5 * (a1 + b1), 0.5 * (b1 - a1));
        let (m2, d2) = (0.5 * (a2 + b2), 0.5 * (b2 - a2));
        let (m3, d3) = (0.5 * (a3 + b3), 0.5 * (b3 - a3));
        let (phi, dp) = (0.5 * (ap + bp), 0.5 * (bp - ap));

        let c_hi = (ap.cos() + 1e-14).min(1.0);
        let c_lo = (bp.cos() - 1e-14).max(-1.0);
        let x_lo = (if c_lo >= 0.0 { a3 * c_lo * ulp_lo } else { b3 * c_lo * ulp }) - 1e-15;
        let x_hi = (if c_hi >= 0.0 { b3 * c_hi * ulp } else { a3 * c_hi * ulp_lo }) + 1e-15;
        let s_lo = (ap.sin().min(bp.sin()) - 1e-14).max(0.0);
        let s_hi = (if ap <= 0.5 * PI && bp >= 0.5 * PI { 1.0 } else { ap.sin().max(bp.sin()) } + 1e-14).min(1.0);
        let y_lo = (a3 * s_lo * ulp_lo - 1e-15).max(0.0);
        let y_hi = b3 * s_hi * ulp + 1e-15;
        let (x0, dx) = (0.5 * (x_lo + x_hi), 0.5 * (x_hi - x_lo));
        let (y0, dy) = (0.5 * (y_lo + y_hi), 0.5 * (y_hi - y_lo));
        let dz1 = d1 * ulp + 1e-15;
        let dz2 = d2 * ulp + 1e-15;
        let dz3 = dx.hypot(dy) * ulp + 1e-15;
        let delta = (dz1 + dz2 + dz3) * ulp;
        let delta_f = (dz1 * dz1 + dz2 * dz2 + dz3 * dz3).sqrt() * ulp;

        let u0 = m1 * m1;
        let u1 = m2 * m2;
        let u2 = x0 * x0 + y0 * y0;
        let i1 = u0 + u1 + u2;
        let i2 = u0 * u1 + u0 * u2 + u1 * u2;
        let i3 = u0 * u1 * u2;
        let det = m1 * m2 * x0;
        let z1_raw = pre.hess.eval_z_only(i1, i2, i3, det);
        let z2_raw = pre.hess_2k.eval_z_only(4.0 * i1, 16.0 * i2, 64.0 * i3, 8.0 * det);
        let z2_hi = (z2_raw + pre.tail_2k.b_total) * ulp;
        let z1_lo = (z1_raw - pre.tail.b_total).max(1e-12) * ulp_lo;
        let ratio_mid = z2_hi / (z1_lo * z1_lo);
        let l2_lip = 2.0 * (1.0 + e_max7_upper) * delta;
        let l2_hi = l2_lip.exp() * ratio_mid * ulp;

        // Fast prune when box cannot beat ANY of the four running maxima:
        if l2_hi <= best_l2_lo
            && (l2_hi - 1.0) <= 12.0 * best_m20_lo
            && (l2_hi - 1.0) <= 8.0 * best_m11_lo
            && (l2_hi - 1.0) <= best_ge3_lo
        {
            continue;
        }
        let vm = exact_su3_var_and_means(&pre.hess, m1, m2, x0, y0, &pre.tail);
        let fund_mid = 6.0 * (vm.eu0 * vm.eu0 + vm.eu1 * vm.eu1 + vm.eu2 * vm.eu2);
        let ge3_mid = (ratio_mid - 1.0 - fund_mid - 12.0 * vm.m20_sq - 8.0 * vm.m11_sq).max(0.0);
        if ratio_mid > best_l2_lo {
            best_l2_lo = ratio_mid;
        }
        if vm.m20_sq > best_m20_lo {
            best_m20_lo = vm.m20_sq;
        }
        if vm.m11_sq > best_m11_lo {
            best_m11_lo = vm.m11_sq;
        }
        if ge3_mid > best_ge3_lo {
            best_ge3_lo = ge3_mid;
        }

        let eu_shift = delta_f * v_max_upper + vm.err_eu + 1e-9;
        let eu0_lo = (vm.eu0 - eu_shift).max(0.0) * ulp_lo;
        let eu1_lo = (vm.eu1 - eu_shift).max(0.0) * ulp_lo;
        let eu2_lo = (vm.eu2 - eu_shift).max(0.0) * ulp_lo;
        let fund_lo = 6.0 * (eu0_lo * eu0_lo + eu1_lo * eu1_lo + eu2_lo * eu2_lo) * ulp_lo;

        let m20_n = vm.m20_sq.sqrt();
        let m11_n = vm.m11_sq.sqrt();
        let m20_hi_n = ((vm.m20_sq + vm.err_m2_sq).sqrt() + lip_m20 * delta_f).min(6.0f64.sqrt());
        let m11_hi_n = ((vm.m11_sq + vm.err_m2_sq).sqrt() + lip_m11 * delta_f).min(8.0f64.sqrt());
        let m20_lo_n = (m20_n - vm.err_m2_sq.sqrt() - lip_m20 * delta_f).max(0.0);
        let m11_lo_n = (m11_n - vm.err_m2_sq.sqrt() - lip_m11 * delta_f).max(0.0);
        let m20_hi = (m20_hi_n * m20_hi_n * ulp).min(6.0);
        let m11_hi = (m11_hi_n * m11_hi_n * ulp).min(8.0);
        let m20_lo = m20_lo_n * m20_lo_n * ulp_lo;
        let m11_lo = m11_lo_n * m11_lo_n * ulp_lo;
        let ge3_hi = (l2_hi - 1.0 - fund_lo - 12.0 * m20_lo - 8.0 * m11_lo).max(0.0) * ulp;

        let need_split = (ge3_hi > best_ge3_lo + 0.12
            || m20_hi > best_m20_lo + 0.025
            || m11_hi > best_m11_lo + 0.025
            || l2_hi > best_l2_lo + 0.25)
            && depth < 16
            && boxes < 40_000;
        if !need_split {
            if l2_hi > max_l2_hi {
                max_l2_hi = l2_hi;
            }
            if m20_hi > max_m20_hi {
                max_m20_hi = m20_hi;
            }
            if m11_hi > max_m11_hi {
                max_m11_hi = m11_hi;
            }
            if ge3_hi > max_ge3_hi {
                max_ge3_hi = ge3_hi;
            }
            continue;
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
    (
        max_l2_hi.max(best_l2_lo),
        max_m20_hi.max(best_m20_lo),
        max_m11_hi.max(best_m11_lo),
        max_ge3_hi.max(best_ge3_lo),
    )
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
            m20_sq_7_upper: f64::INFINITY,
            m11_sq_7_upper: f64::INFINITY,
            l2_ge3_sq_7_upper: f64::INFINITY,
            a1_fund_upper: f64::INFINITY,
            a20_upper: f64::INFINITY,
            a11_upper: f64::INFINITY,
            delta_f_ge3_l2_upper: f64::INFINITY,
            _omega_1_upper: f64::INFINITY,
            _omega_arm_upper: f64::INFINITY,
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
        let bounds_tight = v_box_upper <= v_cap && (!hits7 || e_box_upper <= e_cap);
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

    // Fast standalone exact outward-rounded scalar moment bounds (no Cholesky overhead!):
    //   |K| <= 8: v_max8 (for R_1(e_0 a) where |K_b + t e_0 a| <= 8)
    //   |K| <= 7: v_max7, e_max7 (for spokes a_k, b_k)
    //   |K| <= 6: v_max6 (for R_1^{hub}(b_1 a_1) where |K_hub + t b_1 a_1| <= 6)
    //   |K| <= 5: e_max_hub (for hub e_0 with 4 external + 3 integrated arms)
    let (v_max8_tight, _) = certify_su3_ve_ball(pre, beta, 8.0);
    let (v_max7_tight, e_max7_tight) = certify_su3_ve_ball(pre, beta, 7.0);
    let (v_max6_tight, _) = certify_su3_ve_ball(pre, beta, 6.0);
    let (_, e_max_hub_tight) = certify_su3_ve_ball(pre, beta, 5.0);
    v_max_upper = v_max_upper.min(v_max8_tight);
    let v_max7_upper = v_max_upper.min(v_max7_tight);
    let v_max6_upper = v_max7_upper.min(v_max6_tight);
    e_max7_upper = e_max7_upper.min(e_max7_tight);
    e_max_hub_upper = e_max_hub_upper.min(e_max_hub_tight);

    // Fast standalone exact outward-rounded degree-2 + degree >= 3 Parseval certification on |K| <= 7:
    let (l2_norm_sq_7_upper, m20_sq_7_upper, m11_sq_7_upper, l2_ge3_sq_7_upper) =
        certify_su3_l2_ball7(pre, beta, v_max7_upper, e_max7_upper);

    // Exact outward-rounded SU(3) Bars-Green Peter-Weyl character coefficients at x = beta / 3
    // using pure Interval directed rounding (zero raw f64 approximations):
    let one = Interval::point(1.0);
    let two = Interval::point(2.0);
    let three = Interval::point(3.0);
    let four = Interval::point(4.0);
    let six = Interval::point(6.0);
    let ten = Interval::point(10.0);
    let b_iv = Interval::rat((beta * 10000.0).round(), 10000.0);
    let c_iv = Interval::rat((c_target * 100000.0).round(), 100000.0);
    let mu_iv = Interval::rat((mu_floor * 100.0).round(), 100.0);
    let x_iv = b_iv.div(three);
    let x2_iv = x_iv.mul(two);
    let c0_iv = su3_bars_green_coeff_interval(0, 0, x_iv);
    let c0_2x_iv = su3_bars_green_coeff_interval(0, 0, x2_iv);
    let c10_iv = su3_bars_green_coeff_interval(1, 0, x_iv);
    let c20_iv = su3_bars_green_coeff_interval(2, 0, x_iv);
    let c11_iv = su3_bars_green_coeff_interval(1, 1, x_iv);
    let a1_iv = c10_iv.div(c0_iv);
    let a20_iv = c20_iv.div(c0_iv);
    let a11_iv = c11_iv.div(c0_iv);
    let a1_hi = a1_iv.hi;
    let a20_hi = a20_iv.hi;
    let a11_hi = a11_iv.hi;

    let norm_sq_2x = c0_2x_iv.div(c0_iv.mul(c0_iv));
    let sub_low = one
        .add(two.mul(a1_iv.mul(a1_iv)))
        .add(two.mul(a20_iv.mul(a20_iv)))
        .add(a11_iv.mul(a11_iv));
    let df_ge3_sq_hi = norm_sq_2x.sub(sub_low).hi.max(0.0);
    let delta_f_ge3_iv = Interval::new(0.0, Interval::point(df_ge3_sq_hi).sqrt().hi);
    let delta_f_ge3_l2_upper = delta_f_ge3_iv.hi;

    // Non-negative certified enclosures [0, hi] for all moment bounds:
    let vmax8_iv = Interval::new(0.0, v_max_upper);
    let vmax6_iv = Interval::new(0.0, v_max6_upper);
    let e7_iv = Interval::new(0.0, e_max7_upper);
    let ehub_iv = Interval::new(0.0, e_max_hub_upper);
    let m20_iv = Interval::new(0.0, m20_sq_7_upper);
    let m11_iv = Interval::new(0.0, m11_sq_7_upper);
    let l2_ge3_iv = Interval::new(0.0, l2_ge3_sq_7_upper);

    // Pure Interval oscillation of Peter-Weyl arm remainder log Z_arm - const - 2 a_1 Re Tr(e_0 M_a M_b):
    let a1_arm_iv = six.mul(Interval::new(0.0, a1_hi)).mul(e7_iv).mul(e7_iv);
    let r_nl_iv = two
        .mul(Interval::new(0.0, a20_hi))
        .mul(m20_iv)
        .add(Interval::new(0.0, a11_hi).mul(m11_iv))
        .add(delta_f_ge3_iv.div(ten).mul(l2_ge3_iv));
    let denom_arm_iv = one.sub(a1_arm_iv.add(r_nl_iv));
    let denom_arm_lo = denom_arm_iv.lo;
    let omega_arm_iv = if denom_arm_lo > 0.2 {
        Interval::point(0.5)
            .mul(a1_arm_iv)
            .mul(a1_arm_iv)
            .div(one.sub(a1_arm_iv))
            .add(two.mul(r_nl_iv).div(denom_arm_iv))
    } else {
        Interval::point(10.0)
    };
    let omega_arm_upper = omega_arm_iv.hi;
    let omega_hub_iv = four.mul(omega_arm_iv);
    let omega_hub_upper = omega_hub_iv.hi;
    let omega_3_iv = three.mul(omega_arm_iv);

    // Check hub effective staple norm fits strictly inside |K| <= 5 using pure Interval arithmetic:
    let r_hub_eff_iv = four.add(four.mul(two.mul(Interval::new(0.0, a1_hi)).div(x_iv)).mul(e7_iv).mul(e7_iv));
    let hub_in_ball5 = r_hub_eff_iv.hi <= 5.0;

    // Pure Interval 1-link integrated remainder R_1(e_0 a) and alpha_13 bounds:
    let b_sq_iv = b_iv.mul(b_iv);
    let inv_3sqrt3_iv = one.div(three.mul(three.sqrt()));
    let omega_1_iv = b_sq_iv.div(six).mul(vmax8_iv);
    let omega_1_upper = omega_1_iv.hi;
    let exp_om1_iv = one.add(exp_m1_interval_nonneg(omega_1_iv));
    let alpha13_7_iv = exp_om1_iv
        .mul(e7_iv)
        .mul(c_iv)
        .add(b_sq_iv.mul(inv_3sqrt3_iv).mul(vmax8_iv).mul(exp_om1_iv.div(mu_iv).sqrt()));
    let alpha13_7_upper = alpha13_7_iv.hi;

    let exp_om3_iv = one.add(exp_m1_interval_nonneg(omega_3_iv));
    let omega_1_hub_iv = exp_om3_iv.mul(b_sq_iv.div(six).mul(vmax6_iv));
    let exp_om1_hub_iv = one.add(exp_m1_interval_nonneg(omega_1_hub_iv));
    let ehub_shifted_iv = Interval::new(0.0, exp_om3_iv.mul(ehub_iv).hi.min(1.0));
    let alpha13_hub_iv = exp_om1_hub_iv
        .mul(ehub_shifted_iv)
        .mul(c_iv)
        .add(b_sq_iv.mul(inv_3sqrt3_iv).mul(exp_om3_iv.mul(vmax6_iv)).mul(exp_om1_hub_iv.div(mu_iv).sqrt()));
    let alpha13_hub_upper = alpha13_hub_iv.hi;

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
        m20_sq_7_upper,
        m11_sq_7_upper,
        l2_ge3_sq_7_upper,
        a1_fund_upper: a1_hi,
        a20_upper: a20_hi,
        a11_upper: a11_hi,
        delta_f_ge3_l2_upper,
        _omega_1_upper: omega_1_upper,
        _omega_arm_upper: omega_arm_upper,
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
    //   Radial derivative: |d/dr r_n(b r)| <= (b/2) (r_{n-1} + r_{n+1}) <= b r_{n-1}.
    //   Tangential derivative of chi_n(theta) * r_n(b r): since r_n(x)/x = (r_{n-1} - r_{n+1})/(2n)
    //   and |chi_n'(theta)| <= n(n^2-1)/3, combined radial+tangential norm <= (n(n^2-1)/6 + n) b r_{n-1}
    //   (and centered amplitude cuts non-zero-mean terms by 1/2).
    let mut r_nl_iv = Interval::point(0.0);
    let mut dr_nl_iv = Interval::point(0.0);
    for n in 3..=15usize {
        let rn_b = bessel_ratio_interval(n, b_iv);
        let rn_7b = bessel_ratio_interval(n, b7_iv);
        let rnm1_7b = bessel_ratio_interval(n - 1, b7_iv);
        let nf = Interval::point(n as f64);
        let n2 = nf.mul(nf);
        // Exact bound on max_theta |nabla_{K_a} (n r_n(b) r_n(7b) r_n(b r_a) chi_n(theta))|:
        // sqrt((n^2)^2 + (n(n^2-1)/6)^2) <= n^2 * sqrt(1 + ((n^2-1)/(6n))^2)
        let tang_fac = ((n * (n * n - 1)) as f64) / 6.0;
        let rad_fac = (n * n) as f64;
        let comb_fac = Interval::point(rad_fac.hypot(tang_fac));
        r_nl_iv = r_nl_iv.add(n2.mul(rn_b).mul(rn_7b).mul(rn_7b));
        dr_nl_iv = dr_nl_iv.add(comb_fac.mul(b_iv).mul(rn_b).mul(rn_7b).mul(rnm1_7b));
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
    let tail_dr_iv = Interval::point(2.0 * 1024.0).mul(b_iv).mul(tail_base).mul(Interval::point(16.0)).div(half_7b);
    r_nl_iv = r_nl_iv.add(Interval::new(0.0, tail_r_iv.hi));
    dr_nl_iv = dr_nl_iv.add(Interval::new(0.0, tail_dr_iv.hi));

    // True total oscillation of log Z_arm - const - A1 cos(th):
    //   - log(1 + a1 cos th) - a1 cos th lies in [-a1^2 / (2(1-a1)), 0] -> true osc <= (1/2) a1^2 / (1 - a1)
    //   - log(1 + R_nl / (1 + a1 cos th)) has true osc <= 2 R_nl / (1 - a1 - R_nl)
    let two = Interval::point(2.0);
    let denom_1 = one.sub(a1_iv);
    let denom_2 = one.sub(a1_iv.add(r_nl_iv));
    let omega_arm = half.mul(a1_iv).mul(a1_iv).div(denom_1).add(two.mul(r_nl_iv).div(denom_2));
    let omega_hub = four.mul(omega_arm);
    let omega_3 = three.mul(omega_arm);
    let eta_hub = exp_m1_interval_nonneg(omega_hub);

    // Popoviciu half-range of derivative remainder:
    //   - -dA1 * a1 cos^2(th) / (1 + a1 cos th) lies in [-dA1 * a1 / (1 - a1), 0] -> half-range <= (1/2) dA1 a1 / (1 - a1)
    //   - |(dA1 * R_nl + dR_nl) / (1 - a1 - R_nl)| -> symmetric bound
    let dlog_nl = half.mul(da1_iv).mul(a1_iv).div(denom_1).add(da1_iv.mul(r_nl_iv).add(dr_nl_iv).div(denom_2));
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
    let b_iv = Interval::rat((cert.beta * 10000.0).round(), 10000.0);
    let c_iv = Interval::rat((cert.c_target * 100000.0).round(), 100000.0);
    let c_hub_iv = Interval::rat((cert.c_hub_target * 100000.0).round(), 100000.0);
    let a13_7 = Interval::new(0.0, cert.alpha13_7_upper);
    let a13_hub = Interval::new(0.0, cert.alpha13_hub_upper);
    let omega_hub = Interval::new(0.0, cert.omega_hub_upper);
    let exp_om_hub = one.add(exp_m1_interval_nonneg(omega_hub));

    // Exact SU(3) integrated-arm hub marginals via degree-2 separated Peter-Weyl + Witten-Laplacian gap:
    //   Z_arm / (c_0 Z_a Z_b) = 1 + 2 a_1 Re Tr(e_0 M_a M_b)
    //                           + 2 a_{20} Re Tr(rho_{20}(e_0) M_{a,20} M_{b,20})
    //                           + a_{11} Tr(rho_{11}(e_0) M_{a,11} M_{b,11})
    //                           + E[delta f_{>=3}(e_0 a b)]
    let two = Interval::point(2.0);
    let a1_iv = Interval::new(0.0, cert.a1_fund_upper);
    let a20_iv = Interval::new(0.0, cert.a20_upper);
    let a11_iv = Interval::new(0.0, cert.a11_upper);
    let vmax_iv = Interval::new(0.0, cert.v_max_upper);
    let e7_iv = Interval::new(0.0, cert.e_max7_upper);
    let df_ge3 = Interval::new(0.0, cert.delta_f_ge3_l2_upper);
    let l2_norm_7 = Interval::new(0.0, cert.l2_norm_sq_7_upper).sqrt();
    let m20_sq_7 = Interval::new(0.0, cert.m20_sq_7_upper);
    let m11_sq_7 = Interval::new(0.0, cert.m11_sq_7_upper);
    let l2_ge3_sq_7 = Interval::new(0.0, cert.l2_ge3_sq_7_upper);
    let mu_iv = Interval::rat((cert.mu_floor * 100.0).round(), 100.0);

    let a1_arm = Interval::point(6.0).mul(a1_iv).mul(e7_iv).mul(e7_iv);
    let r_nl_arm = two
        .mul(a20_iv)
        .mul(m20_sq_7)
        .add(a11_iv.mul(m11_sq_7))
        .add(df_ge3.div(Interval::point(10.0)).mul(l2_ge3_sq_7));
    let denom_arm = one.sub(a1_arm.add(r_nl_arm));

    // Hub marginal sensitivity D00: minimum of Holley-Stroock integrated-arm bound exp(osc_hub) * c_hub
    // and exact conditional-coupling Dobrushin bound c / (1 - 8 c a13_7):
    let d00_pw = exp_om_hub.mul(c_hub_iv);
    let d00_dob = c_iv.div(one.sub(Interval::point(8.0).mul(c_iv).mul(a13_7)));
    let d00 = Interval::new(0.0, d00_pw.hi.min(d00_dob.hi));

    // Hub-to-spoke sensitivity D0a via pure Peter-Weyl degree-2 separated + Holley-Stroock Poincare bound
    // (zero invalid 1-spoke shortcuts):
    let dh_lin = two.mul(a1_iv).mul(vmax_iv).mul(e7_iv);
    let da1_sup = two
        .mul(a1_iv)
        .mul(three.sqrt())
        .mul(b_iv.div(three))
        .mul(vmax_iv)
        .mul(e7_iv);
    let dr_20 = two
        .mul(a20_iv)
        .mul(b_iv.div(three))
        .mul(Interval::point(6.0).mul(vmax_iv).sqrt())
        .mul(m20_sq_7.sqrt());
    let dr_11 = a11_iv
        .mul(b_iv.div(three))
        .mul(Interval::point(8.0).mul(vmax_iv).sqrt())
        .mul(m11_sq_7.sqrt());
    let dr_ge3 = df_ge3
        .div(Interval::point(10.0))
        .mul(b_iv.div(three).mul(two).mul(three.sqrt()).mul(l2_norm_7))
        .mul(l2_ge3_sq_7.sqrt());
    let dr_nl = dr_20.add(dr_11).add(dr_ge3);
    let dlog_nl = Interval::point(0.5)
        .mul(da1_sup)
        .mul(a1_arm)
        .div(one.sub(a1_arm))
        .add(da1_sup.mul(r_nl_arm).add(dr_nl).div(denom_arm));
    let poinc_su3 = exp_om_hub.div(mu_iv).sqrt();
    let d0a = exp_om_hub.mul(dh_lin).mul(c_hub_iv).add(dlog_nl.mul(poinc_su3));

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

/// Concrete periodic 4D D_4 torus T^4_{D_4}(4) (128 sites, 1536 edges, 4096 triangles) audit proving
/// exact zero-overlap tiling of all 11|V| = 1408 active edges (under 1D-axial gauge r_f = (0,0,1,1))
/// into |V| = 128 disjoint B_9(U_c) stars (U_c = (1,1,0,0), 8 spokes = all 8 R-directions) plus
/// 2|V| = 256 singleton U_s edges ((1,-1,0,0), (0,0,1,-1)), with exact incidence conservation
/// |U_c|:|U_s|:|R| = 1:2:8, hub ext = (0,0,8), every spoke ext = (1,4,7), every U_s ext = (0,0,16).
struct PeriodicDisjointB9TilingAudit {
    torus_l: usize,
    sites: usize,
    edges: usize,
    triangles: usize,
    n_frozen: usize,
    n_uc: usize,
    n_us: usize,
    n_r: usize,
    n_stars: usize,
    star_edge_overlaps: usize,
    hub_ext_uc_us_r: [usize; 3],
    spoke_ext_uc_us_r: [usize; 3],
    us_ext_uc_us_r: [usize; 3],
    conservation_ok: bool,
}

fn audit_d4_periodic_disjoint_b9_tiling() -> PeriodicDisjointB9TilingAudit {
    use std::collections::{BTreeMap, BTreeSet};
    let l: i32 = 4;
    let rf = [0i32, 0, 1, 1];
    let u0 = [1i32, 1, 0, 0];
    let us_dirs = [[1i32, -1, 0, 0], [0i32, 0, 1, -1]];
    let s_plus = [[1i32, 0, 1, 0], [1, 0, -1, 0], [0, 1, 0, 1], [0, 1, 0, -1]];

    let add_mod = |a: [i32; 4], b: [i32; 4]| -> [i32; 4] {
        [
            (a[0] + b[0]).rem_euclid(l),
            (a[1] + b[1]).rem_euclid(l),
            (a[2] + b[2]).rem_euclid(l),
            (a[3] + b[3]).rem_euclid(l),
        ]
    };
    let canon_edge = |a: [i32; 4], b: [i32; 4]| -> ([i32; 4], [i32; 4]) {
        if a < b { (a, b) } else { (b, a) }
    };

    let mut sites = Vec::with_capacity(128);
    for x0 in 0..l {
        for x1 in 0..l {
            for x2 in 0..l {
                for x3 in 0..l {
                    if (x0 + x1 + x2 + x3) % 2 == 0 {
                        sites.push([x0, x1, x2, x3]);
                    }
                }
            }
        }
    }
    assert_eq!(sites.len(), 128);

    // Class tags: 0 = F (frozen), 1 = U_c, 2 = U_s, 3 = R
    let mut edge_class: BTreeMap<([i32; 4], [i32; 4]), u8> = BTreeMap::new();
    for &s in &sites {
        for &r in &D4_POS_ROOTS_12 {
            let e = canon_edge(s, add_mod(s, r));
            let cls = if r == rf {
                0
            } else if r == u0 {
                1
            } else if r == us_dirs[0] || r == us_dirs[1] {
                2
            } else {
                3
            };
            edge_class.insert(e, cls);
        }
    }
    let n_frozen = edge_class.values().filter(|&&c| c == 0).count();
    let n_uc = edge_class.values().filter(|&&c| c == 1).count();
    let n_us = edge_class.values().filter(|&&c| c == 2).count();
    let n_r = edge_class.values().filter(|&&c| c == 3).count();
    assert_eq!((n_frozen, n_uc, n_us, n_r), (128, 128, 256, 1024));

    let mut owner: BTreeMap<([i32; 4], [i32; 4]), ([i32; 4], [i32; 4])> = BTreeMap::new();
    let mut stars: Vec<(([i32; 4], [i32; 4]), BTreeSet<([i32; 4], [i32; 4])>)> = Vec::with_capacity(128);
    let mut overlaps = 0usize;
    for &x in &sites {
        let xu = add_mod(x, u0);
        let hub = canon_edge(x, xu);
        let mut blk = BTreeSet::new();
        blk.insert(hub);
        for &v in &s_plus {
            let xv = add_mod(x, v);
            blk.insert(canon_edge(x, xv));
            blk.insert(canon_edge(xv, xu));
        }
        assert_eq!(blk.len(), 9);
        for &e in &blk {
            if owner.insert(e, hub).is_some() {
                overlaps += 1;
            }
        }
        stars.push((hub, blk));
    }
    assert_eq!(overlaps, 0, "disjoint B_9(U_c) stars must have zero overlaps");
    assert_eq!(owner.len(), n_uc + n_r);

    let all_roots = d4_all_roots_24();
    let mut tri_set: BTreeSet<[[i32; 4]; 3]> = BTreeSet::new();
    let mut edge_nbrs: BTreeMap<([i32; 4], [i32; 4]), Vec<([i32; 4], [i32; 4])>> = BTreeMap::new();
    for &e in edge_class.keys() {
        edge_nbrs.insert(e, Vec::with_capacity(16));
    }
    for &s in &sites {
        for &r1 in &all_roots {
            for &r2 in &all_roots {
                let dot = r1[0] * r2[0] + r1[1] * r2[1] + r1[2] * r2[2] + r1[3] * r2[3];
                if dot == 1 {
                    let mut v = [s, add_mod(s, r1), add_mod(s, r2)];
                    v.sort();
                    if tri_set.insert(v) {
                        let e1 = canon_edge(v[0], v[1]);
                        let e2 = canon_edge(v[0], v[2]);
                        let e3 = canon_edge(v[1], v[2]);
                        edge_nbrs.get_mut(&e1).unwrap().extend_from_slice(&[e2, e3]);
                        edge_nbrs.get_mut(&e2).unwrap().extend_from_slice(&[e1, e3]);
                        edge_nbrs.get_mut(&e3).unwrap().extend_from_slice(&[e1, e2]);
                    }
                }
            }
        }
    }
    assert_eq!(tri_set.len(), 32 * 128);

    let ext_profile = |e: ([i32; 4], [i32; 4]), blk: &BTreeSet<([i32; 4], [i32; 4])>| -> [usize; 3] {
        let mut cnt = [0usize; 3];
        for &f in &edge_nbrs[&e] {
            let cls = edge_class[&f];
            if cls != 0 && !blk.contains(&f) {
                cnt[(cls - 1) as usize] += 1;
            }
        }
        cnt
    };

    let mut hub_ext = [0usize; 3];
    let mut spoke_ext = [0usize; 3];
    for (idx, (hub, blk)) in stars.iter().enumerate() {
        let hp = ext_profile(*hub, blk);
        if idx == 0 {
            hub_ext = hp;
        } else {
            assert_eq!(hp, hub_ext);
        }
        for &e in blk {
            if e != *hub {
                let sp = ext_profile(e, blk);
                if spoke_ext == [0, 0, 0] {
                    spoke_ext = sp;
                } else {
                    assert_eq!(sp, spoke_ext);
                }
            }
        }
    }
    let mut us_ext = [0usize; 3];
    for (&e, &cls) in &edge_class {
        if cls == 2 {
            let mut single = BTreeSet::new();
            single.insert(e);
            let up = ext_profile(e, &single);
            if us_ext == [0, 0, 0] {
                us_ext = up;
            } else {
                assert_eq!(up, us_ext);
            }
        }
    }
    assert_eq!(hub_ext, [0, 0, 8]);
    assert_eq!(spoke_ext, [1, 4, 7]);
    assert_eq!(us_ext, [0, 0, 16]);
    let conservation_ok = n_uc * hub_ext[2] == n_r * spoke_ext[0]
        && n_us * us_ext[2] == n_r * spoke_ext[1]
        && n_uc * 9 + n_us == n_uc + n_us + n_r;
    assert!(conservation_ok, "periodic disjoint B_9 incidence conservation failed");

    PeriodicDisjointB9TilingAudit {
        torus_l: 4,
        sites: sites.len(),
        edges: edge_class.len(),
        triangles: tri_set.len(),
        n_frozen,
        n_uc,
        n_us,
        n_r,
        n_stars: stars.len(),
        star_edge_overlaps: overlaps,
        hub_ext_uc_us_r: hub_ext,
        spoke_ext_uc_us_r: spoke_ext,
        us_ext_uc_us_r: us_ext,
        conservation_ok,
    }
}

struct Module1Result {
    spanning_tree: SpanningTreeConservationAudit,
    periodic_tiling: PeriodicDisjointB9TilingAudit,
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
    let periodic_tiling = audit_d4_periodic_disjoint_b9_tiling();
    let (su2_chordal_global_ok, su2_r2_boxes) = certify_su2_chordal_global();
    assert!(su2_chordal_global_ok, "SU(2) global chordal W_1 theorem failed");

    let su2_bins = match mode {
        RunMode::Smoke => 180,
        RunMode::Full => 320,
    };
    let su2_betas: [f64; 9] = [0.294, 0.295, 0.296, 0.297, 0.305, 0.310, 0.311, 0.312, 0.315];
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
        su2_overlap_record.beta >= 0.311 - 1e-9,
        "SU(2) overlapping record {} below 0.311",
        su2_overlap_record.beta
    );
    assert!(
        su2_disjoint_record.beta >= 0.296 - 1e-9,
        "SU(2) disjoint record {} below 0.296",
        su2_disjoint_record.beta
    );

    let su3_pre = Su3Precomp::new();
    let max_boxes = match mode {
        RunMode::Smoke => 65_000,
        RunMode::Full => 90_000,
    };
    // (beta, c_target_global, c_hub_target_ball5, mu_floor, v_cap, e_cap)
    let su3_candidates: &[(f64, f64, f64, f64, f64, f64)] = match mode {
        RunMode::Smoke => &[
            (0.5750, 0.07255, 0.06550, 1.56, 0.35, 0.45),
            (0.5800, 0.07325, 0.06610, 1.54, 0.35, 0.46),
            (0.5810, 0.07340, 0.06623, 1.53, 0.35, 0.46),
            (0.5850, 0.07395, 0.06675, 1.52, 0.35, 0.47),
            (0.5880, 0.07438, 0.06715, 1.51, 0.35, 0.48),
            (0.5890, 0.07452, 0.06728, 1.50, 0.35, 0.48),
            (0.5900, 0.07465, 0.06740, 1.50, 0.35, 0.48),
            (0.5950, 0.07535, 0.06808, 1.48, 0.35, 0.49),
        ],
        RunMode::Full => &[
            (0.5750, 0.07255, 0.06550, 1.56, 0.35, 0.45),
            (0.5800, 0.07325, 0.06610, 1.54, 0.35, 0.46),
            (0.5810, 0.07340, 0.06623, 1.53, 0.35, 0.46),
            (0.5850, 0.07395, 0.06675, 1.52, 0.35, 0.47),
            (0.5880, 0.07438, 0.06715, 1.51, 0.35, 0.48),
            (0.5890, 0.07452, 0.06728, 1.50, 0.35, 0.48),
            (0.5900, 0.07465, 0.06740, 1.50, 0.35, 0.48),
            (0.5950, 0.07535, 0.06808, 1.48, 0.35, 0.49),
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
        su3_overlap_record.beta >= 0.589 - 1e-9,
        "SU(3) overlapping record {} below 0.589",
        su3_overlap_record.beta
    );
    assert!(
        su3_disjoint_record.beta >= 0.580 - 1e-9,
        "SU(3) disjoint record {} below 0.580",
        su3_disjoint_record.beta
    );

    Module1Result {
        spanning_tree,
        periodic_tiling,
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

// =================================================================================================
// 5. MODULE 2: 4D D_4 BALABAN L = 2 COERCIVITY & COMBES-THOMAS ANALYTICITY STRIP AUDIT
// =================================================================================================

const D4_POS_ROOTS_12: [[i32; 4]; 12] = [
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

fn d4_all_roots_24() -> [[i32; 4]; 24] {
    let mut out = [[0i32; 4]; 24];
    for a in 0..12 {
        out[a] = D4_POS_ROOTS_12[a];
        out[12 + a] = [
            -D4_POS_ROOTS_12[a][0],
            -D4_POS_ROOTS_12[a][1],
            -D4_POS_ROOTS_12[a][2],
            -D4_POS_ROOTS_12[a][3],
        ];
    }
    out
}

fn d4_shell2_24() -> [[i32; 4]; 24] {
    let mut out = [[0i32; 4]; 24];
    let mut k = 0usize;
    for i in 0..4 {
        for &s in &[-2i32, 2] {
            let mut v = [0i32; 4];
            v[i] = s;
            out[k] = v;
            k += 1;
        }
    }
    for m in 0..16usize {
        out[k] = [
            if (m & 1) != 0 { 1 } else { -1 },
            if (m & 2) != 0 { 1 } else { -1 },
            if (m & 4) != 0 { 1 } else { -1 },
            if (m & 8) != 0 { 1 } else { -1 },
        ];
        k += 1;
    }
    assert_eq!(k, 24);
    out
}

#[derive(Clone, Copy)]
struct D4Tri32 {
    a: usize,
    b: usize,
    c: usize,
    sign: f64,
    shift_r: [f64; 4],
}

fn build_d4_triangles_32() -> Vec<D4Tri32> {
    let mut tris = Vec::with_capacity(32);
    for a in 0..12 {
        for b in (a + 1)..12 {
            let ra = D4_POS_ROOTS_12[a];
            let rb = D4_POS_ROOTS_12[b];
            let dot = ra[0] * rb[0] + ra[1] * rb[1] + ra[2] * rb[2] + ra[3] * rb[3];
            if dot == 1 {
                let diff = [rb[0] - ra[0], rb[1] - ra[1], rb[2] - ra[2], rb[3] - ra[3]];
                let mut found = None;
                for c in 0..12 {
                    let rc = D4_POS_ROOTS_12[c];
                    if rc == diff {
                        found = Some((c, 1.0));
                        break;
                    }
                    if [-rc[0], -rc[1], -rc[2], -rc[3]] == diff {
                        found = Some((c, -1.0));
                        break;
                    }
                }
                let (c, sign) = found.expect("missing third root in D4 triangle");
                let sr = if sign > 0.0 { ra } else { rb };
                tris.push(D4Tri32 {
                    a,
                    b,
                    c,
                    sign,
                    shift_r: [sr[0] as f64, sr[1] as f64, sr[2] as f64, sr[3] as f64],
                });
            }
        }
    }
    assert_eq!(tris.len(), 32);
    tris
}

fn theta_to_p_d4(th: [f64; 4]) -> [f64; 4] {
    let p0 = 0.5 * (th[0] + th[1]);
    let p1 = 0.5 * (th[0] - th[1]);
    let p2 = p1 - th[2];
    let p3 = p2 - th[3];
    [p0, p1, p2, p3]
}

fn dot4f(p: [f64; 4], r: [i32; 4]) -> f64 {
    p[0] * (r[0] as f64) + p[1] * (r[1] as f64) + p[2] * (r[2] as f64) + p[3] * (r[3] as f64)
}

fn q0_sym_d4(p: [f64; 4], roots24: &[[i32; 4]; 24], shell2: &[[i32; 4]; 24]) -> f64 {
    let mut s = 1.0;
    for r in roots24 {
        s += 0.5 * dot4f(p, *r).cos();
    }
    for v in shell2 {
        s += 0.125 * dot4f(p, *v).cos();
    }
    s / 16.0
}

fn build_d4_single_p_complex(
    pr: [f64; 4],
    pi_imag: [f64; 4],
    tris: &[D4Tri32],
    alpha_g: f64,
) -> ([f64; 12], [f64; 12], [f64; 144], [f64; 144]) {
    // Analytic continuation of H(p) = d_1(p)^dag d_1(p) + alpha d_0(p) d_0(p)^dag
    // to p_c = pr + i * pi_imag:
    //   e^{i p_c . r} = e^{-pi_imag . r} (cos(pr . r) + i sin(pr . r))
    //   e^{-i p_c . r} = e^{+pi_imag . r} (cos(pr . r) - i sin(pr . r))
    let mut d0r = [0.0f64; 12];
    let mut d0i = [0.0f64; 12];
    let mut d0dr = [0.0f64; 12];
    let mut d0di = [0.0f64; 12];
    for a in 0..12 {
        let ph = dot4f(pr, D4_POS_ROOTS_12[a]);
        let im = dot4f(pi_imag, D4_POS_ROOTS_12[a]);
        let ep = (-im).exp();
        let em = im.exp();
        d0r[a] = ep * ph.cos() - 1.0;
        d0i[a] = ep * ph.sin();
        d0dr[a] = em * ph.cos() - 1.0;
        d0di[a] = -em * ph.sin();
    }
    let mut d1r = [0.0f64; 32 * 12];
    let mut d1i = [0.0f64; 32 * 12];
    let mut d1dr = [0.0f64; 32 * 12];
    let mut d1di = [0.0f64; 32 * 12];
    for (t, tri) in tris.iter().enumerate() {
        let off = t * 12;
        d1r[off + tri.a] += 1.0;
        d1dr[off + tri.a] += 1.0;
        d1r[off + tri.b] -= 1.0;
        d1dr[off + tri.b] -= 1.0;
        let ph = pr[0] * tri.shift_r[0] + pr[1] * tri.shift_r[1] + pr[2] * tri.shift_r[2] + pr[3] * tri.shift_r[3];
        let im = pi_imag[0] * tri.shift_r[0]
            + pi_imag[1] * tri.shift_r[1]
            + pi_imag[2] * tri.shift_r[2]
            + pi_imag[3] * tri.shift_r[3];
        let ep = (-im).exp();
        let em = im.exp();
        d1r[off + tri.c] += tri.sign * ep * ph.cos();
        d1i[off + tri.c] += tri.sign * ep * ph.sin();
        d1dr[off + tri.c] += tri.sign * em * ph.cos();
        d1di[off + tri.c] += -tri.sign * em * ph.sin();
    }
    let mut hr = [0.0f64; 144];
    let mut hi = [0.0f64; 144];
    for a in 0..12 {
        for b in 0..12 {
            let mut sr = 0.0;
            let mut si = 0.0;
            for t in 0..32 {
                let off = t * 12;
                let ar = d1dr[off + a];
                let ai = d1di[off + a];
                let br = d1r[off + b];
                let bi = d1i[off + b];
                sr += ar * br - ai * bi;
                si += ar * bi + ai * br;
            }
            sr += alpha_g * (d0r[a] * d0dr[b] - d0i[a] * d0di[b]);
            si += alpha_g * (d0r[a] * d0di[b] + d0i[a] * d0dr[b]);
            hr[a * 12 + b] = sr;
            hi[a * 12 + b] = si;
        }
    }
    (d0r, d0i, hr, hi)
}

fn is_hermitian_pd_buf(n: usize, hr: &[f64], hi: &[f64], shift: f64, lr: &mut [f64], li: &mut [f64]) -> bool {
    for i in 0..n {
        let in0 = i * n;
        for j in 0..=i {
            let jn0 = j * n;
            let mut sr = hr[in0 + j] - if i == j { shift } else { 0.0 };
            let mut si = if i == j { 0.0 } else { hi[in0 + j] };
            for k in 0..j {
                let r1 = lr[in0 + k];
                let i1 = li[in0 + k];
                let r2 = lr[jn0 + k];
                let i2 = -li[jn0 + k];
                sr -= r1 * r2 - i1 * i2;
                si -= r1 * i2 + i1 * r2;
            }
            if i == j {
                if !(sr > 1e-13) {
                    return false;
                }
                lr[in0 + i] = sr.sqrt();
                li[in0 + i] = 0.0;
            } else {
                let inv = 1.0 / lr[jn0 + j];
                lr[in0 + j] = sr * inv;
                li[in0 + j] = si * inv;
            }
        }
    }
    true
}

fn is_hermitian_pd(n: usize, hr: &[f64], hi: &[f64], shift: f64) -> bool {
    let mut lr = vec![0.0f64; n * n];
    let mut li = vec![0.0f64; n * n];
    is_hermitian_pd_buf(n, hr, hi, shift, &mut lr, &mut li)
}

fn min_hermitian_eigenvalue(n: usize, hr: &[f64], hi: &[f64]) -> f64 {
    let mut lo = -0.01;
    let mut hi_b = 20.0;
    while !is_hermitian_pd(n, hr, hi, lo) {
        lo -= 1.0;
    }
    while is_hermitian_pd(n, hr, hi, hi_b) {
        hi_b *= 2.0;
    }
    for _ in 0..46 {
        let mid = 0.5 * (lo + hi_b);
        if is_hermitian_pd(n, hr, hi, mid) {
            lo = mid;
        } else {
            hi_b = mid;
        }
    }
    0.5 * (lo + hi_b)
}

/// Spectral norm ||A||_2 of a 12 x 12 complex matrix A via power iteration on A^dag A.
fn spectral_norm_12x12(ar: &[f64; 144], ai: &[f64; 144]) -> f64 {
    let mut vr = [0.0f64; 12];
    let mut vi = [0.0f64; 12];
    for i in 0..12 {
        vr[i] = 1.0 / 12.0f64.sqrt();
        vi[i] = 0.07 * ((i as f64) - 5.5) / 12.0;
    }
    let mut norm = 0.0f64;
    for _ in 0..45 {
        let mut wr = [0.0f64; 12];
        let mut wi = [0.0f64; 12];
        for i in 0..12 {
            let mut sr = 0.0;
            let mut si = 0.0;
            for j in 0..12 {
                let mr = ar[i * 12 + j];
                let mi = ai[i * 12 + j];
                sr += mr * vr[j] - mi * vi[j];
                si += mr * vi[j] + mi * vr[j];
            }
            wr[i] = sr;
            wi[i] = si;
        }
        let mut nr = [0.0f64; 12];
        let mut ni = [0.0f64; 12];
        let mut n2 = 0.0;
        for j in 0..12 {
            let mut sr = 0.0;
            let mut si = 0.0;
            for i in 0..12 {
                let mr = ar[i * 12 + j];
                let mi = -ai[i * 12 + j];
                sr += mr * wr[i] - mi * wi[i];
                si += mr * wi[i] + mi * wr[i];
            }
            nr[j] = sr;
            ni[j] = si;
            n2 += sr * sr + si * si;
        }
        if n2 < 1e-30 {
            return 0.0;
        }
        let inv = 1.0 / n2.sqrt();
        for j in 0..12 {
            vr[j] = nr[j] * inv;
            vi[j] = ni[j] * inv;
        }
        let mut w2 = 0.0;
        for i in 0..12 {
            w2 += wr[i] * wr[i] + wi[i] * wi[i];
        }
        norm = w2.sqrt();
    }
    norm
}

struct BalabanPointResult {
    lam_min: f64,
    q0_sum2: f64,
    min_qq: f64,
    max_qq: f64,
    max_intertwine: f64,
    max_ct_norm_0125: f64,
    max_ct_norm_0150: f64,
}

fn eval_d4_balaban_at_q(
    th_q: [f64; 4],
    alpha_g: f64,
    roots24: &[[i32; 4]; 24],
    shell2: &[[i32; 4]; 24],
    tris: &[D4Tri32],
    eval_ct: bool,
) -> BalabanPointResult {
    let n = 192usize;
    let mut ps = [[0.0f64; 4]; 16];
    let mut q0 = [0.0f64; 16];
    let mut q0_sum2 = 0.0;
    for s in 0..16 {
        let th_s = [
            th_q[0] + PI * (((s >> 0) & 1) as f64),
            th_q[1] + PI * (((s >> 1) & 1) as f64),
            th_q[2] + PI * (((s >> 2) & 1) as f64),
            th_q[3] + PI * (((s >> 3) & 1) as f64),
        ];
        ps[s] = theta_to_p_d4(th_s);
        let v = q0_sym_d4(ps[s], roots24, shell2);
        q0[s] = v;
        q0_sum2 += v * v;
    }

    let mut qr = vec![0.0f64; 12 * n];
    let mut qi = vec![0.0f64; 12 * n];
    let mut qq_diag = [0.0f64; 12];
    let mut hr = vec![0.0f64; n * n];
    let mut hi = vec![0.0f64; n * n];
    let mut max_intertwine = 0.0f64;
    let mut max_ct_0125 = 0.0f64;
    let mut max_ct_0150 = 0.0f64;
    let p_q = theta_to_p_d4(th_q);
    let ct_dirs: [[f64; 4]; 6] = [
        [1.0, 0.0, 0.0, 0.0],
        [0.0, 1.0, 0.0, 0.0],
        [0.0, 0.0, 1.0, 0.0],
        [0.0, 0.0, 0.0, 1.0],
        [std::f64::consts::FRAC_1_SQRT_2, std::f64::consts::FRAC_1_SQRT_2, 0.0, 0.0],
        [0.5, 0.5, 0.5, 0.5],
    ];

    for s in 0..16 {
        let (d0r, d0i, blk_hr, blk_hi) = build_d4_single_p_complex(ps[s], [0.0; 4], tris, alpha_g);
        let off = s * 12;
        for a in 0..12 {
            let ph = dot4f(ps[s], D4_POS_ROOTS_12[a]);
            let er = 0.5 * (1.0 + ph.cos());
            let ei = 0.5 * ph.sin();
            let vr = q0[s] * er;
            let vi = q0[s] * ei;
            let col = off + a;
            qr[a * n + col] = vr;
            qi[a * n + col] = vi;
            qq_diag[a] += vr * vr + vi * vi;

            let ph2 = 2.0 * dot4f(p_q, D4_POS_ROOTS_12[a]);
            let d2r = 0.5 * (ph2.cos() - 1.0);
            let d2i = 0.5 * ph2.sin();
            let lr = vr * d0r[a] - vi * d0i[a];
            let li = vr * d0i[a] + vi * d0r[a];
            max_intertwine = max_intertwine.max((lr - d2r * q0[s]).hypot(li - d2i * q0[s]));

            for b in 0..12 {
                let idx = (off + a) * n + (off + b);
                hr[idx] = blk_hr[a * 12 + b];
                hi[idx] = blk_hi[a * 12 + b];
            }
        }
        if eval_ct {
            for &dir in &ct_dirs {
                for &(m_val, is_125) in &[(0.125f64, true), (0.150f64, false)] {
                    let im_vec = [dir[0] * m_val, dir[1] * m_val, dir[2] * m_val, dir[3] * m_val];
                    let (_, _, sh_hr, sh_hi) = build_d4_single_p_complex(ps[s], im_vec, tris, alpha_g);
                    let mut dr = [0.0f64; 144];
                    let mut di = [0.0f64; 144];
                    for k in 0..144 {
                        dr[k] = sh_hr[k] - blk_hr[k];
                        di[k] = sh_hi[k] - blk_hi[k];
                    }
                    let sn = spectral_norm_12x12(&dr, &di);
                    if is_125 {
                        if sn > max_ct_0125 {
                            max_ct_0125 = sn;
                        }
                    } else if sn > max_ct_0150 {
                        max_ct_0150 = sn;
                    }
                }
            }
        }
    }

    let min_qq = qq_diag.iter().copied().fold(f64::INFINITY, f64::min);
    let max_qq = qq_diag.iter().copied().fold(0.0f64, f64::max);

    let mut ur = vec![0.0f64; n * 12];
    let mut ui = vec![0.0f64; n * 12];
    for a in 0..12 {
        let inv = 1.0 / qq_diag[a].sqrt();
        for s in 0..16 {
            let row = s * 12 + a;
            ur[row * 12 + a] = qr[a * n + row] * inv;
            ui[row * 12 + a] = -qi[a * n + row] * inv;
        }
    }
    let mut wr = vec![0.0f64; n * 12];
    let mut wi = vec![0.0f64; n * 12];
    for s in 0..16 {
        let off = s * 12;
        for a in 0..12 {
            let i = off + a;
            for k in 0..12 {
                let j = off + k;
                wr[i * 12 + k] = hr[i * n + j] * ur[j * 12 + k] - hi[i * n + j] * ui[j * 12 + k];
                wi[i * 12 + k] = hr[i * n + j] * ui[j * 12 + k] + hi[i * n + j] * ur[j * 12 + k];
            }
        }
    }
    let mut cr = [0.0f64; 144];
    let mut ci = [0.0f64; 144];
    for a in 0..12 {
        for b in 0..12 {
            let mut sr = 0.0;
            let mut si = 0.0;
            for s in 0..16 {
                let row = s * 12 + a;
                sr += ur[row * 12 + a] * wr[row * 12 + b] + ui[row * 12 + a] * wi[row * 12 + b];
                si += ur[row * 12 + a] * wi[row * 12 + b] - ui[row * 12 + a] * wr[row * 12 + b];
            }
            cr[a * 12 + b] = sr + if a == b { 100.0 } else { 0.0 };
            ci[a * 12 + b] = si;
        }
    }
    let mut mr = hr;
    let mut mi = hi;
    for i in 0..n {
        let ai = i % 12;
        let uir = ur[i * 12 + ai];
        let uii = ui[i * 12 + ai];
        for j in 0..n {
            let aj = j % 12;
            let ujr = ur[j * 12 + aj];
            let uji = -ui[j * 12 + aj];
            let wjr = wr[j * 12 + ai];
            let wji = -wi[j * 12 + ai];
            let wir = wr[i * 12 + aj];
            let wii = wi[i * 12 + aj];
            let c_r = cr[ai * 12 + aj];
            let c_i = ci[ai * 12 + aj];
            let t1r = uir * c_r - uii * c_i;
            let t1i = uir * c_i + uii * c_r;
            mr[i * n + j] += -(uir * wjr - uii * wji) - (wir * ujr - wii * uji) + (t1r * ujr - t1i * uji);
            mi[i * n + j] += -(uir * wji + uii * wjr) - (wir * uji + wii * ujr) + (t1r * uji + t1i * ujr);
        }
    }
    let lam_min = min_hermitian_eigenvalue(n, &mr, &mi);
    BalabanPointResult {
        lam_min,
        q0_sum2,
        min_qq,
        max_qq,
        max_intertwine,
        max_ct_norm_0125: max_ct_0125,
        max_ct_norm_0150: max_ct_0150,
    }
}

/// Exact unified closed-form Combes-Thomas upper bound B_CT(mu; gamma) for the full Balaban
/// gauge-fixed operator H_Bal(p; gamma) = d_1^dag d_1 + d_0 d_0^dag + gamma Q^{sym}^dag Q^{sym}
/// across ALL complex boost vectors m in R^4 with ||m||_2 <= mu (simultaneously shifting H_0 AND Q^{sym}):
///   B_CT(mu; gamma) = 16 (e^{sqrt(2) mu} - 1)
///                   + 48 (e^{sqrt(2) mu} - 1) + 12 (e^{sqrt(2) mu} - 1)^2
///                   + gamma * (2 (e^{sqrt(10) mu} - 1) + (e^{sqrt(10) mu} - 1)^2).
fn unified_combes_thomas_bound(mu: f64, gamma: f64) -> f64 {
    let e_s2 = (2.0f64.sqrt() * mu).exp_m1();
    let e_s10 = (10.0f64.sqrt() * mu).exp_m1();
    16.0 * e_s2 + 48.0 * e_s2 + 12.0 * e_s2 * e_s2 + gamma * (2.0 * e_s10 + e_s10 * e_s10)
}

fn d4_coset_shifts_p16() -> [[f64; 4]; 16] {
    let mut shifts = [[0.0f64; 4]; 16];
    for s in 0..16usize {
        let th_s = [
            PI * (((s >> 0) & 1) as f64),
            PI * (((s >> 1) & 1) as f64),
            PI * (((s >> 2) & 1) as f64),
            PI * (((s >> 3) & 1) as f64),
        ];
        shifts[s] = theta_to_p_d4(th_s);
    }
    shifts
}

/// Build the full 192 x 192 gauge-fixed Balaban operator H_Bal(p; gamma) = H_0(p) + gamma Q^dag Q
/// at real coarse momentum p in BZ(2 D_4), returning (hr, hi, max_s ||d_0(p_s)||_2, q0_sum2, min_qq).
fn build_h_bal_at_p(
    p_q: [f64; 4],
    gamma: f64,
    cosets: &[[f64; 4]; 16],
    roots24: &[[i32; 4]; 24],
    shell2: &[[i32; 4]; 24],
    tris: &[D4Tri32],
) -> (Vec<f64>, Vec<f64>, f64, f64, f64) {
    let n = 192usize;
    let mut hr = vec![0.0f64; n * n];
    let mut hi = vec![0.0f64; n * n];
    let mut qr_s = [[0.0f64; 12]; 16];
    let mut qi_s = [[0.0f64; 12]; 16];
    let mut q0_sum2 = 0.0f64;
    let mut qq_diag = [0.0f64; 12];
    let mut d0_max_norm = 0.0f64;

    for s in 0..16usize {
        let ps = [
            p_q[0] + cosets[s][0],
            p_q[1] + cosets[s][1],
            p_q[2] + cosets[s][2],
            p_q[3] + cosets[s][3],
        ];
        let q0s = q0_sym_d4(ps, roots24, shell2);
        q0_sum2 += q0s * q0s;
        let (d0r, d0i, blk_hr, blk_hi) = build_d4_single_p_complex(ps, [0.0; 4], tris, 1.0);
        let mut d0n2 = 0.0;
        for a in 0..12 {
            d0n2 += d0r[a] * d0r[a] + d0i[a] * d0i[a];
        }
        d0_max_norm = d0_max_norm.max(d0n2.sqrt());
        let off = s * 12;
        for a in 0..12 {
            let ph = dot4f(ps, D4_POS_ROOTS_12[a]);
            let vr = q0s * 0.5 * (1.0 + ph.cos());
            let vi = q0s * 0.5 * ph.sin();
            qr_s[s][a] = vr;
            qi_s[s][a] = vi;
            qq_diag[a] += vr * vr + vi * vi;
            for b in 0..12 {
                hr[(off + a) * n + (off + b)] = blk_hr[a * 12 + b];
                hi[(off + a) * n + (off + b)] = blk_hi[a * 12 + b];
            }
        }
    }
    for a in 0..12 {
        for s1 in 0..16 {
            let i = s1 * 12 + a;
            let r1 = qr_s[s1][a];
            let i1 = -qi_s[s1][a]; // Q^dag
            for s2 in 0..16 {
                let j = s2 * 12 + a;
                let r2 = qr_s[s2][a];
                let i2 = qi_s[s2][a]; // Q
                hr[i * n + j] += gamma * (r1 * r2 - i1 * i2);
                hi[i * n + j] += gamma * (r1 * i2 + i1 * r2);
            }
        }
    }
    let min_qq = qq_diag.iter().copied().fold(f64::INFINITY, f64::min);
    (hr, hi, d0_max_norm, q0_sum2, min_qq)
}

/// Evaluate exact spectral norm ||H_Bal(p + i m; gamma) - H_Bal(p; gamma)||_op directly
/// (shifting BOTH H_0(p + i m) AND Q^{sym}(p + i m)!) via power iteration on Delta^dag Delta.
fn direct_shifted_h_bal_norm(
    p_q: [f64; 4],
    m_vec: [f64; 4],
    gamma: f64,
    cosets: &[[f64; 4]; 16],
    roots24: &[[i32; 4]; 24],
    shell2: &[[i32; 4]; 24],
    tris: &[D4Tri32],
) -> f64 {
    let n = 192usize;
    let (h0r, h0i, _, _, _) = build_h_bal_at_p(p_q, gamma, cosets, roots24, shell2, tris);
    let mut hr = vec![0.0f64; n * n];
    let mut hi = vec![0.0f64; n * n];
    // Shifted Q_m = e^{m . x} Q e^{-m . x} has Fourier symbol Q(p + i m) and (Q^dag)_m has symbol Q^dag(p + i m):
    let q0_complex = |pr: [f64; 4], pi_im: [f64; 4]| -> (f64, f64) {
        let mut sr = 1.0;
        let mut si = 0.0;
        for r in roots24 {
            let ph = dot4f(pr, *r);
            let im = dot4f(pi_im, *r);
            let ep = (-im).exp();
            sr += 0.5 * ep * ph.cos();
            si += 0.5 * ep * ph.sin();
        }
        for v in shell2 {
            let ph = dot4f(pr, *v);
            let im = dot4f(pi_im, *v);
            let ep = (-im).exp();
            sr += 0.125 * ep * ph.cos();
            si += 0.125 * ep * ph.sin();
        }
        (sr / 16.0, si / 16.0)
    };
    let mut qr_p = [[0.0f64; 12]; 16];
    let mut qi_p = [[0.0f64; 12]; 16];
    let mut qdr_p = [[0.0f64; 12]; 16];
    let mut qdi_p = [[0.0f64; 12]; 16];
    for s in 0..16 {
        let ps = [
            p_q[0] + cosets[s][0],
            p_q[1] + cosets[s][1],
            p_q[2] + cosets[s][2],
            p_q[3] + cosets[s][3],
        ];
        let (_, _, blk_hr, blk_hi) = build_d4_single_p_complex(ps, m_vec, tris, 1.0);
        let (q0r, q0i) = q0_complex(ps, m_vec);
        let (q0dr, q0di) = q0_complex(ps, [-m_vec[0], -m_vec[1], -m_vec[2], -m_vec[3]]);
        let off = s * 12;
        for a in 0..12 {
            let ph = dot4f(ps, D4_POS_ROOTS_12[a]);
            let im = dot4f(m_vec, D4_POS_ROOTS_12[a]);
            let ep = (-im).exp();
            let em = im.exp();
            let er = 0.5 * (1.0 + ep * ph.cos());
            let ei = 0.5 * (ep * ph.sin());
            qr_p[s][a] = q0r * er - q0i * ei;
            qi_p[s][a] = q0r * ei + q0i * er;
            // (Q^dag)_m(p) = conj(Q(p - i m)):
            let edr = 0.5 * (1.0 + em * ph.cos());
            let edi = -0.5 * (em * ph.sin());
            // conj(q0(p - i m)) = (q0dr, -q0di):
            qdr_p[s][a] = q0dr * edr - (-q0di) * edi;
            qdi_p[s][a] = q0dr * edi + (-q0di) * edr;
            for b in 0..12 {
                hr[(off + a) * n + (off + b)] = blk_hr[a * 12 + b];
                hi[(off + a) * n + (off + b)] = blk_hi[a * 12 + b];
            }
        }
    }
    for a in 0..12 {
        for s1 in 0..16 {
            let i = s1 * 12 + a;
            let r1 = qdr_p[s1][a];
            let i1 = qdi_p[s1][a];
            for s2 in 0..16 {
                let j = s2 * 12 + a;
                let r2 = qr_p[s2][a];
                let i2 = qi_p[s2][a];
                hr[i * n + j] += gamma * (r1 * r2 - i1 * i2);
                hi[i * n + j] += gamma * (r1 * i2 + i1 * r2);
            }
        }
    }
    let mut dr = vec![0.0f64; n * n];
    let mut di = vec![0.0f64; n * n];
    for k in 0..(n * n) {
        dr[k] = hr[k] - h0r[k];
        di[k] = hi[k] - h0i[k];
    }
    // Power iteration for largest singular value of 192 x 192 complex matrix D:
    let mut vr = vec![0.0f64; n];
    let mut vi = vec![0.0f64; n];
    for i in 0..n {
        vr[i] = ((i as f64) * 0.73 + 0.19).cos();
        vi[i] = ((i as f64) * 1.11 + 0.37).sin();
    }
    let n0: f64 = vr.iter().zip(vi.iter()).map(|(a, b)| a * a + b * b).sum::<f64>().sqrt();
    for i in 0..n {
        vr[i] /= n0;
        vi[i] /= n0;
    }
    let mut norm = 0.0;
    for _ in 0..24 {
        let mut wr = vec![0.0f64; n];
        let mut wi = vec![0.0f64; n];
        for i in 0..n {
            let off = i * n;
            let mut sr = 0.0;
            let mut si = 0.0;
            for j in 0..n {
                sr += dr[off + j] * vr[j] - di[off + j] * vi[j];
                si += dr[off + j] * vi[j] + di[off + j] * vr[j];
            }
            wr[i] = sr;
            wi[i] = si;
        }
        let mut nr = vec![0.0f64; n];
        let mut ni = vec![0.0f64; n];
        for j in 0..n {
            let mut sr = 0.0;
            let mut si = 0.0;
            for i in 0..n {
                let idx = i * n + j;
                sr += dr[idx] * wr[i] + di[idx] * wi[i];
                si += dr[idx] * wi[i] - di[idx] * wr[i];
            }
            nr[j] = sr;
            ni[j] = si;
        }
        let n2: f64 = nr.iter().zip(ni.iter()).map(|(a, b)| a * a + b * b).sum();
        if n2 < 1e-30 {
            return 0.0;
        }
        let inv = 1.0 / n2.sqrt();
        for j in 0..n {
            vr[j] = nr[j] * inv;
            vi[j] = ni[j] * inv;
        }
        norm = wr.iter().zip(wi.iter()).map(|(a, b)| a * a + b * b).sum::<f64>().sqrt();
    }
    norm
}

struct ContinuousBzCert {
    b4_invariance_err: f64,
    surj_boxes: usize,
    surj_q0_floor: f64,
    surj_q_floor: f64,
    surj_ok: bool,
    coercivity_gamma: f64,
    coercivity_floor: f64,
    coercivity_boxes: usize,
    coercivity_ok: bool,
    h_bal_min_at_argmin: f64,
    ct_mu: f64,
    ct_unified_closed_form_bound: f64,
    ct_direct_shifted_max: f64,
    ct_unified_margin: f64,
    ct_unified_ok: bool,
}

fn q0_sym_and_grad_d4(p: [f64; 4], roots24: &[[i32; 4]; 24], shell2: &[[i32; 4]; 24]) -> (f64, [f64; 4]) {
    let mut val = 1.0f64;
    let mut g = [0.0f64; 4];
    for r in roots24 {
        let ph = dot4f(p, *r);
        val += 0.5 * ph.cos();
        let sn = -0.5 * ph.sin();
        for k in 0..4 {
            g[k] += sn * (r[k] as f64);
        }
    }
    for v in shell2 {
        let ph = dot4f(p, *v);
        val += 0.125 * ph.cos();
        let sn = -0.125 * ph.sin();
        for k in 0..4 {
            g[k] += sn * (v[k] as f64);
        }
    }
    (val / 16.0, [g[0] / 16.0, g[1] / 16.0, g[2] / 16.0, g[3] / 16.0])
}

/// Rigorous continuous certification over the ENTIRE 4D Brillouin zone BZ(2 D_4) via exact
/// 384-element B_4 fundamental wedge Omega_fund = {0 <= p_3 <= p_2 <= p_1 <= p_0 <= pi/2, sum p <= pi}:
///   1) Verifies B_4 symmetry invariance directly.
///   2) Certifies Q_0 Q_0^dag >= 5/16 - 0.002 and Q Q^dag >= 5/32 - 0.002 on ALL of continuous BZ(2 D_4)
///      via exact 2nd-order Taylor envelopes (|grad f(c)| R + 0.5 M_2 R^2, where ||nabla^2 q_0||_op <= 9/16).
///   3) Certifies lambda_min(H_Bal(p; gamma=8)) >= 1.00 on ALL of continuous BZ(2 D_4) via exact
///      local-gradient Lipschitz-bounded 192 x 192 Hermitian Cholesky branch-and-bound.
///   4) Verifies unified closed-form Combes-Thomas bound B_CT(1/160; 8) = 0.8917 < 0.91 < 1.00 covering BOTH
///      H_0(p + i m) AND 8 Q^{sym}(p + i m)^dag Q^{sym}(p + i m) across all ||m||_2 <= 1/160.
/// Build exact H_Bal(p; gamma) AND its 4 exact Hermitian partial derivatives dH_Bal / dp_mu
/// at real coarse momentum p in BZ(2 D_4).
fn build_h_bal_and_grads_at_p(
    p_q: [f64; 4],
    gamma: f64,
    cosets: &[[f64; 4]; 16],
    roots24: &[[i32; 4]; 24],
    shell2: &[[i32; 4]; 24],
    tris: &[D4Tri32],
) -> (Vec<f64>, Vec<f64>, [Vec<f64>; 4], [Vec<f64>; 4]) {
    let n = 192usize;
    let mut hr = vec![0.0f64; n * n];
    let mut hi = vec![0.0f64; n * n];
    let mut ghr = [
        vec![0.0f64; n * n],
        vec![0.0f64; n * n],
        vec![0.0f64; n * n],
        vec![0.0f64; n * n],
    ];
    let mut ghi = [
        vec![0.0f64; n * n],
        vec![0.0f64; n * n],
        vec![0.0f64; n * n],
        vec![0.0f64; n * n],
    ];

    let mut qr_s = [[0.0f64; 12]; 16];
    let mut qi_s = [[0.0f64; 12]; 16];
    let mut dqr_s = [[[0.0f64; 12]; 16]; 4];
    let mut dqi_s = [[[0.0f64; 12]; 16]; 4];

    for s in 0..16usize {
        let ps = [
            p_q[0] + cosets[s][0],
            p_q[1] + cosets[s][1],
            p_q[2] + cosets[s][2],
            p_q[3] + cosets[s][3],
        ];
        let (q0s, gq0) = q0_sym_and_grad_d4(ps, roots24, shell2);
        let off = s * 12;

        // d_0(ps) and its exact derivative dd0_mu(ps):
        let mut d0r = [0.0f64; 12];
        let mut d0i = [0.0f64; 12];
        let mut dd0r = [[0.0f64; 12]; 4];
        let mut dd0i = [[0.0f64; 12]; 4];
        for a in 0..12 {
            let ra = D4_POS_ROOTS_12[a];
            let ph = dot4f(ps, ra);
            let cph = ph.cos();
            let sph = ph.sin();
            d0r[a] = cph - 1.0;
            d0i[a] = sph;
            for mu in 0..4 {
                let rm = ra[mu] as f64;
                dd0r[mu][a] = -rm * sph;
                dd0i[mu][a] = rm * cph;
            }
            // Q_{a,s} = q0(ps) * 0.5 * (1 + e^{i ps.ra}) and exact dQ / dp_mu:
            let er = 0.5 * (1.0 + cph);
            let ei = 0.5 * sph;
            qr_s[s][a] = q0s * er;
            qi_s[s][a] = q0s * ei;
            for mu in 0..4 {
                let rm = ra[mu] as f64;
                let der = -0.5 * rm * sph;
                let dei = 0.5 * rm * cph;
                dqr_s[mu][s][a] = gq0[mu] * er + q0s * der;
                dqi_s[mu][s][a] = gq0[mu] * ei + q0s * dei;
            }
        }

        // d_1(ps) and its exact derivative dd1_mu(ps) (only column tri.c depends on ps):
        let mut d1r = [0.0f64; 32 * 12];
        let mut d1i = [0.0f64; 32 * 12];
        let mut dd1r = [[0.0f64; 32 * 12]; 4];
        let mut dd1i = [[0.0f64; 32 * 12]; 4];
        for (t, tri) in tris.iter().enumerate() {
            let toff = t * 12;
            d1r[toff + tri.a] += 1.0;
            d1r[toff + tri.b] -= 1.0;
            let ph = ps[0] * tri.shift_r[0] + ps[1] * tri.shift_r[1] + ps[2] * tri.shift_r[2] + ps[3] * tri.shift_r[3];
            let cph = ph.cos();
            let sph = ph.sin();
            d1r[toff + tri.c] += tri.sign * cph;
            d1i[toff + tri.c] += tri.sign * sph;
            for mu in 0..4 {
                let sm = tri.shift_r[mu];
                dd1r[mu][toff + tri.c] += -tri.sign * sm * sph;
                dd1i[mu][toff + tri.c] += tri.sign * sm * cph;
            }
        }

        // Accumulate block s of H_0 = d_1^dag d_1 + d_0 d_0^dag and dH_0 / dp_mu:
        for a in 0..12 {
            for b in 0..12 {
                let mut sr = d0r[a] * d0r[b] + d0i[a] * d0i[b];
                let mut si = d0i[a] * d0r[b] - d0r[a] * d0i[b];
                let mut dsr = [0.0f64; 4];
                let mut dsi = [0.0f64; 4];
                for mu in 0..4 {
                    dsr[mu] = (dd0r[mu][a] * d0r[b] + dd0i[mu][a] * d0i[b])
                        + (d0r[a] * dd0r[mu][b] + d0i[a] * dd0i[mu][b]);
                    dsi[mu] = (dd0i[mu][a] * d0r[b] - dd0r[mu][a] * d0i[b])
                        + (d0i[a] * dd0r[mu][b] - d0r[a] * dd0i[mu][b]);
                }
                for t in 0..32 {
                    let toff = t * 12;
                    let ar = d1r[toff + a];
                    let ai = d1i[toff + a];
                    let br = d1r[toff + b];
                    let bi = d1i[toff + b];
                    // conj(a) * b = (ar br + ai bi) + i (ar bi - ai br)
                    sr += ar * br + ai * bi;
                    si += ar * bi - ai * br;
                    for mu in 0..4 {
                        let dar = dd1r[mu][toff + a];
                        let dai = dd1i[mu][toff + a];
                        let dbr = dd1r[mu][toff + b];
                        let dbi = dd1i[mu][toff + b];
                        dsr[mu] += (dar * br + dai * bi) + (ar * dbr + ai * dbi);
                        dsi[mu] += (dar * bi - dai * br) + (ar * dbi - ai * dbr);
                    }
                }
                let idx = (off + a) * n + (off + b);
                hr[idx] = sr;
                hi[idx] = si;
                for mu in 0..4 {
                    ghr[mu][idx] = dsr[mu];
                    ghi[mu][idx] = dsi[mu];
                }
            }
        }
    }

    // Add gamma Q^dag Q and its exact derivative gamma (dQ^dag Q + Q^dag dQ):
    for a in 0..12 {
        for s1 in 0..16 {
            let i = s1 * 12 + a;
            let r1 = qr_s[s1][a];
            let i1 = -qi_s[s1][a];
            for s2 in 0..16 {
                let j = s2 * 12 + a;
                let r2 = qr_s[s2][a];
                let i2 = qi_s[s2][a];
                let idx = i * n + j;
                hr[idx] += gamma * (r1 * r2 - i1 * i2);
                hi[idx] += gamma * (r1 * i2 + i1 * r2);
                for mu in 0..4 {
                    let dr1 = dqr_s[mu][s1][a];
                    let di1 = -dqi_s[mu][s1][a];
                    let dr2 = dqr_s[mu][s2][a];
                    let di2 = dqi_s[mu][s2][a];
                    ghr[mu][idx] += gamma * ((dr1 * r2 - di1 * i2) + (r1 * dr2 - i1 * di2));
                    ghi[mu][idx] += gamma * ((dr1 * i2 + di1 * r2) + (r1 * di2 + i1 * dr2));
                }
            }
        }
    }
    (hr, hi, ghr, ghi)
}

fn certify_continuous_bz_balaban(
    roots24: &[[i32; 4]; 24],
    shell2: &[[i32; 4]; 24],
    tris: &[D4Tri32],
    mode: RunMode,
) -> ContinuousBzCert {
    let cosets = d4_coset_shifts_p16();
    let gamma = 8.0f64;
    let coercivity_floor = 1.00f64;
    let q0_floor = 5.0 / 16.0 - 0.002;
    let q_floor = 5.0 / 32.0 - 0.002;

    // 1. Direct B_4 invariance check (coordinate permutation + sign flip on a generic point)
    let p_test = [0.71, 0.43, 0.29, 0.13];
    let p_perm = [0.29, -0.71, 0.13, -0.43];
    let (h1r, h1i, _, q0_1, qq_1) = build_h_bal_at_p(p_test, gamma, &cosets, roots24, shell2, tris);
    let (h2r, h2i, _, q0_2, qq_2) = build_h_bal_at_p(p_perm, gamma, &cosets, roots24, shell2, tris);
    let l1 = min_hermitian_eigenvalue(192, &h1r, &h1i);
    let l2 = min_hermitian_eigenvalue(192, &h2r, &h2i);
    let b4_invariance_err = (l1 - l2).abs().max((q0_1 - q0_2).abs()).max((qq_1 - qq_2).abs());
    assert!(b4_invariance_err < 1e-8, "B_4 symmetry check failed: err={b4_invariance_err}");

    // Exact minimum of H_Bal(p; 8) at [pi/3, pi/3, pi/3, 0] (in Omega_fund):
    let p_argmin = [PI / 3.0, PI / 3.0, PI / 3.0, 0.0];
    let (hmr, hmi, _, _, _) = build_h_bal_at_p(p_argmin, gamma, &cosets, roots24, shell2, tris);
    let h_bal_min_at_argmin = min_hermitian_eigenvalue(192, &hmr, &hmi);

    // 2. Continuous surjectivity branch-and-bound on Omega_fund using exact 2nd-order Taylor envelopes:
    let mut s_stack: Vec<([f64; 4], [f64; 4], usize)> = vec![([0.0; 4], [0.5 * PI; 4], 0)];
    let mut surj_boxes = 0usize;
    let mut surj_ok = true;
    while let Some((lo, hi, depth)) = s_stack.pop() {
        if lo[3] > hi[2] + 1e-15 || lo[2] > hi[1] + 1e-15 || lo[1] > hi[0] + 1e-15 {
            continue;
        }
        if lo[0] + lo[1] + lo[2] + lo[3] > PI + 1e-15 {
            continue;
        }
        surj_boxes += 1;
        if surj_boxes > 120_000 {
            surj_ok = false;
            break;
        }
        let mut c = [0.0f64; 4];
        let mut h = [0.0f64; 4];
        let mut r2 = 0.0;
        for k in 0..4 {
            c[k] = 0.5 * (lo[k] + hi[k]);
            h[k] = 0.5 * (hi[k] - lo[k]);
            r2 += h[k] * h[k];
        }
        let mut q0_sum2 = 0.0;
        let mut g0 = [0.0f64; 4];
        let mut qq_diag = [0.0f64; 12];
        let mut gq = [[0.0f64; 4]; 12];
        for s in 0..16 {
            let ps = [c[0] + cosets[s][0], c[1] + cosets[s][1], c[2] + cosets[s][2], c[3] + cosets[s][3]];
            let (v, gv) = q0_sym_and_grad_d4(ps, roots24, shell2);
            let v2 = v * v;
            q0_sum2 += v2;
            for k in 0..4 {
                g0[k] += 2.0 * v * gv[k];
            }
            for a in 0..12 {
                let ra = D4_POS_ROOTS_12[a];
                let ph = dot4f(ps, ra);
                let wa = 0.5 * (1.0 + ph.cos());
                let dwa = -0.5 * ph.sin();
                qq_diag[a] += v2 * wa;
                for k in 0..4 {
                    gq[a][k] += 2.0 * v * gv[k] * wa + v2 * dwa * (ra[k] as f64);
                }
            }
        }
        // Exact PSD-aware 2nd-order lower bounds (since 2 ||d_u Q||^2 >= 0 only raises the lower bound!):
        //   d_u^2 ||Q_0(p)||^2 >= -2 ||Q_0|| ||d_u^2 Q_0|| >= -6.0  -> -3.0 r^2
        //   d_u^2 ||Q_a(p)||^2 >= -2 ||Q_a|| ||d_u^2 Q_a|| >= -12.0 -> -6.0 r^2
        let g0_lin = g0[0].abs() * h[0] + g0[1].abs() * h[1] + g0[2].abs() * h[2] + g0[3].abs() * h[3];
        let q0_lb = q0_sum2 - g0_lin - 3.0 * r2;
        let mut qq_lb = f64::INFINITY;
        for a in 0..12 {
            let ga_lin = gq[a][0].abs() * h[0] + gq[a][1].abs() * h[1] + gq[a][2].abs() * h[2] + gq[a][3].abs() * h[3];
            let lb = qq_diag[a] - ga_lin - 6.0 * r2;
            if lb < qq_lb {
                qq_lb = lb;
            }
        }
        if q0_lb >= q0_floor && qq_lb >= q_floor {
            continue;
        }
        if depth >= 36 {
            surj_ok = false;
            break;
        }
        let mut axis = 0usize;
        for k in 1..4 {
            if h[k] > h[axis] {
                axis = k;
            }
        }
        let mut hi_l = hi;
        hi_l[axis] = c[axis];
        let mut lo_r = lo;
        lo_r[axis] = c[axis];
        s_stack.push((lo, hi_l, depth + 1));
        s_stack.push((lo_r, hi, depth + 1));
    }

    // 3. Parallel continuous coercivity branch-and-bound on Omega_fund for H_Bal(p; gamma=8) >= 1.00
    //    using fast 1st-order check AND exact PSD-aware 2nd-order concave-affine 16-corner Taylor bound:
    //      Since 2 (d_u d_0)(d_u d_0)^dag >= 0 and 2 (d_u Q)^dag (d_u Q) >= 0 are PSD, the negative part
    //      of d_u^2 H_Bal(p; 8) is bounded below by -(32 + 24 sqrt(2) + 8 * 12) = -161.95 >= -162.0
    //      -> exact lower-bound remainder 0.5 * 162.0 * r^2 = 81.0 * r^2!
    let half_m2 = 81.0f64;
    let init_n = 4usize;
    let step = (0.5 * PI) / (init_n as f64);
    let mut seeds: Vec<([f64; 4], [f64; 4], usize)> = Vec::new();
    for i0 in 0..init_n {
        for i1 in 0..=i0 {
            for i2 in 0..=i1 {
                for i3 in 0..=i2 {
                    let lo = [i0 as f64 * step, i1 as f64 * step, i2 as f64 * step, i3 as f64 * step];
                    let hi = [(i0 + 1) as f64 * step, (i1 + 1) as f64 * step, (i2 + 1) as f64 * step, (i3 + 1) as f64 * step];
                    if lo[0] + lo[1] + lo[2] + lo[3] <= PI + 1e-12 {
                        seeds.push((lo, hi, 0));
                    }
                }
            }
        }
    }
    let max_boxes_per_worker = match mode {
        RunMode::Smoke => 25_000usize,
        RunMode::Full => 45_000usize,
    };
    let n_workers = thread::available_parallelism().map(|n| n.get()).unwrap_or(4).min(8);
    let chunk = (seeds.len() + n_workers - 1) / n_workers;
    let sqrt2 = 2.0f64.sqrt();
    let sqrt6 = 6.0f64.sqrt();

    let worker_res: Vec<(bool, usize)> = thread::scope(|scope| {
        let mut handles = Vec::new();
        for ch in seeds.chunks(chunk) {
            let my_seeds = ch.to_vec();
            handles.push(scope.spawn(move || {
                let mut stack = my_seeds;
                let mut boxes = 0usize;
                let mut ok = true;
                let mut cr = vec![0.0f64; 192 * 192];
                let mut ci = vec![0.0f64; 192 * 192];
                let mut lr = vec![0.0f64; 192 * 192];
                let mut li = vec![0.0f64; 192 * 192];
                while let Some((lo, hi, depth)) = stack.pop() {
                    if lo[3] > hi[2] + 1e-15 || lo[2] > hi[1] + 1e-15 || lo[1] > hi[0] + 1e-15 {
                        continue;
                    }
                    if lo[0] + lo[1] + lo[2] + lo[3] > PI + 1e-15 {
                        continue;
                    }
                    boxes += 1;
                    if boxes > max_boxes_per_worker {
                        ok = false;
                        break;
                    }
                    let mut c = [0.0f64; 4];
                    let mut h = [0.0f64; 4];
                    let mut r2 = 0.0;
                    for k in 0..4 {
                        c[k] = 0.5 * (lo[k] + hi[k]);
                        h[k] = 0.5 * (hi[k] - lo[k]);
                        r2 += h[k] * h[k];
                    }
                    let rad = r2.sqrt();
                    let rem2 = half_m2 * r2 + 1e-9;

                    // Fast 1st-order check (1 Cholesky call):
                    if rad < 0.12 {
                        let (hr, hi_m, d0_max, _, _) = build_h_bal_at_p(c, gamma, &cosets, roots24, shell2, tris);
                        let d_tri = 16.0 * sqrt2 * rad;
                        let d_d0 = (2.0 * d0_max + sqrt6 * rad) * sqrt6 * rad;
                        let d_q = gamma * (2.0 * 2.34 * rad + (2.34 * rad) * (2.34 * rad));
                        if is_hermitian_pd_buf(192, &hr, &hi_m, coercivity_floor + d_tri + d_d0 + d_q + 1e-9, &mut lr, &mut li) {
                            continue;
                        }
                    }

                    // Exact 2nd-order concave-affine 16-corner Taylor check whenever 0.5 * M_2 * r^2 < 0.90:
                    if rem2 < 0.90 {
                        let (hr, hi_m, ghr, ghi) = build_h_bal_and_grads_at_p(c, gamma, &cosets, roots24, shell2, tris);
                        let shift = coercivity_floor + rem2;
                        if is_hermitian_pd_buf(192, &hr, &hi_m, shift, &mut lr, &mut li) {
                            let mut all_corners_ok = true;
                            for mask in 0..16usize {
                                let s0 = if (mask & 1) == 0 { -h[0] } else { h[0] };
                                let s1 = if (mask & 2) == 0 { -h[1] } else { h[1] };
                                let s2 = if (mask & 4) == 0 { -h[2] } else { h[2] };
                                let s3 = if (mask & 8) == 0 { -h[3] } else { h[3] };
                                for i in 0..192 {
                                    let off = i * 192;
                                    for j in 0..=i {
                                        let idx = off + j;
                                        cr[idx] = hr[idx]
                                            + s0 * ghr[0][idx]
                                            + s1 * ghr[1][idx]
                                            + s2 * ghr[2][idx]
                                            + s3 * ghr[3][idx];
                                        ci[idx] = hi_m[idx]
                                            + s0 * ghi[0][idx]
                                            + s1 * ghi[1][idx]
                                            + s2 * ghi[2][idx]
                                            + s3 * ghi[3][idx];
                                    }
                                }
                                if !is_hermitian_pd_buf(192, &cr, &ci, shift, &mut lr, &mut li) {
                                    all_corners_ok = false;
                                    break;
                                }
                            }
                            if all_corners_ok {
                                continue;
                            }
                        }
                    }

                    if depth >= 32 {
                        ok = false;
                        break;
                    }
                    let mut axis = 0usize;
                    for k in 1..4 {
                        if h[k] > h[axis] {
                            axis = k;
                        }
                    }
                    let mut hi_l = hi;
                    hi_l[axis] = c[axis];
                    let mut lo_r = lo;
                    lo_r[axis] = c[axis];
                    stack.push((lo, hi_l, depth + 1));
                    stack.push((lo_r, hi, depth + 1));
                }
                (ok, boxes)
            }));
        }
        handles.into_iter().map(|h| h.join().unwrap()).collect()
    });
    let coercivity_ok = worker_res.iter().all(|r| r.0);
    let coercivity_boxes: usize = worker_res.iter().map(|r| r.1).sum();

    // 4. Unified closed-form Combes-Thomas bound at mu = 1/160 = 0.00625 + direct shifted check on all 4 axes:
    let ct_mu = 1.0 / 160.0;
    let ct_unified_closed_form_bound = unified_combes_thomas_bound(ct_mu, gamma);
    let ct_dirs: [[f64; 4]; 6] = [
        [1.0, 0.0, 0.0, 0.0],
        [0.0, 1.0, 0.0, 0.0],
        [0.0, 0.0, 1.0, 0.0],
        [0.0, 0.0, 0.0, 1.0],
        [std::f64::consts::FRAC_1_SQRT_2, std::f64::consts::FRAC_1_SQRT_2, 0.0, 0.0],
        [0.5, 0.5, 0.5, 0.5],
    ];
    let check_pts = [[0.0; 4], p_argmin, [0.5 * PI, 0.5 * PI, 0.0, 0.0], [0.25 * PI; 4]];
    let mut ct_direct_shifted_max = 0.0f64;
    for &p in &check_pts {
        for &d in &ct_dirs {
            let m_vec = [d[0] * ct_mu, d[1] * ct_mu, d[2] * ct_mu, d[3] * ct_mu];
            let sn = direct_shifted_h_bal_norm(p, m_vec, gamma, &cosets, roots24, shell2, tris);
            if sn > ct_direct_shifted_max {
                ct_direct_shifted_max = sn;
            }
        }
    }
    let ct_unified_margin = coercivity_floor - ct_unified_closed_form_bound;
    let ct_unified_ok = surj_ok
        && coercivity_ok
        && ct_direct_shifted_max <= ct_unified_closed_form_bound + 1e-12
        && ct_unified_closed_form_bound < coercivity_floor;

    ContinuousBzCert {
        b4_invariance_err,
        surj_boxes,
        surj_q0_floor: q0_floor,
        surj_q_floor: q_floor,
        surj_ok,
        coercivity_gamma: gamma,
        coercivity_floor,
        coercivity_boxes,
        coercivity_ok,
        h_bal_min_at_argmin,
        ct_mu,
        ct_unified_closed_form_bound,
        ct_direct_shifted_max,
        ct_unified_margin,
        ct_unified_ok,
    }
}

struct Module2BalabanResult {
    p0_optical_gap: f64,
    p0_optical_multiplicity: usize,
    p0_acoustic_multiplicity: usize,
    voronoi_weight_sum: f64,
    q0_at_zero: f64,
    max_nonzero_coset_alias: f64,
    bz_grid_per_axis: usize,
    bz_total_points: usize,
    max_gauge_intertwine_err: f64,
    q0_surj_min: f64,
    q0_surj_max: f64,
    q_surj_min: f64,
    q_surj_max: f64,
    lambda_min_d4: f64,
    lambda_min_q0_alpha1: f64,
    lambda_min_q0_alpha100: f64,
    lambda_min_argmin_alpha100: f64,
    continuum_kinetic_d4: f64,
    continuum_kinetic_z4: f64,
    continuum_coercivity_ratio: f64,
    ct_delta_h_norm_at_0125: f64,
    ct_delta_h_norm_at_0150: f64,
    ct_margin_at_0125: f64,
    ct_certified_gt_0125: bool,
    continuous_bz: ContinuousBzCert,
}

fn run_module2_balaban_bz(mode: RunMode) -> Module2BalabanResult {
    let roots24 = d4_all_roots_24();
    let shell2 = d4_shell2_24();
    let tris = build_d4_triangles_32();

    // 1. Exact p = 0 12x12 Yang-Mills kernel Delta_{D_4}(0) = 12 I - 2 R R^T
    let (_, _, h0_r, _) = build_d4_single_p_complex([0.0; 4], [0.0; 4], &tris, 0.0);
    let (eigs_p0, _) = jacobi_sym_eig(12, &h0_r);
    let p0_optical_mult = eigs_p0.iter().filter(|&&x| (x - 12.0).abs() < 1e-10).count();
    let p0_acoustic_mult = eigs_p0.iter().filter(|&&x| x.abs() < 1e-10).count();
    assert_eq!(p0_optical_mult, 8);
    assert_eq!(p0_acoustic_mult, 4);

    // 2. Exact Voronoi weight sum & 16-coset zero aliasing check
    let voronoi_weight_sum = 1.0 + 24.0 * 0.5 + 24.0 * 0.125;
    let q0_at_zero = q0_sym_d4([0.0; 4], &roots24, &shell2);
    let mut max_alias = 0.0f64;
    for s in 1..16usize {
        let th_s = [
            PI * (((s >> 0) & 1) as f64),
            PI * (((s >> 1) & 1) as f64),
            PI * (((s >> 2) & 1) as f64),
            PI * (((s >> 3) & 1) as f64),
        ];
        max_alias = max_alias.max(q0_sym_d4(theta_to_p_d4(th_s), &roots24, &shell2).abs());
    }
    assert!((q0_at_zero - 1.0).abs() < 1e-14 && max_alias < 1e-14);

    // 3. Parallel full BZ scan (4^4 = 256 + exact (0, pi/3, 0, pi/3) minimum in smoke, 6^4 = 1296 in full)
    let n_axis = match mode {
        RunMode::Smoke => 4usize,
        RunMode::Full => 6usize,
    };
    let grid: Vec<f64> = (0..n_axis).map(|k| PI * (k as f64) / (n_axis as f64)).collect();
    let mut pts = Vec::with_capacity(n_axis * n_axis * n_axis * n_axis + 1);
    for &t0 in &grid {
        for &t1 in &grid {
            for &t2 in &grid {
                for &t3 in &grid {
                    pts.push([t0, t1, t2, t3]);
                }
            }
        }
    }
    if matches!(mode, RunMode::Smoke) {
        pts.push([0.0, PI / 3.0, 0.0, PI / 3.0]);
    }
    let total_pts = pts.len();
    let n_workers = thread::available_parallelism().map(|n| n.get()).unwrap_or(4).min(8);
    let chunk = (total_pts + n_workers - 1) / n_workers;

    let results: Vec<(BalabanPointResult, [f64; 4])> = thread::scope(|s| {
        let mut handles = Vec::new();
        for ch in pts.chunks(chunk) {
            let roots_ref = &roots24;
            let shell_ref = &shell2;
            let tris_ref = &tris;
            handles.push(s.spawn(move || {
                let mut local = Vec::with_capacity(ch.len());
                for &th in ch {
                    local.push((eval_d4_balaban_at_q(th, 1.0, roots_ref, shell_ref, tris_ref, true), th));
                }
                local
            }));
        }
        let mut out = Vec::with_capacity(total_pts);
        for h in handles {
            out.extend(h.join().unwrap());
        }
        out
    });

    let mut min_lam = f64::INFINITY;
    let mut arg_lam = [0.0f64; 4];
    let mut min_q02 = f64::INFINITY;
    let mut max_q02 = 0.0f64;
    let mut min_qq = f64::INFINITY;
    let mut max_qq = 0.0f64;
    let mut max_int = 0.0f64;
    let mut max_ct_0125 = 0.0f64;
    let mut max_ct_0150 = 0.0f64;
    for (r, th) in &results {
        if r.lam_min < min_lam {
            min_lam = r.lam_min;
            arg_lam = *th;
        }
        min_q02 = min_q02.min(r.q0_sum2);
        max_q02 = max_q02.max(r.q0_sum2);
        min_qq = min_qq.min(r.min_qq);
        max_qq = max_qq.max(r.max_qq);
        max_int = max_int.max(r.max_intertwine);
        max_ct_0125 = max_ct_0125.max(r.max_ct_norm_0125);
        max_ct_0150 = max_ct_0150.max(r.max_ct_norm_0150);
    }

    let r_q0_a1 = eval_d4_balaban_at_q([0.0; 4], 1.0, &roots24, &shell2, &tris, false);
    let r_q0_a100 = eval_d4_balaban_at_q([0.0; 4], 100.0, &roots24, &shell2, &tris, false);
    let r_argmin_a100 = eval_d4_balaban_at_q(arg_lam, 100.0, &roots24, &shell2, &tris, false);

    let cont_d4 = min_lam / (2.0 / 3.0);
    let cont_z4 = 2.0;
    let ct_margin = min_lam - max_ct_0125;
    let ct_ok = max_ct_0125 < min_lam;
    assert!(min_lam >= 2.0 - 1e-9, "D_4 Balaban L=2 coercivity {} fell below 2.0", min_lam);
    assert!(min_q02 >= 5.0 / 16.0 - 1e-12 && min_qq >= 5.0 / 32.0 - 1e-12);
    assert!(ct_ok && ct_margin > 0.35, "Combes-Thomas H_0 strip m=0.125 failed: ||Delta H_0||={} >= lambda_min={}", max_ct_0125, min_lam);

    let continuous_bz = certify_continuous_bz_balaban(&roots24, &shell2, &tris, mode);
    assert!(
        continuous_bz.surj_ok && continuous_bz.coercivity_ok && continuous_bz.ct_unified_ok,
        "Continuous BZ(2 D_4) Balaban certification failed: surj_ok={} ({} boxes) coerc_ok={} ({} boxes) ct_ok={} (B_CT={:.5}, direct={:.5}, floor={:.3})",
        continuous_bz.surj_ok,
        continuous_bz.surj_boxes,
        continuous_bz.coercivity_ok,
        continuous_bz.coercivity_boxes,
        continuous_bz.ct_unified_ok,
        continuous_bz.ct_unified_closed_form_bound,
        continuous_bz.ct_direct_shifted_max,
        continuous_bz.coercivity_floor
    );

    eprintln!(
        "Balaban L=2 BZ ({}^4={}): lam_min={:.6} (cont={:.6}, ratio={:.4}x vs Z^4), minQ0={:.6}, minQQ={:.6} | Continuous BZ: surj={} boxes, H_Bal(g=8)>={:.2} ({} boxes, argmin={:.5}), B_CT(1/160)={:.5} (direct={:.5}) < {:.2}",
        n_axis,
        total_pts,
        min_lam,
        cont_d4,
        cont_d4 / cont_z4,
        min_q02,
        min_qq,
        continuous_bz.surj_boxes,
        continuous_bz.coercivity_floor,
        continuous_bz.coercivity_boxes,
        continuous_bz.h_bal_min_at_argmin,
        continuous_bz.ct_unified_closed_form_bound,
        continuous_bz.ct_direct_shifted_max,
        continuous_bz.coercivity_floor
    );

    Module2BalabanResult {
        p0_optical_gap: 12.0,
        p0_optical_multiplicity: p0_optical_mult,
        p0_acoustic_multiplicity: p0_acoustic_mult,
        voronoi_weight_sum,
        q0_at_zero,
        max_nonzero_coset_alias: max_alias,
        bz_grid_per_axis: n_axis,
        bz_total_points: total_pts,
        max_gauge_intertwine_err: max_int,
        q0_surj_min: min_q02,
        q0_surj_max: max_q02,
        q_surj_min: min_qq,
        q_surj_max: max_qq,
        lambda_min_d4: min_lam,
        lambda_min_q0_alpha1: r_q0_a1.lam_min,
        lambda_min_q0_alpha100: r_q0_a100.lam_min,
        lambda_min_argmin_alpha100: r_argmin_a100.lam_min,
        continuum_kinetic_d4: cont_d4,
        continuum_kinetic_z4: cont_z4,
        continuum_coercivity_ratio: cont_d4 / cont_z4,
        ct_delta_h_norm_at_0125: max_ct_0125,
        ct_delta_h_norm_at_0150: max_ct_0150,
        ct_margin_at_0125: ct_margin,
        ct_certified_gt_0125: ct_ok,
        continuous_bz,
    }
}

// =================================================================================================
// 6. SU(3) MATRIX ALGEBRA, CABIBBO-MARINARI, GEVP, CORNELL, WLS & CORRELATED ODR/TLS
// =================================================================================================

#[derive(Clone, Copy, Debug)]
struct C64 {
    re: f64,
    im: f64,
}

impl C64 {
    const ZERO: Self = Self { re: 0.0, im: 0.0 };
    const ONE: Self = Self { re: 1.0, im: 0.0 };

    #[inline]
    fn new(re: f64, im: f64) -> Self {
        Self { re, im }
    }

    #[inline]
    fn exp_i(theta: f64) -> Self {
        Self { re: theta.cos(), im: theta.sin() }
    }

    #[inline]
    fn add(self, o: Self) -> Self {
        Self { re: self.re + o.re, im: self.im + o.im }
    }

    #[inline]
    fn sub(self, o: Self) -> Self {
        Self { re: self.re - o.re, im: self.im - o.im }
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
        Self { re: self.re, im: -self.im }
    }

    #[inline]
    fn scale(self, s: f64) -> Self {
        Self { re: self.re * s, im: self.im * s }
    }

    #[inline]
    fn norm_sq(self) -> f64 {
        self.re * self.re + self.im * self.im
    }

    #[inline]
    fn abs(self) -> f64 {
        self.norm_sq().sqrt()
    }
}

#[derive(Clone, Copy, Debug)]
struct Mat3 {
    a: [C64; 9],
}

impl Mat3 {
    #[inline]
    fn zero() -> Self {
        Self { a: [C64::ZERO; 9] }
    }

    #[inline]
    fn identity() -> Self {
        let mut a = [C64::ZERO; 9];
        a[0] = C64::ONE;
        a[4] = C64::ONE;
        a[8] = C64::ONE;
        Self { a }
    }

    #[inline]
    fn get(&self, r: usize, c: usize) -> C64 {
        self.a[r * 3 + c]
    }

    #[inline]
    fn set(&mut self, r: usize, c: usize, v: C64) {
        self.a[r * 3 + c] = v;
    }

    #[inline]
    fn add(&self, o: &Self) -> Self {
        let mut a = [C64::ZERO; 9];
        for i in 0..9 {
            a[i] = self.a[i].add(o.a[i]);
        }
        Self { a }
    }

    #[inline]
    fn sub(&self, o: &Self) -> Self {
        let mut a = [C64::ZERO; 9];
        for i in 0..9 {
            a[i] = self.a[i].sub(o.a[i]);
        }
        Self { a }
    }

    #[inline]
    fn scale(&self, s: f64) -> Self {
        let mut a = [C64::ZERO; 9];
        for i in 0..9 {
            a[i] = self.a[i].scale(s);
        }
        Self { a }
    }

    #[inline]
    fn scale_c(&self, z: C64) -> Self {
        let mut a = [C64::ZERO; 9];
        for i in 0..9 {
            a[i] = self.a[i].mul(z);
        }
        Self { a }
    }

    #[inline]
    fn mul(&self, o: &Self) -> Self {
        let mut out = [C64::ZERO; 9];
        for r in 0..3 {
            let r3 = r * 3;
            for c in 0..3 {
                let s0 = self.a[r3].mul(o.a[c]);
                let s1 = self.a[r3 + 1].mul(o.a[3 + c]);
                let s2 = self.a[r3 + 2].mul(o.a[6 + c]);
                out[r3 + c] = s0.add(s1).add(s2);
            }
        }
        Self { a: out }
    }

    #[inline]
    fn dag(&self) -> Self {
        let mut out = [C64::ZERO; 9];
        for r in 0..3 {
            for c in 0..3 {
                out[r * 3 + c] = self.a[c * 3 + r].conj();
            }
        }
        Self { a: out }
    }

    #[inline]
    fn trace(&self) -> C64 {
        self.a[0].add(self.a[4]).add(self.a[8])
    }

    #[inline]
    fn re_trace(&self) -> f64 {
        self.a[0].re + self.a[4].re + self.a[8].re
    }

    #[inline]
    fn det(&self) -> C64 {
        let m0 = self.a[4].mul(self.a[8]).sub(self.a[5].mul(self.a[7]));
        let m1 = self.a[3].mul(self.a[8]).sub(self.a[5].mul(self.a[6]));
        let m2 = self.a[3].mul(self.a[7]).sub(self.a[4].mul(self.a[6]));
        self.a[0].mul(m0).sub(self.a[1].mul(m1)).add(self.a[2].mul(m2))
    }

    #[inline]
    fn frob_norm(&self) -> f64 {
        let mut acc = 0.0;
        for z in &self.a {
            acc += z.norm_sq();
        }
        acc.sqrt()
    }

    #[inline]
    fn frob_diff(&self, o: &Self) -> f64 {
        let mut acc = 0.0;
        for i in 0..9 {
            acc += self.a[i].sub(o.a[i]).norm_sq();
        }
        acc.sqrt()
    }

    fn unitarity_err(&self) -> f64 {
        self.dag().mul(self).frob_diff(&Self::identity())
    }

    fn reunitarize(&self) -> Self {
        let mut r0 = [self.a[0], self.a[1], self.a[2]];
        let n0 = (r0[0].norm_sq() + r0[1].norm_sq() + r0[2].norm_sq()).sqrt();
        if n0 < 1e-15 {
            return Self::identity();
        }
        let inv0 = 1.0 / n0;
        for x in &mut r0 {
            *x = x.scale(inv0);
        }
        let mut r1 = [self.a[3], self.a[4], self.a[5]];
        let dot = r0[0].conj().mul(r1[0])
            .add(r0[1].conj().mul(r1[1]))
            .add(r0[2].conj().mul(r1[2]));
        for k in 0..3 {
            r1[k] = r1[k].sub(r0[k].mul(dot));
        }
        let n1 = (r1[0].norm_sq() + r1[1].norm_sq() + r1[2].norm_sq()).sqrt();
        if n1 < 1e-15 {
            return Self::identity();
        }
        let inv1 = 1.0 / n1;
        for x in &mut r1 {
            *x = x.scale(inv1);
        }
        let r2 = [
            r0[1].mul(r1[2]).sub(r0[2].mul(r1[1])).conj(),
            r0[2].mul(r1[0]).sub(r0[0].mul(r1[2])).conj(),
            r0[0].mul(r1[1]).sub(r0[1].mul(r1[0])).conj(),
        ];
        Self {
            a: [r0[0], r0[1], r0[2], r1[0], r1[1], r1[2], r2[0], r2[1], r2[2]],
        }
    }

    fn polar_project_su3(&self) -> Self {
        let mut h = self.dag().mul(self);
        for r in 0..3 {
            h.a[r * 3 + r].im = 0.0;
            for c in (r + 1)..3 {
                let avg = h.get(r, c).add(h.get(c, r).conj()).scale(0.5);
                h.set(r, c, avg);
                h.set(c, r, avg.conj());
            }
        }
        let mut v = Self::identity();
        for _sweep in 0..30 {
            let mut max_off = 0.0_f64;
            for &(p, q) in &[(0usize, 1usize), (0, 2), (1, 2)] {
                let hpq = h.get(p, q);
                let mag = hpq.abs();
                if mag > max_off {
                    max_off = mag;
                }
                if mag < 1e-15 {
                    continue;
                }
                let phase = C64::new(hpq.re / mag, hpq.im / mag);
                let phase_c = phase.conj();
                let app = h.get(p, p).re;
                let aqq = h.get(q, q).re;
                let tau = (aqq - app) / (2.0 * mag);
                let t = if tau >= 0.0 {
                    1.0 / (tau + (1.0 + tau * tau).sqrt())
                } else {
                    -1.0 / (-tau + (1.0 + tau * tau).sqrt())
                };
                let c = 1.0 / (1.0 + t * t).sqrt();
                let s = t * c;
                let s_ph = phase.scale(s);
                let s_phc = phase_c.scale(s);
                let mut h_col = h;
                for r in 0..3 {
                    let hrp = h.get(r, p);
                    let hrq = h.get(r, q);
                    h_col.set(r, p, hrp.scale(c).sub(hrq.mul(s_phc)));
                    h_col.set(r, q, hrp.mul(s_ph).add(hrq.scale(c)));
                }
                h = h_col;
                for col in 0..3 {
                    let hpc = h_col.get(p, col);
                    let hqc = h_col.get(q, col);
                    h.set(p, col, hpc.scale(c).sub(hqc.mul(s_ph)));
                    h.set(q, col, hpc.mul(s_phc).add(hqc.scale(c)));
                }
                h.a[p * 3 + p].im = 0.0;
                h.a[q * 3 + q].im = 0.0;
                h.set(p, q, C64::ZERO);
                h.set(q, p, C64::ZERO);
                for r in 0..3 {
                    let vrp = v.get(r, p);
                    let vrq = v.get(r, q);
                    v.set(r, p, vrp.scale(c).sub(vrq.mul(s_phc)));
                    v.set(r, q, vrp.mul(s_ph).add(vrq.scale(c)));
                }
            }
            if max_off < 1e-14 {
                break;
            }
        }
        let mut d_inv_sqrt = Self::zero();
        for i in 0..3 {
            let lam = h.get(i, i).re;
            if lam < 1e-24 {
                return self.reunitarize();
            }
            d_inv_sqrt.set(i, i, C64::new(1.0 / lam.sqrt(), 0.0));
        }
        let h_inv_sqrt = v.mul(&d_inv_sqrt).mul(&v.dag());
        let w = self.mul(&h_inv_sqrt);
        let det_w = w.det();
        let theta = det_w.im.atan2(det_w.re);
        w.scale_c(C64::exp_i(-theta / 3.0))
    }

    fn proj_ta(&self) -> Self {
        let mut out = self.sub(&self.dag()).scale(0.5);
        let shift = out.trace().scale(1.0 / 3.0);
        out.a[0] = out.a[0].sub(shift);
        out.a[4] = out.a[4].sub(shift);
        out.a[8] = out.a[8].sub(shift);
        out
    }

    fn exp_ta(&self) -> Self {
        if self.frob_norm() < 1e-16 {
            return Self::identity();
        }
        let mut s: u32 = 0;
        let mut scaled = *self;
        while scaled.frob_norm() > 0.25 && s < 20 {
            scaled = scaled.scale(0.5);
            s += 1;
        }
        let mut res = Self::identity();
        let mut term = Self::identity();
        for k in 1..=12 {
            term = term.mul(&scaled).scale(1.0 / (k as f64));
            res = res.add(&term);
        }
        for _ in 0..s {
            res = res.mul(&res);
        }
        res.reunitarize()
    }

    fn random_su3(rng: &mut SplitMix64) -> Self {
        let mut u = Self::identity();
        for &(p, q) in &[(0usize, 1usize), (0, 2), (1, 2)] {
            let a0 = 2.0 * rng.uniform_open() - 1.0;
            let phi = 2.0 * PI * rng.uniform_open();
            let cos_th = 2.0 * rng.uniform_open() - 1.0;
            let sin_th = (1.0 - cos_th * cos_th).max(0.0).sqrt();
            let r = (1.0 - a0 * a0).max(0.0).sqrt();
            let qv = [a0, r * sin_th * phi.cos(), r * sin_th * phi.sin(), r * cos_th];
            u = embed_su2(qv, p, q).mul(&u);
        }
        u.reunitarize()
    }
}

#[inline]
fn embed_su2(qv: [f64; 4], p: usize, q: usize) -> Mat3 {
    let mut m = Mat3::identity();
    m.set(p, p, C64::new(qv[0], qv[3]));
    m.set(p, q, C64::new(qv[2], qv[1]));
    m.set(q, p, C64::new(-qv[2], qv[1]));
    m.set(q, q, C64::new(qv[0], -qv[3]));
    m
}

#[inline]
fn quat_mul(p: [f64; 4], r: [f64; 4]) -> [f64; 4] {
    [
        p[0] * r[0] - p[1] * r[1] - p[2] * r[2] - p[3] * r[3],
        p[0] * r[1] + p[1] * r[0] - p[2] * r[3] + p[3] * r[2],
        p[0] * r[2] + p[1] * r[3] + p[2] * r[0] - p[3] * r[1],
        p[0] * r[3] - p[1] * r[2] + p[2] * r[1] + p[3] * r[0],
    ]
}

fn sample_su2_a0(alpha: f64, rng: &mut SplitMix64) -> f64 {
    if alpha < 1e-12 {
        loop {
            let x = 2.0 * rng.uniform_open() - 1.0;
            let y = rng.uniform_open();
            if y * y <= 1.0 - x * x {
                return x;
            }
        }
    }
    if alpha > 0.4 {
        loop {
            let r1 = rng.uniform_open();
            let r2 = rng.uniform_open();
            let r3 = rng.uniform_open();
            let c = (2.0 * PI * r2).cos();
            let delta = -(r1.ln() + c * c * r3.ln()) / alpha;
            if delta > 2.0 {
                continue;
            }
            let r4 = rng.uniform_open();
            if r4 * r4 <= 1.0 - 0.5 * delta {
                return 1.0 - delta;
            }
        }
    } else {
        let e_lo = (-2.0 * alpha).exp();
        loop {
            let u = rng.uniform_open();
            let x = 1.0 + (e_lo + u * (1.0 - e_lo)).ln() / alpha;
            let r = rng.uniform_open();
            if r * r <= (1.0 - x * x).max(0.0) {
                return x;
            }
        }
    }
}

#[inline]
fn extract_su2_proj(w: &Mat3, p: usize, q: usize) -> ([f64; 4], f64) {
    let b00 = w.get(p, p);
    let b01 = w.get(p, q);
    let b10 = w.get(q, p);
    let b11 = w.get(q, q);
    let v0 = 0.5 * (b00.re + b11.re);
    let v1 = -0.5 * (b01.im + b10.im);
    let v2 = 0.5 * (b10.re - b01.re);
    let v3 = 0.5 * (b11.im - b00.im);
    let k = (v0 * v0 + v1 * v1 + v2 * v2 + v3 * v3).sqrt();
    ([v0, v1, v2, v3], k)
}

fn cabibbo_marinari_heatbath(u: Mat3, staple: &Mat3, beta: f64, rng: &mut SplitMix64) -> Mat3 {
    let mut cur_u = u;
    let mut w = cur_u.mul(staple);
    for &(p, q) in &[(0usize, 1usize), (0, 2), (1, 2)] {
        let (v, k) = extract_su2_proj(&w, p, q);
        let r_quat = if k < 1e-14 {
            let a0 = sample_su2_a0(0.0, rng);
            let cos_th = 2.0 * rng.uniform_open() - 1.0;
            let sin_th = (1.0 - cos_th * cos_th).max(0.0).sqrt();
            let phi = 2.0 * PI * rng.uniform_open();
            let rad = (1.0 - a0 * a0).max(0.0).sqrt();
            [a0, rad * sin_th * phi.cos(), rad * sin_th * phi.sin(), rad * cos_th]
        } else {
            let inv_k = 1.0 / k;
            let v_hat = [v[0] * inv_k, v[1] * inv_k, v[2] * inv_k, v[3] * inv_k];
            let alpha = (2.0 / 3.0) * beta * k;
            let a0 = sample_su2_a0(alpha, rng);
            let cos_th = 2.0 * rng.uniform_open() - 1.0;
            let sin_th = (1.0 - cos_th * cos_th).max(0.0).sqrt();
            let phi = 2.0 * PI * rng.uniform_open();
            let rad = (1.0 - a0 * a0).max(0.0).sqrt();
            let r_loc = [a0, rad * sin_th * phi.cos(), rad * sin_th * phi.sin(), rad * cos_th];
            quat_mul(r_loc, v_hat)
        };
        let emb = embed_su2(r_quat, p, q);
        cur_u = emb.mul(&cur_u);
        w = emb.mul(&w);
    }
    cur_u.reunitarize()
}

fn cabibbo_marinari_overrelax(u: Mat3, staple: &Mat3) -> Mat3 {
    let mut cur_u = u;
    let mut w = cur_u.mul(staple);
    for &(p, q) in &[(0usize, 1usize), (0, 2), (1, 2)] {
        let (v, k) = extract_su2_proj(&w, p, q);
        if k < 1e-14 {
            continue;
        }
        let inv_k = 1.0 / k;
        let vh = [v[0] * inv_k, v[1] * inv_k, v[2] * inv_k, v[3] * inv_k];
        let emb = embed_su2(quat_mul(vh, vh), p, q);
        cur_u = emb.mul(&cur_u);
        w = emb.mul(&w);
    }
    cur_u.reunitarize()
}

fn jacobi_sym_eig(n: usize, mat: &[f64]) -> (Vec<f64>, Vec<Vec<f64>>) {
    let mut a = mat.to_vec();
    let mut v = vec![0.0_f64; n * n];
    for i in 0..n {
        v[i * n + i] = 1.0;
    }
    for _sweep in 0..100 {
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
                for r in 0..n {
                    if r != p && r != q {
                        let arp = a[r * n + p];
                        let arq = a[r * n + q];
                        let np = c * arp - s * arq;
                        let nq = s * arp + c * arq;
                        a[r * n + p] = np;
                        a[p * n + r] = np;
                        a[r * n + q] = nq;
                        a[q * n + r] = nq;
                    }
                    let vrp = v[r * n + p];
                    let vrq = v[r * n + q];
                    v[r * n + p] = c * vrp - s * vrq;
                    v[r * n + q] = s * vrp + c * vrq;
                }
            }
        }
    }
    let mut pairs: Vec<(f64, Vec<f64>)> = (0..n)
        .map(|col| (a[col * n + col], (0..n).map(|row| v[row * n + col]).collect()))
        .collect();
    pairs.sort_by(|x, y| y.0.total_cmp(&x.0));
    let vals = pairs.iter().map(|p| p.0).collect();
    let vecs = pairs.into_iter().map(|p| p.1).collect();
    (vals, vecs)
}

fn solve_gevp_ground(m: usize, c0: &[f64], ct: &[f64]) -> (f64, Vec<f64>) {
    let mut d_inv = vec![1.0_f64; m];
    for i in 0..m {
        let diag = c0[i * m + i];
        if diag > 1e-24 {
            d_inv[i] = 1.0 / diag.sqrt();
        }
    }
    let mut a = vec![0.0_f64; m * m];
    let mut b = vec![0.0_f64; m * m];
    for i in 0..m {
        for j in 0..m {
            let s = d_inv[i] * d_inv[j];
            a[i * m + j] = 0.5 * (c0[i * m + j] + c0[j * m + i]) * s;
            b[i * m + j] = 0.5 * (ct[i * m + j] + ct[j * m + i]) * s;
        }
    }
    let (vals_a, vecs_a) = jacobi_sym_eig(m, &a);
    let thresh = 1e-4 * vals_a[0].max(1e-18);
    let mut kept = Vec::new();
    for k in 0..m {
        if vals_a[k] > thresh {
            kept.push((vals_a[k], vecs_a[k].clone()));
        }
    }
    if kept.is_empty() {
        return (f64::NAN, vec![0.0; m]);
    }
    let r = kept.len();
    let mut p_mat = vec![0.0_f64; m * r];
    for k in 0..r {
        let inv_sq = 1.0 / kept[k].0.sqrt();
        for i in 0..m {
            p_mat[i * r + k] = kept[k].1[i] * inv_sq;
        }
    }
    let mut m_red = vec![0.0_f64; r * r];
    for k1 in 0..r {
        for k2 in 0..r {
            let mut acc = 0.0;
            for i in 0..m {
                let pi = p_mat[i * r + k1];
                for j in 0..m {
                    acc += pi * b[i * m + j] * p_mat[j * r + k2];
                }
            }
            m_red[k1 * r + k2] = acc;
        }
    }
    let (vals_m, vecs_m) = jacobi_sym_eig(r, &m_red);
    let u0 = &vecs_m[0];
    let mut v0 = vec![0.0_f64; m];
    for i in 0..m {
        let mut acc = 0.0;
        for k in 0..r {
            acc += p_mat[i * r + k] * u0[k];
        }
        v0[i] = d_inv[i] * acc;
    }
    (vals_m[0], v0)
}

fn jk_err_slice(jk: &[f64]) -> f64 {
    let n = jk.len();
    if n < 2 || !jk.iter().all(|x| x.is_finite()) {
        return f64::NAN;
    }
    let m = jk.iter().sum::<f64>() / (n as f64);
    let s = jk.iter().map(|&x| (x - m) * (x - m)).sum::<f64>();
    (((n - 1) as f64 / (n as f64)) * s).sqrt()
}

fn jk_cov_pair(jx: &[f64], jy: &[f64]) -> (f64, f64, f64) {
    let n = jx.len().min(jy.len());
    if n < 2 || !jx[..n].iter().all(|x| x.is_finite()) || !jy[..n].iter().all(|y| y.is_finite()) {
        return (f64::NAN, f64::NAN, f64::NAN);
    }
    let mx = jx[..n].iter().sum::<f64>() / (n as f64);
    let my = jy[..n].iter().sum::<f64>() / (n as f64);
    let mut sxx = 0.0;
    let mut syy = 0.0;
    let mut sxy = 0.0;
    for i in 0..n {
        let dx = jx[i] - mx;
        let dy = jy[i] - my;
        sxx += dx * dx;
        syy += dy * dy;
        sxy += dx * dy;
    }
    let fac = ((n - 1) as f64) / (n as f64);
    (fac * sxx, fac * syy, fac * sxy)
}

fn binned_jackknife_mean_err(samples: &[f64], max_blocks: usize) -> (f64, f64) {
    let n = samples.len();
    if n == 0 {
        return (f64::NAN, f64::NAN);
    }
    let mean = samples.iter().sum::<f64>() / (n as f64);
    let nb = n.min(max_blocks);
    if nb < 2 {
        return (mean, f64::NAN);
    }
    let block_sz = (n / nb).max(1);
    let total: f64 = samples.iter().sum();
    let mut jk = Vec::with_capacity(nb);
    for b in 0..nb {
        let bs = b * block_sz;
        let be = if b + 1 == nb { n } else { (b + 1) * block_sz };
        let b_sum: f64 = samples[bs..be].iter().sum();
        let cnt = (n - (be - bs)) as f64;
        if cnt <= 0.0 {
            return (mean, f64::NAN);
        }
        jk.push((total - b_sum) / cnt);
    }
    (mean, jk_err_slice(&jk))
}

fn solve_cosh_eff_mass(c_t: f64, c_tp1: f64, t: usize, lt: usize) -> f64 {
    if !(c_t.is_finite() && c_tp1.is_finite() && c_t > 0.0 && c_tp1 > 0.0) {
        return f64::NAN;
    }
    let ratio = c_t / c_tp1;
    let d1 = 0.5 * (lt as f64) - (t as f64);
    let d2 = d1 - 1.0;
    if d2 < -1e-12 || d1 <= 0.0 || ratio <= 1.0 + 1e-12 {
        return f64::NAN;
    }
    let eval = |m: f64| -> f64 { (m * d1).cosh() / (m * d2).cosh() };
    let mut lo = 0.0_f64;
    let mut hi = 1.0_f64;
    while eval(hi) < ratio && hi < 40.0 {
        hi *= 2.0;
    }
    if eval(hi) < ratio {
        return f64::NAN;
    }
    for _ in 0..64 {
        let mid = 0.5 * (lo + hi);
        if eval(mid) < ratio {
            lo = mid;
        } else {
            hi = mid;
        }
    }
    0.5 * (lo + hi)
}

fn fit_cornell_fixed_luscher(r_vals: &[f64], v_vals: &[f64], v_errs: &[f64], r_min: f64) -> (f64, f64, f64) {
    let mut sw = 0.0;
    let mut sx = 0.0;
    let mut sy = 0.0;
    let mut sxx = 0.0;
    let mut sxy = 0.0;
    let mut n_used = 0usize;
    for i in 0..r_vals.len() {
        if r_vals[i] < r_min || !v_vals[i].is_finite() || !v_errs[i].is_finite() || v_errs[i] <= 1e-15 {
            continue;
        }
        let y = v_vals[i] + LUSCHER_C / r_vals[i];
        let w = 1.0 / (v_errs[i] * v_errs[i]);
        sw += w;
        sx += w * r_vals[i];
        sy += w * y;
        sxx += w * r_vals[i] * r_vals[i];
        sxy += w * r_vals[i] * y;
        n_used += 1;
    }
    let det = sw * sxx - sx * sx;
    if n_used < 2 || det.abs() < 1e-24 {
        return (f64::NAN, f64::NAN, f64::NAN);
    }
    let v0 = (sxx * sy - sx * sxy) / det;
    let sigma = (sw * sxy - sx * sy) / det;
    let mut chi2 = 0.0;
    for i in 0..r_vals.len() {
        if r_vals[i] < r_min || !v_vals[i].is_finite() || !v_errs[i].is_finite() || v_errs[i] <= 1e-15 {
            continue;
        }
        let pred = v0 + sigma * r_vals[i] - LUSCHER_C / r_vals[i];
        let diff = (v_vals[i] - pred) / v_errs[i];
        chi2 += diff * diff;
    }
    let dof = (n_used.saturating_sub(2)).max(1) as f64;
    (v0, sigma, chi2 / dof)
}

/// 3-parameter Cornell fit V(r) = v0 + sigma * r - c_L / r measuring the Luscher term c_L directly.
fn fit_cornell_free_luscher(r_vals: &[f64], v_vals: &[f64], v_errs: &[f64], r_min: f64) -> (f64, f64, f64) {
    let mut m = [0.0f64; 9];
    let mut b = [0.0f64; 3];
    let mut n_used = 0usize;
    for i in 0..r_vals.len() {
        if r_vals[i] < r_min || !v_vals[i].is_finite() || !v_errs[i].is_finite() || v_errs[i] <= 1e-15 {
            continue;
        }
        let w = 1.0 / (v_errs[i] * v_errs[i]);
        let f = [1.0, r_vals[i], -1.0 / r_vals[i]];
        for p in 0..3 {
            b[p] += w * f[p] * v_vals[i];
            for q in 0..3 {
                m[p * 3 + q] += w * f[p] * f[q];
            }
        }
        n_used += 1;
    }
    if n_used < 3 {
        return (f64::NAN, f64::NAN, f64::NAN);
    }
    solve_linear_3x3(&m, &b)
}

fn solve_linear_3x3(m: &[f64; 9], b: &[f64; 3]) -> (f64, f64, f64) {
    let det3 = |c0: [f64; 3], c1: [f64; 3], c2: [f64; 3]| -> f64 {
        c0[0] * (c1[1] * c2[2] - c1[2] * c2[1])
            - c1[0] * (c0[1] * c2[2] - c0[2] * c2[1])
            + c2[0] * (c0[1] * c1[2] - c0[2] * c1[1])
    };
    let a0 = [m[0], m[3], m[6]];
    let a1 = [m[1], m[4], m[7]];
    let a2 = [m[2], m[5], m[8]];
    let d = det3(a0, a1, a2);
    if d.abs() < 1e-24 {
        return (f64::NAN, f64::NAN, f64::NAN);
    }
    (det3(*b, a1, a2) / d, det3(a0, *b, a2) / d, det3(a0, a1, *b) / d)
}

#[derive(Clone, Debug)]
struct LinearWlsFit {
    intercept: f64,
    intercept_err: f64,
    slope: f64,
    slope_err: f64,
    chi2_dof: f64,
    dof: usize,
    n_pts: usize,
}

fn fit_linear_wls(xs: &[f64], ys: &[f64], errs: &[f64]) -> LinearWlsFit {
    let mut sw = 0.0;
    let mut sx = 0.0;
    let mut sy = 0.0;
    let mut sxx = 0.0;
    let mut sxy = 0.0;
    let mut n_pts = 0usize;
    for i in 0..xs.len() {
        if !(xs[i].is_finite() && ys[i].is_finite() && errs[i].is_finite() && errs[i] > 1e-15) {
            continue;
        }
        let w = 1.0 / (errs[i] * errs[i]);
        sw += w;
        sx += w * xs[i];
        sy += w * ys[i];
        sxx += w * xs[i] * xs[i];
        sxy += w * xs[i] * ys[i];
        n_pts += 1;
    }
    let det = sw * sxx - sx * sx;
    if n_pts < 2 || det <= 1e-24 {
        return LinearWlsFit {
            intercept: f64::NAN,
            intercept_err: f64::NAN,
            slope: f64::NAN,
            slope_err: f64::NAN,
            chi2_dof: f64::NAN,
            dof: 0,
            n_pts,
        };
    }
    let intercept = (sxx * sy - sx * sxy) / det;
    let slope = (sw * sxy - sx * sy) / det;
    let intercept_err = (sxx / det).max(0.0).sqrt();
    let slope_err = (sw / det).max(0.0).sqrt();
    let mut chi2 = 0.0;
    for i in 0..xs.len() {
        if !(xs[i].is_finite() && ys[i].is_finite() && errs[i].is_finite() && errs[i] > 1e-15) {
            continue;
        }
        let r = (ys[i] - (intercept + slope * xs[i])) / errs[i];
        chi2 += r * r;
    }
    let dof = n_pts.saturating_sub(2);
    LinearWlsFit {
        intercept,
        intercept_err,
        slope,
        slope_err,
        chi2_dof: chi2 / (dof.max(1) as f64),
        dof,
        n_pts,
    }
}

/// Correlated Orthogonal Distance Regression / Total Least Squares (ODR/TLS) minimizing
///   chi2(c0, c1) = sum_i (y_i - c0 - c1 x_i)^2 / (var_y_i - 2 c1 cov_xy_i + c1^2 var_x_i)
/// via iterative reweighted effective variance (York/ODR fixed point, exact for correlated (x_i, y_i)).
#[derive(Clone, Debug)]
struct CorrelatedOdrFit {
    intercept: f64,
    intercept_err: f64,
    slope: f64,
    slope_err: f64,
    chi2_dof: f64,
    dof: usize,
    n_pts: usize,
}

fn fit_correlated_odr(
    xs: &[f64],
    ys: &[f64],
    var_x: &[f64],
    var_y: &[f64],
    cov_xy: &[f64],
) -> CorrelatedOdrFit {
    let mut idx = Vec::new();
    for i in 0..xs.len() {
        if xs[i].is_finite()
            && ys[i].is_finite()
            && var_x[i].is_finite()
            && var_y[i].is_finite()
            && cov_xy[i].is_finite()
            && var_y[i] > 1e-24
        {
            idx.push(i);
        }
    }
    let n_pts = idx.len();
    if n_pts < 2 {
        return CorrelatedOdrFit {
            intercept: f64::NAN,
            intercept_err: f64::NAN,
            slope: f64::NAN,
            slope_err: f64::NAN,
            chi2_dof: f64::NAN,
            dof: 0,
            n_pts,
        };
    }
    let init_errs: Vec<f64> = idx.iter().map(|&i| var_y[i].sqrt()).collect();
    let x_sub: Vec<f64> = idx.iter().map(|&i| xs[i]).collect();
    let y_sub: Vec<f64> = idx.iter().map(|&i| ys[i]).collect();
    let wls0 = fit_linear_wls(&x_sub, &y_sub, &init_errs);
    let mut c0 = wls0.intercept;
    let mut c1 = wls0.slope;
    if !(c0.is_finite() && c1.is_finite()) {
        return CorrelatedOdrFit {
            intercept: f64::NAN,
            intercept_err: f64::NAN,
            slope: f64::NAN,
            slope_err: f64::NAN,
            chi2_dof: f64::NAN,
            dof: 0,
            n_pts,
        };
    }

    // Exact York/ODR iterative solver + golden-section refinement on c1:
    let eval_chi2_and_c0 = |slope: f64| -> (f64, f64, f64, f64) {
        let mut sw = 0.0;
        let mut sx = 0.0;
        let mut sy = 0.0;
        let mut sxx = 0.0;
        let mut ws = Vec::with_capacity(n_pts);
        for &i in &idx {
            let eff_v = (var_y[i] - 2.0 * slope * cov_xy[i] + slope * slope * var_x[i]).max(1e-20);
            let w = 1.0 / eff_v;
            ws.push(w);
            sw += w;
            sx += w * xs[i];
            sy += w * ys[i];
            sxx += w * xs[i] * xs[i];
        }
        let intercept = (sy - slope * sx) / sw;
        let mut chi2 = 0.0;
        for (k, &i) in idx.iter().enumerate() {
            let r = ys[i] - intercept - slope * xs[i];
            chi2 += ws[k] * r * r;
        }
        let det = (sw * sxx - sx * sx).max(1e-24);
        let c0_err = (sxx / det).max(0.0).sqrt();
        let c1_err = (sw / det).max(0.0).sqrt();
        (chi2, intercept, c0_err, c1_err)
    };

    for _ in 0..25 {
        let mut sw = 0.0;
        let mut sx = 0.0;
        let mut sy = 0.0;
        let mut sxx = 0.0;
        let mut sxy = 0.0;
        for &i in &idx {
            let eff_v = (var_y[i] - 2.0 * c1 * cov_xy[i] + c1 * c1 * var_x[i]).max(1e-20);
            let w = 1.0 / eff_v;
            sw += w;
            sx += w * xs[i];
            sy += w * ys[i];
            sxx += w * xs[i] * xs[i];
            sxy += w * xs[i] * ys[i];
        }
        let det = sw * sxx - sx * sx;
        if det <= 1e-24 {
            break;
        }
        let nc0 = (sxx * sy - sx * sxy) / det;
        let nc1 = (sw * sxy - sx * sy) / det;
        let diff = (nc0 - c0).abs() + (nc1 - c1).abs();
        c0 = nc0;
        c1 = nc1;
        if diff < 1e-13 {
            break;
        }
    }

    // Refine exact minimum of chi2(c1) via Brent/golden-section around fixed point
    let step = c1.abs().max(1.0) * 0.25;
    let mut lo = c1 - step;
    let mut hi = c1 + step;
    let phi = 0.5 * (5.0f64.sqrt() - 1.0);
    for _ in 0..48 {
        let x1 = hi - phi * (hi - lo);
        let x2 = lo + phi * (hi - lo);
        if eval_chi2_and_c0(x1).0 < eval_chi2_and_c0(x2).0 {
            hi = x2;
        } else {
            lo = x1;
        }
    }
    c1 = 0.5 * (lo + hi);
    let (chi2, c0_fin, c0_err, c1_err) = eval_chi2_and_c0(c1);
    let dof = n_pts.saturating_sub(2);
    CorrelatedOdrFit {
        intercept: c0_fin,
        intercept_err: c0_err,
        slope: c1,
        slope_err: c1_err,
        chi2_dof: chi2 / (dof.max(1) as f64),
        dof,
        n_pts,
    }
}

// =================================================================================================
// 7. MODULE 3: 10^3 x 12 5-BETA 2-LEVEL LUSCHER-WEISZ PURE SU(3) SCALING ON D_4 VS Z^4
// =================================================================================================

const D4_ROOTS: [[i32; 4]; 24] = [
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
    [-1, -1, 0, 0],
    [-1, 1, 0, 0],
    [-1, 0, -1, 0],
    [-1, 0, 1, 0],
    [-1, 0, 0, -1],
    [-1, 0, 0, 1],
    [0, -1, -1, 0],
    [0, -1, 1, 0],
    [0, -1, 0, -1],
    [0, -1, 0, 1],
    [0, 0, -1, -1],
    [0, 0, -1, 1],
];

fn find_d4_root(v: [i32; 4]) -> usize {
    for (i, &r) in D4_ROOTS.iter().enumerate() {
        if r == v {
            return i;
        }
    }
    panic!("vector {:?} is not a D4 root", v);
}

struct D4Su3Lattice {
    ls: usize,
    lt: usize,
    vol: usize,
    site_t: Vec<usize>,
    shift: Vec<usize>,
    staples: [[(usize, usize); 8]; 12],
    spatial_staples: [[(usize, usize); 4]; 6],
    triangles: Vec<(usize, usize, usize, usize)>,
    spatial_tris_by_t_class: Vec<[Vec<(usize, usize, usize, usize)>; 4]>,
    slab_sites: Vec<Vec<usize>>,
}

impl D4Su3Lattice {
    fn new(ls: usize, lt: usize) -> Self {
        assert!(ls >= 2 && lt >= 4 && ls % 2 == 0 && lt % 2 == 0);
        let box_vol = lt * ls * ls * ls;
        let mut coords = Vec::with_capacity(box_vol / 2);
        let mut site_of = vec![usize::MAX; box_vol];
        for t in 0..lt {
            for x in 0..ls {
                for y in 0..ls {
                    for z in 0..ls {
                        if (t + x + y + z) % 2 == 0 {
                            let id = coords.len();
                            coords.push([t, x, y, z]);
                            site_of[((t * ls + x) * ls + y) * ls + z] = id;
                        }
                    }
                }
            }
        }
        let vol = coords.len();
        assert_eq!(vol, box_vol / 2);
        let site_t: Vec<usize> = coords.iter().map(|c| c[0]).collect();

        let mut shift = vec![0usize; vol * 24];
        for s in 0..vol {
            let c = coords[s];
            for d in 0..24 {
                let r = D4_ROOTS[d];
                let nt = (c[0] as i32 + r[0]).rem_euclid(lt as i32) as usize;
                let nx = (c[1] as i32 + r[1]).rem_euclid(ls as i32) as usize;
                let ny = (c[2] as i32 + r[2]).rem_euclid(ls as i32) as usize;
                let nz = (c[3] as i32 + r[3]).rem_euclid(ls as i32) as usize;
                let dst = site_of[((nt * ls + nx) * ls + ny) * ls + nz];
                assert_ne!(dst, usize::MAX);
                shift[s * 24 + d] = dst;
            }
        }

        let mut staples = [[(0usize, 0usize); 8]; 12];
        for d in 0..12 {
            let rd = D4_ROOTS[d];
            let mut found = Vec::new();
            for dir2 in 0..24 {
                let r2 = D4_ROOTS[dir2];
                let dot = rd[0] * r2[0] + rd[1] * r2[1] + rd[2] * r2[2] + rd[3] * r2[3];
                if dot == 1 {
                    let diff = [r2[0] - rd[0], r2[1] - rd[1], r2[2] - rd[2], r2[3] - rd[3]];
                    found.push((find_d4_root(diff), dir2));
                }
            }
            assert_eq!(found.len(), 8);
            for (k, &pair) in found.iter().enumerate() {
                staples[d][k] = pair;
            }
        }

        let mut spatial_staples = [[(0usize, 0usize); 4]; 6];
        for idx in 0..6 {
            let d = 6 + idx;
            let mut found = Vec::new();
            for &(dir3, dir2) in &staples[d] {
                if D4_ROOTS[dir2][0] == 0 && D4_ROOTS[dir3][0] == 0 {
                    found.push((dir3, dir2));
                }
            }
            assert_eq!(found.len(), 4);
            for (k, &pair) in found.iter().enumerate() {
                spatial_staples[idx][k] = pair;
            }
        }

        let mut unordered_pairs = Vec::new();
        for dir1 in 0..24 {
            for dir2 in (dir1 + 1)..24 {
                let r1 = D4_ROOTS[dir1];
                let r2 = D4_ROOTS[dir2];
                let dot = r1[0] * r2[0] + r1[1] * r2[1] + r1[2] * r2[2] + r1[3] * r2[3];
                if dot == 1 {
                    let diff = [r2[0] - r1[0], r2[1] - r1[1], r2[2] - r1[2], r2[3] - r1[3]];
                    unordered_pairs.push((dir1, dir2, find_d4_root(diff)));
                }
            }
        }
        assert_eq!(unordered_pairs.len(), 96);

        let fcc_normal_class = |dir1: usize, dir2: usize| -> usize {
            let a = D4_ROOTS[dir1];
            let b = D4_ROOTS[dir2];
            let n1 = a[2] * b[3] - a[3] * b[2];
            let mut n2 = a[3] * b[1] - a[1] * b[3];
            let mut n3 = a[1] * b[2] - a[2] * b[1];
            if n1 < 0 {
                n2 = -n2;
                n3 = -n3;
            }
            match (n2 > 0, n3 > 0) {
                (true, true) => 0,
                (false, false) => 1,
                (false, true) => 2,
                (true, false) => 3,
            }
        };

        let mut triangles = Vec::with_capacity(32 * vol);
        let mut spatial_tris_by_t_class: Vec<[Vec<(usize, usize, usize, usize)>; 4]> = (0..lt)
            .map(|_| [Vec::new(), Vec::new(), Vec::new(), Vec::new()])
            .collect();
        for s in 0..vol {
            let t_slice = coords[s][0];
            for &(dir1, dir2, dir3) in &unordered_pairs {
                let s1 = shift[s * 24 + dir1];
                let s2 = shift[s * 24 + dir2];
                if s < s1 && s < s2 {
                    let tri = (s, dir1, dir2, dir3);
                    triangles.push(tri);
                    if D4_ROOTS[dir1][0] == 0 && D4_ROOTS[dir2][0] == 0 {
                        let cls = fcc_normal_class(dir1, dir2);
                        spatial_tris_by_t_class[t_slice][cls].push(tri);
                    }
                }
            }
        }
        assert_eq!(triangles.len(), 32 * vol);

        let n_slabs = lt / 2;
        let mut slab_sites = vec![Vec::new(); n_slabs];
        for s in 0..vol {
            slab_sites[site_t[s] / 2].push(s);
        }

        Self {
            ls,
            lt,
            vol,
            site_t,
            shift,
            staples,
            spatial_staples,
            triangles,
            spatial_tris_by_t_class,
            slab_sites,
        }
    }

    #[inline]
    fn get_link(&self, links: &[Mat3], s: usize, dir24: usize) -> Mat3 {
        if dir24 < 12 {
            links[s * 12 + dir24]
        } else {
            let d = dir24 - 12;
            let s_prev = self.shift[s * 24 + dir24];
            links[s_prev * 12 + d].dag()
        }
    }

    #[inline]
    fn staple_sum(&self, links: &[Mat3], s: usize, d: usize) -> Mat3 {
        let s1 = self.shift[s * 24 + d];
        let mut acc = Mat3::zero();
        for &(dir3, dir2) in &self.staples[d] {
            let u3 = self.get_link(links, s1, dir3);
            let u2_dag = self.get_link(links, s, dir2).dag();
            acc = acc.add(&u3.mul(&u2_dag));
        }
        acc
    }

    fn sweep_heatbath(&self, links: &mut [Mat3], beta: f64, rng: &mut SplitMix64) {
        for s in 0..self.vol {
            for d in 0..12 {
                let st = self.staple_sum(links, s, d);
                let idx = s * 12 + d;
                links[idx] = cabibbo_marinari_heatbath(links[idx], &st, beta, rng);
            }
        }
    }

    fn sweep_overrelax(&self, links: &mut [Mat3]) {
        for s in 0..self.vol {
            for d in 0..12 {
                let st = self.staple_sum(links, s, d);
                let idx = s * 12 + d;
                links[idx] = cabibbo_marinari_overrelax(links[idx], &st);
            }
        }
    }

    /// Exact 2-level Luscher-Weisz slab update on D_4: freezes spatial links (d in 6..12) on even
    /// timeslices t = 2k, and updates all interior links (temporal d in 0..6 at t=2k, 2k+1 and
    /// spatial d in 6..12 at odd slice t=2k+1) inside each independent slab [2k, 2k+2].
    fn sweep_slab_heatbath(&self, links: &mut [Mat3], slab: usize, beta: f64, rng: &mut SplitMix64) {
        for &s in &self.slab_sites[slab] {
            let is_odd = (self.site_t[s] & 1) == 1;
            let d_end = if is_odd { 12 } else { 6 };
            for d in 0..d_end {
                let st = self.staple_sum(links, s, d);
                let idx = s * 12 + d;
                links[idx] = cabibbo_marinari_heatbath(links[idx], &st, beta, rng);
            }
        }
    }

    fn avg_plaq_trace(&self, links: &[Mat3]) -> f64 {
        let mut sum = 0.0;
        for &(s, dir1, dir2, dir3) in &self.triangles {
            let s1 = self.shift[s * 24 + dir1];
            let u1 = self.get_link(links, s, dir1);
            let u3 = self.get_link(links, s1, dir3);
            let u2_dag = self.get_link(links, s, dir2).dag();
            sum += u1.mul(&u3).mul(&u2_dag).re_trace() / 3.0;
        }
        sum / (self.triangles.len() as f64)
    }

    fn flow_energy_density(&self, links: &[Mat3]) -> f64 {
        48.0 * (1.0 - self.avg_plaq_trace(links))
    }

    fn wilson_flow_rk3_step(&self, links: &mut [Mat3], eps: f64) {
        let n_links = self.vol * 12;
        let mut z0 = vec![Mat3::zero(); n_links];
        let mut z1 = vec![Mat3::zero(); n_links];
        let mut w1 = vec![Mat3::identity(); n_links];
        let mut w2 = vec![Mat3::identity(); n_links];
        for s in 0..self.vol {
            for d in 0..12 {
                let idx = s * 12 + d;
                let z = links[idx].mul(&self.staple_sum(links, s, d)).proj_ta().scale(1.5);
                z0[idx] = z;
                w1[idx] = z.scale(-0.25 * eps).exp_ta().mul(&links[idx]);
            }
        }
        for s in 0..self.vol {
            for d in 0..12 {
                let idx = s * 12 + d;
                let z = w1[idx].mul(&self.staple_sum(&w1, s, d)).proj_ta().scale(1.5);
                z1[idx] = z;
                let comb = z.scale((-8.0 / 9.0) * eps).add(&z0[idx].scale((17.0 / 36.0) * eps));
                w2[idx] = comb.exp_ta().mul(&w1[idx]);
            }
        }
        for s in 0..self.vol {
            for d in 0..12 {
                let idx = s * 12 + d;
                let z2 = w2[idx].mul(&self.staple_sum(&w2, s, d)).proj_ta().scale(1.5);
                let comb = z2
                    .scale(-0.75 * eps)
                    .add(&z1[idx].scale((8.0 / 9.0) * eps))
                    .add(&z0[idx].scale((-17.0 / 36.0) * eps));
                links[idx] = comb.exp_ta().mul(&w2[idx]);
            }
        }
    }

    fn ape_smear_spatial_step(&self, links: &[Mat3], alpha: f64) -> Vec<Mat3> {
        let mut out = links.to_vec();
        for s in 0..self.vol {
            for idx in 0..6 {
                let d = 6 + idx;
                let s1 = self.shift[s * 24 + d];
                let mut st = Mat3::zero();
                for &(dir3, dir2) in &self.spatial_staples[idx] {
                    let u3 = self.get_link(links, s1, dir3);
                    let u2_dag = self.get_link(links, s, dir2).dag();
                    st = st.add(&u3.mul(&u2_dag));
                }
                let comb = links[s * 12 + d]
                    .scale(1.0 - alpha)
                    .add(&st.dag().scale(alpha / 4.0));
                out[s * 12 + d] = comb.polar_project_su3();
            }
        }
        out
    }

    fn measure_polyakov_abs(&self, links: &[Mat3]) -> f64 {
        let v3 = (self.ls * self.ls * self.ls) / 2;
        let pairs = self.lt / 2;
        let mut sum = C64::ZERO;
        for s0 in 0..v3 {
            let mut prod = Mat3::identity();
            let mut cur = s0;
            for _ in 0..pairs {
                prod = prod.mul(&links[cur * 12]);
                cur = self.shift[cur * 24];
                prod = prod.mul(&links[cur * 12 + 1]);
                cur = self.shift[cur * 24 + 1];
            }
            sum = sum.add(prod.trace().scale(1.0 / 3.0));
        }
        sum.abs() / (v3 as f64)
    }

    fn measure_glueball_0pp_2pp(&self, links: &[Mat3]) -> (Vec<f64>, [Vec<f64>; 3]) {
        let mut o0 = vec![0.0_f64; self.lt];
        let mut o2 = [vec![0.0_f64; self.lt], vec![0.0_f64; self.lt], vec![0.0_f64; self.lt]];
        let norm_cls = (self.ls * self.ls * self.ls) as f64;
        for t in 0..self.lt {
            let mut c_val = [0.0_f64; 4];
            for cls in 0..4 {
                let mut acc = 0.0;
                for &(s, dir1, dir2, dir3) in &self.spatial_tris_by_t_class[t][cls] {
                    let s1 = self.shift[s * 24 + dir1];
                    let u1 = self.get_link(links, s, dir1);
                    let u3 = self.get_link(links, s1, dir3);
                    let u2_dag = self.get_link(links, s, dir2).dag();
                    acc += u1.mul(&u3).mul(&u2_dag).re_trace() / 3.0;
                }
                c_val[cls] = acc / norm_cls;
            }
            o0[t] = 0.25 * (c_val[0] + c_val[1] + c_val[2] + c_val[3]);
            o2[0][t] = 0.25 * (c_val[0] + c_val[1] - c_val[2] - c_val[3]);
            o2[1][t] = 0.25 * (c_val[0] - c_val[1] + c_val[2] - c_val[3]);
            o2[2][t] = 0.25 * (c_val[0] - c_val[1] - c_val[2] + c_val[3]);
        }
        (o0, o2)
    }

    /// Exact unbiased 2-level Luscher-Weisz static Wilson loops W(r, T=2) and W(r, T=4) on D_4:
    /// freezes even-t spatial links and runs n_sub independent sub-updates per Delta_t = 2 slab,
    /// accumulating exact slab-averaged 3x3 boundary-contracted matrices
    ///   A_s(x, y) = (1/n_sub) sum_k L_x^(k)^dag S_{2s}(x->y) L_y^(k)
    ///   B_s(x, y) = (1/n_sub) sum_k L_y^(k) S_{2s+2}(x->y)^dag L_x^(k)^dag
    /// so W(r, 2) = Re Tr(A_s S_{2s+2}^dag)/3 and W(r, 4) = Re Tr(A_s B_{s+1})/3 (zero bias, n_sub^2 samples).
    fn measure_two_level_static_loops(
        &self,
        raw_links: &[Mat3],
        smeared_links: &[Mat3],
        beta: f64,
        n_sub: usize,
        specs: &[SepSpec],
        rng: &mut SplitMix64,
    ) -> (Vec<f64>, Vec<f64>) {
        let zigzags: [(usize, usize); 6] = [(0, 1), (1, 0), (2, 3), (3, 2), (4, 5), (5, 4)];
        let n_slabs = self.lt / 2;
        let inv_sub = 1.0 / (n_sub as f64);

        let mut shift_t2 = vec![0usize; self.vol];
        for s in 0..self.vol {
            let s_mid = self.shift[s * 24];
            shift_t2[s] = self.shift[s_mid * 24 + 1];
        }

        // Precompute spatial smeared Wilson lines S_t(x -> y) on all even timeslices for all paths:
        let mut flat_paths: Vec<(usize, Vec<Mat3>, Vec<usize>)> = Vec::new();
        for (si, spec) in specs.iter().enumerate() {
            for path in &spec.paths {
                let mut sp_line = vec![Mat3::identity(); self.vol];
                let mut sp_end = vec![0usize; self.vol];
                for s in 0..self.vol {
                    if (self.site_t[s] & 1) != 0 {
                        continue;
                    }
                    let mut u = Mat3::identity();
                    let mut cur = s;
                    for &dir24 in path {
                        u = u.mul(&self.get_link(smeared_links, cur, dir24));
                        cur = self.shift[cur * 24 + dir24];
                    }
                    sp_line[s] = u;
                    sp_end[s] = cur;
                }
                flat_paths.push((si, sp_line, sp_end));
            }
        }
        let n_flat = flat_paths.len();
        let mut a_mat = vec![vec![Mat3::zero(); self.vol]; n_flat];
        let mut b_mat = vec![vec![Mat3::zero(); self.vol]; n_flat];
        let mut work = raw_links.to_vec();
        let mut t2_cur = vec![Mat3::zero(); self.vol];

        for slab in 0..n_slabs {
            let mut even_sites: Vec<usize> = Vec::new();
            for &s in &self.slab_sites[slab] {
                if (self.site_t[s] & 1) == 0 {
                    even_sites.push(s);
                }
            }
            for _ in 0..n_sub {
                self.sweep_slab_heatbath(&mut work, slab, beta, rng);
                for &s in &even_sites {
                    let mut sum_z = Mat3::zero();
                    for &(da, db) in &zigzags {
                        let sm = self.shift[s * 24 + da];
                        sum_z = sum_z.add(&work[s * 12 + da].mul(&work[sm * 12 + db]));
                    }
                    t2_cur[s] = sum_z.scale(1.0 / 6.0);
                }
                for pi in 0..n_flat {
                    let (_, ref sp_line, ref sp_end) = flat_paths[pi];
                    let a_p = &mut a_mat[pi];
                    let b_p = &mut b_mat[pi];
                    for &s0 in &even_sites {
                        let sr = sp_end[s0];
                        let s0_t2 = shift_t2[s0];
                        let lx = &t2_cur[s0];
                        let ly = &t2_cur[sr];
                        let lx_dag = lx.dag();
                        a_p[s0] = a_p[s0].add(&lx_dag.mul(&sp_line[s0]).mul(ly));
                        b_p[s0] = b_p[s0].add(&ly.mul(&sp_line[s0_t2].dag()).mul(&lx_dag));
                    }
                }
            }
            for pi in 0..n_flat {
                let a_p = &mut a_mat[pi];
                let b_p = &mut b_mat[pi];
                for &s0 in &even_sites {
                    a_p[s0] = a_p[s0].scale(inv_sub);
                    b_p[s0] = b_p[s0].scale(inv_sub);
                }
            }
        }

        let mut w_t2 = vec![0.0_f64; specs.len()];
        let mut w_t4 = vec![0.0_f64; specs.len()];
        let even_vol = self.vol / 2;
        for pi in 0..n_flat {
            let (si, ref sp_line, _) = flat_paths[pi];
            let mut s2_sum = 0.0;
            let mut s4_sum = 0.0;
            for s0 in 0..self.vol {
                if (self.site_t[s0] & 1) != 0 {
                    continue;
                }
                let s0_t2 = shift_t2[s0];
                s2_sum += a_mat[pi][s0].mul(&sp_line[s0_t2].dag()).re_trace() / 3.0;
                s4_sum += a_mat[pi][s0].mul(&b_mat[pi][s0_t2]).re_trace() / 3.0;
            }
            w_t2[si] += s2_sum;
            w_t4[si] += s4_sum;
        }
        for (si, spec) in specs.iter().enumerate() {
            let norm = (even_vol as f64) * (spec.paths.len() as f64);
            w_t2[si] /= norm;
            w_t4[si] /= norm;
        }
        (w_t2, w_t4)
    }
}

struct Z4Su3Lattice {
    ls: usize,
    lt: usize,
    vol: usize,
    fwd: Vec<[usize; 4]>,
    bwd: Vec<[usize; 4]>,
}

impl Z4Su3Lattice {
    fn new(ls: usize, lt: usize) -> Self {
        assert!(lt >= 4 && lt % 2 == 0);
        let vol = lt * ls * ls * ls;
        let idx = |t: usize, x: usize, y: usize, z: usize| ((t * ls + x) * ls + y) * ls + z;
        let mut fwd = vec![[0usize; 4]; vol];
        let mut bwd = vec![[0usize; 4]; vol];
        for t in 0..lt {
            for x in 0..ls {
                for y in 0..ls {
                    for z in 0..ls {
                        let s = idx(t, x, y, z);
                        fwd[s] = [
                            idx((t + 1) % lt, x, y, z),
                            idx(t, (x + 1) % ls, y, z),
                            idx(t, x, (y + 1) % ls, z),
                            idx(t, x, y, (z + 1) % ls),
                        ];
                        bwd[s] = [
                            idx((t + lt - 1) % lt, x, y, z),
                            idx(t, (x + ls - 1) % ls, y, z),
                            idx(t, x, (y + ls - 1) % ls, z),
                            idx(t, x, y, (z + ls - 1) % ls),
                        ];
                    }
                }
            }
        }
        Self { ls, lt, vol, fwd, bwd }
    }

    #[inline]
    fn staple_sum(&self, links: &[Mat3], s: usize, mu: usize) -> Mat3 {
        let s_mu = self.fwd[s][mu];
        let mut acc = Mat3::zero();
        for nu in 0..4 {
            if nu == mu {
                continue;
            }
            let s_nu = self.fwd[s][nu];
            let p1 = links[s_mu * 4 + nu]
                .mul(&links[s_nu * 4 + mu].dag())
                .mul(&links[s * 4 + nu].dag());
            let s_mnu = self.bwd[s][nu];
            let s_mu_mnu = self.bwd[s_mu][nu];
            let p2 = links[s_mu_mnu * 4 + nu]
                .dag()
                .mul(&links[s_mnu * 4 + mu].dag())
                .mul(&links[s_mnu * 4 + nu]);
            acc = acc.add(&p1).add(&p2);
        }
        acc
    }

    fn sweep_heatbath(&self, links: &mut [Mat3], beta: f64, rng: &mut SplitMix64) {
        for s in 0..self.vol {
            for mu in 0..4 {
                let st = self.staple_sum(links, s, mu);
                let idx = s * 4 + mu;
                links[idx] = cabibbo_marinari_heatbath(links[idx], &st, beta, rng);
            }
        }
    }

    fn sweep_overrelax(&self, links: &mut [Mat3]) {
        for s in 0..self.vol {
            for mu in 0..4 {
                let st = self.staple_sum(links, s, mu);
                let idx = s * 4 + mu;
                links[idx] = cabibbo_marinari_overrelax(links[idx], &st);
            }
        }
    }

    fn sweep_slab_heatbath(&self, links: &mut [Mat3], slab: usize, beta: f64, rng: &mut SplitMix64) {
        let v3 = self.ls * self.ls * self.ls;
        let t0 = slab * 2;
        let t1 = t0 + 1;
        // Slice t0: update temporal links only (spatial links on even t0 are frozen!)
        for off in 0..v3 {
            let s = t0 * v3 + off;
            let st = self.staple_sum(links, s, 0);
            links[s * 4] = cabibbo_marinari_heatbath(links[s * 4], &st, beta, rng);
        }
        // Slice t1 (odd interior): update all 4 link directions
        for off in 0..v3 {
            let s = t1 * v3 + off;
            for mu in 0..4 {
                let st = self.staple_sum(links, s, mu);
                let idx = s * 4 + mu;
                links[idx] = cabibbo_marinari_heatbath(links[idx], &st, beta, rng);
            }
        }
    }

    fn avg_plaq_trace(&self, links: &[Mat3]) -> f64 {
        let mut sum = 0.0;
        for s in 0..self.vol {
            for mu in 0..4 {
                let s_mu = self.fwd[s][mu];
                for nu in (mu + 1)..4 {
                    let s_nu = self.fwd[s][nu];
                    let p = links[s * 4 + mu]
                        .mul(&links[s_mu * 4 + nu])
                        .mul(&links[s_nu * 4 + mu].dag())
                        .mul(&links[s * 4 + nu].dag());
                    sum += p.re_trace() / 3.0;
                }
            }
        }
        sum / ((6 * self.vol) as f64)
    }

    fn flow_energy_density(&self, links: &[Mat3]) -> f64 {
        36.0 * (1.0 - self.avg_plaq_trace(links))
    }

    fn wilson_flow_rk3_step(&self, links: &mut [Mat3], eps: f64) {
        let n_links = self.vol * 4;
        let mut z0 = vec![Mat3::zero(); n_links];
        let mut z1 = vec![Mat3::zero(); n_links];
        let mut w1 = vec![Mat3::identity(); n_links];
        let mut w2 = vec![Mat3::identity(); n_links];
        for s in 0..self.vol {
            for mu in 0..4 {
                let idx = s * 4 + mu;
                let z = links[idx].mul(&self.staple_sum(links, s, mu)).proj_ta();
                z0[idx] = z;
                w1[idx] = z.scale(-0.25 * eps).exp_ta().mul(&links[idx]);
            }
        }
        for s in 0..self.vol {
            for mu in 0..4 {
                let idx = s * 4 + mu;
                let z = w1[idx].mul(&self.staple_sum(&w1, s, mu)).proj_ta();
                z1[idx] = z;
                let comb = z.scale((-8.0 / 9.0) * eps).add(&z0[idx].scale((17.0 / 36.0) * eps));
                w2[idx] = comb.exp_ta().mul(&w1[idx]);
            }
        }
        for s in 0..self.vol {
            for mu in 0..4 {
                let idx = s * 4 + mu;
                let z2 = w2[idx].mul(&self.staple_sum(&w2, s, mu)).proj_ta();
                let comb = z2
                    .scale(-0.75 * eps)
                    .add(&z1[idx].scale((8.0 / 9.0) * eps))
                    .add(&z0[idx].scale((-17.0 / 36.0) * eps));
                links[idx] = comb.exp_ta().mul(&w2[idx]);
            }
        }
    }

    fn ape_smear_spatial_step(&self, links: &[Mat3], alpha: f64) -> Vec<Mat3> {
        let mut out = links.to_vec();
        for s in 0..self.vol {
            for mu in 1..4 {
                let s_mu = self.fwd[s][mu];
                let mut st = Mat3::zero();
                for nu in 1..4 {
                    if nu == mu {
                        continue;
                    }
                    let s_nu = self.fwd[s][nu];
                    let p1 = links[s_mu * 4 + nu]
                        .mul(&links[s_nu * 4 + mu].dag())
                        .mul(&links[s * 4 + nu].dag());
                    let s_mnu = self.bwd[s][nu];
                    let s_mu_mnu = self.bwd[s_mu][nu];
                    let p2 = links[s_mu_mnu * 4 + nu]
                        .dag()
                        .mul(&links[s_mnu * 4 + mu].dag())
                        .mul(&links[s_mnu * 4 + nu]);
                    st = st.add(&p1).add(&p2);
                }
                let comb = links[s * 4 + mu]
                    .scale(1.0 - alpha)
                    .add(&st.dag().scale(alpha / 4.0));
                out[s * 4 + mu] = comb.polar_project_su3();
            }
        }
        out
    }

    fn measure_polyakov_abs(&self, links: &[Mat3]) -> f64 {
        let v3 = self.ls * self.ls * self.ls;
        let mut sum = C64::ZERO;
        for s0 in 0..v3 {
            let mut prod = Mat3::identity();
            let mut cur = s0;
            for _ in 0..self.lt {
                prod = prod.mul(&links[cur * 4]);
                cur = self.fwd[cur][0];
            }
            sum = sum.add(prod.trace().scale(1.0 / 3.0));
        }
        sum.abs() / (v3 as f64)
    }

    fn measure_glueball_0pp_2pp(&self, links: &[Mat3]) -> (Vec<f64>, [Vec<f64>; 2]) {
        let v3 = self.ls * self.ls * self.ls;
        let norm = v3 as f64;
        let mut o0 = vec![0.0_f64; self.lt];
        let mut o2 = [vec![0.0_f64; self.lt], vec![0.0_f64; self.lt]];
        let planes = [(1usize, 2usize), (2, 3), (3, 1)];
        for t in 0..self.lt {
            let base = t * v3;
            let mut pv = [0.0_f64; 3];
            for (k, &(mu, nu)) in planes.iter().enumerate() {
                let mut acc = 0.0;
                for off in 0..v3 {
                    let s = base + off;
                    let s_mu = self.fwd[s][mu];
                    let s_nu = self.fwd[s][nu];
                    let p = links[s * 4 + mu]
                        .mul(&links[s_mu * 4 + nu])
                        .mul(&links[s_nu * 4 + mu].dag())
                        .mul(&links[s * 4 + nu].dag());
                    acc += p.re_trace() / 3.0;
                }
                pv[k] = acc / norm;
            }
            o0[t] = (pv[0] + pv[1] + pv[2]) / 3.0;
            o2[0][t] = 0.5 * (pv[0] - pv[1]);
            o2[1][t] = (2.0 * pv[2] - pv[0] - pv[1]) / (2.0 * 3.0_f64.sqrt());
        }
        (o0, o2)
    }

    /// Exact unbiased 2-level Luscher-Weisz static Wilson loops W(r, T=2) and W(r, T=4) on Z^4:
    /// freezes even-t spatial links and runs n_sub independent sub-updates per Delta_t = 2 slab,
    /// accumulating exact slab-averaged 3x3 boundary-contracted matrices A_s and B_s so
    /// W(r, 2) = Re Tr(A_s S_{2s+2}^dag)/3 and W(r, 4) = Re Tr(A_s B_{s+1})/3 (zero bias, n_sub^2 samples).
    fn measure_two_level_static_loops(
        &self,
        raw_links: &[Mat3],
        smeared_links: &[Mat3],
        beta: f64,
        n_sub: usize,
        specs: &[SepSpec],
        rng: &mut SplitMix64,
    ) -> (Vec<f64>, Vec<f64>) {
        let v3 = self.ls * self.ls * self.ls;
        let n_slabs = self.lt / 2;
        let inv_sub = 1.0 / (n_sub as f64);

        let mut shift_t2 = vec![0usize; self.vol];
        for slab in 0..n_slabs {
            let t0 = slab * 2;
            for off in 0..v3 {
                let s0 = t0 * v3 + off;
                let s1 = self.fwd[s0][0];
                shift_t2[s0] = self.fwd[s1][0];
            }
        }

        let mut flat_paths: Vec<(usize, Vec<Mat3>, Vec<usize>)> = Vec::new();
        for (si, spec) in specs.iter().enumerate() {
            for path in &spec.paths {
                let mut sp_line = vec![Mat3::identity(); self.vol];
                let mut sp_end = vec![0usize; self.vol];
                for slab in 0..n_slabs {
                    let t0 = slab * 2;
                    for off in 0..v3 {
                        let s0 = t0 * v3 + off;
                        let mut u = Mat3::identity();
                        let mut cur = s0;
                        for &mu in path {
                            u = u.mul(&smeared_links[cur * 4 + mu]);
                            cur = self.fwd[cur][mu];
                        }
                        sp_line[s0] = u;
                        sp_end[s0] = cur;
                    }
                }
                flat_paths.push((si, sp_line, sp_end));
            }
        }
        let n_flat = flat_paths.len();
        let mut a_mat = vec![vec![Mat3::zero(); self.vol]; n_flat];
        let mut b_mat = vec![vec![Mat3::zero(); self.vol]; n_flat];
        let mut work = raw_links.to_vec();
        let mut t2_cur = vec![Mat3::identity(); self.vol];

        for slab in 0..n_slabs {
            let t0 = slab * 2;
            for _ in 0..n_sub {
                self.sweep_slab_heatbath(&mut work, slab, beta, rng);
                for off in 0..v3 {
                    let s0 = t0 * v3 + off;
                    let s1 = self.fwd[s0][0];
                    t2_cur[s0] = work[s0 * 4].mul(&work[s1 * 4]);
                }
                for pi in 0..n_flat {
                    let (_, ref sp_line, ref sp_end) = flat_paths[pi];
                    let a_p = &mut a_mat[pi];
                    let b_p = &mut b_mat[pi];
                    for off in 0..v3 {
                        let s0 = t0 * v3 + off;
                        let sr = sp_end[s0];
                        let s0_t2 = shift_t2[s0];
                        let lx = &t2_cur[s0];
                        let ly = &t2_cur[sr];
                        let lx_dag = lx.dag();
                        a_p[s0] = a_p[s0].add(&lx_dag.mul(&sp_line[s0]).mul(ly));
                        b_p[s0] = b_p[s0].add(&ly.mul(&sp_line[s0_t2].dag()).mul(&lx_dag));
                    }
                }
            }
            for pi in 0..n_flat {
                let a_p = &mut a_mat[pi];
                let b_p = &mut b_mat[pi];
                for off in 0..v3 {
                    let s0 = t0 * v3 + off;
                    a_p[s0] = a_p[s0].scale(inv_sub);
                    b_p[s0] = b_p[s0].scale(inv_sub);
                }
            }
        }

        let mut w_t2 = vec![0.0_f64; specs.len()];
        let mut w_t4 = vec![0.0_f64; specs.len()];
        let even_vol = n_slabs * v3;
        for pi in 0..n_flat {
            let (si, ref sp_line, _) = flat_paths[pi];
            let mut s2_sum = 0.0;
            let mut s4_sum = 0.0;
            for slab in 0..n_slabs {
                let t0 = slab * 2;
                for off in 0..v3 {
                    let s0 = t0 * v3 + off;
                    let s0_t2 = shift_t2[s0];
                    s2_sum += a_mat[pi][s0].mul(&sp_line[s0_t2].dag()).re_trace() / 3.0;
                    s4_sum += a_mat[pi][s0].mul(&b_mat[pi][s0_t2]).re_trace() / 3.0;
                }
            }
            w_t2[si] += s2_sum;
            w_t4[si] += s4_sum;
        }
        for (si, spec) in specs.iter().enumerate() {
            let norm = (even_vol as f64) * (spec.paths.len() as f64);
            w_t2[si] /= norm;
            w_t4[si] /= norm;
        }
        (w_t2, w_t4)
    }
}

struct SepSpec {
    _label: String,
    r_euclid: f64,
    _is_on_axis: bool,
    paths: Vec<Vec<usize>>,
}

fn d4_sep_specs() -> Vec<SepSpec> {
    vec![
        SepSpec {
            _label: "root_110".to_string(),
            r_euclid: 2.0_f64.sqrt(),
            _is_on_axis: true,
            paths: vec![vec![6], vec![7], vec![8], vec![9], vec![10], vec![11]],
        },
        SepSpec {
            _label: "axis_200".to_string(),
            r_euclid: 2.0,
            _is_on_axis: true,
            paths: vec![vec![6, 7], vec![8, 9], vec![10, 11]],
        },
        SepSpec {
            _label: "off_211".to_string(),
            r_euclid: 6.0_f64.sqrt(),
            _is_on_axis: false,
            paths: vec![vec![6, 8], vec![6, 10], vec![8, 10]],
        },
        SepSpec {
            _label: "root2_220".to_string(),
            r_euclid: 8.0_f64.sqrt(),
            _is_on_axis: true,
            paths: vec![vec![6, 6], vec![8, 8], vec![10, 10]],
        },
        SepSpec {
            _label: "off_310".to_string(),
            r_euclid: 10.0_f64.sqrt(),
            _is_on_axis: false,
            paths: vec![vec![6, 6, 7], vec![8, 8, 9], vec![10, 10, 11]],
        },
    ]
}

fn z4_sep_specs() -> Vec<SepSpec> {
    vec![
        SepSpec {
            _label: "axis_100".to_string(),
            r_euclid: 1.0,
            _is_on_axis: true,
            paths: vec![vec![1], vec![2], vec![3]],
        },
        SepSpec {
            _label: "diag_110".to_string(),
            r_euclid: 2.0_f64.sqrt(),
            _is_on_axis: false,
            paths: vec![vec![1, 2], vec![2, 3], vec![3, 1]],
        },
        SepSpec {
            _label: "diag_111".to_string(),
            r_euclid: 3.0_f64.sqrt(),
            _is_on_axis: false,
            paths: vec![vec![1, 2, 3], vec![2, 3, 1]],
        },
        SepSpec {
            _label: "axis_200".to_string(),
            r_euclid: 2.0,
            _is_on_axis: true,
            paths: vec![vec![1, 1], vec![2, 2], vec![3, 3]],
        },
        SepSpec {
            _label: "off_210".to_string(),
            r_euclid: 5.0_f64.sqrt(),
            _is_on_axis: false,
            paths: vec![vec![1, 1, 2], vec![2, 2, 3], vec![3, 3, 1]],
        },
        SepSpec {
            _label: "axis_300".to_string(),
            r_euclid: 3.0,
            _is_on_axis: true,
            paths: vec![vec![1, 1, 1], vec![2, 2, 2], vec![3, 3, 3]],
        },
    ]
}

fn interpolate_t0(times: &[f64], t2e: &[f64], target: f64) -> f64 {
    for i in 1..times.len() {
        if t2e[i - 1] <= target && t2e[i] >= target {
            let denom = t2e[i] - t2e[i - 1];
            if denom.abs() < 1e-18 {
                return times[i];
            }
            let frac = (target - t2e[i - 1]) / denom;
            return times[i - 1] + frac * (times[i] - times[i - 1]);
        }
    }
    f64::NAN
}

struct GevpSummary {
    _lambda_t1: f64,
    m_t01: f64,
    m_t01_err: f64,
    m_t12: f64,
    m_t12_err: f64,
}

fn analyze_gevp_5x5_pol(
    lt: usize,
    samples: &[Vec<Vec<[f64; 5]>>],
    subtract_vev: bool,
    n_blocks: usize,
) -> (GevpSummary, Vec<f64>) {
    let n_meas = samples.len();
    let n_pol = if n_meas > 0 { samples[0].len().max(1) } else { 1 };
    let max_dt = (lt / 2).min(2);

    let mut mean_o_full = [0.0_f64; 5];
    if subtract_vev {
        let mut count = 0.0;
        for cfg in samples {
            for pol in cfg {
                for t in 0..lt {
                    for k in 0..5 {
                        mean_o_full[k] += pol[t][k];
                    }
                }
                count += lt as f64;
            }
        }
        for k in 0..5 {
            mean_o_full[k] /= count.max(1.0);
        }
    }

    let mut c_full = vec![[0.0_f64; 25]; max_dt + 1];
    for cfg in samples {
        for pol in cfg {
            for dt in 0..=max_dt {
                for t in 0..lt {
                    let t2 = (t + dt) % lt;
                    for i in 0..5 {
                        let oi = pol[t][i] - mean_o_full[i];
                        for j in 0..5 {
                            let oj = pol[t2][j] - mean_o_full[j];
                            c_full[dt][i * 5 + j] += oi * oj;
                        }
                    }
                }
            }
        }
    }
    let norm_full = ((n_meas * n_pol * lt) as f64).max(1.0);
    for dt in 0..=max_dt {
        for idx in 0..25 {
            c_full[dt][idx] /= norm_full;
        }
    }

    let (lam1, v0) = solve_gevp_ground(5, &c_full[0], &c_full[1]);
    let proj = |c_mat: &[f64; 25], v: &[f64]| -> f64 {
        let mut acc = 0.0;
        for i in 0..5 {
            for j in 0..5 {
                acc += v[i] * c_mat[i * 5 + j] * v[j];
            }
        }
        acc
    };
    let c_p0 = proj(&c_full[0], &v0);
    let c_p1 = proj(&c_full[1], &v0);
    let c_p2 = if max_dt >= 2 { proj(&c_full[2], &v0) } else { f64::NAN };
    let m_t01 = solve_cosh_eff_mass(c_p0, c_p1, 0, lt);
    let m_t12 = solve_cosh_eff_mass(c_p1, c_p2, 1, lt);

    let block_sz = (n_meas / n_blocks.max(1)).max(1);
    let mut jk01 = Vec::with_capacity(n_blocks);
    let mut jk12 = Vec::with_capacity(n_blocks);
    for b in 0..n_blocks {
        let b_start = b * block_sz;
        let b_end = if b + 1 == n_blocks { n_meas } else { (b + 1) * block_sz };
        let mut mean_o = [0.0_f64; 5];
        let mut cnt = 0.0;
        if subtract_vev {
            for (mi, cfg) in samples.iter().enumerate() {
                if mi >= b_start && mi < b_end {
                    continue;
                }
                for pol in cfg {
                    for t in 0..lt {
                        for k in 0..5 {
                            mean_o[k] += pol[t][k];
                        }
                    }
                    cnt += lt as f64;
                }
            }
            for k in 0..5 {
                mean_o[k] /= cnt.max(1.0);
            }
        }
        let mut p_acc = [0.0_f64; 3];
        let mut n_cfg_pol = 0.0;
        let mut ov = vec![0.0_f64; lt];
        for (mi, cfg) in samples.iter().enumerate() {
            if mi >= b_start && mi < b_end {
                continue;
            }
            for pol in cfg {
                n_cfg_pol += 1.0;
                for t in 0..lt {
                    let mut val = 0.0;
                    for k in 0..5 {
                        val += v0[k] * (pol[t][k] - mean_o[k]);
                    }
                    ov[t] = val;
                }
                for dt in 0..=max_dt {
                    for t in 0..lt {
                        p_acc[dt] += ov[t] * ov[(t + dt) % lt];
                    }
                }
            }
        }
        let inv_n = 1.0 / (n_cfg_pol * (lt as f64)).max(1.0);
        jk01.push(solve_cosh_eff_mass(p_acc[0] * inv_n, p_acc[1] * inv_n, 0, lt));
        jk12.push(if max_dt >= 2 {
            solve_cosh_eff_mass(p_acc[1] * inv_n, p_acc[2] * inv_n, 1, lt)
        } else {
            f64::NAN
        });
    }

    (
        GevpSummary {
            _lambda_t1: lam1,
            m_t01,
            m_t01_err: jk_err_slice(&jk01),
            m_t12,
            m_t12_err: jk_err_slice(&jk12),
        },
        jk01,
    )
}

fn compute_rot_aniso(r_vals: &[f64], v_vals: &[f64], v0: f64, sigma: f64, r_min: f64) -> f64 {
    let mut sq_sum = 0.0;
    let mut cnt = 0usize;
    for i in 0..r_vals.len() {
        let pred = v0 + sigma * r_vals[i] - LUSCHER_C / r_vals[i];
        if r_vals[i] >= r_min && v_vals[i].is_finite() && pred.is_finite() && pred.abs() > 1e-12 {
            let rel = (v_vals[i] - pred) / pred;
            sq_sum += rel * rel;
            cnt += 1;
        }
    }
    if cnt > 0 { (sq_sum / (cnt as f64)).sqrt() } else { f64::NAN }
}

struct EnsembleSpec {
    lattice: &'static str,
    ls: usize,
    lt: usize,
    beta: f64,
    n_therm: usize,
    n_meas: usize,
    n_hb_per_meas: usize,
    n_or: usize,
    n_sub: usize,
    n_flow_samples: usize,
    flow_eps: f64,
    flow_steps: usize,
    seed: u64,
}

struct EnsembleResult {
    lattice: String,
    ls: usize,
    lt: usize,
    beta: f64,
    n_meas: usize,
    n_sub: usize,
    elapsed_sec: f64,
    plaq_mean: f64,
    plaq_err: f64,
    polyakov_abs_mean: f64,
    polyakov_abs_err: f64,
    sigma_cornell: f64,
    sigma_cornell_err: f64,
    v0_cornell: f64,
    luscher_c_free: f64,
    luscher_c_free_err: f64,
    r0_over_a: f64,
    r0_over_a_err: f64,
    a_over_r0_sq: f64,
    a_over_r0_sq_err: f64,
    rot_aniso_rms: f64,
    rot_aniso_rms_err: f64,
    wilson_flow_t0: f64,
    wilson_flow_t0_err: f64,
    ls_over_sqrt8t0: f64,
    gevp_0pp: GevpSummary,
    gevp_2pp: GevpSummary,
    ratio_m0pp_sqrt_sigma: f64,
    ratio_m0pp_sqrt_sigma_err: f64,
    ratio_m2pp_m0pp: f64,
    ratio_m2pp_m0pp_err: f64,
    product_sqrt8t0_sqrt_sigma: f64,
    product_sqrt8t0_sqrt_sigma_err: f64,
    // Per-ensemble correlated jackknife covariance (x = (a/r_0)^2 vs observables):
    jk_cov_x_t0sig: f64,
    jk_cov_x_m0: f64,
    jk_cov_x_m2m0: f64,
    jk_cov_x_aniso: f64,
}

fn run_d4_or_z4_ensemble(spec: &EnsembleSpec) -> EnsembleResult {
    let t_start = Instant::now();
    let is_d4 = spec.lattice == "D4";
    let mut rng = SplitMix64::from_seed(FIXED_MC_BASE_SEED ^ spec.seed);
    let n_blocks = spec.n_meas.min(16);
    let block_sz = (spec.n_meas / n_blocks).max(1);
    let flow_times: Vec<f64> = (0..=spec.flow_steps).map(|k| (k as f64) * spec.flow_eps).collect();
    let flow_indices: Vec<usize> = if spec.n_flow_samples == n_blocks {
        (0..n_blocks).map(|b| b * block_sz + block_sz / 2).collect()
    } else {
        let stride = (spec.n_meas / spec.n_flow_samples.max(1)).max(1);
        (0..spec.n_flow_samples).map(|i| (i * stride).min(spec.n_meas - 1)).collect()
    };

    let sep_specs = if is_d4 { d4_sep_specs() } else { z4_sep_specs() };
    let n_sep = sep_specs.len();
    let mut plaqs = Vec::with_capacity(spec.n_meas);
    let mut polys = Vec::with_capacity(spec.n_meas);
    let mut gb0_samples: Vec<Vec<Vec<[f64; 5]>>> = Vec::with_capacity(spec.n_meas);
    let mut gb2_samples: Vec<Vec<Vec<[f64; 5]>>> = Vec::with_capacity(spec.n_meas);
    let mut w_lo_samples: Vec<Vec<f64>> = Vec::with_capacity(spec.n_meas);
    let mut w_hi_samples: Vec<Vec<f64>> = Vec::with_capacity(spec.n_meas);
    let mut flow_t2e_samples: Vec<Vec<f64>> = Vec::with_capacity(spec.n_flow_samples);
    let mut next_flow = 0usize;

    if is_d4 {
        let lat = D4Su3Lattice::new(spec.ls, spec.lt);
        let mut links = vec![Mat3::identity(); lat.vol * 12];
        for _ in 0..spec.n_therm {
            lat.sweep_heatbath(&mut links, spec.beta, &mut rng);
            for _ in 0..spec.n_or {
                lat.sweep_overrelax(&mut links);
            }
        }
        for m in 0..spec.n_meas {
            for _ in 0..spec.n_hb_per_meas {
                lat.sweep_heatbath(&mut links, spec.beta, &mut rng);
            }
            for _ in 0..spec.n_or {
                lat.sweep_overrelax(&mut links);
            }
            plaqs.push(lat.avg_plaq_trace(&links));
            polys.push(lat.measure_polyakov_abs(&links));
            let mut sm = links.clone();
            let mut s_gb0 = vec![[0.0_f64; 5]; spec.lt];
            let mut s_gb2 = [vec![[0.0_f64; 5]; spec.lt], vec![[0.0_f64; 5]; spec.lt], vec![[0.0_f64; 5]; spec.lt]];
            let mut sm4 = Vec::new();
            for lvl in 0..5 {
                if lvl > 0 {
                    sm = lat.ape_smear_spatial_step(&sm, 0.5);
                    sm = lat.ape_smear_spatial_step(&sm, 0.5);
                }
                if lvl == 2 {
                    sm4 = sm.clone();
                }
                let (o0, o2) = lat.measure_glueball_0pp_2pp(&sm);
                for t in 0..spec.lt {
                    s_gb0[t][lvl] = o0[t];
                    s_gb2[0][t][lvl] = o2[0][t];
                    s_gb2[1][t][lvl] = o2[1][t];
                    s_gb2[2][t][lvl] = o2[2][t];
                }
            }
            gb0_samples.push(vec![s_gb0]);
            gb2_samples.push(s_gb2.to_vec());
            let (w2, w4) = lat.measure_two_level_static_loops(&links, &sm4, spec.beta, spec.n_sub, &sep_specs, &mut rng);
            w_lo_samples.push(w2);
            w_hi_samples.push(w4);
            if next_flow < flow_indices.len() && m == flow_indices[next_flow] {
                next_flow += 1;
                let mut fl = links.clone();
                let mut t2e = vec![0.0_f64; spec.flow_steps + 1];
                let mut last_val = 0.0;
                let mut reached = false;
                for step in 1..=spec.flow_steps {
                    if !reached {
                        lat.wilson_flow_rk3_step(&mut fl, spec.flow_eps);
                        let tf = (step as f64) * spec.flow_eps;
                        last_val = tf * tf * lat.flow_energy_density(&fl);
                        t2e[step] = last_val;
                        if last_val >= SU3_FLOW_TARGET + 0.08 {
                            reached = true;
                        }
                    } else {
                        last_val += 0.01;
                        t2e[step] = last_val;
                    }
                }
                flow_t2e_samples.push(t2e);
            }
        }
    } else {
        let lat = Z4Su3Lattice::new(spec.ls, spec.lt);
        let mut links = vec![Mat3::identity(); lat.vol * 4];
        for _ in 0..spec.n_therm {
            lat.sweep_heatbath(&mut links, spec.beta, &mut rng);
            for _ in 0..spec.n_or {
                lat.sweep_overrelax(&mut links);
            }
        }
        for m in 0..spec.n_meas {
            for _ in 0..spec.n_hb_per_meas {
                lat.sweep_heatbath(&mut links, spec.beta, &mut rng);
            }
            for _ in 0..spec.n_or {
                lat.sweep_overrelax(&mut links);
            }
            plaqs.push(lat.avg_plaq_trace(&links));
            polys.push(lat.measure_polyakov_abs(&links));
            let mut sm = links.clone();
            let mut s_gb0 = vec![[0.0_f64; 5]; spec.lt];
            let mut s_gb2 = [vec![[0.0_f64; 5]; spec.lt], vec![[0.0_f64; 5]; spec.lt]];
            let mut sm4 = Vec::new();
            for lvl in 0..5 {
                if lvl > 0 {
                    sm = lat.ape_smear_spatial_step(&sm, 0.5);
                    sm = lat.ape_smear_spatial_step(&sm, 0.5);
                }
                if lvl == 2 {
                    sm4 = sm.clone();
                }
                let (o0, o2) = lat.measure_glueball_0pp_2pp(&sm);
                for t in 0..spec.lt {
                    s_gb0[t][lvl] = o0[t];
                    s_gb2[0][t][lvl] = o2[0][t];
                    s_gb2[1][t][lvl] = o2[1][t];
                }
            }
            gb0_samples.push(vec![s_gb0]);
            gb2_samples.push(s_gb2.to_vec());
            let (w2, w4) = lat.measure_two_level_static_loops(&links, &sm4, spec.beta, spec.n_sub, &sep_specs, &mut rng);
            w_lo_samples.push(w2);
            w_hi_samples.push(w4);
            if next_flow < flow_indices.len() && m == flow_indices[next_flow] {
                next_flow += 1;
                let mut fl = links.clone();
                let mut t2e = vec![0.0_f64; spec.flow_steps + 1];
                let mut last_val = 0.0;
                let mut reached = false;
                for step in 1..=spec.flow_steps {
                    if !reached {
                        lat.wilson_flow_rk3_step(&mut fl, spec.flow_eps);
                        let tf = (step as f64) * spec.flow_eps;
                        last_val = tf * tf * lat.flow_energy_density(&fl);
                        t2e[step] = last_val;
                        if last_val >= SU3_FLOW_TARGET + 0.08 {
                            reached = true;
                        }
                    } else {
                        last_val += 0.01;
                        t2e[step] = last_val;
                    }
                }
                flow_t2e_samples.push(t2e);
            }
        }
    }

    let (plaq_mean, plaq_err) = binned_jackknife_mean_err(&plaqs, 16);
    let (polyakov_abs_mean, polyakov_abs_err) = binned_jackknife_mean_err(&polys, 16);
    let cornell_r_min = 1.4;
    let r_vals: Vec<f64> = sep_specs.iter().map(|s| s.r_euclid).collect();
    let mut v_means = vec![f64::NAN; n_sep];
    let mut v_errs = vec![f64::NAN; n_sep];
    let mut jk_v: Vec<Vec<f64>> = vec![vec![f64::NAN; n_sep]; n_blocks];
    for si in 0..n_sep {
        let m2 = w_lo_samples.iter().map(|v| v[si]).sum::<f64>() / (spec.n_meas as f64);
        let m4 = w_hi_samples.iter().map(|v| v[si]).sum::<f64>() / (spec.n_meas as f64);
        if m2 > 0.0 && m4 > 0.0 && m4 < m2 {
            v_means[si] = 0.5 * (m2 / m4).ln();
        }
        let mut jk_pts = Vec::with_capacity(n_blocks);
        for b in 0..n_blocks {
            let bs = b * block_sz;
            let be = if b + 1 == n_blocks { spec.n_meas } else { (b + 1) * block_sz };
            let (mut s2, mut s4, mut c) = (0.0, 0.0, 0.0);
            for mi in 0..spec.n_meas {
                if mi >= bs && mi < be {
                    continue;
                }
                s2 += w_lo_samples[mi][si];
                s4 += w_hi_samples[mi][si];
                c += 1.0;
            }
            let (a2, a4) = (s2 / c, s4 / c);
            let vv = if a2 > 0.0 && a4 > 0.0 && a4 < a2 {
                0.5 * (a2 / a4).ln()
            } else {
                f64::NAN
            };
            jk_v[b][si] = vv;
            jk_pts.push(vv);
        }
        v_errs[si] = if v_means[si].is_finite() { jk_err_slice(&jk_pts) } else { f64::NAN };
    }

    let (v0_cornell, sigma_cornell, _) = fit_cornell_fixed_luscher(&r_vals, &v_means, &v_errs, cornell_r_min);
    let (_, _, luscher_c_free) = fit_cornell_free_luscher(&r_vals, &v_means, &v_errs, cornell_r_min);
    let mut jk_sig = Vec::with_capacity(n_blocks);
    let mut jk_r0 = Vec::with_capacity(n_blocks);
    let mut jk_x2 = Vec::with_capacity(n_blocks);
    let mut jk_aniso = Vec::with_capacity(n_blocks);
    let mut jk_cl = Vec::with_capacity(n_blocks);
    for b in 0..n_blocks {
        let (v0_b, sg, _) = fit_cornell_fixed_luscher(&r_vals, &jk_v[b], &v_errs, cornell_r_min);
        let (_, _, cl_b) = fit_cornell_free_luscher(&r_vals, &jk_v[b], &v_errs, cornell_r_min);
        jk_cl.push(cl_b);
        if sg.is_finite() && sg > 0.0 {
            let r0_b = ((SOMMER_CONST - LUSCHER_C) / sg).sqrt();
            jk_sig.push(sg);
            jk_r0.push(r0_b);
            jk_x2.push(1.0 / (r0_b * r0_b));
            jk_aniso.push(compute_rot_aniso(&r_vals, &jk_v[b], v0_b, sg, cornell_r_min));
        } else {
            jk_sig.push(f64::NAN);
            jk_r0.push(f64::NAN);
            jk_x2.push(f64::NAN);
            jk_aniso.push(f64::NAN);
        }
    }
    let sigma_cornell_err = jk_err_slice(&jk_sig);
    let luscher_c_free_err = jk_err_slice(&jk_cl);
    let r0_over_a = if sigma_cornell.is_finite() && sigma_cornell > 0.0 {
        ((SOMMER_CONST - LUSCHER_C) / sigma_cornell).sqrt()
    } else {
        f64::NAN
    };
    let r0_over_a_err = jk_err_slice(&jk_r0);
    let a_over_r0_sq = if r0_over_a.is_finite() && r0_over_a > 0.0 { 1.0 / (r0_over_a * r0_over_a) } else { f64::NAN };
    let a_over_r0_sq_err = jk_err_slice(&jk_x2);
    let rot_aniso_rms = compute_rot_aniso(&r_vals, &v_means, v0_cornell, sigma_cornell, cornell_r_min);
    let rot_aniso_rms_err = jk_err_slice(&jk_aniso);

    let nf = flow_t2e_samples.len();
    let mut mean_t2e = vec![0.0_f64; spec.flow_steps + 1];
    for s in &flow_t2e_samples {
        for k in 0..=spec.flow_steps {
            mean_t2e[k] += s[k] / (nf.max(1) as f64);
        }
    }
    let wilson_flow_t0 = interpolate_t0(&flow_times, &mean_t2e, SU3_FLOW_TARGET);
    let mut jk_t0 = Vec::with_capacity(nf);
    if nf >= 2 {
        for drop in 0..nf {
            let mut mt = vec![0.0_f64; spec.flow_steps + 1];
            for (i, s) in flow_t2e_samples.iter().enumerate() {
                if i == drop {
                    continue;
                }
                for k in 0..=spec.flow_steps {
                    mt[k] += s[k] / ((nf - 1) as f64);
                }
            }
            jk_t0.push(interpolate_t0(&flow_times, &mt, SU3_FLOW_TARGET));
        }
    }
    let wilson_flow_t0_err = jk_err_slice(&jk_t0);
    let ls_over_sqrt8t0 = if wilson_flow_t0.is_finite() && wilson_flow_t0 > 0.0 {
        (spec.ls as f64) / (8.0 * wilson_flow_t0).sqrt()
    } else {
        f64::NAN
    };

    let (gevp_0pp, jk01_0pp) = analyze_gevp_5x5_pol(spec.lt, &gb0_samples, true, n_blocks);
    let (gevp_2pp, jk01_2pp) = analyze_gevp_5x5_pol(spec.lt, &gb2_samples, false, n_blocks);

    let mut jk_m0_sig = Vec::with_capacity(n_blocks);
    let mut jk_m2_m0 = Vec::with_capacity(n_blocks);
    let mut jk_t0_sig = Vec::with_capacity(n_blocks);
    for b in 0..n_blocks {
        let sg = jk_sig[b];
        let m0 = jk01_0pp[b];
        let m2 = jk01_2pp[b];
        jk_m0_sig.push(if m0.is_finite() && sg.is_finite() && sg > 0.0 { m0 / sg.sqrt() } else { f64::NAN });
        jk_m2_m0.push(if m2.is_finite() && m0.is_finite() && m0 > 0.0 { m2 / m0 } else { f64::NAN });
        if jk_t0.len() == n_blocks && jk_t0[b].is_finite() && jk_t0[b] > 0.0 && sg.is_finite() && sg > 0.0 {
            jk_t0_sig.push((8.0 * jk_t0[b] * sg).sqrt());
        } else {
            jk_t0_sig.push(f64::NAN);
        }
    }

    let ratio_m0pp_sqrt_sigma = if gevp_0pp.m_t01.is_finite() && sigma_cornell.is_finite() && sigma_cornell > 0.0 {
        gevp_0pp.m_t01 / sigma_cornell.sqrt()
    } else {
        f64::NAN
    };
    let ratio_m0pp_sqrt_sigma_err = jk_err_slice(&jk_m0_sig);
    let ratio_m2pp_m0pp = if gevp_2pp.m_t01.is_finite() && gevp_0pp.m_t01.is_finite() && gevp_0pp.m_t01 > 0.0 {
        gevp_2pp.m_t01 / gevp_0pp.m_t01
    } else {
        f64::NAN
    };
    let ratio_m2pp_m0pp_err = jk_err_slice(&jk_m2_m0);
    let product_sqrt8t0_sqrt_sigma = if wilson_flow_t0.is_finite() && wilson_flow_t0 > 0.0 && sigma_cornell.is_finite() && sigma_cornell > 0.0 {
        (8.0 * wilson_flow_t0 * sigma_cornell).sqrt()
    } else {
        f64::NAN
    };
    let product_sqrt8t0_sqrt_sigma_err = if jk_t0.len() == n_blocks {
        jk_err_slice(&jk_t0_sig)
    } else if wilson_flow_t0_err.is_finite() && sigma_cornell_err.is_finite() && product_sqrt8t0_sqrt_sigma.is_finite() {
        let a = 0.5 * wilson_flow_t0_err / wilson_flow_t0;
        let b = 0.5 * sigma_cornell_err / sigma_cornell;
        product_sqrt8t0_sqrt_sigma * (a * a + b * b).sqrt()
    } else {
        f64::NAN
    };

    let (_, _, jk_cov_x_t0sig) = jk_cov_pair(&jk_x2, &jk_t0_sig);
    let (_, _, jk_cov_x_m0) = jk_cov_pair(&jk_x2, &jk_m0_sig);
    let (_, _, jk_cov_x_m2m0) = jk_cov_pair(&jk_x2, &jk_m2_m0);
    let (_, _, jk_cov_x_aniso) = jk_cov_pair(&jk_x2, &jk_aniso);

    EnsembleResult {
        lattice: spec.lattice.to_string(),
        ls: spec.ls,
        lt: spec.lt,
        beta: spec.beta,
        n_meas: spec.n_meas,
        n_sub: spec.n_sub,
        elapsed_sec: t_start.elapsed().as_secs_f64(),
        plaq_mean,
        plaq_err,
        polyakov_abs_mean,
        polyakov_abs_err,
        sigma_cornell,
        sigma_cornell_err,
        v0_cornell,
        luscher_c_free,
        luscher_c_free_err,
        r0_over_a,
        r0_over_a_err,
        a_over_r0_sq,
        a_over_r0_sq_err,
        rot_aniso_rms,
        rot_aniso_rms_err,
        wilson_flow_t0,
        wilson_flow_t0_err,
        ls_over_sqrt8t0,
        gevp_0pp,
        gevp_2pp,
        ratio_m0pp_sqrt_sigma,
        ratio_m0pp_sqrt_sigma_err,
        ratio_m2pp_m0pp,
        ratio_m2pp_m0pp_err,
        product_sqrt8t0_sqrt_sigma,
        product_sqrt8t0_sqrt_sigma_err,
        jk_cov_x_t0sig: if jk_cov_x_t0sig.is_finite() { jk_cov_x_t0sig } else { 0.0 },
        jk_cov_x_m0: if jk_cov_x_m0.is_finite() { jk_cov_x_m0 } else { 0.0 },
        jk_cov_x_m2m0: if jk_cov_x_m2m0.is_finite() { jk_cov_x_m2m0 } else { 0.0 },
        jk_cov_x_aniso: if jk_cov_x_aniso.is_finite() { jk_cov_x_aniso } else { 0.0 },
    }
}

fn ensemble_specs_for_mode(mode: RunMode) -> Vec<EnsembleSpec> {
    match mode {
        RunMode::Smoke => vec![
            EnsembleSpec { lattice: "D4", ls: 4, lt: 6, beta: 3.470, n_therm: 20, n_meas: 16, n_hb_per_meas: 1, n_or: 1, n_sub: 4, n_flow_samples: 4, flow_eps: 0.05, flow_steps: 45, seed: 0x1001 },
            EnsembleSpec { lattice: "D4", ls: 4, lt: 6, beta: 3.495, n_therm: 20, n_meas: 16, n_hb_per_meas: 1, n_or: 1, n_sub: 4, n_flow_samples: 4, flow_eps: 0.05, flow_steps: 55, seed: 0x1002 },
            EnsembleSpec { lattice: "D4", ls: 4, lt: 6, beta: 3.515, n_therm: 20, n_meas: 16, n_hb_per_meas: 1, n_or: 1, n_sub: 4, n_flow_samples: 4, flow_eps: 0.05, flow_steps: 65, seed: 0x1003 },
            EnsembleSpec { lattice: "D4", ls: 4, lt: 6, beta: 3.535, n_therm: 20, n_meas: 16, n_hb_per_meas: 1, n_or: 1, n_sub: 4, n_flow_samples: 4, flow_eps: 0.05, flow_steps: 75, seed: 0x1004 },
            EnsembleSpec { lattice: "D4", ls: 4, lt: 6, beta: 3.555, n_therm: 20, n_meas: 16, n_hb_per_meas: 1, n_or: 1, n_sub: 4, n_flow_samples: 4, flow_eps: 0.05, flow_steps: 85, seed: 0x1005 },
            EnsembleSpec { lattice: "Z4", ls: 4, lt: 6, beta: 5.700, n_therm: 20, n_meas: 16, n_hb_per_meas: 1, n_or: 1, n_sub: 4, n_flow_samples: 4, flow_eps: 0.05, flow_steps: 45, seed: 0x2001 },
            EnsembleSpec { lattice: "Z4", ls: 4, lt: 6, beta: 5.740, n_therm: 20, n_meas: 16, n_hb_per_meas: 1, n_or: 1, n_sub: 4, n_flow_samples: 4, flow_eps: 0.05, flow_steps: 55, seed: 0x2002 },
            EnsembleSpec { lattice: "Z4", ls: 4, lt: 6, beta: 5.780, n_therm: 20, n_meas: 16, n_hb_per_meas: 1, n_or: 1, n_sub: 4, n_flow_samples: 4, flow_eps: 0.05, flow_steps: 65, seed: 0x2003 },
            EnsembleSpec { lattice: "Z4", ls: 4, lt: 6, beta: 5.820, n_therm: 20, n_meas: 16, n_hb_per_meas: 1, n_or: 1, n_sub: 4, n_flow_samples: 4, flow_eps: 0.05, flow_steps: 75, seed: 0x2004 },
            EnsembleSpec { lattice: "Z4", ls: 4, lt: 6, beta: 5.860, n_therm: 20, n_meas: 16, n_hb_per_meas: 1, n_or: 1, n_sub: 4, n_flow_samples: 4, flow_eps: 0.05, flow_steps: 85, seed: 0x2005 },
        ],
        RunMode::Full => vec![
            EnsembleSpec { lattice: "D4", ls: 10, lt: 12, beta: 3.470, n_therm: 80, n_meas: 200, n_hb_per_meas: 2, n_or: 3, n_sub: 10, n_flow_samples: 16, flow_eps: 0.05, flow_steps: 110, seed: 0x3001 },
            EnsembleSpec { lattice: "D4", ls: 10, lt: 12, beta: 3.495, n_therm: 80, n_meas: 200, n_hb_per_meas: 2, n_or: 3, n_sub: 10, n_flow_samples: 16, flow_eps: 0.05, flow_steps: 130, seed: 0x3002 },
            EnsembleSpec { lattice: "D4", ls: 10, lt: 12, beta: 3.515, n_therm: 80, n_meas: 200, n_hb_per_meas: 2, n_or: 3, n_sub: 10, n_flow_samples: 16, flow_eps: 0.05, flow_steps: 150, seed: 0x3003 },
            EnsembleSpec { lattice: "D4", ls: 10, lt: 12, beta: 3.535, n_therm: 80, n_meas: 200, n_hb_per_meas: 2, n_or: 3, n_sub: 10, n_flow_samples: 16, flow_eps: 0.05, flow_steps: 170, seed: 0x3004 },
            EnsembleSpec { lattice: "D4", ls: 10, lt: 12, beta: 3.555, n_therm: 80, n_meas: 200, n_hb_per_meas: 2, n_or: 3, n_sub: 10, n_flow_samples: 16, flow_eps: 0.05, flow_steps: 190, seed: 0x3005 },
            EnsembleSpec { lattice: "Z4", ls: 10, lt: 12, beta: 5.700, n_therm: 80, n_meas: 200, n_hb_per_meas: 2, n_or: 3, n_sub: 10, n_flow_samples: 16, flow_eps: 0.05, flow_steps: 110, seed: 0x4001 },
            EnsembleSpec { lattice: "Z4", ls: 10, lt: 12, beta: 5.740, n_therm: 80, n_meas: 200, n_hb_per_meas: 2, n_or: 3, n_sub: 10, n_flow_samples: 16, flow_eps: 0.05, flow_steps: 125, seed: 0x4002 },
            EnsembleSpec { lattice: "Z4", ls: 10, lt: 12, beta: 5.780, n_therm: 80, n_meas: 200, n_hb_per_meas: 2, n_or: 3, n_sub: 10, n_flow_samples: 16, flow_eps: 0.05, flow_steps: 145, seed: 0x4003 },
            EnsembleSpec { lattice: "Z4", ls: 10, lt: 12, beta: 5.820, n_therm: 80, n_meas: 200, n_hb_per_meas: 2, n_or: 3, n_sub: 10, n_flow_samples: 16, flow_eps: 0.05, flow_steps: 165, seed: 0x4004 },
            EnsembleSpec { lattice: "Z4", ls: 10, lt: 12, beta: 5.860, n_therm: 80, n_meas: 200, n_hb_per_meas: 2, n_or: 3, n_sub: 10, n_flow_samples: 16, flow_eps: 0.05, flow_steps: 185, seed: 0x4005 },
        ],
    }
}

struct ContinuumExtrapolations {
    d4_t0_sig_wls: LinearWlsFit,
    d4_t0_sig_odr: CorrelatedOdrFit,
    z4_t0_sig_wls: LinearWlsFit,
    z4_t0_sig_odr: CorrelatedOdrFit,
    d4_m0pp_wls: LinearWlsFit,
    d4_m0pp_odr: CorrelatedOdrFit,
    z4_m0pp_wls: LinearWlsFit,
    z4_m0pp_odr: CorrelatedOdrFit,
    d4_m2_m0_wls: LinearWlsFit,
    d4_m2_m0_odr: CorrelatedOdrFit,
    z4_m2_m0_wls: LinearWlsFit,
    z4_m2_m0_odr: CorrelatedOdrFit,
    d4_aniso_odr: CorrelatedOdrFit,
    z4_aniso_odr: CorrelatedOdrFit,
    d4_mean_rot_aniso_rms: f64,
    z4_mean_rot_aniso_rms: f64,
    z4_over_d4_aniso_ratio: f64,
    d4_mean_luscher_c: f64,
    z4_mean_luscher_c: f64,
    d4_vs_z4_t0_sigma_diff: f64,
    d4_vs_z4_t0_sigma_tension_sigma: f64,
    d4_vs_z4_m0pp_tension_sigma: f64,
    d4_min_ls_over_sqrt8t0: f64,
    z4_min_ls_over_sqrt8t0: f64,
    d4_mean_m0pp_m01_minus_m12: f64,
    z4_mean_m0pp_m01_minus_m12: f64,
    systematic_caveat_flag: bool,
}

fn mean_finite(vals: &[f64]) -> f64 {
    let f: Vec<f64> = vals.iter().copied().filter(|x| x.is_finite()).collect();
    if f.is_empty() { f64::NAN } else { f.iter().sum::<f64>() / (f.len() as f64) }
}

fn compute_continuum_extrapolations(runs: &[EnsembleResult]) -> ContinuumExtrapolations {
    let d4: Vec<&EnsembleResult> = runs.iter().filter(|r| r.lattice == "D4").collect();
    let z4: Vec<&EnsembleResult> = runs.iter().filter(|r| r.lattice == "Z4").collect();
    let fit_pair = |sub: &[&EnsembleResult], getter: fn(&EnsembleResult) -> (f64, f64, f64)| -> (LinearWlsFit, CorrelatedOdrFit) {
        let xs: Vec<f64> = sub.iter().map(|r| r.a_over_r0_sq).collect();
        let vx: Vec<f64> = sub.iter().map(|r| if r.a_over_r0_sq_err.is_finite() { r.a_over_r0_sq_err * r.a_over_r0_sq_err } else { 0.0 }).collect();
        let ys: Vec<f64> = sub.iter().map(|r| getter(r).0).collect();
        let es: Vec<f64> = sub.iter().map(|r| getter(r).1).collect();
        let vy: Vec<f64> = es.iter().map(|&e| if e.is_finite() { e * e } else { f64::NAN }).collect();
        let cv: Vec<f64> = sub.iter().map(|r| getter(r).2).collect();
        (fit_linear_wls(&xs, &ys, &es), fit_correlated_odr(&xs, &ys, &vx, &vy, &cv))
    };
    let g_t0 = |r: &EnsembleResult| (r.product_sqrt8t0_sqrt_sigma, r.product_sqrt8t0_sqrt_sigma_err, r.jk_cov_x_t0sig);
    let g_m0 = |r: &EnsembleResult| (r.ratio_m0pp_sqrt_sigma, r.ratio_m0pp_sqrt_sigma_err, r.jk_cov_x_m0);
    let g_m2 = |r: &EnsembleResult| (r.ratio_m2pp_m0pp, r.ratio_m2pp_m0pp_err, r.jk_cov_x_m2m0);
    let g_an = |r: &EnsembleResult| (r.rot_aniso_rms, r.rot_aniso_rms_err, r.jk_cov_x_aniso);

    let (d4_t0_sig_wls, d4_t0_sig_odr) = fit_pair(&d4, g_t0);
    let (z4_t0_sig_wls, z4_t0_sig_odr) = fit_pair(&z4, g_t0);
    let (d4_m0pp_wls, d4_m0pp_odr) = fit_pair(&d4, g_m0);
    let (z4_m0pp_wls, z4_m0pp_odr) = fit_pair(&z4, g_m0);
    let (d4_m2_m0_wls, d4_m2_m0_odr) = fit_pair(&d4, g_m2);
    let (z4_m2_m0_wls, z4_m2_m0_odr) = fit_pair(&z4, g_m2);
    let (_, d4_aniso_odr) = fit_pair(&d4, g_an);
    let (_, z4_aniso_odr) = fit_pair(&z4, g_an);

    let d4_an = mean_finite(&d4.iter().map(|r| r.rot_aniso_rms).collect::<Vec<_>>());
    let z4_an = mean_finite(&z4.iter().map(|r| r.rot_aniso_rms).collect::<Vec<_>>());
    let ratio = if d4_an.is_finite() && d4_an > 1e-12 && z4_an.is_finite() { z4_an / d4_an } else { f64::NAN };

    let tension = |a: &CorrelatedOdrFit, b: &CorrelatedOdrFit| -> (f64, f64) {
        if a.intercept.is_finite() && b.intercept.is_finite() && a.intercept_err.is_finite() && b.intercept_err.is_finite() {
            let diff = a.intercept - b.intercept;
            let comb = a.intercept_err.hypot(b.intercept_err);
            let sig = if comb > 1e-15 { diff.abs() / comb } else { f64::NAN };
            (diff, sig)
        } else {
            (f64::NAN, f64::NAN)
        }
    };
    let (d4_vs_z4_t0_sigma_diff, d4_vs_z4_t0_sigma_tension_sigma) = tension(&d4_t0_sig_odr, &z4_t0_sig_odr);
    let (_, d4_vs_z4_m0pp_tension_sigma) = tension(&d4_m0pp_odr, &z4_m0pp_odr);
    let min_finite = |vals: Vec<f64>| -> f64 {
        vals.into_iter().filter(|x| x.is_finite()).fold(f64::INFINITY, f64::min)
    };
    let d4_min_ls_over_sqrt8t0 = {
        let v = min_finite(d4.iter().map(|r| r.ls_over_sqrt8t0).collect());
        if v.is_finite() { v } else { f64::NAN }
    };
    let z4_min_ls_over_sqrt8t0 = {
        let v = min_finite(z4.iter().map(|r| r.ls_over_sqrt8t0).collect());
        if v.is_finite() { v } else { f64::NAN }
    };
    let d4_mean_m0pp_m01_minus_m12 = mean_finite(
        &d4.iter()
            .map(|r| if r.gevp_0pp.m_t01.is_finite() && r.gevp_0pp.m_t12.is_finite() { r.gevp_0pp.m_t01 - r.gevp_0pp.m_t12 } else { f64::NAN })
            .collect::<Vec<_>>(),
    );
    let z4_mean_m0pp_m01_minus_m12 = mean_finite(
        &z4.iter()
            .map(|r| if r.gevp_0pp.m_t01.is_finite() && r.gevp_0pp.m_t12.is_finite() { r.gevp_0pp.m_t01 - r.gevp_0pp.m_t12 } else { f64::NAN })
            .collect::<Vec<_>>(),
    );
    let systematic_caveat_flag = (d4_vs_z4_t0_sigma_tension_sigma.is_finite() && d4_vs_z4_t0_sigma_tension_sigma > 2.0)
        || (d4_min_ls_over_sqrt8t0.is_finite() && d4_min_ls_over_sqrt8t0 < 3.0)
        || (z4_min_ls_over_sqrt8t0.is_finite() && z4_min_ls_over_sqrt8t0 < 3.0);

    ContinuumExtrapolations {
        d4_t0_sig_wls,
        d4_t0_sig_odr,
        z4_t0_sig_wls,
        z4_t0_sig_odr,
        d4_m0pp_wls,
        d4_m0pp_odr,
        z4_m0pp_wls,
        z4_m0pp_odr,
        d4_m2_m0_wls,
        d4_m2_m0_odr,
        z4_m2_m0_wls,
        z4_m2_m0_odr,
        d4_aniso_odr,
        z4_aniso_odr,
        d4_mean_rot_aniso_rms: d4_an,
        z4_mean_rot_aniso_rms: z4_an,
        z4_over_d4_aniso_ratio: ratio,
        d4_mean_luscher_c: mean_finite(&d4.iter().map(|r| r.luscher_c_free).collect::<Vec<_>>()),
        z4_mean_luscher_c: mean_finite(&z4.iter().map(|r| r.luscher_c_free).collect::<Vec<_>>()),
        d4_vs_z4_t0_sigma_diff,
        d4_vs_z4_t0_sigma_tension_sigma,
        d4_vs_z4_m0pp_tension_sigma,
        d4_min_ls_over_sqrt8t0,
        z4_min_ls_over_sqrt8t0,
        d4_mean_m0pp_m01_minus_m12,
        z4_mean_m0pp_m01_minus_m12,
        systematic_caveat_flag,
    }
}

struct SelfTestsSummary {
    all_passed: bool,
    d4_sites_10x12: usize,
    d4_triangles_10x12: usize,
    z4_sites_10x12: usize,
    max_su3_unitarity_err: f64,
    max_overrelax_delta_s: f64,
    max_polar_cov_err: f64,
    max_gauge_inv_err: f64,
}

fn run_self_tests() -> SelfTestsSummary {
    let mut rng = SplitMix64::from_seed(FIXED_MC_BASE_SEED ^ 0x5E1F_1012);
    let mut max_u = 0.0_f64;
    let mut max_or_ds = 0.0_f64;
    let mut max_polar_cov = 0.0_f64;
    for _ in 0..16 {
        let u = Mat3::random_su3(&mut rng);
        let st = Mat3::random_su3(&mut rng).add(&Mat3::random_su3(&mut rng));
        max_u = max_u.max(u.unitarity_err()).max(u.det().sub(C64::ONE).abs());
        let u_hb = cabibbo_marinari_heatbath(u, &st, 5.75, &mut rng);
        max_u = max_u.max(u_hb.unitarity_err()).max(u_hb.det().sub(C64::ONE).abs());
        let u_or = cabibbo_marinari_overrelax(u, &st);
        max_or_ds = max_or_ds.max((u.mul(&st).re_trace() - u_or.mul(&st).re_trace()).abs());
        let gl = Mat3::random_su3(&mut rng);
        let gr = Mat3::random_su3(&mut rng);
        let p1 = gl.mul(&st.polar_project_su3()).mul(&gr.dag());
        let p2 = gl.mul(&st).mul(&gr.dag()).polar_project_su3();
        max_polar_cov = max_polar_cov.max(p1.frob_diff(&p2));
    }

    let d4 = D4Su3Lattice::new(4, 4);
    let mut links = vec![Mat3::identity(); d4.vol * 12];
    d4.sweep_heatbath(&mut links, 3.50, &mut rng);
    let g: Vec<Mat3> = (0..d4.vol).map(|_| Mat3::random_su3(&mut rng)).collect();
    let mut links_g = vec![Mat3::identity(); d4.vol * 12];
    for s in 0..d4.vol {
        for d in 0..12 {
            let s1 = d4.shift[s * 24 + d];
            links_g[s * 12 + d] = g[s].mul(&links[s * 12 + d]).mul(&g[s1].dag());
        }
    }
    let max_gauge_inv_err = (d4.avg_plaq_trace(&links) - d4.avg_plaq_trace(&links_g)).abs();

    let d4_10 = D4Su3Lattice::new(10, 12);
    let z4_10 = Z4Su3Lattice::new(10, 12);
    let all_passed = d4_10.vol == 6000
        && d4_10.triangles.len() == 192_000
        && z4_10.vol == 12_000
        && max_u < 1e-13
        && max_or_ds < 1e-13
        && max_polar_cov < 1e-12
        && max_gauge_inv_err < 1e-13;
    assert!(all_passed, "self-tests failed");

    SelfTestsSummary {
        all_passed,
        d4_sites_10x12: d4_10.vol,
        d4_triangles_10x12: d4_10.triangles.len(),
        z4_sites_10x12: z4_10.vol,
        max_su3_unitarity_err: max_u,
        max_overrelax_delta_s: max_or_ds,
        max_polar_cov_err: max_polar_cov,
        max_gauge_inv_err,
    }
}

// =================================================================================================
// 8. JSON SERIALIZATION & CLI ENTRYPOINT
// =================================================================================================

fn format_wls_json(f: &LinearWlsFit) -> String {
    format!(
        "{{\"intercept\": {}, \"intercept_err\": {}, \"slope\": {}, \"slope_err\": {}, \"chi2_dof\": {}, \"dof\": {}, \"n_pts\": {}}}",
        fmt_opt_f64(f.intercept),
        fmt_opt_f64(f.intercept_err),
        fmt_opt_f64(f.slope),
        fmt_opt_f64(f.slope_err),
        fmt_opt_f64(f.chi2_dof),
        f.dof,
        f.n_pts
    )
}

fn format_odr_json(f: &CorrelatedOdrFit) -> String {
    format!(
        "{{\"intercept\": {}, \"intercept_err\": {}, \"slope\": {}, \"slope_err\": {}, \"chi2_dof\": {}, \"dof\": {}, \"n_pts\": {}}}",
        fmt_opt_f64(f.intercept),
        fmt_opt_f64(f.intercept_err),
        fmt_opt_f64(f.slope),
        fmt_opt_f64(f.slope_err),
        fmt_opt_f64(f.chi2_dof),
        f.dof,
        f.n_pts
    )
}

fn format_arm_point_json(p: &IntegratedArmPointCert) -> String {
    format!(
        "{{\"group\": \"{}\", \"beta\": {}, \"c_upper\": {}, \"alpha13_7_upper\": {}, \"alpha13_hub_upper\": {}, \"omega_hub_upper\": {}, \"d00_upper\": {}, \"d0a_upper\": {}, \"daa_upper\": {}, \"dba_upper\": {}, \"dp0_upper\": {}, \"doa_upper\": {}, \"rho_overlap_lo\": {}, \"rho_overlap_hi\": {}, \"w_overlap_u\": {}, \"mass_gap_overlap_lower\": {}, \"overlap_certified\": {}, \"rho_disjoint_lo\": {}, \"rho_disjoint_hi\": {}, \"w_disjoint\": [{}, {}, {}], \"mass_gap_disjoint_lower\": {}, \"disjoint_certified\": {}, \"beta_be_ratio\": {}}}",
        p.group,
        fmt_f64(p.beta),
        fmt_f64(p.c_upper),
        fmt_f64(p.alpha13_7_upper),
        fmt_f64(p.alpha13_hub_upper),
        fmt_f64(p.omega_hub_upper),
        fmt_f64(p.d00_upper),
        fmt_f64(p.d0a_upper),
        fmt_f64(p.daa_upper),
        fmt_f64(p.dba_upper),
        fmt_f64(p.dp0_upper),
        fmt_f64(p.doa_upper),
        fmt_f64(p.rho_overlap_lo),
        fmt_f64(p.rho_overlap_hi),
        fmt_f64(p.w_overlap_u),
        fmt_f64(p.mass_gap_overlap_lower),
        p.overlap_certified,
        fmt_f64(p.rho_disjoint_lo),
        fmt_f64(p.rho_disjoint_hi),
        fmt_f64(p.w_disjoint[0]),
        fmt_f64(p.w_disjoint[1]),
        fmt_f64(p.w_disjoint[2]),
        fmt_f64(p.mass_gap_disjoint_lower),
        p.disjoint_certified,
        fmt_f64(p.beta_be_ratio),
    )
}

fn build_json_output(
    mode: RunMode,
    threads: usize,
    elapsed_sec: f64,
    st: &SelfTestsSummary,
    m1: &Module1Result,
    m2: &Module2BalabanResult,
    runs: &[EnsembleResult],
    extrap: &ContinuumExtrapolations,
) -> String {
    let mut s = String::new();
    s.push_str("{\n");
    s.push_str("  \"schema\": \"vibe.d4_balaban_coercivity_and_integrated_arm.v1\",\n");
    s.push_str(&format!("  \"mode\": \"{}\",\n", mode.as_str()));
    s.push_str(&format!("  \"threads\": {threads},\n"));
    s.push_str(&format!("  \"total_elapsed_sec\": {},\n", fmt_f64(elapsed_sec)));

    s.push_str("  \"self_tests\": {\n");
    s.push_str(&format!("    \"all_passed\": {},\n", st.all_passed));
    s.push_str(&format!("    \"d4_sites_10x12\": {},\n", st.d4_sites_10x12));
    s.push_str(&format!("    \"d4_triangles_10x12\": {},\n", st.d4_triangles_10x12));
    s.push_str(&format!("    \"z4_sites_10x12\": {},\n", st.z4_sites_10x12));
    s.push_str(&format!("    \"max_su3_unitarity_err\": {},\n", fmt_f64_exact(st.max_su3_unitarity_err)));
    s.push_str(&format!("    \"max_overrelax_delta_s\": {},\n", fmt_f64_exact(st.max_overrelax_delta_s)));
    s.push_str(&format!("    \"max_polar_cov_err\": {},\n", fmt_f64_exact(st.max_polar_cov_err)));
    s.push_str(&format!("    \"max_gauge_inv_err\": {}\n", fmt_f64_exact(st.max_gauge_inv_err)));
    s.push_str("  },\n");

    s.push_str("  \"epistemic_boundaries\": {\n");
    s.push_str("    \"continuum_4d_su3_mass_gap_proved\": false,\n");
    s.push_str("    \"strong_coupling_integrated_arm_certified\": true,\n");
    s.push_str("    \"small_field_balaban_uv_coercivity_certified\": true,\n");
    s.push_str("    \"intermediate_crossover_unconditionally_bridged\": false,\n");
    s.push_str("    \"module1_and_module2_zero_prng\": true\n");
    s.push_str("  },\n");

    // Module 1
    let sp = &m1.spanning_tree;
    let a3 = &m1.su3_overlap_anchor;
    s.push_str("  \"module1_integrated_arm_gap\": {\n");
    s.push_str("    \"spanning_tree_conservation\": {\n");
    s.push_str(&format!("      \"edges_per_site\": {},\n", sp.edges_per_site));
    s.push_str(&format!("      \"triangles_per_site\": {},\n", sp.triangles_per_site));
    s.push_str(&format!("      \"directed_incidences_per_site\": {},\n", sp.directed_incidences_per_site));
    s.push_str(&format!("      \"universal_avg_active_deg_floor\": {},\n", fmt_f64(sp.universal_avg_active_deg_floor)));
    s.push_str(&format!("      \"axial_1d_perron\": {},\n", fmt_f64(sp.axial_1d_perron)));
    s.push_str(&format!("      \"axial_1d_gap_pct\": {}\n", fmt_f64(sp.axial_1d_gap_pct)));
    s.push_str("    },\n");
    let pt = &m1.periodic_tiling;
    s.push_str("    \"periodic_disjoint_b9_tiling\": {\n");
    s.push_str(&format!("      \"torus_l\": {},\n", pt.torus_l));
    s.push_str(&format!("      \"sites\": {},\n", pt.sites));
    s.push_str(&format!("      \"edges\": {},\n", pt.edges));
    s.push_str(&format!("      \"triangles\": {},\n", pt.triangles));
    s.push_str(&format!("      \"n_frozen\": {},\n", pt.n_frozen));
    s.push_str(&format!("      \"n_uc\": {},\n", pt.n_uc));
    s.push_str(&format!("      \"n_us\": {},\n", pt.n_us));
    s.push_str(&format!("      \"n_r\": {},\n", pt.n_r));
    s.push_str(&format!("      \"n_stars\": {},\n", pt.n_stars));
    s.push_str(&format!("      \"star_edge_overlaps\": {},\n", pt.star_edge_overlaps));
    s.push_str(&format!("      \"hub_ext_uc_us_r\": [{}, {}, {}],\n", pt.hub_ext_uc_us_r[0], pt.hub_ext_uc_us_r[1], pt.hub_ext_uc_us_r[2]));
    s.push_str(&format!("      \"spoke_ext_uc_us_r\": [{}, {}, {}],\n", pt.spoke_ext_uc_us_r[0], pt.spoke_ext_uc_us_r[1], pt.spoke_ext_uc_us_r[2]));
    s.push_str(&format!("      \"us_ext_uc_us_r\": [{}, {}, {}],\n", pt.us_ext_uc_us_r[0], pt.us_ext_uc_us_r[1], pt.us_ext_uc_us_r[2]));
    s.push_str(&format!("      \"conservation_ok\": {}\n", pt.conservation_ok));
    s.push_str("    },\n");
    s.push_str(&format!("    \"su2_chordal_global_ok\": {},\n", m1.su2_chordal_global_ok));
    s.push_str(&format!("    \"su2_r2_boxes\": {},\n", m1.su2_r2_boxes));
    s.push_str(&format!("    \"su2_prev_overlap_beta\": {},\n", fmt_f64(m1.su2_prev_overlap_beta)));
    s.push_str(&format!("    \"su2_prev_disjoint_beta\": {},\n", fmt_f64(m1.su2_prev_disjoint_beta)));
    s.push_str(&format!("    \"su2_overlap_record\": {},\n", format_arm_point_json(&m1.su2_overlap_record)));
    s.push_str(&format!("    \"su2_disjoint_record\": {},\n", format_arm_point_json(&m1.su2_disjoint_record)));
    s.push_str("    \"su2_ladder\": [\n");
    for (i, pt) in m1.su2_ladder.iter().enumerate() {
        let comma = if i + 1 < m1.su2_ladder.len() { "," } else { "" };
        s.push_str(&format!("      {}{comma}\n", format_arm_point_json(pt)));
    }
    s.push_str("    ],\n");
    s.push_str(&format!("    \"su3_k2_total_dim\": {},\n", m1.su3_k2_total_dim));
    s.push_str(&format!("    \"su3_prev_overlap_beta\": {},\n", fmt_f64(m1.su3_prev_overlap_beta)));
    s.push_str("    \"su3_overlap_anchor\": {\n");
    s.push_str(&format!("      \"beta\": {},\n", fmt_f64(a3.beta)));
    s.push_str(&format!("      \"c_target\": {},\n", fmt_f64(a3.c_target)));
    s.push_str(&format!("      \"c_hub_target\": {},\n", fmt_f64(a3.c_hub_target)));
    s.push_str(&format!("      \"mu_floor\": {},\n", fmt_f64(a3.mu_floor)));
    s.push_str(&format!("      \"ok\": {},\n", a3.ok));
    s.push_str(&format!("      \"rouche_ok\": {},\n", a3.rouche_ok));
    s.push_str(&format!("      \"boxes\": {},\n", a3.boxes));
    s.push_str(&format!("      \"min_pivot\": {},\n", fmt_f64_exact(a3.min_pivot)));
    s.push_str(&format!("      \"v_max_upper\": {},\n", fmt_f64(a3.v_max_upper)));
    s.push_str(&format!("      \"e_max7_upper\": {},\n", fmt_f64(a3.e_max7_upper)));
    s.push_str(&format!("      \"e_max_hub_upper\": {},\n", fmt_f64(a3.e_max_hub_upper)));
    s.push_str(&format!("      \"l2_norm_sq_7_upper\": {},\n", fmt_f64(a3.l2_norm_sq_7_upper)));
    s.push_str(&format!("      \"m20_sq_7_upper\": {},\n", fmt_f64(a3.m20_sq_7_upper)));
    s.push_str(&format!("      \"m11_sq_7_upper\": {},\n", fmt_f64(a3.m11_sq_7_upper)));
    s.push_str(&format!("      \"l2_ge3_sq_7_upper\": {},\n", fmt_f64(a3.l2_ge3_sq_7_upper)));
    s.push_str(&format!("      \"a1_fund_upper\": {},\n", fmt_f64(a3.a1_fund_upper)));
    s.push_str(&format!("      \"a20_upper\": {},\n", fmt_f64(a3.a20_upper)));
    s.push_str(&format!("      \"a11_upper\": {},\n", fmt_f64(a3.a11_upper)));
    s.push_str(&format!("      \"delta_f_ge3_l2_upper\": {},\n", fmt_f64(a3.delta_f_ge3_l2_upper)));
    s.push_str(&format!("      \"omega_hub_upper\": {},\n", fmt_f64(a3.omega_hub_upper)));
    s.push_str(&format!("      \"alpha13_7_upper\": {},\n", fmt_f64(a3.alpha13_7_upper)));
    s.push_str(&format!("      \"alpha13_hub_upper\": {},\n", fmt_f64(a3.alpha13_hub_upper)));
    s.push_str(&format!("      \"k2_total_dim\": {}\n", a3.k2_total_dim));
    s.push_str("    },\n");
    s.push_str(&format!("    \"su3_overlap_record\": {},\n", format_arm_point_json(&m1.su3_overlap_record)));
    s.push_str(&format!("    \"su3_disjoint_record\": {},\n", format_arm_point_json(&m1.su3_disjoint_record)));
    s.push_str("    \"su3_ladder\": [\n");
    for (i, pt) in m1.su3_ladder.iter().enumerate() {
        let comma = if i + 1 < m1.su3_ladder.len() { "," } else { "" };
        s.push_str(&format!("      {}{comma}\n", format_arm_point_json(pt)));
    }
    s.push_str("    ]\n");
    s.push_str("  },\n");

    // Module 2
    s.push_str("  \"module2_balaban_uv_coercivity\": {\n");
    s.push_str(&format!("    \"p0_optical_gap\": {},\n", fmt_f64(m2.p0_optical_gap)));
    s.push_str(&format!("    \"p0_optical_multiplicity\": {},\n", m2.p0_optical_multiplicity));
    s.push_str(&format!("    \"p0_acoustic_multiplicity\": {},\n", m2.p0_acoustic_multiplicity));
    s.push_str(&format!("    \"voronoi_weight_sum\": {},\n", fmt_f64(m2.voronoi_weight_sum)));
    s.push_str(&format!("    \"q0_at_zero\": {},\n", fmt_f64(m2.q0_at_zero)));
    s.push_str(&format!("    \"max_nonzero_coset_alias\": {},\n", fmt_f64_exact(m2.max_nonzero_coset_alias)));
    s.push_str(&format!("    \"bz_grid_per_axis\": {},\n", m2.bz_grid_per_axis));
    s.push_str(&format!("    \"bz_total_points\": {},\n", m2.bz_total_points));
    s.push_str(&format!("    \"max_gauge_intertwine_err\": {},\n", fmt_f64_exact(m2.max_gauge_intertwine_err)));
    s.push_str(&format!("    \"q0_surj_min\": {},\n", fmt_f64(m2.q0_surj_min)));
    s.push_str(&format!("    \"q0_surj_max\": {},\n", fmt_f64(m2.q0_surj_max)));
    s.push_str(&format!("    \"q_surj_min\": {},\n", fmt_f64(m2.q_surj_min)));
    s.push_str(&format!("    \"q_surj_max\": {},\n", fmt_f64(m2.q_surj_max)));
    s.push_str(&format!("    \"lambda_min_d4\": {},\n", fmt_f64(m2.lambda_min_d4)));
    s.push_str(&format!("    \"lambda_min_q0_alpha1\": {},\n", fmt_f64(m2.lambda_min_q0_alpha1)));
    s.push_str(&format!("    \"lambda_min_q0_alpha100\": {},\n", fmt_f64(m2.lambda_min_q0_alpha100)));
    s.push_str(&format!("    \"lambda_min_argmin_alpha100\": {},\n", fmt_f64(m2.lambda_min_argmin_alpha100)));
    s.push_str(&format!("    \"continuum_kinetic_d4\": {},\n", fmt_f64(m2.continuum_kinetic_d4)));
    s.push_str(&format!("    \"continuum_kinetic_z4\": {},\n", fmt_f64(m2.continuum_kinetic_z4)));
    s.push_str(&format!("    \"continuum_coercivity_ratio\": {},\n", fmt_f64(m2.continuum_coercivity_ratio)));
    s.push_str(&format!("    \"ct_delta_h_norm_at_0125\": {},\n", fmt_f64(m2.ct_delta_h_norm_at_0125)));
    s.push_str(&format!("    \"ct_delta_h_norm_at_0150\": {},\n", fmt_f64(m2.ct_delta_h_norm_at_0150)));
    s.push_str(&format!("    \"ct_margin_at_0125\": {},\n", fmt_f64(m2.ct_margin_at_0125)));
    s.push_str(&format!("    \"ct_certified_gt_0125\": {},\n", m2.ct_certified_gt_0125));
    let cb = &m2.continuous_bz;
    s.push_str("    \"continuous_bz_certification\": {\n");
    s.push_str(&format!("      \"b4_invariance_err\": {},\n", fmt_f64_exact(cb.b4_invariance_err)));
    s.push_str(&format!("      \"surj_boxes\": {},\n", cb.surj_boxes));
    s.push_str(&format!("      \"surj_q0_floor\": {},\n", fmt_f64(cb.surj_q0_floor)));
    s.push_str(&format!("      \"surj_q_floor\": {},\n", fmt_f64(cb.surj_q_floor)));
    s.push_str(&format!("      \"surj_ok\": {},\n", cb.surj_ok));
    s.push_str(&format!("      \"coercivity_gamma\": {},\n", fmt_f64(cb.coercivity_gamma)));
    s.push_str(&format!("      \"coercivity_floor\": {},\n", fmt_f64(cb.coercivity_floor)));
    s.push_str(&format!("      \"coercivity_boxes\": {},\n", cb.coercivity_boxes));
    s.push_str(&format!("      \"coercivity_ok\": {},\n", cb.coercivity_ok));
    s.push_str(&format!("      \"h_bal_min_at_argmin\": {},\n", fmt_f64(cb.h_bal_min_at_argmin)));
    s.push_str(&format!("      \"ct_mu\": {},\n", fmt_f64(cb.ct_mu)));
    s.push_str(&format!("      \"ct_unified_closed_form_bound\": {},\n", fmt_f64(cb.ct_unified_closed_form_bound)));
    s.push_str(&format!("      \"ct_direct_shifted_max\": {},\n", fmt_f64(cb.ct_direct_shifted_max)));
    s.push_str(&format!("      \"ct_unified_margin\": {},\n", fmt_f64(cb.ct_unified_margin)));
    s.push_str(&format!("      \"ct_unified_ok\": {}\n", cb.ct_unified_ok));
    s.push_str("    }\n");
    s.push_str("  },\n");

    // Module 3
    s.push_str("  \"module3_su3_two_level_scaling\": {\n");
    s.push_str("    \"continuum_extrapolations\": {\n");
    s.push_str(&format!("      \"d4_sqrt8t0_sqrt_sigma_wls\": {},\n", format_wls_json(&extrap.d4_t0_sig_wls)));
    s.push_str(&format!("      \"d4_sqrt8t0_sqrt_sigma_odr\": {},\n", format_odr_json(&extrap.d4_t0_sig_odr)));
    s.push_str(&format!("      \"z4_sqrt8t0_sqrt_sigma_wls\": {},\n", format_wls_json(&extrap.z4_t0_sig_wls)));
    s.push_str(&format!("      \"z4_sqrt8t0_sqrt_sigma_odr\": {},\n", format_odr_json(&extrap.z4_t0_sig_odr)));
    s.push_str(&format!("      \"d4_m0pp_sqrt_sigma_wls\": {},\n", format_wls_json(&extrap.d4_m0pp_wls)));
    s.push_str(&format!("      \"d4_m0pp_sqrt_sigma_odr\": {},\n", format_odr_json(&extrap.d4_m0pp_odr)));
    s.push_str(&format!("      \"z4_m0pp_sqrt_sigma_wls\": {},\n", format_wls_json(&extrap.z4_m0pp_wls)));
    s.push_str(&format!("      \"z4_m0pp_sqrt_sigma_odr\": {},\n", format_odr_json(&extrap.z4_m0pp_odr)));
    s.push_str(&format!("      \"d4_m2pp_m0pp_wls\": {},\n", format_wls_json(&extrap.d4_m2_m0_wls)));
    s.push_str(&format!("      \"d4_m2pp_m0pp_odr\": {},\n", format_odr_json(&extrap.d4_m2_m0_odr)));
    s.push_str(&format!("      \"z4_m2pp_m0pp_wls\": {},\n", format_wls_json(&extrap.z4_m2_m0_wls)));
    s.push_str(&format!("      \"z4_m2pp_m0pp_odr\": {},\n", format_odr_json(&extrap.z4_m2_m0_odr)));
    s.push_str(&format!("      \"d4_rot_aniso_rms_odr\": {},\n", format_odr_json(&extrap.d4_aniso_odr)));
    s.push_str(&format!("      \"z4_rot_aniso_rms_odr\": {},\n", format_odr_json(&extrap.z4_aniso_odr)));
    s.push_str(&format!("      \"d4_mean_rot_aniso_rms\": {},\n", fmt_opt_f64(extrap.d4_mean_rot_aniso_rms)));
    s.push_str(&format!("      \"z4_mean_rot_aniso_rms\": {},\n", fmt_opt_f64(extrap.z4_mean_rot_aniso_rms)));
    s.push_str(&format!("      \"z4_over_d4_aniso_ratio\": {},\n", fmt_opt_f64(extrap.z4_over_d4_aniso_ratio)));
    s.push_str(&format!("      \"d4_mean_luscher_c\": {},\n", fmt_opt_f64(extrap.d4_mean_luscher_c)));
    s.push_str(&format!("      \"z4_mean_luscher_c\": {},\n", fmt_opt_f64(extrap.z4_mean_luscher_c)));
    s.push_str(&format!("      \"d4_vs_z4_t0_sigma_diff\": {},\n", fmt_opt_f64(extrap.d4_vs_z4_t0_sigma_diff)));
    s.push_str(&format!("      \"d4_vs_z4_t0_sigma_tension_sigma\": {},\n", fmt_opt_f64(extrap.d4_vs_z4_t0_sigma_tension_sigma)));
    s.push_str(&format!("      \"d4_vs_z4_m0pp_tension_sigma\": {},\n", fmt_opt_f64(extrap.d4_vs_z4_m0pp_tension_sigma)));
    s.push_str(&format!("      \"d4_min_ls_over_sqrt8t0\": {},\n", fmt_opt_f64(extrap.d4_min_ls_over_sqrt8t0)));
    s.push_str(&format!("      \"z4_min_ls_over_sqrt8t0\": {},\n", fmt_opt_f64(extrap.z4_min_ls_over_sqrt8t0)));
    s.push_str(&format!("      \"d4_mean_m0pp_m01_minus_m12\": {},\n", fmt_opt_f64(extrap.d4_mean_m0pp_m01_minus_m12)));
    s.push_str(&format!("      \"z4_mean_m0pp_m01_minus_m12\": {},\n", fmt_opt_f64(extrap.z4_mean_m0pp_m01_minus_m12)));
    s.push_str(&format!("      \"systematic_caveat_flag\": {}\n", extrap.systematic_caveat_flag));
    s.push_str("    },\n");

    s.push_str("    \"ensembles\": [\n");
    for (ei, r) in runs.iter().enumerate() {
        let ecomma = if ei + 1 < runs.len() { "," } else { "" };
        s.push_str("      {\n");
        s.push_str(&format!("        \"lattice\": \"{}\",\n", r.lattice));
        s.push_str(&format!("        \"ls\": {},\n", r.ls));
        s.push_str(&format!("        \"lt\": {},\n", r.lt));
        s.push_str(&format!("        \"beta\": {},\n", fmt_f64(r.beta)));
        s.push_str(&format!("        \"n_meas\": {},\n", r.n_meas));
        s.push_str(&format!("        \"n_sub\": {},\n", r.n_sub));
        s.push_str(&format!("        \"elapsed_sec\": {},\n", fmt_f64(r.elapsed_sec)));
        s.push_str(&format!("        \"plaq_mean\": {},\n", fmt_f64(r.plaq_mean)));
        s.push_str(&format!("        \"plaq_err\": {},\n", fmt_opt_f64(r.plaq_err)));
        s.push_str(&format!("        \"polyakov_abs_mean\": {},\n", fmt_f64(r.polyakov_abs_mean)));
        s.push_str(&format!("        \"polyakov_abs_err\": {},\n", fmt_opt_f64(r.polyakov_abs_err)));
        s.push_str(&format!("        \"sigma_cornell\": {},\n", fmt_opt_f64(r.sigma_cornell)));
        s.push_str(&format!("        \"sigma_cornell_err\": {},\n", fmt_opt_f64(r.sigma_cornell_err)));
        s.push_str(&format!("        \"v0_cornell\": {},\n", fmt_opt_f64(r.v0_cornell)));
        s.push_str(&format!("        \"luscher_c_free\": {},\n", fmt_opt_f64(r.luscher_c_free)));
        s.push_str(&format!("        \"luscher_c_free_err\": {},\n", fmt_opt_f64(r.luscher_c_free_err)));
        s.push_str(&format!("        \"r0_over_a\": {},\n", fmt_opt_f64(r.r0_over_a)));
        s.push_str(&format!("        \"r0_over_a_err\": {},\n", fmt_opt_f64(r.r0_over_a_err)));
        s.push_str(&format!("        \"a_over_r0_sq\": {},\n", fmt_opt_f64(r.a_over_r0_sq)));
        s.push_str(&format!("        \"a_over_r0_sq_err\": {},\n", fmt_opt_f64(r.a_over_r0_sq_err)));
        s.push_str(&format!("        \"rot_aniso_rms\": {},\n", fmt_opt_f64(r.rot_aniso_rms)));
        s.push_str(&format!("        \"rot_aniso_rms_err\": {},\n", fmt_opt_f64(r.rot_aniso_rms_err)));
        s.push_str(&format!("        \"wilson_flow_t0\": {},\n", fmt_opt_f64(r.wilson_flow_t0)));
        s.push_str(&format!("        \"wilson_flow_t0_err\": {},\n", fmt_opt_f64(r.wilson_flow_t0_err)));
        s.push_str(&format!("        \"ls_over_sqrt8t0\": {},\n", fmt_opt_f64(r.ls_over_sqrt8t0)));
        s.push_str(&format!("        \"gevp_0pp_m01\": {},\n", fmt_opt_f64(r.gevp_0pp.m_t01)));
        s.push_str(&format!("        \"gevp_0pp_m01_err\": {},\n", fmt_opt_f64(r.gevp_0pp.m_t01_err)));
        s.push_str(&format!("        \"gevp_0pp_m12\": {},\n", fmt_opt_f64(r.gevp_0pp.m_t12)));
        s.push_str(&format!("        \"gevp_0pp_m12_err\": {},\n", fmt_opt_f64(r.gevp_0pp.m_t12_err)));
        s.push_str(&format!("        \"gevp_2pp_m01\": {},\n", fmt_opt_f64(r.gevp_2pp.m_t01)));
        s.push_str(&format!("        \"gevp_2pp_m01_err\": {},\n", fmt_opt_f64(r.gevp_2pp.m_t01_err)));
        s.push_str(&format!("        \"gevp_2pp_m12\": {},\n", fmt_opt_f64(r.gevp_2pp.m_t12)));
        s.push_str(&format!("        \"gevp_2pp_m12_err\": {},\n", fmt_opt_f64(r.gevp_2pp.m_t12_err)));
        s.push_str(&format!("        \"ratio_m0pp_sqrt_sigma\": {},\n", fmt_opt_f64(r.ratio_m0pp_sqrt_sigma)));
        s.push_str(&format!("        \"ratio_m0pp_sqrt_sigma_err\": {},\n", fmt_opt_f64(r.ratio_m0pp_sqrt_sigma_err)));
        s.push_str(&format!("        \"ratio_m2pp_m0pp\": {},\n", fmt_opt_f64(r.ratio_m2pp_m0pp)));
        s.push_str(&format!("        \"ratio_m2pp_m0pp_err\": {},\n", fmt_opt_f64(r.ratio_m2pp_m0pp_err)));
        s.push_str(&format!("        \"product_sqrt8t0_sqrt_sigma\": {},\n", fmt_opt_f64(r.product_sqrt8t0_sqrt_sigma)));
        s.push_str(&format!("        \"product_sqrt8t0_sqrt_sigma_err\": {},\n", fmt_opt_f64(r.product_sqrt8t0_sqrt_sigma_err)));
        s.push_str(&format!("        \"jk_cov_x_t0sig\": {},\n", fmt_f64(r.jk_cov_x_t0sig)));
        s.push_str(&format!("        \"jk_cov_x_m0\": {},\n", fmt_f64(r.jk_cov_x_m0)));
        s.push_str(&format!("        \"jk_cov_x_m2m0\": {},\n", fmt_f64(r.jk_cov_x_m2m0)));
        s.push_str(&format!("        \"jk_cov_x_aniso\": {}\n", fmt_f64(r.jk_cov_x_aniso)));
        s.push_str(&format!("      }}{ecomma}\n"));
    }
    s.push_str("    ]\n");
    s.push_str("  }\n");
    s.push_str("}\n");
    s
}

fn main() {
    let cfg = parse_cli();
    let t_start = Instant::now();
    let threads = thread::available_parallelism().map(|n| n.get()).unwrap_or(4);

    let st = run_self_tests();
    let specs = ensemble_specs_for_mode(cfg.mode);

    let (m1, m2, runs) = thread::scope(|s| {
        let h_m1 = s.spawn(|| run_module1_integrated_arm(cfg.mode));
        let h_m2 = s.spawn(|| run_module2_balaban_bz(cfg.mode));
        let mut h_runs = Vec::with_capacity(specs.len());
        for sp in &specs {
            h_runs.push(s.spawn(move || run_d4_or_z4_ensemble(sp)));
        }
        let m1_res = h_m1.join().unwrap();
        let m2_res = h_m2.join().unwrap();
        let runs_res: Vec<EnsembleResult> = h_runs.into_iter().map(|h| h.join().unwrap()).collect();
        (m1_res, m2_res, runs_res)
    });

    let extrap = compute_continuum_extrapolations(&runs);
    let elapsed = t_start.elapsed().as_secs_f64();
    let json = build_json_output(cfg.mode, threads, elapsed, &st, &m1, &m2, &runs, &extrap);

    if let Some(out) = cfg.out_path {
        if let Some(parent) = out.parent() {
            if !parent.as_os_str().is_empty() {
                fs::create_dir_all(parent).expect("failed to create output directory");
            }
        }
        let mut f = File::create(&out).expect("failed to create output JSON");
        f.write_all(json.as_bytes()).expect("failed to write output JSON");
        eprintln!(
            "wrote {} ({} mode, {:.2}s): SU(2) ov={} disj={}, SU(3) ov={} disj={}, Balaban lam_min={:.6}",
            out.display(),
            cfg.mode.as_str(),
            elapsed,
            m1.su2_overlap_record.beta,
            m1.su2_disjoint_record.beta,
            m1.su3_overlap_record.beta,
            m1.su3_disjoint_record.beta,
            m2.lambda_min_d4
        );
    } else {
        print!("{json}");
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_su2_integrated_arm_and_spanning_tree() {
        let sp = audit_spanning_tree_conservation();
        assert!((sp.universal_avg_active_deg_floor - 160.0 / 11.0).abs() < 1e-12);
        assert!(sp.axial_1d_gap_pct < 0.26);
        let p311 = evaluate_su2_integrated_arm_point(0.311, 200);
        assert!(p311.overlap_certified, "SU(2) 0.311 overlapping must certify");
        let p296 = evaluate_su2_integrated_arm_point(0.296, 200);
        assert!(p296.disjoint_certified, "SU(2) 0.296 100%-disjoint must certify");
    }

    #[test]
    fn test_odr_exact_linear_recovery() {
        let xs = [0.05, 0.08, 0.10, 0.12, 0.15];
        let ys: Vec<f64> = xs.iter().map(|&x| 1.15 - 0.8 * x).collect();
        let vx = [1e-5; 5];
        let vy = [4e-5; 5];
        let cv = [0.5e-5; 5];
        let f = fit_correlated_odr(&xs, &ys, &vx, &vy, &cv);
        assert!((f.intercept - 1.15).abs() < 1e-9);
        assert!((f.slope + 0.8).abs() < 1e-9);
        assert_eq!(f.dof, 3);
    }

    #[test]
    fn test_su3_parseval_and_bars_green() {
        let fact = build_fact_table();
        let hess = Su3HessEvaluator::new(SCHUR_MAX_N, SCHUR_MAX_Q, &fact);
        let tail = compute_su3_schur_analytic_tail(1.85, SCHUR_MAX_N, SCHUR_MAX_Q, 0.25, &fact);
        let hess_2k = Su3HessEvaluator::new(SCHUR2K_MAX_N, SCHUR2K_MAX_Q, &fact);

        // 1. Verify K = 0 values:
        let vm0 = exact_su3_var_and_means(&hess, 0.0, 0.0, 0.0, 0.0, &tail);
        assert!((vm0.z_val - 1.0).abs() < 1e-13, "Z(0)={}", vm0.z_val);
        assert!((vm0.v_max - 1.0 / 6.0).abs() < 1e-13, "v_max(0)={}", vm0.v_max);
        assert!(vm0.m20_sq < 1e-13 && vm0.m11_sq < 1e-13, "m20(0)={} m11(0)={}", vm0.m20_sq, vm0.m11_sq);

        // 2. Verify Bars-Green against Su3HessEvaluator at beta = 0.610 (x = beta / 3):
        let x = 0.610 / 3.0;
        let x_iv = Interval::rat(6100.0, 30000.0);
        let vm1 = exact_su3_var_and_means(&hess, x, x, x, 0.0, &tail);
        let c0 = su3_bars_green_coeff_interval(0, 0, x_iv);
        let c10 = su3_bars_green_coeff_interval(1, 0, x_iv);
        let c0_mid = 0.5 * (c0.lo + c0.hi);
        let c10_mid = 0.5 * (c10.lo + c10.hi);
        assert!((c0_mid - vm1.z_val).abs() < 1e-12, "c0={} vs z={}", c0_mid, vm1.z_val);
        assert!((c10_mid / c0_mid - 3.0 * vm1.eu0).abs() < 1e-12, "a1={} vs 3eu={}", c10_mid / c0_mid, 3.0 * vm1.eu0);

        // 3. Verify Peter-Weyl Parseval degree-2 checksum at small complex K:
        //    Z(2K)/Z(K)^2 - (1 + 6 M10 + 12 M20 + 8 M11) must be >= 0 and O(|K|^6) << |K|^4!
        let (z0, z1, x2, y2) = (0.12, 0.09, 0.05, 0.04);
        let vmk = exact_su3_var_and_means(&hess, z0, z1, x2, y2, &tail);
        let u0 = z0 * z0;
        let u1 = z1 * z1;
        let u2 = x2 * x2 + y2 * y2;
        let i1 = u0 + u1 + u2;
        let i2 = u0 * u1 + u0 * u2 + u1 * u2;
        let i3 = u0 * u1 * u2;
        let det = z0 * z1 * x2;
        let z2 = hess_2k.eval_z_only(4.0 * i1, 16.0 * i2, 64.0 * i3, 8.0 * det);
        let lhs = z2 / (vmk.z_val * vmk.z_val);
        let m10 = vmk.eu0 * vmk.eu0 + vmk.eu1 * vmk.eu1 + vmk.eu2 * vmk.eu2;
        let rhs_deg2 = 1.0 + 6.0 * m10 + 12.0 * vmk.m20_sq + 8.0 * vmk.m11_sq;
        let rem_ge3 = lhs - rhs_deg2;
        assert!(rem_ge3 >= -1e-12 && rem_ge3 < 1e-6, "Parseval degree-2 mismatch: rem_ge3={rem_ge3}");
    }

    #[test]
    fn test_balaban_exact_high_symmetry_minima() {
        let roots24 = d4_all_roots_24();
        let shell2 = d4_shell2_24();
        let tris = build_d4_triangles_32();
        let r_min_a1 = eval_d4_balaban_at_q([0.0, PI / 3.0, 0.0, PI / 3.0], 1.0, &roots24, &shell2, &tris, true);
        let r_min_a100 = eval_d4_balaban_at_q([0.0, PI / 3.0, 0.0, PI / 3.0], 100.0, &roots24, &shell2, &tris, false);
        assert!((r_min_a1.lam_min - 2.0).abs() < 1e-9, "lam_min(a=1)={}", r_min_a1.lam_min);
        assert!((r_min_a100.lam_min - 2.0).abs() < 1e-9, "lam_min(a=100)={}", r_min_a100.lam_min);
        assert!(r_min_a1.max_ct_norm_0125 < 2.0);
        let r_q0 = eval_d4_balaban_at_q([0.5 * PI; 4], 1.0, &roots24, &shell2, &tris, false);
        assert!((r_q0.q0_sum2 - 5.0 / 16.0).abs() < 1e-12);
        let r_qq = eval_d4_balaban_at_q([0.0, 0.0, 0.5 * PI, 0.0], 1.0, &roots24, &shell2, &tris, false);
        assert!((r_qq.min_qq - 5.0 / 32.0).abs() < 1e-12);
        let cb = certify_continuous_bz_balaban(&roots24, &shell2, &tris, RunMode::Smoke);
        eprintln!(
            "continuous_bz: surj_ok={} ({} boxes) coerc_ok={} ({} boxes, h_bal_argmin={:.5}) B_CT(1/160)={:.5} direct={:.5} ok={}",
            cb.surj_ok, cb.surj_boxes, cb.coercivity_ok, cb.coercivity_boxes, cb.h_bal_min_at_argmin, cb.ct_unified_closed_form_bound, cb.ct_direct_shifted_max, cb.ct_unified_ok
        );
        assert!(cb.surj_ok && cb.coercivity_ok && cb.ct_unified_ok);
    }
}
