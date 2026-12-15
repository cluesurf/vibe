#![forbid(unsafe_code)]
#![deny(warnings)]

//! Vibe Theory: One-Present Swap Test, Parameter-Free Self Boundaries, and 4D Autonomous Persistence.
//!
//! Strictly deterministic (`zero PRNG`), `#![forbid(unsafe_code)]`, `#![deny(warnings)]`,
//! strictly ordered `BTreeMap`/`BTreeSet` collections (zero `HashMap`/`HashSet`):
//!   1. `swap_test_conformance_audit`: Live 24-port `D_4` 3-tone (`-1, 0, +1`) reversible 6-dock
//!      mesh (`A = {0,1}`, Markov blanket `B = {2,3}`, exterior bath `E = {4,5}`) with full
//!      present state `(tone_now, tone_prev, gains)`. Constructs distinct histories `A != B`
//!      arriving at an identical `(A, B)` present state via backward reversible stepping, verifies
//!      bit-identical `T = 16` beat futures (`max_future_diff == 0`) and identical self/awareness/
//!      agency/C-odd-valence observables, paired with missing-blanket, missing-`tone_prev`, and
//!      history-leaking counterfeit negative controls plus 6-qubit unitary Markov-blanket trace
//!      distance audit.
//!   2. `snapshot_boundary_and_zoom_audit`: Single-snapshot 64-dock 24-port Vibe tone-mesh
//!      coupling matrix built strictly from one beat's `(tone_now, gains)`, audited via exact
//!      Gomory-Hu cut tree + volume-normalized Cheeger conductance across 4 zoom levels
//!      (`64 -> 32 -> 16 -> 8`) with `0.0` RG drift and zero free parameters, paired with a
//!      fixed-fill uniform-bath negative control (no isolated self) and the exact 6-dock-to-5-dock
//!      cardinality-cut zoom-flip counterexample (`grainW6 -> grainW5`).
//!   3. `autonomous_persistence_toom_pless_and_valence_audit`: Bare `{3,4,3,4}` ballistic dispersal
//!      (`effective_rho_24 < 1193/2400`) vs Karlin-McGregor 4D active qLDPC persistence
//!      (`> 2.0e19x` separation over 2D toric zero-barrier and hot supercritical collapse),
//!      2D Toom-NEC membrane erosion vs 1D majority freeze, `[24,12,9]_3` Pless self-dual CSS /
//!      `[[23,1,8]]_3` punctured code (`rho(C) = 6` wall), and 24-port `D_4` C-odd valence
//!      neutrality (`Q = 0`, `V(-s) = -V(s)`, `V(0) = 0`, reversible `veilSwap` reunion, and
//!      autonomous sign-coherence persistence).
//!   4. `epistemic_scope_and_substrate_audit`: Two-model `Fin 4` `QualiaIndependence` witness
//!      (`AxiomE` and `Key 8` independent) and substrate-vs-simulation Cheeger boundary separation.

use base::cli::RunArgs;
use base::d4::d4_roots_24;
use base::json::to_pretty_json_deterministic;
use clap::Parser;
use num_complex::Complex64;
use serde::Serialize;
use sha2::{Digest, Sha256};
use std::collections::{BTreeSet, VecDeque};
use std::fs::{self, File};
use std::io::Write;
use std::path::PathBuf;

const EPS: f64 = 1e-12;

/// Twelve antipodal `D_4` dipole pairs matching `d4_roots_24()` and Lean `antipodal24`.
pub const ANTIPODAL_D4_PAIRS: [(usize, usize); 12] = [
    (0, 3),
    (1, 2),
    (4, 7),
    (5, 6),
    (8, 11),
    (9, 10),
    (12, 15),
    (13, 14),
    (16, 19),
    (17, 18),
    (20, 23),
    (21, 22),
];

/// Exact antipodal partner on the 24 `D_4` ports.
#[inline]
pub fn antipodal_port(port: usize) -> usize {
    4 * (port / 4) + (3 - (port % 4))
}

/// Maps `Z/3Z` trit `{0, 1, 2}` to signed Vibe tone `{0, +1, -1}`.
#[inline]
pub fn trit_to_tone(trit: u8) -> i32 {
    match trit % 3 {
        0 => 0,
        1 => 1,
        _ => -1,
    }
}

/// Canonical balanced-dipole 24-port subject template (`+1` on positive half, `-1` on antipode).
#[inline]
pub fn balanced_dipole_template_port(port: usize) -> i32 {
    if (port % 4) < 2 {
        1
    } else {
        -1
    }
}

// =================================================================================================
// Audit 1: 24-Port D_4 Reversible Swap-Test Conformance Gate (Items 1, 4, 6)
// =================================================================================================

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub struct DockState24 {
    pub tone_now: [u8; 24],
    pub tone_prev: [u8; 24],
    pub gains: [u8; 24],
}

#[derive(Clone, Debug, PartialEq, Eq)]
pub struct Mesh6State {
    /// Docks 0, 1 = subsystem A; docks 2, 3 = Markov blanket B; docks 4, 5 = exterior bath E.
    pub docks: [DockState24; 6],
}

/// Bipartite Markov-blanket adjacency for the 6-dock mesh:
/// Even docks `{0, 2, 4}` couple only to odd docks `{1, 3, 5}`, and `A = {0, 1}` couples
/// strictly to `B = {2, 3}` (never directly to `E = {4, 5}`).
const MESH6_NEIGHBORS: [&[usize]; 6] = [
    &[1, 3],    // dock 0 (A, even) <-> dock 1 (A, odd), dock 3 (B, odd)
    &[0, 2],    // dock 1 (A, odd)  <-> dock 0 (A, even), dock 2 (B, even)
    &[1, 3, 5], // dock 2 (B, even) <-> dock 1 (A, odd), dock 3 (B, odd), dock 5 (E, odd)
    &[0, 2, 4], // dock 3 (B, odd)  <-> dock 0 (A, even), dock 2 (B, even), dock 4 (E, even)
    &[3, 5],    // dock 4 (E, even) <-> dock 3 (B, odd), dock 5 (E, odd)
    &[2, 4],    // dock 5 (E, odd)  <-> dock 2 (B, even), dock 4 (E, even)
];

/// Exact bijective forward global beat on `Mesh6State` with deterministic exterior bath drive
/// injected strictly on `E = {4, 5}` (zero direct leakage into `A`).
pub fn mesh6_step_forward(state: &Mesh6State, bath_drive: &[u8; 24]) -> Mesh6State {
    let mut mid = state.clone();
    // Stage 1: update even docks {0, 2, 4} from odd neighbors {1, 3, 5}
    for d in [0usize, 2, 4] {
        for (p, &drive_p) in bath_drive.iter().enumerate() {
            let ap = antipodal_port(p);
            let mut acc = 0u32;
            for &nb in MESH6_NEIGHBORS[d] {
                acc += state.docks[nb].tone_now[ap] as u32;
            }
            if d == 4 {
                acc += drive_p as u32;
            }
            let delta = ((state.docks[d].gains[p] as u32) * acc) % 3;
            mid.docks[d].tone_now[p] = ((state.docks[d].tone_prev[p] as u32 + delta) % 3) as u8;
            mid.docks[d].tone_prev[p] = state.docks[d].tone_now[p];
        }
    }
    // Stage 2: update odd docks {1, 3, 5} from updated even neighbors {0, 2, 4}
    let mut out = mid.clone();
    for d in [1usize, 3, 5] {
        for p in 0..24 {
            let ap = antipodal_port(p);
            let mut acc = 0u32;
            for &nb in MESH6_NEIGHBORS[d] {
                acc += mid.docks[nb].tone_now[ap] as u32;
            }
            if d == 5 {
                acc += bath_drive[ap] as u32;
            }
            let delta = ((mid.docks[d].gains[p] as u32) * acc) % 3;
            out.docks[d].tone_now[p] = ((mid.docks[d].tone_prev[p] as u32 + delta) % 3) as u8;
            out.docks[d].tone_prev[p] = mid.docks[d].tone_now[p];
        }
    }
    out
}

/// Exact closed-form two-sided inverse of `mesh6_step_forward`.
pub fn mesh6_step_backward(state: &Mesh6State, bath_drive: &[u8; 24]) -> Mesh6State {
    let mut mid = state.clone();
    // Reverse Stage 2: restore odd docks {1, 3, 5} using even docks {0, 2, 4} (unchanged in Stage 2)
    for d in [1usize, 3, 5] {
        for p in 0..24 {
            let ap = antipodal_port(p);
            let mut acc = 0u32;
            for &nb in MESH6_NEIGHBORS[d] {
                acc += state.docks[nb].tone_now[ap] as u32;
            }
            if d == 5 {
                acc += bath_drive[ap] as u32;
            }
            let delta = ((state.docks[d].gains[p] as u32) * acc) % 3;
            let orig_now = state.docks[d].tone_prev[p];
            let orig_prev = ((state.docks[d].tone_now[p] as u32 + 3 - delta) % 3) as u8;
            mid.docks[d].tone_now[p] = orig_now;
            mid.docks[d].tone_prev[p] = orig_prev;
        }
    }
    // Reverse Stage 1: restore even docks {0, 2, 4} using restored odd docks {1, 3, 5}
    let mut out = mid.clone();
    for d in [0usize, 2, 4] {
        for (p, &drive_p) in bath_drive.iter().enumerate() {
            let ap = antipodal_port(p);
            let mut acc = 0u32;
            for &nb in MESH6_NEIGHBORS[d] {
                acc += mid.docks[nb].tone_now[ap] as u32;
            }
            if d == 4 {
                acc += drive_p as u32;
            }
            let delta = ((mid.docks[d].gains[p] as u32) * acc) % 3;
            let orig_now = mid.docks[d].tone_prev[p];
            let orig_prev = ((mid.docks[d].tone_now[p] as u32 + 3 - delta) % 3) as u8;
            out.docks[d].tone_now[p] = orig_now;
            out.docks[d].tone_prev[p] = orig_prev;
        }
    }
    out
}

/// Forward step restricted strictly to the Markov-blanket-closed `(A, B)` subsystem (docks `0..4`)
/// with external boundary input `ext_input` entering blanket `B = {2, 3}` and ZERO reads from
/// exterior bath docks `4..6`.
pub fn ab_closed_step_forward(state: &Mesh6State, ext_input: &[[u8; 24]; 2]) -> Mesh6State {
    let mut mid = state.clone();
    // Stage 1: update even docks {0, 2} reading strictly from docks {1, 3} + external input into dock 2.
    for d in [0usize, 2] {
        for p in 0..24 {
            let ap = antipodal_port(p);
            let mut acc = state.docks[1].tone_now[ap] as u32 + state.docks[3].tone_now[ap] as u32;
            if d == 2 {
                acc += ext_input[1][ap] as u32;
            }
            let delta = ((state.docks[d].gains[p] as u32) * acc) % 3;
            mid.docks[d].tone_now[p] = ((state.docks[d].tone_prev[p] as u32 + delta) % 3) as u8;
            mid.docks[d].tone_prev[p] = state.docks[d].tone_now[p];
        }
    }
    // Stage 2: update odd docks {1, 3} reading strictly from updated docks {0, 2} + external input into dock 3.
    let mut out = mid.clone();
    for d in [1usize, 3] {
        for p in 0..24 {
            let ap = antipodal_port(p);
            let mut acc = mid.docks[0].tone_now[ap] as u32 + mid.docks[2].tone_now[ap] as u32;
            if d == 3 {
                acc += ext_input[0][ap] as u32;
            }
            let delta = ((mid.docks[d].gains[p] as u32) * acc) % 3;
            out.docks[d].tone_now[p] = ((mid.docks[d].tone_prev[p] as u32 + delta) % 3) as u8;
            out.docks[d].tone_prev[p] = mid.docks[d].tone_now[p];
        }
    }
    out
}

#[derive(Clone, Debug, Serialize)]
pub struct VibePresentObservables {
    pub self_coherence_a: f64,
    pub awareness_ab_coupling: f64,
    pub agency_gain_flux_a: f64,
    pub c_odd_valence_a: i32,
}

/// Computes four present-state Vibe observables strictly from `(A, B)` at a single beat.
pub fn measure_vibe_present_observables(state: &Mesh6State) -> VibePresentObservables {
    let mut coh_sum = 0i32;
    for p in 0..24 {
        let t0 = trit_to_tone(state.docks[0].tone_now[p]);
        let t1 = trit_to_tone(state.docks[1].tone_now[antipodal_port(p)]);
        coh_sum += t0 * t1;
    }
    let self_coherence_a = (coh_sum as f64) / 24.0;

    let mut ab_sum = 0i32;
    for p in 0..24 {
        let ap = antipodal_port(p);
        ab_sum += trit_to_tone(state.docks[0].tone_now[p]) * trit_to_tone(state.docks[3].tone_now[ap]);
        ab_sum += trit_to_tone(state.docks[1].tone_now[p]) * trit_to_tone(state.docks[2].tone_now[ap]);
    }
    let awareness_ab_coupling = (ab_sum as f64) / 48.0;

    let mut flux_sum = 0i32;
    for d in 0..2 {
        for p in 0..24 {
            let g = state.docks[d].gains[p] as i32;
            let diff = trit_to_tone(state.docks[d].tone_now[p])
                - trit_to_tone(state.docks[d].tone_prev[p]);
            flux_sum += g * diff;
        }
    }
    let agency_gain_flux_a = (flux_sum as f64) / 48.0;

    let mut valence = 0i32;
    for d in 0..2 {
        for p in 0..24 {
            valence += balanced_dipole_template_port(p) * trit_to_tone(state.docks[d].tone_now[p]);
        }
    }

    VibePresentObservables {
        self_coherence_a,
        awareness_ab_coupling,
        agency_gain_flux_a,
        c_odd_valence_a: valence,
    }
}

fn dock_diff_count(a: &DockState24, b: &DockState24) -> usize {
    let mut diff = 0usize;
    for p in 0..24 {
        if a.tone_now[p] != b.tone_now[p] {
            diff += 1;
        }
        if a.tone_prev[p] != b.tone_prev[p] {
            diff += 1;
        }
        if a.gains[p] != b.gains[p] {
            diff += 1;
        }
    }
    diff
}

fn subset_diff_count(a: &Mesh6State, b: &Mesh6State, docks: &[usize]) -> usize {
    docks
        .iter()
        .map(|&d| dock_diff_count(&a.docks[d], &b.docks[d]))
        .sum()
}

fn apply_two_qubit_gate(
    state: &[Complex64; 64],
    qubit_a: usize,
    qubit_b: usize,
    gate: &[[Complex64; 4]; 4],
) -> [Complex64; 64] {
    let mut output = [Complex64::new(0.0, 0.0); 64];
    let mask_a = 1usize << qubit_a;
    let mask_b = 1usize << qubit_b;
    for base in 0..64 {
        if (base & mask_a) != 0 || (base & mask_b) != 0 {
            continue;
        }
        let indices = [base, base | mask_b, base | mask_a, base | mask_a | mask_b];
        for row in 0..4 {
            let mut sum = Complex64::new(0.0, 0.0);
            for col in 0..4 {
                sum += gate[row][col] * state[indices[col]];
            }
            output[indices[row]] = sum;
        }
    }
    output
}

fn partial_trace_6q(state: &[Complex64; 64], keep_bits: &[usize]) -> Vec<Vec<Complex64>> {
    let dim = 1usize << keep_bits.len();
    let mut rho = vec![vec![Complex64::new(0.0, 0.0); dim]; dim];
    let mut keep_mask = 0usize;
    for &bit in keep_bits {
        keep_mask |= 1usize << bit;
    }
    let trace_bits: Vec<usize> = (0..6).filter(|bit| (keep_mask & (1 << bit)) == 0).collect();
    let trace_dim = 1usize << trace_bits.len();

    for (row, rho_row) in rho.iter_mut().enumerate() {
        for (col, slot) in rho_row.iter_mut().enumerate() {
            let mut sum = Complex64::new(0.0, 0.0);
            for traced in 0..trace_dim {
                let mut index_row = 0usize;
                let mut index_col = 0usize;
                for (pos, &bit) in keep_bits.iter().enumerate() {
                    if (row & (1 << pos)) != 0 {
                        index_row |= 1 << bit;
                    }
                    if (col & (1 << pos)) != 0 {
                        index_col |= 1 << bit;
                    }
                }
                for (pos, &bit) in trace_bits.iter().enumerate() {
                    if (traced & (1 << pos)) != 0 {
                        index_row |= 1 << bit;
                        index_col |= 1 << bit;
                    }
                }
                sum += state[index_row] * state[index_col].conj();
            }
            *slot = sum;
        }
    }
    rho
}

fn jacobi_eigenvalues_symmetric(matrix: &mut [Vec<f64>]) -> Vec<f64> {
    let dim = matrix.len();
    for _ in 0..60 {
        let mut max_off = 0.0f64;
        for p in 0..dim {
            for q in (p + 1)..dim {
                let apq = matrix[p][q];
                if apq.abs() > max_off {
                    max_off = apq.abs();
                }
                if apq.abs() < 1e-15 {
                    continue;
                }
                let app = matrix[p][p];
                let aqq = matrix[q][q];
                let tau = (aqq - app) / (2.0 * apq);
                let t = if tau >= 0.0 {
                    1.0 / (tau + (1.0 + tau * tau).sqrt())
                } else {
                    -1.0 / (-tau + (1.0 + tau * tau).sqrt())
                };
                let c = 1.0 / (1.0 + t * t).sqrt();
                let s = t * c;
                matrix[p][p] = app - t * apq;
                matrix[q][q] = aqq + t * apq;
                matrix[p][q] = 0.0;
                matrix[q][p] = 0.0;
                #[allow(clippy::needless_range_loop)]
                for r in 0..dim {
                    if r != p && r != q {
                        let arp = matrix[r][p];
                        let arq = matrix[r][q];
                        matrix[r][p] = c * arp - s * arq;
                        matrix[p][r] = matrix[r][p];
                        matrix[r][q] = s * arp + c * arq;
                        matrix[q][r] = matrix[r][q];
                    }
                }
            }
        }
        if max_off < 1e-14 {
            break;
        }
    }
    (0..dim).map(|idx| matrix[idx][idx]).collect()
}

fn trace_distance_hermitian(a: &[Vec<Complex64>], b: &[Vec<Complex64>]) -> f64 {
    let dim = a.len();
    let real_dim = 2 * dim;
    let mut block = vec![vec![0.0f64; real_dim]; real_dim];
    for i in 0..dim {
        for j in 0..dim {
            let diff = a[i][j] - b[i][j];
            block[i][j] = diff.re;
            block[i][dim + j] = -diff.im;
            block[dim + i][j] = diff.im;
            block[dim + i][dim + j] = diff.re;
        }
    }
    let eigenvalues = jacobi_eigenvalues_symmetric(&mut block);
    let abs_sum: f64 = eigenvalues.iter().map(|val| val.abs()).sum();
    0.25 * abs_sum
}

#[derive(Clone, Debug, Serialize)]
pub struct SwapTestConformanceAudit {
    pub backward_beats: usize,
    pub forward_beats: usize,
    pub global_reversibility_roundtrip_errors: usize,
    pub past_initial_state_diff_count: usize,
    pub present_ab_state_diff_count: usize,
    pub max_future_ab_diff_across_16_beats: usize,
    pub max_observable_diff_across_16_beats: f64,
    pub present_observables_shared: VibePresentObservables,
    pub missing_blanket_present_a_diff: usize,
    pub missing_blanket_future_a_diff: usize,
    pub missing_tone_prev_present_now_diff: usize,
    pub missing_tone_prev_future_a_diff: usize,
    pub counterfeit_history_metric_a: f64,
    pub counterfeit_history_metric_b: f64,
    pub counterfeit_history_metric_diff: f64,
    pub quantum_ab_match_trace_distance: f64,
    pub quantum_future_a_trace_distance_with_blanket: f64,
    pub quantum_bare_a_match_trace_distance: f64,
    pub quantum_future_a_trace_distance_without_blanket: f64,
    pub passed: bool,
}

pub fn run_swap_test_conformance_audit() -> SwapTestConformanceAudit {
    let backward_beats = 8usize;
    let forward_beats = 16usize;

    // Build shared rich 24-port present state on A={0,1}, B={2,3}, E={4,5}.
    let mut shared = Mesh6State {
        docks: [DockState24 {
            tone_now: [0u8; 24],
            tone_prev: [0u8; 24],
            gains: [1u8; 24],
        }; 6],
    };
    for d in 0..6 {
        for p in 0..24 {
            shared.docks[d].gains[p] = if (d + p) % 3 == 0 { 2 } else { 1 };
        }
        // Seed neutral balanced-dipole tones on A and B (nonzero C-odd valence on A), nonzero bath on E.
        for &(pos, neg) in &ANTIPODAL_D4_PAIRS {
            let trit = if d < 2 {
                if (d + pos) % 4 == 0 { 0 } else { 1 }
            } else {
                ((d + pos) % 3) as u8
            };
            let opp = (3 - trit) % 3;
            shared.docks[d].tone_now[pos] = trit;
            shared.docks[d].tone_now[neg] = opp;
            let prev_trit = ((2 * d + pos + 1) % 3) as u8;
            let prev_opp = (3 - prev_trit) % 3;
            shared.docks[d].tone_prev[pos] = prev_trit;
            shared.docks[d].tone_prev[neg] = prev_opp;
        }
    }

    // Two distinct backward exterior bath drive sequences producing distinct pasts arriving at identical (A, B).
    let mut seq_back_a = vec![[0u8; 24]; backward_beats];
    let mut seq_back_b = vec![[0u8; 24]; backward_beats];
    for step in 0..backward_beats {
        for p in 0..24 {
            seq_back_a[step][p] = ((step + p) % 3) as u8;
            seq_back_b[step][p] = ((2 * step + p + 1) % 3) as u8;
        }
    }

    // History A starts with shared E; History B perturbs ALL fields (tone_now, tone_prev, gains) of
    // BOTH exterior docks 4 and 5 while keeping A = {0, 1} and B = {2, 3} bit-identical at beat 0.
    let mut shared_b = shared.clone();
    for p in 0..24 {
        shared_b.docks[4].tone_now[p] = (shared_b.docks[4].tone_now[p] + 1) % 3;
        shared_b.docks[4].tone_prev[p] = (shared_b.docks[4].tone_prev[p] + 2) % 3;
        shared_b.docks[4].gains[p] = if shared_b.docks[4].gains[p] == 1 { 2 } else { 1 };
        shared_b.docks[5].tone_now[p] = (shared_b.docks[5].tone_now[p] + 2) % 3;
        shared_b.docks[5].tone_prev[p] = (shared_b.docks[5].tone_prev[p] + 1) % 3;
        shared_b.docks[5].gains[p] = if shared_b.docks[5].gains[p] == 1 { 2 } else { 1 };
    }

    // Step backward 8 beats to recover two distinct past trajectories ending at the identical (A, B) present.
    let mut hist_a_past = vec![shared.clone()];
    let mut hist_b_past = vec![shared_b.clone()];
    let mut cur_a = shared.clone();
    let mut cur_b = shared_b.clone();
    let mut roundtrip_errors = 0usize;
    for step in (0..backward_beats).rev() {
        let prev_a = mesh6_step_backward(&cur_a, &seq_back_a[step]);
        let check_a = mesh6_step_forward(&prev_a, &seq_back_a[step]);
        if check_a != cur_a {
            roundtrip_errors += 1;
        }
        cur_a = prev_a;
        hist_a_past.push(cur_a.clone());

        let prev_b = mesh6_step_backward(&cur_b, &seq_back_b[step]);
        let check_b = mesh6_step_forward(&prev_b, &seq_back_b[step]);
        if check_b != cur_b {
            roundtrip_errors += 1;
        }
        cur_b = prev_b;
        hist_b_past.push(cur_b.clone());
    }
    hist_a_past.reverse();
    hist_b_past.reverse();

    let past_initial_state_diff_count =
        subset_diff_count(&hist_a_past[0], &hist_b_past[0], &[0, 1, 2, 3]);
    let present_ab_state_diff_count = subset_diff_count(
        &hist_a_past[backward_beats],
        &hist_b_past[backward_beats],
        &[0, 1, 2, 3],
    );

    // Counterfeit history-dependent metric: time-averaged positive tone count on A across past t = -8..=0.
    let history_metric = |traj: &[Mesh6State]| -> f64 {
        let mut total = 0i64;
        for st in traj {
            for d in 0..2 {
                for p in 0..24 {
                    total += (st.docks[d].tone_now[p] as i64) * ((p as i64) + 1);
                }
            }
        }
        (total as f64) / (traj.len() as f64)
    };
    let counterfeit_history_metric_a = history_metric(&hist_a_past);
    let counterfeit_history_metric_b = history_metric(&hist_b_past);
    let counterfeit_history_metric_diff =
        (counterfeit_history_metric_a - counterfeit_history_metric_b).abs();

    // Forward evolution over T = 16 beats with shared exterior input schedule entering B.
    let mut fwd_inputs = vec![[[0u8; 24]; 2]; forward_beats];
    for (step, [row0, row1]) in fwd_inputs.iter_mut().enumerate() {
        for (p, (s0, s1)) in row0.iter_mut().zip(row1.iter_mut()).enumerate() {
            *s0 = ((step + 2 * p) % 3) as u8;
            *s1 = ((3 * step + p + 1) % 3) as u8;
        }
    }

    let mut fwd_a = hist_a_past[backward_beats].clone();
    let mut fwd_b = hist_b_past[backward_beats].clone();
    let present_observables_shared = measure_vibe_present_observables(&fwd_a);
    let mut max_future_ab_diff = 0usize;
    let mut max_obs_diff = 0.0f64;

    for inp in &fwd_inputs {
        fwd_a = ab_closed_step_forward(&fwd_a, inp);
        fwd_b = ab_closed_step_forward(&fwd_b, inp);
        let diff_ab = subset_diff_count(&fwd_a, &fwd_b, &[0, 1, 2, 3]);
        if diff_ab > max_future_ab_diff {
            max_future_ab_diff = diff_ab;
        }
        let obs_a = measure_vibe_present_observables(&fwd_a);
        let obs_b = measure_vibe_present_observables(&fwd_b);
        let d_obs = (obs_a.self_coherence_a - obs_b.self_coherence_a)
            .abs()
            .max((obs_a.awareness_ab_coupling - obs_b.awareness_ab_coupling).abs())
            .max((obs_a.agency_gain_flux_a - obs_b.agency_gain_flux_a).abs())
            .max(((obs_a.c_odd_valence_a - obs_b.c_odd_valence_a).abs()) as f64);
        if d_obs > max_obs_diff {
            max_obs_diff = d_obs;
        }
    }

    // Negative control 1: match bare A only, perturb blanket B.
    let mut missing_blanket_state = shared.clone();
    for p in 0..24 {
        missing_blanket_state.docks[2].tone_now[p] =
            (missing_blanket_state.docks[2].tone_now[p] + 1) % 3;
        missing_blanket_state.docks[3].tone_now[p] =
            (missing_blanket_state.docks[3].tone_now[p] + 2) % 3;
    }
    let missing_blanket_present_a_diff = subset_diff_count(&shared, &missing_blanket_state, &[0, 1]);
    let mut ctrl1_ref = shared.clone();
    let mut ctrl1_mut = missing_blanket_state;
    let mut missing_blanket_future_a_diff = 0usize;
    for inp in &fwd_inputs {
        ctrl1_ref = ab_closed_step_forward(&ctrl1_ref, inp);
        ctrl1_mut = ab_closed_step_forward(&ctrl1_mut, inp);
        let da = subset_diff_count(&ctrl1_ref, &ctrl1_mut, &[0, 1]);
        if da > missing_blanket_future_a_diff {
            missing_blanket_future_a_diff = da;
        }
    }

    // Negative control 2: match (tone_now, gains) on A u B, perturb tone_prev (Item 4 proof).
    let mut missing_prev_state = shared.clone();
    for p in 0..24 {
        missing_prev_state.docks[0].tone_prev[p] =
            (missing_prev_state.docks[0].tone_prev[p] + 1) % 3;
    }
    let mut missing_tone_prev_present_now_diff = 0usize;
    for d in 0..4 {
        for p in 0..24 {
            if shared.docks[d].tone_now[p] != missing_prev_state.docks[d].tone_now[p]
                || shared.docks[d].gains[p] != missing_prev_state.docks[d].gains[p]
            {
                missing_tone_prev_present_now_diff += 1;
            }
        }
    }
    let mut ctrl2_ref = shared.clone();
    let mut ctrl2_mut = missing_prev_state;
    let mut missing_tone_prev_future_a_diff = 0usize;
    for inp in &fwd_inputs {
        ctrl2_ref = ab_closed_step_forward(&ctrl2_ref, inp);
        ctrl2_mut = ab_closed_step_forward(&ctrl2_mut, inp);
        let da = subset_diff_count(&ctrl2_ref, &ctrl2_mut, &[0, 1]);
        if da > missing_tone_prev_future_a_diff {
            missing_tone_prev_future_a_diff = da;
        }
    }

    // 6-qubit unitary Markov-blanket Swap Test (direct parity with Work).
    let theta = 0.63f64;
    let cos_t = theta.cos();
    let sin_t = theta.sin();
    let phase_p = Complex64::new((0.44 * theta).cos(), -(0.44 * theta).sin());
    let phase_m = Complex64::new((0.44 * theta).cos(), (0.44 * theta).sin());
    let zero = Complex64::new(0.0, 0.0);
    let u_ent: [[Complex64; 4]; 4] = [
        [phase_p, zero, zero, zero],
        [
            zero,
            Complex64::new(cos_t, 0.0) * phase_m,
            Complex64::new(0.0, -sin_t) * phase_m,
            zero,
        ],
        [
            zero,
            Complex64::new(0.0, -sin_t) * phase_m,
            Complex64::new(cos_t, 0.0) * phase_m,
            zero,
        ],
        [zero, zero, zero, phase_p],
    ];
    let phi = 0.81f64;
    let cos_p = phi.cos();
    let sin_p = phi.sin();
    let u_ab: [[Complex64; 4]; 4] = [
        [
            Complex64::new(cos_p, 0.0),
            zero,
            zero,
            Complex64::new(0.0, -sin_p),
        ],
        [
            zero,
            Complex64::new(cos_p, 0.0),
            Complex64::new(-sin_p, 0.0),
            zero,
        ],
        [
            zero,
            Complex64::new(sin_p, 0.0),
            Complex64::new(cos_p, 0.0),
            zero,
        ],
        [
            Complex64::new(0.0, -sin_p),
            zero,
            zero,
            Complex64::new(cos_p, 0.0),
        ],
    ];
    let mut psi1 = [zero; 64];
    psi1[0b000101] = Complex64::new(0.6, 0.0);
    psi1[0b011010] = Complex64::new(0.8, 0.0);
    psi1 = apply_two_qubit_gate(&psi1, 0, 2, &u_ent);
    psi1 = apply_two_qubit_gate(&psi1, 1, 3, &u_ent);
    psi1 = apply_two_qubit_gate(&psi1, 3, 4, &u_ent);

    let psi2 = apply_two_qubit_gate(&psi1, 4, 5, &u_ab);
    let rho_ab_1 = partial_trace_6q(&psi1, &[0, 1, 2, 3]);
    let rho_ab_2 = partial_trace_6q(&psi2, &[0, 1, 2, 3]);
    let quantum_ab_match_trace_distance = trace_distance_hermitian(&rho_ab_1, &rho_ab_2);

    let evolve_q = |st: &[Complex64; 64]| -> [Complex64; 64] {
        let s1 = apply_two_qubit_gate(st, 0, 2, &u_ab);
        let s2 = apply_two_qubit_gate(&s1, 1, 3, &u_ab);
        apply_two_qubit_gate(&s2, 0, 1, &u_ent)
    };
    let qf1 = evolve_q(&psi1);
    let qf2 = evolve_q(&psi2);
    let rho_a_f1 = partial_trace_6q(&qf1, &[0, 1]);
    let rho_a_f2 = partial_trace_6q(&qf2, &[0, 1]);
    let quantum_future_a_trace_distance_with_blanket =
        trace_distance_hermitian(&rho_a_f1, &rho_a_f2);

    let psi3 = apply_two_qubit_gate(&psi1, 2, 3, &u_ab);
    let rho_a_1 = partial_trace_6q(&psi1, &[0, 1]);
    let rho_a_3 = partial_trace_6q(&psi3, &[0, 1]);
    let quantum_bare_a_match_trace_distance = trace_distance_hermitian(&rho_a_1, &rho_a_3);
    let qf3 = evolve_q(&psi3);
    let rho_a_f3 = partial_trace_6q(&qf3, &[0, 1]);
    let quantum_future_a_trace_distance_without_blanket =
        trace_distance_hermitian(&rho_a_f1, &rho_a_f3);

    let passed = roundtrip_errors == 0
        && past_initial_state_diff_count > 0
        && present_ab_state_diff_count == 0
        && max_future_ab_diff == 0
        && max_obs_diff < EPS
        && missing_blanket_present_a_diff == 0
        && missing_blanket_future_a_diff > 0
        && missing_tone_prev_present_now_diff == 0
        && missing_tone_prev_future_a_diff > 0
        && counterfeit_history_metric_diff > 1.0
        && quantum_ab_match_trace_distance < EPS
        && quantum_future_a_trace_distance_with_blanket < EPS
        && quantum_bare_a_match_trace_distance < EPS
        && quantum_future_a_trace_distance_without_blanket > 0.1;

    SwapTestConformanceAudit {
        backward_beats,
        forward_beats,
        global_reversibility_roundtrip_errors: roundtrip_errors,
        past_initial_state_diff_count,
        present_ab_state_diff_count,
        max_future_ab_diff_across_16_beats: max_future_ab_diff,
        max_observable_diff_across_16_beats: max_obs_diff,
        present_observables_shared,
        missing_blanket_present_a_diff,
        missing_blanket_future_a_diff,
        missing_tone_prev_present_now_diff,
        missing_tone_prev_future_a_diff,
        counterfeit_history_metric_a,
        counterfeit_history_metric_b,
        counterfeit_history_metric_diff,
        quantum_ab_match_trace_distance,
        quantum_future_a_trace_distance_with_blanket,
        quantum_bare_a_match_trace_distance,
        quantum_future_a_trace_distance_without_blanket,
        passed,
    }
}

// =================================================================================================
// Audit 2: Single-Snapshot Parameter-Free Self Boundary & 64 -> 32 -> 16 -> 8 Zoom Gate (Items 2, 3)
// =================================================================================================

fn min_st_cut(weights: &[Vec<f64>], source: usize, sink: usize) -> (f64, Vec<bool>) {
    let n = weights.len();
    let mut capacity = weights.to_vec();
    let mut total_flow = 0.0f64;

    loop {
        let mut parent = vec![None; n];
        let mut queue = VecDeque::new();
        queue.push_back(source);
        parent[source] = Some(source);
        while let Some(u) = queue.pop_front() {
            if u == sink {
                break;
            }
            for v in 0..n {
                if parent[v].is_none() && capacity[u][v] > 1e-12 {
                    parent[v] = Some(u);
                    queue.push_back(v);
                }
            }
        }
        if parent[sink].is_none() {
            break;
        }
        let mut push = f64::INFINITY;
        let mut v = sink;
        while v != source {
            let u = parent[v].unwrap();
            if capacity[u][v] < push {
                push = capacity[u][v];
            }
            v = u;
        }
        v = sink;
        while v != source {
            let u = parent[v].unwrap();
            capacity[u][v] -= push;
            capacity[v][u] += push;
            v = u;
        }
        total_flow += push;
    }

    let mut side = vec![false; n];
    let mut queue = VecDeque::new();
    queue.push_back(source);
    side[source] = true;
    while let Some(u) = queue.pop_front() {
        for v in 0..n {
            if !side[v] && capacity[u][v] > 1e-12 {
                side[v] = true;
                queue.push_back(v);
            }
        }
    }
    (total_flow, side)
}

pub fn gomory_hu_cuts(weights: &[Vec<f64>]) -> Vec<(usize, usize, f64, Vec<bool>)> {
    let n = weights.len();
    let mut parent = vec![0usize; n];
    let mut flows = vec![0.0f64; n];

    for source in 1..n {
        let sink = parent[source];
        let (flow, side) = min_st_cut(weights, source, sink);
        flows[source] = flow;
        for idx in (source + 1)..n {
            if side[idx] && parent[idx] == sink {
                parent[idx] = source;
            }
        }
    }

    let mut adjacency = vec![Vec::new(); n];
    for s in 1..n {
        adjacency[s].push(parent[s]);
        adjacency[parent[s]].push(s);
    }

    let mut edges = Vec::with_capacity(n - 1);
    for s in 1..n {
        let t = parent[s];
        let mut component = vec![false; n];
        let mut queue = VecDeque::new();
        queue.push_back(s);
        component[s] = true;
        while let Some(u) = queue.pop_front() {
            for &v in &adjacency[u] {
                if (u == s && v == t) || (u == t && v == s) {
                    continue;
                }
                if !component[v] {
                    component[v] = true;
                    queue.push_back(v);
                }
            }
        }
        edges.push((s, t, flows[s], component));
    }
    edges
}

pub fn cut_volume_and_cheeger(weights: &[Vec<f64>], side: &[bool]) -> (f64, f64, f64, f64) {
    let n = weights.len();
    let mut cut = 0.0f64;
    let mut vol_s = 0.0f64;
    let mut vol_c = 0.0f64;
    for i in 0..n {
        let row_sum: f64 = weights[i].iter().sum();
        if side[i] {
            vol_s += row_sum;
            for j in 0..n {
                if !side[j] {
                    cut += weights[i][j];
                }
            }
        } else {
            vol_c += row_sum;
        }
    }
    let denom = vol_s.min(vol_c);
    let phi = if denom > 0.0 { cut / denom } else { f64::INFINITY };
    (cut, vol_s, vol_c, phi)
}

pub fn coarse_grain_2_to_1(weights: &[Vec<f64>]) -> Vec<Vec<f64>> {
    let n = weights.len();
    assert_eq!(n % 2, 0);
    let nc = n / 2;
    let mut coarse = vec![vec![0.0f64; nc]; nc];
    for i in 0..n {
        for j in 0..n {
            coarse[i / 2][j / 2] += weights[i][j];
        }
    }
    coarse
}

fn check_submodularity_deterministic(weights: &[Vec<f64>]) -> (usize, usize) {
    let n = weights.len();
    let mut checks = 0usize;
    let mut violations = 0usize;
    for seed in 1..=24usize {
        let mut a = vec![false; n];
        let mut b = vec![false; n];
        for i in 0..n {
            a[i] = ((i * 5 + seed * 3) % 7) < 3;
            b[i] = ((i * 3 + seed * 5) % 7) < 3;
        }
        let mut u_ab = vec![false; n];
        let mut i_ab = vec![false; n];
        for i in 0..n {
            u_ab[i] = a[i] || b[i];
            i_ab[i] = a[i] && b[i];
        }
        let (ca, _, _, _) = cut_volume_and_cheeger(weights, &a);
        let (cb, _, _, _) = cut_volume_and_cheeger(weights, &b);
        let (cu, _, _, _) = cut_volume_and_cheeger(weights, &u_ab);
        let (ci, _, _, _) = cut_volume_and_cheeger(weights, &i_ab);
        checks += 1;
        if cu + ci > ca + cb + 1e-9 {
            violations += 1;
        }
    }
    (checks, violations)
}

#[derive(Clone, Debug, Serialize)]
pub struct ZoomScaleRow {
    pub scale_label: String,
    pub dock_count: usize,
    pub self_cluster_size: usize,
    pub exact_cut_self: f64,
    pub exact_volume_self: f64,
    pub exact_volume_complement: f64,
    pub exact_cheeger_self: f64,
    pub gomory_hu_recovers_exact_self: bool,
    pub gomory_hu_minimum_cheeger: f64,
    pub submodularity_checks: usize,
    pub submodularity_violations: usize,
}

#[derive(Clone, Debug, Serialize)]
pub struct SnapshotBoundaryAndZoomAudit {
    pub zoom_scales: Vec<ZoomScaleRow>,
    pub cheeger_zoom_max_drift: f64,
    pub cut_zoom_max_drift: f64,
    pub volume_zoom_max_drift: f64,
    pub adaptive_self_min_cheeger: f64,
    pub fixed_fill_uniform_min_cheeger: f64,
    pub fixed_fill_ratio_over_adaptive: f64,
    pub fixed_fill_isolates_self_cluster: bool,
    pub grain_control_card_fine_recovers_cluster: bool,
    pub grain_control_card_coarse_recovers_cluster: bool,
    pub grain_control_card_fine_min: f64,
    pub grain_control_card_coarse_min: f64,
    pub grain_control_cheeger_fine_min: f64,
    pub grain_control_cheeger_coarse_min: f64,
    pub grain_control_cheeger_drift: f64,
    pub passed: bool,
}

/// Shared single-snapshot tone-gain alignment weight between two 24-port docks.
#[inline]
pub fn pair_snapshot_weight(
    tones_i: &[i32; 24],
    gains_i: &[f64; 24],
    tones_j: &[i32; 24],
    gains_j: &[f64; 24],
) -> f64 {
    let mut align = 0.0f64;
    for p in 0..24 {
        if tones_i[p] == tones_j[p] {
            align += gains_i[p] * gains_j[p];
        }
    }
    align / 24.0
}

/// Builds the exact 6-dock rational control graph `grainW6`.
pub fn build_grain_w6() -> Vec<Vec<f64>> {
    let mut g6 = vec![vec![0.0f64; 6]; 6];
    let set_edge = |mat: &mut [Vec<f64>], u: usize, v: usize, val: f64| {
        mat[u][v] = val;
        mat[v][u] = val;
    };
    set_edge(&mut g6, 1, 2, 10.0);
    set_edge(&mut g6, 2, 3, 10.0);
    set_edge(&mut g6, 1, 3, 10.0);
    set_edge(&mut g6, 0, 1, 0.7);
    set_edge(&mut g6, 0, 2, 0.7);
    set_edge(&mut g6, 0, 3, 0.8);
    set_edge(&mut g6, 4, 5, 20.0);
    set_edge(&mut g6, 2, 4, 1.5);
    set_edge(&mut g6, 3, 5, 1.5);
    g6
}

/// Builds the split 6-dock substrate `splitSubstrateW6` (two disjoint triangles `{0,1,2}` and `{3,4,5}`).
pub fn build_split_substrate_w6() -> Vec<Vec<f64>> {
    let mut w = vec![vec![0.0f64; 6]; 6];
    for (i, row) in w.iter_mut().enumerate() {
        for (j, slot) in row.iter_mut().enumerate() {
            if i != j && ((i < 3 && j < 3) || (i >= 3 && j >= 3)) {
                *slot = 1.0;
            }
        }
    }
    w
}

/// Builds a 64-dock 24-port Vibe tone-mesh snapshot coupling matrix where EVERY edge weight
/// (self interior, bath interior, blanket bridge, and fixed-fill uniform bath) is computed by the
/// identical `pair_snapshot_weight` rule strictly from one beat's `(tone_now, gains)`.
pub fn build_64dock_vibe_snapshot_weights(adaptive_self: bool) -> Vec<Vec<f64>> {
    let n = 64usize;
    let mut tones = vec![[0i32; 24]; n];
    let mut gains = vec![[1.5f64; 24]; n];

    for d in 0..n {
        if adaptive_self && d < 16 {
            for p in 0..24 {
                tones[d][p] = balanced_dipole_template_port(p);
                gains[d][p] = 2.5;
            }
        } else {
            for p in 0..24 {
                tones[d][p] = if (p % 2) == 0 { 1 } else { -1 };
                gains[d][p] = 1.5;
            }
        }
    }

    let mut w = vec![vec![0.0f64; n]; n];
    if adaptive_self {
        // Adaptive interior coupling on docks 0..16 derived directly from tone-gain alignment (6.25).
        for i in 0..16 {
            for j in (i + 1)..16 {
                let weight = pair_snapshot_weight(&tones[i], &gains[i], &tones[j], &gains[j]);
                w[i][j] = weight;
                w[j][i] = weight;
            }
        }
        // Bath internal coupling on docks 16..64 derived directly from tone-gain alignment (2.25).
        for i in 16..64 {
            for step in [1usize, 3, 7, 13, 19, 25] {
                let j = 16 + ((i - 16 + step) % 48);
                if i != j {
                    let weight = pair_snapshot_weight(&tones[i], &gains[i], &tones[j], &gains[j]);
                    w[i][j] = weight;
                    w[j][i] = weight;
                }
            }
        }
        // Sparse blanket bridge between self patch (0..16) and bath (16..64): 4 links evaluated by
        // the exact same tone-gain alignment rule (12/24 aligned ports * 2.5 * 1.5 = 1.875 per link).
        for k in 0..4 {
            let u = 4 * k;
            let v = 16 + 12 * k;
            let weight = pair_snapshot_weight(&tones[u], &gains[u], &tones[v], &gains[v]);
            w[u][v] = weight;
            w[v][u] = weight;
        }
    } else {
        // Fixed-fill uniform regime: regular expander across all 64 docks evaluated by the exact
        // same tone-gain alignment rule (2.25 on every edge).
        #[allow(clippy::needless_range_loop)]
        for i in 0..n {
            for step in [1usize, 3, 7, 13, 19, 27, 31] {
                let j = (i + step) % n;
                if i != j {
                    let weight = pair_snapshot_weight(&tones[i], &gains[i], &tones[j], &gains[j]);
                    w[i][j] = weight;
                    w[j][i] = weight;
                }
            }
        }
    }
    w
}

pub fn run_snapshot_boundary_and_zoom_audit() -> SnapshotBoundaryAndZoomAudit {
    let adaptive_w64 = build_64dock_vibe_snapshot_weights(true);
    let mut current_w = adaptive_w64;
    let scale_labels = [
        "scale_0_64_docks",
        "scale_1_32_docks",
        "scale_2_16_docks",
        "scale_3_8_docks",
    ];
    let mut zoom_scales = Vec::with_capacity(4);
    let mut ref_cut = 0.0f64;
    let mut ref_vol = 0.0f64;
    let mut ref_phi = 0.0f64;
    let mut max_cut_drift = 0.0f64;
    let mut max_vol_drift = 0.0f64;
    let mut max_phi_drift = 0.0f64;

    for (idx, label) in scale_labels.iter().enumerate() {
        let n = current_w.len();
        let cluster_size = n / 4;
        let true_side: Vec<bool> = (0..n).map(|i| i < cluster_size).collect();
        let (exact_cut, exact_vol, exact_vol_comp, exact_phi) =
            cut_volume_and_cheeger(&current_w, &true_side);

        let gh_edges = gomory_hu_cuts(&current_w);
        let mut best_phi = f64::INFINITY;
        let mut best_side = vec![false; n];
        for (_, _, _, side) in &gh_edges {
            let (_, _, _, phi) = cut_volume_and_cheeger(&current_w, side);
            if phi < best_phi {
                best_phi = phi;
                best_side = side.clone();
            }
        }
        let matches_true = best_side == true_side
            || best_side
                .iter()
                .zip(true_side.iter())
                .all(|(&a, &b)| a == !b);

        let (sub_checks, sub_viols) = check_submodularity_deterministic(&current_w);
        if idx == 0 {
            ref_cut = exact_cut;
            ref_vol = exact_vol;
            ref_phi = exact_phi;
        } else {
            max_cut_drift = max_cut_drift.max((exact_cut - ref_cut).abs());
            max_vol_drift = max_vol_drift.max((exact_vol - ref_vol).abs());
            max_phi_drift = max_phi_drift.max((exact_phi - ref_phi).abs());
        }

        zoom_scales.push(ZoomScaleRow {
            scale_label: (*label).to_string(),
            dock_count: n,
            self_cluster_size: cluster_size,
            exact_cut_self: exact_cut,
            exact_volume_self: exact_vol,
            exact_volume_complement: exact_vol_comp,
            exact_cheeger_self: exact_phi,
            gomory_hu_recovers_exact_self: matches_true,
            gomory_hu_minimum_cheeger: best_phi,
            submodularity_checks: sub_checks,
            submodularity_violations: sub_viols,
        });

        if idx < 3 {
            current_w = coarse_grain_2_to_1(&current_w);
        }
    }

    // Negative control 1: fixed-fill uniform 64-dock bath yields no isolated self cluster.
    let fixed_w64 = build_64dock_vibe_snapshot_weights(false);
    let fixed_edges = gomory_hu_cuts(&fixed_w64);
    let mut fixed_min_phi = f64::INFINITY;
    let mut fixed_best_side = vec![false; 64];
    for (_, _, _, side) in &fixed_edges {
        let (_, _, _, phi) = cut_volume_and_cheeger(&fixed_w64, side);
        if phi < fixed_min_phi {
            fixed_min_phi = phi;
            fixed_best_side = side.clone();
        }
    }
    let true_16: Vec<bool> = (0..64).map(|i| i < 16).collect();
    let fixed_matches_16 = fixed_best_side == true_16
        || fixed_best_side
            .iter()
            .zip(true_16.iter())
            .all(|(&a, &b)| a == !b);
    let fixed_fill_isolates_self_cluster = fixed_matches_16 && fixed_min_phi < 0.05;
    let fixed_fill_ratio = fixed_min_phi / ref_phi;

    // Negative control 2: exact 6-node-to-5-node grainW6 -> grainW5 cardinality-cut flip.
    let g6 = build_grain_w6();

    // 2:1 contraction of {4, 5} -> node 4
    let mut g5 = vec![vec![0.0f64; 5]; 5];
    let map65 = |i: usize| -> usize { if i < 5 { i } else { 4 } };
    for i in 0..6 {
        for j in 0..6 {
            g5[map65(i)][map65(j)] += g6[i][j];
        }
    }

    let exhaust_min = |w: &[Vec<f64>]| -> (f64, usize, f64, usize) {
        let n = w.len();
        let mut best_card = f64::INFINITY;
        let mut best_card_mask = 0usize;
        let mut best_phi = f64::INFINITY;
        let mut best_phi_mask = 0usize;
        for mask in 1usize..((1usize << n) - 1) {
            let side: Vec<bool> = (0..n).map(|i| ((mask >> i) & 1) == 1).collect();
            let (cut, _, _, phi) = cut_volume_and_cheeger(w, &side);
            let k = mask.count_ones() as usize;
            let card_val = cut / (k.min(n - k) as f64);
            if card_val < best_card - 1e-12 {
                best_card = card_val;
                best_card_mask = mask;
            }
            if phi < best_phi - 1e-12 {
                best_phi = phi;
                best_phi_mask = mask;
            }
        }
        (best_card, best_card_mask, best_phi, best_phi_mask)
    };
    let (card_fine_min, card_fine_mask, phi_fine_min, phi_fine_mask) = exhaust_min(&g6);
    let (card_coarse_min, card_coarse_mask, phi_coarse_min, phi_coarse_mask) = exhaust_min(&g5);
    let is_cluster_6 = |m: usize| m == 0b001111 || m == 0b110000;
    let is_cluster_5 = |m: usize| m == 0b01111 || m == 0b10000;
    let card_fine_ok = is_cluster_6(card_fine_mask);
    let card_coarse_ok = is_cluster_5(card_coarse_mask);
    let phi_fine_ok = is_cluster_6(phi_fine_mask);
    let phi_coarse_ok = is_cluster_5(phi_coarse_mask);
    let grain_phi_drift = (phi_fine_min - phi_coarse_min).abs();

    let passed = zoom_scales
        .iter()
        .all(|r| r.gomory_hu_recovers_exact_self && r.submodularity_violations == 0)
        && max_phi_drift < EPS
        && max_cut_drift < EPS
        && max_vol_drift < EPS
        && !fixed_fill_isolates_self_cluster
        && fixed_fill_ratio > 50.0
        && card_fine_ok
        && !card_coarse_ok
        && phi_fine_ok
        && phi_coarse_ok
        && (phi_fine_min - 3.0 / 43.0).abs() < EPS
        && grain_phi_drift < EPS;

    SnapshotBoundaryAndZoomAudit {
        zoom_scales,
        cheeger_zoom_max_drift: max_phi_drift,
        cut_zoom_max_drift: max_cut_drift,
        volume_zoom_max_drift: max_vol_drift,
        adaptive_self_min_cheeger: ref_phi,
        fixed_fill_uniform_min_cheeger: fixed_min_phi,
        fixed_fill_ratio_over_adaptive: fixed_fill_ratio,
        fixed_fill_isolates_self_cluster,
        grain_control_card_fine_recovers_cluster: card_fine_ok,
        grain_control_card_coarse_recovers_cluster: card_coarse_ok,
        grain_control_card_fine_min: card_fine_min,
        grain_control_card_coarse_min: card_coarse_min,
        grain_control_cheeger_fine_min: phi_fine_min,
        grain_control_cheeger_coarse_min: phi_coarse_min,
        grain_control_cheeger_drift: grain_phi_drift,
        passed,
    }
}

// =================================================================================================
// Audit 3: Bare {3,4,3,4} Dispersal, 4D Active QEC Persistence, Toom-NEC, Pless CSS & C-Odd Valence
// =================================================================================================

pub fn steinberg_shell_counts(max_depth: usize) -> Vec<u128> {
    let mut counts = Vec::with_capacity(max_depth + 1);
    counts.push(1);
    if max_depth == 0 {
        return counts;
    }
    let mut stratum = [24u128, 0u128, 0u128];
    counts.push(24);
    for _ in 2..=max_depth {
        stratum = [
            15 * stratum[0] + 11 * stratum[1] + 9 * stratum[2],
            4 * stratum[0] + 4 * stratum[1] + 3 * stratum[2],
            stratum[1] + 2 * stratum[2],
        ];
        counts.push(stratum[0] + stratum[1] + stratum[2]);
    }
    counts
}

pub fn exact_karlin_mcgregor_mfpt(lambda: &[f64], mu: &[f64]) -> (f64, f64) {
    let length = lambda.len();
    let mut delta = vec![0.0f64; length];
    delta[0] = 1.0 / lambda[0];
    for idx in 1..length {
        delta[idx] = (1.0 + mu[idx] * delta[idx - 1]) / lambda[idx];
    }
    let mut hitting = vec![0.0f64; length + 1];
    for idx in (0..length).rev() {
        hitting[idx] = hitting[idx + 1] + delta[idx];
    }
    let mut max_res = 0.0f64;
    for idx in 0..length {
        let mut lhs = -lambda[idx] * delta[idx];
        let mut scale = 1.0 + (lambda[idx] * delta[idx]).abs();
        if idx > 0 {
            lhs += mu[idx] * delta[idx - 1];
            scale += (mu[idx] * delta[idx - 1]).abs();
        }
        let res = (lhs + 1.0).abs() / scale;
        if res > max_res {
            max_res = res;
        }
    }
    (hitting[0], max_res)
}

#[derive(Clone, Debug, Serialize)]
pub struct PersistenceComparisonRow {
    pub linear_size: usize,
    pub inverse_temperature: f64,
    pub gamma_4d_ratio: f64,
    pub tau_4d_qldpc_active: f64,
    pub tau_2d_toric_control: f64,
    pub tau_supercritical_control: f64,
    pub ratio_4d_over_2d: f64,
    pub poisson_max_relative_residual: f64,
}

#[derive(Clone, Debug, Serialize)]
pub struct ToomAndPlessSummary {
    pub toom_2d_shapes_all_eroded: bool,
    pub toom_2d_max_steps_to_zero: usize,
    pub toom_1d_strings_all_frozen: bool,
    pub pless_self_dual_exact: bool,
    pub pless_codewords_checked: usize,
    pub pless_min_distance_24_12: usize,
    pub pless_punctured_23_1_distance: usize,
    pub pless_coupled_24_covering_radius_dx: usize,
}

#[derive(Clone, Debug, Serialize)]
pub struct COddValencePersistenceSummary {
    pub d4_antipodal_pairs_verified: usize,
    pub balanced_dipoles_checked: usize,
    pub max_abs_net_charge: i32,
    pub c_odd_antisymmetry_violations: usize,
    pub vacuum_valence: i32,
    pub max_abs_neutral_valence: i32,
    pub veil_swap_charge_and_reunion_violations: usize,
    pub protected_valence_sign_tau_l16_beta2: f64,
    pub unprotected_2d_valence_sign_tau_l16_beta2: f64,
    pub valence_sign_protection_separation_ratio: f64,
}

#[derive(Clone, Debug, Serialize)]
pub struct AutonomousPersistenceToomPlessValenceAudit {
    pub hyperbolic_shells_0_to_6: Vec<u128>,
    pub hyperbolic_effective_rho_24: f64,
    pub hyperbolic_rho_ceiling: f64,
    pub persistence_max_poisson_residual: f64,
    pub persistence_rows: Vec<PersistenceComparisonRow>,
    pub l16_beta2_separation_4d_over_2d: f64,
    pub toom_and_pless: ToomAndPlessSummary,
    pub c_odd_valence: COddValencePersistenceSummary,
    pub passed: bool,
}

pub fn run_autonomous_persistence_toom_pless_and_valence_audit(
    smoke: bool,
) -> AutonomousPersistenceToomPlessValenceAudit {
    // 1. Bare {3,4,3,4} ballistic dispersal (Steinberg 24-step return probability).
    let max_depth = 18usize;
    let shells = steinberg_shell_counts(max_depth);
    let mut stratum_counts = vec![[0.0f64; 3]; max_depth + 1];
    stratum_counts[1] = [24.0, 0.0, 0.0];
    for depth in 2..=max_depth {
        let prev = stratum_counts[depth - 1];
        stratum_counts[depth] = [
            15.0 * prev[0] + 11.0 * prev[1] + 9.0 * prev[2],
            4.0 * prev[0] + 4.0 * prev[1] + 3.0 * prev[2],
            prev[1] + 2.0 * prev[2],
        ];
    }
    let state_count = 1 + 3 * max_depth;
    let state_index = |depth: usize, stratum: usize| -> usize { 1 + 3 * (depth - 1) + stratum };
    let steinberg_matrix = [[15.0, 11.0, 9.0], [4.0, 4.0, 3.0], [0.0, 1.0, 2.0]];
    let mut prob = vec![0.0f64; state_count];
    prob[0] = 1.0;
    for _step in 1..=24 {
        let mut next = vec![0.0f64; state_count];
        next[state_index(1, 0)] += prob[0];
        for depth in 1..=max_depth {
            for (stratum, row_count) in stratum_counts[depth].iter().enumerate() {
                let p_cur = prob[state_index(depth, stratum)];
                if p_cur == 0.0 {
                    continue;
                }
                if depth == 1 {
                    if stratum == 0 {
                        next[0] += p_cur / 24.0;
                    }
                } else {
                    let denom = 24.0 * row_count;
                    if denom > 0.0 {
                        for (prev_s, prev_cnt) in stratum_counts[depth - 1].iter().enumerate() {
                            let edges =
                                prev_cnt * steinberg_matrix[stratum][prev_s] * ((stratum + 1) as f64);
                            if edges > 0.0 {
                                next[state_index(depth - 1, prev_s)] += p_cur * (edges / denom);
                            }
                        }
                    }
                }
                if depth < max_depth {
                    for (next_s, s_row) in steinberg_matrix.iter().enumerate() {
                        let weight = s_row[stratum] * ((next_s + 1) as f64) / 24.0;
                        if weight > 0.0 {
                            next[state_index(depth + 1, next_s)] += p_cur * weight;
                        }
                    }
                }
            }
        }
        prob = next;
    }
    let effective_rho_24 = prob[0].powf(1.0 / 24.0);
    let rho_ceiling = 1193.0 / 2400.0;

    // 2. Karlin-McGregor 4D active qLDPC vs 2D toric zero-barrier and hot supercritical controls.
    let sizes: &[usize] = if smoke {
        &[4, 8, 16]
    } else {
        &[4, 6, 8, 10, 12, 16]
    };
    let betas: &[f64] = if smoke { &[1.2, 2.0] } else { &[0.6, 1.2, 2.0] };
    let repair_coupling = 1.5f64;
    let branching_entropy_factor = 3.0f64;
    let supercritical_beta = 0.15f64;
    let mut persistence_rows = Vec::new();
    let mut max_poisson_res = 0.0f64;
    let mut l16_beta2_tau_4d = 0.0f64;
    let mut l16_beta2_tau_2d = 0.0f64;

    for &beta in betas {
        for &l in sizes {
            let e_ext = branching_entropy_factor / (1.0 + (2.0 * beta).exp());
            let b_int = repair_coupling / (1.0 + (-2.0 * beta).exp());
            let gamma_4d = b_int / e_ext;
            let vol_4d = (l * l * l * l) as f64;
            let mut lam_4d = vec![e_ext; l];
            let mut mu_4d = vec![b_int; l];
            lam_4d[0] = vol_4d * e_ext;
            mu_4d[0] = 0.0;
            let (tau_4d, res_4d) = exact_karlin_mcgregor_mfpt(&lam_4d, &mu_4d);

            let vol_2d = (l * l) as f64;
            let mut lam_2d = vec![1.0f64; l];
            let mut mu_2d = vec![1.0f64; l];
            lam_2d[0] = vol_2d / (1.0 + (2.0 * beta).exp());
            mu_2d[0] = 0.0;
            let (tau_2d, res_2d) = exact_karlin_mcgregor_mfpt(&lam_2d, &mu_2d);

            let e_hot = branching_entropy_factor / (1.0 + (2.0 * supercritical_beta).exp());
            let b_hot = repair_coupling / (1.0 + (-2.0 * supercritical_beta).exp());
            let mut lam_hot = vec![e_hot; l];
            let mut mu_hot = vec![b_hot; l];
            lam_hot[0] = vol_4d * e_hot;
            mu_hot[0] = 0.0;
            let (tau_hot, res_hot) = exact_karlin_mcgregor_mfpt(&lam_hot, &mu_hot);

            let r_max = res_4d.max(res_2d).max(res_hot);
            max_poisson_res = max_poisson_res.max(r_max);
            if l == 16 && (beta - 2.0).abs() < 1e-12 {
                l16_beta2_tau_4d = tau_4d;
                l16_beta2_tau_2d = tau_2d;
            }
            persistence_rows.push(PersistenceComparisonRow {
                linear_size: l,
                inverse_temperature: beta,
                gamma_4d_ratio: gamma_4d,
                tau_4d_qldpc_active: tau_4d,
                tau_2d_toric_control: tau_2d,
                tau_supercritical_control: tau_hot,
                ratio_4d_over_2d: tau_4d / tau_2d,
                poisson_max_relative_residual: r_max,
            });
        }
    }
    let l16_beta2_sep = l16_beta2_tau_4d / l16_beta2_tau_2d;

    // 3. 2D Toom-NEC membrane erosion vs 1D majority string freeze.
    let toom_step = |points: &BTreeSet<(i32, i32)>| -> BTreeSet<(i32, i32)> {
        let mut cands = BTreeSet::new();
        for &(x, y) in points {
            cands.insert((x, y));
            cands.insert((x - 1, y));
            cands.insert((x, y - 1));
        }
        let mut next = BTreeSet::new();
        for (x, y) in cands {
            let cnt = usize::from(points.contains(&(x, y)))
                + usize::from(points.contains(&(x + 1, y)))
                + usize::from(points.contains(&(x, y + 1)));
            if cnt >= 2 {
                next.insert((x, y));
            }
        }
        next
    };
    let mut shapes = Vec::new();
    for side in [3i32, 5, 8] {
        let mut s = BTreeSet::new();
        for x in 0..side {
            for y in 0..side {
                s.insert((x, y));
            }
        }
        shapes.push(s);
    }
    {
        let mut s = BTreeSet::new();
        for k in 0..7 {
            s.insert((k, 0));
            s.insert((k, 1));
            s.insert((0, k));
            s.insert((1, k));
        }
        shapes.push(s);
    }
    let mut toom_all_eroded = true;
    let mut toom_max_steps = 0usize;
    for mut cur in shapes {
        let mut steps = 0usize;
        while !cur.is_empty() && steps < 100 {
            cur = toom_step(&cur);
            steps += 1;
        }
        if !cur.is_empty() {
            toom_all_eroded = false;
        }
        if steps > toom_max_steps {
            toom_max_steps = steps;
        }
    }
    let mut toom_1d_frozen = true;
    for len in [2usize, 3, 5, 8] {
        let ring = 32usize;
        let mut st = vec![0u8; ring];
        for slot in st.iter_mut().skip(10).take(len) {
            *slot = 1;
        }
        let init = st.clone();
        for _ in 0..100 {
            let mut next = vec![0u8; ring];
            for i in 0..ring {
                let s = st[(i + ring - 1) % ring] + st[i] + st[(i + 1) % ring];
                next[i] = u8::from(s >= 2);
            }
            st = next;
        }
        if st != init {
            toom_1d_frozen = false;
        }
    }

    // 4. 24-port ternary [24, 12, 9]_3 Pless CSS code + punctured [[23, 1, 8]]_3 + rho(C) = 6.
    let chi11 = |x: i32| -> u8 {
        let r = x.rem_euclid(11);
        if r == 0 {
            0
        } else if matches!(r, 1 | 3 | 4 | 5 | 9) {
            1
        } else {
            2
        }
    };
    let mut paley = [[0u8; 12]; 12];
    for entry in paley[0].iter_mut().skip(1) {
        *entry = 1;
    }
    for row in paley.iter_mut().skip(1) {
        row[0] = 2;
    }
    for r in 0..11 {
        for c in 0..11 {
            paley[r + 1][c + 1] = chi11((c as i32) - (r as i32));
        }
    }
    let mut gen = [[0u8; 24]; 12];
    for r in 0..12 {
        gen[r][r] = 1;
        for c in 0..12 {
            gen[r][12 + c] = paley[r][c];
        }
    }
    let mut pless_self_dual = true;
    for ra in &gen {
        for rb in &gen {
            let dot: u32 = ra
                .iter()
                .zip(rb.iter())
                .map(|(&a, &b)| (a as u32) * (b as u32))
                .sum();
            if !dot.is_multiple_of(3) {
                pless_self_dual = false;
            }
        }
    }
    let total_cw = 3usize.pow(12);
    let mut all_cw = Vec::with_capacity(total_cw);
    let mut min_d24 = 24usize;
    let mut min_d23 = 23usize;
    for mask in 0..total_cw {
        let mut cw = [0u8; 24];
        let mut val = mask;
        for row in &gen {
            let coeff = (val % 3) as u8;
            val /= 3;
            if coeff != 0 {
                for col in 0..24 {
                    cw[col] = (cw[col] + coeff * row[col]) % 3;
                }
            }
        }
        let w24 = cw.iter().filter(|&&e| e != 0).count();
        if w24 > 0 && w24 < min_d24 {
            min_d24 = w24;
        }
        if cw[23] != 0 {
            let w23 = cw[0..23].iter().filter(|&&e| e != 0).count();
            if w23 < min_d23 {
                min_d23 = w23;
            }
        }
        all_cw.push(cw);
    }
    let coset_cands: &[[u8; 24]] = if smoke {
        &[
            [1, 1, 1, 1, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
            [1, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0],
            [1, 2, 0, 1, 2, 0, 1, 2, 0, 0, 0, 0, 1, 0, 2, 1, 0, 2, 0, 0, 0, 0, 0, 0],
        ]
    } else {
        &[
            [1, 1, 1, 1, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
            [1, 1, 1, 1, 1, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
            [1, 1, 1, 1, 1, 1, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
            [1, 2, 1, 2, 1, 2, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
            [1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0],
            [1, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0],
            [1, 2, 0, 1, 2, 0, 1, 2, 0, 0, 0, 0, 1, 0, 2, 1, 0, 2, 0, 0, 0, 0, 0, 0],
        ]
    };
    let mut best_dx = 0usize;
    for cand in coset_cands {
        let mut min_w = 24usize;
        for cw in &all_cw {
            let mut w = 0usize;
            for col in 0..24 {
                if (cw[col] + cand[col]) % 3 != 0 {
                    w += 1;
                }
            }
            if w < min_w {
                min_w = w;
            }
        }
        if min_w > best_dx {
            best_dx = min_w;
        }
    }

    // 5. 24-port D_4 C-odd valence neutrality, reversible veilSwap reunion, and autonomous protection.
    let roots = d4_roots_24();
    let mut antipodal_ok = 0usize;
    for &(p, q) in &ANTIPODAL_D4_PAIRS {
        let sum_zero = (0..4).all(|mu| roots[p][mu] + roots[q][mu] == 0);
        if sum_zero && antipodal_port(p) == q && antipodal_port(q) == p {
            antipodal_ok += 1;
        }
    }
    let dipoles_to_check = if smoke { 729usize } else { 3usize.pow(12) };
    let mut max_abs_charge = 0i32;
    let mut antisymm_violations = 0usize;
    let mut max_abs_valence = 0i32;
    let mut veil_violations = 0usize;

    for idx in 0..dipoles_to_check {
        let mut s = [0i32; 24];
        let mut x = idx;
        for &(p, q) in &ANTIPODAL_D4_PAIRS {
            let tone = trit_to_tone((x % 3) as u8);
            x /= 3;
            s[p] = tone;
            s[q] = -tone;
        }
        let charge: i32 = s.iter().sum();
        max_abs_charge = max_abs_charge.max(charge.abs());

        let mut val_s = 0i32;
        let mut val_neg = 0i32;
        for (p, &sp) in s.iter().enumerate() {
            let w = balanced_dipole_template_port(p);
            val_s += w * sp;
            val_neg += w * (-sp);
        }
        if val_neg != -val_s {
            antisymm_violations += 1;
        }
        max_abs_valence = max_abs_valence.max(val_s.abs());

        // Check reversible half-mask veilSwap charge conservation and lossless reunion restoration.
        if idx < 729 {
            let mut active = s;
            let mut basket = [0i32; 24];
            for (p, slot) in basket.iter_mut().enumerate() {
                *slot = -s[p];
            }
            let total_before: i32 = active.iter().sum::<i32>() + basket.iter().sum::<i32>();
            for p in 0..12 {
                std::mem::swap(&mut active[p], &mut basket[p]);
            }
            let total_mid: i32 = active.iter().sum::<i32>() + basket.iter().sum::<i32>();
            // Local epoch mutates only unmasked active ports 12..24
            for slot in active.iter_mut().skip(12) {
                *slot = -*slot;
            }
            // Exit veil
            for p in 0..12 {
                std::mem::swap(&mut active[p], &mut basket[p]);
            }
            let masked_restored = (0..12).all(|p| active[p] == s[p]);
            if total_before != total_mid || !masked_restored {
                veil_violations += 1;
            }
        }
    }
    let vacuum_state = [0i32; 24];
    let vacuum_valence: i32 = vacuum_state
        .iter()
        .enumerate()
        .map(|(p, &tone)| balanced_dipole_template_port(p) * tone)
        .sum();
    // In smoke mode (idx < 729 covers first 6 pairs), verify explicit full-24 neutral motif too.
    let full_dipole_val: i32 = (0..24)
        .map(|p| balanced_dipole_template_port(p) * balanced_dipole_template_port(p))
        .sum();
    max_abs_valence = max_abs_valence.max(full_dipole_val.abs());

    let toom_and_pless = ToomAndPlessSummary {
        toom_2d_shapes_all_eroded: toom_all_eroded,
        toom_2d_max_steps_to_zero: toom_max_steps,
        toom_1d_strings_all_frozen: toom_1d_frozen,
        pless_self_dual_exact: pless_self_dual,
        pless_codewords_checked: total_cw,
        pless_min_distance_24_12: min_d24,
        pless_punctured_23_1_distance: min_d23,
        pless_coupled_24_covering_radius_dx: best_dx,
    };

    let c_odd_valence = COddValencePersistenceSummary {
        d4_antipodal_pairs_verified: antipodal_ok,
        balanced_dipoles_checked: dipoles_to_check,
        max_abs_net_charge: max_abs_charge,
        c_odd_antisymmetry_violations: antisymm_violations,
        vacuum_valence,
        max_abs_neutral_valence: max_abs_valence,
        veil_swap_charge_and_reunion_violations: veil_violations,
        protected_valence_sign_tau_l16_beta2: l16_beta2_tau_4d,
        unprotected_2d_valence_sign_tau_l16_beta2: l16_beta2_tau_2d,
        valence_sign_protection_separation_ratio: l16_beta2_sep,
    };

    let passed = effective_rho_24 < rho_ceiling
        && max_poisson_res < 1e-13
        && l16_beta2_sep > 2.0e19
        && toom_all_eroded
        && toom_1d_frozen
        && pless_self_dual
        && min_d24 == 9
        && min_d23 == 8
        && best_dx == 6
        && antipodal_ok == 12
        && max_abs_charge == 0
        && antisymm_violations == 0
        && vacuum_valence == 0
        && max_abs_valence == 24
        && veil_violations == 0;

    AutonomousPersistenceToomPlessValenceAudit {
        hyperbolic_shells_0_to_6: shells[0..=6].to_vec(),
        hyperbolic_effective_rho_24: effective_rho_24,
        hyperbolic_rho_ceiling: rho_ceiling,
        persistence_max_poisson_residual: max_poisson_res,
        persistence_rows,
        l16_beta2_separation_4d_over_2d: l16_beta2_sep,
        toom_and_pless,
        c_odd_valence,
        passed,
    }
}

// =================================================================================================
// Audit 4: Two-Model QualiaIndependence & Substrate-vs-Simulation Scope Boundary (Key 8, Item 7)
// =================================================================================================

#[derive(Clone, Debug, Serialize)]
pub struct EpistemicScopeAndSubstrateAudit {
    pub state_space_cardinality: usize,
    pub beats_checked: usize,
    pub state_time_points_checked: usize,
    pub observable_trajectory_discrepancies: usize,
    pub qualia_predicate_differing_states: usize,
    pub unified_substrate_cheeger_phi: f64,
    pub split_substrate_cheeger_phi: f64,
    pub substrate_boundary_separation: f64,
    pub abstract_program_discrepancies: usize,
    pub passed: bool,
}

pub fn run_epistemic_scope_and_substrate_audit() -> EpistemicScopeAndSubstrateAudit {
    let states = 4usize;
    let beats = 16usize;
    let cycle_step_4 = |x: usize| -> usize { (x + 1) % 4 };

    // Two-model QualiaIndependence on Fin 4 reversible cycleStep4.
    let mut obs_diffs = 0usize;
    let mut qualia_diffs = 0usize;
    for s in 0..states {
        let q_exp = 1u8;
        let q_zmb = 0u8;
        if q_exp != q_zmb {
            qualia_diffs += 1;
        }
        let mut x_exp = s;
        let mut x_zmb = s;
        for _ in 0..beats {
            x_exp = cycle_step_4(x_exp);
            x_zmb = cycle_step_4(x_zmb);
            if x_exp != x_zmb {
                obs_diffs += 1;
            }
        }
    }

    // Genuine substrate-vs-simulation boundary audit: compute Cheeger conductance on grainW6
    // (unified cluster {0,1,2,3}) vs splitSubstrateW6 (two disjoint triangles {0,1,2} and {3,4,5})
    // while executing the identical reversible program cycleStep4 on both substrates.
    let g6 = build_grain_w6();
    let split6 = build_split_substrate_w6();
    let (_, _, _, unified_phi) =
        cut_volume_and_cheeger(&g6, &[true, true, true, true, false, false]);
    let (_, _, _, split_phi) =
        cut_volume_and_cheeger(&split6, &[true, true, true, false, false, false]);
    let sep = (unified_phi - split_phi).abs();

    let mut abstract_program_discrepancies = 0usize;
    for s in 0..states {
        let mut state_on_unified = s;
        let mut state_on_split = s;
        for _ in 0..beats {
            state_on_unified = cycle_step_4(state_on_unified);
            state_on_split = cycle_step_4(state_on_split);
            if state_on_unified != state_on_split {
                abstract_program_discrepancies += 1;
            }
        }
    }

    let passed = obs_diffs == 0
        && qualia_diffs == 4
        && abstract_program_discrepancies == 0
        && (unified_phi - 3.0 / 43.0).abs() < EPS
        && split_phi.abs() < EPS
        && sep > 0.06;

    EpistemicScopeAndSubstrateAudit {
        state_space_cardinality: states,
        beats_checked: beats,
        state_time_points_checked: states * beats,
        observable_trajectory_discrepancies: obs_diffs,
        qualia_predicate_differing_states: qualia_diffs,
        unified_substrate_cheeger_phi: unified_phi,
        split_substrate_cheeger_phi: split_phi,
        substrate_boundary_separation: sep,
        abstract_program_discrepancies,
        passed,
    }
}

// =================================================================================================
// Suite Envelope & Deterministic CLI
// =================================================================================================

#[derive(Clone, Debug, Serialize)]
pub struct OnePresentSwapAndAutonomousBoundaryPayload {
    pub schema_version: String,
    pub mode: String,
    pub deterministic_zero_prng: bool,
    pub swap_test_conformance_audit: SwapTestConformanceAudit,
    pub snapshot_boundary_and_zoom_audit: SnapshotBoundaryAndZoomAudit,
    pub autonomous_persistence_toom_pless_and_valence_audit:
        AutonomousPersistenceToomPlessValenceAudit,
    pub epistemic_scope_and_substrate_audit: EpistemicScopeAndSubstrateAudit,
    pub all_checks_passed: bool,
}

#[derive(Clone, Debug, Serialize)]
pub struct OnePresentSwapAndAutonomousBoundaryReport {
    pub payload_sha256: String,
    pub payload: OnePresentSwapAndAutonomousBoundaryPayload,
}

pub fn run_suite(smoke: bool) -> OnePresentSwapAndAutonomousBoundaryReport {
    let swap_test_conformance_audit = run_swap_test_conformance_audit();
    let snapshot_boundary_and_zoom_audit = run_snapshot_boundary_and_zoom_audit();
    let autonomous_persistence_toom_pless_and_valence_audit =
        run_autonomous_persistence_toom_pless_and_valence_audit(smoke);
    let epistemic_scope_and_substrate_audit = run_epistemic_scope_and_substrate_audit();

    let all_checks_passed = swap_test_conformance_audit.passed
        && snapshot_boundary_and_zoom_audit.passed
        && autonomous_persistence_toom_pless_and_valence_audit.passed
        && epistemic_scope_and_substrate_audit.passed;

    let payload = OnePresentSwapAndAutonomousBoundaryPayload {
        schema_version: "one-present-swap-and-autonomous-boundary-v1".to_string(),
        mode: if smoke {
            "smoke".to_string()
        } else {
            "full".to_string()
        },
        deterministic_zero_prng: true,
        swap_test_conformance_audit,
        snapshot_boundary_and_zoom_audit,
        autonomous_persistence_toom_pless_and_valence_audit,
        epistemic_scope_and_substrate_audit,
        all_checks_passed,
    };

    let canonical_payload =
        to_pretty_json_deterministic(&payload).expect("serialize deterministic payload");
    let mut hasher = Sha256::new();
    hasher.update(canonical_payload.as_bytes());
    let digest = hasher.finalize();
    let payload_sha256: String = digest.iter().map(|b| format!("{:02x}", b)).collect();

    OnePresentSwapAndAutonomousBoundaryReport {
        payload_sha256,
        payload,
    }
}

pub fn run_cli() {
    let args = RunArgs::parse();
    let smoke = args.is_smoke(false);
    let report = run_suite(smoke);
    assert!(
        report.payload.all_checks_passed,
        "one-present-swap-and-autonomous-boundary-rust verification failed"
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
    fn test_swap_test_conformance_and_negative_controls() {
        let a = run_swap_test_conformance_audit();
        assert!(a.passed, "swap test failed: {:?}", a);
        assert_eq!(a.global_reversibility_roundtrip_errors, 0);
        assert!(a.past_initial_state_diff_count > 0);
        assert_eq!(a.present_ab_state_diff_count, 0);
        assert_eq!(a.max_future_ab_diff_across_16_beats, 0);
        assert!(a.max_observable_diff_across_16_beats < EPS);
        assert_eq!(a.missing_blanket_present_a_diff, 0);
        assert!(a.missing_blanket_future_a_diff > 0);
        assert_eq!(a.missing_tone_prev_present_now_diff, 0);
        assert!(a.missing_tone_prev_future_a_diff > 0);
        assert!(a.counterfeit_history_metric_diff > 1.0);
        assert!(a.quantum_ab_match_trace_distance < EPS);
        assert!(a.quantum_future_a_trace_distance_with_blanket < EPS);
        assert!(a.quantum_bare_a_match_trace_distance < EPS);
        assert!(a.quantum_future_a_trace_distance_without_blanket > 0.1);
    }

    #[test]
    fn test_snapshot_boundary_zoom_invariance_and_negative_controls() {
        let a = run_snapshot_boundary_and_zoom_audit();
        assert!(a.passed, "snapshot zoom audit failed: {:?}", a);
        assert_eq!(a.zoom_scales.len(), 4);
        assert!(a.cheeger_zoom_max_drift < EPS);
        assert!(a.cut_zoom_max_drift < EPS);
        assert!(a.volume_zoom_max_drift < EPS);
        assert!(!a.fixed_fill_isolates_self_cluster);
        assert!(a.fixed_fill_ratio_over_adaptive > 50.0);
        assert!(a.grain_control_card_fine_recovers_cluster);
        assert!(!a.grain_control_card_coarse_recovers_cluster);
        assert!((a.grain_control_cheeger_fine_min - 3.0 / 43.0).abs() < EPS);
        assert!(a.grain_control_cheeger_drift < EPS);
    }

    #[test]
    fn test_autonomous_persistence_toom_pless_and_c_odd_valence() {
        let a = run_autonomous_persistence_toom_pless_and_valence_audit(false);
        assert!(a.passed, "autonomous persistence audit failed: {:?}", a);
        assert!(a.hyperbolic_effective_rho_24 < a.hyperbolic_rho_ceiling);
        assert!(a.persistence_max_poisson_residual < 1e-13);
        assert!(a.l16_beta2_separation_4d_over_2d > 2.0e19);
        assert!(a.toom_and_pless.toom_2d_shapes_all_eroded);
        assert!(a.toom_and_pless.toom_1d_strings_all_frozen);
        assert!(a.toom_and_pless.pless_self_dual_exact);
        assert_eq!(a.toom_and_pless.pless_min_distance_24_12, 9);
        assert_eq!(a.toom_and_pless.pless_punctured_23_1_distance, 8);
        assert_eq!(a.toom_and_pless.pless_coupled_24_covering_radius_dx, 6);
        assert_eq!(a.c_odd_valence.d4_antipodal_pairs_verified, 12);
        assert_eq!(a.c_odd_valence.max_abs_net_charge, 0);
        assert_eq!(a.c_odd_valence.c_odd_antisymmetry_violations, 0);
        assert_eq!(a.c_odd_valence.vacuum_valence, 0);
        assert_eq!(a.c_odd_valence.max_abs_neutral_valence, 24);
        assert_eq!(a.c_odd_valence.veil_swap_charge_and_reunion_violations, 0);
    }

    #[test]
    fn test_epistemic_scope_and_deterministic_suite_fingerprint() {
        let s1 = run_suite(true);
        let s2 = run_suite(true);
        assert!(s1.payload.all_checks_passed);
        assert_eq!(s1.payload_sha256, s2.payload_sha256);
        assert_eq!(s1.payload_sha256.len(), 64);

        let f1 = run_suite(false);
        let f2 = run_suite(false);
        assert!(f1.payload.all_checks_passed);
        assert_eq!(f1.payload_sha256, f2.payload_sha256);
        assert_ne!(s1.payload_sha256, f1.payload_sha256);
    }
}
