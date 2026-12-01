use std::env;
use std::f64::consts::PI;
use std::fs::File;
use std::io::Write;
use std::process;
use std::thread;
use std::time::Instant;

// =================================================================================================
// FUNDAMENTAL CONSTANTS & PUBLISHED OBSERVATIONAL ANCHORS (CODATA 2022 / PLANCK 2018 / BK18 / LZ24)
// =================================================================================================

const C_KM_S: f64 = 299_792.458; // Exact SI speed of light (km/s)
const M_PL_RED_GEV: f64 = 2.435_323_20e18; // Reduced Planck mass (8 pi G)^{-1/2} (GeV)
const M_PL_GEV: f64 = 1.220_890e19; // Unreduced Planck mass G^{-1/2} (GeV)
const GEV_M2_TO_CM2: f64 = 0.389_379_372e-27; // (hbar c)^2 in GeV^2 cm^2
const GEV_TO_GRAM: f64 = 1.782_661_92e-24; // 1 GeV/c^2 in grams
const MPC_TO_CM: f64 = 3.085_677_581_49e24; // 1 Mpc in cm
const S0_OVER_RHOC_H2_GEV_INV: f64 = 2.7437e8; // s_0 / (rho_crit,0 / h^2) in GeV^-1
const OMEGA_GAMMA_H2: f64 = 2.47282e-5; // T_CMB = 2.7255 K (Fixsen 2009)
const N_EFF_SM: f64 = 3.044;

const PLANCK_OMEGA_C_H2: f64 = 0.1200; // Planck 2018 VI: 0.1200 +/- 0.0012
const PLANCK_OMEGA_B_H2: f64 = 0.02237; // Planck 2018 VI: 0.02237 +/- 0.00015
const PLANCK_OMEGA_M: f64 = 0.3153;
const PLANCK_OMEGA_LAMBDA: f64 = 0.6847;
const PLANCK_H0_KM_S_MPC: f64 = 67.36;
const PLANCK_A_S: f64 = 2.100e-9; // Planck 2018 VI at k_* = 0.05 Mpc^-1
const PLANCK_N_S: f64 = 0.9649; // Planck 2018 VI: 0.9649 +/- 0.0042
const PLANCK_N_S_SIGMA: f64 = 0.0042;
const BK18_R_UPPER_95CL: f64 = 0.036; // BICEP/Keck BK18 (arXiv:2110.00483)
const LITEBIRD_SIGMA_R: f64 = 0.001; // LiteBIRD target sigma_r ~ 0.001
const CMBS4_SIGMA_R: f64 = 0.0005; // CMB-S4 target sigma_r ~ 0.0005

const N_13_EXACT: f64 = 25_123_449_085_462_194.0; // Exact {3,4,3,4} Steinberg N_13

fn omega_r_h2() -> f64 {
    OMEGA_GAMMA_H2 * (1.0 + 0.227_107_317_66 * N_EFF_SM)
}

/// Exact Steinberg growth eigenvalue lambda_{3434} solving x^3 - 21 x^2 + 51 x - 23 = 0.
fn solve_steinberg_lambda() -> (f64, f64) {
    let mut x = 18.28_f64;
    for _ in 0..48 {
        let f = ((x - 21.0) * x + 51.0) * x - 23.0;
        let df = (3.0 * x - 42.0) * x + 51.0;
        x -= f / df;
    }
    let res = (((x - 21.0) * x + 51.0) * x - 23.0).abs();
    (x, res)
}

// =================================================================================================
// JSON FORMATTING HELPERS (ZERO -0.0 / ZERO NaN / ZERO Infinity)
// =================================================================================================

fn fmt_f(x: f64, prec: usize) -> String {
    assert!(x.is_finite(), "non-finite float in JSON output");
    let s = format!("{:.*}", prec, x);
    if s.starts_with('-') && s[1..].bytes().all(|b| b == b'0' || b == b'.') {
        s[1..].to_string()
    } else {
        s
    }
}

fn fmt_e(x: f64, prec: usize) -> String {
    assert!(x.is_finite(), "non-finite float in JSON output");
    let v = if x == 0.0 { 0.0 } else { x };
    let s = format!("{:.*e}", prec, v);
    if s.starts_with("-0.") && v == 0.0 {
        s[1..].to_string()
    } else {
        s
    }
}

fn json_escape(s: &str) -> String {
    let mut out = String::with_capacity(s.len());
    for ch in s.chars() {
        match ch {
            '"' => out.push_str("\\\""),
            '\\' => out.push_str("\\\\"),
            '\n' => out.push_str("\\n"),
            _ => out.push(ch),
        }
    }
    out
}

/// Checks that no numeric JSON token equals negative zero (-0.0, -0.000000, -0.000000e0).
fn has_negative_zero_token(json: &str) -> bool {
    let bytes = json.as_bytes();
    let n = bytes.len();
    let mut i = 0;
    while i + 3 < n {
        if bytes[i] == b'-' && bytes[i + 1] == b'0' && bytes[i + 2] == b'.' {
            let prev_ok = i == 0
                || matches!(bytes[i - 1], b':' | b' ' | b',' | b'[' | b'\n' | b'\t');
            if prev_ok {
                let mut j = i + 3;
                let mut saw_zero = false;
                while j < n && bytes[j] == b'0' {
                    saw_zero = true;
                    j += 1;
                }
                if saw_zero {
                    // Allow optional e0 / e+0 / e-0
                    let mut k = j;
                    if k < n && (bytes[k] == b'e' || bytes[k] == b'E') {
                        k += 1;
                        if k < n && (bytes[k] == b'+' || bytes[k] == b'-') {
                            k += 1;
                        }
                        let exp_start = k;
                        while k < n && bytes[k] == b'0' {
                            k += 1;
                        }
                        if k == exp_start || (k < n && bytes[k].is_ascii_digit()) {
                            i += 1;
                            continue;
                        }
                    }
                    if k == n || matches!(bytes[k], b',' | b'}' | b']' | b'\n' | b' ' | b'\r') {
                        return true;
                    }
                }
            }
        }
        i += 1;
    }
    false
}

// =================================================================================================
// PART 1: PHENOMENOLOGICAL STAROBINSKY / EXPONENTIAL-PLATEAU INFLATION: SLOW-ROLL + KLEIN-GORDON ODE
// =================================================================================================
//
// Potential in reduced Planck units (M_Pl = 1):
//   V(phi) = V_0 (1 - exp(-beta phi))^2,   beta = alpha_s * sqrt(2/3),
// where alpha_s = 1 is canonical Starobinsky R + R^2 exponential-plateau inflation (phenomenological
// benchmark; bare potential derivation from U remains open at Tier C).
//
// Exact Friedmann-Klein-Gordon background ODE in e-fold time N = ln(a / a_init):
//   d(phi)/dN = v,
//   dv/dN     = -(3 - v^2 / 2) * (v + d(ln V)/d(phi)),
//   eps_H     = v^2 / 2,
//   eta_H     = d(ln eps_H)/dN = (2 / v) * (dv / dN),
//   n_s       = 1 - 2 eps_H - eta_H,
//   r         = 16 eps_H.

#[derive(Clone, Copy, Debug)]
enum InflationPotential {
    Plateau { alpha_s: f64 },
    ChaoticQuadratic,
}

impl InflationPotential {
    fn beta(self) -> f64 {
        match self {
            InflationPotential::Plateau { alpha_s } => alpha_s * (2.0_f64 / 3.0_f64).sqrt(),
            InflationPotential::ChaoticQuadratic => 0.0,
        }
    }

    fn dlnv_dphi(self, phi: f64) -> f64 {
        match self {
            InflationPotential::Plateau { .. } => {
                let b = self.beta();
                let x = (-b * phi).exp();
                2.0 * b * x / (1.0 - x).max(1e-15)
            }
            InflationPotential::ChaoticQuadratic => 2.0 / phi.max(1e-12),
        }
    }

    fn v_over_v0(self, phi: f64) -> f64 {
        match self {
            InflationPotential::Plateau { .. } => {
                let x = (-self.beta() * phi).exp();
                (1.0 - x) * (1.0 - x)
            }
            InflationPotential::ChaoticQuadratic => 0.5 * phi * phi,
        }
    }

    fn slow_roll_params(self, phi: f64) -> (f64, f64, f64) {
        match self {
            InflationPotential::Plateau { .. } => {
                let b = self.beta();
                let x = (-b * phi).exp();
                let omx = (1.0 - x).max(1e-15);
                let eps_v = 2.0 * b * b * x * x / (omx * omx);
                let eta_v = 2.0 * b * b * x * (2.0 * x - 1.0) / (omx * omx);
                // xi_V^2 = (V' V''') / V^2 = 4 b^4 x^2 (1 - 4 x) / (1 - x)^3
                let xi2_v = 4.0 * b.powi(4) * x * x * (1.0 - 4.0 * x) / (omx * omx * omx);
                (eps_v, eta_v, xi2_v)
            }
            InflationPotential::ChaoticQuadratic => {
                let p2 = phi * phi;
                (2.0 / p2, 2.0 / p2, 0.0)
            }
        }
    }

    fn phi_for_slow_roll_efolds(self, n_efolds: f64) -> f64 {
        match self {
            InflationPotential::Plateau { .. } => {
                let b = self.beta();
                let x_end = 1.0 / (1.0 + 2.0_f64.sqrt() * b);
                let phi_end = -x_end.ln() / b;
                let exp_end = 1.0 / x_end;
                let target = 2.0 * b * b * n_efolds;
                let mut phi = ((target + exp_end).ln() + 1.5) / b;
                for _ in 0..50 {
                    let e = (b * phi).exp();
                    let f = (e - exp_end) - b * (phi - phi_end) - target;
                    let df = b * (e - 1.0);
                    let step = f / df;
                    phi = (phi - step).max(phi_end + 1e-6);
                    if step.abs() < 1e-14 {
                        break;
                    }
                }
                phi
            }
            InflationPotential::ChaoticQuadratic => (4.0 * n_efolds + 2.0).sqrt(),
        }
    }
}

fn kg_deriv(pot: InflationPotential, phi: f64, v: f64) -> (f64, f64) {
    let eps_h = 0.5 * v * v;
    let dlnv = pot.dlnv_dphi(phi);
    let dv = -(3.0 - eps_h) * (v + dlnv);
    (v, dv)
}

fn rk4_step_kg(pot: InflationPotential, phi: f64, v: f64, dn: f64) -> (f64, f64) {
    let (k1p, k1v) = kg_deriv(pot, phi, v);
    let (k2p, k2v) = kg_deriv(pot, phi + 0.5 * dn * k1p, v + 0.5 * dn * k1v);
    let (k3p, k3v) = kg_deriv(pot, phi + 0.5 * dn * k2p, v + 0.5 * dn * k2v);
    let (k4p, k4v) = kg_deriv(pot, phi + dn * k3p, v + dn * k3v);
    (
        phi + (dn / 6.0) * (k1p + 2.0 * k2p + 2.0 * k3p + k4p),
        v + (dn / 6.0) * (k1v + 2.0 * k2v + 2.0 * k3v + k4v),
    )
}

fn hubble_flow_ns_r(pot: InflationPotential, phi: f64, v: f64) -> (f64, f64, f64, f64) {
    let eps_h = 0.5 * v * v;
    let (_, dv) = kg_deriv(pot, phi, v);
    let eta_h = 2.0 * dv / v;
    let ns = 1.0 - 2.0 * eps_h - eta_h;
    let r = 16.0 * eps_h;
    (eps_h, eta_h, ns, r)
}

#[derive(Clone, Debug)]
struct InflationPoint {
    model: &'static str,
    alpha_s: f64,
    n_efolds: f64,
    phi_star_mpl: f64,
    phi_end_mpl: f64,
    eps_v_exact: f64,
    eta_v_exact: f64,
    ns_sr_exact: f64,
    r_sr_exact: f64,
    alpha_s_sr_exact: f64,
    ns_lead: f64,
    r_lead: f64,
    eps_h_ode: f64,
    eta_h_ode: f64,
    ns_ode: f64,
    r_ode: f64,
    alpha_s_ode: f64,
    a_s_matched: f64,
    h_star_gev: f64,
    v0_quarter_gev: f64,
    m_inflaton_gev: f64,
    kg_continuity_err: f64,
    planck_ns_sigma_offset: f64,
    bk18_pass: bool,
    litebird_snr: f64,
    cmbs4_snr: f64,
}

fn solve_inflation_point(
    model: &'static str,
    pot: InflationPotential,
    n_efolds: f64,
    dn: f64,
) -> InflationPoint {
    let extra_efolds = 15.0_f64;
    let phi_init = pot.phi_for_slow_roll_efolds(n_efolds + extra_efolds);
    let v_init = -pot.dlnv_dphi(phi_init);

    let max_steps = ((n_efolds + extra_efolds + 25.0) / dn).ceil() as usize;
    let mut traj_n = Vec::with_capacity(max_steps + 2);
    let mut traj_phi = Vec::with_capacity(max_steps + 2);
    let mut traj_v = Vec::with_capacity(max_steps + 2);

    let mut n_cur = 0.0_f64;
    let mut phi = phi_init;
    let mut v = v_init;
    traj_n.push(n_cur);
    traj_phi.push(phi);
    traj_v.push(v);

    let mut n_end = 0.0_f64;
    let mut phi_end = 0.0_f64;
    let mut ended = false;
    for _ in 0..max_steps {
        let (phi_next, v_next) = rk4_step_kg(pot, phi, v, dn);
        let eps_next = 0.5 * v_next * v_next;
        if eps_next >= 1.0 {
            // Bisect exact step dt in [0, dn] where eps_H = 1
            let mut lo = 0.0_f64;
            let mut hi = dn;
            for _ in 0..46 {
                let mid = 0.5 * (lo + hi);
                let (_, vm) = rk4_step_kg(pot, phi, v, mid);
                if 0.5 * vm * vm < 1.0 {
                    lo = mid;
                } else {
                    hi = mid;
                }
            }
            let dt = 0.5 * (lo + hi);
            let (pe, _) = rk4_step_kg(pot, phi, v, dt);
            n_end = n_cur + dt;
            phi_end = pe;
            ended = true;
            break;
        }
        n_cur += dn;
        phi = phi_next;
        v = v_next;
        traj_n.push(n_cur);
        traj_phi.push(phi);
        traj_v.push(v);
    }
    assert!(ended, "Inflation ODE must reach eps_H = 1");

    let n_star = n_end - n_efolds;
    assert!(n_star > 5.0, "Horizon crossing must occur well after attractor relaxation");
    let idx = ((n_star / dn).floor() as usize).min(traj_n.len() - 2);
    let rem = n_star - traj_n[idx];
    let (phi_star, v_star) = rk4_step_kg(pot, traj_phi[idx], traj_v[idx], rem);

    let (eps_h, eta_h, ns_ode, r_ode) = hubble_flow_ns_r(pot, phi_star, v_star);

    // Exact central-difference running dn_s / dN and Klein-Gordon energy continuity check
    let delta = 1e-4_f64;
    let (phi_p, v_p) = rk4_step_kg(pot, phi_star, v_star, delta);
    let (phi_m, v_m) = rk4_step_kg(pot, phi_star, v_star, -delta);
    let (_, _, ns_p, _) = hubble_flow_ns_r(pot, phi_p, v_p);
    let (_, _, ns_m, _) = hubble_flow_ns_r(pot, phi_m, v_m);
    let alpha_s_ode = (ns_p - ns_m) / (2.0 * delta);

    // Exact continuity check: rho_tilde = (V/V_0) / (1 - v^2/6), d(ln rho_tilde)/dN + v^2 = 0
    let ln_rho_p = (pot.v_over_v0(phi_p) / (1.0 - v_p * v_p / 6.0)).ln();
    let ln_rho_m = (pot.v_over_v0(phi_m) / (1.0 - v_m * v_m / 6.0)).ln();
    let kg_cont_err = ((ln_rho_p - ln_rho_m) / (2.0 * delta) + v_star * v_star).abs();

    // Exact potential slow-roll at phi_star
    let (eps_v, eta_v, xi2_v) = pot.slow_roll_params(phi_star);
    let ns_sr = 1.0 - 6.0 * eps_v + 2.0 * eta_v;
    let r_sr = 16.0 * eps_v;
    let alpha_s_sr = 16.0 * eps_v * eta_v - 24.0 * eps_v * eps_v - 2.0 * xi2_v;

    let (alpha_s_val, ns_lead, r_lead) = match pot {
        InflationPotential::Plateau { alpha_s } => (
            alpha_s,
            1.0 - 2.0 / n_efolds,
            12.0 / (alpha_s * alpha_s * n_efolds * n_efolds),
        ),
        InflationPotential::ChaoticQuadratic => (0.0, 1.0 - 2.0 / n_efolds, 8.0 / n_efolds),
    };

    // Match Planck 2018 scalar amplitude A_s = H_*^2 / (8 pi^2 M_Pl,red^2 eps_H)
    let h_star_gev = PI * M_PL_RED_GEV * (8.0 * PLANCK_A_S * eps_h).sqrt();
    let v_star_gev4 = (3.0 - eps_h) * M_PL_RED_GEV * M_PL_RED_GEV * h_star_gev * h_star_gev;
    let v0_gev4 = v_star_gev4 / pot.v_over_v0(phi_star);
    let v0_quarter_gev = v0_gev4.powf(0.25);
    let m_inflaton_gev = match pot {
        InflationPotential::Plateau { .. } => {
            let b = pot.beta();
            (2.0 * b * b * v0_gev4).sqrt() / M_PL_RED_GEV
        }
        InflationPotential::ChaoticQuadratic => v0_gev4.sqrt() / M_PL_RED_GEV,
    };
    let a_s_check = (h_star_gev * h_star_gev)
        / (8.0 * PI * PI * M_PL_RED_GEV * M_PL_RED_GEV * eps_h);

    InflationPoint {
        model,
        alpha_s: alpha_s_val,
        n_efolds,
        phi_star_mpl: phi_star,
        phi_end_mpl: phi_end,
        eps_v_exact: eps_v,
        eta_v_exact: eta_v,
        ns_sr_exact: ns_sr,
        r_sr_exact: r_sr,
        alpha_s_sr_exact: alpha_s_sr,
        ns_lead,
        r_lead,
        eps_h_ode: eps_h,
        eta_h_ode: eta_h,
        ns_ode,
        r_ode,
        alpha_s_ode,
        a_s_matched: a_s_check,
        h_star_gev,
        v0_quarter_gev,
        m_inflaton_gev,
        kg_continuity_err: kg_cont_err,
        planck_ns_sigma_offset: (ns_ode - PLANCK_N_S) / PLANCK_N_S_SIGMA,
        bk18_pass: r_ode < BK18_R_UPPER_95CL,
        litebird_snr: r_ode / LITEBIRD_SIGMA_R,
        cmbs4_snr: r_ode / CMBS4_SIGMA_R,
    }
}

// =================================================================================================
// PART 2: STEINBERG omega_log CMB MULTIPOLE FISHER FORECAST (PLANCK 2..2500 vs CMB-S4 2..4000)
// =================================================================================================

fn compute_chi_star_mpc() -> f64 {
    let h = PLANCK_H0_KM_S_MPC / 100.0;
    let om_r = omega_r_h2() / (h * h);
    let om_m = PLANCK_OMEGA_M;
    let om_l = 1.0 - om_m - om_r;
    let z_star = 1089.92_f64;
    let u_max = (1.0 + z_star).ln();
    let n_seg = 400usize;
    let du = u_max / (n_seg as f64);
    let mut sum = 0.0_f64;
    for i in 0..=n_seg {
        let zp1 = ((i as f64) * du).exp();
        let ez = (om_m * zp1.powi(3) + om_r * zp1.powi(4) + om_l).sqrt();
        let w = if i == 0 || i == n_seg {
            1.0
        } else if i % 2 == 1 {
            4.0
        } else {
            2.0
        };
        sum += w * zp1 / ez;
    }
    (C_KM_S / PLANCK_H0_KM_S_MPC) * (sum * du / 3.0)
}

fn invert_nxn<const N: usize>(m: [[f64; N]; N]) -> ([[f64; N]; N], f64) {
    let mut aug = [[0.0_f64; 10]; N];
    assert!(N <= 5);
    for i in 0..N {
        for j in 0..N {
            aug[i][j] = m[i][j];
            aug[i][j + N] = if i == j { 1.0 } else { 0.0 };
        }
    }
    for col in 0..N {
        let mut piv = col;
        for r in (col + 1)..N {
            if aug[r][col].abs() > aug[piv][col].abs() {
                piv = r;
            }
        }
        aug.swap(col, piv);
        let pv = aug[col][col];
        assert!(pv.abs() > 1e-24, "Fisher matrix must be invertible");
        for j in 0..(2 * N) {
            aug[col][j] /= pv;
        }
        for r in 0..N {
            if r == col {
                continue;
            }
            let f = aug[r][col];
            for j in 0..(2 * N) {
                aug[r][j] -= f * aug[col][j];
            }
        }
    }
    let mut inv = [[0.0_f64; N]; N];
    for i in 0..N {
        for j in 0..N {
            inv[i][j] = aug[i][j + N];
        }
    }
    let mut max_err = 0.0_f64;
    for i in 0..N {
        for j in 0..N {
            let mut s = 0.0;
            for k in 0..N {
                s += m[i][k] * inv[k][j];
            }
            let target = if i == j { 1.0 } else { 0.0 };
            max_err = max_err.max((s - target).abs());
        }
    }
    (inv, max_err)
}

#[derive(Clone, Debug)]
struct CmbExperimentSpec {
    name: &'static str,
    l_min: usize,
    l_max: usize,
    f_sky: f64,
    sigma_t_uk_arcmin: f64,
    theta_fwhm_arcmin: f64,
    pol_fac: f64,
}

#[derive(Clone, Debug)]
struct CmbFisherResult {
    experiment: &'static str,
    l_min: usize,
    l_max: usize,
    n_modes_full_sky: u64,
    f_sky: f64,
    sigma_t_uk_arcmin: f64,
    theta_fwhm_arcmin: f64,
    pol_fac: f64,
    effective_fisher_trace_osc: f64,
    sigma_a_cos: f64,
    sigma_a_sin: f64,
    a_log_1sigma_rms: f64,
    a_log_95cl_rayleigh_upper: f64,
    phase_profile_1sigma_min: f64,
    phase_profile_1sigma_max: f64,
    phase_profile_95cl_min: f64,
    phase_profile_95cl_max: f64,
    phase_marginalized_95cl_upper: f64,
    null_control_a_hat: f64,
    null_control_delta_chi2: f64,
    running_bias_control_alpha_s: f64,
    running_bias_control_a_hat: f64,
    running_bias_control_delta_chi2: f64,
    injected_a_true: f64,
    injected_phi_true: f64,
    injected_a_hat: f64,
    injected_phi_hat: f64,
    injected_delta_chi2: f64,
    fisher_4x4_inv_err: f64,
}

fn cmb_multipole_weight(spec: &CmbExperimentSpec, l: usize) -> f64 {
    let lf = l as f64;
    let arcmin_rad = PI / (180.0 * 60.0);
    let theta_b = spec.theta_fwhm_arcmin * arcmin_rad / (8.0 * 2.0_f64.ln()).sqrt();
    let sigma_rad = spec.sigma_t_uk_arcmin * arcmin_rad;
    let n_0 = sigma_rad * sigma_rad;
    let l_silk = 1350.0_f64;
    let dl_plateau = 1100.0_f64;
    let silk = (-(lf / l_silk).powf(1.25)).exp();
    let acoustic_mod = 1.0 + 0.55 * (PI * lf / 220.0).sin().powi(2);
    let c_l = (2.0 * PI / (lf * (lf + 1.0))) * dl_plateau * acoustic_mod * silk;
    let n_l = if n_0 == 0.0 {
        0.0
    } else {
        let expo = (lf * (lf + 1.0) * theta_b * theta_b).min(500.0);
        n_0 * expo.exp()
    };
    let snr_fac = c_l / (c_l + n_l);
    spec.pol_fac * 0.5 * (2.0 * lf + 1.0) * spec.f_sky * snr_fac * snr_fac
}

fn run_cmb_fisher_forecast(
    spec: &CmbExperimentSpec,
    omega_log: f64,
    chi_star_mpc: f64,
    n_phases: usize,
) -> CmbFisherResult {
    let k_pivot = 0.05_f64;
    let w_proj = 1.0 / (1.0 + (omega_log / 18.0).powi(2)).sqrt();

    let mut f4 = [[0.0_f64; 4]; 4];
    let mut x_cache = Vec::with_capacity(spec.l_max - spec.l_min + 1);
    let mut w_cache = Vec::with_capacity(spec.l_max - spec.l_min + 1);

    for l in spec.l_min..=spec.l_max {
        let lf = l as f64;
        let x_k = (lf / (chi_star_mpc * k_pivot)).ln();
        let w_l = cmb_multipole_weight(spec, l);
        x_cache.push(x_k);
        w_cache.push(w_l);
        let basis = [
            1.0,
            x_k,
            w_proj * (omega_log * x_k).cos(),
            w_proj * (omega_log * x_k).sin(),
        ];
        for a in 0..4 {
            for b in 0..4 {
                f4[a][b] += w_l * basis[a] * basis[b];
            }
        }
    }

    let (cov4, inv_err) = invert_nxn(f4);
    let sigma_a_cos = cov4[2][2].sqrt();
    let sigma_a_sin = cov4[3][3].sqrt();
    let a_1sig_rms = (0.5 * (cov4[2][2] + cov4[3][3])).sqrt();
    let a_95cl_rayleigh = 5.991_464_5_f64.sqrt() * a_1sig_rms;

    // Exact phase-profile scan over phi in [0, 2 pi) using 3x3 Fisher matrix (ln A_s, n_s, A_log)
    // and true Bayesian phase marginalization of L(A) = (1 / 2pi) int_0^{2pi} exp(-A^2 / (2 sigma(phi)^2)) dphi.
    let mut sig_min = f64::INFINITY;
    let mut sig_max = 0.0_f64;
    let mut sigmas = Vec::with_capacity(n_phases);
    for j in 0..n_phases {
        let phi = (2.0 * PI) * (j as f64) / (n_phases as f64);
        let c_p = phi.cos();
        let s_p = phi.sin();
        // Basis for cos(omega x + phi) = cos(phi) cos(omega x) - sin(phi) sin(omega x)
        let proj = [
            [1.0, 0.0, 0.0, 0.0],
            [0.0, 1.0, 0.0, 0.0],
            [0.0, 0.0, c_p, -s_p],
        ];
        let mut f3 = [[0.0_f64; 3]; 3];
        for a in 0..3 {
            for b in 0..3 {
                let mut sum = 0.0;
                for p in 0..4 {
                    for q in 0..4 {
                        sum += proj[a][p] * f4[p][q] * proj[b][q];
                    }
                }
                f3[a][b] = sum;
            }
        }
        let (cov3, _) = invert_nxn(f3);
        let sig_a = cov3[2][2].sqrt();
        sig_min = sig_min.min(sig_a);
        sig_max = sig_max.max(sig_a);
        sigmas.push(sig_a);
    }
    let z_95_1d = 1.959_963_984_54_f64;
    let eval_l = |a: f64| -> f64 {
        let mut s = 0.0_f64;
        for &sig in &sigmas {
            let r = a / sig;
            s += (-0.5 * r * r).exp();
        }
        s / (sigmas.len() as f64)
    };
    // Exact normalizing integral int_0^{inf} L(A) dA = sqrt(pi / 2) * mean(sigma(phi)) by Tonelli/Fubini
    let mean_sig = sigmas.iter().sum::<f64>() / (sigmas.len() as f64);
    let z_tot = (0.5 * PI).sqrt() * mean_sig;
    let int_l = |a_hi: f64| -> f64 {
        let n_a = 128usize;
        let h = a_hi / (n_a as f64);
        let mut sum = eval_l(0.0) + eval_l(a_hi);
        for i in 1..n_a {
            let w = if i % 2 == 1 { 4.0 } else { 2.0 };
            sum += w * eval_l((i as f64) * h);
        }
        sum * h / 3.0
    };
    let mut lo = z_95_1d * sig_min * 0.999;
    let mut hi = z_95_1d * sig_max * 1.001;
    for _ in 0..56 {
        let mid = 0.5 * (lo + hi);
        if int_l(mid) / z_tot < 0.95 {
            lo = mid;
        } else {
            hi = mid;
        }
    }
    let phase_marg_95cl = 0.5 * (lo + hi);

    // Exact 2x2 smooth baseline block inverse for marginalized Delta chi^2
    let det2 = f4[0][0] * f4[1][1] - f4[0][1] * f4[1][0];
    let inv2 = [
        [f4[1][1] / det2, -f4[0][1] / det2],
        [-f4[1][0] / det2, f4[0][0] / det2],
    ];

    let eval_synthetic = |a_true: f64, phi_true: f64| -> (f64, f64, f64) {
        let mut b4 = [0.0_f64; 4];
        let mut s_dd = 0.0_f64;
        for i in 0..x_cache.len() {
            let x_k = x_cache[i];
            let w_l = w_cache[i];
            let d_l = a_true * w_proj * (omega_log * x_k + phi_true).cos();
            s_dd += w_l * d_l * d_l;
            let basis = [
                1.0,
                x_k,
                w_proj * (omega_log * x_k).cos(),
                w_proj * (omega_log * x_k).sin(),
            ];
            for a in 0..4 {
                b4[a] += w_l * basis[a] * d_l;
            }
        }
        let mut th = [0.0_f64; 4];
        for a in 0..4 {
            for b in 0..4 {
                th[a] += cov4[a][b] * b4[b];
            }
        }
        let a_hat = (th[2] * th[2] + th[3] * th[3]).sqrt();
        let phi_hat = if a_hat > 0.0 {
            (-th[3]).atan2(th[2])
        } else {
            0.0
        };
        let th_null = [
            inv2[0][0] * b4[0] + inv2[0][1] * b4[1],
            inv2[1][0] * b4[0] + inv2[1][1] * b4[1],
        ];
        let fit_null = th_null[0] * b4[0] + th_null[1] * b4[1];
        let fit_full = th[0] * b4[0] + th[1] * b4[1] + th[2] * b4[2] + th[3] * b4[3];
        let chi2_null = (s_dd - fit_null).max(0.0);
        let chi2_full = (s_dd - fit_full).max(0.0);
        let dchi2 = (chi2_null - chi2_full).max(0.0);
        (a_hat, phi_hat, dchi2)
    };

    // Smooth non-oscillatory spectral-running bias control: d_l = 0.5 * alpha_s * x_k^2
    let eval_running_bias = |alpha_s_run: f64| -> (f64, f64) {
        let mut b4 = [0.0_f64; 4];
        let mut s_dd = 0.0_f64;
        for i in 0..x_cache.len() {
            let x_k = x_cache[i];
            let w_l = w_cache[i];
            let d_l = 0.5 * alpha_s_run * x_k * x_k;
            s_dd += w_l * d_l * d_l;
            let basis = [
                1.0,
                x_k,
                w_proj * (omega_log * x_k).cos(),
                w_proj * (omega_log * x_k).sin(),
            ];
            for a in 0..4 {
                b4[a] += w_l * basis[a] * d_l;
            }
        }
        let mut th = [0.0_f64; 4];
        for a in 0..4 {
            for b in 0..4 {
                th[a] += cov4[a][b] * b4[b];
            }
        }
        let a_hat = (th[2] * th[2] + th[3] * th[3]).sqrt();
        let th_null = [
            inv2[0][0] * b4[0] + inv2[0][1] * b4[1],
            inv2[1][0] * b4[0] + inv2[1][1] * b4[1],
        ];
        let fit_null = th_null[0] * b4[0] + th_null[1] * b4[1];
        let fit_full = th[0] * b4[0] + th[1] * b4[1] + th[2] * b4[2] + th[3] * b4[3];
        let chi2_null = (s_dd - fit_null).max(0.0);
        let chi2_full = (s_dd - fit_full).max(0.0);
        let dchi2 = (chi2_null - chi2_full).max(0.0);
        (a_hat, dchi2)
    };

    let (null_a_hat, _, null_dchi2) = eval_synthetic(0.0, 0.0);
    let run_alpha_s = -6.4e-4_f64;
    let (run_a_hat, run_dchi2) = eval_running_bias(run_alpha_s);
    let inj_a = 0.015_f64;
    let inj_phi = 0.70_f64;
    let (inj_a_hat, inj_phi_hat, inj_dchi2) = eval_synthetic(inj_a, inj_phi);

    let l_max_u = spec.l_max as u64;
    let l_min_u = spec.l_min as u64;
    let n_modes = (l_max_u + 1) * (l_max_u + 1) - l_min_u * l_min_u;

    CmbFisherResult {
        experiment: spec.name,
        l_min: spec.l_min,
        l_max: spec.l_max,
        n_modes_full_sky: n_modes,
        f_sky: spec.f_sky,
        sigma_t_uk_arcmin: spec.sigma_t_uk_arcmin,
        theta_fwhm_arcmin: spec.theta_fwhm_arcmin,
        pol_fac: spec.pol_fac,
        effective_fisher_trace_osc: f4[2][2] + f4[3][3],
        sigma_a_cos,
        sigma_a_sin,
        a_log_1sigma_rms: a_1sig_rms,
        a_log_95cl_rayleigh_upper: a_95cl_rayleigh,
        phase_profile_1sigma_min: sig_min,
        phase_profile_1sigma_max: sig_max,
        phase_profile_95cl_min: z_95_1d * sig_min,
        phase_profile_95cl_max: z_95_1d * sig_max,
        phase_marginalized_95cl_upper: phase_marg_95cl,
        null_control_a_hat: null_a_hat,
        null_control_delta_chi2: null_dchi2,
        running_bias_control_alpha_s: run_alpha_s,
        running_bias_control_a_hat: run_a_hat,
        running_bias_control_delta_chi2: run_dchi2,
        injected_a_true: inj_a,
        injected_phi_true: inj_phi,
        injected_a_hat: inj_a_hat,
        injected_phi_hat: inj_phi_hat,
        injected_delta_chi2: inj_dchi2,
        fisher_4x4_inv_err: inv_err,
    }
}

// =================================================================================================
// PART 3: Z_3^{DM} x 2T_R DARK-MATTER MULTIPLET SPECTRUM, BOLTZMANN FREEZE-OUT, LHC, LZ-2024, XLZD
// =================================================================================================

#[derive(Clone, Copy)]
struct SmFermion {
    mass_gev: f64,
    nc: f64,
    is_quark: bool,
    is_e_or_mu: bool,
}

// Synchronized to PDG 2026 summary table values in code/data/physical-constants.ts
const M_TOP_GEV: f64 = 172.6036;
const M_Z_GEV: f64 = 91.1879;
const V_HIGGS_GEV: f64 = 246.21965;
const M_NEUTRON_GEV: f64 = 0.939_565_42;

const SM_FERMIONS: [SmFermion; 12] = [
    SmFermion { mass_gev: M_TOP_GEV,   nc: 3.0, is_quark: true,  is_e_or_mu: false },
    SmFermion { mass_gev: 4.186,       nc: 3.0, is_quark: true,  is_e_or_mu: false },
    SmFermion { mass_gev: 1.2729,      nc: 3.0, is_quark: true,  is_e_or_mu: false },
    SmFermion { mass_gev: 0.0929,      nc: 3.0, is_quark: true,  is_e_or_mu: false },
    SmFermion { mass_gev: 0.00470,     nc: 3.0, is_quark: true,  is_e_or_mu: false },
    SmFermion { mass_gev: 0.00216,     nc: 3.0, is_quark: true,  is_e_or_mu: false },
    SmFermion { mass_gev: 1.77693,     nc: 1.0, is_quark: false, is_e_or_mu: false },
    SmFermion { mass_gev: 0.10565838,  nc: 1.0, is_quark: false, is_e_or_mu: true  },
    SmFermion { mass_gev: 0.00051100,  nc: 1.0, is_quark: false, is_e_or_mu: true  },
    SmFermion { mass_gev: 0.0,         nc: 1.0, is_quark: false, is_e_or_mu: false },
    SmFermion { mass_gev: 0.0,         nc: 1.0, is_quark: false, is_e_or_mu: false },
    SmFermion { mass_gev: 0.0,         nc: 1.0, is_quark: false, is_e_or_mu: false },
];

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
enum DmPortalKind {
    AxialDiagonal,
    AxialOffDiagDoublet,
    VectorPseudoDirac,
}

impl DmPortalKind {
    fn as_str(self) -> &'static str {
        match self {
            DmPortalKind::AxialDiagonal => "axial_diagonal_elastic",
            DmPortalKind::AxialOffDiagDoublet => "axial_offdiag_tau1_doublet_2w",
            DmPortalKind::VectorPseudoDirac => "vector_pseudodirac_singlet_1w",
        }
    }

    fn is_vector(self) -> bool {
        matches!(self, DmPortalKind::VectorPseudoDirac)
    }

    fn allows_inelastic_suppression(self, n_fl: f64) -> bool {
        match self {
            DmPortalKind::AxialDiagonal => false,
            DmPortalKind::AxialOffDiagDoublet => n_fl >= 1.5,
            DmPortalKind::VectorPseudoDirac => true,
        }
    }
}

#[derive(Clone, Copy, Debug)]
struct DmCouplings {
    g_chi: f64,
    g_q: f64,
    g_l: f64,
}

impl DmCouplings {
    fn democratic(c_a: f64) -> Self {
        let g = c_a.sqrt();
        Self { g_chi: g, g_q: g, g_l: g }
    }

    fn leptophobic(g_chi: f64, g_q: f64) -> Self {
        Self { g_chi, g_q, g_l: 0.0 }
    }

    fn c_quark(self) -> f64 {
        self.g_chi * self.g_q
    }
}

/// Scaled modified Bessel function exp(z) * K_nu(z) accurate to < 2e-15 across all z >= 0.1
/// via 14-term Hankel asymptotic expansion for z >= 35 and 48-point Euler-Maclaurin midpoint
/// quadrature of int_0^{t_max} exp(-2 z sinh^2(t/2)) cosh(nu t) dt for z < 35.
fn exp_z_bessel_k_nu(nu: f64, z: f64) -> f64 {
    assert!(z > 0.0, "exp_z_bessel_k_nu requires z > 0");
    if z >= 35.0 {
        let mu = 4.0 * nu * nu;
        let mut sum = 1.0_f64;
        let mut term = 1.0_f64;
        for k in 1..=14 {
            let kf = k as f64;
            let odd = 2.0 * kf - 1.0;
            term *= (mu - odd * odd) / (8.0 * kf * z);
            sum += term;
        }
        return (PI / (2.0 * z)).sqrt() * sum;
    }
    let t_max = ((42.0 + 10.0 * nu) / z + 1.0).acosh();
    let n_q = 48usize;
    let dt = t_max / (n_q as f64);
    let mut sum = 0.0_f64;
    for i in 0..n_q {
        let t = (i as f64 + 0.5) * dt;
        let sh = (0.5 * t).sinh();
        let expo = -2.0 * z * sh * sh;
        if expo > -700.0 {
            sum += expo.exp() * (nu * t).cosh();
        }
    }
    sum * dt
}

/// Scaled modified Bessel function exp(z) * K_1(z) (< 2e-15 relative accuracy for z >= 0.1).
fn exp_z_bessel_k1(z: f64) -> f64 {
    exp_z_bessel_k_nu(1.0, z)
}

/// Scaled modified Bessel function exp(x) * K_2(x) (< 2e-15 relative accuracy for x >= 0.1).
fn exp_x_bessel_k2(x: f64) -> f64 {
    exp_z_bessel_k_nu(2.0, x)
}

fn zprime_width_and_br(
    m_med: f64,
    m_dm: f64,
    n_fl: f64,
    couplings: DmCouplings,
    is_vector: bool,
) -> (f64, f64, f64) {
    let mut gamma_tot = 0.0_f64;
    let mut gamma_ee_mumu = 0.0_f64;
    for f in &SM_FERMIONS {
        let g_f = if f.is_quark { couplings.g_q } else { couplings.g_l };
        if g_f == 0.0 {
            continue;
        }
        let r = 4.0 * f.mass_gev * f.mass_gev / (m_med * m_med);
        if r < 1.0 {
            let phase = if is_vector {
                (1.0 + 0.5 * r) * (1.0 - r).sqrt()
            } else {
                (1.0 - r).powf(1.5)
            };
            let partial = f.nc * (g_f * g_f * m_med / (12.0 * PI)) * phase;
            gamma_tot += partial;
            if f.is_e_or_mu {
                gamma_ee_mumu += partial;
            }
        }
    }
    let mut gamma_inv = 0.0_f64;
    let r_dm = 4.0 * m_dm * m_dm / (m_med * m_med);
    if r_dm < 1.0 {
        let phase = if is_vector {
            (1.0 + 0.5 * r_dm) * (1.0 - r_dm).sqrt()
        } else {
            (1.0 - r_dm).powf(1.5)
        };
        gamma_inv = n_fl * (couplings.g_chi * couplings.g_chi * m_med / (12.0 * PI)) * phase;
        gamma_tot += gamma_inv;
    }
    let br_ee_mumu = if gamma_tot > 0.0 { gamma_ee_mumu / gamma_tot } else { 0.0 };
    let br_inv = if gamma_tot > 0.0 { gamma_inv / gamma_tot } else { 0.0 };
    (gamma_tot, br_ee_mumu, br_inv)
}

/// Tree-level axial-vector s-channel Z' annihilation cross section multiplied by the CM relative
/// velocity 2 beta_chi(s) = 2 sqrt(1 - 4 m_DM^2 / s), i.e., (sigma v_CM)(s) = 2 beta_chi(s) sigma(s).
/// Includes the exact Proca longitudinal (q_mu q_nu / M^2) cancellation at s = M^2.
fn sigma_v_rel_axial_with_gamma(
    m_dm: f64,
    s: f64,
    couplings: DmCouplings,
    lam_gev: f64,
    gamma_zprime: f64,
    use_mediator: bool,
) -> f64 {
    let m2 = lam_gev * lam_gev;
    let prop_inv2 = if use_mediator {
        1.0 / ((s - m2) * (s - m2) + m2 * gamma_zprime * gamma_zprime)
    } else {
        1.0 / (m2 * m2)
    };
    let mut tot = 0.0_f64;
    for f in &SM_FERMIONS {
        let g_f = if f.is_quark { couplings.g_q } else { couplings.g_l };
        if g_f == 0.0 {
            continue;
        }
        let mf2 = f.mass_gev * f.mass_gev;
        if s <= 4.0 * mf2 {
            continue;
        }
        let beta_f = (1.0 - 4.0 * mf2 / s).sqrt();
        let mut m_sq_term =
            (s * s) / 3.0 - (4.0 / 3.0) * s * (m_dm * m_dm + mf2) + (28.0 / 3.0) * m_dm * m_dm * mf2;
        if use_mediator {
            m_sq_term += 4.0 * m_dm * m_dm * mf2 * ((1.0 - s / m2).powi(2) - 1.0);
        }
        let c_eff = couplings.g_chi * g_f;
        let pref = (c_eff * c_eff * prop_inv2) / (2.0 * PI * s);
        tot += f.nc * pref * beta_f * m_sq_term.max(0.0);
    }
    tot
}

fn sigma_v_rel_axial(
    m_dm: f64,
    s: f64,
    couplings: DmCouplings,
    lam_gev: f64,
    n_fl: f64,
    use_mediator: bool,
) -> f64 {
    let gamma = if use_mediator {
        zprime_width_and_br(lam_gev, m_dm, n_fl, couplings, false).0
    } else {
        0.0
    };
    sigma_v_rel_axial_with_gamma(m_dm, s, couplings, lam_gev, gamma, use_mediator)
}

/// Tree-level vector s-channel Z' annihilation cross section multiplied by the CM relative
/// velocity 2 beta_chi(s) = 2 sqrt(1 - 4 m_DM^2 / s), i.e., (sigma v_CM)(s) = 2 beta_chi(s) sigma(s).
fn sigma_v_rel_vector_with_gamma(
    m_dm: f64,
    s: f64,
    couplings: DmCouplings,
    lam_gev: f64,
    gamma_zprime: f64,
    use_mediator: bool,
) -> f64 {
    let m2 = lam_gev * lam_gev;
    let prop_inv2 = if use_mediator {
        1.0 / ((s - m2) * (s - m2) + m2 * gamma_zprime * gamma_zprime)
    } else {
        1.0 / (m2 * m2)
    };
    let mut tot = 0.0_f64;
    for f in &SM_FERMIONS {
        let g_f = if f.is_quark { couplings.g_q } else { couplings.g_l };
        if g_f == 0.0 {
            continue;
        }
        let mf2 = f.mass_gev * f.mass_gev;
        if s <= 4.0 * mf2 {
            continue;
        }
        let beta_f = (1.0 - 4.0 * mf2 / s).sqrt();
        let m_sq_term = (1.0 / 3.0) * (s + 2.0 * m_dm * m_dm) * (s + 2.0 * mf2);
        let c_eff = couplings.g_chi * g_f;
        let pref = (c_eff * c_eff * prop_inv2) / (2.0 * PI * s);
        tot += f.nc * pref * beta_f * m_sq_term;
    }
    tot
}

/// Exact relativistic Gondolo-Gelmini (Nucl. Phys. B 360, 1991, Eq. 3.8) thermal average:
///
///   <sigma v_Mol>(x) = [1 / (8 m^4 T K_2(x)^2)] int_{4 m^2}^inf sigma(s) (s - 4 m^2) sqrt(s) K_1(sqrt(s)/T) ds
///
/// Given `eval_sv_cm(s) = 2 beta_chi(s) sigma(s)` with `s = 4 m^2 (1 + u / x)` and scaled modified
/// Bessel functions `K_tilde_nu(z) = exp(z) K_nu(z)`, this transforms identically into:
///
///   <sigma v_Mol>(x) = [2 / (sqrt(x) K_tilde_2(x)^2)]
///     int_0^inf (1 + u/x) sqrt(u) exp(-2 u / (sqrt(1 + u/x) + 1)) K_tilde_1(2 x sqrt(1 + u/x)) (sigma v_CM)(s) du.
///
/// Uses composite 6-point Gauss-Legendre quadrature up to exponential cutoff Delta_max = 45.0
/// (u_max = 45 + 45^2 / (4 x) >= 45), mapping smooth tails via the singularity-free Gaussian
/// variable t = sqrt(2 x (sqrt(1 + u/x) - 1)) in [0, sqrt(45)] and narrow s-channel Breit-Wigner
/// peaks via the exact tangent substitution u = u_res + w_u tan(theta).
fn gondolo_gelmini_thermal_avg<F>(
    x: f64,
    m_dm: f64,
    use_resonance: bool,
    u_res: f64,
    w_u: f64,
    n_panels: usize,
    eval_sv_cm: F,
) -> f64
where
    F: Fn(f64) -> f64,
{
    const GL6_X: [f64; 6] = [
        -0.932_469_514_203_152_1,
        -0.661_209_386_466_264_5,
        -0.238_619_186_083_196_9,
        0.238_619_186_083_196_9,
        0.661_209_386_466_264_5,
        0.932_469_514_203_152_1,
    ];
    const GL6_W: [f64; 6] = [
        0.171_324_492_379_170_4,
        0.360_761_573_048_138_6,
        0.467_913_934_572_691_0,
        0.467_913_934_572_691_0,
        0.360_761_573_048_138_6,
        0.171_324_492_379_170_4,
    ];

    let delta_max = 45.0_f64;
    let t_max = delta_max.sqrt();
    let u_max = delta_max + (delta_max * delta_max) / (4.0 * x);
    let k2_x = exp_x_bessel_k2(x);
    let pref = 2.0 / (x.sqrt() * k2_x * k2_x);

    let u_to_t = |u: f64| -> f64 {
        ((2.0 * u) / ((1.0 + u / x).sqrt() + 1.0)).sqrt()
    };

    let int_t_gl6 = |t_lo: f64, t_hi: f64, panels: usize| -> f64 {
        if t_hi <= t_lo {
            return 0.0;
        }
        let dt = (t_hi - t_lo) / (panels as f64);
        let mut sum = 0.0_f64;
        for p in 0..panels {
            let mid = t_lo + (p as f64 + 0.5) * dt;
            let half = 0.5 * dt;
            for k in 0..6 {
                let t = mid + half * GL6_X[k];
                let t2 = t * t;
                let one_plus = 1.0 + t2 / (2.0 * x);
                let sqrt_fac = (1.0 + t2 / (4.0 * x)).sqrt();
                let s = 4.0 * m_dm * m_dm * one_plus * one_plus;
                let y = 2.0 * x + t2;
                let kern = 2.0
                    * t2
                    * one_plus
                    * one_plus
                    * one_plus
                    * sqrt_fac
                    * (-t2).exp()
                    * exp_z_bessel_k1(y);
                sum += half * GL6_W[k] * kern * eval_sv_cm(s);
            }
        }
        sum
    };

    let int_bw_gl6 = |u_lo: f64, u_hi: f64, panels: usize| -> f64 {
        if u_hi <= u_lo {
            return 0.0;
        }
        let th_lo = ((u_lo - u_res) / w_u).atan();
        let th_hi = ((u_hi - u_res) / w_u).atan();
        let dth = (th_hi - th_lo) / (panels as f64);
        let mut sum = 0.0_f64;
        for p in 0..panels {
            let mid = th_lo + (p as f64 + 0.5) * dth;
            let half = 0.5 * dth;
            for k in 0..6 {
                let th = mid + half * GL6_X[k];
                let tan_th = th.tan();
                let u = u_res + w_u * tan_th;
                if u <= 0.0 {
                    continue;
                }
                let jac = w_u * (1.0 + tan_th * tan_th);
                let one_plus_u = 1.0 + u / x;
                let rt = one_plus_u.sqrt();
                let delta = (2.0 * u) / (rt + 1.0);
                if delta > 700.0 {
                    continue;
                }
                let s = 4.0 * m_dm * m_dm * one_plus_u;
                let y = 2.0 * x * rt;
                let kern = one_plus_u * u.sqrt() * (-delta).exp() * exp_z_bessel_k1(y);
                sum += half * GL6_W[k] * kern * eval_sv_cm(s) * jac;
            }
        }
        sum
    };

    let hw = (12.0 * w_u).min(3.5);
    let num = if use_resonance && w_u > 0.0 && u_res > 0.0 && u_res - hw < u_max {
        let u_a = (u_res - hw).max(0.15 * u_res).min(u_max);
        let u_b = (u_res + hw).min(u_max);
        if u_a < u_b {
            let p_side = ((2 * n_panels) / 3).max(8);
            let mut acc = int_t_gl6(0.0, u_to_t(u_a), p_side);
            acc += int_bw_gl6(u_a, u_b, n_panels);
            if u_b < u_max {
                acc += int_t_gl6(u_to_t(u_b), t_max, p_side);
            }
            acc
        } else {
            int_t_gl6(0.0, t_max, n_panels)
        }
    } else {
        int_t_gl6(0.0, t_max, n_panels)
    };
    pref * num
}

/// Exact relativistic Gondolo-Gelmini (1991) thermal average <sigma v_Mol>(x) for axial or vector
/// s-channel Z' dark-matter annihilation with Breit-Wigner tangent resolution across narrow peaks.
fn thermal_avg_sigma_v(
    m_dm: f64,
    x: f64,
    portal_kind: DmPortalKind,
    couplings: DmCouplings,
    lam_gev: f64,
    n_fl: f64,
    use_mediator: bool,
    n_panels: usize,
) -> f64 {
    let is_vec = portal_kind.is_vector();
    let gamma = if use_mediator {
        zprime_width_and_br(lam_gev, m_dm, n_fl, couplings, is_vec).0
    } else {
        0.0
    };
    let u_res = x * ((lam_gev * lam_gev) / (4.0 * m_dm * m_dm) - 1.0);
    let w_u = x * (lam_gev * gamma) / (4.0 * m_dm * m_dm);
    gondolo_gelmini_thermal_avg(x, m_dm, use_mediator, u_res, w_u, n_panels, |s| {
        if is_vec {
            sigma_v_rel_vector_with_gamma(m_dm, s, couplings, lam_gev, gamma, use_mediator)
        } else {
            sigma_v_rel_axial_with_gamma(m_dm, s, couplings, lam_gev, gamma, use_mediator)
        }
    })
}

#[derive(Clone, Copy, Debug)]
struct BoltzmannOutcome {
    omega_dm_h2: f64,
    omega_ratio_to_b: f64,
    y_inf_single: f64,
    x_freeze: f64,
    sigma_v_xf_cm3_s: f64,
}

/// Stiff-safe Lee-Weinberg / Griest-Seckel variable-step implicit BDF2 Boltzmann freeze-out ODE
/// integrated in log-yield W(x) = ln Y(x) on a dense piecewise x-grid (uniform on [2, 60] across
/// freeze-out, log-spaced on [60, 600]) with log-linear interpolation of ln <sigma v>(ln x).
fn solve_boltzmann_ode(
    m_dm: f64,
    n_fl: f64,
    portal_kind: DmPortalKind,
    couplings: DmCouplings,
    lam_gev: f64,
    delta_m_kev: f64,
    use_mediator: bool,
    n_steps: usize,
) -> BoltzmannOutcome {
    let g_star = 106.75_f64;
    let g_star_s = 106.75_f64;
    let pref_ode = (PI / 45.0).sqrt() * (g_star_s / g_star.sqrt()) * M_PL_GEV * m_dm;
    let delta_frac = (delta_m_kev.max(0.0) * 1e-6) / m_dm;

    let gs_weights = |x: f64| -> (f64, f64) {
        let r2 = if delta_frac > 0.0 {
            (1.0 + delta_frac).powf(1.5) * (-x * delta_frac).exp()
        } else {
            1.0
        };
        match portal_kind {
            DmPortalKind::AxialDiagonal => {
                if (n_fl - 1.0).abs() < 1e-9 && delta_frac > 0.0 {
                    let g_eff = 2.0 * (1.0 + r2);
                    let co_fac = (1.0 + r2 * r2) / ((1.0 + r2) * (1.0 + r2));
                    (g_eff, co_fac)
                } else {
                    (4.0 * n_fl, 1.0 / (2.0 * n_fl))
                }
            }
            DmPortalKind::AxialOffDiagDoublet => {
                let g_eff = 4.0 * (1.0 + r2);
                let co_fac = r2 / ((1.0 + r2) * (1.0 + r2));
                (g_eff, co_fac)
            }
            DmPortalKind::VectorPseudoDirac => {
                let g_eff = 2.0 * (1.0 + r2);
                let co_fac = (2.0 * r2) / ((1.0 + r2) * (1.0 + r2));
                (g_eff, co_fac)
            }
        }
    };

    let w_tot_eq_fn = |x: f64| -> f64 {
        let (g_eff, _) = gs_weights(x);
        let pref = (45.0 / (4.0 * PI * PI * PI * PI))
            * (g_eff / g_star_s)
            * x
            * x
            * exp_x_bessel_k2(x);
        pref.ln() - x
    };

    let u_min = 2.0_f64.ln();
    let u_max = 600.0_f64.ln();
    const N_SV_TAB: usize = 128;
    let du_tab = (u_max - u_min) / ((N_SV_TAB - 1) as f64);
    let mut sv_tab = [0.0_f64; N_SV_TAB];
    let mut ln_sv_tab = [f64::NEG_INFINITY; N_SV_TAB];
    for i in 0..N_SV_TAB {
        let x_i = (u_min + (i as f64) * du_tab).exp();
        let sv = thermal_avg_sigma_v(
            m_dm,
            x_i,
            portal_kind,
            couplings,
            lam_gev,
            n_fl,
            use_mediator,
            12,
        );
        sv_tab[i] = sv;
        if sv > 0.0 {
            ln_sv_tab[i] = sv.ln();
        }
    }
    let eval_sv = |x: f64| -> f64 {
        let u = x.ln();
        let t = ((u - u_min) / du_tab).clamp(0.0, (N_SV_TAB - 1) as f64);
        let idx = (t.floor() as usize).min(N_SV_TAB - 2);
        let f = t - (idx as f64);
        if sv_tab[idx] > 0.0 && sv_tab[idx + 1] > 0.0 {
            (ln_sv_tab[idx] + f * (ln_sv_tab[idx + 1] - ln_sv_tab[idx])).exp()
        } else {
            sv_tab[idx] + f * (sv_tab[idx + 1] - sv_tab[idx])
        }
    };

    // Piecewise x-grid: 80% uniform steps on x in [2, 60] across freeze-out, 20% log-spaced on [60, 600]
    let n_lin = ((4 * n_steps) / 5).max(40);
    let n_log = n_steps.saturating_sub(n_lin).max(10);
    let mut xs = Vec::with_capacity(n_lin + n_log + 1);
    for i in 0..=n_lin {
        xs.push(2.0 + 58.0 * (i as f64) / (n_lin as f64));
    }
    let log_span = (600.0_f64 / 60.0_f64).ln();
    for j in 1..=n_log {
        xs.push(60.0 * (log_span * (j as f64) / (n_log as f64)).exp());
    }

    let mut w_prev = w_tot_eq_fn(2.0);
    let mut w_cur = w_prev;
    let mut h_prev = xs[1] - xs[0];
    let mut x_freeze = 25.0_f64;
    let mut froze = false;
    let mut sv_xf = 0.0_f64;
    let ln_freeze_thresh = 2.5_f64.ln();

    for step in 1..xs.len() {
        let x = xs[step];
        let h = x - xs[step - 1];
        let sv_pair = eval_sv(x);
        let (_, co_fac) = gs_weights(x);
        let k_coeff = h * pref_ode * (co_fac * sv_pair) / (x * x);
        let w_eq = w_tot_eq_fn(x);

        let (a0, rhs) = if step >= 2 {
            let rho = h / h_prev;
            let alpha0 = (1.0 + 2.0 * rho) / (1.0 + rho);
            let alpha1 = 1.0 + rho;
            let alpha2 = (rho * rho) / (1.0 + rho);
            (alpha0, alpha1 * w_cur - alpha2 * w_prev)
        } else {
            (1.0, w_cur)
        };

        // Solve F(w) = a0 * w - rhs + k_coeff * (e^w - e^{2 w_eq - w}) = 0.
        // Root is strictly bracketed in [min(w_eq, rhs/a0), max(w_eq, rhs/a0)] with F'(w) > a0 > 0.
        let w_b = rhs / a0;
        let w_a = w_eq;
        let mut w_lo = w_a.min(w_b);
        let mut w_hi = w_a.max(w_b);

        let w_next = if (w_b - w_a).abs() < 1e-15 {
            w_a
        } else {
            let ka = 2.0 * k_coeff * w_a.exp();
            let mut w = if ka > 1e-100 && w_b > w_a {
                let arg = (rhs - a0 * w_a) / ka;
                if arg < 1e100 {
                    (w_a + arg.asinh()).clamp(w_lo, w_hi)
                } else {
                    w_b
                }
            } else {
                w_b
            };
            for _ in 0..40 {
                let ew = w.exp();
                let d = 2.0 * (w_a - w);
                let (diff, sum) = if d < 40.0 {
                    let em1 = d.exp_m1();
                    (-ew * em1, ew * (2.0 + em1))
                } else {
                    let e2 = (2.0 * w_a - w).exp();
                    (ew - e2, ew + e2)
                };
                let fv = a0 * w - rhs + k_coeff * diff;
                if fv.abs() < 1e-13 * (1.0 + rhs.abs()) {
                    break;
                }
                if fv > 0.0 {
                    w_hi = w;
                } else {
                    w_lo = w;
                }
                let dfv = a0 + k_coeff * sum;
                let mut wn = w - fv / dfv;
                if !(wn > w_lo && wn < w_hi) {
                    wn = 0.5 * (w_lo + w_hi);
                }
                if (wn - w).abs() < 1e-13 * (1.0 + w.abs()) {
                    w = wn;
                    break;
                }
                w = wn;
            }
            w
        };

        if !froze && (w_next - w_eq) > ln_freeze_thresh {
            x_freeze = x;
            sv_xf = sv_pair;
            froze = true;
        }

        w_prev = w_cur;
        w_cur = w_next;
        h_prev = h;
    }

    let y_cur = w_cur.exp();
    let omega_dm_h2 = S0_OVER_RHOC_H2_GEV_INV * m_dm * y_cur;
    let sv_cm3_s = sv_xf * GEV_M2_TO_CM2 * (C_KM_S * 1e5);

    BoltzmannOutcome {
        omega_dm_h2,
        omega_ratio_to_b: omega_dm_h2 / PLANCK_OMEGA_B_H2,
        y_inf_single: y_cur / (2.0 * n_fl),
        x_freeze,
        sigma_v_xf_cm3_s: sv_cm3_s,
    }
}

fn log_interp_table(x: f64, pts: &[(f64, f64)]) -> f64 {
    if x <= pts[0].0 {
        return pts[0].1;
    }
    let last = pts[pts.len() - 1];
    if x >= last.0 {
        let prev = pts[pts.len() - 2];
        let slope = (last.1.ln() - prev.1.ln()) / (last.0.ln() - prev.0.ln());
        return (last.1.ln() + slope * (x.ln() - last.0.ln())).exp();
    }
    for i in 0..(pts.len() - 1) {
        if x == pts[i].0 {
            return pts[i].1;
        }
        if x == pts[i + 1].0 {
            return pts[i + 1].1;
        }
        if x > pts[i].0 && x < pts[i + 1].0 {
            let t = (x.ln() - pts[i].0.ln()) / (pts[i + 1].0.ln() - pts[i].0.ln());
            return (pts[i].1.ln() + t * (pts[i + 1].1.ln() - pts[i].1.ln())).exp();
        }
    }
    last.1
}

/// Published LZ 2024 (arXiv:2410.17036, 4.2 tonne-yr) 90% CL SD neutron limit (cm^2).
fn lz2024_sd_neutron_limit_cm2(m_dm: f64) -> f64 {
    const PTS: [(f64, f64); 8] = [
        (30.0, 4.3e-43),
        (46.0, 3.7e-43),
        (50.0, 3.8e-43),
        (100.0, 4.7e-43),
        (265.0, 9.2e-43),
        (1000.0, 3.1e-42),
        (3000.0, 9.1e-42),
        (5000.0, 1.5e-41),
    ];
    if m_dm >= PTS[PTS.len() - 1].0 {
        let last = PTS[PTS.len() - 1];
        return last.1 * (m_dm / last.0);
    }
    log_interp_table(m_dm, &PTS)
}

/// Published LZ 2024 (arXiv:2410.17036) 90% CL SI nucleon limit (cm^2).
fn lz2024_si_nucleon_limit_cm2(m_dm: f64) -> f64 {
    const PTS: [(f64, f64); 6] = [
        (40.0, 2.2e-48),
        (100.0, 4.2e-48),
        (265.0, 1.1e-47),
        (500.0, 2.0e-47),
        (1000.0, 4.0e-47),
        (2000.0, 8.0e-47),
    ];
    if m_dm >= PTS[PTS.len() - 1].0 {
        let last = PTS[PTS.len() - 1];
        return last.1 * (m_dm / last.0);
    }
    log_interp_table(m_dm, &PTS)
}

#[derive(Clone, Copy, Debug)]
struct LhcRun2Check {
    gamma_zprime_gev: f64,
    gamma_over_m_zprime: f64,
    lhc_dijet_gq_max: f64,
    lhc_dilepton_safe: bool,
    lhc_dijet_safe: bool,
    lhc_monojet_safe: bool,
    narrow_width_safe: bool,
    lhc_all_safe: bool,
}

fn eval_lhc_run2_constraints(
    m_med: f64,
    m_dm: f64,
    n_fl: f64,
    couplings: DmCouplings,
    is_vector: bool,
    use_mediator: bool,
) -> LhcRun2Check {
    if !use_mediator {
        let c_q = couplings.c_quark().max(1e-12);
        let eft_kin_valid = 2.0 * m_dm < 0.5 * m_med;
        let lhc_dilepton_safe = if couplings.g_l <= 0.0 || couplings.g_q <= 0.0 {
            true
        } else {
            (4.0 * PI / (couplings.g_q * couplings.g_l)).sqrt() * m_med >= 25_000.0
        };
        let lhc_dijet_safe = if couplings.g_q <= 0.0 {
            true
        } else {
            (4.0 * PI / (couplings.g_q * couplings.g_q)).sqrt() * m_med >= 16_000.0
        };
        let m_star_min = if m_dm < 500.0 { 2_200.0 } else { 1_500.0 };
        let lhc_monojet_safe = (m_med / c_q.sqrt()) >= m_star_min;
        let lhc_all_safe = eft_kin_valid && lhc_dilepton_safe && lhc_dijet_safe && lhc_monojet_safe;
        return LhcRun2Check {
            gamma_zprime_gev: 0.0,
            gamma_over_m_zprime: 0.0,
            lhc_dijet_gq_max: 0.0,
            lhc_dilepton_safe,
            lhc_dijet_safe,
            lhc_monojet_safe,
            narrow_width_safe: eft_kin_valid,
            lhc_all_safe,
        };
    }

    let (gamma, br_ee_mumu, br_inv) = zprime_width_and_br(m_med, m_dm, n_fl, couplings, is_vector);
    let gamma_over_m = gamma / m_med;
    let narrow_width_safe = gamma_over_m < 0.15;

    const DIJET_GQ_MAX: [(f64, f64); 10] = [
        (800.0, 0.070),
        (1000.0, 0.080),
        (1500.0, 0.110),
        (2000.0, 0.140),
        (2500.0, 0.175),
        (3000.0, 0.210),
        (3500.0, 0.245),
        (4000.0, 0.340),
        (4500.0, 0.450),
        (5500.0, 0.700),
    ];
    let gq_max = log_interp_table(m_med, &DIJET_GQ_MAX);
    let lhc_dijet_safe = couplings.g_q <= gq_max;

    const DILEP_GEFF_MAX: [(f64, f64); 8] = [
        (1000.0, 0.015),
        (2000.0, 0.035),
        (3000.0, 0.080),
        (4000.0, 0.160),
        (5100.0, 0.350),
        (5500.0, 0.500),
        (6000.0, 0.720),
        (7000.0, 1.200),
    ];
    let lhc_dilepton_safe = if couplings.g_l <= 0.0 {
        true
    } else {
        let g_dilep_eff = couplings.g_q * (br_ee_mumu / 0.062).sqrt();
        let geff_max = log_interp_table(m_med, &DILEP_GEFF_MAX);
        let dem_ok = !(couplings.g_l >= 0.35 && couplings.g_q >= 0.35 && m_med < 5100.0);
        g_dilep_eff <= geff_max && dem_ok
    };

    const MONO_KAPPA_MAX: [(f64, f64); 6] = [
        (1000.0, 0.12),
        (1500.0, 0.35),
        (2100.0, 1.00),
        (2500.0, 2.20),
        (3500.0, 10.0),
        (5000.0, 50.0),
    ];
    let lhc_monojet_safe = if 2.0 * m_dm >= m_med {
        m_med >= 1000.0 && couplings.g_q <= 0.30
    } else {
        let kappa_mono = (couplings.g_q / 0.25).powi(2) * (br_inv / 0.45);
        let kappa_max = log_interp_table(m_med, &MONO_KAPPA_MAX);
        kappa_mono <= kappa_max
    };

    let lhc_all_safe = lhc_dilepton_safe && lhc_dijet_safe && lhc_monojet_safe && narrow_width_safe;
    LhcRun2Check {
        gamma_zprime_gev: gamma,
        gamma_over_m_zprime: gamma_over_m,
        lhc_dijet_gq_max: gq_max,
        lhc_dilepton_safe,
        lhc_dijet_safe,
        lhc_monojet_safe,
        narrow_width_safe,
        lhc_all_safe,
    }
}

fn eval_sigma_sd_cm2(m_dm: f64, c_a: f64, lam_gev: f64) -> f64 {
    let sum_delta_q = 0.84 - 0.43 - 0.04;
    let mu_n = (M_NEUTRON_GEV * m_dm) / (M_NEUTRON_GEV + m_dm);
    let fac = c_a / (lam_gev * lam_gev);
    (3.0 / PI) * mu_n * mu_n * fac * fac * sum_delta_q * sum_delta_q * GEV_M2_TO_CM2
}

fn eval_sigma_si_1loop_cm2(m_dm: f64, c_a: f64, lam_gev: f64) -> (f64, f64) {
    let y_top = 2.0_f64.sqrt() * M_TOP_GEV / V_HIGGS_GEV;
    let c_v_top = ((3.0 * y_top * y_top) / (8.0 * PI * PI)) * c_a * (lam_gev / M_Z_GEV).ln();
    let f_nuc_xe = (54.0 * 0.0376 - 77.0 * 0.5) / 131.0;
    let mu_n = (M_NEUTRON_GEV * m_dm) / (M_NEUTRON_GEV + m_dm);
    let fac = (c_v_top * f_nuc_xe) / (lam_gev * lam_gev);
    let sigma_vec = (1.0 / PI) * mu_n * mu_n * fac * fac * GEV_M2_TO_CM2;
    (1e-6 * sigma_vec, sigma_vec)
}

fn eval_sigma_si_vector_cm2(m_dm: f64, c_v: f64, lam_gev: f64) -> (f64, f64) {
    let mu_n = (M_NEUTRON_GEV * m_dm) / (M_NEUTRON_GEV + m_dm);
    let f_n_tree = (3.0 * c_v) / (lam_gev * lam_gev);
    let sigma_tree = (1.0 / PI) * mu_n * mu_n * f_n_tree * f_n_tree * GEV_M2_TO_CM2;
    let f_n_box = (c_v * c_v * M_NEUTRON_GEV * m_dm) / (16.0 * PI * PI * lam_gev.powi(4));
    let sigma_box = (1.0 / PI) * mu_n * mu_n * f_n_box * f_n_box * GEV_M2_TO_CM2;
    (sigma_tree, sigma_box)
}

/// Standard Halo Model (v_0 = 220, v_E = 232, v_esc = 544 km/s) inelastic Xe-131 recoil kinematics
/// over E_R in [3, 300] keV using a flat Xe-131 nuclear form factor F^2(q) = 1.
/// The kinematic zero-recoil cutoff (delta_m > dm_crit => eta = 0) is form-factor independent, while
/// partial inelastic suppression factors eta in (0, 1) are conservative upper bounds relative to
/// Helm or chiral-EFT high-q nuclear form-factor suppression.
fn inelastic_kinematics_xe131(m_dm: f64, delta_m_kev: f64) -> (f64, f64, f64) {
    let m_xe = 131.0 * 0.931494;
    let mu_xe = (m_dm * m_xe) / (m_dm + m_xe);
    let v_0 = 220.0 / C_KM_S;
    let v_e = 232.0 / C_KM_S;
    let v_esc = 544.0 / C_KM_S;
    let v_max = v_esc + v_e;
    let dm_crit_kev = 0.5 * mu_xe * v_max * v_max * 1e6;

    let v_min_star = if delta_m_kev <= 0.0 {
        0.0
    } else {
        (2.0 * (delta_m_kev * 1e-6) / mu_xe).sqrt()
    };
    let v_min_star_km_s = v_min_star * C_KM_S;

    if delta_m_kev <= 0.0 {
        return (dm_crit_kev, 0.0, 1.0);
    }
    if v_min_star >= v_max {
        return (dm_crit_kev, v_min_star_km_s, 0.0);
    }

    let eval_g = |vmin: f64| -> f64 {
        if vmin >= v_max {
            return 0.0;
        }
        let n_v = 120usize;
        let dv = v_esc / (n_v as f64);
        let mut num = 0.0_f64;
        let mut norm = 0.0_f64;
        for i in 0..n_v {
            let vg = (i as f64 + 0.5) * dv;
            let f_g = vg * vg * (-(vg / v_0).powi(2)).exp();
            norm += f_g * dv;
            let v_lo = (vg - v_e).abs();
            let v_hi = vg + v_e;
            if v_hi > vmin {
                let a = vmin.max(v_lo);
                let avg_inv_v = (v_hi - a) / (2.0 * vg * v_e);
                num += f_g * avg_inv_v * dv;
            }
        }
        num / norm.max(1e-30)
    };

    let n_er = 96usize;
    let er_lo = 3.0_f64;
    let er_hi = 300.0_f64;
    let der = (er_hi - er_lo) / (n_er as f64);
    let mut rate_inel = 0.0_f64;
    let mut rate_el = 0.0_f64;
    for i in 0..n_er {
        let er_kev = er_lo + (i as f64 + 0.5) * der;
        let er_gev = er_kev * 1e-6;
        let v_el = (m_xe * er_gev / (2.0 * mu_xe * mu_xe)).sqrt();
        let v_in =
            (1.0 / (2.0 * m_xe * er_gev).sqrt()) * (m_xe * er_gev / mu_xe + delta_m_kev * 1e-6);
        rate_el += eval_g(v_el) * der;
        rate_inel += eval_g(v_in) * der;
    }
    let eta = (rate_inel / rate_el.max(1e-30)).clamp(0.0, 1.0);
    (dm_crit_kev, v_min_star_km_s, eta)
}

fn bullet_self_interaction_cm2_g(m_dm: f64, g_chi: f64, lam_gev: f64) -> f64 {
    let sigma_gev_m2 = (g_chi.powi(4) / (4.0 * PI)) * (m_dm * m_dm) / lam_gev.powi(4);
    (sigma_gev_m2 * GEV_M2_TO_CM2) / (m_dm * GEV_TO_GRAM)
}

#[derive(Clone, Debug)]
struct DmBenchmark {
    label: &'static str,
    multiplet: &'static str,
    portal_kind: &'static str,
    m_dm_gev: f64,
    n_fl: f64,
    c_a: f64,
    g_chi: f64,
    g_q: f64,
    g_l: f64,
    m_med_gev: f64,
    delta_m_kev: f64,
    use_s_channel_mediator: bool,
    inelastic_suppressed: bool,
    omega_dm_h2: f64,
    omega_ratio_to_b: f64,
    y_inf_single: f64,
    x_freeze: f64,
    sigma_v_xf_cm3_s: f64,
    sigma_sd_elastic_cm2: f64,
    sigma_sd_eff_cm2: f64,
    lz2024_sd_limit_cm2: f64,
    lz2024_sd_ratio: f64,
    sigma_si_eff_cm2: f64,
    sigma_si_vec_scale_cm2: f64,
    lz2024_si_limit_cm2: f64,
    lz2024_si_ratio: f64,
    dm_crit_xe131_kev: f64,
    v_min_star_km_s: f64,
    inelastic_eta: f64,
    bullet_sigma_over_m_cm2_g: f64,
    lhc: LhcRun2Check,
    lz2024_safe: bool,
    bullet_safe: bool,
    collider_and_dm_viable: bool,
    in_xlzd_reach: bool,
}

fn build_dm_benchmark(
    label: &'static str,
    multiplet: &'static str,
    m_dm_gev: f64,
    n_fl: f64,
    portal_kind: DmPortalKind,
    couplings: DmCouplings,
    m_med_gev: f64,
    delta_m_kev: f64,
    use_mediator: bool,
    ode_steps: usize,
) -> DmBenchmark {
    let fo = solve_boltzmann_ode(
        m_dm_gev,
        n_fl,
        portal_kind,
        couplings,
        m_med_gev,
        delta_m_kev,
        use_mediator,
        ode_steps,
    );
    let c_quark = couplings.c_quark();
    let (dm_crit, v_min_star, eta_kin) = inelastic_kinematics_xe131(m_dm_gev, delta_m_kev);
    let inelastic_suppressed = delta_m_kev > 0.0 && portal_kind.allows_inelastic_suppression(n_fl);
    let eta_eff = if inelastic_suppressed { eta_kin } else { 1.0 };

    let lz_sd = lz2024_sd_neutron_limit_cm2(m_dm_gev);
    let lz_si = lz2024_si_nucleon_limit_cm2(m_dm_gev);

    let (sigma_sd_el, sigma_sd_eff, si_eff, si_vec_scale) = if portal_kind.is_vector() {
        let (si_tree, si_box) = eval_sigma_si_vector_cm2(m_dm_gev, c_quark, m_med_gev);
        (0.0, 0.0, si_tree * eta_eff + si_box, si_tree)
    } else {
        let sd_el = eval_sigma_sd_cm2(m_dm_gev, c_quark, m_med_gev);
        let (si_v2, si_vec) = eval_sigma_si_1loop_cm2(m_dm_gev, c_quark, m_med_gev);
        (sd_el, sd_el * eta_eff, si_v2 * eta_eff, si_vec)
    };

    let ratio_sd = sigma_sd_eff / lz_sd;
    let ratio_si = si_eff / lz_si;
    let bullet = bullet_self_interaction_cm2_g(m_dm_gev, couplings.g_chi, m_med_gev);
    let lhc = eval_lhc_run2_constraints(
        m_med_gev,
        m_dm_gev,
        n_fl,
        couplings,
        portal_kind.is_vector(),
        use_mediator,
    );
    let lz_safe = sigma_sd_eff < lz_sd && si_eff < lz_si;
    let bullet_safe = bullet < 0.1;
    let viable = lz_safe && lhc.lhc_all_safe && bullet_safe;
    let in_xlzd = viable && (ratio_sd >= 0.05 || ratio_si >= 0.05);

    DmBenchmark {
        label,
        multiplet,
        portal_kind: portal_kind.as_str(),
        m_dm_gev,
        n_fl,
        c_a: c_quark,
        g_chi: couplings.g_chi,
        g_q: couplings.g_q,
        g_l: couplings.g_l,
        m_med_gev,
        delta_m_kev,
        use_s_channel_mediator: use_mediator,
        inelastic_suppressed,
        omega_dm_h2: fo.omega_dm_h2,
        omega_ratio_to_b: fo.omega_ratio_to_b,
        y_inf_single: fo.y_inf_single,
        x_freeze: fo.x_freeze,
        sigma_v_xf_cm3_s: fo.sigma_v_xf_cm3_s,
        sigma_sd_elastic_cm2: sigma_sd_el,
        sigma_sd_eff_cm2: sigma_sd_eff,
        lz2024_sd_limit_cm2: lz_sd,
        lz2024_sd_ratio: ratio_sd,
        sigma_si_eff_cm2: si_eff,
        sigma_si_vec_scale_cm2: si_vec_scale,
        lz2024_si_limit_cm2: lz_si,
        lz2024_si_ratio: ratio_si,
        dm_crit_xe131_kev: dm_crit,
        v_min_star_km_s: v_min_star,
        inelastic_eta: eta_eff,
        bullet_sigma_over_m_cm2_g: bullet,
        lhc,
        lz2024_safe: lz_safe,
        bullet_safe,
        collider_and_dm_viable: viable,
        in_xlzd_reach: in_xlzd,
    }
}

fn solve_mass_for_relic_ode(
    m_lo: f64,
    m_hi: f64,
    n_fl: f64,
    portal_kind: DmPortalKind,
    couplings: DmCouplings,
    m_med_gev: f64,
    delta_m_kev: f64,
    use_mediator: bool,
    ode_steps: usize,
) -> f64 {
    let mut lo = m_lo;
    let mut hi = m_hi;
    let f_lo = solve_boltzmann_ode(
        lo,
        n_fl,
        portal_kind,
        couplings,
        m_med_gev,
        delta_m_kev,
        use_mediator,
        ode_steps,
    )
    .omega_dm_h2
        - PLANCK_OMEGA_C_H2;
    let f_hi = solve_boltzmann_ode(
        hi,
        n_fl,
        portal_kind,
        couplings,
        m_med_gev,
        delta_m_kev,
        use_mediator,
        ode_steps,
    )
    .omega_dm_h2
        - PLANCK_OMEGA_C_H2;
    assert!(
        f_lo * f_hi <= 0.0,
        "Relic bisection bracket [{}, {}] did not bracket 0.1200 (f_lo={}, f_hi={})",
        lo,
        hi,
        f_lo,
        f_hi
    );
    for _ in 0..32 {
        let mid = 0.5 * (lo + hi);
        let f_mid = solve_boltzmann_ode(
            mid,
            n_fl,
            portal_kind,
            couplings,
            m_med_gev,
            delta_m_kev,
            use_mediator,
            ode_steps,
        )
        .omega_dm_h2
            - PLANCK_OMEGA_C_H2;
        if (f_lo > 0.0 && f_mid > 0.0) || (f_lo < 0.0 && f_mid < 0.0) {
            lo = mid;
        } else {
            hi = mid;
        }
    }
    0.5 * (lo + hi)
}

#[derive(Clone, Debug)]
struct DmSpectrumGridStats {
    total_grid_points: usize,
    singlet_1w_points: usize,
    doublet_2w_points: usize,
    planck_band_points: usize,
    lz2024_safe_planck_points: usize,
    lhc_and_lz2024_safe_planck_points: usize,
    inelastic_zero_recoil_points: usize,
    xlzd_discoverable_points: usize,
    max_bullet_sigma_over_m_cm2_g: f64,
}

fn scan_dm_multiplet_spectrum(is_full: bool, num_threads: usize) -> DmSpectrumGridStats {
    let m_ratios: Vec<f64> = if is_full {
        (0..24).map(|i| 0.39 + (i as f64) * 0.0044).collect()
    } else {
        (0..10).map(|i| 0.415 + (i as f64) * 0.008).collect()
    };
    let m_meds: Vec<f64> = if is_full {
        vec![1500.0, 2000.0, 2500.0, 3000.0, 3500.0, 4000.0, 4500.0, 5000.0]
    } else {
        vec![1600.0, 2500.0, 3500.0, 4500.0]
    };
    let splits_kev: Vec<f64> = if is_full {
        vec![0.0, 175.0, 350.0, 500.0]
    } else {
        vec![0.0, 175.0, 500.0]
    };
    let ode_steps = if is_full { 800 } else { 400 };

    // Each task: (is_doublet, m_dm, m_med, dm_kev)
    let mut tasks: Vec<(bool, f64, f64, f64)> = Vec::new();
    for &is_doublet in &[false, true] {
        for &r in &m_ratios {
            for &m_med in &m_meds {
                let m_dm = r * m_med;
                for &dm in &splits_kev {
                    tasks.push((is_doublet, m_dm, m_med, dm));
                }
            }
        }
    }
    let total = tasks.len();
    let threads = num_threads.max(1).min(total);
    let chunk = (total + threads - 1) / threads;

    let mut partials: Vec<(usize, usize, usize, usize, usize, usize, usize, f64)> =
        vec![(0, 0, 0, 0, 0, 0, 0, 0.0); threads];
    thread::scope(|s| {
        for (tid, slot) in partials.iter_mut().enumerate() {
            let start = tid * chunk;
            let end = (start + chunk).min(total);
            if start >= end {
                continue;
            }
            let slice = &tasks[start..end];
            s.spawn(move || {
                let mut n_1w = 0usize;
                let mut n_2w = 0usize;
                let mut n_planck = 0usize;
                let mut n_lz = 0usize;
                let mut n_all = 0usize;
                let mut n_zero = 0usize;
                let mut n_xlzd = 0usize;
                let mut max_bul = 0.0_f64;

                for &(is_doublet, m_dm, m_med, dm) in slice {
                    let (n_fl, portal, coup) = if is_doublet {
                        n_2w += 1;
                        (
                            2.0,
                            DmPortalKind::AxialOffDiagDoublet,
                            DmCouplings::leptophobic(1.65, 0.105),
                        )
                    } else {
                        n_1w += 1;
                        (
                            1.0,
                            DmPortalKind::VectorPseudoDirac,
                            DmCouplings::leptophobic(1.10, 0.105),
                        )
                    };
                    let fo = solve_boltzmann_ode(m_dm, n_fl, portal, coup, m_med, dm, true, ode_steps);
                    let (_, _, eta_kin) = inelastic_kinematics_xe131(m_dm, dm);
                    let eta_eff = if dm > 0.0 && portal.allows_inelastic_suppression(n_fl) {
                        eta_kin
                    } else {
                        1.0
                    };
                    let c_q = coup.c_quark();
                    let (sig_sd, sig_si) = if portal.is_vector() {
                        let (si_t, si_b) = eval_sigma_si_vector_cm2(m_dm, c_q, m_med);
                        (0.0, si_t * eta_eff + si_b)
                    } else {
                        let sd = eval_sigma_sd_cm2(m_dm, c_q, m_med) * eta_eff;
                        let (si_v2, _) = eval_sigma_si_1loop_cm2(m_dm, c_q, m_med);
                        (sd, si_v2 * eta_eff)
                    };
                    let lz_sd = lz2024_sd_neutron_limit_cm2(m_dm);
                    let lz_si = lz2024_si_nucleon_limit_cm2(m_dm);
                    let bul = bullet_self_interaction_cm2_g(m_dm, coup.g_chi, m_med);
                    let lhc =
                        eval_lhc_run2_constraints(m_med, m_dm, n_fl, coup, portal.is_vector(), true);
                    if bul > max_bul {
                        max_bul = bul;
                    }
                    if eta_eff == 0.0 {
                        n_zero += 1;
                    }
                    if (fo.omega_dm_h2 - PLANCK_OMEGA_C_H2).abs() <= 0.042 {
                        n_planck += 1;
                        if sig_sd < lz_sd && sig_si < lz_si {
                            n_lz += 1;
                            if lhc.lhc_all_safe && bul < 0.1 {
                                n_all += 1;
                                if sig_sd >= 0.05 * lz_sd || sig_si >= 0.05 * lz_si {
                                    n_xlzd += 1;
                                }
                            }
                        }
                    }
                }
                *slot = (n_1w, n_2w, n_planck, n_lz, n_all, n_zero, n_xlzd, max_bul);
            });
        }
    });

    let mut singlet_1w_points = 0;
    let mut doublet_2w_points = 0;
    let mut planck_band_points = 0;
    let mut lz2024_safe_planck_points = 0;
    let mut lhc_and_lz2024_safe_planck_points = 0;
    let mut inelastic_zero_recoil_points = 0;
    let mut xlzd_discoverable_points = 0;
    let mut max_bul = 0.0_f64;
    for (s1, d2, p, lz, all, z, xl, b) in partials {
        singlet_1w_points += s1;
        doublet_2w_points += d2;
        planck_band_points += p;
        lz2024_safe_planck_points += lz;
        lhc_and_lz2024_safe_planck_points += all;
        inelastic_zero_recoil_points += z;
        xlzd_discoverable_points += xl;
        if b > max_bul {
            max_bul = b;
        }
    }

    DmSpectrumGridStats {
        total_grid_points: total,
        singlet_1w_points,
        doublet_2w_points,
        planck_band_points,
        lz2024_safe_planck_points,
        lhc_and_lz2024_safe_planck_points,
        inelastic_zero_recoil_points,
        xlzd_discoverable_points,
        max_bullet_sigma_over_m_cm2_g: max_bul,
    }
}

// =================================================================================================
// PART 4: COSMIC ENTROPY BUDGET TRAJECTORY (10^12 -> 10^88 -> 10^122) & UNIMODULAR Lambda_int
// =================================================================================================

#[derive(Clone, Debug)]
struct EntropyEpoch {
    epoch: &'static str,
    scale_factor_a: f64,
    temperature_gev: f64,
    hubble_gev: f64,
    horizon_entropy_sh: f64,
    log10_horizon_entropy: f64,
    instantaneous_hubble_rad_entropy: f64,
    log10_instantaneous_hubble_rad_entropy: f64,
    present_comoving_patch_rad_entropy: f64,
    log10_present_comoving_patch_rad_entropy: f64,
    bekenstein_saturation_err: f64,
}

fn h_km_s_mpc_to_gev(h_km_s_mpc: f64) -> f64 {
    // H (s^-1) = H (km/s/Mpc) * 1e5 (cm/km) / MPC_TO_CM, then * hbar (GeV s)
    let hbar_gev_s = 6.582_119_569e-25_f64;
    (h_km_s_mpc * 1.0e5 / MPC_TO_CM) * hbar_gev_s
}

fn horizon_entropy_sh(h_gev: f64) -> (f64, f64) {
    let sh = PI * (M_PL_GEV / h_gev).powi(2);
    // Exact Bekenstein bound at Hubble sphere: R = 1/H, E = M_Pl^2 / (2 H) => 2 pi R E = pi M_Pl^2 / H^2
    let sb = 2.0 * PI * (1.0 / h_gev) * (M_PL_GEV * M_PL_GEV / (2.0 * h_gev));
    let rel_err = (sb - sh).abs() / sh;
    (sh, rel_err)
}

fn build_cosmic_entropy_trajectory(h_inf_gev: f64) -> (Vec<EntropyEpoch>, f64, f64) {
    let h0_gev = h_km_s_mpc_to_gev(PLANCK_H0_KM_S_MPC);
    let h_ds_gev = h0_gev * PLANCK_OMEGA_LAMBDA.sqrt();
    let t_cmb0_gev = 2.7255 * 8.617_333_262e-14_f64; // 2.34865e-13 GeV
    let g_star_s0 = 3.909_f64; // photons + 3 neutrinos today
    let s0_gev3 = (2.0 * PI * PI / 45.0) * g_star_s0 * t_cmb0_gev.powi(3);
    // Comoving Hubble volume today (4 pi / 3) (1 / H_0)^3
    let v_h0_gev_m3 = (4.0 * PI / 3.0) / h0_gev.powi(3);
    let s_rad_comoving_patch = s0_gev3 * v_h0_gev_m3; // ~ 3.14e88

    let h_rad_of_t = |t_gev: f64, g_star: f64| -> f64 {
        (PI * PI * g_star / 90.0).sqrt() * t_gev * t_gev / M_PL_RED_GEV
    };
    let s_th_hubble = |t_gev: f64, g_star_s: f64, h_gev: f64| -> f64 {
        let s_dens = (2.0 * PI * PI / 45.0) * g_star_s * t_gev.powi(3);
        s_dens * (4.0 * PI / 3.0) / h_gev.powi(3)
    };
    let s_comoving_at = |t_gev: f64, g_star_s: f64, a_val: f64| -> f64 {
        let s_dens = (2.0 * PI * PI / 45.0) * g_star_s * t_gev.powi(3);
        s_dens * a_val.powi(3) * v_h0_gev_m3
    };

    let t_rh_gev = 1.0e12_f64;
    let h_rh_gev = h_rad_of_t(t_rh_gev, 106.75);
    let t_ew_gev = 160.0_f64;
    let h_ew_gev = h_rad_of_t(t_ew_gev, 106.75);
    let t_bbn_gev = 1.0e-3_f64;
    let h_bbn_gev = h_rad_of_t(t_bbn_gev, 10.75);

    let z_cmb = 1089.92_f64;
    let a_cmb = 1.0 / (1.0 + z_cmb);
    let t_cmb_gev = t_cmb0_gev * (1.0 + z_cmb);
    let h_ratio_0 = PLANCK_H0_KM_S_MPC / 100.0;
    let om_r0 = omega_r_h2() / (h_ratio_0 * h_ratio_0);
    let e_cmb = (PLANCK_OMEGA_M * (1.0 + z_cmb).powi(3)
        + om_r0 * (1.0 + z_cmb).powi(4)
        + PLANCK_OMEGA_LAMBDA)
        .sqrt();
    let h_cmb_gev = h0_gev * e_cmb;

    // Scale factors matched via entropy conservation g_*s a^3 T^3 = const
    let a_of_t = |t_gev: f64, g_s: f64| -> f64 {
        (g_star_s0 / g_s).cbrt() * (t_cmb0_gev / t_gev)
    };
    let a_rh = a_of_t(t_rh_gev, 106.75);
    let a_ew = a_of_t(t_ew_gev, 106.75);
    let a_bbn = a_of_t(t_bbn_gev, 10.75);
    let a_inf = a_rh * (-55.0_f64).exp(); // 55 e-folds prior to reheating

    // Report BOTH instantaneous Hubble-sphere radiation entropy and present-comoving-patch
    // radiation entropy explicitly across all 7 epochs (eliminating any mid-table volume switch).
    let raw_epochs: [(&'static str, f64, f64, f64, f64, f64); 7] = [
        ("inflation_starobinsky_n55", a_inf, 0.0, h_inf_gev, 0.0, 0.0),
        (
            "reheating_1e12_gev",
            a_rh,
            t_rh_gev,
            h_rh_gev,
            s_th_hubble(t_rh_gev, 106.75, h_rh_gev),
            s_comoving_at(t_rh_gev, 106.75, a_rh),
        ),
        (
            "electroweak_160_gev",
            a_ew,
            t_ew_gev,
            h_ew_gev,
            s_th_hubble(t_ew_gev, 106.75, h_ew_gev),
            s_comoving_at(t_ew_gev, 106.75, a_ew),
        ),
        (
            "bbn_1_mev",
            a_bbn,
            t_bbn_gev,
            h_bbn_gev,
            s_th_hubble(t_bbn_gev, 10.75, h_bbn_gev),
            s_comoving_at(t_bbn_gev, 10.75, a_bbn),
        ),
        (
            "cmb_recombination_z1090",
            a_cmb,
            t_cmb_gev,
            h_cmb_gev,
            s_th_hubble(t_cmb_gev, g_star_s0, h_cmb_gev),
            s_comoving_at(t_cmb_gev, g_star_s0, a_cmb),
        ),
        (
            "present_epoch_z0",
            1.0,
            t_cmb0_gev,
            h0_gev,
            s_th_hubble(t_cmb0_gev, g_star_s0, h0_gev),
            s_rad_comoving_patch,
        ),
        (
            "future_de_sitter_horizon",
            1.0e10,
            0.0,
            h_ds_gev,
            0.0,
            s_rad_comoving_patch,
        ),
    ];

    let mut epochs = Vec::with_capacity(7);
    for (name, a_val, t_val, h_val, s_inst, s_comov) in raw_epochs {
        let (sh, bek_err) = horizon_entropy_sh(h_val);
        epochs.push(EntropyEpoch {
            epoch: name,
            scale_factor_a: a_val,
            temperature_gev: t_val,
            hubble_gev: h_val,
            horizon_entropy_sh: sh,
            log10_horizon_entropy: sh.log10(),
            instantaneous_hubble_rad_entropy: s_inst,
            log10_instantaneous_hubble_rad_entropy: if s_inst > 0.0 { s_inst.log10() } else { 0.0 },
            present_comoving_patch_rad_entropy: s_comov,
            log10_present_comoving_patch_rad_entropy: if s_comov > 0.0 {
                s_comov.log10()
            } else {
                0.0
            },
            bekenstein_saturation_err: bek_err,
        });
    }

    // Verify exact 4x4 covariant unimodular trace-free invariance U_g(T + V_vac g) = U_g(T)
    // across FLRW metrics g = diag(-1, a^2, a^2, a^2) and vacuum shifts V_vac.
    let mut unimod_max_err = 0.0_f64;
    let mut non_unimod_min_shift = f64::INFINITY;
    let a_tests = [1.0e-3_f64, 0.25, 1.0, 4.0];
    let v_shifts = [1.0e-2_f64, 1.0, 1.0e4, 1.0e12];
    for &a in &a_tests {
        let g = [-1.0, a * a, a * a, a * a];
        let g_inv = [-1.0, 1.0 / (a * a), 1.0 / (a * a), 1.0 / (a * a)];
        // Covariant FLRW stress-energy T_{mu nu} = diag(rho, p a^2, p a^2, p a^2)
        let rho = 0.3153_f64;
        let p = 0.045_f64;
        let t_diag = [rho, p * a * a, p * a * a, p * a * a];
        let eval_ug = |t: [f64; 4]| -> [f64; 4] {
            let tr = g_inv[0] * t[0] + g_inv[1] * t[1] + g_inv[2] * t[2] + g_inv[3] * t[3];
            [
                t[0] - 0.25 * tr * g[0],
                t[1] - 0.25 * tr * g[1],
                t[2] - 0.25 * tr * g[2],
                t[3] - 0.25 * tr * g[3],
            ]
        };
        let u_base = eval_ug(t_diag);
        for &v_vac in &v_shifts {
            // Test in normalized units (rho, p ~ O(1)) to isolate exact cancellation vs rounding
            let t_shift = [
                t_diag[0] + v_vac * g[0],
                t_diag[1] + v_vac * g[1],
                t_diag[2] + v_vac * g[2],
                t_diag[3] + v_vac * g[3],
            ];
            let u_shift = eval_ug(t_shift);
            let mut diff_sq = 0.0_f64;
            let mut scale_sq = 0.0_f64;
            for mu in 0..4 {
                diff_sq += (u_shift[mu] - u_base[mu]).powi(2);
                scale_sq += (v_vac * g[mu]).powi(2);
            }
            let rel = diff_sq.sqrt() / scale_sq.sqrt().max(1.0);
            if rel > unimod_max_err {
                unimod_max_err = rel;
            }
            // Non-unimodular GR trace shifts by 4 * v_vac
            let tr_shift = (g_inv[0] * t_shift[0]
                + g_inv[1] * t_shift[1]
                + g_inv[2] * t_shift[2]
                + g_inv[3] * t_shift[3])
                - (g_inv[0] * t_diag[0]
                    + g_inv[1] * t_diag[1]
                    + g_inv[2] * t_diag[2]
                    + g_inv[3] * t_diag[3]);
            non_unimod_min_shift = non_unimod_min_shift.min((tr_shift / v_vac).abs());
        }
    }

    (epochs, unimod_max_err, non_unimod_min_shift)
}

// =================================================================================================
// JSON WRITERS & CLI
// =================================================================================================

fn push_inflation_point_json(buf: &mut String, indent: &str, p: &InflationPoint) {
    buf.push_str(&format!("{}\"model\": \"{}\",\n", indent, json_escape(p.model)));
    buf.push_str(&format!("{}\"alpha_s\": {},\n", indent, fmt_f(p.alpha_s, 6)));
    buf.push_str(&format!("{}\"n_efolds\": {},\n", indent, fmt_f(p.n_efolds, 2)));
    buf.push_str(&format!("{}\"phi_star_mpl\": {},\n", indent, fmt_f(p.phi_star_mpl, 6)));
    buf.push_str(&format!("{}\"phi_end_mpl\": {},\n", indent, fmt_f(p.phi_end_mpl, 6)));
    buf.push_str(&format!("{}\"eps_v_exact\": {},\n", indent, fmt_e(p.eps_v_exact, 6)));
    buf.push_str(&format!("{}\"eta_v_exact\": {},\n", indent, fmt_e(p.eta_v_exact, 6)));
    buf.push_str(&format!("{}\"ns_sr_exact\": {},\n", indent, fmt_f(p.ns_sr_exact, 6)));
    buf.push_str(&format!("{}\"r_sr_exact\": {},\n", indent, fmt_f(p.r_sr_exact, 6)));
    buf.push_str(&format!("{}\"alpha_s_sr_exact\": {},\n", indent, fmt_f(p.alpha_s_sr_exact, 7)));
    buf.push_str(&format!("{}\"ns_lead\": {},\n", indent, fmt_f(p.ns_lead, 6)));
    buf.push_str(&format!("{}\"r_lead\": {},\n", indent, fmt_f(p.r_lead, 6)));
    buf.push_str(&format!("{}\"eps_h_ode\": {},\n", indent, fmt_e(p.eps_h_ode, 6)));
    buf.push_str(&format!("{}\"eta_h_ode\": {},\n", indent, fmt_e(p.eta_h_ode, 6)));
    buf.push_str(&format!("{}\"ns_ode\": {},\n", indent, fmt_f(p.ns_ode, 6)));
    buf.push_str(&format!("{}\"r_ode\": {},\n", indent, fmt_f(p.r_ode, 6)));
    buf.push_str(&format!("{}\"alpha_s_ode\": {},\n", indent, fmt_f(p.alpha_s_ode, 7)));
    buf.push_str(&format!("{}\"a_s_matched\": {},\n", indent, fmt_e(p.a_s_matched, 6)));
    buf.push_str(&format!("{}\"h_star_gev\": {},\n", indent, fmt_e(p.h_star_gev, 6)));
    buf.push_str(&format!("{}\"v0_quarter_gev\": {},\n", indent, fmt_e(p.v0_quarter_gev, 6)));
    buf.push_str(&format!("{}\"m_inflaton_gev\": {},\n", indent, fmt_e(p.m_inflaton_gev, 6)));
    buf.push_str(&format!("{}\"kg_continuity_err\": {},\n", indent, fmt_e(p.kg_continuity_err, 6)));
    buf.push_str(&format!(
        "{}\"planck_ns_sigma_offset\": {},\n",
        indent,
        fmt_f(p.planck_ns_sigma_offset, 4)
    ));
    buf.push_str(&format!("{}\"bk18_pass\": {},\n", indent, p.bk18_pass));
    buf.push_str(&format!("{}\"litebird_snr\": {},\n", indent, fmt_f(p.litebird_snr, 4)));
    buf.push_str(&format!("{}\"cmbs4_snr\": {}\n", indent, fmt_f(p.cmbs4_snr, 4)));
}

fn push_cmb_fisher_json(buf: &mut String, indent: &str, r: &CmbFisherResult) {
    buf.push_str(&format!("{}\"experiment\": \"{}\",\n", indent, json_escape(r.experiment)));
    buf.push_str(&format!("{}\"l_min\": {},\n", indent, r.l_min));
    buf.push_str(&format!("{}\"l_max\": {},\n", indent, r.l_max));
    buf.push_str(&format!("{}\"n_modes_full_sky\": {},\n", indent, r.n_modes_full_sky));
    buf.push_str(&format!("{}\"f_sky\": {},\n", indent, fmt_f(r.f_sky, 2)));
    buf.push_str(&format!("{}\"sigma_t_uk_arcmin\": {},\n", indent, fmt_f(r.sigma_t_uk_arcmin, 2)));
    buf.push_str(&format!("{}\"theta_fwhm_arcmin\": {},\n", indent, fmt_f(r.theta_fwhm_arcmin, 2)));
    buf.push_str(&format!("{}\"pol_fac\": {},\n", indent, fmt_f(r.pol_fac, 2)));
    buf.push_str(&format!(
        "{}\"effective_fisher_trace_osc\": {},\n",
        indent,
        fmt_e(r.effective_fisher_trace_osc, 6)
    ));
    buf.push_str(&format!("{}\"sigma_a_cos\": {},\n", indent, fmt_f(r.sigma_a_cos, 6)));
    buf.push_str(&format!("{}\"sigma_a_sin\": {},\n", indent, fmt_f(r.sigma_a_sin, 6)));
    buf.push_str(&format!("{}\"a_log_1sigma_rms\": {},\n", indent, fmt_f(r.a_log_1sigma_rms, 6)));
    buf.push_str(&format!(
        "{}\"a_log_95cl_rayleigh_upper\": {},\n",
        indent,
        fmt_f(r.a_log_95cl_rayleigh_upper, 6)
    ));
    buf.push_str(&format!(
        "{}\"phase_profile_1sigma_min\": {},\n",
        indent,
        fmt_f(r.phase_profile_1sigma_min, 6)
    ));
    buf.push_str(&format!(
        "{}\"phase_profile_1sigma_max\": {},\n",
        indent,
        fmt_f(r.phase_profile_1sigma_max, 6)
    ));
    buf.push_str(&format!(
        "{}\"phase_profile_95cl_min\": {},\n",
        indent,
        fmt_f(r.phase_profile_95cl_min, 6)
    ));
    buf.push_str(&format!(
        "{}\"phase_profile_95cl_max\": {},\n",
        indent,
        fmt_f(r.phase_profile_95cl_max, 6)
    ));
    buf.push_str(&format!(
        "{}\"phase_marginalized_95cl_upper\": {},\n",
        indent,
        fmt_f(r.phase_marginalized_95cl_upper, 6)
    ));
    buf.push_str(&format!("{}\"null_control_a_hat\": {},\n", indent, fmt_e(r.null_control_a_hat, 6)));
    buf.push_str(&format!(
        "{}\"null_control_delta_chi2\": {},\n",
        indent,
        fmt_e(r.null_control_delta_chi2, 6)
    ));
    buf.push_str(&format!(
        "{}\"running_bias_control_alpha_s\": {},\n",
        indent,
        fmt_e(r.running_bias_control_alpha_s, 6)
    ));
    buf.push_str(&format!(
        "{}\"running_bias_control_a_hat\": {},\n",
        indent,
        fmt_f(r.running_bias_control_a_hat, 6)
    ));
    buf.push_str(&format!(
        "{}\"running_bias_control_delta_chi2\": {},\n",
        indent,
        fmt_f(r.running_bias_control_delta_chi2, 6)
    ));
    buf.push_str(&format!("{}\"injected_a_true\": {},\n", indent, fmt_f(r.injected_a_true, 6)));
    buf.push_str(&format!("{}\"injected_phi_true\": {},\n", indent, fmt_f(r.injected_phi_true, 6)));
    buf.push_str(&format!("{}\"injected_a_hat\": {},\n", indent, fmt_f(r.injected_a_hat, 6)));
    buf.push_str(&format!("{}\"injected_phi_hat\": {},\n", indent, fmt_f(r.injected_phi_hat, 6)));
    buf.push_str(&format!("{}\"injected_delta_chi2\": {},\n", indent, fmt_f(r.injected_delta_chi2, 4)));
    buf.push_str(&format!("{}\"fisher_4x4_inv_err\": {}\n", indent, fmt_e(r.fisher_4x4_inv_err, 6)));
}

fn push_dm_benchmark_json(buf: &mut String, indent: &str, b: &DmBenchmark) {
    buf.push_str(&format!("{}\"label\": \"{}\",\n", indent, json_escape(b.label)));
    buf.push_str(&format!("{}\"multiplet\": \"{}\",\n", indent, json_escape(b.multiplet)));
    buf.push_str(&format!("{}\"portal_kind\": \"{}\",\n", indent, json_escape(b.portal_kind)));
    buf.push_str(&format!("{}\"m_dm_gev\": {},\n", indent, fmt_f(b.m_dm_gev, 4)));
    buf.push_str(&format!("{}\"n_fl\": {},\n", indent, fmt_f(b.n_fl, 1)));
    buf.push_str(&format!("{}\"c_a\": {},\n", indent, fmt_f(b.c_a, 6)));
    buf.push_str(&format!("{}\"g_chi\": {},\n", indent, fmt_f(b.g_chi, 6)));
    buf.push_str(&format!("{}\"g_q\": {},\n", indent, fmt_f(b.g_q, 6)));
    buf.push_str(&format!("{}\"g_l\": {},\n", indent, fmt_f(b.g_l, 6)));
    buf.push_str(&format!("{}\"m_med_gev\": {},\n", indent, fmt_f(b.m_med_gev, 4)));
    buf.push_str(&format!("{}\"delta_m_kev\": {},\n", indent, fmt_f(b.delta_m_kev, 2)));
    buf.push_str(&format!(
        "{}\"use_s_channel_mediator\": {},\n",
        indent, b.use_s_channel_mediator
    ));
    buf.push_str(&format!("{}\"inelastic_suppressed\": {},\n", indent, b.inelastic_suppressed));
    buf.push_str(&format!("{}\"omega_dm_h2\": {},\n", indent, fmt_f(b.omega_dm_h2, 6)));
    buf.push_str(&format!("{}\"omega_ratio_to_b\": {},\n", indent, fmt_f(b.omega_ratio_to_b, 4)));
    buf.push_str(&format!("{}\"y_inf_single\": {},\n", indent, fmt_e(b.y_inf_single, 6)));
    buf.push_str(&format!("{}\"x_freeze\": {},\n", indent, fmt_f(b.x_freeze, 4)));
    buf.push_str(&format!("{}\"sigma_v_xf_cm3_s\": {},\n", indent, fmt_e(b.sigma_v_xf_cm3_s, 6)));
    buf.push_str(&format!(
        "{}\"sigma_sd_elastic_cm2\": {},\n",
        indent,
        fmt_e(b.sigma_sd_elastic_cm2, 6)
    ));
    buf.push_str(&format!("{}\"sigma_sd_eff_cm2\": {},\n", indent, fmt_e(b.sigma_sd_eff_cm2, 6)));
    buf.push_str(&format!(
        "{}\"lz2024_sd_limit_cm2\": {},\n",
        indent,
        fmt_e(b.lz2024_sd_limit_cm2, 6)
    ));
    buf.push_str(&format!("{}\"lz2024_sd_ratio\": {},\n", indent, fmt_e(b.lz2024_sd_ratio, 6)));
    buf.push_str(&format!("{}\"sigma_si_eff_cm2\": {},\n", indent, fmt_e(b.sigma_si_eff_cm2, 6)));
    buf.push_str(&format!(
        "{}\"sigma_si_vec_scale_cm2\": {},\n",
        indent,
        fmt_e(b.sigma_si_vec_scale_cm2, 6)
    ));
    buf.push_str(&format!(
        "{}\"lz2024_si_limit_cm2\": {},\n",
        indent,
        fmt_e(b.lz2024_si_limit_cm2, 6)
    ));
    buf.push_str(&format!("{}\"lz2024_si_ratio\": {},\n", indent, fmt_e(b.lz2024_si_ratio, 6)));
    buf.push_str(&format!("{}\"dm_crit_xe131_kev\": {},\n", indent, fmt_f(b.dm_crit_xe131_kev, 4)));
    buf.push_str(&format!("{}\"v_min_star_km_s\": {},\n", indent, fmt_f(b.v_min_star_km_s, 4)));
    buf.push_str(&format!("{}\"inelastic_eta\": {},\n", indent, fmt_e(b.inelastic_eta, 6)));
    buf.push_str(&format!(
        "{}\"bullet_sigma_over_m_cm2_g\": {},\n",
        indent,
        fmt_e(b.bullet_sigma_over_m_cm2_g, 6)
    ));
    buf.push_str(&format!(
        "{}\"gamma_zprime_gev\": {},\n",
        indent,
        fmt_f(b.lhc.gamma_zprime_gev, 4)
    ));
    buf.push_str(&format!(
        "{}\"gamma_over_m_zprime\": {},\n",
        indent,
        fmt_f(b.lhc.gamma_over_m_zprime, 6)
    ));
    buf.push_str(&format!(
        "{}\"lhc_dijet_gq_max\": {},\n",
        indent,
        fmt_f(b.lhc.lhc_dijet_gq_max, 4)
    ));
    buf.push_str(&format!("{}\"lhc_dilepton_safe\": {},\n", indent, b.lhc.lhc_dilepton_safe));
    buf.push_str(&format!("{}\"lhc_dijet_safe\": {},\n", indent, b.lhc.lhc_dijet_safe));
    buf.push_str(&format!("{}\"lhc_monojet_safe\": {},\n", indent, b.lhc.lhc_monojet_safe));
    buf.push_str(&format!("{}\"narrow_width_safe\": {},\n", indent, b.lhc.narrow_width_safe));
    buf.push_str(&format!("{}\"lhc_all_safe\": {},\n", indent, b.lhc.lhc_all_safe));
    buf.push_str(&format!("{}\"lz2024_safe\": {},\n", indent, b.lz2024_safe));
    buf.push_str(&format!("{}\"bullet_safe\": {},\n", indent, b.bullet_safe));
    buf.push_str(&format!("{}\"collider_and_dm_viable\": {},\n", indent, b.collider_and_dm_viable));
    buf.push_str(&format!("{}\"in_xlzd_reach\": {}\n", indent, b.in_xlzd_reach));
}

fn parse_args() -> (String, Option<String>, usize) {
    let args: Vec<String> = env::args().skip(1).collect();
    let mut mode: Option<String> = None;
    let mut out_path: Option<String> = None;
    let mut threads: Option<usize> = None;
    let mut i = 0;
    while i < args.len() {
        match args[i].as_str() {
            "--mode" => {
                if i + 1 >= args.len() {
                    eprintln!("error: --mode requires 'smoke' or 'full'");
                    process::exit(1);
                }
                mode = Some(args[i + 1].clone());
                i += 2;
            }
            "--out" => {
                if i + 1 >= args.len() {
                    eprintln!("error: --out requires a file path");
                    process::exit(1);
                }
                out_path = Some(args[i + 1].clone());
                i += 2;
            }
            "--threads" => {
                if i + 1 >= args.len() {
                    eprintln!("error: --threads requires a positive integer");
                    process::exit(1);
                }
                let parsed: usize = args[i + 1].parse().unwrap_or_else(|_| {
                    eprintln!("error: invalid --threads value");
                    process::exit(1);
                });
                threads = Some(parsed.max(1));
                i += 2;
            }
            other => {
                eprintln!("error: unrecognized argument '{}'", other);
                process::exit(1);
            }
        }
    }
    let mode = mode.unwrap_or_else(|| "smoke".to_string());
    if mode != "smoke" && mode != "full" {
        eprintln!("error: --mode must be 'smoke' or 'full', got '{}'", mode);
        process::exit(1);
    }
    let default_threads = thread::available_parallelism()
        .map(|n| n.get())
        .unwrap_or(4);
    (mode, out_path, threads.unwrap_or(default_threads))
}

fn main() {
    let (mode, out_path, threads) = parse_args();
    let is_full = mode == "full";
    let total_t0 = Instant::now();

    // ---------------------------------------------------------------------------------------------
    // PART 1: PHENOMENOLOGICAL STAROBINSKY / EXPONENTIAL-PLATEAU INFLATION (KLEIN-GORDON ODE)
    // ---------------------------------------------------------------------------------------------
    let inf_t0 = Instant::now();
    let ode_dn = if is_full { 0.005 } else { 0.01 };
    let n_efolds_grid: Vec<f64> = if is_full {
        (50..=60).map(|n| n as f64).collect()
    } else {
        vec![50.0, 52.5, 55.0, 57.5, 60.0]
    };

    // Canonical Starobinsky exponential-plateau sweep across N_e in [50, 60]
    let starobinsky_sweep: Vec<InflationPoint> = n_efolds_grid
        .iter()
        .map(|&ne| {
            solve_inflation_point(
                "plateau_starobinsky_alpha1",
                InflationPotential::Plateau { alpha_s: 1.0 },
                ne,
                ode_dn,
            )
        })
        .collect();

    // Alpha-slope family scan at N_e = 55 (alpha_s = 0.8, 1.0, sqrt(3/2) [beta=1], 1.5, 2.0)
    let alpha_family_vals = [0.8_f64, 1.0, 1.5_f64.sqrt(), 1.5, 2.0];
    let alpha_family_n55: Vec<InflationPoint> = alpha_family_vals
        .iter()
        .map(|&al| {
            solve_inflation_point(
                "plateau_cusp_family_n55",
                InflationPotential::Plateau { alpha_s: al },
                55.0,
                ode_dn,
            )
        })
        .collect();

    // Exact RK4 step-halving convergence self-test at N_e = 55, alpha_s = 1
    let p_n55_coarse = solve_inflation_point(
        "conv_coarse",
        InflationPotential::Plateau { alpha_s: 1.0 },
        55.0,
        0.02,
    );
    let p_n55_fine = solve_inflation_point(
        "conv_fine",
        InflationPotential::Plateau { alpha_s: 1.0 },
        55.0,
        0.005,
    );
    let inf_ode_step_conv_err = (p_n55_coarse.ns_ode - p_n55_fine.ns_ode)
        .abs()
        .max((p_n55_coarse.r_ode - p_n55_fine.r_ode).abs());

    // Falsified negative control: chaotic quadratic inflation V(phi) = (1/2) m^2 phi^2 at N_e = 55
    let chaotic_negctrl_n55 = solve_inflation_point(
        "negctrl_chaotic_quadratic_m2phi2_n55_bk18_excluded",
        InflationPotential::ChaoticQuadratic,
        55.0,
        ode_dn,
    );
    let inf_ms = inf_t0.elapsed().as_secs_f64() * 1000.0;

    // ---------------------------------------------------------------------------------------------
    // PART 2: STEINBERG omega_log CMB MULTIPOLE FISHER FORECAST (PLANCK vs CMB-S4 + NULL CONTROL)
    // ---------------------------------------------------------------------------------------------
    let cmb_t0 = Instant::now();
    let (lambda_3434, steinberg_res) = solve_steinberg_lambda();
    let ln_lambda_3434 = lambda_3434.ln();
    let omega_log_3434 = (2.0 * PI) / ln_lambda_3434;
    let chi_star_mpc = compute_chi_star_mpc();
    let n_phases = if is_full { 72 } else { 24 };

    let planck_spec = CmbExperimentSpec {
        name: "Planck_2018_TT_EE_l2_2500",
        l_min: 2,
        l_max: 2500,
        f_sky: 0.70,
        sigma_t_uk_arcmin: 30.0,
        theta_fwhm_arcmin: 5.0,
        pol_fac: 1.35,
    };
    let cmbs4_spec = CmbExperimentSpec {
        name: "CMB_S4_TT_EE_l2_4000",
        l_min: 2,
        l_max: 4000,
        f_sky: 0.40,
        sigma_t_uk_arcmin: 1.0,
        theta_fwhm_arcmin: 1.4,
        pol_fac: 2.00,
    };
    let cvl_spec = CmbExperimentSpec {
        name: "Cosmic_Variance_Limit_l2_4000",
        l_min: 2,
        l_max: 4000,
        f_sky: 1.00,
        sigma_t_uk_arcmin: 0.0,
        theta_fwhm_arcmin: 0.0,
        pol_fac: 2.00,
    };

    let fisher_planck = run_cmb_fisher_forecast(&planck_spec, omega_log_3434, chi_star_mpc, n_phases);
    let fisher_cmbs4 = run_cmb_fisher_forecast(&cmbs4_spec, omega_log_3434, chi_star_mpc, n_phases);
    let fisher_cvl = run_cmb_fisher_forecast(&cvl_spec, omega_log_3434, chi_star_mpc, n_phases);

    let omega_scan_vals = if is_full {
        vec![1.0, 1.5, omega_log_3434, 3.0, 5.0, 10.0, 20.0]
    } else {
        vec![1.5, omega_log_3434, 5.0, 15.0]
    };
    let mut omega_scan_results: Vec<(f64, f64, f64)> = vec![(0.0, 0.0, 0.0); omega_scan_vals.len()];
    thread::scope(|s| {
        for (idx, slot) in omega_scan_results.iter_mut().enumerate() {
            let om = omega_scan_vals[idx];
            let p_spec = planck_spec.clone();
            let s4_spec = cmbs4_spec.clone();
            s.spawn(move || {
                let fp = run_cmb_fisher_forecast(&p_spec, om, chi_star_mpc, 12);
                let fs = run_cmb_fisher_forecast(&s4_spec, om, chi_star_mpc, 12);
                *slot = (om, fp.a_log_95cl_rayleigh_upper, fs.a_log_95cl_rayleigh_upper);
            });
        }
    });
    let cmb_ms = cmb_t0.elapsed().as_secs_f64() * 1000.0;

    // ---------------------------------------------------------------------------------------------
    // PART 3: Z_3^{DM} x 2T_R DARK-MATTER MULTIPLET SPECTRUM, BOLTZMANN ODE, LHC, LZ-2024, XLZD
    // ---------------------------------------------------------------------------------------------
    let dm_t0 = Instant::now();
    let ode_steps = if is_full { 1450 } else { 600 };
    let lambda_ir_gev = PI * ln_lambda_3434 * M_PL_RED_GEV / N_13_EXACT; // 884.88 GeV

    // Self-check 1: Exact Proca longitudinal axial s-wave pole cancellation at s = 4 m_DM^2 = M_Z'^2
    let proca_pole_err = sigma_v_rel_axial(
        800.0,
        4.0 * 800.0 * 800.0,
        DmCouplings::leptophobic(1.2, 0.14),
        1600.0,
        2.0,
        true,
    )
    .abs();

    // Self-check 2: Boltzmann log-yield W = ln Y BDF2 step-halving convergence (n_base vs 2 * n_base)
    let conv_n_base = if is_full { 800 } else { 600 };
    let fo_coarse = solve_boltzmann_ode(
        700.0,
        2.0,
        DmPortalKind::AxialOffDiagDoublet,
        DmCouplings::leptophobic(1.5, 0.10),
        1600.0,
        500.0,
        true,
        conv_n_base,
    );
    let fo_fine = solve_boltzmann_ode(
        700.0,
        2.0,
        DmPortalKind::AxialOffDiagDoublet,
        DmCouplings::leptophobic(1.5, 0.10),
        1600.0,
        500.0,
        true,
        2 * conv_n_base,
    );
    let boltzmann_step_conv_err =
        (fo_coarse.omega_dm_h2 - fo_fine.omega_dm_h2).abs() / fo_fine.omega_dm_h2;

    // Self-check 3: Narrow s-channel Z' resonance thermal-average quadrature convergence
    let sv_q12 = thermal_avg_sigma_v(
        700.0,
        25.0,
        DmPortalKind::AxialOffDiagDoublet,
        DmCouplings::leptophobic(1.5, 0.10),
        1600.0,
        2.0,
        true,
        12,
    );
    let sv_q48 = thermal_avg_sigma_v(
        700.0,
        25.0,
        DmPortalKind::AxialOffDiagDoublet,
        DmCouplings::leptophobic(1.5, 0.10),
        1600.0,
        2.0,
        true,
        48,
    );
    let thermal_quad_conv_err = (sv_q12 - sv_q48).abs() / sv_q48;

    // Viable 1_omega singlet + 2_omega doublet benchmarks solved to exact Planck Omega_DM h^2 = 0.1200
    let coup_1w_vec_2200 = DmCouplings::leptophobic(1.00, 0.11);
    let m_1w_vec_2200 = solve_mass_for_relic_ode(
        400.0,
        1095.0,
        1.0,
        DmPortalKind::VectorPseudoDirac,
        coup_1w_vec_2200,
        2200.0,
        450.0,
        true,
        ode_steps,
    );
    let bm_1w_vec_2200 = build_dm_benchmark(
        "1w_singlet_vector_inelastic_Zprime_2200GeV_450keV_zero_recoil",
        "1_omega_singlet",
        m_1w_vec_2200,
        1.0,
        DmPortalKind::VectorPseudoDirac,
        coup_1w_vec_2200,
        2200.0,
        450.0,
        true,
        ode_steps,
    );

    let coup_1w_vec_3000 = DmCouplings::leptophobic(1.20, 0.15);
    let m_1w_vec_3000 = solve_mass_for_relic_ode(
        600.0,
        1495.0,
        1.0,
        DmPortalKind::VectorPseudoDirac,
        coup_1w_vec_3000,
        3000.0,
        500.0,
        true,
        ode_steps,
    );
    let bm_1w_vec_3000 = build_dm_benchmark(
        "1w_singlet_vector_inelastic_Zprime_3000GeV_500keV_zero_recoil",
        "1_omega_singlet",
        m_1w_vec_3000,
        1.0,
        DmPortalKind::VectorPseudoDirac,
        coup_1w_vec_3000,
        3000.0,
        500.0,
        true,
        ode_steps,
    );

    let coup_1w_ax_1550 = DmCouplings::leptophobic(2.00, 0.105);
    let m_1w_ax_1550 = solve_mass_for_relic_ode(
        350.0,
        770.0,
        1.0,
        DmPortalKind::AxialDiagonal,
        coup_1w_ax_1550,
        1550.0,
        0.0,
        true,
        ode_steps,
    );
    let bm_1w_ax_1550 = build_dm_benchmark(
        "1w_singlet_axial_leptophobic_Zprime_1550GeV_XLZD",
        "1_omega_singlet",
        m_1w_ax_1550,
        1.0,
        DmPortalKind::AxialDiagonal,
        coup_1w_ax_1550,
        1550.0,
        0.0,
        true,
        ode_steps,
    );

    let coup_2w_1550 = DmCouplings::leptophobic(2.40, 0.105);
    let m_2w_1550 = solve_mass_for_relic_ode(
        420.0,
        770.0,
        2.0,
        DmPortalKind::AxialOffDiagDoublet,
        coup_2w_1550,
        1550.0,
        40.0,
        true,
        ode_steps,
    );
    let bm_2w_1550 = build_dm_benchmark(
        "2w_doublet_tau1_inelastic_Zprime_1550GeV_40keV_XLZD",
        "2_omega_doublet",
        m_2w_1550,
        2.0,
        DmPortalKind::AxialOffDiagDoublet,
        coup_2w_1550,
        1550.0,
        40.0,
        true,
        ode_steps,
    );

    let coup_2w_1600 = DmCouplings::leptophobic(1.50, 0.10);
    let m_2w_1600 = solve_mass_for_relic_ode(
        450.0,
        795.0,
        2.0,
        DmPortalKind::AxialOffDiagDoublet,
        coup_2w_1600,
        1600.0,
        500.0,
        true,
        ode_steps,
    );
    let bm_2w_1600 = build_dm_benchmark(
        "2w_doublet_tau1_inelastic_Zprime_1600GeV_500keV_zero_recoil",
        "2_omega_doublet",
        m_2w_1600,
        2.0,
        DmPortalKind::AxialOffDiagDoublet,
        coup_2w_1600,
        1600.0,
        500.0,
        true,
        ode_steps,
    );

    let coup_2w_1450 = DmCouplings::leptophobic(1.65, 0.10);
    let m_2w_1450 = solve_mass_for_relic_ode(
        450.0,
        720.0,
        2.0,
        DmPortalKind::AxialDiagonal,
        coup_2w_1450,
        1450.0,
        0.0,
        true,
        ode_steps,
    );
    let bm_2w_1450 = build_dm_benchmark(
        "2w_doublet_elastic_leptophobic_Zprime_1450GeV_XLZD",
        "2_omega_doublet",
        m_2w_1450,
        2.0,
        DmPortalKind::AxialDiagonal,
        coup_2w_1450,
        1450.0,
        0.0,
        true,
        ode_steps,
    );

    let coup_2w_2500 = DmCouplings::leptophobic(1.20, 0.14);
    let m_2w_2500 = solve_mass_for_relic_ode(
        800.0,
        1245.0,
        2.0,
        DmPortalKind::AxialOffDiagDoublet,
        coup_2w_2500,
        2500.0,
        300.0,
        true,
        ode_steps,
    );
    let bm_2w_2500 = build_dm_benchmark(
        "2w_doublet_tau1_inelastic_Zprime_2500GeV_300keV",
        "2_omega_doublet",
        m_2w_2500,
        2.0,
        DmPortalKind::AxialOffDiagDoublet,
        coup_2w_2500,
        2500.0,
        300.0,
        true,
        ode_steps,
    );

    let coup_2w_3500 = DmCouplings::leptophobic(1.20, 0.16);
    let m_2w_3500 = solve_mass_for_relic_ode(
        1100.0,
        1745.0,
        2.0,
        DmPortalKind::AxialDiagonal,
        coup_2w_3500,
        3500.0,
        0.0,
        true,
        ode_steps,
    );
    let bm_2w_3500 = build_dm_benchmark(
        "2w_doublet_elastic_leptophobic_Zprime_3500GeV",
        "2_omega_doublet",
        m_2w_3500,
        2.0,
        DmPortalKind::AxialDiagonal,
        coup_2w_3500,
        3500.0,
        0.0,
        true,
        ode_steps,
    );

    // Explicit excluded negative controls
    let coup_c13 = DmCouplings::democratic(1.0 / 3.0);
    let neg_baseline_885 = build_dm_benchmark(
        "negctrl_baseline_885GeV_cA_1_3_LZ2024_excluded",
        "2_omega_doublet",
        265.0,
        2.0,
        DmPortalKind::AxialDiagonal,
        coup_c13,
        lambda_ir_gev,
        0.0,
        false,
        ode_steps,
    );

    let neg_1w_axial_elastic = build_dm_benchmark(
        "negctrl_1w_singlet_axial_majorana_elastic_LZ2024_excluded",
        "1_omega_singlet",
        265.0,
        1.0,
        DmPortalKind::AxialDiagonal,
        coup_c13,
        lambda_ir_gev,
        500.0,
        false,
        ode_steps,
    );

    let m_neg_dem_2000 = solve_mass_for_relic_ode(
        500.0,
        990.0,
        2.0,
        DmPortalKind::AxialDiagonal,
        coup_c13,
        2000.0,
        0.0,
        true,
        ode_steps,
    );
    let neg_dem_2000 = build_dm_benchmark(
        "negctrl_democratic_Zprime_2000GeV_LHC_dilepton_dijet_excluded",
        "2_omega_doublet",
        m_neg_dem_2000,
        2.0,
        DmPortalKind::AxialDiagonal,
        coup_c13,
        2000.0,
        0.0,
        true,
        ode_steps,
    );

    let coup_dmwg = DmCouplings::leptophobic(1.0, 0.25);
    let m_neg_dmwg = solve_mass_for_relic_ode(
        500.0,
        990.0,
        2.0,
        DmPortalKind::AxialDiagonal,
        coup_dmwg,
        2000.0,
        0.0,
        true,
        ode_steps,
    );
    let neg_dmwg_2000 = build_dm_benchmark(
        "negctrl_leptophobic_DMWG_2000GeV_gq025_LHC_dijet_excluded",
        "2_omega_doublet",
        m_neg_dmwg,
        2.0,
        DmPortalKind::AxialDiagonal,
        coup_dmwg,
        2000.0,
        0.0,
        true,
        ode_steps,
    );

    // Pure LHC monojet negative control: dilepton-safe, dijet-safe, narrow-width-safe, monojet-EXCLUDED
    let coup_mono_1000 = DmCouplings::leptophobic(2.0, 0.08);
    let neg_monojet_1000 = build_dm_benchmark(
        "negctrl_leptophobic_Zprime_1000GeV_gq008_LHC_monojet_excluded",
        "2_omega_doublet",
        320.0,
        2.0,
        DmPortalKind::AxialOffDiagDoublet,
        coup_mono_1000,
        1000.0,
        500.0,
        true,
        ode_steps,
    );

    let dm_grid = scan_dm_multiplet_spectrum(is_full, threads);
    let dm_ms = dm_t0.elapsed().as_secs_f64() * 1000.0;

    // ---------------------------------------------------------------------------------------------
    // PART 4: COSMIC ENTROPY TRAJECTORY (10^12 -> 10^88 -> 10^122) & UNIMODULAR Lambda_int
    // ---------------------------------------------------------------------------------------------
    let ent_t0 = Instant::now();
    let h_inf_ref = p_n55_fine.h_star_gev;
    let (entropy_epochs, unimod_max_err, non_unimod_min_shift) =
        build_cosmic_entropy_trajectory(h_inf_ref);
    let s_inf = entropy_epochs[0].horizon_entropy_sh;
    let s_ds = entropy_epochs[entropy_epochs.len() - 1].horizon_entropy_sh;
    let total_entropy_decades = (s_ds / s_inf).log10();
    let monotone_strict = entropy_epochs
        .windows(2)
        .all(|w| w[0].hubble_gev > w[1].hubble_gev && w[0].horizon_entropy_sh < w[1].horizon_entropy_sh);
    let max_bekenstein_err = entropy_epochs
        .iter()
        .map(|e| e.bekenstein_saturation_err)
        .fold(0.0_f64, f64::max);
    let ent_ms = ent_t0.elapsed().as_secs_f64() * 1000.0;
    let total_ms = total_t0.elapsed().as_secs_f64() * 1000.0;

    // ---------------------------------------------------------------------------------------------
    // SERIALIZE JSON ARTIFACT
    // ---------------------------------------------------------------------------------------------
    let mut json = String::with_capacity(65_536);
    json.push_str("{\n");
    json.push_str(&format!("  \"mode\": \"{}\",\n", json_escape(&mode)));
    json.push_str(&format!("  \"threads\": {},\n", threads));
    json.push_str(&format!("  \"total_elapsed_ms\": {},\n", fmt_f(total_ms, 3)));

    json.push_str("  \"data_citations\": {\n");
    json.push_str("    \"planck_2018_inflation\": \"Planck Collaboration X (Akrami et al. 2020), arXiv:1807.06211; Planck VI (2020), arXiv:1807.06209 (A_s = 2.100e-9, n_s = 0.9649 +/- 0.0042, Omega_c h^2 = 0.1200 +/- 0.0012)\",\n");
    json.push_str("    \"bicep_keck_bk18\": \"BICEP/Keck Collaboration (Ade et al. 2021), Phys. Rev. Lett. 127, 151301, arXiv:2110.00483 (r_0.05 < 0.036 at 95% CL)\",\n");
    json.push_str("    \"litebird_and_cmbs4\": \"LiteBIRD Collaboration (2023), PTEP 2023, 042F01 (sigma_r ~ 0.001); CMB-S4 Science Book (Abazajian et al. 2016, arXiv:1610.02743)\",\n");
    json.push_str("    \"lz_2024_and_xlzd\": \"LZ Collaboration (Aalbers et al. 2024), arXiv:2410.17036 (4.2 tonne-yr); XLZD Consortium (2024), arXiv:2410.17137\",\n");
    json.push_str("    \"lhc_run2_zprime\": \"ATLAS dilepton (arXiv:1903.06248), dijet (arXiv:1910.08447), monojet (arXiv:2102.10874); CMS dilepton (arXiv:2103.02708), dijet (arXiv:1911.03947), monojet (arXiv:2107.13021)\",\n");
    json.push_str("    \"bullet_and_entropy\": \"Randall et al. (2008) ApJ 679, 1173 (sigma/m < 0.1-1.0 cm^2/g); Gibbons & Hawking (1977) PRD 15, 2738; Egan & Lineweaver (2010) ApJ 710, 1825\"\n");
    json.push_str("  },\n");

    json.push_str("  \"self_tests\": {\n");
    json.push_str(&format!(
        "    \"inflation_ode_step_conv_err\": {},\n",
        fmt_e(inf_ode_step_conv_err, 6)
    ));
    json.push_str(&format!(
        "    \"inflation_kg_continuity_max_err\": {},\n",
        fmt_e(
            starobinsky_sweep
                .iter()
                .map(|p| p.kg_continuity_err)
                .fold(0.0_f64, f64::max),
            6
        )
    ));
    json.push_str(&format!("    \"steinberg_cubic_residual\": {},\n", fmt_e(steinberg_res, 6)));
    json.push_str(&format!(
        "    \"cmb_fisher_4x4_inv_max_err\": {},\n",
        fmt_e(
            fisher_planck
                .fisher_4x4_inv_err
                .max(fisher_cmbs4.fisher_4x4_inv_err)
                .max(fisher_cvl.fisher_4x4_inv_err),
            6
        )
    ));
    json.push_str(&format!(
        "    \"cmb_null_control_max_dchi2\": {},\n",
        fmt_e(
            fisher_planck
                .null_control_delta_chi2
                .max(fisher_cmbs4.null_control_delta_chi2),
            6
        )
    ));
    json.push_str(&format!(
        "    \"proca_swave_pole_cancellation_err\": {},\n",
        fmt_e(proca_pole_err, 6)
    ));
    json.push_str(&format!(
        "    \"boltzmann_bdf2_step_conv_rel_err\": {},\n",
        fmt_e(boltzmann_step_conv_err, 6)
    ));
    json.push_str(&format!(
        "    \"thermal_quadrature_conv_rel_err\": {},\n",
        fmt_e(thermal_quad_conv_err, 6)
    ));
    json.push_str(&format!("    \"unimodular_vac_shift_max_err\": {},\n", fmt_e(unimod_max_err, 6)));
    json.push_str(&format!(
        "    \"non_unimodular_gr_trace_shift_factor\": {},\n",
        fmt_f(non_unimod_min_shift, 4)
    ));
    json.push_str(&format!(
        "    \"bekenstein_hubble_saturation_max_err\": {}\n",
        fmt_e(max_bekenstein_err, 6)
    ));
    json.push_str("  },\n");

    // Part 1 JSON
    json.push_str("  \"plateau_inflation\": {\n");
    json.push_str(&format!("    \"elapsed_ms\": {},\n", fmt_f(inf_ms, 3)));
    json.push_str(&format!("    \"bk18_r_upper_95cl\": {},\n", fmt_f(BK18_R_UPPER_95CL, 4)));
    json.push_str(&format!("    \"litebird_sigma_r\": {},\n", fmt_f(LITEBIRD_SIGMA_R, 4)));
    json.push_str(&format!("    \"cmbs4_sigma_r\": {},\n", fmt_f(CMBS4_SIGMA_R, 5)));
    json.push_str("    \"starobinsky_efold_sweep\": [\n");
    for (idx, pt) in starobinsky_sweep.iter().enumerate() {
        let comma = if idx + 1 < starobinsky_sweep.len() { "," } else { "" };
        json.push_str("      {\n");
        push_inflation_point_json(&mut json, "        ", pt);
        json.push_str(&format!("      }}{}\n", comma));
    }
    json.push_str("    ],\n");
    json.push_str("    \"alpha_family_n55\": [\n");
    for (idx, pt) in alpha_family_n55.iter().enumerate() {
        let comma = if idx + 1 < alpha_family_n55.len() { "," } else { "" };
        json.push_str("      {\n");
        push_inflation_point_json(&mut json, "        ", pt);
        json.push_str(&format!("      }}{}\n", comma));
    }
    json.push_str("    ],\n");
    json.push_str("    \"chaotic_negative_control_n55\": {\n");
    push_inflation_point_json(&mut json, "      ", &chaotic_negctrl_n55);
    json.push_str("    }\n");
    json.push_str("  },\n");

    // Part 2 JSON
    json.push_str("  \"steinberg_cmb_fisher\": {\n");
    json.push_str(&format!("    \"elapsed_ms\": {},\n", fmt_f(cmb_ms, 3)));
    json.push_str(&format!("    \"lambda_3434\": {},\n", fmt_f(lambda_3434, 12)));
    json.push_str(&format!("    \"ln_lambda_3434\": {},\n", fmt_f(ln_lambda_3434, 12)));
    json.push_str(&format!("    \"omega_log\": {},\n", fmt_f(omega_log_3434, 12)));
    json.push_str(&format!("    \"chi_star_mpc\": {},\n", fmt_f(chi_star_mpc, 3)));
    json.push_str(&format!("    \"phase_grid_count\": {},\n", n_phases));
    json.push_str("    \"methodology_note\": \"4-parameter fixed-background CMB TT+EE Fisher forecast over (ln A_s, n_s, A_cos, A_sin) plus true Bayesian phase marginalization of L(A) = (1/2pi) int exp(-A^2 / (2 sigma(phi)^2)) dphi, exact zero-signal null control (A_log = 0), and smooth spectral-running bias control (alpha_s = -6.4e-4). Marginalizing full 6-parameter LambdaCDM acoustic degeneracies loosens the Planck 95% CL upper bound at omega_log = 2.1623 to O(0.02-0.04).\",\n");
    json.push_str("    \"planck_2018\": {\n");
    push_cmb_fisher_json(&mut json, "      ", &fisher_planck);
    json.push_str("    },\n");
    json.push_str("    \"cmb_s4\": {\n");
    push_cmb_fisher_json(&mut json, "      ", &fisher_cmbs4);
    json.push_str("    },\n");
    json.push_str("    \"cvl_reference\": {\n");
    push_cmb_fisher_json(&mut json, "      ", &fisher_cvl);
    json.push_str("    },\n");
    json.push_str(&format!(
        "    \"cmbs4_vs_planck_improvement_factor\": {},\n",
        fmt_f(
            fisher_planck.a_log_95cl_rayleigh_upper / fisher_cmbs4.a_log_95cl_rayleigh_upper,
            4
        )
    ));
    json.push_str("    \"omega_frequency_scan\": [\n");
    for (idx, &(om, ap, as4)) in omega_scan_results.iter().enumerate() {
        let comma = if idx + 1 < omega_scan_results.len() { "," } else { "" };
        json.push_str(&format!(
            "      {{\"omega_log\": {}, \"planck_95cl_upper\": {}, \"cmbs4_95cl_upper\": {}}}{}\n",
            fmt_f(om, 6),
            fmt_f(ap, 6),
            fmt_f(as4, 6),
            comma
        ));
    }
    json.push_str("    ]\n");
    json.push_str("  },\n");

    // Part 3 JSON
    let viable_list = [
        &bm_1w_vec_2200,
        &bm_1w_vec_3000,
        &bm_1w_ax_1550,
        &bm_2w_1550,
        &bm_2w_1600,
        &bm_2w_1450,
        &bm_2w_2500,
        &bm_2w_3500,
    ];
    let neg_list = [
        &neg_baseline_885,
        &neg_1w_axial_elastic,
        &neg_dem_2000,
        &neg_dmwg_2000,
        &neg_monojet_1000,
    ];
    json.push_str("  \"z3_2tr_dark_matter\": {\n");
    json.push_str(&format!("    \"elapsed_ms\": {},\n", fmt_f(dm_ms, 3)));
    json.push_str("    \"group_2tr_order\": 24,\n");
    json.push_str("    \"group_2tr_irrep_dims\": [1, 1, 1, 2, 2, 2, 3],\n");
    json.push_str("    \"group_2tr_dim_sq_sum\": 24,\n");
    json.push_str(&format!("    \"lambda_ir_cusp_d13_gev\": {},\n", fmt_f(lambda_ir_gev, 4)));
    json.push_str(&format!("    \"planck_omega_dm_h2_target\": {},\n", fmt_f(PLANCK_OMEGA_C_H2, 4)));
    json.push_str("    \"planck_omega_dm_h2_sigma\": 0.0012,\n");
    json.push_str("    \"methodology_note\": \"Exact relativistic Gondolo-Gelmini (1991) thermal average <sigma v_Mol> with scaled modified Bessel functions exp(z) K_1(z) and exp(z) K_2(z), exponential cutoff Delta_max = 45 (u_max = 45 + 45^2 / (4 x)), and Breit-Wigner tangent quadrature across narrow s-channel Z' resonances, coupled to a stiff-safe variable-step implicit BDF2 log-yield ODE. Uses the fixed-g_* = g_*s = 106.75 convention across freeze-out (T_f ~ 22-55 GeV for m_DM ~ 617-1580 GeV, where full temperature-dependent SM g_*(T_f) ~ 86-96 below top/W/Z/Higgs thresholds introduces a ~7-10% shift in Omega_DM h^2, absorbed by a ~1-2% adjustment in resonant m_DM). Inelastic Xe-131 recoil suppression eta uses the Standard Halo Model (v_0 = 220, v_E = 232, v_esc = 544 km/s) over E_R in [3, 300] keV with a flat Xe-131 nuclear form factor F^2(q) = 1 (conservative upper bound on partial rates, while kinematic zero-recoil exclusion delta_m > dm_crit is form-factor independent).\",\n");
    json.push_str("    \"viable_benchmarks\": [\n");
    for (idx, bm) in viable_list.iter().enumerate() {
        let comma = if idx + 1 < viable_list.len() { "," } else { "" };
        json.push_str("      {\n");
        push_dm_benchmark_json(&mut json, "        ", bm);
        json.push_str(&format!("      }}{}\n", comma));
    }
    json.push_str("    ],\n");
    json.push_str("    \"negative_controls_excluded\": [\n");
    for (idx, bm) in neg_list.iter().enumerate() {
        let comma = if idx + 1 < neg_list.len() { "," } else { "" };
        json.push_str("      {\n");
        push_dm_benchmark_json(&mut json, "        ", bm);
        json.push_str(&format!("      }}{}\n", comma));
    }
    json.push_str("    ],\n");
    json.push_str("    \"multiplet_spectrum_grid\": {\n");
    json.push_str(&format!("      \"total_grid_points\": {},\n", dm_grid.total_grid_points));
    json.push_str(&format!("      \"singlet_1w_points\": {},\n", dm_grid.singlet_1w_points));
    json.push_str(&format!("      \"doublet_2w_points\": {},\n", dm_grid.doublet_2w_points));
    json.push_str(&format!("      \"planck_band_points\": {},\n", dm_grid.planck_band_points));
    json.push_str(&format!(
        "      \"lz2024_safe_planck_points\": {},\n",
        dm_grid.lz2024_safe_planck_points
    ));
    json.push_str(&format!(
        "      \"lhc_and_lz2024_safe_planck_points\": {},\n",
        dm_grid.lhc_and_lz2024_safe_planck_points
    ));
    json.push_str(&format!(
        "      \"inelastic_zero_recoil_points\": {},\n",
        dm_grid.inelastic_zero_recoil_points
    ));
    json.push_str(&format!(
        "      \"xlzd_discoverable_points\": {},\n",
        dm_grid.xlzd_discoverable_points
    ));
    json.push_str(&format!(
        "      \"max_bullet_sigma_over_m_cm2_g\": {}\n",
        fmt_e(dm_grid.max_bullet_sigma_over_m_cm2_g, 6)
    ));
    json.push_str("    }\n");
    json.push_str("  },\n");

    // Part 4 JSON
    json.push_str("  \"cosmic_entropy_and_unimodular\": {\n");
    json.push_str(&format!("    \"elapsed_ms\": {},\n", fmt_f(ent_ms, 3)));
    json.push_str(&format!("    \"strictly_monotone_horizon_entropy\": {},\n", monotone_strict));
    json.push_str(&format!(
        "    \"total_horizon_entropy_growth_decades\": {},\n",
        fmt_f(total_entropy_decades, 4)
    ));
    json.push_str(&format!("    \"unimodular_vac_shift_max_err\": {},\n", fmt_e(unimod_max_err, 6)));
    json.push_str("    \"present_smbh_entropy_reference_log10\": 104.5000,\n");
    json.push_str("    \"smbh_dominance_note\": \"At z = 0, supermassive black holes dominate the non-horizon matter entropy budget: Egan & Lineweaver (2010) quote S_SMBH ~ 3.1e104 (log10 ~ 104.5) within the observable particle horizon (R_obs ~ 3.2 c/H_0, volume ~33x or +1.5 dex larger than the single Hubble sphere V_H0 = (4 pi/3)(c/H_0)^3 used in the radiation-patch column), where S_rad(V_obs) ~ 1.0e90 (~33x above S_rad(V_H0) ~ 3.1e88). Scaled to the same single Hubble sphere V_H0, S_SMBH(V_H0) ~ 9.4e102 (log10 ~ 103.0), still ~14.5 decades above S_rad(V_H0) and ~19.4 decades below the cosmic event horizon entropy (~2.3e122).\",\n");
    json.push_str("    \"epochs\": [\n");
    for (idx, ep) in entropy_epochs.iter().enumerate() {
        let comma = if idx + 1 < entropy_epochs.len() { "," } else { "" };
        json.push_str("      {\n");
        json.push_str(&format!("        \"epoch\": \"{}\",\n", json_escape(ep.epoch)));
        json.push_str(&format!("        \"scale_factor_a\": {},\n", fmt_e(ep.scale_factor_a, 6)));
        json.push_str(&format!("        \"temperature_gev\": {},\n", fmt_e(ep.temperature_gev, 6)));
        json.push_str(&format!("        \"hubble_gev\": {},\n", fmt_e(ep.hubble_gev, 6)));
        json.push_str(&format!(
            "        \"horizon_entropy_sh\": {},\n",
            fmt_e(ep.horizon_entropy_sh, 6)
        ));
        json.push_str(&format!(
            "        \"log10_horizon_entropy\": {},\n",
            fmt_f(ep.log10_horizon_entropy, 4)
        ));
        json.push_str(&format!(
            "        \"instantaneous_hubble_rad_entropy\": {},\n",
            fmt_e(ep.instantaneous_hubble_rad_entropy, 6)
        ));
        json.push_str(&format!(
            "        \"log10_instantaneous_hubble_rad_entropy\": {},\n",
            fmt_f(ep.log10_instantaneous_hubble_rad_entropy, 4)
        ));
        json.push_str(&format!(
            "        \"present_comoving_patch_rad_entropy\": {},\n",
            fmt_e(ep.present_comoving_patch_rad_entropy, 6)
        ));
        json.push_str(&format!(
            "        \"log10_present_comoving_patch_rad_entropy\": {},\n",
            fmt_f(ep.log10_present_comoving_patch_rad_entropy, 4)
        ));
        json.push_str(&format!(
            "        \"bekenstein_saturation_err\": {}\n",
            fmt_e(ep.bekenstein_saturation_err, 6)
        ));
        json.push_str(&format!("      }}{}\n", comma));
    }
    json.push_str("    ]\n");
    json.push_str("  },\n");

    // Honest Tier A / B / C epistemic ledger
    json.push_str("  \"epistemic_verdict\": {\n");
    json.push_str(&format!(
        "    \"tier_a_exact\": \"Exact Mathlib HasDerivAt derivatives and algebraic slow-roll bounds for phenomenological Starobinsky/exponential-plateau inflation (n_s in [0.96, 0.967], r < 0.036 for N_e in [50, 60]), Steinberg omega_log = {} in (2.162, 2.163) primordial positivity and Fisher mode-count scaling, Z_3^DM x 2T_R (|2T_R| = 24) all-order neutral-decay prohibition, massive-phase-space narrow-width Breit-Wigner enhancement and Bullet Cluster bound (< 0.1 cm^2/g), unimodular trace-free vacuum decoupling, and Gibbons-Hawking/Bekenstein horizon entropy monotonicity.\",\n",
        fmt_f(omega_log_3434, 6)
    ));
    json.push_str("    \"tier_b_numerical_and_observational\": \"Exact Klein-Gordon phenomenological plateau ODE matches Planck 2018 and clears BK18 while remaining above 3 sigma for LiteBIRD (with chaotic m^2 phi^2 decisively excluded). CMB-S4 (l=2..4000) strictly tightens Steinberg omega_log Fisher and Bayesian phase-marginalized bounds over Planck (l=2..2500) with zero null-control bias and sub-ceiling smooth spectral-running bias. Eight viable 1_omega/2_omega leptophobic narrow-width Proca Z' benchmarks hit Planck Omega_DM h^2 = 0.1200 +/- 0.0012 via exact relativistic Gondolo-Gelmini (1991) thermal averaging and converged log-yield BDF2 freeze-out (fixed-g_* = 106.75 convention, with ~7-10% SM g_*(T_f) threshold shift at T_f ~ 22-55 GeV) while clearing LHC Run-2 monojet/dijet/dilepton, true LZ-2024 (4.2 tonne-yr, flat Xe-131 form factor F^2 = 1 for partial inelastic rates), and Bullet Cluster (with 5 explicit excluded negative controls). The 7-epoch cosmic entropy rises monotonically from ~10^12 (inflation) through ~10^88 (single Hubble-sphere CMB+neutrino radiation, with SMBH dominating matter at ~10^104.5 within the ~33x larger observable particle horizon at z=0) to ~10^122 (future de Sitter).\",\n");
    json.push_str("    \"tier_c_open_frontiers\": \"Slow-roll fits, CMB Fisher ceilings, unimodular decoupling, and Z_3 x 2T_R relic windows do NOT yet derive the bare inflaton potential V(phi), the numerical value of Lambda_int, the microscopic primordial amplitude A_log at omega_log = 2.1623, or the low-entropy Past Hypothesis initial condition directly from bare U on {3,4,3,4}.\"\n");
    json.push_str("  }\n");
    json.push_str("}\n");

    assert!(
        !has_negative_zero_token(&json),
        "JSON output must never contain negative zero (-0.0)"
    );
    assert!(
        !json.contains(": NaN")
            && !json.contains(": inf")
            && !json.contains(": -inf")
            && !json.contains(": Infinity")
            && !json.contains(": -Infinity"),
        "JSON output must never contain NaN or Infinity"
    );

    if let Some(ref path) = out_path {
        let mut f = File::create(path).unwrap_or_else(|e| {
            eprintln!("error: failed to create --out '{}': {}", path, e);
            process::exit(1);
        });
        f.write_all(json.as_bytes()).unwrap_or_else(|e| {
            eprintln!("error: failed to write --out '{}': {}", path, e);
            process::exit(1);
        });
    } else {
        println!("{}", json);
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_steinberg_root_and_omega_log_bracket() {
        let (lam, res) = solve_steinberg_lambda();
        assert!(res < 1e-12, "Steinberg residual too large: {}", res);
        assert!(lam > 18.2787 && lam < 18.2788);
        let omega = 2.0 * PI / lam.ln();
        assert!(omega > 2.162 && omega < 2.163);
    }

    #[test]
    fn test_plateau_inflation_ode_and_chaotic_negative_control() {
        let p50 = solve_inflation_point(
            "staro50",
            InflationPotential::Plateau { alpha_s: 1.0 },
            50.0,
            0.01,
        );
        let p60 = solve_inflation_point(
            "staro60",
            InflationPotential::Plateau { alpha_s: 1.0 },
            60.0,
            0.01,
        );
        assert!(p50.ns_lead >= 0.96 && p60.ns_lead <= 0.967);
        assert!(p50.ns_ode > 0.955 && p50.ns_ode < 0.965);
        assert!(p60.ns_ode > 0.963 && p60.ns_ode < 0.970);
        assert!(p50.bk18_pass && p60.bk18_pass);
        assert!(p50.r_ode < 0.036 && p60.r_ode < 0.036);
        assert!(p50.litebird_snr > 3.5 && p60.litebird_snr > 2.5 && p60.cmbs4_snr > 5.0);
        assert!(p50.kg_continuity_err < 1e-7);

        let chaotic = solve_inflation_point(
            "chaotic55",
            InflationPotential::ChaoticQuadratic,
            55.0,
            0.01,
        );
        assert!(!chaotic.bk18_pass && chaotic.r_ode > 0.12);
    }

    #[test]
    fn test_cmb_fisher_scaling_and_null_control() {
        let (lam, _) = solve_steinberg_lambda();
        let omega = 2.0 * PI / lam.ln();
        let chi_star = compute_chi_star_mpc();
        let planck = CmbExperimentSpec {
            name: "Planck",
            l_min: 2,
            l_max: 2500,
            f_sky: 0.70,
            sigma_t_uk_arcmin: 30.0,
            theta_fwhm_arcmin: 5.0,
            pol_fac: 1.35,
        };
        let cmbs4 = CmbExperimentSpec {
            name: "CMB-S4",
            l_min: 2,
            l_max: 4000,
            f_sky: 0.40,
            sigma_t_uk_arcmin: 1.0,
            theta_fwhm_arcmin: 1.4,
            pol_fac: 2.00,
        };
        let fp = run_cmb_fisher_forecast(&planck, omega, chi_star, 16);
        let fs = run_cmb_fisher_forecast(&cmbs4, omega, chi_star, 16);
        assert_eq!(fp.n_modes_full_sky, 6_254_997);
        assert_eq!(fs.n_modes_full_sky, 16_007_997);
        assert!(fs.a_log_95cl_rayleigh_upper < fp.a_log_95cl_rayleigh_upper);
        assert!(fp.phase_marginalized_95cl_upper >= fp.phase_profile_95cl_min);
        assert!(fp.phase_marginalized_95cl_upper <= fp.phase_profile_95cl_max);
        assert!(fs.phase_marginalized_95cl_upper >= fs.phase_profile_95cl_min);
        assert!(fs.phase_marginalized_95cl_upper <= fs.phase_profile_95cl_max);
        assert!(fs.phase_marginalized_95cl_upper < fp.phase_marginalized_95cl_upper);
        assert!(fp.null_control_a_hat == 0.0 && fp.null_control_delta_chi2 == 0.0);
        assert!(fs.null_control_a_hat == 0.0 && fs.null_control_delta_chi2 == 0.0);
        assert!(fp.running_bias_control_a_hat < 0.25 * fp.phase_marginalized_95cl_upper);
        assert!(fs.running_bias_control_a_hat < 0.25 * fs.phase_marginalized_95cl_upper);
        assert!((fp.injected_a_hat - fp.injected_a_true).abs() < 1e-10);
        assert!(fs.injected_delta_chi2 > fp.injected_delta_chi2);
    }

    #[test]
    fn test_z3_2tr_group_and_proca_pole_cancellation() {
        let dims = [1_u32, 1, 1, 2, 2, 2, 3];
        let sum_sq: u32 = dims.iter().map(|d| d * d).sum();
        assert_eq!(sum_sq, 24);
        let pole = sigma_v_rel_axial(
            800.0,
            4.0 * 800.0 * 800.0,
            DmCouplings::leptophobic(1.2, 0.14),
            1600.0,
            2.0,
            true,
        );
        assert!(pole.abs() < 1e-14);
    }

    #[test]
    fn test_boltzmann_bdf2_step_convergence_and_quadrature() {
        let coup = DmCouplings::leptophobic(1.50, 0.10);
        let fo_600 = solve_boltzmann_ode(
            700.0,
            2.0,
            DmPortalKind::AxialOffDiagDoublet,
            coup,
            1600.0,
            500.0,
            true,
            600,
        );
        let fo_1200 = solve_boltzmann_ode(
            700.0,
            2.0,
            DmPortalKind::AxialOffDiagDoublet,
            coup,
            1600.0,
            500.0,
            true,
            1200,
        );
        let boltzmann_bdf2_step_conv_rel_err =
            (fo_600.omega_dm_h2 - fo_1200.omega_dm_h2).abs() / fo_1200.omega_dm_h2;
        assert!(
            boltzmann_bdf2_step_conv_rel_err < 1e-3,
            "Boltzmann BDF2 step convergence failed: rel err = {}",
            boltzmann_bdf2_step_conv_rel_err
        );

        let sv_12 = thermal_avg_sigma_v(
            700.0,
            25.0,
            DmPortalKind::AxialOffDiagDoublet,
            coup,
            1600.0,
            2.0,
            true,
            12,
        );
        let sv_48 = thermal_avg_sigma_v(
            700.0,
            25.0,
            DmPortalKind::AxialOffDiagDoublet,
            coup,
            1600.0,
            2.0,
            true,
            48,
        );
        let quad_rel_err = (sv_12 - sv_48).abs() / sv_48;
        assert!(
            quad_rel_err < 1e-5,
            "Narrow-resonance thermal quadrature failed convergence: rel err = {}",
            quad_rel_err
        );
    }

    #[test]
    fn test_gondolo_gelmini_bessel_and_exact_limits() {
        // 1. Scaled Bessel functions exp(z) K_nu(z) accuracy (< 1e-13) vs A&S Table 9.8 and recurrence
        let e1 = 1.0_f64.exp();
        let ref_k0 = 0.421_024_438_240_708_33 * e1;
        let ref_k1 = 0.601_907_230_197_234_57 * e1;
        let ref_k2 = ref_k0 + 2.0 * ref_k1;
        assert!((exp_z_bessel_k_nu(0.0, 1.0) - ref_k0).abs() / ref_k0 < 1e-13);
        assert!((exp_z_bessel_k1(1.0) - ref_k1).abs() / ref_k1 < 1e-13);
        assert!((exp_x_bessel_k2(1.0) - ref_k2).abs() / ref_k2 < 1e-13);
        for &z in &[0.5_f64, 1.0, 2.0, 10.0, 34.9, 35.0, 100.0, 10_000.0] {
            let k0 = exp_z_bessel_k_nu(0.0, z);
            let k1 = exp_z_bessel_k1(z);
            let k2 = exp_x_bessel_k2(z);
            let rec_err = (k2 - (k0 + (2.0 / z) * k1)).abs() / k2;
            assert!(rec_err < 1e-13, "Bessel recurrence failed at z={}: err={}", z, rec_err);
        }

        // 2. Exact constant-sigma Gondolo-Gelmini identity:
        //    <sigma_0 v_Mol>(x) = sigma_0 * 4 K_tilde_3(2x) / (x K_tilde_2(x)^2),
        //    where K_tilde_3(2x) = K_tilde_1(2x) + (2 / x) K_tilde_2(2x).
        let m_test = 500.0_f64;
        for &x in &[1.0_f64, 2.0, 5.0, 25.0, 100.0, 10_000.0] {
            let num = gondolo_gelmini_thermal_avg(x, m_test, false, 0.0, 0.0, 12, |s| {
                2.0 * (1.0 - (4.0 * m_test * m_test) / s).max(0.0).sqrt()
            });
            let k3_2x = exp_z_bessel_k1(2.0 * x) + (2.0 / x) * exp_x_bessel_k2(2.0 * x);
            let k2_x = exp_x_bessel_k2(x);
            let exact = (4.0 * k3_2x) / (x * k2_x * k2_x);
            let rel_err = (num - exact).abs() / exact;
            assert!(
                rel_err < 1e-12,
                "Constant-sigma Gondolo-Gelmini identity failed at x={}: rel_err={}",
                x,
                rel_err
            );
        }

        // 3. Non-relativistic limit at x = 1e4 recovers (2 / sqrt(pi)) int sqrt(u) e^{-u} (sigma v_CM) du to < 1e-3
        let coup = DmCouplings::leptophobic(1.50, 0.10);
        let x_nr = 10_000.0_f64;
        let sv_gg = thermal_avg_sigma_v(
            700.0,
            x_nr,
            DmPortalKind::AxialOffDiagDoublet,
            coup,
            1600.0,
            2.0,
            true,
            16,
        );
        let gamma = zprime_width_and_br(1600.0, 700.0, 2.0, coup, false).0;
        const GL6_X: [f64; 6] = [
            -0.932_469_514_203_152_1,
            -0.661_209_386_466_264_5,
            -0.238_619_186_083_196_9,
            0.238_619_186_083_196_9,
            0.661_209_386_466_264_5,
            0.932_469_514_203_152_1,
        ];
        const GL6_W: [f64; 6] = [
            0.171_324_492_379_170_4,
            0.360_761_573_048_138_6,
            0.467_913_934_572_691_0,
            0.467_913_934_572_691_0,
            0.360_761_573_048_138_6,
            0.171_324_492_379_170_4,
        ];
        let mut nr_sum = 0.0_f64;
        let dt_nr = 45.0_f64.sqrt() / 32.0;
        for p in 0..32 {
            let mid = (p as f64 + 0.5) * dt_nr;
            let half = 0.5 * dt_nr;
            for k in 0..6 {
                let t = mid + half * GL6_X[k];
                let u = t * t;
                let s = 4.0 * 700.0 * 700.0 * (1.0 + u / x_nr);
                let sv_s = sigma_v_rel_axial_with_gamma(700.0, s, coup, 1600.0, gamma, true);
                nr_sum += half * GL6_W[k] * (2.0 * u * (-u).exp() * sv_s);
            }
        }
        let sv_nr = nr_sum / (0.5 * PI.sqrt());
        let nr_rel_err = (sv_gg - sv_nr).abs() / sv_nr;
        assert!(
            nr_rel_err < 1e-3,
            "Non-relativistic limit x=1e4 mismatch: rel_err={}",
            nr_rel_err
        );

        // 4. All 8 viable DM benchmarks re-solve cleanly to Omega_DM h^2 = 0.1200 (< 1%) and stay
        //    strictly inside LHC Run-2, LZ-2024, XLZD, Bullet Cluster, and Lean Theorem 4 windows.
        let specs: [(
            &'static str,
            &'static str,
            f64,
            f64,
            f64,
            DmPortalKind,
            DmCouplings,
            f64,
            f64,
        ); 8] = [
            (
                "1w_vec_2200",
                "1_omega_singlet",
                400.0,
                1095.0,
                1.0,
                DmPortalKind::VectorPseudoDirac,
                DmCouplings::leptophobic(1.00, 0.11),
                2200.0,
                450.0,
            ),
            (
                "1w_vec_3000",
                "1_omega_singlet",
                600.0,
                1495.0,
                1.0,
                DmPortalKind::VectorPseudoDirac,
                DmCouplings::leptophobic(1.20, 0.15),
                3000.0,
                500.0,
            ),
            (
                "1w_ax_1550",
                "1_omega_singlet",
                350.0,
                770.0,
                1.0,
                DmPortalKind::AxialDiagonal,
                DmCouplings::leptophobic(2.00, 0.105),
                1550.0,
                0.0,
            ),
            (
                "2w_1550",
                "2_omega_doublet",
                420.0,
                770.0,
                2.0,
                DmPortalKind::AxialOffDiagDoublet,
                DmCouplings::leptophobic(2.40, 0.105),
                1550.0,
                40.0,
            ),
            (
                "2w_1600",
                "2_omega_doublet",
                450.0,
                795.0,
                2.0,
                DmPortalKind::AxialOffDiagDoublet,
                DmCouplings::leptophobic(1.50, 0.10),
                1600.0,
                500.0,
            ),
            (
                "2w_1450",
                "2_omega_doublet",
                450.0,
                720.0,
                2.0,
                DmPortalKind::AxialDiagonal,
                DmCouplings::leptophobic(1.65, 0.10),
                1450.0,
                0.0,
            ),
            (
                "2w_2500",
                "2_omega_doublet",
                800.0,
                1245.0,
                2.0,
                DmPortalKind::AxialOffDiagDoublet,
                DmCouplings::leptophobic(1.20, 0.14),
                2500.0,
                300.0,
            ),
            (
                "2w_3500",
                "2_omega_doublet",
                1100.0,
                1745.0,
                2.0,
                DmPortalKind::AxialDiagonal,
                DmCouplings::leptophobic(1.20, 0.16),
                3500.0,
                0.0,
            ),
        ];
        let mut xlzd_n = 0usize;
        let mut zero_recoil_n = 0usize;
        for (lbl, mult, m_lo, m_hi, n_fl, portal, coup, m_med, dm_kev) in specs {
            let m_sol = solve_mass_for_relic_ode(
                m_lo, m_hi, n_fl, portal, coup, m_med, dm_kev, true, 400,
            );
            let bm = build_dm_benchmark(
                lbl, mult, m_sol, n_fl, portal, coup, m_med, dm_kev, true, 400,
            );
            assert!(
                (bm.omega_dm_h2 - PLANCK_OMEGA_C_H2).abs() < 0.0012,
                "Benchmark {} missed Planck relic density: {}",
                lbl,
                bm.omega_dm_h2
            );
            assert!(
                bm.collider_and_dm_viable && bm.lz2024_safe && bm.lhc.lhc_all_safe && bm.bullet_safe,
                "Benchmark {} failed viability",
                lbl
            );
            let r_dm = (4.0 * bm.m_dm_gev * bm.m_dm_gev) / (bm.m_med_gev * bm.m_med_gev);
            let lean_covered = bm.g_q <= 0.18
                && bm.n_fl <= 2.0
                && (bm.g_chi <= 1.5 || (!portal.is_vector() && bm.g_chi <= 2.5 && r_dm >= 0.6));
            assert!(
                lean_covered,
                "Benchmark {} outside Lean Theorem 4 mass-ratio/width bounds (r_dm={})",
                lbl,
                r_dm
            );
            if bm.in_xlzd_reach {
                xlzd_n += 1;
            }
            if bm.inelastic_suppressed && bm.inelastic_eta == 0.0 {
                zero_recoil_n += 1;
            }
        }
        assert!(xlzd_n >= 3, "Expected >= 3 XLZD benchmarks, got {}", xlzd_n);
        assert!(
            zero_recoil_n >= 3,
            "Expected >= 3 zero-recoil benchmarks, got {}",
            zero_recoil_n
        );
    }

    #[test]
    fn test_boltzmann_freezeout_lhc_lz_bullet_and_negctrl() {
        // Verify updated LZ-2024 (arXiv:2410.17036) 4.2 tonne-yr SD neutron anchors
        assert!((lz2024_sd_neutron_limit_cm2(46.0) - 3.7e-43).abs() < 1e-45);
        assert!((lz2024_sd_neutron_limit_cm2(265.0) - 9.2e-43).abs() < 1e-45);

        let coup = DmCouplings::leptophobic(1.50, 0.10);
        let m_sol = solve_mass_for_relic_ode(
            450.0,
            795.0,
            2.0,
            DmPortalKind::AxialOffDiagDoublet,
            coup,
            1600.0,
            500.0,
            true,
            600,
        );
        let bm = build_dm_benchmark(
            "test_2w_1600",
            "2_omega_doublet",
            m_sol,
            2.0,
            DmPortalKind::AxialOffDiagDoublet,
            coup,
            1600.0,
            500.0,
            true,
            600,
        );
        assert!((bm.omega_dm_h2 - PLANCK_OMEGA_C_H2).abs() < 0.0012);
        assert!(bm.collider_and_dm_viable && bm.lz2024_safe && bm.bullet_safe);
        assert_eq!(bm.inelastic_eta, 0.0);
        assert!(bm.bullet_sigma_over_m_cm2_g < 1e-12);

        // Pure monojet-excluded control
        let mono_neg = build_dm_benchmark(
            "test_mono_neg",
            "2_omega_doublet",
            320.0,
            2.0,
            DmPortalKind::AxialOffDiagDoublet,
            DmCouplings::leptophobic(2.0, 0.08),
            1000.0,
            500.0,
            true,
            400,
        );
        assert!(mono_neg.lhc.lhc_dilepton_safe && mono_neg.lhc.lhc_dijet_safe);
        assert!(!mono_neg.lhc.lhc_monojet_safe && !mono_neg.collider_and_dm_viable);
    }

    #[test]
    fn test_cosmic_entropy_monotonicity_and_unimodular_invariance() {
        let (epochs, unimod_err, non_unimod) = build_cosmic_entropy_trajectory(1.5e13);
        assert_eq!(epochs.len(), 7);
        for w in epochs.windows(2) {
            assert!(w[0].hubble_gev > w[1].hubble_gev);
            assert!(w[0].horizon_entropy_sh < w[1].horizon_entropy_sh);
        }
        assert!(epochs[0].log10_horizon_entropy > 11.0 && epochs[0].log10_horizon_entropy < 14.0);
        assert!(epochs[4].log10_present_comoving_patch_rad_entropy > 87.0 && epochs[4].log10_present_comoving_patch_rad_entropy < 90.0);
        assert!(epochs[4].instantaneous_hubble_rad_entropy > 0.0 && epochs[4].instantaneous_hubble_rad_entropy < epochs[5].instantaneous_hubble_rad_entropy);
        assert!((epochs[5].instantaneous_hubble_rad_entropy - epochs[5].present_comoving_patch_rad_entropy).abs() / epochs[5].present_comoving_patch_rad_entropy < 1e-12);
        assert!(epochs[6].log10_horizon_entropy > 121.0 && epochs[6].log10_horizon_entropy < 124.0);
        assert!(unimod_err < 1e-14);
        assert!((non_unimod - 4.0).abs() < 1e-12);
    }

    #[test]
    fn test_negative_zero_sanitizer() {
        assert_eq!(fmt_f(-1e-12, 6), "0.000000");
        assert_eq!(fmt_f(-0.0, 4), "0.0000");
        assert_eq!(fmt_f(-0.000661, 6), "-0.000661");
        assert_eq!(fmt_e(-0.0, 6), "0.000000e0");
        assert_eq!(fmt_e(1e-16, 6), "1.000000e-16");
        assert_eq!(fmt_e(-1e-16, 6), "-1.000000e-16");
        assert!(has_negative_zero_token("{\"a\": -0.000000}"));
        assert!(has_negative_zero_token("{\"a\": -0.0}"));
        assert!(!has_negative_zero_token("{\"a\": -0.000661}"));
        assert!(!has_negative_zero_token("{\"a\": 0.000000}"));
    }

    #[test]
    #[should_panic]
    fn test_fmt_f_panics_on_nan() {
        let _ = fmt_f(f64::NAN, 6);
    }

    #[test]
    #[should_panic]
    fn test_fmt_e_panics_on_infinity() {
        let _ = fmt_e(f64::INFINITY, 6);
    }
}
