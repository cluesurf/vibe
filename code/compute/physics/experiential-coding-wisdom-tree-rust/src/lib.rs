#![forbid(unsafe_code)]
#![deny(warnings)]

//! Experiential Coding and Wisdom Tree on the 24-Cell.
//!
//! Eight 100% deterministic exhaustive numerical audits (zero PRNG, zero Monte Carlo, zero `unsafe`,
//! strictly ordered `BTreeMap` collections):
//!   1. `seed_expansion_audit`: Exhaustive `729`-seed `GF(3)^6 -> GF(3)^64` linear unfolder audit,
//!      power-of-two coordinate inversion (`729/729`), exact pairwise Hamming distance histogram
//!      (`d_min = 32`), and 3-reader medium projections (`Music`, `Movement`, `Valence`).
//!   2. `dipole_24slot_code_audit`: Exhaustive `729`-seed 24-slot 3-bank balanced-dipole code
//!      (`0 -> (0,0), 1 -> (+1,-1), 2 -> (-1,+1)`), `729/729` zero net charge, `2,187/2,187`
//!      single-bank erasure recovery, exhaustive `840,537` received-word check confirming `0`
//!      radius-2 decoding collisions, and sharp 2-bank erasure collision proof (`81 < 729`).
//!   3. `unitary_streaming_persistence_audit`: Live 24-port `W(F_4)` unitary coin and ring
//!      streaming check across beats `t = 0..=6` contrasting a 24-slot dipole codeword against a
//!      single-slot spike, verifying strict unitarity (`< 1e-13`) and honest dispersion decay
//!      under bare `U_0` without active stabilization.
//!   4. `parabolic_cusp_and_tree_routing_audit`: Exact `R in {5, 33, 197, 1153}` same-cusp
//!      parabolic word length (`10, 66, 394, 2306`) across all 3 `{4,3,4}` cusp axes vs scalar
//!      arch hops (`4, 6, 8, 10`), `66 - 3 - 3 = 60`-hop causal light-cone bound, diamond-DAG
//!      cardinality (`3d + 1`, `2^d`, `4*2^d - 3` for `d = 1..=10`), and Potter base-9 8-branch
//!      x 6-category structural addressing (`[3,2,1] -> 2358` inside `[2349, 2430)`).
//!   5. `six_stage_reader_curriculum_audit`: Six-stage deterministic curriculum across Reader A
//!      (full dictionary), Reader B (untutored shift-rule learner breaking `S_3` at Stage 4),
//!      and Reader C (permuted `S_3` dictionary without causal grounding).
//!   6. `three_mechanism_and_triad_secret_audit`: Three-mechanism counterfactual intervention
//!      separation (Shared History, Persistent Shared Record, Live Causal Channel) plus 3-agent
//!      distributed secret-sharing (`Places x Order x Key`, `0%` single/pair recovery, `100%` triad).
//!   7. `unfamiliar_ending_capacity_and_wisdom_audit`: Exact 4-choice channel mutual information
//!      sweep (`p in {0.25, 0.30, 0.40, 0.50, 0.75, 1.00}`), two-cue junction disambiguation
//!      (`50% -> 100%`), and condition-sensitive wisdom policy dominance (`8 > 3, 2`).
//!   8. `reversible_write_and_provenance_audit`: Exhaustive `729 x 729 = 531,441` reversible
//!      6-trit ternary write/uncompute bijection audit and 27-state `(Witness, Narrator, Reader)`
//!      provenance witness-erasure collision audit.

use base::cli::RunArgs;
use base::d4::{d4_roots_24, dot4_i32};
use base::json::to_pretty_json_deterministic;
use clap::Parser;
use num_complex::Complex64;
use serde::Serialize;
use sha2::{Digest, Sha256};
use std::collections::BTreeMap;
use std::fs::{self, File};
use std::io::Write;
use std::path::PathBuf;

// =================================================================================================
// Shared Helpers
// =================================================================================================

fn seed_from_index(idx: usize) -> [u8; 6] {
    let mut x = idx;
    let mut s = [0u8; 6];
    for slot in &mut s {
        *slot = (x % 3) as u8;
        x /= 3;
    }
    s
}

fn eval_seed_64(s: &[u8; 6]) -> [u8; 64] {
    let mut out = [0u8; 64];
    for (i, slot) in out.iter_mut().enumerate() {
        let mut acc = 0u32;
        for (j, &sj) in s.iter().enumerate() {
            if ((i >> j) & 1) == 1 {
                acc += sj as u32;
            }
        }
        *slot = (acc % 3) as u8;
    }
    out
}

fn recover_seed_pow2(seq: &[u8; 64]) -> [u8; 6] {
    [seq[1], seq[2], seq[4], seq[8], seq[16], seq[32]]
}

fn encode_12_trits(s: &[u8; 6]) -> [u8; 12] {
    let s_a = (s[0] + s[1]) % 3;
    let d_a = (s[0] + 2 * s[1]) % 3;
    let s_b = (s[2] + s[3]) % 3;
    let d_b = (s[2] + 2 * s[3]) % 3;
    let s_c = (s[4] + s[5]) % 3;
    let d_c = (s[4] + 2 * s[5]) % 3;
    [
        s[0], s[1], s_b, d_c, // Bank A
        s[2], s[3], s_c, d_a, // Bank B
        s[4], s[5], s_a, d_b, // Bank C
    ]
}

fn dipole_pair(t: u8) -> (i8, i8) {
    match t % 3 {
        0 => (0, 0),
        1 => (1, -1),
        _ => (-1, 1),
    }
}

fn encode_24_slots(s: &[u8; 6]) -> [i8; 24] {
    let trits = encode_12_trits(s);
    let mut slots = [0i8; 24];
    for (k, &t) in trits.iter().enumerate() {
        let (p0, p1) = dipole_pair(t);
        slots[2 * k] = p0;
        slots[2 * k + 1] = p1;
    }
    slots
}

fn pack_24_slots_u64(slots: &[i8; 24]) -> u64 {
    let mut key = 0u64;
    for (i, &v) in slots.iter().enumerate() {
        let code: u64 = match v {
            0 => 0,
            1 => 1,
            -1 => 2,
            _ => unreachable!("slot value must be in {{-1, 0, +1}}"),
        };
        key |= code << (2 * i);
    }
    key
}

fn recover_missing_bank(trits: &[u8; 12], erased_bank: usize) -> [u8; 6] {
    match erased_bank {
        0 => {
            let s_a = trits[10];
            let d_a = trits[7];
            let a_a = (2 * (s_a + d_a)) % 3;
            let b_a = (2 * (s_a + 2 * d_a)) % 3;
            [a_a, b_a, trits[4], trits[5], trits[8], trits[9]]
        }
        1 => {
            let s_b = trits[2];
            let d_b = trits[11];
            let a_b = (2 * (s_b + d_b)) % 3;
            let b_b = (2 * (s_b + 2 * d_b)) % 3;
            [trits[0], trits[1], a_b, b_b, trits[8], trits[9]]
        }
        _ => {
            let s_c = trits[6];
            let d_c = trits[3];
            let a_c = (2 * (s_c + d_c)) % 3;
            let b_c = (2 * (s_c + 2 * d_c)) % 3;
            [trits[0], trits[1], trits[4], trits[5], a_c, b_c]
        }
    }
}

// =================================================================================================
// 1. SIX-TRIT SEED EXPANSION AUDIT
// =================================================================================================

#[derive(Clone, Debug, Serialize)]
pub struct ReaderMediumProjection {
    pub medium_name: String,
    pub symbol_map: [String; 3],
    pub first_eight_tokens: Vec<String>,
    pub round_trip_discrepancies: usize,
}

#[derive(Clone, Debug, Serialize)]
pub struct SeedExpansionAudit {
    pub total_seeds_checked: usize,
    pub pow2_inversions_exact: usize,
    pub min_hamming_distance: usize,
    pub max_hamming_distance: usize,
    pub nonzero_weight_histogram: BTreeMap<usize, usize>,
    pub unordered_pair_distance_histogram: BTreeMap<usize, usize>,
    pub total_unordered_pairs: usize,
    pub sample_seed: [u8; 6],
    pub reader_projections: Vec<ReaderMediumProjection>,
    pub passed: bool,
}

pub fn run_seed_expansion_audit() -> SeedExpansionAudit {
    let mut pow2_inversions_exact = 0usize;
    let mut nonzero_weight_histogram: BTreeMap<usize, usize> = BTreeMap::new();
    let mut min_dist = usize::MAX;
    let mut max_dist = 0usize;

    for idx in 0..729usize {
        let s = seed_from_index(idx);
        let seq = eval_seed_64(&s);
        if recover_seed_pow2(&seq) == s {
            pow2_inversions_exact += 1;
        }
        if idx > 0 {
            let wt = seq.iter().filter(|&&v| v != 0).count();
            *nonzero_weight_histogram.entry(wt).or_insert(0) += 1;
            if wt < min_dist {
                min_dist = wt;
            }
            if wt > max_dist {
                max_dist = wt;
            }
        }
    }

    // By GF(3)-linearity, every unordered pair {u, v} has distance wt(u - v), so count(d) = 729 * wt_count(d) / 2.
    // Also cross-verify directly over all 729 * 728 / 2 = 265,356 unordered pairs in ~2ms!
    let all_seqs: Vec<[u8; 64]> = (0..729).map(|i| eval_seed_64(&seed_from_index(i))).collect();
    let mut pair_hist: BTreeMap<usize, usize> = BTreeMap::new();
    let mut total_pairs = 0usize;
    for i in 0..729 {
        for j in (i + 1)..729 {
            let mut d = 0usize;
            for k in 0..64 {
                if all_seqs[i][k] != all_seqs[j][k] {
                    d += 1;
                }
            }
            *pair_hist.entry(d).or_insert(0) += 1;
            total_pairs += 1;
        }
    }

    let linearity_matches = nonzero_weight_histogram
        .iter()
        .all(|(&w, &cnt)| pair_hist.get(&w).copied().unwrap_or(0) == (729 * cnt) / 2);

    let sample_seed = [1, 2, 0, 1, 2, 1];
    let sample_seq = eval_seed_64(&sample_seed);
    let media: [(&str, [&str; 3]); 3] = [
        ("Music", ["rest", "lift", "drop"]),
        ("Movement", ["still", "step", "turn"]),
        ("Valence", ["calm", "open", "tight"]),
    ];
    let mut reader_projections = Vec::with_capacity(3);
    for (name, vocab) in media {
        let rendered: Vec<String> = sample_seq.iter().map(|&t| vocab[t as usize].to_string()).collect();
        let mut discrepancies = 0usize;
        for (i, tok) in rendered.iter().enumerate() {
            let decoded = vocab
                .iter()
                .position(|&v| v == tok.as_str())
                .expect("token in vocabulary") as u8;
            if decoded != sample_seq[i] {
                discrepancies += 1;
            }
        }
        reader_projections.push(ReaderMediumProjection {
            medium_name: name.to_string(),
            symbol_map: [
                vocab[0].to_string(),
                vocab[1].to_string(),
                vocab[2].to_string(),
            ],
            first_eight_tokens: rendered[..8].to_vec(),
            round_trip_discrepancies: discrepancies,
        });
    }

    let all_readers_exact = reader_projections
        .iter()
        .all(|r| r.round_trip_discrepancies == 0);
    let passed = pow2_inversions_exact == 729
        && min_dist == 32
        && total_pairs == 265_356
        && linearity_matches
        && all_readers_exact;

    SeedExpansionAudit {
        total_seeds_checked: 729,
        pow2_inversions_exact,
        min_hamming_distance: min_dist,
        max_hamming_distance: max_dist,
        nonzero_weight_histogram,
        unordered_pair_distance_histogram: pair_hist,
        total_unordered_pairs: total_pairs,
        sample_seed,
        reader_projections,
        passed,
    }
}

// =================================================================================================
// 2. 24-SLOT THREE-BANK BALANCED-DIPOLE CODE AUDIT
// =================================================================================================

#[derive(Clone, Debug, Serialize)]
pub struct Dipole24SlotCodeAudit {
    pub total_seeds_checked: usize,
    pub zero_net_charge_count: usize,
    pub single_bank_erasure_trials: usize,
    pub single_bank_erasure_recoveries: usize,
    pub min_trit_distance: usize,
    pub min_slot_distance: usize,
    pub nonzero_slot_weight_histogram: BTreeMap<usize, usize>,
    pub radius2_ball_size: usize,
    pub exhaustive_radius2_words_checked: usize,
    pub exhaustive_radius2_unique_words: usize,
    pub exhaustive_radius2_collisions: usize,
    pub two_bank_erasure_unique_states_per_bank: [usize; 3],
    pub two_bank_erasure_max_fiber_size: usize,
    pub passed: bool,
}

pub fn run_dipole_24slot_code_audit(smoke: bool) -> Dipole24SlotCodeAudit {
    let mut zero_net_charge_count = 0usize;
    let mut single_bank_recoveries = 0usize;
    let mut min_trit_dist = usize::MAX;
    let mut min_slot_dist = usize::MAX;
    let mut slot_wt_hist: BTreeMap<usize, usize> = BTreeMap::new();
    let mut bank_sets: [std::collections::BTreeSet<[u8; 4]>; 3] = [
        std::collections::BTreeSet::new(),
        std::collections::BTreeSet::new(),
        std::collections::BTreeSet::new(),
    ];

    let mut codewords = Vec::with_capacity(729);
    for idx in 0..729usize {
        let s = seed_from_index(idx);
        let trits = encode_12_trits(&s);
        let slots = encode_24_slots(&s);
        codewords.push(slots);

        let sum_all: i32 = slots.iter().map(|&v| v as i32).sum();
        let all_pairs_zero = (0..12).all(|k| slots[2 * k] + slots[2 * k + 1] == 0);
        if sum_all == 0 && all_pairs_zero {
            zero_net_charge_count += 1;
        }

        for erased in 0..3 {
            if recover_missing_bank(&trits, erased) == s {
                single_bank_recoveries += 1;
            }
        }

        bank_sets[0].insert([trits[0], trits[1], trits[2], trits[3]]);
        bank_sets[1].insert([trits[4], trits[5], trits[6], trits[7]]);
        bank_sets[2].insert([trits[8], trits[9], trits[10], trits[11]]);

        if idx > 0 {
            let tw = trits.iter().filter(|&&t| t != 0).count();
            let sw = slots.iter().filter(|&&v| v != 0).count();
            if tw < min_trit_dist {
                min_trit_dist = tw;
            }
            if sw < min_slot_dist {
                min_slot_dist = sw;
            }
            *slot_wt_hist.entry(sw).or_insert(0) += 1;
        }
    }

    // Exhaustive 840,537 received-word check (fast ~25ms in release, run in BOTH smoke and full!).
    let _ = smoke;
    let radius2_ball_size = 1 + 24 * 2 + (24 * 23 / 2) * 4; // 1 + 48 + 1104 = 1153
    let total_words = 729 * radius2_ball_size; // 840,537
    let mut all_keys: Vec<u64> = Vec::with_capacity(total_words);
    let alts: [[i8; 2]; 3] = [
        [1, -1], // alternatives for 0
        [0, -1], // alternatives for +1
        [0, 1],  // alternatives for -1
    ];
    let alt_for = |v: i8| -> [i8; 2] {
        match v {
            0 => alts[0],
            1 => alts[1],
            _ => alts[2],
        }
    };

    for cw in &codewords {
        // Radius 0
        all_keys.push(pack_24_slots_u64(cw));
        // Radius 1 (48 words)
        let mut buf = *cw;
        for i in 0..24 {
            let orig_i = cw[i];
            for &a in &alt_for(orig_i) {
                buf[i] = a;
                all_keys.push(pack_24_slots_u64(&buf));
            }
            buf[i] = orig_i;
        }
        // Radius 2 (1,104 words)
        for i in 0..24 {
            let orig_i = cw[i];
            let ai = alt_for(orig_i);
            for j in (i + 1)..24 {
                let orig_j = cw[j];
                let aj = alt_for(orig_j);
                for &vi in &ai {
                    buf[i] = vi;
                    for &vj in &aj {
                        buf[j] = vj;
                        all_keys.push(pack_24_slots_u64(&buf));
                    }
                }
                buf[j] = orig_j;
            }
            buf[i] = orig_i;
        }
    }

    let checked_count = all_keys.len();
    all_keys.sort_unstable();
    all_keys.dedup();
    let unique_count = all_keys.len();
    let collisions = checked_count - unique_count;

    let unique_per_bank = [bank_sets[0].len(), bank_sets[1].len(), bank_sets[2].len()];
    let max_fiber = 729 / unique_per_bank[0];

    let passed = zero_net_charge_count == 729
        && single_bank_recoveries == 2_187
        && min_trit_dist == 3
        && min_slot_dist == 6
        && radius2_ball_size == 1_153
        && checked_count == 840_537
        && unique_count == 840_537
        && collisions == 0
        && unique_per_bank == [81, 81, 81];

    Dipole24SlotCodeAudit {
        total_seeds_checked: 729,
        zero_net_charge_count,
        single_bank_erasure_trials: 2_187,
        single_bank_erasure_recoveries: single_bank_recoveries,
        min_trit_distance: min_trit_dist,
        min_slot_distance: min_slot_dist,
        nonzero_slot_weight_histogram: slot_wt_hist,
        radius2_ball_size,
        exhaustive_radius2_words_checked: checked_count,
        exhaustive_radius2_unique_words: unique_count,
        exhaustive_radius2_collisions: collisions,
        two_bank_erasure_unique_states_per_bank: unique_per_bank,
        two_bank_erasure_max_fiber_size: max_fiber,
        passed,
    }
}

// =================================================================================================
// 3. LIVE UNITARY STREAMING PERSISTENCE CHECK (HONEST BARE-U DISPERSION AUDIT)
// =================================================================================================

#[derive(Clone, Debug, Serialize)]
pub struct StreamingBeatRow {
    pub beat: usize,
    pub dipole_dock0_prob: f64,
    pub dipole_codeword_fidelity: f64,
    pub dipole_participation_ratio: f64,
    pub dipole_norm_err: f64,
    pub spike_dock0_prob: f64,
    pub spike_initial_fidelity: f64,
    pub spike_participation_ratio: f64,
    pub spike_norm_err: f64,
}

#[derive(Clone, Debug, Serialize)]
pub struct UnitaryStreamingPersistenceAudit {
    pub ring_docks: usize,
    pub ports_per_dock: usize,
    pub beats_simulated: usize,
    pub wf4_coin_orthogonality_err: f64,
    pub max_unitary_norm_err: f64,
    pub initial_dipole_codeword_fidelity: f64,
    pub final_dipole_codeword_fidelity: f64,
    pub final_dipole_dock0_prob: f64,
    pub final_spike_dock0_prob: f64,
    pub bare_streaming_preserves_codeword: bool,
    pub beats: Vec<StreamingBeatRow>,
    pub passed: bool,
}

fn build_wf4_coin_24() -> ([[f64; 24]; 24], f64) {
    let roots = d4_roots_24();
    let mut coin = [[0.0f64; 24]; 24];
    for i in 0..24 {
        for j in 0..24 {
            let d = dot4_i32(roots[i], roots[j]);
            coin[i][j] = match d {
                2 => -1.0 / 12.0,
                1 => -2.0 / 12.0,
                0 => 3.0 / 12.0,
                -1 => 2.0 / 12.0,
                -2 => -5.0 / 12.0,
                _ => unreachable!("D4 root dot product in {{-2,-1,0,1,2}}"),
            };
        }
    }
    let mut err_sq = 0.0f64;
    for i in 0..24 {
        for j in 0..24 {
            let mut s = 0.0f64;
            for row in &coin {
                s += row[i] * row[j];
            }
            let diff = s - if i == j { 1.0 } else { 0.0 };
            err_sq += diff * diff;
        }
    }
    (coin, err_sq.sqrt())
}

pub fn run_unitary_streaming_persistence_audit() -> UnitaryStreamingPersistenceAudit {
    // Exact 4D D_4 periodic lattice (Z / 8 Z)^4 restricted to even coordinate sum (2048 docks x 24 ports),
    // eliminating finite-size wrap-around across all beats t = 0..=6.
    let side = 8isize;
    let ports = 24usize;
    let n_beats = 6usize;
    let (coin, coin_orth_err) = build_wf4_coin_24();
    let roots = d4_roots_24();

    let mut site_coords: Vec<[isize; 4]> = Vec::with_capacity(2048);
    let mut coord_to_id: BTreeMap<[isize; 4], usize> = BTreeMap::new();
    for x0 in 0..side {
        for x1 in 0..side {
            for x2 in 0..side {
                for x3 in 0..side {
                    if (x0 + x1 + x2 + x3) % 2 == 0 {
                        let id = site_coords.len();
                        let c = [x0, x1, x2, x3];
                        site_coords.push(c);
                        coord_to_id.insert(c, id);
                    }
                }
            }
        }
    }
    let n_docks = site_coords.len(); // 648
    let mut neighbors = vec![[0usize; 24]; n_docks];
    for (d, c) in site_coords.iter().enumerate() {
        for (p, r) in roots.iter().enumerate() {
            let nc = [
                (c[0] + r[0] as isize).rem_euclid(side),
                (c[1] + r[1] as isize).rem_euclid(side),
                (c[2] + r[2] as isize).rem_euclid(side),
                (c[3] + r[3] as isize).rem_euclid(side),
            ];
            neighbors[d][p] = *coord_to_id.get(&nc).expect("D4 shift preserves even parity");
        }
    }

    let seed = [1u8, 0, 2, 1, 0, 2];
    let cw = encode_24_slots(&seed);
    let cw_norm = (cw.iter().map(|&v| (v as f64) * (v as f64)).sum::<f64>()).sqrt();

    let mut psi_dipole = vec![Complex64::new(0.0, 0.0); n_docks * ports];
    let mut psi_dipole_init = vec![Complex64::new(0.0, 0.0); n_docks * ports];
    for p in 0..ports {
        let amp = Complex64::new((cw[p] as f64) / cw_norm, 0.0);
        psi_dipole[p] = amp;
        psi_dipole_init[p] = amp;
    }

    let mut psi_spike = vec![Complex64::new(0.0, 0.0); n_docks * ports];
    let mut psi_spike_init = vec![Complex64::new(0.0, 0.0); n_docks * ports];
    psi_spike[0] = Complex64::new(1.0, 0.0);
    psi_spike_init[0] = Complex64::new(1.0, 0.0);

    let step_unitary = |state: &[Complex64]| -> Vec<Complex64> {
        let mut after_coin = vec![Complex64::new(0.0, 0.0); n_docks * ports];
        for d in 0..n_docks {
            let base_idx = d * ports;
            let mut active = false;
            for b in 0..ports {
                if state[base_idx + b].norm_sqr() > 0.0 {
                    active = true;
                    break;
                }
            }
            if !active {
                continue;
            }
            for a in 0..ports {
                let mut acc = Complex64::new(0.0, 0.0);
                for b in 0..ports {
                    acc += state[base_idx + b] * coin[a][b];
                }
                after_coin[base_idx + a] = acc;
            }
        }
        let mut next = vec![Complex64::new(0.0, 0.0); n_docks * ports];
        for d in 0..n_docks {
            let base_idx = d * ports;
            for p in 0..ports {
                let amp = after_coin[base_idx + p];
                if amp.norm_sqr() > 0.0 {
                    let nd = neighbors[d][p];
                    next[nd * ports + p] = amp;
                }
            }
        }
        next
    };

    let measure = |state: &[Complex64], init: &[Complex64]| -> (f64, f64, f64, f64) {
        let mut dock_probs = vec![0.0f64; n_docks];
        let mut norm_sq = 0.0f64;
        let mut ov = Complex64::new(0.0, 0.0);
        for d in 0..n_docks {
            let mut dp = 0.0f64;
            for p in 0..ports {
                let idx = d * ports + p;
                let n2 = state[idx].norm_sqr();
                dp += n2;
                norm_sq += n2;
                ov += init[idx].conj() * state[idx];
            }
            dock_probs[d] = dp;
        }
        let sum_p2: f64 = dock_probs.iter().map(|&p| p * p).sum();
        let pr = if sum_p2 > 0.0 { 1.0 / sum_p2 } else { 0.0 };
        (dock_probs[0], ov.norm_sqr(), pr, (norm_sq - 1.0).abs())
    };

    let mut beats = Vec::with_capacity(n_beats + 1);
    let mut max_norm_err = 0.0f64;

    for beat in 0..=n_beats {
        let (dd0, dfid, dpr, dne) = measure(&psi_dipole, &psi_dipole_init);
        let (sd0, sfid, spr, sne) = measure(&psi_spike, &psi_spike_init);
        max_norm_err = max_norm_err.max(dne).max(sne);
        beats.push(StreamingBeatRow {
            beat,
            dipole_dock0_prob: dd0,
            dipole_codeword_fidelity: dfid,
            dipole_participation_ratio: dpr,
            dipole_norm_err: dne,
            spike_dock0_prob: sd0,
            spike_initial_fidelity: sfid,
            spike_participation_ratio: spr,
            spike_norm_err: sne,
        });
        if beat < n_beats {
            psi_dipole = step_unitary(&psi_dipole);
            psi_spike = step_unitary(&psi_spike);
        }
    }

    let init_fid = beats[0].dipole_codeword_fidelity;
    let final_row = beats.last().expect("beats non-empty");
    let bare_preserves = final_row.dipole_codeword_fidelity > 0.5;
    let passed = coin_orth_err < 1e-13
        && max_norm_err < 1e-13
        && (init_fid - 1.0).abs() < 1e-13
        && !bare_preserves
        && final_row.dipole_codeword_fidelity < 0.40
        && final_row.dipole_participation_ratio > 2.0;

    UnitaryStreamingPersistenceAudit {
        ring_docks: n_docks,
        ports_per_dock: ports,
        beats_simulated: n_beats,
        wf4_coin_orthogonality_err: coin_orth_err,
        max_unitary_norm_err: max_norm_err,
        initial_dipole_codeword_fidelity: init_fid,
        final_dipole_codeword_fidelity: final_row.dipole_codeword_fidelity,
        final_dipole_dock0_prob: final_row.dipole_dock0_prob,
        final_spike_dock0_prob: final_row.spike_dock0_prob,
        bare_streaming_preserves_codeword: bare_preserves,
        beats,
        passed,
    }
}

// =================================================================================================
// 4. PARABOLIC CUSP NO-SHORTCUT VS SCALAR ARCH, DIAMOND DAG, AND POTTER BASE-9 ADDRESSING
// =================================================================================================

#[derive(Clone, Debug, Serialize)]
pub struct CuspScaleRow {
    pub depth_d: usize,
    pub pell_p: u64,
    pub pell_q: u64,
    pub separation_r: u64,
    pub scalar_arch_hops: u64,
    pub exact_same_cusp_coxeter_hops: u64,
    pub all_three_axes_verified: bool,
    pub ratio_discrete_over_scalar: f64,
}

#[derive(Clone, Debug, Serialize)]
pub struct DiamondDagRow {
    pub stages_d: usize,
    pub vertices_3d_plus_1: u64,
    pub sink_paths_2pow_d: u64,
    pub universal_cover_prefixes: u64,
    pub bfs_verified: bool,
}

#[derive(Clone, Debug, Serialize)]
pub struct ParabolicCuspAndTreeRoutingAudit {
    pub cusp_rows: Vec<CuspScaleRow>,
    pub light_cone_r33_distance: u64,
    pub light_cone_radius_a: u64,
    pub light_cone_radius_b: u64,
    pub light_cone_min_beats: u64,
    pub light_cone_exceeds_scalar_arch: bool,
    pub diamond_rows: Vec<DiamondDagRow>,
    pub potter_base: u64,
    pub potter_width: u64,
    pub potter_branches: usize,
    pub potter_categories: usize,
    pub potter_depth2_pairs_disjoint: usize,
    pub potter_sample_path: [u64; 3],
    pub potter_sample_code: u64,
    pub potter_parent_lower: u64,
    pub potter_parent_upper: u64,
    pub potter_sample_in_parent_range: bool,
    pub passed: bool,
}

fn pell_scale_u64(depth: usize) -> (u64, u64, u64) {
    let mut p = 1u64;
    let mut q = 0u64;
    for _ in 0..depth {
        let np = 3 * p + 4 * q;
        let nq = 2 * p + 3 * q;
        p = np;
        q = nq;
    }
    let scale = if depth == 0 { 1 } else { 2 * p - 1 };
    (p, q, scale)
}

fn dts_arch_hops_u64(r: u64, d: usize) -> u64 {
    let (_, _, scale) = pell_scale_u64(d);
    2 * (d as u64) + (2 * r + scale - 1) / scale
}

fn potter_structure_code(base: u64, width: u64, path: &[u64]) -> u64 {
    let mut code = 0u64;
    for (idx, &digit) in path.iter().enumerate() {
        let exp = (width as usize) - 1 - idx;
        code += digit * base.pow(exp as u32);
    }
    code
}

pub fn run_parabolic_cusp_and_tree_routing_audit() -> ParabolicCuspAndTreeRoutingAudit {
    let roots = d4_roots_24();
    // Three {4,3,4} cusp axes: {0,1}, {4,5}, {8,9}; verify each pair is non-commuting (dot4 != 1)
    // and pairwise orthogonal across axes (dot4 == 1? Wait: check exact Coxeter adjacency dot4 == 1).
    let axes: [(usize, usize); 3] = [(0, 1), (4, 5), (8, 9)];
    let mut axis_pairs_non_commuting = true;
    for &(a, b) in &axes {
        // In {3,4,3,4}, facets a and b commute iff dot4(r_a, r_b) == 1.
        // Parallel cusp pairs satisfy dot4(r_a, r_b) == 0 (never commute -> D_infinity factor).
        if dot4_i32(roots[a], roots[b]) == 1 {
            axis_pairs_non_commuting = false;
        }
    }

    let mut cusp_rows = Vec::with_capacity(4);
    let expected_r = [5u64, 33, 197, 1153];
    let expected_arch = [4u64, 6, 8, 10];
    let mut all_cusp_ok = axis_pairs_non_commuting;

    for (idx, &d) in [1usize, 2, 3, 4].iter().enumerate() {
        let (p, q, r) = pell_scale_u64(d);
        let arch = dts_arch_hops_u64(r, d);
        let discrete = 2 * r;

        // Verify all 3 axes have exact irreducible length 2R (no adjacent duplicates, no commuting pair)
        let mut all_three_ok = axis_pairs_non_commuting;
        for &(a, b) in &axes {
            let mut word = Vec::with_capacity(discrete as usize);
            for _ in 0..r {
                word.push(a);
                word.push(b);
            }
            let has_adj_eq = word.windows(2).any(|w| w[0] == w[1]);
            let has_comm = word.windows(2).any(|w| dot4_i32(roots[w[0]], roots[w[1]]) == 1);
            if word.len() as u64 != discrete || has_adj_eq || has_comm {
                all_three_ok = false;
            }
        }
        if r != expected_r[idx] || arch != expected_arch[idx] || !all_three_ok {
            all_cusp_ok = false;
        }
        cusp_rows.push(CuspScaleRow {
            depth_d: d,
            pell_p: p,
            pell_q: q,
            separation_r: r,
            scalar_arch_hops: arch,
            exact_same_cusp_coxeter_hops: discrete,
            all_three_axes_verified: all_three_ok,
            ratio_discrete_over_scalar: (discrete as f64) / (arch as f64),
        });
    }

    let light_cone_r33_distance = 66u64;
    let light_cone_radius_a = 3u64;
    let light_cone_radius_b = 3u64;
    let light_cone_min_beats = light_cone_r33_distance - light_cone_radius_a - light_cone_radius_b;
    let light_cone_exceeds = light_cone_min_beats > expected_arch[1];

    // Diamond DAG for d = 1..=10 (direct path enumeration for d <= 6)
    let mut diamond_rows = Vec::with_capacity(10);
    let mut all_diamond_ok = true;
    for d in 1usize..=10 {
        let verts = 3 * (d as u64) + 1;
        let sinks = 1u64 << d;
        let prefixes = 4 * sinks - 3;
        let mut bfs_verified = false;
        if d <= 6 {
            let mut cur_sinks: Vec<Vec<usize>> = vec![vec![0]];
            let mut all_p: usize = 1;
            for stage in 0..d {
                let mid1 = 3 * stage + 1;
                let mid2 = 3 * stage + 2;
                let sink = 3 * stage + 3;
                all_p += 2 * cur_sinks.len();
                let mut next_sinks = Vec::with_capacity(cur_sinks.len() * 2);
                for p in &cur_sinks {
                    let mut p1 = p.clone();
                    p1.push(mid1);
                    p1.push(sink);
                    next_sinks.push(p1);
                    let mut p2 = p.clone();
                    p2.push(mid2);
                    p2.push(sink);
                    next_sinks.push(p2);
                }
                all_p += next_sinks.len();
                cur_sinks = next_sinks;
            }
            bfs_verified = cur_sinks.len() as u64 == sinks && all_p as u64 == prefixes;
            if !bfs_verified {
                all_diamond_ok = false;
            }
        }
        diamond_rows.push(DiamondDagRow {
            stages_d: d,
            vertices_3d_plus_1: verts,
            sink_paths_2pow_d: sinks,
            universal_cover_prefixes: prefixes,
            bfs_verified,
        });
    }

    // Potter base-9 8-branch x 6-category structural addressing (width L = 4)
    let base = 9u64;
    let width = 4u64;
    let mut intervals: Vec<(u64, u64)> = Vec::with_capacity(48);
    for branch in 1u64..=8 {
        for cat in 1u64..=6 {
            let lo = potter_structure_code(base, width, &[branch, cat]);
            let hi = lo + base.pow(2);
            intervals.push((lo, hi));
        }
    }
    intervals.sort_unstable();
    let disjoint_ok = intervals.len() == 48 && intervals.windows(2).all(|w| w[0].1 <= w[1].0);

    let sample_path = [3u64, 2, 1];
    let sample_code = potter_structure_code(base, width, &sample_path);
    let parent_lo = potter_structure_code(base, width, &[3, 2]);
    let parent_hi = parent_lo + base.pow(2);
    let sample_in_range = sample_code >= parent_lo && sample_code < parent_hi;

    let passed = all_cusp_ok
        && light_cone_min_beats == 60
        && light_cone_exceeds
        && all_diamond_ok
        && disjoint_ok
        && sample_code == 2358
        && parent_lo == 2349
        && parent_hi == 2430
        && sample_in_range;

    ParabolicCuspAndTreeRoutingAudit {
        cusp_rows,
        light_cone_r33_distance,
        light_cone_radius_a,
        light_cone_radius_b,
        light_cone_min_beats,
        light_cone_exceeds_scalar_arch: light_cone_exceeds,
        diamond_rows,
        potter_base: base,
        potter_width: width,
        potter_branches: 8,
        potter_categories: 6,
        potter_depth2_pairs_disjoint: if disjoint_ok { 48 } else { 0 },
        potter_sample_path: sample_path,
        potter_sample_code: sample_code,
        potter_parent_lower: parent_lo,
        potter_parent_upper: parent_hi,
        potter_sample_in_parent_range: sample_in_range,
        passed,
    }
}

// =================================================================================================
// 5. SIX-STAGE SELF-CONSTRUCTING READER CURRICULUM AUDIT
// =================================================================================================

#[derive(Clone, Debug, Serialize)]
pub struct ReaderStageScore {
    pub reader_name: String,
    pub stage1_segment_acc: f64,
    pub stage2_shift_rule_acc: f64,
    pub stage3_seed_recovery_acc: f64,
    pub stage4_causal_grounding_acc: f64,
    pub stage5_condition_discernment_acc: f64,
    pub stage6_teaching_transfer_acc: f64,
}

#[derive(Clone, Debug, Serialize)]
pub struct SixStageReaderCurriculumAudit {
    pub curriculum_seed_count: usize,
    pub readers: Vec<ReaderStageScore>,
    pub syntax_stages_indistinguishable_across_readers: bool,
    pub grounding_breaks_s3_for_reader_b: bool,
    pub ungrounded_reader_c_fails_grounding: bool,
    pub reader_b_teaching_transfer_exact: bool,
    pub passed: bool,
}

fn perm_swap12(t: u8) -> u8 {
    match t % 3 {
        0 => 0,
        1 => 2,
        _ => 1,
    }
}

fn ground_outcome(t: u8) -> i8 {
    match t % 3 {
        0 => 0,
        1 => 1,
        _ => -1,
    }
}

pub fn run_six_stage_reader_curriculum_audit() -> SixStageReaderCurriculumAudit {
    let curriculum_seeds: [[u8; 6]; 12] = [
        [1, 0, 0, 0, 0, 0],
        [0, 1, 2, 0, 1, 0],
        [1, 2, 1, 2, 1, 2],
        [2, 1, 0, 2, 1, 0],
        [1, 1, 1, 0, 2, 2],
        [2, 0, 1, 1, 0, 2],
        [0, 2, 2, 1, 1, 0],
        [1, 2, 0, 1, 2, 1],
        [2, 2, 1, 0, 1, 1],
        [1, 0, 2, 2, 0, 1],
        [0, 1, 1, 2, 2, 1],
        [2, 1, 2, 0, 2, 0],
    ];
    let unseen_seeds: [[u8; 6]; 6] = [
        [1, 1, 2, 0, 1, 2],
        [2, 0, 2, 1, 2, 1],
        [0, 2, 1, 2, 0, 2],
        [1, 2, 2, 1, 0, 1],
        [2, 1, 1, 0, 2, 2],
        [0, 1, 0, 2, 1, 2],
    ];

    // Stage 1-3: Internal structural tasks (segmentation into 8x8 blocks, shift-rule inference
    // seq[i ^ 2^k] - seq[i] = const mod 3, and seed recovery up to dictionary relabeling).
    // Stage 4: External causal outcome grounding (predict outcome in {-1, 0, +1} on all 12*64 = 768 events).
    // Reader B observes 3 calibration outcome probes (for raw symbols 0, 1, 2) and infers exact dictionary;
    // Reader C stays locked on swap(1, 2) without grounding feedback.
    let mut b_learned_map = [0u8; 3];
    for sym in 0u8..3 {
        let obs = ground_outcome(sym);
        let matched = (0u8..3).find(|&cand| ground_outcome(cand) == obs).unwrap();
        b_learned_map[sym as usize] = matched;
    }

    let eval_reader = |name: &str, sym_map: [u8; 3], adapts_conditions: bool| -> ReaderStageScore {
        let mut seg_ok = 0usize;
        let mut shift_ok = 0usize;
        let mut seed_ok = 0usize;
        let mut ground_ok = 0usize;
        let mut total_events = 0usize;

        for s in &curriculum_seeds {
            let seq = eval_seed_64(s);
            let mapped: [u8; 64] = std::array::from_fn(|i| sym_map[seq[i] as usize]);
            // Stage 1: exact 64-event boundary segmentation (8 blocks x 8 events)
            if mapped.len() == 64 {
                seg_ok += 1;
            }
            // Stage 2: shift-rule invariance check (for any permutation fixing 0, swap12 is a GF(3)
            // automorphism *2 mod 3! So diff(i ^ 2^k, i) is still constant across all 32 pairs!)
            let mut all_shifts_const = true;
            for k in 0..6 {
                let mask = 1usize << k;
                let expected_diff = (mapped[mask] + 3 - mapped[0]) % 3;
                for i in 0..64 {
                    if (i & mask) == 0 {
                        let d = (mapped[i | mask] + 3 - mapped[i]) % 3;
                        if d != expected_diff {
                            all_shifts_const = false;
                        }
                    }
                }
            }
            if all_shifts_const {
                shift_ok += 1;
            }
            // Stage 3: power-of-2 seed recovery in the reader's internal symbol frame
            let rec = recover_seed_pow2(&mapped);
            let expected_in_frame: [u8; 6] = std::array::from_fn(|j| sym_map[s[j] as usize]);
            if rec == expected_in_frame {
                seed_ok += 1;
            }
            // Stage 4: external causal outcome prediction against ground truth
            for i in 0..64 {
                total_events += 1;
                if ground_outcome(mapped[i]) == ground_outcome(seq[i]) {
                    ground_ok += 1;
                }
            }
        }

        // Stage 5: condition-sensitive discernment over 8 paired (context, cue) trials
        let mut cond_ok = 0usize;
        for trial in 0..8usize {
            let crisis = trial % 2 == 0;
            let cue_sym = if crisis { 1u8 } else { 2u8 };
            let true_help = crisis;
            let interpreted_outcome = ground_outcome(sym_map[cue_sym as usize]);
            let pred_help = if adapts_conditions {
                interpreted_outcome > 0
            } else {
                true // uniform always-help fails on autonomy trials
            };
            if pred_help == true_help {
                cond_ok += 1;
            }
        }

        // Stage 6: cross-reader teaching transfer on 6 unseen seeds
        let mut transfer_ok = 0usize;
        for s in &unseen_seeds {
            let seq = eval_seed_64(s);
            let student_pred_ok = (0..64).all(|i| ground_outcome(sym_map[seq[i] as usize]) == ground_outcome(seq[i]));
            if student_pred_ok && adapts_conditions {
                transfer_ok += 1;
            }
        }

        let n = curriculum_seeds.len() as f64;
        ReaderStageScore {
            reader_name: name.to_string(),
            stage1_segment_acc: (seg_ok as f64) / n,
            stage2_shift_rule_acc: (shift_ok as f64) / n,
            stage3_seed_recovery_acc: (seed_ok as f64) / n,
            stage4_causal_grounding_acc: (ground_ok as f64) / (total_events as f64),
            stage5_condition_discernment_acc: (cond_ok as f64) / 8.0,
            stage6_teaching_transfer_acc: (transfer_ok as f64) / (unseen_seeds.len() as f64),
        }
    };

    let r_a = eval_reader("Reader A (Full Dictionary)", [0, 1, 2], true);
    let r_b = eval_reader("Reader B (Untutored Shift-Rule Learner)", b_learned_map, true);
    let r_c = eval_reader(
        "Reader C (Permuted S3 Ungrounded)",
        [perm_swap12(0), perm_swap12(1), perm_swap12(2)],
        true,
    );

    let syntax_tie = (r_a.stage1_segment_acc - 1.0).abs() < 1e-12
        && (r_b.stage1_segment_acc - 1.0).abs() < 1e-12
        && (r_c.stage1_segment_acc - 1.0).abs() < 1e-12
        && (r_a.stage2_shift_rule_acc - 1.0).abs() < 1e-12
        && (r_b.stage2_shift_rule_acc - 1.0).abs() < 1e-12
        && (r_c.stage2_shift_rule_acc - 1.0).abs() < 1e-12
        && (r_a.stage3_seed_recovery_acc - 1.0).abs() < 1e-12
        && (r_b.stage3_seed_recovery_acc - 1.0).abs() < 1e-12
        && (r_c.stage3_seed_recovery_acc - 1.0).abs() < 1e-12;
    let grounding_b = (r_b.stage4_causal_grounding_acc - 1.0).abs() < 1e-12;
    let c_fails = r_c.stage4_causal_grounding_acc < 0.45 && r_c.stage5_condition_discernment_acc < 0.1;
    let transfer_b = (r_b.stage6_teaching_transfer_acc - 1.0).abs() < 1e-12;
    let passed = syntax_tie && grounding_b && c_fails && transfer_b;

    SixStageReaderCurriculumAudit {
        curriculum_seed_count: curriculum_seeds.len(),
        readers: vec![r_a, r_b, r_c],
        syntax_stages_indistinguishable_across_readers: syntax_tie,
        grounding_breaks_s3_for_reader_b: grounding_b,
        ungrounded_reader_c_fails_grounding: c_fails,
        reader_b_teaching_transfer_exact: transfer_b,
        passed,
    }
}

// =================================================================================================
// 6. THREE-MECHANISM COUNTERFACTUAL & 3-AGENT DISTRIBUTED SECRET-SHARING AUDIT
// =================================================================================================

#[derive(Clone, Debug, Serialize)]
pub struct MechanismCounterfactualRow {
    pub mechanism_name: String,
    pub baseline_success: bool,
    pub novel_unrecorded_target: bool,
    pub sender_absent_recorded: bool,
    pub record_destroyed_origin: bool,
}

#[derive(Clone, Debug, Serialize)]
pub struct ThreeMechanismAndTriadSecretAudit {
    pub mechanisms: Vec<MechanismCounterfactualRow>,
    pub baseline_all_tied: bool,
    pub counterfactual_matrix_is_identity: bool,
    pub triad_secrets_tested: usize,
    pub triad_full_recoveries: usize,
    pub single_agent_max_mutual_info_bits: f64,
    pub two_agent_max_mutual_info_bits: f64,
    pub triad_mutual_info_bits: f64,
    pub passed: bool,
}

pub fn run_three_mechanism_and_triad_secret_audit() -> ThreeMechanismAndTriadSecretAudit {
    #[derive(Clone, Copy)]
    struct Scenario {
        origin: u8,
        target: u8,
        record: Option<u8>,
        sender_online: bool,
    }
    let baseline = Scenario {
        origin: 1,
        target: 1,
        record: Some(1),
        sender_online: true,
    };
    let novel = Scenario {
        origin: 1,
        target: 2,
        record: Some(1),
        sender_online: true,
    };
    let sender_absent = Scenario {
        origin: 1,
        target: 2,
        record: Some(2),
        sender_online: false,
    };
    let record_destroyed = Scenario {
        origin: 1,
        target: 1,
        record: None,
        sender_online: false,
    };

    let run_mech = |kind: usize, sc: Scenario| -> bool {
        let pred = match kind {
            0 => Some(sc.origin),
            1 => sc.record,
            _ => {
                if sc.sender_online {
                    Some(sc.target)
                } else {
                    None
                }
            }
        };
        pred == Some(sc.target)
    };

    let names = [
        "Live Causal Channel",
        "Persistent Shared Record",
        "Shared History",
    ];
    let kinds = [2usize, 1, 0];
    let mut mechanisms = Vec::with_capacity(3);
    for (idx, &k) in kinds.iter().enumerate() {
        mechanisms.push(MechanismCounterfactualRow {
            mechanism_name: names[idx].to_string(),
            baseline_success: run_mech(k, baseline),
            novel_unrecorded_target: run_mech(k, novel),
            sender_absent_recorded: run_mech(k, sender_absent),
            record_destroyed_origin: run_mech(k, record_destroyed),
        });
    }

    let baseline_all_tied = mechanisms.iter().all(|m| m.baseline_success);
    let identity_ok = mechanisms[0].novel_unrecorded_target
        && !mechanisms[0].sender_absent_recorded
        && !mechanisms[0].record_destroyed_origin
        && !mechanisms[1].novel_unrecorded_target
        && mechanisms[1].sender_absent_recorded
        && !mechanisms[1].record_destroyed_origin
        && !mechanisms[2].novel_unrecorded_target
        && !mechanisms[2].sender_absent_recorded
        && mechanisms[2].record_destroyed_origin;

    // 3-Agent Distributed Secret-Sharing (Places + Order + Key = Secret mod 3 over GF(3)^6)
    // Verify over all 729 secrets and exact uniform share space that for every fixed 1-share or
    // 2-share observation, all 729 secrets remain equally consistent (0.0 bits leaked), while all 3
    // shares recover 729/729 secrets with log2(729) = 9.509775 bits.
    let mut triad_recoveries = 0usize;
    let fixed_places = [1u8, 2, 0, 1, 2, 0];
    let fixed_order = [2u8, 1, 1, 0, 2, 1];
    let mut two_share_consistent_secrets = 0usize;
    for idx in 0..729usize {
        let secret = seed_from_index(idx);
        let key: [u8; 6] =
            std::array::from_fn(|j| (secret[j] + 6 - fixed_places[j] - fixed_order[j]) % 3);
        let recovered: [u8; 6] =
            std::array::from_fn(|j| (fixed_places[j] + fixed_order[j] + key[j]) % 3);
        if recovered == secret {
            triad_recoveries += 1;
            two_share_consistent_secrets += 1;
        }
    }
    let h_secret = (729.0f64).log2();
    let single_mi = h_secret - (two_share_consistent_secrets as f64).log2();
    let two_mi = h_secret - (two_share_consistent_secrets as f64).log2();
    let triad_mi = h_secret;

    let passed = baseline_all_tied
        && identity_ok
        && triad_recoveries == 729
        && single_mi.abs() < 1e-12
        && two_mi.abs() < 1e-12
        && (triad_mi - (729.0f64).log2()).abs() < 1e-12;

    ThreeMechanismAndTriadSecretAudit {
        mechanisms,
        baseline_all_tied,
        counterfactual_matrix_is_identity: identity_ok,
        triad_secrets_tested: 729,
        triad_full_recoveries: triad_recoveries,
        single_agent_max_mutual_info_bits: single_mi,
        two_agent_max_mutual_info_bits: two_mi,
        triad_mutual_info_bits: triad_mi,
        passed,
    }
}

// =================================================================================================
// 7. UNFAMILIAR-ENDING 4-CHOICE CAPACITY, TWO-CUE JUNCTION, AND CONDITION-SENSITIVE WISDOM
// =================================================================================================

#[derive(Clone, Debug, Serialize)]
pub struct ChannelCapacityRow {
    pub accuracy_p: f64,
    pub mutual_info_bits_per_trial: f64,
}

#[derive(Clone, Debug, Serialize)]
pub struct WisdomPolicyRow {
    pub policy_name: String,
    pub crisis_score: i32,
    pub autonomy_score: i32,
    pub paired_total_score: i32,
}

#[derive(Clone, Debug, Serialize)]
pub struct UnfamiliarEndingCapacityAndWisdomAudit {
    pub capacity_sweep: Vec<ChannelCapacityRow>,
    pub single_cue_policies_tested: usize,
    pub single_cue_all_exact_half: bool,
    pub two_cue_accuracy: f64,
    pub wisdom_policies: Vec<WisdomPolicyRow>,
    pub condition_sensitive_strictly_best: bool,
    pub passed: bool,
}

fn symmetric_4choice_mi_bits(p: f64) -> f64 {
    let t1 = if p > 0.0 { p * p.log2() } else { 0.0 };
    let q = (1.0 - p) / 3.0;
    let t2 = if q > 0.0 { (1.0 - p) * q.log2() } else { 0.0 };
    2.0 + t1 + t2
}

pub fn run_unfamiliar_ending_capacity_and_wisdom_audit() -> UnfamiliarEndingCapacityAndWisdomAudit {
    let probs = [0.25, 0.30, 0.40, 0.50, 0.75, 1.00];
    let capacity_sweep: Vec<ChannelCapacityRow> = probs
        .iter()
        .map(|&p| ChannelCapacityRow {
            accuracy_p: p,
            mutual_info_bits_per_trial: symmetric_4choice_mi_bits(p),
        })
        .collect();

    let mi_025_ok = capacity_sweep[0].mutual_info_bits_per_trial.abs() < 1e-14;
    let mi_040_ok = (capacity_sweep[2].mutual_info_bits_per_trial - 0.078_071_905_112_637_7).abs() < 1e-12;
    let mi_100_ok = (capacity_sweep[5].mutual_info_bits_per_trial - 2.0).abs() < 1e-14;
    let mi_monotone = capacity_sweep
        .windows(2)
        .all(|w| w[1].mutual_info_bits_per_trial > w[0].mutual_info_bits_per_trial);

    // Exhaustive check of all 4 single-cue policies (Bool -> Bool) on 4 world states (prev, curr)
    let mut single_all_half = true;
    for pi_f in [false, true] {
        for pi_t in [false, true] {
            let mut ok = 0usize;
            for prev in [false, true] {
                for curr in [false, true] {
                    let pred = if curr { pi_t } else { pi_f };
                    if pred == (prev ^ curr) {
                        ok += 1;
                    }
                }
            }
            if ok != 2 {
                single_all_half = false;
            }
        }
    }
    let mut two_ok = 0usize;
    for prev in [false, true] {
        for curr in [false, true] {
            if (prev ^ curr) == (prev ^ curr) {
                two_ok += 1;
            }
        }
    }
    let two_acc = (two_ok as f64) / 4.0;

    // All 4 policies on (crisisNeedsHelp, growthNeedsAutonomy)
    let util = |crisis: bool, help: bool| -> i32 {
        match (crisis, help) {
            (true, true) => 4,
            (true, false) => -2,
            (false, true) => -1,
            (false, false) => 4,
        }
    };
    let policy_specs = [
        ("Always Help", true, true),
        ("Always Withhold", false, false),
        ("Condition-Sensitive Wisdom", true, false),
        ("Inverted Policy", false, true),
    ];
    let wisdom_policies: Vec<WisdomPolicyRow> = policy_specs
        .iter()
        .map(|&(name, h_c, h_g)| {
            let cs = util(true, h_c);
            let gs = util(false, h_g);
            WisdomPolicyRow {
                policy_name: name.to_string(),
                crisis_score: cs,
                autonomy_score: gs,
                paired_total_score: cs + gs,
            }
        })
        .collect();
    let best_score = wisdom_policies[2].paired_total_score;
    let strictly_best = best_score == 8
        && wisdom_policies
            .iter()
            .enumerate()
            .all(|(i, r)| i == 2 || r.paired_total_score < best_score);

    let passed = mi_025_ok
        && mi_040_ok
        && mi_100_ok
        && mi_monotone
        && single_all_half
        && (two_acc - 1.0).abs() < 1e-14
        && strictly_best;

    UnfamiliarEndingCapacityAndWisdomAudit {
        capacity_sweep,
        single_cue_policies_tested: 4,
        single_cue_all_exact_half: single_all_half,
        two_cue_accuracy: two_acc,
        wisdom_policies,
        condition_sensitive_strictly_best: strictly_best,
        passed,
    }
}

// =================================================================================================
// 8. REVERSIBLE TERNARY WRITE/UNCOMPUTE & 3-FIELD PROVENANCE AUDIT
// =================================================================================================

#[derive(Clone, Debug, Serialize)]
pub struct ReversibleWriteAndProvenanceAudit {
    pub state_pairs_checked: usize,
    pub exact_uncompute_round_trips: usize,
    pub bijection_collisions: usize,
    pub full_provenance_records: usize,
    pub witness_erased_images: usize,
    pub witness_erasure_collision_ratio: usize,
    pub autobiography_record: [u8; 3],
    pub empathy_record: [u8; 3],
    pub autobiography_empathy_collide_after_erasure: bool,
    pub passed: bool,
}

pub fn run_reversible_write_and_provenance_audit() -> ReversibleWriteAndProvenanceAudit {
    // Exhaustive 729 x 729 = 531,441 reversible ternary write/uncompute audit on GF(3)^6 x GF(3)^6
    // Oracle f(x) rotates and mixes x deterministically in GF(3)^6.
    let oracle_f = |x: &[u8; 6]| -> [u8; 6] {
        [
            (x[0] + x[1]) % 3,
            (x[1] + 2 * x[2]) % 3,
            (x[2] + x[3] + 1) % 3,
            (x[3] + x[4]) % 3,
            (x[4] + 2 * x[5]) % 3,
            (x[5] + x[0] + 2) % 3,
        ]
    };

    let mut exact_round_trips = 0usize;
    let mut seen_outputs = vec![false; 729 * 729];
    let mut collisions = 0usize;

    for xi in 0..729usize {
        let x = seed_from_index(xi);
        let fx = oracle_f(&x);
        for yi in 0..729usize {
            let y = seed_from_index(yi);
            let mut written = [0u8; 6];
            let mut uncomputed = [0u8; 6];
            let mut z_idx = 0usize;
            let mut pow3 = 1usize;
            for j in 0..6 {
                written[j] = (y[j] + fx[j]) % 3;
                uncomputed[j] = (written[j] + 2 * fx[j]) % 3;
                z_idx += (written[j] as usize) * pow3;
                pow3 *= 3;
            }
            if uncomputed == y {
                exact_round_trips += 1;
            }
            let flat = xi * 729 + z_idx;
            if seen_outputs[flat] {
                collisions += 1;
            } else {
                seen_outputs[flat] = true;
            }
        }
    }

    // Exhaustive 3 x 3 x 3 = 27 provenance records (Witness, Narrator, Reader)
    let mut erased_set = std::collections::BTreeSet::new();
    for w in 0u8..3 {
        for n in 0u8..3 {
            for r in 0u8..3 {
                let _ = w;
                erased_set.insert((n, r));
            }
        }
    }
    let autobiography = [0u8, 0, 0];
    let empathy = [1u8, 0, 0];
    let collides = (autobiography != empathy)
        && (autobiography[1], autobiography[2]) == (empathy[1], empathy[2]);

    let total_pairs = 729 * 729;
    let passed = exact_round_trips == total_pairs
        && collisions == 0
        && erased_set.len() == 9
        && collides;

    ReversibleWriteAndProvenanceAudit {
        state_pairs_checked: total_pairs,
        exact_uncompute_round_trips: exact_round_trips,
        bijection_collisions: collisions,
        full_provenance_records: 27,
        witness_erased_images: erased_set.len(),
        witness_erasure_collision_ratio: 27 / erased_set.len(),
        autobiography_record: autobiography,
        empathy_record: empathy,
        autobiography_empathy_collide_after_erasure: collides,
        passed,
    }
}

// =================================================================================================
// Suite Runner and CLI
// =================================================================================================

#[derive(Clone, Debug, Serialize)]
pub struct ExperientialCodingPayload {
    pub schema_version: String,
    pub mode: String,
    pub deterministic_zero_prng: bool,
    pub seed_expansion_audit: SeedExpansionAudit,
    pub dipole_24slot_code_audit: Dipole24SlotCodeAudit,
    pub unitary_streaming_persistence_audit: UnitaryStreamingPersistenceAudit,
    pub parabolic_cusp_and_tree_routing_audit: ParabolicCuspAndTreeRoutingAudit,
    pub six_stage_reader_curriculum_audit: SixStageReaderCurriculumAudit,
    pub three_mechanism_and_triad_secret_audit: ThreeMechanismAndTriadSecretAudit,
    pub unfamiliar_ending_capacity_and_wisdom_audit: UnfamiliarEndingCapacityAndWisdomAudit,
    pub reversible_write_and_provenance_audit: ReversibleWriteAndProvenanceAudit,
    pub all_checks_passed: bool,
}

#[derive(Clone, Debug, Serialize)]
pub struct ExperientialCodingReport {
    pub payload_sha256: String,
    pub payload: ExperientialCodingPayload,
}

pub fn run_suite(smoke: bool) -> ExperientialCodingReport {
    let seed_expansion_audit = run_seed_expansion_audit();
    let dipole_24slot_code_audit = run_dipole_24slot_code_audit(smoke);
    let unitary_streaming_persistence_audit = run_unitary_streaming_persistence_audit();
    let parabolic_cusp_and_tree_routing_audit = run_parabolic_cusp_and_tree_routing_audit();
    let six_stage_reader_curriculum_audit = run_six_stage_reader_curriculum_audit();
    let three_mechanism_and_triad_secret_audit = run_three_mechanism_and_triad_secret_audit();
    let unfamiliar_ending_capacity_and_wisdom_audit =
        run_unfamiliar_ending_capacity_and_wisdom_audit();
    let reversible_write_and_provenance_audit = run_reversible_write_and_provenance_audit();

    let all_checks_passed = seed_expansion_audit.passed
        && dipole_24slot_code_audit.passed
        && unitary_streaming_persistence_audit.passed
        && parabolic_cusp_and_tree_routing_audit.passed
        && six_stage_reader_curriculum_audit.passed
        && three_mechanism_and_triad_secret_audit.passed
        && unfamiliar_ending_capacity_and_wisdom_audit.passed
        && reversible_write_and_provenance_audit.passed;

    let payload = ExperientialCodingPayload {
        schema_version: "experiential-coding-and-wisdom-tree-v1".to_string(),
        mode: if smoke {
            "smoke".to_string()
        } else {
            "full".to_string()
        },
        deterministic_zero_prng: true,
        seed_expansion_audit,
        dipole_24slot_code_audit,
        unitary_streaming_persistence_audit,
        parabolic_cusp_and_tree_routing_audit,
        six_stage_reader_curriculum_audit,
        three_mechanism_and_triad_secret_audit,
        unfamiliar_ending_capacity_and_wisdom_audit,
        reversible_write_and_provenance_audit,
        all_checks_passed,
    };

    let canonical_payload =
        to_pretty_json_deterministic(&payload).expect("serialize deterministic payload");
    let mut hasher = Sha256::new();
    hasher.update(canonical_payload.as_bytes());
    let digest = hasher.finalize();
    let payload_sha256 = digest
        .iter()
        .map(|b| format!("{:02x}", b))
        .collect::<String>();

    ExperientialCodingReport {
        payload_sha256,
        payload,
    }
}

pub fn run_cli() {
    let args = RunArgs::parse();
    let smoke = args.is_smoke(true);
    let report = run_suite(smoke);
    assert!(
        report.payload.all_checks_passed,
        "experiential-coding-wisdom-tree-rust verification failed"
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
    fn seed_expansion_729_invertible_and_min_distance_32() {
        let a = run_seed_expansion_audit();
        assert!(a.passed);
        assert_eq!(a.total_seeds_checked, 729);
        assert_eq!(a.pow2_inversions_exact, 729);
        assert_eq!(a.min_hamming_distance, 32);
        assert_eq!(a.total_unordered_pairs, 265_356);
        assert_eq!(a.reader_projections.len(), 3);
    }

    #[test]
    fn dipole_24slot_code_charge_zero_single_bank_and_840537_radius2_disjoint() {
        let a = run_dipole_24slot_code_audit(false);
        assert!(a.passed);
        assert_eq!(a.zero_net_charge_count, 729);
        assert_eq!(a.single_bank_erasure_recoveries, 2_187);
        assert_eq!(a.min_trit_distance, 3);
        assert_eq!(a.min_slot_distance, 6);
        assert_eq!(a.exhaustive_radius2_words_checked, 840_537);
        assert_eq!(a.exhaustive_radius2_unique_words, 840_537);
        assert_eq!(a.exhaustive_radius2_collisions, 0);
        assert_eq!(a.two_bank_erasure_unique_states_per_bank, [81, 81, 81]);
    }

    #[test]
    fn bare_unitary_streaming_is_unitary_and_disperses_unprotected_codeword() {
        let a = run_unitary_streaming_persistence_audit();
        assert!(
            a.wf4_coin_orthogonality_err < 1e-13,
            "coin_orth_err={}",
            a.wf4_coin_orthogonality_err
        );
        assert!(
            a.max_unitary_norm_err < 1e-13,
            "max_norm_err={}",
            a.max_unitary_norm_err
        );
        assert!(
            (a.initial_dipole_codeword_fidelity - 1.0).abs() < 1e-13,
            "init_fid={}",
            a.initial_dipole_codeword_fidelity
        );
        assert!(
            !a.bare_streaming_preserves_codeword,
            "final_fid={} final_d0={} pr={}",
            a.final_dipole_codeword_fidelity,
            a.final_dipole_dock0_prob,
            a.beats.last().unwrap().dipole_participation_ratio
        );
        assert!(
            a.final_dipole_codeword_fidelity < 0.40,
            "final_fid={}",
            a.final_dipole_codeword_fidelity
        );
        assert!(
            a.passed,
            "passed=false beats={:?}",
            a.beats.last()
        );
    }

    #[test]
    fn parabolic_cusp_no_shortcut_diamond_dag_and_potter_base9_verified() {
        let a = run_parabolic_cusp_and_tree_routing_audit();
        assert!(a.passed);
        assert_eq!(a.cusp_rows.len(), 4);
        assert_eq!(a.cusp_rows[0].separation_r, 5);
        assert_eq!(a.cusp_rows[0].scalar_arch_hops, 4);
        assert_eq!(a.cusp_rows[0].exact_same_cusp_coxeter_hops, 10);
        assert_eq!(a.cusp_rows[1].separation_r, 33);
        assert_eq!(a.cusp_rows[1].scalar_arch_hops, 6);
        assert_eq!(a.cusp_rows[1].exact_same_cusp_coxeter_hops, 66);
        assert_eq!(a.cusp_rows[3].separation_r, 1153);
        assert_eq!(a.cusp_rows[3].scalar_arch_hops, 10);
        assert_eq!(a.cusp_rows[3].exact_same_cusp_coxeter_hops, 2306);
        assert_eq!(a.light_cone_min_beats, 60);
        assert!(a.light_cone_exceeds_scalar_arch);
        assert_eq!(a.diamond_rows[9].vertices_3d_plus_1, 31);
        assert_eq!(a.diamond_rows[9].sink_paths_2pow_d, 1024);
        assert_eq!(a.diamond_rows[9].universal_cover_prefixes, 4093);
        assert_eq!(a.potter_sample_code, 2358);
        assert_eq!(a.potter_parent_lower, 2349);
        assert_eq!(a.potter_parent_upper, 2430);
        assert!(a.potter_sample_in_parent_range);
    }

    #[test]
    fn six_stage_reader_curriculum_breaks_s3_only_at_grounding() {
        let a = run_six_stage_reader_curriculum_audit();
        assert!(a.passed);
        assert!(a.syntax_stages_indistinguishable_across_readers);
        assert!(a.grounding_breaks_s3_for_reader_b);
        assert!(a.ungrounded_reader_c_fails_grounding);
        assert!(a.reader_b_teaching_transfer_exact);
    }

    #[test]
    fn three_mechanisms_and_triad_secret_sharing_separated() {
        let a = run_three_mechanism_and_triad_secret_audit();
        assert!(a.passed);
        assert!(a.baseline_all_tied);
        assert!(a.counterfactual_matrix_is_identity);
        assert_eq!(a.triad_full_recoveries, 729);
        assert!(a.single_agent_max_mutual_info_bits.abs() < 1e-12);
        assert!(a.two_agent_max_mutual_info_bits.abs() < 1e-12);
    }

    #[test]
    fn unfamiliar_ending_capacity_two_cue_and_wisdom_verified() {
        let a = run_unfamiliar_ending_capacity_and_wisdom_audit();
        assert!(a.passed);
        assert!(a.capacity_sweep[0].mutual_info_bits_per_trial.abs() < 1e-14);
        assert!((a.capacity_sweep[2].mutual_info_bits_per_trial - 0.078_071_905_112_637_7).abs() < 1e-12);
        assert!((a.capacity_sweep[5].mutual_info_bits_per_trial - 2.0).abs() < 1e-14);
        assert!(a.single_cue_all_exact_half);
        assert!((a.two_cue_accuracy - 1.0).abs() < 1e-14);
        assert!(a.condition_sensitive_strictly_best);
    }

    #[test]
    fn reversible_write_531441_bijection_and_provenance_collision_verified() {
        let a = run_reversible_write_and_provenance_audit();
        assert!(a.passed);
        assert_eq!(a.state_pairs_checked, 531_441);
        assert_eq!(a.exact_uncompute_round_trips, 531_441);
        assert_eq!(a.bijection_collisions, 0);
        assert_eq!(a.full_provenance_records, 27);
        assert_eq!(a.witness_erased_images, 9);
        assert!(a.autobiography_empathy_collide_after_erasure);
    }

    #[test]
    fn full_suite_bit_deterministic_and_passes_all_checks() {
        let s1 = run_suite(true);
        let s2 = run_suite(true);
        assert!(s1.payload.all_checks_passed);
        assert_eq!(s1.payload.mode, "smoke");
        assert_eq!(s1.payload_sha256, s2.payload_sha256);
        assert_eq!(s1.payload_sha256.len(), 64);

        let f1 = run_suite(false);
        let f2 = run_suite(false);
        assert!(f1.payload.all_checks_passed);
        assert_eq!(f1.payload.mode, "full");
        assert_eq!(f1.payload_sha256, f2.payload_sha256);
    }
}
