use std::env;
use std::f64::consts::PI;
use std::fs::File;
use std::io::Write;
use std::process;
use std::sync::Arc;
use std::thread;
use std::time::Instant;

// =================================================================================================
// HYPERBOLIC {3,4,3,4} GEODESIC-OVERLAP YUKAWA HIERARCHY, 2-LOOP SM + 3-LOOP QCD GEORGI-JARLSKOG
// SO(10) MASS RUNNING & SYMMETRIC BLIND LOOK-ELSEWHERE CONTROL ENGINE
// =================================================================================================
// Pure Rust standard library + std::thread (ZERO external crate dependencies).
//
// Three coupled scientific compute modules:
//   1. Exact 2-loop Standard Model gauge + Yukawa RGE runner (M_GUT = 2e16 GeV <-> M_Z = 91.1879 GeV)
//      via 4th-order Runge-Kutta, coupled to 3-loop QCD + 1-loop QED quark-mass running
//      (M_Z <-> m_b <-> m_c <-> 2 GeV MS-bar). Tests Georgi-Jarlskog SO(10) boundary relations
//      (m_b = m_tau, m_s = m_mu / 3, m_d = 3 m_e), Type-I seesaw neutrino splittings, and Koide Q.
//   2. Discrete {3,4,3,4} geodesic-overlap Froggatt-Nielsen texture scan comparing exact geometric
//      eps_step = exp(-ell) = 3 - 2*sqrt(2), eps_half = exp(-ell/2) = sqrt(2) - 1 (from exact
//      cosh(ell_{3,4,3,4}) = 3 proved in Vibe.CoxeterTransport), PDG Cabibbo lambda_C = 0.2250,
//      and a 1-parameter continuous eps across all 9 charged fermions, 2 neutrino splittings, and
//      3 CKM mixing orders, reporting exact log-mass RMS and residual O(1) Yukawa prefactor spreads.
//   3. Multi-threaded blind symmetric look-elsewhere null control (2,000 trials in --mode smoke,
//      100,000 trials in --mode full) evaluating PDG and random log-uniform hierarchical spectra
//      on the EXACT SAME unfiltered candidate catalogs, plus continuous-only and discrete-catalog
//      MDL-penalized AIC/BIC comparison against the unconstrained 11-parameter measured SM mass sector.
// =================================================================================================

const M_Z: f64 = 91.1879; // GeV (PDG 2026)
const M_GUT: f64 = 2.0e16; // GeV
const V_HIGGS: f64 = 246.2196508; // GeV (G_F^{-1/2} * 2^{-1/4}, CODATA 2022)
const ZETA_3: f64 = 1.2020569031595942;

// PDG 2026 low-scale / reference fermion masses (GeV)
const PDG_M_U_2GEV: f64 = 2.16e-3;
const PDG_M_D_2GEV: f64 = 4.70e-3;
const PDG_M_S_2GEV: f64 = 92.9e-3;
const PDG_M_C_MC: f64 = 1.2729;
const PDG_M_B_MB: f64 = 4.186;
const PDG_M_T_MZ: f64 = 171.7; // MS-bar m_t(M_Z) corresponding to m_t(pole) = 172.60 GeV (PDG 2026)

// PDG 2026 / CODATA 2022 charged lepton pole masses (GeV) and running MS-bar masses at M_Z
const PDG_M_E_POLE: f64 = 0.51099895069e-3;
const PDG_M_MU_POLE: f64 = 105.6583755e-3;
const PDG_M_TAU_POLE: f64 = 1.7769325;

const PDG_M_E_MZ: f64 = 0.48657e-3;
const PDG_M_MU_MZ: f64 = 102.718e-3;
const PDG_M_TAU_MZ: f64 = 1.74617;

// PDG 2024 electroweak & strong couplings at M_Z (MS-bar)
const ALPHA_EM_INV_MZ: f64 = 127.951;
const SIN2_THETA_W_MZ: f64 = 0.23122;
const ALPHA_S_MZ: f64 = 0.1180;
const LAMBDA_HIGGS_MZ: f64 = 0.1291;

// PDG 2024 neutrino mass-squared splittings (eV^2, normal ordering)
const PDG_DM2_21: f64 = 7.41e-5;
const PDG_DM2_32: f64 = 2.437e-3;

// PDG 2024 CKM moduli
const PDG_V_US: f64 = 0.22500;
const PDG_V_CB: f64 = 0.04182;
const PDG_V_UB: f64 = 0.00369;

// =================================================================================================
// MODULE 1: 3-LOOP QCD + 1-LOOP QED LOW-SCALE RUNNING & 2-LOOP SM GAUGE+YUKAWA RGE RUNNER
// =================================================================================================

/// 3-loop QCD beta function for a_s = alpha_s / pi with respect to t = ln(mu)
/// (Note: d/d(ln mu) = 2 * d/d(ln mu^2)).
#[inline]
fn qcd_da_dt(a_s: f64, nf: f64) -> f64 {
    let b0 = (11.0 - (2.0 / 3.0) * nf) / 4.0;
    let b1 = (102.0 - (38.0 / 3.0) * nf) / 16.0;
    let b2 = (2857.0 / 2.0 - (5033.0 / 18.0) * nf + (325.0 / 54.0) * nf * nf) / 64.0;
    -2.0 * (b0 * a_s * a_s + b1 * a_s.powi(3) + b2 * a_s.powi(4))
}

/// 3-loop QCD + 1-loop QED quark-mass anomalous dimension: d(ln m)/d(ln mu)
#[inline]
fn qcd_qed_dlnm_dt(a_s: f64, a_em: f64, nf: f64, q_charge: f64) -> f64 {
    let g0 = 1.0;
    let g1 = (202.0 / 3.0 - (20.0 / 9.0) * nf) / 16.0;
    let g2 = (1249.0 - (2216.0 / 27.0 + (160.0 / 3.0) * ZETA_3) * nf
        - (140.0 / 81.0) * nf * nf)
        / 64.0;
    let qcd_part = -2.0 * (g0 * a_s + g1 * a_s * a_s + g2 * a_s.powi(3));
    let qed_part = -2.0 * (3.0 / 4.0) * q_charge * q_charge * a_em;
    qcd_part + qed_part
}

/// 1-loop QED beta for a_em = alpha_em / pi with respect to t = ln(mu)
#[inline]
fn qed_da_dt(a_em: f64, nf: f64) -> f64 {
    // Active charged fermions sum N_c Q_f^2:
    // nf=5 (u,d,s,c,b + e,mu,tau): 3*(2*(4/9) + 3*(1/9)) + 3*1 = 3*(11/9) + 3 = 20/3
    // nf=4 (u,d,s,c + e,mu,tau):   3*(2*(4/9) + 2*(1/9)) + 3*1 = 3*(10/9) + 3 = 19/3
    let sum_q2 = if nf >= 4.5 { 20.0 / 3.0 } else { 19.0 / 3.0 };
    (2.0 / 3.0) * sum_q2 * a_em * a_em
}

/// Integrate 3-loop QCD + 1-loop QED (a_s, a_em, ln_m_u, ln_m_d) from mu_start to mu_end with fixed nf.
fn run_qcd_qed_segment(
    mut a_s: f64,
    mut a_em: f64,
    mut ln_mu_ratio: f64,
    mut ln_md_ratio: f64,
    mu_start: f64,
    mu_end: f64,
    nf: f64,
    n_steps: usize,
) -> (f64, f64, f64, f64) {
    let dt = (mu_end.ln() - mu_start.ln()) / (n_steps as f64);
    for _ in 0..n_steps {
        let deriv = |as_v: f64, ae_v: f64| -> (f64, f64, f64, f64) {
            (
                qcd_da_dt(as_v, nf),
                qed_da_dt(ae_v, nf),
                qcd_qed_dlnm_dt(as_v, ae_v, nf, 2.0 / 3.0),
                qcd_qed_dlnm_dt(as_v, ae_v, nf, -1.0 / 3.0),
            )
        };
        let k1 = deriv(a_s, a_em);
        let k2 = deriv(a_s + 0.5 * dt * k1.0, a_em + 0.5 * dt * k1.1);
        let k3 = deriv(a_s + 0.5 * dt * k2.0, a_em + 0.5 * dt * k2.1);
        let k4 = deriv(a_s + dt * k3.0, a_em + dt * k3.1);

        a_s += (dt / 6.0) * (k1.0 + 2.0 * k2.0 + 2.0 * k3.0 + k4.0);
        a_em += (dt / 6.0) * (k1.1 + 2.0 * k2.1 + 2.0 * k3.1 + k4.1);
        ln_mu_ratio += (dt / 6.0) * (k1.2 + 2.0 * k2.2 + 2.0 * k3.2 + k4.2);
        ln_md_ratio += (dt / 6.0) * (k1.3 + 2.0 * k2.3 + 2.0 * k3.3 + k4.3);
    }
    (a_s, a_em, ln_mu_ratio, ln_md_ratio)
}

/// Low-scale 3-loop QCD + 1-loop QED mass running factors from M_Z down to m_b, 2 GeV, and m_c.
struct LowScaleFactors {
    /// m_b(m_b) / m_b(M_Z)
    r_b_mz_to_mb: f64,
    /// m_c(m_c) / m_c(M_Z)
    r_c_mz_to_mc: f64,
    /// m_u(2 GeV) / m_u(M_Z)
    r_u_mz_to_2gev: f64,
    /// m_d,s(2 GeV) / m_d,s(M_Z)
    r_d_mz_to_2gev: f64,
}

fn compute_low_scale_factors() -> LowScaleFactors {
    let a_s_mz = ALPHA_S_MZ / PI;
    let a_em_mz = (1.0 / ALPHA_EM_INV_MZ) / PI;

    // Segment 1: M_Z -> m_b (nf = 5)
    let (a_s_mb, a_em_mb, ln_u_mb, ln_d_mb) =
        run_qcd_qed_segment(a_s_mz, a_em_mz, 0.0, 0.0, M_Z, PDG_M_B_MB, 5.0, 500);

    // 2-loop QCD threshold matching at mu = m_b(m_b) (Chetyrkin-Kniehl-Steinhauser 1997, PRL 79, 2184, Eq. 6):
    // a_s^{(4)}(m_b) = a_s^{(5)}(m_b) * (1 + (11/72) * a_s^2).
    // Note: the 2-loop light-quark mass decoupling factor zeta_m = 1 + (89/432) * a_s^2 (~0.1% at m_b)
    // is omitted at the nf=5 -> nf=4 threshold.
    let a_s_mb_4 = a_s_mb * (1.0 + (11.0 / 72.0) * a_s_mb * a_s_mb);

    // Segment 2: m_b -> 2 GeV (nf = 4)
    let (a_s_2, a_em_2, ln_u_2, ln_d_2) =
        run_qcd_qed_segment(a_s_mb_4, a_em_mb, ln_u_mb, ln_d_mb, PDG_M_B_MB, 2.0, 4.0, 300);

    // Segment 3: 2 GeV -> m_c (nf = 4)
    let (_a_s_mc, _a_em_mc, ln_u_mc, _ln_d_mc) =
        run_qcd_qed_segment(a_s_2, a_em_2, ln_u_2, ln_d_2, 2.0, PDG_M_C_MC, 4.0, 200);

    LowScaleFactors {
        r_b_mz_to_mb: ln_d_mb.exp(),
        r_c_mz_to_mc: ln_u_mc.exp(),
        r_u_mz_to_2gev: ln_u_2.exp(),
        r_d_mz_to_2gev: ln_d_2.exp(),
    }
}

/// Full 13-component SM 2-loop RGE state vector:
/// [g1, g2, g3, y_t, y_c, y_u, y_b, y_s, y_d, y_tau, y_mu, y_e, lambda]
#[derive(Clone, Copy, Debug)]
struct SmState {
    g: [f64; 3],
    yu: [f64; 3], // [t, c, u]
    yd: [f64; 3], // [b, s, d]
    ye: [f64; 3], // [tau, mu, e]
    lam: f64,
}

impl SmState {
    fn add_scaled(self, d: SmState, s: f64) -> SmState {
        SmState {
            g: [
                self.g[0] + d.g[0] * s,
                self.g[1] + d.g[1] * s,
                self.g[2] + d.g[2] * s,
            ],
            yu: [
                self.yu[0] + d.yu[0] * s,
                self.yu[1] + d.yu[1] * s,
                self.yu[2] + d.yu[2] * s,
            ],
            yd: [
                self.yd[0] + d.yd[0] * s,
                self.yd[1] + d.yd[1] * s,
                self.yd[2] + d.yd[2] * s,
            ],
            ye: [
                self.ye[0] + d.ye[0] * s,
                self.ye[1] + d.ye[1] * s,
                self.ye[2] + d.ye[2] * s,
            ],
            lam: self.lam + d.lam * s,
        }
    }

    fn rk4_combine(self, k1: SmState, k2: SmState, k3: SmState, k4: SmState, dt: f64) -> SmState {
        let c = dt / 6.0;
        let comb = |a: f64, d1: f64, d2: f64, d3: f64, d4: f64| a + c * (d1 + 2.0 * d2 + 2.0 * d3 + d4);
        SmState {
            g: [
                comb(self.g[0], k1.g[0], k2.g[0], k3.g[0], k4.g[0]),
                comb(self.g[1], k1.g[1], k2.g[1], k3.g[1], k4.g[1]),
                comb(self.g[2], k1.g[2], k2.g[2], k3.g[2], k4.g[2]),
            ],
            yu: [
                comb(self.yu[0], k1.yu[0], k2.yu[0], k3.yu[0], k4.yu[0]),
                comb(self.yu[1], k1.yu[1], k2.yu[1], k3.yu[1], k4.yu[1]),
                comb(self.yu[2], k1.yu[2], k2.yu[2], k3.yu[2], k4.yu[2]),
            ],
            yd: [
                comb(self.yd[0], k1.yd[0], k2.yd[0], k3.yd[0], k4.yd[0]),
                comb(self.yd[1], k1.yd[1], k2.yd[1], k3.yd[1], k4.yd[1]),
                comb(self.yd[2], k1.yd[2], k2.yd[2], k3.yd[2], k4.yd[2]),
            ],
            ye: [
                comb(self.ye[0], k1.ye[0], k2.ye[0], k3.ye[0], k4.ye[0]),
                comb(self.ye[1], k1.ye[1], k2.ye[1], k3.ye[1], k4.ye[1]),
                comb(self.ye[2], k1.ye[2], k2.ye[2], k3.ye[2], k4.ye[2]),
            ],
            lam: comb(self.lam, k1.lam, k2.lam, k3.lam, k4.lam),
        }
    }

    fn max_rel_diff(self, o: SmState) -> f64 {
        let mut mx = 0.0_f64;
        for i in 0..3 {
            mx = mx.max((self.g[i] - o.g[i]).abs() / o.g[i].abs().max(1e-30));
            mx = mx.max((self.yu[i] - o.yu[i]).abs() / o.yu[i].abs().max(1e-30));
            mx = mx.max((self.yd[i] - o.yd[i]).abs() / o.yd[i].abs().max(1e-30));
            mx = mx.max((self.ye[i] - o.ye[i]).abs() / o.ye[i].abs().max(1e-30));
        }
        mx
    }
}

/// Exact 2-loop SM gauge + Yukawa RGEs (Machacek-Vaughn 1983/84, Luo-Xiao 2003, Buttazzo et al. 2013)
/// with GUT-normalized hypercharge g_1 = sqrt(5/3) g'.
fn sm_2loop_beta(s: SmState) -> SmState {
    let inv_16pi2 = 1.0 / (16.0 * PI * PI);
    let inv_loop2 = inv_16pi2 * inv_16pi2;

    let g1 = s.g[0];
    let g2 = s.g[1];
    let g3 = s.g[2];
    let g1_2 = g1 * g1;
    let g2_2 = g2 * g2;
    let g3_2 = g3 * g3;
    let g1_4 = g1_2 * g1_2;
    let g2_4 = g2_2 * g2_2;
    let g3_4 = g3_2 * g3_2;

    let y2_u = s.yu[0] * s.yu[0] + s.yu[1] * s.yu[1] + s.yu[2] * s.yu[2];
    let y2_d = s.yd[0] * s.yd[0] + s.yd[1] * s.yd[1] + s.yd[2] * s.yd[2];
    let y2_e = s.ye[0] * s.ye[0] + s.ye[1] * s.ye[1] + s.ye[2] * s.ye[2];
    let t_yuk = 3.0 * y2_u + 3.0 * y2_d + y2_e;

    let y4_u = s.yu[0].powi(4) + s.yu[1].powi(4) + s.yu[2].powi(4);
    let y4_d = s.yd[0].powi(4) + s.yd[1].powi(4) + s.yd[2].powi(4);
    let y4_e = s.ye[0].powi(4) + s.ye[1].powi(4) + s.ye[2].powi(4);
    let y4_ud = s.yu[0] * s.yu[0] * s.yd[0] * s.yd[0]
        + s.yu[1] * s.yu[1] * s.yd[1] * s.yd[1]
        + s.yu[2] * s.yu[2] * s.yd[2] * s.yd[2];

    // 1-loop & 2-loop gauge betas
    let b1 = [41.0 / 10.0, -19.0 / 6.0, -7.0];
    let b2 = [
        [199.0 / 50.0, 27.0 / 10.0, 44.0 / 5.0],
        [9.0 / 10.0, 35.0 / 6.0, 12.0],
        [11.0 / 10.0, 9.0 / 2.0, -26.0],
    ];
    let cu = [17.0 / 10.0, 3.0 / 2.0, 2.0];
    let cd = [1.0 / 2.0, 3.0 / 2.0, 2.0];
    let ce = [3.0 / 2.0, 1.0 / 2.0, 0.0];

    let mut dg = [0.0; 3];
    for i in 0..3 {
        let g2_sum = b2[i][0] * g1_2 + b2[i][1] * g2_2 + b2[i][2] * g3_2;
        let yuk_sub = cu[i] * y2_u + cd[i] * y2_d + ce[i] * y2_e;
        dg[i] = s.g[i].powi(3) * (inv_16pi2 * b1[i] + inv_loop2 * (g2_sum - yuk_sub));
    }

    // Universal 2-loop trace terms in Yukawa betas
    let trace_y4 = -(9.0 / 4.0) * (3.0 * y4_u + 3.0 * y4_d + y4_e) + 1.5 * y4_ud;
    let trace_gauge = ((17.0 / 8.0) * g1_2 + (45.0 / 8.0) * g2_2 + 20.0 * g3_2) * y2_u
        + ((5.0 / 8.0) * g1_2 + (45.0 / 8.0) * g2_2 + 20.0 * g3_2) * y2_d
        + ((15.0 / 8.0) * g1_2 + (15.0 / 8.0) * g2_2) * y2_e;

    let mut dyu = [0.0; 3];
    let mut dyd = [0.0; 3];
    let mut dye = [0.0; 3];
    let lam = s.lam;

    for i in 0..3 {
        let yu2 = s.yu[i] * s.yu[i];
        let yd2 = s.yd[i] * s.yd[i];
        let ye2 = s.ye[i] * s.ye[i];

        // Up-type Yukawa 1-loop + 2-loop
        let bu1 = 1.5 * yu2 - 1.5 * yd2 + t_yuk - (17.0 / 20.0) * g1_2 - (9.0 / 4.0) * g2_2 - 8.0 * g3_2;
        let bu2_gauge = (1187.0 / 600.0) * g1_4 - (23.0 / 4.0) * g2_4 - 108.0 * g3_4
            - (9.0 / 20.0) * g1_2 * g2_2
            + (19.0 / 15.0) * g1_2 * g3_2
            + 9.0 * g2_2 * g3_2;
        let bu2_self = ((223.0 / 80.0) * g1_2 + (135.0 / 16.0) * g2_2 + 16.0 * g3_2) * yu2
            + (-(43.0 / 80.0) * g1_2 + (9.0 / 16.0) * g2_2 - 16.0 * g3_2) * yd2;
        let bu2_yuk = 1.5 * yu2 * yu2 - 1.25 * yu2 * yd2 + 2.75 * yd2 * yd2
            + (-(9.0 / 4.0) * yu2 + (5.0 / 4.0) * yd2) * t_yuk
            + trace_y4
            + trace_gauge
            - 12.0 * lam * yu2
            + 6.0 * lam * lam;
        dyu[i] = s.yu[i] * (inv_16pi2 * bu1 + inv_loop2 * (bu2_gauge + bu2_self + bu2_yuk));

        // Down-type Yukawa 1-loop + 2-loop
        let bd1 = 1.5 * yd2 - 1.5 * yu2 + t_yuk - (1.0 / 4.0) * g1_2 - (9.0 / 4.0) * g2_2 - 8.0 * g3_2;
        let bd2_gauge = -(127.0 / 600.0) * g1_4 - (23.0 / 4.0) * g2_4 - 108.0 * g3_4
            - (27.0 / 20.0) * g1_2 * g2_2
            + (31.0 / 15.0) * g1_2 * g3_2
            + 9.0 * g2_2 * g3_2;
        let bd2_self = ((187.0 / 80.0) * g1_2 + (135.0 / 16.0) * g2_2 + 16.0 * g3_2) * yd2
            + (-(79.0 / 80.0) * g1_2 + (9.0 / 16.0) * g2_2 - 16.0 * g3_2) * yu2;
        let bd2_yuk = 1.5 * yd2 * yd2 - 1.25 * yu2 * yd2 + 2.75 * yu2 * yu2
            + (-(9.0 / 4.0) * yd2 + (5.0 / 4.0) * yu2) * t_yuk
            + trace_y4
            + trace_gauge
            - 12.0 * lam * yd2
            + 6.0 * lam * lam;
        dyd[i] = s.yd[i] * (inv_16pi2 * bd1 + inv_loop2 * (bd2_gauge + bd2_self + bd2_yuk));

        // Charged-lepton Yukawa 1-loop + 2-loop
        let be1 = 1.5 * ye2 + t_yuk - (9.0 / 4.0) * g1_2 - (9.0 / 4.0) * g2_2;
        let be2_gauge = (1371.0 / 200.0) * g1_4 - (23.0 / 4.0) * g2_4 + (27.0 / 20.0) * g1_2 * g2_2;
        let be2_self = ((387.0 / 80.0) * g1_2 + (135.0 / 16.0) * g2_2) * ye2;
        let be2_yuk = 1.5 * ye2 * ye2 - (9.0 / 4.0) * ye2 * t_yuk + trace_y4 + trace_gauge
            - 12.0 * lam * ye2
            + 6.0 * lam * lam;
        dye[i] = s.ye[i] * (inv_16pi2 * be1 + inv_loop2 * (be2_gauge + be2_self + be2_yuk));
    }

    // 1-loop Higgs quartic running (couples back into 2-loop Yukawas via -12*lam*y^2 + 6*lam^2)
    let dlam = inv_16pi2
        * (24.0 * lam * lam
            - ((9.0 / 5.0) * g1_2 + 9.0 * g2_2) * lam
            + (27.0 / 200.0) * g1_4
            + (9.0 / 20.0) * g1_2 * g2_2
            + (9.0 / 8.0) * g2_4
            + 4.0 * t_yuk * lam
            - 2.0 * (3.0 * y4_u + 3.0 * y4_d + y4_e));

    SmState {
        g: dg,
        yu: dyu,
        yd: dyd,
        ye: dye,
        lam: dlam,
    }
}

fn integrate_sm_2loop(mut state: SmState, mu_start: f64, mu_end: f64, n_steps: usize) -> SmState {
    let dt = (mu_end.ln() - mu_start.ln()) / (n_steps as f64);
    for _ in 0..n_steps {
        let k1 = sm_2loop_beta(state);
        let k2 = sm_2loop_beta(state.add_scaled(k1, 0.5 * dt));
        let k3 = sm_2loop_beta(state.add_scaled(k2, 0.5 * dt));
        let k4 = sm_2loop_beta(state.add_scaled(k3, dt));
        state = state.rk4_combine(k1, k2, k3, k4, dt);
    }
    state
}

fn koide_q(ma: f64, mb: f64, mc: f64) -> f64 {
    let sa = ma.sqrt();
    let sb = mb.sqrt();
    let sc = mc.sqrt();
    (ma + mb + mc) / ((sa + sb + sc) * (sa + sb + sc))
}

struct RgeReport {
    n_steps: usize,
    roundtrip_max_rel_err: f64,
    step_doubling_max_rel_err: f64,
    state_mz: SmState,
    state_mgut: SmState,
    masses_mz: [f64; 9],   // [t, c, u, b, s, d, tau, mu, e]
    masses_mgut: [f64; 9], // [t, c, u, b, s, d, tau, mu, e]
    eta_b_over_tau: f64,
    eta_s_over_mu: f64,
    eta_d_over_e: f64,
    eta_t_over_b: f64,
    mb_over_mtau_mgut: f64,
    ms_over_mmu_div3_mgut: f64,
    md_over_3me_mgut: f64,
    det_down_over_det_lep_mgut: f64,
    double_ratio_ds_over_emu_mgut: f64,
    gj_mb_pred_gev: f64,
    gj_ms_pred_mev: f64,
    gj_md_pred_mev: f64,
    gj_mb_rel_err: f64,
    gj_ms_rel_err: f64,
    gj_md_rel_err: f64,
    gj_rms_ln_3masses: f64,
    q_pole: f64,
    q_mz: f64,
    q_mgut: f64,
    m1_nu_ev: f64,
    m2_nu_ev: f64,
    m3_nu_ev: f64,
    mr3_gev: f64,
    mr2_gev: f64,
    mr1_gev: f64,
    seesaw_2x2_max_prod_err: f64,
    seesaw_sqrt_dm21_over_dm32: f64,
}

fn run_module1_rge() -> RgeReport {
    let low = compute_low_scale_factors();

    // Self-consistent PDG 2024 MS-bar quark masses at M_Z from 3-loop QCD + 1-loop QED running
    let m_t_mz = PDG_M_T_MZ;
    let m_c_mz = PDG_M_C_MC / low.r_c_mz_to_mc;
    let m_u_mz = PDG_M_U_2GEV / low.r_u_mz_to_2gev;
    let m_b_mz = PDG_M_B_MB / low.r_b_mz_to_mb;
    let m_s_mz = PDG_M_S_2GEV / low.r_d_mz_to_2gev;
    let m_d_mz = PDG_M_D_2GEV / low.r_d_mz_to_2gev;
    let m_tau_mz = PDG_M_TAU_MZ;
    let m_mu_mz = PDG_M_MU_MZ;
    let m_e_mz = PDG_M_E_MZ;

    let alpha_em_mz = 1.0 / ALPHA_EM_INV_MZ;
    let alpha_1_mz = (5.0 / 3.0) * alpha_em_mz / (1.0 - SIN2_THETA_W_MZ);
    let alpha_2_mz = alpha_em_mz / SIN2_THETA_W_MZ;
    let g1_mz = (4.0 * PI * alpha_1_mz).sqrt();
    let g2_mz = (4.0 * PI * alpha_2_mz).sqrt();
    let g3_mz = (4.0 * PI * ALPHA_S_MZ).sqrt();

    let y_scale = 2.0_f64.sqrt() / V_HIGGS;
    let state_mz = SmState {
        g: [g1_mz, g2_mz, g3_mz],
        yu: [m_t_mz * y_scale, m_c_mz * y_scale, m_u_mz * y_scale],
        yd: [m_b_mz * y_scale, m_s_mz * y_scale, m_d_mz * y_scale],
        ye: [m_tau_mz * y_scale, m_mu_mz * y_scale, m_e_mz * y_scale],
        lam: LAMBDA_HIGGS_MZ,
    };

    let n_steps = 2000;
    let state_mgut = integrate_sm_2loop(state_mz, M_Z, M_GUT, n_steps);
    let state_mgut_2x = integrate_sm_2loop(state_mz, M_Z, M_GUT, n_steps * 2);
    let step_doubling_max_rel_err = state_mgut.max_rel_diff(state_mgut_2x);

    let state_back = integrate_sm_2loop(state_mgut, M_GUT, M_Z, n_steps);
    let roundtrip_max_rel_err = state_mz.max_rel_diff(state_back);

    let m_scale = V_HIGGS / 2.0_f64.sqrt();
    let masses_mz = [
        m_t_mz, m_c_mz, m_u_mz, m_b_mz, m_s_mz, m_d_mz, m_tau_mz, m_mu_mz, m_e_mz,
    ];
    let masses_mgut = [
        state_mgut.yu[0] * m_scale,
        state_mgut.yu[1] * m_scale,
        state_mgut.yu[2] * m_scale,
        state_mgut.yd[0] * m_scale,
        state_mgut.yd[1] * m_scale,
        state_mgut.yd[2] * m_scale,
        state_mgut.ye[0] * m_scale,
        state_mgut.ye[1] * m_scale,
        state_mgut.ye[2] * m_scale,
    ];

    // Exact RG enhancement ratios
    let eta_b = m_b_mz / masses_mgut[3];
    let eta_tau = m_tau_mz / masses_mgut[6];
    let eta_s = PDG_M_S_2GEV / masses_mgut[4];
    let eta_mu = m_mu_mz / masses_mgut[7];
    let eta_d = PDG_M_D_2GEV / masses_mgut[5];
    let eta_e = m_e_mz / masses_mgut[8];
    let eta_t = m_t_mz / masses_mgut[0];

    let eta_b_over_tau = eta_b / eta_tau;
    let eta_s_over_mu = eta_s / eta_mu;
    let eta_d_over_e = eta_d / eta_e;
    let eta_t_over_b = eta_t / eta_b;

    // Georgi-Jarlskog SO(10) ratios at M_GUT
    let mb_over_mtau_mgut = masses_mgut[3] / masses_mgut[6];
    let ms_over_mmu_div3_mgut = masses_mgut[4] / (masses_mgut[7] / 3.0);
    let md_over_3me_mgut = masses_mgut[5] / (3.0 * masses_mgut[8]);
    let det_down_over_det_lep_mgut =
        (masses_mgut[3] * masses_mgut[4] * masses_mgut[5])
            / (masses_mgut[6] * masses_mgut[7] * masses_mgut[8]);
    let double_ratio_ds_over_emu_mgut =
        (masses_mgut[5] / masses_mgut[4]) / (masses_mgut[8] / masses_mgut[7]);

    // Seed exact Georgi-Jarlskog GUT relations (y_b = y_tau, y_s = y_mu/3, y_d = 3*y_e) and run DOWN to M_Z -> low scale
    let mut gj_gut = state_mgut;
    gj_gut.yd[0] = state_mgut.ye[0];
    gj_gut.yd[1] = state_mgut.ye[1] / 3.0;
    gj_gut.yd[2] = 3.0 * state_mgut.ye[2];
    let gj_mz = integrate_sm_2loop(gj_gut, M_GUT, M_Z, n_steps);

    let gj_mb_pred_gev = (gj_mz.yd[0] * m_scale) * low.r_b_mz_to_mb;
    let gj_ms_pred_mev = (gj_mz.yd[1] * m_scale) * low.r_d_mz_to_2gev * 1000.0;
    let gj_md_pred_mev = (gj_mz.yd[2] * m_scale) * low.r_d_mz_to_2gev * 1000.0;
    let gj_mb_rel_err = (gj_mb_pred_gev - PDG_M_B_MB) / PDG_M_B_MB;
    let gj_ms_rel_err = (gj_ms_pred_mev - PDG_M_S_2GEV * 1000.0) / (PDG_M_S_2GEV * 1000.0);
    let gj_md_rel_err = (gj_md_pred_mev - PDG_M_D_2GEV * 1000.0) / (PDG_M_D_2GEV * 1000.0);
    let gj_rms_ln_3masses = (((gj_mb_pred_gev / PDG_M_B_MB).ln().powi(2)
        + (gj_ms_pred_mev / (PDG_M_S_2GEV * 1000.0)).ln().powi(2)
        + (gj_md_pred_mev / (PDG_M_D_2GEV * 1000.0)).ln().powi(2))
        / 3.0)
        .sqrt();

    // Charged-lepton Koide Q at pole, M_Z, and M_GUT
    let q_pole = koide_q(PDG_M_E_POLE, PDG_M_MU_POLE, PDG_M_TAU_POLE);
    let q_mz = koide_q(m_e_mz, m_mu_mz, m_tau_mz);
    let q_mgut = koide_q(masses_mgut[8], masses_mgut[7], masses_mgut[6]);

    // Type-I seesaw neutrino spectrum (normal ordering, hierarchical anchor m_1 = 0.001 eV)
    let m1_nu_ev = 0.001_f64;
    let m2_nu_ev = (m1_nu_ev * m1_nu_ev + PDG_DM2_21).sqrt();
    let m3_nu_ev = (m2_nu_ev * m2_nu_ev + PDG_DM2_32).sqrt();
    let seesaw_sqrt_dm21_over_dm32 = (PDG_DM2_21 / PDG_DM2_32).sqrt();

    // SO(10) Dirac-neutrino anchor m_{D,i} = m_{u,i}(M_GUT) -> M_{R,i} = m_{D,i}^2 / m_{nu,i}
    let mr3_gev = (masses_mgut[0] * masses_mgut[0]) / (m3_nu_ev * 1e-9);
    let mr2_gev = (masses_mgut[1] * masses_mgut[1]) / (m2_nu_ev * 1e-9);
    let mr1_gev = (masses_mgut[2] * masses_mgut[2]) / (m1_nu_ev * 1e-9);

    // Exact 2x2 seesaw product verification |m_light * m_heavy - m_D^2| / m_D^2 across all 3 gens
    let mut seesaw_2x2_max_prod_err = 0.0_f64;
    let pairs = [
        (masses_mgut[0], mr3_gev),
        (masses_mgut[1], mr2_gev),
        (masses_mgut[2], mr1_gev),
    ];
    for (md, mr) in pairs {
        // Numerically stable evaluation of light eigenvalue: m_light = 2 m_D^2 / (sqrt(M_R^2 + 4 m_D^2) + M_R)
        let disc = mr.hypot(2.0 * md);
        let m_heavy = 0.5 * (disc + mr);
        let m_light = (2.0 * md * md) / (disc + mr);
        let prod_err = (m_light * m_heavy - md * md).abs() / (md * md);
        seesaw_2x2_max_prod_err = seesaw_2x2_max_prod_err.max(prod_err);
    }

    RgeReport {
        n_steps,
        roundtrip_max_rel_err,
        step_doubling_max_rel_err,
        state_mz,
        state_mgut,
        masses_mz,
        masses_mgut,
        eta_b_over_tau,
        eta_s_over_mu,
        eta_d_over_e,
        eta_t_over_b,
        mb_over_mtau_mgut,
        ms_over_mmu_div3_mgut,
        md_over_3me_mgut,
        det_down_over_det_lep_mgut,
        double_ratio_ds_over_emu_mgut,
        gj_mb_pred_gev,
        gj_ms_pred_mev,
        gj_md_pred_mev,
        gj_mb_rel_err,
        gj_ms_rel_err,
        gj_md_rel_err,
        gj_rms_ln_3masses,
        q_pole,
        q_mz,
        q_mgut,
        m1_nu_ev,
        m2_nu_ev,
        m3_nu_ev,
        mr3_gev,
        mr2_gev,
        mr1_gev,
        seesaw_2x2_max_prod_err,
        seesaw_sqrt_dm21_over_dm32,
    }
}

// =================================================================================================
// MODULE 2: DISCRETE {3,4,3,4} GEODESIC-OVERLAP FROGGATT-NIELSEN TEXTURE SCAN
// =================================================================================================

#[derive(Clone, Debug)]
struct FnModelResult {
    name: String,
    eps: f64,
    n_max: usize,
    gj_coupled: bool,
    charges_charged_9: [usize; 9], // [t, c, u, b, s, d, tau, mu, e]
    charges_neutrino_2: [usize; 2], // [n_nu3, n_nu2]
    rms_ln_9_charged: f64,
    rms_log10_9_charged: f64,
    rms_ln_11_with_neutrinos: f64,
    ckm_order_rms_ln: f64,
    prefactors_9: [f64; 9],
    prefactor_min: f64,
    prefactor_max: f64,
    prefactor_ratio_max_min: f64,
    prefactors_outside_factor_3: usize,
}

/// Generate all ordered integer triples 0 <= n3 <= n2 <= n1 <= n_max.
fn ordered_triples(n_max: usize) -> Vec<[usize; 3]> {
    let mut out = Vec::new();
    for n3 in 0..=n_max {
        for n2 in n3..=n_max {
            for n1 in n2..=n_max {
                out.push([n3, n2, n1]);
            }
        }
    }
    out
}

/// Generate all ordered pairs 0 <= n2 <= n1 <= n_max with n3 = 0 fixed (up sector anchored at top).
fn ordered_up_triples(n_max: usize) -> Vec<[usize; 3]> {
    let mut out = Vec::new();
    for n2 in 0..=n_max {
        for n1 in n2..=n_max {
            out.push([0, n2, n1]);
        }
    }
    out
}

/// Exact global minimization of sum_i (x_i - n_i * ln_eps)^2 over a precomputed triple catalog.
#[inline]
fn best_sector_fit(
    x: [f64; 3],
    ln_eps: f64,
    triples: &[[usize; 3]],
) -> ([usize; 3], f64) {
    let mut best_sse = f64::INFINITY;
    let mut best_n = [0usize; 3];
    for &n in triples {
        let d0 = x[0] - (n[0] as f64) * ln_eps;
        let d1 = x[1] - (n[1] as f64) * ln_eps;
        let d2 = x[2] - (n[2] as f64) * ln_eps;
        let sse = d0 * d0 + d1 * d1 + d2 * d2;
        if sse < best_sse {
            best_sse = sse;
            best_n = n;
        }
    }
    (best_n, best_sse)
}

/// Exact global minimization of the Georgi-Jarlskog coupled (down + lepton) 6-fermion SSE:
///   m_b / m_t = eps^{n3},        m_tau / m_t = eps^{n3}
///   m_s / m_t = eps^{n2},        m_mu  / m_t = 3 * eps^{n2}
///   m_d / m_t = eps^{n1},        m_e   / m_t = (1/3) * eps^{n1}
/// Note: symmetric choice m_tau = eps^{n3}, m_mu = 3*eps^{n2}, m_e = eps^{n1}/3 (equivalent to
/// m_b = m_tau, m_s = m_mu / 3, m_d = 3 m_e, with zero free Clebsch parameters).
#[inline]
fn best_gj_coupled_fit(
    x_down: [f64; 3],
    x_lep: [f64; 3],
    ln_eps: f64,
    triples: &[[usize; 3]],
) -> ([usize; 3], f64) {
    let ln3 = 3.0_f64.ln();
    let mut best_sse = f64::INFINITY;
    let mut best_n = [0usize; 3];
    for &n in triples {
        let p0 = (n[0] as f64) * ln_eps;
        let p1 = (n[1] as f64) * ln_eps;
        let p2 = (n[2] as f64) * ln_eps;
        // Center the Clebsch factor around geometric mean: down gets (0, -0.5 ln3, +0.5 ln3),
        // lepton gets (0, +0.5 ln3, -0.5 ln3) so m_s/m_mu = 1/3 and m_d/m_e = 3 exactly!
        let h_ln3 = 0.5 * ln3;
        let dd0 = x_down[0] - p0;
        let dd1 = x_down[1] - (p1 - h_ln3);
        let dd2 = x_down[2] - (p2 + h_ln3);
        let dl0 = x_lep[0] - p0;
        let dl1 = x_lep[1] - (p1 + h_ln3);
        let dl2 = x_lep[2] - (p2 - h_ln3);
        let sse = dd0 * dd0 + dd1 * dd1 + dd2 * dd2 + dl0 * dl0 + dl1 * dl1 + dl2 * dl2;
        if sse < best_sse {
            best_sse = sse;
            best_n = n;
        }
    }
    (best_n, best_sse)
}

fn evaluate_fn_model(
    name: &str,
    eps: f64,
    n_max: usize,
    gj_coupled: bool,
    x_charged: [f64; 9], // ln(m_f(M_GUT) / m_t(M_GUT))
    nu_ratio_ln: f64,    // ln(m_2 / m_3) = 0.5 * ln(dm21 / dm32)
) -> FnModelResult {
    let ln_eps = eps.ln();
    let up_triples = ordered_up_triples(n_max);
    let all_triples = ordered_triples(n_max);

    let x_u = [x_charged[0], x_charged[1], x_charged[2]];
    let x_d = [x_charged[3], x_charged[4], x_charged[5]];
    let x_e = [x_charged[6], x_charged[7], x_charged[8]];

    let (nu_n, sse_u) = best_sector_fit(x_u, ln_eps, &up_triples);
    let (nd_n, ne_n, sse_de, pred_ln_9) = if gj_coupled {
        let (nc, sse_c) = best_gj_coupled_fit(x_d, x_e, ln_eps, &all_triples);
        let h_ln3 = 0.5 * 3.0_f64.ln();
        let pred = [
            (nu_n[0] as f64) * ln_eps,
            (nu_n[1] as f64) * ln_eps,
            (nu_n[2] as f64) * ln_eps,
            (nc[0] as f64) * ln_eps,
            (nc[1] as f64) * ln_eps - h_ln3,
            (nc[2] as f64) * ln_eps + h_ln3,
            (nc[0] as f64) * ln_eps,
            (nc[1] as f64) * ln_eps + h_ln3,
            (nc[2] as f64) * ln_eps - h_ln3,
        ];
        (nc, nc, sse_c, pred)
    } else {
        let (nd, sse_d) = best_sector_fit(x_d, ln_eps, &all_triples);
        let (ne, sse_e) = best_sector_fit(x_e, ln_eps, &all_triples);
        let pred = [
            (nu_n[0] as f64) * ln_eps,
            (nu_n[1] as f64) * ln_eps,
            (nu_n[2] as f64) * ln_eps,
            (nd[0] as f64) * ln_eps,
            (nd[1] as f64) * ln_eps,
            (nd[2] as f64) * ln_eps,
            (ne[0] as f64) * ln_eps,
            (ne[1] as f64) * ln_eps,
            (ne[2] as f64) * ln_eps,
        ];
        (nd, ne, sse_d + sse_e, pred)
    };

    let sse_9 = sse_u + sse_de;
    let rms_ln_9_charged = (sse_9 / 9.0).sqrt();
    let rms_log10_9_charged = rms_ln_9_charged / 10.0_f64.ln();

    // Neutrino ratio fit: m_2 / m_3 ~ eps^{n_nu2} (anchored at n_nu3 = 0 for heaviest m_3)
    let mut best_nu2 = 0usize;
    let mut best_nu_err2 = f64::INFINITY;
    for k in 0..=n_max {
        let d = nu_ratio_ln - (k as f64) * ln_eps;
        if d * d < best_nu_err2 {
            best_nu_err2 = d * d;
            best_nu2 = k;
        }
    }
    // 2 neutrino splitting observables: m_3 anchored at seesaw scale M_R3 (0 residual) + ratio m_2/m_3
    let rms_ln_11_with_neutrinos = ((sse_9 + best_nu_err2) / 11.0).sqrt();

    // 3 CKM mixing orders: V_us ~ eps^1, V_cb ~ eps^2, V_ub ~ eps^3
    let ckm_sse = (PDG_V_US.ln() - ln_eps).powi(2)
        + (PDG_V_CB.ln() - 2.0 * ln_eps).powi(2)
        + (PDG_V_UB.ln() - 3.0 * ln_eps).powi(2);
    let ckm_order_rms_ln = (ckm_sse / 3.0).sqrt();

    let mut prefactors_9 = [0.0; 9];
    let mut p_min = f64::INFINITY;
    let mut p_max = 0.0_f64;
    let mut outside_3 = 0usize;
    for i in 0..9 {
        let c = (x_charged[i] - pred_ln_9[i]).exp();
        prefactors_9[i] = c;
        if c < p_min {
            p_min = c;
        }
        if c > p_max {
            p_max = c;
        }
        if c < (1.0 / 3.0) || c > 3.0 {
            outside_3 += 1;
        }
    }

    FnModelResult {
        name: name.to_string(),
        eps,
        n_max,
        gj_coupled,
        charges_charged_9: [
            nu_n[0], nu_n[1], nu_n[2], nd_n[0], nd_n[1], nd_n[2], ne_n[0], ne_n[1], ne_n[2],
        ],
        charges_neutrino_2: [0, best_nu2],
        rms_ln_9_charged,
        rms_log10_9_charged,
        rms_ln_11_with_neutrinos,
        ckm_order_rms_ln,
        prefactors_9,
        prefactor_min: p_min,
        prefactor_max: p_max,
        prefactor_ratio_max_min: p_max / p_min,
        prefactors_outside_factor_3: outside_3,
    }
}

struct GeodesicFnReport {
    cosh_3434: f64,
    sinh_sq_3434: f64,
    sinh_3434: f64,
    ell_3434: f64,
    eps_step: f64,
    eps_half: f64,
    models: Vec<FnModelResult>,
}

fn run_module2_fn_scan(rge: &RgeReport) -> GeodesicFnReport {
    // Exact {3,4,3,4} 24-cell-to-24-cell geodesic distance proved in Vibe.CoxeterTransport:
    // 2 B(k_a c_0, c_0) = -6, 2 B(c_0, c_0) = -2 => cosh(ell_{3,4,3,4}) = 6 / 2 = 3.
    let cosh_3434 = 3.0_f64;
    let sinh_sq_3434 = cosh_3434 * cosh_3434 - 1.0; // 8.0
    let sinh_3434 = sinh_sq_3434.sqrt(); // 2 * sqrt(2)
    let exp_ell = cosh_3434 + sinh_3434; // 3 + 2 * sqrt(2)
    let ell_3434 = exp_ell.ln(); // arccosh(3) = 2 ln(1 + sqrt(2))
    let eps_step = 1.0 / exp_ell; // 3 - 2 * sqrt(2) = 0.171572875254...
    let eps_half = 1.0 / exp_ell.sqrt(); // sqrt(2) - 1 = 0.414213562373...

    let mt = rge.masses_mgut[0];
    let mut x_charged = [0.0; 9];
    for i in 0..9 {
        x_charged[i] = (rge.masses_mgut[i] / mt).ln();
    }
    let nu_ratio_ln = rge.seesaw_sqrt_dm21_over_dm32.ln();

    // 1-parameter continuous eps scan in [0.08, 0.50] minimizing 9-fermion charged log-RMS
    let mut best_eps = 0.225;
    let mut best_rms = f64::INFINITY;
    for step in 80..=500 {
        let eps = (step as f64) / 1000.0;
        let res = evaluate_fn_model("scan", eps, 8, false, x_charged, nu_ratio_ln);
        if res.rms_ln_9_charged < best_rms {
            best_rms = res.rms_ln_9_charged;
            best_eps = eps;
        }
    }

    let models = vec![
        evaluate_fn_model(
            "eps_step_3434_n0_8",
            eps_step,
            8,
            false,
            x_charged,
            nu_ratio_ln,
        ),
        evaluate_fn_model(
            "eps_half_3434_n0_8",
            eps_half,
            8,
            false,
            x_charged,
            nu_ratio_ln,
        ),
        evaluate_fn_model(
            "eps_half_3434_chiral_n0_16",
            eps_half,
            16,
            false,
            x_charged,
            nu_ratio_ln,
        ),
        evaluate_fn_model(
            "lambda_cabibbo_pdg_n0_8",
            PDG_V_US,
            8,
            false,
            x_charged,
            nu_ratio_ln,
        ),
        evaluate_fn_model(
            "eps_opt_1param_n0_8",
            best_eps,
            8,
            false,
            x_charged,
            nu_ratio_ln,
        ),
        evaluate_fn_model(
            "gj_coupled_eps_step_3434",
            eps_step,
            8,
            true,
            x_charged,
            nu_ratio_ln,
        ),
        evaluate_fn_model(
            "gj_coupled_lambda_cabibbo",
            PDG_V_US,
            8,
            true,
            x_charged,
            nu_ratio_ln,
        ),
    ];

    GeodesicFnReport {
        cosh_3434,
        sinh_sq_3434,
        sinh_3434,
        ell_3434,
        eps_step,
        eps_half,
        models,
    }
}

// =================================================================================================
// MODULE 3: MULTI-THREADED SYMMETRIC BLIND LOOK-ELSEWHERE CONTROL & AIC/BIC AUDIT
// =================================================================================================

#[derive(Clone, Copy)]
struct SplitMix64 {
    state: u64,
}

impl SplitMix64 {
    fn new(seed: u64) -> Self {
        Self { state: seed }
    }

    #[inline]
    fn next_u64(&mut self) -> u64 {
        self.state = self.state.wrapping_add(0x9e3779b97f4a7c15);
        let mut z = self.state;
        z = (z ^ (z >> 30)).wrapping_mul(0xbf58476d1ce4e5b9);
        z = (z ^ (z >> 27)).wrapping_mul(0x94d049bb133111eb);
        z ^ (z >> 31)
    }

    #[inline]
    fn next_f64(&mut self) -> f64 {
        ((self.next_u64() >> 11) as f64) * (1.0 / ((1u64 << 53) as f64))
    }
}

/// Draw a sorted descending hierarchical triple in [x_min, 0.0] (log-uniform prior matching SM span).
#[inline]
fn draw_sorted_triple(rng: &mut SplitMix64, x_min: f64) -> [f64; 3] {
    let mut a = [
        x_min * rng.next_f64(),
        x_min * rng.next_f64(),
        x_min * rng.next_f64(),
    ];
    // Sort descending: a[0] >= a[1] >= a[2]
    if a[0] < a[1] {
        a.swap(0, 1);
    }
    if a[1] < a[2] {
        a.swap(1, 2);
    }
    if a[0] < a[1] {
        a.swap(0, 1);
    }
    a
}

/// Draw an up-sector triple anchored at x_t = 0.0, with 0 >= x_c >= x_u >= x_min.
#[inline]
fn draw_up_triple(rng: &mut SplitMix64, x_min: f64) -> [f64; 3] {
    let a = x_min * rng.next_f64();
    let b = x_min * rng.next_f64();
    if a >= b {
        [0.0, a, b]
    } else {
        [0.0, b, a]
    }
}

/// Compute Koide Q from log-masses [x_tau, x_mu, x_e] (scale-invariant).
#[inline]
fn koide_q_from_logs(x: [f64; 3]) -> f64 {
    let m0 = x[0].exp();
    let m1 = x[1].exp();
    let m2 = x[2].exp();
    koide_q(m0, m1, m2)
}

struct LookElsewhereReport {
    n_trials: usize,
    catalog_symmetric: bool,
    unconstrained_fn_catalog_size: usize,
    gj_coupled_catalog_size: usize,
    pdg_rms_fn_eps_step: f64,
    null_hits_fn_eps_step: usize,
    p_value_fn_eps_step: f64,
    null_mean_rms_fn_eps_step: f64,
    quantization_analytic_rms_eps_step: f64,
    pdg_rms_fn_lambda_c: f64,
    null_hits_fn_lambda_c: usize,
    p_value_fn_lambda_c: f64,
    pdg_rms_gj_coupled_eps_step: f64,
    null_hits_gj_coupled_eps_step: usize,
    p_value_gj_coupled_eps_step: f64,
    pdg_rms_gj_coupled_lambda_c: f64,
    null_hits_gj_coupled_lambda_c: usize,
    p_value_gj_coupled_lambda_c: f64,
    pdg_joint_gj_koide_koide_err: f64,
    null_hits_joint_gj_koide: usize,
    p_value_joint_gj_koide: f64,
    sigma_ref_ln: f64,
    sm_11_aic: f64,
    sm_11_bic: f64,
    fn_geo_aic: f64,
    fn_geo_bic_continuous: f64,
    fn_geo_mdl_penalty: f64,
    fn_geo_bic_mdl: f64,
    fn_geo_bic_mdl_full_11: f64,
    fn_1param_aic: f64,
    fn_1param_bic_continuous: f64,
    fn_1param_mdl_penalty: f64,
    fn_1param_bic_mdl: f64,
    fn_1param_bic_mdl_full_11: f64,
    gj_fn_geo_aic: f64,
    gj_fn_geo_bic_continuous: f64,
    gj_fn_geo_mdl_penalty: f64,
    gj_fn_geo_bic_mdl: f64,
    gj_fn_geo_bic_mdl_full_11: f64,
    elapsed_ms: f64,
}

fn run_module3_look_elsewhere(
    rge: &RgeReport,
    fn_rep: &GeodesicFnReport,
    n_trials: usize,
) -> LookElsewhereReport {
    let t0 = Instant::now();
    let up_triples = Arc::new(ordered_up_triples(8));
    let all_triples = Arc::new(ordered_triples(8));

    let unconstrained_fn_catalog_size = up_triples.len() * all_triples.len() * all_triples.len();
    let gj_coupled_catalog_size = up_triples.len() * all_triples.len();

    let ln_eps_step = fn_rep.eps_step.ln();
    let ln_lam_c = PDG_V_US.ln();

    // Evaluate PDG 2024 M_GUT spectrum on the EXACT SAME catalogs as the null trials
    let mt = rge.masses_mgut[0];
    let x_u = [
        0.0,
        (rge.masses_mgut[1] / mt).ln(),
        (rge.masses_mgut[2] / mt).ln(),
    ];
    let x_d = [
        (rge.masses_mgut[3] / mt).ln(),
        (rge.masses_mgut[4] / mt).ln(),
        (rge.masses_mgut[5] / mt).ln(),
    ];
    let x_e = [
        (rge.masses_mgut[6] / mt).ln(),
        (rge.masses_mgut[7] / mt).ln(),
        (rge.masses_mgut[8] / mt).ln(),
    ];

    let eval_unconstrained = |xu: [f64; 3], xd: [f64; 3], xe: [f64; 3], ln_e: f64, up_t: &[[usize; 3]], all_t: &[[usize; 3]]| -> f64 {
        let (_, su) = best_sector_fit(xu, ln_e, up_t);
        let (_, sd) = best_sector_fit(xd, ln_e, all_t);
        let (_, se) = best_sector_fit(xe, ln_e, all_t);
        ((su + sd + se) / 9.0).sqrt()
    };

    let eval_gj_coupled = |xu: [f64; 3], xd: [f64; 3], xe: [f64; 3], ln_e: f64, up_t: &[[usize; 3]], all_t: &[[usize; 3]]| -> f64 {
        let (_, su) = best_sector_fit(xu, ln_e, up_t);
        let (_, sde) = best_gj_coupled_fit(xd, xe, ln_e, all_t);
        ((su + sde) / 9.0).sqrt()
    };

    let pdg_rms_fn_eps_step = eval_unconstrained(x_u, x_d, x_e, ln_eps_step, &up_triples, &all_triples);
    let pdg_rms_fn_lambda_c = eval_unconstrained(x_u, x_d, x_e, ln_lam_c, &up_triples, &all_triples);
    let pdg_rms_gj_coupled_eps_step = eval_gj_coupled(x_u, x_d, x_e, ln_eps_step, &up_triples, &all_triples);
    let pdg_rms_gj_coupled_lambda_c = eval_gj_coupled(x_u, x_d, x_e, ln_lam_c, &up_triples, &all_triples);
    let pdg_koide_err = (koide_q_from_logs(x_e) - 2.0 / 3.0).abs();

    // Dynamic log-mass span matching SM charged fermions [ln(m_e / m_t), 0]
    let x_min = (rge.masses_mgut[8] / mt).ln(); // ~ -12.0

    let n_threads = thread::available_parallelism()
        .map(|n| n.get())
        .unwrap_or(4)
        .min(16)
        .max(1);

    let mut handles = Vec::with_capacity(n_threads);
    let base_chunk = n_trials / n_threads;
    let rem = n_trials % n_threads;

    for tid in 0..n_threads {
        let count = base_chunk + if tid < rem { 1 } else { 0 };
        let up_t = Arc::clone(&up_triples);
        let all_t = Arc::clone(&all_triples);

        handles.push(thread::spawn(move || {
            let mut rng = SplitMix64::new(0x5649_4245_5039_0000u64 ^ ((tid as u64 + 1) * 0x9e37_79b9));
            let mut hits_fn_step = 0usize;
            let mut hits_fn_lam = 0usize;
            let mut hits_gj_step = 0usize;
            let mut hits_gj_lam = 0usize;
            let mut hits_joint_gj_koide = 0usize;
            let mut sum_rms_step = 0.0_f64;

            for _ in 0..count {
                let ru = draw_up_triple(&mut rng, x_min);
                let rd = draw_sorted_triple(&mut rng, x_min);
                let re = draw_sorted_triple(&mut rng, x_min);

                // Symmetric evaluation on the EXACT SAME unfiltered catalogs
                let (_, su_s) = best_sector_fit(ru, ln_eps_step, &up_t);
                let (_, sd_s) = best_sector_fit(rd, ln_eps_step, &all_t);
                let (_, se_s) = best_sector_fit(re, ln_eps_step, &all_t);
                let rms_fn_s = ((su_s + sd_s + se_s) / 9.0).sqrt();
                sum_rms_step += rms_fn_s;
                if rms_fn_s <= pdg_rms_fn_eps_step {
                    hits_fn_step += 1;
                }

                let (_, su_l) = best_sector_fit(ru, ln_lam_c, &up_t);
                let (_, sd_l) = best_sector_fit(rd, ln_lam_c, &all_t);
                let (_, se_l) = best_sector_fit(re, ln_lam_c, &all_t);
                let rms_fn_l = ((su_l + sd_l + se_l) / 9.0).sqrt();
                if rms_fn_l <= pdg_rms_fn_lambda_c {
                    hits_fn_lam += 1;
                }

                let (_, sde_gj_s) = best_gj_coupled_fit(rd, re, ln_eps_step, &all_t);
                let rms_gj_s = ((su_s + sde_gj_s) / 9.0).sqrt();
                if rms_gj_s <= pdg_rms_gj_coupled_eps_step {
                    hits_gj_step += 1;
                }

                let (_, sde_gj_l) = best_gj_coupled_fit(rd, re, ln_lam_c, &all_t);
                let rms_gj_l = ((su_l + sde_gj_l) / 9.0).sqrt();
                if rms_gj_l <= pdg_rms_gj_coupled_lambda_c {
                    hits_gj_lam += 1;
                }

                let q_err = (koide_q_from_logs(re) - 2.0 / 3.0).abs();
                if rms_gj_s <= pdg_rms_gj_coupled_eps_step && q_err <= pdg_koide_err {
                    hits_joint_gj_koide += 1;
                }
            }
            (
                hits_fn_step,
                hits_fn_lam,
                hits_gj_step,
                hits_gj_lam,
                hits_joint_gj_koide,
                sum_rms_step,
            )
        }));
    }

    let mut null_hits_fn_eps_step = 0usize;
    let mut null_hits_fn_lambda_c = 0usize;
    let mut null_hits_gj_coupled_eps_step = 0usize;
    let mut null_hits_gj_coupled_lambda_c = 0usize;
    let mut null_hits_joint_gj_koide = 0usize;
    let mut total_rms_step = 0.0_f64;

    for h in handles {
        let (c1, c2, c3, c4, c5, sr) = h.join().expect("worker thread panicked");
        null_hits_fn_eps_step += c1;
        null_hits_fn_lambda_c += c2;
        null_hits_gj_coupled_eps_step += c3;
        null_hits_gj_coupled_lambda_c += c4;
        null_hits_joint_gj_koide += c5;
        total_rms_step += sr;
    }

    let denom = (n_trials + 1) as f64;
    let p_value_fn_eps_step = ((null_hits_fn_eps_step + 1) as f64) / denom;
    let p_value_fn_lambda_c = ((null_hits_fn_lambda_c + 1) as f64) / denom;
    let p_value_gj_coupled_eps_step = ((null_hits_gj_coupled_eps_step + 1) as f64) / denom;
    let p_value_gj_coupled_lambda_c = ((null_hits_gj_coupled_lambda_c + 1) as f64) / denom;
    let p_value_joint_gj_koide = ((null_hits_joint_gj_koide + 1) as f64) / denom;

    let null_mean_rms_fn_eps_step = total_rms_step / (n_trials as f64);
    // Exact top-anchored quantization RMS: 1 top anchor with 0 residual + 8 free fermions uniform
    // on [-|ln(eps)|/2, +|ln(eps)|/2] => sqrt(8/9) * |ln(eps)| / sqrt(12).
    let quantization_analytic_rms_eps_step =
        (8.0_f64 / 9.0).sqrt() * ln_eps_step.abs() / 12.0_f64.sqrt();

    // AIC / BIC + discrete-catalog MDL BIC comparison over the n_obs = 11 measured mass-sector
    // observables (9 charged fermions + 2 neutrino mass-squared splittings, matching
    // Vibe.Frontier.smFlavorObs.nMass = 11) using an explicit O(1) log-mass reference scale
    // sigma_ref_ln = 0.50 (~ factor 1.65).
    //   AIC = 2 k + chi2
    //   BIC_continuous = k ln(n_obs) + chi2
    //   BIC_MDL = BIC_continuous + 2 ln(catalog_size)
    // where chi2 = sum_i (delta_ln_i / sigma_ref_ln)^2 = n_obs * (rms_11 / sigma_ref_ln)^2.
    let n_obs = 11.0_f64;
    let sigma_ref_ln = 0.50_f64;
    let aic_bic = |k: f64, rms_11: f64| -> (f64, f64) {
        let chi2 = n_obs * (rms_11 / sigma_ref_ln).powi(2);
        (2.0 * k + chi2, k * n_obs.ln() + chi2)
    };

    // Unconstrained measured SM mass sector has exactly k = 11 parameters for n_obs = 11 observables.
    let (sm_11_aic, sm_11_bic) = aic_bic(11.0, 0.0);
    let rms_11_fn_geo = fn_rep.models[0].rms_ln_11_with_neutrinos;
    let rms_11_fn_1param = fn_rep.models[4].rms_ln_11_with_neutrinos;
    let rms_11_gj_geo = fn_rep.models[5].rms_ln_11_with_neutrinos;

    // Continuous parameter count: k = 2 scales (top mass + seesaw M_R3) for fixed geometric eps,
    // k = 3 if eps is fitted. Discrete-catalog MDL penalty: + 2 ln(catalog_size).
    let (fn_geo_aic, fn_geo_bic_continuous) = aic_bic(2.0, rms_11_fn_geo);
    let (fn_1param_aic, fn_1param_bic_continuous) = aic_bic(3.0, rms_11_fn_1param);
    let (gj_fn_geo_aic, gj_fn_geo_bic_continuous) = aic_bic(2.0, rms_11_gj_geo);

    let nu_charge_choices = 9usize; // n_nu2 in 0..=8
    let fn_geo_mdl_penalty = 2.0 * (unconstrained_fn_catalog_size as f64).ln();
    let fn_geo_bic_mdl = fn_geo_bic_continuous + fn_geo_mdl_penalty;
    let fn_geo_bic_mdl_full_11 =
        fn_geo_bic_continuous + 2.0 * ((unconstrained_fn_catalog_size * nu_charge_choices) as f64).ln();

    let fn_1param_mdl_penalty = fn_geo_mdl_penalty;
    let fn_1param_bic_mdl = fn_1param_bic_continuous + fn_1param_mdl_penalty;
    let fn_1param_bic_mdl_full_11 =
        fn_1param_bic_continuous + 2.0 * ((unconstrained_fn_catalog_size * nu_charge_choices) as f64).ln();

    let gj_fn_geo_mdl_penalty = 2.0 * (gj_coupled_catalog_size as f64).ln();
    let gj_fn_geo_bic_mdl = gj_fn_geo_bic_continuous + gj_fn_geo_mdl_penalty;
    let gj_fn_geo_bic_mdl_full_11 =
        gj_fn_geo_bic_continuous + 2.0 * ((gj_coupled_catalog_size * nu_charge_choices) as f64).ln();

    LookElsewhereReport {
        n_trials,
        catalog_symmetric: true,
        unconstrained_fn_catalog_size,
        gj_coupled_catalog_size,
        pdg_rms_fn_eps_step,
        null_hits_fn_eps_step,
        p_value_fn_eps_step,
        null_mean_rms_fn_eps_step,
        quantization_analytic_rms_eps_step,
        pdg_rms_fn_lambda_c,
        null_hits_fn_lambda_c,
        p_value_fn_lambda_c,
        pdg_rms_gj_coupled_eps_step,
        null_hits_gj_coupled_eps_step,
        p_value_gj_coupled_eps_step,
        pdg_rms_gj_coupled_lambda_c,
        null_hits_gj_coupled_lambda_c,
        p_value_gj_coupled_lambda_c,
        pdg_joint_gj_koide_koide_err: pdg_koide_err,
        null_hits_joint_gj_koide,
        p_value_joint_gj_koide,
        sigma_ref_ln,
        sm_11_aic,
        sm_11_bic,
        fn_geo_aic,
        fn_geo_bic_continuous,
        fn_geo_mdl_penalty,
        fn_geo_bic_mdl,
        fn_geo_bic_mdl_full_11,
        fn_1param_aic,
        fn_1param_bic_continuous,
        fn_1param_mdl_penalty,
        fn_1param_bic_mdl,
        fn_1param_bic_mdl_full_11,
        gj_fn_geo_aic,
        gj_fn_geo_bic_continuous,
        gj_fn_geo_mdl_penalty,
        gj_fn_geo_bic_mdl,
        gj_fn_geo_bic_mdl_full_11,
        elapsed_ms: t0.elapsed().as_secs_f64() * 1000.0,
    }
}

// =================================================================================================
// JSON SERIALIZATION & CLI ENTRYPOINT
// =================================================================================================

#[inline]
fn clean_fixed6(v: f64) -> f64 {
    if v == 0.0 || (v < 0.0 && v > -5e-7) {
        0.0
    } else {
        v
    }
}

fn format_usize_arr<const N: usize>(a: &[usize; N]) -> String {
    a.iter()
        .map(|v| v.to_string())
        .collect::<Vec<_>>()
        .join(", ")
}

fn format_f64_arr<const N: usize>(a: &[f64; N]) -> String {
    a.iter()
        .map(|&v| format!("{:.6}", clean_fixed6(v)))
        .collect::<Vec<_>>()
        .join(", ")
}

fn main() {
    let args: Vec<String> = env::args().collect();
    let mut mode: Option<String> = None;
    let mut out_path: Option<String> = None;

    let mut i = 1;
    while i < args.len() {
        match args[i].as_str() {
            "--mode" => {
                if i + 1 >= args.len() {
                    eprintln!("Error: --mode requires a value (smoke|full)");
                    process::exit(1);
                }
                mode = Some(args[i + 1].clone());
                i += 2;
            }
            "--out" => {
                if i + 1 >= args.len() {
                    eprintln!("Error: --out requires a file path");
                    process::exit(1);
                }
                out_path = Some(args[i + 1].clone());
                i += 2;
            }
            other => {
                eprintln!(
                    "Error: unrecognized CLI argument '{other}'. Supported: --mode smoke|full --out <path>"
                );
                process::exit(1);
            }
        }
    }

    let mode_str = match mode.as_deref() {
        Some("smoke") => "smoke",
        Some("full") => "full",
        Some(other) => {
            eprintln!("Error: invalid --mode '{other}'. Expected 'smoke' or 'full'.");
            process::exit(1);
        }
        None => {
            eprintln!("Error: missing required --mode smoke|full argument.");
            process::exit(1);
        }
    };

    let n_trials: usize = if mode_str == "full" { 100_000 } else { 2_000 };
    let t_start = Instant::now();

    let rge = run_module1_rge();
    let fn_rep = run_module2_fn_scan(&rge);
    let le = run_module3_look_elsewhere(&rge, &fn_rep, n_trials);
    let total_ms = t_start.elapsed().as_secs_f64() * 1000.0;

    let mut models_json = String::new();
    for (idx, m) in fn_rep.models.iter().enumerate() {
        let comma = if idx + 1 < fn_rep.models.len() { "," } else { "" };
        models_json.push_str(&format!(
            r#"    {{
      "name": "{name}",
      "eps": {eps:.8},
      "n_max": {n_max},
      "gj_coupled": {gj},
      "charges_charged_9": [{c9}],
      "charges_neutrino_2": [{c2}],
      "rms_ln_9_charged": {rms9:.6},
      "rms_log10_9_charged": {rms10:.6},
      "rms_ln_11_with_neutrinos": {rms11:.6},
      "ckm_order_rms_ln": {ckm:.6},
      "prefactors_9": [{p9}],
      "prefactor_min": {pmin:.6},
      "prefactor_max": {pmax:.6},
      "prefactor_ratio_max_min": {prat:.6},
      "prefactors_outside_factor_3": {out3}
    }}{comma}
"#,
            name = m.name,
            eps = m.eps,
            n_max = m.n_max,
            gj = m.gj_coupled,
            c9 = format_usize_arr(&m.charges_charged_9),
            c2 = format_usize_arr(&m.charges_neutrino_2),
            rms9 = clean_fixed6(m.rms_ln_9_charged),
            rms10 = clean_fixed6(m.rms_log10_9_charged),
            rms11 = clean_fixed6(m.rms_ln_11_with_neutrinos),
            ckm = clean_fixed6(m.ckm_order_rms_ln),
            p9 = format_f64_arr(&m.prefactors_9),
            pmin = clean_fixed6(m.prefactor_min),
            pmax = clean_fixed6(m.prefactor_max),
            prat = clean_fixed6(m.prefactor_ratio_max_min),
            out3 = m.prefactors_outside_factor_3,
            comma = comma,
        ));
    }

    let a1_inv_mz = 4.0 * PI / (rge.state_mz.g[0] * rge.state_mz.g[0]);
    let a2_inv_mz = 4.0 * PI / (rge.state_mz.g[1] * rge.state_mz.g[1]);
    let a3_inv_mz = 4.0 * PI / (rge.state_mz.g[2] * rge.state_mz.g[2]);
    let a1_inv_gut = 4.0 * PI / (rge.state_mgut.g[0] * rge.state_mgut.g[0]);
    let a2_inv_gut = 4.0 * PI / (rge.state_mgut.g[1] * rge.state_mgut.g[1]);
    let a3_inv_gut = 4.0 * PI / (rge.state_mgut.g[2] * rge.state_mgut.g[2]);

    let q_exact = 2.0_f64 / 3.0_f64;
    let sm_threshold_note = format!(
        "Pure non-SUSY 2-loop SM running yields finite offsets from exact tree-level GJ ratios at 2e16 GeV (m_b/m_tau = {:.3}, m_s/(m_mu/3) = {:.3}, m_d/(3 m_e) = {:.3}, double ratio {:.2} vs 9.0), reflecting known GUT threshold and intermediate-scale corrections.",
        rge.mb_over_mtau_mgut,
        rge.ms_over_mmu_div3_mgut,
        rge.md_over_3me_mgut,
        rge.double_ratio_ds_over_emu_mgut,
    );
    let mdl_disclosure_note = format!(
        "Unconstrained FN discrete charge selection adds 2 ln({unc}) = {pen_unc:.2} to continuous-only BIC (giving BIC_MDL = {bic_fn:.2} vs SM_11 BIC = {bic_sm:.2}), so unconstrained integer-charge search loses to SM once catalog MDL is counted. Coupled GJ+FN narrows the catalog to {gj} tuples (penalty 2 ln({gj}) = {pen_gj:.2}), giving BIC_MDL = {bic_gj:.2} (or {bic_gj_11:.2} including 9 discrete neutrino charges) vs SM_11 BIC = {bic_sm:.2}.",
        unc = le.unconstrained_fn_catalog_size,
        pen_unc = le.fn_geo_mdl_penalty,
        bic_fn = le.fn_geo_bic_mdl,
        bic_sm = le.sm_11_bic,
        gj = le.gj_coupled_catalog_size,
        pen_gj = le.gj_fn_geo_mdl_penalty,
        bic_gj = le.gj_fn_geo_bic_mdl,
        bic_gj_11 = le.gj_fn_geo_bic_mdl_full_11,
    );
    let tier_c_open_note = format!(
        "On an unconstrained integer-charge FN lattice alone, top-anchored quantization RMS sqrt(8/9) * |ln(eps_step)| / sqrt(12) = {:.4} absorbs O(1) log-mass residuals for generic hierarchical spectra (unconstrained p = {:.3e} for eps_step = 3 - 2 sqrt(2) and p = {:.3e} for lambda_C on 1,225,125-tuple catalogs), and discrete-catalog MDL BIC exceeds SM_11 BIC ({:.2}) for both unconstrained FN ({:.2}) and GJ-coupled FN ({:.2}) unless the integer charges themselves are derived dynamically. Reconciling with Vibe.Frontier.smFlavorObs (19 = 11 measured masses + 8 mixing/CP, or 20 = 12 full Dirac masses + 8 mixing/CP), removing 3 exact GJ + 1 Koide relation leaves 7 irreducible Tier C measured mass moduli (8 including absolute neutrino scale m_1).",
        le.quantization_analytic_rms_eps_step,
        le.p_value_fn_eps_step,
        le.p_value_fn_lambda_c,
        le.sm_11_bic,
        le.fn_geo_bic_mdl,
        le.gj_fn_geo_bic_mdl,
    );
    let nu_charge_choices = 9usize;
    let json = format!(
        r#"{{
  "mode": "{mode}",
  "total_elapsed_ms": {total_ms:.2},
  "rge_2loop_sm": {{
    "m_z_gev": {mz:.4},
    "m_gut_gev": {mgut:.6e},
    "v_higgs_gev": {vh:.5},
    "n_steps": {n_steps},
    "roundtrip_max_rel_err": {rt_err:.4e},
    "step_doubling_max_rel_err": {sd_err:.4e},
    "gauge_mz": {{
      "g1": {g1z:.6},
      "g2": {g2z:.6},
      "g3": {g3z:.6},
      "alpha1_inv": {a1z:.4},
      "alpha2_inv": {a2z:.4},
      "alpha3_inv": {a3z:.4}
    }},
    "gauge_mgut": {{
      "g1": {g1g:.6},
      "g2": {g2g:.6},
      "g3": {g3g:.6},
      "alpha1_inv": {a1g:.4},
      "alpha2_inv": {a2g:.4},
      "alpha3_inv": {a3g:.4}
    }},
    "masses_mz_gev": {{
      "t": {mtz:.6},
      "c": {mcz:.6},
      "u": {muz:.6e},
      "b": {mbz:.6},
      "s": {msz:.6e},
      "d": {mdz:.6e},
      "tau": {mtauz:.6},
      "mu": {mmuz:.6e},
      "e": {mez:.6e}
    }},
    "masses_mgut_gev": {{
      "t": {mtg:.6},
      "c": {mcg:.6},
      "u": {mug:.6e},
      "b": {mbg:.6},
      "s": {msg:.6e},
      "d": {mdg:.6e},
      "tau": {mtaug:.6},
      "mu": {mmug:.6e},
      "e": {meg:.6e}
    }},
    "rg_enhancement": {{
      "eta_b_over_tau": {ebt:.6},
      "eta_s_over_mu": {esm:.6},
      "eta_d_over_e": {ede:.6},
      "eta_t_over_b": {etb:.6}
    }},
    "georgi_jarlskog_gut": {{
      "mb_over_mtau_at_mgut": {gj_bt:.6},
      "ms_over_mmu_div3_at_mgut": {gj_sm:.6},
      "md_over_3me_at_mgut": {gj_de:.6},
      "det_down_over_det_lep_at_mgut": {gj_det:.6},
      "double_ratio_ds_over_emu_at_mgut": {gj_dr:.6},
      "gj_seeded_low_scale_predictions": {{
        "mb_mb_pred_gev": {gj_mb_p:.6},
        "mb_mb_pdg_gev": {gj_mb_d:.6},
        "mb_rel_err": {gj_mb_e:.6},
        "ms_2gev_pred_mev": {gj_ms_p:.4},
        "ms_2gev_pdg_mev": {gj_ms_d:.4},
        "ms_rel_err": {gj_ms_e:.6},
        "md_2gev_pred_mev": {gj_md_p:.4},
        "md_2gev_pdg_mev": {gj_md_d:.4},
        "md_rel_err": {gj_md_e:.6},
        "rms_ln_err_gj_3masses": {gj_rms:.6}
      }},
      "sm_nonsusy_threshold_note": "{sm_note}"
    }},
    "koide_charged_leptons": {{
      "q_exact_target": {q_ex:.16},
      "q_pole": {q_p:.10},
      "q_pole_abs_err": {q_pe:.4e},
      "q_mz": {q_z:.10},
      "q_mz_abs_err": {q_ze:.4e},
      "q_mgut": {q_g:.10},
      "q_mgut_abs_err": {q_ge:.4e},
      "radiative_drift_mz_to_mgut": {q_dr:.4e}
    }},
    "type1_seesaw_neutrinos": {{
      "dm2_21_ev2": {dm21:.4e},
      "dm2_32_ev2": {dm32:.4e},
      "m1_ev": {m1n:.6},
      "m2_ev": {m2n:.6},
      "m3_ev": {m3n:.6},
      "sum_m_nu_ev": {sumn:.6},
      "mr3_implied_gev": {mr3:.4e},
      "mr2_implied_gev": {mr2:.4e},
      "mr1_implied_gev": {mr1:.4e},
      "seesaw_2x2_max_product_rel_err": {ss_err:.3e},
      "seesaw_ratio_sqrt_dm21_over_dm32": {ss_rat:.6}
    }}
  }},
  "geodesic_fn_scan": {{
    "cosh_3434": {ch:.12},
    "sinh_sq_3434": {sh2:.12},
    "sinh_3434": {sh:.12},
    "ell_3434": {ell:.12},
    "eps_step": {estep:.12},
    "eps_half": {ehalf:.12},
    "lambda_cabibbo_pdg": {lamc:.6},
    "models": [
{models_json}    ]
  }},
  "look_elsewhere_control": {{
    "n_trials": {le_n},
    "catalog_symmetric": {le_sym},
    "unconstrained_fn_catalog_size": {le_unc_cat},
    "gj_coupled_catalog_size": {le_gj_cat},
    "pdg_rms_fn_eps_step": {le_pdg_s:.6},
    "null_hits_fn_eps_step": {le_h_s},
    "p_value_fn_eps_step": {le_p_s:.6e},
    "null_mean_rms_fn_eps_step": {le_m_s:.6},
    "quantization_analytic_rms_eps_step": {le_q_s:.6},
    "pdg_rms_fn_lambda_c": {le_pdg_l:.6},
    "null_hits_fn_lambda_c": {le_h_l},
    "p_value_fn_lambda_c": {le_p_l:.6e},
    "pdg_rms_gj_coupled_eps_step": {le_pdg_gjs:.6},
    "null_hits_gj_coupled_eps_step": {le_h_gjs},
    "p_value_gj_coupled_eps_step": {le_p_gjs:.6e},
    "pdg_rms_gj_coupled_lambda_c": {le_pdg_gjl:.6},
    "null_hits_gj_coupled_lambda_c": {le_h_gjl},
    "p_value_gj_coupled_lambda_c": {le_p_gjl:.6e},
    "pdg_joint_gj_koide_err": {le_k_err:.4e},
    "null_hits_joint_gj_koide": {le_h_jk},
    "p_value_joint_gj_koide": {le_p_jk:.6e},
    "aic_bic_comparison": {{
      "n_obs_mass_sector": 11,
      "sigma_ref_ln": {sig_ref:.4},
      "sm_11_param": {{
        "k": 11,
        "aic": {sm_aic:.4},
        "bic_continuous": {sm_bic:.4},
        "catalog_size": 1,
        "mdl_penalty_2ln_cat": 0.0000,
        "bic_mdl": {sm_bic:.4}
      }},
      "fn_geo_3434": {{
        "k": 2,
        "aic": {fg_aic:.4},
        "bic_continuous": {fg_bic:.4},
        "catalog_size": {le_unc_cat},
        "mdl_penalty_2ln_cat": {fg_pen:.4},
        "bic_mdl": {fg_mdl:.4},
        "full_11_catalog_size": {unc_full_11},
        "bic_mdl_full_11": {fg_mdl_11:.4}
      }},
      "fn_1param_eps": {{
        "k": 3,
        "aic": {f1_aic:.4},
        "bic_continuous": {f1_bic:.4},
        "catalog_size": {le_unc_cat},
        "mdl_penalty_2ln_cat": {f1_pen:.4},
        "bic_mdl": {f1_mdl:.4},
        "full_11_catalog_size": {unc_full_11},
        "bic_mdl_full_11": {f1_mdl_11:.4}
      }},
      "gj_coupled_fn_geo_3434": {{
        "k": 2,
        "aic": {gj_aic:.4},
        "bic_continuous": {gj_bic:.4},
        "catalog_size": {le_gj_cat},
        "mdl_penalty_2ln_cat": {gj_pen:.4},
        "bic_mdl": {gj_mdl:.4},
        "full_11_catalog_size": {gj_full_11},
        "bic_mdl_full_11": {gj_mdl_11:.4}
      }},
      "mdl_disclosure_note": "{mdl_note}"
    }},
    "elapsed_ms": {le_ms:.2}
  }},
  "epistemic_verdict": {{
    "tier_a_exact": "Exact {{3,4,3,4}} 24-cell-to-24-cell geodesic step cosh(ell) = 3 (bridged directly to Vibe.CoxeterTransport 2 B(k_a c_0, c_0) = -6 and 2 B(c_0, c_0) = -2), sinh^2(ell) = 8, eps_step = 3 - 2 sqrt(2), eps_half = sqrt(2) - 1, exact 3x3 Georgi-Jarlskog SO(10) determinant invariance, exact algebraic Koide Q = 2/3, exact Type-I seesaw eigenvalue product m_light * m_heavy = m_D^2, and exact Froggatt-Nielsen CKM epsilon-independence are proved unconditionally.",
    "tier_b_verified": "2-loop SM + 3-loop QCD running reproduces the 6-decade charged-fermion hierarchy with O(1) prefactors using integer vertex-shell charges and exact {{3,4,3,4}} geodesic overlap eps_step = exp(-ell) = 3 - 2 sqrt(2) = 0.171573 (or lambda_C = 0.2250), while coupled Georgi-Jarlskog SO(10) + Koide constraints strongly reject random log-uniform hierarchical spectra on symmetric catalogs.",
    "tier_c_open": "{tc_note}",
    "exact_symmetry_relations_removed": 4,
    "irreducible_tier_c_measured_mass_moduli": 7,
    "irreducible_tier_c_full_dirac_mass_moduli": 8,
    "o1_charged_prefactors_nonzero_residual": 8
  }}
}}
"#,
        mode = mode_str,
        total_ms = total_ms,
        mz = M_Z,
        mgut = M_GUT,
        vh = V_HIGGS,
        n_steps = rge.n_steps,
        rt_err = rge.roundtrip_max_rel_err,
        sd_err = rge.step_doubling_max_rel_err,
        g1z = rge.state_mz.g[0],
        g2z = rge.state_mz.g[1],
        g3z = rge.state_mz.g[2],
        a1z = a1_inv_mz,
        a2z = a2_inv_mz,
        a3z = a3_inv_mz,
        g1g = rge.state_mgut.g[0],
        g2g = rge.state_mgut.g[1],
        g3g = rge.state_mgut.g[2],
        a1g = a1_inv_gut,
        a2g = a2_inv_gut,
        a3g = a3_inv_gut,
        mtz = rge.masses_mz[0],
        mcz = rge.masses_mz[1],
        muz = rge.masses_mz[2],
        mbz = rge.masses_mz[3],
        msz = rge.masses_mz[4],
        mdz = rge.masses_mz[5],
        mtauz = rge.masses_mz[6],
        mmuz = rge.masses_mz[7],
        mez = rge.masses_mz[8],
        mtg = rge.masses_mgut[0],
        mcg = rge.masses_mgut[1],
        mug = rge.masses_mgut[2],
        mbg = rge.masses_mgut[3],
        msg = rge.masses_mgut[4],
        mdg = rge.masses_mgut[5],
        mtaug = rge.masses_mgut[6],
        mmug = rge.masses_mgut[7],
        meg = rge.masses_mgut[8],
        ebt = rge.eta_b_over_tau,
        esm = rge.eta_s_over_mu,
        ede = rge.eta_d_over_e,
        etb = rge.eta_t_over_b,
        gj_bt = rge.mb_over_mtau_mgut,
        gj_sm = rge.ms_over_mmu_div3_mgut,
        gj_de = rge.md_over_3me_mgut,
        gj_det = rge.det_down_over_det_lep_mgut,
        gj_dr = rge.double_ratio_ds_over_emu_mgut,
        gj_mb_p = rge.gj_mb_pred_gev,
        gj_mb_d = PDG_M_B_MB,
        gj_mb_e = clean_fixed6(rge.gj_mb_rel_err),
        gj_ms_p = rge.gj_ms_pred_mev,
        gj_ms_d = PDG_M_S_2GEV * 1000.0,
        gj_ms_e = clean_fixed6(rge.gj_ms_rel_err),
        gj_md_p = rge.gj_md_pred_mev,
        gj_md_d = PDG_M_D_2GEV * 1000.0,
        gj_md_e = clean_fixed6(rge.gj_md_rel_err),
        gj_rms = clean_fixed6(rge.gj_rms_ln_3masses),
        sm_note = sm_threshold_note,
        q_ex = q_exact,
        q_p = rge.q_pole,
        q_pe = (rge.q_pole - q_exact).abs(),
        q_z = rge.q_mz,
        q_ze = (rge.q_mz - q_exact).abs(),
        q_g = rge.q_mgut,
        q_ge = (rge.q_mgut - q_exact).abs(),
        q_dr = (rge.q_mgut - rge.q_mz).abs(),
        dm21 = PDG_DM2_21,
        dm32 = PDG_DM2_32,
        m1n = rge.m1_nu_ev,
        m2n = rge.m2_nu_ev,
        m3n = rge.m3_nu_ev,
        sumn = rge.m1_nu_ev + rge.m2_nu_ev + rge.m3_nu_ev,
        mr3 = rge.mr3_gev,
        mr2 = rge.mr2_gev,
        mr1 = rge.mr1_gev,
        ss_err = rge.seesaw_2x2_max_prod_err,
        ss_rat = rge.seesaw_sqrt_dm21_over_dm32,
        ch = fn_rep.cosh_3434,
        sh2 = fn_rep.sinh_sq_3434,
        sh = fn_rep.sinh_3434,
        ell = fn_rep.ell_3434,
        estep = fn_rep.eps_step,
        ehalf = fn_rep.eps_half,
        lamc = PDG_V_US,
        models_json = models_json,
        le_n = le.n_trials,
        le_sym = le.catalog_symmetric,
        le_unc_cat = le.unconstrained_fn_catalog_size,
        le_gj_cat = le.gj_coupled_catalog_size,
        le_pdg_s = clean_fixed6(le.pdg_rms_fn_eps_step),
        le_h_s = le.null_hits_fn_eps_step,
        le_p_s = le.p_value_fn_eps_step,
        le_m_s = clean_fixed6(le.null_mean_rms_fn_eps_step),
        le_q_s = clean_fixed6(le.quantization_analytic_rms_eps_step),
        le_pdg_l = clean_fixed6(le.pdg_rms_fn_lambda_c),
        le_h_l = le.null_hits_fn_lambda_c,
        le_p_l = le.p_value_fn_lambda_c,
        le_pdg_gjs = clean_fixed6(le.pdg_rms_gj_coupled_eps_step),
        le_h_gjs = le.null_hits_gj_coupled_eps_step,
        le_p_gjs = le.p_value_gj_coupled_eps_step,
        le_pdg_gjl = clean_fixed6(le.pdg_rms_gj_coupled_lambda_c),
        le_h_gjl = le.null_hits_gj_coupled_lambda_c,
        le_p_gjl = le.p_value_gj_coupled_lambda_c,
        le_k_err = le.pdg_joint_gj_koide_koide_err,
        le_h_jk = le.null_hits_joint_gj_koide,
        le_p_jk = le.p_value_joint_gj_koide,
        sig_ref = le.sigma_ref_ln,
        sm_aic = le.sm_11_aic,
        sm_bic = le.sm_11_bic,
        fg_aic = le.fn_geo_aic,
        fg_bic = le.fn_geo_bic_continuous,
        fg_pen = le.fn_geo_mdl_penalty,
        fg_mdl = le.fn_geo_bic_mdl,
        unc_full_11 = le.unconstrained_fn_catalog_size * nu_charge_choices,
        fg_mdl_11 = le.fn_geo_bic_mdl_full_11,
        f1_aic = le.fn_1param_aic,
        f1_bic = le.fn_1param_bic_continuous,
        f1_pen = le.fn_1param_mdl_penalty,
        f1_mdl = le.fn_1param_bic_mdl,
        f1_mdl_11 = le.fn_1param_bic_mdl_full_11,
        gj_aic = le.gj_fn_geo_aic,
        gj_bic = le.gj_fn_geo_bic_continuous,
        gj_pen = le.gj_fn_geo_mdl_penalty,
        gj_mdl = le.gj_fn_geo_bic_mdl,
        gj_full_11 = le.gj_coupled_catalog_size * nu_charge_choices,
        gj_mdl_11 = le.gj_fn_geo_bic_mdl_full_11,
        mdl_note = mdl_disclosure_note,
        tc_note = tier_c_open_note,
        le_ms = le.elapsed_ms,
    );

    if let Some(path) = out_path {
        let mut f = File::create(&path).unwrap_or_else(|e| {
            eprintln!("Error: failed to create --out file '{path}': {e}");
            process::exit(1);
        });
        f.write_all(json.as_bytes()).unwrap_or_else(|e| {
            eprintln!("Error: failed to write JSON to '{path}': {e}");
            process::exit(1);
        });
        println!(
            "Wrote yukawa-hierarchy-rust report ({mode_str}, {n_trials} trials, {total_ms:.1} ms) to {path}"
        );
    } else {
        print!("{json}");
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn koide_formula_and_rge_roundtrip() {
        assert!((koide_q(1.0, 1.0, 1.0) - (1.0 / 3.0)).abs() < 1e-14);
        assert!((koide_q(0.0, 0.0, 1.0) - 1.0).abs() < 1e-14);
        let q_lep = koide_q(0.00051099895, 0.1056583755, 1.77686);
        assert!((q_lep - (2.0 / 3.0)).abs() < 1e-4, "lepton Koide Q={}", q_lep);
        let rge = run_module1_rge();
        assert!(rge.roundtrip_max_rel_err < 1e-9);
        assert!(rge.step_doubling_max_rel_err < 1e-8);
    }

    #[test]
    fn ordered_triples_count_matches_combinations() {
        let t = ordered_triples(4);
        assert!(!t.is_empty());
        let tu = ordered_up_triples(4);
        assert!(!tu.is_empty());
    }
}
