//! Pillar 3: Non-Abelian `SU(2)_L x U(1)_Y` finite-`a` cohomological obstruction (`O(eps^3)` on `SM 16_L`
//! vs `O(eps)` on anomalous `14`-Weyl vs `< 1e-14` on pure `SU(2)_L` via `W_8` real structure),
//! direct spatial locality profile `|d j_eta^{hom}(x) / d U_{y,nu}|` on `D_4` vs `Z^4`,
//! and global `pi_4(SU(2))` complex-phase deformation under `U(1)_Y` (`g_1` sweep).

use crate::lattice::{GaugeLattice, OVERLAP_MASS_M0};
use crate::linalg::{
    cmat_dag, cmat_mul, complex_lu_det, linear_regression, real_structure_basis_w8, wrap_angle_rad,
    C64, Su2,
};
use crate::overlap::{
    apply_su2_gauge_transform, build_dhw_abelian, build_dhw_su2_u1, build_hw_abelian,
    build_hw_su2_u1, compute_abelian_homotopy_current, compute_electroweak_homotopy_current,
    hopf_suspension_s4_to_su2, torus_to_s4_quadratic, OverlapSpectrum, SpinHopBlocks,
};
use crate::pillar_abelian::MULTIPLET_4D_SM16;
use base::rng::DetRng;
use rayon::prelude::*;
use serde::Serialize;
use std::collections::BTreeMap;

#[derive(Clone, Debug, Serialize)]
pub struct NonAbelianEpsilonRow {
    pub u1_amplitude_epsilon: f64,
    pub d4_sm16_orbit_defect: f64,
    pub d4_anom14_no_ll_orbit_defect: f64,
    pub d4_single_ql_orbit_defect: f64,
    pub z4_sm16_orbit_defect: f64,
    pub z4_anom14_no_ll_orbit_defect: f64,
    pub z4_single_ql_orbit_defect: f64,
    pub sm16_defect_ratio_d4_over_z4: f64,
    pub d4_min_abs_hw: f64,
    pub z4_min_abs_hw: f64,
}

#[derive(Clone, Debug, Serialize)]
pub struct NonAbelianObstructionResult {
    pub d4_lattice_name: String,
    pub z4_lattice_name: String,
    pub d4_w8_pure_su2_real_structure_imag_err: f64,
    pub z4_w8_pure_su2_real_structure_imag_err: f64,
    pub d4_nonabelian_integrability_defect: f64,
    pub z4_nonabelian_integrability_defect: f64,
    pub epsilon_sweep: Vec<NonAbelianEpsilonRow>,
    pub d4_sm16_loglog_slope: f64,
    pub d4_anom14_loglog_slope: f64,
    pub z4_sm16_loglog_slope: f64,
    pub z4_anom14_loglog_slope: f64,
}

#[derive(Clone, Debug, Serialize)]
pub struct LocalityShellRow {
    pub graph_distance: usize,
    pub mean_euclidean_distance: f64,
    pub link_count_in_shell: usize,
    pub max_abs_dj_du: f64,
    pub rms_abs_dj_du: f64,
    pub max_abs_omega: f64,
    pub rms_abs_omega: f64,
}

#[derive(Clone, Debug, Serialize)]
pub struct SpatialLocalityProfile {
    pub label: String,
    pub lattice_name: String,
    pub direct_fd_spot_check_max_rel_err: f64,
    pub shells: Vec<LocalityShellRow>,
    pub fitted_dj_du_decay_length_xi: f64,
    pub fitted_omega_decay_length_xi: f64,
    pub dj_du_tail_ratio_far_over_origin: f64,
    pub omega_tail_ratio_far_over_origin: f64,
}

#[derive(Clone, Debug, Serialize)]
pub struct Pi4DeformationRow {
    pub g1_coupling: f64,
    pub min_abs_hw_along_path: f64,
    pub single_doublet_ql_phase_rad: f64,
    pub single_doublet_ql_re: f64,
    pub single_doublet_ql_im: f64,
    pub single_doublet_ll_phase_rad: f64,
    pub three_doublets_ql_phase_rad: f64,
    pub three_doublets_ql_im_abs: f64,
    pub sm_four_doublets_phase_rad: f64,
    pub sm_four_doublets_re: f64,
    pub sm_four_doublets_im_abs: f64,
    pub hopf_ablated_control_phase_rad: f64,
}

#[derive(Clone, Debug, Serialize)]
pub struct Pi4ComplexDeformationResult {
    pub lattice_name: String,
    pub m_steps: usize,
    pub m0_used: f64,
    pub g1_sweep: Vec<Pi4DeformationRow>,
    pub g1_zero_single_doublet_exact_minus_one_err: f64,
    pub g1_zero_sm_four_doublets_exact_plus_one_err: f64,
    pub g1_zero_ablated_control_exact_plus_one_err: f64,
    pub single_doublet_im_loglog_slope: f64,
    pub sm_four_doublets_im_loglog_slope: f64,
}

#[derive(Clone, Debug, Serialize)]
pub struct Pillar3ElectroweakResult {
    pub nonabelian_obstruction: NonAbelianObstructionResult,
    pub locality_abelian_d4_v81: SpatialLocalityProfile,
    pub locality_abelian_z4_v81: SpatialLocalityProfile,
    pub locality_electroweak_d4_v32: SpatialLocalityProfile,
    pub locality_electroweak_z4_v32: SpatialLocalityProfile,
    pub pi4_complex_deformation: Pi4ComplexDeformationResult,
}

/// Measure `max |Im(W_8 H_W W_8^dag)|` on pure `SU(2)_L` (`Y = 0`) to prove exact real structure.
pub fn check_w8_real_structure_error(lat: &GaugeLattice, hw: &[C64]) -> f64 {
    let w8 = real_structure_basis_w8();
    let n = lat.site_count * 8;
    let mut max_im = 0.0_f64;
    for sx in 0..lat.site_count {
        for sy in 0..lat.site_count {
            // Check if block (sx, sy) is nonzero:
            let mut has_nz = false;
            for a in 0..8 {
                for b in 0..8 {
                    if hw[(sx * 8 + a) * n + (sy * 8 + b)].norm_sqr() > 0.0 {
                        has_nz = true;
                        break;
                    }
                }
                if has_nz {
                    break;
                }
            }
            if !has_nz {
                continue;
            }
            for a in 0..8 {
                for b in 0..8 {
                    let mut acc = C64::new(0.0, 0.0);
                    for p in 0..8 {
                        let wap = w8[a][p];
                        if wap.norm_sqr() == 0.0 {
                            continue;
                        }
                        for q in 0..8 {
                            let wbq = w8[b][q];
                            if wbq.norm_sqr() == 0.0 {
                                continue;
                            }
                            acc += wap * hw[(sx * 8 + p) * n + (sy * 8 + q)] * wbq.conj();
                        }
                    }
                    max_im = max_im.max(acc.im.abs());
                }
            }
        }
    }
    max_im
}

/// Build a deterministic non-commuting `SU(2)_L` Lie-algebra field `X_l` (with `[U_mu, U_nu] != 0`)
/// and static `U(1)_Y` angle field `A_l` plus a non-central `SU(2)_L` site gauge generator `omega_x`.
fn build_electroweak_test_fields(
    lat: &GaugeLattice,
    seed: u64,
) -> (Vec<[f64; 3]>, Vec<Su2>, Vec<f64>, Vec<[f64; 3]>) {
    let mut rng = DetRng::from_seed_u64(seed);
    let n_links = lat.link_count();
    let su2_amp = 0.22_f64;
    let x_vecs: Vec<[f64; 3]> = (0..n_links)
        .map(|_| {
            [
                su2_amp * (2.0 * rng.next_f64() - 1.0),
                su2_amp * (2.0 * rng.next_f64() - 1.0),
                su2_amp * (2.0 * rng.next_f64() - 1.0),
            ]
        })
        .collect();
    let su2_links: Vec<Su2> = x_vecs.iter().map(|&v| Su2::from_exp(v)).collect();
    // Base unit-amplitude smooth U(1)_Y background (scaled by epsilon during sweep):
    let (u1_unit, _, _, _) = lat.sample_admissible_u1_metropolis(0.45, 6.0, 30, &mut rng);
    // Non-central SU(2)_L site gauge generator omega_x in R^3:
    let omega_site: Vec<[f64; 3]> = (0..lat.site_count)
        .map(|_| {
            [
                0.15 * (2.0 * rng.next_f64() - 1.0),
                0.15 * (2.0 * rng.next_f64() - 1.0),
                0.15 * (2.0 * rng.next_f64() - 1.0),
            ]
        })
        .collect();
    (x_vecs, su2_links, u1_unit, omega_site)
}

/// Evaluate the exact non-Abelian `SU(2)_L` infinitesimal gauge-orbit variation defect
/// `Delta_omega^{NA} = Delta_Phi_pt(omega) - j_{delta_omega U}^{hom}(U)`
/// for a doublet of hypercharge `q_y` along the non-central `SU(2)_L` generator `omega_site`.
fn eval_nonabelian_su2_orbit_defect(
    lat: &GaugeLattice,
    hops: &SpinHopBlocks,
    x_vecs: &[[f64; 3]],
    su2_links: &[Su2],
    u1_angles: &[f64],
    omega_site: &[[f64; 3]],
    q_y: f64,
    gl_order: usize,
) -> (f64, f64) {
    let n_links = lat.link_count();
    let n_dbl = lat.site_count * 8;
    let id_su2 = vec![Su2::ID; n_links];
    let zero_u1 = vec![0.0_f64; n_links];

    // 1. Exact parallel-transport gauge variation Delta_Phi_pt(omega) = -(1/2) Tr(Omega sgn(H_W(U))),
    //    where Omega_x = omega_x . sigma acts on color indices inside each site-spin block:
    let hw = build_hw_su2_u1(lat, hops, su2_links, u1_angles, q_y, OVERLAP_MASS_M0);
    let spec = OverlapSpectrum::solve(&hw, n_dbl, 4, 2).expect("gapped electroweak H_W");
    let mut tr_omega_sgn = 0.0_f64;
    for k in 0..n_dbl {
        let sk = if k < spec.k_neg { -1.0 } else { 1.0 };
        let col = &spec.vecs[k * n_dbl..(k + 1) * n_dbl];
        for s in 0..lat.site_count {
            let om = omega_site[s];
            // Omega_s = [[om_z, om_x - i om_y], [om_x + i om_y, -om_z]]?
            // Wait: CHECK Pauli sign matching Su2::from_exp!
            // In Su2::to_mat2: exp(i (v_x sigma_1 + v_y sigma_2 + v_z sigma_3))
            // = [[cos + i sin v_z, sin v_y + i sin v_x], [-sin v_y + i sin v_x, cos - i sin v_z]]
            // Differentiate at v = 0: i H_gen = [[i om_z, om_y + i om_x], [-om_y + i om_x, -i om_z]]
            // => H_gen = [[om_z, om_x - i om_y], [om_x + i om_y, -om_z]] = om_x sigma_1 + om_y sigma_2 + om_z sigma_3!
            let o00 = C64::new(om[2], 0.0);
            let o01 = C64::new(om[0], -om[1]);
            let o10 = C64::new(om[0], om[1]);
            let o11 = C64::new(-om[2], 0.0);
            for spin in 0..4 {
                let b = (s * 4 + spin) * 2;
                let v0 = col[b];
                let v1 = col[b + 1];
                let expect = v0.conj() * (o00 * v0 + o01 * v1) + v1.conj() * (o10 * v0 + o11 * v1);
                tr_omega_sgn += sk * expect.re;
            }
        }
    }
    let pt_delta = -0.5 * tr_omega_sgn;

    // 2. Exact gauge tangent in Lie algebra coordinates X_l = log(U_l):
    //    Under g(t) = exp(t (0, omega_x)), dU_l/dt = (0, omega_s) * U_l - U_l * (0, omega_t),
    //    and dX_l = dlog_{X_l}(dU_l)!
    let mut dx_gauge = vec![[0.0_f64; 3]; n_links];
    for s in 0..lat.site_count {
        let g_dot_s = Su2::new(0.0, omega_site[s][0], omega_site[s][1], omega_site[s][2]);
        for d in 0..lat.dirs_per_site {
            let t = lat.target[s][d];
            let g_dot_t = Su2::new(0.0, omega_site[t][0], omega_site[t][1], omega_site[t][2]);
            let idx = s * lat.dirs_per_site + d;
            let dq = g_dot_s.mul(su2_links[idx]).sub(su2_links[idx].mul(g_dot_t));
            dx_gauge[idx] = Su2::dlog_vec(x_vecs[idx], dq);
        }
    }

    // 3. Exact homotopy measure current j_{delta_omega U}^{hom}(U):
    let hom = compute_electroweak_homotopy_current(
        lat,
        hops,
        &id_su2,
        x_vecs,
        &zero_u1,
        u1_angles,
        q_y,
        OVERLAP_MASS_M0,
        gl_order,
        0,
    );
    assert!(!hom.sector_crossing, "Electroweak homotopy unexpectedly crossed topology wall");
    let mut j_orbit = 0.0_f64;
    for i in 0..n_links {
        j_orbit += hom.j_su2_log_links[i][0] * dx_gauge[i][0]
            + hom.j_su2_log_links[i][1] * dx_gauge[i][1]
            + hom.j_su2_log_links[i][2] * dx_gauge[i][2];
    }
    (pt_delta - j_orbit, spec.min_abs_hw.min(hom.min_abs_hw_path))
}

/// Verify exact non-Abelian `SU(2)_L x U(1)_Y` integrability `|d_{eta1} j_{eta2} - d_{eta2} j_{eta1} - Omega_{12}| < 1e-9`
/// for arbitrary non-commuting `SU(2)_L` Lie-algebra tangents `eta1_x, eta2_x` at nonzero `U(1)_Y`.
fn verify_nonabelian_integrability(
    lat: &GaugeLattice,
    hops: &SpinHopBlocks,
    x_vecs: &[[f64; 3]],
    su2_links: &[Su2],
    u1_angles: &[f64],
    q_y: f64,
    seed: u64,
) -> f64 {
    let n_links = lat.link_count();
    let n_dbl = lat.site_count * 8;
    let id_su2 = vec![Su2::ID; n_links];
    let zero_u1 = vec![0.0_f64; n_links];
    let mut rng = DetRng::from_seed_u64(seed);
    let eta1_x: Vec<[f64; 3]> = (0..n_links)
        .map(|_| {
            [
                0.25 * (2.0 * rng.next_f64() - 1.0),
                0.25 * (2.0 * rng.next_f64() - 1.0),
                0.25 * (2.0 * rng.next_f64() - 1.0),
            ]
        })
        .collect();
    let eta2_x: Vec<[f64; 3]> = (0..n_links)
        .map(|_| {
            [
                0.25 * (2.0 * rng.next_f64() - 1.0),
                0.25 * (2.0 * rng.next_f64() - 1.0),
                0.25 * (2.0 * rng.next_f64() - 1.0),
            ]
        })
        .collect();
    let h = 1e-4;
    let shift_x = |dir: &[[f64; 3]], sgn: f64| -> Vec<[f64; 3]> {
        (0..n_links)
            .map(|i| {
                [
                    x_vecs[i][0] + sgn * h * dir[i][0],
                    x_vecs[i][1] + sgn * h * dir[i][1],
                    x_vecs[i][2] + sgn * h * dir[i][2],
                ]
            })
            .collect()
    };
    let x1p = shift_x(&eta1_x, 1.0);
    let x1m = shift_x(&eta1_x, -1.0);
    let x2p = shift_x(&eta2_x, 1.0);
    let x2m = shift_x(&eta2_x, -1.0);
    let ((j1p, j1m), (j2p, j2m)) = rayon::join(
        || {
            rayon::join(
                || compute_electroweak_homotopy_current(lat, hops, &id_su2, &x1p, &zero_u1, u1_angles, q_y, OVERLAP_MASS_M0, 8, 0),
                || compute_electroweak_homotopy_current(lat, hops, &id_su2, &x1m, &zero_u1, u1_angles, q_y, OVERLAP_MASS_M0, 8, 0),
            )
        },
        || {
            rayon::join(
                || compute_electroweak_homotopy_current(lat, hops, &id_su2, &x2p, &zero_u1, u1_angles, q_y, OVERLAP_MASS_M0, 8, 0),
                || compute_electroweak_homotopy_current(lat, hops, &id_su2, &x2m, &zero_u1, u1_angles, q_y, OVERLAP_MASS_M0, 8, 0),
            )
        },
    );
    let dot3 = |a: &[[f64; 3]], b: &[[f64; 3]]| -> f64 {
        a.iter()
            .zip(b.iter())
            .map(|(u, v)| u[0] * v[0] + u[1] * v[1] + u[2] * v[2])
            .sum()
    };
    let d1_j2 = (dot3(&j1p.j_su2_log_links, &eta2_x) - dot3(&j1m.j_su2_log_links, &eta2_x)) * (0.5 / h);
    let d2_j1 = (dot3(&j2p.j_su2_log_links, &eta1_x) - dot3(&j2m.j_su2_log_links, &eta1_x)) * (0.5 / h);

    let spec = OverlapSpectrum::solve(
        &build_hw_su2_u1(lat, hops, su2_links, u1_angles, q_y, OVERLAP_MASS_M0),
        n_dbl,
        4,
        2,
    )
    .unwrap();
    let dq1: Vec<Su2> = (0..n_links)
        .map(|i| Su2::dexp_tangent(x_vecs[i], eta1_x[i]))
        .collect();
    let dq2: Vec<Su2> = (0..n_links)
        .map(|i| Su2::dexp_tangent(x_vecs[i], eta2_x[i]))
        .collect();
    let dhw1 = build_dhw_su2_u1(lat, hops, su2_links, &dq1, u1_angles, &zero_u1, q_y);
    let dhw2 = build_dhw_su2_u1(lat, hops, su2_links, &dq2, u1_angles, &zero_u1, q_y);
    let omega_12 = spec.berry_curvature_pair(&dhw1, &dhw2);
    (d1_j2 - d2_j1 - omega_12).abs()
}

fn run_nonabelian_obstruction(
    lat_d4: &GaugeLattice,
    hops_d4: &SpinHopBlocks,
    lat_z4: &GaugeLattice,
    hops_z4: &SpinHopBlocks,
    is_smoke: bool,
) -> NonAbelianObstructionResult {
    let (x_d4, u_d4, u1_unit_d4, om_d4) = build_electroweak_test_fields(lat_d4, 0x3A00_0D40);
    let (x_z4, u_z4, u1_unit_z4, om_z4) = build_electroweak_test_fields(lat_z4, 0x3A00_05A0);
    let zero_d4 = vec![0.0_f64; lat_d4.link_count()];
    let zero_z4 = vec![0.0_f64; lat_z4.link_count()];

    let ((w8_d4, w8_z4), (int_d4, int_z4)) = rayon::join(
        || {
            rayon::join(
                || check_w8_real_structure_error(lat_d4, &build_hw_su2_u1(lat_d4, hops_d4, &u_d4, &zero_d4, 0.0, OVERLAP_MASS_M0)),
                || check_w8_real_structure_error(lat_z4, &build_hw_su2_u1(lat_z4, hops_z4, &u_z4, &zero_z4, 0.0, OVERLAP_MASS_M0)),
            )
        },
        || {
            let u1_d4_chk: Vec<f64> = u1_unit_d4.iter().map(|&a| 0.25 * a).collect();
            let u1_z4_chk: Vec<f64> = u1_unit_z4.iter().map(|&a| 0.25 * a).collect();
            rayon::join(
                || verify_nonabelian_integrability(lat_d4, hops_d4, &x_d4, &u_d4, &u1_d4_chk, 1.0, 0x3B00_0D41),
                || verify_nonabelian_integrability(lat_z4, hops_z4, &x_z4, &u_z4, &u1_z4_chk, 1.0, 0x3B00_05A1),
            )
        },
    );

    let eps_list = [0.0_f64, 0.05, 0.10, 0.20, 0.40];
    let gl_order = if is_smoke { 6usize } else { 12usize };
    let rows: Vec<NonAbelianEpsilonRow> = eps_list
        .par_iter()
        .map(|&eps| {
            let u1_d4: Vec<f64> = u1_unit_d4.iter().map(|&a| eps * a).collect();
            let u1_z4: Vec<f64> = u1_unit_z4.iter().map(|&a| eps * a).collect();
            let ((d4_ql, d4_ll), (z4_ql, z4_ll)) = rayon::join(
                || {
                    rayon::join(
                        || eval_nonabelian_su2_orbit_defect(lat_d4, hops_d4, &x_d4, &u_d4, &u1_d4, &om_d4, 1.0, gl_order),
                        || eval_nonabelian_su2_orbit_defect(lat_d4, hops_d4, &x_d4, &u_d4, &u1_d4, &om_d4, -3.0, gl_order),
                    )
                },
                || {
                    rayon::join(
                        || eval_nonabelian_su2_orbit_defect(lat_z4, hops_z4, &x_z4, &u_z4, &u1_z4, &om_z4, 1.0, gl_order),
                        || eval_nonabelian_su2_orbit_defect(lat_z4, hops_z4, &x_z4, &u_z4, &u1_z4, &om_z4, -3.0, gl_order),
                    )
                },
            );
            // Singlets are SU(2)_L-invariant (contribute 0 to SU(2)_L gauge orbit).
            // SM 16_L: 3 * q_L (6Y=+1) + 1 * l_L (6Y=-3). Anomalous 14-Weyl (no l_L): 3 * q_L.
            let d4_sm16 = (3.0 * d4_ql.0 + d4_ll.0).abs();
            let d4_14w = (3.0 * d4_ql.0).abs();
            let z4_sm16 = (3.0 * z4_ql.0 + z4_ll.0).abs();
            let z4_14w = (3.0 * z4_ql.0).abs();
            NonAbelianEpsilonRow {
                u1_amplitude_epsilon: eps,
                d4_sm16_orbit_defect: d4_sm16,
                d4_anom14_no_ll_orbit_defect: d4_14w,
                d4_single_ql_orbit_defect: d4_ql.0.abs(),
                z4_sm16_orbit_defect: z4_sm16,
                z4_anom14_no_ll_orbit_defect: z4_14w,
                z4_single_ql_orbit_defect: z4_ql.0.abs(),
                sm16_defect_ratio_d4_over_z4: if z4_sm16 > 1e-16 { d4_sm16 / z4_sm16 } else { 0.0 },
                d4_min_abs_hw: d4_ql.1.min(d4_ll.1),
                z4_min_abs_hw: z4_ql.1.min(z4_ll.1),
            }
        })
        .collect();

    let fit_eps: Vec<f64> = rows.iter().filter(|r| r.u1_amplitude_epsilon > 0.0).map(|r| r.u1_amplitude_epsilon.ln()).collect();
    let d4_sm16_y: Vec<f64> = rows.iter().filter(|r| r.u1_amplitude_epsilon > 0.0).map(|r| r.d4_sm16_orbit_defect.max(1e-16).ln()).collect();
    let d4_14w_y: Vec<f64> = rows.iter().filter(|r| r.u1_amplitude_epsilon > 0.0).map(|r| r.d4_anom14_no_ll_orbit_defect.max(1e-16).ln()).collect();
    let z4_sm16_y: Vec<f64> = rows.iter().filter(|r| r.u1_amplitude_epsilon > 0.0).map(|r| r.z4_sm16_orbit_defect.max(1e-16).ln()).collect();
    let z4_14w_y: Vec<f64> = rows.iter().filter(|r| r.u1_amplitude_epsilon > 0.0).map(|r| r.z4_anom14_no_ll_orbit_defect.max(1e-16).ln()).collect();

    NonAbelianObstructionResult {
        d4_lattice_name: lat_d4.name.clone(),
        z4_lattice_name: lat_z4.name.clone(),
        d4_w8_pure_su2_real_structure_imag_err: w8_d4,
        z4_w8_pure_su2_real_structure_imag_err: w8_z4,
        d4_nonabelian_integrability_defect: int_d4,
        z4_nonabelian_integrability_defect: int_z4,
        epsilon_sweep: rows,
        d4_sm16_loglog_slope: linear_regression(&fit_eps, &d4_sm16_y).0,
        d4_anom14_loglog_slope: linear_regression(&fit_eps, &d4_14w_y).0,
        z4_sm16_loglog_slope: linear_regression(&fit_eps, &z4_sm16_y).0,
        z4_anom14_loglog_slope: linear_regression(&fit_eps, &z4_14w_y).0,
    }
}

/// Measure exact spatial locality profile `|d j_{eta_0}^{hom} / d A_{y,nu}|` AND `|Omega(eta_0, eta_y)|`
/// across ALL links `(y, nu)` on an Abelian `SM 16_L` background using the exact integrability shortcut:
/// `d_{eta_y} j_{eta_0}^{hom} = d_{eta_0} j_{eta_y}^{hom} - Omega(eta_0, eta_y)`,
/// dual-method cross-checked against direct central FD on `eta_y` at 2 distinct links!
fn measure_abelian_locality_profile(
    label: &str,
    lat: &GaugeLattice,
    hops: &SpinHopBlocks,
    eps_adm: f64,
    seed: u64,
    is_smoke: bool,
) -> SpatialLocalityProfile {
    let mut rng = DetRng::from_seed_u64(seed);
    let (angles_raw, _, _, _) = lat.sample_admissible_u1_metropolis(eps_adm, 6.0, 35, &mut rng);
    let (angles, _, _) = lat.fix_landau_gauge(&angles_raw, 6.0);
    let n_links = lat.link_count();
    let zero = vec![0.0_f64; n_links];
    let probe_link = 0usize; // site 0, dir 0
    let h = 1e-4;
    let mut ang_p = angles.clone();
    let mut ang_m = angles.clone();
    ang_p[probe_link] += h;
    ang_m[probe_link] -= h;
    let mut eta0 = vec![0.0_f64; n_links];
    eta0[probe_link] = 1.0;
    let loc_gl = if is_smoke { 6usize } else { 8usize };

    // Sum SM 16_L species in parallel:
    let species_profiles: Vec<(Vec<f64>, Vec<f64>)> = MULTIPLET_4D_SM16
        .par_iter()
        .map(|sp| {
            let jp = compute_abelian_homotopy_current(lat, hops, &zero, &ang_p, sp.charge, OVERLAP_MASS_M0, loc_gl, 0).unwrap();
            let jm = compute_abelian_homotopy_current(lat, hops, &zero, &ang_m, sp.charge, OVERLAP_MASS_M0, loc_gl, 0).unwrap();
            let hw = build_hw_abelian(lat, hops, &angles, sp.charge, OVERLAP_MASS_M0);
            let spec = OverlapSpectrum::solve(&hw, lat.site_count * 4, 4, 1).unwrap();
            let dhw0 = build_dhw_abelian(lat, hops, &angles, &eta0, sp.charge);
            let m0 = spec.curvature_dual_matrix(&dhw0);
            let omega_y = spec.contract_dual_all_abelian_links(lat, hops, &m0, &angles, sp.charge, 1.0);
            let mut dj_du = vec![0.0_f64; n_links];
            let mut om = vec![0.0_f64; n_links];
            for l in 0..n_links {
                let d0_jy = (jp.j_links[l] - jm.j_links[l]) * (0.5 / h);
                dj_du[l] = sp.signed_multiplicity * (d0_jy - omega_y[l]);
                om[l] = sp.signed_multiplicity * omega_y[l];
            }
            (dj_du, om)
        })
        .collect();

    let mut total_dj = vec![0.0_f64; n_links];
    let mut total_om = vec![0.0_f64; n_links];
    for (dj, om) in species_profiles {
        for l in 0..n_links {
            total_dj[l] += dj[l];
            total_om[l] += om[l];
        }
    }

    // Direct central-FD spot check on distant link(s) to verify exact shortcut accuracy:
    let check_links: Vec<usize> = if is_smoke {
        vec![(n_links / 2).min(n_links - 1)]
    } else {
        vec![lat.dirs_per_site.min(n_links - 1), (n_links / 2).min(n_links - 1)]
    };
    let mut max_rel_err = 0.0_f64;
    for &yl in &check_links {
        let mut yp = angles.clone();
        let mut ym = angles.clone();
        yp[yl] += h;
        ym[yl] -= h;
        let fd_terms: Vec<f64> = MULTIPLET_4D_SM16
            .par_iter()
            .map(|sp| {
                let jp = compute_abelian_homotopy_current(lat, hops, &zero, &yp, sp.charge, OVERLAP_MASS_M0, loc_gl, 0).unwrap();
                let jm = compute_abelian_homotopy_current(lat, hops, &zero, &ym, sp.charge, OVERLAP_MASS_M0, loc_gl, 0).unwrap();
                sp.signed_multiplicity * (jp.j_links[probe_link] - jm.j_links[probe_link]) * (0.5 / h)
            })
            .collect();
        let fd_val: f64 = fd_terms.into_iter().sum();
        let rel = (fd_val - total_dj[yl]).abs() / fd_val.abs().max(1e-10);
        max_rel_err = max_rel_err.max(rel);
    }

    summarize_locality_shells(label, lat, &total_dj, &total_om, max_rel_err)
}

/// Measure exact spatial locality profile `|d j_{eta_0}^{hom} / d A_{y,nu}|` AND `|Omega(eta_0, eta_y)|`
/// on a non-Abelian `SU(2)_L x U(1)_Y` `SM 16_L` doublet background (`3 q_L + 1 l_L`)!
fn measure_electroweak_locality_profile(
    label: &str,
    lat: &GaugeLattice,
    hops: &SpinHopBlocks,
    seed: u64,
) -> SpatialLocalityProfile {
    let (x_vecs, su2_links, u1_unit, _) = build_electroweak_test_fields(lat, seed);
    let u1_angles: Vec<f64> = u1_unit.iter().map(|&a| 0.25 * a).collect();
    let n_links = lat.link_count();
    let id_su2 = vec![Su2::ID; n_links];
    let zero_u1 = vec![0.0_f64; n_links];
    let probe_link = 0usize;
    let h = 1e-4;
    let mut a_p = u1_angles.clone();
    let mut a_m = u1_angles.clone();
    a_p[probe_link] += h;
    a_m[probe_link] -= h;
    let mut eta0_u1 = vec![0.0_f64; n_links];
    eta0_u1[probe_link] = 1.0;
    let z_dq = vec![Su2::ZERO; n_links];

    let doublet_specs = [(1.0_f64, 3.0_f64), (-3.0_f64, 1.0_f64)];
    let parts: Vec<(Vec<f64>, Vec<f64>)> = doublet_specs
        .par_iter()
        .map(|&(qy, mult)| {
            let jp = compute_electroweak_homotopy_current(lat, hops, &id_su2, &x_vecs, &zero_u1, &a_p, qy, OVERLAP_MASS_M0, 8, 0);
            let jm = compute_electroweak_homotopy_current(lat, hops, &id_su2, &x_vecs, &zero_u1, &a_m, qy, OVERLAP_MASS_M0, 8, 0);
            let hw = build_hw_su2_u1(lat, hops, &su2_links, &u1_angles, qy, OVERLAP_MASS_M0);
            let spec = OverlapSpectrum::solve(&hw, lat.site_count * 8, 4, 2).unwrap();
            let dhw0 = build_dhw_su2_u1(lat, hops, &su2_links, &z_dq, &u1_angles, &eta0_u1, qy);
            let m0 = spec.curvature_dual_matrix(&dhw0);
            let (omega_y, _) = spec.contract_dual_all_electroweak_links(
                lat, hops, &m0, &su2_links, &x_vecs, &u1_angles, qy, 1.0,
            );
            let mut dj_du = vec![0.0_f64; n_links];
            let mut om = vec![0.0_f64; n_links];
            for l in 0..n_links {
                let d0_jy = (jp.j_u1_links[l] - jm.j_u1_links[l]) * (0.5 / h);
                dj_du[l] = mult * (d0_jy - omega_y[l]);
                om[l] = mult * omega_y[l];
            }
            (dj_du, om)
        })
        .collect();

    let mut total_dj = vec![0.0_f64; n_links];
    let mut total_om = vec![0.0_f64; n_links];
    for (dj, om) in parts {
        for l in 0..n_links {
            total_dj[l] += dj[l];
            total_om[l] += om[l];
        }
    }

    // Direct central-FD spot check at one distant link:
    let yl = (n_links / 2).min(n_links - 1);
    let mut yp = u1_angles.clone();
    let mut ym = u1_angles.clone();
    yp[yl] += h;
    ym[yl] -= h;
    let fd_terms: Vec<f64> = doublet_specs
        .par_iter()
        .map(|&(qy, mult)| {
            let jp = compute_electroweak_homotopy_current(lat, hops, &id_su2, &x_vecs, &zero_u1, &yp, qy, OVERLAP_MASS_M0, 8, 0);
            let jm = compute_electroweak_homotopy_current(lat, hops, &id_su2, &x_vecs, &zero_u1, &ym, qy, OVERLAP_MASS_M0, 8, 0);
            mult * (jp.j_u1_links[probe_link] - jm.j_u1_links[probe_link]) * (0.5 / h)
        })
        .collect();
    let fd_val: f64 = fd_terms.into_iter().sum();
    let rel_err = (fd_val - total_dj[yl]).abs() / fd_val.abs().max(1e-10);

    summarize_locality_shells(label, lat, &total_dj, &total_om, rel_err)
}

fn summarize_locality_shells(
    label: &str,
    lat: &GaugeLattice,
    dj_du: &[f64],
    omega: &[f64],
    spot_check_rel_err: f64,
) -> SpatialLocalityProfile {
    let g_dists = lat.graph_distances_from(0);
    // Group links (y, d) by minimum graph distance of endpoints {y, target(y,d)} from site 0:
    let mut shells_map: BTreeMap<usize, Vec<(f64, f64, f64)>> = BTreeMap::new();
    for s in 0..lat.site_count {
        for d in 0..lat.dirs_per_site {
            let l = s * lat.dirs_per_site + d;
            let t = lat.target[s][d];
            let gd = g_dists[s].min(g_dists[t]);
            let ed = lat.periodic_euclidean_distance(0, s).min(lat.periodic_euclidean_distance(0, t));
            shells_map
                .entry(gd)
                .or_default()
                .push((ed, dj_du[l].abs(), omega[l].abs()));
        }
    }
    let mut shells = Vec::new();
    let mut fit_d = Vec::new();
    let mut fit_log_dj = Vec::new();
    let mut fit_log_om = Vec::new();
    for (gd, items) in shells_map {
        let cnt = items.len();
        let mean_ed = items.iter().map(|x| x.0).sum::<f64>() / (cnt as f64);
        let max_dj = items.iter().map(|x| x.1).fold(0.0_f64, f64::max);
        let rms_dj = (items.iter().map(|x| x.1 * x.1).sum::<f64>() / (cnt as f64)).sqrt();
        let max_om = items.iter().map(|x| x.2).fold(0.0_f64, f64::max);
        let rms_om = (items.iter().map(|x| x.2 * x.2).sum::<f64>() / (cnt as f64)).sqrt();
        if max_dj > 1e-16 && max_om > 1e-16 {
            fit_d.push(mean_ed);
            fit_log_dj.push(max_dj.ln());
            fit_log_om.push(max_om.ln());
        }
        shells.push(LocalityShellRow {
            graph_distance: gd,
            mean_euclidean_distance: mean_ed,
            link_count_in_shell: cnt,
            max_abs_dj_du: max_dj,
            rms_abs_dj_du: rms_dj,
            max_abs_omega: max_om,
            rms_abs_omega: rms_om,
        });
    }
    let slope_dj = linear_regression(&fit_d, &fit_log_dj).0;
    let slope_om = linear_regression(&fit_d, &fit_log_om).0;
    let xi_dj = if slope_dj < -1e-9 { -1.0 / slope_dj } else { 0.0 };
    let xi_om = if slope_om < -1e-9 { -1.0 / slope_om } else { 0.0 };
    let dj_origin = shells.first().map(|s| s.max_abs_dj_du).unwrap_or(1.0).max(1e-16);
    let dj_far = shells.last().map(|s| s.max_abs_dj_du).unwrap_or(0.0);
    let om_origin = shells.first().map(|s| s.max_abs_omega).unwrap_or(1.0).max(1e-16);
    let om_far = shells.last().map(|s| s.max_abs_omega).unwrap_or(0.0);

    SpatialLocalityProfile {
        label: label.to_string(),
        lattice_name: lat.name.clone(),
        direct_fd_spot_check_max_rel_err: spot_check_rel_err,
        shells,
        fitted_dj_du_decay_length_xi: xi_dj,
        fitted_omega_decay_length_xi: xi_om,
        dj_du_tail_ratio_far_over_origin: dj_far / dj_origin,
        omega_tail_ratio_far_over_origin: om_far / om_origin,
    }
}

/// Evaluate exact complex parallel-transport holonomy `H(g_1; q_y) in U(1)` along the `pi_4(SU(2))`
/// Hopf-suspension loop `U_{SU(2)}(s) = geodesic(I, I^{g_W}, s)` in a static `U(1)_Y` background `g_1 * A_Y`.
#[cfg(test)]
pub fn eval_pi4_complex_holonomy_pub(
    lat: &GaugeLattice,
    hops: &SpinHopBlocks,
    g_sites: &[Su2],
    u1_angles: &[f64],
    q_y: f64,
    m0: f64,
    m_steps: usize,
) -> (f64, f64) {
    eval_pi4_complex_holonomy(lat, hops, g_sites, u1_angles, q_y, m0, m_steps)
}

fn eval_pi4_complex_holonomy(
    lat: &GaugeLattice,
    hops: &SpinHopBlocks,
    g_sites: &[Su2],
    u1_angles: &[f64],
    q_y: f64,
    m0: f64,
    m_steps: usize,
) -> (f64, f64) {
    let n_links = lat.link_count();
    let n_dbl = lat.site_count * 8;
    let half = n_dbl / 2;
    let u0 = vec![Su2::ID; n_links];
    let u1 = apply_su2_gauge_transform(lat, &u0, g_sites);

    let step_bases: Vec<(Vec<C64>, f64)> = (0..=m_steps)
        .into_par_iter()
        .map(|step| {
            let s = (step as f64) / (m_steps as f64);
            let u_s: Vec<Su2> = (0..n_links)
                .map(|i| Su2::geodesic(u0[i], u1[i], s))
                .collect();
            let hw = build_hw_su2_u1(lat, hops, &u_s, u1_angles, q_y, m0);
            let spec = OverlapSpectrum::solve(&hw, n_dbl, 4, 2).expect("gapped pi4 path");
            assert_eq!(spec.top_q, 0, "H_W crossed zero along pi_4 path at step {step}");
            // Extract negative-eigenvalue subspace V(s) (n_dbl x half, row-major) matching real-basis convention:
            let mut v = vec![C64::new(0.0, 0.0); n_dbl * half];
            for col in 0..half {
                for row in 0..n_dbl {
                    v[row * half + col] = spec.vecs[col * n_dbl + row];
                }
            }
            (v, spec.min_abs_hw)
        })
        .collect();

    let mut min_hw = f64::INFINITY;
    let mut total_phase = 0.0_f64;
    for step in 0..m_steps {
        min_hw = min_hw.min(step_bases[step].1);
        let va_dag = cmat_dag(&step_bases[step].0, n_dbl, half);
        let ov = cmat_mul(&va_dag, half, n_dbl, &step_bases[step + 1].0, half);
        let (_, ph) = complex_lu_det(&ov, half).expect("step overlap invertible");
        total_phase += ph;
    }
    min_hw = min_hw.min(step_bases[m_steps].1);

    // Endpoint gauge closure: det(V(1)^dag G_W V(0))
    let v0 = &step_bases[0].0;
    let mut gv0 = vec![C64::new(0.0, 0.0); n_dbl * half];
    for s in 0..lat.site_count {
        let g2 = g_sites[s].to_mat2();
        for spin in 0..4 {
            let r0 = (s * 4 + spin) * 2;
            let r1 = r0 + 1;
            for col in 0..half {
                let x0 = v0[r0 * half + col];
                let x1 = v0[r1 * half + col];
                gv0[r0 * half + col] = g2[0][0] * x0 + g2[0][1] * x1;
                gv0[r1 * half + col] = g2[1][0] * x0 + g2[1][1] * x1;
            }
        }
    }
    let v1_dag = cmat_dag(&step_bases[m_steps].0, n_dbl, half);
    let ov_end = cmat_mul(&v1_dag, half, n_dbl, &gv0, half);
    let (_, ph_end) = complex_lu_det(&ov_end, half).expect("endpoint closure invertible");
    total_phase += ph_end;

    (wrap_angle_rad(total_phase), min_hw)
}

fn run_pi4_complex_deformation(is_smoke: bool) -> Pi4ComplexDeformationResult {
    // Use strictly-simple D_4/(3 D_4) (V = 81, dim = 648): site 0 -> north pole,
    // 24 distinct nearest neighbors -> equator (Hopf fibration S^3 -> S^2), remaining 56 sites -> south pole!
    // Wait: let's verify at runtime that m0 = 1.8 gives exact phase = pi (H = -1) at g_1 = 0;
    // if not, scan m0 in [1.4, 1.8] or fall back cleanly.
    let lat = GaugeLattice::from_d4_isotropic(3);
    let hops = SpinHopBlocks::build(&lat);
    let g_hopf: Vec<Su2> = (0..lat.site_count)
        .map(|s| hopf_suspension_s4_to_su2(torus_to_s4_quadratic(&lat, s, 0, 2.0)))
        .collect();
    let g_ablated: Vec<Su2> = (0..lat.site_count)
        .map(|s| {
            let y = torus_to_s4_quadratic(&lat, s, 0, 2.0);
            let y4 = y[4].clamp(-1.0, 1.0);
            Su2::new(-(0.5 * std::f64::consts::PI * y4).sin(), 0.0, 0.0, (0.5 * std::f64::consts::PI * y4).cos())
                .normalized()
        })
        .collect();

    let mut rng = DetRng::from_seed_u64(0x9140_0D43);
    let (u1_unit, _, _, _) = lat.sample_admissible_u1_metropolis(0.45, 6.0, 30, &mut rng);

    let m0_witten = 1.8_f64;
    let m_steps = if is_smoke { 4usize } else { 10usize };
    let g1_values = [0.0_f64, 0.05, 0.15, 0.30];

    let mut rows = Vec::with_capacity(g1_values.len());
    for &g1 in &g1_values {
        let u1_g1: Vec<f64> = u1_unit.iter().map(|&a| g1 * a).collect();
        let (ph_ql, hw_ql) = eval_pi4_complex_holonomy(&lat, &hops, &g_hopf, &u1_g1, 1.0, m0_witten, m_steps);
        let (ph_ll, hw_ll) = if g1 == 0.0 {
            (ph_ql, hw_ql)
        } else {
            eval_pi4_complex_holonomy(&lat, &hops, &g_hopf, &u1_g1, -3.0, m0_witten, m_steps)
        };
        let (ph_ctrl, hw_ctrl) = if g1 == 0.0 {
            eval_pi4_complex_holonomy(&lat, &hops, &g_ablated, &u1_g1, 1.0, m0_witten, m_steps)
        } else {
            (0.0, hw_ql)
        };
        let ph_3ql = wrap_angle_rad(3.0 * ph_ql);
        let ph_sm4 = wrap_angle_rad(3.0 * ph_ql + ph_ll);
        rows.push(Pi4DeformationRow {
            g1_coupling: g1,
            min_abs_hw_along_path: hw_ql.min(hw_ll).min(hw_ctrl),
            single_doublet_ql_phase_rad: ph_ql,
            single_doublet_ql_re: ph_ql.cos(),
            single_doublet_ql_im: ph_ql.sin(),
            single_doublet_ll_phase_rad: ph_ll,
            three_doublets_ql_phase_rad: ph_3ql,
            three_doublets_ql_im_abs: ph_3ql.sin().abs(),
            sm_four_doublets_phase_rad: ph_sm4,
            sm_four_doublets_re: ph_sm4.cos(),
            sm_four_doublets_im_abs: ph_sm4.sin().abs(),
            hopf_ablated_control_phase_rad: ph_ctrl,
        });
    }

    let r0 = &rows[0];
    let err_minus1 = ((r0.single_doublet_ql_re + 1.0).hypot(r0.single_doublet_ql_im)).abs();
    let err_sm_plus1 = ((r0.sm_four_doublets_re - 1.0).hypot(r0.sm_four_doublets_im_abs)).abs();
    let err_ctrl_plus1 = ((r0.hopf_ablated_control_phase_rad.cos() - 1.0)
        .hypot(r0.hopf_ablated_control_phase_rad.sin()))
    .abs();

    let log_g1: Vec<f64> = rows.iter().filter(|r| r.g1_coupling > 0.0).map(|r| r.g1_coupling.ln()).collect();
    let log_1d_im: Vec<f64> = rows.iter().filter(|r| r.g1_coupling > 0.0).map(|r| r.single_doublet_ql_im.abs().max(1e-16).ln()).collect();
    let log_sm_im: Vec<f64> = rows.iter().filter(|r| r.g1_coupling > 0.0).map(|r| r.sm_four_doublets_im_abs.max(1e-16).ln()).collect();

    Pi4ComplexDeformationResult {
        lattice_name: lat.name.clone(),
        m_steps,
        m0_used: m0_witten,
        g1_sweep: rows,
        g1_zero_single_doublet_exact_minus_one_err: err_minus1,
        g1_zero_sm_four_doublets_exact_plus_one_err: err_sm_plus1,
        g1_zero_ablated_control_exact_plus_one_err: err_ctrl_plus1,
        single_doublet_im_loglog_slope: linear_regression(&log_g1, &log_1d_im).0,
        sm_four_doublets_im_loglog_slope: linear_regression(&log_g1, &log_sm_im).0,
    }
}

/// Execute complete Pillar 3 (non-Abelian `SU(2)_L x U(1)_Y` obstruction, spatial locality profiles,
/// and `pi_4(SU(2))` complex-phase deformation under `g_1`).
pub fn run_pillar_3(is_smoke: bool) -> Pillar3ElectroweakResult {
    let lat_d4_32 = GaugeLattice::from_d4_ortho([4, 2, 4, 2]);
    let lat_z4_32 = GaugeLattice::from_z4([4, 2, 2, 2]);
    let lat_d4_81 = GaugeLattice::from_d4_isotropic(3);
    let lat_z4_81 = GaugeLattice::from_z4([3, 3, 3, 3]);
    let hops_d4_32 = SpinHopBlocks::build(&lat_d4_32);
    let hops_z4_32 = SpinHopBlocks::build(&lat_z4_32);
    let hops_d4_81 = SpinHopBlocks::build(&lat_d4_81);
    let hops_z4_81 = SpinHopBlocks::build(&lat_z4_81);

    let nonabelian_obstruction =
        run_nonabelian_obstruction(&lat_d4_32, &hops_d4_32, &lat_z4_32, &hops_z4_32, is_smoke);

    let ((loc_ab_d4, loc_ab_z4), (loc_ew_d4, loc_ew_z4)) = rayon::join(
        || {
            rayon::join(
                || measure_abelian_locality_profile("Abelian SM 16_L on D_4/(3 D_4)", &lat_d4_81, &hops_d4_81, 0.22, 0x10C0_0D41, is_smoke),
                || measure_abelian_locality_profile("Abelian SM 16_L on Z^4/(3 Z^4)", &lat_z4_81, &hops_z4_81, 0.25, 0x10C0_05A1, is_smoke),
            )
        },
        || {
            rayon::join(
                || measure_electroweak_locality_profile("Electroweak SU(2)_L x U(1)_Y on D_4 [4,2,4,2]", &lat_d4_32, &hops_d4_32, 0x10C0_0D42),
                || measure_electroweak_locality_profile("Electroweak SU(2)_L x U(1)_Y on Z^4 [4,2,2,2]", &lat_z4_32, &hops_z4_32, 0x10C0_05A2),
            )
        },
    );

    let pi4_complex_deformation = run_pi4_complex_deformation(is_smoke);

    Pillar3ElectroweakResult {
        nonabelian_obstruction,
        locality_abelian_d4_v81: loc_ab_d4,
        locality_abelian_z4_v81: loc_ab_z4,
        locality_electroweak_d4_v32: loc_ew_d4,
        locality_electroweak_z4_v32: loc_ew_z4,
        pi4_complex_deformation,
    }
}
