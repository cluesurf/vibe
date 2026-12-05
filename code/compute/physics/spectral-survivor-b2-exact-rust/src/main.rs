//! Spectral Survivor Elimination & Exact B_2 Ternary qLDPC Distance Engine.
//! Zero external crates, zero PRNGs, 100% deterministic.

mod b2_qldpc;
mod spectral;

use std::env;
use std::fs::File;
use std::io::{BufWriter, Write};
use std::thread;
use std::time::Instant;

fn format_vec48_json(v: &[u8; 48]) -> String {
    let mut s = String::from("[");
    for (i, &x) in v.iter().enumerate() {
        if i > 0 {
            s.push(',');
        }
        s.push_str(&x.to_string());
    }
    s.push(']');
    s
}

fn main() {
    let args: Vec<String> = env::args().collect();
    let mut full_mode = false;
    let mut b2_only = false;
    let mut spectral_only = false;
    let mut out_path: Option<String> = None;
    let mut n_threads = thread::available_parallelism()
        .map(|n| n.get().min(12))
        .unwrap_or(4);

    let mut i = 1;
    while i < args.len() {
        match args[i].as_str() {
            "--full" => {
                full_mode = true;
                i += 1;
            }
            "--smoke" => {
                full_mode = false;
                i += 1;
            }
            "--b2-only" => {
                b2_only = true;
                i += 1;
            }
            "--spectral-only" => {
                spectral_only = true;
                i += 1;
            }
            "--out" => {
                if i + 1 < args.len() {
                    out_path = Some(args[i + 1].clone());
                    i += 2;
                } else {
                    panic!("--out requires a path argument");
                }
            }
            "--threads" => {
                if i + 1 < args.len() {
                    n_threads = args[i + 1].parse::<usize>().expect("valid thread count").max(1);
                    i += 2;
                } else {
                    panic!("--threads requires a number");
                }
            }
            other => panic!("Unknown argument: {}", other),
        }
    }

    let t_total = Instant::now();
    let mode_str = if full_mode { "full" } else { "smoke" };
    println!(
        "=== spectral-survivor-b2-exact-rust (mode={}, threads={}) ===",
        mode_str, n_threads
    );

    if b2_only {
        let _b2 = b2_qldpc::run_b2_exact_distance(full_mode);
        return;
    }
    if spectral_only {
        let _spec = spectral::run_spectral_survivor_kill(full_mode, n_threads);
        return;
    }

    let (spec, b2) = thread::scope(|s| {
        let h_b2 = s.spawn(|| b2_qldpc::run_b2_exact_distance(full_mode));
        let spec_res = spectral::run_spectral_survivor_kill(full_mode, n_threads);
        let b2_res = h_b2.join().expect("b2 thread panicked");
        (spec_res, b2_res)
    });

    let total_elapsed_ms = t_total.elapsed().as_secs_f64() * 1000.0;
    println!(
        "=== COMPLETE ({:.2}s): L_cert={:.9}, U_{}={:.9}, cubic_killed={}, elim={}/17, d^(0)(B_2) in [{}, {}] ===",
        total_elapsed_ms / 1000.0,
        spec.best_lower_cert_f64,
        spec.upper_depth,
        spec.upper_cert_f64,
        spec.cubic_survivor_killed,
        spec.eliminated_count_vs_u_cert,
        b2.new_lower_bound,
        b2.new_upper_bound
    );

    if let Some(path) = out_path {
        let mut w = BufWriter::new(File::create(&path).expect("create output json"));
        writeln!(w, "{{").unwrap();
        writeln!(w, "  \"mode\": \"{}\",", mode_str).unwrap();
        writeln!(w, "  \"threads\": {},", n_threads).unwrap();
        writeln!(w, "  \"total_elapsed_ms\": {:.3},", total_elapsed_ms).unwrap();
        writeln!(w, "  \"spectral_bracket\": {{").unwrap();
        writeln!(w, "    \"upper_depth\": {},", spec.upper_depth).unwrap();
        writeln!(w, "    \"upper_states\": {},", spec.upper_states).unwrap();
        writeln!(w, "    \"upper_flags\": {},", spec.upper_flags).unwrap();
        writeln!(w, "    \"upper_reg24_ok\": {},", spec.upper_reg24_ok).unwrap();
        writeln!(w, "    \"upper_shells_0_7_ok\": {},", spec.upper_shells_0_7_ok).unwrap();
        writeln!(w, "    \"upper_cert_num\": \"{}\",", spec.upper_cert_num).unwrap();
        writeln!(w, "    \"upper_cert_den\": \"{}\",", spec.upper_cert_den).unwrap();
        writeln!(w, "    \"upper_cert_f64\": {:.12},", spec.upper_cert_f64).unwrap();
        writeln!(w, "    \"neg_ctrl_corrupt_schur_rejected\": {},", spec.neg_ctrl_corrupt_schur_rejected).unwrap();
        writeln!(w, "    \"l1_pair_exact\": {:.12},", spec.l1_pair_exact).unwrap();
        writeln!(w, "    \"l2_triple_exact\": {:.12},", spec.l2_triple_exact).unwrap();
        writeln!(w, "    \"l3_quad_exact\": {:.12},", spec.l3_quad_exact).unwrap();
        writeln!(w, "    \"l4p_split_quads\": {},", spec.l4p_split_quads).unwrap();
        writeln!(w, "    \"l4p_total_states\": {},", spec.l4p_total_states).unwrap();
        writeln!(w, "    \"l4p_total_transitions\": {},", spec.l4p_total_transitions).unwrap();
        writeln!(w, "    \"l4p_mass_fraction_split\": {:.9},", spec.l4p_mass_fraction_split).unwrap();
        writeln!(w, "    \"l4p_lift_parity_err\": {:.6e},", spec.l4p_lift_parity_err).unwrap();
        writeln!(w, "    \"l4p_asymp_exact\": {:.12},", spec.l4p_asymp_exact).unwrap();
        writeln!(w, "    \"l4p_cert_window_k\": {},", spec.l4p_cert_window_k).unwrap();
        writeln!(w, "    \"l4p_cert_m_trunc\": {},", spec.l4p_cert_m_trunc).unwrap();
        writeln!(w, "    \"l4p_finite_cert_f64\": {:.12},", spec.l4p_finite_cert_f64).unwrap();
        writeln!(w, "    \"best_lower_cert_num\": \"{}\",", spec.best_lower_cert_num).unwrap();
        writeln!(w, "    \"best_lower_cert_den\": \"{}\",", spec.best_lower_cert_den).unwrap();
        writeln!(w, "    \"best_lower_cert_f64\": {:.12},", spec.best_lower_cert_f64).unwrap();
        writeln!(w, "    \"cubic_survivor_killed\": {},", spec.cubic_survivor_killed).unwrap();
        writeln!(w, "    \"cubic_survivor_margin\": {:.12},", spec.cubic_survivor_margin).unwrap();
        writeln!(w, "    \"neg_ctrl_cubic_sign_flip_verified\": {},", spec.neg_ctrl_cubic_sign_flip_verified).unwrap();
        writeln!(w, "    \"eliminated_count_vs_u_cert\": {},", spec.eliminated_count_vs_u_cert).unwrap();
        writeln!(w, "    \"survivors_remaining_vs_u_cert\": {},", spec.survivors_remaining_vs_u_cert).unwrap();
        writeln!(w, "    \"external_u7_ref_num\": \"789343379044279\",").unwrap();
        writeln!(w, "    \"external_u7_ref_den\": \"68979860000000\",").unwrap();
        writeln!(w, "    \"eliminated_count_vs_external_u7_ref\": {},", spec.eliminated_count_vs_u7).unwrap();
        writeln!(w, "    \"survivors_remaining_vs_external_u7_ref\": {},", spec.survivors_remaining_vs_u7).unwrap();
        writeln!(w, "    \"elapsed_ms\": {:.3},", spec.elapsed_ms).unwrap();
        writeln!(w, "    \"candidates\": [").unwrap();
        for (idx, &(id, deg, h, root, st_uc, st_u7)) in spec.candidates.iter().enumerate() {
            let comma = if idx + 1 < spec.candidates.len() { "," } else { "" };
            writeln!(
                w,
                "      {{\"id\": {}, \"degree\": {}, \"height\": {}, \"root\": {:.12}, \"status_vs_u_cert\": \"{}\", \"status_vs_external_u7_ref\": \"{}\"}}{}",
                id, deg, h, root, st_uc, st_u7, comma
            )
            .unwrap();
        }
        writeln!(w, "    ]").unwrap();
        writeln!(w, "  }},").unwrap();
        writeln!(w, "  \"b2_qldpc_distance\": {{").unwrap();
        writeln!(w, "    \"b2_docks\": {},", b2.b2_docks).unwrap();
        writeln!(w, "    \"b2_boundary_legs\": {},", b2.b2_boundary_legs).unwrap();
        writeln!(w, "    \"bulk23_rank\": {},", b2.bulk23_rank).unwrap();
        writeln!(w, "    \"bulk23_plus_log_rank\": {},", b2.bulk23_plus_log_rank).unwrap();
        writeln!(w, "    \"n_wt6_stabilizers\": {},", b2.n_wt6_stabilizers).unwrap();
        writeln!(w, "    \"n_wt7_stabilizers\": {},", b2.n_wt7_stabilizers).unwrap();
        writeln!(w, "    \"n_wt8_stabilizers\": {},", b2.n_wt8_stabilizers).unwrap();
        writeln!(w, "    \"min_deg1_cost_nonzero\": {},", b2.min_deg1_cost_nonzero).unwrap();
        writeln!(w, "    \"min_deg2_single_cost\": {},", b2.min_deg2_single_cost).unwrap();
        writeln!(w, "    \"max_deg2_single_cost\": {},", b2.max_deg2_single_cost).unwrap();
        writeln!(w, "    \"min_deg2_double_cost\": {},", b2.min_deg2_double_cost).unwrap();
        writeln!(w, "    \"deg2_double_cost_4_pairs\": {},", b2.deg2_double_cost_4_pairs).unwrap();
        writeln!(w, "    \"deg2_double_cost_5_pairs\": {},", b2.deg2_double_cost_5_pairs).unwrap();
        writeln!(w, "    \"deg2_double_cost_6_pairs\": {},", b2.deg2_double_cost_6_pairs).unwrap();
        writeln!(w, "    \"inactive_c1_eq1_count\": {},", b2.inactive_c1_eq1_count).unwrap();
        writeln!(w, "    \"inactive_c1_eq1_max_c2\": {},", b2.inactive_c1_eq1_max_c2).unwrap();
        writeln!(w, "    \"inactive_dual_t_star_num\": {},", b2.inactive_dual_t_star_num).unwrap();
        writeln!(w, "    \"inactive_dual_t_star_den\": {},", b2.inactive_dual_t_star_den).unwrap();
        writeln!(w, "    \"prior_lower_bound\": {},", b2.prior_lower_bound).unwrap();
        writeln!(w, "    \"prior_upper_bound\": {},", b2.prior_upper_bound).unwrap();
        writeln!(w, "    \"new_lower_bound\": {},", b2.new_lower_bound).unwrap();
        writeln!(w, "    \"new_upper_bound\": {},", b2.new_upper_bound).unwrap();
        writeln!(w, "    \"lower_by_w0\": [").unwrap();
        for (idx, &(w0, me, lb)) in b2.lower_by_w0.iter().enumerate() {
            let comma = if idx + 1 < b2.lower_by_w0.len() { "," } else { "" };
            writeln!(
                w,
                "      {{\"w0\": {}, \"max_edges\": {}, \"proven_lower\": {}}}{}",
                w0, me, lb, comma
            )
            .unwrap();
        }
        writeln!(w, "    ],").unwrap();
        writeln!(w, "    \"best_origin_wt\": {},", b2.best_origin_wt).unwrap();
        writeln!(w, "    \"best_origin_edges\": {},", b2.best_origin_edges).unwrap();
        writeln!(w, "    \"best_origin_vec\": {},", format_vec48_json(&b2.best_origin_vec)).unwrap();
        writeln!(w, "    \"best_s1_vecs\": [").unwrap();
        for (idx, (a, v)) in b2.best_s1_vecs.iter().enumerate() {
            let comma = if idx + 1 < b2.best_s1_vecs.len() { "," } else { "" };
            writeln!(
                w,
                "      {{\"slot\": {}, \"vec\": {}}}{}",
                a,
                format_vec48_json(v),
                comma
            )
            .unwrap();
        }
        writeln!(w, "    ],").unwrap();
        writeln!(w, "    \"best_s2_deg1_active\": {},", b2.best_s2_deg1_active).unwrap();
        writeln!(w, "    \"best_s2_deg2_single_active\": {},", b2.best_s2_deg2_single_active).unwrap();
        writeln!(w, "    \"best_s2_deg2_double_active\": {},", b2.best_s2_deg2_double_active).unwrap();
        writeln!(w, "    \"best_s2_deg2_cost4\": {},", b2.best_s2_deg2_cost4).unwrap();
        writeln!(w, "    \"best_s2_deg2_cost5\": {},", b2.best_s2_deg2_cost5).unwrap();
        writeln!(w, "    \"best_s2_deg2_cost6\": {},", b2.best_s2_deg2_cost6).unwrap();
        writeln!(w, "    \"full_481_contraction_verified\": {},", b2.full_481_contraction_verified).unwrap();
        writeln!(w, "    \"full_481_all_stabilizers_verified\": {},", b2.full_481_all_stabilizers_verified).unwrap();
        writeln!(w, "    \"full_481_nontrivial_anticommute_verified\": {},", b2.full_481_nontrivial_anticommute_verified).unwrap();
        writeln!(w, "    \"neg_ctrl_corrupted_rejected\": {},", b2.neg_ctrl_corrupted_rejected).unwrap();
        writeln!(w, "    \"neg_ctrl_trivial_stab_rejected\": {},", b2.neg_ctrl_trivial_stab_rejected).unwrap();
        writeln!(w, "    \"elapsed_ms\": {:.3}", b2.elapsed_ms).unwrap();
        writeln!(w, "  }}").unwrap();
        writeln!(w, "}}").unwrap();
        println!("Wrote JSON report to {}", path);
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_bigint_cubic_sign_flip() {
        let coeffs = [3i64, -3, 3, -1];
        let lo = spectral::BigUint::from_u64(11_442_493_334);
        let hi = spectral::BigUint::from_u64(11_442_493_335);
        let den = spectral::BigUint::from_u64(1_000_000_000);
        assert_eq!(spectral::poly_sign_at_rat_big(&coeffs, &lo, &den), -1);
        assert_eq!(spectral::poly_sign_at_rat_big(&coeffs, &hi, &den), 1);
    }

    #[test]
    fn test_b2_smoke_and_negative_controls() {
        let rep = b2_qldpc::run_b2_exact_distance(false);
        assert_eq!(rep.b2_docks, 481);
        assert_eq!(rep.b2_boundary_legs, 10392);
        assert_eq!(rep.n_wt6_stabilizers, 104);
        assert!(rep.new_lower_bound > 104);
        assert!(rep.new_upper_bound <= 176);
        assert!(rep.new_lower_bound <= rep.new_upper_bound);
        assert!(rep.full_481_contraction_verified);
        assert!(rep.full_481_all_stabilizers_verified);
        assert!(rep.full_481_nontrivial_anticommute_verified);
        assert!(rep.neg_ctrl_corrupted_rejected);
        assert!(rep.neg_ctrl_trivial_stab_rejected);
    }

    #[test]
    fn test_spectral_smoke_and_lift_parity() {
        let spec = spectral::run_spectral_survivor_kill(false, 4);
        assert!(spec.upper_reg24_ok);
        assert!(spec.upper_shells_0_7_ok);
        assert!(spec.neg_ctrl_corrupt_schur_rejected);
        assert!(spec.neg_ctrl_cubic_sign_flip_verified);
        assert!(spec.l4p_lift_parity_err < 1e-10);
        assert!(spec.best_lower_cert_f64 > 11.43);
        assert!(spec.best_lower_cert_f64 < spec.upper_cert_f64);
    }

    #[test]
    fn test_strict_ulp_outward_rounding() {
        assert_eq!(spectral::next_down_nonneg(0.0), 0.0);
        assert_eq!(spectral::next_up_nonneg(0.0), f64::from_bits(1));
        let lo = spectral::div_lo(1.0, 3.0);
        let hi = spectral::div_hi(1.0, 3.0);
        assert!(lo < 1.0 / 3.0 && 1.0 / 3.0 < hi);
        assert!(spectral::mul_lo(lo, 3.0) < 1.0 && spectral::mul_hi(hi, 3.0) > 1.0);
        let s2 = spectral::sqrt_lo(2.0);
        assert!(spectral::mul_hi(s2, s2) <= 2.0);
    }
}
