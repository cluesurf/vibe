mod compact_tower;
mod d4_upgraded;
mod gf3_core;

use compact_tower::{
    audit_compact_cover, build_davis_base, build_davis_cover, build_polytope_120,
    build_right_angled_120cell_manifold, eval_compact_hyperbolic_circuit_single_shot,
    extract_davis_h1_basis_mod_p, find_dihedral_davis_cover, find_nonabelian_semidirect_cover,
    find_right_angled_120cell_coloring, find_weight2_cycles, fp_pow_mul, select_best_abelian_cover,
    semidirect_mul, CompactCircuitCode, CompactCircuitStats, CoverAuditResult,
};
use d4_upgraded::{
    eval_2d_toric_circuit_level, eval_d4_circuit_single_shot, D4CircuitStats, D4ComplexUpgraded,
    Toric2DCircuitStats,
};
use gf3_core::{fmt_f64, to_gf3_sparse, transpose_sparse_z, BitPackedGF3Span};
use std::env;
use std::fs::File;
use std::io::Write;
use std::path::PathBuf;
use std::time::Instant;

fn find_crossing(
    p_grid: &[f64],
    low_l_rates: &[f64],
    high_l_rates: &[f64],
) -> Option<(f64, f64, f64)> {
    let n = p_grid.len();
    if n < 2 {
        return None;
    }
    let mut top = n;
    while top > 0 && high_l_rates[top - 1] <= low_l_rates[top - 1] {
        top -= 1;
    }
    if top == 0 {
        return None;
    }
    let mut hi_idx = top - 1;
    while hi_idx > 0 && high_l_rates[hi_idx - 1] > low_l_rates[hi_idx - 1] {
        hi_idx -= 1;
    }
    if hi_idx == 0 {
        return None;
    }
    let lo_idx = hi_idx - 1;
    let d0 = high_l_rates[lo_idx] - low_l_rates[lo_idx];
    let d1 = high_l_rates[hi_idx] - low_l_rates[hi_idx];
    // Strict sign inversion diff_lo < 0 < diff_hi; never fabricate 0/0 tie midpoints.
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
    let trials_compact = trials_compact_override.unwrap_or(if is_smoke { 16 } else { 200 });
    let trials_d4 = trials_d4_override.unwrap_or(if is_smoke { 16 } else { 200 });

    println!("=== Compact 4D Hyperbolic qLDPC Direct Circuit-Level Single-Shot & Deep Cover Push ===");

    // =========================================================================
    // BENCHMARK 1: DEEPER COMPACT 4D HYPERBOLIC COVERS (n > 10,000 + NON-ABELIAN)
    // =========================================================================
    let t_b1 = Instant::now();
    let p120 = build_polytope_120();
    let davis_base = build_davis_base(&p120);

    let b_f2 = extract_davis_h1_basis_mod_p(&davis_base, 2);
    let b_f5 = extract_davis_h1_basis_mod_p(&davis_base, 5);
    let b_f7 = extract_davis_h1_basis_mod_p(&davis_base, 7);
    let b_f13 = extract_davis_h1_basis_mod_p(&davis_base, 13);
    let b_f17 = extract_davis_h1_basis_mod_p(&davis_base, 17);
    let b_f73 = extract_davis_h1_basis_mod_p(&davis_base, 73);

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

    let mut tower_audits: Vec<CoverAuditResult> = Vec::new();

    // 1a. M_Davis Z_5 (m=5, n=720) — also used in Benchmark 2
    let (gi5, ginv5, _) = select_best_abelian_cover(&b_f5, 5, 1, 0xD005);
    let cx_z5 = build_davis_cover(
        "M_Davis Z_5 (m=5)",
        "Z_5",
        false,
        &p120,
        &davis_base,
        5,
        &|a, b| fp_pow_mul(5, 1, a, b),
        &gi5,
        &ginv5,
    );
    tower_audits.push(audit_compact_cover(
        &cx_z5, 6, 4, 24, &base_wt2_z, &base_wt2_x, 0xA005,
    ));

    // 1b. M_Davis Z_7 (m=7, n=1,008) — also used in Benchmark 2
    let (gi7, ginv7, _) = select_best_abelian_cover(&b_f7, 7, 1, 0xD007);
    let cx_z7 = build_davis_cover(
        "M_Davis Z_7 (m=7)",
        "Z_7",
        false,
        &p120,
        &davis_base,
        7,
        &|a, b| fp_pow_mul(7, 1, a, b),
        &gi7,
        &ginv7,
    );
    tower_audits.push(audit_compact_cover(
        &cx_z7, 6, 4, 32, &base_wt2_z, &base_wt2_x, 0xA007,
    ));

    // 1c. M_Davis Z_13 (m=13, n=1,872)
    let (gi13, ginv13, _) = select_best_abelian_cover(&b_f13, 13, 1, 0xD013);
    let cx_z13 = build_davis_cover(
        "M_Davis Z_13 (m=13)",
        "Z_13",
        false,
        &p120,
        &davis_base,
        13,
        &|a, b| fp_pow_mul(13, 1, a, b),
        &gi13,
        &ginv13,
    );
    tower_audits.push(audit_compact_cover(
        &cx_z13, 5, 3, 24, &base_wt2_z, &base_wt2_x, 0xA013,
    ));

    // 1d. M_Davis Z_17 (m=17, n=2,448)
    let (gi17, ginv17, _) = select_best_abelian_cover(&b_f17, 17, 1, 0xD017);
    let cx_z17 = build_davis_cover(
        "M_Davis Z_17 (m=17)",
        "Z_17",
        false,
        &p120,
        &davis_base,
        17,
        &|a, b| fp_pow_mul(17, 1, a, b),
        &gi17,
        &ginv17,
    );
    tower_audits.push(audit_compact_cover(
        &cx_z17, 5, 2, 24, &base_wt2_z, &base_wt2_x, 0xA017,
    ));

    // 1e. Genuine NON-ABELIAN dihedral / semidirect covers of M_Davis!
    // Try direct dihedral S_3 = D_6 (m=6) and D_10 (m=10) via twisted cohomology H^1(M_Davis; F_p(chi))
    if let Some((gi_d6, ginv_d6, _chi)) = find_dihedral_davis_cover(&davis_base, &b_f2, 3, 200, 0xD060)
    {
        let cx_d6 = build_davis_cover(
            "M_Davis S_3 (m=6, non-ab)",
            "S_3 = Z_3 |x| Z_2",
            true,
            &p120,
            &davis_base,
            6,
            &|a, b| semidirect_mul(3, 1, a, b),
            &gi_d6,
            &ginv_d6,
        );
        tower_audits.push(audit_compact_cover(
            &cx_d6, 5, 4, 24, &base_wt2_z, &base_wt2_x, 0xA060,
        ));
    }

    // Guaranteed NON-ABELIAN cover > 10,000 qutrits: Z_3 |x| Z_2^5 (m=96, n=13,824)!
    // Uses the exact Z_2^5 cocycle (seed 0xD032) where b_1(M_Davis Z_2^5; F_3) = 25 > 24!
    let (gi_z25, _ginv_z25, _) = select_best_abelian_cover(&b_f2, 2, 5, 0xD032);
    let nonab_96 = find_nonabelian_semidirect_cover(&davis_base, 3, &gi_z25, 5)
        .expect("M_Davis Z_2^5 has b_1(F_3)=25 > 24, guaranteeing a nontrivial twisted class in Z_3 |x| Z_2^5");
    {
        let (gi_96, ginv_96, mask_96) = nonab_96;
        let cx_na96 = build_davis_cover(
            "M_Davis Z_3|x|Z_2^5 (m=96)",
            "Z_3 |x| Z_2^5",
            true,
            &p120,
            &davis_base,
            96,
            &|a, b| semidirect_mul(3, mask_96, a, b),
            &gi_96,
            &ginv_96,
        );
        tower_audits.push(audit_compact_cover(
            &cx_na96, 4, 0, 20, &base_wt2_z, &base_wt2_x, 0xA096,
        ));
    }

    // 1f. Deep cyclic prime cover > 10,000 qutrits: M_Davis Z_73 (m=73, n=10,512)!
    let (gi73, ginv73, _) = select_best_abelian_cover(&b_f73, 73, 1, 0xD073);
    let cx_z73 = build_davis_cover(
        "M_Davis Z_73 (m=73)",
        "Z_73",
        false,
        &p120,
        &davis_base,
        73,
        &|a, b| fp_pow_mul(73, 1, a, b),
        &gi73,
        &ginv73,
    );
    tower_audits.push(audit_compact_cover(
        &cx_z73, 4, 0, 16, &base_wt2_z, &base_wt2_x, 0xA073,
    ));

    // 1g. Compact Right-Angled 120-Cell M_RA (N=32, n=5,760) — also used in Benchmark 2
    let ra_color5 = find_right_angled_120cell_coloring(&p120, 5)
        .expect("Must find odd-weight F_2^5 coloring");
    let cx_ra32 = build_right_angled_120cell_manifold("M_RA {5,3,3,4} (N=32)", &p120, 5, &ra_color5);
    tower_audits.push(audit_compact_cover(
        &cx_ra32, 4, 8, 24, &[], &[], 0xA532,
    ));

    // 1h. Deeper Compact Right-Angled 120-Cell M_RA (N=64, n=11,520 > 10,000!)
    let ra_color6 = find_right_angled_120cell_coloring(&p120, 6)
        .expect("Must find odd-weight F_2^6 coloring");
    let cx_ra64 = build_right_angled_120cell_manifold("M_RA {5,3,3,4} (N=64)", &p120, 6, &ra_color6);
    tower_audits.push(audit_compact_cover(
        &cx_ra64, 4, 0, 20, &[], &[], 0xA564,
    ));

    println!("\n[1] Deeper Compact Zero-Cusp 4D Hyperbolic Cover Tower ({:.2}s):", t_b1.elapsed().as_secs_f64());
    for r in &tower_audits {
        let dz_s = if r.dz_exact {
            format!("{}", r.dz_lower)
        } else {
            format!("[{},{}]", r.dz_lower, r.dz_upper)
        };
        let dx_s = if r.dx_exact {
            format!("{}", r.dx_lower)
        } else {
            format!("[{},{}]", r.dx_lower, r.dx_upper)
        };
        println!(
            "  {:<28} | G={:<14} | nonAb={:<5} | n={:<6} | k={:<4} | R={:5.2}% | b={:?} | maxW={:<2} | dZ={:<9} | dX={:<9} | {}ms",
            r.name, r.deck_group, r.is_non_abelian, r.n, r.k, 100.0 * r.rate, r.betti_gf3, r.max_check_weight, dz_s, dx_s, r.elapsed_ms
        );
    }

    // =========================================================================
    // BENCHMARK 2: DIRECT 80-PAULI SUM_3 CIRCUIT-LEVEL SINGLE-SHOT ON COMPACT COVERS
    // =========================================================================
    let t_b2 = Instant::now();
    let cc_z5 = CompactCircuitCode::from_complex(&cx_z5);
    let cc_z7 = CompactCircuitCode::from_complex(&cx_z7);
    let cc_ra32 = CompactCircuitCode::from_complex(&cx_ra32);

    let p_grid_compact: [f64; 8] = [0.0, 0.0002, 0.0005, 0.0008, 0.0012, 0.0016, 0.0020, 0.0025];
    let rounds_compact = 5usize;
    let trials_ra32 = if is_smoke { 10 } else { (trials_compact / 2).max(100) }; // M_RA has n=5,760 (8x larger than Z_5)
    let trials_toric = if is_smoke { 32 } else { 1000 };

    let mut stats_z5: Vec<CompactCircuitStats> = Vec::new();
    let mut stats_z7: Vec<CompactCircuitStats> = Vec::new();
    let mut stats_ra32: Vec<CompactCircuitStats> = Vec::new();
    let mut toric_l3: Vec<Toric2DCircuitStats> = Vec::new();
    let mut toric_l5: Vec<Toric2DCircuitStats> = Vec::new();
    let mut toric_l7: Vec<Toric2DCircuitStats> = Vec::new();

    println!(
        "\n[2] Direct 80-Pauli SUM_3 Circuit-Level Single-Shot on Compact 4D Hyperbolic Covers (R={rounds_compact}):"
    );
    println!(
        "  Schedules (0 collisions): M_Davis Z_5 ({}X/{}Z layers), M_Davis Z_7 ({}X/{}Z), M_RA N=32 ({}X/{}Z)",
        cc_z5.sched_x.n_layers, cc_z5.sched_z.n_layers,
        cc_z7.sched_x.n_layers, cc_z7.sched_z.n_layers,
        cc_ra32.sched_x.n_layers, cc_ra32.sched_z.n_layers,
    );
    println!("  p_circ | M_Davis Z_5 (X/Z)   | M_Davis Z_7 (X/Z)   | M_RA N=32 (X/Z)     | 2D Control X (L=3/5/7)");
    for (pi, &p) in p_grid_compact.iter().enumerate() {
        let s5 = eval_compact_hyperbolic_circuit_single_shot(
            &cc_z5,
            p,
            rounds_compact,
            trials_compact,
            0xC005_0001 + (pi as u64) * 1009,
        );
        let s7 = eval_compact_hyperbolic_circuit_single_shot(
            &cc_z7,
            p,
            rounds_compact,
            trials_compact,
            0xC007_0001 + (pi as u64) * 1009,
        );
        let sra = eval_compact_hyperbolic_circuit_single_shot(
            &cc_ra32,
            p,
            rounds_compact,
            trials_ra32,
            0xC532_0001 + (pi as u64) * 1009,
        );
        assert_eq!(s5.violated_mx_after_repair, 0);
        assert_eq!(s5.violated_mz_after_repair, 0);
        assert_eq!(s7.violated_mx_after_repair, 0);
        assert_eq!(s7.violated_mz_after_repair, 0);
        assert_eq!(sra.violated_mx_after_repair, 0);
        assert_eq!(sra.violated_mz_after_repair, 0);
        if p == 0.0 {
            assert_eq!(s5.fail_any, 0);
            assert_eq!(s7.fail_any, 0);
            assert_eq!(sra.fail_any, 0);
        }

        let t3 = eval_2d_toric_circuit_level(3, p, rounds_compact, trials_toric, 0x2D03_0001 + (pi as u64) * 997);
        let t5 = eval_2d_toric_circuit_level(5, p, rounds_compact, trials_toric, 0x2D05_0001 + (pi as u64) * 997);
        let t7 = eval_2d_toric_circuit_level(7, p, rounds_compact, trials_toric, 0x2D07_0001 + (pi as u64) * 997);

        println!(
            "  {:.4} | {:5.1}% / {:5.1}%     | {:5.1}% / {:5.1}%     | {:5.1}% / {:5.1}%     | {:4.1}% / {:4.1}% / {:4.1}%",
            p,
            100.0 * s5.rate_x, 100.0 * s5.rate_z,
            100.0 * s7.rate_x, 100.0 * s7.rate_z,
            100.0 * sra.rate_x, 100.0 * sra.rate_z,
            100.0 * t3.rate_x, 100.0 * t5.rate_x, 100.0 * t7.rate_x,
        );
        stats_z5.push(s5);
        stats_z7.push(s7);
        stats_ra32.push(sra);
        toric_l3.push(t3);
        toric_l5.push(t5);
        toric_l7.push(t7);
    }
    println!("  Benchmark 2 elapsed: {:.2}s", t_b2.elapsed().as_secs_f64());

    // =========================================================================
    // BENCHMARK 3: UPGRADED 4D D_4 {3,3,4,3} SINGLE-SHOT DECODER (L=2,3,4,5)
    // =========================================================================
    let t_b3 = Instant::now();
    let d4_l2 = D4ComplexUpgraded::build(2);
    let d4_l3 = D4ComplexUpgraded::build(3);
    let d4_l4 = D4ComplexUpgraded::build(4);
    let d4_l5 = D4ComplexUpgraded::build(5);
    assert_eq!(d4_l2.sched_collisions, 0);
    assert_eq!(d4_l3.sched_collisions, 0);
    assert_eq!(d4_l4.sched_collisions, 0);
    assert_eq!(d4_l5.sched_collisions, 0);

    println!(
        "\n[3] Upgraded 4D D_4 {{3,3,4,3}} Single-Shot Decoder (L=2..5, build={:.2}s):",
        t_b3.elapsed().as_secs_f64()
    );
    println!(
        "  Contiguous-Hemisphere SUM_3 Schedule Audit: worst step-4 hook dual-syndrome wt reduced {} -> {} ({}X/{}Z layers, 0 collisions)",
        d4_l3.raw_max_midhook_dual_wt,
        d4_l3.opt_max_midhook_dual_wt,
        d4_l3.hx_sched_layers,
        d4_l3.hz_sched_layers
    );

    let p_grid_d4: [f64; 11] = [
        0.0, 0.0010, 0.0014, 0.0018, 0.0022, 0.0026, 0.0032, 0.0040, 0.0046, 0.0052, 0.0065,
    ];
    let rounds_d4 = 5usize;
    let trials_l5 = if is_smoke { 8 } else { (trials_d4 / 2).max(100) };

    let mut base_l2 = Vec::new();
    let mut base_l3 = Vec::new();
    let mut base_l4 = Vec::new();
    let mut up_l2 = Vec::new();
    let mut up_l3 = Vec::new();
    let mut up_l4 = Vec::new();
    let mut up_l5 = Vec::new();

    println!("  p_circ | Base M_X (L=2/3/4)     | Upgr M_X (L=2/3/4/5)          | Base M_Z (L=2/3/4)     | Upgr M_Z (L=2/3/4/5)");
    for (pi, &p) in p_grid_d4.iter().enumerate() {
        let sb2 = eval_d4_circuit_single_shot(&d4_l2, p, rounds_d4, trials_d4, false, 0xB402_0001 + (pi as u64) * 1009);
        let sb3 = eval_d4_circuit_single_shot(&d4_l3, p, rounds_d4, trials_d4, false, 0xB403_0001 + (pi as u64) * 1009);
        let sb4 = eval_d4_circuit_single_shot(&d4_l4, p, rounds_d4, trials_d4, false, 0xB404_0001 + (pi as u64) * 1009);

        let su2 = eval_d4_circuit_single_shot(&d4_l2, p, rounds_d4, trials_d4, true, 0xE402_0001 + (pi as u64) * 1009);
        let su3 = eval_d4_circuit_single_shot(&d4_l3, p, rounds_d4, trials_d4, true, 0xE403_0001 + (pi as u64) * 1009);
        let su4 = eval_d4_circuit_single_shot(&d4_l4, p, rounds_d4, trials_d4, true, 0xE404_0001 + (pi as u64) * 1009);
        let su5 = eval_d4_circuit_single_shot(&d4_l5, p, rounds_d4, trials_l5, true, 0xE405_0001 + (pi as u64) * 1009);

        for s in [&sb2, &sb3, &sb4, &su2, &su3, &su4, &su5] {
            assert_eq!(s.violated_mx_after_repair, 0);
            assert_eq!(s.violated_mz_after_repair, 0);
            if p == 0.0 {
                assert_eq!(s.fail_any, 0);
            }
        }

        println!(
            "  {:.4} | {:4.1}%/{:4.1}%/{:4.1}%       | {:4.1}%/{:4.1}%/{:4.1}%/{:4.1}%      | {:4.1}%/{:4.1}%/{:4.1}%       | {:4.1}%/{:4.1}%/{:4.1}%/{:4.1}%",
            p,
            100.0 * sb2.rate_x, 100.0 * sb3.rate_x, 100.0 * sb4.rate_x,
            100.0 * su2.rate_x, 100.0 * su3.rate_x, 100.0 * su4.rate_x, 100.0 * su5.rate_x,
            100.0 * sb2.rate_z, 100.0 * sb3.rate_z, 100.0 * sb4.rate_z,
            100.0 * su2.rate_z, 100.0 * su3.rate_z, 100.0 * su4.rate_z, 100.0 * su5.rate_z,
        );

        base_l2.push(sb2);
        base_l3.push(sb3);
        base_l4.push(sb4);
        up_l2.push(su2);
        up_l3.push(su3);
        up_l4.push(su4);
        up_l5.push(su5);
    }

    let collect_x = |v: &[D4CircuitStats]| -> Vec<f64> { v.iter().map(|r| r.rate_x).collect() };
    let collect_z = |v: &[D4CircuitStats]| -> Vec<f64> { v.iter().map(|r| r.rate_z).collect() };

    let bx_23 = find_crossing(&p_grid_d4, &collect_x(&base_l2), &collect_x(&base_l3));
    let bx_34 = find_crossing(&p_grid_d4, &collect_x(&base_l3), &collect_x(&base_l4));
    let bz_23 = find_crossing(&p_grid_d4, &collect_z(&base_l2), &collect_z(&base_l3));
    let bz_34 = find_crossing(&p_grid_d4, &collect_z(&base_l3), &collect_z(&base_l4));

    let ux_23 = find_crossing(&p_grid_d4, &collect_x(&up_l2), &collect_x(&up_l3));
    let ux_34 = find_crossing(&p_grid_d4, &collect_x(&up_l3), &collect_x(&up_l4));
    let ux_45 = find_crossing(&p_grid_d4, &collect_x(&up_l4), &collect_x(&up_l5));
    let uz_23 = find_crossing(&p_grid_d4, &collect_z(&up_l2), &collect_z(&up_l3));
    let uz_34 = find_crossing(&p_grid_d4, &collect_z(&up_l3), &collect_z(&up_l4));
    let uz_45 = find_crossing(&p_grid_d4, &collect_z(&up_l4), &collect_z(&up_l5));

    println!("  Baseline Crossings M_X: L2v3={:?}, L3v4={:?}", bx_23, bx_34);
    println!("  Upgraded Crossings M_X: L2v3={:?}, L3v4={:?}, L4v5={:?}", ux_23, ux_34, ux_45);
    println!("  Baseline Crossings M_Z: L2v3={:?}, L3v4={:?}", bz_23, bz_34);
    println!("  Upgraded Crossings M_Z: L2v3={:?}, L3v4={:?}, L4v5={:?}", uz_23, uz_34, uz_45);

    // =========================================================================
    // WRITE DETERMINISTIC results-full.json
    // =========================================================================
    let elapsed_s = t0.elapsed().as_secs_f64();
    let mut js = String::with_capacity(96 * 1024);
    js.push_str("{\n");
    js.push_str("  \"schema_version\": \"compact_4d_circuit_qldpc_v1\",\n");
    js.push_str(&format!("  \"wall_time_seconds\": {},\n", fmt_f64(elapsed_s)));
    js.push_str(&format!("  \"trials_compact\": {trials_compact},\n"));
    js.push_str(&format!("  \"trials_ra32\": {trials_ra32},\n"));
    js.push_str(&format!("  \"trials_d4\": {trials_d4},\n"));
    js.push_str(&format!("  \"trials_d4_l5\": {trials_l5},\n"));
    js.push_str(&format!("  \"rounds\": {rounds_d4},\n"));

    // Benchmark 1: Deep cover tower
    js.push_str("  \"deep_cover_tower\": [\n");
    for (idx, r) in tower_audits.iter().enumerate() {
        js.push_str(&format!(
            "    {{\"name\": \"{}\", \"family\": \"{}\", \"deck_group\": \"{}\", \"is_non_abelian\": {}, \"cover_degree\": {}, \"f_vector\": [{}, {}, {}, {}, {}], \"chi\": {}, \"z_chain_defects\": [{}, {}, {}], \"gf3_chain_defects\": [{}, {}, {}], \"betti_gf3\": [{}, {}, {}, {}, {}], \"poincare_duality_ok\": {}, \"n\": {}, \"k\": {}, \"rate\": {}, \"rate_ge_13_72\": {}, \"max_check_weight\": {}, \"hx_max_wt\": {}, \"hz_max_wt\": {}, \"mx_wt_range\": [{}, {}], \"mz_wt_range\": [{}, {}], \"dz_lower\": {}, \"dz_upper\": {}, \"dz_exact\": {}, \"dx_lower\": {}, \"dx_upper\": {}, \"dx_exact\": {}, \"elapsed_ms\": {}}}{}\n",
            r.name, r.family, r.deck_group, r.is_non_abelian, r.cover_degree,
            r.f[0], r.f[1], r.f[2], r.f[3], r.f[4],
            r.chi,
            r.z_defects[0], r.z_defects[1], r.z_defects[2],
            r.gf3_defects[0], r.gf3_defects[1], r.gf3_defects[2],
            r.betti_gf3[0], r.betti_gf3[1], r.betti_gf3[2], r.betti_gf3[3], r.betti_gf3[4],
            r.poincare_duality_ok,
            r.n, r.k, fmt_f64(r.rate), r.rate_ge_13_72,
            r.max_check_weight, r.hx_max_wt, r.hz_max_wt,
            r.mx_wt_range[0], r.mx_wt_range[1],
            r.mz_wt_range[0], r.mz_wt_range[1],
            r.dz_lower, r.dz_upper, r.dz_exact,
            r.dx_lower, r.dx_upper, r.dx_exact,
            r.elapsed_ms,
            if idx + 1 < tower_audits.len() { "," } else { "" }
        ));
    }
    js.push_str("  ],\n");

    // Benchmark 2: Direct compact hyperbolic circuit-level sweep
    let write_compact_vec = |js: &mut String, rows: &[CompactCircuitStats]| {
        js.push_str("[\n");
        for (idx, r) in rows.iter().enumerate() {
            js.push_str(&format!(
                "      {{\"name\": \"{}\", \"n\": {}, \"k\": {}, \"p\": {}, \"rounds\": {}, \"trials\": {}, \"fail_x\": {}, \"rate_x\": {}, \"ci_x\": [{}, {}], \"fail_z\": {}, \"rate_z\": {}, \"ci_z\": [{}, {}], \"fail_any\": {}, \"rate_any\": {}, \"ci_any\": [{}, {}], \"violated_mx_after_repair\": {}, \"violated_mz_after_repair\": {}, \"hook_events_x_to_data\": {}, \"hook_events_z_to_data\": {}, \"mean_res_z_density\": {}, \"mean_res_x_density\": {}, \"final_bp_conv_x_pct\": {}, \"final_bp_conv_z_pct\": {}}}{}\n",
                r.name, r.n, r.k, fmt_f64(r.p), r.rounds, r.trials,
                r.fail_x_sector, fmt_f64(r.rate_x), fmt_f64(r.ci_x[0]), fmt_f64(r.ci_x[1]),
                r.fail_z_sector, fmt_f64(r.rate_z), fmt_f64(r.ci_z[0]), fmt_f64(r.ci_z[1]),
                r.fail_any, fmt_f64(r.rate_any), fmt_f64(r.ci_any[0]), fmt_f64(r.ci_any[1]),
                r.violated_mx_after_repair, r.violated_mz_after_repair,
                r.hook_events_x_to_data, r.hook_events_z_to_data,
                fmt_f64(r.mean_res_z_density), fmt_f64(r.mean_res_x_density),
                fmt_f64(r.final_bp_conv_x_pct), fmt_f64(r.final_bp_conv_z_pct),
                if idx + 1 < rows.len() { "," } else { "" }
            ));
        }
        js.push_str("    ]");
    };

    js.push_str("  \"compact_circuit_schedules\": {\n");
    js.push_str(&format!(
        "    \"m_davis_z5\": {{\"hx_layers\": {}, \"hz_layers\": {}, \"collisions\": {}}},\n",
        cc_z5.sched_x.n_layers, cc_z5.sched_z.n_layers, cc_z5.sched_x.collisions + cc_z5.sched_z.collisions
    ));
    js.push_str(&format!(
        "    \"m_davis_z7\": {{\"hx_layers\": {}, \"hz_layers\": {}, \"collisions\": {}}},\n",
        cc_z7.sched_x.n_layers, cc_z7.sched_z.n_layers, cc_z7.sched_x.collisions + cc_z7.sched_z.collisions
    ));
    js.push_str(&format!(
        "    \"m_ra_n32\": {{\"hx_layers\": {}, \"hz_layers\": {}, \"collisions\": {}}}\n",
        cc_ra32.sched_x.n_layers, cc_ra32.sched_z.n_layers, cc_ra32.sched_x.collisions + cc_ra32.sched_z.collisions
    ));
    js.push_str("  },\n");

    js.push_str("  \"compact_circuit_sweep\": {\n");
    js.push_str("    \"m_davis_z5\": ");
    write_compact_vec(&mut js, &stats_z5);
    js.push_str(",\n    \"m_davis_z7\": ");
    write_compact_vec(&mut js, &stats_z7);
    js.push_str(",\n    \"m_ra_n32\": ");
    write_compact_vec(&mut js, &stats_ra32);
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

    // Benchmark 3: Upgraded vs Baseline 4D D_4 {3,3,4,3}
    let write_d4_vec = |js: &mut String, rows: &[D4CircuitStats]| {
        js.push_str("[\n");
        for (idx, r) in rows.iter().enumerate() {
            js.push_str(&format!(
                "      {{\"L\": {}, \"mode\": \"{}\", \"p\": {}, \"trials\": {}, \"rounds\": {}, \"fail_x\": {}, \"rate_x\": {}, \"ci_x\": [{}, {}], \"fail_z\": {}, \"rate_z\": {}, \"ci_z\": [{}, {}], \"fail_any\": {}, \"rate_any\": {}, \"ci_any\": [{}, {}], \"violated_mx_after_repair\": {}, \"violated_mz_after_repair\": {}, \"hook_events_x_to_data\": {}, \"hook_events_z_to_data\": {}}}{}\n",
                r.l, r.mode, fmt_f64(r.p), r.trials, r.rounds,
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

    js.push_str("  \"d4_schedule_audit\": {\n");
    js.push_str(&format!("    \"hx_layers\": {},\n", d4_l3.hx_sched_layers));
    js.push_str(&format!("    \"hz_layers\": {},\n", d4_l3.hz_sched_layers));
    js.push_str(&format!("    \"collisions\": {},\n", d4_l3.sched_collisions));
    js.push_str(&format!(
        "    \"raw_max_midhook_dual_wt\": {},\n",
        d4_l3.raw_max_midhook_dual_wt
    ));
    js.push_str(&format!(
        "    \"opt_max_midhook_dual_wt\": {}\n",
        d4_l3.opt_max_midhook_dual_wt
    ));
    js.push_str("  },\n");

    js.push_str("  \"d4_crossings\": {\n");
    js.push_str(&format!("    \"baseline_mx_L2_vs_L3\": {},\n", fmt_opt_cross(bx_23)));
    js.push_str(&format!("    \"baseline_mx_L3_vs_L4\": {},\n", fmt_opt_cross(bx_34)));
    js.push_str(&format!("    \"baseline_mz_L2_vs_L3\": {},\n", fmt_opt_cross(bz_23)));
    js.push_str(&format!("    \"baseline_mz_L3_vs_L4\": {},\n", fmt_opt_cross(bz_34)));
    js.push_str(&format!("    \"upgraded_mx_L2_vs_L3\": {},\n", fmt_opt_cross(ux_23)));
    js.push_str(&format!("    \"upgraded_mx_L3_vs_L4\": {},\n", fmt_opt_cross(ux_34)));
    js.push_str(&format!("    \"upgraded_mx_L4_vs_L5\": {},\n", fmt_opt_cross(ux_45)));
    js.push_str(&format!("    \"upgraded_mz_L2_vs_L3\": {},\n", fmt_opt_cross(uz_23)));
    js.push_str(&format!("    \"upgraded_mz_L3_vs_L4\": {},\n", fmt_opt_cross(uz_34)));
    js.push_str(&format!("    \"upgraded_mz_L4_vs_L5\": {}\n", fmt_opt_cross(uz_45)));
    js.push_str("  },\n");

    js.push_str("  \"d4_baseline_sweep\": {\n");
    js.push_str("    \"L2\": ");
    write_d4_vec(&mut js, &base_l2);
    js.push_str(",\n    \"L3\": ");
    write_d4_vec(&mut js, &base_l3);
    js.push_str(",\n    \"L4\": ");
    write_d4_vec(&mut js, &base_l4);
    js.push_str("\n  },\n");

    js.push_str("  \"d4_upgraded_sweep\": {\n");
    js.push_str("    \"L2\": ");
    write_d4_vec(&mut js, &up_l2);
    js.push_str(",\n    \"L3\": ");
    write_d4_vec(&mut js, &up_l3);
    js.push_str(",\n    \"L4\": ");
    write_d4_vec(&mut js, &up_l4);
    js.push_str(",\n    \"L5\": ");
    write_d4_vec(&mut js, &up_l5);
    js.push_str("\n  }\n");
    js.push_str("}\n");

    let mut f = File::create(&out_path).expect("Unable to create results-full.json");
    f.write_all(js.as_bytes()).expect("Unable to write results-full.json");
    println!("\nWrote {} ({:.2}s total).", out_path.display(), elapsed_s);
}

#[cfg(test)]
mod tests {
    use super::compact_tower::{
        build_davis_base, build_davis_cover, build_polytope_120,
        eval_compact_hyperbolic_circuit_single_shot, extract_davis_h1_basis_mod_p,
        find_nonabelian_semidirect_cover, fp_pow_mul, select_best_abelian_cover, semidirect_mul,
        CompactCircuitCode,
    };
    use super::d4_upgraded::{eval_d4_circuit_single_shot, D4ComplexUpgraded};
    use super::find_crossing;
    use super::gf3_core::{decode_gf3_serial_bp_osd2, DetRng, SerialBpWorkspace};
    use std::collections::HashSet;

    #[test]
    fn test_edge_disjoint_schedule_and_serial_bp_osd2_exactness() {
        let p120 = build_polytope_120();
        let base = build_davis_base(&p120);
        let b5 = extract_davis_h1_basis_mod_p(&base, 5);
        let (gi, ginv, _) = select_best_abelian_cover(&b5, 5, 1, 0xD005);
        let cx = build_davis_cover(
            "M_Davis Z_5",
            "Z_5",
            false,
            &p120,
            &base,
            5,
            &|a, b| fp_pow_mul(5, 1, a, b),
            &gi,
            &ginv,
        );
        let code = CompactCircuitCode::from_complex(&cx);
        assert_eq!(code.sched_x.collisions, 0);
        assert_eq!(code.sched_z.collisions, 0);
        assert_eq!(code.sched_x.n_layers, 12);
        assert_eq!(code.sched_z.n_layers, 12);

        // Verify BP+OSD-2 recovers weight-2 Z errors identically on M_Davis Z_5 (d=6)
        let mut ws = SerialBpWorkspace::new(&code.hx);
        let mut e = vec![0u8; code.n];
        e[3] = 1;
        e[47] = 2;
        let mut syn = vec![0u8; code.hx.n_checks];
        code.hx.apply(&e, &mut syn);
        let mut e_hat = vec![0u8; code.n];
        let ok = decode_gf3_serial_bp_osd2(&code.hx, &syn, 0.02, 16, 0.5, 16, 8, &mut ws, &mut e_hat);
        assert!(ok);
        let mut chk = vec![0u8; code.hx.n_checks];
        code.hx.apply(&e_hat, &mut chk);
        assert_eq!(chk, syn);
        assert_eq!(e_hat, e);
    }

    #[test]
    fn test_nonabelian_semidirect_cover_homomorphism_and_zero_noise_circuit() {
        let p120 = build_polytope_120();
        let base = build_davis_base(&p120);
        let b2 = extract_davis_h1_basis_mod_p(&base, 2);
        let (gi25, _, _) = select_best_abelian_cover(&b2, 2, 5, 0xD032);
        let (gi96, ginv96, mask96) =
            find_nonabelian_semidirect_cover(&base, 3, &gi25, 5).expect("Must find non-abelian Z_3 |x| Z_2^5");
        // Verify non-commutativity directly
        let mut noncomm = false;
        for i in 0..60 {
            for j in (i + 1)..60 {
                if semidirect_mul(3, mask96, gi96[i], gi96[j])
                    != semidirect_mul(3, mask96, gi96[j], gi96[i])
                {
                    noncomm = true;
                    break;
                }
            }
        }
        assert!(noncomm);
        let _ = ginv96;

        // Zero-noise circuit-level sanity on M_Davis Z_5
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
        let z0 = eval_compact_hyperbolic_circuit_single_shot(&cc5, 0.0, 5, 10, 42);
        assert_eq!(z0.fail_any, 0);
        assert_eq!(z0.violated_mx_after_repair, 0);
        assert_eq!(z0.violated_mz_after_repair, 0);
        let nz = eval_compact_hyperbolic_circuit_single_shot(&cc5, 0.001, 5, 10, 43);
        assert_eq!(nz.violated_mx_after_repair, 0);
        assert_eq!(nz.violated_mz_after_repair, 0);
        assert!(nz.hook_events_x_to_data > 0 || nz.hook_events_z_to_data > 0);
    }

    #[test]
    fn test_d4_upgraded_schedule_and_zero_noise() {
        let c2 = D4ComplexUpgraded::build(2);
        assert_eq!(c2.sched_collisions, 0);
        assert_eq!(c2.hx_sched_layers, 8);
        assert_eq!(c2.hz_sched_layers, 4);
        assert_eq!(c2.opt_max_midhook_dual_wt, 4);
        assert!(c2.opt_max_midhook_dual_wt < c2.raw_max_midhook_dual_wt);

        let z0 = eval_d4_circuit_single_shot(&c2, 0.0, 5, 10, true, 101);
        assert_eq!(z0.fail_any, 0);
        assert_eq!(z0.violated_mx_after_repair, 0);
        assert_eq!(z0.violated_mz_after_repair, 0);
        let nz = eval_d4_circuit_single_shot(&c2, 0.0015, 5, 10, true, 102);
        assert_eq!(nz.violated_mx_after_repair, 0);
        assert_eq!(nz.violated_mz_after_repair, 0);
        // Verify hemisphere schedule preserves layers 0..4 = hemi1, layers 4..8 = hemi2
        assert_eq!(c2.sched_x_opt.layer_ops.len(), 8);
        assert_eq!(c2.sched_z.layer_ops.len(), 4);
        for (ed, row_opt) in c2.edge_to_faces_opt.iter().enumerate() {
            let h1: HashSet<usize> = row_opt[0..4].iter().map(|&(f, _)| f).collect();
            for &(f, _, lay) in &c2.sched_x_opt.check_schedules[ed] {
                if lay < 4 {
                    assert!(h1.contains(&f), "Layer {lay} must stay in hemisphere 1");
                } else {
                    assert!(!h1.contains(&f), "Layer {lay} must stay in hemisphere 2");
                }
            }
        }
    }

    #[test]
    fn test_det_rng_stream_zero_overlap_and_strict_crossing() {
        let mut seen: HashSet<u64> = HashSet::with_capacity(10 * 10_000);
        for tid in 0..10u64 {
            let mut rng = DetRng::from_stream(0xE405_0001u64, tid);
            for _ in 0..10_000 {
                assert!(seen.insert(rng.next_u64()), "Stream overlap at tid={tid}");
            }
        }
        let p = [0.0, 0.002, 0.004, 0.006];
        assert_eq!(find_crossing(&p, &[0.0, 0.0, 0.0, 0.2], &[0.0, 0.0, 0.0, 0.4]), None);
        assert!(find_crossing(&p, &[0.0, 0.1, 0.2, 0.4], &[0.0, 0.05, 0.3, 0.6]).is_some());
    }
}
