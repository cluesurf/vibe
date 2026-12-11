//! Spectral Survivor Elimination & Exact B_2 Ternary qLDPC Distance Engine.
//! Zero PRNGs, 100% deterministic.

#![forbid(unsafe_code)]
#![deny(warnings)]

mod b2_qldpc;
mod spectral;

use base::json::to_pretty_json_deterministic;
use clap::Parser;
use serde_json::json;
use std::fs;
use std::thread;
use std::time::Instant;

/// CLI flags (`--mode smoke|full`, `--smoke`, `--full`, `--b2-only`, `--spectral-only`, `--out`, `--threads`).
#[derive(Parser, Debug)]
struct CliArgs {
    #[arg(long)]
    full: bool,
    #[arg(long)]
    smoke: bool,
    #[arg(long)]
    mode: Option<String>,
    #[arg(long)]
    b2_only: bool,
    #[arg(long)]
    spectral_only: bool,
    #[arg(long)]
    out: Option<String>,
    #[arg(long)]
    threads: Option<usize>,
}

fn main() {
    let args = CliArgs::parse();
    let full_mode = if args.full {
        true
    } else if args.smoke {
        false
    } else if let Some(ref m) = args.mode {
        match m.as_str() {
            "full" => true,
            "smoke" => false,
            other => panic!("Unknown --mode: {}", other),
        }
    } else {
        false
    };
    let b2_only = args.b2_only;
    let spectral_only = args.spectral_only;
    let out_path = args.out;
    let n_threads = args
        .threads
        .map(|n| n.max(1))
        .unwrap_or_else(|| {
            thread::available_parallelism()
                .map(|n| n.get().min(12))
                .unwrap_or(4)
        });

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

    let (spec, b2) = rayon::join(
        || spectral::run_spectral_survivor_kill(full_mode, n_threads),
        || b2_qldpc::run_b2_exact_distance(full_mode),
    );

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
        let candidates: Vec<_> = spec
            .candidates
            .iter()
            .map(|&(id, deg, h, root, st_uc, st_u7)| {
                json!({
                    "id": id,
                    "degree": deg,
                    "height": h,
                    "root": root,
                    "status_vs_u_cert": st_uc,
                    "status_vs_external_u7_ref": st_u7,
                })
            })
            .collect();
        let spectral_bracket = json!({
            "upper_depth": spec.upper_depth,
            "upper_states": spec.upper_states,
            "upper_flags": spec.upper_flags,
            "upper_reg24_ok": spec.upper_reg24_ok,
            "upper_shells_0_7_ok": spec.upper_shells_0_7_ok,
            "upper_cert_num": spec.upper_cert_num,
            "upper_cert_den": spec.upper_cert_den,
            "upper_cert_f64": spec.upper_cert_f64,
            "neg_ctrl_corrupt_schur_rejected": spec.neg_ctrl_corrupt_schur_rejected,
            "l1_pair_exact": spec.l1_pair_exact,
            "l2_triple_exact": spec.l2_triple_exact,
            "l3_quad_exact": spec.l3_quad_exact,
            "l4p_split_quads": spec.l4p_split_quads,
            "l4p_total_states": spec.l4p_total_states,
            "l4p_total_transitions": spec.l4p_total_transitions,
            "l4p_mass_fraction_split": spec.l4p_mass_fraction_split,
            "l4p_lift_parity_err": spec.l4p_lift_parity_err,
            "l4p_asymp_exact": spec.l4p_asymp_exact,
            "l4p_cert_window_k": spec.l4p_cert_window_k,
            "l4p_cert_m_trunc": spec.l4p_cert_m_trunc,
            "l4p_finite_cert_f64": spec.l4p_finite_cert_f64,
            "best_lower_cert_num": spec.best_lower_cert_num,
            "best_lower_cert_den": spec.best_lower_cert_den,
            "best_lower_cert_f64": spec.best_lower_cert_f64,
            "cubic_survivor_killed": spec.cubic_survivor_killed,
            "cubic_survivor_margin": spec.cubic_survivor_margin,
            "neg_ctrl_cubic_sign_flip_verified": spec.neg_ctrl_cubic_sign_flip_verified,
            "eliminated_count_vs_u_cert": spec.eliminated_count_vs_u_cert,
            "survivors_remaining_vs_u_cert": spec.survivors_remaining_vs_u_cert,
            "external_u7_ref_num": "789343379044279",
            "external_u7_ref_den": "68979860000000",
            "eliminated_count_vs_external_u7_ref": spec.eliminated_count_vs_u7,
            "survivors_remaining_vs_external_u7_ref": spec.survivors_remaining_vs_u7,
            "elapsed_ms": spec.elapsed_ms,
            "candidates": candidates,
        });
        let lower_by_w0: Vec<_> = b2
            .lower_by_w0
            .iter()
            .map(|&(w0, me, lb)| {
                json!({
                    "w0": w0,
                    "max_edges": me,
                    "proven_lower": lb,
                })
            })
            .collect();
        let best_s1_vecs: Vec<_> = b2
            .best_s1_vecs
            .iter()
            .map(|(a, v)| {
                json!({
                    "slot": a,
                    "vec": v.as_slice(),
                })
            })
            .collect();
        let b2_qldpc_distance = json!({
            "b2_docks": b2.b2_docks,
            "b2_boundary_legs": b2.b2_boundary_legs,
            "bulk23_rank": b2.bulk23_rank,
            "bulk23_plus_log_rank": b2.bulk23_plus_log_rank,
            "n_wt6_stabilizers": b2.n_wt6_stabilizers,
            "n_wt7_stabilizers": b2.n_wt7_stabilizers,
            "n_wt8_stabilizers": b2.n_wt8_stabilizers,
            "min_deg1_cost_nonzero": b2.min_deg1_cost_nonzero,
            "min_deg2_single_cost": b2.min_deg2_single_cost,
            "max_deg2_single_cost": b2.max_deg2_single_cost,
            "min_deg2_double_cost": b2.min_deg2_double_cost,
            "deg2_double_cost_4_pairs": b2.deg2_double_cost_4_pairs,
            "deg2_double_cost_5_pairs": b2.deg2_double_cost_5_pairs,
            "deg2_double_cost_6_pairs": b2.deg2_double_cost_6_pairs,
            "inactive_c1_eq1_count": b2.inactive_c1_eq1_count,
            "inactive_c1_eq1_max_c2": b2.inactive_c1_eq1_max_c2,
            "inactive_dual_t_star_num": b2.inactive_dual_t_star_num,
            "inactive_dual_t_star_den": b2.inactive_dual_t_star_den,
            "prior_lower_bound": b2.prior_lower_bound,
            "prior_upper_bound": b2.prior_upper_bound,
            "new_lower_bound": b2.new_lower_bound,
            "new_upper_bound": b2.new_upper_bound,
            "lower_by_w0": lower_by_w0,
            "best_origin_wt": b2.best_origin_wt,
            "best_origin_edges": b2.best_origin_edges,
            "best_origin_vec": b2.best_origin_vec.as_slice(),
            "best_s1_vecs": best_s1_vecs,
            "best_s2_deg1_active": b2.best_s2_deg1_active,
            "best_s2_deg2_single_active": b2.best_s2_deg2_single_active,
            "best_s2_deg2_double_active": b2.best_s2_deg2_double_active,
            "best_s2_deg2_cost4": b2.best_s2_deg2_cost4,
            "best_s2_deg2_cost5": b2.best_s2_deg2_cost5,
            "best_s2_deg2_cost6": b2.best_s2_deg2_cost6,
            "full_481_contraction_verified": b2.full_481_contraction_verified,
            "full_481_all_stabilizers_verified": b2.full_481_all_stabilizers_verified,
            "full_481_nontrivial_anticommute_verified": b2.full_481_nontrivial_anticommute_verified,
            "neg_ctrl_corrupted_rejected": b2.neg_ctrl_corrupted_rejected,
            "neg_ctrl_trivial_stab_rejected": b2.neg_ctrl_trivial_stab_rejected,
            "elapsed_ms": b2.elapsed_ms,
        });
        let payload = json!({
            "mode": mode_str,
            "threads": n_threads,
            "total_elapsed_ms": total_elapsed_ms,
            "spectral_bracket": spectral_bracket,
            "b2_qldpc_distance": b2_qldpc_distance,
        });
        let json = to_pretty_json_deterministic(&payload).expect("serialize output json");
        fs::write(&path, json).expect("write output json");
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
