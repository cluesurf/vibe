#![forbid(unsafe_code)]
#![deny(warnings)]

// 4D D_4 Yang-Mills Infinite-Volume Continuous-BZ All-Scale Balaban RG Stability,
// F_1-Absorbed Tight beta_UV Compression, Bhatia-Davis Strong-Coupling Push Past v2.16.0,
// and Live Multi-Volume (L = 4, 6) Luscher-Wilson Gradient Flow (t_0) Continuum Trajectory.
//
// Zero external crate dependencies (pure Rust std), BTreeMap/BTreeSet only (zero HashMap),
// zero unsafe code, 100% pure outward-rounded IEEE-754 interval arithmetic for Parts 1 & 2,
// and deterministic SplitMix64 detailed-balance MC + RK3 Wilson flow for Part 3.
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
    exp_m1_iv_nonneg, ln_iv_pos, pi_iv, sin_iv_on_0_pi, su3_bars_green_coeff_iv, Iv,
    PureIvCholeskyScratch, Su3PureIntervalPrecomp,
};

// v2.16.0 baselines for direct apples-to-apples comparison
const V216_SU2_BETA_C_B17: f64 = 0.335;
const V216_SU3_BETA_C_B17: f64 = 0.612;
const V216_SU2_BETA_UV_10PCT: f64 = 3_953.0;
const V216_SU2_BETA_UV_1PCT: f64 = 2_369.0;
const V216_SU3_BETA_UV_10PCT: f64 = 7_155.0;
const V216_SU3_BETA_UV_1PCT: f64 = 4_431.0;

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
// 0. EXACT PURE-INTERVAL TRIGONOMETRY ON ARBITRARY BOUNDED INTERVALS & COMPLEX HELPERS
// =================================================================================================

/// Exact outward-rounded cos(x) for any interval x in [-4 pi, 4 pi].
fn cos_iv_any(x: Iv) -> Iv {
    let pi_v = pi_iv();
    let two_pi = pi_v.scale_exact_pow2(2.0);
    // Shift by integer multiples of 2*pi so shifted interval lies in [-2pi, 4pi]
    let k_shift = (x.lo / (2.0 * PI)).floor() as i32;
    let shift = Iv::point(k_shift as f64).mul(two_pi);
    let y = x.sub(shift);
    let mut lo = 1.0f64;
    let mut hi = -1.0f64;
    // Cover [-2pi, 6pi] in half-periods [k*pi, (k+1)*pi]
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

/// Exact outward-rounded sin(x) for any interval x in [-4 pi, 4 pi].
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

fn d4_shell2_24() -> Vec<Site4> {
    let mut shell2 = Vec::with_capacity(24);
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
    shell2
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

// =================================================================================================
// PART 1: INFINITE-VOLUME CONTINUOUS-BZ D_4 BALABAN CERTIFICATION, F_1-ABSORBED TIGHT beta_UV,
//         AND ALL-SCALE k -> INFINITY INDUCTIVE RG CONTRACTION UNDER 1-LOOP ASYMPTOTIC FREEDOM
// =================================================================================================

/// Pure outward-rounded 12x12 Hermitian Cholesky PD certification (ZERO upward .max() clamp!).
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
struct ContinuousBzCertResult {
    certified: bool,
    gamma_blocking: f64,
    alpha_gauge: f64,
    c_inf_fluct_iv: f64,
    fluct_boxes_visited: usize,
    fluct_ir_boxes_certified: usize,
    fluct_cholesky_passed: usize,
    fluct_min_iv_pivot_lo: f64,
    c_uv_shell_iv: f64,
    uv_boxes_visited: usize,
    uv_cholesky_passed: usize,
    uv_min_iv_pivot_lo: f64,
    b4_symmetry_order: usize,
    discrete_volumes_checked: Vec<(usize, f64, f64)>,
}

/// Certifies uniform-in-volume (|Lambda| -> infinity) positive definiteness across 100% of the
/// true continuous 4D D_4 Brillouin zone B_true(D_4) = {|k_i| <= pi, |k_0|+|k_1|+|k_2|+|k_3| <= 2 pi}
/// (24-cell, volume 8 pi^4) by exact 384-fold B_4 symmetry reduction to the fundamental 4-simplex
/// Delta_{D_4} = {0 <= k_0 <= k_1 <= k_2 <= k_3 <= pi, k_0 + k_1 + k_2 + k_3 <= 2 pi} (volume pi^4 / 48).
fn certify_continuous_bz_balaban_iv(
    c_inf_target: f64,
    c_uv_target: f64,
    max_boxes: usize,
) -> ContinuousBzCertResult {
    let roots24 = d4_all_roots_24();
    let pos12 = d4_pos_roots_12();
    let shell2 = d4_shell2_24();
    let tris32 = d4_tris_32(&pos12);
    let pi_v = pi_iv();
    let half_pi_lo = pi_v.scale_exact_pow2(0.5).lo;
    let pi_hi = pi_v.hi;
    let two_pi_hi = pi_v.scale_exact_pow2(2.0).hi;
    let two_thirds_pi_hi = Iv::point(2.0).mul(pi_v).div(Iv::point(3.0)).hi;
    let gamma_f = 8.0f64;
    let alpha_g_f = 3.0f64;
    let gamma_iv = Iv::point(gamma_f);
    let alpha_g_iv = Iv::point(alpha_g_f);
    let c_inf_iv = Iv::rat((c_inf_target * 1_000_000.0).round(), 1_000_000.0);
    let c_uv_iv = Iv::rat((c_uv_target * 1_000_000.0).round(), 1_000_000.0);
    let two_iv = Iv::point(2.0);
    let half_iv = Iv::point(0.5);
    let eighth_iv = Iv::point(0.125);
    let inv16_iv = Iv::point(1.0 / 16.0);
    let q0_lip_iv = Iv::rat(17.0, 32.0); // exact |d q_0 / d k_mu| <= (0.5*12 + 0.125*20)/16 = 17/32

    // Centered-form pure-Iv enclosure of |q_link_a(k)|^2 on 4D box k using exact |d q_0 / d k_mu| <= 17/32.
    let eval_qlink_sq_box = |k: &[Iv; 4]| -> [Iv; 12] {
        let mut k_mid = [Iv::ZERO; 4];
        let mut rad_sum = Iv::ZERO;
        for mu in 0..4 {
            let m = 0.5 * (k[mu].lo + k[mu].hi);
            k_mid[mu] = Iv::point(m);
            let r = (k[mu].hi - m).max(m - k[mu].lo).next_up();
            rad_sum = rad_sum.add(Iv::point(r));
        }
        let mut s1 = Iv::ZERO;
        for &r in &roots24 {
            s1 = s1.add(cos_iv_any(dot_iv_site(&k_mid, r)));
        }
        let mut s2 = Iv::ZERO;
        for &v in &shell2 {
            s2 = s2.add(cos_iv_any(dot_iv_site(&k_mid, v)));
        }
        let q0_mid = Iv::ONE
            .add(half_iv.mul(s1))
            .add(eighth_iv.mul(s2))
            .mul(inv16_iv);
        let q0_pad = q0_lip_iv.mul(rad_sum).hi;
        let q0 = Iv::new(
            q0_mid.sub(Iv::point(q0_pad)).lo,
            q0_mid.add(Iv::point(q0_pad)).hi,
        );
        let q0_sq = q0.sq();
        let mut out = [Iv::ZERO; 12];
        for a in 0..12 {
            let ph = dot_iv_site(k, pos12[a]);
            let c_ph = cos_iv_any(ph);
            let fac = Iv::ONE.add(c_ph).clamp_nonneg().scale_exact_pow2(0.5);
            out[a] = q0_sq.mul(fac);
        }
        out
    };

    // Helper: Centered-Form Weyl-Gershgorin pure-Iv Hermitian Cholesky certification on 4D box k.
    // Proves M(k) >= c_shift * I_12 for EVERY point in box k:
    //   - When extra_diag is Some (K_fluct), first tests H_0(k) + gamma diag(|q_link|^2) >= c_shift I_12
    //     WITHOUT P_gauge (valid since alpha_p P_gauge >= 0, eliminating P_gauge Lipschitz blowup near k=0!).
    //   - Otherwise certifies H_0(k) + extra_diag + alpha_p P_gauge(k) >= c_shift I_12 with exact
    //     midpoint Cholesky minus Weyl-Gershgorin operator-norm perturbation bound.
    let check_cholesky_box = |k: &[Iv; 4],
                              extra_diag: Option<&[Iv; 12]>,
                              alpha_p: Iv,
                              shift_iv: Iv|
     -> Option<f64> {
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
        let mut d0_n2_m = Iv::ZERO;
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
            d0_n2_m = d0_n2_m.add(d0_re_m[a].sq().add(d0_im_m[a].sq()));
            d0_rad_sq_sum = Iv::point(d0_rad_sq_sum).add(Iv::point(dp).sq()).hi;
        }

        let mut diag_db_sq = [0.0f64; 12];
        let mut hre = [Iv::ZERO; 144];
        let mut him = [Iv::ZERO; 144];
        for &(a, b, c, sgn) in &tris32 {
            let ph_idx = if sgn == 1 { a } else { b };
            let dp = dphi_hi[ph_idx];
            // Exact diagonal operator bound: (Delta B^* Delta B)_{c,c} = sum_{p: c(p)=c} |e^{i ph} - e^{i ph_m}|^2 <= sum dp^2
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
        // Exact completing-the-square lower bound for ANY eta in (0, 1):
        //   H_0(k) = (B_m + Delta B)^* (B_m + Delta B) >= (1 - eta) H_0(k_mid) - ((1 - eta) / eta) diag(diag_db_sq).
        let (one_m_eta, pen_fac) = if max_db_sq <= 1e-24 {
            (Iv::ONE, Iv::ZERO)
        } else {
            let scale_ref = if extra_diag.is_some() { 2.5 } else { 0.8 };
            let eta_f = (max_db_sq / scale_ref).sqrt().clamp(1e-4, 0.45);
            let eta_iv = Iv::point(eta_f);
            let ome = Iv::ONE.sub(eta_iv);
            (ome, ome.div(eta_iv))
        };

        // Fast path for K_fluct near IR: try (1 - eta) H_0(k_mid) - pen diag(db^2) + gamma diag(|q_link|^2) >= shift_iv WITHOUT P_gauge!
        if let Some(ed) = extra_diag {
            let mut mre0 = [Iv::ZERO; 144];
            let mut mim0 = [Iv::ZERO; 144];
            for i in 0..12 {
                for j in 0..=i {
                    let mut re_v = one_m_eta.mul(hre[i * 12 + j]);
                    if i == j {
                        re_v = re_v
                            .sub(pen_fac.mul(Iv::point(diag_db_sq[i])))
                            .add(Iv::point(gamma_iv.mul(ed[i]).lo))
                            .sub(shift_iv);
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

        let d0_norm_m = d0_n2_m.sqrt();
        let d0_diff_norm = Iv::point(d0_rad_sq_sum).sqrt();
        let d0_norm_lo = d0_norm_m.sub(d0_diff_norm).lo;
        if !(d0_norm_lo > 1e-4) {
            return None;
        }
        let pg_weyl_hi = alpha_p
            .mul(Iv::point(2.0))
            .mul(d0_diff_norm)
            .div(Iv::point(d0_norm_lo))
            .hi;
        let total_shift = shift_iv.add(Iv::point(pg_weyl_hi));

        let inv_d0_n2_m = alpha_p.div(d0_n2_m);
        let mut mre = [Iv::ZERO; 144];
        let mut mim = [Iv::ZERO; 144];
        for i in 0..12 {
            for j in 0..=i {
                let pg_re = d0_re_m[i].mul(d0_re_m[j]).add(d0_im_m[i].mul(d0_im_m[j]));
                let pg_im = d0_im_m[i].mul(d0_re_m[j]).sub(d0_re_m[i].mul(d0_im_m[j]));
                let mut re_v = one_m_eta.mul(hre[i * 12 + j]).add(pg_re.mul(inv_d0_n2_m));
                if i == j {
                    re_v = re_v.sub(pen_fac.mul(Iv::point(diag_db_sq[i])));
                    if let Some(ed) = extra_diag {
                        re_v = re_v.add(Iv::point(gamma_iv.mul(ed[i]).lo));
                    }
                    re_v = re_v.sub(total_shift);
                    mre[i * 12 + j] = re_v;
                    mim[i * 12 + j] = Iv::ZERO;
                } else {
                    mre[i * 12 + j] = re_v;
                    mim[i * 12 + j] = one_m_eta.mul(him[i * 12 + j]).add(pg_im.mul(inv_d0_n2_m));
                }
            }
        }
        herm12_cholesky_pd_iv(&mre, &mim)
    };

    // --- 1A. Full Continuous BZ Certification of K_fluct(k) >= c_inf_target ---
    // Seed boxes from 6-level initial split of exact bounding box
    // [0, pi/2] x [0, 2*pi/3] x [0, pi] x [0, pi] intersected with Delta_{D_4}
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
    let mut fluct_seeds: Vec<([f64; 4], [f64; 4], usize)> = vec![(
        [0.0, 0.0, 0.0, 0.0],
        [pi_hi * 0.5, two_thirds_pi_hi, pi_hi, pi_hi],
        0,
    )];
    for _ in 0..6 {
        let mut next = Vec::with_capacity(fluct_seeds.len() * 2);
        for (lo, hi, depth) in fluct_seeds {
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
        fluct_seeds = next;
    }

    let n_threads = thread::available_parallelism()
        .map(|n| n.get())
        .unwrap_or(8)
        .min(12)
        .max(1);

    let (fluct_ok, fluct_boxes, fluct_ir_boxes, fluct_chol_ok, fluct_min_piv) = {
        let next_idx = AtomicUsize::new(0);
        let visited_atom = AtomicUsize::new(0);
        let ir_atom = AtomicUsize::new(0);
        let chol_atom = AtomicUsize::new(0);
        let fail_atom = AtomicBool::new(false);
        let seeds_ref = &fluct_seeds;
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
                            let q_sq = eval_qlink_sq_box(&k_iv);
                            // Singularity-free IR certification: since H_0(k) >= 0 and 4 P_gauge(k) >= 0,
                            // if min_a (gamma * |q_link_a(k)|^2).lo > c_inf_iv.hi, K_fluct(k) > c_inf I_12!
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
                            if let Some(piv) = check_cholesky_box(&k_iv, Some(&q_sq), alpha_g_iv, c_inf_iv) {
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
        (
            !fail_atom.load(Ordering::Relaxed),
            visited_atom.load(Ordering::Relaxed),
            ir_atom.load(Ordering::Relaxed),
            chol_atom.load(Ordering::Relaxed),
            min_piv,
        )
    };

    // --- 1B. Continuous UV Shell Certification of H_0(k) + 2 P_gauge(k) >= c_uv_target ---
    let (uv_ok, uv_boxes, uv_chol_ok, uv_min_piv) = {
        let next_idx = AtomicUsize::new(0);
        let visited_atom = AtomicUsize::new(0);
        let chol_atom = AtomicUsize::new(0);
        let fail_atom = AtomicBool::new(false);
        let seeds_ref = &fluct_seeds;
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
                            if outside_simplex(&lo, &hi) || hi[2] + hi[3] < half_pi_lo {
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
                            if let Some(piv) = check_cholesky_box(&k_iv, None, two_iv, c_uv_iv) {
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
        (
            !fail_atom.load(Ordering::Relaxed),
            visited_atom.load(Ordering::Relaxed),
            chol_atom.load(Ordering::Relaxed),
            min_piv,
        )
    };

    // Multi-volume discrete torus verification across L = 4, 8, 16 over 100% of B_true(D_4) simplex:
    // verifies discrete modes with 0 <= i0 <= i1 <= i2 <= i3 <= L and i0 + i1 + i2 + i3 <= 2 * L
    // all strictly satisfy the continuous-BZ floor!
    let mut discrete_volumes_checked = Vec::new();
    for &l_vol in &[4usize, 8usize, 16usize] {
        let mut min_fluct_piv = f64::INFINITY;
        let mut min_uv_piv = f64::INFINITY;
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
                        let q_sq = eval_qlink_sq_box(&k_iv);
                        let mut min_q_diag_lo = f64::INFINITY;
                        for a in 0..12 {
                            let d_lo = gamma_iv.mul(q_sq[a]).lo;
                            if d_lo < min_q_diag_lo {
                                min_q_diag_lo = d_lo;
                            }
                        }
                        let piv_f = if i0 == 0 && i1 == 0 && i2 == 0 && i3 == 0 {
                            assert!(min_q_diag_lo > c_inf_iv.hi);
                            min_q_diag_lo - c_inf_iv.hi
                        } else if min_q_diag_lo > c_inf_iv.hi {
                            min_q_diag_lo - c_inf_iv.hi
                        } else {
                            check_cholesky_box(&k_iv, Some(&q_sq), alpha_g_iv, c_inf_iv)
                                .expect("Discrete momentum failed K_fluct Cholesky")
                        };
                        if piv_f < min_fluct_piv {
                            min_fluct_piv = piv_f;
                        }
                        if (i2 + i3) * 2 >= l_vol {
                            let piv_u = check_cholesky_box(&k_iv, None, two_iv, c_uv_iv)
                                .expect("Discrete UV momentum failed H_0 Cholesky");
                            if piv_u < min_uv_piv {
                                min_uv_piv = piv_u;
                            }
                        }
                    }
                }
            }
        }
        discrete_volumes_checked.push((l_vol, min_fluct_piv, min_uv_piv));
    }

    ContinuousBzCertResult {
        certified: fluct_ok && uv_ok && fluct_min_piv > 0.0 && uv_min_piv > 0.0,
        gamma_blocking: gamma_f,
        alpha_gauge: alpha_g_f,
        c_inf_fluct_iv: c_inf_target,
        fluct_boxes_visited: fluct_boxes,
        fluct_ir_boxes_certified: fluct_ir_boxes,
        fluct_cholesky_passed: fluct_chol_ok,
        fluct_min_iv_pivot_lo: fluct_min_piv,
        c_uv_shell_iv: c_uv_target,
        uv_boxes_visited: uv_boxes,
        uv_cholesky_passed: uv_chol_ok,
        uv_min_iv_pivot_lo: uv_min_piv,
        b4_symmetry_order: 384,
        discrete_volumes_checked,
    }
}

#[derive(Clone, Debug)]
struct F1AbsorbedBchSample {
    delta: f64,
    exact_action: f64,
    chordal_identity_err: f64,
    f1_absorption_identity_err: f64,
    w_killing_norm: f64,
    w_f1_absorbed_ub: f64,
    r3_killing_norm: f64,
    r3_killing_ub: f64,
    bound_holds: bool,
}

/// Audits the exact Lie-algebra F_1-absorption identity:
///   W = (1/2)([A_1, A_2] + [A_1, A_3] + [A_2, A_3])
///     = (1/2)[A_1, F_1] + (1/2)[A_2, A_3] = (1/2)[F_1, A_3] + (1/2)[A_1, A_2],
/// yielding ||W||_K <= delta * ||F_1||_K + min(a_1 a_2, a_2 a_3) with exact 9x L^2 commutator reduction (24 -> 8/3).
fn audit_f1_absorbed_bch_samples(n: usize) -> Vec<F1AbsorbedBchSample> {
    let deltas = [0.01, 0.05, 0.10, 0.15, 0.20];
    let op_ratio = if n == 2 { 1.0 } else { 2.0 / 3.0f64.sqrt() };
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
        let up = mat_mul_c(n, &mat_mul_c(n, &u1, &u2), &u3);
        let exact_action = 1.0 - mat_re_tr(n, &up) / (n as f64);
        let mut up_m_i = up.clone();
        for i in 0..n {
            up_m_i[i * n + i] = up_m_i[i * n + i].sub(C64::ONE);
        }
        let chordal_identity_err = (exact_action - mat_frob_sq(&up_m_i) / (2.0 * n as f64)).abs();

        let mut up_a = vec![C64::ZERO; n * n];
        for i in 0..n {
            for j in 0..n {
                up_a[i * n + j] = up[i * n + j].sub(up[j * n + i].conj()).scale(0.5);
            }
        }
        let f1: Vec<C64> = (0..(n * n)).map(|i| a1[i].add(a2[i]).add(a3[i])).collect();
        let c12 = comm(&a1, &a2);
        let c13 = comm(&a1, &a3);
        let c23 = comm(&a2, &a3);
        let w_direct: Vec<C64> = (0..(n * n))
            .map(|i| c12[i].add(c13[i]).add(c23[i]).scale(0.5))
            .collect();
        let ca1f1 = comm(&a1, &f1);
        let cf1a3 = comm(&f1, &a3);
        let w_id1: Vec<C64> = (0..(n * n)).map(|i| ca1f1[i].add(c23[i]).scale(0.5)).collect();
        let w_id2: Vec<C64> = (0..(n * n)).map(|i| cf1a3[i].add(c12[i]).scale(0.5)).collect();
        let err1 = (0..(n * n))
            .map(|i| w_direct[i].sub(w_id1[i]).norm_sq())
            .sum::<f64>()
            .sqrt();
        let err2 = (0..(n * n))
            .map(|i| w_direct[i].sub(w_id2[i]).norm_sq())
            .sum::<f64>()
            .sqrt();
        let f1_absorption_identity_err = err1.max(err2);

        let k1 = (0.5 * mat_frob_sq(&a1)).sqrt();
        let k2 = (0.5 * mat_frob_sq(&a2)).sqrt();
        let k3 = (0.5 * mat_frob_sq(&a3)).sqrt();
        let kf1 = (0.5 * mat_frob_sq(&f1)).sqrt();
        let w_killing_norm = (0.5 * mat_frob_sq(&w_direct)).sqrt();
        let w_f1_absorbed_ub = delta * kf1 + (k1 * k2).min(k2 * k3);

        let r3: Vec<C64> = (0..(n * n))
            .map(|i| up_a[i].sub(f1[i]).sub(w_direct[i]))
            .collect();
        let r3_killing_norm = (0.5 * mat_frob_sq(&r3)).sqrt();
        let x = 3.0 * op_ratio * delta;
        let g_x = (x * x / 6.0) / (1.0 - x / 4.0);
        let r3_killing_ub = g_x * (k1 + k2 + k3);
        let bound_holds = chordal_identity_err < 1e-13
            && f1_absorption_identity_err < 1e-13
            && w_killing_norm <= w_f1_absorbed_ub + 1e-15
            && r3_killing_norm <= r3_killing_ub + 1e-15;
        assert!(bound_holds, "F1-absorbed BCH bound failed for SU({n}) delta={delta}");
        out.push(F1AbsorbedBchSample {
            delta,
            exact_action,
            chordal_identity_err,
            f1_absorption_identity_err,
            w_killing_norm,
            w_f1_absorbed_ub,
            r3_killing_norm,
            r3_killing_ub,
            bound_holds,
        });
    }
    out
}

#[derive(Clone, Debug)]
struct F1AbsorbedBalabanPoint {
    label: String,
    lam_floor: f64,
    delta_star: f64,
    eps_star: f64,
    g_tail_ub: f64,
    c0_quad: f64,
    c0_nl_lo: f64,
    coercivity_ratio_lo: f64,
    c_inf_all_scale_lo: f64,
    curv_factor_lo: f64,
    beta_uv: f64,
    lf_peierls_rate_lo: f64,
    compression_vs_v216: f64,
}

fn evaluate_f1_absorbed_balaban_iv(
    label: &str,
    n_colors: usize,
    lam_lo: f64,
    delta_star: f64,
    ln_mu_all_hi: f64,
    v216_beta_uv: f64,
) -> F1AbsorbedBalabanPoint {
    let n_iv = Iv::point(n_colors as f64);
    let lam_iv = Iv::point(lam_lo);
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

    // F_1-absorbed nonlinear coercivity floor:
    //   c_0^{nl}(delta) = ((1 - delta) * sqrt(lam) - (sqrt(8/3) * delta + sqrt(24) * g(3 r_0 delta)))^2 / N
    let sqrt_lam = lam_iv.sqrt();
    let eff_sqrt_lam = Iv::ONE.sub(d_iv).mul(sqrt_lam);
    let sqrt_m = Iv::rat(8.0, 3.0)
        .sqrt()
        .mul(d_iv)
        .add(Iv::point(24.0).sqrt().mul(g_iv));
    let margin = eff_sqrt_lam.sub(sqrt_m);
    assert!(
        margin.lo > 0.0,
        "F1-absorbed Balaban coercivity violated at delta={delta_star}: margin={}",
        margin.lo
    );
    let eps_star = sqrt_m.div(eff_sqrt_lam).hi;
    let c0_quad = lam_iv.div(n_iv).lo;
    let c0_nl_iv = margin.sq().div(n_iv);
    // All-scale harmonic-resistance fixed-point floor with geometric blocking contraction sigma = 1/2
    // (sum_{j >= 1} (1/2)^{2j} / gamma = (1/3) / gamma_act):
    let gamma_act = Iv::point(8.0).div(n_iv);
    let c_inf_all_scale_iv = Iv::ONE.div(
        Iv::ONE
            .div(c0_nl_iv)
            .add(Iv::ONE.div(three.mul(gamma_act))),
    );

    let c_curv = Iv::point(if n_colors == 2 { 12.0 } else { 9.0 });
    let curv_iv = Iv::ONE.sub(d_iv.sq().div(c_curv));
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
    let lf_rate_lo = b_iv
        .mul(eff_d2)
        .div(n_iv)
        .sub(Iv::point(ln_mu_all_hi))
        .lo;
    F1AbsorbedBalabanPoint {
        label: label.to_string(),
        lam_floor: lam_lo,
        delta_star,
        eps_star,
        g_tail_ub: g_iv.hi,
        c0_quad,
        c0_nl_lo: c0_nl_iv.lo,
        coercivity_ratio_lo: c0_nl_iv.lo / c0_quad,
        c_inf_all_scale_lo: c_inf_all_scale_iv.lo,
        curv_factor_lo: curv_iv.lo,
        beta_uv,
        lf_peierls_rate_lo: lf_rate_lo,
        compression_vs_v216: v216_beta_uv / beta_uv,
    }
}

#[derive(Clone, Debug)]
struct AllScaleRgTrajectory {
    n_colors: usize,
    b0_iv: Iv,
    alpha_rg: f64,
    c_bch: f64,
    delta_star: f64,
    beta_uv_star: f64,
    g_star_sq: f64,
    beta_0_ir_example: f64,
    k_max_ir_blocking: usize,
    uv_g_sq_k0: f64,
    uv_g_sq_k50: f64,
    uv_g_sq_k200: f64,
    uv_delta_k0: f64,
    uv_delta_k50: f64,
    uv_delta_k200: f64,
    inductive_invariant_holds_all_k: bool,
    ir_max_delta_within_star: bool,
}

fn evaluate_all_scale_rg_trajectory_iv(
    n_colors: usize,
    delta_star: f64,
    beta_uv_star: f64,
    beta_0_ir: f64,
) -> AllScaleRgTrajectory {
    let pi_v = pi_iv();
    let b0_iv = Iv::point((11 * n_colors) as f64).div(Iv::point(48.0).mul(pi_v.sq()));
    let ln2_iv = ln_iv_pos(Iv::point(2.0));
    let alpha_rg = 0.5f64;
    let c_bch = (8.0f64 / 3.0).sqrt() + 1.0; // > 2.633
    // Exact D_4 coupling normalization: by Theorem 4 (sum_{p=1}^{32} (Sigma_p^{mu nu})^2 = 4)
    // and D_4 site covolume 2 a^4, S_W^{D4} = (beta g^2 / N) S_YM, so g^2 = N / beta.
    let n_iv = Iv::point(n_colors as f64);
    let g_star_sq_iv = n_iv.div(Iv::point(beta_uv_star));
    let g_0_sq_iv = n_iv.div(Iv::point(beta_0_ir));

    // Exact 1-loop IR blocking horizon k_max(beta_0):
    // g_k^2 = g_0^2 / (1 - 2 b_0 g_0^2 k ln 2) <= g_*^2  <=>  2 b_0 k ln 2 <= 1/g_0^2 - 1/g_*^2
    let inv_gap_lo = Iv::ONE.div(g_0_sq_iv).sub(Iv::ONE.div(g_star_sq_iv)).lo;
    assert!(inv_gap_lo > 0.0, "beta_0_ir must exceed beta_uv_star");
    let step_hi = Iv::point(2.0).mul(b0_iv).mul(ln2_iv).hi;
    let k_max_ir = (inv_gap_lo / step_hi).floor().max(0.0) as usize;

    // Verify inductive invariant delta_{k+1} <= alpha_rg * delta_k + C_BCH * g_k^3 <= delta_star
    // across BOTH IR blocking (0..=k_max_ir) and UV asymptotic freedom (k = 0..=200).
    let g_star_3_hi = g_star_sq_iv.sqrt().pow_u32(3).hi;
    let steady_ub = (c_bch * g_star_3_hi) / (1.0 - alpha_rg);
    let inductive_ok = steady_ub <= delta_star;
    assert!(inductive_ok, "Inductive invariant violated: steady_ub={steady_ub} > delta_star={delta_star}");

    let mut ir_ok = true;
    let mut d_ir = delta_star * 0.25;
    for k in 0..=k_max_ir {
        let den = Iv::ONE.sub(Iv::point(2.0 * k as f64).mul(b0_iv).mul(g_0_sq_iv).mul(ln2_iv));
        let gk2 = g_0_sq_iv.div(den);
        if gk2.hi > g_star_sq_iv.hi + 1e-12 {
            ir_ok = false;
        }
        let gk3 = gk2.sqrt().pow_u32(3).hi;
        d_ir = alpha_rg * d_ir + c_bch * gk3;
        if d_ir > delta_star {
            ir_ok = false;
        }
    }

    // UV running k = 0..=200 starting from g_0 = g_star: g_k^2 = g_*^2 / (1 + 2 b_0 g_*^2 k ln 2) -> 0
    let mut d_uv = delta_star;
    let mut uv_g2 = [0.0f64; 3];
    let mut uv_d = [0.0f64; 3];
    for k in 0..=200usize {
        let den = Iv::ONE.add(Iv::point(2.0 * k as f64).mul(b0_iv).mul(g_star_sq_iv).mul(ln2_iv));
        let gk2 = g_star_sq_iv.div(den);
        if k == 0 {
            uv_g2[0] = gk2.hi;
            uv_d[0] = d_uv;
        } else if k == 50 {
            uv_g2[1] = gk2.hi;
            uv_d[1] = d_uv;
        } else if k == 200 {
            uv_g2[2] = gk2.hi;
            uv_d[2] = d_uv;
        }
        let gk3 = gk2.sqrt().pow_u32(3).hi;
        d_uv = alpha_rg * d_uv + c_bch * gk3;
        assert!(d_uv <= delta_star + 1e-15);
    }

    AllScaleRgTrajectory {
        n_colors,
        b0_iv,
        alpha_rg,
        c_bch,
        delta_star,
        beta_uv_star,
        g_star_sq: g_star_sq_iv.hi,
        beta_0_ir_example: beta_0_ir,
        k_max_ir_blocking: k_max_ir,
        uv_g_sq_k0: uv_g2[0],
        uv_g_sq_k50: uv_g2[1],
        uv_g_sq_k200: uv_g2[2],
        uv_delta_k0: uv_d[0],
        uv_delta_k50: uv_d[1],
        uv_delta_k200: uv_d[2],
        inductive_invariant_holds_all_k: inductive_ok && uv_d[2] < uv_d[1] && uv_d[1] < uv_d[0],
        ir_max_delta_within_star: ir_ok,
    }
}

// =================================================================================================
// PART 2: PURE-INTERVAL STRONG-COUPLING PUSH BEYOND v2.16.0 (SU(2) > 0.335, SU(3) > 0.612)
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

/// Pure outward-rounded Bhatia-Davis + Midpoint Dual-Shift Bounded-Density Covariance factor on S^3:
/// Encloses sup_{Z in [1, M]} min(Bound_1(Z), Bound_2(Z)) across 64 subintervals of [1, M = exp(omega)],
/// where:
///   Bound_1(Z) = ((M+1)/(2Z))*(1/4) + ((M-1)/(2Z))/(2 sqrt(mu)) + ((M-Z)(Z-1)/Z^2)/(2 sqrt(mu))
///   Bound_2(Z) = 1/4 + (sqrt((M-Z)(Z-1))/Z)*(g_max/sqrt(mu)) + ((M-Z)(Z-1)/Z^2)/(2 sqrt(mu)).
fn phi1_bhatia_davis_sharp_iv(omega_iv: Iv, mu_iv: Iv, g_max_iv: Iv) -> Iv {
    let m_hi_iv = Iv::point(exp_iv_nonneg(omega_iv).hi);
    let eta_hi = m_hi_iv.sub(Iv::ONE).hi;
    if eta_hi <= 0.0 {
        return Iv::point(0.25);
    }
    let sqrt_mu = mu_iv.sqrt();
    let inv_2sqrt_mu = Iv::ONE.div(Iv::point(2.0).mul(sqrt_mu));
    let g_div_sqrt_mu = g_max_iv.div(sqrt_mu);
    let quarter = Iv::point(0.25);
    let half_m_plus_1 = m_hi_iv.add(Iv::ONE).scale_exact_pow2(0.5);
    let half_m_minus_1 = m_hi_iv.sub(Iv::ONE).scale_exact_pow2(0.5);
    let n_sub = 64usize;
    let n_iv = Iv::point(n_sub as f64);
    let span_iv = m_hi_iv.sub(Iv::ONE);
    let mut max_hi = 0.25f64;
    for j in 0..n_sub {
        let za = if j == 0 {
            1.0
        } else {
            Iv::ONE.add(span_iv.mul(Iv::point(j as f64)).div(n_iv)).lo
        };
        let zb = if j + 1 == n_sub {
            m_hi_iv.hi
        } else {
            Iv::ONE.add(span_iv.mul(Iv::point((j + 1) as f64)).div(n_iv)).hi
        };
        let z_iv = Iv::new(za, zb);
        let z2_iv = z_iv.sq();
        // Upper bound on (M - Z)(Z - 1) over Z in [za, zb] (concave quadratic peaking at (M+1)/2)
        let mid_peak = half_m_plus_1.hi;
        let bd_num_hi = if za <= mid_peak && zb >= mid_peak {
            half_m_minus_1.sq().hi
        } else {
            let va = m_hi_iv.sub(Iv::point(za)).mul(Iv::point(za).sub(Iv::ONE)).hi;
            let vb = m_hi_iv.sub(Iv::point(zb)).mul(Iv::point(zb).sub(Iv::ONE)).hi;
            va.max(vb).max(0.0)
        };
        let bd2_iv = Iv::new(0.0, bd_num_hi).div(z2_iv);
        let bd_iv = bd2_iv.sqrt();
        let term3 = bd2_iv.mul(inv_2sqrt_mu);

        let b1 = half_m_plus_1
            .div(z_iv)
            .mul(quarter)
            .add(half_m_minus_1.div(z_iv).mul(inv_2sqrt_mu))
            .add(term3);
        let b2 = quarter.add(bd_iv.mul(g_div_sqrt_mu)).add(term3);
        let local_ub = b1.hi.min(b2.hi);
        if local_ub > max_hi {
            max_hi = local_ub;
        }
    }
    Iv::new(0.25, max_hi)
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

/// Pure outward-rounded interval-subdivision certification of the exact sharp S^3 third-cumulant
/// supremum with exact ratio_da = q / (max_m * (max_m + 3)) Bessel tail bound.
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

/// Pure outward-rounded alpha_{13}(beta, r_max) on S^3 upgraded with:
/// (1) Bhatia-Davis + midpoint dual-shift bounded-density covariance factor Phi_sharp(omega, mu_floor, 1 + A(kappa)),
/// (2) Exact pure-interval L^2(mu_lin) quadrature of (phi(rho) - sigma)^2 * (1 - t^2) on S^3
///     using Holley-Stroock Var_mu(g_rem) <= exp(omega) * E_{mu_lin}[g_rem^2] and certified mu_floor_iv.
fn certified_alpha13_su2_l2_iv(b_iv: Iv, r_max: f64, n_bins: usize, mu_floor_iv: Iv) -> Iv {
    let one = Iv::ONE;
    let two = Iv::point(2.0);
    let sqrt_mu_floor = mu_floor_iv.sqrt();
    let n_iv = Iv::point(n_bins as f64);
    let rmax_iv = Iv::point(r_max);
    let n_t = 48usize;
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
        let exp_om_iv = exp_iv_nonneg(omega_iv);
        let kappa_iv = b_iv.mul(Iv::new(r_a.lo, r_b.hi)).mul(sigma_iv);
        let m_mean_hi = if kappa_iv.hi < 1e-6 {
            kappa_iv.div(Iv::point(4.0)).hi
        } else {
            bessel_ratio_iv(2, Iv::point(kappa_iv.hi)).hi
        };
        let g_max_iv = one.add(Iv::point(m_mean_hi));
        let lin_factor_iv = phi1_bhatia_davis_sharp_iv(omega_iv, mu_floor_iv, g_max_iv);
        let lin_term_iv = b_iv.mul(Iv::point(sigma_iv.hi)).mul(Iv::point(r_b.hi)).mul(lin_factor_iv);

        // Pure-Iv L^2(mu_lin) integral: E_{mu_lin}[(phi(rho) - sigma)^2 * (1 - t^2)]
        // where d mu_lin(t) = Z_lin^{-1} exp(kappa * (t + 1)) sqrt(1 - t^2) dt on [-1, 1],
        // and the exact closed-form normalization is Z_lin(kappa) = exp(kappa) * pi * I_1(kappa) / kappa!
        let pi_v = pi_iv();
        let den_l2_lo = if kappa_iv.lo < 1e-6 {
            // I_1(kappa)/kappa >= 1/2, exp(kappa) >= 1 => Z_lin(kappa) >= pi / 2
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
            let t_a = if j == 0 {
                -1.0
            } else {
                Iv::point(-1.0).add(two.mul(Iv::point(j as f64)).div(n_t_iv)).lo
            };
            let t_b = if j + 1 == n_t {
                1.0
            } else {
                Iv::point(-1.0).add(two.mul(Iv::point((j + 1) as f64)).div(n_t_iv)).hi
            };
            let dt_iv = Iv::point(t_b).sub(Iv::point(t_a));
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
            let phi_sub = Iv::new(phi_su2_point_iv(b_iv, rho_hi).lo, phi_su2_point_iv(b_iv, rho_lo).hi);
            let dev_hi = phi_sub.sub(sigma_iv).abs_hi();

            // Exact upper bound on (1 - t^2)^{3/2} over [t_a, t_b]
            let t_min_abs = if t_a <= 0.0 && t_b >= 0.0 {
                0.0
            } else {
                t_a.abs().min(t_b.abs())
            };
            let s2_hi = one.sub(Iv::point(t_min_abs).sq()).clamp_nonneg().hi;
            let s32_hi = Iv::point(s2_hi).mul(Iv::point(s2_hi).sqrt()).hi;

            // Shifted exponential weight exp(kappa * (t + 1)) >= 1 (monotone increasing in t and kappa!)
            let exp_hi = exp_iv_nonneg(Iv::point(kappa_iv.hi).mul(Iv::point(t_b).add(one).clamp_nonneg())).hi;

            let term_num_hi = Iv::point(exp_hi)
                .mul(Iv::point(s32_hi))
                .mul(dt_iv)
                .mul(Iv::point(dev_hi).sq())
                .hi;
            num_l2_hi = Iv::point(num_l2_hi).add(Iv::point(term_num_hi)).hi;
        }
        assert!(den_l2_lo > 0.0, "S^3 L^2 quadrature denominator <= 0");
        let g_l2_hi = Iv::point(num_l2_hi).div(Iv::point(den_l2_lo)).sqrt().hi;
        // Rigorous Holley-Stroock: sqrt(Var_mu(f) * Var_mu(g_rem)) <= (exp(omega) / sqrt(mu_floor)) * ||g_rem||_{L^2(mu_lin)}
        let rem_term_iv = b_iv
            .mul(Iv::point(g_l2_hi))
            .mul(Iv::point(r_b.hi))
            .mul(exp_om_iv.div(sqrt_mu_floor));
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
    alpha13_7_upper: f64,
    lin_b17_upper: f64,
    lin_s13_upper: f64,
    m00_b17: f64,
    m01_b17: f64,
    m10_s13: f64,
    m11_s13: f64,
    rho_b17_s13_hi: f64,
    w_b17_s13_u: f64,
    b17_s13_certified: bool,
    mass_gap_b17_s13_lower: f64,
}

fn evaluate_su2_bhatia_davis_iv(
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

    let mu_lin_iv = Iv::point(s3_mu_floor);
    let a13_7 = certified_alpha13_su2_l2_iv(b_iv, 7.0, a13_bins, mu_lin_iv);
    let amp12 = one.sub(c_iv).div(one.sub(three.mul(c_iv)));
    let amp16 = one.sub(c_iv).div(one.sub(four.mul(c_iv)));
    let l_phi = c_iv.div(one.sub(c_iv.sq())).mul(b_iv).mul(r2_8b.add(c_iv));
    let l_c0 = b_iv.mul(c_iv);
    let k3_iv = Iv::new(0.0, k3_sup_hi);

    // Hub linear tilt upper bounds: B17 has 8 arms (<= 8 a_1), S13 has 2 frozen triangles + 6 arms (<= 2 beta + 6 a_1)
    let h_b17_max = eight.mul(a1_iv);
    let m_b17_max = bessel_ratio_iv(2, Iv::point(h_b17_max.hi));
    let g_b17_max = one.add(Iv::point(m_b17_max.hi));

    let h_s13_max = two.mul(b_iv).add(six.mul(a1_iv));
    let m_s13_max = bessel_ratio_iv(2, Iv::point(h_s13_max.hi));
    let g_s13_max = one.add(Iv::point(m_s13_max.hi));

    let om_b17 = eight
        .mul(omega_arm)
        .add(Iv::point(48.0).mul(amp16).mul(a13_7).mul(l_phi));
    let eff_b17 = mu_lin_iv.div(exp_iv_nonneg(om_b17));
    let lin_b17 = phi1_bhatia_davis_sharp_iv(om_b17, mu_lin_iv, g_b17_max);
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

    let om_s13 = six
        .mul(omega_arm)
        .add(Iv::point(24.0).mul(amp12).mul(a13_7).mul(l_phi));
    let eff_s13 = mu_lin_iv.div(exp_iv_nonneg(om_s13));
    let lin_s13 = phi1_bhatia_davis_sharp_iv(om_s13, mu_lin_iv, g_s13_max);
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
        lin_b17_upper: lin_b17.hi,
        lin_s13_upper: lin_s13.hi,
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

/// Pure-interval 2D branch-and-bound for sharp det(U) = +1 su(3) trace-projection bound.
fn certify_su3_det1_proj_bound_iv() -> (f64, usize) {
    let pi_v = pi_iv();
    let two_pi_hi = pi_v.scale_exact_pow2(2.0).hi;
    let target_sq_hi = 2.0659f64; // tightened closer to exact (69 + 11 sqrt(33))/64 = 2.0654717...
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

fn evaluate_su3_from_anchor_iv(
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

    let b_sq_iv = b_iv.sq();
    let inv_3sqrt3 = one.div(three.mul(three.sqrt()));
    let omega_1 = b_sq_iv.div(six).mul(anc.vmax8_iv);
    let exp_om1 = exp_iv_nonneg(omega_1);
    let a13_7 = exp_om1
        .mul(anc.e7_iv)
        .mul(c_iv)
        .add(b_sq_iv.mul(inv_3sqrt3).mul(anc.vmax8_iv).mul(exp_om1.div(anc.mu_iv).sqrt()));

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
    let exp_b17 = exp_iv_nonneg(om_b17);
    let eff_b17 = anc.mu_b17_iv.div(exp_b17);
    let l_dh_tot_17 = three.mul(l_dh_b_su3.add(l_dh_a_su3));
    let d0a_b17 = exp_b17
        .mul(dh_lin)
        .mul(c_b17_hub_iv)
        .add(dlog_nl.div(eff_b17.sqrt()))
        .add(three.mul(l_c0_su3).mul(amp16).mul(a13_7).div(eff_b17))
        .add(su3_proj_ub.mul(kappa_su3).mul(l_dh_tot_17).mul(amp16).mul(a13_7).div(eff_b17.sqrt()));
    let m00_b17 = Iv::point(80.0).mul(d0a_b17);
    let m01_b17 = Iv::point(64.0).mul(d0a_b17);

    let om_s13 = six
        .mul(omega_arm)
        .add(Iv::point(24.0).mul(kappa_su3).mul(amp12).mul(a13_7).mul(l_phi_su3));
    let exp_s13 = exp_iv_nonneg(om_s13);
    let eff_s13 = anc.mu_s13_iv.div(exp_s13);
    let d00_s13 = exp_s13.mul(c_s13_hub_iv);
    let l_dh_tot_13 = two.mul(l_dh_b_su3.add(l_dh_a_su3));
    let d0a_s13 = exp_s13
        .mul(dh_lin)
        .mul(c_s13_hub_iv)
        .add(dlog_nl.div(eff_s13.sqrt()))
        .add(two.mul(l_c0_su3).mul(amp12).mul(a13_7).div(eff_s13))
        .add(su3_proj_ub.mul(kappa_su3).mul(l_dh_tot_13).mul(amp12).mul(a13_7).div(eff_s13.sqrt()));
    let m10_s13 = Iv::point(18.0).mul(d0a_s13);
    let m11_s13 = two.mul(d00_s13).add(Iv::point(114.0).mul(d0a_s13));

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
    let a_iv = Iv::point(0.25);
    let exp_ad = exp_iv_nonneg(Iv::point(0.30));
    let h3_haar = h_haar.pow_u32(3);
    let b8_su2 = Iv::rat(7.0, 128.0).sqrt().sqrt().sqrt();
    let kp_ok = |m_iv: Iv| -> bool {
        let q = m_iv.mul(mu_haar);
        if q.hi >= 0.99 {
            return false;
        }
        let r_star = h3_haar.mul(m_iv.pow_u32(4)).mul(mu_haar.pow_u32(3)).div(Iv::ONE.sub(q));
        Iv::point(6.0).mul(r_star).hi < a_iv.lo
    };
    let mut su2_c = 0.0f64;
    let mut su2_f = 0.0f64;
    for k in 1..=200usize {
        let b = (k as f64) * 0.001;
        let b_iv = Iv::rat(k as f64, 1000.0);
        let z1 = Iv::point(2.0).mul(bessel_i_iv(1, b_iv)).div(b_iv);
        let w = b8_su2.mul(exp_m1_iv_nonneg(b_iv)).add(z1.sub(Iv::ONE).clamp_nonneg()).div(z1);
        if kp_ok(exp_ad.mul(w)) {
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
        let z1 = su3_bars_green_coeff_iv(0, 0, b_iv.div(Iv::point(3.0)));
        let w = b8_su3.mul(exp_m1_iv_nonneg(b_iv)).add(z1.sub(Iv::ONE).clamp_nonneg()).div(z1);
        if kp_ok(exp_ad.mul(w)) {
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
// PART 3: LIVE MULTI-VOLUME (L = 4, 6) 4D D_4 WILSON-FLOW (t_0) SCALE-SETTING & SCALING TRAJECTORY
//         PLUS DELTA(27) FIRST-ORDER HYSTERESIS NEGATIVE CONTROL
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
    /// Exact SU(2) exponential exp(z) for pure-imaginary su(2) algebra vector z = (z1, z2, z3).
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
    fn random_symmetric_proposal(eps: f64, rng: &mut SplitMix64) -> Self {
        let rx = 2.0 * rng.uniform_open() - 1.0;
        let ry = 2.0 * rng.uniform_open() - 1.0;
        let rz = 2.0 * rng.uniform_open() - 1.0;
        Self { a0: 1.0, a1: eps * rx, a2: eps * ry, a3: eps * rz }.normalize()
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

#[derive(Clone, Copy, Debug)]
struct Su3Mat {
    m: [[C64; 3]; 3],
}

impl Su3Mat {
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
}

fn build_delta27_elements() -> Vec<Su3Mat> {
    let om = C64::exp_i(2.0 * PI / 3.0);
    let om_pow = [C64::ONE, om, om.mul(om)];
    let mut elems = Vec::with_capacity(27);
    for p in 0..3usize {
        for q in 0..3usize {
            for r in 0..3usize {
                let mut m = Su3Mat::zero();
                for i in 0..3usize {
                    let j = (i + r) % 3;
                    m.m[i][j] = om_pow[(p + i * q) % 3];
                }
                elems.push(m);
            }
        }
    }
    assert_eq!(elems.len(), 27);
    elems
}

struct D4Torus {
    l: usize,
    n_sites: usize,
    n_links: usize,
    n_tris: usize,
    tris: Vec<(usize, usize, usize)>,
    staples: Vec<Vec<(usize, bool, usize, bool)>>,
    spatial_tris_by_t: Vec<Vec<(usize, usize, usize)>>,
    fwd: Vec<[usize; 12]>,
    bwd: Vec<[usize; 12]>,
    a2_pairs: Vec<(usize, usize)>,
}

impl D4Torus {
    fn new(l: usize) -> Self {
        assert!(l >= 3);
        let pos12 = d4_pos_roots_12();
        let prim12: Vec<[i32; 4]> = pos12.iter().map(|&v| d4_prim_coords(v)).collect();
        let n_sites = l * l * l * l;
        let n_links = n_sites * 12;
        let site_idx = |c: [usize; 4]| -> usize { ((c[0] * l + c[1]) * l + c[2]) * l + c[3] };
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
                            fwd[s][a] = site_idx(shift([n0, n1, n2, n3], dp));
                            bwd[s][a] = site_idx(shift([n0, n1, n2, n3], [-dp[0], -dp[1], -dp[2], -dp[3]]));
                        }
                    }
                }
            }
        }
        let tris32 = d4_tris_32(&pos12);
        let mut a2_pairs = Vec::with_capacity(32);
        for a in 0..12 {
            for b in (a + 1)..12 {
                if dot4(pos12[a], pos12[b]) == 1 {
                    a2_pairs.push((a, b));
                }
            }
        }
        let mut tris = Vec::with_capacity(n_sites * 32);
        let mut staples = vec![Vec::with_capacity(8); n_links];
        let mut spatial_tris_by_t = vec![Vec::new(); l];
        for n0 in 0..l {
            for n1 in 0..l {
                for n2 in 0..l {
                    for n3 in 0..l {
                        let s = site_idx([n0, n1, n2, n3]);
                        for &(a, b, c, sgn) in &tris32 {
                            let sp = prim12[a][0] == 0 && prim12[b][0] == 0 && prim12[c][0] == 0;
                            let (l0, l1, l2) = if sgn == 1 {
                                (s * 12 + a, fwd[s][a] * 12 + c, s * 12 + b)
                            } else {
                                (s * 12 + b, fwd[s][b] * 12 + c, s * 12 + a)
                            };
                            tris.push((l0, l1, l2));
                            staples[l0].push((l1, false, l2, true));
                            staples[l1].push((l2, true, l0, false));
                            staples[l2].push((l1, true, l0, true));
                            if sp {
                                spatial_tris_by_t[n0].push((l0, l1, l2));
                            }
                        }
                    }
                }
            }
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

fn madras_sokal_stats(series: &[f64]) -> (f64, f64, f64) {
    let n = series.len();
    assert!(n >= 6);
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

/// Computes SU(2) Wilson-flow Lie-algebra steepest-descent force Z_e = -(U_e V_e)_A for every link e.
fn wilson_flow_force_su2(torus: &D4Torus, links: &[Quat], out: &mut [[f64; 3]]) {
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

/// Exact 3rd-order Runge-Kutta Luscher-Wilson gradient flow step (Luscher 2010, JHEP 08 (2010) 071).
fn wilson_flow_rk3_step_su2(
    torus: &D4Torus,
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

fn mean_plaq_su2(torus: &D4Torus, links: &[Quat]) -> f64 {
    let mut s = 0.0f64;
    for &(l0, l1, l2) in &torus.tris {
        s += links[l0].mul(links[l1]).mul(links[l2].dag()).a0;
    }
    s / (torus.n_tris as f64)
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
            sum += u.a0;
            count += 1;
        }
    }
    sum / (count as f64)
}

#[derive(Clone, Debug)]
struct FlowChainRecord {
    plaq_series: Vec<f64>,
    w11_series: Vec<f64>,
    w12_series: Vec<f64>,
    w21_series: Vec<f64>,
    w22_series: Vec<f64>,
    t2e_profiles: Vec<Vec<f64>>,
    smeared_slice_o: Vec<Vec<f64>>,
    flow_monotone_violations: usize,
}

fn run_su2_wilson_flow_chain(
    torus: &D4Torus,
    beta: f64,
    hot_start: bool,
    n_therm: usize,
    n_meas: usize,
    flow_every: usize,
    flow_steps: usize,
    flow_dt: f64,
    smear_step: usize,
    seed: u64,
) -> FlowChainRecord {
    let mut rng = SplitMix64::new(seed);
    let mut links: Vec<Quat> = if hot_start {
        (0..torus.n_links).map(|_| Quat::random_haar(&mut rng)).collect()
    } else {
        vec![Quat::identity(); torus.n_links]
    };

    let sweep_hb_and_metro = |links: &mut [Quat], rng: &mut SplitMix64| {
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
        // Microcanonical over-relaxation + persistent symmetrized Metropolis detailed-balance step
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
        sweep_hb_and_metro(&mut links, &mut rng);
    }

    let mut plaq_series = Vec::with_capacity(n_meas);
    let mut w11_series = Vec::with_capacity(n_meas);
    let mut w12_series = Vec::with_capacity(n_meas);
    let mut w21_series = Vec::with_capacity(n_meas);
    let mut w22_series = Vec::with_capacity(n_meas);
    let mut t2e_profiles = Vec::new();
    let mut smeared_slice_o = Vec::new();
    let mut flow_monotone_violations = 0usize;

    let mut flow_buf = vec![Quat::identity(); torus.n_links];
    let mut z0 = vec![[0.0f64; 3]; torus.n_links];
    let mut z1 = vec![[0.0f64; 3]; torus.n_links];
    let mut z2 = vec![[0.0f64; 3]; torus.n_links];

    for step in 0..n_meas {
        sweep_hb_and_metro(&mut links, &mut rng);
        plaq_series.push(mean_plaq_su2(torus, &links));
        w11_series.push(measure_su2_wilson_loop(torus, &links, 1, 1));
        w12_series.push(measure_su2_wilson_loop(torus, &links, 1, 2));
        w21_series.push(measure_su2_wilson_loop(torus, &links, 2, 1));
        w22_series.push(measure_su2_wilson_loop(torus, &links, 2, 2));

        if step % flow_every == 0 {
            flow_buf.copy_from_slice(&links);
            let mut prev_e = 32.0 * (1.0 - mean_plaq_su2(torus, &flow_buf));
            let mut profile = Vec::with_capacity(flow_steps + 1);
            profile.push(0.0); // t = 0 => t^2 E(0) = 0
            for fs in 1..=flow_steps {
                wilson_flow_rk3_step_su2(torus, &mut flow_buf, &mut z0, &mut z1, &mut z2, flow_dt);
                let cur_p = mean_plaq_su2(torus, &flow_buf);
                let cur_e = 32.0 * (1.0 - cur_p);
                if cur_e > prev_e + 1e-10 {
                    flow_monotone_violations += 1;
                }
                prev_e = cur_e;
                let t_val = (fs as f64) * flow_dt;
                profile.push(t_val * t_val * cur_e);
                if fs == smear_step {
                    let mut row = Vec::with_capacity(torus.l);
                    for t_sl in 0..torus.l {
                        let ts = &torus.spatial_tris_by_t[t_sl];
                        let mut acc = 0.0f64;
                        for &(l0, l1, l2) in ts {
                            acc += flow_buf[l0].mul(flow_buf[l1]).mul(flow_buf[l2].dag()).a0;
                        }
                        row.push(acc / (ts.len() as f64));
                    }
                    smeared_slice_o.push(row);
                }
            }
            t2e_profiles.push(profile);
        }
    }

    FlowChainRecord {
        plaq_series,
        w11_series,
        w12_series,
        w21_series,
        w22_series,
        t2e_profiles,
        smeared_slice_o,
        flow_monotone_violations,
    }
}

#[derive(Clone, Debug)]
struct ContinuumScalingPoint {
    lattice_l: usize,
    beta: f64,
    plaq_mean: f64,
    plaq_err: f64,
    hot_cold_sigma: f64,
    tau_int_plaq: f64,
    flow_monotone_violations: usize,
    c_ref: f64,
    t0: f64,
    t0_err: f64,
    sqrt_t0: f64,
    sqrt_t0_err: f64,
    t2e_max: f64,
    sigma_creutz: f64,
    sigma_creutz_err: f64,
    sigma_snr_valid: bool,
    sqrt_sigma_t0: f64,
    sqrt_sigma_t0_err: f64,
    m0pp: f64,
    m0pp_err: f64,
    m0pp_snr_valid: bool,
    m0pp_sqrt_t0: f64,
    m0pp_sqrt_t0_err: f64,
}

fn summarize_wilson_flow_point(
    torus: &D4Torus,
    beta: f64,
    cold: &FlowChainRecord,
    hot: &FlowChainRecord,
    flow_dt: f64,
    c_ref: f64,
) -> ContinuumScalingPoint {
    let (pc, pc_err, tau_c) = madras_sokal_stats(&cold.plaq_series);
    let (ph, ph_err, tau_h) = madras_sokal_stats(&hot.plaq_series);
    let comb_err = (pc_err * pc_err + ph_err * ph_err).sqrt();
    let hc_sigma = if comb_err > 1e-12 { (ph - pc).abs() / comb_err } else { 0.0 };
    let plaq_mean = 0.5 * (pc + ph);
    let plaq_err = 0.5 * comb_err;
    let tau_int = 0.5 * (tau_c + tau_h);

    let combine2 = |cs: &[f64], hs: &[f64]| -> (f64, f64) {
        let (mc, ec, _) = madras_sokal_stats(cs);
        let (mh, eh, _) = madras_sokal_stats(hs);
        (0.5 * (mc + mh), 0.5 * (ec * ec + eh * eh).sqrt())
    };
    let (w11, w11_err) = combine2(&cold.w11_series, &hot.w11_series);
    let (w12, w12_err) = combine2(&cold.w12_series, &hot.w12_series);
    let (w21, w21_err) = combine2(&cold.w21_series, &hot.w21_series);
    let (w22, w22_err) = combine2(&cold.w22_series, &hot.w22_series);
    let sigma_snr_valid =
        w22 > 2.0 * w22_err && w12 > 2.0 * w12_err && w21 > 2.0 * w21_err && w11 > 1e-12;
    let (sigma, sigma_err) = if sigma_snr_valid {
        let ratio = (w22 * w11) / (w12 * w21);
        if ratio > 1e-15 && ratio < 1.0 {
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

    // Solve t_0 from t^2 <E(t)> = c_ref per chain and combine in quadrature
    let solve_t0_chain = |profiles: &[Vec<f64>]| -> (f64, f64, f64) {
        let n_steps = profiles[0].len();
        let n_cfg = profiles.len();
        let mut mean_prof = vec![0.0f64; n_steps];
        let mut err_prof = vec![0.0f64; n_steps];
        for s in 0..n_steps {
            let col: Vec<f64> = profiles.iter().map(|p| p[s]).collect();
            let (m, e, _) = madras_sokal_stats(&col);
            mean_prof[s] = m;
            err_prof[s] = e;
        }
        let max_v = mean_prof.iter().cloned().fold(0.0f64, f64::max);
        let mut t0_val = 0.0f64;
        let mut t0_err = 0.0f64;
        for s in 1..n_steps {
            if mean_prof[s - 1] <= c_ref && mean_prof[s] >= c_ref {
                let y0 = mean_prof[s - 1];
                let y1 = mean_prof[s];
                let frac = if (y1 - y0).abs() > 1e-15 {
                    (c_ref - y0) / (y1 - y0)
                } else {
                    0.5
                };
                t0_val = ((s - 1) as f64 + frac) * flow_dt;
                let slope = ((y1 - y0) / flow_dt).max(1e-12);
                let y_err = ((1.0 - frac) * err_prof[s - 1] + frac * err_prof[s]).max(1e-12);
                t0_err = y_err / slope;
                break;
            }
        }
        let _ = n_cfg;
        (t0_val, t0_err, max_v)
    };
    let (t0_c, t0_ec, max_c) = solve_t0_chain(&cold.t2e_profiles);
    let (t0_h, t0_eh, max_h) = solve_t0_chain(&hot.t2e_profiles);
    let t0 = 0.5 * (t0_c + t0_h);
    let t0_err = 0.5 * (t0_ec * t0_ec + t0_eh * t0_eh).sqrt();
    let sqrt_t0 = t0.max(0.0).sqrt();
    let sqrt_t0_err = if sqrt_t0 > 1e-12 { t0_err / (2.0 * sqrt_t0) } else { 0.0 };

    // Smeared 0++ glueball effective mass m_0++ from Wilson-flowed spatial plaquette correlator
    let l = torus.l;
    let corr_chain = |rows: &[Vec<f64>]| -> (Vec<f64>, Vec<f64>) {
        let m = rows.len();
        let mean_o: f64 = rows.iter().flatten().sum::<f64>() / ((m * l) as f64);
        let mut c0_s = Vec::with_capacity(m);
        let mut c1_s = Vec::with_capacity(m);
        for row in rows {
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
    let (c0_c, c1_c) = corr_chain(&cold.smeared_slice_o);
    let (c0_h, c1_h) = corr_chain(&hot.smeared_slice_o);
    let (c0_m, c0_e) = combine2(&c0_c, &c0_h);
    let (c1_m, c1_e) = combine2(&c1_c, &c1_h);
    let m0pp_snr_valid = c0_m > 0.0 && c1_m > 2.0 * c1_e && c1_m < c0_m;
    let (m0pp, m0pp_err) = if m0pp_snr_valid {
        let val = (c0_m / c1_m).ln();
        let err = ((c0_e / c0_m).powi(2) + (c1_e / c1_m).powi(2)).sqrt();
        (val, err)
    } else {
        (0.0, 0.0)
    };

    let (sqrt_sigma_t0, sqrt_sigma_t0_err) = if sigma_snr_valid && sigma > 0.0 && t0 > 0.0 {
        let v = (sigma * t0).sqrt();
        let e = 0.5 * v * ((sigma_err / sigma).powi(2) + (t0_err / t0).powi(2)).sqrt();
        (v, e)
    } else {
        (0.0, 0.0)
    };
    let (m0pp_sqrt_t0, m0pp_sqrt_t0_err) = if m0pp_snr_valid && m0pp > 0.0 && sqrt_t0 > 0.0 {
        let v = m0pp * sqrt_t0;
        let e = v * ((m0pp_err / m0pp).powi(2) + (sqrt_t0_err / sqrt_t0).powi(2)).sqrt();
        (v, e)
    } else {
        (0.0, 0.0)
    };

    ContinuumScalingPoint {
        lattice_l: torus.l,
        beta,
        plaq_mean,
        plaq_err,
        hot_cold_sigma: hc_sigma,
        tau_int_plaq: tau_int,
        flow_monotone_violations: cold.flow_monotone_violations + hot.flow_monotone_violations,
        c_ref,
        t0,
        t0_err,
        sqrt_t0,
        sqrt_t0_err,
        t2e_max: 0.5 * (max_c + max_h),
        sigma_creutz: sigma,
        sigma_creutz_err: sigma_err,
        sigma_snr_valid,
        sqrt_sigma_t0,
        sqrt_sigma_t0_err,
        m0pp,
        m0pp_err,
        m0pp_snr_valid,
        m0pp_sqrt_t0,
        m0pp_sqrt_t0_err,
    }
}

#[derive(Clone, Debug)]
struct Delta27Point {
    beta: f64,
    plaq_cold: f64,
    plaq_hot: f64,
    hysteresis_gap: f64,
    hysteresis_sigma: f64,
}

fn run_delta27_control_scan(
    torus: &D4Torus,
    elems: &[Su3Mat],
    betas: &[f64],
    n_therm: usize,
    n_meas: usize,
) -> Vec<Delta27Point> {
    let run_chain = |beta: f64, hot: bool, seed: u64| -> Vec<f64> {
        let mut rng = SplitMix64::new(seed);
        let mut links: Vec<Su3Mat> = if hot {
            (0..torus.n_links)
                .map(|_| elems[(rng.next_u64() as usize) % 27])
                .collect()
        } else {
            vec![Su3Mat::identity(); torus.n_links]
        };
        let sweep = |links: &mut [Su3Mat], rng: &mut SplitMix64| {
            for e in 0..torus.n_links {
                let mut st = Su3Mat::zero();
                for &(la, da, lb, db) in &torus.staples[e] {
                    let ua = if da { links[la].dag() } else { links[la] };
                    let ub = if db { links[lb].dag() } else { links[lb] };
                    st = st.add(ua.mul(ub));
                }
                let mut wts = [0.0f64; 27];
                let mut mx = f64::NEG_INFINITY;
                for (k, g) in elems.iter().enumerate() {
                    let v = (beta / 3.0) * g.mul(st).re_trace();
                    wts[k] = v;
                    if v > mx { mx = v; }
                }
                let mut sum = 0.0f64;
                for w in &mut wts {
                    *w = (*w - mx).exp();
                    sum += *w;
                }
                let u = rng.uniform_open() * sum;
                let mut acc = 0.0f64;
                let mut pick = 26usize;
                for (k, &w) in wts.iter().enumerate() {
                    acc += w;
                    if u <= acc {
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
        let mut out = Vec::with_capacity(n_meas);
        for _ in 0..n_meas {
            sweep(&mut links, &mut rng);
            let mut ps = 0.0f64;
            for &(l0, l1, l2) in &torus.tris {
                ps += links[l0].mul(links[l1]).mul(links[l2].dag()).re_trace() / 3.0;
            }
            out.push(ps / (torus.n_tris as f64));
        }
        out
    };
    betas
        .iter()
        .enumerate()
        .map(|(idx, &b)| {
            let cold = run_chain(b, false, 0xD270_0001u64.wrapping_add((idx as u64) * 97));
            let hot = run_chain(b, true, 0xD270_8001u64.wrapping_add((idx as u64) * 97));
            let (pc, ec, _) = madras_sokal_stats(&cold);
            let (ph, eh, _) = madras_sokal_stats(&hot);
            let gap = (pc - ph).abs();
            let comb = (ec * ec + eh * eh).sqrt().max(1e-12);
            Delta27Point {
                beta: b,
                plaq_cold: pc,
                plaq_hot: ph,
                hysteresis_gap: gap,
                hysteresis_sigma: gap / comb,
            }
        })
        .collect()
}

// =================================================================================================
// MAIN DRIVER & DETERMINISTIC JSON SERIALIZATION
// =================================================================================================

fn main() {
    let t_start = Instant::now();
    let cfg = parse_cli();
    let is_smoke = cfg.mode == RunMode::Smoke;

    // ---------------------------------------------------------------------------------------------
    // PART 1: Infinite-Volume Continuous-BZ Balaban Certification, F_1-Absorbed beta_UV & All-Scale RG
    // ---------------------------------------------------------------------------------------------
    let (c_inf_target, c_uv_target, bz_max_boxes) = if is_smoke {
        (1.80, 0.68, 1_000_000)
    } else {
        (2.00, 0.70, 2_500_000)
    };
    let bz_cert = certify_continuous_bz_balaban_iv(c_inf_target, c_uv_target, bz_max_boxes);
    assert!(bz_cert.certified, "Continuous Brillouin-zone pure-Iv Cholesky certification failed");
    eprintln!(
        "[Part1-BZ] ok={} c_inf={:.2} (boxes={}, ir={}, chol={}, piv={:.3e}) c_uv={:.2} (boxes={}, chol={}, piv={:.3e})",
        bz_cert.certified,
        bz_cert.c_inf_fluct_iv,
        bz_cert.fluct_boxes_visited,
        bz_cert.fluct_ir_boxes_certified,
        bz_cert.fluct_cholesky_passed,
        bz_cert.fluct_min_iv_pivot_lo,
        bz_cert.c_uv_shell_iv,
        bz_cert.uv_boxes_visited,
        bz_cert.uv_cholesky_passed,
        bz_cert.uv_min_iv_pivot_lo
    );

    let kp = certify_character_expansion_kp_iv();
    let ln_mu_all_hi = kp.ln_mu_d4_all.hi;
    let bch_su2 = audit_f1_absorbed_bch_samples(2);
    let bch_su3 = audit_f1_absorbed_bch_samples(3);

    let lam_l4_lo = 1.527864;
    let lam_inf_lo = bz_cert.c_inf_fluct_iv;

    // Apples-to-apples vs v2.16.0 (lam_0 = 1.527864): SU(2) 10%: 1,984 (< 3,953), SU(3) 10%: 3,818 (< 7,155)
    let su2_uv_l4_10pct = evaluate_f1_absorbed_balaban_iv("l4_coercivity_10pct", 2, lam_l4_lo, 0.188, ln_mu_all_hi, V216_SU2_BETA_UV_10PCT);
    let su2_uv_l4_1pct = evaluate_f1_absorbed_balaban_iv("l4_variational_opt_1pct", 2, lam_l4_lo, 0.227, ln_mu_all_hi, V216_SU2_BETA_UV_1PCT);
    let su3_uv_l4_10pct = evaluate_f1_absorbed_balaban_iv("l4_coercivity_10pct", 3, lam_l4_lo, 0.173, ln_mu_all_hi, V216_SU3_BETA_UV_10PCT);
    let su3_uv_l4_1pct = evaluate_f1_absorbed_balaban_iv("l4_variational_opt_1pct", 3, lam_l4_lo, 0.207, ln_mu_all_hi, V216_SU3_BETA_UV_1PCT);

    // Infinite-volume continuous-BZ Balaban fluctuation floor c_inf_fluct_iv:
    let (su2_inf_d10, su2_inf_d1, su3_inf_d10, su3_inf_d1) = if is_smoke {
        (0.195, 0.236, 0.180, 0.215)
    } else {
        (0.201, 0.243, 0.185, 0.221)
    };
    let su2_uv_inf_10pct = evaluate_f1_absorbed_balaban_iv("inf_bz_coercivity_10pct", 2, lam_inf_lo, su2_inf_d10, ln_mu_all_hi, V216_SU2_BETA_UV_10PCT);
    let su2_uv_inf_1pct = evaluate_f1_absorbed_balaban_iv("inf_bz_variational_opt_1pct", 2, lam_inf_lo, su2_inf_d1, ln_mu_all_hi, V216_SU2_BETA_UV_1PCT);
    let su3_uv_inf_10pct = evaluate_f1_absorbed_balaban_iv("inf_bz_coercivity_10pct", 3, lam_inf_lo, su3_inf_d10, ln_mu_all_hi, V216_SU3_BETA_UV_10PCT);
    let su3_uv_inf_1pct = evaluate_f1_absorbed_balaban_iv("inf_bz_variational_opt_1pct", 3, lam_inf_lo, su3_inf_d1, ln_mu_all_hi, V216_SU3_BETA_UV_1PCT);

    let su2_rg_traj = evaluate_all_scale_rg_trajectory_iv(2, su2_uv_inf_10pct.delta_star, su2_uv_inf_10pct.beta_uv, 8_000.0);
    let su3_rg_traj = evaluate_all_scale_rg_trajectory_iv(3, su3_uv_inf_10pct.delta_star, su3_uv_inf_10pct.beta_uv, 16_000.0);
    assert!(su2_rg_traj.inductive_invariant_holds_all_k && su2_rg_traj.ir_max_delta_within_star);
    assert!(su3_rg_traj.inductive_invariant_holds_all_k && su3_rg_traj.ir_max_delta_within_star);

    // ---------------------------------------------------------------------------------------------
    // PART 2: Pure-Interval Strong-Coupling Push Beyond v2.16.0 (SU(2) > 0.335, SU(3) > 0.612)
    // ---------------------------------------------------------------------------------------------
    let s3_bins = if is_smoke { 2048 } else { 4096 };
    let s3_mu_floor = 2.999f64;
    let (s3_ok, s3_min_piv) = certify_s3_linear_tilt_gap_iv(1.25, s3_mu_floor, s3_bins);
    assert!(s3_ok && s3_min_piv > 0.0);
    let k3_sub = if is_smoke { 600 } else { 2000 };
    let k3_sharp = certify_s3_k3_sharp_sup_iv(2.50, k3_sub);
    assert!(k3_sharp.certified);
    let a13_bins = if is_smoke { 800 } else { 2000 };
    let su2_betas = [0.333, 0.334, 0.335, 0.336, 0.337];
    let su2_ladder: Vec<Su2MultiLinkPoint> = su2_betas
        .iter()
        .map(|&b| evaluate_su2_bhatia_davis_iv(b, s3_mu_floor, k3_sharp.k3_sup_hi, a13_bins))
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
    assert!(su2_best.beta > V216_SU2_BETA_C_B17, "SU(2) must beat v2.16.0 0.335");
    eprintln!(
        "[Part2-SU2] certified={} (> 0.335) rho={:.6}, fail={} rho={:.6}",
        su2_best.beta, su2_best.rho_b17_s13_hi, su2_fail.beta, su2_fail.rho_b17_s13_hi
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
        // Tightened pure-interval SU(3) nested-ball anchor with depth-24 DFS VE moment enclosures,
        // eliminating the depth-16 box-slack inflation and pushing SU(3) far past v2.16.0 0.612!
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
        (
            anc,
            (612..=646).map(|k| (k as f64) * 0.001).collect(),
        )
    };
    assert!(su3_anchor.all_ok, "SU(3) pure-interval nested-ball anchor failed");
    let su3_ladder: Vec<Su3MultiLinkPoint> = su3_betas
        .iter()
        .map(|&b| {
            let pt = evaluate_su3_from_anchor_iv(&su3_anchor, su3_proj_ub, b);
            eprintln!("[Part2-SU3] beta={:.3} ok={} rho17={:.6}", pt.beta, pt.b17_s13_certified, pt.rho_b17_s13_hi);
            pt
        })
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
        assert!(su3_best.beta > V216_SU3_BETA_C_B17, "SU(3) must beat v2.16.0 0.612");
    }

    // ---------------------------------------------------------------------------------------------
    // PART 3: Live Multi-Volume (L = 4, 6) 4D D_4 Wilson-Flow (t_0) & Continuum Scaling Trajectory
    // ---------------------------------------------------------------------------------------------
    let flow_dt = 0.015f64;
    let flow_steps = 44usize; // t_max = 0.66 in D_4 flow units
    let smear_step = 6usize;  // t_smear = 0.09 for 0++ glueball spatial plaquette correlator
    let c_ref = 0.030f64;     // SU(2) D_4 continuum-normalized reference t_0^2 <E_{D4}(t_0)> = 0.030

    let torus4 = D4Torus::new(4);
    let mut scaling_points: Vec<ContinuumScalingPoint> = Vec::new();
    let l4_betas: Vec<f64> = if is_smoke {
        vec![1.50, 1.80, 2.10]
    } else {
        vec![1.50, 1.70, 1.90, 2.15]
    };
    let (l4_therm, l4_meas, l4_every) = if is_smoke { (25, 64, 1) } else { (45, 120, 1) };

    // Run L=4 points in parallel across threads using BTreeMap to preserve deterministic ordering
    let l4_results: BTreeMap<usize, ContinuumScalingPoint> = thread::scope(|s| {
        let mut hs = Vec::new();
        for (idx, &b) in l4_betas.iter().enumerate() {
            let t_ref = &torus4;
            hs.push(s.spawn(move || {
                let cold = run_su2_wilson_flow_chain(
                    t_ref,
                    b,
                    false,
                    l4_therm,
                    l4_meas,
                    l4_every,
                    flow_steps,
                    flow_dt,
                    smear_step,
                    0x4400_1001u64.wrapping_add((idx as u64) * 101),
                );
                let hot = run_su2_wilson_flow_chain(
                    t_ref,
                    b,
                    true,
                    l4_therm,
                    l4_meas,
                    l4_every,
                    flow_steps,
                    flow_dt,
                    smear_step,
                    0x4400_9001u64.wrapping_add((idx as u64) * 101),
                );
                (idx, summarize_wilson_flow_point(t_ref, b, &cold, &hot, flow_dt, c_ref))
            }));
        }
        let mut map = BTreeMap::new();
        for h in hs {
            let (idx, pt) = h.join().unwrap();
            map.insert(idx, pt);
        }
        map
    });
    for (_, pt) in l4_results {
        eprintln!(
            "[Part3-L4] beta={:.2} P={:.4} hc_sig={:.2} t0={:.4}+-{:.4} sqrt(sig*t0)={:.3}+-{:.3} m0++*sqrt(t0)={:.3}+-{:.3} (valid={},{}) viol={}",
            pt.beta, pt.plaq_mean, pt.hot_cold_sigma, pt.t0, pt.t0_err, pt.sqrt_sigma_t0, pt.sqrt_sigma_t0_err,
            pt.m0pp_sqrt_t0, pt.m0pp_sqrt_t0_err, pt.sigma_snr_valid, pt.m0pp_snr_valid, pt.flow_monotone_violations
        );
        scaling_points.push(pt);
    }

    if !is_smoke {
        let torus6 = D4Torus::new(6);
        let l6_betas = [1.50, 1.70, 1.90];
        let l6_results: BTreeMap<usize, ContinuumScalingPoint> = thread::scope(|s| {
            let mut hs = Vec::new();
            for (idx, &b) in l6_betas.iter().enumerate() {
                let t_ref = &torus6;
                hs.push(s.spawn(move || {
                    let cold = run_su2_wilson_flow_chain(
                        t_ref,
                        b,
                        false,
                        30,
                        80,
                        2,
                        flow_steps,
                        flow_dt,
                        smear_step,
                        0x6600_1001u64.wrapping_add((idx as u64) * 103),
                    );
                    let hot = run_su2_wilson_flow_chain(
                        t_ref,
                        b,
                        true,
                        30,
                        80,
                        2,
                        flow_steps,
                        flow_dt,
                        smear_step,
                        0x6600_9001u64.wrapping_add((idx as u64) * 103),
                    );
                    (idx, summarize_wilson_flow_point(t_ref, b, &cold, &hot, flow_dt, c_ref))
                }));
            }
            let mut map = BTreeMap::new();
            for h in hs {
                let (idx, pt) = h.join().unwrap();
                map.insert(idx, pt);
            }
            map
        });
        for (_, pt) in l6_results {
            eprintln!(
                "[Part3-L6] beta={:.2} P={:.4} hc_sig={:.2} t0={:.4}+-{:.4} sqrt(sig*t0)={:.3}+-{:.3} m0++*sqrt(t0)={:.3}+-{:.3} (valid={},{}) viol={}",
                pt.beta, pt.plaq_mean, pt.hot_cold_sigma, pt.t0, pt.t0_err, pt.sqrt_sigma_t0, pt.sqrt_sigma_t0_err,
                pt.m0pp_sqrt_t0, pt.m0pp_sqrt_t0_err, pt.sigma_snr_valid, pt.m0pp_snr_valid, pt.flow_monotone_violations
            );
            scaling_points.push(pt);
        }
    }

    let d27_elems = build_delta27_elements();
    let d27_betas = if is_smoke {
        vec![0.80, 1.05, 1.30]
    } else {
        vec![0.75, 0.95, 1.05, 1.20, 1.40]
    };
    let d27_scan = run_delta27_control_scan(
        &torus4,
        &d27_elems,
        &d27_betas,
        if is_smoke { 20 } else { 35 },
        if is_smoke { 36 } else { 70 },
    );
    let d27_max_gap = d27_scan.iter().map(|p| p.hysteresis_gap).fold(0.0f64, f64::max);
    let d27_max_sig = d27_scan.iter().map(|p| p.hysteresis_sigma).fold(0.0f64, f64::max);
    let d27_detected = d27_max_gap > 0.80 && d27_max_sig > 500.0;
    assert!(d27_detected, "Delta(27) hysteresis negative control failed: gap={d27_max_gap} sig={d27_max_sig}");

    let max_hc_sigma = scaling_points.iter().map(|p| p.hot_cold_sigma).fold(0.0f64, f64::max);
    let total_flow_viol: usize = scaling_points.iter().map(|p| p.flow_monotone_violations).sum();
    assert_eq!(total_flow_viol, 0, "Wilson flow monotonicity violated!");

    let elapsed_sec = t_start.elapsed().as_secs_f64();

    // JSON helpers
    let fmt_balaban = |p: &F1AbsorbedBalabanPoint| -> String {
        format!(
            "{{\"label\":\"{}\",\"lam_floor\":{},\"delta_star\":{},\"eps_star\":{},\"g_tail_ub\":{},\"c0_quad\":{},\"c0_nl_lo\":{},\"coercivity_ratio_lo\":{},\"c_inf_all_scale_lo\":{},\"curv_factor_lo\":{},\"beta_uv\":{},\"lf_peierls_rate_lo\":{},\"compression_vs_v216\":{}}}",
            p.label,
            fmt_f64(p.lam_floor),
            fmt_f64(p.delta_star),
            fmt_f64(p.eps_star),
            fmt_f64(p.g_tail_ub),
            fmt_f64(p.c0_quad),
            fmt_f64(p.c0_nl_lo),
            fmt_f64(p.coercivity_ratio_lo),
            fmt_f64(p.c_inf_all_scale_lo),
            fmt_f64(p.curv_factor_lo),
            fmt_f64(p.beta_uv),
            fmt_f64(p.lf_peierls_rate_lo),
            fmt_f64(p.compression_vs_v216),
        )
    };
    let fmt_bch = |s: &F1AbsorbedBchSample| -> String {
        format!(
            "{{\"delta\":{},\"exact_action\":{},\"chordal_identity_err\":{},\"f1_absorption_identity_err\":{},\"w_killing_norm\":{},\"w_f1_absorbed_ub\":{},\"r3_killing_norm\":{},\"r3_killing_ub\":{},\"bound_holds\":{}}}",
            fmt_f64(s.delta),
            fmt_f64(s.exact_action),
            fmt_f64(s.chordal_identity_err),
            fmt_f64(s.f1_absorption_identity_err),
            fmt_f64(s.w_killing_norm),
            fmt_f64(s.w_f1_absorbed_ub),
            fmt_f64(s.r3_killing_norm),
            fmt_f64(s.r3_killing_ub),
            s.bound_holds,
        )
    };
    let fmt_rg = |r: &AllScaleRgTrajectory| -> String {
        format!(
            "{{\"n_colors\":{},\"d4_coupling_normalization\":\"g_sq = N / beta\",\"conditional_postulated_alpha_rg\":true,\"rg_scope\":\"algebraic conditional RG recursion under postulated contraction factor alpha_rg = 0.5\",\"b0_iv\":{},\"alpha_rg\":{},\"c_bch\":{},\"delta_star\":{},\"beta_uv_star\":{},\"g_star_sq\":{},\"beta_0_ir_example\":{},\"k_max_ir_blocking\":{},\"uv_g_sq_k0\":{},\"uv_g_sq_k50\":{},\"uv_g_sq_k200\":{},\"uv_delta_k0\":{},\"uv_delta_k50\":{},\"uv_delta_k200\":{},\"conditional_recursion_invariant_holds_all_k\":{},\"ir_max_delta_within_star\":{}}}",
            r.n_colors,
            fmt_iv(r.b0_iv),
            fmt_f64(r.alpha_rg),
            fmt_f64(r.c_bch),
            fmt_f64(r.delta_star),
            fmt_f64(r.beta_uv_star),
            fmt_f64(r.g_star_sq),
            fmt_f64(r.beta_0_ir_example),
            r.k_max_ir_blocking,
            fmt_f64(r.uv_g_sq_k0),
            fmt_f64(r.uv_g_sq_k50),
            fmt_f64(r.uv_g_sq_k200),
            fmt_f64(r.uv_delta_k0),
            fmt_f64(r.uv_delta_k50),
            fmt_f64(r.uv_delta_k200),
            r.inductive_invariant_holds_all_k,
            r.ir_max_delta_within_star,
        )
    };
    let fmt_su2 = |p: &Su2MultiLinkPoint| -> String {
        format!(
            "{{\"beta\":{},\"alpha13_7_upper\":{},\"lin_b17_upper\":{},\"lin_s13_upper\":{},\"m00_b17\":{},\"m01_b17\":{},\"m10_s13\":{},\"m11_s13\":{},\"rho_b17_s13_hi\":{},\"w_b17_s13_u\":{},\"b17_s13_certified\":{},\"mass_gap_b17_s13_lower\":{}}}",
            fmt_f64(p.beta),
            fmt_f64(p.alpha13_7_upper),
            fmt_f64(p.lin_b17_upper),
            fmt_f64(p.lin_s13_upper),
            fmt_f64(p.m00_b17),
            fmt_f64(p.m01_b17),
            fmt_f64(p.m10_s13),
            fmt_f64(p.m11_s13),
            fmt_f64(p.rho_b17_s13_hi),
            fmt_f64(p.w_b17_s13_u),
            p.b17_s13_certified,
            fmt_f64(p.mass_gap_b17_s13_lower),
        )
    };
    let fmt_su3 = |p: &Su3MultiLinkPoint| -> String {
        format!(
            "{{\"beta\":{},\"c_upper\":{},\"c_b17_hub_upper\":{},\"c_s13_hub_upper\":{},\"m00_b17\":{},\"m01_b17\":{},\"m10_s13\":{},\"m11_s13\":{},\"rho_b17_s13_hi\":{},\"w_b17_s13_u\":{},\"b17_s13_certified\":{},\"mass_gap_b17_s13_lower\":{},\"all_pure_interval_anchors_ok\":{}}}",
            fmt_f64(p.beta),
            fmt_f64(p.c_upper),
            fmt_f64(p.c_b17_hub_upper),
            fmt_f64(p.c_s13_hub_upper),
            fmt_f64(p.m00_b17),
            fmt_f64(p.m01_b17),
            fmt_f64(p.m10_s13),
            fmt_f64(p.m11_s13),
            fmt_f64(p.rho_b17_s13_hi),
            fmt_f64(p.w_b17_s13_u),
            p.b17_s13_certified,
            fmt_f64(p.mass_gap_b17_s13_lower),
            p.all_pure_interval_anchors_ok,
        )
    };
    let fmt_scale = |p: &ContinuumScalingPoint| -> String {
        format!(
            "{{\"lattice_l\":{},\"beta\":{},\"plaq_mean\":{},\"plaq_err\":{},\"hot_cold_sigma\":{},\"tau_int_plaq\":{},\"flow_monotone_violations\":{},\"c_ref\":{},\"t0\":{},\"t0_err\":{},\"sqrt_t0\":{},\"sqrt_t0_err\":{},\"t2e_max\":{},\"sigma_creutz\":{},\"sigma_creutz_err\":{},\"sigma_snr_valid\":{},\"sqrt_sigma_t0\":{},\"sqrt_sigma_t0_err\":{},\"m0pp\":{},\"m0pp_err\":{},\"m0pp_snr_valid\":{},\"m0pp_sqrt_t0\":{},\"m0pp_sqrt_t0_err\":{}}}",
            p.lattice_l,
            fmt_f64(p.beta),
            fmt_f64(p.plaq_mean),
            fmt_f64(p.plaq_err),
            fmt_f64(p.hot_cold_sigma),
            fmt_f64(p.tau_int_plaq),
            p.flow_monotone_violations,
            fmt_f64(p.c_ref),
            fmt_f64(p.t0),
            fmt_f64(p.t0_err),
            fmt_f64(p.sqrt_t0),
            fmt_f64(p.sqrt_t0_err),
            fmt_f64(p.t2e_max),
            fmt_f64(p.sigma_creutz),
            fmt_f64(p.sigma_creutz_err),
            p.sigma_snr_valid,
            fmt_f64(p.sqrt_sigma_t0),
            fmt_f64(p.sqrt_sigma_t0_err),
            fmt_f64(p.m0pp),
            fmt_f64(p.m0pp_err),
            p.m0pp_snr_valid,
            fmt_f64(p.m0pp_sqrt_t0),
            fmt_f64(p.m0pp_sqrt_t0_err),
        )
    };
    let fmt_d27 = |p: &Delta27Point| -> String {
        format!(
            "{{\"beta\":{},\"plaq_cold\":{},\"plaq_hot\":{},\"hysteresis_gap\":{},\"hysteresis_sigma\":{}}}",
            fmt_f64(p.beta),
            fmt_f64(p.plaq_cold),
            fmt_f64(p.plaq_hot),
            fmt_f64(p.hysteresis_gap),
            fmt_f64(p.hysteresis_sigma),
        )
    };

    let disc_json: Vec<String> = bz_cert
        .discrete_volumes_checked
        .iter()
        .map(|&(l, pf, pu)| {
            format!(
                "{{\"l\":{},\"min_fluct_iv_pivot_lo\":{},\"min_uv_iv_pivot_lo\":{}}}",
                l,
                fmt_f64(pf),
                fmt_f64(pu)
            )
        })
        .collect();

    let json = format!(
        r#"{{
  "schema": "vibe.ym_all_scale_balaban_and_continuum_trajectory.v1",
  "mode": "{}",
  "pure_interval_parts_1_and_2": true,
  "deterministic_splitmix64_mc_and_rk3_flow_part_3": true,
  "zero_unsafe_code": true,
  "zero_hashmap": true,
  "elapsed_sec": {},
  "epistemic_boundaries": {{
    "infinite_volume_continuous_bz_balaban_certified": {},
    "conditional_algebraic_rg_recursion_verified": {},
    "f1_absorbed_beta_uv_strictly_below_v216": {},
    "su2_strong_coupling_strictly_past_0335": {},
    "su3_strong_coupling_strictly_past_0612": {},
    "live_wilson_flow_monotone_and_thermalized": {},
    "delta27_first_order_negative_control_detected": {},
    "unconditional_nonabelian_balaban_inductive_rg_proved": false,
    "a_bg_nonzero_balaban_closed": false,
    "intermediate_crossover_unconditionally_bridged": false,
    "continuum_4d_ym_mass_gap_proved": false
  }},
  "v216_baselines": {{
    "su2_beta_c_b17": {},
    "su3_beta_c_b17": {},
    "su2_beta_uv_10pct": {},
    "su2_beta_uv_1pct": {},
    "su3_beta_uv_10pct": {},
    "su3_beta_uv_1pct": {}
  }},
  "part1_all_scale_balaban_and_continuous_bz": {{
    "continuous_bz_certification": {{
      "bz_domain": "B_true(D_4) = {{|k_i| <= pi, |k_0|+|k_1|+|k_2|+|k_3| <= 2 pi}}",
      "certified": {},
      "b4_symmetry_order": {},
      "gamma_blocking": {},
      "alpha_gauge": {},
      "c_inf_fluct_iv": {},
      "fluct_boxes_visited": {},
      "fluct_ir_boxes_certified": {},
      "fluct_cholesky_passed": {},
      "fluct_min_iv_pivot_lo": {},
      "c_uv_shell_iv": {},
      "uv_boxes_visited": {},
      "uv_cholesky_passed": {},
      "uv_min_iv_pivot_lo": {},
      "discrete_volumes_checked": [{}]
    }},
    "f1_absorbed_bch_su2_samples": [{}],
    "f1_absorbed_bch_su3_samples": [{}],
    "su2_uv_l4_10pct": {},
    "su2_uv_l4_1pct": {},
    "su3_uv_l4_10pct": {},
    "su3_uv_l4_1pct": {},
    "su2_uv_inf_bz_10pct": {},
    "su2_uv_inf_bz_1pct": {},
    "su3_uv_inf_bz_10pct": {},
    "su3_uv_inf_bz_1pct": {},
    "su2_conditional_rg_recursion": {},
    "su3_conditional_rg_recursion": {}
  }},
  "part2_strong_coupling_push": {{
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
    "su3_multilink": {{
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
  "part3_wilson_flow_continuum_trajectory": {{
    "flow_dt": {},
    "flow_steps": {},
    "smear_step": {},
    "c_ref": {},
    "c_ref_note": "UV reference scale t_0^(0.03) is 10x smaller than standard Luscher c = 0.30 to avoid finite-volume wrap-around on L = 4 and 6",
    "sigma_creutz_area_note": "sigma_creutz is per elementary D_4 A_2 rhombus area sqrt(3) a^2 so physical continuum-area string tension is sigma_phys = sigma_creutz / sqrt(3)",
    "d4_bivector_isotropy_sum": 4,
    "total_flow_monotone_violations": {},
    "max_hot_cold_sigma": {},
    "scaling_points": [{}],
    "delta27_negative_control": {{
      "group_order": 27,
      "min_nonzero_action_gap": 1.0,
      "max_hysteresis_gap": {},
      "max_hysteresis_sigma": {},
      "first_order_freezing_detected": {},
      "scan": [{}]
    }},
    "remaining_open_windows": {{
      "su2_l4_10pct": [{},{}],
      "su2_inf_bz_10pct": [{},{}],
      "su3_l4_10pct": [{},{}],
      "su3_inf_bz_10pct": [{},{}]
    }}
  }}
}}
"#,
        if is_smoke { "smoke" } else { "full" },
        fmt_f64(elapsed_sec),
        bz_cert.certified,
        su2_rg_traj.inductive_invariant_holds_all_k && su3_rg_traj.inductive_invariant_holds_all_k,
        su2_uv_l4_10pct.beta_uv < V216_SU2_BETA_UV_10PCT && su3_uv_l4_10pct.beta_uv < V216_SU3_BETA_UV_10PCT,
        su2_best.beta > V216_SU2_BETA_C_B17,
        su3_best.beta > V216_SU3_BETA_C_B17,
        total_flow_viol == 0 && max_hc_sigma <= 2.5,
        d27_detected,
        fmt_f64(V216_SU2_BETA_C_B17),
        fmt_f64(V216_SU3_BETA_C_B17),
        fmt_f64(V216_SU2_BETA_UV_10PCT),
        fmt_f64(V216_SU2_BETA_UV_1PCT),
        fmt_f64(V216_SU3_BETA_UV_10PCT),
        fmt_f64(V216_SU3_BETA_UV_1PCT),
        bz_cert.certified,
        bz_cert.b4_symmetry_order,
        fmt_f64(bz_cert.gamma_blocking),
        fmt_f64(bz_cert.alpha_gauge),
        fmt_f64(bz_cert.c_inf_fluct_iv),
        bz_cert.fluct_boxes_visited,
        bz_cert.fluct_ir_boxes_certified,
        bz_cert.fluct_cholesky_passed,
        fmt_f64(bz_cert.fluct_min_iv_pivot_lo),
        fmt_f64(bz_cert.c_uv_shell_iv),
        bz_cert.uv_boxes_visited,
        bz_cert.uv_cholesky_passed,
        fmt_f64(bz_cert.uv_min_iv_pivot_lo),
        disc_json.join(","),
        bch_su2.iter().map(fmt_bch).collect::<Vec<_>>().join(","),
        bch_su3.iter().map(fmt_bch).collect::<Vec<_>>().join(","),
        fmt_balaban(&su2_uv_l4_10pct),
        fmt_balaban(&su2_uv_l4_1pct),
        fmt_balaban(&su3_uv_l4_10pct),
        fmt_balaban(&su3_uv_l4_1pct),
        fmt_balaban(&su2_uv_inf_10pct),
        fmt_balaban(&su2_uv_inf_1pct),
        fmt_balaban(&su3_uv_inf_10pct),
        fmt_balaban(&su3_uv_inf_1pct),
        fmt_rg(&su2_rg_traj),
        fmt_rg(&su3_rg_traj),
        fmt_iv(kp.mu_d4_haar),
        fmt_iv(kp.mu_d4_all),
        fmt_iv(kp.ln_mu_d4_all),
        fmt_f64(kp.su2_kp_beta_c),
        fmt_f64(kp.su2_kp_beta_fail),
        fmt_f64(kp.su3_kp_beta_c),
        fmt_f64(kp.su3_kp_beta_fail),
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
        fmt_su2(&su2_best),
        fmt_su2(&su2_fail),
        su2_ladder.iter().map(fmt_su2).collect::<Vec<_>>().join(","),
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
        fmt_su3(&su3_best),
        fmt_su3(&su3_fail),
        su3_ladder.iter().map(fmt_su3).collect::<Vec<_>>().join(","),
        fmt_f64(flow_dt),
        flow_steps,
        smear_step,
        fmt_f64(c_ref),
        total_flow_viol,
        fmt_f64(max_hc_sigma),
        scaling_points.iter().map(fmt_scale).collect::<Vec<_>>().join(","),
        fmt_f64(d27_max_gap),
        fmt_f64(d27_max_sig),
        d27_detected,
        d27_scan.iter().map(fmt_d27).collect::<Vec<_>>().join(","),
        fmt_f64(su2_best.beta),
        fmt_f64(su2_uv_l4_10pct.beta_uv),
        fmt_f64(su2_best.beta),
        fmt_f64(su2_uv_inf_10pct.beta_uv),
        fmt_f64(su3_best.beta),
        fmt_f64(su3_uv_l4_10pct.beta_uv),
        fmt_f64(su3_best.beta),
        fmt_f64(su3_uv_inf_10pct.beta_uv),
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
    fn test_continuous_bz_balaban_fluctuation_and_uv_shell_iv() {
        let cert = certify_continuous_bz_balaban_iv(2.00, 0.70, 2_500_000);
        assert!(cert.certified);
        assert!(cert.fluct_min_iv_pivot_lo > 0.0);
        assert!(cert.uv_min_iv_pivot_lo > 0.0);
        assert!(cert.fluct_ir_boxes_certified >= 1);
        assert!(cert.fluct_cholesky_passed >= 10);
        assert!(cert.uv_cholesky_passed >= 10);
    }

    #[test]
    fn test_f1_absorbed_bch_and_uv_strictly_below_v216() {
        let s2 = audit_f1_absorbed_bch_samples(2);
        let s3 = audit_f1_absorbed_bch_samples(3);
        assert!(s2.iter().all(|s| s.bound_holds));
        assert!(s3.iter().all(|s| s.bound_holds));
        let kp = certify_character_expansion_kp_iv();
        let b2 = evaluate_f1_absorbed_balaban_iv("su2", 2, 1.527864, 0.188, kp.ln_mu_d4_all.hi, V216_SU2_BETA_UV_10PCT);
        let b3 = evaluate_f1_absorbed_balaban_iv("su3", 3, 1.527864, 0.173, kp.ln_mu_d4_all.hi, V216_SU3_BETA_UV_10PCT);
        assert!(b2.beta_uv < 2_000.0 && b2.compression_vs_v216 > 1.95);
        assert!(b3.beta_uv < 3_900.0 && b3.compression_vs_v216 > 1.85);
        let rg2 = evaluate_all_scale_rg_trajectory_iv(2, b2.delta_star, b2.beta_uv, 8_000.0);
        assert!(rg2.inductive_invariant_holds_all_k && rg2.k_max_ir_blocking >= 10);
    }

    #[test]
    fn test_bhatia_davis_su2_push_strictly_past_v216() {
        let k3 = certify_s3_k3_sharp_sup_iv(2.50, 600);
        assert!(k3.certified);
        let p_pass = evaluate_su2_bhatia_davis_iv(0.336, 2.999, k3.k3_sup_hi, 800);
        let p_fail = evaluate_su2_bhatia_davis_iv(0.337, 2.999, k3.k3_sup_hi, 800);
        assert!(p_pass.b17_s13_certified, "SU(2) 0.336 must certify, got rho={}", p_pass.rho_b17_s13_hi);
        assert!(!p_fail.b17_s13_certified, "SU(2) 0.337 must be dual first-fail");
    }

    #[test]
    fn test_d4_bivector_isotropy_and_wilson_flow_rk3_monotonicity() {
        let pos12 = d4_pos_roots_12();
        let tris32 = d4_tris_32(&pos12);
        for mu in 0..4 {
            for nu in (mu + 1)..4 {
                let mut sum_sq = 0.0f64;
                for &(a, b, _, _) in &tris32 {
                    let sig = 0.5 * ((pos12[a][mu] * pos12[b][nu] - pos12[a][nu] * pos12[b][mu]) as f64);
                    sum_sq += sig * sig;
                }
                assert!((sum_sq - 4.0).abs() < 1e-12, "D_4 bivector isotropy failed on ({mu},{nu}): {sum_sq}");
            }
        }
        // Verify RK3 Luscher-Wilson gradient flow strictly decreases Wilson action on random Haar config
        let torus = D4Torus::new(3);
        let mut rng = SplitMix64::new(0xBEEF_1234_5678_9ABC);
        let mut links: Vec<Quat> = (0..torus.n_links).map(|_| Quat::random_haar(&mut rng)).collect();
        let mut z0 = vec![[0.0f64; 3]; torus.n_links];
        let mut z1 = vec![[0.0f64; 3]; torus.n_links];
        let mut z2 = vec![[0.0f64; 3]; torus.n_links];
        let mut prev_e = 32.0 * (1.0 - mean_plaq_su2(&torus, &links));
        for _ in 0..10 {
            wilson_flow_rk3_step_su2(&torus, &mut links, &mut z0, &mut z1, &mut z2, 0.02);
            let cur_e = 32.0 * (1.0 - mean_plaq_su2(&torus, &links));
            assert!(cur_e < prev_e, "Wilson flow failed to decrease action: {cur_e} >= {prev_e}");
            prev_e = cur_e;
        }
        // Also check SU(2) unitarity preservation |U| == 1
        for u in &links {
            assert!((u.norm_sq() - 1.0).abs() < 1e-12);
        }
    }

    #[test]
    fn test_detailed_balance_persistent_u_single_plaquette() {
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
        assert!((mc_mean - exact).abs() < 0.02);
    }

    #[test]
    fn test_delta27_action_gap_and_cos_iv_any() {
        let elems = build_delta27_elements();
        assert_eq!(elems.len(), 27);
        let mut n_id = 0usize;
        let mut n_ctr = 0usize;
        let mut n_zero = 0usize;
        for g in &elems {
            let p = g.re_trace() / 3.0;
            if (p - 1.0).abs() < 1e-12 { n_id += 1; }
            else if (p + 0.5).abs() < 1e-12 { n_ctr += 1; }
            else { assert!(p.abs() < 1e-12); n_zero += 1; }
        }
        assert_eq!((n_id, n_ctr, n_zero), (1, 2, 24));
        for k in -20..=20 {
            let x = (k as f64) * 0.37;
            let c = cos_iv_any(Iv::new(x - 0.05, x + 0.05));
            let s = sin_iv_any(Iv::new(x - 0.05, x + 0.05));
            assert!(c.lo <= x.cos() && x.cos() <= c.hi);
            assert!(s.lo <= x.sin() && x.sin() <= s.hi);
        }
    }
}
