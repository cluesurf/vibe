//! Deterministic parallel experiment drivers for all four scientific pillars of the
//! 4D Lorentzian CDT phase diagram laboratory (24-cell / D_4 & 16-cell controls).
//!
//! All `rayon` parallel regions collect indexed results into a `Vec` and aggregate
//! sequentially so JSON output is 100% bit-exact deterministic across thread counts.

use crate::moves::{
    attempt_move, execute_m28_on, execute_m82_on, inspect_m24_on, inspect_m33_on, inspect_m42_on,
    inspect_m44_on, inspect_m46_on, inspect_m64_on, run_exact_boltzmann_checks, run_sweep,
    sample_move_kind, thermalize_and_tune_kappa4, ActionParams, BoltzmannCheckResult,
    MoveAcceptanceRates, MoveStats,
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
    pub exact_boltzmann_checks: Vec<BoltzmannCheckResult>,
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
/// `kappa_4^c(kappa_0, delta)` so adaptive tuning converges cleanly without freezing.
#[inline]
fn initial_kappa4_guess(kappa_0: f64, delta: f64) -> f64 {
    (0.45 + 0.16 * kappa_0 + 0.20 * delta).clamp(0.35, 2.2)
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
    seed_u64: u64,
) -> (PhaseGridPoint, Vec<OrderSample>) {
    let seed_sp = if use_24cell {
        build_twenty_four_cell_s3()
    } else {
        build_sixteen_cell_s3()
    };
    let mut tri = Triangulation4D::from_spatial_seed(&seed_sp, t_slices);
    let mut rng = DetRng::from_seed_u64(seed_u64);
    let moves_per_sweep = 2 * n41_target;

    // For hysteresis ("hot_start" vs "cold_start"), pre-prepare the starting geometry in the
    // opposing phase before switching to the target couplings.
    if start_kind == "hot_phase_a" {
        let mut pre_p = ActionParams::new(5.8, 0.6, initial_kappa4_guess(5.8, 0.6), n41_target, lambda_r2);
        thermalize_and_tune_kappa4(&mut tri, &mut pre_p, tune_sweeps / 2, 20, moves_per_sweep, &mut rng);
    } else if start_kind == "cold_phase_b" {
        let mut pre_p = ActionParams::new(1.0, -0.3, initial_kappa4_guess(1.0, -0.3), n41_target, lambda_r2);
        thermalize_and_tune_kappa4(&mut tri, &mut pre_p, tune_sweeps / 2, 20, moves_per_sweep, &mut rng);
    } else if start_kind == "cold_phase_c" {
        let mut pre_p = ActionParams::new(2.2, 0.7, initial_kappa4_guess(2.2, 0.7), n41_target, lambda_r2);
        thermalize_and_tune_kappa4(&mut tri, &mut pre_p, tune_sweeps / 2, 20, moves_per_sweep, &mut rng);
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
    let params = ActionParams::new(2.2, 0.6, 1.5, tri_mix.n41(), 0.02);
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
        run_exact_boltzmann_checks(&minimal_16, mc_steps, master_seed ^ 0xBEEF_1234);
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
    let (t_slices, n41_target, tune_sw, post_sw, meas_sw, k0_grid, d_grid): (
        usize,
        usize,
        usize,
        usize,
        usize,
        Vec<f64>,
        Vec<f64>,
    ) = if is_smoke {
        (
            8,
            2000,
            220,
            80,
            220,
            vec![0.8, 2.2, 3.6, 5.4],
            vec![-0.25, 0.05, 0.35, 0.70],
        )
    } else {
        (
            14,
            4000,
            550,
            200,
            600,
            vec![0.5, 1.0, 1.5, 2.2, 3.0, 3.8, 4.6, 5.5],
            vec![-0.25, 0.0, 0.15, 0.35, 0.60, 0.80],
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
            run_phase_point(true, "seed_24cell", t_slices, n41_target, k0, dl, 0.0, tune_sw, post_sw, meas_sw, s).0
        })
        .collect();

    let mut phases_set = std::collections::BTreeSet::new();
    for pt in &phase_grid {
        phases_set.insert(pt.phase.clone());
    }
    let phases_observed: Vec<String> = phases_set.into_iter().collect();

    // Hysteresis pairs at C-A and C_b-B boundaries.
    let hyst_specs = [
        ("C_to_A_boundary", 4.6, 0.6, "cold_phase_c", "hot_phase_a"),
        ("Cb_to_B_boundary", 2.2, 0.0, "cold_phase_b", "cold_phase_c"),
    ];
    let hysteresis_checks: Vec<HysteresisPair> = hyst_specs
        .par_iter()
        .enumerate()
        .map(|(idx, &(label, k0, dl, s_cold, s_hot))| {
            let sc = master_seed
                .wrapping_add(0x2100_0000)
                .wrapping_add((idx as u64 * 2).wrapping_mul(0x9E37_79B9));
            let sh = master_seed
                .wrapping_add(0x2100_0000)
                .wrapping_add((idx as u64 * 2 + 1).wrapping_mul(0x9E37_79B9));
            let cold = run_phase_point(true, s_cold, t_slices, n41_target, k0, dl, 0.0, tune_sw, post_sw, meas_sw, sc).0;
            let hot = run_phase_point(true, s_hot, t_slices, n41_target, k0, dl, 0.0, tune_sw, post_sw, meas_sw, sh).0;
            let z = |a: Estimate, b: Estimate| -> f64 {
                (a.mean - b.mean).abs() / (a.se * a.se + b.se * b.se).sqrt().max(1e-12)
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
        .collect();

    // 24-cell vs 16-cell seed independence in Phase C (kappa_0 = 2.2, delta = 0.6).
    let seed_independence_24cell_vs_16cell: Vec<PhaseGridPoint> = [true, false]
        .par_iter()
        .enumerate()
        .map(|(idx, &use_24)| {
            let s = master_seed
                .wrapping_add(0x2200_0000)
                .wrapping_add((idx as u64).wrapping_mul(0x7F4A_7C15));
            run_phase_point(use_24, "seed_compare", t_slices, n41_target, 2.2, 0.6, 0.0, tune_sw, post_sw, meas_sw, s).0
        })
        .collect();

    // Curvature-squared universality probe: lambda_r2 in {0.0, 0.02, 0.05} in Phase C.
    let lam_vals = [0.0_f64, 0.02, 0.05];
    let curvature_squared_universality_probe: Vec<PhaseGridPoint> = lam_vals
        .par_iter()
        .enumerate()
        .map(|(idx, &lam)| {
            let s = master_seed
                .wrapping_add(0x2300_0000)
                .wrapping_add((idx as u64).wrapping_mul(0x6A09_E667));
            run_phase_point(true, "r2_probe", t_slices, n41_target, 2.2, 0.6, lam, tune_sw, post_sw, meas_sw, s).0
        })
        .collect();

    Pillar2Report {
        phase_grid,
        phases_observed,
        hysteresis_checks,
        seed_independence_24cell_vs_16cell,
        curvature_squared_universality_probe,
    }
}

/// Generates thermalized configurations at one `(kappa_0, delta)` point and measures both
/// dual-graph return probabilities `P(sigma)` and spatial volume profiles `N_3(t)`.
#[allow(clippy::too_many_arguments)]
fn measure_phase_geometry(
    label: &str,
    t_slices: usize,
    n41_target: usize,
    kappa_0: f64,
    delta: f64,
    tune_sweeps: usize,
    post_freeze_sweeps: usize,
    num_configs: usize,
    sweeps_between_configs: usize,
    sigma_max: usize,
    origins_per_config: usize,
    uv_range: (usize, usize),
    ir_range: (usize, usize),
    seed_u64: u64,
) -> (SpectralDimensionSummary, Vec<Vec<usize>>) {
    let seed24 = build_twenty_four_cell_s3();
    let mut tri = Triangulation4D::from_spatial_seed(&seed24, t_slices);
    let mut rng = DetRng::from_seed_u64(seed_u64);
    let moves_per_sweep = 2 * n41_target;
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
    let mut p_curves = Vec::with_capacity(num_configs);
    let mut profiles = Vec::with_capacity(num_configs);

    for _ in 0..num_configs {
        for _ in 0..sweeps_between_configs {
            run_sweep(&mut tri, &params, moves_per_sweep, &mut rng, &mut stats);
        }
        let p = dual_graph_return_probability(&tri, sigma_max, origins_per_config, &mut rng);
        p_curves.push(p);
        profiles.push(tri.slice_n3.clone());
    }

    let audit = tri.audit_manifold();
    assert!(audit.passed, "FAIL-CLOSED manifold audit in Pillar 3 ({})", label);

    let spec = summarize_spectral_dimension(label, &p_curves, origins_per_config, uv_range, ir_range);
    (spec, profiles)
}

/// Runs Pillar 3: dynamical spectral dimension flow `d_s(sigma)` across all 4 phases + flat `D_4`
/// control, plus Phase `C` emergent `S^4` volume profile fit and fluctuation covariance `C_{tt'}`.
pub fn run_pillar3(is_smoke: bool, master_seed: u64) -> Pillar3Report {
    let (sigma_max, uv_range, ir_range, flat_l): (usize, (usize, usize), (usize, usize), usize) =
        if is_smoke {
            (100, (2, 8), (28, 70), 14)
        } else {
            (250, (2, 8), (40, 140), 16)
        };

    // 4 phase points executed in parallel via rayon, collected in deterministic order.
    let specs: [(&str, usize, usize, f64, f64, usize, usize, usize, usize, usize); 4] = if is_smoke
    {
        [
            ("phase_C_de_sitter", 12, 3000, 2.2, 0.65, 260, 100, 18, 10, 8),
            ("phase_A_branched_polymer", 10, 2200, 5.6, 0.60, 220, 80, 12, 8, 8),
            ("phase_B_crumpled", 10, 2200, 1.0, -0.30, 220, 80, 12, 8, 8),
            ("phase_Cb_bifurcation", 10, 2200, 1.2, 0.15, 220, 80, 12, 8, 8),
        ]
    } else {
        [
            ("phase_C_de_sitter", 20, 8000, 2.2, 0.65, 650, 250, 40, 25, 16),
            ("phase_A_branched_polymer", 14, 4200, 5.6, 0.60, 500, 180, 24, 15, 16),
            ("phase_B_crumpled", 14, 4200, 1.0, -0.30, 500, 180, 24, 15, 16),
            ("phase_Cb_bifurcation", 14, 4200, 1.2, 0.15, 500, 180, 24, 15, 16),
        ]
    };

    let results: Vec<(SpectralDimensionSummary, Vec<Vec<usize>>)> = specs
        .par_iter()
        .enumerate()
        .map(
            |(idx, &(label, t_sl, n41_t, k0, dl, tune, post, n_cfg, gap, n_orig))| {
                let s = master_seed
                    .wrapping_add(0x3000_0000)
                    .wrapping_add((idx as u64).wrapping_mul(0xBB67_AE85_84CA_A73B));
                measure_phase_geometry(
                    label, t_sl, n41_t, k0, dl, tune, post, n_cfg, gap, sigma_max, n_orig,
                    uv_range, ir_range, s,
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
        summarize_spectral_dimension("flat_d4_torus_control", &[p_flat], 1, (6, 12), (14, 30));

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
#[allow(clippy::too_many_arguments)]
fn run_fss_transition(
    transition_label: &str,
    scanned_parameter: &str,
    fixed_parameter: &str,
    primary_observable: &str,
    scan_kappa0: bool,
    fixed_val: f64,
    couplings: &[f64],
    volumes: &[usize],
    t_slices: usize,
    tune_sweeps: usize,
    post_freeze_sweeps: usize,
    meas_sweeps: usize,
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
            let (pt, samples) = run_phase_point(
                true,
                "fss_scan",
                t_slices,
                vol,
                k0,
                dl,
                0.0,
                tune_sweeps,
                post_freeze_sweeps,
                meas_sweeps,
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
    let (volumes, t_slices, tune_sw, post_sw, meas_sw, ca_k0, cb_delta): (
        Vec<usize>,
        usize,
        usize,
        usize,
        usize,
        Vec<f64>,
        Vec<f64>,
    ) = if is_smoke {
        (
            vec![1600, 2400, 3400],
            8,
            180,
            60,
            180,
            vec![3.6, 4.1, 4.5, 4.8, 5.1, 5.5],
            vec![-0.25, -0.10, 0.05, 0.20, 0.35, 0.55],
        )
    } else {
        (
            vec![2400, 4800, 9600, 16000, 24000],
            12,
            450,
            160,
            550,
            vec![3.6, 4.0, 4.3, 4.5, 4.7, 4.9, 5.1, 5.4],
            vec![-0.25, -0.12, 0.0, 0.10, 0.20, 0.32, 0.45, 0.60],
        )
    };

    let transition_c_to_a = run_fss_transition(
        "C_to_A",
        "kappa_0",
        "delta = 0.6",
        "O_1",
        true,
        0.6,
        &ca_k0,
        &volumes,
        t_slices,
        tune_sw,
        post_sw,
        meas_sw,
        master_seed.wrapping_add(0x4100_0000),
    );

    let transition_c_to_cb_and_b = run_fss_transition(
        "C_to_Cb_and_B",
        "delta",
        "kappa_0 = 2.2",
        "O_4",
        false,
        2.2,
        &cb_delta,
        &volumes,
        t_slices,
        tune_sw,
        post_sw,
        meas_sw,
        master_seed.wrapping_add(0x4200_0000),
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
