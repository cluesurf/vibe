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
use gf3_qec::{fmt_f64, to_gf3_sparse, transpose_sparse_z, BitPackedGF3Span};
use std::env;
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

fn fmt_witness(w: &Option<Vec<(usize, u8)>>) -> String {
    match w {
        None => "null".to_string(),
        Some(entries) => {
            let parts: Vec<String> = entries
                .iter()
                .map(|&(q, v)| format!("[{q}, {v}]"))
                .collect();
            format!("[{}]", parts.join(", "))
        }
    }
}

fn main() {
    let t0 = Instant::now();
    let args: Vec<String> = env::args().collect();
    let mut out_path = PathBuf::from("results-full.json");
    let mut mode = "full".to_string();
    let mut i = 1;
    while i < args.len() {
        if (args[i] == "--out" || args[i] == "--output") && i + 1 < args.len() {
            out_path = PathBuf::from(&args[i + 1]);
            i += 2;
        } else if let Some(val) = args[i].strip_prefix("--out=") {
            out_path = PathBuf::from(val);
            i += 1;
        } else if args[i] == "--mode" && i + 1 < args.len() {
            mode = args[i + 1].clone();
            i += 2;
        } else if let Some(val) = args[i].strip_prefix("--mode=") {
            mode = val.to_string();
            i += 1;
        } else if args[i] == "--smoke" {
            mode = "smoke".to_string();
            i += 1;
        } else if args[i] == "--full" {
            mode = "full".to_string();
            i += 1;
        } else {
            eprintln!("error: unsupported argument '{}'", args[i]);
            std::process::exit(2);
        }
    }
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
    let mut js = String::with_capacity(256 * 1024);
    js.push_str("{\n");
    js.push_str("  \"schema_version\": \"backreacting_horizon_and_systolic_qldpc_v1\",\n");
    js.push_str(&format!("  \"mode\": \"{mode}\",\n"));
    js.push_str(&format!("  \"wall_time_seconds\": {},\n", fmt_f64(wall_time_seconds)));

    // Part 1 JSON
    let write_bath_run = |js: &mut String, r: &BackreactionBathResult, include_samples: bool| {
        let sc_str: Vec<String> = r.shell_counts.iter().map(|x| x.to_string()).collect();
        js.push_str("{\n");
        js.push_str(&format!("        \"label\": \"{}\",\n", r.label));
        js.push_str(&format!("        \"bath_kind\": \"{}\",\n", r.bath_kind));
        js.push_str(&format!("        \"boundary_mode\": \"{}\",\n", r.boundary_mode));
        js.push_str(&format!("        \"num_docks\": {},\n", r.num_docks));
        js.push_str(&format!("        \"origin_interior_ports\": {},\n", r.origin_interior_ports));
        js.push_str(&format!("        \"shell_counts\": [{}],\n", sc_str.join(", ")));
        js.push_str(&format!(
            "        \"m0\": {}, \"l0\": {}, \"m_crit\": {}, \"alpha_h\": {}, \"du\": {}, \"steps\": {},\n",
            fmt_f64(r.m0), fmt_f64(r.l0), fmt_f64(r.m_crit), fmt_f64(r.alpha_h), fmt_f64(r.du), r.steps
        ));
        js.push_str(&format!("        \"max_norm_err\": {},\n", fmt_f64(r.max_norm_err)));
        js.push_str(&format!("        \"max_energy_err\": {},\n", fmt_f64(r.max_energy_err)));
        js.push_str(&format!("        \"k_core_max\": {},\n", fmt_f64(r.k_core_max)));
        js.push_str(&format!("        \"peak_t_hawking\": {},\n", fmt_f64(r.peak_t_hawking)));
        js.push_str(&format!("        \"final_t_hawking\": {},\n", fmt_f64(r.final_t_hawking)));
        js.push_str(&format!("        \"initial_m_dyn\": {},\n", fmt_f64(r.initial_m_dyn)));
        js.push_str(&format!("        \"final_m_dyn\": {},\n", fmt_f64(r.final_m_dyn)));
        js.push_str(&format!("        \"final_excess_mass\": {},\n", fmt_f64(r.final_excess_mass)));
        js.push_str(&format!("        \"final_r_in\": {},\n", fmt_f64(r.final_r_in)));
        js.push_str(&format!("        \"final_r_out\": {},\n", fmt_f64(r.final_r_out)));
        js.push_str(&format!("        \"final_horizon_gap\": {},\n", fmt_f64(r.final_horizon_gap)));
        js.push_str(&format!("        \"supercritical_beats\": {},\n", r.supercritical_beats));
        js.push_str(&format!("        \"supercritical_admissible_ok\": {},\n", r.supercritical_admissible_ok));
        js.push_str(&format!("        \"monotonic_mass_decay\": {},\n", r.monotonic_mass_decay));
        js.push_str(&format!("        \"echo_reabsorption_beats\": {},\n", r.echo_reabsorption_beats));
        js.push_str(&format!("        \"max_echo_mass_kick\": {},\n", fmt_f64(r.max_echo_mass_kick)));
        js.push_str(&format!("        \"beat1_origin_return_frac\": {},\n", fmt_f64(r.beat1_origin_return_frac)));
        js.push_str(&format!("        \"mean_origin_return_frac\": {},\n", fmt_f64(r.mean_origin_return_frac)));
        js.push_str(&format!("        \"final_outer_shell_energy_frac\": {}", fmt_f64(r.final_outer_shell_energy_frac)));
        if include_samples {
            js.push_str(",\n        \"samples\": [\n");
            for (si, s) in r.samples.iter().enumerate() {
                js.push_str(&format!(
                    "          {{\"beat\": {}, \"u\": {}, \"m_dyn\": {}, \"e_bath\": {}, \"phi_out\": {}, \"energy_err\": {}, \"norm_err\": {}, \"r_in\": {}, \"r_out\": {}, \"t_hawking\": {}, \"k_core\": {}, \"has_horizons\": {}, \"emit_fraction\": {}, \"origin_energy_frac\": {}, \"outer_shell_energy_frac\": {}}}{}\n",
                    s.beat, fmt_f64(s.u), fmt_f64(s.m_dyn), fmt_f64(s.e_bath), fmt_f64(s.phi_out),
                    fmt_f64(s.energy_err), fmt_f64(s.norm_err), fmt_f64(s.r_in), fmt_f64(s.r_out),
                    fmt_f64(s.t_hawking), fmt_f64(s.k_core), s.has_horizons, fmt_f64(s.emit_fraction),
                    fmt_f64(s.origin_energy_frac), fmt_f64(s.outer_shell_energy_frac),
                    if si + 1 < r.samples.len() { "," } else { "" }
                ));
            }
            js.push_str("        ]\n");
        } else {
            js.push('\n');
        }
        js.push_str("      }");
    };

    js.push_str("  \"part1_backreacting_horizon\": {\n");
    js.push_str(&format!("    \"coin_orthogonality_err\": {},\n", fmt_f64(coin_ortho_err)));
    js.push_str("    \"einstein_numeric_checks\": [\n");
    for (ci, chk) in einstein_checks.iter().enumerate() {
        js.push_str(&format!(
            "      {{\"r\": {}, \"l0\": {}, \"g_uu_exact\": {}, \"g_uu_numeric\": {}, \"g_null_exact\": {}, \"g_null_numeric\": {}, \"k_exact\": {}, \"k_numeric\": {}, \"max_abs_einstein_err\": {}, \"rel_kretschmann_err\": {}}}{}\n",
            fmt_f64(chk.r), fmt_f64(chk.l0), fmt_f64(chk.g_uu_exact), fmt_f64(chk.g_uu_numeric),
            fmt_f64(chk.g_null_exact), fmt_f64(chk.g_null_numeric), fmt_f64(chk.k_exact), fmt_f64(chk.k_numeric),
            fmt_f64(chk.max_abs_einstein_err), fmt_f64(chk.rel_kretschmann_err),
            if ci + 1 < einstein_checks.len() { "," } else { "" }
        ));
    }
    js.push_str("    ],\n");
    js.push_str("    \"runs\": {\n");
    js.push_str("      \"hyperbolic_B1\": ");
    write_bath_run(&mut js, &run_b1, false);
    js.push_str(",\n      \"hyperbolic_B2\": ");
    write_bath_run(&mut js, &run_b2, false);
    js.push_str(",\n      \"hyperbolic_B3\": ");
    write_bath_run(&mut js, &run_b3, true);
    js.push_str(",\n      \"hyperbolic_B3_reflecting\": ");
    write_bath_run(&mut js, &run_b3_refl, false);
    js.push_str(",\n      \"static_control\": ");
    write_bath_run(&mut js, &run_static, false);
    js.push_str(",\n      \"dephased_box_control\": ");
    write_bath_run(&mut js, &run_box_deph, false);
    js.push_str(",\n      \"reflecting_box_control\": ");
    write_bath_run(&mut js, &run_box_refl, true);
    js.push_str("\n    },\n");

    js.push_str("    \"singular_schwarzschild_control\": [\n");
    for (si, pt) in singular_ctrl.iter().enumerate() {
        js.push_str(&format!(
            "      {{\"r\": {}, \"k_schwarzschild\": {}, \"k_hayward\": {}, \"blowup_ratio\": {}}}{}\n",
            fmt_f64(pt.r), fmt_f64(pt.k_schwarzschild), fmt_f64(pt.k_hayward), fmt_f64(pt.blowup_ratio),
            if si + 1 < singular_ctrl.len() { "," } else { "" }
        ));
    }
    js.push_str("    ],\n");

    // Page curve JSON
    js.push_str("    \"page_curve\": {\n");
    js.push_str(&format!("      \"n_total_qubits\": {},\n", page_curve.n_total_qubits));
    js.push_str(&format!("      \"remnant_area_fraction\": {},\n", fmt_f64(page_curve.remnant_area_fraction)));
    js.push_str(&format!("      \"final_n_bh_remnant_qubits\": {},\n", fmt_f64(page_curve.final_n_bh_remnant_qubits)));
    js.push_str(&format!("      \"peak_beat\": {},\n", page_curve.peak_beat));
    js.push_str(&format!("      \"peak_s_rad\": {},\n", fmt_f64(page_curve.peak_s_rad)));
    js.push_str(&format!("      \"final_s_rad_unitary\": {},\n", fmt_f64(page_curve.final_s_rad_unitary)));
    js.push_str(&format!("      \"final_s_bh_remnant\": {},\n", fmt_f64(page_curve.final_s_bh_remnant)));
    js.push_str(&format!("      \"final_s_hawking_traceout\": {},\n", fmt_f64(page_curve.final_s_hawking_traceout)));
    js.push_str(&format!("      \"final_hawking_purity\": {},\n", fmt_f64(page_curve.final_hawking_purity)));
    js.push_str(&format!("      \"max_purity_err\": {},\n", fmt_f64(page_curve.max_purity_err)));
    js.push_str(&format!("      \"max_schmidt_gap\": {},\n", fmt_f64(page_curve.max_schmidt_gap)));
    js.push_str(&format!("      \"all_subadditivity_ok\": {},\n", page_curve.all_subadditivity_ok));
    js.push_str(&format!("      \"turnover_verified\": {},\n", page_curve.turnover_verified));
    js.push_str(&format!("      \"complete_evap_peak_beat\": {},\n", page_curve.complete_evap_peak_beat));
    js.push_str(&format!("      \"complete_evap_peak_s_rad\": {},\n", fmt_f64(page_curve.complete_evap_peak_s_rad)));
    js.push_str(&format!("      \"complete_evap_final_s_rad_unitary\": {},\n", fmt_f64(page_curve.complete_evap_final_s_rad_unitary)));
    js.push_str(&format!("      \"complete_evap_final_s_hawking_traceout\": {},\n", fmt_f64(page_curve.complete_evap_final_s_hawking_traceout)));
    js.push_str(&format!("      \"complete_evap_final_hawking_purity\": {},\n", fmt_f64(page_curve.complete_evap_final_hawking_purity)));
    js.push_str(&format!("      \"complete_evap_turnover_verified\": {},\n", page_curve.complete_evap_turnover_verified));
    js.push_str("      \"samples\": [\n");
    for (si, s) in page_curve.samples.iter().enumerate() {
        js.push_str(&format!(
            "        {{\"beat\": {}, \"u\": {}, \"m_dyn\": {}, \"r_out\": {}, \"n_rad_eff\": {}, \"n_bh_eff\": {}, \"s_rad_unitary\": {}, \"s_bh_unitary\": {}, \"s_page_bound\": {}, \"s_hawking_traceout\": {}, \"hawking_purity\": {}, \"global_purity\": {}, \"subadditivity_ok\": {}}}{}\n",
            s.beat, fmt_f64(s.u), fmt_f64(s.m_dyn), fmt_f64(s.r_out),
            fmt_f64(s.n_rad_eff), fmt_f64(s.n_bh_eff), fmt_f64(s.s_rad_unitary), fmt_f64(s.s_bh_unitary),
            fmt_f64(s.s_page_bound), fmt_f64(s.s_hawking_traceout), fmt_f64(s.hawking_purity), fmt_f64(s.global_purity),
            s.subadditivity_ok,
            if si + 1 < page_curve.samples.len() { "," } else { "" }
        ));
    }
    js.push_str("      ]\n    },\n");

    // Hayden-Preskill Petz JSON
    js.push_str("    \"hayden_preskill_petz\": {\n");
    js.push_str(&format!("      \"n_bh_qubits\": {},\n", petz_recovery.n_bh_qubits));
    js.push_str(&format!("      \"n_early_qubits\": {},\n", petz_recovery.n_early_qubits));
    js.push_str(&format!("      \"scrambler_unitarity_err\": {},\n", fmt_f64(petz_recovery.scrambler_unitarity_err)));
    js.push_str("      \"steps\": [\n");
    for (si, st) in petz_recovery.steps.iter().enumerate() {
        js.push_str(&format!(
            "        {{\"k_late_qubits\": {}, \"f_petz_old_bh\": {}, \"coherent_info_old_bh\": {}, \"f_petz_young_bh\": {}, \"coherent_info_young_bh\": {}, \"f_petz_nonunitary_hawking\": {}}}{}\n",
            st.k_late_qubits, fmt_f64(st.f_petz_old_bh), fmt_f64(st.coherent_info_old_bh),
            fmt_f64(st.f_petz_young_bh), fmt_f64(st.coherent_info_young_bh), fmt_f64(st.f_petz_nonunitary_hawking),
            if si + 1 < petz_recovery.steps.len() { "," } else { "" }
        ));
    }
    js.push_str("      ]\n    },\n");

    // Curved-overlap Spin(10) m_0 scan JSON (w_Weyl = -2 + 3 * r_lich)
    let fmt_opt_win = |w: Option<[f64; 2]>| match w {
        None => "null".to_string(),
        Some([lo, hi]) => format!("[{}, {}]", fmt_f64(lo), fmt_f64(hi)),
    };
    js.push_str("    \"curved_overlap_spin10_audit\": {\n");
    js.push_str(&format!("      \"i0_coord\": {},\n", fmt_f64(spin10_audit.i0_coord)));
    js.push_str(&format!("      \"max_fd_err\": {},\n", fmt_f64(spin10_audit.max_fd_err)));
    js.push_str(&format!("      \"m0_eq_1_r_lich\": {},\n", fmt_f64(spin10_audit.m0_eq_1_r_lich)));
    js.push_str(&format!("      \"m0_eq_1_w_weyl\": {},\n", fmt_f64(spin10_audit.m0_eq_1_w_weyl)));
    js.push_str(&format!("      \"m0_eq_1_spin10_n0_min\": {},\n", fmt_f64(spin10_audit.m0_eq_1_spin10_n0_min)));
    js.push_str(&format!("      \"m0_eq_1_bare_fermion_repulsive\": {},\n", spin10_audit.m0_eq_1_bare_fermion_repulsive));
    js.push_str(&format!("      \"m0_eq_1_sm_repulsive\": {},\n", spin10_audit.m0_eq_1_sm_repulsive));
    js.push_str(&format!("      \"spin10_220h_repulsive_everywhere\": {},\n", spin10_audit.spin10_220h_repulsive_everywhere));
    js.push_str(&format!("      \"spin10_307h_repulsive_everywhere\": {},\n", spin10_audit.spin10_307h_repulsive_everywhere));
    js.push_str(&format!("      \"spin10_220h_positive_m0_window\": {},\n", fmt_opt_win(spin10_audit.spin10_220h_positive_m0_window)));
    js.push_str(&format!("      \"spin10_307h_positive_m0_window\": {},\n", fmt_opt_win(spin10_audit.spin10_307h_positive_m0_window)));
    js.push_str(&format!("      \"spin10_472h_positive_m0_window\": {},\n", fmt_opt_win(spin10_audit.spin10_472h_positive_m0_window)));
    js.push_str("      \"m0_scan\": [\n");
    for (mi, row) in spin10_audit.m0_scan.iter().enumerate() {
        js.push_str(&format!(
            "        {{\"m0\": {}, \"r_lich_ov\": {}, \"w_weyl\": {}, \"spin10_n0_min\": {}, \"neff_bare_fermion_16\": {}, \"neff_bare_fermion_48\": {}, \"neff_sm_plus_3nur\": {}, \"neff_spin10_10h\": {}, \"neff_spin10_220h\": {}, \"neff_spin10_307h\": {}, \"neff_spin10_472h\": {}}}{}\n",
            fmt_f64(row.m0), fmt_f64(row.r_lich_ov), fmt_f64(row.w_weyl), fmt_f64(row.spin10_n0_min),
            fmt_f64(row.neff_bare_fermion_16), fmt_f64(row.neff_bare_fermion_48),
            fmt_f64(row.neff_sm_plus_3nur), fmt_f64(row.neff_spin10_10h),
            fmt_f64(row.neff_spin10_220h), fmt_f64(row.neff_spin10_307h),
            fmt_f64(row.neff_spin10_472h),
            if mi + 1 < spin10_audit.m0_scan.len() { "," } else { "" }
        ));
    }
    js.push_str("      ]\n    }\n  },\n");

    // Part 2 JSON
    js.push_str("  \"part2_systolic_qldpc\": {\n");
    js.push_str(&format!("    \"max_rounds\": {max_rounds},\n"));
    js.push_str("    \"p_grid\": [0.001, 0.002, 0.003, 0.004, 0.005],\n");
    js.push_str("    \"cover_tower\": [\n");
    for (ci, c) in tower.iter().enumerate() {
        js.push_str(&format!(
            "      {{\"name\": \"{}\", \"family\": \"{}\", \"deck_group\": \"{}\", \"role\": \"{}\", \"is_non_abelian\": {}, \"cover_degree\": {}, \"involution_count\": {}, \"f_vector\": [{}, {}, {}, {}, {}], \"chi\": {}, \"chi_multiplicative_ok\": {}, \"z_chain_defects\": [{}, {}, {}], \"gf3_chain_defects\": [{}, {}, {}], \"betti_gf3\": [{}, {}, {}, {}, {}], \"poincare_duality_ok\": {}, \"n\": {}, \"k\": {}, \"rate\": {}, \"hx_max_wt\": {}, \"hz_max_wt\": {}, \"mx_wt_range\": [{}, {}], \"mz_wt_range\": [{}, {}], \"search_limit_w\": {}, \"dz_lower\": {}, \"dz_upper\": {}, \"dz_exact\": {}, \"dx_lower\": {}, \"dx_upper\": {}, \"dx_exact\": {}, \"weight4_free_certified\": {}, \"low_weight_z_witness\": {}, \"low_weight_x_witness\": {}, \"rejected_candidates\": {}, \"elapsed_ms\": {}}}{}\n",
            c.name, c.family, c.deck_group, c.role, c.is_non_abelian, c.cover_degree, c.involution_count,
            c.f[0], c.f[1], c.f[2], c.f[3], c.f[4], c.chi, c.chi_multiplicative_ok,
            c.z_defects[0], c.z_defects[1], c.z_defects[2],
            c.gf3_defects[0], c.gf3_defects[1], c.gf3_defects[2],
            c.betti_gf3[0], c.betti_gf3[1], c.betti_gf3[2], c.betti_gf3[3], c.betti_gf3[4],
            c.poincare_duality_ok, c.n, c.k, fmt_f64(c.rate), c.hx_max_wt, c.hz_max_wt,
            c.mx_wt_range[0], c.mx_wt_range[1], c.mz_wt_range[0], c.mz_wt_range[1],
            c.search_limit_w, c.dz_lower, c.dz_upper, c.dz_exact,
            c.dx_lower, c.dx_upper, c.dx_exact, c.weight4_free_certified,
            fmt_witness(&c.low_weight_z_witness), fmt_witness(&c.low_weight_x_witness),
            c.rejected_candidates, c.elapsed_ms,
            if ci + 1 < tower.len() { "," } else { "" }
        ));
    }
    js.push_str("    ],\n");

    js.push_str("    \"schedules\": {\n");
    js.push_str(&format!("      \"m_davis_z5\": {{\"hx_layers\": {}, \"hz_layers\": {}, \"collisions\": {}}},\n", ss_z5.sched_x.n_layers, ss_z5.sched_z.n_layers, ss_z5.sched_x.collisions + ss_z5.sched_z.collisions));
    js.push_str(&format!("      \"m_davis_z7\": {{\"hx_layers\": {}, \"hz_layers\": {}, \"collisions\": {}}},\n", ss_z7.sched_x.n_layers, ss_z7.sched_z.n_layers, ss_z7.sched_x.collisions + ss_z7.sched_z.collisions));
    js.push_str(&format!("      \"m_davis_z11\": {{\"hx_layers\": {}, \"hz_layers\": {}, \"collisions\": {}}},\n", ss_z11.sched_x.n_layers, ss_z11.sched_z.n_layers, ss_z11.sched_x.collisions + ss_z11.sched_z.collisions));
    js.push_str(&format!("      \"m_ra_n32\": {{\"hx_layers\": {}, \"hz_layers\": {}, \"collisions\": {}}},\n", ss_ra32.sched_x.n_layers, ss_ra32.sched_z.n_layers, ss_ra32.sched_x.collisions + ss_ra32.sched_z.collisions));
    js.push_str(&format!("      \"m_ra_n64\": {{\"hx_layers\": {}, \"hz_layers\": {}, \"collisions\": {}}}\n", ss_ra64.sched_x.n_layers, ss_ra64.sched_z.n_layers, ss_ra64.sched_x.collisions + ss_ra64.sched_z.collisions));
    js.push_str("    },\n");

    let write_ss_vec = |js: &mut String, rows: &[SingleShotRoundPoint]| {
        js.push_str("[\n");
        for (ri, r) in rows.iter().enumerate() {
            js.push_str(&format!(
                "        {{\"p\": {}, \"round\": {}, \"trials\": {}, \"fail_x\": {}, \"rate_x\": {}, \"ci_x\": [{}, {}], \"fail_z\": {}, \"rate_z\": {}, \"ci_z\": [{}, {}], \"violated_mx_after_repair\": {}, \"violated_mz_after_repair\": {}}}{}\n",
                fmt_f64(r.p), r.round, r.trials,
                r.fail_x, fmt_f64(r.rate_x), fmt_f64(r.ci_x[0]), fmt_f64(r.ci_x[1]),
                r.fail_z, fmt_f64(r.rate_z), fmt_f64(r.ci_z[0]), fmt_f64(r.ci_z[1]),
                r.violated_mx_after_repair, r.violated_mz_after_repair,
                if ri + 1 < rows.len() { "," } else { "" }
            ));
        }
        js.push_str("      ]");
    };

    js.push_str("    \"single_shot_curves\": {\n");
    js.push_str("      \"m_davis_z5\": ");
    write_ss_vec(&mut js, &sweep_z5);
    js.push_str(",\n      \"m_davis_z7\": ");
    write_ss_vec(&mut js, &sweep_z7);
    js.push_str(",\n      \"m_davis_z11\": ");
    write_ss_vec(&mut js, &sweep_z11);
    js.push_str(",\n      \"m_ra_n32\": ");
    write_ss_vec(&mut js, &sweep_ra32);
    js.push_str(",\n      \"m_ra_n64\": ");
    write_ss_vec(&mut js, &sweep_ra64);
    js.push_str(",\n      \"toric_2d_L3\": ");
    write_ss_vec(&mut js, &toric_l3);
    js.push_str(",\n      \"toric_2d_L5\": ");
    write_ss_vec(&mut js, &toric_l5);
    js.push_str(",\n      \"toric_2d_L7\": ");
    write_ss_vec(&mut js, &toric_l7);
    js.push_str("\n    }\n  },\n");

    js.push_str("  \"open_boundaries\": {\n");
    js.push_str("    \"full_continuum_4d_nonperturbative_quantum_gravity_proved\": false,\n");
    js.push_str("    \"microscopic_horizon_evaporation_from_unmodified_bare_U_proved\": false,\n");
    js.push_str("    \"full_curved_background_overlap_a1_geometric_weight_computed\": false,\n");
    js.push_str("    \"bare_fermion_or_minimal_higgs_curved_overlap_g_ind_positive\": false,\n");
    js.push_str("    \"spin10_220h_or_307h_positive_under_full_weyl_weight\": false,\n");
    js.push_str("    \"asymptotic_power_law_distance_family_n_to_infinity_proved\": false,\n");
    js.push_str("    \"infinite_volume_single_shot_threshold_theorem_proved\": false\n");
    js.push_str("  }\n");
    js.push_str("}\n");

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
