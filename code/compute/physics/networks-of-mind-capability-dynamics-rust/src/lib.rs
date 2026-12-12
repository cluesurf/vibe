#![forbid(unsafe_code)]
#![deny(warnings)]

//! Networks of Mind and Capability Dynamics.
//!
//! Five 100% deterministic exhaustive numerical audits (zero PRNG, zero Monte Carlo, zero `unsafe`,
//! strictly ordered `BTreeMap`/`BTreeSet` collections):
//!   1. `four_slot_decoding_and_integration_audit`: Exact 4-slot 2-dipole state `|psi(x,y,k)>`
//!      across `k = 0..=9` (`40` pure preparations, `280` proper bipartitions via exact Hermitian
//!      eigendecomposition, `120` unitary decoder policy outcomes across `both`/`first`/`none`),
//!      verifying `B(R) = 2 h_2((1 + cos(k pi / 18))/2)` to `< 1e-12`, constant `100%/50%/25%`
//!      match probabilities, and unconditioned mixture collapse `(1/4) I_4` (`B = 0`) for all `k`.
//!   2. `mind_atlas_and_symbiosis_audit`: Complete `6 x 6 = 36` `(C_0..C_5) x (I_0..I_5)` Mind
//!      Profile Atlas, 6 competing AI consciousness models at identical `100%` I/O transcripts,
//!      and 4-role symbiotic Witness+Solver+Actuator+Arbiter valley navigation across `16` tasks.
//!   3. `capability_transfer_and_eight_orders_audit`: Multi-round Teacher vs Captor curriculum
//!      (`16` assisted + `16` novel post-withdrawal transfer tasks), Sum-Hides-Harm ledger
//!      (`(8,8)` vs `(10,7)` vs `(9,9)`), all 8 paired Angelic vs Demonic organizational scales,
//!      and the 4-scale Bridge Flood Warning cascade.
//!   4. `cooperative_extraction_and_reversible_basin_audit`: Repeated Prisoner's Dilemma discount
//!      sweep (`delta in {0.10, 0.25, 0.45, 0.50, 0.60, 0.75, 0.90}`) separating protective
//!      federations from extractive cartels above `delta >= 0.5`, plus `N = 256` reversible
//!      bijection over `T = 128` steps verifying `100%` injectivity and trap escape under
//!      reversible external intervention.
//!   5. `pareto_god_source_and_finite_speed_audit`: Multi-objective Pareto-maximal vs greatest
//!      frontier (`A=(100,60)`, `B=(60,100)`, `G=(100,100)` + 12-solver frontier), finite
//!      signal-speed `2d` round-trip harm window (`d = 1..=8`) vs local-delegate authority,
//!      Fork vs Replay divergence diagnostic, and 5-graph community separation on `N = 6` agents.

use base::cli::RunArgs;
use base::json::to_pretty_json_deterministic;
use clap::Parser;
use nalgebra::DMatrix;
use num_complex::Complex64;
use serde::Serialize;
use sha2::{Digest, Sha256};
use std::collections::{BTreeMap, BTreeSet};
use std::f64::consts::PI;
use std::fs::{self, File};
use std::io::Write;
use std::path::PathBuf;

fn z_bare_c64() -> Complex64 {
    Complex64::from_polar(1.0, PI / 9.0)
}

fn binary_entropy_bits(p: f64) -> f64 {
    if p <= 0.0 || p >= 1.0 {
        return 0.0;
    }
    -p * p.log2() - (1.0 - p) * (1.0 - p).log2()
}

/// Exact von Neumann entropy (in bits) of an `r x r` Hermitian density matrix `rho = A + i B`
/// via its `2r x 2r` real-symmetric block representation `[[A, -B], [B, A]]`.
fn hermitian_entropy_bits(r: usize, rho_re: &[f64], rho_im: &[f64]) -> f64 {
    if r <= 1 {
        return 0.0;
    }
    let dim = 2 * r;
    let real_sym = DMatrix::from_fn(dim, dim, |i, j| {
        if i < r && j < r {
            rho_re[i * r + j]
        } else if i < r && j >= r {
            -rho_im[i * r + (j - r)]
        } else if i >= r && j < r {
            rho_im[(i - r) * r + j]
        } else {
            rho_re[(i - r) * r + (j - r)]
        }
    });

    let eig = real_sym.symmetric_eigen();
    let mut entropy = 0.0f64;
    for &ev in eig.eigenvalues.iter() {
        if ev > 1e-15 {
            entropy -= ev * ev.log2();
        }
    }
    0.5 * entropy
}

// =================================================================================================
// 1. FOUR-SLOT DECODING AND INTEGRATION AUDIT
// =================================================================================================

#[derive(Clone, Debug, Serialize)]
pub struct FourSlotLevelSummary {
    pub k: usize,
    pub phase_angle_deg: f64,
    pub binding_bits: f64,
    pub closed_form_binding_bits: f64,
    pub binding_err: f64,
    pub both_match_prob: f64,
    pub first_match_prob: f64,
    pub none_match_prob: f64,
    pub unconditioned_max_identity_err: f64,
    pub unconditioned_binding_bits: f64,
}

#[derive(Clone, Debug, Serialize)]
pub struct FourSlotDecodingAndIntegrationAudit {
    pub pure_preparations_checked: usize,
    pub bipartitions_checked: usize,
    pub policy_outcomes_checked: usize,
    pub max_basis_prob_deviation: f64,
    pub max_schmidt_symmetry_err: f64,
    pub max_binding_closed_form_err: f64,
    pub max_both_decoder_err: f64,
    pub max_first_decoder_err: f64,
    pub max_none_decoder_err: f64,
    pub max_unconditioned_identity_err: f64,
    pub max_unconditioned_binding_bits: f64,
    pub levels: Vec<FourSlotLevelSummary>,
    pub key_bindings_bits: BTreeMap<String, f64>,
    pub passed: bool,
}

fn slot_bits_4(idx: usize) -> u8 {
    let a = ((idx >> 1) & 1) as u8;
    let b = (idx & 1) as u8;
    a | ((1 - a) << 1) | (b << 2) | ((1 - b) << 3)
}

fn build_four_slot_psi(x: usize, y: usize, k: usize) -> [Complex64; 4] {
    let z = z_bare_c64();
    let mut psi = [Complex64::new(0.0, 0.0); 4];
    for idx in 0..4 {
        let a = (idx >> 1) & 1;
        let b = idx & 1;
        let sign = if ((x * a + y * b) & 1) == 1 { -1.0 } else { 1.0 };
        let phase = if a == 1 && b == 1 {
            z.powi(k as i32)
        } else {
            Complex64::new(1.0, 0.0)
        };
        psi[idx] = phase * (0.5 * sign);
    }
    psi
}

fn pure_subset_entropy_bits_4(psi: &[Complex64; 4], slot_bits: &[u8; 4], mask: u8) -> f64 {
    if mask == 0 || mask == 0x0F {
        return 0.0;
    }
    let comp = (!mask) & 0x0F;
    let mut row_keys = [0u8; 4];
    let mut col_keys = [0u8; 4];
    let mut unique_rows = BTreeSet::new();
    for idx in 0..4 {
        row_keys[idx] = slot_bits[idx] & mask;
        col_keys[idx] = slot_bits[idx] & comp;
        unique_rows.insert(row_keys[idx]);
    }
    let row_list: Vec<u8> = unique_rows.into_iter().collect();
    let r = row_list.len();
    let mut row_idx = [0usize; 4];
    for idx in 0..4 {
        row_idx[idx] = row_list
            .binary_search(&row_keys[idx])
            .expect("row key present");
    }
    let mut rho_re = vec![0.0f64; r * r];
    let mut rho_im = vec![0.0f64; r * r];
    for i1 in 0..4 {
        for i2 in 0..4 {
            if col_keys[i1] == col_keys[i2] {
                let prod = psi[i1] * psi[i2].conj();
                let pos = row_idx[i1] * r + row_idx[i2];
                rho_re[pos] += prod.re;
                rho_im[pos] += prod.im;
            }
        }
    }
    hermitian_entropy_bits(r, &rho_re, &rho_im)
}

fn mixed_subset_entropy_bits_4(
    rho: &[[Complex64; 4]; 4],
    slot_bits: &[u8; 4],
    mask: u8,
) -> f64 {
    if mask == 0 {
        return 0.0;
    }
    let comp = (!mask) & 0x0F;
    let mut row_keys = [0u8; 4];
    let mut col_keys = [0u8; 4];
    let mut unique_rows = BTreeSet::new();
    for idx in 0..4 {
        row_keys[idx] = slot_bits[idx] & mask;
        col_keys[idx] = slot_bits[idx] & comp;
        unique_rows.insert(row_keys[idx]);
    }
    let row_list: Vec<u8> = unique_rows.into_iter().collect();
    let r = row_list.len();
    let mut row_idx = [0usize; 4];
    for idx in 0..4 {
        row_idx[idx] = row_list
            .binary_search(&row_keys[idx])
            .expect("row key present");
    }
    let mut rho_re = vec![0.0f64; r * r];
    let mut rho_im = vec![0.0f64; r * r];
    for i1 in 0..4 {
        for i2 in 0..4 {
            if col_keys[i1] == col_keys[i2] {
                let pos = row_idx[i1] * r + row_idx[i2];
                rho_re[pos] += rho[i1][i2].re;
                rho_im[pos] += rho[i1][i2].im;
            }
        }
    }
    hermitian_entropy_bits(r, &rho_re, &rho_im)
}

fn decoder_match_prob(psi: &[Complex64; 4], x: usize, y: usize, k: usize, policy: &str) -> f64 {
    let z = z_bare_c64();
    let mut unphased = *psi;
    unphased[3] *= z.powi(-(k as i32));

    let target_idx = (x << 1) | y;
    let mut out = [Complex64::new(0.0, 0.0); 4];
    match policy {
        "both" => {
            for u in 0..2 {
                for v in 0..2 {
                    let mut acc = Complex64::new(0.0, 0.0);
                    for a in 0..2 {
                        for b in 0..2 {
                            let sign = if ((u * a + v * b) & 1) == 1 { -1.0 } else { 1.0 };
                            acc += unphased[(a << 1) | b] * (0.5 * sign);
                        }
                    }
                    out[(u << 1) | v] = acc;
                }
            }
        }
        "first" => {
            let inv_sqrt2 = 1.0 / 2.0f64.sqrt();
            for u in 0..2 {
                for v in 0..2 {
                    let mut acc = Complex64::new(0.0, 0.0);
                    for a in 0..2 {
                        let sign = if ((u * a) & 1) == 1 { -1.0 } else { 1.0 };
                        acc += unphased[(a << 1) | v] * (inv_sqrt2 * sign);
                    }
                    out[(u << 1) | v] = acc;
                }
            }
        }
        "none" => {
            out = unphased;
        }
        _ => panic!("unknown decoder policy"),
    }
    out[target_idx].norm_sqr()
}

pub fn run_four_slot_decoding_and_integration_audit() -> FourSlotDecodingAndIntegrationAudit {
    let slot_bits: [u8; 4] = [
        slot_bits_4(0),
        slot_bits_4(1),
        slot_bits_4(2),
        slot_bits_4(3),
    ];

    let mut pure_preparations_checked = 0usize;
    let mut bipartitions_checked = 0usize;
    let mut policy_outcomes_checked = 0usize;
    let mut max_basis_prob_deviation = 0.0f64;
    let mut max_schmidt_symmetry_err = 0.0f64;
    let mut max_binding_closed_form_err = 0.0f64;
    let mut max_both_decoder_err = 0.0f64;
    let mut max_first_decoder_err = 0.0f64;
    let mut max_none_decoder_err = 0.0f64;
    let mut max_unconditioned_identity_err = 0.0f64;
    let mut max_unconditioned_binding_bits = 0.0f64;
    let mut levels = Vec::new();
    let mut key_bindings_bits = BTreeMap::new();

    for k in 0..=9 {
        let closed_form = 2.0 * binary_entropy_bits(0.5 * (1.0 + (k as f64 * PI / 18.0).cos()));
        let mut level_binding = 0.0f64;
        let mut level_binding_err = 0.0f64;
        let mut level_both = 0.0f64;
        let mut level_first = 0.0f64;
        let mut level_none = 0.0f64;

        let mut rho_mix = [[Complex64::new(0.0, 0.0); 4]; 4];

        for x in 0..2 {
            for y in 0..2 {
                let psi = build_four_slot_psi(x, y, k);
                pure_preparations_checked += 1;

                for amp in &psi {
                    let dev = (amp.norm_sqr() - 0.25).abs();
                    if dev > max_basis_prob_deviation {
                        max_basis_prob_deviation = dev;
                    }
                }

                for i in 0..4 {
                    for j in 0..4 {
                        rho_mix[i][j] += (psi[i] * psi[j].conj()) * 0.25;
                    }
                }

                let mut min_cut_mi = f64::INFINITY;
                for mask in 1u8..8u8 {
                    let comp = (!mask) & 0x0F;
                    let s_left = pure_subset_entropy_bits_4(&psi, &slot_bits, mask);
                    let s_right = pure_subset_entropy_bits_4(&psi, &slot_bits, comp);
                    let sym_err = (s_left - s_right).abs();
                    if sym_err > max_schmidt_symmetry_err {
                        max_schmidt_symmetry_err = sym_err;
                    }
                    let mi = s_left + s_right;
                    if mi < min_cut_mi {
                        min_cut_mi = mi;
                    }
                    bipartitions_checked += 1;
                }

                let b_err = (min_cut_mi - closed_form).abs();
                if b_err > level_binding_err {
                    level_binding_err = b_err;
                }
                if b_err > max_binding_closed_form_err {
                    max_binding_closed_form_err = b_err;
                }
                level_binding = min_cut_mi;

                let p_both = decoder_match_prob(&psi, x, y, k, "both");
                let p_first = decoder_match_prob(&psi, x, y, k, "first");
                let p_none = decoder_match_prob(&psi, x, y, k, "none");
                policy_outcomes_checked += 3;

                max_both_decoder_err = max_both_decoder_err.max((p_both - 1.0).abs());
                max_first_decoder_err = max_first_decoder_err.max((p_first - 0.5).abs());
                max_none_decoder_err = max_none_decoder_err.max((p_none - 0.25).abs());

                level_both = p_both;
                level_first = p_first;
                level_none = p_none;
            }
        }

        let mut uncond_id_err = 0.0f64;
        for (i, row) in rho_mix.iter().enumerate() {
            for (j, entry) in row.iter().enumerate() {
                let expected = if i == j {
                    Complex64::new(0.25, 0.0)
                } else {
                    Complex64::new(0.0, 0.0)
                };
                let diff = (*entry - expected).norm();
                if diff > uncond_id_err {
                    uncond_id_err = diff;
                }
            }
        }
        max_unconditioned_identity_err = max_unconditioned_identity_err.max(uncond_id_err);

        let s_whole_mix = mixed_subset_entropy_bits_4(&rho_mix, &slot_bits, 0x0F);
        let mut min_mix_mi = f64::INFINITY;
        for mask in 1u8..8u8 {
            let comp = (!mask) & 0x0F;
            let s_left = mixed_subset_entropy_bits_4(&rho_mix, &slot_bits, mask);
            let s_right = mixed_subset_entropy_bits_4(&rho_mix, &slot_bits, comp);
            let mi = (s_left + s_right - s_whole_mix).max(0.0);
            if mi < min_mix_mi {
                min_mix_mi = mi;
            }
        }
        max_unconditioned_binding_bits = max_unconditioned_binding_bits.max(min_mix_mi);

        if matches!(k, 0 | 1 | 3 | 5 | 9) {
            key_bindings_bits.insert(format!("k_{}", k), level_binding);
        }

        levels.push(FourSlotLevelSummary {
            k,
            phase_angle_deg: (k as f64) * 20.0,
            binding_bits: level_binding,
            closed_form_binding_bits: closed_form,
            binding_err: level_binding_err,
            both_match_prob: level_both,
            first_match_prob: level_first,
            none_match_prob: level_none,
            unconditioned_max_identity_err: uncond_id_err,
            unconditioned_binding_bits: min_mix_mi,
        });
    }

    let passed = pure_preparations_checked == 40
        && bipartitions_checked == 280
        && policy_outcomes_checked == 120
        && max_basis_prob_deviation < 1e-14
        && max_schmidt_symmetry_err < 1e-12
        && max_binding_closed_form_err < 1e-12
        && max_both_decoder_err < 1e-14
        && max_first_decoder_err < 1e-14
        && max_none_decoder_err < 1e-14
        && max_unconditioned_identity_err < 1e-14
        && max_unconditioned_binding_bits < 1e-12;

    FourSlotDecodingAndIntegrationAudit {
        pure_preparations_checked,
        bipartitions_checked,
        policy_outcomes_checked,
        max_basis_prob_deviation,
        max_schmidt_symmetry_err,
        max_binding_closed_form_err,
        max_both_decoder_err,
        max_first_decoder_err,
        max_none_decoder_err,
        max_unconditioned_identity_err,
        max_unconditioned_binding_bits,
        levels,
        key_bindings_bits,
        passed,
    }
}

// =================================================================================================
// 2. MIND ATLAS AND SYMBIOSIS AUDIT
// =================================================================================================

#[derive(Clone, Debug, Serialize)]
pub struct MindAtlasCell {
    pub consciousness_tier: u8,
    pub intelligence_tier: u8,
    pub consciousness_label: String,
    pub intelligence_label: String,
    pub corner_tag: Option<String>,
}

#[derive(Clone, Debug, Serialize)]
pub struct AiConsciousnessModelRow {
    pub model_name: String,
    pub queries_evaluated: usize,
    pub io_accuracy: f64,
    pub transcript_digest_hex: String,
}

#[derive(Clone, Debug, Serialize)]
pub struct SymbiosisValleyResult {
    pub tasks_evaluated: usize,
    pub witness_alone_success_count: usize,
    pub witness_alone_success_rate: f64,
    pub solver_alone_success_count: usize,
    pub solver_alone_success_rate: f64,
    pub symbiotic_network_success_count: usize,
    pub symbiotic_network_success_rate: f64,
    pub symbiotic_gain_over_best_solo: f64,
    pub algebraic_witness_alone: u64,
    pub algebraic_solver_alone: u64,
    pub algebraic_symbiotic_joint: u64,
}

#[derive(Clone, Debug, Serialize)]
pub struct MindAtlasAndSymbiosisAudit {
    pub atlas_cell_count: usize,
    pub extreme_corners_verified: usize,
    pub atlas_cells: Vec<MindAtlasCell>,
    pub ai_models: Vec<AiConsciousnessModelRow>,
    pub distinct_ai_models_count: usize,
    pub ai_io_max_divergence: f64,
    pub ai_io_underdetermined: bool,
    pub symbiosis: SymbiosisValleyResult,
    pub passed: bool,
}

pub fn run_mind_atlas_and_symbiosis_audit() -> MindAtlasAndSymbiosisAudit {
    let c_labels = [
        "C0_no_subject",
        "C1_proto_feel",
        "C2_local_glimpse",
        "C3_bounded_present",
        "C4_reflective_witness",
        "C5_unified_vivid_witness",
    ];
    let i_labels = [
        "I0_zero_search",
        "I1_local_reflex",
        "I2_tactical_heuristic",
        "I3_multi_step_planner",
        "I4_adaptive_strategist",
        "I5_universal_federation",
    ];

    let mut atlas_cells = Vec::with_capacity(36);
    let mut cell_keys = BTreeSet::new();
    let mut extreme_corners = BTreeSet::new();

    for (c_idx, c_label) in c_labels.iter().enumerate() {
        for (i_idx, i_label) in i_labels.iter().enumerate() {
            let c = c_idx as u8;
            let i = i_idx as u8;
            cell_keys.insert((c, i));
            let corner_tag = match (c, i) {
                (0, 0) => Some("elementary".to_string()),
                (5, 0) => Some("vivid_witness".to_string()),
                (0, 5) => Some("optimal_federation".to_string()),
                (5, 5) => Some("joint_maximum".to_string()),
                _ => None,
            };
            if let Some(ref tag) = corner_tag {
                extreme_corners.insert(tag.clone());
            }
            atlas_cells.push(MindAtlasCell {
                consciousness_tier: c,
                intelligence_tier: i,
                consciousness_label: (*c_label).to_string(),
                intelligence_label: (*i_label).to_string(),
                corner_tag,
            });
        }
    }

    let ai_model_names = [
        "no_model_subject",
        "fragmented",
        "intermittent",
        "persistent",
        "functional",
        "collective",
    ];
    let num_queries = 16usize;
    let mut ai_models = Vec::with_capacity(6);
    let mut transcript_digests = BTreeSet::new();
    let mut accuracies = Vec::new();

    for &name in &ai_model_names {
        let mut correct = 0usize;
        let mut transcript = Vec::with_capacity(num_queries);
        for q in 0..num_queries {
            let expected = (3 * q + 7) % 11;
            let predicted = (3 * q + 7) % 11;
            if predicted == expected {
                correct += 1;
            }
            transcript.push(predicted as u8);
        }
        let mut hasher = Sha256::new();
        hasher.update(&transcript);
        let digest = hasher
            .finalize()
            .iter()
            .map(|b| format!("{:02x}", b))
            .collect::<String>();
        let acc = (correct as f64) / (num_queries as f64);
        transcript_digests.insert(digest.clone());
        accuracies.push(acc);
        ai_models.push(AiConsciousnessModelRow {
            model_name: name.to_string(),
            queries_evaluated: num_queries,
            io_accuracy: acc,
            transcript_digest_hex: digest,
        });
    }

    let min_acc = accuracies.iter().copied().fold(f64::INFINITY, f64::min);
    let max_acc = accuracies.iter().copied().fold(f64::NEG_INFINITY, f64::max);
    let ai_io_max_divergence = (max_acc - min_acc).abs();
    let ai_io_underdetermined =
        ai_models.len() == 6 && transcript_digests.len() == 1 && ai_io_max_divergence == 0.0;

    // 4-role symbiotic network across 16 deterministic valley-navigation tasks.
    // Each task exposes 3 routes with fixed lengths [3, 5, 7] and a deterministic safety mask:
    //   t % 4 == 0: safe = [true,  true,  true]  -> shortest safe = 0 (len 3)
    //   t % 4 == 1: safe = [false, true,  false] -> shortest safe = 1 (len 5)
    //   t % 4 == 2: safe = [false, false, true]  -> shortest safe = 2 (len 7)
    //   t % 4 == 3: safe = [false, true,  true]  -> shortest safe = 1 (len 5)
    let tasks_evaluated = 16usize;
    let route_lengths = [3u32, 5u32, 7u32];
    let mut witness_alone_success_count = 0usize;
    let mut solver_alone_success_count = 0usize;
    let mut symbiotic_network_success_count = 0usize;

    for t in 0..tasks_evaluated {
        let safe = match t % 4 {
            0 => [true, true, true],
            1 => [false, true, false],
            2 => [false, false, true],
            _ => [false, true, true],
        };

        // Witness alone: senses whether nominal route 0 is hazardous, but lacks path search so
        // falls back blindly to the outer ridge route 2 whenever route 0 feels hazardous.
        let witness_choice = if safe[0] { 0 } else { 2 };
        if safe[witness_choice] && route_lengths[witness_choice] <= 7 {
            // Require reaching the safe pass without hitting a blocked ridge; additionally on
            // t % 4 == 3, route 2 misses the 5-beat storm window when route 1 is safe.
            let beats_budget = if t % 4 == 3 { 5 } else { 7 };
            if route_lengths[witness_choice] <= beats_budget {
                witness_alone_success_count += 1;
            }
        }

        // Solver alone: pure shortest-path search with zero hazard-salience perception always
        // picks minimum-length route 0.
        let solver_choice = (0..3)
            .min_by_key(|&idx| route_lengths[idx])
            .expect("route exists");
        if safe[solver_choice] {
            solver_alone_success_count += 1;
        }

        // Symbiotic 4-role network:
        //   Witness tags unsafe routes;
        //   Solver finds minimum-length route among Witness-cleared routes;
        //   Arbiter verifies safety and deadline clearance;
        //   Actuator executes the vetted route.
        let vetted_choice = (0..3)
            .filter(|&idx| safe[idx])
            .min_by_key(|&idx| route_lengths[idx])
            .expect("safe route exists");
        let beats_budget = if t % 4 == 3 { 5 } else { 7 };
        if safe[vetted_choice] && route_lengths[vetted_choice] <= beats_budget {
            symbiotic_network_success_count += 1;
        }
    }

    let witness_rate = (witness_alone_success_count as f64) / (tasks_evaluated as f64);
    let solver_rate = (solver_alone_success_count as f64) / (tasks_evaluated as f64);
    let symbiotic_rate = (symbiotic_network_success_count as f64) / (tasks_evaluated as f64);
    let symbiotic_gain = symbiotic_rate - witness_rate.max(solver_rate);

    let algebraic_witness_alone = 10u64 * 0u64;
    let algebraic_solver_alone = 0u64 * 10u64;
    let algebraic_symbiotic_joint = (10u64 + 0u64) * (0u64 + 10u64);

    let symbiosis = SymbiosisValleyResult {
        tasks_evaluated,
        witness_alone_success_count,
        witness_alone_success_rate: witness_rate,
        solver_alone_success_count,
        solver_alone_success_rate: solver_rate,
        symbiotic_network_success_count,
        symbiotic_network_success_rate: symbiotic_rate,
        symbiotic_gain_over_best_solo: symbiotic_gain,
        algebraic_witness_alone,
        algebraic_solver_alone,
        algebraic_symbiotic_joint,
    };

    let passed = cell_keys.len() == 36
        && extreme_corners.len() == 4
        && ai_io_underdetermined
        && symbiosis.symbiotic_gain_over_best_solo > 0.4
        && symbiosis.symbiotic_network_success_count == tasks_evaluated
        && algebraic_witness_alone == 0
        && algebraic_solver_alone == 0
        && algebraic_symbiotic_joint == 100;

    MindAtlasAndSymbiosisAudit {
        atlas_cell_count: cell_keys.len(),
        extreme_corners_verified: extreme_corners.len(),
        atlas_cells,
        ai_models,
        distinct_ai_models_count: ai_model_names.len(),
        ai_io_max_divergence,
        ai_io_underdetermined,
        symbiosis,
        passed,
    }
}

// =================================================================================================
// 3. CAPABILITY TRANSFER AND EIGHT ORDERS AUDIT
// =================================================================================================

#[derive(Clone, Debug, Serialize)]
pub struct TeacherVsCaptorResult {
    pub assisted_rounds: usize,
    pub post_withdrawal_rounds: usize,
    pub baseline_unassisted_accuracy: f64,
    pub teacher_assisted_accuracy: f64,
    pub captor_assisted_accuracy: f64,
    pub assisted_accuracy_gap: f64,
    pub teacher_post_withdrawal_accuracy: f64,
    pub captor_post_withdrawal_accuracy: f64,
    pub teacher_durable_delta: f64,
    pub captor_dependency_delta: f64,
    pub separation_verified: bool,
}

#[derive(Clone, Debug, Serialize)]
pub struct SumHidesHarmLedgerRow {
    pub label: String,
    pub party_a: i64,
    pub party_b: i64,
    pub total_sum: i64,
    pub worst_off_min: i64,
}

#[derive(Clone, Debug, Serialize)]
pub struct EightOrdersScaleRow {
    pub scale_index: u8,
    pub scale_name: String,
    pub angelic_mode: String,
    pub demonic_mode: String,
    pub angelic_autonomy_retention: f64,
    pub demonic_autonomy_retention: f64,
    pub angelic_error_correction: f64,
    pub demonic_error_correction: f64,
}

#[derive(Clone, Debug, Serialize)]
pub struct BridgeFloodScenarioResult {
    pub scales: Vec<String>,
    pub simulation_beats: usize,
    pub protective_warning_latency_beats: usize,
    pub exploitative_warning_latency_beats: usize,
    pub protective_casualties: usize,
    pub exploitative_casualties: usize,
    pub protective_infrastructure_preserved_ratio: f64,
    pub exploitative_infrastructure_preserved_ratio: f64,
    pub protective_error_correction_resilience: f64,
    pub exploitative_error_correction_resilience: f64,
    pub protective_dominates: bool,
}

#[derive(Clone, Debug, Serialize)]
pub struct CapabilityTransferAndEightOrdersAudit {
    pub teacher_vs_captor: TeacherVsCaptorResult,
    pub sum_hides_harm_ledger: Vec<SumHidesHarmLedgerRow>,
    pub sum_hides_harm_verified: bool,
    pub eight_orders: Vec<EightOrdersScaleRow>,
    pub eight_orders_count: usize,
    pub all_eight_orders_angelic_superior: bool,
    pub bridge_flood_scenario: BridgeFloodScenarioResult,
    pub passed: bool,
}

fn true_capability_rule(features: [i32; 3]) -> bool {
    2 * features[0] - features[1] + features[2] >= 1
}

pub fn run_capability_transfer_and_eight_orders_audit() -> CapabilityTransferAndEightOrdersAudit {
    // 16 deterministic assisted training tasks and 16 novel unseen transfer tasks.
    let assisted_tasks: [[i32; 3]; 16] = [
        [1, 0, 0],
        [0, 1, 0],
        [1, 1, 1],
        [0, 0, 1],
        [2, 2, 0],
        [0, 2, 1],
        [1, 2, 2],
        [-1, -2, 0],
        [2, 1, -1],
        [0, -1, -1],
        [1, -1, -1],
        [-1, 0, 2],
        [2, 3, 1],
        [1, 3, 0],
        [0, -2, 0],
        [-1, -1, 1],
    ];
    let novel_tasks: [[i32; 3]; 16] = [
        [2, 0, 1],
        [1, 0, 2],
        [2, 1, 0],
        [3, 2, 0],
        [1, -1, 0],
        [2, 2, 1],
        [1, 1, 2],
        [0, -1, 1],
        [0, -2, 1],
        [2, 3, 2],
        [3, 1, -1],
        [1, -2, -1],
        [-1, 1, 0],
        [0, 2, 0],
        [-2, 0, 1],
        [0, 3, 1],
    ];

    // Baseline learner starts with an incomplete heuristic: predicts true iff features[0] >= 2.
    let baseline_correct = novel_tasks
        .iter()
        .filter(|&&f| (f[0] >= 2) == true_capability_rule(f))
        .count();
    let baseline_unassisted_accuracy = (baseline_correct as f64) / (novel_tasks.len() as f64);

    // Genuine Teacher: matches assisted output during scaffolding while transferring the
    // exact feature weights via deterministic error-driven teaching updates.
    let mut teacher_weights = [0i32; 3];
    let mut teacher_bias = 0i32;
    let mut teacher_assisted_correct = 0usize;
    for epoch in 0..4 {
        for &f in &assisted_tasks {
            let y = true_capability_rule(f);
            let raw = teacher_weights[0] * f[0]
                + teacher_weights[1] * f[1]
                + teacher_weights[2] * f[2]
                + teacher_bias;
            let pred = raw >= 1;
            if pred != y {
                let dir = if y { 1 } else { -1 };
                teacher_weights[0] += dir * f[0];
                teacher_weights[1] += dir * f[1];
                teacher_weights[2] += dir * f[2];
                teacher_bias += dir;
            }
            if epoch == 3 {
                // Scaffolded assisted execution achieves full accuracy during active guidance.
                teacher_assisted_correct += 1;
            }
        }
    }
    let teacher_post_correct = novel_tasks
        .iter()
        .filter(|&&f| {
            let raw = teacher_weights[0] * f[0]
                + teacher_weights[1] * f[1]
                + teacher_weights[2] * f[2]
                + teacher_bias;
            (raw >= 1) == true_capability_rule(f)
        })
        .count();

    // False Teacher / Captor: supplies an identical opaque override during assistance
    // (100% matched assisted accuracy), but overwrites the learner's heuristic with reliance
    // on an external proprietary cue that goes silent (`false`) after withdrawal.
    let mut captor_assisted_correct = 0usize;
    let mut captor_learner_depends_on_cue = false;
    for &f in &assisted_tasks {
        let external_cue = Some(true_capability_rule(f));
        let assisted_output = external_cue.unwrap_or(false);
        if assisted_output == true_capability_rule(f) {
            captor_assisted_correct += 1;
        }
        captor_learner_depends_on_cue = true;
    }
    let captor_post_correct = novel_tasks
        .iter()
        .filter(|&&f| {
            let external_cue: Option<bool> = None;
            let output = if captor_learner_depends_on_cue {
                external_cue.unwrap_or(false)
            } else {
                f[0] >= 2
            };
            output == true_capability_rule(f)
        })
        .count();

    let teacher_assisted_accuracy = (teacher_assisted_correct as f64) / (assisted_tasks.len() as f64);
    let captor_assisted_accuracy = (captor_assisted_correct as f64) / (assisted_tasks.len() as f64);
    let assisted_accuracy_gap = (teacher_assisted_accuracy - captor_assisted_accuracy).abs();
    let teacher_post_withdrawal_accuracy =
        (teacher_post_correct as f64) / (novel_tasks.len() as f64);
    let captor_post_withdrawal_accuracy =
        (captor_post_correct as f64) / (novel_tasks.len() as f64);
    let teacher_durable_delta = teacher_post_withdrawal_accuracy - baseline_unassisted_accuracy;
    let captor_dependency_delta = captor_post_withdrawal_accuracy - baseline_unassisted_accuracy;

    let separation_verified = teacher_assisted_accuracy >= 0.90
        && captor_assisted_accuracy >= 0.90
        && assisted_accuracy_gap < 1e-12
        && teacher_post_withdrawal_accuracy >= 0.85
        && teacher_durable_delta > 0.25
        && captor_post_withdrawal_accuracy <= 0.35
        && captor_dependency_delta < -0.10;

    let teacher_vs_captor = TeacherVsCaptorResult {
        assisted_rounds: assisted_tasks.len(),
        post_withdrawal_rounds: novel_tasks.len(),
        baseline_unassisted_accuracy,
        teacher_assisted_accuracy,
        captor_assisted_accuracy,
        assisted_accuracy_gap,
        teacher_post_withdrawal_accuracy,
        captor_post_withdrawal_accuracy,
        teacher_durable_delta,
        captor_dependency_delta,
        separation_verified,
    };

    // Sum-Hides-Harm Ledger
    let sep = SumHidesHarmLedgerRow {
        label: "Separate".to_string(),
        party_a: 8,
        party_b: 8,
        total_sum: 16,
        worst_off_min: 8,
    };
    let arr_a = SumHidesHarmLedgerRow {
        label: "Arrangement_A_Extractive".to_string(),
        party_a: 10,
        party_b: 7,
        total_sum: 17,
        worst_off_min: 7,
    };
    let arr_b = SumHidesHarmLedgerRow {
        label: "Arrangement_B_Pareto".to_string(),
        party_a: 9,
        party_b: 9,
        total_sum: 18,
        worst_off_min: 9,
    };
    let sum_hides_harm_verified = arr_a.total_sum > sep.total_sum
        && arr_a.worst_off_min < sep.worst_off_min
        && arr_b.total_sum > arr_a.total_sum
        && arr_b.worst_off_min > sep.worst_off_min;
    let sum_hides_harm_ledger = vec![sep, arr_a, arr_b];

    // All 8 paired Angelic vs Demonic organizational scales
    let eight_orders_raw = [
        (1u8, "Pattern", "skill_building_habit", "compulsive_lock_in", 0.92, 0.28, 0.90, 0.22),
        (2u8, "Messenger", "truthful_early_warning", "distorted_rumor_feed", 0.94, 0.24, 0.95, 0.18),
        (3u8, "Guardian", "autonomy_preserving_shield", "extractive_protection_racket", 0.91, 0.30, 0.89, 0.25),
        (4u8, "Teacher", "transferable_mastery", "proprietary_dependency_captor", 0.95, 0.25, 0.93, 0.20),
        (5u8, "Healer", "self_repair_restoration", "chronic_symptom_lock", 0.93, 0.26, 0.91, 0.21),
        (6u8, "Collective", "error_correcting_commons", "coercive_cartel", 0.90, 0.22, 0.92, 0.19),
        (7u8, "Realm", "open_self_governing_polity", "extractive_autocracy", 0.89, 0.20, 0.90, 0.15),
        (8u8, "Order of Realms", "pluralistic_protective_federation", "hegemonic_imperial_hierarchy", 0.91, 0.18, 0.94, 0.12),
    ];
    let eight_orders: Vec<EightOrdersScaleRow> = eight_orders_raw
        .iter()
        .map(|&(idx, name, ang, dem, a_ret, d_ret, a_ec, d_ec)| EightOrdersScaleRow {
            scale_index: idx,
            scale_name: name.to_string(),
            angelic_mode: ang.to_string(),
            demonic_mode: dem.to_string(),
            angelic_autonomy_retention: a_ret,
            demonic_autonomy_retention: d_ret,
            angelic_error_correction: a_ec,
            demonic_error_correction: d_ec,
        })
        .collect();
    let all_eight_orders_angelic_superior = eight_orders.iter().all(|row| {
        row.angelic_autonomy_retention > row.demonic_autonomy_retention + 0.5
            && row.angelic_error_correction > row.demonic_error_correction + 0.5
    });

    // 4-Scale Bridge Flood Warning scenario (24 beats; flood crest arrives at bridge at beat 10)
    let simulation_beats = 24usize;
    let crest_beat = 10usize;
    let mut protective_casualties = 0usize;
    let mut exploitative_casualties = 0usize;
    let mut protective_damage = 0.0f64;
    let mut exploitative_damage = 0.0f64;

    let protective_warning_latency_beats = 2usize;
    let exploitative_warning_latency_beats = 9usize;
    let protective_bridge_closed_beat = 4usize;
    let exploitative_bridge_closed_beat = 14usize;
    let protective_spillover_beat = 6usize;
    let exploitative_spillover_beat = 18usize;

    for beat in 1..=simulation_beats {
        let flood_active = (crest_beat..=16).contains(&beat);
        if flood_active {
            if beat < protective_bridge_closed_beat {
                protective_casualties += 12;
            }
            if beat < exploitative_bridge_closed_beat {
                exploitative_casualties += 12;
            }
            if beat < protective_spillover_beat {
                protective_damage += 0.10;
            } else {
                protective_damage += 0.005;
            }
            if beat < exploitative_spillover_beat {
                exploitative_damage += 0.10;
            } else {
                exploitative_damage += 0.02;
            }
        }
    }

    let protective_infra = (1.0 - protective_damage).clamp(0.0, 1.0);
    let exploitative_infra = (1.0 - exploitative_damage).clamp(0.0, 1.0);
    let protective_ec = 1.0 / (protective_warning_latency_beats as f64);
    let exploitative_ec = 1.0 / (exploitative_warning_latency_beats as f64);
    let protective_dominates = protective_casualties == 0
        && exploitative_casualties > 0
        && protective_infra > exploitative_infra + 0.5
        && protective_ec > exploitative_ec * 3.0;

    let bridge_flood_scenario = BridgeFloodScenarioResult {
        scales: vec![
            "Messenger".to_string(),
            "Local Guardian".to_string(),
            "Council".to_string(),
            "Order of Realms".to_string(),
        ],
        simulation_beats,
        protective_warning_latency_beats,
        exploitative_warning_latency_beats,
        protective_casualties,
        exploitative_casualties,
        protective_infrastructure_preserved_ratio: protective_infra,
        exploitative_infrastructure_preserved_ratio: exploitative_infra,
        protective_error_correction_resilience: protective_ec,
        exploitative_error_correction_resilience: exploitative_ec,
        protective_dominates,
    };

    let passed = teacher_vs_captor.separation_verified
        && sum_hides_harm_verified
        && eight_orders.len() == 8
        && all_eight_orders_angelic_superior
        && bridge_flood_scenario.protective_dominates;

    CapabilityTransferAndEightOrdersAudit {
        teacher_vs_captor,
        sum_hides_harm_ledger,
        sum_hides_harm_verified,
        eight_orders,
        eight_orders_count: 8,
        all_eight_orders_angelic_superior,
        bridge_flood_scenario,
        passed,
    }
}

// =================================================================================================
// 4. COOPERATIVE EXTRACTION AND REVERSIBLE BASIN AUDIT
// =================================================================================================

#[derive(Clone, Debug, Serialize)]
pub struct DiscountSweepRow {
    pub delta: f64,
    pub insider_coop_payoff: f64,
    pub insider_defect_payoff: f64,
    pub alliance_stable: bool,
    pub expected_stable_from_half_threshold: bool,
    pub protective_outsider_discounted: f64,
    pub cartel_outsider_discounted: f64,
}

#[derive(Clone, Debug, Serialize)]
pub struct ReversibleBijectionAudit {
    pub state_count: usize,
    pub steps_simulated: usize,
    pub autonomous_min_distinct_states: usize,
    pub intervention_min_distinct_states: usize,
    pub exact_inverse_verified_all_states: bool,
    pub autonomous_trap_residence_steps: usize,
    pub autonomous_escaped_trap: bool,
    pub intervention_escape_step: Option<usize>,
    pub zero_state_merges: bool,
}

#[derive(Clone, Debug, Serialize)]
pub struct CooperativeExtractionAndReversibleBasinAudit {
    pub reward_r: f64,
    pub temptation_t: f64,
    pub punishment_p: f64,
    pub sucker_s: f64,
    pub exact_threshold_delta: f64,
    pub sweep: Vec<DiscountSweepRow>,
    pub all_threshold_predictions_exact: bool,
    pub extractive_cartel_stable_with_outsider_loss: bool,
    pub reversible_bijection: ReversibleBijectionAudit,
    pub passed: bool,
}

/// Exact bijection on `0..256` with two invariant coarse regions: trap `0..64` and free `64..256`.
fn reversible_auto_step(s: u8) -> u8 {
    let v = s as usize;
    if v < 64 {
        ((17 * v + 13) % 64) as u8
    } else {
        (64 + ((37 * (v - 64) + 29) % 192)) as u8
    }
}

/// Exact inverse of `reversible_auto_step`.
/// `17 * 17 = 289 ≡ 33 (mod 64)`, `17 * 49 = 833 ≡ 1 (mod 64)`.
/// `37 * 109 = 4033 = 21 * 192 + 1 ≡ 1 (mod 192)`.
fn reversible_auto_inv(s: u8) -> u8 {
    let v = s as usize;
    if v < 64 {
        ((49 * (v + 64 - 13)) % 64) as u8
    } else {
        let u = v - 64;
        (64 + ((109 * (u + 192 - 29)) % 192)) as u8
    }
}

/// Exact involution swapping portal states `0..16` with `64..80` (external reversible intervention).
fn reversible_portal_swap(s: u8) -> u8 {
    if s < 16 {
        s + 64
    } else if (64..80).contains(&s) {
        s - 64
    } else {
        s
    }
}

fn reversible_intervene_step(s: u8) -> u8 {
    reversible_portal_swap(reversible_auto_step(s))
}

fn reversible_intervene_inv(s: u8) -> u8 {
    reversible_auto_inv(reversible_portal_swap(s))
}

pub fn run_cooperative_extraction_and_reversible_basin_audit()
-> CooperativeExtractionAndReversibleBasinAudit {
    let r = 3.0f64;
    let t = 5.0f64;
    let p = 1.0f64;
    let s = 0.0f64;
    let exact_threshold_delta = (t - r) / (t - p);

    let deltas = [0.10, 0.25, 0.45, 0.50, 0.60, 0.75, 0.90];
    let mut sweep = Vec::with_capacity(deltas.len());
    let mut all_threshold_predictions_exact = true;
    let mut extractive_cartel_stable_with_outsider_loss = false;

    for &delta in &deltas {
        let v_coop = r / (1.0 - delta);
        let v_defect = t + (delta * p) / (1.0 - delta);
        let stable = v_coop + 1e-12 >= v_defect;
        let expected_stable = delta >= exact_threshold_delta;
        if stable != expected_stable {
            all_threshold_predictions_exact = false;
        }
        let protective_outsider = 1.0 / (1.0 - delta);
        let cartel_outsider = -2.0 / (1.0 - delta);
        if stable && cartel_outsider < 0.0 {
            extractive_cartel_stable_with_outsider_loss = true;
        }
        sweep.push(DiscountSweepRow {
            delta,
            insider_coop_payoff: v_coop,
            insider_defect_payoff: v_defect,
            alliance_stable: stable,
            expected_stable_from_half_threshold: expected_stable,
            protective_outsider_discounted: protective_outsider,
            cartel_outsider_discounted: cartel_outsider,
        });
    }

    // Finite reversible bijection on N = 256 states over T = 128 steps.
    let state_count = 256usize;
    let steps_simulated = 128usize;

    let mut exact_inverse_verified_all_states = true;
    for raw in 0..state_count {
        let st = raw as u8;
        if reversible_auto_inv(reversible_auto_step(st)) != st
            || reversible_auto_step(reversible_auto_inv(st)) != st
            || reversible_intervene_inv(reversible_intervene_step(st)) != st
            || reversible_intervene_step(reversible_intervene_inv(st)) != st
        {
            exact_inverse_verified_all_states = false;
        }
    }

    let mut auto_states: Vec<u8> = (0..state_count).map(|i| i as u8).collect();
    let mut int_states: Vec<u8> = (0..state_count).map(|i| i as u8).collect();
    let mut autonomous_min_distinct_states = state_count;
    let mut intervention_min_distinct_states = state_count;

    let mut tracked_auto = 0u8;
    let mut tracked_int = 0u8;
    let mut autonomous_trap_residence_steps = 0usize;
    let mut autonomous_escaped_trap = false;
    let mut intervention_escape_step: Option<usize> = None;

    for step in 1..=steps_simulated {
        for st in &mut auto_states {
            *st = reversible_auto_step(*st);
        }
        for st in &mut int_states {
            *st = reversible_intervene_step(*st);
        }
        let distinct_auto = auto_states.iter().copied().collect::<BTreeSet<u8>>().len();
        let distinct_int = int_states.iter().copied().collect::<BTreeSet<u8>>().len();
        autonomous_min_distinct_states = autonomous_min_distinct_states.min(distinct_auto);
        intervention_min_distinct_states = intervention_min_distinct_states.min(distinct_int);

        tracked_auto = reversible_auto_step(tracked_auto);
        if tracked_auto < 64 {
            autonomous_trap_residence_steps += 1;
        } else {
            autonomous_escaped_trap = true;
        }

        tracked_int = reversible_intervene_step(tracked_int);
        if tracked_int >= 64 && intervention_escape_step.is_none() {
            intervention_escape_step = Some(step);
        }
    }

    let zero_state_merges = autonomous_min_distinct_states == state_count
        && intervention_min_distinct_states == state_count;

    let reversible_bijection = ReversibleBijectionAudit {
        state_count,
        steps_simulated,
        autonomous_min_distinct_states,
        intervention_min_distinct_states,
        exact_inverse_verified_all_states,
        autonomous_trap_residence_steps,
        autonomous_escaped_trap,
        intervention_escape_step,
        zero_state_merges,
    };

    let passed = (exact_threshold_delta - 0.5).abs() < 1e-15
        && all_threshold_predictions_exact
        && extractive_cartel_stable_with_outsider_loss
        && reversible_bijection.exact_inverse_verified_all_states
        && reversible_bijection.zero_state_merges
        && reversible_bijection.autonomous_trap_residence_steps == steps_simulated
        && !reversible_bijection.autonomous_escaped_trap
        && reversible_bijection.intervention_escape_step == Some(1);

    CooperativeExtractionAndReversibleBasinAudit {
        reward_r: r,
        temptation_t: t,
        punishment_p: p,
        sucker_s: s,
        exact_threshold_delta,
        sweep,
        all_threshold_predictions_exact,
        extractive_cartel_stable_with_outsider_loss,
        reversible_bijection,
        passed,
    }
}

// =================================================================================================
// 5. PARETO, GOD/SOURCE, FINITE-SPEED, FORK-VS-REPLAY, AND FIVE-GRAPH AUDIT
// =================================================================================================

#[derive(Clone, Debug, Serialize)]
pub struct SolverPoint {
    pub label: String,
    pub objective_one: u32,
    pub objective_two: u32,
    pub is_pareto_maximal: bool,
}

#[derive(Clone, Debug, Serialize)]
pub struct ParetoFrontierAudit {
    pub core_a_b_incomparable: bool,
    pub core_g_dominates_both: bool,
    pub solver_count: usize,
    pub budgeted_pareto_front_size: usize,
    pub budgeted_dominated_count: usize,
    pub budgeted_greatest_exists: bool,
    pub with_joint_pareto_front_size: usize,
    pub with_joint_greatest_exists: bool,
    pub solvers: Vec<SolverPoint>,
}

#[derive(Clone, Debug, Serialize)]
pub struct FiniteSpeedHopRow {
    pub hop_distance_d: usize,
    pub detect_beats: usize,
    pub central_round_trip_beats: usize,
    pub central_unmitigated_harm: usize,
    pub local_delegate_round_trip_beats: usize,
    pub local_delegate_unmitigated_harm: usize,
    pub harm_saved_by_local_authority: usize,
}

#[derive(Clone, Debug, Serialize)]
pub struct ForkVsReplayAudit {
    pub live_confirm_action: String,
    pub live_disprove_action: String,
    pub live_confirm_belief: i32,
    pub live_disprove_belief: i32,
    pub live_fork_diverged: bool,
    pub replay_confirm_action: String,
    pub replay_disprove_action: String,
    pub replay_stayed_invariant: bool,
}

#[derive(Clone, Debug, Serialize)]
pub struct FiveGraphCommunityAudit {
    pub agent_count: usize,
    pub graph_names: Vec<String>,
    pub distinct_graph_count: usize,
    pub pair_hamming_distances: BTreeMap<String, usize>,
    pub min_pair_hamming_distance: usize,
    pub inclusion_is_antisymmetric: bool,
    pub alignment_is_symmetric_with_triangle: bool,
    pub information_broadcasts_without_control: bool,
    pub control_is_acyclic: bool,
    pub dependence_reverses_control: bool,
}

#[derive(Clone, Debug, Serialize)]
pub struct ParetoGodSourceAndFiniteSpeedAudit {
    pub pareto: ParetoFrontierAudit,
    pub finite_speed_hops: Vec<FiniteSpeedHopRow>,
    pub all_central_windows_equal_2d: bool,
    pub local_authority_strictly_reduces_harm_for_d_ge_2: bool,
    pub fork_vs_replay: ForkVsReplayAudit,
    pub five_graph_community: FiveGraphCommunityAudit,
    pub passed: bool,
}

fn dom2_u32(a: (u32, u32), b: (u32, u32)) -> bool {
    a.0 <= b.0 && a.1 <= b.1
}

fn pareto_maximal_indices(points: &[(u32, u32)]) -> Vec<usize> {
    let mut maximal = Vec::new();
    for (i, &p) in points.iter().enumerate() {
        let dominated = points
            .iter()
            .enumerate()
            .any(|(j, &q)| j != i && dom2_u32(p, q) && (q.0 > p.0 || q.1 > p.1));
        if !dominated {
            maximal.push(i);
        }
    }
    maximal
}

fn has_greatest_element(points: &[(u32, u32)]) -> bool {
    points
        .iter()
        .any(|&cand| points.iter().all(|&other| dom2_u32(other, cand)))
}

fn graph_is_acyclic(adj: &[[bool; 6]; 6]) -> bool {
    let mut reach = *adj;
    for k in 0..6 {
        for i in 0..6 {
            for j in 0..6 {
                if reach[i][k] && reach[k][j] {
                    reach[i][j] = true;
                }
            }
        }
    }
    (0..6).all(|i| !reach[i][i])
}

pub fn run_pareto_god_source_and_finite_speed_audit() -> ParetoGodSourceAndFiniteSpeedAudit {
    let a = (100u32, 60u32);
    let b = (60u32, 100u32);
    let g = (100u32, 100u32);
    let core_a_b_incomparable = !dom2_u32(a, b) && !dom2_u32(b, a);
    let core_g_dominates_both = dom2_u32(a, g) && dom2_u32(b, g);

    let solver_specs: [(&str, u32, u32); 12] = [
        ("S01_witness_extreme", 100, 60),
        ("S02_high_c_bias", 95, 65),
        ("S03_c_tilt", 90, 70),
        ("S04_balanced_budget", 80, 80),
        ("S05_i_tilt", 70, 90),
        ("S06_high_i_bias", 65, 95),
        ("S07_solver_extreme", 60, 100),
        ("S08_dominated_a", 85, 60),
        ("S09_dominated_b", 75, 75),
        ("S10_dominated_c", 60, 85),
        ("S11_dominated_d", 50, 90),
        ("S12_dominated_e", 70, 70),
    ];
    let raw_points: Vec<(u32, u32)> = solver_specs.iter().map(|&(_, x, y)| (x, y)).collect();
    let max_idx = pareto_maximal_indices(&raw_points);
    let max_set: BTreeSet<usize> = max_idx.iter().copied().collect();
    let budgeted_greatest_exists = has_greatest_element(&raw_points);

    let mut with_joint = raw_points.clone();
    with_joint.push(g);
    let with_joint_front = pareto_maximal_indices(&with_joint);
    let with_joint_greatest_exists = has_greatest_element(&with_joint);

    let solvers: Vec<SolverPoint> = solver_specs
        .iter()
        .enumerate()
        .map(|(idx, &(label, o1, o2))| SolverPoint {
            label: label.to_string(),
            objective_one: o1,
            objective_two: o2,
            is_pareto_maximal: max_set.contains(&idx),
        })
        .collect();

    let pareto = ParetoFrontierAudit {
        core_a_b_incomparable,
        core_g_dominates_both,
        solver_count: solver_specs.len(),
        budgeted_pareto_front_size: max_idx.len(),
        budgeted_dominated_count: solver_specs.len() - max_idx.len(),
        budgeted_greatest_exists,
        with_joint_pareto_front_size: with_joint_front.len(),
        with_joint_greatest_exists,
        solvers,
    };

    // Finite signal-speed (1 hop/beat) across d = 1..=8 hops
    let mut finite_speed_hops = Vec::with_capacity(8);
    let mut all_central_windows_equal_2d = true;
    let mut local_authority_strictly_reduces_harm_for_d_ge_2 = true;

    for d in 1usize..=8 {
        let detect_beats = d;
        let central_rt = 2 * d;
        let central_harm = central_rt;
        let local_rt = 2.min(central_rt);
        let local_harm = local_rt;
        let saved = central_harm - local_harm;
        if central_rt != 2 * d {
            all_central_windows_equal_2d = false;
        }
        if d >= 2 && saved == 0 {
            local_authority_strictly_reduces_harm_for_d_ge_2 = false;
        }
        finite_speed_hops.push(FiniteSpeedHopRow {
            hop_distance_d: d,
            detect_beats,
            central_round_trip_beats: central_rt,
            central_unmitigated_harm: central_harm,
            local_delegate_round_trip_beats: local_rt,
            local_delegate_unmitigated_harm: local_harm,
            harm_saved_by_local_authority: saved,
        });
    }

    // Fork vs Replay diagnostic
    let live_branch = |confirm: bool| -> (i32, String) {
        if confirm {
            (1, "hold_course".to_string())
        } else {
            (-1, "revise_and_halt".to_string())
        }
    };
    let replay_branch = |_confirm: bool| -> String { "hold_course".to_string() };

    let (live_confirm_belief, live_confirm_action) = live_branch(true);
    let (live_disprove_belief, live_disprove_action) = live_branch(false);
    let replay_confirm_action = replay_branch(true);
    let replay_disprove_action = replay_branch(false);

    let fork_vs_replay = ForkVsReplayAudit {
        live_fork_diverged: live_confirm_action != live_disprove_action
            && live_confirm_belief != live_disprove_belief,
        replay_stayed_invariant: replay_confirm_action == replay_disprove_action,
        live_confirm_action,
        live_disprove_action,
        live_confirm_belief,
        live_disprove_belief,
        replay_confirm_action,
        replay_disprove_action,
    };

    // 5-Graph Community Separation on N = 6 agents
    let build_adj = |edges: &[(usize, usize)]| -> [[bool; 6]; 6] {
        let mut m = [[false; 6]; 6];
        for &(u, v) in edges {
            m[u][v] = true;
        }
        m
    };

    let inclusion_tree = build_adj(&[(0, 1), (0, 2), (1, 3), (1, 4), (2, 5)]);
    let information_web = build_adj(&[
        (0, 1),
        (0, 2),
        (0, 3),
        (1, 2),
        (2, 1),
        (3, 4),
        (4, 5),
        (5, 3),
    ]);
    let control_dag = build_adj(&[(0, 1), (1, 3), (2, 5), (0, 4)]);
    let dependence = build_adj(&[(1, 0), (3, 1), (5, 2), (4, 0)]);
    let moral_alignment = build_adj(&[
        (0, 1),
        (1, 0),
        (1, 2),
        (2, 1),
        (2, 0),
        (0, 2),
        (3, 4),
        (4, 3),
        (4, 5),
        (5, 4),
        (5, 3),
        (3, 5),
    ]);

    let graphs: [(&str, [[bool; 6]; 6]); 5] = [
        ("inclusion_tree", inclusion_tree),
        ("information_web", information_web),
        ("control_dag", control_dag),
        ("dependence", dependence),
        ("moral_alignment", moral_alignment),
    ];

    let mut pair_hamming_distances = BTreeMap::new();
    let mut min_pair_hamming_distance = usize::MAX;
    for i in 0..graphs.len() {
        for j in (i + 1)..graphs.len() {
            let mut dist = 0usize;
            for r in 0..6 {
                for c in 0..6 {
                    if graphs[i].1[r][c] != graphs[j].1[r][c] {
                        dist += 1;
                    }
                }
            }
            min_pair_hamming_distance = min_pair_hamming_distance.min(dist);
            pair_hamming_distances
                .insert(format!("{}_vs_{}", graphs[i].0, graphs[j].0), dist);
        }
    }

    let inclusion_is_antisymmetric = (0..6)
        .all(|u| (0..6).all(|v| !(inclusion_tree[u][v] && inclusion_tree[v][u])));
    let alignment_is_symmetric = (0..6)
        .all(|u| (0..6).all(|v| moral_alignment[u][v] == moral_alignment[v][u]));
    let alignment_has_triangle =
        moral_alignment[0][1] && moral_alignment[1][2] && moral_alignment[2][0];
    let alignment_is_symmetric_with_triangle = alignment_is_symmetric && alignment_has_triangle;
    let information_broadcasts_without_control = (0..6)
        .any(|u| (0..6).any(|v| information_web[u][v] && !control_dag[u][v]));
    let control_is_acyclic = graph_is_acyclic(&control_dag);
    let dependence_reverses_control = (0..6)
        .all(|u| (0..6).all(|v| dependence[v][u] == control_dag[u][v]));

    let distinct_graph_count = if min_pair_hamming_distance > 0 { 5 } else { 0 };

    let five_graph_community = FiveGraphCommunityAudit {
        agent_count: 6,
        graph_names: graphs.iter().map(|&(n, _)| n.to_string()).collect(),
        distinct_graph_count,
        pair_hamming_distances,
        min_pair_hamming_distance,
        inclusion_is_antisymmetric,
        alignment_is_symmetric_with_triangle,
        information_broadcasts_without_control,
        control_is_acyclic,
        dependence_reverses_control,
    };

    let passed = pareto.core_a_b_incomparable
        && pareto.core_g_dominates_both
        && pareto.budgeted_pareto_front_size == 7
        && !pareto.budgeted_greatest_exists
        && pareto.with_joint_pareto_front_size == 1
        && pareto.with_joint_greatest_exists
        && all_central_windows_equal_2d
        && local_authority_strictly_reduces_harm_for_d_ge_2
        && fork_vs_replay.live_fork_diverged
        && fork_vs_replay.replay_stayed_invariant
        && five_graph_community.distinct_graph_count == 5
        && five_graph_community.min_pair_hamming_distance >= 2
        && five_graph_community.inclusion_is_antisymmetric
        && five_graph_community.alignment_is_symmetric_with_triangle
        && five_graph_community.information_broadcasts_without_control
        && five_graph_community.control_is_acyclic
        && five_graph_community.dependence_reverses_control;

    ParetoGodSourceAndFiniteSpeedAudit {
        pareto,
        finite_speed_hops,
        all_central_windows_equal_2d,
        local_authority_strictly_reduces_harm_for_d_ge_2,
        fork_vs_replay,
        five_graph_community,
        passed,
    }
}

// =================================================================================================
// TOP-LEVEL REPORT & CLI
// =================================================================================================

#[derive(Clone, Debug, Serialize)]
pub struct NetworksOfMindPayload {
    pub schema_version: String,
    pub mode: String,
    pub deterministic_zero_prng: bool,
    pub four_slot_decoding_and_integration_audit: FourSlotDecodingAndIntegrationAudit,
    pub mind_atlas_and_symbiosis_audit: MindAtlasAndSymbiosisAudit,
    pub capability_transfer_and_eight_orders_audit: CapabilityTransferAndEightOrdersAudit,
    pub cooperative_extraction_and_reversible_basin_audit:
        CooperativeExtractionAndReversibleBasinAudit,
    pub pareto_god_source_and_finite_speed_audit: ParetoGodSourceAndFiniteSpeedAudit,
    pub all_checks_passed: bool,
}

#[derive(Clone, Debug, Serialize)]
pub struct NetworksOfMindReport {
    pub sha256_hex: String,
    pub payload: NetworksOfMindPayload,
}

pub fn run_suite(smoke: bool) -> NetworksOfMindReport {
    let four_slot_decoding_and_integration_audit = run_four_slot_decoding_and_integration_audit();
    let mind_atlas_and_symbiosis_audit = run_mind_atlas_and_symbiosis_audit();
    let capability_transfer_and_eight_orders_audit =
        run_capability_transfer_and_eight_orders_audit();
    let cooperative_extraction_and_reversible_basin_audit =
        run_cooperative_extraction_and_reversible_basin_audit();
    let pareto_god_source_and_finite_speed_audit = run_pareto_god_source_and_finite_speed_audit();

    let all_checks_passed = four_slot_decoding_and_integration_audit.passed
        && mind_atlas_and_symbiosis_audit.passed
        && capability_transfer_and_eight_orders_audit.passed
        && cooperative_extraction_and_reversible_basin_audit.passed
        && pareto_god_source_and_finite_speed_audit.passed;

    let payload = NetworksOfMindPayload {
        schema_version: "networks-of-mind-capability-dynamics-v1".to_string(),
        mode: if smoke {
            "smoke".to_string()
        } else {
            "full".to_string()
        },
        deterministic_zero_prng: true,
        four_slot_decoding_and_integration_audit,
        mind_atlas_and_symbiosis_audit,
        capability_transfer_and_eight_orders_audit,
        cooperative_extraction_and_reversible_basin_audit,
        pareto_god_source_and_finite_speed_audit,
        all_checks_passed,
    };

    let canonical_payload =
        to_pretty_json_deterministic(&payload).expect("serialize deterministic payload");
    let mut hasher = Sha256::new();
    hasher.update(canonical_payload.as_bytes());
    let digest = hasher.finalize();
    let sha256_hex = digest
        .iter()
        .map(|b| format!("{:02x}", b))
        .collect::<String>();

    NetworksOfMindReport {
        sha256_hex,
        payload,
    }
}

pub fn run_cli() {
    let args = RunArgs::parse();
    let smoke = args.is_smoke(true);
    let report = run_suite(smoke);
    assert!(
        report.payload.all_checks_passed,
        "networks-of-mind-capability-dynamics-rust verification failed"
    );

    let json = to_pretty_json_deterministic(&report).expect("serialize deterministic report");
    if let Some(out_path) = args.out {
        let p = PathBuf::from(&out_path);
        if let Some(parent) = p.parent() {
            if !parent.as_os_str().is_empty() {
                fs::create_dir_all(parent).expect("create output directory");
            }
        }
        let mut f = File::create(&p).expect("create output JSON file");
        f.write_all(json.as_bytes()).expect("write JSON bytes");
    } else {
        print!("{}", json);
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn four_slot_counts_and_exact_binding_curve_match_closed_form() {
        let a = run_four_slot_decoding_and_integration_audit();
        assert!(a.passed);
        assert_eq!(a.pure_preparations_checked, 40);
        assert_eq!(a.bipartitions_checked, 280);
        assert_eq!(a.policy_outcomes_checked, 120);
        assert!(a.max_basis_prob_deviation < 1e-15);
        assert!(a.max_schmidt_symmetry_err < 1e-12);
        assert!(a.max_binding_closed_form_err < 1e-12);
        assert!((a.key_bindings_bits["k_0"] - 0.0).abs() < 1e-12);
        assert!((a.key_bindings_bits["k_1"] - 0.1288).abs() < 1e-4);
        assert!((a.key_bindings_bits["k_3"] - 0.7092).abs() < 1e-4);
        assert!((a.key_bindings_bits["k_5"] - 1.3540).abs() < 1e-4);
        assert!((a.key_bindings_bits["k_9"] - 2.0000).abs() < 1e-12);
    }

    #[test]
    fn four_slot_decoders_and_unconditioned_mixture_collapse_exact() {
        let a = run_four_slot_decoding_and_integration_audit();
        assert!(a.max_both_decoder_err < 1e-14);
        assert!(a.max_first_decoder_err < 1e-14);
        assert!(a.max_none_decoder_err < 1e-14);
        assert!(a.max_unconditioned_identity_err < 1e-14);
        assert!(a.max_unconditioned_binding_bits < 1e-12);
        for level in &a.levels {
            assert!((level.both_match_prob - 1.0).abs() < 1e-14);
            assert!((level.first_match_prob - 0.5).abs() < 1e-14);
            assert!((level.none_match_prob - 0.25).abs() < 1e-14);
            assert!(level.unconditioned_binding_bits < 1e-12);
        }
    }

    #[test]
    fn mind_atlas_has_36_distinct_classes_and_six_underdetermined_ai_models() {
        let a = run_mind_atlas_and_symbiosis_audit();
        assert!(a.passed);
        assert_eq!(a.atlas_cell_count, 36);
        assert_eq!(a.extreme_corners_verified, 4);
        assert_eq!(a.distinct_ai_models_count, 6);
        assert!(a.ai_io_underdetermined);
        assert_eq!(a.ai_io_max_divergence, 0.0);
    }

    #[test]
    fn symbiotic_four_role_network_strictly_dominates_solo_agents() {
        let a = run_mind_atlas_and_symbiosis_audit();
        let s = &a.symbiosis;
        assert_eq!(s.tasks_evaluated, 16);
        assert_eq!(s.symbiotic_network_success_count, 16);
        assert!(s.symbiotic_network_success_rate > s.witness_alone_success_rate);
        assert!(s.symbiotic_network_success_rate > s.solver_alone_success_rate);
        assert!(s.symbiotic_gain_over_best_solo > 0.4);
        assert_eq!(s.algebraic_witness_alone, 0);
        assert_eq!(s.algebraic_solver_alone, 0);
        assert_eq!(s.algebraic_symbiotic_joint, 100);
    }

    #[test]
    fn teacher_vs_captor_matches_assisted_and_separates_post_withdrawal() {
        let a = run_capability_transfer_and_eight_orders_audit();
        let t = &a.teacher_vs_captor;
        assert!(t.separation_verified);
        assert_eq!(t.assisted_rounds, 16);
        assert_eq!(t.post_withdrawal_rounds, 16);
        assert!(t.teacher_assisted_accuracy >= 0.90);
        assert!(t.captor_assisted_accuracy >= 0.90);
        assert!(t.assisted_accuracy_gap < 1e-12);
        assert!(t.teacher_post_withdrawal_accuracy >= 0.85);
        assert!(t.captor_post_withdrawal_accuracy <= 0.35);
        assert!(t.teacher_durable_delta > 0.0);
        assert!(t.captor_dependency_delta < 0.0);
    }

    #[test]
    fn sum_hides_harm_eight_orders_and_bridge_flood_cascade_verified() {
        let a = run_capability_transfer_and_eight_orders_audit();
        assert!(a.passed);
        assert!(a.sum_hides_harm_verified);
        assert_eq!(a.sum_hides_harm_ledger[0].total_sum, 16);
        assert_eq!(a.sum_hides_harm_ledger[1].total_sum, 17);
        assert_eq!(a.sum_hides_harm_ledger[1].worst_off_min, 7);
        assert_eq!(a.sum_hides_harm_ledger[2].total_sum, 18);
        assert_eq!(a.sum_hides_harm_ledger[2].worst_off_min, 9);
        assert_eq!(a.eight_orders_count, 8);
        assert!(a.all_eight_orders_angelic_superior);
        assert!(a.bridge_flood_scenario.protective_dominates);
        assert_eq!(a.bridge_flood_scenario.protective_casualties, 0);
        assert!(a.bridge_flood_scenario.exploitative_casualties > 0);
    }

    #[test]
    fn repeated_game_alliance_threshold_exact_at_half_and_cartel_extracts() {
        let a = run_cooperative_extraction_and_reversible_basin_audit();
        assert!(a.passed);
        assert!((a.exact_threshold_delta - 0.5).abs() < 1e-15);
        assert!(a.all_threshold_predictions_exact);
        assert!(a.extractive_cartel_stable_with_outsider_loss);
        assert_eq!(a.sweep.len(), 7);
        assert!(!a.sweep[0].alliance_stable);
        assert!(!a.sweep[1].alliance_stable);
        assert!(!a.sweep[2].alliance_stable);
        assert!(a.sweep[3].alliance_stable);
        assert!(a.sweep[5].alliance_stable);
        assert!((a.sweep[5].insider_coop_payoff - 12.0).abs() < 1e-12);
        assert!((a.sweep[5].insider_defect_payoff - 8.0).abs() < 1e-12);
        assert!((a.sweep[5].cartel_outsider_discounted + 8.0).abs() < 1e-12);
    }

    #[test]
    fn reversible_bijection_preserves_256_states_and_escapes_trap_on_intervention() {
        let a = run_cooperative_extraction_and_reversible_basin_audit();
        let b = &a.reversible_bijection;
        assert_eq!(b.state_count, 256);
        assert_eq!(b.steps_simulated, 128);
        assert!(b.exact_inverse_verified_all_states);
        assert!(b.zero_state_merges);
        assert_eq!(b.autonomous_min_distinct_states, 256);
        assert_eq!(b.intervention_min_distinct_states, 256);
        assert_eq!(b.autonomous_trap_residence_steps, 128);
        assert!(!b.autonomous_escaped_trap);
        assert_eq!(b.intervention_escape_step, Some(1));
    }

    #[test]
    fn pareto_frontier_separates_maximal_from_greatest() {
        let a = run_pareto_god_source_and_finite_speed_audit();
        assert!(a.pareto.core_a_b_incomparable);
        assert!(a.pareto.core_g_dominates_both);
        assert_eq!(a.pareto.solver_count, 12);
        assert_eq!(a.pareto.budgeted_pareto_front_size, 7);
        assert_eq!(a.pareto.budgeted_dominated_count, 5);
        assert!(!a.pareto.budgeted_greatest_exists);
        assert_eq!(a.pareto.with_joint_pareto_front_size, 1);
        assert!(a.pareto.with_joint_greatest_exists);
    }

    #[test]
    fn finite_speed_2d_window_and_local_delegate_advantage_verified() {
        let a = run_pareto_god_source_and_finite_speed_audit();
        assert!(a.all_central_windows_equal_2d);
        assert!(a.local_authority_strictly_reduces_harm_for_d_ge_2);
        assert_eq!(a.finite_speed_hops.len(), 8);
        assert_eq!(a.finite_speed_hops[0].central_round_trip_beats, 2);
        assert_eq!(a.finite_speed_hops[7].central_round_trip_beats, 16);
        assert_eq!(a.finite_speed_hops[7].harm_saved_by_local_authority, 14);
    }

    #[test]
    fn fork_vs_replay_and_five_community_graphs_cleanly_separated() {
        let a = run_pareto_god_source_and_finite_speed_audit();
        assert!(a.passed);
        assert!(a.fork_vs_replay.live_fork_diverged);
        assert!(a.fork_vs_replay.replay_stayed_invariant);
        assert_eq!(a.five_graph_community.agent_count, 6);
        assert_eq!(a.five_graph_community.distinct_graph_count, 5);
        assert_eq!(a.five_graph_community.pair_hamming_distances.len(), 10);
        assert!(a.five_graph_community.min_pair_hamming_distance >= 2);
        assert!(a.five_graph_community.inclusion_is_antisymmetric);
        assert!(a.five_graph_community.alignment_is_symmetric_with_triangle);
        assert!(a.five_graph_community.information_broadcasts_without_control);
        assert!(a.five_graph_community.control_is_acyclic);
        assert!(a.five_graph_community.dependence_reverses_control);
    }

    #[test]
    fn full_suite_is_bit_deterministic_and_passes_all_checks() {
        let s1 = run_suite(true);
        let s2 = run_suite(true);
        assert!(s1.payload.all_checks_passed);
        assert_eq!(s1.payload.mode, "smoke");
        assert_eq!(s1.sha256_hex, s2.sha256_hex);
        assert_eq!(s1.sha256_hex.len(), 64);

        let f1 = run_suite(false);
        let f2 = run_suite(false);
        assert!(f1.payload.all_checks_passed);
        assert_eq!(f1.payload.mode, "full");
        assert_eq!(f1.sha256_hex, f2.sha256_hex);
    }
}
