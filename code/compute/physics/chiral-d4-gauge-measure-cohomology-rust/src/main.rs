#![forbid(unsafe_code)]
#![deny(warnings)]
//! Deterministic pure-Rust laboratory for explicit chiral gauge measure current `j_eta`,
//! local cohomology, `Q != 0` topological sectors, and non-Abelian `SU(2)_L x U(1)_Y`
//! obstructions on 4D `D_4` vs `Z^4`.
//!
//! CLI: `[--smoke | --full | --mode smoke|full] [--out <path> | --output <path>]`

mod lattice;
mod linalg;
mod overlap;
mod pillar_abelian;
mod pillar_electroweak;
mod pillar_sectors;

use base::json::to_pretty_json_deterministic;
use clap::Parser;
use pillar_abelian::{run_pillar_1, Pillar1AbelianResult};
use pillar_electroweak::{run_pillar_3, Pillar3ElectroweakResult};
use pillar_sectors::{run_pillar_2, Pillar2SectorsResult};
use serde::Serialize;
use sha2::{Digest, Sha256};
use std::fs;
use std::path::PathBuf;
use std::time::Instant;

#[derive(Parser, Debug, Clone)]
#[command(name = "chiral-d4-gauge-measure-cohomology-rust")]
struct CliArgs {
    /// Execution mode (`smoke` or `full`).
    #[arg(long)]
    mode: Option<String>,

    /// Shorthand for `--mode smoke`.
    #[arg(long, default_value_t = false)]
    smoke: bool,

    /// Shorthand for `--mode full`.
    #[arg(long, default_value_t = false)]
    full: bool,

    /// Optional output JSON file path (also accepts `--output`).
    #[arg(long, alias = "output")]
    out: Option<String>,
}

impl CliArgs {
    fn is_smoke(&self) -> bool {
        if self.smoke {
            return true;
        }
        if self.full {
            return false;
        }
        if let Some(m) = &self.mode {
            return m.eq_ignore_ascii_case("smoke");
        }
        true
    }
}

#[derive(Clone, Debug, Serialize)]
struct LaboratoryReport {
    crate_name: String,
    mode: String,
    deterministic_parallel_aggregation: bool,
    wilson_parameter_r: f64,
    overlap_mass_m0: f64,
    pillar_1_abelian_homotopy_and_isotropy: Pillar1AbelianResult,
    pillar_2_nonzero_q_sectors: Pillar2SectorsResult,
    pillar_3_electroweak_locality_and_pi4: Pillar3ElectroweakResult,
}

fn sha256_hex(bytes: &[u8]) -> String {
    let mut hasher = Sha256::new();
    hasher.update(bytes);
    let digest = hasher.finalize();
    let mut out = String::with_capacity(64);
    for b in digest {
        out.push_str(&format!("{b:02x}"));
    }
    out
}

fn main() {
    let t0 = Instant::now();
    let args = CliArgs::parse();
    let is_smoke = args.is_smoke();
    let mode_label = if is_smoke { "smoke" } else { "full" };

    let t1 = Instant::now();
    let pillar_1 = run_pillar_1(is_smoke);
    let e1 = t1.elapsed().as_secs_f64();
    let t2 = Instant::now();
    let pillar_2 = run_pillar_2(is_smoke);
    let e2 = t2.elapsed().as_secs_f64();
    let t3 = Instant::now();
    let pillar_3 = run_pillar_3(is_smoke);
    let e3 = t3.elapsed().as_secs_f64();
    eprintln!(
        "[chiral-d4-gauge-measure-cohomology-rust] timings: p1={:.2}s p2={:.2}s p3={:.2}s",
        e1, e2, e3
    );

    let report = LaboratoryReport {
        crate_name: "chiral-d4-gauge-measure-cohomology-rust".to_string(),
        mode: mode_label.to_string(),
        deterministic_parallel_aggregation: true,
        wilson_parameter_r: lattice::WILSON_PARAMETER_R,
        overlap_mass_m0: lattice::OVERLAP_MASS_M0,
        pillar_1_abelian_homotopy_and_isotropy: pillar_1,
        pillar_2_nonzero_q_sectors: pillar_2,
        pillar_3_electroweak_locality_and_pi4: pillar_3,
    };

    let json_text = to_pretty_json_deterministic(&report).expect("deterministic JSON serialization");
    let digest = sha256_hex(json_text.as_bytes());

    let out_path = match args.out {
        Some(p) => PathBuf::from(p),
        None => PathBuf::from(env!("CARGO_MANIFEST_DIR"))
            .join("data")
            .join(if is_smoke {
                "results-smoke.json"
            } else {
                "results-full.json"
            }),
    };
    if let Some(parent) = out_path.parent() {
        fs::create_dir_all(parent).expect("create output directory");
    }
    fs::write(&out_path, json_text.as_bytes()).expect("write JSON output");

    eprintln!(
        "[chiral-d4-gauge-measure-cohomology-rust] mode={} sha256={} elapsed={:.2}s",
        mode_label,
        digest,
        t0.elapsed().as_secs_f64()
    );
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::lattice::{audit_wf4_rank4_isotropy, GaugeLattice, OVERLAP_MASS_M0};
    use crate::linalg::{
        circular_phase_distance, cmat_frob_norm, cmat_mul, complex_lu_det, complex_qr_det,
        dirac_gammas_2d, dirac_gammas_4d, hermitian_sign_polar, wrap_angle_rad, C64, Su2,
    };
    use crate::overlap::{
        apply_su2_gauge_transform, build_constant_flux_u1, build_dhw_abelian, build_dhw_su2_u1,
        build_hw_abelian, build_hw_su2_u1, compute_abelian_homotopy_current,
        compute_electroweak_homotopy_current, eval_abelian_polar_block, OverlapSpectrum,
        ReferenceFrames, SpinHopBlocks,
    };
    use crate::pillar_abelian::{
        audit_abelian_identities, MULTIPLET_2D_3440, MULTIPLET_2D_3450, MULTIPLET_4D_SM15_NO_ER,
        MULTIPLET_4D_SM16,
    };
    use crate::pillar_electroweak::check_w8_real_structure_error;
    use crate::pillar_sectors::{build_oriented_bpst_instanton, build_oriented_u1_flux};
    use base::rng::DetRng;

    #[test]
    fn test_01_dirac_clifford_algebra_2d_and_4d() {
        let g2 = dirac_gammas_2d();
        for mu in 0..2 {
            for nu in 0..2 {
                for r in 0..2 {
                    for c in 0..2 {
                        let mut anti = C64::new(0.0, 0.0);
                        for k in 0..2 {
                            anti += g2[mu][r][k] * g2[nu][k][c] + g2[nu][r][k] * g2[mu][k][c];
                        }
                        let target = if mu == nu && r == c { 2.0 } else { 0.0 };
                        assert!((anti - C64::new(target, 0.0)).norm() < 1e-14);
                    }
                }
            }
        }
        let g4 = dirac_gammas_4d();
        for mu in 0..4 {
            for nu in 0..4 {
                for r in 0..4 {
                    for c in 0..4 {
                        let mut anti = C64::new(0.0, 0.0);
                        for k in 0..4 {
                            anti += g4[mu][r][k] * g4[nu][k][c] + g4[nu][r][k] * g4[mu][k][c];
                        }
                        let target = if mu == nu && r == c { 2.0 } else { 0.0 };
                        assert!((anti - C64::new(target, 0.0)).norm() < 1e-14);
                    }
                }
            }
        }
        // Check gamma_0 gamma_1 gamma_2 gamma_3 = diag(+1,+1,-1,-1):
        let mul4 = |a: [[C64; 4]; 4], b: [[C64; 4]; 4]| -> [[C64; 4]; 4] {
            let mut out = [[C64::new(0.0, 0.0); 4]; 4];
            for r in 0..4 {
                for c in 0..4 {
                    for k in 0..4 {
                        out[r][c] += a[r][k] * b[k][c];
                    }
                }
            }
            out
        };
        let prod = mul4(mul4(g4[0], g4[1]), mul4(g4[2], g4[3]));
        for r in 0..4 {
            for c in 0..4 {
                let target = if r == c {
                    if r < 2 { 1.0 } else { -1.0 }
                } else {
                    0.0
                };
                assert!((prod[r][c] - C64::new(target, 0.0)).norm() < 1e-14);
            }
        }
    }

    #[test]
    fn test_02_su2_exp_log_dexp_dlog_fd_cross_check() {
        let mut rng = DetRng::from_seed_u64(0x5020_0001);
        for _ in 0..16 {
            let v = [
                0.7 * (2.0 * rng.next_f64() - 1.0),
                0.7 * (2.0 * rng.next_f64() - 1.0),
                0.7 * (2.0 * rng.next_f64() - 1.0),
            ];
            let dv = [
                0.4 * (2.0 * rng.next_f64() - 1.0),
                0.4 * (2.0 * rng.next_f64() - 1.0),
                0.4 * (2.0 * rng.next_f64() - 1.0),
            ];
            let q = Su2::from_exp(v);
            let v_back = q.log_vec();
            for a in 0..3 {
                assert!((v[a] - v_back[a]).abs() < 1e-13);
            }
            // Matrix-faithful product check:
            let q2 = Su2::sample_haar(&mut rng);
            let m_prod = q.mul(q2).to_mat2();
            let a = q.to_mat2();
            let b = q2.to_mat2();
            for r in 0..2 {
                for c in 0..2 {
                    let exact = a[r][0] * b[0][c] + a[r][1] * b[1][c];
                    assert!((m_prod[r][c] - exact).norm() < 1e-14);
                }
            }
            // Central FD verification of dexp_tangent and dlog_vec:
            let h = 1e-5;
            let qp = Su2::from_exp([v[0] + h * dv[0], v[1] + h * dv[1], v[2] + h * dv[2]]);
            let qm = Su2::from_exp([v[0] - h * dv[0], v[1] - h * dv[1], v[2] - h * dv[2]]);
            let dq_fd = qp.sub(qm).scale(0.5 / h);
            let dq_ana = Su2::dexp_tangent(v, dv);
            assert!(
                dq_fd.sub(dq_ana).norm() < 1e-9,
                "dexp_tangent FD mismatch: {:.3e}",
                dq_fd.sub(dq_ana).norm()
            );
            let dv_rec = Su2::dlog_vec(v, dq_ana);
            for a in 0..3 {
                assert!((dv_rec[a] - dv[a]).abs() < 1e-12);
            }
        }
    }

    #[test]
    fn test_03_wf4_rank4_spherical_5_design_isotropy() {
        let audit = audit_wf4_rank4_isotropy();
        assert_eq!(audit.vector_count, 24);
        assert_eq!(audit.rank2_max_error, 0.0);
        assert_eq!(audit.rank4_max_error, 0.0);
        assert!(audit.exact_rank4_isotropic);
        assert!(audit.z4_rank4_anisotropy_max_error > 0.5);
    }

    #[test]
    fn test_04_d4_quotient_strictly_simple_two_cycle_free() {
        let lat_d4 = GaugeLattice::from_d4_isotropic(3);
        let audit = lat_d4.audit_topology();
        assert_eq!(audit.volume_sites, 81);
        assert_eq!(audit.degree_directed, 24);
        assert_eq!(audit.distinct_neighbors_per_site_minimum, 24);
        assert_eq!(audit.distinct_neighbors_per_site_maximum, 24);
        assert_eq!(audit.self_loops_total, 0);
        assert_eq!(audit.two_cycle_collisions_total, 0);
        assert!(audit.strictly_simple_two_cycle_free);
        assert_eq!(audit.shortest_cycle_length, 3);
        assert_eq!(audit.plaquette_count, 81 * 32);

        let lat_z4 = GaugeLattice::from_z4([3, 3, 3, 3]);
        let audit_z4 = lat_z4.audit_topology();
        assert_eq!(audit_z4.volume_sites, 81);
        assert!(audit_z4.strictly_simple_two_cycle_free);
        assert_eq!(audit_z4.shortest_cycle_length, 3);
    }

    #[test]
    fn test_05_ginsparg_wilson_polar_and_qr_dual_methods_2d_and_4d() {
        let lat_2d = GaugeLattice::from_z2(4, 4);
        let hops_2d = SpinHopBlocks::build(&lat_2d);
        let fr_2d = ReferenceFrames::build_abelian(&lat_2d, &hops_2d);
        let mut rng = DetRng::from_seed_u64(0x7050_0001);
        let (a2, _, _, _) = lat_2d.sample_admissible_u1_metropolis(0.25, 5.0, 30, &mut rng);
        let hw2 = build_hw_abelian(&lat_2d, &hops_2d, &a2, 3.0, OVERLAP_MASS_M0);
        let sp2 = OverlapSpectrum::solve(&hw2, 32, 2, 1).unwrap();
        let (gw2, p2_2, herm2) = sp2.verify_gw_and_projector();
        assert!(gw2 < 1e-13);
        assert!(p2_2 < 1e-13);
        assert!(herm2 < 1e-13);
        let (sgn2, dov2) = sp2.sgn_and_dov();
        let pol2 = hermitian_sign_polar(&hw2, 32).unwrap();
        let diff2: Vec<C64> = sgn2.iter().zip(pol2.iter()).map(|(x, y)| x - y).collect();
        assert!(cmat_frob_norm(&diff2) < 1e-12);
        let blk2 = eval_abelian_polar_block(&lat_2d, &hops_2d, &fr_2d, &a2, 3.0).unwrap();
        let m2 = cmat_mul(&cmat_mul(&fr_2d.w0_dag, 16, 32, &dov2, 32), 16, 32, &blk2.v_frame, 16);
        let (ll, lp) = complex_lu_det(&m2, 16).unwrap();
        let (ql, qp) = complex_qr_det(&m2, 16).unwrap();
        assert!((ll - ql).abs() < 1e-12);
        assert!(circular_phase_distance(lp, qp) < 1e-12);
    }

    #[test]
    fn test_06_daleckii_krein_projector_deriv_and_fast_dual_curvature() {
        let lat = GaugeLattice::from_z2(4, 4);
        let hops = SpinHopBlocks::build(&lat);
        let mut rng = DetRng::from_seed_u64(0x7060_0001);
        let (ang, _, _, _) = lat.sample_admissible_u1_metropolis(0.30, 5.0, 30, &mut rng);
        let eta1: Vec<f64> = (0..lat.link_count()).map(|_| 0.3 * (2.0 * rng.next_f64() - 1.0)).collect();
        let eta2: Vec<f64> = (0..lat.link_count()).map(|_| 0.3 * (2.0 * rng.next_f64() - 1.0)).collect();
        let hw = build_hw_abelian(&lat, &hops, &ang, 3.0, OVERLAP_MASS_M0);
        let sp = OverlapSpectrum::solve(&hw, 32, 2, 1).unwrap();
        let dhw1 = build_dhw_abelian(&lat, &hops, &ang, &eta1, 3.0);
        let dhw2 = build_dhw_abelian(&lat, &hops, &ang, &eta2, 3.0);
        let dp1 = sp.projector_deriv_dense(&dhw1);
        let dp2 = sp.projector_deriv_dense(&dhw2);
        // Full dense i Tr(P [d1 P, d2 P]) vs fast eigenbasis dual contraction:
        let p = sp.projector_p();
        let c1 = cmat_mul(&dp1, 32, 32, &dp2, 32);
        let c2 = cmat_mul(&dp2, 32, 32, &dp1, 32);
        let comm: Vec<C64> = c1.iter().zip(c2.iter()).map(|(a, b)| a - b).collect();
        let pc = cmat_mul(&p, 32, 32, &comm, 32);
        let mut tr = C64::new(0.0, 0.0);
        for i in 0..32 {
            tr += pc[i * 32 + i];
        }
        let omega_dense = (C64::new(0.0, 1.0) * tr).re;
        let omega_fast = sp.berry_curvature_pair(&dhw1, &dhw2);
        assert!((omega_dense - omega_fast).abs() < 1e-13);

        // Also check link-by-link fast dual contraction matches omega_fast:
        let m_dual = sp.curvature_dual_matrix(&dhw1);
        let om_links = sp.contract_dual_all_abelian_links(&lat, &hops, &m_dual, &ang, 3.0, 1.0);
        let om_sum: f64 = om_links.iter().zip(eta2.iter()).map(|(a, b)| a * b).sum();
        assert!((om_sum - omega_dense).abs() < 1e-13);
    }

    #[test]
    fn test_07_2d_3450_identities_gl12_integrability_and_gauge_curvature() {
        let lat = GaugeLattice::from_z2(4, 4);
        let hops = SpinHopBlocks::build(&lat);
        let fr = ReferenceFrames::build_abelian(&lat, &hops);
        let mut rng = DetRng::from_seed_u64(0x7070_0001);
        let (ang, _, _, _) = lat.sample_admissible_u1_metropolis(0.25, 5.0, 35, &mut rng);
        let id = audit_abelian_identities(&lat, &hops, &fr, &ang, 3.0, 0x7070_0002);
        assert!(id.ginsparg_wilson_error < 1e-13);
        assert!(id.projector_idempotence_error < 1e-13);
        assert!(id.daleckii_krein_vs_fd_projector_deriv_error < 1e-8);
        assert!(id.gl12_vs_gl8_homotopy_max_diff < 1e-11);
        assert!(id.integrability_curvature_defect < 1e-9);
        assert!(id.projector_gauge_curvature_identity_error < 1e-13);
    }

    #[test]
    fn test_08_2d_3450_vs_3440_anomaly_cancellation_in_q1_and_q0() {
        let lat = GaugeLattice::from_z2(4, 4);
        let hops = SpinHopBlocks::build(&lat);
        let u_q1 = build_constant_flux_u1(&lat, 1, 0);
        // Check exact Atiyah-Singer index Ind = +/- q for q = 1 on 2D Z^2 (4x4):
        let sp1 = OverlapSpectrum::solve(&build_hw_abelian(&lat, &hops, &u_q1, 1.0, OVERLAP_MASS_M0), 32, 2, 1).unwrap();
        assert_eq!(sp1.top_q.abs(), 1);
        // Check multiplet anomaly sums directly:
        let sum_3450: f64 = MULTIPLET_2D_3450.iter().map(|s| s.signed_multiplicity * s.charge * s.charge).sum();
        let sum_3440: f64 = MULTIPLET_2D_3440.iter().map(|s| s.signed_multiplicity * s.charge * s.charge).sum();
        assert_eq!(sum_3450, 0.0);
        assert_eq!(sum_3440, 9.0);
        let sum_sm16_q1: f64 = MULTIPLET_4D_SM16.iter().map(|s| s.signed_multiplicity * s.charge).sum();
        let sum_sm16_q3: f64 = MULTIPLET_4D_SM16.iter().map(|s| s.signed_multiplicity * s.charge.powi(3)).sum();
        let sum_sm15_q3: f64 = MULTIPLET_4D_SM15_NO_ER.iter().map(|s| s.signed_multiplicity * s.charge.powi(3)).sum();
        assert_eq!(sum_sm16_q1, 0.0);
        assert_eq!(sum_sm16_q3, 0.0);
        assert_eq!(sum_sm15_q3, -216.0);
    }

    #[test]
    fn test_09_4d_d4_v81_identities_and_integrability() {
        let lat = GaugeLattice::from_d4_isotropic(3);
        let hops = SpinHopBlocks::build(&lat);
        let fr = ReferenceFrames::build_abelian(&lat, &hops);
        let mut rng = DetRng::from_seed_u64(0x7090_0001);
        let (ang, _, _, _) = lat.sample_admissible_u1_metropolis(0.18, 6.0, 30, &mut rng);
        let id = audit_abelian_identities(&lat, &hops, &fr, &ang, 6.0, 0x7090_0002);
        // Normalized Frobenius error ||.||_F / sqrt(n) < 1e-13 on 324x324:
        assert!(id.ginsparg_wilson_error / (324.0_f64).sqrt() < 1e-13);
        assert!(id.projector_idempotence_error / (324.0_f64).sqrt() < 1e-13);
        assert!(id.polar_vs_eig_sign_error < 1e-11);
        assert!(id.lu_vs_qr_phase_error < 1e-11);
        assert!(id.daleckii_krein_vs_fd_projector_deriv_error < 1e-8);
        assert!(id.gl12_vs_gl8_homotopy_max_diff < 1e-10);
        assert!(id.integrability_curvature_defect < 1e-9);
        assert!(id.projector_gauge_curvature_identity_error < 1e-12);
    }

    #[test]
    fn test_10_hodge_cohomology_solver_succeeds_zero_mean_and_fails_closed_anomalous() {
        let lat = GaugeLattice::from_d4_ortho([4, 2, 4, 2]);
        let mut rng = DetRng::from_seed_u64(0x7100_0001);
        let mut rhs: Vec<f64> = (0..lat.site_count).map(|_| rng.next_f64() - 0.5).collect();
        let mean = rhs.iter().sum::<f64>() / (rhs.len() as f64);
        for v in &mut rhs {
            *v -= mean;
        }
        let (k, res) = lat.solve_hodge_cohomology_current(&rhs).expect("zero-mean solvable");
        assert_eq!(k.len(), lat.link_count());
        assert!(res < 1e-12);
        // Non-zero global sum MUST fail closed (representing Q != 0 global anomaly obstruction):
        rhs[0] += 1.0;
        assert!(lat.solve_hodge_cohomology_current(&rhs).is_none());
    }

    #[test]
    fn test_11_u1_constant_flux_q1_and_q2_exact_index_on_d4_and_z4() {
        let lat_d4 = GaugeLattice::from_d4_ortho([4, 2, 4, 2]);
        let hops_d4 = SpinHopBlocks::build(&lat_d4);
        let (_, sp_d4_1) = build_oriented_u1_flux(&lat_d4, &hops_d4, 1, 1, 1);
        let (_, sp_d4_2) = build_oriented_u1_flux(&lat_d4, &hops_d4, 2, 1, 2);
        assert_eq!(sp_d4_1.top_q, 1);
        assert_eq!(sp_d4_2.top_q, 2);
        assert!(sp_d4_1.min_abs_hw > 0.1);
        assert!(sp_d4_2.min_abs_hw > 0.1);

        let lat_z4 = GaugeLattice::from_z4([4, 2, 4, 2]);
        let hops_z4 = SpinHopBlocks::build(&lat_z4);
        let (_, sp_z4_1) = build_oriented_u1_flux(&lat_z4, &hops_z4, 1, 1, 1);
        assert_eq!(sp_z4_1.top_q, 1);
        let lat_z4_2 = GaugeLattice::from_z4([4, 4, 4, 2]);
        let hops_z4_2 = SpinHopBlocks::build(&lat_z4_2);
        let (_, sp_z4_2) = build_oriented_u1_flux(&lat_z4_2, &hops_z4_2, 2, 1, 2);
        assert_eq!(sp_z4_2.top_q, 2);
    }

    #[test]
    fn test_12_su2_bpst_instanton_q_plus_minus_1_on_d4_and_z4() {
        let lat_d4 = GaugeLattice::from_d4_isotropic(3);
        let hops_d4 = SpinHopBlocks::build(&lat_d4);
        let (_, sp_d4, opp_d4) = build_oriented_bpst_instanton(&lat_d4, &hops_d4, crate::pillar_sectors::BPST_MASS_M0);
        assert_eq!(sp_d4.top_q, 1);
        assert_eq!(opp_d4, -1);
        assert!(sp_d4.min_abs_hw > 0.1);

        let lat_z4 = GaugeLattice::from_z4([3, 3, 3, 3]);
        let hops_z4 = SpinHopBlocks::build(&lat_z4);
        let (_, sp_z4, opp_z4) = build_oriented_bpst_instanton(&lat_z4, &hops_z4, crate::pillar_sectors::BPST_MASS_M0);
        assert_eq!(sp_z4.top_q, 1);
        assert_eq!(opp_z4, -1);
        assert!(sp_z4.min_abs_hw > 0.1);
    }

    #[test]
    fn test_13_sector_pinned_homotopy_integrability_inside_q1() {
        let lat = GaugeLattice::from_d4_ortho([4, 2, 4, 2]);
        let hops = SpinHopBlocks::build(&lat);
        let (u0, _) = build_oriented_u1_flux(&lat, &hops, 1, 1, 1);
        let n_links = lat.link_count();
        let mut rng = DetRng::from_seed_u64(0x7130_0001);
        let pert: Vec<f64> = (0..n_links).map(|i| u0[i] + 0.05 * (2.0 * rng.next_f64() - 1.0)).collect();
        let eta1: Vec<f64> = (0..n_links).map(|_| 0.25 * (2.0 * rng.next_f64() - 1.0)).collect();
        let eta2: Vec<f64> = (0..n_links).map(|_| 0.25 * (2.0 * rng.next_f64() - 1.0)).collect();
        let h = 1e-4;
        let p1p: Vec<f64> = (0..n_links).map(|i| pert[i] + h * eta1[i]).collect();
        let p1m: Vec<f64> = (0..n_links).map(|i| pert[i] - h * eta1[i]).collect();
        let p2p: Vec<f64> = (0..n_links).map(|i| pert[i] + h * eta2[i]).collect();
        let p2m: Vec<f64> = (0..n_links).map(|i| pert[i] - h * eta2[i]).collect();
        let j1p = compute_abelian_homotopy_current(&lat, &hops, &u0, &p1p, 1.0, OVERLAP_MASS_M0, 8, 1).unwrap();
        let j1m = compute_abelian_homotopy_current(&lat, &hops, &u0, &p1m, 1.0, OVERLAP_MASS_M0, 8, 1).unwrap();
        let j2p = compute_abelian_homotopy_current(&lat, &hops, &u0, &p2p, 1.0, OVERLAP_MASS_M0, 8, 1).unwrap();
        let j2m = compute_abelian_homotopy_current(&lat, &hops, &u0, &p2m, 1.0, OVERLAP_MASS_M0, 8, 1).unwrap();
        assert!(!j1p.sector_crossing && !j1m.sector_crossing);
        let dot = |a: &[f64], b: &[f64]| -> f64 { a.iter().zip(b.iter()).map(|(x, y)| x * y).sum() };
        let d1_j2 = (dot(&j1p.j_links, &eta2) - dot(&j1m.j_links, &eta2)) * (0.5 / h);
        let d2_j1 = (dot(&j2p.j_links, &eta1) - dot(&j2m.j_links, &eta1)) * (0.5 / h);
        let sp = OverlapSpectrum::solve(&build_hw_abelian(&lat, &hops, &pert, 1.0, OVERLAP_MASS_M0), 128, 4, 1).unwrap();
        assert_eq!(sp.top_q, 1);
        let om = sp.berry_curvature_pair(
            &build_dhw_abelian(&lat, &hops, &pert, &eta1, 1.0),
            &build_dhw_abelian(&lat, &hops, &pert, &eta2, 1.0),
        );
        assert!((d1_j2 - d2_j1 - om).abs() < 1e-9);
    }

    #[test]
    fn test_14_w8_real_structure_exact_for_pure_su2_and_broken_by_u1_y() {
        let lat = GaugeLattice::from_d4_ortho([4, 2, 4, 2]);
        let hops = SpinHopBlocks::build(&lat);
        let mut rng = DetRng::from_seed_u64(0x7140_0001);
        let su2_links: Vec<Su2> = (0..lat.link_count()).map(|_| Su2::sample_haar(&mut rng)).collect();
        let zero_u1 = vec![0.0_f64; lat.link_count()];
        let hw_pure = build_hw_su2_u1(&lat, &hops, &su2_links, &zero_u1, 0.0, OVERLAP_MASS_M0);
        let err_pure = check_w8_real_structure_error(&lat, &hw_pure);
        assert!(err_pure < 1e-14, "W_8 real structure failed for pure SU(2): {err_pure:.3e}");

        // Turning on U(1)_Y MUST break W_8 real structure:
        let nonzero_u1: Vec<f64> = (0..lat.link_count()).map(|_| 0.2 * (2.0 * rng.next_f64() - 1.0)).collect();
        let hw_y = build_hw_su2_u1(&lat, &hops, &su2_links, &nonzero_u1, 1.0, OVERLAP_MASS_M0);
        let err_y = check_w8_real_structure_error(&lat, &hw_y);
        assert!(err_y > 1e-3, "U(1)_Y should break W_8 real structure");
    }

    #[test]
    fn test_15_su2_gauge_covariance_of_hw_spectrum() {
        let lat = GaugeLattice::from_d4_ortho([4, 2, 4, 2]);
        let hops = SpinHopBlocks::build(&lat);
        let mut rng = DetRng::from_seed_u64(0x7150_0001);
        let su2_links: Vec<Su2> = (0..lat.link_count()).map(|_| Su2::sample_haar(&mut rng)).collect();
        let u1_links: Vec<f64> = (0..lat.link_count()).map(|_| 0.1 * (2.0 * rng.next_f64() - 1.0)).collect();
        let g_site: Vec<Su2> = (0..lat.site_count).map(|_| Su2::sample_haar(&mut rng)).collect();
        let su2_g = apply_su2_gauge_transform(&lat, &su2_links, &g_site);
        let sp0 = OverlapSpectrum::solve(&build_hw_su2_u1(&lat, &hops, &su2_links, &u1_links, 1.0, OVERLAP_MASS_M0), 256, 4, 2).unwrap();
        let sp1 = OverlapSpectrum::solve(&build_hw_su2_u1(&lat, &hops, &su2_g, &u1_links, 1.0, OVERLAP_MASS_M0), 256, 4, 2).unwrap();
        let max_diff = sp0.vals.iter().zip(sp1.vals.iter()).map(|(a, b)| (a - b).abs()).fold(0.0_f64, f64::max);
        assert!(max_diff < 1e-13, "SU(2) gauge covariance broken: {max_diff:.3e}");
    }

    #[test]
    fn test_16_nonabelian_su2_u1_integrability_and_pure_su2_vanishing_j() {
        let lat = GaugeLattice::from_d4_ortho([4, 2, 4, 2]);
        let hops = SpinHopBlocks::build(&lat);
        let n_links = lat.link_count();
        let mut rng = DetRng::from_seed_u64(0x7160_0001);
        let x: Vec<[f64; 3]> = (0..n_links)
            .map(|_| [0.15 * (2.0 * rng.next_f64() - 1.0), 0.15 * (2.0 * rng.next_f64() - 1.0), 0.15 * (2.0 * rng.next_f64() - 1.0)])
            .collect();
        let id_su2 = vec![Su2::ID; n_links];
        let zero_u1 = vec![0.0_f64; n_links];
        // Pure SU(2) (Y = 0) must have identically zero homotopy measure current j_su2 by W_8 real structure!
        let hom_pure = compute_electroweak_homotopy_current(
            &lat, &hops, &id_su2, &x, &zero_u1, &zero_u1, 0.0, OVERLAP_MASS_M0, 8, 0,
        );
        assert!(!hom_pure.sector_crossing);
        let max_pure = hom_pure.j_su2_log_links.iter().flat_map(|v| v.iter()).map(|v| v.abs()).fold(0.0_f64, f64::max);
        assert!(max_pure < 1e-13, "Pure SU(2) j_hom must vanish by W_8: {max_pure:.3e}");

        // Nonzero U(1)_Y breaks W_8 and must still satisfy exact non-Abelian integrability:
        let u1: Vec<f64> = (0..n_links).map(|_| 0.06 * (2.0 * rng.next_f64() - 1.0)).collect();
        let u_su2: Vec<Su2> = x.iter().map(|&v| Su2::from_exp(v)).collect();
        let eta1: Vec<[f64; 3]> = (0..n_links).map(|_| [0.2 * (2.0 * rng.next_f64() - 1.0), 0.0, 0.2 * (2.0 * rng.next_f64() - 1.0)]).collect();
        let eta2: Vec<[f64; 3]> = (0..n_links).map(|_| [0.0, 0.2 * (2.0 * rng.next_f64() - 1.0), 0.2 * (2.0 * rng.next_f64() - 1.0)]).collect();
        let h = 1e-4;
        let shift = |dir: &[[f64; 3]], sgn: f64| -> Vec<[f64; 3]> {
            (0..n_links).map(|i| [x[i][0] + sgn * h * dir[i][0], x[i][1] + sgn * h * dir[i][1], x[i][2] + sgn * h * dir[i][2]]).collect()
        };
        let j1p = compute_electroweak_homotopy_current(&lat, &hops, &id_su2, &shift(&eta1, 1.0), &zero_u1, &u1, 1.0, OVERLAP_MASS_M0, 8, 0);
        let j1m = compute_electroweak_homotopy_current(&lat, &hops, &id_su2, &shift(&eta1, -1.0), &zero_u1, &u1, 1.0, OVERLAP_MASS_M0, 8, 0);
        let j2p = compute_electroweak_homotopy_current(&lat, &hops, &id_su2, &shift(&eta2, 1.0), &zero_u1, &u1, 1.0, OVERLAP_MASS_M0, 8, 0);
        let j2m = compute_electroweak_homotopy_current(&lat, &hops, &id_su2, &shift(&eta2, -1.0), &zero_u1, &u1, 1.0, OVERLAP_MASS_M0, 8, 0);
        let dot3 = |a: &[[f64; 3]], b: &[[f64; 3]]| -> f64 {
            a.iter().zip(b.iter()).map(|(u, v)| u[0] * v[0] + u[1] * v[1] + u[2] * v[2]).sum()
        };
        let d1_j2 = (dot3(&j1p.j_su2_log_links, &eta2) - dot3(&j1m.j_su2_log_links, &eta2)) * (0.5 / h);
        let d2_j1 = (dot3(&j2p.j_su2_log_links, &eta1) - dot3(&j2m.j_su2_log_links, &eta1)) * (0.5 / h);
        let sp = OverlapSpectrum::solve(&build_hw_su2_u1(&lat, &hops, &u_su2, &u1, 1.0, OVERLAP_MASS_M0), 256, 4, 2).unwrap();
        let dq1: Vec<Su2> = (0..n_links).map(|i| Su2::dexp_tangent(x[i], eta1[i])).collect();
        let dq2: Vec<Su2> = (0..n_links).map(|i| Su2::dexp_tangent(x[i], eta2[i])).collect();
        let om = sp.berry_curvature_pair(
            &build_dhw_su2_u1(&lat, &hops, &u_su2, &dq1, &u1, &zero_u1, 1.0),
            &build_dhw_su2_u1(&lat, &hops, &u_su2, &dq2, &u1, &zero_u1, 1.0),
        );
        assert!((d1_j2 - d2_j1 - om).abs() < 1e-9);
    }

    #[test]
    fn test_17_abelian_locality_shortcut_matches_direct_fd() {
        let lat = GaugeLattice::from_z2(4, 4);
        let hops = SpinHopBlocks::build(&lat);
        let n_links = lat.link_count();
        let zero = vec![0.0_f64; n_links];
        let mut rng = DetRng::from_seed_u64(0x7170_0001);
        let (ang, _, _, _) = lat.sample_admissible_u1_metropolis(0.25, 5.0, 25, &mut rng);
        let probe = 0usize;
        let test_y = 7usize;
        let h = 1e-4;
        let mut ap = ang.clone();
        let mut am = ang.clone();
        ap[probe] += h;
        am[probe] -= h;
        let jp = compute_abelian_homotopy_current(&lat, &hops, &zero, &ap, 3.0, OVERLAP_MASS_M0, 8, 0).unwrap();
        let jm = compute_abelian_homotopy_current(&lat, &hops, &zero, &am, 3.0, OVERLAP_MASS_M0, 8, 0).unwrap();
        let sp = OverlapSpectrum::solve(&build_hw_abelian(&lat, &hops, &ang, 3.0, OVERLAP_MASS_M0), 32, 2, 1).unwrap();
        let mut eta0 = vec![0.0_f64; n_links];
        eta0[probe] = 1.0;
        let m0 = sp.curvature_dual_matrix(&build_dhw_abelian(&lat, &hops, &ang, &eta0, 3.0));
        let om_y = sp.contract_dual_all_abelian_links(&lat, &hops, &m0, &ang, 3.0, 1.0);
        let shortcut = (jp.j_links[test_y] - jm.j_links[test_y]) * (0.5 / h) - om_y[test_y];

        let mut yp = ang.clone();
        let mut ym = ang.clone();
        yp[test_y] += h;
        ym[test_y] -= h;
        let jyp = compute_abelian_homotopy_current(&lat, &hops, &zero, &yp, 3.0, OVERLAP_MASS_M0, 8, 0).unwrap();
        let jym = compute_abelian_homotopy_current(&lat, &hops, &zero, &ym, 3.0, OVERLAP_MASS_M0, 8, 0).unwrap();
        let direct_fd = (jyp.j_links[probe] - jym.j_links[probe]) * (0.5 / h);
        assert!((shortcut - direct_fd).abs() < 1e-8);
    }

    #[test]
    fn test_18_bit_exact_determinism_of_2d_homotopy_json_sha256() {
        let run_once = || -> String {
            let lat = GaugeLattice::from_z2(4, 4);
            let hops = SpinHopBlocks::build(&lat);
            let mut rng = DetRng::from_seed_u64(0x7180_0001);
            let (ang, _, _, _) = lat.sample_admissible_u1_metropolis(0.25, 5.0, 25, &mut rng);
            let zero = vec![0.0_f64; lat.link_count()];
            let res = compute_abelian_homotopy_current(&lat, &hops, &zero, &ang, 3.0, OVERLAP_MASS_M0, 8, 0).unwrap();
            let j = to_pretty_json_deterministic(&res.j_links).unwrap();
            sha256_hex(j.as_bytes())
        };
        assert_eq!(run_once(), run_once());
        assert!((wrap_angle_rad(3.0 * std::f64::consts::PI) - std::f64::consts::PI).abs() < 1e-14);
    }

    #[test]
    fn test_19_pi4_hopf_suspension_real_holonomy_at_g1_zero() {
        let lat = GaugeLattice::from_d4_isotropic(3);
        let hops = SpinHopBlocks::build(&lat);
        let g_hopf: Vec<Su2> = (0..lat.site_count)
            .map(|s| crate::overlap::hopf_suspension_s4_to_su2(crate::overlap::torus_to_s4_quadratic(&lat, s, 0, 2.0)))
            .collect();
        let zero = vec![0.0_f64; lat.link_count()];
        let (ph, hw) = crate::pillar_electroweak::eval_pi4_complex_holonomy_pub(&lat, &hops, &g_hopf, &zero, 1.0, 1.8, 6);
        assert!(hw > 0.01);
        assert!((ph.cos() + 1.0).abs() < 1e-10 && ph.sin().abs() < 1e-10, "Expected -1 at g1=0, got phase={ph:.6}");
    }

    #[test]
    fn test_20_wf4_axis_vs_face_o4_vs_o2_scaling_and_triality_zero() {
        let lat_d4 = GaugeLattice::from_d4_isotropic(3);
        let lat_z4 = GaugeLattice::from_z4([3, 3, 3, 3]);
        let hops_d4 = SpinHopBlocks::build(&lat_d4);
        let hops_z4 = SpinHopBlocks::build(&lat_z4);
        let res = crate::pillar_abelian::run_wf4_isotropy_scaling(&lat_d4, &hops_d4, &lat_z4, &hops_z4);
        assert!(res.tensor_audit.exact_rank4_isotropic);
        assert!(res.d4_triality_axis_vs_diag_max_err < 1e-13);
        assert!(
            res.d4_dispersion_loglog_slope > 3.7 && res.d4_dispersion_loglog_slope < 4.3,
            "D4 dispersion anisotropy slope should be ~4.0, got {:.4}",
            res.d4_dispersion_loglog_slope
        );
        assert!(
            res.z4_dispersion_loglog_slope > 1.8 && res.z4_dispersion_loglog_slope < 2.2,
            "Z4 dispersion anisotropy slope should be ~2.0, got {:.4}",
            res.z4_dispersion_loglog_slope
        );
    }
}
