//! Deterministic parallel experiment drivers for all four scientific pillars of the
//! 4D Lorentzian CDT phase diagram laboratory (24-cell / D_4 & 16-cell controls).
//!
//! All `rayon` parallel regions collect indexed results into a `Vec` and aggregate
//! sequentially so JSON output is 100% bit-exact deterministic across thread counts.

use crate::moves::{
    attempt_move, execute_m28_on, execute_m82_on, inspect_m24_on, inspect_m33_on, inspect_m42_on,
    inspect_m44_on, inspect_m46_on, inspect_m64_on, run_exact_partition_sum_checks, run_sweep,
    sample_move_kind, thermalize_and_tune_kappa4, ActionParams, MoveAcceptanceRates, MoveStats,
    PartitionSumCheckResult,
};
use crate::observables::{
    analyze_volume_profile_and_covariance, blocked_fluctuation_stats, blocked_jackknife_mean,
    classify_cdt_phase, dual_graph_return_probability, flat_d4_return_probability,
    linear_fit_with_se, summarize_spectral_dimension, Estimate, FluctuationStats, LinearFit,
    OrderSample, SpectralDimensionSummary, VolumeProfileAndCovariance,
};
use crate::seed::{build_sixteen_cell_s3, build_twenty_four_cell_s3, FlatD4Torus};
use crate::triangulation::{sorted2, sorted3, ManifoldAudit, Triangulation4D, EDGE_PAIRS, SPATIAL_EDGE_PAIRS, TRI_TRIPLES};
use base::rng::DetRng;
use rayon::prelude::*;
use serde::Serialize;

/// Top-level JSON report emitted for `--mode smoke` or `--mode full`.
#[derive(Clone, Debug, Serialize)]
pub struct PhaseDiagramReport {
    pub crate_name: String,
    pub mode: String,
    pub master_seed: u64,
    pub pillar1_manifold_and_detailed_balance: Pillar1Report,
    pub pillar2_phase_diagram_and_universality: Pillar2Report,
    pub pillar3_spectral_dimension_and_s4_profile: Pillar3Report,
    pub pillar4_finite_size_scaling_and_binder: Pillar4Report,
}

#[derive(Clone, Debug, Serialize)]
pub struct Pillar1Report {
    pub seed_24_cell_audit: ManifoldAudit,
    pub seed_16_cell_audit: ManifoldAudit,
    pub micro_reversibility_all_five_pairs_exact: bool,
    pub micro_reversibility_details: Vec<MicroReversibilityCheck>,
    pub mixed_chain_attempted_moves: usize,
    pub mixed_chain_post_audit: ManifoldAudit,
    pub exact_boltzmann_checks: Vec<PartitionSumCheckResult>,
    pub all_boltzmann_checks_passed: bool,
}

#[derive(Clone, Debug, Serialize)]
pub struct MicroReversibilityCheck {
    pub move_pair: String,
    pub exact_canonical_restore: bool,
}

#[derive(Clone, Debug, Serialize)]
pub struct PhaseGridPoint {
    pub kappa_0: f64,
    pub delta: f64,
    pub lambda_r2: f64,
    pub seed_label: String,
    pub start_kind: String,
    pub t_slices: usize,
    pub n41_target: usize,
    pub kappa_4_frozen: f64,
    pub mean_n41: f64,
    pub mean_n4: f64,
    pub o1: Estimate,
    pub o2: Estimate,
    pub o3: Estimate,
    pub o4: Estimate,
    pub max_slice_frac: Estimate,
    pub acceptance_rates: MoveAcceptanceRates,
    pub phase: String,
    pub post_run_manifold_audit_passed: bool,
}

#[derive(Clone, Debug, Serialize)]
pub struct HysteresisPair {
    pub boundary_label: String,
    pub kappa_0: f64,
    pub delta: f64,
    pub cold_start: PhaseGridPoint,
    pub hot_start: PhaseGridPoint,
    pub delta_o1_sigma: f64,
    pub delta_o3_sigma: f64,
    pub delta_o4_sigma: f64,
}

#[derive(Clone, Debug, Serialize)]
pub struct Pillar2Report {
    pub phase_grid: Vec<PhaseGridPoint>,
    pub phases_observed: Vec<String>,
    pub hysteresis_checks: Vec<HysteresisPair>,
    pub seed_independence_24cell_vs_16cell: Vec<PhaseGridPoint>,
    pub curvature_squared_universality_probe: Vec<PhaseGridPoint>,
}

#[derive(Clone, Debug, Serialize)]
pub struct Pillar3Report {
    pub spectral_phase_c: SpectralDimensionSummary,
    pub spectral_phase_a: SpectralDimensionSummary,
    pub spectral_phase_b: SpectralDimensionSummary,
    pub spectral_phase_cb: SpectralDimensionSummary,
    pub spectral_flat_d4_control: SpectralDimensionSummary,
    pub phase_c_s4_profile_and_covariance: VolumeProfileAndCovariance,
}

#[derive(Clone, Debug, Serialize)]
pub struct FssCouplingPoint {
    pub coupling_value: f64,
    pub kappa_4_frozen: f64,
    pub mean_n41: f64,
    pub o1_stats: FluctuationStats,
    pub o2_stats: FluctuationStats,
    pub o3_stats: FluctuationStats,
    pub o4_stats: FluctuationStats,
    pub phase: String,
}

#[derive(Clone, Debug, Serialize)]
pub struct FssVolumeSlice {
    pub volume_n41_target: usize,
    pub sweep_points: Vec<FssCouplingPoint>,
    pub peak_coupling: f64,
    pub peak_is_interior: bool,
    pub chi_max: f64,
    pub chi_max_se: f64,
    pub binder_min: f64,
    pub binder_min_se: f64,
}

#[derive(Clone, Debug, Serialize)]
pub struct FssTransitionSummary {
    pub transition_label: String,
    pub seed_label: String,
    pub scanned_parameter: String,
    pub fixed_parameter: String,
    pub primary_observable: String,
    pub volumes: Vec<FssVolumeSlice>,
    pub chi_scaling_fit_log_v: LinearFit,
    pub binder_extrapolation_inv_v: LinearFit,
    pub binder_min_largest_volume: f64,
    pub binder_min_largest_volume_se: f64,
    pub order_classification: String,
}

#[derive(Clone, Debug, Serialize)]
pub struct Pillar4Report {
    pub transition_c_to_a: FssTransitionSummary,
    pub transition_c_to_cb_and_b: FssTransitionSummary,
}

/// Checks exact micro-reversibility for all five ergodic move pairs on a fresh 24-cell seed.
pub fn verify_all_five_micro_reversibility() -> Vec<MicroReversibilityCheck> {
    let seed24 = build_twenty_four_cell_s3();
    let mut checks = Vec::with_capacity(5);

    // 1. (2,8) -> (8,2)
    {
        let mut tri = Triangulation4D::from_spatial_seed(&seed24, 4);
        let snap0 = tri.canonical_snapshot();
        let s41 = tri.pool_41[0];
        let w = execute_m28_on(&mut tri, s41);
        assert!(execute_m82_on(&mut tri, w));
        let snap1 = tri.canonical_snapshot();
        checks.push(MicroReversibilityCheck {
            move_pair: "m28_m82".to_string(),
            exact_canonical_restore: snap0 == snap1,
        });
    }

    // 2. (4,6) -> (6,4)
    {
        let mut tri = Triangulation4D::from_spatial_seed(&seed24, 4);
        let snap0 = tri.canonical_snapshot();
        let mut found = None;
        'search46: for &s1 in &tri.pool_41 {
            for slot in 0..4 {
                if let Some((old_ids, new_specs, new_edge)) = inspect_m46_on(&tri, s1, slot) {
                    found = Some((old_ids, new_specs, new_edge));
                    break 'search46;
                }
            }
        }
        let (old_ids, new_specs, new_edge) = found.expect("24-cell must have legal (4,6)");
        tri.apply_local_replacement(&old_ids, &new_specs);
        // Find new_edge in pool_41 and apply (6,4).
        let mut rev_ok = false;
        'search64: for &s0 in &tri.pool_41 {
            let v = &tri.simplices[s0 as usize].verts;
            for (p_idx, &(ei, ej)) in SPATIAL_EDGE_PAIRS.iter().enumerate() {
                if sorted2(v[ei], v[ej]) == new_edge {
                    if let Some((r_old, r_new)) = inspect_m64_on(&tri, s0, p_idx) {
                        tri.apply_local_replacement(&r_old, &r_new);
                        rev_ok = true;
                        break 'search64;
                    }
                }
            }
        }
        assert!(rev_ok, "(6,4) must reverse (4,6)");
        let snap1 = tri.canonical_snapshot();
        checks.push(MicroReversibilityCheck {
            move_pair: "m46_m64".to_string(),
            exact_canonical_restore: snap0 == snap1,
        });
    }

    // 3. (2,4) -> (4,2)
    {
        let mut tri = Triangulation4D::from_spatial_seed(&seed24, 4);
        let snap0 = tri.canonical_snapshot();
        let mut found = None;
        'search24: for idx in 0..tri.n4() {
            let sid = tri.simplex_by_global_index(idx);
            for slot in 0..5 {
                if let Some((old_ids, new_specs, new_edge)) = inspect_m24_on(&tri, sid, slot) {
                    found = Some((old_ids, new_specs, new_edge));
                    break 'search24;
                }
            }
        }
        let (old_ids, new_specs, new_edge) = found.expect("24-cell must have legal (2,4)");
        tri.apply_local_replacement(&old_ids, &new_specs);
        let mut rev_ok = false;
        'search42: for idx in 0..tri.n4() {
            let sid = tri.simplex_by_global_index(idx);
            let v = &tri.simplices[sid as usize].verts;
            for (e_idx, &(ei, ej)) in EDGE_PAIRS.iter().enumerate() {
                if sorted2(v[ei], v[ej]) == new_edge {
                    if let Some((r_old, r_new)) = inspect_m42_on(&tri, sid, e_idx) {
                        tri.apply_local_replacement(&r_old, &r_new);
                        rev_ok = true;
                        break 'search42;
                    }
                }
            }
        }
        assert!(rev_ok, "(4,2) must reverse (2,4)");
        let snap1 = tri.canonical_snapshot();
        checks.push(MicroReversibilityCheck {
            move_pair: "m24_m42".to_string(),
            exact_canonical_restore: snap0 == snap1,
        });
    }

    // 4. (3,3) -> (3,3)
    {
        let mut tri = Triangulation4D::from_spatial_seed(&seed24, 4);
        // Perform a few mixed moves first if needed so timelike degree-3 triangles are abundant.
        let mut rng = DetRng::from_seed_u64(0x3333_A1B2);
        let params = ActionParams::new(2.2, 0.6, 1.8, tri.n41(), 0.0);
        let mut stats = MoveStats::default();
        for _ in 0..2000 {
            let k = sample_move_kind(&mut rng);
            attempt_move(&mut tri, &params, k, &mut rng, &mut stats);
        }
        let snap0 = tri.canonical_snapshot();
        let mut found = None;
        'search33: for idx in 0..tri.n4() {
            let sid = tri.simplex_by_global_index(idx);
            for t_idx in 0..10 {
                if let Some((old_ids, new_specs, dual_tri)) = inspect_m33_on(&tri, sid, t_idx) {
                    found = Some((old_ids, new_specs, dual_tri));
                    break 'search33;
                }
            }
        }
        let (old_ids, new_specs, dual_tri) = found.expect("must have legal (3,3)");
        tri.apply_local_replacement(&old_ids, &new_specs);
        let mut rev_ok = false;
        'search33_rev: for idx in 0..tri.n4() {
            let sid = tri.simplex_by_global_index(idx);
            let v = &tri.simplices[sid as usize].verts;
            for (t_idx, &(i, j, k)) in TRI_TRIPLES.iter().enumerate() {
                if sorted3([v[i], v[j], v[k]]) == dual_tri {
                    if let Some((r_old, r_new, _)) = inspect_m33_on(&tri, sid, t_idx) {
                        tri.apply_local_replacement(&r_old, &r_new);
                        rev_ok = true;
                        break 'search33_rev;
                    }
                }
            }
        }
        assert!(rev_ok, "(3,3) must be self-inverse");
        let snap1 = tri.canonical_snapshot();
        checks.push(MicroReversibilityCheck {
            move_pair: "m33_self".to_string(),
            exact_canonical_restore: snap0 == snap1,
        });
    }

    // 5. (4,4) -> (4,4)
    {
        let mut tri = Triangulation4D::from_spatial_seed(&seed24, 4);
        let snap0 = tri.canonical_snapshot();
        let mut found = None;
        'search44: for &s0 in &tri.pool_41 {
            for p_idx in 0..6 {
                let v = &tri.simplices[s0 as usize].verts;
                let (ei, ej) = SPATIAL_EDGE_PAIRS[p_idx];
                let old_edge = sorted2(v[ei], v[ej]);
                if let Some((old_ids, new_specs, new_edge)) = inspect_m44_on(&tri, s0, p_idx, 0) {
                    found = Some((old_ids, new_specs, old_edge, new_edge));
                    break 'search44;
                }
            }
        }
        let (old_ids, new_specs, old_edge, new_edge) = found.expect("24-cell must have legal (4,4)");
        tri.apply_local_replacement(&old_ids, &new_specs);
        let mut rev_ok = false;
        'search44_rev: for &s0 in &tri.pool_41 {
            let v = &tri.simplices[s0 as usize].verts;
            for (p_idx, &(ei, ej)) in SPATIAL_EDGE_PAIRS.iter().enumerate() {
                if sorted2(v[ei], v[ej]) == new_edge {
                    for choice in [0usize, 1usize] {
                        if let Some((r_old, r_new, back_edge)) =
                            inspect_m44_on(&tri, s0, p_idx, choice)
                        {
                            if back_edge == old_edge {
                                tri.apply_local_replacement(&r_old, &r_new);
                                rev_ok = true;
                                break 'search44_rev;
                            }
                        }
                    }
                }
            }
        }
        assert!(rev_ok, "(4,4) must reverse to exact original octahedral diagonal");
        let snap1 = tri.canonical_snapshot();
        checks.push(MicroReversibilityCheck {
            move_pair: "m44_self".to_string(),
            exact_canonical_restore: snap0 == snap1,
        });
    }

    checks
}

/// Deterministic initial `kappa_4` guess near the true 4D CDT critical surface
/// `kappa_4^c(kappa_0, delta)` (increases as `kappa_0` grows or `delta` becomes negative)
/// so adaptive Newton tuning converges rapidly without freezing.
#[inline]
fn initial_kappa4_guess(kappa_0: f64, delta: f64) -> f64 {
    (0.95 + 0.14 * (kappa_0 - 2.0).max(0.0) - 0.55 * (delta - 0.35)).clamp(0.45, 2.2)
}

/// Simulates one `(kappa_0, delta, lambda_r2)` point and returns its complete observable summary.
#[allow(clippy::too_many_arguments)]
fn run_phase_point(
    use_24cell: bool,
    start_kind: &str,
    t_slices: usize,
    n41_target: usize,
    kappa_0: f64,
    delta: f64,
    lambda_r2: f64,
    tune_sweeps: usize,
    post_freeze_sweeps: usize,
    meas_sweeps: usize,
    moves_per_sweep: usize,
    seed_u64: u64,
) -> (PhaseGridPoint, Vec<OrderSample>) {
    let seed_sp = if use_24cell {
        build_twenty_four_cell_s3()
    } else {
        build_sixteen_cell_s3()
    };
    let mut tri = Triangulation4D::from_spatial_seed(&seed_sp, t_slices);
    let mut rng = DetRng::from_seed_u64(seed_u64);

    // For hysteresis ("hot_phase_a" vs "cold_phase_c" vs "cold_phase_b"), pre-prepare the
    // starting geometry deep in the opposing phase before switching to the target couplings.
    if start_kind == "hot_phase_a" {
        let mut pre_p = ActionParams::new(6.0, 0.6, initial_kappa4_guess(6.0, 0.6), n41_target, lambda_r2);
        thermalize_and_tune_kappa4(&mut tri, &mut pre_p, tune_sweeps / 2, 40, moves_per_sweep, &mut rng);
    } else if start_kind == "cold_phase_b" || start_kind == "pre_droplet" {
        let mut pre_p = ActionParams::new(1.0, -0.5, initial_kappa4_guess(1.0, -0.5), n41_target, lambda_r2);
        thermalize_and_tune_kappa4(&mut tri, &mut pre_p, tune_sweeps / 2, 40, moves_per_sweep, &mut rng);
    } else if start_kind == "cold_phase_c" {
        let mut pre_p = ActionParams::new(2.2, 0.65, initial_kappa4_guess(2.2, 0.65), n41_target, lambda_r2);
        thermalize_and_tune_kappa4(&mut tri, &mut pre_p, tune_sweeps / 2, 40, moves_per_sweep, &mut rng);
    }

    let mut params = ActionParams::new(
        kappa_0,
        delta,
        initial_kappa4_guess(kappa_0, delta),
        n41_target,
        lambda_r2,
    );
    thermalize_and_tune_kappa4(
        &mut tri,
        &mut params,
        tune_sweeps,
        post_freeze_sweeps,
        moves_per_sweep,
        &mut rng,
    );

    // Strictly frozen kappa_4 measurement sweeps!
    let mut stats = MoveStats::default();
    let mut samples = Vec::with_capacity(meas_sweeps);
    for _ in 0..meas_sweeps {
        run_sweep(&mut tri, &params, moves_per_sweep, &mut rng, &mut stats);
        samples.push(OrderSample::measure(&tri));
    }

    let audit = tri.audit_manifold();
    assert!(
        audit.passed,
        "FAIL-CLOSED manifold audit failed at kappa_0={} delta={}",
        kappa_0, delta
    );

    let o1_s: Vec<f64> = samples.iter().map(|s| s.o1).collect();
    let o2_s: Vec<f64> = samples.iter().map(|s| s.o2).collect();
    let o3_s: Vec<f64> = samples.iter().map(|s| s.o3).collect();
    let o4_s: Vec<f64> = samples.iter().map(|s| s.o4).collect();
    let ms_s: Vec<f64> = samples.iter().map(|s| s.max_slice_frac).collect();
    let mean_n41 = samples.iter().map(|s| s.n41 as f64).sum::<f64>() / (samples.len() as f64);
    let mean_n4 = samples.iter().map(|s| s.n4 as f64).sum::<f64>() / (samples.len() as f64);

    let o1 = blocked_jackknife_mean(&o1_s, 12);
    let o2 = blocked_jackknife_mean(&o2_s, 12);
    let o3 = blocked_jackknife_mean(&o3_s, 12);
    let o4 = blocked_jackknife_mean(&o4_s, 12);
    let max_slice_frac = blocked_jackknife_mean(&ms_s, 12);
    let phase = classify_cdt_phase(o1.mean, o2.mean, o3.mean, o4.mean, max_slice_frac.mean, t_slices)
        .to_string();

    let pt = PhaseGridPoint {
        kappa_0,
        delta,
        lambda_r2,
        seed_label: seed_sp.label.to_string(),
        start_kind: start_kind.to_string(),
        t_slices,
        n41_target,
        kappa_4_frozen: params.kappa_4,
        mean_n41,
        mean_n4,
        o1,
        o2,
        o3,
        o4,
        max_slice_frac,
        acceptance_rates: stats.rates_summary(),
        phase,
        post_run_manifold_audit_passed: audit.passed,
    };
    (pt, samples)
}

/// Runs Pillar 1: seed audits, all-5 micro-reversibility, mixed-move manifold integrity,
/// and exact small-system Boltzmann detailed-balance cross-checks.
pub fn run_pillar1(is_smoke: bool, master_seed: u64) -> Pillar1Report {
    let seed24 = build_twenty_four_cell_s3();
    let seed16 = build_sixteen_cell_s3();
    let t_seed = if is_smoke { 6 } else { 10 };

    let tri24 = Triangulation4D::from_spatial_seed(&seed24, t_seed);
    let tri16 = Triangulation4D::from_spatial_seed(&seed16, t_seed);
    let seed_24_cell_audit = tri24.audit_manifold();
    let seed_16_cell_audit = tri16.audit_manifold();
    assert!(seed_24_cell_audit.passed);
    assert!(seed_16_cell_audit.passed);

    let micro_reversibility_details = verify_all_five_micro_reversibility();
    let micro_reversibility_all_five_pairs_exact = micro_reversibility_details
        .iter()
        .all(|c| c.exact_canonical_restore);
    assert!(micro_reversibility_all_five_pairs_exact);

    // Long random mixed-move manifold integrity & zero-drift audit.
    let mixed_chain_attempted_moves = if is_smoke { 60_000 } else { 250_000 };
    let mut tri_mix = Triangulation4D::from_spatial_seed(&seed24, 6);
    let mut rng = DetRng::from_seed_u64(master_seed ^ 0x1010_ABCD);
    let params = ActionParams::new(2.2, 0.6, 0.95, tri_mix.n41(), 0.02);
    let mut stats = MoveStats::default();
    for _ in 0..mixed_chain_attempted_moves {
        let kind = sample_move_kind(&mut rng);
        attempt_move(&mut tri_mix, &params, kind, &mut rng, &mut stats);
    }
    let mixed_chain_post_audit = tri_mix.audit_manifold();
    assert!(mixed_chain_post_audit.passed);

    // Exact Boltzmann partition-sum cross-checks on 16-cell (T=3).
    let minimal_16 = Triangulation4D::from_spatial_seed(&seed16, 3);
    let mc_steps = if is_smoke { 120_000 } else { 400_000 };
    let exact_boltzmann_checks =
        run_exact_partition_sum_checks(&minimal_16, mc_steps, master_seed ^ 0xBEEF_1234);
    let all_boltzmann_checks_passed = exact_boltzmann_checks.iter().all(|c| c.passed);

    Pillar1Report {
        seed_24_cell_audit,
        seed_16_cell_audit,
        micro_reversibility_all_five_pairs_exact,
        micro_reversibility_details,
        mixed_chain_attempted_moves,
        mixed_chain_post_audit,
        exact_boltzmann_checks,
        all_boltzmann_checks_passed,
    }
}

/// Runs Pillar 2: complete `(kappa_0, delta)` phase diagram sweep, hot/cold hysteresis checks,
/// 24-cell vs 16-cell seed independence, and curvature-squared `lambda_r2` universality probe.
pub fn run_pillar2(is_smoke: bool, master_seed: u64) -> Pillar2Report {
    let (t_slices, n41_target, tune_sw, post_sw, meas_sw, mps, k0_grid, d_grid): (
        usize,
        usize,
        usize,
        usize,
        usize,
        usize,
        Vec<f64>,
        Vec<f64>,
    ) = if is_smoke {
        (
            6,
            1400,
            950,
            180,
            180,
            9_500,
            vec![1.5, 2.2, 4.0, 5.8],
            vec![-0.50, 0.08, 0.65],
        )
    } else {
        (
            12,
            3600,
            1200,
            300,
            400,
            14_000,
            vec![0.5, 1.0, 1.5, 2.2, 3.0, 3.8, 4.7, 5.8],
            vec![-0.50, -0.32, -0.18, 0.05, 0.15, 0.35, 0.65],
        )
    };

    // Build deterministic task list for parallel execution.
    let mut grid_tasks = Vec::new();
    for &k0 in &k0_grid {
        for &dl in &d_grid {
            grid_tasks.push((k0, dl));
        }
    }

    let phase_grid: Vec<PhaseGridPoint> = grid_tasks
        .par_iter()
        .enumerate()
        .map(|(idx, &(k0, dl))| {
            let s = master_seed
                .wrapping_add(0x2000_0000)
                .wrapping_add((idx as u64).wrapping_mul(0x9E37_79B9_7F4A_7C15));
            // For the low-kappa_0 / negative-to-small-delta bifurcation wedge, pre-nucleate a
            // droplet on the 24-cell seed to overcome the cylinder nucleation barrier honestly.
            let start = if (k0 <= 2.2 && dl <= -0.25 && dl >= -0.40) || (k0 <= 1.5 && dl <= 0.15 && dl >= -0.15) {
                "pre_droplet"
            } else {
                "seed_24cell"
            };
            run_phase_point(true, start, t_slices, n41_target, k0, dl, 0.0, tune_sw, post_sw, meas_sw, mps, s).0
        })
        .collect();

    let mut phases_set = std::collections::BTreeSet::new();
    for pt in &phase_grid {
        phases_set.insert(pt.phase.clone());
    }
    let phases_observed: Vec<String> = phases_set.into_iter().collect();

    // Run hysteresis, seed-independence, and lambda_r2 probe concurrently via deterministic
    // rayon::join (independent explicit seeds, zero shared mutable state, bit-exact results).
    let (hyst_tune, hyst_post, hyst_meas, hyst_mps) = if is_smoke {
        (550usize, 130usize, 140usize, 8_000usize)
    } else {
        (1100usize, 280usize, 380usize, 13_000usize)
    };
    let hyst_specs: Vec<(&str, f64, f64, &str, &str)> = if is_smoke {
        vec![
            ("C_to_A_boundary", 4.8, 0.60, "cold_phase_c", "hot_phase_a"),
            ("Cb_to_B_boundary", 2.2, -0.18, "cold_phase_b", "cold_phase_c"),
        ]
    } else {
        vec![
            ("C_to_A_boundary", 4.7, 0.60, "cold_phase_c", "hot_phase_a"),
            ("Cb_to_B_boundary", 2.2, -0.15, "cold_phase_b", "cold_phase_c"),
            ("C_to_Cb_boundary", 1.5, 0.08, "cold_phase_b", "cold_phase_c"),
        ]
    };
    let (seed_t, seed_v, seed_tune, seed_post, seed_meas, seed_mps) = if is_smoke {
        (6usize, 1400usize, 1900usize, 240usize, 220usize, 10_000usize)
    } else {
        (12usize, 4000usize, 2200usize, 400usize, 500usize, 16_000usize)
    };
    let (r2_tune, r2_post, r2_meas, r2_mps) = if is_smoke {
        (450usize, 110usize, 130usize, 7_000usize)
    } else {
        (950usize, 260usize, 380usize, 13_000usize)
    };
    let lam_vals = [0.0_f64, 0.02, 0.05];

    let (hysteresis_checks, (seed_independence_24cell_vs_16cell, curvature_squared_universality_probe)) =
        rayon::join(
            || {
                hyst_specs
                    .par_iter()
                    .enumerate()
                    .map(|(idx, &(label, k0, dl, s_cold, s_hot))| {
                        let sc = master_seed
                            .wrapping_add(0x2100_0000)
                            .wrapping_add((idx as u64 * 2).wrapping_mul(0x9E37_79B9));
                        let sh = master_seed
                            .wrapping_add(0x2100_0000)
                            .wrapping_add((idx as u64 * 2 + 1).wrapping_mul(0x9E37_79B9));
                        let (cold, hot) = rayon::join(
                            || {
                                run_phase_point(
                                    true, s_cold, t_slices, n41_target, k0, dl, 0.0, hyst_tune,
                                    hyst_post, hyst_meas, hyst_mps, sc,
                                )
                                .0
                            },
                            || {
                                run_phase_point(
                                    true, s_hot, t_slices, n41_target, k0, dl, 0.0, hyst_tune,
                                    hyst_post, hyst_meas, hyst_mps, sh,
                                )
                                .0
                            },
                        );
                        let z = |a: Estimate, b: Estimate| -> f64 {
                            (a.mean - b.mean).abs()
                                / (a.se * a.se + b.se * b.se).sqrt().max(1e-12)
                        };
                        HysteresisPair {
                            boundary_label: label.to_string(),
                            kappa_0: k0,
                            delta: dl,
                            delta_o1_sigma: z(cold.o1, hot.o1),
                            delta_o3_sigma: z(cold.o3, hot.o3),
                            delta_o4_sigma: z(cold.o4, hot.o4),
                            cold_start: cold,
                            hot_start: hot,
                        }
                    })
                    .collect::<Vec<_>>()
            },
            || {
                rayon::join(
                    || {
                        [true, false]
                            .par_iter()
                            .enumerate()
                            .map(|(idx, &use_24)| {
                                let s = master_seed
                                    .wrapping_add(0x2200_0000)
                                    .wrapping_add((idx as u64).wrapping_mul(0x7F4A_7C15));
                                run_phase_point(
                                    use_24,
                                    "seed_compare",
                                    seed_t,
                                    seed_v,
                                    2.2,
                                    0.60,
                                    0.0,
                                    seed_tune,
                                    seed_post,
                                    seed_meas,
                                    seed_mps,
                                    s,
                                )
                                .0
                            })
                            .collect::<Vec<_>>()
                    },
                    || {
                        lam_vals
                            .par_iter()
                            .enumerate()
                            .map(|(idx, &lam)| {
                                let s = master_seed
                                    .wrapping_add(0x2300_0000)
                                    .wrapping_add((idx as u64).wrapping_mul(0x6A09_E667));
                                run_phase_point(
                                    true,
                                    "r2_probe",
                                    t_slices,
                                    n41_target,
                                    2.2,
                                    0.60,
                                    lam,
                                    r2_tune,
                                    r2_post,
                                    r2_meas,
                                    r2_mps,
                                    s,
                                )
                                .0
                            })
                            .collect::<Vec<_>>()
                    },
                )
            },
        );

    Pillar2Report {
        phase_grid,
        phases_observed,
        hysteresis_checks,
        seed_independence_24cell_vs_16cell,
        curvature_squared_universality_probe,
    }
}

/// Generates thermalized configurations at one `(kappa_0, delta)` point and measures both
/// dual-graph return probabilities `P(sigma)` (on `num_spec_configs` separated configs)
/// and full-rank spatial volume profiles `N_3(t)` (every sweep across all measurement sweeps).
#[allow(clippy::too_many_arguments)]
fn measure_phase_geometry(
    label: &str,
    use_24cell: bool,
    pre_droplet: bool,
    t_slices: usize,
    n41_target: usize,
    kappa_0: f64,
    delta: f64,
    tune_sweeps: usize,
    post_freeze_sweeps: usize,
    num_spec_configs: usize,
    sweeps_between_spec: usize,
    moves_per_sweep: usize,
    sigma_max: usize,
    origins_per_config: usize,
    uv_range: (usize, usize),
    ir_range: (usize, usize),
    seed_u64: u64,
) -> (SpectralDimensionSummary, Vec<Vec<usize>>) {
    let sp = if use_24cell {
        build_twenty_four_cell_s3()
    } else {
        build_sixteen_cell_s3()
    };
    let mut tri = Triangulation4D::from_spatial_seed(&sp, t_slices);
    let mut rng = DetRng::from_seed_u64(seed_u64);
    if pre_droplet {
        let mut pre = ActionParams::new(1.0, -0.50, initial_kappa4_guess(1.0, -0.50), n41_target, 0.0);
        thermalize_and_tune_kappa4(&mut tri, &mut pre, tune_sweeps / 3, 50, moves_per_sweep, &mut rng);
    }
    let mut params = ActionParams::new(
        kappa_0,
        delta,
        initial_kappa4_guess(kappa_0, delta),
        n41_target,
        0.0,
    );
    thermalize_and_tune_kappa4(
        &mut tri,
        &mut params,
        tune_sweeps,
        post_freeze_sweeps,
        moves_per_sweep,
        &mut rng,
    );

    let mut stats = MoveStats::default();
    let mut p_curves = Vec::with_capacity(num_spec_configs);
    let mut profiles = Vec::with_capacity(num_spec_configs * sweeps_between_spec);

    for _ in 0..num_spec_configs {
        for _ in 0..sweeps_between_spec {
            run_sweep(&mut tri, &params, moves_per_sweep, &mut rng, &mut stats);
            profiles.push(tri.slice_n3.clone());
        }
        let p = dual_graph_return_probability(&tri, sigma_max, origins_per_config, &mut rng);
        p_curves.push(p);
    }

    let audit = tri.audit_manifold();
    assert!(audit.passed, "FAIL-CLOSED manifold audit in Pillar 3 ({})", label);

    let spec = summarize_spectral_dimension(label, &p_curves, origins_per_config, uv_range, ir_range);
    (spec, profiles)
}

/// Runs Pillar 3: dynamical spectral dimension flow `d_s(sigma)` across all 4 phases + flat `D_4`
/// control, plus Phase `C` emergent `S^4` volume profile fit and full-rank covariance `C_{tt'}`.
pub fn run_pillar3(is_smoke: bool, master_seed: u64) -> Pillar3Report {
    let (sigma_max, uv_range, ir_range, flat_l): (usize, (usize, usize), (usize, usize), usize) =
        if is_smoke {
            (140, (2, 8), (40, 110), 14)
        } else {
            (280, (2, 8), (60, 190), 16)
        };

    // 4 phase points executed in parallel via rayon, collected in deterministic order.
    // (label, use_24cell, pre_droplet, t_sl, n41_t, k0, dl, tune, post, n_spec, gap, mps, n_orig)
    let specs: [(&str, bool, bool, usize, usize, f64, f64, usize, usize, usize, usize, usize, usize); 4] =
        if is_smoke {
            [
                ("phase_C_de_sitter", true, false, 10, 2600, 2.2, 0.60, 2000, 280, 12, 16, 10_000, 8),
                ("phase_A_branched_polymer", true, false, 6, 1400, 6.0, 0.60, 1000, 180, 10, 10, 10_000, 8),
                ("phase_B_crumpled", true, false, 6, 1400, 3.0, -0.55, 1300, 200, 10, 10, 10_000, 8),
                ("phase_Cb_bifurcation", true, true, 8, 2000, 1.5, 0.08, 900, 180, 10, 10, 9_500, 8),
            ]
        } else {
            [
                ("phase_C_de_sitter", true, true, 16, 8000, 2.2, 0.60, 2500, 600, 32, 24, 18_000, 16),
                ("phase_A_branched_polymer", true, false, 14, 4200, 5.8, 0.60, 1500, 350, 24, 15, 16_000, 16),
                ("phase_B_crumpled", true, false, 14, 4200, 3.0, -0.55, 1500, 350, 24, 15, 16_000, 16),
                ("phase_Cb_bifurcation", true, true, 16, 4800, 1.5, -0.30, 1500, 350, 24, 15, 16_000, 16),
            ]
        };

    let results: Vec<(SpectralDimensionSummary, Vec<Vec<usize>>)> = specs
        .par_iter()
        .enumerate()
        .map(
            |(idx, &(label, u24, pre, t_sl, n41_t, k0, dl, tune, post, n_cfg, gap, mps, n_orig))| {
                let s = master_seed
                    .wrapping_add(0x3000_0000)
                    .wrapping_add((idx as u64).wrapping_mul(0xBB67_AE85_84CA_A73B));
                measure_phase_geometry(
                    label, u24, pre, t_sl, n41_t, k0, dl, tune, post, n_cfg, gap, mps, sigma_max,
                    n_orig, uv_range, ir_range, s,
                )
            },
        )
        .collect();

    let (spectral_phase_c, phase_c_profiles) = results[0].clone();
    let spectral_phase_a = results[1].0.clone();
    let spectral_phase_b = results[2].0.clone();
    let spectral_phase_cb = results[3].0.clone();

    // Flat D_4 4-torus static control.
    let torus = FlatD4Torus::build(flat_l);
    let p_flat = flat_d4_return_probability(&torus, sigma_max);
    let spectral_flat_d4_control =
        summarize_spectral_dimension("flat_d4_torus_control", &[p_flat], 1, (10, 18), (22, 48));

    let phase_c_s4_profile_and_covariance =
        analyze_volume_profile_and_covariance(&phase_c_profiles);

    Pillar3Report {
        spectral_phase_c,
        spectral_phase_a,
        spectral_phase_b,
        spectral_phase_cb,
        spectral_flat_d4_control,
        phase_c_s4_profile_and_covariance,
    }
}

/// Runs one finite-size scaling transition scan across multiple volumes in parallel.
/// Uses volume-proportional sweeps (`moves_per_sweep = round(vol * mps_per_simplex)`) so every
/// volume receives constant physical Monte Carlo time per 4-simplex.
#[allow(clippy::too_many_arguments)]
fn run_fss_transition(
    transition_label: &str,
    scanned_parameter: &str,
    fixed_parameter: &str,
    primary_observable: &str,
    scan_kappa0: bool,
    use_24cell: bool,
    fixed_val: f64,
    couplings: &[f64],
    volumes: &[usize],
    t_slices: usize,
    tune_sweeps: usize,
    post_freeze_sweeps: usize,
    meas_sweeps: usize,
    mps_per_simplex: f64,
    seed_base: u64,
) -> FssTransitionSummary {
    let mut tasks = Vec::with_capacity(volumes.len() * couplings.len());
    for (vi, &vol) in volumes.iter().enumerate() {
        for (ci, &cval) in couplings.iter().enumerate() {
            tasks.push((vi, ci, vol, cval));
        }
    }

    let flat_results: Vec<(usize, usize, FssCouplingPoint)> = tasks
        .par_iter()
        .enumerate()
        .map(|(idx, &(vi, ci, vol, cval))| {
            let (k0, dl) = if scan_kappa0 {
                (cval, fixed_val)
            } else {
                (fixed_val, cval)
            };
            let s = seed_base.wrapping_add((idx as u64).wrapping_mul(0x9E37_79B9_7F4A_7C15));
            let mps_vol = (((vol as f64) * mps_per_simplex).round() as usize).max(1_500);
            let (pt, samples) = run_phase_point(
                use_24cell,
                "fss_scan",
                t_slices,
                vol,
                k0,
                dl,
                0.0,
                tune_sweeps,
                post_freeze_sweeps,
                meas_sweeps,
                mps_vol,
                s,
            );
            let o1_s: Vec<f64> = samples.iter().map(|x| x.o1).collect();
            let o2_s: Vec<f64> = samples.iter().map(|x| x.o2).collect();
            let o3_s: Vec<f64> = samples.iter().map(|x| x.o3).collect();
            let o4_s: Vec<f64> = samples.iter().map(|x| x.o4).collect();
            let vf = vol as f64;
            let fpt = FssCouplingPoint {
                coupling_value: cval,
                kappa_4_frozen: pt.kappa_4_frozen,
                mean_n41: pt.mean_n41,
                o1_stats: blocked_fluctuation_stats(&o1_s, vf, 12),
                o2_stats: blocked_fluctuation_stats(&o2_s, vf, 12),
                o3_stats: blocked_fluctuation_stats(&o3_s, vf, 12),
                o4_stats: blocked_fluctuation_stats(&o4_s, vf, 12),
                phase: pt.phase,
            };
            (vi, ci, fpt)
        })
        .collect();

    let mut per_vol: Vec<Vec<Option<FssCouplingPoint>>> =
        vec![vec![None; couplings.len()]; volumes.len()];
    for (vi, ci, fpt) in flat_results {
        per_vol[vi][ci] = Some(fpt);
    }

    let pick_primary = |pt: &FssCouplingPoint| -> FluctuationStats {
        match primary_observable {
            "O_1" => pt.o1_stats,
            "O_2" => pt.o2_stats,
            "O_3" => pt.o3_stats,
            _ => pt.o4_stats,
        }
    };

    let mut vol_slices = Vec::with_capacity(volumes.len());
    let mut ln_v = Vec::with_capacity(volumes.len());
    let mut ln_chi = Vec::with_capacity(volumes.len());
    let mut inv_v = Vec::with_capacity(volumes.len());
    let mut b4_mins = Vec::with_capacity(volumes.len());

    for (vi, &vol) in volumes.iter().enumerate() {
        let sweep_points: Vec<FssCouplingPoint> = per_vol[vi]
            .iter()
            .map(|o| o.clone().expect("missing FSS point"))
            .collect();

        let mut best_chi_idx = 0usize;
        let mut best_b4_idx = 0usize;
        for (i, pt) in sweep_points.iter().enumerate() {
            let st = pick_primary(pt);
            if st.susceptibility > pick_primary(&sweep_points[best_chi_idx]).susceptibility {
                best_chi_idx = i;
            }
            if st.binder_b4 < pick_primary(&sweep_points[best_b4_idx]).binder_b4 {
                best_b4_idx = i;
            }
        }
        let chi_st = pick_primary(&sweep_points[best_chi_idx]);
        let b4_st = pick_primary(&sweep_points[best_b4_idx]);
        let peak_is_interior = best_chi_idx > 0 && best_chi_idx + 1 < sweep_points.len();

        ln_v.push((vol as f64).ln());
        ln_chi.push(chi_st.susceptibility.max(1e-12).ln());
        inv_v.push(1.0 / (vol as f64));
        b4_mins.push(b4_st.binder_b4);

        vol_slices.push(FssVolumeSlice {
            volume_n41_target: vol,
            peak_coupling: sweep_points[best_chi_idx].coupling_value,
            peak_is_interior,
            chi_max: chi_st.susceptibility,
            chi_max_se: chi_st.susceptibility_se,
            binder_min: b4_st.binder_b4,
            binder_min_se: b4_st.binder_b4_se,
            sweep_points,
        });
    }

    let chi_scaling_fit_log_v = linear_fit_with_se(&ln_v, &ln_chi);
    let binder_extrapolation_inv_v = linear_fit_with_se(&inv_v, &b4_mins);
    let (last_binder_min, last_binder_min_se) = {
        let last = vol_slices.last().expect("at least one volume");
        (last.binder_min, last.binder_min_se)
    };
    let b4_inf = binder_extrapolation_inv_v.intercept;
    let alpha = chi_scaling_fit_log_v.slope;
    let two_thirds = 2.0 / 3.0;

    // Honest fail-closed classification from measured (alpha, B_4^min, B_4(inf)).
    let order_classification = if alpha >= 0.85
        && last_binder_min < two_thirds - 0.015
        && b4_inf < two_thirds - 0.01
    {
        "consistent_with_first_order".to_string()
    } else if alpha < 0.85
        && (last_binder_min >= two_thirds - 0.02 || b4_inf >= two_thirds - 0.015)
    {
        "consistent_with_second_order_or_continuous".to_string()
    } else if alpha >= 0.85 {
        "first_order_susceptibility_scaling_finite_volume_binder_inconclusive".to_string()
    } else {
        "crossover_or_finite_volume_inconclusive".to_string()
    };

    FssTransitionSummary {
        transition_label: transition_label.to_string(),
        seed_label: if use_24cell { "24-cell" } else { "16-cell" }.to_string(),
        scanned_parameter: scanned_parameter.to_string(),
        fixed_parameter: fixed_parameter.to_string(),
        primary_observable: primary_observable.to_string(),
        volumes: vol_slices,
        chi_scaling_fit_log_v,
        binder_extrapolation_inv_v,
        binder_min_largest_volume: last_binder_min,
        binder_min_largest_volume_se: last_binder_min_se,
        order_classification,
    }
}

/// Runs Pillar 4: multi-volume finite-size scaling across both `C-A` and `C-C_b-B`.
pub fn run_pillar4(is_smoke: bool, master_seed: u64) -> Pillar4Report {
    let (volumes, t_slices, use_24cell, tune_sw, post_sw, meas_sw, mps_per_simplex, ca_k0, cb_delta): (
        Vec<usize>,
        usize,
        bool,
        usize,
        usize,
        usize,
        f64,
        Vec<f64>,
        Vec<f64>,
    ) = if is_smoke {
        (
            vec![800, 1600, 3200],
            6,
            false,
            300,
            90,
            140,
            3.0,
            vec![1.8, 2.8, 3.8, 4.8, 5.8],
            vec![-0.45, -0.22, -0.08, 0.06, 0.30],
        )
    } else {
        (
            vec![2400, 4000, 6400, 10000, 16000],
            10,
            true,
            900,
            240,
            360,
            2.0,
            vec![3.8, 4.4, 4.8, 5.1, 5.4, 5.8, 6.3, 6.8],
            vec![-0.60, -0.45, -0.32, -0.20, -0.10, 0.00, 0.10, 0.25],
        )
    };

    let (transition_c_to_a, transition_c_to_cb_and_b) = rayon::join(
        || {
            run_fss_transition(
                "C_to_A",
                "kappa_0",
                "delta = 0.6",
                "O_1",
                true,
                use_24cell,
                0.6,
                &ca_k0,
                &volumes,
                t_slices,
                tune_sw,
                post_sw,
                meas_sw,
                mps_per_simplex,
                master_seed.wrapping_add(0x4100_0000),
            )
        },
        || {
            run_fss_transition(
                "C_to_Cb_and_B",
                "delta",
                "kappa_0 = 2.2",
                "O_4",
                false,
                use_24cell,
                2.2,
                &cb_delta,
                &volumes,
                t_slices,
                tune_sw,
                post_sw,
                meas_sw,
                mps_per_simplex,
                master_seed.wrapping_add(0x4200_0000),
            )
        },
    );

    Pillar4Report {
        transition_c_to_a,
        transition_c_to_cb_and_b,
    }
}

/// Runs the complete four-pillar report in either `smoke` or `full` mode.
pub fn run_full_laboratory(is_smoke: bool) -> PhaseDiagramReport {
    let master_seed = 0x24C3_4D00_0004_2026_u64;
    let mode = if is_smoke { "smoke" } else { "full" }.to_string();

    let pillar1_manifold_and_detailed_balance = run_pillar1(is_smoke, master_seed);
    let pillar2_phase_diagram_and_universality = run_pillar2(is_smoke, master_seed);
    let pillar3_spectral_dimension_and_s4_profile = run_pillar3(is_smoke, master_seed);
    let pillar4_finite_size_scaling_and_binder = run_pillar4(is_smoke, master_seed);

    PhaseDiagramReport {
        crate_name: "four-d-causal-triangulation-phase-diagram-rust".to_string(),
        mode,
        master_seed,
        pillar1_manifold_and_detailed_balance,
        pillar2_phase_diagram_and_universality,
        pillar3_spectral_dimension_and_s4_profile,
        pillar4_finite_size_scaling_and_binder,
    }
}
