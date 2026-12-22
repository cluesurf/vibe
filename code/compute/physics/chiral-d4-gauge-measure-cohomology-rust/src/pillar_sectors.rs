//! Pillar 2: `Q != 0` topological sectors (constant-flux `U(1)` `Q = +1, +2` and non-Abelian `SU(2)`
//! BPST instantons `Q = +1`) on 4D `D_4` vs `Z^4`, sector-pinned homotopy measure current `j_eta^{(Q)}`,
//! exact sector integrability, sector-relative `SM 16_L` vs anomalous gauge invariance inside `Q = +1`,
//! and head-to-head `D_4` vs `Z^4` instanton spectral gap and topology-wall radius `delta_max`.

use crate::lattice::{GaugeLattice, OVERLAP_MASS_M0};
use crate::linalg::{wrap_angle_rad, Su2};
use crate::overlap::{
    build_constant_flux_u1, build_dhw_abelian, build_hopf_bpst_su2_instanton, build_hw_abelian,
    build_hw_su2_u1, compute_abelian_homotopy_current, compute_electroweak_homotopy_current,
    OverlapSpectrum, SpinHopBlocks,
};
use base::rng::DetRng;
use rayon::prelude::*;
use serde::Serialize;

#[derive(Clone, Debug, Serialize)]
pub struct U1SectorAudit {
    pub lattice_name: String,
    pub lattice_family: String,
    pub volume_sites: usize,
    pub target_q: i32,
    pub measured_index_q: i32,
    pub ginsparg_wilson_error: f64,
    pub background_min_abs_hw: f64,
    pub perturbed_min_abs_hw_path: f64,
    pub sector_stayed_constant: bool,
    pub gl12_vs_gl8_max_diff: f64,
    pub sector_integrability_defect: f64,
    pub topology_wall_delta_max: f64,
}

pub const BPST_MASS_M0: f64 = 1.5;

#[derive(Clone, Debug, Serialize)]
pub struct Su2BpstSectorAudit {
    pub lattice_name: String,
    pub lattice_family: String,
    pub volume_sites: usize,
    pub overlap_mass_m0: f64,
    pub measured_doublet_index_q: i32,
    pub anti_instanton_index_q: i32,
    pub ginsparg_wilson_error: f64,
    pub background_min_abs_hw: f64,
    pub perturbed_min_abs_hw_path: f64,
    pub sector_stayed_constant: bool,
    pub sector_integrability_defect: f64,
    pub topology_wall_delta_max: f64,
    pub sm16_q1_global_anomaly_sum: f64,
    pub anom14_no_ll_q1_global_anomaly_sum: f64,
    pub sm16_homotopy_orbit_defect_constant_alpha: f64,
    pub anom14_no_ll_homotopy_orbit_defect_constant_alpha: f64,
    pub sm16_homotopy_orbit_defect_inhomogeneous: f64,
    pub sm15_no_er_homotopy_orbit_defect_inhomogeneous: f64,
    pub anom14_no_ll_homotopy_orbit_defect_inhomogeneous: f64,
    pub sm16_cohomology_orbit_defect_inhomogeneous: Option<f64>,
    pub sm16_hodge_poisson_residual: Option<f64>,
}

#[derive(Clone, Debug, Serialize)]
pub struct Pillar2SectorsResult {
    pub u1_sectors: Vec<U1SectorAudit>,
    pub bpst_m0_1_0_d4_v81_resolved_q: i32,
    pub bpst_m0_1_0_z4_v81_max_resolved_q: i32,
    pub su2_bpst_d4_v81: Su2BpstSectorAudit,
    pub su2_bpst_z4_v81: Su2BpstSectorAudit,
    pub bpst_gap_ratio_d4_over_z4_v81: f64,
    pub bpst_delta_max_ratio_d4_over_z4_v81: f64,
}

/// Find the flux sign orientation (`m23_signed in {+m23, -m23}`) that produces exact `Ind(D_ov) = +target_q`.
pub fn build_oriented_u1_flux(
    lat: &GaugeLattice,
    hops: &SpinHopBlocks,
    m01: i32,
    m23: i32,
    target_q: i32,
) -> (Vec<f64>, OverlapSpectrum) {
    let n = lat.site_count * lat.spinor_components;
    for &sgn in &[1, -1] {
        let u0 = build_constant_flux_u1(lat, m01, sgn * m23);
        let hw = build_hw_abelian(lat, hops, &u0, 1.0, OVERLAP_MASS_M0);
        if let Some(spec) = OverlapSpectrum::solve(&hw, n, lat.spinor_components, 1) {
            if spec.top_q == target_q {
                return (u0, spec);
            }
        }
    }
    panic!(
        "Could not orient constant-flux U(1) on {} to target Q={}",
        lat.name, target_q
    );
}

fn bpst_search_grid(lat: &GaugeLattice, _is_smoke: bool) -> (&'static [[f64; 4]], &'static [(f64, f64)]) {
    if lat.lattice_family == "D4" {
        (
            &[[0.5, 0.5, 0.5, 0.5], [0.25, 0.25, 0.25, 0.25]],
            &[(1.15, 2.20), (1.35, 2.45), (1.55, 2.75), (1.80, 3.00)],
        )
    } else {
        (
            &[[0.5, 0.5, 0.5, 0.5]],
            &[(2.20, 1.45), (3.00, 1.45), (4.50, 1.45), (7.00, 1.45), (12.0, 1.45)],
        )
    }
}

/// Find the optimal smooth conformal quaternionic Hopf BPST instanton on a 4D lattice (`Ind(D_ov) = +1`)
/// at overlap mass `m0`, also checking the opposite orientation gives `Ind(D_ov) = -1`.
#[cfg(test)]
pub fn build_oriented_bpst_instanton(
    lat: &GaugeLattice,
    hops: &SpinHopBlocks,
    m0: f64,
) -> (Vec<Su2>, OverlapSpectrum, i32) {
    build_oriented_bpst_instanton_mode(lat, hops, m0, true)
}

fn build_oriented_bpst_instanton_mode(
    lat: &GaugeLattice,
    hops: &SpinHopBlocks,
    m0: f64,
    is_smoke: bool,
) -> (Vec<Su2>, OverlapSpectrum, i32) {
    let (centers, candidates) = bpst_search_grid(lat, is_smoke);
    let n = lat.site_count * 8;
    let zero_u1 = vec![0.0_f64; lat.link_count()];
    let mut jobs: Vec<([f64; 4], f64, f64, bool)> = Vec::new();
    for &center in centers {
        for &(rho, r_cut) in candidates {
            for &anti in &[false, true] {
                jobs.push((center, rho, r_cut, anti));
            }
        }
    }
    let solved: Vec<Option<(Vec<Su2>, OverlapSpectrum, [f64; 4], f64, f64, bool)>> = jobs
        .par_iter()
        .map(|&(center, rho, r_cut, anti)| {
            let links = build_hopf_bpst_su2_instanton(lat, center, rho, r_cut, anti);
            let hw = build_hw_su2_u1(lat, hops, &links, &zero_u1, 0.0, m0);
            let spec = OverlapSpectrum::solve(&hw, n, 4, 2)?;
            if spec.top_q == 1 {
                Some((links, spec, center, rho, r_cut, anti))
            } else {
                None
            }
        })
        .collect();
    let mut best: Option<(Vec<Su2>, OverlapSpectrum, [f64; 4], f64, f64, bool)> = None;
    for cand in solved.into_iter().flatten() {
        let take = match &best {
            None => true,
            Some((_, prev, _, _, _, _)) => cand.1.min_abs_hw > prev.min_abs_hw,
        };
        if take {
            best = Some(cand);
        }
    }
    let (links, spec, center, rho, r_cut, anti) = best.unwrap_or_else(|| {
        panic!("Could not build Q=+1 BPST instanton on {} at m0={}", lat.name, m0);
    });
    let opp_links = build_hopf_bpst_su2_instanton(lat, center, rho, r_cut, !anti);
    let opp_hw = build_hw_su2_u1(lat, hops, &opp_links, &zero_u1, 0.0, m0);
    let opp_q = OverlapSpectrum::solve(&opp_hw, n, 4, 2)
        .map(|s| s.top_q)
        .unwrap_or(0);
    (links, spec, opp_q)
}

fn max_resolved_bpst_q_at_m0(lat: &GaugeLattice, hops: &SpinHopBlocks, m0: f64, is_smoke: bool) -> i32 {
    let (centers, candidates) = bpst_search_grid(lat, is_smoke);
    let n = lat.site_count * 8;
    let zero_u1 = vec![0.0_f64; lat.link_count()];
    let mut jobs: Vec<([f64; 4], f64, f64, bool)> = Vec::new();
    for &center in centers {
        for &(rho, r_cut) in candidates {
            for &anti in &[false, true] {
                jobs.push((center, rho, r_cut, anti));
            }
        }
    }
    let qs: Vec<i32> = jobs
        .par_iter()
        .map(|&(center, rho, r_cut, anti)| {
            let links = build_hopf_bpst_su2_instanton(lat, center, rho, r_cut, anti);
            let hw = build_hw_su2_u1(lat, hops, &links, &zero_u1, 0.0, m0);
            OverlapSpectrum::solve(&hw, n, 4, 2)
                .map(|s| s.top_q.abs())
                .unwrap_or(0)
        })
        .collect();
    qs.into_iter().max().unwrap_or(0)
}

fn audit_u1_sector(
    lat: &GaugeLattice,
    hops: &SpinHopBlocks,
    m01: i32,
    m23: i32,
    target_q: i32,
    seed: u64,
) -> U1SectorAudit {
    let (u0, spec0) = build_oriented_u1_flux(lat, hops, m01, m23, target_q);
    let (gw_err, _, _) = spec0.verify_gw_and_projector();
    let n_links = lat.link_count();
    let n = lat.site_count * lat.spinor_components;

    let mut rng = DetRng::from_seed_u64(seed);
    let raw_dir: Vec<f64> = (0..n_links).map(|_| 2.0 * rng.next_f64() - 1.0).collect();
    let dir_rms = (raw_dir.iter().map(|v| v * v).sum::<f64>() / (n_links as f64)).sqrt();
    let unit_dir: Vec<f64> = raw_dir.iter().map(|&v| v / dir_rms).collect();

    let delta_small = 0.08_f64;
    let u_pert: Vec<f64> = (0..n_links).map(|i| u0[i] + delta_small * unit_dir[i]).collect();

    let j_gl8 = compute_abelian_homotopy_current(lat, hops, &u0, &u_pert, 1.0, OVERLAP_MASS_M0, 8, target_q)
        .expect("sector GL8");
    let j_gl12 = compute_abelian_homotopy_current(lat, hops, &u0, &u_pert, 1.0, OVERLAP_MASS_M0, 12, target_q)
        .expect("sector GL12");
    let gl_diff = j_gl8
        .j_links
        .iter()
        .zip(j_gl12.j_links.iter())
        .map(|(a, b)| (a - b).abs())
        .fold(0.0_f64, f64::max);

    // Exact sector integrability defect inside Q = target_q:
    let eta1: Vec<f64> = (0..n_links).map(|_| 0.35 * (2.0 * rng.next_f64() - 1.0)).collect();
    let eta2: Vec<f64> = (0..n_links).map(|_| 0.35 * (2.0 * rng.next_f64() - 1.0)).collect();
    let h = 1e-4;
    let u_1p: Vec<f64> = (0..n_links).map(|i| u_pert[i] + h * eta1[i]).collect();
    let u_1m: Vec<f64> = (0..n_links).map(|i| u_pert[i] - h * eta1[i]).collect();
    let u_2p: Vec<f64> = (0..n_links).map(|i| u_pert[i] + h * eta2[i]).collect();
    let u_2m: Vec<f64> = (0..n_links).map(|i| u_pert[i] - h * eta2[i]).collect();
    let ((j_1p, j_1m), (j_2p, j_2m)) = rayon::join(
        || {
            rayon::join(
                || compute_abelian_homotopy_current(lat, hops, &u0, &u_1p, 1.0, OVERLAP_MASS_M0, 8, target_q).unwrap(),
                || compute_abelian_homotopy_current(lat, hops, &u0, &u_1m, 1.0, OVERLAP_MASS_M0, 8, target_q).unwrap(),
            )
        },
        || {
            rayon::join(
                || compute_abelian_homotopy_current(lat, hops, &u0, &u_2p, 1.0, OVERLAP_MASS_M0, 8, target_q).unwrap(),
                || compute_abelian_homotopy_current(lat, hops, &u0, &u_2m, 1.0, OVERLAP_MASS_M0, 8, target_q).unwrap(),
            )
        },
    );
    let dot = |a: &[f64], b: &[f64]| -> f64 { a.iter().zip(b.iter()).map(|(x, y)| x * y).sum() };
    let d1_j2 = (dot(&j_1p.j_links, &eta2) - dot(&j_1m.j_links, &eta2)) * (0.5 / h);
    let d2_j1 = (dot(&j_2p.j_links, &eta1) - dot(&j_2m.j_links, &eta1)) * (0.5 / h);
    let spec_p = OverlapSpectrum::solve(
        &build_hw_abelian(lat, hops, &u_pert, 1.0, OVERLAP_MASS_M0),
        n,
        lat.spinor_components,
        1,
    )
    .unwrap();
    assert_eq!(spec_p.top_q, target_q);
    let omega_12 = spec_p.berry_curvature_pair(
        &build_dhw_abelian(lat, hops, &u_pert, &eta1, 1.0),
        &build_dhw_abelian(lat, hops, &u_pert, &eta2, 1.0),
    );
    let int_defect = (d1_j2 - d2_j1 - omega_12).abs();

    // Bisect maximal perturbation radius delta_max before hitting H_W = 0 topology wall:
    let in_sector = |delta: f64| -> bool {
        let a: Vec<f64> = (0..n_links).map(|i| u0[i] + delta * unit_dir[i]).collect();
        let hw = build_hw_abelian(lat, hops, &a, 1.0, OVERLAP_MASS_M0);
        match OverlapSpectrum::solve(&hw, n, lat.spinor_components, 1) {
            Some(sp) => sp.top_q == target_q && sp.min_abs_hw > 1e-4,
            None => false,
        }
    };
    let mut lo = 0.0_f64;
    let mut hi = 0.25_f64;
    while hi < 8.0 && in_sector(hi) {
        lo = hi;
        hi *= 1.6;
    }
    for _ in 0..14 {
        let mid = 0.5 * (lo + hi);
        if in_sector(mid) {
            lo = mid;
        } else {
            hi = mid;
        }
    }

    U1SectorAudit {
        lattice_name: lat.name.clone(),
        lattice_family: lat.lattice_family.clone(),
        volume_sites: lat.site_count,
        target_q,
        measured_index_q: spec0.top_q,
        ginsparg_wilson_error: gw_err,
        background_min_abs_hw: spec0.min_abs_hw,
        perturbed_min_abs_hw_path: j_gl8.min_abs_hw_path,
        sector_stayed_constant: !j_gl8.sector_crossing,
        gl12_vs_gl8_max_diff: gl_diff,
        sector_integrability_defect: int_defect,
        topology_wall_delta_max: lo,
    }
}

fn audit_bpst_sector(
    lat: &GaugeLattice,
    hops: &SpinHopBlocks,
    m0: f64,
    seed: u64,
    is_smoke: bool,
) -> Su2BpstSectorAudit {
    let (u0_su2, spec0, opp_q) = build_oriented_bpst_instanton_mode(lat, hops, m0, is_smoke);
    let (gw_err, _, _) = spec0.verify_gw_and_projector();
    let n_links = lat.link_count();
    let n_dbl = lat.site_count * 8;
    let n_sgl = lat.site_count * 4;
    let zero_u1 = vec![0.0_f64; n_links];

    let mut rng = DetRng::from_seed_u64(seed);
    // Smooth SU(2) perturbation X_l in su(2) (RMS = 1 per link) + smooth U(1)_Y fluctuation:
    let mut raw_x: Vec<[f64; 3]> = (0..n_links)
        .map(|_| {
            [
                2.0 * rng.next_f64() - 1.0,
                2.0 * rng.next_f64() - 1.0,
                2.0 * rng.next_f64() - 1.0,
            ]
        })
        .collect();
    let x_rms = (raw_x
        .iter()
        .map(|v| v[0] * v[0] + v[1] * v[1] + v[2] * v[2])
        .sum::<f64>()
        / (n_links as f64))
        .sqrt();
    for v in &mut raw_x {
        v[0] /= x_rms;
        v[1] /= x_rms;
        v[2] /= x_rms;
    }

    let delta_su2 = 0.06_f64;
    let x_pert: Vec<[f64; 3]> = raw_x
        .iter()
        .map(|v| [delta_su2 * v[0], delta_su2 * v[1], delta_su2 * v[2]])
        .collect();
    let u_su2_pert: Vec<Su2> = (0..n_links)
        .map(|i| u0_su2[i].mul(Su2::from_exp(x_pert[i])).normalized())
        .collect();

    // Smooth U(1)_Y background inside Q = +1 (small enough so 6Y = +6 stays well inside Q = 0 for singlets
    // and Q = +1 for doublets!):
    let (u1_pert, _, _, _) = lat.sample_admissible_u1_metropolis(0.18, 6.0, 25, &mut rng);

    // 1. Verify exact sector-pinned non-Abelian integrability inside Q = +1 for doublet q_L (6Y = +1):
    let eta1_u1: Vec<f64> = (0..n_links).map(|_| 0.3 * (2.0 * rng.next_f64() - 1.0)).collect();
    let eta2_u1: Vec<f64> = (0..n_links).map(|_| 0.3 * (2.0 * rng.next_f64() - 1.0)).collect();
    let h = 1e-4;
    let a1p: Vec<f64> = (0..n_links).map(|i| u1_pert[i] + h * eta1_u1[i]).collect();
    let a1m: Vec<f64> = (0..n_links).map(|i| u1_pert[i] - h * eta1_u1[i]).collect();
    let a2p: Vec<f64> = (0..n_links).map(|i| u1_pert[i] + h * eta2_u1[i]).collect();
    let a2m: Vec<f64> = (0..n_links).map(|i| u1_pert[i] - h * eta2_u1[i]).collect();

    let int_gl = if is_smoke { 6usize } else { 8usize };
    let ((j1p, j1m), (j2p, j2m)) = rayon::join(
        || {
            rayon::join(
                || compute_electroweak_homotopy_current(lat, hops, &u0_su2, &x_pert, &zero_u1, &a1p, 1.0, m0, int_gl, 1),
                || compute_electroweak_homotopy_current(lat, hops, &u0_su2, &x_pert, &zero_u1, &a1m, 1.0, m0, int_gl, 1),
            )
        },
        || {
            rayon::join(
                || compute_electroweak_homotopy_current(lat, hops, &u0_su2, &x_pert, &zero_u1, &a2p, 1.0, m0, int_gl, 1),
                || compute_electroweak_homotopy_current(lat, hops, &u0_su2, &x_pert, &zero_u1, &a2m, 1.0, m0, int_gl, 1),
            )
        },
    );
    let dot = |a: &[f64], b: &[f64]| -> f64 { a.iter().zip(b.iter()).map(|(x, y)| x * y).sum() };
    let d1_j2 = (dot(&j1p.j_u1_links, &eta2_u1) - dot(&j1m.j_u1_links, &eta2_u1)) * (0.5 / h);
    let d2_j1 = (dot(&j2p.j_u1_links, &eta1_u1) - dot(&j2m.j_u1_links, &eta1_u1)) * (0.5 / h);
    let spec_ql = OverlapSpectrum::solve(
        &build_hw_su2_u1(lat, hops, &u_su2_pert, &u1_pert, 1.0, m0),
        n_dbl,
        4,
        2,
    )
    .unwrap();
    assert_eq!(spec_ql.top_q, 1);
    let z_dq = vec![Su2::ZERO; n_links];
    let omega_12 = spec_ql.berry_curvature_pair(
        &crate::overlap::build_dhw_su2_u1(lat, hops, &u_su2_pert, &z_dq, &u1_pert, &eta1_u1, 1.0),
        &crate::overlap::build_dhw_su2_u1(lat, hops, &u_su2_pert, &z_dq, &u1_pert, &eta2_u1, 1.0),
    );
    let sector_int_defect = (d1_j2 - d2_j1 - omega_12).abs();

    // 2. Sector-relative SM 16_L vs anomalous 14-Weyl (no l_L) and SM 15_L (no e_R) U(1)_Y gauge invariance inside Q = +1:
    //    SM 16_L: q_L (3 doublets, 6Y=+1, Q=+1), l_L (1 doublet, 6Y=-3, Q=+1),
    //             u_R^c (3 singlets, 6Y=-4, Q=0), d_R^c (3 singlets, 6Y=+2, Q=0), e_R^c (1 singlet, 6Y=+6, Q=0).
    let alpha_inhom: Vec<f64> = (0..lat.site_count)
        .map(|_| 0.06 * (2.0 * rng.next_f64() - 1.0))
        .collect();
    let eta_alpha = lat.u1_gauge_tangent(&alpha_inhom);
    let gl_order = if is_smoke { 6usize } else { 12usize };

    // Evaluate doublet species (q_L: 6Y=+1, l_L: 6Y=-3) and singlet species (-4, +2, +6) along homotopy from (u0_su2, 0):
    let eval_doublet_u1_orbit = |qy: f64| -> (f64, Vec<f64>, Vec<f64>, f64, bool, i32) {
        let hom = compute_electroweak_homotopy_current(
            lat,
            hops,
            &u0_su2,
            &x_pert,
            &zero_u1,
            &u1_pert,
            qy,
            m0,
            gl_order,
            1,
        );
        let hw_end = build_hw_su2_u1(lat, hops, &u_su2_pert, &u1_pert, qy, m0);
        let sp_end = OverlapSpectrum::solve(&hw_end, n_dbl, 4, 2).unwrap();
        let diag_end = sp_end.site_trace_sgn_diagonal(lat.site_count);
        let j_dot: f64 = hom.j_u1_links.iter().zip(eta_alpha.iter()).map(|(a, b)| a * b).sum();
        (
            j_dot,
            diag_end,
            hom.integrated_site_trace_sgn,
            hom.min_abs_hw_path,
            hom.sector_crossing,
            sp_end.top_q,
        )
    };

    let eval_singlet_u1_orbit = |qy: f64| -> (f64, Vec<f64>, Vec<f64>, f64, bool) {
        let hom = compute_abelian_homotopy_current(
            lat,
            hops,
            &zero_u1,
            &u1_pert,
            qy,
            m0,
            gl_order,
            0,
        )
        .unwrap();
        let sp_end = OverlapSpectrum::solve(
            &build_hw_abelian(lat, hops, &u1_pert, qy, m0),
            n_sgl,
            4,
            1,
        )
        .unwrap();
        let diag_end = sp_end.site_trace_sgn_diagonal(lat.site_count);
        let j_dot: f64 = hom.j_links.iter().zip(eta_alpha.iter()).map(|(a, b)| a * b).sum();
        (j_dot, diag_end, hom.integrated_site_trace_sgn, hom.min_abs_hw_path, hom.sector_crossing)
    };

    let ((ql, ll), (ur, (dr, er))) = rayon::join(
        || rayon::join(|| eval_doublet_u1_orbit(1.0), || eval_doublet_u1_orbit(-3.0)),
        || {
            rayon::join(
                || eval_singlet_u1_orbit(-4.0),
                || rayon::join(|| eval_singlet_u1_orbit(2.0), || eval_singlet_u1_orbit(6.0)),
            )
        },
    );
    assert_eq!(ql.5, 1);
    assert_eq!(ll.5, 1);

    let min_hw_path = ql.3.min(ll.3).min(ur.3).min(dr.3).min(er.3);
    let stayed_const = !(ql.4 || ll.4 || ur.4 || dr.4 || er.4);

    // Compute exact global anomaly sum sum_x A(x) and homotopy orbit defects for SM 16_L, SM 15_L (no e_R), and 14-Weyl (no l_L):
    let combine = |include_ll: bool, include_er: bool| -> (f64, f64, f64, Vec<f64>) {
        let mut a_end_site = vec![0.0_f64; lat.site_count];
        let mut a_int_site = vec![0.0_f64; lat.site_count];
        let mut j_tot = 0.0_f64;

        let add_species = |a_end: &mut [f64],
                           a_int: &mut [f64],
                           j_acc: &mut f64,
                           mult: f64,
                           qy: f64,
                           j_val: f64,
                           d_end: &[f64],
                           d_int: &[f64]| {
            *j_acc += mult * j_val;
            for x in 0..lat.site_count {
                a_end[x] += -0.5 * mult * qy * d_end[x];
                a_int[x] += -0.5 * mult * qy * d_int[x];
            }
        };
        add_species(&mut a_end_site, &mut a_int_site, &mut j_tot, 3.0, 1.0, ql.0, &ql.1, &ql.2);
        if include_ll {
            add_species(&mut a_end_site, &mut a_int_site, &mut j_tot, 1.0, -3.0, ll.0, &ll.1, &ll.2);
        }
        add_species(&mut a_end_site, &mut a_int_site, &mut j_tot, 3.0, -4.0, ur.0, &ur.1, &ur.2);
        add_species(&mut a_end_site, &mut a_int_site, &mut j_tot, 3.0, 2.0, dr.0, &dr.1, &dr.2);
        if include_er {
            add_species(&mut a_end_site, &mut a_int_site, &mut j_tot, 1.0, 6.0, er.0, &er.1, &er.2);
        }

        let global_sum: f64 = a_end_site.iter().sum();
        // Constant global U(1)_Y rotation alpha(x) = 0.25 -> eta_alpha = 0, so j_tot = 0 and orbit defect = 0.25 * global_sum!
        let const_defect = (0.25 * global_sum).abs();
        let pt_inhom: f64 = a_end_site.iter().zip(alpha_inhom.iter()).map(|(a, b)| a * b).sum();
        let hom_inhom_signed = wrap_angle_rad(pt_inhom - j_tot);
        (global_sum, const_defect, hom_inhom_signed, a_int_site)
    };

    let (sm16_sum, sm16_const, sm16_hom_signed, sm16_int_site) = combine(true, true);
    let sm16_hom = sm16_hom_signed.abs();
    let (_, _, sm15_hom_signed, _) = combine(true, false);
    let sm15_hom = sm15_hom_signed.abs();
    let (a14_sum, a14_const, a14_hom_signed, _) = combine(false, true);
    let a14_hom = a14_hom_signed.abs();

    // Exact sector-relative local cohomology counterterm inside Q = +1 for SM 16_L:
    // Directly subtracts delta K from the actual homotopy orbit defect (pt_inhom - j_tot).
    let (sm16_coh, sm16_hodge_res) = if sm16_sum.abs() < 1e-9 {
        if let Some((k_link, res)) = lat.solve_hodge_cohomology_current(&sm16_int_site) {
            let dk: f64 = k_link.iter().zip(eta_alpha.iter()).map(|(a, b)| a * b).sum();
            (Some(wrap_angle_rad(sm16_hom_signed - dk).abs()), Some(res))
        } else {
            (None, None)
        }
    } else {
        (None, None)
    };

    // 3. Bisect maximal SU(2) perturbation radius delta_max before hitting H_W = 0 topology wall:
    let in_q1 = |delta: f64| -> bool {
        let links: Vec<Su2> = (0..n_links)
            .map(|i| {
                let v = raw_x[i];
                u0_su2[i].mul(Su2::from_exp([delta * v[0], delta * v[1], delta * v[2]])).normalized()
            })
            .collect();
        let hw = build_hw_su2_u1(lat, hops, &links, &zero_u1, 0.0, m0);
        match OverlapSpectrum::solve(&hw, n_dbl, 4, 2) {
            Some(sp) => sp.top_q == 1 && sp.min_abs_hw > 1e-4,
            None => false,
        }
    };
    let mut lo = 0.0_f64;
    let mut hi = 0.25_f64;
    while hi < 6.0 && in_q1(hi) {
        lo = hi;
        hi *= 1.5;
    }
    let bisect_steps = if is_smoke { 7usize } else { 12usize };
    for _ in 0..bisect_steps {
        let mid = 0.5 * (lo + hi);
        if in_q1(mid) {
            lo = mid;
        } else {
            hi = mid;
        }
    }

    Su2BpstSectorAudit {
        lattice_name: lat.name.clone(),
        lattice_family: lat.lattice_family.clone(),
        volume_sites: lat.site_count,
        overlap_mass_m0: m0,
        measured_doublet_index_q: spec0.top_q,
        anti_instanton_index_q: opp_q,
        ginsparg_wilson_error: gw_err,
        background_min_abs_hw: spec0.min_abs_hw,
        perturbed_min_abs_hw_path: min_hw_path,
        sector_stayed_constant: stayed_const,
        sector_integrability_defect: sector_int_defect,
        topology_wall_delta_max: lo,
        sm16_q1_global_anomaly_sum: sm16_sum,
        anom14_no_ll_q1_global_anomaly_sum: a14_sum,
        sm16_homotopy_orbit_defect_constant_alpha: sm16_const,
        anom14_no_ll_homotopy_orbit_defect_constant_alpha: a14_const,
        sm16_homotopy_orbit_defect_inhomogeneous: sm16_hom,
        sm15_no_er_homotopy_orbit_defect_inhomogeneous: sm15_hom,
        anom14_no_ll_homotopy_orbit_defect_inhomogeneous: a14_hom,
        sm16_cohomology_orbit_defect_inhomogeneous: sm16_coh,
        sm16_hodge_poisson_residual: sm16_hodge_res,
    }
}

/// Execute complete Pillar 2 (`U(1)` `Q = +1, +2` and `SU(2)` BPST `Q = +1` sectors on `D_4` vs `Z^4`).
pub fn run_pillar_2(is_smoke: bool) -> Pillar2SectorsResult {
    let lat_d4_32 = GaugeLattice::from_d4_ortho([4, 2, 4, 2]);
    let lat_z4_64 = GaugeLattice::from_z4([4, 2, 4, 2]);
    let lat_z4_128 = GaugeLattice::from_z4([4, 4, 4, 2]);
    let hops_d4_32 = SpinHopBlocks::build(&lat_d4_32);
    let hops_z4_64 = SpinHopBlocks::build(&lat_z4_64);
    let hops_z4_128 = SpinHopBlocks::build(&lat_z4_128);

    // Run U(1) Q=+1, Q=+2 audits on D_4 [4,2,4,2] (N=32) and Z^4:
    // Note: on Z^4 [4,2,4,2], m01=2 gives square plaquette flux F_01 = pi/2 (too coarse for Q=2 at m0=1),
    // whereas D_4 [4,2,4,2] triangular plaquettes have half the projected area (pi/4) and resolve Q=+2 cleanly!
    // For Z^4 Q=+2 we therefore use Z^4 [4,4,4,2] (F_01 = pi/4, F_23 = pi/4, identical flux/plaquette to D_4 Q=+2)!
    let ((u1_d4_q1, u1_d4_q2), (u1_z4_q1, u1_z4_q2)) = rayon::join(
        || {
            rayon::join(
                || audit_u1_sector(&lat_d4_32, &hops_d4_32, 1, 1, 1, 0x2001_0D41),
                || audit_u1_sector(&lat_d4_32, &hops_d4_32, 2, 1, 2, 0x2002_0D42),
            )
        },
        || {
            rayon::join(
                || audit_u1_sector(&lat_z4_64, &hops_z4_64, 1, 1, 1, 0x2001_05A1),
                || audit_u1_sector(&lat_z4_128, &hops_z4_128, 2, 1, 2, 0x2002_05A2),
            )
        },
    );

    // Run SU(2) BPST Q=+1 instanton audits head-to-head on strictly-simple matched-volume
    // D_4/(3 D_4) (V = 81, 0 two-cycles) vs Z^4/(3 Z^4) (V = 81, 0 two-cycles) at matched m0 = 1.5,
    // and also record whether canonical m0 = 1.0 already resolves Q = +1 on each lattice!
    let lat_d4_81 = GaugeLattice::from_d4_isotropic(3);
    let lat_z4_81 = GaugeLattice::from_z4([3, 3, 3, 3]);
    let hops_d4_81 = SpinHopBlocks::build(&lat_d4_81);
    let hops_z4_81 = SpinHopBlocks::build(&lat_z4_81);
    let (m0_1_d4_q, m0_1_z4_q) = rayon::join(
        || max_resolved_bpst_q_at_m0(&lat_d4_81, &hops_d4_81, OVERLAP_MASS_M0, is_smoke),
        || max_resolved_bpst_q_at_m0(&lat_z4_81, &hops_z4_81, OVERLAP_MASS_M0, is_smoke),
    );
    let (bpst_d4, bpst_z4) = rayon::join(
        || audit_bpst_sector(&lat_d4_81, &hops_d4_81, BPST_MASS_M0, 0xB957_0D40, is_smoke),
        || audit_bpst_sector(&lat_z4_81, &hops_z4_81, BPST_MASS_M0, 0xB957_05A3, is_smoke),
    );

    let gap_ratio = bpst_d4.background_min_abs_hw / bpst_z4.background_min_abs_hw.max(1e-12);
    let delta_ratio = bpst_d4.topology_wall_delta_max / bpst_z4.topology_wall_delta_max.max(1e-12);

    Pillar2SectorsResult {
        u1_sectors: vec![u1_d4_q1, u1_d4_q2, u1_z4_q1, u1_z4_q2],
        bpst_m0_1_0_d4_v81_resolved_q: m0_1_d4_q,
        bpst_m0_1_0_z4_v81_max_resolved_q: m0_1_z4_q,
        su2_bpst_d4_v81: bpst_d4,
        su2_bpst_z4_v81: bpst_z4,
        bpst_gap_ratio_d4_over_z4_v81: gap_ratio,
        bpst_delta_max_ratio_d4_over_z4_v81: delta_ratio,
    }
}
