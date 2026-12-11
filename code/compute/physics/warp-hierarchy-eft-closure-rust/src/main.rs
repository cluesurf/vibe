#![forbid(unsafe_code)]
#![deny(warnings)]
#![recursion_limit = "256"]

use base::cli::RunArgs;
use base::json::to_pretty_json_deterministic;
use clap::Parser;
use nalgebra::Matrix4;
use num_complex::Complex64;
use serde::Serialize;
use serde_json::json;
use sha2::{Digest, Sha256};
use std::f64::consts::{LN_10, PI};
use std::fmt::Write as _;
use std::fs;
use std::io::Write;
use std::path::{Path, PathBuf};
use std::process;
use std::time::Instant;

// =================================================================================================
// FUNDAMENTAL CONSTANTS & VERSION-LOCKED OBSERVATIONAL ANCHORS (CODATA 2022 / PDG 2024 / PLANCK 18)
// =================================================================================================

const C_KM_S: f64 = 299_792.458;
const GEV_M2_TO_CM2: f64 = 0.389_379_372e-27;
const HBAR_GEV_S: f64 = 6.582_119_569e-25;

const M_PL_RED_GEV: f64 = 2.435_323_20e18;
const M_PS_GEV: f64 = 1.436e11;
const M_GUT_GEV: f64 = 7.947e15;
const V_EW_GEV: f64 = 246.21965;
const M_H_GEV: f64 = 125.13;
const M_T_GEV: f64 = 172.69;
const M_B_MZ_GEV: f64 = 2.855;
const M_W_GEV: f64 = 80.377;
const SIN2_THETA_W: f64 = 0.23122;
const G_FERMI_GEV_M2: f64 = 1.166_378_8e-5;
const ALPHA_EM_LOW: f64 = 1.0 / 137.035_999_084;
const ALPHA_2_EW: f64 = 1.0 / 29.57;
const ALPHA_S_MZ: f64 = 0.1180;

const M_NUCLEON_GEV: f64 = 0.938_918_75;
const M_XE131_GEV: f64 = 131.0 * 0.931_494;
const Z_XE: f64 = 54.0;
const A_XE: f64 = 131.0;

// Halo velocity parameters: Baxter et al. (2021) / LZ 2024 Standard Halo Model recommendations
// (v_0 = 238 km/s, v_Earth = 250 km/s, v_esc = 544 km/s -> v_max = 794 km/s)
// plus conservative escape ceiling (v_max = 850 km/s).
const V0_SHM_KM_S: f64 = 238.0;
const V_EARTH_KM_S: f64 = 250.0;
const V_ESC_KM_S: f64 = 544.0;
const V_MAX_SHM_KM_S: f64 = V_ESC_KM_S + V_EARTH_KM_S; // 794.0 km/s
const V_MAX_CONS_KM_S: f64 = 850.0;

// {3,4,3,4} warp geometry & Bessel zeros
const BESSEL_J1_1: f64 = 3.831_705_970_207_512_5;
const BESSEL_J0_1: f64 = 2.404_825_557_695_772_8;

// Composite-Higgs strong coupling g_* tying f_H = Lambda_IR / g_*
const G_STAR_COMPOSITE: f64 = 3.0;

// Goldberger-Wise small-backreaction perturbativity threshold (m_rad / Lambda_IR <= 0.25)
const GW_PERTURBATIVITY_RATIO_MAX: f64 = 0.25;

// PDG 2024 Electroweak oblique parameters (U = 0 fit, 2 degrees of freedom)
const PDG_S_EXP: f64 = -0.04;
const PDG_S_ERR: f64 = 0.10;
const PDG_T_EXP: f64 = 0.01;
const PDG_T_ERR: f64 = 0.12;
const PDG_RHO_ST: f64 = 0.92;
const CHI2_ST_95CL: f64 = 5.991_464_5;

// Observational bounds (8 EFT consistency & perturbativity checks)
const LHC_MKK_LOWER_GEV: f64 = 4_200.0;
const BBN_CMB_DELTA_NEFF_MAX: f64 = 0.28;
const STRONG_CP_THETA_MAX: f64 = 1.0e-10;
const NEDM_BOUND_E_CM: f64 = 1.8e-26;
const PLANCK_OMEGA_C_H2: f64 = 0.1200;
const PLANCK_OMEGA_C_H2_SIGMA: f64 = 0.0012;
const PLANCK_ETA_B: f64 = 6.12e-10;
const PLANCK_ETA_B_SIGMA: f64 = 0.04e-10;
const S0_OVER_RHO_C_H2_GEV_INV: f64 = 2.743_7e8;

// Canonical SHA-256 of note/data/cosmo/planck-desi-shoes-lz-public.json
const EXPECTED_BUNDLE1_SHA256: &str =
    "e8680c23937d09cf1585789c5101968fa4728c5970f3aabcd9dd344da1586634";
const EXPECTED_LZ_PROVENANCE_SHA256: &str =
    "e995f2a1f922a55f9d9601aa6ac8dc6e8d98377b893f6187f50964e054068448";

// Standard Model relativistic degrees of freedom g_*(T)
const G_STAR_TAB: [(f64, f64); 13] = [
    (1.0e-4, 3.36),
    (5.0e-4, 10.75),
    (1.0e-2, 10.75),
    (5.0e-2, 13.5),
    (1.0e-1, 17.25),
    (1.5e-1, 25.0),
    (2.0e-1, 42.0),
    (3.0e-1, 56.0),
    (1.0, 69.0),
    (5.0, 82.0),
    (20.0, 86.25),
    (100.0, 96.25),
    (300.0, 106.75),
];

// =================================================================================================
// FIPS 180-4 SHA-256 VIA STANDARD `sha2` CRATE
// =================================================================================================

fn sha256_hex(data: &[u8]) -> String {
    let digest = Sha256::digest(data);
    let mut out = String::with_capacity(64);
    for byte in digest {
        let _ = write!(out, "{:02x}", byte);
    }
    out
}

fn log_interp(x: f64, table: &[(f64, f64)]) -> f64 {
    if x <= table[0].0 {
        return table[0].1;
    }
    let last = table.len() - 1;
    if x >= table[last].0 {
        let p0 = table[last - 1];
        let p1 = table[last];
        let slope = (p1.1.ln() - p0.1.ln()) / (p1.0.ln() - p0.0.ln());
        return (p1.1.ln() + slope * (x.ln() - p1.0.ln())).exp();
    }
    for i in 0..last {
        let p0 = table[i];
        let p1 = table[i + 1];
        if x >= p0.0 && x <= p1.0 {
            let t = (x.ln() - p0.0.ln()) / (p1.0.ln() - p0.0.ln());
            return (p0.1.ln() + t * (p1.1.ln() - p0.1.ln())).exp();
        }
    }
    table[last].1
}

// =================================================================================================
// PHYSICS KERNEL 1: {3,4,3,4} WARP GEOMETRY, GW BACKREACTION & BARBIERI-GIUDICE TUNING
// =================================================================================================

fn lambda_horo() -> f64 {
    3.0 + 2.0 * 2.0_f64.sqrt()
}

fn lambda_ir_at_k(k_ew: f64) -> f64 {
    M_PL_RED_GEV * lambda_horo().powf(-k_ew)
}

/// Self-consistent effective warp depth k_ew(Lambda_IR) = ln(M_Pl_red / Lambda_IR) / ln(3 + 2 sqrt 2).
fn k_ew_from_lambda_ir(lambda_ir_gev: f64) -> f64 {
    (M_PL_RED_GEV / lambda_ir_gev).ln() / lambda_horo().ln()
}

fn k_pi_r_from_lambda_ir(lambda_ir_gev: f64) -> f64 {
    (M_PL_RED_GEV / lambda_ir_gev).ln()
}

fn barbieri_giudice_composite(f_scale_gev: f64) -> f64 {
    (f_scale_gev * f_scale_gev) / (2.0 * V_EW_GEV * V_EW_GEV)
}

fn barbieri_giudice_top_loop(m_kk_vec_gev: f64) -> f64 {
    let y_t = 2.0_f64.sqrt() * M_T_GEV / V_EW_GEV;
    (3.0 * y_t * y_t / (4.0 * PI * PI)) * (m_kk_vec_gev * m_kk_vec_gev) / (M_H_GEV * M_H_GEV)
}

fn barbieri_giudice_gw_warp(k_pi_r: f64) -> f64 {
    k_pi_r
}

#[allow(dead_code)]
#[derive(Clone, Debug)]
struct GwBackreactionResult {
    m_rad_over_lambda_ir: f64,
    l_times_eps: f64,
    eps_at_l_half: f64,
    log10_vuv_over_vir_at_l_half: f64,
    perturbative_pass: bool,
}

/// Goldberger-Wise small-backreaction diagnostic (Csaki-Graesser-Kribs 2000):
/// m_rad^2 = (4/3) l^2 eps^2 Lambda_IR^2  ==>  l * eps = (sqrt(3)/2) * (m_rad / Lambda_IR),
/// with v_UV / v_IR = exp(eps * k pi R). Perturbative RS1/GW requires m_rad / Lambda_IR <= 0.25.
fn eval_gw_backreaction(m_rad_gev: f64, lambda_ir_gev: f64, k_pi_r: f64) -> GwBackreactionResult {
    let m_rad_over_lambda_ir = m_rad_gev / lambda_ir_gev;
    let l_times_eps = (3.0_f64.sqrt() / 2.0) * m_rad_over_lambda_ir;
    let eps_at_l_half = l_times_eps / 0.5;
    let log10_vuv_over_vir_at_l_half = (eps_at_l_half * k_pi_r) / LN_10;
    GwBackreactionResult {
        m_rad_over_lambda_ir,
        l_times_eps,
        eps_at_l_half,
        log10_vuv_over_vir_at_l_half,
        perturbative_pass: m_rad_over_lambda_ir <= GW_PERTURBATIVITY_RATIO_MAX,
    }
}

// =================================================================================================
// PHYSICS KERNEL 2: CORRELATED PDG 2024 OBLIQUE (S, T) WITH TRUE SPIN-1 m_KK^vec & ADMS S_RS
// =================================================================================================

fn chi2_oblique_st(s: f64, t: f64) -> f64 {
    let ds = (s - PDG_S_EXP) / PDG_S_ERR;
    let dt = (t - PDG_T_EXP) / PDG_T_ERR;
    (ds * ds - 2.0 * PDG_RHO_ST * ds * dt + dt * dt) / (1.0 - PDG_RHO_ST * PDG_RHO_ST)
}

#[derive(Clone, Debug)]
struct ObliqueResult {
    s_flat: f64,
    s_rs_warped: f64,
    t_1loop: f64,
    t_no_custodial: f64,
    s_rad_mix: f64,
    t_rad_mix: f64,
    delta_g_bl: f64,
    chi2_flat: f64,
    chi2_rs_warped: f64,
    chi2_no_custodial: f64,
}

/// Evaluates PDG 2024 oblique (S, T) using the physical spin-1 KK gauge mass m_kk_vec = j_{0,1} * Lambda_IR:
///   - Minimal SILH / flat NDA: S_flat = 4 * pi * (v / m_kk_vec)^2
///   - Exact ADMS warped RS1:   S_RS   = 2 * pi * (v / Lambda_IR)^2 = 2 * pi * j_{0,1}^2 * (v / m_kk_vec)^2
///   - Custodial 1-loop top:    T_1L   = (9 y_t^4 / (16 pi^2 alpha_em)) * (v / m_kk_vec)^2
///   - Non-custodial RS1 tree:  T_nc   = (pi * (k pi R) / (2 cos^2 theta_W)) * (v / Lambda_IR)^2
fn eval_oblique_st(
    m_kk_vec_gev: f64,
    lambda_ir_gev: f64,
    k_pi_r: f64,
    m_rad_gev: f64,
    xi_rad_mix: f64,
) -> ObliqueResult {
    let xi_vec = (V_EW_GEV / m_kk_vec_gev).powi(2);
    let xi_ir = (V_EW_GEV / lambda_ir_gev).powi(2);
    let y_t = 2.0_f64.sqrt() * M_T_GEV / V_EW_GEV;
    let cos2_w = 1.0 - SIN2_THETA_W;

    let c_s_flat = 4.0 * PI;
    let c_t_1l = 9.0 * y_t.powi(4) / (16.0 * PI * PI * ALPHA_EM_LOW);
    let c_gb_plr = (y_t * y_t) / (16.0 * PI * PI);

    // Radion-Higgs mixing oblique loop shift (decouples as (v/Lambda_rad)^2 * (m_H/m_rad)^4)
    let lambda_rad = 6.0_f64.sqrt() * lambda_ir_gev;
    let denom = (m_rad_gev * m_rad_gev - M_H_GEV * M_H_GEV)
        .abs()
        .max(25.0 * 25.0);
    let sin_gamma =
        (xi_rad_mix * (V_EW_GEV / lambda_rad) * (M_H_GEV * M_H_GEV / denom)).min(0.95);
    let log_ratio = (m_rad_gev / M_H_GEV).max(1.01).ln();
    let s_rad_mix = (sin_gamma * sin_gamma / (12.0 * PI)) * log_ratio;
    let t_rad_mix = -(3.0 * sin_gamma * sin_gamma / (16.0 * PI * cos2_w)) * log_ratio;

    let s_flat = c_s_flat * xi_vec + s_rad_mix;
    let s_rs_warped = 2.0 * PI * xi_ir + s_rad_mix;
    let t_1loop = c_t_1l * xi_vec + t_rad_mix;
    let t_no_custodial = (PI * k_pi_r / (2.0 * cos2_w)) * xi_ir;
    let delta_g_bl = c_gb_plr * xi_vec;

    ObliqueResult {
        s_flat,
        s_rs_warped,
        t_1loop,
        t_no_custodial,
        s_rad_mix,
        t_rad_mix,
        delta_g_bl,
        chi2_flat: chi2_oblique_st(s_flat, t_1loop),
        chi2_rs_warped: chi2_oblique_st(s_rs_warped, t_1loop),
        chi2_no_custodial: chi2_oblique_st(s_rs_warped, t_no_custodial),
    }
}

// =================================================================================================
// PHYSICS KERNEL 3: INELASTIC PSEUDO-DIRAC + RADION + KK DIRECT DETECTION VS LIVE HEPDATA LZ 2024
// =================================================================================================

fn inelastic_delta_m_crit_kev(m_dm_gev: f64, v_max_km_s: f64) -> f64 {
    let mu_xe = (m_dm_gev * M_XE131_GEV) / (m_dm_gev + M_XE131_GEV);
    let beta = v_max_km_s / C_KM_S;
    0.5 * mu_xe * beta * beta * 1.0e6
}

/// Conservative kinematic phase-space upper bound eta(v_min^*)/eta(0) under the Baxter et al. (2021)
/// LZ 2024 SHM (v_0 = 238, v_E = 250, v_esc = 544 -> v_max = 794 km/s) at the minimal threshold
/// v_min^* = sqrt(2 delta_m / mu_Xe), omitting Helm F^2(E_R) and finite-ROI recoil suppression.
/// Equals 1.0 at delta_m = 0 and identically 0.0 for v_min^* >= 794 km/s (delta_m >= 385.8 keV).
fn shm_inelastic_phase_space_upper_bound(m_dm_gev: f64, delta_m_kev: f64) -> f64 {
    if delta_m_kev <= 0.0 {
        return 1.0;
    }
    let mu_xe = (m_dm_gev * M_XE131_GEV) / (m_dm_gev + M_XE131_GEV);
    let v_min_km_s = ((2.0 * delta_m_kev * 1.0e-6) / mu_xe).sqrt() * C_KM_S;
    if v_min_km_s >= V_MAX_SHM_KM_S {
        return 0.0;
    }
    let integrate_from = |v_lo: f64| -> f64 {
        if v_lo >= V_MAX_SHM_KM_S {
            return 0.0;
        }
        let n = 200;
        let h = (V_MAX_SHM_KM_S - v_lo) / (n as f64);
        let mut sum = 0.0;
        for i in 0..=n {
            let v = v_lo + (i as f64) * h;
            let u_lo = (v - V_EARTH_KM_S).abs() / V0_SHM_KM_S;
            let u_hi = (v + V_EARTH_KM_S).min(V_ESC_KM_S) / V0_SHM_KM_S;
            let val = if u_lo < V_ESC_KM_S / V0_SHM_KM_S {
                ((-u_lo * u_lo).exp() - (-u_hi * u_hi).exp()).max(0.0)
            } else {
                0.0
            };
            let w = if i == 0 || i == n {
                1.0
            } else if i % 2 == 1 {
                4.0
            } else {
                2.0
            };
            sum += w * val;
        }
        sum * h / 3.0
    };
    let full = integrate_from(0.0);
    if full <= 0.0 {
        return 0.0;
    }
    (integrate_from(v_min_km_s) / full).clamp(0.0, 1.0)
}

fn sigma_si_tree_z_cm2(m_dm_gev: f64) -> f64 {
    let mu_n = (M_NUCLEON_GEV * m_dm_gev) / (M_NUCLEON_GEV + m_dm_gev);
    let q_over_a = (A_XE - Z_XE - (1.0 - 4.0 * SIN2_THETA_W) * Z_XE) / A_XE;
    ((G_FERMI_GEV_M2 * G_FERMI_GEV_M2 * mu_n * mu_n) / (2.0 * PI))
        * q_over_a
        * q_over_a
        * GEV_M2_TO_CM2
}

fn sigma_si_ew_1loop_cm2(m_dm_gev: f64) -> f64 {
    let mu_n = (M_NUCLEON_GEV * m_dm_gev) / (M_NUCLEON_GEV + m_dm_gev);
    let f_n = ((ALPHA_2_EW * ALPHA_2_EW) / (4.0 * M_W_GEV.powi(3))) * 0.0445 * M_NUCLEON_GEV;
    (4.0 / PI) * mu_n * mu_n * f_n * f_n * GEV_M2_TO_CM2
}

/// RS1 bulk-gluon trace-anomaly radion-nucleon coupling factor: f_rad_bulk = 1 - 1 / (k pi r_c).
fn f_rad_bulk_rs1(k_pi_r: f64) -> f64 {
    1.0 - (1.0 / k_pi_r)
}

#[allow(dead_code)]
#[derive(Clone, Debug)]
struct DirectDetectionResult {
    f_rad_bulk: f64,
    sigma_tree_z_upper_cm2: f64,
    sigma_radion_ir_cm2: f64,
    sigma_radion_bulk_cm2: f64,
    sigma_kk_grav_cm2: f64,
    sigma_ew_1loop_cm2: f64,
    sigma_total_ir_cm2: f64,
    sigma_total_bulk_cm2: f64,
    lz_limit_cm2: f64,
    lz_ratio_ir: f64,
    lz_ratio_bulk: f64,
    delta_m_crit_shm_kev: f64,
    delta_m_crit_cons_kev: f64,
    shm_kinematic_upper_bound: f64,
}

fn eval_direct_detection(
    m_dm_gev: f64,
    delta_m_kev: f64,
    lambda_ir_gev: f64,
    k_pi_r: f64,
    m_rad_gev: f64,
    m_kk_grav_gev: f64,
    c_rad: f64,
    lz_pts: &[(f64, f64)],
) -> DirectDetectionResult {
    let mu_n = (m_dm_gev * M_NUCLEON_GEV) / (m_dm_gev + M_NUCLEON_GEV);
    let lambda_rad = 6.0_f64.sqrt() * lambda_ir_gev;
    let f_rad_bulk = f_rad_bulk_rs1(k_pi_r);

    let amp_rad_ir = (c_rad * 1.0 * M_NUCLEON_GEV * m_dm_gev)
        / (lambda_rad * lambda_rad * m_rad_gev * m_rad_gev);
    let amp_rad_bulk = (c_rad * f_rad_bulk * M_NUCLEON_GEV * m_dm_gev)
        / (lambda_rad * lambda_rad * m_rad_gev * m_rad_gev);
    let amp_kk = (0.5 * M_NUCLEON_GEV * m_dm_gev)
        / (lambda_ir_gev * lambda_ir_gev * m_kk_grav_gev * m_kk_grav_gev);
    let amp_ew_1l =
        2.0 * ((ALPHA_2_EW * ALPHA_2_EW) / (4.0 * M_W_GEV.powi(3))) * 0.0445 * M_NUCLEON_GEV;

    let to_cm2 = |amp: f64| (1.0 / PI) * mu_n * mu_n * amp * amp * GEV_M2_TO_CM2;
    let sigma_radion_ir_cm2 = to_cm2(amp_rad_ir);
    let sigma_radion_bulk_cm2 = to_cm2(amp_rad_bulk);
    let sigma_kk_grav_cm2 = to_cm2(amp_kk);
    let sigma_ew_1loop_cm2 = sigma_si_ew_1loop_cm2(m_dm_gev);

    let shm_kinematic_upper_bound = shm_inelastic_phase_space_upper_bound(m_dm_gev, delta_m_kev);
    let sigma_tree_z_upper_cm2 = sigma_si_tree_z_cm2(m_dm_gev) * shm_kinematic_upper_bound;

    // Scalar + twist-2 coherent sum plus conservative kinematic upper bound on inelastic vector-Z
    let sigma_scalar_ir = to_cm2(amp_rad_ir + amp_kk + amp_ew_1l);
    let sigma_scalar_bulk = to_cm2(amp_rad_bulk + amp_kk + amp_ew_1l);
    let sigma_total_ir_cm2 = sigma_tree_z_upper_cm2 + sigma_scalar_ir;
    let sigma_total_bulk_cm2 = sigma_tree_z_upper_cm2 + sigma_scalar_bulk;

    let lz_limit_cm2 = log_interp(m_dm_gev, lz_pts);
    DirectDetectionResult {
        f_rad_bulk,
        sigma_tree_z_upper_cm2,
        sigma_radion_ir_cm2,
        sigma_radion_bulk_cm2,
        sigma_kk_grav_cm2,
        sigma_ew_1loop_cm2,
        sigma_total_ir_cm2,
        sigma_total_bulk_cm2,
        lz_limit_cm2,
        lz_ratio_ir: sigma_total_ir_cm2 / lz_limit_cm2,
        lz_ratio_bulk: sigma_total_bulk_cm2 / lz_limit_cm2,
        delta_m_crit_shm_kev: inelastic_delta_m_crit_kev(m_dm_gev, V_MAX_SHM_KM_S),
        delta_m_crit_cons_kev: inelastic_delta_m_crit_kev(m_dm_gev, V_MAX_CONS_KM_S),
        shm_kinematic_upper_bound,
    }
}

// =================================================================================================
// PHYSICS KERNEL 4: STIFF 2->2 CO-ANNIHILATION BOLTZMANN RELIC SOLVER (OMEGA_C h^2 = 0.1200)
// =================================================================================================

fn sm_g_star(t_gev: f64) -> f64 {
    if t_gev >= 300.0 {
        return 106.75;
    }
    log_interp(t_gev, &G_STAR_TAB)
}

fn bessel_k_scaled(order: i32, x: f64) -> f64 {
    let t_max = (1.0 + 48.0 / x.max(1.0e-3)).acosh() + 1.0;
    let n = 160;
    let h = t_max / (n as f64);
    let mut sum = 0.0;
    let ord = order as f64;
    for i in 0..=n {
        let t = (i as f64) * h;
        let w = if i == 0 || i == n {
            1.0
        } else if i % 2 == 1 {
            4.0
        } else {
            2.0
        };
        sum += w * (-x * (t.cosh() - 1.0)).exp() * (ord * t).cosh();
    }
    sum * h / 3.0
}

fn y_eq_boltzmann(x: f64, g_eff: f64, g_star_s: f64) -> f64 {
    (45.0 / (4.0 * PI.powi(4))) * (g_eff / g_star_s) * x * x * (-x).exp() * bessel_k_scaled(2, x)
}

fn doublet_sigma_v_gev_m2(m_dm_gev: f64) -> f64 {
    let g2_sq = 4.0 * PI * ALPHA_2_EW;
    let tan2_w = SIN2_THETA_W / (1.0 - SIN2_THETA_W);
    let coeff = 21.0 + 3.0 * tan2_w + 11.0 * tan2_w * tan2_w;
    ((g2_sq * g2_sq) / (512.0 * PI * m_dm_gev * m_dm_gev)) * coeff
}

fn solve_2to2_freezeout(
    m_dm_gev: f64,
    sigma_v_gev_m2: f64,
    delta_m_kev: f64,
    delta_m_charged_mev: f64,
) -> (f64, f64) {
    let df_n = (delta_m_kev * 1.0e-6) / m_dm_gev;
    let df_c = (delta_m_charged_mev * 1.0e-3) / m_dm_gev;
    let u_max = 1000.0_f64.ln();
    let n_steps = 1200;
    let du = u_max / (n_steps as f64);
    let g_eff_at = |x: f64| -> f64 {
        2.0 + 2.0 * (1.0 + df_n).powf(1.5) * (-x * df_n).exp()
            + 4.0 * (1.0 + df_c).powf(1.5) * (-x * df_c).exp()
    };

    let mut y = y_eq_boltzmann(1.0, g_eff_at(1.0), sm_g_star(m_dm_gev));
    let mut x_f = 20.0;
    let mut froze = false;
    let prefac = ((2.0 * PI * PI) / 45.0) / ((PI * PI) / 90.0).sqrt();

    for step in 0..n_steps {
        let u_next = ((step + 1) as f64) * du;
        let x = u_next.exp();
        let dx = x - (u_next - du).exp();
        let g_star = sm_g_star(m_dm_gev / x);
        let y_eq = y_eq_boltzmann(x, g_eff_at(x), g_star);
        let rate = (prefac * g_star.sqrt() * M_PL_RED_GEV * m_dm_gev * sigma_v_gev_m2) / (x * x);
        let a = dx * rate;
        let c_term = y + a * y_eq * y_eq;
        y = if a * c_term < 1.0e-10 {
            c_term / (1.0 + a * c_term)
        } else {
            (2.0 * c_term) / (1.0 + (1.0 + 4.0 * a * c_term).sqrt())
        };
        if !froze && x > 5.0 && y > 2.5 * y_eq {
            x_f = x;
            froze = true;
        }
    }
    (m_dm_gev * y * S0_OVER_RHO_C_H2_GEV_INV, x_f)
}

fn solve_doublet_mass_for_planck_relic(delta_m_kev: f64) -> (f64, f64, f64) {
    let mut lo = 800.0;
    let mut hi = 1500.0;
    for _ in 0..42 {
        let mid = 0.5 * (lo + hi);
        let (om, _) = solve_2to2_freezeout(mid, doublet_sigma_v_gev_m2(mid), delta_m_kev, 355.0);
        if om < PLANCK_OMEGA_C_H2 {
            lo = mid;
        } else {
            hi = mid;
        }
    }
    let m_star = 0.5 * (lo + hi);
    let (om, x_f) = solve_2to2_freezeout(m_star, doublet_sigma_v_gev_m2(m_star), delta_m_kev, 355.0);
    (m_star, om, x_f)
}

// =================================================================================================
// PHYSICS KERNEL 5: COUPLED 2-FLAVOR (tau + perp) BOLTZMANN LEPTOGENESIS AT M_1 = M_PS
// =================================================================================================

fn solve_two_flavor_boltzmann_stiff(
    k_tau: f64,
    k_perp: f64,
    eps_tau: f64,
    eps_perp: f64,
    m1_gev: f64,
    m_bar_ev: f64,
    include_delta_l2: bool,
    n_steps: usize,
) -> (f64, f64) {
    let k_tot = k_tau + k_perp;
    let u_min = 0.1_f64.ln();
    let u_max = 60.0_f64.ln();
    let du = (u_max - u_min) / (n_steps as f64);

    let w_dl2_coeff = if include_delta_l2 {
        0.186 * (m1_gev / 1.0e10) * (m_bar_ev / 0.05).powi(2)
    } else {
        0.0
    };

    let c00 = 417.0 / 589.0;
    let c01 = -120.0 / 589.0;
    let c10 = -30.0 / 589.0;
    let c11 = 390.0 / 589.0;

    let eval_coeffs = |u: f64| -> (f64, f64, f64, f64, f64, f64) {
        let z = u.exp();
        let k1s = bessel_k_scaled(1, z);
        let k2s = bessel_k_scaled(2, z);
        let eq = 0.5 * z * z * k2s * (-z).exp();
        let d_u = k_tot * z * z * (k1s / k2s);
        let w_id_unit_u = 0.25 * z.powi(4) * k1s * (-z).exp();
        let w_dl2_u = if z >= 1.0 {
            w_dl2_coeff / z
        } else {
            w_dl2_coeff * z
        };
        let w_tau = k_tau * w_id_unit_u;
        let w_perp = k_perp * w_id_unit_u;
        let m00 = w_tau * c00 + w_dl2_u;
        let m01 = w_tau * c01;
        let m10 = w_perp * c10;
        let m11 = w_perp * c11 + w_dl2_u;
        (eq, d_u, m00, m01, m10, m11)
    };

    let mut cur = eval_coeffs(u_min);
    let mut y_n = 0.0;
    let mut y_tau = 0.0;
    let mut y_perp = 0.0;

    for s in 0..n_steps {
        let nxt = eval_coeffs(u_min + ((s + 1) as f64) * du);
        let h2 = 0.5 * du;

        let y_n_next = (y_n * (1.0 - h2 * cur.1) + h2 * (cur.1 * cur.0 + nxt.1 * nxt.0))
            / (1.0 + h2 * nxt.1);

        let src_cur = -cur.1 * (y_n - cur.0);
        let src_nxt = -nxt.1 * (y_n_next - nxt.0);

        let rhs0 = (1.0 - h2 * cur.2) * y_tau - h2 * cur.3 * y_perp
            + h2 * eps_tau * (src_cur + src_nxt);
        let rhs1 = -h2 * cur.4 * y_tau + (1.0 - h2 * cur.5) * y_perp
            + h2 * eps_perp * (src_cur + src_nxt);

        let a00 = 1.0 + h2 * nxt.2;
        let a01 = h2 * nxt.3;
        let a10 = h2 * nxt.4;
        let a11 = 1.0 + h2 * nxt.5;
        let det = a00 * a11 - a01 * a10;
        assert!(det.abs() > 1.0e-18, "singular 2x2 CN step");

        y_tau = (a11 * rhs0 - a01 * rhs1) / det;
        y_perp = (-a10 * rhs0 + a00 * rhs1) / det;
        y_n = y_n_next;
        cur = nxt;
    }

    let n_bl = y_tau + y_perp;
    let c_conv = ((28.0 / 79.0) * 0.75) / (2387.0 / 86.0);
    (n_bl, c_conv * n_bl.abs())
}

#[allow(dead_code)]
#[derive(Clone, Debug)]
struct LeptogenesisResult {
    m1_gev: f64,
    eps_di_max: f64,
    eps_total_required: f64,
    total_cp_headroom: f64,
    flavored_di_headroom: f64,
    eta_b_achieved: f64,
    richardson_rel_err: f64,
    viable: bool,
}

fn eval_two_flavor_leptogenesis(m1_gev: f64, k_tot: f64, p_tau: f64) -> LeptogenesisResult {
    // Davidson-Ibarra upper bound: eps_DI^max = (3 / (16 pi)) * (M_1 * (m_3 - m_1)(M_PS) / v_H^2)
    // with v_H = v_EW / sqrt(2) = 174.104 GeV and Weinberg RGE factor 0.774 for A_4 NO (m_3 - m_1 = 45.6 meV).
    let v_h_gev = V_EW_GEV / 2.0_f64.sqrt();
    let delta_m_gev = ((50.4 - 4.8) * 1.0e-12) / 0.774;
    let m_bar_ev = 0.0508;
    let eps_di_max = (3.0 / (16.0 * PI)) * (m1_gev * delta_m_gev) / (v_h_gev * v_h_gev);

    let k_tau = k_tot * p_tau;
    let k_perp = k_tot * (1.0 - p_tau);
    let w_tau = p_tau.sqrt();
    let w_perp = (1.0 - p_tau).sqrt();

    let (_, eta_600) =
        solve_two_flavor_boltzmann_stiff(k_tau, k_perp, w_tau, w_perp, m1_gev, m_bar_ev, true, 600);
    let (_, eta_1200) = solve_two_flavor_boltzmann_stiff(
        k_tau, k_perp, w_tau, w_perp, m1_gev, m_bar_ev, true, 1200,
    );
    let (_, eta_2400) = solve_two_flavor_boltzmann_stiff(
        k_tau, k_perp, w_tau, w_perp, m1_gev, m_bar_ev, true, 2400,
    );
    let r_600 = (4.0 * eta_1200 - eta_600) / 3.0;
    let eta_unit = (4.0 * eta_2400 - eta_1200) / 3.0;
    let richardson_rel_err = (eta_unit - r_600).abs() / eta_unit.max(1.0e-30);

    // For same-sign flavored asymmetries (eps_tau, eps_perp > 0), the unflavored DI sum enforces
    // |eps_1| = eps_tau + eps_perp = alpha * (sqrt(p_tau) + sqrt(1 - p_tau)) <= eps_DI^max.
    let alpha_req = PLANCK_ETA_B / eta_unit;
    let eps_total_required = alpha_req * (w_tau + w_perp);
    let total_cp_headroom = eps_di_max / eps_total_required;
    let flavored_di_headroom = eps_di_max / alpha_req;

    let alpha_max_same_sign = eps_di_max / (w_tau + w_perp);
    let alpha_eff = alpha_req.min(alpha_max_same_sign);
    let eta_b_achieved = alpha_eff * eta_unit;

    LeptogenesisResult {
        m1_gev,
        eps_di_max,
        eps_total_required,
        total_cp_headroom,
        flavored_di_headroom,
        eta_b_achieved,
        richardson_rel_err,
        viable: total_cp_headroom >= 1.0,
    }
}

// =================================================================================================
// PHYSICS KERNEL 6: BBN / CMB DELTA N_EFF (RADION LIFETIME + NON-QCD THERMAL SCALAR CEILING)
// =================================================================================================

#[allow(dead_code)]
#[derive(Clone, Debug)]
struct DeltaNeffResult {
    t_dec_scalar_gev: f64,
    g_star_dec: f64,
    delta_neff_scalar_ceiling: f64,
    radion_lifetime_s: f64,
    delta_neff_radion: f64,
    delta_neff_total: f64,
    viable: bool,
}

/// Evaluates BBN/CMB Delta N_eff in pure discrete Z_18 Nelson-Barr (no QCD axion):
///   1. Radion decay lifetime tau_rad = hbar / Gamma_rad (must decay well before BBN, tau_rad << 0.1 s).
///   2. Conservative thermal ceiling Delta N_eff = (4/7) * (10.75 / g_*(T_dec))^(4/3) for any single
///      non-QCD light scalar decoupling at T_dec (0.02677 at g_* = 106.75; 0.0 if purely discrete).
fn eval_delta_neff(
    t_dec_scalar_gev: f64,
    lambda_ir_gev: f64,
    m_rad_gev: f64,
    c_rad: f64,
) -> DeltaNeffResult {
    let g_star_dec = sm_g_star(t_dec_scalar_gev);
    let delta_neff_scalar_ceiling = (4.0 / 7.0) * (10.75 / g_star_dec).powf(4.0 / 3.0);

    let lambda_rad = 6.0_f64.sqrt() * lambda_ir_gev;
    let gamma_rad_gev = (c_rad * c_rad * m_rad_gev.powi(3)) / (8.0 * PI * lambda_rad * lambda_rad);
    let radion_lifetime_s = HBAR_GEV_S / gamma_rad_gev.max(1.0e-40);

    let delta_neff_radion = if m_rad_gev < 0.01 || radion_lifetime_s > 0.1 {
        0.5714
    } else {
        0.0
    };
    let delta_neff_total = delta_neff_scalar_ceiling + delta_neff_radion;
    DeltaNeffResult {
        t_dec_scalar_gev,
        g_star_dec,
        delta_neff_scalar_ceiling,
        radion_lifetime_s,
        delta_neff_radion,
        delta_neff_total,
        viable: delta_neff_total < BBN_CMB_DELTA_NEFF_MAX,
    }
}

// =================================================================================================
// PHYSICS KERNEL 7: UV-BRANE-SEQUESTERED Z_18 NELSON-BARR 4x4 TREE DET + 1/2/3-LOOP STRONG-CP
// =================================================================================================

type C64 = Complex64;

trait C64Ext {
    fn polar(r: f64, phi: f64) -> Self;
}

impl C64Ext for C64 {
    fn polar(r: f64, phi: f64) -> Self {
        Complex64::from_polar(r, phi)
    }
}

fn det4_complex(m: &[[C64; 4]; 4]) -> C64 {
    Matrix4::<C64>::from_fn(|i, j| m[i][j]).determinant()
}

/// UV-brane sequestering of the Nelson-Barr scalar Sigma from the IR-brane Higgs:
/// lambda_{H Sigma}^{seq} = (Lambda_IR / m_Sigma)^2 / (16 pi^2), ensuring delta m_H^2 <= Lambda_IR^2 / (16 pi^2)^2.
fn uv_sequestered_portal(lambda_ir_gev: f64, m_sigma_gev: f64) -> f64 {
    let c16 = 1.0 / (16.0 * PI * PI);
    c16 * (lambda_ir_gev / m_sigma_gev).powi(2)
}

#[derive(Clone, Debug)]
struct StrongCpResult {
    tree_det_re: f64,
    tree_det_im: f64,
    theta_tree: f64,
    theta_1loop: f64,
    theta_2loop: f64,
    theta_3loop_rge: f64,
    theta_total_nb: f64,
    dn_e_cm: f64,
    lam_h_sigma_eff: f64,
    delta_m_h_sq_gev2: f64,
    higgs_naturalness_safe: bool,
    viable: bool,
}

/// Pure UV-brane-sequestered Nelson-Barr strong-CP audit (no contradictory QCD axion).
/// Removes the unphysical 1/x double-suppression from theta_1loop (using Dine-Draper logarithmic
/// scaling 1 + ln(1 + x) with x = (m_Sigma / M_D)^2) and checks Higgs-mass sequestering delta m_H^2.
fn eval_strong_cp_nelson_barr_3loop(
    y_b: f64,
    lam_h_sigma: f64,
    m_sigma_over_md: f64,
    m_d_gev: f64,
    break_triangular: bool,
) -> StrongCpResult {
    let z9 = |k: usize| C64::polar(1.0, 2.0 * PI * (k as f64) / 9.0);
    let upper_leak = if break_triangular {
        z9(1)
    } else {
        C64::new(0.0, 0.0)
    };
    let mat: [[C64; 4]; 4] = [
        [
            C64::new(1.0, 0.0),
            C64::new(0.25, 0.0),
            C64::new(0.0, 0.0),
            upper_leak,
        ],
        [
            C64::new(0.25, 0.0),
            C64::new(2.0, 0.0),
            C64::new(0.5, 0.0),
            C64::new(0.0, 0.0),
        ],
        [
            C64::new(0.0, 0.0),
            C64::new(0.5, 0.0),
            C64::new(3.0, 0.0),
            C64::new(0.0, 0.0),
        ],
        [
            C64::new(1.0, 0.0),
            z9(2),
            z9(5),
            C64::new(4.5, 0.0),
        ],
    ];
    let det = det4_complex(&mat);
    let theta_tree = det.im.atan2(det.re).abs();

    let phi9 = 0.5 * (4.0 * PI / 9.0).sin();
    let x = m_sigma_over_md * m_sigma_over_md;
    let c16 = 1.0 / (16.0 * PI * PI);
    let y_b2 = y_b * y_b;
    let y_b4 = y_b2 * y_b2;
    let lam_h = (M_H_GEV * M_H_GEV) / (2.0 * V_EW_GEV * V_EW_GEV);
    let y_t = 2.0_f64.sqrt() * M_T_GEV / V_EW_GEV;
    let y_bot = 2.0_f64.sqrt() * M_B_MZ_GEV / V_EW_GEV;
    let g_s2 = 4.0 * PI * ALPHA_S_MZ;
    let log_loop = 1.0 + (1.0 + x).ln();

    // Dine-Draper 1-loop threshold: NO spurious 1/x suppression!
    let theta_1loop = c16 * lam_h_sigma * y_b2 * phi9 * log_loop;
    let theta_2l_dd = c16 * c16 * y_b4 * 0.5 * phi9 * log_loop;
    let theta_2l_yuk =
        c16 * c16 * (lam_h * lam_h + y_t * y_t * y_bot * y_bot) * y_b2 * phi9 * log_loop;
    let theta_2l_qcd = c16 * c16 * y_b4 * y_bot * y_bot * g_s2 * phi9 * log_loop;
    let theta_2loop = theta_2l_dd + theta_2l_yuk + theta_2l_qcd;

    let rge_log = (M_GUT_GEV / m_d_gev.max(1.0e3)).max(1.0).ln();
    let theta_3loop_rge =
        c16.powi(3) * y_b2 * y_t * y_t * y_bot * y_bot * g_s2 * phi9 * rge_log * rge_log;

    let theta_total_nb = theta_tree + theta_1loop + theta_2loop + theta_3loop_rge;
    let dn_e_cm = 1.5e-16 * theta_total_nb;

    // 1-loop Higgs mass shift from H-Sigma portal: delta m_H^2 = (lam_H_Sigma / 16 pi^2) * m_Sigma^2
    let m_sigma_gev = m_sigma_over_md * m_d_gev;
    let delta_m_h_sq_gev2 = c16 * lam_h_sigma * m_sigma_gev * m_sigma_gev;
    let higgs_naturalness_safe = delta_m_h_sq_gev2 <= M_H_GEV * M_H_GEV;

    let viable = theta_total_nb < STRONG_CP_THETA_MAX
        && dn_e_cm < NEDM_BOUND_E_CM
        && higgs_naturalness_safe;

    StrongCpResult {
        tree_det_re: det.re,
        tree_det_im: det.im,
        theta_tree,
        theta_1loop,
        theta_2loop,
        theta_3loop_rge,
        theta_total_nb,
        dn_e_cm,
        lam_h_sigma_eff: lam_h_sigma,
        delta_m_h_sq_gev2,
        higgs_naturalness_safe,
        viable,
    }
}

// =================================================================================================
// JOINT 8-CHECK EFT CONSISTENCY & PERTURBATIVITY AUDIT EVALUATOR
// =================================================================================================

#[derive(Clone, Debug)]
struct JointPointInput {
    name: &'static str,
    classification: &'static str,
    is_discrete_shell: bool,
    lambda_ir_gev: f64,
    m_rad_gev: f64,
    c_rad: f64,
    m_dm_gev: f64,
    delta_m_kev: f64,
    m1_gev: f64,
    t_dec_scalar_gev: f64,
    y_b_nb: f64,
    use_uv_sequestered_portal: bool,
    lam_h_sigma_override: f64,
    m_sigma_over_md_nb: f64,
}

#[derive(Clone, Debug, Serialize)]
struct JointPointReport {
    name: &'static str,
    classification: &'static str,
    is_discrete_shell: bool,
    k_ew_derived: f64,
    k_pi_r: f64,
    lambda_ir_gev: f64,
    m_rad_gev: f64,
    m_kk_grav_gev: f64,
    m_kk_gluon_gev: f64,
    m_dm_gev: f64,
    delta_m_kev: f64,
    m1_gev: f64,
    t_dec_scalar_gev: f64,
    // C1..C8 checks
    c1_lz_ratio_ir: f64,
    c1_lz_ratio_bulk: f64,
    c1_f_rad_bulk: f64,
    c1_lz_pass: bool,
    c2_s_rs_oblique: f64,
    c2_s_flat_oblique: f64,
    c2_t_oblique: f64,
    c2_chi2_st_rs: f64,
    c2_chi2_st_flat: f64,
    c2_ew_pass: bool,
    c3_lhc_grav_pass: bool,
    c3_lhc_gluon_pass: bool,
    c3_lhc_pass: bool,
    c4_delta_neff: f64,
    c4_neff_pass: bool,
    c5_theta_bar: f64,
    c5_lam_h_sigma_eff: f64,
    c5_delta_m_h_sq_gev2: f64,
    c5_higgs_nat_safe: bool,
    c5_strong_cp_pass: bool,
    c6_omega_c_h2: f64,
    c6_chi2_omega: f64,
    c6_relic_pass: bool,
    c7_eta_b: f64,
    c7_chi2_eta: f64,
    c7_total_cp_headroom: f64,
    c7_lepto_pass: bool,
    c8_gw_mrad_over_lambda_ir: f64,
    c8_gw_l_times_eps: f64,
    c8_gw_log10_vuv_vir_lhalf: f64,
    c8_gw_perturbative_pass: bool,
    // Honest summary (separate 2-dof chi2_ST + pass/fail counts + parameter count, NO chi2/7)
    constraints_passed: usize,
    all_8_pass: bool,
    n_free_parameters: usize,
    n_gaussian_observables: usize,
    f_h_composite_gev: f64,
    delta_bg_f_h: f64,
    delta_bg_lambda_ir: f64,
    delta_bg_top_loop: f64,
    delta_bg_gw_warp: f64,
}

fn evaluate_joint_point(inp: &JointPointInput, lz_pts: &[(f64, f64)]) -> JointPointReport {
    let k_ew_derived = k_ew_from_lambda_ir(inp.lambda_ir_gev);
    let k_pi_r = k_pi_r_from_lambda_ir(inp.lambda_ir_gev);
    let m_kk_grav_gev = BESSEL_J1_1 * inp.lambda_ir_gev;
    let m_kk_gluon_gev = BESSEL_J0_1 * inp.lambda_ir_gev;

    // C1: Live HEPData LZ 2024 (with Baxter et al. 2021 SHM & RS1 bulk-gluon trace anomaly)
    let dd = eval_direct_detection(
        inp.m_dm_gev,
        inp.delta_m_kev,
        inp.lambda_ir_gev,
        k_pi_r,
        inp.m_rad_gev,
        m_kk_grav_gev,
        inp.c_rad,
        lz_pts,
    );
    let c1_lz_pass = dd.lz_ratio_ir < 1.0;

    // C2: PDG 2024 Electroweak Oblique (S, T) using true spin-1 m_kk_vec = j_{0,1} * Lambda_IR
    //     and exact ADMS S_RS = 2 * pi * (v / Lambda_IR)^2 (2-dof chi2_ST < 5.9915).
    let obl = eval_oblique_st(m_kk_gluon_gev, inp.lambda_ir_gev, k_pi_r, inp.m_rad_gev, 0.25);
    let c2_ew_pass = obl.chi2_rs_warped < CHI2_ST_95CL && obl.delta_g_bl < 2.0e-3;

    // C3: LHC direct KK-graviton & bare spin-1 KK-gluon lower bound (> 4.2 TeV, ghost-free)
    let c3_lhc_grav_pass = m_kk_grav_gev > LHC_MKK_LOWER_GEV;
    let c3_lhc_gluon_pass = m_kk_gluon_gev > LHC_MKK_LOWER_GEV;
    let c3_lhc_pass = c3_lhc_grav_pass && c3_lhc_gluon_pass;

    // C4: BBN / CMB Delta N_eff < 0.28 (radion decay + non-QCD thermal scalar ceiling)
    let neff = eval_delta_neff(inp.t_dec_scalar_gev, inp.lambda_ir_gev, inp.m_rad_gev, inp.c_rad);
    let c4_neff_pass = neff.viable;

    // C5: UV-brane-sequestered Z_18 Nelson-Barr 3-loop Strong-CP + Higgs naturalness
    let m_sigma_gev = inp.m_sigma_over_md_nb * inp.m1_gev;
    let lam_h_sigma_eff = if inp.use_uv_sequestered_portal {
        uv_sequestered_portal(inp.lambda_ir_gev, m_sigma_gev)
    } else {
        inp.lam_h_sigma_override
    };
    let cp = eval_strong_cp_nelson_barr_3loop(
        inp.y_b_nb,
        lam_h_sigma_eff,
        inp.m_sigma_over_md_nb,
        inp.m1_gev,
        false,
    );
    let c5_strong_cp_pass = cp.viable;

    // C6: Planck 2018 Relic Density Omega_c h^2 = 0.1200 +/- 0.0012 (3-sigma pass)
    let (c6_omega_c_h2, _) = solve_2to2_freezeout(
        inp.m_dm_gev,
        doublet_sigma_v_gev_m2(inp.m_dm_gev),
        inp.delta_m_kev,
        355.0,
    );
    let c6_chi2_omega = ((c6_omega_c_h2 - PLANCK_OMEGA_C_H2) / PLANCK_OMEGA_C_H2_SIGMA).powi(2);
    let c6_relic_pass = (c6_omega_c_h2 - PLANCK_OMEGA_C_H2).abs() <= 3.0 * PLANCK_OMEGA_C_H2_SIGMA;

    // C7: 2-Flavor Leptogenesis at M_1 = M_PS (same-sign total_cp_headroom >= 1.0)
    let lep = eval_two_flavor_leptogenesis(inp.m1_gev, 12.0, 0.25);
    let c7_chi2_eta = ((lep.eta_b_achieved - PLANCK_ETA_B) / PLANCK_ETA_B_SIGMA).powi(2);
    let c7_lepto_pass = lep.viable && c7_chi2_eta < 4.0;

    // C8: Goldberger-Wise small-backreaction perturbativity (m_rad / Lambda_IR <= 0.25)
    let gw = eval_gw_backreaction(inp.m_rad_gev, inp.lambda_ir_gev, k_pi_r);
    let c8_gw_perturbative_pass = gw.perturbative_pass;

    let flags = [
        c1_lz_pass,
        c2_ew_pass,
        c3_lhc_pass,
        c4_neff_pass,
        c5_strong_cp_pass,
        c6_relic_pass,
        c7_lepto_pass,
        c8_gw_perturbative_pass,
    ];
    let constraints_passed = flags.iter().filter(|&&b| b).count();

    let f_h_composite_gev = inp.lambda_ir_gev / G_STAR_COMPOSITE;

    JointPointReport {
        name: inp.name,
        classification: inp.classification,
        is_discrete_shell: inp.is_discrete_shell,
        k_ew_derived,
        k_pi_r,
        lambda_ir_gev: inp.lambda_ir_gev,
        m_rad_gev: inp.m_rad_gev,
        m_kk_grav_gev,
        m_kk_gluon_gev,
        m_dm_gev: inp.m_dm_gev,
        delta_m_kev: inp.delta_m_kev,
        m1_gev: inp.m1_gev,
        t_dec_scalar_gev: inp.t_dec_scalar_gev,
        c1_lz_ratio_ir: dd.lz_ratio_ir,
        c1_lz_ratio_bulk: dd.lz_ratio_bulk,
        c1_f_rad_bulk: dd.f_rad_bulk,
        c1_lz_pass,
        c2_s_rs_oblique: obl.s_rs_warped,
        c2_s_flat_oblique: obl.s_flat,
        c2_t_oblique: obl.t_1loop,
        c2_chi2_st_rs: obl.chi2_rs_warped,
        c2_chi2_st_flat: obl.chi2_flat,
        c2_ew_pass,
        c3_lhc_grav_pass,
        c3_lhc_gluon_pass,
        c3_lhc_pass,
        c4_delta_neff: neff.delta_neff_total,
        c4_neff_pass,
        c5_theta_bar: cp.theta_total_nb,
        c5_lam_h_sigma_eff: cp.lam_h_sigma_eff,
        c5_delta_m_h_sq_gev2: cp.delta_m_h_sq_gev2,
        c5_higgs_nat_safe: cp.higgs_naturalness_safe,
        c5_strong_cp_pass,
        c6_omega_c_h2,
        c6_chi2_omega,
        c6_relic_pass,
        c7_eta_b: lep.eta_b_achieved,
        c7_chi2_eta,
        c7_total_cp_headroom: lep.total_cp_headroom,
        c7_lepto_pass,
        c8_gw_mrad_over_lambda_ir: gw.m_rad_over_lambda_ir,
        c8_gw_l_times_eps: gw.l_times_eps,
        c8_gw_log10_vuv_vir_lhalf: gw.log10_vuv_over_vir_at_l_half,
        c8_gw_perturbative_pass,
        constraints_passed,
        all_8_pass: constraints_passed == 8,
        n_free_parameters: 9,
        n_gaussian_observables: 4,
        f_h_composite_gev,
        delta_bg_f_h: barbieri_giudice_composite(f_h_composite_gev),
        delta_bg_lambda_ir: barbieri_giudice_composite(inp.lambda_ir_gev),
        delta_bg_top_loop: barbieri_giudice_top_loop(m_kk_gluon_gev),
        delta_bg_gw_warp: barbieri_giudice_gw_warp(k_pi_r),
    }
}

fn find_repo_root() -> PathBuf {
    let manifest_dir = env!("CARGO_MANIFEST_DIR");
    Path::new(manifest_dir)
        .parent()
        .unwrap()
        .parent()
        .unwrap()
        .parent()
        .unwrap()
        .parent()
        .unwrap()
        .to_path_buf()
}

fn load_lz_2024_bundle(repo_root: &Path) -> (String, String, Vec<(f64, f64)>) {
    let bundle_path = repo_root.join("note/data/cosmo/planck-desi-shoes-lz-public.json");
    let raw_bytes = fs::read(&bundle_path)
        .unwrap_or_else(|e| panic!("failed to read {}: {}", bundle_path.display(), e));
    let bundle_sha = sha256_hex(&raw_bytes);
    assert_eq!(
        bundle_sha, EXPECTED_BUNDLE1_SHA256,
        "Bundle1 SHA-256 mismatch"
    );
    let raw_str = String::from_utf8(raw_bytes).unwrap();
    let parsed: serde_json::Value =
        serde_json::from_str(&raw_str).expect("failed to parse LZ 2024 JSON bundle");
    let lz_prov_sha = parsed["provenance"]["lz_2024_si_exclusion"]["sha256"]
        .as_str()
        .expect("missing LZ 2024 provenance sha256")
        .to_string();
    assert_eq!(
        lz_prov_sha, EXPECTED_LZ_PROVENANCE_SHA256,
        "LZ 2024 provenance SHA-256 mismatch"
    );
    let pts: Vec<(f64, f64)> = parsed["lz_2024_si_exclusion"]["points"]
        .as_array()
        .expect("missing LZ 2024 points array")
        .iter()
        .map(|p| {
            (
                p["m_dm_gev"].as_f64().expect("missing m_dm_gev"),
                p["sigma_si_90cl_cm2"]
                    .as_f64()
                    .expect("missing sigma_si_90cl_cm2"),
            )
        })
        .collect();
    assert_eq!(pts.len(), 26, "expected 26 LZ 2024 exclusion points");
    (bundle_sha, lz_prov_sha, pts)
}

fn solve_lambda_ir_pdg_floor(use_rs_warped: bool) -> f64 {
    let mut lo = 500.0;
    let mut hi = 6000.0;
    for _ in 0..50 {
        let mid = 0.5 * (lo + hi);
        let k_pi_r = k_pi_r_from_lambda_ir(mid);
        let m_vec = BESSEL_J0_1 * mid;
        // Evaluate at perturbative radion m_rad = 0.2 * Lambda_IR
        let obl = eval_oblique_st(m_vec, mid, k_pi_r, 0.2 * mid, 0.25);
        let chi2 = if use_rs_warped {
            obl.chi2_rs_warped
        } else {
            obl.chi2_flat
        };
        if chi2 > CHI2_ST_95CL {
            lo = mid;
        } else {
            hi = mid;
        }
    }
    0.5 * (lo + hi)
}

// CLI flags: --mode, --smoke, --full, --out
fn parse_cli() -> (String, PathBuf) {
    let cli = RunArgs::parse();
    let mode = if cli.is_smoke(false) {
        "smoke".to_string()
    } else {
        cli.mode.unwrap_or_else(|| "full".to_string())
    };
    let out_path = cli
        .out
        .map(PathBuf::from)
        .unwrap_or_else(|| Path::new(env!("CARGO_MANIFEST_DIR")).join("results-full.json"));
    (mode, out_path)
}

fn main() {
    let t0 = Instant::now();
    let (mode, out_path) = parse_cli();
    let repo_root = find_repo_root();
    let (bundle_sha, lz_prov_sha, lz_pts) = load_lz_2024_bundle(&repo_root);

    // 1. Pin exact Planck 2018 thermal relic mass for the inelastic pseudo-Dirac doublet
    let (m_dm_star, om_star, x_f_star) = solve_doublet_mass_for_planck_relic(500.0);
    let lam_ir_19 = lambda_ir_at_k(19.0);
    let lam_ir_20 = lambda_ir_at_k(20.0);
    let lam_ir_21 = lambda_ir_at_k(21.0);
    let k_pi_r_19 = k_pi_r_from_lambda_ir(lam_ir_19);
    let k_pi_r_20 = k_pi_r_from_lambda_ir(lam_ir_20);

    // 2. Exact PDG 2024 spin-1 oblique Lambda_IR lower floors (RS1 S_RS = 2 pi (v/Lambda_IR)^2 and flat SILH)
    let lam_ir_min_pdg_rs = solve_lambda_ir_pdg_floor(true);
    let lam_ir_min_pdg_flat = solve_lambda_ir_pdg_floor(false);

    // 3. Exact LZ 2024 radion mass lower floors at k_EW = 20 and k_EW = 19
    let solve_m_rad_floor = |lam_ir: f64, k_pi_r: f64, use_ir: bool| -> f64 {
        let mut lo = 10.0;
        let mut hi = 3000.0;
        for _ in 0..48 {
            let mid = 0.5 * (lo + hi);
            let dd = eval_direct_detection(
                m_dm_star,
                500.0,
                lam_ir,
                k_pi_r,
                mid,
                BESSEL_J1_1 * lam_ir,
                1.0,
                &lz_pts,
            );
            let ratio = if use_ir {
                dd.lz_ratio_ir
            } else {
                dd.lz_ratio_bulk
            };
            if ratio > 1.0 {
                lo = mid;
            } else {
                hi = mid;
            }
        }
        0.5 * (lo + hi)
    };
    let m_rad_min_ir_k20_gev = solve_m_rad_floor(lam_ir_20, k_pi_r_20, true);
    let m_rad_min_bulk_k20_gev = solve_m_rad_floor(lam_ir_20, k_pi_r_20, false);
    let m_rad_min_ir_k19_gev = solve_m_rad_floor(lam_ir_19, k_pi_r_19, true);
    let m_rad_min_bulk_k19_gev = solve_m_rad_floor(lam_ir_19, k_pi_r_19, false);

    // 4. Exact 10 named joint benchmarks:
    //    8 excluded corners (including Window A k=20 and Window B 1,800 GeV!),
    //    1 continuous non-discrete EFT boundary reference (Lambda_IR = 2,700 GeV),
    //    1 surviving exact discrete {3,4,3,4} perturbative RS1/GW window (Window C, k_EW = 19).
    let benchmark_inputs = vec![
        JointPointInput {
            name: "ruled_out_minimal_k20_light_radion_elastic_dirac",
            classification: "excluded_corner",
            is_discrete_shell: true,
            lambda_ir_gev: lam_ir_20,
            m_rad_gev: 169.3,
            c_rad: 1.0,
            m_dm_gev: m_dm_star,
            delta_m_kev: 0.0,
            m1_gev: M_PS_GEV,
            t_dec_scalar_gev: 1.0e5,
            y_b_nb: 1.0e-3,
            use_uv_sequestered_portal: true,
            lam_h_sigma_override: 0.0,
            m_sigma_over_md_nb: 1.0,
        },
        JointPointInput {
            name: "ruled_out_light_radion_inelastic_500kev",
            classification: "excluded_corner",
            is_discrete_shell: true,
            lambda_ir_gev: lam_ir_20,
            m_rad_gev: 169.3,
            c_rad: 1.0,
            m_dm_gev: m_dm_star,
            delta_m_kev: 500.0,
            m1_gev: M_PS_GEV,
            t_dec_scalar_gev: 1.0e5,
            y_b_nb: 1.0e-3,
            use_uv_sequestered_portal: true,
            lam_h_sigma_override: 0.0,
            m_sigma_over_md_nb: 1.0,
        },
        JointPointInput {
            name: "ruled_out_stiff_radion_insufficient_200kev_split",
            classification: "excluded_corner",
            is_discrete_shell: true,
            lambda_ir_gev: lam_ir_19,
            m_rad_gev: 1_430.0,
            c_rad: 1.0,
            m_dm_gev: m_dm_star,
            delta_m_kev: 200.0,
            m1_gev: M_PS_GEV,
            t_dec_scalar_gev: 1.0e5,
            y_b_nb: 1.0e-3,
            use_uv_sequestered_portal: true,
            lam_h_sigma_override: 0.0,
            m_sigma_over_md_nb: 1.0,
        },
        JointPointInput {
            name: "ruled_out_bulk_j0_kk_dm_k20_overclosed",
            classification: "excluded_corner",
            is_discrete_shell: true,
            lambda_ir_gev: lam_ir_20,
            m_rad_gev: 1_200.0,
            c_rad: 1.0,
            m_dm_gev: BESSEL_J0_1 * lam_ir_20,
            delta_m_kev: 500.0,
            m1_gev: M_PS_GEV,
            t_dec_scalar_gev: 1.0e5,
            y_b_nb: 1.0e-3,
            use_uv_sequestered_portal: true,
            lam_h_sigma_override: 0.0,
            m_sigma_over_md_nb: 1.0,
        },
        JointPointInput {
            name: "ruled_out_k21_lhc_and_oblique_failure",
            classification: "excluded_corner",
            is_discrete_shell: true,
            lambda_ir_gev: lam_ir_21,
            m_rad_gev: 50.0,
            c_rad: 1.0,
            m_dm_gev: m_dm_star,
            delta_m_kev: 500.0,
            m1_gev: M_PS_GEV,
            t_dec_scalar_gev: 1.0e5,
            y_b_nb: 1.0e-3,
            use_uv_sequestered_portal: true,
            lam_h_sigma_override: 0.0,
            m_sigma_over_md_nb: 1.0,
        },
        JointPointInput {
            name: "ruled_out_unsequestered_nelson_barr_late_scalar_sub_di",
            classification: "excluded_corner",
            is_discrete_shell: true,
            lambda_ir_gev: lam_ir_19,
            m_rad_gev: 1_430.0,
            c_rad: 1.0,
            m_dm_gev: m_dm_star,
            delta_m_kev: 500.0,
            m1_gev: 1.0e8,
            t_dec_scalar_gev: 1.0e-2,
            y_b_nb: 1.0,
            use_uv_sequestered_portal: false,
            lam_h_sigma_override: 0.1,
            m_sigma_over_md_nb: 1.0,
        },
        JointPointInput {
            name: "excluded_window_a_k20_spin1_st_gluon_and_gw_failure",
            classification: "excluded_corner",
            is_discrete_shell: true,
            lambda_ir_gev: lam_ir_20,
            m_rad_gev: 1_200.0,
            c_rad: 1.0,
            m_dm_gev: m_dm_star,
            delta_m_kev: 500.0,
            m1_gev: M_PS_GEV,
            t_dec_scalar_gev: 1.0e5,
            y_b_nb: 1.0e-3,
            use_uv_sequestered_portal: true,
            lam_h_sigma_override: 0.0,
            m_sigma_over_md_nb: 1.0,
        },
        JointPointInput {
            name: "excluded_window_b_1800gev_spin1_st_and_gw_failure",
            classification: "excluded_corner",
            is_discrete_shell: false,
            lambda_ir_gev: 1_800.0,
            m_rad_gev: 1_500.0,
            c_rad: 1.0,
            m_dm_gev: m_dm_star,
            delta_m_kev: 500.0,
            m1_gev: M_PS_GEV,
            t_dec_scalar_gev: 1.0e5,
            y_b_nb: 1.0e-3,
            use_uv_sequestered_portal: true,
            lam_h_sigma_override: 0.0,
            m_sigma_over_md_nb: 1.0,
        },
        JointPointInput {
            name: "continuous_eft_boundary_2700gev_non_discrete",
            classification: "continuous_non_discrete_boundary",
            is_discrete_shell: false,
            lambda_ir_gev: 2_700.0,
            m_rad_gev: 600.0,
            c_rad: 1.0,
            m_dm_gev: m_dm_star,
            delta_m_kev: 500.0,
            m1_gev: M_PS_GEV,
            t_dec_scalar_gev: 1.0e5,
            y_b_nb: 1.0e-3,
            use_uv_sequestered_portal: true,
            lam_h_sigma_override: 0.0,
            m_sigma_over_md_nb: 1.0,
        },
        JointPointInput {
            name: "surviving_window_c_k19_discrete_perturbative_gw",
            classification: "surviving_discrete_window",
            is_discrete_shell: true,
            lambda_ir_gev: lam_ir_19,
            m_rad_gev: 1_430.0,
            c_rad: 1.0,
            m_dm_gev: m_dm_star,
            delta_m_kev: 500.0,
            m1_gev: M_PS_GEV,
            t_dec_scalar_gev: 1.0e5,
            y_b_nb: 1.0e-3,
            use_uv_sequestered_portal: true,
            lam_h_sigma_override: 0.0,
            m_sigma_over_md_nb: 1.0,
        },
    ];

    let benchmarks: Vec<JointPointReport> = benchmark_inputs
        .iter()
        .map(|inp| evaluate_joint_point(inp, &lz_pts))
        .collect();

    // 5. Coupled 2D (m_rad, delta_m) scan at k_EW = 20 and k_EW = 19
    let m_rad_grid = [169.3, 245.0, 350.0, 500.0, 750.0, 1000.0, 1200.0, 1430.0, 2000.0];
    let delta_m_grid = [0.0, 0.4222, 100.0, 200.0, 300.0, 385.8, 400.0, 500.0, 600.0];
    let mut scan_total = 0usize;
    let mut scan_k20_lz_passing = 0usize;
    let mut scan_k19_lz_and_gw_passing = 0usize;
    for &mr in &m_rad_grid {
        for &dm in &delta_m_grid {
            scan_total += 1;
            let dd20 = eval_direct_detection(
                m_dm_star,
                dm,
                lam_ir_20,
                k_pi_r_20,
                mr,
                BESSEL_J1_1 * lam_ir_20,
                1.0,
                &lz_pts,
            );
            if dd20.lz_ratio_ir < 1.0 {
                scan_k20_lz_passing += 1;
            }
            let dd19 = eval_direct_detection(
                m_dm_star,
                dm,
                lam_ir_19,
                k_pi_r_19,
                mr,
                BESSEL_J1_1 * lam_ir_19,
                1.0,
                &lz_pts,
            );
            let gw19 = eval_gw_backreaction(mr, lam_ir_19, k_pi_r_19);
            if dd19.lz_ratio_ir < 1.0 && gw19.perturbative_pass {
                scan_k19_lz_and_gw_passing += 1;
            }
        }
    }

    // 6. Delta m inelastic phase-space scan at m_DM = m_dm_star, k_EW = 19 (m_rad = 1,430 GeV)
    let mut delta_m_scan_json = Vec::new();
    for &dm in &[0.0, 0.4222, 100.0, 200.0, 300.0, 385.84, 400.0, 442.17, 500.0] {
        let dd = eval_direct_detection(
            m_dm_star,
            dm,
            lam_ir_19,
            k_pi_r_19,
            1_430.0,
            BESSEL_J1_1 * lam_ir_19,
            1.0,
            &lz_pts,
        );
        delta_m_scan_json.push(json!({
            "delta_m_kev": dm,
            "shm_kinematic_upper_bound": dd.shm_kinematic_upper_bound,
            "sigma_total_ir_cm2": dd.sigma_total_ir_cm2,
            "lz_ratio_ir": dd.lz_ratio_ir,
            "lz_pass": dd.lz_ratio_ir < 1.0,
        }));
    }

    // 7. Lambda_IR trade-off scan (tuning vs bare KK-gluon vs true spin-1 ADMS S_RS & flat S)
    let mut ir_tradeoff_json = Vec::new();
    for &lam_ir in &[
        500.0,
        1_000.0,
        lam_ir_20,
        1_800.0,
        2_500.0,
        lam_ir_min_pdg_rs,
        2_700.0,
        lam_ir_19,
    ] {
        let k_eff = k_ew_from_lambda_ir(lam_ir);
        let k_pi_r = k_pi_r_from_lambda_ir(lam_ir);
        let m_grav = BESSEL_J1_1 * lam_ir;
        let m_gluon = BESSEL_J0_1 * lam_ir;
        let obl = eval_oblique_st(m_gluon, lam_ir, k_pi_r, 0.20 * lam_ir, 0.25);
        ir_tradeoff_json.push(json!({
            "lambda_ir_gev": lam_ir,
            "k_ew_derived": k_eff,
            "m_kk_grav_gev": m_grav,
            "m_kk_gluon_bare_gev": m_gluon,
            "s_rs_warped": obl.s_rs_warped,
            "t_1loop": obl.t_1loop,
            "chi2_st_flat": obl.chi2_flat,
            "chi2_st_rs_warped": obl.chi2_rs_warped,
            "delta_bg_f_h": barbieri_giudice_composite(lam_ir / G_STAR_COMPOSITE),
            "delta_bg_lambda_ir": barbieri_giudice_composite(lam_ir),
            "delta_bg_top_loop": barbieri_giudice_top_loop(m_gluon),
        }));
    }

    // 8. Standalone precision diagnostics (at k_EW = 19 surviving shell + k_EW = 20 spin-1 exclusion)
    let obl_k20 = eval_oblique_st(BESSEL_J0_1 * lam_ir_20, lam_ir_20, k_pi_r_20, 1_200.0, 0.25);
    let obl_1800 = eval_oblique_st(
        BESSEL_J0_1 * 1_800.0,
        1_800.0,
        k_pi_r_from_lambda_ir(1_800.0),
        1_500.0,
        0.25,
    );
    let obl_k19 = eval_oblique_st(BESSEL_J0_1 * lam_ir_19, lam_ir_19, k_pi_r_19, 1_430.0, 0.25);
    let lep_mps = eval_two_flavor_leptogenesis(M_PS_GEV, 12.0, 0.25);
    let lep_zero_cp =
        solve_two_flavor_boltzmann_stiff(3.0, 9.0, 0.0, 0.0, M_PS_GEV, 0.0508, true, 600);
    let lam_seq_k19 = uv_sequestered_portal(lam_ir_19, M_PS_GEV);
    let cp_safe = eval_strong_cp_nelson_barr_3loop(1.0e-3, lam_seq_k19, 1.0, M_PS_GEV, false);
    let cp_leak = eval_strong_cp_nelson_barr_3loop(1.0e-3, lam_seq_k19, 1.0, M_PS_GEV, true);
    let neff_safe = eval_delta_neff(1.0e5, lam_ir_19, 1_430.0, 1.0);
    let neff_late = eval_delta_neff(1.0e-2, lam_ir_19, 1_430.0, 1.0);

    let elapsed_ms = t0.elapsed().as_secs_f64() * 1000.0;

    let warp_anchors = json!({
        "lambda_horo": lambda_horo(),
        "eta_0": lambda_horo().ln(),
        "lambda_ir_k19_gev": lam_ir_19,
        "lambda_ir_k20_gev": lam_ir_20,
        "lambda_ir_k21_gev": lam_ir_21,
        "m_kk_grav_k19_gev": BESSEL_J1_1 * lam_ir_19,
        "m_kk_gluon_bare_k19_gev": BESSEL_J0_1 * lam_ir_19,
        "m_kk_grav_k20_gev": BESSEL_J1_1 * lam_ir_20,
        "m_kk_gluon_bare_k20_gev": BESSEL_J0_1 * lam_ir_20,
        "lambda_ir_min_for_bare_gluon_4200_gev": LHC_MKK_LOWER_GEV / BESSEL_J0_1,
        "lambda_ir_min_for_pdg_st_rs_gev": lam_ir_min_pdg_rs,
        "lambda_ir_min_for_pdg_st_flat_gev": lam_ir_min_pdg_flat,
        "m_dm_planck_relic_gev": m_dm_star,
        "omega_c_h2_at_m_dm_star": om_star,
        "x_f_at_m_dm_star": x_f_star,
        "delta_m_crit_shm_baxter_kev": inelastic_delta_m_crit_kev(m_dm_star, V_MAX_SHM_KM_S),
        "delta_m_crit_cons_850_kev": inelastic_delta_m_crit_kev(m_dm_star, V_MAX_CONS_KM_S),
        "m_rad_lz_floor_ir_k20_gev": m_rad_min_ir_k20_gev,
        "m_rad_lz_floor_bulk_k20_gev": m_rad_min_bulk_k20_gev,
        "m_rad_lz_floor_ir_k19_gev": m_rad_min_ir_k19_gev,
        "m_rad_lz_floor_bulk_k19_gev": m_rad_min_bulk_k19_gev,
        "f_rad_bulk_k19": f_rad_bulk_rs1(k_pi_r_19),
        "f_rad_bulk_k20": f_rad_bulk_rs1(k_pi_r_20),
        "delta_bg_gw_k19": barbieri_giudice_gw_warp(k_pi_r_19),
        "delta_bg_gw_k20": barbieri_giudice_gw_warp(k_pi_r_20),
    });

    let sector_diagnostics = json!({
        "oblique_k20_s_flat": obl_k20.s_flat,
        "oblique_k20_s_rs_warped": obl_k20.s_rs_warped,
        "oblique_k20_t_1loop": obl_k20.t_1loop,
        "oblique_k20_t_no_custodial": obl_k20.t_no_custodial,
        "oblique_k20_chi2_flat": obl_k20.chi2_flat,
        "oblique_k20_chi2_rs_warped": obl_k20.chi2_rs_warped,
        "oblique_k20_chi2_no_custodial": obl_k20.chi2_no_custodial,
        "oblique_1800_s_rs_warped": obl_1800.s_rs_warped,
        "oblique_1800_t_1loop": obl_1800.t_1loop,
        "oblique_1800_chi2_rs_warped": obl_1800.chi2_rs_warped,
        "oblique_k19_s_flat": obl_k19.s_flat,
        "oblique_k19_s_rs_warped": obl_k19.s_rs_warped,
        "oblique_k19_t_1loop": obl_k19.t_1loop,
        "oblique_k19_t_no_custodial": obl_k19.t_no_custodial,
        "oblique_k19_chi2_rs_warped": obl_k19.chi2_rs_warped,
        "oblique_k19_chi2_no_custodial": obl_k19.chi2_no_custodial,
        "oblique_k19_s_rad_mix": obl_k19.s_rad_mix,
        "oblique_k19_t_rad_mix": obl_k19.t_rad_mix,
        "lepto_mps_eps_di_max": lep_mps.eps_di_max,
        "lepto_mps_eps_total_req": lep_mps.eps_total_required,
        "lepto_mps_total_cp_headroom": lep_mps.total_cp_headroom,
        "lepto_mps_flavored_di_headroom": lep_mps.flavored_di_headroom,
        "lepto_mps_richardson_err": lep_mps.richardson_rel_err,
        "lepto_sakharov_zero_eta_b": lep_zero_cp.1,
        "nb_safe_tree_det_re": cp_safe.tree_det_re,
        "nb_safe_tree_det_im": cp_safe.tree_det_im,
        "nb_safe_lam_h_sigma_seq": cp_safe.lam_h_sigma_eff,
        "nb_safe_delta_m_h_sq_gev2": cp_safe.delta_m_h_sq_gev2,
        "nb_safe_theta_1loop": cp_safe.theta_1loop,
        "nb_safe_theta_2loop": cp_safe.theta_2loop,
        "nb_safe_theta_3loop_rge": cp_safe.theta_3loop_rge,
        "nb_safe_theta_total": cp_safe.theta_total_nb,
        "nb_safe_dn_e_cm": cp_safe.dn_e_cm,
        "nb_non_triangular_leak_theta": cp_leak.theta_tree,
        "neff_safe_uv_scalar_ceiling": neff_safe.delta_neff_total,
        "neff_safe_radion_lifetime_s": neff_safe.radion_lifetime_s,
        "neff_late_10mev": neff_late.delta_neff_total,
    });

    let grid_scan = json!({
        "total_points": scan_total,
        "k20_lz_passing_points": scan_k20_lz_passing,
        "k20_lz_passing_fraction": (scan_k20_lz_passing as f64) / (scan_total as f64),
        "k19_lz_and_gw_passing_points": scan_k19_lz_and_gw_passing,
        "k19_lz_and_gw_passing_fraction": (scan_k19_lz_and_gw_passing as f64) / (scan_total as f64),
    });

    let payload = json!({
        "schema": "vibe-warp-hierarchy-moduli-and-eft-closure-v2",
        "mode": mode,
        "bundle1_sha256": bundle_sha,
        "lz_2024_provenance_sha256": lz_prov_sha,
        "elapsed_ms": elapsed_ms,
        "shm_model": "Baxter-2021-LZ-2024 (v0=238, vE=250, vesc=544, vmax=794 km/s, eta(vmin*)/eta(0) conservative kinematic upper bound)",
        "strong_cp_model": "UV-brane-sequestered discrete Z_18 Nelson-Barr (no QCD axion)",
        "warp_anchors": warp_anchors,
        "sector_diagnostics": sector_diagnostics,
        "grid_scan_mrad_deltam": grid_scan,
        "delta_m_tail_scan_k19": delta_m_scan_json,
        "lambda_ir_tradeoff_scan": ir_tradeoff_json,
        "benchmarks": benchmarks,
    });

    let mut json =
        to_pretty_json_deterministic(&payload).expect("JSON serialization failed");
    json.push('\n');

    if let Some(parent) = out_path.parent() {
        if !parent.as_os_str().is_empty() {
            let _ = fs::create_dir_all(parent);
        }
    }
    let mut file = fs::File::create(&out_path).unwrap_or_else(|e| {
        eprintln!("failed to write {}: {}", out_path.display(), e);
        process::exit(1);
    });
    file.write_all(json.as_bytes()).unwrap();

    println!(
        "Wrote {} (mode={}, {} benchmarks, PDG spin-1 RS floor={:.1} GeV, k19 grid={}/{}, {:.1} ms)",
        out_path.display(),
        mode,
        benchmarks.len(),
        lam_ir_min_pdg_rs,
        scan_k19_lz_and_gw_passing,
        scan_total,
        elapsed_ms
    );
}

// =================================================================================================
// UNIT TESTS (8 DETERMINISTIC SELF-TESTS)
// =================================================================================================

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_sha256_nist_abc() {
        let got = sha256_hex(b"abc");
        assert_eq!(
            got,
            "ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad"
        );
    }

    #[test]
    fn test_warp_geometry_and_self_consistent_k() {
        let lam19 = lambda_ir_at_k(19.0);
        let lam20 = lambda_ir_at_k(20.0);
        assert!((k_ew_from_lambda_ir(lam19) - 19.0).abs() < 1.0e-12);
        assert!((k_ew_from_lambda_ir(lam20) - 20.0).abs() < 1.0e-12);
        assert!((k_ew_from_lambda_ir(1_800.0) - 19.7651).abs() < 1.0e-3);
        assert!(BESSEL_J1_1 * lam20 > 4_500.0 && BESSEL_J0_1 * lam20 < 2_900.0);
        assert!((barbieri_giudice_gw_warp(k_pi_r_from_lambda_ir(lam20)) - 35.2549).abs() < 1.0e-3);
    }

    #[test]
    fn test_spin1_oblique_excludes_k20_and_1800_and_passes_k19() {
        let lam20 = lambda_ir_at_k(20.0);
        let obl20 = eval_oblique_st(
            BESSEL_J0_1 * lam20,
            lam20,
            k_pi_r_from_lambda_ir(lam20),
            1_200.0,
            0.25,
        );
        assert!(obl20.chi2_rs_warped > 40.0);
        assert!(obl20.chi2_flat > CHI2_ST_95CL);
        assert!(obl20.t_no_custodial / obl20.t_1loop > 45.0);

        let obl1800 = eval_oblique_st(
            BESSEL_J0_1 * 1_800.0,
            1_800.0,
            k_pi_r_from_lambda_ir(1_800.0),
            1_500.0,
            0.25,
        );
        assert!(obl1800.chi2_rs_warped > 13.0 && obl1800.chi2_rs_warped > CHI2_ST_95CL);

        let lam19 = lambda_ir_at_k(19.0);
        let obl19 = eval_oblique_st(
            BESSEL_J0_1 * lam19,
            lam19,
            k_pi_r_from_lambda_ir(lam19),
            1_430.0,
            0.25,
        );
        assert!(obl19.chi2_rs_warped < CHI2_ST_95CL);
        assert!(obl19.t_no_custodial / obl19.t_1loop > 45.0);
    }

    #[test]
    fn test_gw_backreaction_perturbativity_flags_k20_and_1800() {
        let lam20 = lambda_ir_at_k(20.0);
        let lam19 = lambda_ir_at_k(19.0);
        let gw_a = eval_gw_backreaction(1_200.0, lam20, k_pi_r_from_lambda_ir(lam20));
        let gw_b = eval_gw_backreaction(1_500.0, 1_800.0, k_pi_r_from_lambda_ir(1_800.0));
        let gw_c = eval_gw_backreaction(1_430.0, lam19, k_pi_r_from_lambda_ir(lam19));
        assert!(!gw_a.perturbative_pass && gw_a.m_rad_over_lambda_ir > 1.0);
        assert!(!gw_b.perturbative_pass && gw_b.m_rad_over_lambda_ir > 0.8);
        assert!(gw_c.perturbative_pass && gw_c.m_rad_over_lambda_ir < 0.21);
    }

    #[test]
    fn test_baxter_shm_inelastic_cutoff_and_200kev_leak() {
        let crit = inelastic_delta_m_crit_kev(1_117.2, V_MAX_SHM_KM_S);
        assert!((crit - 385.84).abs() < 0.2);
        assert_eq!(shm_inelastic_phase_space_upper_bound(1_117.2, 0.0), 1.0);
        assert!(shm_inelastic_phase_space_upper_bound(1_117.2, 200.0) > 1.0e-2);
        assert_eq!(shm_inelastic_phase_space_upper_bound(1_117.2, 500.0), 0.0);
    }

    #[test]
    fn test_uv_sequestered_nelson_barr_tree_and_3loop_survival() {
        let lam19 = lambda_ir_at_k(19.0);
        let lam_seq = uv_sequestered_portal(lam19, M_PS_GEV);
        let safe = eval_strong_cp_nelson_barr_3loop(1.0e-3, lam_seq, 1.0, M_PS_GEV, false);
        assert!(safe.tree_det_im.abs() < 1.0e-14);
        assert!(safe.theta_tree < 1.0e-14);
        assert!(safe.higgs_naturalness_safe);
        assert!(safe.viable);

        // Unsequestered portal must fail both strong-CP and Higgs naturalness!
        let unseq = eval_strong_cp_nelson_barr_3loop(1.0e-3, 1.0e-4, 1.0, M_PS_GEV, false);
        assert!(!unseq.higgs_naturalness_safe);
        assert!(!unseq.viable);

        let leak = eval_strong_cp_nelson_barr_3loop(1.0e-3, lam_seq, 1.0, M_PS_GEV, true);
        assert!(leak.theta_tree > 1.0e-2);
        assert!(!leak.viable);
    }

    #[test]
    fn test_two_flavor_leptogenesis_same_sign_di_cap_and_sakharov_zero() {
        let lep = eval_two_flavor_leptogenesis(M_PS_GEV, 12.0, 0.25);
        assert!(lep.viable);
        assert!(lep.total_cp_headroom > 15.0);
        assert!(lep.richardson_rel_err < 1.0e-6);
        // Check a mass where flavored_di_headroom > 1.0 would have fooled the old gate while total_cp_headroom < 1.0!
        // Lowering M_1 reduces Delta L = 2 washout too, so choose M_1 = 4.5e9 GeV where 0.73 < total_cp_headroom < 1.0 < flavored_di_headroom.
        let lep_border = eval_two_flavor_leptogenesis(4.5e9, 12.0, 0.25);
        assert!(lep_border.flavored_di_headroom > 1.0, "expected flavored > 1.0, got {}", lep_border.flavored_di_headroom);
        assert!(lep_border.total_cp_headroom < 1.0 && !lep_border.viable, "expected total_cp_headroom < 1.0, got {}", lep_border.total_cp_headroom);
        let (_, eta_zero) =
            solve_two_flavor_boltzmann_stiff(3.0, 9.0, 0.0, 0.0, M_PS_GEV, 0.0508, true, 400);
        assert_eq!(eta_zero, 0.0);
    }

    #[test]
    fn test_delta_neff_decoupling_separation() {
        let lam19 = lambda_ir_at_k(19.0);
        let safe = eval_delta_neff(1.0e5, lam19, 1_430.0, 1.0);
        let late = eval_delta_neff(1.0e-2, lam19, 1_430.0, 1.0);
        assert!(safe.viable && (safe.delta_neff_total - 0.02677).abs() < 1.0e-4);
        assert!(!late.viable && late.delta_neff_total > 0.5);
    }
}
