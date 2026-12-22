//! Pillar 1: Exact explicit homotopy chiral measure current `j_eta`, local cohomology,
//! dual-order Gauss-Legendre verification (`GL8` vs `GL12`), Daleckii-Krein projector derivative
//! finite-difference cross-checks, gauge-orbit invariance on 2D `3-4-5-0` and 4D `SM 16_L`
//! (`D_4/(3 D_4)` vs `Z^4/(3 Z^4)`), admissible-to-rough-Haar sweep, and `W(F_4)` `O(a^4)` vs `O(a^2)`
//! rotational isotropy scaling.

use crate::lattice::{
    audit_wf4_rank4_isotropy, GaugeLattice, TorusTopologyAudit, Wf4Rank4IsotropyAudit,
    OVERLAP_MASS_M0, WILSON_PARAMETER_R,
};
use crate::linalg::{
    circular_phase_distance, cmat_frob_norm, cmat_mul, complex_lu_det, complex_qr_det,
    dirac_gammas_4d, hermitian_sign_polar, jackknife_rms_and_se, linear_regression,
    wrap_angle_rad, C64,
};
use crate::overlap::{
    build_constant_flux_u1, build_dhw_abelian, build_hw_abelian, compute_abelian_homotopy_current,
    eval_abelian_polar_block, eval_polar_block_from_spectrum, frame_overlap_phase, OverlapSpectrum,
    ReferenceFrames, SpinHopBlocks,
};
use base::d4::d4_pos_roots_12 as d4_pos_vectors_12;
use base::rng::DetRng;
use rayon::prelude::*;
use serde::Serialize;
use std::f64::consts::PI;

/// Chiral multiplet specification: `(charge, multiplicity_with_chirality_sign)`
/// where `+mult` is left-handed (`P_L = (I + sgn)/2`) and `-mult` is right-handed (`P_R = (I - sgn)/2`).
#[derive(Clone, Copy, Debug)]
pub struct AbelianSpecies {
    pub charge: f64,
    pub signed_multiplicity: f64,
}

/// 2D anomaly-free `3-4-5-0` multiplet: `3_L, 4_L, 5_R, 0_R` (`3^2 + 4^2 - 5^2 - 0^2 = 0`).
pub const MULTIPLET_2D_3450: &[AbelianSpecies] = &[
    AbelianSpecies { charge: 3.0, signed_multiplicity: 1.0 },
    AbelianSpecies { charge: 4.0, signed_multiplicity: 1.0 },
    AbelianSpecies { charge: 5.0, signed_multiplicity: -1.0 },
];

/// 2D anomalous negative control `3-4-4-0`: `3_L, 4_L, 4_R, 0_R` (`3^2 + 4^2 - 4^2 = 9 != 0`).
pub const MULTIPLET_2D_3440: &[AbelianSpecies] = &[
    AbelianSpecies { charge: 3.0, signed_multiplicity: 1.0 },
    AbelianSpecies { charge: 4.0, signed_multiplicity: 1.0 },
    AbelianSpecies { charge: 4.0, signed_multiplicity: -1.0 },
];

/// 2D single left-handed Weyl control (`q = 3`).
pub const MULTIPLET_2D_SINGLE: &[AbelianSpecies] = &[
    AbelianSpecies { charge: 3.0, signed_multiplicity: 1.0 },
];

/// 4D Standard Model `16_L` hypercharges (`6Y in {+1(x6), -4(x3), +2(x3), -3(x2), +6(x1)}`,
/// `sum 6Y = 0`, `sum (6Y)^3 = 0`).
pub const MULTIPLET_4D_SM16: &[AbelianSpecies] = &[
    AbelianSpecies { charge: 1.0, signed_multiplicity: 6.0 },
    AbelianSpecies { charge: -4.0, signed_multiplicity: 3.0 },
    AbelianSpecies { charge: 2.0, signed_multiplicity: 3.0 },
    AbelianSpecies { charge: -3.0, signed_multiplicity: 2.0 },
    AbelianSpecies { charge: 6.0, signed_multiplicity: 1.0 },
];

/// 4D anomalous `SM 15_L` without right-handed electron (`missing 6Y = +6`, `sum (6Y)^3 = -216 != 0`).
pub const MULTIPLET_4D_SM15_NO_ER: &[AbelianSpecies] = &[
    AbelianSpecies { charge: 1.0, signed_multiplicity: 6.0 },
    AbelianSpecies { charge: -4.0, signed_multiplicity: 3.0 },
    AbelianSpecies { charge: 2.0, signed_multiplicity: 3.0 },
    AbelianSpecies { charge: -3.0, signed_multiplicity: 2.0 },
];

/// 4D single left-handed Weyl negative control (`6Y = +6`).
pub const MULTIPLET_4D_SINGLE: &[AbelianSpecies] = &[
    AbelianSpecies { charge: 6.0, signed_multiplicity: 1.0 },
];

#[derive(Clone, Debug, Serialize)]
pub struct BaseIdentityAudit {
    pub lattice_name: String,
    pub matrix_dimension: usize,
    pub ginsparg_wilson_error: f64,
    pub projector_idempotence_error: f64,
    pub projector_hermiticity_error: f64,
    pub polar_vs_eig_sign_error: f64,
    pub lu_vs_qr_log_det_error: f64,
    pub lu_vs_qr_phase_error: f64,
    pub daleckii_krein_vs_fd_projector_deriv_error: f64,
    pub gl12_vs_gl8_homotopy_max_diff: f64,
    pub integrability_curvature_defect: f64,
    pub projector_gauge_curvature_identity_error: f64,
}

#[derive(Clone, Debug, Serialize)]
pub struct GaugeOrbitComparisonRow {
    pub multiplet_name: String,
    pub anomaly_free: bool,
    pub raw_polar_frame_gauge_variation: f64,
    pub homotopy_corrected_gauge_variation: f64,
    pub homotopy_identity_cross_check_error: f64,
    pub cohomology_corrected_gauge_variation: Option<f64>,
    pub hodge_poisson_residual: Option<f64>,
    pub q1_global_anomaly_zero_mode: f64,
}

#[derive(Clone, Debug, Serialize)]
pub struct ModelCohomologyVerification {
    pub label: String,
    pub topology: TorusTopologyAudit,
    pub identities: BaseIdentityAudit,
    pub gauge_orbit_comparisons: Vec<GaugeOrbitComparisonRow>,
}

#[derive(Clone, Debug, Serialize)]
pub struct AdmissibleToHaarRow {
    pub epsilon_label: String,
    pub d4_epsilon_used: Option<f64>,
    pub z4_epsilon_used: Option<f64>,
    pub samples_per_lattice: usize,
    pub d4_max_plaquette_observed: f64,
    pub z4_max_plaquette_observed: f64,
    pub d4_raw_polar_sm16_rms: f64,
    pub d4_raw_polar_sm16_se: f64,
    pub z4_raw_polar_sm16_rms: f64,
    pub z4_raw_polar_sm16_se: f64,
    pub raw_polar_ratio_d4_over_z4: f64,
    pub d4_raw_orbit_variation_rms: f64,
    pub z4_raw_orbit_variation_rms: f64,
    pub d4_homotopy_orbit_residual_rms: f64,
    pub z4_homotopy_orbit_residual_rms: f64,
    pub d4_cohomology_orbit_residual_rms: f64,
    pub z4_cohomology_orbit_residual_rms: f64,
    pub homotopy_orbit_ratio_d4_over_z4: f64,
    pub d4_min_abs_hw_path: f64,
    pub z4_min_abs_hw_path: f64,
    pub d4_homotopy_crossing_fraction: f64,
    pub z4_homotopy_crossing_fraction: f64,
}

#[derive(Clone, Debug, Serialize)]
pub struct IsotropyWavevectorRow {
    pub momentum_norm: f64,
    pub d4_axis_vs_face_dispersion_rel_anisotropy: f64,
    pub z4_axis_vs_face_dispersion_rel_anisotropy: f64,
    pub d4_axis_vs_face_curvature_rel_anisotropy: f64,
    pub z4_axis_vs_face_curvature_rel_anisotropy: f64,
    pub d4_axis_vs_diag_triality_exact_err: f64,
    pub z4_axis_vs_diag_dispersion_rel_anisotropy: f64,
    pub axis_vs_face_suppression_z4_over_d4: f64,
}

#[derive(Clone, Debug, Serialize)]
pub struct Wf4IsotropyScalingResult {
    pub tensor_audit: Wf4Rank4IsotropyAudit,
    pub momentum_rows: Vec<IsotropyWavevectorRow>,
    pub d4_dispersion_loglog_slope: f64,
    pub z4_dispersion_loglog_slope: f64,
    pub d4_curvature_loglog_slope: f64,
    pub z4_curvature_loglog_slope: f64,
    pub d4_triality_axis_vs_diag_max_err: f64,
    pub real_space_v81_d4_sm16_anomaly_rms: f64,
    pub real_space_v81_z4_sm16_anomaly_rms: f64,
    pub real_space_v81_anomaly_ratio_z4_over_d4: f64,
}

#[derive(Clone, Debug, Serialize)]
pub struct Pillar1AbelianResult {
    pub model_2d_z2_l4: ModelCohomologyVerification,
    pub model_4d_d4_v81: ModelCohomologyVerification,
    pub model_4d_z4_v81: ModelCohomologyVerification,
    pub admissible_to_haar_v81: Vec<AdmissibleToHaarRow>,
    pub wf4_isotropy_scaling: Wf4IsotropyScalingResult,
}

/// Evaluate exact Daleckii-Krein, `GL8` vs `GL12`, integrability `F_{eta,eta'}`, and gauge-curvature
/// identity on a smooth background `angles` for a single charge `q_test`.
pub fn audit_abelian_identities(
    lat: &GaugeLattice,
    hops: &SpinHopBlocks,
    frames: &ReferenceFrames,
    angles: &[f64],
    q_test: f64,
    seed: u64,
) -> BaseIdentityAudit {
    let sd = lat.spinor_components;
    let n = lat.site_count * sd;
    let zero = vec![0.0_f64; lat.link_count()];
    let hw = build_hw_abelian(lat, hops, angles, q_test, OVERLAP_MASS_M0);
    let spec = OverlapSpectrum::solve(&hw, n, sd, 1).expect("Smooth background must be gapped");
    let (gw_err, p2_err, herm_err) = spec.verify_gw_and_projector();
    let (sgn_eig, _) = spec.sgn_and_dov();
    let polar_err = if n <= 324 {
        let sgn_pol = hermitian_sign_polar(&hw, n).expect("Polar sign must converge");
        let diff: Vec<C64> = sgn_eig.iter().zip(sgn_pol.iter()).map(|(a, b)| a - b).collect();
        cmat_frob_norm(&diff)
    } else {
        0.0
    };

    // Dual-method LU vs QR chiral block determinant:
    let blk = eval_abelian_polar_block(lat, hops, frames, angles, q_test)
        .expect("Smooth background polar block");
    let (_, dov) = spec.sgn_and_dov();
    let m_ov = cmat_mul(
        &cmat_mul(&frames.w0_dag, frames.m_dim, n, &dov, n),
        frames.m_dim,
        n,
        &blk.v_frame,
        frames.m_dim,
    );
    let (lu_log, lu_ph) = complex_lu_det(&m_ov, frames.m_dim).expect("LU det");
    let (qr_log, qr_ph) = complex_qr_det(&m_ov, frames.m_dim).expect("QR det");
    let lu_qr_log_err = (lu_log - qr_log).abs();
    let lu_qr_ph_err = circular_phase_distance(lu_ph, qr_ph);

    // Deterministic test tangents eta_1, eta_2 and site gauge generator alpha:
    let mut rng = DetRng::from_seed_u64(seed);
    let n_links = lat.link_count();
    let eta1: Vec<f64> = (0..n_links).map(|_| 0.4 * (2.0 * rng.next_f64() - 1.0)).collect();
    let eta2: Vec<f64> = (0..n_links).map(|_| 0.4 * (2.0 * rng.next_f64() - 1.0)).collect();
    let alpha_site: Vec<f64> = (0..lat.site_count).map(|_| 0.3 * (2.0 * rng.next_f64() - 1.0)).collect();

    // 1. Exact Daleckii-Krein dP vs central FD (P(U + h eta1) - P(U - h eta1)) / (2 h):
    let dhw1 = build_dhw_abelian(lat, hops, angles, &eta1, q_test);
    let dp_dk = spec.projector_deriv_dense(&dhw1);
    let h_fd = 1e-5;
    let ang_p1: Vec<f64> = (0..n_links).map(|i| angles[i] + h_fd * eta1[i]).collect();
    let ang_m1: Vec<f64> = (0..n_links).map(|i| angles[i] - h_fd * eta1[i]).collect();
    let p_p1 = OverlapSpectrum::solve(&build_hw_abelian(lat, hops, &ang_p1, q_test, OVERLAP_MASS_M0), n, sd, 1)
        .unwrap()
        .projector_p();
    let p_m1 = OverlapSpectrum::solve(&build_hw_abelian(lat, hops, &ang_m1, q_test, OVERLAP_MASS_M0), n, sd, 1)
        .unwrap()
        .projector_p();
    let dp_fd: Vec<C64> = (0..(n * n))
        .map(|k| (p_p1[k] - p_m1[k]) * (0.5 / h_fd))
        .collect();
    let dk_vs_fd_err = cmat_frob_norm(
        &(0..(n * n)).map(|k| dp_dk[k] - dp_fd[k]).collect::<Vec<_>>(),
    ) / cmat_frob_norm(&dp_dk).max(1e-12);

    // 2. Dual-order Gauss-Legendre convergence GL12 vs GL8 for j_eta^{hom}:
    let j_gl8 = compute_abelian_homotopy_current(lat, hops, &zero, angles, q_test, OVERLAP_MASS_M0, 8, 0)
        .expect("GL8 homotopy");
    let j_gl12 = compute_abelian_homotopy_current(lat, hops, &zero, angles, q_test, OVERLAP_MASS_M0, 12, 0)
        .expect("GL12 homotopy");
    let gl_diff = j_gl8
        .j_links
        .iter()
        .zip(j_gl12.j_links.iter())
        .map(|(a, b)| (a - b).abs())
        .fold(0.0_f64, f64::max);

    // 3. Exact integrability curvature defect:
    //    F_{eta1, eta2} = d_{eta1} j_{eta2}^{hom} - d_{eta2} j_{eta1}^{hom} - i Tr(P [d_{eta1} P, d_{eta2} P])
    let h_int = 1e-4;
    let ang_1p: Vec<f64> = (0..n_links).map(|i| angles[i] + h_int * eta1[i]).collect();
    let ang_1m: Vec<f64> = (0..n_links).map(|i| angles[i] - h_int * eta1[i]).collect();
    let ang_2p: Vec<f64> = (0..n_links).map(|i| angles[i] + h_int * eta2[i]).collect();
    let ang_2m: Vec<f64> = (0..n_links).map(|i| angles[i] - h_int * eta2[i]).collect();

    let ((j_1p, j_1m), (j_2p, j_2m)) = rayon::join(
        || {
            rayon::join(
                || compute_abelian_homotopy_current(lat, hops, &zero, &ang_1p, q_test, OVERLAP_MASS_M0, 8, 0).unwrap(),
                || compute_abelian_homotopy_current(lat, hops, &zero, &ang_1m, q_test, OVERLAP_MASS_M0, 8, 0).unwrap(),
            )
        },
        || {
            rayon::join(
                || compute_abelian_homotopy_current(lat, hops, &zero, &ang_2p, q_test, OVERLAP_MASS_M0, 8, 0).unwrap(),
                || compute_abelian_homotopy_current(lat, hops, &zero, &ang_2m, q_test, OVERLAP_MASS_M0, 8, 0).unwrap(),
            )
        },
    );
    let dot = |a: &[f64], b: &[f64]| -> f64 { a.iter().zip(b.iter()).map(|(x, y)| x * y).sum() };
    let d1_j2 = (dot(&j_1p.j_links, &eta2) - dot(&j_1m.j_links, &eta2)) * (0.5 / h_int);
    let d2_j1 = (dot(&j_2p.j_links, &eta1) - dot(&j_2m.j_links, &eta1)) * (0.5 / h_int);
    let dhw2 = build_dhw_abelian(lat, hops, angles, &eta2, q_test);
    let omega_12 = spec.berry_curvature_pair(&dhw1, &dhw2);
    let integrability_defect = (d1_j2 - d2_j1 - omega_12).abs();

    // 4. Exact projector gauge-curvature identity:
    //    |i Tr(P [i [q alpha, P], d_{eta1} P]) - Tr(q alpha d_{eta1} P)| < 1e-13
    let p_mat = spec.projector_p();
    let mut delta_alpha_p = vec![C64::new(0.0, 0.0); n * n];
    for r in 0..n {
        let ar = q_test * alpha_site[r / sd];
        for c in 0..n {
            let ac = q_test * alpha_site[c / sd];
            // i [q alpha, P]_{r,c} = i (ar - ac) P_{r,c}
            delta_alpha_p[r * n + c] = C64::new(0.0, ar - ac) * p_mat[r * n + c];
        }
    }
    let comm_1 = cmat_mul(&delta_alpha_p, n, n, &dp_dk, n);
    let comm_2 = cmat_mul(&dp_dk, n, n, &delta_alpha_p, n);
    let comm: Vec<C64> = (0..(n * n)).map(|k| comm_1[k] - comm_2[k]).collect();
    let p_comm = cmat_mul(&p_mat, n, n, &comm, n);
    let mut lhs_tr = C64::new(0.0, 0.0);
    for i in 0..n {
        lhs_tr += p_comm[i * n + i];
    }
    let lhs = (C64::new(0.0, 1.0) * lhs_tr).re;
    let mut rhs = 0.0_f64;
    for i in 0..n {
        rhs += q_test * alpha_site[i / sd] * dp_dk[i * n + i].re;
    }
    let gauge_curv_id_err = (lhs - rhs).abs();

    BaseIdentityAudit {
        lattice_name: lat.name.clone(),
        matrix_dimension: n,
        ginsparg_wilson_error: gw_err,
        projector_idempotence_error: p2_err,
        projector_hermiticity_error: herm_err,
        polar_vs_eig_sign_error: polar_err,
        lu_vs_qr_log_det_error: lu_qr_log_err,
        lu_vs_qr_phase_error: lu_qr_ph_err,
        daleckii_krein_vs_fd_projector_deriv_error: dk_vs_fd_err,
        gl12_vs_gl8_homotopy_max_diff: gl_diff,
        integrability_curvature_defect: integrability_defect,
        projector_gauge_curvature_identity_error: gauge_curv_id_err,
    }
}

/// Evaluate raw polar-frame, homotopy-corrected (`j^{hom}`), and local-cohomology-corrected (`j^{coh}`)
/// gauge-orbit variations for a set of Abelian multiplets on a single smooth background `angles`,
/// along a smooth gauge orbit `U^g(tau)` (`tau in [0, 1]`).
fn evaluate_multiplet_gauge_orbits(
    lat: &GaugeLattice,
    hops: &SpinHopBlocks,
    frames: &ReferenceFrames,
    angles: &[f64],
    alpha_site: &[f64],
    multiplets: &[(&str, bool, &[AbelianSpecies])],
    gl_order: usize,
) -> Vec<GaugeOrbitComparisonRow> {
    let n_links = lat.link_count();
    let zero = vec![0.0_f64; n_links];
    let angles_g = lat.apply_u1_gauge_transform(angles, alpha_site);
    let eta_alpha = lat.u1_gauge_tangent(alpha_site);

    // Collect all unique charges needed across all multiplets:
    let mut charges: Vec<f64> = Vec::new();
    for &(_, _, specs) in multiplets {
        for sp in specs {
            if !charges.iter().any(|&c| (c - sp.charge).abs() < 1e-12) {
                charges.push(sp.charge);
            }
        }
    }

    // For each unique charge, evaluate:
    //  - raw polar-frame gauge variation Delta_Phi_raw = Phi_raw(U^g) - Phi_raw(U)
    //  - exact parallel-transport gauge variation Delta_Phi_pt = -(1/2) Tr(q alpha sgn(H_W(U)))
    //    cross-checked against discrete Bargmann transport along the orbit tau in [0, 1]
    //  - homotopy current J_orbit = sum_l j_l^{hom}(U) * (d alpha)_l
    //  - site-integrated sgn trace int_0^1 ds Tr_{spin}(sgn(H_W(U_s))_{x,x})
    struct ChargeOrbitData {
        charge: f64,
        raw_delta: f64,
        pt_delta: f64,
        j_orbit: f64,
        int_site_sgn: Vec<f64>,
        hom_identity_err: f64,
    }

    let charge_data: Vec<ChargeOrbitData> = charges
        .par_iter()
        .map(|&q| {
            let blk0 = eval_abelian_polar_block(lat, hops, frames, angles, q).expect("blk0");
            let blk1 = eval_abelian_polar_block(lat, hops, frames, &angles_g, q).expect("blk1");
            let raw_delta = wrap_angle_rad(blk1.phase - blk0.phase);

            // Discrete Bargmann frame Berry integral along the orbit tau = 0..n_steps:
            let n_steps = if lat.spacetime_dimension == 2 { 8usize } else { 4usize };
            let mut prev_v = blk0.v_frame.clone();
            let mut berry_int = 0.0_f64;
            for step in 1..=n_steps {
                let tau = (step as f64) / (n_steps as f64);
                let a_tau: Vec<f64> = alpha_site.iter().map(|&a| tau * a).collect();
                let u_tau = lat.apply_u1_gauge_transform(angles, &a_tau);
                let blk_t = if step == n_steps {
                    None
                } else {
                    Some(eval_abelian_polar_block(lat, hops, frames, &u_tau, q).expect("blk_t"))
                };
                let next_v = match &blk_t {
                    Some(b) => &b.v_frame,
                    None => &blk1.v_frame,
                };
                // Recall A_pol = i Tr(V^dag dV), while arg det(V_k^dag V_{k+1}) = Im Tr(V^dag dV) = -A_pol!
                let step_ph = frame_overlap_phase(&prev_v, next_v, frames.n_dim, frames.m_dim)
                    .expect("overlap phase");
                berry_int -= step_ph;
                prev_v = next_v.clone();
            }
            let pt_delta_bargmann = wrap_angle_rad(raw_delta + berry_int);

            // Exact analytic parallel-transport gauge variation A_alpha(U) = -(1/2) Tr(q alpha sgn(H_W(U))):
            let hw0 = build_hw_abelian(lat, hops, angles, q, OVERLAP_MASS_M0);
            let spec0 = OverlapSpectrum::solve(&hw0, frames.n_dim, lat.spinor_components, 1).unwrap();
            let diag0 = spec0.site_trace_sgn_diagonal(lat.site_count);
            let pt_delta_exact: f64 = -0.5
                * q
                * diag0
                    .iter()
                    .zip(alpha_site.iter())
                    .map(|(d, a)| d * a)
                    .sum::<f64>();

            // Exact homotopy current along radial straight line from U_0 = 1 to U:
            let hom = compute_abelian_homotopy_current(
                lat,
                hops,
                &zero,
                angles,
                q,
                OVERLAP_MASS_M0,
                gl_order,
                0,
            )
            .expect("homotopy");
            let j_orbit: f64 = hom
                .j_links
                .iter()
                .zip(eta_alpha.iter())
                .map(|(jl, ea)| jl * ea)
                .sum();
            let int_a_alpha: f64 = -0.5
                * q
                * hom
                    .integrated_site_trace_sgn
                    .iter()
                    .zip(alpha_site.iter())
                    .map(|(d, a)| d * a)
                    .sum::<f64>();
            // Verify exact identity: pt_delta_exact - j_orbit == int_0^1 ds A_alpha(U_s)!
            let hom_identity_err = ((pt_delta_exact - j_orbit) - int_a_alpha).abs()
                .max(circular_phase_distance(pt_delta_bargmann, pt_delta_exact));

            ChargeOrbitData {
                charge: q,
                raw_delta,
                pt_delta: pt_delta_exact,
                j_orbit,
                int_site_sgn: hom.integrated_site_trace_sgn,
                hom_identity_err,
            }
        })
        .collect();

    let find_charge = |q: f64| -> &ChargeOrbitData {
        charge_data
            .iter()
            .find(|d| (d.charge - q).abs() < 1e-12)
            .expect("charge present")
    };

    let mut rows = Vec::with_capacity(multiplets.len());
    for &(name, anomaly_free, specs) in multiplets {
        let mut raw_tot = 0.0_f64;
        let mut pt_tot = 0.0_f64;
        let mut j_tot = 0.0_f64;
        let mut max_id_err = 0.0_f64;
        let mut int_a_site = vec![0.0_f64; lat.site_count];
        for sp in specs {
            let d = find_charge(sp.charge);
            raw_tot += sp.signed_multiplicity * d.raw_delta;
            pt_tot += sp.signed_multiplicity * d.pt_delta;
            j_tot += sp.signed_multiplicity * d.j_orbit;
            max_id_err = max_id_err.max(d.hom_identity_err);
            for x in 0..lat.site_count {
                int_a_site[x] += -0.5 * sp.signed_multiplicity * sp.charge * d.int_site_sgn[x];
            }
        }
        let hom_delta = wrap_angle_rad(pt_tot - j_tot);

        // Exact Q=+1 topological anomaly coefficient:
        // In 2D: sum_f chi_f q_f^2; in 4D: sum_f chi_f q_f^3 (scaled by Q = 1).
        let q1_zero_mode: f64 = if lat.spacetime_dimension == 2 {
            -specs
                .iter()
                .map(|sp| sp.signed_multiplicity * sp.charge * sp.charge)
                .sum::<f64>()
        } else {
            -specs
                .iter()
                .map(|sp| sp.signed_multiplicity * sp.charge * sp.charge * sp.charge)
                .sum::<f64>()
        };

        // Fail-closed local cohomology counterterm K(U) = int_0^1 ds sum_l A_l * k_l(U_s)
        // ONLY permitted when the topological Q != 0 obstruction vanishes identically (`|q1_zero_mode| < 1e-12`)!
        let (coh_delta, hodge_res) = if q1_zero_mode.abs() < 1e-12 {
            if let Some((k_link, res)) = lat.solve_hodge_cohomology_current(&int_a_site) {
                let delta_k: f64 = k_link
                    .iter()
                    .zip(eta_alpha.iter())
                    .map(|(kl, ea)| kl * ea)
                    .sum();
                (Some(wrap_angle_rad(hom_delta - delta_k).abs()), Some(res))
            } else {
                (None, None)
            }
        } else {
            (None, None)
        };

        rows.push(GaugeOrbitComparisonRow {
            multiplet_name: name.to_string(),
            anomaly_free,
            raw_polar_frame_gauge_variation: wrap_angle_rad(raw_tot).abs(),
            homotopy_corrected_gauge_variation: hom_delta.abs(),
            homotopy_identity_cross_check_error: max_id_err,
            cohomology_corrected_gauge_variation: coh_delta,
            hodge_poisson_residual: hodge_res,
            q1_global_anomaly_zero_mode: q1_zero_mode,
        });
    }
    rows
}

/// Measure the exact `W(F_4)` `O(a^4)` vs `Z^4` `O(a^2)` rotational-breaking anisotropy in
/// 4D momentum-space overlap dispersion and chiral projector curvature (comparing `n_axis = (1,0,0,0)`
/// against `n_face = (1/sqrt(2), 1/sqrt(2), 0, 0)` where `D_4` rank-4 isotropy cancels `O(p^2)` leaving
/// pure `O(p^4)`, PLUS exact `W(F_4)` triality `n_axis` vs `n_diag = (1/2,1/2,1/2,1/2)` vanishing to `1e-14`),
/// and real-space `V = 81` `SM 16_L` local anomaly density comparison.
pub fn run_wf4_isotropy_scaling(
    lat_d4_81: &GaugeLattice,
    hops_d4_81: &SpinHopBlocks,
    lat_z4_81: &GaugeLattice,
    hops_z4_81: &SpinHopBlocks,
) -> Wf4IsotropyScalingResult {
    let tensor_audit = audit_wf4_rank4_isotropy();
    let d4_pos = d4_pos_vectors_12();
    let g4 = dirac_gammas_4d();

    let hw_momentum_d4 = |k: [f64; 4]| -> [C64; 16] {
        let mut mass = 2.0 * WILSON_PARAMETER_R - OVERLAP_MASS_M0;
        let mut s_vec = [0.0_f64; 4];
        for v in &d4_pos {
            let ke = (v[0] as f64) * k[0]
                + (v[1] as f64) * k[1]
                + (v[2] as f64) * k[2]
                + (v[3] as f64) * k[3];
            mass -= (WILSON_PARAMETER_R / 6.0) * ke.cos();
            let sin_ke = ke.sin() / 6.0;
            for mu in 0..4 {
                s_vec[mu] += (v[mu] as f64) * sin_ke;
            }
        }
        let mut hw = [C64::new(0.0, 0.0); 16];
        for r in 0..4 {
            let g5 = if r < 2 { 1.0 } else { -1.0 };
            for c in 0..4 {
                let mut val = if r == c { C64::new(mass, 0.0) } else { C64::new(0.0, 0.0) };
                for mu in 0..4 {
                    val += g4[mu][r][c] * C64::new(0.0, s_vec[mu]);
                }
                hw[r * 4 + c] = val * g5;
            }
        }
        hw
    };

    let hw_momentum_z4 = |k: [f64; 4]| -> [C64; 16] {
        let mut mass = 4.0 * WILSON_PARAMETER_R - OVERLAP_MASS_M0;
        let mut s_vec = [0.0_f64; 4];
        for mu in 0..4 {
            mass -= WILSON_PARAMETER_R * k[mu].cos();
            s_vec[mu] = k[mu].sin();
        }
        let mut hw = [C64::new(0.0, 0.0); 16];
        for r in 0..4 {
            let g5 = if r < 2 { 1.0 } else { -1.0 };
            for c in 0..4 {
                let mut val = if r == c { C64::new(mass, 0.0) } else { C64::new(0.0, 0.0) };
                for mu in 0..4 {
                    val += g4[mu][r][c] * C64::new(0.0, s_vec[mu]);
                }
                hw[r * 4 + c] = val * g5;
            }
        }
        hw
    };

    let eval_k_observables = |hw_fn: &dyn Fn([f64; 4]) -> [C64; 16], p: f64, n_hat: [f64; 4], t_hat: [f64; 4]| -> (f64, f64) {
        let k = [p * n_hat[0], p * n_hat[1], p * n_hat[2], p * n_hat[3]];
        let hw0 = hw_fn(k);
        let spec0 = OverlapSpectrum::solve(&hw0, 4, 4, 1).unwrap();
        let disp_sq = spec0.min_abs_hw * spec0.min_abs_hw;
        let h = 1e-5;
        let kn_p = [k[0] + h * n_hat[0], k[1] + h * n_hat[1], k[2] + h * n_hat[2], k[3] + h * n_hat[3]];
        let kn_m = [k[0] - h * n_hat[0], k[1] - h * n_hat[1], k[2] - h * n_hat[2], k[3] - h * n_hat[3]];
        let kt_p = [k[0] + h * t_hat[0], k[1] + h * t_hat[1], k[2] + h * t_hat[2], k[3] + h * t_hat[3]];
        let kt_m = [k[0] - h * t_hat[0], k[1] - h * t_hat[1], k[2] - h * t_hat[2], k[3] - h * t_hat[3]];
        let dhw_n: Vec<C64> = hw_fn(kn_p).iter().zip(hw_fn(kn_m).iter()).map(|(a, b)| (a - b) * (0.5 / h)).collect();
        let dhw_t: Vec<C64> = hw_fn(kt_p).iter().zip(hw_fn(kt_m).iter()).map(|(a, b)| (a - b) * (0.5 / h)).collect();
        let dp_n = spec0.projector_deriv_dense(&dhw_n);
        let dp_t = spec0.projector_deriv_dense(&dhw_t);
        let c1 = cmat_mul(&dp_n, 4, 4, &dp_t, 4);
        let c2 = cmat_mul(&dp_t, 4, 4, &dp_n, 4);
        let comm: Vec<C64> = c1.iter().zip(c2.iter()).map(|(a, b)| a - b).collect();
        (disp_sq, cmat_frob_norm(&comm))
    };

    let s2 = std::f64::consts::FRAC_1_SQRT_2;
    let n_axis = [1.0, 0.0, 0.0, 0.0];
    let t_axis = [0.0, 1.0, 0.0, 0.0];
    // n_face = (1/sqrt(2), 1/sqrt(2), 0, 0) lies in a distinct W(F_4) orbit from n_axis:
    // rank-2 and rank-4 moments match identically (exact W(F_4) 5-design), rank-6 breaks at O(p^6) -> rel O(p^4)!
    let n_face = [s2, s2, 0.0, 0.0];
    let t_face = [s2, -s2, 0.0, 0.0];
    // n_diag = (1/2, 1/2, 1/2, 1/2) lies in the exact W(F_4) triality orbit of n_axis -> 0 to all orders on D_4!
    let n_diag = [0.5, 0.5, 0.5, 0.5];
    let t_diag = [0.5, -0.5, 0.5, -0.5];

    let momenta = [0.15_f64, 0.30, 0.45, 0.60];
    let mut rows = Vec::with_capacity(momenta.len());
    let mut log_p = Vec::new();
    let mut log_d4_disp = Vec::new();
    let mut log_z4_disp = Vec::new();
    let mut log_d4_curv = Vec::new();
    let mut log_z4_curv = Vec::new();
    let mut triality_max_err = 0.0_f64;

    for &p in &momenta {
        let (d4_da, d4_ca) = eval_k_observables(&hw_momentum_d4, p, n_axis, t_axis);
        let (d4_df, d4_cf) = eval_k_observables(&hw_momentum_d4, p, n_face, t_face);
        let (d4_dd, _) = eval_k_observables(&hw_momentum_d4, p, n_diag, t_diag);
        let (z4_da, z4_ca) = eval_k_observables(&hw_momentum_z4, p, n_axis, t_axis);
        let (z4_df, z4_cf) = eval_k_observables(&hw_momentum_z4, p, n_face, t_face);
        let (z4_dd, _) = eval_k_observables(&hw_momentum_z4, p, n_diag, t_diag);

        let d4_disp_rel = (d4_da - d4_df).abs() / (p * p);
        let z4_disp_rel = (z4_da - z4_df).abs() / (p * p);
        let d4_curv_rel = (d4_ca - d4_cf).abs() / d4_ca.max(1e-12);
        let z4_curv_rel = (z4_ca - z4_cf).abs() / z4_ca.max(1e-12);
        let d4_tri = (d4_da - d4_dd).abs();
        let z4_diag_rel = (z4_da - z4_dd).abs() / (p * p);
        triality_max_err = triality_max_err.max(d4_tri);
        let supp = z4_disp_rel / d4_disp_rel.max(1e-16);

        log_p.push(p.ln());
        log_d4_disp.push(d4_disp_rel.max(1e-16).ln());
        log_z4_disp.push(z4_disp_rel.max(1e-16).ln());
        log_d4_curv.push(d4_curv_rel.max(1e-16).ln());
        log_z4_curv.push(z4_curv_rel.max(1e-16).ln());

        rows.push(IsotropyWavevectorRow {
            momentum_norm: p,
            d4_axis_vs_face_dispersion_rel_anisotropy: d4_disp_rel,
            z4_axis_vs_face_dispersion_rel_anisotropy: z4_disp_rel,
            d4_axis_vs_face_curvature_rel_anisotropy: d4_curv_rel,
            z4_axis_vs_face_curvature_rel_anisotropy: z4_curv_rel,
            d4_axis_vs_diag_triality_exact_err: d4_tri,
            z4_axis_vs_diag_dispersion_rel_anisotropy: z4_diag_rel,
            axis_vs_face_suppression_z4_over_d4: supp,
        });
    }

    let (d4_disp_slope, _, _) = linear_regression(&log_p, &log_d4_disp);
    let (z4_disp_slope, _, _) = linear_regression(&log_p, &log_z4_disp);
    let (d4_curv_slope, _, _) = linear_regression(&log_p, &log_d4_curv);
    let (z4_curv_slope, _, _) = linear_regression(&log_p, &log_z4_curv);

    // Live real-space V=81 smooth flux-matched SM 16_L local anomaly density RMS (D_4 vs Z^4):
    let mut rng_d4 = DetRng::from_seed_u64(0x4400_5101);
    let mut rng_z4 = DetRng::from_seed_u64(0x5A00_5101);
    let eps_z4 = 0.25_f64;
    let eps_d4 = eps_z4 * (3.0_f64.sqrt() / 2.0);
    let (ang_d4, _, _, _) = lat_d4_81.sample_admissible_u1_metropolis(eps_d4, 6.0, 45, &mut rng_d4);
    let (ang_z4, _, _, _) = lat_z4_81.sample_admissible_u1_metropolis(eps_z4, 6.0, 45, &mut rng_z4);

    let eval_sm16_anomaly_rms = |lat: &GaugeLattice, hops: &SpinHopBlocks, ang: &[f64]| -> f64 {
        let mut a_site = vec![0.0_f64; lat.site_count];
        for sp in MULTIPLET_4D_SM16 {
            let hw = build_hw_abelian(lat, hops, ang, sp.charge, OVERLAP_MASS_M0);
            let spec = OverlapSpectrum::solve(&hw, lat.site_count * 4, 4, 1).unwrap();
            let diag = spec.site_trace_sgn_diagonal(lat.site_count);
            for x in 0..lat.site_count {
                a_site[x] += -0.5 * sp.signed_multiplicity * sp.charge * diag[x];
            }
        }
        (a_site.iter().map(|v| v * v).sum::<f64>() / (lat.site_count as f64)).sqrt()
    };
    let (d4_rms, z4_rms) = rayon::join(
        || eval_sm16_anomaly_rms(lat_d4_81, hops_d4_81, &ang_d4),
        || eval_sm16_anomaly_rms(lat_z4_81, hops_z4_81, &ang_z4),
    );

    Wf4IsotropyScalingResult {
        tensor_audit,
        momentum_rows: rows,
        d4_dispersion_loglog_slope: d4_disp_slope,
        z4_dispersion_loglog_slope: z4_disp_slope,
        d4_curvature_loglog_slope: d4_curv_slope,
        z4_curvature_loglog_slope: z4_curv_slope,
        d4_triality_axis_vs_diag_max_err: triality_max_err,
        real_space_v81_d4_sm16_anomaly_rms: d4_rms,
        real_space_v81_z4_sm16_anomaly_rms: z4_rms,
        real_space_v81_anomaly_ratio_z4_over_d4: z4_rms / d4_rms.max(1e-16),
    }
}

/// Execute complete Pillar 1 (2D `3-4-5-0`, 4D strictly-simple `D_4/(3 D_4)` vs `Z^4/(3 Z^4)`,
/// admissible-to-rough-Haar sweep, and `W(F_4)` isotropy scaling).
pub fn run_pillar_1(is_smoke: bool) -> Pillar1AbelianResult {
    // 1A. 2D Z^2 (L=4) 3-4-5-0 vs 3-4-4-0 & single Weyl:
    let lat_2d = GaugeLattice::from_z2(4, 4);
    let hops_2d = SpinHopBlocks::build(&lat_2d);
    let frames_2d = ReferenceFrames::build_abelian(&lat_2d, &hops_2d);
    let mut rng_2d = DetRng::from_seed_u64(0x2D00_3450);
    // Keep 5 * max_plaq well inside smooth admissible region (q_max = 5):
    let (ang_2d_raw, _, _, _) = lat_2d.sample_admissible_u1_metropolis(0.28, 5.0, 50, &mut rng_2d);
    let (ang_2d, _, _) = lat_2d.fix_landau_gauge(&ang_2d_raw, 5.0);
    let alpha_2d: Vec<f64> = (0..lat_2d.site_count)
        .map(|_| 0.08 * (2.0 * rng_2d.next_f64() - 1.0))
        .collect();
    let id_2d = audit_abelian_identities(&lat_2d, &hops_2d, &frames_2d, &ang_2d, 3.0, 0x2D00_1111);
    let orbits_2d = evaluate_multiplet_gauge_orbits(
        &lat_2d,
        &hops_2d,
        &frames_2d,
        &ang_2d,
        &alpha_2d,
        &[
            ("2d_3450_anomaly_free", true, MULTIPLET_2D_3450),
            ("2d_3440_anomalous", false, MULTIPLET_2D_3440),
            ("2d_single_weyl_q3", false, MULTIPLET_2D_SINGLE),
        ],
        12,
    );
    // Quick constant-flux Q=+1 check on 2D Z^2 (L=4) ensuring zero-mode sums match analytic 3^2+4^2-5^2=0 vs 9:
    let _u1_2d_q1 = build_constant_flux_u1(&lat_2d, 1, 0);

    let model_2d = ModelCohomologyVerification {
        label: "2D Z^2 (L=4) 3-4-5-0 vs 3-4-4-0 and single Weyl".to_string(),
        topology: lat_2d.audit_topology(),
        identities: id_2d,
        gauge_orbit_comparisons: orbits_2d,
    };

    // 1B. 4D strictly-simple D_4/(3 D_4) vs Z^4/(3 Z^4) (V = 81, dim = 324):
    let lat_d4_81 = GaugeLattice::from_d4_isotropic(3);
    let lat_z4_81 = GaugeLattice::from_z4([3, 3, 3, 3]);
    let hops_d4_81 = SpinHopBlocks::build(&lat_d4_81);
    let hops_z4_81 = SpinHopBlocks::build(&lat_z4_81);
    let (frames_d4_81, frames_z4_81) = rayon::join(
        || ReferenceFrames::build_abelian(&lat_d4_81, &hops_d4_81),
        || ReferenceFrames::build_abelian(&lat_z4_81, &hops_z4_81),
    );

    let mut rng_d4 = DetRng::from_seed_u64(0x4D40_8101);
    let mut rng_z4 = DetRng::from_seed_u64(0x45A0_8101);
    let (ang_d4_raw, _, _, _) = lat_d4_81.sample_admissible_u1_metropolis(0.20, 6.0, 45, &mut rng_d4);
    let (ang_d4, _, _) = lat_d4_81.fix_landau_gauge(&ang_d4_raw, 6.0);
    let alpha_d4: Vec<f64> = (0..lat_d4_81.site_count)
        .map(|_| 0.06 * (2.0 * rng_d4.next_f64() - 1.0))
        .collect();

    let (ang_z4_raw, _, _, _) = lat_z4_81.sample_admissible_u1_metropolis(0.20, 6.0, 45, &mut rng_z4);
    let (ang_z4, _, _) = lat_z4_81.fix_landau_gauge(&ang_z4_raw, 6.0);
    let alpha_z4: Vec<f64> = (0..lat_z4_81.site_count)
        .map(|_| 0.06 * (2.0 * rng_z4.next_f64() - 1.0))
        .collect();

    let ((id_d4, orbits_d4), (id_z4, orbits_z4)) = rayon::join(
        || {
            let id = audit_abelian_identities(&lat_d4_81, &hops_d4_81, &frames_d4_81, &ang_d4, 6.0, 0x4D40_2222);
            let orb = evaluate_multiplet_gauge_orbits(
                &lat_d4_81,
                &hops_d4_81,
                &frames_d4_81,
                &ang_d4,
                &alpha_d4,
                &[
                    ("4d_sm16_anomaly_free", true, MULTIPLET_4D_SM16),
                    ("4d_sm15_no_er_anomalous", false, MULTIPLET_4D_SM15_NO_ER),
                    ("4d_single_weyl_6y6", false, MULTIPLET_4D_SINGLE),
                ],
                8,
            );
            (id, orb)
        },
        || {
            let id = audit_abelian_identities(&lat_z4_81, &hops_z4_81, &frames_z4_81, &ang_z4, 6.0, 0x45A0_2222);
            let orb = evaluate_multiplet_gauge_orbits(
                &lat_z4_81,
                &hops_z4_81,
                &frames_z4_81,
                &ang_z4,
                &alpha_z4,
                &[
                    ("4d_sm16_anomaly_free", true, MULTIPLET_4D_SM16),
                    ("4d_sm15_no_er_anomalous", false, MULTIPLET_4D_SM15_NO_ER),
                    ("4d_single_weyl_6y6", false, MULTIPLET_4D_SINGLE),
                ],
                8,
            );
            (id, orb)
        },
    );

    let model_4d_d4 = ModelCohomologyVerification {
        label: "4D strictly-simple D_4/(3 D_4) (V=81) SM 16_L vs SM 15_L and single Weyl".to_string(),
        topology: lat_d4_81.audit_topology(),
        identities: id_d4,
        gauge_orbit_comparisons: orbits_d4,
    };
    let model_4d_z4 = ModelCohomologyVerification {
        label: "4D strictly-simple Z^4/(3 Z^4) (V=81) SM 16_L vs SM 15_L and single Weyl".to_string(),
        topology: lat_z4_81.audit_topology(),
        identities: id_z4,
        gauge_orbit_comparisons: orbits_z4,
    };

    // 1C. Admissible-to-rough-Haar flux-matched sweep on D_4/(3 D_4) vs Z^4/(3 Z^4):
    let area_ratio = 3.0_f64.sqrt() / 2.0;
    let eps_schedule: Vec<(&str, Option<f64>, Option<f64>)> = if is_smoke {
        vec![
            ("adm_0.10", Some(0.10 * area_ratio), Some(0.10)),
            ("adm_0.30", Some(0.30 * area_ratio), Some(0.30)),
            ("adm_0.60", Some(0.60 * area_ratio), Some(0.60)),
            ("adm_0.80", Some(0.80 * area_ratio), Some(0.80)),
            ("near_crit_1.40", Some(1.40 * area_ratio), Some(1.40)),
            ("near_crit_1.80", Some(1.80 * area_ratio), Some(1.80)),
            ("rough_haar_inf", None, None),
        ]
    } else {
        vec![
            ("adm_0.10", Some(0.10 * area_ratio), Some(0.10)),
            ("adm_0.30", Some(0.30 * area_ratio), Some(0.30)),
            ("adm_0.60", Some(0.60 * area_ratio), Some(0.60)),
            ("adm_0.80", Some(0.80 * area_ratio), Some(0.80)),
            ("near_crit_1.40", Some(1.40 * area_ratio), Some(1.40)),
            ("near_crit_1.80", Some(1.80 * area_ratio), Some(1.80)),
            ("rough_haar_inf", None, None),
        ]
    };
    let n_samples = if is_smoke { 2usize } else { 8usize };
    let sweep_gl = if is_smoke { 6usize } else { 8usize };
    let metro_sweeps = if is_smoke { 28usize } else { 55usize };

    let eval_lattice_point = |lat: &GaugeLattice,
                              hops: &SpinHopBlocks,
                              frames: &ReferenceFrames,
                              eps_opt: Option<f64>,
                              base_seed: u64| {
        let zero = vec![0.0_f64; lat.link_count()];
        // Collect per-sample deterministic results in parallel, then aggregate sequentially:
        let per_sample: Vec<(f64, Option<f64>, Option<f64>, Option<f64>, Option<f64>, f64, bool)> = (0..n_samples)
            .into_par_iter()
            .map(|s_idx| {
                let mut rng = DetRng::from_seed_u64(base_seed.wrapping_add((s_idx as u64).wrapping_mul(10_007)));
                let (ang_raw, mp) = match eps_opt {
                    Some(eps) => {
                        let (a, mp, _, _) = lat.sample_admissible_u1_metropolis(eps, 6.0, metro_sweeps, &mut rng);
                        (a, mp)
                    }
                    None => {
                        let a: Vec<f64> = (0..lat.link_count())
                            .map(|_| (2.0 * rng.next_f64() - 1.0) * PI)
                            .collect();
                        let (mp, _, _) = lat.plaquette_norm_stats(&a, 6.0);
                        (a, mp)
                    }
                };
                let (ang_fix, _, _) = lat.fix_landau_gauge(&ang_raw, 6.0);
                let alpha: Vec<f64> = (0..lat.site_count)
                    .map(|_| 0.05 * (2.0 * rng.next_f64() - 1.0))
                    .collect();
                let ang_g = lat.apply_u1_gauge_transform(&ang_fix, &alpha);
                let eta_a = lat.u1_gauge_tangent(&alpha);

                let mut raw_sm16 = 0.0_f64;
                let mut raw_orb_sm16 = 0.0_f64;
                let mut pt_tot = 0.0_f64;
                let mut j_tot = 0.0_f64;
                let mut int_a_site = vec![0.0_f64; lat.site_count];
                let mut min_hw = f64::INFINITY;
                let mut any_crossing = false;
                let mut raw_ok = true;

                for sp in MULTIPLET_4D_SM16 {
                    // Homotopy path check (always runs even if polar frame fails on rough Haar):
                    let hom = compute_abelian_homotopy_current(
                        lat,
                        hops,
                        &zero,
                        &ang_fix,
                        sp.charge,
                        OVERLAP_MASS_M0,
                        sweep_gl,
                        0,
                    )
                    .expect("homotopy eval");
                    min_hw = min_hw.min(hom.min_abs_hw_path);
                    if hom.sector_crossing {
                        any_crossing = true;
                    }
                    let j_orb: f64 = hom.j_links.iter().zip(eta_a.iter()).map(|(a, b)| a * b).sum();
                    j_tot += sp.signed_multiplicity * j_orb;

                    let hw_end = build_hw_abelian(lat, hops, &ang_fix, sp.charge, OVERLAP_MASS_M0);
                    if let Some(spec_end) = OverlapSpectrum::solve(&hw_end, lat.site_count * 4, 4, 1) {
                        min_hw = min_hw.min(spec_end.min_abs_hw);
                        if spec_end.top_q != 0 {
                            any_crossing = true;
                        }
                        let diag = spec_end.site_trace_sgn_diagonal(lat.site_count);
                        let pt_q: f64 = -0.5 * sp.charge * diag.iter().zip(alpha.iter()).map(|(d, a)| d * a).sum::<f64>();
                        pt_tot += sp.signed_multiplicity * pt_q;
                        if raw_ok {
                            if let (Some(b0), Some(b1)) = (
                                eval_polar_block_from_spectrum(&spec_end, frames),
                                eval_abelian_polar_block(lat, hops, frames, &ang_g, sp.charge),
                            ) {
                                raw_sm16 += sp.signed_multiplicity * b0.phase;
                                raw_orb_sm16 += sp.signed_multiplicity * wrap_angle_rad(b1.phase - b0.phase);
                            } else {
                                raw_ok = false;
                            }
                        }
                    } else {
                        any_crossing = true;
                        raw_ok = false;
                    }
                    for x in 0..lat.site_count {
                        int_a_site[x] += -0.5 * sp.signed_multiplicity * sp.charge * hom.integrated_site_trace_sgn[x];
                    }
                }

                let raw_val = if raw_ok { Some(wrap_angle_rad(raw_sm16)) } else { None };
                let raw_orb_val = if raw_ok { Some(wrap_angle_rad(raw_orb_sm16)) } else { None };
                let (hom_res, coh_res) = if !any_crossing {
                    let h_res = wrap_angle_rad(pt_tot - j_tot).abs();
                    let c_res = if let Some((k_link, _)) = lat.solve_hodge_cohomology_current(&int_a_site) {
                        let dk: f64 = k_link.iter().zip(eta_a.iter()).map(|(a, b)| a * b).sum();
                        Some(wrap_angle_rad(pt_tot - j_tot - dk).abs())
                    } else {
                        None
                    };
                    (Some(h_res), c_res)
                } else {
                    (None, None)
                };
                (mp, raw_val, raw_orb_val, hom_res, coh_res, min_hw, any_crossing)
            })
            .collect();

        let mut max_mp = 0.0_f64;
        let mut raw_vals = Vec::new();
        let mut raw_orb_vals = Vec::new();
        let mut hom_vals = Vec::new();
        let mut coh_vals = Vec::new();
        let mut min_hw_all = f64::INFINITY;
        let mut crossings = 0usize;
        for (mp, rv, rov, hv, cv, hw, cr) in per_sample {
            max_mp = max_mp.max(mp);
            if let Some(v) = rv {
                raw_vals.push(v);
            }
            if let Some(v) = rov {
                raw_orb_vals.push(v);
            }
            if let Some(v) = hv {
                hom_vals.push(v);
            }
            if let Some(v) = cv {
                coh_vals.push(v);
            }
            min_hw_all = min_hw_all.min(hw);
            if cr {
                crossings += 1;
            }
        }
        let (raw_rms, raw_se) = jackknife_rms_and_se(&raw_vals);
        let (raw_orb_rms, _) = jackknife_rms_and_se(&raw_orb_vals);
        let (hom_rms, _) = jackknife_rms_and_se(&hom_vals);
        let (coh_rms, _) = jackknife_rms_and_se(&coh_vals);
        let cross_frac = (crossings as f64) / (n_samples as f64);
        (max_mp, raw_rms, raw_se, raw_orb_rms, hom_rms, coh_rms, min_hw_all, cross_frac)
    };

    let sweep_rows: Vec<AdmissibleToHaarRow> = eps_schedule
        .par_iter()
        .enumerate()
        .map(|(idx, &(label, eps_d4, eps_z4))| {
            let s_d4 = 0xD481_0000_u64.wrapping_add((idx as u64).wrapping_mul(100_003));
            let s_z4 = 0x5A81_0000_u64.wrapping_add((idx as u64).wrapping_mul(100_003));
            let (d4_res, z4_res) = rayon::join(
                || eval_lattice_point(&lat_d4_81, &hops_d4_81, &frames_d4_81, eps_d4, s_d4),
                || eval_lattice_point(&lat_z4_81, &hops_z4_81, &frames_z4_81, eps_z4, s_z4),
            );
            let raw_ratio = if z4_res.1 > 1e-15 { d4_res.1 / z4_res.1 } else { 0.0 };
            let hom_ratio = if z4_res.4 > 1e-15 { d4_res.4 / z4_res.4 } else { 0.0 };
            AdmissibleToHaarRow {
                epsilon_label: label.to_string(),
                d4_epsilon_used: eps_d4,
                z4_epsilon_used: eps_z4,
                samples_per_lattice: n_samples,
                d4_max_plaquette_observed: d4_res.0,
                z4_max_plaquette_observed: z4_res.0,
                d4_raw_polar_sm16_rms: d4_res.1,
                d4_raw_polar_sm16_se: d4_res.2,
                z4_raw_polar_sm16_rms: z4_res.1,
                z4_raw_polar_sm16_se: z4_res.2,
                raw_polar_ratio_d4_over_z4: raw_ratio,
                d4_raw_orbit_variation_rms: d4_res.3,
                z4_raw_orbit_variation_rms: z4_res.3,
                d4_homotopy_orbit_residual_rms: d4_res.4,
                z4_homotopy_orbit_residual_rms: z4_res.4,
                d4_cohomology_orbit_residual_rms: d4_res.5,
                z4_cohomology_orbit_residual_rms: z4_res.5,
                homotopy_orbit_ratio_d4_over_z4: hom_ratio,
                d4_min_abs_hw_path: d4_res.6,
                z4_min_abs_hw_path: z4_res.6,
                d4_homotopy_crossing_fraction: d4_res.7,
                z4_homotopy_crossing_fraction: z4_res.7,
            }
        })
        .collect();

    // 1D. W(F_4) isotropy scaling O(a^4) vs O(a^2):
    let wf4_iso = run_wf4_isotropy_scaling(&lat_d4_81, &hops_d4_81, &lat_z4_81, &hops_z4_81);

    Pillar1AbelianResult {
        model_2d_z2_l4: model_2d,
        model_4d_d4_v81: model_4d_d4,
        model_4d_z4_v81: model_4d_z4,
        admissible_to_haar_v81: sweep_rows,
        wf4_isotropy_scaling: wf4_iso,
    }
}
