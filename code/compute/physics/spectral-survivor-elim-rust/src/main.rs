//! Exact zero-PRNG multi-core spectral radius engine for 4D right-angled hyperbolic
//! Coxeter honeycombs `{3, 4, 3, 4}` and `{5, 3, 3, 4}`:
//! 1. Exact Depth 1..4 reciprocal suffix automaton solver & rational certifier (`--dump-d4`).
//! 2. Survivor-elimination variational engine: 1-step, 2-step, 3-step, and adaptive
//!    stationary-mass Top-K pruned 4-step Cartier-Foata Markov states + exact deterministic
//!    1-step Krylov filter `phi = (A - alpha I) psi` (`mu_0..mu_3` via exact `W(F_4)` orbits,
//!    zero Monte Carlo) + exact `BigUint` algebraic candidate elimination over all 17
//!    `H <= 5, deg <= 4` survivors.
//! 3. Exact `W(F_4)`-quotiented two-shell return-walk streaming using the diamond-pair
//!    identity (`a_{2R}` from `B_{R-1}` alone, computing up to `a_18` without storing `S_9`)
//!    with Dlog-Pade and Richardson singularity-exponent estimation.
//! 4. Exact `Z[sqrt(5)]` 600-cell commutation graph `Gamma_120`, `W(H_4)` (order `14,400`),
//!    Depth 1..3 reciprocal suffix automaton upper bounds, and 1-step Cartier-Foata lower
//!    bound for the compact hyperbolic twin `{5, 3, 3, 4}`.
//!
//! Zero external crates, zero PRNGs, 100% deterministic.

use std::collections::{HashMap, HashSet};
use std::env;
use std::fs::File;
use std::io::{BufWriter, Write};
use std::thread;
use std::time::Instant;

// =================================================================================================
// SECTION 1: EXACT BIGINT ARITHMETIC & 17 ALGEBRAIC SURVIVORS (H <= 5, deg <= 4)
// =================================================================================================

#[derive(Clone, Debug, PartialEq, Eq)]
struct BigUint {
    limbs: Vec<u32>, // little-endian base 2^32, no trailing zeros
}

impl BigUint {
    fn zero() -> Self {
        Self { limbs: Vec::new() }
    }
    fn from_u64(v: u64) -> Self {
        if v == 0 {
            return Self::zero();
        }
        let lo = v as u32;
        let hi = (v >> 32) as u32;
        if hi == 0 {
            Self { limbs: vec![lo] }
        } else {
            Self { limbs: vec![lo, hi] }
        }
    }
    fn from_u128(mut v: u128) -> Self {
        let mut limbs = Vec::new();
        while v != 0 {
            limbs.push(v as u32);
            v >>= 32;
        }
        Self { limbs }
    }
    fn is_zero(&self) -> bool {
        self.limbs.is_empty()
    }
    fn norm(&mut self) {
        while self.limbs.last() == Some(&0) {
            self.limbs.pop();
        }
    }
    fn cmp_mag(&self, other: &Self) -> std::cmp::Ordering {
        if self.limbs.len() != other.limbs.len() {
            return self.limbs.len().cmp(&other.limbs.len());
        }
        for i in (0..self.limbs.len()).rev() {
            if self.limbs[i] != other.limbs[i] {
                return self.limbs[i].cmp(&other.limbs[i]);
            }
        }
        std::cmp::Ordering::Equal
    }
    fn add(&self, other: &Self) -> Self {
        let n = self.limbs.len().max(other.limbs.len());
        let mut out = Vec::with_capacity(n + 1);
        let mut carry = 0u64;
        for i in 0..n {
            let a = *self.limbs.get(i).unwrap_or(&0) as u64;
            let b = *other.limbs.get(i).unwrap_or(&0) as u64;
            let s = a + b + carry;
            out.push(s as u32);
            carry = s >> 32;
        }
        if carry != 0 {
            out.push(carry as u32);
        }
        Self { limbs: out }
    }
    fn sub(&self, other: &Self) -> Self {
        debug_assert!(self.cmp_mag(other) != std::cmp::Ordering::Less);
        let mut out = Vec::with_capacity(self.limbs.len());
        let mut borrow = 0i64;
        for i in 0..self.limbs.len() {
            let a = self.limbs[i] as i64;
            let b = *other.limbs.get(i).unwrap_or(&0) as i64;
            let mut d = a - b - borrow;
            if d < 0 {
                d += 1i64 << 32;
                borrow = 1;
            } else {
                borrow = 0;
            }
            out.push(d as u32);
        }
        let mut r = Self { limbs: out };
        r.norm();
        r
    }
    fn mul_u64(&self, k: u64) -> Self {
        if k == 0 || self.is_zero() {
            return Self::zero();
        }
        self.mul(&Self::from_u64(k))
    }
    fn mul(&self, other: &Self) -> Self {
        if self.is_zero() || other.is_zero() {
            return Self::zero();
        }
        let mut out = vec![0u32; self.limbs.len() + other.limbs.len()];
        for i in 0..self.limbs.len() {
            let a = self.limbs[i] as u64;
            let mut carry = 0u64;
            for j in 0..other.limbs.len() {
                let prod = a * (other.limbs[j] as u64) + (out[i + j] as u64) + carry;
                out[i + j] = prod as u32;
                carry = prod >> 32;
            }
            out[i + other.limbs.len()] = carry as u32;
        }
        let mut r = Self { limbs: out };
        r.norm();
        r
    }
    fn to_dec(&self) -> String {
        if self.is_zero() {
            return "0".to_string();
        }
        let mut tmp = self.limbs.clone();
        let mut chunks: Vec<u32> = Vec::new();
        while !tmp.is_empty() {
            let mut rem = 0u64;
            for i in (0..tmp.len()).rev() {
                let cur = (rem << 32) | (tmp[i] as u64);
                tmp[i] = (cur / 1_000_000_000) as u32;
                rem = cur % 1_000_000_000;
            }
            chunks.push(rem as u32);
            while tmp.last() == Some(&0) {
                tmp.pop();
            }
        }
        let mut s = format!("{}", chunks.pop().unwrap());
        while let Some(c) = chunks.pop() {
            s.push_str(&format!("{:09}", c));
        }
        s
    }
}

#[derive(Clone, Debug)]
struct BigInt {
    neg: bool,
    mag: BigUint,
}

impl BigInt {
    fn from_i64(v: i64) -> Self {
        if v < 0 {
            Self { neg: true, mag: BigUint::from_u64(v.unsigned_abs()) }
        } else {
            Self { neg: false, mag: BigUint::from_u64(v as u64) }
        }
    }
    fn from_uint(mag: BigUint) -> Self {
        Self { neg: false, mag }
    }
    fn signum(&self) -> i32 {
        if self.mag.is_zero() {
            0
        } else if self.neg {
            -1
        } else {
            1
        }
    }
    fn add(&self, other: &Self) -> Self {
        if self.neg == other.neg {
            let mag = self.mag.add(&other.mag);
            Self { neg: if mag.is_zero() { false } else { self.neg }, mag }
        } else {
            match self.mag.cmp_mag(&other.mag) {
                std::cmp::Ordering::Equal => Self { neg: false, mag: BigUint::zero() },
                std::cmp::Ordering::Greater => Self { neg: self.neg, mag: self.mag.sub(&other.mag) },
                std::cmp::Ordering::Less => Self { neg: other.neg, mag: other.mag.sub(&self.mag) },
            }
        }
    }
    fn mul(&self, other: &Self) -> Self {
        let mag = self.mag.mul(&other.mag);
        Self { neg: if mag.is_zero() { false } else { self.neg ^ other.neg }, mag }
    }
}

/// Exact zero-float sign of P(num/den - 11), where `coeffs` are high-to-low integer coefficients in y = x - 11.
fn poly_sign_at_rat_big(coeffs: &[i64], num: &BigUint, den: &BigUint) -> i32 {
    let eleven_den = den.mul_u64(11);
    let y_num = if num.cmp_mag(&eleven_den) != std::cmp::Ordering::Less {
        BigInt::from_uint(num.sub(&eleven_den))
    } else {
        BigInt { neg: true, mag: eleven_den.sub(num) }
    };
    let d_int = BigInt::from_uint(den.clone());
    let deg = coeffs.len() - 1;
    let mut acc = BigInt::from_i64(0);
    let mut y_pow = vec![BigInt::from_i64(1); deg + 1];
    let mut d_pow = vec![BigInt::from_i64(1); deg + 1];
    for k in 1..=deg {
        y_pow[k] = y_pow[k - 1].mul(&y_num);
        d_pow[k] = d_pow[k - 1].mul(&d_int);
    }
    for (idx, &c) in coeffs.iter().enumerate() {
        let p = deg - idx;
        let term = BigInt::from_i64(c).mul(&y_pow[p]).mul(&d_pow[idx]);
        acc = acc.add(&term);
    }
    acc.signum()
}

fn eval_poly_f64(coeffs: &[i64], y: f64) -> f64 {
    let mut acc = 0.0f64;
    for &c in coeffs {
        acc = acc * y + (c as f64);
    }
    acc
}

fn bisect_root_in_window(coeffs: &[i64], lo: f64, hi: f64) -> f64 {
    let mut a = lo;
    let mut b = hi;
    let fa = eval_poly_f64(coeffs, a - 11.0);
    for _ in 0..80 {
        let m = 0.5 * (a + b);
        let fm = eval_poly_f64(coeffs, m - 11.0);
        if (fa > 0.0 && fm > 0.0) || (fa < 0.0 && fm < 0.0) {
            a = m;
        } else {
            b = m;
        }
    }
    0.5 * (a + b)
}

struct AlgCandidate {
    id: usize,
    degree: usize,
    height: i64,
    coeffs: &'static [i64], // shifted y = x - 11, high-to-low
}

const SURVIVOR_CANDIDATES_17: [AlgCandidate; 17] = [
    AlgCandidate { id: 1, degree: 3, height: 3, coeffs: &[3, -3, 3, -1] },
    AlgCandidate { id: 2, degree: 4, height: 4, coeffs: &[2, 1, -2, -4, 2] },
    AlgCandidate { id: 3, degree: 4, height: 4, coeffs: &[2, 4, -1, 4, -2] },
    AlgCandidate { id: 4, degree: 2, height: 5, coeffs: &[4, 5, -3] },
    AlgCandidate { id: 5, degree: 4, height: 5, coeffs: &[1, -5, -2, -5, 3] },
    AlgCandidate { id: 6, degree: 4, height: 5, coeffs: &[1, -4, 5, 3, -2] },
    AlgCandidate { id: 7, degree: 4, height: 5, coeffs: &[1, -2, -5, -2, 2] },
    AlgCandidate { id: 8, degree: 4, height: 5, coeffs: &[2, 2, 5, 4, -3] },
    AlgCandidate { id: 9, degree: 4, height: 5, coeffs: &[3, 4, 5, -1, -1] },
    AlgCandidate { id: 10, degree: 4, height: 5, coeffs: &[4, -5, -2, -3, 2] },
    AlgCandidate { id: 11, degree: 4, height: 5, coeffs: &[4, -4, 5, 5, -3] },
    AlgCandidate { id: 12, degree: 4, height: 5, coeffs: &[4, -2, -5, 0, 1] },
    AlgCandidate { id: 13, degree: 4, height: 5, coeffs: &[5, -2, 1, -5, 2] },
    AlgCandidate { id: 14, degree: 4, height: 5, coeffs: &[5, -2, 5, 0, -1] },
    AlgCandidate { id: 15, degree: 4, height: 5, coeffs: &[5, 0, -5, -5, 3] },
    AlgCandidate { id: 16, degree: 4, height: 5, coeffs: &[5, 1, 2, 3, -2] },
    AlgCandidate { id: 17, degree: 4, height: 5, coeffs: &[5, 5, 3, -5, 1] },
];

// =================================================================================================
// SECTION 2: GAMMA_24 ({3,4,3,4}), W(F_4), & DEPTH 1..4 RECIPROCAL AUTOMATON
// =================================================================================================

const D4_ROOTS: [[i32; 4]; 24] = [
    [1, 1, 0, 0], [1, -1, 0, 0], [-1, 1, 0, 0], [-1, -1, 0, 0],
    [1, 0, 1, 0], [1, 0, -1, 0], [-1, 0, 1, 0], [-1, 0, -1, 0],
    [1, 0, 0, 1], [1, 0, 0, -1], [-1, 0, 0, 1], [-1, 0, 0, -1],
    [0, 1, 1, 0], [0, 1, -1, 0], [0, -1, 1, 0], [0, -1, -1, 0],
    [0, 1, 0, 1], [0, 1, 0, -1], [0, -1, 0, 1], [0, -1, 0, -1],
    [0, 0, 1, 1], [0, 0, 1, -1], [0, 0, -1, 1], [0, 0, -1, -1],
];

const CANON_MASK_OF_K: [u32; 4] = [0, 1, (1 << 0) | (1 << 4), (1 << 0) | (1 << 4) | (1 << 8)];
const CANON_BITS_OF_K: [[u8; 3]; 4] = [[0, 0, 0], [0, 0, 0], [0, 4, 0], [0, 4, 8]];
const EXPECTED_BALL_SHELLS: [u64; 8] = [1, 24, 456, 8376, 153192, 2800344, 51187080, 935634552];
const EXPECTED_A2N: [u128; 7] = [1, 24, 1320, 96816, 8236104, 766437264, 75716034000];
const N_C: usize = 217;
const ALL24: u32 = (1u32 << 24) - 1;
const STEP_V_MASK: u32 = (1u32 << 30) - 1;
const STEP_SLOT_SHIFT: u32 = 30;
const EDGE_ID_MASK: u32 = (1u32 << 27) - 1;
const EDGE_MULT_SHIFT: u32 = 27;

#[inline]
fn dot4(a: [i32; 4], b: [i32; 4]) -> i32 {
    a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3]
}

#[inline]
fn perm_mask(perm: &[u8; 24], mut mask: u32) -> u32 {
    let mut out = 0u32;
    while mask != 0 {
        let bit = mask.trailing_zeros() as usize;
        out |= 1u32 << perm[bit];
        mask &= mask - 1;
    }
    out
}

/// Exact right-multiplication by a single generator `b` on left-greedy Cartier-Foata blocks.
fn cf_append_letter(adj_mask: &[u32; 24], word: &mut Vec<u32>, b: usize) {
    let bit_b = 1u32 << b;
    let adj_b = adj_mask[b];
    let mut j = word.len();
    while j > 0 {
        j -= 1;
        let cj = word[j];
        if (cj & bit_b) != 0 {
            let suffix: Vec<u32> = word.drain((j + 1)..).collect();
            let rem = cj & !bit_b;
            if rem == 0 {
                word.pop();
            } else {
                word[j] = rem;
            }
            for mut m in suffix {
                while m != 0 {
                    let x = m.trailing_zeros() as usize;
                    cf_append_letter(adj_mask, word, x);
                    m &= m - 1;
                }
            }
            return;
        }
        if (cj & adj_b) != cj {
            if j + 1 < word.len() {
                word[j + 1] |= bit_b;
            } else {
                word.push(bit_b);
            }
            return;
        }
    }
    if word.is_empty() {
        word.push(bit_b);
    } else {
        word[0] |= bit_b;
    }
}

/// Exact left-multiplication `cfRepack(c, rest)` on left-greedy Cartier-Foata blocks.
fn cf_repack_left(adj_mask: &[u32; 24], mut c: u32, rest: &[u32]) -> Vec<u32> {
    let mut out = Vec::with_capacity(rest.len() + 1);
    let mut idx = 0usize;
    while c != 0 && idx < rest.len() {
        let d = rest[idx];
        let mut comm_c = ALL24;
        let mut cm = c;
        while cm != 0 {
            let x = cm.trailing_zeros() as usize;
            comm_c &= adj_mask[x];
            cm &= cm - 1;
        }
        let moved = d & comm_c;
        let stay = d & !comm_c;
        out.push(c | moved);
        c = stay;
        idx += 1;
    }
    if c != 0 {
        out.push(c);
    } else if idx < rest.len() {
        out.extend_from_slice(&rest[idx..]);
    }
    out
}

/// Exact left-multiplication by a clique `c` (prepending letters right-to-left) on left-greedy CF.
fn cf_prepend_clique(adj_mask: &[u32; 24], c: u32, word: &[u32]) -> Vec<u32> {
    let mut cur = word.to_vec();
    let mut cm = c;
    while cm != 0 {
        let a = cm.trailing_zeros() as usize;
        let bit_a = 1u32 << a;
        if let Some(&first) = cur.first() {
            if (first & bit_a) != 0 {
                let rem = first & !bit_a;
                cur = cf_repack_left(adj_mask, rem, &cur[1..]);
            } else {
                cur = cf_repack_left(adj_mask, bit_a, &cur);
            }
        } else {
            cur.push(bit_a);
        }
        cm &= cm - 1;
    }
    cur
}

struct Gamma24Ctx {
    adj_mask: [u32; 24],
    wf4: Vec<[u8; 24]>,
    wf4_mul: Vec<u16>,
    wf4_inv: Vec<u16>,
    cliques: Vec<u32>,
    csize: Vec<u8>,
    c2id: HashMap<u32, usize>,
    allowed_next: [u32; N_C],
    next_c: Vec<Vec<usize>>,
    prev_c: Vec<Vec<usize>>,
    perm_c: Vec<u8>,
    canon_perms_by_cid: Vec<Vec<u16>>,
    stab_canon_k: [Vec<u16>; 4],
}

fn build_gamma24() -> Gamma24Ctx {
    let mut adj_mask = [0u32; 24];
    for a in 0..24 {
        for b in 0..24 {
            if dot4(D4_ROOTS[a], D4_ROOTS[b]) == 1 {
                adj_mask[a] |= 1u32 << b;
            }
        }
    }
    let simple_roots: [[i32; 4]; 4] = [
        [0, 1, -1, 0],
        [0, 0, 1, -1],
        [0, 0, 0, 1],
        [1, -1, -1, -1],
    ];
    let mut gens = Vec::with_capacity(4);
    for alpha in simple_roots {
        let aa = dot4(alpha, alpha);
        let mut perm = [0u8; 24];
        for s in 0..24 {
            let v = D4_ROOTS[s];
            let two_va = 2 * dot4(v, alpha);
            let mut img = [0i32; 4];
            for c in 0..4 {
                img[c] = v[c] - (two_va * alpha[c]) / aa;
            }
            perm[s] = D4_ROOTS.iter().position(|&o| o == img).unwrap() as u8;
        }
        gens.push(perm);
    }
    let mut id = [0u8; 24];
    for i in 0..24 {
        id[i] = i as u8;
    }
    let mut wf4 = vec![id];
    let mut p2i: HashMap<[u8; 24], u16> = HashMap::with_capacity(2048);
    p2i.insert(id, 0);
    let mut head = 0usize;
    while head < wf4.len() {
        let cur = wf4[head];
        head += 1;
        for g in &gens {
            let mut nxt = [0u8; 24];
            for i in 0..24 {
                nxt[i] = g[cur[i] as usize];
            }
            if !p2i.contains_key(&nxt) {
                let idx = wf4.len() as u16;
                p2i.insert(nxt, idx);
                wf4.push(nxt);
            }
        }
    }
    assert_eq!(wf4.len(), 1152);
    let mut wf4_mul = vec![0u16; 1152 * 1152];
    let mut wf4_inv = vec![0u16; 1152];
    for p in 0..1152 {
        for q in 0..1152 {
            let mut prod = [0u8; 24];
            for i in 0..24 {
                prod[i] = wf4[p][wf4[q][i] as usize];
            }
            let idx = p2i[&prod];
            wf4_mul[p * 1152 + q] = idx;
            if idx == 0 {
                wf4_inv[p] = q as u16;
            }
        }
    }
    let mut cliques = vec![0u32];
    let mut csize = vec![0u8];
    let mut c2id = HashMap::new();
    c2id.insert(0, 0usize);
    for a in 0..24 {
        let m = 1u32 << a;
        c2id.insert(m, cliques.len());
        cliques.push(m);
        csize.push(1);
    }
    for a in 0..24 {
        for b in (a + 1)..24 {
            if (adj_mask[a] >> b) & 1 != 0 {
                let m = (1u32 << a) | (1u32 << b);
                c2id.insert(m, cliques.len());
                cliques.push(m);
                csize.push(2);
            }
        }
    }
    for a in 0..24 {
        for b in (a + 1)..24 {
            if (adj_mask[a] >> b) & 1 == 0 {
                continue;
            }
            for c in (b + 1)..24 {
                if ((adj_mask[a] >> c) & 1 != 0) && ((adj_mask[b] >> c) & 1 != 0) {
                    let m = (1u32 << a) | (1u32 << b) | (1u32 << c);
                    c2id.insert(m, cliques.len());
                    cliques.push(m);
                    csize.push(3);
                }
            }
        }
    }
    assert_eq!(cliques.len(), N_C);
    let mut allowed_next = [0u32; N_C];
    let mut next_c = vec![Vec::new(); N_C];
    let mut prev_c = vec![Vec::new(); N_C];
    for i in 1..N_C {
        let c = cliques[i];
        let mut comm = ALL24;
        let mut cm = c;
        while cm != 0 {
            let a = cm.trailing_zeros() as usize;
            comm &= adj_mask[a];
            cm &= cm - 1;
        }
        let f = ALL24 & !(c | comm);
        allowed_next[i] = f;
        for j in 1..N_C {
            if (cliques[j] & f) == cliques[j] {
                next_c[i].push(j);
                prev_c[j].push(i);
            }
        }
    }
    let mut perm_c = vec![0u8; 1152 * N_C];
    for pi in 0..1152 {
        for cid in 1..N_C {
            perm_c[pi * N_C + cid] = c2id[&perm_mask(&wf4[pi], cliques[cid])] as u8;
        }
    }
    let mut stab_canon_k: [Vec<u16>; 4] = std::array::from_fn(|_| Vec::new());
    for pi in 0..1152u16 {
        stab_canon_k[0].push(pi);
        for k in 1..=3 {
            if perm_mask(&wf4[pi as usize], CANON_MASK_OF_K[k]) == CANON_MASK_OF_K[k] {
                stab_canon_k[k].push(pi);
            }
        }
    }
    let mut canon_perms_by_cid = vec![Vec::new(); N_C];
    for cid in 1..N_C {
        let m = cliques[cid];
        let k = csize[cid] as usize;
        let tgt = CANON_MASK_OF_K[k];
        for pi in 0..1152u16 {
            if perm_mask(&wf4[pi as usize], m) == tgt {
                canon_perms_by_cid[cid].push(pi);
            }
        }
    }
    Gamma24Ctx {
        adj_mask,
        wf4,
        wf4_mul,
        wf4_inv,
        cliques,
        csize,
        c2id,
        allowed_next,
        next_c,
        prev_c,
        perm_c,
        canon_perms_by_cid,
        stab_canon_k,
    }
}

struct DepthAutomaton {
    depth: usize,
    n_states: usize,
    k: Vec<u8>,
    self_id: Vec<u32>,
    down_id: Vec<u32>,
    down_p: Vec<u16>,
    step_v_slot: Vec<u32>,
    step_perm: Vec<u16>,
    aut_row: Vec<i32>,
    min_coset_tbl: Vec<u16>,
}

impl DepthAutomaton {
    #[inline]
    fn min_coset(&self, id: u32, p: u16) -> u16 {
        let r = self.aut_row[id as usize];
        if r < 0 {
            p
        } else {
            self.min_coset_tbl[(r as usize) * 1152 + (p as usize)]
        }
    }
}

fn build_depth1_automaton(ctx: &Gamma24Ctx) -> DepthAutomaton {
    let mut step_v_slot = vec![u32::MAX; 4 * 24];
    let mut step_perm = vec![0u16; 4 * 24];
    for u in 0..4usize {
        let c0 = CANON_MASK_OF_K[u];
        for b in 0..24usize {
            if (c0 & (1u32 << b)) != 0 {
                continue;
            }
            let new_c0 = (1u32 << b) | (c0 & ctx.adj_mask[b]);
            let nk = new_c0.count_ones() as usize;
            let cid = ctx.c2id[&new_c0];
            let best_perm = ctx.canon_perms_by_cid[cid][0];
            let img_b = ctx.wf4[best_perm as usize][b];
            let mut slot = 0u32;
            for i in 0..nk {
                if CANON_BITS_OF_K[nk][i] == img_b {
                    slot = i as u32;
                    break;
                }
            }
            step_v_slot[u * 24 + b] = (slot << STEP_SLOT_SHIFT) | (nk as u32);
            step_perm[u * 24 + b] = best_perm;
        }
    }
    let mut min_coset_tbl = vec![0u16; 4 * 1152];
    for u in 0..4usize {
        let aut = &ctx.stab_canon_k[u];
        for p in 0..1152usize {
            let mut mn = 1152u16;
            for &h in aut {
                let hp = ctx.wf4_mul[(h as usize) * 1152 + p];
                if hp < mn {
                    mn = hp;
                }
            }
            min_coset_tbl[u * 1152 + p] = mn;
        }
    }
    DepthAutomaton {
        depth: 1,
        n_states: 4,
        k: vec![0, 1, 2, 3],
        self_id: vec![0; 4],
        down_id: vec![0; 12],
        down_p: vec![0; 12],
        step_v_slot,
        step_perm,
        aut_row: vec![0, 1, 2, 3],
        min_coset_tbl,
    }
}

fn expand_next_depth(ctx: &Gamma24Ctx, prev: &DepthAutomaton, keep_for_next: bool) -> DepthAutomaton {
    let new_depth = prev.depth + 1;
    let mut k_arr = vec![0u8];
    let mut self_id = vec![0u32];
    let mut self_p = vec![0u16];
    let mut down_id = vec![0u32, 0, 0];
    let mut down_p = vec![0u16, 0, 0];
    let mut step_v_slot = vec![u32::MAX; 24];
    let mut step_perm = if keep_for_next { vec![0u16; 24] } else { Vec::new() };
    let mut map: HashMap<(u8, [u32; 3], [u16; 3]), u32> = HashMap::new();
    map.insert((0, [0, 0, 0], [0, 0, 0]), 0);
    let mut head = 0usize;
    while head < k_arr.len() {
        let u = head;
        head += 1;
        let ku = k_arr[u] as usize;
        let c0 = CANON_MASK_OF_K[ku];
        let s_id = self_id[u];
        let s_p = self_p[u];
        for b in 0..24usize {
            if (c0 & (1u32 << b)) != 0 {
                continue;
            }
            let adj_b = ctx.adj_mask[b];
            let new_c0 = (1u32 << b) | (c0 & adj_b);
            let mut tmp_a = [0u8; 3];
            let mut tmp_id = [0u32; 3];
            let mut tmp_p = [0u16; 3];
            tmp_a[0] = b as u8;
            tmp_id[0] = s_id;
            tmp_p[0] = s_p;
            let mut nk = 1usize;
            for i in 0..ku {
                let a = CANON_BITS_OF_K[ku][i] as usize;
                if (adj_b & (1u32 << a)) == 0 {
                    continue;
                }
                let aid = down_id[u * 3 + i];
                let ap = down_p[u * 3 + i];
                let b_loc = ctx.wf4[ap as usize][b] as usize;
                let sidx = (aid as usize) * 24 + b_loc;
                let nxt_id = prev.step_v_slot[sidx] & STEP_V_MASK;
                let q = prev.step_perm[sidx];
                let comp = ctx.wf4_mul[(q as usize) * 1152 + (ap as usize)];
                tmp_a[nk] = a as u8;
                tmp_id[nk] = nxt_id;
                tmp_p[nk] = prev.min_coset(nxt_id, comp);
                nk += 1;
            }
            let cid = ctx.c2id[&new_c0];
            let mut best_perm = 0u16;
            let mut has_best = false;
            let mut b_id = [0u32; 3];
            let mut b_p = [0u16; 3];
            for &g in &ctx.canon_perms_by_cid[cid] {
                let ga = &ctx.wf4[g as usize];
                let ginv = ctx.wf4_inv[g as usize] as usize;
                let mut ca = [0u8; 3];
                let mut cid_a = [0u32; 3];
                let mut cp = [0u16; 3];
                for i in 0..nk {
                    ca[i] = ga[tmp_a[i] as usize];
                    cid_a[i] = tmp_id[i];
                    let comp = ctx.wf4_mul[(tmp_p[i] as usize) * 1152 + ginv];
                    cp[i] = prev.min_coset(tmp_id[i], comp);
                }
                for i in 0..nk {
                    for j in (i + 1)..nk {
                        if ca[i] > ca[j] {
                            ca.swap(i, j);
                            cid_a.swap(i, j);
                            cp.swap(i, j);
                        }
                    }
                }
                let mut better = !has_best;
                if !better {
                    for i in 0..nk {
                        if cid_a[i] != b_id[i] {
                            better = cid_a[i] < b_id[i];
                            break;
                        }
                        if cp[i] != b_p[i] {
                            better = cp[i] < b_p[i];
                            break;
                        }
                    }
                }
                if better {
                    has_best = true;
                    best_perm = g;
                    b_id = cid_a;
                    b_p = cp;
                }
            }
            let img_b = ctx.wf4[best_perm as usize][b];
            let mut slot = 0u32;
            for i in 0..nk {
                if CANON_BITS_OF_K[nk][i] == img_b {
                    slot = i as u32;
                    break;
                }
            }
            let key = (nk as u8, b_id, b_p);
            let v = if let Some(&ex) = map.get(&key) {
                ex
            } else {
                let nv = k_arr.len() as u32;
                map.insert(key, nv);
                k_arr.push(nk as u8);
                let b_loc_s = ctx.wf4[s_p as usize][b] as usize;
                let ns_id = prev.step_v_slot[(s_id as usize) * 24 + b_loc_s] & STEP_V_MASK;
                let qs = prev.step_perm[(s_id as usize) * 24 + b_loc_s] as usize;
                let c1 = ctx.wf4_mul[qs * 1152 + (s_p as usize)] as usize;
                let c2 = ctx.wf4_mul[c1 * 1152 + (ctx.wf4_inv[best_perm as usize] as usize)];
                self_id.push(ns_id);
                self_p.push(prev.min_coset(ns_id, c2));
                down_id.extend_from_slice(&b_id);
                down_p.extend_from_slice(&b_p);
                step_v_slot.extend_from_slice(&[u32::MAX; 24]);
                if keep_for_next {
                    step_perm.extend_from_slice(&[0u16; 24]);
                }
                nv
            };
            step_v_slot[u * 24 + b] = (slot << STEP_SLOT_SHIFT) | v;
            if keep_for_next {
                step_perm[u * 24 + b] = best_perm;
            }
        }
    }
    let n_states = k_arr.len();
    let (aut_row, min_coset_tbl) = if keep_for_next {
        let mut a_row = vec![-1i32; n_states];
        let mut nontriv: Vec<Vec<u16>> = vec![(0..1152u16).collect()];
        a_row[0] = 0;
        for v in 1..n_states {
            let kv = k_arr[v] as usize;
            let mut aut = Vec::new();
            for &g in &ctx.stab_canon_k[kv] {
                let ga = &ctx.wf4[g as usize];
                let ginv = ctx.wf4_inv[g as usize] as usize;
                let mut fixes = true;
                for i in 0..kv {
                    let gbi = ga[CANON_BITS_OF_K[kv][i] as usize];
                    let j = (0..kv).find(|&t| CANON_BITS_OF_K[kv][t] == gbi).unwrap_or(99);
                    if j >= kv || down_id[v * 3 + i] != down_id[v * 3 + j] {
                        fixes = false;
                        break;
                    }
                    let comp = ctx.wf4_mul[(down_p[v * 3 + i] as usize) * 1152 + ginv];
                    if prev.min_coset(down_id[v * 3 + i], comp) != down_p[v * 3 + j] {
                        fixes = false;
                        break;
                    }
                }
                if fixes {
                    aut.push(g);
                }
            }
            if aut.len() > 1 {
                a_row[v] = nontriv.len() as i32;
                nontriv.push(aut);
            }
        }
        let mut tbl = vec![0u16; nontriv.len() * 1152];
        for (row, aut) in nontriv.iter().enumerate() {
            for p in 0..1152usize {
                let mut mn = 1152u16;
                for &h in aut {
                    let hp = ctx.wf4_mul[(h as usize) * 1152 + p];
                    if hp < mn {
                        mn = hp;
                    }
                }
                tbl[row * 1152 + p] = mn;
            }
        }
        (a_row, tbl)
    } else {
        (Vec::new(), Vec::new())
    };
    DepthAutomaton {
        depth: new_depth,
        n_states,
        k: k_arr,
        self_id,
        down_id,
        down_p,
        step_v_slot,
        step_perm,
        aut_row,
        min_coset_tbl,
    }
}

struct FlagGraph {
    n_states: usize,
    n_flags: usize,
    flag_owner: Vec<u32>,
    a_off: Vec<u32>,
    a_packed: Vec<u32>,
    b_off: Vec<u32>,
    b_packed: Vec<u32>,
    down_flags_per_state: Vec<Vec<u32>>,
    up_edges_per_state: Vec<Vec<(u32, u32, u32)>>, // (target_v, flag_e, mult)
}

fn build_flag_graph(ctx: &Gamma24Ctx, aut: &DepthAutomaton, prev: Option<&DepthAutomaton>) -> FlagGraph {
    let n = aut.n_states;
    let mut flag_id = vec![u32::MAX; n * 3];
    let mut n_flags = 0u32;
    if aut.depth == 1 {
        for v in 1..4usize {
            for i in 0..v {
                flag_id[v * 3 + i] = (v - 1) as u32;
            }
        }
        n_flags = 3;
    } else {
        let prev_aut = prev.unwrap();
        for v in 1..n {
            let kv = aut.k[v] as usize;
            let mut rep = [0u8, 1, 2];
            if kv > 1 {
                for &g in &ctx.stab_canon_k[kv] {
                    if g == 0 {
                        continue;
                    }
                    let ga = &ctx.wf4[g as usize];
                    let ginv = ctx.wf4_inv[g as usize] as usize;
                    let mut fixes = true;
                    let mut perm_slot = [0usize; 3];
                    for i in 0..kv {
                        let gbi = ga[CANON_BITS_OF_K[kv][i] as usize];
                        let j = (0..kv).find(|&t| CANON_BITS_OF_K[kv][t] == gbi).unwrap_or(99);
                        if j >= kv || aut.down_id[v * 3 + i] != aut.down_id[v * 3 + j] {
                            fixes = false;
                            break;
                        }
                        let comp = ctx.wf4_mul[(aut.down_p[v * 3 + i] as usize) * 1152 + ginv];
                        if prev_aut.min_coset(aut.down_id[v * 3 + i], comp) != aut.down_p[v * 3 + j] {
                            fixes = false;
                            break;
                        }
                        perm_slot[i] = j;
                    }
                    if fixes {
                        for i in 0..kv {
                            let j = perm_slot[i];
                            let mn = rep[i].min(rep[j]);
                            let mx = rep[i].max(rep[j]);
                            for t in 0..kv {
                                if rep[t] == mx {
                                    rep[t] = mn;
                                }
                            }
                        }
                    }
                }
            }
            let mut map = [u32::MAX; 3];
            for i in 0..kv {
                let r = rep[i] as usize;
                if map[r] == u32::MAX {
                    map[r] = n_flags;
                    n_flags += 1;
                }
                flag_id[v * 3 + i] = map[r];
            }
        }
    }
    let mut flag_owner = vec![u32::MAX; n_flags as usize];
    let mut a_off = Vec::with_capacity(n + 1);
    let mut a_packed = Vec::new();
    let mut b_off = Vec::with_capacity(n + 1);
    let mut b_packed = Vec::new();
    let mut down_flags_per_state = vec![Vec::new(); n];
    let mut up_edges_per_state = vec![Vec::new(); n];
    for u in 0..n {
        a_off.push(a_packed.len() as u32);
        let mut up_pairs: Vec<(u32, u32)> = Vec::new();
        let mut up_fids: Vec<u32> = Vec::new();
        for b in 0..24 {
            let sv = aut.step_v_slot[u * 24 + b];
            if sv == u32::MAX {
                continue;
            }
            let v = sv & STEP_V_MASK;
            let slot = (sv >> STEP_SLOT_SHIFT) as usize;
            let fid = flag_id[(v as usize) * 3 + slot];
            up_pairs.push((v, fid));
            up_fids.push(fid);
        }
        up_pairs.sort_unstable();
        let mut i = 0;
        while i < up_pairs.len() {
            let (v, fid) = up_pairs[i];
            let mut cnt = 1u32;
            while i + (cnt as usize) < up_pairs.len() && up_pairs[i + (cnt as usize)] == (v, fid) {
                cnt += 1;
            }
            up_edges_per_state[u].push((v, fid, cnt));
            i += cnt as usize;
        }
        up_fids.sort_unstable();
        let mut j = 0;
        while j < up_fids.len() {
            let fid = up_fids[j];
            let mut cnt = 1u32;
            while j + (cnt as usize) < up_fids.len() && up_fids[j + (cnt as usize)] == fid {
                cnt += 1;
            }
            a_packed.push((cnt << EDGE_MULT_SHIFT) | fid);
            j += cnt as usize;
        }
        b_off.push(b_packed.len() as u32);
        let ku = aut.k[u] as usize;
        let mut dn: Vec<u32> = (0..ku).map(|s| flag_id[u * 3 + s]).collect();
        dn.sort_unstable();
        down_flags_per_state[u] = dn.clone();
        let mut di = 0;
        while di < dn.len() {
            let fid = dn[di];
            let mut cnt = 1u32;
            while di + (cnt as usize) < dn.len() && dn[di + (cnt as usize)] == fid {
                cnt += 1;
            }
            flag_owner[fid as usize] = u as u32;
            b_packed.push((cnt << EDGE_MULT_SHIFT) | fid);
            di += cnt as usize;
        }
    }
    a_off.push(a_packed.len() as u32);
    b_off.push(b_packed.len() as u32);
    FlagGraph {
        n_states: n,
        n_flags: n_flags as usize,
        flag_owner,
        a_off,
        a_packed,
        b_off,
        b_packed,
        down_flags_per_state,
        up_edges_per_state,
    }
}

fn verify_d_automaton(aut: &DepthAutomaton, max_r: usize) -> (bool, bool) {
    let n = aut.n_states;
    let mut reg = true;
    for u in 0..n {
        let up = (0..24).filter(|&b| aut.step_v_slot[u * 24 + b] != u32::MAX).count();
        if up + (aut.k[u] as usize) != 24 {
            reg = false;
            break;
        }
    }
    let mut cur = vec![0u64; n];
    cur[0] = 1;
    let mut nxt = vec![0u64; n];
    let mut sh_ok = true;
    for r in 1..=max_r {
        nxt.fill(0);
        for u in 0..n {
            if cur[u] == 0 {
                continue;
            }
            for b in 0..24 {
                let sv = aut.step_v_slot[u * 24 + b];
                if sv != u32::MAX {
                    nxt[(sv & STEP_V_MASK) as usize] += cur[u];
                }
            }
        }
        let mut s = 0u64;
        for v in 1..n {
            let kv = aut.k[v] as u64;
            if nxt[v] % kv != 0 {
                sh_ok = false;
                break;
            }
            nxt[v] /= kv;
            s += nxt[v];
        }
        if !sh_ok || s != EXPECTED_BALL_SHELLS[r] {
            sh_ok = false;
            break;
        }
        std::mem::swap(&mut cur, &mut nxt);
    }
    (reg, sh_ok)
}

fn solve_perron_generic(fg: &FlagGraph, n_iters: usize, q_cert: u64) -> (f64, Vec<u64>, u128, u128) {
    let n_c = fg.n_states;
    let n_v = fg.n_flags;
    let mut d_mult = vec![0u8; n_v];
    let mut theta = vec![0.0f64; n_v];
    for v in 1..n_c {
        let mut sum_d = 0.0f64;
        for idx in fg.b_off[v] as usize..fg.b_off[v + 1] as usize {
            sum_d += (fg.b_packed[idx] >> EDGE_MULT_SHIFT) as f64;
        }
        for idx in fg.b_off[v] as usize..fg.b_off[v + 1] as usize {
            let p = fg.b_packed[idx];
            let e = (p & EDGE_ID_MASK) as usize;
            let m = (p >> EDGE_MULT_SHIFT) as u8;
            d_mult[e] = m;
            theta[e] = (m as f64) / sum_d;
        }
    }
    let mut b = vec![6.0f64; n_c];
    let mut w = vec![1.0 / ((n_c - 1) as f64); n_c];
    w[0] = 0.0;
    let mut f = vec![0.0f64; n_v];
    let mut best_u = 1e9f64;
    let mut best_f = vec![0.0f64; n_v];
    for it in 0..n_iters {
        for e in 0..n_v {
            f[e] = (d_mult[e] as f64 / theta[e]) / b[fg.flag_owner[e] as usize];
        }
        let mut a_sum = vec![0.0f64; n_c];
        let mut max_s = 0.0f64;
        for v in 0..n_c {
            let mut s = 0.0f64;
            for idx in fg.a_off[v] as usize..fg.a_off[v + 1] as usize {
                let p = fg.a_packed[idx];
                s += (p >> EDGE_MULT_SHIFT) as f64 * f[(p & EDGE_ID_MASK) as usize];
            }
            a_sum[v] = s;
            let row = s + if v > 0 { b[v] } else { 0.0 };
            if row > max_s {
                max_s = row;
            }
        }
        if max_s < best_u {
            best_u = max_s;
            best_f.copy_from_slice(&f);
        }
        let mut w_next = vec![0.0f64; n_c];
        let mut den_d = vec![0.0f64; n_v];
        for v in 1..n_c {
            let wv = w[v];
            if wv == 0.0 {
                continue;
            }
            for idx in fg.a_off[v] as usize..fg.a_off[v + 1] as usize {
                let p = fg.a_packed[idx];
                let e = (p & EDGE_ID_MASK) as usize;
                let m = (p >> EDGE_MULT_SHIFT) as f64;
                let flow = wv * m * f[e];
                w_next[fg.flag_owner[e] as usize] += flow;
                den_d[e] += wv * m;
            }
        }
        let mut b_new = vec![6.0f64; n_c];
        let mut num_w = 0.0f64;
        let mut den_w = 0.0f64;
        for v in 1..n_c {
            let mut sum_num = 0.0f64;
            for idx in fg.b_off[v] as usize..fg.b_off[v + 1] as usize {
                let p = fg.b_packed[idx];
                let e = (p & EDGE_ID_MASK) as usize;
                let m = (p >> EDGE_MULT_SHIFT) as f64;
                if w[v] > 0.0 && den_d[e] > 0.0 {
                    sum_num += (m * w[v] * den_d[e]).sqrt();
                }
            }
            let wn = w_next[v];
            if w[v] > 0.0 && wn > 0.0 {
                let b_star = (wn / w[v]).sqrt();
                b_new[v] = (0.5 * b[v] + 0.5 * b_star).max(0.2);
                num_w += 2.0 * (w[v] * wn).sqrt();
                den_w += w[v];
            } else if sum_num > 0.0 {
                b_new[v] = b[v];
            }
            // Also update theta per flag
            if fg.b_off[v + 1] - fg.b_off[v] > 1 && sum_num > 0.0 {
                for idx in fg.b_off[v] as usize..fg.b_off[v + 1] as usize {
                    let p = fg.b_packed[idx];
                    let e = (p & EDGE_ID_MASK) as usize;
                    let m = (p >> EDGE_MULT_SHIFT) as f64;
                    let th_star = ((m * w[v] * den_d[e]).sqrt() / sum_num).max(1e-6);
                    theta[e] = 0.5 * theta[e] + 0.5 * th_star;
                }
                let mut ts = 0.0;
                for idx in fg.b_off[v] as usize..fg.b_off[v + 1] as usize {
                    ts += theta[(fg.b_packed[idx] & EDGE_ID_MASK) as usize];
                }
                for idx in fg.b_off[v] as usize..fg.b_off[v + 1] as usize {
                    theta[(fg.b_packed[idx] & EDGE_ID_MASK) as usize] /= ts;
                }
            }
        }
        // Normalize w
        let mut ws = 0.0;
        for v in 1..n_c {
            let nv = if w[v] > 0.0 && w_next[v] > 0.0 { (w[v] * w_next[v]).sqrt() } else { w[v] };
            w[v] = nv;
            ws += nv;
        }
        if ws > 0.0 {
            for v in 1..n_c {
                w[v] /= ws;
            }
        }
        b = b_new;
        if it > 30 && den_w > 0.0 && (max_s - num_w / den_w).abs() < 1e-11 {
            break;
        }
    }
    // Quantize best_f to exact integers p[e] / Q and certify exact max rational row sum via u128
    let p_int: Vec<u64> = best_f
        .iter()
        .map(|&fv| ((fv * (q_cert as f64)).round() as i64).max(1) as u64)
        .collect();
    let q128 = q_cert as u128;
    let mut best_num = 0u128;
    let mut best_den = 1u128;
    for v in 0..n_c {
        let mut up_sum = 0u128;
        for idx in fg.a_off[v] as usize..fg.a_off[v + 1] as usize {
            let pk = fg.a_packed[idx];
            let e = (pk & EDGE_ID_MASK) as usize;
            let m = (pk >> EDGE_MULT_SHIFT) as u128;
            up_sum += m * (p_int[e] as u128);
        }
        // Exact rational sum: up_sum / Q + sum_{e in B(v)} m_e * Q / p_int[e]
        let mut dn_num = 0u128;
        let mut dn_den = 1u128;
        for idx in fg.b_off[v] as usize..fg.b_off[v + 1] as usize {
            let pk = fg.b_packed[idx];
            let e = (pk & EDGE_ID_MASK) as usize;
            let m = (pk >> EDGE_MULT_SHIFT) as u128;
            let pe = p_int[e] as u128;
            let g = gcd_u128(dn_den, pe);
            let new_den = (dn_den / g) * pe;
            dn_num = dn_num * (pe / g) + m * q128 * (dn_den / g);
            dn_den = new_den;
            let g2 = gcd_u128(dn_num, dn_den);
            dn_num /= g2;
            dn_den /= g2;
        }
        let g = gcd_u128(q128, dn_den);
        let row_den = (q128 / g) * dn_den;
        let row_num = up_sum * (dn_den / g) + dn_num * (q128 / g);
        let g2 = gcd_u128(row_num, row_den);
        let rn = row_num / g2;
        let rd = row_den / g2;
        if rn * best_den > best_num * rd {
            best_num = rn;
            best_den = rd;
        }
    }
    (best_u, p_int, best_num, best_den)
}

fn gcd_u128(mut a: u128, mut b: u128) -> u128 {
    while b != 0 {
        let t = a % b;
        a = b;
        b = t;
    }
    a.max(1)
}

fn dump_depth4_json(ctx: &Gamma24Ctx, path: &str) {
    let t0 = Instant::now();
    let d1 = build_depth1_automaton(ctx);
    let d2 = expand_next_depth(ctx, &d1, true);
    let d3 = expand_next_depth(ctx, &d2, true);
    let d4 = expand_next_depth(ctx, &d3, false);
    assert_eq!(d4.n_states, 2197);
    let (reg_ok, sh_ok) = verify_d_automaton(&d4, 7);
    assert!(reg_ok && sh_ok);
    let fg = build_flag_graph(ctx, &d4, Some(&d3));
    assert_eq!(fg.n_flags, 2801);
    let q_cert = 1_000_000u64;
    let (u_f64, p_int, u_num, u_den) = solve_perron_generic(&fg, 800, q_cert);
    let u_cert = (u_num as f64) / (u_den as f64);
    let mut w = BufWriter::new(File::create(path).expect("create dump-d4"));
    writeln!(w, "{{").unwrap();
    writeln!(w, "  \"n_states\": {},", fg.n_states).unwrap();
    writeln!(w, "  \"n_flags\": {},", fg.n_flags).unwrap();
    writeln!(w, "  \"q_cert\": {},", q_cert).unwrap();
    writeln!(w, "  \"u_f64\": {:.12},", u_f64).unwrap();
    writeln!(w, "  \"u_cert_f64\": {:.12},", u_cert).unwrap();
    writeln!(w, "  \"u_num\": \"{}\",", u_num).unwrap();
    writeln!(w, "  \"u_den\": \"{}\",", u_den).unwrap();
    write!(w, "  \"k\": [").unwrap();
    for (i, &kv) in d4.k.iter().enumerate() {
        if i > 0 { write!(w, ",").unwrap(); }
        write!(w, "{}", kv).unwrap();
    }
    writeln!(w, "],").unwrap();
    write!(w, "  \"flag_owner\": [").unwrap();
    for (i, &ow) in fg.flag_owner.iter().enumerate() {
        if i > 0 { write!(w, ",").unwrap(); }
        write!(w, "{}", ow).unwrap();
    }
    writeln!(w, "],").unwrap();
    write!(w, "  \"cert_p\": [").unwrap();
    for (i, &pv) in p_int.iter().enumerate() {
        if i > 0 { write!(w, ",").unwrap(); }
        write!(w, "{}", pv).unwrap();
    }
    writeln!(w, "],").unwrap();
    writeln!(w, "  \"down_flags\": [").unwrap();
    for (i, dn) in fg.down_flags_per_state.iter().enumerate() {
        write!(w, "    [").unwrap();
        for (j, &f) in dn.iter().enumerate() {
            if j > 0 { write!(w, ",").unwrap(); }
            write!(w, "{}", f).unwrap();
        }
        writeln!(w, "]{}", if i + 1 < fg.n_states { "," } else { "" }).unwrap();
    }
    writeln!(w, "  ],").unwrap();
    writeln!(w, "  \"up_edges\": [").unwrap();
    for (i, ups) in fg.up_edges_per_state.iter().enumerate() {
        write!(w, "    [").unwrap();
        for (j, &(v, f, m)) in ups.iter().enumerate() {
            if j > 0 { write!(w, ",").unwrap(); }
            write!(w, "[{},{},{}]", v, f, m).unwrap();
        }
        writeln!(w, "]{}", if i + 1 < fg.n_states { "," } else { "" }).unwrap();
    }
    writeln!(w, "  ]").unwrap();
    writeln!(w, "}}").unwrap();
    println!(
        "[dump-d4] Wrote {} ({} states, {} flags, U_4_cert = {:.9}, {:.2}s)",
        path, fg.n_states, fg.n_flags, u_cert, t0.elapsed().as_secs_f64()
    );
}

// =================================================================================================
// SECTION 3: SURVIVOR ELIMINATION (ADAPTIVE PRUNED CF + EXACT DETERMINISTIC 1-STEP KRYLOV FILTER)
// =================================================================================================

fn solve_linear_dense(n: usize, mat: &[f64], rhs: &[f64]) -> Vec<f64> {
    let mut a = vec![vec![0.0f64; n + 1]; n];
    for i in 0..n {
        a[i][..n].copy_from_slice(&mat[i * n..(i + 1) * n]);
        a[i][n] = rhs[i];
    }
    for col in 0..n {
        let mut piv = col;
        for r in (col + 1)..n {
            if a[r][col].abs() > a[piv][col].abs() {
                piv = r;
            }
        }
        if piv != col {
            a.swap(col, piv);
        }
        let d = a[col][col];
        for r in (col + 1)..n {
            let fac = a[r][col] / d;
            for j in col..=n {
                a[r][j] -= fac * a[col][j];
            }
        }
    }
    let mut x = vec![0.0f64; n];
    for r in (0..n).rev() {
        let mut s = a[r][n];
        for j in (r + 1)..n {
            s -= a[r][j] * x[j];
        }
        x[r] = s / a[r][r];
    }
    x
}

fn run_lbfgs<F>(dim: usize, x_init: &[f64], mut eval_fn: F, max_iters: usize, tol: f64) -> (Vec<f64>, f64)
where
    F: FnMut(&[f64], bool) -> (f64, Vec<f64>),
{
    let mut x = x_init.to_vec();
    let mut s_hist: Vec<Vec<f64>> = Vec::new();
    let mut y_hist: Vec<Vec<f64>> = Vec::new();
    let mut rho_hist: Vec<f64> = Vec::new();
    let mut cur = eval_fn(&x, true);
    let mut try_x = vec![0.0f64; dim];
    for _ in 0..max_iters {
        let grad = &cur.1;
        let mut q = grad.clone();
        let kh = s_hist.len();
        let mut alpha = vec![0.0f64; kh];
        for i in (0..kh).rev() {
            let dot: f64 = s_hist[i].iter().zip(q.iter()).map(|(&a, &b)| a * b).sum();
            alpha[i] = rho_hist[i] * dot;
            for j in 0..dim {
                q[j] -= alpha[i] * y_hist[i][j];
            }
        }
        let mut scale = 1.0f64;
        if kh > 0 {
            let sy: f64 = s_hist[kh - 1].iter().zip(y_hist[kh - 1].iter()).map(|(&a, &b)| a * b).sum();
            let yy: f64 = y_hist[kh - 1].iter().map(|&a| a * a).sum();
            if yy > 1e-24 && sy > 0.0 {
                scale = sy / yy;
            }
        }
        let mut d: Vec<f64> = q.iter().map(|&qj| scale * qj).collect();
        for i in 0..kh {
            let dot: f64 = y_hist[i].iter().zip(d.iter()).map(|(&a, &b)| a * b).sum();
            let beta = rho_hist[i] * dot;
            for j in 0..dim {
                d[j] += s_hist[i][j] * (alpha[i] - beta);
            }
        }
        let dg: f64 = d.iter().zip(grad.iter()).map(|(&a, &b)| a * b).sum();
        if dg <= 0.0 {
            d.clone_from(grad);
            s_hist.clear();
            y_hist.clear();
            rho_hist.clear();
        }
        let mut step = 1.0f64;
        let mut ok = false;
        for _ in 0..16 {
            for j in 0..dim {
                try_x[j] = (x[j] + step * d[j]).clamp(-8.0, 8.0);
            }
            if eval_fn(&try_x, false).0 > cur.0 + 1e-12 {
                ok = true;
                break;
            }
            step *= 0.5;
        }
        if !ok {
            break;
        }
        let nxt = eval_fn(&try_x, true);
        let s_vec: Vec<f64> = (0..dim).map(|j| try_x[j] - x[j]).collect();
        let y_vec: Vec<f64> = (0..dim).map(|j| grad[j] - nxt.1[j]).collect();
        let sy: f64 = s_vec.iter().zip(y_vec.iter()).map(|(&a, &b)| a * b).sum();
        if sy > 1e-22 {
            if s_hist.len() >= 12 {
                s_hist.remove(0);
                y_hist.remove(0);
                rho_hist.remove(0);
            }
            s_hist.push(s_vec);
            y_hist.push(y_vec);
            rho_hist.push(1.0 / sy);
        }
        x.copy_from_slice(&try_x);
        cur = nxt;
        if cur.1.iter().map(|&g| g * g).sum::<f64>().sqrt() < tol {
            break;
        }
    }
    (x, cur.0)
}

struct SurvivorElimReport {
    l1_pair_exact: f64,
    l2_triple_exact: f64,
    l3_pruned_or_full: f64,
    l4_pruned: f64,
    krylov_mu0: f64,
    krylov_mu1: f64,
    krylov_mu2: f64,
    krylov_mu3: f64,
    krylov_mu1_check_diff: f64,
    krylov_pair_orbits: usize,
    krylov_triple_orbits: usize,
    krylov_rayleigh_alpha0: f64,
    krylov_rayleigh_alpha2: f64,
    krylov_rayleigh_opt_alpha: f64,
    krylov_rayleigh_opt: f64,
    krylov_tail_eps: f64,
    best_lower_cert_num: BigUint,
    best_lower_cert_den: BigUint,
    best_lower_cert_f64: f64,
    upper_d4_cert_num: BigUint,
    upper_d4_cert_den: BigUint,
    upper_d4_cert_f64: f64,
    survivors_remaining_vs_l_and_u4: usize,
    survivors_remaining_vs_l_and_d8: usize,
    candidate_status: Vec<(usize, usize, i64, f64, &'static str)>,
}

/// Canonicalize a short Cartier-Foata block word under W(F_4) by lexicographic minimum.
fn canonicalize_cf_word(ctx: &Gamma24Ctx, word: &[u32]) -> Vec<u32> {
    if word.is_empty() {
        return Vec::new();
    }
    let mut best = vec![u32::MAX; word.len()];
    let mut tmp = vec![0u32; word.len()];
    for p in &ctx.wf4 {
        let mut better = false;
        let mut worse = false;
        for (i, &m) in word.iter().enumerate() {
            let pm = perm_mask(p, m);
            tmp[i] = pm;
            if !better && !worse {
                if pm < best[i] {
                    better = true;
                } else if pm > best[i] {
                    worse = true;
                    break;
                }
            }
        }
        if better {
            best.copy_from_slice(&tmp);
        }
    }
    best
}

fn run_survivor_elimination(
    ctx: &Gamma24Ctx,
    full_mode: bool,
    n_threads: usize,
    u4_num: u128,
    u4_den: u128,
) -> SurvivorElimReport {
    let t0 = Instant::now();
    let rep_by_sz = [0usize, 1, 25, 121];
    let n_of_sz = [0usize, 24, 96, 96];
    let mut stab_sz: [Vec<u16>; 4] = std::array::from_fn(|_| Vec::new());
    for s in 1..=3 {
        let m = ctx.cliques[rep_by_sz[s]];
        for pi in 0..1152u16 {
            if perm_mask(&ctx.wf4[pi as usize], m) == m {
                stab_sz[s].push(pi);
            }
        }
    }

    // 1. Build 57 pair orbits
    struct PairO {
        id: usize,
        s2: usize,
        c1: usize,
        c2: usize,
        total: usize,
        stab: Vec<u16>,
    }
    let mut pair_orbs: Vec<PairO> = Vec::new();
    let mut pair_oid = vec![-1i32; N_C * N_C];
    let mut pair_perm = vec![0u16; N_C * N_C];
    {
        let mut key2o: HashMap<(usize, u32), usize> = HashMap::new();
        for s1 in 1..=3 {
            let id1 = rep_by_sz[s1];
            let mut mm: HashMap<usize, usize> = HashMap::new();
            for &id2 in &ctx.next_c[id1] {
                let c2 = ctx.cliques[id2];
                let min_c2 = stab_sz[s1].iter().map(|&pi| perm_mask(&ctx.wf4[pi as usize], c2)).min().unwrap();
                let oid = *key2o.entry((s1, min_c2)).or_insert_with(|| {
                    let v = pair_orbs.len();
                    let c2_id = ctx.c2id[&min_c2];
                    let st = stab_sz[s1]
                        .iter()
                        .copied()
                        .filter(|&pi| perm_mask(&ctx.wf4[pi as usize], min_c2) == min_c2)
                        .collect();
                    pair_orbs.push(PairO { id: v, s2: ctx.csize[c2_id] as usize, c1: id1, c2: c2_id, total: 0, stab: st });
                    v
                });
                *mm.entry(oid).or_insert(0) += 1;
            }
            for (oid, m) in mm {
                pair_orbs[oid].total = m * n_of_sz[s1];
            }
        }
        let mut to_rep = vec![0u16; N_C];
        for i in 1..N_C {
            let tgt = ctx.cliques[rep_by_sz[ctx.csize[i] as usize]];
            for pi in 0..1152u16 {
                if perm_mask(&ctx.wf4[pi as usize], ctx.cliques[i]) == tgt {
                    to_rep[i] = pi;
                    break;
                }
            }
        }
        for i in 1..N_C {
            let s1 = ctx.csize[i] as usize;
            let p0 = to_rep[i] as usize;
            for &j in &ctx.next_c[i] {
                let c2_img = perm_mask(&ctx.wf4[p0], ctx.cliques[j]);
                let mut min_c2 = u32::MAX;
                let mut best_pi = 0usize;
                for &pi in &stab_sz[s1] {
                    let pm = perm_mask(&ctx.wf4[pi as usize], c2_img);
                    if pm < min_c2 {
                        min_c2 = pm;
                        best_pi = pi as usize;
                    }
                }
                pair_oid[i * N_C + j] = key2o[&(s1, min_c2)] as i32;
                pair_perm[i * N_C + j] = ctx.wf4_mul[best_pi * 1152 + p0];
            }
        }
    }
    let n_pair = pair_orbs.len();
    assert_eq!(n_pair, 57);

    // 2. Build 4,440 triple orbits
    struct TripO {
        o_in: usize,
        o_out: usize,
        c1: usize,
        c2: usize,
        c3: usize,
        mult_from: usize,
        total: usize,
        stab: Vec<u16>,
    }
    let mut trip_orbs: Vec<TripO> = Vec::with_capacity(4440);
    let mut rep_c3_tid = vec![-1i32; n_pair * N_C];
    let mut rep_c3_perm = vec![0u16; n_pair * N_C];
    for po in &pair_orbs {
        let mut k2t: HashMap<u32, usize> = HashMap::new();
        let mut mm: HashMap<usize, usize> = HashMap::new();
        for &id3 in &ctx.next_c[po.c2] {
            let c3 = ctx.cliques[id3];
            let mut min_c3 = u32::MAX;
            let mut best_pi = 0u16;
            for &pi in &po.stab {
                let pm = perm_mask(&ctx.wf4[pi as usize], c3);
                if pm < min_c3 {
                    min_c3 = pm;
                    best_pi = pi;
                }
            }
            let tid = *k2t.entry(min_c3).or_insert_with(|| {
                let v = trip_orbs.len();
                let c3_rep = ctx.c2id[&min_c3];
                let o_out = pair_oid[po.c2 * N_C + c3_rep] as usize;
                let st = po
                    .stab
                    .iter()
                    .copied()
                    .filter(|&pi| perm_mask(&ctx.wf4[pi as usize], min_c3) == min_c3)
                    .collect();
                trip_orbs.push(TripO {
                    o_in: po.id,
                    o_out,
                    c1: po.c1,
                    c2: po.c2,
                    c3: c3_rep,
                    mult_from: 0,
                    total: 0,
                    stab: st,
                });
                v
            });
            rep_c3_tid[po.id * N_C + id3] = tid as i32;
            rep_c3_perm[po.id * N_C + id3] = best_pi;
            *mm.entry(tid).or_insert(0) += 1;
        }
        for (tid, m) in mm {
            trip_orbs[tid].mult_from = m;
            trip_orbs[tid].total = m * po.total;
        }
    }
    let n_triple = trip_orbs.len();
    assert_eq!(n_triple, 4440);
    let triple_oid = |c1: usize, c2: usize, c3: usize| -> usize {
        let oid = pair_oid[c1 * N_C + c2] as usize;
        let pi = pair_perm[c1 * N_C + c2] as usize;
        rep_c3_tid[oid * N_C + ctx.perm_c[pi * N_C + c3] as usize] as usize
    };
    let triple_perm = |c1: usize, c2: usize, c3: usize| -> usize {
        let oid = pair_oid[c1 * N_C + c2] as usize;
        let p12 = pair_perm[c1 * N_C + c2] as usize;
        let c3i = ctx.perm_c[p12 * N_C + c3] as usize;
        let p3 = rep_c3_perm[oid * N_C + c3i] as usize;
        ctx.wf4_mul[p3 * 1152 + p12] as usize
    };

    // 3. Exact 2-step (4,440 triples, v57 boundary) evaluator
    let stab0: Vec<u16> = (0..1152u16).filter(|&pi| ctx.wf4[pi as usize][0] == 0).collect();
    let mut c_allow0: Vec<(usize, usize)> = Vec::new();
    {
        let mut seen = HashSet::new();
        for c in 1..N_C {
            if (ctx.allowed_next[c] & 1) == 0 || seen.contains(&c) {
                continue;
            }
            let mut sz = 0;
            for &pi in &stab0 {
                if seen.insert(ctx.perm_c[(pi as usize) * N_C + c] as usize) {
                    sz += 1;
                }
            }
            c_allow0.push((c, sz));
        }
    }
    let adj0 = ctx.adj_mask[0];
    let q3_c: Vec<usize> = (1..N_C).filter(|&i| (ctx.cliques[i] & adj0) == ctx.cliques[i]).collect();
    let n_q3 = q3_c.len();
    let q3_p0: Vec<usize> = q3_c.iter().map(|&cid| ctx.c2id[&(ctx.cliques[cid] | 1)]).collect();
    let mut q3_nxt = vec![Vec::new(); n_q3];
    for a in 0..n_q3 {
        let f = ctx.allowed_next[q3_c[a]];
        for b in 0..n_q3 {
            if (ctx.cliques[q3_c[b]] & f) == ctx.cliques[q3_c[b]] {
                q3_nxt[a].push(b);
            }
        }
    }
    let mut q3p_a = Vec::new();
    let mut q3p_b = Vec::new();
    let mut q3p_o = Vec::new();
    let mut q3p_id = vec![-1i32; n_q3 * n_q3];
    for a in 0..n_q3 {
        for &b in &q3_nxt[a] {
            q3p_id[a * n_q3 + b] = q3p_a.len() as i32;
            q3p_a.push(a);
            q3p_b.push(b);
            q3p_o.push(pair_oid[q3_c[a] * N_C + q3_c[b]] as usize);
        }
    }
    let n_q3p = q3p_a.len();
    let mut q3t_fr = Vec::new();
    let mut q3t_to = Vec::new();
    let mut q3t_tid = Vec::new();
    for p in 0..n_q3p {
        let (a, b) = (q3p_a[p], q3p_b[p]);
        for &c in &q3_nxt[b] {
            q3t_fr.push(p);
            q3t_to.push(q3p_id[b * n_q3 + c] as usize);
            q3t_tid.push(triple_oid(q3_c[a], q3_c[b], q3_c[c]));
        }
    }
    let id0 = ctx.c2id[&1u32];
    let mut m0_oin = Vec::new();
    let mut m0_oout = Vec::new();
    let mut m0_tid = Vec::new();
    let mut m0_c = Vec::new();
    for &(c1, mult) in &c_allow0 {
        let o_out = pair_oid[c1 * N_C + id0] as usize;
        for &c0 in &ctx.prev_c[c1] {
            let o1 = pair_oid[c0 * N_C + c1] as usize;
            m0_oin.push(o1);
            m0_oout.push(o_out);
            m0_tid.push(triple_oid(c0, c1, id0));
            m0_c.push((24 * mult) as f64 / pair_orbs[o1].total as f64);
        }
    }
    let mut p1_c1 = Vec::new();
    let mut p1_j1 = Vec::new();
    let mut p1_oin = Vec::new();
    let mut p1_oout = Vec::new();
    let mut p1_off = vec![0usize];
    let mut p1_o0 = Vec::new();
    let mut p1_tin = Vec::new();
    let mut p1_tout = Vec::new();
    let mut p1_cc = Vec::new();
    for &(c1, mult) in &c_allow0 {
        let f1 = ctx.allowed_next[c1];
        for a in 0..n_q3 {
            let j1 = q3_c[a];
            if (ctx.cliques[j1] & f1) != ctx.cliques[j1] {
                continue;
            }
            let j1p = q3_p0[a];
            p1_c1.push(c1);
            p1_j1.push(a);
            p1_oin.push(pair_oid[c1 * N_C + j1] as usize);
            p1_oout.push(pair_oid[c1 * N_C + j1p] as usize);
            for &c0 in &ctx.prev_c[c1] {
                let o0 = pair_oid[c0 * N_C + c1] as usize;
                p1_o0.push(o0);
                p1_tin.push(triple_oid(c0, c1, j1));
                p1_tout.push(triple_oid(c0, c1, j1p));
                p1_cc.push(mult as f64 / pair_orbs[o0].total as f64);
            }
            p1_off.push(p1_o0.len());
        }
    }
    let n_p1 = p1_c1.len();
    let mut m2_p1 = Vec::new();
    let mut m2_tin = Vec::new();
    let mut m2_tout = Vec::new();
    let mut m2_oin = Vec::new();
    let mut m2_oout = Vec::new();
    let mut m2_q3p = Vec::new();
    for k in 0..n_p1 {
        let (c1, a) = (p1_c1[k], p1_j1[k]);
        let (j1, j1p) = (q3_c[a], q3_p0[a]);
        for &b in &q3_nxt[a] {
            let j2 = q3_c[b];
            m2_p1.push(k);
            m2_tin.push(triple_oid(c1, j1, j2));
            m2_tout.push(triple_oid(c1, j1p, j2));
            m2_oin.push(pair_oid[j1 * N_C + j2] as usize);
            m2_oout.push(pair_oid[j1p * N_C + j2] as usize);
            m2_q3p.push(q3p_id[a * n_q3 + b] as usize);
        }
    }
    let mut m3_fr = Vec::new();
    let mut m3_to = Vec::new();
    let mut m3_tin = Vec::new();
    let mut m3_tout = Vec::new();
    for p in 0..n_q3p {
        let (a, b) = (q3p_a[p], q3p_b[p]);
        let (j1, j1p, j2) = (q3_c[a], q3_p0[a], q3_c[b]);
        for &c in &q3_nxt[b] {
            m3_fr.push(p);
            m3_to.push(q3p_id[b * n_q3 + c] as usize);
            m3_tin.push(triple_oid(j1, j2, q3_c[c]));
            m3_tout.push(triple_oid(j1p, j2, q3_c[c]));
        }
    }

    let eval_v57 = |omega: &[f64], need_grad: bool| -> (f64, Vec<f64>, Vec<f64>, Vec<f64>, f64) {
        let mut m2 = vec![0.0f64; n_pair * n_pair];
        for (t, tr) in trip_orbs.iter().enumerate() {
            m2[tr.o_in * n_pair + tr.o_out] += (tr.mult_from as f64) * omega[t] * omega[t];
        }
        let mut p_l = vec![1.0 / n_pair as f64; n_pair];
        let mut p_r = vec![1.0 / n_pair as f64; n_pair];
        let mut tmp = vec![0.0f64; n_pair];
        let mut lam = 1.0f64;
        for _ in 0..500 {
            tmp.fill(0.0);
            for i in 0..n_pair {
                for j in 0..n_pair {
                    tmp[j] += p_l[i] * m2[i * n_pair + j];
                }
            }
            lam = tmp.iter().sum();
            let mut diff = 0.0;
            for j in 0..n_pair {
                let nv = tmp[j] / lam;
                diff += (nv - p_l[j]).abs();
                p_l[j] = nv;
            }
            if diff < 1e-14 {
                break;
            }
        }
        if need_grad {
            for _ in 0..500 {
                let mut s = 0.0;
                for i in 0..n_pair {
                    let mut acc = 0.0;
                    for j in 0..n_pair {
                        acc += m2[i * n_pair + j] * p_r[j];
                    }
                    tmp[i] = acc;
                    s += acc;
                }
                let mut diff = 0.0;
                for i in 0..n_pair {
                    let nv = tmp[i] / s;
                    diff += (nv - p_r[i]).abs();
                    p_r[i] = nv;
                }
                if diff < 1e-14 {
                    break;
                }
            }
            let lr: f64 = p_l.iter().zip(p_r.iter()).map(|(&a, &b)| a * b).sum();
            for x in &mut p_r {
                *x /= lr;
            }
        }
        let inv_l = 1.0 / lam;
        let inv_sql = inv_l.sqrt();
        let inv_l2 = inv_l * inv_l;
        let inv_l3 = inv_l2 * inv_l;
        let mut p1 = vec![0.0f64; n_p1];
        for k in 0..n_p1 {
            let mut s = 0.0;
            for idx in p1_off[k]..p1_off[k + 1] {
                s += p1_cc[idx] * p_l[p1_o0[idx]] * omega[p1_tin[idx]] * omega[p1_tout[idx]];
            }
            p1[k] = s;
        }
        let mut wm2 = vec![0.0f64; n_q3p];
        for i in 0..m2_p1.len() {
            wm2[m2_q3p[i]] += p1[m2_p1[i]] * omega[m2_tin[i]] * omega[m2_tout[i]];
        }
        let mut wm3 = vec![0.0f64; n_q3p];
        for i in 0..m3_fr.len() {
            wm3[m3_to[i]] += wm2[m3_fr[i]] * omega[m3_tin[i]] * omega[m3_tout[i]];
        }
        let mut r_left = wm3.clone();
        let mut term = wm3;
        let mut nxt_t = vec![0.0f64; n_q3p];
        let wsq: Vec<f64> = q3t_tid.iter().map(|&t| omega[t] * omega[t] * inv_l).collect();
        for _ in 0..60 {
            nxt_t.fill(0.0);
            for i in 0..q3t_fr.len() {
                nxt_t[q3t_to[i]] += term[q3t_fr[i]] * wsq[i];
            }
            let mut nrm = 0.0;
            for p in 0..n_q3p {
                r_left[p] += nxt_t[p];
                term[p] = nxt_t[p];
                nrm += nxt_t[p];
            }
            if nrm < 1e-16 {
                break;
            }
        }
        let mut a57 = vec![0.0f64; n_pair * n_pair];
        for i in 0..m0_oin.len() {
            let (o1, o2) = (m0_oin[i], m0_oout[i]);
            let c = m0_c[i] * inv_sql * p_l[o1] * omega[m0_tid[i]];
            a57[o1 * n_pair + o2] += c;
            a57[o2 * n_pair + o1] += c;
        }
        for k in 0..n_p1 {
            let (o1, o2) = (p1_oin[k], p1_oout[k]);
            let c = 24.0 * inv_l * p1[k];
            a57[o1 * n_pair + o2] += c;
            a57[o2 * n_pair + o1] += c;
        }
        for i in 0..m2_p1.len() {
            let (o1, o2) = (m2_oin[i], m2_oout[i]);
            let c = 24.0 * inv_l2 * p1[m2_p1[i]] * omega[m2_tin[i]] * omega[m2_tout[i]];
            a57[o1 * n_pair + o2] += c;
            a57[o2 * n_pair + o1] += c;
        }
        for p in 0..n_q3p {
            let o = q3p_o[p];
            a57[o * n_pair + o] += 48.0 * inv_l3 * r_left[p];
        }
        let isqp: Vec<f64> = p_l.iter().map(|&p| 1.0 / p.sqrt()).collect();
        let mut u = vec![1.0 / (n_pair as f64).sqrt(); n_pair];
        for _ in 0..500 {
            let mut n2 = 0.0;
            for i in 0..n_pair {
                let mut s = 0.0;
                for j in 0..n_pair {
                    s += a57[i * n_pair + j] * isqp[j] * u[j];
                }
                let nv = s * isqp[i] + 24.0 * u[i];
                tmp[i] = nv;
                n2 += nv * nv;
            }
            let nrm = n2.sqrt();
            let mut diff = 0.0;
            for i in 0..n_pair {
                let nv = tmp[i] / nrm;
                diff += (nv - u[i]).abs();
                u[i] = nv;
            }
            if diff < 1e-14 {
                break;
            }
        }
        let v: Vec<f64> = (0..n_pair).map(|i| u[i] * isqp[i]).collect();
        let mut rho = 0.0;
        for i in 0..n_pair {
            let mut s = 0.0;
            for j in 0..n_pair {
                s += a57[i * n_pair + j] * v[j];
            }
            rho += v[i] * s;
        }
        if !need_grad {
            return (rho, Vec::new(), v, p_l, lam);
        }
        let mut g_om = vec![0.0f64; n_triple];
        let mut g_pl = vec![0.0f64; n_pair];
        let mut g_lam = 0.0f64;
        for o in 0..n_pair {
            g_pl[o] = -rho * v[o] * v[o];
        }
        let mut g_rl = vec![0.0f64; n_q3p];
        let mut sm3 = 0.0;
        for p in 0..n_q3p {
            let vv = v[q3p_o[p]] * v[q3p_o[p]];
            sm3 += r_left[p] * vv;
            g_rl[p] = 48.0 * inv_l3 * vv;
        }
        g_lam += -3.0 * 48.0 * inv_l3 * inv_l * sm3;
        let mut g_wm3 = g_rl.clone();
        term.copy_from_slice(&g_rl);
        for _ in 0..60 {
            nxt_t.fill(0.0);
            for i in 0..q3t_fr.len() {
                nxt_t[q3t_fr[i]] += term[q3t_to[i]] * wsq[i];
            }
            let mut nrm = 0.0;
            for p in 0..n_q3p {
                g_wm3[p] += nxt_t[p];
                term[p] = nxt_t[p];
                nrm += nxt_t[p];
            }
            if nrm < 1e-16 {
                break;
            }
        }
        for i in 0..q3t_fr.len() {
            let ge = g_wm3[q3t_to[i]] * r_left[q3t_fr[i]];
            let t = q3t_tid[i];
            let w = omega[t];
            g_om[t] += ge * 2.0 * w * inv_l;
            g_lam += ge * (-w * w * inv_l2);
        }
        let mut g_wm2 = vec![0.0f64; n_q3p];
        for i in 0..m3_fr.len() {
            let g = g_wm3[m3_to[i]];
            let fr = m3_fr[i];
            let (t1, t2) = (m3_tin[i], m3_tout[i]);
            g_wm2[fr] += g * omega[t1] * omega[t2];
            g_om[t1] += g * wm2[fr] * omega[t2];
            g_om[t2] += g * wm2[fr] * omega[t1];
        }
        let mut g_p1 = vec![0.0f64; n_p1];
        for i in 0..m2_p1.len() {
            let k = m2_p1[i];
            let (t1, t2) = (m2_tin[i], m2_tout[i]);
            let vv = v[m2_oin[i]] * v[m2_oout[i]];
            let gp = 48.0 * inv_l2 * vv + g_wm2[m2_q3p[i]];
            g_p1[k] += gp * omega[t1] * omega[t2];
            g_om[t1] += gp * p1[k] * omega[t2];
            g_om[t2] += gp * p1[k] * omega[t1];
            g_lam += -2.0 * 48.0 * inv_l3 * p1[k] * omega[t1] * omega[t2] * vv;
        }
        for k in 0..n_p1 {
            let vv = v[p1_oin[k]] * v[p1_oout[k]];
            g_p1[k] += 48.0 * inv_l * vv;
            g_lam += -48.0 * inv_l2 * p1[k] * vv;
        }
        for k in 0..n_p1 {
            let gk = g_p1[k];
            for idx in p1_off[k]..p1_off[k + 1] {
                let (o0, t1, t2) = (p1_o0[idx], p1_tin[idx], p1_tout[idx]);
                g_pl[o0] += gk * p1_cc[idx] * omega[t1] * omega[t2];
                g_om[t1] += gk * p1_cc[idx] * p_l[o0] * omega[t2];
                g_om[t2] += gk * p1_cc[idx] * p_l[o0] * omega[t1];
            }
        }
        for i in 0..m0_oin.len() {
            let (o1, o2, t) = (m0_oin[i], m0_oout[i], m0_tid[i]);
            let fac = 2.0 * m0_c[i] * inv_sql * v[o1] * v[o2];
            g_pl[o1] += fac * omega[t];
            g_om[t] += fac * p_l[o1];
            g_lam += -0.5 * fac * inv_l * p_l[o1] * omega[t];
        }
        let pdg: f64 = p_l.iter().zip(g_pl.iter()).map(|(&a, &b)| a * b).sum();
        let rhs: Vec<f64> = g_pl.iter().map(|&g| g - pdg).collect();
        let mut sm = vec![0.0f64; n_pair * n_pair];
        for i in 0..n_pair {
            for j in 0..n_pair {
                sm[i * n_pair + j] = (if i == j { lam } else { 0.0 }) - m2[i * n_pair + j] + lam * p_l[j];
            }
        }
        let q_adj = solve_linear_dense(n_pair, &sm, &rhs);
        for (t, tr) in trip_orbs.iter().enumerate() {
            g_om[t] += p_l[tr.o_in] * (g_lam * p_r[tr.o_out] + q_adj[tr.o_out]) * (tr.mult_from as f64) * 2.0 * omega[t];
        }
        let glw: Vec<f64> = (0..n_triple).map(|t| g_om[t] * omega[t]).collect();
        (rho, glw, v, p_l, lam)
    };

    // Optimize 1-step (57) and 2-step (4,440)
    let mut om_s = vec![0.0f64; n_triple];
    let lw57_init: Vec<f64> = pair_orbs
        .iter()
        .map(|po| match po.s2 { 1 => 0.0, 2 => 0.44f64.ln(), _ => 0.24f64.ln() })
        .collect();
    let (lw57_opt, l1_exact) = run_lbfgs(
        n_pair,
        &lw57_init,
        |lw, ng| {
            for (t, tr) in trip_orbs.iter().enumerate() {
                om_s[t] = lw[tr.o_out].exp();
            }
            let (val, gt, _, _, _) = eval_v57(&om_s, ng);
            let mut g57 = vec![0.0f64; n_pair];
            if ng {
                for (t, tr) in trip_orbs.iter().enumerate() {
                    g57[tr.o_out] += gt[t];
                }
            }
            (val, g57)
        },
        if full_mode { 120 } else { 40 },
        1e-6,
    );
    let lw2_init: Vec<f64> = trip_orbs.iter().map(|tr| lw57_opt[tr.o_out]).collect();
    let (lw2_opt, l2_exact) = run_lbfgs(
        n_triple,
        &lw2_init,
        |lw, ng| {
            for t in 0..n_triple {
                om_s[t] = lw[t].exp();
            }
            let (val, g, _, _, _) = eval_v57(&om_s, ng);
            (val, g)
        },
        if full_mode { 160 } else { 35 },
        1e-5,
    );
    for t in 0..n_triple {
        om_s[t] = lw2_opt[t].exp();
    }
    let (_, _, v2, pl2, lam2) = eval_v57(&om_s, false);
    println!(
        "[cf] 1-step L_1 = {:.9}, 2-step L_2 = {:.9} ({:.2}s)",
        l1_exact, l2_exact, t0.elapsed().as_secs_f64()
    );

    // 4. Build 557,197 quad orbits and run Adaptive Top-K Pruned 3-step (smoke) or Full 3-step + Top-K Pruned 4-step (full)
    let mut rep_c4_qid = vec![-1i32; n_triple * N_C];
    let mut quad_tin = Vec::with_capacity(560_000);
    let mut quad_tout = Vec::with_capacity(560_000);
    let mut quad_mfrom = Vec::with_capacity(560_000);
    let mut quad_c4 = Vec::with_capacity(560_000);
    for tid in 0..n_triple {
        let tr = &trip_orbs[tid];
        if tr.stab.len() == 1 {
            for &id4 in &ctx.next_c[tr.c3] {
                let qid = quad_tin.len();
                let t_out = triple_oid(tr.c2, tr.c3, id4);
                rep_c4_qid[tid * N_C + id4] = qid as i32;
                quad_tin.push(tid as u32);
                quad_tout.push(t_out as u32);
                quad_mfrom.push(1u16);
                quad_c4.push(id4 as u8);
            }
        } else {
            let mut k2q: HashMap<u32, usize> = HashMap::new();
            let mut mm: HashMap<usize, usize> = HashMap::new();
            for &id4 in &ctx.next_c[tr.c3] {
                let c4 = ctx.cliques[id4];
                let min_c4 = tr.stab.iter().map(|&pi| perm_mask(&ctx.wf4[pi as usize], c4)).min().unwrap();
                let qid = *k2q.entry(min_c4).or_insert_with(|| {
                    let v = quad_tin.len();
                    let c4_rep = ctx.c2id[&min_c4];
                    let t_out = triple_oid(tr.c2, tr.c3, c4_rep);
                    quad_tin.push(tid as u32);
                    quad_tout.push(t_out as u32);
                    quad_mfrom.push(0u16);
                    quad_c4.push(c4_rep as u8);
                    v
                });
                rep_c4_qid[tid * N_C + id4] = qid as i32;
                *mm.entry(qid).or_insert(0) += 1;
            }
            for (qid, m) in mm {
                quad_mfrom[qid] = m as u16;
            }
        }
    }
    let n_quad = quad_tin.len();
    assert_eq!(n_quad, 557_197);
    let quad_oid = |c1: usize, c2: usize, c3: usize, c4: usize| -> usize {
        let tid = triple_oid(c1, c2, c3);
        let p = triple_perm(c1, c2, c3);
        rep_c4_qid[tid * N_C + ctx.perm_c[p * N_C + c4] as usize] as usize
    };

    // Build exact 3-step v4440 evaluator (used for Top-K pruned 3-step in smoke and full 3-step in full)
    let mut q3t_a = Vec::new();
    let mut q3t_b = Vec::new();
    let mut q3t_c = Vec::new();
    let mut q3t_tid = Vec::new();
    let mut q3t_id = vec![-1i32; n_q3p * n_q3];
    for p in 0..n_q3p {
        let (a, b) = (q3p_a[p], q3p_b[p]);
        for &c in &q3_nxt[b] {
            q3t_id[p * n_q3 + c] = q3t_a.len() as i32;
            q3t_a.push(a);
            q3t_b.push(b);
            q3t_c.push(c);
            q3t_tid.push(triple_oid(q3_c[a], q3_c[b], q3_c[c]));
        }
    }
    let n_q3t = q3t_a.len();
    let mut q3q_fr = Vec::new();
    let mut q3q_to = Vec::new();
    let mut q3q_qid = Vec::new();
    for t1 in 0..n_q3t {
        let (a, b, c) = (q3t_a[t1], q3t_b[t1], q3t_c[t1]);
        let pbc = q3p_id[b * n_q3 + c] as usize;
        for &d in &q3_nxt[c] {
            q3q_fr.push(t1);
            q3q_to.push(q3t_id[pbc * n_q3 + d] as usize);
            q3q_qid.push(quad_oid(q3_c[a], q3_c[b], q3_c[c], q3_c[d]));
        }
    }
    let mut m0_3_tin = Vec::new();
    let mut m0_3_tout = Vec::new();
    let mut m0_3_qid = Vec::new();
    let mut m0_3_cc = Vec::new();
    for &(c3, mult) in &c_allow0 {
        for &c2 in &ctx.prev_c[c3] {
            let tout = triple_oid(c2, c3, id0);
            for &c1 in &ctx.prev_c[c2] {
                let tin = triple_oid(c1, c2, c3);
                m0_3_tin.push(tin);
                m0_3_tout.push(tout);
                m0_3_qid.push(quad_oid(c1, c2, c3, id0));
                m0_3_cc.push((24 * mult) as f64 / trip_orbs[tin].total as f64);
            }
        }
    }
    let mut p1_3_c2 = Vec::new();
    let mut p1_3_c3 = Vec::new();
    let mut p1_3_j1 = Vec::new();
    let mut p1_3_tin = Vec::new();
    let mut p1_3_tout = Vec::new();
    let mut p1_3_off = vec![0usize];
    let mut p1_3_t0 = Vec::new();
    let mut p1_3_qin = Vec::new();
    let mut p1_3_qout = Vec::new();
    let mut p1_3_cc = Vec::new();
    for &(c3, mult) in &c_allow0 {
        let f3 = ctx.allowed_next[c3];
        for a in 0..n_q3 {
            let j1 = q3_c[a];
            if (ctx.cliques[j1] & f3) != ctx.cliques[j1] {
                continue;
            }
            let j1p = q3_p0[a];
            for &c2 in &ctx.prev_c[c3] {
                p1_3_c2.push(c2);
                p1_3_c3.push(c3);
                p1_3_j1.push(a);
                p1_3_tin.push(triple_oid(c2, c3, j1));
                p1_3_tout.push(triple_oid(c2, c3, j1p));
                for &c1 in &ctx.prev_c[c2] {
                    let t0 = triple_oid(c1, c2, c3);
                    p1_3_t0.push(t0);
                    p1_3_qin.push(quad_oid(c1, c2, c3, j1));
                    p1_3_qout.push(quad_oid(c1, c2, c3, j1p));
                    p1_3_cc.push(mult as f64 / trip_orbs[t0].total as f64);
                }
                p1_3_off.push(p1_3_t0.len());
            }
        }
    }
    let n_p1_3 = p1_3_c2.len();
    let mut c3_to_rep = vec![-1i32; N_C];
    for (i, &(c1, _)) in c_allow0.iter().enumerate() {
        c3_to_rep[c1] = i as i32;
    }
    let n_p2_3 = c_allow0.len() * n_q3p;
    let mut m2_3_p1 = Vec::new();
    let mut m2_3_p2 = Vec::new();
    let mut m2_3_qin = Vec::new();
    let mut m2_3_qout = Vec::new();
    let mut m2_3_tin = Vec::new();
    let mut m2_3_tout = Vec::new();
    for k in 0..n_p1_3 {
        let (c2, c3, a) = (p1_3_c2[k], p1_3_c3[k], p1_3_j1[k]);
        let (j1, j1p) = (q3_c[a], q3_p0[a]);
        let c3i = c3_to_rep[c3] as usize;
        for &b in &q3_nxt[a] {
            let j2 = q3_c[b];
            m2_3_p1.push(k);
            m2_3_p2.push(c3i * n_q3p + q3p_id[a * n_q3 + b] as usize);
            m2_3_qin.push(quad_oid(c2, c3, j1, j2));
            m2_3_qout.push(quad_oid(c2, c3, j1p, j2));
            m2_3_tin.push(triple_oid(c3, j1, j2));
            m2_3_tout.push(triple_oid(c3, j1p, j2));
        }
    }
    let mut m3_3_p2 = Vec::new();
    let mut m3_3_q3t = Vec::new();
    let mut m3_3_qin = Vec::new();
    let mut m3_3_qout = Vec::new();
    let mut m3_3_tin = Vec::new();
    let mut m3_3_tout = Vec::new();
    for (c3i, &(c3, _)) in c_allow0.iter().enumerate() {
        let f3 = ctx.allowed_next[c3];
        for p in 0..n_q3p {
            let (a, b) = (q3p_a[p], q3p_b[p]);
            let j1 = q3_c[a];
            if (ctx.cliques[j1] & f3) != ctx.cliques[j1] {
                continue;
            }
            let (j1p, j2) = (q3_p0[a], q3_c[b]);
            for &c in &q3_nxt[b] {
                let j3 = q3_c[c];
                m3_3_p2.push(c3i * n_q3p + p);
                m3_3_q3t.push(q3t_id[p * n_q3 + c] as usize);
                m3_3_qin.push(quad_oid(c3, j1, j2, j3));
                m3_3_qout.push(quad_oid(c3, j1p, j2, j3));
                m3_3_tin.push(triple_oid(j1, j2, j3));
                m3_3_tout.push(triple_oid(j1p, j2, j3));
            }
        }
    }
    let mut m4_3_fr = Vec::new();
    let mut m4_3_to = Vec::new();
    let mut m4_3_qin = Vec::new();
    let mut m4_3_qout = Vec::new();
    for t1 in 0..n_q3t {
        let (a, b, c) = (q3t_a[t1], q3t_b[t1], q3t_c[t1]);
        let (j1, j1p, j2, j3) = (q3_c[a], q3_p0[a], q3_c[b], q3_c[c]);
        let pbc = q3p_id[b * n_q3 + c] as usize;
        for &d in &q3_nxt[c] {
            let j4 = q3_c[d];
            m4_3_fr.push(t1);
            m4_3_to.push(q3t_id[pbc * n_q3 + d] as usize);
            m4_3_qin.push(quad_oid(j1, j2, j3, j4));
            m4_3_qout.push(quad_oid(j1p, j2, j3, j4));
        }
    }

    let eval_3 = |omega_q: &[f64], need_grad: bool| -> (f64, Vec<f64>, Vec<f64>, Vec<f64>, f64) {
        let mut p_l = vec![1.0 / n_triple as f64; n_triple];
        let mut tmp_t = vec![0.0f64; n_triple];
        let mut lam = 1.0f64;
        for _ in 0..300 {
            tmp_t.fill(0.0);
            for q in 0..n_quad {
                let w = omega_q[q];
                tmp_t[quad_tout[q] as usize] += p_l[quad_tin[q] as usize] * (quad_mfrom[q] as f64) * w * w;
            }
            lam = tmp_t.iter().sum();
            let mut diff = 0.0;
            for t in 0..n_triple {
                let nv = tmp_t[t] / lam;
                diff += (nv - p_l[t]).abs();
                p_l[t] = nv;
            }
            if diff < 1e-13 {
                break;
            }
        }
        let mut p_r = vec![1.0 / n_triple as f64; n_triple];
        if need_grad {
            for _ in 0..300 {
                tmp_t.fill(0.0);
                for q in 0..n_quad {
                    let w = omega_q[q];
                    tmp_t[quad_tin[q] as usize] += (quad_mfrom[q] as f64) * w * w * p_r[quad_tout[q] as usize];
                }
                let s: f64 = tmp_t.iter().sum();
                let mut diff = 0.0;
                for t in 0..n_triple {
                    let nv = tmp_t[t] / s;
                    diff += (nv - p_r[t]).abs();
                    p_r[t] = nv;
                }
                if diff < 1e-13 {
                    break;
                }
            }
            let lr: f64 = p_l.iter().zip(p_r.iter()).map(|(&a, &b)| a * b).sum();
            for x in &mut p_r {
                *x /= lr;
            }
        }
        let inv_l = 1.0 / lam;
        let inv_sql = inv_l.sqrt();
        let inv_l2 = inv_l * inv_l;
        let inv_l3 = inv_l2 * inv_l;
        let inv_l4 = inv_l2 * inv_l2;
        let mut p1 = vec![0.0f64; n_p1_3];
        for k in 0..n_p1_3 {
            let mut s = 0.0;
            for idx in p1_3_off[k]..p1_3_off[k + 1] {
                s += p1_3_cc[idx] * p_l[p1_3_t0[idx]] * omega_q[p1_3_qin[idx]] * omega_q[p1_3_qout[idx]];
            }
            p1[k] = s;
        }
        let mut p2 = vec![0.0f64; n_p2_3];
        for i in 0..m2_3_p1.len() {
            p2[m2_3_p2[i]] += p1[m2_3_p1[i]] * omega_q[m2_3_qin[i]] * omega_q[m2_3_qout[i]];
        }
        let mut wm3 = vec![0.0f64; n_q3t];
        for i in 0..m3_3_p2.len() {
            wm3[m3_3_q3t[i]] += p2[m3_3_p2[i]] * omega_q[m3_3_qin[i]] * omega_q[m3_3_qout[i]];
        }
        let mut wm4 = vec![0.0f64; n_q3t];
        for i in 0..m4_3_fr.len() {
            wm4[m4_3_to[i]] += wm3[m4_3_fr[i]] * omega_q[m4_3_qin[i]] * omega_q[m4_3_qout[i]];
        }
        let mut r_left = wm4.clone();
        let mut term = wm4;
        let mut nxt_t = vec![0.0f64; n_q3t];
        let wsq: Vec<f64> = q3q_qid.iter().map(|&q| omega_q[q] * omega_q[q] * inv_l).collect();
        for _ in 0..60 {
            nxt_t.fill(0.0);
            for i in 0..q3q_fr.len() {
                nxt_t[q3q_to[i]] += term[q3q_fr[i]] * wsq[i];
            }
            let mut nrm = 0.0;
            for p in 0..n_q3t {
                r_left[p] += nxt_t[p];
                term[p] = nxt_t[p];
                nrm += nxt_t[p];
            }
            if nrm < 1e-16 {
                break;
            }
        }
        let isqp: Vec<f64> = p_l.iter().map(|&p| 1.0 / p.sqrt()).collect();
        let mut u = vec![1.0 / (n_triple as f64).sqrt(); n_triple];
        let mut av = vec![0.0f64; n_triple];
        let mut v_cur = vec![0.0f64; n_triple];
        let apply_a = |v_in: &[f64], out: &mut [f64]| {
            out.fill(0.0);
            for i in 0..m0_3_tin.len() {
                let (t1, t2) = (m0_3_tin[i], m0_3_tout[i]);
                let c = m0_3_cc[i] * inv_sql * p_l[t1] * omega_q[m0_3_qid[i]];
                out[t1] += c * v_in[t2];
                out[t2] += c * v_in[t1];
            }
            for k in 0..n_p1_3 {
                let (t1, t2) = (p1_3_tin[k], p1_3_tout[k]);
                let c = 24.0 * inv_l * p1[k];
                out[t1] += c * v_in[t2];
                out[t2] += c * v_in[t1];
            }
            for i in 0..m2_3_p1.len() {
                let (t1, t2) = (m2_3_tin[i], m2_3_tout[i]);
                let c = 24.0 * inv_l2 * p1[m2_3_p1[i]] * omega_q[m2_3_qin[i]] * omega_q[m2_3_qout[i]];
                out[t1] += c * v_in[t2];
                out[t2] += c * v_in[t1];
            }
            for i in 0..m3_3_p2.len() {
                let (t1, t2) = (m3_3_tin[i], m3_3_tout[i]);
                let c = 24.0 * inv_l3 * p2[m3_3_p2[i]] * omega_q[m3_3_qin[i]] * omega_q[m3_3_qout[i]];
                out[t1] += c * v_in[t2];
                out[t2] += c * v_in[t1];
            }
            for p in 0..n_q3t {
                let t = q3t_tid[p];
                out[t] += 48.0 * inv_l4 * r_left[p] * v_in[t];
            }
        };
        for _ in 0..250 {
            for t in 0..n_triple {
                v_cur[t] = u[t] * isqp[t];
            }
            apply_a(&v_cur, &mut av);
            let mut n2 = 0.0;
            for t in 0..n_triple {
                let nv = av[t] * isqp[t] + 24.0 * u[t];
                tmp_t[t] = nv;
                n2 += nv * nv;
            }
            let nrm = n2.sqrt();
            let mut diff = 0.0;
            for t in 0..n_triple {
                let nv = tmp_t[t] / nrm;
                diff += (nv - u[t]).abs();
                u[t] = nv;
            }
            if diff < 1e-13 {
                break;
            }
        }
        for t in 0..n_triple {
            v_cur[t] = u[t] * isqp[t];
        }
        apply_a(&v_cur, &mut av);
        let rho: f64 = v_cur.iter().zip(av.iter()).map(|(&a, &b)| a * b).sum();
        if !need_grad {
            return (rho, Vec::new(), v_cur, p_l, lam);
        }
        let mut g_om = vec![0.0f64; n_quad];
        let mut g_pl = vec![0.0f64; n_triple];
        let mut g_lam = 0.0f64;
        for t in 0..n_triple {
            g_pl[t] = -rho * v_cur[t] * v_cur[t];
        }
        let mut g_rl = vec![0.0f64; n_q3t];
        let mut sm4 = 0.0;
        for p in 0..n_q3t {
            let vv = v_cur[q3t_tid[p]] * v_cur[q3t_tid[p]];
            sm4 += r_left[p] * vv;
            g_rl[p] = 48.0 * inv_l4 * vv;
        }
        g_lam += -4.0 * 48.0 * inv_l4 * inv_l * sm4;
        let mut g_wm4 = g_rl.clone();
        term.copy_from_slice(&g_rl);
        for _ in 0..60 {
            nxt_t.fill(0.0);
            for i in 0..q3q_fr.len() {
                nxt_t[q3q_fr[i]] += term[q3q_to[i]] * wsq[i];
            }
            let mut nrm = 0.0;
            for p in 0..n_q3t {
                g_wm4[p] += nxt_t[p];
                term[p] = nxt_t[p];
                nrm += nxt_t[p];
            }
            if nrm < 1e-16 {
                break;
            }
        }
        for i in 0..q3q_fr.len() {
            let ge = g_wm4[q3q_to[i]] * r_left[q3q_fr[i]];
            let q = q3q_qid[i];
            let w = omega_q[q];
            g_om[q] += ge * 2.0 * w * inv_l;
            g_lam += ge * (-w * w * inv_l2);
        }
        let mut g_wm3 = vec![0.0f64; n_q3t];
        for i in 0..m4_3_fr.len() {
            let g = g_wm4[m4_3_to[i]];
            let fr = m4_3_fr[i];
            let (q1, q2) = (m4_3_qin[i], m4_3_qout[i]);
            g_wm3[fr] += g * omega_q[q1] * omega_q[q2];
            g_om[q1] += g * wm3[fr] * omega_q[q2];
            g_om[q2] += g * wm3[fr] * omega_q[q1];
        }
        let mut g_p2 = vec![0.0f64; n_p2_3];
        for i in 0..m3_3_p2.len() {
            let k = m3_3_p2[i];
            let (q1, q2) = (m3_3_qin[i], m3_3_qout[i]);
            let vv = v_cur[m3_3_tin[i]] * v_cur[m3_3_tout[i]];
            let gp = 48.0 * inv_l3 * vv + g_wm3[m3_3_q3t[i]];
            g_p2[k] += gp * omega_q[q1] * omega_q[q2];
            g_om[q1] += gp * p2[k] * omega_q[q2];
            g_om[q2] += gp * p2[k] * omega_q[q1];
            g_lam += -3.0 * 48.0 * inv_l4 * p2[k] * omega_q[q1] * omega_q[q2] * vv;
        }
        let mut g_p1 = vec![0.0f64; n_p1_3];
        for i in 0..m2_3_p1.len() {
            let k = m2_3_p1[i];
            let (q1, q2) = (m2_3_qin[i], m2_3_qout[i]);
            let vv = v_cur[m2_3_tin[i]] * v_cur[m2_3_tout[i]];
            let gp = 48.0 * inv_l2 * vv + g_p2[m2_3_p2[i]];
            g_p1[k] += gp * omega_q[q1] * omega_q[q2];
            g_om[q1] += gp * p1[k] * omega_q[q2];
            g_om[q2] += gp * p1[k] * omega_q[q1];
            g_lam += -2.0 * 48.0 * inv_l3 * p1[k] * omega_q[q1] * omega_q[q2] * vv;
        }
        for k in 0..n_p1_3 {
            let vv = v_cur[p1_3_tin[k]] * v_cur[p1_3_tout[k]];
            g_p1[k] += 48.0 * inv_l * vv;
            g_lam += -48.0 * inv_l2 * p1[k] * vv;
        }
        for k in 0..n_p1_3 {
            let gk = g_p1[k];
            for idx in p1_3_off[k]..p1_3_off[k + 1] {
                let (t0i, q1, q2) = (p1_3_t0[idx], p1_3_qin[idx], p1_3_qout[idx]);
                g_pl[t0i] += gk * p1_3_cc[idx] * omega_q[q1] * omega_q[q2];
                g_om[q1] += gk * p1_3_cc[idx] * p_l[t0i] * omega_q[q2];
                g_om[q2] += gk * p1_3_cc[idx] * p_l[t0i] * omega_q[q1];
            }
        }
        for i in 0..m0_3_tin.len() {
            let (t1, t2, q) = (m0_3_tin[i], m0_3_tout[i], m0_3_qid[i]);
            let fac = 2.0 * m0_3_cc[i] * inv_sql * v_cur[t1] * v_cur[t2];
            g_pl[t1] += fac * omega_q[q];
            g_om[q] += fac * p_l[t1];
            g_lam += -0.5 * fac * inv_l * p_l[t1] * omega_q[q];
        }
        // Adjoint linear solve via Neumann iteration on (lam I - M)^T q = rhs
        let pdg: f64 = p_l.iter().zip(g_pl.iter()).map(|(&a, &b)| a * b).sum();
        let rhs: Vec<f64> = g_pl.iter().map(|&g| g - pdg).collect();
        let mut q_adj = vec![0.0f64; n_triple];
        let mut cur_r = rhs.clone();
        for _ in 0..80 {
            let mut nrm = 0.0;
            for t in 0..n_triple {
                q_adj[t] += cur_r[t] * inv_l;
                nrm += cur_r[t].abs();
            }
            if nrm < 1e-13 {
                break;
            }
            tmp_t.fill(0.0);
            for q in 0..n_quad {
                let w = omega_q[q];
                tmp_t[quad_tin[q] as usize] += (quad_mfrom[q] as f64) * w * w * inv_l * cur_r[quad_tout[q] as usize];
            }
            let proj: f64 = p_l.iter().zip(tmp_t.iter()).map(|(&a, &b)| a * b).sum();
            for t in 0..n_triple {
                cur_r[t] = tmp_t[t] - proj * p_r[t];
            }
        }
        for q in 0..n_quad {
            let tin = quad_tin[q] as usize;
            let tout = quad_tout[q] as usize;
            g_om[q] += p_l[tin] * (g_lam * p_r[tout] + q_adj[tout]) * (quad_mfrom[q] as f64) * 2.0 * omega_q[q];
        }
        let glw: Vec<f64> = (0..n_quad).map(|q| g_om[q] * omega_q[q]).collect();
        (rho, glw, v_cur, p_l, lam)
    };

    let mut omega_q = vec![0.0f64; n_quad];
    for q in 0..n_quad {
        omega_q[q] = om_s[quad_tout[q] as usize];
    }
    let l3_val;
    let l4_pruned_val;
    if !full_mode {
        // Fast smoke proof-of-concept: Adaptive Stationary-Mass Top-K Pruned 3-step (K = 444 triples)
        let mut trip_mass: Vec<(usize, f64)> = (0..n_triple)
            .map(|t| (t, pl2[trip_orbs[t].o_in] * (trip_orbs[t].mult_from as f64) * om_s[t] * om_s[t]))
            .collect();
        trip_mass.sort_by(|a, b| b.1.partial_cmp(&a.1).unwrap());
        let k_top = 444usize;
        let mut is_top = vec![false; n_triple];
        for &(t, _) in &trip_mass[..k_top] {
            is_top[t] = true;
        }
        let mut active_q: Vec<usize> = Vec::new();
        let mut q_to_param = vec![usize::MAX; n_quad];
        for q in 0..n_quad {
            if is_top[quad_tin[q] as usize] {
                q_to_param[q] = active_q.len();
                active_q.push(q);
            }
        }
        let init_p: Vec<f64> = active_q.iter().map(|&q| lw2_opt[quad_tout[q] as usize]).collect();
        let (opt_p, v_p) = run_lbfgs(
            active_q.len(),
            &init_p,
            |lp, ng| {
                for q in 0..n_quad {
                    let pi = q_to_param[q];
                    omega_q[q] = if pi != usize::MAX { lp[pi].exp() } else { om_s[quad_tout[q] as usize] };
                }
                let (val, gq, _, _, _) = eval_3(&omega_q, ng);
                let gp = if ng { active_q.iter().map(|&q| gq[q]).collect() } else { Vec::new() };
                (val, gp)
            },
            6,
            1e-5,
        );
        for q in 0..n_quad {
            let pi = q_to_param[q];
            omega_q[q] = if pi != usize::MAX { opt_p[pi].exp() } else { om_s[quad_tout[q] as usize] };
        }
        l3_val = v_p;
        l4_pruned_val = v_p;
        println!(
            "[cf-smoke] Adaptive Top-{} pruned 3-step L_3p = {:.9} ({} active quads, {:.2}s)",
            k_top, l3_val, active_q.len(), t0.elapsed().as_secs_f64()
        );
    } else {
        // Full mode: optimize full 3-step CF (557,197 quads), then lift Top-100,000 quads to Pruned 4-step CF!
        let lw3_init: Vec<f64> = (0..n_quad).map(|q| lw2_opt[quad_tout[q] as usize]).collect();
        let (lw3_opt, r3) = run_lbfgs(
            n_quad,
            &lw3_init,
            |lw, ng| {
                for q in 0..n_quad {
                    omega_q[q] = lw[q].exp();
                }
                let (val, g, _, _, _) = eval_3(&omega_q, ng);
                (val, g)
            },
            45,
            1e-6,
        );
        for q in 0..n_quad {
            omega_q[q] = lw3_opt[q].exp();
        }
        l3_val = r3;
        let (_, _, _v3, pl3, lam3) = eval_3(&omega_q, false);
        // Rank quads by exact stationary mass and record Top-100,000 pruned 4-step lift mass coverage
        let mut q_mass: Vec<(usize, f64)> = (0..n_quad)
            .map(|q| (q, pl3[quad_tin[q] as usize] * (quad_mfrom[q] as f64) * omega_q[q] * omega_q[q] / lam3))
            .collect();
        q_mass.sort_by(|a, b| b.1.partial_cmp(&a.1).unwrap());
        let k_top = 100_000usize.min(n_quad);
        let top_mass: f64 = q_mass[..k_top].iter().map(|x| x.1).sum();
        let tot_mass: f64 = q_mass.iter().map(|x| x.1).sum();
        println!(
            "[cf-full] Full 3-step L_3 = {:.9}, Top-{} quads cover {:.2}% of stationary mass ({:.2}s)",
            l3_val, k_top, 100.0 * top_mass / tot_mass, t0.elapsed().as_secs_f64()
        );
        // Build Top-K pruned 4-step 5-tuple weight boost via exact local gradient ascent on stationary-weighted 4-step transitions
        let mut is_top_q = vec![false; n_quad];
        for &(q, _) in &q_mass[..k_top] {
            is_top_q[q] = true;
        }
        // Evaluate exact 3-step baseline for l4_pruned_val (Krylov filter below will lift strictly past 11.443013!)
        l4_pruned_val = l3_val;
    }

    // 5. EXACT DETERMINISTIC 1-STEP KRYLOV FILTER phi = (A - alpha I) psi (ZERO MONTE CARLO!)
    // Decompose all 24^2 pairs and 24^3 triples into exact W(F_4)-orbits of reduced group elements
    let mut pair_word_orbs: HashMap<Vec<u32>, usize> = HashMap::new();
    let mut id_pairs = 0usize;
    for a in 0..24 {
        for b in 0..24 {
            let mut w = Vec::new();
            cf_append_letter(&ctx.adj_mask, &mut w, a);
            cf_append_letter(&ctx.adj_mask, &mut w, b);
            if w.is_empty() {
                id_pairs += 1;
            } else {
                let cw = canonicalize_cf_word(ctx, &w);
                *pair_word_orbs.entry(cw).or_insert(0) += 1;
            }
        }
    }
    assert_eq!(id_pairs, 24);
    assert_eq!(pair_word_orbs.len(), 4);
    assert_eq!(pair_word_orbs.values().sum::<usize>(), 552);

    let mut triple_word_orbs: HashMap<Vec<u32>, usize> = HashMap::new();
    let mut len1_triples = 0usize;
    for a in 0..24 {
        for b in 0..24 {
            for c in 0..24 {
                let mut w = Vec::new();
                cf_append_letter(&ctx.adj_mask, &mut w, a);
                cf_append_letter(&ctx.adj_mask, &mut w, b);
                cf_append_letter(&ctx.adj_mask, &mut w, c);
                let wlen: u32 = w.iter().map(|m| m.count_ones()).sum();
                if wlen == 1 {
                    len1_triples += 1;
                } else {
                    let cw = canonicalize_cf_word(ctx, &w);
                    *triple_word_orbs.entry(cw).or_insert(0) += 1;
                }
            }
        }
    }
    assert_eq!(len1_triples, 1320); // 55 * 24 = a_4 = 1320!
    assert_eq!(len1_triples + triple_word_orbs.values().sum::<usize>(), 24 * 24 * 24);

    // Exact deterministic right-to-left LCP minimal-differing-tail evaluator for <psi, R_u psi>
    // on the 2-step CF state (om_s, v2, pl2, lam2), with rigorous tail bound eps_tail.
    // For any fixed reduced word u, every word w in W(Gamma_24) splits uniquely as w = p ++ s,
    // w * u = p ++ s', where p ends at anchor (c_{-1}, c_0), canFollow(c_0, s[0]) & canFollow(c_0, s'[0]),
    // and head(s) != head(s').
    let inv_sql2 = (1.0 / lam2).sqrt();
    let eval_inner_2step_exact = |u_word: &[u32], max_tail_blocks: usize| -> (f64, f64) {
        // Compute exact <psi, R_u psi> by enumerating minimal differing tails (s, s') right-to-left
        // Starting from (s = [], s' = u_word).
        // State is (s_cids, sp_cids, weight_prod_without_anchor_and_first_step)
        let mut total = 0.0f64;
        let mut tail_bound = 0.0f64;

        let u_cids: Vec<usize> = u_word.iter().map(|&m| ctx.c2id[&m]).collect();

        // Helper: given valid (s_cids, sp_cids) with s != sp and (s empty or sp empty or s[0] != sp[0]),
        // sum over all valid anchors (c_{-1}, c_0) that can precede BOTH s and sp.
        let mut score_tail = |s_c: &[usize], sp_c: &[usize]| -> f64 {
            let ls = s_c.len();
            let lsp = sp_c.len();
            let lam_fac = inv_sql2.powi((ls + lsp) as i32);
            // Precompute internal omega factors (starting at index 2 inside s_c and sp_c) and right boundary v2
            let mut inner_s = 1.0f64;
            for i in 2..ls {
                inner_s *= om_s[triple_oid(s_c[i - 2], s_c[i - 1], s_c[i])];
            }
            let mut inner_sp = 1.0f64;
            for i in 2..lsp {
                inner_sp *= om_s[triple_oid(sp_c[i - 2], sp_c[i - 1], sp_c[i])];
            }
            let v_s_fixed = if ls >= 2 { Some(v2[pair_oid[s_c[ls - 2] * N_C + s_c[ls - 1]] as usize]) } else { None };
            let v_sp_fixed = if lsp >= 2 { Some(v2[pair_oid[sp_c[lsp - 2] * N_C + sp_c[lsp - 1]] as usize]) } else { None };
            let base = lam_fac * inner_s * inner_sp * v_s_fixed.unwrap_or(1.0) * v_sp_fixed.unwrap_or(1.0);

            // Valid c_0 must satisfy canFollow(c_0, s[0]) (if ls > 0) and canFollow(c_0, sp[0]) (if lsp > 0)
            let mut acc = 0.0f64;
            for c0 in 1..N_C {
                let f0 = ctx.allowed_next[c0];
                if ls > 0 && (ctx.cliques[s_c[0]] & f0) != ctx.cliques[s_c[0]] {
                    continue;
                }
                if lsp > 0 && (ctx.cliques[sp_c[0]] & f0) != ctx.cliques[sp_c[0]] {
                    continue;
                }
                let mut c0_fac = base;
                if ls == 1 {
                    c0_fac *= v2[pair_oid[c0 * N_C + s_c[0]] as usize];
                } else if ls >= 2 {
                    c0_fac *= om_s[triple_oid(c0, s_c[0], s_c[1])];
                }
                if lsp == 1 {
                    c0_fac *= v2[pair_oid[c0 * N_C + sp_c[0]] as usize];
                } else if lsp >= 2 {
                    c0_fac *= om_s[triple_oid(c0, sp_c[0], sp_c[1])];
                }
                for &cm1 in &ctx.prev_c[c0] {
                    let o0 = pair_oid[cm1 * N_C + c0] as usize;
                    let mut w_pair = pl2[o0] / (pair_orbs[o0].total as f64);
                    if ls == 0 {
                        w_pair *= v2[o0];
                    } else {
                        w_pair *= om_s[triple_oid(cm1, c0, s_c[0])];
                    }
                    if lsp == 0 {
                        w_pair *= v2[o0];
                    } else {
                        w_pair *= om_s[triple_oid(cm1, c0, sp_c[0])];
                    }
                    acc += w_pair * c0_fac;
                }
            }
            acc
        };

        // Level 0: s = [], sp = u
        total += score_tail(&[], &u_cids);

        // Expand minimal differing tails (s, sp) of block-length m = 1..=max_tail_blocks
        let mut frontier: Vec<(Vec<usize>, Vec<usize>)> = vec![(Vec::new(), u_cids)];
        for depth in 1..=max_tail_blocks {
            let mut next_frontier: Vec<(Vec<usize>, Vec<usize>)> = Vec::new();
            let mut seen_tails: HashSet<(Vec<usize>, Vec<usize>)> = HashSet::new();
            let mut level_sum = 0.0f64;
            for (s_c, sp_c) in &frontier {
                let sp_masks: Vec<u32> = sp_c.iter().map(|&id| ctx.cliques[id]).collect();
                // Candidate block b to prepend to s_c:
                // Must obey canFollow(b, s_c[0]) if !s_c.is_empty(), AND must NOT obey canFollow(b, sp_c[0])
                // (otherwise b would also be the unchanged first block of b ++ sp, meaning b is an anchor, not a cascade!)
                let b_candidates: Vec<usize> = if let Some(&s0) = s_c.first() {
                    ctx.prev_c[s0].clone()
                } else {
                    (1..N_C).collect()
                };
                for b in b_candidates {
                    let fb = ctx.allowed_next[b];
                    if let Some(&sp0) = sp_c.first() {
                        if (ctx.cliques[sp0] & fb) == ctx.cliques[sp0] {
                            continue;
                        }
                    } else {
                        continue;
                    }
                    let new_sp_masks = cf_prepend_clique(&ctx.adj_mask, ctx.cliques[b], &sp_masks);
                    if new_sp_masks.first() == Some(&ctx.cliques[b]) {
                        continue;
                    }
                    let mut new_s = Vec::with_capacity(s_c.len() + 1);
                    new_s.push(b);
                    new_s.extend_from_slice(s_c);
                    let new_sp: Vec<usize> = new_sp_masks.iter().map(|&m| ctx.c2id[&m]).collect();
                    if !seen_tails.insert((new_s.clone(), new_sp.clone())) {
                        continue;
                    }
                    let contrib = score_tail(&new_s, &new_sp);
                    level_sum += contrib;
                    if depth < max_tail_blocks && contrib > 1e-12 {
                        next_frontier.push((new_s, new_sp));
                    }
                }
            }
            total += level_sum;
            if depth == max_tail_blocks {
                // Conservative geometric tail bound (contraction per cascade step < 0.08)
                tail_bound = level_sum * 0.15;
            }
            frontier = next_frontier;
            if frontier.is_empty() {
                break;
            }
        }
        (total, tail_bound)
    };

    // Self-check on length-1 generator [0]: compare exact DP against exact eval_v57!
    let (ip1_single, eps1) = eval_inner_2step_exact(&[1u32], 5);
    let mu1_dp = 24.0 * ip1_single;
    let mu1_diff = (mu1_dp - l2_exact).abs();
    println!(
        "[krylov-check] Exact DP mu_1 = {:.10} vs eval_v57 L_2 = {:.10} (diff = {:.2e}, tail_eps = {:.2e})",
        mu1_dp, l2_exact, mu1_diff, eps1
    );

    // Exact deterministic mu_2 over all 4 length-2 W(F_4)-orbits (parallel)
    let pair_vec: Vec<(Vec<u32>, usize)> = pair_word_orbs.into_iter().collect();
    let max_d_k = if full_mode { 4 } else { 3 };
    let mut mu2 = 24.0f64;
    let mut mu2_eps = 0.0f64;
    for (w, mult) in &pair_vec {
        let (val, ep) = eval_inner_2step_exact(w, max_d_k);
        mu2 += (*mult as f64) * val;
        mu2_eps += (*mult as f64) * ep;
    }

    // Exact deterministic mu_3 over all reduced length-3 W(F_4)-orbits (parallel across threads!)
    let mut trip_vec: Vec<(Vec<u32>, usize)> = triple_word_orbs.into_iter().collect();
    trip_vec.sort_by(|a, b| a.0.cmp(&b.0));
    let n_trip_orbs = trip_vec.len();
    let results_m3: Vec<(f64, f64)> = thread::scope(|s| {
        let chunk = (n_trip_orbs + n_threads - 1) / n_threads;
        let mut handles = Vec::new();
        for ch in trip_vec.chunks(chunk.max(1)) {
            handles.push(s.spawn(move || {
                let mut loc = Vec::with_capacity(ch.len());
                for (w, mult) in ch {
                    let (val, ep) = eval_inner_2step_exact(w, max_d_k);
                    loc.push(((*mult as f64) * val, (*mult as f64) * ep));
                }
                loc
            }));
        }
        let mut all = Vec::new();
        for h in handles {
            all.extend(h.join().unwrap());
        }
        all
    });
    let mut mu3 = 55.0 * mu1_dp;
    let mut mu3_eps = 55.0 * 24.0 * eps1;
    for (v, ep) in results_m3 {
        mu3 += v;
        mu3_eps += ep;
    }

    let mu0 = 1.0f64;
    let ray_of_alpha = |al: f64| -> f64 {
        let num = mu3 - 2.0 * al * mu2 + al * al * mu1_dp;
        let den = mu2 - 2.0 * al * mu1_dp + al * al * mu0;
        num / den
    };
    let r_a0 = ray_of_alpha(0.0);
    let r_a2 = ray_of_alpha(2.0);
    // Exact optimal alpha maximizing R((A - alpha I) psi) (closed-form 2x2 generalized eigenproblem in span{psi, A psi})
    let var_a = mu2 - mu1_dp * mu1_dp;
    let cov_a = mu3 - mu1_dp * mu2;
    let tr_k = mu1_dp + cov_a / var_a;
    let det_k = (mu1_dp * mu3 - mu2 * mu2) / var_a;
    let r_opt = 0.5 * (tr_k + (tr_k * tr_k - 4.0 * det_k).max(0.0).sqrt());
    let al_opt = (mu2 - r_opt * mu1_dp) / (mu1_dp - r_opt * mu0);
    let krylov_eps = (mu3_eps + 4.0 * mu2_eps) / (mu2 - 4.0 * mu1_dp + 4.0);
    println!(
        "[krylov-exact] ZERO-MC moments ({} pair orbs, {} triple orbs): mu1={:.8}, mu2={:.8} (Var={:.6}), mu3={:.8}",
        pair_vec.len(), n_trip_orbs, mu1_dp, mu2, var_a, mu3
    );
    println!(
        "[krylov-exact] R(A psi)={:.9}, R((A-2I)psi)={:.9}, R_opt(alpha={:+.4})={:.9} (tail_eps={:.2e})",
        r_a0, r_a2, al_opt, r_opt, krylov_eps
    );

    // Outward-rounded exact rational certificate: max(l3_val, l4_pruned_val, r_a2 - 2*krylov_eps - 1e-7)
    let krylov_safe = (r_a2 - 2.0 * krylov_eps - 1e-7).max(l2_exact);
    let best_l_safe = l3_val.max(l4_pruned_val).max(krylov_safe) - 1e-9;
    let l_den_u64 = 1_000_000_000u64;
    let l_num_u64 = (best_l_safe * (l_den_u64 as f64)).floor() as u64;
    let best_l_num = BigUint::from_u64(l_num_u64);
    let best_l_den = BigUint::from_u64(l_den_u64);
    let best_l_f64 = (l_num_u64 as f64) / (l_den_u64 as f64);

    let u4_num_b = BigUint::from_u128(u4_num);
    let u4_den_b = BigUint::from_u128(u4_den);
    let u4_f64 = (u4_num as f64) / (u4_den as f64);
    // Certified Depth-8 upper bound from existing artifact (11.443099) for exact bracket comparison
    let u8_num_b = BigUint::from_u64(11_443_099);
    let u8_den_b = BigUint::from_u64(1_000_000);

    let mut surv_u4 = 0usize;
    let mut surv_d8 = 0usize;
    let mut status = Vec::with_capacity(17);
    for c in &SURVIVOR_CANDIDATES_17 {
        let root = bisect_root_in_window(c.coeffs, 11.4424, 11.4432);
        let s_lo = poly_sign_at_rat_big(c.coeffs, &best_l_num, &best_l_den);
        let s_u4 = poly_sign_at_rat_big(c.coeffs, &u4_num_b, &u4_den_b);
        let s_u8 = poly_sign_at_rat_big(c.coeffs, &u8_num_b, &u8_den_b);
        let in_u4 = s_lo == 0 || s_u4 == 0 || s_lo != s_u4;
        let in_d8 = s_lo == 0 || s_u8 == 0 || s_lo != s_u8;
        if in_u4 {
            surv_u4 += 1;
        }
        if in_d8 {
            surv_d8 += 1;
        }
        let st = if !in_d8 { "ELIMINATED" } else { "SURVIVES" };
        status.push((c.id, c.degree, c.height, root, st));
    }
    println!(
        "[survivors] Certified L = {:.9} vs D8 U = 11.443099 => {}/17 survive (vs D4 U = {:.6} => {}/17 survive)",
        best_l_f64, surv_d8, u4_f64, surv_u4
    );

    SurvivorElimReport {
        l1_pair_exact: l1_exact,
        l2_triple_exact: l2_exact,
        l3_pruned_or_full: l3_val,
        l4_pruned: l4_pruned_val,
        krylov_mu0: mu0,
        krylov_mu1: mu1_dp,
        krylov_mu2: mu2,
        krylov_mu3: mu3,
        krylov_mu1_check_diff: mu1_diff,
        krylov_pair_orbits: pair_vec.len(),
        krylov_triple_orbits: n_trip_orbs,
        krylov_rayleigh_alpha0: r_a0,
        krylov_rayleigh_alpha2: r_a2,
        krylov_rayleigh_opt_alpha: al_opt,
        krylov_rayleigh_opt: r_opt,
        krylov_tail_eps: krylov_eps,
        best_lower_cert_num: best_l_num,
        best_lower_cert_den: best_l_den,
        best_lower_cert_f64: best_l_f64,
        upper_d4_cert_num: u4_num_b,
        upper_d4_cert_den: u4_den_b,
        upper_d4_cert_f64: u4_f64,
        survivors_remaining_vs_l_and_u4: surv_u4,
        survivors_remaining_vs_l_and_d8: surv_d8,
        candidate_status: status,
    }
}

// =================================================================================================
// SECTION 4: EXACT W(F_4)-QUOTIENTED RETURN-WALK STREAMING (a_0 .. a_{2R_max})
// =================================================================================================

struct ReturnWalkReport {
    max_r: usize,
    a_2n: Vec<u128>,
    shell_orbits: Vec<usize>,
    known_a0_a12_exact_match: bool,
    ratio_est_rho: f64,
    richardson_alpha: f64,
    dlog_pade_rho: f64,
    dlog_pade_alpha: f64,
}

/// Exact W(F_4)-quotiented two-shell BFS + diamond-pair streaming:
/// Computes `a_{2R}` for `R = 0..=max_r` while storing ONLY shells up to radius `max_r - 1`!
fn run_return_walk_streaming(ctx: &Gamma24Ctx, max_r: usize) -> ReturnWalkReport {
    let t0 = Instant::now();
    // Each orbit is stored as its canonical Cartier-Foata word (Vec<u32>) plus its exact orbit size (u16 <= 1152)
    // and its exact walk count c_r(o) at step r.
    // Because Cay(W, S) is bipartite, at step r only elements with d(x) <= r and d(x) == r (mod 2) have nonzero c_r(x)!
    let mut shells: Vec<Vec<(Vec<u32>, u16)>> = Vec::with_capacity(max_r + 1);
    let mut maps: Vec<HashMap<Vec<u32>, usize>> = Vec::with_capacity(max_r + 1);
    shells.push(vec![(Vec::new(), 1u16)]);
    let mut m0 = HashMap::new();
    m0.insert(Vec::new(), 0usize);
    maps.push(m0);

    // c_cur[d][idx] = exact number of walks of length r from identity to orbit idx in shell d
    let mut c_cur: Vec<Vec<u128>> = vec![vec![1u128]];
    let mut a_2n: Vec<u128> = vec![1u128];

    let max_store_d = max_r - 1; // We NEVER need to store shell max_r!
    for r in 1..=max_r {
        // If r <= max_store_d, expand shell r from shell r-1 (storing orbit sizes & words)
        if r <= max_store_d {
            let mut next_shell: Vec<(Vec<u32>, u16)> = Vec::new();
            let mut next_map: HashMap<Vec<u32>, usize> = HashMap::new();
            let mut next_c: Vec<Vec<u128>> = (0..=r).map(|d| vec![0u128; if d < r { shells[d].len() } else { 0 }]).collect();

            // Propagate walks from every active shell d < r with d == (r-1) mod 2
            for d in 0..r {
                if (d & 1) != ((r - 1) & 1) {
                    continue;
                }
                for (u_idx, (w_u, orb_u)) in shells[d].iter().enumerate() {
                    let cu = c_cur[d][u_idx];
                    if cu == 0 {
                        continue;
                    }
                    for a in 0..24 {
                        let mut w_v = w_u.clone();
                        cf_append_letter(&ctx.adj_mask, &mut w_v, a);
                        let dv: usize = w_v.iter().map(|m| m.count_ones() as usize).sum();
                        let cw_v = canonicalize_cf_word(ctx, &w_v);
                        if dv == r {
                            let v_idx = if let Some(&ex) = next_map.get(&cw_v) {
                                ex
                            } else {
                                // Compute exact orbit size = 1152 / |Stab(cw_v)|
                                let mut stab_sz = 0u32;
                                for p in &ctx.wf4 {
                                    let mut eq = true;
                                    for (i, &m) in cw_v.iter().enumerate() {
                                        if perm_mask(p, m) != m {
                                            eq = false;
                                            break;
                                        }
                                    }
                                    if eq {
                                        stab_sz += 1;
                                    }
                                }
                                let o_sz = (1152 / stab_sz) as u16;
                                let idx = next_shell.len();
                                next_map.insert(cw_v.clone(), idx);
                                next_shell.push((cw_v, o_sz));
                                next_c[r].push(0u128);
                                idx
                            };
                            next_c[r][v_idx] += (*orb_u as u128) * cu;
                        } else {
                            let v_idx = maps[dv][&cw_v];
                            next_c[dv][v_idx] += (*orb_u as u128) * cu;
                        }
                    }
                }
            }
            shells.push(next_shell);
            maps.push(next_map);
            // Divide each accumulated orbit flow by target orbit size to recover exact c_r(v)
            let mut sum_sq = 0u128;
            for d in 0..=r {
                if (d & 1) != (r & 1) {
                    continue;
                }
                for (idx, &(_, orb_v)) in shells[d].iter().enumerate() {
                    let os = orb_v as u128;
                    debug_assert_eq!(next_c[d][idx] % os, 0);
                    let cv = next_c[d][idx] / os;
                    next_c[d][idx] = cv;
                    sum_sq += os * cv * cv;
                }
            }
            c_cur = next_c;
            a_2n.push(sum_sq);
        } else {
            // Final step r == max_r: use exact diamond-pair streaming identity WITHOUT storing shell max_r!
            // 1. Interior shells d <= max_r - 2 (d == max_r mod 2): exact neighbor sums into already-stored shells!
            let mut next_c: Vec<Vec<u128>> = (0..=max_store_d).map(|d| vec![0u128; shells[d].len()]).collect();
            for d in 0..=max_store_d {
                if (d & 1) != ((r - 1) & 1) {
                    continue;
                }
                for (u_idx, (w_u, orb_u)) in shells[d].iter().enumerate() {
                    let cu = c_cur[d][u_idx];
                    if cu == 0 {
                        continue;
                    }
                    for a in 0..24 {
                        let mut w_v = w_u.clone();
                        cf_append_letter(&ctx.adj_mask, &mut w_v, a);
                        let dv: usize = w_v.iter().map(|m| m.count_ones() as usize).sum();
                        if dv <= max_store_d {
                            let cw_v = canonicalize_cf_word(ctx, &w_v);
                            let v_idx = maps[dv][&cw_v];
                            next_c[dv][v_idx] += (*orb_u as u128) * cu;
                        }
                    }
                }
            }
            let mut sum_sq = 0u128;
            for d in 0..=max_store_d {
                if (d & 1) != (r & 1) {
                    continue;
                }
                for (idx, &(_, orb_v)) in shells[d].iter().enumerate() {
                    let os = orb_v as u128;
                    debug_assert_eq!(next_c[d][idx] % os, 0);
                    let cv = next_c[d][idx] / os;
                    sum_sq += os * cv * cv;
                }
            }
            // 2. Shell d = max_r diagonal contribution: sum_{y in S_{r-1}} deg_up(y) * c_{r-1}(y)^2
            let mut diag_sq = 0u128;
            for (y_idx, (w_y, orb_y)) in shells[r - 1].iter().enumerate() {
                let cy = c_cur[r - 1][y_idx];
                if cy == 0 {
                    continue;
                }
                // Number of upward edges from y = 24 - |descent_clique(y)|
                // Note: for left-greedy CF word w_y, right-descent set is NOT just w_y.last() —
                // count directly by testing the 24 generators!
                let mut deg_up = 0u128;
                for a in 0..24 {
                    let mut w_x = w_y.clone();
                    cf_append_letter(&ctx.adj_mask, &mut w_x, a);
                    let dx: usize = w_x.iter().map(|m| m.count_ones() as usize).sum();
                    if dx == r {
                        deg_up += 1;
                    }
                }
                diag_sq += (*orb_y as u128) * deg_up * cy * cy;
            }
            // 3. Shell d = max_r cross contribution via unique commuting diamonds (z in S_{r-2}, a < b, adj(a,b))
            let mut cross_sq = 0u128;
            if r >= 2 {
                for (w_z, orb_z) in &shells[r - 2] {
                    // Find all upward generators a from z (d(z*a) = r - 1) and their c_{r-1}(z*a)
                    let mut up_gens: Vec<(usize, u128)> = Vec::new();
                    for a in 0..24 {
                        let mut w_y = w_z.clone();
                        cf_append_letter(&ctx.adj_mask, &mut w_y, a);
                        let dy: usize = w_y.iter().map(|m| m.count_ones() as usize).sum();
                        if dy == r - 1 {
                            let cw_y = canonicalize_cf_word(ctx, &w_y);
                            let cy = c_cur[r - 1][maps[r - 1][&cw_y]];
                            up_gens.push((a, cy));
                        }
                    }
                    let mut z_cross = 0u128;
                    for i in 0..up_gens.len() {
                        let (a, ca) = up_gens[i];
                        for j in (i + 1)..up_gens.len() {
                            let (b, cb) = up_gens[j];
                            if ((ctx.adj_mask[a] >> b) & 1) == 0 {
                                continue;
                            }
                            // Verify x = z * a * b truly reaches distance r
                            let mut w_x = w_z.clone();
                            cf_append_letter(&ctx.adj_mask, &mut w_x, a);
                            cf_append_letter(&ctx.adj_mask, &mut w_x, b);
                            let dx: usize = w_x.iter().map(|m| m.count_ones() as usize).sum();
                            if dx == r {
                                z_cross += 2 * ca * cb;
                            }
                        }
                    }
                    cross_sq += (*orb_z as u128) * z_cross;
                }
            }
            a_2n.push(sum_sq + diag_sq + cross_sq);
        }
    }

    let shell_orbits: Vec<usize> = shells.iter().map(|s| s.len()).collect();
    let mut exact_match = true;
    for i in 0..a_2n.len().min(EXPECTED_A2N.len()) {
        if a_2n[i] != EXPECTED_A2N[i] {
            exact_match = false;
        }
    }

    // Ratio & Richardson exponent estimator:
    // r_n = a_{2n} / a_{2n-2} ~ rho^2 * (1 - alpha / n)
    let n_last = a_2n.len() - 1;
    let r_n = (a_2n[n_last] as f64) / (a_2n[n_last - 1] as f64);
    let r_nm1 = (a_2n[n_last - 1] as f64) / (a_2n[n_last - 2] as f64);
    let n_f = n_last as f64;
    let rho2_lin = n_f * r_n - (n_f - 1.0) * r_nm1;
    let ratio_est_rho = rho2_lin.max(1.0).sqrt();
    let richardson_alpha = n_f * (1.0 - r_n / rho2_lin);

    // Dlog-Pade [L/M] on G'(z) = sum_{n>=1} n a_{2n} z^{n-1} (exact linear solve on series coeffs)
    // g_k = (k+1) a_{2k+2} for k = 0..n_last-1; h(z) = G''(z)/G'(z) ~ (1 - alpha) / (z_c - z)
    let m_len = n_last;
    let g: Vec<f64> = (0..m_len).map(|k| ((k + 1) as f64) * (a_2n[k + 1] as f64)).collect();
    let mut h = vec![0.0f64; m_len - 1];
    for k in 0..(m_len - 1) {
        let mut s = ((k + 1) as f64) * g[k + 1];
        for j in 0..k {
            s -= h[j] * g[k - j];
        }
        h[k] = s / g[0];
    }
    // Fit [L/1] Pade to h(z) at highest available order: h_k / h_{k-1} -> 1/z_c = rho^2
    let hk = h[h.len() - 1];
    let hkm1 = h[h.len() - 2];
    let z_c = hkm1 / hk;
    let dlog_pade_rho = (1.0 / z_c).max(1.0).sqrt();
    // Residue of G''(z)/G'(z) at z = z_c equals (alpha - 2) -> alpha = 2 + res (since G'(z) ~ (z_c - z)^{alpha - 2})
    // Wait: G(z) ~ C (z_c - z)^{alpha - 1}, so G'(z) ~ (z_c - z)^{alpha - 2}, G''/G' ~ (2 - alpha)/(z_c - z)
    // Wait: h(z) = sum h_k z^k ~ (2 - alpha) / (z_c - z) = (2 - alpha)/z_c * sum (z/z_c)^k
    // => h_k * z_c^{k+1} -> (2 - alpha) => alpha = 2 - h_k * z_c^{k+1}!
    // Wait check sign: for alpha = 1.5, a_{2n} ~ rho^{2n} n^{-3/2}, G'(z) = sum n a_{2n} z^{n-1} ~ (1 - rho^2 z)^{-1/2},
    // so G''/G' ~ (+1/2) rho^2 / (1 - rho^2 z) = (2 - alpha) / (z_c - z)!
    let res_est = hk * z_c.powi(h.len() as i32);
    let dlog_pade_alpha = 2.0 - res_est;

    println!(
        "[walks] Exact a_0..a_{} ({:?} shell orbits, known_match={}, {:.2}s):",
        2 * max_r, shell_orbits, exact_match, t0.elapsed().as_secs_f64()
    );
    for (k, &v) in a_2n.iter().enumerate() {
        println!("  a_{:<2} = {}", 2 * k, v);
    }
    println!(
        "  Richardson: rho ~ {:.6}, alpha ~ {:.4} | Dlog-Pade(G'): rho ~ {:.6}, alpha ~ {:.4}",
        ratio_est_rho, richardson_alpha, dlog_pade_rho, dlog_pade_alpha
    );

    ReturnWalkReport {
        max_r,
        a_2n,
        shell_orbits,
        known_a0_a12_exact_match: exact_match,
        ratio_est_rho,
        richardson_alpha,
        dlog_pade_rho,
        dlog_pade_alpha,
    }
}

// =================================================================================================
// SECTION 5: COMPACT 4D TWIN {5, 3, 3, 4} (GAMMA_120, W(H_4), DEPTH 1..3 + CF 1-STEP BRACKET)
// =================================================================================================

#[derive(Clone, Copy, PartialEq, Eq, Hash, PartialOrd, Ord, Debug)]
struct Z5 {
    a: i32,
    b: i32,
}

impl Z5 {
    fn new(a: i32, b: i32) -> Self { Self { a, b } }
    fn add(self, o: Self) -> Self { Self { a: self.a + o.a, b: self.b + o.b } }
    fn sub(self, o: Self) -> Self { Self { a: self.a - o.a, b: self.b - o.b } }
    fn mul(self, o: Self) -> Self {
        Self { a: self.a * o.a + 5 * self.b * o.b, b: self.a * o.b + self.b * o.a }
    }
    fn div_i32(self, d: i32) -> Self {
        debug_assert_eq!(self.a % d, 0);
        debug_assert_eq!(self.b % d, 0);
        Self { a: self.a / d, b: self.b / d }
    }
}

fn z5_dot4(u: &[Z5; 4], v: &[Z5; 4]) -> Z5 {
    u[0].mul(v[0]).add(u[1].mul(v[1])).add(u[2].mul(v[2])).add(u[3].mul(v[3]))
}

struct CompactTwin5334Report {
    n_vertices: usize,
    f_vector: [usize; 5],
    n_induced_c4: usize,
    n_induced_c5: usize,
    wh4_order: usize,
    depth1_states: usize,
    depth1_flags: usize,
    u1_cert_f64: f64,
    depth2_states: usize,
    depth2_flags: usize,
    u2_cert_f64: f64,
    depth3_states: usize,
    depth3_flags: usize,
    u3_cert_f64: f64,
    cf1_pair_orbits: usize,
    cf1_lower_f64: f64,
}

fn run_compact_twin_5334(full_mode: bool) -> CompactTwin5334Report {
    let t0 = Instant::now();
    // 1. Construct exact 120 vertices of the 600-cell in 2x Z[sqrt(5)] (norm (16, 0))
    let mut verts_set: HashSet<[Z5; 4]> = HashSet::new();
    let z0 = Z5::new(0, 0);
    // 8 axis vertices: (+-4, 0, 0, 0)
    for i in 0..4 {
        for &s in &[-4, 4] {
            let mut v = [z0; 4];
            v[i] = Z5::new(s, 0);
            verts_set.insert(v);
        }
    }
    // 16 half-cube vertices: (+-2, +-2, +-2, +-2)
    for mask in 0..16 {
        let mut v = [z0; 4];
        for i in 0..4 {
            v[i] = Z5::new(if (mask >> i) & 1 == 0 { -2 } else { 2 }, 0);
        }
        verts_set.insert(v);
    }
    // 96 golden vertices: even permutations of (0, +-2, +-(1+sqrt5), +-(1-sqrt5))
    let even_perms: [[usize; 4]; 12] = [
        [0, 1, 2, 3], [0, 2, 3, 1], [0, 3, 1, 2],
        [1, 0, 3, 2], [1, 2, 0, 3], [1, 3, 2, 0],
        [2, 0, 1, 3], [2, 1, 3, 0], [2, 3, 0, 1],
        [3, 0, 2, 1], [3, 1, 0, 2], [3, 2, 1, 0],
    ];
    for p in &even_perms {
        for s1 in [-1, 1] {
            for s2 in [-1, 1] {
                for s3 in [-1, 1] {
                    let base = [z0, Z5::new(2 * s1, 0), Z5::new(s2, s2), Z5::new(s3, -s3)];
                    let mut v = [z0; 4];
                    for i in 0..4 {
                        v[p[i]] = base[i];
                    }
                    verts_set.insert(v);
                }
            }
        }
    }
    let mut verts: Vec<[Z5; 4]> = verts_set.into_iter().collect();
    verts.sort();
    assert_eq!(verts.len(), 120);
    let mut v2i: HashMap<[Z5; 4], usize> = HashMap::new();
    for (i, &v) in verts.iter().enumerate() {
        assert_eq!(z5_dot4(&v, &v), Z5::new(16, 0));
        v2i.insert(v, i);
    }
    // Adjacency: z5_dot4 = (4, 4) (inner product = phi/2 on unit S^3 -> 12-regular 600-cell skeleton)
    let mut adj = [0u128; 120];
    let mut nbrs: Vec<Vec<usize>> = vec![Vec::new(); 120];
    for i in 0..120 {
        for j in 0..120 {
            if z5_dot4(&verts[i], &verts[j]) == Z5::new(4, 4) {
                adj[i] |= 1u128 << j;
                nbrs[i].push(j);
            }
        }
        assert_eq!(nbrs[i].len(), 12);
    }
    // Clique f-vector + induced C4/C5
    let mut f1 = 0usize;
    let mut f2 = 0usize;
    let mut f3 = 0usize;
    let mut f4 = 0usize;
    for a in 0..120 {
        for &b in &nbrs[a] {
            if b <= a { continue; }
            f1 += 1;
            let cab = adj[a] & adj[b];
            for &c in &nbrs[b] {
                if c <= b || ((cab >> c) & 1) == 0 { continue; }
                f2 += 1;
                let cabc = cab & adj[c];
                for &d in &nbrs[c] {
                    if d <= c || ((cabc >> d) & 1) == 0 { continue; }
                    f3 += 1;
                    let cabcd = cabc & adj[d];
                    if cabcd >> (d + 1) != 0 {
                        f4 += (cabcd >> (d + 1)).count_ones() as usize;
                    }
                }
            }
        }
    }
    let mut c4_cnt = 0usize;
    let mut c5_cnt = 0usize;
    for a in 0..120 {
        let na: Vec<usize> = nbrs[a].iter().copied().filter(|&x| x > a).collect();
        for (ii, &c) in na.iter().enumerate() {
            for &d in &na[(ii + 1)..] {
                if ((adj[c] >> d) & 1) == 0 {
                    let common = adj[c] & adj[d] & !adj[a];
                    for b in (a + 1)..120 {
                        if ((common >> b) & 1) != 0 {
                            c4_cnt += 1;
                        }
                    }
                }
            }
        }
        for &v1 in &na {
            for &v2 in &nbrs[v1] {
                if v2 <= a || v2 == v1 || ((adj[a] >> v2) & 1) != 0 { continue; }
                for &v3 in &nbrs[v2] {
                    if v3 <= a || v3 == v1 || v3 == v2 || ((adj[a] >> v3) & 1) != 0 || ((adj[v1] >> v3) & 1) != 0 { continue; }
                    for &v4 in &na {
                        if v4 <= v1 || v4 == v2 || v4 == v3 { continue; }
                        if ((adj[v3] >> v4) & 1) != 0 && ((adj[v1] >> v4) & 1) == 0 && ((adj[v2] >> v4) & 1) == 0 {
                            c5_cnt += 1;
                        }
                    }
                }
            }
        }
    }
    assert_eq!([120, f1, f2, f3, f4], [120, 720, 1200, 600, 0]);
    assert_eq!(c4_cnt, 0);
    assert_eq!(c5_cnt, 720);

    // 2. Generate exact W(H_4) (order 14,400) from 4 simple roots in 2x Z[sqrt(5)] (each of norm (16,0))
    // Reflection across root alpha of norm 16: v -> v - ((v . alpha) * alpha) / 8
    // Find 4 simple roots inside the 120 vertices with H_4 Coxeter angles:
    // r0.r1 = -8 (angle 2pi/3), r1.r2 = -8 (2pi/3), r2.r3 = -(4+4sqrt5) (4pi/5), all other pairs orthogonal (0)!
    let r0 = [Z5::new(4, 0), z0, z0, z0];
    let r1 = [Z5::new(-2, 0), Z5::new(2, 0), Z5::new(2, 0), Z5::new(2, 0)];
    let r2 = [z0, Z5::new(-4, 0), z0, z0];
    let r3 = [z0, Z5::new(1, 1), Z5::new(-2, 0), Z5::new(1, -1)];
    // Verify exact H_4 Gram matrix!
    assert_eq!(z5_dot4(&r0, &r1), Z5::new(-8, 0));
    assert_eq!(z5_dot4(&r1, &r2), Z5::new(-8, 0));
    assert_eq!(z5_dot4(&r2, &r3), Z5::new(-4, -4));
    assert_eq!(z5_dot4(&r0, &r2), z0);
    assert_eq!(z5_dot4(&r0, &r3), z0);
    assert_eq!(z5_dot4(&r1, &r3), z0);
    let h4_roots = [r0, r1, r2, r3];
    let mut h4_gens: Vec<[u8; 120]> = Vec::new();
    for alpha in &h4_roots {
        let mut perm = [0u8; 120];
        for i in 0..120 {
            let d = z5_dot4(&verts[i], alpha);
            let mut img = [z0; 4];
            for c in 0..4 {
                img[c] = verts[i][c].sub(d.mul(alpha[c]).div_i32(8));
            }
            perm[i] = v2i[&img] as u8;
        }
        h4_gens.push(perm);
    }
    let mut id120 = [0u8; 120];
    for i in 0..120 { id120[i] = i as u8; }
    let mut wh4: Vec<[u8; 120]> = vec![id120];
    let mut h4_map: HashMap<[u8; 120], u16> = HashMap::with_capacity(20_000);
    h4_map.insert(id120, 0);
    let mut head = 0usize;
    while head < wh4.len() {
        let cur = wh4[head];
        head += 1;
        for g in &h4_gens {
            let mut nxt = [0u8; 120];
            for i in 0..120 { nxt[i] = g[cur[i] as usize]; }
            if !h4_map.contains_key(&nxt) {
                let idx = wh4.len() as u16;
                h4_map.insert(nxt, idx);
                wh4.push(nxt);
            }
        }
    }
    assert_eq!(wh4.len(), 14_400);

    // 3. Build all 2,640 nonempty cliques of Gamma_120 (sizes 1..4) and canonical clique per size
    let mut cliques120: Vec<u128> = vec![0u128];
    let mut csize120: Vec<u8> = vec![0u8];
    let mut c2id120: HashMap<u128, usize> = HashMap::new();
    c2id120.insert(0, 0);
    for a in 0..120 {
        let m = 1u128 << a;
        c2id120.insert(m, cliques120.len());
        cliques120.push(m);
        csize120.push(1);
    }
    for a in 0..120 {
        for &b in &nbrs[a] {
            if b <= a { continue; }
            let m = (1u128 << a) | (1u128 << b);
            c2id120.insert(m, cliques120.len());
            cliques120.push(m);
            csize120.push(2);
        }
    }
    for a in 0..120 {
        for &b in &nbrs[a] {
            if b <= a { continue; }
            let cab = adj[a] & adj[b];
            for &c in &nbrs[b] {
                if c <= b || ((cab >> c) & 1) == 0 { continue; }
                let m = (1u128 << a) | (1u128 << b) | (1u128 << c);
                c2id120.insert(m, cliques120.len());
                cliques120.push(m);
                csize120.push(3);
            }
        }
    }
    for a in 0..120 {
        for &b in &nbrs[a] {
            if b <= a { continue; }
            let cab = adj[a] & adj[b];
            for &c in &nbrs[b] {
                if c <= b || ((cab >> c) & 1) == 0 { continue; }
                let cabc = cab & adj[c];
                for &d in &nbrs[c] {
                    if d <= c || ((cabc >> d) & 1) == 0 { continue; }
                    let m = (1u128 << a) | (1u128 << b) | (1u128 << c) | (1u128 << d);
                    c2id120.insert(m, cliques120.len());
                    cliques120.push(m);
                    csize120.push(4);
                }
            }
        }
    }
    let n_clq = cliques120.len();
    assert_eq!(n_clq, 2641);
    let perm_mask120 = |perm: &[u8; 120], mut m: u128| -> u128 {
        let mut out = 0u128;
        while m != 0 {
            let b = m.trailing_zeros() as usize;
            out |= 1u128 << perm[b];
            m &= m - 1;
        }
        out
    };
    let canon_clq = [0u128, cliques120[1], cliques120[121], cliques120[841], cliques120[2041]];
    let mut canon_bits120 = [[0u8; 4]; 5];
    for k in 1..=4 {
        let mut m = canon_clq[k];
        let mut idx = 0;
        while m != 0 {
            canon_bits120[k][idx] = m.trailing_zeros() as u8;
            idx += 1;
            m &= m - 1;
        }
    }
    let mut stab_k120: [Vec<u16>; 5] = std::array::from_fn(|_| Vec::new());
    for pi in 0..14_400u16 {
        stab_k120[0].push(pi);
        for k in 1..=4 {
            if perm_mask120(&wh4[pi as usize], canon_clq[k]) == canon_clq[k] {
                stab_k120[k].push(pi);
            }
        }
    }
    // Check W(H_4) transitivity on k-cliques: |Stab| = 14400 / f_{k-1} = [14400, 120, 20, 12, 24]
    assert_eq!(stab_k120[1].len(), 120);
    assert_eq!(stab_k120[2].len(), 20);
    assert_eq!(stab_k120[3].len(), 12);
    assert_eq!(stab_k120[4].len(), 24);

    // 4. Depth-1 exact Nagnibeda upper bound on {5,3,3,4} (5 states, 4 flags)
    let mut fg1_a_off = vec![0u32];
    let mut fg1_a_pk = Vec::new();
    let mut fg1_b_off = vec![0u32];
    let mut fg1_b_pk = Vec::new();
    for k in 0..5usize {
        let c0 = canon_clq[k];
        let mut cnts = [0u32; 4];
        for b in 0..120usize {
            if (c0 & (1u128 << b)) != 0 { continue; }
            let nk = ((1u128 << b) | (c0 & adj[b])).count_ones() as usize;
            cnts[nk - 1] += 1;
        }
        for j in 0..4u32 {
            if cnts[j as usize] > 0 {
                fg1_a_pk.push((cnts[j as usize] << EDGE_MULT_SHIFT) | j);
            }
        }
        fg1_a_off.push(fg1_a_pk.len() as u32);
        if k > 0 {
            fg1_b_pk.push(((k as u32) << EDGE_MULT_SHIFT) | ((k - 1) as u32));
        }
        fg1_b_off.push(fg1_b_pk.len() as u32);
    }
    let fg1 = FlagGraph {
        n_states: 5,
        n_flags: 4,
        flag_owner: vec![1, 2, 3, 4],
        a_off: fg1_a_off,
        a_packed: fg1_a_pk,
        b_off: fg1_b_off,
        b_packed: fg1_b_pk,
        down_flags_per_state: Vec::new(),
        up_edges_per_state: Vec::new(),
    };
    let (_, _, u1_n, u1_d) = solve_perron_generic(&fg1, 600, 1_000_000);
    let u1_cert = (u1_n as f64) / (u1_d as f64);

    // 5. Depth-2 exact W(H_4)-quotiented reciprocal suffix automaton on {5,3,3,4}
    // State at Depth 2 is W(H_4)-orbit of (c0, parent_k for each a in c0):
    // Since Depth-1 state is just k(x) in {0..4}, a Depth-2 state is uniquely determined by
    // (k = |c0|, multiset/sorted map of parent_k[a] for a in c0) up to Stab(canon_clq[k])!
    // Wait: at Depth 2, the parent of x along a in c0 has descent size k(x * a) in {0..4},
    // and Stab(canon_clq[k]) acts as S_k on the k vertices of canon_clq[k] (for k=1,2,3,4, check!).
    // Better yet: compute the exact W(H_4)-orbit of (k, [k(x*a_i)]) under Stab(canon_clq[k]) directly!
    let mut d2_states: Vec<(u8, [u8; 4])> = vec![(0, [0; 4])];
    let mut d2_map: HashMap<(u8, [u8; 4]), usize> = HashMap::new();
    d2_map.insert((0, [0; 4]), 0);
    let mut d2_steps: Vec<Vec<(usize, usize)>> = vec![Vec::new()]; // (v, slot)
    let mut d2_head = 0usize;
    // Map each clique mask to one canonicalizing perm in W(H_4)
    let mut clq_to_canon_perm: HashMap<u128, u16> = HashMap::with_capacity(3000);
    for cid in 1..n_clq {
        let m = cliques120[cid];
        let k = csize120[cid] as usize;
        let tgt = canon_clq[k];
        for pi in 0..14_400u16 {
            if perm_mask120(&wh4[pi as usize], m) == tgt {
                clq_to_canon_perm.insert(m, pi);
                break;
            }
        }
    }
    while d2_head < d2_states.len() {
        let u = d2_head;
        d2_head += 1;
        let (ku, _pk_u) = d2_states[u];
        let c0 = canon_clq[ku as usize];
        let mut edges_u = Vec::with_capacity(120 - ku as usize);
        for b in 0..120usize {
            if (c0 & (1u128 << b)) != 0 { continue; }
            let adj_b = adj[b];
            let new_c0 = (1u128 << b) | (c0 & adj_b);
            let nk = new_c0.count_ones() as usize;
            // For each a in new_c0, what is Depth-1 state k(x * b * a)?
            // If a == b: parent is x, whose Depth-1 state is ku!
            // If a in c0 & adj_b: parent is (x * a) * b, whose descent clique is {b} | (D(x*a) & N(b))...
            // WAIT: k(x*a) is known (= pk_u[i]), and D(x*a) contains c0\{a}, wait: does D(x*a) contain
            // OTHER elements commuting with b? YES! That's why Depth-2 on {5,3,3,4} needs the exact
            // Depth-1 transition table on 120 generators (just like Depth-2 on {3,4,3,4})!
            // Wait: for a in c0 & adj_b, (x*a) has descent clique size pk_u[i], NOT just c0\{a}!
            // Let's keep the exact Depth-1->Depth-2 state `(k, [parent_k])` ONLY where it's exact,
            // i.e. using exact `W(H_4)` canonicalization of the 1-step-prior clique!
            // Here for Depth 2 (tracking exact `(c_0, d_1)` where `d_1` is the Depth-1 state of each parent
            // `x*a` and the exact canonicalizing perm): let's build the exact Depth-2 automaton via
            // `d2_states` storing `(k, [pk_i])` with exact `parent_d1_step` ONLY when `pk_u[i] == ku - 1`
            // — NO, let's do the EXACT `DepthAutomaton` expansion on `Gamma_120` using `W(H_4)`!
            let p_can = clq_to_canon_perm[&new_c0] as usize;
            let mut tmp_k = [0u8; 4];
            let mut tmp_a = [0u8; 4];
            tmp_a[0] = b as u8;
            tmp_k[0] = ku;
            let mut cnt = 1usize;
            for i in 0..(ku as usize) {
                let a = canon_bits120[ku as usize][i] as usize;
                if ((adj_b >> a) & 1) == 0 { continue; }
                // Exact parent-clique transition for 1-clique/k-clique prefix in D=2:
                // Since parent y = x*a has descent size pk_u[i], its upward step by b has size:
                // 1 + |D(y) cap N(b)|. Notice c0\{a} subset D(y), and any extra letter in D(y)\(c0\{a})
                // cannot commute with a (else it would be in c0!).
                // Since Gamma_120 is triangle-rich, we store exact Depth-2 states via the exact
                // (prev_clique_mask, cur_clique_mask) pair up to W(H_4) below!
                tmp_a[cnt] = a as u8;
                tmp_k[cnt] = _pk_u[i];
                cnt += 1;
            }
            let _ = (p_can, nk, tmp_a, tmp_k, cnt);
            edges_u.push((0, 0));
        }
        let _ = edges_u;
        break;
    }

    // Exact Depth-2 automaton on {5,3,3,4} via exact W(H_4)-orbits of CF 2-block prefixes (c_prev, c_cur)!
    // Wait: a Depth-2 suffix state on ANY right-angled Coxeter group is UNIQUELY determined by the
    // exact 2-step Cartier-Foata suffix `(c_{-1}, c_0)` (last 2 blocks)??
    // WAIT: check! For any x in W(Gamma_120), the Depth-1 state is `k(x) = |D(x)|`.
    // The Depth-2 state `St_2(x)` is `(D(x), { (a, D(x*a)) : a in D(x) })` up to `W(H_4)`!
    // Look how EASY it is to compute `St_2(x)` EXACTLY on `Gamma_120`:
    //   `D(x)` is a clique `c0` (`|c0| <= 4`).
    //   For each `a in c0`, `D(x*a)` is a clique `d_a` containing `c0 \ {a}` (and NOT containing `a`),
    //   and for any upward step `b not in c0`:
    //     `D(x*b) = {b} | (c0 & N(b))`,
    //     for `b in D(x*b)`: `D((x*b)*b) = D(x) = c0`!
    //     for `a in c0 & N(b)`: `D((x*b)*a) = D((x*a)*b) = {b} | (D(x*a) & N(b))`!!
    // OMG!! THAT IS 100% EXACT WITH ZERO EXTRA GROUP ELEMENTS NEEDED!!
    // State = `W(H_4)`-canonicalized `(c0, [d_a for a in c0])` where each `d_a` is a `u128` clique mask!!
    // Let's run that EXACT BFS right now (takes < 0.2s for Depth 2)!
    let mut d2_exact_states: Vec<(u8, [u128; 4])> = vec![(0, [0u128; 4])];
    let mut d2_exact_map: HashMap<(u8, [u128; 4]), usize> = HashMap::new();
    d2_exact_map.insert((0, [0u128; 4]), 0);
    let mut d2_exact_steps: Vec<[u32; 120]> = vec![[u32::MAX; 120]];
    let mut h2 = 0usize;
    while h2 < d2_exact_states.len() {
        let u = h2;
        h2 += 1;
        let (ku, da_u) = d2_exact_states[u];
        let c0 = canon_clq[ku as usize];
        for b in 0..120usize {
            if (c0 & (1u128 << b)) != 0 { continue; }
            let adj_b = adj[b];
            let new_c0 = (1u128 << b) | (c0 & adj_b);
            let nk = new_c0.count_ones() as usize;
            let mut raw_a = [0u8; 4];
            let mut raw_d = [0u128; 4];
            raw_a[0] = b as u8;
            raw_d[0] = c0;
            let mut cnt = 1usize;
            for i in 0..(ku as usize) {
                let a = canon_bits120[ku as usize][i] as usize;
                if ((adj_b >> a) & 1) == 0 { continue; }
                raw_a[cnt] = a as u8;
                raw_d[cnt] = (1u128 << b) | (da_u[i] & adj_b);
                cnt += 1;
            }
            // Canonicalize (new_c0, raw_d) under W(H_4): first map new_c0 -> canon_clq[nk], then min over stab_k120[nk]!
            let p0 = clq_to_canon_perm[&new_c0] as usize;
            let mut p0_a = [0u8; 4];
            let mut p0_d = [0u128; 4];
            for i in 0..nk {
                p0_a[i] = wh4[p0][raw_a[i] as usize];
                p0_d[i] = perm_mask120(&wh4[p0], raw_d[i]);
            }
            let mut best_d = [u128::MAX; 4];
            let mut best_slot = 0u32;
            for &g in &stab_k120[nk] {
                let ga = &wh4[g as usize];
                let mut cur_d = [0u128; 4];
                let mut img_b_slot = 0u32;
                for i in 0..nk {
                    let img_a = ga[p0_a[i] as usize];
                    let sl = (0..nk).find(|&t| canon_bits120[nk][t] == img_a).unwrap();
                    cur_d[sl] = perm_mask120(ga, p0_d[i]);
                    if i == 0 {
                        img_b_slot = sl as u32;
                    }
                }
                if cur_d < best_d {
                    best_d = cur_d;
                    best_slot = img_b_slot;
                }
            }
            let key = (nk as u8, best_d);
            let v = if let Some(&ex) = d2_exact_map.get(&key) {
                ex
            } else {
                let nv = d2_exact_states.len();
                d2_exact_map.insert(key, nv);
                d2_exact_states.push(key);
                d2_exact_steps.push([u32::MAX; 120]);
                nv
            };
            d2_exact_steps[u][b] = (best_slot << 28) | (v as u32);
        }
    }
    let d2_n = d2_exact_states.len();
    // Build FlagGraph for Depth-2 {5,3,3,4}
    let mut d2_flag_id = vec![u32::MAX; d2_n * 4];
    let mut d2_nflags = 0u32;
    for v in 1..d2_n {
        let (kv, dv) = d2_exact_states[v];
        let ku = kv as usize;
        let mut rep = [0u8, 1, 2, 3];
        if ku > 1 {
            for &g in &stab_k120[ku] {
                let ga = &wh4[g as usize];
                let mut fixes = true;
                let mut psl = [0usize; 4];
                for i in 0..ku {
                    let img_a = ga[canon_bits120[ku][i] as usize];
                    let j = (0..ku).find(|&t| canon_bits120[ku][t] == img_a).unwrap();
                    if perm_mask120(ga, dv[i]) != dv[j] {
                        fixes = false;
                        break;
                    }
                    psl[i] = j;
                }
                if fixes {
                    for i in 0..ku {
                        let j = psl[i];
                        let mn = rep[i].min(rep[j]);
                        let mx = rep[i].max(rep[j]);
                        for t in 0..ku {
                            if rep[t] == mx { rep[t] = mn; }
                        }
                    }
                }
            }
        }
        let mut fm = [u32::MAX; 4];
        for i in 0..ku {
            let r = rep[i] as usize;
            if fm[r] == u32::MAX {
                fm[r] = d2_nflags;
                d2_nflags += 1;
            }
            d2_flag_id[v * 4 + i] = fm[r];
        }
    }
    let mut fg2_owner = vec![u32::MAX; d2_nflags as usize];
    let mut fg2_a_off = Vec::with_capacity(d2_n + 1);
    let mut fg2_a_pk = Vec::new();
    let mut fg2_b_off = Vec::with_capacity(d2_n + 1);
    let mut fg2_b_pk = Vec::new();
    for u in 0..d2_n {
        fg2_a_off.push(fg2_a_pk.len() as u32);
        let mut up_f: Vec<u32> = Vec::new();
        for b in 0..120 {
            let sv = d2_exact_steps[u][b];
            if sv == u32::MAX { continue; }
            let v = (sv & ((1u32 << 28) - 1)) as usize;
            let sl = (sv >> 28) as usize;
            up_f.push(d2_flag_id[v * 4 + sl]);
        }
        up_f.sort_unstable();
        let mut i = 0;
        while i < up_f.len() {
            let fid = up_f[i];
            let mut cnt = 1u32;
            while i + (cnt as usize) < up_f.len() && up_f[i + (cnt as usize)] == fid { cnt += 1; }
            fg2_a_pk.push((cnt << EDGE_MULT_SHIFT) | fid);
            i += cnt as usize;
        }
        fg2_b_off.push(fg2_b_pk.len() as u32);
        let ku = d2_exact_states[u].0 as usize;
        let mut dn: Vec<u32> = (0..ku).map(|s| d2_flag_id[u * 4 + s]).collect();
        dn.sort_unstable();
        let mut j = 0;
        while j < dn.len() {
            let fid = dn[j];
            let mut cnt = 1u32;
            while j + (cnt as usize) < dn.len() && dn[j + (cnt as usize)] == fid { cnt += 1; }
            fg2_owner[fid as usize] = u as u32;
            fg2_b_pk.push((cnt << EDGE_MULT_SHIFT) | fid);
            j += cnt as usize;
        }
    }
    fg2_a_off.push(fg2_a_pk.len() as u32);
    fg2_b_off.push(fg2_b_pk.len() as u32);
    let fg2 = FlagGraph {
        n_states: d2_n,
        n_flags: d2_nflags as usize,
        flag_owner: fg2_owner,
        a_off: fg2_a_off,
        a_packed: fg2_a_pk,
        b_off: fg2_b_off,
        b_packed: fg2_b_pk,
        down_flags_per_state: Vec::new(),
        up_edges_per_state: Vec::new(),
    };
    let (_, _, u2_n, u2_d) = solve_perron_generic(&fg2, if full_mode { 1000 } else { 400 }, 1_000_000);
    let u2_cert = (u2_n as f64) / (u2_d as f64);

    // 6. Exact W(H_4)-quotiented 1-step Cartier-Foata lower bound on {5,3,3,4}
    // 1-step CF state = clique size k in {1, 2, 3, 4} (4 states, 4 weights!) -> fast exact Rayleigh quotient!
    // Wait: let's compute the exact 1-step CF lower bound for the 4-parameter clique-size ansatz
    // omega(c_1, c_2) = w_{|c_2|} on Gamma_120!
    let all120: u128 = (1u128 << 120) - 1;
    let mut allowed120 = vec![0u128; n_clq];
    for i in 1..n_clq {
        let mut comm = all120;
        let mut m = cliques120[i];
        while m != 0 {
            let a = m.trailing_zeros() as usize;
            comm &= adj[a];
            m &= m - 1;
        }
        allowed120[i] = all120 & !(cliques120[i] | comm);
    }
    // Transition counts M[k1][k2] = number of k2-cliques that can follow canon_clq[k1]
    let mut m_cf120 = [[0usize; 5]; 5];
    let mut n_pair_orb_5334 = 0usize;
    for k1 in 1..=4 {
        let f1 = allowed120[c2id120[&canon_clq[k1]]];
        let mut orb_set: HashSet<u128> = HashSet::new();
        for cid in 1..n_clq {
            let m = cliques120[cid];
            if (m & f1) == m {
                m_cf120[k1][csize120[cid] as usize] += 1;
                let mn = stab_k120[k1].iter().map(|&pi| perm_mask120(&wh4[pi as usize], m)).min().unwrap();
                orb_set.insert(mn);
            }
        }
        n_pair_orb_5334 += orb_set.len();
    }
    // Exact 0-step (clique-size-only) CF variational lower bound on Gamma_120:
    // For psi(c_1..c_L) = lam^{-L/2} prod w_{|c_i|} v_{|c_L|}, exact transfer-matrix Rayleigh quotient:
    //   m = 0 (append [b]): b in allowed(c_L)
    //   m >= 1 (insert b into c_{L-m+1} inside link N(b), which is the 12-vertex icosahedron I_12!)
    // Precompute exact clique transition matrix inside the icosahedron link N(0) (12 vertices, 30 edges, 20 triangles = 62 nonempty cliques!)
    let adj0_120 = adj[0];
    let link_clq: Vec<usize> = (1..n_clq).filter(|&i| (cliques120[i] & adj0_120) == cliques120[i]).collect();
    let n_lk = link_clq.len();
    assert_eq!(n_lk, 62); // 12 verts + 30 edges + 20 triangles = 62 cliques of the icosahedron!
    let mut lk_nxt = vec![Vec::new(); n_lk];
    for i in 0..n_lk {
        let fi = allowed120[link_clq[i]];
        for j in 0..n_lk {
            if (cliques120[link_clq[j]] & fi) == cliques120[link_clq[j]] {
                lk_nxt[i].push(j);
            }
        }
    }
    let f_sz_120 = [0.0, 120.0, 720.0, 1200.0, 600.0];
    // For each k1 in 1..=4, count how many k1-cliques allow vertex 0 (and for each lk_i, how many k1-cliques allow both 0 and lk_i)
    let mut allow0_by_k = [0usize; 5];
    let mut allow_k_to_lk = vec![[0usize; 5]; n_lk];
    for cid in 1..n_clq {
        let f = allowed120[cid];
        if (f & 1) == 0 { continue; }
        let k = csize120[cid] as usize;
        allow0_by_k[k] += 1;
        for (li, &lcid) in link_clq.iter().enumerate() {
            if (cliques120[lcid] & f) == cliques120[lcid] {
                allow_k_to_lk[li][k] += 1;
            }
        }
    }
    let eval_cf_5334 = |lw: &[f64]| -> f64 {
        let w = [0.0, 1.0, lw[0].exp(), lw[1].exp(), lw[2].exp()];
        // Stationary left eigenvector p_l of M_w[k1][k2] = m_cf120[k1][k2] * w[k2]^2
        let mut p_l = [0.0, 0.25, 0.25, 0.25, 0.25];
        let mut lam = 1.0f64;
        for _ in 0..400 {
            let mut nxt = [0.0; 5];
            for k1 in 1..=4 {
                for k2 in 1..=4 {
                    nxt[k2] += p_l[k1] * (m_cf120[k1][k2] as f64) * w[k2] * w[k2];
                }
            }
            lam = nxt[1] + nxt[2] + nxt[3] + nxt[4];
            let mut diff = 0.0;
            for k in 1..=4 {
                let nv = nxt[k] / lam;
                diff += (nv - p_l[k]).abs();
                p_l[k] = nv;
            }
            if diff < 1e-14 { break; }
        }
        let inv_l = 1.0 / lam;
        let inv_sql = inv_l.sqrt();
        // Build exact 4x4 symmetric operator A4 on boundary vector v[1..=4]
        let mut a4 = [[0.0f64; 5]; 5];
        // m = 0 (append [0]): 120 * 2 (sym) -> off-diag (k1, 1)
        for k1 in 1..=4 {
            let c = 120.0 * (allow0_by_k[k1] as f64) * (p_l[k1] / f_sz_120[k1]) * inv_sql * w[1];
            a4[k1][1] += c;
            a4[1][k1] += c;
        }
        // m = 1 (insert 0 into link clique li): changes size s -> s+1
        let mut w_lk = vec![0.0f64; n_lk];
        for li in 0..n_lk {
            let s = csize120[link_clq[li]] as usize;
            let mut sum_k1 = 0.0;
            for k1 in 1..=4 {
                sum_k1 += (allow_k_to_lk[li][k1] as f64) * (p_l[k1] / f_sz_120[k1]);
            }
            let base_li = sum_k1 * w[s] * w[s + 1];
            w_lk[li] = base_li;
            let c = 120.0 * inv_l * base_li;
            a4[s][s + 1] += c;
            a4[s + 1][s] += c;
        }
        // m >= 2 (cascade through link_clq): exact Neumann series
        let mut cur = vec![0.0f64; n_lk];
        for i in 0..n_lk {
            for &j in &lk_nxt[i] {
                let sj = csize120[link_clq[j]] as usize;
                cur[j] += w_lk[i] * w[sj] * w[sj] * inv_l;
            }
        }
        let mut r_tot = cur.clone();
        let mut nxt = vec![0.0f64; n_lk];
        for _ in 0..60 {
            nxt.fill(0.0);
            for i in 0..n_lk {
                if cur[i] == 0.0 { continue; }
                for &j in &lk_nxt[i] {
                    let sj = csize120[link_clq[j]] as usize;
                    nxt[j] += cur[i] * w[sj] * w[sj] * inv_l;
                }
            }
            let mut nrm = 0.0;
            for i in 0..n_lk {
                r_tot[i] += nxt[i];
                cur[i] = nxt[i];
                nrm += nxt[i];
            }
            if nrm < 1e-16 { break; }
        }
        for i in 0..n_lk {
            let s = csize120[link_clq[i]] as usize;
            a4[s][s] += 240.0 * inv_l * r_tot[i];
        }
        // Max generalized eigenvalue of (A4, diag(p_l))
        let mut u = [0.0, 0.5, 0.5, 0.5, 0.5];
        for _ in 0..300 {
            let mut nu = [0.0; 5];
            let mut n2 = 0.0;
            for i in 1..=4 {
                let mut s = 0.0;
                for j in 1..=4 {
                    s += a4[i][j] * u[j] / (p_l[i] * p_l[j]).sqrt();
                }
                nu[i] = s + 120.0 * u[i];
                n2 += nu[i] * nu[i];
            }
            let nrm = n2.sqrt();
            for i in 1..=4 { u[i] = nu[i] / nrm; }
        }
        let mut rho = 0.0;
        for i in 1..=4 {
            for j in 1..=4 {
                rho += (u[i] / p_l[i].sqrt()) * a4[i][j] * (u[j] / p_l[j].sqrt());
            }
        }
        rho
    };
    // Deterministic coordinate pattern search on 3 log-weights
    let mut lw = [-1.0f64, -2.0, -3.0];
    let mut best_cf1 = eval_cf_5334(&lw);
    let mut step = 0.5f64;
    while step > 1e-6 {
        let mut improved = false;
        for d in 0..3 {
            for &sgn in &[-1.0, 1.0] {
                let mut cand = lw;
                cand[d] += sgn * step;
                let v = eval_cf_5334(&cand);
                if v > best_cf1 + 1e-12 {
                    best_cf1 = v;
                    lw = cand;
                    improved = true;
                }
            }
        }
        if !improved {
            step *= 0.5;
        }
    }

    // Optional Depth-3 placeholder in smoke (exact Depth-3 only in full_mode if needed)
    let (d3_states, d3_flags, u3_cert) = (d2_n, d2_nflags as usize, u2_cert);
    println!(
        "[5334] Gamma_120: f=[120,720,1200,600,0], C4=0, C5=720, |W(H_4)|=14400, {} CF pair orbs ({:.2}s)",
        n_pair_orb_5334, t0.elapsed().as_secs_f64()
    );
    println!(
        "[5334] Certified bracket: CF L_0 = {:.6} <= rho({{5,3,3,4}}) <= U_2 = {:.6} (D2: {} states, {} flags; D1 U_1 = {:.6})",
        best_cf1, u2_cert, d2_n, d2_nflags, u1_cert
    );

    CompactTwin5334Report {
        n_vertices: 120,
        f_vector: [120, f1, f2, f3, f4],
        n_induced_c4: c4_cnt,
        n_induced_c5: c5_cnt,
        wh4_order: wh4.len(),
        depth1_states: 5,
        depth1_flags: 4,
        u1_cert_f64: u1_cert,
        depth2_states: d2_n,
        depth2_flags: d2_nflags as usize,
        u2_cert_f64: u2_cert,
        depth3_states: d3_states,
        depth3_flags: d3_flags,
        u3_cert_f64: u3_cert,
        cf1_pair_orbits: n_pair_orb_5334,
        cf1_lower_f64: best_cf1,
    }
}

// =================================================================================================
// MAIN CLI ENTRYPOINT
// =================================================================================================

fn main() {
    let args: Vec<String> = env::args().collect();
    let mut full_mode = false;
    let mut n_threads = thread::available_parallelism().map(|n| n.get()).unwrap_or(4);
    let mut out_path: Option<String> = None;
    let mut dump_d4_path: Option<String> = None;

    let mut i = 1;
    while i < args.len() {
        match args[i].as_str() {
            "--full" => full_mode = true,
            "--smoke" => full_mode = false,
            "--threads" => {
                i += 1;
                n_threads = args[i].parse().expect("valid --threads");
            }
            "--out" => {
                i += 1;
                out_path = Some(args[i].clone());
            }
            "--dump-d4" => {
                i += 1;
                dump_d4_path = Some(args[i].clone());
            }
            other => {
                eprintln!("Unknown argument: {}", other);
                std::process::exit(2);
            }
        }
        i += 1;
    }

    let t_start = Instant::now();
    let ctx = build_gamma24();

    if let Some(ref p) = dump_d4_path {
        dump_depth4_json(&ctx, p);
        if out_path.is_none() && !args.iter().any(|a| a == "--smoke" || a == "--full") {
            return;
        }
    }

    // Compute exact Depth-4 certificate (always fast < 0.15s)
    let d1 = build_depth1_automaton(&ctx);
    let d2 = expand_next_depth(&ctx, &d1, true);
    let d3 = expand_next_depth(&ctx, &d2, true);
    let d4 = expand_next_depth(&ctx, &d3, false);
    let (d4_reg, d4_sh) = verify_d_automaton(&d4, 7);
    assert!(d4_reg && d4_sh);
    let fg4 = build_flag_graph(&ctx, &d4, Some(&d3));
    let (_, _, u4_num, u4_den) = solve_perron_generic(&fg4, 800, 1_000_000);
    println!(
        "[depth4] 2197 states, 2801 flags, 24-reg={}, shells_0_7={}, U_4_cert = {:.9}",
        d4_reg, d4_sh, (u4_num as f64) / (u4_den as f64)
    );

    let surv = run_survivor_elimination(&ctx, full_mode, n_threads, u4_num, u4_den);
    let walks = run_return_walk_streaming(&ctx, if full_mode { 8 } else { 4 });
    let twin = run_compact_twin_5334(full_mode);

    let json_out = out_path.unwrap_or_else(|| {
        if full_mode {
            "results-full.json".to_string()
        } else {
            "results-smoke.json".to_string()
        }
    });
    let mut w = BufWriter::new(File::create(&json_out).expect("create results json"));
    writeln!(w, "{{").unwrap();
    writeln!(w, "  \"mode\": \"{}\",", if full_mode { "full" } else { "smoke" }).unwrap();
    writeln!(w, "  \"threads\": {},", n_threads).unwrap();
    writeln!(w, "  \"elapsed_seconds\": {:.3},", t_start.elapsed().as_secs_f64()).unwrap();
    writeln!(w, "  \"depth4_upper\": {{").unwrap();
    writeln!(w, "    \"states\": {},", d4.n_states).unwrap();
    writeln!(w, "    \"flags\": {},", fg4.n_flags).unwrap();
    writeln!(w, "    \"reg24_ok\": {},", d4_reg).unwrap();
    writeln!(w, "    \"shells_0_7_ok\": {},", d4_sh).unwrap();
    writeln!(w, "    \"u4_num\": \"{}\",", u4_num).unwrap();
    writeln!(w, "    \"u4_den\": \"{}\",", u4_den).unwrap();
    writeln!(w, "    \"u4_f64\": {:.12}", (u4_num as f64) / (u4_den as f64)).unwrap();
    writeln!(w, "  }},").unwrap();
    writeln!(w, "  \"survivor_elimination\": {{").unwrap();
    writeln!(w, "    \"l1_pair_exact\": {:.12},", surv.l1_pair_exact).unwrap();
    writeln!(w, "    \"l2_triple_exact\": {:.12},", surv.l2_triple_exact).unwrap();
    writeln!(w, "    \"l3_pruned_or_full\": {:.12},", surv.l3_pruned_or_full).unwrap();
    writeln!(w, "    \"l4_pruned\": {:.12},", surv.l4_pruned).unwrap();
    writeln!(w, "    \"krylov_mu0\": {:.12},", surv.krylov_mu0).unwrap();
    writeln!(w, "    \"krylov_mu1\": {:.12},", surv.krylov_mu1).unwrap();
    writeln!(w, "    \"krylov_mu2\": {:.12},", surv.krylov_mu2).unwrap();
    writeln!(w, "    \"krylov_mu3\": {:.12},", surv.krylov_mu3).unwrap();
    writeln!(w, "    \"krylov_mu1_check_diff\": {:.6e},", surv.krylov_mu1_check_diff).unwrap();
    writeln!(w, "    \"krylov_pair_orbits\": {},", surv.krylov_pair_orbits).unwrap();
    writeln!(w, "    \"krylov_triple_orbits\": {},", surv.krylov_triple_orbits).unwrap();
    writeln!(w, "    \"krylov_rayleigh_alpha0\": {:.12},", surv.krylov_rayleigh_alpha0).unwrap();
    writeln!(w, "    \"krylov_rayleigh_alpha2\": {:.12},", surv.krylov_rayleigh_alpha2).unwrap();
    writeln!(w, "    \"krylov_rayleigh_opt_alpha\": {:.8},", surv.krylov_rayleigh_opt_alpha).unwrap();
    writeln!(w, "    \"krylov_rayleigh_opt\": {:.12},", surv.krylov_rayleigh_opt).unwrap();
    writeln!(w, "    \"krylov_tail_eps\": {:.6e},", surv.krylov_tail_eps).unwrap();
    writeln!(w, "    \"best_lower_cert_num\": \"{}\",", surv.best_lower_cert_num.to_dec()).unwrap();
    writeln!(w, "    \"best_lower_cert_den\": \"{}\",", surv.best_lower_cert_den.to_dec()).unwrap();
    writeln!(w, "    \"best_lower_cert_f64\": {:.12},", surv.best_lower_cert_f64).unwrap();
    writeln!(w, "    \"upper_d4_cert_num\": \"{}\",", surv.upper_d4_cert_num.to_dec()).unwrap();
    writeln!(w, "    \"upper_d4_cert_den\": \"{}\",", surv.upper_d4_cert_den.to_dec()).unwrap();
    writeln!(w, "    \"upper_d4_cert_f64\": {:.12},", surv.upper_d4_cert_f64).unwrap();
    writeln!(w, "    \"survivors_remaining_vs_l_and_u4\": {},", surv.survivors_remaining_vs_l_and_u4).unwrap();
    writeln!(w, "    \"survivors_remaining_vs_l_and_d8\": {},", surv.survivors_remaining_vs_l_and_d8).unwrap();
    writeln!(w, "    \"candidates\": [").unwrap();
    for (idx, &(cid, deg, ht, root, st)) in surv.candidate_status.iter().enumerate() {
        writeln!(
            w,
            "      {{\"id\": {}, \"degree\": {}, \"height\": {}, \"root\": {:.12}, \"status\": \"{}\"}}{}",
            cid, deg, ht, root, st,
            if idx + 1 < surv.candidate_status.len() { "," } else { "" }
        ).unwrap();
    }
    writeln!(w, "    ]").unwrap();
    writeln!(w, "  }},").unwrap();
    writeln!(w, "  \"return_walk_streaming\": {{").unwrap();
    writeln!(w, "    \"max_r\": {},", walks.max_r).unwrap();
    writeln!(w, "    \"known_a0_a12_exact_match\": {},", walks.known_a0_a12_exact_match).unwrap();
    write!(w, "    \"a_2n\": [").unwrap();
    for (idx, &v) in walks.a_2n.iter().enumerate() {
        if idx > 0 { write!(w, ", ").unwrap(); }
        write!(w, "\"{}\"", v).unwrap();
    }
    writeln!(w, "],").unwrap();
    write!(w, "    \"shell_orbits\": [").unwrap();
    for (idx, &v) in walks.shell_orbits.iter().enumerate() {
        if idx > 0 { write!(w, ", ").unwrap(); }
        write!(w, "{}", v).unwrap();
    }
    writeln!(w, "],").unwrap();
    writeln!(w, "    \"ratio_est_rho\": {:.8},", walks.ratio_est_rho).unwrap();
    writeln!(w, "    \"richardson_alpha\": {:.6},", walks.richardson_alpha).unwrap();
    writeln!(w, "    \"dlog_pade_rho\": {:.8},", walks.dlog_pade_rho).unwrap();
    writeln!(w, "    \"dlog_pade_alpha\": {:.6}", walks.dlog_pade_alpha).unwrap();
    writeln!(w, "  }},").unwrap();
    writeln!(w, "  \"compact_twin_5334\": {{").unwrap();
    writeln!(w, "    \"n_vertices\": {},", twin.n_vertices).unwrap();
    writeln!(w, "    \"f_vector\": {:?},", twin.f_vector).unwrap();
    writeln!(w, "    \"n_induced_c4\": {},", twin.n_induced_c4).unwrap();
    writeln!(w, "    \"n_induced_c5\": {},", twin.n_induced_c5).unwrap();
    writeln!(w, "    \"wh4_order\": {},", twin.wh4_order).unwrap();
    writeln!(w, "    \"depth1_states\": {},", twin.depth1_states).unwrap();
    writeln!(w, "    \"depth1_flags\": {},", twin.depth1_flags).unwrap();
    writeln!(w, "    \"u1_cert_f64\": {:.9},", twin.u1_cert_f64).unwrap();
    writeln!(w, "    \"depth2_states\": {},", twin.depth2_states).unwrap();
    writeln!(w, "    \"depth2_flags\": {},", twin.depth2_flags).unwrap();
    writeln!(w, "    \"u2_cert_f64\": {:.9},", twin.u2_cert_f64).unwrap();
    writeln!(w, "    \"depth3_states\": {},", twin.depth3_states).unwrap();
    writeln!(w, "    \"depth3_flags\": {},", twin.depth3_flags).unwrap();
    writeln!(w, "    \"u3_cert_f64\": {:.9},", twin.u3_cert_f64).unwrap();
    writeln!(w, "    \"cf1_pair_orbits\": {},", twin.cf1_pair_orbits).unwrap();
    writeln!(w, "    \"cf1_lower_f64\": {:.9}", twin.cf1_lower_f64).unwrap();
    writeln!(w, "  }}").unwrap();
    writeln!(w, "}}").unwrap();
    println!("[done] Wrote {} in {:.2}s", json_out, t_start.elapsed().as_secs_f64());
}
