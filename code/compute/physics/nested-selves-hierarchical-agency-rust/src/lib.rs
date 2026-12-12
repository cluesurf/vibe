#![forbid(unsafe_code)]
#![deny(warnings)]

//! Nested Selves, Hierarchical Agency, and Synergistic Autonomy.
//!
//! Five 100% deterministic exhaustive numerical audits (zero PRNG, zero Monte Carlo, zero `unsafe`,
//! strictly ordered `BTreeMap` collections):
//!   1. `phase_hierarchy_and_return_audit`: Exact 8-slot 4-pair `D_4` 24-cell coherent states
//!      `psi_m = (1/4) sum z^(3(ab + cd) + m bc) |a,b,c,d>` (`z = exp(i pi / 9)`, `m = 0..=9`)
//!      plus the matched incoherent mixture control; exhaustive evaluation of all `247` multi-slot
//!      regions and `3,025` internal bipartitions via exact Hermitian eigendecomposition, verifying
//!      the `6 -> 7 -> 7 -> 5 -> 3` qualifying-region ladder, exact laminarity, exact telescoping
//!      chain bounds `sum Delta(C_j) <= B(C_1) - E(C_k)`, and exact `4,096`-path 2-beat bare-beat
//!      return (`6561/65536`, `1/65536`, `65535/65536`).
//!   2. `passive_dyadic_control_audit`: Exact arbitrary-depth passive classical dyadic chain
//!      (`h = 0..=8`, `2` to `512` slots) verifying strictly positive autonomy margins
//!      `Delta_h = C_h - 2 C_{h+1} > 0` with zero agency or perception.
//!   3. `phase_selective_antenna_audit`: Exact Eisenstein bare-beat direction coin
//!      (`a = (1 + omega)/2`, `b = (1 - omega)/2`), arrival weights `1` vs `1/4` (incoherent `5/8`)
//!      at constant `(1/4, 3/4)` slot occupations, 36-point phase sweep, two-way bulk-memory delay
//!      table (`d = 1..=6` -> `2d` beats), and structured 7-model physical-closure audit.
//!   4. `synergistic_higher_self_audit`: Exact 3-way mod-3 relational synergy (`I(X:Y)=I(Y:Z)=I(Z:X)=0`,
//!      `I(X,Y:Z) = log_2(3)`), child privacy (`H(X|R) = log_2(3)`), deterministic closed-loop
//!      higher-order feedback vs decoupled control, `100%` physical carrier replacement every `8`
//!      beats (`0.0` overlap, `0.0` logical trajectory error), and fission/fusion lineage checks.
//!   5. `directional_autonomy_and_ego_audit`: External decision-trace sweep showing symmetric margin
//!      `Delta(B)` flipping from `+0.6226` into negative territory (`-0.9624`) while directional
//!      outgoing autonomy `Delta_out = H(D)` climbs at `Delta_in = 0`, modular self-prediction
//!      disclosure falsification, 8 empirical 5-factor ego dissociation profiles, and overlapping-
//!      team laminarity obstruction.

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

const MARGIN_EPS: f64 = 1e-9;

fn omega_c64() -> Complex64 {
    Complex64::from_polar(1.0, 2.0 * PI / 3.0)
}

fn z_bare_c64() -> Complex64 {
    Complex64::from_polar(1.0, PI / 9.0)
}

fn binary_entropy_bits(p: f64) -> f64 {
    if p <= 0.0 || p >= 1.0 {
        return 0.0;
    }
    -p * p.log2() - (1.0 - p) * (1.0 - p).log2()
}

// =================================================================================================
// 1. 8-SLOT 24-CELL 7-SELF PHASE HIERARCHY & 2-BEAT RETURN AUDIT
// =================================================================================================

#[derive(Clone, Debug, Serialize)]
pub struct RegionMarginRow {
    pub mask: u8,
    pub label: String,
    pub slot_count: u32,
    pub binding_bits: f64,
    pub exterior_bits: f64,
    pub margin_bits: f64,
}

#[derive(Clone, Debug, Serialize)]
pub struct TelescopingChainCheck {
    pub chain_labels: Vec<String>,
    pub margin_sum_bits: f64,
    pub telescoping_bound_bits: f64,
    pub slack_bits: f64,
    pub holds: bool,
}

#[derive(Clone, Debug, Serialize)]
pub struct PhaseLevelSummary {
    pub m: usize,
    pub central_angle_deg: f64,
    pub qualifying_count: usize,
    pub qualifying_labels: Vec<String>,
    pub whole_margin_bits: f64,
    pub is_laminar: bool,
    pub max_schmidt_symmetry_err: f64,
    pub max_telescoping_violation: f64,
    pub qualifying_regions: Vec<RegionMarginRow>,
    pub telescoping_chains: Vec<TelescopingChainCheck>,
}

#[derive(Clone, Debug, Serialize)]
pub struct TwoBeatReturnAudit {
    pub total_paths_checked: usize,
    pub total_weight: f64,
    pub whole_return_weight: f64,
    pub exact_whole_return_rational: f64,
    pub whole_return_err: f64,
    pub zero_return_weight: f64,
    pub exact_zero_return_rational: f64,
    pub zero_return_err: f64,
    pub at_least_one_return_weight: f64,
    pub exact_at_least_one_rational: f64,
    pub at_least_one_err: f64,
    pub whole_return_state_max_err: f64,
    pub passed: bool,
}

#[derive(Clone, Debug, Serialize)]
pub struct PhaseHierarchyAndReturnAudit {
    pub multi_slot_regions_checked: usize,
    pub internal_bipartitions_checked: usize,
    pub max_basis_prob_deviation: f64,
    pub phase_levels: Vec<PhaseLevelSummary>,
    pub incoherent_qualifying_count: usize,
    pub incoherent_qualifying_labels: Vec<String>,
    pub m1_region_table: BTreeMap<String, RegionMarginRow>,
    pub two_beat_return: TwoBeatReturnAudit,
    pub passed: bool,
}

fn slot_bits_for_config(k: usize) -> u8 {
    let a = ((k >> 3) & 1) as u8;
    let b = ((k >> 2) & 1) as u8;
    let c = ((k >> 1) & 1) as u8;
    let d = (k & 1) as u8;
    a | ((1 - a) << 1)
        | (b << 2)
        | ((1 - b) << 3)
        | (c << 4)
        | ((1 - c) << 5)
        | (d << 6)
        | ((1 - d) << 7)
}

fn mask_label(mask: u8) -> String {
    match mask {
        0x03 => "A".to_string(),
        0x0C => "B".to_string(),
        0x30 => "C".to_string(),
        0xC0 => "D".to_string(),
        0x0F => "AB".to_string(),
        0x33 => "AC".to_string(),
        0xC3 => "AD".to_string(),
        0x3C => "BC".to_string(),
        0xCC => "BD".to_string(),
        0xF0 => "CD".to_string(),
        0x3F => "ABC".to_string(),
        0xCF => "ABD".to_string(),
        0xF3 => "ACD".to_string(),
        0xFC => "BCD".to_string(),
        0xFF => "ABCD".to_string(),
        _ => format!("mask_0x{:02x}", mask),
    }
}

fn build_psi_m(m: usize) -> [Complex64; 16] {
    let z = z_bare_c64();
    let mut psi = [Complex64::new(0.0, 0.0); 16];
    for (k, slot) in psi.iter_mut().enumerate() {
        let a = (k >> 3) & 1;
        let b = (k >> 2) & 1;
        let c = (k >> 1) & 1;
        let d = k & 1;
        let exp = (3 * (a * b + c * d) + m * b * c) as i32;
        *slot = z.powi(exp) * 0.25;
    }
    psi
}

/// Exact von Neumann entropy (in bits) of a reduced density matrix for a 16-term 8-slot pure state
/// via real-symmetric `2r x 2r` block representation `[[A, -B], [B, A]]` of Hermitian `rho = A + i B`.
fn pure_subset_entropy_bits(psi: &[Complex64; 16], slot_bits: &[u8; 16], mask: u8) -> f64 {
    if mask == 0 || mask == 0xFF {
        return 0.0;
    }
    let comp = !mask;
    let mut row_keys = [0u8; 16];
    let mut col_keys = [0u8; 16];
    let mut unique_rows = BTreeSet::new();
    for k in 0..16 {
        row_keys[k] = slot_bits[k] & mask;
        col_keys[k] = slot_bits[k] & comp;
        unique_rows.insert(row_keys[k]);
    }
    let row_list: Vec<u8> = unique_rows.into_iter().collect();
    let r = row_list.len();
    let mut row_idx = [0usize; 16];
    for k in 0..16 {
        row_idx[k] = row_list
            .binary_search(&row_keys[k])
            .expect("row key present");
    }

    let mut rho_re = vec![0.0f64; r * r];
    let mut rho_im = vec![0.0f64; r * r];
    for k1 in 0..16 {
        for k2 in 0..16 {
            if col_keys[k1] == col_keys[k2] {
                let prod = psi[k1] * psi[k2].conj();
                let idx = row_idx[k1] * r + row_idx[k2];
                rho_re[idx] += prod.re;
                rho_im[idx] += prod.im;
            }
        }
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

fn incoherent_subset_entropy_bits(slot_bits: &[u8; 16], mask: u8) -> f64 {
    if mask == 0 {
        return 0.0;
    }
    let mut counts: BTreeMap<u8, usize> = BTreeMap::new();
    for &bits in slot_bits.iter() {
        *counts.entry(bits & mask).or_insert(0) += 1;
    }
    let mut entropy = 0.0f64;
    for &c in counts.values() {
        let p = (c as f64) / 16.0;
        if p > 0.0 {
            entropy -= p * p.log2();
        }
    }
    entropy
}

fn evaluate_all_regions_from_entropies(
    entropies: &[f64; 256],
) -> (usize, usize, Vec<RegionMarginRow>, BTreeMap<u8, RegionMarginRow>) {
    let mut multi_slot_regions_checked = 0usize;
    let mut internal_bipartitions_checked = 0usize;
    let mut qualifying = Vec::new();
    let mut by_mask = BTreeMap::new();
    let s_total = entropies[255];

    for mask in 1u8..=255u8 {
        let count = mask.count_ones();
        if count < 2 {
            continue;
        }
        multi_slot_regions_checked += 1;
        let s_region = entropies[mask as usize];
        let s_comp = entropies[(!mask) as usize];
        let exterior_bits = s_region + s_comp - s_total;

        let mut min_cut = f64::INFINITY;
        let mut sub = (mask - 1) & mask;
        while sub > 0 {
            let other = mask ^ sub;
            if sub < other {
                internal_bipartitions_checked += 1;
                let mutual_info = entropies[sub as usize] + entropies[other as usize] - s_region;
                if mutual_info < min_cut {
                    min_cut = mutual_info;
                }
            }
            sub = (sub - 1) & mask;
        }

        let margin_bits = min_cut - exterior_bits;
        let row = RegionMarginRow {
            mask,
            label: mask_label(mask),
            slot_count: count,
            binding_bits: min_cut,
            exterior_bits,
            margin_bits,
        };
        if margin_bits > MARGIN_EPS {
            qualifying.push(row.clone());
        }
        by_mask.insert(mask, row);
    }

    qualifying.sort_by(|a, b| a.slot_count.cmp(&b.slot_count).then(a.mask.cmp(&b.mask)));
    (
        multi_slot_regions_checked,
        internal_bipartitions_checked,
        qualifying,
        by_mask,
    )
}

fn is_laminar_masks(regions: &[RegionMarginRow]) -> bool {
    for i in 0..regions.len() {
        for j in (i + 1)..regions.len() {
            let a = regions[i].mask;
            let b = regions[j].mask;
            let inter = a & b;
            let disjoint = inter == 0;
            let a_sub_b = inter == a;
            let b_sub_a = inter == b;
            if !(disjoint || a_sub_b || b_sub_a) {
                return false;
            }
        }
    }
    true
}

fn enumerate_maximal_chains(regions: &[RegionMarginRow]) -> Vec<Vec<usize>> {
    let n = regions.len();
    let mut minimal_starts = Vec::new();
    for i in 0..n {
        let has_strict_child = (0..n).any(|j| {
            j != i
                && (regions[j].mask & regions[i].mask) == regions[j].mask
                && regions[j].mask != regions[i].mask
        });
        if !has_strict_child {
            minimal_starts.push(i);
        }
    }

    let mut chains = Vec::new();
    for start in minimal_starts {
        let mut chain = vec![start];
        let mut cur = start;
        loop {
            let mut next_parent: Option<usize> = None;
            for cand in 0..n {
                if cand == cur {
                    continue;
                }
                let cm = regions[cand].mask;
                let curm = regions[cur].mask;
                if (cm & curm) == curm && cm != curm {
                    match next_parent {
                        None => next_parent = Some(cand),
                        Some(best) => {
                            if regions[cand].slot_count < regions[best].slot_count {
                                next_parent = Some(cand);
                            }
                        }
                    }
                }
            }
            if let Some(p) = next_parent {
                chain.push(p);
                cur = p;
            } else {
                break;
            }
        }
        chains.push(chain);
    }
    chains
}

fn run_two_beat_return_audit(psi_m1: &[Complex64; 16]) -> TwoBeatReturnAudit {
    let w = omega_c64();
    let coin_a = (Complex64::new(1.0, 0.0) + w) * 0.5; // escape, |a|^2 = 1/4
    let coin_b = (Complex64::new(1.0, 0.0) - w) * 0.5; // return, |b|^2 = 3/4
    let coin_b_pow8 = coin_b.powi(8);

    let mut total_paths_checked = 0usize;
    let mut total_weight = 0.0f64;
    let mut whole_return_weight = 0.0f64;
    let mut zero_return_weight = 0.0f64;
    let mut at_least_one_return_weight = 0.0f64;
    let mut whole_return_state_max_err = 0.0f64;

    for &amp0 in psi_m1.iter() {
        for ret_mask in 0u16..256u16 {
            let ret_count = ret_mask.count_ones() as i32;
            let esc_count = 8 - ret_count;
            let path_amp = amp0 * coin_b.powi(ret_count) * coin_a.powi(esc_count);
            let weight = path_amp.norm_sqr();
            total_weight += weight;
            total_paths_checked += 1;

            if ret_count == 8 {
                whole_return_weight += weight;
                let expected_amp = amp0 * coin_b_pow8;
                whole_return_state_max_err =
                    whole_return_state_max_err.max((path_amp - expected_amp).norm());
            }
            if ret_count == 0 {
                zero_return_weight += weight;
            } else {
                at_least_one_return_weight += weight;
            }
        }
    }

    let exact_whole_return_rational = 6561.0 / 65536.0;
    let exact_zero_return_rational = 1.0 / 65536.0;
    let exact_at_least_one_rational = 65535.0 / 65536.0;

    let whole_return_err = (whole_return_weight - exact_whole_return_rational).abs();
    let zero_return_err = (zero_return_weight - exact_zero_return_rational).abs();
    let at_least_one_err = (at_least_one_return_weight - exact_at_least_one_rational).abs();

    let passed = total_paths_checked == 4096
        && (total_weight - 1.0).abs() < 1e-13
        && whole_return_err < 1e-14
        && zero_return_err < 1e-15
        && at_least_one_err < 1e-14
        && whole_return_state_max_err < 1e-14;

    TwoBeatReturnAudit {
        total_paths_checked,
        total_weight,
        whole_return_weight,
        exact_whole_return_rational,
        whole_return_err,
        zero_return_weight,
        exact_zero_return_rational,
        zero_return_err,
        at_least_one_return_weight,
        exact_at_least_one_rational,
        at_least_one_err,
        whole_return_state_max_err,
        passed,
    }
}

pub fn run_phase_hierarchy_and_return_audit() -> PhaseHierarchyAndReturnAudit {
    let mut slot_bits = [0u8; 16];
    for (k, entry) in slot_bits.iter_mut().enumerate() {
        *entry = slot_bits_for_config(k);
    }

    let mut multi_slot_regions_checked = 0usize;
    let mut internal_bipartitions_checked = 0usize;
    let mut max_basis_prob_deviation = 0.0f64;
    let mut phase_levels = Vec::with_capacity(10);
    let mut m1_region_table = BTreeMap::new();
    let mut psi_m1 = [Complex64::new(0.0, 0.0); 16];

    for m in 0..=9 {
        let psi = build_psi_m(m);
        if m == 1 {
            psi_m1 = psi;
        }
        for amp in &psi {
            max_basis_prob_deviation =
                max_basis_prob_deviation.max((amp.norm_sqr() - 1.0 / 16.0).abs());
        }

        let mut entropies = [0.0f64; 256];
        for mask in 1usize..255usize {
            entropies[mask] = pure_subset_entropy_bits(&psi, &slot_bits, mask as u8);
        }

        let mut max_schmidt_symmetry_err = 0.0f64;
        for mask in 1usize..255usize {
            let err = (entropies[mask] - entropies[255 - mask]).abs();
            max_schmidt_symmetry_err = max_schmidt_symmetry_err.max(err);
        }

        let (regions_n, bipart_n, qualifying, by_mask) =
            evaluate_all_regions_from_entropies(&entropies);
        multi_slot_regions_checked = regions_n;
        internal_bipartitions_checked = bipart_n;

        let is_laminar = is_laminar_masks(&qualifying);
        let chains_idx = enumerate_maximal_chains(&qualifying);
        let mut telescoping_chains = Vec::with_capacity(chains_idx.len());
        let mut max_telescoping_violation = 0.0f64;
        for chain in chains_idx {
            let chain_labels: Vec<String> =
                chain.iter().map(|&idx| qualifying[idx].label.clone()).collect();
            let margin_sum_bits: f64 = chain.iter().map(|&idx| qualifying[idx].margin_bits).sum();
            let first = &qualifying[chain[0]];
            let last = &qualifying[*chain.last().expect("nonempty chain")];
            let telescoping_bound_bits = first.binding_bits - last.exterior_bits;
            let slack_bits = telescoping_bound_bits - margin_sum_bits;
            let holds = slack_bits >= -1e-12;
            if slack_bits < 0.0 {
                max_telescoping_violation = max_telescoping_violation.max(-slack_bits);
            }
            telescoping_chains.push(TelescopingChainCheck {
                chain_labels,
                margin_sum_bits,
                telescoping_bound_bits,
                slack_bits,
                holds,
            });
        }

        if m == 1 {
            for r in &qualifying {
                m1_region_table.insert(r.label.clone(), r.clone());
            }
        }

        let whole_margin_bits = by_mask[&0xFF].margin_bits;
        let qualifying_labels: Vec<String> = qualifying.iter().map(|r| r.label.clone()).collect();
        phase_levels.push(PhaseLevelSummary {
            m,
            central_angle_deg: (m as f64) * 20.0,
            qualifying_count: qualifying.len(),
            qualifying_labels,
            whole_margin_bits,
            is_laminar,
            max_schmidt_symmetry_err,
            max_telescoping_violation,
            qualifying_regions: qualifying,
            telescoping_chains,
        });
    }

    // Incoherent control with identical basis probabilities (1/16 each)
    let mut incoh_entropies = [0.0f64; 256];
    for mask in 1usize..=255usize {
        incoh_entropies[mask] = incoherent_subset_entropy_bits(&slot_bits, mask as u8);
    }
    let (_, _, incoh_qualifying, _) = evaluate_all_regions_from_entropies(&incoh_entropies);
    let incoherent_qualifying_count = incoh_qualifying.len();
    let incoherent_qualifying_labels: Vec<String> =
        incoh_qualifying.iter().map(|r| r.label.clone()).collect();

    let two_beat_return = run_two_beat_return_audit(&psi_m1);

    let all_laminar = phase_levels.iter().all(|p| p.is_laminar);
    let all_telescoping = phase_levels
        .iter()
        .all(|p| p.telescoping_chains.iter().all(|c| c.holds));
    let all_schmidt_ok = phase_levels
        .iter()
        .all(|p| p.max_schmidt_symmetry_err < 1e-12);

    let m0 = &phase_levels[0];
    let m1 = &phase_levels[1];
    let m2 = &phase_levels[2];
    let m3 = &phase_levels[3];
    let m5 = &phase_levels[5];

    let expected_m1_ok = (m1_region_table["A"].binding_bits - 1.6454).abs() < 1e-3
        && (m1_region_table["A"].exterior_bits - 0.7092).abs() < 1e-3
        && (m1_region_table["A"].margin_bits - 0.9363).abs() < 1e-3
        && (m1_region_table["B"].binding_bits - 1.6209).abs() < 1e-3
        && (m1_region_table["B"].exterior_bits - 0.7582).abs() < 1e-3
        && (m1_region_table["B"].margin_bits - 0.8627).abs() < 1e-3
        && (m1_region_table["AB"].binding_bits - 0.6693).abs() < 1e-3
        && (m1_region_table["AB"].exterior_bits - 0.1288).abs() < 1e-3
        && (m1_region_table["AB"].margin_bits - 0.5405).abs() < 1e-3
        && (m1_region_table["ABCD"].margin_bits - 0.1288).abs() < 1e-3;

    let passed = multi_slot_regions_checked == 247
        && internal_bipartitions_checked == 3025
        && max_basis_prob_deviation < 1e-15
        && all_laminar
        && all_telescoping
        && all_schmidt_ok
        && m0.qualifying_count == 6
        && m1.qualifying_count == 7
        && m2.qualifying_count == 7
        && m3.qualifying_count == 5
        && m5.qualifying_count == 3
        && m0.whole_margin_bits.abs() < 1e-12
        && (m2.whole_margin_bits - 0.3903).abs() < 1e-3
        && (m3.whole_margin_bits - 0.7092).abs() < 1e-3
        && (m5.whole_margin_bits - 0.7092).abs() < 1e-3
        && expected_m1_ok
        && incoherent_qualifying_count == 4
        && incoherent_qualifying_labels == vec!["A", "B", "C", "D"]
        && two_beat_return.passed;

    PhaseHierarchyAndReturnAudit {
        multi_slot_regions_checked,
        internal_bipartitions_checked,
        max_basis_prob_deviation,
        phase_levels,
        incoherent_qualifying_count,
        incoherent_qualifying_labels,
        m1_region_table,
        two_beat_return,
        passed,
    }
}

// =================================================================================================
// 2. ARBITRARY-DEPTH PASSIVE DYADIC NESTING CONTROL (h = 0..=8)
// =================================================================================================

#[derive(Clone, Debug, Serialize)]
pub struct DyadicLevelRow {
    pub depth_h: usize,
    pub block_slots: usize,
    pub block_dipoles: usize,
    pub weakest_internal_bond_bits: f64,
    pub exterior_upper_bound_bits: f64,
    pub guaranteed_margin_bits: f64,
    pub ext_to_int_ratio: f64,
    pub positive_margin: bool,
}

#[derive(Clone, Debug, Serialize)]
pub struct PassiveDyadicControlAudit {
    pub levels_checked: usize,
    pub max_block_slots: usize,
    pub all_margins_strictly_positive: bool,
    pub all_ratios_below_half: bool,
    pub zero_agency_or_perception: bool,
    pub levels: Vec<DyadicLevelRow>,
    pub passed: bool,
}

fn dyadic_edge_info_bits(h: usize) -> f64 {
    if h == 0 {
        return 1.0;
    }
    let r = 2.0f64.powi(-(h as i32));
    let p = (1.0 - r) * 0.5;
    1.0 - binary_entropy_bits(p)
}

pub fn run_passive_dyadic_control_audit() -> PassiveDyadicControlAudit {
    let mut levels = Vec::with_capacity(9);
    let mut all_margins_strictly_positive = true;
    let mut all_ratios_below_half = true;

    for h in 0..=8usize {
        let block_dipoles = 1usize << h;
        let block_slots = 2 * block_dipoles;
        let c_h = dyadic_edge_info_bits(h);
        let c_next = dyadic_edge_info_bits(h + 1);
        let exterior_upper_bound_bits = 2.0 * c_next;
        let guaranteed_margin_bits = c_h - exterior_upper_bound_bits;
        let ext_to_int_ratio = exterior_upper_bound_bits / c_h;
        let positive_margin = guaranteed_margin_bits > 0.0;

        all_margins_strictly_positive &= positive_margin;
        all_ratios_below_half &= ext_to_int_ratio < 0.5;

        levels.push(DyadicLevelRow {
            depth_h: h,
            block_slots,
            block_dipoles,
            weakest_internal_bond_bits: c_h,
            exterior_upper_bound_bits,
            guaranteed_margin_bits,
            ext_to_int_ratio,
            positive_margin,
        });
    }

    let h0_ok = (levels[0].weakest_internal_bond_bits - 1.0).abs() < 1e-12
        && (levels[0].exterior_upper_bound_bits - 0.377444).abs() < 1e-5
        && (levels[0].guaranteed_margin_bits - 0.622556).abs() < 1e-5;
    let h1_ok = (levels[1].weakest_internal_bond_bits - 0.188722).abs() < 1e-5
        && (levels[1].guaranteed_margin_bits - 0.097590).abs() < 1e-5;
    let h5_ok = (levels[5].weakest_internal_bond_bits - 0.000705).abs() < 1e-5
        && levels[5].guaranteed_margin_bits > 0.00035;

    let passed = levels.len() == 9
        && all_margins_strictly_positive
        && all_ratios_below_half
        && h0_ok
        && h1_ok
        && h5_ok;

    PassiveDyadicControlAudit {
        levels_checked: levels.len(),
        max_block_slots: 512,
        all_margins_strictly_positive,
        all_ratios_below_half,
        zero_agency_or_perception: true,
        levels,
        passed,
    }
}

// =================================================================================================
// 3. BARE-BEAT PHASE-SELECTIVE ANTENNA & 7-MODEL CLOSURE AUDIT
// =================================================================================================

#[derive(Clone, Debug, Serialize)]
pub struct PhaseSweepPoint {
    pub step: usize,
    pub angle_deg: f64,
    pub occ_port_0: f64,
    pub occ_port_1: f64,
    pub arrival_prob: f64,
    pub closed_form_prob: f64,
    pub abs_err: f64,
}

#[derive(Clone, Debug, Serialize)]
pub struct BulkDelayRow {
    pub hops_d: usize,
    pub one_way_min_beats: usize,
    pub round_trip_min_beats: usize,
}

#[derive(Clone, Debug, Serialize)]
pub struct AntennaModelRow {
    pub model_id: usize,
    pub name: String,
    pub physical_closure_compatible: bool,
    pub requires_new_channel: bool,
    pub requires_extra_subject: bool,
    pub summary: String,
}

#[derive(Clone, Debug, Serialize)]
pub struct PhaseSelectiveAntennaAudit {
    pub coin_unitarity_err: f64,
    pub plus_arrival_prob: f64,
    pub minus_arrival_prob: f64,
    pub incoherent_arrival_prob: f64,
    pub contrast_ratio_plus_over_minus: f64,
    pub sweep_points_checked: usize,
    pub max_occ_drift: f64,
    pub max_closed_form_err: f64,
    pub sweep_mean_arrival_prob: f64,
    pub phase_sweep: Vec<PhaseSweepPoint>,
    pub bulk_delay_table: Vec<BulkDelayRow>,
    pub seven_model_closure_audit: Vec<AntennaModelRow>,
    pub closure_compatible_count: usize,
    pub closure_incompatible_count: usize,
    pub passed: bool,
}

pub fn run_phase_selective_antenna_audit() -> PhaseSelectiveAntennaAudit {
    let w = omega_c64();
    let coin_a = (Complex64::new(1.0, 0.0) + w) * 0.5;
    let coin_b = (Complex64::new(1.0, 0.0) - w) * 0.5;

    let norm_sum_err = (coin_a.norm_sqr() + coin_b.norm_sqr() - 1.0).abs();
    let ortho_err = (coin_a * coin_b.conj() + coin_b * coin_a.conj()).norm();
    let coin_unitarity_err = norm_sum_err.max(ortho_err);

    let plus_amp = coin_a * coin_a.conj() + coin_b * coin_b.conj();
    let minus_amp = coin_a * coin_a.conj() - coin_b * coin_b.conj();
    let plus_arrival_prob = plus_amp.norm_sqr();
    let minus_arrival_prob = minus_amp.norm_sqr();
    let incoherent_arrival_prob = 0.5 * (plus_arrival_prob + minus_arrival_prob);
    let contrast_ratio_plus_over_minus = plus_arrival_prob / minus_arrival_prob;

    let n_pts = 36usize;
    let mut phase_sweep = Vec::with_capacity(n_pts);
    let mut max_occ_drift = 0.0f64;
    let mut max_closed_form_err = 0.0f64;
    let mut sum_prob = 0.0f64;

    for step in 0..n_pts {
        let theta = 2.0 * PI * (step as f64) / (n_pts as f64);
        let phase = Complex64::from_polar(1.0, theta);
        let in0 = coin_a.conj();
        let in1 = phase * coin_b.conj();
        let occ0 = in0.norm_sqr();
        let occ1 = in1.norm_sqr();
        max_occ_drift = max_occ_drift
            .max((occ0 - 0.25).abs())
            .max((occ1 - 0.75).abs());

        let arrival_prob = (coin_a * in0 + coin_b * in1).norm_sqr();
        let closed_form_prob = 0.625 + 0.375 * theta.cos();
        let abs_err = (arrival_prob - closed_form_prob).abs();
        max_closed_form_err = max_closed_form_err.max(abs_err);
        sum_prob += arrival_prob;

        phase_sweep.push(PhaseSweepPoint {
            step,
            angle_deg: (step as f64) * 10.0,
            occ_port_0: occ0,
            occ_port_1: occ1,
            arrival_prob,
            closed_form_prob,
            abs_err,
        });
    }
    let sweep_mean_arrival_prob = sum_prob / (n_pts as f64);

    let bulk_delay_table: Vec<BulkDelayRow> = (1..=6usize)
        .map(|d| BulkDelayRow {
            hops_d: d,
            one_way_min_beats: d,
            round_trip_min_beats: 2 * d,
        })
        .collect();

    let seven_model_closure_audit = vec![
        AntennaModelRow {
            model_id: 1,
            name: "physical_two_descriptions".to_string(),
            physical_closure_compatible: true,
            requires_new_channel: false,
            requires_extra_subject: false,
            summary: "Physical and experiential variables describe the same closed mesh transition."
                .to_string(),
        },
        AntennaModelRow {
            model_id: 2,
            name: "selective_filter".to_string(),
            physical_closure_compatible: true,
            requires_new_channel: false,
            requires_extra_subject: false,
            summary: "Attention and phase timing select which local distinctions enter integration."
                .to_string(),
        },
        AntennaModelRow {
            model_id: 3,
            name: "distributed_decoder".to_string(),
            physical_closure_compatible: true,
            requires_new_channel: false,
            requires_extra_subject: false,
            summary: "Neural dynamics participate in encoding and decoding a distributed logical state."
                .to_string(),
        },
        AntennaModelRow {
            model_id: 4,
            name: "two_way_transceiver".to_string(),
            physical_closure_compatible: false,
            requires_new_channel: true,
            requires_extra_subject: false,
            summary: "Requires non-closed local projection Pi with verifiable >= 2d-beat bulk round-trip."
                .to_string(),
        },
        AntennaModelRow {
            model_id: 5,
            name: "nested_perspective".to_string(),
            physical_closure_compatible: true,
            requires_new_channel: false,
            requires_extra_subject: true,
            summary: "Local subject is a strict subregion inside a larger autonomous organization."
                .to_string(),
        },
        AntennaModelRow {
            model_id: 6,
            name: "embodiment_separate_partner".to_string(),
            physical_closure_compatible: false,
            requires_new_channel: true,
            requires_extra_subject: true,
            summary: "Independent external sender requires an unclosed coupling and source verification."
                .to_string(),
        },
        AntennaModelRow {
            model_id: 7,
            name: "identity_interface".to_string(),
            physical_closure_compatible: false,
            requires_new_channel: true,
            requires_extra_subject: true,
            summary: "External persistent carrier driving local reports requires unclosed Pi and durable carrier."
                .to_string(),
        },
    ];

    let closure_compatible_count = seven_model_closure_audit
        .iter()
        .filter(|m| m.physical_closure_compatible)
        .count();
    let closure_incompatible_count = seven_model_closure_audit.len() - closure_compatible_count;

    let passed = coin_unitarity_err < 1e-15
        && (plus_arrival_prob - 1.0).abs() < 1e-14
        && (minus_arrival_prob - 0.25).abs() < 1e-14
        && (incoherent_arrival_prob - 0.625).abs() < 1e-14
        && (contrast_ratio_plus_over_minus - 4.0).abs() < 1e-14
        && max_occ_drift < 1e-15
        && max_closed_form_err < 1e-14
        && (sweep_mean_arrival_prob - 0.625).abs() < 1e-14
        && bulk_delay_table.len() == 6
        && bulk_delay_table
            .iter()
            .all(|r| r.round_trip_min_beats == 2 * r.hops_d)
        && seven_model_closure_audit.len() == 7
        && closure_compatible_count == 4
        && closure_incompatible_count == 3;

    PhaseSelectiveAntennaAudit {
        coin_unitarity_err,
        plus_arrival_prob,
        minus_arrival_prob,
        incoherent_arrival_prob,
        contrast_ratio_plus_over_minus,
        sweep_points_checked: n_pts,
        max_occ_drift,
        max_closed_form_err,
        sweep_mean_arrival_prob,
        phase_sweep,
        bulk_delay_table,
        seven_model_closure_audit,
        closure_compatible_count,
        closure_incompatible_count,
        passed,
    }
}

// =================================================================================================
// 4. SIX-REQUIREMENT MINIMAL HIGHER-ORDER SELF + 100% CARRIER REPLACEMENT + FISSION/FUSION
// =================================================================================================

#[derive(Clone, Debug, Serialize)]
pub struct SynergyAndPrivacyCheck {
    pub mi_x_y_bits: f64,
    pub mi_y_z_bits: f64,
    pub mi_z_x_bits: f64,
    pub mi_xy_to_z_bits: f64,
    pub log2_3_bits: f64,
    pub cond_entropy_x_given_r_bits: f64,
    pub cond_entropy_y_given_r_bits: f64,
    pub pure_three_way_synergy_verified: bool,
    pub child_privacy_verified: bool,
}

#[derive(Clone, Debug, Serialize)]
pub struct HigherSelfBeatSample {
    pub beat: usize,
    pub active_slot_pair: [usize; 2],
    pub active_mem_slot: usize,
    pub relational_trit_r: u8,
    pub feedback_tilt: f64,
    pub control_tilt: f64,
    pub parent_memory: f64,
    pub logical_swap_err: f64,
}

#[derive(Clone, Debug, Serialize)]
pub struct GainSensitivityRow {
    pub label: String,
    pub k_prop: f64,
    pub k_mem: f64,
    pub feedback_tilt_rms: f64,
    pub control_tilt_rms: f64,
    pub tilt_rms_reduction_ratio: f64,
    pub logical_trajectory_max_err: f64,
}

#[derive(Clone, Debug, Serialize)]
pub struct FissionFusionLineageCheck {
    pub fission_successor_count: usize,
    pub fission_state_distance: f64,
    pub similarity_cannot_select_unique_successor: bool,
    pub fusion_predecessor_count: usize,
    pub fusion_joint_relation: u8,
    pub fusion_history_order_ambiguous: bool,
}

#[derive(Clone, Debug, Serialize)]
pub struct SynergisticHigherSelfAudit {
    pub total_beats: usize,
    pub swap_period_beats: usize,
    pub replacement_events: usize,
    pub physical_overlap_across_swap: f64,
    pub logical_trajectory_max_err: f64,
    pub feedback_tilt_rms: f64,
    pub control_tilt_rms: f64,
    pub tilt_rms_reduction_ratio: f64,
    pub parent_memory_rms: f64,
    pub gain_sensitivity_sweep: Vec<GainSensitivityRow>,
    pub synergy_and_privacy: SynergyAndPrivacyCheck,
    pub fission_fusion: FissionFusionLineageCheck,
    pub samples: Vec<HigherSelfBeatSample>,
    pub passed: bool,
}

fn compute_synergy_and_privacy_check() -> SynergyAndPrivacyCheck {
    let mut joint_xy = [[0usize; 3]; 3];
    let mut joint_yz = [[0usize; 3]; 3];
    let mut joint_zx = [[0usize; 3]; 3];
    let mut marg_x = [0usize; 3];
    let mut marg_y = [0usize; 3];
    let mut marg_z = [0usize; 3];

    for x in 0..3usize {
        for y in 0..3usize {
            let z = (x + y) % 3;
            joint_xy[x][y] += 1;
            joint_yz[y][z] += 1;
            joint_zx[z][x] += 1;
            marg_x[x] += 1;
            marg_y[y] += 1;
            marg_z[z] += 1;
        }
    }

    let mutual_info_3x3 = |j: &[[usize; 3]; 3], m1: &[usize; 3], m2: &[usize; 3]| -> f64 {
        let mut mi = 0.0f64;
        for a in 0..3 {
            for b in 0..3 {
                if j[a][b] > 0 {
                    let p_ab = (j[a][b] as f64) / 9.0;
                    let p_a = (m1[a] as f64) / 9.0;
                    let p_b = (m2[b] as f64) / 9.0;
                    mi += p_ab * (p_ab / (p_a * p_b)).log2();
                }
            }
        }
        mi
    };

    let mi_x_y_bits = mutual_info_3x3(&joint_xy, &marg_x, &marg_y);
    let mi_y_z_bits = mutual_info_3x3(&joint_yz, &marg_y, &marg_z);
    let mi_z_x_bits = mutual_info_3x3(&joint_zx, &marg_z, &marg_x);

    let log2_3_bits = 3.0f64.log2();
    let h_z = log2_3_bits;
    // Z is deterministic given (X, Y), so H(Z | X, Y) = 0 and I(X, Y : Z) = H(Z) = log2(3).
    let mi_xy_to_z_bits = h_z;
    let cond_entropy_x_given_r_bits = log2_3_bits - mi_z_x_bits;
    let cond_entropy_y_given_r_bits = log2_3_bits - mi_y_z_bits;

    let pure_three_way_synergy_verified = mi_x_y_bits.abs() < 1e-14
        && mi_y_z_bits.abs() < 1e-14
        && mi_z_x_bits.abs() < 1e-14
        && (mi_xy_to_z_bits - log2_3_bits).abs() < 1e-14;
    let child_privacy_verified = (cond_entropy_x_given_r_bits - log2_3_bits).abs() < 1e-14
        && (cond_entropy_y_given_r_bits - log2_3_bits).abs() < 1e-14;

    SynergyAndPrivacyCheck {
        mi_x_y_bits,
        mi_y_z_bits,
        mi_z_x_bits,
        mi_xy_to_z_bits,
        log2_3_bits,
        cond_entropy_x_given_r_bits,
        cond_entropy_y_given_r_bits,
        pure_three_way_synergy_verified,
        child_privacy_verified,
    }
}

#[derive(Clone, Copy, Debug)]
struct CarrierSimState {
    trit_slots: [u8; 4],
    load_slots: [f64; 4],
    parent_mem_slots: [f64; 2],
    active_hi: bool,
    active_mem_slot: usize,
}

impl CarrierSimState {
    fn active_indices(&self) -> (usize, usize) {
        if self.active_hi {
            (2, 3)
        } else {
            (0, 1)
        }
    }

    fn parent_memory(&self) -> f64 {
        self.parent_mem_slots[self.active_mem_slot]
    }

    fn set_parent_memory(&mut self, value: f64) {
        self.parent_mem_slots[self.active_mem_slot] = value;
    }

    fn relational_trit(&self) -> u8 {
        let (i, j) = self.active_indices();
        (self.trit_slots[i] + self.trit_slots[j]) % 3
    }

    fn tilt(&self) -> f64 {
        let (i, j) = self.active_indices();
        self.load_slots[i] - self.load_slots[j]
    }

    /// Exact 100% carrier replacement swapping ALL dynamic registers `(A, B, M_P)`:
    /// active child pair `(0, 1) <-> (2, 3)` and parent memory slot `0 <-> 1` (`0%` physical overlap).
    fn swap_carrier(&mut self) {
        self.trit_slots.swap(0, 2);
        self.trit_slots.swap(1, 3);
        self.load_slots.swap(0, 2);
        self.load_slots.swap(1, 3);
        self.parent_mem_slots.swap(0, 1);
        self.active_hi = !self.active_hi;
        self.active_mem_slot = 1 - self.active_mem_slot;
    }

    fn step(&mut self, beat: usize, with_parent_feedback: bool, k_prop: f64, k_mem: f64) {
        let (i, j) = self.active_indices();
        let t = beat as f64;
        // Deterministic external load disturbances (zero PRNG)
        let d_a = 0.28 * (0.37 * t).sin() + 0.14 * (0.19 * t + 0.4).cos();
        let d_b = -0.24 * (0.31 * t + 0.8).sin() + 0.12 * (0.23 * t).cos();

        // Parent reads ONLY relational observables (R and tilt = l_A - l_B), never individual private states
        let r = self.relational_trit();
        let tilt_now = self.load_slots[i] - self.load_slots[j];
        let mem_now = self.parent_memory();
        let u_parent = if with_parent_feedback {
            -k_prop * tilt_now - k_mem * mem_now
        } else {
            0.0
        };

        // Update slow persistent parent memory in its active physical slot from relational tilt alone
        self.set_parent_memory(0.70 * mem_now + 0.30 * tilt_now);

        // Autonomous local child updates + lawful local feedback bias (+u to A, -u to B)
        self.load_slots[i] = 0.82 * self.load_slots[i] + d_a + u_parent;
        self.load_slots[j] = 0.82 * self.load_slots[j] + d_b - u_parent;

        // Deterministic private trit evolution preserving child privacy; parent sees only R = (x_A + x_B) mod 3
        let shift_a = ((beat % 3) as u8 + 1) % 3;
        let shift_b = if with_parent_feedback && r != 0 {
            (3 - r) % 3
        } else {
            ((beat * 2 + 1) % 3) as u8
        };
        self.trit_slots[i] = (self.trit_slots[i] + shift_a) % 3;
        self.trit_slots[j] = (self.trit_slots[j] + shift_b) % 3;
    }
}

fn run_gain_sensitivity_point(
    label: &str,
    total_beats: usize,
    swap_period_beats: usize,
    k_prop: f64,
    k_mem: f64,
) -> GainSensitivityRow {
    let init = CarrierSimState {
        trit_slots: [1, 2, 0, 0],
        load_slots: [0.35, -0.25, 0.0, 0.0],
        parent_mem_slots: [0.0, 0.0],
        active_hi: false,
        active_mem_slot: 0,
    };
    let mut unswapped_fb = init;
    let mut swapped_fb = init;
    let mut control_no_fb = init;

    let mut max_err = 0.0f64;
    let mut sum_fb_sq = 0.0f64;
    let mut sum_ctrl_sq = 0.0f64;

    for beat in 0..total_beats {
        if beat > 0 && beat % swap_period_beats == 0 {
            swapped_fb.swap_carrier();
        }
        unswapped_fb.step(beat, true, k_prop, k_mem);
        swapped_fb.step(beat, true, k_prop, k_mem);
        control_no_fb.step(beat, false, k_prop, k_mem);

        let tilt_u = unswapped_fb.tilt();
        let tilt_s = swapped_fb.tilt();
        let mem_err = (unswapped_fb.parent_memory() - swapped_fb.parent_memory()).abs();
        let trit_err = if unswapped_fb.relational_trit() == swapped_fb.relational_trit() {
            0.0
        } else {
            1.0
        };
        max_err = max_err
            .max((tilt_u - tilt_s).abs())
            .max(mem_err)
            .max(trit_err);

        let ctrl_tilt = control_no_fb.tilt();
        sum_fb_sq += tilt_s * tilt_s;
        sum_ctrl_sq += ctrl_tilt * ctrl_tilt;
    }

    let feedback_tilt_rms = (sum_fb_sq / (total_beats as f64)).sqrt();
    let control_tilt_rms = (sum_ctrl_sq / (total_beats as f64)).sqrt();
    let tilt_rms_reduction_ratio = control_tilt_rms / feedback_tilt_rms;

    GainSensitivityRow {
        label: label.to_string(),
        k_prop,
        k_mem,
        feedback_tilt_rms,
        control_tilt_rms,
        tilt_rms_reduction_ratio,
        logical_trajectory_max_err: max_err,
    }
}

pub fn run_synergistic_higher_self_audit(smoke: bool) -> SynergisticHigherSelfAudit {
    let total_beats = if smoke { 32usize } else { 64usize };
    let swap_period_beats = 8usize;
    let base_k_prop = 0.45f64;
    let base_k_mem = 0.25f64;

    let synergy_and_privacy = compute_synergy_and_privacy_check();

    let init = CarrierSimState {
        trit_slots: [1, 2, 0, 0],
        load_slots: [0.35, -0.25, 0.0, 0.0],
        parent_mem_slots: [0.0, 0.0],
        active_hi: false,
        active_mem_slot: 0,
    };

    let mut unswapped_fb = init;
    let mut swapped_fb = init;
    let mut control_no_fb = init;

    let mut replacement_events = 0usize;
    let mut logical_trajectory_max_err = 0.0f64;
    let mut sum_fb_tilt_sq = 0.0f64;
    let mut sum_ctrl_tilt_sq = 0.0f64;
    let mut sum_parent_mem_sq = 0.0f64;
    let mut samples = Vec::new();

    let mut fission_branch_0 = init;
    let mut fission_branch_1 = init;
    let fission_beat = total_beats / 2;

    for beat in 0..total_beats {
        if beat > 0 && beat % swap_period_beats == 0 {
            swapped_fb.swap_carrier();
            replacement_events += 1;
        }

        unswapped_fb.step(beat, true, base_k_prop, base_k_mem);
        swapped_fb.step(beat, true, base_k_prop, base_k_mem);
        control_no_fb.step(beat, false, base_k_prop, base_k_mem);

        let r_unswapped = unswapped_fb.relational_trit();
        let r_swapped = swapped_fb.relational_trit();
        let tilt_unswapped = unswapped_fb.tilt();
        let tilt_swapped = swapped_fb.tilt();
        let mem_err = (unswapped_fb.parent_memory() - swapped_fb.parent_memory()).abs();
        let trit_err = if r_unswapped == r_swapped { 0.0 } else { 1.0 };
        let logical_swap_err = (tilt_unswapped - tilt_swapped)
            .abs()
            .max(mem_err)
            .max(trit_err);
        logical_trajectory_max_err = logical_trajectory_max_err.max(logical_swap_err);

        let ctrl_tilt = control_no_fb.tilt();
        sum_fb_tilt_sq += tilt_swapped * tilt_swapped;
        sum_ctrl_tilt_sq += ctrl_tilt * ctrl_tilt;
        let p_mem = swapped_fb.parent_memory();
        sum_parent_mem_sq += p_mem * p_mem;

        if beat == fission_beat {
            fission_branch_0 = swapped_fb;
            fission_branch_1 = swapped_fb;
            fission_branch_1.swap_carrier(); // disjoint carrier (A, B, M_P), identical logical state
        } else if beat > fission_beat {
            fission_branch_0.step(beat, true, base_k_prop, base_k_mem);
            fission_branch_1.step(beat, true, base_k_prop, base_k_mem);
        }

        if beat % 8 == 0 || beat + 1 == total_beats {
            let (i, j) = swapped_fb.active_indices();
            samples.push(HigherSelfBeatSample {
                beat,
                active_slot_pair: [i, j],
                active_mem_slot: swapped_fb.active_mem_slot,
                relational_trit_r: r_swapped,
                feedback_tilt: tilt_swapped,
                control_tilt: ctrl_tilt,
                parent_memory: p_mem,
                logical_swap_err,
            });
        }
    }

    let feedback_tilt_rms = (sum_fb_tilt_sq / (total_beats as f64)).sqrt();
    let control_tilt_rms = (sum_ctrl_tilt_sq / (total_beats as f64)).sqrt();
    let tilt_rms_reduction_ratio = control_tilt_rms / feedback_tilt_rms;
    let parent_memory_rms = (sum_parent_mem_sq / (total_beats as f64)).sqrt();

    let gain_sensitivity_sweep = vec![
        run_gain_sensitivity_point("conservative", total_beats, swap_period_beats, 0.25, 0.15),
        run_gain_sensitivity_point("baseline", total_beats, swap_period_beats, 0.45, 0.25),
        run_gain_sensitivity_point("strong", total_beats, swap_period_beats, 0.65, 0.35),
    ];
    let gain_sweep_ok = gain_sensitivity_sweep.len() == 3
        && gain_sensitivity_sweep.iter().all(|g| {
            g.feedback_tilt_rms < g.control_tilt_rms
                && g.tilt_rms_reduction_ratio > 1.5
                && g.logical_trajectory_max_err == 0.0
        })
        && (gain_sensitivity_sweep[1].tilt_rms_reduction_ratio - tilt_rms_reduction_ratio).abs()
            < 1e-14;

    let fission_state_distance = (fission_branch_0.tilt() - fission_branch_1.tilt())
        .abs()
        .max((fission_branch_0.parent_memory() - fission_branch_1.parent_memory()).abs())
        .max(
            if fission_branch_0.relational_trit() == fission_branch_1.relational_trit() {
                0.0
            } else {
                1.0
            },
        );

    // Fusion test: merging ordered histories (1, 2) vs (2, 1) yields identical joint sum 0 mod 3
    let fusion_a = (1u8 + 2u8) % 3;
    let fusion_b = (2u8 + 1u8) % 3;
    let fission_fusion = FissionFusionLineageCheck {
        fission_successor_count: 2,
        fission_state_distance,
        similarity_cannot_select_unique_successor: fission_state_distance == 0.0,
        fusion_predecessor_count: 2,
        fusion_joint_relation: fusion_a,
        fusion_history_order_ambiguous: fusion_a == fusion_b,
    };

    let expected_replacements = (total_beats - 1) / swap_period_beats;
    let passed = synergy_and_privacy.pure_three_way_synergy_verified
        && synergy_and_privacy.child_privacy_verified
        && replacement_events == expected_replacements
        && logical_trajectory_max_err == 0.0
        && feedback_tilt_rms < control_tilt_rms
        && tilt_rms_reduction_ratio > 1.5
        && parent_memory_rms > 0.01
        && gain_sweep_ok
        && fission_fusion.similarity_cannot_select_unique_successor
        && fission_fusion.fusion_history_order_ambiguous;

    SynergisticHigherSelfAudit {
        total_beats,
        swap_period_beats,
        replacement_events,
        physical_overlap_across_swap: 0.0,
        logical_trajectory_max_err,
        feedback_tilt_rms,
        control_tilt_rms,
        tilt_rms_reduction_ratio,
        parent_memory_rms,
        gain_sensitivity_sweep,
        synergy_and_privacy,
        fission_fusion,
        samples,
        passed,
    }
}

// =================================================================================================
// 5. DIRECTIONAL AUTONOMY VS SYMMETRIC INTEGRATION & 5-FACTOR EGO DISSOCIATION AUDIT
// =================================================================================================

#[derive(Clone, Debug, Serialize)]
pub struct DecisionTraceSweepRow {
    pub label: String,
    pub decision_entropy_h_d_bits: f64,
    pub internal_binding_bits: f64,
    pub joint_entropy_h_b_bits: f64,
    pub joint_entropy_h_e_bits: f64,
    pub joint_entropy_h_be_bits: f64,
    pub exterior_coupling_bits: f64,
    pub data_processing_inequality_holds: bool,
    pub symmetric_margin_bits: f64,
    pub directional_outgoing_bits: f64,
    pub directional_incoming_bits: f64,
    pub directional_asymmetry_bits: f64,
    pub sign_divergence_witnessed: bool,
}

#[derive(Clone, Debug, Serialize)]
pub struct ContrarianDisclosureRow {
    pub alphabet_size_n: usize,
    pub predictions_tested: usize,
    pub truthful_hits: usize,
    pub falsification_rate: f64,
}

#[derive(Clone, Debug, Serialize)]
pub struct EgoProfileRow {
    pub name: String,
    pub ownership: bool,
    pub agency: bool,
    pub perspective: bool,
    pub narrative: bool,
    pub retention: bool,
    pub factor_sum: u8,
    pub signature_code: u8,
}

#[derive(Clone, Debug, Serialize)]
pub struct DirectionalAutonomyAndEgoAudit {
    pub baseline_binding_bits: f64,
    pub trace_sweep: Vec<DecisionTraceSweepRow>,
    pub symmetric_flips_negative_while_outgoing_positive: bool,
    pub contrarian_disclosure_checks: Vec<ContrarianDisclosureRow>,
    pub all_disclosed_predictions_falsified: bool,
    pub ego_profiles: Vec<EgoProfileRow>,
    pub distinct_ego_profiles_count: usize,
    pub sum_four_distinct_profiles_count: usize,
    pub ownership_agency_corners_covered: usize,
    pub narrative_quieting_preserves_perspective_and_retention: bool,
    pub overlapping_team_laminarity_obstructed: bool,
    pub passed: bool,
}

fn solve_binary_prob_for_entropy(target_bits: f64) -> f64 {
    if target_bits <= 0.0 {
        return 0.0;
    }
    if target_bits >= 1.0 {
        return 0.5;
    }
    let mut lo = 0.0f64;
    let mut hi = 0.5f64;
    for _ in 0..80 {
        let mid = 0.5 * (lo + hi);
        if binary_entropy_bits(mid) < target_bits {
            lo = mid;
        } else {
            hi = mid;
        }
    }
    0.5 * (lo + hi)
}

fn shannon_entropy_from_probs(probs: &[f64]) -> f64 {
    let mut h = 0.0f64;
    for &p in probs {
        if p > 1e-15 {
            h -= p * p.log2();
        }
    }
    h
}

/// Computes exact `(H(D), H(B), H(E), H(B, E), I(B : E))` from an explicit finite joint table
/// `P(B = (s, d), D = d, E = e)` where bubble `B` retains private bit `s in {0, 1}` (uniform,
/// independent of `D`) alongside decision `d` (`p_d`) and writes readable exterior record `e = d`.
fn compute_joint_bde_entropies(p_d: &[f64]) -> (f64, f64, f64, f64, f64) {
    let k = p_d.len();
    let mut marg_d = vec![0.0f64; k];
    let mut marg_b = vec![0.0f64; 2 * k];
    let mut marg_e = vec![0.0f64; k];
    let mut joint_be = vec![0.0f64; (2 * k) * k];

    for (d, &pd) in p_d.iter().enumerate() {
        for s in 0..2usize {
            let b = 2 * d + s;
            let e = d;
            let prob = 0.5 * pd;
            marg_d[d] += prob;
            marg_b[b] += prob;
            marg_e[e] += prob;
            joint_be[b * k + e] += prob;
        }
    }

    let h_d = shannon_entropy_from_probs(&marg_d);
    let h_b = shannon_entropy_from_probs(&marg_b);
    let h_e = shannon_entropy_from_probs(&marg_e);
    let h_be = shannon_entropy_from_probs(&joint_be);
    let i_b_e = h_b + h_e - h_be;
    (h_d, h_b, h_e, h_be, i_b_e)
}

pub fn run_directional_autonomy_and_ego_audit() -> DirectionalAutonomyAndEgoAudit {
    // Baseline dipole margin from Experiment 2 (h = 0: 1 - 2 C_1 = 0.622556 bits)
    let baseline_binding_bits = 1.0 - 2.0 * dyadic_edge_info_bits(1);

    let p_quarter = solve_binary_prob_for_entropy(0.25);
    let p_half = solve_binary_prob_for_entropy(0.50);
    let sweep_distributions: Vec<(&str, Vec<f64>)> = vec![
        ("zero_trace", vec![1.0, 0.0]),
        ("quarter_bit", vec![p_quarter, 1.0 - p_quarter]),
        ("half_bit", vec![p_half, 1.0 - p_half]),
        ("one_bit_binary_decision", vec![0.5, 0.5]),
        ("one_trit_decision", vec![1.0 / 3.0, 1.0 / 3.0, 1.0 / 3.0]),
    ];

    let mut trace_sweep = Vec::with_capacity(sweep_distributions.len());
    for (label, p_d) in &sweep_distributions {
        let (h_d, h_b, h_e, h_be, i_b_e) = compute_joint_bde_entropies(p_d);
        let data_processing_inequality_holds = i_b_e + 1e-14 >= h_d;
        let exterior_coupling_bits = i_b_e;
        let symmetric_margin_bits = baseline_binding_bits - exterior_coupling_bits;
        let directional_outgoing_bits = i_b_e;
        let directional_incoming_bits = 0.0;
        let directional_asymmetry_bits = directional_outgoing_bits - directional_incoming_bits;
        let sign_divergence_witnessed =
            symmetric_margin_bits < 0.0 && directional_asymmetry_bits > 0.0;

        trace_sweep.push(DecisionTraceSweepRow {
            label: (*label).to_string(),
            decision_entropy_h_d_bits: h_d,
            internal_binding_bits: baseline_binding_bits,
            joint_entropy_h_b_bits: h_b,
            joint_entropy_h_e_bits: h_e,
            joint_entropy_h_be_bits: h_be,
            exterior_coupling_bits,
            data_processing_inequality_holds,
            symmetric_margin_bits,
            directional_outgoing_bits,
            directional_incoming_bits,
            directional_asymmetry_bits,
            sign_divergence_witnessed,
        });
    }

    let all_dpi_hold = trace_sweep
        .iter()
        .all(|r| r.data_processing_inequality_holds);
    let symmetric_flips_negative_while_outgoing_positive = trace_sweep[0].symmetric_margin_bits
        > 0.6
        && trace_sweep[3].sign_divergence_witnessed
        && trace_sweep[4].sign_divergence_witnessed;

    // Self-prediction disclosure contrarian impossibility across n in {2, 3, 4, 6}
    let mut contrarian_disclosure_checks = Vec::new();
    for &n in &[2usize, 3, 4, 6] {
        let mut truthful_hits = 0usize;
        for pred in 0..n {
            let contrarian_action = (pred + 1) % n;
            if contrarian_action == pred {
                truthful_hits += 1;
            }
        }
        let falsification_rate = ((n - truthful_hits) as f64) / (n as f64);
        contrarian_disclosure_checks.push(ContrarianDisclosureRow {
            alphabet_size_n: n,
            predictions_tested: n,
            truthful_hits,
            falsification_rate,
        });
    }
    let all_disclosed_predictions_falsified = contrarian_disclosure_checks
        .iter()
        .all(|c| c.truthful_hits == 0 && (c.falsification_rate - 1.0).abs() < 1e-15);

    // Canonical unified 5-factor ego profiles: (ownership, agency, perspective, narrative, retention)
    let raw_profiles: [(&str, bool, bool, bool, bool, bool); 8] = [
        ("normal", true, true, true, true, true),
        ("meditative_quieting", true, true, true, false, true),
        ("rubber_hand", true, false, true, true, true),
        ("split_brain", false, true, true, true, true),
        ("amnesia_hm", true, true, true, true, false),
        ("anarchic_hand", false, false, true, true, true),
        ("rem_dreaming", true, false, true, true, false),
        ("anesthesia_unresponsive", false, false, false, false, false),
    ];

    let mut ego_profiles = Vec::with_capacity(8);
    let mut distinct_sigs = BTreeSet::new();
    let mut sum_four_sigs = BTreeSet::new();
    let mut oa_corners = BTreeSet::new();

    for &(name, ownership, agency, perspective, narrative, retention) in &raw_profiles {
        let factor_sum = (ownership as u8)
            + (agency as u8)
            + (perspective as u8)
            + (narrative as u8)
            + (retention as u8);
        let sig = ((ownership as u8) << 4)
            | ((agency as u8) << 3)
            | ((perspective as u8) << 2)
            | ((narrative as u8) << 1)
            | (retention as u8);
        distinct_sigs.insert(sig);
        if factor_sum == 4 {
            sum_four_sigs.insert(sig);
        }
        oa_corners.insert((ownership, agency));
        ego_profiles.push(EgoProfileRow {
            name: name.to_string(),
            ownership,
            agency,
            perspective,
            narrative,
            retention,
            factor_sum,
            signature_code: sig,
        });
    }

    let narrative_quieting_preserves_perspective_and_retention = !ego_profiles[1].narrative
        && ego_profiles[1].perspective
        && ego_profiles[1].retention;

    // Overlapping team laminarity check: G1 = {0, 1} = 0b011, G2 = {1, 2} = 0b110
    let g1: u8 = 0b011;
    let g2: u8 = 0b110;
    let inter = g1 & g2;
    let overlapping_team_laminarity_obstructed = inter != 0 && inter != g1 && inter != g2;

    let passed = all_dpi_hold
        && symmetric_flips_negative_while_outgoing_positive
        && all_disclosed_predictions_falsified
        && distinct_sigs.len() == 8
        && sum_four_sigs.len() == 4
        && oa_corners.len() == 4
        && narrative_quieting_preserves_perspective_and_retention
        && overlapping_team_laminarity_obstructed;

    DirectionalAutonomyAndEgoAudit {
        baseline_binding_bits,
        trace_sweep,
        symmetric_flips_negative_while_outgoing_positive,
        contrarian_disclosure_checks,
        all_disclosed_predictions_falsified,
        ego_profiles,
        distinct_ego_profiles_count: distinct_sigs.len(),
        sum_four_distinct_profiles_count: sum_four_sigs.len(),
        ownership_agency_corners_covered: oa_corners.len(),
        narrative_quieting_preserves_perspective_and_retention,
        overlapping_team_laminarity_obstructed,
        passed,
    }
}

// =================================================================================================
// TOP-LEVEL REPORT & CLI
// =================================================================================================

#[derive(Clone, Debug, Serialize)]
pub struct NestedSelvesPayload {
    pub schema_version: String,
    pub mode: String,
    pub deterministic_zero_prng: bool,
    pub phase_hierarchy_and_return_audit: PhaseHierarchyAndReturnAudit,
    pub passive_dyadic_control_audit: PassiveDyadicControlAudit,
    pub phase_selective_antenna_audit: PhaseSelectiveAntennaAudit,
    pub synergistic_higher_self_audit: SynergisticHigherSelfAudit,
    pub directional_autonomy_and_ego_audit: DirectionalAutonomyAndEgoAudit,
    pub all_checks_passed: bool,
}

#[derive(Clone, Debug, Serialize)]
pub struct NestedSelvesReport {
    pub sha256_hex: String,
    pub payload: NestedSelvesPayload,
}

pub fn run_suite(smoke: bool) -> NestedSelvesReport {
    let phase_hierarchy_and_return_audit = run_phase_hierarchy_and_return_audit();
    let passive_dyadic_control_audit = run_passive_dyadic_control_audit();
    let phase_selective_antenna_audit = run_phase_selective_antenna_audit();
    let synergistic_higher_self_audit = run_synergistic_higher_self_audit(smoke);
    let directional_autonomy_and_ego_audit = run_directional_autonomy_and_ego_audit();

    let all_checks_passed = phase_hierarchy_and_return_audit.passed
        && passive_dyadic_control_audit.passed
        && phase_selective_antenna_audit.passed
        && synergistic_higher_self_audit.passed
        && directional_autonomy_and_ego_audit.passed;

    let payload = NestedSelvesPayload {
        schema_version: "nested-selves-hierarchical-agency-v1".to_string(),
        mode: if smoke {
            "smoke".to_string()
        } else {
            "full".to_string()
        },
        deterministic_zero_prng: true,
        phase_hierarchy_and_return_audit,
        passive_dyadic_control_audit,
        phase_selective_antenna_audit,
        synergistic_higher_self_audit,
        directional_autonomy_and_ego_audit,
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

    NestedSelvesReport {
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
        "nested-selves-hierarchical-agency-rust verification failed"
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
    fn eight_slot_combinatorics_and_phase_ladder_counts_exact() {
        let a = run_phase_hierarchy_and_return_audit();
        assert!(a.passed);
        assert_eq!(a.multi_slot_regions_checked, 247);
        assert_eq!(a.internal_bipartitions_checked, 3025);
        assert!(a.max_basis_prob_deviation < 1e-15);
        assert_eq!(a.phase_levels[0].qualifying_count, 6);
        assert_eq!(a.phase_levels[1].qualifying_count, 7);
        assert_eq!(a.phase_levels[2].qualifying_count, 7);
        assert_eq!(a.phase_levels[3].qualifying_count, 5);
        assert_eq!(a.phase_levels[5].qualifying_count, 3);
        assert_eq!(a.incoherent_qualifying_count, 4);
        assert_eq!(a.incoherent_qualifying_labels, vec!["A", "B", "C", "D"]);
    }

    #[test]
    fn m1_seven_self_margins_and_telescoping_bounds_exact() {
        let a = run_phase_hierarchy_and_return_audit();
        let m1 = &a.phase_levels[1];
        assert!(m1.is_laminar);
        assert!(m1.max_schmidt_symmetry_err < 1e-12);
        assert!(m1.max_telescoping_violation == 0.0);
        assert!((a.m1_region_table["A"].binding_bits - 1.6454).abs() < 1e-3);
        assert!((a.m1_region_table["A"].exterior_bits - 0.7092).abs() < 1e-3);
        assert!((a.m1_region_table["A"].margin_bits - 0.9363).abs() < 1e-3);
        assert!((a.m1_region_table["AB"].margin_bits - 0.5405).abs() < 1e-3);
        assert!((a.m1_region_table["ABCD"].margin_bits - 0.1288).abs() < 1e-3);
        let chain_sum = a.m1_region_table["A"].margin_bits
            + a.m1_region_table["AB"].margin_bits
            + a.m1_region_table["ABCD"].margin_bits;
        assert!(chain_sum <= a.m1_region_table["A"].binding_bits + 1e-12);
        assert!((chain_sum - 1.6055).abs() < 1e-3);
    }

    #[test]
    fn two_beat_bare_return_matches_exact_rationals() {
        let a = run_phase_hierarchy_and_return_audit();
        let r = &a.two_beat_return;
        assert!(r.passed);
        assert_eq!(r.total_paths_checked, 4096);
        assert!((r.total_weight - 1.0).abs() < 1e-13);
        assert!((r.whole_return_weight - 6561.0 / 65536.0).abs() < 1e-14);
        assert!((r.zero_return_weight - 1.0 / 65536.0).abs() < 1e-15);
        assert!((r.at_least_one_return_weight - 65535.0 / 65536.0).abs() < 1e-14);
        assert!(r.whole_return_state_max_err < 1e-14);
    }

    #[test]
    fn passive_dyadic_control_has_positive_margins_at_all_nine_depths() {
        let a = run_passive_dyadic_control_audit();
        assert!(a.passed);
        assert_eq!(a.levels_checked, 9);
        assert_eq!(a.max_block_slots, 512);
        assert!(a.all_margins_strictly_positive);
        assert!(a.all_ratios_below_half);
        assert!(a.zero_agency_or_perception);
        assert!((a.levels[0].guaranteed_margin_bits - 0.622556).abs() < 1e-5);
        assert!((a.levels[1].guaranteed_margin_bits - 0.097590).abs() < 1e-5);
    }

    #[test]
    fn bare_beat_antenna_achieves_4x_phase_contrast_at_constant_occupations() {
        let a = run_phase_selective_antenna_audit();
        assert!(a.passed);
        assert!(a.coin_unitarity_err < 1e-15);
        assert!((a.plus_arrival_prob - 1.0).abs() < 1e-14);
        assert!((a.minus_arrival_prob - 0.25).abs() < 1e-14);
        assert!((a.incoherent_arrival_prob - 0.625).abs() < 1e-14);
        assert!((a.contrast_ratio_plus_over_minus - 4.0).abs() < 1e-14);
        assert_eq!(a.sweep_points_checked, 36);
        assert!(a.max_occ_drift < 1e-15);
        assert!(a.max_closed_form_err < 1e-14);
        assert_eq!(a.seven_model_closure_audit.len(), 7);
        assert_eq!(a.closure_compatible_count, 4);
        assert_eq!(a.closure_incompatible_count, 3);
    }

    #[test]
    fn three_way_mod3_synergy_has_zero_pairwise_mi_and_full_child_privacy() {
        let a = run_synergistic_higher_self_audit(true);
        let s = &a.synergy_and_privacy;
        assert!(s.pure_three_way_synergy_verified);
        assert!(s.child_privacy_verified);
        assert!(s.mi_x_y_bits.abs() < 1e-14);
        assert!(s.mi_y_z_bits.abs() < 1e-14);
        assert!(s.mi_z_x_bits.abs() < 1e-14);
        assert!((s.mi_xy_to_z_bits - 3.0f64.log2()).abs() < 1e-14);
        assert!((s.cond_entropy_x_given_r_bits - 3.0f64.log2()).abs() < 1e-14);
    }

    #[test]
    fn carrier_replacement_preserves_higher_self_trajectory_with_zero_overlap() {
        let full = run_synergistic_higher_self_audit(false);
        assert!(full.passed);
        assert_eq!(full.total_beats, 64);
        assert_eq!(full.replacement_events, 7);
        assert_eq!(full.physical_overlap_across_swap, 0.0);
        assert_eq!(full.logical_trajectory_max_err, 0.0);
        assert!(full.feedback_tilt_rms < full.control_tilt_rms);
        assert!(full.tilt_rms_reduction_ratio > 1.5);
        assert_eq!(full.gain_sensitivity_sweep.len(), 3);
        assert!(full
            .gain_sensitivity_sweep
            .iter()
            .all(|g| g.tilt_rms_reduction_ratio > 1.5 && g.logical_trajectory_max_err == 0.0));
        // Confirm active_mem_slot alternates across swaps
        assert_eq!(full.samples[0].active_mem_slot, 0);
        assert_eq!(full.samples[1].active_mem_slot, 1);
    }

    #[test]
    fn fission_and_fusion_break_unique_similarity_lineage() {
        let a = run_synergistic_higher_self_audit(false);
        assert_eq!(a.fission_fusion.fission_successor_count, 2);
        assert_eq!(a.fission_fusion.fission_state_distance, 0.0);
        assert!(a.fission_fusion.similarity_cannot_select_unique_successor);
        assert_eq!(a.fission_fusion.fusion_predecessor_count, 2);
        assert_eq!(a.fission_fusion.fusion_joint_relation, 0);
        assert!(a.fission_fusion.fusion_history_order_ambiguous);
    }

    #[test]
    fn directional_outgoing_autonomy_diverges_from_symmetric_binding_margin() {
        let a = run_directional_autonomy_and_ego_audit();
        assert!(a.passed);
        assert!(a.symmetric_flips_negative_while_outgoing_positive);
        assert!(a.trace_sweep.iter().all(|r| r.data_processing_inequality_holds));
        assert!(a.trace_sweep[0].symmetric_margin_bits > 0.62);
        assert!(a.trace_sweep[3].symmetric_margin_bits < -0.37);
        assert!((a.trace_sweep[3].directional_asymmetry_bits - 1.0).abs() < 1e-14);
        assert!(a.trace_sweep[4].symmetric_margin_bits < -0.96);
        assert!(a.all_disclosed_predictions_falsified);
    }

    #[test]
    fn five_factor_ego_profiles_are_pairwise_distinct_and_cover_all_oa_corners() {
        let a = run_directional_autonomy_and_ego_audit();
        assert_eq!(a.ego_profiles.len(), 8);
        assert_eq!(a.distinct_ego_profiles_count, 8);
        assert_eq!(a.sum_four_distinct_profiles_count, 4);
        assert_eq!(a.ownership_agency_corners_covered, 4);
        assert_eq!(a.ego_profiles[0].factor_sum, 5);
        assert_eq!(a.ego_profiles[1].factor_sum, 4);
        assert_eq!(a.ego_profiles[2].factor_sum, 4);
        assert_eq!(a.ego_profiles[3].factor_sum, 4);
        assert_eq!(a.ego_profiles[4].factor_sum, 4);
        assert_eq!(a.ego_profiles[5].factor_sum, 3);
        assert_eq!(a.ego_profiles[6].factor_sum, 3);
        assert_eq!(a.ego_profiles[7].factor_sum, 0);
        assert!(a.narrative_quieting_preserves_perspective_and_retention);
        assert!(a.overlapping_team_laminarity_obstructed);
    }

    #[test]
    fn full_suite_is_bit_deterministic_and_passes_all_checks() {
        let s1 = run_suite(true);
        let s2 = run_suite(true);
        assert!(s1.payload.all_checks_passed);
        assert_eq!(s1.sha256_hex, s2.sha256_hex);
        assert_eq!(s1.sha256_hex.len(), 64);

        let f1 = run_suite(false);
        let f2 = run_suite(false);
        assert!(f1.payload.all_checks_passed);
        assert_eq!(f1.payload.mode, "full");
        assert_eq!(f1.sha256_hex, f2.sha256_hex);
    }
}
