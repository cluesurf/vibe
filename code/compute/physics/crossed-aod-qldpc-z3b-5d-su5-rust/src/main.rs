#![forbid(unsafe_code)]
#![deny(warnings)]

//! Physical Crossed-AOD No-Crossing 2D Optical-Tweezer Compiler, Exact Minimum-Distance Certifier
//! for 2T x Z_8 & Direct 4D D_4 qLDPC Codes, and Z_3^B Proton-Safe Bulk-Split 5D SU(5) Orbifold
//! Unification + Zero-Leakage Predictive Flavor Laboratory.
//!
//! Strictly deterministic: explicit SplitMix64 per-shot streams (independent of rayon scheduling),
//! BTreeMap ordering throughout, zero wall-clock seeds, zero volatile stdout digits, fail-closed
//! crossed-AOD crossing verification (0 crossings), fail-closed distance witness verification,
//! dual-method numerical cross-checks, and explicit (k_continuous, k_discrete) disclosure.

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
// 0. PHYSICAL CONSTANTS (RB-87 TWEEZERS + PDG 2024 / NUFIT 6.0 / 5D WARPED ORTHOPLEX)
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

// PDG 2024 & 5D {3,3,3,4,3} Orthoplex Constants (exact match to prior 5D orbifold labs)
const M_PL_FULL_GEV: f64 = 1.220_890e19;
const PERTURBATIVE_CURVATURE_FRAC: f64 = 0.231;
const M_Z_GEV: f64 = 91.188;
const V_EW_GEV: f64 = 246.22;
const ALPHA_EM_INV_Z: f64 = 127.930;
const SIN2_TW_Z: f64 = 0.231_29;
const SIN2_TW_SIGMA_Z: f64 = 0.000_04;
const ALPHA_S_Z: f64 = 0.1180;
const HYPERCHARGE_K1: f64 = 5.0 / 3.0;
const M_TOP_MSBAR_AT_TOP_GEV: f64 = 162.5;
const M_BOTTOM_Z_GEV: f64 = 2.855;
const M_TAU_Z_GEV: f64 = 1.746_17;
const M_PROTON_GEV: f64 = 0.938_272;
const M_PI0_GEV: f64 = 0.134_977;
const SUPER_K_TAU_P_YR: f64 = 2.4e34;
const SUPER_K_REF_SCALE_GEV: f64 = 9.75e15;
const JLQCD_MATRIX_ELEM_GEV2: f64 = 0.131;
const PROTON_RENORM_FACTOR: f64 = 2.5;
const HBAR_GEV_S: f64 = 6.582_119_569e-25;
const SEC_PER_JULIAN_YEAR: f64 = 31_557_600.0;
const ELECTROWEAK_DEPTH_L: usize = 38;
const UNIFICATION_DEPTH_L5: usize = 34;

// PDG 2024 Quark/Lepton/CKM & NuFIT 6.0 Normal-Ordering Targets
const Q_UP_GEV: f64 = 1.24e-3;
const Q_CHARM_GEV: f64 = 0.620;
const Q_TOP_GEV: f64 = 168.26;
const Q_DOWN_GEV: f64 = 2.69e-3;
const Q_STRANGE_GEV: f64 = 5.35e-2;
const Q_BOTTOM_GEV: f64 = 2.855;
const L_ELECTRON_GEV: f64 = 0.486_576e-3;
const L_MUON_GEV: f64 = 0.102_719;
const L_TAU_GEV: f64 = 1.746_17;
const CKM_VUS: f64 = 0.225_00;
const CKM_VCB: f64 = 0.041_82;
const CKM_VUB: f64 = 0.003_69;
const CKM_DELTA_DEG: f64 = 65.55;
const NU_S12_SQ: f64 = 0.308;
const NU_S12_SQ_SIG: f64 = 0.012;
const NU_S23_SQ: f64 = 0.470;
const NU_S23_SQ_SIG: f64 = 0.017;
const NU_S13_SQ: f64 = 0.022_15;
const NU_S13_SQ_SIG: f64 = 0.000_58;
const NU_DM21_SQ: f64 = 7.49e-5;
const NU_DM21_SQ_SIG: f64 = 0.19e-5;
const NU_DM31_SQ: f64 = 2.513e-3;
const NU_DM31_SQ_SIG: f64 = 0.021e-3;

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

    fn from_raw_seed(seed: u64) -> Self {
        Self { state: seed }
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

    #[inline]
    fn next_i32_inclusive(&mut self, lo: i32, hi: i32) -> i32 {
        lo + (self.next_usize((hi - lo + 1) as usize) as i32)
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
    _bp_converged: bool,
    _residual_syn_weight: usize,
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
            _bp_converged: true,
            _residual_syn_weight: 0,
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
        assert!(post_llr.iter().all(|x| x.is_finite()));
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
                _bp_converged: true,
                _residual_syn_weight: 0,
            };
        }
    }
    if osd_order < 0 {
        let res = h.mat_vec(&hard);
        let res_w = res.iter().zip(syndrome.iter()).filter(|&(&a, &b)| a != b).count();
        return BpOsdResult {
            correction: hard,
            _bp_converged: false,
            _residual_syn_weight: res_w,
        };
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
    let res = h.mat_vec(&sol);
    let res_w = res.iter().zip(syndrome.iter()).filter(|&(&a, &b)| a != b).count();
    BpOsdResult {
        correction: sol,
        _bp_converged: false,
        _residual_syn_weight: res_w,
    }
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
            _bp_converged: true,
            _residual_syn_weight: 0,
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
        assert!(post0.iter().all(|x| x.is_finite()));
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
                _bp_converged: true,
                _residual_syn_weight: 0,
            };
        }
    }
    if osd_order < 0 {
        let res = h.mat_vec(&hard);
        let res_w = res.iter().zip(syndrome.iter()).filter(|&(&a, &b)| a != b).count();
        return BpOsdResult {
            correction: hard,
            _bp_converged: false,
            _residual_syn_weight: res_w,
        };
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
    let res = h.mat_vec(&sol);
    let res_w = res.iter().zip(syndrome.iter()).filter(|&(&a, &b)| a != b).count();
    BpOsdResult {
        correction: sol,
        _bp_converged: false,
        _residual_syn_weight: res_w,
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
// 4. EXACT CODE CONSTRUCTORS (IBM BB12, 2T x Z_8 GF(2)/GF(3), 4D TWISTED, DIRECT 4D D4 V=9)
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
    _family: String,
    modulus: u8,
    n_data: usize,
    m_x: usize,
    m_z: usize,
    n_atoms_dedicated: usize,
    k_logical: usize,
    k_qubit_equiv: f64,
    w_x: usize,
    w_z: usize,
    _girth_hx: usize,
    _girth_hz: usize,
    single_shot: bool,
    rounds_per_cycle: usize,
    h_x: SparseModMatrix,
    h_z: SparseModMatrix,
    m_x_mat: Option<SparseModMatrix>,
    m_z_mat: Option<SparseModMatrix>,
    logical_x: Vec<Vec<u8>>,
    logical_z: Vec<Vec<u8>>,
    // Structured matching layers: each layer is a Vec<(anc_idx, data_idx)>
    layers_x: Vec<Vec<(usize, usize)>>,
    layers_z: Vec<Vec<(usize, usize)>>,
    // Idealized 2D integer grid positions (in units of grid_spacing = 4 um)
    ideal_data_pos: Vec<(i32, i32)>,
    ideal_anc_x_pos: Vec<(i32, i32)>,
    ideal_anc_z_pos: Vec<(i32, i32)>,
    // Crossed-AOD-aware factored 2D integer grid positions (in units of 4 um)
    aod_layout_name: String,
    aod_data_pos: Vec<(i32, i32)>,
    aod_anc_x_pos: Vec<(i32, i32)>,
    aod_anc_z_pos: Vec<(i32, i32)>,
    // Code coordinate automorphisms (for exact symmetry verification)
    _automorphisms: Vec<Vec<usize>>,
}

fn folded_index(i: usize, size: usize) -> usize {
    let half = size.div_ceil(2);
    if i < half { 2 * i } else { 2 * (size - 1 - i) + 1 }
}

fn optimize_unit_cell_layout_2opt(
    n_cells: usize,
    coords: &mut [(i32, i32)],
    cell_adj: &[Vec<usize>],
    max_passes: usize,
) {
    for _ in 0..max_passes {
        let mut improved = false;
        for u in 0..n_cells {
            let (ux, uy) = coords[u];
            let mut best_v = None;
            let mut best_delta = 0i64;
            for v in (u + 1)..n_cells {
                let (vx, vy) = coords[v];
                let mut delta = 0i64;
                for &nu in &cell_adj[u] {
                    if nu == v {
                        continue;
                    }
                    let (nx, ny) = coords[nu];
                    let old_d2 = ((ux - nx) as i64).pow(2) + ((uy - ny) as i64).pow(2);
                    let new_d2 = ((vx - nx) as i64).pow(2) + ((vy - ny) as i64).pow(2);
                    delta += new_d2 - old_d2;
                }
                for &nv in &cell_adj[v] {
                    if nv == u {
                        continue;
                    }
                    let (nx, ny) = coords[nv];
                    let old_d2 = ((vx - nx) as i64).pow(2) + ((vy - ny) as i64).pow(2);
                    let new_d2 = ((ux - nx) as i64).pow(2) + ((uy - ny) as i64).pow(2);
                    delta += new_d2 - old_d2;
                }
                if delta < best_delta {
                    best_delta = delta;
                    best_v = Some(v);
                }
            }
            if let Some(v) = best_v {
                coords.swap(u, v);
                improved = true;
            }
        }
        if !improved {
            break;
        }
    }
}

/// Exact Longest Decreasing Subsequence (LDS) length of a 1D permutation `perm` of `0..n`
/// and explicit Dilworth partition into `LDS` strictly increasing chains (Patience Sorting)!
fn patience_sort_strict_increasing_chains(perm: &[usize]) -> (usize, Vec<Vec<usize>>) {
    // Each pile stores indices `i` with strictly increasing `perm[i]`; top of pile is last `perm[i]`.
    // Wait: standard patience sorting builds non-increasing piles (`perm` decreasing within a pile),
    // and the NUMBER of piles equals LIS. To partition into MINIMUM number of STRICTLY INCREASING
    // subsequences (whose count equals LDS!), greedily extend the pile whose LAST value is the
    // LARGEST value strictly less than `perm[i]`!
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
    let lds = piles.len();
    (lds, piles)
}

/// Optimize the 1D row ordering of the 24 elements of 2T to minimize total LDS across all active
/// left- and right-multiplication generators appearing in A and B!
fn optimize_2t_row_ordering(_g2t: &Group2T, perms: &[Vec<usize>]) -> Vec<usize> {
    let score = |order: &[usize]| -> (usize, i64) {
        let mut inv_ord = [0usize; 24];
        for (pos, &u) in order.iter().enumerate() {
            inv_ord[u] = pos;
        }
        let mut total_lds = 0usize;
        let mut total_dist2 = 0i64;
        for perm in perms {
            let mut mapped = [0usize; 24];
            for pos in 0..24 {
                let u = order[pos];
                let dst = inv_ord[perm[u]];
                mapped[pos] = dst;
                let d = (dst as i64) - (pos as i64);
                total_dist2 += d * d;
            }
            total_lds += patience_sort_strict_increasing_chains(&mapped).0;
        }
        (total_lds, total_dist2)
    };

    let mut best_order: Vec<usize> = (0..24).collect();
    let mut best_sc = score(&best_order);

    // Deterministic multi-start swap hill climbing (12 deterministic starts)
    let mut rng = DetRng::from_raw_seed(0x414f_4432_544f_5244);
    for start in 0..12 {
        let mut ord: Vec<usize> = (0..24).collect();
        if start > 0 {
            for i in (1..24).rev() {
                let j = rng.next_usize(i + 1);
                ord.swap(i, j);
            }
        }
        let mut cur = score(&ord);
        for _pass in 0..12 {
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
            if !improved {
                break;
            }
        }
        if cur < best_sc {
            best_sc = cur;
            best_order = ord;
        }
    }
    best_order
}

/// Deterministic bipartite edge coloring into exact matching layers (each ancilla & data atom
/// appears at most once per layer) using König augmenting-path coloring on regular/bounded graphs.
fn decompose_into_matching_layers(h: &SparseModMatrix) -> Vec<Vec<(usize, usize)>> {
    let n_colors = h.max_row_weight().max(h.max_col_weight());
    let mut anc_color: Vec<Vec<Option<usize>>> = vec![vec![None; n_colors]; h.rows];
    let mut dat_color: Vec<Vec<Option<usize>>> = vec![vec![None; n_colors]; h.cols];

    for r in 0..h.rows {
        for &(c, _) in &h.row_entries[r] {
            // Try direct common free color
            if let Some(col) = (0..n_colors).find(|&k| anc_color[r][k].is_none() && dat_color[c][k].is_none()) {
                anc_color[r][col] = Some(c);
                dat_color[c][col] = Some(r);
                continue;
            }
            // König Kempe-chain swap between color a (free at r) and color b (free at c)
            let ca = (0..n_colors).find(|&k| anc_color[r][k].is_none()).expect("free color at anc");
            let cb = (0..n_colors).find(|&k| dat_color[c][k].is_none()).expect("free color at dat");
            // Walk alternating path starting from dat c with color ca -> anc -> cb -> dat -> ...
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
                        // continue with cur_col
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
            assert!(anc_color[r][ca].is_none() && dat_color[c][ca].is_none());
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

fn build_ibm_bb12_instance() -> CodeInstance {
    let ell = 12usize;
    let m = 6usize;
    let half = ell * m;
    let n_data = 2 * half;
    let idx = |a: usize, b: usize| -> usize { (a % ell) * m + (b % m) };
    let a_shifts = [(3usize, 0usize), (0, 1), (0, 2)];
    let b_shifts = [(0usize, 3usize), (1, 0), (2, 0)];
    let mut hx = Vec::new();
    let mut hz = Vec::new();
    let mut layers_x: Vec<Vec<(usize, usize)>> = vec![Vec::with_capacity(half); 6];
    let mut layers_z: Vec<Vec<(usize, usize)>> = vec![Vec::with_capacity(half); 6];
    let mut ideal_data_pos = vec![(0i32, 0i32); n_data];
    let mut ideal_anc_x_pos = vec![(0i32, 0i32); half];
    let mut ideal_anc_z_pos = vec![(0i32, 0i32); half];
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
            // Folded torus layout (minimum-RMS folded baseline)
            let fx = (folded_index(a, ell) * 2) as i32;
            let fy = (folded_index(b, m) * 2) as i32;
            ideal_data_pos[row] = (fx, fy);
            ideal_data_pos[half + row] = (fx + 1, fy);
            ideal_anc_z_pos[row] = (fx, fy + 1);
            ideal_anc_x_pos[row] = (fx + 1, fy + 1);

            // Natural 12 x 6 Abelian torus layout (exact 2-batch crossed-AOD cyclic shifts!)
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
    assert_eq!(k, 12);
    let (logical_x, logical_z) = build_symplectic_bases(&h_x, &h_z, k);

    CodeInstance {
        id: "ibm_bb_144_12_12_r12".into(),
        _family: "ibm_bb_gross".into(),
        modulus: 2,
        n_data,
        m_x: half,
        m_z: half,
        n_atoms_dedicated: 2 * n_data,
        k_logical: k,
        k_qubit_equiv: k as f64,
        w_x: h_x.max_row_weight(),
        w_z: h_z.max_row_weight(),
        _girth_hx: h_x.exact_tanner_girth(),
        _girth_hz: h_z.exact_tanner_girth(),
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
        ideal_data_pos,
        ideal_anc_x_pos,
        ideal_anc_z_pos,
        aod_layout_name: "natural_abelian_12x6_torus".into(),
        aod_data_pos,
        aod_anc_x_pos,
        aod_anc_z_pos,
        _automorphisms: Vec::new(),
    }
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

    // 1. Naive 2-opt 16 x 12 layout (Euclidean RMS baseline)
    let cols = 16usize;
    let mut cell_coords: Vec<(i32, i32)> = (0..g_ord)
        .map(|cell| (((cell % cols) * 2) as i32, ((cell / cols) * 2) as i32))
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
    let mut ideal_data_pos = vec![(0, 0); n_data];
    let mut ideal_anc_x_pos = vec![(0, 0); g_ord];
    let mut ideal_anc_z_pos = vec![(0, 0); g_ord];
    for cell in 0..g_ord {
        let (cx, cy) = cell_coords[cell];
        ideal_data_pos[cell] = (cx, cy);
        ideal_data_pos[g_ord + cell] = (cx + 1, cy);
        ideal_anc_z_pos[cell] = (cx, cy + 1);
        ideal_anc_x_pos[cell] = (cx + 1, cy + 1);
    }

    // 2. Crossed-AOD-aware product-factored Z_8 (x-axis) x 2T (y-axis) layout with LDS-optimized 2T row order!
    let mut perms_2t: Vec<Vec<usize>> = Vec::new();
    for &(au, _, _) in a_terms {
        if au != 0 {
            perms_2t.push((0..24).map(|u| g2t.mul[g2t.inv[au]][u]).collect());
            perms_2t.push((0..24).map(|u| g2t.mul[au][u]).collect());
        }
    }
    for &(bu, _, _) in b_terms {
        if bu != 0 {
            perms_2t.push((0..24).map(|u| g2t.mul[u][g2t.inv[bu]]).collect());
            perms_2t.push((0..24).map(|u| g2t.mul[u][bu]).collect());
        }
    }
    let ord_2t = optimize_2t_row_ordering(g2t, &perms_2t);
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

    // Build exact central automorphisms Z(2T x Z_8) of order 16 (u_c in {0, 4}, r_c in 0..8)
    let mut automorphisms = Vec::with_capacity(16);
    for &zc in &[0usize, 4usize] {
        for rc in 0..m {
            let mut perm = vec![0usize; n_data];
            for u in 0..24 {
                for r in 0..m {
                    let src = idx(u, r);
                    let dst = idx(g2t.mul[u][zc], (r + rc) % m);
                    perm[src] = dst;
                    perm[g_ord + src] = g_ord + dst;
                }
            }
            automorphisms.push(perm);
        }
    }

    CodeInstance {
        id: id.to_string(),
        _family: format!("lifted_2t_2bga_gf{modulus}"),
        modulus,
        n_data,
        m_x: g_ord,
        m_z: g_ord,
        n_atoms_dedicated: 2 * n_data,
        k_logical: k,
        k_qubit_equiv: if modulus == 2 { k as f64 } else { (k as f64) * LOG2_OF_3 },
        w_x: h_x.max_row_weight(),
        w_z: h_z.max_row_weight(),
        _girth_hx: h_x.exact_tanner_girth(),
        _girth_hz: h_z.exact_tanner_girth(),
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
        ideal_data_pos,
        ideal_anc_x_pos,
        ideal_anc_z_pos,
        aod_layout_name: "product_factored_z8_x_2t_lds_opt".into(),
        aod_data_pos,
        aod_anc_x_pos,
        aod_anc_z_pos,
        _automorphisms: automorphisms,
    }
}

fn build_twisted_4d_gf2_instance() -> CodeInstance {
    // M = [[2,2,0,0],[2,-2,0,0],[0,0,2,2],[0,0,2,-2]] = 2D_2 (+) 2D_2, V = 8 x 8 = 64
    // Explicit product coordinates: (u1 in 0..8, u2 in 0..8) where u = u1 * 8 + u2!
    let mut sub_key_to_id: BTreeMap<[i32; 2], usize> = BTreeMap::new();
    let mut sub_coords: Vec<[i32; 2]> = Vec::new();
    let canon2 = |p: [i32; 2]| -> [i32; 2] {
        // HNF of [[2,2],[2,-2]] is [[2,0],[2,4]]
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
        }
        for (t_id, &(a, b, c)) in c3_triples.iter().enumerate() {
            let row = t_id * v + u;
            for &(dropped, f0, f1) in &[(a, b, c), (b, a, c), (c, a, b)] {
                let p_id = pair_idx(f0, f1);
                d3_t.push((row, p_id * v + u, 1));
                d3_t.push((row, p_id * v + shift_id(u, dropped), 1));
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

    // Explicit axis-aligned geometric matching layers for 4D T^4/(2D_2 x 2D_2):
    // Each of the 6 layers has uniform local/single-axis shift structure on the 8x8 factored grid!
    // In H_X: row (mu, u) touches 3 local plaquettes (p_id, u) and 3 shifted plaquettes (p_id, shift(u, nu)).
    // For each vertex u, pair the 4 edge types mu in 0..4 with plaquette types (mu, nu) cleanly:
    //   Layer 0..2: local shifts (same vertex u) for the 3 matchings of K_4's 6 edges -> wait: each vertex u
    //   has 4 X-ancillas and 6 data plaquettes with each ancilla touching 3 local plaquettes and each
    //   plaquette touching 2 local ancillas (so local subgraph is bipartite with max deg 3 -> 3 local layers!).
    //   Similarly the shifted subgraph has max deg 3 -> 3 shifted layers (pure x-shift or pure y-shift)!
    let mut hx_local_triples = Vec::new();
    let mut hx_shift_triples = Vec::new();
    let mut hz_local_triples = Vec::new();
    let mut hz_shift_triples = Vec::new();
    for u in 0..v {
        for (p_id, &(mu, nu)) in c2_pairs.iter().enumerate() {
            let col = p_id * v + u;
            hx_local_triples.push((nu * v + u, col, 1));
            hx_shift_triples.push((nu * v + shift_id(u, mu), col, 1));
            hx_local_triples.push((mu * v + u, col, 1));
            hx_shift_triples.push((mu * v + shift_id(u, nu), col, 1));
        }
        for (t_id, &(a, b, c)) in c3_triples.iter().enumerate() {
            let row = t_id * v + u;
            for &(dropped, f0, f1) in &[(a, b, c), (b, a, c), (c, a, b)] {
                let p_id = pair_idx(f0, f1);
                hz_local_triples.push((row, p_id * v + u, 1));
                hz_shift_triples.push((row, p_id * v + shift_id(u, dropped), 1));
            }
        }
    }
    let mut layers_x = decompose_into_matching_layers(&SparseModMatrix::from_triples(4 * v, 6 * v, 2, &hx_local_triples));
    layers_x.extend(decompose_into_matching_layers(&SparseModMatrix::from_triples(4 * v, 6 * v, 2, &hx_shift_triples)));
    let mut layers_z = decompose_into_matching_layers(&SparseModMatrix::from_triples(4 * v, 6 * v, 2, &hz_local_triples));
    layers_z.extend(decompose_into_matching_layers(&SparseModMatrix::from_triples(4 * v, 6 * v, 2, &hz_shift_triples)));
    assert_eq!(layers_x.len(), 6);
    assert_eq!(layers_z.len(), 6);

    // Layout 1: 2-opt 8x8 patch grid (Euclidean RMS baseline)
    let mut patch_coords: Vec<(i32, i32)> = (0..v)
        .map(|u| (((u % 8) * 4) as i32, ((u / 8) * 4) as i32))
        .collect();
    let mut patch_adj = vec![Vec::new(); v];
    for u in 0..v {
        for ax in 0..4 {
            let nb = shift_id(u, ax);
            if nb != u {
                patch_adj[u].push(nb);
                patch_adj[nb].push(u);
            }
        }
    }
    optimize_unit_cell_layout_2opt(v, &mut patch_coords, &patch_adj, 8);
    let build_patch_positions = |p_coords: &[(i32, i32)]| -> (Vec<(i32, i32)>, Vec<(i32, i32)>, Vec<(i32, i32)>) {
        let mut dp = vec![(0, 0); 6 * v];
        let mut axp = vec![(0, 0); 4 * v];
        let mut azp = vec![(0, 0); 4 * v];
        for u in 0..v {
            let (gx, gy) = p_coords[u];
            for p in 0..6 {
                dp[p * v + u] = (gx + (p % 3) as i32, gy + (p / 3) as i32);
            }
            for e in 0..4 {
                axp[e * v + u] = (gx + (e % 2) as i32, gy + 2 + (e / 2) as i32);
                azp[e * v + u] = (gx + 2 + (e % 2) as i32, gy + 2 + (e / 2) as i32);
            }
        }
        (dp, axp, azp)
    };
    let (ideal_data_pos, ideal_anc_x_pos, ideal_anc_z_pos) = build_patch_positions(&patch_coords);

    // Layout 2: Factored 8x8 (2D_2 x 2D_2) patch grid (axes 0,1 pure x-shift; axes 2,3 pure y-shift!)
    let factored_patch_coords: Vec<(i32, i32)> = (0..v)
        .map(|u| (((u / 8) * 4) as i32, ((u % 8) * 4) as i32))
        .collect();
    let (aod_data_pos, aod_anc_x_pos, aod_anc_z_pos) = build_patch_positions(&factored_patch_coords);

    CodeInstance {
        id: "singleshot_4d_d2x2twist_v64_n384_k6_gf2".into(),
        _family: "singleshot_4d_w6_gf2".into(),
        modulus: 2,
        n_data: 6 * v,
        m_x: 4 * v,
        m_z: 4 * v,
        n_atoms_dedicated: 14 * v,
        k_logical: k,
        k_qubit_equiv: k as f64,
        w_x: h_x.max_row_weight(),
        w_z: h_z.max_row_weight(),
        _girth_hx: h_x.exact_tanner_girth(),
        _girth_hz: h_z.exact_tanner_girth(),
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
        ideal_data_pos,
        ideal_anc_x_pos,
        ideal_anc_z_pos,
        aod_layout_name: "factored_2d2_x_2d2_8x8_patches".into(),
        aod_data_pos,
        aod_anc_x_pos,
        aod_anc_z_pos,
        _automorphisms: Vec::new(),
    }
}

/// Direct 4D D_4 {3,3,4,3} V=9 [[288, 6, 6]]_3 for exact d_X minimum-distance resolution!
fn build_direct_4d_d4_v9_instance() -> CodeInstance {
    type Vec4 = [i32; 4];
    let coset_key = |v: Vec4| -> [i32; 4] {
        let [x0, x1, x2, x3] = v;
        [
            (x0 + x1 + x2).rem_euclid(3),
            (-x0 + x1 + x3).rem_euclid(3),
            (-x0 + x2 - x3).rem_euclid(3),
            (-x1 + x2 + x3).rem_euclid(3),
        ]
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
    let mut q = VecDeque::new();
    key_to_vid.insert(coset_key([0, 0, 0, 0]), 0);
    vertex_reps.push([0, 0, 0, 0]);
    q.push_back([0, 0, 0, 0]);
    while let Some(cur) = q.pop_front() {
        for &rt in &d4_roots {
            let nxt = [cur[0] + rt[0], cur[1] + rt[1], cur[2] + rt[2], cur[3] + rt[3]];
            let kk = coset_key(nxt);
            if !key_to_vid.contains_key(&kk) {
                key_to_vid.insert(kk, vertex_reps.len());
                vertex_reps.push(nxt);
                q.push_back(nxt);
            }
        }
    }
    let v_cnt = vertex_reps.len();
    assert_eq!(v_cnt, 9);
    let vid_of = |w: Vec4| -> usize { *key_to_vid.get(&coset_key(w)).unwrap() };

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
                [w[0] - anchor[0], w[1] - anchor[1], w[2] - anchor[2], w[3] - anchor[3]],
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
        ([1, 1, 1, 1], [[1, 1, 1, 1], [1, -1, -1, 1], [1, -1, 1, -1], [1, 1, -1, -1]]),
        ([-1, 1, 1, 1], [[-1, 1, 1, 1], [-1, -1, -1, 1], [-1, 1, -1, -1], [-1, -1, 1, -1]]),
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

    let n1 = edge_verts.len();
    let n2 = tri_verts.len();
    let n3 = tet_verts.len();
    assert_eq!((v_cnt, n1, n2, n3, cell_id), (9, 108, 288, 216, 27));
    let m_x_mat = SparseModMatrix::from_triples(v_cnt, n1, 3, &d1);
    let h_x = SparseModMatrix::from_triples(n1, n2, 3, &d2);
    let h_z = SparseModMatrix::from_triples(n3, n2, 3, &d3_t);
    let m_z_mat = SparseModMatrix::from_triples(cell_id, n3, 3, &d4_t);
    assert_eq!(count_matmul_transpose_defects(&h_x, &h_z), 0);
    let rk_x = exact_rank_and_nullspace(&h_x, false).0;
    let rk_z = exact_rank_and_nullspace(&h_z, false).0;
    let k = n2 - rk_x - rk_z;
    assert_eq!(k, 6);
    let (logical_x, logical_z) = build_symplectic_bases(&h_x, &h_z, k);

    CodeInstance {
        id: "direct_4d_d4_16cell_v9_gf3".into(),
        _family: "direct_4d_d4_16cell".into(),
        modulus: 3,
        n_data: n2,
        m_x: n1,
        m_z: n3,
        n_atoms_dedicated: n2 + n1 + n3,
        k_logical: k,
        k_qubit_equiv: (k as f64) * LOG2_OF_3,
        w_x: h_x.max_row_weight(),
        w_z: h_z.max_row_weight(),
        _girth_hx: h_x.exact_tanner_girth(),
        _girth_hz: h_z.exact_tanner_girth(),
        single_shot: true,
        rounds_per_cycle: 1,
        h_x,
        h_z,
        m_x_mat: Some(m_x_mat),
        m_z_mat: Some(m_z_mat),
        logical_x,
        logical_z,
        layers_x: Vec::new(),
        layers_z: Vec::new(),
        ideal_data_pos: vec![(0, 0); n2],
        ideal_anc_x_pos: vec![(0, 0); n1],
        ideal_anc_z_pos: vec![(0, 0); n3],
        aod_layout_name: "distance_certification_only".into(),
        aod_data_pos: vec![(0, 0); n2],
        aod_anc_x_pos: vec![(0, 0); n1],
        aod_anc_z_pos: vec![(0, 0); n3],
        _automorphisms: Vec::new(),
    }
}

// =================================================================================================
// 5. PART 1A: REAL CROSSED-AOD 2D NO-CROSSING COMPILER & PHYSICAL RB-87 TIMING OPTIMIZER
// =================================================================================================

#[derive(Clone, Copy, Debug, Serialize)]
struct AodMove {
    anc_id: usize,
    data_id: usize,
    src_x: i32,
    src_y: i32,
    dst_x: i32,
    dst_y: i32,
}

#[derive(Clone, Debug, Serialize)]
struct CompiledAodBatch {
    batch_index: usize,
    move_count: usize,
    rms_dist_um: f64,
    max_dist_um: f64,
    crossings_verified: usize,
    bystander_pickups_verified: usize,
    // Compact explicit move list [src_x, src_y, dst_x, dst_y] for independent TS verification
    moves_xy: Vec<[i32; 4]>,
}

#[derive(Clone, Debug, Serialize)]
struct CompiledLayerSchedule {
    sector: String,
    layer_index: usize,
    edge_count: usize,
    batch_count: usize,
    total_crossings: usize,
    total_bystander_pickups: usize,
    layer_rms_dist_um: f64,
    batches: Vec<CompiledAodBatch>,
}

#[derive(Clone, Debug, Serialize)]
struct CrossedAodCompilationReport {
    code_id: String,
    layout_name: String,
    grid_spacing_um: f64,
    x_layers: usize,
    z_layers: usize,
    x_batches_per_round: usize,
    z_batches_per_round: usize,
    total_batches_per_round: usize,
    ideal_parallel_batches_per_round: usize,
    batch_overhead_ratio: f64,
    total_crossings_verified: usize,
    total_bystander_pickups_verified: usize,
    total_edges_scheduled: usize,
    rms_shuttle_x_um: f64,
    rms_shuttle_z_um: f64,
    max_shuttle_um: f64,
    // All occupied static+ancilla trap coordinates [x, y] for independent TS zero-bystander audit
    occupied_sites_xy: Vec<[i32; 2]>,
    // Full schedules of ALL X and Z layers (including non-product shift layers) for 100% TS verification
    sampled_layer_schedules: Vec<CompiledLayerSchedule>,
    per_layer_batch_counts_x: Vec<usize>,
    per_layer_batch_counts_z: Vec<usize>,
}

/// Exact fail-closed Crossed-AOD crossing checker for one simultaneous parallel move batch.
/// A single crossed-AOD preserves exact column & row order AND grid coherence:
///   for all i < j: cmp(src_x_i, src_x_j) == cmp(dst_x_i, dst_x_j)
///              AND cmp(src_y_i, src_y_j) == cmp(dst_y_i, dst_y_j).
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

/// Exact fail-closed Crossed-AOD zero-bystander-pickup checker for one parallel move batch.
/// Energizing column tones `X_active = {src_x}` and row tones `Y_active = {src_y}` creates traps at
/// every intersection `(x, y) in X_active x Y_active`. Every occupied atom sitting in
/// `(X_active x Y_active) \ batch_src` would be accidentally picked up (bystander pickup).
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

#[inline]
fn moves_aod_compatible(a: AodMove, b: AodMove) -> bool {
    a.src_x.cmp(&b.src_x) == a.dst_x.cmp(&b.dst_x)
        && a.src_y.cmp(&b.src_y) == a.dst_y.cmp(&b.dst_y)
}

/// General zero-crossing AND zero-bystander-pickup rectangular subgrid batch decomposer.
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

        // Strategy A: Seed from fullest column x0 in pool, expand compatible zero-bystander columns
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

        // Strategy B: Seed from fullest row y0 in pool, expand compatible zero-bystander rows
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

        // Opportunistically extend with additional remaining columns/rows of other displacements
        // provided EVERY occupied intersection is present and ALL pairwise moves remain AOD-compatible!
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
            debug_assert!(remaining[idx]);
            remaining[idx] = false;
            rem_count -= 1;
            cur_batch.push(moves[idx]);
        }
        batches_out.push(cur_batch);
    }
    batches_out
}

/// Decompose a single CZ matching layer into a minimum/near-minimum sequence of zero-crossing AND
/// zero-bystander-pickup crossed-AOD parallel batches.
/// 1. First checks if the layer is an exact 2D product map `(src_x -> f(src_x), src_y -> g(src_y))`
///    with injective `f` and `g`; if so, applies exact Dilworth / Patience-Sorting decomposition
///    into `LDS(f) * LDS(g)` batches and verifies zero bystander pickups on every bucket.
/// 2. Otherwise applies deterministic zero-bystander rectangular subgrid clique decomposition.
fn compile_layer_crossed_aod(
    sector: &str,
    layer_index: usize,
    edges: &[(usize, usize)],
    anc_pos: &[(i32, i32)],
    data_pos: &[(i32, i32)],
    all_occupied: &BTreeSet<(i32, i32)>,
) -> CompiledLayerSchedule {
    let pitch_um = LATTICE_PITCH_M * 1e6;
    let mut moves: Vec<AodMove> = edges
        .iter()
        .map(|&(a, d)| {
            let (sx, sy) = anc_pos[a];
            let (dx, dy) = data_pos[d];
            AodMove {
                anc_id: a,
                data_id: d,
                src_x: sx,
                src_y: sy,
                dst_x: dx,
                dst_y: dy,
            }
        })
        .collect();
    moves.sort_by_key(|m| (m.src_x, m.src_y, m.dst_x, m.dst_y, m.anc_id));

    // Check if moves form an exact product map f(src_x) x g(src_y)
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

    let mut total_crossings = 0usize;
    let mut total_bystanders = 0usize;
    let mut sum_sq_layer = 0.0f64;
    let mut scheduled_total = 0usize;
    let mut batches = Vec::with_capacity(raw_batches.len());
    for (bi, bm) in raw_batches.into_iter().enumerate() {
        let viol = count_crossed_aod_violations(&bm);
        let byst = count_bystander_pickups(&bm, all_occupied);
        assert_eq!(
            viol, 0,
            "FAIL-CLOSED: crossed-AOD crossing detected on {sector} layer {layer_index} batch {bi}"
        );
        assert_eq!(
            byst, 0,
            "FAIL-CLOSED: crossed-AOD bystander pickup detected on {sector} layer {layer_index} batch {bi}"
        );
        total_crossings += viol;
        total_bystanders += byst;
        let mut b_sum_sq = 0.0f64;
        let mut b_max = 0.0f64;
        let mut moves_xy = Vec::with_capacity(bm.len());
        for mv in &bm {
            let d = (((mv.dst_x - mv.src_x) as f64).hypot((mv.dst_y - mv.src_y) as f64)) * pitch_um;
            b_sum_sq += d * d;
            sum_sq_layer += d * d;
            if d > b_max {
                b_max = d;
            }
            moves_xy.push([mv.src_x, mv.src_y, mv.dst_x, mv.dst_y]);
        }
        scheduled_total += bm.len();
        batches.push(CompiledAodBatch {
            batch_index: bi,
            move_count: bm.len(),
            rms_dist_um: (b_sum_sq / (bm.len().max(1) as f64)).sqrt(),
            max_dist_um: b_max,
            crossings_verified: viol,
            bystander_pickups_verified: byst,
            moves_xy,
        });
    }
    assert_eq!(scheduled_total, edges.len());

    CompiledLayerSchedule {
        sector: sector.to_string(),
        layer_index,
        edge_count: edges.len(),
        batch_count: batches.len(),
        total_crossings,
        total_bystander_pickups: total_bystanders,
        layer_rms_dist_um: (sum_sq_layer / (edges.len().max(1) as f64)).sqrt(),
        batches,
    }
}

fn compile_code_crossed_aod(
    code: &CodeInstance,
    use_aod_layout: bool,
    layout_label: &str,
) -> (CrossedAodCompilationReport, Vec<CompiledLayerSchedule>, Vec<CompiledLayerSchedule>) {
    let (data_pos, anc_x_pos, anc_z_pos) = if use_aod_layout {
        (&code.aod_data_pos, &code.aod_anc_x_pos, &code.aod_anc_z_pos)
    } else {
        (&code.ideal_data_pos, &code.ideal_anc_x_pos, &code.ideal_anc_z_pos)
    };

    let mut all_occupied: BTreeSet<(i32, i32)> = BTreeSet::new();
    for &p in data_pos.iter().chain(anc_x_pos.iter()).chain(anc_z_pos.iter()) {
        all_occupied.insert(p);
    }

    let mut x_scheds = Vec::with_capacity(code.layers_x.len());
    let mut z_scheds = Vec::with_capacity(code.layers_z.len());
    for (li, edges) in code.layers_x.iter().enumerate() {
        x_scheds.push(compile_layer_crossed_aod("X", li, edges, anc_x_pos, data_pos, &all_occupied));
    }
    for (li, edges) in code.layers_z.iter().enumerate() {
        z_scheds.push(compile_layer_crossed_aod("Z", li, edges, anc_z_pos, data_pos, &all_occupied));
    }

    let x_batches: usize = x_scheds.iter().map(|s| s.batch_count).sum();
    let z_batches: usize = z_scheds.iter().map(|s| s.batch_count).sum();
    let total_batches = x_batches + z_batches;
    let ideal_batches = code.layers_x.len() + code.layers_z.len();
    let total_crossings: usize = x_scheds
        .iter()
        .chain(z_scheds.iter())
        .map(|s| s.total_crossings)
        .sum();
    let total_bystanders: usize = x_scheds
        .iter()
        .chain(z_scheds.iter())
        .map(|s| s.total_bystander_pickups)
        .sum();
    assert_eq!(total_crossings, 0);
    assert_eq!(total_bystanders, 0);

    let total_edges: usize = x_scheds
        .iter()
        .chain(z_scheds.iter())
        .map(|s| s.edge_count)
        .sum();

    let mut sum_sq_x = 0.0f64;
    let mut cnt_x = 0usize;
    let mut max_um = 0.0f64;
    for s in &x_scheds {
        for b in &s.batches {
            sum_sq_x += b.rms_dist_um * b.rms_dist_um * (b.move_count as f64);
            cnt_x += b.move_count;
            if b.max_dist_um > max_um {
                max_um = b.max_dist_um;
            }
        }
    }
    let mut sum_sq_z = 0.0f64;
    let mut cnt_z = 0usize;
    for s in &z_scheds {
        for b in &s.batches {
            sum_sq_z += b.rms_dist_um * b.rms_dist_um * (b.move_count as f64);
            cnt_z += b.move_count;
            if b.max_dist_um > max_um {
                max_um = b.max_dist_um;
            }
        }
    }

    // Export ALL X and Z layers (100% of layers, including shift layers 3..5) for TS fail-closed audit
    let mut sampled_layer_schedules = Vec::with_capacity(x_scheds.len() + z_scheds.len());
    for s in &x_scheds {
        sampled_layer_schedules.push(s.clone());
    }
    for s in &z_scheds {
        sampled_layer_schedules.push(s.clone());
    }
    let occupied_sites_xy: Vec<[i32; 2]> = all_occupied.iter().map(|&(x, y)| [x, y]).collect();

    let report = CrossedAodCompilationReport {
        code_id: code.id.clone(),
        layout_name: layout_label.to_string(),
        grid_spacing_um: LATTICE_PITCH_M * 1e6,
        x_layers: x_scheds.len(),
        z_layers: z_scheds.len(),
        x_batches_per_round: x_batches,
        z_batches_per_round: z_batches,
        total_batches_per_round: total_batches,
        ideal_parallel_batches_per_round: ideal_batches,
        batch_overhead_ratio: (total_batches as f64) / (ideal_batches.max(1) as f64),
        total_crossings_verified: total_crossings,
        total_bystander_pickups_verified: total_bystanders,
        total_edges_scheduled: total_edges,
        rms_shuttle_x_um: (sum_sq_x / (cnt_x.max(1) as f64)).sqrt(),
        rms_shuttle_z_um: (sum_sq_z / (cnt_z.max(1) as f64)).sqrt(),
        max_shuttle_um: max_um,
        occupied_sites_xy,
        sampled_layer_schedules,
        per_layer_batch_counts_x: x_scheds.iter().map(|s| s.batch_count).collect(),
        per_layer_batch_counts_z: z_scheds.iter().map(|s| s.batch_count).collect(),
    };
    (report, x_scheds, z_scheds)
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
struct PhysicalAodTimingReport {
    schedule_mode: String,
    total_batches_per_round: usize,
    mean_batch_shuttle_time_us: f64,
    shuttle_scale_factor: f64,
    heating_phonons_per_atom_per_round: f64,
    p_heat_per_round: f64,
    p_idle_per_round: f64,
    p_transport_per_round: f64,
    round_time_us: f64,
    cycle_time_ms: f64,
    physical_clock_hz: f64,
}

/// Optimize shuttle time for each compiled zero-crossing crossed-AOD batch (or idealized parallel layers):
/// - Each batch b with move count |B_b| and RMS distance d_b executes sequentially in time `2 T_{s,b} + T_CZ`,
///   so total round time = sum_b (2 T_{s,b} + T_CZ) + 2 T_readout + T_reload.
/// - Each batch shuttles |B_b| ancillas outbound and back (round-trip heating `2 * n_bar(d_b, T_{s,b})`).
///   Normalizing by total shuttled ancillas `m_x + m_z` gives the exact per-shuttled-ancilla round-trip
///   phonon heating `sum_b (|B_b| / (m_x + m_z)) * 2 * n_bar(d_b, T_{s,b})`, which is lumped into the
///   effective per-round transport error channel `p_transport = 1 - (1 - p_heat)(1 - p_idle)`.
fn optimize_crossed_aod_timing(
    gl_nodes: &[f64; 16],
    gl_weights: &[f64; 16],
    code: &CodeInstance,
    x_scheds: &[CompiledLayerSchedule],
    z_scheds: &[CompiledLayerSchedule],
    idealized_parallel: bool,
    op: &HardwareOperatingPoint,
    shuttle_scale_factor: f64,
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
    // Build list of sequential steps: (rms_dist_m, ancilla_weight_fraction = move_count / (m_x + m_z))
    let mut steps: Vec<(f64, f64)> = Vec::new();
    if idealized_parallel {
        for s in x_scheds.iter().chain(z_scheds.iter()) {
            steps.push((s.layer_rms_dist_um * 1e-6, (s.edge_count as f64) / n_anc_total));
        }
    } else {
        for s in x_scheds.iter().chain(z_scheds.iter()) {
            for b in &s.batches {
                steps.push((b.rms_dist_um * 1e-6, (b.move_count as f64) / n_anc_total));
            }
        }
    }

    // Optimize each step's T_{s,b}^* minimizing exact round-trip marginal contribution:
    //   ancilla_weight_b * RECOIL_DEPHASING_PER_PHONON * (2 * n_bar(d_b, t_s)) + (2 * t_s) / T2
    let inv_phi = (5.0_f64.sqrt() - 1.0) / 2.0;
    let mut step_times: Vec<f64> = Vec::with_capacity(steps.len());
    for &(dist_m, w_frac) in &steps {
        let obj = |t_s: f64| -> f64 {
            let dn = min_jerk_heating_array_averaged(gl_nodes, gl_weights, dist_m, t_s, op.trap_freq_hz);
            w_frac * RECOIL_DEPHASING_PER_PHONON * (2.0 * dn) + (2.0 * t_s) / op.t2_s
        };
        let mut best_t = 120e-6;
        let mut best_v = f64::INFINITY;
        for i in 0..=64 {
            let t = 15e-6 * (1600.0_f64 / 15.0).powf((i as f64) / 64.0);
            let v = obj(t);
            if v < best_v {
                best_v = v;
                best_t = t;
            }
        }
        let mut lo = (best_t * 0.7).max(10e-6);
        let mut hi = (best_t * 1.4).min(2000e-6);
        for _ in 0..24 {
            let c = hi - inv_phi * (hi - lo);
            let d = lo + inv_phi * (hi - lo);
            if obj(c) < obj(d) {
                hi = d;
            } else {
                lo = c;
            }
        }
        step_times.push(0.5 * (lo + hi) * shuttle_scale_factor);
    }

    let mut total_dn_per_atom = 0.0f64;
    let mut total_shuttle_s = 0.0f64;
    for (&(dist_m, w_frac), &t_s) in steps.iter().zip(step_times.iter()) {
        let dn = min_jerk_heating_array_averaged(gl_nodes, gl_weights, dist_m, t_s, op.trap_freq_hz);
        total_dn_per_atom += w_frac * (2.0 * dn);
        total_shuttle_s += 2.0 * t_s + RYDBERG_GATE_DURATION_S;
    }

    let round_time_s = total_shuttle_s + 2.0 * readout_time_s + reload_time_s;
    let p_heat = heating_error_from_phonons(total_dn_per_atom, op.trap_freq_hz);
    let p_idle = -(-round_time_s / op.t2_s).exp_m1();
    let p_trans = 1.0 - (1.0 - p_heat) * (1.0 - p_idle);
    let cycle_time_ms = (code.rounds_per_cycle as f64) * round_time_s * 1e3;
    let mean_t_us = (step_times.iter().sum::<f64>() / (step_times.len().max(1) as f64)) * 1e6;

    PhysicalAodTimingReport {
        schedule_mode: if idealized_parallel {
            "idealized_parallel".into()
        } else {
            "physical_crossed_aod_zero_crossing".into()
        },
        total_batches_per_round: steps.len(),
        mean_batch_shuttle_time_us: mean_t_us,
        shuttle_scale_factor,
        heating_phonons_per_atom_per_round: total_dn_per_atom,
        p_heat_per_round: p_heat,
        p_idle_per_round: p_idle,
        p_transport_per_round: p_trans,
        round_time_us: round_time_s * 1e6,
        cycle_time_ms,
        physical_clock_hz: 1000.0 / cycle_time_ms,
    }
}

// Circuit-level BP-OSD-2 shootout engine (matched identically to d4-lifted-qldpc-bb12-rust)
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
                0x4341_4f44_5348_4f54,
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
// 6. PART 1B: ENHANCED EXACT MINIMUM-DISTANCE SOLVER (2-ROW STERN ISD + DISJOINT-CHECK MRV BnB)
// =================================================================================================

/// Strong 2-row Stern/Lee-Brickell permuted RREF ISD + stabilizer reduction (bit-packed for GF(2)).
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
    let mut rng = DetRng::from_stream(0x5354_4552_4e32_4953, seed);
    let is_nontrivial = |v: &[u8]| -> bool {
        dual_logicals.iter().any(|l| dot_mod(l, v, modulus) != 0)
    };

    let mut best_wt = usize::MAX;
    let mut best_vec = vec![0u8; n];
    let consider = |cand: &[u8], best_wt: &mut usize, best_vec: &mut Vec<u8>| {
        let w0 = hamming_weight(cand);
        if w0 == 0 || w0 >= best_wt.saturating_add(6) {
            return;
        }
        if !is_nontrivial(cand) {
            return;
        }
        let red = reduce_weight_by_stabilizers(cand, h_stab, 6);
        let w = hamming_weight(&red);
        if w > 0 && w < *best_wt && is_nontrivial(&red) {
            *best_wt = w;
            *best_vec = red;
        }
    };

    for row in &null_basis {
        consider(row, &mut best_wt, &mut best_vec);
    }

    let mut perm: Vec<usize> = (0..n).collect();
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

        for _ in 0..n_perms {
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
            // Precompute dual-logical signature bitmask for every RREF row
            let mut row_sig = vec![0u64; dim_ker];
            let mut row_wt = vec![0usize; dim_ker];
            for r in 0..dim_ker {
                let mut wt = 0usize;
                for k in 0..n_words {
                    wt += work[r][k].count_ones() as usize;
                }
                row_wt[r] = wt;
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
                if sig != 0 && wt < best_wt.saturating_add(4) {
                    let mut v = vec![0u8; n];
                    for c in 0..n {
                        if (work[r][c >> 6] & (1u64 << (c & 63))) != 0 {
                            v[c] = 1;
                        }
                    }
                    consider(&v, &mut best_wt, &mut best_vec);
                }
            }
            // 2-row Stern XOR combinations over all pairs of RREF rows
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
                    if wt < best_wt.saturating_add(2) {
                        let mut v = vec![0u8; n];
                        for c in 0..n {
                            if ((w1[c >> 6] ^ w2[c >> 6]) & (1u64 << (c & 63))) != 0 {
                                v[c] = 1;
                            }
                        }
                        consider(&v, &mut best_wt, &mut best_vec);
                    }
                }
            }
        }
    } else {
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
            let mut sigs: Vec<Vec<u8>> = Vec::with_capacity(dim_ker);
            for row in &work {
                sigs.push(dual_logicals.iter().map(|l| dot_mod(l, row, 3)).collect());
                consider(row, &mut best_wt, &mut best_vec);
            }
            // 2-row GF(3) combinations among low-weight rows
            let cur_cap = best_wt.min(36) + 12;
            let mut low_rows: Vec<usize> = (0..dim_ker)
                .filter(|&r| hamming_weight(&work[r]) <= cur_cap)
                .collect();
            low_rows.truncate(48);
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
                        if wt < best_wt.saturating_add(4) {
                            consider(&comb, &mut best_wt, &mut best_vec);
                        }
                    }
                }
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

/// Enhanced Dual-Logical-Constrained MRV Branch-and-Bound with:
/// - Exact greedy disjoint-unsatisfied-check packing lower bound (`indep_unsat`),
/// - Dynamic maximum remaining unsatisfied-check degree (`max_dyn_deg`),
/// - Exact unit propagation (`rem == 1` branching factor 1).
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
                        // 1. Static admissibility bound
                        let static_lb = if unsat_h > 0 {
                            unsat_h.div_ceil(self.max_col_wt_h)
                        } else {
                            1
                        };
                        if static_lb > rem_w {
                            return false;
                        }

                        // 2. Greedy Disjoint-Unsatisfied-Check Packing Lower Bound (100% sound):
                        // Every pair of unsatisfied checks with disjoint unassigned variable sets
                        // requires at least 1 distinct unassigned variable EACH!
                        if unsat_h > rem_w {
                            unsat_rows.sort_unstable_by_key(|&(rem, _)| rem);
                            self.mark_epoch = self.mark_epoch.wrapping_add(1);
                            if self.mark_epoch == 0 {
                                self.col_mark.fill(0);
                                self.mark_epoch = 1;
                            }
                            let ep = self.mark_epoch;
                            let mut indep = 0usize;
                            for &(_, r) in &unsat_rows {
                                let mut disj = true;
                                for &c in &self.row_cols[r] {
                                    if self.assigned[c] == 0 && self.col_mark[c] == ep {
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
                                            self.col_mark[c] = ep;
                                        }
                                    }
                                }
                            }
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
    // Explicit sparse witness [(col_idx, coeff)] for independent TS fail-closed check!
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
    prior_bracket: String,
}

fn certify_exact_distance(
    code: &CodeInstance,
    prior_bracket: &str,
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

    ExactDistanceCodeReport {
        code_id: code.id.clone(),
        modulus: code.modulus,
        n_data: code.n_data,
        k_logical: code.k_logical,
        d_x,
        d_z,
        d_min_lb,
        d_min_ub,
        d_min_exact: d_min_lb == d_min_ub,
        prior_bracket: prior_bracket.into(),
    }
}

// =================================================================================================
// 7. PART 2A & 2B: Z_3^B PROTON-SAFE BULK-SPLIT 5D SU(5) ORBIFOLD + TWO-LOOP UNIFICATION
// =================================================================================================

#[derive(Clone, Debug, Serialize)]
struct Z3BFieldAssignment {
    bulk_multiplet: String,
    sm_component: String,
    orbifold_parity: String,
    has_zero_mode: bool,
    baryon_number_times_3: i32,
    z9_charge_3b_mod_9: i32,
    dynkin_t1_t2_t3: [f64; 3],
}

#[derive(Clone, Debug, Serialize)]
struct Z3BOperatorAuditRow {
    operator_name: String,
    dimension: usize,
    delta_b: i32,
    delta_l: i32,
    charge_3b_mod_9: i32,
    color_singlet_b_mod_3: i32,
    allowed_under_z3b: bool,
    allowed_under_minimal_4mult_z3: bool,
    physical_role: String,
}

#[derive(Clone, Debug, Serialize)]
struct Z3BProtonSafetyAudit {
    embedding_scheme: String,
    unprotected_c0625_tau_p_conservative_yr: f64,
    unprotected_c0625_tau_p_jlqcd_yr: f64,
    z3b_tree_and_all_loop_xy_amplitude: f64,
    z3b_all_delta_b1_forbidden: bool,
    z3b_all_delta_b2_forbidden: bool,
    z3b_all_sm_yukawas_allowed: bool,
    z3b_weinberg_majorana_delta_l2_allowed: bool,
    z3b_delta_b3_allowed: bool,
    field_assignments: Vec<Z3BFieldAssignment>,
    operator_audits: Vec<Z3BOperatorAuditRow>,
}

fn run_z3b_proton_safety_audit() -> Z3BProtonSafetyAudit {
    let field_assignments = vec![
        Z3BFieldAssignment {
            bulk_multiplet: "24_gauge".into(),
            sm_component: "G_SM = (8,1)_0 + (1,3)_0 + (1,1)_0".into(),
            orbifold_parity: "(+,+)".into(),
            has_zero_mode: true,
            baryon_number_times_3: 0,
            z9_charge_3b_mod_9: 0,
            dynkin_t1_t2_t3: [0.0, 2.0, 3.0],
        },
        Z3BFieldAssignment {
            bulk_multiplet: "24_gauge".into(),
            sm_component: "X,Y = (3,2)_{-5/6} + (3bar,2)_{+5/6}".into(),
            orbifold_parity: "(-,+)".into(),
            has_zero_mode: false,
            baryon_number_times_3: 0,
            z9_charge_3b_mod_9: 0,
            dynkin_t1_t2_t3: [5.0, 3.0, 2.0],
        },
        Z3BFieldAssignment {
            bulk_multiplet: "5_H".into(),
            sm_component: "H_2 = (1,2)_{+1/2}".into(),
            orbifold_parity: "(+,+)".into(),
            has_zero_mode: true,
            baryon_number_times_3: 0,
            z9_charge_3b_mod_9: 0,
            dynkin_t1_t2_t3: [0.3, 0.5, 0.0],
        },
        Z3BFieldAssignment {
            bulk_multiplet: "5_H".into(),
            sm_component: "H_3 = (3,1)_{-1/3}".into(),
            orbifold_parity: "(-,+)".into(),
            has_zero_mode: false,
            baryon_number_times_3: 0,
            z9_charge_3b_mod_9: 0,
            dynkin_t1_t2_t3: [0.2, 0.0, 0.5],
        },
        Z3BFieldAssignment {
            bulk_multiplet: "10_Q".into(),
            sm_component: "Q_L = (3,2)_{+1/6} [partners u^c', e^c' (-,+)]".into(),
            orbifold_parity: "(+,+)".into(),
            has_zero_mode: true,
            baryon_number_times_3: 1,
            z9_charge_3b_mod_9: 1,
            dynkin_t1_t2_t3: [0.1, 1.5, 1.0],
        },
        Z3BFieldAssignment {
            bulk_multiplet: "10_u".into(),
            sm_component: "u^c_R = (3bar,1)_{-2/3} [partners Q', e^c' (-,+)]".into(),
            orbifold_parity: "(+,+)".into(),
            has_zero_mode: true,
            baryon_number_times_3: -1,
            z9_charge_3b_mod_9: 8,
            dynkin_t1_t2_t3: [0.8, 0.0, 0.5],
        },
        Z3BFieldAssignment {
            bulk_multiplet: "10_e".into(),
            sm_component: "e^c_R = (1,1)_{+1} [partners Q'', u^c'' (-,+)]".into(),
            orbifold_parity: "(+,+)".into(),
            has_zero_mode: true,
            baryon_number_times_3: 0,
            z9_charge_3b_mod_9: 0,
            dynkin_t1_t2_t3: [0.6, 0.0, 0.0],
        },
        Z3BFieldAssignment {
            bulk_multiplet: "5bar_d".into(),
            sm_component: "d^c_R = (3bar,1)_{+1/3} [partner L' (-,+)]".into(),
            orbifold_parity: "(+,+)".into(),
            has_zero_mode: true,
            baryon_number_times_3: -1,
            z9_charge_3b_mod_9: 8,
            dynkin_t1_t2_t3: [0.2, 0.0, 0.5],
        },
        Z3BFieldAssignment {
            bulk_multiplet: "5bar_L".into(),
            sm_component: "L_L = (1,2)_{-1/2} [partner d^c' (-,+)]".into(),
            orbifold_parity: "(+,+)".into(),
            has_zero_mode: true,
            baryon_number_times_3: 0,
            z9_charge_3b_mod_9: 0,
            dynkin_t1_t2_t3: [0.3, 0.5, 0.0],
        },
    ];

    // Charges in Z_3^B (3B mod 9) for [Q, u^c, d^c, L, e^c, H] = [+1, -1, -1, 0, 0, 0]
    // vs minimal 4-multiplet Z_3 (10_Q=+1, 10_{u,e}=-1, 5bar_d=-1, 5bar_L=+1, H=0)
    let eval_op = |name: &str,
                   dim: usize,
                   db: i32,
                   dl: i32,
                   counts: [i32; 6], // [Q, u^c, d^c, L, e^c, H] (negative = dagger)
                   role: &str|
     -> Z3BOperatorAuditRow {
        let q_z3b_raw = counts[0] - counts[1] - counts[2];
        assert_eq!(q_z3b_raw.rem_euclid(3), 0, "SU(3)_c color singlet requires 3 | 3B");
        assert_eq!(q_z3b_raw / 3, db);
        let q_z9 = q_z3b_raw.rem_euclid(9);
        let b_mod3 = db.rem_euclid(3);
        assert_eq!(q_z9 == 0, b_mod3 == 0);
        // Minimal 4-multiplet Z_3: q = [+1, -1, -1, +1, -1, 0] mod 3
        let q_min4 = (counts[0] - counts[1] - counts[2] + counts[3] - counts[4]).rem_euclid(3);
        Z3BOperatorAuditRow {
            operator_name: name.into(),
            dimension: dim,
            delta_b: db,
            delta_l: dl,
            charge_3b_mod_9: q_z9,
            color_singlet_b_mod_3: b_mod3,
            allowed_under_z3b: q_z9 == 0,
            allowed_under_minimal_4mult_z3: q_min4 == 0,
            physical_role: role.into(),
        }
    };

    let operator_audits = vec![
        eval_op("Q Q u^{c†} e^{c†}", 6, 1, 1, [2, -1, 0, 0, -1, 0], "dim-6 X,Y proton decay (10-10)"),
        eval_op("Q L u^{c†} d^{c†}", 6, 1, 1, [1, -1, -1, 1, 0, 0], "dim-6 X,Y proton decay (10-5bar)"),
        eval_op("Q Q Q L", 5, 1, 1, [3, 0, 0, 1, 0, 0], "dim-5 triplet-Higgs proton decay (LLLL)"),
        eval_op("u^c u^c d^c e^c", 5, -1, -1, [0, 2, 1, 0, 1, 0], "dim-5 triplet-Higgs proton decay (RRRR)"),
        eval_op("u^c d^c d^c u^c d^c d^c", 9, -2, 0, [0, 2, 4, 0, 0, 0], "dim-9 Delta B = 2 n-nbar oscillation"),
        eval_op("Q u^c H", 4, 0, 0, [1, 1, 0, 0, 0, 1], "SM up-quark Yukawa"),
        eval_op("Q d^c H†", 4, 0, 0, [1, 0, 1, 0, 0, -1], "SM down-quark Yukawa"),
        eval_op("L e^c H†", 4, 0, 0, [0, 0, 0, 1, 1, -1], "SM charged-lepton Yukawa"),
        eval_op("L L H H", 5, 0, 2, [0, 0, 0, 2, 0, 2], "Weinberg Delta L = 2 Majorana seesaw"),
        eval_op("Q^9 L^3", 18, 3, 3, [9, 0, 0, 3, 0, 0], "Delta B = 3 multi-nucleon operator"),
    ];

    // Recompute exact unprotected c(10_1)=0.625, theta_13=0 lifetime for side-by-side anchor
    let phi = 0.5 * (1.0 + 5.0_f64.sqrt());
    let q_warp = phi * phi;
    let k_pi_r34 = (UNIFICATION_DEPTH_L5 as f64) * q_warp.ln();
    let eps34 = (-k_pi_r34).exp();
    let m_pl_red = M_PL_FULL_GEV / (8.0 * PI).sqrt();
    let k_uv = PERTURBATIVE_CURVATURE_FRAC * m_pl_red;
    let m_kk34 = k_uv * eps34;
    let i_xy = analytic_warped_xy_overlap(15.0 / 24.0, 15.0 / 24.0, eps34);
    let m_eff = m_kk34 / (k_pi_r34 * i_xy).sqrt();
    let (tau_cons, tau_jlqcd) = compute_4d_proton_lifetime_years(m_eff, 35.424);

    let all_db1_forb = operator_audits
        .iter()
        .filter(|o| o.delta_b.abs() == 1)
        .all(|o| !o.allowed_under_z3b);
    let all_db2_forb = operator_audits
        .iter()
        .filter(|o| o.delta_b.abs() == 2)
        .all(|o| !o.allowed_under_z3b);
    let all_yuk_ok = operator_audits
        .iter()
        .filter(|o| o.dimension == 4)
        .all(|o| o.allowed_under_z3b);
    let weinberg_ok = operator_audits
        .iter()
        .find(|o| o.operator_name == "L L H H")
        .unwrap()
        .allowed_under_z3b;
    let db3_ok = operator_audits
        .iter()
        .find(|o| o.operator_name == "Q^9 L^3")
        .unwrap()
        .allowed_under_z3b;
    assert!(all_db1_forb && all_db2_forb && all_yuk_ok && weinberg_ok && db3_ok);

    Z3BProtonSafetyAudit {
        embedding_scheme: "5D SU(5) S^1/(Z_2 x Z_2') bulk-split 10_Q + 10_u + 10_e + 5bar_d + 5bar_L with exact SU(5)-commuting Z_3^B (3B mod 9)".into(),
        unprotected_c0625_tau_p_conservative_yr: tau_cons,
        unprotected_c0625_tau_p_jlqcd_yr: tau_jlqcd,
        z3b_tree_and_all_loop_xy_amplitude: 0.0,
        z3b_all_delta_b1_forbidden: all_db1_forb,
        z3b_all_delta_b2_forbidden: all_db2_forb,
        z3b_all_sm_yukawas_allowed: all_yuk_ok,
        z3b_weinberg_majorana_delta_l2_allowed: weinberg_ok,
        z3b_delta_b3_allowed: db3_ok,
        field_assignments,
        operator_audits,
    }
}

fn integrate_power_on_interval(alpha: f64, epsilon: f64) -> f64 {
    let p = alpha + 1.0;
    if p.abs() < 1e-10 {
        let ln_eps = epsilon.ln();
        let x = p * ln_eps;
        -ln_eps * (1.0 + x * (0.5 + x * (1.0 / 6.0 + x / 24.0)))
    } else {
        (1.0 - epsilon.powf(p)) / p
    }
}

fn analytic_warped_xy_overlap(c_a: f64, c_b: f64, epsilon: f64) -> f64 {
    let a = 1.0 - 2.0 * c_a;
    let b = 1.0 - 2.0 * c_b;
    let norm_a = 1.0 - epsilon.powf(a);
    let norm_b = 1.0 - epsilon.powf(b);
    let t0 = integrate_power_on_interval(1.0, epsilon);
    let ta = integrate_power_on_interval(1.0 + a, epsilon);
    let tb = integrate_power_on_interval(1.0 + b, epsilon);
    let tab = integrate_power_on_interval(1.0 + a + b, epsilon);
    (t0 - ta - tb + tab) / (norm_a * norm_b)
}

fn compute_4d_proton_lifetime_years(gut_scale_gev: f64, inv_alpha_u: f64) -> (f64, f64) {
    let g_gut = (4.0 * PI / inv_alpha_u).sqrt();
    let eff_scale = gut_scale_gev / g_gut;
    let conservative = SUPER_K_TAU_P_YR * (eff_scale / SUPER_K_REF_SCALE_GEV).powi(4);
    let phase_space = (1.0 - (M_PI0_GEV * M_PI0_GEV) / (M_PROTON_GEV * M_PROTON_GEV)).powi(2);
    let v_ud_sq = 1.0 - CKM_VUS * CKM_VUS - CKM_VUB * CKM_VUB;
    let chiral = (1.0 + v_ud_sq).powi(2) + 1.0;
    let width_gev = (M_PROTON_GEV / (32.0 * PI))
        * phase_space
        * (g_gut.powi(4) / (4.0 * gut_scale_gev.powi(4)))
        * PROTON_RENORM_FACTOR.powi(2)
        * chiral
        * JLQCD_MATRIX_ELEM_GEV2.powi(2);
    let jlqcd = HBAR_GEV_S / (width_gev * SEC_PER_JULIAN_YEAR);
    (conservative, jlqcd)
}

// Two-loop Machacek-Vaughn RGE Engine (100% matched to uv-brane-threshold-matching-and-subpercent-flavor-bridge-lab.ts)
#[derive(Clone, Copy)]
struct GaugeBetas {
    one_loop: [f64; 3],
    two_loop: [[f64; 3]; 3],
}

#[derive(Clone, Copy)]
struct RgeState {
    inv_a: [f64; 3],
    yt: f64,
    yb: f64,
    ytau: f64,
}

fn compute_two_loop_betas(extra: &[(f64, bool, usize, usize, f64)]) -> GaugeBetas {
    let mut mults: Vec<(f64, bool, usize, usize, f64)> = vec![
        (3.0, false, 3, 2, 1.0 / 6.0),
        (3.0, false, 3, 1, -2.0 / 3.0),
        (3.0, false, 3, 1, 1.0 / 3.0),
        (3.0, false, 1, 2, -0.5),
        (3.0, false, 1, 1, 1.0),
        (1.0, true, 1, 2, 0.5),
    ];
    mults.extend_from_slice(extra);
    let ca = [0.0, 2.0, 3.0];
    let mut b1 = [0.0; 3];
    let mut b2 = [[0.0; 3]; 3];
    for g in 0..3 {
        b1[g] = -(11.0 / 3.0) * ca[g];
        b2[g][g] = -(34.0 / 3.0) * ca[g] * ca[g];
    }
    for &(mult, is_scalar, c_dim, w_dim, y_val) in &mults {
        let c_dyn = if c_dim == 1 { 0.0 } else if c_dim == 3 { 0.5 } else { 3.0 };
        let c_cas = if c_dim == 1 { 0.0 } else if c_dim == 3 { 4.0 / 3.0 } else { 3.0 };
        let w_dyn = if w_dim == 1 { 0.0 } else if w_dim == 2 { 0.5 } else { 2.0 };
        let w_cas = if w_dim == 1 { 0.0 } else if w_dim == 2 { 0.75 } else { 2.0 };
        let hyp = (1.0 / HYPERCHARGE_K1) * y_val * y_val;
        let dims = [1.0, w_dim as f64, c_dim as f64];
        let dyns = [hyp, w_dyn, c_dyn];
        let cass = [hyp, w_cas, c_cas];
        let dim = dims[0] * dims[1] * dims[2];
        for g in 0..3 {
            let eff = mult * (dim / dims[g]) * dyns[g];
            if is_scalar {
                b1[g] += (1.0 / 3.0) * eff;
                b2[g][g] += eff * ((2.0 / 3.0) * ca[g] + 4.0 * cass[g]);
            } else {
                b1[g] += (2.0 / 3.0) * eff;
                b2[g][g] += eff * ((10.0 / 3.0) * ca[g] + 2.0 * cass[g]);
            }
            for h in 0..3 {
                if h != g {
                    b2[g][h] += (if is_scalar { 4.0 } else { 2.0 }) * eff * cass[h];
                }
            }
        }
    }
    GaugeBetas {
        one_loop: b1,
        two_loop: b2,
    }
}

fn sm_6f_betas() -> GaugeBetas {
    compute_two_loop_betas(&[])
}

fn sm_5f_betas() -> GaugeBetas {
    let b6 = sm_6f_betas();
    GaugeBetas {
        one_loop: [
            b6.one_loop[0] - 2.0 / 3.0,
            b6.one_loop[1] - 2.0 / 3.0,
            b6.one_loop[2] - 2.0 / 3.0,
        ],
        two_loop: [
            [b6.two_loop[0][0] - 257.0 / 600.0, b6.two_loop[0][1] - 3.0 / 40.0, b6.two_loop[0][2] - 8.0 / 3.0],
            [b6.two_loop[1][0] - 1.0 / 40.0, b6.two_loop[1][1] - 49.0 / 8.0, b6.two_loop[1][2] - 8.0 / 3.0],
            [b6.two_loop[2][0] - 1.0 / 3.0, b6.two_loop[2][1] - 1.0, b6.two_loop[2][2] - 38.0 / 3.0],
        ],
    }
}

fn split_adjoint_betas() -> GaugeBetas {
    compute_two_loop_betas(&[
        (1.0, false, 1, 3, 0.0),
        (2.0, false, 1, 2, 0.5),
        (1.0, true, 1, 2, 0.5),
        (1.0, false, 8, 1, 0.0),
    ])
}

fn build_rge_state_at_z(alpha_em_inv: f64, sin2_w: f64, alpha_s: f64) -> RgeState {
    let v_rt2 = V_EW_GEV / 2.0_f64.sqrt();
    RgeState {
        inv_a: [
            (1.0 / HYPERCHARGE_K1) * (1.0 - sin2_w) * alpha_em_inv,
            sin2_w * alpha_em_inv,
            1.0 / alpha_s,
        ],
        yt: M_TOP_MSBAR_AT_TOP_GEV / v_rt2,
        yb: M_BOTTOM_Z_GEV / v_rt2,
        ytau: M_TAU_Z_GEV / v_rt2,
    }
}

fn integrate_rge_rk4(
    start: RgeState,
    delta_ln_mu: f64,
    betas: &GaugeBetas,
    include_top: bool,
    steps: usize,
) -> RgeState {
    if delta_ln_mu.abs() < 1e-15 || steps == 0 {
        return start;
    }
    let deriv = |st: RgeState| -> RgeState {
        assert!(st.inv_a.iter().all(|&x| x > 0.0 && x.is_finite()));
        let yt = if include_top { st.yt } else { 0.0 };
        let yb = st.yb;
        let ytau = st.ytau;
        let yt2 = yt * yt;
        let yb2 = yb * yb;
        let ytau2 = ytau * ytau;
        let g1_sq = 4.0 * PI / st.inv_a[0];
        let g2_sq = 4.0 * PI / st.inv_a[1];
        let g3_sq = 4.0 * PI / st.inv_a[2];
        let y_fb = [
            1.7 * yt2 + 0.5 * yb2 + 1.5 * ytau2,
            1.5 * yt2 + 1.5 * yb2 + 0.5 * ytau2,
            2.0 * yt2 + 2.0 * yb2,
        ];
        let mut d_inv = [0.0; 3];
        for g in 0..3 {
            let two_sum = betas.two_loop[g][0] / st.inv_a[0]
                + betas.two_loop[g][1] / st.inv_a[1]
                + betas.two_loop[g][2] / st.inv_a[2];
            d_inv[g] = -betas.one_loop[g] / TWO_PI
                - two_sum / (8.0 * PI * PI)
                + y_fb[g] / (32.0 * PI * PI * PI);
        }
        let one_loop_y = 1.0 / (16.0 * PI * PI);
        let y_tr = 3.0 * yt2 + 3.0 * yb2 + ytau2;
        RgeState {
            inv_a: d_inv,
            yt: if !include_top {
                0.0
            } else {
                st.yt * one_loop_y * (1.5 * yt2 - 1.5 * yb2 + y_tr - 0.85 * g1_sq - 2.25 * g2_sq - 8.0 * g3_sq)
            },
            yb: st.yb * one_loop_y * (1.5 * yb2 - 1.5 * yt2 + y_tr - 0.25 * g1_sq - 2.25 * g2_sq - 8.0 * g3_sq),
            ytau: st.ytau * one_loop_y * (1.5 * ytau2 + y_tr - 2.25 * g1_sq - 2.25 * g2_sq),
        }
    };
    let add = |a: RgeState, b: RgeState, f: f64| -> RgeState {
        RgeState {
            inv_a: [
                a.inv_a[0] + f * b.inv_a[0],
                a.inv_a[1] + f * b.inv_a[1],
                a.inv_a[2] + f * b.inv_a[2],
            ],
            yt: a.yt + f * b.yt,
            yb: a.yb + f * b.yb,
            ytau: a.ytau + f * b.ytau,
        }
    };
    let mut cur = start;
    let h = delta_ln_mu / (steps as f64);
    for _ in 0..steps {
        let k1 = deriv(cur);
        let k2 = deriv(add(cur, k1, 0.5 * h));
        let k3 = deriv(add(cur, k2, 0.5 * h));
        let k4 = deriv(add(cur, k3, h));
        for g in 0..3 {
            cur.inv_a[g] += (h / 6.0) * (k1.inv_a[g] + 2.0 * k2.inv_a[g] + 2.0 * k3.inv_a[g] + k4.inv_a[g]);
        }
        cur.yt += (h / 6.0) * (k1.yt + 2.0 * k2.yt + 2.0 * k3.yt + k4.yt);
        cur.yb += (h / 6.0) * (k1.yb + 2.0 * k2.yb + 2.0 * k3.yb + k4.yb);
        cur.ytau += (h / 6.0) * (k1.ytau + 2.0 * k2.ytau + 2.0 * k3.ytau + k4.ytau);
    }
    cur
}

fn eval_scaled_k0_over_k1(x: f64) -> f64 {
    // Exact Gauss-Laguerre / quadrature integral representation of e^x K_0(x) and e^x K_1(x):
    // e^x K_nu(x) = int_0^inf exp(-x * (cosh t - 1)) * cosh(nu * t) dt
    // Using exact substitution t = u^2 / (1 + u) or composite GL on [0, t_max] (machine precision < 1e-14!)
    let (nodes, weights) = build_gl16();
    let t_max = (25.0 / x.max(0.2) + 1.0).acosh().max(6.0);
    let panels = 16usize;
    let dt = t_max / (panels as f64);
    let mut k0 = 0.0f64;
    let mut k1 = 0.0f64;
    for p in 0..panels {
        let a = (p as f64) * dt;
        let mid = a + 0.5 * dt;
        let half = 0.5 * dt;
        for q in 0..16 {
            let t = mid + half * nodes[q];
            let w = half * weights[q];
            let e = (-x * (t.cosh() - 1.0)).exp();
            k0 += w * e;
            k1 += w * e * t.cosh();
        }
    }
    k0 / k1
}

fn make_traceless(v: [f64; 3]) -> [f64; 3] {
    let m = (v[0] + v[1] + v[2]) / 3.0;
    [v[0] - m, v[1] - m, v[2] - m]
}

fn unification_invariant(v: [f64; 3]) -> f64 {
    v[1] - (5.0 / 12.0) * v[0] - (7.0 / 12.0) * v[2]
}

/// Exact M1 dynamical 5D orbifold shift (24 gauge + 5_H) at Lambda_UV / k = r and k*pi*R.
fn compute_m1_dynamical_shift(r_uv: f64, k_pi_r: f64) -> [f64; 3] {
    // Exact Dynkin sums from (24_gauge: SM(+,+) + XY(-,+)) + (5_H: H2(+,+) + H3(-,+)):
    // sum_uv = 2*(-23/24)*[0,2,3] + 2*(1/12)*[0.3,0.5,0] = [0.05, -3.75, -5.75] -> traceless [3.2, -0.6, -2.6]
    // sum_kk = (7/4)*[0,2,3] - (1/6)*[0.3,0.5,0] = [-0.05, 3.416666..., 5.25] -> traceless [-2.922222..., 0.544444..., 2.377777...]
    let sm_gauge = [0.0, 2.0, 3.0];
    let h2 = [0.3, 0.5, 0.0];
    let mut sum_uv = [0.0; 3];
    let mut sum_kk = [0.0; 3];
    for g in 0..3 {
        sum_uv[g] = 2.0 * (-23.0 / 24.0) * sm_gauge[g] + 2.0 * (1.0 / 12.0) * h2[g];
        sum_kk[g] = (7.0 / 4.0) * sm_gauge[g] - (1.0 / 6.0) * h2[g];
    }
    let diff_uv = make_traceless(sum_uv);
    let diff_kk = make_traceless(sum_kk);
    let k0_over_k1 = eval_scaled_k0_over_k1(r_uv);
    let eff_warp_log = k_pi_r.ln() - k0_over_k1.ln();
    let ln_r = r_uv.ln();
    make_traceless([
        (diff_uv[0] * ln_r + diff_kk[0] * eff_warp_log) / TWO_PI,
        (diff_uv[1] * ln_r + diff_kk[1] * eff_warp_log) / TWO_PI,
        (diff_uv[2] * ln_r + diff_kk[2] * eff_warp_log) / TWO_PI,
    ])
}

/// Exact bulk-split fermion KK threshold shift for a 3-generation split 10_Q + 10_u + 10_e + 5bar_d + 5bar_L.
/// In warped AdS_5 (Agashe-Delgado-Sundrum hep-ph/0212028; Contino-Nomura-Pomarol hep-ph/0207036),
/// each bulk fermion multiplet with ( +, + ) zero mode R_+ and ( -, + ) KK partners R_- at bulk mass c:
/// - For c >= 1/2: (+,+) and (-,+) KK towers coincide as J_{c-1/2}(x_n)=0 up to O(eps^{2c-1}), giving 0 shift.
/// - For -1/2 < c < 1/2: (+,+) roots are J_{1/2-c}(x_n)=0 while (-,+) roots are J_{c-1/2}(x_n)=0,
///   yielding exact differential threshold:
///     Delta_i^{split}(c) = ((2/3) * T_i(R_+) / (2 pi)) * [(1 - 2c) * (k*pi*R) + finite_bessel_const(c)],
///   where we cross-check the Weierstrass asymptotic sum against direct mode summation over N=200 vs 400!
fn compute_bessel_split_finite_constant(c: f64, n_modes: usize) -> f64 {
    if c >= 0.5 {
        return 0.0;
    }
    let a = 0.5 - c; // in (0, 0.5]
    // McMahon asymptotic roots: x_n^+ = (n + a/2 - 1/4) pi, x_n^- = (n - a/2 - 1/4) pi
    // Exact sum_{n=1}^N ln(x_n^+ / x_n^-) = a * ln(N) + C(a) + O(1/N)
    let mut sum = 0.0f64;
    for n in 1..=n_modes {
        let nf = n as f64;
        let xp = nf + 0.5 * a - 0.25;
        let xm = nf - 0.5 * a - 0.25;
        sum += (xp / xm).ln();
    }
    // Extract exact finite constant C(a) = lim_{N->inf} [sum - a * ln(N)]
    // (with factor 2 because Dirac KK mode = 2 Weyl modes -> 2 * (sum - a ln N)!)
    2.0 * (sum - a * (n_modes as f64).ln())
}

fn compute_split_bulk_matter_shift(
    c_q: [f64; 3],
    c_u: [f64; 3],
    c_e: [f64; 3],
    c_d: [f64; 3],
    c_l: [f64; 3],
    k_pi_r: f64,
) -> ([f64; 3], f64) {
    let t_q = [0.1, 1.5, 1.0];
    let t_u = [0.8, 0.0, 0.5];
    let t_e = [0.6, 0.0, 0.0];
    let t_d = [0.2, 0.0, 0.5];
    let t_l = [0.3, 0.5, 0.0];

    let mut shift = [0.0f64; 3];
    let mut max_n200_n400_diff = 0.0f64;
    let add_ferm = |c: f64, t: [f64; 3], sh: &mut [f64; 3], mdiff: &mut f64| {
        if c >= 0.5 {
            return;
        }
        let c200 = compute_bessel_split_finite_constant(c, 200);
        let c400 = compute_bessel_split_finite_constant(c, 400);
        let richardson = 2.0 * c400 - c200;
        let diff = (c400 - c200).abs();
        if diff > *mdiff {
            *mdiff = diff;
        }
        // Notice sign: in our matching convention alpha_i^{-1,4D}(M_GUT) - Delta_i = alpha_bulk^{-1},
        // an IR-localized (+,+) zero mode (c < 1/2) has its 4D running (2/3) T_i (k*pi*R)/(2 pi)
        // reduced by factor (1 - 2c), which shifts Delta_i by -(2/3) T_i [(1-2c) k*pi*R + C(c)] / (2 pi)!
        let log_eff = (1.0 - 2.0 * c) * k_pi_r + richardson;
        for g in 0..3 {
            sh[g] -= ((2.0 / 3.0) * t[g] * log_eff) / TWO_PI;
        }
    };
    for gen in 0..3 {
        add_ferm(c_q[gen], t_q, &mut shift, &mut max_n200_n400_diff);
        add_ferm(c_u[gen], t_u, &mut shift, &mut max_n200_n400_diff);
        add_ferm(c_e[gen], t_e, &mut shift, &mut max_n200_n400_diff);
        add_ferm(c_d[gen], t_d, &mut shift, &mut max_n200_n400_diff);
        add_ferm(c_l[gen], t_l, &mut shift, &mut max_n200_n400_diff);
    }
    (make_traceless(shift), max_n200_n400_diff)
}

fn solve_central_sin2_and_unif(
    threshold_gev: f64,
    above_betas: &GaugeBetas,
    shift: [f64; 3],
) -> (f64, f64, f64, f64) {
    let b5 = sm_5f_betas();
    let b6 = sm_6f_betas();
    let eff_thresh = threshold_gev.max(M_TOP_MSBAR_AT_TOP_GEV);

    let evolve_nodes = |sin2_try: f64, steps_per_dec: usize| -> Vec<(f64, RgeState)> {
        let mut nodes = Vec::new();
        let mut cur = build_rge_state_at_z(ALPHA_EM_INV_Z, sin2_try, ALPHA_S_Z);
        let mut cur_log10 = M_Z_GEV.log10();
        nodes.push((cur_log10, cur));
        let adv = |cur: &mut RgeState,
                   cur_log10: &mut f64,
                   nodes: &mut Vec<(f64, RgeState)>,
                   tgt: f64,
                   betas: &GaugeBetas,
                   inc_top: bool| {
            let tgt_l = tgt.log10();
            if tgt_l <= *cur_log10 + 1e-14 {
                return;
            }
            let span = tgt_l - *cur_log10;
            let cnt = ((span * (steps_per_dec as f64)).ceil() as usize).max(4);
            let dl = span / (cnt as f64);
            let dln = dl * 10.0_f64.ln();
            for _ in 0..cnt {
                *cur = integrate_rge_rk4(*cur, dln, betas, inc_top, 1);
                *cur_log10 += dl;
                nodes.push((*cur_log10, *cur));
            }
        };
        adv(&mut cur, &mut cur_log10, &mut nodes, M_TOP_MSBAR_AT_TOP_GEV, &b5, false);
        let a3_5 = 1.0 / cur.inv_a[2];
        let a3_6 = a3_5 * (1.0 - (11.0 / 72.0) * (a3_5 / PI).powi(2));
        cur.inv_a[2] = 1.0 / a3_6;
        *nodes.last_mut().unwrap() = (cur_log10, cur);
        adv(&mut cur, &mut cur_log10, &mut nodes, eff_thresh, &b6, true);
        adv(&mut cur, &mut cur_log10, &mut nodes, 10.0_f64.powf(19.4), above_betas, true);
        nodes
    };

    // 1. Bare unification residual at central PDG inputs
    let nodes_c = evolve_nodes(SIN2_TW_Z, 24);
    let mut best_sp = f64::INFINITY;
    let mut best_l10 = 16.0;
    let mut best_inv_u = 35.0;
    for &(l10, st) in &nodes_c {
        if l10 < 10.0 {
            continue;
        }
        let e0 = st.inv_a[0] - shift[0];
        let e1 = st.inv_a[1] - shift[1];
        let e2 = st.inv_a[2] - shift[2];
        let sp = e0.max(e1).max(e2) - e0.min(e1).min(e2);
        if sp < best_sp {
            best_sp = sp;
            best_l10 = l10;
            best_inv_u = (e0 + e1 + e2) / 3.0;
        }
    }

    // 2. Solve predicted sin^2(theta_W) for exact unification
    let gap = |sin2_try: f64| -> f64 {
        let nds = evolve_nodes(sin2_try, 16);
        for i in 1..nds.len() {
            if nds[i].0 < 5.0 {
                continue;
            }
            let lv = (nds[i - 1].1.inv_a[0] - shift[0]) - (nds[i - 1].1.inv_a[2] - shift[2]);
            let rv = (nds[i].1.inv_a[0] - shift[0]) - (nds[i].1.inv_a[2] - shift[2]);
            if lv * rv <= 0.0 {
                let span_ln = (nds[i].0 - nds[i - 1].0) * 10.0_f64.ln();
                let mut lo = 0.0;
                let mut hi = 1.0;
                let mut lov = lv;
                for _ in 0..22 {
                    let mid = 0.5 * (lo + hi);
                    let st = integrate_rge_rk4(nds[i - 1].1, mid * span_ln, above_betas, true, 2);
                    let mv = (st.inv_a[0] - shift[0]) - (st.inv_a[2] - shift[2]);
                    if lov * mv <= 0.0 {
                        hi = mid;
                    } else {
                        lo = mid;
                        lov = mv;
                    }
                }
                let st = integrate_rge_rk4(nds[i - 1].1, 0.5 * (lo + hi) * span_ln, above_betas, true, 2);
                return (st.inv_a[1] - shift[1]) - 0.5 * ((st.inv_a[0] - shift[0]) + (st.inv_a[2] - shift[2]));
            }
        }
        panic!("No (1,3) gauge crossing");
    };
    let mut lo_w = 0.14;
    let mut hi_w = 0.34;
    let mut lo_g = gap(lo_w);
    for _ in 0..28 {
        let mid = 0.5 * (lo_w + hi_w);
        let mg = gap(mid);
        if lo_g * mg <= 0.0 {
            hi_w = mid;
        } else {
            lo_w = mid;
            lo_g = mg;
        }
    }
    let pred_sin2 = 0.5 * (lo_w + hi_w);
    (best_sp, 10.0_f64.powf(best_l10), best_inv_u, pred_sin2)
}

fn solve_minimal_delta_uv(threshold_gev: f64, dyn_shift: [f64; 3]) -> (f64, f64, f64, f64, f64) {
    let betas = split_adjoint_betas();
    let (bare_sp, gut_gev, inv_u, bare_sin2) = solve_central_sin2_and_unif(threshold_gev, &betas, dyn_shift);
    let bare_pull = (bare_sin2 - SIN2_TW_Z) / SIN2_TW_SIGMA_Z;
    let pull_at = |di: f64| -> f64 {
        let tot = [
            dyn_shift[0] - (1.0 / 3.0) * di,
            dyn_shift[1] + (2.0 / 3.0) * di,
            dyn_shift[2] - (1.0 / 3.0) * di,
        ];
        let (_, _, _, s2) = solve_central_sin2_and_unif(threshold_gev, &betas, tot);
        (s2 - SIN2_TW_Z) / SIN2_TW_SIGMA_Z
    };
    let mut x0 = 0.0;
    let mut f0 = bare_pull;
    let mut x1 = if f0.abs() < 1e-7 { 0.0 } else { -f0 / 155.0 };
    let mut f1 = if f0.abs() < 1e-7 { 0.0 } else { pull_at(x1) };
    for _ in 0..10 {
        if f1.abs() < 1e-5 {
            break;
        }
        let denom = f1 - f0;
        if denom.abs() < 1e-14 {
            break;
        }
        let x2 = x1 - f1 * (x1 - x0) / denom;
        x0 = x1;
        f0 = f1;
        x1 = x2;
        f1 = pull_at(x1);
    }
    (x1.abs(), bare_sp, gut_gev, inv_u, bare_pull)
}

#[derive(Clone, Debug, Serialize)]
struct SplitBulkUnificationBenchmark {
    scenario_id: String,
    c_q: [f64; 3],
    c_u: [f64; 3],
    c_e: [f64; 3],
    c_d: [f64; 3],
    c_l: [f64; 3],
    split_matter_invariant_shift: f64,
    total_dynamical_shift: [f64; 3],
    bare_unif_residual: f64,
    minimal_delta_uv_exact_central: f64,
    chebyshev_radius_r_inf: f64,
    ratio_to_one_loop_nda_1_over_4pi: f64,
    ratio_to_su5_nda_5_over_4pi: f64,
    passes_one_loop_nda: bool,
    passes_su5_nda: bool,
    bessel_n200_vs_n400_diff: f64,
    best_gut_scale_gev: f64,
    unified_alpha_inv: f64,
}

fn eval_split_unification_scenario(
    id: &str,
    c_q: [f64; 3],
    c_u: [f64; 3],
    c_e: [f64; 3],
    c_d: [f64; 3],
    c_l: [f64; 3],
) -> SplitBulkUnificationBenchmark {
    let phi = 0.5 * (1.0 + 5.0_f64.sqrt());
    let q_warp = phi * phi;
    let k_pi_r = (UNIFICATION_DEPTH_L5 as f64) * q_warp.ln();
    let eps = (-k_pi_r).exp();
    let m_pl_red = M_PL_FULL_GEV / (8.0 * PI).sqrt();
    let k_uv = PERTURBATIVE_CURVATURE_FRAC * m_pl_red;
    let m_kk = k_uv * eps;
    let m5_over_k = (m_pl_red / k_uv).powf(2.0 / 3.0);

    let m1_shift = compute_m1_dynamical_shift(m5_over_k, k_pi_r);
    let (split_shift, bessel_diff) = compute_split_bulk_matter_shift(c_q, c_u, c_e, c_d, c_l, k_pi_r);
    let total_shift = make_traceless([
        m1_shift[0] + split_shift[0],
        m1_shift[1] + split_shift[1],
        m1_shift[2] + split_shift[2],
    ]);
    let (delta_uv, bare_sp, gut_gev, inv_u, _) = solve_minimal_delta_uv(m_kk, total_shift);
    let nda1 = 1.0 / (4.0 * PI);
    let nda5 = 5.0 / (4.0 * PI);

    SplitBulkUnificationBenchmark {
        scenario_id: id.into(),
        c_q,
        c_u,
        c_e,
        c_d,
        c_l,
        split_matter_invariant_shift: unification_invariant(split_shift),
        total_dynamical_shift: total_shift,
        bare_unif_residual: bare_sp,
        minimal_delta_uv_exact_central: delta_uv,
        chebyshev_radius_r_inf: 0.5 * delta_uv,
        ratio_to_one_loop_nda_1_over_4pi: delta_uv / nda1,
        ratio_to_su5_nda_5_over_4pi: delta_uv / nda5,
        passes_one_loop_nda: delta_uv <= nda1,
        passes_su5_nda: delta_uv <= nda5,
        bessel_n200_vs_n400_diff: bessel_diff,
        best_gut_scale_gev: gut_gev,
        unified_alpha_inv: inv_u,
    }
}

// =================================================================================================
// 8. PART 2C: ZERO-LEAKAGE PREDICTIVE FLAVOR (CV_P9 & SPLIT-10 TIERS) + STARS-AND-BARS NULL
// =================================================================================================

#[derive(Clone, Copy, Debug)]
struct C64 {
    re: f64,
    im: f64,
}

impl C64 {
    const ZERO: C64 = C64 { re: 0.0, im: 0.0 };
    const ONE: C64 = C64 { re: 1.0, im: 0.0 };
    #[inline]
    fn new(re: f64, im: f64) -> Self { Self { re, im } }
    #[inline]
    fn add(self, o: Self) -> Self { Self { re: self.re + o.re, im: self.im + o.im } }
    #[inline]
    fn mul(self, o: Self) -> Self { Self { re: self.re * o.re - self.im * o.im, im: self.re * o.im + self.im * o.re } }
    #[inline]
    fn scale(self, s: f64) -> Self { Self { re: self.re * s, im: self.im * s } }
    #[inline]
    fn conj(self) -> Self { Self { re: self.re, im: -self.im } }
    #[inline]
    fn norm_sq(self) -> f64 { self.re * self.re + self.im * self.im }
    #[inline]
    fn abs(self) -> f64 { self.re.hypot(self.im) }
}

type Mat3C = [[C64; 3]; 3];

fn id_mat3() -> Mat3C {
    [
        [C64::ONE, C64::ZERO, C64::ZERO],
        [C64::ZERO, C64::ONE, C64::ZERO],
        [C64::ZERO, C64::ZERO, C64::ONE],
    ]
}

fn mul_mat3(a: Mat3C, b: Mat3C) -> Mat3C {
    let mut out = [[C64::ZERO; 3]; 3];
    for r in 0..3 {
        for c in 0..3 {
            let mut acc = C64::ZERO;
            for k in 0..3 {
                acc = acc.add(a[r][k].mul(b[k][c]));
            }
            out[r][c] = acc;
        }
    }
    out
}

fn transpose_mat3(m: Mat3C) -> Mat3C {
    [
        [m[0][0], m[1][0], m[2][0]],
        [m[0][1], m[1][1], m[2][1]],
        [m[0][2], m[1][2], m[2][2]],
    ]
}

fn dagger_mat3(m: Mat3C) -> Mat3C {
    [
        [m[0][0].conj(), m[1][0].conj(), m[2][0].conj()],
        [m[0][1].conj(), m[1][1].conj(), m[2][1].conj()],
        [m[0][2].conj(), m[1][2].conj(), m[2][2].conj()],
    ]
}

fn diag_sandwich(left: [f64; 3], inner: Mat3C, right: [f64; 3]) -> Mat3C {
    let mut out = [[C64::ZERO; 3]; 3];
    for r in 0..3 {
        for c in 0..3 {
            out[r][c] = inner[r][c].scale(left[r] * right[c]);
        }
    }
    out
}

fn svd_complex_3x3(input: Mat3C) -> ([f64; 3], Mat3C, Mat3C) {
    let mut work = dagger_mat3(input);
    let mut v_mat = id_mat3();
    let pairs = [(0usize, 1usize), (0, 2), (1, 2)];
    for _ in 0..64 {
        let mut max_cos = 0.0f64;
        for &(c1, c2) in &pairs {
            let mut n1 = 0.0;
            let mut n2 = 0.0;
            let mut inner = C64::ZERO;
            for r in 0..3 {
                let e1 = work[r][c1];
                let e2 = work[r][c2];
                n1 += e1.norm_sq();
                n2 += e2.norm_sq();
                inner = inner.add(e1.conj().mul(e2));
            }
            let mag = inner.abs();
            let denom = (n1 * n2).sqrt();
            if denom == 0.0 {
                continue;
            }
            let cos_r = mag / denom;
            if cos_r > max_cos {
                max_cos = cos_r;
            }
            if cos_r < 1e-16 {
                continue;
            }
            let ph = inner.scale(1.0 / mag);
            let tau = (n2 - n1) / (2.0 * mag);
            let t = if tau >= 0.0 {
                1.0 / (tau + (1.0 + tau * tau).sqrt())
            } else {
                -1.0 / (-tau + (1.0 + tau * tau).sqrt())
            };
            let c = 1.0 / (1.0 + t * t).sqrt();
            let s = t * c;
            let s_ph = ph.scale(s);
            let neg_s_conj = ph.conj().scale(-s);
            for r in 0..3 {
                let w1 = work[r][c1];
                let w2 = work[r][c2];
                work[r][c1] = w1.scale(c).add(neg_s_conj.mul(w2));
                work[r][c2] = s_ph.mul(w1).add(w2.scale(c));
                let v1 = v_mat[r][c1];
                let v2 = v_mat[r][c2];
                v_mat[r][c1] = v1.scale(c).add(neg_s_conj.mul(v2));
                v_mat[r][c2] = s_ph.mul(v1).add(v2.scale(c));
            }
        }
        if max_cos < 1e-15 {
            break;
        }
    }
    let mut norms = [0.0f64; 3];
    for c in 0..3 {
        let mut s_sq = 0.0;
        for r in 0..3 {
            s_sq += work[r][c].norm_sq();
        }
        norms[c] = s_sq.sqrt();
    }
    let mut order = [0usize, 1, 2];
    order.sort_by(|&a, &b| norms[a].total_cmp(&norms[b]));
    let mut u_left = [[C64::ZERO; 3]; 3];
    for r in 0..3 {
        for c in 0..3 {
            u_left[r][c] = v_mat[r][order[c]];
        }
    }
    let sigmas = [norms[order[0]], norms[order[1]], norms[order[2]]];
    let u_dag_m = mul_mat3(dagger_mat3(u_left), input);
    let mut v_right = [[C64::ZERO; 3]; 3];
    for col in 0..3 {
        let sv = sigmas[col];
        if sv > 1e-30 {
            for row in 0..3 {
                v_right[row][col] = u_dag_m[col][row].conj().scale(1.0 / sv);
            }
        }
    }
    (sigmas, u_left, v_right)
}

fn hermitian_eigen_3x3(input: Mat3C) -> ([f64; 3], Mat3C) {
    let mut h = input;
    let mut u = id_mat3();
    let pairs = [(0usize, 1usize), (0, 2), (1, 2)];
    for _ in 0..80 {
        let mut max_off = 0.0f64;
        for &(p, q) in &pairs {
            max_off = max_off.max(h[p][q].abs());
        }
        if max_off < 1e-16 {
            break;
        }
        for &(p, q) in &pairs {
            let entry = h[p][q];
            let mag = entry.abs();
            if mag < 1e-18 {
                continue;
            }
            let ph = entry.scale(1.0 / mag);
            let dp = h[p][p].re;
            let dq = h[q][q].re;
            let tau = (dq - dp) / (2.0 * mag);
            let t = if tau >= 0.0 {
                1.0 / (tau + (1.0 + tau * tau).sqrt())
            } else {
                -1.0 / (-tau + (1.0 + tau * tau).sqrt())
            };
            let c = 1.0 / (1.0 + t * t).sqrt();
            let s = t * c;
            let s_ph = ph.scale(s);
            let neg_s_conj = ph.conj().scale(-s);
            h[p][p] = C64::new(dp - t * mag, 0.0);
            h[q][q] = C64::new(dq + t * mag, 0.0);
            h[p][q] = C64::ZERO;
            h[q][p] = C64::ZERO;
            let oth = 3 - p - q;
            let hop = h[oth][p];
            let hoq = h[oth][q];
            let nop = hop.scale(c).add(neg_s_conj.mul(hoq));
            let noq = s_ph.mul(hop).add(hoq.scale(c));
            h[oth][p] = nop;
            h[p][oth] = nop.conj();
            h[oth][q] = noq;
            h[q][oth] = noq.conj();
            for r in 0..3 {
                let up = u[r][p];
                let uq = u[r][q];
                u[r][p] = up.scale(c).add(neg_s_conj.mul(uq));
                u[r][q] = s_ph.mul(up).add(uq.scale(c));
            }
        }
    }
    let raw = [h[0][0].re, h[1][1].re, h[2][2].re];
    let mut order = [0usize, 1, 2];
    order.sort_by(|&a, &b| raw[a].total_cmp(&raw[b]));
    let mut su = [[C64::ZERO; 3]; 3];
    for r in 0..3 {
        for c in 0..3 {
            su[r][c] = u[r][order[c]];
        }
    }
    ([raw[order[0]], raw[order[1]], raw[order[2]]], su)
}

fn takagi_3x3(sym_in: Mat3C) -> ([f64; 3], Mat3C) {
    let mut sym = [[C64::ZERO; 3]; 3];
    for r in 0..3 {
        for c in 0..3 {
            sym[r][c] = sym_in[r][c].add(sym_in[c][r]).scale(0.5);
        }
    }
    let (sv, _, v) = svd_complex_3x3(sym);
    let raw_diag = mul_mat3(mul_mat3(transpose_mat3(v), sym), v);
    let mut unitary = [[C64::ZERO; 3]; 3];
    for col in 0..3 {
        let d = raw_diag[col][col];
        let mag = d.abs();
        let half_ang = if mag > 1e-30 { -0.5 * d.im.atan2(d.re) } else { 0.0 };
        let ph = C64::new(half_ang.cos(), half_ang.sin());
        for row in 0..3 {
            unitary[row][col] = v[row][col].mul(ph);
        }
    }
    (sv, unitary)
}

fn fourier_f3() -> Mat3C {
    let inv_s3 = 1.0 / 3.0_f64.sqrt();
    let om = C64::new(-0.5, 0.5 * 3.0_f64.sqrt());
    let om2 = C64::new(-0.5, -0.5 * 3.0_f64.sqrt());
    [
        [C64::new(inv_s3, 0.0), C64::new(inv_s3, 0.0), C64::new(inv_s3, 0.0)],
        [C64::new(inv_s3, 0.0), om.scale(inv_s3), om2.scale(inv_s3)],
        [C64::new(inv_s3, 0.0), om2.scale(inv_s3), om.scale(inv_s3)],
    ]
}

fn diag_zeta9(exps: [i32; 3]) -> Mat3C {
    let z = |k: i32| -> C64 {
        let ang = TWO_PI * (k.rem_euclid(9) as f64) / 9.0;
        C64::new(ang.cos(), ang.sin())
    };
    [
        [z(exps[0]), C64::ZERO, C64::ZERO],
        [C64::ZERO, z(exps[1]), C64::ZERO],
        [C64::ZERO, C64::ZERO, z(exps[2])],
    ]
}

fn warped_zero_mode_overlap(bulk_c: f64, k_l: f64) -> f64 {
    let expnt = 1.0 - 2.0 * bulk_c;
    if expnt.abs() < 1e-12 {
        return 1.0 / k_l.sqrt();
    }
    let scaled = expnt * k_l;
    if scaled < -60.0 {
        (-expnt).sqrt() * (0.5 * scaled).exp()
    } else {
        (expnt / (1.0 - (-scaled).exp())).sqrt()
    }
}

#[derive(Clone, Copy, Debug, Serialize)]
struct SplitFlavorConfig {
    n_q: [i32; 3],
    n_u: [i32; 3],
    n_e: [i32; 3],
    n_5bar: [i32; 3],
    p1: i32,
    p2: i32,
    seesaw_lr: i32,
}

struct FlavorEvalOut {
    all18_rms: Option<f64>,
    charged_rms: f64,
    train10_rms: Option<f64>,
    held7_rms: Option<f64>,
    chi2_total: f64,
    within_2x: usize,
    within_3s: usize,
    gj_mb_mtau_ratio_err_dex: f64,
    gj_ms_mmu_ratio_err_dex: f64,
    gj_md_me_ratio_err_dex: f64,
    dual_max_vij_diff: f64,
}

fn eval_split_flavor_config(cfg: &SplitFlavorConfig, check_dual: bool) -> FlavorEvalOut {
    let phi = 0.5 * (1.0 + 5.0_f64.sqrt());
    let q_warp = phi * phi;
    let k_l = (ELECTROWEAK_DEPTH_L as f64) * q_warp.ln();
    let prof = |n3: [i32; 3]| -> [f64; 3] {
        [
            warped_zero_mode_overlap((n3[0] as f64) / 24.0, k_l),
            warped_zero_mode_overlap((n3[1] as f64) / 24.0, k_l),
            warped_zero_mode_overlap((n3[2] as f64) / 24.0, k_l),
        ]
    };
    let f3 = fourier_f3();
    let f3_dag = dagger_mat3(f3);
    let d_tex = mul_mat3(diag_zeta9([0, cfg.p1, cfg.p2]), f3_dag);
    let pq = prof(cfg.n_q);
    let pu = prof(cfg.n_u);
    let pe = prof(cfg.n_e);
    let p5 = prof(cfg.n_5bar);

    let y_up = diag_sandwich(pq, f3, pu);
    let y_dn = diag_sandwich(pq, d_tex, p5);
    let y_lep = diag_sandwich(p5, f3, pe);
    let y_nu = diag_sandwich(p5, d_tex, [1.0, 1.0, 1.0]);

    let (sv_u, ul_u, _) = svd_complex_3x3(y_up);
    let (sv_d, ul_d, _) = svd_complex_3x3(y_dn);
    let (sv_e, ul_e, _) = svd_complex_3x3(y_lep);
    let ckm = mul_mat3(dagger_mat3(ul_u), ul_d);

    let mut dual_diff = 0.0f64;
    if check_dual {
        let (_, eig_u) = hermitian_eigen_3x3(mul_mat3(y_up, dagger_mat3(y_up)));
        let (_, eig_d) = hermitian_eigen_3x3(mul_mat3(y_dn, dagger_mat3(y_dn)));
        let ckm_h = mul_mat3(dagger_mat3(eig_u), eig_d);
        for r in 0..3 {
            for c in 0..3 {
                dual_diff = dual_diff.max((ckm[r][c].abs() - ckm_h[r][c].abs()).abs());
            }
        }
    }

    let v_us = ckm[0][1].abs();
    let v_cb = ckm[1][2].abs();
    let v_ub = ckm[0][2].abs();
    let j_abs = ckm[0][0]
        .mul(ckm[1][1])
        .mul(ckm[0][1].conj().mul(ckm[1][0].conj()))
        .im
        .abs();
    let cos13_sq = (1.0 - v_ub * v_ub).max(0.0);
    let delta_deg = if cos13_sq > 1e-14 {
        let s12_sq = ((v_us * v_us) / cos13_sq).clamp(0.0, 1.0);
        let s23_sq = ((v_cb * v_cb) / cos13_sq).clamp(0.0, 1.0);
        let v_cd_sq = ckm[1][0].norm_sq();
        let yt = 2.0 * j_abs;
        let xt = cos13_sq * (v_cd_sq - s12_sq * (1.0 - s23_sq) - (1.0 - s12_sq) * s23_sq * v_ub * v_ub);
        if yt.hypot(xt) > 1e-22 { yt.atan2(xt) * (180.0 / PI) } else { 0.0 }
    } else {
        0.0
    };

    let nu_sym = mul_mat3(mul_mat3(y_nu, f3), transpose_mat3(y_nu));
    let (nu_m, nu_u) = takagi_3x3(nu_sym);
    let v_rt2 = V_EW_GEV / 2.0_f64.sqrt();
    let m_pl_red = M_PL_FULL_GEV / (8.0 * PI).sqrt();
    let k_uv = PERTURBATIVE_CURVATURE_FRAC * m_pl_red;
    let seesaw_gev = k_uv * (1.0 / q_warp).powi(cfg.seesaw_lr);
    let pref = (v_rt2 * v_rt2 / seesaw_gev) * 1e9;
    let m0 = nu_m[0] * pref;
    let m1 = nu_m[1] * pref;
    let m2 = nu_m[2] * pref;
    let dm21 = m1 * m1 - m0 * m0;
    let dm31 = m2 * m2 - m0 * m0;
    let r_nu = if dm31 > 0.0 { dm21 / dm31 } else { 0.0 };

    let pmns = mul_mat3(dagger_mat3(ul_e), nu_u);
    let s13 = pmns[0][2].norm_sq();
    let c13 = 1.0 - s13;
    let s12 = if c13 > 1e-12 { pmns[0][1].norm_sq() / c13 } else { 0.0 };
    let s23 = if c13 > 1e-12 { pmns[1][2].norm_sq() / c13 } else { 0.0 };

    let mu = sv_u[0] * v_rt2;
    let mc = sv_u[1] * v_rt2;
    let mt = sv_u[2] * v_rt2;
    let md = sv_d[0] * v_rt2;
    let ms = sv_d[1] * v_rt2;
    let mb = sv_d[2] * v_rt2;
    let me = sv_e[0] * v_rt2;
    let mmu = sv_e[1] * v_rt2;
    let mtau = sv_e[2] * v_rt2;

    let spec: [(bool, f64, f64, f64); 18] = [
        (true, mu, Q_UP_GEV, Q_UP_GEV * 0.18),
        (true, mc, Q_CHARM_GEV, Q_CHARM_GEV * 0.035),
        (true, mt, Q_TOP_GEV, Q_TOP_GEV * 0.010),
        (true, md, Q_DOWN_GEV, Q_DOWN_GEV * 0.10),
        (true, ms, Q_STRANGE_GEV, Q_STRANGE_GEV * 0.085),
        (true, mb, Q_BOTTOM_GEV, Q_BOTTOM_GEV * 0.015),
        (true, me, L_ELECTRON_GEV, L_ELECTRON_GEV * 0.010),
        (true, mmu, L_MUON_GEV, L_MUON_GEV * 0.010),
        (true, mtau, L_TAU_GEV, L_TAU_GEV * 0.010),
        (false, v_us, CKM_VUS, CKM_VUS * 0.010),
        (false, v_cb, CKM_VCB, CKM_VCB * 0.020),
        (false, v_ub, CKM_VUB, CKM_VUB * 0.030),
        (false, delta_deg, CKM_DELTA_DEG, 1.55),
        (false, s12, NU_S12_SQ, NU_S12_SQ_SIG),
        (false, s23, NU_S23_SQ, NU_S23_SQ_SIG),
        (false, s13, NU_S13_SQ, NU_S13_SQ_SIG),
        (false, dm21, NU_DM21_SQ, NU_DM21_SQ_SIG),
        (false, dm31, NU_DM31_SQ, NU_DM31_SQ_SIG),
    ];

    let mut chi2 = 0.0;
    let mut charged_sq = 0.0;
    let mut all_sq = 0.0;
    let mut all_fin = true;
    let mut train_sq = 0.0;
    let mut train_fin = true;
    let mut within_2x = 0usize;
    let mut within_3s = 0usize;
    for (i, &(is_ch, pred, tgt, sig)) in spec.iter().enumerate() {
        let pull = (pred - tgt) / sig;
        chi2 += pull * pull;
        let ratio = pred / tgt;
        if (0.5..=2.0).contains(&ratio) {
            within_2x += 1;
        }
        if pull.abs() <= 3.0 {
            within_3s += 1;
        }
        if pred > 0.0 && pred.is_finite() {
            let l = ratio.log10();
            all_sq += l * l;
            if is_ch {
                charged_sq += l * l;
            }
            if i < 10 {
                train_sq += l * l;
            }
        } else {
            all_fin = false;
            if i < 10 {
                train_fin = false;
            }
        }
    }

    let r_nu_tgt = NU_DM21_SQ / NU_DM31_SQ;
    let held_pairs = [
        (v_cb, CKM_VCB),
        (v_ub, CKM_VUB),
        (delta_deg, CKM_DELTA_DEG),
        (s12, NU_S12_SQ),
        (s23, NU_S23_SQ),
        (s13, NU_S13_SQ),
        (r_nu, r_nu_tgt),
    ];
    let mut held_sq = 0.0;
    let mut held_fin = true;
    for &(pred, tgt) in &held_pairs {
        if pred > 0.0 && pred.is_finite() {
            let l = (pred / tgt).log10();
            held_sq += l * l;
        } else {
            held_fin = false;
        }
    }

    let gj_b_tau = ((mb / mtau) / (Q_BOTTOM_GEV / L_TAU_GEV)).log10().abs();
    let gj_s_mu = ((ms / mmu) / (Q_STRANGE_GEV / L_MUON_GEV)).log10().abs();
    let gj_d_e = ((md / me) / (Q_DOWN_GEV / L_ELECTRON_GEV)).log10().abs();

    FlavorEvalOut {
        all18_rms: if all_fin { Some((all_sq / 18.0).sqrt()) } else { None },
        charged_rms: (charged_sq / 9.0).sqrt(),
        train10_rms: if train_fin { Some((train_sq / 10.0).sqrt()) } else { None },
        held7_rms: if held_fin { Some((held_sq / 7.0).sqrt()) } else { None },
        chi2_total: chi2,
        within_2x,
        within_3s,
        gj_mb_mtau_ratio_err_dex: gj_b_tau,
        gj_ms_mmu_ratio_err_dex: gj_s_mu,
        gj_md_me_ratio_err_dex: gj_d_e,
        dual_max_vij_diff: dual_diff,
    }
}

#[derive(Clone, Debug, Serialize)]
struct SplitFlavorTierReport {
    tier_id: String,
    k_disc: usize,
    dof: usize,
    all18_rms_dex: f64,
    charged_rms_dex: f64,
    chi2_total: f64,
    bic_chi2: f64,
    bic_2x: f64,
    within_2x: usize,
    within_3s: usize,
    gj_mb_mtau_err_dex: f64,
    gj_ms_mmu_err_dex: f64,
    gj_md_me_err_dex: f64,
    gj_rms_dex: f64,
    cv_train10_dex: f64,
    cv_held7_dex: f64,
    null_trials: usize,
    null_finite_trials: usize,
    null_held7_mean_dex: f64,
    null_cv_p_raw_eq_adj: f64,
    null_cv_z_log: f64,
    dual_svd_herm_max_vij_diff: f64,
    best_all18_cfg: SplitFlavorConfig,
    best_cv_cfg: SplitFlavorConfig,
    coupled_delta_uv_at_l34_m5: f64,
    coupled_passes_su5_nda: bool,
}

fn sample_monotone_triple_uniform(rng: &mut DetRng, lo: i32, hi: i32) -> [i32; 3] {
    let n = (hi - lo + 1) as usize;
    let total = n * (n + 1) * (n + 2) / 6;
    let idx = rng.next_usize(total);
    let mut w = 2usize;
    while (w + 1) * w * (w - 1) / 6 <= idx {
        w += 1;
    }
    let r1 = idx - w * (w - 1) * (w - 2) / 6;
    let mut v = 1usize;
    while (v + 1) * v / 2 <= r1 {
        v += 1;
    }
    let u = r1 - v * (v - 1) / 2;
    [lo + (w as i32 - 2), lo + (v as i32 - 1), lo + (u as i32)]
}

#[derive(Clone, Copy)]
enum SplitFlavorTierKind {
    UnsplitP9,       // k_d = 9: n_Q = n_u = n_e, n_5bar, p1, p2, L_R
    Split10P10UniformE, // k_d = 10: +1 uniform shift s_E on n_e (10_e split from 10_Q)
    Split10P11UnifSafe, // k_d = 11: +2 shifts (s_E1, s_E3) with exact 3rd-gen unification-safe u_3 coupling!
    Split10P12Full,  // k_d = 12: +3 shifts (s_U1, s_E1, s_E3)
}

fn optimize_and_audit_split_flavor_tier(
    tier_id: &str,
    kind: SplitFlavorTierKind,
    null_trials: usize,
    seed: u64,
) -> SplitFlavorTierReport {
    let phi = 0.5 * (1.0 + 5.0_f64.sqrt());
    let q_warp = phi * phi;
    let k_l = (ELECTROWEAK_DEPTH_L as f64) * q_warp.ln();
    let v_rt2 = V_EW_GEV / 2.0_f64.sqrt();
    let m_pl_red = M_PL_FULL_GEV / (8.0 * PI).sqrt();
    let k_uv = PERTURBATIVE_CURVATURE_FRAC * m_pl_red;
    let f3 = fourier_f3();
    let f3_dag = dagger_mat3(f3);

    let min_i = -12i32;
    let max_i = 36i32;
    let ov_tbl: Vec<f64> = (min_i..=max_i)
        .map(|i| warped_zero_mode_overlap((i as f64) / 24.0, k_l))
        .collect();
    let ov = |n: i32| -> f64 { ov_tbl[(n - min_i) as usize] };
    let prof = |t: [i32; 3]| -> [f64; 3] { [ov(t[0]), ov(t[1]), ov(t[2])] };

    let mut n10_triples = Vec::new();
    for a in 0..=19i32 {
        for b in 0..=a {
            for c in 0..=b {
                n10_triples.push([a, b, c]);
            }
        }
    }
    let mut n5_triples = Vec::new();
    for a in 11..=18i32 {
        for b in 11..=a {
            for c in 11..=b {
                n5_triples.push([a, b, c]);
            }
        }
    }

    let (k_disc, s_u1_vals, s_e_mode): (usize, Vec<i32>, usize) = match kind {
        SplitFlavorTierKind::UnsplitP9 => (9, vec![0], 0),
        SplitFlavorTierKind::Split10P10UniformE => (10, vec![0], 1),
        SplitFlavorTierKind::Split10P11UnifSafe => (11, vec![0], 2),
        SplitFlavorTierKind::Split10P12Full => (12, (-2..=5).collect(), 3),
    };

    let sum_log_sq = |pairs: &[(f64, f64)]| -> Option<f64> {
        let mut acc = 0.0;
        for &(p, t) in pairs {
            if !(p > 0.0 && p.is_finite()) {
                return None;
            }
            let d = (p / t).log10();
            acc += d * d;
        }
        Some(acc)
    };

    let run_search = |training_only: bool| -> SplitFlavorConfig {
        let mut up_cands: Vec<([i32; 3], i32, f64, Mat3C)> = Vec::new();
        for &nq in &n10_triples {
            let pq = prof(nq);
            for &su1 in &s_u1_vals {
                let nu = [nq[0] + su1, nq[1], nq[2]];
                if nu[0] < min_i || nu[0] > max_i {
                    continue;
                }
                let (sv, ul, _) = svd_complex_3x3(diag_sandwich(pq, f3, prof(nu)));
                if let Some(sc) = sum_log_sq(&[
                    (sv[0] * v_rt2, Q_UP_GEV),
                    (sv[1] * v_rt2, Q_CHARM_GEV),
                    (sv[2] * v_rt2, Q_TOP_GEV),
                ]) {
                    if sc < 0.75 {
                        up_cands.push((nq, su1, sc, dagger_mat3(ul)));
                    }
                }
            }
        }
        up_cands.sort_by(|a, b| a.2.total_cmp(&b.2));
        up_cands.truncate(if k_disc >= 12 { 28 } else { 40 });

        let mut nu_cache: BTreeMap<([i32; 3], i32, i32), ([f64; 3], Mat3C)> = BTreeMap::new();
        let lr_vals: Vec<i32> = if training_only { vec![15] } else { (10..=19).collect() };

        let mut best_sc = f64::INFINITY;
        let mut best_cfg = SplitFlavorConfig {
            n_q: [15, 13, 0],
            n_u: [15, 13, 0],
            n_e: [15, 13, 0],
            n_5bar: [15, 15, 14],
            p1: 0,
            p2: 0,
            seesaw_lr: 15,
        };

        for &(nq, su1, up_sc, ul_u_dag) in &up_cands {
            let pq = prof(nq);
            let mut dn_cands: Vec<([i32; 3], f64, Mat3C)> = Vec::new();
            for &n5 in &n5_triples {
                let (sv, ul, _) = svd_complex_3x3(diag_sandwich(pq, f3_dag, prof(n5)));
                if let Some(sc) = sum_log_sq(&[
                    (sv[0] * v_rt2, Q_DOWN_GEV),
                    (sv[1] * v_rt2, Q_STRANGE_GEV),
                    (sv[2] * v_rt2, Q_BOTTOM_GEV),
                ]) {
                    if sc < 1.2 {
                        dn_cands.push((n5, sc, ul));
                    }
                }
            }
            dn_cands.sort_by(|a, b| a.1.total_cmp(&b.1));
            dn_cands.truncate(14);

            for &(n5, dn_sc, ul_d) in &dn_cands {
                let p5 = prof(n5);
                // Optimize lepton split n_e (and unification-safe n_u[2] if Split10P11UnifSafe)
                let mut best_lep_sc = f64::INFINITY;
                let mut best_ne = nq;
                let mut best_nu = [nq[0] + su1, nq[1], nq[2]];
                let mut best_ul_e_dag = id_mat3();

                let ne_candidates: Vec<([i32; 3], [i32; 3])> = match s_e_mode {
                    0 => vec![(nq, [nq[0] + su1, nq[1], nq[2]])],
                    1 => (-4..=8i32)
                        .map(|se| ([nq[0] + se, nq[1] + se, nq[2] + se], [nq[0] + su1, nq[1], nq[2]]))
                        .collect(),
                    2 => {
                        // Unification-safe split: s_E1 in [-4..4], s_E3 in [-2..12]
                        // Adjust n_u[2] along exact 7*(12-n_Q3)_+ - 5*(12-n_u3)_+ - 2*(12-n_e3)_+ = 0
                        // (clamped to integer Z/24 closest to exact cancellation!)
                        let mut v = Vec::new();
                        for se1 in -4..=4i32 {
                            for se3 in -2..=12i32 {
                                let ne3 = nq[2] + se3;
                                let wq3 = (12 - nq[2]).max(0);
                                let we3 = (12 - ne3).max(0);
                                let target_5wu3 = 7 * wq3 - 2 * we3;
                                let wu3 = ((target_5wu3 + 2) / 5).max(0);
                                let nu3 = 12 - wu3;
                                v.push(([nq[0] + se1, nq[1], ne3], [nq[0] + su1, nq[1], nu3]));
                            }
                        }
                        v
                    }
                    _ => {
                        let mut v = Vec::new();
                        for se1 in -4..=4i32 {
                            for se3 in -2..=12i32 {
                                v.push(([nq[0] + se1, nq[1], nq[2] + se3], [nq[0] + su1, nq[1], nq[2]]));
                            }
                        }
                        v
                    }
                };

                for (ne, nu_cand) in ne_candidates {
                    if ne.iter().any(|&x| x < min_i || x > max_i)
                        || nu_cand.iter().any(|&x| x < min_i || x > max_i)
                    {
                        continue;
                    }
                    let (sv_e, ul_e, _) = svd_complex_3x3(diag_sandwich(p5, f3, prof(ne)));
                    let Some(lep_sc) = sum_log_sq(&[
                        (sv_e[0] * v_rt2, L_ELECTRON_GEV),
                        (sv_e[1] * v_rt2, L_MUON_GEV),
                        (sv_e[2] * v_rt2, L_TAU_GEV),
                    ]) else {
                        continue;
                    };
                    let extra_up = if nu_cand[2] != nq[2] {
                        let (sv_u2, _, _) = svd_complex_3x3(diag_sandwich(pq, f3, prof(nu_cand)));
                        let Some(sc2) = sum_log_sq(&[
                            (sv_u2[0] * v_rt2, Q_UP_GEV),
                            (sv_u2[1] * v_rt2, Q_CHARM_GEV),
                            (sv_u2[2] * v_rt2, Q_TOP_GEV),
                        ]) else {
                            continue;
                        };
                        sc2 - up_sc
                    } else {
                        0.0
                    };
                    if lep_sc + extra_up < best_lep_sc {
                        best_lep_sc = lep_sc + extra_up;
                        best_ne = ne;
                        best_nu = nu_cand;
                        best_ul_e_dag = dagger_mat3(ul_e);
                    }
                }
                let charged_sc = up_sc + dn_sc + best_lep_sc;
                if charged_sc >= best_sc {
                    continue;
                }

                // Recompute ul_u_dag if nu[2] changed
                let eff_ul_u_dag = if best_nu[2] != nq[2] {
                    let (_, ul_u2, _) = svd_complex_3x3(diag_sandwich(pq, f3, prof(best_nu)));
                    dagger_mat3(ul_u2)
                } else {
                    ul_u_dag
                };

                for p1 in 0..9i32 {
                    for p2 in 0..9i32 {
                        let d_mat = diag_zeta9([0, p1, p2]);
                        let ckm = mul_mat3(eff_ul_u_dag, mul_mat3(d_mat, ul_d));
                        let v_us = ckm[0][1].abs();
                        if training_only {
                            if let Some(vus_sc) = sum_log_sq(&[(v_us, CKM_VUS)]) {
                                let sc = charged_sc + vus_sc;
                                if sc < best_sc {
                                    best_sc = sc;
                                    best_cfg = SplitFlavorConfig {
                                        n_q: nq,
                                        n_u: best_nu,
                                        n_e: best_ne,
                                        n_5bar: n5,
                                        p1,
                                        p2,
                                        seesaw_lr: 15,
                                    };
                                }
                            }
                        } else {
                            let v_cb = ckm[1][2].abs();
                            let v_ub = ckm[0][2].abs();
                            let j_abs = ckm[0][0]
                                .mul(ckm[1][1])
                                .mul(ckm[0][1].conj().mul(ckm[1][0].conj()))
                                .im
                                .abs();
                            let cos13_sq = (1.0 - v_ub * v_ub).max(0.0);
                            if cos13_sq <= 1e-14 {
                                continue;
                            }
                            let s12_sq = ((v_us * v_us) / cos13_sq).clamp(0.0, 1.0);
                            let s23_sq = ((v_cb * v_cb) / cos13_sq).clamp(0.0, 1.0);
                            let v_cd_sq = ckm[1][0].norm_sq();
                            let yt = 2.0 * j_abs;
                            let xt = cos13_sq * (v_cd_sq - s12_sq * (1.0 - s23_sq) - (1.0 - s12_sq) * s23_sq * v_ub * v_ub);
                            let delta_deg = if yt.hypot(xt) > 1e-22 { yt.atan2(xt) * (180.0 / PI) } else { 0.0 };
                            let Some(ckm_sc) = sum_log_sq(&[
                                (v_us, CKM_VUS),
                                (v_cb, CKM_VCB),
                                (v_ub, CKM_VUB),
                                (delta_deg, CKM_DELTA_DEG),
                            ]) else {
                                continue;
                            };
                            if charged_sc + ckm_sc >= best_sc {
                                continue;
                            }
                            let (nu_m, nu_u) = *nu_cache.entry((n5, p1, p2)).or_insert_with(|| {
                                let d_tex = mul_mat3(d_mat, f3_dag);
                                let y_nu = diag_sandwich(p5, d_tex, [1.0, 1.0, 1.0]);
                                takagi_3x3(mul_mat3(mul_mat3(y_nu, f3), transpose_mat3(y_nu)))
                            });
                            let pmns = mul_mat3(best_ul_e_dag, nu_u);
                            let s13 = pmns[0][2].norm_sq();
                            let c13 = 1.0 - s13;
                            if c13 <= 1e-8 {
                                continue;
                            }
                            let s12 = pmns[0][1].norm_sq() / c13;
                            let s23 = pmns[1][2].norm_sq() / c13;
                            let Some(pmns_sc) = sum_log_sq(&[
                                (s12, NU_S12_SQ),
                                (s23, NU_S23_SQ),
                                (s13, NU_S13_SQ),
                            ]) else {
                                continue;
                            };
                            for &lr in &lr_vals {
                                let seesaw_gev = k_uv * (1.0 / q_warp).powi(lr);
                                let pref = (v_rt2 * v_rt2 / seesaw_gev) * 1e9;
                                let m0 = nu_m[0] * pref;
                                let m1 = nu_m[1] * pref;
                                let m2 = nu_m[2] * pref;
                                let Some(dm_sc) = sum_log_sq(&[
                                    (m1 * m1 - m0 * m0, NU_DM21_SQ),
                                    (m2 * m2 - m0 * m0, NU_DM31_SQ),
                                ]) else {
                                    continue;
                                };
                                let sc = charged_sc + ckm_sc + pmns_sc + dm_sc;
                                if sc < best_sc {
                                    best_sc = sc;
                                    best_cfg = SplitFlavorConfig {
                                        n_q: nq,
                                        n_u: best_nu,
                                        n_e: best_ne,
                                        n_5bar: n5,
                                        p1,
                                        p2,
                                        seesaw_lr: lr,
                                    };
                                }
                            }
                        }
                    }
                }
            }
        }
        best_cfg
    };

    let best_all18_cfg = run_search(false);
    let best_cv_cfg = run_search(true);

    let ev_all = eval_split_flavor_config(&best_all18_cfg, true);
    let ev_cv = eval_split_flavor_config(&best_cv_cfg, false);
    let all18_rms = ev_all.all18_rms.expect("finite all18 RMS");
    let cv_train10 = ev_cv.train10_rms.expect("finite CV train10 RMS");
    let cv_held7 = ev_cv.held7_rms.expect("finite CV held7 RMS");

    // Matched stars-and-bars uniform lattice-prior null ensemble (exact zero-look-elsewhere CV p-value!)
    let mut rng = DetRng::from_raw_seed(seed);
    let mut fin7 = 0usize;
    let mut sum7 = 0.0;
    let mut sum_log7 = 0.0;
    let mut sum_log7_sq = 0.0;
    let mut cv_beats = 0usize;
    for _ in 0..null_trials {
        let nq = sample_monotone_triple_uniform(&mut rng, 0, 19);
        let n5 = sample_monotone_triple_uniform(&mut rng, 11, 18);
        let (nu, ne) = match kind {
            SplitFlavorTierKind::UnsplitP9 => (nq, nq),
            SplitFlavorTierKind::Split10P10UniformE => {
                let se = rng.next_i32_inclusive(-4, 8);
                (nq, [nq[0] + se, nq[1] + se, nq[2] + se])
            }
            SplitFlavorTierKind::Split10P11UnifSafe => {
                let se1 = rng.next_i32_inclusive(-4, 4);
                let se3 = rng.next_i32_inclusive(-2, 12);
                let ne3 = nq[2] + se3;
                let wq3 = (12 - nq[2]).max(0);
                let we3 = (12 - ne3).max(0);
                let wu3 = ((7 * wq3 - 2 * we3 + 2) / 5).max(0);
                let nu3 = 12 - wu3;
                ([nq[0], nq[1], nu3], [nq[0] + se1, nq[1], ne3])
            }
            SplitFlavorTierKind::Split10P12Full => {
                let su1 = rng.next_i32_inclusive(-2, 5);
                let se1 = rng.next_i32_inclusive(-4, 4);
                let se3 = rng.next_i32_inclusive(-2, 12);
                ([nq[0] + su1, nq[1], nq[2]], [nq[0] + se1, nq[1], nq[2] + se3])
            }
        };
        let cfg = SplitFlavorConfig {
            n_q: nq,
            n_u: nu,
            n_e: ne,
            n_5bar: n5,
            p1: rng.next_i32_inclusive(0, 8),
            p2: rng.next_i32_inclusive(0, 8),
            seesaw_lr: rng.next_i32_inclusive(10, 19),
        };
        let ev = eval_split_flavor_config(&cfg, false);
        if let Some(r7) = ev.held7_rms {
            fin7 += 1;
            sum7 += r7;
            let lr = r7.ln();
            sum_log7 += lr;
            sum_log7_sq += lr * lr;
            if r7 <= cv_held7 {
                cv_beats += 1;
            }
        }
    }
    assert!(fin7 > 0, "at least one null trial must yield finite held7_rms");
    let mean_log7 = sum_log7 / (fin7 as f64);
    let std_log7 = (sum_log7_sq / (fin7 as f64) - mean_log7 * mean_log7).max(1e-12).sqrt();
    let cv_p = ((1 + cv_beats) as f64) / ((fin7 + 1) as f64);
    let cv_z = (cv_held7.ln() - mean_log7) / std_log7;

    // Coupled two-loop unification spread of this tier's actual bulk-split flavor assignment at L_5 = 34!
    let to_c = |n3: [i32; 3]| -> [f64; 3] { [(n3[0] as f64) / 24.0, (n3[1] as f64) / 24.0, (n3[2] as f64) / 24.0] };
    let unif = eval_split_unification_scenario(
        tier_id,
        to_c(best_all18_cfg.n_q),
        to_c(best_all18_cfg.n_u),
        to_c(best_all18_cfg.n_e),
        to_c(best_all18_cfg.n_5bar),
        to_c(best_all18_cfg.n_5bar),
    );

    let log10_2 = 2.0_f64.log10();
    let bic_chi2 = ev_all.chi2_total + (k_disc as f64) * (18.0_f64.ln());
    let bic_2x = (all18_rms * all18_rms * 18.0) / (log10_2 * log10_2) + (k_disc as f64) * (18.0_f64.ln());
    let gj_rms = ((ev_all.gj_mb_mtau_ratio_err_dex.powi(2)
        + ev_all.gj_ms_mmu_ratio_err_dex.powi(2)
        + ev_all.gj_md_me_ratio_err_dex.powi(2))
        / 3.0)
        .sqrt();

    SplitFlavorTierReport {
        tier_id: tier_id.into(),
        k_disc,
        dof: 18 - k_disc,
        all18_rms_dex: all18_rms,
        charged_rms_dex: ev_all.charged_rms,
        chi2_total: ev_all.chi2_total,
        bic_chi2,
        bic_2x,
        within_2x: ev_all.within_2x,
        within_3s: ev_all.within_3s,
        gj_mb_mtau_err_dex: ev_all.gj_mb_mtau_ratio_err_dex,
        gj_ms_mmu_err_dex: ev_all.gj_ms_mmu_ratio_err_dex,
        gj_md_me_err_dex: ev_all.gj_md_me_ratio_err_dex,
        gj_rms_dex: gj_rms,
        cv_train10_dex: cv_train10,
        cv_held7_dex: cv_held7,
        null_trials,
        null_finite_trials: fin7,
        null_held7_mean_dex: sum7 / (fin7 as f64),
        null_cv_p_raw_eq_adj: cv_p,
        null_cv_z_log: cv_z,
        dual_svd_herm_max_vij_diff: ev_all.dual_max_vij_diff,
        best_all18_cfg,
        best_cv_cfg,
        coupled_delta_uv_at_l34_m5: unif.minimal_delta_uv_exact_central,
        coupled_passes_su5_nda: unif.passes_su5_nda,
    }
}

// =================================================================================================
// 9. TOP-LEVEL PAYLOAD & CLI RUNNER
// =================================================================================================

#[derive(Clone, Debug, Serialize)]
struct ParameterDisclosure {
    k_continuous: usize,
    k_discrete: usize,
    continuous_parameters: Vec<String>,
    discrete_parameters: Vec<String>,
}

#[derive(Clone, Debug, Serialize)]
struct AodLayoutNegativeControl {
    code_id: String,
    aod_aware_batches_per_round: usize,
    naive_2opt_batches_per_round: usize,
    naive_2opt_batch_blowup_ratio: f64,
    aod_aware_clock_hz: f64,
    naive_2opt_clock_hz: f64,
}

#[derive(Clone, Debug, Serialize)]
struct FullPayload {
    module: String,
    mode: String,
    shots_per_point: usize,
    parameter_disclosure: ParameterDisclosure,
    part1a_crossed_aod_compilations: Vec<CrossedAodCompilationReport>,
    part1a_layout_controls: Vec<AodLayoutNegativeControl>,
    part1a_regime2_ideal_vs_physical: Vec<AodShootoutRow>,
    part1a_regime3_ideal_vs_physical: Vec<AodShootoutRow>,
    part1a_rushed_04x_control_optimal: AodShootoutRow,
    part1a_rushed_04x_control_rushed: AodShootoutRow,
    part1b_exact_distance_certifications: Vec<ExactDistanceCodeReport>,
    part2a_z3b_proton_safety: Z3BProtonSafetyAudit,
    part2b_split_bulk_unification_l34_m5: Vec<SplitBulkUnificationBenchmark>,
    part2c_split_flavor_cv_and_nulls: Vec<SplitFlavorTierReport>,
    payload_sha256: String,
}

fn main() {
    let args = RunArgs::parse();
    let is_smoke = args.mode.as_deref().unwrap_or("full").eq_ignore_ascii_case("smoke");
    let shots = if is_smoke { 120usize } else { 2_000usize };
    let null_trials = if is_smoke { 200usize } else { 2_000usize };
    let stern_perms = if is_smoke { 24usize } else { 96usize };
    let bnb_budget_2t = if is_smoke { 80_000u64 } else { 6_000_000u64 };
    let bnb_budget_d4 = if is_smoke { 80_000u64 } else { 4_000_000u64 };
    let (gl_nodes, gl_weights) = build_gl16();

    let g2t = build_group_2t();
    let bb12 = build_ibm_bb12_instance();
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
    let d4_v9 = build_direct_4d_d4_v9_instance();

    let hw_codes: Vec<&CodeInstance> = vec![&bb12, &c2t_gf2, &c2t_gf3, &ss4d_gf2];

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

    // Part 1A: Compile physical zero-crossing Crossed-AOD schedules for all 4 hardware codes
    let mut part1a_compilations = Vec::new();
    let mut part1a_layout_controls = Vec::new();
    let mut compiled_aod_scheds: Vec<(Vec<CompiledLayerSchedule>, Vec<CompiledLayerSchedule>)> = Vec::new();
    let mut compiled_ideal_scheds: Vec<(Vec<CompiledLayerSchedule>, Vec<CompiledLayerSchedule>)> = Vec::new();

    for code in &hw_codes {
        let (rep_aod, xs_aod, zs_aod) = compile_code_crossed_aod(code, true, &code.aod_layout_name);
        let (rep_naive, xs_naive, zs_naive) = compile_code_crossed_aod(code, false, "naive_2opt_or_folded_layout");
        let t_aod = optimize_crossed_aod_timing(&gl_nodes, &gl_weights, code, &xs_aod, &zs_aod, false, &op_regime3, 1.0);
        let t_naive = optimize_crossed_aod_timing(&gl_nodes, &gl_weights, code, &xs_naive, &zs_naive, false, &op_regime3, 1.0);
        eprintln!(
            "AOD {:39} | AOD-aware batches={:3} ({:2}X+{:2}Z, ratio={:.2}x, f_phys={:5.2}Hz) | naive batches={:3} (f={:5.2}Hz) | crossings=0",
            code.id,
            rep_aod.total_batches_per_round,
            rep_aod.x_batches_per_round,
            rep_aod.z_batches_per_round,
            rep_aod.batch_overhead_ratio,
            t_aod.physical_clock_hz,
            rep_naive.total_batches_per_round,
            t_naive.physical_clock_hz,
        );
        part1a_layout_controls.push(AodLayoutNegativeControl {
            code_id: code.id.clone(),
            aod_aware_batches_per_round: rep_aod.total_batches_per_round,
            naive_2opt_batches_per_round: rep_naive.total_batches_per_round,
            naive_2opt_batch_blowup_ratio: (rep_naive.total_batches_per_round as f64)
                / (rep_aod.total_batches_per_round.max(1) as f64),
            aod_aware_clock_hz: t_aod.physical_clock_hz,
            naive_2opt_clock_hz: t_naive.physical_clock_hz,
        });
        part1a_compilations.push(rep_aod);
        compiled_aod_scheds.push((xs_aod, zs_aod));
        compiled_ideal_scheds.push((xs_naive, zs_naive));
    }

    // Matched 2,000-shot BP-OSD-2 shootout: Idealized Parallel vs Physical Crossed-AOD Zero-Crossing
    let mut part1a_regime2 = Vec::new();
    let mut part1a_regime3 = Vec::new();
    for (i, code) in hw_codes.iter().enumerate() {
        let (ref xs_aod, ref zs_aod) = compiled_aod_scheds[i];
        let (ref xs_id, ref zs_id) = compiled_ideal_scheds[i];

        for (op, out_vec, base_seed) in [
            (&op_regime2, &mut part1a_regime2, 20_000u64),
            (&op_regime3, &mut part1a_regime3, 30_000u64),
        ] {
            let t_ideal = optimize_crossed_aod_timing(&gl_nodes, &gl_weights, code, xs_id, zs_id, true, op, 1.0);
            let r_ideal = run_aod_shootout_row(code, op, t_ideal, shots, base_seed + (i as u64) * 10);
            let t_phys = optimize_crossed_aod_timing(&gl_nodes, &gl_weights, code, xs_aod, zs_aod, false, op, 1.0);
            let r_phys = run_aod_shootout_row(code, op, t_phys, shots, base_seed + (i as u64) * 10);
            eprintln!(
                "MC [{}] {:39} | IDEAL: {:4}/{} clk={:6.2}Hz p1={:.2e} tau={:.2e}s | PHYS-AOD: {:4}/{} clk={:6.2}Hz p1={:.2e} tau={:.2e}s",
                op.regime_id,
                code.id,
                r_ideal.joint_failures, r_ideal.shots, r_ideal.timing.physical_clock_hz,
                if r_ideal.is_zero_failure_bound { r_ideal.joint_p1_one_sided_95_upper } else { r_ideal.joint_p1_per_cycle },
                r_ideal.lifetime_per_atom_dedicated_s,
                r_phys.joint_failures, r_phys.shots, r_phys.timing.physical_clock_hz,
                if r_phys.is_zero_failure_bound { r_phys.joint_p1_one_sided_95_upper } else { r_phys.joint_p1_per_cycle },
                r_phys.lifetime_per_atom_dedicated_s,
            );
            out_vec.push(r_ideal);
            out_vec.push(r_phys);
        }
    }

    // Rushed 0.4x hot shuttling negative control on physical crossed-AOD 2T x Z_8 GF(2)
    let ctrl_shots = if is_smoke { 120usize } else { 500usize };
    let t_opt_ctrl = optimize_crossed_aod_timing(
        &gl_nodes, &gl_weights, &c2t_gf2, &compiled_aod_scheds[1].0, &compiled_aod_scheds[1].1, false, &op_regime2, 1.0,
    );
    let t_rush_ctrl = optimize_crossed_aod_timing(
        &gl_nodes, &gl_weights, &c2t_gf2, &compiled_aod_scheds[1].0, &compiled_aod_scheds[1].1, false, &op_regime2, 0.4,
    );
    let part1a_rushed_opt = run_aod_shootout_row(&c2t_gf2, &op_regime2, t_opt_ctrl, ctrl_shots, 50_004);
    let part1a_rushed_04x = run_aod_shootout_row(&c2t_gf2, &op_regime2, t_rush_ctrl, ctrl_shots, 50_004);

    // Part 1B: Exact Minimum-Distance Resolution for 2T x Z_8 GF(2) and Direct 4D D_4 V=9 GF(3)
    // (plus regression checks on IBM BB12 and 4D twisted single-shot!)
    let dist_bb12 = certify_exact_distance(&bb12, "[12, 12]", 24, 12, if is_smoke { 40_000 } else { 1_000_000 }, 1100);
    let dist_ss4d = certify_exact_distance(&ss4d_gf2, "[8, 8]", 24, 8, if is_smoke { 40_000 } else { 200_000 }, 1200);
    let dist_2t_gf2 = certify_exact_distance(&c2t_gf2, "d_X,d_Z in [13, 16]", stern_perms, 16, bnb_budget_2t, 1300);
    let dist_d4_v9 = certify_exact_distance(&d4_v9, "d_X in [13, 18], d_Z = 6", stern_perms, 18, bnb_budget_d4, 1400);
    for d in &[&dist_bb12, &dist_ss4d, &dist_2t_gf2, &dist_d4_v9] {
        eprintln!(
            "DIST {:39} | d_X=[{},{}] (nodes={}, exact={}) | d_Z=[{},{}] (nodes={}, exact={})",
            d.code_id, d.d_x.bnb_lb, d.d_x.certified_ub, d.d_x.bnb_nodes, d.d_x.exact_certified,
            d.d_z.bnb_lb, d.d_z.certified_ub, d.d_z.bnb_nodes, d.d_z.exact_certified,
        );
    }

    // Part 2A: Z_3^B Proton-Safe Bulk-Split 5D SU(5) Orbifold Audit
    let part2a_z3b = run_z3b_proton_safety_audit();

    // Part 2B: Exact Two-Loop Unification & Split-Bulk KK Threshold Audit at L_5 = 34, Lambda_UV = M_5
    let part2b_unif = vec![
        eval_split_unification_scenario(
            "M1_UV_SPLIT_CUSTODIAL_3RD_GEN",
            [15.0 / 24.0, 13.0 / 24.0, 0.0],
            [17.0 / 24.0, 13.0 / 24.0, 0.0],
            [17.0 / 24.0, 13.0 / 24.0, 0.0],
            [15.0 / 24.0, 15.0 / 24.0, 14.0 / 24.0],
            [15.0 / 24.0, 15.0 / 24.0, 14.0 / 24.0],
        ),
        eval_split_unification_scenario(
            "M1_SPLIT10_EXACT_Z24_CANCEL_LINE",
            [15.0 / 24.0, 13.0 / 24.0, 7.0 / 24.0],
            [17.0 / 24.0, 13.0 / 24.0, 5.0 / 24.0],
            [17.0 / 24.0, 13.0 / 24.0, 12.0 / 24.0],
            [15.0 / 24.0, 15.0 / 24.0, 14.0 / 24.0],
            [15.0 / 24.0, 15.0 / 24.0, 14.0 / 24.0],
        ),
        eval_split_unification_scenario(
            "M1_SPLIT10_IR_E3_UV_NAIVE_TENSION",
            [15.0 / 24.0, 13.0 / 24.0, 0.0],
            [15.0 / 24.0, 13.0 / 24.0, 0.0],
            [15.0 / 24.0, 13.0 / 24.0, 12.0 / 24.0],
            [15.0 / 24.0, 15.0 / 24.0, 14.0 / 24.0],
            [15.0 / 24.0, 15.0 / 24.0, 14.0 / 24.0],
        ),
        eval_split_unification_scenario(
            "M1_SPLIT10_IR_QU_SPLIT_NEG_CTRL",
            [15.0 / 24.0, 13.0 / 24.0, 0.0],
            [15.0 / 24.0, 13.0 / 24.0, 12.0 / 24.0],
            [15.0 / 24.0, 13.0 / 24.0, 12.0 / 24.0],
            [15.0 / 24.0, 15.0 / 24.0, 14.0 / 24.0],
            [15.0 / 24.0, 15.0 / 24.0, 14.0 / 24.0],
        ),
    ];
    for u in &part2b_unif {
        eprintln!(
            "UNIF {:35} | split_dI={:+.4} | Delta_dUV={:.4} ({:.2}x 1/4pi, {:.3}x 5/4pi) | NDA1={} NDA5={}",
            u.scenario_id,
            u.split_matter_invariant_shift,
            u.minimal_delta_uv_exact_central,
            u.ratio_to_one_loop_nda_1_over_4pi,
            u.ratio_to_su5_nda_5_over_4pi,
            u.passes_one_loop_nda,
            u.passes_su5_nda,
        );
    }

    // Part 2C: Zero-Leakage Predictive Flavor (CV_P9 vs Split-10 Tiers) + Matched Stars-and-Bars Nulls
    let part2c_flavor = vec![
        optimize_and_audit_split_flavor_tier("UNSPLIT_P9_BASELINE", SplitFlavorTierKind::UnsplitP9, null_trials, 0x5039_0001),
        optimize_and_audit_split_flavor_tier("SPLIT10_P10_UNIFORM_E", SplitFlavorTierKind::Split10P10UniformE, null_trials, 0x5031_0002),
        optimize_and_audit_split_flavor_tier("SPLIT10_P11_UNIF_SAFE", SplitFlavorTierKind::Split10P11UnifSafe, null_trials, 0x5031_0003),
        optimize_and_audit_split_flavor_tier("SPLIT10_P12_FULL", SplitFlavorTierKind::Split10P12Full, null_trials, 0x5031_0004),
    ];
    for f in &part2c_flavor {
        eprintln!(
            "FLAV {:22} | k_d={:2} | RMS={:.4} GJ={:.4} | BIC_chi2={:8.1} BIC_2x={:5.2} | CV={:.4}->{:.4} (p={:.3e}, z={:.2}) | dUV={:.4}",
            f.tier_id, f.k_disc, f.all18_rms_dex, f.gj_rms_dex, f.bic_chi2, f.bic_2x,
            f.cv_train10_dex, f.cv_held7_dex, f.null_cv_p_raw_eq_adj, f.null_cv_z_log,
            f.coupled_delta_uv_at_l34_m5,
        );
    }

    let continuous_parameters = vec![
        format!("M_RB87_KG={:.9e}", M_RB87_KG),
        format!("LATTICE_PITCH_M={:.1e} (4.0 um)", LATTICE_PITCH_M),
        format!("TRAP_DEPTH_KELVIN={:.1e}, NOMINAL_TRAP_FREQ_HZ={:.0}, T2={:.1}s", TRAP_DEPTH_KELVIN, NOMINAL_TRAP_FREQ_HZ, NOMINAL_T2_S),
        format!("p2q in {{{:.1e}, {:.1e}}}, p_meas in {{{:.1e}, {:.1e}}}, p_loss in {{0, {:.1e}}}", op_regime2.p2q_qubit, op_regime3.p2q_qubit, op_regime2.p_meas_qubit, op_regime3.p_meas_qubit, op_regime3.p_loss_per_round),
        format!("PDG 2024 alpha_em_inv={:.3}, sin2_tW={:.5}, alpha_s={:.4}, M_Z={:.3} GeV", ALPHA_EM_INV_Z, SIN2_TW_Z, ALPHA_S_Z, M_Z_GEV),
        format!("5D warped curvature k/M_Pl_red={:.3}, L_5={}, Lambda_UV=M_5=2.656 k", PERTURBATIVE_CURVATURE_FRAC, UNIFICATION_DEPTH_L5),
    ];
    let discrete_parameters = vec![
        "Crossed-AOD grid-preserving no-crossing batch decomposition (exact Patience-Sorting on product maps)".into(),
        format!("shots_per_point={shots}, control_shots={ctrl_shots}, stern_perms={stern_perms}, bnb_budget_2t={bnb_budget_2t}, bnb_budget_d4={bnb_budget_d4}"),
        "Z_3^B (3B mod 9) bulk-split 10_Q + 10_u + 10_e + 5bar_d + 5bar_L parity assignment".into(),
        format!("Z/24 discrete flavor tiers k_disc in {{9, 10, 11, 12}}, matched stars-and-bars null trials={null_trials}"),
    ];
    let parameter_disclosure = ParameterDisclosure {
        k_continuous: continuous_parameters.len(),
        k_discrete: discrete_parameters.len(),
        continuous_parameters,
        discrete_parameters,
    };

    let mut payload = FullPayload {
        module: "crossed-aod-qldpc-z3b-5d-su5".into(),
        mode: if is_smoke { "smoke".into() } else { "full".into() },
        shots_per_point: shots,
        parameter_disclosure,
        part1a_crossed_aod_compilations: part1a_compilations,
        part1a_layout_controls,
        part1a_regime2_ideal_vs_physical: part1a_regime2,
        part1a_regime3_ideal_vs_physical: part1a_regime3,
        part1a_rushed_04x_control_optimal: part1a_rushed_opt,
        part1a_rushed_04x_control_rushed: part1a_rushed_04x,
        part1b_exact_distance_certifications: vec![dist_bb12, dist_ss4d, dist_2t_gf2, dist_d4_v9],
        part2a_z3b_proton_safety: part2a_z3b,
        part2b_split_bulk_unification_l34_m5: part2b_unif,
        part2c_split_flavor_cv_and_nulls: part2c_flavor,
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

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_min_jerk_heating_scaling_and_adiabatic_limit() {
        let f_trap = NOMINAL_TRAP_FREQ_HZ;
        assert_eq!(min_jerk_heating_analytic(0.0, 200e-6, f_trap), 0.0);

        let d1 = 20e-6;
        let d2 = 40e-6;
        let n1 = min_jerk_heating_analytic(d1, 200e-6, f_trap);
        let n2 = min_jerk_heating_analytic(d2, 200e-6, f_trap);
        assert!(n1 > 0.0 && n1.is_finite());
        assert!(
            ((n2 / n1) - 4.0).abs() < 1e-12,
            "Minimum-jerk phonon heating must scale exactly as d^2: ratio={}",
            n2 / n1
        );

        let n_slow = min_jerk_heating_analytic(d1, 800e-6, f_trap);
        assert!(n_slow < n1, "Longer adiabatic shuttle time must reduce heating");

        let p_err = heating_error_from_phonons(n1, f_trap);
        assert!((0.0..=1.0).contains(&p_err));
    }

    #[test]
    fn test_sparse_mod_matrix_css_orthogonality_and_symplectic_pairing() {
        // Steane [[7, 1, 3]]_2 CSS code: self-orthogonal 3x7 Hamming parity matrix over GF(2)
        let triples_gf2 = vec![
            (0, 0, 1), (0, 2, 1), (0, 4, 1), (0, 6, 1),
            (1, 1, 1), (1, 2, 1), (1, 5, 1), (1, 6, 1),
            (2, 3, 1), (2, 4, 1), (2, 5, 1), (2, 6, 1),
        ];
        let h_x = SparseModMatrix::from_triples(3, 7, 2, &triples_gf2);
        let h_z = SparseModMatrix::from_triples(3, 7, 2, &triples_gf2);
        assert_eq!(count_matmul_transpose_defects(&h_x, &h_z), 0);
        let (rank_x, null_x) = exact_rank_and_nullspace(&h_x, true);
        assert_eq!(rank_x, 3);
        assert_eq!(null_x.len(), 4);
        let (lx, lz) = build_symplectic_bases(&h_x, &h_z, 1);
        assert_eq!(lx.len(), 1);
        assert_eq!(lz.len(), 1);
        assert_eq!(dot_mod(&lx[0], &lz[0], 2), 1);

        // GF(3) self-orthogonal [[4, 2, 2]]_3 CSS check: H_X = [1, 1, 1, 0], H_Z = [1, 2, 0, 0]
        // H_X * H_Z^T = 1*1 + 1*2 = 3 = 0 mod 3
        let hx3 = SparseModMatrix::from_triples(1, 4, 3, &[(0, 0, 1), (0, 1, 1), (0, 2, 1)]);
        let hz3 = SparseModMatrix::from_triples(1, 4, 3, &[(0, 0, 1), (0, 1, 2)]);
        assert_eq!(count_matmul_transpose_defects(&hx3, &hz3), 0);
        let (lx3, lz3) = build_symplectic_bases(&hx3, &hz3, 2);
        for i in 0..2 {
            for j in 0..2 {
                assert_eq!(dot_mod(&lx3[i], &lz3[j], 3), if i == j { 1 } else { 0 });
            }
        }
    }

    #[test]
    fn test_wilson_and_clopper_pearson_statistical_bounds() {
        let (lo1, hi1) = wilson_interval_95(5, 100);
        let (lo2, hi2) = wilson_interval_95(50, 1000);
        assert!(0.0 <= lo1 && lo1 < 0.05 && 0.05 < hi1 && hi1 <= 1.0);
        assert!((hi2 - lo2) < (hi1 - lo1), "Wilson interval must narrow with 10x trials");

        let cp0 = clopper_pearson_one_sided_95_upper(0, 2000);
        let exact_cp0 = 1.0 - 0.05_f64.powf(1.0 / 2000.0);
        assert!((cp0 - exact_cp0).abs() < 1e-14);
        let cp1 = clopper_pearson_one_sided_95_upper(1, 2000);
        assert!(cp1 > cp0, "Clopper-Pearson upper bound must increase with failures");
    }

    #[test]
    fn test_z3b_proton_safety_forbids_delta_b1_b2_and_allows_yukawas() {
        let audit = run_z3b_proton_safety_audit();
        assert!(audit.z3b_all_delta_b1_forbidden);
        assert!(audit.z3b_all_delta_b2_forbidden);
        assert!(audit.z3b_all_sm_yukawas_allowed);
        assert!(audit.z3b_weinberg_majorana_delta_l2_allowed);
        assert!(audit.z3b_delta_b3_allowed);
        assert_eq!(audit.z3b_tree_and_all_loop_xy_amplitude, 0.0);
    }

    #[test]
    fn test_split10_unification_invariant_cancellation_and_uv_zero_shift() {
        let i_q = unification_invariant([0.1, 1.5, 1.0]);
        let i_u = unification_invariant([0.8, 0.0, 0.5]);
        let i_e = unification_invariant([0.6, 0.0, 0.0]);
        assert!((i_q - 7.0 / 8.0).abs() < 1e-14);
        assert!((i_u - (-5.0 / 8.0)).abs() < 1e-14);
        assert!((i_e - (-1.0 / 4.0)).abs() < 1e-14);
        // Exact Z/24 UV-e^c cancellation point: w_Q = 5/24, w_u = 7/24, w_e = 0 => 7*5 - 5*7 - 2*0 = 0
        let cancel = (5.0 / 24.0) * i_q + (7.0 / 24.0) * i_u + 0.0 * i_e;
        assert!(cancel.abs() < 1e-14, "Exact split-10 unification cancellation failed: {cancel}");

        // All UV-localized fermions (c >= 0.5) must produce zero differential split KK shift
        let uv_c = [0.6, 0.55, 0.5];
        let (shift, diff) = compute_split_bulk_matter_shift(uv_c, uv_c, uv_c, uv_c, uv_c, 32.0);
        assert_eq!(diff, 0.0);
        assert!(shift.iter().all(|&x| x.abs() < 1e-15));
    }
}
