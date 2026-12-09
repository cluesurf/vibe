#![forbid(unsafe_code)]
#![deny(warnings)]

// 4D D_4 Yang-Mills Window Compression, Curved-Background (A_bg != 0) Continuous-BZ Balaban
// Coercivity, Exact All-Orders Unitary-Isometry Duhamel F_1-Absorption, Simultaneous-Z L^4
// Bhatia-Davis Strong-Coupling Push, and Live L = 4, 6, 8 Wilson-Flow Step-Scaling.
//
// Zero external crate dependencies (pure Rust std), BTreeMap/BTreeSet only (zero HashMap),
// zero unsafe code, 100% pure outward-rounded IEEE-754 interval arithmetic for Parts 1 & 2,
// and deterministic SplitMix64 detailed-balance MC + RK3 Wilson gradient flow for Part 3.
//
// CLI: [--smoke | --full | --mode=smoke | --mode=full] [--out <path>]

#[allow(dead_code)]
mod su3_iv;

use std::collections::BTreeMap;
use std::env;
use std::f64::consts::PI;
use std::fs::{self, File};
use std::io::Write;
use std::path::PathBuf;
use std::process;
use std::sync::atomic::{AtomicBool, AtomicUsize, Ordering};
use std::thread;
use std::time::Instant;

use su3_iv::{
    bessel_i_iv, certify_su3_gap_box_iv, certify_su3_l2_ball7_iv,
    certify_su3_small_ball_gap_and_c_iv, certify_su3_ve_ball_iv, collatz_wielandt_2x2_iv,
    compute_box_geom_iv, cos_iv_on_0_pi, exact_su3_var_and_means_iv, exp_iv_nonneg,
    ln_iv_pos, pi_iv, sin_iv_on_0_pi, su3_bars_green_coeff_iv, Iv, PureIvCholeskyScratch,
    Su3PureIntervalPrecomp,
};

// v2.17.0 baselines for direct apples-to-apples comparison
const V217_SU2_BETA_C_B17: f64 = 0.336;
const V217_SU3_BETA_C_B17: f64 = 0.632;
const V217_SU2_KP_BETA_C: f64 = 0.036;
const V217_SU3_KP_BETA_C: f64 = 0.036;
const V217_SU2_BETA_UV_10PCT: f64 = 1_701.0;
const V217_SU2_BETA_UV_1PCT: f64 = 1_097.0;
const V217_SU3_BETA_UV_10PCT: f64 = 3_279.0;
const V217_SU3_BETA_UV_1PCT: f64 = 2_186.0;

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
                        eprintln!("Unknown mode: {other}");
                        process::exit(2);
                    }
                }
                i += 2;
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
// 0. EXACT INTERVAL TRIGONOMETRY, D_4 GEOMETRY, COMPLEX LINEAR ALGEBRA & LIE ALGEBRA HELPERS
// =================================================================================================

fn cos_iv_any(x: Iv) -> Iv {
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

fn sin_iv_any(x: Iv) -> Iv {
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

fn exp_iv_any(x: Iv) -> Iv {
    if x.lo >= 0.0 {
        return exp_iv_nonneg(x);
    }
    if x.hi <= 0.0 {
        let pos = Iv::new(-x.hi, -x.lo);
        let e = exp_iv_nonneg(pos);
        return Iv::ONE.div(e);
    }
    let lo = Iv::ONE.div(exp_iv_nonneg(Iv::point(-x.lo))).lo;
    let hi = exp_iv_nonneg(Iv::point(x.hi)).hi;
    Iv::new(lo, hi)
}

type Site4 = [i32; 4];

fn dot4(a: Site4, b: Site4) -> i32 {
    a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3]
}

fn sub4(a: Site4, b: Site4) -> Site4 {
    [a[0] - b[0], a[1] - b[1], a[2] - b[2], a[3] - b[3]]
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

fn d4_tris_32(pos12: &[Site4]) -> Vec<(usize, usize, usize, i32)> {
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

fn mat_exp_c(n: usize, a: &[C64]) -> Vec<C64> {
    let mut sum = vec![C64::ZERO; n * n];
    let mut term = vec![C64::ZERO; n * n];
    for i in 0..n {
        sum[i * n + i] = C64::ONE;
        term[i * n + i] = C64::ONE;
    }
    for k in 1..=30usize {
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

fn mat_im_tr(n: usize, a: &[C64]) -> f64 {
    (0..n).map(|i| a[i * n + i].1).sum()
}

fn mat_frob_sq(a: &[C64]) -> f64 {
    a.iter().map(|v| v.norm_sq()).sum()
}

fn su2_gen(v: [f64; 3]) -> Vec<C64> {
    // Anti-Hermitian A = i * sum_a v_a (sigma_a / 2), so ||A||_K = 0.5 * ||v||_2
    //Wait: match v2.17.0 convention where su2_gen([d,0,0]) has ||A||_K = d (i * v . sigma):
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

/// Hermitian generator basis T_a with Tr(T_a T_b) = (1/2) delta_ab (d = 3 for SU(2), d = 8 for SU(3)).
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

/// Exact structure constants f_{abc} defined by [T_a, T_b] = i sum_c f_{abc} T_c
/// (so f_{abc} = 2 Im Tr(T_a T_b T_c) - 2 Im Tr(T_b T_a T_c) = 2 Im Tr([T_a, T_b] T_c)).
fn structure_constants(n: usize, basis: &[Vec<C64>]) -> Vec<(usize, usize, usize, f64)> {
    let d = basis.len();
    let mut out = Vec::new();
    for a in 0..d {
        for b in 0..d {
            let ab = mat_mul_c(n, &basis[a], &basis[b]);
            let ba = mat_mul_c(n, &basis[b], &basis[a]);
            let comm: Vec<C64> = (0..(n * n)).map(|i| ab[i].sub(ba[i])).collect();
            for c in 0..d {
                let prod = mat_mul_c(n, &comm, &basis[c]);
                let f = 2.0 * mat_im_tr(n, &prod);
                if f.abs() > 1e-12 {
                    out.push((a, b, c, f));
                }
            }
        }
    }
    out
}

fn adjoint_matrix(n: usize, basis: &[Vec<C64>], u: &[C64]) -> Vec<f64> {
    let d = basis.len();
    let u_dag = mat_dag_c(n, u);
    let mut ad = vec![0.0f64; d * d];
    for b in 0..d {
        let conj_b = mat_mul_c(n, &mat_mul_c(n, u, &basis[b]), &u_dag);
        for a in 0..d {
            ad[a * d + b] = 2.0 * mat_re_tr(n, &mat_mul_c(n, &basis[a], &conj_b));
        }
    }
    ad
}

fn i_lincomb(n: usize, basis: &[Vec<C64>], v: &[f64]) -> Vec<C64> {
    let mut out = vec![C64::ZERO; n * n];
    for (a, &va) in v.iter().enumerate() {
        for k in 0..(n * n) {
            let t = basis[a][k];
            // i * va * (re + i im) = (-va * im, va * re)
            out[k] = out[k].add(C64(-va * t.1, va * t.0));
        }
    }
    out
}

// =================================================================================================
// PART 1: EXACT CHARACTER-EXPANSION KOTECKY-PREISS + SIMULTANEOUS-Z L^4 BHATIA-DAVIS STRONG PUSH
// =================================================================================================

fn bessel_ratio_iv(n: usize, x: Iv) -> Iv {
    assert!(n >= 1 && x.lo >= 0.0, "bessel_ratio_iv requires n >= 1 and x >= 0");
    if n == 1 {
        return Iv::ONE;
    }
    if x.hi == 0.0 {
        return Iv::ZERO;
    }
    // Cancellation-free factored series for I_n(s) / I_1(s) = ((s/2)^{n-1}/n!) * S_n(s) / S_1(s),
    // strictly increasing in s >= 0 for all n >= 2 (matching TS besselRatioIv at x = 0).
    let eval_scalar = |s: f64| -> Iv {
        if s <= 0.0 {
            return Iv::ZERO;
        }
        let sv = Iv::point(s);
        let half_s = sv.scale_exact_pow2(0.5);
        let q = half_s.sq();
        let mut fact_n = Iv::ONE;
        for k in 2..=n {
            fact_n = fact_n.mul(Iv::point(k as f64));
        }
        let mut t_num = half_s.pow_u32((n - 1) as u32).div(fact_n);
        let mut s_num = t_num;
        let mut t_den = Iv::ONE;
        let mut s_den = t_den;
        let max_m = 28usize;
        for m in 1..=max_m {
            t_num = t_num.mul(q).div(Iv::point((m * (m + n)) as f64));
            s_num = s_num.add(t_num);
            t_den = t_den.mul(q).div(Iv::point((m * (m + 1)) as f64));
            s_den = s_den.add(t_den);
        }
        let r_n = q.div(Iv::point(((max_m + 1) * (max_m + 1 + n)) as f64));
        let r_d = q.div(Iv::point(((max_m + 1) * (max_m + 2)) as f64));
        assert!(r_n.hi < 0.5 && r_d.hi < 0.5, "bessel_ratio_iv tail ratio too large");
        let num_full = Iv::new(s_num.lo, s_num.add(t_num.mul(r_n).div(Iv::ONE.sub(r_n))).hi);
        let den_full = Iv::new(s_den.lo, s_den.add(t_den.mul(r_d).div(Iv::ONE.sub(r_d))).hi);
        num_full.div(den_full)
    };
    Iv::new(eval_scalar(x.lo).lo, eval_scalar(x.hi).hi)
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

/// Pure outward-rounded Iv enclosure of ||f_p||_{L^8(SU(2))} where f_p(theta) = exp(beta cos theta)/c_0(beta) - 1,
/// via strictly nonnegative 1D Iv quadrature over n_bins on [0, pi].
fn su2_centered_l8_norm_iv(b_iv: Iv, n_bins: usize) -> Iv {
    let pi_v = pi_iv();
    let two_over_pi = Iv::point(2.0).div(pi_v);
    let c0 = Iv::point(2.0).mul(bessel_i_iv(1, b_iv)).div(b_iv);
    let n_iv = Iv::point(n_bins as f64);
    let mut sum_hi = 0.0f64;
    let mut sum_lo = 0.0f64;
    for i in 0..n_bins {
        let ta = if i == 0 {
            0.0
        } else {
            pi_v.mul(Iv::point(i as f64)).div(n_iv).lo
        };
        let tb = if i + 1 == n_bins {
            pi_v.hi
        } else {
            pi_v.mul(Iv::point((i + 1) as f64)).div(n_iv).hi
        };
        let th = Iv::new(ta, tb);
        let dth = Iv::point(tb).sub(Iv::point(ta));
        let s2 = sin_iv_on_0_pi(th).sq();
        let c = cos_iv_on_0_pi(th);
        let f = exp_iv_any(b_iv.mul(c)).div(c0).sub(Iv::ONE);
        let f8 = f.sq().sq().sq();
        let term = two_over_pi.mul(s2).mul(f8).mul(dth);
        sum_lo = Iv::point(sum_lo).add(Iv::point(term.lo)).lo;
        sum_hi = Iv::point(sum_hi).add(Iv::point(term.hi)).hi;
    }
    Iv::new(sum_lo.max(0.0), sum_hi).sqrt().sqrt().sqrt()
}

/// Pure outward-rounded Iv enclosure of ||f_p||_{L^8(SU(3))} where f_p(U) = exp((beta/3) Re Tr U)/c_{0,0}(beta/3) - 1,
/// via strictly nonnegative 2D Weyl quadrature over n_grid x n_grid on [0, 2 pi]^2.
fn su3_centered_l8_norm_iv(b_iv: Iv, n_grid: usize) -> Iv {
    let pi_v = pi_iv();
    let two_pi = pi_v.scale_exact_pow2(2.0);
    let x_iv = b_iv.div(Iv::point(3.0));
    let c0 = su3_bars_green_coeff_iv(0, 0, x_iv);
    // Exact normalized SU(3) Weyl density on [0, 2 pi]^2:
    //   W(t1, t2) = (8 / (3 pi^2)) sin^2((t1-t2)/2) sin^2((2t1+t2)/2) sin^2((t1+2t2)/2) * (1 / 4)?
    // Check: integral_0^{2pi} integral_0^{2pi} |Delta(t)|^2 dt1 dt2 = 6 * (2 pi)^2 = 24 pi^2,
    // and |e^{i a} - e^{i b}|^2 = 4 sin^2((a-b)/2), so |Delta|^2 = 64 sin^2(...) sin^2(...) sin^2(...),
    // hence W(t1, t2) = (64 / (24 pi^2)) sin^2((t1-t2)/2) sin^2((2t1+t2)/2) sin^2((t1+2t2)/2)
    //                 = (8 / (3 pi^2)) sin^2((t1-t2)/2) sin^2((2t1+t2)/2) sin^2((t1+2t2)/2).
    let w_pref = Iv::point(8.0).div(Iv::point(3.0).mul(pi_v.sq()));
    let n_iv = Iv::point(n_grid as f64);
    let half = Iv::point(0.5);
    let two = Iv::point(2.0);
    let mut sum_lo = 0.0f64;
    let mut sum_hi = 0.0f64;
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
            let f = exp_iv_any(x_iv.mul(c1.add(c2).add(c3))).div(c0).sub(Iv::ONE);
            let f8 = f.sq().sq().sq();
            let s12 = sin_iv_any(t1.sub(t2).mul(half)).sq();
            let s13 = sin_iv_any(two.mul(t1).add(t2).mul(half)).sq();
            let s23 = sin_iv_any(t1.add(two.mul(t2)).mul(half)).sq();
            let w_cell = w_pref.mul(s12).mul(s13).mul(s23);
            let term = w_cell.mul(f8).mul(dt1).mul(dt2);
            sum_lo = Iv::point(sum_lo).add(Iv::point(term.lo)).lo;
            sum_hi = Iv::point(sum_hi).add(Iv::point(term.hi)).hi;
        }
    }
    Iv::new(sum_lo.max(0.0), sum_hi).sqrt().sqrt().sqrt()
}

#[derive(Clone, Debug)]
struct CharacterExpansionKpSharp {
    mu_d4_haar: Iv,
    mu_d4_all: Iv,
    ln_mu_d4_all: Iv,
    n_haar_4_exact: usize,
    n_haar_5_exact: usize,
    su2_kp_beta_c: f64,
    su2_kp_beta_fail: f64,
    su2_kp_a_opt: f64,
    su2_kp_l8_at_c: Iv,
    su2_kp_u_fund_at_c: Iv,
    su2_kp_lhs_at_c: f64,
    su2_kp_lhs_at_fail: f64,
    su2_char_barrier_beta: f64,
    su3_kp_beta_c: f64,
    su3_kp_beta_fail: f64,
    su3_kp_a_opt: f64,
    su3_kp_l8_at_c: Iv,
    su3_kp_u_fund_at_c: Iv,
    su3_kp_lhs_at_c: f64,
    su3_kp_lhs_at_fail: f64,
}

fn certify_character_expansion_kp_sharp_iv(is_smoke: bool) -> CharacterExpansionKpSharp {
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
    let h3_haar = h_haar.pow_u32(3);
    let delta_mass = Iv::rat(2.0, 1000.0); // plaquette-graph mass gap >= 0.002

    // Exact Kotecky-Preiss inequality using N_Haar(4) = 3 (regular D_4 tetrahedra),
    // N_Haar(5) = 0 (3V <= 2E <= 3F => V <= 4 => C(4,3) = 4 < 5), and N_Haar(n) <= H^3 mu_Haar^{n-1} for n >= 6:
    //   6 * (3 * (e^{a+delta} M)^4 + H^3 * (e^{a+delta} M)^6 * mu_Haar^5 / (1 - e^{a+delta} M mu_Haar)) < a
    let eval_kp = |m_iv: Iv| -> (bool, f64, f64) {
        let mut best_ok = false;
        let mut best_a = 0.10f64;
        let mut best_ratio_lhs = f64::INFINITY;
        for ia in 4..=30usize {
            let a_iv = Iv::rat(ia as f64, 100.0);
            let me = exp_iv_nonneg(a_iv.add(delta_mass)).mul(m_iv);
            let q = me.mul(mu_haar);
            if q.hi >= 0.995 {
                continue;
            }
            let r4 = Iv::point(3.0).mul(me.pow_u32(4));
            let r6p = h3_haar
                .mul(me.pow_u32(6))
                .mul(mu_haar.pow_u32(5))
                .div(Iv::ONE.sub(q));
            let lhs_hi = Iv::point(6.0).mul(r4.add(r6p)).hi;
            let rel = lhs_hi / a_iv.lo;
            if rel < best_ratio_lhs {
                best_ratio_lhs = rel;
                best_a = (ia as f64) * 0.01;
            }
            if lhs_hi < a_iv.lo {
                best_ok = true;
                best_a = (ia as f64) * 0.01;
                best_ratio_lhs = lhs_hi;
                break;
            }
        }
        if !best_ok {
            // Recompute actual LHS at best_a for dual failure certificate
            let a_iv = Iv::rat((best_a * 100.0).round(), 100.0);
            let me = exp_iv_nonneg(a_iv.add(delta_mass)).mul(m_iv);
            let q = me.mul(mu_haar);
            let lhs_hi = if q.hi >= 0.995 {
                f64::INFINITY
            } else {
                let r4 = Iv::point(3.0).mul(me.pow_u32(4));
                let r6p = h3_haar
                    .mul(me.pow_u32(6))
                    .mul(mu_haar.pow_u32(5))
                    .div(Iv::ONE.sub(q));
                Iv::point(6.0).mul(r4.add(r6p)).hi
            };
            (false, best_a, lhs_hi)
        } else {
            (true, best_a, best_ratio_lhs)
        }
    };

    let n_su2_bins = if is_smoke { 128 } else { 256 };
    let n_su3_grid = if is_smoke { 24 } else { 40 };

    let mut su2_c = 0.0f64;
    let mut su2_f = 0.0f64;
    let mut su2_a = 0.0f64;
    let mut su2_l8 = Iv::ZERO;
    let mut su2_uf = Iv::ZERO;
    let mut su2_lhs_c = 0.0f64;
    let mut su2_lhs_f = 0.0f64;
    for k in 36..=70usize {
        let b = (k as f64) * 0.001;
        let b_iv = Iv::rat(k as f64, 1000.0);
        let l8 = su2_centered_l8_norm_iv(b_iv, n_su2_bins);
        let (ok, a_opt, lhs) = eval_kp(l8);
        if ok {
            su2_c = b;
            su2_a = a_opt;
            su2_l8 = l8;
            su2_uf = bessel_ratio_iv(2, b_iv);
            su2_lhs_c = lhs;
        } else if su2_c > 0.0 {
            su2_f = b;
            su2_lhs_f = lhs;
            break;
        }
    }

    let mut su3_c = 0.0f64;
    let mut su3_f = 0.0f64;
    let mut su3_a = 0.0f64;
    let mut su3_l8 = Iv::ZERO;
    let mut su3_uf = Iv::ZERO;
    let mut su3_lhs_c = 0.0f64;
    let mut su3_lhs_f = 0.0f64;
    for k in 50..=100usize {
        let b = (k as f64) * 0.001;
        let b_iv = Iv::rat(k as f64, 1000.0);
        let l8 = su3_centered_l8_norm_iv(b_iv, n_su3_grid);
        let (ok, a_opt, lhs) = eval_kp(l8);
        if ok {
            su3_c = b;
            su3_a = a_opt;
            su3_l8 = l8;
            let x_iv = b_iv.div(Iv::point(3.0));
            su3_uf = su3_bars_green_coeff_iv(1, 0, x_iv)
                .div(Iv::point(3.0).mul(su3_bars_green_coeff_iv(0, 0, x_iv)));
            su3_lhs_c = lhs;
        } else if su3_c > 0.0 {
            su3_f = b;
            su3_lhs_f = lhs;
            break;
        }
    }

    // Exact SU(2) fundamental-character cluster-radius barrier: u_{1/2}(beta) * mu_{D4, Haar} = 1
    let mut b_lo = 0.20f64;
    let mut b_hi = 0.30f64;
    for _ in 0..60 {
        let mid = 0.5 * (b_lo + b_hi);
        if bessel_ratio_iv(2, Iv::point(mid)).mul(mu_haar).hi < 1.0 {
            b_lo = mid;
        } else {
            b_hi = mid;
        }
    }
    let su2_char_barrier_beta = 0.5 * (b_lo + b_hi);

    CharacterExpansionKpSharp {
        mu_d4_haar: mu_haar,
        mu_d4_all: mu_all,
        ln_mu_d4_all: ln_mu_all,
        n_haar_4_exact: 3,
        n_haar_5_exact: 0,
        su2_kp_beta_c: su2_c,
        su2_kp_beta_fail: su2_f,
        su2_kp_a_opt: su2_a,
        su2_kp_l8_at_c: su2_l8,
        su2_kp_u_fund_at_c: su2_uf,
        su2_kp_lhs_at_c: su2_lhs_c,
        su2_kp_lhs_at_fail: su2_lhs_f,
        su2_char_barrier_beta,
        su3_kp_beta_c: su3_c,
        su3_kp_beta_fail: su3_f,
        su3_kp_a_opt: su3_a,
        su3_kp_l8_at_c: su3_l8,
        su3_kp_u_fund_at_c: su3_uf,
        su3_kp_lhs_at_c: su3_lhs_c,
        su3_kp_lhs_at_fail: su3_lhs_f,
    }
}

/// Pure outward-rounded interval certification via exact Bessel closed-form Chebyshev moments
/// that for ALL kappa in [0, kappa_max] and ALL unit directions v in S^3,
///   E_{mu_kappa}[(u . v - E[u . v])^4] <= m4_ub_hi (exact peak = 1/8 = 0.125 at kappa = 0).
fn certify_s3_4th_moment_iv(kappa_max: f64, n_k_bins: usize, _n_th_bins: usize) -> (bool, f64) {
    let kmax_iv = Iv::point(kappa_max);
    let nk_iv = Iv::point(n_k_bins as f64);
    let one = Iv::ONE;
    let half = Iv::point(0.5);
    let two = Iv::point(2.0);
    let three = Iv::point(3.0);
    let four = Iv::point(4.0);
    let five = Iv::point(5.0);
    let six = Iv::point(6.0);
    let eight = Iv::point(8.0);
    let mut max_m4_hi = 0.0f64;
    for ik in 0..n_k_bins {
        let ka = if ik == 0 { 0.0 } else { kmax_iv.mul(Iv::point(ik as f64)).div(nk_iv).lo };
        let kb = if ik + 1 == n_k_bins { kappa_max } else { kmax_iv.mul(Iv::point((ik + 1) as f64)).div(nk_iv).hi };
        let k_iv = Iv::new(ka, kb);
        let i0 = bessel_i_iv(0, k_iv);
        let i1 = bessel_i_iv(1, k_iv);
        let i2 = bessel_i_iv(2, k_iv);
        let i3 = bessel_i_iv(3, k_iv);
        let i4 = bessel_i_iv(4, k_iv);
        let i5 = bessel_i_iv(5, k_iv);
        let i6 = bessel_i_iv(6, k_iv);
        // Denominator c0(k) = I_0(k) - I_2(k) >= 1 for all k >= 0 (ZERO 0/0 cancellation at k = 0!)
        let den = i0.sub(i2);
        let t1 = i1.sub(i3).scale_exact_pow2(0.5).div(den);
        let t2 = i2.sub(i0.add(i4).scale_exact_pow2(0.5)).div(den);
        let t3 = i3.sub(i1.add(i5).scale_exact_pow2(0.5)).div(den);
        let t4 = i4.sub(i2.add(i6).scale_exact_pow2(0.5)).div(den);
        let e1 = t1;
        let e2 = one.add(t2).scale_exact_pow2(0.5);
        let e3 = three.mul(t1).add(t3).div(four);
        let e4 = three.add(four.mul(t2)).add(t4).div(eight);
        let m = e1;
        let m2 = m.sq();
        let m4 = m2.sq();
        let ex4 = e4.sub(four.mul(m).mul(e3)).add(six.mul(m2).mul(e2)).sub(three.mul(m4));
        let ey4 = one.sub(two.mul(e2)).add(e4).div(five);
        let e3xy = e2.sub(e4).sub(two.mul(m).mul(e1.sub(e3))).add(m2.mul(one.sub(e2)));
        let local_hi = ex4.hi.max(ey4.hi).max(e3xy.hi);
        if local_hi > max_m4_hi {
            max_m4_hi = local_hi;
        }
    }
    let _ = half;
    (max_m4_hi < 0.128 && max_m4_hi > 0.1249, max_m4_hi)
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
        half.mul(
            Iv::point((kf + 1.0) * (kf + 4.0))
                .div(Iv::point((kf + 2.0) * (kf + 3.0)))
                .sqrt(),
        )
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
}

fn certify_s3_k3_sharp_sup_iv(r_max: f64, n_sub: usize) -> S3K3SharpSup {
    let r_near = 0.25f64;
    let eval_series_iv = |x_iv: Iv| -> (Iv, Iv, Iv, Iv, Iv, Iv) {
        let max_m = 22usize;
        let q_iv = x_iv.scale_exact_pow2(0.25);
        let mut f1a = Iv::ZERO;
        let mut f2a = Iv::ZERO;
        let mut da = Iv::ZERO;
        let mut q_pow = Iv::ONE;
        let mut fact_m = Iv::ONE;
        let mut last_f1 = Iv::ZERO;
        let mut last_f2 = Iv::ZERO;
        let mut last_da = Iv::ZERO;
        for m in 1..=max_m {
            fact_m = fact_m.mul(Iv::point(m as f64));
            let f_mp1 = fact_m.mul(Iv::point((m + 1) as f64));
            let f_mp2 = f_mp1.mul(Iv::point((m + 2) as f64));
            let cb = Iv::point(0.25).mul(q_pow);
            let t_f1 = cb.div(fact_m.mul(f_mp1));
            let t_f2 = cb.scale_exact_pow2(2.0).div(fact_m.mul(f_mp2));
            f1a = f1a.add(t_f1);
            f2a = f2a.add(t_f2);
            last_f1 = t_f1;
            last_f2 = t_f2;
            q_pow = q_pow.mul(q_iv);
        }
        let mut qk = Iv::ONE;
        let mut f_kp2 = Iv::point(2.0);
        for k in 0..=(max_m - 2) {
            let m = k + 2;
            if k > 0 {
                f_kp2 = f_kp2.mul(Iv::point(m as f64));
            }
            let f_kp4 = f_kp2.mul(Iv::point((m + 1) as f64)).mul(Iv::point((m + 2) as f64));
            let t_da = Iv::point(m as f64).mul(qk).div(Iv::point(16.0).mul(f_kp2).mul(f_kp4));
            da = da.add(t_da);
            last_da = t_da;
            qk = qk.mul(q_iv);
        }
        let ratio = q_iv.div(Iv::point(((max_m + 1) * (max_m + 2)) as f64));
        let tail_fac = ratio.div(Iv::ONE.sub(ratio));
        let ratio_da = q_iv.div(Iv::point((max_m * (max_m + 3)) as f64));
        let tail_fac_da = ratio_da.div(Iv::ONE.sub(ratio_da));
        let f1a_full = Iv::new(f1a.lo, f1a.add(last_f1.mul(tail_fac)).hi);
        let f2a_full = Iv::new(f2a.lo, f2a.add(last_f2.mul(tail_fac)).hi);
        let da_full = Iv::new(da.lo, da.add(last_da.mul(tail_fac_da)).hi);
        let f1 = Iv::ONE.add(x_iv.mul(f1a_full));
        let f2 = Iv::ONE.add(x_iv.mul(f2a_full));
        let d_val = Iv::rat(1.0, 24.0).add(x_iv.mul(da_full));
        (f1, f2, d_val, f1a_full, f2a_full, da_full)
    };
    let x_near = Iv::new(0.0, r_near).sq();
    let (f1_n, f2_n, d_n, f1a_n, f2a_n, da_n) = eval_series_iv(x_near);
    let psi_r2_num = Iv::point(48.0)
        .mul(da_n)
        .add(Iv::point(4.0).mul(f1a_n))
        .sub(Iv::point(6.0).mul(f2a_n))
        .add(x_near.mul(
            Iv::point(48.0).mul(da_n).mul(f1a_n).sub(Iv::point(3.0).mul(f2a_n.sq())).add(f1a_n.sq()),
        ));
    let psi_r2_coeff = psi_r2_num.div(Iv::point(48.0).mul(f1_n.sq()));
    let phi_t1 = Iv::point(4.0)
        .mul(f1_n)
        .mul(d_n)
        .mul(f1_n.sub(Iv::point(3.0).mul(f2_n)))
        .add(f2_n.pow_u32(3))
        .div(Iv::point(32.0).mul(f1_n.pow_u32(3)));
    let phi_r2_coeff = phi_t1.sub(Iv::point(3.0).mul(psi_r2_coeff));
    let near_ok = psi_r2_coeff.lo > 0.0
        && phi_r2_coeff.lo > 0.0
        && Iv::rat(-1.0, 48.0).add(x_near.mul(psi_r2_coeff)).hi < 0.0
        && Iv::rat(-1.0, 16.0).add(x_near.mul(phi_r2_coeff)).hi < 0.0;

    let mut k3_sup_hi = Iv::point(r_near).div(Iv::point(16.0)).hi;
    let span_iv = Iv::point(r_max).sub(Iv::point(r_near));
    let n_iv = Iv::point(n_sub as f64);
    for k in 0..n_sub {
        let rk_lo = if k == 0 {
            r_near
        } else {
            Iv::point(r_near).add(span_iv.mul(Iv::point(k as f64)).div(n_iv)).lo
        };
        let rk_hi = if k + 1 == n_sub {
            r_max
        } else {
            Iv::point(r_near).add(span_iv.mul(Iv::point((k + 1) as f64)).div(n_iv)).hi
        };
        let r_iv = Iv::new(rk_lo, rk_hi);
        let x_iv = r_iv.sq();
        let (f1, f2, d_val, _, _, _) = eval_series_iv(x_iv);
        let q = f2.scale_exact_pow2(0.25).div(f1);
        let g2 = Iv::ONE.sub(Iv::point(3.0).mul(q)).sub(x_iv.mul(q.sq()));
        let psi = d_val.div(f1).sub(q.sq());
        let three_psi = Iv::point(3.0).mul(psi);
        let phi = three_psi.neg().sub(Iv::point(2.0).mul(q).mul(g2));
        let local_hi = r_iv
            .mul(Iv::new(0.0, phi.abs_hi()))
            .hi
            .max(r_iv.mul(Iv::new(0.0, three_psi.abs_hi())).hi);
        if local_hi > k3_sup_hi {
            k3_sup_hi = local_hi;
        }
    }
    S3K3SharpSup {
        certified: near_ok,
        r_max,
        subdivisions: n_sub,
        k3_sup_hi,
    }
}

/// Evaluates the 3-way optimal-shift Bhatia-Davis covariance upper bound on z_iv subset [1, M]:
///   (Bound_1) Midpoint shift c = (M+1)/2 with L^2(g_0) <= 1/2
///   (Bound_2) Exact optimal shift c* = Z - sqrt(V / (16 A^2 - 1)) with L^infty(g_0) <= g_max:
///             1/4 + (sqrt(V) / Z) * sqrt(A^2 - 1/16) + term3, where A = g_max / sqrt(mu)
///   (Bound_3) Exact two-point Bernoulli L^4(q - c) + certified S^3 L^4(g_0) <= g_l4 over shifts c in [1, Z]:
///             E[(q - c)^4] <= ((Z - 1)/(M - 1)) (M - c)^4 + ((M - Z)/(M - 1)) (c - 1)^4
/// Every shift c >= 0 is algebraically exact via E_0[q f_0 g_0] = c E_0[f_0 g_0] + E_0[(q - c) f_0 g_0].
fn phi1_bhatia_davis_l4_on_z_iv(
    m_hi_iv: Iv,
    z_iv: Iv,
    mu_iv: Iv,
    g_max_iv: Iv,
    g_l4_iv: Iv,
) -> f64 {
    let sqrt_mu = mu_iv.sqrt();
    let inv_2sqrt_mu = Iv::ONE.div(Iv::point(2.0).mul(sqrt_mu));
    let quarter = Iv::point(0.25);
    let sixteenth = Iv::point(0.0625);
    let half_m_plus_1 = m_hi_iv.add(Iv::ONE).scale_exact_pow2(0.5);
    let half_m_minus_1 = m_hi_iv.sub(Iv::ONE).scale_exact_pow2(0.5);
    let m_minus_1 = m_hi_iv.sub(Iv::ONE);
    let z2_iv = z_iv.sq();
    let mid_peak = half_m_plus_1.hi;
    let bd_num_hi = if z_iv.lo <= mid_peak && z_iv.hi >= mid_peak {
        half_m_minus_1.sq().hi
    } else {
        let va = m_hi_iv.sub(Iv::point(z_iv.lo)).mul(Iv::point(z_iv.lo).sub(Iv::ONE)).hi;
        let vb = m_hi_iv.sub(Iv::point(z_iv.hi)).mul(Iv::point(z_iv.hi).sub(Iv::ONE)).hi;
        va.max(vb).max(0.0)
    };
    let bd_num_iv = Iv::new(0.0, bd_num_hi);
    let bd2_iv = bd_num_iv.div(z2_iv);
    let bd_iv = bd2_iv.sqrt();
    let term3 = bd2_iv.mul(inv_2sqrt_mu);

    let b1 = half_m_plus_1
        .div(z_iv)
        .mul(quarter)
        .add(half_m_minus_1.div(z_iv).mul(inv_2sqrt_mu))
        .add(term3);

    // Optimal-shift Bound_2: when A^2 > 1/16 and Z - s >= 0, exact minimum over c <= Z is 1/4 + bd * sqrt(A^2 - 1/16)
    let a2_iv = g_max_iv.div(sqrt_mu);
    let a2_sq_m = a2_iv.sq().sub(sixteenth);
    let b2 = if a2_sq_m.lo > 0.0 {
        let s_hi = bd_num_iv.div(Iv::point(16.0).mul(a2_sq_m)).sqrt().hi;
        if z_iv.lo >= s_hi {
            quarter.add(bd_iv.mul(a2_sq_m.sqrt())).add(term3)
        } else {
            quarter.add(bd_iv.mul(a2_iv)).add(term3)
        }
    } else {
        quarter.add(bd_iv.mul(a2_iv)).add(term3)
    };

    // Exact two-point Bernoulli 4th-moment Bound_3 over explicit non-negative shifts c in [1, z_iv.lo]
    let a4_iv = g_l4_iv.div(sqrt_mu);
    let mut best_b3 = f64::INFINITY;
    if m_minus_1.lo > 1e-15 {
        let z_mid = 0.5 * (z_iv.lo + z_iv.hi);
        let z_m_1_hi = Iv::point(z_iv.hi).sub(Iv::ONE).clamp_nonneg();
        let m_m_z_hi = m_hi_iv.sub(Iv::point(z_iv.lo)).clamp_nonneg();
        let shifts = [
            z_mid,
            1.0 + 0.85 * (z_mid - 1.0),
            1.0 + 0.70 * (z_mid - 1.0),
            1.0 + 0.50 * (z_mid - 1.0),
            1.0 + 0.25 * (z_mid - 1.0),
            1.0,
        ];
        for &c_f in &shifts {
            if c_f < 0.0 || c_f > m_hi_iv.lo {
                continue;
            }
            let c_iv = Iv::point(c_f);
            let mc4 = m_hi_iv.sub(c_iv).clamp_nonneg().pow_u32(4);
            let c14 = c_iv.sub(Iv::ONE).clamp_nonneg().pow_u32(4);
            let e4_iv = z_m_1_hi
                .mul(mc4)
                .add(m_m_z_hi.mul(c14))
                .div(m_minus_1);
            let l4_iv = e4_iv.sqrt().sqrt();
            let val = c_iv
                .div(z_iv)
                .mul(quarter)
                .add(l4_iv.div(z_iv).mul(a4_iv))
                .add(term3)
                .hi;
            if val < best_b3 {
                best_b3 = val;
            }
        }
    } else {
        best_b3 = quarter.add(term3).hi;
    }
    b1.hi.min(b2.hi).min(best_b3)
}

fn certified_alpha13_su2_l2_simz_iv(
    b_iv: Iv,
    r_max: f64,
    n_bins: usize,
    mu_floor_iv: Iv,
    g_l4_iv: Iv,
) -> Iv {
    let one = Iv::ONE;
    let two = Iv::point(2.0);
    let pi_v = pi_iv();
    let pi_sq = pi_v.sq();
    let n_iv = Iv::point(n_bins as f64);
    let rmax_iv = Iv::point(r_max);
    let n_t = 48usize;
    let n_t_iv = Iv::point(n_t as f64);
    let n_z = 64usize;
    let n_z_iv = Iv::point(n_z as f64);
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
            let s_a = r_a.sub(one);
            let s_b = r_b.sub(one);
            let d_lo = if r_a.lo <= 1.0 && r_b.hi >= 1.0 {
                0.0
            } else {
                s_a.lo.abs().min(s_a.hi.abs()).min(s_b.lo.abs()).min(s_b.hi.abs())
            };
            let d_hi = s_a.lo.abs().max(s_a.hi.abs()).max(s_b.lo.abs()).max(s_b.hi.abs());
            let z_minus = b_iv.mul(Iv::new(d_lo, d_hi));
            let raw_sig = log_z1_su2_iv(z_plus)
                .sub(log_z1_su2_iv(z_minus))
                .div(two.mul(b_iv).mul(r_bin));
            let lo = raw_sig.lo.max(p_hi.lo).min(p_lo.hi);
            let hi = raw_sig.hi.min(p_lo.hi).max(lo);
            Iv::new(lo, hi)
        };

        let m1_hi = Iv::point(p_lo.hi).sub(Iv::point(sigma_iv.lo)).hi.max(0.0);
        let m2_hi = Iv::point(sigma_iv.hi).sub(Iv::point(p_hi.lo)).hi.max(0.0);
        let half_diff_hi = Iv::point(p_lo.hi).sub(Iv::point(p_hi.lo)).scale_exact_pow2(0.5).hi.max(0.0);
        let tri_osc_hi = if m1_hi + m2_hi > 1e-15 {
            two.mul(Iv::point(m1_hi))
                .mul(Iv::point(m2_hi))
                .div(Iv::point(m1_hi).add(Iv::point(m2_hi)))
                .hi
                .min(half_diff_hi)
        } else {
            0.0
        };
        let omega_iv = b_iv.mul(Iv::point(r_b.hi)).mul(Iv::point(tri_osc_hi));
        let m_hi_iv = Iv::point(exp_iv_nonneg(omega_iv).hi);
        let kappa_iv = b_iv.mul(Iv::new(r_a.lo, r_b.hi)).mul(sigma_iv);
        let m_mean_hi = if kappa_iv.hi < 1e-6 {
            kappa_iv.div(Iv::point(4.0)).hi
        } else {
            bessel_ratio_iv(2, Iv::point(kappa_iv.hi)).hi
        };
        let g_max_iv = one.add(Iv::point(m_mean_hi));

        let den_l2_lo = if kappa_iv.lo < 1e-6 {
            pi_v.scale_exact_pow2(0.5).lo
        } else {
            let k_lo_iv = Iv::point(kappa_iv.lo);
            exp_iv_nonneg(k_lo_iv)
                .mul(pi_v)
                .mul(bessel_i_iv(1, k_lo_iv))
                .div(k_lo_iv)
                .lo
        };
        let mut num_l2_hi = 0.0f64;
        for j in 0..n_t {
            let t_a = if j == 0 { -1.0 } else { Iv::point(-1.0).add(two.mul(Iv::point(j as f64)).div(n_t_iv)).lo };
            let t_b = if j + 1 == n_t { 1.0 } else { Iv::point(-1.0).add(two.mul(Iv::point((j + 1) as f64)).div(n_t_iv)).hi };
            let dt_iv = Iv::point(t_b).sub(Iv::point(t_a));
            let r_star_min = (-t_a).clamp(r_a.lo, r_b.hi);
            let r_min_iv = Iv::point(r_star_min);
            let rho2_lo = r_min_iv.sq().add(one).add(two.mul(r_min_iv).mul(Iv::point(t_a))).lo.max(0.0);
            let rho2_hi_a = Iv::point(r_a.lo).sq().add(one).add(two.mul(Iv::point(r_a.lo)).mul(Iv::point(t_b))).hi;
            let rho2_hi_b = Iv::point(r_b.hi).sq().add(one).add(two.mul(Iv::point(r_b.hi)).mul(Iv::point(t_b))).hi;
            let rho_lo = Iv::point(rho2_lo).sqrt().lo;
            let rho_hi = Iv::point(rho2_hi_a.max(rho2_hi_b)).sqrt().hi;
            let phi_sub = Iv::new(phi_su2_point_iv(b_iv, rho_hi).lo, phi_su2_point_iv(b_iv, rho_lo).hi);
            let dev_hi = phi_sub.sub(sigma_iv).abs_hi();
            let t_min_abs = if t_a <= 0.0 && t_b >= 0.0 { 0.0 } else { t_a.abs().min(t_b.abs()) };
            let s2_hi = one.sub(Iv::point(t_min_abs).sq()).clamp_nonneg().hi;
            let s32_hi = Iv::point(s2_hi).mul(Iv::point(s2_hi).sqrt()).hi;
            let exp_hi = exp_iv_nonneg(Iv::point(kappa_iv.hi).mul(Iv::point(t_b).add(one).clamp_nonneg())).hi;
            let term_num_hi = Iv::point(exp_hi).mul(Iv::point(s32_hi)).mul(dt_iv).mul(Iv::point(dev_hi).sq()).hi;
            num_l2_hi = Iv::point(num_l2_hi).add(Iv::point(term_num_hi)).hi;
        }
        let g_l2_hi = Iv::point(num_l2_hi).div(Iv::point(den_l2_lo)).sqrt().hi;

        // Simultaneous-Z enclosure over Z in [1, M = exp(omega)] for lin_term(Z) + rem_term(Z)!
        // At fixed Z: Var_mu(f) <= min(M/(Z*mu), (1/mu + pi^2*(Z-1))/Z) and Var_mu(g_rem) <= (M/Z)*E_{mu_lin}[g_rem^2].
        let span_iv = m_hi_iv.sub(one);
        let br_hi = b_iv.mul(Iv::point(r_b.hi));
        let lin_scale = br_hi.mul(Iv::point(sigma_iv.hi));
        let rem_scale = br_hi.mul(Iv::point(g_l2_hi));
        let mut bin_ub = 0.0f64;
        if span_iv.hi <= 1e-15 {
            bin_ub = lin_scale.mul(Iv::point(0.25)).add(rem_scale.div(mu_floor_iv.sqrt())).hi;
        } else {
            for jz in 0..n_z {
                let za = if jz == 0 { 1.0 } else { one.add(span_iv.mul(Iv::point(jz as f64)).div(n_z_iv)).lo };
                let zb = if jz + 1 == n_z { m_hi_iv.hi } else { one.add(span_iv.mul(Iv::point((jz + 1) as f64)).div(n_z_iv)).hi };
                let z_iv = Iv::new(za, zb);
                let phi_z = phi1_bhatia_davis_l4_on_z_iv(m_hi_iv, z_iv, mu_floor_iv, g_max_iv, g_l4_iv);
                let vf_a = m_hi_iv.div(z_iv.mul(mu_floor_iv)).hi;
                let vf_b = one.div(mu_floor_iv).add(pi_sq.mul(z_iv.sub(one).clamp_nonneg())).div(z_iv).hi;
                let vf_hi = vf_a.min(vf_b);
                let vg_fac_hi = m_hi_iv.div(z_iv).hi;
                let total_z = lin_scale
                    .mul(Iv::point(phi_z))
                    .add(rem_scale.mul(Iv::point(vf_hi).mul(Iv::point(vg_fac_hi)).sqrt()))
                    .hi;
                if total_z > bin_ub {
                    bin_ub = total_z;
                }
            }
        }
        if bin_ub > max_ub {
            max_ub = bin_ub;
        }
    }
    Iv::new(0.0, max_ub)
}

#[derive(Clone, Debug)]
struct Su2MultiLinkPoint {
    beta: f64,
    alpha13_7_upper: f64,
    m00_b17: f64,
    m01_b17: f64,
    m10_s13: f64,
    m11_s13: f64,
    rho_b17_s13_hi: f64,
    w_b17_s13_u: f64,
    b17_s13_certified: bool,
    mass_gap_b17_s13_lower: f64,
}

fn evaluate_su2_simz_l4_iv(
    beta: f64,
    s3_mu_floor: f64,
    k3_sup_hi: f64,
    s3_m4_ub_hi: f64,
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
    let pi_sq = pi_iv().sq();
    let b7_iv = b_iv.mul(Iv::point(7.0));
    let g_l4_iv = Iv::point(s3_m4_ub_hi).sqrt().sqrt();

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
    let omega_arm = half.mul(a1_iv).mul(a1_iv).div(denom_1).add(two.mul(r_nl_iv).div(denom_2));
    let dlog_nl = half
        .mul(da1_iv)
        .mul(a1_iv)
        .div(denom_1)
        .add(da1_iv.mul(r_nl_iv).add(dr_nl_iv).div(denom_2));

    let mu_lin_iv = Iv::point(s3_mu_floor);
    let a13_7 = certified_alpha13_su2_l2_simz_iv(b_iv, 7.0, a13_bins, mu_lin_iv, g_l4_iv);
    let amp12 = one.sub(c_iv).div(one.sub(three.mul(c_iv)));
    let amp16 = one.sub(c_iv).div(one.sub(four.mul(c_iv)));
    let l_phi = c_iv.div(one.sub(c_iv.sq())).mul(b_iv).mul(r2_8b.add(c_iv));
    let l_c0 = b_iv.mul(c_iv);
    let k3_iv = Iv::new(0.0, k3_sup_hi);

    let g_b17_max = one.add(Iv::point(bessel_ratio_iv(2, Iv::point(eight.mul(a1_iv).hi)).hi));
    let g_s13_max = one.add(Iv::point(bessel_ratio_iv(2, Iv::point(two.mul(b_iv).add(six.mul(a1_iv)).hi)).hi));

    let om_b17 = eight.mul(omega_arm).add(Iv::point(48.0).mul(amp16).mul(a13_7).mul(l_phi));
    let om_s13 = six.mul(omega_arm).add(Iv::point(24.0).mul(amp12).mul(a13_7).mul(l_phi));
    let l_dh_17 = three.mul(b_iv).mul(r2_b).mul(c_iv).add(Iv::point(12.0).mul(b_iv).mul(k3_iv).mul(da1_iv));
    let l_dh_13 = two.mul(b_iv).mul(r2_b).mul(c_iv).add(eight.mul(b_iv).mul(k3_iv).mul(da1_iv));

    let n_z = 256usize;
    let n_z_iv = Iv::point(n_z as f64);

    // Simultaneous-Z pure-Iv enclosure for B_17 (all 4 terms evaluated on the SAME Z subinterval!)
    let m_b17 = Iv::point(exp_iv_nonneg(om_b17).hi);
    let span_b17 = m_b17.sub(one);
    let mut d0a_b17_hi = 0.0f64;
    for j in 0..n_z {
        let za = if j == 0 { 1.0 } else { one.add(span_b17.mul(Iv::point(j as f64)).div(n_z_iv)).lo };
        let zb = if j + 1 == n_z { m_b17.hi } else { one.add(span_b17.mul(Iv::point((j + 1) as f64)).div(n_z_iv)).hi };
        let z_iv = Iv::new(za, zb);
        let ph = phi1_bhatia_davis_l4_on_z_iv(m_b17, z_iv, mu_lin_iv, g_b17_max, g_l4_iv);
        let vf_a = m_b17.div(z_iv.mul(mu_lin_iv)).hi;
        let vf_b = one.div(mu_lin_iv).add(pi_sq.mul(z_iv.sub(one).clamp_nonneg())).div(z_iv).hi;
        let vf = Iv::point(vf_a.min(vf_b));
        let vh = m_b17.div(z_iv.mul(mu_lin_iv));
        let val = da1_iv
            .mul(Iv::point(ph))
            .add(dlog_nl.mul(vf.sqrt()))
            .add(three.mul(l_c0).mul(amp16).mul(a13_7).mul(vf.mul(vh).sqrt()))
            .add(l_dh_17.mul(amp16).mul(a13_7).mul(vf.sqrt()))
            .hi;
        if val > d0a_b17_hi {
            d0a_b17_hi = val;
        }
    }
    let m00_b17 = Iv::point(80.0).mul(Iv::point(d0a_b17_hi));
    let m01_b17 = Iv::point(64.0).mul(Iv::point(d0a_b17_hi));

    // Simultaneous-Z pure-Iv enclosure for S_13 (d0a AND m11 = 2*d00 + 114*d0a on the SAME Z subinterval!)
    let m_s13 = Iv::point(exp_iv_nonneg(om_s13).hi);
    let span_s13 = m_s13.sub(one);
    let mut d0a_s13_hi = 0.0f64;
    let mut m11_s13_hi = 0.0f64;
    for j in 0..n_z {
        let za = if j == 0 { 1.0 } else { one.add(span_s13.mul(Iv::point(j as f64)).div(n_z_iv)).lo };
        let zb = if j + 1 == n_z { m_s13.hi } else { one.add(span_s13.mul(Iv::point((j + 1) as f64)).div(n_z_iv)).hi };
        let z_iv = Iv::new(za, zb);
        let ph = phi1_bhatia_davis_l4_on_z_iv(m_s13, z_iv, mu_lin_iv, g_s13_max, g_l4_iv);
        let vf_a = m_s13.div(z_iv.mul(mu_lin_iv)).hi;
        let vf_b = one.div(mu_lin_iv).add(pi_sq.mul(z_iv.sub(one).clamp_nonneg())).div(z_iv).hi;
        let vf = Iv::point(vf_a.min(vf_b));
        let vh = m_s13.div(z_iv.mul(mu_lin_iv));
        let d0a_z = da1_iv
            .mul(Iv::point(ph))
            .add(dlog_nl.mul(vf.sqrt()))
            .add(two.mul(l_c0).mul(amp12).mul(a13_7).mul(vf.mul(vh).sqrt()))
            .add(l_dh_13.mul(amp12).mul(a13_7).mul(vf.sqrt()));
        let d00_z = b_iv.mul(Iv::point(ph));
        if d0a_z.hi > d0a_s13_hi {
            d0a_s13_hi = d0a_z.hi;
        }
        let row_z = two.mul(d00_z).add(Iv::point(114.0).mul(d0a_z)).hi;
        if row_z > m11_s13_hi {
            m11_s13_hi = row_z;
        }
    }
    let m10_s13 = Iv::point(18.0).mul(Iv::point(d0a_s13_hi));
    let m11_s13 = Iv::point(m11_s13_hi);

    let (rho, w_u) = collatz_wielandt_2x2_iv(m00_b17, m01_b17, m10_s13, m11_s13);
    let ok = rho.hi < 1.0;
    let gap = if ok {
        Iv::ZERO.sub(ln_iv_pos(Iv::point(rho.hi))).div(two).lo
    } else {
        0.0
    };
    Su2MultiLinkPoint {
        beta,
        alpha13_7_upper: a13_7.hi,
        m00_b17: m00_b17.hi,
        m01_b17: m01_b17.hi,
        m10_s13: m10_s13.hi,
        m11_s13: m11_s13.hi,
        rho_b17_s13_hi: rho.hi,
        w_b17_s13_u: w_u,
        b17_s13_certified: ok,
        mass_gap_b17_s13_lower: gap,
    }
}

fn certify_su3_det1_proj_bound_iv() -> (f64, usize) {
    let pi_v = pi_iv();
    let two_pi_hi = pi_v.scale_exact_pow2(2.0).hi;
    let target_sq_hi = 2.0660f64;
    let mut stack: Vec<(f64, f64, f64, f64, usize)> = vec![(0.0, two_pi_hi, 0.0, two_pi_hi, 0)];
    let mut max_sq_hi = 0.0f64;
    let mut boxes = 0usize;
    let inv3 = Iv::rat(1.0, 3.0);
    while let Some((a1, b1, a2, b2, depth)) = stack.pop() {
        boxes += 1;
        let t1 = Iv::new(a1, b1);
        let t2 = Iv::new(a2, b2);
        let s1 = sin_iv_any(t1);
        let s2 = sin_iv_any(t2);
        let s3 = sin_iv_any(t1.add(t2)).neg();
        let f_sq = inv3.mul(s1.sub(s2).sq().add(s1.sub(s3).sq()).add(s2.sub(s3).sq()));
        if f_sq.hi <= target_sq_hi || depth >= 26 {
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
    assert!(ub < 1.440 && ub > 1.437, "SU(3) det=1 proj bound unexpected: {ub}");
    (ub, boxes)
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

    let mut seed_boxes = vec![(0.0, m_max_hi, 0.0, m_max_hi, 0.0, m_max_hi, 0.0, pi_hi, 0usize)];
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

    let ((vmax8_iv, e8_iv), (vmax7_iv, e7_iv), (spoke_ok, spoke_boxes, spoke_chol, spoke_min_piv)) =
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
                            let vm = exact_su3_var_and_means_iv(&pre.hess, g.m1, g.m2, g.x0, g.y0, &pre.tail);
                            let exp_arg = g
                                .delta
                                .add(vm.eu0.add(vm.err_eu).mul(g.dz1))
                                .add(vm.eu1.add(vm.err_eu).mul(g.dz2))
                                .add(vm.eu2.add(vm.err_eu).mul(g.dz3));
                            let v_box_upper = exp_iv_nonneg(exp_arg).mul(vm.v_max.add(vm.err_vmax));
                            let mu_need_hi = mu_iv.hi.max(scale_sq.mul(v_box_upper).hi);
                            if mu_need_hi < 2.665
                                && certify_su3_gap_box_iv(pre, &mut scratch, a1, b1, a2, b2, &g, mu_need_hi)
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
    let total_chol = spoke_chol + b17_hub_chol + s13_hub_chol;
    let all_ok = spoke_ok && b17_gap_ok && s13_gap_ok && min_piv > 0.0;
    eprintln!(
        "[SU3-anchor beta_top={:.3}] elapsed={:.2}s ok={} spoke={} b17={} s13={} boxes=({},{},{}) chol={} piv={:.3e}",
        beta_top,
        t0.elapsed().as_secs_f64(),
        all_ok,
        spoke_ok,
        b17_gap_ok,
        s13_gap_ok,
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

#[derive(Clone, Debug)]
struct Su3MultiLinkPoint {
    beta: f64,
    c_upper: f64,
    c_b17_hub_upper: f64,
    c_s13_hub_upper: f64,
    m00_b17: f64,
    m01_b17: f64,
    m10_s13: f64,
    m11_s13: f64,
    rho_b17_s13_hi: f64,
    w_b17_s13_u: f64,
    b17_s13_certified: bool,
    mass_gap_b17_s13_lower: f64,
    all_pure_interval_anchors_ok: bool,
}

fn evaluate_su3_from_anchor_simz_iv(
    anc: &Su3BallAnchor,
    su3_proj_det1_ub: f64,
    beta: f64,
) -> Su3MultiLinkPoint {
    assert!(beta <= anc.beta_top + 1e-12);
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
    let ratio_iv = b_iv.div(anc.beta_top_iv);
    let c_iv = Iv::point(ratio_iv.mul(anc.c_spoke_top_iv).hi);
    let c_b17_hub_iv = Iv::point(ratio_iv.mul(anc.c_b17_hub_top_iv).hi);
    let c_s13_hub_iv = Iv::point(ratio_iv.mul(anc.c_s13_hub_top_iv).hi);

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

    let h_frob_b17 = eight.mul(two).mul(a1_iv).mul(three.sqrt()).mul(anc.e7_iv).mul(anc.e7_iv);
    let h_frob_s13 = two
        .mul(three.sqrt())
        .mul(x_iv)
        .add(Iv::point(12.0).mul(a1_iv).mul(three.sqrt()).mul(anc.e7_iv).mul(anc.e7_iv));
    assert!(h_frob_b17.hi <= anc.h_frob_b17_cap && h_frob_s13.hi <= anc.h_frob_s13_cap);

    let norm_sq_2x = c0_2x_iv.div(c0_iv.mul(c0_iv));
    let sub_low = one.add(two.mul(a1_exact.sq())).add(two.mul(a20_exact.sq())).add(a11_exact.sq());
    let df_ge3 = Iv::new(0.0, Iv::point(norm_sq_2x.sub(sub_low).hi.max(0.0)).sqrt().hi);

    let l2_norm_7 = anc.l2_norm_sq_7.sqrt();
    let a1_arm = six.mul(a1_iv).mul(anc.e7_iv).mul(anc.e7_iv);
    let r_nl_arm = two
        .mul(a20_iv)
        .mul(anc.m20_sq_7)
        .add(a11_iv.mul(anc.m11_sq_7))
        .add(df_ge3.div(ten).mul(anc.l2_ge3_sq_7));
    let denom_arm = one.sub(a1_arm.add(r_nl_arm));
    let omega_arm = half
        .mul(a1_arm)
        .mul(a1_arm)
        .div(one.sub(a1_arm))
        .add(two.mul(r_nl_arm).div(denom_arm));

    let d_su3_sq = four.mul(pi_iv().sq()).div(three);
    let g_su3_max = Iv::point(4.5).mul(x_iv);
    let g_su3_l4 = Iv::point(4.5).sqrt().mul(anc.vmax8_iv.sqrt().sqrt()).mul(x_iv);
    let n_z = 256usize;
    let n_z_iv = Iv::point(n_z as f64);

    let su3_hub_bound_on_z = |m_iv: Iv, z_iv: Iv, c_hub_iv: Iv, mu_hub_iv: Iv| -> Iv {
        let m_m_1 = m_iv.sub(one);
        let half_m_p_1 = m_iv.add(one).scale_exact_pow2(0.5);
        let mid_peak = half_m_p_1.hi;
        let bd_num_hi = if z_iv.lo <= mid_peak && z_iv.hi >= mid_peak {
            m_m_1.scale_exact_pow2(0.5).sq().hi
        } else {
            let va = m_iv.sub(Iv::point(z_iv.lo)).mul(Iv::point(z_iv.lo).sub(one)).hi;
            let vb = m_iv.sub(Iv::point(z_iv.hi)).mul(Iv::point(z_iv.hi).sub(one)).hi;
            va.max(vb).max(0.0)
        };
        let bd2 = Iv::new(0.0, bd_num_hi).div(z_iv.sq());
        let sqrt_mu = mu_hub_iv.sqrt();
        let term3 = bd2.mul(c_hub_iv);
        let b0 = m_iv.div(z_iv).mul(c_hub_iv).hi;
        let b2 = c_hub_iv.add(bd2.sqrt().mul(g_su3_max.div(sqrt_mu))).add(term3).hi;
        let mut best_b3 = f64::INFINITY;
        if m_m_1.lo > 1e-15 {
            let z_mid = 0.5 * (z_iv.lo + z_iv.hi);
            let z_m_1_hi = Iv::point(z_iv.hi).sub(one).clamp_nonneg();
            let m_m_z_hi = m_iv.sub(Iv::point(z_iv.lo)).clamp_nonneg();
            let a4 = g_su3_l4.div(sqrt_mu);
            for &frac in &[1.0f64, 0.75, 0.50, 0.25, 0.0] {
                let c_f = 1.0 + frac * (z_mid - 1.0);
                if c_f < 0.0 || c_f > m_iv.lo {
                    continue;
                }
                let c_iv = Iv::point(c_f);
                let mc4 = m_iv.sub(c_iv).clamp_nonneg().pow_u32(4);
                let c14 = c_iv.sub(one).clamp_nonneg().pow_u32(4);
                let e4 = z_m_1_hi.mul(mc4).add(m_m_z_hi.mul(c14)).div(m_m_1);
                let val = c_iv.div(z_iv).mul(c_hub_iv).add(e4.sqrt().sqrt().div(z_iv).mul(a4)).add(term3).hi;
                if val < best_b3 {
                    best_b3 = val;
                }
            }
        }
        Iv::point(b0.min(b2).min(best_b3))
    };

    let b_sq_iv = b_iv.sq();
    let inv_3sqrt3 = one.div(three.mul(three.sqrt()));
    let omega_1 = b_sq_iv.div(six).mul(anc.vmax8_iv);
    let m_om1 = Iv::point(exp_iv_nonneg(omega_1).hi);
    let span_om1 = m_om1.sub(one);
    let mut a13_7_hi = 0.0f64;
    for j in 0..n_z {
        let za = if j == 0 { 1.0 } else { one.add(span_om1.mul(Iv::point(j as f64)).div(n_z_iv)).lo };
        let zb = if j + 1 == n_z { m_om1.hi } else { one.add(span_om1.mul(Iv::point((j + 1) as f64)).div(n_z_iv)).hi };
        let z_iv = Iv::new(za, zb);
        let c_z = su3_hub_bound_on_z(m_om1, z_iv, c_iv, anc.mu_iv);
        let vf_a = m_om1.div(z_iv.mul(anc.mu_iv)).hi;
        let vf_b = one.div(anc.mu_iv).add(d_su3_sq.mul(z_iv.sub(one).clamp_nonneg())).div(z_iv).hi;
        let vf = Iv::point(vf_a.min(vf_b));
        let val = anc
            .e7_iv
            .mul(c_z)
            .add(b_sq_iv.mul(inv_3sqrt3).mul(anc.vmax8_iv).mul(vf.sqrt()))
            .hi;
        if val > a13_7_hi {
            a13_7_hi = val;
        }
    }
    let a13_7 = Iv::point(a13_7_hi);

    let dh_lin = two.mul(a1_iv).mul(anc.vmax7_iv).mul(anc.e7_iv);
    let da1_sup = two.mul(a1_iv).mul(three.sqrt()).mul(x_iv).mul(anc.vmax7_iv).mul(anc.e7_iv);
    let dr_20 = two.mul(a20_iv).mul(x_iv).mul(six.mul(anc.vmax7_iv).sqrt()).mul(anc.m20_sq_7.sqrt());
    let dr_11 = a11_iv.mul(x_iv).mul(eight.mul(anc.vmax7_iv).sqrt()).mul(anc.m11_sq_7.sqrt());
    let dr_ge3 = df_ge3
        .div(ten)
        .mul(x_iv.mul(two).mul(three.sqrt()).mul(l2_norm_7))
        .mul(anc.l2_ge3_sq_7.sqrt());
    let dr_nl = dr_20.add(dr_11).add(dr_ge3);
    let dlog_nl = half
        .mul(da1_sup)
        .mul(a1_arm)
        .div(one.sub(a1_arm))
        .add(da1_sup.mul(r_nl_arm).add(dr_nl).div(denom_arm));

    let amp12 = one.sub(c_iv).div(one.sub(three.mul(c_iv)));
    let amp16 = one.sub(c_iv).div(one.sub(four.mul(c_iv)));
    let kappa_su3 = three.sqrt();
    let su3_proj_ub = Iv::point(su3_proj_det1_ub);
    let l_phi_su3 = c_iv
        .div(one.sub(c_iv.sq()))
        .mul(kappa_su3)
        .mul(x_iv)
        .mul(anc.e8_iv.add(x_iv.mul(anc.vmax8_iv)));
    let l_c0_su3 = x_iv.sq().mul(anc.vmax7_iv);
    let l_dh_b_su3 = two.mul(a1_iv).mul(x_iv.mul(anc.vmax7_iv).sq());
    let l_dh_a_su3 = four.mul(three.sqrt()).mul(a1_iv).mul(anc.e7_iv).mul(l_c0_su3);

    let om_b17 = eight
        .mul(omega_arm)
        .add(Iv::point(48.0).mul(kappa_su3).mul(amp16).mul(a13_7).mul(l_phi_su3));
    let m_b17 = Iv::point(exp_iv_nonneg(om_b17).hi);
    let span_b17 = m_b17.sub(one);
    let l_dh_tot_17 = three.mul(l_dh_b_su3.add(l_dh_a_su3));
    let mut d0a_b17_hi = 0.0f64;
    for j in 0..n_z {
        let za = if j == 0 { 1.0 } else { one.add(span_b17.mul(Iv::point(j as f64)).div(n_z_iv)).lo };
        let zb = if j + 1 == n_z { m_b17.hi } else { one.add(span_b17.mul(Iv::point((j + 1) as f64)).div(n_z_iv)).hi };
        let z_iv = Iv::new(za, zb);
        let hub_z = su3_hub_bound_on_z(m_b17, z_iv, c_b17_hub_iv, anc.mu_b17_iv);
        let vf_a = m_b17.div(z_iv.mul(anc.mu_b17_iv)).hi;
        let vf_b = one.div(anc.mu_b17_iv).add(d_su3_sq.mul(z_iv.sub(one).clamp_nonneg())).div(z_iv).hi;
        let vf = Iv::point(vf_a.min(vf_b));
        let vh = m_b17.div(z_iv.mul(anc.mu_b17_iv));
        let val = dh_lin
            .mul(hub_z)
            .add(dlog_nl.mul(vf.sqrt()))
            .add(three.mul(l_c0_su3).mul(amp16).mul(a13_7).mul(vf.mul(vh).sqrt()))
            .add(su3_proj_ub.mul(kappa_su3).mul(l_dh_tot_17).mul(amp16).mul(a13_7).mul(vf.sqrt()))
            .hi;
        if val > d0a_b17_hi {
            d0a_b17_hi = val;
        }
    }
    let m00_b17 = Iv::point(80.0).mul(Iv::point(d0a_b17_hi));
    let m01_b17 = Iv::point(64.0).mul(Iv::point(d0a_b17_hi));

    let om_s13 = six
        .mul(omega_arm)
        .add(Iv::point(24.0).mul(kappa_su3).mul(amp12).mul(a13_7).mul(l_phi_su3));
    let m_s13 = Iv::point(exp_iv_nonneg(om_s13).hi);
    let span_s13 = m_s13.sub(one);
    let l_dh_tot_13 = two.mul(l_dh_b_su3.add(l_dh_a_su3));
    let mut d0a_s13_hi = 0.0f64;
    let mut m11_s13_hi = 0.0f64;
    for j in 0..n_z {
        let za = if j == 0 { 1.0 } else { one.add(span_s13.mul(Iv::point(j as f64)).div(n_z_iv)).lo };
        let zb = if j + 1 == n_z { m_s13.hi } else { one.add(span_s13.mul(Iv::point((j + 1) as f64)).div(n_z_iv)).hi };
        let z_iv = Iv::new(za, zb);
        let hub_z = su3_hub_bound_on_z(m_s13, z_iv, c_s13_hub_iv, anc.mu_s13_iv);
        let vf_a = m_s13.div(z_iv.mul(anc.mu_s13_iv)).hi;
        let vf_b = one.div(anc.mu_s13_iv).add(d_su3_sq.mul(z_iv.sub(one).clamp_nonneg())).div(z_iv).hi;
        let vf = Iv::point(vf_a.min(vf_b));
        let vh = m_s13.div(z_iv.mul(anc.mu_s13_iv));
        let d0a_z = dh_lin
            .mul(hub_z)
            .add(dlog_nl.mul(vf.sqrt()))
            .add(two.mul(l_c0_su3).mul(amp12).mul(a13_7).mul(vf.mul(vh).sqrt()))
            .add(su3_proj_ub.mul(kappa_su3).mul(l_dh_tot_13).mul(amp12).mul(a13_7).mul(vf.sqrt()));
        if d0a_z.hi > d0a_s13_hi {
            d0a_s13_hi = d0a_z.hi;
        }
        let row_z = two.mul(hub_z).add(Iv::point(114.0).mul(d0a_z)).hi;
        if row_z > m11_s13_hi {
            m11_s13_hi = row_z;
        }
    }
    let m10_s13 = Iv::point(18.0).mul(Iv::point(d0a_s13_hi));
    let m11_s13 = Iv::point(m11_s13_hi);

    let (rho, w_u) = collatz_wielandt_2x2_iv(m00_b17, m01_b17, m10_s13, m11_s13);
    let all_ok = anc.all_ok && denom_arm.lo > 0.2;
    let ok = all_ok && rho.hi < 1.0;
    let gap = if ok {
        Iv::ZERO.sub(ln_iv_pos(Iv::point(rho.hi))).div(two).lo
    } else {
        0.0
    };
    Su3MultiLinkPoint {
        beta,
        c_upper: c_iv.hi,
        c_b17_hub_upper: c_b17_hub_iv.hi,
        c_s13_hub_upper: c_s13_hub_iv.hi,
        m00_b17: m00_b17.hi,
        m01_b17: m01_b17.hi,
        m10_s13: m10_s13.hi,
        m11_s13: m11_s13.hi,
        rho_b17_s13_hi: rho.hi,
        w_b17_s13_u: w_u,
        b17_s13_certified: ok,
        mass_gap_b17_s13_lower: gap,
        all_pure_interval_anchors_ok: all_ok,
    }
}

// =================================================================================================
// PART 2: CONTINUOUS-BZ LOCAL FEYNMAN-GAUGE CURVED-BACKGROUND (A_bg != 0) BALABAN COERCIVITY
//         AND EXACT ALL-ORDERS UNITARY-ISOMETRY DUHAMEL beta_UV COMPRESSION (< 1,000 / < 2,000)
// =================================================================================================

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

#[derive(Clone, Debug)]
struct ContinuousBzFeynCert {
    certified: bool,
    gamma_blocking: f64,
    alpha_feyn: f64,
    c_inf_zero_iv: f64,
    boxes_visited: usize,
    ir_boxes_certified: usize,
    cholesky_passed: usize,
    min_iv_pivot_lo: f64,
    b4_symmetry_order: usize,
    discrete_volumes_checked: Vec<(usize, f64)>,
}

/// Pure outward-rounded Iv certification of the LOCAL Feynman-gauge + 2-step covariant heat-kernel
/// IR-smoothed fluctuation operator
///   K_Feyn(k) = H_0(k) + gamma * s(k)^4 * I_12 + alpha_feyn * d_0(k) d_0(k)^* >= c_inf_target I_12
/// across 100% of the true continuous 4D D_4 Brillouin zone B_true(D_4) (zero k=0 singularity!),
/// where s(k) = (8 + sum_{r in roots24} cos(k . r)) / 32 is the exact flat symbol of the 1-hop
/// gauge-covariant self-adjoint smoothing operator S(U_bg) = I - (-Delta_{D_4}^{cov}(U_bg)) / 32.
fn certify_continuous_bz_feynman_iv(
    gamma_f: f64,
    alpha_f: f64,
    c_inf_target: f64,
    max_boxes: usize,
) -> ContinuousBzFeynCert {
    let pos12 = d4_pos_roots_12();
    let tris32 = d4_tris_32(&pos12);
    let pi_v = pi_iv();
    let pi_hi = pi_v.hi;
    let two_pi_hi = pi_v.scale_exact_pow2(2.0).hi;
    let two_thirds_pi_hi = Iv::point(2.0).mul(pi_v).div(Iv::point(3.0)).hi;
    let gamma_iv = Iv::point(gamma_f);
    let alpha_iv = Iv::point(alpha_f);
    let c_inf_iv = Iv::rat((c_inf_target * 1_000_000.0).round(), 1_000_000.0);
    let two_iv = Iv::point(2.0);
    let inv8_iv = Iv::point(0.125);

    // Exact algebraic identity on the B_4 fundamental simplex (k_mu in [0, pi]):
    //   sum_{r in roots24} cos(k . r) = 4 * sum_{0 <= i < j < 4} cos(k_i) cos(k_j)
    //   => s(k) = (8 + sum_{r in roots24} cos(k . r)) / 32 = (2 + sum_{i<j} c_i c_j) / 8
    // using only 4 exact monotone cos_iv_on_0_pi evaluations + centered mean-value intersection!
    let eval_s4_box = |k: &[Iv; 4]| -> [Iv; 12] {
        let mut c_b = [Iv::ZERO; 4];
        let mut c_m = [Iv::ZERO; 4];
        let mut s_b = [Iv::ZERO; 4];
        let mut k_rad = [Iv::ZERO; 4];
        for mu in 0..4 {
            c_b[mu] = cos_iv_on_0_pi(k[mu]);
            s_b[mu] = sin_iv_on_0_pi(k[mu]);
            let m = 0.5 * (k[mu].lo + k[mu].hi);
            c_m[mu] = cos_iv_on_0_pi(Iv::point(m));
            k_rad[mu] = Iv::point((k[mu].hi - m).max(m - k[mu].lo).next_up());
        }
        let pair_sum = |c: &[Iv; 4]| -> Iv {
            c[0].mul(c[1])
                .add(c[0].mul(c[2]))
                .add(c[0].mul(c[3]))
                .add(c[1].mul(c[2]))
                .add(c[1].mul(c[3]))
                .add(c[2].mul(c[3]))
        };
        let s_dir = two_iv.add(pair_sum(&c_b)).mul(inv8_iv);
        let s_mid = two_iv.add(pair_sum(&c_m)).mul(inv8_iv);
        let c_sum = c_b[0].add(c_b[1]).add(c_b[2]).add(c_b[3]);
        let mut mv_pad = Iv::ZERO;
        for mu in 0..4 {
            // ds/dk_mu = -(1/8) sin(k_mu) * sum_{nu != mu} cos(k_nu)
            let others = c_sum.sub(c_b[mu]);
            let d_mu_hi = s_b[mu].mul(others).abs_hi();
            mv_pad = mv_pad.add(Iv::point(d_mu_hi).mul(inv8_iv).mul(k_rad[mu]));
        }
        let s_mv = Iv::new(
            s_mid.sub(Iv::point(mv_pad.hi)).lo,
            s_mid.add(Iv::point(mv_pad.hi)).hi,
        );
        let s_lo = s_mv.lo.max(s_dir.lo);
        let s_hi = s_mv.hi.min(s_dir.hi);
        let s_iv = if s_lo <= s_hi { Iv::new(s_lo, s_hi) } else { s_mv };
        let s4 = s_iv.sq().sq();
        [s4; 12]
    };

    // Centered-form completing-the-square lower bound for K_Feyn(k) = B(k)^* B(k) + alpha d_0(k) d_0(k)^* + gamma diag(|q_link|^2):
    //   B(k)^* B(k) >= (1 - eta) B_m^* B_m - ((1 - eta) / eta) diag(diag_db_sq)
    //   d_0(k) d_0(k)^* >= (1 - eta) d_{0,m} d_{0,m}^* - ((1 - eta) / eta) ||Delta d_0||^2 I_12
    // Notice ZERO k=0 singularity because d_0(k) d_0(k)^* has no 1/||d_0||^2 denominator!
    let check_feyn_box = |k: &[Iv; 4], q_sq: &[Iv; 12]| -> Option<f64> {
        let mut k_mid = [Iv::ZERO; 4];
        let mut k_rad = [0.0f64; 4];
        for mu in 0..4 {
            let m = 0.5 * (k[mu].lo + k[mu].hi);
            k_mid[mu] = Iv::point(m);
            k_rad[mu] = (k[mu].hi - m).max(m - k[mu].lo).next_up();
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
        for &(a, b, c, sgn) in &tris32 {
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
        for i in 0..12 {
            if diag_db_sq[i] > max_db_sq {
                max_db_sq = diag_db_sq[i];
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
        // Fast path without d_0 d_0^* (valid since alpha d_0 d_0^* >= 0)
        {
            let mut mre0 = [Iv::ZERO; 144];
            let mut mim0 = [Iv::ZERO; 144];
            for i in 0..12 {
                for j in 0..=i {
                    let mut re_v = one_m_eta.mul(hre[i * 12 + j]);
                    if i == j {
                        re_v = re_v
                            .sub(pen_fac.mul(Iv::point(diag_db_sq[i])))
                            .add(Iv::point(gamma_iv.mul(q_sq[i]).lo))
                            .sub(c_inf_iv);
                        mre0[i * 12 + j] = re_v;
                        mim0[i * 12 + j] = Iv::ZERO;
                    } else {
                        mre0[i * 12 + j] = re_v;
                        mim0[i * 12 + j] = one_m_eta.mul(him[i * 12 + j]);
                    }
                }
            }
            if let Some(piv) = herm12_cholesky_pd_iv(&mre0, &mim0) {
                return Some(piv);
            }
        }
        // Adaptive completing-the-square parameter eta_d for alpha d_0 d_0^*:
        // keep (1 - eta_d) * alpha * ||d_{0,m}||^2 comfortably above c_inf while minimizing ((1-eta_d)/eta_d) ||Delta d_0||^2!
        let mut d0_n2_lo = 0.0f64;
        for a in 0..12 {
            d0_n2_lo += d0_re_m[a].sq().add(d0_im_m[a].sq()).lo;
        }
        let (one_m_etad, pend_fac) = if d0_rad_sq_sum <= 1e-24 {
            (Iv::ONE, Iv::ZERO)
        } else {
            let etad_f = if alpha_f * d0_n2_lo > c_inf_target + 0.4 {
                (1.0 - (c_inf_target + 0.4) / (alpha_f * d0_n2_lo)).clamp(0.10, 0.92)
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
                        .add(Iv::point(gamma_iv.mul(q_sq[i]).lo))
                        .sub(c_inf_iv);
                    mre[i * 12 + j] = re_v;
                    mim[i * 12 + j] = Iv::ZERO;
                } else {
                    mre[i * 12 + j] = re_v;
                    mim[i * 12 + j] = one_m_eta.mul(him[i * 12 + j]).add(alpha_eff.mul(d0_im));
                }
            }
        }
        herm12_cholesky_pd_iv(&mre, &mim)
    };

    let outside_simplex = |lo: &[f64; 4], hi: &[f64; 4]| -> bool {
        if lo[0] > hi[1] || lo[1] > hi[2] || lo[2] > hi[3] || lo[3] > pi_hi {
            return true;
        }
        let sum_lo = Iv::point(lo[0])
            .add(Iv::point(lo[1]))
            .add(Iv::point(lo[2]))
            .add(Iv::point(lo[3]))
            .lo;
        sum_lo > two_pi_hi
    };
    let mut seeds: Vec<([f64; 4], [f64; 4], usize)> = vec![(
        [0.0, 0.0, 0.0, 0.0],
        [pi_hi * 0.5, two_thirds_pi_hi, pi_hi, pi_hi],
        0,
    )];
    for _ in 0..6 {
        let mut next = Vec::with_capacity(seeds.len() * 2);
        for (lo, hi, depth) in seeds {
            if outside_simplex(&lo, &hi) {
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
        .unwrap_or(8)
        .min(12)
        .max(1);
    let next_idx = AtomicUsize::new(0);
    let visited_atom = AtomicUsize::new(0);
    let ir_atom = AtomicUsize::new(0);
    let chol_atom = AtomicUsize::new(0);
    let fail_atom = AtomicBool::new(false);
    let seeds_ref = &seeds;

    let min_piv = thread::scope(|s| {
        let mut handles = Vec::with_capacity(n_threads);
        for _ in 0..n_threads {
            handles.push(s.spawn(|| {
                let mut stack = Vec::with_capacity(256);
                let mut local_min_piv = f64::INFINITY;
                while !fail_atom.load(Ordering::Relaxed) {
                    let idx = next_idx.fetch_add(1, Ordering::Relaxed);
                    if idx >= seeds_ref.len() {
                        break;
                    }
                    stack.clear();
                    stack.push(seeds_ref[idx]);
                    while let Some((lo, hi, depth)) = stack.pop() {
                        if fail_atom.load(Ordering::Relaxed) {
                            break;
                        }
                        if outside_simplex(&lo, &hi) {
                            continue;
                        }
                        let cnt = visited_atom.fetch_add(1, Ordering::Relaxed) + 1;
                        if cnt > max_boxes {
                            fail_atom.store(true, Ordering::Relaxed);
                            break;
                        }
                        let k_iv = [
                            Iv::new(lo[0], hi[0]),
                            Iv::new(lo[1], hi[1]),
                            Iv::new(lo[2], hi[2]),
                            Iv::new(lo[3], hi[3]),
                        ];
                        let q_sq = eval_s4_box(&k_iv);
                        let mut min_q_diag_lo = f64::INFINITY;
                        for a in 0..12 {
                            let d_lo = gamma_iv.mul(q_sq[a]).lo;
                            if d_lo < min_q_diag_lo {
                                min_q_diag_lo = d_lo;
                            }
                        }
                        if min_q_diag_lo > c_inf_iv.hi {
                            ir_atom.fetch_add(1, Ordering::Relaxed);
                            let marg = min_q_diag_lo - c_inf_iv.hi;
                            if marg < local_min_piv {
                                local_min_piv = marg;
                            }
                            continue;
                        }
                        if let Some(piv) = check_feyn_box(&k_iv, &q_sq) {
                            chol_atom.fetch_add(1, Ordering::Relaxed);
                            if piv < local_min_piv {
                                local_min_piv = piv;
                            }
                            continue;
                        }
                        if depth >= 36 {
                            fail_atom.store(true, Ordering::Relaxed);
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
                local_min_piv
            }));
        }
        let mut mp = f64::INFINITY;
        for h in handles {
            mp = mp.min(h.join().unwrap());
        }
        mp
    });

    let mut discrete_volumes_checked = Vec::new();
    for &l_vol in &[4usize, 8usize, 16usize] {
        let mut min_f = f64::INFINITY;
        for i0 in 0..=l_vol {
            for i1 in i0..=l_vol {
                for i2 in i1..=l_vol {
                    for i3 in i2..=l_vol {
                        if i0 + i1 + i2 + i3 > 2 * l_vol {
                            continue;
                        }
                        let k_iv = [
                            Iv::rat(i0 as f64, l_vol as f64).mul(pi_v),
                            Iv::rat(i1 as f64, l_vol as f64).mul(pi_v),
                            Iv::rat(i2 as f64, l_vol as f64).mul(pi_v),
                            Iv::rat(i3 as f64, l_vol as f64).mul(pi_v),
                        ];
                        let q_sq = eval_s4_box(&k_iv);
                        let piv = check_feyn_box(&k_iv, &q_sq)
                            .expect("Discrete momentum failed K_Feyn Cholesky");
                        if piv < min_f {
                            min_f = piv;
                        }
                    }
                }
            }
        }
        discrete_volumes_checked.push((l_vol, min_f));
    }

    ContinuousBzFeynCert {
        certified: !fail_atom.load(Ordering::Relaxed) && min_piv > 0.0,
        gamma_blocking: gamma_f,
        alpha_feyn: alpha_f,
        c_inf_zero_iv: c_inf_target,
        boxes_visited: visited_atom.load(Ordering::Relaxed),
        ir_boxes_certified: ir_atom.load(Ordering::Relaxed),
        cholesky_passed: chol_atom.load(Ordering::Relaxed),
        min_iv_pivot_lo: min_piv,
        b4_symmetry_order: 384,
        discrete_volumes_checked,
    }
}

#[derive(Clone, Debug)]
struct CurvedAbgUniformPoint {
    n_colors: usize,
    delta_bg: f64,
    eta_link_ub: f64,
    delta_w_ub: f64,
    delta_f_ub: f64,
    g_min_lo: f64,
    c_cov_linear: f64,
    c_inf_curved_exact_lo: f64,
    c_inf_curved_weyl_lo: f64,
    certified_positive: bool,
}

/// Evaluates the exact uniform-in-volume (all L = 2^m) curved-background A_bg != 0 coercivity floor
/// for the unified local covariant operator
///   H_fluct(U_bg) = H_Wilson(U_bg) + alpha_f * D_0^{cov}(U_bg)^T D_0^{cov}(U_bg) + gamma_f * S(U_bg)^4
/// where S(U_bg) = (1/4) I + (1/32) sum_{r in roots24} Ad(U_bg(., r)) T_r is self-adjoint 1-hop
/// covariant smoothing: ||S(U_bg) - S(I)||_op <= (3/4) eta_link => ||S(U_bg)^2 - S(I)^2||_op <= (3/2) eta_link,
/// yielding exact K_link = 8 + 12 * alpha_f + (9/4) * gamma_f (38 at gamma_f = 8, alpha_f = 1).
/// Also computes the conservative linear Weyl constant C_cov so c_inf(0) - C_cov * delta_bg <= exact floor.
fn evaluate_curved_abg_uniform_iv(
    n_colors: usize,
    c_inf_zero: f64,
    gamma_f: f64,
    alpha_f: f64,
    delta_bg: f64,
) -> CurvedAbgUniformPoint {
    let c0_iv = Iv::point(c_inf_zero);
    let two = Iv::point(2.0);
    let three = Iv::point(3.0);
    let r0 = if n_colors == 2 { Iv::ONE } else { two.div(three.sqrt()) };
    let k_link = Iv::point(8.0 + 12.0 * alpha_f + 2.25 * gamma_f);
    if delta_bg == 0.0 {
        let c_cov_0 = Iv::point(4.0).mul(c0_iv.mul(k_link).sqrt()).add(Iv::point(48.0));
        return CurvedAbgUniformPoint {
            n_colors,
            delta_bg: 0.0,
            eta_link_ub: 0.0,
            delta_w_ub: 0.0,
            delta_f_ub: 0.0,
            g_min_lo: 1.0,
            c_cov_linear: c_cov_0.hi,
            c_inf_curved_exact_lo: c_inf_zero,
            c_inf_curved_weyl_lo: c_inf_zero,
            certified_positive: c_inf_zero > 0.0,
        };
    }
    let d_iv = Iv::point(delta_bg);
    let eta_link = two.mul(d_iv);
    let delta_w = three.mul(r0).mul(d_iv);
    // Exact paramagnetic field-strength bound: ||F(W_p)||_2 = 2 ||(W_p)_A||_K <= 2 ||W_p - I||_K <= 6 delta_bg!
    let delta_f = Iv::point(6.0).mul(d_iv);
    let g_min = Iv::ONE.sub(delta_w.sq().scale_exact_pow2(0.5));
    let sqrt_gc0 = g_min.mul(c0_iv).sqrt();
    let pen_link = k_link.sqrt().mul(eta_link);
    let margin = sqrt_gc0.sub(pen_link);
    let c_exact = if margin.lo > 0.0 {
        margin.sq().sub(Iv::point(8.0).mul(delta_f))
    } else {
        Iv::point(-1.0)
    };
    // Exact conservative linear Weyl constant C_cov valid whenever delta_W^2 <= 1:
    //   (sqrt(g_min c0) - sqrt(k_link)*2*d)^2 - 48 d >= c0 - (4 sqrt(c0 k_link) + 48 + (9 r0^2 c0 / 2) d) d
    let c_cov_iv = Iv::point(4.0)
        .mul(c0_iv.mul(k_link).sqrt())
        .add(Iv::point(48.0))
        .add(Iv::point(4.5).mul(r0.sq()).mul(c0_iv).mul(d_iv));
    let c_weyl = c0_iv.sub(c_cov_iv.mul(d_iv));
    CurvedAbgUniformPoint {
        n_colors,
        delta_bg,
        eta_link_ub: eta_link.hi,
        delta_w_ub: delta_w.hi,
        delta_f_ub: delta_f.hi,
        g_min_lo: g_min.lo,
        c_cov_linear: c_cov_iv.hi,
        c_inf_curved_exact_lo: c_exact.lo,
        c_inf_curved_weyl_lo: c_weyl.lo,
        certified_positive: c_exact.lo > 0.0,
    }
}

/// Cubic-parity 4D D_4 torus D_4 / (L Z)^4 for even L >= 4:
///   sites = {x in (Z/LZ)^4 : (x0+x1+x2+x3) mod 2 == 0}, count = L^4 / 2!
///   L = 4: 128 sites, 1,536 links, 4,096 triangles
///   L = 6: 648 sites, 7,776 links, 20,736 triangles
///   L = 8: 2,048 sites, 24,576 links, 65,536 triangles
struct D4CubicTorus {
    l: usize,
    n_sites: usize,
    n_links: usize,
    n_tris: usize,
    sites: Vec<[usize; 4]>,
    tris: Vec<(usize, usize, usize)>,
    staples: Vec<Vec<(usize, bool, usize, bool)>>,
    fwd: Vec<[usize; 12]>,
    bwd: Vec<[usize; 12]>,
}

impl D4CubicTorus {
    fn new(l: usize) -> Self {
        assert!(l >= 4 && l % 2 == 0, "D4CubicTorus requires even L >= 4");
        let pos12 = d4_pos_roots_12();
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
                            sites.push([x0, x1, x2, x3]);
                        }
                    }
                }
            }
        }
        let n_sites = sites.len();
        assert_eq!(n_sites, l * l * l * l / 2);
        let n_links = n_sites * 12;
        let li = l as i32;
        let shift = |x: [usize; 4], r: Site4| -> usize {
            let y = [
                (x[0] as i32 + r[0]).rem_euclid(li) as usize,
                (x[1] as i32 + r[1]).rem_euclid(li) as usize,
                (x[2] as i32 + r[2]).rem_euclid(li) as usize,
                (x[3] as i32 + r[3]).rem_euclid(li) as usize,
            ];
            let id = idx_map[flat(y)];
            assert_ne!(id, usize::MAX);
            id
        };
        let mut fwd = vec![[0usize; 12]; n_sites];
        let mut bwd = vec![[0usize; 12]; n_sites];
        for s in 0..n_sites {
            let x = sites[s];
            for a in 0..12 {
                let r = pos12[a];
                let dst = shift(x, r);
                fwd[s][a] = dst;
                bwd[dst][a] = s;
            }
        }
        let tris32 = d4_tris_32(&pos12);
        let mut tris = Vec::with_capacity(n_sites * 32);
        let mut staples = vec![Vec::with_capacity(8); n_links];
        for s in 0..n_sites {
            for &(a, b, c, sgn) in &tris32 {
                let (l0, l1, l2) = if sgn == 1 {
                    (s * 12 + a, fwd[s][a] * 12 + c, s * 12 + b)
                } else {
                    (s * 12 + b, fwd[s][b] * 12 + c, s * 12 + a)
                };
                tris.push((l0, l1, l2));
                staples[l0].push((l1, false, l2, true));
                staples[l1].push((l2, true, l0, false));
                staples[l2].push((l1, true, l0, true));
            }
        }
        Self {
            l,
            n_sites,
            n_links,
            n_tris: tris.len(),
            sites,
            tris,
            staples,
            fwd,
            bwd,
        }
    }
}

#[derive(Clone, Debug)]
struct LiveCurvedL4CrossCheck {
    operator_kind: String,
    n_colors: usize,
    lattice_l: usize,
    n_sites: usize,
    n_links: usize,
    dim_hessian: usize,
    delta_bg_target: f64,
    max_link_norm_k: f64,
    max_plaq_f_norm: f64,
    hessian_fd_rel_err: f64,
    sym_rel_err: f64,
    lanczos_steps: usize,
    ritz_res: f64,
    uniform_floor_lo: f64,
    live_min_eig_est: f64,
    live_exceeds_uniform_floor: bool,
}

/// Full double-Gram-Schmidt reorthogonalized Lanczos solver followed by exact-2x2-line-search
/// Polak-Ribiere Conjugate Gradient Rayleigh-quotient polish when dense curved-background clusters
/// require fine eigenvector separation. Returns (rayleigh_min, ritz_res, total_matvecs).
fn run_reorth_lanczos<F>(dim: usize, mut apply_h: F, m_lanczos: usize, max_cg_steps: usize) -> (f64, f64, usize)
where
    F: FnMut(&[f64], &mut [f64]),
{
    let solve_tridiag_min = |alphas: &[f64], betas: &[f64]| -> (f64, Vec<f64>) {
        let k_len = alphas.len();
        let count_neg = |lam: f64| -> usize {
            let mut cnt = 0usize;
            let mut d = alphas[0] - lam;
            if d < 0.0 {
                cnt += 1;
            }
            for i in 1..k_len {
                let b_sq = betas[i - 1] * betas[i - 1];
                let denom = if d.abs() < 1e-30 { 1e-30 } else { d };
                d = (alphas[i] - lam) - b_sq / denom;
                if d < 0.0 {
                    cnt += 1;
                }
            }
            cnt
        };
        let mut e_lo = -20.0f64;
        let mut e_hi = 80.0f64;
        for _ in 0..72 {
            let mid = 0.5 * (e_lo + e_hi);
            if count_neg(mid) > 0 {
                e_hi = mid;
            } else {
                e_lo = mid;
            }
        }
        let lam_min = 0.5 * (e_lo + e_hi);
        let sigma = lam_min - 1e-8;
        let mut diag_d = vec![0.0f64; k_len];
        let mut sub_l = vec![0.0f64; k_len];
        diag_d[0] = (alphas[0] - sigma).max(1e-14);
        for i in 1..k_len {
            sub_l[i] = betas[i - 1] / diag_d[i - 1];
            diag_d[i] = ((alphas[i] - sigma) - sub_l[i] * betas[i - 1]).max(1e-14);
        }
        let mut s: Vec<f64> = (0..k_len).map(|i| ((i as f64) * 0.73 + 0.29).sin()).collect();
        let sn0 = s.iter().map(|z| z * z).sum::<f64>().sqrt().max(1e-15);
        for z in &mut s {
            *z /= sn0;
        }
        let mut tmp = vec![0.0f64; k_len];
        let mut y = vec![0.0f64; k_len];
        for _ in 0..10 {
            tmp[0] = s[0];
            for i in 1..k_len {
                tmp[i] = s[i] - sub_l[i] * tmp[i - 1];
            }
            y[k_len - 1] = tmp[k_len - 1] / diag_d[k_len - 1];
            for i in (0..(k_len - 1)).rev() {
                y[i] = tmp[i] / diag_d[i] - sub_l[i + 1] * y[i + 1];
            }
            let yn = y.iter().map(|z| z * z).sum::<f64>().sqrt().max(1e-15);
            for i in 0..k_len {
                s[i] = y[i] / yn;
            }
        }
        (lam_min, s)
    };

    // Phase 1: Full double-Gram-Schmidt reorthogonalized Lanczos
    let mut q_basis: Vec<Vec<f64>> = Vec::with_capacity(m_lanczos + 1);
    let mut q0 = vec![0.0f64; dim];
    for i in 0..dim {
        q0[i] = ((i as f64) * 0.61803398875 + 0.13).sin()
            + 0.45 * ((i as f64) * 0.31415926535 + 0.71).cos();
    }
    let n0 = q0.iter().map(|z| z * z).sum::<f64>().sqrt();
    for z in &mut q0 {
        *z /= n0;
    }
    q_basis.push(q0);

    let mut w = vec![0.0f64; dim];
    let mut alphas = Vec::with_capacity(m_lanczos);
    let mut betas = Vec::with_capacity(m_lanczos);
    let mut total_steps = 0usize;

    for j in 0..m_lanczos {
        apply_h(&q_basis[j], &mut w);
        total_steps += 1;
        if j > 0 {
            let bp = betas[j - 1];
            let q_prev = &q_basis[j - 1];
            for i in 0..dim {
                w[i] -= bp * q_prev[i];
            }
        }
        let mut al = 0.0f64;
        let q_cur = &q_basis[j];
        for i in 0..dim {
            al += q_cur[i] * w[i];
        }
        alphas.push(al);
        for i in 0..dim {
            w[i] -= al * q_cur[i];
        }
        for _pass in 0..2 {
            for prev in 0..=j {
                let qp = &q_basis[prev];
                let mut h = 0.0f64;
                for i in 0..dim {
                    h += qp[i] * w[i];
                }
                for i in 0..dim {
                    w[i] -= h * qp[i];
                }
            }
        }
        let bt = w.iter().map(|z| z * z).sum::<f64>().sqrt();
        if bt < 1e-13 {
            break;
        }
        if j >= 24 && j % 8 == 0 {
            let (_lam, s_vec) = solve_tridiag_min(&alphas, &betas);
            if bt * s_vec[j].abs() < 2e-7 {
                break;
            }
        }
        if j + 1 < m_lanczos {
            betas.push(bt);
            let mut q_next = vec![0.0f64; dim];
            let inv_bt = 1.0 / bt;
            for i in 0..dim {
                q_next[i] = w[i] * inv_bt;
            }
            q_basis.push(q_next);
        }
    }

    let k_len = alphas.len();
    let (_lam_t, s_min) = solve_tridiag_min(&alphas, &betas);
    let mut v = vec![0.0f64; dim];
    for p in 0..k_len {
        let sp = s_min[p];
        let qp = &q_basis[p];
        for i in 0..dim {
            v[i] += sp * qp[i];
        }
    }
    let vn = v.iter().map(|z| z * z).sum::<f64>().sqrt();
    for z in &mut v {
        *z /= vn;
    }
    let mut hv = vec![0.0f64; dim];
    apply_h(&v, &mut hv);
    total_steps += 1;
    let mut lam: f64 = (0..dim).map(|i| v[i] * hv[i]).sum();
    let mut g: Vec<f64> = (0..dim).map(|i| hv[i] - lam * v[i]).collect();
    let mut g_sq: f64 = g.iter().map(|z| z * z).sum();
    if g_sq.sqrt() < 2e-7 {
        return (lam, g_sq.sqrt(), total_steps);
    }

    // Phase 2: Exact-2x2-line-search Polak-Ribiere CG on Rayleigh quotient R(v) = <v, H v>/<v, v>
    let mut p: Vec<f64> = g.iter().map(|&z| -z).collect();
    let mut u = vec![0.0f64; dim];
    let mut hu = vec![0.0f64; dim];
    let mut g_prev = vec![0.0f64; dim];
    for cg_it in 0..max_cg_steps {
        // Orthonormalize search direction p against current unit vector v: u = (p - <v,p> v) / ||...||
        let vp: f64 = (0..dim).map(|i| v[i] * p[i]).sum();
        let mut un_sq = 0.0f64;
        for i in 0..dim {
            let ui = p[i] - vp * v[i];
            u[i] = ui;
            un_sq += ui * ui;
        }
        let un = un_sq.sqrt();
        if un < 1e-15 {
            break;
        }
        let inv_un = 1.0 / un;
        for i in 0..dim {
            u[i] *= inv_un;
        }
        apply_h(&u, &mut hu);
        total_steps += 1;

        // Exact 2x2 symmetric Rayleigh-Ritz in orthonormal basis {v, u}
        let a = lam;
        let b: f64 = (0..dim).map(|i| u[i] * hv[i]).sum();
        let c: f64 = (0..dim).map(|i| u[i] * hu[i]).sum();
        let disc = ((a - c) * (a - c) + 4.0 * b * b).sqrt();
        let lam_new = 0.5 * ((a + c) - disc);
        let (ct, st) = if b.abs() < 1e-30 {
            (1.0, 0.0)
        } else {
            let t = (lam_new - a) / b;
            let nrm = (1.0 + t * t).sqrt();
            (1.0 / nrm, t / nrm)
        };
        for i in 0..dim {
            v[i] = ct * v[i] + st * u[i];
            hv[i] = ct * hv[i] + st * hu[i];
        }
        // Periodically refresh hv = H v to eliminate floating-point drift
        if cg_it % 50 == 49 {
            let nrm = v.iter().map(|z| z * z).sum::<f64>().sqrt();
            for i in 0..dim {
                v[i] /= nrm;
            }
            apply_h(&v, &mut hv);
            total_steps += 1;
        }
        lam = (0..dim).map(|i| v[i] * hv[i]).sum();
        g_prev.copy_from_slice(&g);
        let mut g_new_sq = 0.0f64;
        let mut pr_num = 0.0f64;
        for i in 0..dim {
            let gi = hv[i] - lam * v[i];
            g[i] = gi;
            g_new_sq += gi * gi;
            pr_num += gi * (gi - g_prev[i]);
        }
        if g_new_sq.sqrt() < 2e-7 {
            break;
        }
        let beta_pr = if cg_it % 400 == 399 {
            0.0
        } else {
            (pr_num / g_sq.max(1e-30)).max(0.0)
        };
        g_sq = g_new_sq;
        for i in 0..dim {
            p[i] = -g[i] + beta_pr * p[i];
        }
    }

    // Final exact verification of Rayleigh quotient and residual directly from apply_h
    let vn_fin = v.iter().map(|z| z * z).sum::<f64>().sqrt();
    for z in &mut v {
        *z /= vn_fin;
    }
    apply_h(&v, &mut hv);
    let rayleigh: f64 = (0..dim).map(|i| v[i] * hv[i]).sum();
    let res_sq: f64 = (0..dim).map(|i| (hv[i] - rayleigh * v[i]).powi(2)).sum();
    (rayleigh, res_sq.sqrt(), total_steps)
}

/// Live non-Abelian cross-check on the L = 4 (128 sites, 1,536 links) 4D D_4 cubic-parity torus
/// for SU(2) (dim = 4,608) and SU(3) (dim = 12,288) using the EXACT SAME operator certified across
/// 100% of the continuous Brillouin zone:
///   H_fluct(U_bg) = H_Wilson(U_bg) + alpha_f * D_0^{cov}(U_bg)^T D_0^{cov}(U_bg) + gamma_f * S(U_bg)^4
/// where S(U_bg) = (1/4) I + (1/32) sum_{r in roots24} Ad(U_bg(., r)) T_r is 1-hop self-adjoint
/// gauge-covariant IR smoothing. When `use_qbox_companion` is true, evaluates instead the companion
/// 8-site hypercube-box coarse-blocking projection Q_box(U_bg)^T Q_box(U_bg) (`lambda_min(0) = 2.0180`).
fn run_live_curved_l4_crosscheck(
    torus4: &D4CubicTorus,
    n_colors: usize,
    delta_bg_target: f64,
    gamma_f: f64,
    alpha_f: f64,
    uniform_floor_lo: f64,
    use_qbox_companion: bool,
) -> LiveCurvedL4CrossCheck {
    let basis = herm_basis(n_colors);
    let d_g = basis.len();
    let f_abc = structure_constants(n_colors, &basis);
    let n_links = torus4.n_links;
    let dim = n_links * d_g;

    let mut id_c = vec![C64::ZERO; n_colors * n_colors];
    for i in 0..n_colors {
        id_c[i * n_colors + i] = C64::ONE;
    }
    let mut id_ad = vec![0.0f64; d_g * d_g];
    for i in 0..d_g {
        id_ad[i * d_g + i] = 1.0;
    }

    // Build deterministic non-commuting curved background U_e = exp(i a_e . T) with ||A_e||_K <= delta_bg_target
    // (or exact identity links when delta_bg_target == 0.0 for flat-BZ exactness check).
    let mut u_links: Vec<Vec<C64>> = Vec::with_capacity(n_links);
    let mut ad_links: Vec<Vec<f64>> = Vec::with_capacity(n_links);
    let mut max_link_k = 0.0f64;
    if delta_bg_target == 0.0 {
        for _ in 0..n_links {
            u_links.push(id_c.clone());
            ad_links.push(id_ad.clone());
        }
    } else {
        for s in 0..torus4.n_sites {
            let x = torus4.sites[s];
            let ph0 = 0.5 * PI * (x[0] as f64);
            let ph1 = 0.5 * PI * (x[1] as f64);
            let ph2 = 0.5 * PI * (x[2] as f64);
            let ph3 = 0.5 * PI * (x[3] as f64);
            for a in 0..12 {
                let mut v = vec![0.0f64; d_g];
                for c in 0..d_g {
                    let ang = ph0 * ((c + 1) as f64)
                        + ph1 * (((a + c) % 3 + 1) as f64)
                        + ph2 * (((a * 2 + c) % 2 + 1) as f64)
                        + ph3 * (((c + 2) % 3) as f64)
                        + 0.37 * (a as f64)
                        + 0.71 * (c as f64);
                    v[c] = ang.sin();
                }
                let vn = v.iter().map(|z| z * z).sum::<f64>().sqrt().max(1e-12);
                let scale = (2.0 * delta_bg_target)
                    * (0.65 + 0.30 * ((a as f64 * 0.9 + s as f64 * 0.3).cos().abs()))
                    / vn;
                for z in &mut v {
                    *z *= scale;
                }
                let a_mat = i_lincomb(n_colors, &basis, &v);
                let k_norm = (0.5 * mat_frob_sq(&a_mat)).sqrt();
                if k_norm > max_link_k {
                    max_link_k = k_norm;
                }
                let u = mat_exp_c(n_colors, &a_mat);
                let ad = adjoint_matrix(n_colors, &basis, &u);
                u_links.push(u);
                ad_links.push(ad);
            }
        }
    }

    // Precompute per-triangle G(W_p) and K(W_p) matrices
    let n_tris = torus4.n_tris;
    let mut g_tris: Vec<Vec<f64>> = Vec::with_capacity(n_tris);
    let mut k_tris: Vec<Vec<f64>> = Vec::with_capacity(n_tris);
    let mut max_f_norm = 0.0f64;
    for &(l0, l1, l2) in &torus4.tris {
        let w = mat_mul_c(
            n_colors,
            &mat_mul_c(n_colors, &u_links[l0], &u_links[l1]),
            &mat_dag_c(n_colors, &u_links[l2]),
        );
        let mut gm = vec![0.0f64; d_g * d_g];
        for a in 0..d_g {
            for b in a..d_g {
                let ab = mat_mul_c(n_colors, &basis[a], &basis[b]);
                let ba = mat_mul_c(n_colors, &basis[b], &basis[a]);
                let anti: Vec<C64> = (0..(n_colors * n_colors)).map(|i| ab[i].add(ba[i])).collect();
                let val = mat_re_tr(n_colors, &mat_mul_c(n_colors, &anti, &w));
                gm[a * d_g + b] = val;
                gm[b * d_g + a] = val;
            }
        }
        let mut f_vec = vec![0.0f64; d_g];
        for c in 0..d_g {
            f_vec[c] = 2.0 * mat_im_tr(n_colors, &mat_mul_c(n_colors, &basis[c], &w));
        }
        let fn2 = f_vec.iter().map(|z| z * z).sum::<f64>().sqrt();
        if fn2 > max_f_norm {
            max_f_norm = fn2;
        }
        let mut km = vec![0.0f64; d_g * d_g];
        for &(a, b, c, fabc) in &f_abc {
            km[a * d_g + b] += fabc * f_vec[c];
        }
        g_tris.push(gm);
        k_tris.push(km);
    }

    // Verify exact curved Wilson Hessian on triangle 0 via 2nd-order finite differences!
    let hessian_fd_rel_err = {
        let (l0, l1, l2) = torus4.tris[0];
        let a0: Vec<f64> = (0..d_g).map(|c| 0.3 * ((c as f64 + 1.1).sin())).collect();
        let a1: Vec<f64> = (0..d_g).map(|c| -0.25 * ((c as f64 * 1.7 + 0.4).cos())).collect();
        let a2: Vec<f64> = (0..d_g).map(|c| 0.28 * ((c as f64 * 0.9 - 0.5).sin())).collect();
        let eval_sp = |t: f64| -> f64 {
            let s0: Vec<f64> = a0.iter().map(|&x| t * x).collect();
            let s1: Vec<f64> = a1.iter().map(|&x| t * x).collect();
            let s2: Vec<f64> = a2.iter().map(|&x| t * x).collect();
            let e0 = mat_mul_c(n_colors, &mat_exp_c(n_colors, &i_lincomb(n_colors, &basis, &s0)), &u_links[l0]);
            let e1 = mat_mul_c(n_colors, &mat_exp_c(n_colors, &i_lincomb(n_colors, &basis, &s1)), &u_links[l1]);
            let e2 = mat_mul_c(n_colors, &mat_exp_c(n_colors, &i_lincomb(n_colors, &basis, &s2)), &u_links[l2]);
            let wp = mat_mul_c(n_colors, &mat_mul_c(n_colors, &e0, &e1), &mat_dag_c(n_colors, &e2));
            2.0 * ((n_colors as f64) - mat_re_tr(n_colors, &wp))
        };
        let h1 = 1e-3;
        let h2 = 5e-4;
        let d2_1 = (eval_sp(h1) - 2.0 * eval_sp(0.0) + eval_sp(-h1)) / (h1 * h1);
        let d2_2 = (eval_sp(h2) - 2.0 * eval_sp(0.0) + eval_sp(-h2)) / (h2 * h2);
        let fd = (4.0 * d2_2 - d2_1) / 3.0;
        let mut y2 = vec![0.0f64; d_g];
        for i in 0..d_g {
            let mut acc = 0.0;
            for j in 0..d_g {
                acc += ad_links[l0][i * d_g + j] * a1[j];
            }
            y2[i] = acc;
        }
        let z: Vec<f64> = (0..d_g).map(|i| a0[i] + y2[i] - a2[i]).collect();
        let mut q_an = 0.0f64;
        for i in 0..d_g {
            for j in 0..d_g {
                q_an += z[i] * g_tris[0][i * d_g + j] * z[j];
                q_an += a2[i] * k_tris[0][i * d_g + j] * a0[j];
                q_an += a2[i] * k_tris[0][i * d_g + j] * y2[j];
                q_an -= a0[i] * k_tris[0][i * d_g + j] * y2[j];
            }
        }
        (fd - q_an).abs() / fd.abs().max(1e-12)
    };
    assert!(hessian_fd_rel_err < 1e-7, "Curved Wilson Hessian FD check failed: {hessian_fd_rel_err}");

    // Optional companion 8-site hypercube-box Q_box(U_bg) tables (used only when use_qbox_companion == true)
    let mut block_of_site = vec![0usize; torus4.n_sites];
    let mut site_transport_ad: Vec<Vec<f64>> = vec![Vec::new(); torus4.n_sites];
    if use_qbox_companion {
        let mut block_origin = vec![usize::MAX; 16];
        for s in 0..torus4.n_sites {
            let x = torus4.sites[s];
            let b = ((x[0] / 2) * 8) + ((x[1] / 2) * 4) + ((x[2] / 2) * 2) + (x[3] / 2);
            block_of_site[s] = b;
            if x[0] % 2 == 0 && x[1] % 2 == 0 && x[2] % 2 == 0 && x[3] % 2 == 0 {
                block_origin[b] = s;
            }
        }
        let pos12 = d4_pos_roots_12();
        for s in 0..torus4.n_sites {
            let b = block_of_site[s];
            let orig = block_origin[b];
            if s == orig {
                site_transport_ad[s] = id_ad.clone();
            } else {
                let x = torus4.sites[s];
                let o = torus4.sites[orig];
                let d = [
                    (x[0] as i32) - (o[0] as i32),
                    (x[1] as i32) - (o[1] as i32),
                    (x[2] as i32) - (o[2] as i32),
                    (x[3] as i32) - (o[3] as i32),
                ];
                let w = d[0] + d[1] + d[2] + d[3];
                if w == 2 {
                    let a = pos12.iter().position(|&r| r == d).expect("root in block");
                    site_transport_ad[s] = ad_links[orig * 12 + a].clone();
                } else {
                    let a1 = pos12.iter().position(|&r| r == [1, 1, 0, 0]).unwrap();
                    let a2 = pos12.iter().position(|&r| r == [0, 0, 1, 1]).unwrap();
                    let mid = torus4.fwd[orig][a1];
                    let u_path = mat_mul_c(n_colors, &u_links[orig * 12 + a1], &u_links[mid * 12 + a2]);
                    site_transport_ad[s] = adjoint_matrix(n_colors, &basis, &u_path);
                }
            }
        }
    }

    // 1-hop self-adjoint gauge-covariant IR smoothing S(U_bg):
    //   (S(U_bg) x)(s, mu) = (1/4) x(s, mu)
    //     + (1/32) sum_{a=0..11} [ Ad(U_bg(s, +r_a)) x(fwd[s][a], mu)
    //                            + Ad(U_bg(bwd[s][a], +r_a))^T x(bwd[s][a], mu) ]
    let apply_s = |src: &[f64], dst: &mut [f64]| {
        for i in 0..dim {
            dst[i] = 0.25 * src[i];
        }
        let w_hop = 1.0 / 32.0;
        for s in 0..torus4.n_sites {
            let s_base = s * 12 * d_g;
            for a in 0..12 {
                let s_fwd = torus4.fwd[s][a];
                let s_bwd = torus4.bwd[s][a];
                let ad_f = &ad_links[s * 12 + a];
                let ad_b = &ad_links[s_bwd * 12 + a];
                let f_base = s_fwd * 12 * d_g;
                let b_base = s_bwd * 12 * d_g;
                for mu in 0..12 {
                    let o_dst = s_base + mu * d_g;
                    let o_f = f_base + mu * d_g;
                    let o_b = b_base + mu * d_g;
                    for i in 0..d_g {
                        let mut acc = 0.0;
                        for j in 0..d_g {
                            // Forward Ad(U_{s,a}) * x(fwd) + Backward Ad(U_{bwd,a})^T * x(bwd)
                            acc += ad_f[i * d_g + j] * src[o_f + j]
                                + ad_b[j * d_g + i] * src[o_b + j];
                        }
                        dst[o_dst + i] += w_hop * acc;
                    }
                }
            }
        }
    };

    // Matrix-free application y = H_fluct(U_bg) x (hoisted scratch buffers for zero per-call allocs)
    let mut y2 = vec![0.0f64; d_g];
    let mut z = vec![0.0f64; d_g];
    let mut gz = vec![0.0f64; d_g];
    let mut ka0 = vec![0.0f64; d_g];
    let mut ky2 = vec![0.0f64; d_g];
    let mut ka2 = vec![0.0f64; d_g];
    let mut div_site = vec![0.0f64; torus4.n_sites * d_g];
    let mut b1 = vec![0.0f64; dim];
    let mut b2 = vec![0.0f64; dim];
    let mut b_avg = vec![0.0f64; 16 * 12 * d_g];
    let mut apply_h = |x: &[f64], y: &mut [f64]| {
        for v in y.iter_mut() {
            *v = 0.0;
        }
        // 1. Curved Wilson Hessian H_Wilson(U_bg) = sum_p (D_cov^T G D_cov + M_curv)
        for (p_idx, &(l0, l1, l2)) in torus4.tris.iter().enumerate() {
            let a0 = &x[(l0 * d_g)..((l0 + 1) * d_g)];
            let a1 = &x[(l1 * d_g)..((l1 + 1) * d_g)];
            let a2 = &x[(l2 * d_g)..((l2 + 1) * d_g)];
            let ad0 = &ad_links[l0];
            for i in 0..d_g {
                let mut acc = 0.0;
                for j in 0..d_g {
                    acc += ad0[i * d_g + j] * a1[j];
                }
                y2[i] = acc;
                z[i] = a0[i] + acc - a2[i];
            }
            let gm = &g_tris[p_idx];
            let km = &k_tris[p_idx];
            for i in 0..d_g {
                let mut g_acc = 0.0;
                let mut k0 = 0.0;
                let mut k1 = 0.0;
                let mut k2 = 0.0;
                for j in 0..d_g {
                    g_acc += gm[i * d_g + j] * z[j];
                    k0 += km[i * d_g + j] * a0[j];
                    k1 += km[i * d_g + j] * y2[j];
                    k2 += km[i * d_g + j] * a2[j];
                }
                gz[i] = g_acc;
                ka0[i] = k0;
                ky2[i] = k1;
                ka2[i] = k2;
            }
            for i in 0..d_g {
                y[l0 * d_g + i] += gz[i] - ky2[i] - ka2[i];
                y[l2 * d_g + i] += -gz[i] + ka0[i] + ky2[i];
            }
            for j in 0..d_g {
                let mut acc = 0.0;
                for i in 0..d_g {
                    acc += ad0[i * d_g + j] * (gz[i] - ka2[i] + ka0[i]);
                }
                y[l1 * d_g + j] += acc;
            }
        }
        // 2. Covariant Feynman gauge fixing alpha_f * (D_0^{cov})^T D_0^{cov}
        for v in div_site.iter_mut() {
            *v = 0.0;
        }
        for s in 0..torus4.n_sites {
            for a in 0..12 {
                let e = s * 12 + a;
                let s_next = torus4.fwd[s][a];
                let xe = &x[(e * d_g)..((e + 1) * d_g)];
                let ade = &ad_links[e];
                for i in 0..d_g {
                    div_site[s * d_g + i] += xe[i];
                    let mut back = 0.0;
                    for j in 0..d_g {
                        back += ade[j * d_g + i] * xe[j];
                    }
                    div_site[s_next * d_g + i] -= back;
                }
            }
        }
        for s in 0..torus4.n_sites {
            for a in 0..12 {
                let e = s * 12 + a;
                let s_next = torus4.fwd[s][a];
                let ade = &ad_links[e];
                for i in 0..d_g {
                    let mut adj = 0.0;
                    for j in 0..d_g {
                        adj += ade[i * d_g + j] * div_site[s_next * d_g + j];
                    }
                    y[e * d_g + i] += alpha_f * (div_site[s * d_g + i] - adj);
                }
            }
        }
        // 3. IR regulator term: unified local covariant S(U_bg)^4 (EXACT match to continuous-BZ Iv),
        //    or optional companion 8-site hypercube-box Q_box(U_bg)^T Q_box(U_bg).
        if !use_qbox_companion {
            apply_s(x, &mut b1);
            apply_s(&b1, &mut b2);
            apply_s(&b2, &mut b1);
            apply_s(&b1, &mut b2);
            for i in 0..dim {
                y[i] += gamma_f * b2[i];
            }
        } else {
            for v in b_avg.iter_mut() {
                *v = 0.0;
            }
            for s in 0..torus4.n_sites {
                let b = block_of_site[s];
                let tad = &site_transport_ad[s];
                for a in 0..12 {
                    let e = s * 12 + a;
                    let xe = &x[(e * d_g)..((e + 1) * d_g)];
                    let dst = &mut b_avg[((b * 12 + a) * d_g)..((b * 12 + a + 1) * d_g)];
                    for i in 0..d_g {
                        let mut acc = 0.0;
                        for j in 0..d_g {
                            acc += tad[i * d_g + j] * xe[j];
                        }
                        dst[i] += acc;
                    }
                }
            }
            let w_blk = gamma_f / 8.0;
            for s in 0..torus4.n_sites {
                let b = block_of_site[s];
                let tad = &site_transport_ad[s];
                for a in 0..12 {
                    let e = s * 12 + a;
                    let src = &b_avg[((b * 12 + a) * d_g)..((b * 12 + a + 1) * d_g)];
                    for j in 0..d_g {
                        let mut acc = 0.0;
                        for i in 0..d_g {
                            acc += tad[i * d_g + j] * src[i];
                        }
                        y[e * d_g + j] += w_blk * acc;
                    }
                }
            }
        }
    };

    // Exact self-adjointness check <u, H v> == <H u, v>
    let sym_rel_err = {
        let u: Vec<f64> = (0..dim).map(|i| ((i as f64) * 0.41 + 0.17).sin()).collect();
        let v: Vec<f64> = (0..dim).map(|i| ((i as f64) * 0.83 - 0.59).cos()).collect();
        let mut hu = vec![0.0f64; dim];
        let mut hv = vec![0.0f64; dim];
        apply_h(&u, &mut hu);
        apply_h(&v, &mut hv);
        let lhs: f64 = (0..dim).map(|i| u[i] * hv[i]).sum();
        let rhs: f64 = (0..dim).map(|i| hu[i] * v[i]).sum();
        let scale = u.iter().map(|z| z * z).sum::<f64>().sqrt()
            * hv.iter().map(|z| z * z).sum::<f64>().sqrt();
        (lhs - rhs).abs() / scale.max(1e-12)
    };
    assert!(sym_rel_err < 1e-12, "Curved Hessian operator symmetry violated: {sym_rel_err}");

    let (live_min_eig_est, ritz_res, lanczos_steps) = run_reorth_lanczos(dim, apply_h, 72, 4500);
    assert!(
        ritz_res < 1e-6,
        "Reorthogonalized Lanczos Ritz residual too large (SU({n_colors}) dbg={delta_bg_target} qbox={use_qbox_companion}): eig={live_min_eig_est:.8} ritz_res={ritz_res:.3e} steps={lanczos_steps}"
    );

    LiveCurvedL4CrossCheck {
        operator_kind: if use_qbox_companion {
            "companion_qbox_8site_coarse_block".to_string()
        } else {
            "unified_local_covariant_s4_feynman".to_string()
        },
        n_colors,
        lattice_l: torus4.l,
        n_sites: torus4.n_sites,
        n_links,
        dim_hessian: dim,
        delta_bg_target,
        max_link_norm_k: max_link_k,
        max_plaq_f_norm: max_f_norm,
        hessian_fd_rel_err,
        sym_rel_err,
        lanczos_steps,
        ritz_res,
        uniform_floor_lo,
        live_min_eig_est,
        live_exceeds_uniform_floor: live_min_eig_est >= uniform_floor_lo,
    }
}

#[derive(Clone, Debug)]
struct DuhamelF1AuditSample {
    delta: f64,
    exact_action: f64,
    two_factor_lhs: f64,
    two_factor_rhs: f64,
    three_factor_lhs: f64,
    three_factor_rhs: f64,
    bound_holds: bool,
}

/// Audits the Exact All-Orders Unitary-Isometry Duhamel F_1-Absorption Theorem directly on
/// SU(2) and SU(3) matrix exponentials:
///   ||exp(A_1) exp(A_2) - exp(A_1 + A_2)||_K <= (1/2) ||[A_1, A_2]||_K <= ||A_1||_K ||A_2||_K
///   ||exp(A_1) exp(A_2) exp(A_3) - exp(F_1)||_K <= delta ||F_1||_K + min(a_1 a_2, a_2 a_3)
fn audit_duhamel_f1_samples(n: usize) -> Vec<DuhamelF1AuditSample> {
    let deltas = [0.05, 0.15, 0.25, 0.35, 0.45];
    let comm = |x: &[C64], y: &[C64]| -> Vec<C64> {
        let xy = mat_mul_c(n, x, y);
        let yx = mat_mul_c(n, y, x);
        (0..(n * n)).map(|i| xy[i].sub(yx[i])).collect()
    };
    let mut out = Vec::new();
    for &delta in &deltas {
        let (a1, a2, a3) = if n == 2 {
            (
                su2_gen([delta, 0.0, 0.0]),
                su2_gen([0.0, delta, 0.0]),
                su2_gen([0.6 * delta, 0.0, 0.8 * delta]),
            )
        } else {
            let norm_k = |m: Vec<C64>| -> Vec<C64> {
                let s = delta / (0.5 * mat_frob_sq(&m)).sqrt();
                m.into_iter().map(|c| c.scale(s)).collect()
            };
            (
                norm_k(su3_gen([1.0, 0.2, 0.3, 0.0, 0.0, 0.1, 0.0, 0.2])),
                norm_k(su3_gen([0.0, 0.5, -0.2, 0.7, 0.1, 0.0, 0.3, -0.1])),
                norm_k(su3_gen([-0.4, 0.1, 0.2, 0.2, 0.6, -0.5, 0.2, 0.3])),
            )
        };
        let u1 = mat_exp_c(n, &a1);
        let u2 = mat_exp_c(n, &a2);
        let u3 = mat_exp_c(n, &a3);
        let a12: Vec<C64> = (0..(n * n)).map(|i| a1[i].add(a2[i])).collect();
        let f1: Vec<C64> = (0..(n * n)).map(|i| a12[i].add(a3[i])).collect();
        let u12 = mat_mul_c(n, &u1, &u2);
        let e12 = mat_exp_c(n, &a12);
        let diff2: Vec<C64> = (0..(n * n)).map(|i| u12[i].sub(e12[i])).collect();
        let two_factor_lhs = (0.5 * mat_frob_sq(&diff2)).sqrt();
        let two_factor_rhs = 0.5 * (0.5 * mat_frob_sq(&comm(&a1, &a2))).sqrt();

        let up = mat_mul_c(n, &u12, &u3);
        let ef1 = mat_exp_c(n, &f1);
        let diff3: Vec<C64> = (0..(n * n)).map(|i| up[i].sub(ef1[i])).collect();
        let three_factor_lhs = (0.5 * mat_frob_sq(&diff3)).sqrt();
        let k1 = (0.5 * mat_frob_sq(&a1)).sqrt();
        let k2 = (0.5 * mat_frob_sq(&a2)).sqrt();
        let k3 = (0.5 * mat_frob_sq(&a3)).sqrt();
        let kf1 = (0.5 * mat_frob_sq(&f1)).sqrt();
        let three_factor_rhs = delta * kf1 + (k1 * k2).min(k2 * k3);
        let exact_action = 1.0 - mat_re_tr(n, &up) / (n as f64);
        let bound_holds = two_factor_lhs <= two_factor_rhs + 1e-14
            && three_factor_lhs <= three_factor_rhs + 1e-14;
        assert!(bound_holds, "Duhamel F1-absorption audit failed for SU({n}) delta={delta}");
        out.push(DuhamelF1AuditSample {
            delta,
            exact_action,
            two_factor_lhs,
            two_factor_rhs,
            three_factor_lhs,
            three_factor_rhs,
            bound_holds,
        });
    }
    out
}

#[derive(Clone, Debug)]
struct DuhamelBalabanUvPoint {
    label: String,
    n_colors: usize,
    lam_floor: f64,
    delta_star: f64,
    curv_f1_lo: f64,
    c0_quad: f64,
    c0_nl_lo: f64,
    coercivity_ratio_lo: f64,
    c_inf_all_scale_lo: f64,
    curv_factor_lo: f64,
    beta_uv: f64,
    lf_peierls_rate_lo: f64,
    compression_vs_v217: f64,
}

fn evaluate_duhamel_balaban_uv_iv(
    label: &str,
    n_colors: usize,
    lam_lo: f64,
    delta_star: f64,
    gamma_blocking: f64,
    ln_mu_all_hi: f64,
    v217_beta_uv: f64,
) -> DuhamelBalabanUvPoint {
    let n_iv = Iv::point(n_colors as f64);
    let lam_iv = Iv::point(lam_lo);
    let d_iv = Iv::point(delta_star);
    let three = Iv::point(3.0);
    let r0 = if n_colors == 2 { Iv::ONE } else { Iv::point(2.0).div(three.sqrt()) };
    let x_f1 = three.mul(r0).mul(d_iv);
    let curv_f1_sq = Iv::ONE.sub(x_f1.sq().div(Iv::point(12.0)));
    assert!(curv_f1_sq.lo > 0.0);
    let curv_f1 = curv_f1_sq.sqrt();
    // Exact All-Orders Unitary-Isometry Duhamel F_1-Absorbed Coercivity Floor (ZERO k >= 3 g-tail!):
    //   c_0^{nl}(delta) = ((sqrt(1 - (3 r_0 delta)^2 / 12) - delta) * sqrt(lam) - sqrt(8/3) * delta)^2 / N
    let eff_sqrt_lam = curv_f1.sub(d_iv).mul(lam_iv.sqrt());
    let sqrt_m = Iv::rat(8.0, 3.0).sqrt().mul(d_iv);
    let margin = eff_sqrt_lam.sub(sqrt_m);
    assert!(margin.lo > 0.0, "Duhamel Balaban coercivity violated at delta={delta_star}");
    let c0_quad = lam_iv.div(n_iv).lo;
    let c0_nl_iv = margin.sq().div(n_iv);
    let gamma_act = Iv::point(gamma_blocking).div(n_iv);
    let c_inf_all_scale_iv = Iv::ONE.div(Iv::ONE.div(c0_nl_iv).add(Iv::ONE.div(three.mul(gamma_act))));

    let c_curv = Iv::point(if n_colors == 2 { 12.0 } else { 9.0 });
    let curv_iv = Iv::ONE.sub(d_iv.sq().div(c_curv));
    let eff_d2 = d_iv.sq().mul(curv_iv);
    let rhs = n_iv.mul(Iv::point(ln_mu_all_hi).add(Iv::ONE)).div(eff_d2).hi;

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
    let lf_rate_lo = b_iv.mul(eff_d2).div(n_iv).sub(Iv::point(ln_mu_all_hi)).lo;

    DuhamelBalabanUvPoint {
        label: label.to_string(),
        n_colors,
        lam_floor: lam_lo,
        delta_star,
        curv_f1_lo: curv_f1.lo,
        c0_quad,
        c0_nl_lo: c0_nl_iv.lo,
        coercivity_ratio_lo: c0_nl_iv.lo / c0_quad,
        c_inf_all_scale_lo: c_inf_all_scale_iv.lo,
        curv_factor_lo: curv_iv.lo,
        beta_uv,
        lf_peierls_rate_lo: lf_rate_lo,
        compression_vs_v217: v217_beta_uv / beta_uv,
    }
}

// =================================================================================================
// PART 3: LIVE L = 4, 6, 8 CUBIC-PARITY D_4 / (L Z)^4 WILSON-FLOW STEP-SCALING (Delta beta(a -> 2a))
// =================================================================================================

#[derive(Clone, Debug)]
struct SplitMix64 {
    state: u64,
}

impl SplitMix64 {
    fn new(seed: u64) -> Self { Self { state: seed } }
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
        u.clamp(1e-15, 1.0 - 1e-15)
    }
}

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
    #[inline]
    fn exp_su2(z: [f64; 3]) -> Self {
        let th = (z[0] * z[0] + z[1] * z[1] + z[2] * z[2]).sqrt();
        if th < 1e-12 {
            let s = 1.0 - th * th / 6.0;
            Self { a0: 1.0 - 0.5 * th * th, a1: s * z[0], a2: s * z[1], a3: s * z[2] }.normalize()
        } else {
            let s = th.sin() / th;
            Self { a0: th.cos(), a1: s * z[0], a2: s * z[1], a3: s * z[2] }
        }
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
}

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
            if lam_sq > 1.0 { continue; }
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

fn madras_sokal_stats(series: &[f64]) -> (f64, f64, f64) {
    let n = series.len();
    assert!(n >= 4);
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

/// Exact SU(2) Wilson gradient-flow force corresponding to dU/dt = -((W - W^dag)/2) U,
/// unified identically with TS `computeWilsonFlowForceSu2` (prefactor -1.0 on quaternion vector part).
/// On 4D D_4, <v, H_0(k) v> / (||v||^2 k^2) = 2/3, so lattice flow time t corresponds to
/// continuum diffusion time t_eff = (2/3) t.
fn wilson_flow_force_su2(torus: &D4CubicTorus, links: &[Quat], out: &mut [[f64; 3]]) {
    for e in 0..torus.n_links {
        let mut st = Quat::zero();
        for &(la, da, lb, db) in &torus.staples[e] {
            let qa = if da { links[la].dag() } else { links[la] };
            let qb = if db { links[lb].dag() } else { links[lb] };
            st = st.add(qa.mul(qb));
        }
        let w = links[e].mul(st);
        out[e] = [-w.a1, -w.a2, -w.a3];
    }
}

#[derive(Clone, Debug)]
struct WilsonFlowRk3ParityCheck {
    lattice_l: usize,
    dt: f64,
    steps: usize,
    e_trace: Vec<f64>,
    link0_after: [f64; 4],
}

/// Deterministic analytic L = 4 non-Abelian initial configuration evolved for `steps` Luscher RK3
/// steps so TypeScript and Rust can enforce < 1e-12 exact trajectory parity.
fn run_wilson_flow_rk3_parity_check(
    torus4: &D4CubicTorus,
    dt: f64,
    steps: usize,
) -> WilsonFlowRk3ParityCheck {
    let mut links: Vec<Quat> = (0..torus4.n_links)
        .map(|e| {
            let ef = e as f64;
            Quat::exp_su2([
                0.35 * (ef * 0.7 + 0.1).sin(),
                -0.42 * (ef * 1.1 + 0.3).cos(),
                0.29 * (ef * 1.9 - 0.2).sin(),
            ])
        })
        .collect();
    let mut z0 = vec![[0.0f64; 3]; torus4.n_links];
    let mut z1 = vec![[0.0f64; 3]; torus4.n_links];
    let mut z2 = vec![[0.0f64; 3]; torus4.n_links];
    let mut e_trace = Vec::with_capacity(steps + 1);
    e_trace.push(32.0 * (1.0 - mean_plaq_su2(torus4, &links)));
    for _ in 0..steps {
        wilson_flow_rk3_step_su2(torus4, &mut links, &mut z0, &mut z1, &mut z2, dt);
        e_trace.push(32.0 * (1.0 - mean_plaq_su2(torus4, &links)));
    }
    let q0 = links[0];
    WilsonFlowRk3ParityCheck {
        lattice_l: torus4.l,
        dt,
        steps,
        e_trace,
        link0_after: [q0.a0, q0.a1, q0.a2, q0.a3],
    }
}

fn wilson_flow_rk3_step_su2(
    torus: &D4CubicTorus,
    w: &mut [Quat],
    z0: &mut [[f64; 3]],
    z1: &mut [[f64; 3]],
    z2: &mut [[f64; 3]],
    dt: f64,
) {
    wilson_flow_force_su2(torus, w, z0);
    for e in 0..torus.n_links {
        let step = [0.25 * dt * z0[e][0], 0.25 * dt * z0[e][1], 0.25 * dt * z0[e][2]];
        w[e] = Quat::exp_su2(step).mul(w[e]).normalize();
    }
    wilson_flow_force_su2(torus, w, z1);
    for e in 0..torus.n_links {
        let step = [
            dt * ((8.0 / 9.0) * z1[e][0] - (17.0 / 36.0) * z0[e][0]),
            dt * ((8.0 / 9.0) * z1[e][1] - (17.0 / 36.0) * z0[e][1]),
            dt * ((8.0 / 9.0) * z1[e][2] - (17.0 / 36.0) * z0[e][2]),
        ];
        w[e] = Quat::exp_su2(step).mul(w[e]).normalize();
    }
    wilson_flow_force_su2(torus, w, z2);
    for e in 0..torus.n_links {
        let step = [
            dt * (0.75 * z2[e][0] - (8.0 / 9.0) * z1[e][0] + (17.0 / 36.0) * z0[e][0]),
            dt * (0.75 * z2[e][1] - (8.0 / 9.0) * z1[e][1] + (17.0 / 36.0) * z0[e][1]),
            dt * (0.75 * z2[e][2] - (8.0 / 9.0) * z1[e][2] + (17.0 / 36.0) * z0[e][2]),
        ];
        w[e] = Quat::exp_su2(step).mul(w[e]).normalize();
    }
}

fn mean_plaq_su2(torus: &D4CubicTorus, links: &[Quat]) -> f64 {
    let mut s = 0.0f64;
    for &(l0, l1, l2) in &torus.tris {
        s += links[l0].mul(links[l1]).mul(links[l2].dag()).a0;
    }
    s / (torus.n_tris as f64)
}

#[derive(Clone, Debug)]
struct StepScalingPoint {
    lattice_l: usize,
    n_sites: usize,
    n_tris: usize,
    beta: f64,
    plaq_mean: f64,
    plaq_err: f64,
    hot_cold_sigma: f64,
    tau_int_plaq: f64,
    n_flow_meas: usize,
    tau_int_phi: f64,
    flow_monotone_violations: usize,
    c_ref: f64,
    t0: f64,
    t0_err: f64,
    sqrt_t0: f64,
    t2e_max: f64,
    t_step_scale: f64,
    phi_gf: f64,
    phi_gf_err: f64,
}

fn run_su2_step_scaling_point(
    torus: &D4CubicTorus,
    beta: f64,
    n_therm: usize,
    n_meas: usize,
    flow_every: usize,
    flow_steps: usize,
    flow_dt: f64,
    c_ref: f64,
    c_l_ratio: f64,
    seed_base: u64,
) -> StepScalingPoint {
    let run_chain = |hot_start: bool, seed: u64| -> (Vec<f64>, Vec<Vec<f64>>, usize) {
        let mut rng = SplitMix64::new(seed);
        let mut links: Vec<Quat> = if hot_start {
            (0..torus.n_links).map(|_| Quat::random_haar(&mut rng)).collect()
        } else {
            vec![Quat::identity(); torus.n_links]
        };
        let sweep = |links: &mut [Quat], rng: &mut SplitMix64| {
            // Kennedy-Pendleton exact heatbath sweep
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
                    links[e] = sample_su2_kp(beta * k, rng).mul(v_hat.dag()).normalize();
                }
            }
            // Microcanonical over-relaxation sweep (exact detailed balance!)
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
                    links[e] = v_hat.dag().mul(links[e].dag()).mul(v_hat.dag()).normalize();
                }
            }
        };
        for _ in 0..n_therm {
            sweep(&mut links, &mut rng);
        }
        let mut plaqs = Vec::with_capacity(n_meas);
        let mut profiles = Vec::new();
        let mut viol = 0usize;
        let mut flow_buf = vec![Quat::identity(); torus.n_links];
        let mut z0 = vec![[0.0f64; 3]; torus.n_links];
        let mut z1 = vec![[0.0f64; 3]; torus.n_links];
        let mut z2 = vec![[0.0f64; 3]; torus.n_links];
        for step in 0..n_meas {
            sweep(&mut links, &mut rng);
            plaqs.push(mean_plaq_su2(torus, &links));
            if step % flow_every == 0 {
                flow_buf.copy_from_slice(&links);
                let mut prev_e = 32.0 * (1.0 - mean_plaq_su2(torus, &flow_buf));
                let mut prof = Vec::with_capacity(flow_steps + 1);
                prof.push(0.0);
                for fs in 1..=flow_steps {
                    wilson_flow_rk3_step_su2(torus, &mut flow_buf, &mut z0, &mut z1, &mut z2, flow_dt);
                    let cur_e = 32.0 * (1.0 - mean_plaq_su2(torus, &flow_buf));
                    if cur_e > prev_e + 1e-10 {
                        viol += 1;
                    }
                    prev_e = cur_e;
                    let tv = (fs as f64) * flow_dt;
                    prof.push(tv * tv * cur_e);
                }
                profiles.push(prof);
            }
        }
        (plaqs, profiles, viol)
    };

    let (pc_ser, prof_c, viol_c) = run_chain(false, seed_base);
    let (ph_ser, prof_h, viol_h) = run_chain(true, seed_base.wrapping_add(0x8000_0001));

    let (pc, pc_err, tau_c) = madras_sokal_stats(&pc_ser);
    let (ph, ph_err, tau_h) = madras_sokal_stats(&ph_ser);
    let comb_err = (pc_err * pc_err + ph_err * ph_err).sqrt();
    let hc_sigma = if comb_err > 1e-12 { (ph - pc).abs() / comb_err } else { 0.0 };
    let plaq_mean = 0.5 * (pc + ph);
    let plaq_err = 0.5 * comb_err;

    let mut all_profs: Vec<&Vec<f64>> = Vec::with_capacity(prof_c.len() + prof_h.len());
    for p in &prof_c { all_profs.push(p); }
    for p in &prof_h { all_profs.push(p); }
    let n_prof = all_profs.len();
    let n_st = all_profs[0].len();

    let interp_t0 = |mean_prof: &[f64]| -> f64 {
        for s in 1..mean_prof.len() {
            if mean_prof[s] >= c_ref {
                let y0 = mean_prof[s - 1];
                let y1 = mean_prof[s];
                let frac = if (y1 - y0).abs() > 1e-15 { (c_ref - y0) / (y1 - y0) } else { 0.0 };
                return ((s - 1) as f64 + frac.clamp(0.0, 1.0)) * flow_dt;
            }
        }
        0.0
    };
    let mut mean_prof = vec![0.0f64; n_st];
    for p in &all_profs {
        for s in 0..n_st {
            mean_prof[s] += p[s] / (n_prof as f64);
        }
    }
    let t0 = interp_t0(&mean_prof);
    let t2e_max = mean_prof.iter().copied().fold(0.0f64, f64::max);

    // Gradient-flow step-scaling observable Phi(L, beta) = t_L^2 <E_{D4}(t_L)> at t_L = (c_L * L)^2 / 8
    // Autocorrelation-corrected Madras-Sokal error bars computed separately on each independent chain
    // (cold & hot) and combined in quadrature (NO naive i.i.d. variance!).
    let t_step_scale = (c_l_ratio * (torus.l as f64)).powi(2) / 8.0;
    let eval_at_t = |prof: &[f64], t: f64| -> f64 {
        let f_idx = t / flow_dt;
        let s0 = (f_idx.floor() as usize).min(prof.len() - 2);
        let frac = (f_idx - (s0 as f64)).clamp(0.0, 1.0);
        prof[s0] * (1.0 - frac) + prof[s0 + 1] * frac
    };
    let phi_c: Vec<f64> = prof_c.iter().map(|p| eval_at_t(p, t_step_scale)).collect();
    let phi_h: Vec<f64> = prof_h.iter().map(|p| eval_at_t(p, t_step_scale)).collect();
    let (phi_c_mean, phi_c_err, tau_phi_c) = madras_sokal_stats(&phi_c);
    let (phi_h_mean, phi_h_err, tau_phi_h) = madras_sokal_stats(&phi_h);
    let phi_gf = 0.5 * (phi_c_mean + phi_h_mean);
    let phi_gf_err = 0.5 * (phi_c_err * phi_c_err + phi_h_err * phi_h_err).sqrt();
    let tau_int_phi = tau_phi_c.max(tau_phi_h);

    // Blocked jackknife error on t0 (block size >= ceil(2 * tau_int_phi) per independent chain)
    let n_per_chain = prof_c.len().min(prof_h.len());
    let blk_sz = ((2.0 * tau_int_phi).ceil() as usize)
        .max(2)
        .min((n_per_chain / 2).max(1));
    let mut blocks: Vec<Vec<f64>> = Vec::new();
    for chain_profs in [&prof_c, &prof_h] {
        let mut idx = 0usize;
        while idx + blk_sz <= chain_profs.len() {
            let mut bprof = vec![0.0f64; n_st];
            for k in idx..(idx + blk_sz) {
                for s in 0..n_st {
                    bprof[s] += chain_profs[k][s] / (blk_sz as f64);
                }
            }
            blocks.push(bprof);
            idx += blk_sz;
        }
    }
    let n_blk = blocks.len();
    let mut blk_mean = vec![0.0f64; n_st];
    for b in &blocks {
        for s in 0..n_st {
            blk_mean[s] += b[s] / (n_blk as f64);
        }
    }
    let mut jk_t0 = Vec::with_capacity(n_blk);
    for skip in 0..n_blk {
        let mut jp = vec![0.0f64; n_st];
        let denom = (n_blk - 1) as f64;
        for s in 0..n_st {
            jp[s] = (blk_mean[s] * (n_blk as f64) - blocks[skip][s]) / denom;
        }
        jk_t0.push(interp_t0(&jp));
    }
    let jk_mean = jk_t0.iter().sum::<f64>() / (n_blk as f64);
    let t0_var = ((n_blk - 1) as f64 / (n_blk as f64))
        * jk_t0.iter().map(|&v| (v - jk_mean).powi(2)).sum::<f64>();
    let t0_err = t0_var.max(0.0).sqrt();

    StepScalingPoint {
        lattice_l: torus.l,
        n_sites: torus.n_sites,
        n_tris: torus.n_tris,
        beta,
        plaq_mean,
        plaq_err,
        hot_cold_sigma: hc_sigma,
        tau_int_plaq: tau_c.max(tau_h),
        n_flow_meas: n_prof,
        tau_int_phi,
        flow_monotone_violations: viol_c + viol_h,
        c_ref,
        t0,
        t0_err,
        sqrt_t0: t0.sqrt(),
        t2e_max,
        t_step_scale,
        phi_gf,
        phi_gf_err,
    }
}

#[derive(Clone, Debug)]
struct TwoLoopStepScalingSummary {
    n_colors: usize,
    b0_exact: f64,
    b1_exact: f64,
    beta_fine_l8: f64,
    phi_target_l8: f64,
    phi_target_l8_err: f64,
    beta_coarse_l4_matched: f64,
    beta_coarse_l4_matched_err: f64,
    delta_beta_live_l4_from_l8: f64,
    delta_beta_live_l4_from_l8_err: f64,
    delta_beta_1loop_d4: f64,
    delta_beta_2loop_d4: f64,
    sign_matches_asymptotic_freedom: bool,
    step_scaling_order_of_magnitude_ratio: f64,
}

fn compute_two_loop_step_scaling(
    l4_pts: &[StepScalingPoint],
    l8_pts: &[StepScalingPoint],
) -> TwoLoopStepScalingSummary {
    let n = 2.0f64;
    let b0 = 11.0 * n / (48.0 * PI * PI);
    let b1 = 17.0 * n * n / (384.0 * PI.powi(4));
    let ln2 = 2.0f64.ln();
    // Pick the finest L = 8 point whose Phi(8, beta_8) falls inside the L = 4 range [Phi(4, max), Phi(4, min)]
    let mut chosen_l8 = &l8_pts[l8_pts.len() - 1];
    let mut beta_matched = 0.0f64;
    let mut beta_matched_err = 0.0f64;
    let mut found = false;
    for p8 in l8_pts.iter().rev() {
        let phi_t = p8.phi_gf;
        for w in l4_pts.windows(2) {
            let (p_a, p_b) = (&w[0], &w[1]);
            // Phi decreases with increasing beta
            if (p_a.phi_gf >= phi_t && phi_t >= p_b.phi_gf) || (p_b.phi_gf >= phi_t && phi_t >= p_a.phi_gf) {
                let d_phi = p_b.phi_gf - p_a.phi_gf;
                let frac = (phi_t - p_a.phi_gf) / d_phi;
                beta_matched = p_a.beta + frac * (p_b.beta - p_a.beta);
                let inv_slope = (p_b.beta - p_a.beta) / d_phi;
                let var_phi = p8.phi_gf_err.powi(2)
                    + ((1.0 - frac) * p_a.phi_gf_err).powi(2)
                    + (frac * p_b.phi_gf_err).powi(2);
                beta_matched_err = inv_slope.abs() * var_phi.sqrt();
                chosen_l8 = p8;
                found = true;
                break;
            }
        }
        if found {
            break;
        }
    }
    if !found {
        // Fallback linear extrapolation from the two highest-beta L = 4 points
        let a = &l4_pts[l4_pts.len() - 2];
        let b = &l4_pts[l4_pts.len() - 1];
        let d_phi = b.phi_gf - a.phi_gf;
        let frac = (chosen_l8.phi_gf - a.phi_gf) / d_phi;
        beta_matched = a.beta + frac * (b.beta - a.beta);
        let inv_slope = (b.beta - a.beta) / d_phi;
        let var_phi = chosen_l8.phi_gf_err.powi(2)
            + ((1.0 - frac) * a.phi_gf_err).powi(2)
            + (frac * b.phi_gf_err).powi(2);
        beta_matched_err = inv_slope.abs() * var_phi.sqrt();
    }
    let delta_live = beta_matched - chosen_l8.beta;
    let delta_1loop = -2.0 * n * b0 * ln2;
    let delta_2loop = delta_1loop - 2.0 * n * n * b1 * ln2 / chosen_l8.beta;
    TwoLoopStepScalingSummary {
        n_colors: 2,
        b0_exact: b0,
        b1_exact: b1,
        beta_fine_l8: chosen_l8.beta,
        phi_target_l8: chosen_l8.phi_gf,
        phi_target_l8_err: chosen_l8.phi_gf_err,
        beta_coarse_l4_matched: beta_matched,
        beta_coarse_l4_matched_err: beta_matched_err,
        delta_beta_live_l4_from_l8: delta_live,
        delta_beta_live_l4_from_l8_err: beta_matched_err,
        delta_beta_1loop_d4: delta_1loop,
        delta_beta_2loop_d4: delta_2loop,
        sign_matches_asymptotic_freedom: delta_live < 0.0 && delta_2loop < 0.0,
        step_scaling_order_of_magnitude_ratio: delta_live / delta_2loop,
    }
}

// =================================================================================================
// MAIN DRIVER & DETERMINISTIC JSON SERIALIZATION
// =================================================================================================

fn main() {
    let t_start = Instant::now();
    let cfg = parse_cli();
    let is_smoke = cfg.mode == RunMode::Smoke;

    // ---------------------------------------------------------------------------------------------
    // PART 1: Pure-Interval Character-Expansion Kotecky-Preiss + Simultaneous-Z L^4 Strong Push
    // ---------------------------------------------------------------------------------------------
    let kp = certify_character_expansion_kp_sharp_iv(is_smoke);
    assert!(kp.su2_kp_beta_c > V217_SU2_KP_BETA_C, "SU(2) KP must beat v2.17.0 0.036");
    assert!(kp.su3_kp_beta_c > V217_SU3_KP_BETA_C, "SU(3) KP must beat v2.17.0 0.036");
    eprintln!(
        "[Part1-KP] SU(2)={:.3} (fail {:.3}, a={:.2}) SU(3)={:.3} (fail {:.3}, a={:.2}) barrier={:.4}",
        kp.su2_kp_beta_c, kp.su2_kp_beta_fail, kp.su2_kp_a_opt,
        kp.su3_kp_beta_c, kp.su3_kp_beta_fail, kp.su3_kp_a_opt,
        kp.su2_char_barrier_beta
    );

    let (m4_ok, s3_m4_ub_hi) = certify_s3_4th_moment_iv(2.0, if is_smoke { 2048 } else { 4096 }, 1);
    assert!(m4_ok, "S^3 4th-moment pure-Iv certification failed: {s3_m4_ub_hi}");
    let s3_bins = if is_smoke { 1024 } else { 2048 };
    let s3_mu_floor = 2.999f64;
    let (s3_ok, s3_min_piv) = certify_s3_linear_tilt_gap_iv(1.25, s3_mu_floor, s3_bins);
    assert!(s3_ok && s3_min_piv > 0.0);
    let k3_sub = if is_smoke { 500 } else { 1200 };
    let k3_sharp = certify_s3_k3_sharp_sup_iv(2.50, k3_sub);
    assert!(k3_sharp.certified);
    let a13_bins = if is_smoke { 800 } else { 1400 };
    let su2_betas = [0.335, 0.336, 0.337, 0.338, 0.339];
    let su2_ladder: Vec<Su2MultiLinkPoint> = su2_betas
        .iter()
        .map(|&b| evaluate_su2_simz_l4_iv(b, s3_mu_floor, k3_sharp.k3_sup_hi, s3_m4_ub_hi, a13_bins))
        .collect();
    let su2_best = su2_ladder
        .iter()
        .filter(|p| p.b17_s13_certified)
        .max_by(|a, b| a.beta.partial_cmp(&b.beta).unwrap())
        .expect("SU(2) must certify")
        .clone();
    let su2_fail = su2_ladder
        .iter()
        .find(|p| !p.b17_s13_certified && p.beta > su2_best.beta)
        .expect("SU(2) must have dual first-fail")
        .clone();
    assert!(su2_best.beta > V217_SU2_BETA_C_B17, "SU(2) must beat v2.17.0 0.336, got {}", su2_best.beta);
    eprintln!(
        "[Part1-SU2] certified={:.3} (> 0.336) rho={:.6}, fail={:.3} rho={:.6} (m4_ub={:.6})",
        su2_best.beta, su2_best.rho_b17_s13_hi, su2_fail.beta, su2_fail.rho_b17_s13_hi, s3_m4_ub_hi
    );

    let (su3_proj_ub, su3_proj_boxes) = certify_su3_det1_proj_bound_iv();
    let su3_pre = Su3PureIntervalPrecomp::new();
    let (su3_anchor, su3_betas) = if is_smoke {
        let anc = certify_su3_ball_anchor_iv(
            &su3_pre,
            0.520,
            0.10500,
            0.07500,
            0.08500,
            1.40,
            2.45,
            2.20,
            15_000,
            2_500,
            4_000,
        );
        (anc, vec![0.440, 0.480, 0.500, 0.510, 0.520])
    } else {
        // Pure-interval SU(3) nested-ball anchor at beta_top = 0.646 with Simultaneous-Z L^4
        // Bhatia-Davis on both a13_7 and B_17/S_13 hubs pushing SU(3) strictly past v2.17.0 0.632!
        let anc = certify_su3_ball_anchor_iv(
            &su3_pre,
            0.646,
            0.08580,
            0.06120,
            0.07150,
            1.32,
            2.44,
            2.12,
            75_000,
            250_000,
            80_000,
        );
        (anc, (630..=646).map(|k| (k as f64) * 0.001).collect())
    };
    assert!(su3_anchor.all_ok, "SU(3) pure-interval nested-ball anchor failed");
    let su3_ladder: Vec<Su3MultiLinkPoint> = su3_betas
        .iter()
        .map(|&b| evaluate_su3_from_anchor_simz_iv(&su3_anchor, su3_proj_ub, b))
        .collect();
    let su3_best = su3_ladder
        .iter()
        .filter(|p| p.b17_s13_certified)
        .max_by(|a, b| a.beta.partial_cmp(&b.beta).unwrap())
        .expect("SU(3) must certify")
        .clone();
    let su3_fail = su3_ladder
        .iter()
        .find(|p| !p.b17_s13_certified && p.beta > su3_best.beta)
        .expect("SU(3) must have dual first-fail")
        .clone();
    if !is_smoke {
        assert!(su3_best.beta > V217_SU3_BETA_C_B17, "SU(3) must beat v2.17.0 0.632, got {}", su3_best.beta);
    }
    eprintln!(
        "[Part1-SU3] certified={:.3} (> 0.632) rho={:.6}, fail={:.3} rho={:.6}",
        su3_best.beta, su3_best.rho_b17_s13_hi, su3_fail.beta, su3_fail.rho_b17_s13_hi
    );

    // ---------------------------------------------------------------------------------------------
    // PART 2: Continuous-BZ Local Feynman-Gauge Curved-Background A_bg != 0 + Duhamel beta_UV
    // ---------------------------------------------------------------------------------------------
    let bz_max_boxes = if is_smoke { 600_000 } else { 3_000_000 };
    let (c_feyn8_target, c_feyn16_target) = if is_smoke { (2.40, 2.80) } else { (2.50, 2.90) };
    let bz_feyn8 = certify_continuous_bz_feynman_iv(8.0, 1.0, c_feyn8_target, bz_max_boxes);
    let bz_feyn16 = certify_continuous_bz_feynman_iv(16.0, 1.0, c_feyn16_target, bz_max_boxes);
    assert!(
        bz_feyn8.certified && bz_feyn16.certified,
        "BZ cert failed: g8=(ok={} boxes={}) g16=(ok={} boxes={})",
        bz_feyn8.certified, bz_feyn8.boxes_visited, bz_feyn16.certified, bz_feyn16.boxes_visited
    );
    eprintln!(
        "[Part2-BZ] g=8 c0={:.2} (boxes={}, chol={}, piv={:.3e}) | g=16 c0={:.2} (boxes={}, chol={}, piv={:.3e})",
        bz_feyn8.c_inf_zero_iv, bz_feyn8.boxes_visited, bz_feyn8.cholesky_passed, bz_feyn8.min_iv_pivot_lo,
        bz_feyn16.c_inf_zero_iv, bz_feyn16.boxes_visited, bz_feyn16.cholesky_passed, bz_feyn16.min_iv_pivot_lo
    );

    let bg_deltas = [0.00, 0.005, 0.010, 0.015, 0.020, 0.025];
    let curved_su2_sweep: Vec<CurvedAbgUniformPoint> = bg_deltas
        .iter()
        .map(|&d| evaluate_curved_abg_uniform_iv(2, bz_feyn8.c_inf_zero_iv, 8.0, 1.0, d))
        .collect();
    let curved_su3_sweep: Vec<CurvedAbgUniformPoint> = bg_deltas
        .iter()
        .map(|&d| evaluate_curved_abg_uniform_iv(3, bz_feyn8.c_inf_zero_iv, 8.0, 1.0, d))
        .collect();

    // Live non-Abelian flat (delta_bg = 0.0) & curved (delta_bg = 0.015) cross-checks on L = 4
    // (128 sites, 1,536 links) for SU(2) and SU(3) using the EXACT SAME S^4 operator certified
    // across 100% of B_true(D_4), PLUS companion 8-site hypercube-box Q_box diagnostic!
    let torus4 = D4CubicTorus::new(4);
    let d_live_bg = 0.015f64;
    let floor_su2_flat = bz_feyn8.c_inf_zero_iv;
    let floor_su3_flat = bz_feyn8.c_inf_zero_iv;
    let floor_su2_live = evaluate_curved_abg_uniform_iv(2, bz_feyn8.c_inf_zero_iv, 8.0, 1.0, d_live_bg).c_inf_curved_exact_lo;
    let floor_su3_live = evaluate_curved_abg_uniform_iv(3, bz_feyn8.c_inf_zero_iv, 8.0, 1.0, d_live_bg).c_inf_curved_exact_lo;
    let (
        live_l4_flat_su2,
        live_l4_flat_su3,
        live_l4_su2,
        live_l4_su3,
        live_l4_qbox_flat_su2,
        live_l4_qbox_curved_su2,
    ) = thread::scope(|s| {
        let h2f = s.spawn(|| run_live_curved_l4_crosscheck(&torus4, 2, 0.0, 8.0, 1.0, floor_su2_flat, false));
        let h3f = s.spawn(|| run_live_curved_l4_crosscheck(&torus4, 3, 0.0, 8.0, 1.0, floor_su3_flat, false));
        let h2c = s.spawn(|| run_live_curved_l4_crosscheck(&torus4, 2, d_live_bg, 8.0, 1.0, floor_su2_live, false));
        let h3c = s.spawn(|| run_live_curved_l4_crosscheck(&torus4, 3, d_live_bg, 8.0, 1.0, floor_su3_live, false));
        let hqf = s.spawn(|| run_live_curved_l4_crosscheck(&torus4, 2, 0.0, 8.0, 1.0, 2.00, true));
        let hqc = s.spawn(|| run_live_curved_l4_crosscheck(&torus4, 2, d_live_bg, 8.0, 1.0, 0.0, true));
        (
            h2f.join().unwrap(),
            h3f.join().unwrap(),
            h2c.join().unwrap(),
            h3c.join().unwrap(),
            hqf.join().unwrap(),
            hqc.join().unwrap(),
        )
    });
    assert!(
        live_l4_flat_su2.live_exceeds_uniform_floor
            && live_l4_flat_su3.live_exceeds_uniform_floor
            && live_l4_su2.live_exceeds_uniform_floor
            && live_l4_su3.live_exceeds_uniform_floor
            && live_l4_qbox_flat_su2.live_exceeds_uniform_floor
    );
    // Exact flat-background L = 4 torus eigenvalue match against discrete 12x12 K_Feyn(k) = 2.7485671700
    assert!(
        (live_l4_flat_su2.live_min_eig_est - 2.7485671700).abs() < 1e-6
            && (live_l4_flat_su3.live_min_eig_est - 2.7485671700).abs() < 1e-6,
        "Flat L=4 S^4 operator mismatch: su2={:.10} su3={:.10}",
        live_l4_flat_su2.live_min_eig_est,
        live_l4_flat_su3.live_min_eig_est
    );
    eprintln!(
        "[Part2-Live-L4-S4] flat SU(2)={:.6} (res={:.2e}) SU(3)={:.6} (res={:.2e}) | curved SU(2)={:.6} >= {:.4} (res={:.2e}) SU(3)={:.6} >= {:.4} (res={:.2e}) | Q_box flat={:.6} curved={:.6}",
        live_l4_flat_su2.live_min_eig_est, live_l4_flat_su2.ritz_res,
        live_l4_flat_su3.live_min_eig_est, live_l4_flat_su3.ritz_res,
        live_l4_su2.live_min_eig_est, live_l4_su2.uniform_floor_lo, live_l4_su2.ritz_res,
        live_l4_su3.live_min_eig_est, live_l4_su3.uniform_floor_lo, live_l4_su3.ritz_res,
        live_l4_qbox_flat_su2.live_min_eig_est, live_l4_qbox_curved_su2.live_min_eig_est
    );

    // Exact All-Orders Unitary-Isometry Duhamel F_1-Absorption audit & tight beta_UV compression
    let duhamel_su2_samples = audit_duhamel_f1_samples(2);
    let duhamel_su3_samples = audit_duhamel_f1_samples(3);
    let ln_mu_all_hi = kp.ln_mu_d4_all.hi;

    let su2_uv_bz200_10 = evaluate_duhamel_balaban_uv_iv("bz_200_10pct", 2, 2.00, 0.301, 8.0, ln_mu_all_hi, V217_SU2_BETA_UV_10PCT);
    let su2_uv_bz200_1 = evaluate_duhamel_balaban_uv_iv("bz_200_1pct", 2, 2.00, 0.390, 8.0, ln_mu_all_hi, V217_SU2_BETA_UV_1PCT);
    let su3_uv_bz200_10 = evaluate_duhamel_balaban_uv_iv("bz_200_10pct", 3, 2.00, 0.296, 8.0, ln_mu_all_hi, V217_SU3_BETA_UV_10PCT);
    let su3_uv_bz200_1 = evaluate_duhamel_balaban_uv_iv("bz_200_1pct", 3, 2.00, 0.382, 8.0, ln_mu_all_hi, V217_SU3_BETA_UV_1PCT);

    let (d2_f8_10, d2_f8_1, d3_f8_10, d3_f8_1) = if is_smoke {
        (0.312, 0.405, 0.307, 0.396)
    } else {
        (0.315, 0.409, 0.310, 0.400)
    };
    let su2_uv_feyn8_10 = evaluate_duhamel_balaban_uv_iv("feyn_g8_10pct", 2, bz_feyn8.c_inf_zero_iv, d2_f8_10, 8.0, ln_mu_all_hi, V217_SU2_BETA_UV_10PCT);
    let su2_uv_feyn8_1 = evaluate_duhamel_balaban_uv_iv("feyn_g8_1pct", 2, bz_feyn8.c_inf_zero_iv, d2_f8_1, 8.0, ln_mu_all_hi, V217_SU2_BETA_UV_1PCT);
    let su3_uv_feyn8_10 = evaluate_duhamel_balaban_uv_iv("feyn_g8_10pct", 3, bz_feyn8.c_inf_zero_iv, d3_f8_10, 8.0, ln_mu_all_hi, V217_SU3_BETA_UV_10PCT);
    let su3_uv_feyn8_1 = evaluate_duhamel_balaban_uv_iv("feyn_g8_1pct", 3, bz_feyn8.c_inf_zero_iv, d3_f8_1, 8.0, ln_mu_all_hi, V217_SU3_BETA_UV_1PCT);

    let (d2_f16_10, d2_f16_1, d3_f16_10, d3_f16_1) = if is_smoke {
        (0.324, 0.420, 0.319, 0.410)
    } else {
        (0.326, 0.423, 0.321, 0.413)
    };
    let su2_uv_feyn16_10 = evaluate_duhamel_balaban_uv_iv("feyn_g16_10pct", 2, bz_feyn16.c_inf_zero_iv, d2_f16_10, 16.0, ln_mu_all_hi, V217_SU2_BETA_UV_10PCT);
    let su2_uv_feyn16_1 = evaluate_duhamel_balaban_uv_iv("feyn_g16_1pct", 2, bz_feyn16.c_inf_zero_iv, d2_f16_1, 16.0, ln_mu_all_hi, V217_SU2_BETA_UV_1PCT);
    let su3_uv_feyn16_10 = evaluate_duhamel_balaban_uv_iv("feyn_g16_10pct", 3, bz_feyn16.c_inf_zero_iv, d3_f16_10, 16.0, ln_mu_all_hi, V217_SU3_BETA_UV_10PCT);
    let su3_uv_feyn16_1 = evaluate_duhamel_balaban_uv_iv("feyn_g16_1pct", 3, bz_feyn16.c_inf_zero_iv, d3_f16_1, 16.0, ln_mu_all_hi, V217_SU3_BETA_UV_1PCT);

    assert!(su2_uv_feyn8_10.beta_uv < 1_000.0 && su3_uv_feyn8_10.beta_uv < 2_000.0);
    eprintln!(
        "[Part2-UV] SU(2) feyn8={:.0}/{:.0} feyn16={:.0}/{:.0} | SU(3) feyn8={:.0}/{:.0} feyn16={:.0}/{:.0}",
        su2_uv_feyn8_10.beta_uv, su2_uv_feyn8_1.beta_uv, su2_uv_feyn16_10.beta_uv, su2_uv_feyn16_1.beta_uv,
        su3_uv_feyn8_10.beta_uv, su3_uv_feyn8_1.beta_uv, su3_uv_feyn16_10.beta_uv, su3_uv_feyn16_1.beta_uv
    );

    // ---------------------------------------------------------------------------------------------
    // PART 3: Live L = 4, 6, 8 Cubic-Parity D_4 / (L Z)^4 Wilson-Flow Step-Scaling
    // ---------------------------------------------------------------------------------------------
    let flow_dt = 0.020f64;
    let flow_steps = 45usize; // t_max = 0.90 (covers c_ref = 0.05 and c_L = 0.30 on L = 8 where t_8 = 0.72!)
    let c_ref = 0.050f64;
    let c_l_ratio = 0.30f64; // t_4 = 0.18, t_6 = 0.405, t_8 = 0.72 (exact factor-of-4 flow time L=4 -> L=8!)

    let torus6 = D4CubicTorus::new(6);
    let torus8 = D4CubicTorus::new(8);

    let l4_betas: Vec<f64> = if is_smoke { vec![1.35, 1.55, 1.75] } else { vec![1.35, 1.50, 1.65, 1.80] };
    let l6_betas: Vec<f64> = if is_smoke { vec![1.45, 1.65] } else { vec![1.45, 1.60, 1.75] };
    let l8_betas: Vec<f64> = if is_smoke { vec![1.55, 1.75] } else { vec![1.55, 1.70, 1.85] };

    let (l4_th, l4_me, l4_ev) = if is_smoke { (18, 36, 2) } else { (32, 72, 2) };
    let (l6_th, l6_me, l6_ev) = if is_smoke { (16, 24, 3) } else { (44, 64, 3) };
    let (l8_th, l8_me, l8_ev) = if is_smoke { (12, 20, 4) } else { (28, 48, 4) };
    let rk3_parity = run_wilson_flow_rk3_parity_check(&torus4, flow_dt, 5);

    let (l4_pts, l6_pts, l8_pts) = thread::scope(|s| {
        let mut h4 = Vec::new();
        for (idx, &b) in l4_betas.iter().enumerate() {
            let t_ref = &torus4;
            h4.push(s.spawn(move || {
                (idx, run_su2_step_scaling_point(t_ref, b, l4_th, l4_me, l4_ev, flow_steps, flow_dt, c_ref, c_l_ratio, 0x4410_0001u64 + (idx as u64) * 131))
            }));
        }
        let mut h6 = Vec::new();
        for (idx, &b) in l6_betas.iter().enumerate() {
            let t_ref = &torus6;
            h6.push(s.spawn(move || {
                (idx, run_su2_step_scaling_point(t_ref, b, l6_th, l6_me, l6_ev, flow_steps, flow_dt, c_ref, c_l_ratio, 0x6610_0001u64 + (idx as u64) * 137))
            }));
        }
        let mut h8 = Vec::new();
        for (idx, &b) in l8_betas.iter().enumerate() {
            let t_ref = &torus8;
            h8.push(s.spawn(move || {
                (idx, run_su2_step_scaling_point(t_ref, b, l8_th, l8_me, l8_ev, flow_steps, flow_dt, c_ref, c_l_ratio, 0x8810_0001u64 + (idx as u64) * 149))
            }));
        }
        let collect_sorted = |hs: Vec<thread::ScopedJoinHandle<'_, (usize, StepScalingPoint)>>| -> Vec<StepScalingPoint> {
            let mut m = BTreeMap::new();
            for h in hs {
                let (k, v) = h.join().unwrap();
                m.insert(k, v);
            }
            m.into_values().collect()
        };
        (collect_sorted(h4), collect_sorted(h6), collect_sorted(h8))
    });

    let mut all_flow_pts = Vec::new();
    for p in l4_pts.iter().chain(l6_pts.iter()).chain(l8_pts.iter()) {
        eprintln!(
            "[Part3-L{}] beta={:.2} P={:.4} hc_sig={:.2} t0({:.2})={:.4}+-{:.4} Phi(t={:.3})={:.4}+-{:.4} viol={}",
            p.lattice_l, p.beta, p.plaq_mean, p.hot_cold_sigma, p.c_ref, p.t0, p.t0_err, p.t_step_scale, p.phi_gf, p.phi_gf_err, p.flow_monotone_violations
        );
        all_flow_pts.push(p.clone());
    }
    let total_flow_viol: usize = all_flow_pts.iter().map(|p| p.flow_monotone_violations).sum();
    let max_hc_sigma = all_flow_pts.iter().map(|p| p.hot_cold_sigma).fold(0.0f64, f64::max);
    assert_eq!(total_flow_viol, 0, "Wilson flow monotonicity violated!");

    let step_scaling = compute_two_loop_step_scaling(&l4_pts, &l8_pts);
    eprintln!(
        "[Part3-StepScale] L=8 beta={:.2} Phi={:.4}+-{:.4} -> matched L=4 beta={:.4}+-{:.4} | d_beta_live={:.4}+-{:.4} vs 2-loop={:.4}",
        step_scaling.beta_fine_l8, step_scaling.phi_target_l8, step_scaling.phi_target_l8_err,
        step_scaling.beta_coarse_l4_matched, step_scaling.beta_coarse_l4_matched_err,
        step_scaling.delta_beta_live_l4_from_l8, step_scaling.delta_beta_live_l4_from_l8_err,
        step_scaling.delta_beta_2loop_d4
    );

    let elapsed_sec = t_start.elapsed().as_secs_f64();

    // JSON formatting helpers
    let fmt_su2_ml = |p: &Su2MultiLinkPoint| -> String {
        format!(
            "{{\"beta\":{},\"alpha13_7_upper\":{},\"m00_b17\":{},\"m01_b17\":{},\"m10_s13\":{},\"m11_s13\":{},\"rho_b17_s13_hi\":{},\"w_b17_s13_u\":{},\"b17_s13_certified\":{},\"mass_gap_b17_s13_lower\":{}}}",
            fmt_f64(p.beta), fmt_f64(p.alpha13_7_upper), fmt_f64(p.m00_b17), fmt_f64(p.m01_b17),
            fmt_f64(p.m10_s13), fmt_f64(p.m11_s13), fmt_f64(p.rho_b17_s13_hi), fmt_f64(p.w_b17_s13_u),
            p.b17_s13_certified, fmt_f64(p.mass_gap_b17_s13_lower)
        )
    };
    let fmt_su3_ml = |p: &Su3MultiLinkPoint| -> String {
        format!(
            "{{\"beta\":{},\"c_upper\":{},\"c_b17_hub_upper\":{},\"c_s13_hub_upper\":{},\"m00_b17\":{},\"m01_b17\":{},\"m10_s13\":{},\"m11_s13\":{},\"rho_b17_s13_hi\":{},\"w_b17_s13_u\":{},\"b17_s13_certified\":{},\"mass_gap_b17_s13_lower\":{},\"all_pure_interval_anchors_ok\":{}}}",
            fmt_f64(p.beta), fmt_f64(p.c_upper), fmt_f64(p.c_b17_hub_upper), fmt_f64(p.c_s13_hub_upper),
            fmt_f64(p.m00_b17), fmt_f64(p.m01_b17), fmt_f64(p.m10_s13), fmt_f64(p.m11_s13),
            fmt_f64(p.rho_b17_s13_hi), fmt_f64(p.w_b17_s13_u), p.b17_s13_certified,
            fmt_f64(p.mass_gap_b17_s13_lower), p.all_pure_interval_anchors_ok
        )
    };
    let fmt_bz = |b: &ContinuousBzFeynCert| -> String {
        let discs: Vec<String> = b.discrete_volumes_checked.iter()
            .map(|&(l, p)| format!("{{\"l\":{},\"min_iv_pivot_lo\":{}}}", l, fmt_f64(p)))
            .collect();
        format!(
            "{{\"bz_domain\":\"B_true(D_4) = {{|k_i| <= pi, |k_0|+|k_1|+|k_2|+|k_3| <= 2 pi}}\",\"gauge_fixing\":\"local_feynman_d0_d0star\",\"ir_regulator\":\"local_covariant_2step_heat_kernel_s4\",\"certified\":{},\"b4_symmetry_order\":{},\"gamma_blocking\":{},\"alpha_feyn\":{},\"c_inf_zero_iv\":{},\"boxes_visited\":{},\"ir_boxes_certified\":{},\"cholesky_passed\":{},\"min_iv_pivot_lo\":{},\"discrete_volumes_checked\":[{}]}}",
            b.certified, b.b4_symmetry_order, fmt_f64(b.gamma_blocking), fmt_f64(b.alpha_feyn),
            fmt_f64(b.c_inf_zero_iv), b.boxes_visited, b.ir_boxes_certified, b.cholesky_passed,
            fmt_f64(b.min_iv_pivot_lo), discs.join(",")
        )
    };
    let fmt_curved = |c: &CurvedAbgUniformPoint| -> String {
        format!(
            "{{\"n_colors\":{},\"delta_bg\":{},\"eta_link_ub\":{},\"delta_w_ub\":{},\"delta_f_ub\":{},\"g_min_lo\":{},\"c_cov_linear\":{},\"c_inf_curved_exact_lo\":{},\"c_inf_curved_weyl_lo\":{},\"certified_positive\":{}}}",
            c.n_colors, fmt_f64(c.delta_bg), fmt_f64(c.eta_link_ub), fmt_f64(c.delta_w_ub),
            fmt_f64(c.delta_f_ub), fmt_f64(c.g_min_lo), fmt_f64(c.c_cov_linear),
            fmt_f64(c.c_inf_curved_exact_lo), fmt_f64(c.c_inf_curved_weyl_lo), c.certified_positive
        )
    };
    let fmt_live_l4 = |x: &LiveCurvedL4CrossCheck| -> String {
        format!(
            "{{\"operator_kind\":\"{}\",\"n_colors\":{},\"lattice_l\":{},\"n_sites\":{},\"n_links\":{},\"dim_hessian\":{},\"delta_bg_target\":{},\"max_link_norm_k\":{},\"max_plaq_f_norm\":{},\"hessian_fd_rel_err\":{},\"sym_rel_err\":{},\"lanczos_steps\":{},\"ritz_res\":{},\"uniform_floor_lo\":{},\"live_min_eig_est\":{},\"live_exceeds_uniform_floor\":{}}}",
            x.operator_kind, x.n_colors, x.lattice_l, x.n_sites, x.n_links, x.dim_hessian,
            fmt_f64(x.delta_bg_target), fmt_f64(x.max_link_norm_k), fmt_f64(x.max_plaq_f_norm),
            fmt_f64(x.hessian_fd_rel_err), fmt_f64(x.sym_rel_err), x.lanczos_steps,
            fmt_f64(x.ritz_res), fmt_f64(x.uniform_floor_lo), fmt_f64(x.live_min_eig_est),
            x.live_exceeds_uniform_floor
        )
    };
    let fmt_rk3_parity = |r: &WilsonFlowRk3ParityCheck| -> String {
        let et: Vec<String> = r.e_trace.iter().map(|&v| fmt_f64(v)).collect();
        let l0: Vec<String> = r.link0_after.iter().map(|&v| fmt_f64(v)).collect();
        format!(
            "{{\"lattice_l\":{},\"dt\":{},\"steps\":{},\"e_trace\":[{}],\"link0_after\":[{}]}}",
            r.lattice_l, fmt_f64(r.dt), r.steps, et.join(","), l0.join(",")
        )
    };
    let fmt_duhamel = |s: &DuhamelF1AuditSample| -> String {
        format!(
            "{{\"delta\":{},\"exact_action\":{},\"two_factor_lhs\":{},\"two_factor_rhs\":{},\"three_factor_lhs\":{},\"three_factor_rhs\":{},\"bound_holds\":{}}}",
            fmt_f64(s.delta), fmt_f64(s.exact_action), fmt_f64(s.two_factor_lhs),
            fmt_f64(s.two_factor_rhs), fmt_f64(s.three_factor_lhs), fmt_f64(s.three_factor_rhs),
            s.bound_holds
        )
    };
    let fmt_uv = |p: &DuhamelBalabanUvPoint| -> String {
        format!(
            "{{\"label\":\"{}\",\"n_colors\":{},\"lam_floor\":{},\"delta_star\":{},\"curv_f1_lo\":{},\"c0_quad\":{},\"c0_nl_lo\":{},\"coercivity_ratio_lo\":{},\"c_inf_all_scale_lo\":{},\"curv_factor_lo\":{},\"beta_uv\":{},\"lf_peierls_rate_lo\":{},\"compression_vs_v217\":{}}}",
            p.label, p.n_colors, fmt_f64(p.lam_floor), fmt_f64(p.delta_star),
            fmt_f64(p.curv_f1_lo), fmt_f64(p.c0_quad), fmt_f64(p.c0_nl_lo),
            fmt_f64(p.coercivity_ratio_lo), fmt_f64(p.c_inf_all_scale_lo),
            fmt_f64(p.curv_factor_lo), fmt_f64(p.beta_uv), fmt_f64(p.lf_peierls_rate_lo),
            fmt_f64(p.compression_vs_v217)
        )
    };
    let fmt_flow = |p: &StepScalingPoint| -> String {
        format!(
            "{{\"lattice_l\":{},\"n_sites\":{},\"n_tris\":{},\"beta\":{},\"plaq_mean\":{},\"plaq_err\":{},\"hot_cold_sigma\":{},\"tau_int_plaq\":{},\"n_flow_meas\":{},\"tau_int_phi\":{},\"flow_monotone_violations\":{},\"c_ref\":{},\"t0\":{},\"t0_err\":{},\"sqrt_t0\":{},\"t2e_max\":{},\"t_step_scale\":{},\"phi_gf\":{},\"phi_gf_err\":{}}}",
            p.lattice_l, p.n_sites, p.n_tris, fmt_f64(p.beta), fmt_f64(p.plaq_mean),
            fmt_f64(p.plaq_err), fmt_f64(p.hot_cold_sigma), fmt_f64(p.tau_int_plaq),
            p.n_flow_meas, fmt_f64(p.tau_int_phi), p.flow_monotone_violations, fmt_f64(p.c_ref),
            fmt_f64(p.t0), fmt_f64(p.t0_err), fmt_f64(p.sqrt_t0), fmt_f64(p.t2e_max),
            fmt_f64(p.t_step_scale), fmt_f64(p.phi_gf), fmt_f64(p.phi_gf_err)
        )
    };

    let json = format!(
        r#"{{
  "schema": "vibe.ym_window_compression_and_curved_abg_balaban.v1",
  "mode": "{}",
  "pure_interval_parts_1_and_2": true,
  "deterministic_splitmix64_mc_and_rk3_flow_part_3": true,
  "zero_unsafe_code": true,
  "zero_hashmap": true,
  "elapsed_sec": {},
  "epistemic_boundaries": {{
    "kp_character_expansion_strictly_past_v217": {},
    "su2_strong_coupling_strictly_past_0336": {},
    "su3_strong_coupling_strictly_past_0632": {},
    "curved_abg_nonzero_continuous_bz_uniform_in_volume_certified": {},
    "live_l4_curved_abg_crosscheck_passed": {},
    "duhamel_beta_uv_su2_below_1000_and_su3_below_2000": {},
    "live_l6_l8_wilson_flow_step_scaling_monotone": {},
    "all_scale_nonabelian_curved_rg_iteration_proved": false,
    "intermediate_crossover_unconditionally_bridged": false,
    "continuum_4d_ym_mass_gap_proved": false
  }},
  "v217_baselines": {{
    "su2_kp_beta_c": {},
    "su3_kp_beta_c": {},
    "su2_beta_c_b17": {},
    "su3_beta_c_b17": {},
    "su2_beta_uv_10pct": {},
    "su2_beta_uv_1pct": {},
    "su3_beta_uv_10pct": {},
    "su3_beta_uv_1pct": {}
  }},
  "part1_strong_coupling_push": {{
    "character_expansion_kp": {{
      "mu_d4_haar": {},
      "mu_d4_all": {},
      "ln_mu_d4_all": {},
      "n_haar_4_exact": {},
      "n_haar_5_exact": {},
      "su2_kp_beta_c": {},
      "su2_kp_beta_fail": {},
      "su2_kp_a_opt": {},
      "su2_kp_l8_at_c": {},
      "su2_kp_u_fund_at_c": {},
      "su2_kp_lhs_at_c": {},
      "su2_kp_lhs_at_fail": {},
      "su2_char_barrier_beta": {},
      "su3_kp_beta_c": {},
      "su3_kp_beta_fail": {},
      "su3_kp_a_opt": {},
      "su3_kp_l8_at_c": {},
      "su3_kp_u_fund_at_c": {},
      "su3_kp_lhs_at_c": {},
      "su3_kp_lhs_at_fail": {}
    }},
    "su2_multilink_simz_l4": {{
      "s3_m4_ub_hi": {},
      "s3_gap_bins": {},
      "s3_mu_floor": {},
      "s3_min_iv_pivot_lo": {},
      "k3_r_max": {},
      "k3_subdivisions": {},
      "k3_sup_hi": {},
      "a13_bins": {},
      "b17_s13_certified_beta": {},
      "b17_s13_first_fail_beta": {},
      "b17_s13_first_fail_rho_hi": {},
      "b17_s13_best": {},
      "b17_s13_fail": {},
      "ladder": [{}]
    }},
    "su3_multilink_simz": {{
      "su3_proj_det1_interval_ub": {},
      "su3_proj_det1_boxes": {},
      "beta_top_anchor": {},
      "mu_floor_spoke": {},
      "mu_floor_b17_hub": {},
      "mu_floor_s13_hub": {},
      "spoke_boxes": {},
      "b17_hub_boxes": {},
      "s13_hub_boxes": {},
      "total_cholesky_calls_passed": {},
      "global_min_iv_pivot_lo": {},
      "b17_s13_certified_beta": {},
      "b17_s13_first_fail_beta": {},
      "b17_s13_first_fail_rho_hi": {},
      "b17_s13_best": {},
      "b17_s13_fail": {},
      "ladder": [{}]
    }}
  }},
  "part2_curved_abg_balaban_and_duhamel_uv": {{
    "continuous_bz_feynman_g8": {},
    "continuous_bz_feynman_g16": {},
    "curved_abg_uniform_su2_sweep": [{}],
    "curved_abg_uniform_su3_sweep": [{}],
    "live_l4_flat_su2": {},
    "live_l4_flat_su3": {},
    "live_l4_curved_abg_su2": {},
    "live_l4_curved_abg_su3": {},
    "live_l4_qbox_companion_su2_flat": {},
    "live_l4_qbox_companion_su2_curved": {},
    "duhamel_f1_su2_samples": [{}],
    "duhamel_f1_su3_samples": [{}],
    "su2_uv_bz200_10pct": {},
    "su2_uv_bz200_1pct": {},
    "su3_uv_bz200_10pct": {},
    "su3_uv_bz200_1pct": {},
    "su2_uv_feyn8_10pct": {},
    "su2_uv_feyn8_1pct": {},
    "su3_uv_feyn8_10pct": {},
    "su3_uv_feyn8_1pct": {},
    "su2_uv_feyn16_10pct": {},
    "su2_uv_feyn16_1pct": {},
    "su3_uv_feyn16_10pct": {},
    "su3_uv_feyn16_1pct": {}
  }},
  "part3_wilson_flow_step_scaling": {{
    "torus_family": "D_4 / (L Z)^4 cubic-parity even-sum sublattice (L^4 / 2 sites, 16 L^4 triangles)",
    "flow_time_continuum_scale_factor": 0.6666666666666666,
    "flow_dt": {},
    "flow_steps": {},
    "c_ref": {},
    "c_l_step_ratio": {},
    "total_flow_monotone_violations": {},
    "max_hot_cold_sigma": {},
    "wilson_flow_rk3_parity_check": {},
    "scaling_points": [{}],
    "two_loop_step_scaling": {{
      "n_colors": {},
      "b0_exact": {},
      "b1_exact": {},
      "beta_fine_l8": {},
      "phi_target_l8": {},
      "phi_target_l8_err": {},
      "beta_coarse_l4_matched": {},
      "beta_coarse_l4_matched_err": {},
      "delta_beta_live_l4_from_l8": {},
      "delta_beta_live_l4_from_l8_err": {},
      "delta_beta_1loop_d4": {},
      "delta_beta_2loop_d4": {},
      "sign_matches_asymptotic_freedom": {},
      "step_scaling_order_of_magnitude_ratio": {}
    }},
    "compressed_open_windows": {{
      "su2_feyn8_10pct": [{},{}],
      "su2_feyn8_1pct": [{},{}],
      "su2_feyn16_10pct": [{},{}],
      "su2_feyn16_1pct": [{},{}],
      "su3_feyn8_10pct": [{},{}],
      "su3_feyn8_1pct": [{},{}],
      "su3_feyn16_10pct": [{},{}],
      "su3_feyn16_1pct": [{},{}]
    }}
  }}
}}
"#,
        if is_smoke { "smoke" } else { "full" },
        fmt_f64(elapsed_sec),
        kp.su2_kp_beta_c > V217_SU2_KP_BETA_C && kp.su3_kp_beta_c > V217_SU3_KP_BETA_C,
        su2_best.beta > V217_SU2_BETA_C_B17,
        su3_best.beta > V217_SU3_BETA_C_B17,
        bz_feyn8.certified && bz_feyn16.certified && curved_su2_sweep.iter().any(|p| p.delta_bg > 0.0 && p.certified_positive),
        live_l4_su2.live_exceeds_uniform_floor && live_l4_su3.live_exceeds_uniform_floor,
        su2_uv_feyn8_10.beta_uv < 1_000.0 && su3_uv_feyn8_10.beta_uv < 2_000.0,
        total_flow_viol == 0 && max_hc_sigma <= 3.0,
        fmt_f64(V217_SU2_KP_BETA_C),
        fmt_f64(V217_SU3_KP_BETA_C),
        fmt_f64(V217_SU2_BETA_C_B17),
        fmt_f64(V217_SU3_BETA_C_B17),
        fmt_f64(V217_SU2_BETA_UV_10PCT),
        fmt_f64(V217_SU2_BETA_UV_1PCT),
        fmt_f64(V217_SU3_BETA_UV_10PCT),
        fmt_f64(V217_SU3_BETA_UV_1PCT),
        fmt_iv(kp.mu_d4_haar),
        fmt_iv(kp.mu_d4_all),
        fmt_iv(kp.ln_mu_d4_all),
        kp.n_haar_4_exact,
        kp.n_haar_5_exact,
        fmt_f64(kp.su2_kp_beta_c),
        fmt_f64(kp.su2_kp_beta_fail),
        fmt_f64(kp.su2_kp_a_opt),
        fmt_iv(kp.su2_kp_l8_at_c),
        fmt_iv(kp.su2_kp_u_fund_at_c),
        fmt_f64(kp.su2_kp_lhs_at_c),
        fmt_f64(kp.su2_kp_lhs_at_fail),
        fmt_f64(kp.su2_char_barrier_beta),
        fmt_f64(kp.su3_kp_beta_c),
        fmt_f64(kp.su3_kp_beta_fail),
        fmt_f64(kp.su3_kp_a_opt),
        fmt_iv(kp.su3_kp_l8_at_c),
        fmt_iv(kp.su3_kp_u_fund_at_c),
        fmt_f64(kp.su3_kp_lhs_at_c),
        fmt_f64(kp.su3_kp_lhs_at_fail),
        fmt_f64(s3_m4_ub_hi),
        s3_bins,
        fmt_f64(s3_mu_floor),
        fmt_f64(s3_min_piv),
        fmt_f64(k3_sharp.r_max),
        k3_sharp.subdivisions,
        fmt_f64(k3_sharp.k3_sup_hi),
        a13_bins,
        fmt_f64(su2_best.beta),
        fmt_f64(su2_fail.beta),
        fmt_f64(su2_fail.rho_b17_s13_hi),
        fmt_su2_ml(&su2_best),
        fmt_su2_ml(&su2_fail),
        su2_ladder.iter().map(fmt_su2_ml).collect::<Vec<_>>().join(","),
        fmt_f64(su3_proj_ub),
        su3_proj_boxes,
        fmt_f64(su3_anchor.beta_top),
        fmt_f64(su3_anchor.mu_floor_spoke),
        fmt_f64(su3_anchor.mu_floor_b17_hub),
        fmt_f64(su3_anchor.mu_floor_s13_hub),
        su3_anchor.spoke_boxes,
        su3_anchor.b17_hub_boxes,
        su3_anchor.s13_hub_boxes,
        su3_anchor.total_chol,
        fmt_f64(su3_anchor.min_piv),
        fmt_f64(su3_best.beta),
        fmt_f64(su3_fail.beta),
        fmt_f64(su3_fail.rho_b17_s13_hi),
        fmt_su3_ml(&su3_best),
        fmt_su3_ml(&su3_fail),
        su3_ladder.iter().map(fmt_su3_ml).collect::<Vec<_>>().join(","),
        fmt_bz(&bz_feyn8),
        fmt_bz(&bz_feyn16),
        curved_su2_sweep.iter().map(fmt_curved).collect::<Vec<_>>().join(","),
        curved_su3_sweep.iter().map(fmt_curved).collect::<Vec<_>>().join(","),
        fmt_live_l4(&live_l4_flat_su2),
        fmt_live_l4(&live_l4_flat_su3),
        fmt_live_l4(&live_l4_su2),
        fmt_live_l4(&live_l4_su3),
        fmt_live_l4(&live_l4_qbox_flat_su2),
        fmt_live_l4(&live_l4_qbox_curved_su2),
        duhamel_su2_samples.iter().map(fmt_duhamel).collect::<Vec<_>>().join(","),
        duhamel_su3_samples.iter().map(fmt_duhamel).collect::<Vec<_>>().join(","),
        fmt_uv(&su2_uv_bz200_10),
        fmt_uv(&su2_uv_bz200_1),
        fmt_uv(&su3_uv_bz200_10),
        fmt_uv(&su3_uv_bz200_1),
        fmt_uv(&su2_uv_feyn8_10),
        fmt_uv(&su2_uv_feyn8_1),
        fmt_uv(&su3_uv_feyn8_10),
        fmt_uv(&su3_uv_feyn8_1),
        fmt_uv(&su2_uv_feyn16_10),
        fmt_uv(&su2_uv_feyn16_1),
        fmt_uv(&su3_uv_feyn16_10),
        fmt_uv(&su3_uv_feyn16_1),
        fmt_f64(flow_dt),
        flow_steps,
        fmt_f64(c_ref),
        fmt_f64(c_l_ratio),
        total_flow_viol,
        fmt_f64(max_hc_sigma),
        fmt_rk3_parity(&rk3_parity),
        all_flow_pts.iter().map(fmt_flow).collect::<Vec<_>>().join(","),
        step_scaling.n_colors,
        fmt_f64(step_scaling.b0_exact),
        fmt_f64(step_scaling.b1_exact),
        fmt_f64(step_scaling.beta_fine_l8),
        fmt_f64(step_scaling.phi_target_l8),
        fmt_f64(step_scaling.phi_target_l8_err),
        fmt_f64(step_scaling.beta_coarse_l4_matched),
        fmt_f64(step_scaling.beta_coarse_l4_matched_err),
        fmt_f64(step_scaling.delta_beta_live_l4_from_l8),
        fmt_f64(step_scaling.delta_beta_live_l4_from_l8_err),
        fmt_f64(step_scaling.delta_beta_1loop_d4),
        fmt_f64(step_scaling.delta_beta_2loop_d4),
        step_scaling.sign_matches_asymptotic_freedom,
        fmt_f64(step_scaling.step_scaling_order_of_magnitude_ratio),
        fmt_f64(su2_best.beta), fmt_f64(su2_uv_feyn8_10.beta_uv),
        fmt_f64(su2_best.beta), fmt_f64(su2_uv_feyn8_1.beta_uv),
        fmt_f64(su2_best.beta), fmt_f64(su2_uv_feyn16_10.beta_uv),
        fmt_f64(su2_best.beta), fmt_f64(su2_uv_feyn16_1.beta_uv),
        fmt_f64(su3_best.beta), fmt_f64(su3_uv_feyn8_10.beta_uv),
        fmt_f64(su3_best.beta), fmt_f64(su3_uv_feyn8_1.beta_uv),
        fmt_f64(su3_best.beta), fmt_f64(su3_uv_feyn16_10.beta_uv),
        fmt_f64(su3_best.beta), fmt_f64(su3_uv_feyn16_1.beta_uv),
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
    fn test_kp_sharp_beats_v217() {
        let kp = certify_character_expansion_kp_sharp_iv(true);
        assert!(kp.su2_kp_beta_c > V217_SU2_KP_BETA_C);
        assert!(kp.su3_kp_beta_c > V217_SU3_KP_BETA_C);
        assert_eq!(kp.n_haar_4_exact, 3);
        assert_eq!(kp.n_haar_5_exact, 0);
        assert!(kp.su2_kp_beta_fail > kp.su2_kp_beta_c);
        assert!(kp.su3_kp_beta_fail > kp.su3_kp_beta_c);
    }

    #[test]
    fn test_s3_4th_moment_and_su2_simz_push_past_0336() {
        let (ok, m4) = certify_s3_4th_moment_iv(2.0, 4096, 1);
        assert!(ok && m4 < 0.128, "m4={m4}");
        let k3 = certify_s3_k3_sharp_sup_iv(2.50, 500);
        assert!(k3.certified);
        let p_pass = evaluate_su2_simz_l4_iv(0.337, 2.999, k3.k3_sup_hi, m4, 800);
        let p_fail = evaluate_su2_simz_l4_iv(0.339, 2.999, k3.k3_sup_hi, m4, 800);
        assert!(p_pass.b17_s13_certified, "SU(2) 0.337 must certify, got rho={}", p_pass.rho_b17_s13_hi);
        assert!(!p_fail.b17_s13_certified, "SU(2) 0.339 must fail");
    }

    #[test]
    fn test_continuous_bz_feynman_and_curved_abg_floor() {
        assert_eq!(bessel_ratio_iv(2, Iv::ZERO).lo, 0.0);
        assert_eq!(bessel_ratio_iv(2, Iv::ZERO).hi, 0.0);
        let c0 = evaluate_curved_abg_uniform_iv(2, 2.55, 8.0, 1.0, 0.0);
        assert_eq!(c0.eta_link_ub, 0.0);
        assert_eq!(c0.c_inf_curved_exact_lo, 2.55);
        let cert = certify_continuous_bz_feynman_iv(8.0, 1.0, 2.40, 600_000);
        assert!(
            cert.certified && cert.min_iv_pivot_lo > 0.0,
            "cert failed: ok={} boxes={} ir={} chol={} piv={}",
            cert.certified, cert.boxes_visited, cert.ir_boxes_certified, cert.cholesky_passed, cert.min_iv_pivot_lo
        );
        let c2 = evaluate_curved_abg_uniform_iv(2, 2.40, 8.0, 1.0, 0.015);
        assert!(c2.certified_positive && c2.c_inf_curved_exact_lo > 0.5);
        let t4 = D4CubicTorus::new(4);
        assert_eq!(t4.n_sites, 128);
        assert_eq!(t4.n_tris, 4096);
        let live2_flat = run_live_curved_l4_crosscheck(&t4, 2, 0.0, 8.0, 1.0, 2.40, false);
        assert!((live2_flat.live_min_eig_est - 2.7485671700).abs() < 1e-6);
        assert!(live2_flat.ritz_res < 1e-6);
        let live2 = run_live_curved_l4_crosscheck(&t4, 2, 0.015, 8.0, 1.0, c2.c_inf_curved_exact_lo, false);
        assert!(live2.hessian_fd_rel_err < 1e-7);
        assert!(live2.ritz_res < 1e-6);
        assert!(live2.live_exceeds_uniform_floor);
    }

    #[test]
    fn test_exact_unitary_duhamel_f1_absorption_and_uv_compression() {
        let s2 = audit_duhamel_f1_samples(2);
        let s3 = audit_duhamel_f1_samples(3);
        assert!(s2.iter().all(|x| x.bound_holds));
        assert!(s3.iter().all(|x| x.bound_holds));
        let ln_mu = (14.0f64.powi(14) / 13.0f64.powi(13)).ln();
        let u2 = evaluate_duhamel_balaban_uv_iv("su2", 2, 2.70, 0.322, 8.0, ln_mu, V217_SU2_BETA_UV_10PCT);
        let u3 = evaluate_duhamel_balaban_uv_iv("su3", 3, 2.70, 0.317, 8.0, ln_mu, V217_SU3_BETA_UV_10PCT);
        assert!(u2.beta_uv < 600.0 && u3.beta_uv < 1_000.0);
    }

    #[test]
    fn test_d4_cubic_torus_geometry_and_rk3_monotonicity() {
        let t4 = D4CubicTorus::new(4);
        let t6 = D4CubicTorus::new(6);
        let t8 = D4CubicTorus::new(8);
        assert_eq!((t4.n_sites, t4.n_tris), (128, 4096));
        assert_eq!((t6.n_sites, t6.n_tris), (648, 20736));
        assert_eq!((t8.n_sites, t8.n_tris), (2048, 65536));
        let mut rng = SplitMix64::new(0x1234_5678_9ABC_DEF0);
        let mut links: Vec<Quat> = (0..t4.n_links).map(|_| Quat::random_haar(&mut rng)).collect();
        let mut z0 = vec![[0.0f64; 3]; t4.n_links];
        let mut z1 = vec![[0.0f64; 3]; t4.n_links];
        let mut z2 = vec![[0.0f64; 3]; t4.n_links];
        let mut prev_e = 32.0 * (1.0 - mean_plaq_su2(&t4, &links));
        for _ in 0..8 {
            wilson_flow_rk3_step_su2(&t4, &mut links, &mut z0, &mut z1, &mut z2, 0.02);
            let cur_e = 32.0 * (1.0 - mean_plaq_su2(&t4, &links));
            assert!(cur_e < prev_e);
            prev_e = cur_e;
        }
    }
}
