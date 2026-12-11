mod backreaction;
mod gf3_qec;
mod systolic_covers;

use backreaction::{
    build_coxeter_ball, build_coxeter_generators, build_reflecting_finite_box,
    build_wf4_branching_coin, check_vaidya_einstein_and_kretschmann_numeric,
    run_closed_loop_backreacting_bath, run_coupled_unitary_page_curve,
    run_curved_overlap_spin10_m0_audit, run_hayden_preskill_petz_recovery,
    run_singular_schwarzschild_control, BackreactionBathResult,
};
use base::json::to_pretty_json_deterministic;
use clap::Parser;
use gf3_qec::{to_gf3_sparse, transpose_sparse_z, BitPackedGF3Span};
use serde_json::{json, Value};
use std::fs::File;
use std::io::Write;
use std::path::PathBuf;
use std::time::Instant;
use systolic_covers::{
    audit_systolic_cover, build_davis_base, build_davis_cover, build_polytope_120,
    build_right_angled_120cell_manifold, cyclic_mul, eval_2d_toric_single_shot_rounds,
    eval_single_shot_rounds_curve, extract_davis_h1_basis_mod_p, find_dihedral_davis_cover,
    find_heisenberg_davis_cover, find_right_angled_120cell_coloring,
    find_systole_certified_metabelian_cover, find_vulnerable_weight4_metabelian_cover,
    find_weight2_cycles, heisenberg_mul, select_best_abelian_cover, semidirect_z2_mul,
    SingleShotCode, SingleShotRoundPoint, SystolicCoverAudit,
};

#[derive(Parser, Debug)]
struct CliArgs {
    /// Execution mode (`--mode smoke|full`).
    #[arg(long)]
    mode: Option<String>,
    /// Shorthand for `--mode smoke`.
    #[arg(long, default_value_t = false)]
    smoke: bool,
    /// Shorthand for `--mode full`.
    #[arg(long, default_value_t = false)]
    full: bool,
    /// Output JSON path (`--out` or `--output`).
    #[arg(long, alias = "output")]
    out: Option<PathBuf>,
}

fn bath_run_json(r: &BackreactionBathResult, include_samples: bool) -> Value {
    let mut val = serde_json::to_value(r).expect("serialize bath run");
    if !include_samples {
        if let Some(obj) = val.as_object_mut() {
            obj.remove("samples");
        }
    }
    val
}

fn main() {
    let t0 = Instant::now();
    let cli = CliArgs::parse();
    let mode = if cli.smoke {
        "smoke".to_string()
    } else if cli.full {
        "full".to_string()
    } else {
        cli.mode.unwrap_or_else(|| "full".to_string())
    };
    let out_path = cli.out.unwrap_or_else(|| PathBuf::from("results-full.json"));
    let is_smoke = mode == "smoke";

    println!(
        "=== Dynamically Backreacting Regular Horizon + Bath & Systole-Certified 4D Hyperbolic qLDPC (mode={mode}) ==="
    );

    // =============================================================================================
    // PART 1: DYNAMICALLY BACKREACTING REGULAR HAYWARD-VAIDYA HORIZON + {3,4,3,4} BATH + PAGE/PETZ + Spin(10)
    // =============================================================================================
    let t1 = Instant::now();
    let gens = build_coxeter_generators();
    let (coin, coin_ortho_err) = build_wf4_branching_coin(&gens.roots);
    assert!(coin_ortho_err < 1e-14);

    let ball_b1 = build_coxeter_ball(&gens, 1);
    let ball_b2 = build_coxeter_ball(&gens, 2);
    let ball_b3 = build_coxeter_ball(&gens, 3);
    let box_ctrl = build_reflecting_finite_box(&gens.roots, 3);

    assert_eq!(ball_b1.shell_counts, vec![1, 24]);
    assert_eq!(ball_b2.shell_counts, vec![1, 24, 456]);
    assert_eq!(ball_b3.shell_counts, vec![1, 24, 456, 8376]);
    assert_eq!(box_ctrl.shell_counts, vec![1, 24, 16]);

    let einstein_checks = vec![
        check_vaidya_einstein_and_kretschmann_numeric(3.0, -0.05, 1.0, 2.5),
        check_vaidya_einstein_and_kretschmann_numeric(3.0, -0.05, 1.0, 6.0),
        check_vaidya_einstein_and_kretschmann_numeric(1.5, -0.08, 1.0, 1.2),
        check_vaidya_einstein_and_kretschmann_numeric(3.0, -0.05, 0.0, 4.0),
    ];
    for chk in &einstein_checks {
        assert!(chk.max_abs_einstein_err < 1e-7);
        assert!(chk.rel_kretschmann_err < 1e-7);
    }

    let m0 = 3.0_f64;
    let l0 = 1.0_f64;
    let alpha_h = 1.25_f64;
    let du = 0.85_f64;
    let bath_steps = if is_smoke { 40 } else { 52 };

    let run_b1 = run_closed_loop_backreacting_bath(
        "Closed-Loop Hayward + {3,4,3,4} B_1 (Gauss-phase)",
        "hyperbolic_3434_B1",
        &ball_b1,
        &gens.opp,
        &coin,
        true,
        m0,
        l0,
        alpha_h,
        du,
        bath_steps,
    );
    let run_b2 = run_closed_loop_backreacting_bath(
        "Closed-Loop Hayward + {3,4,3,4} B_2 (Gauss-phase)",
        "hyperbolic_3434_B2",
        &ball_b2,
        &gens.opp,
        &coin,
        true,
        m0,
        l0,
        alpha_h,
        du,
        bath_steps,
    );
    let run_b3 = run_closed_loop_backreacting_bath(
        "Closed-Loop Hayward + {3,4,3,4} B_3 (Gauss-phase)",
        "hyperbolic_3434_B3",
        &ball_b3,
        &gens.opp,
        &coin,
        true,
        m0,
        l0,
        alpha_h,
        du,
        bath_steps,
    );
    let run_b3_refl = run_closed_loop_backreacting_bath(
        "Closed-Loop Hayward + {3,4,3,4} B_3 (+1 reflecting)",
        "hyperbolic_3434_B3_reflecting",
        &ball_b3,
        &gens.opp,
        &coin,
        false,
        m0,
        l0,
        alpha_h,
        du,
        bath_steps,
    );
    let run_static = run_closed_loop_backreacting_bath(
        "Static Non-Evaporating Control (alpha_H = 0)",
        "static_control_B2",
        &ball_b2,
        &gens.opp,
        &coin,
        true,
        m0,
        l0,
        0.0,
        du,
        bath_steps,
    );
    let run_box_deph = run_closed_loop_backreacting_bath(
        "Centered D_4 Finite Box (side=3, Gauss-phase)",
        "dephased_box_D4_L3",
        &box_ctrl,
        &gens.opp,
        &coin,
        true,
        m0,
        l0,
        alpha_h,
        du,
        bath_steps,
    );
    let run_box_refl = run_closed_loop_backreacting_bath(
        "Centered D_4 Finite Box (side=3, +1 reflecting)",
        "reflecting_box_D4_L3",
        &box_ctrl,
        &gens.opp,
        &coin,
        false,
        m0,
        l0,
        alpha_h,
        du,
        bath_steps,
    );
    let singular_ctrl = run_singular_schwarzschild_control(m0, l0);

    let page_curve = run_coupled_unitary_page_curve(&run_b3);
    let petz_recovery = run_hayden_preskill_petz_recovery();
    let spin10_audit = run_curved_overlap_spin10_m0_audit(is_smoke);

    println!("\n[Part 1] Closed-Loop Backreacting Hayward + Bath + Page + Petz + Spin(10) ({:.2}s):", t1.elapsed().as_secs_f64());
    for r in [&run_b1, &run_b2, &run_b3, &run_b3_refl, &run_static, &run_box_deph, &run_box_refl] {
        println!(
            "  {:<52} | M_end={:.4} (dM={:.4}) | T_peak={:.4} -> T_end={:.4} | gap={:.4} | reabs={} | origRet={:.4} | outerE={:.4}",
            r.label, r.final_m_dyn, r.final_excess_mass, r.peak_t_hawking, r.final_t_hawking,
            r.final_horizon_gap, r.echo_reabsorption_beats, r.mean_origin_return_frac, r.final_outer_shell_energy_frac
        );
    }
    println!(
        "  Page curve (N=8 Hayward remnant): peak S_rad={:.4} at beat {}, final S_rad={:.4} (= S_BH={:.4}, n_rem={:.3}) vs S_Hawking={:.4} (purity={:.4}), max_schmidt_gap={:.2e}",
        page_curve.peak_s_rad, page_curve.peak_beat, page_curve.final_s_rad_unitary,
        page_curve.final_s_bh_remnant, page_curve.final_n_bh_remnant_qubits,
        page_curve.final_s_hawking_traceout, page_curve.final_hawking_purity, page_curve.max_schmidt_gap
    );
    println!(
        "  Page curve (N=8 stylized M->0 benchmark): peak S_rad={:.4} at beat {}, final S_rad={:.2e} vs S_Hawking={:.4} (purity={:.6})",
        page_curve.complete_evap_peak_s_rad, page_curve.complete_evap_peak_beat,
        page_curve.complete_evap_final_s_rad_unitary, page_curve.complete_evap_final_s_hawking_traceout,
        page_curve.complete_evap_final_hawking_purity
    );
    println!("  Hayden-Preskill Petz recovery (Old BH vs Young BH vs Non-Unitary):");
    for st in &petz_recovery.steps {
        println!(
            "    k={}: F_Petz(old)={:.4} (Ic={:+.4}) | F_Petz(young)={:.4} (Ic={:+.4}) | F_Petz(Hawking)={:.4}",
            st.k_late_qubits, st.f_petz_old_bh, st.coherent_info_old_bh,
            st.f_petz_young_bh, st.coherent_info_young_bh, st.f_petz_nonunitary_hawking
        );
    }
    println!(
        "  Curved-overlap Spin(10) m_0 scan (w_Weyl = -2 + 3*r_lich): r_lich(1.0)={:.6}, w_Weyl(1.0)={:.6}, N0_min(1.0)={:.2}, 220H_rep_all={}, 307H_rep_all={}, 220H_win={:?}, 307H_win={:?}, 472H_win={:?}",
        spin10_audit.m0_eq_1_r_lich, spin10_audit.m0_eq_1_w_weyl, spin10_audit.m0_eq_1_spin10_n0_min,
        spin10_audit.spin10_220h_repulsive_everywhere, spin10_audit.spin10_307h_repulsive_everywhere,
        spin10_audit.spin10_220h_positive_m0_window, spin10_audit.spin10_307h_positive_m0_window,
        spin10_audit.spin10_472h_positive_m0_window
    );

    // =============================================================================================
    // PART 2: SYSTOLE-CERTIFIED COMPACT 4D HYPERBOLIC qLDPC COVERS & SINGLE-SHOT THRESHOLD CURVES
    // =============================================================================================
    let t2 = Instant::now();
    let p120 = build_polytope_120();
    let davis_base = build_davis_base(&p120);

    let b_f2 = extract_davis_h1_basis_mod_p(&davis_base, 2);
    let b_f3 = extract_davis_h1_basis_mod_p(&davis_base, 3);
    let b_f5 = extract_davis_h1_basis_mod_p(&davis_base, 5);
    let b_f7 = extract_davis_h1_basis_mod_p(&davis_base, 7);
    let b_f11 = extract_davis_h1_basis_mod_p(&davis_base, 11);

    let (base_wt2_z, base_wt2_x) = {
        let gen_id = vec![0usize; 60];
        let cx = build_davis_cover(
            "M_Davis (m=1)",
            "1",
            false,
            &p120,
            &davis_base,
            1,
            &|_, _| 0,
            &gen_id,
            &gen_id,
        );
        let hx_rows = to_gf3_sparse(&cx.d2_rows_z);
        let hz_rows = to_gf3_sparse(&cx.d3_cols_z);
        let hx_cols = to_gf3_sparse(&transpose_sparse_z(cx.f2, &cx.d2_rows_z));
        let hz_cols = to_gf3_sparse(&transpose_sparse_z(cx.f2, &cx.d3_cols_z));
        let mut sp_hz = BitPackedGF3Span::new(cx.f2, hz_rows.len());
        for r in &hz_rows {
            sp_hz.add_row(r);
        }
        let mut sp_hx = BitPackedGF3Span::new(cx.f2, hx_rows.len());
        for r in &hx_rows {
            sp_hx.add_row(r);
        }
        (
            find_weight2_cycles(cx.f2, &hx_cols, &mut sp_hz),
            find_weight2_cycles(cx.f2, &hz_cols, &mut sp_hx),
        )
    };

    let mut tower: Vec<SystolicCoverAudit> = Vec::new();

    // 1. Negative control A: M_Davis S_3 (involution collapse d = 2)
    let (gi_s3, ginv_s3) = find_dihedral_davis_cover(&davis_base, &b_f2, 3, 0xD060)
        .expect("S_3 cover");
    let cx_s3 = build_davis_cover(
        "M_Davis S_3 (involution control)",
        "S_3 = Z_3 |x| Z_2",
        true,
        &p120,
        &davis_base,
        6,
        &|a, b| semidirect_z2_mul(3, a, b),
        &gi_s3,
        &ginv_s3,
    );
    tower.push(audit_systolic_cover(&cx_s3, "negative_control_involution", 4, 0, &base_wt2_z, &base_wt2_x));

    // 2. Negative control B: Vulnerable unfiltered M_Davis Z_31 |x|_2 Z_5 (n=22,320, exhibits exact weight-4 Z-logical!)
    let cx_vuln_31_5 = find_vulnerable_weight4_metabelian_cover(
        "M_Davis Z_31|x|Z_5 (unfiltered vulnerable control)",
        "Z_31 |x|_2 Z_5",
        &p120,
        &davis_base,
        &b_f5,
        31,
        5,
        2,
        if is_smoke { 80 } else { 200 },
        0xE315,
    );
    tower.push(audit_systolic_cover(
        &cx_vuln_31_5,
        "negative_control_weight4_logical",
        4,
        0,
        &base_wt2_z,
        &base_wt2_x,
    ));

    // 3. Systole-certified M_Davis Z_31 |x|_2 Z_5 (n=22,320) eliminating the weight-4 Z-logical!
    let target_w_large = if is_smoke { 4 } else { 5 };
    let (cx_cert_31_5, rej_31_5) = find_systole_certified_metabelian_cover(
        "M_Davis Z_31|x|Z_5 (systole-certified)",
        "Z_31 |x|_2 Z_5",
        &p120,
        &davis_base,
        &b_f5,
        31,
        5,
        2,
        target_w_large,
        if is_smoke { 80 } else { 240 },
        0xE315,
    );
    tower.push(audit_systolic_cover(
        &cx_cert_31_5,
        "systole_certified_cover",
        target_w_large,
        rej_31_5,
        &base_wt2_z,
        &base_wt2_x,
    ));

    // 4. Abelian Davis congruence covers: Z_5 (720), Z_7 (1,008), Z_11 (1,584)
    let (gi5, ginv5) = select_best_abelian_cover(&b_f5, 5, 0xD005);
    let cx_z5 = build_davis_cover("M_Davis Z_5", "Z_5", false, &p120, &davis_base, 5, &|a, b| cyclic_mul(5, a, b), &gi5, &ginv5);
    tower.push(audit_systolic_cover(&cx_z5, "systole_certified_cover", 5, 0, &base_wt2_z, &base_wt2_x));

    let (gi7, ginv7) = select_best_abelian_cover(&b_f7, 7, 0xD007);
    let cx_z7 = build_davis_cover("M_Davis Z_7", "Z_7", false, &p120, &davis_base, 7, &|a, b| cyclic_mul(7, a, b), &gi7, &ginv7);
    tower.push(audit_systolic_cover(&cx_z7, "systole_certified_cover", if is_smoke { 5 } else { 6 }, 0, &base_wt2_z, &base_wt2_x));

    let (gi11, ginv11) = select_best_abelian_cover(&b_f11, 11, 0xD011);
    let cx_z11 = build_davis_cover("M_Davis Z_11", "Z_11", false, &p120, &davis_base, 11, &|a, b| cyclic_mul(11, a, b), &gi11, &ginv11);
    tower.push(audit_systolic_cover(&cx_z11, "systole_certified_cover", 5, 0, &base_wt2_z, &base_wt2_x));

    // 5. Higher-order systole-certified non-abelian Davis covers: Z_19|x|_7 Z_3 (8,208), Z_31|x|_5 Z_3 (13,392), Heis(F_5) (18,000)
    let (cx_19_3, rej_19_3) = find_systole_certified_metabelian_cover(
        "M_Davis Z_19|x|Z_3 (systole-certified)",
        "Z_19 |x|_7 Z_3",
        &p120,
        &davis_base,
        &b_f3,
        19,
        3,
        7,
        target_w_large,
        if is_smoke { 60 } else { 160 },
        0xE193,
    );
    tower.push(audit_systolic_cover(&cx_19_3, "systole_certified_cover", target_w_large, rej_19_3, &base_wt2_z, &base_wt2_x));

    let (cx_31_3, rej_31_3) = find_systole_certified_metabelian_cover(
        "M_Davis Z_31|x|Z_3 (systole-certified)",
        "Z_31 |x|_5 Z_3",
        &p120,
        &davis_base,
        &b_f3,
        31,
        3,
        5,
        target_w_large,
        if is_smoke { 60 } else { 160 },
        0xE313,
    );
    tower.push(audit_systolic_cover(&cx_31_3, "systole_certified_cover", target_w_large, rej_31_3, &base_wt2_z, &base_wt2_x));

    let (gi_h5, ginv_h5) = find_heisenberg_davis_cover(&davis_base, &b_f5, 5, 0xBEEF_0005)
        .expect("Heis(F_5) cover");
    let cx_h5 = build_davis_cover(
        "M_Davis Heis(F_5) (systole-certified)",
        "Heis(F_5) (order 125)",
        true,
        &p120,
        &davis_base,
        125,
        &|a, b| heisenberg_mul(5, a, b),
        &gi_h5,
        &ginv_h5,
    );
    tower.push(audit_systolic_cover(&cx_h5, "systole_certified_cover", target_w_large, 0, &base_wt2_z, &base_wt2_x));

    // 6. Torsion-free Right-Angled 120-Cell {5,3,3,4} covers: N = 32 (5,760), N = 64 (11,520)
    let ra_c5 = find_right_angled_120cell_coloring(&p120, 5).expect("F_2^5 coloring");
    let cx_ra32 = build_right_angled_120cell_manifold("M_RA {5,3,3,4} (N=32)", &p120, 5, &ra_c5);
    tower.push(audit_systolic_cover(&cx_ra32, "systole_certified_cover", 4, 0, &[], &[]));

    let ra_c6 = find_right_angled_120cell_coloring(&p120, 6).expect("F_2^6 coloring");
    let cx_ra64 = build_right_angled_120cell_manifold("M_RA {5,3,3,4} (N=64)", &p120, 6, &ra_c6);
    tower.push(audit_systolic_cover(&cx_ra64, "systole_certified_cover", 4, 0, &[], &[]));

    println!("\n[Part 2.1] Systole-Certified Compact 4D Hyperbolic qLDPC Cover Tower ({:.2}s):", t2.elapsed().as_secs_f64());
    for c in &tower {
        let dz_s = if c.dz_exact { format!("{} (exact)", c.dz_lower) } else { format!("[{}, {}]", c.dz_lower, c.dz_upper) };
        let dx_s = if c.dx_exact { format!("{} (exact)", c.dx_lower) } else { format!("[{}, {}]", c.dx_lower, c.dx_upper) };
        println!(
            "  {:<46} | n={:<5} | k={:<4} | dZ={:<12} | dX={:<12} | wt4_free={:<5} | rej={} | {}ms",
            c.name, c.n, c.k, dz_s, dx_s, c.weight4_free_certified, c.rejected_candidates, c.elapsed_ms
        );
    }

    // =============================================================================================
    // PART 2.2: CIRCUIT-LEVEL NOISY SYNDROME SINGLE-SHOT THRESHOLD CURVES (p IN {0.001..0.005}, R = 1..8)
    // =============================================================================================
    let t_ss = Instant::now();
    let ss_z5 = SingleShotCode::from_complex(&cx_z5);
    let ss_z7 = SingleShotCode::from_complex(&cx_z7);
    let ss_z11 = SingleShotCode::from_complex(&cx_z11);
    let ss_ra32 = SingleShotCode::from_complex(&cx_ra32);
    let ss_ra64 = SingleShotCode::from_complex(&cx_ra64);

    let p_grid: [f64; 5] = [0.001, 0.002, 0.003, 0.004, 0.005];
    let max_rounds = 8usize;
    let trials_davis = if is_smoke { 8 } else { 16 };
    let trials_ra32 = if is_smoke { 8 } else { 32 };
    let trials_ra64 = if is_smoke { 8 } else { 24 };
    let trials_toric = if is_smoke { 64 } else { 400 };

    let mut sweep_z5: Vec<SingleShotRoundPoint> = Vec::new();
    let mut sweep_z7: Vec<SingleShotRoundPoint> = Vec::new();
    let mut sweep_z11: Vec<SingleShotRoundPoint> = Vec::new();
    let mut sweep_ra32: Vec<SingleShotRoundPoint> = Vec::new();
    let mut sweep_ra64: Vec<SingleShotRoundPoint> = Vec::new();
    let mut toric_l3: Vec<SingleShotRoundPoint> = Vec::new();
    let mut toric_l5: Vec<SingleShotRoundPoint> = Vec::new();
    let mut toric_l7: Vec<SingleShotRoundPoint> = Vec::new();

    println!("\n[Part 2.2] Circuit-Level Noisy Syndrome Single-Shot Curves (p=0.001..0.005, R=1..8, showing R=8):");
    println!("  p      | M_RA32 X/Z      | M_RA64 X/Z      | Davis Z5 X/Z    | Davis Z7 X/Z    | Davis Z11 X/Z   | 2D Toric X (L=3/5/7)");
    for (pi, &p) in p_grid.iter().enumerate() {
        let seed_off = (pi as u64 + 1) * 1009;
        let r_z5 = eval_single_shot_rounds_curve(&ss_z5, p, max_rounds, trials_davis, 0x7105_0000 + seed_off);
        let r_z7 = eval_single_shot_rounds_curve(&ss_z7, p, max_rounds, trials_davis, 0x7107_0000 + seed_off);
        let r_z11 = eval_single_shot_rounds_curve(&ss_z11, p, max_rounds, trials_davis, 0x7111_0000 + seed_off);
        let r_ra32 = eval_single_shot_rounds_curve(&ss_ra32, p, max_rounds, trials_ra32, 0x7132_0000 + seed_off);
        let r_ra64 = eval_single_shot_rounds_curve(&ss_ra64, p, max_rounds, trials_ra64, 0x7164_0000 + seed_off);

        for vec_r in [&r_z5, &r_z7, &r_z11, &r_ra32, &r_ra64] {
            for pt in vec_r {
                assert_eq!(pt.violated_mx_after_repair, 0);
                assert_eq!(pt.violated_mz_after_repair, 0);
            }
        }

        let t3 = eval_2d_toric_single_shot_rounds(3, p, max_rounds, trials_toric, 0x2F03_0000 + seed_off);
        let t5 = eval_2d_toric_single_shot_rounds(5, p, max_rounds, trials_toric, 0x2F05_0000 + seed_off);
        let t7 = eval_2d_toric_single_shot_rounds(7, p, max_rounds, trials_toric, 0x2F07_0000 + seed_off);

        let last = max_rounds - 1;
        println!(
            "  {:.3}  | {:5.1}% / {:5.1}% | {:5.1}% / {:5.1}% | {:5.1}% / {:5.1}% | {:5.1}% / {:5.1}% | {:5.1}% / {:5.1}% | {:4.1}% / {:4.1}% / {:4.1}%",
            p,
            100.0 * r_ra32[last].rate_x, 100.0 * r_ra32[last].rate_z,
            100.0 * r_ra64[last].rate_x, 100.0 * r_ra64[last].rate_z,
            100.0 * r_z5[last].rate_x, 100.0 * r_z5[last].rate_z,
            100.0 * r_z7[last].rate_x, 100.0 * r_z7[last].rate_z,
            100.0 * r_z11[last].rate_x, 100.0 * r_z11[last].rate_z,
            100.0 * t3[last].rate_x, 100.0 * t5[last].rate_x, 100.0 * t7[last].rate_x
        );

        sweep_z5.extend(r_z5);
        sweep_z7.extend(r_z7);
        sweep_z11.extend(r_z11);
        sweep_ra32.extend(r_ra32);
        sweep_ra64.extend(r_ra64);
        toric_l3.extend(t3);
        toric_l5.extend(t5);
        toric_l7.extend(t7);
    }
    println!("  Single-shot sweep done ({:.2}s).", t_ss.elapsed().as_secs_f64());

    // =============================================================================================
    // WRITE DETERMINISTIC JSON OUTPUT
    // =============================================================================================
    let wall_time_seconds = t0.elapsed().as_secs_f64();
    let part1 = json!({
        "coin_orthogonality_err": coin_ortho_err,
        "einstein_numeric_checks": einstein_checks,
        "runs": {
            "hyperbolic_B1": bath_run_json(&run_b1, false),
            "hyperbolic_B2": bath_run_json(&run_b2, false),
            "hyperbolic_B3": bath_run_json(&run_b3, true),
            "hyperbolic_B3_reflecting": bath_run_json(&run_b3_refl, false),
            "static_control": bath_run_json(&run_static, false),
            "dephased_box_control": bath_run_json(&run_box_deph, false),
            "reflecting_box_control": bath_run_json(&run_box_refl, true),
        },
        "singular_schwarzschild_control": singular_ctrl,
        "page_curve": page_curve,
        "hayden_preskill_petz": petz_recovery,
        "curved_overlap_spin10_audit": spin10_audit,
    });
    let part2 = json!({
        "max_rounds": max_rounds,
        "p_grid": [0.001, 0.002, 0.003, 0.004, 0.005],
        "cover_tower": tower,
        "schedules": {
            "m_davis_z5": { "hx_layers": ss_z5.sched_x.n_layers, "hz_layers": ss_z5.sched_z.n_layers, "collisions": ss_z5.sched_x.collisions + ss_z5.sched_z.collisions },
            "m_davis_z7": { "hx_layers": ss_z7.sched_x.n_layers, "hz_layers": ss_z7.sched_z.n_layers, "collisions": ss_z7.sched_x.collisions + ss_z7.sched_z.collisions },
            "m_davis_z11": { "hx_layers": ss_z11.sched_x.n_layers, "hz_layers": ss_z11.sched_z.n_layers, "collisions": ss_z11.sched_x.collisions + ss_z11.sched_z.collisions },
            "m_ra_n32": { "hx_layers": ss_ra32.sched_x.n_layers, "hz_layers": ss_ra32.sched_z.n_layers, "collisions": ss_ra32.sched_x.collisions + ss_ra32.sched_z.collisions },
            "m_ra_n64": { "hx_layers": ss_ra64.sched_x.n_layers, "hz_layers": ss_ra64.sched_z.n_layers, "collisions": ss_ra64.sched_x.collisions + ss_ra64.sched_z.collisions },
        },
        "single_shot_curves": {
            "m_davis_z5": sweep_z5,
            "m_davis_z7": sweep_z7,
            "m_davis_z11": sweep_z11,
            "m_ra_n32": sweep_ra32,
            "m_ra_n64": sweep_ra64,
            "toric_2d_L3": toric_l3,
            "toric_2d_L5": toric_l5,
            "toric_2d_L7": toric_l7,
        },
    });
    let payload = json!({
        "schema_version": "backreacting_horizon_and_systolic_qldpc_v1",
        "mode": mode,
        "wall_time_seconds": wall_time_seconds,
        "part1_backreacting_horizon": part1,
        "part2_systolic_qldpc": part2,
        "open_boundaries": {
            "full_continuum_4d_nonperturbative_quantum_gravity_proved": false,
            "microscopic_horizon_evaporation_from_unmodified_bare_U_proved": false,
            "full_curved_background_overlap_a1_geometric_weight_computed": false,
            "bare_fermion_or_minimal_higgs_curved_overlap_g_ind_positive": false,
            "spin10_220h_or_307h_positive_under_full_weyl_weight": false,
            "asymptotic_power_law_distance_family_n_to_infinity_proved": false,
            "infinite_volume_single_shot_threshold_theorem_proved": false,
        },
    });
    let js = to_pretty_json_deterministic(&payload).expect("serialize json");

    let mut f = File::create(&out_path).expect("create output JSON");
    f.write_all(js.as_bytes()).expect("write output JSON");
    println!("\nWrote {} ({} bytes) in {:.2}s.", out_path.display(), js.len(), wall_time_seconds);
}

#[cfg(test)]
mod tests {
    use super::backreaction::*;
    use super::gf3_qec::*;
    use super::systolic_covers::*;

    #[test]
    fn test_hayward_extremal_zero_temperature_and_regular_core() {
        let l0 = 1.0_f64;
        let mc = hayward_crit_mass(l0);
        let r_ext = 3.0_f64.sqrt() * l0;
        assert!(hayward_lapse(mc, l0, r_ext).abs() < 1e-14);
        assert!(hayward_lapse_dr(mc, l0, r_ext).abs() < 1e-14);
        assert!((hayward_kretschmann(3.0, l0, 0.0) - 24.0).abs() < 1e-12);
        let g = solve_hayward_geometry(3.0, l0);
        assert!(g.has_horizons && g.three_horizon_admissible && g.t_hawking > 0.0);
        let g_ext = solve_hayward_geometry(mc, l0);
        assert!(!g_ext.has_horizons && g_ext.t_hawking == 0.0);
    }

    #[test]
    fn test_closed_loop_backreaction_vs_reflecting_box() {
        let gens = build_coxeter_generators();
        let (coin, err) = build_wf4_branching_coin(&gens.roots);
        assert!(err < 1e-14);
        let b3 = build_coxeter_ball(&gens, 3);
        let bx = build_reflecting_finite_box(&gens.roots, 3);
        let r_hyp = run_closed_loop_backreacting_bath("B3", "b3", &b3, &gens.opp, &coin, true, 3.0, 1.0, 1.05, 0.8, 40);
        let r_box = run_closed_loop_backreacting_bath("Box", "box", &bx, &gens.opp, &coin, false, 3.0, 1.0, 1.05, 0.8, 40);
        assert!(r_hyp.max_norm_err < 1e-13);
        assert!(r_hyp.max_energy_err < 1e-11);
        assert!(r_hyp.monotonic_mass_decay);
        assert!(r_hyp.final_m_dyn < r_hyp.initial_m_dyn - 1.5);
        assert!(r_hyp.final_m_dyn >= r_hyp.m_crit - 1e-12);
        assert!(!r_box.monotonic_mass_decay && r_box.echo_reabsorption_beats >= 5);
    }

    #[test]
    fn test_page_curve_turnover_and_petz_recovery() {
        let gens = build_coxeter_generators();
        let (coin, _) = build_wf4_branching_coin(&gens.roots);
        let b2 = build_coxeter_ball(&gens, 2);
        let r_hyp = run_closed_loop_backreacting_bath("B2", "b2", &b2, &gens.opp, &coin, true, 3.0, 1.0, 1.05, 0.8, 40);
        let pc = run_coupled_unitary_page_curve(&r_hyp);
        assert!(pc.turnover_verified);
        assert!(pc.complete_evap_turnover_verified);
        assert!(pc.final_s_rad_unitary > 0.05 && (pc.final_s_rad_unitary - pc.final_s_bh_remnant).abs() < 1e-11);
        assert!(pc.complete_evap_final_s_rad_unitary < 1e-9);
        assert!((pc.complete_evap_final_hawking_purity - (1.0 / 256.0)).abs() < 1e-12);
        assert!(pc.max_purity_err < 1e-12);
        assert!(pc.max_schmidt_gap < 1e-11);
        assert!(pc.all_subadditivity_ok);

        let petz = run_hayden_preskill_petz_recovery();
        assert!(petz.scrambler_unitarity_err < 1e-13);
        assert!((petz.steps[0].f_petz_old_bh - 0.25).abs() < 1e-10);
        assert!(petz.steps[2].f_petz_old_bh > 0.75);
        assert!((petz.steps[4].f_petz_old_bh - 1.0).abs() < 1e-10);
        assert!(petz.steps[2].f_petz_old_bh > petz.steps[2].f_petz_young_bh + 0.25);
    }

    #[test]
    fn test_curved_overlap_spin10_dichotomy() {
        let audit = run_curved_overlap_spin10_m0_audit(true);
        assert!(audit.max_fd_err < 1e-8);
        assert!(audit.m0_eq_1_r_lich < -0.45 && audit.m0_eq_1_r_lich > -0.49);
        assert!((audit.m0_eq_1_w_weyl - (-2.0 + 3.0 * audit.m0_eq_1_r_lich)).abs() < 1e-12);
        assert!(audit.m0_eq_1_spin10_n0_min > 340.0);
        assert!(audit.m0_eq_1_bare_fermion_repulsive);
        assert!(audit.m0_eq_1_sm_repulsive);
        assert!(audit.spin10_220h_repulsive_everywhere);
        assert!(audit.spin10_307h_repulsive_everywhere);
        assert!(audit.spin10_220h_positive_m0_window.is_none());
        assert!(audit.spin10_307h_positive_m0_window.is_none());
        let w472 = audit.spin10_472h_positive_m0_window.expect("472_H positive under w_geom=-2");
        assert!(w472[0] <= 0.251 && w472[1] >= 1.499);
    }

    #[test]
    fn test_systolic_cover_eliminates_weight4_logical() {
        let p120 = build_polytope_120();
        let davis_base = build_davis_base(&p120);
        let b_f5 = extract_davis_h1_basis_mod_p(&davis_base, 5);
        let (gi5, ginv5) = select_best_abelian_cover(&b_f5, 5, 0xD005);
        let cx_z5 = build_davis_cover("Z5", "Z_5", false, &p120, &davis_base, 5, &|a, b| cyclic_mul(5, a, b), &gi5, &ginv5);
        let aud = audit_systolic_cover(&cx_z5, "certified", 5, 0, &[], &[]);
        assert!(aud.weight4_free_certified && aud.dz_lower >= 6 && aud.dx_lower >= 6);
        assert_eq!(aud.z_defects, [0, 0, 0]);
        assert_eq!(aud.gf3_defects, [0, 0, 0]);
    }

    #[test]
    fn test_wilson_ci_bounds() {
        let ci = wilson_ci95(5, 100);
        assert!(ci[0] >= 0.0 && ci[0] < 0.05 && ci[1] > 0.05 && ci[1] <= 1.0);
    }
}
