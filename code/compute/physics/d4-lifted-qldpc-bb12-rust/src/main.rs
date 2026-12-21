#![forbid(unsafe_code)]
#![deny(warnings)]

//! Weight-<=6, Girth->=4 D4 / 2T Lifted-Product & 4D Single-Shot qLDPC Codes
//! vs IBM Bivariate-Bicycle BB12 [[144, 12, 12]] Under Physical Rb-87 Tweezer Noise.
//!
//! Strictly deterministic: explicit SplitMix64 per-shot streams (independent of rayon thread
//! scheduling), BTreeMap ordering throughout, zero wall-clock seeds, zero volatile stdout digits,
//! fail-closed algebraic & distance-bound cross-checks, honest per-sector 2D AOD shuttle distances,
//! explicit (k_continuous, k_discrete) parameter disclosure, and paired negative controls.

use base::cli::RunArgs;
use base::json::to_pretty_json_deterministic;
use base::quat::hurwitz_2t_24;
use clap::Parser;
use rayon::prelude::*;
use serde::Serialize;
use sha2::{Digest, Sha256};
use std::collections::{BTreeMap, BTreeSet, VecDeque};
use std::f64::consts::PI;
use std::fs::File;
use std::io::Write;

// =================================================================================================
// 0. PHYSICAL RB-87 OPTICAL-TWEEZER CONSTANTS (100% MATCHED TO PREPRINT 0052/0053)
// =================================================================================================

const TWO_PI: f64 = 2.0 * PI;
const HBAR_J_S: f64 = 1.054_571_817e-34;
const K_BOLTZMANN_J_K: f64 = 1.380_649e-23;
const ATOMIC_MASS_UNIT_KG: f64 = 1.660_539_066_60e-27;
const M_RB87_KG: f64 = 86.909_180_527 * ATOMIC_MASS_UNIT_KG;
const LATTICE_PITCH_M: f64 = 4.0e-6;
const TRAP_DEPTH_KELVIN: f64 = 1.0e-3;
const NOMINAL_TRAP_FREQ_HZ: f64 = 50_000.0;
const NOMINAL_T2_S: f64 = 1.5;
const RYDBERG_GATE_DURATION_S: f64 = 0.5e-6;
const MID_CIRCUIT_READOUT_S: f64 = 500.0e-6;
const RESERVOIR_RELOAD_OVERHEAD_S: f64 = 150.0e-6;
const INITIAL_THERMAL_PHONONS: f64 = 0.15;
const RECOIL_DEPHASING_PER_PHONON: f64 = 2.5e-4;
const LOG2_OF_3: f64 = 1.584_962_500_721_156_3;
const WILSON_Z95: f64 = 1.959_963_984_540_054;

// =================================================================================================
// 1. DETERMINISTIC SPLITMIX64 PRNG & 16-POINT GAUSS-LEGENDRE QUADRATURE
// =================================================================================================

const GOLDEN64: u64 = 0x9e37_79b9_7f4a_7c15;
const STREAM_OFFSET64: u64 = 0x517c_c1b7_2722_0a95;
const MIX_MUL1: u64 = 0xbf58_476d_1ce4_e5b9;
const MIX_MUL2: u64 = 0x94d0_49bb_1331_11eb;
const INV_2POW53: f64 = 1.0 / 9_007_199_254_740_992.0;

#[inline]
fn mix64(mut z: u64) -> u64 {
    z = (z ^ (z >> 30)).wrapping_mul(MIX_MUL1);
    z = (z ^ (z >> 27)).wrapping_mul(MIX_MUL2);
    z ^ (z >> 31)
}

#[derive(Clone, Debug)]
struct DetRng {
    state: u64,
}

impl DetRng {
    fn from_stream(seed: u64, stream: u64) -> Self {
        let inner = mix64(
            stream
                .wrapping_add(1)
                .wrapping_mul(GOLDEN64)
                .wrapping_add(STREAM_OFFSET64),
        );
        Self {
            state: mix64(seed ^ inner),
        }
    }

    #[inline]
    fn next_u64(&mut self) -> u64 {
        self.state = self.state.wrapping_add(GOLDEN64);
        mix64(self.state)
    }

    #[inline]
    fn next_unit(&mut self) -> f64 {
        ((self.next_u64() >> 11) as f64) * INV_2POW53
    }

    #[inline]
    fn next_usize(&mut self, bound: usize) -> usize {
        debug_assert!(bound > 0);
        (self.next_u64() % (bound as u64)) as usize
    }

    #[inline]
    fn next_trit_nz(&mut self) -> u8 {
        ((self.next_u64() % 2) + 1) as u8
    }
}

fn build_gl16() -> ([f64; 16], [f64; 16]) {
    let n = 16usize;
    let mut nodes = [0.0f64; 16];
    let mut weights = [0.0f64; 16];
    let m = (n + 1) / 2;
    for i in 0..m {
        let mut x = (PI * ((i as f64) + 0.75) / ((n as f64) + 0.5)).cos();
        let mut dp = 0.0;
        for _ in 0..40 {
            let mut p0 = 1.0;
            let mut p1 = x;
            for k in 2..=n {
                let kf = k as f64;
                let pk = ((2.0 * kf - 1.0) * x * p1 - (kf - 1.0) * p0) / kf;
                p0 = p1;
                p1 = pk;
            }
            dp = (n as f64) * (x * p1 - p0) / (x * x - 1.0);
            let dx = p1 / dp;
            x -= dx;
            if dx.abs() < 1e-15 {
                break;
            }
        }
        let w = 2.0 / ((1.0 - x * x) * dp * dp);
        nodes[i] = -x;
        nodes[n - 1 - i] = x;
        weights[i] = w;
        weights[n - 1 - i] = w;
    }
    (nodes, weights)
}

fn min_jerk_heating_analytic(distance_m: f64, shuttle_time_s: f64, trap_freq_hz: f64) -> f64 {
    if distance_m == 0.0 {
        return 0.0;
    }
    let omega = TWO_PI * trap_freq_hz;
    let phi = omega * shuttle_time_s;
    let j_mag_sq = if phi < 1e-3 {
        (phi * phi) / 3600.0
    } else {
        let half = 0.5 * phi;
        let num = (phi * phi - 12.0) * half.sin() + 6.0 * phi * half.cos();
        let j_mag = (2.0 * num) / (phi * phi * phi * phi);
        j_mag * j_mag
    };
    let coeff = (60.0 * distance_m) / shuttle_time_s;
    (M_RB87_KG / (2.0 * HBAR_J_S * omega)) * coeff * coeff * j_mag_sq
}

fn min_jerk_heating_array_averaged(
    gl_nodes: &[f64; 16],
    gl_weights: &[f64; 16],
    distance_m: f64,
    shuttle_time_s: f64,
    trap_freq_hz: f64,
) -> f64 {
    if distance_m == 0.0 {
        return 0.0;
    }
    let inhom_frac = 0.02;
    let mut acc = 0.0;
    for i in 0..16 {
        let f_local = trap_freq_hz * (1.0 + inhom_frac * gl_nodes[i]);
        acc += 0.5 * gl_weights[i] * min_jerk_heating_analytic(distance_m, shuttle_time_s, f_local);
    }
    acc
}

fn heating_error_from_phonons(delta_n_bar: f64, trap_freq_hz: f64) -> f64 {
    let n_max_bound = (K_BOLTZMANN_J_K * TRAP_DEPTH_KELVIN) / (HBAR_J_S * TWO_PI * trap_freq_hz);
    let n_total = INITIAL_THERMAL_PHONONS + delta_n_bar;
    let p_dephase = -(-RECOIL_DEPHASING_PER_PHONON * delta_n_bar).exp_m1();
    let ratio = n_max_bound / n_total;
    let p_escape = if ratio > 700.0 { 0.0 } else { (-ratio).exp() };
    1.0 - (1.0 - p_dephase) * (1.0 - p_escape)
}

#[derive(Clone, Debug)]
struct HardwareOperatingPoint {
    regime_id: &'static str,
    p2q_qubit: f64,
    p_meas_qubit: f64,
    qutrit_gate_multiplier: f64,
    qutrit_meas_multiplier: f64,
    qutrit_readout_time_multiplier: f64,
    p_leak_qutrit: f64,
    p_loss_per_round: f64,
    trap_freq_hz: f64,
    t2_s: f64,
}

#[derive(Clone, Debug, Serialize)]
struct PerSectorShuttleTiming {
    rms_shuttle_dist_x_um: f64,
    rms_shuttle_dist_z_um: f64,
    max_shuttle_dist_x_um: f64,
    max_shuttle_dist_z_um: f64,
    optimal_shuttle_time_x_us: f64,
    optimal_shuttle_time_z_us: f64,
    shuttle_scale_factor: f64,
    heating_phonons_x_per_round: f64,
    heating_phonons_z_per_round: f64,
    heating_phonons_total_per_round: f64,
    p_heat_per_round: f64,
    p_idle_per_round: f64,
    p_transport_per_round: f64,
    round_time_us: f64,
    cycle_time_ms: f64,
    logical_clock_hz: f64,
}

/// Optimize (T_{s,X}, T_{s,Z}) independently using HONEST per-sector 2D AOD shuttle distances!
fn optimize_per_sector_shuttle_timing(
    gl_nodes: &[f64; 16],
    gl_weights: &[f64; 16],
    modulus: u8,
    layers_x: usize,
    layers_z: usize,
    rms_x_um: f64,
    rms_z_um: f64,
    max_x_um: f64,
    max_z_um: f64,
    rounds_per_cycle: usize,
    op: &HardwareOperatingPoint,
    shuttle_scale_factor: f64,
) -> PerSectorShuttleTiming {
    let readout_time_s = MID_CIRCUIT_READOUT_S
        * if modulus == 3 {
            op.qutrit_readout_time_multiplier
        } else {
            1.0
        };
    let reload_time_s = if op.p_loss_per_round > 0.0 {
        RESERVOIR_RELOAD_OVERHEAD_S
    } else {
        0.0
    };

    // Each sector optimizes its own transport time trading off its own heating vs its own idle duration:
    // min_{t_s} (layer_w * n_bar(d_rms, t_s) * RECOIL_DEPHASING + (2 * layer_w * t_s) / T2)
    // and then we refine jointly via coordinate golden-section search on exact p_transport_per_round!
    let eval_pair = |tx_s: f64, tz_s: f64| -> (f64, f64, f64, f64, f64, f64) {
        let dn_x = (layers_x as f64)
            * min_jerk_heating_array_averaged(
                gl_nodes,
                gl_weights,
                rms_x_um * 1e-6,
                tx_s,
                op.trap_freq_hz,
            );
        let dn_z = (layers_z as f64)
            * min_jerk_heating_array_averaged(
                gl_nodes,
                gl_weights,
                rms_z_um * 1e-6,
                tz_s,
                op.trap_freq_hz,
            );
        let dn_tot = dn_x + dn_z;
        let p_heat = heating_error_from_phonons(dn_tot, op.trap_freq_hz);
        let round_time_s = (layers_x as f64) * (2.0 * tx_s + RYDBERG_GATE_DURATION_S)
            + (layers_z as f64) * (2.0 * tz_s + RYDBERG_GATE_DURATION_S)
            + 2.0 * readout_time_s
            + reload_time_s;
        let p_idle = -(-round_time_s / op.t2_s).exp_m1();
        let p_trans = 1.0 - (1.0 - p_heat) * (1.0 - p_idle);
        (p_trans, dn_x, dn_z, p_heat, p_idle, round_time_s)
    };

    let opt_single = |dist_um: f64| -> f64 {
        let mut best_t = 120e-6;
        let mut best_val = f64::INFINITY;
        for i in 0..=80 {
            let t = 15e-6 * (1600.0_f64 / 15.0).powf((i as f64) / 80.0);
            let dn = min_jerk_heating_array_averaged(
                gl_nodes,
                gl_weights,
                dist_um * 1e-6,
                t,
                op.trap_freq_hz,
            );
            let score = RECOIL_DEPHASING_PER_PHONON * dn + (2.0 * t) / op.t2_s;
            if score < best_val {
                best_val = score;
                best_t = t;
            }
        }
        best_t
    };

    let mut tx_opt = opt_single(rms_x_um);
    let mut tz_opt = opt_single(rms_z_um);
    let inv_phi = (5.0_f64.sqrt() - 1.0) / 2.0;
    for _ in 0..3 {
        // Golden section on tx_opt
        let mut lo = (tx_opt * 0.7).max(10e-6);
        let mut hi = (tx_opt * 1.4).min(2000e-6);
        for _ in 0..24 {
            let c = hi - inv_phi * (hi - lo);
            let d = lo + inv_phi * (hi - lo);
            if eval_pair(c, tz_opt).0 < eval_pair(d, tz_opt).0 {
                hi = d;
            } else {
                lo = c;
            }
        }
        tx_opt = 0.5 * (lo + hi);

        // Golden section on tz_opt
        let mut lo2 = (tz_opt * 0.7).max(10e-6);
        let mut hi2 = (tz_opt * 1.4).min(2000e-6);
        for _ in 0..24 {
            let c = hi2 - inv_phi * (hi2 - lo2);
            let d = lo2 + inv_phi * (hi2 - lo2);
            if eval_pair(tx_opt, c).0 < eval_pair(tx_opt, d).0 {
                hi2 = d;
            } else {
                lo2 = c;
            }
        }
        tz_opt = 0.5 * (lo2 + hi2);
    }

    let tx_eff = tx_opt * shuttle_scale_factor;
    let tz_eff = tz_opt * shuttle_scale_factor;
    let (p_trans, dn_x, dn_z, p_heat, p_idle, round_time_s) = eval_pair(tx_eff, tz_eff);
    let cycle_time_ms = (rounds_per_cycle as f64) * round_time_s * 1e3;
    PerSectorShuttleTiming {
        rms_shuttle_dist_x_um: rms_x_um,
        rms_shuttle_dist_z_um: rms_z_um,
        max_shuttle_dist_x_um: max_x_um,
        max_shuttle_dist_z_um: max_z_um,
        optimal_shuttle_time_x_us: tx_eff * 1e6,
        optimal_shuttle_time_z_us: tz_eff * 1e6,
        shuttle_scale_factor,
        heating_phonons_x_per_round: dn_x,
        heating_phonons_z_per_round: dn_z,
        heating_phonons_total_per_round: dn_x + dn_z,
        p_heat_per_round: p_heat,
        p_idle_per_round: p_idle,
        p_transport_per_round: p_trans,
        round_time_us: round_time_s * 1e6,
        cycle_time_ms,
        logical_clock_hz: 1000.0 / cycle_time_ms,
    }
}

fn per_logical_error_rate(p_block: f64, k_qubit_equiv: f64) -> f64 {
    assert!(p_block.is_finite() && k_qubit_equiv.is_finite() && k_qubit_equiv > 0.0);
    if p_block <= 0.0 {
        return 0.0;
    }
    if p_block >= 1.0 {
        return 1.0;
    }
    -((-p_block).ln_1p() / k_qubit_equiv).exp_m1()
}

fn wilson_interval_95(failures: usize, trials: usize) -> (f64, f64) {
    assert!(trials > 0 && failures <= trials);
    let n = trials as f64;
    let p = (failures as f64) / n;
    let z2 = WILSON_Z95 * WILSON_Z95;
    let denom = 1.0 + z2 / n;
    let center = (p + z2 / (2.0 * n)) / denom;
    let half = (WILSON_Z95 / denom) * ((p * (1.0 - p)) / n + z2 / (4.0 * n * n)).sqrt();
    ((center - half).max(0.0), (center + half).min(1.0))
}

fn clopper_pearson_95(failures: usize, trials: usize) -> (f64, f64, f64) {
    assert!(trials > 0 && failures <= trials);
    let mut log_fact = vec![0.0f64; trials + 1];
    for i in 1..=trials {
        log_fact[i] = log_fact[i - 1] + (i as f64).ln();
    }
    let binom_cdf = |p: f64, k_max: usize| -> f64 {
        if p <= 0.0 {
            return 1.0;
        }
        if p >= 1.0 {
            return if k_max >= trials { 1.0 } else { 0.0 };
        }
        let lp = p.ln();
        let lq = (-p).ln_1p();
        let mut sum = 0.0;
        for j in 0..=k_max {
            let lt = log_fact[trials] - log_fact[j] - log_fact[trials - j]
                + (j as f64) * lp
                + ((trials - j) as f64) * lq;
            sum += lt.exp();
        }
        sum
    };
    let solve_upper = |alpha: f64| -> f64 {
        if failures == 0 {
            return 1.0 - alpha.powf(1.0 / (trials as f64));
        }
        if failures >= trials {
            return 1.0;
        }
        let mut lo = (failures as f64) / (trials as f64);
        let mut hi = 1.0 - 1e-15;
        for _ in 0..54 {
            let mid = 0.5 * (lo + hi);
            if binom_cdf(mid, failures) > alpha {
                lo = mid;
            } else {
                hi = mid;
            }
        }
        hi
    };
    let solve_lower = |alpha: f64| -> f64 {
        if failures == 0 {
            return 0.0;
        }
        if failures >= trials {
            return alpha.powf(1.0 / (trials as f64));
        }
        let mut lo = 1e-15;
        let mut hi = (failures as f64) / (trials as f64);
        for _ in 0..54 {
            let mid = 0.5 * (lo + hi);
            let tail = 1.0 - binom_cdf(mid, failures - 1);
            if tail > alpha {
                hi = mid;
            } else {
                lo = mid;
            }
        }
        lo
    };
    (solve_lower(0.025), solve_upper(0.025), solve_upper(0.05))
}

// =================================================================================================
// 2. SPARSE MODULAR MATRICES OVER GF(2) AND GF(3)
// =================================================================================================

#[derive(Clone, Debug)]
struct SparseModMatrix {
    rows: usize,
    cols: usize,
    modulus: u8,
    row_entries: Vec<Vec<(usize, u8)>>,
    col_entries: Vec<Vec<(usize, u8)>>,
    // Pre-flattened CSR for tight BP inner loops
    row_offsets: Vec<usize>,
    edge_col: Vec<usize>,
    edge_coeff: Vec<u8>,
    col_edges: Vec<Vec<usize>>,
}

impl SparseModMatrix {
    fn from_triples(
        rows: usize,
        cols: usize,
        modulus: u8,
        triples: &[(usize, usize, i32)],
    ) -> Self {
        assert!(modulus == 2 || modulus == 3);
        let m_i32 = modulus as i32;
        let mut accum: Vec<BTreeMap<usize, i32>> = vec![BTreeMap::new(); rows];
        for &(r, c, v) in triples {
            assert!(
                r < rows && c < cols,
                "triple out of bounds ({r},{c}) for {rows}x{cols}"
            );
            let entry = accum[r].entry(c).or_insert(0);
            *entry = (*entry + v).rem_euclid(m_i32);
        }
        let mut row_entries = vec![Vec::new(); rows];
        let mut col_entries = vec![Vec::new(); cols];
        for (r, map) in accum.into_iter().enumerate() {
            for (c, v) in map {
                let mv = v.rem_euclid(m_i32) as u8;
                if mv != 0 {
                    row_entries[r].push((c, mv));
                    col_entries[c].push((r, mv));
                }
            }
        }
        let mut row_offsets = Vec::with_capacity(rows + 1);
        let mut edge_col = Vec::new();
        let mut edge_coeff = Vec::new();
        let mut col_edges = vec![Vec::new(); cols];
        let mut cur = 0usize;
        for row in &row_entries {
            row_offsets.push(cur);
            for &(c, v) in row {
                col_edges[c].push(cur);
                edge_col.push(c);
                edge_coeff.push(v);
                cur += 1;
            }
        }
        row_offsets.push(cur);
        Self {
            rows,
            cols,
            modulus,
            row_entries,
            col_entries,
            row_offsets,
            edge_col,
            edge_coeff,
            col_edges,
        }
    }

    fn mat_vec(&self, v: &[u8]) -> Vec<u8> {
        debug_assert_eq!(v.len(), self.cols);
        let mut out = vec![0u8; self.rows];
        if self.modulus == 2 {
            for r in 0..self.rows {
                let mut acc = 0u8;
                for e in self.row_offsets[r]..self.row_offsets[r + 1] {
                    acc ^= v[self.edge_col[e]];
                }
                out[r] = acc & 1;
            }
        } else {
            for r in 0..self.rows {
                let mut acc = 0u32;
                for e in self.row_offsets[r]..self.row_offsets[r + 1] {
                    acc += (self.edge_coeff[e] as u32) * (v[self.edge_col[e]] as u32);
                }
                out[r] = (acc % 3) as u8;
            }
        }
        out
    }

    fn check_weight_stats(&self) -> (usize, usize, f64) {
        let mut min_w = usize::MAX;
        let mut max_w = 0usize;
        let mut sum = 0usize;
        for row in &self.row_entries {
            let w = row.len();
            if w < min_w {
                min_w = w;
            }
            if w > max_w {
                max_w = w;
            }
            sum += w;
        }
        (min_w, max_w, (sum as f64) / (self.rows as f64))
    }

    fn max_col_weight(&self) -> usize {
        self.col_entries.iter().map(|c| c.len()).max().unwrap_or(0)
    }

    fn exact_tanner_girth(&self) -> usize {
        let total = self.rows + self.cols;
        let mut best = usize::MAX;
        let mut dist = vec![-1i32; total];
        let mut parent = vec![usize::MAX; total];
        let mut queue = VecDeque::with_capacity(total);

        for src in 0..self.rows {
            dist.fill(-1);
            parent.fill(usize::MAX);
            queue.clear();
            dist[src] = 0;
            queue.push_back(src);

            while let Some(u) = queue.pop_front() {
                let du = dist[u] as usize;
                if 2 * du >= best {
                    continue;
                }
                if u < self.rows {
                    for &(c, _) in &self.row_entries[u] {
                        let v = self.rows + c;
                        if v == parent[u] {
                            continue;
                        }
                        if dist[v] == -1 {
                            dist[v] = (du + 1) as i32;
                            parent[v] = u;
                            queue.push_back(v);
                        } else {
                            let cyc = du + (dist[v] as usize) + 1;
                            if cyc < best {
                                best = cyc;
                            }
                        }
                    }
                } else {
                    let c = u - self.rows;
                    for &(r, _) in &self.col_entries[c] {
                        let v = r;
                        if v == parent[u] {
                            continue;
                        }
                        if dist[v] == -1 {
                            dist[v] = (du + 1) as i32;
                            parent[v] = u;
                            queue.push_back(v);
                        } else {
                            let cyc = du + (dist[v] as usize) + 1;
                            if cyc < best {
                                best = cyc;
                            }
                        }
                    }
                }
            }
            if best == 4 {
                return 4;
            }
        }
        best
    }

    fn exact_incidence_graph_girth(&self) -> usize {
        let n_verts = self.rows;
        let mut adj: Vec<Vec<(usize, usize)>> = vec![Vec::new(); n_verts];
        for (e, col) in self.col_entries.iter().enumerate() {
            assert_eq!(col.len(), 2, "expected column weight 2 in incidence matrix");
            let u = col[0].0;
            let v = col[1].0;
            adj[u].push((v, e));
            adj[v].push((u, e));
        }
        let mut best = usize::MAX;
        let mut dist = vec![-1i32; n_verts];
        let mut parent_edge = vec![usize::MAX; n_verts];
        let mut queue = VecDeque::with_capacity(n_verts);
        for src in 0..n_verts {
            dist.fill(-1);
            parent_edge.fill(usize::MAX);
            queue.clear();
            dist[src] = 0;
            queue.push_back(src);
            while let Some(u) = queue.pop_front() {
                let du = dist[u] as usize;
                if 2 * du >= best {
                    continue;
                }
                for &(v, e) in &adj[u] {
                    if e == parent_edge[u] {
                        continue;
                    }
                    if dist[v] == -1 {
                        dist[v] = (du + 1) as i32;
                        parent_edge[v] = e;
                        queue.push_back(v);
                    } else {
                        let cyc = du + (dist[v] as usize) + 1;
                        if cyc < best {
                            best = cyc;
                        }
                    }
                }
            }
            if best == 2 {
                return 2;
            }
        }
        best
    }
}

fn count_matmul_transpose_defects(a: &SparseModMatrix, b: &SparseModMatrix) -> usize {
    assert_eq!(a.cols, b.cols);
    assert_eq!(a.modulus, b.modulus);
    let m = a.modulus as u32;
    let mut defects = 0usize;
    let mut acc = vec![0u32; b.rows];
    let mut touched = Vec::new();
    for r in 0..a.rows {
        touched.clear();
        for &(c, av) in &a.row_entries[r] {
            for &(rb, bv) in &b.col_entries[c] {
                if acc[rb] == 0 {
                    touched.push(rb);
                }
                acc[rb] += (av as u32) * (bv as u32);
            }
        }
        for &rb in &touched {
            if acc[rb] % m != 0 {
                defects += 1;
            }
            acc[rb] = 0;
        }
    }
    defects
}

fn count_direct_product_defects(a: &SparseModMatrix, b: &SparseModMatrix) -> usize {
    assert_eq!(a.cols, b.rows);
    assert_eq!(a.modulus, b.modulus);
    let m = a.modulus as u32;
    let mut defects = 0usize;
    let mut acc = vec![0u32; b.cols];
    let mut touched = Vec::new();
    for r in 0..a.rows {
        touched.clear();
        for &(mid, av) in &a.row_entries[r] {
            for &(c, bv) in &b.row_entries[mid] {
                if acc[c] == 0 {
                    touched.push(c);
                }
                acc[c] += (av as u32) * (bv as u32);
            }
        }
        for &c in &touched {
            if acc[c] % m != 0 {
                defects += 1;
            }
            acc[c] = 0;
        }
    }
    defects
}

#[inline]
fn dot_mod(a: &[u8], b: &[u8], modulus: u8) -> u8 {
    let mut s = 0u32;
    for (&x, &y) in a.iter().zip(b.iter()) {
        s += (x as u32) * (y as u32);
    }
    (s % (modulus as u32)) as u8
}

#[inline]
fn hamming_weight(v: &[u8]) -> usize {
    v.iter().filter(|&&x| x != 0).count()
}

fn exact_rank_and_nullspace(h: &SparseModMatrix, compute_nullspace: bool) -> (usize, Vec<Vec<u8>>) {
    let rows = h.rows;
    let cols = h.cols;
    let mut pivot_cols = Vec::new();
    if h.modulus == 2 {
        let n_words = cols.div_ceil(64);
        let mut mat = vec![vec![0u64; n_words]; rows];
        for r in 0..rows {
            for &(c, _) in &h.row_entries[r] {
                mat[r][c >> 6] |= 1u64 << (c & 63);
            }
        }
        let mut piv_row = 0usize;
        for col in 0..cols {
            if piv_row >= rows {
                break;
            }
            let w = col >> 6;
            let mask = 1u64 << (col & 63);
            let Some(f_row) = (piv_row..rows).find(|&r| (mat[r][w] & mask) != 0) else {
                continue;
            };
            if f_row != piv_row {
                mat.swap(piv_row, f_row);
            }
            let piv_slice = mat[piv_row].clone();
            for r in 0..rows {
                if r != piv_row && (mat[r][w] & mask) != 0 {
                    for k in 0..n_words {
                        mat[r][k] ^= piv_slice[k];
                    }
                }
            }
            pivot_cols.push(col);
            piv_row += 1;
        }
        let mut null_basis = Vec::new();
        if compute_nullspace {
            let mut is_piv = vec![false; cols];
            for &pc in &pivot_cols {
                is_piv[pc] = true;
            }
            for free_col in 0..cols {
                if is_piv[free_col] {
                    continue;
                }
                let fw = free_col >> 6;
                let fmask = 1u64 << (free_col & 63);
                let mut vec = vec![0u8; cols];
                vec[free_col] = 1;
                for (r, &pc) in pivot_cols.iter().enumerate() {
                    if (mat[r][fw] & fmask) != 0 {
                        vec[pc] = 1;
                    }
                }
                null_basis.push(vec);
            }
        }
        (pivot_cols.len(), null_basis)
    } else {
        let mut dense = vec![vec![0u8; cols]; rows];
        for r in 0..rows {
            for &(c, v) in &h.row_entries[r] {
                dense[r][c] = v;
            }
        }
        let mut piv_row = 0usize;
        let mut nz_buf = Vec::with_capacity(cols);
        for col in 0..cols {
            if piv_row >= rows {
                break;
            }
            let Some(f_row) = (piv_row..rows).find(|&r| dense[r][col] != 0) else {
                continue;
            };
            if f_row != piv_row {
                dense.swap(piv_row, f_row);
            }
            nz_buf.clear();
            if dense[piv_row][col] == 2 {
                for j in col..cols {
                    let v = dense[piv_row][j];
                    if v != 0 {
                        dense[piv_row][j] = (v * 2) % 3;
                        nz_buf.push(j);
                    }
                }
            } else {
                for j in col..cols {
                    if dense[piv_row][j] != 0 {
                        nz_buf.push(j);
                    }
                }
            }
            let piv_clone = dense[piv_row].clone();
            for r in 0..rows {
                if r == piv_row {
                    continue;
                }
                let f = dense[r][col];
                if f == 0 {
                    continue;
                }
                for &j in &nz_buf {
                    dense[r][j] = (dense[r][j] + 3 - ((f * piv_clone[j]) % 3)) % 3;
                }
            }
            pivot_cols.push(col);
            piv_row += 1;
        }
        let mut null_basis = Vec::new();
        if compute_nullspace {
            let mut is_piv = vec![false; cols];
            for &pc in &pivot_cols {
                is_piv[pc] = true;
            }
            for free_col in 0..cols {
                if is_piv[free_col] {
                    continue;
                }
                let mut vec = vec![0u8; cols];
                vec[free_col] = 1;
                for (r, &pc) in pivot_cols.iter().enumerate() {
                    let val = dense[r][free_col];
                    if val != 0 {
                        vec[pc] = (3 - val) % 3;
                    }
                }
                null_basis.push(vec);
            }
        }
        (pivot_cols.len(), null_basis)
    }
}

fn extract_complementary_logicals(
    h_stab: &SparseModMatrix,
    h_orth: &SparseModMatrix,
    expected_k: usize,
) -> Vec<Vec<u8>> {
    let modulus = h_orth.modulus;
    let n = h_orth.cols;
    let (_, null_basis) = exact_rank_and_nullspace(h_orth, true);

    let mut basis: Vec<Vec<u8>> = Vec::new();
    let mut basis_nz: Vec<Vec<usize>> = Vec::new();
    let mut piv_col: Vec<usize> = Vec::new();

    let mut try_insert = |vec_in: &[u8]| -> bool {
        let mut v = vec_in.to_vec();
        for i in 0..basis.len() {
            let pc = piv_col[i];
            let f = v[pc];
            if f == 0 {
                continue;
            }
            let b = &basis[i];
            if modulus == 2 {
                for &j in &basis_nz[i] {
                    v[j] ^= b[j];
                }
            } else {
                for &j in &basis_nz[i] {
                    v[j] = (v[j] + 3 - ((f * b[j]) % 3)) % 3;
                }
            }
        }
        let mut first_nz = None;
        let mut nz = Vec::new();
        for j in 0..n {
            if v[j] != 0 {
                if first_nz.is_none() {
                    first_nz = Some(j);
                }
                nz.push(j);
            }
        }
        let Some(fnz) = first_nz else { return false };
        if modulus == 3 && v[fnz] == 2 {
            for &j in &nz {
                v[j] = (v[j] * 2) % 3;
            }
        }
        basis.push(v);
        basis_nz.push(nz);
        piv_col.push(fnz);
        true
    };

    for r in 0..h_stab.rows {
        let mut row = vec![0u8; n];
        for &(c, v) in &h_stab.row_entries[r] {
            row[c] = v;
        }
        try_insert(&row);
    }

    let mut logicals = Vec::new();
    for cand in &null_basis {
        if try_insert(cand) {
            logicals.push(cand.clone());
        }
    }
    assert_eq!(logicals.len(), expected_k, "logical basis count mismatch");
    logicals
}

fn build_symplectic_bases(
    h_x: &SparseModMatrix,
    h_z: &SparseModMatrix,
    k: usize,
) -> (Vec<Vec<u8>>, Vec<Vec<u8>>) {
    let modulus = h_x.modulus;
    let n = h_x.cols;
    let raw_x = extract_complementary_logicals(h_x, h_z, k);
    let raw_z = extract_complementary_logicals(h_z, h_x, k);

    let mut aug = vec![vec![0u8; 2 * k]; k];
    for i in 0..k {
        for j in 0..k {
            aug[i][j] = dot_mod(&raw_x[i], &raw_z[j], modulus);
        }
        aug[i][k + i] = 1;
    }
    for col in 0..k {
        let piv = (col..k)
            .find(|&r| aug[r][col] != 0)
            .expect("singular symplectic Gram matrix");
        if piv != col {
            aug.swap(col, piv);
        }
        let inv_p = if modulus == 2 || aug[col][col] == 1 {
            1
        } else {
            2
        };
        if inv_p != 1 {
            for j in col..(2 * k) {
                aug[col][j] = (aug[col][j] * inv_p) % modulus;
            }
        }
        let p_row = aug[col].clone();
        for r in 0..k {
            if r == col {
                continue;
            }
            let f = aug[r][col];
            if f == 0 {
                continue;
            }
            for j in col..(2 * k) {
                aug[r][j] = (aug[r][j] + modulus - ((f * p_row[j]) % modulus)) % modulus;
            }
        }
    }

    let mut paired_x = vec![vec![0u8; n]; k];
    for i in 0..k {
        for j in 0..k {
            let coeff = aug[i][k + j];
            if coeff == 0 {
                continue;
            }
            for c in 0..n {
                paired_x[i][c] = (paired_x[i][c] + coeff * raw_x[j][c]) % modulus;
            }
        }
    }

    for i in 0..k {
        assert!(h_z.mat_vec(&paired_x[i]).iter().all(|&x| x == 0));
        assert!(h_x.mat_vec(&raw_z[i]).iter().all(|&x| x == 0));
        for j in 0..k {
            assert_eq!(
                dot_mod(&paired_x[i], &raw_z[j], modulus),
                if i == j { 1 } else { 0 }
            );
        }
    }
    (paired_x, raw_z)
}

fn reduce_weight_by_stabilizers(
    vec_in: &[u8],
    h_stab: &SparseModMatrix,
    max_passes: usize,
) -> Vec<u8> {
    let modulus = h_stab.modulus;
    let mut v = vec_in.to_vec();
    for _ in 0..max_passes {
        let mut improved = false;
        for row in &h_stab.row_entries {
            for scale in 1..modulus {
                let mut delta = 0i32;
                for &(c, rv) in row {
                    let old_v = v[c];
                    let new_v = (old_v + scale * rv) % modulus;
                    if old_v != 0 && new_v == 0 {
                        delta -= 1;
                    } else if old_v == 0 && new_v != 0 {
                        delta += 1;
                    }
                }
                if delta < 0 {
                    for &(c, rv) in row {
                        v[c] = (v[c] + scale * rv) % modulus;
                    }
                    improved = true;
                }
            }
        }
        if !improved {
            break;
        }
    }
    v
}

// =================================================================================================
// 3. GENUINE BP-OSD-0/2 DECODERS OVER GF(2) AND GF(3) (PLUS BP-ONLY NEGATIVE CONTROL)
// =================================================================================================

#[derive(Clone, Debug)]
struct BpOsdResult {
    correction: Vec<u8>,
    bp_converged: bool,
    residual_syn_weight: usize,
}

/// Genuine GF(2) Damped Sum-Product BP + Bit-Packed u64 OSD-0 / OSD-2 (osd_order = -1 => BP-only).
/// Uses exact 2-state tanh/atanh check-node convolution with finite LLR clamping `[-30, +30]`
/// (degree-1 checks emit exact finite hard-evidence `±30.0`, eliminating `Inf - Inf = NaN`)
/// and the exact same damping (`0.65`) and flooding schedule as `decode_bp_osd_gf3`.
fn decode_bp_osd_gf2(
    h: &SparseModMatrix,
    syndrome: &[u8],
    prior_prob: &[f64],
    osd_order: i8,
    max_bp_iters: usize,
    damping: f64,
    osd_lambda: usize,
) -> BpOsdResult {
    debug_assert_eq!(h.modulus, 2);
    let m = h.rows;
    let n = h.cols;
    if syndrome.iter().all(|&s| s == 0) {
        return BpOsdResult {
            correction: vec![0u8; n],
            bp_converged: true,
            residual_syn_weight: 0,
        };
    }

    const LLR_CLAMP: f64 = 30.0;
    let tanh_max = (0.5 * LLR_CLAMP).tanh();

    let mut channel_llr = vec![0.0f64; n];
    let mut post_llr = vec![0.0f64; n];
    for v in 0..n {
        let p = prior_prob[v].clamp(1e-9, 0.499_999);
        let llr = ((1.0 - p) / p).ln().clamp(-LLR_CLAMP, LLR_CLAMP);
        channel_llr[v] = llr;
        post_llr[v] = llr;
    }

    let total_edges = h.edge_col.len();
    let mut q_msg = vec![0.0f64; total_edges];
    let mut r_msg = vec![0.0f64; total_edges];
    for e in 0..total_edges {
        q_msg[e] = channel_llr[h.edge_col[e]];
    }
    let max_deg = h.row_entries.iter().map(|r| r.len()).max().unwrap_or(1).max(1);
    let mut t_buf = vec![0.0f64; max_deg];
    let mut f_buf = vec![0.0f64; max_deg + 1];
    let mut b_buf = vec![0.0f64; max_deg + 1];
    let mut hard = vec![0u8; n];

    for _ in 0..max_bp_iters {
        // 1. Check-to-variable exact Sum-Product update
        for r in 0..m {
            let start = h.row_offsets[r];
            let end = h.row_offsets[r + 1];
            let deg = end - start;
            if deg == 0 {
                continue;
            }
            let s_sign = if syndrome[r] != 0 { -1.0 } else { 1.0 };
            if deg == 1 {
                r_msg[start] = s_sign * LLR_CLAMP;
                continue;
            }
            for k in 0..deg {
                t_buf[k] = (0.5 * q_msg[start + k].clamp(-LLR_CLAMP, LLR_CLAMP)).tanh();
            }
            f_buf[0] = 1.0;
            for k in 0..deg {
                f_buf[k + 1] = f_buf[k] * t_buf[k];
            }
            b_buf[deg] = 1.0;
            for k in (0..deg).rev() {
                b_buf[k] = b_buf[k + 1] * t_buf[k];
            }
            for k in 0..deg {
                let prod = (s_sign * f_buf[k] * b_buf[k + 1]).clamp(-tanh_max, tanh_max);
                r_msg[start + k] = (2.0 * prod.atanh()).clamp(-LLR_CLAMP, LLR_CLAMP);
            }
        }

        // 2. Variable posterior + damped extrinsic variable-to-check update (matching GF(3) schedule)
        for v in 0..n {
            let ce = &h.col_edges[v];
            let mut total = channel_llr[v];
            for &e in ce {
                total += r_msg[e];
            }
            post_llr[v] = total;
            hard[v] = if total < 0.0 { 1 } else { 0 };
            for &e in ce {
                let ext = (total - r_msg[e]).clamp(-LLR_CLAMP, LLR_CLAMP);
                q_msg[e] = ((1.0 - damping) * q_msg[e] + damping * ext).clamp(-LLR_CLAMP, LLR_CLAMP);
            }
        }

        assert!(
            post_llr.iter().all(|x| x.is_finite()),
            "fail-closed: non-finite post_llr detected in decode_bp_osd_gf2"
        );

        let mut ok = true;
        for r in 0..m {
            let mut acc = 0u8;
            for e in h.row_offsets[r]..h.row_offsets[r + 1] {
                acc ^= hard[h.edge_col[e]];
            }
            if acc != syndrome[r] {
                ok = false;
                break;
            }
        }
        if ok {
            return BpOsdResult {
                correction: hard,
                bp_converged: true,
                residual_syn_weight: 0,
            };
        }
    }

    if osd_order < 0 {
        let res = h.mat_vec(&hard);
        let res_w = res
            .iter()
            .zip(syndrome.iter())
            .filter(|&(&a, &b)| a != b)
            .count();
        return BpOsdResult {
            correction: hard,
            bp_converged: false,
            residual_syn_weight: res_w,
        };
    }

    // Reliability-ordered bit-packed GF(2) OSD-0 / OSD-2
    let mut perm: Vec<usize> = (0..n).collect();
    perm.sort_by(|&a, &b| {
        post_llr[a]
            .total_cmp(&post_llr[b])
            .then_with(|| a.cmp(&b))
    });
    let mut inv_perm = vec![0usize; n];
    for (j, &v) in perm.iter().enumerate() {
        inv_perm[v] = j;
    }

    let n_words = (n + 1).div_ceil(64);
    let mut packed = vec![vec![0u64; n_words]; m];
    let rhs_w = n >> 6;
    let rhs_mask = 1u64 << (n & 63);
    for r in 0..m {
        for e in h.row_offsets[r]..h.row_offsets[r + 1] {
            let j = inv_perm[h.edge_col[e]];
            packed[r][j >> 6] |= 1u64 << (j & 63);
        }
        if syndrome[r] != 0 {
            packed[r][rhs_w] |= rhs_mask;
        }
    }

    let mut pivot_cols = Vec::with_capacity(m);
    let mut free_cols = Vec::with_capacity(n);
    let mut piv_row = 0usize;
    for j in 0..n {
        if piv_row >= m {
            free_cols.push(j);
            continue;
        }
        let w = j >> 6;
        let mask = 1u64 << (j & 63);
        let Some(f_row) = (piv_row..m).find(|&r| (packed[r][w] & mask) != 0) else {
            free_cols.push(j);
            continue;
        };
        if f_row != piv_row {
            packed.swap(piv_row, f_row);
        }
        let piv_slice = packed[piv_row].clone();
        for r in 0..m {
            if r != piv_row && (packed[r][w] & mask) != 0 {
                for k in 0..n_words {
                    packed[r][k] ^= piv_slice[k];
                }
            }
        }
        pivot_cols.push(j);
        piv_row += 1;
    }

    let rank = pivot_cols.len();
    let mut rhs_bits = vec![0u8; rank];
    let mut piv_cost = vec![0.0f64; rank];
    for i in 0..rank {
        rhs_bits[i] = if (packed[i][rhs_w] & rhs_mask) != 0 {
            1
        } else {
            0
        };
        piv_cost[i] = channel_llr[perm[pivot_cols[i]]].max(1e-6);
    }

    let mut best_cost = 0.0f64;
    for i in 0..rank {
        if rhs_bits[i] != 0 {
            best_cost += piv_cost[i];
        }
    }
    let mut best_t1: Option<usize> = None;
    let mut best_t2: Option<usize> = None;

    if osd_order >= 2 && !free_cols.is_empty() {
        let lam = osd_lambda.min(free_cols.len());
        let mut free_bits: Vec<Vec<u8>> = Vec::with_capacity(lam);
        let mut free_cost = Vec::with_capacity(lam);
        for &j in &free_cols[..lam] {
            let w = j >> 6;
            let mask = 1u64 << (j & 63);
            let mut col = vec![0u8; rank];
            for i in 0..rank {
                if (packed[i][w] & mask) != 0 {
                    col[i] = 1;
                }
            }
            free_bits.push(col);
            free_cost.push(channel_llr[perm[j]].max(1e-6));
        }
        // Weight-1 combinations
        for a in 0..lam {
            let ca = &free_bits[a];
            let mut cost = free_cost[a];
            for i in 0..rank {
                if (rhs_bits[i] ^ ca[i]) != 0 {
                    cost += piv_cost[i];
                }
            }
            if cost < best_cost {
                best_cost = cost;
                best_t1 = Some(a);
                best_t2 = None;
            }
        }
        // Weight-2 combinations
        for a in 0..lam {
            let ca = &free_bits[a];
            let cost_a = free_cost[a];
            for b in (a + 1)..lam {
                let cb = &free_bits[b];
                let mut cost = cost_a + free_cost[b];
                for i in 0..rank {
                    if (rhs_bits[i] ^ ca[i] ^ cb[i]) != 0 {
                        cost += piv_cost[i];
                    }
                }
                if cost < best_cost {
                    best_cost = cost;
                    best_t1 = Some(a);
                    best_t2 = Some(b);
                }
            }
        }
    }

    let mut sol = vec![0u8; n];
    let c1 = best_t1.map(|a| free_cols[a]);
    let c2 = best_t2.map(|b| free_cols[b]);
    if let Some(j1) = c1 {
        sol[perm[j1]] = 1;
    }
    if let Some(j2) = c2 {
        sol[perm[j2]] = 1;
    }
    for i in 0..rank {
        let mut bit = rhs_bits[i];
        if let Some(j1) = c1 {
            if (packed[i][j1 >> 6] & (1u64 << (j1 & 63))) != 0 {
                bit ^= 1;
            }
        }
        if let Some(j2) = c2 {
            if (packed[i][j2 >> 6] & (1u64 << (j2 & 63))) != 0 {
                bit ^= 1;
            }
        }
        sol[perm[pivot_cols[i]]] = bit;
    }

    let res = h.mat_vec(&sol);
    let res_w = res
        .iter()
        .zip(syndrome.iter())
        .filter(|&(&a, &b)| a != b)
        .count();

    BpOsdResult {
        correction: sol,
        bp_converged: false,
        residual_syn_weight: res_w,
    }
}

/// Genuine GF(3) Damped Circular-Convolution BP + Reliability-Ordered OSD-0 / OSD-2 (osd_order = -1 => BP-only).
fn decode_bp_osd_gf3(
    h: &SparseModMatrix,
    syndrome: &[u8],
    prior_prob: &[f64],
    osd_order: i8,
    max_bp_iters: usize,
    damping: f64,
    osd_lambda: usize,
) -> BpOsdResult {
    debug_assert_eq!(h.modulus, 3);
    let m = h.rows;
    let n = h.cols;
    if syndrome.iter().all(|&s| s == 0) {
        return BpOsdResult {
            correction: vec![0u8; n],
            bp_converged: true,
            residual_syn_weight: 0,
        };
    }

    let mut prior0 = vec![0.0f64; n];
    let mut prior1 = vec![0.0f64; n];
    let mut nll_nz_cost = vec![0.0f64; n];
    for v in 0..n {
        let p = prior_prob[v].clamp(1e-9, 0.666_665);
        prior0[v] = 1.0 - p;
        prior1[v] = 0.5 * p;
        nll_nz_cost[v] = ((1.0 - p) / (0.5 * p)).ln().max(1e-6);
    }

    let total_edges = h.edge_col.len();
    let mut q_msg = vec![0.0f64; 3 * total_edges];
    let mut r_msg = vec![1.0 / 3.0; 3 * total_edges];
    for e in 0..total_edges {
        let v = h.edge_col[e];
        q_msg[3 * e] = prior0[v];
        q_msg[3 * e + 1] = prior1[v];
        q_msg[3 * e + 2] = prior1[v];
    }

    let mut post0 = vec![0.0f64; n];
    let mut hard = vec![0u8; n];
    let max_deg = h.row_entries.iter().map(|r| r.len()).max().unwrap_or(1).max(1);
    let mut a0 = vec![0.0f64; max_deg];
    let mut a1 = vec![0.0f64; max_deg];
    let mut a2 = vec![0.0f64; max_deg];
    let mut f0 = vec![0.0f64; max_deg + 1];
    let mut f1 = vec![0.0f64; max_deg + 1];
    let mut f2 = vec![0.0f64; max_deg + 1];
    let mut b0 = vec![0.0f64; max_deg + 1];
    let mut b1 = vec![0.0f64; max_deg + 1];
    let mut b2 = vec![0.0f64; max_deg + 1];

    for _ in 0..max_bp_iters {
        // 1. Check-to-variable exact circular convolution
        for r in 0..m {
            let start = h.row_offsets[r];
            let end = h.row_offsets[r + 1];
            let deg = end - start;
            let s = syndrome[r] as usize;
            for k in 0..deg {
                let e = start + k;
                let q0 = q_msg[3 * e];
                let q1 = q_msg[3 * e + 1];
                let q2 = q_msg[3 * e + 2];
                if h.edge_coeff[e] == 1 {
                    a0[k] = q0;
                    a1[k] = q1;
                    a2[k] = q2;
                } else {
                    a0[k] = q0;
                    a1[k] = q2;
                    a2[k] = q1;
                }
            }
            f0[0] = 1.0;
            f1[0] = 0.0;
            f2[0] = 0.0;
            for k in 0..deg {
                let (p0, p1, p2) = (f0[k], f1[k], f2[k]);
                let (c0, c1, c2) = (a0[k], a1[k], a2[k]);
                f0[k + 1] = p0 * c0 + p1 * c2 + p2 * c1;
                f1[k + 1] = p0 * c1 + p1 * c0 + p2 * c2;
                f2[k + 1] = p0 * c2 + p1 * c1 + p2 * c0;
            }
            b0[deg] = 1.0;
            b1[deg] = 0.0;
            b2[deg] = 0.0;
            for k in (0..deg).rev() {
                let (p0, p1, p2) = (b0[k + 1], b1[k + 1], b2[k + 1]);
                let (c0, c1, c2) = (a0[k], a1[k], a2[k]);
                b0[k] = p0 * c0 + p1 * c2 + p2 * c1;
                b1[k] = p0 * c1 + p1 * c0 + p2 * c2;
                b2[k] = p0 * c2 + p1 * c1 + p2 * c0;
            }
            for k in 0..deg {
                let e = start + k;
                let e0 = f0[k] * b0[k + 1] + f1[k] * b2[k + 1] + f2[k] * b1[k + 1];
                let e1 = f0[k] * b1[k + 1] + f1[k] * b0[k + 1] + f2[k] * b2[k + 1];
                let e2 = f0[k] * b2[k + 1] + f1[k] * b1[k + 1] + f2[k] * b0[k + 1];
                let ext = [e0, e1, e2];
                let coeff = h.edge_coeff[e] as usize;
                let rx0 = ext[s];
                let rx1 = ext[(s + 3 - coeff) % 3];
                let rx2 = ext[(s + 3 - ((2 * coeff) % 3)) % 3];
                let norm = rx0 + rx1 + rx2;
                if norm > 0.0 {
                    let inv = 1.0 / norm;
                    r_msg[3 * e] = rx0 * inv;
                    r_msg[3 * e + 1] = rx1 * inv;
                    r_msg[3 * e + 2] = rx2 * inv;
                } else {
                    r_msg[3 * e] = 1.0 / 3.0;
                    r_msg[3 * e + 1] = 1.0 / 3.0;
                    r_msg[3 * e + 2] = 1.0 / 3.0;
                }
            }
        }

        // 2. Variable posterior + damped extrinsic variable-to-check update
        for v in 0..n {
            let ce = &h.col_edges[v];
            let deg = ce.len();
            let mut p0 = prior0[v];
            let mut p1 = prior1[v];
            let mut p2 = prior1[v];
            for &e in ce {
                p0 *= r_msg[3 * e];
                p1 *= r_msg[3 * e + 1];
                p2 *= r_msg[3 * e + 2];
                let s = p0 + p1 + p2;
                if s > 0.0 {
                    let inv = 1.0 / s;
                    p0 *= inv;
                    p1 *= inv;
                    p2 *= inv;
                }
            }
            post0[v] = p0;
            hard[v] = if p0 >= p1 && p0 >= p2 {
                0
            } else if p1 >= p2 {
                1
            } else {
                2
            };

            for k in 0..deg {
                let ek = ce[k];
                let mut m0 = prior0[v];
                let mut m1 = prior1[v];
                let mut m2 = prior1[v];
                for j in 0..deg {
                    if j == k {
                        continue;
                    }
                    let ej = ce[j];
                    m0 *= r_msg[3 * ej];
                    m1 *= r_msg[3 * ej + 1];
                    m2 *= r_msg[3 * ej + 2];
                    let sm = m0 + m1 + m2;
                    if sm > 0.0 {
                        let inv = 1.0 / sm;
                        m0 *= inv;
                        m1 *= inv;
                        m2 *= inv;
                    }
                }
                let n0 = (1.0 - damping) * q_msg[3 * ek] + damping * m0;
                let n1 = (1.0 - damping) * q_msg[3 * ek + 1] + damping * m1;
                let n2 = (1.0 - damping) * q_msg[3 * ek + 2] + damping * m2;
                let sn = n0 + n1 + n2;
                let inv = if sn > 0.0 { 1.0 / sn } else { 1.0 / 3.0 };
                q_msg[3 * ek] = n0 * inv;
                q_msg[3 * ek + 1] = n1 * inv;
                q_msg[3 * ek + 2] = n2 * inv;
            }
        }

        assert!(
            post0.iter().all(|x| x.is_finite()),
            "fail-closed: non-finite post0 detected in decode_bp_osd_gf3"
        );

        let mut ok = true;
        for r in 0..m {
            let mut acc = 0u32;
            for e in h.row_offsets[r]..h.row_offsets[r + 1] {
                acc += (h.edge_coeff[e] as u32) * (hard[h.edge_col[e]] as u32);
            }
            if (acc % 3) as u8 != syndrome[r] {
                ok = false;
                break;
            }
        }
        if ok {
            return BpOsdResult {
                correction: hard,
                bp_converged: true,
                residual_syn_weight: 0,
            };
        }
    }

    if osd_order < 0 {
        let res = h.mat_vec(&hard);
        let res_w = res
            .iter()
            .zip(syndrome.iter())
            .filter(|&(&a, &b)| a != b)
            .count();
        return BpOsdResult {
            correction: hard,
            bp_converged: false,
            residual_syn_weight: res_w,
        };
    }

    // Column-ordered GF(3) OSD-0 / OSD-2
    let mut perm: Vec<usize> = (0..n).collect();
    perm.sort_by(|&a, &b| {
        post0[a]
            .total_cmp(&post0[b])
            .then_with(|| a.cmp(&b))
    });
    let mut inv_perm = vec![0usize; n];
    for (j, &v) in perm.iter().enumerate() {
        inv_perm[v] = j;
    }

    let aug_cols = n + 1;
    let mut dense = vec![vec![0u8; aug_cols]; m];
    for r in 0..m {
        for e in h.row_offsets[r]..h.row_offsets[r + 1] {
            dense[r][inv_perm[h.edge_col[e]]] = h.edge_coeff[e];
        }
        dense[r][n] = syndrome[r];
    }

    let mut pivot_cols = Vec::with_capacity(m);
    let mut free_cols = Vec::with_capacity(n);
    let mut nz_buf = Vec::with_capacity(aug_cols);
    let mut piv_row = 0usize;
    for j in 0..n {
        if piv_row >= m {
            free_cols.push(j);
            continue;
        }
        let Some(f_row) = (piv_row..m).find(|&r| dense[r][j] != 0) else {
            free_cols.push(j);
            continue;
        };
        if f_row != piv_row {
            dense.swap(piv_row, f_row);
        }
        nz_buf.clear();
        if dense[piv_row][j] == 2 {
            for col in j..aug_cols {
                let v = dense[piv_row][col];
                if v != 0 {
                    dense[piv_row][col] = (v * 2) % 3;
                    nz_buf.push(col);
                }
            }
        } else {
            for col in j..aug_cols {
                if dense[piv_row][col] != 0 {
                    nz_buf.push(col);
                }
            }
        }
        let piv_clone = dense[piv_row].clone();
        for r in 0..m {
            if r == piv_row {
                continue;
            }
            let f = dense[r][j];
            if f == 0 {
                continue;
            }
            for &col in &nz_buf {
                dense[r][col] = (dense[r][col] + 3 - ((f * piv_clone[col]) % 3)) % 3;
            }
        }
        pivot_cols.push(j);
        piv_row += 1;
    }

    let rank = pivot_cols.len();
    let mut rhs_vec = vec![0u8; rank];
    let mut piv_cost = vec![0.0f64; rank];
    for i in 0..rank {
        rhs_vec[i] = dense[i][n];
        piv_cost[i] = nll_nz_cost[perm[pivot_cols[i]]];
    }

    let mut best_cost = 0.0f64;
    for i in 0..rank {
        if rhs_vec[i] != 0 {
            best_cost += piv_cost[i];
        }
    }
    let mut best_t1: Option<(usize, u8)> = None;
    let mut best_t2: Option<(usize, u8)> = None;

    if osd_order >= 2 && !free_cols.is_empty() {
        let lam = osd_lambda.min(free_cols.len());
        let mut free_col_vals: Vec<Vec<u8>> = Vec::with_capacity(lam);
        let mut free_cost = Vec::with_capacity(lam);
        for &j in &free_cols[..lam] {
            let mut col = vec![0u8; rank];
            for i in 0..rank {
                col[i] = dense[i][j];
            }
            free_col_vals.push(col);
            free_cost.push(nll_nz_cost[perm[j]]);
        }
        for a in 0..lam {
            let ca = &free_col_vals[a];
            for va in 1..=2u8 {
                let mut cost = free_cost[a];
                for i in 0..rank {
                    let ev = (rhs_vec[i] + 3 - ((ca[i] * va) % 3)) % 3;
                    if ev != 0 {
                        cost += piv_cost[i];
                    }
                }
                if cost < best_cost {
                    best_cost = cost;
                    best_t1 = Some((a, va));
                    best_t2 = None;
                }
            }
        }
        for a in 0..lam {
            let ca = &free_col_vals[a];
            let cost_a = free_cost[a];
            for b in (a + 1)..lam {
                let cb = &free_col_vals[b];
                let cost_ab = cost_a + free_cost[b];
                for va in 1..=2u8 {
                    for vb in 1..=2u8 {
                        let mut cost = cost_ab;
                        for i in 0..rank {
                            let sub = (ca[i] * va + cb[i] * vb) % 3;
                            let ev = (rhs_vec[i] + 3 - sub) % 3;
                            if ev != 0 {
                                cost += piv_cost[i];
                            }
                        }
                        if cost < best_cost {
                            best_cost = cost;
                            best_t1 = Some((a, va));
                            best_t2 = Some((b, vb));
                        }
                    }
                }
            }
        }
    }

    let mut sol = vec![0u8; n];
    if let Some((a, va)) = best_t1 {
        sol[perm[free_cols[a]]] = va;
    }
    if let Some((b, vb)) = best_t2 {
        sol[perm[free_cols[b]]] = vb;
    }
    for i in 0..rank {
        let mut sub = 0u8;
        if let Some((a, va)) = best_t1 {
            sub = (sub + dense[i][free_cols[a]] * va) % 3;
        }
        if let Some((b, vb)) = best_t2 {
            sub = (sub + dense[i][free_cols[b]] * vb) % 3;
        }
        sol[perm[pivot_cols[i]]] = (rhs_vec[i] + 3 - sub) % 3;
    }

    let res = h.mat_vec(&sol);
    let res_w = res
        .iter()
        .zip(syndrome.iter())
        .filter(|&(&a, &b)| a != b)
        .count();

    BpOsdResult {
        correction: sol,
        bp_converged: false,
        residual_syn_weight: res_w,
    }
}

fn decode_bp_osd_any(
    h: &SparseModMatrix,
    syndrome: &[u8],
    prior_prob: &[f64],
    osd_order: i8,
    max_bp_iters: usize,
) -> BpOsdResult {
    if h.modulus == 2 {
        decode_bp_osd_gf2(h, syndrome, prior_prob, osd_order, max_bp_iters, 0.65, 16)
    } else {
        decode_bp_osd_gf3(h, syndrome, prior_prob, osd_order, max_bp_iters, 0.65, 8)
    }
}

// =================================================================================================
// 4. CODE BUNDLE + EXACT CONSTRUCTORS (IBM BB12, DIRECT 4D D4 V=9, 2T x Z_m 2BGA, 4D TWISTED)
// =================================================================================================

#[derive(Clone, Debug)]
struct CodeBundle {
    id: String,
    family: String,
    spec_summary: String,
    modulus: u8,
    n_data: usize,
    m_x: usize,
    m_z: usize,
    n_atoms_shared: usize,
    n_atoms_dedicated: usize,
    k_logical: usize,
    k_qubit_equiv: f64,
    rank_hx: usize,
    rank_hz: usize,
    w_x: usize,
    w_z: usize,
    girth_hx: usize,
    girth_hz: usize,
    girth_mx: Option<usize>,
    girth_mz: Option<usize>,
    single_shot: bool,
    rounds_per_cycle: usize,
    rms_shuttle_x_um: f64,
    rms_shuttle_z_um: f64,
    max_shuttle_x_um: f64,
    max_shuttle_z_um: f64,
    h_x: SparseModMatrix,
    h_z: SparseModMatrix,
    m_x_mat: Option<SparseModMatrix>,
    m_z_mat: Option<SparseModMatrix>,
    logical_x: Vec<Vec<u8>>,
    logical_z: Vec<Vec<u8>>,
}

fn folded_index(i: usize, size: usize) -> usize {
    let half = size.div_ceil(2);
    if i < half {
        2 * i
    } else {
        2 * (size - 1 - i) + 1
    }
}

fn compute_honest_sector_shuttle_stats(
    h: &SparseModMatrix,
    anc_pos: &[(f64, f64)],
    data_pos: &[(f64, f64)],
) -> (f64, f64) {
    assert_eq!(anc_pos.len(), h.rows);
    assert_eq!(data_pos.len(), h.cols);
    let pitch_um = LATTICE_PITCH_M * 1e6;
    let mut max_um = 0.0f64;
    let mut sum_sq = 0.0f64;
    let mut cnt = 0usize;
    for r in 0..h.rows {
        let (ax, ay) = anc_pos[r];
        for &(c, _) in &h.row_entries[r] {
            let (dx, dy) = data_pos[c];
            let d = (dx - ax).hypot(dy - ay) * pitch_um;
            if d > max_um {
                max_um = d;
            }
            sum_sq += d * d;
            cnt += 1;
        }
    }
    ((sum_sq / (cnt.max(1) as f64)).sqrt(), max_um)
}

fn assemble_code_bundle(
    id: String,
    family: String,
    spec_summary: String,
    h_x: SparseModMatrix,
    h_z: SparseModMatrix,
    m_x_mat: Option<SparseModMatrix>,
    m_z_mat: Option<SparseModMatrix>,
    single_shot: bool,
    rounds_per_cycle: usize,
    data_pos: &[(f64, f64)],
    anc_x_pos: &[(f64, f64)],
    anc_z_pos: &[(f64, f64)],
) -> CodeBundle {
    assert_eq!(count_matmul_transpose_defects(&h_x, &h_z), 0, "CSS orthogonality failed on {id}");
    if let Some(ref mx) = m_x_mat {
        assert_eq!(count_direct_product_defects(mx, &h_x), 0, "M_X H_X != 0 on {id}");
    }
    if let Some(ref mz) = m_z_mat {
        assert_eq!(count_direct_product_defects(mz, &h_z), 0, "M_Z H_Z != 0 on {id}");
    }
    let modulus = h_x.modulus;
    let n_data = h_x.cols;
    let m_x = h_x.rows;
    let m_z = h_z.rows;
    let rank_hx = exact_rank_and_nullspace(&h_x, false).0;
    let rank_hz = exact_rank_and_nullspace(&h_z, false).0;
    let k_logical = n_data - rank_hx - rank_hz;
    let k_qubit_equiv = if modulus == 2 {
        k_logical as f64
    } else {
        (k_logical as f64) * LOG2_OF_3
    };
    let (logical_x, logical_z) = build_symplectic_bases(&h_x, &h_z, k_logical);
    let (_, w_x, _) = h_x.check_weight_stats();
    let (_, w_z, _) = h_z.check_weight_stats();
    let girth_hx = h_x.exact_tanner_girth();
    let girth_hz = h_z.exact_tanner_girth();
    let girth_mx = m_x_mat.as_ref().map(|m| m.exact_incidence_graph_girth());
    let girth_mz = m_z_mat.as_ref().map(|m| m.exact_incidence_graph_girth());
    let (rms_shuttle_x_um, max_shuttle_x_um) =
        compute_honest_sector_shuttle_stats(&h_x, anc_x_pos, data_pos);
    let (rms_shuttle_z_um, max_shuttle_z_um) =
        compute_honest_sector_shuttle_stats(&h_z, anc_z_pos, data_pos);

    CodeBundle {
        id,
        family,
        spec_summary,
        modulus,
        n_data,
        m_x,
        m_z,
        n_atoms_shared: n_data + m_x.max(m_z),
        n_atoms_dedicated: n_data + m_x + m_z,
        k_logical,
        k_qubit_equiv,
        rank_hx,
        rank_hz,
        w_x,
        w_z,
        girth_hx,
        girth_hz,
        girth_mx,
        girth_mz,
        single_shot,
        rounds_per_cycle,
        rms_shuttle_x_um,
        rms_shuttle_z_um,
        max_shuttle_x_um,
        max_shuttle_z_um,
        h_x,
        h_z,
        m_x_mat,
        m_z_mat,
        logical_x,
        logical_z,
    }
}

/// Reference 1: IBM BB12 [[144, 12, 12]]_2 (Bravyi et al. Nature 2024) with HONEST per-sector 2D embedding.
fn build_ibm_bb12_bundle(rounds_per_cycle: usize) -> CodeBundle {
    let ell = 12usize;
    let m = 6usize;
    let half = ell * m;
    let n_data = 2 * half;
    let idx = |a: usize, b: usize| -> usize { (a % ell) * m + (b % m) };
    let a_shifts = [(3usize, 0usize), (0, 1), (0, 2)];
    let b_shifts = [(0usize, 3usize), (1, 0), (2, 0)];
    let mut hx = Vec::new();
    let mut hz = Vec::new();
    let mut data_pos = vec![(0.0, 0.0); n_data];
    let mut anc_x_pos = vec![(0.0, 0.0); half];
    let mut anc_z_pos = vec![(0.0, 0.0); half];

    for a in 0..ell {
        for b in 0..m {
            let row = idx(a, b);
            for &(da, db) in &a_shifts {
                hx.push((row, idx(a + da, b + db), 1));
            }
            for &(da, db) in &b_shifts {
                hx.push((row, half + idx(a + da, b + db), 1));
            }
            for &(da, db) in &b_shifts {
                hz.push((row, idx(a + ell - da, b + m - db), 1));
            }
            for &(da, db) in &a_shifts {
                hz.push((row, half + idx(a + ell - da, b + m - db), 1));
            }
            let fx = (folded_index(a, ell) * 2) as f64;
            let fy = (folded_index(b, m) * 2) as f64;
            data_pos[row] = (fx, fy);
            data_pos[half + row] = (fx + 1.0, fy);
            anc_z_pos[row] = (fx, fy + 1.0);
            anc_x_pos[row] = (fx + 1.0, fy + 1.0);
        }
    }

    let h_x = SparseModMatrix::from_triples(half, n_data, 2, &hx);
    let h_z = SparseModMatrix::from_triples(half, n_data, 2, &hz);
    assemble_code_bundle(
        format!("ibm_bb_144_12_12_r{rounds_per_cycle}"),
        "ibm_bb_gross".to_string(),
        "Z_12 x Z_6, A=x^3+y+y^2, B=y^3+x+x^2 (GF(2))".to_string(),
        h_x,
        h_z,
        None,
        None,
        false,
        rounds_per_cycle,
        &data_pos,
        &anc_x_pos,
        &anc_z_pos,
    )
}

/// Reference 2: Direct 4D D_4/{3,3,4,3} V=9 [[288, 6, 6]]_3 (Preprint 0053 baseline) with HONEST per-sector 2D embedding.
fn build_direct_4d_d4_v9_bundle() -> CodeBundle {
    type Vec4 = [i32; 4];
    let coset_key = |v: Vec4| -> ([i32; 4], usize, usize) {
        let [x0, x1, x2, x3] = v;
        let y0 = (x0 + x1 + x2).rem_euclid(3);
        let y1 = (-x0 + x1 + x3).rem_euclid(3);
        let y2 = (-x0 + x2 - x3).rem_euclid(3);
        let y3 = (-x1 + x2 + x3).rem_euclid(3);
        ([y0, y1, y2, y3], y0 as usize, y1 as usize)
    };
    let mut d4_roots = Vec::with_capacity(24);
    for i in 0..4 {
        for j in (i + 1)..4 {
            for &si in &[-1i32, 1i32] {
                for &sj in &[-1i32, 1i32] {
                    let mut r = [0i32; 4];
                    r[i] = si;
                    r[j] = sj;
                    d4_roots.push(r);
                }
            }
        }
    }
    let mut key_to_vid: BTreeMap<[i32; 4], usize> = BTreeMap::new();
    let mut vertex_reps: Vec<Vec4> = Vec::new();
    let mut vertex_grid: Vec<(usize, usize)> = Vec::new();
    let mut q = VecDeque::new();
    let (k0, gx0, gy0) = coset_key([0, 0, 0, 0]);
    key_to_vid.insert(k0, 0);
    vertex_reps.push([0, 0, 0, 0]);
    vertex_grid.push((gx0, gy0));
    q.push_back([0, 0, 0, 0]);
    while let Some(cur) = q.pop_front() {
        for &rt in &d4_roots {
            let nxt = [cur[0] + rt[0], cur[1] + rt[1], cur[2] + rt[2], cur[3] + rt[3]];
            let (kk, gx, gy) = coset_key(nxt);
            if !key_to_vid.contains_key(&kk) {
                key_to_vid.insert(kk, vertex_reps.len());
                vertex_reps.push(nxt);
                vertex_grid.push((gx, gy));
                q.push_back(nxt);
            }
        }
    }
    let v_cnt = vertex_reps.len();
    assert_eq!(v_cnt, 9);
    let vid_of = |w: Vec4| -> usize { *key_to_vid.get(&coset_key(w).0).unwrap() };

    let canonicalize = |verts: &[Vec4]| -> (String, Vec<Vec4>, i32) {
        let ids: Vec<usize> = verts.iter().map(|&w| vid_of(w)).collect();
        let mut anchor_idx = 0usize;
        for i in 1..ids.len() {
            if ids[i] < ids[anchor_idx] {
                anchor_idx = i;
            }
        }
        let anchor = verts[anchor_idx];
        let mut others: Vec<(usize, Vec4, Vec4)> = Vec::new();
        for i in 0..verts.len() {
            if i == anchor_idx {
                continue;
            }
            let w = verts[i];
            others.push((
                i,
                [
                    w[0] - anchor[0],
                    w[1] - anchor[1],
                    w[2] - anchor[2],
                    w[3] - anchor[3],
                ],
                w,
            ));
        }
        others.sort_by_key(|o| o.1);
        let mut perm = vec![anchor_idx];
        for o in &others {
            perm.push(o.0);
        }
        let mut inv = 0usize;
        for i in 0..perm.len() {
            for j in (i + 1)..perm.len() {
                if perm[i] > perm[j] {
                    inv += 1;
                }
            }
        }
        let rel_sign = if inv % 2 == 0 { 1 } else { -1 };
        let mut key = format!("{}", ids[anchor_idx]);
        let mut canon = vec![anchor];
        for o in &others {
            key.push_str(&format!("|{},{},{},{}", o.1[0], o.1[1], o.1[2], o.1[3]));
            canon.push(o.2);
        }
        (key, canon, rel_sign)
    };

    let templates: [(Vec4, [Vec4; 4]); 3] = [
        ([2, 0, 0, 0], [[2, 0, 0, 0], [0, 2, 0, 0], [0, 0, 2, 0], [0, 0, 0, 2]]),
        (
            [1, 1, 1, 1],
            [[1, 1, 1, 1], [1, -1, -1, 1], [1, -1, 1, -1], [1, 1, -1, -1]],
        ),
        (
            [-1, 1, 1, 1],
            [[-1, 1, 1, 1], [-1, -1, -1, 1], [-1, 1, -1, -1], [-1, -1, 1, -1]],
        ),
    ];

    let mut tet_map: BTreeMap<String, usize> = BTreeMap::new();
    let mut tet_verts: Vec<Vec<Vec4>> = Vec::new();
    let mut d4_t: Vec<(usize, usize, i32)> = Vec::new();
    let mut cell_id = 0usize;

    for v_idx in 0..v_cnt {
        let v = vertex_reps[v_idx];
        for &(center2, axes2) in &templates {
            let c2 = [
                2 * v[0] + center2[0],
                2 * v[1] + center2[1],
                2 * v[2] + center2[2],
                2 * v[3] + center2[3],
            ];
            for mask in 0..16usize {
                let signs = [
                    if (mask & 1) == 0 { 1 } else { -1 },
                    if (mask & 2) == 0 { 1 } else { -1 },
                    if (mask & 4) == 0 { 1 } else { -1 },
                    if (mask & 8) == 0 { 1 } else { -1 },
                ];
                let mut fverts = Vec::with_capacity(4);
                for ax in 0..4 {
                    let u = axes2[ax];
                    let s = signs[ax];
                    fverts.push([
                        (c2[0] + s * u[0]) / 2,
                        (c2[1] + s * u[1]) / 2,
                        (c2[2] + s * u[2]) / 2,
                        (c2[3] + s * u[3]) / 2,
                    ]);
                }
                let orient = signs[0] * signs[1] * signs[2] * signs[3];
                let (key, canon, rsign) = canonicalize(&fverts);
                let tid = *tet_map.entry(key).or_insert_with(|| {
                    let id = tet_verts.len();
                    tet_verts.push(canon);
                    id
                });
                d4_t.push((cell_id, tid, orient * rsign));
            }
            cell_id += 1;
        }
    }

    let mut tri_map: BTreeMap<String, usize> = BTreeMap::new();
    let mut tri_verts: Vec<Vec<Vec4>> = Vec::new();
    let mut d3_t: Vec<(usize, usize, i32)> = Vec::new();
    for (tid, tv) in tet_verts.iter().enumerate() {
        for drop in 0..4 {
            let face: Vec<Vec4> = (0..4).filter(|&j| j != drop).map(|j| tv[j]).collect();
            let bsign = if drop % 2 == 0 { 1 } else { -1 };
            let (key, canon, rsign) = canonicalize(&face);
            let fid = *tri_map.entry(key).or_insert_with(|| {
                let id = tri_verts.len();
                tri_verts.push(canon);
                id
            });
            d3_t.push((tid, fid, bsign * rsign));
        }
    }

    let mut edge_map: BTreeMap<String, usize> = BTreeMap::new();
    let mut edge_verts: Vec<Vec<Vec4>> = Vec::new();
    let mut d2: Vec<(usize, usize, i32)> = Vec::new();
    for (fid, fv) in tri_verts.iter().enumerate() {
        for drop in 0..3 {
            let edge: Vec<Vec4> = (0..3).filter(|&j| j != drop).map(|j| fv[j]).collect();
            let bsign = if drop % 2 == 0 { 1 } else { -1 };
            let (key, canon, rsign) = canonicalize(&edge);
            let eid = *edge_map.entry(key).or_insert_with(|| {
                let id = edge_verts.len();
                edge_verts.push(canon);
                id
            });
            d2.push((eid, fid, bsign * rsign));
        }
    }

    let mut d1: Vec<(usize, usize, i32)> = Vec::new();
    for (eid, ev) in edge_verts.iter().enumerate() {
        d1.push((vid_of(ev[1]), eid, 1));
        d1.push((vid_of(ev[0]), eid, -1));
    }

    let n0 = v_cnt;
    let n1 = edge_verts.len();
    let n2 = tri_verts.len();
    let n3 = tet_verts.len();
    let n4 = cell_id;
    assert_eq!((n0, n1, n2, n3, n4), (9, 108, 288, 216, 27));

    let m_x = SparseModMatrix::from_triples(n0, n1, 3, &d1);
    let h_x = SparseModMatrix::from_triples(n1, n2, 3, &d2);
    let h_z = SparseModMatrix::from_triples(n3, n2, 3, &d3_t);
    let m_z = SparseModMatrix::from_triples(n4, n3, 3, &d4_t);

    // Honest 2D neutral-atom embedding: 12x7 local tile per vertex patch holding
    // 32 triangles (8x4), 24 tetrahedra Z-ancillas (8x3), and 12 edge X-ancillas (4x3)!
    let mut data_pos = vec![(0.0, 0.0); n2];
    let mut anc_z_pos = vec![(0.0, 0.0); n3];
    let mut anc_x_pos = vec![(0.0, 0.0); n1];
    let mut tri_cnt = vec![0usize; n0];
    let mut tet_cnt = vec![0usize; n0];
    let mut edg_cnt = vec![0usize; n0];
    for fid in 0..n2 {
        let a = vid_of(tri_verts[fid][0]);
        let l = tri_cnt[a];
        tri_cnt[a] += 1;
        let (gx, gy) = vertex_grid[a];
        data_pos[fid] = ((gx * 12 + (l % 8)) as f64, (gy * 7 + (l / 8)) as f64);
    }
    for tid in 0..n3 {
        let a = vid_of(tet_verts[tid][0]);
        let l = tet_cnt[a];
        tet_cnt[a] += 1;
        let (gx, gy) = vertex_grid[a];
        anc_z_pos[tid] = ((gx * 12 + (l % 8)) as f64, (gy * 7 + 4 + (l / 8)) as f64);
    }
    for eid in 0..n1 {
        let a = vid_of(edge_verts[eid][0]);
        let l = edg_cnt[a];
        edg_cnt[a] += 1;
        let (gx, gy) = vertex_grid[a];
        anc_x_pos[eid] = ((gx * 12 + 8 + (l % 4)) as f64, (gy * 7 + (l / 4)) as f64);
    }

    assemble_code_bundle(
        "direct_4d_d4_16cell_v9_gf3".to_string(),
        "direct_4d_d4_preprint0053".to_string(),
        "4D D_4 {3,3,4,3} V=9 [[288,6,6]]_3 (wX=8, wZ=4, g(MX)=2, R=1)".to_string(),
        h_x,
        h_z,
        Some(m_x),
        Some(m_z),
        true,
        1,
        &data_pos,
        &anc_x_pos,
        &anc_z_pos,
    )
}

// =================================================================================================
// 5. EXACT 2T = SL(2, 3) GROUP ALGEBRA + 2T x Z_m 2BGA BUILDER + 4D TWISTED BUILDER
// =================================================================================================

#[derive(Clone, Debug)]
struct Group2T {
    mul: [[usize; 24]; 24],
    inv: [usize; 24],
    conj_class: [usize; 24],
}

fn build_group_2t() -> Group2T {
    let quats = hurwitz_2t_24();
    assert_eq!(quats.len(), 24);
    let mut doubled = [[0i32; 4]; 24];
    for (idx, q) in quats.iter().enumerate() {
        doubled[idx] = [
            (q.w * 2.0).round() as i32,
            (q.x * 2.0).round() as i32,
            (q.y * 2.0).round() as i32,
            (q.z * 2.0).round() as i32,
        ];
    }
    let find_idx = |d: [i32; 4]| -> usize {
        doubled.iter().position(|&x| x == d).expect("2T closure")
    };
    let mut mul = [[0usize; 24]; 24];
    for i in 0..24 {
        let [w1, x1, y1, z1] = doubled[i];
        for j in 0..24 {
            let [w2, x2, y2, z2] = doubled[j];
            let pw = (w1 * w2 - x1 * x2 - y1 * y2 - z1 * z2) / 2;
            let px = (w1 * x2 + x1 * w2 + y1 * z2 - z1 * y2) / 2;
            let py = (w1 * y2 - x1 * z2 + y1 * w2 + z1 * x2) / 2;
            let pz = (w1 * z2 + x1 * y2 - y1 * x2 + z1 * w2) / 2;
            mul[i][j] = find_idx([pw, px, py, pz]);
        }
    }
    for a in 0..24 {
        assert_eq!(mul[0][a], a);
        assert_eq!(mul[a][0], a);
        for b in 0..24 {
            for c in 0..24 {
                assert_eq!(mul[mul[a][b]][c], mul[a][mul[b][c]]);
            }
        }
    }
    let mut inv = [0usize; 24];
    for a in 0..24 {
        inv[a] = (0..24).find(|&b| mul[a][b] == 0).unwrap();
    }
    let mut conj_class = [usize::MAX; 24];
    let mut cls_id = 0usize;
    for a in 0..24 {
        if conj_class[a] != usize::MAX {
            continue;
        }
        for g in 0..24 {
            conj_class[mul[mul[g][a]][inv[g]]] = cls_id;
        }
        cls_id += 1;
    }
    assert_eq!(cls_id, 7);
    // Verify u = 4 is the unique non-identity central involution (-1) in 2T = SL(2, 3)
    assert_eq!(mul[4][4], 0, "u=4 must be order-2 involution (-1) in 2T");
    assert!(
        (0..24).all(|x| mul[4][x] == mul[x][4]),
        "u=4 must be central in 2T"
    );
    assert_eq!(
        (1..24)
            .filter(|&u| (0..24).all(|x| mul[u][x] == mul[x][u]))
            .count(),
        1,
        "2T center Z(2T) must have exact order 2 ({{1, -1}})"
    );
    Group2T {
        mul,
        inv,
        conj_class,
    }
}

fn build_2t_zm_matrices(
    g2t: &Group2T,
    m: usize,
    modulus: u8,
    a_terms: &[(usize, usize, u8); 3],
    b_terms: &[(usize, usize, u8); 3],
) -> (SparseModMatrix, SparseModMatrix) {
    let g_ord = 24 * m;
    let n_data = 2 * g_ord;
    let idx = |u: usize, r: usize| -> usize { u * m + (r % m) };
    let mut hx = Vec::with_capacity(6 * g_ord);
    let mut hz = Vec::with_capacity(6 * g_ord);
    let neg_sign = if modulus == 2 { 1i32 } else { 2i32 };

    for u in 0..24 {
        for r in 0..m {
            let row = idx(u, r);
            for &(au, ar, ac) in a_terms {
                let col_y = idx(g2t.mul[g2t.inv[au]][u], (r + m - (ar % m)) % m);
                hx.push((row, col_y, ac as i32));
                let col_zr = g_ord + idx(g2t.mul[au][u], (r + ar) % m);
                hz.push((row, col_zr, (neg_sign * (ac as i32)) % (modulus as i32)));
            }
            for &(bu, br, bc) in b_terms {
                let col_y = g_ord + idx(g2t.mul[u][g2t.inv[bu]], (r + m - (br % m)) % m);
                hx.push((row, col_y, bc as i32));
                let col_zl = idx(g2t.mul[u][bu], (r + br) % m);
                hz.push((row, col_zl, bc as i32));
            }
        }
    }
    (
        SparseModMatrix::from_triples(g_ord, n_data, modulus, &hx),
        SparseModMatrix::from_triples(g_ord, n_data, modulus, &hz),
    )
}

fn is_2t_zm_girth_ge_6(
    g2t: &Group2T,
    m: usize,
    a_terms: &[(usize, usize, u8); 3],
    b_terms: &[(usize, usize, u8); 3],
) -> bool {
    let mut a_ratios = BTreeSet::new();
    let mut a_classes = BTreeSet::new();
    for i in 0..3 {
        for j in 0..3 {
            if i == j {
                continue;
            }
            let u = g2t.mul[a_terms[j].0][g2t.inv[a_terms[i].0]];
            let r = (a_terms[j].1 + m - (a_terms[i].1 % m)) % m;
            if (u == 0 && r == 0) || !a_ratios.insert((u, r)) {
                return false;
            }
            a_classes.insert((g2t.conj_class[u], r));
        }
    }
    let mut b_ratios = BTreeSet::new();
    for i in 0..3 {
        for j in 0..3 {
            if i == j {
                continue;
            }
            let u = g2t.mul[g2t.inv[b_terms[i].0]][b_terms[j].0];
            let r = (b_terms[j].1 + m - (b_terms[i].1 % m)) % m;
            if (u == 0 && r == 0) || !b_ratios.insert((u, r)) {
                return false;
            }
            if a_classes.contains(&(g2t.conj_class[u], r)) {
                return false;
            }
        }
    }
    true
}

/// Deterministic 2-opt swap optimizer on unit-cell 2D grid coordinates minimizing exact
/// total squared Euclidean edge length across BOTH H_X and H_Z simultaneously!
fn optimize_unit_cell_layout_2opt(
    n_cells: usize,
    init_coords: &mut [(f64, f64)],
    cell_adj: &[Vec<usize>],
    max_passes: usize,
) {
    for _ in 0..max_passes {
        let mut improved = false;
        for u in 0..n_cells {
            let (ux, uy) = init_coords[u];
            let mut best_v = None;
            let mut best_delta = -1e-9_f64;
            for v in (u + 1)..n_cells {
                let (vx, vy) = init_coords[v];
                let mut delta = 0.0f64;
                for &nu in &cell_adj[u] {
                    if nu == v {
                        continue;
                    }
                    let (nx, ny) = init_coords[nu];
                    let old_d2 = (ux - nx) * (ux - nx) + (uy - ny) * (uy - ny);
                    let new_d2 = (vx - nx) * (vx - nx) + (vy - ny) * (vy - ny);
                    delta += new_d2 - old_d2;
                }
                for &nv in &cell_adj[v] {
                    if nv == u {
                        continue;
                    }
                    let (nx, ny) = init_coords[nv];
                    let old_d2 = (vx - nx) * (vx - nx) + (vy - ny) * (vy - ny);
                    let new_d2 = (ux - nx) * (ux - nx) + (uy - ny) * (uy - ny);
                    delta += new_d2 - old_d2;
                }
                if delta < best_delta {
                    best_delta = delta;
                    best_v = Some(v);
                }
            }
            if let Some(v) = best_v {
                init_coords.swap(u, v);
                improved = true;
            }
        }
        if !improved {
            break;
        }
    }
}

/// Shared 2D neutral-atom unit-cell layout builder for all 2T x Z_m 2BGA codes and mutants
/// (identical rectangular grid + 8-pass deterministic 2-opt minimizing exact H_X U H_Z squared distance).
fn build_2t_zm_layout_positions(
    m: usize,
    h_x: &SparseModMatrix,
    h_z: &SparseModMatrix,
) -> (Vec<(f64, f64)>, Vec<(f64, f64)>, Vec<(f64, f64)>) {
    let g_ord = 24 * m;
    let n_data = 2 * g_ord;
    let idx = |u: usize, r: usize| -> usize { u * m + (r % m) };
    let cols = match m {
        3 => 12usize,
        4 => 12usize,
        5 => 15usize,
        6 => 12usize,
        7 => 14usize,
        8 => 16usize,
        _ => (g_ord as f64).sqrt().ceil() as usize,
    };
    let mut cell_coords: Vec<(f64, f64)> = (0..g_ord)
        .map(|cell| (((cell % cols) * 2) as f64, ((cell / cols) * 2) as f64))
        .collect();
    let mut cell_adj: Vec<Vec<usize>> = vec![Vec::new(); g_ord];
    for r in 0..g_ord {
        for &(c, _) in &h_x.row_entries[r] {
            let other = c % g_ord;
            if other != r {
                cell_adj[r].push(other);
                cell_adj[other].push(r);
            }
        }
        for &(c, _) in &h_z.row_entries[r] {
            let other = c % g_ord;
            if other != r {
                cell_adj[r].push(other);
                cell_adj[other].push(r);
            }
        }
    }
    optimize_unit_cell_layout_2opt(g_ord, &mut cell_coords, &cell_adj, 8);

    let mut data_pos = vec![(0.0, 0.0); n_data];
    let mut anc_x_pos = vec![(0.0, 0.0); g_ord];
    let mut anc_z_pos = vec![(0.0, 0.0); g_ord];
    for u in 0..24 {
        for r in 0..m {
            let cell = idx(u, r);
            let (cx, cy) = cell_coords[cell];
            data_pos[cell] = (cx, cy);
            data_pos[g_ord + cell] = (cx + 1.0, cy);
            anc_z_pos[cell] = (cx, cy + 1.0);
            anc_x_pos[cell] = (cx + 1.0, cy + 1.0);
        }
    }
    (data_pos, anc_x_pos, anc_z_pos)
}

/// Build a full CodeBundle for a 2T x Z_m 2BGA code with a compact 2-opt-optimized 2D neutral-atom layout!
fn build_2t_zm_bundle(
    id: String,
    g2t: &Group2T,
    m: usize,
    modulus: u8,
    a_terms: &[(usize, usize, u8); 3],
    b_terms: &[(usize, usize, u8); 3],
    rounds_per_cycle: usize,
) -> CodeBundle {
    let (h_x, h_z) = build_2t_zm_matrices(g2t, m, modulus, a_terms, b_terms);
    let (data_pos, anc_x_pos, anc_z_pos) = build_2t_zm_layout_positions(m, &h_x, &h_z);

    let spec = format!(
        "2T x Z_{m} (GF({modulus})), A={:?}, B={:?}, R={rounds_per_cycle}",
        a_terms, b_terms
    );
    assemble_code_bundle(
        id,
        format!("lifted_2t_2bga_gf{modulus}"),
        spec,
        h_x,
        h_z,
        None,
        None,
        false,
        rounds_per_cycle,
        &data_pos,
        &anc_x_pos,
        &anc_z_pos,
    )
}

/// Negative control mutant: append the ACTUAL unique central involution `u = 4` (`-1` in `2T`,
/// `u^2 = 1`, `u * x = x * u` for all `x`) to both `A` and `B`, producing exact weight `w_X = w_Z = 8`
/// and guaranteed Tanner girth `4` (`(-1)^2 = 1` collides intra-block and cross-block), embedded via
/// the EXACT same 2-opt unit-cell layout pipeline as `build_2t_zm_bundle` so shuttle RMS is matched!
fn build_weight8_girth4_2t_mutant(
    g2t: &Group2T,
    m: usize,
    modulus: u8,
    a_base: &[(usize, usize, u8); 3],
    b_base: &[(usize, usize, u8); 3],
    rounds_per_cycle: usize,
) -> CodeBundle {
    const CENTRAL_INV_U: usize = 4;
    assert_eq!(g2t.mul[CENTRAL_INV_U][CENTRAL_INV_U], 0);
    assert!((0..24).all(|x| g2t.mul[CENTRAL_INV_U][x] == g2t.mul[x][CENTRAL_INV_U]));

    let mut a4 = a_base.to_vec();
    let mut b4 = b_base.to_vec();
    let extra_a = if a4.iter().any(|x| x.0 == CENTRAL_INV_U && x.1 == 0) {
        (CENTRAL_INV_U, 1 % m, 1u8)
    } else {
        (CENTRAL_INV_U, 0usize, 1u8)
    };
    let extra_b = if b4.iter().any(|x| x.0 == CENTRAL_INV_U && x.1 == 0) {
        (CENTRAL_INV_U, 1 % m, 1u8)
    } else {
        (CENTRAL_INV_U, 0usize, 1u8)
    };
    a4.push(extra_a);
    b4.push(extra_b);

    let g_ord = 24 * m;
    let n_data = 2 * g_ord;
    let idx = |u: usize, r: usize| -> usize { u * m + (r % m) };
    let mut hx = Vec::new();
    let mut hz = Vec::new();
    let neg_sign = if modulus == 2 { 1i32 } else { 2i32 };
    for u in 0..24 {
        for r in 0..m {
            let row = idx(u, r);
            for &(au, ar, ac) in &a4 {
                hx.push((row, idx(g2t.mul[g2t.inv[au]][u], (r + m - (ar % m)) % m), ac as i32));
                hz.push((
                    row,
                    g_ord + idx(g2t.mul[au][u], (r + ar) % m),
                    (neg_sign * (ac as i32)) % (modulus as i32),
                ));
            }
            for &(bu, br, bc) in &b4 {
                hx.push((
                    row,
                    g_ord + idx(g2t.mul[u][g2t.inv[bu]], (r + m - (br % m)) % m),
                    bc as i32,
                ));
                hz.push((row, idx(g2t.mul[u][bu], (r + br) % m), bc as i32));
            }
        }
    }
    let h_x = SparseModMatrix::from_triples(g_ord, n_data, modulus, &hx);
    let h_z = SparseModMatrix::from_triples(g_ord, n_data, modulus, &hz);
    let (data_pos, anc_x_pos, anc_z_pos) = build_2t_zm_layout_positions(m, &h_x, &h_z);

    assemble_code_bundle(
        format!("mutant_w8_g4_2t_z{m}_gf{modulus}"),
        "negative_control_w8_g4".to_string(),
        format!("Weight-8 Girth-4 2T x Z_{m} central-involution (u=4=-1) mutant (GF({modulus}))"),
        h_x,
        h_z,
        None,
        None,
        false,
        rounds_per_cycle,
        &data_pos,
        &anc_x_pos,
        &anc_z_pos,
    )
}

fn det4(m: &[[i32; 4]; 4]) -> i64 {
    let mut a = [[0.0f64; 4]; 4];
    for i in 0..4 {
        for j in 0..4 {
            a[i][j] = m[i][j] as f64;
        }
    }
    let mut det = 1.0;
    for i in 0..4 {
        let mut piv = i;
        for r in (i + 1)..4 {
            if a[r][i].abs() > a[piv][i].abs() {
                piv = r;
            }
        }
        if a[piv][i].abs() < 1e-12 {
            return 0;
        }
        if piv != i {
            a.swap(i, piv);
            det = -det;
        }
        det *= a[i][i];
        let diag = a[i][i];
        for r in (i + 1)..4 {
            let f = a[r][i] / diag;
            for c in i..4 {
                a[r][c] -= f * a[i][c];
            }
        }
    }
    det.round() as i64
}

/// Family 2: 4D (2 D_2 + 2 D_2)-Twisted Cubical Toric Single-Shot Weight-6, Girth->=4 Code T^4 / Lambda
/// (index-2 reducible sublattice of 2 D_4 on the 4D cubical chain complex).
fn build_twisted_4d_bundle(id: String, basis_cols: [[i32; 4]; 4], modulus: u8) -> CodeBundle {
    let v_det = det4(&basis_cols).unsigned_abs() as usize;
    assert!(v_det > 0);
    let mut h = [[0i64; 4]; 4];
    for r in 0..4 {
        for c in 0..4 {
            h[r][c] = basis_cols[r][c] as i64;
        }
    }
    for r in 0..4 {
        loop {
            let mut best_c = None;
            let mut best_abs = i64::MAX;
            for c in r..4 {
                let a = h[r][c].abs();
                if a > 0 && a < best_abs {
                    best_abs = a;
                    best_c = Some(c);
                }
            }
            let piv_c = best_c.expect("nonzero HNF pivot");
            if piv_c != r {
                for row in 0..4 {
                    h[row].swap(r, piv_c);
                }
            }
            if h[r][r] < 0 {
                for row in 0..4 {
                    h[row][r] = -h[row][r];
                }
            }
            let mut any_nz = false;
            for c in (r + 1)..4 {
                if h[r][c] != 0 {
                    let q = h[r][c].div_euclid(h[r][r]);
                    for row in 0..4 {
                        h[row][c] -= q * h[row][r];
                    }
                    if h[r][c] != 0 {
                        any_nz = true;
                    }
                }
            }
            if !any_nz {
                break;
            }
        }
        for c in 0..r {
            let q = h[r][c].div_euclid(h[r][r]);
            for row in 0..4 {
                h[row][c] -= q * h[row][r];
            }
        }
    }
    assert_eq!((h[0][0] * h[1][1] * h[2][2] * h[3][3]) as usize, v_det);

    let canonical = |x: [i32; 4]| -> [i32; 4] {
        let mut v = [x[0] as i64, x[1] as i64, x[2] as i64, x[3] as i64];
        for r in 0..4 {
            let q = v[r].div_euclid(h[r][r]);
            for row in r..4 {
                v[row] -= q * h[row][r];
            }
        }
        [v[0] as i32, v[1] as i32, v[2] as i32, v[3] as i32]
    };

    let mut key_to_id: BTreeMap<[i32; 4], usize> = BTreeMap::new();
    let mut vertex_coords: Vec<[i32; 4]> = Vec::with_capacity(v_det);
    let mut queue = VecDeque::new();
    let zero = canonical([0, 0, 0, 0]);
    key_to_id.insert(zero, 0);
    vertex_coords.push(zero);
    queue.push_back(zero);
    while let Some(cur) = queue.pop_front() {
        for ax in 0..4 {
            for &sgn in &[-1i32, 1i32] {
                let mut nxt = cur;
                nxt[ax] += sgn;
                let cn = canonical(nxt);
                if !key_to_id.contains_key(&cn) {
                    let vid = vertex_coords.len();
                    key_to_id.insert(cn, vid);
                    vertex_coords.push(cn);
                    queue.push_back(cn);
                }
            }
        }
    }
    assert_eq!(vertex_coords.len(), v_det);

    let shift_id = |u: usize, ax: usize, delta: i32| -> usize {
        let mut c = vertex_coords[u];
        c[ax] += delta;
        *key_to_id.get(&canonical(c)).unwrap()
    };

    let c2_pairs: [(usize, usize); 6] = [(0, 1), (0, 2), (0, 3), (1, 2), (1, 3), (2, 3)];
    let c3_triples: [(usize, usize, usize); 4] = [(0, 1, 2), (0, 1, 3), (0, 2, 3), (1, 2, 3)];
    let pair_idx = |a: usize, b: usize| -> usize {
        c2_pairs.iter().position(|&(u, v)| u == a && v == b).unwrap()
    };

    let v = v_det;
    let m_i32 = modulus as i32;
    let neg1 = (m_i32 - 1) % m_i32;
    let mut d1 = Vec::with_capacity(8 * v);
    let mut d2 = Vec::with_capacity(24 * v);
    let mut d3_t = Vec::with_capacity(24 * v);
    let mut d4_t = Vec::with_capacity(8 * v);

    for u in 0..v {
        for mu in 0..4 {
            let col = mu * v + u;
            d1.push((u, col, 1));
            d1.push((shift_id(u, mu, 1), col, neg1));
        }
        for (p_id, &(mu, nu)) in c2_pairs.iter().enumerate() {
            let col = p_id * v + u;
            d2.push((nu * v + u, col, 1));
            d2.push((nu * v + shift_id(u, mu, 1), col, neg1));
            d2.push((mu * v + u, col, neg1));
            d2.push((mu * v + shift_id(u, nu, 1), col, 1));
        }
        for (t_id, &(a, b, c)) in c3_triples.iter().enumerate() {
            let row = t_id * v + u;
            let subs = [(a, b, c, 1), (b, a, c, neg1), (c, a, b, 1)];
            for &(dropped, f0, f1, k_sign) in &subs {
                let p_id = pair_idx(f0, f1);
                let c0 = p_id * v + u;
                let c1 = p_id * v + shift_id(u, dropped, 1);
                let s1 = (m_i32 - k_sign) % m_i32;
                d3_t.push((row, c0, k_sign));
                d3_t.push((row, c1, s1));
            }
        }
        for drop_pos in 0..4 {
            let k_sign = if drop_pos % 2 == 0 { 1 } else { neg1 };
            let rem: Vec<usize> = (0..4).filter(|&ax| ax != drop_pos).collect();
            let t_id = c3_triples
                .iter()
                .position(|&(a, b, c)| a == rem[0] && b == rem[1] && c == rem[2])
                .unwrap();
            let s1 = (m_i32 - k_sign) % m_i32;
            d4_t.push((u, t_id * v + u, k_sign));
            d4_t.push((u, t_id * v + shift_id(u, drop_pos, 1), s1));
        }
    }

    let m_x = SparseModMatrix::from_triples(v, 4 * v, modulus, &d1);
    let h_x = SparseModMatrix::from_triples(4 * v, 6 * v, modulus, &d2);
    let h_z = SparseModMatrix::from_triples(4 * v, 6 * v, modulus, &d3_t);
    let m_z = SparseModMatrix::from_triples(v, 4 * v, modulus, &d4_t);

    // Compact 2-opt-optimized 2D grid of 4x4 local vertex patches (each holds 6 data, 4 X-anc, 4 Z-anc)
    let side = (v as f64).sqrt().ceil() as usize;
    let mut patch_coords: Vec<(f64, f64)> = (0..v)
        .map(|u| (((u % side) * 4) as f64, ((u / side) * 4) as f64))
        .collect();
    let mut patch_adj: Vec<Vec<usize>> = vec![Vec::new(); v];
    for u in 0..v {
        for ax in 0..4 {
            let nbr = shift_id(u, ax, 1);
            if nbr != u {
                patch_adj[u].push(nbr);
                patch_adj[nbr].push(u);
            }
        }
    }
    optimize_unit_cell_layout_2opt(v, &mut patch_coords, &patch_adj, 8);

    let mut data_pos = vec![(0.0, 0.0); 6 * v];
    let mut anc_x_pos = vec![(0.0, 0.0); 4 * v];
    let mut anc_z_pos = vec![(0.0, 0.0); 4 * v];
    for u in 0..v {
        let (gx, gy) = patch_coords[u];
        for p in 0..6 {
            data_pos[p * v + u] = (gx + (p % 3) as f64, gy + (p / 3) as f64);
        }
        for e in 0..4 {
            anc_x_pos[e * v + u] = (gx + (e % 2) as f64, gy + 2.0 + (e / 2) as f64);
            anc_z_pos[e * v + u] = (gx + 2.0 + (e % 2) as f64, gy + 2.0 + (e / 2) as f64);
        }
    }

    let spec = format!(
        "4D T^4/Lambda V={v} (GF({modulus})), wX=wZ=6, wMX=wMZ=8, R=1 single-shot, M={:?}",
        basis_cols
    );
    assemble_code_bundle(
        id,
        format!("singleshot_4d_w6_gf{modulus}"),
        spec,
        h_x,
        h_z,
        Some(m_x),
        Some(m_z),
        true,
        1,
        &data_pos,
        &anc_x_pos,
        &anc_z_pos,
    )
}

// =================================================================================================
// 6. EXACT DISTANCE CERTIFICATION (PERMUTED ISD + BP-OSD WITNESS + EXACT DUAL-CONSTRAINED MRV BnB)
// =================================================================================================

fn find_min_weight_logical_isd(
    h_check: &SparseModMatrix,
    h_stab: &SparseModMatrix,
    dual_logicals: &[Vec<u8>],
    n_perms: usize,
    seed: u64,
) -> (usize, Vec<u8>) {
    let modulus = h_check.modulus;
    let n = h_check.cols;
    let (_, null_basis) = exact_rank_and_nullspace(h_check, true);
    let dim_ker = null_basis.len();
    let mut rng = DetRng::from_stream(0x4953_4444_4953_5432, seed);

    let is_nontrivial = |v: &[u8]| -> bool {
        dual_logicals.iter().any(|l| dot_mod(l, v, modulus) != 0)
    };

    let mut best_wt = usize::MAX;
    let mut best_vec = vec![0u8; n];

    let mut check_cand = |cand: &[u8]| {
        let w0 = hamming_weight(cand);
        if w0 == 0 || w0 >= best_wt.saturating_add(6) {
            return;
        }
        if !is_nontrivial(cand) {
            return;
        }
        let red = reduce_weight_by_stabilizers(cand, h_stab, 6);
        let w = hamming_weight(&red);
        if w > 0 && w < best_wt && is_nontrivial(&red) {
            best_wt = w;
            best_vec = red;
        }
    };

    for row in &null_basis {
        check_cand(row);
    }

    let mut perm: Vec<usize> = (0..n).collect();
    for _ in 0..n_perms {
        for i in (1..n).rev() {
            let j = rng.next_usize(i + 1);
            perm.swap(i, j);
        }
        let mut work = null_basis.clone();
        let mut piv_row = 0usize;
        for &col in &perm {
            if piv_row >= dim_ker {
                break;
            }
            let Some(found) = (piv_row..dim_ker).find(|&r| work[r][col] != 0) else {
                continue;
            };
            if found != piv_row {
                work.swap(piv_row, found);
            }
            if modulus == 3 && work[piv_row][col] == 2 {
                for j in 0..n {
                    work[piv_row][j] = (work[piv_row][j] * 2) % 3;
                }
            }
            let piv_v = work[piv_row].clone();
            let nz: Vec<usize> = (0..n).filter(|&j| piv_v[j] != 0).collect();
            for r in 0..dim_ker {
                if r == piv_row {
                    continue;
                }
                let f = work[r][col];
                if f == 0 {
                    continue;
                }
                if modulus == 2 {
                    for &j in &nz {
                        work[r][j] ^= piv_v[j];
                    }
                } else {
                    for &j in &nz {
                        work[r][j] = (work[r][j] + 3 - ((f * piv_v[j]) % 3)) % 3;
                    }
                }
            }
            piv_row += 1;
        }
        for row in &work {
            check_cand(row);
        }
    }
    (best_wt, best_vec)
}

fn find_min_weight_logical_bposd(
    h_check: &SparseModMatrix,
    h_stab: &SparseModMatrix,
    dual_logicals: &[Vec<u8>],
    n_trials: usize,
    seed: u64,
) -> (usize, Vec<u8>) {
    let m = h_check.rows;
    let k = dual_logicals.len();
    let n = h_check.cols;
    let modulus = h_check.modulus;
    let mut triples = Vec::new();
    for r in 0..m {
        for &(c, v) in &h_check.row_entries[r] {
            triples.push((r, c, v as i32));
        }
    }
    for (i, l) in dual_logicals.iter().enumerate() {
        for c in 0..n {
            if l[c] != 0 {
                triples.push((m + i, c, l[c] as i32));
            }
        }
    }
    let h_aug = SparseModMatrix::from_triples(m + k, n, modulus, &triples);
    let mut rng = DetRng::from_stream(0x4250_4f53_4457_4954, seed);
    let mut best_wt = usize::MAX;
    let mut best_vec = vec![0u8; n];
    for t in 0..n_trials {
        let li = t % k;
        let mut syn = vec![0u8; m + k];
        syn[m + li] = 1;
        let mut priors = vec![0.0f64; n];
        for c in 0..n {
            priors[c] = 0.04 * (0.4 + rng.next_unit());
        }
        let dec = decode_bp_osd_any(&h_aug, &syn, &priors, 2, 16);
        if dec.residual_syn_weight != 0 {
            continue;
        }
        let red = reduce_weight_by_stabilizers(&dec.correction, h_stab, 6);
        let w = hamming_weight(&red);
        if w > 0
            && w < best_wt
            && h_check.mat_vec(&red).iter().all(|&x| x == 0)
            && dual_logicals.iter().any(|l| dot_mod(l, &red, modulus) != 0)
        {
            best_wt = w;
            best_vec = red;
        }
    }
    (best_wt, best_vec)
}

fn build_reduced_dual_basis(
    dual_logicals: &[Vec<u8>],
    h_dual_stab: &SparseModMatrix,
    h_dual_check: &SparseModMatrix,
    primal_logicals: &[Vec<u8>],
    n_perms: usize,
    seed: u64,
) -> Vec<Vec<u8>> {
    let modulus = h_dual_check.modulus;
    let n = h_dual_check.cols;
    let k = dual_logicals.len();
    let mut best: Vec<Vec<u8>> = dual_logicals
        .iter()
        .map(|v| reduce_weight_by_stabilizers(v, h_dual_stab, 8))
        .collect();
    let mut best_w: Vec<usize> = best.iter().map(|v| hamming_weight(v)).collect();

    let (_, null_basis) = exact_rank_and_nullspace(h_dual_check, true);
    let dim_ker = null_basis.len();
    let mut rng = DetRng::from_stream(0x4455_414c_4241_5349, seed);
    let mut perm: Vec<usize> = (0..n).collect();

    for _ in 0..n_perms {
        for i in (1..n).rev() {
            let j = rng.next_usize(i + 1);
            perm.swap(i, j);
        }
        let mut work = null_basis.clone();
        let mut piv_row = 0usize;
        for &col in &perm {
            if piv_row >= dim_ker {
                break;
            }
            let Some(found) = (piv_row..dim_ker).find(|&r| work[r][col] != 0) else {
                continue;
            };
            if found != piv_row {
                work.swap(piv_row, found);
            }
            if modulus == 3 && work[piv_row][col] == 2 {
                for j in 0..n {
                    work[piv_row][j] = (work[piv_row][j] * 2) % 3;
                }
            }
            let piv_v = work[piv_row].clone();
            let nz: Vec<usize> = (0..n).filter(|&j| piv_v[j] != 0).collect();
            for r in 0..dim_ker {
                if r == piv_row {
                    continue;
                }
                let f = work[r][col];
                if f == 0 {
                    continue;
                }
                if modulus == 2 {
                    for &j in &nz {
                        work[r][j] ^= piv_v[j];
                    }
                } else {
                    for &j in &nz {
                        work[r][j] = (work[r][j] + 3 - ((f * piv_v[j]) % 3)) % 3;
                    }
                }
            }
            piv_row += 1;
        }
        for row in &work {
            let mut single_idx = None;
            let mut single_val = 0u8;
            let mut multi = false;
            for i in 0..k {
                let d = dot_mod(&primal_logicals[i], row, modulus);
                if d != 0 {
                    if single_idx.is_some() {
                        multi = true;
                        break;
                    }
                    single_idx = Some(i);
                    single_val = d;
                }
            }
            if !multi {
                if let Some(i) = single_idx {
                    let red = reduce_weight_by_stabilizers(row, h_dual_stab, 6);
                    let w = hamming_weight(&red);
                    if w > 0 && w < best_w[i] {
                        let mut scaled = red;
                        if modulus == 3 && single_val == 2 {
                            for x in &mut scaled {
                                *x = (*x * 2) % 3;
                            }
                        }
                        best_w[i] = w;
                        best[i] = scaled;
                    }
                }
            }
        }
    }
    best
}

struct ExactBnbResult {
    certified_lb: usize,
    exhausted_up_to: usize,
    nodes_explored: u64,
    found_witness: Option<Vec<u8>>,
}

fn exact_bnb_dual_constrained(
    h_check: &SparseModMatrix,
    reduced_dual_logicals: &[Vec<u8>],
    max_target_w: usize,
    node_budget_per_task: u64,
) -> ExactBnbResult {
    let m = h_check.rows;
    let n = h_check.cols;
    let modulus = h_check.modulus;
    let max_col_wt_h = h_check.max_col_weight().max(1);

    let mut total_nodes = 0u64;
    let mut exhausted_up_to = 0usize;

    for target_w in 1..=max_target_w {
        let mut tasks: Vec<(usize, usize)> = Vec::new();
        for (i, l_vec) in reduced_dual_logicals.iter().enumerate() {
            let supp_len = l_vec.iter().filter(|&&v| v != 0).count();
            for q0_pos in 0..supp_len {
                tasks.push((i, q0_pos));
            }
        }

        let results: Vec<(u64, bool, Option<Vec<u8>>)> = tasks
            .par_iter()
            .map(|&(li, q0_pos)| {
                let l_vec = &reduced_dual_logicals[li];
                let mut l_supp: Vec<(usize, u8)> = Vec::new();
                for c in 0..n {
                    if l_vec[c] != 0 {
                        l_supp.push((c, l_vec[c]));
                    }
                }
                let (q0, _) = l_supp[q0_pos];

                let mut row_cols: Vec<Vec<usize>> = h_check
                    .row_entries
                    .iter()
                    .map(|r| r.iter().map(|&(c, _)| c).collect())
                    .collect();
                let mut row_vals: Vec<Vec<u8>> = h_check
                    .row_entries
                    .iter()
                    .map(|r| r.iter().map(|&(_, v)| v).collect())
                    .collect();
                row_cols.push(l_supp.iter().map(|&(c, _)| c).collect());
                row_vals.push(l_supp.iter().map(|&(_, v)| v).collect());

                let mut col_rows: Vec<Vec<usize>> = h_check
                    .col_entries
                    .iter()
                    .map(|col| col.iter().map(|&(r, _)| r).collect())
                    .collect();
                let mut col_vals: Vec<Vec<u8>> = h_check
                    .col_entries
                    .iter()
                    .map(|col| col.iter().map(|&(_, v)| v).collect())
                    .collect();
                for &(c, v) in &l_supp {
                    col_rows[c].push(m);
                    col_vals[c].push(v);
                }

                let vec = vec![0u8; n];
                let mut syn = vec![0u8; m + 1];
                syn[m] = modulus - 1;
                let mut assigned = vec![0u8; n];
                for &(earlier_q, _) in &l_supp[0..q0_pos] {
                    assigned[earlier_q] = 1;
                }
                assigned[q0] = 1;

                let active: Vec<usize> = vec![m];
                let mut in_active = vec![0u8; m + 1];
                in_active[m] = 1;

                struct DfsCtx<'a> {
                    m: usize,
                    modulus: u8,
                    max_col_wt_h: usize,
                    target_w: usize,
                    budget: u64,
                    nodes: u64,
                    budget_hit: bool,
                    found: Option<Vec<u8>>,
                    row_cols: &'a [Vec<usize>],
                    row_vals: &'a [Vec<u8>],
                    col_rows: &'a [Vec<usize>],
                    col_vals: &'a [Vec<u8>],
                    vec: Vec<u8>,
                    syn: Vec<u8>,
                    assigned: Vec<u8>,
                    active: Vec<usize>,
                    in_active: Vec<u8>,
                }

                impl<'a> DfsCtx<'a> {
                    #[inline]
                    fn toggle(&mut self, q: usize, val: u8) {
                        self.vec[q] = val;
                        let rows = &self.col_rows[q];
                        let vals = &self.col_vals[q];
                        if self.modulus == 2 {
                            for &r in rows {
                                self.syn[r] ^= 1;
                                if self.syn[r] != 0 && self.in_active[r] == 0 {
                                    self.in_active[r] = 1;
                                    self.active.push(r);
                                }
                            }
                        } else {
                            for i in 0..rows.len() {
                                let r = rows[i];
                                self.syn[r] = (self.syn[r] + vals[i] * val) % 3;
                                if self.syn[r] != 0 && self.in_active[r] == 0 {
                                    self.in_active[r] = 1;
                                    self.active.push(r);
                                }
                            }
                        }
                    }

                    #[inline]
                    fn untoggle(&mut self, q: usize, val: u8) {
                        self.vec[q] = 0;
                        let rows = &self.col_rows[q];
                        let vals = &self.col_vals[q];
                        if self.modulus == 2 {
                            for &r in rows {
                                self.syn[r] ^= 1;
                            }
                        } else {
                            let neg_val = (3 - val) % 3;
                            for i in 0..rows.len() {
                                let r = rows[i];
                                self.syn[r] = (self.syn[r] + vals[i] * neg_val) % 3;
                            }
                        }
                    }

                    fn dfs(&mut self, cur_w: usize) -> bool {
                        self.nodes += 1;
                        if self.nodes > self.budget {
                            self.budget_hit = true;
                            return false;
                        }
                        let mut unsat_h = 0usize;
                        let mut unsat_total = 0usize;
                        let mut best_row = usize::MAX;
                        let mut best_rem = usize::MAX;

                        for &r in &self.active {
                            if self.syn[r] == 0 {
                                continue;
                            }
                            unsat_total += 1;
                            if r < self.m {
                                unsat_h += 1;
                            }
                            let mut rem = 0usize;
                            for &c in &self.row_cols[r] {
                                if self.assigned[c] == 0 {
                                    rem += 1;
                                }
                            }
                            if rem == 0 {
                                return false;
                            }
                            if rem < best_rem {
                                best_rem = rem;
                                best_row = r;
                            }
                        }

                        if unsat_total == 0 {
                            self.found = Some(self.vec.clone());
                            return true;
                        }

                        let min_add = if unsat_h > 0 {
                            unsat_h.div_ceil(self.max_col_wt_h)
                        } else {
                            1
                        };
                        if cur_w + min_add > self.target_w {
                            return false;
                        }

                        let mut free_cols = Vec::with_capacity(best_rem);
                        let mut free_vals = Vec::with_capacity(best_rem);
                        let b_cols = &self.row_cols[best_row];
                        let b_vals = &self.row_vals[best_row];
                        for j in 0..b_cols.len() {
                            let c = b_cols[j];
                            if self.assigned[c] == 0 {
                                free_cols.push(c);
                                free_vals.push(b_vals[j]);
                            }
                        }

                        let saved_len = self.active.len();
                        for idx in 0..free_cols.len() {
                            let q = free_cols[idx];
                            self.assigned[q] = 1;
                            if idx + 1 == free_cols.len() {
                                let needed = (self.modulus - self.syn[best_row]) % self.modulus;
                                let forced = if self.modulus == 2 {
                                    1
                                } else {
                                    (needed * free_vals[idx]) % 3
                                };
                                self.toggle(q, forced);
                                let hit = self.dfs(cur_w + 1);
                                self.untoggle(q, forced);
                                while self.active.len() > saved_len {
                                    let pop_r = self.active.pop().unwrap();
                                    self.in_active[pop_r] = 0;
                                }
                                if hit || self.budget_hit {
                                    for &u in &free_cols[..=idx] {
                                        self.assigned[u] = 0;
                                    }
                                    return hit;
                                }
                            } else {
                                for val in 1..self.modulus {
                                    self.toggle(q, val);
                                    let hit = self.dfs(cur_w + 1);
                                    self.untoggle(q, val);
                                    while self.active.len() > saved_len {
                                        let pop_r = self.active.pop().unwrap();
                                        self.in_active[pop_r] = 0;
                                    }
                                    if hit || self.budget_hit {
                                        for &u in &free_cols[..=idx] {
                                            self.assigned[u] = 0;
                                        }
                                        return hit;
                                    }
                                }
                            }
                        }
                        for &u in &free_cols {
                            self.assigned[u] = 0;
                        }
                        false
                    }
                }

                let mut ctx = DfsCtx {
                    m,
                    modulus,
                    max_col_wt_h,
                    target_w,
                    budget: node_budget_per_task,
                    nodes: 0,
                    budget_hit: false,
                    found: None,
                    row_cols: &row_cols,
                    row_vals: &row_vals,
                    col_rows: &col_rows,
                    col_vals: &col_vals,
                    vec,
                    syn,
                    assigned,
                    active,
                    in_active,
                };

                let saved_len = ctx.active.len();
                for val in 1..modulus {
                    ctx.toggle(q0, val);
                    let hit = ctx.dfs(1);
                    ctx.untoggle(q0, val);
                    while ctx.active.len() > saved_len {
                        let pop_r = ctx.active.pop().unwrap();
                        ctx.in_active[pop_r] = 0;
                    }
                    if hit || ctx.budget_hit {
                        break;
                    }
                }
                (ctx.nodes, ctx.budget_hit, ctx.found)
            })
            .collect();

        let mut any_budget_hit = false;
        let mut first_witness = None;
        for (nodes, hit_b, wit) in results {
            total_nodes += nodes;
            if hit_b {
                any_budget_hit = true;
            }
            if first_witness.is_none() && wit.is_some() {
                first_witness = wit;
            }
        }
        if let Some(w) = first_witness {
            return ExactBnbResult {
                certified_lb: target_w,
                exhausted_up_to: target_w - 1,
                nodes_explored: total_nodes,
                found_witness: Some(w),
            };
        }
        if any_budget_hit {
            break;
        }
        exhausted_up_to = target_w;
    }

    ExactBnbResult {
        certified_lb: exhausted_up_to + 1,
        exhausted_up_to,
        nodes_explored: total_nodes,
        found_witness: None,
    }
}

#[derive(Clone, Debug, Serialize)]
struct SectorDistanceCert {
    sector: String,
    bnb_lb: usize,
    bnb_exhausted_up_to: usize,
    bnb_nodes: u64,
    isd_ub: usize,
    bposd_ub: usize,
    certified_ub: usize,
    exact_certified: bool,
    witness_defects: usize,
    witness_dual_nonzero: bool,
}

#[derive(Clone, Debug, Serialize)]
struct CodeDistanceCertReport {
    code_id: String,
    family: String,
    spec_summary: String,
    modulus: u8,
    n_data: usize,
    m_x: usize,
    m_z: usize,
    n_atoms_shared: usize,
    n_atoms_dedicated: usize,
    k_logical: usize,
    k_qubit_equiv: f64,
    rank_hx: usize,
    rank_hz: usize,
    w_x: usize,
    w_z: usize,
    girth_hx: usize,
    girth_hz: usize,
    girth_mx: Option<usize>,
    girth_mz: Option<usize>,
    rms_shuttle_x_um: f64,
    rms_shuttle_z_um: f64,
    d_x: SectorDistanceCert,
    d_z: SectorDistanceCert,
    d_min_lb: usize,
    d_min_ub: usize,
    d_min_exact: bool,
}

fn certify_code_distances(
    code: &CodeBundle,
    bnb_max_w: usize,
    bnb_budget_per_task: u64,
    seed_base: u64,
) -> CodeDistanceCertReport {
    let red_lx = build_reduced_dual_basis(
        &code.logical_x,
        &code.h_x,
        &code.h_z,
        &code.logical_z,
        24,
        seed_base + 1,
    );
    let red_lz = build_reduced_dual_basis(
        &code.logical_z,
        &code.h_z,
        &code.h_x,
        &code.logical_x,
        24,
        seed_base + 2,
    );

    let (isd_x, wit_isd_x) =
        find_min_weight_logical_isd(&code.h_z, &code.h_x, &code.logical_z, 24, seed_base + 3);
    let (bp_x, wit_bp_x) =
        find_min_weight_logical_bposd(&code.h_z, &code.h_x, &code.logical_z, 24, seed_base + 4);
    let mut best_x_w = isd_x.min(bp_x);
    let mut best_x_v = if isd_x <= bp_x { wit_isd_x } else { wit_bp_x };

    let (isd_z, wit_isd_z) =
        find_min_weight_logical_isd(&code.h_x, &code.h_z, &code.logical_x, 24, seed_base + 5);
    let (bp_z, wit_bp_z) =
        find_min_weight_logical_bposd(&code.h_x, &code.h_z, &code.logical_x, 24, seed_base + 6);
    let mut best_z_w = isd_z.min(bp_z);
    let mut best_z_v = if isd_z <= bp_z { wit_isd_z } else { wit_bp_z };

    let bnb_x = exact_bnb_dual_constrained(
        &code.h_z,
        &red_lz,
        best_x_w.saturating_sub(1).min(bnb_max_w),
        bnb_budget_per_task,
    );
    if let Some(ref wv) = bnb_x.found_witness {
        let w = hamming_weight(wv);
        if w < best_x_w {
            best_x_w = w;
            best_x_v = wv.clone();
        }
    }

    let bnb_z = exact_bnb_dual_constrained(
        &code.h_x,
        &red_lx,
        best_z_w.saturating_sub(1).min(bnb_max_w),
        bnb_budget_per_task,
    );
    if let Some(ref wv) = bnb_z.found_witness {
        let w = hamming_weight(wv);
        if w < best_z_w {
            best_z_w = w;
            best_z_v = wv.clone();
        }
    }

    let make_sec = |sec: &str,
                    h_chk: &SparseModMatrix,
                    duals: &[Vec<u8>],
                    bnb: &ExactBnbResult,
                    isd_w: usize,
                    bp_w: usize,
                    wit: &[u8],
                    ub: usize|
     -> SectorDistanceCert {
        let def = h_chk.mat_vec(wit).iter().filter(|&&v| v != 0).count();
        let nz = duals.iter().any(|l| dot_mod(l, wit, h_chk.modulus) != 0);
        assert_eq!(def, 0, "witness check defect on {} {}", code.id, sec);
        assert!(nz, "witness trivial on {} {}", code.id, sec);
        assert_eq!(hamming_weight(wit), ub);
        assert!(
            bnb.certified_lb <= ub,
            "fail-closed BnB contradiction on {} {}: lb={} > ub={}",
            code.id,
            sec,
            bnb.certified_lb,
            ub
        );
        SectorDistanceCert {
            sector: sec.to_string(),
            bnb_lb: bnb.certified_lb,
            bnb_exhausted_up_to: bnb.exhausted_up_to,
            bnb_nodes: bnb.nodes_explored,
            isd_ub: isd_w,
            bposd_ub: bp_w,
            certified_ub: ub,
            exact_certified: bnb.certified_lb == ub,
            witness_defects: def,
            witness_dual_nonzero: nz,
        }
    };

    let dx = make_sec(
        "d_X",
        &code.h_z,
        &code.logical_z,
        &bnb_x,
        isd_x,
        bp_x,
        &best_x_v,
        best_x_w,
    );
    let dz = make_sec(
        "d_Z",
        &code.h_x,
        &code.logical_x,
        &bnb_z,
        isd_z,
        bp_z,
        &best_z_v,
        best_z_w,
    );
    let d_min_lb = dx.bnb_lb.min(dz.bnb_lb);
    let d_min_ub = dx.certified_ub.min(dz.certified_ub);

    CodeDistanceCertReport {
        code_id: code.id.clone(),
        family: code.family.clone(),
        spec_summary: code.spec_summary.clone(),
        modulus: code.modulus,
        n_data: code.n_data,
        m_x: code.m_x,
        m_z: code.m_z,
        n_atoms_shared: code.n_atoms_shared,
        n_atoms_dedicated: code.n_atoms_dedicated,
        k_logical: code.k_logical,
        k_qubit_equiv: code.k_qubit_equiv,
        rank_hx: code.rank_hx,
        rank_hz: code.rank_hz,
        w_x: code.w_x,
        w_z: code.w_z,
        girth_hx: code.girth_hx,
        girth_hz: code.girth_hz,
        girth_mx: code.girth_mx,
        girth_mz: code.girth_mz,
        rms_shuttle_x_um: code.rms_shuttle_x_um,
        rms_shuttle_z_um: code.rms_shuttle_z_um,
        d_x: dx,
        d_z: dz,
        d_min_lb,
        d_min_ub,
        d_min_exact: d_min_lb == d_min_ub,
    }
}

// =================================================================================================
// 7. TWO-SECTOR CIRCUIT-LEVEL BP-OSD-2 PHYSICAL RB-87 BENCHMARK ENGINE (GF(2) & GF(3))
// =================================================================================================

fn check_sector_failure(
    h_check: &SparseModMatrix,
    dual_logicals: &[Vec<u8>],
    err_vec: &[u8],
) -> (bool, bool) {
    let syn = h_check.mat_vec(err_vec);
    if syn.iter().any(|&v| v != 0) {
        return (true, true);
    }
    let modulus = h_check.modulus;
    for l in dual_logicals {
        if dot_mod(l, err_vec, modulus) != 0 {
            return (false, true);
        }
    }
    (false, false)
}

fn build_augmented_single_shot_matrix(h: &SparseModMatrix) -> SparseModMatrix {
    let m = h.rows;
    let n = h.cols;
    let mut triples = Vec::with_capacity(h.edge_col.len() + m);
    for r in 0..m {
        for &(c, v) in &h.row_entries[r] {
            triples.push((r, c, v as i32));
        }
        triples.push((r, n + r, 1));
    }
    SparseModMatrix::from_triples(m, n + m, h.modulus, &triples)
}

fn build_space_time_detector_matrix(
    h: &SparseModMatrix,
    w_r: usize,
    closed: bool,
    extra_final_data_epoch: bool,
) -> SparseModMatrix {
    let m = h.rows;
    let n = h.cols;
    let modulus = h.modulus;
    let neg1 = if modulus == 2 { 1i32 } else { 2i32 };
    let n_rows = (if closed { w_r + 1 } else { w_r }) * m;
    let n_data_epochs = if closed && extra_final_data_epoch {
        w_r + 1
    } else {
        w_r
    };
    let n_data_vars = n_data_epochs * n;
    let mut triples = Vec::with_capacity(n_data_epochs * h.edge_col.len() + 2 * w_r * m);

    for r in 0..n_data_epochs {
        for c in 0..m {
            for &(q, v) in &h.row_entries[c] {
                triples.push((r * m + c, r * n + q, v as i32));
            }
        }
    }
    for r in 0..w_r {
        let has_next = closed || r + 1 < w_r;
        for c in 0..m {
            triples.push((r * m + c, n_data_vars + r * m + c, 1));
            if has_next {
                triples.push(((r + 1) * m + c, n_data_vars + r * m + c, neg1));
            }
        }
    }
    SparseModMatrix::from_triples(n_rows, n_data_vars + w_r * m, modulus, &triples)
}

fn apply_joint_css_circuit_round(
    code: &CodeBundle,
    err_x: &mut [u8],
    err_z: &mut [u8],
    leaked: &mut [u8],
    p2q_eff: f64,
    p_meas_eff: f64,
    p_transport: f64,
    p_leak: f64,
    p_loss: f64,
    rng: &mut DetRng,
) -> (Vec<u8>, Vec<u8>, Vec<u8>) {
    let n = code.n_data;
    let m_x = code.m_x;
    let m_z = code.m_z;
    let modulus = code.modulus;
    let mut erased = vec![0u8; n];

    // 1. Transport heating + T2 idle + leakage + heralded atom loss
    if modulus == 2 {
        for q in 0..n {
            if rng.next_unit() < p_transport {
                let p1 = 1 + rng.next_usize(3);
                if (p1 & 1) != 0 {
                    err_x[q] ^= 1;
                }
                if (p1 & 2) != 0 {
                    err_z[q] ^= 1;
                }
            }
            if p_loss > 0.0 && rng.next_unit() < p_loss {
                erased[q] = 1;
                err_x[q] = rng.next_usize(2) as u8;
                err_z[q] = rng.next_usize(2) as u8;
            }
        }
    } else {
        for q in 0..n {
            if rng.next_unit() < p_transport {
                let idx = 1 + rng.next_usize(8);
                let a = (idx % 3) as u8;
                let b = (idx / 3) as u8;
                err_x[q] = (err_x[q] + a) % 3;
                err_z[q] = (err_z[q] + b) % 3;
            }
            if p_loss > 0.0 && rng.next_unit() < p_loss {
                erased[q] = 1;
                leaked[q] = 0;
                err_x[q] = rng.next_usize(3) as u8;
                err_z[q] = rng.next_usize(3) as u8;
            } else if leaked[q] != 0 {
                if rng.next_unit() < 0.7 {
                    leaked[q] = 0;
                }
                err_x[q] = rng.next_usize(3) as u8;
                err_z[q] = rng.next_usize(3) as u8;
            } else if p_leak > 0.0 && rng.next_unit() < p_leak {
                leaked[q] = 1;
                err_x[q] = rng.next_usize(3) as u8;
                err_z[q] = rng.next_usize(3) as u8;
            }
        }
    }

    // 2A. Step 1: X-stabilizer extraction along H_X
    let mut anc_x_fault = vec![0u8; m_x];
    if modulus == 2 {
        for r in 0..m_x {
            let row = &code.h_x.row_entries[r];
            let w = row.len();
            for step in 0..w {
                let q = row[step].0;
                if rng.next_unit() < p2q_eff {
                    let idx = 1 + rng.next_usize(15);
                    let a_anc = idx & 1;
                    let b_anc = (idx >> 1) & 1;
                    let a_dat = (idx >> 2) & 1;
                    let b_dat = (idx >> 3) & 1;
                    if a_dat != 0 {
                        err_x[q] ^= 1;
                    }
                    if b_dat != 0 {
                        err_z[q] ^= 1;
                        anc_x_fault[r] ^= 1;
                    }
                    if b_anc != 0 {
                        anc_x_fault[r] ^= 1;
                    }
                    if a_anc != 0 {
                        for &(q_nxt, _) in &row[(step + 1)..w] {
                            err_x[q_nxt] ^= 1;
                        }
                    }
                }
            }
        }
        let clean_x = code.h_x.mat_vec(err_z);
        let mut noisy_x = vec![0u8; m_x];
        for r in 0..m_x {
            let mf = if rng.next_unit() < p_meas_eff { 1u8 } else { 0u8 };
            noisy_x[r] = clean_x[r] ^ anc_x_fault[r] ^ mf;
        }

        // 2B. Step 2: Z-stabilizer extraction along H_Z
        let mut anc_z_fault = vec![0u8; m_z];
        for r in 0..m_z {
            let row = &code.h_z.row_entries[r];
            let w = row.len();
            for step in 0..w {
                let q = row[step].0;
                if rng.next_unit() < p2q_eff {
                    let idx = 1 + rng.next_usize(15);
                    let a_dat = idx & 1;
                    let b_dat = (idx >> 1) & 1;
                    let a_anc = (idx >> 2) & 1;
                    let b_anc = (idx >> 3) & 1;
                    if a_dat != 0 {
                        err_x[q] ^= 1;
                        anc_z_fault[r] ^= 1;
                    }
                    if b_dat != 0 {
                        err_z[q] ^= 1;
                    }
                    if a_anc != 0 {
                        anc_z_fault[r] ^= 1;
                    }
                    if b_anc != 0 {
                        for &(q_nxt, _) in &row[(step + 1)..w] {
                            err_z[q_nxt] ^= 1;
                        }
                    }
                }
            }
        }
        let clean_z = code.h_z.mat_vec(err_x);
        let mut noisy_z = vec![0u8; m_z];
        for r in 0..m_z {
            let mf = if rng.next_unit() < p_meas_eff { 1u8 } else { 0u8 };
            noisy_z[r] = clean_z[r] ^ anc_z_fault[r] ^ mf;
        }
        (noisy_x, noisy_z, erased)
    } else {
        for r in 0..m_x {
            let row = &code.h_x.row_entries[r];
            let w = row.len();
            for step in 0..w {
                let (q, h_val) = row[step];
                if leaked[q] != 0 && rng.next_unit() < 0.5 {
                    anc_x_fault[r] = (anc_x_fault[r] + rng.next_trit_nz()) % 3;
                }
                if rng.next_unit() < p2q_eff {
                    let idx = 1 + rng.next_usize(80);
                    let a_anc = (idx % 3) as u8;
                    let t1 = idx / 3;
                    let b_anc = (t1 % 3) as u8;
                    let t2 = t1 / 3;
                    let a_dat = (t2 % 3) as u8;
                    let b_dat = (t2 / 3) as u8;
                    if a_dat != 0 {
                        err_x[q] = (err_x[q] + a_dat) % 3;
                    }
                    if b_dat != 0 {
                        err_z[q] = (err_z[q] + b_dat) % 3;
                        anc_x_fault[r] = (anc_x_fault[r] + 3 - ((b_dat * h_val) % 3)) % 3;
                    }
                    if b_anc != 0 {
                        anc_x_fault[r] = (anc_x_fault[r] + b_anc) % 3;
                    }
                    if a_anc != 0 {
                        for &(q_nxt, h_nxt) in &row[(step + 1)..w] {
                            err_x[q_nxt] = (err_x[q_nxt] + ((a_anc * h_nxt) % 3)) % 3;
                        }
                    }
                }
            }
        }
        let clean_x = code.h_x.mat_vec(err_z);
        let mut noisy_x = vec![0u8; m_x];
        for r in 0..m_x {
            let mut mf = anc_x_fault[r];
            if rng.next_unit() < p_meas_eff {
                mf = (mf + rng.next_trit_nz()) % 3;
            }
            noisy_x[r] = (clean_x[r] + mf) % 3;
        }

        let mut anc_z_fault = vec![0u8; m_z];
        for r in 0..m_z {
            let row = &code.h_z.row_entries[r];
            let w = row.len();
            for step in 0..w {
                let (q, h_val) = row[step];
                if leaked[q] != 0 && rng.next_unit() < 0.5 {
                    anc_z_fault[r] = (anc_z_fault[r] + rng.next_trit_nz()) % 3;
                }
                if rng.next_unit() < p2q_eff {
                    let idx = 1 + rng.next_usize(80);
                    let a_dat = (idx % 3) as u8;
                    let t1 = idx / 3;
                    let b_dat = (t1 % 3) as u8;
                    let t2 = t1 / 3;
                    let a_anc = (t2 % 3) as u8;
                    let b_anc = (t2 / 3) as u8;
                    if a_dat != 0 {
                        err_x[q] = (err_x[q] + a_dat) % 3;
                        anc_z_fault[r] = (anc_z_fault[r] + 3 - ((a_dat * h_val) % 3)) % 3;
                    }
                    if b_dat != 0 {
                        err_z[q] = (err_z[q] + b_dat) % 3;
                    }
                    if a_anc != 0 {
                        anc_z_fault[r] = (anc_z_fault[r] + a_anc) % 3;
                    }
                    if b_anc != 0 {
                        for &(q_nxt, h_nxt) in &row[(step + 1)..w] {
                            err_z[q_nxt] = (err_z[q_nxt] + 3 - ((b_anc * h_nxt) % 3)) % 3;
                        }
                    }
                }
            }
        }
        let clean_z = code.h_z.mat_vec(err_x);
        let mut noisy_z = vec![0u8; m_z];
        for r in 0..m_z {
            let mut mf = anc_z_fault[r];
            if rng.next_unit() < p_meas_eff {
                mf = (mf + rng.next_trit_nz()) % 3;
            }
            noisy_z[r] = (clean_z[r] + mf) % 3;
        }
        (noisy_x, noisy_z, erased)
    }
}

#[derive(Clone, Debug, Serialize)]
struct ShootoutRow {
    regime_id: String,
    code_id: String,
    family: String,
    modulus: u8,
    decoder_mode: String,
    n_data: usize,
    n_atoms_shared: usize,
    n_atoms_dedicated: usize,
    k_logical: usize,
    k_qubit_equiv: f64,
    w_x: usize,
    w_z: usize,
    girth_hx: usize,
    girth_hz: usize,
    single_shot: bool,
    rounds_per_cycle: usize,
    cycles_per_shot: usize,
    shots: usize,
    p2q_effective: f64,
    p_meas_effective: f64,
    p_leak_effective: f64,
    p_loss_per_round: f64,
    shuttle: PerSectorShuttleTiming,
    hx_failures: usize,
    hz_failures: usize,
    joint_failures: usize,
    raw_undecoded_failures: usize,
    hx_bp_converged_frac: f64,
    hz_bp_converged_frac: f64,
    joint_p1_per_cycle: f64,
    joint_p1_wilson95_lo: f64,
    joint_p1_wilson95_hi: f64,
    joint_p1_cp95_lo: f64,
    joint_p1_cp95_hi: f64,
    joint_p1_one_sided_95_upper: f64,
    joint_p1_per_round: f64,
    is_zero_failure_bound: bool,
    cycles_per_atom_shared: f64,
    cycles_per_atom_dedicated: f64,
    lifetime_per_atom_shared_s: f64,
    lifetime_per_atom_dedicated_s: f64,
}

fn run_joint_css_benchmark(
    gl_nodes: &[f64; 16],
    gl_weights: &[f64; 16],
    code: &CodeBundle,
    op: &HardwareOperatingPoint,
    shots: usize,
    seed_stream: u64,
    osd_order: i8,
    shuttle_scale_factor: f64,
) -> ShootoutRow {
    let modulus = code.modulus;
    let shuttle = optimize_per_sector_shuttle_timing(
        gl_nodes,
        gl_weights,
        modulus,
        code.w_x,
        code.w_z,
        code.rms_shuttle_x_um,
        code.rms_shuttle_z_um,
        code.max_shuttle_x_um,
        code.max_shuttle_z_um,
        code.rounds_per_cycle,
        op,
        shuttle_scale_factor,
    );
    let p2q_eff = op.p2q_qubit * if modulus == 3 { op.qutrit_gate_multiplier } else { 1.0 };
    let p_meas_eff = op.p_meas_qubit * if modulus == 3 { op.qutrit_meas_multiplier } else { 1.0 };
    let p_leak_eff = if modulus == 3 { op.p_leak_qutrit } else { 0.0 };
    let p_loss = op.p_loss_per_round;
    let erasure_prior = if modulus == 2 { 0.5 } else { 2.0 / 3.0 };

    let n = code.n_data;
    let m_x = code.m_x;
    let m_z = code.m_z;
    let cycles_per_shot = if code.single_shot { 4usize } else { 1usize };

    let p_data_prior_x = (0.75 * shuttle.p_transport_per_round
        + 0.5 * (code.w_x as f64) * p2q_eff
        + p_leak_eff)
        .clamp(1e-4, 0.35);
    let p_data_prior_z = (0.75 * shuttle.p_transport_per_round
        + 0.5 * (code.w_z as f64) * p2q_eff
        + p_leak_eff)
        .clamp(1e-4, 0.35);
    let p_meas_prior_x = (p_meas_eff + 0.45 * (code.w_x as f64) * p2q_eff).clamp(1e-4, 0.35);
    let p_meas_prior_z = (p_meas_eff + 0.45 * (code.w_z as f64) * p2q_eff).clamp(1e-4, 0.35);

    // Prebuild immutable decoder matrices before rayon loop
    let hx_aug = if code.single_shot {
        Some(build_augmented_single_shot_matrix(&code.h_x))
    } else {
        None
    };
    let hz_aug = if code.single_shot {
        Some(build_augmented_single_shot_matrix(&code.h_z))
    } else {
        None
    };

    let mut st_x_cache: BTreeMap<(usize, bool, bool), SparseModMatrix> = BTreeMap::new();
    let mut st_z_cache: BTreeMap<(usize, bool, bool), SparseModMatrix> = BTreeMap::new();
    if !code.single_shot {
        let rounds = code.rounds_per_cycle;
        let w_size = rounds.min(6);
        let c_size = if rounds <= 6 { rounds } else { 3 };
        let mut start_r = 0usize;
        while start_r < rounds {
            let w_r = w_size.min(rounds - start_r);
            let closed = start_r + w_r >= rounds;
            st_x_cache
                .entry((w_r, closed, true))
                .or_insert_with(|| build_space_time_detector_matrix(&code.h_x, w_r, closed, true));
            st_z_cache
                .entry((w_r, closed, false))
                .or_insert_with(|| build_space_time_detector_matrix(&code.h_z, w_r, closed, false));
            start_r += if closed { w_r } else { c_size.min(w_r) };
        }
    }

    let shot_results: Vec<(bool, bool, bool, bool, usize, usize, usize, usize)> = (0..shots)
        .into_par_iter()
        .map(|tr| {
            let mut rng = DetRng::from_stream(
                0x5348_4f4f_544f_5554,
                seed_stream.wrapping_mul(100_000).wrapping_add(tr as u64),
            );
            let mut err_x = vec![0u8; n];
            let mut err_z = vec![0u8; n];
            let mut leaked = vec![0u8; n];
            let mut hx_calls = 0usize;
            let mut hx_conv = 0usize;
            let mut hz_calls = 0usize;
            let mut hz_conv = 0usize;
            let raw_fail: bool;

            if code.single_shot {
                let mut raw_x = vec![0u8; n];
                let mut raw_z = vec![0u8; n];
                let mx_mat = code.m_x_mat.as_ref().unwrap();
                let mz_mat = code.m_z_mat.as_ref().unwrap();
                let hx_a = hx_aug.as_ref().unwrap();
                let hz_a = hz_aug.as_ref().unwrap();
                let meas_priors_x = vec![p_meas_prior_x; m_x];
                let meas_priors_z = vec![p_meas_prior_z; m_z];
                let p_slack_x = (0.35 * p_meas_prior_x).clamp(2e-4, 0.12);
                let p_slack_z = (0.35 * p_meas_prior_z).clamp(2e-4, 0.12);
                let mut aug_priors_x = vec![p_slack_x; n + m_x];
                let mut aug_priors_z = vec![p_slack_z; n + m_z];

                for _ in 0..cycles_per_shot {
                    let prev_x = err_x.clone();
                    let prev_z = err_z.clone();
                    let (noisy_x, noisy_z, erased) = apply_joint_css_circuit_round(
                        code,
                        &mut err_x,
                        &mut err_z,
                        &mut leaked,
                        p2q_eff,
                        p_meas_eff,
                        shuttle.p_transport_per_round,
                        p_leak_eff,
                        p_loss,
                        &mut rng,
                    );
                    for q in 0..n {
                        if modulus == 2 {
                            raw_x[q] ^= err_x[q] ^ prev_x[q];
                            raw_z[q] ^= err_z[q] ^ prev_z[q];
                        } else {
                            raw_x[q] = (raw_x[q] + (err_x[q] + 3 - prev_x[q]) % 3) % 3;
                            raw_z[q] = (raw_z[q] + (err_z[q] + 3 - prev_z[q]) % 3) % 3;
                        }
                    }

                    // Sector 1: M_X + [H_X | I]
                    let meta_syn_x = mx_mat.mat_vec(&noisy_x);
                    let meta_dec_x = decode_bp_osd_any(mx_mat, &meta_syn_x, &meas_priors_x, osd_order, 16);
                    let mut rep_x = vec![0u8; m_x];
                    for s in 0..m_x {
                        rep_x[s] = if modulus == 2 {
                            noisy_x[s] ^ meta_dec_x.correction[s]
                        } else {
                            (noisy_x[s] + 3 - meta_dec_x.correction[s]) % 3
                        };
                    }
                    for q in 0..n {
                        aug_priors_x[q] = if erased[q] != 0 { erasure_prior } else { p_data_prior_z };
                    }
                    let dec_x = decode_bp_osd_any(hx_a, &rep_x, &aug_priors_x, osd_order, 20);
                    hx_calls += 1;
                    if dec_x.bp_converged {
                        hx_conv += 1;
                    }
                    for q in 0..n {
                        err_z[q] = if modulus == 2 {
                            err_z[q] ^ dec_x.correction[q]
                        } else {
                            (err_z[q] + 3 - dec_x.correction[q]) % 3
                        };
                    }

                    // Sector 2: M_Z + [H_Z | I]
                    let meta_syn_z = mz_mat.mat_vec(&noisy_z);
                    let meta_dec_z = decode_bp_osd_any(mz_mat, &meta_syn_z, &meas_priors_z, osd_order, 16);
                    let mut rep_z = vec![0u8; m_z];
                    for s in 0..m_z {
                        rep_z[s] = if modulus == 2 {
                            noisy_z[s] ^ meta_dec_z.correction[s]
                        } else {
                            (noisy_z[s] + 3 - meta_dec_z.correction[s]) % 3
                        };
                    }
                    for q in 0..n {
                        aug_priors_z[q] = if erased[q] != 0 { erasure_prior } else { p_data_prior_x };
                    }
                    let dec_z = decode_bp_osd_any(hz_a, &rep_z, &aug_priors_z, osd_order, 20);
                    hz_calls += 1;
                    if dec_z.bp_converged {
                        hz_conv += 1;
                    }
                    for q in 0..n {
                        err_x[q] = if modulus == 2 {
                            err_x[q] ^ dec_z.correction[q]
                        } else {
                            (err_x[q] + 3 - dec_z.correction[q]) % 3
                        };
                    }
                }

                // Final ideal readout projection on both sectors
                let fin_syn_x = code.h_x.mat_vec(&err_z);
                let fin_p_z = vec![p_data_prior_z; n];
                let fin_cx = decode_bp_osd_any(&code.h_x, &fin_syn_x, &fin_p_z, osd_order, 24);
                for q in 0..n {
                    err_z[q] = if modulus == 2 {
                        err_z[q] ^ fin_cx.correction[q]
                    } else {
                        (err_z[q] + 3 - fin_cx.correction[q]) % 3
                    };
                }
                let fin_syn_z = code.h_z.mat_vec(&err_x);
                let fin_p_x = vec![p_data_prior_x; n];
                let fin_cz = decode_bp_osd_any(&code.h_z, &fin_syn_z, &fin_p_x, osd_order, 24);
                for q in 0..n {
                    err_x[q] = if modulus == 2 {
                        err_x[q] ^ fin_cz.correction[q]
                    } else {
                        (err_x[q] + 3 - fin_cz.correction[q]) % 3
                    };
                }

                let (_, rx_f) = check_sector_failure(&code.h_z, &code.logical_z, &raw_x);
                let (_, rz_f) = check_sector_failure(&code.h_x, &code.logical_x, &raw_z);
                raw_fail = rx_f || rz_f;
            } else {
                // Multi-round R-round sliding-window 3D space-time BP-OSD-2 on BOTH sectors!
                let rounds = code.rounds_per_cycle;
                let mut syns_x = Vec::with_capacity(rounds + 1);
                let mut syns_z = Vec::with_capacity(rounds + 1);
                let mut erased_rounds = Vec::with_capacity(rounds);
                for _ in 0..rounds {
                    let (nx, nz, er) = apply_joint_css_circuit_round(
                        code,
                        &mut err_x,
                        &mut err_z,
                        &mut leaked,
                        p2q_eff,
                        p_meas_eff,
                        shuttle.p_transport_per_round,
                        p_leak_eff,
                        p_loss,
                        &mut rng,
                    );
                    syns_x.push(nx);
                    syns_z.push(nz);
                    erased_rounds.push(er);
                }
                syns_x.push(code.h_x.mat_vec(&err_z));
                syns_z.push(code.h_z.mat_vec(&err_x));
                let (_, rx_f) = check_sector_failure(&code.h_z, &code.logical_z, &err_x);
                let (_, rz_f) = check_sector_failure(&code.h_x, &code.logical_x, &err_z);
                raw_fail = rx_f || rz_f;

                let decode_st = |h: &SparseModMatrix,
                                 round_syns: &[Vec<u8>],
                                 cache: &BTreeMap<(usize, bool, bool), SparseModMatrix>,
                                 extra_final: bool,
                                 p_dat: f64,
                                 p_ms: f64|
                 -> (Vec<u8>, usize, usize) {
                    let m = h.rows;
                    let total_noisy = round_syns.len() - 1;
                    let mut total_corr = vec![0u8; n];
                    let w_size = total_noisy.min(6);
                    let c_size = if total_noisy <= 6 { total_noisy } else { 3 };
                    let mut dets: Vec<Vec<u8>> = (0..=total_noisy)
                        .map(|r| {
                            let mut d = vec![0u8; m];
                            for c in 0..m {
                                d[c] = if r == 0 {
                                    round_syns[0][c]
                                } else if modulus == 2 {
                                    round_syns[r][c] ^ round_syns[r - 1][c]
                                } else {
                                    (round_syns[r][c] + 3 - round_syns[r - 1][c]) % 3
                                };
                            }
                            d
                        })
                        .collect();
                    let mut calls = 0usize;
                    let mut conv = 0usize;
                    let mut start_r = 0usize;
                    while start_r < total_noisy {
                        let w_r = w_size.min(total_noisy - start_r);
                        let closed = start_r + w_r >= total_noisy;
                        let step_commit = if closed { w_r } else { c_size.min(w_r) };
                        let has_extra = closed && extra_final;
                        let n_data_epochs = if has_extra { w_r + 1 } else { w_r };
                        let h_st = cache.get(&(w_r, closed, extra_final)).unwrap();
                        let n_rows = if closed { w_r + 1 } else { w_r };
                        let mut win_syn = vec![0u8; n_rows * m];
                        for r in 0..n_rows {
                            win_syn[r * m..(r + 1) * m].copy_from_slice(&dets[start_r + r]);
                        }
                        let mut priors = vec![0.0f64; h_st.cols];
                        let meas_off = n_data_epochs * n;
                        for r in 0..w_r {
                            let er = &erased_rounds[start_r + r];
                            for q in 0..n {
                                priors[r * n + q] = if er[q] != 0 { erasure_prior } else { p_dat };
                            }
                            for c in 0..m {
                                priors[meas_off + r * m + c] = p_ms;
                            }
                        }
                        if has_extra {
                            for q in 0..n {
                                priors[w_r * n + q] = 0.65 * p_dat;
                            }
                        }
                        let dec = decode_bp_osd_any(h_st, &win_syn, &priors, osd_order, 24);
                        calls += 1;
                        if dec.bp_converged {
                            conv += 1;
                        }
                        let data_commit = if has_extra { w_r + 1 } else { step_commit };
                        for r in 0..data_commit {
                            let mut step_data = vec![0u8; n];
                            for q in 0..n {
                                let v = dec.correction[r * n + q];
                                if v != 0 {
                                    step_data[q] = v;
                                    total_corr[q] = if modulus == 2 {
                                        total_corr[q] ^ 1
                                    } else {
                                        (total_corr[q] + v) % 3
                                    };
                                }
                            }
                            let syn_delta = h.mat_vec(&step_data);
                            for c in 0..m {
                                dets[start_r + r][c] = if modulus == 2 {
                                    dets[start_r + r][c] ^ syn_delta[c]
                                } else {
                                    (dets[start_r + r][c] + 3 - syn_delta[c]) % 3
                                };
                            }
                        }
                        for r in 0..step_commit {
                            for c in 0..m {
                                let mv = dec.correction[meas_off + r * m + c];
                                if mv != 0 {
                                    if modulus == 2 {
                                        dets[start_r + r][c] ^= 1;
                                        dets[start_r + r + 1][c] ^= 1;
                                    } else {
                                        dets[start_r + r][c] = (dets[start_r + r][c] + 3 - mv) % 3;
                                        dets[start_r + r + 1][c] =
                                            (dets[start_r + r + 1][c] + mv) % 3;
                                    }
                                }
                            }
                        }
                        start_r += step_commit;
                    }
                    (total_corr, calls, conv)
                };

                let (corr_z, cx, cvx) = decode_st(
                    &code.h_x,
                    &syns_x,
                    &st_x_cache,
                    true,
                    p_data_prior_z,
                    p_meas_prior_x,
                );
                hx_calls += cx;
                hx_conv += cvx;
                for q in 0..n {
                    err_z[q] = if modulus == 2 {
                        err_z[q] ^ corr_z[q]
                    } else {
                        (err_z[q] + 3 - corr_z[q]) % 3
                    };
                }
                if check_sector_failure(&code.h_x, &code.logical_x, &err_z).0 {
                    let rem = decode_bp_osd_any(
                        &code.h_x,
                        &code.h_x.mat_vec(&err_z),
                        &vec![p_data_prior_z; n],
                        osd_order,
                        24,
                    );
                    for q in 0..n {
                        err_z[q] = if modulus == 2 {
                            err_z[q] ^ rem.correction[q]
                        } else {
                            (err_z[q] + 3 - rem.correction[q]) % 3
                        };
                    }
                }

                let (corr_x, cz, cvz) = decode_st(
                    &code.h_z,
                    &syns_z,
                    &st_z_cache,
                    false,
                    p_data_prior_x,
                    p_meas_prior_z,
                );
                hz_calls += cz;
                hz_conv += cvz;
                for q in 0..n {
                    err_x[q] = if modulus == 2 {
                        err_x[q] ^ corr_x[q]
                    } else {
                        (err_x[q] + 3 - corr_x[q]) % 3
                    };
                }
                if check_sector_failure(&code.h_z, &code.logical_z, &err_x).0 {
                    let rem = decode_bp_osd_any(
                        &code.h_z,
                        &code.h_z.mat_vec(&err_x),
                        &vec![p_data_prior_x; n],
                        osd_order,
                        24,
                    );
                    for q in 0..n {
                        err_x[q] = if modulus == 2 {
                            err_x[q] ^ rem.correction[q]
                        } else {
                            (err_x[q] + 3 - rem.correction[q]) % 3
                        };
                    }
                }
            }

            let (_, z_fail) = check_sector_failure(&code.h_x, &code.logical_x, &err_z);
            let (_, x_fail) = check_sector_failure(&code.h_z, &code.logical_z, &err_x);
            (z_fail, x_fail, z_fail || x_fail, raw_fail, hx_calls, hx_conv, hz_calls, hz_conv)
        })
        .collect();

    let mut hx_fail = 0usize;
    let mut hz_fail = 0usize;
    let mut joint_fail = 0usize;
    let mut raw_fail = 0usize;
    let mut hx_calls = 0usize;
    let mut hx_conv = 0usize;
    let mut hz_calls = 0usize;
    let mut hz_conv = 0usize;
    for (zf, xf, jf, rf, c1, v1, c2, v2) in shot_results {
        if zf {
            hx_fail += 1;
        }
        if xf {
            hz_fail += 1;
        }
        if jf {
            joint_fail += 1;
        }
        if rf {
            raw_fail += 1;
        }
        hx_calls += c1;
        hx_conv += v1;
        hz_calls += c2;
        hz_conv += v2;
    }

    let to_per_cycle_p1 = |p_shot: f64| -> f64 {
        let blk = 1.0 - (1.0 - p_shot).powf(1.0 / (cycles_per_shot as f64));
        per_logical_error_rate(blk, code.k_qubit_equiv)
    };
    let raw_p = (joint_fail as f64) / (shots as f64);
    let (w_lo, w_hi) = wilson_interval_95(joint_fail, shots);
    let (cp_lo, cp_hi, one_95) = clopper_pearson_95(joint_fail, shots);

    let p1_cyc = to_per_cycle_p1(raw_p);
    let p1_w_lo = to_per_cycle_p1(w_lo);
    let p1_w_hi = to_per_cycle_p1(w_hi);
    let p1_cp_lo = to_per_cycle_p1(cp_lo);
    let p1_cp_hi = to_per_cycle_p1(cp_hi);
    let p1_one_95 = to_per_cycle_p1(one_95);

    let is_zero_bound = joint_fail == 0;
    let p_eff = if is_zero_bound { p1_one_95 } else { p1_cyc };
    let p1_per_round = 1.0 - (1.0 - p_eff).powf(1.0 / (code.rounds_per_cycle as f64));

    let cyc_shared = code.k_qubit_equiv / ((code.n_atoms_shared as f64) * p_eff);
    let cyc_ded = code.k_qubit_equiv / ((code.n_atoms_dedicated as f64) * p_eff);
    let cycle_s = shuttle.cycle_time_ms * 1e-3;

    ShootoutRow {
        regime_id: op.regime_id.to_string(),
        code_id: code.id.clone(),
        family: code.family.clone(),
        modulus,
        decoder_mode: if osd_order < 0 {
            "bp_only".to_string()
        } else {
            format!("bp_osd_{osd_order}")
        },
        n_data: code.n_data,
        n_atoms_shared: code.n_atoms_shared,
        n_atoms_dedicated: code.n_atoms_dedicated,
        k_logical: code.k_logical,
        k_qubit_equiv: code.k_qubit_equiv,
        w_x: code.w_x,
        w_z: code.w_z,
        girth_hx: code.girth_hx,
        girth_hz: code.girth_hz,
        single_shot: code.single_shot,
        rounds_per_cycle: code.rounds_per_cycle,
        cycles_per_shot,
        shots,
        p2q_effective: p2q_eff,
        p_meas_effective: p_meas_eff,
        p_leak_effective: p_leak_eff,
        p_loss_per_round: p_loss,
        shuttle,
        hx_failures: hx_fail,
        hz_failures: hz_fail,
        joint_failures: joint_fail,
        raw_undecoded_failures: raw_fail,
        hx_bp_converged_frac: if hx_calls > 0 {
            (hx_conv as f64) / (hx_calls as f64)
        } else {
            1.0
        },
        hz_bp_converged_frac: if hz_calls > 0 {
            (hz_conv as f64) / (hz_calls as f64)
        } else {
            1.0
        },
        joint_p1_per_cycle: p1_cyc,
        joint_p1_wilson95_lo: p1_w_lo,
        joint_p1_wilson95_hi: p1_w_hi,
        joint_p1_cp95_lo: p1_cp_lo,
        joint_p1_cp95_hi: p1_cp_hi,
        joint_p1_one_sided_95_upper: p1_one_95,
        joint_p1_per_round: p1_per_round,
        is_zero_failure_bound: is_zero_bound,
        cycles_per_atom_shared: cyc_shared,
        cycles_per_atom_dedicated: cyc_ded,
        lifetime_per_atom_shared_s: cyc_shared * cycle_s,
        lifetime_per_atom_dedicated_s: cyc_ded * cycle_s,
    }
}

// =================================================================================================
// 8. SYSTEMATIC 2T x Z_m SEARCH & MAIN PAYLOAD
// =================================================================================================

#[derive(Clone, Debug, Serialize)]
struct SearchCandidateRow {
    family: String,
    group_label: String,
    modulus: u8,
    n_data: usize,
    n_atoms_dedicated: usize,
    k_logical: usize,
    w_x: usize,
    w_z: usize,
    girth_hx: usize,
    girth_hz: usize,
    d_isd_ub: usize,
    kd2_over_n: f64,
    a_terms: [(usize, usize, u8); 3],
    b_terms: [(usize, usize, u8); 3],
}

fn generates_full_2t_zm(
    g2t: &Group2T,
    m: usize,
    a: &[(usize, usize, u8); 3],
    b: &[(usize, usize, u8); 3],
) -> bool {
    let g_ord = 24 * m;
    let mut gens = Vec::with_capacity(8);
    for &(u, r, _) in a.iter().chain(b.iter()) {
        if u != 0 || r != 0 {
            gens.push((u, r % m));
            gens.push((g2t.inv[u], (m - (r % m)) % m));
        }
    }
    let mut seen = vec![false; g_ord];
    let mut q = VecDeque::new();
    seen[0] = true;
    q.push_back((0usize, 0usize));
    let mut count = 1usize;
    while let Some((u, r)) = q.pop_front() {
        for &(gu, gr) in &gens {
            let nu = g2t.mul[u][gu];
            let nr = (r + gr) % m;
            let id = nu * m + nr;
            if !seen[id] {
                seen[id] = true;
                count += 1;
                q.push_back((nu, nr));
            }
        }
    }
    count == g_ord
}

fn search_2t_zm_champions(
    g2t: &Group2T,
    m: usize,
    modulus: u8,
    samples: usize,
) -> Vec<SearchCandidateRow> {
    // Full non-involution pool across 2T: identity (u=0), all 6 order-4 units (u=1,2,3,5,6,7),
    // and representative order-3/6 units, excluding the unique central involution u=4 (-1).
    let u_pool = [0usize, 1, 2, 3, 5, 6, 7, 8, 9, 10, 12, 15, 16, 17, 19, 23];
    let mut valid_triples: Vec<[(usize, usize, u8); 3]> = Vec::new();
    for &u1 in &u_pool {
        for r1 in 0..m {
            if u1 == 0 && r1 == 0 {
                continue;
            }
            for &u2 in &u_pool {
                for r2 in 0..m {
                    if (u2 == 0 && r2 == 0) || (u1, r1) >= (u2, r2) {
                        continue;
                    }
                    let t = [(0, 0, 1u8), (u1, r1, 1u8), (u2, r2, 1u8)];
                    let mut set = BTreeSet::new();
                    let mut ok = true;
                    for i in 0..3 {
                        for j in 0..3 {
                            if i == j {
                                continue;
                            }
                            let du = g2t.mul[t[j].0][g2t.inv[t[i].0]];
                            let dr = (t[j].1 + m - t[i].1) % m;
                            if !set.insert((du, dr)) {
                                ok = false;
                            }
                        }
                    }
                    if ok {
                        valid_triples.push(t);
                    }
                }
            }
        }
    }

    let mut rng = DetRng::from_stream(0x5345_4152_4348_3254, (m as u64) * 100 + (modulus as u64));
    let mut pairs = Vec::with_capacity(samples);
    let mut seen_pairs = BTreeSet::new();
    for _ in 0..(samples * 80) {
        let mut a = valid_triples[rng.next_usize(valid_triples.len())];
        let mut b = valid_triples[rng.next_usize(valid_triples.len())];
        if modulus == 3 {
            a[1].2 = if rng.next_usize(2) == 0 { 1 } else { 2 };
            a[2].2 = if rng.next_usize(2) == 0 { 1 } else { 2 };
            b[1].2 = if rng.next_usize(2) == 0 { 1 } else { 2 };
            b[2].2 = if rng.next_usize(2) == 0 { 1 } else { 2 };
        }
        if is_2t_zm_girth_ge_6(g2t, m, &a, &b)
            && generates_full_2t_zm(g2t, m, &a, &b)
            && seen_pairs.insert((a, b))
        {
            pairs.push((a, b));
            if pairs.len() >= samples {
                break;
            }
        }
    }

    let n_data = 48 * m;
    let mut hits: Vec<SearchCandidateRow> = pairs
        .par_iter()
        .filter_map(|&(a, b)| {
            let (hx, hz) = build_2t_zm_matrices(g2t, m, modulus, &a, &b);
            let rkx = exact_rank_and_nullspace(&hx, false).0;
            let rkz = exact_rank_and_nullspace(&hz, false).0;
            let k = n_data - rkx - rkz;
            if k < 8 {
                return None;
            }
            let gx = hx.exact_tanner_girth();
            let gz = hz.exact_tanner_girth();
            if gx < 6 || gz < 6 {
                return None;
            }
            let (lx, lz) = build_symplectic_bases(&hx, &hz, k);
            let (dx_ub, _) = find_min_weight_logical_isd(&hz, &hx, &lz, 12, 17);
            let (dz_ub, _) = find_min_weight_logical_isd(&hx, &hz, &lx, 12, 19);
            let d_ub = dx_ub.min(dz_ub);
            if d_ub < 6 {
                return None;
            }
            Some(SearchCandidateRow {
                family: format!("lifted_2t_2bga_gf{modulus}"),
                group_label: format!("2T x Z_{m}"),
                modulus,
                n_data,
                n_atoms_dedicated: 2 * n_data,
                k_logical: k,
                w_x: 6,
                w_z: 6,
                girth_hx: gx,
                girth_hz: gz,
                d_isd_ub: d_ub,
                kd2_over_n: ((k * d_ub * d_ub) as f64) / (n_data as f64),
                a_terms: a,
                b_terms: b,
            })
        })
        .collect();

    // Rank primarily by distance d_isd_ub DESC, then girth DESC, then k*d^2 DESC!
    hits.sort_by(|x, y| {
        (y.d_isd_ub, y.girth_hx, y.k_logical * y.d_isd_ub * y.d_isd_ub, y.k_logical)
            .cmp(&(x.d_isd_ub, x.girth_hx, x.k_logical * x.d_isd_ub * x.d_isd_ub, x.k_logical))
            .then_with(|| x.a_terms.cmp(&y.a_terms))
            .then_with(|| x.b_terms.cmp(&y.b_terms))
    });

    // Refine top 16 hits with quick exact BnB (up to w=7) + deeper ISD so no low-distance false
    // positives survive into the champion shortlist!
    let mut refined = Vec::new();
    for mut cand in hits.into_iter().take(16) {
        let (hx, hz) = build_2t_zm_matrices(g2t, m, modulus, &cand.a_terms, &cand.b_terms);
        let (lx, lz) = build_symplectic_bases(&hx, &hz, cand.k_logical);
        let (dx_isd, _) = find_min_weight_logical_isd(&hz, &hx, &lz, 20, 71);
        let (dz_isd, _) = find_min_weight_logical_isd(&hx, &hz, &lx, 20, 73);
        let mut d_ub = cand.d_isd_ub.min(dx_isd).min(dz_isd);
        let red_lx = build_reduced_dual_basis(&lx, &hx, &hz, &lz, 12, 79);
        let red_lz = build_reduced_dual_basis(&lz, &hz, &hx, &lx, 12, 83);
        let bnb_x = exact_bnb_dual_constrained(&hz, &red_lz, d_ub.saturating_sub(1).min(7), 20_000);
        if let Some(ref wv) = bnb_x.found_witness {
            d_ub = d_ub.min(hamming_weight(wv));
        }
        let bnb_z = exact_bnb_dual_constrained(&hx, &red_lx, d_ub.saturating_sub(1).min(7), 20_000);
        if let Some(ref wv) = bnb_z.found_witness {
            d_ub = d_ub.min(hamming_weight(wv));
        }
        cand.d_isd_ub = d_ub;
        cand.kd2_over_n = ((cand.k_logical * d_ub * d_ub) as f64) / (cand.n_data as f64);
        refined.push(cand);
    }
    refined.sort_by(|x, y| {
        (y.d_isd_ub, y.girth_hx, y.k_logical * y.d_isd_ub * y.d_isd_ub, y.k_logical)
            .cmp(&(x.d_isd_ub, x.girth_hx, x.k_logical * x.d_isd_ub * x.d_isd_ub, x.k_logical))
            .then_with(|| x.a_terms.cmp(&y.a_terms))
            .then_with(|| x.b_terms.cmp(&y.b_terms))
    });
    refined
}

#[derive(Serialize)]
struct ParameterDisclosure {
    k_continuous: usize,
    k_discrete: usize,
    continuous_parameters: Vec<String>,
    discrete_parameters: Vec<String>,
}

#[derive(Serialize)]
struct PairedNegativeControls {
    osd2_ablation_2t_gf2_bp_osd2: ShootoutRow,
    osd2_ablation_2t_gf2_bp_only: ShootoutRow,
    osd2_ablation_bb12_bp_osd2: ShootoutRow,
    osd2_ablation_bb12_bp_only: ShootoutRow,
    weight8_girth4_mutant_cert: CodeDistanceCertReport,
    weight8_girth4_mutant_row: ShootoutRow,
    rushed_hot_shuttle_optimal: ShootoutRow,
    rushed_hot_shuttle_04x: ShootoutRow,
    rushed_phonon_heating_ratio: f64,
}

#[derive(Serialize)]
struct FullShootoutPayload {
    module: String,
    mode: String,
    shots_per_point: usize,
    parameter_disclosure: ParameterDisclosure,
    group_2t_verified: bool,
    group_2t_order: usize,
    group_2t_conjugacy_classes: usize,
    search_top_2t_candidates: Vec<SearchCandidateRow>,
    distance_certifications: Vec<CodeDistanceCertReport>,
    regime1_ideal_equal_error: Vec<ShootoutRow>,
    regime2_realistic_hardware: Vec<ShootoutRow>,
    regime3_stress_with_loss: Vec<ShootoutRow>,
    paired_negative_controls: PairedNegativeControls,
    payload_sha256: String,
}

fn main() {
    let args = RunArgs::parse();
    let is_smoke = args.is_smoke(false);
    let shots = if is_smoke { 120usize } else { 2_000usize };
    let search_samples = if is_smoke { 800usize } else { 1_600usize };
    let bnb_budget = if is_smoke { 250_000u64 } else { 4_000_000u64 };

    let (gl_nodes, gl_weights) = build_gl16();
    let g2t = build_group_2t();

    // 1. Systematic 2T x Z_m search across m in {3, 4, 5, 6, 7, 8} (< 1,000 dedicated atoms!) for GF(2) and GF(3)
    let mut top_candidates = Vec::new();
    let mut best_2t_gf2_m3: Option<SearchCandidateRow> = None;
    let mut best_2t_gf3_m3: Option<SearchCandidateRow> = None;
    let mut best_2t_gf2_overall: Option<SearchCandidateRow> = None;
    let mut best_2t_gf3_overall: Option<SearchCandidateRow> = None;

    for &m in &[3usize, 4, 5, 6, 7, 8] {
        for &modulus in &[2u8, 3] {
            let hits = search_2t_zm_champions(&g2t, m, modulus, search_samples);
            if let Some(first) = hits.first() {
                if modulus == 2 && m == 3 {
                    best_2t_gf2_m3 = Some(first.clone());
                }
                if modulus == 3 && m == 3 {
                    best_2t_gf3_m3 = Some(first.clone());
                }
                if modulus == 2 {
                    let take = match &best_2t_gf2_overall {
                        None => true,
                        Some(cur) => {
                            (first.d_isd_ub, first.k_logical, first.girth_hx)
                                > (cur.d_isd_ub, cur.k_logical, cur.girth_hx)
                        }
                    };
                    if take {
                        best_2t_gf2_overall = Some(first.clone());
                    }
                } else {
                    // For GF(3) overall champion, prefer strict non-Abelian girth >= 8 (breaking
                    // universal Abelian 6-cycles) with highest distance d_isd_ub, then k_logical.
                    for cand in &hits {
                        let c_g8 = cand.girth_hx >= 8 && cand.girth_hz >= 8;
                        let take = match &best_2t_gf3_overall {
                            None => true,
                            Some(cur) => {
                                let cur_g8 = cur.girth_hx >= 8 && cur.girth_hz >= 8;
                                (c_g8, cand.d_isd_ub, cand.k_logical, cand.girth_hx)
                                    > (cur_g8, cur.d_isd_ub, cur.k_logical, cur.girth_hx)
                            }
                        };
                        if take {
                            best_2t_gf3_overall = Some(cand.clone());
                        }
                    }
                }
                for h in hits.iter().take(2) {
                    top_candidates.push(h.clone());
                }
            }
        }
    }

    let c_gf2_m3 = best_2t_gf2_m3.expect("must find 2T x Z_3 GF(2) candidate");
    let c_gf3_m3 = best_2t_gf3_m3.expect("must find 2T x Z_3 GF(3) candidate");
    let c_gf2_best = best_2t_gf2_overall.expect("must find 2T x Z_m GF(2) champion");
    let c_gf3_best = best_2t_gf3_overall.expect("must find 2T x Z_m GF(3) champion");

    // 2. Build all core code bundles (< 1,000 dedicated atoms)
    let bb12_r12 = build_ibm_bb12_bundle(12);
    let direct_d4_v9 = build_direct_4d_d4_v9_bundle();
    let lifted_2t_m3_gf2 = build_2t_zm_bundle(
        format!("lifted_2t_z3_n144_k{}_gf2_r12", c_gf2_m3.k_logical),
        &g2t,
        3,
        2,
        &c_gf2_m3.a_terms,
        &c_gf2_m3.b_terms,
        12,
    );
    let lifted_2t_m3_gf3 = build_2t_zm_bundle(
        format!("lifted_2t_z3_n144_k{}_gf3_r12", c_gf3_m3.k_logical),
        &g2t,
        3,
        3,
        &c_gf3_m3.a_terms,
        &c_gf3_m3.b_terms,
        12,
    );
    let best_m_gf2 = c_gf2_best.n_data / 48;
    let lifted_2t_best_gf2 = build_2t_zm_bundle(
        format!(
            "lifted_2t_z{best_m_gf2}_n{}_k{}_gf2_r12",
            c_gf2_best.n_data, c_gf2_best.k_logical
        ),
        &g2t,
        best_m_gf2,
        2,
        &c_gf2_best.a_terms,
        &c_gf2_best.b_terms,
        12,
    );
    let best_m_gf3 = c_gf3_best.n_data / 48;
    let lifted_2t_best_gf3 = build_2t_zm_bundle(
        format!(
            "lifted_2t_z{best_m_gf3}_n{}_k{}_gf3_r12",
            c_gf3_best.n_data, c_gf3_best.k_logical
        ),
        &g2t,
        best_m_gf3,
        3,
        &c_gf3_best.a_terms,
        &c_gf3_best.b_terms,
        12,
    );

    // Family 2: 4D Single-Shot Weight-6, Girth->=4 (2 D_2 + 2 D_2)-Twisted Cubical Toric Codes (< 1,000 atoms)
    // Lattice M = [[2,2,0,0],[2,-2,0,0],[0,0,2,2],[0,0,2,-2]] is the reducible (2 D_2 + 2 D_2)
    // index-2 sublattice of 2 D_4: V=64, n_data=384, n_atoms_shared=640, n_atoms_dedicated=896 (< 1,000),
    // w_X=w_Z=6, g(H_X)=g(H_Z)=6, g(M_X)=g(M_Z)=4.
    let d2x2_twisted_64_mat = [[2, 2, 0, 0], [2, -2, 0, 0], [0, 0, 2, 2], [0, 0, 2, -2]];
    let ss_4d_w6_gf2 = build_twisted_4d_bundle(
        "singleshot_4d_d2x2twist_v64_n384_k6_gf2".to_string(),
        d2x2_twisted_64_mat,
        2,
    );
    let ss_4d_w6_gf3 = build_twisted_4d_bundle(
        "singleshot_4d_d2x2twist_v64_n384_k6_gf3".to_string(),
        d2x2_twisted_64_mat,
        3,
    );

    let mut active_codes: Vec<&CodeBundle> = vec![
        &bb12_r12,
        &direct_d4_v9,
        &lifted_2t_m3_gf2,
        &lifted_2t_m3_gf3,
    ];
    if lifted_2t_best_gf2.id != lifted_2t_m3_gf2.id {
        active_codes.push(&lifted_2t_best_gf2);
    }
    if lifted_2t_best_gf3.id != lifted_2t_m3_gf3.id {
        active_codes.push(&lifted_2t_best_gf3);
    }
    active_codes.push(&ss_4d_w6_gf2);
    active_codes.push(&ss_4d_w6_gf3);

    // 3. Exact distance certification for every active code!
    let mut distance_certifications = Vec::with_capacity(active_codes.len());
    for (idx, code) in active_codes.iter().enumerate() {
        let cert = certify_code_distances(code, 12, bnb_budget, 1000 + (idx as u64) * 100);
        eprintln!(
            "CERT {:38} [[{:3},{:2},[{},{}]]]_{} w=({},{}) gH=({},{}) gM=({:?},{:?}) dX=[{},{}] dZ=[{},{}] exact={} rms=({:.1},{:.1})um",
            cert.code_id,
            cert.n_data,
            cert.k_logical,
            cert.d_min_lb,
            cert.d_min_ub,
            cert.modulus,
            cert.w_x,
            cert.w_z,
            cert.girth_hx,
            cert.girth_hz,
            cert.girth_mx,
            cert.girth_mz,
            cert.d_x.bnb_lb,
            cert.d_x.certified_ub,
            cert.d_z.bnb_lb,
            cert.d_z.certified_ub,
            cert.d_min_exact,
            cert.rms_shuttle_x_um,
            cert.rms_shuttle_z_um
        );
        distance_certifications.push(cert);
    }

    // 4. Physical Rb-87 Hardware Operating Points (100% matched to Preprint 0052/0053)
    let op_regime1 = HardwareOperatingPoint {
        regime_id: "regime1_ideal_equal_error",
        p2q_qubit: 1.5e-3,
        p_meas_qubit: 3.0e-3,
        qutrit_gate_multiplier: 1.0,
        qutrit_meas_multiplier: 1.0,
        qutrit_readout_time_multiplier: 1.0,
        p_leak_qutrit: 0.0,
        p_loss_per_round: 0.0,
        trap_freq_hz: NOMINAL_TRAP_FREQ_HZ,
        t2_s: NOMINAL_T2_S,
    };
    let op_regime2 = HardwareOperatingPoint {
        regime_id: "regime2_realistic_hardware",
        p2q_qubit: 1.5e-3,
        p_meas_qubit: 3.0e-3,
        qutrit_gate_multiplier: 1.5,
        qutrit_meas_multiplier: 1.5,
        qutrit_readout_time_multiplier: 1.5,
        p_leak_qutrit: 7.5e-4,
        p_loss_per_round: 0.0,
        trap_freq_hz: NOMINAL_TRAP_FREQ_HZ,
        t2_s: NOMINAL_T2_S,
    };
    let op_regime3 = HardwareOperatingPoint {
        regime_id: "regime3_stress_with_loss",
        p2q_qubit: 4.0e-3,
        p_meas_qubit: 8.0e-3,
        qutrit_gate_multiplier: 1.5,
        qutrit_meas_multiplier: 1.5,
        qutrit_readout_time_multiplier: 1.5,
        p_leak_qutrit: 2.0e-3,
        p_loss_per_round: 1.0e-3,
        trap_freq_hz: NOMINAL_TRAP_FREQ_HZ,
        t2_s: NOMINAL_T2_S,
    };

    let run_regime = |op: &HardwareOperatingPoint, base_seed: u64| -> Vec<ShootoutRow> {
        let mut rows = Vec::with_capacity(active_codes.len());
        for (i, code) in active_codes.iter().enumerate() {
            let row = run_joint_css_benchmark(
                &gl_nodes,
                &gl_weights,
                code,
                op,
                shots,
                base_seed + (i as u64) * 10,
                2,
                1.0,
            );
            eprintln!(
                "MC [{}] {:38} fail={:4}/{} (HX={:4}, HZ={:4}) clk={:6.1}Hz p1={:.2e} cyc/at(ded)={:.2e} tau/at(ded)={:.2e}s",
                op.regime_id,
                row.code_id,
                row.joint_failures,
                row.shots,
                row.hx_failures,
                row.hz_failures,
                row.shuttle.logical_clock_hz,
                if row.is_zero_failure_bound { row.joint_p1_one_sided_95_upper } else { row.joint_p1_per_cycle },
                row.cycles_per_atom_dedicated,
                row.lifetime_per_atom_dedicated_s
            );
            rows.push(row);
        }
        rows
    };

    let regime1_ideal_equal_error = run_regime(&op_regime1, 10_000);
    let regime2_realistic_hardware = run_regime(&op_regime2, 20_000);
    let regime3_stress_with_loss = run_regime(&op_regime3, 30_000);

    // 5. Paired Negative Controls (identical SplitMix64 streams!)
    let ctrl_shots = if is_smoke { 120usize } else { 1_000usize };
    let champion_2t_gf2 = &lifted_2t_best_gf2;

    let osd2_ablation_2t_gf2_bp_osd2 = run_joint_css_benchmark(
        &gl_nodes,
        &gl_weights,
        champion_2t_gf2,
        &op_regime3,
        ctrl_shots,
        50_001,
        2,
        1.0,
    );
    let osd2_ablation_2t_gf2_bp_only = run_joint_css_benchmark(
        &gl_nodes,
        &gl_weights,
        champion_2t_gf2,
        &op_regime3,
        ctrl_shots,
        50_001,
        -1,
        1.0,
    );
    let osd2_ablation_bb12_bp_osd2 = run_joint_css_benchmark(
        &gl_nodes,
        &gl_weights,
        &bb12_r12,
        &op_regime3,
        ctrl_shots,
        50_002,
        2,
        1.0,
    );
    let osd2_ablation_bb12_bp_only = run_joint_css_benchmark(
        &gl_nodes,
        &gl_weights,
        &bb12_r12,
        &op_regime3,
        ctrl_shots,
        50_002,
        -1,
        1.0,
    );

    let mutant_w8_g4 = build_weight8_girth4_2t_mutant(
        &g2t,
        best_m_gf2,
        2,
        &c_gf2_best.a_terms,
        &c_gf2_best.b_terms,
        12,
    );
    let weight8_girth4_mutant_cert = certify_code_distances(&mutant_w8_g4, 8, 120_000, 50_003);
    let weight8_girth4_mutant_row = run_joint_css_benchmark(
        &gl_nodes,
        &gl_weights,
        &mutant_w8_g4,
        &op_regime3,
        ctrl_shots,
        50_001,
        2,
        1.0,
    );

    let rushed_hot_shuttle_optimal = run_joint_css_benchmark(
        &gl_nodes,
        &gl_weights,
        champion_2t_gf2,
        &op_regime2,
        ctrl_shots,
        50_004,
        2,
        1.0,
    );
    let rushed_hot_shuttle_04x = run_joint_css_benchmark(
        &gl_nodes,
        &gl_weights,
        champion_2t_gf2,
        &op_regime2,
        ctrl_shots,
        50_004,
        2,
        0.4,
    );
    let rushed_phonon_heating_ratio = rushed_hot_shuttle_04x.shuttle.heating_phonons_total_per_round
        / rushed_hot_shuttle_optimal
            .shuttle
            .heating_phonons_total_per_round
            .max(1e-12);

    let continuous_parameters = vec![
        format!("M_RB87_KG={:.9e}", M_RB87_KG),
        format!("LATTICE_PITCH_M={:.1e}", LATTICE_PITCH_M),
        format!("TRAP_DEPTH_KELVIN={:.1e}", TRAP_DEPTH_KELVIN),
        format!("NOMINAL_TRAP_FREQ_HZ={:.0}", NOMINAL_TRAP_FREQ_HZ),
        format!("NOMINAL_T2_S={:.1}", NOMINAL_T2_S),
        format!("RYDBERG_GATE_DURATION_S={:.1e}", RYDBERG_GATE_DURATION_S),
        format!("MID_CIRCUIT_READOUT_S={:.1e}", MID_CIRCUIT_READOUT_S),
        format!("RESERVOIR_RELOAD_OVERHEAD_S={:.1e}", RESERVOIR_RELOAD_OVERHEAD_S),
        format!("INITIAL_THERMAL_PHONONS={:.2}", INITIAL_THERMAL_PHONONS),
        format!("RECOIL_DEPHASING_PER_PHONON={:.1e}", RECOIL_DEPHASING_PER_PHONON),
        format!(
            "p2q_qubit in {{{:.1e}, {:.1e}}}",
            op_regime1.p2q_qubit, op_regime3.p2q_qubit
        ),
        format!(
            "p_meas_qubit in {{{:.1e}, {:.1e}}}",
            op_regime1.p_meas_qubit, op_regime3.p_meas_qubit
        ),
        format!(
            "qutrit_multiplier={:.1}, p_leak_qutrit in {{{:.1e}, {:.1e}, {:.1e}}}, p_loss in {{{:.1e}, {:.1e}}}",
            op_regime2.qutrit_gate_multiplier,
            op_regime1.p_leak_qutrit,
            op_regime2.p_leak_qutrit,
            op_regime3.p_leak_qutrit,
            op_regime1.p_loss_per_round,
            op_regime3.p_loss_per_round
        ),
    ];
    let discrete_parameters = vec![
        "group_2t_order=24 (Hurwitz binary tetrahedral SL(2,3))".into(),
        "cyclic_lift_m in {3, 4, 5, 6, 7, 8}".into(),
        "field_modulus q in {2, 3}".into(),
        "check_weight_2bga=(6, 6), check_weight_4d_d2x2twist=(6, 6), check_weight_direct_d4=(8, 4)".into(),
        "bb12_and_2bga_rounds R=12, 4d_singleshot R=1 (T=4 sustained cycles)".into(),
        "sliding_window_W=6, commit=3".into(),
        "damped_sum_product_bp (damping=0.65 for GF(2) and GF(3), iters in {16, 20, 24}), osd_order=2 (lambda=16 GF(2), lambda=8 GF(3))".into(),
        format!(
            "shots_per_point={shots}, control_shots={ctrl_shots}, bnb_budget_per_task={bnb_budget}"
        ),
    ];
    let parameter_disclosure = ParameterDisclosure {
        k_continuous: continuous_parameters.len(),
        k_discrete: discrete_parameters.len(),
        continuous_parameters,
        discrete_parameters,
    };

    let mut payload = FullShootoutPayload {
        module: "d4-lifted-qldpc-bb12-shootout".to_string(),
        mode: if is_smoke { "smoke".into() } else { "full".into() },
        shots_per_point: shots,
        parameter_disclosure,
        group_2t_verified: true,
        group_2t_order: 24,
        group_2t_conjugacy_classes: 7,
        search_top_2t_candidates: top_candidates,
        distance_certifications,
        regime1_ideal_equal_error,
        regime2_realistic_hardware,
        regime3_stress_with_loss,
        paired_negative_controls: PairedNegativeControls {
            osd2_ablation_2t_gf2_bp_osd2,
            osd2_ablation_2t_gf2_bp_only,
            osd2_ablation_bb12_bp_osd2,
            osd2_ablation_bb12_bp_only,
            weight8_girth4_mutant_cert,
            weight8_girth4_mutant_row,
            rushed_hot_shuttle_optimal,
            rushed_hot_shuttle_04x,
            rushed_phonon_heating_ratio,
        },
        payload_sha256: String::new(),
    };

    let raw_json = to_pretty_json_deterministic(&payload).expect("serialize payload");
    let digest = format!("{:x}", Sha256::digest(raw_json.as_bytes()));
    payload.payload_sha256 = digest;
    let final_json = to_pretty_json_deterministic(&payload).expect("serialize final payload");

    if let Some(out_path) = args.out {
        let mut f = File::create(out_path).expect("create out file");
        f.write_all(final_json.as_bytes()).expect("write out file");
    } else {
        print!("{final_json}");
    }
}
