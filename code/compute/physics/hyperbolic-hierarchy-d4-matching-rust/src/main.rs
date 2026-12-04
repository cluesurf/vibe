// =================================================================================================
// DISCRETE {3,4,3,4} ELECTROWEAK HIERARCHY, 1-LOOP D_4 MATCHING AND MONOPOLE DILUTION ENGINE
// =================================================================================================
//
// Zero external dependencies (std only), strictly deterministic (zero PRNG), multi-threaded
// Brillouin-zone quadrature, exact tridiagonal Goldberger-Wise BVP solver, exact Sturm-Liouville
// KK-graviton solver with matched Riccati eigenvector reconstruction, exact 1-loop pure-gauge
// SU(N) background-field lattice perturbation theory on 4D Z^4 and 4D D_4 with covariant R_xi
// gauge-parameter checks, and hyperbolic {3,4,3,4} Spin(10) GUT monopole dilution and proton-decay
// controls.
//
// CLI flags:
//   --mode smoke|full   Execution depth (smoke < 2 s, full < 15 s)
//   --out <path>        Output JSON file path (prints to stdout when omitted)

use std::env;
use std::f64::consts::{LN_2, PI, SQRT_2};
use std::fs::File;
use std::io::Write;
use std::process;
use std::sync::Arc;
use std::thread;
use std::time::Instant;

// Fundamental physical and mathematical constants
const EULER_GAMMA: f64 = 0.5772156649015329;
const I_TAD_Z4_REF: f64 = 0.15493339023106021;
const F0_Z4_REF: f64 = 4.369225233874758;
const C0_Z4_REF: f64 = F0_Z4_REF - EULER_GAMMA;
const C_DG_Z4_REF: f64 = 0.16995599;
const P_Z4_HALF_REF: f64 = 0.5 * C_DG_Z4_REF;
const LAMBDA_MS_OVER_Z4_SU2_REF: f64 = 19.82315;
const LAMBDA_MS_OVER_Z4_SU3_REF: f64 = 28.80930;

// Electroweak, Planck, collider, GUT, and cosmology benchmarks
const V_EW_GEV: f64 = 246.22;
const M_PL_REDUCED_GEV: f64 = 2.435e18;
const M_PL_FULL_GEV: f64 = 1.2209e19;
const BESSEL_J1_ROOTS: [f64; 3] = [3.831705970207512, 7.015586669815619, 10.173468135062722];

const M_X_HIGH_GEV: f64 = 3.83e16;
const M_X_PS_GEV: f64 = 7.945816e15;
const M_X_SU5_2LOOP_GEV: f64 = 1.087371e13;
const M_X_SU5_1LOOP_GEV: f64 = 1.0e15;
const ALPHA_GUT_INV_SPIN10: f64 = 45.127075;
const ALPHA_GUT_INV_SU5: f64 = 42.181134;
const S0_ENTROPY_CM3: f64 = 2891.2;
const V_MONOPOLE_CM_S: f64 = 3.0e7;
const RHO_CRIT_H2_GEV_CM3: f64 = 1.0537e-5;
const FLUX_PARKER_BOUND: f64 = 1.0e-15;
const FLUX_MACRO_BOUND: f64 = 1.4e-16;
const OMEGA_DM_H2_BOUND: f64 = 0.12;
const SUPER_K_PROTON_BOUND_YR: f64 = 2.4e34;
const HYPER_K_10YR_BOUND_YR: f64 = 7.8e34;
const KIBBLE_G_STAR_SM: f64 = 106.75;

// Proton decay hadronic and RG factors (Aoki et al. 2017 lattice QCD)
const HBAR_GEV_S: f64 = 6.582119569e-25;
const SEC_PER_YEAR: f64 = 3.15576e7;
const M_PROTON_GEV: f64 = 0.938272;
const M_PI0_GEV: f64 = 0.134977;
const W0_LATTICE_GEV2: f64 = 0.131;
const A_R_PROTON: f64 = 2.5;
const V_UD_SQ: f64 = 0.97373 * 0.97373;

#[inline]
fn clean_zero(x: f64) -> f64 {
    if x == 0.0 || x.abs() < 1e-300 {
        0.0
    } else {
        x
    }
}

fn fmt_f(x: f64) -> String {
    let v = clean_zero(x);
    if !v.is_finite() {
        panic!("non-finite float encountered in JSON output: {}", x);
    }
    let s = if v == 0.0 {
        "0.0".to_string()
    } else if v.abs() >= 1e-4 && v.abs() < 1e9 {
        format!("{:.15}", v)
    } else {
        format!("{:.15e}", v)
    };
    if s.starts_with("-0.000000000000000") && s.chars().skip(3).all(|c| c == '0') {
        "0.0".to_string()
    } else {
        s
    }
}

fn horo_lambda() -> f64 {
    3.0 + 2.0 * SQRT_2
}

fn horo_lambda_inv() -> f64 {
    1.0 / (3.0 + 2.0 * SQRT_2)
}

fn horo_ell() -> f64 {
    horo_lambda().ln()
}

// =================================================================================================
// PART A: DISCRETE {3,4,3,4} GOLDBERGER-WISE BVP, STURM-LIOUVILLE KK GRAVITONS & RADION MASS
// =================================================================================================

/// Exact Thomas tridiagonal solver for a_i x_{i-1} + b_i x_i + c_i x_{i+1} = d_i, i = 0..n-1.
fn solve_thomas(sub: &[f64], diag: &[f64], sup: &[f64], rhs: &[f64]) -> Vec<f64> {
    let n = diag.len();
    if n == 0 {
        return Vec::new();
    }
    let mut cp = vec![0.0_f64; n];
    let mut dp = vec![0.0_f64; n];
    assert!(diag[0].abs() > 1e-300, "zero pivot at row 0 in solve_thomas");
    cp[0] = if n > 1 { sup[0] / diag[0] } else { 0.0 };
    dp[0] = rhs[0] / diag[0];
    for i in 1..n {
        let denom = diag[i] - sub[i] * cp[i - 1];
        assert!(
            denom.abs() > 1e-300,
            "zero pivot at row {} in solve_thomas",
            i
        );
        cp[i] = if i + 1 < n { sup[i] / denom } else { 0.0 };
        dp[i] = (rhs[i] - sub[i] * dp[i - 1]) / denom;
    }
    let mut x = vec![0.0_f64; n];
    x[n - 1] = dp[n - 1];
    for i in (0..(n - 1)).rev() {
        x[i] = dp[i] - cp[i] * x[i + 1];
    }
    x
}

#[derive(Clone, Debug)]
struct GwScanRow {
    k: usize,
    v_gw_thomas: f64,
    v_gw_closed_form: f64,
    thomas_residual: f64,
    phi_mid: f64,
}

/// Exact 1-shell warped bulk-scalar quadratic-form coefficients (a_uv, b_link, a_ir) on one
/// {3,4,3,4} horosphere shell [n*ell, (n+1)*ell] for bulk-mass exponent eps = sqrt(4 + mu^2) - 2.
fn exact_shell_gw_coeffs(eps: f64) -> (f64, f64, f64) {
    let lam = horo_lambda();
    let y1 = lam.powi(-4);
    let x1 = lam.powf(-eps);
    let nu = 2.0 + eps;
    let denom = 1.0 - y1 * x1 * x1;
    let a_uv = eps + (2.0 * nu * y1 * x1 * x1) / denom;
    let b_link = (2.0 * nu * y1 * x1) / denom;
    let a_ir = (2.0 * nu / denom - eps) * y1;
    (a_uv, b_link, a_ir)
}

/// Exact closed-form UV-subtracted Goldberger-Wise radion effective potential
/// Delta V_GW(k) = V_GW(k) - V_GW(inf) across k horosphere shells (including the exact finite-k
/// denominator 1 - lambda^{-(4 + 2 eps) k}), where V_GW(inf) = 0.5 * eps * v_uv^2.
fn gw_exact_closed_form(eps: f64, v_uv: f64, v_ir: f64, k: usize) -> f64 {
    let lam = horo_lambda();
    let kf = k as f64;
    let y = lam.powf(-4.0 * kf);
    let x = lam.powf(-eps * kf);
    let nu = 2.0 + eps;
    let d_k = v_ir - v_uv * x;
    y * ((nu * d_k * d_k) / (1.0 - y * x * x) - 0.5 * eps * v_ir * v_ir)
}

/// Solve the exact discrete Goldberger-Wise tridiagonal Euler-Lagrange system on shells 0..=k for
/// the shifted perturbation delta_Phi_n = Phi_n - v_uv * lambda^{-eps * n} with delta_Phi_0 = 0
/// and delta_Phi_k = v_ir - v_uv * lambda^{-eps * k} via the Thomas algorithm (row-normalized by
/// lambda^{4 n} so every row entry is O(1)), and evaluate Delta V_GW(k) = V_GW(k) - V_GW(inf)
/// with full 53-bit precision across all 123 warped decades k = 1..=40.
fn solve_gw_shell_bvp(eps: f64, v_uv: f64, v_ir: f64, k: usize) -> GwScanRow {
    assert!(k >= 1);
    let lam = horo_lambda();
    let lam4 = lam.powi(4);
    let (a_uv, b_link, a_ir) = exact_shell_gw_coeffs(eps);

    let kf = k as f64;
    let psi_k = v_uv * lam.powf(-eps * kf);
    let d_phi_k = v_ir - psi_k;
    let mut d_phi = vec![0.0_f64; k + 1];
    d_phi[0] = 0.0;
    d_phi[k] = d_phi_k;

    let mut max_res = 0.0_f64;
    if k >= 2 {
        let m = k - 1;
        let diag_val = (lam4 * a_ir + a_uv) / b_link;
        let mut sub = vec![0.0_f64; m];
        let diag = vec![diag_val; m];
        let mut sup = vec![0.0_f64; m];
        let mut rhs = vec![0.0_f64; m];
        for i in 0..m {
            if i > 0 {
                sub[i] = -lam4;
            }
            if i + 1 < m {
                sup[i] = -1.0;
            }
            if i == m - 1 {
                rhs[i] = d_phi_k;
            }
        }
        let interior = solve_thomas(&sub, &diag, &sup, &rhs);
        for i in 0..m {
            d_phi[i + 1] = interior[i];
        }
        for i in 0..m {
            let lhs = (if i > 0 { sub[i] * interior[i - 1] } else { 0.0 })
                + diag[i] * interior[i]
                + (if i + 1 < m {
                    sup[i] * interior[i + 1]
                } else {
                    0.0
                });
            let scale = diag[i].abs() * interior[i].abs() + rhs[i].abs() + 1e-300;
            let rel = (lhs - rhs[i]).abs() / scale;
            if rel > max_res {
                max_res = rel;
            }
        }
    }

    // Exact discrete summation-by-parts energy Delta V_GW(k) = E[delta_Phi] - 0.5 eps y (v_ir^2 - d_k^2)
    let mut e_delta = 0.0_f64;
    for n in 0..k {
        let w = lam.powi(-4 * (n as i32));
        let d0 = d_phi[n];
        let d1 = d_phi[n + 1];
        e_delta += 0.5 * w * (a_uv * d0 * d0 - 2.0 * b_link * d0 * d1 + a_ir * d1 * d1);
    }
    let y = lam.powf(-4.0 * kf);
    let dv_thomas = e_delta - 0.5 * eps * y * psi_k * (v_ir + d_phi_k);
    let dv_closed = gw_exact_closed_form(eps, v_uv, v_ir, k);
    let mid_idx = k / 2;
    let phi_mid = v_uv * lam.powf(-eps * (mid_idx as f64)) + d_phi[mid_idx];

    GwScanRow {
        k,
        v_gw_thomas: dv_thomas,
        v_gw_closed_form: dv_closed,
        thomas_residual: max_res,
        phi_mid,
    }
}

/// Companion direct nearest-neighbor finite-difference (FD) shell action on warped {3,4,3,4}
/// shells with K_n = (lambda^{-2} / ell) lambda^{-4 n} and M_n = (ell lambda^{-2} mu^2) lambda^{-4 n}.
#[derive(Clone, Debug)]
struct FdShellCheck {
    mu_sq: f64,
    eps_disc: f64,
    v_uv_fd: f64,
    v_ir_fd: f64,
    k_star_fd: usize,
    thomas_residual_fd: f64,
}

fn run_fd_shell_check() -> FdShellCheck {
    let lam = horo_lambda();
    let ell = horo_ell();
    let lam4 = lam.powi(4);
    let mu_sq = 0.06;
    let c_k = lam.powi(-2) / ell;
    let c_m = ell * lam.powi(-2) * mu_sq;
    let rho = 0.5 * (c_m / c_k) * (lam4 + 1.0);
    let b_char = 1.0 + lam4 + rho;
    let r_minus = 0.5 * (b_char - (b_char * b_char - 4.0 * lam4).sqrt());
    let alpha_minus = c_k * (1.0 - r_minus) + 0.5 * c_m;
    let eps_disc = -r_minus.ln() / ell;
    let v_uv_fd = 6.0;
    let v_ir_fd = 1.0;

    let mut best_k = 1usize;
    let mut best_e = f64::INFINITY;
    let mut res_at_best = 0.0_f64;

    for k in 1..=40usize {
        let psi_k = v_uv_fd * r_minus.powi(k as i32);
        let d_phi_k = v_ir_fd - psi_k;
        let mut d_phi = vec![0.0_f64; k + 1];
        d_phi[0] = 0.0;
        d_phi[k] = d_phi_k;
        let mut max_res = 0.0_f64;
        if k >= 2 {
            let m = k - 1;
            let mut sub = vec![0.0_f64; m];
            let diag = vec![b_char; m];
            let mut sup = vec![0.0_f64; m];
            let mut rhs = vec![0.0_f64; m];
            for i in 0..m {
                if i > 0 {
                    sub[i] = -lam4;
                }
                if i + 1 < m {
                    sup[i] = -1.0;
                }
                if i == m - 1 {
                    rhs[i] = d_phi_k;
                }
            }
            let interior = solve_thomas(&sub, &diag, &sup, &rhs);
            for i in 0..m {
                d_phi[i + 1] = interior[i];
            }
            for i in 0..m {
                let lhs = (if i > 0 { sub[i] * interior[i - 1] } else { 0.0 })
                    + diag[i] * interior[i]
                    + (if i + 1 < m {
                        sup[i] * interior[i + 1]
                    } else {
                        0.0
                    });
                let scale = diag[i].abs() * interior[i].abs() + rhs[i].abs() + 1e-300;
                let rel = (lhs - rhs[i]).abs() / scale;
                if rel > max_res {
                    max_res = rel;
                }
            }
        }
        let mut e_delta = 0.0_f64;
        for n in 0..k {
            let w = lam.powi(-4 * (n as i32));
            let d = d_phi[n + 1] - d_phi[n];
            e_delta +=
                0.5 * w * (c_k * d * d + 0.5 * c_m * (d_phi[n] * d_phi[n] + d_phi[n + 1] * d_phi[n + 1]));
        }
        let dv_fd =
            e_delta - 0.5 * alpha_minus * lam.powi(-4 * (k as i32)) * psi_k * (v_ir_fd + d_phi_k);
        if dv_fd < best_e {
            best_e = dv_fd;
            best_k = k;
            res_at_best = max_res;
        }
    }

    FdShellCheck {
        mu_sq,
        eps_disc,
        v_uv_fd,
        v_ir_fd,
        k_star_fd: best_k,
        thomas_residual_fd: res_at_best,
    }
}

#[derive(Clone, Debug)]
struct KkRefinementRow {
    sub_steps_m: usize,
    n_nodes: usize,
    x0_zero_mode: f64,
    x1: f64,
    x2: f64,
    x3: f64,
    max_rayleigh_diff: f64,
    max_orth_err: f64,
}

/// Exact discrete warped Sturm-Liouville KK-graviton spectrum on [0, k_shells * ell] with
/// M sub-intervals per horosphere shell. Uses exact IR-to-UV symplectic Sturm oscillation
/// counting plus matched forward-IR and backward-Riccati eigenvector reconstruction to verify
/// Rayleigh quotients and weighted orthogonality to machine precision across all 30 warped decades.
fn solve_kk_graviton_spectrum(sub_steps_m: usize, k_shells: usize) -> KkRefinementRow {
    let ell = horo_ell();
    let n = sub_steps_m * k_shells + 1;
    let h = ell / (sub_steps_m as f64);
    let u_tot = (k_shells as f64) * ell;

    // Coordinate s = U - u in [0, U]: index 0 is IR brane (s = 0), index n-1 is UV brane (s = U)
    // Multiply A by exp(4 U) and W by exp(2 U) so generalized eigenvalues are directly x^2
    let mut k_edge = vec![0.0_f64; n - 1];
    let mut w_node = vec![0.0_f64; n];
    let k_fac = 4.0 / (1.0 - (-4.0 * h).exp());
    for i in 0..(n - 1) {
        k_edge[i] = k_fac * (4.0 * (i as f64) * h).exp();
    }
    for i in 0..n {
        let s_lo = if i == 0 { 0.0 } else { (i as f64 - 0.5) * h };
        let s_hi = if i == n - 1 {
            u_tot
        } else {
            (i as f64 + 0.5) * h
        };
        w_node[i] = 0.5 * ((2.0 * s_hi).exp() - (2.0 * s_lo).exp());
    }

    // Zero mode Rayleigh check: constant profile psi_0 = 1
    let mut zero_num = 0.0_f64;
    let mut zero_den = 0.0_f64;
    for i in 0..(n - 1) {
        let d = 1.0_f64 - 1.0_f64;
        zero_num += k_edge[i] * d * d;
    }
    for i in 0..n {
        zero_den += w_node[i];
    }
    let x0_zero_mode = (zero_num / zero_den).sqrt();

    let count_positive_lt = |x_sq: f64| -> usize {
        let mut psi = 1.0_f64;
        let mut g = 0.0_f64;
        let mut sc = 0usize;
        for i in 0..(n - 1) {
            g += x_sq * w_node[i] * psi;
            let psi_next = psi - g / k_edge[i];
            if (psi > 0.0 && psi_next <= 0.0) || (psi < 0.0 && psi_next >= 0.0) {
                sc += 1;
            }
            psi = psi_next;
            let scale = psi.abs().max(g.abs() / k_edge[i]);
            if scale > 1e50 || (scale > 0.0 && scale < 1e-50) {
                psi /= scale;
                g /= scale;
            }
        }
        let g_end = g + x_sq * w_node[n - 1] * psi;
        sc + if psi * g_end < 0.0 { 1 } else { 0 }
    };

    let mut xs = [0.0_f64; 3];
    let mut vecs: Vec<Vec<f64>> = Vec::with_capacity(3);
    let mut max_rayleigh_diff = 0.0_f64;

    for mode in 1..=3usize {
        let mut lo = 0.0_f64;
        let mut hi = 4.0_f64;
        while count_positive_lt(hi) < mode {
            hi *= 2.0;
        }
        for _ in 0..100 {
            let mid = 0.5 * (lo + hi);
            if count_positive_lt(mid) < mode {
                lo = mid;
            } else {
                hi = mid;
            }
        }
        let x_sq = 0.5 * (lo + hi);
        let x_bisect = x_sq.sqrt();

        // Matched forward-IR shooting + backward-UV Riccati eigenvector reconstruction
        // Guarantees 15-digit accuracy across all 60 warped stiffness decades with zero 1 - 1 loss
        let mut i_match = ((3.0 / h).round() as usize).clamp(1, n - 2);
        while i_match + 1 < n - 1 && x_sq * w_node[i_match] / k_edge[i_match] > 0.05 {
            i_match += 1;
        }
        let mut v = vec![0.0_f64; n];
        let mut dv = vec![0.0_f64; n - 1];
        v[0] = 1.0;
        let mut g_fwd = 0.0_f64;
        for i in 0..i_match {
            g_fwd += x_sq * w_node[i] * v[i];
            dv[i] = -g_fwd / k_edge[i];
            v[i + 1] = v[i] + dv[i];
        }
        let mut r_right = vec![0.0_f64; n - 1];
        r_right[n - 2] = -x_sq * w_node[n - 1];
        for i in ((i_match + 1)..=(n - 2)).rev() {
            let denom = 1.0 + r_right[i] / k_edge[i];
            r_right[i - 1] = r_right[i] / denom - x_sq * w_node[i];
        }
        for i in i_match..(n - 1) {
            let rr = r_right[i];
            let ki = k_edge[i];
            v[i + 1] = v[i] / (1.0 + rr / ki);
            dv[i] = -v[i] * (rr / (ki + rr));
        }

        let mut num = 0.0_f64;
        let mut den = 0.0_f64;
        for i in 0..(n - 1) {
            num += k_edge[i] * dv[i] * dv[i];
        }
        for i in 0..n {
            den += w_node[i] * v[i] * v[i];
        }
        let inv_norm = 1.0 / den.sqrt();
        for i in 0..n {
            v[i] *= inv_norm;
        }
        let x_rq = (num / den).sqrt();
        let diff = (x_bisect - x_rq).abs();
        if diff > max_rayleigh_diff {
            max_rayleigh_diff = diff;
        }
        xs[mode - 1] = x_rq;
        vecs.push(v);
    }

    // Check weighted orthogonality against zero mode and among excited modes
    let mut max_orth_err = 0.0_f64;
    let zero_norm = zero_den.sqrt();
    for m in 0..3 {
        let mut ip0 = 0.0_f64;
        for i in 0..n {
            ip0 += w_node[i] * vecs[m][i];
        }
        let err0 = (ip0 / zero_norm).abs();
        if err0 > max_orth_err {
            max_orth_err = err0;
        }
        for mp in (m + 1)..3 {
            let mut ip = 0.0_f64;
            for i in 0..n {
                ip += w_node[i] * vecs[m][i] * vecs[mp][i];
            }
            if ip.abs() > max_orth_err {
                max_orth_err = ip.abs();
            }
        }
    }

    KkRefinementRow {
        sub_steps_m,
        n_nodes: n,
        x0_zero_mode,
        x1: xs[0],
        x2: xs[1],
        x3: xs[2],
        max_rayleigh_diff,
        max_orth_err,
    }
}

#[derive(Clone, Debug)]
struct LhcBenchmarkRow {
    label: &'static str,
    k_shells: usize,
    k_ads_over_m_pl_red: f64,
    k_ads_over_m_pl_full: f64,
    gw_eps: f64,
    backreaction_ell_back: f64,
    m1_kk_tev: f64,
    m2_kk_tev: f64,
    m3_kk_tev: f64,
    m_rad_tev: f64,
    passes_kk_4p5_tev: bool,
    passes_rad_1_tev: bool,
    excluded_below_2_tev: bool,
}

fn eval_lhc_benchmark(
    label: &'static str,
    k_shells: usize,
    k_ads_over_m_pl_red: f64,
    eps: f64,
    ell_back: f64,
    x_roots: [f64; 3],
) -> LhcBenchmarkRow {
    let lam_inv_k = horo_lambda_inv().powi(k_shells as i32);
    let k_ads_gev = k_ads_over_m_pl_red * M_PL_REDUCED_GEV;
    let k_ads_over_m_pl_full = k_ads_gev / M_PL_FULL_GEV;
    let ir_scale_tev = (k_ads_gev * lam_inv_k) / 1000.0;

    let m1_kk_tev = x_roots[0] * ir_scale_tev;
    let m2_kk_tev = x_roots[1] * ir_scale_tev;
    let m3_kk_tev = x_roots[2] * ir_scale_tev;

    // Exact radion mass from V_GW''(u_*) / Lambda_phi^2 where Lambda_phi = sqrt(6) M_Pl^{red} exp(-u_*)
    // and backreaction parameter ell_back = v_IR^2 / (12 M_5^3) = (v_IR^2 / (12 k_AdS^3)) (k_AdS / M_Pl^{red})^2
    let z_plus = (4.0 + eps + (eps * (4.0 + eps)).sqrt()) / (2.0 * (2.0 + eps));
    let m_rad_sq_over_ir_sq =
        2.0 * ell_back * 2.0 * (2.0 + eps) * z_plus * eps * (eps * (4.0 + eps)).sqrt();
    let m_rad_tev = m_rad_sq_over_ir_sq.sqrt() * ir_scale_tev;

    LhcBenchmarkRow {
        label,
        k_shells,
        k_ads_over_m_pl_red,
        k_ads_over_m_pl_full,
        gw_eps: eps,
        backreaction_ell_back: ell_back,
        m1_kk_tev,
        m2_kk_tev,
        m3_kk_tev,
        m_rad_tev,
        passes_kk_4p5_tev: m1_kk_tev > 4.5,
        passes_rad_1_tev: m_rad_tev > 1.0,
        excluded_below_2_tev: m1_kk_tev < 2.0,
    }
}

// =================================================================================================
// PART B: EXACT 1-LOOP CELMASTER-DASHEN-GROSS D_4 VS Z^4 MATCHING & COVARIANT R_XI INDEPENDENCE
// =================================================================================================

#[derive(Clone, Copy, Debug)]
struct C64 {
    re: f64,
    im: f64,
}

impl C64 {
    #[inline]
    fn new(re: f64, im: f64) -> Self {
        Self { re, im }
    }
    #[inline]
    fn zero() -> Self {
        Self { re: 0.0, im: 0.0 }
    }
    #[inline]
    fn cis(theta: f64) -> Self {
        Self {
            re: theta.cos(),
            im: theta.sin(),
        }
    }
    #[inline]
    fn conj(self) -> Self {
        Self {
            re: self.re,
            im: -self.im,
        }
    }
    #[inline]
    fn norm_sq(self) -> f64 {
        self.re * self.re + self.im * self.im
    }
    #[inline]
    fn add(self, o: Self) -> Self {
        Self {
            re: self.re + o.re,
            im: self.im + o.im,
        }
    }
    #[inline]
    fn sub(self, o: Self) -> Self {
        Self {
            re: self.re - o.re,
            im: self.im - o.im,
        }
    }
    #[inline]
    fn mul(self, o: Self) -> Self {
        Self {
            re: self.re * o.re - self.im * o.im,
            im: self.re * o.im + self.im * o.re,
        }
    }
    #[inline]
    fn scale(self, s: f64) -> Self {
        Self {
            re: self.re * s,
            im: self.im * s,
        }
    }
}

#[derive(Clone, Debug)]
struct PlaqEdge {
    link: usize,
    sign: f64,
    mid: [f64; 4],
    beta: f64,
}

#[derive(Clone, Debug)]
struct Plaquette {
    edges: Vec<PlaqEdge>,
}

#[derive(Clone, Debug)]
struct LatticeSpec {
    n_links: usize,
    v_cell: f64,
    c_l: f64,
    c_gf: f64,
    k_p_exact: f64,
    roots: Vec<[f64; 4]>,
    alpha: Vec<f64>,
    plaquettes: Vec<Plaquette>,
}

#[inline]
fn dot4(a: &[f64; 4], b: &[f64; 4]) -> f64 {
    a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3]
}

fn build_z4_spec() -> LatticeSpec {
    let roots = vec![
        [1.0, 0.0, 0.0, 0.0],
        [0.0, 1.0, 0.0, 0.0],
        [0.0, 0.0, 1.0, 0.0],
        [0.0, 0.0, 0.0, 1.0],
    ];
    let alpha = vec![1.0, 0.0, 0.0, 0.0];
    let mut plaquettes = Vec::new();
    for mu in 0..4 {
        for nu in (mu + 1)..4 {
            let r_mu = roots[mu];
            let r_nu = roots[nu];
            let edges = vec![
                PlaqEdge {
                    link: mu,
                    sign: 1.0,
                    mid: [0.5 * r_mu[0], 0.5 * r_mu[1], 0.5 * r_mu[2], 0.5 * r_mu[3]],
                    beta: alpha[mu],
                },
                PlaqEdge {
                    link: nu,
                    sign: 1.0,
                    mid: [
                        r_mu[0] + 0.5 * r_nu[0],
                        r_mu[1] + 0.5 * r_nu[1],
                        r_mu[2] + 0.5 * r_nu[2],
                        r_mu[3] + 0.5 * r_nu[3],
                    ],
                    beta: alpha[nu],
                },
                PlaqEdge {
                    link: mu,
                    sign: -1.0,
                    mid: [
                        r_nu[0] + 0.5 * r_mu[0],
                        r_nu[1] + 0.5 * r_mu[1],
                        r_nu[2] + 0.5 * r_mu[2],
                        r_nu[3] + 0.5 * r_mu[3],
                    ],
                    beta: -alpha[mu],
                },
                PlaqEdge {
                    link: nu,
                    sign: -1.0,
                    mid: [0.5 * r_nu[0], 0.5 * r_nu[1], 0.5 * r_nu[2], 0.5 * r_nu[3]],
                    beta: -alpha[nu],
                },
            ];
            plaquettes.push(Plaquette { edges });
        }
    }
    assert_eq!(plaquettes.len(), 6);
    LatticeSpec {
        n_links: 4,
        v_cell: 1.0,
        c_l: 1.0,
        c_gf: 1.0,
        k_p_exact: 0.25,
        roots,
        alpha,
        plaquettes,
    }
}

fn build_d4_spec() -> LatticeSpec {
    let mut roots: Vec<[f64; 4]> = Vec::with_capacity(12);
    for mu in 0..4 {
        for nu in (mu + 1)..4 {
            let mut rp = [0.0; 4];
            rp[mu] = 1.0;
            rp[nu] = 1.0;
            roots.push(rp);
            let mut rm = [0.0; 4];
            rm[mu] = 1.0;
            rm[nu] = -1.0;
            roots.push(rm);
        }
    }
    assert_eq!(roots.len(), 12);
    let alpha: Vec<f64> = roots.iter().map(|r| r[0]).collect();

    let find_root = |v: [f64; 4]| -> (usize, f64) {
        for (idx, r) in roots.iter().enumerate() {
            if (r[0] - v[0]).abs() < 1e-12
                && (r[1] - v[1]).abs() < 1e-12
                && (r[2] - v[2]).abs() < 1e-12
                && (r[3] - v[3]).abs() < 1e-12
            {
                return (idx, 1.0);
            }
            if (r[0] + v[0]).abs() < 1e-12
                && (r[1] + v[1]).abs() < 1e-12
                && (r[2] + v[2]).abs() < 1e-12
                && (r[3] + v[3]).abs() < 1e-12
            {
                return (idx, -1.0);
            }
        }
        panic!("vector {:?} is not a D_4 root", v);
    };

    // 32 canonical unoriented triangles per site (96 triangular faces around each 24-cell)
    let mut plaquettes = Vec::new();
    let mut deg = [0usize; 12];
    for i in 0..12 {
        for j in (i + 1)..12 {
            let r1 = roots[i];
            let r2 = roots[j];
            let dot = dot4(&r1, &r2);
            if (dot - 1.0).abs() < 1e-12 {
                let diff = [r2[0] - r1[0], r2[1] - r1[1], r2[2] - r1[2], r2[3] - r1[3]];
                let (idx2, sgn2) = find_root(diff);
                deg[i] += 1;
                deg[idx2] += 1;
                deg[j] += 1;
                let edges = vec![
                    PlaqEdge {
                        link: i,
                        sign: 1.0,
                        mid: [0.5 * r1[0], 0.5 * r1[1], 0.5 * r1[2], 0.5 * r1[3]],
                        beta: alpha[i],
                    },
                    PlaqEdge {
                        link: idx2,
                        sign: sgn2,
                        mid: [
                            0.5 * (r1[0] + r2[0]),
                            0.5 * (r1[1] + r2[1]),
                            0.5 * (r1[2] + r2[2]),
                            0.5 * (r1[3] + r2[3]),
                        ],
                        beta: sgn2 * alpha[idx2],
                    },
                    PlaqEdge {
                        link: j,
                        sign: -1.0,
                        mid: [0.5 * r2[0], 0.5 * r2[1], 0.5 * r2[2], 0.5 * r2[3]],
                        beta: -alpha[j],
                    },
                ];
                plaquettes.push(Plaquette { edges });
            }
        }
    }
    assert_eq!(plaquettes.len(), 32);
    for (a, &d) in deg.iter().enumerate() {
        assert_eq!(d, 8, "link {} has triangle incidence {} != 8", a, d);
    }

    LatticeSpec {
        n_links: 12,
        v_cell: 2.0,
        c_l: 0.5,
        c_gf: 1.0 / 18.0,
        k_p_exact: 11.0 / 32.0,
        roots,
        alpha,
        plaquettes,
    }
}

const D4_POS_ROOTS: [[f64; 4]; 12] = [
    [1.0, 1.0, 0.0, 0.0],
    [1.0, -1.0, 0.0, 0.0],
    [1.0, 0.0, 1.0, 0.0],
    [1.0, 0.0, -1.0, 0.0],
    [1.0, 0.0, 0.0, 1.0],
    [1.0, 0.0, 0.0, -1.0],
    [0.0, 1.0, 1.0, 0.0],
    [0.0, 1.0, -1.0, 0.0],
    [0.0, 1.0, 0.0, 1.0],
    [0.0, 1.0, 0.0, -1.0],
    [0.0, 0.0, 1.0, 1.0],
    [0.0, 0.0, 1.0, -1.0],
];

/// Exact cancellation-free normalized 4D D_4 lattice dispersion K_{D_4}(k) / c_kin with c_kin = 2,
/// using 1 - cos(r . k) = 2 sin^2(r . k / 2) over the 12 positive D_4 roots:
/// K_{D_4}(k) / 2 = (2 / 3) sum_{r in R_{12}^+} sin^2(r . k / 2) = k^2 - (1 / 12) (k^2)^2 + O(k^6).
fn k_d4_over_ckin(k: [f64; 4]) -> f64 {
    let mut sum = 0.0_f64;
    for r in &D4_POS_ROOTS {
        let t = 0.5 * (r[0] * k[0] + r[1] * k[1] + r[2] * k[2] + r[3] * k[3]);
        let s = t.sin();
        sum += s * s;
    }
    (2.0 / 3.0) * sum
}

/// Exact cancellation-free O(k^4) coefficient (K_{D_4}(k)/2 - k^2) / (k^2)^2 using the exact
/// D_4 2-design identity sum_{r in R_{12}^+} (r . k / 2)^2 = (3 / 2) k^2:
/// K_{D_4}(k)/2 - k^2 = (2 / 3) sum_{r in R_{12}^+} (sin(t) - t) * (sin(t) + t).
fn d4_c4_direct(k: [f64; 4]) -> f64 {
    let k2 = k[0] * k[0] + k[1] * k[1] + k[2] * k[2] + k[3] * k[3];
    let mut sum = 0.0_f64;
    for r in &D4_POS_ROOTS {
        let t = 0.5 * (r[0] * k[0] + r[1] * k[1] + r[2] * k[2] + r[3] * k[3]);
        let s = t.sin();
        sum += (s - t) * (s + t);
    }
    ((2.0 / 3.0) * sum) / (k2 * k2)
}

/// Exact cancellation-free O(k^4) coefficient (K_{Z^4}(k) - k^2) / (k^2)^2 using
/// K_{Z^4}(k) - k^2 = 4 sum_mu (sin(k_mu / 2) - k_mu / 2) * (sin(k_mu / 2) + k_mu / 2).
fn z4_c4_direct(k: [f64; 4]) -> f64 {
    let k2 = k[0] * k[0] + k[1] * k[1] + k[2] * k[2] + k[3] * k[3];
    let mut sum = 0.0_f64;
    for &ki in &k {
        let t = 0.5 * ki;
        let s = t.sin();
        sum += (s - t) * (s + t);
    }
    (4.0 * sum) / (k2 * k2)
}

#[derive(Clone, Debug)]
struct SmallKIsotropyCheck {
    probe_norm: f64,
    d4_continuum_ratio_axial: f64,
    d4_continuum_ratio_diag: f64,
    d4_c4_axial: f64,
    d4_c4_diag: f64,
    d4_c4_face: f64,
    d4_o4_anisotropy_err: f64,
    z4_c4_axial: f64,
    z4_c4_diag: f64,
    z4_cubic_anisotropy: f64,
}

fn check_small_k_isotropy() -> SmallKIsotropyCheck {
    let eps = 1e-3_f64;
    let k2 = eps * eps;
    let dir_ax = [1.0, 0.0, 0.0, 0.0];
    let dir_dg = [0.5, 0.5, 0.5, 0.5];
    let dir_fc = [1.0 / SQRT_2, 1.0 / SQRT_2, 0.0, 0.0];

    let scale_dir = |d: [f64; 4], s: f64| [d[0] * s, d[1] * s, d[2] * s, d[3] * s];
    let d4_ax = k_d4_over_ckin(scale_dir(dir_ax, eps));
    let d4_dg = k_d4_over_ckin(scale_dir(dir_dg, eps));

    // Richardson extrapolation across |k| = 2e-2 and 1e-2 cancels the O(k^6) W(F_4) harmonic term
    // while keeping sin(t) - t well above floating-point rounding noise.
    let e1 = 2e-2_f64;
    let e2 = 1e-2_f64;
    let rich_d4 = |d: [f64; 4]| {
        let c1 = d4_c4_direct(scale_dir(d, e1));
        let c2 = d4_c4_direct(scale_dir(d, e2));
        (4.0 * c2 - c1) / 3.0
    };
    let rich_z4 = |d: [f64; 4]| {
        let c1 = z4_c4_direct(scale_dir(d, e1));
        let c2 = z4_c4_direct(scale_dir(d, e2));
        (4.0 * c2 - c1) / 3.0
    };

    let d4_c4_axial = rich_d4(dir_ax);
    let d4_c4_diag = rich_d4(dir_dg);
    let d4_c4_face = rich_d4(dir_fc);
    let d4_o4_anisotropy_err = (d4_c4_axial - d4_c4_diag)
        .abs()
        .max((d4_c4_axial - d4_c4_face).abs());

    let z4_c4_axial = rich_z4(dir_ax);
    let z4_c4_diag = rich_z4(dir_dg);
    let z4_cubic_anisotropy = (z4_c4_axial - z4_c4_diag).abs();

    SmallKIsotropyCheck {
        probe_norm: eps,
        d4_continuum_ratio_axial: d4_ax / k2,
        d4_continuum_ratio_diag: d4_dg / k2,
        d4_c4_axial,
        d4_c4_diag,
        d4_c4_face,
        d4_o4_anisotropy_err,
        z4_c4_axial,
        z4_c4_diag,
        z4_cubic_anisotropy,
    }
}

/// Exact Cholesky inversion of an n x n real symmetric positive-definite matrix.
fn invert_spd_real(n: usize, a: &[f64]) -> Vec<f64> {
    let mut l = vec![0.0_f64; n * n];
    for i in 0..n {
        for j in 0..=i {
            let mut sum = a[i * n + j];
            for k in 0..j {
                sum -= l[i * n + k] * l[j * n + k];
            }
            if i == j {
                assert!(sum > 1e-15, "non-SPD pivot {} at diag {}", sum, i);
                l[i * n + j] = sum.sqrt();
            } else {
                l[i * n + j] = sum / l[j * n + j];
            }
        }
    }
    let mut inv = vec![0.0_f64; n * n];
    let mut y = vec![0.0_f64; n];
    for col in 0..n {
        for i in 0..n {
            let mut s = if i == col { 1.0 } else { 0.0 };
            for k in 0..i {
                s -= l[i * n + k] * y[k];
            }
            y[i] = s / l[i * n + i];
        }
        for i in (0..n).rev() {
            let mut s = y[i];
            for k in (i + 1)..n {
                s -= l[k * n + i] * inv[k * n + col];
            }
            inv[i * n + col] = s / l[i * n + i];
        }
    }
    inv
}

/// Build real symmetric free Yang-Mills operator M_0^{YM}(p) and Feynman-gauge M_0(p, xi = 1).
fn build_m0_real(spec: &LatticeSpec, p: [f64; 4]) -> (Vec<f64>, Vec<f64>, Vec<f64>) {
    let n = spec.n_links;
    let mut ym = vec![0.0_f64; n * n];
    for pl in &spec.plaquettes {
        let m = pl.edges.len();
        let mut phase_re = [0.0_f64; 4];
        let mut phase_im = [0.0_f64; 4];
        for l in 0..m {
            let ang = dot4(&p, &pl.edges[l].mid);
            phase_re[l] = ang.cos();
            phase_im[l] = ang.sin();
        }
        for l in 0..m {
            let a = pl.edges[l].link;
            ym[a * n + a] += spec.c_l;
        }
        for l in 0..m {
            let al = pl.edges[l].link;
            let sl = pl.edges[l].sign;
            for lp in (l + 1)..m {
                let alp = pl.edges[lp].link;
                let slp = pl.edges[lp].sign;
                let c_re = phase_re[l] * phase_re[lp] + phase_im[l] * phase_im[lp];
                let val = spec.c_l * sl * slp * c_re;
                ym[alp * n + al] += val;
                ym[al * n + alp] += val;
            }
        }
    }
    let mut full = ym.clone();
    let mut d = vec![0.0_f64; n];
    for a in 0..n {
        d[a] = 2.0 * (0.5 * dot4(&p, &spec.roots[a])).sin();
    }
    for a in 0..n {
        for b in 0..n {
            full[a * n + b] += spec.c_gf * d[a] * d[b];
        }
    }
    (ym, full, d)
}

/// Build covariant R_xi propagator D(p, xi) = D(p, 1) + (xi - 1) * (d d^T) / (c_gf ||d||^4).
/// Exact for all xi >= 0 including Landau gauge xi = 0 (Moore-Penrose pseudoinverse D_perp).
fn shift_propagator_xi(
    n: usize,
    c_gf: f64,
    d_feynman: &[f64],
    d_vec: &[f64],
    xi: f64,
) -> Vec<f64> {
    let mut d_norm_sq = 0.0_f64;
    for a in 0..n {
        d_norm_sq += d_vec[a] * d_vec[a];
    }
    let coeff = (xi - 1.0) / (c_gf * d_norm_sq * d_norm_sq);
    let mut out = d_feynman.to_vec();
    for a in 0..n {
        for b in 0..n {
            out[a * n + b] += coeff * d_vec[a] * d_vec[b];
        }
    }
    out
}

/// Check exact gauge invariance K^{YM}(p) d(p) = 0, equipartition Tr(K^{YM} D(p, 1)) = n_links - 1,
/// and exact plaquette tadpole xi-independence |K_P(p, 1) - K_P(p, 0)| < 1e-14,
/// where K_P(p, xi) = Tr(K^{YM}(p) D(p, xi)) / (2 N_P c_l) = (n_links - 1) / (2 N_P c_l).
fn check_propagator_and_tadpole_xi(spec: &LatticeSpec) -> (f64, f64, f64) {
    let test_ps = [
        [0.31, -0.73, 1.17, 0.49],
        [1.23, 0.57, -1.89, 2.05],
        [0.11, 0.13, 0.17, 0.19],
        [2.71, -1.41, 0.83, -2.29],
    ];
    let n = spec.n_links;
    let target_tr = (n - 1) as f64;
    let kp_norm = 2.0 * (spec.plaquettes.len() as f64) * spec.c_l;
    let mut max_gauge_err = 0.0_f64;
    let mut max_equip_err = 0.0_f64;
    let mut max_xi_diff = 0.0_f64;

    for &p in &test_ps {
        let (ym, full, d) = build_m0_real(spec, p);
        let d_xi1 = invert_spd_real(n, &full);
        let d_xi0 = shift_propagator_xi(n, spec.c_gf, &d_xi1, &d, 0.0);

        for a in 0..n {
            let mut s = 0.0_f64;
            for b in 0..n {
                s += ym[a * n + b] * d[b];
            }
            max_gauge_err = max_gauge_err.max(s.abs());
        }
        let mut tr1 = 0.0_f64;
        let mut tr0 = 0.0_f64;
        for a in 0..n {
            for b in 0..n {
                tr1 += ym[a * n + b] * d_xi1[b * n + a];
                tr0 += ym[a * n + b] * d_xi0[b * n + a];
            }
        }
        let kp1 = tr1 / kp_norm;
        let kp0 = tr0 / kp_norm;
        max_equip_err = max_equip_err.max((tr1 - target_tr).abs());
        max_xi_diff = max_xi_diff.max((kp1 - kp0).abs());
    }
    (max_gauge_err, max_equip_err, max_xi_diff)
}

struct PrecompPlaq {
    phi_norm_sq: f64,
    pairs: Vec<(usize, usize, C64, f64)>,
}

struct PrecompBg {
    k: [f64; 4],
    c_cl: f64,
    plaqs: Vec<PrecompPlaq>,
}

fn precompute_bg(spec: &LatticeSpec, k: [f64; 4]) -> PrecompBg {
    let mut plaqs = Vec::with_capacity(spec.plaquettes.len());
    let mut sum_phi_sq = 0.0_f64;
    for p in &spec.plaquettes {
        let m = p.edges.len();
        let mut e_phases = Vec::with_capacity(m);
        for e in &p.edges {
            e_phases.push(C64::cis(dot4(&k, &e.mid)).scale(e.beta));
        }
        let mut phi = C64::zero();
        for &ep in &e_phases {
            phi = phi.add(ep);
        }
        let phi_ns = phi.norm_sq();
        sum_phi_sq += 2.0 * phi_ns;

        let mut thetas = Vec::with_capacity(m);
        let mut acc = C64::zero();
        for l in 0..m {
            thetas.push(acc.add(e_phases[l].scale(0.5)));
            acc = acc.add(e_phases[l]);
        }

        let mut pairs = Vec::with_capacity(m * (m - 1) / 2);
        for l in 0..m {
            for lp in (l + 1)..m {
                let d_llp = phi.scale(0.5).add(thetas[l]).sub(thetas[lp]);
                pairs.push((l, lp, d_llp, d_llp.norm_sq()));
            }
        }
        plaqs.push(PrecompPlaq {
            phi_norm_sq: phi_ns,
            pairs,
        });
    }
    let c_cl = 0.5 * spec.c_l * sum_phi_sq;
    PrecompBg { k, c_cl, plaqs }
}

/// Evaluate exact 1-loop background-field integrand at momentum p for Feynman gauge (xi = 1).
fn eval_point_bf_feynman(spec: &LatticeSpec, bg: &PrecompBg, p: [f64; 4]) -> (f64, f64) {
    let n = spec.n_links;
    let pk = [
        p[0] + bg.k[0],
        p[1] + bg.k[1],
        p[2] + bg.k[2],
        p[3] + bg.k[3],
    ];
    let (_, m0_p, _) = build_m0_real(spec, p);
    let (_, m0_pk, _) = build_m0_real(spec, pk);
    let d_p = invert_spd_real(n, &m0_p);
    let d_pk = invert_spd_real(n, &m0_pk);

    let mut w0_re = vec![0.0_f64; n * n];
    let mut v_plus = vec![C64::zero(); n * n];

    for (pl, pre) in spec.plaquettes.iter().zip(bg.plaqs.iter()) {
        let m = pl.edges.len();
        let mut ep_p = [C64::zero(); 4];
        let mut ep_pk = [C64::zero(); 4];
        for l in 0..m {
            ep_p[l] = C64::cis(dot4(&p, &pl.edges[l].mid));
            ep_pk[l] = C64::cis(dot4(&pk, &pl.edges[l].mid));
        }
        for &(l, lp, d_llp, d_ns) in &pre.pairs {
            let al = pl.edges[l].link;
            let alp = pl.edges[lp].link;
            let s = pl.edges[l].sign * pl.edges[lp].sign;
            let diff_p = ep_p[l].mul(ep_p[lp].conj());
            let w_val = -spec.c_l * (d_ns - 0.25 * pre.phi_norm_sq) * s * diff_p.re;
            w0_re[alp * n + al] += w_val;
            w0_re[al * n + alp] += w_val;

            let i_d = C64::new(-d_llp.im, d_llp.re).scale(spec.c_l * s);
            let t1 = i_d.mul(ep_p[l].mul(ep_pk[lp].conj()));
            v_plus[alp * n + al] = v_plus[alp * n + al].add(t1);
            let t2 = i_d.scale(-1.0).mul(ep_p[lp].mul(ep_pk[l].conj()));
            v_plus[al * n + alp] = v_plus[al * n + alp].add(t2);
        }
    }

    let mut d0_p = [0.0_f64; 12];
    let mut d0_pk = [0.0_f64; 12];
    let mut dp_p = [0.0_f64; 12];
    let mut dm_p = [0.0_f64; 12];
    let mut dm_pk = [0.0_f64; 12];
    for a in 0..n {
        let pr = dot4(&p, &spec.roots[a]);
        let pkr = dot4(&pk, &spec.roots[a]);
        let pmkr = pr - dot4(&bg.k, &spec.roots[a]);
        d0_p[a] = 2.0 * (0.5 * pr).sin();
        d0_pk[a] = 2.0 * (0.5 * pkr).sin();
        dp_p[a] = spec.alpha[a] * (0.5 * pkr).cos();
        dm_p[a] = spec.alpha[a] * (0.5 * pmkr).cos();
        dm_pk[a] = spec.alpha[a] * (0.5 * pr).cos();
    }
    for a in 0..n {
        for b in 0..n {
            let w_gf = spec.c_gf
                * (-0.25 * (spec.alpha[a] * spec.alpha[a] + spec.alpha[b] * spec.alpha[b])
                    * d0_p[a]
                    * d0_p[b]
                    + dp_p[a] * dp_p[b]
                    + dm_p[a] * dm_p[b]);
            w0_re[a * n + b] += w_gf;
            let v_gf = spec.c_gf * (d0_pk[a] * dp_p[b] + dm_pk[a] * d0_p[b]);
            v_plus[a * n + b].re += v_gf;
        }
    }

    let mut g_tad = 0.0_f64;
    for a in 0..n {
        for b in 0..n {
            g_tad += d_p[a * n + b] * w0_re[b * n + a];
        }
    }

    let mut b_mat = vec![C64::zero(); n * n];
    for c in 0..n {
        for a in 0..n {
            let mut s = C64::zero();
            for j in 0..n {
                s = s.add(v_plus[j * n + a].scale(d_pk[c * n + j]));
            }
            b_mat[c * n + a] = s;
        }
    }
    let mut g_bub = 0.0_f64;
    for a in 0..n {
        for b in 0..n {
            let dp_ab = d_p[a * n + b];
            let mut inner = 0.0_f64;
            for c in 0..n {
                let vcb = v_plus[c * n + b];
                let bca = b_mat[c * n + a];
                inner += vcb.re * bca.re + vcb.im * bca.im;
            }
            g_bub += dp_ab * inner;
        }
    }

    let mut g0_p = 0.0_f64;
    let mut g0_pk = 0.0_f64;
    let mut g_plus = 0.0_f64;
    let mut g_20 = 0.0_f64;
    for a in 0..n {
        let pr = dot4(&p, &spec.roots[a]);
        let pkr = dot4(&pk, &spec.roots[a]);
        let pmid = 0.5 * (pr + pkr);
        g0_p += 2.0 - 2.0 * pr.cos();
        g0_pk += 2.0 - 2.0 * pkr.cos();
        g_plus += 2.0 * spec.alpha[a] * pmid.sin();
        g_20 += 2.0 * spec.alpha[a] * spec.alpha[a] * pr.cos();
    }
    let gh_tad = g_20 / g0_p;
    let gh_bub = (g_plus * g_plus) / (g0_p * g0_pk);

    let c_lap = if spec.n_links == 4 { 1.0 } else { 6.0 };
    let scalar_bub = 1.0 / ((g0_p / c_lap) * (g0_pk / c_lap));
    let dw = (g_tad - g_bub) - 2.0 * (gh_tad - gh_bub);
    (dw, scalar_bub)
}

/// Evaluate exact 1-loop background-field integrand across four covariant R_xi values
/// [0.5, 1.0, 2.0, 3.0] with a single Cholesky inversion per momentum point and zero inner heap
/// allocations (stack buffers sized for n <= 12).
fn eval_point_bf_multi_xi(spec: &LatticeSpec, bg: &PrecompBg, p: [f64; 4]) -> [f64; 4] {
    let n = spec.n_links;
    assert!(n <= 12);
    let pk = [
        p[0] + bg.k[0],
        p[1] + bg.k[1],
        p[2] + bg.k[2],
        p[3] + bg.k[3],
    ];
    let (_, m0_p, dvec_p) = build_m0_real(spec, p);
    let (_, m0_pk, dvec_pk) = build_m0_real(spec, pk);
    let d_p1 = invert_spd_real(n, &m0_p);
    let d_pk1 = invert_spd_real(n, &m0_pk);

    let mut d_norm_sq_p = 0.0_f64;
    let mut d_norm_sq_pk = 0.0_f64;
    for a in 0..n {
        d_norm_sq_p += dvec_p[a] * dvec_p[a];
        d_norm_sq_pk += dvec_pk[a] * dvec_pk[a];
    }
    let inv_cgf_d4_p = 1.0 / (spec.c_gf * d_norm_sq_p * d_norm_sq_p);
    let inv_cgf_d4_pk = 1.0 / (spec.c_gf * d_norm_sq_pk * d_norm_sq_pk);

    let mut w_ym = [0.0_f64; 144];
    let mut v_ym = [C64::zero(); 144];
    for (pl, pre) in spec.plaquettes.iter().zip(bg.plaqs.iter()) {
        let m = pl.edges.len();
        let mut ep_p = [C64::zero(); 4];
        let mut ep_pk = [C64::zero(); 4];
        for l in 0..m {
            ep_p[l] = C64::cis(dot4(&p, &pl.edges[l].mid));
            ep_pk[l] = C64::cis(dot4(&pk, &pl.edges[l].mid));
        }
        for &(l, lp, d_llp, d_ns) in &pre.pairs {
            let al = pl.edges[l].link;
            let alp = pl.edges[lp].link;
            let s = pl.edges[l].sign * pl.edges[lp].sign;
            let diff_p = ep_p[l].mul(ep_p[lp].conj());
            let w_val = -spec.c_l * (d_ns - 0.25 * pre.phi_norm_sq) * s * diff_p.re;
            w_ym[alp * n + al] += w_val;
            w_ym[al * n + alp] += w_val;

            let i_d = C64::new(-d_llp.im, d_llp.re).scale(spec.c_l * s);
            let t1 = i_d.mul(ep_p[l].mul(ep_pk[lp].conj()));
            v_ym[alp * n + al] = v_ym[alp * n + al].add(t1);
            let t2 = i_d.scale(-1.0).mul(ep_p[lp].mul(ep_pk[l].conj()));
            v_ym[al * n + alp] = v_ym[al * n + alp].add(t2);
        }
    }

    let mut dp_p = [0.0_f64; 12];
    let mut dm_p = [0.0_f64; 12];
    let mut dm_pk = [0.0_f64; 12];
    for a in 0..n {
        let pr = dot4(&p, &spec.roots[a]);
        let pkr = dot4(&pk, &spec.roots[a]);
        let pmkr = pr - dot4(&bg.k, &spec.roots[a]);
        dp_p[a] = spec.alpha[a] * (0.5 * pkr).cos();
        dm_p[a] = spec.alpha[a] * (0.5 * pmkr).cos();
        dm_pk[a] = spec.alpha[a] * (0.5 * pr).cos();
    }
    let mut w_gf = [0.0_f64; 144];
    let mut v_gf = [0.0_f64; 144];
    for a in 0..n {
        for b in 0..n {
            w_gf[a * n + b] = spec.c_gf
                * (-0.25 * (spec.alpha[a] * spec.alpha[a] + spec.alpha[b] * spec.alpha[b])
                    * dvec_p[a]
                    * dvec_p[b]
                    + dp_p[a] * dp_p[b]
                    + dm_p[a] * dm_p[b]);
            v_gf[a * n + b] = spec.c_gf * (dvec_pk[a] * dp_p[b] + dm_pk[a] * dvec_p[b]);
        }
    }

    let mut g0_p = 0.0_f64;
    let mut g0_pk = 0.0_f64;
    let mut g_plus = 0.0_f64;
    let mut g_20 = 0.0_f64;
    for a in 0..n {
        let pr = dot4(&p, &spec.roots[a]);
        let pkr = dot4(&pk, &spec.roots[a]);
        let pmid = 0.5 * (pr + pkr);
        g0_p += 2.0 - 2.0 * pr.cos();
        g0_pk += 2.0 - 2.0 * pkr.cos();
        g_plus += 2.0 * spec.alpha[a] * pmid.sin();
        g_20 += 2.0 * spec.alpha[a] * spec.alpha[a] * pr.cos();
    }
    let gh_term = 2.0 * (g_20 / g0_p - (g_plus * g_plus) / (g0_p * g0_pk));

    let xis = [0.5_f64, 1.0, 2.0, 3.0];
    let mut out = [0.0_f64; 4];
    let mut dp = [0.0_f64; 144];
    let mut dpk = [0.0_f64; 144];
    let mut b_mat = [C64::zero(); 144];
    for (idx, &xi) in xis.iter().enumerate() {
        let inv_xi = 1.0 / xi;
        let coeff_p = (xi - 1.0) * inv_cgf_d4_p;
        let coeff_pk = (xi - 1.0) * inv_cgf_d4_pk;
        for a in 0..n {
            let da_p = dvec_p[a];
            let da_pk = dvec_pk[a];
            for b in 0..n {
                dp[a * n + b] = d_p1[a * n + b] + coeff_p * da_p * dvec_p[b];
                dpk[a * n + b] = d_pk1[a * n + b] + coeff_pk * da_pk * dvec_pk[b];
            }
        }

        let mut g_tad = 0.0_f64;
        for a in 0..n {
            for b in 0..n {
                g_tad += dp[a * n + b] * (w_ym[b * n + a] + inv_xi * w_gf[b * n + a]);
            }
        }
        for c in 0..n {
            for a in 0..n {
                let mut sr = 0.0_f64;
                let mut si = 0.0_f64;
                for j in 0..n {
                    let d_cj = dpk[c * n + j];
                    sr += (v_ym[j * n + a].re + inv_xi * v_gf[j * n + a]) * d_cj;
                    si += v_ym[j * n + a].im * d_cj;
                }
                b_mat[c * n + a] = C64::new(sr, si);
            }
        }
        let mut g_bub = 0.0_f64;
        for a in 0..n {
            for b in 0..n {
                let dp_ab = dp[a * n + b];
                let mut inner = 0.0_f64;
                for c in 0..n {
                    let vcb_re = v_ym[c * n + b].re + inv_xi * v_gf[c * n + b];
                    let vcb_im = v_ym[c * n + b].im;
                    let bca = b_mat[c * n + a];
                    inner += vcb_re * bca.re + vcb_im * bca.im;
                }
                g_bub += dp_ab * inner;
            }
        }
        out[idx] = (g_tad - g_bub) - gh_term;
    }
    out
}

#[derive(Clone, Debug)]
struct XiSweepResult {
    l_size: usize,
    pole_residual: f64,
    xi_coeff_a: f64,
    xi_coeff_b: f64,
    pi_xi1: f64,
    pi_xi0_landau: f64,
}

/// Multi-threaded 4D torus integration at commensurate lattice momentum kappa = 2*pi*m/L across
/// xi = [0.5, 1.0, 2.0, 3.0], verifying exact 1/xi pole cancellation (< 1e-11) and extracting the
/// Landau-gauge xi = 0 value via exact quadratic polynomial in (xi - 1).
fn integrate_bf_xi_sweep(
    spec: &LatticeSpec,
    l_size: usize,
    kappa: f64,
    num_threads: usize,
) -> XiSweepResult {
    let half = l_size / 2;
    let k = [0.0, kappa, 0.0, 0.0];
    let bg = Arc::new(precompute_bg(spec, k));
    let spec_arc = Arc::new(spec.clone());
    let threads = num_threads.max(1).min(half);

    let mut handles = Vec::with_capacity(threads);
    for tid in 0..threads {
        let sp = Arc::clone(&spec_arc);
        let bg_t = Arc::clone(&bg);
        handles.push(thread::spawn(move || {
            let mut sums = [0.0_f64; 4];
            let step = 2.0 * PI / (l_size as f64);
            let mut i0 = tid;
            while i0 < half {
                let p0 = ((i0 as f64) + 0.5) * step;
                for i1 in 0..l_size {
                    let p1 = ((i1 as f64) + 0.5) * step - PI;
                    for i2 in 0..half {
                        let p2 = ((i2 as f64) + 0.5) * step;
                        for i3 in i2..half {
                            let p3 = ((i3 as f64) + 0.5) * step;
                            let w = if i2 == i3 { 8.0 } else { 16.0 };
                            let vals = eval_point_bf_multi_xi(&sp, &bg_t, [p0, p1, p2, p3]);
                            for q in 0..4 {
                                sums[q] += w * vals[q];
                            }
                        }
                    }
                }
                i0 += threads;
            }
            sums
        }));
    }

    let mut tot = [0.0_f64; 4];
    for h in handles {
        let s = h.join().expect("xi worker panicked");
        for q in 0..4 {
            tot[q] += s[q];
        }
    }
    let n4 = (l_size as f64).powi(4);
    let pis = [
        0.5 * (tot[0] / n4) / bg.c_cl,
        0.5 * (tot[1] / n4) / bg.c_cl,
        0.5 * (tot[2] / n4) / bg.c_cl,
        0.5 * (tot[3] / n4) / bg.c_cl,
    ];
    let scale = 16.0 * PI * PI;
    let d05 = (pis[0] - pis[1]) * scale;
    let d20 = (pis[2] - pis[1]) * scale;
    let d30 = (pis[3] - pis[1]) * scale;

    // Exact 1/xi pole check: if pole C_{-1} = 0, then f(t) = a t + b t^2 for t = xi - 1
    let b1 = 0.5 * (d30 - 2.0 * d20);
    let b2 = (d20 + 2.0 * d05) / 1.5;
    let pole_residual = (b1 - b2).abs();
    let a = d20 - b1;
    let pi_xi0_landau = pis[1] + (-a + b1) / scale;

    XiSweepResult {
        l_size,
        pole_residual,
        xi_coeff_a: a,
        xi_coeff_b: b1,
        pi_xi1: pis[1],
        pi_xi0_landau,
    }
}

#[derive(Clone, Debug)]
struct XiContinuumResult {
    finest_l_size: usize,
    max_pole_residual: f64,
    xi_coeff_a: f64,
    xi_coeff_b: f64,
    lat_landau_shift_16pi2: f64,
    lat_landau_shift_pi: f64,
    raw_pi_xi1_finest: f64,
    raw_pi_xi0_landau_finest: f64,
}

/// Continuum-extrapolated covariant R_xi gauge-parameter sweep on commensurate torus momenta
/// kappa = 2*pi*m / L (preserving exact discrete translation invariance p -> p + k so the 1/xi
/// pole cancels to < 1e-11 on every grid), extrapolating L -> inf in 1/L^2 for each kappa and
/// then kappa^2 -> 0 via the 1-loop Symanzik form c_0 + A k^2 + B k^2 ln(k^2).
fn extrapolate_bf_xi_continuum(
    spec: &LatticeSpec,
    mode: &str,
    num_threads: usize,
) -> XiContinuumResult {
    let schedule: Vec<(f64, Vec<usize>)> = if mode == "full" {
        vec![
            (PI / 3.0, vec![12, 18, 24]),
            (PI / 4.0, vec![16, 24, 32]),
            (PI / 5.0, vec![20, 30, 40]),
        ]
    } else {
        vec![(PI / 3.0, vec![12, 18]), (PI / 4.0, vec![16, 24])]
    };

    let mut max_pole_residual = 0.0_f64;
    let mut a_k_pts = Vec::with_capacity(schedule.len());
    let mut b_k_pts = Vec::with_capacity(schedule.len());
    let mut finest_l_size = 0usize;
    let mut raw_pi_xi1_finest = 0.0_f64;
    let mut raw_pi_xi0_landau_finest = 0.0_f64;

    for (kap, grids) in &schedule {
        let mut a_l_pts = Vec::with_capacity(grids.len());
        let mut b_l_pts = Vec::with_capacity(grids.len());
        for &l_sz in grids {
            let r = integrate_bf_xi_sweep(spec, l_sz, *kap, num_threads);
            if r.pole_residual > max_pole_residual {
                max_pole_residual = r.pole_residual;
            }
            let inv_l2 = 1.0 / ((l_sz * l_sz) as f64);
            a_l_pts.push((inv_l2, r.xi_coeff_a));
            b_l_pts.push((inv_l2, r.xi_coeff_b));
            finest_l_size = r.l_size;
            raw_pi_xi1_finest = r.pi_xi1;
            raw_pi_xi0_landau_finest = r.pi_xi0_landau;
        }
        a_k_pts.push((kap * kap, neville_extrapolate(&a_l_pts)));
        b_k_pts.push((kap * kap, neville_extrapolate(&b_l_pts)));
    }

    let xi_coeff_a = symanzik_kappa_extrapolate(&a_k_pts);
    let xi_coeff_b = symanzik_kappa_extrapolate(&b_k_pts);
    let lat_landau_shift_16pi2 = -xi_coeff_a + xi_coeff_b;
    let lat_landau_shift_pi = lat_landau_shift_16pi2 / (16.0 * PI * PI);

    XiContinuumResult {
        finest_l_size,
        max_pole_residual,
        xi_coeff_a,
        xi_coeff_b,
        lat_landau_shift_16pi2,
        lat_landau_shift_pi,
        raw_pi_xi1_finest,
        raw_pi_xi0_landau_finest,
    }
}

/// Exact k = 0 Ward / gauge-invariance check at deterministic momenta.
fn check_k0_ward(spec: &LatticeSpec) -> f64 {
    let bg = precompute_bg(spec, [0.0; 4]);
    let test_ps = [
        [0.41, -0.73, 1.17, 0.49],
        [1.23, 0.57, -1.89, 2.05],
        [0.85, 1.11, -0.37, 0.61],
    ];
    let n = spec.n_links;
    let log_det_diff = |p: [f64; 4]| -> f64 {
        let (_, m0, _) = build_m0_real(spec, p);
        let mut l = vec![0.0_f64; n * n];
        let mut ld = 0.0_f64;
        for i in 0..n {
            for j in 0..=i {
                let mut sum = m0[i * n + j];
                for k in 0..j {
                    sum -= l[i * n + k] * l[j * n + k];
                }
                if i == j {
                    let diag = sum.sqrt();
                    l[i * n + j] = diag;
                    ld += 2.0 * diag.ln();
                } else {
                    l[i * n + j] = sum / l[j * n + j];
                }
            }
        }
        let mut g0 = 0.0_f64;
        for a in 0..n {
            g0 += 2.0 - 2.0 * dot4(&p, &spec.roots[a]).cos();
        }
        ld - 2.0 * g0.ln()
    };

    let h = 2e-3_f64;
    let mut max_err = 0.0_f64;
    for &p in &test_ps {
        let (analytic, _) = eval_point_bf_feynman(spec, &bg, p);
        let f0 = log_det_diff(p);
        let fp1 = log_det_diff([p[0] + h, p[1], p[2], p[3]]);
        let fm1 = log_det_diff([p[0] - h, p[1], p[2], p[3]]);
        let fp2 = log_det_diff([p[0] + 2.0 * h, p[1], p[2], p[3]]);
        let fm2 = log_det_diff([p[0] - 2.0 * h, p[1], p[2], p[3]]);
        let num_d2 = (-fp2 + 16.0 * fp1 - 30.0 * f0 + 16.0 * fm1 - fm2) / (12.0 * h * h);
        max_err = max_err.max((analytic - num_d2).abs());
    }
    max_err
}

#[derive(Clone, Debug)]
struct BfEvalResult {
    l_size: usize,
    kappa: f64,
    pi_adj_raw: f64,
    b_lat_k: f64,
    pi_adj_ir_sub: f64,
    c_adj_coord: f64,
    c_n_wilson_coord: f64,
}

fn integrate_bf_parallel(
    spec: &LatticeSpec,
    l_size: usize,
    kappa: f64,
    c0_coord: f64,
    num_threads: usize,
) -> BfEvalResult {
    assert!(l_size >= 4 && l_size % 2 == 0);
    let half = l_size / 2;
    let k = [0.0, kappa, 0.0, 0.0];
    let bg = Arc::new(precompute_bg(spec, k));
    let spec_arc = Arc::new(spec.clone());
    let threads = num_threads.max(1).min(half);

    let mut handles = Vec::with_capacity(threads);
    for tid in 0..threads {
        let sp = Arc::clone(&spec_arc);
        let bg_t = Arc::clone(&bg);
        handles.push(thread::spawn(move || {
            let mut sum_dw = 0.0_f64;
            let mut sum_sb = 0.0_f64;
            let step = 2.0 * PI / (l_size as f64);
            let mut i0 = tid;
            while i0 < half {
                let p0 = ((i0 as f64) + 0.5) * step;
                for i1 in 0..l_size {
                    let p1 = ((i1 as f64) + 0.5) * step - PI;
                    for i2 in 0..half {
                        let p2 = ((i2 as f64) + 0.5) * step;
                        for i3 in i2..half {
                            let p3 = ((i3 as f64) + 0.5) * step;
                            let w = if i2 == i3 { 8.0 } else { 16.0 };
                            let (dw, sb) = eval_point_bf_feynman(&sp, &bg_t, [p0, p1, p2, p3]);
                            sum_dw += w * dw;
                            sum_sb += w * sb;
                        }
                    }
                }
                i0 += threads;
            }
            (sum_dw, sum_sb)
        }));
    }

    let mut tot_dw = 0.0_f64;
    let mut tot_sb = 0.0_f64;
    for h in handles {
        let (a, b) = h.join().expect("bf worker panicked");
        tot_dw += a;
        tot_sb += b;
    }

    let n4 = (l_size as f64).powi(4);
    let pi_adj_raw = 0.5 * (tot_dw / n4) / bg.c_cl;
    let b_lat_k = (tot_sb / n4) / spec.v_cell;
    let pi_adj_ir_sub = pi_adj_raw + (11.0 / 3.0) * b_lat_k;
    let c_adj_coord = (11.0 / (48.0 * PI * PI)) * (c0_coord + 2.0)
        - 67.0 / (144.0 * PI * PI)
        - pi_adj_ir_sub;
    let c_n_wilson_coord = 0.5 * spec.k_p_exact + c_adj_coord;

    BfEvalResult {
        l_size,
        kappa,
        pi_adj_raw,
        b_lat_k,
        pi_adj_ir_sub,
        c_adj_coord,
        c_n_wilson_coord,
    }
}

fn perm_mult_4(a: usize, b: usize, c: usize, d: usize) -> f64 {
    match (a == b, b == c, c == d) {
        (true, true, true) => 1.0,
        (true, true, false) | (false, true, true) => 4.0,
        (true, false, true) => 6.0,
        (true, false, false) | (false, true, false) | (false, false, true) => 12.0,
        (false, false, false) => 24.0,
    }
}

fn parity_mult(i: usize, half: usize) -> f64 {
    if i == 0 || i == half {
        1.0
    } else {
        2.0
    }
}

#[derive(Clone, Debug)]
struct ScalarBzRow {
    l_size: usize,
    i_tad_z4: f64,
    i_tad_d4_bz: f64,
    i_tad_d4_coord: f64,
    i_tad_d4_vol1: f64,
    delta_f0_coord: f64,
}

fn integrate_scalar_bz_s4(l_size: usize, num_threads: usize) -> ScalarBzRow {
    let half = l_size / 2;
    let mut cos_tab = Vec::with_capacity(half + 1);
    let mut mult_tab = Vec::with_capacity(half + 1);
    for i in 0..=half {
        cos_tab.push((2.0 * PI * (i as f64) / (l_size as f64)).cos());
        mult_tab.push(parity_mult(i, half));
    }
    let cos_arc = Arc::new(cos_tab);
    let mult_arc = Arc::new(mult_tab);
    let threads = num_threads.max(1).min(half + 1);

    let mut handles = Vec::with_capacity(threads);
    for tid in 0..threads {
        let cos_t = Arc::clone(&cos_arc);
        let mult_t = Arc::clone(&mult_arc);
        handles.push(thread::spawn(move || {
            let mut sz = 0.0_f64;
            let mut sd = 0.0_f64;
            let mut sf = 0.0_f64;
            let mut i0 = tid;
            while i0 <= half {
                let c0 = cos_t[i0];
                let m0 = mult_t[i0];
                for i1 in i0..=half {
                    let c1 = cos_t[i1];
                    let m01 = m0 * mult_t[i1];
                    let c01_sum = c0 + c1;
                    let c01_prod = c0 * c1;
                    let i01 = i0 + i1;
                    for i2 in i1..=half {
                        let c2 = cos_t[i2];
                        let m012 = m01 * mult_t[i2];
                        let c012_sum = c01_sum + c2;
                        let pair012 = c01_prod + c01_sum * c2;
                        let i012 = i01 + i2;
                        for i3 in i2..=half {
                            let c3 = cos_t[i3];
                            let w = m012 * mult_t[i3] * perm_mult_4(i0, i1, i2, i3);
                            let lap_z4 = 8.0 - 2.0 * (c012_sum + c3);
                            let lap_d4 = 4.0 - (2.0 / 3.0) * (pair012 + c012_sum * c3);
                            let is_origin = i0 == 0 && i1 == 0 && i2 == 0 && i3 == 0;
                            let is_pi = i0 == half && i1 == half && i2 == half && i3 == half;
                            if !is_origin {
                                sz += w / lap_z4;
                            }
                            if !is_origin && !is_pi {
                                sd += w / lap_d4;
                            }
                            if !is_origin {
                                let man = i012 + i3;
                                let inv_z4_sq = 1.0 / (lap_z4 * lap_z4);
                                if man < l_size {
                                    sf += w * (1.0 / (lap_d4 * lap_d4) - inv_z4_sq);
                                } else if man == l_size {
                                    sf += w * (0.5 / (lap_d4 * lap_d4) - inv_z4_sq);
                                } else {
                                    sf -= w * inv_z4_sq;
                                }
                            }
                        }
                    }
                }
                i0 += threads;
            }
            (sz, sd, sf)
        }));
    }
    let mut tot_z = 0.0_f64;
    let mut tot_d = 0.0_f64;
    let mut tot_f = 0.0_f64;
    for h in handles {
        let (a, b, c) = h.join().expect("scalar worker panicked");
        tot_z += a;
        tot_d += b;
        tot_f += c;
    }
    let n4 = (l_size as f64).powi(4);
    let i_tad_z4 = tot_z / n4;
    let i_tad_d4_bz = tot_d / n4;
    let i_tad_d4_coord = 0.5 * i_tad_d4_bz;
    let i_tad_d4_vol1 = SQRT_2 * i_tad_d4_coord;
    let delta_f0_coord = 16.0 * PI * PI * (tot_f / n4);
    ScalarBzRow {
        l_size,
        i_tad_z4,
        i_tad_d4_bz,
        i_tad_d4_coord,
        i_tad_d4_vol1,
        delta_f0_coord,
    }
}

fn neville_extrapolate(points: &[(f64, f64)]) -> f64 {
    let k = points.len();
    assert!(k >= 2);
    let xs: Vec<f64> = points.iter().map(|&(x, _)| x).collect();
    let mut tab: Vec<f64> = points.iter().map(|&(_, y)| y).collect();
    for m in 1..k {
        for i in (m..k).rev() {
            tab[i] = (xs[i - m] * tab[i] - xs[i] * tab[i - 1]) / (xs[i - m] - xs[i]);
        }
    }
    tab[k - 1]
}

/// Exact 1-loop Symanzik continuum extrapolation c(k^2) = c_0 + A k^2 + B k^2 ln(k^2) -> c_0
/// from three infinite-volume points (k_i^2, c_i), falling back to Neville linear extrapolation
/// when only two momentum points are provided (smoke mode).
fn symanzik_kappa_extrapolate(points: &[(f64, f64)]) -> f64 {
    if points.len() < 3 {
        return neville_extrapolate(points);
    }
    let p = &points[(points.len() - 3)..];
    let mut m = [[0.0_f64; 4]; 3];
    for i in 0..3 {
        let x = p[i].0;
        assert!(x > 0.0, "Symanzik extrapolation requires k^2 > 0");
        m[i][0] = 1.0;
        m[i][1] = x;
        m[i][2] = x * x.ln();
        m[i][3] = p[i].1;
    }
    for col in 0..3 {
        let mut piv = col;
        for r in (col + 1)..3 {
            if m[r][col].abs() > m[piv][col].abs() {
                piv = r;
            }
        }
        if piv != col {
            m.swap(col, piv);
        }
        assert!(m[col][col].abs() > 1e-18, "singular Symanzik matrix");
        for r in (col + 1)..3 {
            let f = m[r][col] / m[col][col];
            for c in col..4 {
                m[r][c] -= f * m[col][c];
            }
        }
    }
    let mut sol = [0.0_f64; 3];
    for i in (0..3).rev() {
        let mut s = m[i][3];
        for c in (i + 1)..3 {
            s -= m[i][c] * sol[c];
        }
        sol[i] = s / m[i][i];
    }
    sol[0]
}

#[derive(Clone, Debug)]
struct SuNMatchingSummary {
    n_colors: usize,
    b0: f64,
    c1_z4: f64,
    c1_d4_vol1: f64,
    c1_d4_coord: f64,
    lambda_ms_over_z4: f64,
    lambda_ms_over_z4_ref: f64,
    lambda_ms_over_z4_rel_err: f64,
    lambda_ms_over_d4_vol1: f64,
    lambda_ms_over_d4_coord: f64,
    lambda_d4_over_z4_vol1: f64,
    lambda_d4_over_z4_coord: f64,
}

fn build_sun_matching(
    n_colors: usize,
    c_n_z4: f64,
    c_n_d4_vol1: f64,
    c_n_d4_coord: f64,
    lambda_ref: f64,
) -> SuNMatchingSummary {
    let nf = n_colors as f64;
    let b0 = 11.0 * nf / (48.0 * PI * PI);
    let t_z4 = 1.0;
    let t_d4 = 11.0 / 8.0;
    let c1_z4 = -t_z4 / (8.0 * nf) + nf * c_n_z4;
    let c1_d4_vol1 = -t_d4 / (8.0 * nf) + nf * c_n_d4_vol1;
    let c1_d4_coord = -t_d4 / (8.0 * nf) + nf * c_n_d4_coord;

    let lambda_ms_over_z4 = (c1_z4 / (2.0 * b0)).exp();
    let lambda_ms_over_d4_vol1 = (c1_d4_vol1 / (2.0 * b0)).exp();
    let lambda_ms_over_d4_coord = (c1_d4_coord / (2.0 * b0)).exp();
    let lambda_d4_over_z4_vol1 = lambda_ms_over_z4 / lambda_ms_over_d4_vol1;
    let lambda_d4_over_z4_coord = lambda_ms_over_z4 / lambda_ms_over_d4_coord;
    let lambda_ms_over_z4_rel_err = (lambda_ms_over_z4 - lambda_ref).abs() / lambda_ref;

    SuNMatchingSummary {
        n_colors,
        b0,
        c1_z4,
        c1_d4_vol1,
        c1_d4_coord,
        lambda_ms_over_z4,
        lambda_ms_over_z4_ref: lambda_ref,
        lambda_ms_over_z4_rel_err,
        lambda_ms_over_d4_vol1,
        lambda_ms_over_d4_coord,
        lambda_d4_over_z4_vol1,
        lambda_d4_over_z4_coord,
    }
}

// =================================================================================================
// PART B2: HYPERBOLIC {3,4,3,4} SPIN(10) GUT MONOPOLE DILUTION & PROTON DECAY CONTROLS
// =================================================================================================

#[derive(Clone, Debug)]
struct MonopoleShellRow {
    k: usize,
    n_efolds: f64,
    volume_dilution: f64,
    flux_cm2_s_sr: f64,
    omega_m_h2: f64,
    clears_parker: bool,
    clears_macro: bool,
    clears_overclosure: bool,
}

fn proton_lifetime_yr(m_x_gev: f64, alpha_gut_inv: f64) -> f64 {
    let alpha_gut = 1.0 / alpha_gut_inv;
    let ps = (1.0 - (M_PI0_GEV * M_PI0_GEV) / (M_PROTON_GEV * M_PROTON_GEV)).powi(2);
    let gamma_gev = 0.5
        * PI
        * M_PROTON_GEV
        * ps
        * (alpha_gut * alpha_gut / m_x_gev.powi(4))
        * (A_R_PROTON * A_R_PROTON)
        * (W0_LATTICE_GEV2 * W0_LATTICE_GEV2)
        * (1.0 + (1.0 + V_UD_SQ).powi(2));
    (HBAR_GEV_S / gamma_gev) / SEC_PER_YEAR
}

fn parse_args() -> Result<(String, Option<String>), String> {
    let args: Vec<String> = env::args().collect();
    let mut mode: Option<String> = None;
    let mut out_path: Option<String> = None;
    let mut i = 1;
    while i < args.len() {
        match args[i].as_str() {
            "--mode" => {
                if i + 1 >= args.len() {
                    return Err("missing value for --mode".to_string());
                }
                let v = args[i + 1].as_str();
                if v != "smoke" && v != "full" {
                    return Err(format!("invalid --mode '{}' (expected smoke|full)", v));
                }
                mode = Some(v.to_string());
                i += 2;
            }
            "--out" => {
                if i + 1 >= args.len() {
                    return Err("missing value for --out".to_string());
                }
                out_path = Some(args[i + 1].clone());
                i += 2;
            }
            other => {
                return Err(format!(
                    "unrecognized flag '{}' (allowed: --mode smoke|full --out <path>)",
                    other
                ));
            }
        }
    }
    let resolved_mode =
        mode.ok_or_else(|| "missing required --mode <smoke|full> flag".to_string())?;
    Ok((resolved_mode, out_path))
}

fn main() {
    let (mode, out_path) = match parse_args() {
        Ok(v) => v,
        Err(e) => {
            eprintln!("error: {}", e);
            process::exit(2);
        }
    };

    let t_start = Instant::now();
    let threads = thread::available_parallelism()
        .map(|n| n.get())
        .unwrap_or(4);

    // ---------------------------------------------------------------------------------------------
    // PART A: Discrete {3,4,3,4} Randall-Sundrum + Goldberger-Wise Electroweak Hierarchy
    // ---------------------------------------------------------------------------------------------
    let lam = horo_lambda();
    let lam_inv = horo_lambda_inv();
    let ell = horo_ell();
    let warp_k19 = lam_inv.powi(19);
    let warp_k20 = lam_inv.powi(20);
    let warp_k21 = lam_inv.powi(21);
    let ew_over_m_pl_reduced = V_EW_GEV / M_PL_REDUCED_GEV;
    let ew_over_m_pl_full = V_EW_GEV / M_PL_FULL_GEV;
    let warped_m_pl_reduced_gev = warp_k20 * M_PL_REDUCED_GEV;
    let warped_m_pl_full_gev = warp_k20 * M_PL_FULL_GEV;

    // Exact Goldberger-Wise benchmark: m_Phi / k_AdS = 9/20 => eps = 1/20, z_+ = 45/41
    let m_phi_over_k_ads = 0.45_f64;
    let eps_gw = (4.0 + m_phi_over_k_ads * m_phi_over_k_ads).sqrt() - 2.0;
    let z_plus_analytic = (4.0 + eps_gw + (eps_gw * (4.0 + eps_gw)).sqrt()) / (2.0 * (2.0 + eps_gw));
    let v_ir = 1.0_f64;
    let v_uv = z_plus_analytic * lam * v_ir;

    let mut gw_scan = Vec::with_capacity(40);
    let mut best_k = 1usize;
    let mut best_v = f64::INFINITY;
    let mut thomas_max_res_all = 0.0_f64;
    let mut closed_form_max_diff = 0.0_f64;

    for k in 1..=40usize {
        let row = solve_gw_shell_bvp(eps_gw, v_uv, v_ir, k);
        if row.thomas_residual > thomas_max_res_all {
            thomas_max_res_all = row.thomas_residual;
        }
        let cdiff = (row.v_gw_thomas - row.v_gw_closed_form).abs()
            / row.v_gw_closed_form.abs().max(1e-300);
        if cdiff > closed_form_max_diff {
            closed_form_max_diff = cdiff;
        }
        if row.v_gw_thomas < best_v {
            best_v = row.v_gw_thomas;
            best_k = k;
        }
        gw_scan.push(row);
    }
    assert_eq!(best_k, 20, "GW interior minimum must be k_* = 20");
    let row_k20 = &gw_scan[19];
    let v_gw_asymptote = 0.5 * eps_gw * v_uv * v_uv;
    let binding_depth = -row_k20.v_gw_thomas;
    let u_star = 20.0 * ell;
    let v_gw_d2_u = 2.0
        * eps_gw
        * (2.0 + eps_gw)
        * z_plus_analytic
        * (eps_gw * (4.0 + eps_gw)).sqrt()
        * v_ir
        * v_ir
        * (-4.0 * u_star).exp();
    let v_gw_d2_k = v_gw_d2_u * ell * ell;
    let sensitivity_d_ln_hier_d_eps = u_star / eps_gw;
    let frac_1pct_eps_shift_ln = (0.01 / 1.01) * u_star;

    let fd_check = run_fd_shell_check();
    assert_eq!(fd_check.k_star_fd, 20);

    // Negative control 2: massless bulk scalar m_Phi = 0 runaway check
    let mut massless_strictly_dec = true;
    let mut prev_m0 = f64::INFINITY;
    let mut massless_vals = [0.0_f64; 40];
    for k in 1..=40usize {
        let v_m0 = 2.0 * (v_ir - v_uv).powi(2) / (lam.powi(4 * (k as i32)) - 1.0);
        if k > 1 && !(v_m0 < prev_m0) {
            massless_strictly_dec = false;
        }
        prev_m0 = v_m0;
        massless_vals[k - 1] = v_m0;
    }

    // Discrete warped Sturm-Liouville KK-graviton spectrum
    let m_list: Vec<usize> = if mode == "full" {
        vec![1, 4, 16, 64, 128]
    } else {
        vec![1, 4, 16, 64]
    };
    let mut kk_sweep = Vec::with_capacity(m_list.len());
    let mut sl_zero_mode_max = 0.0_f64;
    let mut sl_orth_max = 0.0_f64;
    for &m_sub in &m_list {
        let r = solve_kk_graviton_spectrum(m_sub, 20);
        sl_zero_mode_max = sl_zero_mode_max.max(r.x0_zero_mode);
        sl_orth_max = sl_orth_max.max(r.max_orth_err);
        kk_sweep.push(r);
    }
    let last = &kk_sweep[kk_sweep.len() - 1];
    let prev = &kk_sweep[kk_sweep.len() - 2];
    let h_ratio_sq = (last.sub_steps_m as f64 / prev.sub_steps_m as f64).powi(2);
    let rich_x1 = (h_ratio_sq * last.x1 - prev.x1) / (h_ratio_sq - 1.0);
    let rich_x2 = (h_ratio_sq * last.x2 - prev.x2) / (h_ratio_sq - 1.0);
    let rich_x3 = (h_ratio_sq * last.x3 - prev.x3) / (h_ratio_sq - 1.0);
    let rich_roots = [rich_x1, rich_x2, rich_x3];

    let lhc_benchmarks = vec![
        eval_lhc_benchmark("k20_canonical_eps005", 20, 1.0, eps_gw, 0.10, rich_roots),
        eval_lhc_benchmark("k20_kads_eq_mpl_red", 20, 1.0, 0.08, 0.10, rich_roots),
        eval_lhc_benchmark("k19_kads_eq_mpl_red", 19, 1.0, 0.08, 0.10, rich_roots),
        eval_lhc_benchmark(
            "k20_low_scale_excluded_control",
            20,
            0.10,
            eps_gw,
            0.05,
            rich_roots,
        ),
    ];

    // ---------------------------------------------------------------------------------------------
    // PART B1: Exact 1-Loop Celmaster-Dashen-Gross D_4 vs Z^4 Matching & R_xi Independence
    // ---------------------------------------------------------------------------------------------
    let z4 = build_z4_spec();
    let d4 = build_d4_spec();

    let isotropy = check_small_k_isotropy();
    let (z4_gauge_err, z4_equip_err, xi_tadpole_z4_diff) = check_propagator_and_tadpole_xi(&z4);
    let (d4_gauge_err, d4_equip_err, xi_tadpole_d4_diff) = check_propagator_and_tadpole_xi(&d4);
    assert!(z4_gauge_err < 1e-13 && z4_equip_err < 1e-12);
    assert!(d4_gauge_err < 1e-13 && d4_equip_err < 1e-12);

    let k0_ward_z4_err = check_k0_ward(&z4);
    let k0_ward_d4_err = check_k0_ward(&d4);
    assert!(k0_ward_z4_err < 1e-8 && k0_ward_d4_err < 1e-8);

    // Scalar Brillouin-zone sweep across L = 8, 12, 16, 24 (+ 32, 48 in full)
    let scalar_grids: Vec<usize> = if mode == "full" {
        vec![8, 12, 16, 24, 32, 48]
    } else {
        vec![8, 12, 16]
    };
    let mut scalar_rows = Vec::with_capacity(scalar_grids.len());
    for &l_sz in &scalar_grids {
        scalar_rows.push(integrate_scalar_bz_s4(l_sz, threads));
    }
    let rich_slice = if scalar_rows.len() >= 4 {
        &scalar_rows[(scalar_rows.len() - 4)..]
    } else {
        &scalar_rows[..]
    };
    let i_tad_z4_rich = neville_extrapolate(
        &rich_slice
            .iter()
            .map(|r| (1.0 / ((r.l_size * r.l_size) as f64), r.i_tad_z4))
            .collect::<Vec<_>>(),
    );
    let i_tad_d4_bz_rich = neville_extrapolate(
        &rich_slice
            .iter()
            .map(|r| (1.0 / ((r.l_size * r.l_size) as f64), r.i_tad_d4_bz))
            .collect::<Vec<_>>(),
    );
    let i_tad_d4_coord_rich = 0.5 * i_tad_d4_bz_rich;
    let i_tad_d4_vol1_rich = SQRT_2 * i_tad_d4_coord_rich;
    let delta_f0_coord_rich = neville_extrapolate(
        &rich_slice
            .iter()
            .map(|r| (1.0 / ((r.l_size * r.l_size) as f64), r.delta_f0_coord))
            .collect::<Vec<_>>(),
    );
    let delta_f0_vol1_rich = delta_f0_coord_rich + 0.5 * LN_2;
    let c0_d4_coord = C0_Z4_REF + delta_f0_coord_rich;

    // 1-loop pure-gauge Yang-Mills background-field sweep on Z^4 and D_4
    let bf_grids: Vec<usize> = if mode == "full" {
        vec![8, 12, 16, 24, 32, 48]
    } else {
        vec![8, 12, 16]
    };
    let extrap_grids: Vec<usize> = if mode == "full" {
        vec![24, 32, 48]
    } else {
        vec![8, 12, 16]
    };
    let kappas: Vec<f64> = if mode == "full" {
        vec![0.65, 0.50, 0.35]
    } else {
        vec![0.65, 0.50]
    };
    let kappa_ref = 0.50_f64;
    let mut bf_sweep_z4 = Vec::with_capacity(bf_grids.len());
    let mut bf_sweep_d4 = Vec::with_capacity(bf_grids.len());
    for &l_sz in &bf_grids {
        bf_sweep_z4.push(integrate_bf_parallel(&z4, l_sz, kappa_ref, C0_Z4_REF, threads));
        bf_sweep_d4.push(integrate_bf_parallel(&d4, l_sz, kappa_ref, c0_d4_coord, threads));
    }

    // Extrapolate each external momentum kappa independently to L -> inf in 1 / L^2
    // (avoiding O(1 / (kappa L)^2) finite-volume bias across distinct kappa values),
    // then apply exact 1-loop Symanzik extrapolation c_0 + A k^2 + B k^2 ln(k^2) -> c_0.
    let mut z4_k_pts = Vec::with_capacity(kappas.len());
    let mut d4_k_pts = Vec::with_capacity(kappas.len());
    for &kap in &kappas {
        let mut z4_l_pts = Vec::with_capacity(extrap_grids.len());
        let mut d4_l_pts = Vec::with_capacity(extrap_grids.len());
        if (kap - kappa_ref).abs() < 1e-12 {
            let tail_z4 = &bf_sweep_z4[(bf_sweep_z4.len() - extrap_grids.len())..];
            let tail_d4 = &bf_sweep_d4[(bf_sweep_d4.len() - extrap_grids.len())..];
            for r in tail_z4 {
                z4_l_pts.push((1.0 / ((r.l_size * r.l_size) as f64), r.c_adj_coord));
            }
            for r in tail_d4 {
                d4_l_pts.push((1.0 / ((r.l_size * r.l_size) as f64), r.c_adj_coord));
            }
        } else {
            for &l_sz in &extrap_grids {
                let rz = integrate_bf_parallel(&z4, l_sz, kap, C0_Z4_REF, threads);
                let rd = integrate_bf_parallel(&d4, l_sz, kap, c0_d4_coord, threads);
                let inv_l2 = 1.0 / ((l_sz * l_sz) as f64);
                z4_l_pts.push((inv_l2, rz.c_adj_coord));
                d4_l_pts.push((inv_l2, rd.c_adj_coord));
            }
        }
        z4_k_pts.push((kap * kap, neville_extrapolate(&z4_l_pts)));
        d4_k_pts.push((kap * kap, neville_extrapolate(&d4_l_pts)));
    }

    let c_adj_z4_computed = symanzik_kappa_extrapolate(&z4_k_pts);
    let c_adj_d4_coord_computed = symanzik_kappa_extrapolate(&d4_k_pts);
    let vol1_adj_shift = (11.0 / (96.0 * PI * PI)) * LN_2;
    let c_adj_d4_vol1_computed = c_adj_d4_coord_computed + vol1_adj_shift;

    let c_n_z4_computed = 0.5 * z4.k_p_exact + c_adj_z4_computed;
    let c_n_d4_coord_computed = 0.5 * d4.k_p_exact + c_adj_d4_coord_computed;
    let c_n_d4_vol1_computed = 0.5 * d4.k_p_exact + c_adj_d4_vol1_computed;

    let su2_match = build_sun_matching(
        2,
        c_n_z4_computed,
        c_n_d4_vol1_computed,
        c_n_d4_coord_computed,
        LAMBDA_MS_OVER_Z4_SU2_REF,
    );
    let su3_match = build_sun_matching(
        3,
        c_n_z4_computed,
        c_n_d4_vol1_computed,
        c_n_d4_coord_computed,
        LAMBDA_MS_OVER_Z4_SU3_REF,
    );

    // Live commensurate-torus multi-xi BZ extrapolation on Z^4 and D_4 (non-tautological)
    let xi_z4 = extrapolate_bf_xi_continuum(&z4, &mode, threads);
    let xi_d4 = extrapolate_bf_xi_continuum(&d4, &mode, threads);

    // Analytic continuum MS-bar Abbott / Luscher-Weisz background-field Landau-gauge shift:
    // delta_Pi_BFG^{MS}(xi = 0) = (2 (1 - 0) - (1 / 4) (1 - 0)^2) / (16 pi^2) = 1.75 / (16 pi^2).
    // Subtracting the live extrapolated lattice shift Delta Pi_lat(0 <- 1) and adding the analytic
    // continuum shift tests real lattice-to-continuum cancellation without tautology.
    let cont_landau_shift_16pi2 = 1.75_f64;
    let cont_landau_shift_pi = cont_landau_shift_16pi2 / (16.0 * PI * PI);

    let matched_delta1_su3_z4_xi1 = -1.0 / 24.0 + 3.0 * c_n_z4_computed;
    let matched_delta1_su3_z4_xi0 =
        -1.0 / 24.0 + 3.0 * (c_n_z4_computed - xi_z4.lat_landau_shift_pi + cont_landau_shift_pi);
    let matched_delta1_su3_z4_diff = (matched_delta1_su3_z4_xi1 - matched_delta1_su3_z4_xi0).abs();

    let matched_delta1_su3_d4_xi1 = -(11.0 / 8.0) / 24.0 + 3.0 * c_n_d4_vol1_computed;
    let matched_delta1_su3_d4_xi0 = -(11.0 / 8.0) / 24.0
        + 3.0 * (c_n_d4_vol1_computed - xi_d4.lat_landau_shift_pi + cont_landau_shift_pi);
    let matched_delta1_su3_d4_diff = (matched_delta1_su3_d4_xi1 - matched_delta1_su3_d4_xi0).abs();

    let matched_delta1_su2_d4_xi1 = -(11.0 / 8.0) / 16.0 + 2.0 * c_n_d4_vol1_computed;
    let matched_delta1_su2_d4_xi0 = -(11.0 / 8.0) / 16.0
        + 2.0 * (c_n_d4_vol1_computed - xi_d4.lat_landau_shift_pi + cont_landau_shift_pi);
    let matched_delta1_su2_d4_diff = (matched_delta1_su2_d4_xi1 - matched_delta1_su2_d4_xi0).abs();

    // ---------------------------------------------------------------------------------------------
    // PART B2: Hyperbolic {3,4,3,4} Spin(10) GUT Monopole Dilution & Proton Decay Controls
    // ---------------------------------------------------------------------------------------------
    // Bare horizon-scale Kibble yield n_M / s = (T_GUT / M_Pl^{red})^3 (g_* = 1 convention)
    // alongside explicit Preskill (1979) g_* = 106.75 normalization sensitivity:
    //   prefactor = (45 / (2 pi^2)) * (pi^2 / 90)^(3/2) * sqrt(g_*) = 0.8554,
    // and bare sqrt(g_*) = 10.332 shifts k_Parker by ln(sqrt(g_*)) / (3 ln lambda) = 0.442 < 0.5 shells.
    let m_monopole_gev = M_X_HIGH_GEV * ALPHA_GUT_INV_SPIN10;
    let n_m_over_s_initial = (M_X_HIGH_GEV / M_PL_REDUCED_GEV).powi(3);
    let n_m0_cm3 = n_m_over_s_initial * S0_ENTROPY_CM3;
    let flux_uninflated = (n_m0_cm3 * V_MONOPOLE_CM_S) / (4.0 * PI);
    let omega_m_h2_uninflated = (m_monopole_gev * n_m0_cm3) / RHO_CRIT_H2_GEV_CM3;
    let f0_over_parker = flux_uninflated / FLUX_PARKER_BOUND;
    let preskill_prefactor_gstar_sm =
        (45.0 / (2.0 * PI * PI)) * (PI * PI / 90.0_f64).powf(1.5) * KIBBLE_G_STAR_SM.sqrt();
    let gstar_sqrt_shell_shift = (0.5 * KIBBLE_G_STAR_SM.ln()) / (3.0 * ell);

    let mut shell_table = Vec::with_capacity(13);
    let mut k_parker: Option<usize> = None;
    let mut k_macro: Option<usize> = None;
    let mut k_overclosure: Option<usize> = None;
    let mut k_parker_preskill_sm: Option<usize> = None;
    let mut k_parker_bare_sqrt_gstar: Option<usize> = None;
    for k in 0..=12usize {
        let n_efolds = (k as f64) * ell;
        let vol_dil = lam.powi(3 * (k as i32));
        let flux_k = flux_uninflated / vol_dil;
        let omega_k = omega_m_h2_uninflated / vol_dil;
        let clears_parker = flux_k < FLUX_PARKER_BOUND;
        let clears_macro = flux_k < FLUX_MACRO_BOUND;
        let clears_overclosure = omega_k < OMEGA_DM_H2_BOUND;
        if clears_parker && k_parker.is_none() {
            k_parker = Some(k);
        }
        if clears_macro && k_macro.is_none() {
            k_macro = Some(k);
        }
        if clears_overclosure && k_overclosure.is_none() {
            k_overclosure = Some(k);
        }
        if flux_k * preskill_prefactor_gstar_sm < FLUX_PARKER_BOUND
            && k_parker_preskill_sm.is_none()
        {
            k_parker_preskill_sm = Some(k);
        }
        if flux_k * KIBBLE_G_STAR_SM.sqrt() < FLUX_PARKER_BOUND
            && k_parker_bare_sqrt_gstar.is_none()
        {
            k_parker_bare_sqrt_gstar = Some(k);
        }
        shell_table.push(MonopoleShellRow {
            k,
            n_efolds,
            volume_dilution: vol_dil,
            flux_cm2_s_sr: flux_k,
            omega_m_h2: omega_k,
            clears_parker,
            clears_macro,
            clears_overclosure,
        });
    }
    let k_parker_val = k_parker.expect("Parker threshold not reached");
    let k_macro_val = k_macro.expect("MACRO threshold not reached");
    let k_overclosure_val = k_overclosure.expect("Overclosure threshold not reached");
    let k_parker_preskill_sm_val = k_parker_preskill_sm.expect("Preskill SM threshold not reached");
    let k_parker_bare_sqrt_gstar_val =
        k_parker_bare_sqrt_gstar.expect("Bare sqrt(g_*) threshold not reached");

    let su5_2loop_tau = proton_lifetime_yr(M_X_SU5_2LOOP_GEV, ALPHA_GUT_INV_SU5);
    let su5_1loop_tau = proton_lifetime_yr(M_X_SU5_1LOOP_GEV, ALPHA_GUT_INV_SU5);
    let spin10_ps_tau = proton_lifetime_yr(M_X_PS_GEV, ALPHA_GUT_INV_SPIN10);
    let spin10_high_tau = proton_lifetime_yr(M_X_HIGH_GEV, ALPHA_GUT_INV_SPIN10);

    let all_self_tests_passed = thomas_max_res_all < 1e-13
        && closed_form_max_diff < 1e-13
        && sl_zero_mode_max < 1e-14
        && sl_orth_max < 1e-11
        && d4_gauge_err < 1e-13
        && d4_equip_err < 1e-12
        && isotropy.d4_o4_anisotropy_err < 1e-10
        && k0_ward_z4_err < 1e-8
        && k0_ward_d4_err < 1e-8
        && xi_z4.max_pole_residual < 1e-11
        && xi_d4.max_pole_residual < 1e-11
        && xi_tadpole_z4_diff < 1e-14
        && xi_tadpole_d4_diff < 1e-14;

    let total_elapsed_sec = t_start.elapsed().as_secs_f64();

    // ---------------------------------------------------------------------------------------------
    // JSON Serialization (clean, deterministic, zero -0.0, zero semicolons)
    // ---------------------------------------------------------------------------------------------
    let mut out = String::with_capacity(65536);
    out.push_str("{\n");
    out.push_str("  \"schema\": \"vibe.hyperbolic_hierarchy_d4_matching.v1\",\n");
    out.push_str(&format!("  \"mode\": \"{}\",\n", mode));
    out.push_str(&format!("  \"threads\": {},\n", threads));
    out.push_str(&format!(
        "  \"total_elapsed_sec\": {},\n",
        fmt_f(total_elapsed_sec)
    ));

    out.push_str("  \"self_tests\": {\n");
    out.push_str(&format!("    \"all_passed\": {},\n", all_self_tests_passed));
    out.push_str(&format!(
        "    \"thomas_max_residual\": {},\n",
        fmt_f(thomas_max_res_all)
    ));
    out.push_str(&format!(
        "    \"gw_closed_form_max_diff\": {},\n",
        fmt_f(closed_form_max_diff)
    ));
    out.push_str(&format!(
        "    \"sl_zero_mode_rayleigh\": {},\n",
        fmt_f(sl_zero_mode_max)
    ));
    out.push_str(&format!(
        "    \"sl_orthogonality_max_err\": {},\n",
        fmt_f(sl_orth_max)
    ));
    out.push_str(&format!(
        "    \"d4_gauge_invariance_kd_err\": {},\n",
        fmt_f(d4_gauge_err)
    ));
    out.push_str(&format!(
        "    \"d4_equipartition_err\": {},\n",
        fmt_f(d4_equip_err)
    ));
    out.push_str(&format!(
        "    \"d4_o4_isotropy_err\": {},\n",
        fmt_f(isotropy.d4_o4_anisotropy_err)
    ));
    out.push_str(&format!(
        "    \"k0_ward_z4_err\": {},\n",
        fmt_f(k0_ward_z4_err)
    ));
    out.push_str(&format!(
        "    \"k0_ward_d4_err\": {},\n",
        fmt_f(k0_ward_d4_err)
    ));
    out.push_str(&format!(
        "    \"xi_pole_z4_err\": {},\n",
        fmt_f(xi_z4.max_pole_residual)
    ));
    out.push_str(&format!(
        "    \"xi_pole_d4_err\": {},\n",
        fmt_f(xi_d4.max_pole_residual)
    ));
    out.push_str(&format!(
        "    \"xi_tadpole_z4_diff\": {},\n",
        fmt_f(xi_tadpole_z4_diff)
    ));
    out.push_str(&format!(
        "    \"xi_tadpole_d4_diff\": {}\n",
        fmt_f(xi_tadpole_d4_diff)
    ));
    out.push_str("  },\n");

    // Part A
    out.push_str("  \"part_a_hierarchy\": {\n");
    out.push_str("    \"horosphere_geometry\": {\n");
    out.push_str(&format!("      \"lambda\": {},\n", fmt_f(lam)));
    out.push_str(&format!("      \"lambda_inv\": {},\n", fmt_f(lam_inv)));
    out.push_str(&format!("      \"ell\": {},\n", fmt_f(ell)));
    out.push_str("      \"k_target\": 20,\n");
    out.push_str(&format!("      \"warp_k19\": {},\n", fmt_f(warp_k19)));
    out.push_str(&format!("      \"warp_k20\": {},\n", fmt_f(warp_k20)));
    out.push_str(&format!("      \"warp_k21\": {},\n", fmt_f(warp_k21)));
    out.push_str(&format!("      \"v_ew_gev\": {},\n", fmt_f(V_EW_GEV)));
    out.push_str(&format!(
        "      \"m_pl_reduced_gev\": {},\n",
        fmt_f(M_PL_REDUCED_GEV)
    ));
    out.push_str(&format!(
        "      \"m_pl_full_gev\": {},\n",
        fmt_f(M_PL_FULL_GEV)
    ));
    out.push_str(&format!(
        "      \"ew_over_m_pl_reduced\": {},\n",
        fmt_f(ew_over_m_pl_reduced)
    ));
    out.push_str(&format!(
        "      \"ew_over_m_pl_full\": {},\n",
        fmt_f(ew_over_m_pl_full)
    ));
    out.push_str(&format!(
        "      \"warped_m_pl_reduced_gev\": {},\n",
        fmt_f(warped_m_pl_reduced_gev)
    ));
    out.push_str(&format!(
        "      \"warped_m_pl_full_gev\": {}\n",
        fmt_f(warped_m_pl_full_gev)
    ));
    out.push_str("    },\n");

    out.push_str("    \"goldberger_wise\": {\n");
    out.push_str(&format!(
        "      \"m_phi_over_k_ads\": {},\n",
        fmt_f(m_phi_over_k_ads)
    ));
    out.push_str(&format!("      \"epsilon\": {},\n", fmt_f(eps_gw)));
    out.push_str(&format!(
        "      \"z_plus_analytic\": {},\n",
        fmt_f(z_plus_analytic)
    ));
    out.push_str(&format!("      \"v_uv\": {},\n", fmt_f(v_uv)));
    out.push_str(&format!("      \"v_ir\": {},\n", fmt_f(v_ir)));
    out.push_str(&format!("      \"k_star\": {},\n", best_k));
    out.push_str(&format!(
        "      \"v_gw_at_k_star\": {},\n",
        fmt_f(row_k20.v_gw_thomas)
    ));
    out.push_str(&format!(
        "      \"v_gw_asymptote\": {},\n",
        fmt_f(v_gw_asymptote)
    ));
    out.push_str(&format!(
        "      \"binding_depth\": {},\n",
        fmt_f(binding_depth)
    ));
    out.push_str(&format!(
        "      \"v_gw_second_deriv_u\": {},\n",
        fmt_f(v_gw_d2_u)
    ));
    out.push_str(&format!(
        "      \"v_gw_second_deriv_k\": {},\n",
        fmt_f(v_gw_d2_k)
    ));
    out.push_str(&format!(
        "      \"thomas_max_residual_k20\": {},\n",
        fmt_f(row_k20.thomas_residual)
    ));
    out.push_str(&format!(
        "      \"closed_form_diff_k20\": {},\n",
        fmt_f(
            (row_k20.v_gw_thomas - row_k20.v_gw_closed_form).abs()
                / row_k20.v_gw_closed_form.abs().max(1e-300)
        )
    ));
    out.push_str(&format!(
        "      \"sensitivity_d_ln_hier_d_eps\": {},\n",
        fmt_f(sensitivity_d_ln_hier_d_eps)
    ));
    out.push_str(&format!(
        "      \"frac_1pct_eps_shift_ln\": {},\n",
        fmt_f(frac_1pct_eps_shift_ln)
    ));
    out.push_str("      \"fd_shell_check\": {\n");
    out.push_str(&format!("        \"mu_sq\": {},\n", fmt_f(fd_check.mu_sq)));
    out.push_str(&format!(
        "        \"eps_disc\": {},\n",
        fmt_f(fd_check.eps_disc)
    ));
    out.push_str(&format!(
        "        \"v_uv_fd\": {},\n",
        fmt_f(fd_check.v_uv_fd)
    ));
    out.push_str(&format!(
        "        \"v_ir_fd\": {},\n",
        fmt_f(fd_check.v_ir_fd)
    ));
    out.push_str(&format!("        \"k_star_fd\": {},\n", fd_check.k_star_fd));
    out.push_str(&format!(
        "        \"thomas_residual_fd\": {}\n",
        fmt_f(fd_check.thomas_residual_fd)
    ));
    out.push_str("      },\n");
    out.push_str("      \"potential_scan\": [\n");
    for (idx, r) in gw_scan.iter().enumerate() {
        let comma = if idx + 1 < gw_scan.len() { "," } else { "" };
        out.push_str(&format!(
            "        {{\"k\": {}, \"v_gw_thomas\": {}, \"v_gw_closed_form\": {}, \"thomas_residual\": {}, \"phi_mid\": {}}}{}\n",
            r.k,
            fmt_f(r.v_gw_thomas),
            fmt_f(r.v_gw_closed_form),
            fmt_f(r.thomas_residual),
            fmt_f(r.phi_mid),
            comma
        ));
    }
    out.push_str("      ]\n");
    out.push_str("    },\n");

    out.push_str("    \"kk_graviton_and_radion\": {\n");
    out.push_str(&format!(
        "      \"bessel_j1_ref\": [{}, {}, {}],\n",
        fmt_f(BESSEL_J1_ROOTS[0]),
        fmt_f(BESSEL_J1_ROOTS[1]),
        fmt_f(BESSEL_J1_ROOTS[2])
    ));
    out.push_str(&format!("      \"richardson_x1\": {},\n", fmt_f(rich_x1)));
    out.push_str(&format!("      \"richardson_x2\": {},\n", fmt_f(rich_x2)));
    out.push_str(&format!("      \"richardson_x3\": {},\n", fmt_f(rich_x3)));
    out.push_str("      \"refinement_sweep\": [\n");
    for (idx, r) in kk_sweep.iter().enumerate() {
        let comma = if idx + 1 < kk_sweep.len() { "," } else { "" };
        out.push_str(&format!(
            "        {{\"sub_steps_m\": {}, \"n_nodes\": {}, \"x0_zero_mode\": {}, \"x1\": {}, \"x2\": {}, \"x3\": {}, \"max_rayleigh_diff\": {}, \"max_orth_err\": {}}}{}\n",
            r.sub_steps_m,
            r.n_nodes,
            fmt_f(r.x0_zero_mode),
            fmt_f(r.x1),
            fmt_f(r.x2),
            fmt_f(r.x3),
            fmt_f(r.max_rayleigh_diff),
            fmt_f(r.max_orth_err),
            comma
        ));
    }
    out.push_str("      ],\n");
    out.push_str("      \"lhc_benchmarks\": [\n");
    for (idx, b) in lhc_benchmarks.iter().enumerate() {
        let comma = if idx + 1 < lhc_benchmarks.len() { "," } else { "" };
        out.push_str(&format!(
            "        {{\"label\": \"{}\", \"k_shells\": {}, \"k_ads_over_m_pl_red\": {}, \"k_ads_over_m_pl_full\": {}, \"gw_eps\": {}, \"backreaction_ell_back\": {}, \"m1_kk_tev\": {}, \"m2_kk_tev\": {}, \"m3_kk_tev\": {}, \"m_rad_tev\": {}, \"passes_kk_4p5_tev\": {}, \"passes_rad_1_tev\": {}, \"excluded_below_2_tev\": {}}}{}\n",
            b.label,
            b.k_shells,
            fmt_f(b.k_ads_over_m_pl_red),
            fmt_f(b.k_ads_over_m_pl_full),
            fmt_f(b.gw_eps),
            fmt_f(b.backreaction_ell_back),
            fmt_f(b.m1_kk_tev),
            fmt_f(b.m2_kk_tev),
            fmt_f(b.m3_kk_tev),
            fmt_f(b.m_rad_tev),
            b.passes_kk_4p5_tev,
            b.passes_rad_1_tev,
            b.excluded_below_2_tev,
            comma
        ));
    }
    out.push_str("      ]\n");
    out.push_str("    },\n");

    let excl_ctrl = &lhc_benchmarks[3];
    out.push_str("    \"negative_controls\": {\n");
    out.push_str("      \"flat_lambda_1\": {\n");
    out.push_str("        \"lambda\": 1.0,\n");
    out.push_str("        \"warp_k20\": 1.0,\n");
    out.push_str(&format!(
        "        \"required_fine_tuning_ratio\": {},\n",
        fmt_f(ew_over_m_pl_reduced)
    ));
    out.push_str(&format!(
        "        \"quadratic_tuning_orders\": {}\n",
        fmt_f(-ew_over_m_pl_reduced.log10())
    ));
    out.push_str("      },\n");
    out.push_str("      \"massless_m_phi_0\": {\n");
    out.push_str("        \"m_phi\": 0.0,\n");
    out.push_str(&format!(
        "        \"strictly_decreasing_1_to_40\": {},\n",
        massless_strictly_dec
    ));
    out.push_str(&format!(
        "        \"v_k1\": {},\n",
        fmt_f(massless_vals[0])
    ));
    out.push_str(&format!(
        "        \"v_k20\": {},\n",
        fmt_f(massless_vals[19])
    ));
    out.push_str(&format!(
        "        \"v_k40\": {},\n",
        fmt_f(massless_vals[39])
    ));
    out.push_str("        \"has_interior_minimum\": false\n");
    out.push_str("      },\n");
    out.push_str("      \"collider_excluded_kk\": {\n");
    out.push_str(&format!("        \"k_shells\": {},\n", excl_ctrl.k_shells));
    out.push_str(&format!(
        "        \"k_ads_over_m_pl_red\": {},\n",
        fmt_f(excl_ctrl.k_ads_over_m_pl_red)
    ));
    out.push_str(&format!(
        "        \"m1_kk_tev\": {},\n",
        fmt_f(excl_ctrl.m1_kk_tev)
    ));
    out.push_str("        \"bound_tev\": 2.0,\n");
    out.push_str(&format!(
        "        \"excluded\": {}\n",
        excl_ctrl.excluded_below_2_tev
    ));
    out.push_str("      }\n");
    out.push_str("    }\n");
    out.push_str("  },\n");

    // Part B
    out.push_str("  \"part_b_d4_matching_and_monopoles\": {\n");
    out.push_str("    \"small_k_isotropy\": {\n");
    out.push_str(&format!(
        "      \"probe_norm\": {},\n",
        fmt_f(isotropy.probe_norm)
    ));
    out.push_str(&format!(
        "      \"d4_continuum_ratio_axial\": {},\n",
        fmt_f(isotropy.d4_continuum_ratio_axial)
    ));
    out.push_str(&format!(
        "      \"d4_continuum_ratio_diag\": {},\n",
        fmt_f(isotropy.d4_continuum_ratio_diag)
    ));
    out.push_str(&format!(
        "      \"d4_c4_axial\": {},\n",
        fmt_f(isotropy.d4_c4_axial)
    ));
    out.push_str(&format!(
        "      \"d4_c4_diag\": {},\n",
        fmt_f(isotropy.d4_c4_diag)
    ));
    out.push_str(&format!(
        "      \"d4_c4_face\": {},\n",
        fmt_f(isotropy.d4_c4_face)
    ));
    out.push_str(&format!(
        "      \"d4_o4_anisotropy_err\": {},\n",
        fmt_f(isotropy.d4_o4_anisotropy_err)
    ));
    out.push_str(&format!(
        "      \"z4_c4_axial\": {},\n",
        fmt_f(isotropy.z4_c4_axial)
    ));
    out.push_str(&format!(
        "      \"z4_c4_diag\": {},\n",
        fmt_f(isotropy.z4_c4_diag)
    ));
    out.push_str(&format!(
        "      \"z4_cubic_anisotropy\": {}\n",
        fmt_f(isotropy.z4_cubic_anisotropy)
    ));
    out.push_str("    },\n");

    out.push_str("    \"scalar_bz_sweep\": {\n");
    out.push_str(&format!(
        "      \"i_tad_z4_richardson\": {},\n",
        fmt_f(i_tad_z4_rich)
    ));
    out.push_str(&format!(
        "      \"i_tad_z4_ref\": {},\n",
        fmt_f(I_TAD_Z4_REF)
    ));
    out.push_str(&format!(
        "      \"i_tad_z4_abs_err\": {},\n",
        fmt_f((i_tad_z4_rich - I_TAD_Z4_REF).abs())
    ));
    out.push_str(&format!(
        "      \"i_tad_d4_bz_richardson\": {},\n",
        fmt_f(i_tad_d4_bz_rich)
    ));
    out.push_str(&format!(
        "      \"i_tad_d4_coord_richardson\": {},\n",
        fmt_f(i_tad_d4_coord_rich)
    ));
    out.push_str(&format!(
        "      \"i_tad_d4_vol1_richardson\": {},\n",
        fmt_f(i_tad_d4_vol1_rich)
    ));
    out.push_str(&format!(
        "      \"delta_f0_coord_richardson\": {},\n",
        fmt_f(delta_f0_coord_rich)
    ));
    out.push_str(&format!(
        "      \"delta_f0_vol1_richardson\": {},\n",
        fmt_f(delta_f0_vol1_rich)
    ));
    out.push_str("      \"rows\": [\n");
    for (idx, r) in scalar_rows.iter().enumerate() {
        let comma = if idx + 1 < scalar_rows.len() { "," } else { "" };
        out.push_str(&format!(
            "        {{\"l_size\": {}, \"i_tad_z4\": {}, \"i_tad_d4_bz\": {}, \"i_tad_d4_coord\": {}, \"i_tad_d4_vol1\": {}, \"delta_f0_coord\": {}}}{}\n",
            r.l_size,
            fmt_f(r.i_tad_z4),
            fmt_f(r.i_tad_d4_bz),
            fmt_f(r.i_tad_d4_coord),
            fmt_f(r.i_tad_d4_vol1),
            fmt_f(r.delta_f0_coord),
            comma
        ));
    }
    out.push_str("      ]\n");
    out.push_str("    },\n");

    let write_sun = |buf: &mut String, name: &str, s: &SuNMatchingSummary, comma: &str| {
        buf.push_str(&format!("      \"{}\": {{\n", name));
        buf.push_str(&format!("        \"n_colors\": {},\n", s.n_colors));
        buf.push_str(&format!("        \"b0\": {},\n", fmt_f(s.b0)));
        buf.push_str(&format!("        \"c1_z4\": {},\n", fmt_f(s.c1_z4)));
        buf.push_str(&format!(
            "        \"c1_d4_vol1\": {},\n",
            fmt_f(s.c1_d4_vol1)
        ));
        buf.push_str(&format!(
            "        \"c1_d4_coord\": {},\n",
            fmt_f(s.c1_d4_coord)
        ));
        buf.push_str(&format!(
            "        \"lambda_ms_over_z4\": {},\n",
            fmt_f(s.lambda_ms_over_z4)
        ));
        buf.push_str(&format!(
            "        \"lambda_ms_over_z4_ref\": {},\n",
            fmt_f(s.lambda_ms_over_z4_ref)
        ));
        buf.push_str(&format!(
            "        \"lambda_ms_over_z4_rel_err\": {},\n",
            fmt_f(s.lambda_ms_over_z4_rel_err)
        ));
        buf.push_str(&format!(
            "        \"lambda_ms_over_d4_vol1\": {},\n",
            fmt_f(s.lambda_ms_over_d4_vol1)
        ));
        buf.push_str(&format!(
            "        \"lambda_ms_over_d4_coord\": {},\n",
            fmt_f(s.lambda_ms_over_d4_coord)
        ));
        buf.push_str(&format!(
            "        \"lambda_d4_over_z4_vol1\": {},\n",
            fmt_f(s.lambda_d4_over_z4_vol1)
        ));
        buf.push_str(&format!(
            "        \"lambda_d4_over_z4_coord\": {}\n",
            fmt_f(s.lambda_d4_over_z4_coord)
        ));
        buf.push_str(&format!("      }}{}\n", comma));
    };

    out.push_str("    \"one_loop_cdg_matching\": {\n");
    out.push_str("      \"t_lat_z4\": 1.0,\n");
    out.push_str("      \"k_p_z4\": 0.25,\n");
    out.push_str("      \"t_lat_d4\": 1.375,\n");
    out.push_str("      \"k_p_d4\": 0.34375,\n");
    out.push_str(&format!(
        "      \"c_adj_z4_computed\": {},\n",
        fmt_f(c_adj_z4_computed)
    ));
    out.push_str(&format!(
        "      \"c_n_z4_computed\": {},\n",
        fmt_f(c_n_z4_computed)
    ));
    out.push_str(&format!(
        "      \"c_n_z4_dashen_gross_ref\": {},\n",
        fmt_f(C_DG_Z4_REF)
    ));
    out.push_str(&format!(
        "      \"p_z4_half_computed\": {},\n",
        fmt_f(0.5 * c_n_z4_computed)
    ));
    out.push_str(&format!(
        "      \"p_z4_half_ref\": {},\n",
        fmt_f(P_Z4_HALF_REF)
    ));
    out.push_str(&format!(
        "      \"c_adj_d4_coord_computed\": {},\n",
        fmt_f(c_adj_d4_coord_computed)
    ));
    out.push_str(&format!(
        "      \"c_adj_d4_vol1_computed\": {},\n",
        fmt_f(c_adj_d4_vol1_computed)
    ));
    out.push_str(&format!(
        "      \"c_n_d4_coord_computed\": {},\n",
        fmt_f(c_n_d4_coord_computed)
    ));
    out.push_str(&format!(
        "      \"c_n_d4_vol1_computed\": {},\n",
        fmt_f(c_n_d4_vol1_computed)
    ));
    out.push_str(&format!(
        "      \"p_d4_half_vol1_computed\": {},\n",
        fmt_f(0.5 * c_n_d4_vol1_computed)
    ));
    write_sun(&mut out, "su2", &su2_match, ",");
    write_sun(&mut out, "su3", &su3_match, ",");
    out.push_str("      \"bf_grid_sweep_z4\": [\n");
    for (idx, r) in bf_sweep_z4.iter().enumerate() {
        let comma = if idx + 1 < bf_sweep_z4.len() { "," } else { "" };
        out.push_str(&format!(
            "        {{\"l_size\": {}, \"kappa\": {}, \"pi_adj_raw\": {}, \"b_lat_k\": {}, \"pi_adj_ir_sub\": {}, \"c_adj_coord\": {}, \"c_n_wilson_coord\": {}}}{}\n",
            r.l_size,
            fmt_f(r.kappa),
            fmt_f(r.pi_adj_raw),
            fmt_f(r.b_lat_k),
            fmt_f(r.pi_adj_ir_sub),
            fmt_f(r.c_adj_coord),
            fmt_f(r.c_n_wilson_coord),
            comma
        ));
    }
    out.push_str("      ],\n");
    out.push_str("      \"bf_grid_sweep_d4\": [\n");
    for (idx, r) in bf_sweep_d4.iter().enumerate() {
        let comma = if idx + 1 < bf_sweep_d4.len() { "," } else { "" };
        out.push_str(&format!(
            "        {{\"l_size\": {}, \"kappa\": {}, \"pi_adj_raw\": {}, \"b_lat_k\": {}, \"pi_adj_ir_sub\": {}, \"c_adj_coord\": {}, \"c_n_wilson_coord\": {}}}{}\n",
            r.l_size,
            fmt_f(r.kappa),
            fmt_f(r.pi_adj_raw),
            fmt_f(r.b_lat_k),
            fmt_f(r.pi_adj_ir_sub),
            fmt_f(r.c_adj_coord),
            fmt_f(r.c_n_wilson_coord),
            comma
        ));
    }
    out.push_str("      ]\n");
    out.push_str("    },\n");

    out.push_str("    \"covariant_xi_independence\": {\n");
    out.push_str(&format!("      \"torus_l_size\": {},\n", xi_z4.finest_l_size));
    out.push_str(&format!(
        "      \"tadpole_xi1_vs_xi0_z4_diff\": {},\n",
        fmt_f(xi_tadpole_z4_diff)
    ));
    out.push_str(&format!(
        "      \"tadpole_xi1_vs_xi0_d4_diff\": {},\n",
        fmt_f(xi_tadpole_d4_diff)
    ));
    out.push_str(&format!(
        "      \"bfg_pole_residual_z4\": {},\n",
        fmt_f(xi_z4.max_pole_residual)
    ));
    out.push_str(&format!(
        "      \"bfg_pole_residual_d4\": {},\n",
        fmt_f(xi_d4.max_pole_residual)
    ));
    out.push_str(&format!(
        "      \"bfg_xi_coeff_a_z4\": {},\n",
        fmt_f(xi_z4.xi_coeff_a)
    ));
    out.push_str(&format!(
        "      \"bfg_xi_coeff_b_z4\": {},\n",
        fmt_f(xi_z4.xi_coeff_b)
    ));
    out.push_str(&format!(
        "      \"bfg_xi_coeff_a_d4\": {},\n",
        fmt_f(xi_d4.xi_coeff_a)
    ));
    out.push_str(&format!(
        "      \"bfg_xi_coeff_b_d4\": {},\n",
        fmt_f(xi_d4.xi_coeff_b)
    ));
    out.push_str("      \"bfg_xi_coeff_a_cont_ref\": -2.0,\n");
    out.push_str("      \"bfg_xi_coeff_b_cont_ref\": -0.25,\n");
    out.push_str(&format!(
        "      \"lat_landau_shift_16pi2_z4\": {},\n",
        fmt_f(xi_z4.lat_landau_shift_16pi2)
    ));
    out.push_str(&format!(
        "      \"lat_landau_shift_16pi2_d4\": {},\n",
        fmt_f(xi_d4.lat_landau_shift_16pi2)
    ));
    out.push_str(&format!(
        "      \"cont_landau_shift_16pi2_ref\": {},\n",
        fmt_f(cont_landau_shift_16pi2)
    ));
    out.push_str(&format!(
        "      \"raw_pi_z4_xi1\": {},\n",
        fmt_f(xi_z4.raw_pi_xi1_finest)
    ));
    out.push_str(&format!(
        "      \"raw_pi_z4_xi0_landau\": {},\n",
        fmt_f(xi_z4.raw_pi_xi0_landau_finest)
    ));
    out.push_str(&format!(
        "      \"raw_pi_d4_xi1\": {},\n",
        fmt_f(xi_d4.raw_pi_xi1_finest)
    ));
    out.push_str(&format!(
        "      \"raw_pi_d4_xi0_landau\": {},\n",
        fmt_f(xi_d4.raw_pi_xi0_landau_finest)
    ));
    out.push_str(&format!(
        "      \"matched_delta1_su3_z4_xi1\": {},\n",
        fmt_f(matched_delta1_su3_z4_xi1)
    ));
    out.push_str(&format!(
        "      \"matched_delta1_su3_z4_xi0\": {},\n",
        fmt_f(matched_delta1_su3_z4_xi0)
    ));
    out.push_str(&format!(
        "      \"matched_delta1_su3_z4_diff\": {},\n",
        fmt_f(matched_delta1_su3_z4_diff)
    ));
    out.push_str(&format!(
        "      \"matched_delta1_su3_d4_xi1\": {},\n",
        fmt_f(matched_delta1_su3_d4_xi1)
    ));
    out.push_str(&format!(
        "      \"matched_delta1_su3_d4_xi0\": {},\n",
        fmt_f(matched_delta1_su3_d4_xi0)
    ));
    out.push_str(&format!(
        "      \"matched_delta1_su3_d4_diff\": {},\n",
        fmt_f(matched_delta1_su3_d4_diff)
    ));
    out.push_str(&format!(
        "      \"matched_delta1_su2_d4_diff\": {}\n",
        fmt_f(matched_delta1_su2_d4_diff)
    ));
    out.push_str("    },\n");

    out.push_str("    \"monopole_dilution_and_proton_decay\": {\n");
    out.push_str(&format!("      \"m_x_gev\": {},\n", fmt_f(M_X_HIGH_GEV)));
    out.push_str(&format!(
        "      \"alpha_gut_inv\": {},\n",
        fmt_f(ALPHA_GUT_INV_SPIN10)
    ));
    out.push_str(&format!(
        "      \"m_monopole_gev\": {},\n",
        fmt_f(m_monopole_gev)
    ));
    out.push_str(&format!(
        "      \"n_m_over_s_initial\": {},\n",
        fmt_f(n_m_over_s_initial)
    ));
    out.push_str(&format!(
        "      \"kibble_g_star_sm\": {},\n",
        fmt_f(KIBBLE_G_STAR_SM)
    ));
    out.push_str(&format!(
        "      \"preskill_prefactor_gstar_sm\": {},\n",
        fmt_f(preskill_prefactor_gstar_sm)
    ));
    out.push_str(&format!(
        "      \"gstar_sqrt_shell_shift\": {},\n",
        fmt_f(gstar_sqrt_shell_shift)
    ));
    out.push_str(&format!(
        "      \"k_parker_preskill_gstar_sm\": {},\n",
        k_parker_preskill_sm_val
    ));
    out.push_str(&format!(
        "      \"k_parker_bare_sqrt_gstar\": {},\n",
        k_parker_bare_sqrt_gstar_val
    ));
    out.push_str(&format!(
        "      \"flux_uninflated_cm2_s_sr\": {},\n",
        fmt_f(flux_uninflated)
    ));
    out.push_str(&format!(
        "      \"omega_m_h2_uninflated\": {},\n",
        fmt_f(omega_m_h2_uninflated)
    ));
    out.push_str(&format!(
        "      \"flux_parker_bound\": {},\n",
        fmt_f(FLUX_PARKER_BOUND)
    ));
    out.push_str(&format!(
        "      \"flux_macro_bound\": {},\n",
        fmt_f(FLUX_MACRO_BOUND)
    ));
    out.push_str(&format!(
        "      \"f0_over_parker\": {},\n",
        fmt_f(f0_over_parker)
    ));
    out.push_str(&format!("      \"k_parker\": {},\n", k_parker_val));
    out.push_str(&format!("      \"k_macro\": {},\n", k_macro_val));
    out.push_str(&format!("      \"k_overclosure\": {},\n", k_overclosure_val));
    out.push_str(&format!(
        "      \"n_efolds_parker\": {},\n",
        fmt_f((k_parker_val as f64) * ell)
    ));
    out.push_str(&format!(
        "      \"n_efolds_overclosure\": {},\n",
        fmt_f((k_overclosure_val as f64) * ell)
    ));
    out.push_str("      \"shell_table\": [\n");
    for (idx, r) in shell_table.iter().enumerate() {
        let comma = if idx + 1 < shell_table.len() { "," } else { "" };
        out.push_str(&format!(
            "        {{\"k\": {}, \"n_efolds\": {}, \"volume_dilution\": {}, \"flux_cm2_s_sr\": {}, \"omega_m_h2\": {}, \"clears_parker\": {}, \"clears_macro\": {}, \"clears_overclosure\": {}}}{}\n",
            r.k,
            fmt_f(r.n_efolds),
            fmt_f(r.volume_dilution),
            fmt_f(r.flux_cm2_s_sr),
            fmt_f(r.omega_m_h2),
            r.clears_parker,
            r.clears_macro,
            r.clears_overclosure,
            comma
        ));
    }
    out.push_str("      ],\n");
    out.push_str("      \"proton_decay_controls\": {\n");
    out.push_str(&format!(
        "        \"super_k_bound_yr\": {},\n",
        fmt_f(SUPER_K_PROTON_BOUND_YR)
    ));
    out.push_str(&format!(
        "        \"hyper_k_10yr_bound_yr\": {},\n",
        fmt_f(HYPER_K_10YR_BOUND_YR)
    ));
    out.push_str(&format!(
        "        \"su5_minimal_m_x_gev\": {},\n",
        fmt_f(M_X_SU5_2LOOP_GEV)
    ));
    out.push_str(&format!(
        "        \"su5_minimal_tau_p_yr\": {},\n",
        fmt_f(su5_2loop_tau)
    ));
    out.push_str(&format!(
        "        \"su5_minimal_excluded\": {},\n",
        su5_2loop_tau < SUPER_K_PROTON_BOUND_YR
    ));
    out.push_str(&format!(
        "        \"su5_canonical_1loop_m_x_gev\": {},\n",
        fmt_f(M_X_SU5_1LOOP_GEV)
    ));
    out.push_str(&format!(
        "        \"su5_canonical_1loop_tau_p_yr\": {},\n",
        fmt_f(su5_1loop_tau)
    ));
    out.push_str(&format!(
        "        \"su5_canonical_1loop_excluded\": {},\n",
        su5_1loop_tau < SUPER_K_PROTON_BOUND_YR
    ));
    out.push_str(&format!(
        "        \"spin10_ps_m_x_gev\": {},\n",
        fmt_f(M_X_PS_GEV)
    ));
    out.push_str(&format!(
        "        \"spin10_ps_tau_p_yr\": {},\n",
        fmt_f(spin10_ps_tau)
    ));
    out.push_str(&format!(
        "        \"spin10_ps_survives\": {},\n",
        spin10_ps_tau > SUPER_K_PROTON_BOUND_YR
    ));
    out.push_str(&format!(
        "        \"spin10_ps_clears_hyper_k_10yr\": {},\n",
        spin10_ps_tau > HYPER_K_10YR_BOUND_YR
    ));
    out.push_str(&format!(
        "        \"spin10_high_m_x_gev\": {},\n",
        fmt_f(M_X_HIGH_GEV)
    ));
    out.push_str(&format!(
        "        \"spin10_high_tau_p_yr\": {},\n",
        fmt_f(spin10_high_tau)
    ));
    out.push_str(&format!(
        "        \"spin10_high_survives\": {},\n",
        spin10_high_tau > SUPER_K_PROTON_BOUND_YR
    ));
    out.push_str(&format!(
        "        \"spin10_high_clears_hyper_k_10yr\": {}\n",
        spin10_high_tau > HYPER_K_10YR_BOUND_YR
    ));
    out.push_str("      }\n");
    out.push_str("    }\n");
    out.push_str("  },\n");

    out.push_str("  \"epistemic_boundaries\": {\n");
    out.push_str("    \"horosphere_warp_verified\": true,\n");
    out.push_str("    \"goldberger_wise_stabilization_verified\": true,\n");
    out.push_str("    \"kk_sturm_liouville_verified\": true,\n");
    out.push_str("    \"cdg_one_loop_matching_verified\": true,\n");
    out.push_str("    \"monopole_parker_dilution_verified\": true,\n");
    out.push_str("    \"bulk_scalar_mass_derived_from_bare_u\": false,\n");
    out.push_str("    \"uv_scale_derived_from_bare_u\": false,\n");
    out.push_str("    \"bare_coupling_derived_zero_param\": false\n");
    out.push_str("  }\n");
    out.push_str("}\n");

    if let Some(path) = out_path {
        let mut f = File::create(&path).unwrap_or_else(|e| {
            eprintln!("failed to create '{}': {}", path, e);
            process::exit(1);
        });
        f.write_all(out.as_bytes()).unwrap_or_else(|e| {
            eprintln!("failed to write '{}': {}", path, e);
            process::exit(1);
        });
    } else {
        print!("{}", out);
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_horosphere_warp_and_k20_brackets() {
        let lam = horo_lambda();
        let lam_inv = horo_lambda_inv();
        assert!((lam * lam_inv - 1.0).abs() < 1e-15);
        let w19 = lam_inv.powi(19);
        let w20 = lam_inv.powi(20);
        let w21 = lam_inv.powi(21);
        assert!(w20 > 4.8e-16 && w20 < 5.0e-16);
        assert!(w21 < V_EW_GEV / M_PL_REDUCED_GEV);
        assert!(V_EW_GEV / M_PL_REDUCED_GEV < w20);
        assert!(w20 < w19);
    }

    #[test]
    fn test_goldberger_wise_thomas_and_controls() {
        let eps: f64 = 0.05;
        let z_plus = (4.0 + eps + (eps * (4.0 + eps)).sqrt()) / (2.0 * (2.0 + eps));
        assert!((z_plus - 45.0 / 41.0).abs() < 1e-15);
        let v_uv = z_plus * horo_lambda();
        let v_ir = 1.0;

        let mut best_k = 0usize;
        let mut best_v = f64::INFINITY;
        for k in 1..=35 {
            let r = solve_gw_shell_bvp(eps, v_uv, v_ir, k);
            assert!(r.thomas_residual < 1e-13);
            let rel_diff =
                (r.v_gw_thomas - r.v_gw_closed_form).abs() / r.v_gw_closed_form.abs().max(1e-300);
            assert!(rel_diff < 1e-13);
            if r.v_gw_thomas < best_v {
                best_v = r.v_gw_thomas;
                best_k = k;
            }
        }
        assert_eq!(best_k, 20);
        assert!(best_v < 0.0);

        // Massless control must be strictly decreasing with no interior minimum
        let lam = horo_lambda();
        for k in 1..=30 {
            let vk = 2.0 * (v_ir - v_uv).powi(2) / (lam.powi(4 * k) - 1.0);
            let vk1 = 2.0 * (v_ir - v_uv).powi(2) / (lam.powi(4 * (k + 1)) - 1.0);
            assert!(vk1 < vk && vk1 > 0.0);
        }

        // Direct FD shell action must also stabilize at k = 20
        let fd = run_fd_shell_check();
        assert_eq!(fd.k_star_fd, 20);
        assert!(fd.thomas_residual_fd < 1e-13);
    }

    #[test]
    fn test_sturm_liouville_kk_graviton_and_orthogonality() {
        let r1 = solve_kk_graviton_spectrum(1, 20);
        let r16 = solve_kk_graviton_spectrum(16, 20);
        let r64 = solve_kk_graviton_spectrum(64, 20);
        assert!(r1.x0_zero_mode < 1e-14 && r1.max_rayleigh_diff < 1e-12 && r1.max_orth_err < 1e-11);
        assert!(r64.x0_zero_mode < 1e-14);
        assert!(r64.max_rayleigh_diff < 1e-12);
        assert!(r64.max_orth_err < 1e-11);
        assert!(r16.x1 > 0.0 && r16.x1 < r16.x2 && r16.x2 < r16.x3);

        let x1_rich = (16.0 * r64.x1 - r16.x1) / 15.0;
        let x2_rich = (16.0 * r64.x2 - r16.x2) / 15.0;
        let x3_rich = (16.0 * r64.x3 - r16.x3) / 15.0;
        assert!((x1_rich - BESSEL_J1_ROOTS[0]).abs() < 2e-3);
        assert!((x2_rich - BESSEL_J1_ROOTS[1]).abs() < 5e-3);
        assert!((x3_rich - BESSEL_J1_ROOTS[2]).abs() < 1e-2);
    }

    #[test]
    fn test_d4_isotropy_and_propagator_identities() {
        let iso = check_small_k_isotropy();
        assert!((iso.d4_continuum_ratio_axial - 1.0).abs() < 1e-6);
        assert!(iso.d4_o4_anisotropy_err < 1e-10);
        assert!(iso.z4_cubic_anisotropy > 0.05);

        let z4 = build_z4_spec();
        let d4 = build_d4_spec();
        let (gz, ez, xiz) = check_propagator_and_tadpole_xi(&z4);
        let (gd, ed, xid) = check_propagator_and_tadpole_xi(&d4);
        assert!(gz < 1e-13 && ez < 1e-12 && xiz < 1e-14);
        assert!(gd < 1e-13 && ed < 1e-12 && xid < 1e-14);
    }

    #[test]
    fn test_one_loop_cdg_xi_cancellation_and_dashen_gross() {
        let z4 = build_z4_spec();
        let d4 = build_d4_spec();
        assert!(check_k0_ward(&z4) < 1e-8);
        assert!(check_k0_ward(&d4) < 1e-8);

        let xz = integrate_bf_xi_sweep(&z4, 8, 2.0 * PI / 8.0, 2);
        let xd = integrate_bf_xi_sweep(&d4, 8, 2.0 * PI / 8.0, 2);
        assert!(xz.pole_residual < 1e-12);
        assert!(xd.pole_residual < 1e-12);

        let su2 = build_sun_matching(2, C_DG_Z4_REF, 0.231285, 0.223237, LAMBDA_MS_OVER_Z4_SU2_REF);
        let su3 = build_sun_matching(3, C_DG_Z4_REF, 0.231285, 0.223237, LAMBDA_MS_OVER_Z4_SU3_REF);
        assert!(su2.lambda_ms_over_z4_rel_err < 1e-4);
        assert!(su3.lambda_ms_over_z4_rel_err < 1e-4);
        assert!(
            (su3.lambda_d4_over_z4_vol1 - su3.lambda_ms_over_z4 / su3.lambda_ms_over_d4_vol1).abs()
                < 1e-14
        );

        let sym_pts: Vec<(f64, f64)> = [0.65_f64, 0.50, 0.35]
            .iter()
            .map(|&k| {
                let x = k * k;
                (x, 0.044956 - 0.0025 * x + 0.001055 * x * x.ln())
            })
            .collect();
        assert!((symanzik_kappa_extrapolate(&sym_pts) - 0.044956).abs() < 1e-13);
    }

    #[test]
    fn test_monopole_parker_dilution_and_proton_decay() {
        let lam = horo_lambda();
        let n_m_s = (M_X_HIGH_GEV / M_PL_REDUCED_GEV).powi(3);
        let n_m0 = n_m_s * S0_ENTROPY_CM3;
        let f0 = (n_m0 * V_MONOPOLE_CM_S) / (4.0 * PI);
        assert!(f0 / FLUX_PARKER_BOUND > 1e19);
        assert!(f0 / lam.powi(24) > FLUX_PARKER_BOUND);
        assert!(f0 / lam.powi(27) < FLUX_MACRO_BOUND);
        assert!(f0 / lam.powi(27) < FLUX_PARKER_BOUND);

        assert!(proton_lifetime_yr(M_X_SU5_2LOOP_GEV, ALPHA_GUT_INV_SU5) < SUPER_K_PROTON_BOUND_YR);
        assert!(proton_lifetime_yr(M_X_SU5_1LOOP_GEV, ALPHA_GUT_INV_SU5) < SUPER_K_PROTON_BOUND_YR);
        assert!(proton_lifetime_yr(M_X_PS_GEV, ALPHA_GUT_INV_SPIN10) > SUPER_K_PROTON_BOUND_YR);
        assert!(proton_lifetime_yr(M_X_PS_GEV, ALPHA_GUT_INV_SPIN10) > HYPER_K_10YR_BOUND_YR);
        assert!(proton_lifetime_yr(M_X_HIGH_GEV, ALPHA_GUT_INV_SPIN10) > SUPER_K_PROTON_BOUND_YR);
        assert!(proton_lifetime_yr(M_X_HIGH_GEV, ALPHA_GUT_INV_SPIN10) > HYPER_K_10YR_BOUND_YR);
    }
}
