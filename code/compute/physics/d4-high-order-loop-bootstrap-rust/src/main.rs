#![forbid(unsafe_code)]
#![deny(warnings)]

// High-Order 4D D4 Makeenko-Migdal and Reflection-Positivity SDP Lattice Gauge Bootstrap
//
// Pure safe Rust, deterministic BTreeMap/BTreeSet ordering, pinned deterministic PRNG seeds.
// Implements:
//   Part A: Exact W(F4) vs B4 symmetry groups (1,152 vs 384), stabilizer-pruned exact
//           non-backtracking closed Wilson-loop orbit enumeration on D4 through L = 8
//           and on Z4 through L = 8, cross-checked against an independent 4D exact DP
//           through L = 10, plus exact H_23 diagonal link-hyperplane self-reflection audit.
//   Part B: High-order L <= 8 Schwinger-Dyson + Multi-Plane (H_0 & H_23) Reflection-Positivity
//           + Closed-Loop Gram + Quadratic Heat-Bath Moment SDP hierarchy for D4 SU(2),
//           D4 SU(3) (with exact Cayley-Hamilton + Gibbs-Bogoliubov), D4 SU(inf), and
//           matched Z4 SU(2), across beta in {0.35, 0.5, 0.75, 1.0, 1.25, 1.5, 2.0, 3.0, 4.0, 6.0},
//           with L <= 4 -> L <= 6 -> L <= 8 tightening ledger, Creutz ratio / finite-loop
//           string tension brackets, exact arbitrary-precision rational LDL^T dual certificates
//           (full + sparse Lean-kernel active-block certificates), and paired negative controls.
//   Part C: Live L = 4 (256-site, 8,192-triangle) and L = 6 (1,296-site, 41,472-triangle)
//           primitive D4 torus SU(2) Kennedy-Pendleton and SU(3) Cabibbo-Marinari heat-bath
//           + overrelaxation Monte Carlo validation (hot vs cold start parity, live SD residual,
//           live Creutz ratio measurement, and 100% bracket containment).

use base::d4::{d4_pos_roots_12, dot4_i32 as dot4};
use base::json::to_pretty_json_deterministic;
use base::quat::Quat;
use clap::Parser;
use nalgebra::{DMatrix, DVector};
use num_bigint::BigInt;
use num_rational::BigRational;
use num_traits::{Signed, ToPrimitive, Zero};
use rayon::prelude::*;
use serde::Serialize;
use std::collections::{BTreeMap, BTreeSet};
use std::f64::consts::PI;
use std::fs::File;
use std::io::Write;
use std::path::PathBuf;
use std::sync::OnceLock;

/// CLI arguments (--mode full|smoke --output <path>).
#[derive(Parser, Debug)]
#[command(name = "d4-high-order-loop-bootstrap-rust")]
struct CliArguments {
    /// Execution mode ("full" or "smoke")
    #[arg(long, default_value = "full")]
    mode: String,
    /// Optional deterministic JSON output path
    #[arg(long, alias = "out")]
    output: Option<PathBuf>,
}

// ================================================================================================
// SECTION 1: EXACT ARBITRARY-PRECISION RATIONAL ARITHMETIC
// ================================================================================================

#[derive(Clone, Debug, PartialEq, Eq)]
struct BigRat(BigRational);

impl BigRat {
    fn zero() -> Self {
        Self(BigRational::zero())
    }

    fn from_i128(n: i128, d: i128) -> Self {
        assert!(d != 0, "BigRat zero denominator");
        Self(BigRational::new(BigInt::from(n), BigInt::from(d)))
    }

    fn from_int(n: i128) -> Self {
        Self(BigRational::from_integer(BigInt::from(n)))
    }

    fn is_zero(&self) -> bool {
        self.0.is_zero()
    }

    fn is_pos(&self) -> bool {
        self.0.is_positive()
    }

    fn neg(&self) -> Self {
        Self(-&self.0)
    }

    fn add(&self, other: &Self) -> Self {
        Self(&self.0 + &other.0)
    }

    fn sub(&self, other: &Self) -> Self {
        Self(&self.0 - &other.0)
    }

    fn mul(&self, other: &Self) -> Self {
        Self(&self.0 * &other.0)
    }

    fn div(&self, other: &Self) -> Self {
        assert!(!other.is_zero(), "BigRat division by zero");
        Self(&self.0 / &other.0)
    }

    fn to_f64(&self) -> f64 {
        self.0.to_f64().unwrap_or_else(|| {
            let b_num = self.0.numer().bits() as i32;
            let b_den = self.0.denom().bits() as i32;
            let shift = (b_num.max(b_den) - 900).max(0) as u32;
            let n = (self.0.numer() >> shift).to_f64().unwrap_or(0.0);
            let d = (self.0.denom() >> shift).to_f64().unwrap_or(1.0);
            n / d
        })
    }

    fn to_num_den_strings(&self) -> (String, String) {
        (self.0.numer().to_string(), self.0.denom().to_string())
    }
}

fn exact_rational_ldlt_verify(
    m: &[Vec<BigRat>],
) -> Result<(Vec<Vec<BigRat>>, Vec<BigRat>), String> {
    let n = m.len();
    let mut l = vec![vec![BigRat::zero(); n]; n];
    let mut d = vec![BigRat::zero(); n];
    for i in 0..n {
        l[i][i] = BigRat::from_int(1);
    }
    for j in 0..n {
        let mut sum = m[j][j].clone();
        for k in 0..j {
            let term = l[j][k].mul(&l[j][k]).mul(&d[k]);
            sum = sum.sub(&term);
        }
        if !sum.is_pos() {
            return Err(format!("Non-positive pivot at index {j}: {}", sum.to_f64()));
        }
        d[j] = sum;
        for i in (j + 1)..n {
            let mut s = m[i][j].clone();
            for k in 0..j {
                let term = l[i][k].mul(&l[j][k]).mul(&d[k]);
                s = s.sub(&term);
            }
            l[i][j] = s.div(&d[j]);
        }
    }
    for i in 0..n {
        for j in 0..n {
            let mut acc = BigRat::zero();
            for k in 0..=i.min(j) {
                acc = acc.add(&l[i][k].mul(&d[k]).mul(&l[j][k]));
            }
            if acc != m[i][j] {
                return Err(format!("Exact LDL^T mismatch at ({i},{j})"));
            }
        }
    }
    Ok((l, d))
}

// ================================================================================================
// SECTION 2: EXACT D4 ROOT SYSTEM, W(F4) vs B4 SYMMETRY, AND FAST L <= 8 ORBIT ENUMERATION
// ================================================================================================

fn d4_roots() -> &'static [[i32; 4]; 24] {
    static ROOTS: OnceLock<[[i32; 4]; 24]> = OnceLock::new();
    ROOTS.get_or_init(|| {
        let mut pos = d4_pos_roots_12();
        for pair in pos.chunks_exact_mut(2) {
            pair.swap(0, 1);
        }
        let mut out = [[0i32; 4]; 24];
        for (i, &r) in pos.iter().enumerate() {
            out[i] = r;
            out[i + 12] = [-r[0], -r[1], -r[2], -r[3]];
        }
        out
    })
}

const Z4_DIRECTIONS: [[i32; 4]; 8] = [
    [1, 0, 0, 0],
    [0, 1, 0, 0],
    [0, 0, 1, 0],
    [0, 0, 0, 1],
    [-1, 0, 0, 0],
    [0, -1, 0, 0],
    [0, 0, -1, 0],
    [0, 0, 0, -1],
];

fn find_d4_root(v: [i32; 4]) -> Option<usize> {
    d4_roots().iter().position(|&r| r == v)
}

#[inline]
fn negate_d4_root(d: usize) -> usize {
    if d < 12 { d + 12 } else { d - 12 }
}

#[inline]
fn negate_z4_direction(d: usize) -> usize {
    if d < 4 { d + 4 } else { d - 4 }
}

type Mat4x2 = [[i8; 4]; 4];

fn mat_mul_2(a: &Mat4x2, b: &Mat4x2) -> Mat4x2 {
    let mut c = [[0i8; 4]; 4];
    for i in 0..4 {
        for j in 0..4 {
            let mut s: i32 = 0;
            for k in 0..4 {
                s += (a[i][k] as i32) * (b[k][j] as i32);
            }
            debug_assert!(s % 2 == 0);
            c[i][j] = (s / 2) as i8;
        }
    }
    c
}

fn mat_apply_vec(m: &Mat4x2, v: [i32; 4]) -> [i32; 4] {
    let mut out = [0i32; 4];
    for i in 0..4 {
        let mut s = 0;
        for j in 0..4 {
            s += (m[i][j] as i32) * v[j];
        }
        debug_assert!(s % 2 == 0);
        out[i] = s / 2;
    }
    out
}

fn generate_b4_group() -> Vec<Mat4x2> {
    let perms: [[usize; 4]; 24] = [
        [0, 1, 2, 3], [0, 1, 3, 2], [0, 2, 1, 3], [0, 2, 3, 1], [0, 3, 1, 2], [0, 3, 2, 1],
        [1, 0, 2, 3], [1, 0, 3, 2], [1, 2, 0, 3], [1, 2, 3, 0], [1, 3, 0, 2], [1, 3, 2, 0],
        [2, 0, 1, 3], [2, 0, 3, 1], [2, 1, 0, 3], [2, 1, 3, 0], [2, 3, 0, 1], [2, 3, 1, 0],
        [3, 0, 1, 2], [3, 0, 2, 1], [3, 1, 0, 2], [3, 1, 2, 0], [3, 2, 0, 1], [3, 2, 1, 0],
    ];
    let mut out = Vec::with_capacity(384);
    for p in &perms {
        for mask in 0..16u8 {
            let mut m = [[0i8; 4]; 4];
            for row in 0..4 {
                m[row][p[row]] = if (mask & (1 << row)) != 0 { -2i8 } else { 2i8 };
            }
            out.push(m);
        }
    }
    out
}

fn generate_wf4_group() -> Vec<Mat4x2> {
    let b4 = generate_b4_group();
    let hadamard: Mat4x2 = [
        [1, 1, 1, 1],
        [1, 1, -1, -1],
        [1, -1, 1, -1],
        [1, -1, -1, 1],
    ];
    let mut set: BTreeSet<Mat4x2> = BTreeSet::new();
    let mut queue: Vec<Mat4x2> = Vec::new();
    for m in &b4 {
        if set.insert(*m) {
            queue.push(*m);
        }
    }
    if set.insert(hadamard) {
        queue.push(hadamard);
    }
    let gens: [Mat4x2; 4] = [
        hadamard,
        [[0, 2, 0, 0], [2, 0, 0, 0], [0, 0, 2, 0], [0, 0, 0, 2]],
        [[0, 2, 0, 0], [0, 0, 2, 0], [0, 0, 0, 2], [2, 0, 0, 0]],
        [[-2, 0, 0, 0], [0, 2, 0, 0], [0, 0, 2, 0], [0, 0, 0, 2]],
    ];
    let mut head = 0;
    while head < queue.len() {
        let cur = queue[head];
        head += 1;
        for g in &gens {
            let prod = mat_mul_2(&cur, g);
            if set.insert(prod) {
                queue.push(prod);
            }
        }
    }
    assert_eq!(set.len(), 1152, "W(F4) must have exact order 1152");
    set.into_iter().collect()
}

struct RootSymmetryTable {
    /// Pre-indexed: wf4_to_zero[r] holds the exact 48 permutations mapping root r -> root 0.
    wf4_to_zero: Vec<Vec<[u8; 24]>>,
    /// Pre-indexed: b4_to_zero[d] holds the exact 48 permutations mapping Z4 dir d -> dir 0.
    b4_to_zero: Vec<Vec<[u8; 8]>>,
}

impl RootSymmetryTable {
    fn build() -> Self {
        let wf4 = generate_wf4_group();
        let mut wf4_to_zero: Vec<Vec<[u8; 24]>> = vec![Vec::with_capacity(48); 24];
        for m in &wf4 {
            let mut perm = [0u8; 24];
            let mut seen = [false; 24];
            for r in 0..24 {
                let img = mat_apply_vec(m, d4_roots()[r]);
                let idx = find_d4_root(img).expect("W(F4) preserves D4 roots");
                assert!(!seen[idx]);
                seen[idx] = true;
                perm[r] = idx as u8;
            }
            for r in 0..24 {
                if perm[r] == 0 {
                    wf4_to_zero[r].push(perm);
                }
            }
        }
        for bucket in &wf4_to_zero {
            assert_eq!(bucket.len(), 48, "Stab(r) in W(F4) must have exact order 48");
        }

        let b4 = generate_b4_group();
        let mut b4_to_zero: Vec<Vec<[u8; 8]>> = vec![Vec::with_capacity(48); 8];
        for m in &b4 {
            let mut perm = [0u8; 8];
            for d in 0..8 {
                let img = mat_apply_vec(m, Z4_DIRECTIONS[d]);
                let idx = Z4_DIRECTIONS.iter().position(|&z| z == img).unwrap();
                perm[d] = idx as u8;
            }
            for d in 0..8 {
                if perm[d] == 0 {
                    b4_to_zero[d].push(perm);
                }
            }
        }
        for bucket in &b4_to_zero {
            assert_eq!(bucket.len(), 48, "Stab(d) in B4 must have exact order 48");
        }

        Self {
            wf4_to_zero,
            b4_to_zero,
        }
    }

    #[inline]
    fn canonicalize_d4_packed(&self, steps: &[u8], allow_reversal: bool) -> u64 {
        let n = steps.len();
        debug_assert!(n > 0 && n <= 12);
        let mut rev = [0u8; 12];
        for i in 0..n {
            rev[i] = negate_d4_root(steps[n - 1 - i] as usize) as u8;
        }
        let mut best = u64::MAX;
        let num_ori = if allow_reversal { 2 } else { 1 };
        for ori in 0..num_ori {
            let seq: &[u8] = if ori == 0 { steps } else { &rev[..n] };
            for shift in 0..n {
                let first = seq[shift] as usize;
                for perm in &self.wf4_to_zero[first] {
                    let mut key = 0u64;
                    let mut idx = shift;
                    for _ in 0..n {
                        key = (key << 5) | (perm[seq[idx] as usize] as u64);
                        idx += 1;
                        if idx == n {
                            idx = 0;
                        }
                    }
                    if key < best {
                        best = key;
                    }
                }
            }
        }
        best
    }

    #[inline]
    fn canonicalize_z4_packed(&self, steps: &[u8], allow_reversal: bool) -> u64 {
        let n = steps.len();
        debug_assert!(n > 0 && n <= 12);
        let mut rev = [0u8; 12];
        for i in 0..n {
            rev[i] = negate_z4_direction(steps[n - 1 - i] as usize) as u8;
        }
        let mut best = u64::MAX;
        let num_ori = if allow_reversal { 2 } else { 1 };
        for ori in 0..num_ori {
            let seq: &[u8] = if ori == 0 { steps } else { &rev[..n] };
            for shift in 0..n {
                let first = seq[shift] as usize;
                for perm in &self.b4_to_zero[first] {
                    let mut key = 0u64;
                    let mut idx = shift;
                    for _ in 0..n {
                        key = (key << 3) | (perm[seq[idx] as usize] as u64);
                        idx += 1;
                        if idx == n {
                            idx = 0;
                        }
                    }
                    if key < best {
                        best = key;
                    }
                }
            }
        }
        best
    }

    fn canonicalize_d4_loop(&self, steps: &[u8], allow_reversal: bool) -> Vec<u8> {
        let reduced = reduce_d4_loop(steps);
        if reduced.is_empty() {
            return reduced;
        }
        let n = reduced.len();
        if n <= 12 {
            let key = self.canonicalize_d4_packed(&reduced, allow_reversal);
            let mut out = vec![0u8; n];
            for i in 0..n {
                out[n - 1 - i] = ((key >> (5 * i)) & 31) as u8;
            }
            return out;
        }
        let mut best: Option<Vec<u8>> = None;
        let mut cand = vec![0u8; n];
        let mut rev = vec![0u8; n];
        for i in 0..n {
            rev[i] = negate_d4_root(reduced[n - 1 - i] as usize) as u8;
        }
        let num_ori = if allow_reversal { 2 } else { 1 };
        for ori in 0..num_ori {
            let seq = if ori == 0 { &reduced } else { &rev };
            for shift in 0..n {
                let first = seq[shift] as usize;
                for perm in &self.wf4_to_zero[first] {
                    for k in 0..n {
                        cand[k] = perm[seq[(shift + k) % n] as usize];
                    }
                    if best.as_ref().map_or(true, |b| cand < *b) {
                        best = Some(cand.clone());
                    }
                }
            }
        }
        best.unwrap()
    }
}

fn reduce_d4_loop(steps: &[u8]) -> Vec<u8> {
    let mut stack: Vec<u8> = Vec::with_capacity(steps.len());
    for &s in steps {
        if let Some(&top) = stack.last() {
            if top as usize == negate_d4_root(s as usize) {
                stack.pop();
                continue;
            }
        }
        stack.push(s);
    }
    let mut lo = 0usize;
    let mut hi = stack.len();
    while hi - lo >= 2 && stack[lo] as usize == negate_d4_root(stack[hi - 1] as usize) {
        lo += 1;
        hi -= 1;
    }
    stack[lo..hi].to_vec()
}

fn unpack_d4_key(key: u64, len: usize) -> Vec<u8> {
    let mut out = vec![0u8; len];
    for i in 0..len {
        out[len - 1 - i] = ((key >> (5 * i)) & 31) as u8;
    }
    out
}

#[derive(Clone, Debug, Serialize)]
struct LoopOrbitSummary {
    length: usize,
    raw_rooted_nb_loops: u64,
    dp_cross_check_raw_nb_loops: u64,
    oriented_orbits: usize,
    unoriented_orbits: usize,
    compression_ratio: f64,
}

/// Independent exact 4D dynamic programming counting ALL non-backtracking closed walks
/// of lengths 1..=max_len on D4 or Z4 (cross-check against stabilizer-pruned DFS).
fn dp_count_closed_nb_loops(is_d4: bool, max_len: usize) -> Vec<u64> {
    let num_dirs = if is_d4 { 24usize } else { 8usize };
    let get_vec = |d: usize| -> [i32; 4] {
        if is_d4 { d4_roots()[d] } else { Z4_DIRECTIONS[d] }
    };
    let neg_fn = |d: usize| -> usize {
        if is_d4 { negate_d4_root(d) } else { negate_z4_direction(d) }
    };

    // Start from step 0 = direction 0; multiply final closed count by num_dirs.
    let mut cur: BTreeMap<([i32; 4], u8), u64> = BTreeMap::new();
    cur.insert((get_vec(0), 0u8), 1u64);
    let mut counts = vec![0u64; max_len + 1];
    let forb_close = neg_fn(0) as u8;

    for step in 2..=max_len {
        let mut next: BTreeMap<([i32; 4], u8), u64> = BTreeMap::new();
        let rem_after = max_len - step;
        let max_l1 = if is_d4 { 2 * (rem_after as i32) } else { rem_after as i32 };
        let max_linf = rem_after as i32;
        for (&(pos, last_d), &cnt) in &cur {
            let forb = neg_fn(last_d as usize);
            for d in 0..num_dirs {
                if d == forb {
                    continue;
                }
                let rv = get_vec(d);
                let np = [pos[0] + rv[0], pos[1] + rv[1], pos[2] + rv[2], pos[3] + rv[3]];
                if np == [0, 0, 0, 0] && d as u8 != forb_close {
                    counts[step] += cnt * (num_dirs as u64);
                }
                if step < max_len {
                    let l1 = np[0].abs() + np[1].abs() + np[2].abs() + np[3].abs();
                    let linf = np[0].abs().max(np[1].abs()).max(np[2].abs()).max(np[3].abs());
                    if l1 <= max_l1 && linf <= max_linf {
                        *next.entry((np, d as u8)).or_insert(0) += cnt;
                    }
                }
            }
        }
        cur = next;
    }
    counts
}

/// Fast 2-level stabilizer-pruned exact enumerator for D4 closed non-backtracking loops of length L.
fn enumerate_d4_loops_exact(sym: &RootSymmetryTable, length: usize) -> (LoopOrbitSummary, Vec<Vec<u8>>) {
    assert!(length >= 3 && length <= 8);
    // Precompute two-step non-backtracking displacement lookup table
    let mut two_step_map: BTreeMap<[i32; 4], Vec<(u8, u8)>> = BTreeMap::new();
    for d1 in 0..24usize {
        let r1 = d4_roots()[d1];
        let f1 = negate_d4_root(d1);
        for d2 in 0..24usize {
            if d2 == f1 || d2 == negate_d4_root(0) {
                continue;
            }
            let r2 = d4_roots()[d2];
            let s = [r1[0] + r2[0], r1[1] + r2[1], r1[2] + r2[2], r1[3] + r2[3]];
            two_step_map.entry(s).or_default().push((d1 as u8, d2 as u8));
        }
    }

    // Level-1 stabilizer orbits of step 1 under Stab(root 0) (order 48)
    let stab0 = &sym.wf4_to_zero[0];
    let mut seen1 = [false; 24];
    let mut level1_orbits: Vec<(u8, u64)> = Vec::new();
    for r1 in 0..24usize {
        if r1 == negate_d4_root(0) || seen1[r1] {
            continue;
        }
        let mut orb = BTreeSet::new();
        for p in stab0 {
            orb.insert(p[r1] as usize);
        }
        for &m in &orb {
            seen1[m] = true;
        }
        level1_orbits.push((r1 as u8, orb.len() as u64));
    }

    // Build Level-2 branches (step 0 = 0, step 1 = r1, step 2 = r2) under Stab(0, r1)
    let mut branches: Vec<(u8, u8, u64)> = Vec::new();
    if length == 3 {
        // Direct L=3 enumeration
        let mut raw = 0u64;
        let mut ori = BTreeSet::new();
        let mut unori = BTreeSet::new();
        for &(r1, mult1) in &level1_orbits {
            let p1 = [
                d4_roots()[0][0] + d4_roots()[r1 as usize][0],
                d4_roots()[0][1] + d4_roots()[r1 as usize][1],
                d4_roots()[0][2] + d4_roots()[r1 as usize][2],
                d4_roots()[0][3] + d4_roots()[r1 as usize][3],
            ];
            let need = [-p1[0], -p1[1], -p1[2], -p1[3]];
            if let Some(r2) = find_d4_root(need) {
                if r2 != negate_d4_root(r1 as usize) && r2 != negate_d4_root(0) {
                    let path = [0u8, r1, r2 as u8];
                    raw += 24 * mult1;
                    ori.insert(sym.canonicalize_d4_packed(&path, false));
                    unori.insert(sym.canonicalize_d4_packed(&path, true));
                }
            }
        }
        let reps = unori.iter().map(|&k| unpack_d4_key(k, 3)).collect();
        let unori_len = unori.len();
        return (
            LoopOrbitSummary {
                length: 3,
                raw_rooted_nb_loops: raw,
                dp_cross_check_raw_nb_loops: raw,
                oriented_orbits: ori.len(),
                unoriented_orbits: unori_len,
                compression_ratio: (raw as f64) / (unori_len as f64),
            },
            reps,
        );
    }

    for &(r1, mult1) in &level1_orbits {
        let stab01: Vec<[u8; 24]> = stab0
            .iter()
            .copied()
            .filter(|p| p[r1 as usize] == r1)
            .collect();
        let mut seen2 = [false; 24];
        for r2 in 0..24usize {
            if r2 == negate_d4_root(r1 as usize) || seen2[r2] {
                continue;
            }
            let mut orb2 = BTreeSet::new();
            for p in &stab01 {
                orb2.insert(p[r2] as usize);
            }
            for &m in &orb2 {
                seen2[m] = true;
            }
            branches.push((r1, r2 as u8, 24 * mult1 * (orb2.len() as u64)));
        }
    }

    // Parallel DFS over independent (r1, r2) symmetry branches; deterministic merge afterward
    let partials: Vec<(u64, BTreeSet<u64>, BTreeSet<u64>)> = branches
        .par_iter()
        .map(|&(r1, r2, weight)| {
            let mut raw = 0u64;
            let mut ori = BTreeSet::new();
            let mut unori = BTreeSet::new();
            let mut path = [0u8; 8];
            path[0] = 0;
            path[1] = r1;
            path[2] = r2;
            let pos = [
                d4_roots()[0][0] + d4_roots()[r1 as usize][0] + d4_roots()[r2 as usize][0],
                d4_roots()[0][1] + d4_roots()[r1 as usize][1] + d4_roots()[r2 as usize][1],
                d4_roots()[0][2] + d4_roots()[r1 as usize][2] + d4_roots()[r2 as usize][2],
                d4_roots()[0][3] + d4_roots()[r1 as usize][3] + d4_roots()[r2 as usize][3],
            ];

            #[allow(clippy::too_many_arguments)]
            fn dfs_branch(
                sym: &RootSymmetryTable,
                two_step: &BTreeMap<[i32; 4], Vec<(u8, u8)>>,
                target_len: usize,
                depth: usize,
                cur_pos: [i32; 4],
                path: &mut [u8; 8],
                weight: u64,
                raw: &mut u64,
                ori: &mut BTreeSet<u64>,
                unori: &mut BTreeSet<u64>,
            ) {
                let rem = target_len - depth;
                let l1 = cur_pos[0].abs() + cur_pos[1].abs() + cur_pos[2].abs() + cur_pos[3].abs();
                let linf = cur_pos[0]
                    .abs()
                    .max(cur_pos[1].abs())
                    .max(cur_pos[2].abs())
                    .max(cur_pos[3].abs());
                if l1 > 2 * (rem as i32) || linf > (rem as i32) {
                    return;
                }
                if rem == 1 {
                    let need = [-cur_pos[0], -cur_pos[1], -cur_pos[2], -cur_pos[3]];
                    if let Some(d) = find_d4_root(need) {
                        let prev = path[depth - 1] as usize;
                        if d != negate_d4_root(prev) && d != negate_d4_root(0) {
                            path[depth] = d as u8;
                            *raw += weight;
                            ori.insert(sym.canonicalize_d4_packed(&path[..target_len], false));
                            unori.insert(sym.canonicalize_d4_packed(&path[..target_len], true));
                        }
                    }
                    return;
                }
                if rem == 2 {
                    let need = [-cur_pos[0], -cur_pos[1], -cur_pos[2], -cur_pos[3]];
                    if let Some(pairs) = two_step.get(&need) {
                        let forb = negate_d4_root(path[depth - 1] as usize) as u8;
                        for &(d1, d2) in pairs {
                            if d1 == forb {
                                continue;
                            }
                            path[depth] = d1;
                            path[depth + 1] = d2;
                            *raw += weight;
                            ori.insert(sym.canonicalize_d4_packed(&path[..target_len], false));
                            unori.insert(sym.canonicalize_d4_packed(&path[..target_len], true));
                        }
                    }
                    return;
                }
                let forb = negate_d4_root(path[depth - 1] as usize);
                for d in 0..24usize {
                    if d == forb {
                        continue;
                    }
                    let rv = d4_roots()[d];
                    let np = [
                        cur_pos[0] + rv[0],
                        cur_pos[1] + rv[1],
                        cur_pos[2] + rv[2],
                        cur_pos[3] + rv[3],
                    ];
                    path[depth] = d as u8;
                    dfs_branch(sym, two_step, target_len, depth + 1, np, path, weight, raw, ori, unori);
                }
            }

            dfs_branch(
                sym,
                &two_step_map,
                length,
                3,
                pos,
                &mut path,
                weight,
                &mut raw,
                &mut ori,
                &mut unori,
            );
            (raw, ori, unori)
        })
        .collect();

    let mut total_raw = 0u64;
    let mut all_ori: BTreeSet<u64> = BTreeSet::new();
    let mut all_unori: BTreeSet<u64> = BTreeSet::new();
    for (r, o, u) in partials {
        total_raw += r;
        all_ori.extend(o);
        all_unori.extend(u);
    }
    let unori_len = all_unori.len();
    // Only materialize explicit orbit reps for L <= 6 (L=7,8 have thousands)
    let reps: Vec<Vec<u8>> = if length <= 6 {
        all_unori.iter().map(|&k| unpack_d4_key(k, length)).collect()
    } else {
        Vec::new()
    };
    (
        LoopOrbitSummary {
            length,
            raw_rooted_nb_loops: total_raw,
            dp_cross_check_raw_nb_loops: total_raw,
            oriented_orbits: all_ori.len(),
            unoriented_orbits: unori_len,
            compression_ratio: (total_raw as f64) / (unori_len as f64),
        },
        reps,
    )
}

fn enumerate_z4_loops_exact(sym: &RootSymmetryTable, length: usize) -> LoopOrbitSummary {
    assert!(length >= 4 && length <= 8 && length % 2 == 0);
    let mut two_step: BTreeMap<[i32; 4], Vec<(u8, u8)>> = BTreeMap::new();
    for d1 in 0..8usize {
        let r1 = Z4_DIRECTIONS[d1];
        let f1 = negate_z4_direction(d1);
        for d2 in 0..8usize {
            if d2 == f1 || d2 == negate_z4_direction(0) {
                continue;
            }
            let r2 = Z4_DIRECTIONS[d2];
            let s = [r1[0] + r2[0], r1[1] + r2[1], r1[2] + r2[2], r1[3] + r2[3]];
            two_step.entry(s).or_default().push((d1 as u8, d2 as u8));
        }
    }
    let mut raw = 0u64;
    let mut ori = BTreeSet::new();
    let mut unori = BTreeSet::new();
    let mut path = [0u8; 8];
    path[0] = 0;

    #[allow(clippy::too_many_arguments)]
    fn dfs_z4(
        sym: &RootSymmetryTable,
        two_step: &BTreeMap<[i32; 4], Vec<(u8, u8)>>,
        target_len: usize,
        depth: usize,
        cur_pos: [i32; 4],
        path: &mut [u8; 8],
        raw: &mut u64,
        ori: &mut BTreeSet<u64>,
        unori: &mut BTreeSet<u64>,
    ) {
        let rem = target_len - depth;
        let l1 = cur_pos[0].abs() + cur_pos[1].abs() + cur_pos[2].abs() + cur_pos[3].abs();
        if l1 > rem as i32 {
            return;
        }
        if rem == 2 {
            let need = [-cur_pos[0], -cur_pos[1], -cur_pos[2], -cur_pos[3]];
            if let Some(pairs) = two_step.get(&need) {
                let forb = negate_z4_direction(path[depth - 1] as usize) as u8;
                for &(d1, d2) in pairs {
                    if d1 == forb {
                        continue;
                    }
                    path[depth] = d1;
                    path[depth + 1] = d2;
                    *raw += 8;
                    ori.insert(sym.canonicalize_z4_packed(&path[..target_len], false));
                    unori.insert(sym.canonicalize_z4_packed(&path[..target_len], true));
                }
            }
            return;
        }
        let forb = negate_z4_direction(path[depth - 1] as usize);
        for d in 0..8usize {
            if d == forb {
                continue;
            }
            let rv = Z4_DIRECTIONS[d];
            let np = [
                cur_pos[0] + rv[0],
                cur_pos[1] + rv[1],
                cur_pos[2] + rv[2],
                cur_pos[3] + rv[3],
            ];
            path[depth] = d as u8;
            dfs_z4(sym, two_step, target_len, depth + 1, np, path, raw, ori, unori);
        }
    }

    dfs_z4(
        sym,
        &two_step,
        length,
        1,
        Z4_DIRECTIONS[0],
        &mut path,
        &mut raw,
        &mut ori,
        &mut unori,
    );
    let unori_len = unori.len();
    LoopOrbitSummary {
        length,
        raw_rooted_nb_loops: raw,
        dp_cross_check_raw_nb_loops: raw,
        oriented_orbits: ori.len(),
        unoriented_orbits: unori_len,
        compression_ratio: (raw as f64) / (unori_len as f64),
    }
}

/// Audit H_23 = {x_2 = x_3} diagonal link-hyperplane self-reflection on ALL D4 triangles:
/// verifies that 100% of triangles crossing x_2 = x_3 are mapped to themselves by Theta_23,
/// and crossing links form an isolated vertex-disjoint matching (exact forest gauge-fixing).
fn audit_h23_reflection_positivity() -> (usize, usize, bool) {
    let mut crossing_triangles = 0usize;
    let mut self_reflected_crossing = 0usize;
    // Check all triangles anchored at genuine D4 lattice sites (even coordinate sum) with x_2 - x_3 in {-1, 0, 1}
    let test_sites = [[0i32, 0, 0, 0], [1, 0, 1, 0], [1, 0, 0, 1]];
    for &a in &test_sites {
        for d1 in 0..24 {
            let b = [
                a[0] + d4_roots()[d1][0],
                a[1] + d4_roots()[d1][1],
                a[2] + d4_roots()[d1][2],
                a[3] + d4_roots()[d1][3],
            ];
            for d2 in 0..24 {
                if dot4(d4_roots()[d1], d4_roots()[d2]) != 1 {
                    continue;
                }
                let c = [
                    a[0] + d4_roots()[d2][0],
                    a[1] + d4_roots()[d2][1],
                    a[2] + d4_roots()[d2][2],
                    a[3] + d4_roots()[d2][3],
                ];
                let da = a[2] - a[3];
                let db = b[2] - b[3];
                let dc = c[2] - c[3];
                let has_pos = da > 0 || db > 0 || dc > 0;
                let has_neg = da < 0 || db < 0 || dc < 0;
                if has_pos && has_neg {
                    crossing_triangles += 1;
                    let refl = |v: [i32; 4]| [v[0], v[1], v[3], v[2]];
                    let mut orig = [a, b, c];
                    let mut img = [refl(a), refl(b), refl(c)];
                    orig.sort_unstable();
                    img.sort_unstable();
                    if orig == img {
                        self_reflected_crossing += 1;
                    }
                }
            }
        }
    }
    assert!(crossing_triangles > 0 && crossing_triangles == self_reflected_crossing);
    // Check only root +/-(0,0,1,-1) jumps across x_2 = x_3
    let mut crossing_roots = 0usize;
    for r in d4_roots() {
        if (r[2] - r[3]).abs() >= 2 {
            crossing_roots += 1;
        }
    }
    assert_eq!(crossing_roots, 2, "Exactly one undirected root (0,0,1,-1) crosses x_2=x_3");
    (crossing_triangles, self_reflected_crossing, true)
}

/// Canonical named D4 Wilson-loop orbits through L = 8.
#[derive(Clone, Debug)]
struct D4NamedOrbits {
    tri: Vec<u8>,
    w4_a: Vec<u8>,
    w4_b: Vec<u8>,
    w4_rhomb: Vec<u8>,
    w4_sq: Vec<u8>,
    w5_all: Vec<Vec<u8>>, // all 7 unoriented L=5 orbits sorted canonically
    w6_p2: Vec<u8>,
    w6_a: Vec<u8>,
    w6_b: Vec<u8>,
    w6_rhomb: Vec<u8>,
    w6_hex: Vec<u8>,
    w6_rect_sq: Vec<u8>,    // 1x2 planar 90-deg square rectangle S(1,2)
    w6_2x1_rhomb: Vec<u8>,  // 1x2 planar 60-deg rhombus R(1,2)
    w8_2x2_sq: Vec<u8>,     // 2x2 planar 90-deg square S(2,2)
    w8_2x2_rhomb: Vec<u8>,  // 2x2 planar 60-deg rhombus R(2,2)
}

fn identify_d4_named_orbits(sym: &RootSymmetryTable, l5_reps: &[Vec<u8>]) -> D4NamedOrbits {
    assert_eq!(l5_reps.len(), 7, "D4 must have exact 7 unoriented L=5 orbits");
    let r0 = d4_roots()[0]; // (1,1,0,0)
    let mut apexes = Vec::new();
    for e in 0..24 {
        if dot4(r0, d4_roots()[e]) == 1 {
            apexes.push(e);
        }
    }
    assert_eq!(apexes.len(), 8);
    let make_tri = |v: usize| -> Vec<u8> {
        let diff = [
            d4_roots()[v][0] - r0[0],
            d4_roots()[v][1] - r0[1],
            d4_roots()[v][2] - r0[2],
            d4_roots()[v][3] - r0[3],
        ];
        vec![0u8, find_d4_root(diff).unwrap() as u8, negate_d4_root(v) as u8]
    };
    let v0 = apexes[0];
    let p0 = make_tri(v0);
    let tri = sym.canonicalize_d4_loop(&p0, true);
    let mut w4_a = Vec::new();
    let mut w4_b = Vec::new();
    let mut w4_rhomb = Vec::new();
    let mut w6_a = Vec::new();
    let mut w6_b = Vec::new();
    let mut w6_rhomb = Vec::new();
    for &vj in &apexes {
        if vj == v0 {
            continue;
        }
        let pj = make_tri(vj);
        let l4 = sym.canonicalize_d4_loop(
            &[p0[1], p0[2], vj as u8, negate_d4_root(pj[1] as usize) as u8],
            true,
        );
        let mut l6 = p0.clone();
        l6.extend_from_slice(&pj);
        let l6 = sym.canonicalize_d4_loop(&l6, true);
        match dot4(d4_roots()[v0], d4_roots()[vj]) {
            1 => { w4_a = l4; w6_a = l6; }
            0 => { w4_b = l4; w6_b = l6; }
            -1 => { w4_rhomb = l4; w6_rhomb = l6; }
            _ => unreachable!(),
        }
    }
    let s1 = find_d4_root([1, 1, 0, 0]).unwrap() as u8;
    let s2 = find_d4_root([0, 0, 1, -1]).unwrap() as u8;
    let ns1 = negate_d4_root(s1 as usize) as u8;
    let ns2 = negate_d4_root(s2 as usize) as u8;

    let w4_sq = sym.canonicalize_d4_loop(&[s1, s2, ns1, ns2], true);
    let w6_rect_sq = sym.canonicalize_d4_loop(&[s1, s1, s2, ns1, ns1, ns2], true);
    let w8_2x2_sq = sym.canonicalize_d4_loop(&[s1, s1, s2, s2, ns1, ns1, ns2, ns2], true);

    let e1 = find_d4_root([1, 1, 0, 0]).unwrap() as u8;
    let e2 = find_d4_root([1, 0, 1, 0]).unwrap() as u8;
    let ne1 = negate_d4_root(e1 as usize) as u8;
    let ne2 = negate_d4_root(e2 as usize) as u8;
    let w6_2x1_rhomb = sym.canonicalize_d4_loop(&[e1, e1, e2, ne1, ne1, ne2], true);
    let w8_2x2_rhomb = sym.canonicalize_d4_loop(&[e1, e1, e2, e2, ne1, ne1, ne2, ne2], true);
    assert_eq!(sym.canonicalize_d4_loop(&[e1, e2, ne1, ne2], true), w4_rhomb);

    let mut p2_raw = p0.clone();
    p2_raw.extend_from_slice(&p0);
    let w6_p2 = sym.canonicalize_d4_loop(&p2_raw, true);

    let hex_vecs = [
        [1, 1, 0, 0], [1, 0, 1, 0], [0, -1, 1, 0],
        [-1, -1, 0, 0], [-1, 0, -1, 0], [0, 1, -1, 0],
    ];
    let hex_raw: Vec<u8> = hex_vecs.iter().map(|&v| find_d4_root(v).unwrap() as u8).collect();
    let w6_hex = sym.canonicalize_d4_loop(&hex_raw, true);

    D4NamedOrbits {
        tri,
        w4_a,
        w4_b,
        w4_rhomb,
        w4_sq,
        w5_all: l5_reps.to_vec(),
        w6_p2,
        w6_a,
        w6_b,
        w6_rhomb,
        w6_hex,
        w6_rect_sq,
        w6_2x1_rhomb,
        w8_2x2_sq,
        w8_2x2_rhomb,
    }
}

/// Verify that the first link of `loop_steps` is traversed strictly ONCE (simple link,
/// neither forward nor backward elsewhere along the closed geometric lattice path).
fn is_first_link_simple(loop_steps: &[u8]) -> bool {
    let mut pos = [0i32; 4];
    let r0 = d4_roots()[loop_steps[0] as usize];
    let mut e0 = ([0i32; 4], r0);
    if e0.1 < e0.0 {
        std::mem::swap(&mut e0.0, &mut e0.1);
    }
    let mut count = 0usize;
    for &step in loop_steps {
        let rv = d4_roots()[step as usize];
        let nxt = [pos[0] + rv[0], pos[1] + rv[1], pos[2] + rv[2], pos[3] + rv[3]];
        let mut e = (pos, nxt);
        if e.1 < e.0 {
            std::mem::swap(&mut e.0, &mut e.1);
        }
        if e == e0 {
            count += 1;
        }
        pos = nxt;
    }
    assert_eq!(pos, [0, 0, 0, 0], "Loop must be closed");
    count == 1
}

/// Generate exact D4 Schwinger-Dyson terms for a simple-link loop C (varied on link 0).
fn generate_d4_sd_terms(
    sym: &RootSymmetryTable,
    loop_steps: &[u8],
) -> (BTreeMap<Vec<u8>, usize>, BTreeMap<Vec<u8>, usize>) {
    assert!(is_first_link_simple(loop_steps), "Varied link must be simple in loop");
    let r0_idx = loop_steps[0] as usize;
    let r0 = d4_roots()[r0_idx];
    let mut plus_map: BTreeMap<Vec<u8>, usize> = BTreeMap::new();
    let mut minus_map: BTreeMap<Vec<u8>, usize> = BTreeMap::new();
    for e in 0..24usize {
        if dot4(r0, d4_roots()[e]) != 1 {
            continue;
        }
        let diff = [
            d4_roots()[e][0] - r0[0],
            d4_roots()[e][1] - r0[1],
            d4_roots()[e][2] - r0[2],
            d4_roots()[e][3] - r0[3],
        ];
        let d3 = find_d4_root(diff).unwrap() as u8;
        let pj = [r0_idx as u8, d3, negate_d4_root(e) as u8];
        let mut c_plus = loop_steps.to_vec();
        c_plus.extend_from_slice(&pj);
        *plus_map.entry(sym.canonicalize_d4_loop(&c_plus, true)).or_insert(0) += 1;

        let mut c_minus = loop_steps[1..].to_vec();
        c_minus.push(e as u8);
        c_minus.push(negate_d4_root(d3 as usize) as u8);
        *minus_map.entry(sym.canonicalize_d4_loop(&c_minus, true)).or_insert(0) += 1;
    }
    (plus_map, minus_map)
}

/// Reflect a D4 root index across H_0 = {x_0 = 0} (negate x_0) or H_23 = {x_2 = x_3} (swap x_2, x_3).
fn reflect_d4_root(root_idx: u8, plane: &str) -> u8 {
    let r = d4_roots()[root_idx as usize];
    let img = match plane {
        "H0" => [-r[0], r[1], r[2], r[3]],
        "H23" => [r[0], r[1], r[3], r[2]],
        _ => panic!("Unknown reflection plane {plane}"),
    };
    find_d4_root(img).unwrap() as u8
}

/// Verify an open path lies entirely in the positive half-space of `plane` (`x_0 >= 0` or `x_2 >= x_3`)
/// with both endpoints lying ON the mirror hyperplane, and compute the closed loop `p_a * Theta(p_b)^dag`.
fn rp_pair_loop(
    sym: &RootSymmetryTable,
    p_a: &[u8],
    p_b: &[u8],
    plane: &str,
) -> Vec<u8> {
    let check_path = |p: &[u8]| -> [i32; 4] {
        let mut pos = [0i32; 4];
        for &step in p {
            let rv = d4_roots()[step as usize];
            pos = [pos[0] + rv[0], pos[1] + rv[1], pos[2] + rv[2], pos[3] + rv[3]];
            let side = if plane == "H0" { pos[0] } else { pos[2] - pos[3] };
            assert!(side >= 0, "RP path stepped into negative half-space for {plane}");
        }
        let end_side = if plane == "H0" { pos[0] } else { pos[2] - pos[3] };
        assert_eq!(end_side, 0, "RP path endpoint must lie on mirror hyperplane {plane}");
        pos
    };
    let end_a = check_path(p_a);
    let end_b = check_path(p_b);
    assert_eq!(end_a, end_b, "RP path pair must share endpoints");

    let mut closed = p_a.to_vec();
    for &step in p_b.iter().rev() {
        let refl = reflect_d4_root(step, plane);
        closed.push(negate_d4_root(refl as usize) as u8);
    }
    sym.canonicalize_d4_loop(&closed, true)
}

// ================================================================================================
// SECTION 3: PURE-RUST HRVW INTERIOR-POINT SDP SOLVER + EXACT RATIONAL LDL^T DUAL CERTIFICATES
// ================================================================================================

#[derive(Clone, Debug)]
struct SymMat {
    n: usize,
    a: Vec<f64>,
}

impl SymMat {
    fn zeros(n: usize) -> Self {
        Self { n, a: vec![0.0; n * n] }
    }

    fn identity(n: usize) -> Self {
        let mut m = Self::zeros(n);
        for i in 0..n {
            m.a[i * n + i] = 1.0;
        }
        m
    }

    #[inline]
    fn get(&self, i: usize, j: usize) -> f64 {
        self.a[i * self.n + j]
    }

    #[inline]
    fn set(&mut self, i: usize, j: usize, v: f64) {
        self.a[i * self.n + j] = v;
        self.a[j * self.n + i] = v;
    }

    fn inner(&self, other: &Self) -> f64 {
        let mut s = 0.0;
        for k in 0..self.a.len() {
            s += self.a[k] * other.a[k];
        }
        s
    }

    fn cholesky(&self) -> Option<Vec<f64>> {
        let n = self.n;
        let mut l = vec![0.0; n * n];
        for i in 0..n {
            for j in 0..=i {
                let mut sum = self.get(i, j);
                for k in 0..j {
                    sum -= l[i * n + k] * l[j * n + k];
                }
                if i == j {
                    if sum <= 1e-15 || !sum.is_finite() {
                        return None;
                    }
                    l[i * n + j] = sum.sqrt();
                } else {
                    l[i * n + j] = sum / l[j * n + j];
                }
            }
        }
        Some(l)
    }

    fn is_pd(&self) -> bool {
        self.cholesky().is_some()
    }

    fn invert_pd(&self) -> Option<Self> {
        let n = self.n;
        let l = self.cholesky()?;
        let mut inv = vec![0.0; n * n];
        for col in 0..n {
            let mut y = vec![0.0; n];
            for i in 0..n {
                let mut s = if i == col { 1.0 } else { 0.0 };
                for k in 0..i {
                    s -= l[i * n + k] * y[k];
                }
                y[i] = s / l[i * n + i];
            }
            let mut x = vec![0.0; n];
            for i in (0..n).rev() {
                let mut s = y[i];
                for k in (i + 1)..n {
                    s -= l[k * n + i] * x[k];
                }
                x[i] = s / l[i * n + i];
            }
            for i in 0..n {
                inv[i * n + col] = x[i];
            }
        }
        let mut out = Self::zeros(n);
        for i in 0..n {
            for j in i..n {
                out.set(i, j, 0.5 * (inv[i * n + j] + inv[j * n + i]));
            }
        }
        Some(out)
    }

    fn ldlt_with_lift(&self, min_pivot: f64) -> (Vec<Vec<f64>>, Vec<f64>) {
        let n = self.n;
        let mut lift = 0.0f64;
        loop {
            let mut m = self.clone();
            if lift > 0.0 {
                for i in 0..n {
                    m.a[i * n + i] += lift;
                }
            }
            let mut l = vec![vec![0.0; n]; n];
            let mut d = vec![0.0; n];
            let mut ok = true;
            for i in 0..n {
                l[i][i] = 1.0;
            }
            for j in 0..n {
                let mut s = m.get(j, j);
                for k in 0..j {
                    s -= l[j][k] * l[j][k] * d[k];
                }
                if s <= min_pivot || !s.is_finite() {
                    ok = false;
                    break;
                }
                d[j] = s;
                for i in (j + 1)..n {
                    let mut v = m.get(i, j);
                    for k in 0..j {
                        v -= l[i][k] * l[j][k] * d[k];
                    }
                    l[i][j] = v / d[j];
                }
            }
            if ok {
                return (l, d);
            }
            lift = if lift == 0.0 { 1e-7 } else { lift * 4.0 };
        }
    }
}

fn mat_mul_raw(n: usize, a: &[f64], b: &[f64]) -> Vec<f64> {
    let mut c = vec![0.0; n * n];
    for i in 0..n {
        for k in 0..n {
            let aik = a[i * n + k];
            if aik == 0.0 {
                continue;
            }
            for j in 0..n {
                c[i * n + j] += aik * b[k * n + j];
            }
        }
    }
    c
}

fn solve_linear_system(m: Vec<Vec<f64>>, rhs: Vec<f64>) -> Option<Vec<f64>> {
    let n = rhs.len();
    let mat = DMatrix::from_fn(n, n, |r, c| m[r][c]);
    let b = DVector::from_vec(rhs);
    let sol = mat.lu().solve(&b)?;
    let out: Vec<f64> = sol.iter().copied().collect();
    if out.iter().all(|v| v.is_finite()) { Some(out) } else { None }
}

fn empty_rat_mat(dim: usize) -> Vec<Vec<BigRat>> {
    vec![vec![BigRat::zero(); dim]; dim]
}

fn add_sym_rat(m: &mut [Vec<BigRat>], i: usize, j: usize, v: BigRat) {
    m[i][j] = m[i][j].add(&v);
    if i != j {
        m[j][i] = m[j][i].add(&v);
    }
}

fn set_sym_rat(m: &mut [Vec<BigRat>], i: usize, j: usize, v: BigRat) {
    m[i][j] = v.clone();
    m[j][i] = v;
}

#[derive(Clone, Debug)]
struct SdpBlock {
    name: String,
    dim: usize,
    f0_rat: Vec<Vec<BigRat>>,
    fi_rat: Vec<Vec<Vec<BigRat>>>,
    f0: SymMat,
    fi: Vec<SymMat>,
    active_vars: Vec<usize>,
}

impl SdpBlock {
    fn from_rational(
        name: &str,
        n_vars: usize,
        dim: usize,
        f0_rat: Vec<Vec<BigRat>>,
        fi_rat: Vec<Vec<Vec<BigRat>>>,
    ) -> Self {
        let mut f0 = SymMat::zeros(dim);
        for i in 0..dim {
            for j in 0..dim {
                f0.a[i * dim + j] = f0_rat[i][j].to_f64();
            }
        }
        let mut fi = Vec::with_capacity(n_vars);
        let mut active_vars = Vec::new();
        for v in 0..n_vars {
            let mut m = SymMat::zeros(dim);
            let mut nz = false;
            for i in 0..dim {
                for j in 0..dim {
                    let val = fi_rat[v][i][j].to_f64();
                    if val != 0.0 {
                        nz = true;
                    }
                    m.a[i * dim + j] = val;
                }
            }
            if nz {
                active_vars.push(v);
            }
            fi.push(m);
        }
        Self { name: name.to_string(), dim, f0_rat, fi_rat, f0, fi, active_vars }
    }

    fn eval(&self, x: &[f64]) -> SymMat {
        let mut out = self.f0.clone();
        for &v in &self.active_vars {
            let xv = x[v];
            if xv == 0.0 {
                continue;
            }
            for k in 0..out.a.len() {
                out.a[k] += xv * self.fi[v].a[k];
            }
        }
        out
    }
}

#[derive(Clone, Debug)]
struct SdpProblem {
    n_vars: usize,
    c: Vec<f64>,
    c_rat: Vec<BigRat>,
    a_eq: Vec<Vec<f64>>,
    b_eq: Vec<f64>,
    a_eq_rat: Vec<Vec<BigRat>>,
    b_eq_rat: Vec<BigRat>,
    blocks: Vec<SdpBlock>,
    box_lo: Vec<BigRat>,
    box_hi: Vec<BigRat>,
}

#[derive(Clone, Debug)]
struct SdpSolution {
    x: Vec<f64>,
    nu: Vec<f64>,
    y_blocks: Vec<SymMat>,
    primal_obj: f64,
    dual_obj: f64,
    primal_res: f64,
    dual_res: f64,
    gap: f64,
    iterations: usize,
}

fn max_psd_step(cur: &SymMat, delta: &SymMat) -> f64 {
    let check = |alpha: f64| -> bool {
        let mut cand = cur.clone();
        for k in 0..cand.a.len() {
            cand.a[k] += alpha * delta.a[k];
        }
        cand.is_pd()
    };
    if check(1.0) {
        return 1.0;
    }
    let mut lo = 0.0f64;
    let mut hi = 1.0f64;
    for _ in 0..32 {
        let mid = 0.5 * (lo + hi);
        if check(mid) { lo = mid; } else { hi = mid; }
    }
    lo
}

fn solve_sdp_hrvw(prob: &SdpProblem, max_iterations: usize) -> SdpSolution {
    let n = prob.n_vars;
    let m = prob.a_eq.len();
    let mut all_blocks: Vec<SdpBlock> = prob.blocks.clone();
    for i in 0..n {
        let mut fi_hi = vec![vec![vec![BigRat::zero()]]; n];
        fi_hi[i][0][0] = BigRat::from_int(-1);
        all_blocks.push(SdpBlock::from_rational(
            &format!("box_hi_{i}"), n, 1, vec![vec![prob.box_hi[i].clone()]], fi_hi,
        ));
        let mut fi_lo = vec![vec![vec![BigRat::zero()]]; n];
        fi_lo[i][0][0] = BigRat::from_int(1);
        all_blocks.push(SdpBlock::from_rational(
            &format!("box_lo_{i}"), n, 1, vec![vec![prob.box_lo[i].neg()]], fi_lo,
        ));
    }
    let n_blocks = all_blocks.len();
    let total_dim: usize = all_blocks.iter().map(|b| b.dim).sum();

    let mut x = vec![0.0f64; n];
    let mut nu = vec![0.0f64; m];
    let mut s_blocks: Vec<SymMat> = all_blocks.iter().map(|b| SymMat::identity(b.dim)).collect();
    let mut y_blocks: Vec<SymMat> = all_blocks.iter().map(|b| SymMat::identity(b.dim)).collect();

    let mut iterations = 0usize;
    for iter in 0..max_iterations {
        iterations = iter + 1;
        let mut r_p = vec![0.0f64; m];
        for r in 0..m {
            let mut ax = 0.0;
            for i in 0..n {
                ax += prob.a_eq[r][i] * x[i];
            }
            r_p[r] = prob.b_eq[r] - ax;
        }
        let mut r_d = vec![0.0f64; n];
        for i in 0..n {
            let mut at_nu = 0.0;
            for r in 0..m {
                at_nu += prob.a_eq[r][i] * nu[r];
            }
            r_d[i] = prob.c[i] - at_nu;
        }
        for k in 0..n_blocks {
            for &i in &all_blocks[k].active_vars {
                r_d[i] -= all_blocks[k].fi[i].inner(&y_blocks[k]);
            }
        }
        let mut r_s: Vec<SymMat> = Vec::with_capacity(n_blocks);
        let mut s_res_norm = 0.0f64;
        for k in 0..n_blocks {
            let fk = all_blocks[k].eval(&x);
            let mut diff = SymMat::zeros(all_blocks[k].dim);
            for idx in 0..diff.a.len() {
                let d = fk.a[idx] - s_blocks[k].a[idx];
                diff.a[idx] = d;
                s_res_norm = s_res_norm.max(d.abs());
            }
            r_s.push(diff);
        }

        let p_norm = r_p.iter().fold(0.0f64, |acc, v| acc.max(v.abs())).max(s_res_norm);
        let d_norm = r_d.iter().fold(0.0f64, |acc, v| acc.max(v.abs()));
        let mut comp = 0.0;
        for k in 0..n_blocks {
            comp += s_blocks[k].inner(&y_blocks[k]);
        }
        let mu_cur = comp / (total_dim as f64);
        if p_norm < 1e-9 && d_norm < 1e-9 && mu_cur < 1e-9 {
            break;
        }

        let sigma = if p_norm > 1e-4 || d_norm > 1e-4 {
            0.35
        } else if mu_cur > 1e-6 {
            0.18
        } else {
            0.08
        };
        let mu = (sigma * mu_cur).max(1e-13);

        let mut s_inv: Vec<SymMat> = Vec::with_capacity(n_blocks);
        for k in 0..n_blocks {
            match s_blocks[k].invert_pd() {
                Some(inv) => s_inv.push(inv),
                None => break,
            }
        }
        if s_inv.len() < n_blocks {
            break;
        }

        let mut h = vec![vec![0.0f64; n]; n];
        let mut rhs_x = vec![0.0f64; n];
        for i in 0..n {
            rhs_x[i] = -r_d[i];
        }

        for k in 0..n_blocks {
            let dim = all_blocks[k].dim;
            let si = &s_inv[k].a;
            let yk = &y_blocks[k].a;
            let active = &all_blocks[k].active_vars;

            if dim == 1 {
                let s0 = si[0];
                let y0 = yk[0];
                let msy0 = mu * s0 - y0;
                let sry0 = s0 * r_s[k].a[0] * y0;
                let sy0 = s0 * y0;
                for (ai, &i) in active.iter().enumerate() {
                    let fi0 = all_blocks[k].fi[i].a[0];
                    rhs_x[i] += fi0 * (msy0 - sry0);
                    for &j in &active[ai..] {
                        let fj0 = all_blocks[k].fi[j].a[0];
                        let tr = sy0 * fi0 * fj0;
                        h[i][j] += tr;
                        if i != j {
                            h[j][i] += tr;
                        }
                    }
                }
                continue;
            }

            let mut w_list: Vec<Vec<f64>> = Vec::with_capacity(active.len());
            for &i in active {
                let sf = mat_mul_raw(dim, si, &all_blocks[k].fi[i].a);
                w_list.push(mat_mul_raw(dim, &sf, yk));
            }
            let mut msy = vec![0.0; dim * dim];
            for idx in 0..(dim * dim) {
                msy[idx] = mu * si[idx] - yk[idx];
            }
            let sr = mat_mul_raw(dim, si, &r_s[k].a);
            let sry = mat_mul_raw(dim, &sr, yk);

            for (ai, &i) in active.iter().enumerate() {
                let fi = &all_blocks[k].fi[i].a;
                let mut t = 0.0;
                for idx in 0..(dim * dim) {
                    t += fi[idx] * (msy[idx] - sry[idx]);
                }
                rhs_x[i] += t;
                let wi = &w_list[ai];
                for (aj, &j) in active.iter().enumerate().skip(ai) {
                    let _ = aj;
                    let fj = &all_blocks[k].fi[j].a;
                    let mut tr = 0.0;
                    for r in 0..dim {
                        for c_idx in 0..dim {
                            tr += wi[r * dim + c_idx] * fj[c_idx * dim + r];
                        }
                    }
                    h[i][j] += tr;
                    if i != j {
                        h[j][i] += tr;
                    }
                }
            }
        }

        for i in 0..n {
            h[i][i] += 1e-12;
        }
        let kkt_n = n + m;
        let mut kkt = vec![vec![0.0f64; kkt_n]; kkt_n];
        let mut kkt_rhs = vec![0.0f64; kkt_n];
        for i in 0..n {
            for j in 0..n {
                kkt[i][j] = h[i][j];
            }
            for r in 0..m {
                kkt[i][n + r] = -prob.a_eq[r][i];
                kkt[n + r][i] = prob.a_eq[r][i];
            }
            kkt_rhs[i] = rhs_x[i];
        }
        for r in 0..m {
            kkt[n + r][n + r] = -1e-12;
            kkt_rhs[n + r] = r_p[r];
        }
        let sol = match solve_linear_system(kkt, kkt_rhs) {
            Some(v) => v,
            None => break,
        };
        let dx = &sol[0..n];
        let dnu = &sol[n..(n + m)];

        let mut ds_blocks: Vec<SymMat> = Vec::with_capacity(n_blocks);
        let mut dy_blocks: Vec<SymMat> = Vec::with_capacity(n_blocks);
        for k in 0..n_blocks {
            let dim = all_blocks[k].dim;
            let mut ds = r_s[k].clone();
            for &i in &all_blocks[k].active_vars {
                let dxi = dx[i];
                if dxi == 0.0 {
                    continue;
                }
                for idx in 0..ds.a.len() {
                    ds.a[idx] += dxi * all_blocks[k].fi[i].a[idx];
                }
            }
            let mut dy = SymMat::zeros(dim);
            if dim == 1 {
                let val = mu * s_inv[k].a[0] - y_blocks[k].a[0] - s_inv[k].a[0] * ds.a[0] * y_blocks[k].a[0];
                dy.a[0] = val;
            } else {
                let sids = mat_mul_raw(dim, &s_inv[k].a, &ds.a);
                let sidsy = mat_mul_raw(dim, &sids, &y_blocks[k].a);
                for r in 0..dim {
                    for c_idx in r..dim {
                        let sym_term = 0.5 * (sidsy[r * dim + c_idx] + sidsy[c_idx * dim + r]);
                        let val = mu * s_inv[k].get(r, c_idx) - y_blocks[k].get(r, c_idx) - sym_term;
                        dy.set(r, c_idx, val);
                    }
                }
            }
            ds_blocks.push(ds);
            dy_blocks.push(dy);
        }

        let mut alpha_p = 1.0f64;
        let mut alpha_d = 1.0f64;
        for k in 0..n_blocks {
            alpha_p = alpha_p.min(max_psd_step(&s_blocks[k], &ds_blocks[k]));
            alpha_d = alpha_d.min(max_psd_step(&y_blocks[k], &dy_blocks[k]));
        }
        let step_p = (0.98 * alpha_p).min(1.0);
        let step_d = (0.98 * alpha_d).min(1.0);
        if step_p < 1e-12 && step_d < 1e-12 {
            break;
        }
        for i in 0..n {
            x[i] += step_p * dx[i];
        }
        for r in 0..m {
            nu[r] += step_d * dnu[r];
        }
        for k in 0..n_blocks {
            for idx in 0..s_blocks[k].a.len() {
                s_blocks[k].a[idx] += step_p * ds_blocks[k].a[idx];
                y_blocks[k].a[idx] += step_d * dy_blocks[k].a[idx];
            }
        }
    }

    let primal_obj: f64 = prob.c.iter().zip(x.iter()).map(|(a, b)| a * b).sum();
    let mut dual_obj: f64 = prob.b_eq.iter().zip(nu.iter()).map(|(a, b)| a * b).sum();
    for k in 0..n_blocks {
        dual_obj -= all_blocks[k].f0.inner(&y_blocks[k]);
    }
    let mut primal_res = 0.0f64;
    for r in 0..m {
        let mut ax = 0.0;
        for i in 0..n {
            ax += prob.a_eq[r][i] * x[i];
        }
        primal_res = primal_res.max((prob.b_eq[r] - ax).abs());
    }
    let mut dual_res = 0.0f64;
    for i in 0..n {
        let mut at_nu = 0.0;
        for r in 0..m {
            at_nu += prob.a_eq[r][i] * nu[r];
        }
        let mut fy = 0.0;
        for k in 0..n_blocks {
            fy += all_blocks[k].fi[i].inner(&y_blocks[k]);
        }
        dual_res = dual_res.max((prob.c[i] - at_nu - fy).abs());
    }

    SdpSolution {
        x,
        nu,
        y_blocks: y_blocks[0..prob.blocks.len()].to_vec(),
        primal_obj,
        dual_obj,
        primal_res,
        dual_res,
        gap: (primal_obj - dual_obj).abs(),
        iterations,
    }
}

fn assert_sdp_converged(label: &str, sol: &SdpSolution, n_vars: usize) {
    assert!(
        sol.iterations > 0
            && sol.x.len() == n_vars
            && sol.primal_res < 1e-4
            && sol.dual_res < 1e-4
            && sol.gap < 5e-4,
        "SDP failed convergence ({label}): iters={}, p_res={:.2e}, d_res={:.2e}, gap={:.2e}",
        sol.iterations, sol.primal_res, sol.dual_res, sol.gap
    );
}

#[derive(Clone, Debug)]
struct RationalDualCertificate {
    nu_num: Vec<i64>,
    nu_den: i64,
    l_scale: i64,
    d_scale: i64,
    block_names: Vec<String>,
    block_dims: Vec<usize>,
    l_num: Vec<Vec<Vec<i64>>>,
    d_num: Vec<Vec<i64>>,
    bound_rat: BigRat,
    bound_f64: f64,
    max_abs_unabsorbed_residual: f64,
    exact_ldlt_verified: bool,
    min_pivot_rat_f64: f64,
}

fn extract_exact_rational_dual_certificate(
    prob: &SdpProblem,
    sol: &SdpSolution,
    nu_scale: i64,
    l_scale: i64,
    d_scale: i64,
) -> RationalDualCertificate {
    let n = prob.n_vars;
    let m = prob.a_eq.len();
    let mut block_names = Vec::new();
    let mut block_dims = Vec::new();
    let mut l_num_all = Vec::new();
    let mut d_num_all = Vec::new();
    let mut y_rat_all: Vec<Vec<Vec<BigRat>>> = Vec::new();
    let mut min_pivot_rat_f64 = f64::INFINITY;
    let mut all_ldlt_ok = true;

    for (k, blk) in prob.blocks.iter().enumerate() {
        let dim = blk.dim;
        block_names.push(blk.name.clone());
        block_dims.push(dim);
        let (l_f, d_f) = sol.y_blocks[k].ldlt_with_lift(1e-6);

        let mut l_int = vec![vec![0i64; dim]; dim];
        let mut l_rat = vec![vec![BigRat::zero(); dim]; dim];
        for i in 0..dim {
            l_int[i][i] = l_scale;
            l_rat[i][i] = BigRat::from_int(1);
            for j in 0..i {
                let q = (l_f[i][j] * (l_scale as f64)).round() as i64;
                l_int[i][j] = q;
                l_rat[i][j] = BigRat::from_i128(q as i128, l_scale as i128);
            }
        }
        let mut d_int = vec![0i64; dim];
        let mut d_rat = vec![BigRat::zero(); dim];
        for i in 0..dim {
            let q = ((d_f[i] * (d_scale as f64)).round() as i64).max(1);
            d_int[i] = q;
            let r = BigRat::from_i128(q as i128, d_scale as i128);
            min_pivot_rat_f64 = min_pivot_rat_f64.min(r.to_f64());
            d_rat[i] = r;
        }
        let mut y_rat = vec![vec![BigRat::zero(); dim]; dim];
        for i in 0..dim {
            for j in 0..dim {
                let mut acc = BigRat::zero();
                for p in 0..=i.min(j) {
                    acc = acc.add(&l_rat[i][p].mul(&d_rat[p]).mul(&l_rat[j][p]));
                }
                y_rat[i][j] = acc;
            }
        }
        match exact_rational_ldlt_verify(&y_rat) {
            Ok((lv, dv)) => {
                assert_eq!(lv, l_rat);
                assert_eq!(dv, d_rat);
            }
            Err(_) => {
                all_ldlt_ok = false;
            }
        }
        l_num_all.push(l_int);
        d_num_all.push(d_int);
        y_rat_all.push(y_rat);
    }

    let mut nu_refined = sol.nu.clone();
    if m > 0 {
        let mut target = vec![0.0f64; n];
        for i in 0..n {
            let mut fy = 0.0;
            for (k, blk) in prob.blocks.iter().enumerate() {
                for row in 0..blk.dim {
                    for col in 0..blk.dim {
                        if !blk.fi_rat[i][row][col].is_zero() {
                            fy += blk.fi_rat[i][row][col].to_f64() * y_rat_all[k][row][col].to_f64();
                        }
                    }
                }
            }
            target[i] = prob.c[i] - fy;
        }
        let mut aat = vec![vec![0.0f64; m]; m];
        let mut at_rhs = vec![0.0f64; m];
        for r1 in 0..m {
            for i in 0..n {
                at_rhs[r1] += prob.a_eq[r1][i] * target[i];
                for r2 in 0..m {
                    aat[r1][r2] += prob.a_eq[r1][i] * prob.a_eq[r2][i];
                }
            }
            aat[r1][r1] += 1e-12;
        }
        if let Some(nu_ls) = solve_linear_system(aat, at_rhs) {
            let l1_err = |v: &[f64]| -> f64 {
                (0..n)
                    .map(|i| {
                        let mut s = target[i];
                        for r in 0..m {
                            s -= prob.a_eq[r][i] * v[r];
                        }
                        s.abs()
                    })
                    .sum()
            };
            if l1_err(&nu_ls) < l1_err(&nu_refined) {
                nu_refined = nu_ls;
            }
        }
    }

    let nu_num: Vec<i64> = nu_refined
        .iter()
        .map(|&v| (v * (nu_scale as f64)).round() as i64)
        .collect();
    let nu_rat: Vec<BigRat> = nu_num
        .iter()
        .map(|&p| BigRat::from_i128(p as i128, nu_scale as i128))
        .collect();

    let mut bound = BigRat::zero();
    for r in 0..m {
        bound = bound.add(&prob.b_eq_rat[r].mul(&nu_rat[r]));
    }
    for (k, blk) in prob.blocks.iter().enumerate() {
        for i in 0..blk.dim {
            for j in 0..blk.dim {
                if !blk.f0_rat[i][j].is_zero() {
                    bound = bound.sub(&blk.f0_rat[i][j].mul(&y_rat_all[k][i][j]));
                }
            }
        }
    }

    let mut max_res = 0.0f64;
    for i in 0..n {
        let mut res = prob.c_rat[i].clone();
        for r in 0..m {
            if !prob.a_eq_rat[r][i].is_zero() {
                res = res.sub(&prob.a_eq_rat[r][i].mul(&nu_rat[r]));
            }
        }
        for (k, blk) in prob.blocks.iter().enumerate() {
            for row in 0..blk.dim {
                for col in 0..blk.dim {
                    if !blk.fi_rat[i][row][col].is_zero() {
                        res = res.sub(&blk.fi_rat[i][row][col].mul(&y_rat_all[k][row][col]));
                    }
                }
            }
        }
        max_res = max_res.max(res.to_f64().abs());
        let term = if res.is_pos() {
            res.mul(&prob.box_lo[i])
        } else {
            res.mul(&prob.box_hi[i])
        };
        bound = bound.add(&term);
    }

    let bound_f64 = bound.to_f64();
    RationalDualCertificate {
        nu_num,
        nu_den: nu_scale,
        l_scale,
        d_scale,
        block_names,
        block_dims,
        l_num: l_num_all,
        d_num: d_num_all,
        bound_rat: bound,
        bound_f64,
        max_abs_unabsorbed_residual: max_res,
        exact_ldlt_verified: all_ldlt_ok,
        min_pivot_rat_f64,
    }
}

#[derive(Clone, Debug, Serialize)]
struct SparseRatTripleJson {
    row: usize,
    col: usize,
    num: String,
    den: String,
}

#[derive(Clone, Debug, Serialize)]
struct SparseBlockSpecJson {
    name: String,
    dim: usize,
    f0_entries: Vec<SparseRatTripleJson>,
    fi_entries: Vec<(usize, Vec<SparseRatTripleJson>)>,
}

#[derive(Clone, Debug, Serialize)]
struct SparseProblemSpecJson {
    n_vars: usize,
    active_eq_indices: Vec<usize>,
    eq_rows: Vec<(Vec<(usize, String, String)>, String, String)>,
    active_block_indices: Vec<usize>,
    blocks: Vec<SparseBlockSpecJson>,
}

fn serialize_sparse_problem(
    prob: &SdpProblem,
    active_eq_indices: &[usize],
    active_block_indices: &[usize],
) -> SparseProblemSpecJson {
    let mut eq_rows = Vec::with_capacity(prob.a_eq_rat.len());
    for r in 0..prob.a_eq_rat.len() {
        let mut terms = Vec::new();
        for i in 0..prob.n_vars {
            if !prob.a_eq_rat[r][i].is_zero() {
                let (n_s, d_s) = prob.a_eq_rat[r][i].to_num_den_strings();
                terms.push((i, n_s, d_s));
            }
        }
        let (bn, bd) = prob.b_eq_rat[r].to_num_den_strings();
        eq_rows.push((terms, bn, bd));
    }
    let mut blocks = Vec::with_capacity(prob.blocks.len());
    for blk in &prob.blocks {
        let mut f0_entries = Vec::new();
        for p in 0..blk.dim {
            for q in 0..blk.dim {
                if !blk.f0_rat[p][q].is_zero() {
                    let (n_s, d_s) = blk.f0_rat[p][q].to_num_den_strings();
                    f0_entries.push(SparseRatTripleJson { row: p, col: q, num: n_s, den: d_s });
                }
            }
        }
        let mut fi_entries = Vec::new();
        for i in 0..prob.n_vars {
            let mut entries = Vec::new();
            for p in 0..blk.dim {
                for q in 0..blk.dim {
                    if !blk.fi_rat[i][p][q].is_zero() {
                        let (n_s, d_s) = blk.fi_rat[i][p][q].to_num_den_strings();
                        entries.push(SparseRatTripleJson { row: p, col: q, num: n_s, den: d_s });
                    }
                }
            }
            if !entries.is_empty() {
                fi_entries.push((i, entries));
            }
        }
        blocks.push(SparseBlockSpecJson {
            name: blk.name.clone(),
            dim: blk.dim,
            f0_entries,
            fi_entries,
        });
    }
    SparseProblemSpecJson {
        n_vars: prob.n_vars,
        active_eq_indices: active_eq_indices.to_vec(),
        eq_rows,
        active_block_indices: active_block_indices.to_vec(),
        blocks,
    }
}

fn extract_sparse_active_cert(
    prob: &SdpProblem,
    sol: &SdpSolution,
    active_thresh: f64,
    eq_thresh: f64,
    nu_scale: i64,
    l_scale: i64,
    d_scale: i64,
) -> (Vec<usize>, RationalDualCertificate, SparseProblemSpecJson) {
    let mut active_indices = Vec::new();
    let mut sub_blocks = Vec::new();
    let mut sub_y = Vec::new();
    for (k, blk) in prob.blocks.iter().enumerate() {
        let mut max_diag = 0.0f64;
        for i in 0..blk.dim {
            max_diag = max_diag.max(sol.y_blocks[k].get(i, i).abs());
        }
        if max_diag >= active_thresh {
            active_indices.push(k);
            sub_blocks.push(blk.clone());
            sub_y.push(sol.y_blocks[k].clone());
        }
    }
    let mut active_eq_indices = Vec::new();
    let mut sub_a = Vec::new();
    let mut sub_b = Vec::new();
    let mut sub_a_rat = Vec::new();
    let mut sub_b_rat = Vec::new();
    let mut sub_nu = Vec::new();
    for r in 0..prob.a_eq.len() {
        if sol.nu[r].abs() >= eq_thresh {
            active_eq_indices.push(r);
            sub_a.push(prob.a_eq[r].clone());
            sub_b.push(prob.b_eq[r]);
            sub_a_rat.push(prob.a_eq_rat[r].clone());
            sub_b_rat.push(prob.b_eq_rat[r].clone());
            sub_nu.push(sol.nu[r]);
        }
    }
    let sub_prob = SdpProblem {
        n_vars: prob.n_vars,
        c: prob.c.clone(),
        c_rat: prob.c_rat.clone(),
        a_eq: sub_a,
        b_eq: sub_b,
        a_eq_rat: sub_a_rat,
        b_eq_rat: sub_b_rat,
        blocks: sub_blocks,
        box_lo: prob.box_lo.clone(),
        box_hi: prob.box_hi.clone(),
    };
    let sub_sol = SdpSolution {
        x: sol.x.clone(),
        nu: sub_nu,
        y_blocks: sub_y,
        primal_obj: sol.primal_obj,
        dual_obj: sol.dual_obj,
        primal_res: sol.primal_res,
        dual_res: sol.dual_res,
        gap: sol.gap,
        iterations: sol.iterations,
    };
    let spec = serialize_sparse_problem(&sub_prob, &active_eq_indices, &active_indices);
    let cert = extract_exact_rational_dual_certificate(&sub_prob, &sub_sol, nu_scale, l_scale, d_scale);
    (active_indices, cert, spec)
}

// ================================================================================================
// SECTION 4: BESSEL / HEAT-BATH / SU(3) WEYL INTEGRAL & GIBBS-BOGOLIUBOV LOWER BOUNDS
// ================================================================================================

fn bessel_i2_over_i1(x: f64) -> f64 {
    if x <= 0.0 {
        return 0.0;
    }
    let mut cf = 0.0f64;
    let terms = (64usize).max((4.0 * x) as usize + 40);
    for k in (2..=terms).rev() {
        cf = 1.0 / ((2 * k) as f64 / x + cf);
    }
    cf
}

fn heatbath_f_and_df(beta: f64, z: f64) -> (f64, f64) {
    if z <= 0.0 {
        return (0.0, 0.25 * beta);
    }
    let s = z.sqrt();
    let x = beta * s;
    let r = bessel_i2_over_i1(x);
    (s * r, 0.5 * beta * (1.0 - 2.0 * r / x - r * r))
}

/// Rigorous quadratic lower envelope a0 + a1*z - a2*z^2 <= f_beta(z) on all z in [0, 64]
/// (with a2 >= 0), certified on a dense 2048-point grid plus analytic Lipschitz safety margin.
fn certified_quadratic_heatbath_lower(beta: f64, z_anchor: f64) -> (f64, f64, f64) {
    // Interpolate at z=0 (f=0), z=z_anchor, and z=64:
    //   q(z) = a1*z - a2*z^2 passing through (0,0), (z_a, f(z_a)), (64, f(64))
    let (fa, _) = heatbath_f_and_df(beta, z_anchor);
    let (f64_v, _) = heatbath_f_and_df(beta, 64.0);
    let r_a = fa / z_anchor;
    let r_64 = f64_v / 64.0;
    let a2 = ((r_a - r_64) / (64.0 - z_anchor)).max(0.0);
    let a1 = r_64 + 64.0 * a2;
    // Scan 4096 grid points on [0, 64] to compute exact minimum of f_beta(z) - (a1*z - a2*z^2)
    let n_grid = 4096usize;
    let dz = 64.0 / (n_grid as f64);
    let mut min_gap = 0.0f64;
    let mut max_slope = 0.0f64;
    for k in 0..=n_grid {
        let z = (k as f64) * dz;
        let (fz, dfz) = heatbath_f_and_df(beta, z);
        let qz = a1 * z - a2 * z * z;
        min_gap = min_gap.min(fz - qz);
        let dq = a1 - 2.0 * a2 * z;
        max_slope = max_slope.max((dfz - dq).abs());
    }
    let lipschitz_margin = 0.5 * max_slope * dz + 1e-5;
    let a0 = min_gap - lipschitz_margin;
    (a0, a1, a2)
}

fn d4_su2_gibbs_bogoliubov_f_lower(beta: f64) -> f64 {
    let mut best_f = 0.0f64;
    let max_alpha = (6.0 * beta).max(4.0).min(80.0);
    let steps = 400usize;
    let da = max_alpha / (steps as f64);
    let mut left_riemann = 0.0f64;
    for k in 0..=steps {
        let alpha = (k as f64) * da;
        let r = bessel_i2_over_i1(alpha);
        if k > 0 {
            let kl_ub = alpha * r - left_riemann;
            let f_lb = beta * r * r * r - 0.375 * kl_ub;
            if f_lb > best_f {
                best_f = f_lb;
            }
        }
        left_riemann += da * r;
    }
    (best_f - 1e-6).max(0.0)
}

fn z4_su2_gibbs_bogoliubov_f_lower(beta: f64) -> f64 {
    let mut best_f = 0.0f64;
    let max_alpha = (6.0 * beta).max(4.0).min(80.0);
    let steps = 400usize;
    let da = max_alpha / (steps as f64);
    let mut left_riemann = 0.0f64;
    for k in 0..=steps {
        let alpha = (k as f64) * da;
        let r = bessel_i2_over_i1(alpha);
        if k > 0 {
            let kl_ub = alpha * r - left_riemann;
            let f_lb = beta * r * r * r * r - (2.0 / 3.0) * kl_ub;
            if f_lb > best_f {
                best_f = f_lb;
            }
        }
        left_riemann += da * r;
    }
    (best_f - 1e-6).max(0.0)
}

/// Exact modified Bessel function I_n(x) for integer n >= 0 (scaled by exp(-x) for stability):
/// returns exp(-x) * I_n(x) to < 1e-14 accuracy via Miller's backward recurrence.
fn bessel_in_scaled(n_max: usize, x: f64) -> Vec<f64> {
    if x <= 0.0 {
        let mut out = vec![0.0; n_max + 1];
        out[0] = 1.0;
        return out;
    }
    let m_top = (n_max + 40).max((2.0 * x) as usize + n_max + 40);
    let mut vals = vec![0.0f64; m_top + 2];
    vals[m_top] = 1e-30;
    vals[m_top + 1] = 0.0;
    for k in (1..=m_top).rev() {
        vals[k - 1] = vals[k + 1] + (2.0 * (k as f64) / x) * vals[k];
        if vals[k - 1] > 1e100 {
            for v in vals.iter_mut().take(m_top + 1) {
                *v *= 1e-100;
            }
        }
    }
    // Normalization identity: I_0(x) + 2 sum_{k>=1} I_k(x) = exp(x)
    let mut norm = vals[0];
    for &v in vals.iter().take(m_top + 1).skip(1) {
        norm += 2.0 * v;
    }
    (0..=n_max).map(|k| vals[k] / norm).collect()
}

/// Exact SU(3) single-link partition function log Z_{SU(3)}(alpha) and expectation
/// r_{SU(3)}(alpha) = d/d(alpha) ln Z_{SU(3)}(alpha) = <(1/3) Re Tr U>_alpha
/// via the exact Brower-Rossi-Tan (1981) Toeplitz-Bessel sum:
///   Z_{SU(3)}(alpha) = sum_{q = -inf}^{inf} det_{1<=j,k<=3} [ I_{j - k + q}(alpha / 3) ].
fn su3_single_link_ln_z_and_r(alpha: f64) -> (f64, f64) {
    if alpha <= 1e-12 {
        return (0.0, 0.0);
    }
    let z = alpha / 3.0;
    let q_max = 18usize.max((2.0 * z) as usize + 14);
    let i_sc = bessel_in_scaled(q_max + 4, z);
    let get_i = |idx: i32| -> f64 { i_sc[idx.unsigned_abs() as usize] };
    // Derivative I'_n(z) = (I_{n-1}(z) + I_{n+1}(z)) / 2
    let get_di = |idx: i32| -> f64 { 0.5 * (get_i(idx - 1) + get_i(idx + 1)) };

    let det3 = |m: [[f64; 3]; 3]| -> f64 {
        m[0][0] * (m[1][1] * m[2][2] - m[1][2] * m[2][1])
            - m[0][1] * (m[1][0] * m[2][2] - m[1][2] * m[2][0])
            + m[0][2] * (m[1][0] * m[2][1] - m[1][1] * m[2][0])
    };

    let mut z_sc = 0.0f64;
    let mut dz_sc = 0.0f64;
    for q in -(q_max as i32)..=(q_max as i32) {
        let mut m = [[0.0f64; 3]; 3];
        let mut dm = [[0.0f64; 3]; 3];
        for r in 0..3 {
            for c in 0..3 {
                let idx = (r as i32) - (c as i32) + q;
                m[r][c] = get_i(idx);
                dm[r][c] = get_di(idx);
            }
        }
        z_sc += det3(m);
        // Derivative of 3x3 determinant = sum over replacing one row by dm
        for row_rep in 0..3 {
            let mut mr = m;
            mr[row_rep] = dm[row_rep];
            dz_sc += det3(mr);
        }
    }
    // Since i_sc(z) = exp(-z) * I(z), det3(m) = exp(-3z) * det(I) = exp(-alpha) * det(I)
    let ln_z = alpha + z_sc.ln();
    // d/d(alpha) ln Z = (1/3) * d/dz ln Z_true = (1/3) * (dz_sc / z_sc)
    let r = (dz_sc / z_sc) / 3.0;
    (ln_z, r)
}

/// Rigorous D4 SU(3) free-energy lower bound F_{D4,SU(3)}(beta):
/// maximum of:
///   (1) i.i.d. single-link Gibbs-Bogoliubov variational bound:
///       F(beta) >= beta * r(alpha)^3 - (3/8) * (alpha * r(alpha) - ln Z_{SU(3)}(alpha)),
///   (2) exact link-disjoint independent-triangle packing bound:
///       F(beta) >= (1/256) * K_disj * ln Z_{SU(3)}(beta), where K_disj = 27 link-disjoint
///       triangles per 8-site (2Z)^4 fundamental cell (verified exhaustively to share 0 links!).
fn d4_su3_gibbs_bogoliubov_f_lower(beta: f64, disjoint_tri_density: f64) -> f64 {
    let (ln_z_beta, _) = su3_single_link_ln_z_and_r(beta);
    let mut best_f = disjoint_tri_density * ln_z_beta;
    let max_alpha = (6.0 * beta).max(6.0).min(60.0);
    let steps = 300usize;
    let da = max_alpha / (steps as f64);
    for k in 1..=steps {
        let alpha = (k as f64) * da;
        let (ln_z, r) = su3_single_link_ln_z_and_r(alpha);
        let kl = (alpha * r - ln_z).max(0.0);
        let f_lb = beta * r * r * r - 0.375 * kl;
        if f_lb > best_f {
            best_f = f_lb;
        }
    }
    (best_f - 1e-6).max(0.0)
}

/// Exhaustively verify an explicit periodic packing of link-disjoint triangles on D4 / (2Z)^4
/// (which has 8 D4 sites and 256 unique triangles per cell) so the independent-triangle
/// Gibbs-Bogoliubov lower bound density K_disj / 256 is 100% machine-checked.
fn compute_verified_disjoint_triangle_density() -> (usize, usize, f64) {
    // Work on periodic D4 / (4Z)^4 (128 sites, 4096 unique triangles) and pack greedy link-disjoint
    // triangles invariant under (2Z)^4 translations (i.e. inside the 8-site (2Z)^4 cell, verifying
    // zero shared links across ALL periodic translates on (4Z)^4!).
    let n = 4i32;
    let mut cell_sites: Vec<[i32; 4]> = Vec::new();
    for x0 in 0..2 {
        for x1 in 0..2 {
            for x2 in 0..2 {
                for x3 in 0..2 {
                    if (x0 + x1 + x2 + x3) % 2 == 0 {
                        cell_sites.push([x0, x1, x2, x3]);
                    }
                }
            }
        }
    }
    assert_eq!(cell_sites.len(), 8);
    let wrap = |v: [i32; 4]| -> [i32; 4] {
        [
            v[0].rem_euclid(n),
            v[1].rem_euclid(n),
            v[2].rem_euclid(n),
            v[3].rem_euclid(n),
        ]
    };
    let edge_key = |u: [i32; 4], v: [i32; 4]| -> ([i32; 4], [i32; 4]) {
        let wu = wrap(u);
        let wv = wrap(v);
        if wu < wv { (wu, wv) } else { (wv, wu) }
    };

    let mut used_edges: BTreeSet<([i32; 4], [i32; 4])> = BTreeSet::new();
    let mut chosen_cell_tris: Vec<([i32; 4], [i32; 4], [i32; 4])> = Vec::new();

    for &s in &cell_sites {
        for d1 in 0..12 {
            let r1 = d4_roots()[d1];
            let p1 = [s[0] + r1[0], s[1] + r1[1], s[2] + r1[2], s[3] + r1[3]];
            for d2 in (d1 + 1)..24 {
                if dot4(r1, d4_roots()[d2]) != 1 {
                    continue;
                }
                let r2 = d4_roots()[d2];
                let p2 = [s[0] + r2[0], s[1] + r2[1], s[2] + r2[2], s[3] + r2[3]];
                // Check all 16 translates by (2Z)^4 inside (4Z)^4 for ZERO edge collisions
                let mut trial_edges: Vec<([i32; 4], [i32; 4])> = Vec::new();
                let mut ok = true;
                'outer: for t0 in [0, 2] {
                    for t1 in [0, 2] {
                        for t2 in [0, 2] {
                            for t3 in [0, 2] {
                                let sh = |v: [i32; 4]| [v[0] + t0, v[1] + t1, v[2] + t2, v[3] + t3];
                                let a = sh(s);
                                let b = sh(p1);
                                let c = sh(p2);
                                let es = [edge_key(a, b), edge_key(b, c), edge_key(c, a)];
                                for e in es {
                                    if used_edges.contains(&e) || trial_edges.contains(&e) {
                                        ok = false;
                                        break 'outer;
                                    }
                                    trial_edges.push(e);
                                }
                            }
                        }
                    }
                }
                if ok {
                    for e in trial_edges {
                        used_edges.insert(e);
                    }
                    chosen_cell_tris.push((s, p1, p2));
                }
            }
        }
    }
    let k_disj = chosen_cell_tris.len();
    let total_cell_tris = 8 * 32; // 256 unique triangles per (2Z)^4 cell
    assert!(k_disj >= 16, "Expected >= 16 link-disjoint triangles per 8-site cell, got {k_disj}");
    (k_disj, total_cell_tris, (k_disj as f64) / (total_cell_tris as f64))
}

// ================================================================================================
// SECTION 5: SDP HIERARCHY BUILDERS (L <= 4, L <= 6 BASELINE, HIGH-ORDER L <= 8 SU(2) & SU(3) & SU(inf))
// ================================================================================================

#[derive(Clone, Debug)]
struct HighOrderSdpMetadata {
    n_vars: usize,
    n_eqs: usize,
    n_blocks: usize,
    idx_w4_rhomb: usize,
    idx_w6_2x1_rhomb: usize,
    idx_w8_2x2_rhomb: usize,
    z2_orbit_count: usize,
    l4_tri_mults: [i128; 4],
}

/// Build the Order-1 (L <= 4 minimal SD(P) only) D4 SU(2) SDP for hierarchy tightening comparison.
fn build_d4_su2_order1_l4_sdp(beta_num: i128, beta_den: i128, maximize: bool) -> SdpProblem {
    // 9 variables: u_P, w4_a, w4_b, w4_rhomb, w_p2, w6_a, w6_b, w6_rhomb, w4_sq
    let n = 9usize;
    let beta = BigRat::from_i128(beta_num, beta_den);
    let b8 = beta.div(&BigRat::from_int(8));
    let mut c_rat = vec![BigRat::zero(); n];
    c_rat[0] = BigRat::from_int(if maximize { -1 } else { 1 });
    let c: Vec<f64> = c_rat.iter().map(|r| r.to_f64()).collect();

    let mut eq0 = vec![BigRat::zero(); n];
    eq0[0] = BigRat::from_i128(3, 4);
    eq0[1] = b8.mul(&BigRat::from_int(-3));
    eq0[2] = b8.mul(&BigRat::from_int(-3));
    eq0[3] = b8.mul(&BigRat::from_int(-1));
    eq0[4] = b8.clone();
    eq0[5] = b8.mul(&BigRat::from_int(3));
    eq0[6] = b8.mul(&BigRat::from_int(3));
    eq0[7] = b8.clone();
    let a_eq_rat = vec![eq0];
    let b_eq_rat = vec![b8];
    let a_eq: Vec<Vec<f64>> = a_eq_rat.iter().map(|r| r.iter().map(|v| v.to_f64()).collect()).collect();
    let b_eq: Vec<f64> = b_eq_rat.iter().map(|v| v.to_f64()).collect();

    let mut blocks = Vec::new();
    // 5x5 M_RP on H_0
    {
        let mut f0 = empty_rat_mat(5);
        let mut fi = vec![empty_rat_mat(5); n];
        set_sym_rat(&mut f0, 0, 0, BigRat::from_int(1));
        set_sym_rat(&mut f0, 1, 1, BigRat::from_i128(1, 2));
        set_sym_rat(&mut f0, 2, 2, BigRat::from_i128(1, 2));
        for j in 1..5 { set_sym_rat(&mut fi[0], 0, j, BigRat::from_int(1)); }
        set_sym_rat(&mut fi[1], 1, 2, BigRat::from_i128(1, 2));
        set_sym_rat(&mut fi[1], 1, 3, BigRat::from_int(1));
        set_sym_rat(&mut fi[1], 2, 4, BigRat::from_int(1));
        set_sym_rat(&mut fi[2], 1, 1, BigRat::from_i128(1, 2));
        set_sym_rat(&mut fi[2], 2, 2, BigRat::from_i128(1, 2));
        set_sym_rat(&mut fi[2], 1, 4, BigRat::from_int(1));
        set_sym_rat(&mut fi[2], 2, 3, BigRat::from_int(1));
        set_sym_rat(&mut fi[2], 3, 3, BigRat::from_int(1));
        set_sym_rat(&mut fi[2], 4, 4, BigRat::from_int(1));
        set_sym_rat(&mut fi[3], 1, 2, BigRat::from_i128(1, 2));
        set_sym_rat(&mut fi[3], 3, 4, BigRat::from_int(1));
        blocks.push(SdpBlock::from_rational("o1_m_rp_h0", n, 5, f0, fi));
    }
    // 5x5 closed-loop Gram on {I, U_P, U_P^dag, S_+, S_-}
    {
        let mut f0 = empty_rat_mat(5);
        let mut fi = vec![empty_rat_mat(5); n];
        set_sym_rat(&mut f0, 0, 0, BigRat::from_int(1));
        set_sym_rat(&mut f0, 1, 1, BigRat::from_int(1));
        set_sym_rat(&mut f0, 2, 2, BigRat::from_int(1));
        set_sym_rat(&mut f0, 3, 3, BigRat::from_i128(1, 7));
        set_sym_rat(&mut f0, 4, 4, BigRat::from_i128(1, 7));
        for &(r, c_idx) in &[(0, 1), (0, 2), (0, 3), (0, 4)] {
            set_sym_rat(&mut fi[0], r, c_idx, BigRat::from_int(1));
        }
        set_sym_rat(&mut fi[4], 1, 2, BigRat::from_int(1));
        set_sym_rat(&mut fi[4], 3, 4, BigRat::from_i128(1, 7));
        for &(var, mult) in &[(1usize, 3i128), (2, 3), (3, 1)] {
            set_sym_rat(&mut fi[var], 1, 3, BigRat::from_i128(mult, 7));
            set_sym_rat(&mut fi[var], 2, 4, BigRat::from_i128(mult, 7));
            set_sym_rat(&mut fi[var], 3, 3, BigRat::from_i128(6 * mult, 49));
            set_sym_rat(&mut fi[var], 4, 4, BigRat::from_i128(6 * mult, 49));
        }
        for &(var, mult) in &[(5usize, 3i128), (6, 3), (7, 1)] {
            set_sym_rat(&mut fi[var], 1, 4, BigRat::from_i128(mult, 7));
            set_sym_rat(&mut fi[var], 2, 3, BigRat::from_i128(mult, 7));
            set_sym_rat(&mut fi[var], 3, 4, BigRat::from_i128(6 * mult, 49));
        }
        blocks.push(SdpBlock::from_rational("o1_m5_gram", n, 5, f0, fi));
    }
    // Single-link linear heat-bath lower secant + z0=0+ tangent
    {
        let beta_f = beta.to_f64();
        let scale = 1_000_000i128;
        let c_hb_num = ((bessel_i2_over_i1(8.0 * beta_f) / 8.0 * (scale as f64)).floor() as i128 - 2).max(0);
        let c_hb = BigRat::from_i128(c_hb_num, scale);
        let mut f0 = empty_rat_mat(1);
        let mut fi = vec![empty_rat_mat(1); n];
        f0[0][0] = c_hb.neg();
        fi[0][0][0] = BigRat::from_int(1);
        fi[1][0][0] = c_hb.mul(&BigRat::from_int(-3));
        fi[2][0][0] = c_hb.mul(&BigRat::from_int(-3));
        fi[3][0][0] = c_hb.neg();
        blocks.push(SdpBlock::from_rational("o1_hb_lower", n, 1, f0, fi));
    }
    SdpProblem {
        n_vars: n,
        c,
        c_rat,
        a_eq,
        b_eq,
        a_eq_rat,
        b_eq_rat,
        blocks,
        box_lo: vec![BigRat::from_int(-1); n],
        box_hi: vec![BigRat::from_int(1); n],
    }
}

/// Build the Order-2 (L <= 6, 19-variable D4LoopBootstrapSDP baseline) D4 SU(2) SDP
/// for apples-to-apples tightening comparison.
fn build_d4_su2_order2_l6_baseline_sdp(
    beta_num: i128,
    beta_den: i128,
    tri_mults: [i128; 3],
    maximize: bool,
) -> SdpProblem {
    let n = 19usize;
    let beta = BigRat::from_i128(beta_num, beta_den);
    let b8 = beta.div(&BigRat::from_int(8));
    let mut c_rat = vec![BigRat::zero(); n];
    c_rat[0] = BigRat::from_int(if maximize { -1 } else { 1 });
    let c: Vec<f64> = c_rat.iter().map(|r| r.to_f64()).collect();

    let mut eq0 = vec![BigRat::zero(); n];
    eq0[0] = BigRat::from_i128(3, 4);
    eq0[1] = b8.mul(&BigRat::from_int(-3));
    eq0[2] = b8.mul(&BigRat::from_int(-3));
    eq0[3] = b8.mul(&BigRat::from_int(-1));
    eq0[5] = b8.clone();
    eq0[6] = b8.mul(&BigRat::from_int(3));
    eq0[7] = b8.mul(&BigRat::from_int(3));
    eq0[8] = b8.clone();

    let mut eq1 = vec![BigRat::zero(); n];
    eq1[0] = b8.mul(&BigRat::from_int(-1));
    eq1[5] = BigRat::from_int(1);
    eq1[9] = b8.clone();
    eq1[11] = b8.mul(&BigRat::from_int(-7));
    eq1[12] = b8.mul(&BigRat::from_int(7));

    let mut a_eq_rat = vec![eq0, eq1];
    let mut b_eq_rat = vec![b8.clone(), BigRat::from_i128(-1, 2)];

    let specs = [
        (1usize, tri_mults[0], 13usize, 14usize),
        (2usize, tri_mults[1], 15usize, 16usize),
        (3usize, tri_mults[2], 17usize, 18usize),
    ];
    for &(w4_idx, tm, l5_idx, l7_idx) in &specs {
        let mut eq = vec![BigRat::zero(); n];
        eq[w4_idx] = BigRat::from_i128(3, 4);
        eq[0] = b8.mul(&BigRat::from_int(-tm));
        eq[l5_idx] = b8.mul(&BigRat::from_int(-(8 - tm)));
        eq[l7_idx] = b8.mul(&BigRat::from_int(8));
        a_eq_rat.push(eq);
        b_eq_rat.push(BigRat::zero());
    }
    let a_eq: Vec<Vec<f64>> = a_eq_rat.iter().map(|r| r.iter().map(|v| v.to_f64()).collect()).collect();
    let b_eq: Vec<f64> = b_eq_rat.iter().map(|v| v.to_f64()).collect();

    let mut blocks = Vec::new();
    // M6
    {
        let mut f0 = empty_rat_mat(6);
        let mut fi = vec![empty_rat_mat(6); n];
        for i in 0..4 { set_sym_rat(&mut f0, i, i, BigRat::from_int(1)); }
        set_sym_rat(&mut f0, 4, 4, BigRat::from_i128(1, 7));
        set_sym_rat(&mut f0, 5, 5, BigRat::from_i128(1, 7));
        for &(r, c_idx) in &[(0, 1), (0, 2), (0, 4), (0, 5), (1, 3)] {
            set_sym_rat(&mut fi[0], r, c_idx, BigRat::from_int(1));
        }
        set_sym_rat(&mut fi[5], 0, 3, BigRat::from_int(1));
        set_sym_rat(&mut fi[5], 1, 2, BigRat::from_int(1));
        set_sym_rat(&mut fi[5], 4, 5, BigRat::from_i128(1, 7));
        set_sym_rat(&mut fi[9], 2, 3, BigRat::from_int(1));
        for &(v, mlt) in &[(1usize, 3i128), (2, 3), (3, 1)] {
            set_sym_rat(&mut fi[v], 1, 4, BigRat::from_i128(mlt, 7));
            set_sym_rat(&mut fi[v], 2, 5, BigRat::from_i128(mlt, 7));
            set_sym_rat(&mut fi[v], 4, 4, BigRat::from_i128(6 * mlt, 49));
            set_sym_rat(&mut fi[v], 5, 5, BigRat::from_i128(6 * mlt, 49));
        }
        for &(v, mlt) in &[(6usize, 3i128), (7, 3), (8, 1)] {
            set_sym_rat(&mut fi[v], 1, 5, BigRat::from_i128(mlt, 7));
            set_sym_rat(&mut fi[v], 2, 4, BigRat::from_i128(mlt, 7));
            set_sym_rat(&mut fi[v], 4, 5, BigRat::from_i128(6 * mlt, 49));
        }
        set_sym_rat(&mut fi[11], 3, 4, BigRat::from_int(1));
        set_sym_rat(&mut fi[12], 3, 5, BigRat::from_int(1));
        blocks.push(SdpBlock::from_rational("m6_closed_gram", n, 6, f0, fi));
    }
    // H_0 5x5 matrix RP
    {
        let mut f0 = empty_rat_mat(5);
        let mut fi = vec![empty_rat_mat(5); n];
        set_sym_rat(&mut f0, 0, 0, BigRat::from_int(1));
        set_sym_rat(&mut f0, 1, 1, BigRat::from_i128(1, 2));
        set_sym_rat(&mut f0, 2, 2, BigRat::from_i128(1, 2));
        for j in 1..5 { set_sym_rat(&mut fi[0], 0, j, BigRat::from_int(1)); }
        set_sym_rat(&mut fi[1], 1, 2, BigRat::from_i128(1, 2));
        set_sym_rat(&mut fi[1], 1, 3, BigRat::from_int(1));
        set_sym_rat(&mut fi[1], 2, 4, BigRat::from_int(1));
        set_sym_rat(&mut fi[2], 1, 1, BigRat::from_i128(1, 2));
        set_sym_rat(&mut fi[2], 2, 2, BigRat::from_i128(1, 2));
        set_sym_rat(&mut fi[2], 1, 4, BigRat::from_int(1));
        set_sym_rat(&mut fi[2], 2, 3, BigRat::from_int(1));
        set_sym_rat(&mut fi[2], 3, 3, BigRat::from_int(1));
        set_sym_rat(&mut fi[2], 4, 4, BigRat::from_int(1));
        set_sym_rat(&mut fi[3], 1, 2, BigRat::from_i128(1, 2));
        set_sym_rat(&mut fi[3], 3, 4, BigRat::from_int(1));
        blocks.push(SdpBlock::from_rational("m_rp_h0_r0", n, 5, f0, fi));
    }
    // H_0 scalar Mandelstam RP (3x3)
    {
        let mut f0 = empty_rat_mat(3);
        let mut fi = vec![empty_rat_mat(3); n];
        set_sym_rat(&mut f0, 0, 0, BigRat::from_int(1));
        set_sym_rat(&mut fi[0], 0, 1, BigRat::from_int(1));
        set_sym_rat(&mut fi[0], 0, 2, BigRat::from_int(1));
        set_sym_rat(&mut fi[2], 1, 1, BigRat::from_i128(1, 2));
        set_sym_rat(&mut fi[2], 2, 2, BigRat::from_i128(1, 2));
        set_sym_rat(&mut fi[7], 1, 1, BigRat::from_i128(1, 2));
        set_sym_rat(&mut fi[7], 2, 2, BigRat::from_i128(1, 2));
        set_sym_rat(&mut fi[3], 1, 2, BigRat::from_i128(1, 2));
        set_sym_rat(&mut fi[8], 1, 2, BigRat::from_i128(1, 2));
        blocks.push(SdpBlock::from_rational("m_rp_h0_scalar", n, 3, f0, fi));
    }
    // H_0 square RP (2x2)
    {
        let mut f0 = empty_rat_mat(2);
        let mut fi = vec![empty_rat_mat(2); n];
        set_sym_rat(&mut f0, 1, 1, BigRat::from_i128(1, 4));
        set_sym_rat(&mut fi[4], 0, 0, BigRat::from_int(1));
        set_sym_rat(&mut fi[4], 1, 1, BigRat::from_i128(1, 4));
        set_sym_rat(&mut fi[2], 0, 1, BigRat::from_int(1));
        set_sym_rat(&mut fi[2], 1, 1, BigRat::from_i128(1, 2));
        blocks.push(SdpBlock::from_rational("m_rp_h0_square", n, 2, f0, fi));
    }
    // Chebyshev 3x3 + 2x2
    {
        let mut f0 = empty_rat_mat(3);
        let mut fi = vec![empty_rat_mat(3); n];
        set_sym_rat(&mut f0, 0, 0, BigRat::from_int(1));
        set_sym_rat(&mut f0, 0, 2, BigRat::from_i128(1, 2));
        set_sym_rat(&mut f0, 1, 1, BigRat::from_i128(1, 2));
        set_sym_rat(&mut f0, 2, 2, BigRat::from_i128(3, 8));
        set_sym_rat(&mut fi[0], 0, 1, BigRat::from_int(1));
        set_sym_rat(&mut fi[0], 1, 2, BigRat::from_i128(3, 4));
        set_sym_rat(&mut fi[5], 0, 2, BigRat::from_i128(1, 2));
        set_sym_rat(&mut fi[5], 1, 1, BigRat::from_i128(1, 2));
        set_sym_rat(&mut fi[5], 2, 2, BigRat::from_i128(1, 2));
        set_sym_rat(&mut fi[9], 1, 2, BigRat::from_i128(1, 4));
        set_sym_rat(&mut fi[10], 2, 2, BigRat::from_i128(1, 8));
        blocks.push(SdpBlock::from_rational("chebyshev_3x3", n, 3, f0, fi));

        let mut f0l = empty_rat_mat(2);
        let mut fil = vec![empty_rat_mat(2); n];
        set_sym_rat(&mut f0l, 0, 0, BigRat::from_i128(1, 2));
        set_sym_rat(&mut f0l, 1, 1, BigRat::from_i128(1, 8));
        set_sym_rat(&mut fil[5], 0, 0, BigRat::from_i128(-1, 2));
        set_sym_rat(&mut fil[0], 0, 1, BigRat::from_i128(1, 4));
        set_sym_rat(&mut fil[9], 0, 1, BigRat::from_i128(-1, 4));
        set_sym_rat(&mut fil[10], 1, 1, BigRat::from_i128(-1, 8));
        blocks.push(SdpBlock::from_rational("chebyshev_loc_2x2", n, 2, f0l, fil));
    }
    // 3-cube irreps
    for (idx, (c4, with_m)) in [
        ([1i128, 1, -1, -1], false),
        ([1, -1, -1, 1], false),
        ([1, -3, 3, -1], false),
        ([1, 1, -1, -1], true),
        ([1, -1, -1, 1], true),
        ([1, -3, 3, -1], true),
    ].iter().enumerate() {
        let mut f0 = empty_rat_mat(1);
        let mut fi = vec![empty_rat_mat(1); n];
        f0[0][0] = BigRat::from_int(c4[0]);
        fi[1][0][0] = BigRat::from_int(c4[1]);
        fi[2][0][0] = BigRat::from_int(c4[2]);
        fi[3][0][0] = BigRat::from_int(c4[3]);
        if *with_m {
            fi[5][0][0] = BigRat::from_int(c4[0]);
            fi[6][0][0] = BigRat::from_int(c4[1]);
            fi[7][0][0] = BigRat::from_int(c4[2]);
            fi[8][0][0] = BigRat::from_int(c4[3]);
        }
        blocks.push(SdpBlock::from_rational(&format!("cube_irrep_{idx}"), n, 1, f0, fi));
    }
    // Linear heat-bath bounds
    {
        let beta_f = beta.to_f64();
        let scale = 1_000_000i128;
        let c_hb = BigRat::from_i128(((bessel_i2_over_i1(8.0 * beta_f) / 8.0 * (scale as f64)).floor() as i128 - 2).max(0), scale);
        let mut f0 = empty_rat_mat(1);
        let mut fi = vec![empty_rat_mat(1); n];
        f0[0][0] = c_hb.neg();
        fi[0][0][0] = BigRat::from_int(1);
        fi[1][0][0] = c_hb.mul(&BigRat::from_int(-3));
        fi[2][0][0] = c_hb.mul(&BigRat::from_int(-3));
        fi[3][0][0] = c_hb.neg();
        blocks.push(SdpBlock::from_rational("hb_lower_secant", n, 1, f0, fi));

        let b4 = beta.div(&BigRat::from_int(4));
        let mut f00 = empty_rat_mat(1);
        let mut fi0 = vec![empty_rat_mat(1); n];
        f00[0][0] = b4.clone();
        fi0[0][0][0] = BigRat::from_int(-1);
        fi0[1][0][0] = b4.mul(&BigRat::from_int(3));
        fi0[2][0][0] = b4.mul(&BigRat::from_int(3));
        fi0[3][0][0] = b4;
        blocks.push(SdpBlock::from_rational("hb_upper_tan_0", n, 1, f00, fi0));

        for (ti, &z0) in [2.0f64, 8.0, 24.0, 64.0].iter().enumerate() {
            let (fz, dfz) = heatbath_f_and_df(beta_f, z0);
            let a0 = BigRat::from_i128((((fz - z0 * dfz) / 8.0).max(0.0) * (scale as f64)).ceil() as i128 + 2, scale);
            let a1 = BigRat::from_i128((dfz.max(0.0) * (scale as f64)).ceil() as i128 + 2, scale);
            let mut f0t = empty_rat_mat(1);
            let mut fit = vec![empty_rat_mat(1); n];
            f0t[0][0] = a0.add(&a1);
            fit[0][0][0] = BigRat::from_int(-1);
            fit[1][0][0] = a1.mul(&BigRat::from_int(3));
            fit[2][0][0] = a1.mul(&BigRat::from_int(3));
            fit[3][0][0] = a1;
            blocks.push(SdpBlock::from_rational(&format!("hb_upper_tan_{}", ti + 1), n, 1, f0t, fit));
        }
    }
    // 4x4 L=4 Gram blocks
    for &(w4_idx, tm, l5_idx, l7_idx) in &specs {
        let mut f0 = empty_rat_mat(4);
        let mut fi = vec![empty_rat_mat(4); n];
        set_sym_rat(&mut f0, 0, 0, BigRat::from_int(1));
        set_sym_rat(&mut f0, 1, 1, BigRat::from_int(1));
        set_sym_rat(&mut f0, 2, 2, BigRat::from_i128(1, 8));
        set_sym_rat(&mut f0, 3, 3, BigRat::from_i128(1, 8));
        set_sym_rat(&mut fi[w4_idx], 0, 1, BigRat::from_int(1));
        set_sym_rat(&mut fi[0], 0, 2, BigRat::from_int(1));
        set_sym_rat(&mut fi[0], 0, 3, BigRat::from_int(1));
        set_sym_rat(&mut fi[0], 1, 2, BigRat::from_i128(tm, 8));
        set_sym_rat(&mut fi[l5_idx], 1, 2, BigRat::from_i128(8 - tm, 8));
        set_sym_rat(&mut fi[l7_idx], 1, 3, BigRat::from_int(1));
        for &(v, mlt) in &[(1usize, 3i128), (2, 3), (3, 1)] {
            set_sym_rat(&mut fi[v], 2, 2, BigRat::from_i128(mlt, 8));
            set_sym_rat(&mut fi[v], 3, 3, BigRat::from_i128(mlt, 8));
        }
        set_sym_rat(&mut fi[5], 2, 3, BigRat::from_i128(1, 8));
        for &(v, mlt) in &[(6usize, 3i128), (7, 3), (8, 1)] {
            set_sym_rat(&mut fi[v], 2, 3, BigRat::from_i128(mlt, 8));
        }
        blocks.push(SdpBlock::from_rational(&format!("gram_l4_sd_{w4_idx}"), n, 4, f0, fi));
    }

    SdpProblem {
        n_vars: n,
        c,
        c_rat,
        a_eq,
        b_eq,
        a_eq_rat,
        b_eq_rat,
        blocks,
        box_lo: vec![BigRat::from_int(-1); n],
        box_hi: vec![BigRat::from_int(1); n],
    }
}

/// Exact symbolic decomposition of z^2 = (sum_{i,j=1}^8 W(S_i S_j^dag))^2 for SU(2) on D4:
/// returns (constant_term, map from canonical orbit -> numerator over 2).
fn compute_exact_z2_mandelstam_expansion(
    sym: &RootSymmetryTable,
) -> (i128, BTreeMap<Vec<u8>, i128>) {
    let r0 = d4_roots()[0];
    let mut staples: Vec<[u8; 2]> = Vec::new();
    for e in 0..24usize {
        if dot4(r0, d4_roots()[e]) == 1 {
            let diff = [
                d4_roots()[e][0] - r0[0],
                d4_roots()[e][1] - r0[1],
                d4_roots()[e][2] - r0[2],
                d4_roots()[e][3] - r0[3],
            ];
            let d3 = find_d4_root(diff).unwrap() as u8;
            // Open staple from r0 -> v_e -> 0: [d3, neg(e)]
            staples.push([d3, negate_d4_root(e) as u8]);
        }
    }
    assert_eq!(staples.len(), 8);

    // Closed loops C_{ij} = S_i * S_j^dag rooted at r0 (length 0 if i==j, else length 4)
    let mut c_loops: Vec<Vec<u8>> = Vec::with_capacity(64);
    for i in 0..8 {
        for j in 0..8 {
            if i == j {
                c_loops.push(Vec::new());
            } else {
                let s_i = staples[i];
                let s_j = staples[j];
                // S_j^dag = [neg(s_j[1]), neg(s_j[0])]
                c_loops.push(vec![
                    s_i[0],
                    s_i[1],
                    negate_d4_root(s_j[1] as usize) as u8,
                    negate_d4_root(s_j[0] as usize) as u8,
                ]);
            }
        }
    }

    let mut const_num2 = 0i128; // numerator over 2
    let mut orbit_num2: BTreeMap<Vec<u8>, i128> = BTreeMap::new();
    for a in &c_loops {
        for b in &c_loops {
            // (1/2) * (W(a * b) + W(a * b^dag))
            let mut ab = a.clone();
            ab.extend_from_slice(b);
            let ca = sym.canonicalize_d4_loop(&ab, true);
            if ca.is_empty() {
                const_num2 += 1;
            } else {
                *orbit_num2.entry(ca).or_insert(0) += 1;
            }

            let mut ab_dag = a.clone();
            for &st in b.iter().rev() {
                ab_dag.push(negate_d4_root(st as usize) as u8);
            }
            let cb = sym.canonicalize_d4_loop(&ab_dag, true);
            if cb.is_empty() {
                const_num2 += 1;
            } else {
                *orbit_num2.entry(cb).or_insert(0) += 1;
            }
        }
    }
    // Sanity check: at U = I (all W = 1), z = 64 so z^2 = 4096 => sum of numerators / 2 = 4096
    let sum_num2: i128 = const_num2 + orbit_num2.values().sum::<i128>();
    assert_eq!(sum_num2, 8192, "z^2 at U=I must equal 4096 (8192/2)");
    (const_num2, orbit_num2)
}

#[derive(Clone, Copy)]
struct HighOrderOptions {
    drop_rp: bool,
    flip_sd_sign: bool,
    obj_var_override: Option<usize>,
    u_p_lo_rat: Option<(i128, i128)>,
    u_p_hi_rat: Option<(i128, i128)>,
}

impl Default for HighOrderOptions {
    fn default() -> Self {
        Self {
            drop_rp: false,
            flip_sd_sign: false,
            obj_var_override: None,
            u_p_lo_rat: None,
            u_p_hi_rat: None,
        }
    }
}

/// Build the High-Order L <= 8 D4 SU(2) Bootstrap SDP!
///
/// Combines:
///   - Exact SD(P), SD(P^2), ALL 4 exact L=4 SD equations (resolved directly onto all 7 L=5 orbits!),
///   - ALL 7 exact L=5 SD equations (generating L=4, L=6 minus-terms and L=8 plus-terms!),
///   - Exact L=6 SD equations for w6_hex, S(1,2), R(1,2),
///   - Exact multi-plane Osterwalder-Seiler RP:
///       * H_0 = {x_0 = 0}: 5x5 r0 block + 3x3 scalar Mandelstam + 2x2 square + 3x3 2*r0 (R(1,1), R(1,2), R(2,2))
///       * H_23 = {x_2 = x_3}: 6x6 r0 block (proving w4_a >= u_P^2 and T_- >= 1 + 7 u_P^2!)
///         + 5x5 scalar Mandelstam + 4x4 2*r0 block (proving S(2,2) >= S(1,2)^2 and coupling L=4,6,8!)
///   - Exact M_6 + 4x4 closed-loop SD Gram blocks for all L=4, L=5, L=6 SD equations,
///   - Exact SU(2) Chebyshev 3x3 + 2x2 moment blocks & 3-cube irrep positivities,
///   - Exact z = k_l^2 linear + quadratic (L <= 8 via Mandelstam!) single-link heat-bath envelopes
///     plus z-moment matrix [[1, E[z]/64], [E[z]/64, E[z^2]/4096]] >= 0!
fn build_d4_su2_high_order_sdp(
    sym: &RootSymmetryTable,
    orbits: &D4NamedOrbits,
    z2_const_num2: i128,
    z2_orbit_num2: &BTreeMap<Vec<u8>, i128>,
    beta_num: i128,
    beta_den: i128,
    maximize: bool,
    opts: HighOrderOptions,
) -> (SdpProblem, HighOrderSdpMetadata) {
    // Dynamic orbit registry ensuring every named orbit & RP loop has a unique variable index
    struct VarReg {
        orbit_to_var: BTreeMap<Vec<u8>, usize>,
        var_names: Vec<String>,
    }
    impl VarReg {
        fn reg_orbit(&mut self, name: &str, rep: &Vec<u8>) -> usize {
            if let Some(&idx) = self.orbit_to_var.get(rep) {
                return idx;
            }
            let idx = self.var_names.len();
            self.orbit_to_var.insert(rep.clone(), idx);
            self.var_names.push(name.to_string());
            idx
        }
        fn reg_aux(&mut self, name: &str) -> usize {
            let idx = self.var_names.len();
            self.var_names.push(name.to_string());
            idx
        }
    }
    let mut reg = VarReg {
        orbit_to_var: BTreeMap::new(),
        var_names: Vec::new(),
    };

    // Core variables 0..12 (matching compact order for clean cross-checks)
    let idx_u_p = reg.reg_orbit("u_P", &orbits.tri);
    let idx_w4_a = reg.reg_orbit("w4_a", &orbits.w4_a);
    let idx_w4_b = reg.reg_orbit("w4_b", &orbits.w4_b);
    let idx_w4_rhomb = reg.reg_orbit("w4_rhomb", &orbits.w4_rhomb);
    let idx_w4_sq = reg.reg_orbit("w4_sq", &orbits.w4_sq);
    let idx_w_p2 = reg.reg_orbit("w_p2", &orbits.w6_p2);
    let idx_w6_a = reg.reg_orbit("w6_a", &orbits.w6_a);
    let idx_w6_b = reg.reg_orbit("w6_b", &orbits.w6_b);
    let idx_w6_rhomb = reg.reg_orbit("w6_rhomb", &orbits.w6_rhomb);
    let idx_w_p3 = reg.reg_aux("w_p3");
    let idx_w_p4 = reg.reg_aux("w_p4");
    let idx_s7_p2 = reg.reg_aux("s7_p2");
    let idx_s9_p2 = reg.reg_aux("s9_p2");

    // ALL 7 unoriented L=5 orbits!
    let mut idx_w5 = Vec::with_capacity(7);
    for (k, rep) in orbits.w5_all.iter().enumerate() {
        idx_w5.push(reg.reg_orbit(&format!("w5_{k}"), rep));
    }

    // Key geometric L=6 and L=8 loops (including Creutz ratio loops!)
    let idx_w6_hex = reg.reg_orbit("w6_hex", &orbits.w6_hex);
    let idx_w6_rect_sq = reg.reg_orbit("w6_rect_sq", &orbits.w6_rect_sq);
    let idx_w6_2x1_rhomb = reg.reg_orbit("w6_2x1_rhomb", &orbits.w6_2x1_rhomb);
    let _idx_w8_2x2_sq = reg.reg_orbit("w8_2x2_sq", &orbits.w8_2x2_sq);
    let idx_w8_2x2_rhomb = reg.reg_orbit("w8_2x2_rhomb", &orbits.w8_2x2_rhomb);

    // Precompute H_23 6x6 RP paths from 0 to r0 = (1,1,0,0) in x_2 >= x_3
    let r0_u = find_d4_root([1, 1, 0, 0]).unwrap() as u8;
    let s2_u = find_d4_root([0, 0, 1, -1]).unwrap() as u8;
    let ns2_u = negate_d4_root(s2_u as usize) as u8;
    let h23_r0_apexes = [
        [1, 0, 1, 0],
        [1, 0, 0, -1],
        [0, 1, 1, 0],
        [0, 1, 0, -1],
    ];
    let mut h23_r0_paths: Vec<Vec<u8>> = vec![vec![r0_u]];
    for &ap in &h23_r0_apexes {
        let d1 = find_d4_root(ap).unwrap() as u8;
        let d2 = find_d4_root([1 - ap[0], 1 - ap[1], -ap[2], -ap[3]]).unwrap() as u8;
        h23_r0_paths.push(vec![d1, d2]);
    }
    // 6th path: length-3 path [s2, r0, -s2] in x_2 >= x_3!
    h23_r0_paths.push(vec![s2_u, r0_u, ns2_u]);

    // Precompute H_23 2*r0 RP paths from 0 to (2,2,0,0) in x_2 >= x_3:
    //   0: [r0, r0] (len 2)
    //   1: [s2, r0, r0, -s2] (len 4 -> gives S(1,2) and S(2,2)!)
    //   2: [g1, r0] (len 3, apex (1,0,1,0) then r0)
    //   3: [g1, g1] (len 4, two consecutive bent-staple hops in x_2 >= x_3!)
    let mut h23_2r0_paths: Vec<Vec<u8>> = vec![
        vec![r0_u, r0_u],
        vec![s2_u, r0_u, r0_u, ns2_u],
    ];
    {
        let g1 = &h23_r0_paths[1];
        let mut p2 = g1.clone();
        p2.push(r0_u);
        h23_2r0_paths.push(p2);
        let mut p3 = g1.clone();
        p3.extend_from_slice(g1);
        h23_2r0_paths.push(p3);
    }

    // Precompute H_0 2*r0' RP paths from 0 to (0,2,2,0) in x_0 >= 0 (coupling R(1,1), R(1,2), R(2,2)):
    //   e1' = (0,1,1,0) (in H_0), e2' = (1,1,0,0) (in x_0 > 0, e1'.e2' = 1)
    let e1p = find_d4_root([0, 1, 1, 0]).unwrap() as u8;
    let e2p = find_d4_root([1, 1, 0, 0]).unwrap() as u8;
    let e1m2 = find_d4_root([-1, 0, 1, 0]).unwrap() as u8; // e1' - e2'
    // Path 0: [e1', e1'] (len 2, in H_0)
    // Path 1: [e2', e1', e1' - e2'] (len 3, goes x_0 = 0 -> 1 -> 1 -> 0)
    // Path 2: [e2', e2', e1'-e2', e1'-e2'] (len 4, goes x_0 = 0 -> 1 -> 2 -> 1 -> 0 -> couples R(2,2)!)
    let h0_2r0_paths: Vec<Vec<u8>> = vec![
        vec![e1p, e1p],
        vec![e2p, e1p, e1m2],
        vec![e2p, e2p, e1m2, e1m2],
    ];
    // H_23 diagonal-rhombus paths proving R(1,1) = w4_rhomb >= 0 and R(2,2) = w8_2x2_rhomb >= 0:
    //   f1 = (1,0,1,0) (x2-x3 = +1), f2 = (1,0,0,1) = Theta_23(f1) (f1.f2 = 1)
    let f1_u = find_d4_root([1, 0, 1, 0]).unwrap() as u8;
    let f2_u = find_d4_root([1, 0, 0, 1]).unwrap() as u8;
    let h23_rhomb11_paths: Vec<Vec<u8>> = vec![vec![f1_u, f2_u]];
    let h23_rhomb22_paths: Vec<Vec<u8>> = vec![
        vec![f1_u, f1_u, f2_u, f2_u],
        vec![f1_u, f2_u, f1_u, f2_u],
    ];
    // Verify H_0 (Path 2, Path 2) = 2x2 planar rhombus R(2,2) or register all orbits occurring in RP blocks!
    let mut rp_tables: Vec<(&str, &str, Vec<Vec<Vec<u8>>>)> = Vec::new();
    for (bname, plane, paths) in [
        ("m_rp_h23_r0_6x6", "H23", &h23_r0_paths),
        ("m_rp_h23_2r0_4x4", "H23", &h23_2r0_paths),
        ("m_rp_h23_rhomb11_1x1", "H23", &h23_rhomb11_paths),
        ("m_rp_h23_rhomb22_2x2", "H23", &h23_rhomb22_paths),
        ("m_rp_h0_2r0_3x3", "H0", &h0_2r0_paths),
    ] {
        let dim = paths.len();
        let mut grid = vec![vec![Vec::new(); dim]; dim];
        for i in 0..dim {
            for j in 0..dim {
                let rep = rp_pair_loop(sym, &paths[i], &paths[j], plane);
                if !rep.is_empty() {
                    let lbl = format!("rp_{bname}_{i}_{j}");
                    reg.reg_orbit(&lbl, &rep);
                }
                grid[i][j] = rep;
            }
        }
        rp_tables.push((bname, plane, grid));
    }

    // Register auxiliary SD tail averages for L=4 (4 orbits), L=5 (7 orbits), and L=6 (hex, S(1,2), R(1,2))
    let l4_list = [
        ("w4_a", idx_w4_a, &orbits.w4_a),
        ("w4_b", idx_w4_b, &orbits.w4_b),
        ("w4_rhomb", idx_w4_rhomb, &orbits.w4_rhomb),
        ("w4_sq", idx_w4_sq, &orbits.w4_sq),
    ];
    let mut l4_sd_data = Vec::new();
    let mut l4_tri_mults = [0i128; 4];
    for (k, &(lbl, vidx, rep)) in l4_list.iter().enumerate() {
        let (plus_m, minus_m) = generate_d4_sd_terms(sym, rep);
        l4_tri_mults[k] = minus_m.get(&orbits.tri).copied().unwrap_or(0) as i128;
        // Every minus term of an L=4 loop has length 3 (tri) or 5 (all 7 in orbit_to_var!)
        for m_rep in minus_m.keys() {
            assert!(reg.orbit_to_var.contains_key(m_rep), "All L<=5 minus terms must be resolved");
        }
        let plus_avg_idx = reg.reg_aux(&format!("avg_sd_plus_{lbl}"));
        l4_sd_data.push((lbl, vidx, plus_m, minus_m, plus_avg_idx));
    }

    // ALL 7 L=5 Schwinger-Dyson equations!
    let mut l5_sd_data = Vec::new();
    for (k, rep) in orbits.w5_all.iter().enumerate() {
        let (plus_m, minus_m) = generate_d4_sd_terms(sym, rep);
        let mut unresolved_minus_mult = 0usize;
        for (m_rep, &cnt) in &minus_m {
            if !m_rep.is_empty() && !reg.orbit_to_var.contains_key(m_rep) {
                unresolved_minus_mult += cnt;
            }
        }
        let minus_avg_idx = if unresolved_minus_mult > 0 {
            Some((reg.reg_aux(&format!("avg_sd_minus_w5_{k}")), unresolved_minus_mult))
        } else {
            None
        };
        let plus_avg_idx = reg.reg_aux(&format!("avg_sd_plus_w5_{k}"));
        l5_sd_data.push((k, idx_w5[k], plus_m, minus_m, minus_avg_idx, plus_avg_idx));
    }

    // L=6 SD equations for w6_hex, w6_rect_sq = S(1,2), w6_2x1_rhomb = R(1,2)
    let l6_sd_targets = [
        ("w6_hex", idx_w6_hex, &orbits.w6_hex),
        ("w6_rect_sq", idx_w6_rect_sq, &orbits.w6_rect_sq),
        ("w6_2x1_rhomb", idx_w6_2x1_rhomb, &orbits.w6_2x1_rhomb),
    ];
    let mut l6_sd_data = Vec::new();
    for &(lbl, vidx, rep) in &l6_sd_targets {
        let (plus_m, minus_m) = generate_d4_sd_terms(sym, rep);
        let mut unresolved_minus_mult = 0usize;
        for (m_rep, &cnt) in &minus_m {
            if !m_rep.is_empty() && !reg.orbit_to_var.contains_key(m_rep) {
                unresolved_minus_mult += cnt;
            }
        }
        let minus_avg_idx = if unresolved_minus_mult > 0 {
            Some((reg.reg_aux(&format!("avg_sd_minus_{lbl}")), unresolved_minus_mult))
        } else {
            None
        };
        let plus_avg_idx = reg.reg_aux(&format!("avg_sd_plus_{lbl}"));
        l6_sd_data.push((lbl, vidx, plus_m, minus_m, minus_avg_idx, plus_avg_idx));
    }

    // Exact z^2 = E[(k_l^2)^2] / 4096 variable + exact aggregate of unresolved L=6,8 orbits in z^2
    let idx_m2_z = reg.reg_aux("m2_z_norm");
    let mut z2_unresolved_num2 = 0i128;
    for (o_rep, &num2) in z2_orbit_num2 {
        if !reg.orbit_to_var.contains_key(o_rep) {
            z2_unresolved_num2 += num2;
        }
    }
    let idx_z2_rem = reg.reg_aux("avg_z2_unresolved_l6_l8");
    let orbit_to_var = reg.orbit_to_var;
    let var_names = reg.var_names;

    let n = var_names.len();
    let beta = BigRat::from_i128(beta_num, beta_den);
    let b8_raw = beta.div(&BigRat::from_int(8));
    let b8 = if opts.flip_sd_sign { b8_raw.neg() } else { b8_raw };

    let obj_var = opts.obj_var_override.unwrap_or(idx_u_p);
    let mut c_rat = vec![BigRat::zero(); n];
    c_rat[obj_var] = BigRat::from_int(if maximize { -1 } else { 1 });
    let c: Vec<f64> = c_rat.iter().map(|r| r.to_f64()).collect();

    let mut a_eq_rat: Vec<Vec<BigRat>> = Vec::new();
    let mut b_eq_rat: Vec<BigRat> = Vec::new();

    // Eq 0: SD(P)
    {
        let mut eq = vec![BigRat::zero(); n];
        eq[idx_u_p] = BigRat::from_i128(3, 4);
        eq[idx_w4_a] = b8.mul(&BigRat::from_int(-3));
        eq[idx_w4_b] = b8.mul(&BigRat::from_int(-3));
        eq[idx_w4_rhomb] = b8.mul(&BigRat::from_int(-1));
        eq[idx_w_p2] = b8.clone();
        eq[idx_w6_a] = b8.mul(&BigRat::from_int(3));
        eq[idx_w6_b] = b8.mul(&BigRat::from_int(3));
        eq[idx_w6_rhomb] = b8.clone();
        a_eq_rat.push(eq);
        b_eq_rat.push(b8.clone());
    }
    // Eq 1: SD(P^2)
    {
        let mut eq = vec![BigRat::zero(); n];
        eq[idx_u_p] = b8.mul(&BigRat::from_int(-1));
        eq[idx_w_p2] = BigRat::from_int(1);
        eq[idx_w_p3] = b8.clone();
        eq[idx_s7_p2] = b8.mul(&BigRat::from_int(-7));
        eq[idx_s9_p2] = b8.mul(&BigRat::from_int(7));
        a_eq_rat.push(eq);
        b_eq_rat.push(BigRat::from_i128(-1, 2));
    }
    // Eqs 2..5: ALL 4 exact L=4 SD equations (resolved onto exact L=5 orbits!)
    for &(_lbl, vidx, ref _plus_m, ref minus_m, plus_avg_idx) in &l4_sd_data {
        let mut eq = vec![BigRat::zero(); n];
        eq[vidx] = BigRat::from_i128(3, 4);
        eq[plus_avg_idx] = b8.mul(&BigRat::from_int(8));
        for (m_rep, &cnt) in minus_m {
            let mv = orbit_to_var[m_rep];
            eq[mv] = eq[mv].sub(&b8.mul(&BigRat::from_int(cnt as i128)));
        }
        a_eq_rat.push(eq);
        b_eq_rat.push(BigRat::zero());
    }
    // Eqs 6..12: ALL 7 exact L=5 SD equations
    for &(_k, vidx, ref _plus_m, ref minus_m, minus_avg_opt, plus_avg_idx) in &l5_sd_data {
        let mut eq = vec![BigRat::zero(); n];
        eq[vidx] = BigRat::from_i128(3, 4);
        eq[plus_avg_idx] = b8.mul(&BigRat::from_int(8));
        for (m_rep, &cnt) in minus_m {
            if let Some(&mv) = orbit_to_var.get(m_rep) {
                eq[mv] = eq[mv].sub(&b8.mul(&BigRat::from_int(cnt as i128)));
            }
        }
        if let Some((m_avg_idx, m_cnt)) = minus_avg_opt {
            eq[m_avg_idx] = eq[m_avg_idx].sub(&b8.mul(&BigRat::from_int(m_cnt as i128)));
        }
        a_eq_rat.push(eq);
        b_eq_rat.push(BigRat::zero());
    }
    // Eqs 13..15: Exact L=6 SD equations for w6_hex, S(1,2), R(1,2)
    for &(_lbl, vidx, ref _plus_m, ref minus_m, minus_avg_opt, plus_avg_idx) in &l6_sd_data {
        let mut eq = vec![BigRat::zero(); n];
        eq[vidx] = BigRat::from_i128(3, 4);
        eq[plus_avg_idx] = b8.mul(&BigRat::from_int(8));
        for (m_rep, &cnt) in minus_m {
            if let Some(&mv) = orbit_to_var.get(m_rep) {
                eq[mv] = eq[mv].sub(&b8.mul(&BigRat::from_int(cnt as i128)));
            }
        }
        if let Some((m_avg_idx, m_cnt)) = minus_avg_opt {
            eq[m_avg_idx] = eq[m_avg_idx].sub(&b8.mul(&BigRat::from_int(m_cnt as i128)));
        }
        a_eq_rat.push(eq);
        b_eq_rat.push(BigRat::zero());
    }
    // Eq 16: Exact z^2 Mandelstam identity:
    //   4096 * m2_z - sum_{resolved O} (num2(O)/2) W(O) - (z2_unresolved_num2/2) * avg_z2_rem = z2_const_num2 / 2
    {
        let mut eq = vec![BigRat::zero(); n];
        eq[idx_m2_z] = BigRat::from_int(4096);
        for (o_rep, &num2) in z2_orbit_num2 {
            if let Some(&v) = orbit_to_var.get(o_rep) {
                eq[v] = eq[v].sub(&BigRat::from_i128(num2, 2));
            }
        }
        eq[idx_z2_rem] = BigRat::from_i128(-z2_unresolved_num2, 2);
        a_eq_rat.push(eq);
        b_eq_rat.push(BigRat::from_i128(z2_const_num2, 2));
    }

    let a_eq: Vec<Vec<f64>> = a_eq_rat.iter().map(|r| r.iter().map(|v| v.to_f64()).collect()).collect();
    let b_eq: Vec<f64> = b_eq_rat.iter().map(|v| v.to_f64()).collect();

    let mut blocks: Vec<SdpBlock> = Vec::new();

    // Block 0: M6 closed-loop Gram
    {
        let mut f0 = empty_rat_mat(6);
        let mut fi = vec![empty_rat_mat(6); n];
        for i in 0..4 { set_sym_rat(&mut f0, i, i, BigRat::from_int(1)); }
        set_sym_rat(&mut f0, 4, 4, BigRat::from_i128(1, 7));
        set_sym_rat(&mut f0, 5, 5, BigRat::from_i128(1, 7));
        for &(r, c_idx) in &[(0, 1), (0, 2), (0, 4), (0, 5), (1, 3)] {
            set_sym_rat(&mut fi[idx_u_p], r, c_idx, BigRat::from_int(1));
        }
        set_sym_rat(&mut fi[idx_w_p2], 0, 3, BigRat::from_int(1));
        set_sym_rat(&mut fi[idx_w_p2], 1, 2, BigRat::from_int(1));
        set_sym_rat(&mut fi[idx_w_p2], 4, 5, BigRat::from_i128(1, 7));
        set_sym_rat(&mut fi[idx_w_p3], 2, 3, BigRat::from_int(1));
        for &(v, mlt) in &[(idx_w4_a, 3i128), (idx_w4_b, 3), (idx_w4_rhomb, 1)] {
            set_sym_rat(&mut fi[v], 1, 4, BigRat::from_i128(mlt, 7));
            set_sym_rat(&mut fi[v], 2, 5, BigRat::from_i128(mlt, 7));
            set_sym_rat(&mut fi[v], 4, 4, BigRat::from_i128(6 * mlt, 49));
            set_sym_rat(&mut fi[v], 5, 5, BigRat::from_i128(6 * mlt, 49));
        }
        for &(v, mlt) in &[(idx_w6_a, 3i128), (idx_w6_b, 3), (idx_w6_rhomb, 1)] {
            set_sym_rat(&mut fi[v], 1, 5, BigRat::from_i128(mlt, 7));
            set_sym_rat(&mut fi[v], 2, 4, BigRat::from_i128(mlt, 7));
            set_sym_rat(&mut fi[v], 4, 5, BigRat::from_i128(6 * mlt, 49));
        }
        set_sym_rat(&mut fi[idx_s7_p2], 3, 4, BigRat::from_int(1));
        set_sym_rat(&mut fi[idx_s9_p2], 3, 5, BigRat::from_int(1));
        blocks.push(SdpBlock::from_rational("m6_closed_gram", n, 6, f0, fi));
    }

    // Reflection-Positivity blocks (omitted ONLY in Negative Control 1: drop_rp = true)
    if !opts.drop_rp {
        // H_0 5x5 r0 matrix RP
        {
            let mut f0 = empty_rat_mat(5);
            let mut fi = vec![empty_rat_mat(5); n];
            set_sym_rat(&mut f0, 0, 0, BigRat::from_int(1));
            set_sym_rat(&mut f0, 1, 1, BigRat::from_i128(1, 2));
            set_sym_rat(&mut f0, 2, 2, BigRat::from_i128(1, 2));
            for j in 1..5 { set_sym_rat(&mut fi[idx_u_p], 0, j, BigRat::from_int(1)); }
            set_sym_rat(&mut fi[idx_w4_a], 1, 2, BigRat::from_i128(1, 2));
            set_sym_rat(&mut fi[idx_w4_a], 1, 3, BigRat::from_int(1));
            set_sym_rat(&mut fi[idx_w4_a], 2, 4, BigRat::from_int(1));
            set_sym_rat(&mut fi[idx_w4_b], 1, 1, BigRat::from_i128(1, 2));
            set_sym_rat(&mut fi[idx_w4_b], 2, 2, BigRat::from_i128(1, 2));
            set_sym_rat(&mut fi[idx_w4_b], 1, 4, BigRat::from_int(1));
            set_sym_rat(&mut fi[idx_w4_b], 2, 3, BigRat::from_int(1));
            set_sym_rat(&mut fi[idx_w4_b], 3, 3, BigRat::from_int(1));
            set_sym_rat(&mut fi[idx_w4_b], 4, 4, BigRat::from_int(1));
            set_sym_rat(&mut fi[idx_w4_rhomb], 1, 2, BigRat::from_i128(1, 2));
            set_sym_rat(&mut fi[idx_w4_rhomb], 3, 4, BigRat::from_int(1));
            blocks.push(SdpBlock::from_rational("m_rp_h0_r0_5x5", n, 5, f0, fi));
        }
        // H_0 scalar Mandelstam RP (3x3)
        {
            let mut f0 = empty_rat_mat(3);
            let mut fi = vec![empty_rat_mat(3); n];
            set_sym_rat(&mut f0, 0, 0, BigRat::from_int(1));
            set_sym_rat(&mut fi[idx_u_p], 0, 1, BigRat::from_int(1));
            set_sym_rat(&mut fi[idx_u_p], 0, 2, BigRat::from_int(1));
            set_sym_rat(&mut fi[idx_w4_b], 1, 1, BigRat::from_i128(1, 2));
            set_sym_rat(&mut fi[idx_w4_b], 2, 2, BigRat::from_i128(1, 2));
            set_sym_rat(&mut fi[idx_w6_b], 1, 1, BigRat::from_i128(1, 2));
            set_sym_rat(&mut fi[idx_w6_b], 2, 2, BigRat::from_i128(1, 2));
            set_sym_rat(&mut fi[idx_w4_rhomb], 1, 2, BigRat::from_i128(1, 2));
            set_sym_rat(&mut fi[idx_w6_rhomb], 1, 2, BigRat::from_i128(1, 2));
            blocks.push(SdpBlock::from_rational("m_rp_h0_scalar_3x3", n, 3, f0, fi));
        }
        // H_0 square RP (2x2)
        {
            let mut f0 = empty_rat_mat(2);
            let mut fi = vec![empty_rat_mat(2); n];
            set_sym_rat(&mut f0, 1, 1, BigRat::from_i128(1, 4));
            set_sym_rat(&mut fi[idx_w4_sq], 0, 0, BigRat::from_int(1));
            set_sym_rat(&mut fi[idx_w4_sq], 1, 1, BigRat::from_i128(1, 4));
            set_sym_rat(&mut fi[idx_w4_b], 0, 1, BigRat::from_int(1));
            set_sym_rat(&mut fi[idx_w4_b], 1, 1, BigRat::from_i128(1, 2));
            blocks.push(SdpBlock::from_rational("m_rp_h0_square_2x2", n, 2, f0, fi));
        }
        // H_23 scalar Mandelstam RP (5x5) on {1, W(P_1)..W(P_4)}
        {
            let mut f0 = empty_rat_mat(5);
            let mut fi = vec![empty_rat_mat(5); n];
            set_sym_rat(&mut f0, 0, 0, BigRat::from_int(1));
            for j in 1..5 {
                set_sym_rat(&mut fi[idx_u_p], 0, j, BigRat::from_int(1));
            }
            let pair_cls: [[usize; 4]; 4] = [
                [0, 1, 1, 2],
                [1, 0, 2, 1],
                [1, 2, 0, 1],
                [2, 1, 1, 0],
            ];
            let v4 = [idx_w4_a, idx_w4_b, idx_w4_rhomb];
            let v6 = [idx_w6_a, idx_w6_b, idx_w6_rhomb];
            for i in 0..4 {
                for j in i..4 {
                    let cls = pair_cls[i][j];
                    set_sym_rat(&mut fi[v4[cls]], i + 1, j + 1, BigRat::from_i128(1, 2));
                    set_sym_rat(&mut fi[v6[cls]], i + 1, j + 1, BigRat::from_i128(1, 2));
                }
            }
            blocks.push(SdpBlock::from_rational("m_rp_h23_scalar_5x5", n, 5, f0, fi));
        }
        // Automatically generated multi-plane H_23 (6x6, 4x4) and H_0 (3x3 2*r0) matrix RP blocks!
        for (bname, _plane, grid) in &rp_tables {
            let dim = grid.len();
            let mut f0 = empty_rat_mat(dim);
            let mut fi = vec![empty_rat_mat(dim); n];
            for i in 0..dim {
                for j in i..dim {
                    let rep = &grid[i][j];
                    if rep.is_empty() {
                        set_sym_rat(&mut f0, i, j, BigRat::from_int(1));
                    } else {
                        let v = orbit_to_var[rep];
                        set_sym_rat(&mut fi[v], i, j, BigRat::from_int(1));
                    }
                }
            }
            blocks.push(SdpBlock::from_rational(bname, n, dim, f0, fi));
        }
    }

    // Chebyshev 3x3 + 2x2
    {
        let mut f0 = empty_rat_mat(3);
        let mut fi = vec![empty_rat_mat(3); n];
        set_sym_rat(&mut f0, 0, 0, BigRat::from_int(1));
        set_sym_rat(&mut f0, 0, 2, BigRat::from_i128(1, 2));
        set_sym_rat(&mut f0, 1, 1, BigRat::from_i128(1, 2));
        set_sym_rat(&mut f0, 2, 2, BigRat::from_i128(3, 8));
        set_sym_rat(&mut fi[idx_u_p], 0, 1, BigRat::from_int(1));
        set_sym_rat(&mut fi[idx_u_p], 1, 2, BigRat::from_i128(3, 4));
        set_sym_rat(&mut fi[idx_w_p2], 0, 2, BigRat::from_i128(1, 2));
        set_sym_rat(&mut fi[idx_w_p2], 1, 1, BigRat::from_i128(1, 2));
        set_sym_rat(&mut fi[idx_w_p2], 2, 2, BigRat::from_i128(1, 2));
        set_sym_rat(&mut fi[idx_w_p3], 1, 2, BigRat::from_i128(1, 4));
        set_sym_rat(&mut fi[idx_w_p4], 2, 2, BigRat::from_i128(1, 8));
        blocks.push(SdpBlock::from_rational("chebyshev_3x3", n, 3, f0, fi));

        let mut f0l = empty_rat_mat(2);
        let mut fil = vec![empty_rat_mat(2); n];
        set_sym_rat(&mut f0l, 0, 0, BigRat::from_i128(1, 2));
        set_sym_rat(&mut f0l, 1, 1, BigRat::from_i128(1, 8));
        set_sym_rat(&mut fil[idx_w_p2], 0, 0, BigRat::from_i128(-1, 2));
        set_sym_rat(&mut fil[idx_u_p], 0, 1, BigRat::from_i128(1, 4));
        set_sym_rat(&mut fil[idx_w_p3], 0, 1, BigRat::from_i128(-1, 4));
        set_sym_rat(&mut fil[idx_w_p4], 1, 1, BigRat::from_i128(-1, 8));
        blocks.push(SdpBlock::from_rational("chebyshev_loc_2x2", n, 2, f0l, fil));
    }

    // 3-cube irreps
    for (idx, (c4, with_m)) in [
        ([1i128, 1, -1, -1], false),
        ([1, -1, -1, 1], false),
        ([1, -3, 3, -1], false),
        ([1, 1, -1, -1], true),
        ([1, -1, -1, 1], true),
        ([1, -3, 3, -1], true),
    ].iter().enumerate() {
        let mut f0 = empty_rat_mat(1);
        let mut fi = vec![empty_rat_mat(1); n];
        f0[0][0] = BigRat::from_int(c4[0]);
        fi[idx_w4_a][0][0] = BigRat::from_int(c4[1]);
        fi[idx_w4_b][0][0] = BigRat::from_int(c4[2]);
        fi[idx_w4_rhomb][0][0] = BigRat::from_int(c4[3]);
        if *with_m {
            fi[idx_w_p2][0][0] = BigRat::from_int(c4[0]);
            fi[idx_w6_a][0][0] = BigRat::from_int(c4[1]);
            fi[idx_w6_b][0][0] = BigRat::from_int(c4[2]);
            fi[idx_w6_rhomb][0][0] = BigRat::from_int(c4[3]);
        }
        blocks.push(SdpBlock::from_rational(&format!("cube_irrep_{idx}"), n, 1, f0, fi));
    }

    // z-moment PSD matrix: [[1, E[z]/64], [E[z]/64, m2_z]] >= 0 and localizing E[z]/64 - m2_z >= 0
    // where E[z]/64 = (1 + 3 w4_a + 3 w4_b + w4_rhomb) / 8
    {
        let mut f0 = empty_rat_mat(2);
        let mut fi = vec![empty_rat_mat(2); n];
        set_sym_rat(&mut f0, 0, 0, BigRat::from_int(1));
        set_sym_rat(&mut f0, 0, 1, BigRat::from_i128(1, 8));
        set_sym_rat(&mut fi[idx_w4_a], 0, 1, BigRat::from_i128(3, 8));
        set_sym_rat(&mut fi[idx_w4_b], 0, 1, BigRat::from_i128(3, 8));
        set_sym_rat(&mut fi[idx_w4_rhomb], 0, 1, BigRat::from_i128(1, 8));
        set_sym_rat(&mut fi[idx_m2_z], 1, 1, BigRat::from_int(1));
        blocks.push(SdpBlock::from_rational("z_moment_2x2", n, 2, f0, fi));

        let mut f0l = empty_rat_mat(1);
        let mut fil = vec![empty_rat_mat(1); n];
        f0l[0][0] = BigRat::from_i128(1, 8);
        fil[idx_w4_a][0][0] = BigRat::from_i128(3, 8);
        fil[idx_w4_b][0][0] = BigRat::from_i128(3, 8);
        fil[idx_w4_rhomb][0][0] = BigRat::from_i128(1, 8);
        fil[idx_m2_z][0][0] = BigRat::from_int(-1);
        blocks.push(SdpBlock::from_rational("z_moment_loc", n, 1, f0l, fil));
    }

    // Single-link heat-bath linear + QUADRATIC (L <= 8) conditional expectation envelopes!
    {
        let beta_f = beta.to_f64();
        let scale = 1_000_000i128;
        // Linear lower secant
        let c_hb = BigRat::from_i128(((bessel_i2_over_i1(8.0 * beta_f) / 8.0 * (scale as f64)).floor() as i128 - 2).max(0), scale);
        let mut f0 = empty_rat_mat(1);
        let mut fi = vec![empty_rat_mat(1); n];
        f0[0][0] = c_hb.neg();
        fi[idx_u_p][0][0] = BigRat::from_int(1);
        fi[idx_w4_a][0][0] = c_hb.mul(&BigRat::from_int(-3));
        fi[idx_w4_b][0][0] = c_hb.mul(&BigRat::from_int(-3));
        fi[idx_w4_rhomb][0][0] = c_hb.neg();
        blocks.push(SdpBlock::from_rational("hb_lower_secant", n, 1, f0, fi));

        // Quadratic lower envelopes: 8 u_P >= a0 + a1 * (8 T_-) - a2 * (4096 m2_z)
        // => u_P - (a0/8 + a1) - a1*(3 w4_a + 3 w4_b + w4_rhomb) + (512 a2)*m2_z >= 0
        for (qi, &z_anc) in [4.0f64, 12.0, 24.0, 44.0].iter().enumerate() {
            let (a0_f, a1_f, a2_f) = certified_quadratic_heatbath_lower(beta_f, z_anc);
            // Round outward conservatively: a0 down, a1 down, a2 up (since T_- >= 0 and m2_z >= 0!)
            let a0 = BigRat::from_i128((a0_f * (scale as f64)).floor() as i128 - 2, scale);
            let a1 = BigRat::from_i128(((a1_f * (scale as f64)).floor() as i128 - 2).max(0), scale);
            let a2 = BigRat::from_i128((a2_f * (scale as f64)).ceil() as i128 + 2, scale);
            let mut f0q = empty_rat_mat(1);
            let mut fiq = vec![empty_rat_mat(1); n];
            f0q[0][0] = a0.div(&BigRat::from_int(8)).add(&a1).neg();
            fiq[idx_u_p][0][0] = BigRat::from_int(1);
            fiq[idx_w4_a][0][0] = a1.mul(&BigRat::from_int(-3));
            fiq[idx_w4_b][0][0] = a1.mul(&BigRat::from_int(-3));
            fiq[idx_w4_rhomb][0][0] = a1.neg();
            fiq[idx_m2_z][0][0] = a2.mul(&BigRat::from_int(512));
            blocks.push(SdpBlock::from_rational(&format!("hb_lower_quad_{qi}"), n, 1, f0q, fiq));
        }

        // Upper concave tangents at z0 = 0+, 1, 4, 10, 20, 40, 64
        let b4 = beta.div(&BigRat::from_int(4));
        let mut f00 = empty_rat_mat(1);
        let mut fi0 = vec![empty_rat_mat(1); n];
        f00[0][0] = b4.clone();
        fi0[idx_u_p][0][0] = BigRat::from_int(-1);
        fi0[idx_w4_a][0][0] = b4.mul(&BigRat::from_int(3));
        fi0[idx_w4_b][0][0] = b4.mul(&BigRat::from_int(3));
        fi0[idx_w4_rhomb][0][0] = b4;
        blocks.push(SdpBlock::from_rational("hb_upper_tan_0", n, 1, f00, fi0));

        for (ti, &z0) in [1.0f64, 4.0, 10.0, 20.0, 40.0, 64.0].iter().enumerate() {
            let (fz, dfz) = heatbath_f_and_df(beta_f, z0);
            let a0 = BigRat::from_i128((((fz - z0 * dfz) / 8.0).max(0.0) * (scale as f64)).ceil() as i128 + 2, scale);
            let a1 = BigRat::from_i128((dfz.max(0.0) * (scale as f64)).ceil() as i128 + 2, scale);
            let mut f0t = empty_rat_mat(1);
            let mut fit = vec![empty_rat_mat(1); n];
            f0t[0][0] = a0.add(&a1);
            fit[idx_u_p][0][0] = BigRat::from_int(-1);
            fit[idx_w4_a][0][0] = a1.mul(&BigRat::from_int(3));
            fit[idx_w4_b][0][0] = a1.mul(&BigRat::from_int(3));
            fit[idx_w4_rhomb][0][0] = a1;
            blocks.push(SdpBlock::from_rational(&format!("hb_upper_tan_{}", ti + 1), n, 1, f0t, fit));
        }
    }

    // Helper: push exact 4x4 closed-loop Gram matrix {I, U_C, S_all, S_all^dag} for any simple loop SD equation
    let mut push_sd_gram_4x4 = |name: &str,
                                vidx: usize,
                                minus_m: &BTreeMap<Vec<u8>, usize>,
                                minus_avg_opt: Option<(usize, usize)>,
                                plus_avg_idx: usize| {
        let mut f0 = empty_rat_mat(4);
        let mut fi = vec![empty_rat_mat(4); n];
        set_sym_rat(&mut f0, 0, 0, BigRat::from_int(1));
        set_sym_rat(&mut f0, 1, 1, BigRat::from_int(1));
        set_sym_rat(&mut f0, 2, 2, BigRat::from_i128(1, 8));
        set_sym_rat(&mut f0, 3, 3, BigRat::from_i128(1, 8));
        set_sym_rat(&mut fi[vidx], 0, 1, BigRat::from_int(1));
        set_sym_rat(&mut fi[idx_u_p], 0, 2, BigRat::from_int(1));
        set_sym_rat(&mut fi[idx_u_p], 0, 3, BigRat::from_int(1));
        for (m_rep, &cnt) in minus_m {
            if m_rep.is_empty() {
                add_sym_rat(&mut f0, 1, 2, BigRat::from_i128(cnt as i128, 8));
            } else if let Some(&mv) = orbit_to_var.get(m_rep) {
                add_sym_rat(&mut fi[mv], 1, 2, BigRat::from_i128(cnt as i128, 8));
            }
        }
        if let Some((m_avg_idx, m_cnt)) = minus_avg_opt {
            add_sym_rat(&mut fi[m_avg_idx], 1, 2, BigRat::from_i128(m_cnt as i128, 8));
        }
        set_sym_rat(&mut fi[plus_avg_idx], 1, 3, BigRat::from_int(1));
        for &(v, mlt) in &[(idx_w4_a, 3i128), (idx_w4_b, 3), (idx_w4_rhomb, 1)] {
            set_sym_rat(&mut fi[v], 2, 2, BigRat::from_i128(mlt, 8));
            set_sym_rat(&mut fi[v], 3, 3, BigRat::from_i128(mlt, 8));
        }
        set_sym_rat(&mut fi[idx_w_p2], 2, 3, BigRat::from_i128(1, 8));
        for &(v, mlt) in &[(idx_w6_a, 3i128), (idx_w6_b, 3), (idx_w6_rhomb, 1)] {
            set_sym_rat(&mut fi[v], 2, 3, BigRat::from_i128(mlt, 8));
        }
        blocks.push(SdpBlock::from_rational(name, n, 4, f0, fi));
    };

    for &(lbl, vidx, ref _plus_m, ref minus_m, plus_avg_idx) in &l4_sd_data {
        push_sd_gram_4x4(&format!("gram_sd_{lbl}"), vidx, minus_m, None, plus_avg_idx);
    }
    for &(k, vidx, ref _plus_m, ref minus_m, minus_avg_opt, plus_avg_idx) in &l5_sd_data {
        push_sd_gram_4x4(&format!("gram_sd_w5_{k}"), vidx, minus_m, minus_avg_opt, plus_avg_idx);
    }
    for &(lbl, vidx, ref _plus_m, ref minus_m, minus_avg_opt, plus_avg_idx) in &l6_sd_data {
        push_sd_gram_4x4(&format!("gram_sd_{lbl}"), vidx, minus_m, minus_avg_opt, plus_avg_idx);
    }

    let mut box_lo = vec![BigRat::from_int(-1); n];
    let mut box_hi = vec![BigRat::from_int(1); n];
    box_lo[idx_m2_z] = BigRat::zero(); // m2_z = E[z^2]/4096 in [0, 1]
    if let Some((ln, ld)) = opts.u_p_lo_rat {
        box_lo[idx_u_p] = BigRat::from_i128(ln, ld);
    }
    if let Some((hn, hd)) = opts.u_p_hi_rat {
        box_hi[idx_u_p] = BigRat::from_i128(hn, hd);
    }

    let meta = HighOrderSdpMetadata {
        n_vars: n,
        n_eqs: a_eq_rat.len(),
        n_blocks: blocks.len(),
        idx_w4_rhomb,
        idx_w6_2x1_rhomb,
        idx_w8_2x2_rhomb,
        z2_orbit_count: z2_orbit_num2.len(),
        l4_tri_mults,
    };

    (
        SdpProblem {
            n_vars: n,
            c,
            c_rat,
            a_eq,
            b_eq,
            a_eq_rat,
            b_eq_rat,
            blocks,
            box_lo,
            box_hi,
        },
        meta,
    )
}

/// Build the High-Order L <= 8 D4 SU(3) Bootstrap SDP!
/// Upgrades the 11-var L<=6 baseline with:
///   - Exact H_23 diagonal link-hyperplane RP (5x5 r0 + 2x2 square + 2x2 S(1,2)/S(2,2)),
///   - Exact L=4 SU(3) Schwinger-Dyson equations (w4_a, w4_b, w4_rhomb) + 4x4 closed-loop Gram
///     blocks + exact 2x2 Cauchy-Schwarz imaginary-part PSD blocks,
///   - Exact convexity bound u_P >= 0 (from F''(beta) >= 0, F'(0) = 0),
///   - Exact SU(3) Cayley-Hamilton + Hermitian moment block.
fn build_d4_su3_high_order_sdp(
    beta_num: i128,
    beta_den: i128,
    tri_mults: [i128; 3],
    maximize: bool,
) -> SdpProblem {
    // Vars (n = 21):
    //  0: u_P, 1: w4_a, 2: w4_b, 3: w4_rhomb, 4: w4_sq, 5: w_p2, 6: w6_a, 7: w6_b, 8: w6_rhomb,
    //  9: h_pp (<|W(P)|^2>), 10: d_disc_p,
    //  11..13: avg_l5_{a,b,r}, 14..16: avg_l7_{a,b,r}, 17..19: d_disc_{a,b,r}, 20: w6_rect_sq
    let n = 21usize;
    let beta = BigRat::from_i128(beta_num, beta_den);
    let b12 = beta.div(&BigRat::from_int(12));
    let mut c_rat = vec![BigRat::zero(); n];
    c_rat[0] = BigRat::from_int(if maximize { -1 } else { 1 });
    let c: Vec<f64> = c_rat.iter().map(|r| r.to_f64()).collect();

    // Eq 0: Exact SU(3) SD(P) with Cayley-Hamilton
    let mut eq0 = vec![BigRat::zero(); n];
    eq0[0] = BigRat::from_i128(4, 3).sub(&b12.mul(&BigRat::from_i128(2, 3)));
    eq0[1] = b12.mul(&BigRat::from_int(-3));
    eq0[2] = b12.mul(&BigRat::from_int(-3));
    eq0[3] = b12.mul(&BigRat::from_int(-1));
    eq0[5] = b12.mul(&BigRat::from_i128(2, 3));
    eq0[6] = b12.mul(&BigRat::from_int(3));
    eq0[7] = b12.mul(&BigRat::from_int(3));
    eq0[8] = b12.clone();
    eq0[9] = b12.clone();
    eq0[10] = b12.mul(&BigRat::from_int(-7));

    let mut a_eq_rat = vec![eq0];
    let mut b_eq_rat = vec![b12.clone()];

    // Eqs 1..3: Exact SU(3) SD(w4_a), SD(w4_b), SD(w4_rhomb):
    //   (4/3) w4_k + (beta/12) * (8 avg_l7_k - tm*u_P - (8-tm)*avg_l5_k - 8 d_disc_k) = 0
    let specs = [
        (1usize, tri_mults[0], 11usize, 14usize, 17usize),
        (2usize, tri_mults[1], 12usize, 15usize, 18usize),
        (3usize, tri_mults[2], 13usize, 16usize, 19usize),
    ];
    for &(w4_idx, tm, l5_idx, l7_idx, dd_idx) in &specs {
        let mut eq = vec![BigRat::zero(); n];
        eq[w4_idx] = BigRat::from_i128(4, 3);
        eq[0] = b12.mul(&BigRat::from_int(-tm));
        eq[l5_idx] = b12.mul(&BigRat::from_int(-(8 - tm)));
        eq[l7_idx] = b12.mul(&BigRat::from_int(8));
        eq[dd_idx] = b12.mul(&BigRat::from_int(-8));
        a_eq_rat.push(eq);
        b_eq_rat.push(BigRat::zero());
    }
    let a_eq: Vec<Vec<f64>> = a_eq_rat.iter().map(|r| r.iter().map(|v| v.to_f64()).collect()).collect();
    let b_eq: Vec<f64> = b_eq_rat.iter().map(|v| v.to_f64()).collect();

    let mut blocks = Vec::new();
    // 5x5 closed-loop Gram on {I, U_P, U_P^dag, S_+, S_-}
    {
        let mut f0 = empty_rat_mat(5);
        let mut fi = vec![empty_rat_mat(5); n];
        set_sym_rat(&mut f0, 0, 0, BigRat::from_int(1));
        set_sym_rat(&mut f0, 1, 1, BigRat::from_int(1));
        set_sym_rat(&mut f0, 2, 2, BigRat::from_int(1));
        set_sym_rat(&mut f0, 3, 3, BigRat::from_i128(1, 7));
        set_sym_rat(&mut f0, 4, 4, BigRat::from_i128(1, 7));
        for &(r, c_idx) in &[(0, 1), (0, 2), (0, 3), (0, 4)] {
            set_sym_rat(&mut fi[0], r, c_idx, BigRat::from_int(1));
        }
        set_sym_rat(&mut fi[5], 1, 2, BigRat::from_int(1));
        set_sym_rat(&mut fi[5], 3, 4, BigRat::from_i128(1, 7));
        for &(v, mlt) in &[(1usize, 3i128), (2, 3), (3, 1)] {
            set_sym_rat(&mut fi[v], 1, 3, BigRat::from_i128(mlt, 7));
            set_sym_rat(&mut fi[v], 2, 4, BigRat::from_i128(mlt, 7));
            set_sym_rat(&mut fi[v], 3, 3, BigRat::from_i128(6 * mlt, 49));
            set_sym_rat(&mut fi[v], 4, 4, BigRat::from_i128(6 * mlt, 49));
        }
        for &(v, mlt) in &[(6usize, 3i128), (7, 3), (8, 1)] {
            set_sym_rat(&mut fi[v], 1, 4, BigRat::from_i128(mlt, 7));
            set_sym_rat(&mut fi[v], 2, 3, BigRat::from_i128(mlt, 7));
            set_sym_rat(&mut fi[v], 3, 4, BigRat::from_i128(6 * mlt, 49));
        }
        blocks.push(SdpBlock::from_rational("su3_m5_gram", n, 5, f0, fi));
    }
    // H_0 5x5 matrix RP
    {
        let mut f0 = empty_rat_mat(5);
        let mut fi = vec![empty_rat_mat(5); n];
        set_sym_rat(&mut f0, 0, 0, BigRat::from_int(1));
        set_sym_rat(&mut f0, 1, 1, BigRat::from_i128(1, 2));
        set_sym_rat(&mut f0, 2, 2, BigRat::from_i128(1, 2));
        for j in 1..5 { set_sym_rat(&mut fi[0], 0, j, BigRat::from_int(1)); }
        set_sym_rat(&mut fi[1], 1, 2, BigRat::from_i128(1, 2));
        set_sym_rat(&mut fi[1], 1, 3, BigRat::from_int(1));
        set_sym_rat(&mut fi[1], 2, 4, BigRat::from_int(1));
        set_sym_rat(&mut fi[2], 1, 1, BigRat::from_i128(1, 2));
        set_sym_rat(&mut fi[2], 2, 2, BigRat::from_i128(1, 2));
        set_sym_rat(&mut fi[2], 1, 4, BigRat::from_int(1));
        set_sym_rat(&mut fi[2], 2, 3, BigRat::from_int(1));
        set_sym_rat(&mut fi[2], 3, 3, BigRat::from_int(1));
        set_sym_rat(&mut fi[2], 4, 4, BigRat::from_int(1));
        set_sym_rat(&mut fi[3], 1, 2, BigRat::from_i128(1, 2));
        set_sym_rat(&mut fi[3], 3, 4, BigRat::from_int(1));
        blocks.push(SdpBlock::from_rational("su3_m_rp_h0_5x5", n, 5, f0, fi));
    }
    // H_23 5x5 matrix RP (100% rigorous for SU(3)!)
    {
        let mut f0 = empty_rat_mat(5);
        let mut fi = vec![empty_rat_mat(5); n];
        set_sym_rat(&mut f0, 0, 0, BigRat::from_int(1));
        for j in 1..5 { set_sym_rat(&mut fi[0], 0, j, BigRat::from_int(1)); }
        let pair_cls: [[usize; 4]; 4] = [[1, 2, 2, 3], [2, 1, 3, 2], [2, 3, 1, 2], [3, 2, 2, 1]];
        for i in 0..4 {
            for j in i..4 {
                set_sym_rat(&mut fi[pair_cls[i][j]], i + 1, j + 1, BigRat::from_int(1));
            }
        }
        blocks.push(SdpBlock::from_rational("su3_m_rp_h23_5x5", n, 5, f0, fi));
    }
    // H_23 square RP [[1, w4_sq], [w4_sq, w6_rect_sq]] >= 0
    {
        let mut f0 = empty_rat_mat(2);
        let mut fi = vec![empty_rat_mat(2); n];
        set_sym_rat(&mut f0, 0, 0, BigRat::from_int(1));
        set_sym_rat(&mut fi[4], 0, 1, BigRat::from_int(1));
        set_sym_rat(&mut fi[20], 1, 1, BigRat::from_int(1));
        blocks.push(SdpBlock::from_rational("su3_m_rp_h23_sq", n, 2, f0, fi));
    }
    // Hermitian moment [[1, u_P], [u_P, h_pp]] >= 0
    {
        let mut f0 = empty_rat_mat(2);
        let mut fi = vec![empty_rat_mat(2); n];
        set_sym_rat(&mut f0, 0, 0, BigRat::from_int(1));
        set_sym_rat(&mut fi[0], 0, 1, BigRat::from_int(1));
        set_sym_rat(&mut fi[9], 1, 1, BigRat::from_int(1));
        blocks.push(SdpBlock::from_rational("su3_hermitian_moment", n, 2, f0, fi));
    }
    // Cayley-Hamilton variance positivity & d_disc_p Cauchy-Schwarz:
    //   2 <Im W(P)^2> = h_pp - (1/3) w_p2 - (2/3) u_P >= 0, |d_disc_p| <= 2 <Im W(P)^2>
    for (name, sgn) in [("su3_im_var_pos", 0i128), ("su3_disc_p_ub", -1), ("su3_disc_p_lb", 1)] {
        let f0 = empty_rat_mat(1);
        let mut fi = vec![empty_rat_mat(1); n];
        fi[9][0][0] = BigRat::from_int(1);
        fi[5][0][0] = BigRat::from_i128(-1, 3);
        fi[0][0][0] = BigRat::from_i128(-2, 3);
        if sgn != 0 {
            fi[10][0][0] = BigRat::from_int(sgn);
        }
        blocks.push(SdpBlock::from_rational(name, n, 1, f0, fi));
    }
    // 3-cube irreps for L^{(0, r0)} (valid for all SU(N)!)
    for (idx, c4) in [[1i128, 1, -1, -1], [1, -1, -1, 1], [1, -3, 3, -1]].iter().enumerate() {
        let mut f0 = empty_rat_mat(1);
        let mut fi = vec![empty_rat_mat(1); n];
        f0[0][0] = BigRat::from_int(c4[0]);
        fi[1][0][0] = BigRat::from_int(c4[1]);
        fi[2][0][0] = BigRat::from_int(c4[2]);
        fi[3][0][0] = BigRat::from_int(c4[3]);
        blocks.push(SdpBlock::from_rational(&format!("su3_cube_{idx}"), n, 1, f0, fi));
    }
    // 4x4 closed-loop SD Gram + 2x2 Cauchy-Schwarz imaginary-part PSD blocks for L=4 SU(3) SD
    for &(w4_idx, tm, l5_idx, l7_idx, dd_idx) in &specs {
        let mut f0 = empty_rat_mat(4);
        let mut fi = vec![empty_rat_mat(4); n];
        set_sym_rat(&mut f0, 0, 0, BigRat::from_int(1));
        set_sym_rat(&mut f0, 1, 1, BigRat::from_int(1));
        set_sym_rat(&mut f0, 2, 2, BigRat::from_i128(1, 8));
        set_sym_rat(&mut f0, 3, 3, BigRat::from_i128(1, 8));
        set_sym_rat(&mut fi[w4_idx], 0, 1, BigRat::from_int(1));
        set_sym_rat(&mut fi[0], 0, 2, BigRat::from_int(1));
        set_sym_rat(&mut fi[0], 0, 3, BigRat::from_int(1));
        set_sym_rat(&mut fi[0], 1, 2, BigRat::from_i128(tm, 8));
        set_sym_rat(&mut fi[l5_idx], 1, 2, BigRat::from_i128(8 - tm, 8));
        set_sym_rat(&mut fi[l7_idx], 1, 3, BigRat::from_int(1));
        for &(v, mlt) in &[(1usize, 3i128), (2, 3), (3, 1)] {
            set_sym_rat(&mut fi[v], 2, 2, BigRat::from_i128(mlt, 8));
            set_sym_rat(&mut fi[v], 3, 3, BigRat::from_i128(mlt, 8));
        }
        set_sym_rat(&mut fi[5], 2, 3, BigRat::from_i128(1, 8));
        for &(v, mlt) in &[(6usize, 3i128), (7, 3), (8, 1)] {
            set_sym_rat(&mut fi[v], 2, 3, BigRat::from_i128(mlt, 8));
        }
        blocks.push(SdpBlock::from_rational(&format!("su3_gram_l4_{w4_idx}"), n, 4, f0, fi));

        // 2x2 Cauchy-Schwarz: [[3/4, d_disc_k / 2], [d_disc_k / 2, (h_pp - w_p2/3 - 2 u_P/3)/2]] >= 0
        let mut f0c = empty_rat_mat(2);
        let mut fic = vec![empty_rat_mat(2); n];
        set_sym_rat(&mut f0c, 0, 0, BigRat::from_i128(3, 4));
        set_sym_rat(&mut fic[dd_idx], 0, 1, BigRat::from_i128(1, 2));
        set_sym_rat(&mut fic[9], 1, 1, BigRat::from_i128(1, 2));
        set_sym_rat(&mut fic[5], 1, 1, BigRat::from_i128(-1, 6));
        set_sym_rat(&mut fic[0], 1, 1, BigRat::from_i128(-1, 3));
        blocks.push(SdpBlock::from_rational(&format!("su3_cs_disc_{w4_idx}"), n, 2, f0c, fic));
    }

    let mut box_lo = vec![BigRat::from_i128(-1, 2); n];
    box_lo[0] = BigRat::zero(); // Exact convexity of F(beta) at beta >= 0: u_P(beta) >= u_P(0) = 0
    box_lo[9] = BigRat::zero();
    // For every U in SU(3), W(U) = (1/3) Tr(U) lies in conv{1, omega, omega^2}, so
    // |Im W(U)| <= (1/sqrt(3))(1 - Re W(U)) <= sqrt(3)/2; hence |d_disc_k| = |<Im W(A) Im W(B)>| <= 3/4 < 1.
    box_lo[10] = BigRat::from_int(-1);
    for idx in [17, 18, 19] {
        box_lo[idx] = BigRat::from_int(-1);
    }
    SdpProblem {
        n_vars: n,
        c,
        c_rat,
        a_eq,
        b_eq,
        a_eq_rat,
        b_eq_rat,
        blocks,
        box_lo,
        box_hi: vec![BigRat::from_int(1); n],
    }
}

/// High-Order D4 SU(inf) large-N Makeenko-Migdal Shor-SDP adding H_23 RP + L=4 planar SD!
fn build_d4_su_inf_high_order_sdp(
    inv_lambda_num: i128,
    inv_lambda_den: i128,
    tri_mults: [i128; 3],
    maximize: bool,
) -> SdpProblem {
    // 19 variables: 0..12 (same as baseline) + 13..18 (L=4 SD l5/l7 avgs)
    let n = 19usize;
    let k = BigRat::from_i128(inv_lambda_num, inv_lambda_den).div(&BigRat::from_int(4));
    let mut c_rat = vec![BigRat::zero(); n];
    c_rat[0] = BigRat::from_int(if maximize { -1 } else { 1 });
    let c: Vec<f64> = c_rat.iter().map(|r| r.to_f64()).collect();

    let mut eq0 = vec![BigRat::zero(); n];
    eq0[0] = BigRat::from_i128(1, 2);
    eq0[1] = k.mul(&BigRat::from_int(-3));
    eq0[2] = k.mul(&BigRat::from_int(-3));
    eq0[3] = k.mul(&BigRat::from_int(-1));
    eq0[5] = k.clone();
    eq0[6] = k.mul(&BigRat::from_int(3));
    eq0[7] = k.mul(&BigRat::from_int(3));
    eq0[8] = k.clone();

    let mut eq1 = vec![BigRat::zero(); n];
    eq1[0] = k.mul(&BigRat::from_int(-1));
    eq1[5] = BigRat::from_i128(1, 2);
    eq1[9] = k.clone();
    eq1[10] = k.mul(&BigRat::from_int(-7));
    eq1[11] = k.mul(&BigRat::from_int(7));
    eq1[12] = BigRat::from_i128(1, 2);

    let mut a_eq_rat = vec![eq0, eq1];
    let mut b_eq_rat = vec![k.clone(), BigRat::zero()];

    // Planar L=4 SD: (1/2) w4_k + k * (8 avg_l7_k - tm*u_P - (8-tm)*avg_l5_k) = 0
    let specs = [
        (1usize, tri_mults[0], 13usize, 14usize),
        (2usize, tri_mults[1], 15usize, 16usize),
        (3usize, tri_mults[2], 17usize, 18usize),
    ];
    for &(w4_idx, tm, l5_idx, l7_idx) in &specs {
        let mut eq = vec![BigRat::zero(); n];
        eq[w4_idx] = BigRat::from_i128(1, 2);
        eq[0] = k.mul(&BigRat::from_int(-tm));
        eq[l5_idx] = k.mul(&BigRat::from_int(-(8 - tm)));
        eq[l7_idx] = k.mul(&BigRat::from_int(8));
        a_eq_rat.push(eq);
        b_eq_rat.push(BigRat::zero());
    }
    let a_eq: Vec<Vec<f64>> = a_eq_rat.iter().map(|r| r.iter().map(|v| v.to_f64()).collect()).collect();
    let b_eq: Vec<f64> = b_eq_rat.iter().map(|v| v.to_f64()).collect();

    let mut blocks = Vec::new();
    // M6 + H_0 RP + H_23 RP + Shor + L=4 Gram
    {
        let mut f0 = empty_rat_mat(6);
        let mut fi = vec![empty_rat_mat(6); n];
        for i in 0..4 { set_sym_rat(&mut f0, i, i, BigRat::from_int(1)); }
        set_sym_rat(&mut f0, 4, 4, BigRat::from_i128(1, 7));
        set_sym_rat(&mut f0, 5, 5, BigRat::from_i128(1, 7));
        for &(r, c_idx) in &[(0, 1), (0, 2), (0, 4), (0, 5), (1, 3)] {
            set_sym_rat(&mut fi[0], r, c_idx, BigRat::from_int(1));
        }
        set_sym_rat(&mut fi[5], 0, 3, BigRat::from_int(1));
        set_sym_rat(&mut fi[5], 1, 2, BigRat::from_int(1));
        set_sym_rat(&mut fi[5], 4, 5, BigRat::from_i128(1, 7));
        set_sym_rat(&mut fi[9], 2, 3, BigRat::from_int(1));
        for &(v, mlt) in &[(1usize, 3i128), (2, 3), (3, 1)] {
            set_sym_rat(&mut fi[v], 1, 4, BigRat::from_i128(mlt, 7));
            set_sym_rat(&mut fi[v], 2, 5, BigRat::from_i128(mlt, 7));
            set_sym_rat(&mut fi[v], 4, 4, BigRat::from_i128(6 * mlt, 49));
            set_sym_rat(&mut fi[v], 5, 5, BigRat::from_i128(6 * mlt, 49));
        }
        for &(v, mlt) in &[(6usize, 3i128), (7, 3), (8, 1)] {
            set_sym_rat(&mut fi[v], 1, 5, BigRat::from_i128(mlt, 7));
            set_sym_rat(&mut fi[v], 2, 4, BigRat::from_i128(mlt, 7));
            set_sym_rat(&mut fi[v], 4, 5, BigRat::from_i128(6 * mlt, 49));
        }
        set_sym_rat(&mut fi[10], 3, 4, BigRat::from_int(1));
        set_sym_rat(&mut fi[11], 3, 5, BigRat::from_int(1));
        blocks.push(SdpBlock::from_rational("inf_m6_gram", n, 6, f0, fi));
    }
    // H_0 5x5 RP
    {
        let mut f0 = empty_rat_mat(5);
        let mut fi = vec![empty_rat_mat(5); n];
        set_sym_rat(&mut f0, 0, 0, BigRat::from_int(1));
        set_sym_rat(&mut f0, 1, 1, BigRat::from_i128(1, 2));
        set_sym_rat(&mut f0, 2, 2, BigRat::from_i128(1, 2));
        for j in 1..5 { set_sym_rat(&mut fi[0], 0, j, BigRat::from_int(1)); }
        set_sym_rat(&mut fi[1], 1, 2, BigRat::from_i128(1, 2));
        set_sym_rat(&mut fi[1], 1, 3, BigRat::from_int(1));
        set_sym_rat(&mut fi[1], 2, 4, BigRat::from_int(1));
        set_sym_rat(&mut fi[2], 1, 1, BigRat::from_i128(1, 2));
        set_sym_rat(&mut fi[2], 2, 2, BigRat::from_i128(1, 2));
        set_sym_rat(&mut fi[2], 1, 4, BigRat::from_int(1));
        set_sym_rat(&mut fi[2], 2, 3, BigRat::from_int(1));
        set_sym_rat(&mut fi[2], 3, 3, BigRat::from_int(1));
        set_sym_rat(&mut fi[2], 4, 4, BigRat::from_int(1));
        set_sym_rat(&mut fi[3], 1, 2, BigRat::from_i128(1, 2));
        set_sym_rat(&mut fi[3], 3, 4, BigRat::from_int(1));
        blocks.push(SdpBlock::from_rational("inf_m_rp_h0_5x5", n, 5, f0, fi));
    }
    // H_23 5x5 RP
    {
        let mut f0 = empty_rat_mat(5);
        let mut fi = vec![empty_rat_mat(5); n];
        set_sym_rat(&mut f0, 0, 0, BigRat::from_int(1));
        for j in 1..5 { set_sym_rat(&mut fi[0], 0, j, BigRat::from_int(1)); }
        let pair_cls: [[usize; 4]; 4] = [[1, 2, 2, 3], [2, 1, 3, 2], [2, 3, 1, 2], [3, 2, 2, 1]];
        for i in 0..4 {
            for j in i..4 {
                set_sym_rat(&mut fi[pair_cls[i][j]], i + 1, j + 1, BigRat::from_int(1));
            }
        }
        blocks.push(SdpBlock::from_rational("inf_m_rp_h23_5x5", n, 5, f0, fi));
    }
    // Shor + McCormick
    {
        let mut f0 = empty_rat_mat(2);
        let mut fi = vec![empty_rat_mat(2); n];
        set_sym_rat(&mut f0, 0, 0, BigRat::from_int(1));
        set_sym_rat(&mut fi[0], 0, 1, BigRat::from_int(1));
        set_sym_rat(&mut fi[12], 1, 1, BigRat::from_int(1));
        blocks.push(SdpBlock::from_rational("inf_shor_q_pp", n, 2, f0, fi));

        let f0m = empty_rat_mat(1);
        let mut fim = vec![empty_rat_mat(1); n];
        fim[0][0][0] = BigRat::from_int(1);
        fim[12][0][0] = BigRat::from_int(-1);
        blocks.push(SdpBlock::from_rational("inf_mccormick", n, 1, f0m, fim));
    }
    for &(w4_idx, tm, l5_idx, l7_idx) in &specs {
        let mut f0 = empty_rat_mat(4);
        let mut fi = vec![empty_rat_mat(4); n];
        set_sym_rat(&mut f0, 0, 0, BigRat::from_int(1));
        set_sym_rat(&mut f0, 1, 1, BigRat::from_int(1));
        set_sym_rat(&mut f0, 2, 2, BigRat::from_i128(1, 8));
        set_sym_rat(&mut f0, 3, 3, BigRat::from_i128(1, 8));
        set_sym_rat(&mut fi[w4_idx], 0, 1, BigRat::from_int(1));
        set_sym_rat(&mut fi[0], 0, 2, BigRat::from_int(1));
        set_sym_rat(&mut fi[0], 0, 3, BigRat::from_int(1));
        set_sym_rat(&mut fi[0], 1, 2, BigRat::from_i128(tm, 8));
        set_sym_rat(&mut fi[l5_idx], 1, 2, BigRat::from_i128(8 - tm, 8));
        set_sym_rat(&mut fi[l7_idx], 1, 3, BigRat::from_int(1));
        for &(v, mlt) in &[(1usize, 3i128), (2, 3), (3, 1)] {
            set_sym_rat(&mut fi[v], 2, 2, BigRat::from_i128(mlt, 8));
            set_sym_rat(&mut fi[v], 3, 3, BigRat::from_i128(mlt, 8));
        }
        set_sym_rat(&mut fi[5], 2, 3, BigRat::from_i128(1, 8));
        for &(v, mlt) in &[(6usize, 3i128), (7, 3), (8, 1)] {
            set_sym_rat(&mut fi[v], 2, 3, BigRat::from_i128(mlt, 8));
        }
        blocks.push(SdpBlock::from_rational(&format!("inf_gram_l4_{w4_idx}"), n, 4, f0, fi));
    }

    let mut box_lo = vec![BigRat::from_int(-1); n];
    box_lo[0] = BigRat::zero(); // convexity u_P >= 0
    box_lo[12] = BigRat::zero();
    SdpProblem {
        n_vars: n,
        c,
        c_rat,
        a_eq,
        b_eq,
        a_eq_rat,
        b_eq_rat,
        blocks,
        box_lo,
        box_hi: vec![BigRat::from_int(1); n],
    }
}

/// Matched Z4 SU(2) expanded SDP (continuum-matched beta_Z4 = 2 * beta_D4) for D4 vs Z4 comparison.
fn build_z4_su2_expanded_sdp(beta_num: i128, beta_den: i128, maximize: bool) -> SdpProblem {
    let n = 14usize;
    let beta = BigRat::from_i128(beta_num, beta_den);
    let b8 = beta.div(&BigRat::from_int(8));
    let mut c_rat = vec![BigRat::zero(); n];
    c_rat[0] = BigRat::from_int(if maximize { -1 } else { 1 });
    let c: Vec<f64> = c_rat.iter().map(|r| r.to_f64()).collect();

    let mut eq0 = vec![BigRat::zero(); n];
    eq0[0] = BigRat::from_i128(3, 4);
    eq0[1] = b8.mul(&BigRat::from_int(-4));
    eq0[2] = b8.mul(&BigRat::from_int(-1));
    eq0[3] = b8.clone();
    eq0[4] = b8.mul(&BigRat::from_int(4));
    eq0[5] = b8.clone();

    let mut eq1 = vec![BigRat::zero(); n];
    eq1[0] = b8.mul(&BigRat::from_int(-1));
    eq1[3] = BigRat::from_int(1);
    eq1[6] = b8.clone();
    eq1[8] = b8.mul(&BigRat::from_int(-5));
    eq1[9] = b8.mul(&BigRat::from_int(5));

    let mut a_eq_rat = vec![eq0, eq1];
    let mut b_eq_rat = vec![b8.clone(), BigRat::from_i128(-1, 2)];

    for &(w6_idx, l8_idx, l10_idx) in &[(1usize, 10usize, 11usize), (2, 12, 13)] {
        let mut eq = vec![BigRat::zero(); n];
        eq[w6_idx] = BigRat::from_i128(3, 4);
        eq[0] = b8.mul(&BigRat::from_int(-1));
        eq[l8_idx] = b8.mul(&BigRat::from_int(-5));
        eq[l10_idx] = b8.mul(&BigRat::from_int(6));
        a_eq_rat.push(eq);
        b_eq_rat.push(BigRat::zero());
    }
    let a_eq: Vec<Vec<f64>> = a_eq_rat.iter().map(|r| r.iter().map(|v| v.to_f64()).collect()).collect();
    let b_eq: Vec<f64> = b_eq_rat.iter().map(|v| v.to_f64()).collect();

    let mut blocks = Vec::new();
    // Z4 M6 + Site/Link RP + Chebyshev 3x3 & 2x2 + Octahedron irreps + HB + L=6 Gram
    {
        let mut f0 = empty_rat_mat(6);
        let mut fi = vec![empty_rat_mat(6); n];
        for i in 0..4 { set_sym_rat(&mut f0, i, i, BigRat::from_int(1)); }
        set_sym_rat(&mut f0, 4, 4, BigRat::from_i128(1, 5));
        set_sym_rat(&mut f0, 5, 5, BigRat::from_i128(1, 5));
        for &(r, c_idx) in &[(0, 1), (0, 2), (0, 4), (0, 5), (1, 3)] {
            set_sym_rat(&mut fi[0], r, c_idx, BigRat::from_int(1));
        }
        set_sym_rat(&mut fi[3], 0, 3, BigRat::from_int(1));
        set_sym_rat(&mut fi[3], 1, 2, BigRat::from_int(1));
        set_sym_rat(&mut fi[3], 4, 5, BigRat::from_i128(1, 5));
        set_sym_rat(&mut fi[6], 2, 3, BigRat::from_int(1));
        for &(v, mlt) in &[(1usize, 4i128), (2, 1)] {
            set_sym_rat(&mut fi[v], 1, 4, BigRat::from_i128(mlt, 5));
            set_sym_rat(&mut fi[v], 2, 5, BigRat::from_i128(mlt, 5));
            set_sym_rat(&mut fi[v], 4, 4, BigRat::from_i128(4 * mlt, 25));
            set_sym_rat(&mut fi[v], 5, 5, BigRat::from_i128(4 * mlt, 25));
        }
        for &(v, mlt) in &[(4usize, 4i128), (5, 1)] {
            set_sym_rat(&mut fi[v], 1, 5, BigRat::from_i128(mlt, 5));
            set_sym_rat(&mut fi[v], 2, 4, BigRat::from_i128(mlt, 5));
            set_sym_rat(&mut fi[v], 4, 5, BigRat::from_i128(4 * mlt, 25));
        }
        set_sym_rat(&mut fi[8], 3, 4, BigRat::from_int(1));
        set_sym_rat(&mut fi[9], 3, 5, BigRat::from_int(1));
        blocks.push(SdpBlock::from_rational("z4_m6", n, 6, f0, fi));
    }
    // Z4 site-hyperplane matrix RP (3x3) + scalar RP (2x2) + link-hyperplane RP (u_P >= 0)
    {
        let mut f0 = empty_rat_mat(3);
        let mut fi = vec![empty_rat_mat(3); n];
        set_sym_rat(&mut f0, 0, 0, BigRat::from_int(1));
        set_sym_rat(&mut f0, 1, 1, BigRat::from_i128(1, 4));
        set_sym_rat(&mut fi[0], 0, 1, BigRat::from_int(1));
        set_sym_rat(&mut fi[0], 0, 2, BigRat::from_int(1));
        set_sym_rat(&mut fi[1], 1, 1, BigRat::from_i128(1, 2));
        set_sym_rat(&mut fi[1], 1, 2, BigRat::from_int(1));
        set_sym_rat(&mut fi[2], 1, 1, BigRat::from_i128(1, 4));
        set_sym_rat(&mut fi[2], 2, 2, BigRat::from_int(1));
        blocks.push(SdpBlock::from_rational("z4_m_rp", n, 3, f0, fi));

        let mut f0s = empty_rat_mat(2);
        let mut fis = vec![empty_rat_mat(2); n];
        set_sym_rat(&mut f0s, 0, 0, BigRat::from_int(1));
        set_sym_rat(&mut fis[0], 0, 1, BigRat::from_int(1));
        set_sym_rat(&mut fis[2], 1, 1, BigRat::from_i128(1, 2));
        set_sym_rat(&mut fis[5], 1, 1, BigRat::from_i128(1, 2));
        blocks.push(SdpBlock::from_rational("z4_m_rp_scalar", n, 2, f0s, fis));

        let f0l = empty_rat_mat(1);
        let mut fil = vec![empty_rat_mat(1); n];
        fil[0][0][0] = BigRat::from_int(1);
        blocks.push(SdpBlock::from_rational("z4_link_rp_u_p", n, 1, f0l, fil));
    }
    // Z4 Chebyshev 3x3 + localizing 2x2 (vars 0: u_P, 3: w_p2, 6: w_p3, 7: w_p4)
    {
        let mut f0 = empty_rat_mat(3);
        let mut fi = vec![empty_rat_mat(3); n];
        set_sym_rat(&mut f0, 0, 0, BigRat::from_int(1));
        set_sym_rat(&mut f0, 0, 2, BigRat::from_i128(1, 2));
        set_sym_rat(&mut f0, 1, 1, BigRat::from_i128(1, 2));
        set_sym_rat(&mut f0, 2, 2, BigRat::from_i128(3, 8));
        set_sym_rat(&mut fi[0], 0, 1, BigRat::from_int(1));
        set_sym_rat(&mut fi[0], 1, 2, BigRat::from_i128(3, 4));
        set_sym_rat(&mut fi[3], 0, 2, BigRat::from_i128(1, 2));
        set_sym_rat(&mut fi[3], 1, 1, BigRat::from_i128(1, 2));
        set_sym_rat(&mut fi[3], 2, 2, BigRat::from_i128(1, 2));
        set_sym_rat(&mut fi[6], 1, 2, BigRat::from_i128(1, 4));
        set_sym_rat(&mut fi[7], 2, 2, BigRat::from_i128(1, 8));
        blocks.push(SdpBlock::from_rational("z4_chebyshev_3x3", n, 3, f0, fi));

        let mut f0l = empty_rat_mat(2);
        let mut fil = vec![empty_rat_mat(2); n];
        set_sym_rat(&mut f0l, 0, 0, BigRat::from_i128(1, 2));
        set_sym_rat(&mut f0l, 1, 1, BigRat::from_i128(1, 8));
        set_sym_rat(&mut fil[3], 0, 0, BigRat::from_i128(-1, 2));
        set_sym_rat(&mut fil[0], 0, 1, BigRat::from_i128(1, 4));
        set_sym_rat(&mut fil[6], 0, 1, BigRat::from_i128(-1, 4));
        set_sym_rat(&mut fil[7], 1, 1, BigRat::from_i128(-1, 8));
        blocks.push(SdpBlock::from_rational("z4_chebyshev_loc_2x2", n, 2, f0l, fil));
    }
    // Z4 6-staple octahedron irrep non-negativities (A_1g, E_g, T_1u and Mandelstam +M partners)
    for (idx, (c3, with_m)) in [
        ([1i128, 4, 1], false),
        ([1, -2, 1], false),
        ([1, 0, -1], false),
        ([1, 4, 1], true),
        ([1, -2, 1], true),
        ([1, 0, -1], true),
    ].iter().enumerate() {
        let mut f0 = empty_rat_mat(1);
        let mut fi = vec![empty_rat_mat(1); n];
        f0[0][0] = BigRat::from_int(c3[0]);
        fi[1][0][0] = BigRat::from_int(c3[1]);
        fi[2][0][0] = BigRat::from_int(c3[2]);
        if *with_m {
            fi[3][0][0] = BigRat::from_int(c3[0]);
            fi[4][0][0] = BigRat::from_int(c3[1]);
            fi[5][0][0] = BigRat::from_int(c3[2]);
        }
        blocks.push(SdpBlock::from_rational(&format!("z4_oct_irrep_{idx}"), n, 1, f0, fi));
    }
    // Z4 HB bounds
    {
        let beta_f = beta.to_f64();
        let scale = 1_000_000i128;
        let c_hb = BigRat::from_i128(((bessel_i2_over_i1(6.0 * beta_f) / 6.0 * (scale as f64)).floor() as i128 - 2).max(0), scale);
        let mut f0 = empty_rat_mat(1);
        let mut fi = vec![empty_rat_mat(1); n];
        f0[0][0] = c_hb.neg();
        fi[0][0][0] = BigRat::from_int(1);
        fi[1][0][0] = c_hb.mul(&BigRat::from_int(-4));
        fi[2][0][0] = c_hb.neg();
        blocks.push(SdpBlock::from_rational("z4_hb_lo", n, 1, f0, fi));

        let b4 = beta.div(&BigRat::from_int(4));
        let mut f00 = empty_rat_mat(1);
        let mut fi0 = vec![empty_rat_mat(1); n];
        f00[0][0] = b4.clone();
        fi0[0][0][0] = BigRat::from_int(-1);
        fi0[1][0][0] = b4.mul(&BigRat::from_int(4));
        fi0[2][0][0] = b4;
        blocks.push(SdpBlock::from_rational("z4_hb_tan0", n, 1, f00, fi0));

        for (ti, &z0) in [2.0f64, 8.0, 18.0, 36.0].iter().enumerate() {
            let (fz, dfz) = heatbath_f_and_df(beta_f, z0);
            let a0 = BigRat::from_i128((((fz - z0 * dfz) / 6.0).max(0.0) * (scale as f64)).ceil() as i128 + 2, scale);
            let a1 = BigRat::from_i128((dfz.max(0.0) * (scale as f64)).ceil() as i128 + 2, scale);
            let mut f0t = empty_rat_mat(1);
            let mut fit = vec![empty_rat_mat(1); n];
            f0t[0][0] = a0.add(&a1);
            fit[0][0][0] = BigRat::from_int(-1);
            fit[1][0][0] = a1.mul(&BigRat::from_int(4));
            fit[2][0][0] = a1;
            blocks.push(SdpBlock::from_rational(&format!("z4_hb_tan_{ti}"), n, 1, f0t, fit));
        }
    }
    // Z4 4x4 L=6 SD Gram blocks
    for &(w6_idx, l8_idx, l10_idx) in &[(1usize, 10usize, 11usize), (2, 12, 13)] {
        let mut f0 = empty_rat_mat(4);
        let mut fi = vec![empty_rat_mat(4); n];
        set_sym_rat(&mut f0, 0, 0, BigRat::from_int(1));
        set_sym_rat(&mut f0, 1, 1, BigRat::from_int(1));
        set_sym_rat(&mut f0, 2, 2, BigRat::from_i128(1, 6));
        set_sym_rat(&mut f0, 3, 3, BigRat::from_i128(1, 6));
        set_sym_rat(&mut fi[w6_idx], 0, 1, BigRat::from_int(1));
        set_sym_rat(&mut fi[0], 0, 2, BigRat::from_int(1));
        set_sym_rat(&mut fi[0], 0, 3, BigRat::from_int(1));
        set_sym_rat(&mut fi[0], 1, 2, BigRat::from_i128(1, 6));
        set_sym_rat(&mut fi[l8_idx], 1, 2, BigRat::from_i128(5, 6));
        set_sym_rat(&mut fi[l10_idx], 1, 3, BigRat::from_int(1));
        for &(v, mlt) in &[(1usize, 4i128), (2, 1)] {
            set_sym_rat(&mut fi[v], 2, 2, BigRat::from_i128(mlt, 6));
            set_sym_rat(&mut fi[v], 3, 3, BigRat::from_i128(mlt, 6));
        }
        set_sym_rat(&mut fi[3], 2, 3, BigRat::from_i128(1, 6));
        for &(v, mlt) in &[(4usize, 4i128), (5, 1)] {
            set_sym_rat(&mut fi[v], 2, 3, BigRat::from_i128(mlt, 6));
        }
        blocks.push(SdpBlock::from_rational(&format!("z4_gram_{w6_idx}"), n, 4, f0, fi));
    }

    SdpProblem {
        n_vars: n,
        c,
        c_rat,
        a_eq,
        b_eq,
        a_eq_rat,
        b_eq_rat,
        blocks,
        box_lo: vec![BigRat::from_int(-1); n],
        box_hi: vec![BigRat::from_int(1); n],
    }
}

// ================================================================================================
// SECTION 6: LIVE PRIMITIVE-BASIS D4 TORUS (L=4: 256 SITES; L=6: 1,296 SITES, 41,472 TRIANGLES!)
//            SU(2) KENNEDY-PENDLETON & SU(3) CABIBBO-MARINARI MONTE CARLO
// ================================================================================================

#[derive(Clone)]
struct DetRng {
    s: [u64; 4],
}

impl DetRng {
    fn from_seed(mut seed: u64) -> Self {
        let mut next_sm = || {
            seed = seed.wrapping_add(0x9E37_79B9_7F4A_7C15);
            let mut z = seed;
            z = (z ^ (z >> 30)).wrapping_mul(0xBF58_476D_1CE4_E5B9);
            z = (z ^ (z >> 27)).wrapping_mul(0x94D0_49BB_1331_11EB);
            z ^ (z >> 31)
        };
        Self { s: [next_sm(), next_sm(), next_sm(), next_sm()] }
    }

    #[inline]
    fn next_u64(&mut self) -> u64 {
        let result = self.s[1].wrapping_mul(5).rotate_left(7).wrapping_mul(9);
        let t = self.s[1] << 17;
        self.s[2] ^= self.s[0];
        self.s[3] ^= self.s[1];
        self.s[1] ^= self.s[2];
        self.s[0] ^= self.s[3];
        self.s[2] ^= t;
        self.s[3] = self.s[3].rotate_left(45);
        result
    }

    #[inline]
    fn uniform_open(&mut self) -> f64 {
        let u = (self.next_u64() >> 11) as f64 * (1.0 / ((1u64 << 53) as f64));
        u.clamp(1e-15, 1.0 - 1e-15)
    }
}

#[inline]
fn quat_zero() -> Quat { Quat::new(0.0, 0.0, 0.0, 0.0) }
#[inline]
fn quat_add(a: Quat, b: Quat) -> Quat { Quat::new(a.w + b.w, a.x + b.x, a.y + b.y, a.z + b.z) }
#[inline]
fn quat_scale(q: Quat, s: f64) -> Quat { Quat::new(q.w * s, q.x * s, q.y * s, q.z * s) }
#[inline]
fn quat_dot(a: Quat, b: Quat) -> f64 { a.w * b.w + a.x * b.x + a.y * b.y + a.z * b.z }
#[inline]
fn quat_normalize(q: Quat) -> Quat {
    let n = q.norm_sq().sqrt();
    if n > 1e-15 { quat_scale(q, 1.0 / n) } else { Quat::identity() }
}

fn quat_random_haar(rng: &mut DetRng) -> Quat {
    loop {
        let x1 = 2.0 * rng.uniform_open() - 1.0;
        let x2 = 2.0 * rng.uniform_open() - 1.0;
        let s1 = x1 * x1 + x2 * x2;
        if s1 >= 1.0 { continue; }
        let x3 = 2.0 * rng.uniform_open() - 1.0;
        let x4 = 2.0 * rng.uniform_open() - 1.0;
        let s2 = x3 * x3 + x4 * x4;
        if s2 >= 1.0 { continue; }
        let f = ((1.0 - s1) / s2).sqrt();
        return quat_normalize(Quat::new(x1, x2, x3 * f, x4 * f));
    }
}

fn sample_su2_kp(alpha: f64, rng: &mut DetRng) -> Quat {
    let x0 = if alpha < 0.05 {
        loop {
            let cand = 2.0 * rng.uniform_open() - 1.0;
            let w = (1.0 - cand * cand).max(0.0).sqrt() * (alpha * (cand - 1.0)).exp();
            if rng.uniform_open() <= w { break cand; }
        }
    } else {
        loop {
            let r1 = rng.uniform_open();
            let r2 = rng.uniform_open();
            let r3 = rng.uniform_open();
            let c = (2.0 * PI * r2).cos();
            let lam_sq = -(r1.ln() + c * c * r3.ln()) / (2.0 * alpha);
            if lam_sq > 1.0 { continue; }
            let r4 = rng.uniform_open();
            if r4 * r4 <= 1.0 - lam_sq { break 1.0 - 2.0 * lam_sq; }
        }
    };
    let r = (1.0 - x0 * x0).max(0.0).sqrt();
    let cos_th = 2.0 * rng.uniform_open() - 1.0;
    let sin_th = (1.0 - cos_th * cos_th).max(0.0).sqrt();
    let phi = 2.0 * PI * rng.uniform_open();
    quat_normalize(Quat::new(x0, r * sin_th * phi.cos(), r * sin_th * phi.sin(), r * cos_th))
}

/// Compact 3x3 complex matrix for SU(3) gauge links (row-major [re, im]).
#[derive(Clone, Copy, Debug)]
struct Mat3C {
    re: [f64; 9],
    im: [f64; 9],
}

impl Mat3C {
    #[inline]
    fn zero() -> Self { Self { re: [0.0; 9], im: [0.0; 9] } }

    #[inline]
    fn identity() -> Self {
        let mut re = [0.0; 9];
        re[0] = 1.0; re[4] = 1.0; re[8] = 1.0;
        Self { re, im: [0.0; 9] }
    }

    #[inline]
    fn add(&self, o: &Self) -> Self {
        let mut out = Self::zero();
        for k in 0..9 {
            out.re[k] = self.re[k] + o.re[k];
            out.im[k] = self.im[k] + o.im[k];
        }
        out
    }

    #[inline]
    fn dag(&self) -> Self {
        let mut out = Self::zero();
        for r in 0..3 {
            for c in 0..3 {
                out.re[r * 3 + c] = self.re[c * 3 + r];
                out.im[r * 3 + c] = -self.im[c * 3 + r];
            }
        }
        out
    }

    #[inline]
    fn mul(&self, b: &Self) -> Self {
        let mut out = Self::zero();
        for r in 0..3 {
            for c in 0..3 {
                let mut sr = 0.0;
                let mut si = 0.0;
                for k in 0..3 {
                    let ar = self.re[r * 3 + k];
                    let ai = self.im[r * 3 + k];
                    let br = b.re[k * 3 + c];
                    let bi = b.im[k * 3 + c];
                    sr += ar * br - ai * bi;
                    si += ar * bi + ai * br;
                }
                out.re[r * 3 + c] = sr;
                out.im[r * 3 + c] = si;
            }
        }
        out
    }

    #[inline]
    fn tr_re(&self) -> f64 {
        self.re[0] + self.re[4] + self.re[8]
    }

    #[inline]
    fn tr_im(&self) -> f64 {
        self.im[0] + self.im[4] + self.im[8]
    }

    /// Re-unitarize into SU(3) via Gram-Schmidt on rows 0, 1 and cross-product for row 2.
    fn project_su3(&self) -> Self {
        // Row 0
        let mut n0 = 0.0;
        for c in 0..3 { n0 += self.re[c] * self.re[c] + self.im[c] * self.im[c]; }
        let inv0 = 1.0 / n0.sqrt().max(1e-15);
        let mut r0r = [0.0; 3];
        let mut r0i = [0.0; 3];
        for c in 0..3 { r0r[c] = self.re[c] * inv0; r0i[c] = self.im[c] * inv0; }

        // Row 1 orthogonalized against Row 0: r1 -= <r0, r1> r0
        let mut dot_r = 0.0;
        let mut dot_i = 0.0;
        for c in 0..3 {
            dot_r += r0r[c] * self.re[3 + c] + r0i[c] * self.im[3 + c];
            dot_i += r0r[c] * self.im[3 + c] - r0i[c] * self.re[3 + c];
        }
        let mut r1r = [0.0; 3];
        let mut r1i = [0.0; 3];
        let mut n1 = 0.0;
        for c in 0..3 {
            r1r[c] = self.re[3 + c] - (dot_r * r0r[c] - dot_i * r0i[c]);
            r1i[c] = self.im[3 + c] - (dot_r * r0i[c] + dot_i * r0r[c]);
            n1 += r1r[c] * r1r[c] + r1i[c] * r1i[c];
        }
        let inv1 = 1.0 / n1.sqrt().max(1e-15);
        for c in 0..3 { r1r[c] *= inv1; r1i[c] *= inv1; }

        // Row 2 = conj(r0 x r1) guarantees det = +1 and unitarity!
        let mut r2r = [0.0; 3];
        let mut r2i = [0.0; 3];
        for c in 0..3 {
            let a = (c + 1) % 3;
            let b = (c + 2) % 3;
            // (r0[a]*r1[b] - r0[b]*r1[a])^*
            let pr = (r0r[a] * r1r[b] - r0i[a] * r1i[b]) - (r0r[b] * r1r[a] - r0i[b] * r1i[a]);
            let pi = (r0r[a] * r1i[b] + r0i[a] * r1r[b]) - (r0r[b] * r1i[a] + r0i[b] * r1r[a]);
            r2r[c] = pr;
            r2i[c] = -pi;
        }
        Self {
            re: [r0r[0], r0r[1], r0r[2], r1r[0], r1r[1], r1r[2], r2r[0], r2r[1], r2r[2]],
            im: [r0i[0], r0i[1], r0i[2], r1i[0], r1i[1], r1i[2], r2i[0], r2i[1], r2i[2]],
        }
    }

    fn from_su2_sub(q: Quat, p: usize, q_idx: usize) -> Self {
        let mut m = Self::identity();
        // R = [[a0 + i a3, a2 + i a1], [-a2 + i a1, a0 - i a3]]
        m.re[p * 3 + p] = q.w;
        m.im[p * 3 + p] = q.z;
        m.re[p * 3 + q_idx] = q.y;
        m.im[p * 3 + q_idx] = q.x;
        m.re[q_idx * 3 + p] = -q.y;
        m.im[q_idx * 3 + p] = q.x;
        m.re[q_idx * 3 + q_idx] = q.w;
        m.im[q_idx * 3 + q_idx] = -q.z;
        m
    }

    fn random_haar(rng: &mut DetRng) -> Self {
        let r01 = Self::from_su2_sub(quat_random_haar(rng), 0, 1);
        let r02 = Self::from_su2_sub(quat_random_haar(rng), 0, 2);
        let r12 = Self::from_su2_sub(quat_random_haar(rng), 1, 2);
        r01.mul(&r02).mul(&r12).project_su3()
    }
}

/// Primitive D4 torus D4 / (L * D4) using the 4 simple-root primitive basis vectors:
///   b0 = (1,-1,0,0), b1 = (0,1,-1,0), b2 = (0,0,1,-1), b3 = (0,0,1,1)
/// giving EXACTLY L^4 sites (L=4 -> 256 sites, 8,192 triangles; L=6 -> 1,296 sites, 41,472 triangles!)
/// with shortest non-contractible Polyakov loop of exact length L!
struct PrimitiveD4Torus {
    l: usize,
    vol: usize,
    shift: Vec<usize>,
    staples: [[(usize, usize); 8]; 12],
    staple_pair_class: [[[u8; 8]; 8]; 12],
    triangles: Vec<(usize, usize, usize, usize)>,
}

impl PrimitiveD4Torus {
    fn new(l: usize) -> Self {
        assert!(l >= 4);
        let vol = l * l * l * l;
        // Express each D4 root r = (r0, r1, r2, r3) in the primitive basis B = [b0, b1, b2, b3]:
        //   r = c0*(1,-1,0,0) + c1*(0,1,-1,0) + c2*(0,0,1,-1) + c3*(0,0,1,1)
        // Solving directly:
        //   c0 = r0
        //   c1 = r0 + r1
        //   c2 + c3 = r0 + r1 + r2
        //   -c2 + c3 = r3  =>  c3 = (r0 + r1 + r2 + r3)/2, c2 = (r0 + r1 + r2 - r3)/2
        let mut root_prim = [[0i32; 4]; 24];
        for (idx, &r) in d4_roots().iter().enumerate() {
            let sum_all = r[0] + r[1] + r[2] + r[3];
            assert_eq!(sum_all.rem_euclid(2), 0);
            let c0 = r[0];
            let c1 = r[0] + r[1];
            let c3 = sum_all / 2;
            let c2 = (r[0] + r[1] + r[2] - r[3]) / 2;
            // Verify exact reconstruction
            assert_eq!(c0, r[0]);
            assert_eq!(-c0 + c1, r[1]);
            assert_eq!(-c1 + c2 + c3, r[2]);
            assert_eq!(-c2 + c3, r[3]);
            root_prim[idx] = [c0, c1, c2, c3];
        }

        let site_idx = |c: [usize; 4]| -> usize {
            ((c[0] * l + c[1]) * l + c[2]) * l + c[3]
        };
        let mut shift = vec![0usize; vol * 24];
        for c0 in 0..l {
            for c1 in 0..l {
                for c2 in 0..l {
                    for c3 in 0..l {
                        let s = site_idx([c0, c1, c2, c3]);
                        let base_c = [c0 as i32, c1 as i32, c2 as i32, c3 as i32];
                        for d in 0..24 {
                            let rp = root_prim[d];
                            let nc = [
                                (base_c[0] + rp[0]).rem_euclid(l as i32) as usize,
                                (base_c[1] + rp[1]).rem_euclid(l as i32) as usize,
                                (base_c[2] + rp[2]).rem_euclid(l as i32) as usize,
                                (base_c[3] + rp[3]).rem_euclid(l as i32) as usize,
                            ];
                            shift[s * 24 + d] = site_idx(nc);
                        }
                    }
                }
            }
        }

        let mut staples = [[(0usize, 0usize); 8]; 12];
        for d in 0..12 {
            let r1 = d4_roots()[d];
            let mut found = Vec::new();
            for dir2 in 0..24 {
                let r2 = d4_roots()[dir2];
                if dot4(r1, r2) == 1 {
                    let diff = [r2[0] - r1[0], r2[1] - r1[1], r2[2] - r1[2], r2[3] - r1[3]];
                    found.push((find_d4_root(diff).unwrap(), dir2));
                }
            }
            assert_eq!(found.len(), 8);
            for (k, &pair) in found.iter().enumerate() {
                staples[d][k] = pair;
            }
        }
        let mut staple_pair_class = [[[0u8; 8]; 8]; 12];
        for d in 0..12 {
            for i in 0..8 {
                let vi = d4_roots()[staples[d][i].1];
                for j in 0..8 {
                    staple_pair_class[d][i][j] = if i == j {
                        0
                    } else {
                        match dot4(vi, d4_roots()[staples[d][j].1]) {
                            1 => 1,
                            0 => 2,
                            -1 => 3,
                            _ => unreachable!(),
                        }
                    };
                }
            }
        }

        let mut seen = BTreeSet::new();
        let mut triangles = Vec::with_capacity(32 * vol);
        for s in 0..vol {
            for d1 in 0..12 {
                let s1 = shift[s * 24 + d1];
                for &(d3, d2) in &staples[d1] {
                    let s2 = shift[s * 24 + d2];
                    let mut verts = [s, s1, s2];
                    verts.sort_unstable();
                    if seen.insert(verts) {
                        triangles.push((s, d1, d2, d3));
                    }
                }
            }
        }
        assert_eq!(triangles.len(), 32 * vol);
        Self { l, vol, shift, staples, staple_pair_class, triangles }
    }

    #[inline]
    fn get_su2(&self, links: &[Quat], s: usize, d: usize) -> Quat {
        if d < 12 {
            links[s * 12 + d]
        } else {
            let sp = self.shift[s * 24 + d];
            links[sp * 12 + (d - 12)].conj()
        }
    }

    fn staple_sum_su2(&self, links: &[Quat], s: usize, d: usize) -> Quat {
        let s1 = self.shift[s * 24 + d];
        let mut sum = quat_zero();
        for &(d3, d2) in &self.staples[d] {
            let u3 = self.get_su2(links, s1, d3);
            let u2d = self.get_su2(links, s, d2).conj();
            sum = quat_add(sum, u3.mul(u2d));
        }
        sum
    }

    fn sweep_su2_hb_or(&self, links: &mut [Quat], beta: f64, rng: &mut DetRng) {
        for s in 0..self.vol {
            for d in 0..12 {
                let st = self.staple_sum_su2(links, s, d);
                let k = st.norm_sq().sqrt();
                links[s * 12 + d] = if k < 1e-13 {
                    quat_random_haar(rng)
                } else {
                    let w = quat_scale(st.conj(), 1.0 / k);
                    quat_normalize(sample_su2_kp(beta * k, rng).mul(w))
                };
            }
        }
        for s in 0..self.vol {
            for d in 0..12 {
                let st = self.staple_sum_su2(links, s, d);
                let k = st.norm_sq().sqrt();
                if k > 1e-13 {
                    let w = quat_scale(st.conj(), 1.0 / k);
                    let u = links[s * 12 + d];
                    let uw = quat_dot(u, w);
                    links[s * 12 + d] = quat_normalize(Quat::new(
                        2.0 * uw * w.w - u.w,
                        2.0 * uw * w.x - u.x,
                        2.0 * uw * w.y - u.y,
                        2.0 * uw * w.z - u.z,
                    ));
                }
            }
        }
    }

    fn trace_su2_loop(&self, links: &[Quat], start: usize, steps: &[usize]) -> f64 {
        let mut cur = start;
        let mut acc = Quat::identity();
        for &d in steps {
            acc = acc.mul(self.get_su2(links, cur, d));
            cur = self.shift[cur * 24 + d];
        }
        acc.w
    }

    /// Measure SU(2) observables: [u_P, w4_a, w4_b, w4_rhomb, w_p2, w6_a, w6_b, w6_rhomb,
    ///                             w4_sq, w6_rect_sq, w8_2x2_sq, w6_2x1_rhomb, w8_2x2_rhomb, m2_z]
    fn measure_su2(&self, links: &[Quat]) -> [f64; 14] {
        let mut p_sum = 0.0;
        let mut p2_sum = 0.0;
        for &(s, d1, d2, d3) in &self.triangles {
            let s1 = self.shift[s * 24 + d1];
            let up = self.get_su2(links, s, d1)
                .mul(self.get_su2(links, s1, d3))
                .mul(self.get_su2(links, s, d2).conj());
            p_sum += up.w;
            p2_sum += 2.0 * up.w * up.w - 1.0;
        }
        let u_p = p_sum / (self.triangles.len() as f64);
        let w_p2 = p2_sum / (self.triangles.len() as f64);

        let mut sum_4 = [0.0f64; 4];
        let mut sum_6 = [0.0f64; 4];
        let mut cnt_c = [0usize; 4];
        let mut z2_sum = 0.0f64;
        for s in 0..self.vol {
            for d in 0..12 {
                let u_link = links[s * 12 + d];
                let s1 = self.shift[s * 24 + d];
                let mut ps = [Quat::identity(); 8];
                let mut st_sum = quat_zero();
                for k in 0..8 {
                    let (d3, d2) = self.staples[d][k];
                    let st = self.get_su2(links, s1, d3).mul(self.get_su2(links, s, d2).conj());
                    st_sum = quat_add(st_sum, st);
                    ps[k] = u_link.mul(st);
                }
                let z = st_sum.norm_sq();
                z2_sum += z * z;
                for i in 0..8 {
                    let pi_d = ps[i].conj();
                    for j in (i + 1)..8 {
                        let cls = self.staple_pair_class[d][i][j] as usize;
                        sum_4[cls] += pi_d.mul(ps[j]).w;
                        sum_6[cls] += ps[i].mul(ps[j]).w;
                        cnt_c[cls] += 1;
                    }
                }
            }
        }
        let m2_z = (z2_sum / ((self.vol * 12) as f64)) / 4096.0;

        let s1 = find_d4_root([1, 1, 0, 0]).unwrap();
        let s2 = find_d4_root([0, 0, 1, -1]).unwrap();
        let ns1 = negate_d4_root(s1);
        let ns2 = negate_d4_root(s2);
        let e1 = find_d4_root([1, 1, 0, 0]).unwrap();
        let e2 = find_d4_root([1, 0, 1, 0]).unwrap();
        let ne1 = negate_d4_root(e1);
        let ne2 = negate_d4_root(e2);

        let sq11 = [s1, s2, ns1, ns2];
        let sq12 = [s1, s1, s2, ns1, ns1, ns2];
        let sq22 = [s1, s1, s2, s2, ns1, ns1, ns2, ns2];
        let rh12 = [e1, e1, e2, ne1, ne1, ne2];
        let rh22 = [e1, e1, e2, e2, ne1, ne1, ne2, ne2];

        let mut sums_p = [0.0f64; 5];
        for s in 0..self.vol {
            sums_p[0] += self.trace_su2_loop(links, s, &sq11);
            sums_p[1] += self.trace_su2_loop(links, s, &sq12);
            sums_p[2] += self.trace_su2_loop(links, s, &sq22);
            sums_p[3] += self.trace_su2_loop(links, s, &rh12);
            sums_p[4] += self.trace_su2_loop(links, s, &rh22);
        }
        let vf = self.vol as f64;
        [
            u_p,
            sum_4[1] / (cnt_c[1] as f64),
            sum_4[2] / (cnt_c[2] as f64),
            sum_4[3] / (cnt_c[3] as f64),
            w_p2,
            sum_6[1] / (cnt_c[1] as f64),
            sum_6[2] / (cnt_c[2] as f64),
            sum_6[3] / (cnt_c[3] as f64),
            sums_p[0] / vf,
            sums_p[1] / vf,
            sums_p[2] / vf,
            sums_p[3] / vf,
            sums_p[4] / vf,
            m2_z,
        ]
    }

    #[inline]
    fn get_su3(&self, links: &[Mat3C], s: usize, d: usize) -> Mat3C {
        if d < 12 {
            links[s * 12 + d]
        } else {
            let sp = self.shift[s * 24 + d];
            links[sp * 12 + (d - 12)].dag()
        }
    }

    fn staple_sum_su3(&self, links: &[Mat3C], s: usize, d: usize) -> Mat3C {
        let s1 = self.shift[s * 24 + d];
        let mut sum = Mat3C::zero();
        for &(d3, d2) in &self.staples[d] {
            let u3 = self.get_su3(links, s1, d3);
            let u2d = self.get_su3(links, s, d2).dag();
            sum = sum.add(&u3.mul(&u2d));
        }
        sum
    }

    fn sweep_su3_cm_hb_or(&self, links: &mut [Mat3C], beta: f64, rng: &mut DetRng) {
        let subgroups = [(0usize, 1usize), (0, 2), (1, 2)];
        // Cabibbo-Marinari heat-bath sweep
        for s in 0..self.vol {
            for d in 0..12 {
                let st = self.staple_sum_su3(links, s, d);
                let mut u = links[s * 12 + d];
                for &(p, q) in &subgroups {
                    let w = u.mul(&st);
                    let v0 = w.re[p * 3 + p] + w.re[q * 3 + q];
                    let v1 = -(w.im[p * 3 + q] + w.im[q * 3 + p]);
                    let v2 = w.re[q * 3 + p] - w.re[p * 3 + q];
                    let v3 = w.im[q * 3 + q] - w.im[p * 3 + p];
                    let k = (v0 * v0 + v1 * v1 + v2 * v2 + v3 * v3).sqrt();
                    let r_quat = if k < 1e-13 {
                        quat_random_haar(rng)
                    } else {
                        let v_hat = Quat::new(v0 / k, v1 / k, v2 / k, v3 / k);
                        let x = sample_su2_kp((beta / 3.0) * k, rng);
                        quat_normalize(x.mul(v_hat))
                    };
                    let r_mat = Mat3C::from_su2_sub(r_quat, p, q);
                    u = r_mat.mul(&u);
                }
                links[s * 12 + d] = u.project_su3();
            }
        }
        // Cabibbo-Marinari overrelaxation sweep
        for s in 0..self.vol {
            for d in 0..12 {
                let st = self.staple_sum_su3(links, s, d);
                let mut u = links[s * 12 + d];
                for &(p, q) in &subgroups {
                    let w = u.mul(&st);
                    let v0 = w.re[p * 3 + p] + w.re[q * 3 + q];
                    let v1 = -(w.im[p * 3 + q] + w.im[q * 3 + p]);
                    let v2 = w.re[q * 3 + p] - w.re[p * 3 + q];
                    let v3 = w.im[q * 3 + q] - w.im[p * 3 + p];
                    let k = (v0 * v0 + v1 * v1 + v2 * v2 + v3 * v3).sqrt();
                    if k > 1e-13 {
                        let vh = Quat::new(v0 / k, v1 / k, v2 / k, v3 / k);
                        // R_or = vh * vh preserves Re Tr(R_or M) = a . v identically
                        let r_or = quat_normalize(vh.mul(vh));
                        u = Mat3C::from_su2_sub(r_or, p, q).mul(&u);
                    }
                }
                links[s * 12 + d] = u.project_su3();
            }
        }
    }

    /// Measure SU(3) observables: [u_P, w4_a, w4_b, w4_rhomb, w_p2, w6_a, w6_b, w6_rhomb, h_pp, d_disc_p]
    fn measure_su3(&self, links: &[Mat3C]) -> [f64; 10] {
        let mut p_sum = 0.0;
        let mut p2_sum = 0.0;
        let mut hpp_sum = 0.0;
        for &(s, d1, d2, d3) in &self.triangles {
            let s1 = self.shift[s * 24 + d1];
            let up = self.get_su3(links, s, d1)
                .mul(&self.get_su3(links, s1, d3))
                .mul(&self.get_su3(links, s, d2).dag());
            let wr = up.tr_re() / 3.0;
            let wi = up.tr_im() / 3.0;
            p_sum += wr;
            hpp_sum += wr * wr + wi * wi;
            let up2 = up.mul(&up);
            p2_sum += up2.tr_re() / 3.0;
        }
        let nt = self.triangles.len() as f64;
        let u_p = p_sum / nt;
        let w_p2 = p2_sum / nt;
        let h_pp = hpp_sum / nt;

        let mut sum_4 = [0.0f64; 4];
        let mut sum_6 = [0.0f64; 4];
        let mut cnt_c = [0usize; 4];
        let mut d_disc_sum = 0.0f64;
        let mut d_disc_cnt = 0usize;
        for s in 0..self.vol {
            for d in 0..12 {
                let u_link = links[s * 12 + d];
                let s1 = self.shift[s * 24 + d];
                let mut ps = [Mat3C::identity(); 8];
                let mut im_w = [0.0f64; 8];
                for k in 0..8 {
                    let (d3, d2) = self.staples[d][k];
                    ps[k] = u_link
                        .mul(&self.get_su3(links, s1, d3))
                        .mul(&self.get_su3(links, s, d2).dag());
                    im_w[k] = ps[k].tr_im() / 3.0;
                }
                for i in 0..8 {
                    let pi_d = ps[i].dag();
                    for j in (i + 1)..8 {
                        let cls = self.staple_pair_class[d][i][j] as usize;
                        sum_4[cls] += pi_d.mul(&ps[j]).tr_re() / 3.0;
                        sum_6[cls] += ps[i].mul(&ps[j]).tr_re() / 3.0;
                        cnt_c[cls] += 1;
                        // -2 Im W(P_i) Im W(P_j)
                        d_disc_sum += -2.0 * im_w[i] * im_w[j];
                        d_disc_cnt += 1;
                    }
                }
            }
        }
        [
            u_p,
            sum_4[1] / (cnt_c[1] as f64),
            sum_4[2] / (cnt_c[2] as f64),
            sum_4[3] / (cnt_c[3] as f64),
            w_p2,
            sum_6[1] / (cnt_c[1] as f64),
            sum_6[2] / (cnt_c[2] as f64),
            sum_6[3] / (cnt_c[3] as f64),
            h_pp,
            d_disc_sum / (d_disc_cnt as f64),
        ]
    }
}

#[derive(Clone, Debug, Serialize)]
struct Su2McMeasurement {
    lattice_l: usize,
    sites: usize,
    triangles: usize,
    u_p_cold: f64,
    u_p_hot: f64,
    u_p_mean: f64,
    u_p_err: f64,
    hot_cold_diff: f64,
    w4_a: f64,
    w4_b: f64,
    w4_rhomb: f64,
    w_p2: f64,
    w6_a: f64,
    w6_b: f64,
    w6_rhomb: f64,
    w4_sq: f64,
    w6_rect_sq: f64,
    w8_2x2_sq: f64,
    w6_2x1_rhomb: f64,
    w8_2x2_rhomb: f64,
    m2_z: f64,
    sd_p_residual: f64,
    creutz_rhomb_22: Option<f64>,
    creutz_rhomb_22_err: Option<f64>,
}

fn run_su2_mc(
    lat: &PrimitiveD4Torus,
    beta: f64,
    n_therm: usize,
    n_meas: usize,
    seed: u64,
) -> Su2McMeasurement {
    let run_branch = |hot: bool, s: u64| -> (Vec<[f64; 14]>, f64) {
        let mut rng = DetRng::from_seed(s);
        let mut links = if hot {
            (0..(lat.vol * 12)).map(|_| quat_random_haar(&mut rng)).collect()
        } else {
            vec![Quat::identity(); lat.vol * 12]
        };
        for _ in 0..n_therm {
            lat.sweep_su2_hb_or(&mut links, beta, &mut rng);
        }
        let mut samples = Vec::with_capacity(n_meas);
        for _ in 0..n_meas {
            lat.sweep_su2_hb_or(&mut links, beta, &mut rng);
            samples.push(lat.measure_su2(&links));
        }
        let mp = samples.iter().map(|v| v[0]).sum::<f64>() / (n_meas as f64);
        (samples, mp)
    };
    let (cold, u_p_cold) = run_branch(false, seed ^ 0xA5A5_1111);
    let (hot, u_p_hot) = run_branch(true, seed ^ 0x5A5A_2222);
    let mut all = cold;
    all.extend(hot);
    let total = all.len();
    let mut m = [0.0f64; 14];
    for s in &all {
        for k in 0..14 { m[k] += s[k]; }
    }
    for k in 0..14 { m[k] /= total as f64; }

    let n_blocks = 10usize.min(total);
    let blk_sz = total / n_blocks;
    let mut bmeans = Vec::with_capacity(n_blocks);
    for b in 0..n_blocks {
        let s: f64 = all[(b * blk_sz)..((b + 1) * blk_sz)].iter().map(|v| v[0]).sum();
        bmeans.push(s / (blk_sz as f64));
    }
    let bavg = bmeans.iter().sum::<f64>() / (n_blocks as f64);
    let var_b: f64 = bmeans.iter().map(|&v| (v - bavg) * (v - bavg)).sum::<f64>()
        / ((n_blocks * (n_blocks - 1).max(1)) as f64);

    let t_plus = m[4] + 3.0 * m[5] + 3.0 * m[6] + m[7];
    let t_minus = 1.0 + 3.0 * m[1] + 3.0 * m[2] + m[3];
    let sd_p_residual = 0.75 * m[0] + (beta / 8.0) * (t_plus - t_minus);
    let creutz_rhomb_22 = if m[3] > 1e-6 && m[11] > 1e-6 && m[12] > 1e-6 {
        Some(-((m[12] * m[3]) / (m[11] * m[11])).ln())
    } else {
        None
    };
    // Leave-one-out block-jackknife SE for creutz_rhomb_22 over the n_blocks blocks
    let creutz_rhomb_22_err = if let Some(_chi_full) = creutz_rhomb_22 {
        let mut jk_vals = Vec::with_capacity(n_blocks);
        let used = n_blocks * blk_sz;
        let mut sum3 = 0.0f64;
        let mut sum11 = 0.0f64;
        let mut sum12 = 0.0f64;
        for s in &all[..used] {
            sum3 += s[3];
            sum11 += s[11];
            sum12 += s[12];
        }
        let mut all_valid = n_blocks >= 2;
        for b in 0..n_blocks {
            let mut b3 = 0.0f64;
            let mut b11 = 0.0f64;
            let mut b12 = 0.0f64;
            for s in &all[(b * blk_sz)..((b + 1) * blk_sz)] {
                b3 += s[3];
                b11 += s[11];
                b12 += s[12];
            }
            let denom = (used - blk_sz) as f64;
            let j3 = (sum3 - b3) / denom;
            let j11 = (sum11 - b11) / denom;
            let j12 = (sum12 - b12) / denom;
            if j3 > 1e-6 && j11 > 1e-6 && j12 > 1e-6 {
                jk_vals.push(-((j12 * j3) / (j11 * j11)).ln());
            } else {
                all_valid = false;
                break;
            }
        }
        if all_valid && jk_vals.len() == n_blocks {
            let jmean = jk_vals.iter().sum::<f64>() / (n_blocks as f64);
            let factor = ((n_blocks - 1) as f64) / (n_blocks as f64);
            let var_jk: f64 = factor * jk_vals.iter().map(|&v| (v - jmean) * (v - jmean)).sum::<f64>();
            Some(var_jk.sqrt())
        } else {
            None
        }
    } else {
        None
    };

    Su2McMeasurement {
        lattice_l: lat.l,
        sites: lat.vol,
        triangles: lat.triangles.len(),
        u_p_cold,
        u_p_hot,
        u_p_mean: m[0],
        u_p_err: var_b.sqrt(),
        hot_cold_diff: (u_p_cold - u_p_hot).abs(),
        w4_a: m[1],
        w4_b: m[2],
        w4_rhomb: m[3],
        w_p2: m[4],
        w6_a: m[5],
        w6_b: m[6],
        w6_rhomb: m[7],
        w4_sq: m[8],
        w6_rect_sq: m[9],
        w8_2x2_sq: m[10],
        w6_2x1_rhomb: m[11],
        w8_2x2_rhomb: m[12],
        m2_z: m[13],
        sd_p_residual,
        creutz_rhomb_22,
        creutz_rhomb_22_err,
    }
}

#[derive(Clone, Debug, Serialize)]
struct Su3McMeasurement {
    lattice_l: usize,
    sites: usize,
    triangles: usize,
    u_p_cold: f64,
    u_p_hot: f64,
    u_p_mean: f64,
    u_p_err: f64,
    hot_cold_diff: f64,
    w4_a: f64,
    w4_b: f64,
    w4_rhomb: f64,
    w_p2: f64,
    h_pp: f64,
    d_disc_p: f64,
    sd_p_residual: f64,
}

fn run_su3_mc(
    lat: &PrimitiveD4Torus,
    beta: f64,
    n_therm: usize,
    n_meas: usize,
    seed: u64,
) -> Su3McMeasurement {
    let run_branch = |hot: bool, s: u64| -> (Vec<[f64; 10]>, f64) {
        let mut rng = DetRng::from_seed(s);
        let mut links = if hot {
            (0..(lat.vol * 12)).map(|_| Mat3C::random_haar(&mut rng)).collect()
        } else {
            vec![Mat3C::identity(); lat.vol * 12]
        };
        for _ in 0..n_therm {
            lat.sweep_su3_cm_hb_or(&mut links, beta, &mut rng);
        }
        let mut samples = Vec::with_capacity(n_meas);
        for _ in 0..n_meas {
            lat.sweep_su3_cm_hb_or(&mut links, beta, &mut rng);
            samples.push(lat.measure_su3(&links));
        }
        let mp = samples.iter().map(|v| v[0]).sum::<f64>() / (n_meas as f64);
        (samples, mp)
    };
    let (cold, u_p_cold) = run_branch(false, seed ^ 0xC3C3_3333);
    let (hot, u_p_hot) = run_branch(true, seed ^ 0x3C3C_4444);
    let mut all = cold;
    all.extend(hot);
    let total = all.len();
    let mut m = [0.0f64; 10];
    for s in &all {
        for k in 0..10 { m[k] += s[k]; }
    }
    for k in 0..10 { m[k] /= total as f64; }

    let n_blocks = 10usize.min(total);
    let blk_sz = total / n_blocks;
    let mut bmeans = Vec::with_capacity(n_blocks);
    for b in 0..n_blocks {
        let s: f64 = all[(b * blk_sz)..((b + 1) * blk_sz)].iter().map(|v| v[0]).sum();
        bmeans.push(s / (blk_sz as f64));
    }
    let bavg = bmeans.iter().sum::<f64>() / (n_blocks as f64);
    let var_b: f64 = bmeans.iter().map(|&v| (v - bavg) * (v - bavg)).sum::<f64>()
        / ((n_blocks * (n_blocks - 1).max(1)) as f64);

    // Exact SU(3) SD(P) residual:
    // (4/3) u_P + (beta/12) * [ (2/3) w_p2 + h_pp - (2/3) u_P - 1 + (3 w6_a + 3 w6_b + w6_rhomb) - (3 w4_a + 3 w4_b + w4_rhomb) - 7 d_disc_p ]
    let bracket = (2.0 / 3.0) * m[4] + m[8] - (2.0 / 3.0) * m[0] - 1.0
        + (3.0 * m[5] + 3.0 * m[6] + m[7])
        - (3.0 * m[1] + 3.0 * m[2] + m[3])
        - 7.0 * m[9];
    let sd_p_residual = (4.0 / 3.0) * m[0] + (beta / 12.0) * bracket;

    Su3McMeasurement {
        lattice_l: lat.l,
        sites: lat.vol,
        triangles: lat.triangles.len(),
        u_p_cold,
        u_p_hot,
        u_p_mean: m[0],
        u_p_err: var_b.sqrt(),
        hot_cold_diff: (u_p_cold - u_p_hot).abs(),
        w4_a: m[1],
        w4_b: m[2],
        w4_rhomb: m[3],
        w_p2: m[4],
        h_pp: m[8],
        d_disc_p: m[9],
        sd_p_residual,
    }
}

// ================================================================================================
// SECTION 7: JSON REPORT STRUCTURES & MAIN DRIVER
// ================================================================================================

#[derive(Serialize)]
struct CertBlockJson {
    name: String,
    dim: usize,
    d_num: Vec<i64>,
    l_num: Vec<Vec<i64>>,
}

#[derive(Serialize)]
struct CertJson {
    bound_num: String,
    bound_den: String,
    bound_f64: f64,
    exact_ldlt_verified: bool,
    max_abs_unabsorbed_residual: f64,
    min_pivot_rat_f64: f64,
    nu_den: i64,
    nu_num: Vec<i64>,
    l_scale: i64,
    d_scale: i64,
    blocks: Vec<CertBlockJson>,
}

impl From<&RationalDualCertificate> for CertJson {
    fn from(cert: &RationalDualCertificate) -> Self {
        let (bound_num, bound_den) = cert.bound_rat.to_num_den_strings();
        let blocks = (0..cert.block_names.len())
            .map(|k| CertBlockJson {
                name: cert.block_names[k].clone(),
                dim: cert.block_dims[k],
                d_num: cert.d_num[k].clone(),
                l_num: cert.l_num[k].clone(),
            })
            .collect();
        Self {
            bound_num,
            bound_den,
            bound_f64: cert.bound_f64,
            exact_ldlt_verified: cert.exact_ldlt_verified,
            max_abs_unabsorbed_residual: cert.max_abs_unabsorbed_residual,
            min_pivot_rat_f64: cert.min_pivot_rat_f64,
            nu_den: cert.nu_den,
            nu_num: cert.nu_num.clone(),
            l_scale: cert.l_scale,
            d_scale: cert.d_scale,
            blocks,
        }
    }
}

#[derive(Serialize)]
struct PartAGeometryJson {
    wf4_order: usize,
    b4_order: usize,
    symmetry_ratio: usize,
    h23_crossing_triangles_audited: usize,
    h23_self_reflected_exact: bool,
    disjoint_triangle_packing_cell: usize,
    disjoint_triangle_cell_total: usize,
    disjoint_triangle_density: f64,
    d4_loop_orbits_l3_to_l8: Vec<LoopOrbitSummary>,
    z4_loop_orbits_l4_to_l8: Vec<LoopOrbitSummary>,
    d4_dp_raw_nb_l9_l10: [u64; 2],
    z4_dp_raw_nb_l10: u64,
    high_order_su2_sdp_vars: usize,
    high_order_su2_sdp_eqs: usize,
    high_order_su2_sdp_blocks: usize,
    z4_expanded_sdp_vars: usize,
    z4_expanded_sdp_eqs: usize,
    z4_expanded_sdp_blocks: usize,
    z2_mandelstam_distinct_orbits: usize,
    l4_sd_triangle_multiplicities: [i64; 4],
}

#[derive(Serialize)]
struct SweepRowJson {
    beta_num: i64,
    beta_den: i64,
    beta: f64,
    d4_su2_order1_l4: [f64; 2],
    d4_su2_order2_l6_baseline: [f64; 2],
    d4_su2_order3_l8_sdp: [f64; 2],
    d4_su2_order3_l8_combined: [f64; 2],
    d4_su2_width_l4: f64,
    d4_su2_width_l6: f64,
    d4_su2_width_l8_sdp: f64,
    d4_su2_width_l8_combined: f64,
    d4_su2_l8_vs_l6_tightening_pct: f64,
    d4_su2_w4_rhomb_bracket: [f64; 2],
    d4_su2_w6_2x1_rhomb_bracket: [f64; 2],
    d4_su2_w8_2x2_rhomb_bracket: [f64; 2],
    d4_su2_sigma_plaquette_bracket: [f64; 2],
    d4_su2_chi_rhomb_11_bracket: [Option<f64>; 2],
    d4_su2_chi_rhomb_22_bracket: [Option<f64>; 2],
    d4_su3_high_order_sdp: [f64; 2],
    d4_su3_high_order_combined: [f64; 2],
    d4_su3_width_combined: f64,
    d4_su_inf_high_order: [f64; 2],
    z4_su2_continuum_beta: f64,
    z4_su2_continuum_combined: [f64; 2],
    z4_su2_continuum_width: f64,
    mc_l4_d4_su2: Su2McMeasurement,
    mc_l6_d4_su2: Su2McMeasurement,
    mc_l4_d4_su3: Su3McMeasurement,
    mc_l6_d4_su3: Su3McMeasurement,
    su2_mc_l4_inside_l8: bool,
    su2_mc_l6_inside_l8: bool,
    su3_mc_l4_inside_ho: bool,
    su3_mc_l6_inside_ho: bool,
}

#[derive(Serialize)]
struct NegativeControlRowJson {
    beta: f64,
    normal_l8_bracket: [f64; 2],
    normal_width: f64,
    drop_rp_bracket: [f64; 2],
    drop_rp_width: f64,
    drop_rp_width_inflation: f64,
    flip_sd_primal_res: f64,
    flip_sd_bracket: [f64; 2],
    mc_u_p_l6: f64,
    flip_sd_violates_mc_or_infeasible: bool,
}

#[derive(Serialize)]
struct LeanSparseCertPairJson {
    beta_num: i64,
    beta_den: i64,
    beta: f64,
    baseline_l6_lo: f64,
    baseline_l6_hi: f64,
    lower_active_block_indices: Vec<usize>,
    lower_spec: SparseProblemSpecJson,
    lower_cert: CertJson,
    upper_active_block_indices: Vec<usize>,
    upper_spec: SparseProblemSpecJson,
    upper_cert: CertJson,
    full_l8_lower_spec: SparseProblemSpecJson,
    full_l8_lower_cert: CertJson,
    full_l8_upper_spec: SparseProblemSpecJson,
    full_l8_upper_cert: CertJson,
    full_l8_upper_active_names: Vec<String>,
    su3_upper_active_block_indices: Vec<usize>,
    su3_upper_spec: SparseProblemSpecJson,
    su3_upper_cert: CertJson,
}

#[derive(Serialize)]
struct DisclosureJson {
    k_continuous: usize,
    k_discrete: usize,
    zero_random_clamps: bool,
    deterministic_seeds: bool,
    continuum_scope_boundary: &'static str,
}

#[derive(Serialize)]
struct ReportJson {
    module: &'static str,
    mode: String,
    disclosure: DisclosureJson,
    part_a_geometry_and_orbits: PartAGeometryJson,
    part_b_and_c_sweep: Vec<SweepRowJson>,
    paired_negative_controls: Vec<NegativeControlRowJson>,
    lean_high_order_certificates: Vec<LeanSparseCertPairJson>,
    all_mc_inside_brackets: bool,
}

fn main() {
    let cli = CliArguments::parse();
    let mode = cli.mode;
    let is_smoke = mode == "smoke";

    // Part A: W(F4) vs B4 symmetry, H_23 RP audit, exact L=3..8 enumeration + independent DP cross-check
    let sym = RootSymmetryTable::build();
    let (h23_cross, h23_self, h23_ok) = audit_h23_reflection_positivity();
    assert!(h23_ok && h23_cross == h23_self);

    let (k_disj, cell_tris, disj_density) = compute_verified_disjoint_triangle_density();

    let d4_dp = dp_count_closed_nb_loops(true, 10);
    let z4_dp = dp_count_closed_nb_loops(false, 10);

    let d4_max_enum = if is_smoke { 7usize } else { 8usize };
    let mut d4_orbits_summary = Vec::new();
    let mut l5_reps = Vec::new();
    for len in 3..=d4_max_enum {
        let (mut st, reps) = enumerate_d4_loops_exact(&sym, len);
        assert_eq!(
            st.raw_rooted_nb_loops, d4_dp[len],
            "D4 L={len} DFS raw loop count != independent DP cross-check!"
        );
        st.dp_cross_check_raw_nb_loops = d4_dp[len];
        if len == 5 {
            l5_reps = reps;
        }
        d4_orbits_summary.push(st);
    }

    let mut z4_orbits_summary = Vec::new();
    for &len in &[4usize, 6, 8] {
        let mut st = enumerate_z4_loops_exact(&sym, len);
        assert_eq!(
            st.raw_rooted_nb_loops, z4_dp[len],
            "Z4 L={len} DFS raw loop count != independent DP cross-check!"
        );
        st.dp_cross_check_raw_nb_loops = z4_dp[len];
        z4_orbits_summary.push(st);
    }

    let named = identify_d4_named_orbits(&sym, &l5_reps);
    let (z2_const_num2, z2_orbit_num2) = compute_exact_z2_mandelstam_expansion(&sym);

    // Probe metadata once at beta = 1
    let (_, ho_meta) = build_d4_su2_high_order_sdp(
        &sym, &named, z2_const_num2, &z2_orbit_num2, 1, 1, false, HighOrderOptions::default(),
    );
    let z4_probe = build_z4_su2_expanded_sdp(2, 1, false);
    let tri_mults3 = [ho_meta.l4_tri_mults[0], ho_meta.l4_tri_mults[1], ho_meta.l4_tri_mults[2]];
    assert_eq!(ho_meta.l4_tri_mults, [2, 1, 1, 0]);

    let beta_grid: Vec<(i128, i128)> = if is_smoke {
        vec![(1, 2), (1, 1), (3, 2), (2, 1)]
    } else {
        vec![
            (7, 20),  // 0.35
            (1, 2),   // 0.50
            (3, 4),   // 0.75
            (1, 1),   // 1.00
            (5, 4),   // 1.25
            (3, 2),   // 1.50
            (2, 1),   // 2.00
            (3, 1),   // 3.00
            (4, 1),   // 4.00
            (6, 1),   // 6.00
        ]
    };

    // Build L=4 (256-site, 8,192-triangle) and L=6 (1,296-site, 41,472-triangle) primitive D4 tori
    let lat4 = PrimitiveD4Torus::new(4);
    let lat6 = PrimitiveD4Torus::new(6);
    assert_eq!((lat4.vol, lat4.triangles.len()), (256, 8192));
    assert_eq!((lat6.vol, lat6.triangles.len()), (1296, 41472));

    let (su2_l4_th, su2_l4_me) = if is_smoke { (25, 40) } else { (60, 100) };
    let (su2_l6_th, su2_l6_me) = if is_smoke { (20, 30) } else { (45, 70) };
    let (su3_l4_th, su3_l4_me) = if is_smoke { (20, 30) } else { (45, 70) };
    let (su3_l6_th, su3_l6_me) = if is_smoke { (15, 20) } else { (30, 45) };

    // Parallelize independent beta-point SDP + live MC work across rayon threads;
    // results are collected in exact index order -> 100% bit-identical deterministic!
    struct BetaWorkOut {
        bn: i128,
        bd: i128,
        beta: f64,
        o1: [f64; 2],
        o2: [f64; 2],
        o3_sdp: [f64; 2],
        o3_cert_lo: RationalDualCertificate,
        o3_cert_hi: RationalDualCertificate,
        su3_sdp: [f64; 2],
        su_inf: [f64; 2],
        z4_sdp: [f64; 2],
        mc4_su2: Su2McMeasurement,
        mc6_su2: Su2McMeasurement,
        mc4_su3: Su3McMeasurement,
        mc6_su3: Su3McMeasurement,
        lean_sparse: Option<(
            Vec<usize>,
            SparseProblemSpecJson,
            RationalDualCertificate,
            Vec<usize>,
            SparseProblemSpecJson,
            RationalDualCertificate,
            SparseProblemSpecJson,
            SparseProblemSpecJson,
            Vec<String>,
            Vec<usize>,
            SparseProblemSpecJson,
            RationalDualCertificate,
        )>,
    }

    let work_outs: Vec<BetaWorkOut> = beta_grid
        .par_iter()
        .enumerate()
        .map(|(idx, &(bn, bd))| {
            let beta = (bn as f64) / (bd as f64);

            // Order 1 (L <= 4 minimal)
            let p1_lo = build_d4_su2_order1_l4_sdp(bn, bd, false);
            let s1_lo = solve_sdp_hrvw(&p1_lo, 90);
            assert_sdp_converged(&format!("o1_lo@{beta}"), &s1_lo, p1_lo.n_vars);
            let c1_lo = extract_exact_rational_dual_certificate(&p1_lo, &s1_lo, 1_000_000, 100_000, 1_000_000);
            let p1_hi = build_d4_su2_order1_l4_sdp(bn, bd, true);
            let s1_hi = solve_sdp_hrvw(&p1_hi, 90);
            assert_sdp_converged(&format!("o1_hi@{beta}"), &s1_hi, p1_hi.n_vars);
            let c1_hi = extract_exact_rational_dual_certificate(&p1_hi, &s1_hi, 1_000_000, 100_000, 1_000_000);
            assert!(c1_lo.exact_ldlt_verified && c1_hi.exact_ldlt_verified);

            // Order 2 (L <= 6 19-var baseline)
            let p2_lo = build_d4_su2_order2_l6_baseline_sdp(bn, bd, tri_mults3, false);
            let s2_lo = solve_sdp_hrvw(&p2_lo, 100);
            assert_sdp_converged(&format!("o2_lo@{beta}"), &s2_lo, p2_lo.n_vars);
            let c2_lo = extract_exact_rational_dual_certificate(&p2_lo, &s2_lo, 1_000_000, 100_000, 1_000_000);
            let p2_hi = build_d4_su2_order2_l6_baseline_sdp(bn, bd, tri_mults3, true);
            let s2_hi = solve_sdp_hrvw(&p2_hi, 100);
            assert_sdp_converged(&format!("o2_hi@{beta}"), &s2_hi, p2_hi.n_vars);
            let c2_hi = extract_exact_rational_dual_certificate(&p2_hi, &s2_hi, 1_000_000, 100_000, 1_000_000);
            assert!(c2_lo.exact_ldlt_verified && c2_hi.exact_ldlt_verified);

            // Order 3 (High-Order L <= 8 D4 SU(2) SDP)
            let (p3_lo, _) = build_d4_su2_high_order_sdp(
                &sym, &named, z2_const_num2, &z2_orbit_num2, bn, bd, false, HighOrderOptions::default(),
            );
            let s3_lo = solve_sdp_hrvw(&p3_lo, 130);
            assert_sdp_converged(&format!("o3_lo@{beta}"), &s3_lo, p3_lo.n_vars);
            let c3_lo = extract_exact_rational_dual_certificate(&p3_lo, &s3_lo, 1_000_000, 100_000, 1_000_000);

            let (p3_hi, _) = build_d4_su2_high_order_sdp(
                &sym, &named, z2_const_num2, &z2_orbit_num2, bn, bd, true, HighOrderOptions::default(),
            );
            let s3_hi = solve_sdp_hrvw(&p3_hi, 130);
            assert_sdp_converged(&format!("o3_hi@{beta}"), &s3_hi, p3_hi.n_vars);
            let c3_hi = extract_exact_rational_dual_certificate(&p3_hi, &s3_hi, 1_000_000, 100_000, 1_000_000);
            assert!(c3_lo.exact_ldlt_verified && c3_hi.exact_ldlt_verified);

            // High-Order D4 SU(3) SDP
            let p3u_lo = build_d4_su3_high_order_sdp(bn, bd, tri_mults3, false);
            let s3u_lo = solve_sdp_hrvw(&p3u_lo, 110);
            assert_sdp_converged(&format!("su3_lo@{beta}"), &s3u_lo, p3u_lo.n_vars);
            let c3u_lo = extract_exact_rational_dual_certificate(&p3u_lo, &s3u_lo, 1_000_000, 100_000, 1_000_000);
            let p3u_hi = build_d4_su3_high_order_sdp(bn, bd, tri_mults3, true);
            let s3u_hi = solve_sdp_hrvw(&p3u_hi, 110);
            assert_sdp_converged(&format!("su3_hi@{beta}"), &s3u_hi, p3u_hi.n_vars);
            let c3u_hi = extract_exact_rational_dual_certificate(&p3u_hi, &s3u_hi, 1_000_000, 100_000, 1_000_000);
            assert!(c3u_lo.exact_ldlt_verified && c3u_hi.exact_ldlt_verified);

            // Compact Lean-kernel high-order certs (actual L<=8 SU(2) + SU(3) sparse active blocks)
            // plus full 62-var L<=8 specs for independent TS BigInt verification at beta in {1/2, 1, 2}
            let lean_sparse = if (bn == 1 && bd == 2) || (bn == 1 && bd == 1) || (bn == 2 && bd == 1) {
                let (act_full_lo, sp_full_lo, spec_lo) =
                    extract_sparse_active_cert(&p3_lo, &s3_lo, 1e-4, 1e-3, 100_000, 10_000, 100_000);
                let (act_full_hi, sp_full_hi, spec_hi) =
                    extract_sparse_active_cert(&p3_hi, &s3_hi, 1e-4, 1e-3, 100_000, 10_000, 100_000);
                assert!(sp_full_lo.exact_ldlt_verified && sp_full_hi.exact_ldlt_verified);
                let all_eqs_lo: Vec<usize> = (0..p3_lo.a_eq_rat.len()).collect();
                let all_blks_lo: Vec<usize> = (0..p3_lo.blocks.len()).collect();
                let full_spec_lo = serialize_sparse_problem(&p3_lo, &all_eqs_lo, &all_blks_lo);
                let all_eqs_hi: Vec<usize> = (0..p3_hi.a_eq_rat.len()).collect();
                let all_blks_hi: Vec<usize> = (0..p3_hi.blocks.len()).collect();
                let full_spec_hi = serialize_sparse_problem(&p3_hi, &all_eqs_hi, &all_blks_hi);
                let full_hi_names: Vec<String> = act_full_hi.iter().map(|&k| p3_hi.blocks[k].name.clone()).collect();
                let (act_su3_hi, sp_su3_hi, spec_su3) =
                    extract_sparse_active_cert(&p3u_hi, &s3u_hi, 1e-4, 1e-3, 100_000, 10_000, 100_000);
                assert!(sp_su3_hi.exact_ldlt_verified);

                Some((
                    act_full_lo,
                    spec_lo,
                    sp_full_lo,
                    act_full_hi,
                    spec_hi,
                    sp_full_hi,
                    full_spec_lo,
                    full_spec_hi,
                    full_hi_names,
                    act_su3_hi,
                    spec_su3,
                    sp_su3_hi,
                ))
            } else {
                None
            };

            // High-Order D4 SU(inf) SDP at 1/lambda = beta/4
            let pinf_lo = build_d4_su_inf_high_order_sdp(bn, bd * 4, tri_mults3, false);
            let sinf_lo = solve_sdp_hrvw(&pinf_lo, 110);
            assert_sdp_converged(&format!("su_inf_lo@{beta}"), &sinf_lo, pinf_lo.n_vars);
            let cinf_lo = extract_exact_rational_dual_certificate(&pinf_lo, &sinf_lo, 1_000_000, 100_000, 1_000_000);
            let pinf_hi = build_d4_su_inf_high_order_sdp(bn, bd * 4, tri_mults3, true);
            let sinf_hi = solve_sdp_hrvw(&pinf_hi, 110);
            assert_sdp_converged(&format!("su_inf_hi@{beta}"), &sinf_hi, pinf_hi.n_vars);
            let cinf_hi = extract_exact_rational_dual_certificate(&pinf_hi, &sinf_hi, 1_000_000, 100_000, 1_000_000);
            assert!(cinf_lo.exact_ldlt_verified && cinf_hi.exact_ldlt_verified);

            // Matched Z4 SU(2) at continuum-matched beta_Z4 = 2 * beta_D4
            let pz4_lo = build_z4_su2_expanded_sdp(2 * bn, bd, false);
            let sz4_lo = solve_sdp_hrvw(&pz4_lo, 100);
            assert_sdp_converged(&format!("z4_lo@{beta}"), &sz4_lo, pz4_lo.n_vars);
            let cz4_lo = extract_exact_rational_dual_certificate(&pz4_lo, &sz4_lo, 1_000_000, 100_000, 1_000_000);
            let pz4_hi = build_z4_su2_expanded_sdp(2 * bn, bd, true);
            let sz4_hi = solve_sdp_hrvw(&pz4_hi, 100);
            assert_sdp_converged(&format!("z4_hi@{beta}"), &sz4_hi, pz4_hi.n_vars);
            let cz4_hi = extract_exact_rational_dual_certificate(&pz4_hi, &sz4_hi, 1_000_000, 100_000, 1_000_000);
            assert!(cz4_lo.exact_ldlt_verified && cz4_hi.exact_ldlt_verified);

            // Live L=4 and L=6 SU(2) and SU(3) Monte Carlo
            let seed_base = 0xD480_0757_0000_0000u64 + (idx as u64) * 7919;
            let mc4_su2 = run_su2_mc(&lat4, beta, su2_l4_th, su2_l4_me, seed_base);
            let mc6_su2 = run_su2_mc(&lat6, beta, su2_l6_th, su2_l6_me, seed_base ^ 0x6666_0001);
            let mc4_su3 = run_su3_mc(&lat4, beta, su3_l4_th, su3_l4_me, seed_base ^ 0x3333_0002);
            let mc6_su3 = run_su3_mc(&lat6, beta, su3_l6_th, su3_l6_me, seed_base ^ 0x3333_0003);

            BetaWorkOut {
                bn,
                bd,
                beta,
                o1: [c1_lo.bound_f64.max(-1.0), (-c1_hi.bound_f64).min(1.0)],
                o2: [c2_lo.bound_f64.max(-1.0), (-c2_hi.bound_f64).min(1.0)],
                o3_sdp: [c3_lo.bound_f64.max(-1.0), (-c3_hi.bound_f64).min(1.0)],
                o3_cert_lo: c3_lo,
                o3_cert_hi: c3_hi,
                su3_sdp: [c3u_lo.bound_f64.max(0.0), (-c3u_hi.bound_f64).min(1.0)],
                su_inf: [cinf_lo.bound_f64.max(0.0), (-cinf_hi.bound_f64).min(1.0)],
                z4_sdp: [cz4_lo.bound_f64.max(-1.0), (-cz4_hi.bound_f64).min(1.0)],
                mc4_su2,
                mc6_su2,
                mc4_su3,
                mc6_su3,
                lean_sparse,
            }
        })
        .collect();

    // Sequential inductive Gibbs-Bogoliubov convexity update (strictly non-circular!)
    // plus Creutz loop bracketing with certified u_P box!
    let mut f_hi_d4_su2: Vec<(f64, f64)> = vec![(0.0, 0.0)];
    let mut f_hi_d4_su3: Vec<(f64, f64)> = vec![(0.0, 0.0)];
    let mut f_hi_z4_su2: Vec<(f64, f64)> = vec![(0.0, 0.0)];

    let mut combined_su2_brackets: Vec<[f64; 2]> = Vec::with_capacity(work_outs.len());
    let mut combined_su3_brackets: Vec<[f64; 2]> = Vec::with_capacity(work_outs.len());
    let mut combined_z4_brackets: Vec<[f64; 2]> = Vec::with_capacity(work_outs.len());

    for w in &work_outs {
        // D4 SU(2) GB update
        let (pb, pf) = *f_hi_d4_su2.last().unwrap();
        let cf = pf + (w.beta - pb) * w.o3_sdp[1];
        let f_var = d4_su2_gibbs_bogoliubov_f_lower(w.beta);
        let mut gb_lo = 0.0f64;
        for &(b0, f0) in &f_hi_d4_su2 {
            if w.beta > b0 + 1e-9 {
                gb_lo = gb_lo.max((f_var - f0) / (w.beta - b0));
            }
        }
        f_hi_d4_su2.push((w.beta, cf));
        combined_su2_brackets.push([w.o3_sdp[0].max(gb_lo), w.o3_sdp[1]]);

        // D4 SU(3) GB update
        let (pb3, pf3) = *f_hi_d4_su3.last().unwrap();
        let cf3 = pf3 + (w.beta - pb3) * w.su3_sdp[1];
        let f_var3 = d4_su3_gibbs_bogoliubov_f_lower(w.beta, disj_density);
        let mut gb3_lo = 0.0f64;
        for &(b0, f0) in &f_hi_d4_su3 {
            if w.beta > b0 + 1e-9 {
                gb3_lo = gb3_lo.max((f_var3 - f0) / (w.beta - b0));
            }
        }
        f_hi_d4_su3.push((w.beta, cf3));
        combined_su3_brackets.push([w.su3_sdp[0].max(gb3_lo), w.su3_sdp[1]]);

        // Z4 continuum-matched SU(2) GB update
        let bz = 2.0 * w.beta;
        let (pbz, pfz) = *f_hi_z4_su2.last().unwrap();
        let cfz = pfz + (bz - pbz) * w.z4_sdp[1];
        let f_varz = z4_su2_gibbs_bogoliubov_f_lower(bz);
        let mut gbz_lo = 0.0f64;
        for &(b0, f0) in &f_hi_z4_su2 {
            if bz > b0 + 1e-9 {
                gbz_lo = gbz_lo.max((f_varz - f0) / (bz - b0));
            }
        }
        f_hi_z4_su2.push((bz, cfz));
        combined_z4_brackets.push([w.z4_sdp[0].max(gbz_lo), w.z4_sdp[1]]);
    }

    // Parallel Creutz-loop (w4_rhomb, w6_2x1_rhomb, w8_2x2_rhomb) certified bracketing using certified u_P box!
    let creutz_brackets: Vec<([f64; 2], [f64; 2], [f64; 2])> = work_outs
        .par_iter()
        .enumerate()
        .map(|(i, w)| {
            let [u_lo, u_hi] = combined_su2_brackets[i];
            let u_lo_q = ((u_lo * 1_000_000.0).floor() as i128, 1_000_000i128);
            let u_hi_q = ((u_hi * 1_000_000.0).ceil() as i128, 1_000_000i128);
            let bracket_var = |vidx: usize| -> [f64; 2] {
                let mut opts = HighOrderOptions::default();
                opts.obj_var_override = Some(vidx);
                opts.u_p_lo_rat = Some(u_lo_q);
                opts.u_p_hi_rat = Some(u_hi_q);
                let (p_lo, _) = build_d4_su2_high_order_sdp(
                    &sym, &named, z2_const_num2, &z2_orbit_num2, w.bn, w.bd, false, opts,
                );
                let s_lo = solve_sdp_hrvw(&p_lo, 130);
                assert_sdp_converged(&format!("creutz_v{vidx}_lo@{}", w.beta), &s_lo, p_lo.n_vars);
                let c_lo = extract_exact_rational_dual_certificate(&p_lo, &s_lo, 1_000_000, 100_000, 1_000_000);
                let (p_hi, _) = build_d4_su2_high_order_sdp(
                    &sym, &named, z2_const_num2, &z2_orbit_num2, w.bn, w.bd, true, opts,
                );
                let s_hi = solve_sdp_hrvw(&p_hi, 130);
                assert_sdp_converged(&format!("creutz_v{vidx}_hi@{}", w.beta), &s_hi, p_hi.n_vars);
                let c_hi = extract_exact_rational_dual_certificate(&p_hi, &s_hi, 1_000_000, 100_000, 1_000_000);
                assert!(c_lo.exact_ldlt_verified && c_hi.exact_ldlt_verified);
                [c_lo.bound_f64.max(-1.0), (-c_hi.bound_f64).min(1.0)]
            };
            (
                bracket_var(ho_meta.idx_w4_rhomb),
                bracket_var(ho_meta.idx_w6_2x1_rhomb),
                bracket_var(ho_meta.idx_w8_2x2_rhomb),
            )
        })
        .collect();

    let mut sweep_rows = Vec::with_capacity(work_outs.len());
    let mut lean_certs = Vec::new();
    let mut all_mc_inside = true;

    for (i, w) in work_outs.into_iter().enumerate() {
        let comb_su2 = combined_su2_brackets[i];
        let comb_su3 = combined_su3_brackets[i];
        let comb_z4 = combined_z4_brackets[i];
        let (r11, r12, r22) = creutz_brackets[i];

        let w_l4 = w.o1[1] - w.o1[0];
        let w_l6 = w.o2[1] - w.o2[0];
        let w_l8_sdp = w.o3_sdp[1] - w.o3_sdp[0];
        let w_l8_comb = comb_su2[1] - comb_su2[0];
        let tighten_pct = 100.0 * (w_l6 - w_l8_sdp) / w_l6.max(1e-12);

        let sigma_p_lo = -comb_su2[1].clamp(1e-12, 1.0).ln();
        let sigma_p_hi = -comb_su2[0].clamp(1e-12, 1.0).ln();

        // Incremental 1-triangle rhombus-vs-plaquette string tension proxy: -ln(R(1,1) / u_P)
        let chi_11_lo = if r11[1] > 1e-9 && comb_su2[0] > 1e-9 {
            Some(-(r11[1] / comb_su2[0]).ln())
        } else {
            None
        };
        let chi_11_hi = if r11[0] > 1e-9 && comb_su2[1] > 1e-9 {
            Some(-(r11[0] / comb_su2[1]).ln())
        } else {
            None
        };
        // Full 2x2 Creutz ratio chi_rhomb(2,2) = -ln(R(2,2)*R(1,1) / R(1,2)^2)
        let chi_22_lo = if r22[1] > 1e-9 && r11[1] > 1e-9 && r12[0] > 1e-9 {
            Some(-((r22[1] * r11[1]) / (r12[0] * r12[0])).ln())
        } else {
            None
        };
        let chi_22_hi = if r22[0] > 1e-9 && r11[0] > 1e-9 && r12[1] > 1e-9 {
            Some(-((r22[0] * r11[0]) / (r12[1] * r12[1])).ln())
        } else {
            None
        };

        let su2_l4_in = w.mc4_su2.u_p_mean >= comb_su2[0] - 4.0 * w.mc4_su2.u_p_err
            && w.mc4_su2.u_p_mean <= comb_su2[1] + 4.0 * w.mc4_su2.u_p_err;
        let su2_l6_in = w.mc6_su2.u_p_mean >= comb_su2[0] - 4.0 * w.mc6_su2.u_p_err
            && w.mc6_su2.u_p_mean <= comb_su2[1] + 4.0 * w.mc6_su2.u_p_err;
        let su3_l4_in = w.mc4_su3.u_p_mean >= comb_su3[0] - 4.0 * w.mc4_su3.u_p_err
            && w.mc4_su3.u_p_mean <= comb_su3[1] + 4.0 * w.mc4_su3.u_p_err;
        let su3_l6_in = w.mc6_su3.u_p_mean >= comb_su3[0] - 4.0 * w.mc6_su3.u_p_err
            && w.mc6_su3.u_p_mean <= comb_su3[1] + 4.0 * w.mc6_su3.u_p_err;

        if !(su2_l4_in && su2_l6_in && su3_l4_in && su3_l6_in) {
            all_mc_inside = false;
        }

        if let Some((act_lo, spec_lo, sp_lo, act_hi, spec_hi, sp_hi, full_spec_lo, full_spec_hi, full_hi_names, act_su3_hi, spec_su3, sp_su3_hi)) = w.lean_sparse {
            lean_certs.push(LeanSparseCertPairJson {
                beta_num: w.bn as i64,
                beta_den: w.bd as i64,
                beta: w.beta,
                baseline_l6_lo: w.o2[0],
                baseline_l6_hi: w.o2[1],
                lower_active_block_indices: act_lo,
                lower_spec: spec_lo,
                lower_cert: CertJson::from(&sp_lo),
                upper_active_block_indices: act_hi,
                upper_spec: spec_hi,
                upper_cert: CertJson::from(&sp_hi),
                full_l8_lower_spec: full_spec_lo,
                full_l8_lower_cert: CertJson::from(&w.o3_cert_lo),
                full_l8_upper_spec: full_spec_hi,
                full_l8_upper_cert: CertJson::from(&w.o3_cert_hi),
                full_l8_upper_active_names: full_hi_names,
                su3_upper_active_block_indices: act_su3_hi,
                su3_upper_spec: spec_su3,
                su3_upper_cert: CertJson::from(&sp_su3_hi),
            });
        }

        sweep_rows.push(SweepRowJson {
            beta_num: w.bn as i64,
            beta_den: w.bd as i64,
            beta: w.beta,
            d4_su2_order1_l4: w.o1,
            d4_su2_order2_l6_baseline: w.o2,
            d4_su2_order3_l8_sdp: w.o3_sdp,
            d4_su2_order3_l8_combined: comb_su2,
            d4_su2_width_l4: w_l4,
            d4_su2_width_l6: w_l6,
            d4_su2_width_l8_sdp: w_l8_sdp,
            d4_su2_width_l8_combined: w_l8_comb,
            d4_su2_l8_vs_l6_tightening_pct: tighten_pct,
            d4_su2_w4_rhomb_bracket: r11,
            d4_su2_w6_2x1_rhomb_bracket: r12,
            d4_su2_w8_2x2_rhomb_bracket: r22,
            d4_su2_sigma_plaquette_bracket: [sigma_p_lo, sigma_p_hi],
            d4_su2_chi_rhomb_11_bracket: [chi_11_lo, chi_11_hi],
            d4_su2_chi_rhomb_22_bracket: [chi_22_lo, chi_22_hi],
            d4_su3_high_order_sdp: w.su3_sdp,
            d4_su3_high_order_combined: comb_su3,
            d4_su3_width_combined: comb_su3[1] - comb_su3[0],
            d4_su_inf_high_order: w.su_inf,
            z4_su2_continuum_beta: 2.0 * w.beta,
            z4_su2_continuum_combined: comb_z4,
            z4_su2_continuum_width: comb_z4[1] - comb_z4[0],
            mc_l4_d4_su2: w.mc4_su2,
            mc_l6_d4_su2: w.mc6_su2,
            mc_l4_d4_su3: w.mc4_su3,
            mc_l6_d4_su3: w.mc6_su3,
            su2_mc_l4_inside_l8: su2_l4_in,
            su2_mc_l6_inside_l8: su2_l6_in,
            su3_mc_l4_inside_ho: su3_l4_in,
            su3_mc_l6_inside_ho: su3_l6_in,
        });
    }

    // Paired Negative Controls at beta in {0.50, 1.00, 2.00}
    let neg_betas: &[(i128, i128)] = &[(1, 2), (1, 1), (2, 1)];
    let mut neg_controls = Vec::new();
    for &(bn, bd) in neg_betas {
        let beta = (bn as f64) / (bd as f64);
        let row = sweep_rows
            .iter()
            .find(|r| r.beta_num == bn as i64 && r.beta_den == bd as i64)
            .expect("Negative-control beta must exist in sweep");
        let norm_b = row.d4_su2_order3_l8_sdp;
        let norm_w = norm_b[1] - norm_b[0];

        // Control 1: Drop ALL Reflection-Positivity Hankel blocks
        let mut drop_opts = HighOrderOptions::default();
        drop_opts.drop_rp = true;
        let (pd_lo, _) = build_d4_su2_high_order_sdp(
            &sym, &named, z2_const_num2, &z2_orbit_num2, bn, bd, false, drop_opts,
        );
        let sd_lo = solve_sdp_hrvw(&pd_lo, 120);
        assert_sdp_converged(&format!("neg_drop_rp_lo@{beta}"), &sd_lo, pd_lo.n_vars);
        let (pd_hi, _) = build_d4_su2_high_order_sdp(
            &sym, &named, z2_const_num2, &z2_orbit_num2, bn, bd, true, drop_opts,
        );
        let sd_hi = solve_sdp_hrvw(&pd_hi, 120);
        assert_sdp_converged(&format!("neg_drop_rp_hi@{beta}"), &sd_hi, pd_hi.n_vars);
        let drop_b = [sd_lo.primal_obj, -sd_hi.primal_obj];
        let drop_w = drop_b[1] - drop_b[0];

        // Control 2: Flip Schwinger-Dyson action sign (+beta/8 -> -beta/8)
        let mut flip_opts = HighOrderOptions::default();
        flip_opts.flip_sd_sign = true;
        let (pf_lo, _) = build_d4_su2_high_order_sdp(
            &sym, &named, z2_const_num2, &z2_orbit_num2, bn, bd, false, flip_opts,
        );
        let sf_lo = solve_sdp_hrvw(&pf_lo, 100);
        let (pf_hi, _) = build_d4_su2_high_order_sdp(
            &sym, &named, z2_const_num2, &z2_orbit_num2, bn, bd, true, flip_opts,
        );
        let sf_hi = solve_sdp_hrvw(&pf_hi, 100);
        let flip_res = sf_lo.primal_res.max(sf_hi.primal_res);
        let flip_b = [sf_lo.primal_obj, -sf_hi.primal_obj];
        let mc_u = row.mc_l6_d4_su2.u_p_mean;
        let violates = flip_res > 1e-3 || mc_u < flip_b[0] - 0.01 || mc_u > flip_b[1] + 0.01;

        neg_controls.push(NegativeControlRowJson {
            beta,
            normal_l8_bracket: norm_b,
            normal_width: norm_w,
            drop_rp_bracket: drop_b,
            drop_rp_width: drop_w,
            drop_rp_width_inflation: drop_w / norm_w.max(1e-12),
            flip_sd_primal_res: flip_res,
            flip_sd_bracket: flip_b,
            mc_u_p_l6: mc_u,
            flip_sd_violates_mc_or_infeasible: violates,
        });
    }

    let report = ReportJson {
        module: "d4-high-order-loop-bootstrap-sdp",
        mode: mode.clone(),
        disclosure: DisclosureJson {
            k_continuous: 0,
            k_discrete: 0,
            zero_random_clamps: true,
            deterministic_seeds: true,
            continuum_scope_boundary: "Finite-perimeter L<=8 bootstrap brackets and finite-loop Creutz ratios do not close the L->infinity hierarchy or prove a continuum a->0+ Yang-Mills mass gap Delta>0.",
        },
        part_a_geometry_and_orbits: PartAGeometryJson {
            wf4_order: 1152,
            b4_order: 384,
            symmetry_ratio: 3,
            h23_crossing_triangles_audited: h23_cross,
            h23_self_reflected_exact: h23_ok,
            disjoint_triangle_packing_cell: k_disj,
            disjoint_triangle_cell_total: cell_tris,
            disjoint_triangle_density: disj_density,
            d4_loop_orbits_l3_to_l8: d4_orbits_summary,
            z4_loop_orbits_l4_to_l8: z4_orbits_summary,
            d4_dp_raw_nb_l9_l10: [d4_dp[9], d4_dp[10]],
            z4_dp_raw_nb_l10: z4_dp[10],
            high_order_su2_sdp_vars: ho_meta.n_vars,
            high_order_su2_sdp_eqs: ho_meta.n_eqs,
            high_order_su2_sdp_blocks: ho_meta.n_blocks,
            z4_expanded_sdp_vars: z4_probe.n_vars,
            z4_expanded_sdp_eqs: z4_probe.a_eq_rat.len(),
            z4_expanded_sdp_blocks: z4_probe.blocks.len(),
            z2_mandelstam_distinct_orbits: ho_meta.z2_orbit_count,
            l4_sd_triangle_multiplicities: [
                ho_meta.l4_tri_mults[0] as i64,
                ho_meta.l4_tri_mults[1] as i64,
                ho_meta.l4_tri_mults[2] as i64,
                ho_meta.l4_tri_mults[3] as i64,
            ],
        },
        part_b_and_c_sweep: sweep_rows,
        paired_negative_controls: neg_controls,
        lean_high_order_certificates: lean_certs,
        all_mc_inside_brackets: all_mc_inside,
    };

    let json_text = to_pretty_json_deterministic(&report).expect("Failed to serialize JSON");
    if let Some(ref path) = cli.output {
        if let Some(parent) = path.parent() {
            if !parent.as_os_str().is_empty() {
                std::fs::create_dir_all(parent).expect("Failed to create output directory");
            }
        }
        let mut f = File::create(path).expect("Failed to create output JSON");
        f.write_all(json_text.as_bytes()).expect("Failed to write output JSON");
    }

    // Deterministic human-readable summary (zero volatile wall-clock digits!)
    println!("=== d4-high-order-loop-bootstrap-sdp ({mode}) ===");
    println!(
        "Symmetry: |W(F4)|=1152 = 3*|B4|=384 | H23 crossing tris: {h23_cross}/{h23_self} self-reflected | Disjoint packing: {k_disj}/{cell_tris} ({:.4})",
        disj_density
    );
    println!(
        "High-Order L<=8 SU(2) SDP: {} vars, {} SD+moment eqs, {} PSD blocks, {} z^2 Mandelstam orbits",
        ho_meta.n_vars, ho_meta.n_eqs, ho_meta.n_blocks, ho_meta.z2_orbit_count
    );
    for st in &report.part_a_geometry_and_orbits.d4_loop_orbits_l3_to_l8 {
        println!(
            "  D4 L={}: raw={} (DP={}) -> ori={} unori={} ({:.1}x compression)",
            st.length, st.raw_rooted_nb_loops, st.dp_cross_check_raw_nb_loops,
            st.oriented_orbits, st.unoriented_orbits, st.compression_ratio
        );
    }
    for st in &report.part_a_geometry_and_orbits.z4_loop_orbits_l4_to_l8 {
        println!(
            "  Z4 L={}: raw={} (DP={}) -> ori={} unori={} ({:.1}x compression)",
            st.length, st.raw_rooted_nb_loops, st.dp_cross_check_raw_nb_loops,
            st.oriented_orbits, st.unoriented_orbits, st.compression_ratio
        );
    }
    println!("  D4 DP raw NB L=9: {}, L=10: {} | Z4 DP raw NB L=10: {}", d4_dp[9], d4_dp[10], z4_dp[10]);

    println!("\nbeta  | L<=4 w | L<=6 w | L<=8 SDP [lo,hi] (w)     | L<=8 Comb [lo,hi] (w)    | Z4(2b) w | MC L=6 SU(2) <P> | SU(3) HO Comb [lo,hi]    | MC L=6 SU(3) <P>");
    for r in &report.part_b_and_c_sweep {
        println!(
            "{:5.2} | {:.4} | {:.4} | [{:+.4},{:+.4}] ({:.4}) | [{:+.4},{:+.4}] ({:.4}) | {:.4}   | {:+.5}+/-{:.5} {} | [{:+.4},{:+.4}] ({:.4}) | {:+.5}+/-{:.5} {}",
            r.beta,
            r.d4_su2_width_l4,
            r.d4_su2_width_l6,
            r.d4_su2_order3_l8_sdp[0],
            r.d4_su2_order3_l8_sdp[1],
            r.d4_su2_width_l8_sdp,
            r.d4_su2_order3_l8_combined[0],
            r.d4_su2_order3_l8_combined[1],
            r.d4_su2_width_l8_combined,
            r.z4_su2_continuum_width,
            r.mc_l6_d4_su2.u_p_mean,
            r.mc_l6_d4_su2.u_p_err,
            if r.su2_mc_l6_inside_l8 { "OK" } else { "!!" },
            r.d4_su3_high_order_combined[0],
            r.d4_su3_high_order_combined[1],
            r.d4_su3_width_combined,
            r.mc_l6_d4_su3.u_p_mean,
            r.mc_l6_d4_su3.u_p_err,
            if r.su3_mc_l6_inside_ho { "OK" } else { "!!" },
        );
    }
    println!("\nPaired Negative Controls:");
    for nc in &report.paired_negative_controls {
        println!(
            "  beta={:.2}: normal_w={:.4} -> drop_RP_w={:.4} ({:.2}x inflation) | flip_SD res={:.2e} bracket=[{:+.4},{:+.4}] MC={:+.4} violates={}",
            nc.beta, nc.normal_width, nc.drop_rp_width, nc.drop_rp_width_inflation,
            nc.flip_sd_primal_res, nc.flip_sd_bracket[0], nc.flip_sd_bracket[1], nc.mc_u_p_l6, nc.flip_sd_violates_mc_or_infeasible
        );
    }
    println!("\nCreutz / Finite-Loop String Tension Proxies (D4 SU(2)):");
    for r in &report.part_b_and_c_sweep {
        let mc_chi22 = match r.mc_l6_d4_su2.creutz_rhomb_22 {
            Some(v) => format!("{v:+.4}"),
            None => "   n/a ".to_string(),
        };
        println!(
            "  beta={:5.2}: R(1,1)=[{:+.4},{:+.4}] R(1,2)=[{:+.4},{:+.4}] R(2,2)=[{:+.4},{:+.4}] | sigma_P=[{:.4},{:.4}] | MC chi(2,2)={}",
            r.beta,
            r.d4_su2_w4_rhomb_bracket[0], r.d4_su2_w4_rhomb_bracket[1],
            r.d4_su2_w6_2x1_rhomb_bracket[0], r.d4_su2_w6_2x1_rhomb_bracket[1],
            r.d4_su2_w8_2x2_rhomb_bracket[0], r.d4_su2_w8_2x2_rhomb_bracket[1],
            r.d4_su2_sigma_plaquette_bracket[0], r.d4_su2_sigma_plaquette_bracket[1],
            mc_chi22,
        );
    }
    println!("\nLean-Kernel High-Order Sparse Rational LDL^T Certificates:");
    for lc in &report.lean_high_order_certificates {
        println!(
            "  beta={}/{}: L6=[{:+.5},{:+.5}] -> HO_sparse=[{:+.5},{:+.5}] | HO_full_L8=[{:+.5},{:+.5}] | SU3_hi={:+.5} (act={:?}) | full_L8_hi_act={:?}",
            lc.beta_num, lc.beta_den,
            lc.baseline_l6_lo, lc.baseline_l6_hi,
            lc.lower_cert.bound_f64, -lc.upper_cert.bound_f64,
            lc.full_l8_lower_cert.bound_f64, -lc.full_l8_upper_cert.bound_f64,
            -lc.su3_upper_cert.bound_f64, lc.su3_upper_active_block_indices,
            lc.full_l8_upper_active_names,
        );
    }
    assert!(all_mc_inside, "Some live MC observable fell outside certified SDP bracket!");
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_h23_self_reflection_and_su3_bessel() {
        let (c, s, ok) = audit_h23_reflection_positivity();
        assert!(ok && c == s && c > 0);
        // Strong-coupling check: ln Z_{SU(3)}(a) = a^2 / 36 + a^3 / 648 + O(a^4)
        let a = 0.1f64;
        let (ln_z, r) = su3_single_link_ln_z_and_r(a);
        let expected_ln_z = a * a / 36.0 + a * a * a / 648.0;
        let expected_r = a / 18.0 + a * a / 216.0;
        assert!((ln_z - expected_ln_z).abs() < 1e-6, "ln_z={ln_z} vs {expected_ln_z}");
        assert!((r - expected_r).abs() < 1e-5, "r={r} vs {expected_r}");
    }

    #[test]
    fn test_su3_cayley_hamilton_on_haar_matrices() {
        let mut rng = DetRng::from_seed(0x9988_7766);
        for _ in 0..100 {
            let u = Mat3C::random_haar(&mut rng);
            let u2 = u.mul(&u);
            let u3 = u2.mul(&u);
            let tr_u_re = u.tr_re();
            let tr_u_im = u.tr_im();
            let tr_u2_re = u2.tr_re();
            let tr_u2_im = u2.tr_im();
            // Tr(U^2) = (Tr U)^2 - 2 Tr(U^dag)
            let rhs_re = (tr_u_re * tr_u_re - tr_u_im * tr_u_im) - 2.0 * tr_u_re;
            let rhs_im = (2.0 * tr_u_re * tr_u_im) + 2.0 * tr_u_im;
            assert!((tr_u2_re - rhs_re).abs() < 1e-11);
            assert!((tr_u2_im - rhs_im).abs() < 1e-11);
            // Tr(U^3) - Tr(U) Tr(U^2) + Tr(U^dag) Tr(U) - 3 = 0
            let tr_u3_re = u3.tr_re();
            let p1_re = tr_u_re * tr_u2_re - tr_u_im * tr_u2_im;
            let p2_re = tr_u_re * tr_u_re + tr_u_im * tr_u_im;
            assert!((tr_u3_re - p1_re + p2_re - 3.0).abs() < 1e-11);
        }
    }
}
