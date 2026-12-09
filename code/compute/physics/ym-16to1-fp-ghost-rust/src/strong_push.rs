// Pure outward-rounded IEEE-754 interval strong-coupling push for 4D D_4 SU(2) and SU(3):
// 1. Exact character-expansion tetrahedron bound W(Gamma_4) <= (1 / N^2) ||f_p||_{L^2}^4
//    pushing simplicial Haar-polymer Kotecky-Preiss strictly past v2.19.0 (0.047 / 0.060).
// 2. Exact S^3 Bessel 4th AND 6th moments + two-point Bernoulli L^3-L^6 Holder bound +
//    exact variance symmetry (vh = vf) pushing SU(2) B_17 + S_13 strictly past v2.19.0 (0.337).
// 3. Exact SU(3) optimal-shift Bhatia-Davis (-c_hub^2), vh = vf, and tightened pure-Iv
//    nested-ball anchor pushing SU(3) B_17 + S_13 strictly past v2.19.0 (0.633).

use std::f64::consts::PI;
use std::sync::atomic::{AtomicBool, AtomicUsize, Ordering};
use std::thread;
use std::time::Instant;

use crate::su3_iv::{
    bessel_i_iv, certify_su3_gap_box_iv, certify_su3_l2_ball7_iv,
    certify_su3_small_ball_gap_and_c_iv, certify_su3_ve_ball_iv, collatz_wielandt_2x2_iv,
    compute_box_geom_iv, cos_iv_on_0_pi, exact_su3_var_and_means_iv, exp_iv_nonneg, ln_iv_pos,
    pi_iv, sin_iv_on_0_pi, su3_bars_green_coeff_iv, Iv, PureIvCholeskyScratch,
    Su3PureIntervalPrecomp,
};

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

pub(crate) fn cbrt_iv_nonneg(x: Iv) -> Iv {
    assert!(x.lo >= 0.0, "cbrt_iv_nonneg requires x >= 0");
    if x.hi == 0.0 {
        return Iv::ZERO;
    }
    let mut lo = x.lo.cbrt().next_down().max(0.0);
    while Iv::point(lo).pow_u32(3).hi > x.lo && lo > 0.0 {
        lo = lo.next_down().max(0.0);
    }
    let mut hi = x.hi.cbrt().next_up();
    while Iv::point(hi).pow_u32(3).lo < x.hi {
        hi = hi.next_up();
    }
    Iv::new(lo, hi)
}

pub(crate) fn bessel_ratio_iv(n: usize, x: Iv) -> Iv {
    assert!(n >= 1 && x.lo >= 0.0);
    if n == 1 {
        return Iv::ONE;
    }
    if x.hi == 0.0 {
        return Iv::ZERO;
    }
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
        assert!(r_n.hi < 0.5 && r_d.hi < 0.5);
        let num_full = Iv::new(s_num.lo, s_num.add(t_num.mul(r_n).div(Iv::ONE.sub(r_n))).hi);
        let den_full = Iv::new(s_den.lo, s_den.add(t_den.mul(r_d).div(Iv::ONE.sub(r_d))).hi);
        num_full.div(den_full)
    };
    Iv::new(eval_scalar(x.lo).lo, eval_scalar(x.hi).hi)
}

fn log_z1_su2_iv(z: Iv) -> Iv {
    assert!(z.lo >= 0.0);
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

fn su2_centered_l4_norm_iv(b_iv: Iv, n_bins: usize) -> Iv {
    let pi_v = pi_iv();
    let two_over_pi = Iv::point(2.0).div(pi_v);
    let c0 = Iv::point(2.0).mul(bessel_i_iv(1, b_iv)).div(b_iv);
    let n_iv = Iv::point(n_bins as f64);
    let mut sum_lo = 0.0f64;
    let mut sum_hi = 0.0f64;
    for i in 0..n_bins {
        let ta = if i == 0 { 0.0 } else { pi_v.mul(Iv::point(i as f64)).div(n_iv).lo };
        let tb = if i + 1 == n_bins { pi_v.hi } else { pi_v.mul(Iv::point((i + 1) as f64)).div(n_iv).hi };
        let th = Iv::new(ta, tb);
        let dth = Iv::point(tb).sub(Iv::point(ta));
        let s2 = sin_iv_on_0_pi(th).sq();
        let c = cos_iv_on_0_pi(th);
        let f = exp_iv_any(b_iv.mul(c)).div(c0).sub(Iv::ONE);
        let f4 = f.sq().sq();
        let term = two_over_pi.mul(s2).mul(f4).mul(dth);
        sum_lo = Iv::point(sum_lo).add(Iv::point(term.lo)).lo;
        sum_hi = Iv::point(sum_hi).add(Iv::point(term.hi)).hi;
    }
    Iv::new(sum_lo.max(0.0), sum_hi).sqrt().sqrt()
}

fn su3_centered_l4_norm_iv(b_iv: Iv, n_grid: usize) -> Iv {
    let pi_v = pi_iv();
    let two_pi = pi_v.scale_exact_pow2(2.0);
    let x_iv = b_iv.div(Iv::point(3.0));
    let c0 = su3_bars_green_coeff_iv(0, 0, x_iv);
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
            let f4 = f.sq().sq();
            let s12 = sin_iv_any(t1.sub(t2).mul(half)).sq();
            let s13 = sin_iv_any(two.mul(t1).add(t2).mul(half)).sq();
            let s23 = sin_iv_any(t1.add(two.mul(t2)).mul(half)).sq();
            let w_cell = w_pref.mul(s12).mul(s13).mul(s23);
            let term = w_cell.mul(f4).mul(dt1).mul(dt2);
            sum_lo = Iv::point(sum_lo).add(Iv::point(term.lo)).lo;
            sum_hi = Iv::point(sum_hi).add(Iv::point(term.hi)).hi;
        }
    }
    Iv::new(sum_lo.max(0.0), sum_hi).sqrt().sqrt()
}

#[derive(Clone, Debug)]
pub(crate) struct CharacterExpansionKpPush {
    pub(crate) mu_d4_haar: Iv,
    pub(crate) mu_d4_all: Iv,
    pub(crate) ln_mu_d4_all: Iv,
    pub(crate) su2_kp_beta_c: f64,
    pub(crate) su2_kp_beta_fail: f64,
    pub(crate) su2_kp_a_opt: f64,
    pub(crate) su2_kp_w4_ub: Iv,
    pub(crate) su2_kp_l4_at_c: Iv,
    pub(crate) su2_kp_lhs_at_c: f64,
    pub(crate) su2_kp_lhs_at_fail: f64,
    pub(crate) su3_kp_beta_c: f64,
    pub(crate) su3_kp_beta_fail: f64,
    pub(crate) su3_kp_a_opt: f64,
    pub(crate) su3_kp_w4_ub: Iv,
    pub(crate) su3_kp_l4_at_c: Iv,
    pub(crate) su3_kp_lhs_at_c: f64,
    pub(crate) su3_kp_lhs_at_fail: f64,
}

/// Exact 4D D_4 lexicographic edge-peeling 4-degeneracy theorem (every finite triangle polymer
/// has a lexicographically largest edge e* = (u, v) incident to at most 4 triangles, yielding
/// M(Gamma) = int prod |f_p| <= ||f_p||_{L^4}^{|Gamma|} and hence |W(Gamma)| <= ||f_p||_{L^4}^{|Gamma|})
/// combined with exact tetrahedron character bound W(Gamma_4) <= (1 / N^2) ||f_p||_{L^2}^4,
/// N_Haar(4) = 3, and N_Haar(5) = 0.
pub(crate) fn certify_kp_exact_tetra_push_iv(is_smoke: bool) -> CharacterExpansionKpPush {
    // Verify exact max-edge peeling 4-degeneracy across all 12 positive D_4 roots:
    // for e* = (u, v) with r = v - u > 0 and third vertex w < u with s = u - w > 0,
    // the third edge vector v - w = r + s must satisfy ||r + s||^2 = 2.
    let mut pos_roots: Vec<[i32; 4]> = Vec::new();
    for i in 0..4 {
        for j in (i + 1)..4 {
            for &s in &[1i32, -1i32] {
                let mut r = [0i32; 4];
                r[i] = 1;
                r[j] = s;
                pos_roots.push(r);
            }
        }
    }
    assert_eq!(pos_roots.len(), 12);
    let mut max_peel_deg = 0usize;
    for &r in &pos_roots {
        let mut deg = 0usize;
        for &s in &pos_roots {
            let sum = [r[0] + s[0], r[1] + s[1], r[2] + s[2], r[3] + s[3]];
            let n2 = sum[0] * sum[0] + sum[1] * sum[1] + sum[2] * sum[2] + sum[3] * sum[3];
            if n2 == 2 {
                deg += 1;
            }
        }
        assert!(deg <= 4);
        if deg > max_peel_deg {
            max_peel_deg = deg;
        }
    }
    assert_eq!(max_peel_deg, 4, "D_4 lexicographic max-edge peeling degeneracy must equal 4");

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
    let delta_mass = Iv::rat(2.0, 1000.0);

    let eval_kp = |w4_iv: Iv, l4_iv: Iv| -> (bool, f64, f64) {
        let mut best_ok = false;
        let mut best_a = 0.06f64;
        let mut best_ratio_lhs = f64::INFINITY;
        for ia in 10..=150usize {
            let a_iv = Iv::rat(ia as f64, 500.0);
            let e_ad = exp_iv_nonneg(a_iv.add(delta_mass));
            let me = e_ad.mul(l4_iv);
            let q = me.mul(mu_haar);
            if q.hi >= 0.995 {
                continue;
            }
            let r4 = Iv::point(3.0).mul(e_ad.pow_u32(4)).mul(w4_iv);
            let r6p = h3_haar
                .mul(me.pow_u32(6))
                .mul(mu_haar.pow_u32(5))
                .div(Iv::ONE.sub(q));
            let lhs_hi = Iv::point(6.0).mul(r4.add(r6p)).hi;
            let rel = lhs_hi / a_iv.lo;
            if rel < best_ratio_lhs {
                best_ratio_lhs = rel;
                best_a = (ia as f64) * 0.002;
            }
            if lhs_hi < a_iv.lo {
                best_ok = true;
                best_a = (ia as f64) * 0.002;
                best_ratio_lhs = lhs_hi;
                break;
            }
        }
        if !best_ok {
            let a_iv = Iv::rat((best_a * 500.0).round(), 500.0);
            let e_ad = exp_iv_nonneg(a_iv.add(delta_mass));
            let me = e_ad.mul(l4_iv);
            let q = me.mul(mu_haar);
            let lhs_hi = if q.hi >= 0.995 {
                f64::INFINITY
            } else {
                let r4 = Iv::point(3.0).mul(e_ad.pow_u32(4)).mul(w4_iv);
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
    let mut su2_w4 = Iv::ZERO;
    let mut su2_l4 = Iv::ZERO;
    let mut su2_lhs_c = 0.0f64;
    let mut su2_lhs_f = 0.0f64;
    for k in 47..=95usize {
        let b = (k as f64) * 0.001;
        let b_iv = Iv::rat(k as f64, 1000.0);
        let z1_b = Iv::point(2.0).mul(bessel_i_iv(1, b_iv)).div(b_iv);
        let b2_iv = b_iv.scale_exact_pow2(2.0);
        let z1_2b = Iv::point(2.0).mul(bessel_i_iv(1, b2_iv)).div(b2_iv);
        let l2_sq = z1_2b.div(z1_b.sq()).sub(Iv::ONE).clamp_nonneg();
        let w4_ub = l2_sq.sq().scale_exact_pow2(0.25);
        let l4 = su2_centered_l4_norm_iv(b_iv, n_su2_bins);
        let (ok, a_opt, lhs) = eval_kp(w4_ub, l4);
        if ok {
            su2_c = b;
            su2_a = a_opt;
            su2_w4 = w4_ub;
            su2_l4 = l4;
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
    let mut su3_w4 = Iv::ZERO;
    let mut su3_l4 = Iv::ZERO;
    let mut su3_lhs_c = 0.0f64;
    let mut su3_lhs_f = 0.0f64;
    for k in 60..=120usize {
        let b = (k as f64) * 0.001;
        let b_iv = Iv::rat(k as f64, 1000.0);
        let x_iv = b_iv.div(Iv::point(3.0));
        let c0_x = su3_bars_green_coeff_iv(0, 0, x_iv);
        let c0_2x = su3_bars_green_coeff_iv(0, 0, x_iv.scale_exact_pow2(2.0));
        let l2_sq = c0_2x.div(c0_x.sq()).sub(Iv::ONE).clamp_nonneg();
        let w4_ub = l2_sq.sq().div(Iv::point(9.0));
        let l4 = su3_centered_l4_norm_iv(b_iv, n_su3_grid);
        let (ok, a_opt, lhs) = eval_kp(w4_ub, l4);
        if ok {
            su3_c = b;
            su3_a = a_opt;
            su3_w4 = w4_ub;
            su3_l4 = l4;
            su3_lhs_c = lhs;
        } else if su3_c > 0.0 {
            su3_f = b;
            su3_lhs_f = lhs;
            break;
        }
    }

    CharacterExpansionKpPush {
        mu_d4_haar: mu_haar,
        mu_d4_all: mu_all,
        ln_mu_d4_all: ln_mu_all,
        su2_kp_beta_c: su2_c,
        su2_kp_beta_fail: su2_f,
        su2_kp_a_opt: su2_a,
        su2_kp_w4_ub: su2_w4,
        su2_kp_l4_at_c: su2_l4,
        su2_kp_lhs_at_c: su2_lhs_c,
        su2_kp_lhs_at_fail: su2_lhs_f,
        su3_kp_beta_c: su3_c,
        su3_kp_beta_fail: su3_f,
        su3_kp_a_opt: su3_a,
        su3_kp_w4_ub: su3_w4,
        su3_kp_l4_at_c: su3_l4,
        su3_kp_lhs_at_c: su3_lhs_c,
        su3_kp_lhs_at_fail: su3_lhs_f,
    }
}

/// Pure outward-rounded interval certification via exact Bessel closed-form Chebyshev moments
/// of BOTH 4th central moment (peak 1/8 = 0.125) AND 6th central moment (peak 5/64 = 0.078125)
/// of u . v - E[u . v] across ALL kappa in [0, kappa_max] and ALL unit directions v in S^3.
pub(crate) fn certify_s3_4th_and_6th_moments_iv(kappa_max: f64, n_k_bins: usize) -> (bool, f64, f64) {
    let kmax_iv = Iv::point(kappa_max);
    let nk_iv = Iv::point(n_k_bins as f64);
    let one = Iv::ONE;
    let two = Iv::point(2.0);
    let three = Iv::point(3.0);
    let four = Iv::point(4.0);
    let five = Iv::point(5.0);
    let six = Iv::point(6.0);
    let seven = Iv::point(7.0);
    let eight = Iv::point(8.0);
    let ten = Iv::point(10.0);
    let fifteen = Iv::point(15.0);
    let sixteen = Iv::point(16.0);
    let thirty_two = Iv::point(32.0);

    let mut max_m4_hi = 0.0f64;
    let mut max_m6_hi = 0.0f64;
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
        let i7 = bessel_i_iv(7, k_iv);
        let i8 = bessel_i_iv(8, k_iv);
        let den = i0.sub(i2);
        let t1 = i1.sub(i3).scale_exact_pow2(0.5).div(den);
        let t2 = i2.sub(i0.add(i4).scale_exact_pow2(0.5)).div(den);
        let t3 = i3.sub(i1.add(i5).scale_exact_pow2(0.5)).div(den);
        let t4 = i4.sub(i2.add(i6).scale_exact_pow2(0.5)).div(den);
        let t5 = i5.sub(i3.add(i7).scale_exact_pow2(0.5)).div(den);
        let t6 = i6.sub(i4.add(i8).scale_exact_pow2(0.5)).div(den);

        let e1 = t1;
        let e2 = one.add(t2).scale_exact_pow2(0.5);
        let e3 = three.mul(t1).add(t3).div(four);
        let e4 = three.add(four.mul(t2)).add(t4).div(eight);
        let e5 = ten.mul(t1).add(five.mul(t3)).add(t5).div(sixteen);
        let e6 = ten.add(fifteen.mul(t2)).add(six.mul(t4)).add(t6).div(thirty_two);

        let m = e1;
        let m2 = m.sq();
        let m3 = m2.mul(m);
        let m4 = m2.sq();
        let m5 = m4.mul(m);
        let m6 = m4.mul(m2);

        // 4th central moment terms
        let ex4 = e4.sub(four.mul(m).mul(e3)).add(six.mul(m2).mul(e2)).sub(three.mul(m4));
        let ey4 = one.sub(two.mul(e2)).add(e4).div(five);
        let e3xy = e2.sub(e4).sub(two.mul(m).mul(e1.sub(e3))).add(m2.mul(one.sub(e2)));
        let local_m4 = ex4.hi.max(ey4.hi).max(e3xy.hi);
        if local_m4 > max_m4_hi {
            max_m4_hi = local_m4;
        }

        // 6th central moment terms:
        //   E[(X cos phi + Y sin phi)^6] <= max(E[X^6], 5 E[X^4 Y^2], 5 E[X^2 Y^4], E[Y^6])
        let ex6 = e6
            .sub(six.mul(m).mul(e5))
            .add(fifteen.mul(m2).mul(e4))
            .sub(Iv::point(20.0).mul(m3).mul(e3))
            .add(fifteen.mul(m4).mul(e2))
            .sub(five.mul(m6));
        // E[X^4 (1 - u_0^2)] = E[(u_0 - m)^4] - E[(u_0 - m)^4 u_0^2]
        let ex4_u2 = e6
            .sub(four.mul(m).mul(e5))
            .add(six.mul(m2).mul(e4))
            .sub(four.mul(m3).mul(e3))
            .add(m4.mul(e2));
        let e5_x4y2 = five.div(three).mul(ex4.sub(ex4_u2));
        // 5 E[X^2 Y^4] = E[(u_0 - m)^2 (1 - 2 u_0^2 + u_0^4)]
        let ex2_u0 = e2.sub(two.mul(m).mul(e1)).add(m2);
        let ex2_u2 = e4.sub(two.mul(m).mul(e3)).add(m2.mul(e2));
        let ex2_u4 = e6.sub(two.mul(m).mul(e5)).add(m2.mul(e4));
        let e5_x2y4 = ex2_u0.sub(two.mul(ex2_u2)).add(ex2_u4);
        // E[Y^6] = (1/7) E[(1 - u_0^2)^3]
        let ey6 = one.sub(three.mul(e2)).add(three.mul(e4)).sub(e6).div(seven);
        // Exact 4-subinterval cubic blossom enclosure of
        //   f(t) = A t^3 + 3 B t^2 (1-t) + 3 C t (1-t)^2 + D (1-t)^3 over t in [0, 1]
        // where A = ex6, B = e5_x4y2, C = e5_x2y4, D = ey6.
        let blossom = |u: f64, v: f64, w: f64| -> Iv {
            let ui = Iv::point(u);
            let vi = Iv::point(v);
            let wi = Iv::point(w);
            let om_u = Iv::point(1.0 - u);
            let om_v = Iv::point(1.0 - v);
            let om_w = Iv::point(1.0 - w);
            let c_a = ui.mul(vi).mul(wi);
            let c_b = ui.mul(vi).mul(om_w).add(ui.mul(om_v).mul(wi)).add(om_u.mul(vi).mul(wi));
            let c_c = ui.mul(om_v).mul(om_w).add(om_u.mul(vi).mul(om_w)).add(om_u.mul(om_v).mul(wi));
            let c_d = om_u.mul(om_v).mul(om_w);
            ex6.mul(c_a)
                .add(e5_x4y2.mul(c_b))
                .add(e5_x2y4.mul(c_c))
                .add(ey6.mul(c_d))
        };
        let mut local_m6 = 0.0f64;
        let knots = [0.0f64, 0.25, 0.5, 0.75, 1.0];
        for s in 0..4 {
            let a = knots[s];
            let b = knots[s + 1];
            let m_sub = blossom(a, a, a)
                .hi
                .max(blossom(a, a, b).hi)
                .max(blossom(a, b, b).hi)
                .max(blossom(b, b, b).hi);
            if m_sub > local_m6 {
                local_m6 = m_sub;
            }
        }
        if local_m6 > max_m6_hi {
            max_m6_hi = local_m6;
        }
        let _ = m5;
    }
    let ok = max_m4_hi < 0.126 && max_m4_hi > 0.1249 && max_m6_hi < 0.105 && max_m6_hi > 0.0781;
    (ok, max_m4_hi, max_m6_hi)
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

pub(crate) fn certify_s3_linear_tilt_gap_iv(kappa_max: f64, mu_floor: f64, n_intervals: usize) -> (bool, f64) {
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
        mat[(n - 2) * n + (n - 2)] = mat[(n - 2) * n + (n - 2)].sub(inv_gq.mul(q0_nm2.sq()));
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

pub(crate) fn certify_s3_k3_sharp_sup_iv(r_max: f64, n_sub: usize) -> (bool, f64) {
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
    (near_ok, k3_sup_hi)
}

/// 4-way optimal-shift Bhatia-Davis covariance upper bound on z_iv subset [1, M]:
///   (Bound_1) Midpoint shift c = (M+1)/2 with L^2(g_0) <= 1/2
///   (Bound_2) Exact optimal shift c* = Z - sqrt(V / (16 A^2 - 1)) with L^infty(g_0) <= g_max
///   (Bound_3) Two-point Bernoulli L^4(q - c) + certified S^3 L^4(g_0) <= g_l4
///   (Bound_4) Two-point Bernoulli L^3(q - c) + certified S^3 L^6(g_0) <= g_l6 (Holder (2, 3, 6))
pub(crate) fn phi1_bhatia_davis_l4_l6_on_z_iv(
    m_hi_iv: Iv,
    z_iv: Iv,
    mu_iv: Iv,
    g_max_iv: Iv,
    g_l4_iv: Iv,
    g_l6_iv: Iv,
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

    let a4_iv = g_l4_iv.div(sqrt_mu);
    let a6_iv = g_l6_iv.div(sqrt_mu);
    let mut best_b34 = f64::INFINITY;
    if m_minus_1.lo > 1e-15 {
        let z_mid = 0.5 * (z_iv.lo + z_iv.hi);
        let z_m_1_hi = Iv::point(z_iv.hi).sub(Iv::ONE).clamp_nonneg();
        let m_m_z_hi = m_hi_iv.sub(Iv::point(z_iv.lo)).clamp_nonneg();
        for is in 0..=16usize {
            let frac = (is as f64) / 16.0;
            let c_f = 1.0 + frac * (z_mid - 1.0);
            if c_f < 0.0 || c_f > m_hi_iv.lo {
                continue;
            }
            let c_iv = Iv::point(c_f);
            let mc = m_hi_iv.sub(c_iv).clamp_nonneg();
            let c1 = c_iv.sub(Iv::ONE).clamp_nonneg();
            // L^4(q - c) * L^4(g_0)
            let e4_iv = z_m_1_hi.mul(mc.pow_u32(4)).add(m_m_z_hi.mul(c1.pow_u32(4))).div(m_minus_1);
            let l4_iv = e4_iv.sqrt().sqrt();
            let val4 = c_iv.div(z_iv).mul(quarter).add(l4_iv.div(z_iv).mul(a4_iv)).add(term3).hi;
            if val4 < best_b34 {
                best_b34 = val4;
            }
            // L^3(q - c) * L^6(g_0) (exact Holder 1/2 + 1/3 + 1/6 = 1!)
            let e3_iv = z_m_1_hi.mul(mc.pow_u32(3)).add(m_m_z_hi.mul(c1.pow_u32(3))).div(m_minus_1);
            let l3_iv = cbrt_iv_nonneg(e3_iv);
            let val3 = c_iv.div(z_iv).mul(quarter).add(l3_iv.div(z_iv).mul(a6_iv)).add(term3).hi;
            if val3 < best_b34 {
                best_b34 = val3;
            }
        }
        // Also test shifts c in [0, 1) when Z is close to 1
        for &c_f in &[0.0f64, 0.25, 0.50, 0.75, 0.90] {
            if c_f >= m_hi_iv.lo {
                continue;
            }
            let c_iv = Iv::point(c_f);
            let mc = m_hi_iv.sub(c_iv).clamp_nonneg();
            let c1 = Iv::ONE.sub(c_iv).clamp_nonneg();
            let e3_iv = z_m_1_hi.mul(mc.pow_u32(3)).add(m_m_z_hi.mul(c1.pow_u32(3))).div(m_minus_1);
            let l3_iv = cbrt_iv_nonneg(e3_iv);
            let val3 = c_iv.div(z_iv).mul(quarter).add(l3_iv.div(z_iv).mul(a6_iv)).add(term3).hi;
            if val3 < best_b34 {
                best_b34 = val3;
            }
        }
    } else {
        best_b34 = quarter.add(term3).hi;
    }
    b1.hi.min(b2.hi).min(best_b34)
}

fn certified_alpha13_su2_l2_simz_l6_iv(
    b_iv: Iv,
    r_max: f64,
    n_bins: usize,
    mu_floor_iv: Iv,
    g_l4_iv: Iv,
    g_l6_iv: Iv,
) -> Iv {
    let one = Iv::ONE;
    let two = Iv::point(2.0);
    let pi_v = pi_iv();
    let pi_sq = pi_v.sq();
    let n_iv = Iv::point(n_bins as f64);
    let rmax_iv = Iv::point(r_max);
    let n_t = 64usize;
    let n_t_iv = Iv::point(n_t as f64);
    let n_z = 96usize;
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
            exp_iv_nonneg(k_lo_iv).mul(pi_v).mul(bessel_i_iv(1, k_lo_iv)).div(k_lo_iv).lo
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
                let phi_z = phi1_bhatia_davis_l4_l6_on_z_iv(m_hi_iv, z_iv, mu_floor_iv, g_max_iv, g_l4_iv, g_l6_iv);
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
pub(crate) struct Su2MultiLinkPoint {
    pub(crate) beta: f64,
    pub(crate) alpha13_7_upper: f64,
    pub(crate) m00_b17: f64,
    pub(crate) m01_b17: f64,
    pub(crate) m10_s13: f64,
    pub(crate) m11_s13: f64,
    pub(crate) rho_b17_s13_hi: f64,
    pub(crate) w_b17_s13_u: f64,
    pub(crate) b17_s13_certified: bool,
    pub(crate) mass_gap_b17_s13_lower: f64,
}

pub(crate) fn evaluate_su2_simz_l6_iv(
    beta: f64,
    s3_mu_floor: f64,
    k3_sup_hi: f64,
    s3_m4_ub_hi: f64,
    s3_m6_ub_hi: f64,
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
    let g_l6_iv = cbrt_iv_nonneg(Iv::point(s3_m6_ub_hi).sqrt());

    let r2_b = bessel_ratio_iv(2, b_iv);
    let r2_7b = bessel_ratio_iv(2, b7_iv);
    let r2_8b = bessel_ratio_iv(2, eight.mul(b_iv));
    let a1_iv = four.mul(r2_b).mul(r2_7b).mul(r2_7b);
    let da1_iv = b_iv.mul(r2_b).mul(r2_7b);

    let mut r_nl_iv = Iv::ZERO;
    let mut dr_nl_iv = Iv::ZERO;
    let n_r_sub = 64usize;
    let n_r_iv = Iv::point(n_r_sub as f64);
    for n in 3..=15usize {
        let rn_b = bessel_ratio_iv(n, b_iv);
        let rn_7b = bessel_ratio_iv(n, b7_iv);
        let nf = n as f64;
        let n_base = rn_b.mul(rn_7b).mul(rn_7b);
        r_nl_iv = r_nl_iv.add(Iv::point(nf * nf).mul(n_base));

        // Exact zero-singularity Bessel derivative & tangential bounds over r in [0, 7 beta]:
        //   f_n'(r)   = ((n - 1) / (2 n)) f_{n-1}(r) + ((n + 1) / (2 n)) f_{n+1}(r) - f_2(r) f_n(r)
        //   f_n(r)/r  = (1 / (2 n)) (f_{n-1}(r) - f_{n+1}(r))
        //   |chi'_{n-1}(theta)| <= floor(n^2 / 2) => n * |chi'_{n-1}| / (2 n) = floor(n^2 / 2) / 2.
        let c_lo = Iv::rat(nf - 1.0, 2.0 * nf);
        let c_hi = Iv::rat(nf + 1.0, 2.0 * nf);
        let rad_scale = Iv::point(nf * nf);
        let tang_scale = Iv::rat(((n * n) / 2) as f64, 2.0);
        let mut grad_sup_hi = 0.0f64;
        for ir in 0..n_r_sub {
            let ra = if ir == 0 {
                0.0
            } else {
                b7_iv.mul(Iv::point(ir as f64)).div(n_r_iv).lo
            };
            let rb = if ir + 1 == n_r_sub {
                b7_iv.hi
            } else {
                b7_iv.mul(Iv::point((ir + 1) as f64)).div(n_r_iv).hi
            };
            let r_iv = Iv::new(ra, rb);
            let f_nm1 = bessel_ratio_iv(n - 1, r_iv);
            let f_n = bessel_ratio_iv(n, r_iv);
            let f_np1 = bessel_ratio_iv(n + 1, r_iv);
            let f_2 = if n == 3 { f_nm1 } else { bessel_ratio_iv(2, r_iv) };
            let df_n = c_lo.mul(f_nm1).add(c_hi.mul(f_np1)).sub(f_2.mul(f_n));
            let rad_hi = rad_scale.mul(Iv::new(0.0, df_n.abs_hi())).hi;
            let tang_hi = tang_scale.mul(Iv::new(0.0, f_nm1.sub(f_np1).abs_hi())).hi;
            let h_hi = Iv::point(rad_hi).hypot(Iv::point(tang_hi)).hi;
            if h_hi > grad_sup_hi {
                grad_sup_hi = h_hi;
            }
        }
        dr_nl_iv = dr_nl_iv.add(b_iv.mul(rn_b).mul(rn_7b).mul(Iv::new(0.0, grad_sup_hi)));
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
    let a13_7 = certified_alpha13_su2_l2_simz_l6_iv(b_iv, 7.0, a13_bins, mu_lin_iv, g_l4_iv, g_l6_iv);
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

    let n_z = 384usize;
    let n_z_iv = Iv::point(n_z as f64);

    let m_b17 = Iv::point(exp_iv_nonneg(om_b17).hi);
    let span_b17 = m_b17.sub(one);
    let mut d0a_b17_hi = 0.0f64;
    for j in 0..n_z {
        let za = if j == 0 { 1.0 } else { one.add(span_b17.mul(Iv::point(j as f64)).div(n_z_iv)).lo };
        let zb = if j + 1 == n_z { m_b17.hi } else { one.add(span_b17.mul(Iv::point((j + 1) as f64)).div(n_z_iv)).hi };
        let z_iv = Iv::new(za, zb);
        let ph = phi1_bhatia_davis_l4_l6_on_z_iv(m_b17, z_iv, mu_lin_iv, g_b17_max, g_l4_iv, g_l6_iv);
        let vf_a = m_b17.div(z_iv.mul(mu_lin_iv)).hi;
        let vf_b = one.div(mu_lin_iv).add(pi_sq.mul(z_iv.sub(one).clamp_nonneg())).div(z_iv).hi;
        let vf = Iv::point(vf_a.min(vf_b));
        // Both f and h are 1-Lipschitz on S^3 (diameter pi), so Var_mu(h) <= vf identically!
        let val = da1_iv
            .mul(Iv::point(ph))
            .add(dlog_nl.mul(vf.sqrt()))
            .add(three.mul(l_c0).mul(amp16).mul(a13_7).mul(vf))
            .add(l_dh_17.mul(amp16).mul(a13_7).mul(vf.sqrt()))
            .hi;
        if val > d0a_b17_hi {
            d0a_b17_hi = val;
        }
    }
    let m00_b17 = Iv::point(80.0).mul(Iv::point(d0a_b17_hi));
    let m01_b17 = Iv::point(64.0).mul(Iv::point(d0a_b17_hi));

    let m_s13 = Iv::point(exp_iv_nonneg(om_s13).hi);
    let span_s13 = m_s13.sub(one);
    let mut d0a_s13_hi = 0.0f64;
    let mut m11_s13_hi = 0.0f64;
    for j in 0..n_z {
        let za = if j == 0 { 1.0 } else { one.add(span_s13.mul(Iv::point(j as f64)).div(n_z_iv)).lo };
        let zb = if j + 1 == n_z { m_s13.hi } else { one.add(span_s13.mul(Iv::point((j + 1) as f64)).div(n_z_iv)).hi };
        let z_iv = Iv::new(za, zb);
        let ph = phi1_bhatia_davis_l4_l6_on_z_iv(m_s13, z_iv, mu_lin_iv, g_s13_max, g_l4_iv, g_l6_iv);
        let vf_a = m_s13.div(z_iv.mul(mu_lin_iv)).hi;
        let vf_b = one.div(mu_lin_iv).add(pi_sq.mul(z_iv.sub(one).clamp_nonneg())).div(z_iv).hi;
        let vf = Iv::point(vf_a.min(vf_b));
        let d0a_z = da1_iv
            .mul(Iv::point(ph))
            .add(dlog_nl.mul(vf.sqrt()))
            .add(two.mul(l_c0).mul(amp12).mul(a13_7).mul(vf))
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

pub(crate) fn certify_su3_det1_proj_bound_iv() -> (f64, usize) {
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
    assert!(ub < 1.440 && ub > 1.437);
    (ub, boxes)
}

#[derive(Clone, Debug)]
pub(crate) struct Su3BallAnchor {
    pub(crate) beta_top: f64,
    pub(crate) beta_top_iv: Iv,
    pub(crate) c_spoke_top_iv: Iv,
    pub(crate) c_b17_hub_top_iv: Iv,
    pub(crate) c_s13_hub_top_iv: Iv,
    pub(crate) mu_floor_spoke: f64,
    pub(crate) mu_floor_b17_hub: f64,
    pub(crate) mu_floor_s13_hub: f64,
    pub(crate) mu_iv: Iv,
    pub(crate) mu_b17_iv: Iv,
    pub(crate) mu_s13_iv: Iv,
    pub(crate) vmax8_iv: Iv,
    pub(crate) e8_iv: Iv,
    pub(crate) vmax7_iv: Iv,
    pub(crate) e7_iv: Iv,
    pub(crate) l2_norm_sq_7: Iv,
    pub(crate) m20_sq_7: Iv,
    pub(crate) m11_sq_7: Iv,
    pub(crate) l2_ge3_sq_7: Iv,
    pub(crate) h_frob_b17_cap: f64,
    pub(crate) h_frob_s13_cap: f64,
    pub(crate) spoke_boxes: usize,
    pub(crate) b17_hub_boxes: usize,
    pub(crate) s13_hub_boxes: usize,
    pub(crate) total_chol: usize,
    pub(crate) min_piv: f64,
    pub(crate) all_ok: bool,
}

#[allow(clippy::too_many_arguments)]
pub(crate) fn certify_su3_ball_anchor_iv(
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

#[derive(Clone, Debug)]
pub(crate) struct Su3MultiLinkPoint {
    pub(crate) beta: f64,
    pub(crate) c_upper: f64,
    pub(crate) c_b17_hub_upper: f64,
    pub(crate) c_s13_hub_upper: f64,
    pub(crate) m00_b17: f64,
    pub(crate) m01_b17: f64,
    pub(crate) m10_s13: f64,
    pub(crate) m11_s13: f64,
    pub(crate) rho_b17_s13_hi: f64,
    pub(crate) w_b17_s13_u: f64,
    pub(crate) b17_s13_certified: bool,
    pub(crate) mass_gap_b17_s13_lower: f64,
    pub(crate) all_pure_interval_anchors_ok: bool,
}

/// Evaluates SU(3) B_17 + S_13 contraction from a pure-Iv nested-ball anchor using:
/// 1. Exact optimal-shift Bhatia-Davis Bound_2: c_hub + bd * sqrt(A^2 - c_hub^2) (generalizing 1/4 -> c_hub!),
/// 2. Dense 17-shift two-point Bernoulli L^4 Bound_3, and
/// 3. Exact Lipschitz variance symmetry vh = vf on SU(3) under the Frobenius metric matching -Delta U = (8/3) U
///    (Frobenius diameter 2 pi sqrt(2/3), squared diameter 8 pi^2 / 3).
pub(crate) fn evaluate_su3_from_anchor_opt_iv(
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

    let d_su3_sq = eight.mul(pi_iv().sq()).div(three);
    let g_su3_max = Iv::point(4.5).mul(x_iv);
    let g_su3_l4 = Iv::point(4.5).sqrt().mul(anc.vmax8_iv.sqrt().sqrt()).mul(x_iv);
    let n_z = 384usize;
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
        let bd_num = Iv::new(0.0, bd_num_hi);
        let bd2 = bd_num.div(z_iv.sq());
        let bd = bd2.sqrt();
        let sqrt_mu = mu_hub_iv.sqrt();
        let term3 = bd2.mul(c_hub_iv);
        let b0 = m_iv.div(z_iv).mul(c_hub_iv).hi;
        // Exact optimal-shift Bound_2 for general c_hub > 0:
        //   min_{c <= Z} (c * c_hub + A * sqrt(V + (Z - c)^2)) / Z = c_hub + bd * sqrt(A^2 - c_hub^2)
        // when A > c_hub and s* = c_hub * sqrt(V / (A^2 - c_hub^2)) <= Z.
        let a_iv = g_su3_max.div(sqrt_mu);
        let diff_sq = a_iv.sq().sub(c_hub_iv.sq());
        let b2 = if diff_sq.lo > 0.0 {
            let s_hi = c_hub_iv.mul(bd_num.div(diff_sq).sqrt()).hi;
            if z_iv.lo >= s_hi {
                c_hub_iv.add(bd.mul(diff_sq.sqrt())).add(term3).hi
            } else {
                c_hub_iv.add(bd.mul(a_iv)).add(term3).hi
            }
        } else {
            c_hub_iv.add(bd.mul(a_iv)).add(term3).hi
        };
        let mut best_b3 = f64::INFINITY;
        if m_m_1.lo > 1e-15 {
            let z_mid = 0.5 * (z_iv.lo + z_iv.hi);
            let z_m_1_hi = Iv::point(z_iv.hi).sub(one).clamp_nonneg();
            let m_m_z_hi = m_iv.sub(Iv::point(z_iv.lo)).clamp_nonneg();
            let a4 = g_su3_l4.div(sqrt_mu);
            for is in 0..=16usize {
                let frac = (is as f64) / 16.0;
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
            for &c_f in &[0.0f64, 0.25, 0.50, 0.75, 0.90] {
                if c_f >= m_iv.lo {
                    continue;
                }
                let c_iv = Iv::point(c_f);
                let mc4 = m_iv.sub(c_iv).clamp_nonneg().pow_u32(4);
                let c14 = one.sub(c_iv).clamp_nonneg().pow_u32(4);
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
        let val = anc.e7_iv.mul(c_z).add(b_sq_iv.mul(inv_3sqrt3).mul(anc.vmax8_iv).mul(vf.sqrt())).hi;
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
        let val = dh_lin
            .mul(hub_z)
            .add(dlog_nl.mul(vf.sqrt()))
            .add(three.mul(l_c0_su3).mul(amp16).mul(a13_7).mul(vf))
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
        let d0a_z = dh_lin
            .mul(hub_z)
            .add(dlog_nl.mul(vf.sqrt()))
            .add(two.mul(l_c0_su3).mul(amp12).mul(a13_7).mul(vf))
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
