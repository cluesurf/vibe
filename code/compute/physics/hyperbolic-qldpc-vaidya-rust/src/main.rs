mod covers;
mod gf3_core;
mod vaidya_bath;

use covers::{
    audit_compact_cover, build_davis_base, build_davis_cover, build_polytope_120,
    build_right_angled_120cell_manifold, eval_2d_toric_circuit_level,
    eval_compact_hyperbolic_circuit_single_shot, extract_davis_h1_basis_mod_p,
    find_dihedral_davis_cover, find_heisenberg_davis_cover, find_odd_metabelian_davis_cover,
    find_right_angled_120cell_coloring, find_weight2_cycles, fp_pow_mul, heisenberg_mul,
    metabelian_mul, select_best_abelian_cover, semidirect_z2_mul, CompactCircuitCode,
    CompactCircuitStats, CoverAuditResult, Toric2DCircuitStats,
};
use gf3_core::{fmt_f64, to_gf3_sparse, transpose_sparse_z, BitPackedGF3Span};
use std::env;
use std::fs::File;
use std::io::Write;
use std::path::PathBuf;
use std::time::Instant;
use vaidya_bath::{
    build_coxeter_ball, build_coxeter_generators, build_reflecting_finite_box,
    build_wf4_branching_coin, check_vaidya_einstein_and_kretschmann_numeric,
    run_coupled_vaidya_bath, run_singular_schwarzschild_control, CoupledVaidyaBathResult,
    EinsteinNumericCheck,
};

fn find_crossing(p_grid: &[f64], low_rates: &[f64], high_rates: &[f64]) -> Option<(f64, f64, f64)> {
    let n = p_grid.len();
    if n < 2 {
        return None;
    }
    let mut top = n;
    while top > 0 && high_rates[top - 1] <= low_rates[top - 1] {
        top -= 1;
    }
    if top == 0 {
        return None;
    }
    let mut hi_idx = top - 1;
    while hi_idx > 0 && high_rates[hi_idx - 1] > low_rates[hi_idx - 1] {
        hi_idx -= 1;
    }
    if hi_idx == 0 {
        return None;
    }
    let lo_idx = hi_idx - 1;
    let d0 = high_rates[lo_idx] - low_rates[lo_idx];
    let d1 = high_rates[hi_idx] - low_rates[hi_idx];
    if !(d0 < 0.0 && d1 > 0.0) {
        return None;
    }
    let t = (-d0) / (d1 - d0);
    let p_est = p_grid[lo_idx] + t * (p_grid[hi_idx] - p_grid[lo_idx]);
    Some((p_grid[lo_idx], p_grid[hi_idx], p_est))
}

fn fmt_opt_cross(c: Option<(f64, f64, f64)>) -> String {
    match c {
        Some((lo, hi, est)) => format!(
            "{{\"bracket\": [{}, {}], \"linear_estimate\": {}}}",
            fmt_f64(lo),
            fmt_f64(hi),
            fmt_f64(est)
        ),
        None => "null".to_string(),
    }
}

fn fmt_opt_f64(v: Option<f64>) -> String {
    match v {
        Some(x) => fmt_f64(x),
        None => "null".to_string(),
    }
}

fn fmt_opt_usize(v: Option<usize>) -> String {
    match v {
        Some(x) => x.to_string(),
        None => "null".to_string(),
    }
}

fn ols_slope(xs: &[f64], ys: &[f64]) -> f64 {
    let n = xs.len() as f64;
    if xs.len() < 2 {
        return 0.0;
    }
    let mx = xs.iter().sum::<f64>() / n;
    let my = ys.iter().sum::<f64>() / n;
    let mut num = 0.0;
    let mut den = 0.0;
    for (&x, &y) in xs.iter().zip(ys.iter()) {
        num += (x - mx) * (y - my);
        den += (x - mx) * (x - mx);
    }
    if den < 1e-18 { 0.0 } else { num / den }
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
        } else if let Some(val) = args[i].strip_prefix("--output=") {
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
        "=== Hyperbolic 4D qLDPC Scaling Beyond n = 8,208 & Coupled Outgoing-Vaidya / Hayward Bath (mode={mode}) ==="
    );

    // =============================================================================================
    // PART A: COMPACT 4D HYPERBOLIC qLDPC SCALING BEYOND n = 8,208
    // =============================================================================================
    let t_a = Instant::now();
    let p120 = build_polytope_120();
    let davis_base = build_davis_base(&p120);

    let b_f2 = extract_davis_h1_basis_mod_p(&davis_base, 2);
    let b_f3 = extract_davis_h1_basis_mod_p(&davis_base, 3);
    let b_f5 = extract_davis_h1_basis_mod_p(&davis_base, 5);
    let b_f7 = extract_davis_h1_basis_mod_p(&davis_base, 7);

    // Base M_Davis weight-2 cycles for covering-space transfer upper bounds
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

    let mut tower: Vec<CoverAuditResult> = Vec::new();

    // 1. Negative control: M_Davis S_3 (m=6, 3 involutions -> exact d = 2 collapse)
    let (gi_s3, ginv_s3) = find_dihedral_davis_cover(&davis_base, &b_f2, 3, 200, 0xD060)
        .expect("Must find S_3 = Z_3 |x| Z_2 cover");
    let cx_s3 = build_davis_cover(
        "M_Davis S_3 (involution control)",
        "S_3 = Z_3 |x| Z_2",
        true,
        &p120,
        &davis_base,
        6,
        &|a, b| semidirect_z2_mul(3, 1, a, b),
        &gi_s3,
        &ginv_s3,
    );
    tower.push(audit_compact_cover(&cx_s3, 5, 8, &base_wt2_z, &base_wt2_x, 0xA060));

    // 2. Abelian cyclic references for circuit sweep: Z_5 (n=720), Z_7 (n=1,008)
    let (gi5, ginv5, _) = select_best_abelian_cover(&b_f5, 5, 1, 0xD005);
    let cx_z5 = build_davis_cover(
        "M_Davis Z_5",
        "Z_5",
        false,
        &p120,
        &davis_base,
        5,
        &|a, b| fp_pow_mul(5, 1, a, b),
        &gi5,
        &ginv5,
    );
    tower.push(audit_compact_cover(&cx_z5, 6, 12, &base_wt2_z, &base_wt2_x, 0xA005));

    let (gi7, ginv7, _) = select_best_abelian_cover(&b_f7, 7, 1, 0xD007);
    let cx_z7 = build_davis_cover(
        "M_Davis Z_7",
        "Z_7",
        false,
        &p120,
        &davis_base,
        7,
        &|a, b| fp_pow_mul(7, 1, a, b),
        &gi7,
        &ginv7,
    );
    tower.push(audit_compact_cover(&cx_z7, 6, 12, &base_wt2_z, &base_wt2_x, 0xA007));

    // 3. Odd-order involution-free non-abelian tower up to & WAY BEYOND n = 8,208!
    // Retain Z_7|x|_2 Z_3 (n=3,024) for circuit sweep too.
    let (gi_73, ginv_73) = find_odd_metabelian_davis_cover(&davis_base, &b_f3, 7, 3, 2, 240, 0xE703)
        .expect("Must find Z_7 |x|_2 Z_3 cover");
    let cx_73 = build_davis_cover(
        "M_Davis Z_7|x|Z_3",
        "Z_7 |x|_2 Z_3",
        true,
        &p120,
        &davis_base,
        21,
        &|a, b| metabelian_mul(7, 3, 2, a, b),
        &gi_73,
        &ginv_73,
    );
    tower.push(audit_compact_cover(&cx_73, 5, 10, &base_wt2_z, &base_wt2_x, 0xB021));

    // Heis(F_3) (order 27, n = 3,888)
    let (gi_h3, ginv_h3) = find_heisenberg_davis_cover(&davis_base, &b_f3, 3, 0xBEEF_0003)
        .expect("Must find Heis(F_3) cover");
    let cx_h3 = build_davis_cover(
        "M_Davis Heis(F_3)",
        "Heis(F_3) (order 27)",
        true,
        &p120,
        &davis_base,
        27,
        &|a, b| heisenberg_mul(3, a, b),
        &gi_h3,
        &ginv_h3,
    );
    tower.push(audit_compact_cover(&cx_h3, 5, 10, &base_wt2_z, &base_wt2_x, 0xB027));

    // Higher-order odd-order metabelian covers pushing past n = 8,208 up to n = 22,320!
    // (label, group_name, p, q, u, seed, exhaustive_w, impulse_trials)
    let metabelian_specs: [(&str, &str, usize, usize, usize, u64, usize, usize); 6] = [
        ("M_Davis Z_13|x|Z_3", "Z_13 |x|_3 Z_3", 13, 3, 3, 0xE133, 5, 8),
        ("M_Davis Z_19|x|Z_3", "Z_19 |x|_7 Z_3", 19, 3, 7, 0xE193, 5, 8),
        ("M_Davis Z_31|x|Z_3", "Z_31 |x|_5 Z_3", 31, 3, 5, 0xE313, 5, 6),
        ("M_Davis Z_37|x|Z_3", "Z_37 |x|_10 Z_3", 37, 3, 10, 0xE373, 5, 6),
        ("M_Davis Z_43|x|Z_3", "Z_43 |x|_6 Z_3", 43, 3, 6, 0xE433, 5, 6),
        ("M_Davis Z_31|x|Z_5", "Z_31 |x|_2 Z_5", 31, 5, 2, 0xE315, 4, 4),
    ];

    for (label, gname, p, q, u, seed, exh_w, imp) in metabelian_specs {
        let basis_q = if q == 3 { &b_f3 } else { &b_f5 };
        let attempts = if is_smoke { 80 } else { 200 };
        if let Some((gi_mb, ginv_mb)) =
            find_odd_metabelian_davis_cover(&davis_base, basis_q, p, q, u, attempts, seed)
        {
            let m_ord = p * q;
            let cx_mb = build_davis_cover(
                label,
                gname,
                true,
                &p120,
                &davis_base,
                m_ord,
                &|a, b| metabelian_mul(p, q, u, a, b),
                &gi_mb,
                &ginv_mb,
            );
            let ew = if is_smoke { exh_w.min(4) } else { exh_w };
            let it = if is_smoke { 2 } else { imp };
            tower.push(audit_compact_cover(&cx_mb, ew, it, &base_wt2_z, &base_wt2_x, seed ^ 0x5555));
        }
    }

    // Heis(F_5) (order 125, n = 18,000, 0 involutions, min order 5!)
    if let Some((gi_h5, ginv_h5)) = find_heisenberg_davis_cover(&davis_base, &b_f5, 5, 0xBEEF_0005) {
        let cx_h5 = build_davis_cover(
            "M_Davis Heis(F_5)",
            "Heis(F_5) (order 125)",
            true,
            &p120,
            &davis_base,
            125,
            &|a, b| heisenberg_mul(5, a, b),
            &gi_h5,
            &ginv_h5,
        );
        let ew = if is_smoke { 4 } else { 5 };
        let it = if is_smoke { 2 } else { 6 };
        tower.push(audit_compact_cover(&cx_h5, ew, it, &base_wt2_z, &base_wt2_x, 0xB125));
    }

    // 4. Right-Angled 120-Cell {5,3,3,4} torsion-free covers (N = 32 -> 5,760, N = 64 -> 11,520)
    let ra_color5 = find_right_angled_120cell_coloring(&p120, 5)
        .expect("Must find odd-weight F_2^5 coloring");
    let cx_ra32 = build_right_angled_120cell_manifold("M_RA {5,3,3,4} (N=32)", &p120, 5, &ra_color5);
    tower.push(audit_compact_cover(&cx_ra32, 4, if is_smoke { 4 } else { 10 }, &[], &[], 0xA532));

    let ra_color6 = find_right_angled_120cell_coloring(&p120, 6)
        .expect("Must find odd-weight F_2^6 coloring");
    let cx_ra64 = build_right_angled_120cell_manifold("M_RA {5,3,3,4} (N=64)", &p120, 6, &ra_color6);
    tower.push(audit_compact_cover(&cx_ra64, 4, if is_smoke { 2 } else { 8 }, &[], &[], 0xA564));

    // Honest log-log distance scaling fit across odd-order involution-free non-abelian Davis covers
    let mut na_ln_n = Vec::new();
    let mut na_ln_dlo = Vec::new();
    let mut na_ln_dhi = Vec::new();
    for r in &tower {
        if r.is_non_abelian && r.involution_count == 0 {
            na_ln_n.push((r.n as f64).ln());
            na_ln_dlo.push((r.dz_lower.min(r.dx_lower) as f64).ln());
            na_ln_dhi.push((r.dz_upper.min(r.dx_upper) as f64).ln());
        }
    }
    let na_alpha_lower_ols = ols_slope(&na_ln_n, &na_ln_dlo);
    let na_alpha_upper_ols = ols_slope(&na_ln_n, &na_ln_dhi);

    println!("\n[Part A.1] Extended Compact 4D Hyperbolic Cover Tower ({:.2}s):", t_a.elapsed().as_secs_f64());
    for r in &tower {
        let dz_s = if r.dz_exact { format!("{}", r.dz_lower) } else { format!("[{},{}]", r.dz_lower, r.dz_upper) };
        let dx_s = if r.dx_exact { format!("{}", r.dx_lower) } else { format!("[{},{}]", r.dx_lower, r.dx_upper) };
        println!(
            "  {:<32} | G={:<20} | inv={:<2} | n={:<5} | k={:<4} | chi={:<4} | R={:5.2}% | dZ={:<9} | dX={:<9} | alpha=[{:.3},{:.3}] | {}ms",
            r.name, r.deck_group, r.involution_count, r.n, r.k, r.chi, 100.0 * r.rate,
            dz_s, dx_s, r.alpha_lower, r.alpha_upper, r.elapsed_ms
        );
    }
    println!(
        "  Non-abelian involution-free OLS log(d)/log(n) slopes: lower={:.4}, upper={:.4}",
        na_alpha_lower_ols, na_alpha_upper_ols
    );

    // =============================================================================================
    // PART A.2: 80-PAULI SUM_3 KONIG-SCHEDULED SINGLE-SHOT CIRCUIT DECODING VS 2D TORIC CONTROL
    // =============================================================================================
    let t_circ = Instant::now();
    let cc_z5 = CompactCircuitCode::from_complex(&cx_z5);
    let cc_z7 = CompactCircuitCode::from_complex(&cx_z7);
    let cc_73 = CompactCircuitCode::from_complex(&cx_73);
    let cc_ra32 = CompactCircuitCode::from_complex(&cx_ra32);
    let cc_ra64 = CompactCircuitCode::from_complex(&cx_ra64);

    let p_grid: [f64; 6] = [0.0, 0.0004, 0.0008, 0.0012, 0.0016, 0.0022];
    let rounds = 5usize;
    let trials_davis = if is_smoke { 12 } else { 80 };
    let trials_nonab = if is_smoke { 8 } else { 36 };
    let trials_ra32 = if is_smoke { 8 } else { 40 };
    let trials_ra64 = if is_smoke { 6 } else { 24 };
    let trials_toric = if is_smoke { 32 } else { 800 };

    let mut stats_z5 = Vec::new();
    let mut stats_z7 = Vec::new();
    let mut stats_73 = Vec::new();
    let mut stats_ra32 = Vec::new();
    let mut stats_ra64 = Vec::new();
    let mut toric_l3 = Vec::new();
    let mut toric_l5 = Vec::new();
    let mut toric_l7 = Vec::new();

    println!("\n[Part A.2] 80-Pauli SUM_3 Konig-Scheduled Single-Shot Circuit Sweep (R={rounds}):");
    println!("  p_circ | Davis Z5 (X/Z)  | Davis Z7 (X/Z)  | Z7|x|Z3 (X/Z)   | M_RA N32 (X/Z)  | M_RA N64 (X/Z)  | 2D Toric X (L=3/5/7)");
    for (pi, &p) in p_grid.iter().enumerate() {
        let s5 = eval_compact_hyperbolic_circuit_single_shot(&cc_z5, p, rounds, trials_davis, 0xC205_0001 + (pi as u64) * 1009);
        let s7 = eval_compact_hyperbolic_circuit_single_shot(&cc_z7, p, rounds, trials_davis, 0xC207_0001 + (pi as u64) * 1009);
        let s73 = eval_compact_hyperbolic_circuit_single_shot(&cc_73, p, rounds, trials_nonab, 0xC221_0001 + (pi as u64) * 1009);
        let sra = eval_compact_hyperbolic_circuit_single_shot(&cc_ra32, p, rounds, trials_ra32, 0xC232_0001 + (pi as u64) * 1009);
        let sra64 = eval_compact_hyperbolic_circuit_single_shot(&cc_ra64, p, rounds, trials_ra64, 0xC264_0001 + (pi as u64) * 1009);

        for s in [&s5, &s7, &s73, &sra, &sra64] {
            assert_eq!(s.violated_mx_after_repair, 0);
            assert_eq!(s.violated_mz_after_repair, 0);
            if p == 0.0 {
                assert_eq!(s.fail_any, 0);
            }
        }

        let t3 = eval_2d_toric_circuit_level(3, p, rounds, trials_toric, 0x2E03_0001 + (pi as u64) * 997);
        let t5 = eval_2d_toric_circuit_level(5, p, rounds, trials_toric, 0x2E05_0001 + (pi as u64) * 997);
        let t7 = eval_2d_toric_circuit_level(7, p, rounds, trials_toric, 0x2E07_0001 + (pi as u64) * 997);
        if p == 0.0 {
            assert_eq!(t3.fail_any, 0);
            assert_eq!(t5.fail_any, 0);
            assert_eq!(t7.fail_any, 0);
        }

        println!(
            "  {:.4} | {:5.1}% / {:5.1}% | {:5.1}% / {:5.1}% | {:5.1}% / {:5.1}% | {:5.1}% / {:5.1}% | {:5.1}% / {:5.1}% | {:4.1}% / {:4.1}% / {:4.1}%",
            p,
            100.0 * s5.rate_x, 100.0 * s5.rate_z,
            100.0 * s7.rate_x, 100.0 * s7.rate_z,
            100.0 * s73.rate_x, 100.0 * s73.rate_z,
            100.0 * sra.rate_x, 100.0 * sra.rate_z,
            100.0 * sra64.rate_x, 100.0 * sra64.rate_z,
            100.0 * t3.rate_x, 100.0 * t5.rate_x, 100.0 * t7.rate_x,
        );
        stats_z5.push(s5);
        stats_z7.push(s7);
        stats_73.push(s73);
        stats_ra32.push(sra);
        stats_ra64.push(sra64);
        toric_l3.push(t3);
        toric_l5.push(t5);
        toric_l7.push(t7);
    }

    let rates_x = |v: &[CompactCircuitStats]| -> Vec<f64> { v.iter().map(|r| r.rate_x).collect() };
    let rates_z = |v: &[CompactCircuitStats]| -> Vec<f64> { v.iter().map(|r| r.rate_z).collect() };
    let trates_x = |v: &[Toric2DCircuitStats]| -> Vec<f64> { v.iter().map(|r| r.rate_x).collect() };

    let cross_z5_z7_x = find_crossing(&p_grid, &rates_x(&stats_z5), &rates_x(&stats_z7));
    let cross_z5_z7_z = find_crossing(&p_grid, &rates_z(&stats_z5), &rates_z(&stats_z7));
    let cross_ra32_ra64_x = find_crossing(&p_grid, &rates_x(&stats_ra32), &rates_x(&stats_ra64));
    let cross_ra32_ra64_z = find_crossing(&p_grid, &rates_z(&stats_ra32), &rates_z(&stats_ra64));
    let cross_toric_35_x = find_crossing(&p_grid, &trates_x(&toric_l3), &trates_x(&toric_l5));
    let cross_toric_57_x = find_crossing(&p_grid, &trates_x(&toric_l5), &trates_x(&toric_l7));
    println!("  Circuit sweep done ({:.2}s).", t_circ.elapsed().as_secs_f64());

    // =============================================================================================
    // PART B: COUPLED OUTGOING-VAIDYA / HAYWARD HORIZON WIRED TO {3,4,3,4} UNITARY BATH WALK
    // =============================================================================================
    let t_b = Instant::now();
    let gens = build_coxeter_generators();
    let (coin, coin_ortho_err) = build_wf4_branching_coin(&gens.roots);
    assert!(coin_ortho_err < 1e-14, "W(F_4) coin must be orthogonal");

    let ball_b1 = build_coxeter_ball(&gens, 1);
    let ball_b2 = build_coxeter_ball(&gens, 2);
    let ball_b3 = build_coxeter_ball(&gens, 3);
    let box_ctrl = build_reflecting_finite_box(&gens.roots, 3);

    assert_eq!(ball_b1.shell_counts, vec![1, 24]);
    assert_eq!(ball_b2.shell_counts, vec![1, 24, 456]);
    assert_eq!(ball_b3.shell_counts, vec![1, 24, 456, 8376]);
    assert_eq!(box_ctrl.num_docks, 41);
    assert_eq!(box_ctrl.shell_counts, vec![1, 24, 16]);
    assert_eq!(ball_b1.origin_interior_ports, 24);
    assert_eq!(ball_b2.origin_interior_ports, 24);
    assert_eq!(ball_b3.origin_interior_ports, 24);
    assert_eq!(box_ctrl.origin_interior_ports, 24);

    // Direct 4D numerical Christoffel/Einstein/Kretschmann audit for Hayward-Vaidya (l0=1) and Schwarzschild-Vaidya (l0=0)
    let einstein_checks: Vec<EinsteinNumericCheck> = vec![
        check_vaidya_einstein_and_kretschmann_numeric(3.0, -0.05, 1.0, 2.5),
        check_vaidya_einstein_and_kretschmann_numeric(3.0, -0.05, 1.0, 6.0),
        check_vaidya_einstein_and_kretschmann_numeric(1.0, -0.15, 1.0, 0.5),
        check_vaidya_einstein_and_kretschmann_numeric(3.0, -0.05, 0.0, 4.0),
    ];
    for chk in &einstein_checks {
        assert!(chk.max_abs_einstein_err < 1e-6, "Einstein numeric check failed at r={}", chk.r);
        assert!(chk.rel_kretschmann_err < 1e-6, "Kretschmann numeric check failed at r={}", chk.r);
    }

    let m0 = 3.0_f64;
    let l0 = 1.0_f64;
    let alpha_h = 0.45_f64;
    let m_reg = 1.0_f64;
    let du = 0.8_f64;
    let bath_steps = if is_smoke { 36 } else { 40 };

    let run_b1 = run_coupled_vaidya_bath(
        "Hayward-Vaidya + {3,4,3,4} B_1 (Gauss-phase)",
        "hyperbolic_3434_B1",
        &ball_b1,
        &gens.opp,
        &coin,
        true,
        m0,
        l0,
        alpha_h,
        m_reg,
        du,
        bath_steps,
    );
    let run_b2 = run_coupled_vaidya_bath(
        "Hayward-Vaidya + {3,4,3,4} B_2 (Gauss-phase)",
        "hyperbolic_3434_B2",
        &ball_b2,
        &gens.opp,
        &coin,
        true,
        m0,
        l0,
        alpha_h,
        m_reg,
        du,
        bath_steps,
    );
    let run_b3 = run_coupled_vaidya_bath(
        "Hayward-Vaidya + {3,4,3,4} B_3 (Gauss-phase)",
        "hyperbolic_3434_B3",
        &ball_b3,
        &gens.opp,
        &coin,
        true,
        m0,
        l0,
        alpha_h,
        m_reg,
        du,
        bath_steps,
    );
    let run_b3_refl = run_coupled_vaidya_bath(
        "Hayward-Vaidya + {3,4,3,4} B_3 (+1 reflecting)",
        "hyperbolic_3434_B3_reflecting",
        &ball_b3,
        &gens.opp,
        &coin,
        false,
        m0,
        l0,
        alpha_h,
        m_reg,
        du,
        bath_steps,
    );
    let run_static = run_coupled_vaidya_bath(
        "Static Non-Evaporating Control (dM/du = 0)",
        "static_control_B2",
        &ball_b2,
        &gens.opp,
        &coin,
        true,
        m0,
        l0,
        0.0,
        m_reg,
        du,
        bath_steps,
    );
    let run_box_refl = run_coupled_vaidya_bath(
        "Centered D_4 Finite Box (side=3, +1 reflecting)",
        "reflecting_box_D4_L3_centered",
        &box_ctrl,
        &gens.opp,
        &coin,
        false,
        m0,
        l0,
        alpha_h,
        m_reg,
        du,
        bath_steps,
    );
    let run_box_deph = run_coupled_vaidya_bath(
        "Centered D_4 Finite Box (side=3, Gauss-phase)",
        "dephased_box_D4_L3_centered",
        &box_ctrl,
        &gens.opp,
        &coin,
        true,
        m0,
        l0,
        alpha_h,
        m_reg,
        du,
        bath_steps,
    );
    let singular_ctrl = run_singular_schwarzschild_control(m0, l0);

    for r in [&run_b1, &run_b2, &run_b3, &run_b3_refl, &run_static, &run_box_refl, &run_box_deph] {
        assert!(r.max_norm_err < 1e-13, "{} norm err {:.3e}", r.label, r.max_norm_err);
        assert!(r.max_energy_conservation_err < 1e-10, "{} energy err {:.3e}", r.label, r.max_energy_conservation_err);
        assert_eq!(r.origin_interior_ports, 24, "{} must have 24/24 interior origin ports", r.label);
        assert!(r.beat1_origin_return_frac < 1e-15, "{} beat-1 origin return must be 0.0%", r.label);
    }

    println!("\n[Part B] Coupled Outgoing-Vaidya / Hayward + Unitary {{3,4,3,4}} Bath ({:.2}s):", t_b.elapsed().as_secs_f64());
    for r in [&run_b1, &run_b2, &run_b3, &run_b3_refl, &run_static, &run_box_refl, &run_box_deph] {
        println!(
            "  {:<52} | docks={:<4} | b1Ret={:.4} | normErr={:.2e} | E_err={:.2e} | ODE_drift={:.4} | M_end={:.4} | disapp={:?} | reabs={} | origRet={:.4} | outerE={:.4}",
            r.label, r.num_docks, r.beat1_origin_return_frac, r.max_norm_err, r.max_energy_conservation_err,
            r.max_ode_tracking_drift, r.final_m_dyn, r.horizon_disappearance_beat,
            r.echo_reabsorption_beats, r.mean_origin_return_frac, r.final_outer_shell_energy_frac
        );
    }

    // =============================================================================================
    // WRITE DETERMINISTIC JSON
    // =============================================================================================
    let elapsed_s = t0.elapsed().as_secs_f64();
    let mut js = String::with_capacity(128 * 1024);
    js.push_str("{\n");
    js.push_str("  \"schema_version\": \"hyperbolic_qldpc_scaling_and_vaidya_horizon_v1\",\n");
    js.push_str(&format!("  \"mode\": \"{mode}\",\n"));
    js.push_str(&format!("  \"wall_time_seconds\": {},\n", fmt_f64(elapsed_s)));

    // Part A JSON
    js.push_str("  \"part_a_qldpc\": {\n");
    js.push_str(&format!("    \"rounds\": {rounds},\n"));
    js.push_str(&format!("    \"trials_davis\": {trials_davis},\n"));
    js.push_str(&format!("    \"trials_nonab\": {trials_nonab},\n"));
    js.push_str(&format!("    \"trials_ra32\": {trials_ra32},\n"));
    js.push_str(&format!("    \"trials_ra64\": {trials_ra64},\n"));
    js.push_str(&format!("    \"trials_toric\": {trials_toric},\n"));
    js.push_str(&format!("    \"nonabelian_alpha_lower_ols\": {},\n", fmt_f64(na_alpha_lower_ols)));
    js.push_str(&format!("    \"nonabelian_alpha_upper_ols\": {},\n", fmt_f64(na_alpha_upper_ols)));
    js.push_str("    \"cover_tower\": [\n");
    for (idx, r) in tower.iter().enumerate() {
        js.push_str(&format!(
            "      {{\"name\": \"{}\", \"family\": \"{}\", \"deck_group\": \"{}\", \"is_non_abelian\": {}, \"cover_degree\": {}, \"involution_count\": {}, \"min_nontrivial_order\": {}, \"f_vector\": [{}, {}, {}, {}, {}], \"chi\": {}, \"chi_multiplicative_ok\": {}, \"z_chain_defects\": [{}, {}, {}], \"gf3_chain_defects\": [{}, {}, {}], \"betti_gf3\": [{}, {}, {}, {}, {}], \"poincare_duality_ok\": {}, \"n\": {}, \"k\": {}, \"rate\": {}, \"max_check_weight\": {}, \"hx_max_wt\": {}, \"hz_max_wt\": {}, \"mx_wt_range\": [{}, {}], \"mz_wt_range\": [{}, {}], \"mx_constraint_ratio\": {}, \"mz_constraint_ratio\": {}, \"dz_lower\": {}, \"dz_upper\": {}, \"dz_exact\": {}, \"dx_lower\": {}, \"dx_upper\": {}, \"dx_exact\": {}, \"alpha_lower\": {}, \"alpha_upper\": {}, \"elapsed_ms\": {}}}{}\n",
            r.name, r.family, r.deck_group, r.is_non_abelian, r.cover_degree,
            r.involution_count, r.min_nontrivial_order,
            r.f[0], r.f[1], r.f[2], r.f[3], r.f[4], r.chi, r.chi_multiplicative_ok,
            r.z_defects[0], r.z_defects[1], r.z_defects[2],
            r.gf3_defects[0], r.gf3_defects[1], r.gf3_defects[2],
            r.betti_gf3[0], r.betti_gf3[1], r.betti_gf3[2], r.betti_gf3[3], r.betti_gf3[4],
            r.poincare_duality_ok, r.n, r.k, fmt_f64(r.rate),
            r.max_check_weight, r.hx_max_wt, r.hz_max_wt,
            r.mx_wt_range[0], r.mx_wt_range[1],
            r.mz_wt_range[0], r.mz_wt_range[1],
            fmt_f64(r.mx_constraint_ratio), fmt_f64(r.mz_constraint_ratio),
            r.dz_lower, r.dz_upper, r.dz_exact,
            r.dx_lower, r.dx_upper, r.dx_exact,
            fmt_f64(r.alpha_lower), fmt_f64(r.alpha_upper),
            r.elapsed_ms,
            if idx + 1 < tower.len() { "," } else { "" }
        ));
    }
    js.push_str("    ],\n");

    js.push_str("    \"schedules\": {\n");
    js.push_str(&format!("      \"m_davis_z5\": {{\"hx_layers\": {}, \"hz_layers\": {}, \"collisions\": {}}},\n", cc_z5.sched_x.n_layers, cc_z5.sched_z.n_layers, cc_z5.sched_x.collisions + cc_z5.sched_z.collisions));
    js.push_str(&format!("      \"m_davis_z7\": {{\"hx_layers\": {}, \"hz_layers\": {}, \"collisions\": {}}},\n", cc_z7.sched_x.n_layers, cc_z7.sched_z.n_layers, cc_z7.sched_x.collisions + cc_z7.sched_z.collisions));
    js.push_str(&format!("      \"m_davis_z7_z3\": {{\"hx_layers\": {}, \"hz_layers\": {}, \"collisions\": {}}},\n", cc_73.sched_x.n_layers, cc_73.sched_z.n_layers, cc_73.sched_x.collisions + cc_73.sched_z.collisions));
    js.push_str(&format!("      \"m_ra_n32\": {{\"hx_layers\": {}, \"hz_layers\": {}, \"collisions\": {}}},\n", cc_ra32.sched_x.n_layers, cc_ra32.sched_z.n_layers, cc_ra32.sched_x.collisions + cc_ra32.sched_z.collisions));
    js.push_str(&format!("      \"m_ra_n64\": {{\"hx_layers\": {}, \"hz_layers\": {}, \"collisions\": {}}}\n", cc_ra64.sched_x.n_layers, cc_ra64.sched_z.n_layers, cc_ra64.sched_x.collisions + cc_ra64.sched_z.collisions));
    js.push_str("    },\n");

    let write_compact_vec = |js: &mut String, rows: &[CompactCircuitStats]| {
        js.push_str("[\n");
        for (idx, r) in rows.iter().enumerate() {
            js.push_str(&format!(
                "        {{\"name\": \"{}\", \"n\": {}, \"k\": {}, \"p\": {}, \"rounds\": {}, \"trials\": {}, \"fail_x\": {}, \"rate_x\": {}, \"ci_x\": [{}, {}], \"fail_z\": {}, \"rate_z\": {}, \"ci_z\": [{}, {}], \"fail_any\": {}, \"rate_any\": {}, \"ci_any\": [{}, {}], \"violated_mx_after_repair\": {}, \"violated_mz_after_repair\": {}, \"hook_events_x_to_data\": {}, \"hook_events_z_to_data\": {}}}{}\n",
                r.name, r.n, r.k, fmt_f64(r.p), r.rounds, r.trials,
                r.fail_x_sector, fmt_f64(r.rate_x), fmt_f64(r.ci_x[0]), fmt_f64(r.ci_x[1]),
                r.fail_z_sector, fmt_f64(r.rate_z), fmt_f64(r.ci_z[0]), fmt_f64(r.ci_z[1]),
                r.fail_any, fmt_f64(r.rate_any), fmt_f64(r.ci_any[0]), fmt_f64(r.ci_any[1]),
                r.violated_mx_after_repair, r.violated_mz_after_repair,
                r.hook_events_x_to_data, r.hook_events_z_to_data,
                if idx + 1 < rows.len() { "," } else { "" }
            ));
        }
        js.push_str("      ]");
    };

    js.push_str("    \"circuit_sweep\": {\n");
    js.push_str("      \"m_davis_z5\": ");
    write_compact_vec(&mut js, &stats_z5);
    js.push_str(",\n      \"m_davis_z7\": ");
    write_compact_vec(&mut js, &stats_z7);
    js.push_str(",\n      \"m_davis_z7_z3\": ");
    write_compact_vec(&mut js, &stats_73);
    js.push_str(",\n      \"m_ra_n32\": ");
    write_compact_vec(&mut js, &stats_ra32);
    js.push_str(",\n      \"m_ra_n64\": ");
    write_compact_vec(&mut js, &stats_ra64);
    js.push_str("\n    },\n");

    let write_2d_vec = |js: &mut String, rows: &[Toric2DCircuitStats]| {
        js.push_str("[\n");
        for (idx, r) in rows.iter().enumerate() {
            js.push_str(&format!(
                "        {{\"L\": {}, \"p\": {}, \"trials\": {}, \"rounds\": {}, \"fail_x\": {}, \"rate_x\": {}, \"ci_x\": [{}, {}], \"fail_z\": {}, \"rate_z\": {}, \"ci_z\": [{}, {}], \"fail_any\": {}, \"rate_any\": {}, \"ci_any\": [{}, {}]}}{}\n",
                r.l, fmt_f64(r.p), r.trials, r.rounds,
                r.fail_x_sector, fmt_f64(r.rate_x), fmt_f64(r.ci_x[0]), fmt_f64(r.ci_x[1]),
                r.fail_z_sector, fmt_f64(r.rate_z), fmt_f64(r.ci_z[0]), fmt_f64(r.ci_z[1]),
                r.fail_any, fmt_f64(r.rate_any), fmt_f64(r.ci_any[0]), fmt_f64(r.ci_any[1]),
                if idx + 1 < rows.len() { "," } else { "" }
            ));
        }
        js.push_str("      ]");
    };

    js.push_str("    \"toric_2d_control\": {\n");
    js.push_str("      \"L3\": ");
    write_2d_vec(&mut js, &toric_l3);
    js.push_str(",\n      \"L5\": ");
    write_2d_vec(&mut js, &toric_l5);
    js.push_str(",\n      \"L7\": ");
    write_2d_vec(&mut js, &toric_l7);
    js.push_str("\n    },\n");

    js.push_str("    \"finite_size_crossings\": {\n");
    js.push_str(&format!("      \"m_davis_z5_vs_z7_x\": {},\n", fmt_opt_cross(cross_z5_z7_x)));
    js.push_str(&format!("      \"m_davis_z5_vs_z7_z\": {},\n", fmt_opt_cross(cross_z5_z7_z)));
    js.push_str(&format!("      \"m_ra_n32_vs_n64_x\": {},\n", fmt_opt_cross(cross_ra32_ra64_x)));
    js.push_str(&format!("      \"m_ra_n32_vs_n64_z\": {},\n", fmt_opt_cross(cross_ra32_ra64_z)));
    js.push_str(&format!("      \"toric_2d_L3_vs_L5_x\": {},\n", fmt_opt_cross(cross_toric_35_x)));
    js.push_str(&format!("      \"toric_2d_L5_vs_L7_x\": {}\n", fmt_opt_cross(cross_toric_57_x)));
    js.push_str("    }\n");
    js.push_str("  },\n");

    // Part B JSON
    let write_bath_run = |js: &mut String, r: &CoupledVaidyaBathResult, include_samples: bool| {
        let sc_str: Vec<String> = r.shell_counts.iter().map(|x| x.to_string()).collect();
        js.push_str("{\n");
        js.push_str(&format!("        \"label\": \"{}\",\n", r.label));
        js.push_str(&format!("        \"bath_kind\": \"{}\",\n", r.bath_kind));
        js.push_str(&format!("        \"boundary_mode\": \"{}\",\n", r.boundary_mode));
        js.push_str(&format!("        \"num_docks\": {},\n", r.num_docks));
        js.push_str(&format!("        \"origin_interior_ports\": {},\n", r.origin_interior_ports));
        js.push_str(&format!("        \"shell_counts\": [{}],\n", sc_str.join(", ")));
        js.push_str(&format!("        \"outer_shell_site_fraction\": {},\n", fmt_f64(r.outer_shell_site_fraction)));
        js.push_str(&format!("        \"m0\": {}, \"l0\": {}, \"m_crit\": {}, \"alpha_h\": {}, \"m_reg\": {}, \"du\": {}, \"steps\": {},\n",
            fmt_f64(r.m0), fmt_f64(r.l0), fmt_f64(r.m_crit), fmt_f64(r.alpha_h), fmt_f64(r.m_reg), fmt_f64(r.du), r.steps));
        js.push_str(&format!("        \"max_norm_err\": {},\n", fmt_f64(r.max_norm_err)));
        js.push_str(&format!("        \"max_energy_conservation_err\": {},\n", fmt_f64(r.max_energy_conservation_err)));
        js.push_str(&format!("        \"max_ode_tracking_drift\": {},\n", fmt_f64(r.max_ode_tracking_drift)));
        js.push_str(&format!("        \"k_core_max\": {},\n", fmt_f64(r.k_core_max)));
        js.push_str(&format!("        \"supercritical_beats\": {},\n", r.supercritical_beats));
        js.push_str(&format!("        \"supercritical_three_horizon_ok\": {},\n", r.supercritical_three_horizon_ok));
        js.push_str(&format!("        \"subcritical_beats\": {},\n", r.subcritical_beats));
        js.push_str(&format!("        \"subcritical_zero_horizon_ok\": {},\n", r.subcritical_zero_horizon_ok));
        js.push_str(&format!("        \"horizon_disappearance_beat\": {},\n", fmt_opt_usize(r.horizon_disappearance_beat)));
        js.push_str(&format!("        \"monotonic_mass_decay\": {},\n", r.monotonic_mass_decay));
        js.push_str(&format!("        \"echo_reabsorption_beats\": {},\n", r.echo_reabsorption_beats));
        js.push_str(&format!("        \"max_echo_mass_kick\": {},\n", fmt_f64(r.max_echo_mass_kick)));
        js.push_str(&format!("        \"beat1_origin_return_frac\": {},\n", fmt_f64(r.beat1_origin_return_frac)));
        js.push_str(&format!("        \"mean_origin_return_frac\": {},\n", fmt_f64(r.mean_origin_return_frac)));
        js.push_str(&format!("        \"peak_origin_return_frac\": {},\n", fmt_f64(r.peak_origin_return_frac)));
        js.push_str(&format!("        \"final_outer_shell_energy_frac\": {},\n", fmt_f64(r.final_outer_shell_energy_frac)));
        js.push_str(&format!("        \"final_m_dyn\": {},\n", fmt_f64(r.final_m_dyn)));
        js.push_str(&format!("        \"final_e_bath\": {}", fmt_f64(r.final_e_bath)));
        if include_samples {
            js.push_str(",\n        \"samples\": [\n");
            for (si, s) in r.samples.iter().enumerate() {
                js.push_str(&format!(
                    "          {{\"beat\": {}, \"u\": {}, \"m_ode\": {}, \"m_dyn\": {}, \"e_bath\": {}, \"energy_err\": {}, \"norm_err\": {}, \"t_null_rad_outer\": {}, \"delta_m_dyn_du\": {}, \"t_null_dyn_outer\": {}, \"has_horizons\": {}, \"r_bounce\": {}, \"r_inner\": {}, \"r_outer\": {}, \"r_schwarzschild\": {}, \"k_core\": {}, \"origin_energy_frac\": {}, \"outer_shell_energy_frac\": {}}}{}\n",
                    s.beat, fmt_f64(s.u), fmt_f64(s.m_ode), fmt_f64(s.m_dyn), fmt_f64(s.e_bath),
                    fmt_f64(s.energy_err), fmt_f64(s.norm_err), fmt_f64(s.t_null_rad_outer),
                    fmt_f64(s.delta_m_dyn_du), fmt_f64(s.t_null_dyn_outer),
                    s.has_horizons, fmt_f64(s.r_bounce), fmt_opt_f64(s.r_inner), fmt_opt_f64(s.r_outer),
                    fmt_f64(s.r_schwarzschild), fmt_f64(s.k_core),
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

    js.push_str("  \"part_b_vaidya_bath\": {\n");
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
    write_bath_run(&mut js, &run_b3_refl, true);
    js.push_str(",\n      \"static_control\": ");
    write_bath_run(&mut js, &run_static, false);
    js.push_str(",\n      \"reflecting_box_control\": ");
    write_bath_run(&mut js, &run_box_refl, true);
    js.push_str(",\n      \"dephased_box_control\": ");
    write_bath_run(&mut js, &run_box_deph, true);
    js.push_str("\n    },\n");

    js.push_str("    \"singular_schwarzschild_control\": [\n");
    for (si, pt) in singular_ctrl.iter().enumerate() {
        js.push_str(&format!(
            "      {{\"r\": {}, \"k_schwarzschild\": {}, \"k_hayward\": {}, \"blowup_ratio\": {}}}{}\n",
            fmt_f64(pt.r), fmt_f64(pt.k_schwarzschild), fmt_f64(pt.k_hayward), fmt_f64(pt.blowup_ratio),
            if si + 1 < singular_ctrl.len() { "," } else { "" }
        ));
    }
    js.push_str("    ]\n");
    js.push_str("  },\n");

    js.push_str("  \"open_boundaries\": {\n");
    js.push_str("    \"asymptotic_nonabelian_power_law_distance_proved\": false,\n");
    js.push_str("    \"infinite_volume_asymptotic_circuit_threshold_proved\": false,\n");
    js.push_str("    \"dual_symmetric_ldpc_compact_hyperbolic_metachecks_proved\": false,\n");
    js.push_str("    \"bare_microscopic_u_gravitational_collapse_derived\": false\n");
    js.push_str("  }\n");
    js.push_str("}\n");

    let mut f = File::create(&out_path).expect("Unable to create JSON output");
    f.write_all(js.as_bytes()).expect("Unable to write JSON output");
    println!("\nWrote {} ({:.2}s total).", out_path.display(), elapsed_s);
}

#[cfg(test)]
mod tests {
    use super::covers::{
        build_davis_base, build_davis_cover, build_polytope_120,
        exhaustive_low_weight_gf3_distance, extract_davis_h1_basis_mod_p,
        find_dihedral_davis_cover, find_heisenberg_davis_cover, find_odd_metabelian_davis_cover,
        fp_pow_mul, group_order_diagnostics, heisenberg_mul, metabelian_mul,
        select_best_abelian_cover, semidirect_z2_mul,
    };
    use super::gf3_core::{to_gf3_sparse, transpose_sparse_z, BitPackedGF3Span};
    use super::vaidya_bath::{
        build_coxeter_ball, build_coxeter_generators, build_reflecting_finite_box,
        build_wf4_branching_coin, check_vaidya_einstein_and_kretschmann_numeric,
        hayward_crit_mass, hayward_kretschmann, hayward_lapse, run_coupled_vaidya_bath,
        solve_hayward_horizons,
    };

    #[test]
    fn test_higher_order_groups_involution_free_and_non_abelian() {
        for &(p, q, u) in &[(31usize, 3usize, 5usize), (37, 3, 10), (43, 3, 6), (31, 5, 2)] {
            let m = p * q;
            let (inv, min_ord) = group_order_diagnostics(m, &|a, b| metabelian_mul(p, q, u, a, b));
            assert_eq!(inv, 0, "Z_{p} |x|_{u} Z_{q} must be involution-free");
            assert_eq!(min_ord, q);
            assert_ne!(metabelian_mul(p, q, u, 1, p), metabelian_mul(p, q, u, p, 1));
        }
        let (inv125, min125) = group_order_diagnostics(125, &|a, b| heisenberg_mul(5, a, b));
        assert_eq!(inv125, 0);
        assert_eq!(min125, 5);
        assert_ne!(heisenberg_mul(5, 25, 5), heisenberg_mul(5, 5, 25));
    }

    #[test]
    fn test_orbit_reduced_distance_matches_full_search_exact() {
        let p120 = build_polytope_120();
        let base = build_davis_base(&p120);
        let b2 = extract_davis_h1_basis_mod_p(&base, 2);
        let b5 = extract_davis_h1_basis_mod_p(&base, 5);

        let (gi_s3, ginv_s3) = find_dihedral_davis_cover(&base, &b2, 3, 200, 0xD060).unwrap();
        let cx_s3 = build_davis_cover("S_3", "S_3", true, &p120, &base, 6, &|a, b| semidirect_z2_mul(3, 1, a, b), &gi_s3, &ginv_s3);
        let hx = to_gf3_sparse(&cx_s3.d2_rows_z);
        let hz = to_gf3_sparse(&cx_s3.d3_cols_z);
        let hx_cols = to_gf3_sparse(&transpose_sparse_z(cx_s3.f2, &cx_s3.d2_rows_z));
        let mut sp_hz = BitPackedGF3Span::new(cx_s3.f2, hz.len());
        for r in &hz { sp_hz.add_row(r); }
        let d_orb = exhaustive_low_weight_gf3_distance(cx_s3.f2, cx_s3.n_orbit_reps, &hx, &hx_cols, &mut sp_hz, 4);
        let d_full = exhaustive_low_weight_gf3_distance(cx_s3.f2, cx_s3.f2, &hx, &hx_cols, &mut sp_hz, 4);
        assert_eq!(d_orb, Some(2));
        assert_eq!(d_orb, d_full);

        let (gi5, ginv5, _) = select_best_abelian_cover(&b5, 5, 1, 0xD005);
        let cx_z5 = build_davis_cover("Z_5", "Z_5", false, &p120, &base, 5, &|a, b| fp_pow_mul(5, 1, a, b), &gi5, &ginv5);
        let hx5 = to_gf3_sparse(&cx_z5.d2_rows_z);
        let hz5 = to_gf3_sparse(&cx_z5.d3_cols_z);
        let hx5_cols = to_gf3_sparse(&transpose_sparse_z(cx_z5.f2, &cx_z5.d2_rows_z));
        let mut sp5 = BitPackedGF3Span::new(cx_z5.f2, hz5.len());
        for r in &hz5 { sp5.add_row(r); }
        let d5_orb = exhaustive_low_weight_gf3_distance(cx_z5.f2, cx_z5.n_orbit_reps, &hx5, &hx5_cols, &mut sp5, 6);
        let d5_full = exhaustive_low_weight_gf3_distance(cx_z5.f2, cx_z5.f2, &hx5, &hx5_cols, &mut sp5, 6);
        assert_eq!(d5_orb, Some(6));
        assert_eq!(d5_orb, d5_full);
    }

    #[test]
    fn test_heis_f5_and_z31_z3_covers_exist_with_zero_relator_defects() {
        let p120 = build_polytope_120();
        let base = build_davis_base(&p120);
        let b3 = extract_davis_h1_basis_mod_p(&base, 3);
        let b5 = extract_davis_h1_basis_mod_p(&base, 5);

        let (gi31, ginv31) = find_odd_metabelian_davis_cover(&base, &b3, 31, 3, 5, 120, 0xE313)
            .expect("Z_31 |x|_5 Z_3 cover must exist");
        let cx31 = build_davis_cover("Z_31|x|Z_3", "Z_31 |x|_5 Z_3", true, &p120, &base, 93, &|a, b| metabelian_mul(31, 3, 5, a, b), &gi31, &ginv31);
        assert_eq!(cx31.f2, 13_392);
        assert_eq!(cx31.involution_count, 0);

        let (gih5, ginvh5) = find_heisenberg_davis_cover(&base, &b5, 5, 0xBEEF_0005)
            .expect("Heis(F_5) cover must exist");
        let cxh5 = build_davis_cover("Heis(F_5)", "Heis(F_5)", true, &p120, &base, 125, &|a, b| heisenberg_mul(5, a, b), &gih5, &ginvh5);
        assert_eq!(cxh5.f2, 18_000);
        assert_eq!(cxh5.involution_count, 0);
    }

    #[test]
    fn test_hayward_vaidya_einstein_kretschmann_and_horizons() {
        let chk = check_vaidya_einstein_and_kretschmann_numeric(3.0, -0.05, 1.0, 2.5);
        assert!(chk.max_abs_einstein_err < 1e-6);
        assert!(chk.rel_kretschmann_err < 1e-6);

        let mc = hayward_crit_mass(1.0);
        let h_sup = solve_hayward_horizons(3.0, 1.0);
        assert!(h_sup.has_horizons && h_sup.three_horizon_admissible);
        assert!(hayward_lapse(3.0, 1.0, h_sup.r_inner.unwrap()).abs() < 1e-12);
        assert!(hayward_lapse(3.0, 1.0, h_sup.r_outer.unwrap()).abs() < 1e-12);

        let h_sub = solve_hayward_horizons(mc - 0.1, 1.0);
        assert!(!h_sub.has_horizons && h_sub.f_min > 0.0);

        assert!((hayward_kretschmann(3.0, 1.0, 0.0) - 24.0).abs() < 1e-12);
        for k in 0..200 {
            let r = (k as f64) * 0.05;
            let kv = hayward_kretschmann(3.0, 1.0, r);
            assert!(kv > 0.0 && kv <= 24.0 + 1e-12);
        }
    }

    #[test]
    fn test_coupled_bath_unitarity_energy_conservation_and_echo_contrast() {
        let gens = build_coxeter_generators();
        let (coin, err) = build_wf4_branching_coin(&gens.roots);
        assert!(err < 1e-14);
        let b2 = build_coxeter_ball(&gens, 2);
        let bx = build_reflecting_finite_box(&gens.roots, 3);
        assert_eq!(bx.num_docks, 41);
        assert_eq!(bx.origin_interior_ports, 24);
        let r_hyp_g = run_coupled_vaidya_bath("B2g", "B2g", &b2, &gens.opp, &coin, true, 3.0, 1.0, 0.45, 1.0, 0.8, 40);
        let r_hyp_r = run_coupled_vaidya_bath("B2r", "B2r", &b2, &gens.opp, &coin, false, 3.0, 1.0, 0.45, 1.0, 0.8, 40);
        let r_box_r = run_coupled_vaidya_bath("BoxR", "BoxR", &bx, &gens.opp, &coin, false, 3.0, 1.0, 0.45, 1.0, 0.8, 40);
        let r_box_g = run_coupled_vaidya_bath("BoxG", "BoxG", &bx, &gens.opp, &coin, true, 3.0, 1.0, 0.45, 1.0, 0.8, 40);
        for r in [&r_hyp_g, &r_hyp_r, &r_box_r, &r_box_g] {
            assert!(r.max_norm_err < 1e-13);
            assert!(r.max_energy_conservation_err < 1e-11);
            assert!(r.beat1_origin_return_frac < 1e-15);
            assert_eq!(r.supercritical_three_horizon_ok, r.supercritical_beats);
            assert_eq!(r.subcritical_zero_horizon_ok, r.subcritical_beats);
        }
        assert!(r_hyp_g.horizon_disappearance_beat.is_some());
        // Matched Gauss-phase boundary separates pure hyperbolic volume growth from finite Euclidean box
        assert!(r_box_g.mean_origin_return_frac > 5.0 * r_hyp_g.mean_origin_return_frac);
        // Under uniform +1 mirror reflection for t >> 2R, both finite cavities exhibit echo reabsorption & dynamical flux sign flips
        assert!(r_box_r.echo_reabsorption_beats >= 5);
        assert!(r_hyp_r.echo_reabsorption_beats >= 5);
        assert!(r_box_r.samples.iter().any(|s| s.delta_m_dyn_du > 0.0 && s.t_null_dyn_outer < 0.0));
        assert!(r_hyp_g.samples.iter().skip(1).all(|s| s.delta_m_dyn_du < 0.0 && s.t_null_dyn_outer > 0.0));
    }
}
