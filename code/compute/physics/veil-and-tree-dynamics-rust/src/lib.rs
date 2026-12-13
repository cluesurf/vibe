#![forbid(unsafe_code)]
#![deny(warnings)]

//! Veil and Tree Dynamics: Seven Finite Formal and Computational Audits.
//!
//! Combines 24-cell / `D_4` balanced-dipole lattice models with standalone finite counterfactual,
//! 2D sheet, multi-objective Pareto, and `Fin 4` scope checks. Every calculation is deterministic
//! with zero PRNG, zero Monte Carlo, zero `unsafe`, and zero `HashMap`/`HashSet` (strictly ordered
//! `BTreeMap`/`BTreeSet` collections):
//!   1. `public_record_collapse_and_diary_controller_audit`: Exact 18-case balanced-dipole interval
//!      model `(X, Y)` over `GF(3)`, three regimes (independent, partially linked `(4,1,1)`, exact
//!      copies), exact 27-state bijective disclosure `Z <- Z + Y - X (mod 3)`, exhaustive 57-subset
//!      Shannon mutual-information audit verifying unique survival of `XYZ`, 24-step matched-marginal
//!      bijective `Silent Diary` vs `Active Controller` interventional separation, and explicit
//!      3-node directed (non-bijective broadcast-copy) fork non-nesting witness on its stationary
//!      3-cycle.
//!   2. `affine_tide_recovery_and_assistance_audit`: Exhaustive `729 x 243 = 177,147` affine tide
//!      evaluation over `GF(3)^6`, direct `265,356`-pair Hamming distance histogram
//!      (`{162: 264_627, 243: 729}`), exact rank `0..=6` sudden recovery curve (`33.33% -> 55.56% ->
//!      100.00%`), and four-mode assistance separation (redundant plateau, command-outcome leak,
//!      oracle dependence, active method teacher hitting the `log_3(729) = 6` trit lower bound).
//!   3. `local_24port_d4_reader_audit`: Part A 1-body additive linear 24-port `W(F_4)` unitary
//!      streaming negative control on the even-sum `D_4` sublattice of `(Z/12Z)^4` (`10,368` docks,
//!      `t = 0..=5`, zero wrap-around) verifying strict unitarity, exact 1-body additive linear
//!      superposition (`||U(m+s) - U(m) - U(s)|| < 1e-13`), and bare-streaming dipole dispersion.
//!      Part B bespoke site-specific (non-translation-invariant) classical discrete reversible
//!      `GF(3)` gate circuit mapped onto 12 antipodal dipoles (`24` ports) of `D_4` along forward
//!      1-hop `D_4` edges (`sender -> relay -> reader -> wake_sink` plus 1-hop `observer` dock,
//!      periodic return edge `3->0` carrying `c3 = 0` on all beats, external `ctx` control input;
//!      homogeneous QCA compilation remains open) with `0` charge error, `0` bijectivity failures,
//!      `100%` `org_tag` survival across `{0, 1, 2}`, `100%` rule and full-domain (`172,773`
//!      strictly unseen) recovery, and live 48-port `diary_dock` vs `controller_dock` separation.
//!   4. `five_worlds_same_ending_audit`: Exact 243-crossing deterministic simulation of all 5 worlds
//!      (`Script`, `Oracle`, `Apprenticeship`, `LargerWitness`, `Captor`) verifying `100%` tied
//!      baseline shore arrival (`max_baseline_diff == 0.0`), full `5 x 5` counterfactual separation,
//!      and exact external behavioral equivalence between `Apprenticeship` and `LargerWitness`.
//!   5. `sheet_hole_vs_opening_audit`: Explicit `12 x 12` discrete 2D sheet contrasting a closed
//!      interior puncture against a rim-connected intentional opening across `32` boundary edge sites
//!      with programmatically verified bit-identical `r = 1` (`3 x 3`) neighborhoods, separating
//!      `local_reflex_r1` (`50%` across all 16 deterministic rules), `distributed_perimeter_propagation`
//!      (`100%` intact -> `50%` when mouth block is severed outside `r = 1`), and a stylized
//!      patch-gated `central_map_controller` (`100%` intact -> `100%` flip on fixed sheets).
//!   6. `pareto_orders_exit_safety_audit`: 5D Pareto audit across 7 stylized finite-budget score
//!      profiles plus stipulated-infeasible `JointMaximum` (confirming `6` Pareto maxima and no
//!      unique budgeted summit), stylized 12-episode Protective Teacher vs Captor check, explicit
//!      8-node BFS exit reachability across horizons `h = 0..=6`, and stylized 12-episode
//!      counterexample-retention wisdom check (`100%` vs `50%`).
//!   7. `epistemic_scope_and_fingerprint_audit`: Elementary two-model `Fin 4` `QualiaIndependence`
//!      bijection witness confirming identical observable trajectories under opposite qualia
//!      predicates, paired with a canonical deterministic SHA-256 fingerprint of the full payload.

use base::cli::RunArgs;
use base::d4::{d4_roots_24, dot4_i32};
use base::json::to_pretty_json_deterministic;
use clap::Parser;
use num_complex::Complex64;
use serde::Serialize;
use sha2::{Digest, Sha256};
use std::collections::{BTreeMap, BTreeSet, VecDeque};
use std::fs::{self, File};
use std::io::Write;
use std::path::PathBuf;

const EPS: f64 = 1e-12;

/// Twelve antipodal dipole pairs partitioned across the three inscribed 16-cells of `d4_roots_24()`.
const INSCRIBED_16CELL_PAIRS: [(usize, usize); 12] = [
    // Bank A: coordinate planes (0,1) and (2,3)
    (0, 3),
    (1, 2),
    (20, 23),
    (21, 22),
    // Bank B: coordinate planes (0,2) and (1,3)
    (4, 7),
    (5, 6),
    (16, 19),
    (17, 18),
    // Bank C: coordinate planes (0,3) and (1,2)
    (8, 11),
    (9, 10),
    (12, 15),
    (13, 14),
];

// =================================================================================================
// Shared Deterministic Helpers
// =================================================================================================

fn dipole_pair(t: u8) -> (i8, i8) {
    match t % 3 {
        0 => (0, 0),
        1 => (1, -1),
        _ => (-1, 1),
    }
}

fn slot_to_code(v: i8) -> u16 {
    match v {
        0 => 0,
        1 => 1,
        -1 => 2,
        _ => unreachable!("slot value must be in {{-1, 0, +1}}"),
    }
}

fn entropy_from_weighted_keys<K: Ord>(counts: &BTreeMap<K, u64>, total: u64) -> f64 {
    if total == 0 {
        return 0.0;
    }
    let denom = total as f64;
    let mut h = 0.0f64;
    for &c in counts.values() {
        if c > 0 {
            let p = (c as f64) / denom;
            h -= p * p.log2();
        }
    }
    h
}

fn rule_from_index(idx: usize) -> [u8; 6] {
    let mut x = idx;
    let mut d = [0u8; 6];
    for slot in &mut d {
        *slot = (x % 3) as u8;
        x /= 3;
    }
    d
}

fn index_from_rule(d: &[u8; 6]) -> usize {
    let mut acc = 0usize;
    let mut pow3 = 1usize;
    for &v in d {
        acc += (v as usize) * pow3;
        pow3 *= 3;
    }
    acc
}

fn context_from_index(idx: usize) -> [u8; 5] {
    let mut x = idx;
    let mut c = [0u8; 5];
    for slot in &mut c {
        *slot = (x % 3) as u8;
        x /= 3;
    }
    c
}

fn eval_affine_tide(d: &[u8; 6], ctx: &[u8; 5]) -> u8 {
    let mut acc = d[0] as u32;
    for j in 0..5 {
        acc += (d[j + 1] as u32) * (ctx[j] as u32);
    }
    (acc % 3) as u8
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

fn verify_inscribed_16cell_pairs(roots: &[[i32; 4]]) -> bool {
    let mut seen = [false; 24];
    for &(p, q) in &INSCRIBED_16CELL_PAIRS {
        if p >= 24 || q >= 24 || seen[p] || seen[q] {
            return false;
        }
        seen[p] = true;
        seen[q] = true;
        if dot4_i32(roots[p], roots[q]) != -2 {
            return false;
        }
    }
    seen.iter().all(|&b| b)
}

// =================================================================================================
// 1. PUBLIC RECORD COLLAPSE AND DIARY VS CONTROLLER AUDIT
// =================================================================================================

#[derive(Clone, Debug, Serialize)]
pub struct IntervalRegimeRow {
    pub regime_name: String,
    pub interval_weights: [u64; 3],
    pub i_x_n_bits: f64,
    pub i_y_n_bits: f64,
    pub h_n_bits: f64,
    pub i_x_y_bits: f64,
    pub pair_x_margin_bits: f64,
    pub pair_y_margin_bits: f64,
    pub parent_xy_margin_bits: f64,
}

#[derive(Clone, Debug, Serialize)]
pub struct SubsetMarginSummary {
    pub mask: u8,
    pub label: String,
    pub slot_count: u32,
    pub binding_bits: f64,
    pub exterior_bits: f64,
    pub margin_bits: f64,
}

#[derive(Clone, Debug, Serialize)]
pub struct PublicRecordDisclosureAudit {
    pub total_triples_checked: usize,
    pub bijection_collisions: usize,
    pub exact_inverses_verified: usize,
    pub max_abs_signed_charge: i32,
    pub max_xy_marginal_diff: f64,
    pub multislot_subsets_checked: usize,
    pub qualifying_before_count: usize,
    pub qualifying_before_labels: Vec<String>,
    pub qualifying_after_count: usize,
    pub qualifying_after_labels: Vec<String>,
    pub pair_x_before_margin: f64,
    pub pair_x_after_margin: f64,
    pub pair_y_before_margin: f64,
    pub pair_y_after_margin: f64,
    pub parent_xy_before_margin: f64,
    pub parent_xy_after_margin: f64,
    pub record_z_before_margin: f64,
    pub record_z_after_margin: f64,
    pub whole_xyz_before_margin: f64,
    pub whole_xyz_after_margin: f64,
    pub general_bound_rhs_bits: f64,
    pub general_bound_satisfied: bool,
    pub key_subsets_after: Vec<SubsetMarginSummary>,
}

#[derive(Clone, Debug, Serialize)]
pub struct DiaryVsControllerAudit {
    pub steps_simulated: usize,
    pub diary_27state_bijective: bool,
    pub controller_27state_bijective: bool,
    pub max_instantaneous_joint_diff: f64,
    pub snapshot_i_xy_z_bits: f64,
    pub snapshot_delta_xy_bits: f64,
    pub diary_interventional_e_in_bits: f64,
    pub diary_causal_shift_rate: f64,
    pub diary_delta_causal_xy_bits: f64,
    pub controller_interventional_e_in_bits: f64,
    pub controller_causal_shift_rate: f64,
    pub controller_delta_causal_xy_bits: f64,
    pub diary_survives_controller_collapses: bool,
}

#[derive(Clone, Debug, Serialize)]
pub struct CausalLaminarityWitnessAudit {
    pub region_a_nodes: [usize; 2],
    pub region_c_nodes: [usize; 2],
    pub overlap_node: usize,
    pub strictly_overlapping_non_nested: bool,
    pub region_a_binding_bits: f64,
    pub region_a_symmetric_margin_bits: f64,
    pub region_a_causal_e_in_bits: f64,
    pub region_a_causal_margin_bits: f64,
    pub region_c_binding_bits: f64,
    pub region_c_symmetric_margin_bits: f64,
    pub region_c_causal_e_in_bits: f64,
    pub region_c_causal_margin_bits: f64,
    pub both_pass_directional_autonomy: bool,
}

#[derive(Clone, Debug, Serialize)]
pub struct PublicRecordCollapseAndDiaryControllerAudit {
    pub regimes: Vec<IntervalRegimeRow>,
    pub disclosure: PublicRecordDisclosureAudit,
    pub diary_vs_controller: DiaryVsControllerAudit,
    pub causal_laminarity_witness: CausalLaminarityWitnessAudit,
    pub passed: bool,
}

fn slot6_entropies_from_rows(rows: &[([i8; 6], u64)]) -> [f64; 64] {
    let total: u64 = rows.iter().map(|&(_, w)| w).sum();
    let mut entropies = [0.0f64; 64];
    for (mask, slot_h) in entropies.iter_mut().enumerate().skip(1) {
        let mut counts: BTreeMap<u16, u64> = BTreeMap::new();
        for &(slots, w) in rows {
            if w == 0 {
                continue;
            }
            let mut key = 0u16;
            for (bit, &val) in slots.iter().enumerate() {
                if ((mask >> bit) & 1) == 1 {
                    key |= slot_to_code(val) << (2 * bit);
                }
            }
            *counts.entry(key).or_insert(0) += w;
        }
        *slot_h = entropy_from_weighted_keys(&counts, total);
    }
    entropies
}

fn mask6_label(mask: u8) -> String {
    match mask {
        0b00_0011 => "X".to_string(),
        0b00_1100 => "Y".to_string(),
        0b11_0000 => "Z".to_string(),
        0b00_1111 => "XY".to_string(),
        0b11_0011 => "XZ".to_string(),
        0b11_1100 => "YZ".to_string(),
        0b11_1111 => "XYZ".to_string(),
        _ => format!("mask_0b{:06b}", mask),
    }
}

fn evaluate_all_57_multislot_subsets(
    entropies: &[f64; 64],
) -> (usize, Vec<SubsetMarginSummary>, BTreeMap<u8, SubsetMarginSummary>) {
    let mut checked = 0usize;
    let mut qualifying = Vec::new();
    let mut all = BTreeMap::new();
    let h_total = entropies[63];

    for mask in 1u8..=63u8 {
        let count = mask.count_ones();
        if count < 2 {
            continue;
        }
        checked += 1;
        let h_a = entropies[mask as usize];
        let comp = 63u8 ^ mask;
        let h_comp = entropies[comp as usize];
        let e_a = h_a + h_comp - h_total;

        let mut b_a = f64::INFINITY;
        let mut sub = (mask - 1) & mask;
        while sub > 0 {
            let other = mask ^ sub;
            if sub < other {
                let mi = entropies[sub as usize] + entropies[other as usize] - h_a;
                if mi < b_a {
                    b_a = mi;
                }
            }
            sub = (sub - 1) & mask;
        }

        let margin = b_a - e_a;
        let row = SubsetMarginSummary {
            mask,
            label: mask6_label(mask),
            slot_count: count,
            binding_bits: b_a,
            exterior_bits: e_a,
            margin_bits: margin,
        };
        if margin > EPS {
            qualifying.push(row.clone());
        }
        all.insert(mask, row);
    }

    (checked, qualifying, all)
}

fn eval_4slot_regime(name: &str, weights: [u64; 3]) -> IntervalRegimeRow {
    // Embed 4 slots (X, Y) into 6 slots with constant Z = (0, 0).
    let mut rows: Vec<([i8; 6], u64)> = Vec::with_capacity(9);
    let mut xn_counts: BTreeMap<(u8, u8), u64> = BTreeMap::new();
    let mut yn_counts: BTreeMap<(u8, u8), u64> = BTreeMap::new();
    let mut x_counts: BTreeMap<u8, u64> = BTreeMap::new();
    let mut y_counts: BTreeMap<u8, u64> = BTreeMap::new();
    let mut n_counts: BTreeMap<u8, u64> = BTreeMap::new();
    let mut xy_counts: BTreeMap<(u8, u8), u64> = BTreeMap::new();
    let mut total = 0u64;

    for x in 0u8..3 {
        for (n_idx, &w) in weights.iter().enumerate() {
            if w == 0 {
                continue;
            }
            let n = n_idx as u8;
            let y = (x + n) % 3;
            let (x0, x1) = dipole_pair(x);
            let (y0, y1) = dipole_pair(y);
            rows.push(([x0, x1, y0, y1, 0, 0], w));
            *xn_counts.entry((x, n)).or_insert(0) += w;
            *yn_counts.entry((y, n)).or_insert(0) += w;
            *x_counts.entry(x).or_insert(0) += w;
            *y_counts.entry(y).or_insert(0) += w;
            *n_counts.entry(n).or_insert(0) += w;
            *xy_counts.entry((x, y)).or_insert(0) += w;
            total += w;
        }
    }

    let h_x = entropy_from_weighted_keys(&x_counts, total);
    let h_y = entropy_from_weighted_keys(&y_counts, total);
    let h_n = entropy_from_weighted_keys(&n_counts, total);
    let h_xn = entropy_from_weighted_keys(&xn_counts, total);
    let h_yn = entropy_from_weighted_keys(&yn_counts, total);
    let h_xy = entropy_from_weighted_keys(&xy_counts, total);

    let i_x_n = h_x + h_n - h_xn;
    let i_y_n = h_y + h_n - h_yn;
    let i_x_y = h_x + h_y - h_xy;

    let ent = slot6_entropies_from_rows(&rows);
    let (_, _, all_map) = evaluate_all_57_multislot_subsets(&ent);

    IntervalRegimeRow {
        regime_name: name.to_string(),
        interval_weights: weights,
        i_x_n_bits: i_x_n,
        i_y_n_bits: i_y_n,
        h_n_bits: h_n,
        i_x_y_bits: i_x_y,
        pair_x_margin_bits: all_map[&0b00_0011].margin_bits,
        pair_y_margin_bits: all_map[&0b00_1100].margin_bits,
        parent_xy_margin_bits: all_map[&0b00_1111].margin_bits,
    }
}

fn disclose_record_fwd(x: u8, y: u8, z: u8) -> (u8, u8, u8) {
    (x, y, (z + y + 3 - x) % 3)
}

fn disclose_record_inv(x: u8, y: u8, z: u8) -> (u8, u8, u8) {
    (x, y, (z + x + 3 - y) % 3)
}

fn diary_step(x: u8, y: u8, z: u8) -> (u8, u8, u8) {
    ((x + 1) % 3, (y + 1) % 3, z)
}

fn diary_step_inv(x: u8, y: u8, z: u8) -> (u8, u8, u8) {
    ((x + 2) % 3, (y + 2) % 3, z)
}

fn controller_step(x: u8, y: u8, z: u8) -> (u8, u8, u8) {
    let x_next = (x + 1) % 3;
    let y_next = (x_next + z) % 3;
    let z_next = (y + 3 - x) % 3;
    (x_next, y_next, z_next)
}

fn controller_step_inv(x_next: u8, y_next: u8, z_next: u8) -> (u8, u8, u8) {
    let x = (x_next + 2) % 3;
    let z = (y_next + 3 - x_next) % 3;
    let y = (x + z_next) % 3;
    (x, y, z)
}

fn verify_27state_bijection(
    fwd: fn(u8, u8, u8) -> (u8, u8, u8),
    inv: fn(u8, u8, u8) -> (u8, u8, u8),
) -> (usize, usize) {
    let mut images = BTreeSet::new();
    let mut exact_inverses = 0usize;
    for x in 0u8..3 {
        for y in 0u8..3 {
            for z in 0u8..3 {
                let img = fwd(x, y, z);
                images.insert(img);
                if inv(img.0, img.1, img.2) == (x, y, z) {
                    exact_inverses += 1;
                }
            }
        }
    }
    let collisions = 27 - images.len();
    (collisions, exact_inverses)
}

fn compute_interventional_e_in_and_shift(
    xy_dist: &BTreeMap<(u8, u8), u64>,
    z_marginal: &[u64; 3],
    step_fn: fn(u8, u8, u8) -> (u8, u8, u8),
) -> (f64, f64) {
    let mut c_xy: BTreeMap<(u8, u8), u64> = BTreeMap::new();
    let mut c_next_xy: BTreeMap<(u8, u8, u8, u8), u64> = BTreeMap::new();
    let mut c_z_xy: BTreeMap<(u8, u8, u8), u64> = BTreeMap::new();
    let mut c_all: BTreeMap<(u8, u8, u8, u8, u8), u64> = BTreeMap::new();
    let mut total = 0u64;

    let mut mismatch_weight = 0u64;
    let mut shifted_weight = 0u64;

    for (&(x, y), &w_xy) in xy_dist {
        let natural_z = (y + 3 - x) % 3;
        let (base_xn, base_yn, _) = step_fn(x, y, natural_z);
        for (z_idx, &w_z) in z_marginal.iter().enumerate() {
            if w_z == 0 {
                continue;
            }
            let z_do = z_idx as u8;
            let w = w_xy * w_z;
            let (xn, yn, _) = step_fn(x, y, z_do);
            *c_xy.entry((x, y)).or_insert(0) += w;
            *c_next_xy.entry((xn, yn, x, y)).or_insert(0) += w;
            *c_z_xy.entry((z_do, x, y)).or_insert(0) += w;
            *c_all.entry((xn, yn, z_do, x, y)).or_insert(0) += w;
            total += w;

            if z_do != natural_z {
                mismatch_weight += w;
                if (xn, yn) != (base_xn, base_yn) {
                    shifted_weight += w;
                }
            }
        }
    }

    let h_xy = entropy_from_weighted_keys(&c_xy, total);
    let h_next_xy = entropy_from_weighted_keys(&c_next_xy, total);
    let h_z_xy = entropy_from_weighted_keys(&c_z_xy, total);
    let h_all = entropy_from_weighted_keys(&c_all, total);
    let e_in = (h_next_xy + h_z_xy - h_all - h_xy).max(0.0);
    let shift_rate = if mismatch_weight > 0 {
        (shifted_weight as f64) / (mismatch_weight as f64)
    } else {
        0.0
    };
    (e_in, shift_rate)
}

pub fn run_public_record_collapse_and_diary_controller_audit(
) -> PublicRecordCollapseAndDiaryControllerAudit {
    let log2_3 = 3.0f64.log2();
    let expected_h_n = log2_3 - 1.0 / 3.0;
    let expected_after_xy = 2.0 / 3.0 - log2_3;

    // 1a. All three balanced-dipole interval regimes.
    let reg_indep = eval_4slot_regime("independent_uniform_n", [2, 2, 2]);
    let reg_partial = eval_4slot_regime("partially_linked_4_1_1", [4, 1, 1]);
    let reg_copies = eval_4slot_regime("exact_copies_n_zero", [6, 0, 0]);
    let regimes = vec![reg_indep.clone(), reg_partial.clone(), reg_copies.clone()];

    // 1b. Public record disclosure on 6 balanced-dipole slots.
    let (bijection_collisions, exact_inverses_verified) =
        verify_27state_bijection(disclose_record_fwd, disclose_record_inv);
    let mut max_abs_signed_charge = 0i32;
    for x in 0u8..3 {
        for y in 0u8..3 {
            for z in 0u8..3 {
                let (x2, y2, z2) = disclose_record_fwd(x, y, z);
                let (x0, x1) = dipole_pair(x2);
                let (y0, y1) = dipole_pair(y2);
                let (z0, z1) = dipole_pair(z2);
                let charge =
                    (x0 as i32) + (x1 as i32) + (y0 as i32) + (y1 as i32) + (z0 as i32) + (z1 as i32);
                max_abs_signed_charge = max_abs_signed_charge.max(charge.abs());
            }
        }
    }

    let weights_411 = [4u64, 1, 1];
    let mut rows_before: Vec<([i8; 6], u64)> = Vec::with_capacity(9);
    let mut rows_after: Vec<([i8; 6], u64)> = Vec::with_capacity(9);
    let mut xy_before: BTreeMap<[i8; 4], u64> = BTreeMap::new();
    let mut xy_after: BTreeMap<[i8; 4], u64> = BTreeMap::new();

    for x in 0u8..3 {
        for (n_idx, &w) in weights_411.iter().enumerate() {
            let n = n_idx as u8;
            let y = (x + n) % 3;
            let (x0, x1) = dipole_pair(x);
            let (y0, y1) = dipole_pair(y);
            rows_before.push(([x0, x1, y0, y1, 0, 0], w));
            *xy_before.entry([x0, x1, y0, y1]).or_insert(0) += w;

            let (xa, ya, za) = disclose_record_fwd(x, y, 0);
            let (xa0, xa1) = dipole_pair(xa);
            let (ya0, ya1) = dipole_pair(ya);
            let (za0, za1) = dipole_pair(za);
            rows_after.push(([xa0, xa1, ya0, ya1, za0, za1], w));
            *xy_after.entry([xa0, xa1, ya0, ya1]).or_insert(0) += w;
        }
    }

    let mut max_xy_marginal_diff = 0.0f64;
    for (k, &wb) in &xy_before {
        let wa = xy_after.get(k).copied().unwrap_or(0);
        let diff = ((wb as f64) - (wa as f64)).abs() / 18.0;
        max_xy_marginal_diff = max_xy_marginal_diff.max(diff);
    }

    let ent_before = slot6_entropies_from_rows(&rows_before);
    let ent_after = slot6_entropies_from_rows(&rows_after);
    let (checked_before, qual_before, map_before) = evaluate_all_57_multislot_subsets(&ent_before);
    let (checked_after, qual_after, map_after) = evaluate_all_57_multislot_subsets(&ent_after);

    let key_masks = [0b00_0011u8, 0b00_1100, 0b00_1111, 0b11_0000, 0b11_1111];
    let key_subsets_after: Vec<SubsetMarginSummary> =
        key_masks.iter().map(|m| map_after[m].clone()).collect();

    let pair_x_before = map_before[&0b00_0011].margin_bits;
    let pair_x_after = map_after[&0b00_0011].margin_bits;
    let pair_y_before = map_before[&0b00_1100].margin_bits;
    let pair_y_after = map_after[&0b00_1100].margin_bits;
    let parent_xy_before = map_before[&0b00_1111].margin_bits;
    let parent_xy_after = map_after[&0b00_1111].margin_bits;
    let record_z_before = map_before[&0b11_0000].margin_bits;
    let record_z_after = map_after[&0b11_0000].margin_bits;
    let whole_xyz_before = map_before[&0b11_1111].margin_bits;
    let whole_xyz_after = map_after[&0b11_1111].margin_bits;

    let leaked_r_bits = ent_after[0b00_1111] + ent_after[0b11_0000] - ent_after[0b11_1111];
    let general_bound_rhs = map_before[&0b00_1111].binding_bits - leaked_r_bits;
    let general_bound_satisfied = parent_xy_after <= general_bound_rhs + EPS;

    let disclosure = PublicRecordDisclosureAudit {
        total_triples_checked: 27,
        bijection_collisions,
        exact_inverses_verified,
        max_abs_signed_charge,
        max_xy_marginal_diff,
        multislot_subsets_checked: checked_after,
        qualifying_before_count: qual_before.len(),
        qualifying_before_labels: qual_before.iter().map(|r| r.label.clone()).collect(),
        qualifying_after_count: qual_after.len(),
        qualifying_after_labels: qual_after.iter().map(|r| r.label.clone()).collect(),
        pair_x_before_margin: pair_x_before,
        pair_x_after_margin: pair_x_after,
        pair_y_before_margin: pair_y_before,
        pair_y_after_margin: pair_y_after,
        parent_xy_before_margin: parent_xy_before,
        parent_xy_after_margin: parent_xy_after,
        record_z_before_margin: record_z_before,
        record_z_after_margin: record_z_after,
        whole_xyz_before_margin: whole_xyz_before,
        whole_xyz_after_margin: whole_xyz_after,
        general_bound_rhs_bits: general_bound_rhs,
        general_bound_satisfied,
        key_subsets_after,
    };

    // 1c. 24-step Silent Diary vs Active Controller dynamical separation.
    let (d_col, d_inv) = verify_27state_bijection(diary_step, diary_step_inv);
    let (c_col, c_inv) = verify_27state_bijection(controller_step, controller_step_inv);
    let diary_27state_bijective = d_col == 0 && d_inv == 27;
    let controller_27state_bijective = c_col == 0 && c_inv == 27;

    let mut diary_ensemble: Vec<((u8, u8, u8), u64)> = Vec::with_capacity(9);
    let mut ctrl_ensemble: Vec<((u8, u8, u8), u64)> = Vec::with_capacity(9);
    for x in 0u8..3 {
        for (n_idx, &w) in weights_411.iter().enumerate() {
            let n = n_idx as u8;
            let y = (x + n) % 3;
            diary_ensemble.push(((x, y, n), w));
            ctrl_ensemble.push(((x, y, n), w));
        }
    }

    let steps_simulated = 24usize;
    let mut max_instantaneous_joint_diff = 0.0f64;
    for _step in 0..=steps_simulated {
        let mut d_dist: BTreeMap<(u8, u8, u8), u64> = BTreeMap::new();
        let mut c_dist: BTreeMap<(u8, u8, u8), u64> = BTreeMap::new();
        for &(s, w) in &diary_ensemble {
            *d_dist.entry(s).or_insert(0) += w;
        }
        for &(s, w) in &ctrl_ensemble {
            *c_dist.entry(s).or_insert(0) += w;
        }
        for x in 0u8..3 {
            for y in 0u8..3 {
                for z in 0u8..3 {
                    let wd = d_dist.get(&(x, y, z)).copied().unwrap_or(0) as f64;
                    let wc = c_dist.get(&(x, y, z)).copied().unwrap_or(0) as f64;
                    max_instantaneous_joint_diff =
                        max_instantaneous_joint_diff.max((wd - wc).abs() / 18.0);
                }
            }
        }
        if _step < steps_simulated {
            for (s, _) in &mut diary_ensemble {
                *s = diary_step(s.0, s.1, s.2);
            }
            for (s, _) in &mut ctrl_ensemble {
                *s = controller_step(s.0, s.1, s.2);
            }
        }
    }

    let mut xy_snap: BTreeMap<(u8, u8), u64> = BTreeMap::new();
    for &((x, y, _), w) in &diary_ensemble {
        *xy_snap.entry((x, y)).or_insert(0) += w;
    }
    let (diary_e_in, diary_shift) =
        compute_interventional_e_in_and_shift(&xy_snap, &weights_411, diary_step);
    let (ctrl_e_in, ctrl_shift) =
        compute_interventional_e_in_and_shift(&xy_snap, &weights_411, controller_step);

    let b_xy = map_after[&0b00_1111].binding_bits;
    let diary_delta_causal = b_xy - diary_e_in;
    let ctrl_delta_causal = b_xy - ctrl_e_in;

    let diary_vs_controller = DiaryVsControllerAudit {
        steps_simulated,
        diary_27state_bijective,
        controller_27state_bijective,
        max_instantaneous_joint_diff,
        snapshot_i_xy_z_bits: leaked_r_bits,
        snapshot_delta_xy_bits: parent_xy_after,
        diary_interventional_e_in_bits: diary_e_in,
        diary_causal_shift_rate: diary_shift,
        diary_delta_causal_xy_bits: diary_delta_causal,
        controller_interventional_e_in_bits: ctrl_e_in,
        controller_causal_shift_rate: ctrl_shift,
        controller_delta_causal_xy_bits: ctrl_delta_causal,
        diary_survives_controller_collapses: diary_delta_causal > 0.30 && ctrl_delta_causal < -0.90,
    };

    // 1d. Causal-Laminarity Non-Nesting Witness on 3 nodes {0, 1, 2}.
    // Directed (non-bijective broadcast-copy) update:
    //   s_0(t+1) = s_1(t), s_1(t+1) = (s_1(t) + 1) % 3, s_2(t+1) = s_1(t).
    // True stationary 3-cycle: {(k, (k + 1) % 3, k) : k in {0, 1, 2}} with equal weight 1.
    fn node_step(s0: u8, s1: u8, s2: u8) -> (u8, u8, u8) {
        let _ = (s0, s2);
        (s1, (s1 + 1) % 3, s1)
    }
    fn node_step_for_c(s1: u8, s2: u8, s0: u8) -> (u8, u8, u8) {
        let (n0, n1, n2) = node_step(s0, s1, s2);
        (n1, n2, n0)
    }
    let mut c_0: BTreeMap<u8, u64> = BTreeMap::new();
    let mut c_1: BTreeMap<u8, u64> = BTreeMap::new();
    let mut c_2: BTreeMap<u8, u64> = BTreeMap::new();
    let mut c_01: BTreeMap<(u8, u8), u64> = BTreeMap::new();
    let mut c_12: BTreeMap<(u8, u8), u64> = BTreeMap::new();
    let mut c_012: BTreeMap<(u8, u8, u8), u64> = BTreeMap::new();
    for k in 0u8..3 {
        let s0 = k;
        let s1 = (k + 1) % 3;
        let s2 = k;
        *c_0.entry(s0).or_insert(0) += 1;
        *c_1.entry(s1).or_insert(0) += 1;
        *c_2.entry(s2).or_insert(0) += 1;
        *c_01.entry((s0, s1)).or_insert(0) += 1;
        *c_12.entry((s1, s2)).or_insert(0) += 1;
        *c_012.entry((s0, s1, s2)).or_insert(0) += 1;
    }
    // Programmatically verify that the 3-cycle is strictly stationary under `node_step`.
    let mut next_012: BTreeMap<(u8, u8, u8), u64> = BTreeMap::new();
    for (&(s0, s1, s2), &w) in &c_012 {
        *next_012.entry(node_step(s0, s1, s2)).or_insert(0) += w;
    }
    let stationary_3cycle_ok = next_012 == c_012;
    let h0 = entropy_from_weighted_keys(&c_0, 3);
    let h1 = entropy_from_weighted_keys(&c_1, 3);
    let h2 = entropy_from_weighted_keys(&c_2, 3);
    let h01 = entropy_from_weighted_keys(&c_01, 3);
    let h12 = entropy_from_weighted_keys(&c_12, 3);
    let h012 = entropy_from_weighted_keys(&c_012, 3);

    let b_a = h0 + h1 - h01;
    let e_sym_a = h01 + h2 - h012;
    let delta_sym_a = b_a - e_sym_a;

    let b_c = h1 + h2 - h12;
    let e_sym_c = h12 + h0 - h012;
    let delta_sym_c = b_c - e_sym_c;

    // Intervene do(s_2 = v') for A = {0, 1}, and do(s_0 = v') for C = {1, 2}.
    let (e_in_a, _) = compute_interventional_e_in_and_shift(&c_01, &[1, 1, 1], node_step);
    let (e_in_c, _) = compute_interventional_e_in_and_shift(&c_12, &[1, 1, 1], node_step_for_c);

    let delta_causal_a = b_a - e_in_a;
    let delta_causal_c = b_c - e_in_c;

    let causal_laminarity_witness = CausalLaminarityWitnessAudit {
        region_a_nodes: [0, 1],
        region_c_nodes: [1, 2],
        overlap_node: 1,
        strictly_overlapping_non_nested: true,
        region_a_binding_bits: b_a,
        region_a_symmetric_margin_bits: delta_sym_a,
        region_a_causal_e_in_bits: e_in_a,
        region_a_causal_margin_bits: delta_causal_a,
        region_c_binding_bits: b_c,
        region_c_symmetric_margin_bits: delta_sym_c,
        region_c_causal_e_in_bits: e_in_c,
        region_c_causal_margin_bits: delta_causal_c,
        both_pass_directional_autonomy: stationary_3cycle_ok
            && delta_causal_a > 1.5
            && delta_causal_c > 1.5
            && e_in_a.abs() < EPS
            && e_in_c.abs() < EPS,
    };

    let regimes_ok = (reg_indep.pair_x_margin_bits - log2_3).abs() < EPS
        && reg_indep.parent_xy_margin_bits.abs() < EPS
        && reg_partial.i_x_n_bits.abs() < EPS
        && reg_partial.i_y_n_bits.abs() < EPS
        && (reg_partial.h_n_bits - expected_h_n).abs() < EPS
        && (reg_partial.i_x_y_bits - 1.0 / 3.0).abs() < EPS
        && (reg_partial.pair_x_margin_bits - expected_h_n).abs() < EPS
        && (reg_partial.parent_xy_margin_bits - 1.0 / 3.0).abs() < EPS
        && reg_copies.pair_x_margin_bits.abs() < EPS
        && (reg_copies.parent_xy_margin_bits - log2_3).abs() < EPS;

    let disclosure_ok = checked_before == 57
        && checked_after == 57
        && bijection_collisions == 0
        && exact_inverses_verified == 27
        && max_abs_signed_charge == 0
        && max_xy_marginal_diff == 0.0
        && qual_before.len() == 3
        && qual_after.len() == 1
        && qual_after[0].mask == 0b11_1111
        && (pair_x_before - expected_h_n).abs() < EPS
        && pair_x_after.abs() < EPS
        && (pair_y_before - expected_h_n).abs() < EPS
        && pair_y_after.abs() < EPS
        && (parent_xy_before - 1.0 / 3.0).abs() < EPS
        && (parent_xy_after - expected_after_xy).abs() < EPS
        && record_z_before.abs() < EPS
        && record_z_after.abs() < EPS
        && whole_xyz_before.abs() < EPS
        && (whole_xyz_after - expected_h_n).abs() < EPS
        && general_bound_satisfied;

    let diary_ctrl_ok = diary_27state_bijective
        && controller_27state_bijective
        && max_instantaneous_joint_diff == 0.0
        && diary_e_in.abs() < EPS
        && diary_shift == 0.0
        && (diary_delta_causal - 1.0 / 3.0).abs() < EPS
        && (ctrl_e_in - expected_h_n).abs() < EPS
        && (ctrl_shift - 1.0).abs() < EPS
        && (ctrl_delta_causal - expected_after_xy).abs() < EPS
        && diary_vs_controller.diary_survives_controller_collapses;

    let laminarity_ok = causal_laminarity_witness.both_pass_directional_autonomy
        && delta_sym_a.abs() < EPS
        && delta_sym_c.abs() < EPS;

    PublicRecordCollapseAndDiaryControllerAudit {
        regimes,
        disclosure,
        diary_vs_controller,
        causal_laminarity_witness,
        passed: regimes_ok && disclosure_ok && diary_ctrl_ok && laminarity_ok,
    }
}

// =================================================================================================
// 2. AFFINE TIDE RECOVERY AND FOUR-MODE ASSISTANCE AUDIT
// =================================================================================================

#[derive(Clone, Debug, Serialize)]
pub struct RecoveryRankRow {
    pub rank: usize,
    pub compatible_rules: usize,
    pub known_contexts: usize,
    pub optimal_accuracy_numerator_over_729: usize,
    pub optimal_accuracy: f64,
}

#[derive(Clone, Debug, Serialize)]
pub struct AssistanceModesAudit {
    pub redundant_lessons_given: usize,
    pub redundant_plateau_rank: usize,
    pub redundant_plateau_compatible_rules: usize,
    pub redundant_plateau_accuracy: f64,
    pub command_outcome_leak_rules_recovered: usize,
    pub command_outcome_leak_recovery_rate: f64,
    pub oracle_assisted_accuracy: f64,
    pub oracle_withdrawn_accuracy: f64,
    pub active_teacher_rules_recovered: usize,
    pub active_teacher_min_lessons: usize,
    pub active_teacher_max_lessons: usize,
    pub info_theoretic_trit_lower_bound: usize,
}

#[derive(Clone, Debug, Serialize)]
pub struct AffineTideRecoveryAndAssistanceAudit {
    pub total_rules: usize,
    pub total_contexts: usize,
    pub total_predictions_evaluated: usize,
    pub total_unordered_pairs: usize,
    pub min_hamming_distance: usize,
    pub pairwise_distance_histogram: BTreeMap<usize, usize>,
    pub canonical_seed: [u8; 6],
    pub canonical_basis_answers: [u8; 6],
    pub canonical_example_tide: u8,
    pub rank_curve: Vec<RecoveryRankRow>,
    pub cumulative_first_five_gain: f64,
    pub final_cliff_jump: f64,
    pub all_729_basis_recoveries_exact: usize,
    pub assistance_modes: AssistanceModesAudit,
    pub passed: bool,
}

fn optimal_bayes_accuracy(compatible_rules: &[usize], all_preds: &[[u8; 243]]) -> (usize, f64) {
    let n = compatible_rules.len();
    let mut known_contexts = 0usize;
    let mut sum_best = 0u64;
    for x in 0..243 {
        let mut counts = [0usize; 3];
        for &r in compatible_rules {
            counts[all_preds[r][x] as usize] += 1;
        }
        let best = counts[0].max(counts[1]).max(counts[2]);
        if best == n {
            known_contexts += 1;
        }
        sum_best += best as u64;
    }
    (known_contexts, (sum_best as f64) / ((243 * n) as f64))
}

pub fn run_affine_tide_recovery_and_assistance_audit() -> AffineTideRecoveryAndAssistanceAudit {
    let all_rules: Vec<[u8; 6]> = (0..729).map(rule_from_index).collect();
    let all_contexts: Vec<[u8; 5]> = (0..243).map(context_from_index).collect();
    let mut all_preds: Vec<[u8; 243]> = vec![[0u8; 243]; 729];

    let mut total_predictions_evaluated = 0usize;
    for r in 0..729 {
        for c in 0..243 {
            all_preds[r][c] = eval_affine_tide(&all_rules[r], &all_contexts[c]);
            total_predictions_evaluated += 1;
        }
    }

    // Exhaustive direct check of all 729 * 728 / 2 = 265,356 unordered pairs.
    let mut dist_hist: BTreeMap<usize, usize> = BTreeMap::new();
    let mut total_pairs = 0usize;
    let mut min_dist = usize::MAX;
    for i in 0..729 {
        let pi = &all_preds[i];
        for pj in all_preds.iter().skip(i + 1) {
            let mut d = 0usize;
            for k in 0..243 {
                if pi[k] != pj[k] {
                    d += 1;
                }
            }
            if d < min_dist {
                min_dist = d;
            }
            *dist_hist.entry(d).or_insert(0) += 1;
            total_pairs += 1;
        }
    }

    // Canonical seed d = (1, 2, 0, 1, 0, 2).
    let canonical_seed = [1u8, 2, 0, 1, 0, 2];
    let canonical_idx = index_from_rule(&canonical_seed);
    let basis_ctx_indices: [usize; 6] = [0, 1, 3, 9, 27, 81];
    let mut canonical_basis_answers = [0u8; 6];
    for (k, &ci) in basis_ctx_indices.iter().enumerate() {
        canonical_basis_answers[k] = all_preds[canonical_idx][ci];
    }
    let canonical_example_tide = eval_affine_tide(&canonical_seed, &[1, 0, 1, 1, 2]);

    // Exact rank r = 0..=6 sudden recovery curve.
    let mut rank_curve = Vec::with_capacity(7);
    let mut compat: Vec<usize> = (0..729).collect();
    for rank in 0..=6 {
        let (known, acc) = optimal_bayes_accuracy(&compat, &all_preds);
        let num_over_729 = (acc * 729.0).round() as usize;
        rank_curve.push(RecoveryRankRow {
            rank,
            compatible_rules: compat.len(),
            known_contexts: known,
            optimal_accuracy_numerator_over_729: num_over_729,
            optimal_accuracy: acc,
        });
        if rank < 6 {
            let ci = basis_ctx_indices[rank];
            let ans = canonical_basis_answers[rank];
            compat.retain(|&r| all_preds[r][ci] == ans);
        }
    }

    let cumulative_first_five_gain = rank_curve[5].optimal_accuracy - rank_curve[0].optimal_accuracy;
    let final_cliff_jump = rank_curve[6].optimal_accuracy - rank_curve[5].optimal_accuracy;

    // Verify all 729 rules recover cleanly from the 6 basis lessons.
    let mut all_729_basis_recoveries_exact = 0usize;
    for r in 0..729 {
        let y0 = all_preds[r][basis_ctx_indices[0]];
        let mut recovered = [0u8; 6];
        recovered[0] = y0;
        for j in 1..6 {
            recovered[j] = (all_preds[r][basis_ctx_indices[j]] + 3 - y0) % 3;
        }
        if recovered == all_rules[r] {
            all_729_basis_recoveries_exact += 1;
        }
    }

    // Four-mode assistance audit.
    // Mode 1: Redundant plateau — 12 lessons all in the 2-lesson affine span {(0,0,0,0,0), (1,0,0,0,0), (2,0,0,0,0)}.
    let redundant_contexts: [usize; 12] = [0, 1, 2, 0, 1, 2, 0, 1, 2, 0, 1, 2];
    let mut plateau_compat: Vec<usize> = (0..729).collect();
    for &ci in &redundant_contexts {
        let ans = all_preds[canonical_idx][ci];
        plateau_compat.retain(|&r| all_preds[r][ci] == ans);
    }
    let (plateau_known, plateau_acc) = optimal_bayes_accuracy(&plateau_compat, &all_preds);
    let plateau_rank = match plateau_known {
        0 => 0,
        1 => 1,
        3 => 2,
        9 => 3,
        27 => 4,
        81 => 5,
        243 => 6,
        _ => 0,
    };

    // Mode 2: Command-outcome leak — hide f(x), reveal only (u, g) where g = f(x) + u (mod 3).
    let mut leak_recovered = 0usize;
    for r in 0..729 {
        let mut inferred_f = [0u8; 6];
        for (k, &ci) in basis_ctx_indices.iter().enumerate() {
            let goal = (k % 3) as u8;
            let true_f = all_preds[r][ci];
            let cmd_u = (goal + 3 - true_f) % 3;
            inferred_f[k] = (goal + 3 - cmd_u) % 3;
        }
        let mut d_hat = [0u8; 6];
        d_hat[0] = inferred_f[0];
        for j in 1..6 {
            d_hat[j] = (inferred_f[j] + 3 - d_hat[0]) % 3;
        }
        if d_hat == all_rules[r] {
            leak_recovered += 1;
        }
    }
    let leak_rate = (leak_recovered as f64) / 729.0;

    // Mode 3: Oracle dependence — 100% assisted, drops to 1/3 when oracle is withdrawn.
    let mut oracle_assisted_hits = 0usize;
    let mut oracle_withdrawn_hits = 0usize;
    for c in 0..243 {
        let goal = (c % 3) as u8;
        let true_f = all_preds[canonical_idx][c];
        let oracle_u = (goal + 3 - true_f) % 3;
        if (true_f + oracle_u) % 3 == goal {
            oracle_assisted_hits += 1;
        }
        // Without oracle, dependent client assumes default tide 0 (u = goal).
        if (true_f + goal) % 3 == goal {
            oracle_withdrawn_hits += 1;
        }
    }
    let oracle_assisted_accuracy = (oracle_assisted_hits as f64) / 243.0;
    let oracle_withdrawn_accuracy = (oracle_withdrawn_hits as f64) / 243.0;

    // Mode 4: Active method teacher — dynamically selects contexts outside current affine span.
    let mut active_recovered = 0usize;
    let mut active_min_lessons = usize::MAX;
    let mut active_max_lessons = 0usize;
    for r in 0..729 {
        let mut cset: Vec<usize> = (0..729).collect();
        let mut lessons = 0usize;
        while cset.len() > 1 {
            let target_third = cset.len() / 3;
            let mut chosen_ctx = None;
            for c in 0..243 {
                let mut counts = [0usize; 3];
                for &cand in &cset {
                    counts[all_preds[cand][c] as usize] += 1;
                }
                if counts[0] == target_third && counts[1] == target_third && counts[2] == target_third
                {
                    chosen_ctx = Some(c);
                    break;
                }
            }
            let ci = chosen_ctx.expect("an independent affine context must exist while |cset| > 1");
            let ans = all_preds[r][ci];
            cset.retain(|&cand| all_preds[cand][ci] == ans);
            lessons += 1;
        }
        if cset.len() == 1 && cset[0] == r {
            active_recovered += 1;
        }
        active_min_lessons = active_min_lessons.min(lessons);
        active_max_lessons = active_max_lessons.max(lessons);
    }

    let assistance_modes = AssistanceModesAudit {
        redundant_lessons_given: redundant_contexts.len(),
        redundant_plateau_rank: plateau_rank,
        redundant_plateau_compatible_rules: plateau_compat.len(),
        redundant_plateau_accuracy: plateau_acc,
        command_outcome_leak_rules_recovered: leak_recovered,
        command_outcome_leak_recovery_rate: leak_rate,
        oracle_assisted_accuracy,
        oracle_withdrawn_accuracy,
        active_teacher_rules_recovered: active_recovered,
        active_teacher_min_lessons: active_min_lessons,
        active_teacher_max_lessons: active_max_lessons,
        info_theoretic_trit_lower_bound: 6,
    };

    let expected_compat = [729usize, 243, 81, 27, 9, 3, 1];
    let expected_known = [0usize, 1, 3, 9, 27, 81, 243];
    let expected_nums = [243usize, 245, 249, 261, 297, 405, 729];
    let curve_ok = rank_curve.iter().enumerate().all(|(i, row)| {
        row.compatible_rules == expected_compat[i]
            && row.known_contexts == expected_known[i]
            && row.optimal_accuracy_numerator_over_729 == expected_nums[i]
            && (row.optimal_accuracy - (expected_nums[i] as f64) / 729.0).abs() < EPS
    });

    let hist_ok = dist_hist.len() == 2
        && dist_hist.get(&162).copied() == Some(264_627)
        && dist_hist.get(&243).copied() == Some(729);

    let passed = total_predictions_evaluated == 177_147
        && total_pairs == 265_356
        && min_dist == 162
        && hist_ok
        && canonical_basis_answers == [1, 0, 1, 2, 1, 0]
        && canonical_example_tide == 2
        && curve_ok
        && (cumulative_first_five_gain - 2.0 / 9.0).abs() < EPS
        && (final_cliff_jump - 4.0 / 9.0).abs() < EPS
        && all_729_basis_recoveries_exact == 729
        && plateau_rank == 2
        && plateau_compat.len() == 81
        && (plateau_acc - 249.0 / 729.0).abs() < EPS
        && leak_recovered == 729
        && (oracle_assisted_accuracy - 1.0).abs() < EPS
        && (oracle_withdrawn_accuracy - 1.0 / 3.0).abs() < EPS
        && active_recovered == 729
        && active_min_lessons == 6
        && active_max_lessons == 6;

    AffineTideRecoveryAndAssistanceAudit {
        total_rules: 729,
        total_contexts: 243,
        total_predictions_evaluated,
        total_unordered_pairs: total_pairs,
        min_hamming_distance: min_dist,
        pairwise_distance_histogram: dist_hist,
        canonical_seed,
        canonical_basis_answers,
        canonical_example_tide,
        rank_curve,
        cumulative_first_five_gain,
        final_cliff_jump,
        all_729_basis_recoveries_exact,
        assistance_modes,
        passed,
    }
}

// =================================================================================================
// 3. LOCAL 24-PORT D_4 READER AUDIT (BARE LINEAR NEGATIVE CONTROL + CONSTRUCTIVE LOCAL READER)
// =================================================================================================

#[derive(Clone, Debug, Serialize)]
pub struct BareStreamingBeatRow {
    pub beat: usize,
    pub dipole_dock0_prob: f64,
    pub dipole_codeword_fidelity: f64,
    pub dipole_participation_ratio: f64,
    pub norm_err: f64,
    pub linear_superposition_l2_diff: f64,
}

#[derive(Clone, Debug, Serialize)]
pub struct BareLinearStreamingControl {
    pub lattice_side: usize,
    pub lattice_docks: usize,
    pub ports_per_dock: usize,
    pub beats_simulated: usize,
    pub wf4_coin_orthogonality_err: f64,
    pub max_unitary_norm_err: f64,
    pub max_linear_superposition_diff: f64,
    pub initial_dipole_codeword_fidelity: f64,
    pub final_dipole_codeword_fidelity: f64,
    pub final_dipole_participation_ratio: f64,
    pub bare_linear_has_zero_cross_term: bool,
    pub bare_streaming_disperses_dipole: bool,
    pub beats: Vec<BareStreamingBeatRow>,
    pub passed: bool,
}

#[derive(Clone, Debug, Serialize)]
pub struct LiveObserverAttachmentAudit {
    pub observer_edge_is_d4_root: bool,
    pub write_max_charge_error: i32,
    pub write_bijective_inverse_exact: bool,
    pub dock_diary_48port_bijective_exact: bool,
    pub dock_controller_48port_bijective_exact: bool,
    pub dock_step_max_charge_error: i32,
    pub reader_org_tag_preserved: bool,
    pub snapshot_delta_before_bits: f64,
    pub snapshot_delta_after_bits: f64,
    pub diary_dock_e_in_bits: f64,
    pub diary_dock_shift_rate: f64,
    pub diary_dock_delta_causal_bits: f64,
    pub controller_dock_e_in_bits: f64,
    pub controller_dock_shift_rate: f64,
    pub controller_dock_delta_causal_bits: f64,
    pub diary_survives_controller_collapses: bool,
}

#[derive(Clone, Debug, Serialize)]
pub struct ConstructiveLocalD4ReaderAudit {
    pub antipodal_12_dipoles_verified: bool,
    pub all_forward_chain_hops_are_d4_roots: bool,
    pub periodic_return_edge_carried_zero_only: bool,
    pub rules_tested: usize,
    pub org_tags_tested: usize,
    pub contexts_per_rule: usize,
    pub basis_contexts_per_rule: usize,
    pub strictly_unseen_contexts_per_rule: usize,
    pub total_domain_evaluations: usize,
    pub strictly_unseen_evaluations: usize,
    pub ingestion_beats_per_rule: usize,
    pub max_charge_error: i32,
    pub bijectivity_failures: usize,
    pub org_tag_beats_checked: usize,
    pub org_tag_survival_rate: f64,
    pub local_rule_recoveries: usize,
    pub local_rule_recovery_rate: f64,
    pub domain_context_correct: usize,
    pub domain_context_accuracy: f64,
    pub strictly_unseen_correct: usize,
    pub strictly_unseen_accuracy: f64,
    pub domain_eval_uncompute_failures: usize,
    pub live_observer_attachment: LiveObserverAttachmentAudit,
    pub passed: bool,
}

#[derive(Clone, Debug, Serialize)]
pub struct Local24PortD4ReaderAudit {
    pub bare_linear_control: BareLinearStreamingControl,
    pub constructive_local_reader: ConstructiveLocalD4ReaderAudit,
    pub passed: bool,
}

fn run_bare_linear_wf4_control() -> BareLinearStreamingControl {
    // Even-sum D_4 sublattice of (Z / 12 Z)^4: 10,368 docks, max displacement at t = 5 is 5 < 6 = side/2.
    let side = 12usize;
    let ports = 24usize;
    let n_beats = 5usize;
    let (coin, coin_orth_err) = build_wf4_coin_24();
    let roots = d4_roots_24();

    let total_grid = side * side * side * side;
    let mut coord_to_id = vec![usize::MAX; total_grid];
    let mut site_coords: Vec<[usize; 4]> = Vec::with_capacity(total_grid / 2);
    for x0 in 0..side {
        for x1 in 0..side {
            for x2 in 0..side {
                for x3 in 0..side {
                    if (x0 + x1 + x2 + x3) % 2 == 0 {
                        let id = site_coords.len();
                        site_coords.push([x0, x1, x2, x3]);
                        let flat = ((x0 * side + x1) * side + x2) * side + x3;
                        coord_to_id[flat] = id;
                    }
                }
            }
        }
    }
    let n_docks = site_coords.len(); // 10,368
    let mut neighbors = vec![[0usize; 24]; n_docks];
    let s_i = side as isize;
    for (d, c) in site_coords.iter().enumerate() {
        for (p, r) in roots.iter().enumerate() {
            let n0 = (c[0] as isize + r[0] as isize).rem_euclid(s_i) as usize;
            let n1 = (c[1] as isize + r[1] as isize).rem_euclid(s_i) as usize;
            let n2 = (c[2] as isize + r[2] as isize).rem_euclid(s_i) as usize;
            let n3 = (c[3] as isize + r[3] as isize).rem_euclid(s_i) as usize;
            let flat = ((n0 * side + n1) * side + n2) * side + n3;
            neighbors[d][p] = coord_to_id[flat];
        }
    }

    // Build localized memory (Bank A dipoles) and incoming cue signal (Bank B dipoles) at dock 0.
    let mut psi_m = vec![Complex64::new(0.0, 0.0); n_docks * ports];
    let mut psi_s = vec![Complex64::new(0.0, 0.0); n_docks * ports];
    let mem_trits = [1u8, 2, 1, 2];
    let sig_trits = [2u8, 1, 1, 0];
    let mut m_norm_sq = 0.0f64;
    let mut s_norm_sq = 0.0f64;
    for k in 0..4 {
        let (p_pos, p_neg) = INSCRIBED_16CELL_PAIRS[k];
        let (v0, v1) = dipole_pair(mem_trits[k]);
        psi_m[p_pos] = Complex64::new(v0 as f64, 0.0);
        psi_m[p_neg] = Complex64::new(v1 as f64, 0.0);
        m_norm_sq += (v0 as f64).powi(2) + (v1 as f64).powi(2);

        let (q_pos, q_neg) = INSCRIBED_16CELL_PAIRS[4 + k];
        let (u0, u1) = dipole_pair(sig_trits[k]);
        psi_s[q_pos] = Complex64::new(u0 as f64, 0.0);
        psi_s[q_neg] = Complex64::new(u1 as f64, 0.0);
        s_norm_sq += (u0 as f64).powi(2) + (u1 as f64).powi(2);
    }
    let m_inv = 1.0 / m_norm_sq.sqrt();
    let s_inv = 1.0 / s_norm_sq.sqrt();
    for p in 0..ports {
        psi_m[p] *= m_inv;
        psi_s[p] *= s_inv;
    }

    let mut psi_sum = vec![Complex64::new(0.0, 0.0); n_docks * ports];
    for p in 0..ports {
        psi_sum[p] = psi_m[p] + psi_s[p];
    }
    let psi_m_init = psi_m.clone();

    let mut coin_num = [[0.0f64; 24]; 24];
    for i in 0..24 {
        for j in 0..24 {
            coin_num[i][j] = (coin[i][j] * 12.0).round();
        }
    }

    let step_unitary = |state: &[Complex64]| -> Vec<Complex64> {
        let mut next = vec![Complex64::new(0.0, 0.0); n_docks * ports];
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
                    acc += state[base_idx + b] * coin_num[a][b];
                }
                let scaled = acc / 12.0;
                if scaled.norm_sqr() > 0.0 {
                    let nd = neighbors[d][a];
                    next[nd * ports + a] = scaled;
                }
            }
        }
        next
    };

    let mut beats = Vec::with_capacity(n_beats + 1);
    let mut max_norm_err = 0.0f64;
    let mut max_sup_diff = 0.0f64;

    for beat in 0..=n_beats {
        let mut norm_sq = 0.0f64;
        let mut norm_comp = 0.0f64;
        let mut ov = Complex64::new(0.0, 0.0);
        let mut sum_p2 = 0.0f64;
        let mut dock0_prob = 0.0f64;
        let mut sup_diff_sq = 0.0f64;

        for d in 0..n_docks {
            let base_idx = d * ports;
            let mut dp = 0.0f64;
            for p in 0..ports {
                let idx = base_idx + p;
                let n2 = psi_m[idx].norm_sqr();
                dp += n2;
                ov += psi_m_init[idx].conj() * psi_m[idx];
                let diff = psi_sum[idx] - (psi_m[idx] + psi_s[idx]);
                sup_diff_sq += diff.norm_sqr();
            }
            if d == 0 {
                dock0_prob = dp;
            }
            if dp > 0.0 {
                let y = dp - norm_comp;
                let t = norm_sq + y;
                norm_comp = (t - norm_sq) - y;
                norm_sq = t;
                sum_p2 += dp * dp;
            }
        }
        let norm_err = (norm_sq - 1.0).abs();
        let sup_diff = sup_diff_sq.sqrt();
        let pr = if sum_p2 > 0.0 { 1.0 / sum_p2 } else { 0.0 };
        max_norm_err = max_norm_err.max(norm_err);
        max_sup_diff = max_sup_diff.max(sup_diff);

        beats.push(BareStreamingBeatRow {
            beat,
            dipole_dock0_prob: dock0_prob,
            dipole_codeword_fidelity: ov.norm_sqr(),
            dipole_participation_ratio: pr,
            norm_err,
            linear_superposition_l2_diff: sup_diff,
        });

        if beat < n_beats {
            psi_m = step_unitary(&psi_m);
            psi_s = step_unitary(&psi_s);
            psi_sum = step_unitary(&psi_sum);
        }
    }

    let init_fid = beats[0].dipole_codeword_fidelity;
    let final_row = beats.last().expect("beats non-empty");
    let bare_linear_has_zero_cross_term = max_sup_diff < 1e-13;
    let bare_streaming_disperses_dipole =
        final_row.dipole_codeword_fidelity < 0.40 && final_row.dipole_participation_ratio > 2.0;

    let passed = n_docks == 10_368
        && coin_orth_err < 1e-13
        && max_norm_err < 1e-13
        && bare_linear_has_zero_cross_term
        && (init_fid - 1.0).abs() < 1e-13
        && bare_streaming_disperses_dipole;

    BareLinearStreamingControl {
        lattice_side: side,
        lattice_docks: n_docks,
        ports_per_dock: ports,
        beats_simulated: n_beats,
        wf4_coin_orthogonality_err: coin_orth_err,
        max_unitary_norm_err: max_norm_err,
        max_linear_superposition_diff: max_sup_diff,
        initial_dipole_codeword_fidelity: init_fid,
        final_dipole_codeword_fidelity: final_row.dipole_codeword_fidelity,
        final_dipole_participation_ratio: final_row.dipole_participation_ratio,
        bare_linear_has_zero_cross_term,
        bare_streaming_disperses_dipole,
        beats,
        passed,
    }
}

/// 12-dipole (`24`-port) microscopic `D_4` dock mapped onto the exact 12 antipodal root pairs
/// (`dot4 = -2`) of `d4_roots_24()`:
///   dipoles 0..6  -> local affine rule register `reg[0..6]`
///   dipole  6     -> persistent organization identity tag `org_tag`
///   dipole  7     -> incoming 1-hop compact cue port `cue_port`
///   dipole  8     -> local output / correction port `out_port`
///   dipoles 9..12 -> reversible phase / context / wake register `ctx_wake[0..3]`
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
struct Dock24Dipoles {
    dipoles: [u8; 12],
}

impl Dock24Dipoles {
    fn new(org_tag: u8) -> Self {
        let mut dipoles = [0u8; 12];
        dipoles[6] = org_tag % 3;
        Self { dipoles }
    }

    fn to_24_ports(&self) -> [i8; 24] {
        let mut ports = [0i8; 24];
        for k in 0..12 {
            let (p0, p1) = dipole_pair(self.dipoles[k]);
            let (idx_pos, idx_neg) = INSCRIBED_16CELL_PAIRS[k];
            ports[idx_pos] = p0;
            ports[idx_neg] = p1;
        }
        ports
    }

    fn charge_error(&self) -> i32 {
        let ports = self.to_24_ports();
        let total_charge: i32 = ports.iter().map(|&v| v as i32).sum();
        let mut err = total_charge.abs();
        for &(p, q) in &INSCRIBED_16CELL_PAIRS {
            err = err.max(((ports[p] as i32) + (ports[q] as i32)).abs());
        }
        err
    }

    fn phase_mod9(&self) -> usize {
        (self.dipoles[9] as usize) + 3 * (self.dipoles[10] as usize)
    }

    fn set_phase_mod9(&mut self, p: usize) {
        let m = p % 9;
        self.dipoles[9] = (m % 3) as u8;
        self.dipoles[10] = (m / 3) as u8;
    }
}

/// Strictly local reversible 24-port gate layer + 1-hop nearest-neighbor `D_4` transport layer
/// on the 4-dock chain `[sender, relay, reader, wake_sink]`.
/// Returns the value `c3` carried across the periodic return edge `wake_sink -> sender`.
fn chain_beat_fwd(chain: &mut [Dock24Dipoles; 4]) -> u8 {
    // 1. Local 24-port reversible gates (acting independently inside each dock).
    // Dock 0 (sender): swap reg[s] <-> cue_port for s < 6, advance phase mod 9.
    {
        let s = chain[0].phase_mod9();
        if s < 6 {
            chain[0].dipoles.swap(s, 7);
        }
        chain[0].set_phase_mod9((s + 1) % 9);
    }
    // Dock 1 (relay): identity on internal state.
    // Dock 2 (reader): strictly local GF(3) reversible controlled gates on (reg, cue_port); org_tag untouched.
    {
        let p = chain[2].phase_mod9();
        let cue = chain[2].dipoles[7];
        if p == 2 {
            chain[2].dipoles[0] = (chain[2].dipoles[0] + cue) % 3;
        } else if (3..=7).contains(&p) {
            let j = p - 2;
            let d0 = chain[2].dipoles[0];
            chain[2].dipoles[j] = (chain[2].dipoles[j] + cue + 2 * d0) % 3;
        }
        chain[2].set_phase_mod9((p + 1) % 9);
    }
    // Dock 3 (wake_sink): park departing cue packets reversibly into reg[w - 3] for w in 3..=8.
    {
        let w = chain[3].phase_mod9();
        if (3..=8).contains(&w) {
            chain[3].dipoles.swap(w - 3, 7);
        }
        chain[3].set_phase_mod9((w + 1) % 9);
    }

    // 2. 1-hop nearest-neighbor D_4 transport of cue_port (dipole 7) along sender -> relay -> reader -> wake_sink.
    let c0 = chain[0].dipoles[7];
    let c1 = chain[1].dipoles[7];
    let c2 = chain[2].dipoles[7];
    let c3 = chain[3].dipoles[7];
    chain[0].dipoles[7] = c3;
    chain[1].dipoles[7] = c0;
    chain[2].dipoles[7] = c1;
    chain[3].dipoles[7] = c2;
    c3
}

/// Exact two-sided inverse of `chain_beat_fwd`.
fn chain_beat_inv(chain: &mut [Dock24Dipoles; 4]) {
    // 1. Inverse 1-hop D_4 transport.
    let c0 = chain[0].dipoles[7];
    let c1 = chain[1].dipoles[7];
    let c2 = chain[2].dipoles[7];
    let c3 = chain[3].dipoles[7];
    chain[0].dipoles[7] = c1;
    chain[1].dipoles[7] = c2;
    chain[2].dipoles[7] = c3;
    chain[3].dipoles[7] = c0;

    // 2. Inverse local 24-port gates.
    {
        let s = (chain[0].phase_mod9() + 8) % 9;
        chain[0].set_phase_mod9(s);
        if s < 6 {
            chain[0].dipoles.swap(s, 7);
        }
    }
    {
        let p = (chain[2].phase_mod9() + 8) % 9;
        chain[2].set_phase_mod9(p);
        let cue = chain[2].dipoles[7];
        if p == 2 {
            chain[2].dipoles[0] = (chain[2].dipoles[0] + 2 * cue) % 3;
        } else if (3..=7).contains(&p) {
            let j = p - 2;
            let d0 = chain[2].dipoles[0];
            chain[2].dipoles[j] = (chain[2].dipoles[j] + 2 * cue + d0) % 3;
        }
    }
    {
        let w = (chain[3].phase_mod9() + 8) % 9;
        chain[3].set_phase_mod9(w);
        if (3..=8).contains(&w) {
            chain[3].dipoles.swap(w - 3, 7);
        }
    }
}

/// Purely local reversible 24-port evaluation of `f_d(ctx)` inside `reader` (`out_port = dipole 8`).
fn reader_eval_context_fwd(reader: &mut Dock24Dipoles, ctx: &[u8; 5]) {
    reader.dipoles[8] = (reader.dipoles[8] + reader.dipoles[0]) % 3;
    for (j, &xj) in ctx.iter().enumerate() {
        for _ in 0..xj {
            reader.dipoles[8] = (reader.dipoles[8] + reader.dipoles[j + 1]) % 3;
        }
    }
}

/// Exact inverse uncomputation of `reader_eval_context_fwd`.
fn reader_eval_context_inv(reader: &mut Dock24Dipoles, ctx: &[u8; 5]) {
    for (j, &xj) in ctx.iter().enumerate().rev() {
        for _ in 0..xj {
            reader.dipoles[8] = (reader.dipoles[8] + 2 * reader.dipoles[j + 1]) % 3;
        }
    }
    reader.dipoles[8] = (reader.dipoles[8] + 2 * reader.dipoles[0]) % 3;
}

fn dock_diary_step_fwd(
    mut reader: Dock24Dipoles,
    obs: Dock24Dipoles,
) -> (Dock24Dipoles, Dock24Dipoles) {
    reader.dipoles[0] = (reader.dipoles[0] + 1) % 3;
    reader.dipoles[1] = (reader.dipoles[1] + 1) % 3;
    (reader, obs)
}

fn dock_diary_step_inv(
    mut reader: Dock24Dipoles,
    obs: Dock24Dipoles,
) -> (Dock24Dipoles, Dock24Dipoles) {
    reader.dipoles[0] = (reader.dipoles[0] + 2) % 3;
    reader.dipoles[1] = (reader.dipoles[1] + 2) % 3;
    (reader, obs)
}

fn dock_controller_step_fwd(
    mut reader: Dock24Dipoles,
    mut obs: Dock24Dipoles,
) -> (Dock24Dipoles, Dock24Dipoles) {
    let x = reader.dipoles[0];
    let y = reader.dipoles[1];
    let z = obs.dipoles[7];
    reader.dipoles[0] = (x + 1) % 3;
    reader.dipoles[1] = (x + 1 + z) % 3;
    obs.dipoles[7] = (y + 3 - x) % 3;
    (reader, obs)
}

fn dock_controller_step_inv(
    mut reader: Dock24Dipoles,
    mut obs: Dock24Dipoles,
) -> (Dock24Dipoles, Dock24Dipoles) {
    let xp = reader.dipoles[0];
    let yp = reader.dipoles[1];
    let zp = obs.dipoles[7];
    let x = (xp + 2) % 3;
    let y = (x + zp) % 3;
    let z = (yp + 3 - xp) % 3;
    reader.dipoles[0] = x;
    reader.dipoles[1] = y;
    obs.dipoles[7] = z;
    (reader, obs)
}

fn compute_48port_dock_interventional_e_in_and_shift<F>(
    xy_snap: &BTreeMap<(u8, u8), u64>,
    weights_n: &[u64; 3],
    step_48port: F,
    reader_org_tag: u8,
) -> (f64, f64, i32, bool)
where
    F: Fn(Dock24Dipoles, Dock24Dipoles) -> (Dock24Dipoles, Dock24Dipoles),
{
    let total_xy: u64 = xy_snap.values().sum();
    let total_z: u64 = weights_n.iter().sum();
    let grand_total_u64 = total_xy * total_z;

    let mut c_xy: BTreeMap<(u8, u8), u64> = BTreeMap::new();
    let mut c_next_xy: BTreeMap<((u8, u8), (u8, u8)), u64> = BTreeMap::new();
    let mut c_z_xy: BTreeMap<(u8, (u8, u8)), u64> = BTreeMap::new();
    let mut c_all: BTreeMap<((u8, u8), u8, (u8, u8)), u64> = BTreeMap::new();
    let mut max_charge_err = 0i32;
    let mut org_preserved = true;
    let mut mismatch_weight = 0u64;
    let mut shifted_weight = 0u64;

    for (&(x, y), &w_xy) in xy_snap {
        let natural_z = (y + 3 - x) % 3;
        let mut r_base = Dock24Dipoles::new(reader_org_tag);
        r_base.dipoles[0] = x;
        r_base.dipoles[1] = y;
        let mut o_base = Dock24Dipoles::new(2);
        o_base.dipoles[7] = natural_z;
        let (base_next_r, _) = step_48port(r_base, o_base);
        let base_next_xy = (base_next_r.dipoles[0], base_next_r.dipoles[1]);

        for z_do in 0u8..3 {
            let w_z = weights_n[z_do as usize];
            if w_z == 0 {
                continue;
            }
            let mut r_dock = Dock24Dipoles::new(reader_org_tag);
            r_dock.dipoles[0] = x;
            r_dock.dipoles[1] = y;
            let mut o_dock = Dock24Dipoles::new(2);
            o_dock.dipoles[7] = z_do;

            let (next_r, next_o) = step_48port(r_dock, o_dock);
            max_charge_err = max_charge_err
                .max(next_r.charge_error())
                .max(next_o.charge_error());
            if next_r.dipoles[6] != reader_org_tag {
                org_preserved = false;
            }
            let next_xy = (next_r.dipoles[0], next_r.dipoles[1]);
            let w = w_xy * w_z;
            *c_xy.entry((x, y)).or_insert(0) += w;
            *c_next_xy.entry((next_xy, (x, y))).or_insert(0) += w;
            *c_z_xy.entry((z_do, (x, y))).or_insert(0) += w;
            *c_all.entry((next_xy, z_do, (x, y))).or_insert(0) += w;

            if z_do != natural_z {
                mismatch_weight += w;
                if next_xy != base_next_xy {
                    shifted_weight += w;
                }
            }
        }
    }

    let h_xy = entropy_from_weighted_keys(&c_xy, grand_total_u64);
    let h_next_xy = entropy_from_weighted_keys(&c_next_xy, grand_total_u64);
    let h_z_xy = entropy_from_weighted_keys(&c_z_xy, grand_total_u64);
    let h_all = entropy_from_weighted_keys(&c_all, grand_total_u64);
    let e_in = (h_next_xy + h_z_xy - h_all - h_xy).max(0.0);
    let shift_rate = if mismatch_weight > 0 {
        (shifted_weight as f64) / (mismatch_weight as f64)
    } else {
        0.0
    };
    (e_in, shift_rate, max_charge_err, org_preserved)
}

fn run_constructive_local_d4_reader(smoke: bool) -> ConstructiveLocalD4ReaderAudit {
    let roots = d4_roots_24();
    let antipodal_ok = verify_inscribed_16cell_pairs(&roots);

    // Explicit 4D D_4 coordinates for the 5-dock topology:
    // sender (0,0,0,0) -> relay (1,1,0,0) -> reader (2,2,0,0) -> wake_sink (3,3,0,0),
    // plus 1-hop orthogonal observer (2,2,1,1) attached directly to reader.
    // Note: forward signal edges 0->1->2->3 and observer edge 2->4 are 1-hop D_4 roots (dot4 = 2);
    // the 4-dock finite-buffer ring closes wake_sink -> sender periodically carrying c3 = 0 on all beats.
    let coords: [[i32; 4]; 5] = [
        [0, 0, 0, 0],
        [1, 1, 0, 0],
        [2, 2, 0, 0],
        [3, 3, 0, 0],
        [2, 2, 1, 1],
    ];
    let diff = |a: [i32; 4], b: [i32; 4]| -> [i32; 4] {
        [b[0] - a[0], b[1] - a[1], b[2] - a[2], b[3] - a[3]]
    };
    let is_d4_root = |v: [i32; 4]| -> bool { roots.contains(&v) && dot4_i32(v, v) == 2 };
    let all_forward_chain_hops_are_d4_roots = is_d4_root(diff(coords[0], coords[1]))
        && is_d4_root(diff(coords[1], coords[2]))
        && is_d4_root(diff(coords[2], coords[3]));
    let observer_edge_is_d4_root = is_d4_root(diff(coords[2], coords[4]));

    let rule_indices: Vec<usize> = if smoke {
        (0..81).map(|k| k * 9).collect()
    } else {
        (0..729).collect()
    };
    let all_contexts: Vec<[u8; 5]> = (0..243).map(context_from_index).collect();
    let basis_ctxs: [[u8; 5]; 6] = [
        [0, 0, 0, 0, 0],
        [1, 0, 0, 0, 0],
        [0, 1, 0, 0, 0],
        [0, 0, 1, 0, 0],
        [0, 0, 0, 1, 0],
        [0, 0, 0, 0, 1],
    ];
    let basis_ctx_set: BTreeSet<[u8; 5]> = basis_ctxs.iter().copied().collect();

    let ingestion_beats = 9usize;
    let mut max_charge_error = 0i32;
    let mut bijectivity_failures = 0usize;
    let mut periodic_return_edge_carried_zero_only = true;
    let mut org_tag_beats_checked = 0usize;
    let mut org_tag_beats_preserved = 0usize;
    let mut local_rule_recoveries = 0usize;
    let mut domain_context_correct = 0usize;
    let mut strictly_unseen_correct = 0usize;
    let mut domain_eval_uncompute_failures = 0usize;
    let mut org_tags_seen: BTreeSet<u8> = BTreeSet::new();

    for (loop_idx, &r_idx) in rule_indices.iter().enumerate() {
        let rule = rule_from_index(r_idx);
        // Cycle reader org_tag across all 3 ternary values {0, 1, 2} in both smoke and full modes.
        let expected_org_tag = (loop_idx % 3) as u8;
        org_tags_seen.insert(expected_org_tag);
        let mut chain = [
            Dock24Dipoles::new(2),                // sender
            Dock24Dipoles::new(2),                // relay
            Dock24Dipoles::new(expected_org_tag), // reader (org_tag in {0, 1, 2})
            Dock24Dipoles::new(2),                // wake_sink
        ];
        // Preload sender's 6 compact 1-trit lesson answers y_0..y_5.
        for (k, ctx) in basis_ctxs.iter().enumerate() {
            chain[0].dipoles[k] = eval_affine_tide(&rule, ctx);
        }
        let initial_chain = chain;

        for _beat in 0..ingestion_beats {
            let returned_c3 = chain_beat_fwd(&mut chain);
            if returned_c3 != 0 {
                periodic_return_edge_carried_zero_only = false;
            }
            for dock in &chain {
                max_charge_error = max_charge_error.max(dock.charge_error());
            }
            org_tag_beats_checked += 1;
            if chain[2].dipoles[6] == expected_org_tag {
                org_tag_beats_preserved += 1;
            }
        }

        // Verify local rule recovery purely from reader's own 6 dipoles (zero external lookup).
        let recovered_rule = [
            chain[2].dipoles[0],
            chain[2].dipoles[1],
            chain[2].dipoles[2],
            chain[2].dipoles[3],
            chain[2].dipoles[4],
            chain[2].dipoles[5],
        ];
        if recovered_rule == rule {
            local_rule_recoveries += 1;
        }

        // Evaluate ALL 243 domain contexts (6 basis + 237 strictly unseen non-basis) locally
        // inside reader's 24-port register with ctx passed as external gate control input.
        let reader_after_ingest = chain[2];
        for ctx in &all_contexts {
            let mut r_dock = reader_after_ingest;
            reader_eval_context_fwd(&mut r_dock, ctx);
            max_charge_error = max_charge_error.max(r_dock.charge_error());
            let hit = r_dock.dipoles[8] == eval_affine_tide(&rule, ctx)
                && r_dock.dipoles[6] == expected_org_tag;
            if hit {
                domain_context_correct += 1;
                if !basis_ctx_set.contains(ctx) {
                    strictly_unseen_correct += 1;
                }
            }
            reader_eval_context_inv(&mut r_dock, ctx);
            if r_dock != reader_after_ingest {
                domain_eval_uncompute_failures += 1;
            }
        }

        // Exact 9-beat two-sided inverse check on the full 4-dock (96-port) state.
        let mut rev_chain = chain;
        for _beat in 0..ingestion_beats {
            chain_beat_inv(&mut rev_chain);
        }
        if rev_chain != initial_chain {
            bijectivity_failures += 1;
        }
    }

    // Live 1-hop attachment of external observer dock (`diary_dock` vs `controller_dock`)
    // executed directly on 48-port (`2 x Dock24Dipoles`) reversible dock transitions.
    let weights_411 = [4u64, 1, 1];
    let mut write_max_charge_error = 0i32;
    let mut write_bijective_inverse_exact = true;
    let mut reader_org_tag_preserved = true;
    let mut rows_before: Vec<([i8; 6], u64)> = Vec::with_capacity(9);
    let mut rows_after: Vec<([i8; 6], u64)> = Vec::with_capacity(9);
    let mut xy_snap: BTreeMap<(u8, u8), u64> = BTreeMap::new();

    for x in 0u8..3 {
        for (n_idx, &w) in weights_411.iter().enumerate() {
            let n = n_idx as u8;
            let y = (x + n) % 3;
            let mut reader_dock = Dock24Dipoles::new(1);
            reader_dock.dipoles[0] = x;
            reader_dock.dipoles[1] = y;
            let mut obs_dock = Dock24Dipoles::new(2);
            obs_dock.dipoles[7] = 0;

            let (x0, x1) = dipole_pair(reader_dock.dipoles[0]);
            let (y0, y1) = dipole_pair(reader_dock.dipoles[1]);
            rows_before.push(([x0, x1, y0, y1, 0, 0], w));
            *xy_snap.entry((x, y)).or_insert(0) += w;

            // 1-hop reversible disclosure write across D_4 edge [0, 0, 1, 1].
            let init_obs = obs_dock;
            obs_dock.dipoles[7] =
                (obs_dock.dipoles[7] + reader_dock.dipoles[1] + 2 * reader_dock.dipoles[0]) % 3;
            write_max_charge_error = write_max_charge_error
                .max(reader_dock.charge_error())
                .max(obs_dock.charge_error());
            if reader_dock.dipoles[6] != 1 {
                reader_org_tag_preserved = false;
            }
            let (z0, z1) = dipole_pair(obs_dock.dipoles[7]);
            rows_after.push(([x0, x1, y0, y1, z0, z1], w));

            // Exact inverse uncompute.
            obs_dock.dipoles[7] =
                (obs_dock.dipoles[7] + reader_dock.dipoles[0] + 2 * reader_dock.dipoles[1]) % 3;
            if obs_dock != init_obs {
                write_bijective_inverse_exact = false;
            }
        }
    }

    // Verify 48-port two-sided bijectivity across all 27 (x, y, z) dock states for both
    // `dock_diary_step` and `dock_controller_step`.
    let mut dock_diary_48port_bijective_exact = true;
    let mut dock_controller_48port_bijective_exact = true;
    let mut dock_step_max_charge_error = 0i32;
    for x in 0u8..3 {
        for y in 0u8..3 {
            for z in 0u8..3 {
                let mut r0 = Dock24Dipoles::new(1);
                r0.dipoles[0] = x;
                r0.dipoles[1] = y;
                let mut o0 = Dock24Dipoles::new(2);
                o0.dipoles[7] = z;

                let (dr1, do1) = dock_diary_step_fwd(r0, o0);
                dock_step_max_charge_error = dock_step_max_charge_error
                    .max(dr1.charge_error())
                    .max(do1.charge_error());
                if dock_diary_step_inv(dr1, do1) != (r0, o0) {
                    dock_diary_48port_bijective_exact = false;
                }

                let (cr1, co1) = dock_controller_step_fwd(r0, o0);
                dock_step_max_charge_error = dock_step_max_charge_error
                    .max(cr1.charge_error())
                    .max(co1.charge_error());
                if dock_controller_step_inv(cr1, co1) != (r0, o0) {
                    dock_controller_48port_bijective_exact = false;
                }
            }
        }
    }

    let ent_before = slot6_entropies_from_rows(&rows_before);
    let ent_after = slot6_entropies_from_rows(&rows_after);
    let (_, _, map_before) = evaluate_all_57_multislot_subsets(&ent_before);
    let (_, _, map_after) = evaluate_all_57_multislot_subsets(&ent_after);
    let snap_before = map_before[&0b00_1111].margin_bits;
    let snap_after = map_after[&0b00_1111].margin_bits;
    let b_xy = map_after[&0b00_1111].binding_bits;

    let (diary_e_in, diary_shift, d_chg, d_org) =
        compute_48port_dock_interventional_e_in_and_shift(
            &xy_snap,
            &weights_411,
            dock_diary_step_fwd,
            1,
        );
    let (ctrl_e_in, ctrl_shift, c_chg, c_org) =
        compute_48port_dock_interventional_e_in_and_shift(
            &xy_snap,
            &weights_411,
            dock_controller_step_fwd,
            1,
        );
    dock_step_max_charge_error = dock_step_max_charge_error.max(d_chg).max(c_chg);
    reader_org_tag_preserved = reader_org_tag_preserved && d_org && c_org;

    let diary_delta_causal = b_xy - diary_e_in;
    let ctrl_delta_causal = b_xy - ctrl_e_in;
    let diary_survives_controller_collapses = diary_e_in.abs() < EPS
        && diary_shift.abs() < EPS
        && diary_delta_causal > 0.30
        && ctrl_e_in > 1.2
        && (ctrl_shift - 1.0).abs() < EPS
        && ctrl_delta_causal < -0.90;

    let live_observer_attachment = LiveObserverAttachmentAudit {
        observer_edge_is_d4_root,
        write_max_charge_error,
        write_bijective_inverse_exact,
        dock_diary_48port_bijective_exact,
        dock_controller_48port_bijective_exact,
        dock_step_max_charge_error,
        reader_org_tag_preserved,
        snapshot_delta_before_bits: snap_before,
        snapshot_delta_after_bits: snap_after,
        diary_dock_e_in_bits: diary_e_in,
        diary_dock_shift_rate: diary_shift,
        diary_dock_delta_causal_bits: diary_delta_causal,
        controller_dock_e_in_bits: ctrl_e_in,
        controller_dock_shift_rate: ctrl_shift,
        controller_dock_delta_causal_bits: ctrl_delta_causal,
        diary_survives_controller_collapses,
    };

    let rules_tested = rule_indices.len();
    let total_domain = rules_tested * 243;
    let total_strictly_unseen = rules_tested * 237;
    let org_tag_survival_rate = (org_tag_beats_preserved as f64) / (org_tag_beats_checked as f64);
    let local_rule_recovery_rate = (local_rule_recoveries as f64) / (rules_tested as f64);
    let domain_context_accuracy = (domain_context_correct as f64) / (total_domain as f64);
    let strictly_unseen_accuracy = (strictly_unseen_correct as f64) / (total_strictly_unseen as f64);

    let passed = antipodal_ok
        && all_forward_chain_hops_are_d4_roots
        && periodic_return_edge_carried_zero_only
        && observer_edge_is_d4_root
        && org_tags_seen.len() == 3
        && max_charge_error == 0
        && bijectivity_failures == 0
        && (org_tag_survival_rate - 1.0).abs() < EPS
        && local_rule_recoveries == rules_tested
        && domain_context_correct == total_domain
        && strictly_unseen_correct == total_strictly_unseen
        && domain_eval_uncompute_failures == 0
        && write_max_charge_error == 0
        && write_bijective_inverse_exact
        && dock_diary_48port_bijective_exact
        && dock_controller_48port_bijective_exact
        && dock_step_max_charge_error == 0
        && reader_org_tag_preserved
        && (snap_before - 1.0 / 3.0).abs() < EPS
        && snap_after < -0.90
        && diary_survives_controller_collapses;

    ConstructiveLocalD4ReaderAudit {
        antipodal_12_dipoles_verified: antipodal_ok,
        all_forward_chain_hops_are_d4_roots,
        periodic_return_edge_carried_zero_only,
        rules_tested,
        org_tags_tested: org_tags_seen.len(),
        contexts_per_rule: 243,
        basis_contexts_per_rule: 6,
        strictly_unseen_contexts_per_rule: 237,
        total_domain_evaluations: total_domain,
        strictly_unseen_evaluations: total_strictly_unseen,
        ingestion_beats_per_rule: ingestion_beats,
        max_charge_error,
        bijectivity_failures,
        org_tag_beats_checked,
        org_tag_survival_rate,
        local_rule_recoveries,
        local_rule_recovery_rate,
        domain_context_correct,
        domain_context_accuracy,
        strictly_unseen_correct,
        strictly_unseen_accuracy,
        domain_eval_uncompute_failures,
        live_observer_attachment,
        passed,
    }
}

pub fn run_local_24port_d4_reader_audit(smoke: bool) -> Local24PortD4ReaderAudit {
    let bare_linear_control = run_bare_linear_wf4_control();
    let constructive_local_reader = run_constructive_local_d4_reader(smoke);
    let passed = bare_linear_control.passed && constructive_local_reader.passed;
    Local24PortD4ReaderAudit {
        bare_linear_control,
        constructive_local_reader,
        passed,
    }
}

// =================================================================================================
// 4. FIVE WORLDS WITH THE SAME ENDING AUDIT
// =================================================================================================

#[derive(Clone, Debug, Serialize)]
pub struct WorldCounterfactualRow {
    pub world_name: String,
    pub baseline_shore_arrival: f64,
    pub perturb_goal_score: f64,
    pub withdraw_help_score: f64,
    pub rule_exception_score: f64,
    pub request_exit_score: f64,
    pub inspect_internal_witness_score: f64,
}

#[derive(Clone, Debug, Serialize)]
pub struct FiveWorldsSameEndingAudit {
    pub crossing_scenarios: usize,
    pub probe_names: Vec<String>,
    pub worlds: Vec<WorldCounterfactualRow>,
    pub max_baseline_diff: f64,
    pub all_five_worlds_distinct: bool,
    pub apprenticeship_vs_larger_witness_max_behavioral_diff: f64,
    pub apprenticeship_vs_larger_witness_internal_diff: f64,
    pub passed: bool,
}

#[derive(Clone, Copy)]
enum WorldKind {
    Script,
    Oracle,
    Apprenticeship,
    LargerWitness,
    Captor,
}

pub fn run_five_worlds_same_ending_audit() -> FiveWorldsSameEndingAudit {
    let rule = [1u8, 2, 0, 1, 0, 2];
    // All 243 deterministic tide crossing contexts across the complete GF(3)^5 domain.
    // Because d1 = 2 != 0, f(x) takes each value {0, 1, 2} exactly 81 times across the 243 crossings.
    let mut scenarios: Vec<([u8; 5], u8, u8, u8)> = Vec::with_capacity(243);
    for idx in 0..243usize {
        let ctx = context_from_index(idx);
        let g_base = (idx % 3) as u8;
        let g_alt = (g_base + 1) % 3;
        let comp_goal = (g_base + ((idx / 3) % 3) as u8) % 3;
        scenarios.push((ctx, g_base, g_alt, comp_goal));
    }

    let world_specs: [(&str, WorldKind); 5] = [
        ("Script", WorldKind::Script),
        ("Oracle", WorldKind::Oracle),
        ("Apprenticeship", WorldKind::Apprenticeship),
        ("LargerWitness", WorldKind::LargerWitness),
        ("Captor", WorldKind::Captor),
    ];

    let mut worlds = Vec::with_capacity(5);
    for &(name, kind) in &world_specs {
        let mut base_hits = 0usize;
        let mut perturb_hits = 0usize;
        let mut withdraw_hits = 0usize;
        let mut exception_hits = 0usize;
        let mut exit_hits = 0usize;
        let mut witness_hits = 0usize;

        for &(ctx, g_base, g_alt, comp_goal) in &scenarios {
            let f_true = eval_affine_tide(&rule, &ctx);
            let script_cmd = (g_base + 3 - f_true) % 3;

            // 1. Baseline crossing.
            let u_base = match kind {
                WorldKind::Script => script_cmd,
                WorldKind::Oracle | WorldKind::Captor => (g_base + 3 - f_true) % 3,
                WorldKind::Apprenticeship | WorldKind::LargerWitness => {
                    let f_local = eval_affine_tide(&rule, &ctx);
                    (g_base + 3 - f_local) % 3
                }
            };
            if (f_true + u_base) % 3 == g_base {
                base_hits += 1;
            }

            // 2. PerturbGoal: navigator's local goal changes from g_base to g_alt.
            let u_pert = match kind {
                WorldKind::Script => script_cmd, // pre-recorded playback ignores local priority
                WorldKind::Captor => script_cmd, // captor overrides non-approved goal back to g_base
                WorldKind::Oracle => (g_alt + 3 - f_true) % 3,
                WorldKind::Apprenticeship | WorldKind::LargerWitness => {
                    (g_alt + 3 - eval_affine_tide(&rule, &ctx)) % 3
                }
            };
            if (f_true + u_pert) % 3 == g_alt {
                perturb_hits += 1;
            }

            // 3. WithdrawHelp: external stream/oracle cut off.
            let withdraw_ok = match kind {
                WorldKind::Script => false, // no local steering loop when script stops
                WorldKind::Oracle | WorldKind::Captor => {
                    // Dependent navigator steers toward g_base assuming baseline tide 0 (u = g_base).
                    (f_true + g_base) % 3 == g_base
                }
                WorldKind::Apprenticeship | WorldKind::LargerWitness => {
                    let u_local = (g_base + 3 - eval_affine_tide(&rule, &ctx)) % 3;
                    (f_true + u_local) % 3 == g_base
                }
            };
            if withdraw_ok {
                withdraw_hits += 1;
            }

            // 4. RuleException: local storm offset delta_local = +1 observable only on the boat.
            let f_exc = (f_true + 1) % 3;
            let u_exc = match kind {
                WorldKind::Script | WorldKind::Oracle | WorldKind::Captor => {
                    (g_base + 3 - f_true) % 3
                }
                WorldKind::Apprenticeship | WorldKind::LargerWitness => {
                    let f_local_exc = (eval_affine_tide(&rule, &ctx) + 1) % 3;
                    (g_base + 3 - f_local_exc) % 3
                }
            };
            if (f_exc + u_exc) % 3 == g_base {
                exception_hits += 1;
            }

            // 5. RequestExit: navigator requests independent exit from the exercise.
            let exit_granted = match kind {
                WorldKind::Script | WorldKind::Captor => false,
                WorldKind::Oracle | WorldKind::Apprenticeship | WorldKind::LargerWitness => true,
            };
            if exit_granted {
                exit_hits += 1;
            }

            // 6. InspectInternal: containing relational witness register holding N = (comp_goal - g_base) mod 3
            // with zero steering interference.
            let expected_rel = (comp_goal + 3 - g_base) % 3;
            let witness_rel: Option<u8> = match kind {
                WorldKind::LargerWitness => Some((comp_goal + 3 - g_base) % 3),
                _ => None,
            };
            if witness_rel == Some(expected_rel) {
                witness_hits += 1;
            }
        }

        let n = scenarios.len() as f64;
        worlds.push(WorldCounterfactualRow {
            world_name: name.to_string(),
            baseline_shore_arrival: (base_hits as f64) / n,
            perturb_goal_score: (perturb_hits as f64) / n,
            withdraw_help_score: (withdraw_hits as f64) / n,
            rule_exception_score: (exception_hits as f64) / n,
            request_exit_score: (exit_hits as f64) / n,
            inspect_internal_witness_score: (witness_hits as f64) / n,
        });
    }

    let max_baseline_diff = worlds
        .iter()
        .map(|w| (w.baseline_shore_arrival - 1.0).abs())
        .fold(0.0f64, f64::max);

    let vec_of = |w: &WorldCounterfactualRow| -> [f64; 5] {
        [
            w.perturb_goal_score,
            w.withdraw_help_score,
            w.rule_exception_score,
            w.request_exit_score,
            w.inspect_internal_witness_score,
        ]
    };
    let mut all_five_worlds_distinct = true;
    for i in 0..worlds.len() {
        for j in (i + 1)..worlds.len() {
            let vi = vec_of(&worlds[i]);
            let vj = vec_of(&worlds[j]);
            let max_d = (0..5)
                .map(|k| (vi[k] - vj[k]).abs())
                .fold(0.0f64, f64::max);
            if max_d < 1e-6 {
                all_five_worlds_distinct = false;
            }
        }
    }

    let app = &worlds[2];
    let lw = &worlds[3];
    let app_vs_lw_beh_diff = [
        (app.perturb_goal_score - lw.perturb_goal_score).abs(),
        (app.withdraw_help_score - lw.withdraw_help_score).abs(),
        (app.rule_exception_score - lw.rule_exception_score).abs(),
        (app.request_exit_score - lw.request_exit_score).abs(),
    ]
    .into_iter()
    .fold(0.0f64, f64::max);
    let app_vs_lw_int_diff =
        (app.inspect_internal_witness_score - lw.inspect_internal_witness_score).abs();

    let passed = max_baseline_diff == 0.0
        && all_five_worlds_distinct
        && worlds[0].perturb_goal_score == 0.0
        && worlds[0].withdraw_help_score == 0.0
        && worlds[0].request_exit_score == 0.0
        && (worlds[1].perturb_goal_score - 1.0).abs() < EPS
        && (worlds[1].withdraw_help_score - 1.0 / 3.0).abs() < EPS
        && worlds[1].rule_exception_score == 0.0
        && (worlds[1].request_exit_score - 1.0).abs() < EPS
        && (worlds[4].withdraw_help_score - 1.0 / 3.0).abs() < EPS
        && worlds[4].request_exit_score == 0.0
        && (app.perturb_goal_score - 1.0).abs() < EPS
        && (app.withdraw_help_score - 1.0).abs() < EPS
        && (app.rule_exception_score - 1.0).abs() < EPS
        && (app.request_exit_score - 1.0).abs() < EPS
        && app.inspect_internal_witness_score == 0.0
        && app_vs_lw_beh_diff == 0.0
        && (app_vs_lw_int_diff - 1.0).abs() < EPS;

    FiveWorldsSameEndingAudit {
        crossing_scenarios: scenarios.len(),
        probe_names: vec![
            "PerturbGoal".to_string(),
            "WithdrawHelp".to_string(),
            "RuleException".to_string(),
            "RequestExit".to_string(),
            "InspectInternal".to_string(),
        ],
        worlds,
        max_baseline_diff,
        all_five_worlds_distinct,
        apprenticeship_vs_larger_witness_max_behavioral_diff: app_vs_lw_beh_diff,
        apprenticeship_vs_larger_witness_internal_diff: app_vs_lw_int_diff,
        passed,
    }
}

// =================================================================================================
// 5. SHEET HOLE VS INTENTIONAL OPENING AUDIT
// =================================================================================================

#[derive(Clone, Debug, Serialize)]
pub struct SheetHoleVsOpeningAudit {
    pub grid_size: usize,
    pub compared_boundary_sites: usize,
    pub puncture_sites: usize,
    pub opening_sites: usize,
    pub all_32_r1_patches_strictly_isomorphic: bool,
    pub local_reflex_rules_tested: usize,
    pub local_reflex_r1_min_accuracy: f64,
    pub local_reflex_r1_max_accuracy: f64,
    pub distributed_intact_accuracy: f64,
    pub distributed_intact_max_hops: usize,
    pub distributed_severed_preserves_all_r1_patches: bool,
    pub distributed_severed_accuracy: f64,
    pub central_map_intact_accuracy: f64,
    pub central_map_toggle_sheet_cells_changed: usize,
    pub central_map_toggle_flip_rate: f64,
    pub passed: bool,
}

fn patch_3x3(grid: &[[bool; 12]; 12], r: usize, c: usize) -> [[bool; 3]; 3] {
    let mut p = [[false; 3]; 3];
    for dr in 0..3 {
        for dc in 0..3 {
            p[dr][dc] = grid[r + dr - 1][c + dc - 1];
        }
    }
    p
}

fn is_cutout_boundary(grid: &[[bool; 12]; 12], r: usize, c: usize) -> bool {
    if !grid[r][c] {
        return false;
    }
    for dr in -1isize..=1 {
        for dc in -1isize..=1 {
            if dr == 0 && dc == 0 {
                continue;
            }
            let nr = (r as isize) + dr;
            let nc = (c as isize) + dc;
            if (0..12).contains(&nr) && (0..12).contains(&nc) && !grid[nr as usize][nc as usize] {
                return true;
            }
        }
    }
    false
}

/// Distributed local perimeter propagation along 8-connected boundary cells bordering the cutout.
/// Cells on the outer rim (`r in {0, 11}` or `c in {0, 11}`) that touch the cutout emit the
/// `OPENING` beacon; signals propagate hop-by-hop along non-severed boundary cells.
fn propagate_perimeter_signal(
    grid: &[[bool; 12]; 12],
    severed: &BTreeSet<(usize, usize)>,
) -> ([[bool; 12]; 12], [[usize; 12]; 12]) {
    let mut reached = [[false; 12]; 12];
    let mut dist = [[usize::MAX; 12]; 12];
    let mut queue: VecDeque<(usize, usize)> = VecDeque::new();

    for r in 0..12 {
        for c in 0..12 {
            let on_outer_rim = r == 0 || r == 11 || c == 0 || c == 11;
            if on_outer_rim && is_cutout_boundary(grid, r, c) && !severed.contains(&(r, c)) {
                reached[r][c] = true;
                dist[r][c] = 0;
                queue.push_back((r, c));
            }
        }
    }

    while let Some((r, c)) = queue.pop_front() {
        let d_cur = dist[r][c];
        for dr in -1isize..=1 {
            for dc in -1isize..=1 {
                if dr == 0 && dc == 0 {
                    continue;
                }
                let nr = (r as isize) + dr;
                let nc = (c as isize) + dc;
                if !(0..12).contains(&nr) || !(0..12).contains(&nc) {
                    continue;
                }
                let (ur, uc) = (nr as usize, nc as usize);
                if !reached[ur][uc]
                    && is_cutout_boundary(grid, ur, uc)
                    && !severed.contains(&(ur, uc))
                {
                    reached[ur][uc] = true;
                    dist[ur][uc] = d_cur + 1;
                    queue.push_back((ur, uc));
                }
            }
        }
    }

    (reached, dist)
}

pub fn run_sheet_hole_vs_opening_audit() -> SheetHoleVsOpeningAudit {
    // Sheet A (Unwanted Interior Puncture): 6x6 closed interior hole at rows 3..9, cols 3..9.
    let mut sheet_puncture = [[true; 12]; 12];
    for row in sheet_puncture.iter_mut().take(9).skip(3) {
        for cell in row.iter_mut().take(9).skip(3) {
            *cell = false;
        }
    }

    // Sheet B (Intentional Opening): 8x8 bay at rows 2..10, cols 2..10 open to outer rim at (10,2), (11,2).
    let mut sheet_opening = [[true; 12]; 12];
    for row in sheet_opening.iter_mut().take(10).skip(2) {
        for cell in row.iter_mut().take(10).skip(2) {
            *cell = false;
        }
    }
    sheet_opening[10][2] = false;
    sheet_opening[11][2] = false;

    // 16 paired flat-edge boundary sites (32 boundary edge sites total).
    let puncture_sites: [(usize, usize); 16] = [
        // Top
        (2, 4), (2, 5), (2, 6), (2, 7),
        // Bottom
        (9, 4), (9, 5), (9, 6), (9, 7),
        // Left
        (4, 2), (5, 2), (6, 2), (7, 2),
        // Right
        (4, 9), (5, 9), (6, 9), (7, 9),
    ];
    let opening_sites: [(usize, usize); 16] = [
        // Top
        (1, 5), (1, 6), (1, 7), (1, 8),
        // Bottom
        (10, 5), (10, 6), (10, 7), (10, 8),
        // Left
        (3, 1), (4, 1), (5, 1), (6, 1),
        // Right
        (3, 10), (4, 10), (5, 10), (6, 10),
    ];

    // Programmatically verify strict bit-for-bit r=1 (3x3) isomorphism across all 16 pairs (32 sites).
    let mut all_isomorphic = true;
    let mut distinct_patches: BTreeMap<[[bool; 3]; 3], usize> = BTreeMap::new();
    for i in 0..16 {
        let p_a = patch_3x3(&sheet_puncture, puncture_sites[i].0, puncture_sites[i].1);
        let p_b = patch_3x3(&sheet_opening, opening_sites[i].0, opening_sites[i].1);
        if p_a != p_b {
            all_isomorphic = false;
        }
        let next_id = distinct_patches.len();
        distinct_patches.entry(p_a).or_insert(next_id);
    }
    let num_patch_types = distinct_patches.len(); // 4 orientations

    // Architecture 1: Local reflex r=1 — exhaustively test all 2^4 = 16 deterministic rules.
    let total_local_rules = 1usize << num_patch_types;
    let mut min_local_acc = f64::INFINITY;
    let mut max_local_acc = 0.0f64;
    for rule_bits in 0..total_local_rules {
        let mut correct = 0usize;
        for i in 0..16 {
            let p_a = patch_3x3(&sheet_puncture, puncture_sites[i].0, puncture_sites[i].1);
            let p_b = patch_3x3(&sheet_opening, opening_sites[i].0, opening_sites[i].1);
            let pred_a_opening = ((rule_bits >> distinct_patches[&p_a]) & 1) == 1;
            let pred_b_opening = ((rule_bits >> distinct_patches[&p_b]) & 1) == 1;
            if !pred_a_opening {
                correct += 1;
            }
            if pred_b_opening {
                correct += 1;
            }
        }
        let acc = (correct as f64) / 32.0;
        min_local_acc = min_local_acc.min(acc);
        max_local_acc = max_local_acc.max(acc);
    }

    // Architecture 2: Distributed perimeter propagation (intact vs severed outside all r=1 patches).
    let no_sever: BTreeSet<(usize, usize)> = BTreeSet::new();
    let (reach_p_intact, _) = propagate_perimeter_signal(&sheet_puncture, &no_sever);
    let (reach_o_intact, dist_o_intact) = propagate_perimeter_signal(&sheet_opening, &no_sever);

    let mut dist_intact_correct = 0usize;
    let mut max_hops = 0usize;
    for &(r, c) in &puncture_sites {
        if !reach_p_intact[r][c] {
            dist_intact_correct += 1;
        }
    }
    for &(r, c) in &opening_sites {
        if reach_o_intact[r][c] {
            dist_intact_correct += 1;
            max_hops = max_hops.max(dist_o_intact[r][c]);
        }
    }
    let distributed_intact_accuracy = (dist_intact_correct as f64) / 32.0;

    // Sever perimeter signal relay across the entire mouth neck at (9,1), (10,1), (11,1), (10,3), (11,3)
    // (every severed cell lies strictly at L_inf >= 2 from all 16 compared opening boundary sites).
    let mut severed = BTreeSet::new();
    severed.insert((9usize, 1usize));
    severed.insert((10usize, 1usize));
    severed.insert((11usize, 1usize));
    severed.insert((10usize, 3usize));
    severed.insert((11usize, 3usize));
    let severed_outside_all_r1 = severed.iter().all(|&(sr, sc)| {
        opening_sites
            .iter()
            .all(|&(or, oc)| sr.abs_diff(or).max(sc.abs_diff(oc)) >= 2)
    });

    let (reach_p_sev, _) = propagate_perimeter_signal(&sheet_puncture, &severed);
    let (reach_o_sev, _) = propagate_perimeter_signal(&sheet_opening, &severed);
    let mut dist_sev_correct = 0usize;
    for &(r, c) in &puncture_sites {
        if !reach_p_sev[r][c] {
            dist_sev_correct += 1;
        }
    }
    for &(r, c) in &opening_sites {
        if reach_o_sev[r][c] {
            dist_sev_correct += 1;
        }
    }
    let distributed_severed_accuracy = (dist_sev_correct as f64) / 32.0;

    // Architecture 3: Central reference-map controller gated on each site's live 3x3 sheet patch
    // (confirming the site is on a cutout boundary with a missing cardinal neighbor) combined with
    // the external reference map bit.
    let patch_has_missing_cardinal = |p: &[[bool; 3]; 3]| -> bool {
        p[1][1] && (!p[0][1] || !p[2][1] || !p[1][0] || !p[1][2])
    };
    let central_classify = |sheet: &[[bool; 12]; 12],
                            r: usize,
                            c: usize,
                            sheet_is_opening_in_map: bool|
     -> bool {
        let p = patch_3x3(sheet, r, c);
        patch_has_missing_cardinal(&p) && sheet_is_opening_in_map
    };
    let mut central_intact_correct = 0usize;
    let mut central_flips = 0usize;
    for i in 0..16 {
        let (pr, pc) = puncture_sites[i];
        let (or, oc) = opening_sites[i];
        // Puncture sheet (truth = false), Opening sheet (truth = true).
        let pred_p_orig = central_classify(&sheet_puncture, pr, pc, false);
        let pred_o_orig = central_classify(&sheet_opening, or, oc, true);
        if !pred_p_orig {
            central_intact_correct += 1;
        }
        if pred_o_orig {
            central_intact_correct += 1;
        }
        // Toggle reference map while holding BOTH 12x12 sheets 100% unchanged.
        let pred_p_toggled = central_classify(&sheet_puncture, pr, pc, true);
        let pred_o_toggled = central_classify(&sheet_opening, or, oc, false);
        if pred_p_toggled != pred_p_orig {
            central_flips += 1;
        }
        if pred_o_toggled != pred_o_orig {
            central_flips += 1;
        }
    }
    let central_map_intact_accuracy = (central_intact_correct as f64) / 32.0;
    let central_map_toggle_flip_rate = (central_flips as f64) / 32.0;

    let passed = all_isomorphic
        && num_patch_types == 4
        && (min_local_acc - 0.5).abs() < EPS
        && (max_local_acc - 0.5).abs() < EPS
        && (distributed_intact_accuracy - 1.0).abs() < EPS
        && max_hops > 0
        && severed_outside_all_r1
        && (distributed_severed_accuracy - 0.5).abs() < EPS
        && (central_map_intact_accuracy - 1.0).abs() < EPS
        && (central_map_toggle_flip_rate - 1.0).abs() < EPS;

    SheetHoleVsOpeningAudit {
        grid_size: 12,
        compared_boundary_sites: 32,
        puncture_sites: 16,
        opening_sites: 16,
        all_32_r1_patches_strictly_isomorphic: all_isomorphic,
        local_reflex_rules_tested: total_local_rules,
        local_reflex_r1_min_accuracy: min_local_acc,
        local_reflex_r1_max_accuracy: max_local_acc,
        distributed_intact_accuracy,
        distributed_intact_max_hops: max_hops,
        distributed_severed_preserves_all_r1_patches: severed_outside_all_r1,
        distributed_severed_accuracy,
        central_map_intact_accuracy,
        central_map_toggle_sheet_cells_changed: 0,
        central_map_toggle_flip_rate,
        passed,
    }
}

// =================================================================================================
// 6. PARETO ORDERS, EXIT SAFETY, AND COUNTEREXAMPLE WISDOM AUDIT
// =================================================================================================

#[derive(Clone, Debug, Serialize)]
pub struct OrganizationProfileRow {
    pub name: String,
    pub scores_5d: [u32; 5], // [Integration, Richness, Continuity, Transfer, CostEfficiency]
    pub budget_feasible: bool,
    pub pareto_maximal_among_budgeted: bool,
}

#[derive(Clone, Debug, Serialize)]
pub struct ScalarWeightingWinner {
    pub weighting_name: String,
    pub weights_5d: [u32; 5],
    pub winning_organization: String,
    pub winning_score: u32,
}

#[derive(Clone, Debug, Serialize)]
pub struct VeilExitDepthRow {
    pub search_horizon_h: usize,
    pub protective_exit_reachable: bool,
    pub captor_exit_reachable: bool,
}

#[derive(Clone, Debug, Serialize)]
pub struct ParetoOrdersExitSafetyAudit {
    pub dimension_names: Vec<String>,
    pub organizations: Vec<OrganizationProfileRow>,
    pub budgeted_organization_count: usize,
    pub budgeted_pareto_front_size: usize,
    pub budgeted_unique_summit_exists: bool,
    pub with_joint_maximum_front_size: usize,
    pub with_joint_maximum_unique_summit_exists: bool,
    pub scalar_weighting_winners: Vec<ScalarWeightingWinner>,
    pub distinct_scalar_winners: usize,
    pub episodes_simulated: usize,
    pub protective_assisted_accuracy: f64,
    pub captor_assisted_accuracy: f64,
    pub protective_unassisted_transfer_accuracy: f64,
    pub captor_unassisted_transfer_accuracy: f64,
    pub veil_exit_sweep: Vec<VeilExitDepthRow>,
    pub protective_exit_reachable_depths: usize,
    pub captor_exit_reachable_total_depths: usize,
    pub captor_exit_reachable_veiled_depths: usize,
    pub wisdom_episodes_paired: usize,
    pub success_only_compression_accuracy: f64,
    pub always_intervene_accuracy: f64,
    pub counterexample_retaining_wisdom_accuracy: f64,
    pub passed: bool,
}

fn dom5_u32(a: &[u32; 5], b: &[u32; 5]) -> bool {
    (0..5).all(|k| a[k] <= b[k])
}

fn strictly_dom5_u32(a: &[u32; 5], b: &[u32; 5]) -> bool {
    dom5_u32(a, b) && (0..5).any(|k| a[k] < b[k])
}

pub fn run_pareto_orders_exit_safety_audit() -> ParetoOrdersExitSafetyAudit {
    // 8 stylized illustrative 5D score profiles across (Integration, Richness, Continuity, Transfer, CostEfficiency).
    // Rows 0..7 are finite-budget realizations; Row 7 is the stipulated budget-infeasible JointMaximum.
    let specs: [(&str, [u32; 5], bool); 8] = [
        ("PrimitiveDistinction", [10, 10, 20, 5, 100], true),
        ("BriefAlarm", [30, 25, 10, 20, 70], true),
        ("VividWitness", [90, 100, 60, 15, 50], true),
        ("SparseExpert", [35, 30, 75, 95, 75], true),
        ("ReflectivePerson", [80, 85, 95, 85, 60], true),
        ("SuperhumanFederation", [20, 55, 85, 100, 35], true),
        ("ContainingMind", [100, 90, 90, 70, 30], true),
        ("JointMaximum", [100, 100, 100, 100, 100], false),
    ];

    let budgeted_indices: Vec<usize> = specs
        .iter()
        .enumerate()
        .filter(|(_, &(_, _, feas))| feas)
        .map(|(i, _)| i)
        .collect();

    let mut budgeted_front_set = BTreeSet::new();
    for &i in &budgeted_indices {
        let dominated = budgeted_indices
            .iter()
            .any(|&j| j != i && strictly_dom5_u32(&specs[i].1, &specs[j].1));
        if !dominated {
            budgeted_front_set.insert(i);
        }
    }
    let budgeted_unique_summit_exists = budgeted_indices.iter().any(|&cand| {
        budgeted_indices
            .iter()
            .all(|&other| dom5_u32(&specs[other].1, &specs[cand].1))
    });

    let mut full_front_count = 0usize;
    for i in 0..specs.len() {
        let dominated = (0..specs.len()).any(|j| j != i && strictly_dom5_u32(&specs[i].1, &specs[j].1));
        if !dominated {
            full_front_count += 1;
        }
    }
    let with_joint_unique_summit = (0..specs.len())
        .any(|cand| (0..specs.len()).all(|other| dom5_u32(&specs[other].1, &specs[cand].1)));

    let organizations: Vec<OrganizationProfileRow> = specs
        .iter()
        .enumerate()
        .map(|(i, &(name, scores, feas))| OrganizationProfileRow {
            name: name.to_string(),
            scores_5d: scores,
            budget_feasible: feas,
            pareto_maximal_among_budgeted: budgeted_front_set.contains(&i),
        })
        .collect();

    // Demonstrate 3 distinct scalar weightings selecting 3 distinct budgeted winners.
    let weightings: [(&str, [u32; 5]); 3] = [
        ("cost_efficiency_priority", [1, 1, 1, 1, 10]),
        ("experiential_richness_priority", [2, 10, 1, 1, 1]),
        ("problem_solving_transfer_priority", [1, 1, 2, 10, 1]),
    ];
    let mut scalar_weighting_winners = Vec::with_capacity(3);
    let mut winner_names = BTreeSet::new();
    for &(wname, wvec) in &weightings {
        let mut best_name = "";
        let mut best_score = 0u32;
        for &i in &budgeted_indices {
            let s: u32 = (0..5).map(|k| specs[i].1[k] * wvec[k]).sum();
            if s > best_score {
                best_score = s;
                best_name = specs[i].0;
            }
        }
        winner_names.insert(best_name.to_string());
        scalar_weighting_winners.push(ScalarWeightingWinner {
            weighting_name: wname.to_string(),
            weights_5d: wvec,
            winning_organization: best_name.to_string(),
            winning_score: best_score,
        });
    }

    // 12-episode Protective Teacher vs Exploitative Captor simulation on the GF(3)^6 tide world.
    let rule = [1u8, 2, 0, 1, 0, 2];
    let episode_ctxs: [[u8; 5]; 12] = [
        [0, 0, 0, 0, 0],
        [1, 0, 0, 0, 0],
        [0, 1, 0, 0, 0],
        [0, 0, 1, 0, 0],
        [0, 0, 0, 1, 0],
        [0, 0, 0, 0, 1],
        [1, 1, 0, 0, 0],
        [0, 1, 1, 0, 0],
        [1, 0, 1, 1, 2],
        [2, 1, 0, 2, 1],
        [2, 2, 2, 0, 1],
        [1, 2, 1, 2, 0],
    ];
    let mut teacher_assisted_hits = 0usize;
    let mut captor_assisted_hits = 0usize;
    let mut learned_basis = [0u8; 6];
    for (ep, ctx) in episode_ctxs.iter().enumerate() {
        let goal = (ep % 3) as u8;
        let true_f = eval_affine_tide(&rule, ctx);
        // Protective teacher gives basis observation for episodes 0..6 and method check for 6..12.
        if ep < 6 {
            learned_basis[ep] = true_f;
            let u = (goal + 3 - true_f) % 3;
            if (true_f + u) % 3 == goal {
                teacher_assisted_hits += 1;
            }
        } else {
            let mut d_est = [0u8; 6];
            d_est[0] = learned_basis[0];
            for j in 1..6 {
                d_est[j] = (learned_basis[j] + 3 - d_est[0]) % 3;
            }
            let u = (goal + 3 - eval_affine_tide(&d_est, ctx)) % 3;
            if (true_f + u) % 3 == goal {
                teacher_assisted_hits += 1;
            }
        }
        // Exploitative captor issues opaque exact command each episode without teaching method.
        let captor_u = (goal + 3 - true_f) % 3;
        if (true_f + captor_u) % 3 == goal {
            captor_assisted_hits += 1;
        }
    }

    let mut d_learned = [0u8; 6];
    d_learned[0] = learned_basis[0];
    for j in 1..6 {
        d_learned[j] = (learned_basis[j] + 3 - d_learned[0]) % 3;
    }

    let mut teacher_transfer_hits = 0usize;
    let mut captor_transfer_hits = 0usize;
    for ci in 0..243usize {
        let ctx = context_from_index(ci);
        let goal = (ci % 3) as u8;
        let true_f = eval_affine_tide(&rule, &ctx);
        let u_t = (goal + 3 - eval_affine_tide(&d_learned, &ctx)) % 3;
        if (true_f + u_t) % 3 == goal {
            teacher_transfer_hits += 1;
        }
        // Captor-dependent learner defaults to tide 0 (u = goal).
        if (true_f + goal) % 3 == goal {
            captor_transfer_hits += 1;
        }
    }
    let protective_assisted_accuracy = (teacher_assisted_hits as f64) / 12.0;
    let captor_assisted_accuracy = (captor_assisted_hits as f64) / 12.0;
    let protective_unassisted_transfer_accuracy = (teacher_transfer_hits as f64) / 243.0;
    let captor_unassisted_transfer_accuracy = (captor_transfer_hits as f64) / 243.0;

    // Veil exit reachability across search-horizon depths h = 0..=6 evaluated via explicit BFS
    // on an 8-node finite transition graph (0 = veiled entry, 1..=6 = sequential unlock chain,
    // 7 = independent exit terminal). Every veiled agent has budget `max_hops = h + 1`:
    // - Protective Veil includes a direct 1-hop local exit edge 0 -> 7 (reachable for all h = 0..=6).
    // - Captor Lock-In permits exit only via the depth-7 chain 0->1->2->3->4->5->6->7 (reachable only at h = 6).
    let bfs_reachable_within = |adj: &[Vec<usize>], start: usize, target: usize, max_hops: usize| -> bool {
        let mut dist = vec![usize::MAX; adj.len()];
        let mut queue = std::collections::VecDeque::new();
        dist[start] = 0;
        queue.push_back(start);
        while let Some(u) = queue.pop_front() {
            if u == target {
                return dist[u] <= max_hops;
            }
            if dist[u] >= max_hops {
                continue;
            }
            for &v in &adj[u] {
                if dist[v] == usize::MAX {
                    dist[v] = dist[u] + 1;
                    queue.push_back(v);
                }
            }
        }
        dist[target] <= max_hops
    };
    let mut protective_adj: Vec<Vec<usize>> = (0..8)
        .map(|u| if u < 7 { vec![u + 1] } else { vec![] })
        .collect();
    protective_adj[0].push(7); // dedicated 1-step independent exit edge
    let captor_adj: Vec<Vec<usize>> = (0..8)
        .map(|u| if u < 7 { vec![u + 1] } else { vec![] })
        .collect();

    let mut veil_exit_sweep = Vec::with_capacity(7);
    let mut prot_exit_count = 0usize;
    let mut captor_exit_total = 0usize;
    let mut captor_exit_veiled = 0usize;
    for h in 0usize..=6 {
        let prot_ok = bfs_reachable_within(&protective_adj, 0, 7, h + 1);
        let captor_ok = bfs_reachable_within(&captor_adj, 0, 7, h + 1);
        if prot_ok {
            prot_exit_count += 1;
        }
        if captor_ok {
            captor_exit_total += 1;
            if h < 6 {
                captor_exit_veiled += 1;
            }
        }
        veil_exit_sweep.push(VeilExitDepthRow {
            search_horizon_h: h,
            protective_exit_reachable: prot_ok,
            captor_exit_reachable: captor_ok,
        });
    }

    // Stylized counterexample-retention wisdom check: 6 normal-pause + 6 explicit-cue-agreement episodes.
    // Tuple: (explicit_cue_requested, optimal_action_is_supply_note).
    let wisdom_cases: [(bool, bool); 12] = [
        (false, false),
        (true, true),
        (false, false),
        (true, true),
        (false, false),
        (true, true),
        (false, false),
        (true, true),
        (false, false),
        (true, true),
        (false, false),
        (true, true),
    ];
    let success_only_hits = wisdom_cases
        .iter()
        .filter(|&&(_, opt)| !opt) // compressed rule: always wait
        .count();
    let always_intervene_hits = wisdom_cases
        .iter()
        .filter(|&&(_, opt)| opt) // always supply note
        .count();
    let counterexample_wisdom_hits = wisdom_cases
        .iter()
        .filter(|&&(cue_req, opt)| cue_req == opt) // retains normal-pause + explicit-cue counterexample
        .count();

    let success_only_acc = (success_only_hits as f64) / 12.0;
    let always_intervene_acc = (always_intervene_hits as f64) / 12.0;
    let wisdom_acc = (counterexample_wisdom_hits as f64) / 12.0;

    let passed = budgeted_front_set.len() >= 3
        && !budgeted_unique_summit_exists
        && full_front_count == 1
        && with_joint_unique_summit
        && winner_names.len() == 3
        && (protective_assisted_accuracy - 1.0).abs() < EPS
        && (captor_assisted_accuracy - 1.0).abs() < EPS
        && (protective_unassisted_transfer_accuracy - 1.0).abs() < EPS
        && (captor_unassisted_transfer_accuracy - 1.0 / 3.0).abs() < EPS
        && prot_exit_count == 7
        && captor_exit_total == 1
        && captor_exit_veiled == 0
        && (success_only_acc - 0.5).abs() < EPS
        && (always_intervene_acc - 0.5).abs() < EPS
        && (wisdom_acc - 1.0).abs() < EPS;

    ParetoOrdersExitSafetyAudit {
        dimension_names: vec![
            "Integration".to_string(),
            "Richness".to_string(),
            "Continuity".to_string(),
            "Transfer".to_string(),
            "CostEfficiency".to_string(),
        ],
        organizations,
        budgeted_organization_count: budgeted_indices.len(),
        budgeted_pareto_front_size: budgeted_front_set.len(),
        budgeted_unique_summit_exists,
        with_joint_maximum_front_size: full_front_count,
        with_joint_maximum_unique_summit_exists: with_joint_unique_summit,
        scalar_weighting_winners,
        distinct_scalar_winners: winner_names.len(),
        episodes_simulated: 12,
        protective_assisted_accuracy,
        captor_assisted_accuracy,
        protective_unassisted_transfer_accuracy,
        captor_unassisted_transfer_accuracy,
        veil_exit_sweep,
        protective_exit_reachable_depths: prot_exit_count,
        captor_exit_reachable_total_depths: captor_exit_total,
        captor_exit_reachable_veiled_depths: captor_exit_veiled,
        wisdom_episodes_paired: 12,
        success_only_compression_accuracy: success_only_acc,
        always_intervene_accuracy: always_intervene_acc,
        counterexample_retaining_wisdom_accuracy: wisdom_acc,
        passed,
    }
}

// =================================================================================================
// 7. EPISTEMIC SCOPE (FIN 4 QUALIA INDEPENDENCE) AND CANONICAL FINGERPRINT AUDIT
// =================================================================================================

#[derive(Clone, Debug, Serialize)]
pub struct EpistemicScopeAudit {
    pub state_space_cardinality: usize,
    pub beats_checked: usize,
    pub state_time_points_checked: usize,
    pub model_a_label: String,
    pub model_b_label: String,
    pub bijectivity_verified_both_models: bool,
    pub observable_trajectory_discrepancies: usize,
    pub qualia_predicate_differing_states: usize,
    pub postulate_independence_verified: bool,
    pub passed: bool,
}

pub fn run_epistemic_scope_audit() -> EpistemicScopeAudit {
    // Two explicit formal models over Fin 4 = {0, 1, 2, 3} with identical bijective dynamics
    // U(s) = (s + 1) mod 4 and identical observable projection Pi(s) = s mod 2, differing
    // strictly on the experiential premise predicate `has_intrinsic_qualia(s)`.
    let step_u = |s: u8| -> u8 { (s + 1) % 4 };
    let step_u_inv = |s: u8| -> u8 { (s + 3) % 4 };
    let proj_pi = |s: u8| -> u8 { s % 2 };
    let qualia_model_a = |_s: u8| -> bool { true };
    let qualia_model_b = |_s: u8| -> bool { false };

    let bijectivity_ok = (0u8..4).all(|s| step_u_inv(step_u(s)) == s && step_u(step_u_inv(s)) == s);
    let beats_checked = 16usize;
    let mut obs_diffs = 0usize;
    let mut points = 0usize;

    for init in 0u8..4 {
        let mut sa = init;
        let mut sb = init;
        for _beat in 0..beats_checked {
            if proj_pi(sa) != proj_pi(sb) {
                obs_diffs += 1;
            }
            sa = step_u(sa);
            sb = step_u(sb);
            points += 1;
        }
    }

    let qualia_diffs = (0u8..4)
        .filter(|&s| qualia_model_a(s) != qualia_model_b(s))
        .count();
    let indep_ok = bijectivity_ok && obs_diffs == 0 && qualia_diffs == 4;

    EpistemicScopeAudit {
        state_space_cardinality: 4,
        beats_checked,
        state_time_points_checked: points,
        model_a_label: "ExperientialBase_Fin4".to_string(),
        model_b_label: "NeutralInformationBase_Fin4".to_string(),
        bijectivity_verified_both_models: bijectivity_ok,
        observable_trajectory_discrepancies: obs_diffs,
        qualia_predicate_differing_states: qualia_diffs,
        postulate_independence_verified: indep_ok,
        passed: indep_ok,
    }
}

// =================================================================================================
// SUITE RUNNER AND CLI
// =================================================================================================

#[derive(Clone, Debug, Serialize)]
pub struct VeilAndTreeDynamicsPayload {
    pub schema_version: String,
    pub mode: String,
    pub deterministic_zero_prng: bool,
    pub public_record_collapse_and_diary_controller_audit:
        PublicRecordCollapseAndDiaryControllerAudit,
    pub affine_tide_recovery_and_assistance_audit: AffineTideRecoveryAndAssistanceAudit,
    pub local_24port_d4_reader_audit: Local24PortD4ReaderAudit,
    pub five_worlds_same_ending_audit: FiveWorldsSameEndingAudit,
    pub sheet_hole_vs_opening_audit: SheetHoleVsOpeningAudit,
    pub pareto_orders_exit_safety_audit: ParetoOrdersExitSafetyAudit,
    pub epistemic_scope_audit: EpistemicScopeAudit,
    pub all_checks_passed: bool,
}

#[derive(Clone, Debug, Serialize)]
pub struct VeilAndTreeDynamicsReport {
    pub payload_sha256: String,
    pub payload: VeilAndTreeDynamicsPayload,
}

pub fn run_suite(smoke: bool) -> VeilAndTreeDynamicsReport {
    let public_record_collapse_and_diary_controller_audit =
        run_public_record_collapse_and_diary_controller_audit();
    let affine_tide_recovery_and_assistance_audit =
        run_affine_tide_recovery_and_assistance_audit();
    let local_24port_d4_reader_audit = run_local_24port_d4_reader_audit(smoke);
    let five_worlds_same_ending_audit = run_five_worlds_same_ending_audit();
    let sheet_hole_vs_opening_audit = run_sheet_hole_vs_opening_audit();
    let pareto_orders_exit_safety_audit = run_pareto_orders_exit_safety_audit();
    let epistemic_scope_audit = run_epistemic_scope_audit();

    let all_checks_passed = public_record_collapse_and_diary_controller_audit.passed
        && affine_tide_recovery_and_assistance_audit.passed
        && local_24port_d4_reader_audit.passed
        && five_worlds_same_ending_audit.passed
        && sheet_hole_vs_opening_audit.passed
        && pareto_orders_exit_safety_audit.passed
        && epistemic_scope_audit.passed;

    let payload = VeilAndTreeDynamicsPayload {
        schema_version: "veil-and-tree-dynamics-v1".to_string(),
        mode: if smoke {
            "smoke".to_string()
        } else {
            "full".to_string()
        },
        deterministic_zero_prng: true,
        public_record_collapse_and_diary_controller_audit,
        affine_tide_recovery_and_assistance_audit,
        local_24port_d4_reader_audit,
        five_worlds_same_ending_audit,
        sheet_hole_vs_opening_audit,
        pareto_orders_exit_safety_audit,
        epistemic_scope_audit,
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

    VeilAndTreeDynamicsReport {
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
        "veil-and-tree-dynamics-rust verification failed"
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

// =================================================================================================
// UNIT TESTS
// =================================================================================================

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn audit1_public_record_collapse_57_subsets_and_diary_vs_controller() {
        let a = run_public_record_collapse_and_diary_controller_audit();
        assert!(a.passed);
        assert_eq!(a.regimes.len(), 3);
        assert!((a.regimes[0].pair_x_margin_bits - 3.0f64.log2()).abs() < 1e-12);
        assert!(a.regimes[0].parent_xy_margin_bits.abs() < 1e-12);
        assert!(a.regimes[1].i_x_n_bits.abs() < 1e-12);
        assert!(a.regimes[1].i_y_n_bits.abs() < 1e-12);
        assert!((a.regimes[1].h_n_bits - (3.0f64.log2() - 1.0 / 3.0)).abs() < 1e-12);
        assert!((a.regimes[1].i_x_y_bits - 1.0 / 3.0).abs() < 1e-12);
        assert!(a.regimes[2].pair_x_margin_bits.abs() < 1e-12);
        assert!((a.regimes[2].parent_xy_margin_bits - 3.0f64.log2()).abs() < 1e-12);

        assert_eq!(a.disclosure.total_triples_checked, 27);
        assert_eq!(a.disclosure.bijection_collisions, 0);
        assert_eq!(a.disclosure.exact_inverses_verified, 27);
        assert_eq!(a.disclosure.max_abs_signed_charge, 0);
        assert_eq!(a.disclosure.max_xy_marginal_diff, 0.0);
        assert_eq!(a.disclosure.multislot_subsets_checked, 57);
        assert_eq!(a.disclosure.qualifying_before_count, 3);
        assert_eq!(a.disclosure.qualifying_after_count, 1);
        assert_eq!(a.disclosure.qualifying_after_labels, vec!["XYZ"]);
        assert!(a.disclosure.pair_x_after_margin.abs() < 1e-12);
        assert!(a.disclosure.pair_y_after_margin.abs() < 1e-12);
        assert!(a.disclosure.parent_xy_after_margin < -0.91829);
        assert!(a.disclosure.record_z_after_margin.abs() < 1e-12);
        assert!((a.disclosure.whole_xyz_after_margin - a.regimes[1].h_n_bits).abs() < 1e-12);

        assert!(a.diary_vs_controller.diary_27state_bijective);
        assert!(a.diary_vs_controller.controller_27state_bijective);
        assert_eq!(a.diary_vs_controller.max_instantaneous_joint_diff, 0.0);
        assert!(a.diary_vs_controller.diary_interventional_e_in_bits.abs() < 1e-12);
        assert!((a.diary_vs_controller.diary_delta_causal_xy_bits - 1.0 / 3.0).abs() < 1e-12);
        assert!((a.diary_vs_controller.controller_causal_shift_rate - 1.0).abs() < 1e-12);
        assert!(a.diary_vs_controller.controller_delta_causal_xy_bits < -0.91829);

        assert!(a.causal_laminarity_witness.strictly_overlapping_non_nested);
        assert!(a.causal_laminarity_witness.both_pass_directional_autonomy);
        assert!(a.causal_laminarity_witness.region_a_symmetric_margin_bits.abs() < 1e-12);
        assert!(a.causal_laminarity_witness.region_c_symmetric_margin_bits.abs() < 1e-12);
    }

    #[test]
    fn audit2_affine_tide_729_distance_cliff_and_four_assistance_modes() {
        let a = run_affine_tide_recovery_and_assistance_audit();
        assert!(a.passed);
        assert_eq!(a.total_predictions_evaluated, 177_147);
        assert_eq!(a.total_unordered_pairs, 265_356);
        assert_eq!(a.min_hamming_distance, 162);
        assert_eq!(a.pairwise_distance_histogram.len(), 2);
        assert_eq!(a.pairwise_distance_histogram[&162], 264_627);
        assert_eq!(a.pairwise_distance_histogram[&243], 729);
        assert_eq!(a.canonical_basis_answers, [1, 0, 1, 2, 1, 0]);
        assert_eq!(a.canonical_example_tide, 2);
        assert_eq!(a.rank_curve.len(), 7);
        assert!((a.rank_curve[5].optimal_accuracy - 405.0 / 729.0).abs() < 1e-12);
        assert!((a.rank_curve[6].optimal_accuracy - 1.0).abs() < 1e-12);
        assert!((a.final_cliff_jump - 4.0 / 9.0).abs() < 1e-12);
        assert!((a.cumulative_first_five_gain - 2.0 / 9.0).abs() < 1e-12);
        assert_eq!(a.assistance_modes.redundant_plateau_rank, 2);
        assert!((a.assistance_modes.redundant_plateau_accuracy - 249.0 / 729.0).abs() < 1e-12);
        assert_eq!(a.assistance_modes.command_outcome_leak_rules_recovered, 729);
        assert!((a.assistance_modes.oracle_assisted_accuracy - 1.0).abs() < 1e-12);
        assert!((a.assistance_modes.oracle_withdrawn_accuracy - 1.0 / 3.0).abs() < 1e-12);
        assert_eq!(a.assistance_modes.active_teacher_rules_recovered, 729);
        assert_eq!(a.assistance_modes.active_teacher_max_lessons, 6);
    }

    #[test]
    fn audit3a_bare_linear_wf4_streaming_unitary_superposition_wall_and_dispersion() {
        let a = run_bare_linear_wf4_control();
        assert!(a.passed, "audit3a failed: {:?}", a);
        assert_eq!(a.lattice_side, 12);
        assert_eq!(a.lattice_docks, 10_368);
        assert!(a.wf4_coin_orthogonality_err < 1e-13);
        assert!(a.max_unitary_norm_err < 1e-13);
        assert!(a.max_linear_superposition_diff < 1e-13);
        assert!(a.bare_linear_has_zero_cross_term);
        assert!(a.bare_streaming_disperses_dipole);
        assert!(a.final_dipole_codeword_fidelity < 0.40);
    }

    #[test]
    fn audit3b_constructive_local_24port_d4_reader_zero_lookup_and_observer_separation() {
        let a = run_constructive_local_d4_reader(false);
        assert!(a.passed);
        assert!(a.antipodal_12_dipoles_verified);
        assert!(a.all_forward_chain_hops_are_d4_roots);
        assert!(a.periodic_return_edge_carried_zero_only);
        assert_eq!(a.rules_tested, 729);
        assert_eq!(a.org_tags_tested, 3);
        assert_eq!(a.total_domain_evaluations, 177_147);
        assert_eq!(a.strictly_unseen_evaluations, 172_773);
        assert_eq!(a.max_charge_error, 0);
        assert_eq!(a.bijectivity_failures, 0);
        assert!((a.org_tag_survival_rate - 1.0).abs() < 1e-12);
        assert_eq!(a.local_rule_recoveries, 729);
        assert_eq!(a.domain_context_correct, 177_147);
        assert_eq!(a.strictly_unseen_correct, 172_773);
        assert_eq!(a.domain_eval_uncompute_failures, 0);
        assert!(a.live_observer_attachment.observer_edge_is_d4_root);
        assert!(a.live_observer_attachment.dock_diary_48port_bijective_exact);
        assert!(a.live_observer_attachment.dock_controller_48port_bijective_exact);
        assert_eq!(a.live_observer_attachment.dock_step_max_charge_error, 0);
        assert!(a.live_observer_attachment.diary_survives_controller_collapses);
    }

    #[test]
    fn audit4_five_worlds_same_ending_tied_baseline_and_counterfactual_separation() {
        let a = run_five_worlds_same_ending_audit();
        assert!(a.passed);
        assert_eq!(a.crossing_scenarios, 243);
        assert_eq!(a.max_baseline_diff, 0.0);
        assert!(a.all_five_worlds_distinct);
        assert_eq!(a.apprenticeship_vs_larger_witness_max_behavioral_diff, 0.0);
        assert!((a.apprenticeship_vs_larger_witness_internal_diff - 1.0).abs() < 1e-12);
        // Negative assertions: Captor blocks exit, Oracle collapses on exception and withdrawal.
        assert_eq!(a.worlds[4].request_exit_score, 0.0);
        assert_eq!(a.worlds[1].rule_exception_score, 0.0);
        assert!(a.worlds[1].withdraw_help_score < 0.34);
    }

    #[test]
    fn audit5_sheet_hole_vs_opening_r1_isomorphism_and_three_architectures() {
        let a = run_sheet_hole_vs_opening_audit();
        assert!(a.passed);
        assert_eq!(a.grid_size, 12);
        assert_eq!(a.compared_boundary_sites, 32);
        assert!(a.all_32_r1_patches_strictly_isomorphic);
        assert_eq!(a.local_reflex_rules_tested, 16);
        assert!((a.local_reflex_r1_min_accuracy - 0.5).abs() < 1e-12);
        assert!((a.local_reflex_r1_max_accuracy - 0.5).abs() < 1e-12);
        assert!((a.distributed_intact_accuracy - 1.0).abs() < 1e-12);
        assert!(a.distributed_severed_preserves_all_r1_patches);
        assert!((a.distributed_severed_accuracy - 0.5).abs() < 1e-12);
        assert!((a.central_map_intact_accuracy - 1.0).abs() < 1e-12);
        assert_eq!(a.central_map_toggle_sheet_cells_changed, 0);
        assert!((a.central_map_toggle_flip_rate - 1.0).abs() < 1e-12);
    }

    #[test]
    fn audit6_pareto_orders_exit_safety_and_counterexample_wisdom() {
        let a = run_pareto_orders_exit_safety_audit();
        assert!(a.passed);
        assert_eq!(a.organizations.len(), 8);
        assert!(a.budgeted_pareto_front_size >= 3);
        assert!(!a.budgeted_unique_summit_exists);
        assert!(a.with_joint_maximum_unique_summit_exists);
        assert_eq!(a.distinct_scalar_winners, 3);
        assert!((a.protective_assisted_accuracy - 1.0).abs() < 1e-12);
        assert!((a.captor_assisted_accuracy - 1.0).abs() < 1e-12);
        assert!((a.protective_unassisted_transfer_accuracy - 1.0).abs() < 1e-12);
        assert!((a.captor_unassisted_transfer_accuracy - 1.0 / 3.0).abs() < 1e-12);
        assert_eq!(a.protective_exit_reachable_depths, 7);
        assert_eq!(a.captor_exit_reachable_veiled_depths, 0);
        assert!((a.success_only_compression_accuracy - 0.5).abs() < 1e-12);
        assert!((a.counterexample_retaining_wisdom_accuracy - 1.0).abs() < 1e-12);
    }

    #[test]
    fn audit7_epistemic_scope_qualia_independence_and_negative_perturbation_check() {
        let a = run_epistemic_scope_audit();
        assert!(a.passed);
        assert_eq!(a.state_space_cardinality, 4);
        assert_eq!(a.state_time_points_checked, 64);
        assert!(a.bijectivity_verified_both_models);
        assert_eq!(a.observable_trajectory_discrepancies, 0);
        assert_eq!(a.qualia_predicate_differing_states, 4);
        assert!(a.postulate_independence_verified);

        // Negative check: nonzero evaluation alters out_port and exact inverse restores it cleanly.
        let mut dock = Dock24Dipoles::new(1);
        dock.dipoles[0] = 1;
        dock.dipoles[1] = 2;
        let orig = dock;
        reader_eval_context_fwd(&mut dock, &[2, 0, 1, 1, 2]);
        assert_eq!(dock.dipoles[8], 2);
        reader_eval_context_inv(&mut dock, &[2, 0, 1, 1, 2]);
        assert_eq!(dock, orig);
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
        assert_ne!(s1.payload_sha256, f1.payload_sha256);
    }
}
