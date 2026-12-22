#![forbid(unsafe_code)]
#![deny(warnings)]

//! Exact Qutrit Minimum Distance of 2T x Z_8 F_3, Hardware-Aware Dual-AOD Neutral-Atom qLDPC
//! Shootout vs IBM [[288, 12, 18]]_2, and Quantitative RS1 Z_3^B Bulk-Split 5D SU(5)
//! Phenomenology Audit (EWPT S/T/delta g_{b_L}, Kaon FCNC eps_K, LHC KK-Gluon, 5D NDA, and LZP).
//!
//! Strictly deterministic: explicit SplitMix64 per-shot streams (independent of rayon scheduling),
//! BTreeMap ordering throughout, zero wall-clock seeds, zero volatile stdout digits, fail-closed
//! Dual-AOD zero-crossing / zero-bystander / zero-collision verification, dual-method analytic vs
//! Gauss-Legendre numerical cross-checks, and explicit (k_continuous, k_discrete) disclosure.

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
// 0. CLI & PHYSICAL CONSTANTS
// =================================================================================================

#[derive(Parser, Debug)]
struct CliArgs {
    /// Execution mode (--mode full or --mode smoke)
    #[arg(long, default_value = "full")]
    mode: String,
    /// Optional output path for deterministic JSON artifact
    #[arg(long, alias = "out")]
    output: Option<String>,
}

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

// PDG 2024 EWPT & 5D Warped SU(5) Geometry Constants
const M_PL_FULL_GEV: f64 = 1.220_890e19;
const PERTURBATIVE_CURVATURE_FRAC: f64 = 0.231;
const UNIFICATION_DEPTH_L5: usize = 34;
const M_Z_GEV: f64 = 91.188;
const V_EW_GEV: f64 = 246.22;
const SIN2_TW_Z: f64 = 0.231_29;
const COS2_TW_Z: f64 = 1.0 - SIN2_TW_Z;
const ALPHA_S_AT_3_5_TEV: f64 = 0.0802; // 2-loop SM running of alpha_s(M_Z=0.1180) to 3.5 TeV
const ALPHA_UNIF_INV: f64 = 35.424; // 5D SU(5) unified inverse coupling at M_GUT
const LAMBDA_UV_OVER_K: f64 = 2.656; // M_5 / k for k / M_Pl_red = 0.231

// PDG 2024 EWPT (U = 0 fit: S = -0.01 +- 0.07, T = +0.04 +- 0.06, rho = +0.92; 95% CL Delta chi^2 <= 5.9915)
const PDG_S_OBS: f64 = -0.01;
const PDG_S_SIGMA: f64 = 0.07;
const PDG_T_OBS: f64 = 0.04;
const PDG_T_SIGMA: f64 = 0.06;
const PDG_ST_RHO: f64 = 0.92;
const CHI2_95_2DOF: f64 = 5.991_464_547_107_979;
const LEP_DELTA_GBL_95_BOUND: f64 = 2.5e-3; // |delta g_{b_L} / g_{b_L}| <= 0.25% at 95% CL

// UTfit / Bona et al. high-scale 95% CL bound on |Im C_4^K(M_KK)| (Lambda_{C_4} = 1.6e5 TeV)
const UTFIT_IM_C4K_BOUND_TEV_INV2: f64 = 1.0 / (1.6e5 * 1.6e5); // 3.90625e-11 TeV^-2
const M_D_AT_3_5_TEV_GEV: f64 = 2.20e-3;
const M_S_AT_3_5_TEV_GEV: f64 = 4.50e-2;
// LHC Run-2/Run-3 conservative resonance bounds (ATLAS/CMS ttbar KK-gluon & dilepton/diphoton KK-graviton)
const LHC_KK_GLUON_FLOOR_TEV: f64 = 5.5;
const LHC_KK_GRAVITON_FLOOR_TEV: f64 = 4.8;
const KK_GLUON_ROOT_PP: f64 = 2.454; // first (+,+) gauge KK root at k pi r_c ~ 32.7
const KK_XY_ROOT_MP: f64 = 2.404_825_557_695_773; // J_0(x) = 0 first root
const KK_GRAVITON_ROOT: f64 = 3.831_705_970_207_512; // J_1(x) = 0 first positive root

// =================================================================================================
// 1. DETERMINISTIC SPLITMIX64 & GAUSS-LEGENDRE QUADRATURE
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
        let b = bound as u64;
        let limit = u64::MAX - (u64::MAX.wrapping_add(1) % b);
        loop {
            let r = self.next_u64();
            if r <= limit {
                return (r % b) as usize;
            }
        }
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

fn clopper_pearson_one_sided_95_upper(failures: usize, trials: usize) -> f64 {
    assert!(trials > 0 && failures <= trials);
    if failures == 0 {
        return 1.0 - 0.05_f64.powf(1.0 / (trials as f64));
    }
    if failures >= trials {
        return 1.0;
    }
    let mut log_fact = vec![0.0f64; trials + 1];
    for i in 1..=trials {
        log_fact[i] = log_fact[i - 1] + (i as f64).ln();
    }
    let binom_cdf = |p: f64, k_max: usize| -> f64 {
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
    let mut lo = (failures as f64) / (trials as f64);
    let mut hi = 1.0 - 1e-15;
    for _ in 0..54 {
        let mid = 0.5 * (lo + hi);
        if binom_cdf(mid, failures) > 0.05 {
            lo = mid;
        } else {
            hi = mid;
        }
    }
    hi
}

// =================================================================================================
// 2. SPARSE MODULAR MATRICES OVER GF(2) AND GF(3) + LINEAR ALGEBRA
// =================================================================================================

#[derive(Clone, Debug)]
struct SparseModMatrix {
    rows: usize,
    cols: usize,
    modulus: u8,
    row_entries: Vec<Vec<(usize, u8)>>,
    col_entries: Vec<Vec<(usize, u8)>>,
    row_offsets: Vec<usize>,
    edge_col: Vec<usize>,
    edge_coeff: Vec<u8>,
    col_edges: Vec<Vec<usize>>,
}

impl SparseModMatrix {
    fn from_triples(rows: usize, cols: usize, modulus: u8, triples: &[(usize, usize, i32)]) -> Self {
        assert!(modulus == 2 || modulus == 3);
        let m_i32 = modulus as i32;
        let mut accum: Vec<BTreeMap<usize, i32>> = vec![BTreeMap::new(); rows];
        for &(r, c, v) in triples {
            assert!(r < rows && c < cols);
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

    fn max_row_weight(&self) -> usize {
        self.row_entries.iter().map(|r| r.len()).max().unwrap_or(0)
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
                            best = best.min(du + (dist[v] as usize) + 1);
                        }
                    }
                } else {
                    let c = u - self.rows;
                    for &(r, _) in &self.col_entries[c] {
                        if r == parent[u] {
                            continue;
                        }
                        if dist[r] == -1 {
                            dist[r] = (du + 1) as i32;
                            parent[r] = u;
                            queue.push_back(r);
                        } else {
                            best = best.min(du + (dist[r] as usize) + 1);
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
    assert_eq!(logicals.len(), expected_k);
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
        let inv_p = if modulus == 2 || aug[col][col] == 1 { 1 } else { 2 };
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
            assert_eq!(dot_mod(&paired_x[i], &raw_z[j], modulus), if i == j { 1 } else { 0 });
        }
    }
    (paired_x, raw_z)
}

fn reduce_weight_by_stabilizers(vec_in: &[u8], h_stab: &SparseModMatrix, max_passes: usize) -> Vec<u8> {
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
// 3. DAMPED SUM-PRODUCT BP-OSD-2 DECODERS OVER GF(2) AND GF(3)
// =================================================================================================

#[derive(Clone, Debug)]
struct BpOsdResult {
    correction: Vec<u8>,
}

fn decode_bp_osd_gf2(
    h: &SparseModMatrix,
    syndrome: &[u8],
    prior_prob: &[f64],
    osd_order: i8,
    max_bp_iters: usize,
    damping: f64,
    osd_lambda: usize,
) -> BpOsdResult {
    let m = h.rows;
    let n = h.cols;
    if syndrome.iter().all(|&s| s == 0) {
        return BpOsdResult {
            correction: vec![0u8; n],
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
    let max_deg = h.max_row_weight().max(1);
    let mut t_buf = vec![0.0f64; max_deg];
    let mut f_buf = vec![0.0f64; max_deg + 1];
    let mut b_buf = vec![0.0f64; max_deg + 1];
    let mut hard = vec![0u8; n];

    for _ in 0..max_bp_iters {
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
            return BpOsdResult { correction: hard };
        }
    }
    if osd_order < 0 {
        return BpOsdResult { correction: hard };
    }

    let mut perm: Vec<usize> = (0..n).collect();
    perm.sort_by(|&a, &b| post_llr[a].total_cmp(&post_llr[b]).then_with(|| a.cmp(&b)));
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
        rhs_bits[i] = if (packed[i][rhs_w] & rhs_mask) != 0 { 1 } else { 0 };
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
    BpOsdResult { correction: sol }
}

fn decode_bp_osd_gf3(
    h: &SparseModMatrix,
    syndrome: &[u8],
    prior_prob: &[f64],
    osd_order: i8,
    max_bp_iters: usize,
    damping: f64,
    osd_lambda: usize,
) -> BpOsdResult {
    let m = h.rows;
    let n = h.cols;
    if syndrome.iter().all(|&s| s == 0) {
        return BpOsdResult {
            correction: vec![0u8; n],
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
    let max_deg = h.max_row_weight().max(1);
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
        for r in 0..m {
            let start = h.row_offsets[r];
            let end = h.row_offsets[r + 1];
            let deg = end - start;
            let s = syndrome[r] as usize;
            for k in 0..deg {
                let e = start + k;
                if h.edge_coeff[e] == 1 {
                    a0[k] = q_msg[3 * e];
                    a1[k] = q_msg[3 * e + 1];
                    a2[k] = q_msg[3 * e + 2];
                } else {
                    a0[k] = q_msg[3 * e];
                    a1[k] = q_msg[3 * e + 2];
                    a2[k] = q_msg[3 * e + 1];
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
            return BpOsdResult { correction: hard };
        }
    }
    if osd_order < 0 {
        return BpOsdResult { correction: hard };
    }

    let mut perm: Vec<usize> = (0..n).collect();
    perm.sort_by(|&a, &b| post0[a].total_cmp(&post0[b]).then_with(|| a.cmp(&b)));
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
    BpOsdResult { correction: sol }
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
        decode_bp_osd_gf3(h, syndrome, prior_prob, osd_order, max_bp_iters, 0.65, 4)
    }
}

// =================================================================================================
// 4. EXACT CODE CONSTRUCTORS (IBM BB144, IBM BB288, 2T x Z_8 GF(2)/GF(3), 4D TWISTED SINGLE-SHOT)
// =================================================================================================

#[derive(Clone, Debug)]
struct Group2T {
    mul: [[usize; 24]; 24],
    inv: [usize; 24],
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
    let mut inv = [0usize; 24];
    for a in 0..24 {
        inv[a] = (0..24).find(|&b| mul[a][b] == 0).unwrap();
    }
    Group2T { mul, inv }
}

#[derive(Clone, Debug)]
struct CodeInstance {
    id: String,
    modulus: u8,
    n_data: usize,
    m_x: usize,
    m_z: usize,
    n_atoms_dedicated: usize,
    k_logical: usize,
    k_qubit_equiv: f64,
    w_x: usize,
    w_z: usize,
    girth_hx: usize,
    girth_hz: usize,
    single_shot: bool,
    rounds_per_cycle: usize,
    h_x: SparseModMatrix,
    h_z: SparseModMatrix,
    m_x_mat: Option<SparseModMatrix>,
    m_z_mat: Option<SparseModMatrix>,
    logical_x: Vec<Vec<u8>>,
    logical_z: Vec<Vec<u8>>,
    layers_x: Vec<Vec<(usize, usize)>>,
    layers_z: Vec<Vec<(usize, usize)>>,
    aod_layout_name: String,
    aod_data_pos: Vec<(i32, i32)>,
    aod_anc_x_pos: Vec<(i32, i32)>,
    aod_anc_z_pos: Vec<(i32, i32)>,
}

fn patience_sort_strict_increasing_chains(perm: &[usize]) -> (usize, Vec<Vec<usize>>) {
    let mut piles: Vec<Vec<usize>> = Vec::new();
    let mut pile_tops: Vec<usize> = Vec::new();
    for (i, &val) in perm.iter().enumerate() {
        let mut best_p: Option<usize> = None;
        let mut best_top = 0usize;
        for (p_idx, &top) in pile_tops.iter().enumerate() {
            if top < val && (best_p.is_none() || top > best_top) {
                best_p = Some(p_idx);
                best_top = top;
            }
        }
        if let Some(p_idx) = best_p {
            piles[p_idx].push(i);
            pile_tops[p_idx] = val;
        } else {
            piles.push(vec![i]);
            pile_tops.push(val);
        }
    }
    (piles.len(), piles)
}

/// Hardware-aware 2T row-order optimizer minimizing Dual-AOD slot count first, then Single-AOD
/// total batch count, then quadratic shuttle distance across all non-identity 2T generators.
fn optimize_2t_row_ordering_dual_aod(perms: &[(Vec<usize>, usize)]) -> Vec<usize> {
    // Each entry in `perms` is (2T permutation of 0..24, x-axis Z_8 LDS multiplier in {1, 2}).
    let score = |order: &[usize]| -> (usize, usize, i64) {
        let mut inv_ord = [0usize; 24];
        for (pos, &u) in order.iter().enumerate() {
            inv_ord[u] = pos;
        }
        let mut dual_slots = 0usize;
        let mut single_batches = 0usize;
        let mut total_dist2 = 0i64;
        for (perm, x_mult) in perms {
            let mut mapped = [0usize; 24];
            for pos in 0..24 {
                let u = order[pos];
                let dst = inv_ord[perm[u]];
                mapped[pos] = dst;
                let d = (dst as i64) - (pos as i64);
                total_dist2 += d * d;
            }
            let lds = patience_sort_strict_increasing_chains(&mapped).0;
            let b_layer = lds * (*x_mult);
            single_batches += b_layer;
            dual_slots += b_layer.div_ceil(2);
        }
        (dual_slots, single_batches, total_dist2)
    };

    let results: Vec<((usize, usize, i64), Vec<usize>)> = (0..48usize)
        .into_par_iter()
        .map(|start| {
            let mut rng = DetRng::from_stream(0x4455_414c_414f_4432, start as u64);
            let mut ord: Vec<usize> = (0..24).collect();
            if start > 0 {
                for i in (1..24).rev() {
                    let j = rng.next_usize(i + 1);
                    ord.swap(i, j);
                }
            }
            let mut cur = score(&ord);
            for _pass in 0..16 {
                let mut improved = false;
                for i in 0..24 {
                    for j in (i + 1)..24 {
                        ord.swap(i, j);
                        let sc = score(&ord);
                        if sc < cur {
                            cur = sc;
                            improved = true;
                        } else {
                            ord.swap(i, j);
                        }
                    }
                }
                for i in 0..24 {
                    let elem = ord.remove(i);
                    let mut best_pos = i;
                    for j in 0..=23 {
                        if j == i {
                            continue;
                        }
                        ord.insert(j, elem);
                        let sc = score(&ord);
                        if sc < cur {
                            cur = sc;
                            best_pos = j;
                            improved = true;
                        }
                        ord.remove(j);
                    }
                    ord.insert(best_pos, elem);
                }
                if !improved {
                    break;
                }
            }
            (cur, ord)
        })
        .collect();
    results
        .into_iter()
        .min_by(|a, b| a.0.cmp(&b.0).then_with(|| a.1.cmp(&b.1)))
        .unwrap()
        .1
}

fn decompose_into_matching_layers(h: &SparseModMatrix) -> Vec<Vec<(usize, usize)>> {
    let n_colors = h.max_row_weight().max(h.max_col_weight());
    let mut anc_color: Vec<Vec<Option<usize>>> = vec![vec![None; n_colors]; h.rows];
    let mut dat_color: Vec<Vec<Option<usize>>> = vec![vec![None; n_colors]; h.cols];

    for r in 0..h.rows {
        for &(c, _) in &h.row_entries[r] {
            if let Some(col) = (0..n_colors).find(|&k| anc_color[r][k].is_none() && dat_color[c][k].is_none()) {
                anc_color[r][col] = Some(c);
                dat_color[c][col] = Some(r);
                continue;
            }
            let ca = (0..n_colors).find(|&k| anc_color[r][k].is_none()).expect("free color at anc");
            let cb = (0..n_colors).find(|&k| dat_color[c][k].is_none()).expect("free color at dat");
            let mut path_edges: Vec<(usize, usize, usize)> = Vec::new();
            let mut cur_dat = c;
            let cur_col = ca;
            loop {
                if let Some(nxt_anc) = dat_color[cur_dat][cur_col] {
                    path_edges.push((nxt_anc, cur_dat, cur_col));
                    let other_col = if cur_col == ca { cb } else { ca };
                    if let Some(nxt_dat) = anc_color[nxt_anc][other_col] {
                        path_edges.push((nxt_anc, nxt_dat, other_col));
                        cur_dat = nxt_dat;
                    } else {
                        break;
                    }
                } else {
                    break;
                }
            }
            for &(u, v, col) in &path_edges {
                anc_color[u][col] = None;
                dat_color[v][col] = None;
            }
            for &(u, v, col) in &path_edges {
                let nc = if col == ca { cb } else { ca };
                anc_color[u][nc] = Some(v);
                dat_color[v][nc] = Some(u);
            }
            anc_color[r][ca] = Some(c);
            dat_color[c][ca] = Some(r);
        }
    }

    let mut layers = vec![Vec::new(); n_colors];
    for r in 0..h.rows {
        for k in 0..n_colors {
            if let Some(c) = anc_color[r][k] {
                layers[k].push((r, c));
            }
        }
    }
    layers.retain(|l| !l.is_empty());
    layers
}

/// Exact IBM Bivariate-Bicycle constructor over Z_ell x Z_m (handles both [[144, 12, 12]]_2 and [[288, 12, 18]]_2).
fn build_ibm_bb_instance(
    id: &str,
    ell: usize,
    m: usize,
    a_shifts: [(usize, usize); 3],
    b_shifts: [(usize, usize); 3],
    expected_k: usize,
    rounds_per_cycle: usize,
    layout_name: &str,
) -> CodeInstance {
    let half = ell * m;
    let n_data = 2 * half;
    let idx = |a: usize, b: usize| -> usize { (a % ell) * m + (b % m) };
    let mut hx = Vec::with_capacity(6 * half);
    let mut hz = Vec::with_capacity(6 * half);
    let mut layers_x: Vec<Vec<(usize, usize)>> = vec![Vec::with_capacity(half); 6];
    let mut layers_z: Vec<Vec<(usize, usize)>> = vec![Vec::with_capacity(half); 6];
    let mut aod_data_pos = vec![(0i32, 0i32); n_data];
    let mut aod_anc_x_pos = vec![(0i32, 0i32); half];
    let mut aod_anc_z_pos = vec![(0i32, 0i32); half];

    for a in 0..ell {
        for b in 0..m {
            let row = idx(a, b);
            for (li, &(da, db)) in a_shifts.iter().enumerate() {
                let d = idx(a + da, b + db);
                hx.push((row, d, 1));
                layers_x[li].push((row, d));
                let dz = half + idx(a + ell - da, b + m - db);
                hz.push((row, dz, 1));
                layers_z[3 + li].push((row, dz));
            }
            for (li, &(da, db)) in b_shifts.iter().enumerate() {
                let d = half + idx(a + da, b + db);
                hx.push((row, d, 1));
                layers_x[3 + li].push((row, d));
                let dz = idx(a + ell - da, b + m - db);
                hz.push((row, dz, 1));
                layers_z[li].push((row, dz));
            }
            let nx = (a * 2) as i32;
            let ny = (b * 2) as i32;
            aod_data_pos[row] = (nx, ny);
            aod_data_pos[half + row] = (nx + 1, ny);
            aod_anc_z_pos[row] = (nx, ny + 1);
            aod_anc_x_pos[row] = (nx + 1, ny + 1);
        }
    }

    let h_x = SparseModMatrix::from_triples(half, n_data, 2, &hx);
    let h_z = SparseModMatrix::from_triples(half, n_data, 2, &hz);
    assert_eq!(count_matmul_transpose_defects(&h_x, &h_z), 0);
    let rk_x = exact_rank_and_nullspace(&h_x, false).0;
    let rk_z = exact_rank_and_nullspace(&h_z, false).0;
    let k = n_data - rk_x - rk_z;
    assert_eq!(k, expected_k);
    let (logical_x, logical_z) = build_symplectic_bases(&h_x, &h_z, k);

    CodeInstance {
        id: id.into(),
        modulus: 2,
        n_data,
        m_x: half,
        m_z: half,
        n_atoms_dedicated: 2 * n_data,
        k_logical: k,
        k_qubit_equiv: k as f64,
        w_x: h_x.max_row_weight(),
        w_z: h_z.max_row_weight(),
        girth_hx: h_x.exact_tanner_girth(),
        girth_hz: h_z.exact_tanner_girth(),
        single_shot: false,
        rounds_per_cycle,
        h_x,
        h_z,
        m_x_mat: None,
        m_z_mat: None,
        logical_x,
        logical_z,
        layers_x,
        layers_z,
        aod_layout_name: layout_name.into(),
        aod_data_pos,
        aod_anc_x_pos,
        aod_anc_z_pos,
    }
}

fn build_ibm_bb144_instance() -> CodeInstance {
    build_ibm_bb_instance(
        "ibm_bb_144_12_12_r12",
        12,
        6,
        [(3, 0), (0, 1), (0, 2)],
        [(0, 3), (1, 0), (2, 0)],
        12,
        12,
        "natural_abelian_12x6_torus",
    )
}

fn build_ibm_bb288_instance() -> CodeInstance {
    // Bravyi et al. Nature 2024 Table 1: ell=12, m=12, A = x^3 + y^2 + y^7, B = y^3 + x + x^2 -> [[288, 12, 18]]_2
    build_ibm_bb_instance(
        "ibm_bb_288_12_18_r12",
        12,
        12,
        [(3, 0), (0, 2), (0, 7)],
        [(0, 3), (1, 0), (2, 0)],
        12,
        12,
        "natural_abelian_12x12_torus",
    )
}

fn build_2t_z8_instance(
    id: &str,
    g2t: &Group2T,
    modulus: u8,
    a_terms: &[(usize, usize, u8); 3],
    b_terms: &[(usize, usize, u8); 3],
) -> CodeInstance {
    let m = 8usize;
    let g_ord = 24 * m;
    let n_data = 2 * g_ord;
    let idx = |u: usize, r: usize| -> usize { u * m + (r % m) };
    let neg_sign = if modulus == 2 { 1i32 } else { 2i32 };

    let mut hx = Vec::with_capacity(6 * g_ord);
    let mut hz = Vec::with_capacity(6 * g_ord);
    let mut layers_x: Vec<Vec<(usize, usize)>> = vec![Vec::with_capacity(g_ord); 6];
    let mut layers_z: Vec<Vec<(usize, usize)>> = vec![Vec::with_capacity(g_ord); 6];

    for u in 0..24 {
        for r in 0..m {
            let row = idx(u, r);
            for (li, &(au, ar, ac)) in a_terms.iter().enumerate() {
                let col_x = idx(g2t.mul[g2t.inv[au]][u], (r + m - (ar % m)) % m);
                hx.push((row, col_x, ac as i32));
                layers_x[li].push((row, col_x));
                let col_z = g_ord + idx(g2t.mul[au][u], (r + ar) % m);
                hz.push((row, col_z, (neg_sign * (ac as i32)) % (modulus as i32)));
                layers_z[3 + li].push((row, col_z));
            }
            for (li, &(bu, br, bc)) in b_terms.iter().enumerate() {
                let col_x = g_ord + idx(g2t.mul[u][g2t.inv[bu]], (r + m - (br % m)) % m);
                hx.push((row, col_x, bc as i32));
                layers_x[3 + li].push((row, col_x));
                let col_z = idx(g2t.mul[u][bu], (r + br) % m);
                hz.push((row, col_z, bc as i32));
                layers_z[li].push((row, col_z));
            }
        }
    }

    let h_x = SparseModMatrix::from_triples(g_ord, n_data, modulus, &hx);
    let h_z = SparseModMatrix::from_triples(g_ord, n_data, modulus, &hz);
    assert_eq!(count_matmul_transpose_defects(&h_x, &h_z), 0);
    let rk_x = exact_rank_and_nullspace(&h_x, false).0;
    let rk_z = exact_rank_and_nullspace(&h_z, false).0;
    let k = n_data - rk_x - rk_z;
    let (logical_x, logical_z) = build_symplectic_bases(&h_x, &h_z, k);

    let mut perms_2t: Vec<(Vec<usize>, usize)> = Vec::new();
    for &(au, ar, _) in a_terms {
        if au != 0 {
            let x_mult = if ar % m == 0 { 1 } else { 2 };
            perms_2t.push(((0..24).map(|u| g2t.mul[g2t.inv[au]][u]).collect(), x_mult));
            perms_2t.push(((0..24).map(|u| g2t.mul[au][u]).collect(), x_mult));
        }
    }
    for &(bu, br, _) in b_terms {
        if bu != 0 {
            let x_mult = if br % m == 0 { 1 } else { 2 };
            perms_2t.push(((0..24).map(|u| g2t.mul[u][g2t.inv[bu]]).collect(), x_mult));
            perms_2t.push(((0..24).map(|u| g2t.mul[u][bu]).collect(), x_mult));
        }
    }
    let ord_2t = optimize_2t_row_ordering_dual_aod(&perms_2t);
    let mut inv_ord_2t = [0usize; 24];
    for (pos, &u) in ord_2t.iter().enumerate() {
        inv_ord_2t[u] = pos;
    }

    let mut aod_data_pos = vec![(0, 0); n_data];
    let mut aod_anc_x_pos = vec![(0, 0); g_ord];
    let mut aod_anc_z_pos = vec![(0, 0); g_ord];
    for u in 0..24 {
        let y_row = (inv_ord_2t[u] * 2) as i32;
        for r in 0..m {
            let x_col = (r * 2) as i32;
            let cell = idx(u, r);
            aod_data_pos[cell] = (x_col, y_row);
            aod_data_pos[g_ord + cell] = (x_col + 1, y_row);
            aod_anc_z_pos[cell] = (x_col, y_row + 1);
            aod_anc_x_pos[cell] = (x_col + 1, y_row + 1);
        }
    }

    CodeInstance {
        id: id.to_string(),
        modulus,
        n_data,
        m_x: g_ord,
        m_z: g_ord,
        n_atoms_dedicated: 2 * n_data,
        k_logical: k,
        k_qubit_equiv: if modulus == 2 { k as f64 } else { (k as f64) * LOG2_OF_3 },
        w_x: h_x.max_row_weight(),
        w_z: h_z.max_row_weight(),
        girth_hx: h_x.exact_tanner_girth(),
        girth_hz: h_z.exact_tanner_girth(),
        single_shot: false,
        rounds_per_cycle: 12,
        h_x,
        h_z,
        m_x_mat: None,
        m_z_mat: None,
        logical_x,
        logical_z,
        layers_x,
        layers_z,
        aod_layout_name: "product_factored_z8_x_2t_dual_aod_opt".into(),
        aod_data_pos,
        aod_anc_x_pos,
        aod_anc_z_pos,
    }
}

fn build_twisted_4d_gf2_instance() -> CodeInstance {
    let mut sub_key_to_id: BTreeMap<[i32; 2], usize> = BTreeMap::new();
    let mut sub_coords: Vec<[i32; 2]> = Vec::new();
    let canon2 = |p: [i32; 2]| -> [i32; 2] {
        let mut x = p[0];
        let mut y = p[1];
        let q0 = x.div_euclid(2);
        x -= 2 * q0;
        y -= 2 * q0;
        let q1 = y.div_euclid(4);
        y -= 4 * q1;
        [x, y]
    };
    let mut q = VecDeque::new();
    let z0 = canon2([0, 0]);
    sub_key_to_id.insert(z0, 0);
    sub_coords.push(z0);
    q.push_back(z0);
    while let Some(cur) = q.pop_front() {
        for &(dx, dy) in &[(1, 0), (-1, 0), (0, 1), (0, -1)] {
            let nxt = canon2([cur[0] + dx, cur[1] + dy]);
            if !sub_key_to_id.contains_key(&nxt) {
                let id = sub_coords.len();
                sub_key_to_id.insert(nxt, id);
                sub_coords.push(nxt);
                q.push_back(nxt);
            }
        }
    }
    assert_eq!(sub_coords.len(), 8);
    let shift2 = |u: usize, ax: usize| -> usize {
        let mut c = sub_coords[u];
        c[ax] += 1;
        *sub_key_to_id.get(&canon2(c)).unwrap()
    };

    let v = 64usize;
    let vid = |u1: usize, u2: usize| -> usize { u1 * 8 + u2 };
    let shift_id = |u: usize, ax: usize| -> usize {
        let u1 = u / 8;
        let u2 = u % 8;
        match ax {
            0 => vid(shift2(u1, 0), u2),
            1 => vid(shift2(u1, 1), u2),
            2 => vid(u1, shift2(u2, 0)),
            _ => vid(u1, shift2(u2, 1)),
        }
    };

    let c2_pairs: [(usize, usize); 6] = [(0, 1), (0, 2), (0, 3), (1, 2), (1, 3), (2, 3)];
    let c3_triples: [(usize, usize, usize); 4] = [(0, 1, 2), (0, 1, 3), (0, 2, 3), (1, 2, 3)];
    let pair_idx = |a: usize, b: usize| -> usize {
        c2_pairs.iter().position(|&(x, y)| x == a && y == b).unwrap()
    };

    let mut d1 = Vec::new();
    let mut d2 = Vec::new();
    let mut d3_t = Vec::new();
    let mut d4_t = Vec::new();
    let mut hx_local_triples = Vec::new();
    let mut hx_shift_triples = Vec::new();
    let mut hz_local_triples = Vec::new();
    let mut hz_shift_triples = Vec::new();
    for u in 0..v {
        for mu in 0..4 {
            let col = mu * v + u;
            d1.push((u, col, 1));
            d1.push((shift_id(u, mu), col, 1));
        }
        for (p_id, &(mu, nu)) in c2_pairs.iter().enumerate() {
            let col = p_id * v + u;
            d2.push((nu * v + u, col, 1));
            d2.push((nu * v + shift_id(u, mu), col, 1));
            d2.push((mu * v + u, col, 1));
            d2.push((mu * v + shift_id(u, nu), col, 1));
            hx_local_triples.push((nu * v + u, col, 1));
            hx_shift_triples.push((nu * v + shift_id(u, mu), col, 1));
            hx_local_triples.push((mu * v + u, col, 1));
            hx_shift_triples.push((mu * v + shift_id(u, nu), col, 1));
        }
        for (t_id, &(a, b, c)) in c3_triples.iter().enumerate() {
            let row = t_id * v + u;
            for &(dropped, f0, f1) in &[(a, b, c), (b, a, c), (c, a, b)] {
                let p_id = pair_idx(f0, f1);
                d3_t.push((row, p_id * v + u, 1));
                d3_t.push((row, p_id * v + shift_id(u, dropped), 1));
                hz_local_triples.push((row, p_id * v + u, 1));
                hz_shift_triples.push((row, p_id * v + shift_id(u, dropped), 1));
            }
        }
        for drop_pos in 0..4 {
            let rem: Vec<usize> = (0..4).filter(|&ax| ax != drop_pos).collect();
            let t_id = c3_triples
                .iter()
                .position(|&(a, b, c)| a == rem[0] && b == rem[1] && c == rem[2])
                .unwrap();
            d4_t.push((u, t_id * v + u, 1));
            d4_t.push((u, t_id * v + shift_id(u, drop_pos), 1));
        }
    }

    let m_x_mat = SparseModMatrix::from_triples(v, 4 * v, 2, &d1);
    let h_x = SparseModMatrix::from_triples(4 * v, 6 * v, 2, &d2);
    let h_z = SparseModMatrix::from_triples(4 * v, 6 * v, 2, &d3_t);
    let m_z_mat = SparseModMatrix::from_triples(v, 4 * v, 2, &d4_t);
    assert_eq!(count_matmul_transpose_defects(&h_x, &h_z), 0);
    assert_eq!(count_direct_product_defects(&m_x_mat, &h_x), 0);
    assert_eq!(count_direct_product_defects(&m_z_mat, &h_z), 0);

    let rk_x = exact_rank_and_nullspace(&h_x, false).0;
    let rk_z = exact_rank_and_nullspace(&h_z, false).0;
    let k = 6 * v - rk_x - rk_z;
    assert_eq!(k, 6);
    let (logical_x, logical_z) = build_symplectic_bases(&h_x, &h_z, k);

    let mut layers_x = decompose_into_matching_layers(&SparseModMatrix::from_triples(4 * v, 6 * v, 2, &hx_local_triples));
    layers_x.extend(decompose_into_matching_layers(&SparseModMatrix::from_triples(4 * v, 6 * v, 2, &hx_shift_triples)));
    let mut layers_z = decompose_into_matching_layers(&SparseModMatrix::from_triples(4 * v, 6 * v, 2, &hz_local_triples));
    layers_z.extend(decompose_into_matching_layers(&SparseModMatrix::from_triples(4 * v, 6 * v, 2, &hz_shift_triples)));
    assert_eq!(layers_x.len(), 6);
    assert_eq!(layers_z.len(), 6);

    let mut aod_data_pos = vec![(0, 0); 6 * v];
    let mut aod_anc_x_pos = vec![(0, 0); 4 * v];
    let mut aod_anc_z_pos = vec![(0, 0); 4 * v];
    for u in 0..v {
        let gx = ((u / 8) * 4) as i32;
        let gy = ((u % 8) * 4) as i32;
        for p in 0..6 {
            aod_data_pos[p * v + u] = (gx + (p % 3) as i32, gy + (p / 3) as i32);
        }
        for e in 0..4 {
            aod_anc_x_pos[e * v + u] = (gx + (e % 2) as i32, gy + 2 + (e / 2) as i32);
            aod_anc_z_pos[e * v + u] = (gx + 2 + (e % 2) as i32, gy + 2 + (e / 2) as i32);
        }
    }

    CodeInstance {
        id: "singleshot_4d_d2x2twist_v64_n384_k6_gf2".into(),
        modulus: 2,
        n_data: 6 * v,
        m_x: 4 * v,
        m_z: 4 * v,
        n_atoms_dedicated: 14 * v,
        k_logical: k,
        k_qubit_equiv: k as f64,
        w_x: h_x.max_row_weight(),
        w_z: h_z.max_row_weight(),
        girth_hx: h_x.exact_tanner_girth(),
        girth_hz: h_z.exact_tanner_girth(),
        single_shot: true,
        rounds_per_cycle: 1,
        h_x,
        h_z,
        m_x_mat: Some(m_x_mat),
        m_z_mat: Some(m_z_mat),
        logical_x,
        logical_z,
        layers_x,
        layers_z,
        aod_layout_name: "factored_2d2_x_2d2_8x8_patches".into(),
        aod_data_pos,
        aod_anc_x_pos,
        aod_anc_z_pos,
    }
}

// =================================================================================================
// 5. SINGLE-AOD & DUAL-AOD (TWO INDEPENDENT ARRAYS) ZERO-CROSSING, ZERO-BYSTANDER, ZERO-COLLISION
// =================================================================================================

#[derive(Clone, Copy, Debug)]
struct AodMove {
    anc_id: usize,
    src_x: i32,
    src_y: i32,
    dst_x: i32,
    dst_y: i32,
}

const DUAL_AOD_LANE_OFFSET_PITCH: f64 = 0.25; // AOD-0 uses +0.25 pitch, AOD-1 uses -0.25 pitch
const DUAL_AOD_MIN_CLEARANCE_UM: f64 = 2.0; // exact >= 0.5 pitch = 2.0 um continuous-time clearance

#[derive(Clone, Debug, Serialize)]
struct CompiledAodBatch {
    batch_index: usize,
    move_count: usize,
    rms_dist_um: f64,
    rms_dx_um: f64,
    rms_dy_um: f64,
    max_dist_um: f64,
    crossings_verified: usize,
    bystander_pickups_verified: usize,
    moves_xy: Vec<[i32; 4]>,
}

#[derive(Clone, Debug, Serialize)]
struct CompiledDualAodSlot {
    slot_index: usize,
    array0: CompiledAodBatch,
    array1: Option<CompiledAodBatch>,
    src_collisions_verified: usize,
    dst_collisions_verified: usize,
    midflight_collisions_verified: usize,
    min_inter_aod_clearance_um: f64,
    total_crossings_verified: usize,
    total_bystanders_verified: usize,
}

#[derive(Clone, Debug, Serialize)]
struct CompiledDualLayerSchedule {
    sector: String,
    layer_index: usize,
    edge_count: usize,
    single_aod_batches: usize,
    dual_aod_slots: usize,
    total_crossings: usize,
    total_bystander_pickups: usize,
    total_inter_aod_collisions: usize,
    total_midflight_collisions: usize,
    min_inter_aod_clearance_um: f64,
    slots: Vec<CompiledDualAodSlot>,
}

#[derive(Clone, Debug, Serialize)]
struct DualAodCompilationReport {
    code_id: String,
    layout_name: String,
    modulus: u8,
    n_data: usize,
    k_logical: usize,
    n_atoms_dedicated: usize,
    girth_hx: usize,
    girth_hz: usize,
    grid_spacing_um: f64,
    dual_aod_lane_offset_pitch: f64,
    dual_aod_min_clearance_required_um: f64,
    x_layers: usize,
    z_layers: usize,
    single_aod_x_batches: usize,
    single_aod_z_batches: usize,
    single_aod_total_batches: usize,
    dual_aod_x_slots: usize,
    dual_aod_z_slots: usize,
    dual_aod_total_slots: usize,
    dual_vs_single_slot_ratio: f64,
    total_crossings_verified: usize,
    total_bystander_pickups_verified: usize,
    total_inter_aod_collisions_verified: usize,
    total_midflight_collisions_verified: usize,
    min_inter_aod_clearance_um: f64,
    total_edges_scheduled: usize,
    rms_shuttle_x_um: f64,
    rms_shuttle_z_um: f64,
    max_shuttle_um: f64,
    per_layer_single_batches_x: Vec<usize>,
    per_layer_single_batches_z: Vec<usize>,
    per_layer_dual_slots_x: Vec<usize>,
    per_layer_dual_slots_z: Vec<usize>,
    occupied_sites_xy: Vec<[i32; 2]>,
    layer_schedules: Vec<CompiledDualLayerSchedule>,
}

#[derive(Clone, Debug, Serialize)]
struct DualAodNegativeControlReport {
    injected_intra_crossing_detected: usize,
    injected_bystander_pickup_detected: usize,
    injected_inter_aod_src_collision_detected: usize,
    injected_inter_aod_dst_collision_detected: usize,
    injected_midflight_headon_collision_detected: usize,
    injected_midflight_headon_min_clearance_um: f64,
    all_negative_controls_caught: bool,
}

fn count_crossed_aod_violations(moves: &[AodMove]) -> usize {
    let mut violations = 0usize;
    let n = moves.len();
    for i in 0..n {
        let a = moves[i];
        for j in (i + 1)..n {
            let b = moves[j];
            if a.src_x.cmp(&b.src_x) != a.dst_x.cmp(&b.dst_x)
                || a.src_y.cmp(&b.src_y) != a.dst_y.cmp(&b.dst_y)
            {
                violations += 1;
            }
        }
    }
    violations
}

fn count_bystander_pickups(moves: &[AodMove], all_occupied: &BTreeSet<(i32, i32)>) -> usize {
    let mut x_active: BTreeSet<i32> = BTreeSet::new();
    let mut y_active: BTreeSet<i32> = BTreeSet::new();
    let mut batch_src: BTreeSet<(i32, i32)> = BTreeSet::new();
    for &mv in moves {
        x_active.insert(mv.src_x);
        y_active.insert(mv.src_y);
        batch_src.insert((mv.src_x, mv.src_y));
    }
    let mut pickups = 0usize;
    for &x in &x_active {
        for &y in &y_active {
            if all_occupied.contains(&(x, y)) && !batch_src.contains(&(x, y)) {
                pickups += 1;
            }
        }
    }
    pickups
}

fn count_inter_aod_collisions(a: &[[i32; 4]], b: &[[i32; 4]]) -> (usize, usize) {
    let mut src_a: BTreeSet<(i32, i32)> = BTreeSet::new();
    let mut dst_a: BTreeSet<(i32, i32)> = BTreeSet::new();
    for m in a {
        src_a.insert((m[0], m[1]));
        dst_a.insert((m[2], m[3]));
    }
    let mut src_coll = 0usize;
    let mut dst_coll = 0usize;
    for m in b {
        if src_a.contains(&(m[0], m[1])) {
            src_coll += 1;
        }
        if dst_a.contains(&(m[2], m[3])) {
            dst_coll += 1;
        }
    }
    (src_coll, dst_coll)
}

/// Exact continuous-time minimum 2D Euclidean distance between two synchronous linear trajectories
/// `p0(s) = p0_a + s (p0_b - p0_a)` and `p1(s) = p1_a + s (p1_b - p1_a)` over `s in [0, 1]`.
#[inline]
fn min_continuous_segment_distance_pitch(
    p0_a: (f64, f64),
    p0_b: (f64, f64),
    p1_a: (f64, f64),
    p1_b: (f64, f64),
) -> f64 {
    let rx0 = p0_a.0 - p1_a.0;
    let ry0 = p0_a.1 - p1_a.1;
    let vx = (p0_b.0 - p0_a.0) - (p1_b.0 - p1_a.0);
    let vy = (p0_b.1 - p0_a.1) - (p1_b.1 - p1_a.1);
    let vv = vx * vx + vy * vy;
    let s_star = if vv > 1e-18 {
        (-(rx0 * vx + ry0 * vy) / vv).clamp(0.0, 1.0)
    } else {
        0.0
    };
    let dx = rx0 + s_star * vx;
    let dy = ry0 + s_star * vy;
    dx.hypot(dy)
}

/// Exact 4-segment Separated-Lane Manhattan trajectory of one move `[sx, sy, dx, dy]` with lane offset `delta`:
/// Seg 1: `(sx, sy) -> (sx + delta, sy + delta)` (lane entry)
/// Seg 2: `(sx + delta, sy + delta) -> (dx + delta, sy + delta)` (X-transit in horizontal lane `Z + delta`)
/// Seg 3: `(dx + delta, sy + delta) -> (dx + delta, dy + delta)` (Y-transit in vertical lane `Z + delta`)
/// Seg 4: `(dx + delta, dy + delta) -> (dx, dy)` (lane exit)
#[inline]
fn separated_lane_segments(m: [i32; 4], delta: f64) -> [((f64, f64), (f64, f64)); 4] {
    let sx = m[0] as f64;
    let sy = m[1] as f64;
    let dx = m[2] as f64;
    let dy = m[3] as f64;
    let p0 = (sx, sy);
    let p1 = (sx + delta, sy + delta);
    let p2 = (dx + delta, sy + delta);
    let p3 = (dx + delta, dy + delta);
    let p4 = (dx, dy);
    [(p0, p1), (p1, p2), (p2, p3), (p3, p4)]
}

/// Fail-closed continuous-time mid-flight space-time clearance verifier across ALL 4 segments
/// of ALL inter-AOD pairs `(m0 in a, m1 in b)` with lane offsets `(delta0, delta1)`.
/// Returns `(collision_count_below_threshold, min_clearance_um)`.
fn verify_midflight_dual_aod_clearance(
    a: &[[i32; 4]],
    b: &[[i32; 4]],
    delta0: f64,
    delta1: f64,
    min_clearance_um: f64,
) -> (usize, f64) {
    let pitch_um = LATTICE_PITCH_M * 1e6;
    let min_pitch = (min_clearance_um / pitch_um) - 1e-9;
    let mut collisions = 0usize;
    let mut min_dist_pitch = f64::INFINITY;
    for &m0 in a {
        let segs0 = separated_lane_segments(m0, delta0);
        for &m1 in b {
            let segs1 = separated_lane_segments(m1, delta1);
            let mut pair_min = f64::INFINITY;
            for seg in 0..4 {
                let d = min_continuous_segment_distance_pitch(
                    segs0[seg].0,
                    segs0[seg].1,
                    segs1[seg].0,
                    segs1[seg].1,
                );
                if d < pair_min {
                    pair_min = d;
                }
            }
            if pair_min < min_dist_pitch {
                min_dist_pitch = pair_min;
            }
            if pair_min < min_pitch {
                collisions += 1;
            }
        }
    }
    let min_um = if min_dist_pitch.is_finite() {
        min_dist_pitch * pitch_um
    } else {
        pitch_um
    };
    (collisions, min_um)
}

#[inline]
fn moves_aod_compatible(a: AodMove, b: AodMove) -> bool {
    a.src_x.cmp(&b.src_x) == a.dst_x.cmp(&b.dst_x)
        && a.src_y.cmp(&b.src_y) == a.dst_y.cmp(&b.dst_y)
}

fn decompose_zero_bystander_batches(
    moves: &[AodMove],
    all_occupied: &BTreeSet<(i32, i32)>,
) -> Vec<Vec<AodMove>> {
    let mut remaining: Vec<bool> = vec![true; moves.len()];
    let mut rem_count = moves.len();
    let mut batches_out = Vec::new();

    while rem_count > 0 {
        let mut disp_counts: BTreeMap<(i32, i32), usize> = BTreeMap::new();
        let mut rem_by_pos: BTreeMap<(i32, i32), usize> = BTreeMap::new();
        for (i, &mv) in moves.iter().enumerate() {
            if remaining[i] {
                *disp_counts.entry((mv.dst_x - mv.src_x, mv.dst_y - mv.src_y)).or_insert(0) += 1;
                rem_by_pos.insert((mv.src_x, mv.src_y), i);
            }
        }
        let best_disp = disp_counts
            .into_iter()
            .max_by(|a, b| a.1.cmp(&b.1).then_with(|| b.0.cmp(&a.0)))
            .unwrap()
            .0;

        let mut pool: BTreeMap<(i32, i32), usize> = BTreeMap::new();
        let mut pool_xs: BTreeMap<i32, usize> = BTreeMap::new();
        let mut pool_ys: BTreeMap<i32, usize> = BTreeMap::new();
        for (i, &mv) in moves.iter().enumerate() {
            if remaining[i] && (mv.dst_x - mv.src_x, mv.dst_y - mv.src_y) == best_disp {
                pool.insert((mv.src_x, mv.src_y), i);
                *pool_xs.entry(mv.src_x).or_insert(0) += 1;
                *pool_ys.entry(mv.src_y).or_insert(0) += 1;
            }
        }

        let x0 = pool_xs
            .iter()
            .max_by(|a, b| a.1.cmp(b.1).then_with(|| b.0.cmp(a.0)))
            .map(|(&k, _)| k)
            .unwrap();
        let mut col_x: BTreeSet<i32> = BTreeSet::new();
        let mut col_y: BTreeSet<i32> = BTreeSet::new();
        col_x.insert(x0);
        for (&(x, y), _) in &pool {
            if x == x0 {
                col_y.insert(y);
            }
        }
        let mut cand_xs: Vec<(i32, usize)> = pool_xs.iter().map(|(&k, &v)| (k, v)).collect();
        cand_xs.sort_by(|a, b| b.1.cmp(&a.1).then_with(|| a.0.cmp(&b.0)));
        for &(x, _) in &cand_xs {
            if col_x.contains(&x) {
                continue;
            }
            let has_any = col_y.iter().any(|&y| pool.contains_key(&(x, y)));
            if has_any && col_y.iter().all(|&y| !all_occupied.contains(&(x, y)) || pool.contains_key(&(x, y))) {
                col_x.insert(x);
            }
        }
        let col_cnt: usize = col_x
            .iter()
            .map(|&x| col_y.iter().filter(|&&y| pool.contains_key(&(x, y))).count())
            .sum();

        let y0 = pool_ys
            .iter()
            .max_by(|a, b| a.1.cmp(b.1).then_with(|| b.0.cmp(a.0)))
            .map(|(&k, _)| k)
            .unwrap();
        let mut row_x: BTreeSet<i32> = BTreeSet::new();
        let mut row_y: BTreeSet<i32> = BTreeSet::new();
        row_y.insert(y0);
        for (&(x, y), _) in &pool {
            if y == y0 {
                row_x.insert(x);
            }
        }
        let mut cand_ys: Vec<(i32, usize)> = pool_ys.iter().map(|(&k, &v)| (k, v)).collect();
        cand_ys.sort_by(|a, b| b.1.cmp(&a.1).then_with(|| a.0.cmp(&b.0)));
        for &(y, _) in &cand_ys {
            if row_y.contains(&y) {
                continue;
            }
            let has_any = row_x.iter().any(|&x| pool.contains_key(&(x, y)));
            if has_any && row_x.iter().all(|&x| !all_occupied.contains(&(x, y)) || pool.contains_key(&(x, y))) {
                row_y.insert(y);
            }
        }
        let row_cnt: usize = row_x
            .iter()
            .map(|&x| row_y.iter().filter(|&&y| pool.contains_key(&(x, y))).count())
            .sum();

        let (mut best_x, mut best_y) = if col_cnt >= row_cnt {
            (col_x, col_y)
        } else {
            (row_x, row_y)
        };

        let mut cur_indices: Vec<usize> = Vec::new();
        for &x in &best_x {
            for &y in &best_y {
                if let Some(&idx) = pool.get(&(x, y)) {
                    cur_indices.push(idx);
                }
            }
        }

        let mut other_xs: BTreeSet<i32> = BTreeSet::new();
        let mut other_ys: BTreeSet<i32> = BTreeSet::new();
        for &(x, y) in rem_by_pos.keys() {
            if !best_x.contains(&x) {
                other_xs.insert(x);
            }
            if !best_y.contains(&y) {
                other_ys.insert(y);
            }
        }
        for x in other_xs {
            let mut new_idxs: Vec<usize> = Vec::new();
            let mut ok = true;
            for &y in &best_y {
                if let Some(&idx) = rem_by_pos.get(&(x, y)) {
                    new_idxs.push(idx);
                } else if all_occupied.contains(&(x, y)) {
                    ok = false;
                    break;
                }
            }
            if !ok || new_idxs.is_empty() {
                continue;
            }
            let compat = new_idxs.iter().enumerate().all(|(p, &ni)| {
                let m1 = moves[ni];
                cur_indices.iter().all(|&ci| moves_aod_compatible(moves[ci], m1))
                    && new_idxs[(p + 1)..].iter().all(|&nj| moves_aod_compatible(m1, moves[nj]))
            });
            if compat {
                best_x.insert(x);
                cur_indices.extend(new_idxs);
            }
        }
        for y in other_ys {
            let mut new_idxs: Vec<usize> = Vec::new();
            let mut ok = true;
            for &x in &best_x {
                if let Some(&idx) = rem_by_pos.get(&(x, y)) {
                    new_idxs.push(idx);
                } else if all_occupied.contains(&(x, y)) {
                    ok = false;
                    break;
                }
            }
            if !ok || new_idxs.is_empty() {
                continue;
            }
            let compat = new_idxs.iter().enumerate().all(|(p, &ni)| {
                let m1 = moves[ni];
                cur_indices.iter().all(|&ci| moves_aod_compatible(moves[ci], m1))
                    && new_idxs[(p + 1)..].iter().all(|&nj| moves_aod_compatible(m1, moves[nj]))
            });
            if compat {
                best_y.insert(y);
                cur_indices.extend(new_idxs);
            }
        }

        let mut cur_batch: Vec<AodMove> = Vec::with_capacity(cur_indices.len());
        for idx in cur_indices {
            remaining[idx] = false;
            rem_count -= 1;
            cur_batch.push(moves[idx]);
        }
        batches_out.push(cur_batch);
    }
    batches_out
}

fn compile_layer_dual_aod(
    sector: &str,
    layer_index: usize,
    edges: &[(usize, usize)],
    anc_pos: &[(i32, i32)],
    data_pos: &[(i32, i32)],
    all_occupied: &BTreeSet<(i32, i32)>,
) -> CompiledDualLayerSchedule {
    let pitch_um = LATTICE_PITCH_M * 1e6;
    let mut moves: Vec<AodMove> = edges
        .iter()
        .map(|&(a, d)| {
            let (sx, sy) = anc_pos[a];
            let (dx, dy) = data_pos[d];
            AodMove {
                anc_id: a,
                src_x: sx,
                src_y: sy,
                dst_x: dx,
                dst_y: dy,
            }
        })
        .collect();
    moves.sort_by_key(|m| (m.src_x, m.src_y, m.dst_x, m.dst_y, m.anc_id));

    let mut fx_map: BTreeMap<i32, i32> = BTreeMap::new();
    let mut fy_map: BTreeMap<i32, i32> = BTreeMap::new();
    let mut is_product = true;
    for &mv in &moves {
        if let Some(&prev) = fx_map.get(&mv.src_x) {
            if prev != mv.dst_x {
                is_product = false;
                break;
            }
        } else {
            fx_map.insert(mv.src_x, mv.dst_x);
        }
        if let Some(&prev) = fy_map.get(&mv.src_y) {
            if prev != mv.dst_y {
                is_product = false;
                break;
            }
        } else {
            fy_map.insert(mv.src_y, mv.dst_y);
        }
    }
    if is_product {
        let x_vals: BTreeSet<i32> = fx_map.values().copied().collect();
        let y_vals: BTreeSet<i32> = fy_map.values().copied().collect();
        if x_vals.len() != fx_map.len() || y_vals.len() != fy_map.len() {
            is_product = false;
        }
    }

    let raw_batches: Vec<Vec<AodMove>> = if is_product {
        let xs: Vec<(i32, i32)> = fx_map.into_iter().collect();
        let ys: Vec<(i32, i32)> = fy_map.into_iter().collect();
        let mut x_dst_sorted: Vec<i32> = xs.iter().map(|&(_, d)| d).collect();
        x_dst_sorted.sort_unstable();
        let x_perm: Vec<usize> = xs
            .iter()
            .map(|&(_, d)| x_dst_sorted.binary_search(&d).unwrap())
            .collect();
        let (_, x_piles) = patience_sort_strict_increasing_chains(&x_perm);

        let mut y_dst_sorted: Vec<i32> = ys.iter().map(|&(_, d)| d).collect();
        y_dst_sorted.sort_unstable();
        let y_perm: Vec<usize> = ys
            .iter()
            .map(|&(_, d)| y_dst_sorted.binary_search(&d).unwrap())
            .collect();
        let (_, y_piles) = patience_sort_strict_increasing_chains(&y_perm);

        let mut x_group: BTreeMap<i32, usize> = BTreeMap::new();
        for (gi, pile) in x_piles.iter().enumerate() {
            for &pos in pile {
                x_group.insert(xs[pos].0, gi);
            }
        }
        let mut y_group: BTreeMap<i32, usize> = BTreeMap::new();
        for (gi, pile) in y_piles.iter().enumerate() {
            for &pos in pile {
                y_group.insert(ys[pos].0, gi);
            }
        }
        let mut buckets: BTreeMap<(usize, usize), Vec<AodMove>> = BTreeMap::new();
        for &mv in &moves {
            let gx = *x_group.get(&mv.src_x).unwrap();
            let gy = *y_group.get(&mv.src_y).unwrap();
            buckets.entry((gx, gy)).or_default().push(mv);
        }
        let cand: Vec<Vec<AodMove>> = buckets.into_values().collect();
        if cand.iter().all(|bm| count_bystander_pickups(bm, all_occupied) == 0) {
            cand
        } else {
            decompose_zero_bystander_batches(&moves, all_occupied)
        }
    } else {
        decompose_zero_bystander_batches(&moves, all_occupied)
    };

    let mut compiled_batches: Vec<CompiledAodBatch> = Vec::with_capacity(raw_batches.len());
    let mut scheduled_total = 0usize;
    for (bi, bm) in raw_batches.into_iter().enumerate() {
        let viol = count_crossed_aod_violations(&bm);
        let byst = count_bystander_pickups(&bm, all_occupied);
        assert_eq!(viol, 0, "FAIL-CLOSED intra-AOD crossing");
        assert_eq!(byst, 0, "FAIL-CLOSED bystander pickup");
        let mut b_sum_sq = 0.0f64;
        let mut b_sum_dx_sq = 0.0f64;
        let mut b_sum_dy_sq = 0.0f64;
        let mut b_max = 0.0f64;
        let mut moves_xy = Vec::with_capacity(bm.len());
        for mv in &bm {
            let dx_um = ((mv.dst_x - mv.src_x) as f64) * pitch_um;
            let dy_um = ((mv.dst_y - mv.src_y) as f64) * pitch_um;
            let d = dx_um.hypot(dy_um);
            b_sum_sq += d * d;
            b_sum_dx_sq += dx_um * dx_um;
            b_sum_dy_sq += dy_um * dy_um;
            if d > b_max {
                b_max = d;
            }
            moves_xy.push([mv.src_x, mv.src_y, mv.dst_x, mv.dst_y]);
        }
        scheduled_total += bm.len();
        let cnt_f = bm.len().max(1) as f64;
        compiled_batches.push(CompiledAodBatch {
            batch_index: bi,
            move_count: bm.len(),
            rms_dist_um: (b_sum_sq / cnt_f).sqrt(),
            rms_dx_um: (b_sum_dx_sq / cnt_f).sqrt(),
            rms_dy_um: (b_sum_dy_sq / cnt_f).sqrt(),
            max_dist_um: b_max,
            crossings_verified: viol,
            bystander_pickups_verified: byst,
            moves_xy,
        });
    }
    assert_eq!(scheduled_total, edges.len());

    // Sort batches by RMS shuttle distance descending so matched-length batches pair onto (AOD-0, AOD-1),
    // minimizing wasted dwell time while preserving exact 0-crossing, 0-bystander, 0-collision guarantees.
    compiled_batches.sort_by(|a, b| {
        b.rms_dist_um
            .total_cmp(&a.rms_dist_um)
            .then_with(|| a.batch_index.cmp(&b.batch_index))
    });
    for (i, b) in compiled_batches.iter_mut().enumerate() {
        b.batch_index = i;
    }

    let single_batches_count = compiled_batches.len();
    let mut slots: Vec<CompiledDualAodSlot> = Vec::with_capacity(single_batches_count.div_ceil(2));
    let mut total_crossings = 0usize;
    let mut total_bystanders = 0usize;
    let mut total_inter_coll = 0usize;
    let mut total_midflight_coll = 0usize;
    let mut layer_min_clear_um = f64::INFINITY;

    let mut idx = 0usize;
    let mut slot_idx = 0usize;
    while idx < compiled_batches.len() {
        let a0 = compiled_batches[idx].clone();
        let a1 = if idx + 1 < compiled_batches.len() {
            Some(compiled_batches[idx + 1].clone())
        } else {
            None
        };
        let (src_coll, dst_coll, mid_coll, min_clear_um) = if let Some(ref b1) = a1 {
            let (sc, dc) = count_inter_aod_collisions(&a0.moves_xy, &b1.moves_xy);
            let (mc, cl_um) = verify_midflight_dual_aod_clearance(
                &a0.moves_xy,
                &b1.moves_xy,
                DUAL_AOD_LANE_OFFSET_PITCH,
                -DUAL_AOD_LANE_OFFSET_PITCH,
                DUAL_AOD_MIN_CLEARANCE_UM,
            );
            (sc, dc, mc, cl_um)
        } else {
            (0, 0, 0, pitch_um)
        };
        assert_eq!(src_coll, 0, "FAIL-CLOSED inter-AOD source collision");
        assert_eq!(dst_coll, 0, "FAIL-CLOSED inter-AOD destination collision");
        assert_eq!(
            mid_coll, 0,
            "FAIL-CLOSED mid-flight Dual-AOD collision on {sector} layer {layer_index} slot {slot_idx} (min clearance {min_clear_um:.3} um)"
        );
        if min_clear_um < layer_min_clear_um {
            layer_min_clear_um = min_clear_um;
        }
        let slot_cross = a0.crossings_verified + a1.as_ref().map_or(0, |b| b.crossings_verified);
        let slot_byst = a0.bystander_pickups_verified + a1.as_ref().map_or(0, |b| b.bystander_pickups_verified);
        total_crossings += slot_cross;
        total_bystanders += slot_byst;
        total_inter_coll += src_coll + dst_coll;
        total_midflight_coll += mid_coll;
        slots.push(CompiledDualAodSlot {
            slot_index: slot_idx,
            array0: a0,
            array1: a1,
            src_collisions_verified: src_coll,
            dst_collisions_verified: dst_coll,
            midflight_collisions_verified: mid_coll,
            min_inter_aod_clearance_um: min_clear_um,
            total_crossings_verified: slot_cross,
            total_bystanders_verified: slot_byst,
        });
        idx += 2;
        slot_idx += 1;
    }

    assert_eq!(slots.len(), single_batches_count.div_ceil(2));

    CompiledDualLayerSchedule {
        sector: sector.to_string(),
        layer_index,
        edge_count: edges.len(),
        single_aod_batches: single_batches_count,
        dual_aod_slots: slots.len(),
        total_crossings,
        total_bystander_pickups: total_bystanders,
        total_inter_aod_collisions: total_inter_coll,
        total_midflight_collisions: total_midflight_coll,
        min_inter_aod_clearance_um: if layer_min_clear_um.is_finite() { layer_min_clear_um } else { pitch_um },
        slots,
    }
}

fn compile_code_dual_aod(
    code: &CodeInstance,
) -> (
    DualAodCompilationReport,
    Vec<CompiledDualLayerSchedule>,
    Vec<CompiledDualLayerSchedule>,
) {
    let mut all_occupied: BTreeSet<(i32, i32)> = BTreeSet::new();
    for &p in code
        .aod_data_pos
        .iter()
        .chain(code.aod_anc_x_pos.iter())
        .chain(code.aod_anc_z_pos.iter())
    {
        all_occupied.insert(p);
    }

    let mut x_scheds = Vec::with_capacity(code.layers_x.len());
    let mut z_scheds = Vec::with_capacity(code.layers_z.len());
    for (li, edges) in code.layers_x.iter().enumerate() {
        x_scheds.push(compile_layer_dual_aod(
            "X",
            li,
            edges,
            &code.aod_anc_x_pos,
            &code.aod_data_pos,
            &all_occupied,
        ));
    }
    for (li, edges) in code.layers_z.iter().enumerate() {
        z_scheds.push(compile_layer_dual_aod(
            "Z",
            li,
            edges,
            &code.aod_anc_z_pos,
            &code.aod_data_pos,
            &all_occupied,
        ));
    }

    let single_x: usize = x_scheds.iter().map(|s| s.single_aod_batches).sum();
    let single_z: usize = z_scheds.iter().map(|s| s.single_aod_batches).sum();
    let dual_x: usize = x_scheds.iter().map(|s| s.dual_aod_slots).sum();
    let dual_z: usize = z_scheds.iter().map(|s| s.dual_aod_slots).sum();
    let single_tot = single_x + single_z;
    let dual_tot = dual_x + dual_z;

    let mut sum_sq_x = 0.0f64;
    let mut cnt_x = 0usize;
    let mut max_um = 0.0f64;
    for s in &x_scheds {
        for sl in &s.slots {
            for b in std::iter::once(&sl.array0).chain(sl.array1.iter()) {
                sum_sq_x += b.rms_dist_um * b.rms_dist_um * (b.move_count as f64);
                cnt_x += b.move_count;
                if b.max_dist_um > max_um {
                    max_um = b.max_dist_um;
                }
            }
        }
    }
    let mut sum_sq_z = 0.0f64;
    let mut cnt_z = 0usize;
    for s in &z_scheds {
        for sl in &s.slots {
            for b in std::iter::once(&sl.array0).chain(sl.array1.iter()) {
                sum_sq_z += b.rms_dist_um * b.rms_dist_um * (b.move_count as f64);
                cnt_z += b.move_count;
                if b.max_dist_um > max_um {
                    max_um = b.max_dist_um;
                }
            }
        }
    }

    let total_crossings: usize = x_scheds.iter().chain(z_scheds.iter()).map(|s| s.total_crossings).sum();
    let total_bystanders: usize = x_scheds.iter().chain(z_scheds.iter()).map(|s| s.total_bystander_pickups).sum();
    let total_inter_coll: usize = x_scheds.iter().chain(z_scheds.iter()).map(|s| s.total_inter_aod_collisions).sum();
    let total_midflight_coll: usize = x_scheds.iter().chain(z_scheds.iter()).map(|s| s.total_midflight_collisions).sum();
    let min_clear_um = x_scheds
        .iter()
        .chain(z_scheds.iter())
        .map(|s| s.min_inter_aod_clearance_um)
        .fold(f64::INFINITY, f64::min);
    assert_eq!(total_crossings, 0);
    assert_eq!(total_bystanders, 0);
    assert_eq!(total_inter_coll, 0);
    assert_eq!(total_midflight_coll, 0);
    assert!(min_clear_um + 1e-9 >= DUAL_AOD_MIN_CLEARANCE_UM);

    let total_edges: usize = x_scheds.iter().chain(z_scheds.iter()).map(|s| s.edge_count).sum();
    let mut layer_schedules = Vec::with_capacity(x_scheds.len() + z_scheds.len());
    layer_schedules.extend(x_scheds.iter().cloned());
    layer_schedules.extend(z_scheds.iter().cloned());

    let report = DualAodCompilationReport {
        code_id: code.id.clone(),
        layout_name: code.aod_layout_name.clone(),
        modulus: code.modulus,
        n_data: code.n_data,
        k_logical: code.k_logical,
        n_atoms_dedicated: code.n_atoms_dedicated,
        girth_hx: code.girth_hx,
        girth_hz: code.girth_hz,
        grid_spacing_um: LATTICE_PITCH_M * 1e6,
        dual_aod_lane_offset_pitch: DUAL_AOD_LANE_OFFSET_PITCH,
        dual_aod_min_clearance_required_um: DUAL_AOD_MIN_CLEARANCE_UM,
        x_layers: x_scheds.len(),
        z_layers: z_scheds.len(),
        single_aod_x_batches: single_x,
        single_aod_z_batches: single_z,
        single_aod_total_batches: single_tot,
        dual_aod_x_slots: dual_x,
        dual_aod_z_slots: dual_z,
        dual_aod_total_slots: dual_tot,
        dual_vs_single_slot_ratio: (single_tot as f64) / (dual_tot.max(1) as f64),
        total_crossings_verified: total_crossings,
        total_bystander_pickups_verified: total_bystanders,
        total_inter_aod_collisions_verified: total_inter_coll,
        total_midflight_collisions_verified: total_midflight_coll,
        min_inter_aod_clearance_um: min_clear_um,
        total_edges_scheduled: total_edges,
        rms_shuttle_x_um: (sum_sq_x / (cnt_x.max(1) as f64)).sqrt(),
        rms_shuttle_z_um: (sum_sq_z / (cnt_z.max(1) as f64)).sqrt(),
        max_shuttle_um: max_um,
        per_layer_single_batches_x: x_scheds.iter().map(|s| s.single_aod_batches).collect(),
        per_layer_single_batches_z: z_scheds.iter().map(|s| s.single_aod_batches).collect(),
        per_layer_dual_slots_x: x_scheds.iter().map(|s| s.dual_aod_slots).collect(),
        per_layer_dual_slots_z: z_scheds.iter().map(|s| s.dual_aod_slots).collect(),
        occupied_sites_xy: all_occupied.iter().map(|&(x, y)| [x, y]).collect(),
        layer_schedules,
    };
    (report, x_scheds, z_scheds)
}

fn run_dual_aod_negative_controls(comp: &DualAodCompilationReport) -> DualAodNegativeControlReport {
    let slot0 = &comp.layer_schedules[0].slots[0];
    let occ: BTreeSet<(i32, i32)> = comp.occupied_sites_xy.iter().map(|&[x, y]| (x, y)).collect();

    // 1. Deliberate intra-AOD crossing (swap dst_x of two traps with distinct src_x)
    let mut crossed: Vec<AodMove> = slot0
        .array0
        .moves_xy
        .iter()
        .enumerate()
        .map(|(i, &[sx, sy, dx, dy])| AodMove {
            anc_id: i,
            src_x: sx,
            src_y: sy,
            dst_x: dx,
            dst_y: dy,
        })
        .collect();
    let i1 = crossed.iter().position(|m| m.src_x != crossed[0].src_x).unwrap();
    let tmp = crossed[0].dst_x;
    crossed[0].dst_x = crossed[i1].dst_x;
    crossed[i1].dst_x = tmp;
    let intra_cross = count_crossed_aod_violations(&crossed);

    // 2. Deliberate stationary bystander pickup (drop 1 site from a full rectangular subgrid batch)
    let dropped: Vec<AodMove> = slot0.array0.moves_xy[1..]
        .iter()
        .enumerate()
        .map(|(i, &[sx, sy, dx, dy])| AodMove {
            anc_id: i,
            src_x: sx,
            src_y: sy,
            dst_x: dx,
            dst_y: dy,
        })
        .collect();
    let byst = count_bystander_pickups(&dropped, &occ);

    // 3. Deliberate inter-AOD source collision & destination collision
    let a0 = &slot0.array0.moves_xy;
    let a1_orig = &slot0.array1.as_ref().expect("dual slot with 2 arrays").moves_xy;
    let mut a1_src_coll = a1_orig.clone();
    a1_src_coll[0][0] = a0[0][0];
    a1_src_coll[0][1] = a0[0][1];
    let (src_c, _) = count_inter_aod_collisions(a0, &a1_src_coll);

    let mut a1_dst_coll = a1_orig.clone();
    a1_dst_coll[0][2] = a0[0][2];
    a1_dst_coll[0][3] = a0[0][3];
    let (_, dst_c) = count_inter_aod_collisions(a0, &a1_dst_coll);

    // 4. Deliberate mid-flight head-on collision with disjoint endpoints on unseparated lanes (delta=0):
    // AOD-0 moves (0,0)->(2,0), AOD-1 moves (2,0)->(0,0); endpoints disjoint, exact collision at s=0.5!
    let headon_a0 = [[0, 0, 2, 0]];
    let headon_a1 = [[2, 0, 0, 0]];
    let (mid_c, mid_clear_um) =
        verify_midflight_dual_aod_clearance(&headon_a0, &headon_a1, 0.0, 0.0, DUAL_AOD_MIN_CLEARANCE_UM);

    let ok = intra_cross > 0 && byst > 0 && src_c > 0 && dst_c > 0 && mid_c > 0 && mid_clear_um < 1e-9;
    assert!(ok, "Dual-AOD negative control detector must catch all 5 injected faults");
    DualAodNegativeControlReport {
        injected_intra_crossing_detected: intra_cross,
        injected_bystander_pickup_detected: byst,
        injected_inter_aod_src_collision_detected: src_c,
        injected_inter_aod_dst_collision_detected: dst_c,
        injected_midflight_headon_collision_detected: mid_c,
        injected_midflight_headon_min_clearance_um: mid_clear_um,
        all_negative_controls_caught: ok,
    }
}

// =================================================================================================
// 6. PHYSICAL TIMING & MATCHED CIRCUIT-LEVEL BP-OSD-2 SHOOTOUT (SINGLE-AOD VS DUAL-AOD)
// =================================================================================================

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
struct PhysicalAodTimingReport {
    schedule_mode: String,
    sequential_slots_per_round: usize,
    mean_slot_shuttle_time_us: f64,
    heating_phonons_per_atom_per_round: f64,
    p_heat_per_round: f64,
    p_idle_per_round: f64,
    p_transport_per_round: f64,
    round_time_us: f64,
    cycle_time_ms: f64,
    physical_clock_hz: f64,
}

fn optimize_aod_timing(
    gl_nodes: &[f64; 16],
    gl_weights: &[f64; 16],
    code: &CodeInstance,
    x_scheds: &[CompiledDualLayerSchedule],
    z_scheds: &[CompiledDualLayerSchedule],
    dual_aod: bool,
    op: &HardwareOperatingPoint,
) -> PhysicalAodTimingReport {
    let readout_time_s = MID_CIRCUIT_READOUT_S
        * if code.modulus == 3 {
            op.qutrit_readout_time_multiplier
        } else {
            1.0
        };
    let reload_time_s = if op.p_loss_per_round > 0.0 {
        RESERVOIR_RELOAD_OVERHEAD_S
    } else {
        0.0
    };
    let n_anc_total = (code.m_x + code.m_z).max(1) as f64;
    let lane_shift_dist_m = (2.0_f64.sqrt() * DUAL_AOD_LANE_OFFSET_PITCH) * LATTICE_PITCH_M;

    // Each sequential slot executes either 1 batch (Single-AOD) or 1..=2 simultaneous batches (Dual-AOD).
    // For any 2-array Dual-AOD slot, both arrays execute the full 4-segment Separated-Lane Manhattan
    // trajectory [lane-entry, X-transit, Y-transit, lane-exit] with ZERO free detours: every nonzero
    // segment incurs its own optimized shuttle time T_seg and full round-trip motional heating.
    // A 1-array slot (or Single-AOD batch) moves in a single straight segment.
    let mut slots_segments: Vec<Vec<Vec<(f64, f64)>>> = Vec::new();
    for s in x_scheds.iter().chain(z_scheds.iter()) {
        for sl in &s.slots {
            if dual_aod {
                if let Some(ref b1) = sl.array1 {
                    let w0 = (sl.array0.move_count as f64) / n_anc_total;
                    let w1 = (b1.move_count as f64) / n_anc_total;
                    let mut segs: Vec<Vec<(f64, f64)>> = Vec::with_capacity(4);
                    // Seg 1: Lane entry (+0.25, +0.25) vs (-0.25, -0.25)
                    segs.push(vec![(lane_shift_dist_m, w0), (lane_shift_dist_m, w1)]);
                    // Seg 2: X-transit in disjoint horizontal lanes (only if nonzero dx)
                    let dx0 = sl.array0.rms_dx_um * 1e-6;
                    let dx1 = b1.rms_dx_um * 1e-6;
                    if dx0 > 0.0 || dx1 > 0.0 {
                        segs.push(vec![(dx0, w0), (dx1, w1)]);
                    }
                    // Seg 3: Y-transit in disjoint vertical lanes (only if nonzero dy)
                    let dy0 = sl.array0.rms_dy_um * 1e-6;
                    let dy1 = b1.rms_dy_um * 1e-6;
                    if dy0 > 0.0 || dy1 > 0.0 {
                        segs.push(vec![(dy0, w0), (dy1, w1)]);
                    }
                    // Seg 4: Lane exit back onto integer destination sites
                    segs.push(vec![(lane_shift_dist_m, w0), (lane_shift_dist_m, w1)]);
                    slots_segments.push(segs);
                } else {
                    slots_segments.push(vec![vec![(
                        sl.array0.rms_dist_um * 1e-6,
                        (sl.array0.move_count as f64) / n_anc_total,
                    )]]);
                }
            } else {
                slots_segments.push(vec![vec![(
                    sl.array0.rms_dist_um * 1e-6,
                    (sl.array0.move_count as f64) / n_anc_total,
                )]]);
                if let Some(ref b1) = sl.array1 {
                    slots_segments.push(vec![vec![(
                        b1.rms_dist_um * 1e-6,
                        (b1.move_count as f64) / n_anc_total,
                    )]]);
                }
            }
        }
    }

    let inv_phi = (5.0_f64.sqrt() - 1.0) / 2.0;
    let opt_seg_time = |terms: &[(f64, f64)]| -> f64 {
        let obj = |t_s: f64| -> f64 {
            let mut heat = 0.0;
            for &(dist_m, w_frac) in terms {
                if dist_m > 0.0 {
                    let dn = min_jerk_heating_array_averaged(gl_nodes, gl_weights, dist_m, t_s, op.trap_freq_hz);
                    heat += w_frac * RECOIL_DEPHASING_PER_PHONON * (2.0 * dn);
                }
            }
            heat + (2.0 * t_s) / op.t2_s
        };
        let mut best_t = 120e-6;
        let mut best_v = f64::INFINITY;
        for i in 0..=48 {
            let t = 10e-6 * (1600.0_f64 / 10.0).powf((i as f64) / 48.0);
            let v = obj(t);
            if v < best_v {
                best_v = v;
                best_t = t;
            }
        }
        let mut lo = (best_t * 0.7).max(8e-6);
        let mut hi = (best_t * 1.4).min(2000e-6);
        for _ in 0..22 {
            let c = hi - inv_phi * (hi - lo);
            let d = lo + inv_phi * (hi - lo);
            if obj(c) < obj(d) {
                hi = d;
            } else {
                lo = c;
            }
        }
        0.5 * (lo + hi)
    };

    let mut total_dn_per_atom = 0.0f64;
    let mut total_shuttle_s = 0.0f64;
    let mut slot_one_way_times: Vec<f64> = Vec::with_capacity(slots_segments.len());
    for segs in &slots_segments {
        let mut slot_one_way_s = 0.0f64;
        for terms in segs {
            let t_seg = opt_seg_time(terms);
            for &(dist_m, w_frac) in terms {
                if dist_m > 0.0 {
                    let dn = min_jerk_heating_array_averaged(gl_nodes, gl_weights, dist_m, t_seg, op.trap_freq_hz);
                    total_dn_per_atom += w_frac * (2.0 * dn);
                }
            }
            slot_one_way_s += t_seg;
        }
        slot_one_way_times.push(slot_one_way_s);
        total_shuttle_s += 2.0 * slot_one_way_s + RYDBERG_GATE_DURATION_S;
    }

    let round_time_s = total_shuttle_s + 2.0 * readout_time_s + reload_time_s;
    let p_heat = heating_error_from_phonons(total_dn_per_atom, op.trap_freq_hz);
    let p_idle = -(-round_time_s / op.t2_s).exp_m1();
    let p_trans = 1.0 - (1.0 - p_heat) * (1.0 - p_idle);
    let cycle_time_ms = (code.rounds_per_cycle as f64) * round_time_s * 1e3;
    let mean_t_us =
        (slot_one_way_times.iter().sum::<f64>() / (slot_one_way_times.len().max(1) as f64)) * 1e6;

    PhysicalAodTimingReport {
        schedule_mode: if dual_aod {
            "dual_crossed_aod_separated_lanes".into()
        } else {
            "single_crossed_aod_zero_crossing".into()
        },
        sequential_slots_per_round: slots_segments.len(),
        mean_slot_shuttle_time_us: mean_t_us,
        heating_phonons_per_atom_per_round: total_dn_per_atom,
        p_heat_per_round: p_heat,
        p_idle_per_round: p_idle,
        p_transport_per_round: p_trans,
        round_time_us: round_time_s * 1e6,
        cycle_time_ms,
        physical_clock_hz: 1000.0 / cycle_time_ms,
    }
}

fn check_sector_failure(h_check: &SparseModMatrix, dual_logicals: &[Vec<u8>], err_vec: &[u8]) -> bool {
    if h_check.mat_vec(err_vec).iter().any(|&v| v != 0) {
        return true;
    }
    let modulus = h_check.modulus;
    dual_logicals.iter().any(|l| dot_mod(l, err_vec, modulus) != 0)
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
    let n_data_epochs = if closed && extra_final_data_epoch { w_r + 1 } else { w_r };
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
    code: &CodeInstance,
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
        let mut anc_x_fault = vec![0u8; m_x];
        for r in 0..m_x {
            let row = &code.h_x.row_entries[r];
            let w = row.len();
            for step in 0..w {
                let q = row[step].0;
                if rng.next_unit() < p2q_eff {
                    let idx = 1 + rng.next_usize(15);
                    if (idx & 4) != 0 {
                        err_x[q] ^= 1;
                    }
                    if (idx & 8) != 0 {
                        err_z[q] ^= 1;
                        anc_x_fault[r] ^= 1;
                    }
                    if (idx & 2) != 0 {
                        anc_x_fault[r] ^= 1;
                    }
                    if (idx & 1) != 0 {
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
        let mut anc_z_fault = vec![0u8; m_z];
        for r in 0..m_z {
            let row = &code.h_z.row_entries[r];
            let w = row.len();
            for step in 0..w {
                let q = row[step].0;
                if rng.next_unit() < p2q_eff {
                    let idx = 1 + rng.next_usize(15);
                    if (idx & 1) != 0 {
                        err_x[q] ^= 1;
                        anc_z_fault[r] ^= 1;
                    }
                    if (idx & 2) != 0 {
                        err_z[q] ^= 1;
                    }
                    if (idx & 4) != 0 {
                        anc_z_fault[r] ^= 1;
                    }
                    if (idx & 8) != 0 {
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
        for q in 0..n {
            if rng.next_unit() < p_transport {
                let idx = 1 + rng.next_usize(8);
                err_x[q] = (err_x[q] + (idx % 3) as u8) % 3;
                err_z[q] = (err_z[q] + (idx / 3) as u8) % 3;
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
        let mut anc_x_fault = vec![0u8; m_x];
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
struct AodShootoutRow {
    regime_id: String,
    code_id: String,
    modulus: u8,
    n_data: usize,
    n_atoms_dedicated: usize,
    k_logical: usize,
    k_qubit_equiv: f64,
    rounds_per_cycle: usize,
    shots: usize,
    schedule_mode: String,
    timing: PhysicalAodTimingReport,
    hx_failures: usize,
    hz_failures: usize,
    joint_failures: usize,
    joint_p1_per_cycle: f64,
    joint_p1_wilson95_lo: f64,
    joint_p1_wilson95_hi: f64,
    joint_p1_one_sided_95_upper: f64,
    is_zero_failure_bound: bool,
    cycles_per_atom_dedicated: f64,
    lifetime_per_atom_dedicated_s: f64,
}

fn run_aod_shootout_row(
    code: &CodeInstance,
    op: &HardwareOperatingPoint,
    timing: PhysicalAodTimingReport,
    shots: usize,
    seed_stream: u64,
) -> AodShootoutRow {
    let modulus = code.modulus;
    let p2q_eff = op.p2q_qubit * if modulus == 3 { op.qutrit_gate_multiplier } else { 1.0 };
    let p_meas_eff = op.p_meas_qubit * if modulus == 3 { op.qutrit_meas_multiplier } else { 1.0 };
    let p_leak_eff = if modulus == 3 { op.p_leak_qutrit } else { 0.0 };
    let p_loss = op.p_loss_per_round;
    let erasure_prior = if modulus == 2 { 0.5 } else { 2.0 / 3.0 };

    let n = code.n_data;
    let m_x = code.m_x;
    let m_z = code.m_z;
    let cycles_per_shot = if code.single_shot { 4usize } else { 1usize };

    let p_data_prior_x = (0.75 * timing.p_transport_per_round
        + 0.5 * (code.w_x as f64) * p2q_eff
        + p_leak_eff)
        .clamp(1e-4, 0.35);
    let p_data_prior_z = (0.75 * timing.p_transport_per_round
        + 0.5 * (code.w_z as f64) * p2q_eff
        + p_leak_eff)
        .clamp(1e-4, 0.35);
    let p_meas_prior_x = (p_meas_eff + 0.45 * (code.w_x as f64) * p2q_eff).clamp(1e-4, 0.35);
    let p_meas_prior_z = (p_meas_eff + 0.45 * (code.w_z as f64) * p2q_eff).clamp(1e-4, 0.35);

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

    let shot_results: Vec<(bool, bool)> = (0..shots)
        .into_par_iter()
        .map(|tr| {
            let mut rng = DetRng::from_stream(
                0x4441_4f44_5348_4f54,
                seed_stream.wrapping_mul(100_000).wrapping_add(tr as u64),
            );
            let mut err_x = vec![0u8; n];
            let mut err_z = vec![0u8; n];
            let mut leaked = vec![0u8; n];

            if code.single_shot {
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
                    let (noisy_x, noisy_z, erased) = apply_joint_css_circuit_round(
                        code,
                        &mut err_x,
                        &mut err_z,
                        &mut leaked,
                        p2q_eff,
                        p_meas_eff,
                        timing.p_transport_per_round,
                        p_leak_eff,
                        p_loss,
                        &mut rng,
                    );
                    let meta_syn_x = mx_mat.mat_vec(&noisy_x);
                    let meta_dec_x = decode_bp_osd_any(mx_mat, &meta_syn_x, &meas_priors_x, 2, 16);
                    let mut rep_x = vec![0u8; m_x];
                    for s in 0..m_x {
                        rep_x[s] = noisy_x[s] ^ meta_dec_x.correction[s];
                    }
                    for q in 0..n {
                        aug_priors_x[q] = if erased[q] != 0 { erasure_prior } else { p_data_prior_z };
                    }
                    let dec_x = decode_bp_osd_any(hx_a, &rep_x, &aug_priors_x, 2, 20);
                    for q in 0..n {
                        err_z[q] ^= dec_x.correction[q];
                    }

                    let meta_syn_z = mz_mat.mat_vec(&noisy_z);
                    let meta_dec_z = decode_bp_osd_any(mz_mat, &meta_syn_z, &meas_priors_z, 2, 16);
                    let mut rep_z = vec![0u8; m_z];
                    for s in 0..m_z {
                        rep_z[s] = noisy_z[s] ^ meta_dec_z.correction[s];
                    }
                    for q in 0..n {
                        aug_priors_z[q] = if erased[q] != 0 { erasure_prior } else { p_data_prior_x };
                    }
                    let dec_z = decode_bp_osd_any(hz_a, &rep_z, &aug_priors_z, 2, 20);
                    for q in 0..n {
                        err_x[q] ^= dec_z.correction[q];
                    }
                }
                let fin_syn_x = code.h_x.mat_vec(&err_z);
                let fin_cx = decode_bp_osd_any(&code.h_x, &fin_syn_x, &vec![p_data_prior_z; n], 2, 24);
                for q in 0..n {
                    err_z[q] ^= fin_cx.correction[q];
                }
                let fin_syn_z = code.h_z.mat_vec(&err_x);
                let fin_cz = decode_bp_osd_any(&code.h_z, &fin_syn_z, &vec![p_data_prior_x; n], 2, 24);
                for q in 0..n {
                    err_x[q] ^= fin_cz.correction[q];
                }
            } else {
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
                        timing.p_transport_per_round,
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

                let decode_st = |h: &SparseModMatrix,
                                 round_syns: &[Vec<u8>],
                                 cache: &BTreeMap<(usize, bool, bool), SparseModMatrix>,
                                 extra_final: bool,
                                 p_dat: f64,
                                 p_ms: f64|
                 -> Vec<u8> {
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
                        let dec = decode_bp_osd_any(h_st, &win_syn, &priors, 2, 24);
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
                                        dets[start_r + r + 1][c] = (dets[start_r + r + 1][c] + mv) % 3;
                                    }
                                }
                            }
                        }
                        start_r += step_commit;
                    }
                    total_corr
                };

                let corr_z = decode_st(&code.h_x, &syns_x, &st_x_cache, true, p_data_prior_z, p_meas_prior_x);
                for q in 0..n {
                    err_z[q] = if modulus == 2 {
                        err_z[q] ^ corr_z[q]
                    } else {
                        (err_z[q] + 3 - corr_z[q]) % 3
                    };
                }
                let corr_x = decode_st(&code.h_z, &syns_z, &st_z_cache, false, p_data_prior_x, p_meas_prior_z);
                for q in 0..n {
                    err_x[q] = if modulus == 2 {
                        err_x[q] ^ corr_x[q]
                    } else {
                        (err_x[q] + 3 - corr_x[q]) % 3
                    };
                }
            }
            let hx_fail = check_sector_failure(&code.h_x, &code.logical_x, &err_z);
            let hz_fail = check_sector_failure(&code.h_z, &code.logical_z, &err_x);
            (hx_fail, hz_fail)
        })
        .collect();

    let hx_failures = shot_results.iter().filter(|&&(x, _)| x).count();
    let hz_failures = shot_results.iter().filter(|&&(_, z)| z).count();
    let joint_failures = shot_results.iter().filter(|&&(x, z)| x || z).count();

    let p_blk_shot = (joint_failures as f64) / (shots as f64);
    let p_blk_cyc = 1.0 - (1.0 - p_blk_shot).powf(1.0 / (cycles_per_shot as f64));
    let p1_cyc = per_logical_error_rate(p_blk_cyc, code.k_qubit_equiv);
    let (w_lo, w_hi) = wilson_interval_95(joint_failures, shots);
    let p1_w_lo = per_logical_error_rate(1.0 - (1.0 - w_lo).powf(1.0 / (cycles_per_shot as f64)), code.k_qubit_equiv);
    let p1_w_hi = per_logical_error_rate(1.0 - (1.0 - w_hi).powf(1.0 / (cycles_per_shot as f64)), code.k_qubit_equiv);
    let cp_up = clopper_pearson_one_sided_95_upper(joint_failures, shots);
    let p1_one_sided = per_logical_error_rate(1.0 - (1.0 - cp_up).powf(1.0 / (cycles_per_shot as f64)), code.k_qubit_equiv);

    let is_zero = joint_failures == 0;
    let p1_eff = if is_zero { p1_one_sided } else { p1_cyc };
    let cycles_per_atom = code.k_qubit_equiv / ((code.n_atoms_dedicated as f64) * p1_eff);
    let lifetime_s = cycles_per_atom * (timing.cycle_time_ms * 1e-3);

    AodShootoutRow {
        regime_id: op.regime_id.to_string(),
        code_id: code.id.clone(),
        modulus,
        n_data: n,
        n_atoms_dedicated: code.n_atoms_dedicated,
        k_logical: code.k_logical,
        k_qubit_equiv: code.k_qubit_equiv,
        rounds_per_cycle: code.rounds_per_cycle,
        shots,
        schedule_mode: timing.schedule_mode.clone(),
        timing,
        hx_failures,
        hz_failures,
        joint_failures,
        joint_p1_per_cycle: p1_cyc,
        joint_p1_wilson95_lo: p1_w_lo,
        joint_p1_wilson95_hi: p1_w_hi,
        joint_p1_one_sided_95_upper: p1_one_sided,
        is_zero_failure_bound: is_zero,
        cycles_per_atom_dedicated: cycles_per_atom,
        lifetime_per_atom_dedicated_s: lifetime_s,
    }
}

// =================================================================================================
// 7. EXACT MINIMUM-DISTANCE CERTIFICATION (2-ROW STERN ISD + DYNAMIC-DEGREE DISJOINT-PACKING BnB)
// =================================================================================================

fn find_min_weight_logical_stern2(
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
    let is_nontrivial = |v: &[u8]| -> bool {
        dual_logicals.iter().any(|l| dot_mod(l, v, modulus) != 0)
    };

    let mut best_wt = usize::MAX;
    let mut best_vec = vec![0u8; n];
    for row in &null_basis {
        let w0 = hamming_weight(row);
        if w0 > 0 && w0 < best_wt.saturating_add(6) && is_nontrivial(row) {
            let red = reduce_weight_by_stabilizers(row, h_stab, 6);
            let w = hamming_weight(&red);
            if w > 0 && (w < best_wt || (w == best_wt && red < best_vec)) && is_nontrivial(&red) {
                best_wt = w;
                best_vec = red;
            }
        }
    }

    if modulus == 2 {
        let n_words = n.div_ceil(64);
        let base_packed: Vec<Vec<u64>> = null_basis
            .iter()
            .map(|row| {
                let mut w = vec![0u64; n_words];
                for c in 0..n {
                    if row[c] != 0 {
                        w[c >> 6] |= 1u64 << (c & 63);
                    }
                }
                w
            })
            .collect();
        let dual_packed: Vec<Vec<u64>> = dual_logicals
            .iter()
            .map(|l| {
                let mut w = vec![0u64; n_words];
                for c in 0..n {
                    if l[c] != 0 {
                        w[c >> 6] |= 1u64 << (c & 63);
                    }
                }
                w
            })
            .collect();

        let par_res: Vec<(usize, Vec<u8>)> = (0..n_perms)
            .into_par_iter()
            .map(|p_idx| {
                let mut rng = DetRng::from_stream(0x5354_4552_4e33_4953 ^ seed, p_idx as u64);
                let mut perm: Vec<usize> = (0..n).collect();
                for i in (1..n).rev() {
                    let j = rng.next_usize(i + 1);
                    perm.swap(i, j);
                }
                let mut work = base_packed.clone();
                let mut piv_row = 0usize;
                for &col in &perm {
                    if piv_row >= dim_ker {
                        break;
                    }
                    let ww = col >> 6;
                    let mask = 1u64 << (col & 63);
                    let Some(found) = (piv_row..dim_ker).find(|&r| (work[r][ww] & mask) != 0) else {
                        continue;
                    };
                    if found != piv_row {
                        work.swap(piv_row, found);
                    }
                    let piv_v = work[piv_row].clone();
                    for r in 0..dim_ker {
                        if r != piv_row && (work[r][ww] & mask) != 0 {
                            for k in 0..n_words {
                                work[r][k] ^= piv_v[k];
                            }
                        }
                    }
                    piv_row += 1;
                }
                let mut local_wt = best_wt;
                let mut local_vec = best_vec.clone();
                let mut row_sig = vec![0u64; dim_ker];
                for r in 0..dim_ker {
                    let mut wt = 0usize;
                    for k in 0..n_words {
                        wt += work[r][k].count_ones() as usize;
                    }
                    let mut sig = 0u64;
                    for (li, dl) in dual_packed.iter().enumerate() {
                        let mut p = 0u32;
                        for k in 0..n_words {
                            p ^= (work[r][k] & dl[k]).count_ones();
                        }
                        if (p & 1) != 0 {
                            sig |= 1u64 << li;
                        }
                    }
                    row_sig[r] = sig;
                    if sig != 0 && wt < local_wt.saturating_add(4) {
                        let mut v = vec![0u8; n];
                        for c in 0..n {
                            if (work[r][c >> 6] & (1u64 << (c & 63))) != 0 {
                                v[c] = 1;
                            }
                        }
                        let red = reduce_weight_by_stabilizers(&v, h_stab, 6);
                        let rw = hamming_weight(&red);
                        if rw > 0 && (rw < local_wt || (rw == local_wt && red < local_vec)) && is_nontrivial(&red) {
                            local_wt = rw;
                            local_vec = red;
                        }
                    }
                }
                for r1 in 0..dim_ker {
                    let s1 = row_sig[r1];
                    let w1 = &work[r1];
                    for r2 in (r1 + 1)..dim_ker {
                        if (s1 ^ row_sig[r2]) == 0 {
                            continue;
                        }
                        let w2 = &work[r2];
                        let mut wt = 0usize;
                        for k in 0..n_words {
                            wt += (w1[k] ^ w2[k]).count_ones() as usize;
                        }
                        if wt < local_wt.saturating_add(2) {
                            let mut v = vec![0u8; n];
                            for c in 0..n {
                                if ((w1[c >> 6] ^ w2[c >> 6]) & (1u64 << (c & 63))) != 0 {
                                    v[c] = 1;
                                }
                            }
                            let red = reduce_weight_by_stabilizers(&v, h_stab, 6);
                            let rw = hamming_weight(&red);
                            if rw > 0 && (rw < local_wt || (rw == local_wt && red < local_vec)) && is_nontrivial(&red) {
                                local_wt = rw;
                                local_vec = red;
                            }
                        }
                    }
                }
                (local_wt, local_vec)
            })
            .collect();
        for (w, v) in par_res {
            if w < best_wt || (w == best_wt && v < best_vec) {
                best_wt = w;
                best_vec = v;
            }
        }
    } else {
        let par_res: Vec<(usize, Vec<u8>)> = (0..n_perms)
            .into_par_iter()
            .map(|p_idx| {
                let mut rng = DetRng::from_stream(0x5354_4552_4e33_4953 ^ seed, p_idx as u64);
                let mut perm: Vec<usize> = (0..n).collect();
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
                    if work[piv_row][col] == 2 {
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
                        for &j in &nz {
                            work[r][j] = (work[r][j] + 3 - ((f * piv_v[j]) % 3)) % 3;
                        }
                    }
                    piv_row += 1;
                }
                let mut local_wt = best_wt;
                let mut local_vec = best_vec.clone();
                let mut sigs: Vec<Vec<u8>> = Vec::with_capacity(dim_ker);
                for row in &work {
                    let sig: Vec<u8> = dual_logicals.iter().map(|l| dot_mod(l, row, 3)).collect();
                    let nontriv = sig.iter().any(|&x| x != 0);
                    sigs.push(sig);
                    if nontriv && hamming_weight(row) < local_wt.saturating_add(6) {
                        let red = reduce_weight_by_stabilizers(row, h_stab, 6);
                        let rw = hamming_weight(&red);
                        if rw > 0 && (rw < local_wt || (rw == local_wt && red < local_vec)) && is_nontrivial(&red) {
                            local_wt = rw;
                            local_vec = red;
                        }
                    }
                }
                let cur_cap = local_wt.min(36) + 12;
                let mut low_rows: Vec<usize> = (0..dim_ker)
                    .filter(|&r| hamming_weight(&work[r]) <= cur_cap)
                    .collect();
                low_rows.truncate(56);
                let mut comb = vec![0u8; n];
                for idx1 in 0..low_rows.len() {
                    let r1 = low_rows[idx1];
                    for idx2 in (idx1 + 1)..low_rows.len() {
                        let r2 = low_rows[idx2];
                        for scale in 1..=2u8 {
                            let nontriv = (0..dual_logicals.len())
                                .any(|li| (sigs[r1][li] + scale * sigs[r2][li]) % 3 != 0);
                            if !nontriv {
                                continue;
                            }
                            let mut wt = 0usize;
                            for j in 0..n {
                                let val = (work[r1][j] + scale * work[r2][j]) % 3;
                                comb[j] = val;
                                if val != 0 {
                                    wt += 1;
                                }
                            }
                            if wt < local_wt.saturating_add(4) {
                                let red = reduce_weight_by_stabilizers(&comb, h_stab, 6);
                                let rw = hamming_weight(&red);
                                if rw > 0 && (rw < local_wt || (rw == local_wt && red < local_vec)) && is_nontrivial(&red) {
                                    local_wt = rw;
                                    local_vec = red;
                                }
                            }
                        }
                    }
                }
                (local_wt, local_vec)
            })
            .collect();
        for (w, v) in par_res {
            if w < best_wt || (w == best_wt && v < best_vec) {
                best_wt = w;
                best_vec = v;
            }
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
    let mut rng = DetRng::from_stream(0x4455_414c_4241_5350, seed);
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

/// Dual-Logical-Constrained MRV Branch-and-Bound with:
/// - Sound Dynamic-Maximum-Unsatisfied-Degree Lower Bound (`ceil(unsat_h / max_dyn_deg)`),
/// - Sound Greedy Disjoint-Unsatisfied-Check Packing Lower Bound,
/// - Exact Unit-Propagation (`rem == 1`) & `rem_w == 1` Direct Closure Check.
fn exact_bnb_enhanced(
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
                    col_mark: Vec<u32>,
                    col_deg: Vec<u16>,
                    mark_epoch: u32,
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
                        let rem_w = self.target_w - cur_w;
                        let mut unsat_h = 0usize;
                        let mut unsat_total = 0usize;
                        let mut best_row = usize::MAX;
                        let mut best_rem = usize::MAX;
                        let mut unsat_rows: Vec<(usize, usize)> = Vec::new();

                        for &r in &self.active {
                            if self.syn[r] == 0 {
                                continue;
                            }
                            unsat_total += 1;
                            let mut rem = 0usize;
                            for &c in &self.row_cols[r] {
                                if self.assigned[c] == 0 {
                                    rem += 1;
                                }
                            }
                            if rem == 0 {
                                return false;
                            }
                            if r < self.m {
                                unsat_h += 1;
                                unsat_rows.push((rem, r));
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
                        if rem_w == 0 {
                            return false;
                        }
                        let static_lb = if unsat_h > 0 {
                            unsat_h.div_ceil(self.max_col_wt_h)
                        } else {
                            1
                        };
                        if static_lb > rem_w {
                            return false;
                        }

                        // Sound Dynamic-Maximum-Unsatisfied-Check-Degree Lower Bound:
                        // Each chosen unassigned column can touch at most `max_dyn_deg` currently
                        // unsatisfied H-checks, so `unsat_h <= rem_w * max_dyn_deg`.
                        if unsat_h > rem_w {
                            self.mark_epoch = self.mark_epoch.wrapping_add(1);
                            if self.mark_epoch == 0 {
                                self.col_mark.fill(0);
                                self.mark_epoch = 1;
                            }
                            let ep = self.mark_epoch;
                            let mut max_dyn_deg = 0usize;
                            for &(_, r) in &unsat_rows {
                                for &c in &self.row_cols[r] {
                                    if self.assigned[c] == 0 {
                                        if self.col_mark[c] != ep {
                                            self.col_mark[c] = ep;
                                            self.col_deg[c] = 1;
                                        } else {
                                            self.col_deg[c] += 1;
                                        }
                                        let d = self.col_deg[c] as usize;
                                        if d > max_dyn_deg {
                                            max_dyn_deg = d;
                                        }
                                    }
                                }
                            }
                            if max_dyn_deg == 0 || unsat_h.div_ceil(max_dyn_deg) > rem_w {
                                return false;
                            }

                            // Sound Greedy Disjoint-Unsatisfied-Check Packing Lower Bound
                            unsat_rows.sort_unstable_by_key(|&(rem, _)| rem);
                            self.mark_epoch = self.mark_epoch.wrapping_add(1);
                            if self.mark_epoch == 0 {
                                self.col_mark.fill(0);
                                self.mark_epoch = 1;
                            }
                            let ep2 = self.mark_epoch;
                            let mut indep = 0usize;
                            for &(_, r) in &unsat_rows {
                                let mut disj = true;
                                for &c in &self.row_cols[r] {
                                    if self.assigned[c] == 0 && self.col_mark[c] == ep2 {
                                        disj = false;
                                        break;
                                    }
                                }
                                if disj {
                                    indep += 1;
                                    if indep > rem_w {
                                        return false;
                                    }
                                    for &c in &self.row_cols[r] {
                                        if self.assigned[c] == 0 {
                                            self.col_mark[c] = ep2;
                                        }
                                    }
                                }
                            }
                        }

                        // Fast exact leaf closure when rem_w == 1
                        if rem_w == 1 {
                            let b_cols = &self.row_cols[best_row];
                            let b_vals = &self.row_vals[best_row];
                            for j in 0..b_cols.len() {
                                let q = b_cols[j];
                                if self.assigned[q] != 0 {
                                    continue;
                                }
                                let needed = (self.modulus - self.syn[best_row]) % self.modulus;
                                let forced = if self.modulus == 2 {
                                    1
                                } else {
                                    (needed * b_vals[j]) % 3
                                };
                                let saved_len = self.active.len();
                                self.toggle(q, forced);
                                let mut all_zero = true;
                                for &r in &self.active {
                                    if self.syn[r] != 0 {
                                        all_zero = false;
                                        break;
                                    }
                                }
                                if all_zero {
                                    self.found = Some(self.vec.clone());
                                    self.untoggle(q, forced);
                                    while self.active.len() > saved_len {
                                        let pop_r = self.active.pop().unwrap();
                                        self.in_active[pop_r] = 0;
                                    }
                                    return true;
                                }
                                self.untoggle(q, forced);
                                while self.active.len() > saved_len {
                                    let pop_r = self.active.pop().unwrap();
                                    self.in_active[pop_r] = 0;
                                }
                            }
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
                    col_mark: vec![0u32; n],
                    col_deg: vec![0u16; n],
                    mark_epoch: 1,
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
struct ExactDistanceSectorReport {
    sector: String,
    bnb_lb: usize,
    bnb_exhausted_up_to: usize,
    bnb_nodes: u64,
    stern2_isd_ub: usize,
    certified_ub: usize,
    exact_certified: bool,
    witness_weight: usize,
    witness_check_defects: usize,
    witness_dual_nonzero: bool,
    witness_support: Vec<(usize, u8)>,
}

#[derive(Clone, Debug, Serialize)]
struct ExactDistanceCodeReport {
    code_id: String,
    modulus: u8,
    n_data: usize,
    k_logical: usize,
    d_x: ExactDistanceSectorReport,
    d_z: ExactDistanceSectorReport,
    d_min_lb: usize,
    d_min_ub: usize,
    d_min_exact: bool,
    status_note: String,
}

fn certify_distance(
    code: &CodeInstance,
    dual_basis_perms: usize,
    stern_perms: usize,
    bnb_max_w: usize,
    bnb_budget_per_task: u64,
    seed_base: u64,
) -> ExactDistanceCodeReport {
    let red_lx = build_reduced_dual_basis(
        &code.logical_x,
        &code.h_x,
        &code.h_z,
        &code.logical_z,
        dual_basis_perms,
        seed_base + 1,
    );
    let red_lz = build_reduced_dual_basis(
        &code.logical_z,
        &code.h_z,
        &code.h_x,
        &code.logical_x,
        dual_basis_perms,
        seed_base + 2,
    );

    let (mut ub_x, mut wit_x) = find_min_weight_logical_stern2(
        &code.h_z,
        &code.h_x,
        &code.logical_z,
        stern_perms,
        seed_base + 3,
    );
    let stern_ub_x = ub_x;
    let (mut ub_z, mut wit_z) = find_min_weight_logical_stern2(
        &code.h_x,
        &code.h_z,
        &code.logical_x,
        stern_perms,
        seed_base + 4,
    );
    let stern_ub_z = ub_z;

    let bnb_x = exact_bnb_enhanced(
        &code.h_z,
        &red_lz,
        ub_x.saturating_sub(1).min(bnb_max_w),
        bnb_budget_per_task,
    );
    if let Some(ref wv) = bnb_x.found_witness {
        let w = hamming_weight(wv);
        if w < ub_x {
            ub_x = w;
            wit_x = wv.clone();
        }
    }

    let bnb_z = exact_bnb_enhanced(
        &code.h_x,
        &red_lx,
        ub_z.saturating_sub(1).min(bnb_max_w),
        bnb_budget_per_task,
    );
    if let Some(ref wv) = bnb_z.found_witness {
        let w = hamming_weight(wv);
        if w < ub_z {
            ub_z = w;
            wit_z = wv.clone();
        }
    }

    let mk = |sec: &str,
              h_chk: &SparseModMatrix,
              duals: &[Vec<u8>],
              bnb: &ExactBnbResult,
              stern_ub: usize,
              wit: &[u8],
              ub: usize|
     -> ExactDistanceSectorReport {
        let def = h_chk.mat_vec(wit).iter().filter(|&&v| v != 0).count();
        let nz = duals.iter().any(|l| dot_mod(l, wit, h_chk.modulus) != 0);
        assert_eq!(def, 0);
        assert!(nz);
        assert_eq!(hamming_weight(wit), ub);
        assert!(bnb.certified_lb <= ub);
        let supp: Vec<(usize, u8)> = wit
            .iter()
            .enumerate()
            .filter_map(|(i, &v)| if v != 0 { Some((i, v)) } else { None })
            .collect();
        ExactDistanceSectorReport {
            sector: sec.into(),
            bnb_lb: bnb.certified_lb,
            bnb_exhausted_up_to: bnb.exhausted_up_to,
            bnb_nodes: bnb.nodes_explored,
            stern2_isd_ub: stern_ub,
            certified_ub: ub,
            exact_certified: bnb.certified_lb == ub,
            witness_weight: supp.len(),
            witness_check_defects: def,
            witness_dual_nonzero: nz,
            witness_support: supp,
        }
    };

    let d_x = mk("d_X", &code.h_z, &code.logical_z, &bnb_x, stern_ub_x, &wit_x, ub_x);
    let d_z = mk("d_Z", &code.h_x, &code.logical_x, &bnb_z, stern_ub_z, &wit_z, ub_z);
    let d_min_lb = d_x.bnb_lb.min(d_z.bnb_lb);
    let d_min_ub = d_x.certified_ub.min(d_z.certified_ub);
    let exact = d_min_lb == d_min_ub;
    let status_note = if exact {
        format!("exact certified d = {d_min_ub} (d_lb == d_ub)")
    } else {
        format!(
            "deterministic bracket d in [{d_min_lb}, {d_min_ub}] (explicit verified logical codeword at weight {d_min_ub}; BnB exhausted up to weight {})",
            d_x.bnb_exhausted_up_to.min(d_z.bnb_exhausted_up_to)
        )
    };

    ExactDistanceCodeReport {
        code_id: code.id.clone(),
        modulus: code.modulus,
        n_data: code.n_data,
        k_logical: code.k_logical,
        d_x,
        d_z,
        d_min_lb,
        d_min_ub,
        d_min_exact: exact,
        status_note,
    }
}

// =================================================================================================
// 8. PART 2: QUANTITATIVE RS1 Z_3^B BULK-SPLIT 5D SU(5) PHENOMENOLOGY AUDIT
// =================================================================================================

/// Exact normalized IR-brane zero-mode fermion profile squared `f_c^2 = (1 - 2c) / (1 - eps^{1 - 2c})`.
fn rs1_fermion_ir_profile_sq(c: f64, eps: f64) -> f64 {
    let a = 1.0 - 2.0 * c;
    if a.abs() < 1e-10 {
        let ln_eps = eps.ln();
        // Limit as a -> 0 of a / (1 - exp(a * ln_eps)) = -1 / ln_eps
        -1.0 / ln_eps
    } else if a > 0.0 {
        a / (1.0 - eps.powf(a))
    } else {
        let p = -a;
        // (2c - 1) / (eps^{-(2c-1)} - 1) = (2c - 1) * eps^{2c-1} / (1 - eps^{2c-1})
        let ep = eps.powf(p);
        (p * ep) / (1.0 - ep)
    }
}

/// Exact analytic non-universal AdS_5 KK gauge overlap integral `I_c - I_UV` for `Z -> b_L bbar_L`:
/// `I_c - I_UV = int_eps^1 w_c(u) [ (u^2 / 2) * (L + ln(u) - 1/2) ] du`.
fn rs1_nonuniversal_zbbl_integral_analytic(c: f64, l_warp: f64, eps: f64) -> f64 {
    let f_sq = rs1_fermion_ir_profile_sq(c, eps);
    let p = 3.0 - 2.0 * c;
    // int_eps^1 u^{2 - 2c} du = (1 - eps^p) / p
    let int_u2 = (1.0 - eps.powf(p)) / p;
    // int_eps^1 u^{2 - 2c} ln(u) du = -(1 - eps^p) / p^2 - eps^p * ln(eps) / p
    let int_u2_ln = -(1.0 - eps.powf(p)) / (p * p) - eps.powf(p) * eps.ln() / p;
    f_sq * (0.5 * (l_warp - 0.5) * int_u2 + 0.5 * int_u2_ln)
}

/// Independent composite 16-point Gauss-Legendre numerical check of `I_c - I_UV` in smooth
/// log-warped coordinate `y = -ln(u) in [0, L]` (`u = e^{-y}`), eliminating the `ln(u)` endpoint singularity.
fn rs1_nonuniversal_zbbl_integral_gl16(
    gl_nodes: &[f64; 16],
    gl_weights: &[f64; 16],
    c: f64,
    l_warp: f64,
    eps: f64,
) -> f64 {
    let p = 3.0 - 2.0 * c;
    let f_sq = rs1_fermion_ir_profile_sq(c, eps);
    let n_panels = 4usize;
    let dy = l_warp / (n_panels as f64);
    let mut acc = 0.0;
    for panel in 0..n_panels {
        let a = (panel as f64) * dy;
        let b = a + dy;
        let half = 0.5 * (b - a);
        let mid = 0.5 * (a + b);
        for i in 0..16 {
            let y = mid + half * gl_nodes[i];
            let integrand = (-p * y).exp() * 0.5 * (l_warp - y - 0.5);
            acc += half * gl_weights[i] * f_sq * integrand;
        }
    }
    acc
}

/// Exact analytic leading-L double-integral profile factor `R_4(c_Q, c_d)` for KK-gluon `C_4^K`:
/// `R_4(c_1, c_2) = (3 - c_1 - c_2) / [ (3 - 2 c_1) (3 - 2 c_2) (4 - 2 c_1 - 2 c_2) ]`
/// (exact value of `int_0^1 int_0^1 u^{-2 c_1} v^{-2 c_2} (min(u, v)^2 / 2) du dv`).
fn rs1_kaon_r4_profile_factor_analytic(c1: f64, c2: f64) -> f64 {
    let p1 = 3.0 - 2.0 * c1;
    let p2 = 3.0 - 2.0 * c2;
    let p12 = 4.0 - 2.0 * c1 - 2.0 * c2;
    assert!(p1 > 0.0 && p2 > 0.0 && p12 > 0.0);
    (3.0 - c1 - c2) / (p1 * p2 * p12)
}

/// Independent genuine 2D tensor-product composite Gauss-Legendre numerical check of `R_4(c_1, c_2)`
/// directly integrating `u^{-2 c_1} v^{-2 c_2} (min(u, v)^2 / 2)` over `(u, v) in (0, 1]^2` without
/// algebraic pre-factoring. Splitting at the diagonal `u = v` in smooth log-warped coordinates
/// `y_1 = -ln(u), y_2 = -ln(v) in [0, inf)`:
/// - Triangle A (`0 < u < v <= 1`, `y_2 = s * y_1`, `s in [0, 1]`):
///   `int_0^inf dy_1 int_0^1 ds (0.5 * y_1) * exp((2 c_1 - 3) y_1 + (2 c_2 - 1) s y_1)`
/// - Triangle B (`0 < v < u <= 1`, `y_1 = s * y_2`, `s in [0, 1]`):
///   `int_0^inf dy_2 int_0^1 ds (0.5 * y_2) * exp((2 c_1 - 1) s y_2 + (2 c_2 - 3) y_2)`
fn rs1_kaon_r4_profile_factor_2d_gl16(
    gl_nodes: &[f64; 16],
    gl_weights: &[f64; 16],
    c1: f64,
    c2: f64,
) -> f64 {
    let integrate_triangle = |alpha_outer: f64, alpha_inner: f64, min_decay_rate: f64| -> f64 {
        let y_max = 45.0 / min_decay_rate;
        let n_y_panels = 6usize;
        let n_s_panels = 2usize;
        let dy = y_max / (n_y_panels as f64);
        let ds = 1.0 / (n_s_panels as f64);
        let mut acc = 0.0;
        for py in 0..n_y_panels {
            let ya = (py as f64) * dy;
            let yb = ya + dy;
            let hy = 0.5 * (yb - ya);
            let my = 0.5 * (ya + yb);
            for iy in 0..16 {
                let y = my + hy * gl_nodes[iy];
                let wy = hy * gl_weights[iy];
                let mut inner_acc = 0.0;
                for ps in 0..n_s_panels {
                    let sa = (ps as f64) * ds;
                    let sb = sa + ds;
                    let hs = 0.5 * (sb - sa);
                    let ms = 0.5 * (sa + sb);
                    for is in 0..16 {
                        let s = ms + hs * gl_nodes[is];
                        let ws = hs * gl_weights[is];
                        let exponent = alpha_outer * y + alpha_inner * s * y;
                        inner_acc += ws * 0.5 * y * exponent.exp();
                    }
                }
                acc += wy * inner_acc;
            }
        }
        acc
    };
    let p1 = 3.0 - 2.0 * c1;
    let p2 = 3.0 - 2.0 * c2;
    let p12 = 4.0 - 2.0 * c1 - 2.0 * c2;
    let tri_a = integrate_triangle(2.0 * c1 - 3.0, 2.0 * c2 - 1.0, p1.min(p12));
    let tri_b = integrate_triangle(2.0 * c2 - 3.0, 2.0 * c1 - 1.0, p2.min(p12));
    tri_a + tri_b
}

/// Exact Bessel function `J_nu(x)` via convergent power series for small/moderate `x <= 12`.
fn bessel_j_real_order(nu: f64, x: f64) -> f64 {
    // Gamma(nu + 1) via Lanczos approximation (accurate to ~1e-15 for nu > -0.5)
    fn gamma_lanczos(z: f64) -> f64 {
        const COEFFS: [f64; 9] = [
            0.999_999_999_999_809_9,
            676.520_368_121_885_1,
            -1_259.139_216_722_402_8,
            771.323_428_777_653_1,
            -176.615_029_162_140_6,
            12.507_343_278_686_905,
            -0.138_571_095_265_720_12,
            9.984_369_578_019_572e-6,
            1.505_632_735_149_311_6e-7,
        ];
        if z < 0.5 {
            PI / ((PI * z).sin() * gamma_lanczos(1.0 - z))
        } else {
            let zm1 = z - 1.0;
            let mut x_acc = COEFFS[0];
            for (i, &c) in COEFFS.iter().enumerate().skip(1) {
                x_acc += c / (zm1 + (i as f64));
            }
            let t = zm1 + 7.5;
            (2.0 * PI).sqrt() * t.powf(zm1 + 0.5) * (-t).exp() * x_acc
        }
    }

    let half_x = 0.5 * x;
    let half_x2 = half_x * half_x;
    let mut term = half_x.powf(nu) / gamma_lanczos(nu + 1.0);
    let mut sum = term;
    for k in 1..=64 {
        let kf = k as f64;
        term *= -half_x2 / (kf * (nu + kf));
        sum += term;
        if term.abs() < 1e-16 * sum.abs().max(1e-30) {
            break;
        }
    }
    sum
}

/// First positive root of `J_{c - 1/2}(x) = 0` for `(-,+)` bulk-split exotic KK fermions (`c >= 0`).
fn first_bessel_zero_exotic_fermion(c: f64) -> f64 {
    let nu = c - 0.5;
    let mut lo = 0.5f64;
    let mut hi = 1.0f64;
    let f_lo = bessel_j_real_order(nu, lo);
    while bessel_j_real_order(nu, hi) * f_lo > 0.0 && hi < 12.0 {
        lo = hi;
        hi += 0.25;
    }
    for _ in 0..64 {
        let mid = 0.5 * (lo + hi);
        if bessel_j_real_order(nu, lo) * bessel_j_real_order(nu, mid) <= 0.0 {
            hi = mid;
        } else {
            lo = mid;
        }
    }
    0.5 * (lo + hi)
}

fn ewpt_st_delta_chi2(s: f64, t: f64) -> f64 {
    let ds = (s - PDG_S_OBS) / PDG_S_SIGMA;
    let dt = (t - PDG_T_OBS) / PDG_T_SIGMA;
    (ds * ds - 2.0 * PDG_ST_RHO * ds * dt + dt * dt) / (1.0 - PDG_ST_RHO * PDG_ST_RHO)
}

#[derive(Clone, Debug, Serialize)]
struct Rs1MkkScanPoint {
    label: String,
    m_kk_tev: f64,
    l_warp: f64,
    m_kk_gluon_pp_tev: f64,
    m_kk_xy_mp_tev: f64,
    m_kk_graviton_tev: f64,
    s_rs1_tree: f64,
    t_bare_tree: f64,
    t_custodial_tree: f64,
    delta_chi2_bare_st: f64,
    delta_chi2_custodial_tree_st: f64,
    delta_chi2_custodial_with_1loop_dt005: f64,
    passes_bare_st_95cl: bool,
    passes_custodial_tree_st_95cl: bool,
    passes_custodial_1loop_st_95cl: bool,
    delta_gbl_over_gbl_bare_c7_24: f64,
    delta_gbl_over_gbl_bare_c0: f64,
    delta_gbl_over_gbl_custodial_plr: f64,
    passes_zbbl_bare_c7_24: bool,
    passes_zbbl_bare_c0: bool,
    passes_zbbl_custodial_plr: bool,
    im_c4k_anarchic_y3_tev_inv2: f64,
    im_c4k_anarchic_y1_tev_inv2: f64,
    im_c4k_split10_p11_anarchic_phase_tev_inv2: f64,
    ratio_epsk_anarchic_y3_to_bound: f64,
    ratio_epsk_anarchic_y1_to_bound: f64,
    ratio_epsk_split10_p11_to_bound: f64,
    passes_epsk_anarchic_y3: bool,
    passes_epsk_anarchic_y1: bool,
    passes_epsk_split10_p11_anarchic: bool,
    required_flavor_alignment_suppression_y3: f64,
    passes_lhc_kk_gluon_5p5_tev: bool,
    passes_lhc_kk_graviton_4p8_tev: bool,
    nda_5d_gauge_loop_su5: f64,
    nda_5d_lambda_over_k_su5: f64,
    nda_5d_n_kk_below_m5: f64,
    lightest_z3b_exotic_mass_tev: f64,
    passes_all_custodial_anarchic_y3_simultaneously: bool,
}

#[derive(Clone, Debug, Serialize)]
struct Z3BExoticSpectrumRow {
    bulk_multiplet: String,
    exotic_mp_states: String,
    c_3rd_gen: f64,
    z9_charge_3b_mod_9: i32,
    bessel_root_x1: f64,
    mass_at_mkk_3p46_tev: f64,
    is_color_singlet_or_colored: String,
    stable_if_lightest_under_exact_z3b: bool,
}

#[derive(Clone, Debug, Serialize)]
struct Rs1PhenomenologyAuditReport {
    baseline_l5: usize,
    baseline_m_kk_tev: f64,
    baseline_k_pi_r: f64,
    dual_method_zbbl_integral_max_rel_err: f64,
    dual_method_r4_integral_max_rel_err: f64,
    utfit_im_c4k_bound_tev_inv2: f64,
    min_m_kk_bare_st_95cl_tev: f64,
    min_m_kk_custodial_s_alone_95cl_tev: f64,
    min_m_kk_custodial_st_tree_95cl_tev: f64,
    min_m_kk_zbbl_bare_c0_tev: f64,
    min_m_kk_lhc_kk_gluon_tev: f64,
    min_m_kk_epsk_anarchic_y3_tev: f64,
    min_m_kk_epsk_anarchic_y1_tev: f64,
    min_m_kk_epsk_split10_p11_anarchic_tev: f64,
    min_m_kk_simultaneous_custodial_anarchic_y3_tev: f64,
    required_flavor_alignment_at_3p46_tev_y3: f64,
    max_reheating_temp_if_charged_lzp_gev: f64,
    scan_points: Vec<Rs1MkkScanPoint>,
    z3b_exotic_spectrum_at_3p46_tev: Vec<Z3BExoticSpectrumRow>,
    candid_verdict_at_3p46_tev: Vec<String>,
}

fn eval_rs1_mkk_point(
    label: &str,
    m_kk_tev: f64,
    k_uv_gev: f64,
) -> Rs1MkkScanPoint {
    let m_kk_gev = m_kk_tev * 1e3;
    let l_warp = (k_uv_gev / m_kk_gev).ln();
    let eps = (-l_warp).exp();
    let v_tev = V_EW_GEV * 1e-3;
    let mz_tev = M_Z_GEV * 1e-3;
    let m_kk2 = m_kk_tev * m_kk_tev;

    // 1. Oblique S and T (exact AdS_5 Neumann Green's function)
    let s_rs1_tree = (2.0 * PI * v_tev * v_tev / m_kk2) * (1.0 - 1.0 / l_warp);
    let t_bare_tree = (PI * v_tev * v_tev / (2.0 * COS2_TW_Z * m_kk2))
        * (l_warp - 1.0 + 1.0 / (2.0 * l_warp));
    let t_custodial_tree = 0.0;

    let dchi2_bare = ewpt_st_delta_chi2(s_rs1_tree, t_bare_tree);
    let dchi2_cust_tree = ewpt_st_delta_chi2(s_rs1_tree, t_custodial_tree);
    let dchi2_cust_1loop = ewpt_st_delta_chi2(s_rs1_tree, 0.05);

    // 2. Z -> b_L bbar_L non-universal shift (bare negative shift vs P_LR custodial = 0)
    let i_c7_24 = rs1_nonuniversal_zbbl_integral_analytic(7.0 / 24.0, l_warp, eps);
    let i_c0 = rs1_nonuniversal_zbbl_integral_analytic(0.0, l_warp, eps);
    let dgbl_bare_c7_24 = -(mz_tev * mz_tev / m_kk2) * i_c7_24;
    let dgbl_bare_c0 = -(mz_tev * mz_tev / m_kk2) * i_c0;
    let dgbl_cust = 0.0;

    // 3. Minimal RS1 Kaon Mixing eps_K (tree-level KK-gluon Q_4 Wilson coefficient)
    let gs2 = 4.0 * PI * ALPHA_S_AT_3_5_TEV;
    // Standard anarchic RS1 identity: f_{Q1} f_{Q2} f_{d1} f_{d2} = 2 m_d m_s / (v^2 Y_*^2)
    let f_prod_y1 = (2.0 * M_D_AT_3_5_TEV_GEV * M_S_AT_3_5_TEV_GEV) / (V_EW_GEV * V_EW_GEV);
    let f_prod_y3 = f_prod_y1 / 9.0;
    // Exact profile factor R_4(c_Q, c_d) using our Z_3^B SPLIT10_P11 1st/2nd-gen charges:
    // c_Q = (15/24 + 13/24)/2 = 14/24, c_d = (15/24 + 15/24)/2 = 15/24
    let r4_factor = rs1_kaon_r4_profile_factor_analytic(14.0 / 24.0, 15.0 / 24.0);
    let anarchic_cp_phase = 0.5; // O(1) generic CP phase Im((U_L*)_12 (U_R)_12)
    let im_c4k_y3 = (gs2 / m_kk2) * l_warp * r4_factor * f_prod_y3 * anarchic_cp_phase;
    let im_c4k_y1 = (gs2 / m_kk2) * l_warp * r4_factor * f_prod_y1 * anarchic_cp_phase;

    // Actual Z_3^B SPLIT10_P11_UNIF_SAFE bulk profile product:
    // c_{Q1} = 15/24, c_{Q2} = 13/24, c_{d1} = 15/24, c_{d2} = 15/24
    let fq1 = rs1_fermion_ir_profile_sq(15.0 / 24.0, eps).sqrt();
    let fq2 = rs1_fermion_ir_profile_sq(13.0 / 24.0, eps).sqrt();
    let fd1 = rs1_fermion_ir_profile_sq(15.0 / 24.0, eps).sqrt();
    let fd2 = rs1_fermion_ir_profile_sq(15.0 / 24.0, eps).sqrt();
    let f_prod_p11 = fq1 * fq2 * fd1 * fd2;
    let im_c4k_p11 = (gs2 / m_kk2) * l_warp * r4_factor * f_prod_p11 * anarchic_cp_phase;

    let ratio_y3 = im_c4k_y3 / UTFIT_IM_C4K_BOUND_TEV_INV2;
    let ratio_y1 = im_c4k_y1 / UTFIT_IM_C4K_BOUND_TEV_INV2;
    let ratio_p11 = im_c4k_p11 / UTFIT_IM_C4K_BOUND_TEV_INV2;

    // 4. LHC KK-gluon & KK-graviton masses
    let m_g1 = KK_GLUON_ROOT_PP * m_kk_tev;
    let m_xy1 = KK_XY_ROOT_MP * m_kk_tev;
    let m_grav1 = KK_GRAVITON_ROOT * m_kk_tev;

    // 5. 5D NDA perturbativity for SU(5) (N_c = 5)
    let g4_su5_sq = 4.0 * PI / ALPHA_UNIF_INV;
    let g5_sq_k = g4_su5_sq * l_warp;
    let nda_5d_loop = (5.0 * g5_sq_k) / (24.0 * PI * PI * PI);
    let nda_lambda_over_k = 1.0 / nda_5d_loop;
    let n_kk_below_m5 = LAMBDA_UV_OVER_K / PI;

    // 6. Lightest (-,+) Z_3^B exotic mode (10_u at c_{u3} = 5/24 in SPLIT10_P11_UNIF_SAFE)
    let x1_u3 = first_bessel_zero_exotic_fermion(5.0 / 24.0);
    let m_exotic_min = x1_u3 * m_kk_tev;

    let pass_bare_st = dchi2_bare <= CHI2_95_2DOF;
    let pass_cust_tree_st = dchi2_cust_tree <= CHI2_95_2DOF;
    let pass_cust_1loop_st = dchi2_cust_1loop <= CHI2_95_2DOF;
    let pass_zbbl_c7_24 = dgbl_bare_c7_24.abs() <= LEP_DELTA_GBL_95_BOUND;
    let pass_zbbl_c0 = dgbl_bare_c0.abs() <= LEP_DELTA_GBL_95_BOUND;
    let pass_epsk_y3 = ratio_y3 <= 1.0;
    let pass_epsk_y1 = ratio_y1 <= 1.0;
    let pass_epsk_p11 = ratio_p11 <= 1.0;
    let pass_lhc_g = m_g1 >= LHC_KK_GLUON_FLOOR_TEV;
    let pass_lhc_grav = m_grav1 >= LHC_KK_GRAVITON_FLOOR_TEV;

    let pass_all_cust_y3 = pass_cust_1loop_st && pass_epsk_y3 && pass_lhc_g && pass_lhc_grav;

    Rs1MkkScanPoint {
        label: label.into(),
        m_kk_tev,
        l_warp,
        m_kk_gluon_pp_tev: m_g1,
        m_kk_xy_mp_tev: m_xy1,
        m_kk_graviton_tev: m_grav1,
        s_rs1_tree,
        t_bare_tree,
        t_custodial_tree,
        delta_chi2_bare_st: dchi2_bare,
        delta_chi2_custodial_tree_st: dchi2_cust_tree,
        delta_chi2_custodial_with_1loop_dt005: dchi2_cust_1loop,
        passes_bare_st_95cl: pass_bare_st,
        passes_custodial_tree_st_95cl: pass_cust_tree_st,
        passes_custodial_1loop_st_95cl: pass_cust_1loop_st,
        delta_gbl_over_gbl_bare_c7_24: dgbl_bare_c7_24,
        delta_gbl_over_gbl_bare_c0: dgbl_bare_c0,
        delta_gbl_over_gbl_custodial_plr: dgbl_cust,
        passes_zbbl_bare_c7_24: pass_zbbl_c7_24,
        passes_zbbl_bare_c0: pass_zbbl_c0,
        passes_zbbl_custodial_plr: true,
        im_c4k_anarchic_y3_tev_inv2: im_c4k_y3,
        im_c4k_anarchic_y1_tev_inv2: im_c4k_y1,
        im_c4k_split10_p11_anarchic_phase_tev_inv2: im_c4k_p11,
        ratio_epsk_anarchic_y3_to_bound: ratio_y3,
        ratio_epsk_anarchic_y1_to_bound: ratio_y1,
        ratio_epsk_split10_p11_to_bound: ratio_p11,
        passes_epsk_anarchic_y3: pass_epsk_y3,
        passes_epsk_anarchic_y1: pass_epsk_y1,
        passes_epsk_split10_p11_anarchic: pass_epsk_p11,
        required_flavor_alignment_suppression_y3: ratio_y3.max(1.0),
        passes_lhc_kk_gluon_5p5_tev: pass_lhc_g,
        passes_lhc_kk_graviton_4p8_tev: pass_lhc_grav,
        nda_5d_gauge_loop_su5: nda_5d_loop,
        nda_5d_lambda_over_k_su5: nda_lambda_over_k,
        nda_5d_n_kk_below_m5: n_kk_below_m5,
        lightest_z3b_exotic_mass_tev: m_exotic_min,
        passes_all_custodial_anarchic_y3_simultaneously: pass_all_cust_y3,
    }
}

fn run_rs1_phenomenology_audit(
    gl_nodes: &[f64; 16],
    gl_weights: &[f64; 16],
) -> Rs1PhenomenologyAuditReport {
    let phi = 0.5 * (1.0 + 5.0_f64.sqrt());
    let q_warp = phi * phi;
    let k_pi_r34 = (UNIFICATION_DEPTH_L5 as f64) * q_warp.ln();
    let eps34 = (-k_pi_r34).exp();
    let m_pl_red = M_PL_FULL_GEV / (8.0 * PI).sqrt();
    let k_uv_gev = PERTURBATIVE_CURVATURE_FRAC * m_pl_red;
    let m_kk_34_tev = (k_uv_gev * eps34) * 1e-3;

    // Dual-method check: exact analytic vs 16-pt Gauss-Legendre on Z->bb and R_4(c_Q, c_d)
    let mut max_rel_zbbl = 0.0f64;
    for &c in &[0.0, 5.0 / 24.0, 7.0 / 24.0, 12.0 / 24.0, 15.0 / 24.0] {
        let a = rs1_nonuniversal_zbbl_integral_analytic(c, k_pi_r34, eps34);
        let g = rs1_nonuniversal_zbbl_integral_gl16(gl_nodes, gl_weights, c, k_pi_r34, eps34);
        let re = (a - g).abs() / a.abs().max(1e-15);
        if re > max_rel_zbbl {
            max_rel_zbbl = re;
        }
    }
    let mut max_rel_r4 = 0.0f64;
    for &(c1, c2) in &[(14.0 / 24.0, 15.0 / 24.0), (0.5, 0.5), (0.25, 0.625)] {
        let a = rs1_kaon_r4_profile_factor_analytic(c1, c2);
        let g = rs1_kaon_r4_profile_factor_2d_gl16(gl_nodes, gl_weights, c1, c2);
        let re = (a - g).abs() / a.abs().max(1e-15);
        if re > max_rel_r4 {
            max_rel_r4 = re;
        }
    }
    assert!(max_rel_zbbl < 1e-11, "Analytic vs GL16 Z->bb mismatch: {max_rel_zbbl}");
    assert!(max_rel_r4 < 1e-11, "Analytic vs 2D GL16 R_4 mismatch: {max_rel_r4}");

    let scan_grid: Vec<(&str, f64)> = vec![
        ("L5_34_baseline_3p46TeV", m_kk_34_tev),
        ("scan_5p0TeV", 5.0),
        ("scan_7p5TeV", 7.5),
        ("scan_10p0TeV", 10.0),
        ("scan_12p0TeV", 12.0),
        ("scan_15p0TeV", 15.0),
        ("scan_20p0TeV", 20.0),
        ("scan_25p0TeV", 25.0),
    ];
    let scan_points: Vec<Rs1MkkScanPoint> = scan_grid
        .iter()
        .map(|&(lbl, m)| eval_rs1_mkk_point(lbl, m, k_uv_gev))
        .collect();

    // Solve exact minimum M_KK thresholds via bisection on each individual bound
    let bisect_min_mkk = |pred: &dyn Fn(f64) -> bool| -> f64 {
        let mut lo = 0.5f64;
        let mut hi = 60.0f64;
        while !pred(hi) && hi < 1.0e6 {
            hi *= 2.0;
        }
        assert!(pred(hi), "upper bracket must satisfy predicate");
        for _ in 0..70 {
            let mid = 0.5 * (lo + hi);
            if pred(mid) {
                hi = mid;
            } else {
                lo = mid;
            }
        }
        hi
    };

    let min_mkk_bare_t = bisect_min_mkk(&|m| {
        let p = eval_rs1_mkk_point("", m, k_uv_gev);
        p.passes_bare_st_95cl
    });
    let min_mkk_cust_s_alone = bisect_min_mkk(&|m| {
        let p = eval_rs1_mkk_point("", m, k_uv_gev);
        // Uncorrelated 95% CL upper edge of S: S <= PDG_S_OBS + 1.96 * PDG_S_SIGMA = +0.1272
        p.s_rs1_tree <= PDG_S_OBS + WILSON_Z95 * PDG_S_SIGMA
    });
    let min_mkk_cust_st_tree = bisect_min_mkk(&|m| {
        let p = eval_rs1_mkk_point("", m, k_uv_gev);
        p.passes_custodial_tree_st_95cl
    });
    let min_mkk_zbbl_bare_c0 = bisect_min_mkk(&|m| {
        let p = eval_rs1_mkk_point("", m, k_uv_gev);
        p.passes_zbbl_bare_c0
    });
    let min_mkk_lhc_g = LHC_KK_GLUON_FLOOR_TEV / KK_GLUON_ROOT_PP;
    let min_mkk_epsk_y3 = bisect_min_mkk(&|m| {
        let p = eval_rs1_mkk_point("", m, k_uv_gev);
        p.passes_epsk_anarchic_y3
    });
    let min_mkk_epsk_y1 = bisect_min_mkk(&|m| {
        let p = eval_rs1_mkk_point("", m, k_uv_gev);
        p.passes_epsk_anarchic_y1
    });
    let min_mkk_epsk_p11 = bisect_min_mkk(&|m| {
        let p = eval_rs1_mkk_point("", m, k_uv_gev);
        p.passes_epsk_split10_p11_anarchic
    });
    let min_mkk_simul_cust_y3 = bisect_min_mkk(&|m| {
        let p = eval_rs1_mkk_point("", m, k_uv_gev);
        p.passes_all_custodial_anarchic_y3_simultaneously
    });

    // Exotic (-,+) Z_3^B bulk-split spectrum at M_KK = 3.46 TeV (SPLIT10_P11_UNIF_SAFE 3rd-gen c values)
    let exotic_specs: [(&str, &str, f64, i32, &str); 5] = [
        ("10_u", "Q'=(3,2)_{+1/6}, e^{c'}=(1,1)_{+1}", 5.0 / 24.0, 8, "colored+charged (3B=-1 mod 9)"),
        ("10_Q", "u^{c'}=(3bar,1)_{-2/3}, e^{c'}=(1,1)_{+1}", 7.0 / 24.0, 1, "colored+charged (3B=+1 mod 9)"),
        ("10_e", "Q''=(3,2)_{+1/6}, u^{c''}=(3bar,1)_{-2/3}", 12.0 / 24.0, 0, "colored baryon-neutral (3B=0 mod 9)"),
        ("5bar_d", "L'=(1,2)_{-1/2} (contains neutral nu_L')", 14.0 / 24.0, 8, "color-singlet doublet with neutral component (3B=-1 mod 9)"),
        ("5bar_L", "d^{c'}=(3bar,1)_{+1/3}", 14.0 / 24.0, 0, "colored baryon-neutral (3B=0 mod 9)"),
    ];
    let mut z3b_exotic_spectrum: Vec<Z3BExoticSpectrumRow> = Vec::with_capacity(5);
    for &(mult, states, c_val, z9, kind) in &exotic_specs {
        let x1 = first_bessel_zero_exotic_fermion(c_val);
        z3b_exotic_spectrum.push(Z3BExoticSpectrumRow {
            bulk_multiplet: mult.into(),
            exotic_mp_states: states.into(),
            c_3rd_gen: c_val,
            z9_charge_3b_mod_9: z9,
            bessel_root_x1: x1,
            mass_at_mkk_3p46_tev: x1 * m_kk_34_tev,
            is_color_singlet_or_colored: kind.into(),
            stable_if_lightest_under_exact_z3b: true,
        });
    }

    let base_pt = &scan_points[0];
    let max_t_rh_gev = (base_pt.lightest_z3b_exotic_mass_tev * 1e3) / 30.0;

    let candid_verdict = vec![
        format!(
            "PASS at M_KK=3.46 TeV: LHC Run-2/Run-3 KK-gluon (m_1^(+,+)={:.2} TeV >= 5.5 TeV) and KK-graviton ({:.2} TeV >= 4.8 TeV), Z_3^B proton stability (tau_p = infinity), 5D SU(5) gauge NDA (Lambda_NDA = {:.2} k > M_5 = 2.656 k).",
            base_pt.m_kk_gluon_pp_tev, base_pt.m_kk_graviton_tev, base_pt.nda_5d_lambda_over_k_su5
        ),
        format!(
            "FALSIFIED at M_KK=3.46 TeV: Bare non-custodial RS1 fails PDG 2024 EWPT catastrophically (T_bare = {:.3}, Delta chi^2 = {:.1} >> 5.99; requires M_KK >= {:.2} TeV) and bare Z->b_L bbar_L fails for c_Q3 = 0 (delta g_bL/g_bL = {:.2e}, |delta g_bL/g_bL| > 2.5e-3).",
            base_pt.t_bare_tree, base_pt.delta_chi2_bare_st, min_mkk_bare_t, base_pt.delta_gbl_over_gbl_bare_c0
        ),
        format!(
            "SUBTLETY at M_KK=3.46 TeV: Custodial SO(5) x U(1)_X (P_LR) zeroes T_tree and delta g_bL identically and passes uncorrelated S (S = {:.4} <= 0.127), but in the strongly correlated (rho=0.92) 2D (S,T) ellipse pure (S={:.4}, T=0) sits at Delta chi^2 = {:.2} > 5.99 (requiring either small positive 1-loop top-KK Delta T ~ +0.05 giving Delta chi^2 = {:.2} PASS, or M_KK >= {:.2} TeV for strict T=0).",
            base_pt.s_rs1_tree, base_pt.s_rs1_tree, base_pt.delta_chi2_custodial_tree_st, base_pt.delta_chi2_custodial_with_1loop_dt005, min_mkk_cust_st_tree
        ),
        format!(
            "FALSIFIED at M_KK=3.46 TeV WITHOUT FLAVOR ALIGNMENT: Minimal anarchic RS1 kaon mixing eps_K exceeds the UTfit bound by {:.2}x even at Y_* = 3 ({:.2}x at Y_* = 1), requiring EITHER M_KK >= {:.2} TeV (Y_*=3) / {:.2} TeV (Y_*=1) OR >= {:.1}x flavor/CP alignment in the d-s sector.",
            base_pt.ratio_epsk_anarchic_y3_to_bound, base_pt.ratio_epsk_anarchic_y1_to_bound, min_mkk_epsk_y3, min_mkk_epsk_y1, base_pt.required_flavor_alignment_suppression_y3
        ),
        format!(
            "COSMOLOGY CONSTRAINT at M_KK=3.46 TeV: Exact Z_3^B + SU(3)_c color triality makes the lightest (-,+) exotic strictly stable (LZP). In bare SPLIT10_P11_UNIF_SAFE, the lightest exotic is in 10_u at {:.2} TeV (colored/charged), requiring EITHER low reheating T_RH <= {:.0} GeV OR IR-brane mass/localization ordering making neutral L'^0 (5bar_d) or nu_R' the LZP.",
            base_pt.lightest_z3b_exotic_mass_tev, max_t_rh_gev
        ),
    ];

    Rs1PhenomenologyAuditReport {
        baseline_l5: UNIFICATION_DEPTH_L5,
        baseline_m_kk_tev: m_kk_34_tev,
        baseline_k_pi_r: k_pi_r34,
        dual_method_zbbl_integral_max_rel_err: max_rel_zbbl,
        dual_method_r4_integral_max_rel_err: max_rel_r4,
        utfit_im_c4k_bound_tev_inv2: UTFIT_IM_C4K_BOUND_TEV_INV2,
        min_m_kk_bare_st_95cl_tev: min_mkk_bare_t,
        min_m_kk_custodial_s_alone_95cl_tev: min_mkk_cust_s_alone,
        min_m_kk_custodial_st_tree_95cl_tev: min_mkk_cust_st_tree,
        min_m_kk_zbbl_bare_c0_tev: min_mkk_zbbl_bare_c0,
        min_m_kk_lhc_kk_gluon_tev: min_mkk_lhc_g,
        min_m_kk_epsk_anarchic_y3_tev: min_mkk_epsk_y3,
        min_m_kk_epsk_anarchic_y1_tev: min_mkk_epsk_y1,
        min_m_kk_epsk_split10_p11_anarchic_tev: min_mkk_epsk_p11,
        min_m_kk_simultaneous_custodial_anarchic_y3_tev: min_mkk_simul_cust_y3,
        required_flavor_alignment_at_3p46_tev_y3: base_pt.required_flavor_alignment_suppression_y3,
        max_reheating_temp_if_charged_lzp_gev: max_t_rh_gev,
        scan_points,
        z3b_exotic_spectrum_at_3p46_tev: z3b_exotic_spectrum,
        candid_verdict_at_3p46_tev: candid_verdict,
    }
}

// =================================================================================================
// 9. TOP-LEVEL PAYLOAD & MAIN
// =================================================================================================

#[derive(Clone, Debug, Serialize)]
struct ParameterDisclosure {
    k_continuous: usize,
    k_discrete: usize,
    continuous_parameters: Vec<String>,
    discrete_parameters: Vec<String>,
}

#[derive(Clone, Debug, Serialize)]
struct FullPayload {
    module: String,
    mode: String,
    shots_per_point: usize,
    parameter_disclosure: ParameterDisclosure,
    part1a_distance_certifications: Vec<ExactDistanceCodeReport>,
    part1b_dual_aod_compilations: Vec<DualAodCompilationReport>,
    part1b_dual_aod_negative_controls: DualAodNegativeControlReport,
    part1b_regime2_single_vs_dual_aod: Vec<AodShootoutRow>,
    part1b_regime3_single_vs_dual_aod: Vec<AodShootoutRow>,
    part2_rs1_z3b_su5_phenomenology: Rs1PhenomenologyAuditReport,
    payload_sha256: String,
}

fn main() {
    let args = CliArgs::parse();
    let is_smoke = args.mode.eq_ignore_ascii_case("smoke");
    let shots = if is_smoke { 25usize } else { 300usize };
    let dual_basis_perms = if is_smoke { 2usize } else { 8usize };
    let stern_perms_f2 = if is_smoke { 16usize } else { 32usize };
    let stern_perms_f3 = if is_smoke { 16usize } else { 160usize };
    let bnb_budget_f3 = if is_smoke { 1_000u64 } else { 20_000u64 };
    let bnb_budget_bb288 = if is_smoke { 1_000u64 } else { 15_000u64 };
    let bnb_budget_f2 = if is_smoke { 1_000u64 } else { 15_000u64 };
    let (gl_nodes, gl_weights) = build_gl16();

    let g2t = build_group_2t();
    let bb144 = build_ibm_bb144_instance();
    let bb288 = build_ibm_bb288_instance();
    let c2t_gf2 = build_2t_z8_instance(
        "lifted_2t_z8_n384_k8_gf2_r12",
        &g2t,
        2,
        &[(0, 0, 1), (8, 3, 1), (10, 3, 1)],
        &[(0, 0, 1), (19, 4, 1), (23, 6, 1)],
    );
    let c2t_gf3 = build_2t_z8_instance(
        "lifted_2t_z8_n384_k8_gf3_r12",
        &g2t,
        3,
        &[(0, 0, 1), (2, 4, 1), (10, 3, 1)],
        &[(0, 0, 1), (9, 4, 1), (10, 4, 2)],
    );
    let ss4d_gf2 = build_twisted_4d_gf2_instance();

    // Part 1A: Distance certification for 2T x Z_8 F_3 and IBM [[288, 12, 18]]_2 (+ 2T x Z_8 F_2 regression)
    let dist_2t_f3 = certify_distance(&c2t_gf3, dual_basis_perms, stern_perms_f3, if is_smoke { 9 } else { 13 }, bnb_budget_f3, 3100);
    let dist_bb288 = certify_distance(&bb288, dual_basis_perms, stern_perms_f2, if is_smoke { 9 } else { 14 }, bnb_budget_bb288, 3200);
    let dist_2t_f2 = certify_distance(&c2t_gf2, dual_basis_perms, stern_perms_f2, if is_smoke { 9 } else { 15 }, bnb_budget_f2, 3300);
    for d in &[&dist_2t_f3, &dist_bb288, &dist_2t_f2] {
        eprintln!(
            "DIST {:30} | d_X=[{},{}] (exact={}, nodes={}) | d_Z=[{},{}] (exact={}, nodes={})",
            d.code_id,
            d.d_x.bnb_lb,
            d.d_x.certified_ub,
            d.d_x.exact_certified,
            d.d_x.bnb_nodes,
            d.d_z.bnb_lb,
            d.d_z.certified_ub,
            d.d_z.exact_certified,
            d.d_z.bnb_nodes,
        );
    }

    // Part 1B: Hardware-aware Dual-AOD compilation across all 5 codes
    let hw_codes: Vec<&CodeInstance> = vec![&bb144, &bb288, &c2t_gf2, &c2t_gf3, &ss4d_gf2];
    let mut part1b_compilations = Vec::with_capacity(hw_codes.len());
    let mut compiled_scheds: Vec<(Vec<CompiledDualLayerSchedule>, Vec<CompiledDualLayerSchedule>)> =
        Vec::with_capacity(hw_codes.len());
    for code in &hw_codes {
        let (rep, xs, zs) = compile_code_dual_aod(code);
        eprintln!(
            "DUAL-AOD {:39} | single={:3} batches -> dual={:2} slots ({:.2}x) | crossings=0 bystanders=0 endpoint_coll=0 midflight={} min_clear={:.2}um",
            code.id,
            rep.single_aod_total_batches,
            rep.dual_aod_total_slots,
            rep.dual_vs_single_slot_ratio,
            rep.total_midflight_collisions_verified,
            rep.min_inter_aod_clearance_um,
        );
        part1b_compilations.push(rep);
        compiled_scheds.push((xs, zs));
    }
    let part1b_neg_ctrl = run_dual_aod_negative_controls(&part1b_compilations[1]);

    // Matched Single-AOD vs Dual-AOD BP-OSD-2 Shootout (Regime 2 + Regime 3 Stress)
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

    let mut part1b_regime2 = Vec::new();
    let mut part1b_regime3 = Vec::new();
    for (i, code) in hw_codes.iter().enumerate() {
        let (ref xs, ref zs) = compiled_scheds[i];
        for (op, out_vec, base_seed) in [
            (&op_regime2, &mut part1b_regime2, 60_000u64),
            (&op_regime3, &mut part1b_regime3, 70_000u64),
        ] {
            let t_single = optimize_aod_timing(&gl_nodes, &gl_weights, code, xs, zs, false, op);
            let r_single = run_aod_shootout_row(code, op, t_single, shots, base_seed + (i as u64) * 10);
            let t_dual = optimize_aod_timing(&gl_nodes, &gl_weights, code, xs, zs, true, op);
            let r_dual = run_aod_shootout_row(code, op, t_dual, shots, base_seed + (i as u64) * 10 + 1);
            eprintln!(
                "MC [{}] {:39} | SINGLE({:3}): {:3}/{} {:6.2}Hz p1={:.2e} tau={:.2e}s | DUAL({:2}): {:3}/{} {:6.2}Hz p1={:.2e} tau={:.2e}s",
                op.regime_id,
                code.id,
                r_single.timing.sequential_slots_per_round,
                r_single.joint_failures,
                r_single.shots,
                r_single.timing.physical_clock_hz,
                if r_single.is_zero_failure_bound { r_single.joint_p1_one_sided_95_upper } else { r_single.joint_p1_per_cycle },
                r_single.lifetime_per_atom_dedicated_s,
                r_dual.timing.sequential_slots_per_round,
                r_dual.joint_failures,
                r_dual.shots,
                r_dual.timing.physical_clock_hz,
                if r_dual.is_zero_failure_bound { r_dual.joint_p1_one_sided_95_upper } else { r_dual.joint_p1_per_cycle },
                r_dual.lifetime_per_atom_dedicated_s,
            );
            out_vec.push(r_single);
            out_vec.push(r_dual);
        }
    }

    // Part 2: Quantitative RS1 Z_3^B Bulk-Split SU(5) Phenomenology Audit
    let part2_rs1 = run_rs1_phenomenology_audit(&gl_nodes, &gl_weights);
    eprintln!(
        "RS1 @ M_KK={:.3} TeV | S={:.4} T_bare={:.3} (dChi2={:.1}) | epsK(Y=3)={:.2}x | m_g1={:.2} TeV | M_KK_min(bare ST)={:.2} TeV, M_KK_min(epsK Y=3)={:.2} TeV, LZP={:.2} TeV",
        part2_rs1.baseline_m_kk_tev,
        part2_rs1.scan_points[0].s_rs1_tree,
        part2_rs1.scan_points[0].t_bare_tree,
        part2_rs1.scan_points[0].delta_chi2_bare_st,
        part2_rs1.scan_points[0].ratio_epsk_anarchic_y3_to_bound,
        part2_rs1.scan_points[0].m_kk_gluon_pp_tev,
        part2_rs1.min_m_kk_bare_st_95cl_tev,
        part2_rs1.min_m_kk_epsk_anarchic_y3_tev,
        part2_rs1.scan_points[0].lightest_z3b_exotic_mass_tev,
    );

    let continuous_parameters = vec![
        format!("M_RB87_KG={:.9e}, LATTICE_PITCH_M={:.1e} (4.0 um)", M_RB87_KG, LATTICE_PITCH_M),
        format!("TRAP_DEPTH_KELVIN={:.1e}, NOMINAL_TRAP_FREQ_HZ={:.0}, T2={:.1}s", TRAP_DEPTH_KELVIN, NOMINAL_TRAP_FREQ_HZ, NOMINAL_T2_S),
        format!("Circuit noise: Regime 2 (p2q=1.5e-3, p_meas=3.0e-3, p_loss=0) & Regime 3 (p2q=4.0e-3, p_meas=8.0e-3, p_loss=1.0e-3)"),
        format!("PDG 2024 EWPT: v={:.2} GeV, M_Z={:.3} GeV, sin^2 tW={:.5}, S={:.2}+/-{:.2}, T={:.2}+/-{:.2}, rho={:.2}", V_EW_GEV, M_Z_GEV, SIN2_TW_Z, PDG_S_OBS, PDG_S_SIGMA, PDG_T_OBS, PDG_T_SIGMA, PDG_ST_RHO),
        format!("UTfit high-scale kaon bound |Im C_4^K(M_KK)| <= {:.3e} TeV^-2, alpha_s(3.5 TeV)={:.4}, m_d=2.2 MeV, m_s=45 MeV", UTFIT_IM_C4K_BOUND_TEV_INV2, ALPHA_S_AT_3_5_TEV),
        format!("5D warped SU(5) geometry: k/M_Pl_red={:.3}, L_5={}, M_KK(L_5=34)={:.4} TeV, Lambda_UV=M_5={:.3} k", PERTURBATIVE_CURVATURE_FRAC, UNIFICATION_DEPTH_L5, part2_rs1.baseline_m_kk_tev, LAMBDA_UV_OVER_K),
    ];
    let discrete_parameters = vec![
        format!("Hardware-aware Dual-AOD scheduler (two independent crossed-AOD arrays, 48-start 2T swap+insertion layout opt)"),
        format!("shots_per_point={shots}, stern_perms_f2={stern_perms_f2}, stern_perms_f3={stern_perms_f3}, bnb_budget_f3={bnb_budget_f3}, bnb_budget_bb288={bnb_budget_bb288}"),
        "Codes compared: IBM [[144,12,12]]_2, IBM [[288,12,18]]_2, 2T x Z_8 GF(2) [[384,8,16]]_2, 2T x Z_8 GF(3) [[384,8,d]]_3, 4D twisted [[384,6,8]]_2".into(),
        "RS1 phenomenology scan: 8 M_KK points (3.46 to 25.0 TeV), bare SU(2)_L x U(1)_Y vs custodial SO(5) x U(1)_X (P_LR), Z_3^B SPLIT10_P11 exotic spectrum".into(),
    ];
    let parameter_disclosure = ParameterDisclosure {
        k_continuous: continuous_parameters.len(),
        k_discrete: discrete_parameters.len(),
        continuous_parameters,
        discrete_parameters,
    };

    let mut payload = FullPayload {
        module: "dual-aod-bb288-f3-distance-rs1-z3b-su5".into(),
        mode: if is_smoke { "smoke".into() } else { "full".into() },
        shots_per_point: shots,
        parameter_disclosure,
        part1a_distance_certifications: vec![dist_2t_f3, dist_bb288, dist_2t_f2],
        part1b_dual_aod_compilations: part1b_compilations,
        part1b_dual_aod_negative_controls: part1b_neg_ctrl,
        part1b_regime2_single_vs_dual_aod: part1b_regime2,
        part1b_regime3_single_vs_dual_aod: part1b_regime3,
        part2_rs1_z3b_su5_phenomenology: part2_rs1,
        payload_sha256: String::new(),
    };

    let raw_json = to_pretty_json_deterministic(&payload).expect("serialize payload");
    let digest = format!("{:x}", Sha256::digest(raw_json.as_bytes()));
    payload.payload_sha256 = digest;
    let final_json = to_pretty_json_deterministic(&payload).expect("serialize final payload");

    if let Some(out_path) = args.output {
        let mut f = File::create(out_path).expect("create output file");
        f.write_all(final_json.as_bytes()).expect("write output file");
    } else {
        print!("{final_json}");
    }
}

// =================================================================================================
// 10. PHYSICS-INVARIANT UNIT TESTS (8 TESTS)
// =================================================================================================

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_ibm_bb288_exact_parameters_css_and_girth() {
        let bb288 = build_ibm_bb288_instance();
        assert_eq!(bb288.n_data, 288);
        assert_eq!(bb288.m_x, 144);
        assert_eq!(bb288.m_z, 144);
        assert_eq!(bb288.n_atoms_dedicated, 576);
        assert_eq!(bb288.k_logical, 12);
        assert_eq!(bb288.w_x, 6);
        assert_eq!(bb288.w_z, 6);
        assert_eq!(bb288.girth_hx, 6);
        assert_eq!(bb288.girth_hz, 6);
        assert_eq!(count_matmul_transpose_defects(&bb288.h_x, &bb288.h_z), 0);
    }

    #[test]
    fn test_2t_z8_f3_exact_parameters_css_orthogonality() {
        let g2t = build_group_2t();
        let c3 = build_2t_z8_instance(
            "lifted_2t_z8_n384_k8_gf3_r12",
            &g2t,
            3,
            &[(0, 0, 1), (2, 4, 1), (10, 3, 1)],
            &[(0, 0, 1), (9, 4, 1), (10, 4, 2)],
        );
        assert_eq!(c3.modulus, 3);
        assert_eq!(c3.n_data, 384);
        assert_eq!(c3.m_x, 192);
        assert_eq!(c3.m_z, 192);
        assert_eq!(c3.k_logical, 8);
        assert_eq!(c3.w_x, 6);
        assert_eq!(c3.w_z, 6);
        assert_eq!(count_matmul_transpose_defects(&c3.h_x, &c3.h_z), 0);
    }

    #[test]
    fn test_dual_aod_zero_crossing_and_negative_controls() {
        let bb288 = build_ibm_bb288_instance();
        let (rep, _, _) = compile_code_dual_aod(&bb288);
        assert_eq!(rep.single_aod_total_batches, 24);
        assert_eq!(rep.dual_aod_total_slots, 12);
        assert_eq!(rep.total_crossings_verified, 0);
        assert_eq!(rep.total_bystander_pickups_verified, 0);
        assert_eq!(rep.total_inter_aod_collisions_verified, 0);
        assert_eq!(rep.total_midflight_collisions_verified, 0);
        assert!(rep.min_inter_aod_clearance_um >= 2.0 - 1e-9);
        let neg = run_dual_aod_negative_controls(&rep);
        assert!(neg.all_negative_controls_caught);
        assert!(neg.injected_intra_crossing_detected > 0);
        assert!(neg.injected_bystander_pickup_detected > 0);
        assert!(neg.injected_inter_aod_src_collision_detected > 0);
        assert!(neg.injected_inter_aod_dst_collision_detected > 0);
        assert!(neg.injected_midflight_headon_collision_detected > 0);
        assert!(neg.injected_midflight_headon_min_clearance_um < 1e-9);
    }

    #[test]
    fn test_dual_aod_slot_count_bound_vs_single_aod() {
        let g2t = build_group_2t();
        let c2 = build_2t_z8_instance(
            "lifted_2t_z8_n384_k8_gf2_r12",
            &g2t,
            2,
            &[(0, 0, 1), (8, 3, 1), (10, 3, 1)],
            &[(0, 0, 1), (19, 4, 1), (23, 6, 1)],
        );
        let (rep, _, _) = compile_code_dual_aod(&c2);
        assert_eq!(rep.total_crossings_verified, 0);
        assert_eq!(rep.total_bystander_pickups_verified, 0);
        assert_eq!(rep.total_inter_aod_collisions_verified, 0);
        assert_eq!(rep.total_midflight_collisions_verified, 0);
        assert!(rep.min_inter_aod_clearance_um >= 2.0 - 1e-9);
        for (&sb, &ds) in rep
            .per_layer_single_batches_x
            .iter()
            .zip(rep.per_layer_dual_slots_x.iter())
        {
            assert_eq!(ds, sb.div_ceil(2));
        }
        assert!(rep.dual_aod_total_slots < rep.single_aod_total_batches);
        assert!(2 * rep.dual_aod_total_slots >= rep.single_aod_total_batches);
    }

    #[test]
    fn test_rs1_custodial_vs_bare_t_parameter_and_zbbl() {
        let m_pl_red = M_PL_FULL_GEV / (8.0 * PI).sqrt();
        let k_uv = PERTURBATIVE_CURVATURE_FRAC * m_pl_red;
        let pt = eval_rs1_mkk_point("test_3p46", 3.4595, k_uv);
        assert!(pt.t_bare_tree > 0.30);
        assert_eq!(pt.t_custodial_tree, 0.0);
        assert!(!pt.passes_bare_st_95cl);
        assert!(pt.passes_custodial_1loop_st_95cl);
        assert_eq!(pt.delta_gbl_over_gbl_custodial_plr, 0.0);
        assert!(pt.delta_gbl_over_gbl_bare_c0 < -LEP_DELTA_GBL_95_BOUND);
        assert!(
            pt.delta_gbl_over_gbl_bare_c7_24 < 0.0
                && pt.delta_gbl_over_gbl_bare_c7_24.abs() < LEP_DELTA_GBL_95_BOUND
        );
        assert!(pt.passes_lhc_kk_gluon_5p5_tev);
    }

    #[test]
    fn test_rs1_kaon_epsk_inverse_mkk_squared_scaling_and_dual_quadrature() {
        let (gl_n, gl_w) = build_gl16();
        let audit = run_rs1_phenomenology_audit(&gl_n, &gl_w);
        assert!(audit.dual_method_zbbl_integral_max_rel_err < 1e-12);
        assert!(audit.dual_method_r4_integral_max_rel_err < 1e-12);
        // Check exact (M_KK_2 / M_KK_1)^2 * (L_1 / L_2) scaling of Im C_4^K
        let p5 = &audit.scan_points[1]; // 5 TeV
        let p10 = &audit.scan_points[3]; // 10 TeV
        let ratio_measured = p5.im_c4k_anarchic_y3_tev_inv2 / p10.im_c4k_anarchic_y3_tev_inv2;
        let ratio_expected = (10.0 / 5.0_f64).powi(2) * (p5.l_warp / p10.l_warp);
        assert!((ratio_measured - ratio_expected).abs() < 1e-12);
    }

    #[test]
    fn test_z3b_baryon_conservation_and_lzp_color_triality_stability() {
        // Charges 3B mod 9: Q=+1, u^c=-1(8), d^c=-1(8), L=0, e^c=0, H=0
        let charge_z9 = |n_q: i32, n_u: i32, n_d: i32| -> i32 { (n_q - n_u - n_d).rem_euclid(9) };
        // Delta B = 1 and Delta B = 2 operators forbidden:
        assert_ne!(charge_z9(3, 0, 0), 0); // QQQL
        assert_ne!(charge_z9(0, 2, 1), 0); // u^c u^c d^c e^c
        assert_ne!(charge_z9(0, 2, 4), 0); // (u^c d^c d^c)^2
        // Every color-singlet SM state has 3 | (n_q - n_u - n_d), so its 3B mod 9 is in {0, 3, 6},
        // NEVER 1 or 8 -> color-singlet (-,+) exotics (e^{c'} in 10_Q or L' in 5bar_d) are strictly stable!
        for n_q in -6i32..=6 {
            for n_u in -6i32..=6 {
                for n_d in -6i32..=6 {
                    if (n_q - n_u - n_d).rem_euclid(3) == 0 {
                        let q = charge_z9(n_q, n_u, n_d);
                        assert!(q != 1 && q != 8);
                    }
                }
            }
        }
    }

    #[test]
    fn test_bessel_zero_exotic_kk_mass_monotonicity() {
        let x0 = first_bessel_zero_exotic_fermion(0.0);
        let x_u3 = first_bessel_zero_exotic_fermion(5.0 / 24.0);
        let x_half = first_bessel_zero_exotic_fermion(0.5);
        // At c = 0, J_{-1/2}(x) = sqrt(2/(pi x)) cos(x) => exact root pi/2
        assert!((x0 - 0.5 * PI).abs() < 1e-10);
        // At c = 1/2, J_0(x) = 0 => exact root 2.404825557695773
        assert!((x_half - KK_XY_ROOT_MP).abs() < 1e-10);
        assert!(x0 < x_u3 && x_u3 < x_half);
    }
}
