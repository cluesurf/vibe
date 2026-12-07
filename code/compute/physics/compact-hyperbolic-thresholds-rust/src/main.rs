mod covers;
mod d4_toric;
mod gf3_core;

use covers::{
    audit_compact_cover, build_davis_base, build_davis_cover, build_polytope_120,
    build_right_angled_120cell_manifold, eval_compact_hyperbolic_circuit_single_shot,
    extract_davis_h1_basis_mod_p, find_dihedral_davis_cover, find_heisenberg_davis_cover,
    find_odd_metabelian_davis_cover, find_right_angled_120cell_coloring, find_weight2_cycles,
    fp_pow_mul, heisenberg_mul, metabelian_mul, select_best_abelian_cover, semidirect_z2_mul,
    CompactCircuitCode, CompactCircuitStats, CoverAuditResult,
};
use d4_toric::{build_d4_chain_complex, eval_2d_toric_circuit_level, Toric2DCircuitStats};
use gf3_core::{fmt_f64, to_gf3_sparse, transpose_sparse_z, BitPackedGF3Span};
use std::env;
use std::fs::File;
use std::io::Write;
use std::path::PathBuf;
use std::time::Instant;

fn find_crossing(
    p_grid: &[f64],
    low_rates: &[f64],
    high_rates: &[f64],
) -> Option<(f64, f64, f64)> {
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
    // Require strict sign inversion diff_lo < 0 < diff_hi; never fabricate 0/0 tie midpoints.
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

fn main() {
    let t0 = Instant::now();
    let args: Vec<String> = env::args().collect();
    let mut out_path = PathBuf::from("results-full.json");
    let mut mode = "full".to_string();
    let mut trials_compact_override: Option<usize> = None;
    let mut trials_d4_override: Option<usize> = None;
    let mut i = 1;
    while i < args.len() {
        if (args[i] == "--output" || args[i] == "--out") && i + 1 < args.len() {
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
        } else if args[i] == "--trials-compact" && i + 1 < args.len() {
            trials_compact_override = Some(args[i + 1].parse().expect("Invalid --trials-compact"));
            i += 2;
        } else if args[i] == "--trials-d4" && i + 1 < args.len() {
            trials_d4_override = Some(args[i + 1].parse().expect("Invalid --trials-d4"));
            i += 2;
        } else {
            i += 1;
        }
    }
    let is_smoke = mode == "smoke";
    let trials_compact = trials_compact_override.unwrap_or(if is_smoke { 16 } else { 240 });
    let trials_d4 = trials_d4_override.unwrap_or(if is_smoke { 16 } else { 240 });

    println!("=== Compact 4D Hyperbolic qLDPC Distance Scaling & Circuit-Level Threshold Audit ===");

    // =========================================================================
    // AXIS 1: NON-ABELIAN CONGRUENCE COVER DISTANCE SCALING & SYSTOLIC TOWER
    // =========================================================================
    let t_a1 = Instant::now();
    let p120 = build_polytope_120();
    let davis_base = build_davis_base(&p120);

    let b_f2 = extract_davis_h1_basis_mod_p(&davis_base, 2);
    let b_f3 = extract_davis_h1_basis_mod_p(&davis_base, 3);
    let b_f5 = extract_davis_h1_basis_mod_p(&davis_base, 5);
    let b_f7 = extract_davis_h1_basis_mod_p(&davis_base, 7);
    let b_f13 = extract_davis_h1_basis_mod_p(&davis_base, 13);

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

    // 1. Negative control: M_Davis S_3 (m=6, non-abelian with 3 involutions -> d=2 collapse)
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
    tower.push(audit_compact_cover(&cx_s3, 5, 2, 16, &base_wt2_z, &base_wt2_x, 0xA060));

    // 2. Abelian cyclic odd-prime tower: Z_5 (m=5), Z_7 (m=7), Z_13 (m=13)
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
    tower.push(audit_compact_cover(&cx_z5, 6, 4, 24, &base_wt2_z, &base_wt2_x, 0xA005));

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
    tower.push(audit_compact_cover(&cx_z7, 6, 4, 28, &base_wt2_z, &base_wt2_x, 0xA007));

    let (gi13, ginv13, _) = select_best_abelian_cover(&b_f13, 13, 1, 0xD013);
    let cx_z13 = build_davis_cover(
        "M_Davis Z_13",
        "Z_13",
        false,
        &p120,
        &davis_base,
        13,
        &|a, b| fp_pow_mul(13, 1, a, b),
        &gi13,
        &ginv13,
    );
    tower.push(audit_compact_cover(&cx_z13, 5, 3, 24, &base_wt2_z, &base_wt2_x, 0xA013));

    // 3. Odd-order involution-free NON-ABELIAN Heisenberg cover Heis(F_3) (m=27, n=3,888, 0 involutions!)
    if let Some((gi_h3, ginv_h3)) = find_heisenberg_davis_cover(&davis_base, &b_f3, 3, 0xBEEF_0003) {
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
        tower.push(audit_compact_cover(&cx_h3, 4, 2, 20, &base_wt2_z, &base_wt2_x, 0xA027));
    }

    // 4. Odd-order involution-free NON-ABELIAN metabelian semidirect covers Z_p |x|_u Z_3 (0 involutions!)
    // Try Z_7 |x|_2 Z_3 (order 21), Z_13 |x|_3 Z_3 (order 39), Z_19 |x|_7 Z_3 (order 57), Z_11 |x|_3 Z_5 (order 55)
    let metabelian_specs: [(&str, &str, usize, usize, usize, u64); 4] = [
        ("M_Davis Z_7|x|Z_3", "Z_7 |x|_2 Z_3", 7, 3, 2, 0xE703),
        ("M_Davis Z_13|x|Z_3", "Z_13 |x|_3 Z_3", 13, 3, 3, 0xE133),
        ("M_Davis Z_19|x|Z_3", "Z_19 |x|_7 Z_3", 19, 3, 7, 0xE193),
        ("M_Davis Z_11|x|Z_5", "Z_11 |x|_3 Z_5", 11, 5, 3, 0xE115),
    ];
    for (label, gname, p, q, u, seed) in metabelian_specs {
        let basis_q = if q == 3 { &b_f3 } else { &b_f5 };
        if let Some((gi_mb, ginv_mb)) =
            find_odd_metabelian_davis_cover(&davis_base, basis_q, p, q, u, 300, seed)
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
            tower.push(audit_compact_cover(&cx_mb, 4, 2, 16, &base_wt2_z, &base_wt2_x, seed ^ 0x5555));
        }
    }

    // 5. Right-Angled 120-Cell {5,3,3,4} torsion-free covers (N = 32, n = 5,760 and N = 64, n = 11,520)
    let ra_color5 = find_right_angled_120cell_coloring(&p120, 5)
        .expect("Must find odd-weight F_2^5 coloring");
    let cx_ra32 = build_right_angled_120cell_manifold("M_RA {5,3,3,4} (N=32)", &p120, 5, &ra_color5);
    tower.push(audit_compact_cover(&cx_ra32, 4, 4, 20, &[], &[], 0xA532));

    let ra_color6 = find_right_angled_120cell_coloring(&p120, 6)
        .expect("Must find odd-weight F_2^6 coloring");
    let cx_ra64 = build_right_angled_120cell_manifold("M_RA {5,3,3,4} (N=64)", &p120, 6, &ra_color6);
    tower.push(audit_compact_cover(&cx_ra64, 4, 0, 16, &[], &[], 0xA564));

    println!("\n[1] Systolic Cover Tower ({:.2}s):", t_a1.elapsed().as_secs_f64());
    for r in &tower {
        let dz_s = if r.dz_exact { format!("{}", r.dz_lower) } else { format!("[{},{}]", r.dz_lower, r.dz_upper) };
        let dx_s = if r.dx_exact { format!("{}", r.dx_lower) } else { format!("[{},{}]", r.dx_lower, r.dx_upper) };
        println!(
            "  {:<32} | G={:<20} | nonAb={:<5} | inv={:<2} | minOrd={:<2} | n={:<5} | k={:<4} | R={:5.2}% | maxW={:<2} | dZ={:<9} | dX={:<9} | M_X_r={:5.2}% | {}ms",
            r.name, r.deck_group, r.is_non_abelian, r.involution_count, r.min_nontrivial_order,
            r.n, r.k, 100.0 * r.rate, r.max_check_weight, dz_s, dx_s, 100.0 * r.mx_constraint_ratio, r.elapsed_ms
        );
    }

    // =========================================================================
    // AXIS 2: FINITE-SIZE 80-PAULI SUM_3 CIRCUIT-LEVEL THRESHOLD CROSSING AUDIT
    // =========================================================================
    let t_a2 = Instant::now();
    let cc_z5 = CompactCircuitCode::from_complex(&cx_z5);
    let cc_z7 = CompactCircuitCode::from_complex(&cx_z7);
    let cc_z13 = CompactCircuitCode::from_complex(&cx_z13);
    let cc_ra32 = CompactCircuitCode::from_complex(&cx_ra32);

    let cx_d4_l2 = build_d4_chain_complex(2);
    let cx_d4_l3 = build_d4_chain_complex(3);
    let d4_audit_l2 = audit_compact_cover(&cx_d4_l2, 4, 0, 12, &[], &[], 0xD402);
    let d4_audit_l3 = audit_compact_cover(&cx_d4_l3, 4, 0, 12, &[], &[], 0xD403);
    let cc_d4_l2 = CompactCircuitCode::from_complex(&cx_d4_l2);
    let cc_d4_l3 = CompactCircuitCode::from_complex(&cx_d4_l3);

    let p_grid_compact: [f64; 8] = [0.0, 0.0002, 0.0005, 0.0008, 0.0012, 0.0016, 0.0020, 0.0022];
    let p_grid_d4: [f64; 8] = [0.0, 0.0010, 0.0014, 0.0018, 0.0024, 0.0040, 0.0055, 0.0070];
    let rounds = 5usize;
    let trials_z13 = if is_smoke { 12 } else { (trials_compact * 2 / 3).max(160) };
    let trials_ra32 = if is_smoke { 10 } else { (trials_compact / 2).max(120) };
    let trials_toric = if is_smoke { 32 } else { 1000 };

    let mut stats_z5 = Vec::new();
    let mut stats_z7 = Vec::new();
    let mut stats_z13 = Vec::new();
    let mut stats_ra32 = Vec::new();
    let mut toric_l3 = Vec::new();
    let mut toric_l5 = Vec::new();
    let mut toric_l7 = Vec::new();

    println!("\n[2a] Compact Hyperbolic & 2D Toric Control 80-Pauli SUM_3 Circuit Sweep (R={rounds}):");
    println!("  p_circ | M_Davis Z5 (X/Z) | M_Davis Z7 (X/Z) | M_Davis Z13 (X/Z)| M_RA N32 (X/Z)   | 2D Toric X (L=3/5/7)");
    for (pi, &p) in p_grid_compact.iter().enumerate() {
        let s5 = eval_compact_hyperbolic_circuit_single_shot(&cc_z5, p, rounds, trials_compact, 0xC105_0001 + (pi as u64) * 1009);
        let s7 = eval_compact_hyperbolic_circuit_single_shot(&cc_z7, p, rounds, trials_compact, 0xC107_0001 + (pi as u64) * 1009);
        let s13 = eval_compact_hyperbolic_circuit_single_shot(&cc_z13, p, rounds, trials_z13, 0xC113_0001 + (pi as u64) * 1009);
        let sra = eval_compact_hyperbolic_circuit_single_shot(&cc_ra32, p, rounds, trials_ra32, 0xC132_0001 + (pi as u64) * 1009);

        for s in [&s5, &s7, &s13, &sra] {
            assert_eq!(s.violated_mx_after_repair, 0);
            assert_eq!(s.violated_mz_after_repair, 0);
            if p == 0.0 {
                assert_eq!(s.fail_any, 0);
            }
        }

        let t3 = eval_2d_toric_circuit_level(3, p, rounds, trials_toric, 0x2D03_0001 + (pi as u64) * 997);
        let t5 = eval_2d_toric_circuit_level(5, p, rounds, trials_toric, 0x2D05_0001 + (pi as u64) * 997);
        let t7 = eval_2d_toric_circuit_level(7, p, rounds, trials_toric, 0x2D07_0001 + (pi as u64) * 997);
        if p == 0.0 {
            assert_eq!(t3.fail_any, 0);
            assert_eq!(t5.fail_any, 0);
            assert_eq!(t7.fail_any, 0);
        }

        println!(
            "  {:.4} | {:5.1}% / {:5.1}%  | {:5.1}% / {:5.1}%  | {:5.1}% / {:5.1}%  | {:5.1}% / {:5.1}%  | {:4.1}% / {:4.1}% / {:4.1}%",
            p,
            100.0 * s5.rate_x, 100.0 * s5.rate_z,
            100.0 * s7.rate_x, 100.0 * s7.rate_z,
            100.0 * s13.rate_x, 100.0 * s13.rate_z,
            100.0 * sra.rate_x, 100.0 * sra.rate_z,
            100.0 * t3.rate_x, 100.0 * t5.rate_x, 100.0 * t7.rate_x,
        );
        stats_z5.push(s5);
        stats_z7.push(s7);
        stats_z13.push(s13);
        stats_ra32.push(sra);
        toric_l3.push(t3);
        toric_l5.push(t5);
        toric_l7.push(t7);
    }

    let mut stats_d4_l2 = Vec::new();
    let mut stats_d4_l3 = Vec::new();
    println!("\n[2b] Matched 4D D_4 {{3,3,4,3}} (L=2, 3) Unified Single-Shot Circuit Sweep (R={rounds}):");
    println!("  p_circ | D4 L=2 (X / Z)   | D4 L=3 (X / Z)");
    for (pi, &p) in p_grid_d4.iter().enumerate() {
        let sd2 = eval_compact_hyperbolic_circuit_single_shot(&cc_d4_l2, p, rounds, trials_d4, 0xD402_0001 + (pi as u64) * 1009);
        let sd3 = eval_compact_hyperbolic_circuit_single_shot(&cc_d4_l3, p, rounds, trials_d4, 0xD403_0001 + (pi as u64) * 1009);
        assert_eq!(sd2.violated_mx_after_repair, 0);
        assert_eq!(sd2.violated_mz_after_repair, 0);
        assert_eq!(sd3.violated_mx_after_repair, 0);
        assert_eq!(sd3.violated_mz_after_repair, 0);
        if p == 0.0 {
            assert_eq!(sd2.fail_any, 0);
            assert_eq!(sd3.fail_any, 0);
        }
        println!(
            "  {:.4} | {:5.1}% / {:5.1}%  | {:5.1}% / {:5.1}%",
            p,
            100.0 * sd2.rate_x, 100.0 * sd2.rate_z,
            100.0 * sd3.rate_x, 100.0 * sd3.rate_z,
        );
        stats_d4_l2.push(sd2);
        stats_d4_l3.push(sd3);
    }

    let cx_rates_x = |v: &[CompactCircuitStats]| -> Vec<f64> { v.iter().map(|r| r.rate_x).collect() };
    let cx_rates_z = |v: &[CompactCircuitStats]| -> Vec<f64> { v.iter().map(|r| r.rate_z).collect() };
    let t_rates_x = |v: &[Toric2DCircuitStats]| -> Vec<f64> { v.iter().map(|r| r.rate_x).collect() };

    let cross_z5_z7_x = find_crossing(&p_grid_compact, &cx_rates_x(&stats_z5), &cx_rates_x(&stats_z7));
    let cross_z5_z7_z = find_crossing(&p_grid_compact, &cx_rates_z(&stats_z5), &cx_rates_z(&stats_z7));
    let cross_z7_z13_x = find_crossing(&p_grid_compact, &cx_rates_x(&stats_z7), &cx_rates_x(&stats_z13));
    let cross_z7_z13_z = find_crossing(&p_grid_compact, &cx_rates_z(&stats_z7), &cx_rates_z(&stats_z13));
    let cross_d4_23_x = find_crossing(&p_grid_d4, &cx_rates_x(&stats_d4_l2), &cx_rates_x(&stats_d4_l3));
    let cross_d4_23_z = find_crossing(&p_grid_d4, &cx_rates_z(&stats_d4_l2), &cx_rates_z(&stats_d4_l3));
    let cross_toric_35_x = find_crossing(&p_grid_compact, &t_rates_x(&toric_l3), &t_rates_x(&toric_l5));
    let cross_toric_57_x = find_crossing(&p_grid_compact, &t_rates_x(&toric_l5), &t_rates_x(&toric_l7));

    println!("\n  Crossings ({:.2}s):", t_a2.elapsed().as_secs_f64());
    println!("    M_Davis Z5 vs Z7   : X={:?}, Z={:?}", cross_z5_z7_x, cross_z5_z7_z);
    println!("    M_Davis Z7 vs Z13  : X={:?}, Z={:?}", cross_z7_z13_x, cross_z7_z13_z);
    println!("    4D D4 L=2 vs L=3   : X={:?}, Z={:?}", cross_d4_23_x, cross_d4_23_z);
    println!("    2D Toric (neg ctrl): L3v5 X={:?}, L5v7 X={:?}", cross_toric_35_x, cross_toric_57_x);

    // =========================================================================
    // WRITE DETERMINISTIC results-full.json
    // =========================================================================
    let elapsed_s = t0.elapsed().as_secs_f64();
    let mut js = String::with_capacity(96 * 1024);
    js.push_str("{\n");
    js.push_str("  \"schema_version\": \"compact_hyperbolic_distance_thresholds_v1\",\n");
    js.push_str(&format!("  \"wall_time_seconds\": {},\n", fmt_f64(elapsed_s)));
    js.push_str(&format!("  \"rounds\": {rounds},\n"));
    js.push_str(&format!("  \"trials_compact\": {trials_compact},\n"));
    js.push_str(&format!("  \"trials_z13\": {trials_z13},\n"));
    js.push_str(&format!("  \"trials_ra32\": {trials_ra32},\n"));
    js.push_str(&format!("  \"trials_d4\": {trials_d4},\n"));

    let write_audit = |js: &mut String, r: &CoverAuditResult, comma: bool| {
        js.push_str(&format!(
            "    {{\"name\": \"{}\", \"family\": \"{}\", \"deck_group\": \"{}\", \"is_non_abelian\": {}, \"cover_degree\": {}, \"involution_count\": {}, \"min_nontrivial_order\": {}, \"f_vector\": [{}, {}, {}, {}, {}], \"chi\": {}, \"z_chain_defects\": [{}, {}, {}], \"gf3_chain_defects\": [{}, {}, {}], \"betti_gf3\": [{}, {}, {}, {}, {}], \"poincare_duality_ok\": {}, \"n\": {}, \"k\": {}, \"rate\": {}, \"max_check_weight\": {}, \"hx_max_wt\": {}, \"hz_max_wt\": {}, \"mx_wt_range\": [{}, {}], \"mz_wt_range\": [{}, {}], \"mx_constraint_ratio\": {}, \"mz_constraint_ratio\": {}, \"dz_lower\": {}, \"dz_upper\": {}, \"dz_exact\": {}, \"dx_lower\": {}, \"dx_upper\": {}, \"dx_exact\": {}, \"elapsed_ms\": {}}}{}\n",
            r.name, r.family, r.deck_group, r.is_non_abelian, r.cover_degree,
            r.involution_count, r.min_nontrivial_order,
            r.f[0], r.f[1], r.f[2], r.f[3], r.f[4], r.chi,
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
            r.elapsed_ms,
            if comma { "," } else { "" }
        ));
    };

    js.push_str("  \"systolic_cover_tower\": [\n");
    for (idx, r) in tower.iter().enumerate() {
        write_audit(&mut js, r, idx + 1 < tower.len());
    }
    js.push_str("  ],\n");

    js.push_str("  \"d4_control_audits\": [\n");
    write_audit(&mut js, &d4_audit_l2, true);
    write_audit(&mut js, &d4_audit_l3, false);
    js.push_str("  ],\n");

    js.push_str("  \"schedules\": {\n");
    js.push_str(&format!("    \"m_davis_z5\": {{\"hx_layers\": {}, \"hz_layers\": {}, \"collisions\": {}}},\n", cc_z5.sched_x.n_layers, cc_z5.sched_z.n_layers, cc_z5.sched_x.collisions + cc_z5.sched_z.collisions));
    js.push_str(&format!("    \"m_davis_z7\": {{\"hx_layers\": {}, \"hz_layers\": {}, \"collisions\": {}}},\n", cc_z7.sched_x.n_layers, cc_z7.sched_z.n_layers, cc_z7.sched_x.collisions + cc_z7.sched_z.collisions));
    js.push_str(&format!("    \"m_davis_z13\": {{\"hx_layers\": {}, \"hz_layers\": {}, \"collisions\": {}}},\n", cc_z13.sched_x.n_layers, cc_z13.sched_z.n_layers, cc_z13.sched_x.collisions + cc_z13.sched_z.collisions));
    js.push_str(&format!("    \"m_ra_n32\": {{\"hx_layers\": {}, \"hz_layers\": {}, \"collisions\": {}}},\n", cc_ra32.sched_x.n_layers, cc_ra32.sched_z.n_layers, cc_ra32.sched_x.collisions + cc_ra32.sched_z.collisions));
    js.push_str(&format!("    \"d4_l2\": {{\"hx_layers\": {}, \"hz_layers\": {}, \"collisions\": {}}},\n", cc_d4_l2.sched_x.n_layers, cc_d4_l2.sched_z.n_layers, cc_d4_l2.sched_x.collisions + cc_d4_l2.sched_z.collisions));
    js.push_str(&format!("    \"d4_l3\": {{\"hx_layers\": {}, \"hz_layers\": {}, \"collisions\": {}}}\n", cc_d4_l3.sched_x.n_layers, cc_d4_l3.sched_z.n_layers, cc_d4_l3.sched_x.collisions + cc_d4_l3.sched_z.collisions));
    js.push_str("  },\n");

    let write_compact_vec = |js: &mut String, rows: &[CompactCircuitStats]| {
        js.push_str("[\n");
        for (idx, r) in rows.iter().enumerate() {
            js.push_str(&format!(
                "      {{\"name\": \"{}\", \"n\": {}, \"k\": {}, \"p\": {}, \"rounds\": {}, \"trials\": {}, \"fail_x\": {}, \"rate_x\": {}, \"ci_x\": [{}, {}], \"fail_z\": {}, \"rate_z\": {}, \"ci_z\": [{}, {}], \"fail_any\": {}, \"rate_any\": {}, \"ci_any\": [{}, {}], \"violated_mx_after_repair\": {}, \"violated_mz_after_repair\": {}, \"hook_events_x_to_data\": {}, \"hook_events_z_to_data\": {}}}{}\n",
                r.name, r.n, r.k, fmt_f64(r.p), r.rounds, r.trials,
                r.fail_x_sector, fmt_f64(r.rate_x), fmt_f64(r.ci_x[0]), fmt_f64(r.ci_x[1]),
                r.fail_z_sector, fmt_f64(r.rate_z), fmt_f64(r.ci_z[0]), fmt_f64(r.ci_z[1]),
                r.fail_any, fmt_f64(r.rate_any), fmt_f64(r.ci_any[0]), fmt_f64(r.ci_any[1]),
                r.violated_mx_after_repair, r.violated_mz_after_repair,
                r.hook_events_x_to_data, r.hook_events_z_to_data,
                if idx + 1 < rows.len() { "," } else { "" }
            ));
        }
        js.push_str("    ]");
    };

    js.push_str("  \"compact_circuit_sweep\": {\n");
    js.push_str("    \"m_davis_z5\": ");
    write_compact_vec(&mut js, &stats_z5);
    js.push_str(",\n    \"m_davis_z7\": ");
    write_compact_vec(&mut js, &stats_z7);
    js.push_str(",\n    \"m_davis_z13\": ");
    write_compact_vec(&mut js, &stats_z13);
    js.push_str(",\n    \"m_ra_n32\": ");
    write_compact_vec(&mut js, &stats_ra32);
    js.push_str("\n  },\n");

    js.push_str("  \"d4_circuit_sweep\": {\n");
    js.push_str("    \"L2\": ");
    write_compact_vec(&mut js, &stats_d4_l2);
    js.push_str(",\n    \"L3\": ");
    write_compact_vec(&mut js, &stats_d4_l3);
    js.push_str("\n  },\n");

    let write_2d_vec = |js: &mut String, rows: &[Toric2DCircuitStats]| {
        js.push_str("[\n");
        for (idx, r) in rows.iter().enumerate() {
            js.push_str(&format!(
                "      {{\"L\": {}, \"p\": {}, \"trials\": {}, \"rounds\": {}, \"fail_x\": {}, \"rate_x\": {}, \"ci_x\": [{}, {}], \"fail_z\": {}, \"rate_z\": {}, \"ci_z\": [{}, {}], \"fail_any\": {}, \"rate_any\": {}, \"ci_any\": [{}, {}]}}{}\n",
                r.l, fmt_f64(r.p), r.trials, r.rounds,
                r.fail_x_sector, fmt_f64(r.rate_x), fmt_f64(r.ci_x[0]), fmt_f64(r.ci_x[1]),
                r.fail_z_sector, fmt_f64(r.rate_z), fmt_f64(r.ci_z[0]), fmt_f64(r.ci_z[1]),
                r.fail_any, fmt_f64(r.rate_any), fmt_f64(r.ci_any[0]), fmt_f64(r.ci_any[1]),
                if idx + 1 < rows.len() { "," } else { "" }
            ));
        }
        js.push_str("    ]");
    };

    js.push_str("  \"toric_2d_control\": {\n");
    js.push_str("    \"L3\": ");
    write_2d_vec(&mut js, &toric_l3);
    js.push_str(",\n    \"L5\": ");
    write_2d_vec(&mut js, &toric_l5);
    js.push_str(",\n    \"L7\": ");
    write_2d_vec(&mut js, &toric_l7);
    js.push_str("\n  },\n");

    js.push_str("  \"finite_size_crossings\": {\n");
    js.push_str(&format!("    \"m_davis_z5_vs_z7_x\": {},\n", fmt_opt_cross(cross_z5_z7_x)));
    js.push_str(&format!("    \"m_davis_z5_vs_z7_z\": {},\n", fmt_opt_cross(cross_z5_z7_z)));
    js.push_str(&format!("    \"m_davis_z7_vs_z13_x\": {},\n", fmt_opt_cross(cross_z7_z13_x)));
    js.push_str(&format!("    \"m_davis_z7_vs_z13_z\": {},\n", fmt_opt_cross(cross_z7_z13_z)));
    js.push_str(&format!("    \"d4_L2_vs_L3_x\": {},\n", fmt_opt_cross(cross_d4_23_x)));
    js.push_str(&format!("    \"d4_L2_vs_L3_z\": {},\n", fmt_opt_cross(cross_d4_23_z)));
    js.push_str(&format!("    \"toric_2d_L3_vs_L5_x\": {},\n", fmt_opt_cross(cross_toric_35_x)));
    js.push_str(&format!("    \"toric_2d_L5_vs_L7_x\": {}\n", fmt_opt_cross(cross_toric_57_x)));
    js.push_str("  },\n");

    js.push_str("  \"open_boundaries\": {\n");
    js.push_str("    \"infinite_volume_asymptotic_threshold_proved\": false,\n");
    js.push_str("    \"nonabelian_power_law_distance_theorem_proved\": false,\n");
    js.push_str("    \"dual_symmetric_ldpc_compact_hyperbolic_metachecks_proved\": false\n");
    js.push_str("  }\n");
    js.push_str("}\n");

    let mut f = File::create(&out_path).expect("Unable to create results-full.json");
    f.write_all(js.as_bytes()).expect("Unable to write results-full.json");
    println!("\nWrote {} ({:.2}s total).", out_path.display(), elapsed_s);
}

#[cfg(test)]
mod tests {
    use super::covers::{
        audit_compact_cover, build_davis_base, build_davis_cover, build_polytope_120,
        eval_compact_hyperbolic_circuit_single_shot, extract_davis_h1_basis_mod_p,
        find_dihedral_davis_cover, find_heisenberg_davis_cover, find_odd_metabelian_davis_cover,
        fp_pow_mul, group_order_diagnostics, heisenberg_mul, metabelian_mul,
        select_best_abelian_cover, semidirect_z2_mul, CompactCircuitCode,
    };
    use super::d4_toric::{
        build_d4_chain_complex, compute_toric_2d_syndrome, eval_2d_toric_circuit_level,
        pair_defects_2d, toric_2d_schedules,
    };
    use super::find_crossing;
    use super::gf3_core::{decode_gf3_serial_bp_osd2, wilson_ci95, DetRng, SerialBpWorkspace};
    use std::collections::HashSet;

    #[test]
    fn test_odd_order_group_laws_and_involution_freeness() {
        // Z_7 |x|_2 Z_3 (order 21): associative, non-abelian, 0 involutions
        let (inv21, min21) = group_order_diagnostics(21, &|a, b| metabelian_mul(7, 3, 2, a, b));
        assert_eq!(inv21, 0);
        assert_eq!(min21, 3);
        assert_ne!(metabelian_mul(7, 3, 2, 1, 7), metabelian_mul(7, 3, 2, 7, 1));

        // Heis(F_3) (order 27): associative, non-abelian, 0 involutions, every nontrivial order 3
        let (inv27, min27) = group_order_diagnostics(27, &|a, b| heisenberg_mul(3, a, b));
        assert_eq!(inv27, 0);
        assert_eq!(min27, 3);
        // (1,0,0) = 9, (0,1,0) = 3: [9, 3] != 0
        assert_ne!(heisenberg_mul(3, 9, 3), heisenberg_mul(3, 3, 9));

        // S_3 = Z_3 |x| Z_2 (order 6): exactly 3 involutions (negative control!)
        let (inv6, min6) = group_order_diagnostics(6, &|a, b| semidirect_z2_mul(3, 1, a, b));
        assert_eq!(inv6, 3);
        assert_eq!(min6, 2);
    }

    #[test]
    fn test_heisenberg_f3_cover_and_s3_involution_collapse_contrast() {
        let p120 = build_polytope_120();
        let base = build_davis_base(&p120);
        let b2 = extract_davis_h1_basis_mod_p(&base, 2);
        let b3 = extract_davis_h1_basis_mod_p(&base, 3);

        // S_3 negative control collapses to exact d = 2
        let (gi_s3, ginv_s3) = find_dihedral_davis_cover(&base, &b2, 3, 200, 0xD060)
            .expect("S_3 cover must exist");
        let cx_s3 = build_davis_cover(
            "S_3",
            "S_3",
            true,
            &p120,
            &base,
            6,
            &|a, b| semidirect_z2_mul(3, 1, a, b),
            &gi_s3,
            &ginv_s3,
        );
        let a_s3 = audit_compact_cover(&cx_s3, 3, 0, 4, &[], &[], 0x1001);
        assert_eq!(a_s3.involution_count, 3);
        assert_eq!(a_s3.dz_lower, 2);
        assert!(a_s3.dz_exact);

        // Heis(F_3) odd-order non-abelian cover avoids involutions and lifts d >= 5
        let (gi_h3, ginv_h3) = find_heisenberg_davis_cover(&base, &b3, 3, 0xBEEF_0003)
            .expect("Heis(F_3) cover must exist");
        let cx_h3 = build_davis_cover(
            "Heis(F_3)",
            "Heis(F_3)",
            true,
            &p120,
            &base,
            27,
            &|a, b| heisenberg_mul(3, a, b),
            &gi_h3,
            &ginv_h3,
        );
        let a_h3 = audit_compact_cover(&cx_h3, 3, 0, 4, &[], &[], 0x1002);
        assert_eq!(a_h3.involution_count, 0);
        assert_eq!(a_h3.min_nontrivial_order, 3);
        assert_eq!(a_h3.z_defects, [0, 0, 0]);
        assert_eq!(a_h3.gf3_defects, [0, 0, 0]);
        assert!(a_h3.poincare_duality_ok);
        assert!(a_h3.dz_lower >= 4);
    }

    #[test]
    fn test_odd_metabelian_search_validity_if_present() {
        let p120 = build_polytope_120();
        let base = build_davis_base(&p120);
        let b3 = extract_davis_h1_basis_mod_p(&base, 3);
        if let Some((gi, ginv)) = find_odd_metabelian_davis_cover(&base, &b3, 7, 3, 2, 100, 0xE703) {
            let cx = build_davis_cover(
                "Z_7|x|Z_3",
                "Z_7 |x|_2 Z_3",
                true,
                &p120,
                &base,
                21,
                &|a, b| metabelian_mul(7, 3, 2, a, b),
                &gi,
                &ginv,
            );
            assert_eq!(cx.involution_count, 0);
            assert_eq!(cx.f2, 3024);
        }
    }

    #[test]
    fn test_d4_chain_complex_homology_and_zero_noise_circuit() {
        let cx = build_d4_chain_complex(2);
        let aud = audit_compact_cover(&cx, 3, 0, 4, &[], &[], 0xD402);
        assert_eq!(aud.z_defects, [0, 0, 0]);
        assert_eq!(aud.gf3_defects, [0, 0, 0]);
        assert_eq!(aud.betti_gf3, [1, 4, 6, 4, 1]);
        assert_eq!(aud.hx_max_wt, 8);
        assert_eq!(aud.hz_max_wt, 4);
        let cc = CompactCircuitCode::from_complex(&cx);
        assert_eq!(cc.sched_x.collisions, 0);
        assert_eq!(cc.sched_z.collisions, 0);
        let z0 = eval_compact_hyperbolic_circuit_single_shot(&cc, 0.0, 5, 8, 77);
        assert_eq!(z0.fail_any, 0);
        assert_eq!(z0.violated_mx_after_repair, 0);
        assert_eq!(z0.violated_mz_after_repair, 0);
    }

    #[test]
    fn test_compact_z5_bposd2_and_zero_noise_circuit() {
        let p120 = build_polytope_120();
        let base = build_davis_base(&p120);
        let b5 = extract_davis_h1_basis_mod_p(&base, 5);
        let (gi5, ginv5, _) = select_best_abelian_cover(&b5, 5, 1, 0xD005);
        let cx5 = build_davis_cover(
            "M_Davis Z_5",
            "Z_5",
            false,
            &p120,
            &base,
            5,
            &|a, b| fp_pow_mul(5, 1, a, b),
            &gi5,
            &ginv5,
        );
        let cc5 = CompactCircuitCode::from_complex(&cx5);
        assert_eq!(cc5.sched_x.collisions, 0);
        assert_eq!(cc5.sched_z.collisions, 0);
        let mut ws = SerialBpWorkspace::new(&cc5.hx);
        let mut e = vec![0u8; cc5.n];
        e[5] = 1;
        e[41] = 2;
        let mut syn = vec![0u8; cc5.hx.n_checks];
        cc5.hx.apply(&e, &mut syn);
        let mut e_hat = vec![0u8; cc5.n];
        assert!(decode_gf3_serial_bp_osd2(&cc5.hx, &syn, 0.02, 16, 0.5, 16, 8, &mut ws, &mut e_hat));
        assert_eq!(e_hat, e);

        let z0 = eval_compact_hyperbolic_circuit_single_shot(&cc5, 0.0, 5, 8, 99);
        assert_eq!(z0.fail_any, 0);
        assert_eq!(z0.violated_mx_after_repair, 0);
        assert_eq!(z0.violated_mz_after_repair, 0);
    }

    #[test]
    fn test_wilson_ci_and_2d_toric_zero_noise_control() {
        for &(k, n) in &[(0usize, 100usize), (5, 100), (50, 100), (100, 100)] {
            let ci = wilson_ci95(k, n);
            let phat = (k as f64) / (n as f64);
            assert!(ci[0] >= 0.0 && ci[0] <= phat + 1e-12);
            assert!(ci[1] <= 1.0 && ci[1] >= phat - 1e-12);
        }
        let t0 = eval_2d_toric_circuit_level(3, 0.0, 5, 10, 123);
        assert_eq!(t0.fail_any, 0);
    }

    #[test]
    fn test_det_rng_stream_zero_overlap_across_threads() {
        let base_seed = 0xC107_0001u64;
        let mut seen: HashSet<u64> = HashSet::with_capacity(10 * 10_000);
        for tid in 0..10u64 {
            let mut rng = DetRng::from_stream(base_seed, tid);
            for _ in 0..10_000 {
                let v = rng.next_u64();
                assert!(seen.insert(v), "Stream overlap detected for tid={tid}");
            }
        }
        assert_eq!(seen.len(), 100_000);
    }

    #[test]
    fn test_2d_toric_all_weight1_x_and_z_errors_decode_to_zero() {
        for &l in &[3usize, 5usize] {
            let n_v = l * l;
            let n_e = 2 * n_v;
            let (star_sched, plaq_sched) = toric_2d_schedules(l);
            let mut s_x = vec![0u8; n_v];
            let mut s_z = vec![0u8; n_v];
            for e in 0..n_e {
                for &val in &[1u8, 2u8] {
                    // Weight-1 Z error decoded by star syndrome (!is_dual)
                    let mut e_z = vec![0u8; n_e];
                    e_z[e] = val;
                    compute_toric_2d_syndrome(&star_sched, &e_z, &mut s_x);
                    pair_defects_2d(l, &mut s_x, &mut e_z, false);
                    compute_toric_2d_syndrome(&star_sched, &e_z, &mut s_x);
                    assert!(e_z.iter().all(|&x| x == 0), "2D toric L={l} wt-1 Z err (e={e}, v={val}) failed to cancel");
                    assert!(s_x.iter().all(|&x| x == 0));

                    // Weight-1 X error decoded by plaquette syndrome (is_dual)
                    let mut e_x = vec![0u8; n_e];
                    e_x[e] = val;
                    compute_toric_2d_syndrome(&plaq_sched, &e_x, &mut s_z);
                    pair_defects_2d(l, &mut s_z, &mut e_x, true);
                    compute_toric_2d_syndrome(&plaq_sched, &e_x, &mut s_z);
                    assert!(e_x.iter().all(|&x| x == 0), "2D toric L={l} wt-1 X err (e={e}, v={val}) failed to cancel");
                    assert!(s_z.iter().all(|&x| x == 0));
                }
            }
        }
    }

    #[test]
    fn test_find_crossing_strict_sign_inversion() {
        let p = [0.0, 0.001, 0.002, 0.003];
        // Degrading 2D toric control (tie at 0.0, high > low everywhere > 0) must return None
        assert_eq!(find_crossing(&p, &[0.0, 0.1, 0.2, 0.3], &[0.0, 0.2, 0.4, 0.6]), None);
        // 0/0 tie before rise must return None (no fabricated midpoint!)
        assert_eq!(find_crossing(&p, &[0.0, 0.0, 0.0, 0.2], &[0.0, 0.0, 0.0, 0.5]), None);
        // Strict sign inversion diff_lo < 0 < diff_hi returns exact linear interpolant
        let c = find_crossing(&p, &[0.0, 0.20, 0.30, 0.50], &[0.0, 0.10, 0.50, 0.80]).unwrap();
        assert_eq!(c.0, 0.001);
        assert_eq!(c.1, 0.002);
        assert!((c.2 - (0.001 + (0.10 / 0.30) * 0.001)).abs() < 1e-12);
    }
}
