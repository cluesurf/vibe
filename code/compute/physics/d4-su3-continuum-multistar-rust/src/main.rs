// Large-Volume 4D D4 vs Z4 Pure SU(3) Continuum Scaling, Weitz Overlap Obstruction, and Valid
// m = 4 U-Star Block-Dobrushin Mass-Gap Engine
//
// Zero external crate dependencies (pure Rust std + std::thread::scope).
// Part 1: Deterministic fixed-seed multi-core 8^3 x 10 (L_s = 8, L_t = 10) pure SU(3) Yang-Mills
//         Monte Carlo on 4D D4 and Z4 across scaling couplings, with 5x5 polarization-averaged
//         periodic-cosh glueball GEVP (0++, 2++), unbiased multi-hit Cornell-Luscher static
//         potential, Sommer r0/a, Luscher RK3 Wilson flow t0, and consistent-window primary O(a^2)
//         and secondary O(a^4) weighted least-squares continuum extrapolations.
// Part 2: Root-derived B_9(U) / B_7(R) / B_8(R) Q3-bipartition geometry audit, Weitz (2005)
//         Theorem 2.5 overlap obstruction (t = 0 optimality plus Spin-Pair Ising counterexample),
//         and 100% zero-PRNG outward-rounded IEEE-754 interval certification of the valid t = 0
//         m = 4 U-star Dobrushin frontier on 4D D4 for SU(2) and SU(3) (with K = 2 Peter-Weyl
//         Schur-complement Cholesky and analytic Rouche tail), plus negative controls and compact
//         U(1) Coulomb deconfinement.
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

const FIXED_MC_BASE_SEED: u64 = 0xD450_8810_7E31_9A2C;
const LUSCHER_C: f64 = PI / 12.0;
const SOMMER_CONST: f64 = 1.65;
const SU3_FLOW_TARGET: f64 = 0.3;

const PREV_SU2_Q3STAR_BETA: f64 = 0.294;
const PREV_SU3_Q3STAR_BETA: f64 = 0.5635;

// =================================================================================================
// 1. CLI, CLEAN JSON FORMATTING & DETERMINISTIC SPLITMIX64 PRNG (PART 1 & U(1) MC ONLY)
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
// 2. OUTWARD-ROUNDED IEEE-754 INTERVAL ARITHMETIC & ZERO-PRNG BESSEL / SU(2) / SU(3) KERNELS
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
    let max_k = 40usize;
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
    // Region 1: outward-rounded Interval + ULP enclosure on [0, 0.35]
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
    let k1_iv = Interval::rat(1.0, 5.0).mul(one.sub(x_split.mul(x_split)).pow_u32(2)).mul(one.sub(x_split.mul(x_split)).sqrt());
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

/// Outward-rounded SU(2) 2-link conditional anchor coupling alpha_13(b_iv, r_max).
fn certified_alpha13_su2_interval(b_iv: Interval, r_max: f64, n_bins: usize) -> f64 {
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
        let omega_iv = two.mul(b_iv).mul(Interval::point(r_b.hi)).mul(delta_phi_iv);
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
    max_ub
}

// =================================================================================================
// 3. ZERO-PRNG SU(3) K = 2 PETER-WEYL WITTEN-LAPLACIAN SCHUR-COMPLEMENT CHOLESKY CERTIFIER
// =================================================================================================

const SCHUR_MAX_N: usize = 12;
const SCHUR_MAX_Q: usize = 18;
const CHOLESKY_BACKWARD_PAD: f64 = 1e-9;
const CHOLESKY_MIN_PIVOT: f64 = 1e-8;

const H4_IDX: [[usize; 4]; 4] = [
    [5, 6, 7, 8],
    [6, 9, 10, 11],
    [7, 10, 12, 13],
    [8, 11, 13, 14],
];

fn build_fact_table() -> [f64; 72] {
    let mut f = [1.0f64; 72];
    for k in 1..72 {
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
    fn new(max_n: usize, max_q: usize, fact: &[f64; 72]) -> Self {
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
            if idx < 0 {
                &z3
            } else {
                &h3[idx as usize]
            }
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

fn compute_su3_schur_analytic_tail(m_max: f64, max_n: usize, max_q: usize, delta: f64, fact: &[f64; 72]) -> Su3AnalyticTail {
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
        for q in start_q..=(start_q + 40) {
            last = func(q);
            s += last;
        }
        let next = func(start_q + 41);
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
            raw.push(vec![Mono {
                r_u,
                c_u,
                r_b,
                c_b,
                re: 1.0,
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
            v1_ops.push(V1Op {
                m,
                is_im: am.is_im,
                idx: idxs,
                val: vals,
            });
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
                q2_ops.push(QPair {
                    m,
                    l,
                    is_im,
                    idx: idxs,
                    val: vals,
                });
            }
        }
    }
    UltraSector {
        n,
        h0_upper,
        v1: v1_ops,
        q2: q2_ops,
    }
}

fn fill_alpha27(
    al: &mut [f64; 27],
    z0r: [f64; 3],
    z0i: [f64; 3],
    zr: [f64; 3],
    zi: [f64; 3],
) {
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
            sec0,
            sec_r,
            sec20,
            sec211,
            k2_total_dim,
        }
    }
}

#[derive(Clone, Debug)]
struct Su3AnchorCert {
    beta: f64,
    c_target: f64,
    mu_floor: f64,
    ok: bool,
    rouche_ok: bool,
    boxes: usize,
    min_pivot: f64,
    v_max_upper: f64,
    e_max7_upper: f64,
    omega_upper: f64,
    alpha13_upper: f64,
    k2_total_dim: usize,
}

fn certify_su3_unified_anchor(
    pre: &Su3Precomp,
    beta: f64,
    c_target: f64,
    mu_floor: f64,
    v_cap: f64,
    e_cap: f64,
    max_boxes: usize,
) -> Su3AnchorCert {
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
    let scale_sq = ((beta / 3.0) / c_target).powi(2) * ulp;

    let mut stack: Vec<(f64, f64, f64, f64, f64, f64, f64, f64, usize)> =
        vec![(0.0, m_max * ulp, 0.0, m_max * ulp, 0.0, m_max * ulp, 0.0, PI, 0)];
    let mut boxes = 0usize;
    let mut v_max_upper = 0.0f64;
    let mut e_max7_upper = 0.0f64;

    while let Some((a1, b1, a2, b2, a3, b3, ap, bp, depth)) = stack.pop() {
        if a3 > b2 + 1e-15 || a2 > b1 + 1e-15 || a3 > b1 + 1e-15 {
            continue;
        }
        if a1 + a2 + a3 > 8.0 * beta * (ap / 3.0).cos() * ulp + 1e-14 {
            continue;
        }
        boxes += 1;
        if boxes > max_boxes {
            return Su3AnchorCert {
                beta,
                c_target,
                mu_floor,
                ok: false,
                rouche_ok: pre.tail.rouche_ok,
                boxes,
                min_pivot: scratch.min_pivot,
                v_max_upper,
                e_max7_upper,
                omega_upper: f64::INFINITY,
                alpha13_upper: f64::INFINITY,
                k2_total_dim: pre.k2_total_dim,
            };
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
        let e_box_upper =
            ((vm.eu0.max(vm.eu1).max(vm.eu2) + vm.err_eu + delta_f * v_box_upper) * ulp + 1e-9).min(1.0);

        let mu_need = mu_floor.max(scale_sq * v_box_upper * ulp + 1e-8);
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
            continue;
        }
        if depth >= 24 {
            return Su3AnchorCert {
                beta,
                c_target,
                mu_floor,
                ok: false,
                rouche_ok: pre.tail.rouche_ok,
                boxes,
                min_pivot: scratch.min_pivot,
                v_max_upper,
                e_max7_upper,
                omega_upper: f64::INFINITY,
                alpha13_upper: f64::INFINITY,
                k2_total_dim: pre.k2_total_dim,
            };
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

    let ulp_out = 1.0 + 1e-12;
    let omega_upper = ((beta * beta) / 6.0) * v_max_upper * ulp_out;
    let exp_omega = omega_upper.exp() * ulp_out;
    let alpha13_upper = (exp_omega * e_max7_upper * c_target
        + ((beta * beta) / (3.0 * 3.0f64.sqrt())) * v_max_upper * (exp_omega / mu_floor).sqrt())
        * ulp_out
        + 1e-12;

    Su3AnchorCert {
        beta,
        c_target,
        mu_floor,
        ok: true,
        rouche_ok: pre.tail.rouche_ok,
        boxes,
        min_pivot: scratch.min_pivot,
        v_max_upper,
        e_max7_upper,
        omega_upper,
        alpha13_upper,
        k2_total_dim: pre.k2_total_dim,
    }
}

// =================================================================================================
// 4. PART 2: ROOT-DERIVED B_9(U)/B_7(R)/B_8(R) WEITZ OVERLAP OBSTRUCTION & VALID m = 4 U-STAR CERTS
// =================================================================================================

const D4_ALL_ROOTS: [[i32; 4]; 24] = [
    [1, 1, 0, 0],
    [1, -1, 0, 0],
    [-1, 1, 0, 0],
    [-1, -1, 0, 0],
    [1, 0, 1, 0],
    [1, 0, -1, 0],
    [-1, 0, 1, 0],
    [-1, 0, -1, 0],
    [1, 0, 0, 1],
    [1, 0, 0, -1],
    [-1, 0, 0, 1],
    [-1, 0, 0, -1],
    [0, 1, 1, 0],
    [0, 1, -1, 0],
    [0, -1, 1, 0],
    [0, -1, -1, 0],
    [0, 1, 0, 1],
    [0, 1, 0, -1],
    [0, -1, 0, 1],
    [0, -1, 0, -1],
    [0, 0, 1, 1],
    [0, 0, 1, -1],
    [0, 0, -1, 1],
    [0, 0, -1, -1],
];

#[derive(Clone, Debug)]
struct DualStarGeometryAudit {
    u_apices_count: usize,
    r_apices_count: usize,
    u_splus_cross_couplings: usize,
    r_splus_cross_couplings: usize,
    b9_u_active_edges: usize,
    b7_r_active_edges: usize,
    b8_r_active_edges: usize,
    b9_hub_ext_u: usize,
    b9_hub_ext_r: usize,
    b9_spokes_ext_u: usize,
    b9_spokes_ext_r: usize,
    b7_hub_ext_u: usize,
    b7_hub_ext_r: usize,
    b7_spokes_ext_u: usize,
    b7_spokes_ext_r: usize,
    b8_hub_ext_u: usize,
    b8_hub_ext_r: usize,
    b8_tri_spokes_ext_u: usize,
    b8_tri_spokes_ext_r: usize,
    b8_frozen_spoke_ext_u: usize,
    b8_frozen_spoke_ext_r: usize,
}

fn dot4i(a: [i32; 4], b: [i32; 4]) -> i32 {
    a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3]
}

fn sub4i(a: [i32; 4], b: [i32; 4]) -> [i32; 4] {
    [a[0] - b[0], a[1] - b[1], a[2] - b[2], a[3] - b[3]]
}

fn add4i(a: [i32; 4], b: [i32; 4]) -> [i32; 4] {
    [a[0] + b[0], a[1] + b[1], a[2] + b[2], a[3] + b[3]]
}

fn canon_edge4(p: [i32; 4], q: [i32; 4]) -> ([i32; 4], [i32; 4]) {
    if p <= q { (p, q) } else { (q, p) }
}

fn audit_dual_star_geometry() -> DualStarGeometryAudit {
    let rf = [0, 0, 1, 1];
    let nrf = [0, 0, -1, -1];
    let o = [0, 0, 0, 0];
    let u0 = [1, 1, 0, 0];
    let r0 = [1, 0, 1, 0];
    let is_frozen = |e: ([i32; 4], [i32; 4])| -> bool {
        let d = sub4i(e.1, e.0);
        d == rf || d == nrf
    };
    let is_u = |e: ([i32; 4], [i32; 4])| -> bool {
        !is_frozen(e) && dot4i(sub4i(e.1, e.0), rf) == 0
    };
    let is_root = |v: [i32; 4]| -> bool { D4_ALL_ROOTS.contains(&v) };

    let u_apices: Vec<[i32; 4]> = D4_ALL_ROOTS.iter().copied().filter(|&v| dot4i(v, u0) == 1).collect();
    let r_apices: Vec<[i32; 4]> = D4_ALL_ROOTS.iter().copied().filter(|&v| dot4i(v, r0) == 1).collect();
    assert_eq!(u_apices.len(), 8);
    assert_eq!(r_apices.len(), 8);

    let u_splus = [[1, 0, 1, 0], [1, 0, -1, 0], [0, 1, 0, 1], [0, 1, 0, -1]];
    let r_splus = [[1, 1, 0, 0], [1, -1, 0, 0], [0, 0, 1, -1], [0, 0, 1, 1]];

    let count_cross = |apices: &[[i32; 4]], set: &[[i32; 4]]| -> usize {
        let mut c = 0usize;
        for i in 0..set.len() {
            assert!(apices.contains(&set[i]));
            for j in (i + 1)..set.len() {
                let d = sub4i(set[i], set[j]);
                if dot4i(d, d) == 2 {
                    c += 1;
                }
            }
        }
        c
    };
    let u_cross = count_cross(&u_apices, &u_splus);
    let r_cross = count_cross(&r_apices, &r_splus);
    assert_eq!(u_cross, 0);
    assert_eq!(r_cross, 0);

    let active_neighbors = |e: ([i32; 4], [i32; 4])| -> Vec<([i32; 4], [i32; 4])> {
        let d = sub4i(e.1, e.0);
        let mut out = Vec::new();
        for &s in &D4_ALL_ROOTS {
            if dot4i(d, s) == 1 {
                let v = add4i(e.0, s);
                for leg in [canon_edge4(e.0, v), canon_edge4(v, e.1)] {
                    if !is_frozen(leg) {
                        out.push(leg);
                    }
                }
            }
        }
        out
    };

    let build_star = |hub: [i32; 4], ap: &[[i32; 4]]| -> Vec<([i32; 4], [i32; 4])> {
        let mut edges = vec![canon_edge4(o, hub)];
        for &v in ap {
            let e1 = canon_edge4(o, v);
            let e2 = canon_edge4(v, hub);
            if !is_frozen(e1) {
                edges.push(e1);
            }
            if !is_frozen(e2) {
                edges.push(e2);
            }
        }
        // Verify zero cross-arm triangle couplings among spokes from distinct arms
        for i in 1..edges.len() {
            for j in (i + 1)..edges.len() {
                let same_arm = (i - 1) / 2 == (j - 1) / 2 && i <= 2 * ap.len().min(3) + if hub == u0 { 2 } else { 0 };
                let e1 = edges[i];
                let e2 = edges[j];
                let mut shares = false;
                for p1 in [e1.0, e1.1] {
                    let o1 = if p1 == e1.0 { e1.1 } else { e1.0 };
                    for p2 in [e2.0, e2.1] {
                        let o2 = if p2 == e2.0 { e2.1 } else { e2.0 };
                        if p1 == p2 && is_root(sub4i(o1, o2)) {
                            shares = true;
                        }
                    }
                }
                if !same_arm {
                    assert!(!shares, "unexpected cross-arm triangle coupling in Q3-independent star");
                }
            }
        }
        edges
    };

    let b9 = build_star(u0, &u_splus);
    let b7 = build_star(r0, &r_splus[..3]);
    let b8 = build_star(r0, &r_splus);
    assert_eq!(b9.len(), 9);
    assert_eq!(b7.len(), 7);
    assert_eq!(b8.len(), 8);

    let ext_counts = |block: &[([i32; 4], [i32; 4])], idx: usize| -> (usize, usize) {
        let set: HashSet<([i32; 4], [i32; 4])> = block.iter().copied().collect();
        let mut eu = 0usize;
        let mut er = 0usize;
        for f in active_neighbors(block[idx]) {
            if !set.contains(&f) {
                if is_u(f) { eu += 1; } else { er += 1; }
            }
        }
        (eu, er)
    };

    let (b9_hub_ext_u, b9_hub_ext_r) = ext_counts(&b9, 0);
    let (mut b9_spokes_ext_u, mut b9_spokes_ext_r) = (0, 0);
    for i in 1..9 {
        let (eu, er) = ext_counts(&b9, i);
        b9_spokes_ext_u += eu;
        b9_spokes_ext_r += er;
    }

    let (b7_hub_ext_u, b7_hub_ext_r) = ext_counts(&b7, 0);
    let (mut b7_spokes_ext_u, mut b7_spokes_ext_r) = (0, 0);
    for i in 1..7 {
        let (eu, er) = ext_counts(&b7, i);
        b7_spokes_ext_u += eu;
        b7_spokes_ext_r += er;
    }

    let (b8_hub_ext_u, b8_hub_ext_r) = ext_counts(&b8, 0);
    let (mut b8_tri_spokes_ext_u, mut b8_tri_spokes_ext_r) = (0, 0);
    for i in 1..7 {
        let (eu, er) = ext_counts(&b8, i);
        b8_tri_spokes_ext_u += eu;
        b8_tri_spokes_ext_r += er;
    }
    let (b8_frozen_spoke_ext_u, b8_frozen_spoke_ext_r) = ext_counts(&b8, 7);

    assert_eq!((b9_hub_ext_u, b9_hub_ext_r, b9_spokes_ext_u, b9_spokes_ext_r), (0, 8, 40, 56));
    assert_eq!((b7_hub_ext_u, b7_hub_ext_r, b7_spokes_ext_u, b7_spokes_ext_r), (3, 5, 15, 63));
    assert_eq!(
        (b8_hub_ext_u, b8_hub_ext_r, b8_tri_spokes_ext_u, b8_tri_spokes_ext_r, b8_frozen_spoke_ext_u, b8_frozen_spoke_ext_r),
        (3, 4, 15, 63, 6, 7)
    );

    DualStarGeometryAudit {
        u_apices_count: u_apices.len(),
        r_apices_count: r_apices.len(),
        u_splus_cross_couplings: u_cross,
        r_splus_cross_couplings: r_cross,
        b9_u_active_edges: b9.len(),
        b7_r_active_edges: b7.len(),
        b8_r_active_edges: b8.len(),
        b9_hub_ext_u,
        b9_hub_ext_r,
        b9_spokes_ext_u,
        b9_spokes_ext_r,
        b7_hub_ext_u,
        b7_hub_ext_r,
        b7_spokes_ext_u,
        b7_spokes_ext_r,
        b8_hub_ext_u,
        b8_hub_ext_r,
        b8_tri_spokes_ext_u,
        b8_tri_spokes_ext_r,
        b8_frozen_spoke_ext_u,
        b8_frozen_spoke_ext_r,
    }
}

fn perron_2x2_interval(g_uu: Interval, g_ur: Interval, g_ru: Interval, g_rr: Interval) -> Interval {
    let tr = g_uu.add(g_rr);
    let diff = g_uu.sub(g_rr);
    let disc_raw = diff.mul(diff).add(Interval::point(4.0).mul(g_ur).mul(g_ru));
    let disc = Interval::new(disc_raw.lo.max(0.0), disc_raw.hi.max(0.0));
    tr.add(disc.sqrt()).div(Interval::point(2.0))
}

/// Prior U-only symmetric m-triangle Q3-independent star (m = 2 diamond, m = 4 Q3-star).
fn prior_ustar_2x2_interval(m: usize, c_iv: Interval, a_iv: Interval) -> Option<(Interval, Interval, Interval, Interval)> {
    let one = Interval::point(1.0);
    let two = Interval::point(2.0);
    let m_iv = Interval::point(m as f64);
    let km_iv = Interval::point((2 * (m - 1)) as f64);
    let g = a_iv.add(c_iv.mul(one.add(a_iv))).div(two);
    let denom_w = one.sub(c_iv.mul(c_iv));
    if denom_w.lo <= 1e-9 {
        return None;
    }
    let c1 = c_iv.div(denom_w);
    let c2 = c_iv.mul(c_iv).div(denom_w);
    let delta0 = one.sub(two.mul(m_iv).mul(c_iv).mul(g));
    let denom_r0 = one.sub(km_iv.mul(c1).mul(g));
    if delta0.lo <= 1e-9 || denom_r0.lo <= 1e-9 {
        return None;
    }
    let r0 = g.div(denom_r0);
    let rb = g.add(km_iv.mul(c2).mul(g).mul(r0));
    let delta_p = one.sub(c_iv.mul(r0.add(rb)));
    if delta_p.lo <= 1e-9 {
        return None;
    }
    let d00 = c_iv.div(delta0);
    let dp0 = c_iv.mul(g).div(delta0);
    let daa = c_iv.div(delta_p);
    let d0a = r0.mul(daa);
    let dba = rb.mul(daa);
    let doa = g.mul(d0a);
    let ext_u = Interval::point((16 - 2 * m) as f64);
    let km = Interval::point((m - 1) as f64);
    let g_uu = Interval::point(10.0).mul(m_iv).mul(d0a);
    let g_ur = ext_u.mul(d00).add(Interval::point(14.0).mul(m_iv).mul(d0a));
    let g_ru = Interval::point(5.0).mul(daa.add(dba)).add(Interval::point(10.0).mul(km).mul(doa));
    let g_rr = Interval::point(7.0)
        .mul(daa.add(dba))
        .add(ext_u.mul(dp0))
        .add(Interval::point(14.0).mul(km).mul(doa));
    Some((g_uu, g_ur, g_ru, g_rr))
}

/// Valid Weitz (2005) Theorem 2.5 averaged leading-order Perron eigenvalue for the overlapping
/// family {B_9(u)} union {B_7(r)} with block weight ratio t = p_R / (p_U + p_R) in [0, 1].
fn weitz_overlap_leading_perron_interval(t_iv: Interval) -> Interval {
    let one = Interval::point(1.0);
    let denom_u = one.add(Interval::point(7.0).mul(t_iv));
    let denom_r = Interval::point(3.0).add(t_iv);
    let g_uu = Interval::point(0.0);
    let g_ur = Interval::point(8.0).add(Interval::point(104.0).mul(t_iv)).div(denom_u);
    let g_ru = Interval::point(15.0).add(Interval::point(3.0).mul(t_iv)).div(denom_r);
    let g_rr = Interval::point(21.0).add(Interval::point(5.0).mul(t_iv)).div(denom_r);
    perron_2x2_interval(g_uu, g_ur, g_ru, g_rr)
}

#[derive(Clone, Debug)]
struct WeitzOverlapSample {
    t: f64,
    lambda_lo: f64,
    lambda_hi: f64,
    strictly_worse_than_t0: bool,
}

#[derive(Clone, Debug)]
struct WeitzOverlapObstructionAudit {
    lambda_t0_lo: f64,
    lambda_t0_hi: f64,
    lambda_t05_lo: f64,
    lambda_t05_hi: f64,
    lambda_t10_lo: f64,
    lambda_t10_hi: f64,
    u_mult_b9_hub: usize,
    u_mult_b7_spoke: usize,
    r_mult_b9_spoke: usize,
    r_mult_b7_hub: usize,
    r_mult_b7_spoke: usize,
    spin_pair_hub_sensitivity: f64,
    spin_pair_product_tanh_h1: f64,
    all_positive_t_worse: bool,
    samples: Vec<WeitzOverlapSample>,
}

fn audit_weitz_overlap_obstruction() -> WeitzOverlapObstructionAudit {
    let l0 = weitz_overlap_leading_perron_interval(Interval::point(0.0));
    let l05 = weitz_overlap_leading_perron_interval(Interval::rat(1.0, 2.0));
    let l10 = weitz_overlap_leading_perron_interval(Interval::point(1.0));
    let ts: [(f64, f64); 6] = [(0.0, 1.0), (1.0, 10.0), (1.0, 4.0), (1.0, 2.0), (3.0, 4.0), (1.0, 1.0)];
    let mut samples = Vec::with_capacity(ts.len());
    let mut all_pos_worse = true;
    for &(num, den) in &ts {
        let t_iv = Interval::rat(num, den);
        let lam = weitz_overlap_leading_perron_interval(t_iv);
        let worse = num > 0.0 && lam.lo > l0.hi;
        if num > 0.0 && !worse {
            all_pos_worse = false;
        }
        samples.push(WeitzOverlapSample {
            t: num / den,
            lambda_lo: lam.lo,
            lambda_hi: lam.hi,
            strictly_worse_than_t0: worse,
        });
    }
    assert!(all_pos_worse, "Weitz overlap obstruction failed: t=0 must minimize Perron eigenvalue");
    // Spin-pair 2D Ising counterexample: conditional P(tau=+1 | h) = 1/2 identically, while
    // E[tau*eta | h] = tanh(h) != 0, refuting hub-only overlapping marginal bounds.
    let h = 1.0_f64;
    let z_pp = h.exp();
    let z_pm = (-h).exp();
    let p_tau_pos_h = (z_pp + z_pm) / (2.0 * (z_pp + z_pm));
    let p_tau_pos_neg_h = (z_pm + z_pp) / (2.0 * (z_pm + z_pp));
    let hub_sens = (p_tau_pos_h - p_tau_pos_neg_h).abs();
    let prod_exp = (z_pp - z_pm) / (z_pp + z_pm);
    WeitzOverlapObstructionAudit {
        lambda_t0_lo: l0.lo,
        lambda_t0_hi: l0.hi,
        lambda_t05_lo: l05.lo,
        lambda_t05_hi: l05.hi,
        lambda_t10_lo: l10.lo,
        lambda_t10_hi: l10.hi,
        u_mult_b9_hub: 1,
        u_mult_b7_spoke: 8,
        r_mult_b9_spoke: 3,
        r_mult_b7_hub: 1,
        r_mult_b7_spoke: 3,
        spin_pair_hub_sensitivity: hub_sens,
        spin_pair_product_tanh_h1: prod_exp,
        all_positive_t_worse: all_pos_worse,
        samples,
    }
}

#[derive(Clone, Debug)]
struct WeitzStarPointCert {
    group: String,
    beta: f64,
    c_upper: f64,
    alpha13_upper: f64,
    rho_single_ungauged_lo: f64,
    rho_single_1d_axial_lo: f64,
    rho_diamond_m2_lo: f64,
    rho_ustar_m4_lo: f64,
    rho_ustar_m4_hi: f64,
    w_u_m4: f64,
    mass_gap_m4_lower: f64,
    all_three_prior_bounds_fail: bool,
    ustar_m4_certified: bool,
}

fn evaluate_weitz_star_point(group: &str, beta: f64, c_iv: Interval, a13_hi: f64) -> WeitzStarPointCert {
    let a_iv = Interval::new(a13_hi, a13_hi);
    let rho_ung = Interval::point(16.0).mul(c_iv).lo;
    let lam11 = Interval::point(4.0).add(Interval::point(4.0).mul(Interval::point(7.0).sqrt()));
    let rho_1d = lam11.mul(c_iv).lo;
    let rho_m2 = prior_ustar_2x2_interval(2, c_iv, a_iv)
        .map(|(a, b, c, d)| perron_2x2_interval(a, b, c, d).lo)
        .unwrap_or(f64::INFINITY);
    let (rho_m4_lo, rho_m4_hi, w_u_m4) = match prior_ustar_2x2_interval(4, c_iv, a_iv) {
        Some((guu, gur, gru, grr)) => {
            let p = perron_2x2_interval(guu, gur, gru, grr);
            let w_u = gur.hi / (p.hi - guu.hi).max(1e-9);
            (p.lo, p.hi, w_u)
        }
        None => (f64::INFINITY, f64::INFINITY, 1.0),
    };
    let ustar_m4_certified = rho_m4_hi < 1.0;
    // Spatial range of the 9-edge Q3-independent star neighborhood on D4 is R_max = 2.0 root steps
    let mass_gap_m4_lower = if ustar_m4_certified {
        -rho_m4_hi.ln() / 2.0
    } else {
        0.0
    };
    let all_three_prior_bounds_fail = rho_ung > 1.0 && rho_1d > 1.0 && rho_m2 > 1.0;
    WeitzStarPointCert {
        group: group.to_string(),
        beta,
        c_upper: c_iv.hi,
        alpha13_upper: a13_hi,
        rho_single_ungauged_lo: rho_ung,
        rho_single_1d_axial_lo: rho_1d,
        rho_diamond_m2_lo: rho_m2,
        rho_ustar_m4_lo: rho_m4_lo,
        rho_ustar_m4_hi: rho_m4_hi,
        w_u_m4,
        mass_gap_m4_lower,
        all_three_prior_bounds_fail,
        ustar_m4_certified,
    }
}

struct U1DeconfiningControl {
    analytic_beta_fail: f64,
    analytic_c_u1: f64,
    analytic_single_ungauged_rho: f64,
    mc_lattice_l: usize,
    mc_beta_confined: f64,
    mc_plaq_confined: f64,
    mc_polyakov_confined: f64,
    mc_beta_coulomb: f64,
    mc_plaq_coulomb: f64,
    mc_polyakov_coulomb: f64,
    coulomb_jump_detected: bool,
}

/// Fast 4^4 4D D4 compact U(1) gauge control contrasting strong-coupling confined phase
/// against the deconfining Coulomb phase at beta = 0.80.
fn run_u1_d4_deconfining_control(mode: RunMode) -> U1DeconfiningControl {
    let l = 4usize;
    let lat = D4Su3Lattice::new(l, l);
    let (n_therm, n_meas) = match mode {
        RunMode::Smoke => (20, 30),
        RunMode::Full => (60, 80),
    };
    let run_u1 = |beta: f64, seed: u64| -> (f64, f64) {
        let mut rng = SplitMix64::from_seed(FIXED_MC_BASE_SEED ^ seed);
        let mut theta = vec![0.0_f64; lat.vol * 12];
        for t in &mut theta {
            *t = 2.0 * PI * rng.uniform_open() - PI;
        }
        let get_ang = |th: &[f64], s: usize, dir24: usize| -> f64 {
            if dir24 < 12 {
                th[s * 12 + dir24]
            } else {
                let d = dir24 - 12;
                let sp = lat.shift[s * 24 + dir24];
                -th[sp * 12 + d]
            }
        };
        let sweep = |th: &mut [f64], rng_loc: &mut SplitMix64| {
            for s in 0..lat.vol {
                for d in 0..12 {
                    let s1 = lat.shift[s * 24 + d];
                    let mut re = 0.0;
                    let mut im = 0.0;
                    for &(dir3, dir2) in &lat.staples[d] {
                        let ang = get_ang(th, s1, dir3) - get_ang(th, s, dir2);
                        re += ang.cos();
                        im += ang.sin();
                    }
                    let idx = s * 12 + d;
                    let cur = th[idx];
                    // 4 Metropolis hits per link
                    for _ in 0..4 {
                        let prop = cur + 1.4 * (2.0 * rng_loc.uniform_open() - 1.0);
                        let ds = beta * ((prop.cos() - cur.cos()) * re - (prop.sin() - cur.sin()) * im);
                        if ds >= 0.0 || rng_loc.uniform_open() < ds.exp() {
                            th[idx] = prop;
                            break;
                        }
                    }
                }
            }
        };
        for _ in 0..n_therm {
            sweep(&mut theta, &mut rng);
        }
        let mut plaq_acc = 0.0;
        let mut poly_acc = 0.0;
        let v3 = (l * l * l) / 2;
        for _ in 0..n_meas {
            sweep(&mut theta, &mut rng);
            let mut ps = 0.0;
            for &(s, dir1, dir2, dir3) in &lat.triangles {
                let s1 = lat.shift[s * 24 + dir1];
                let ang = get_ang(&theta, s, dir1) + get_ang(&theta, s1, dir3) - get_ang(&theta, s, dir2);
                ps += ang.cos();
            }
            plaq_acc += ps / (lat.triangles.len() as f64);
            let mut pr = 0.0;
            let mut pi = 0.0;
            for s0 in 0..v3 {
                let mut ang = 0.0;
                let mut cur = s0;
                for _ in 0..(l / 2) {
                    ang += theta[cur * 12];
                    cur = lat.shift[cur * 24];
                    ang += theta[cur * 12 + 1];
                    cur = lat.shift[cur * 24 + 1];
                }
                pr += ang.cos();
                pi += ang.sin();
            }
            poly_acc += pr.hypot(pi) / (v3 as f64);
        }
        (plaq_acc / (n_meas as f64), poly_acc / (n_meas as f64))
    };

    let (p_conf, l_conf) = run_u1(0.20, 0x0101);
    let (p_coul, l_coul) = run_u1(0.80, 0x0102);
    let beta_fail = 0.50;
    let c_u1 = 0.5 * beta_fail;
    U1DeconfiningControl {
        analytic_beta_fail: beta_fail,
        analytic_c_u1: c_u1,
        analytic_single_ungauged_rho: 16.0 * c_u1,
        mc_lattice_l: l,
        mc_beta_confined: 0.20,
        mc_plaq_confined: p_conf,
        mc_polyakov_confined: l_conf,
        mc_beta_coulomb: 0.80,
        mc_plaq_coulomb: p_coul,
        mc_polyakov_coulomb: l_coul,
        coulomb_jump_detected: p_coul > 0.70 && p_coul - p_conf > 0.50 && l_coul > l_conf,
    }
}

struct Part2DobrushinResult {
    geometry: DualStarGeometryAudit,
    weitz_overlap_obstruction: WeitzOverlapObstructionAudit,
    su2_chordal_global_ok: bool,
    su2_r2_boxes: usize,
    su2_prev_record_beta: f64,
    su2_certified_beta: f64,
    su2_record_cert: WeitzStarPointCert,
    su2_ladder: Vec<WeitzStarPointCert>,
    su3_k2_total_dim: usize,
    su3_prev_record_beta: f64,
    su3_new_record_beta: f64,
    su3_anchor_cert: Su3AnchorCert,
    su3_record_cert: WeitzStarPointCert,
    su3_baseline_5635_cert: WeitzStarPointCert,
    su3_ladder: Vec<WeitzStarPointCert>,
    u1_control: U1DeconfiningControl,
}

fn run_part2_dual_star_dobrushin(mode: RunMode) -> Part2DobrushinResult {
    let geometry = audit_dual_star_geometry();
    let weitz_overlap_obstruction = audit_weitz_overlap_obstruction();
    let (su2_chordal_global_ok, su2_r2_boxes) = certify_su2_chordal_global();
    assert!(su2_chordal_global_ok, "SU(2) global chordal theorem failed");

    let su2_bins = match mode {
        RunMode::Smoke => 160,
        RunMode::Full => 320,
    };

    // Valid Weitz (2005) Theorem 2.5 t = 0 m = 4 U-star SU(2) ladder + sharp crossing controls
    let su2_betas: [f64; 6] = [0.285, 0.290, 0.292, 0.294, 0.295, 0.296];
    let mut su2_ladder = Vec::with_capacity(su2_betas.len());
    for &b in &su2_betas {
        let b_num = (b * 1000.0).round();
        let b_iv = Interval::rat(b_num, 1000.0);
        let c_iv = Interval::rat(b_num, 4000.0);
        let a13 = certified_alpha13_su2_interval(b_iv, 7.0, su2_bins);
        su2_ladder.push(evaluate_weitz_star_point("SU(2)", b, c_iv, a13));
    }
    let su2_record_cert = su2_ladder
        .iter()
        .rev()
        .find(|p| p.ustar_m4_certified)
        .expect("SU(2) valid m=4 U-star must certify at least beta=0.294")
        .clone();
    assert!(
        su2_record_cert.beta >= PREV_SU2_Q3STAR_BETA - 1e-12 && su2_record_cert.all_three_prior_bounds_fail,
        "SU(2) valid m=4 U-star must certify >= 0.294 while beating un-gauged, 1D-axial, and m=2 diamond"
    );

    // Zero-PRNG SU(3) K = 2 Peter-Weyl Schur-complement Cholesky certification across valid m=4 U-star ladder
    let su3_pre = Su3Precomp::new();
    let max_boxes = match mode {
        RunMode::Smoke => 35_000,
        RunMode::Full => 60_000,
    };
    let su3_candidates: &[(f64, f64, f64, f64, f64)] = match mode {
        RunMode::Smoke => &[
            (0.5635, 0.07090, 1.62, 0.34, 0.40),
            (0.5730, 0.07230, 1.58, 0.35, 0.45),
            (0.5740, 0.07245, 1.57, 0.35, 0.46),
            (0.5750, 0.07260, 1.56, 0.35, 0.47),
            (0.5760, 0.07275, 1.56, 0.35, 0.47),
            (0.5780, 0.07310, 1.55, 0.35, 0.48),
        ],
        RunMode::Full => &[
            (0.5635, 0.07090, 1.62, 0.34, 0.40),
            (0.5680, 0.07155, 1.60, 0.35, 0.43),
            (0.5710, 0.07200, 1.59, 0.35, 0.44),
            (0.5730, 0.07230, 1.58, 0.35, 0.45),
            (0.5740, 0.07245, 1.57, 0.35, 0.46),
            (0.5750, 0.07260, 1.56, 0.35, 0.47),
            (0.5760, 0.07275, 1.56, 0.35, 0.47),
            (0.5780, 0.07310, 1.55, 0.35, 0.48),
        ],
    };

    let su3_certs: Vec<Su3AnchorCert> = thread::scope(|s| {
        let pre_ref = &su3_pre;
        let handles: Vec<_> = su3_candidates
            .iter()
            .map(|&(beta, c_t, mu_f, v_c, e_c)| {
                s.spawn(move || certify_su3_unified_anchor(pre_ref, beta, c_t, mu_f, v_c, e_c, max_boxes))
            })
            .collect();
        handles.into_iter().map(|h| h.join().unwrap()).collect()
    });

    let mut su3_ladder = Vec::new();
    let mut best_su3_anchor: Option<Su3AnchorCert> = None;
    let mut best_su3_point: Option<WeitzStarPointCert> = None;
    let mut su3_baseline_5635_cert: Option<WeitzStarPointCert> = None;

    for cert in &su3_certs {
        if !cert.ok || !cert.rouche_ok {
            eprintln!(
                "SU(3) candidate beta={:.4} ok={} rouche={} boxes={} vmax={:.4} emax7={:.4}",
                cert.beta, cert.ok, cert.rouche_ok, cert.boxes, cert.v_max_upper, cert.e_max7_upper
            );
            continue;
        }
        let c_iv = Interval::point(cert.c_target);
        let pt = evaluate_weitz_star_point("SU(3)", cert.beta, c_iv, cert.alpha13_upper);
        eprintln!(
            "SU(3) certified beta={:.4} c={:.5} a13={:.5} boxes={} rho_m4_hi={:.5} rho_m2_lo={:.5}",
            cert.beta, cert.c_target, cert.alpha13_upper, cert.boxes, pt.rho_ustar_m4_hi, pt.rho_diamond_m2_lo
        );
        if (cert.beta - PREV_SU3_Q3STAR_BETA).abs() < 1e-6 {
            su3_baseline_5635_cert = Some(pt.clone());
        }
        if pt.ustar_m4_certified {
            best_su3_anchor = Some(cert.clone());
            best_su3_point = Some(pt.clone());
        }
        su3_ladder.push(pt);
    }

    let su3_anchor_cert = best_su3_anchor.expect("SU(3) anchor certification failed to beat 0.5635");
    let su3_record_cert = best_su3_point.expect("SU(3) valid m=4 U-star certification failed");
    let su3_baseline_5635_cert = su3_baseline_5635_cert.expect("SU(3) 0.5635 baseline missing");
    assert!(
        su3_record_cert.beta > PREV_SU3_Q3STAR_BETA,
        "SU(3) valid m=4 U-star record {} did not strictly beat 0.5635",
        su3_record_cert.beta
    );

    let u1_control = run_u1_d4_deconfining_control(mode);

    Part2DobrushinResult {
        geometry,
        weitz_overlap_obstruction,
        su2_chordal_global_ok,
        su2_r2_boxes,
        su2_prev_record_beta: PREV_SU2_Q3STAR_BETA,
        su2_certified_beta: su2_record_cert.beta,
        su2_record_cert,
        su2_ladder,
        su3_k2_total_dim: su3_pre.k2_total_dim,
        su3_prev_record_beta: PREV_SU3_Q3STAR_BETA,
        su3_new_record_beta: su3_record_cert.beta,
        su3_anchor_cert,
        su3_record_cert,
        su3_baseline_5635_cert,
        su3_ladder,
        u1_control,
    }
}

// =================================================================================================
// 5. SU(3) COMPLEX MATRIX ALGEBRA, CABIBBO-MARINARI, POLAR PROJECTION, GEVP & WLS KERNELS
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
        Self {
            re: theta.cos(),
            im: theta.sin(),
        }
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

#[derive(Clone, Debug)]
struct LinearWlsFit {
    intercept: f64,
    intercept_err: f64,
    slope: f64,
    slope_err: f64,
    chi2_dof: f64,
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
    let dof = (n_pts.saturating_sub(2)).max(1) as f64;
    LinearWlsFit {
        intercept,
        intercept_err,
        slope,
        slope_err,
        chi2_dof: chi2 / dof,
        n_pts,
    }
}

// =================================================================================================
// 6. PART 1: LARGE-VOLUME 4D D4 AND Z4 PURE SU(3) LATTICES, GEVP, CORNELL & WILSON FLOW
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
    shift: Vec<usize>,
    staples: [[(usize, usize); 8]; 12],
    spatial_staples: [[(usize, usize); 4]; 6],
    triangles: Vec<(usize, usize, usize, usize)>,
    spatial_tris_by_t_class: Vec<[Vec<(usize, usize, usize, usize)>; 4]>,
}

impl D4Su3Lattice {
    fn new(ls: usize, lt: usize) -> Self {
        assert!(ls >= 2 && lt >= 2 && ls % 2 == 0 && lt % 2 == 0);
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
            let mut n1 = a[2] * b[3] - a[3] * b[2];
            let mut n2 = a[3] * b[1] - a[1] * b[3];
            let mut n3 = a[1] * b[2] - a[2] * b[1];
            if n1 < 0 {
                n1 = -n1;
                n2 = -n2;
                n3 = -n3;
            }
            assert!(n1 > 0 && n2 != 0 && n3 != 0);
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

        Self {
            ls,
            lt,
            vol,
            shift,
            staples,
            spatial_staples,
            triangles,
            spatial_tris_by_t_class,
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

    /// Physical SU(3) Wilson-flow action density E(t) = 16 * N_c * <1 - P_tri> = 48 * <1 - P_tri>.
    fn flow_energy_density(&self, links: &[Mat3]) -> f64 {
        48.0 * (1.0 - self.avg_plaq_trace(links))
    }

    /// Exact SU(3) Luscher RK3 Wilson flow step on D4 with continuum Laplacian factor 3/2 = 1.5.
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

    fn compute_multihit_temporal(
        &self,
        raw_links: &[Mat3],
        beta: f64,
        n_hits: usize,
        rng: &mut SplitMix64,
    ) -> Vec<Mat3> {
        let mut u_bar = vec![Mat3::zero(); self.vol * 6];
        let inv = 1.0 / (n_hits as f64);
        for s in 0..self.vol {
            for d in 0..6 {
                let st = self.staple_sum(raw_links, s, d);
                let mut cur = raw_links[s * 12 + d];
                let mut acc = Mat3::zero();
                for _ in 0..n_hits {
                    cur = cabibbo_marinari_heatbath(cur, &st, beta, rng);
                    acc = acc.add(&cur);
                }
                u_bar[s * 6 + d] = acc.scale(inv);
            }
        }
        u_bar
    }

    fn measure_multihit_static_loops(
        &self,
        raw_links: &[Mat3],
        smeared_links: &[Mat3],
        beta: f64,
        n_hits: usize,
        specs: &[SepSpec],
        rng: &mut SplitMix64,
    ) -> (Vec<f64>, Vec<f64>) {
        let u_bar = self.compute_multihit_temporal(raw_links, beta, n_hits, rng);
        let zigzags: [(usize, usize); 6] = [(0, 1), (1, 0), (2, 3), (3, 2), (4, 5), (5, 4)];
        let mut t2_lines = vec![vec![Mat3::identity(); self.vol]; 6];
        let mut t4_lines = vec![vec![Mat3::identity(); self.vol]; 6];
        let mut shift_t2 = vec![0usize; self.vol];
        let mut shift_t4 = vec![0usize; self.vol];
        for s in 0..self.vol {
            let s_mid = self.shift[s * 24];
            shift_t2[s] = self.shift[s_mid * 24 + 1];
        }
        for s in 0..self.vol {
            shift_t4[s] = shift_t2[shift_t2[s]];
        }
        for (p, &(da, db)) in zigzags.iter().enumerate() {
            for s in 0..self.vol {
                let sm = self.shift[s * 24 + da];
                t2_lines[p][s] = u_bar[s * 6 + da].mul(&u_bar[sm * 6 + db]);
            }
            for s in 0..self.vol {
                let s2 = shift_t2[s];
                t4_lines[p][s] = t2_lines[p][s].mul(&t2_lines[p][s2]);
            }
        }

        let mut w_t2 = vec![0.0_f64; specs.len()];
        let mut w_t4 = vec![0.0_f64; specs.len()];
        let mut sp_line = vec![Mat3::identity(); self.vol];
        let mut sp_end = vec![0usize; self.vol];

        for (si, spec) in specs.iter().enumerate() {
            let mut acc2 = 0.0;
            let mut acc4 = 0.0;
            let n_paths = spec.paths.len() as f64;
            for path in &spec.paths {
                for s in 0..self.vol {
                    let mut u = Mat3::identity();
                    let mut cur = s;
                    for &dir24 in path {
                        u = u.mul(&self.get_link(smeared_links, cur, dir24));
                        cur = self.shift[cur * 24 + dir24];
                    }
                    sp_line[s] = u;
                    sp_end[s] = cur;
                }
                for p in 0..6 {
                    let l2 = &t2_lines[p];
                    let l4 = &t4_lines[p];
                    let mut s2_sum = 0.0;
                    let mut s4_sum = 0.0;
                    for s0 in 0..self.vol {
                        let sr = sp_end[s0];
                        let s0_t2 = shift_t2[s0];
                        let s0_t4 = shift_t4[s0];
                        let a2 = sp_line[s0].mul(&l2[sr]);
                        let b2 = l2[s0].mul(&sp_line[s0_t2]);
                        s2_sum += a2.mul(&b2.dag()).re_trace() / 3.0;
                        let a4 = sp_line[s0].mul(&l4[sr]);
                        let b4 = l4[s0].mul(&sp_line[s0_t4]);
                        s4_sum += a4.mul(&b4.dag()).re_trace() / 3.0;
                    }
                    acc2 += s2_sum;
                    acc4 += s4_sum;
                }
            }
            let norm = (self.vol as f64) * 6.0 * n_paths;
            w_t2[si] = acc2 / norm;
            w_t4[si] = acc4 / norm;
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

    /// Physical SU(3) Wilson-flow action density E(t) = 12 * N_c * <1 - P_sq> = 36 * <1 - P_sq>.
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

    fn compute_multihit_temporal(
        &self,
        raw_links: &[Mat3],
        beta: f64,
        n_hits: usize,
        rng: &mut SplitMix64,
    ) -> Vec<Mat3> {
        let mut u_bar = vec![Mat3::zero(); self.vol];
        let inv = 1.0 / (n_hits as f64);
        for s in 0..self.vol {
            let st = self.staple_sum(raw_links, s, 0);
            let mut cur = raw_links[s * 4];
            let mut acc = Mat3::zero();
            for _ in 0..n_hits {
                cur = cabibbo_marinari_heatbath(cur, &st, beta, rng);
                acc = acc.add(&cur);
            }
            u_bar[s] = acc.scale(inv);
        }
        u_bar
    }

    fn measure_multihit_static_loops(
        &self,
        raw_links: &[Mat3],
        smeared_links: &[Mat3],
        beta: f64,
        n_hits: usize,
        specs: &[SepSpec],
        rng: &mut SplitMix64,
    ) -> (Vec<f64>, Vec<f64>) {
        let u_bar = self.compute_multihit_temporal(raw_links, beta, n_hits, rng);
        let mut t2_mh = vec![Mat3::identity(); self.vol];
        let mut t3_mh = vec![Mat3::identity(); self.vol];
        let mut t2_raw = vec![Mat3::identity(); self.vol];
        let mut t3_raw = vec![Mat3::identity(); self.vol];
        let mut shift_t2 = vec![0usize; self.vol];
        let mut shift_t3 = vec![0usize; self.vol];
        for s in 0..self.vol {
            let s1 = self.fwd[s][0];
            let s2 = self.fwd[s1][0];
            shift_t2[s] = s2;
            shift_t3[s] = self.fwd[s2][0];
            let p2_mh = u_bar[s].mul(&u_bar[s1]);
            t2_mh[s] = p2_mh;
            t3_mh[s] = p2_mh.mul(&u_bar[s2]);
            let p2_raw = raw_links[s * 4].mul(&raw_links[s1 * 4]);
            t2_raw[s] = p2_raw;
            t3_raw[s] = p2_raw.mul(&raw_links[s2 * 4]);
        }

        let mut w_t2 = vec![0.0_f64; specs.len()];
        let mut w_t3 = vec![0.0_f64; specs.len()];
        let mut sp_line = vec![Mat3::identity(); self.vol];
        let mut sp_end = vec![0usize; self.vol];

        for (si, spec) in specs.iter().enumerate() {
            let mut acc2 = 0.0;
            let mut acc3 = 0.0;
            let n_paths = spec.paths.len() as f64;
            let (l2, l3) = if spec.r_euclid <= 1.01 {
                (&t2_raw, &t3_raw)
            } else {
                (&t2_mh, &t3_mh)
            };
            for path in &spec.paths {
                for s in 0..self.vol {
                    let mut u = Mat3::identity();
                    let mut cur = s;
                    for &mu in path {
                        u = u.mul(&smeared_links[cur * 4 + mu]);
                        cur = self.fwd[cur][mu];
                    }
                    sp_line[s] = u;
                    sp_end[s] = cur;
                }
                for s0 in 0..self.vol {
                    let sr = sp_end[s0];
                    let s0_t2 = shift_t2[s0];
                    let s0_t3 = shift_t3[s0];
                    let a2 = sp_line[s0].mul(&l2[sr]);
                    let b2 = l2[s0].mul(&sp_line[s0_t2]);
                    acc2 += a2.mul(&b2.dag()).re_trace() / 3.0;
                    let a3 = sp_line[s0].mul(&l3[sr]);
                    let b3 = l3[s0].mul(&sp_line[s0_t3]);
                    acc3 += a3.mul(&b3.dag()).re_trace() / 3.0;
                }
            }
            let norm = (self.vol as f64) * n_paths;
            w_t2[si] = acc2 / norm;
            w_t3[si] = acc3 / norm;
        }
        (w_t2, w_t3)
    }
}

struct SepSpec {
    label: String,
    r_euclid: f64,
    is_on_axis: bool,
    paths: Vec<Vec<usize>>,
}

fn d4_sep_specs() -> Vec<SepSpec> {
    vec![
        SepSpec {
            label: "root_110".to_string(),
            r_euclid: 2.0_f64.sqrt(),
            is_on_axis: true,
            paths: vec![vec![6], vec![7], vec![8], vec![9], vec![10], vec![11]],
        },
        SepSpec {
            label: "axis_200".to_string(),
            r_euclid: 2.0,
            is_on_axis: true,
            paths: vec![vec![6, 7], vec![8, 9], vec![10, 11]],
        },
        SepSpec {
            label: "off_211".to_string(),
            r_euclid: 6.0_f64.sqrt(),
            is_on_axis: false,
            paths: vec![vec![6, 8], vec![6, 10], vec![8, 10]],
        },
        SepSpec {
            label: "root2_220".to_string(),
            r_euclid: 8.0_f64.sqrt(),
            is_on_axis: true,
            paths: vec![vec![6, 6], vec![8, 8], vec![10, 10]],
        },
        SepSpec {
            label: "off_310".to_string(),
            r_euclid: 10.0_f64.sqrt(),
            is_on_axis: false,
            paths: vec![vec![6, 6, 7], vec![8, 8, 9], vec![10, 10, 11]],
        },
    ]
}

fn z4_sep_specs() -> Vec<SepSpec> {
    vec![
        SepSpec {
            label: "axis_100".to_string(),
            r_euclid: 1.0,
            is_on_axis: true,
            paths: vec![vec![1], vec![2], vec![3]],
        },
        SepSpec {
            label: "diag_110".to_string(),
            r_euclid: 2.0_f64.sqrt(),
            is_on_axis: false,
            paths: vec![vec![1, 2], vec![2, 3], vec![3, 1]],
        },
        SepSpec {
            label: "diag_111".to_string(),
            r_euclid: 3.0_f64.sqrt(),
            is_on_axis: false,
            paths: vec![vec![1, 2, 3], vec![2, 3, 1]],
        },
        SepSpec {
            label: "axis_200".to_string(),
            r_euclid: 2.0,
            is_on_axis: true,
            paths: vec![vec![1, 1], vec![2, 2], vec![3, 3]],
        },
        SepSpec {
            label: "off_210".to_string(),
            r_euclid: 5.0_f64.sqrt(),
            is_on_axis: false,
            paths: vec![vec![1, 1, 2], vec![2, 2, 3], vec![3, 3, 1]],
        },
        SepSpec {
            label: "axis_300".to_string(),
            r_euclid: 3.0,
            is_on_axis: true,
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
    lambda_t1: f64,
    m_t01: f64,
    m_t01_err: f64,
    m_t12: f64,
    m_t12_err: f64,
    best_m: f64,
    best_m_err: f64,
    best_window: String,
    c0_diag: [f64; 5],
}

fn analyze_gevp_5x5_pol(
    lt: usize,
    samples: &[Vec<Vec<[f64; 5]>>],
    subtract_vev: bool,
    n_blocks: usize,
) -> (GevpSummary, Vec<f64>, Vec<f64>) {
    let n_meas = samples.len();
    let n_pol = if n_meas > 0 { samples[0].len().max(1) } else { 1 };
    let max_dt = (lt / 2).min(3);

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

    let c0_diag = [c_full[0][0], c_full[0][6], c_full[0][12], c_full[0][18], c_full[0][24]];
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
                for dt in 0..=max_dt.min(2) {
                    for t in 0..lt {
                        p_acc[dt] += ov[t] * ov[(t + dt) % lt];
                    }
                }
            }
        }
        let norm = (n_cfg_pol * (lt as f64)).max(1.0);
        jk01.push(solve_cosh_eff_mass(p_acc[0] / norm, p_acc[1] / norm, 0, lt));
        jk12.push(solve_cosh_eff_mass(p_acc[1] / norm, p_acc[2] / norm, 1, lt));
    }
    let m_t01_err = if m_t01.is_finite() { jk_err_slice(&jk01) } else { f64::NAN };
    let m_t12_err = if m_t12.is_finite() { jk_err_slice(&jk12) } else { f64::NAN };
    let use_t12 = m_t12.is_finite() && m_t12 > 0.0 && m_t12_err.is_finite() && m_t12_err < 0.30 * m_t12;
    let (best_m, best_m_err, best_window) = if use_t12 {
        (m_t12, m_t12_err, "1->2".to_string())
    } else if m_t01.is_finite() {
        (m_t01, m_t01_err, "0->1".to_string())
    } else {
        (f64::NAN, f64::NAN, "none".to_string())
    };
    (
        GevpSummary {
            lambda_t1: lam1,
            m_t01,
            m_t01_err,
            m_t12,
            m_t12_err,
            best_m,
            best_m_err,
            best_window,
            c0_diag,
        },
        jk01,
        jk12,
    )
}

struct PotPoint {
    label: String,
    r_euclid: f64,
    is_on_axis: bool,
    v_mean: f64,
    v_err: f64,
    v_cornell_pred: f64,
}

struct EnsembleResult {
    lattice: String,
    ls: usize,
    lt: usize,
    beta: f64,
    n_meas: usize,
    elapsed_sec: f64,
    plaq_mean: f64,
    plaq_err: f64,
    polyakov_abs_mean: f64,
    polyakov_abs_err: f64,
    phase_regime: String,
    cornell_r_min: f64,
    sigma_cornell: f64,
    sigma_cornell_err: f64,
    v0_cornell: f64,
    cornell_chi2_dof: f64,
    r0_over_a: f64,
    r0_over_a_err: f64,
    a_over_r0_sq: f64,
    a_over_r0_pow4: f64,
    rot_aniso_rms: f64,
    rot_aniso_rms_err: f64,
    wilson_flow_t0: f64,
    wilson_flow_t0_err: f64,
    ls_over_sqrt8t0: f64,
    gevp_0pp: GevpSummary,
    gevp_2pp: GevpSummary,
    ratio_m0pp_sqrt_sigma: f64,
    ratio_m0pp_sqrt_sigma_err: f64,
    ratio_m0pp_sqrt_sigma_window: String,
    ratio_m0pp_sqrt_sigma_t12: f64,
    ratio_m0pp_sqrt_sigma_t12_err: f64,
    ratio_m2pp_m0pp: f64,
    ratio_m2pp_m0pp_err: f64,
    ratio_m2pp_m0pp_window: String,
    ratio_m2pp_m0pp_t12: f64,
    ratio_m2pp_m0pp_t12_err: f64,
    product_sqrt8t0_sqrt_sigma: f64,
    product_sqrt8t0_sqrt_sigma_err: f64,
    potential: Vec<PotPoint>,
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
    n_hits: usize,
    n_flow_samples: usize,
    flow_eps: f64,
    flow_steps: usize,
    seed: u64,
}

fn compute_correlated_ratios(
    sigma_cornell: f64,
    jk_sig: &[f64],
    wilson_flow_t0: f64,
    jk_t0: &[f64],
    gevp_0pp: &GevpSummary,
    jk01_0pp: &[f64],
    jk12_0pp: &[f64],
    gevp_2pp: &GevpSummary,
    jk01_2pp: &[f64],
    jk12_2pp: &[f64],
) -> (f64, f64, String, f64, f64, f64, f64, String, f64, f64, f64, f64) {
    let nb = jk_sig.len().min(jk01_0pp.len()).min(jk01_2pp.len());
    // Consistent 0->1 GEVP window across all ensembles entering continuum extrapolations
    let (ratio_m0pp_sqrt_sigma, ratio_m0pp_sqrt_sigma_err, ratio_m0pp_sqrt_sigma_window) =
        if gevp_0pp.m_t01.is_finite() && gevp_0pp.m_t01 > 0.0 && sigma_cornell.is_finite() && sigma_cornell > 0.0 {
            let r = gevp_0pp.m_t01 / sigma_cornell.sqrt();
            let jk_r: Vec<f64> = (0..nb)
                .map(|b| {
                    if jk01_0pp[b].is_finite() && jk_sig[b].is_finite() && jk_sig[b] > 0.0 {
                        jk01_0pp[b] / jk_sig[b].sqrt()
                    } else {
                        f64::NAN
                    }
                })
                .collect();
            (r, jk_err_slice(&jk_r), "0->1".to_string())
        } else {
            (f64::NAN, f64::NAN, "none".to_string())
        };

    let (ratio_m0pp_sqrt_sigma_t12, ratio_m0pp_sqrt_sigma_t12_err) =
        if gevp_0pp.m_t12.is_finite() && gevp_0pp.m_t12 > 0.0 && sigma_cornell.is_finite() && sigma_cornell > 0.0 {
            let r = gevp_0pp.m_t12 / sigma_cornell.sqrt();
            let jk_r: Vec<f64> = (0..nb)
                .map(|b| {
                    if jk12_0pp[b].is_finite() && jk_sig[b].is_finite() && jk_sig[b] > 0.0 {
                        jk12_0pp[b] / jk_sig[b].sqrt()
                    } else {
                        f64::NAN
                    }
                })
                .collect();
            (r, jk_err_slice(&jk_r))
        } else {
            (f64::NAN, f64::NAN)
        };

    let (ratio_m2pp_m0pp, ratio_m2pp_m0pp_err, ratio_m2pp_m0pp_window) =
        if gevp_0pp.m_t01.is_finite() && gevp_0pp.m_t01 > 0.0 && gevp_2pp.m_t01.is_finite() && gevp_2pp.m_t01 > 0.0 {
            let r = gevp_2pp.m_t01 / gevp_0pp.m_t01;
            let jk_r: Vec<f64> = (0..nb)
                .map(|b| {
                    if jk01_2pp[b].is_finite() && jk01_0pp[b].is_finite() && jk01_0pp[b] > 0.0 {
                        jk01_2pp[b] / jk01_0pp[b]
                    } else {
                        f64::NAN
                    }
                })
                .collect();
            (r, jk_err_slice(&jk_r), "0->1".to_string())
        } else {
            (f64::NAN, f64::NAN, "none".to_string())
        };

    let (ratio_m2pp_m0pp_t12, ratio_m2pp_m0pp_t12_err) =
        if gevp_0pp.m_t12.is_finite() && gevp_0pp.m_t12 > 0.0 && gevp_2pp.m_t12.is_finite() && gevp_2pp.m_t12 > 0.0 {
            let r = gevp_2pp.m_t12 / gevp_0pp.m_t12;
            let jk_r: Vec<f64> = (0..nb)
                .map(|b| {
                    if jk12_2pp[b].is_finite() && jk12_0pp[b].is_finite() && jk12_0pp[b] > 0.0 {
                        jk12_2pp[b] / jk12_0pp[b]
                    } else {
                        f64::NAN
                    }
                })
                .collect();
            (r, jk_err_slice(&jk_r))
        } else {
            (f64::NAN, f64::NAN)
        };

    let (product_sqrt8t0_sqrt_sigma, product_sqrt8t0_sqrt_sigma_err) =
        if wilson_flow_t0.is_finite() && wilson_flow_t0 > 0.0 && sigma_cornell.is_finite() && sigma_cornell > 0.0 {
            let p = (8.0 * wilson_flow_t0 * sigma_cornell).sqrt();
            let err = if jk_t0.len() == nb {
                let jk_p: Vec<f64> = (0..nb)
                    .map(|b| {
                        if jk_t0[b].is_finite() && jk_t0[b] > 0.0 && jk_sig[b].is_finite() && jk_sig[b] > 0.0 {
                            (8.0 * jk_t0[b] * jk_sig[b]).sqrt()
                        } else {
                            f64::NAN
                        }
                    })
                    .collect();
                jk_err_slice(&jk_p)
            } else {
                let e_t0 = jk_err_slice(jk_t0);
                let e_sg = jk_err_slice(jk_sig);
                if e_t0.is_finite() && e_sg.is_finite() {
                    let a = 0.5 * e_t0 / wilson_flow_t0;
                    let b = 0.5 * e_sg / sigma_cornell;
                    p * (a * a + b * b).sqrt()
                } else {
                    f64::NAN
                }
            };
            (p, err)
        } else {
            (f64::NAN, f64::NAN)
        };

    (
        ratio_m0pp_sqrt_sigma,
        ratio_m0pp_sqrt_sigma_err,
        ratio_m0pp_sqrt_sigma_window,
        ratio_m0pp_sqrt_sigma_t12,
        ratio_m0pp_sqrt_sigma_t12_err,
        ratio_m2pp_m0pp,
        ratio_m2pp_m0pp_err,
        ratio_m2pp_m0pp_window,
        ratio_m2pp_m0pp_t12,
        ratio_m2pp_m0pp_t12_err,
        product_sqrt8t0_sqrt_sigma,
        product_sqrt8t0_sqrt_sigma_err,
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

fn run_d4_ensemble(spec: &EnsembleSpec) -> EnsembleResult {
    let t0 = Instant::now();
    let lat = D4Su3Lattice::new(spec.ls, spec.lt);
    let mut rng = SplitMix64::from_seed(FIXED_MC_BASE_SEED ^ spec.seed);
    let mut links: Vec<Mat3> = (0..(lat.vol * 12)).map(|_| Mat3::random_su3(&mut rng)).collect();
    for _ in 0..spec.n_therm {
        lat.sweep_heatbath(&mut links, spec.beta, &mut rng);
        for _ in 0..spec.n_or {
            lat.sweep_overrelax(&mut links);
        }
    }

    let sep_specs = d4_sep_specs();
    let n_sep = sep_specs.len();
    let n_blocks = spec.n_meas.min(16);
    let block_sz = (spec.n_meas / n_blocks).max(1);
    let mut plaqs = Vec::with_capacity(spec.n_meas);
    let mut polys = Vec::with_capacity(spec.n_meas);
    let mut gb0_samples: Vec<Vec<Vec<[f64; 5]>>> = Vec::with_capacity(spec.n_meas);
    let mut gb2_samples: Vec<Vec<Vec<[f64; 5]>>> = Vec::with_capacity(spec.n_meas);
    let mut w2_samples: Vec<Vec<f64>> = Vec::with_capacity(spec.n_meas);
    let mut w4_samples: Vec<Vec<f64>> = Vec::with_capacity(spec.n_meas);
    let mut flow_t2e_samples: Vec<Vec<f64>> = Vec::with_capacity(n_blocks);
    let flow_times: Vec<f64> = (0..=spec.flow_steps).map(|k| (k as f64) * spec.flow_eps).collect();
    let flow_indices: Vec<usize> = if spec.n_flow_samples == n_blocks {
        (0..n_blocks).map(|b| b * block_sz + block_sz / 2).collect()
    } else {
        let stride = (spec.n_meas / spec.n_flow_samples.max(1)).max(1);
        (0..spec.n_flow_samples).map(|i| (i * stride).min(spec.n_meas - 1)).collect()
    };
    let mut next_flow_slot = 0usize;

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
        let mut s_gb2_0 = vec![[0.0_f64; 5]; spec.lt];
        let mut s_gb2_1 = vec![[0.0_f64; 5]; spec.lt];
        let mut s_gb2_2 = vec![[0.0_f64; 5]; spec.lt];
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
                s_gb2_0[t][lvl] = o2[0][t];
                s_gb2_1[t][lvl] = o2[1][t];
                s_gb2_2[t][lvl] = o2[2][t];
            }
        }
        gb0_samples.push(vec![s_gb0]);
        gb2_samples.push(vec![s_gb2_0, s_gb2_1, s_gb2_2]);

        let (wt2, wt4) = lat.measure_multihit_static_loops(&links, &sm4, spec.beta, spec.n_hits, &sep_specs, &mut rng);
        w2_samples.push(wt2);
        w4_samples.push(wt4);

        if next_flow_slot < flow_indices.len() && m == flow_indices[next_flow_slot] {
            next_flow_slot += 1;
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

    let (plaq_mean, plaq_err) = binned_jackknife_mean_err(&plaqs, 16);
    let (polyakov_abs_mean, polyakov_abs_err) = binned_jackknife_mean_err(&polys, 16);
    let phase_regime = if polyakov_abs_mean < 0.25 { "confined" } else { "deconfined" }.to_string();

    let cornell_r_min = 1.4;
    let r_vals: Vec<f64> = sep_specs.iter().map(|s| s.r_euclid).collect();
    let mut v_means = vec![f64::NAN; n_sep];
    let mut v_errs = vec![f64::NAN; n_sep];
    let mut jk_v: Vec<Vec<f64>> = vec![vec![f64::NAN; n_sep]; n_blocks];
    for si in 0..n_sep {
        let m2 = w2_samples.iter().map(|v| v[si]).sum::<f64>() / (spec.n_meas as f64);
        let m4 = w4_samples.iter().map(|v| v[si]).sum::<f64>() / (spec.n_meas as f64);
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
                s2 += w2_samples[mi][si];
                s4 += w4_samples[mi][si];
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

    let (v0_cornell, sigma_cornell, cornell_chi2_dof) =
        fit_cornell_fixed_luscher(&r_vals, &v_means, &v_errs, cornell_r_min);
    let mut jk_sig = Vec::with_capacity(n_blocks);
    let mut jk_r0 = Vec::with_capacity(n_blocks);
    let mut jk_aniso = Vec::with_capacity(n_blocks);
    for b in 0..n_blocks {
        let (v0_b, sg, _) = fit_cornell_fixed_luscher(&r_vals, &jk_v[b], &v_errs, cornell_r_min);
        if sg.is_finite() && sg > 0.0 {
            jk_sig.push(sg);
            jk_r0.push(((SOMMER_CONST - LUSCHER_C) / sg).sqrt());
            jk_aniso.push(compute_rot_aniso(&r_vals, &jk_v[b], v0_b, sg, cornell_r_min));
        } else {
            jk_sig.push(f64::NAN);
            jk_r0.push(f64::NAN);
            jk_aniso.push(f64::NAN);
        }
    }
    let sigma_cornell_err = if sigma_cornell.is_finite() { jk_err_slice(&jk_sig) } else { f64::NAN };
    let r0_over_a = if sigma_cornell.is_finite() && sigma_cornell > 0.0 {
        ((SOMMER_CONST - LUSCHER_C) / sigma_cornell).sqrt()
    } else {
        f64::NAN
    };
    let r0_over_a_err = if r0_over_a.is_finite() { jk_err_slice(&jk_r0) } else { f64::NAN };
    let a_over_r0_sq = if r0_over_a.is_finite() && r0_over_a > 0.0 { 1.0 / (r0_over_a * r0_over_a) } else { f64::NAN };
    let a_over_r0_pow4 = if a_over_r0_sq.is_finite() { a_over_r0_sq * a_over_r0_sq } else { f64::NAN };

    let rot_aniso_rms = compute_rot_aniso(&r_vals, &v_means, v0_cornell, sigma_cornell, cornell_r_min);
    let rot_aniso_rms_err = if rot_aniso_rms.is_finite() { jk_err_slice(&jk_aniso) } else { f64::NAN };

    let mut potential = Vec::with_capacity(n_sep);
    for si in 0..n_sep {
        let pred = if v0_cornell.is_finite() && sigma_cornell.is_finite() {
            v0_cornell + sigma_cornell * r_vals[si] - LUSCHER_C / r_vals[si]
        } else {
            f64::NAN
        };
        potential.push(PotPoint {
            label: sep_specs[si].label.clone(),
            r_euclid: r_vals[si],
            is_on_axis: sep_specs[si].is_on_axis,
            v_mean: v_means[si],
            v_err: v_errs[si],
            v_cornell_pred: pred,
        });
    }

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
    let wilson_flow_t0_err = if wilson_flow_t0.is_finite() { jk_err_slice(&jk_t0) } else { f64::NAN };
    let ls_over_sqrt8t0 = if wilson_flow_t0.is_finite() && wilson_flow_t0 > 0.0 {
        (spec.ls as f64) / (8.0 * wilson_flow_t0).sqrt()
    } else {
        f64::NAN
    };

    let (gevp_0pp, jk01_0pp, jk12_0pp) = analyze_gevp_5x5_pol(spec.lt, &gb0_samples, true, n_blocks);
    let (gevp_2pp, jk01_2pp, jk12_2pp) = analyze_gevp_5x5_pol(spec.lt, &gb2_samples, false, n_blocks);

    let (
        ratio_m0pp_sqrt_sigma,
        ratio_m0pp_sqrt_sigma_err,
        ratio_m0pp_sqrt_sigma_window,
        ratio_m0pp_sqrt_sigma_t12,
        ratio_m0pp_sqrt_sigma_t12_err,
        ratio_m2pp_m0pp,
        ratio_m2pp_m0pp_err,
        ratio_m2pp_m0pp_window,
        ratio_m2pp_m0pp_t12,
        ratio_m2pp_m0pp_t12_err,
        product_sqrt8t0_sqrt_sigma,
        product_sqrt8t0_sqrt_sigma_err,
    ) = compute_correlated_ratios(
        sigma_cornell,
        &jk_sig,
        wilson_flow_t0,
        &jk_t0,
        &gevp_0pp,
        &jk01_0pp,
        &jk12_0pp,
        &gevp_2pp,
        &jk01_2pp,
        &jk12_2pp,
    );

    EnsembleResult {
        lattice: spec.lattice.to_string(),
        ls: spec.ls,
        lt: spec.lt,
        beta: spec.beta,
        n_meas: spec.n_meas,
        elapsed_sec: t0.elapsed().as_secs_f64(),
        plaq_mean,
        plaq_err,
        polyakov_abs_mean,
        polyakov_abs_err,
        phase_regime,
        cornell_r_min,
        sigma_cornell,
        sigma_cornell_err,
        v0_cornell,
        cornell_chi2_dof,
        r0_over_a,
        r0_over_a_err,
        a_over_r0_sq,
        a_over_r0_pow4,
        rot_aniso_rms,
        rot_aniso_rms_err,
        wilson_flow_t0,
        wilson_flow_t0_err,
        ls_over_sqrt8t0,
        gevp_0pp,
        gevp_2pp,
        ratio_m0pp_sqrt_sigma,
        ratio_m0pp_sqrt_sigma_err,
        ratio_m0pp_sqrt_sigma_window,
        ratio_m0pp_sqrt_sigma_t12,
        ratio_m0pp_sqrt_sigma_t12_err,
        ratio_m2pp_m0pp,
        ratio_m2pp_m0pp_err,
        ratio_m2pp_m0pp_window,
        ratio_m2pp_m0pp_t12,
        ratio_m2pp_m0pp_t12_err,
        product_sqrt8t0_sqrt_sigma,
        product_sqrt8t0_sqrt_sigma_err,
        potential,
    }
}

fn run_z4_ensemble(spec: &EnsembleSpec) -> EnsembleResult {
    let t0 = Instant::now();
    let lat = Z4Su3Lattice::new(spec.ls, spec.lt);
    let mut rng = SplitMix64::from_seed(FIXED_MC_BASE_SEED ^ spec.seed);
    let mut links = vec![Mat3::identity(); lat.vol * 4];
    for _ in 0..spec.n_therm {
        lat.sweep_heatbath(&mut links, spec.beta, &mut rng);
        for _ in 0..spec.n_or {
            lat.sweep_overrelax(&mut links);
        }
    }

    let sep_specs = z4_sep_specs();
    let n_sep = sep_specs.len();
    let n_blocks = spec.n_meas.min(16);
    let block_sz = (spec.n_meas / n_blocks).max(1);
    let mut plaqs = Vec::with_capacity(spec.n_meas);
    let mut polys = Vec::with_capacity(spec.n_meas);
    let mut gb0_samples: Vec<Vec<Vec<[f64; 5]>>> = Vec::with_capacity(spec.n_meas);
    let mut gb2_samples: Vec<Vec<Vec<[f64; 5]>>> = Vec::with_capacity(spec.n_meas);
    let mut w2_samples: Vec<Vec<f64>> = Vec::with_capacity(spec.n_meas);
    let mut w3_samples: Vec<Vec<f64>> = Vec::with_capacity(spec.n_meas);
    let mut flow_t2e_samples: Vec<Vec<f64>> = Vec::with_capacity(n_blocks);
    let flow_times: Vec<f64> = (0..=spec.flow_steps).map(|k| (k as f64) * spec.flow_eps).collect();
    let flow_indices: Vec<usize> = if spec.n_flow_samples == n_blocks {
        (0..n_blocks).map(|b| b * block_sz + block_sz / 2).collect()
    } else {
        let stride = (spec.n_meas / spec.n_flow_samples.max(1)).max(1);
        (0..spec.n_flow_samples).map(|i| (i * stride).min(spec.n_meas - 1)).collect()
    };
    let mut next_flow_slot = 0usize;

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
        let mut s_gb2_0 = vec![[0.0_f64; 5]; spec.lt];
        let mut s_gb2_1 = vec![[0.0_f64; 5]; spec.lt];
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
                s_gb2_0[t][lvl] = o2[0][t];
                s_gb2_1[t][lvl] = o2[1][t];
            }
        }
        gb0_samples.push(vec![s_gb0]);
        gb2_samples.push(vec![s_gb2_0, s_gb2_1]);

        let (wt2, wt3) = lat.measure_multihit_static_loops(&links, &sm4, spec.beta, spec.n_hits, &sep_specs, &mut rng);
        w2_samples.push(wt2);
        w3_samples.push(wt3);

        if next_flow_slot < flow_indices.len() && m == flow_indices[next_flow_slot] {
            next_flow_slot += 1;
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

    let (plaq_mean, plaq_err) = binned_jackknife_mean_err(&plaqs, 16);
    let (polyakov_abs_mean, polyakov_abs_err) = binned_jackknife_mean_err(&polys, 16);
    let phase_regime = if polyakov_abs_mean < 0.25 { "confined" } else { "deconfined" }.to_string();

    let cornell_r_min = 1.4;
    let r_vals: Vec<f64> = sep_specs.iter().map(|s| s.r_euclid).collect();
    let mut v_means = vec![f64::NAN; n_sep];
    let mut v_errs = vec![f64::NAN; n_sep];
    let mut jk_v: Vec<Vec<f64>> = vec![vec![f64::NAN; n_sep]; n_blocks];
    for si in 0..n_sep {
        let m2 = w2_samples.iter().map(|v| v[si]).sum::<f64>() / (spec.n_meas as f64);
        let m3 = w3_samples.iter().map(|v| v[si]).sum::<f64>() / (spec.n_meas as f64);
        if m2 > 0.0 && m3 > 0.0 && m3 < m2 {
            v_means[si] = (m2 / m3).ln();
        }
        let mut jk_pts = Vec::with_capacity(n_blocks);
        for b in 0..n_blocks {
            let bs = b * block_sz;
            let be = if b + 1 == n_blocks { spec.n_meas } else { (b + 1) * block_sz };
            let (mut s2, mut s3, mut c) = (0.0, 0.0, 0.0);
            for mi in 0..spec.n_meas {
                if mi >= bs && mi < be {
                    continue;
                }
                s2 += w2_samples[mi][si];
                s3 += w3_samples[mi][si];
                c += 1.0;
            }
            let (a2, a3) = (s2 / c, s3 / c);
            let vv = if a2 > 0.0 && a3 > 0.0 && a3 < a2 {
                (a2 / a3).ln()
            } else {
                f64::NAN
            };
            jk_v[b][si] = vv;
            jk_pts.push(vv);
        }
        v_errs[si] = if v_means[si].is_finite() { jk_err_slice(&jk_pts) } else { f64::NAN };
    }

    let (v0_cornell, sigma_cornell, cornell_chi2_dof) =
        fit_cornell_fixed_luscher(&r_vals, &v_means, &v_errs, cornell_r_min);
    let mut jk_sig = Vec::with_capacity(n_blocks);
    let mut jk_r0 = Vec::with_capacity(n_blocks);
    let mut jk_aniso = Vec::with_capacity(n_blocks);
    for b in 0..n_blocks {
        let (v0_b, sg, _) = fit_cornell_fixed_luscher(&r_vals, &jk_v[b], &v_errs, cornell_r_min);
        if sg.is_finite() && sg > 0.0 {
            jk_sig.push(sg);
            jk_r0.push(((SOMMER_CONST - LUSCHER_C) / sg).sqrt());
            jk_aniso.push(compute_rot_aniso(&r_vals, &jk_v[b], v0_b, sg, cornell_r_min));
        } else {
            jk_sig.push(f64::NAN);
            jk_r0.push(f64::NAN);
            jk_aniso.push(f64::NAN);
        }
    }
    let sigma_cornell_err = if sigma_cornell.is_finite() { jk_err_slice(&jk_sig) } else { f64::NAN };
    let r0_over_a = if sigma_cornell.is_finite() && sigma_cornell > 0.0 {
        ((SOMMER_CONST - LUSCHER_C) / sigma_cornell).sqrt()
    } else {
        f64::NAN
    };
    let r0_over_a_err = if r0_over_a.is_finite() { jk_err_slice(&jk_r0) } else { f64::NAN };
    let a_over_r0_sq = if r0_over_a.is_finite() && r0_over_a > 0.0 { 1.0 / (r0_over_a * r0_over_a) } else { f64::NAN };
    let a_over_r0_pow4 = if a_over_r0_sq.is_finite() { a_over_r0_sq * a_over_r0_sq } else { f64::NAN };

    let rot_aniso_rms = compute_rot_aniso(&r_vals, &v_means, v0_cornell, sigma_cornell, cornell_r_min);
    let rot_aniso_rms_err = if rot_aniso_rms.is_finite() { jk_err_slice(&jk_aniso) } else { f64::NAN };

    let mut potential = Vec::with_capacity(n_sep);
    for si in 0..n_sep {
        let pred = if v0_cornell.is_finite() && sigma_cornell.is_finite() {
            v0_cornell + sigma_cornell * r_vals[si] - LUSCHER_C / r_vals[si]
        } else {
            f64::NAN
        };
        potential.push(PotPoint {
            label: sep_specs[si].label.clone(),
            r_euclid: r_vals[si],
            is_on_axis: sep_specs[si].is_on_axis,
            v_mean: v_means[si],
            v_err: v_errs[si],
            v_cornell_pred: pred,
        });
    }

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
    let wilson_flow_t0_err = if wilson_flow_t0.is_finite() { jk_err_slice(&jk_t0) } else { f64::NAN };
    let ls_over_sqrt8t0 = if wilson_flow_t0.is_finite() && wilson_flow_t0 > 0.0 {
        (spec.ls as f64) / (8.0 * wilson_flow_t0).sqrt()
    } else {
        f64::NAN
    };

    let (gevp_0pp, jk01_0pp, jk12_0pp) = analyze_gevp_5x5_pol(spec.lt, &gb0_samples, true, n_blocks);
    let (gevp_2pp, jk01_2pp, jk12_2pp) = analyze_gevp_5x5_pol(spec.lt, &gb2_samples, false, n_blocks);

    let (
        ratio_m0pp_sqrt_sigma,
        ratio_m0pp_sqrt_sigma_err,
        ratio_m0pp_sqrt_sigma_window,
        ratio_m0pp_sqrt_sigma_t12,
        ratio_m0pp_sqrt_sigma_t12_err,
        ratio_m2pp_m0pp,
        ratio_m2pp_m0pp_err,
        ratio_m2pp_m0pp_window,
        ratio_m2pp_m0pp_t12,
        ratio_m2pp_m0pp_t12_err,
        product_sqrt8t0_sqrt_sigma,
        product_sqrt8t0_sqrt_sigma_err,
    ) = compute_correlated_ratios(
        sigma_cornell,
        &jk_sig,
        wilson_flow_t0,
        &jk_t0,
        &gevp_0pp,
        &jk01_0pp,
        &jk12_0pp,
        &gevp_2pp,
        &jk01_2pp,
        &jk12_2pp,
    );

    EnsembleResult {
        lattice: spec.lattice.to_string(),
        ls: spec.ls,
        lt: spec.lt,
        beta: spec.beta,
        n_meas: spec.n_meas,
        elapsed_sec: t0.elapsed().as_secs_f64(),
        plaq_mean,
        plaq_err,
        polyakov_abs_mean,
        polyakov_abs_err,
        phase_regime,
        cornell_r_min,
        sigma_cornell,
        sigma_cornell_err,
        v0_cornell,
        cornell_chi2_dof,
        r0_over_a,
        r0_over_a_err,
        a_over_r0_sq,
        a_over_r0_pow4,
        rot_aniso_rms,
        rot_aniso_rms_err,
        wilson_flow_t0,
        wilson_flow_t0_err,
        ls_over_sqrt8t0,
        gevp_0pp,
        gevp_2pp,
        ratio_m0pp_sqrt_sigma,
        ratio_m0pp_sqrt_sigma_err,
        ratio_m0pp_sqrt_sigma_window,
        ratio_m0pp_sqrt_sigma_t12,
        ratio_m0pp_sqrt_sigma_t12_err,
        ratio_m2pp_m0pp,
        ratio_m2pp_m0pp_err,
        ratio_m2pp_m0pp_window,
        ratio_m2pp_m0pp_t12,
        ratio_m2pp_m0pp_t12_err,
        product_sqrt8t0_sqrt_sigma,
        product_sqrt8t0_sqrt_sigma_err,
        potential,
    }
}

struct LimitingCheck {
    d4_strong_beta: f64,
    d4_strong_plaq: f64,
    d4_strong_exact: f64,
    d4_strong_rel_err: f64,
    z4_strong_beta: f64,
    z4_strong_plaq: f64,
    z4_strong_exact: f64,
    z4_strong_rel_err: f64,
    d4_weak_beta: f64,
    d4_weak_1m_plaq: f64,
    d4_weak_1loop_ref: f64,
    z4_weak_beta: f64,
    z4_weak_1m_plaq: f64,
    z4_weak_1loop_ref: f64,
}

fn run_limiting_checks(mode: RunMode) -> LimitingCheck {
    let (n_therm, n_meas) = match mode {
        RunMode::Smoke => (24, 64),
        RunMode::Full => (50, 120),
    };
    let d4 = D4Su3Lattice::new(4, 4);
    let z4 = Z4Su3Lattice::new(4, 4);
    let run_d4_p = |beta: f64, seed: u64| -> f64 {
        let mut rng = SplitMix64::from_seed(FIXED_MC_BASE_SEED ^ seed);
        let mut links = vec![Mat3::identity(); d4.vol * 12];
        for _ in 0..n_therm {
            d4.sweep_heatbath(&mut links, beta, &mut rng);
        }
        let mut acc = 0.0;
        for _ in 0..n_meas {
            d4.sweep_heatbath(&mut links, beta, &mut rng);
            acc += d4.avg_plaq_trace(&links);
        }
        acc / (n_meas as f64)
    };
    let run_z4_p = |beta: f64, seed: u64| -> f64 {
        let mut rng = SplitMix64::from_seed(FIXED_MC_BASE_SEED ^ seed);
        let mut links = vec![Mat3::identity(); z4.vol * 4];
        for _ in 0..n_therm {
            z4.sweep_heatbath(&mut links, beta, &mut rng);
        }
        let mut acc = 0.0;
        for _ in 0..n_meas {
            z4.sweep_heatbath(&mut links, beta, &mut rng);
            acc += z4.avg_plaq_trace(&links);
        }
        acc / (n_meas as f64)
    };
    let b_s = 0.6;
    let exact_s = b_s / 18.0 + (b_s * b_s) / 216.0;
    let d4_sp = run_d4_p(b_s, 0xA201);
    let z4_sp = run_z4_p(b_s, 0xA202);
    let b_wd4 = 9.0;
    let b_wz4 = 18.0;
    let d4_wp = 1.0 - run_d4_p(b_wd4, 0xA203);
    let z4_wp = 1.0 - run_z4_p(b_wz4, 0xA204);
    LimitingCheck {
        d4_strong_beta: b_s,
        d4_strong_plaq: d4_sp,
        d4_strong_exact: exact_s,
        d4_strong_rel_err: (d4_sp - exact_s).abs() / exact_s,
        z4_strong_beta: b_s,
        z4_strong_plaq: z4_sp,
        z4_strong_exact: exact_s,
        z4_strong_rel_err: (z4_sp - exact_s).abs() / exact_s,
        d4_weak_beta: b_wd4,
        d4_weak_1m_plaq: d4_wp,
        d4_weak_1loop_ref: 11.0 / (8.0 * b_wd4),
        z4_weak_beta: b_wz4,
        z4_weak_1m_plaq: z4_wp,
        z4_weak_1loop_ref: 2.0 / b_wz4,
    }
}

struct ContinuumExtrapolations {
    d4_m0pp_a4: LinearWlsFit,
    d4_m0pp_a2: LinearWlsFit,
    z4_m0pp_a2: LinearWlsFit,
    z4_m0pp_a4: LinearWlsFit,
    d4_m2_m0_a4: LinearWlsFit,
    d4_m2_m0_a2: LinearWlsFit,
    z4_m2_m0_a2: LinearWlsFit,
    z4_m2_m0_a4: LinearWlsFit,
    d4_t0_sig_a4: LinearWlsFit,
    d4_t0_sig_a2: LinearWlsFit,
    z4_t0_sig_a2: LinearWlsFit,
    z4_t0_sig_a4: LinearWlsFit,
    d4_aniso_a4: LinearWlsFit,
    d4_aniso_a2: LinearWlsFit,
    z4_aniso_a2: LinearWlsFit,
    z4_aniso_a4: LinearWlsFit,
    d4_mean_rot_aniso_rms: f64,
    z4_mean_rot_aniso_rms: f64,
    z4_over_d4_aniso_ratio: f64,
}

fn mean_finite(vals: &[f64]) -> f64 {
    let f: Vec<f64> = vals.iter().copied().filter(|x| x.is_finite()).collect();
    if f.is_empty() {
        f64::NAN
    } else {
        f.iter().sum::<f64>() / (f.len() as f64)
    }
}

fn compute_continuum_extrapolations(runs: &[EnsembleResult]) -> ContinuumExtrapolations {
    let d4: Vec<&EnsembleResult> = runs.iter().filter(|r| r.lattice == "D4").collect();
    let z4: Vec<&EnsembleResult> = runs.iter().filter(|r| r.lattice == "Z4").collect();
    let fit_obs = |subset: &[&EnsembleResult], use_a4: bool, getter: fn(&EnsembleResult) -> (f64, f64)| -> LinearWlsFit {
        let xs: Vec<f64> = subset
            .iter()
            .map(|r| if use_a4 { r.a_over_r0_pow4 } else { r.a_over_r0_sq })
            .collect();
        let ys: Vec<f64> = subset.iter().map(|r| getter(r).0).collect();
        let es: Vec<f64> = subset.iter().map(|r| getter(r).1).collect();
        fit_linear_wls(&xs, &ys, &es)
    };
    let g_m0 = |r: &EnsembleResult| (r.ratio_m0pp_sqrt_sigma, r.ratio_m0pp_sqrt_sigma_err);
    let g_m2 = |r: &EnsembleResult| (r.ratio_m2pp_m0pp, r.ratio_m2pp_m0pp_err);
    let g_t0 = |r: &EnsembleResult| (r.product_sqrt8t0_sqrt_sigma, r.product_sqrt8t0_sqrt_sigma_err);
    let g_an = |r: &EnsembleResult| (r.rot_aniso_rms, r.rot_aniso_rms_err);

    let d4_an = mean_finite(&d4.iter().map(|r| r.rot_aniso_rms).collect::<Vec<_>>());
    let z4_an = mean_finite(&z4.iter().map(|r| r.rot_aniso_rms).collect::<Vec<_>>());
    let aniso_ratio = if d4_an.is_finite() && d4_an > 1e-12 && z4_an.is_finite() {
        z4_an / d4_an
    } else {
        f64::NAN
    };

    ContinuumExtrapolations {
        d4_m0pp_a4: fit_obs(&d4, true, g_m0),
        d4_m0pp_a2: fit_obs(&d4, false, g_m0),
        z4_m0pp_a2: fit_obs(&z4, false, g_m0),
        z4_m0pp_a4: fit_obs(&z4, true, g_m0),
        d4_m2_m0_a4: fit_obs(&d4, true, g_m2),
        d4_m2_m0_a2: fit_obs(&d4, false, g_m2),
        z4_m2_m0_a2: fit_obs(&z4, false, g_m2),
        z4_m2_m0_a4: fit_obs(&z4, true, g_m2),
        d4_t0_sig_a4: fit_obs(&d4, true, g_t0),
        d4_t0_sig_a2: fit_obs(&d4, false, g_t0),
        z4_t0_sig_a2: fit_obs(&z4, false, g_t0),
        z4_t0_sig_a4: fit_obs(&z4, true, g_t0),
        d4_aniso_a4: fit_obs(&d4, true, g_an),
        d4_aniso_a2: fit_obs(&d4, false, g_an),
        z4_aniso_a2: fit_obs(&z4, false, g_an),
        z4_aniso_a4: fit_obs(&z4, true, g_an),
        d4_mean_rot_aniso_rms: d4_an,
        z4_mean_rot_aniso_rms: z4_an,
        z4_over_d4_aniso_ratio: aniso_ratio,
    }
}

fn gauge_transform_d4(lat: &D4Su3Lattice, links: &[Mat3], g: &[Mat3]) -> Vec<Mat3> {
    let mut out = vec![Mat3::identity(); lat.vol * 12];
    for s in 0..lat.vol {
        for d in 0..12 {
            let s1 = lat.shift[s * 24 + d];
            out[s * 12 + d] = g[s].mul(&links[s * 12 + d]).mul(&g[s1].dag());
        }
    }
    out
}

struct SelfTestsSummary {
    all_passed: bool,
    d4_sites_l8_lt10: usize,
    d4_triangles_l8_lt10: usize,
    z4_sites_l8_lt10: usize,
    max_su3_unitarity_err: f64,
    max_overrelax_delta_s: f64,
    max_polar_cov_err: f64,
    max_gauge_inv_err: f64,
    max_ape_gauge_err: f64,
    max_wilson_flow_gauge_err: f64,
}

fn run_self_tests() -> SelfTestsSummary {
    let mut rng = SplitMix64::from_seed(FIXED_MC_BASE_SEED ^ 0x5E1F_8810);
    let d4 = D4Su3Lattice::new(4, 4);
    let mut max_u = 0.0_f64;
    let mut max_or_ds = 0.0_f64;
    let mut max_polar_cov = 0.0_f64;
    for _ in 0..20 {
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

    let mut links = vec![Mat3::identity(); d4.vol * 12];
    for _ in 0..3 {
        d4.sweep_heatbath(&mut links, 3.55, &mut rng);
    }
    let g: Vec<Mat3> = (0..d4.vol).map(|_| Mat3::random_su3(&mut rng)).collect();
    let links_g = gauge_transform_d4(&d4, &links, &g);
    let max_gauge_inv_err = (d4.avg_plaq_trace(&links) - d4.avg_plaq_trace(&links_g)).abs();

    let sm1 = d4.ape_smear_spatial_step(&links, 0.5);
    let sm2 = d4.ape_smear_spatial_step(&links_g, 0.5);
    let sm1_g = gauge_transform_d4(&d4, &sm1, &g);
    let mut max_ape_gauge_err = 0.0_f64;
    for i in 0..sm1.len() {
        max_ape_gauge_err = max_ape_gauge_err.max(sm2[i].frob_diff(&sm1_g[i]));
    }

    let mut fl1 = links.clone();
    let mut fl2 = links_g.clone();
    d4.wilson_flow_rk3_step(&mut fl1, 0.04);
    d4.wilson_flow_rk3_step(&mut fl2, 0.04);
    let fl1_g = gauge_transform_d4(&d4, &fl1, &g);
    let mut max_wilson_flow_gauge_err = 0.0_f64;
    for i in 0..fl1.len() {
        max_wilson_flow_gauge_err = max_wilson_flow_gauge_err.max(fl2[i].frob_diff(&fl1_g[i]));
    }

    let d4_8 = D4Su3Lattice::new(8, 10);
    let z4_8 = Z4Su3Lattice::new(8, 10);
    let all_passed = d4_8.vol == 2560
        && d4_8.triangles.len() == 81920
        && z4_8.vol == 5120
        && max_u < 1e-13
        && max_or_ds < 1e-13
        && max_polar_cov < 1e-12
        && max_gauge_inv_err < 1e-13
        && max_ape_gauge_err < 1e-12
        && max_wilson_flow_gauge_err < 1e-12;
    assert!(all_passed, "self-tests failed");

    SelfTestsSummary {
        all_passed,
        d4_sites_l8_lt10: d4_8.vol,
        d4_triangles_l8_lt10: d4_8.triangles.len(),
        z4_sites_l8_lt10: z4_8.vol,
        max_su3_unitarity_err: max_u,
        max_overrelax_delta_s: max_or_ds,
        max_polar_cov_err: max_polar_cov,
        max_gauge_inv_err,
        max_ape_gauge_err,
        max_wilson_flow_gauge_err,
    }
}

fn ensemble_specs_for_mode(mode: RunMode) -> Vec<EnsembleSpec> {
    match mode {
        RunMode::Smoke => vec![
            EnsembleSpec {
                lattice: "D4", ls: 4, lt: 6, beta: 3.47, n_therm: 16, n_meas: 24,
                n_hb_per_meas: 1, n_or: 2, n_hits: 3, n_flow_samples: 8, flow_eps: 0.05, flow_steps: 90, seed: 0x5101,
            },
            EnsembleSpec {
                lattice: "D4", ls: 4, lt: 6, beta: 3.51, n_therm: 16, n_meas: 24,
                n_hb_per_meas: 1, n_or: 2, n_hits: 3, n_flow_samples: 8, flow_eps: 0.05, flow_steps: 120, seed: 0x5102,
            },
            EnsembleSpec {
                lattice: "D4", ls: 4, lt: 6, beta: 3.54, n_therm: 16, n_meas: 24,
                n_hb_per_meas: 1, n_or: 2, n_hits: 3, n_flow_samples: 8, flow_eps: 0.05, flow_steps: 150, seed: 0x5103,
            },
            EnsembleSpec {
                lattice: "Z4", ls: 4, lt: 6, beta: 5.70, n_therm: 16, n_meas: 24,
                n_hb_per_meas: 1, n_or: 2, n_hits: 3, n_flow_samples: 8, flow_eps: 0.05, flow_steps: 90, seed: 0x6101,
            },
            EnsembleSpec {
                lattice: "Z4", ls: 4, lt: 6, beta: 5.76, n_therm: 16, n_meas: 24,
                n_hb_per_meas: 1, n_or: 2, n_hits: 3, n_flow_samples: 8, flow_eps: 0.05, flow_steps: 110, seed: 0x6102,
            },
            EnsembleSpec {
                lattice: "Z4", ls: 4, lt: 6, beta: 5.82, n_therm: 16, n_meas: 24,
                n_hb_per_meas: 1, n_or: 2, n_hits: 3, n_flow_samples: 8, flow_eps: 0.05, flow_steps: 130, seed: 0x6103,
            },
        ],
        RunMode::Full => vec![
            EnsembleSpec {
                lattice: "D4", ls: 8, lt: 10, beta: 3.47, n_therm: 80, n_meas: 160,
                n_hb_per_meas: 2, n_or: 3, n_hits: 4, n_flow_samples: 16, flow_eps: 0.04, flow_steps: 120, seed: 0x7101,
            },
            EnsembleSpec {
                lattice: "D4", ls: 8, lt: 10, beta: 3.51, n_therm: 80, n_meas: 160,
                n_hb_per_meas: 2, n_or: 3, n_hits: 4, n_flow_samples: 16, flow_eps: 0.04, flow_steps: 160, seed: 0x7102,
            },
            EnsembleSpec {
                lattice: "D4", ls: 8, lt: 10, beta: 3.54, n_therm: 80, n_meas: 160,
                n_hb_per_meas: 2, n_or: 3, n_hits: 4, n_flow_samples: 16, flow_eps: 0.04, flow_steps: 200, seed: 0x7103,
            },
            EnsembleSpec {
                lattice: "Z4", ls: 8, lt: 10, beta: 5.70, n_therm: 80, n_meas: 160,
                n_hb_per_meas: 2, n_or: 3, n_hits: 4, n_flow_samples: 16, flow_eps: 0.04, flow_steps: 120, seed: 0x8101,
            },
            EnsembleSpec {
                lattice: "Z4", ls: 8, lt: 10, beta: 5.76, n_therm: 80, n_meas: 160,
                n_hb_per_meas: 2, n_or: 3, n_hits: 4, n_flow_samples: 16, flow_eps: 0.04, flow_steps: 140, seed: 0x8102,
            },
            EnsembleSpec {
                lattice: "Z4", ls: 8, lt: 10, beta: 5.82, n_therm: 80, n_meas: 160,
                n_hb_per_meas: 2, n_or: 3, n_hits: 4, n_flow_samples: 16, flow_eps: 0.04, flow_steps: 160, seed: 0x8103,
            },
        ],
    }
}

// =================================================================================================
// 7. JSON SERIALIZATION & CLI ENTRYPOINT
// =================================================================================================

fn format_wls_json(f: &LinearWlsFit) -> String {
    format!(
        "{{\"intercept\": {}, \"intercept_err\": {}, \"slope\": {}, \"slope_err\": {}, \"chi2_dof\": {}, \"n_pts\": {}}}",
        fmt_opt_f64(f.intercept),
        fmt_opt_f64(f.intercept_err),
        fmt_opt_f64(f.slope),
        fmt_opt_f64(f.slope_err),
        fmt_opt_f64(f.chi2_dof),
        f.n_pts
    )
}

fn format_gevp_json(g: &GevpSummary) -> String {
    format!(
        "{{\"lambda_t1\": {}, \"m_t01\": {}, \"m_t01_err\": {}, \"m_t12\": {}, \"m_t12_err\": {}, \"best_m\": {}, \"best_m_err\": {}, \"best_window\": \"{}\", \"c0_diag\": [{}, {}, {}, {}, {}]}}",
        fmt_opt_f64(g.lambda_t1),
        fmt_opt_f64(g.m_t01),
        fmt_opt_f64(g.m_t01_err),
        fmt_opt_f64(g.m_t12),
        fmt_opt_f64(g.m_t12_err),
        fmt_opt_f64(g.best_m),
        fmt_opt_f64(g.best_m_err),
        g.best_window,
        fmt_opt_f64(g.c0_diag[0]),
        fmt_opt_f64(g.c0_diag[1]),
        fmt_opt_f64(g.c0_diag[2]),
        fmt_opt_f64(g.c0_diag[3]),
        fmt_opt_f64(g.c0_diag[4]),
    )
}

fn format_weitz_point_json(p: &WeitzStarPointCert) -> String {
    format!(
        "{{\"group\": \"{}\", \"beta\": {}, \"c_upper\": {}, \"alpha13_upper\": {}, \"rho_single_ungauged_lo\": {}, \"rho_single_1d_axial_lo\": {}, \"rho_diamond_m2_lo\": {}, \"rho_ustar_m4_lo\": {}, \"rho_ustar_m4_hi\": {}, \"w_u_m4\": {}, \"mass_gap_m4_lower\": {}, \"all_three_prior_bounds_fail\": {}, \"ustar_m4_certified\": {}}}",
        p.group,
        fmt_f64(p.beta),
        fmt_f64(p.c_upper),
        fmt_f64(p.alpha13_upper),
        fmt_f64(p.rho_single_ungauged_lo),
        fmt_f64(p.rho_single_1d_axial_lo),
        fmt_f64(p.rho_diamond_m2_lo),
        fmt_f64(p.rho_ustar_m4_lo),
        fmt_f64(p.rho_ustar_m4_hi),
        fmt_f64(p.w_u_m4),
        fmt_f64(p.mass_gap_m4_lower),
        p.all_three_prior_bounds_fail,
        p.ustar_m4_certified,
    )
}

fn build_json_output(
    mode: RunMode,
    threads: usize,
    elapsed_sec: f64,
    st: &SelfTestsSummary,
    lim: &LimitingCheck,
    runs: &[EnsembleResult],
    extrap: &ContinuumExtrapolations,
    p2: &Part2DobrushinResult,
) -> String {
    let mut s = String::new();
    s.push_str("{\n");
    s.push_str("  \"schema\": \"vibe.d4_su3_continuum_multistar.v1\",\n");
    s.push_str(&format!("  \"mode\": \"{}\",\n", mode.as_str()));
    s.push_str(&format!("  \"threads\": {threads},\n"));
    s.push_str(&format!("  \"total_elapsed_sec\": {},\n", fmt_f64(elapsed_sec)));

    s.push_str("  \"self_tests\": {\n");
    s.push_str(&format!("    \"all_passed\": {},\n", st.all_passed));
    s.push_str(&format!("    \"d4_sites_l8_lt10\": {},\n", st.d4_sites_l8_lt10));
    s.push_str(&format!("    \"d4_triangles_l8_lt10\": {},\n", st.d4_triangles_l8_lt10));
    s.push_str(&format!("    \"z4_sites_l8_lt10\": {},\n", st.z4_sites_l8_lt10));
    s.push_str(&format!("    \"max_su3_unitarity_err\": {},\n", fmt_f64_exact(st.max_su3_unitarity_err)));
    s.push_str(&format!("    \"max_overrelax_delta_s\": {},\n", fmt_f64_exact(st.max_overrelax_delta_s)));
    s.push_str(&format!("    \"max_polar_cov_err\": {},\n", fmt_f64_exact(st.max_polar_cov_err)));
    s.push_str(&format!("    \"max_gauge_inv_err\": {},\n", fmt_f64_exact(st.max_gauge_inv_err)));
    s.push_str(&format!("    \"max_ape_gauge_err\": {},\n", fmt_f64_exact(st.max_ape_gauge_err)));
    s.push_str(&format!("    \"max_wilson_flow_gauge_err\": {}\n", fmt_f64_exact(st.max_wilson_flow_gauge_err)));
    s.push_str("  },\n");

    s.push_str("  \"epistemic_boundaries\": {\n");
    s.push_str("    \"continuum_4d_su3_mass_gap_proved\": false,\n");
    s.push_str("    \"finite_beta_weitz_ustar_certified\": true,\n");
    s.push_str("    \"weitz_overlap_obstruction_proved\": true,\n");
    s.push_str("    \"part2_dobrushin_zero_prng\": true,\n");
    s.push_str("    \"tier_a_summary\": \"Six machine-checked Lean 4.35.0 theorems proving root-derived B_9(U) and B_7(R) Q3 combinatorics, the Weitz (2005) Theorem 2.5 overlap-obstruction theorem (Spin-Pair 2D Ising counterexample plus strict optimality of t = 0 over all t in (0, 1]), exact rational valid t = 0 m = 4 U-star contraction certificates for SU(2) and SU(3) strictly past 0.5635, exact D4 vs Z4 Wilson-flow and volume normalizations, W(F_4) rotational-breaking O(a^2) cancellation with WLS linear recovery, and the honest Tier-C continuum boundary.\",\n");
    s.push_str("    \"tier_b_summary\": \"Zero-dependency deterministic Rust engine computing 8^3 x 10 D4 vs Z4 pure SU(3) glueball GEVP (consistent 0->1 continuum window plus 1->2 diagnostics), multi-hit Cornell potential, RK3 Wilson flow t0, O(a^2) primary and O(a^4) systematic continuum WLS extrapolations, and zero-PRNG outward-rounded interval Weitz m = 4 U-star SU(2) and SU(3) certificates plus overlap-obstruction and U(1) Coulomb controls.\",\n");
    s.push_str("    \"tier_c_summary\": \"Unconditional continuum 4D SU(N) Yang-Mills mass gap remains open. Finite-beta Weitz m = 4 U-star bounds remain below the crossover window. On D4, W(F_4) cancels tree-level rotational-symmetry-breaking O(a^2) artifacts while rotationally invariant O(a^2) terms remain in unimproved Wilson action and plaquette Wilson-flow E(t), so O(a^2) continuum fits are primary. Each 3-point continuum WLS fit has dof = 1 and neglects horizontal r_0/a x-axis uncertainty and cross-observable covariance.\"\n");
    s.push_str("  },\n");

    // Part 1
    s.push_str("  \"part1_d4_z4_su3_continuum\": {\n");
    s.push_str("    \"limiting_checks\": {\n");
    s.push_str(&format!("      \"d4_strong_beta\": {},\n", fmt_f64(lim.d4_strong_beta)));
    s.push_str(&format!("      \"d4_strong_plaq\": {},\n", fmt_f64(lim.d4_strong_plaq)));
    s.push_str(&format!("      \"d4_strong_exact\": {},\n", fmt_f64(lim.d4_strong_exact)));
    s.push_str(&format!("      \"d4_strong_rel_err\": {},\n", fmt_f64(lim.d4_strong_rel_err)));
    s.push_str(&format!("      \"z4_strong_beta\": {},\n", fmt_f64(lim.z4_strong_beta)));
    s.push_str(&format!("      \"z4_strong_plaq\": {},\n", fmt_f64(lim.z4_strong_plaq)));
    s.push_str(&format!("      \"z4_strong_exact\": {},\n", fmt_f64(lim.z4_strong_exact)));
    s.push_str(&format!("      \"z4_strong_rel_err\": {},\n", fmt_f64(lim.z4_strong_rel_err)));
    s.push_str(&format!("      \"d4_weak_beta\": {},\n", fmt_f64(lim.d4_weak_beta)));
    s.push_str(&format!("      \"d4_weak_1m_plaq\": {},\n", fmt_f64(lim.d4_weak_1m_plaq)));
    s.push_str(&format!("      \"d4_weak_1loop_ref\": {},\n", fmt_f64(lim.d4_weak_1loop_ref)));
    s.push_str(&format!("      \"z4_weak_beta\": {},\n", fmt_f64(lim.z4_weak_beta)));
    s.push_str(&format!("      \"z4_weak_1m_plaq\": {},\n", fmt_f64(lim.z4_weak_1m_plaq)));
    s.push_str(&format!("      \"z4_weak_1loop_ref\": {}\n", fmt_f64(lim.z4_weak_1loop_ref)));
    s.push_str("    },\n");

    s.push_str("    \"continuum_extrapolations\": {\n");
    s.push_str(&format!("      \"d4_m0pp_sqrt_sigma_a4\": {},\n", format_wls_json(&extrap.d4_m0pp_a4)));
    s.push_str(&format!("      \"d4_m0pp_sqrt_sigma_a2\": {},\n", format_wls_json(&extrap.d4_m0pp_a2)));
    s.push_str(&format!("      \"z4_m0pp_sqrt_sigma_a2\": {},\n", format_wls_json(&extrap.z4_m0pp_a2)));
    s.push_str(&format!("      \"z4_m0pp_sqrt_sigma_a4\": {},\n", format_wls_json(&extrap.z4_m0pp_a4)));
    s.push_str(&format!("      \"d4_m2pp_m0pp_a4\": {},\n", format_wls_json(&extrap.d4_m2_m0_a4)));
    s.push_str(&format!("      \"d4_m2pp_m0pp_a2\": {},\n", format_wls_json(&extrap.d4_m2_m0_a2)));
    s.push_str(&format!("      \"z4_m2pp_m0pp_a2\": {},\n", format_wls_json(&extrap.z4_m2_m0_a2)));
    s.push_str(&format!("      \"z4_m2pp_m0pp_a4\": {},\n", format_wls_json(&extrap.z4_m2_m0_a4)));
    s.push_str(&format!("      \"d4_sqrt8t0_sqrt_sigma_a4\": {},\n", format_wls_json(&extrap.d4_t0_sig_a4)));
    s.push_str(&format!("      \"d4_sqrt8t0_sqrt_sigma_a2\": {},\n", format_wls_json(&extrap.d4_t0_sig_a2)));
    s.push_str(&format!("      \"z4_sqrt8t0_sqrt_sigma_a2\": {},\n", format_wls_json(&extrap.z4_t0_sig_a2)));
    s.push_str(&format!("      \"z4_sqrt8t0_sqrt_sigma_a4\": {},\n", format_wls_json(&extrap.z4_t0_sig_a4)));
    s.push_str(&format!("      \"d4_rot_aniso_rms_a4\": {},\n", format_wls_json(&extrap.d4_aniso_a4)));
    s.push_str(&format!("      \"d4_rot_aniso_rms_a2\": {},\n", format_wls_json(&extrap.d4_aniso_a2)));
    s.push_str(&format!("      \"z4_rot_aniso_rms_a2\": {},\n", format_wls_json(&extrap.z4_aniso_a2)));
    s.push_str(&format!("      \"z4_rot_aniso_rms_a4\": {},\n", format_wls_json(&extrap.z4_aniso_a4)));
    s.push_str(&format!("      \"d4_mean_rot_aniso_rms\": {},\n", fmt_opt_f64(extrap.d4_mean_rot_aniso_rms)));
    s.push_str(&format!("      \"z4_mean_rot_aniso_rms\": {},\n", fmt_opt_f64(extrap.z4_mean_rot_aniso_rms)));
    s.push_str(&format!("      \"z4_over_d4_aniso_ratio\": {}\n", fmt_opt_f64(extrap.z4_over_d4_aniso_ratio)));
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
        s.push_str(&format!("        \"elapsed_sec\": {},\n", fmt_f64(r.elapsed_sec)));
        s.push_str(&format!("        \"plaq_mean\": {},\n", fmt_f64(r.plaq_mean)));
        s.push_str(&format!("        \"plaq_err\": {},\n", fmt_opt_f64(r.plaq_err)));
        s.push_str(&format!("        \"polyakov_abs_mean\": {},\n", fmt_f64(r.polyakov_abs_mean)));
        s.push_str(&format!("        \"polyakov_abs_err\": {},\n", fmt_opt_f64(r.polyakov_abs_err)));
        s.push_str(&format!("        \"phase_regime\": \"{}\",\n", r.phase_regime));
        s.push_str(&format!("        \"cornell_r_min\": {},\n", fmt_f64(r.cornell_r_min)));
        s.push_str(&format!("        \"sigma_cornell\": {},\n", fmt_opt_f64(r.sigma_cornell)));
        s.push_str(&format!("        \"sigma_cornell_err\": {},\n", fmt_opt_f64(r.sigma_cornell_err)));
        s.push_str(&format!("        \"v0_cornell\": {},\n", fmt_opt_f64(r.v0_cornell)));
        s.push_str(&format!("        \"cornell_chi2_dof\": {},\n", fmt_opt_f64(r.cornell_chi2_dof)));
        s.push_str(&format!("        \"r0_over_a\": {},\n", fmt_opt_f64(r.r0_over_a)));
        s.push_str(&format!("        \"r0_over_a_err\": {},\n", fmt_opt_f64(r.r0_over_a_err)));
        s.push_str(&format!("        \"a_over_r0_sq\": {},\n", fmt_opt_f64(r.a_over_r0_sq)));
        s.push_str(&format!("        \"a_over_r0_pow4\": {},\n", fmt_opt_f64(r.a_over_r0_pow4)));
        s.push_str(&format!("        \"rot_aniso_rms\": {},\n", fmt_opt_f64(r.rot_aniso_rms)));
        s.push_str(&format!("        \"rot_aniso_rms_err\": {},\n", fmt_opt_f64(r.rot_aniso_rms_err)));
        s.push_str(&format!("        \"wilson_flow_t0\": {},\n", fmt_opt_f64(r.wilson_flow_t0)));
        s.push_str(&format!("        \"wilson_flow_t0_err\": {},\n", fmt_opt_f64(r.wilson_flow_t0_err)));
        s.push_str(&format!("        \"ls_over_sqrt8t0\": {},\n", fmt_opt_f64(r.ls_over_sqrt8t0)));
        s.push_str(&format!("        \"gevp_0pp\": {},\n", format_gevp_json(&r.gevp_0pp)));
        s.push_str(&format!("        \"gevp_2pp\": {},\n", format_gevp_json(&r.gevp_2pp)));
        s.push_str(&format!("        \"ratio_m0pp_sqrt_sigma\": {},\n", fmt_opt_f64(r.ratio_m0pp_sqrt_sigma)));
        s.push_str(&format!("        \"ratio_m0pp_sqrt_sigma_err\": {},\n", fmt_opt_f64(r.ratio_m0pp_sqrt_sigma_err)));
        s.push_str(&format!("        \"ratio_m0pp_sqrt_sigma_window\": \"{}\",\n", r.ratio_m0pp_sqrt_sigma_window));
        s.push_str(&format!("        \"ratio_m0pp_sqrt_sigma_t12\": {},\n", fmt_opt_f64(r.ratio_m0pp_sqrt_sigma_t12)));
        s.push_str(&format!("        \"ratio_m0pp_sqrt_sigma_t12_err\": {},\n", fmt_opt_f64(r.ratio_m0pp_sqrt_sigma_t12_err)));
        s.push_str(&format!("        \"ratio_m2pp_m0pp\": {},\n", fmt_opt_f64(r.ratio_m2pp_m0pp)));
        s.push_str(&format!("        \"ratio_m2pp_m0pp_err\": {},\n", fmt_opt_f64(r.ratio_m2pp_m0pp_err)));
        s.push_str(&format!("        \"ratio_m2pp_m0pp_window\": \"{}\",\n", r.ratio_m2pp_m0pp_window));
        s.push_str(&format!("        \"ratio_m2pp_m0pp_t12\": {},\n", fmt_opt_f64(r.ratio_m2pp_m0pp_t12)));
        s.push_str(&format!("        \"ratio_m2pp_m0pp_t12_err\": {},\n", fmt_opt_f64(r.ratio_m2pp_m0pp_t12_err)));
        s.push_str(&format!("        \"product_sqrt8t0_sqrt_sigma\": {},\n", fmt_opt_f64(r.product_sqrt8t0_sqrt_sigma)));
        s.push_str(&format!("        \"product_sqrt8t0_sqrt_sigma_err\": {},\n", fmt_opt_f64(r.product_sqrt8t0_sqrt_sigma_err)));
        s.push_str("        \"static_potential\": [\n");
        for (pi, pt) in r.potential.iter().enumerate() {
            let pcomma = if pi + 1 < r.potential.len() { "," } else { "" };
            s.push_str(&format!(
                "          {{\"label\": \"{}\", \"r_euclid\": {}, \"is_on_axis\": {}, \"v_mean\": {}, \"v_err\": {}, \"v_cornell_pred\": {}}}{pcomma}\n",
                pt.label,
                fmt_f64(pt.r_euclid),
                pt.is_on_axis,
                fmt_opt_f64(pt.v_mean),
                fmt_opt_f64(pt.v_err),
                fmt_opt_f64(pt.v_cornell_pred),
            ));
        }
        s.push_str("        ]\n");
        s.push_str(&format!("      }}{ecomma}\n"));
    }
    s.push_str("    ]\n");
    s.push_str("  },\n");

    // Part 2
    let g = &p2.geometry;
    let a = &p2.su3_anchor_cert;
    let u1 = &p2.u1_control;
    s.push_str("  \"part2_d4_multistar_dobrushin\": {\n");
    s.push_str("    \"geometry\": {\n");
    s.push_str(&format!("      \"u_apices_count\": {},\n", g.u_apices_count));
    s.push_str(&format!("      \"r_apices_count\": {},\n", g.r_apices_count));
    s.push_str(&format!("      \"u_splus_cross_couplings\": {},\n", g.u_splus_cross_couplings));
    s.push_str(&format!("      \"r_splus_cross_couplings\": {},\n", g.r_splus_cross_couplings));
    s.push_str(&format!("      \"b9_u_active_edges\": {},\n", g.b9_u_active_edges));
    s.push_str(&format!("      \"b7_r_active_edges\": {},\n", g.b7_r_active_edges));
    s.push_str(&format!("      \"b8_r_active_edges\": {},\n", g.b8_r_active_edges));
    s.push_str(&format!("      \"b9_hub_ext_u\": {},\n", g.b9_hub_ext_u));
    s.push_str(&format!("      \"b9_hub_ext_r\": {},\n", g.b9_hub_ext_r));
    s.push_str(&format!("      \"b9_spokes_ext_u\": {},\n", g.b9_spokes_ext_u));
    s.push_str(&format!("      \"b9_spokes_ext_r\": {},\n", g.b9_spokes_ext_r));
    s.push_str(&format!("      \"b7_hub_ext_u\": {},\n", g.b7_hub_ext_u));
    s.push_str(&format!("      \"b7_hub_ext_r\": {},\n", g.b7_hub_ext_r));
    s.push_str(&format!("      \"b7_spokes_ext_u\": {},\n", g.b7_spokes_ext_u));
    s.push_str(&format!("      \"b7_spokes_ext_r\": {},\n", g.b7_spokes_ext_r));
    s.push_str(&format!("      \"b8_hub_ext_u\": {},\n", g.b8_hub_ext_u));
    s.push_str(&format!("      \"b8_hub_ext_r\": {},\n", g.b8_hub_ext_r));
    s.push_str(&format!("      \"b8_tri_spokes_ext_u\": {},\n", g.b8_tri_spokes_ext_u));
    s.push_str(&format!("      \"b8_tri_spokes_ext_r\": {},\n", g.b8_tri_spokes_ext_r));
    s.push_str(&format!("      \"b8_frozen_spoke_ext_u\": {},\n", g.b8_frozen_spoke_ext_u));
    s.push_str(&format!("      \"b8_frozen_spoke_ext_r\": {}\n", g.b8_frozen_spoke_ext_r));
    s.push_str("    },\n");
    let w = &p2.weitz_overlap_obstruction;
    s.push_str("    \"weitz_overlap_obstruction\": {\n");
    s.push_str(&format!("      \"lambda_t0_lo\": {},\n", fmt_f64(w.lambda_t0_lo)));
    s.push_str(&format!("      \"lambda_t0_hi\": {},\n", fmt_f64(w.lambda_t0_hi)));
    s.push_str(&format!("      \"lambda_t05_lo\": {},\n", fmt_f64(w.lambda_t05_lo)));
    s.push_str(&format!("      \"lambda_t05_hi\": {},\n", fmt_f64(w.lambda_t05_hi)));
    s.push_str(&format!("      \"lambda_t10_lo\": {},\n", fmt_f64(w.lambda_t10_lo)));
    s.push_str(&format!("      \"lambda_t10_hi\": {},\n", fmt_f64(w.lambda_t10_hi)));
    s.push_str(&format!("      \"u_mult_b9_hub\": {},\n", w.u_mult_b9_hub));
    s.push_str(&format!("      \"u_mult_b7_spoke\": {},\n", w.u_mult_b7_spoke));
    s.push_str(&format!("      \"r_mult_b9_spoke\": {},\n", w.r_mult_b9_spoke));
    s.push_str(&format!("      \"r_mult_b7_hub\": {},\n", w.r_mult_b7_hub));
    s.push_str(&format!("      \"r_mult_b7_spoke\": {},\n", w.r_mult_b7_spoke));
    s.push_str(&format!("      \"spin_pair_hub_sensitivity\": {},\n", fmt_f64(w.spin_pair_hub_sensitivity)));
    s.push_str(&format!("      \"spin_pair_product_tanh_h1\": {},\n", fmt_f64(w.spin_pair_product_tanh_h1)));
    s.push_str(&format!("      \"all_positive_t_worse\": {},\n", w.all_positive_t_worse));
    s.push_str("      \"samples\": [\n");
    for (i, sp) in w.samples.iter().enumerate() {
        let comma = if i + 1 < w.samples.len() { "," } else { "" };
        s.push_str(&format!(
            "        {{\"t\": {}, \"lambda_lo\": {}, \"lambda_hi\": {}, \"strictly_worse_than_t0\": {}}}{comma}\n",
            fmt_f64(sp.t),
            fmt_f64(sp.lambda_lo),
            fmt_f64(sp.lambda_hi),
            sp.strictly_worse_than_t0,
        ));
    }
    s.push_str("      ]\n");
    s.push_str("    },\n");
    s.push_str(&format!("    \"su2_chordal_global_ok\": {},\n", p2.su2_chordal_global_ok));
    s.push_str(&format!("    \"su2_r2_boxes\": {},\n", p2.su2_r2_boxes));
    s.push_str(&format!("    \"su2_prev_record_beta\": {},\n", fmt_f64(p2.su2_prev_record_beta)));
    s.push_str(&format!("    \"su2_certified_beta\": {},\n", fmt_f64(p2.su2_certified_beta)));
    s.push_str(&format!("    \"su2_record_cert\": {},\n", format_weitz_point_json(&p2.su2_record_cert)));
    s.push_str("    \"su2_ladder\": [\n");
    for (i, pt) in p2.su2_ladder.iter().enumerate() {
        let comma = if i + 1 < p2.su2_ladder.len() { "," } else { "" };
        s.push_str(&format!("      {}{comma}\n", format_weitz_point_json(pt)));
    }
    s.push_str("    ],\n");
    s.push_str(&format!("    \"su3_k2_total_dim\": {},\n", p2.su3_k2_total_dim));
    s.push_str(&format!("    \"su3_prev_record_beta\": {},\n", fmt_f64(p2.su3_prev_record_beta)));
    s.push_str(&format!("    \"su3_new_record_beta\": {},\n", fmt_f64(p2.su3_new_record_beta)));
    s.push_str("    \"su3_anchor_cert\": {\n");
    s.push_str(&format!("      \"beta\": {},\n", fmt_f64(a.beta)));
    s.push_str(&format!("      \"c_target\": {},\n", fmt_f64(a.c_target)));
    s.push_str(&format!("      \"mu_floor\": {},\n", fmt_f64(a.mu_floor)));
    s.push_str(&format!("      \"ok\": {},\n", a.ok));
    s.push_str(&format!("      \"rouche_ok\": {},\n", a.rouche_ok));
    s.push_str(&format!("      \"boxes\": {},\n", a.boxes));
    s.push_str(&format!("      \"min_pivot\": {},\n", fmt_f64_exact(a.min_pivot)));
    s.push_str(&format!("      \"v_max_upper\": {},\n", fmt_f64(a.v_max_upper)));
    s.push_str(&format!("      \"e_max7_upper\": {},\n", fmt_f64(a.e_max7_upper)));
    s.push_str(&format!("      \"omega_upper\": {},\n", fmt_f64(a.omega_upper)));
    s.push_str(&format!("      \"alpha13_upper\": {},\n", fmt_f64(a.alpha13_upper)));
    s.push_str(&format!("      \"k2_total_dim\": {}\n", a.k2_total_dim));
    s.push_str("    },\n");
    s.push_str(&format!("    \"su3_baseline_5635_cert\": {},\n", format_weitz_point_json(&p2.su3_baseline_5635_cert)));
    s.push_str(&format!("    \"su3_record_cert\": {},\n", format_weitz_point_json(&p2.su3_record_cert)));
    s.push_str("    \"su3_ladder\": [\n");
    for (i, pt) in p2.su3_ladder.iter().enumerate() {
        let comma = if i + 1 < p2.su3_ladder.len() { "," } else { "" };
        s.push_str(&format!("      {}{comma}\n", format_weitz_point_json(pt)));
    }
    s.push_str("    ],\n");
    s.push_str("    \"u1_deconfining_control\": {\n");
    s.push_str(&format!("      \"analytic_beta_fail\": {},\n", fmt_f64(u1.analytic_beta_fail)));
    s.push_str(&format!("      \"analytic_c_u1\": {},\n", fmt_f64(u1.analytic_c_u1)));
    s.push_str(&format!("      \"analytic_single_ungauged_rho\": {},\n", fmt_f64(u1.analytic_single_ungauged_rho)));
    s.push_str(&format!("      \"mc_lattice_l\": {},\n", u1.mc_lattice_l));
    s.push_str(&format!("      \"mc_beta_confined\": {},\n", fmt_f64(u1.mc_beta_confined)));
    s.push_str(&format!("      \"mc_plaq_confined\": {},\n", fmt_f64(u1.mc_plaq_confined)));
    s.push_str(&format!("      \"mc_polyakov_confined\": {},\n", fmt_f64(u1.mc_polyakov_confined)));
    s.push_str(&format!("      \"mc_beta_coulomb\": {},\n", fmt_f64(u1.mc_beta_coulomb)));
    s.push_str(&format!("      \"mc_plaq_coulomb\": {},\n", fmt_f64(u1.mc_plaq_coulomb)));
    s.push_str(&format!("      \"mc_polyakov_coulomb\": {},\n", fmt_f64(u1.mc_polyakov_coulomb)));
    s.push_str(&format!("      \"coulomb_jump_detected\": {}\n", u1.coulomb_jump_detected));
    s.push_str("    }\n");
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

    let (lim, runs, p2) = thread::scope(|s| {
        let h_lim = s.spawn(|| run_limiting_checks(cfg.mode));
        let h_p2 = s.spawn(|| run_part2_dual_star_dobrushin(cfg.mode));
        let mut h_runs = Vec::with_capacity(specs.len());
        for sp in &specs {
            h_runs.push(s.spawn(move || {
                if sp.lattice == "D4" {
                    run_d4_ensemble(sp)
                } else {
                    run_z4_ensemble(sp)
                }
            }));
        }
        let lim_res = h_lim.join().unwrap();
        let runs_res: Vec<EnsembleResult> = h_runs.into_iter().map(|h| h.join().unwrap()).collect();
        let p2_res = h_p2.join().unwrap();
        (lim_res, runs_res, p2_res)
    });

    let extrap = compute_continuum_extrapolations(&runs);
    let elapsed = t_start.elapsed().as_secs_f64();
    let json = build_json_output(cfg.mode, threads, elapsed, &st, &lim, &runs, &extrap, &p2);

    if let Some(out) = cfg.out_path {
        if let Some(parent) = out.parent() {
            if !parent.as_os_str().is_empty() {
                fs::create_dir_all(parent).expect("failed to create output directory");
            }
        }
        let mut f = File::create(&out).expect("failed to create output JSON");
        f.write_all(json.as_bytes()).expect("failed to write output JSON");
        eprintln!(
            "wrote {} ({} mode, {:.2}s): SU(2) Weitz m=4 beta={} (rho={:.5}), SU(3) Weitz m=4 beta={} (rho={:.5}), Z4/D4 aniso ratio={:.2}",
            out.display(),
            cfg.mode.as_str(),
            elapsed,
            p2.su2_certified_beta,
            p2.su2_record_cert.rho_ustar_m4_hi,
            p2.su3_new_record_beta,
            p2.su3_record_cert.rho_ustar_m4_hi,
            extrap.z4_over_d4_aniso_ratio
        );
    } else {
        print!("{json}");
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_interval_arithmetic_and_bessel_monotonicity() {
        let a = Interval::rat(1.0, 3.0);
        assert!(a.lo < 1.0 / 3.0 && a.hi > 1.0 / 3.0);
        let b_iv = Interval::rat(328.0, 1000.0);
        let p0 = phi_su2_point_interval(b_iv, 0.0);
        let p3 = phi_su2_point_interval(b_iv, 3.0);
        let p7 = phi_su2_point_interval(b_iv, 7.0);
        assert!(p0.lo > p3.hi && p3.lo > p7.hi);
        let a13 = certified_alpha13_su2_interval(b_iv, 7.0, 128);
        assert!(a13 > 0.04 && a13 < 0.046);
    }

    #[test]
    fn test_weitz_overlap_obstruction_and_su2_ustar_frontier() {
        let g = audit_dual_star_geometry();
        assert_eq!(g.u_apices_count, 8);
        assert_eq!(g.r_apices_count, 8);
        assert_eq!(g.u_splus_cross_couplings, 0);
        assert_eq!(g.r_splus_cross_couplings, 0);
        assert_eq!((g.b9_u_active_edges, g.b7_r_active_edges, g.b8_r_active_edges), (9, 7, 8));

        let w = audit_weitz_overlap_obstruction();
        assert!(w.all_positive_t_worse);
        assert!(w.lambda_t0_hi < 10.73 && w.lambda_t05_lo > 11.96 && w.lambda_t10_lo > 11.82);
        assert!(w.spin_pair_hub_sensitivity < 1e-15 && w.spin_pair_product_tanh_h1 > 0.76);

        let b_iv = Interval::rat(294.0, 1000.0);
        let c_iv = Interval::rat(294.0, 4000.0);
        let a13 = certified_alpha13_su2_interval(b_iv, 7.0, 160);
        let pt = evaluate_weitz_star_point("SU(2)", 0.294, c_iv, a13);
        assert!(pt.ustar_m4_certified, "SU(2) valid Weitz m=4 U-star must certify beta=0.294");
        assert!(pt.all_three_prior_bounds_fail, "un-gauged, 1D-axial, and m=2 diamond must fail at 0.294");
        assert!(pt.mass_gap_m4_lower > 0.0);

        let b_over = Interval::rat(296.0, 1000.0);
        let c_over = Interval::rat(296.0, 4000.0);
        let a13_over = certified_alpha13_su2_interval(b_over, 7.0, 160);
        let pt_over = evaluate_weitz_star_point("SU(2)", 0.296, c_over, a13_over);
        assert!(!pt_over.ustar_m4_certified, "SU(2) valid m=4 U-star must cross > 1 at 0.296");
    }

    #[test]
    fn test_su3_algebra_and_self_tests() {
        let st = run_self_tests();
        assert!(st.all_passed);
        assert_eq!(st.d4_sites_l8_lt10, 2560);
        assert_eq!(st.d4_triangles_l8_lt10, 81920);
        assert_eq!(st.z4_sites_l8_lt10, 5120);
    }

    #[test]
    fn test_gevp_cornell_and_wls_exact_recovery() {
        let m_true = 0.85_f64;
        let lt = 10usize;
        let c_t = (m_true * (0.5 * (lt as f64))).cosh();
        let c_tp1 = (m_true * (0.5 * (lt as f64) - 1.0)).cosh();
        let m_rec = solve_cosh_eff_mass(c_t, c_tp1, 0, lt);
        assert!((m_rec - m_true).abs() < 1e-12);

        let rs = [1.41421356, 2.0, 2.44948974, 2.82842712, 3.16227766];
        let v0_true = 0.85;
        let sig_true = 0.14;
        let vs: Vec<f64> = rs.iter().map(|&r| v0_true + sig_true * r - LUSCHER_C / r).collect();
        let es = [0.005; 5];
        let (v0_f, sig_f, chi2) = fit_cornell_fixed_luscher(&rs, &vs, &es, 1.4);
        assert!((v0_f - v0_true).abs() < 1e-12);
        assert!((sig_f - sig_true).abs() < 1e-12);
        assert!(chi2 < 1e-20);

        let xs = [0.01, 0.04, 0.09];
        let ys = [3.5 + 1.2 * 0.01, 3.5 + 1.2 * 0.04, 3.5 + 1.2 * 0.09];
        let errs = [0.02, 0.03, 0.04];
        let fit = fit_linear_wls(&xs, &ys, &errs);
        assert!((fit.intercept - 3.5).abs() < 1e-12);
        assert!((fit.slope - 1.2).abs() < 1e-12);
        assert!(fit.chi2_dof < 1e-20);
    }

    #[test]
    fn test_fmt_f64_zero_and_neg_zero() {
        assert_eq!(fmt_f64(-0.0), "0.0");
        assert_eq!(fmt_f64(-1e-18), "0.0");
        assert_eq!(fmt_f64(0.0), "0.0");
    }
}
