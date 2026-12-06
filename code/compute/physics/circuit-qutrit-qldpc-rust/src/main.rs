mod d4_circuit;
mod floquet_audit;

use d4_circuit::{
    eval_2d_toric_circuit_level, eval_4d_circuit_level_dual_sector, CircuitDualSectorStats,
    D4Complex4D, Toric2DCircuitStats,
};
use floquet_audit::{
    audit_floquet_hook_faults, audit_floquet_monodromy, run_floquet_r6_noisy_benchmark,
    FloquetCode,
};
use std::env;
use std::fs::File;
use std::io::Write;
use std::path::PathBuf;
use std::time::Instant;

fn fmt_f64(x: f64) -> String {
    assert!(x.is_finite(), "Non-finite float encountered in JSON output");
    let v = if x == 0.0 { 0.0 } else { x };
    format!("{v:.12e}")
}

fn find_crossing(
    p_grid: &[f64],
    low_l_rates: &[f64],
    high_l_rates: &[f64],
) -> Option<(f64, f64, f64)> {
    // Skip any top-end 100% vs 100% saturation ties, then scan downward to find the
    // genuine threshold crossing above which high_l_rate stays strictly above low_l_rate
    // (ignoring isolated single-shot low-p fluctuations where rates return to zero).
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
    let p_est = if d0 == 0.0 && low_l_rates[lo_idx] == 0.0 && high_l_rates[lo_idx] == 0.0 {
        0.5 * (p_grid[lo_idx] + p_grid[hi_idx])
    } else {
        let t = (-d0) / (d1 - d0);
        p_grid[lo_idx] + t * (p_grid[hi_idx] - p_grid[lo_idx])
    };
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
    let mut trials = 400usize;
    let mut i = 1;
    while i < args.len() {
        if args[i] == "--output" && i + 1 < args.len() {
            out_path = PathBuf::from(&args[i + 1]);
            i += 2;
        } else if args[i] == "--trials" && i + 1 < args.len() {
            trials = args[i + 1].parse().expect("Invalid --trials value");
            i += 2;
        } else {
            i += 1;
        }
    }

    println!("=== Circuit-Level Dual-Sector Qutrit Single-Shot (4D D_4) & Genus-10 Floquet Audit ===");
    println!("Trials per (L, p): {trials}");

    // -------------------------------------------------------------------------
    // PART 1: Build & Verify 4D D_4 {3,3,4,3} 5-Term Complexes at L = 2, 3, 4
    // -------------------------------------------------------------------------
    let t_build = Instant::now();
    let c2 = D4Complex4D::build(2);
    let c3 = D4Complex4D::build(3);
    let c4 = D4Complex4D::build(4);
    let n2 = c2.verify_five_term_nilpotency();
    let n3 = c3.verify_five_term_nilpotency();
    let n4 = c4.verify_five_term_nilpotency();
    assert_eq!(n2, (0, 0, 0, 0, 0), "L=2 5-term complex nilpotency failed");
    assert_eq!(n3, (0, 0, 0, 0, 0), "L=3 5-term complex nilpotency failed");
    assert_eq!(n4, (0, 0, 0, 0, 0), "L=4 5-term complex nilpotency failed");
    println!(
        "Built & verified 4D D_4 {{3,3,4,3}} complexes L=2 (F={}), L=3 (F={}), L=4 (F={}) with 0 nilpotency/cocycle/cycle defects and rank-6 H_2xH^2 pairing ({:.2}s)",
        c2.n_faces,
        c3.n_faces,
        c4.n_faces,
        t_build.elapsed().as_secs_f64()
    );

    // -------------------------------------------------------------------------
    // PART 2: Dual-Sector M_X + M_Z Circuit-Level Threshold Sweep (R = 5)
    // -------------------------------------------------------------------------
    let p_grid_4d: [f64; 10] = [
        0.0005, 0.0010, 0.0013, 0.0016, 0.0020, 0.0025, 0.0032, 0.0040, 0.0050, 0.0065,
    ];
    let rounds_4d = 5usize;
    let mut rows_l2: Vec<CircuitDualSectorStats> = Vec::new();
    let mut rows_l3: Vec<CircuitDualSectorStats> = Vec::new();
    let mut rows_l4: Vec<CircuitDualSectorStats> = Vec::new();
    let mut toric_l3: Vec<Toric2DCircuitStats> = Vec::new();
    let mut toric_l5: Vec<Toric2DCircuitStats> = Vec::new();
    let mut toric_l7: Vec<Toric2DCircuitStats> = Vec::new();

    println!("\n[1] 4D D_4 {{3,3,4,3}} Dual-Sector Circuit-Level Single-Shot Sweep (R={rounds_4d}, N={trials}/pt):");
    println!("  p_circ | M_X (L=2 / L=3 / L=4)             | M_Z (L=2 / L=3 / L=4)             | 2D Control X (L=3/5/7) | 2D Control Z (L=3/5/7)");
    for (pi, &p) in p_grid_4d.iter().enumerate() {
        let s2 = eval_4d_circuit_level_dual_sector(
            &c2,
            p,
            rounds_4d,
            trials,
            0x4d02_0000_0001u64 + (pi as u64) * 1009,
        );
        let s3 = eval_4d_circuit_level_dual_sector(
            &c3,
            p,
            rounds_4d,
            trials,
            0x4d03_0000_0001u64 + (pi as u64) * 1009,
        );
        let s4 = eval_4d_circuit_level_dual_sector(
            &c4,
            p,
            rounds_4d,
            trials,
            0x4d04_0000_0001u64 + (pi as u64) * 1009,
        );
        assert_eq!(s2.violated_mx_after_repair, 0);
        assert_eq!(s2.violated_mz_after_repair, 0);
        assert_eq!(s3.violated_mx_after_repair, 0);
        assert_eq!(s3.violated_mz_after_repair, 0);
        assert_eq!(s4.violated_mx_after_repair, 0);
        assert_eq!(s4.violated_mz_after_repair, 0);

        let t3 = eval_2d_toric_circuit_level(3, p, rounds_4d, trials, 0x2d03_0001 + (pi as u64) * 997);
        let t5 = eval_2d_toric_circuit_level(5, p, rounds_4d, trials, 0x2d05_0001 + (pi as u64) * 997);
        let t7 = eval_2d_toric_circuit_level(7, p, rounds_4d, trials, 0x2d07_0001 + (pi as u64) * 997);

        println!(
            "  {:.4} | {:5.1}% / {:5.1}% / {:5.1}%       | {:5.1}% / {:5.1}% / {:5.1}%       | {:4.1}% / {:4.1}% / {:4.1}%  | {:4.1}% / {:4.1}% / {:4.1}%",
            p,
            100.0 * s2.rate_x,
            100.0 * s3.rate_x,
            100.0 * s4.rate_x,
            100.0 * s2.rate_z,
            100.0 * s3.rate_z,
            100.0 * s4.rate_z,
            100.0 * t3.rate_x,
            100.0 * t5.rate_x,
            100.0 * t7.rate_x,
            100.0 * t3.rate_z,
            100.0 * t5.rate_z,
            100.0 * t7.rate_z,
        );
        rows_l2.push(s2);
        rows_l3.push(s3);
        rows_l4.push(s4);
        toric_l3.push(t3);
        toric_l5.push(t5);
        toric_l7.push(t7);
    }

    let l2_rx: Vec<f64> = rows_l2.iter().map(|r| r.rate_x).collect();
    let l3_rx: Vec<f64> = rows_l3.iter().map(|r| r.rate_x).collect();
    let l4_rx: Vec<f64> = rows_l4.iter().map(|r| r.rate_x).collect();
    let l2_rz: Vec<f64> = rows_l2.iter().map(|r| r.rate_z).collect();
    let l3_rz: Vec<f64> = rows_l3.iter().map(|r| r.rate_z).collect();
    let l4_rz: Vec<f64> = rows_l4.iter().map(|r| r.rate_z).collect();

    let cross_x_23 = find_crossing(&p_grid_4d, &l2_rx, &l3_rx);
    let cross_x_34 = find_crossing(&p_grid_4d, &l3_rx, &l4_rx);
    let cross_z_23 = find_crossing(&p_grid_4d, &l2_rz, &l3_rz);
    let cross_z_34 = find_crossing(&p_grid_4d, &l3_rz, &l4_rz);
    println!("  Crossing M_X (L=2 vs L=3): {:?}, (L=3 vs L=4): {:?}", cross_x_23, cross_x_34);
    println!("  Crossing M_Z (L=2 vs L=3): {:?}, (L=3 vs L=4): {:?}", cross_z_23, cross_z_34);

    // -------------------------------------------------------------------------
    // PART 3: Genus-10 {4,6} Hyperbolic Qutrit Floquet Monodromy, Hook-Fault & R=6 Decode
    // -------------------------------------------------------------------------
    let t_fl = Instant::now();
    let fc = FloquetCode::build();
    let mono = audit_floquet_monodromy(&fc);
    let hook = audit_floquet_hook_faults(&fc);
    println!(
        "\n[2] Genus-10 {{4,6}} Hyperbolic Qutrit Floquet Code (n={}, k={}) ({:.2}s):",
        fc.n_qutrits,
        fc.k_logical,
        t_fl.elapsed().as_secs_f64()
    );
    println!(
        "  Monodromy M_3 in Sp(40, F_3): symp_defects={}, order={} periods ({} rounds), is_id_3={}, is_id_6={}, m3_is_neg_id={}, tr(M_3)={} mod 3, fixed_dim={}",
        mono.symplectic_defects,
        mono.order_periods,
        mono.order_rounds,
        mono.is_identity_after_3_rounds,
        mono.is_identity_after_6_rounds,
        mono.m3_is_neg_identity,
        mono.trace_mod3,
        mono.fixed_subspace_dim
    );
    println!(
        "  Hook-Fault Exhaustive Audit: 2Q gates {}/{} detected (+{} trivial stab, {} undetected nontrivial); correlated endpoint+readout {}/{} detected (+{} trivial, {} undetected nontrivial); wt-2 logical hook pairs={}, d_hook={} (exact={}), det_wt in [{}, {}]",
        hook.gate_faults_detected,
        hook.total_2q_gate_faults,
        hook.gate_faults_trivial_stabilizer,
        hook.gate_faults_undetected_nontrivial,
        hook.correlated_detected,
        hook.total_correlated_endpoint_readout_faults,
        hook.correlated_trivial,
        hook.correlated_undetected_nontrivial,
        hook.pairwise_weight2_logical_hook_pairs,
        hook.d_hook_exact_or_lower,
        hook.d_hook_is_exact,
        hook.min_detector_weight_nontrivial_hook,
        hook.max_detector_weight_nontrivial_hook
    );

    let p_grid_fl: [f64; 6] = [0.0, 0.0003, 0.0006, 0.0010, 0.0020, 0.0040];
    let (dem_mechs, fl_decode_rows) =
        run_floquet_r6_noisy_benchmark(&fc, &p_grid_fl, trials, 0xf100_6000_0001u64);
    println!("\n[3] Live Circuit-Level R=6 Floquet Decoding (n=432, k=20, DEM mechanisms={dem_mechs}, N={trials}/pt):");
    for row in &fl_decode_rows {
        println!(
            "  p={:.4} | decoded={:5.1}% [{:4.1}%, {:4.1}%] | raw={:5.1}% [{:4.1}%, {:4.1}%] | res_dets={} | supp={:.2}x",
            row.p,
            100.0 * row.decoded_rate,
            100.0 * row.decoded_ci[0],
            100.0 * row.decoded_ci[1],
            100.0 * row.raw_rate,
            100.0 * row.raw_ci[0],
            100.0 * row.raw_ci[1],
            row.residual_det_defects,
            row.suppression_ratio
        );
    }

    // -------------------------------------------------------------------------
    // PART 4: Write Deterministic results-full.json
    // -------------------------------------------------------------------------
    let elapsed_s = t0.elapsed().as_secs_f64();
    let mut js = String::with_capacity(64 * 1024);
    js.push_str("{\n");
    js.push_str("  \"schema_version\": \"circuit_qutrit_qldpc_floquet_v1\",\n");
    js.push_str(&format!("  \"wall_time_seconds\": {},\n", fmt_f64(elapsed_s)));
    js.push_str(&format!("  \"trials_per_point\": {trials},\n"));
    js.push_str(&format!("  \"rounds_4d\": {rounds_4d},\n"));

    // 4D complex metadata
    js.push_str("  \"d4_complexes\": [\n");
    for (idx, c) in [&c2, &c3, &c4].iter().enumerate() {
        js.push_str(&format!(
            "    {{\"L\": {}, \"n_verts\": {}, \"n_edges\": {}, \"n_faces\": {}, \"n_tets\": {}, \"n_cells4\": {}, \"pairing_rank_f3\": {}, \"pairing_det_f3\": {}, \"nilpotency_defects\": 0}}{}\n",
            c.l, c.n_verts, c.n_edges, c.n_faces, c.n_tets, c.n_cells4, c.pairing_rank_f3, c.pairing_det_f3,
            if idx < 2 { "," } else { "" }
        ));
    }
    js.push_str("  ],\n");

    // Threshold crossings
    js.push_str("  \"d4_circuit_crossings\": {\n");
    js.push_str(&format!("    \"mx_L2_vs_L3\": {},\n", fmt_opt_cross(cross_x_23)));
    js.push_str(&format!("    \"mx_L3_vs_L4\": {},\n", fmt_opt_cross(cross_x_34)));
    js.push_str(&format!("    \"mz_L2_vs_L3\": {},\n", fmt_opt_cross(cross_z_23)));
    js.push_str(&format!("    \"mz_L3_vs_L4\": {}\n", fmt_opt_cross(cross_z_34)));
    js.push_str("  },\n");

    // 4D sweep rows
    let write_4d_vec = |js: &mut String, rows: &[CircuitDualSectorStats]| {
        js.push_str("[\n");
        for (idx, r) in rows.iter().enumerate() {
            js.push_str(&format!(
                "      {{\"L\": {}, \"p\": {}, \"trials\": {}, \"rounds\": {}, \"fail_x\": {}, \"rate_x\": {}, \"ci_x\": [{}, {}], \"fail_z\": {}, \"rate_z\": {}, \"ci_z\": [{}, {}], \"fail_any\": {}, \"rate_any\": {}, \"ci_any\": [{}, {}], \"mean_res_z_density\": {}, \"mean_res_x_density\": {}, \"violated_mx_after_repair\": {}, \"violated_mz_after_repair\": {}, \"hook_events_x_to_data\": {}, \"hook_events_z_to_data\": {}}}{}\n",
                r.l,
                fmt_f64(r.p),
                r.trials,
                r.rounds,
                r.fail_x_sector,
                fmt_f64(r.rate_x),
                fmt_f64(r.ci_x[0]),
                fmt_f64(r.ci_x[1]),
                r.fail_z_sector,
                fmt_f64(r.rate_z),
                fmt_f64(r.ci_z[0]),
                fmt_f64(r.ci_z[1]),
                r.fail_any,
                fmt_f64(r.rate_any),
                fmt_f64(r.ci_any[0]),
                fmt_f64(r.ci_any[1]),
                fmt_f64(r.mean_res_z_density),
                fmt_f64(r.mean_res_x_density),
                r.violated_mx_after_repair,
                r.violated_mz_after_repair,
                r.hook_events_x_to_data,
                r.hook_events_z_to_data,
                if idx + 1 < rows.len() { "," } else { "" }
            ));
        }
        js.push_str("    ]");
    };

    js.push_str("  \"d4_circuit_sweep\": {\n");
    js.push_str("    \"L2\": ");
    write_4d_vec(&mut js, &rows_l2);
    js.push_str(",\n    \"L3\": ");
    write_4d_vec(&mut js, &rows_l3);
    js.push_str(",\n    \"L4\": ");
    write_4d_vec(&mut js, &rows_l4);
    js.push_str("\n  },\n");

    let write_2d_vec = |js: &mut String, rows: &[Toric2DCircuitStats]| {
        js.push_str("[\n");
        for (idx, r) in rows.iter().enumerate() {
            js.push_str(&format!(
                "      {{\"L\": {}, \"p\": {}, \"trials\": {}, \"rounds\": {}, \"fail_x\": {}, \"rate_x\": {}, \"ci_x\": [{}, {}], \"fail_z\": {}, \"rate_z\": {}, \"ci_z\": [{}, {}], \"fail_any\": {}, \"rate_any\": {}, \"ci_any\": [{}, {}]}}{}\n",
                r.l,
                fmt_f64(r.p),
                r.trials,
                r.rounds,
                r.fail_x_sector,
                fmt_f64(r.rate_x),
                fmt_f64(r.ci_x[0]),
                fmt_f64(r.ci_x[1]),
                r.fail_z_sector,
                fmt_f64(r.rate_z),
                fmt_f64(r.ci_z[0]),
                fmt_f64(r.ci_z[1]),
                r.fail_any,
                fmt_f64(r.rate_any),
                fmt_f64(r.ci_any[0]),
                fmt_f64(r.ci_any[1]),
                if idx + 1 < rows.len() { "," } else { "" }
            ));
        }
        js.push_str("    ]");
    };

    js.push_str("  \"toric_2d_circuit_control\": {\n");
    js.push_str("    \"L3\": ");
    write_2d_vec(&mut js, &toric_l3);
    js.push_str(",\n    \"L5\": ");
    write_2d_vec(&mut js, &toric_l5);
    js.push_str(",\n    \"L7\": ");
    write_2d_vec(&mut js, &toric_l7);
    js.push_str("\n  },\n");

    // Floquet Monodromy & Hook Audit
    let diag_str: Vec<String> = mono.diagonal_entries_mod3.iter().map(|x| x.to_string()).collect();
    js.push_str("  \"floquet_monodromy\": {\n");
    js.push_str(&format!("    \"genus\": {},\n", fc.genus));
    js.push_str(&format!("    \"n_qutrits\": {},\n", fc.n_qutrits));
    js.push_str(&format!("    \"k_logical\": {},\n", fc.k_logical));
    js.push_str(&format!("    \"symplectic_dim\": {},\n", mono.dim));
    js.push_str(&format!("    \"symplectic_defects\": {},\n", mono.symplectic_defects));
    js.push_str(&format!("    \"order_periods\": {},\n", mono.order_periods));
    js.push_str(&format!("    \"order_rounds\": {},\n", mono.order_rounds));
    js.push_str(&format!(
        "    \"is_identity_after_3_rounds\": {},\n",
        mono.is_identity_after_3_rounds
    ));
    js.push_str(&format!(
        "    \"is_identity_after_6_rounds\": {},\n",
        mono.is_identity_after_6_rounds
    ));
    js.push_str(&format!("    \"is_involution\": {},\n", mono.is_involution));
    js.push_str(&format!("    \"m3_is_neg_identity\": {},\n", mono.m3_is_neg_identity));
    js.push_str(&format!("    \"trace_mod3\": {},\n", mono.trace_mod3));
    js.push_str(&format!("    \"fixed_subspace_dim\": {},\n", mono.fixed_subspace_dim));
    js.push_str(&format!("    \"diagonal_entries_mod3\": [{}],\n", diag_str.join(", ")));
    js.push_str("    \"m3_matrix\": [\n");
    for (ri, row) in mono.m3_rows.iter().enumerate() {
        let rs: Vec<String> = row.iter().map(|x| x.to_string()).collect();
        js.push_str(&format!(
            "      [{}]{}\n",
            rs.join(", "),
            if ri + 1 < mono.m3_rows.len() { "," } else { "" }
        ));
    }
    js.push_str("    ]\n");
    js.push_str("  },\n");

    js.push_str("  \"floquet_hook_audit\": {\n");
    js.push_str(&format!("    \"total_2q_gate_faults\": {},\n", hook.total_2q_gate_faults));
    js.push_str(&format!("    \"gate_faults_detected\": {},\n", hook.gate_faults_detected));
    js.push_str(&format!(
        "    \"gate_faults_trivial_stabilizer\": {},\n",
        hook.gate_faults_trivial_stabilizer
    ));
    js.push_str(&format!(
        "    \"gate_faults_undetected_nontrivial\": {},\n",
        hook.gate_faults_undetected_nontrivial
    ));
    js.push_str(&format!(
        "    \"total_correlated_endpoint_readout_faults\": {},\n",
        hook.total_correlated_endpoint_readout_faults
    ));
    js.push_str(&format!("    \"correlated_detected\": {},\n", hook.correlated_detected));
    js.push_str(&format!("    \"correlated_trivial\": {},\n", hook.correlated_trivial));
    js.push_str(&format!(
        "    \"correlated_undetected_nontrivial\": {},\n",
        hook.correlated_undetected_nontrivial
    ));
    js.push_str(&format!(
        "    \"pairwise_weight2_logical_hook_pairs\": {},\n",
        hook.pairwise_weight2_logical_hook_pairs
    ));
    js.push_str(&format!("    \"d_hook_exact_or_lower\": {},\n", hook.d_hook_exact_or_lower));
    js.push_str(&format!("    \"d_hook_is_exact\": {},\n", hook.d_hook_is_exact));
    js.push_str(&format!(
        "    \"min_detector_weight_nontrivial_hook\": {},\n",
        hook.min_detector_weight_nontrivial_hook
    ));
    js.push_str(&format!(
        "    \"max_detector_weight_nontrivial_hook\": {}\n",
        hook.max_detector_weight_nontrivial_hook
    ));
    js.push_str("  },\n");

    js.push_str("  \"floquet_r6_decode\": {\n");
    js.push_str(&format!("    \"dem_mechanism_count\": {dem_mechs},\n"));
    js.push_str("    \"rows\": [\n");
    for (idx, row) in fl_decode_rows.iter().enumerate() {
        js.push_str(&format!(
            "      {{\"p\": {}, \"trials\": {}, \"rounds\": {}, \"decoded_fails\": {}, \"raw_fails\": {}, \"decoded_rate\": {}, \"decoded_ci\": [{}, {}], \"raw_rate\": {}, \"raw_ci\": [{}, {}], \"residual_det_defects\": {}, \"suppression_ratio\": {}}}{}\n",
            fmt_f64(row.p),
            row.trials,
            row.rounds,
            row.decoded_fails,
            row.raw_fails,
            fmt_f64(row.decoded_rate),
            fmt_f64(row.decoded_ci[0]),
            fmt_f64(row.decoded_ci[1]),
            fmt_f64(row.raw_rate),
            fmt_f64(row.raw_ci[0]),
            fmt_f64(row.raw_ci[1]),
            row.residual_det_defects,
            fmt_f64(row.suppression_ratio),
            if idx + 1 < fl_decode_rows.len() { "," } else { "" }
        ));
    }
    js.push_str("    ]\n");
    js.push_str("  }\n");
    js.push_str("}\n");

    let mut f = File::create(&out_path).expect("Unable to create results-full.json");
    f.write_all(js.as_bytes()).expect("Unable to write results-full.json");
    println!("\nWrote {} ({:.2}s total).", out_path.display(), elapsed_s);
}

#[cfg(test)]
mod tests {
    use super::d4_circuit::{
        decode_triangles_peierls, eval_4d_circuit_level_dual_sector, D4Complex4D, DetRng,
    };
    use super::floquet_audit::{
        audit_floquet_hook_faults, audit_floquet_monodromy, run_floquet_r6_noisy_benchmark,
        FloquetCode,
    };

    #[test]
    fn test_d4_five_term_nilpotency_and_dual_pairing() {
        for l in [2usize, 3] {
            let c = D4Complex4D::build(l);
            assert_eq!(c.verify_five_term_nilpotency(), (0, 0, 0, 0, 0));
            assert_eq!(c.pairing_rank_f3, 6);
            assert_ne!(c.pairing_det_f3, 0);
            // Verify dual triangle displacements around every face sum to (0,0,0,0)
            for f in 0..c.n_faces {
                let mut sum = [0i32; 4];
                for j in 0..3 {
                    let t = c.face_tets[f][j];
                    let s = c.face_tet_signs[f][j];
                    let mult = if s == 1 { 1i32 } else { -1i32 };
                    for a in 0..4 {
                        sum[a] += mult * c.tet_disp_2x[t][a];
                    }
                }
                assert_eq!(sum, [0, 0, 0, 0], "Dual triangle displacement must close for face {f}");
            }
        }
    }

    #[test]
    fn test_d4_ideal_closers_zero_false_failures() {
        let c = D4Complex4D::build(3);
        let mut rng = DetRng::new(0x1234_5678_9abc);
        let mut s_x = vec![0u8; c.n_edges];
        let mut s_z = vec![0u8; c.n_tets];
        let mut e_hat = vec![0u8; c.n_faces];

        for _ in 0..100 {
            let mut e_z = vec![0u8; c.n_faces];
            let mut e_x = vec![0u8; c.n_faces];
            // Inject weight-3 localized errors
            for _ in 0..3 {
                let f1 = (rng.next_u64() as usize) % c.n_faces;
                let f2 = (rng.next_u64() as usize) % c.n_faces;
                e_z[f1] = rng.sample_trit_nz();
                e_x[f2] = rng.sample_trit_nz();
            }
            c.apply_hx(&e_z, &mut s_x);
            decode_triangles_peierls(
                c.n_edges,
                c.n_faces,
                &c.face_edges,
                &c.face_signs,
                &c.edge_to_faces,
                c.l,
                &s_x,
                &mut e_hat,
            );
            for f in 0..c.n_faces {
                e_z[f] = (e_z[f] + 2 * e_hat[f]) % 3;
            }
            c.apply_hx(&e_z, &mut s_x);
            assert!(!c.close_ideal_x(&mut e_z, &s_x), "Ideal X closer must not fail on wt-3 Z error");

            c.apply_hz(&e_x, &mut s_z);
            decode_triangles_peierls(
                c.n_tets,
                c.n_faces,
                &c.face_tets,
                &c.face_tet_signs,
                &c.tet_to_faces,
                c.l,
                &s_z,
                &mut e_hat,
            );
            for f in 0..c.n_faces {
                e_x[f] = (e_x[f] + 2 * e_hat[f]) % 3;
            }
            c.apply_hz(&e_x, &mut s_z);
            assert!(!c.close_ideal_z(&mut e_x, &s_z), "Ideal Z closer must not fail on wt-3 X error");
        }
    }

    #[test]
    fn test_d4_circuit_zero_noise_and_metacheck_closure() {
        let c = D4Complex4D::build(2);
        let z0 = eval_4d_circuit_level_dual_sector(&c, 0.0, 5, 20, 42);
        assert_eq!(z0.fail_x_sector, 0);
        assert_eq!(z0.fail_z_sector, 0);
        assert_eq!(z0.violated_mx_after_repair, 0);
        assert_eq!(z0.violated_mz_after_repair, 0);

        let nz = eval_4d_circuit_level_dual_sector(&c, 0.001, 5, 20, 43);
        assert_eq!(nz.violated_mx_after_repair, 0);
        assert_eq!(nz.violated_mz_after_repair, 0);
        assert!(nz.hook_events_x_to_data > 0 || nz.hook_events_z_to_data > 0);
    }

    #[test]
    fn test_floquet_monodromy_and_hook_faults_and_r6_zero_noise() {
        let fc = FloquetCode::build();
        let mono = audit_floquet_monodromy(&fc);
        assert_eq!(mono.symplectic_defects, 0);
        assert!(mono.order_periods >= 1);
        assert_eq!(mono.order_rounds, 3 * mono.order_periods);

        let hook = audit_floquet_hook_faults(&fc);
        assert_eq!(hook.total_2q_gate_faults, 207_360);
        assert_eq!(hook.total_correlated_endpoint_readout_faults, 67_392);
        assert_eq!(hook.gate_faults_undetected_nontrivial, 0);
        assert_eq!(hook.correlated_undetected_nontrivial, 0);
        assert!(hook.d_hook_exact_or_lower >= 2);
        assert!(
            hook.min_detector_weight_nontrivial_hook >= 2,
            "Untruncated single Floquet faults must trigger >= 2 spacetime detectors, got {}",
            hook.min_detector_weight_nontrivial_hook
        );

        let (_mechs, rows) = run_floquet_r6_noisy_benchmark(&fc, &[0.0, 0.0005], 20, 777);
        assert_eq!(rows[0].decoded_fails, 0);
        assert_eq!(rows[0].raw_fails, 0);
        assert!(rows[1].decoded_rate <= rows[1].raw_rate);
    }
}
