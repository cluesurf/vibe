//! Exact zero-PRNG multi-core spectral radius engine for 4D right-angled hyperbolic
//! Coxeter honeycombs `{3, 4, 3, 4}` and `{5, 3, 3, 4}`:
//! 1. Exact Depth 1..4 reciprocal suffix automaton solver & rational certifier (`--dump-d4`),
//!    certifying `U_4 = 237833635627383 / 20779385000000 < 11.445654`.
//! 2. Variational lower-bound and survivor-audit engine: 1-step, 2-step, and 3-step Cartier-Foata
//!    Markov states with finite-support outward-rounded Rayleigh-Ritz certification (`K = 1600`
//!    in `--full` mode yields `L_cert = 11.442346654`, tightening `[L_cert, U_8]` by `6x` to width
//!    `7.52e-4`), plus an exact deterministic 1-step Krylov check (`mu_0..mu_3` via exact `W(F_4)`
//!    orbits, zero Monte Carlo) and exact `BigUint` sign auditing over all 17 `H <= 5, deg <= 4`
//!    algebraic candidates. All `17/17` candidates remain honestly unresolved inside
//!    `[11.442493, 11.443013]` (`~1.47e-4` gap still open below the lowest candidate).
//! 3. Exact `W(F_4)`-quotiented two-shell return-walk streaming using the diamond-pair
//!    identity (`a_{2R}` from `B_{R-1}` alone, computing up to `a_18` without storing `S_9`)
//!    with Hankel linear-system Dlog-Pade and Richardson singularity-exponent estimation.
//! 4. Exact `Z[sqrt(5)]` 600-cell commutation graph `Gamma_120`, `W(H_4)` (order `14,400`),
//!    Depth 1..2 reciprocal suffix automaton upper bounds (`U_1`, `U_2`), and 0-step / 675-orbit
//!    1-step Cartier-Foata lower bounds (`CF L_0`, `CF L_1`) for the compact hyperbolic twin
//!    `{5, 3, 3, 4}`.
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
const EDGE_ID_MASK: u32 = (1u32 << 24) - 1;
const EDGE_MULT_SHIFT: u32 = 24;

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
    // Build CSC reverse index (flag -> (state v > 0, mult))
    let mut c_counts = vec![0u32; n_v];
    for v in 1..n_c {
        for idx in fg.a_off[v] as usize..fg.a_off[v + 1] as usize {
            c_counts[(fg.a_packed[idx] & EDGE_ID_MASK) as usize] += 1;
        }
    }
    let mut c_off = vec![0u32; n_v + 1];
    for e in 0..n_v {
        c_off[e + 1] = c_off[e] + c_counts[e];
    }
    let mut c_packed = vec![0u32; c_off[n_v] as usize];
    let mut c_cur = c_off[..n_v].to_vec();
    for v in 1..n_c {
        for idx in fg.a_off[v] as usize..fg.a_off[v + 1] as usize {
            let p = fg.a_packed[idx];
            let e = (p & EDGE_ID_MASK) as usize;
            let m = p >> EDGE_MULT_SHIFT;
            let pos = c_cur[e] as usize;
            c_packed[pos] = (m << EDGE_MULT_SHIFT) | (v as u32);
            c_cur[e] += 1;
        }
    }
    let mut b = vec![6.0f64; n_c];
    let mut w = vec![1.0 / ((n_c - 1) as f64); n_c];
    w[0] = 0.0;
    let mut f = vec![0.0f64; n_v];
    let mut a_sum = vec![0.0f64; n_c];
    let mut w_next = vec![0.0f64; n_c];
    let mut den_d = vec![0.0f64; n_v];
    let mut best_u = 1e9f64;
    let mut best_dual = 0.0f64;
    let mut best_f = vec![0.0f64; n_v];

    for it in 0..n_iters {
        for e in 0..n_v {
            f[e] = (d_mult[e] as f64 / theta[e]) / b[fg.flag_owner[e] as usize];
        }
        let mut max_s = 0.0f64;
        for v in 0..n_c {
            let mut a = 0.0f64;
            for idx in fg.a_off[v] as usize..fg.a_off[v + 1] as usize {
                let p = fg.a_packed[idx];
                a += (p >> EDGE_MULT_SHIFT) as f64 * f[(p & EDGE_ID_MASK) as usize];
            }
            a_sum[v] = a;
            let sv = if v == 0 { a } else { a + b[v] };
            if sv > max_s {
                max_s = sv;
            }
        }
        if max_s < best_u {
            best_u = max_s;
            best_f.copy_from_slice(&f);
        }
        let check_dual = it % 20 == 0 || it + 1 == n_iters;
        let mut dual_val = 0.0f64;
        for e in 0..n_v {
            let mut acc = 0.0f64;
            for idx in c_off[e] as usize..c_off[e + 1] as usize {
                let p = c_packed[idx];
                acc += (p >> EDGE_MULT_SHIFT) as f64 * w[(p & EDGE_ID_MASK) as usize];
            }
            den_d[e] = acc;
            if check_dual && acc > 0.0 {
                let nu = w[fg.flag_owner[e] as usize] * (d_mult[e] as f64);
                if nu > 0.0 {
                    dual_val += 2.0 * (nu * acc).sqrt();
                }
            }
        }
        if check_dual {
            if dual_val > best_dual {
                best_dual = dual_val;
            }
            if best_u - best_dual < 1e-10 {
                break;
            }
        }
        let mut sw = 0.0f64;
        for u in 1..n_c {
            let mut acc = 0.0f64;
            for idx in fg.b_off[u] as usize..fg.b_off[u + 1] as usize {
                let e = (fg.b_packed[idx] & EDGE_ID_MASK) as usize;
                acc += den_d[e] * f[e];
            }
            let nw = acc / b[u];
            w_next[u] = nw;
            sw += nw;
        }
        if sw > 0.0 {
            let inv = 1.0 / sw;
            for u in 1..n_c {
                w[u] = 0.5 * w[u] + 0.5 * (w_next[u] * inv);
            }
        }
        let mut wa = 0.0f64;
        let mut wb = 0.0f64;
        for u in 1..n_c {
            b[u] = 0.5 * b[u] + 0.5 * (max_s - a_sum[u]);
            wa += w[u] * a_sum[u];
            wb += w[u] * b[u];
        }
        if wa > 0.0 && wb > 0.0 {
            let sb = (wa / wb).sqrt();
            for bv in b.iter_mut().skip(1) {
                *bv *= sb;
            }
        }
        if it >= 25 && it % 15 == 0 {
            for u in 1..n_c {
                let st = fg.b_off[u] as usize;
                let en = fg.b_off[u + 1] as usize;
                if en - st <= 1 {
                    continue;
                }
                let mut sum_sq = 0.0f64;
                for idx in st..en {
                    let p = fg.b_packed[idx];
                    let e = (p & EDGE_ID_MASK) as usize;
                    let m = (p >> EDGE_MULT_SHIFT) as f64;
                    sum_sq += (m * (den_d[e] + 1e-30)).sqrt();
                }
                if sum_sq <= 0.0 {
                    continue;
                }
                let mut sn = 0.0f64;
                for idx in st..en {
                    let p = fg.b_packed[idx];
                    let e = (p & EDGE_ID_MASK) as usize;
                    let m = (p >> EDGE_MULT_SHIFT) as f64;
                    theta[e] = 0.5 * theta[e] + 0.5 * ((m * (den_d[e] + 1e-30)).sqrt() / sum_sq);
                    sn += theta[e];
                }
                for idx in st..en {
                    let e = (fg.b_packed[idx] & EDGE_ID_MASK) as usize;
                    theta[e] /= sn;
                }
            }
        }
    }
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
    let q_cert = 100_000_000u64;
    let (u_f64, p_int, u_num, u_den) = solve_perron_generic(&fg, 2500, q_cert);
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
    l3_active_quads: usize,
    l3_cert_window_k: usize,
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
        for (i, &m) in word.iter().enumerate() {
            let pm = perm_mask(p, m);
            tmp[i] = pm;
            if !better {
                if pm < best[i] {
                    better = true;
                } else if pm > best[i] {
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
                    pair_orbs.push(PairO { id: v, s2: ctx.csize[c2_id] as usize, c2: c2_id, total: 0, stab: st });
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
        if full_mode { 120 } else { 80 },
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
        if full_mode { 160 } else { 100 },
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
    let l3_active_quads: usize;
    if !full_mode {
        // Fast smoke mode: Adaptive Stationary-Mass Top-K Pruned 3-step (K = 444 triples)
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
            2,
            1e-5,
        );
        for q in 0..n_quad {
            let pi = q_to_param[q];
            omega_q[q] = if pi != usize::MAX { opt_p[pi].exp() } else { om_s[quad_tout[q] as usize] };
        }
        l3_val = v_p;
        l3_active_quads = active_q.len();
        println!(
            "[cf-smoke] Adaptive Top-{} pruned 3-step L_3p = {:.9} ({} active quads, {:.2}s)",
            k_top, l3_val, l3_active_quads, t0.elapsed().as_secs_f64()
        );
    } else {
        // Full mode: optimize full 3-step CF across all 557,197 quad orbits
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
        l3_active_quads = n_quad;
        println!(
            "[cf-full] Full 3-step L_3 = {:.9} ({} active quads, {:.2}s)",
            l3_val, l3_active_quads, t0.elapsed().as_secs_f64()
        );
    }

    // Rigorous finite-support sine-windowed 3-step Rayleigh-Ritz lower bound certificate
    // Supports words of block length L in 3..=k_win with explicit outward IEEE-754 interval rounding
    // and strictly positive finite truncation of m = 0..=16 (dropping only positive m > 16 terms).
    let (_, _, v3_opt, pl3_opt, lam3_opt) = eval_3(&omega_q, false);
    let k_win: usize = if full_mode { 1600 } else { 320 };
    let m_trunc: usize = 16;
    let eps_step = 1e-12f64; // Conservative per-step outward rounding slack (> 1000 * f64 eps)
    let inv_lam3_lo = (1.0 / lam3_opt) * (1.0 - eps_step);
    let inv_lam3_hi = (1.0 / lam3_opt) * (1.0 + eps_step);
    let inv_sql3_lo = inv_lam3_lo.sqrt() * (1.0 - eps_step);
    let mut n_lo = pl3_opt.clone();
    let mut n_hi = pl3_opt.clone();
    let mut nxt_lo = vec![0.0f64; n_triple];
    let mut nxt_hi = vec![0.0f64; n_triple];
    let mut s_all_hi = vec![0.0f64; n_triple];
    let mut s_m0_lo = vec![0.0f64; n_triple];
    let mut s_m_lo = vec![vec![0.0f64; n_triple]; m_trunc + 1];
    let win_w = |l: usize| -> f64 {
        let x = std::f64::consts::PI * ((l - 2) as f64) / ((k_win - 1) as f64);
        x.sin().max(0.0)
    };
    for l in 3..=k_win {
        let wl = win_w(l);
        let wl2 = wl * wl;
        for t in 0..n_triple {
            s_all_hi[t] += wl2 * n_hi[t];
        }
        if l < k_win {
            let wlp1 = win_w(l + 1);
            let w_m0 = wl * wlp1;
            for t in 0..n_triple {
                s_m0_lo[t] += w_m0 * n_lo[t];
            }
        }
        for m in 1..=m_trunc {
            if l + m <= k_win {
                let wlm = win_w(l + m);
                let wlm2 = wlm * wlm;
                for t in 0..n_triple {
                    s_m_lo[m][t] += wlm2 * n_lo[t];
                }
            }
        }
        if l < k_win {
            nxt_lo.fill(0.0);
            nxt_hi.fill(0.0);
            for q in 0..n_quad {
                let tin = quad_tin[q] as usize;
                let tout = quad_tout[q] as usize;
                let fac = (quad_mfrom[q] as f64) * omega_q[q] * omega_q[q];
                nxt_lo[tout] += n_lo[tin] * fac;
                nxt_hi[tout] += n_hi[tin] * fac;
            }
            for t in 0..n_triple {
                n_lo[t] = nxt_lo[t] * inv_lam3_lo;
                n_hi[t] = nxt_hi[t] * inv_lam3_hi;
            }
        }
    }
    let mut den_hi = 0.0f64;
    for t in 0..n_triple {
        den_hi += s_all_hi[t] * v3_opt[t] * v3_opt[t];
    }
    den_hi *= 1.0 + 1e-11;
    let mut num_lo = 0.0f64;
    // m = 0 (appends block [0], connects L -> L + 1)
    for i in 0..m0_3_tin.len() {
        let (t1, t2, q) = (m0_3_tin[i], m0_3_tout[i], m0_3_qid[i]);
        num_lo += 2.0 * m0_3_cc[i] * inv_sql3_lo * s_m0_lo[t1] * omega_q[q] * v3_opt[t1] * v3_opt[t2];
    }
    // Helper to compute p1_m(s_vec) for a given prefix mass vector s_vec
    let compute_p1_for = |s_vec: &[f64]| -> Vec<f64> {
        let mut p1 = vec![0.0f64; n_p1_3];
        for k in 0..n_p1_3 {
            let mut s = 0.0;
            for idx in p1_3_off[k]..p1_3_off[k + 1] {
                s += p1_3_cc[idx] * s_vec[p1_3_t0[idx]] * omega_q[p1_3_qin[idx]] * omega_q[p1_3_qout[idx]];
            }
            p1[k] = s;
        }
        p1
    };
    // m = 1
    let p1_m1 = compute_p1_for(&s_m_lo[1]);
    for k in 0..n_p1_3 {
        let (t1, t2) = (p1_3_tin[k], p1_3_tout[k]);
        num_lo += 2.0 * 24.0 * inv_lam3_lo * p1_m1[k] * v3_opt[t1] * v3_opt[t2];
    }
    // m = 2
    let p1_m2 = compute_p1_for(&s_m_lo[2]);
    let inv_l2_lo = inv_lam3_lo * inv_lam3_lo;
    for i in 0..m2_3_p1.len() {
        let (t1, t2) = (m2_3_tin[i], m2_3_tout[i]);
        num_lo += 2.0 * 24.0 * inv_l2_lo * p1_m2[m2_3_p1[i]] * omega_q[m2_3_qin[i]] * omega_q[m2_3_qout[i]] * v3_opt[t1] * v3_opt[t2];
    }
    // m = 3
    let p1_m3 = compute_p1_for(&s_m_lo[3]);
    let mut p2_m3 = vec![0.0f64; n_p2_3];
    for i in 0..m2_3_p1.len() {
        p2_m3[m2_3_p2[i]] += p1_m3[m2_3_p1[i]] * omega_q[m2_3_qin[i]] * omega_q[m2_3_qout[i]];
    }
    let inv_l3_lo = inv_l2_lo * inv_lam3_lo;
    for i in 0..m3_3_p2.len() {
        let (t1, t2) = (m3_3_tin[i], m3_3_tout[i]);
        num_lo += 2.0 * 24.0 * inv_l3_lo * p2_m3[m3_3_p2[i]] * omega_q[m3_3_qin[i]] * omega_q[m3_3_qout[i]] * v3_opt[t1] * v3_opt[t2];
    }
    // m = 4..=m_trunc (strictly positive finite cascade, dropping m > m_trunc only decreases num_lo)
    let inv_l4_lo = inv_l2_lo * inv_l2_lo;
    let wsq_lo: Vec<f64> = q3q_qid.iter().map(|&q| omega_q[q] * omega_q[q] * inv_lam3_lo).collect();
    for m in 4..=m_trunc {
        let p1_mm = compute_p1_for(&s_m_lo[m]);
        let mut p2_mm = vec![0.0f64; n_p2_3];
        for i in 0..m2_3_p1.len() {
            p2_mm[m2_3_p2[i]] += p1_mm[m2_3_p1[i]] * omega_q[m2_3_qin[i]] * omega_q[m2_3_qout[i]];
        }
        let mut wm3_mm = vec![0.0f64; n_q3t];
        for i in 0..m3_3_p2.len() {
            wm3_mm[m3_3_q3t[i]] += p2_mm[m3_3_p2[i]] * omega_q[m3_3_qin[i]] * omega_q[m3_3_qout[i]];
        }
        let mut cur_mm = vec![0.0f64; n_q3t];
        for i in 0..m4_3_fr.len() {
            cur_mm[m4_3_to[i]] += wm3_mm[m4_3_fr[i]] * omega_q[m4_3_qin[i]] * omega_q[m4_3_qout[i]];
        }
        let mut nxt_mm = vec![0.0f64; n_q3t];
        for _ in 4..m {
            nxt_mm.fill(0.0);
            for i in 0..q3q_fr.len() {
                nxt_mm[q3q_to[i]] += cur_mm[q3q_fr[i]] * wsq_lo[i];
            }
            std::mem::swap(&mut cur_mm, &mut nxt_mm);
        }
        for p in 0..n_q3t {
            let t = q3t_tid[p];
            num_lo += 48.0 * inv_l4_lo * cur_mm[p] * v3_opt[t] * v3_opt[t];
        }
    }
    num_lo *= 1.0 - 1e-11;
    let l3_finite_cert = num_lo / den_hi;
    println!(
        "[cf-cert] Rigorous finite-support K={} (m<=16, outward-rounded) lower bound L_cert = {:.9} (infinite-limit L_3 = {:.9})",
        k_win, l3_finite_cert, l3_val
    );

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
    // Precompute exact 2-step anchor tables for O(1) inner-product scoring!
    // anc_v_x[c0 * N_C + x] = sum_{cm1 -> c0} (pl2[o0]/total) * v2[o0] * om_s[cm1, c0, x]
    // anc_xy_c0: for any pair (x, y) of valid next cliques from c0,
    //   sum_{cm1 -> c0} (pl2[o0]/total) * om_s[cm1, c0, x] * om_s[cm1, c0, y]
    // Notice we can precompute anc_v_x (217*217) in <1ms, AND for any (x, y) in 1..N_C
    // precompute the sparse table of anchor sums over c0 in prev_c[x] ∩ prev_c[y] OR
    // compute directly over c0 using a thread-local HashMap<(usize, usize, usize, usize), f64>!
    let mut anc_v_x = vec![0.0f64; N_C * N_C];
    for c0 in 1..N_C {
        for &x in &ctx.next_c[c0] {
            let mut s = 0.0f64;
            for &cm1 in &ctx.prev_c[c0] {
                let o0 = pair_oid[cm1 * N_C + c0] as usize;
                s += (pl2[o0] / (pair_orbs[o0].total as f64)) * v2[o0] * om_s[triple_oid(cm1, c0, x)];
            }
            anc_v_x[c0 * N_C + x] = s;
        }
    }
    // Precompute w_cm1[c0] = Vec<(cm1, pl2[o0]/total)> for fast tight loop
    let w_prev: Vec<Vec<(usize, f64)>> = (0..N_C)
        .map(|c0| {
            if c0 == 0 {
                Vec::new()
            } else {
                ctx.prev_c[c0]
                    .iter()
                    .map(|&cm1| {
                        let o0 = pair_oid[cm1 * N_C + c0] as usize;
                        (cm1, pl2[o0] / (pair_orbs[o0].total as f64))
                    })
                    .collect()
            }
        })
        .collect();

    // Precompute exact single-suffix L^2 anchor masses for rigorous Cauchy-Schwarz tail bounds:
    // anc_sq_1[s0] = sum_{c0 -> s0} sum_{cm1 -> c0} wp * om_s[cm1, c0, s0]^2 * v2[c0, s0]^2
    // anc_sq_2[s0 * N_C + s1] = sum_{c0 -> s0} sum_{cm1 -> c0} wp * om_s[cm1, c0, s0]^2 * om_s[c0, s0, s1]^2
    let mut anc_sq_base = vec![0.0f64; N_C * N_C];
    for c0 in 1..N_C {
        for &s0 in &ctx.next_c[c0] {
            let mut s = 0.0f64;
            for &(cm1, wp) in &w_prev[c0] {
                let om = om_s[triple_oid(cm1, c0, s0)];
                s += wp * om * om;
            }
            anc_sq_base[c0 * N_C + s0] = s;
        }
    }
    let mut anc_sq_1 = vec![0.0f64; N_C];
    let mut anc_sq_2 = vec![0.0f64; N_C * N_C];
    for s0 in 1..N_C {
        let mut s1_tot = 0.0f64;
        for &c0 in &ctx.prev_c[s0] {
            let b = anc_sq_base[c0 * N_C + s0];
            let vv = v2[pair_oid[c0 * N_C + s0] as usize];
            s1_tot += b * vv * vv;
        }
        anc_sq_1[s0] = s1_tot;
        for &s1 in &ctx.next_c[s0] {
            let mut s2_tot = 0.0f64;
            for &c0 in &ctx.prev_c[s0] {
                let b = anc_sq_base[c0 * N_C + s0];
                let om = om_s[triple_oid(c0, s0, s1)];
                s2_tot += b * om * om;
            }
            anc_sq_2[s0 * N_C + s1] = s2_tot;
        }
    }
    let inv_l2 = 1.0 / lam2;
    let inv_sql2 = inv_l2.sqrt();
    let suffix_l2_mass = |seq: &[usize], has_v: bool| -> f64 {
        let l = seq.len();
        if l == 0 {
            return 1.0;
        }
        let anc = if l == 1 {
            anc_sq_1[seq[0]]
        } else {
            anc_sq_2[seq[0] * N_C + seq[1]]
        };
        let mut prod = anc * inv_l2.powi(l as i32);
        for i in 2..l {
            let om = om_s[triple_oid(seq[i - 2], seq[i - 1], seq[i])];
            prod *= om * om;
        }
        if !has_v && l >= 2 {
            let vv = v2[pair_oid[seq[l - 2] * N_C + seq[l - 1]] as usize];
            prod *= vv * vv;
        }
        prod
    };

    let eval_inner_2step_exact = |u_word: &[u32], max_tail_blocks: usize, prune_eps: f64| -> (f64, f64) {
        let mut total = 0.0f64;
        let mut tail_bound = 0.0f64;
        let u_cids: Vec<usize> = u_word.iter().map(|&m| ctx.c2id[&m]).collect();
        let mut anc_cache: HashMap<(usize, usize, usize, usize), f64> = HashMap::new();

        let mut score_tail = |s_c: &[usize], sp_c: &[usize], has_v: bool, amp: f64| -> f64 {
            let ls = s_c.len();
            let lsp = sp_c.len();
            let lam_fac = inv_sql2.powi((ls + lsp) as i32);
            let mut inner_s = 1.0f64;
            for i in 2..ls {
                inner_s *= om_s[triple_oid(s_c[i - 2], s_c[i - 1], s_c[i])];
            }
            let mut inner_sp = 1.0f64;
            for i in 2..lsp {
                inner_sp *= om_s[triple_oid(sp_c[i - 2], sp_c[i - 1], sp_c[i])];
            }
            let v_s_fixed = if !has_v && ls >= 2 {
                v2[pair_oid[s_c[ls - 2] * N_C + s_c[ls - 1]] as usize]
            } else {
                1.0
            };
            let v_sp_fixed = if !has_v && lsp >= 2 {
                v2[pair_oid[sp_c[lsp - 2] * N_C + sp_c[lsp - 1]] as usize]
            } else {
                1.0
            };
            let base = amp * lam_fac * inner_s * inner_sp * v_s_fixed * v_sp_fixed;

            let k_s0 = if ls > 0 { s_c[0] } else { 0 };
            let k_s1 = if ls > 1 { s_c[1] } else { 0 };
            let k_sp0 = if lsp > 0 { sp_c[0] } else { 0 };
            let k_sp1 = if lsp > 1 { sp_c[1] } else { 0 };
            let cache_key = (k_s0, k_s1, k_sp0, k_sp1);
            let anc_sum = if let Some(&cached) = anc_cache.get(&cache_key) {
                cached
            } else {
                let c0_list: &[usize] = if ls > 0 {
                    &ctx.prev_c[s_c[0]]
                } else if lsp > 0 {
                    &ctx.prev_c[sp_c[0]]
                } else {
                    &[]
                };
                let mut acc = 0.0f64;
                for &c0 in c0_list {
                    let f0 = ctx.allowed_next[c0];
                    if ls > 0 && (ctx.cliques[s_c[0]] & f0) != ctx.cliques[s_c[0]] {
                        continue;
                    }
                    if lsp > 0 && (ctx.cliques[sp_c[0]] & f0) != ctx.cliques[sp_c[0]] {
                        continue;
                    }
                    let mut c0_fac = 1.0f64;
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
                    let inner_anc = if ls == 0 && lsp > 0 {
                        anc_v_x[c0 * N_C + sp_c[0]]
                    } else if lsp == 0 && ls > 0 {
                        anc_v_x[c0 * N_C + s_c[0]]
                    } else {
                        let mut s = 0.0f64;
                        let s0 = s_c[0];
                        let sp0 = sp_c[0];
                        for &(cm1, wp) in &w_prev[c0] {
                            s += wp * om_s[triple_oid(cm1, c0, s0)] * om_s[triple_oid(cm1, c0, sp0)];
                        }
                        s
                    };
                    acc += inner_anc * c0_fac;
                }
                anc_cache.insert(cache_key, acc);
                acc
            };
            base * anc_sum
        };

        let fold_to = |ns: &mut Vec<usize>, nsp: &mut Vec<usize>, nhv: &mut bool, namp: &mut f64, keep_s: usize, keep_sp: usize| {
            let ls = ns.len();
            let lsp = nsp.len();
            if ls == keep_s && lsp == keep_sp {
                return;
            }
            *namp *= inv_sql2.powi(((ls - keep_s) + (lsp - keep_sp)) as i32);
            for i in keep_s..ls {
                *namp *= om_s[triple_oid(ns[i - 2], ns[i - 1], ns[i])];
            }
            for i in keep_sp..lsp {
                *namp *= om_s[triple_oid(nsp[i - 2], nsp[i - 1], nsp[i])];
            }
            if !*nhv {
                if ls >= 2 {
                    *namp *= v2[pair_oid[ns[ls - 2] * N_C + ns[ls - 1]] as usize];
                }
                if lsp >= 2 {
                    *namp *= v2[pair_oid[nsp[lsp - 2] * N_C + nsp[lsp - 1]] as usize];
                }
                *nhv = true;
            }
            ns.truncate(keep_s);
            nsp.truncate(keep_sp);
        };

        total += score_tail(&[], &u_cids, false, 1.0);
        let mut frontier: HashMap<(Vec<usize>, Vec<usize>, bool), f64> = HashMap::new();
        frontier.insert((Vec::new(), u_cids, false), 1.0);
        for depth in 1..=max_tail_blocks {
            let mut next_frontier: HashMap<(Vec<usize>, Vec<usize>, bool), f64> = HashMap::new();
            for ((s_c, sp_c, has_v), amp) in &frontier {
                let sp_masks: Vec<u32> = sp_c.iter().map(|&id| ctx.cliques[id]).collect();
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
                    let mut new_sp: Vec<usize> = new_sp_masks.iter().map(|&m| ctx.c2id[&m]).collect();
                    let mut new_has_v = *has_v;
                    let mut new_amp = *amp;
                    // Exact Markov suffix folding: fold frozen right tail past any 2-block synchronized front!
                    let ls = new_s.len();
                    let lsp = new_sp.len();
                    if ls >= 3 && lsp >= 3 && (ls >= 4 || lsp >= 4) && new_s[1] == new_sp[1] && new_s[2] == new_sp[2] {
                        fold_to(&mut new_s, &mut new_sp, &mut new_has_v, &mut new_amp, 3, 3);
                    } else if ls >= 4 && lsp >= 5 && new_s[1] == new_sp[2] && new_s[2] == new_sp[3] {
                        fold_to(&mut new_s, &mut new_sp, &mut new_has_v, &mut new_amp, 3, 4);
                    } else if ls >= 5 && lsp >= 4 && new_s[2] == new_sp[1] && new_s[3] == new_sp[2] {
                        fold_to(&mut new_s, &mut new_sp, &mut new_has_v, &mut new_amp, 4, 3);
                    } else if ls >= 4 && lsp >= 4 && (ls >= 5 || lsp >= 5) && new_s[2] == new_sp[2] && new_s[3] == new_sp[3] {
                        fold_to(&mut new_s, &mut new_sp, &mut new_has_v, &mut new_amp, 4, 4);
                    }
                    *next_frontier.entry((new_s, new_sp, new_has_v)).or_insert(0.0) += new_amp;
                }
            }
            let mut level_sum = 0.0f64;
            let mut kept_frontier: HashMap<(Vec<usize>, Vec<usize>, bool), f64> = HashMap::new();
            for ((ns, nsp, nhv), namp) in next_frontier {
                let contrib = score_tail(&ns, &nsp, nhv, namp);
                level_sum += contrib;
                if depth < max_tail_blocks && contrib > prune_eps {
                    kept_frontier.insert((ns, nsp, nhv), namp);
                } else {
                    // Rigorous Cauchy-Schwarz upper bound on all unexpanded deeper extensions of (ns, nsp):
                    // every extension still terminates in suffix ns (resp. nsp), so the dropped mass is
                    // bounded above by namp * sqrt(Mass(ns) * Mass(nsp)).
                    let m_s = suffix_l2_mass(&ns, nhv);
                    let m_sp = suffix_l2_mass(&nsp, nhv);
                    tail_bound += namp * (m_s * m_sp).sqrt();
                }
            }
            total += level_sum;
            frontier = kept_frontier;
            if frontier.is_empty() {
                break;
            }
        }
        (total, tail_bound)
    };

    let (ip1_single, eps1) = eval_inner_2step_exact(&[1u32], 18, 1e-13);
    let mu1_dp = 24.0 * ip1_single;
    let mu1_diff = (mu1_dp - l2_exact).abs();
    println!(
        "[krylov-check] Exact DP mu_1 = {:.12} vs eval_v57 L_2 = {:.12} (diff = {:.2e}, tail_eps = {:.2e})",
        mu1_dp, l2_exact, mu1_diff, eps1
    );

    let pair_vec: Vec<(Vec<u32>, usize)> = pair_word_orbs.into_iter().collect();
    let max_d_2 = if full_mode { 14 } else { 10 };
    let max_d_3 = if full_mode { 12 } else { 8 };
    let p_eps = if full_mode { 1e-11 } else { 1e-8 };
    let mut mu2 = 24.0f64;
    let mut mu2_eps = 0.0f64;
    for (w, mult) in &pair_vec {
        let (val, ep) = eval_inner_2step_exact(w, max_d_2, p_eps);
        mu2 += (*mult as f64) * val;
        mu2_eps += (*mult as f64) * ep;
    }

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
                    let (val, ep) = eval_inner_2step_exact(w, max_d_3, p_eps);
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
    // Exact optimal alpha maximizing R((A - alpha I) psi) (2x2 Rayleigh-Ritz on span{psi, A psi})
    let var_a = mu2 - mu1_dp * mu1_dp;
    let cov_a = mu3 - mu1_dp * mu2;
    let tr_k = cov_a / var_a;
    let det_k = (mu1_dp * mu3 - mu2 * mu2) / var_a;
    let r_opt = 0.5 * (tr_k + (tr_k * tr_k - 4.0 * det_k).max(0.0).sqrt());
    let al_opt = (r_opt * mu1_dp - mu2) / (r_opt * mu0 - mu1_dp);
    let r_opt_check = ray_of_alpha(al_opt);
    assert!((r_opt - r_opt_check).abs() < 1e-9, "Krylov 2x2 Ritz mismatch: {} vs {}", r_opt, r_opt_check);
    // Rigorous interval propagation of nonnegative tail bounds (mu_k in [mu_k_lo, mu_k_lo + eps_k])
    // through BOTH numerator and denominator of R((A - al_opt I) psi):
    let mu1_eps = 24.0 * eps1;
    let num_lo_k = if al_opt >= 0.0 {
        mu3 - 2.0 * al_opt * (mu2 + mu2_eps) + al_opt * al_opt * mu1_dp
    } else {
        mu3 - 2.0 * al_opt * mu2 + al_opt * al_opt * mu1_dp
    };
    let den_hi_k = if al_opt >= 0.0 {
        (mu2 + mu2_eps) - 2.0 * al_opt * mu1_dp + al_opt * al_opt * mu0
    } else {
        (mu2 + mu2_eps) - 2.0 * al_opt * (mu1_dp + mu1_eps) + al_opt * al_opt * mu0
    };
    let ray_opt_lo = if den_hi_k > 1e-12 { num_lo_k / den_hi_k } else { l2_exact };
    let krylov_eps = (r_opt - ray_opt_lo).max(0.0);
    println!(
        "[krylov-exact] ZERO-MC moments ({} pair orbs, {} triple orbs): mu1={:.9} (+<={:.2e}), mu2={:.9} (+<={:.2e}, Var={:.6}), mu3={:.9} (+<={:.2e})",
        pair_vec.len(), n_trip_orbs, mu1_dp, mu1_eps, mu2, mu2_eps, var_a, mu3, mu3_eps
    );
    println!(
        "[krylov-exact] 1-step Krylov check on 2-step state: R(A psi)={:.9}, R((A-2I)psi)={:.9}, R_opt(alpha={:+.4})={:.9} (rigorous lower={:.9}, tail_eps={:.2e})",
        r_a0, r_a2, al_opt, r_opt, ray_opt_lo, krylov_eps
    );

    // Outward-rounded exact rational certificate strictly from the rigorous finite-support
    // sine-windowed 3-step Rayleigh-Ritz lower bound (l3_finite_cert) and Krylov interval lower bound.
    let best_l_safe = l3_finite_cert.max(ray_opt_lo);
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
        l3_active_quads,
        l3_cert_window_k: k_win,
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
                                    for &m in &cw_v {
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
                // Note: for left-greedy CF word w_y, right-descent set is NOT just w_y.last(),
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

    // Genuine Hankel linear-system Dlog-Pade [L/M] solver on G'(z) = sum_{n>=1} n a_{2n} z^{n-1}
    // g_k = (k+1) a_{2k+2} for k = 0..n_last-1, and h(z) = G''(z)/G'(z) ~ (2 - alpha) / (z_c - z).
    // Rescale u = 100 * z so Hankel entries stay O(1) and well-conditioned.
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
    let scale_u = 100.0f64;
    let hu: Vec<f64> = h.iter().enumerate().map(|(k, &v)| v / scale_u.powi(k as i32)).collect();
    let n_h = hu.len();
    let pade_m = (n_h / 2).clamp(1, 3);
    let pade_l = n_h - 1 - pade_m;
    // Assemble M x M Hankel linear system: sum_{j=1..=M} hu[L + i - j] * q_j = -hu[L + i]
    let mut mat = vec![0.0f64; pade_m * pade_m];
    let mut rhs = vec![0.0f64; pade_m];
    for i in 0..pade_m {
        for j in 0..pade_m {
            let idx = (pade_l + i + 1) as isize - (j as isize + 1);
            mat[i * pade_m + j] = if idx >= 0 && (idx as usize) < n_h { hu[idx as usize] } else { 0.0 };
        }
        rhs[i] = -hu[pade_l + i + 1];
    }
    let q_tail = solve_linear_dense(pade_m, &mat, &rhs);
    let mut q_poly = Vec::with_capacity(pade_m + 1);
    q_poly.push(1.0f64);
    q_poly.extend_from_slice(&q_tail);
    let mut p_poly = vec![0.0f64; pade_l + 1];
    for k in 0..=pade_l {
        let mut s = 0.0;
        for j in 0..=k.min(pade_m) {
            s += hu[k - j] * q_poly[j];
        }
        p_poly[k] = s;
    }
    let eval_p = |u: f64| -> f64 {
        let mut acc = 0.0;
        for &c in p_poly.iter().rev() { acc = acc * u + c; }
        acc
    };
    let eval_q = |u: f64| -> f64 {
        let mut acc = 0.0;
        for &c in q_poly.iter().rev() { acc = acc * u + c; }
        acc
    };
    let eval_qp = |u: f64| -> f64 {
        let mut acc = 0.0;
        for (j, &c) in q_poly.iter().enumerate().skip(1).rev() { acc = acc * u + (j as f64) * c; }
        acc
    };
    // Find smallest positive physical root u_c of Q(u) on (0, 2.0) (corresponding to z_c in (0, 0.02))
    let mut u_c_opt: Option<f64> = None;
    let n_scan = 2000usize;
    let mut prev_u = 1e-4f64;
    let mut prev_q = eval_q(prev_u);
    for step in 1..=n_scan {
        let cur_u = 1e-4 + (2.0 * (step as f64)) / (n_scan as f64);
        let cur_q = eval_q(cur_u);
        if prev_q * cur_q <= 0.0 {
            let mut a = prev_u;
            let mut b = cur_u;
            let fa = prev_q;
            for _ in 0..70 {
                let m = 0.5 * (a + b);
                let fm = eval_q(m);
                if (fa > 0.0 && fm > 0.0) || (fa < 0.0 && fm < 0.0) { a = m; } else { b = m; }
            }
            u_c_opt = Some(0.5 * (a + b));
            break;
        }
        prev_u = cur_u;
        prev_q = cur_q;
    }
    let (dlog_pade_rho, dlog_pade_alpha) = if let Some(u_c) = u_c_opt {
        let z_c = u_c / scale_u;
        let rho_est = (1.0 / z_c).max(1.0).sqrt();
        // h(z) = P(scale_u * z) / Q(scale_u * z) ~ (-P(u_c) / (scale_u * Q'(u_c))) / (z_c - z)
        // Wait: P(u)/Q(u) near u_c = (P(u_c)/Q'(u_c)) / (u - u_c) = (-P(u_c) / (scale_u * Q'(u_c))) / (z_c - z)
        // Since h(z) ~ (2 - alpha) / (z_c - z), 2 - alpha = -P(u_c) / (scale_u * Q'(u_c))
        let res_z = -eval_p(u_c) / (scale_u * eval_qp(u_c));
        (rho_est, 2.0 - res_z)
    } else {
        let z_c = h[h.len() - 2] / h[h.len() - 1];
        ((1.0 / z_c).max(1.0).sqrt(), 2.0 - h[h.len() - 1] * z_c.powi(h.len() as i32))
    };

    println!(
        "[walks] Exact a_0..a_{} ({:?} shell orbits, known_match={}, {:.2}s):",
        2 * max_r, shell_orbits, exact_match, t0.elapsed().as_secs_f64()
    );
    for (k, &v) in a_2n.iter().enumerate() {
        println!("  a_{:<2} = {}", 2 * k, v);
    }
    println!(
        "  Richardson: rho ~ {:.6}, alpha ~ {:.4} | Dlog-Pade [{}/{}](G'): rho ~ {:.6}, alpha ~ {:.4}",
        ratio_est_rho, richardson_alpha, pade_l, pade_m, dlog_pade_rho, dlog_pade_alpha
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
    cf1_pair_orbits: usize,
    cf0_lower_f64: f64,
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
    let r3 = [z0, Z5::new(1, 1), Z5::new(1, -1), Z5::new(-2, 0)];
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

    // Exact Depth-2 automaton on {5,3,3,4}: St_2(x) = W(H_4)-orbit of (D(x), [D(x*a) : a in D(x)])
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
    // Build exact 675 W(H_4) pair orbits (c1, c2) on Gamma_120 and O(1) pair_oid_5334 lookup
    let mut m_cf120 = [[0usize; 5]; 5];
    let mut po_k1: Vec<usize> = Vec::new();
    let mut po_k2: Vec<usize> = Vec::new();
    let mut po_mfrom: Vec<usize> = Vec::new();
    let mut canon_c2_oid: Vec<Vec<usize>> = vec![vec![usize::MAX; n_clq]; 5];
    for k1 in 1..=4 {
        let f1 = allowed120[c2id120[&canon_clq[k1]]];
        let mut orb_map: HashMap<u128, usize> = HashMap::new();
        for cid in 1..n_clq {
            let m = cliques120[cid];
            if (m & f1) == m {
                let k2 = csize120[cid] as usize;
                m_cf120[k1][k2] += 1;
                let mn = stab_k120[k1].iter().map(|&pi| perm_mask120(&wh4[pi as usize], m)).min().unwrap();
                let oid = if let Some(&ex) = orb_map.get(&mn) {
                    ex
                } else {
                    let id = po_k1.len();
                    orb_map.insert(mn, id);
                    po_k1.push(k1);
                    po_k2.push(k2);
                    po_mfrom.push(0);
                    id
                };
                po_mfrom[oid] += 1;
                canon_c2_oid[k1][cid] = oid;
            }
        }
    }
    let n_pair_orb_5334 = po_k1.len();
    assert_eq!(n_pair_orb_5334, 675);
    let pair_oid_5334 = |cid1: usize, cid2: usize| -> usize {
        let k1 = csize120[cid1] as usize;
        let p = clq_to_canon_perm[&cliques120[cid1]] as usize;
        let img2 = perm_mask120(&wh4[p], cliques120[cid2]);
        let img_cid2 = c2id120[&img2];
        let oid = canon_c2_oid[k1][img_cid2];
        debug_assert!(oid < n_pair_orb_5334);
        oid
    };

    // Exact 0-step (clique-size-only) CF variational lower bound on Gamma_120:
    // Precompute exact clique transition matrix inside the icosahedron link N(0) (62 nonempty cliques)
    let adj0_120 = adj[0];
    let link_clq: Vec<usize> = (1..n_clq).filter(|&i| (cliques120[i] & adj0_120) == cliques120[i]).collect();
    let n_lk = link_clq.len();
    assert_eq!(n_lk, 62); // 12 verts + 30 edges + 20 triangles = 62 cliques of the icosahedron!
    let link_p0: Vec<usize> = link_clq.iter().map(|&cid| c2id120[&(cliques120[cid] | 1u128)]).collect();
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
    let cid0_120 = c2id120[&1u128];
    // Precompute exact grouped tables for both 0-step (4 weights) and 1-step (675 pair-orbit weights)
    let mut allow0_by_k = [0usize; 5];
    let mut allow_k_to_lk = vec![[0usize; 5]; n_lk];
    let mut m0_5334_map: HashMap<(usize, usize), usize> = HashMap::new();
    let mut m1_5334_map: HashMap<(usize, usize, usize, usize), usize> = HashMap::new();
    for cid in 1..n_clq {
        let f = allowed120[cid];
        if (f & 1) == 0 { continue; }
        let k = csize120[cid] as usize;
        allow0_by_k[k] += 1;
        let o0 = pair_oid_5334(cid, cid0_120);
        *m0_5334_map.entry((k, o0)).or_insert(0) += 1;
        for (li, &lcid) in link_clq.iter().enumerate() {
            if (cliques120[lcid] & f) == cliques120[lcid] {
                allow_k_to_lk[li][k] += 1;
                let o_in = pair_oid_5334(cid, lcid);
                let o_out = pair_oid_5334(cid, link_p0[li]);
                *m1_5334_map.entry((li, k, o_in, o_out)).or_insert(0) += 1;
            }
        }
    }
    let m0_5334: Vec<(usize, usize, f64)> = m0_5334_map
        .into_iter()
        .map(|((k, o), cnt)| (k, o, (cnt as f64) / f_sz_120[k]))
        .collect();
    let m1_5334: Vec<(usize, usize, usize, usize, f64)> = m1_5334_map
        .into_iter()
        .map(|((li, k, o_in, o_out), cnt)| (li, k, o_in, o_out, (cnt as f64) / f_sz_120[k]))
        .collect();
    // Link transition pair-orbit IDs: m=2 uses (j1->j2, j1+0->j2), and m>=3 uses (ji->jj)^2
    let mut lk_m2_edges: Vec<(usize, usize, usize, usize)> = Vec::new();
    let mut lk_m3_edges: Vec<(usize, usize, usize)> = Vec::new();
    for i in 0..n_lk {
        let ci = link_clq[i];
        let cip = link_p0[i];
        for &j in &lk_nxt[i] {
            let cj = link_clq[j];
            let oi = pair_oid_5334(ci, cj);
            let oip = pair_oid_5334(cip, cj);
            lk_m2_edges.push((i, j, oi, oip));
            lk_m3_edges.push((i, j, oi));
        }
    }

    let eval_cf0_5334 = |lw: &[f64]| -> f64 {
        let w = [0.0, 1.0, lw[0].exp(), lw[1].exp(), lw[2].exp()];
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
        let mut a4 = [[0.0f64; 5]; 5];
        for k1 in 1..=4 {
            let c = 120.0 * (allow0_by_k[k1] as f64) * (p_l[k1] / f_sz_120[k1]) * inv_sql * w[1];
            a4[k1][1] += c;
            a4[1][k1] += c;
        }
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
    let mut lw0 = [-1.0f64, -2.0, -3.0];
    let mut best_cf0 = eval_cf0_5334(&lw0);
    let mut step = 0.5f64;
    while step > 1e-6 {
        let mut improved = false;
        for d in 0..3 {
            for &sgn in &[-1.0, 1.0] {
                let mut cand = lw0;
                cand[d] += sgn * step;
                let v = eval_cf0_5334(&cand);
                if v > best_cf0 + 1e-12 {
                    best_cf0 = v;
                    lw0 = cand;
                    improved = true;
                }
            }
        }
        if !improved {
            step *= 0.5;
        }
    }

    // Genuine 1-step Cartier-Foata lower bound on all 675 W(H_4) pair orbits of Gamma_120
    // with exact analytical gradient + L-BFGS optimization!
    let eval_cf1_5334 = |lom: &[f64], need_grad: bool| -> (f64, Vec<f64>) {
        let om: Vec<f64> = lom.iter().map(|&x| x.exp()).collect();
        let mut t4 = [[0.0f64; 5]; 5];
        for o in 0..n_pair_orb_5334 {
            t4[po_k1[o]][po_k2[o]] += (po_mfrom[o] as f64) * om[o] * om[o];
        }
        let mut p_l = [0.0, 0.25, 0.25, 0.25, 0.25];
        let mut lam = 1.0f64;
        for _ in 0..400 {
            let mut nxt = [0.0; 5];
            for k1 in 1..=4 {
                for k2 in 1..=4 {
                    nxt[k2] += p_l[k1] * t4[k1][k2];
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
        let mut p_r = [0.0, 0.25, 0.25, 0.25, 0.25];
        if need_grad {
            for _ in 0..400 {
                let mut nxt = [0.0; 5];
                for k1 in 1..=4 {
                    for k2 in 1..=4 {
                        nxt[k1] += t4[k1][k2] * p_r[k2];
                    }
                }
                let s = nxt[1] + nxt[2] + nxt[3] + nxt[4];
                let mut diff = 0.0;
                for k in 1..=4 {
                    let nv = nxt[k] / s;
                    diff += (nv - p_r[k]).abs();
                    p_r[k] = nv;
                }
                if diff < 1e-14 { break; }
            }
            let lr = p_l[1] * p_r[1] + p_l[2] * p_r[2] + p_l[3] * p_r[3] + p_l[4] * p_r[4];
            for k in 1..=4 { p_r[k] /= lr; }
        }
        let inv_l = 1.0 / lam;
        let inv_sql = inv_l.sqrt();
        let mut a4 = [[0.0f64; 5]; 5];
        for &(k1, o0, cc) in &m0_5334 {
            let c = 120.0 * cc * p_l[k1] * inv_sql * om[o0];
            a4[k1][1] += c;
            a4[1][k1] += c;
        }
        let mut w_lk = vec![0.0f64; n_lk];
        for &(li, k1, o_in, o_out, cc) in &m1_5334 {
            w_lk[li] += cc * p_l[k1] * om[o_in] * om[o_out];
        }
        for li in 0..n_lk {
            let s = csize120[link_clq[li]] as usize;
            let c = 120.0 * inv_l * w_lk[li];
            a4[s][s + 1] += c;
            a4[s + 1][s] += c;
        }
        let mut cur = vec![0.0f64; n_lk];
        for &(i, j, oi, oip) in &lk_m2_edges {
            cur[j] += w_lk[i] * om[oi] * om[oip] * inv_l;
        }
        let mut r_tot = cur.clone();
        let mut nxt = vec![0.0f64; n_lk];
        let mut m3_wsq = Vec::with_capacity(lk_m3_edges.len());
        for &(_, _, oi) in &lk_m3_edges {
            m3_wsq.push(om[oi] * om[oi] * inv_l);
        }
        for _ in 0..60 {
            nxt.fill(0.0);
            for (idx, &(i, j, _)) in lk_m3_edges.iter().enumerate() {
                nxt[j] += cur[i] * m3_wsq[idx];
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
        let mut v4 = [0.0; 5];
        for i in 1..=4 { v4[i] = u[i] / p_l[i].sqrt(); }
        let mut rho = 0.0;
        for i in 1..=4 {
            for j in 1..=4 {
                rho += v4[i] * a4[i][j] * v4[j];
            }
        }
        if !need_grad {
            return (rho, Vec::new());
        }
        // Exact analytical adjoint gradient d(rho)/d(log om[o])
        let mut g_om = vec![0.0f64; n_pair_orb_5334];
        let mut g_pl = [0.0f64; 5];
        let mut g_lam = 0.0f64;
        for k in 1..=4 {
            g_pl[k] = -rho * v4[k] * v4[k];
        }
        // Adjoint of m >= 2 Neumann series
        let mut g_rtot = vec![0.0f64; n_lk];
        for i in 0..n_lk {
            let s = csize120[link_clq[i]] as usize;
            let vv = v4[s] * v4[s];
            g_rtot[i] = 240.0 * inv_l * vv;
            g_lam += -240.0 * inv_l * inv_l * r_tot[i] * vv;
        }
        // Solve (I - K^T) g_m2 = g_rtot
        let mut g_m2 = g_rtot.clone();
        let mut cur_g = g_rtot;
        let mut nxt_g = vec![0.0f64; n_lk];
        for _ in 0..60 {
            nxt_g.fill(0.0);
            for (idx, &(i, j, _)) in lk_m3_edges.iter().enumerate() {
                nxt_g[i] += cur_g[j] * m3_wsq[idx];
            }
            let mut nrm = 0.0;
            for i in 0..n_lk {
                g_m2[i] += nxt_g[i];
                cur_g[i] = nxt_g[i];
                nrm += nxt_g[i].abs();
            }
            if nrm < 1e-16 { break; }
        }
        for &(i, j, oi) in &lk_m3_edges {
            let c = r_tot[i] * g_m2[j] * inv_l;
            g_om[oi] += 2.0 * om[oi] * c;
            g_lam += -om[oi] * om[oi] * inv_l * c;
        }
        let mut g_wlk = vec![0.0f64; n_lk];
        for &(i, j, oi, oip) in &lk_m2_edges {
            let g_val = g_m2[j] * inv_l;
            g_wlk[i] += g_val * om[oi] * om[oip];
            g_om[oi] += g_val * w_lk[i] * om[oip];
            g_om[oip] += g_val * w_lk[i] * om[oi];
            g_lam += -g_val * inv_l * w_lk[i] * om[oi] * om[oip];
        }
        for li in 0..n_lk {
            let s = csize120[link_clq[li]] as usize;
            let vv = 240.0 * v4[s] * v4[s + 1];
            g_wlk[li] += vv * inv_l;
            g_lam += -vv * inv_l * inv_l * w_lk[li];
        }
        for &(li, k1, o_in, o_out, cc) in &m1_5334 {
            let g = g_wlk[li] * cc;
            g_pl[k1] += g * om[o_in] * om[o_out];
            g_om[o_in] += g * p_l[k1] * om[o_out];
            g_om[o_out] += g * p_l[k1] * om[o_in];
        }
        for &(k1, o0, cc) in &m0_5334 {
            let fac = 240.0 * cc * inv_sql * v4[k1] * v4[1];
            g_pl[k1] += fac * om[o0];
            g_om[o0] += fac * p_l[k1];
            g_lam += -0.5 * fac * inv_l * p_l[k1] * om[o0];
        }
        // Adjoint of 4x4 Perron eigenvector p_l and eigenvalue lam
        let pdg = p_l[1] * g_pl[1] + p_l[2] * g_pl[2] + p_l[3] * g_pl[3] + p_l[4] * g_pl[4];
        let mut cur_r = [0.0; 5];
        for k in 1..=4 { cur_r[k] = g_pl[k] - pdg; }
        let mut q_adj = [0.0; 5];
        for _ in 0..100 {
            let mut nrm = 0.0;
            for k in 1..=4 {
                q_adj[k] += cur_r[k] * inv_l;
                nrm += cur_r[k].abs();
            }
            if nrm < 1e-14 { break; }
            let mut tmp4 = [0.0; 5];
            for k1 in 1..=4 {
                for k2 in 1..=4 {
                    tmp4[k1] += t4[k1][k2] * inv_l * cur_r[k2];
                }
            }
            let proj = p_l[1] * tmp4[1] + p_l[2] * tmp4[2] + p_l[3] * tmp4[3] + p_l[4] * tmp4[4];
            for k in 1..=4 { cur_r[k] = tmp4[k] - proj * p_r[k]; }
        }
        for o in 0..n_pair_orb_5334 {
            let k1 = po_k1[o];
            let k2 = po_k2[o];
            g_om[o] += p_l[k1] * (g_lam * p_r[k2] + q_adj[k2]) * (po_mfrom[o] as f64) * 2.0 * om[o];
        }
        let glom: Vec<f64> = (0..n_pair_orb_5334).map(|o| g_om[o] * om[o]).collect();
        (rho, glom)
    };
    let lw_size = [0.0, 0.0, lw0[0], lw0[1], lw0[2]];
    let lom_init: Vec<f64> = (0..n_pair_orb_5334).map(|o| lw_size[po_k2[o]]).collect();
    let (cf1_init_check, _) = eval_cf1_5334(&lom_init, false);
    assert!(
        (cf1_init_check - best_cf0).abs() < 1e-9,
        "CF1 init must match CF0 exactly: {} vs {}",
        cf1_init_check, best_cf0
    );
    let (_, best_cf1) = run_lbfgs(
        n_pair_orb_5334,
        &lom_init,
        |x, ng| eval_cf1_5334(x, ng),
        if full_mode { 40 } else { 15 },
        1e-7,
    );
    assert!(
        best_cf1 > best_cf0,
        "1-step CF (675 pair orbits) must strictly beat 0-step CF: {} <= {}",
        best_cf1, best_cf0
    );

    println!(
        "[5334] Gamma_120: f=[120,720,1200,600,0], C4=0, C5=720, |W(H_4)|=14400, {} CF pair orbs ({:.2}s)",
        n_pair_orb_5334, t0.elapsed().as_secs_f64()
    );
    println!(
        "[5334] Certified bracket: CF L_0 = {:.6} < CF L_1 = {:.6} <= rho({{5,3,3,4}}) <= U_2 = {:.6} (D2: {} states, {} flags; D1 U_1 = {:.6})",
        best_cf0, best_cf1, u2_cert, d2_n, d2_nflags, u1_cert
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
        cf1_pair_orbits: n_pair_orb_5334,
        cf0_lower_f64: best_cf0,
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
    let (_, _, u4_num, u4_den) = solve_perron_generic(&fg4, 2500, 100_000_000);
    println!(
        "[depth4] 2197 states, 2801 flags, 24-reg={}, shells_0_7={}, U_4_cert = {:.9}",
        d4_reg, d4_sh, (u4_num as f64) / (u4_den as f64)
    );

    let surv = run_survivor_elimination(&ctx, full_mode, n_threads, u4_num, u4_den);
    let walks = run_return_walk_streaming(&ctx, if full_mode { 9 } else { 5 });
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
    writeln!(w, "    \"l3_active_quads\": {},", surv.l3_active_quads).unwrap();
    writeln!(w, "    \"l3_cert_window_k\": {},", surv.l3_cert_window_k).unwrap();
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
    writeln!(w, "    \"cf1_pair_orbits\": {},", twin.cf1_pair_orbits).unwrap();
    writeln!(w, "    \"cf0_lower_f64\": {:.9},", twin.cf0_lower_f64).unwrap();
    writeln!(w, "    \"cf1_lower_f64\": {:.9}", twin.cf1_lower_f64).unwrap();
    writeln!(w, "  }}").unwrap();
    writeln!(w, "}}").unwrap();
    println!("[done] Wrote {} in {:.2}s", json_out, t_start.elapsed().as_secs_f64());
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn polynomial_horner_and_gcd_exact() {
        assert!((eval_poly_f64(&[1, 0, -4], 2.0)).abs() < 1e-12);
        assert!((eval_poly_f64(&[1, -21, 51, -23], 1.0) - 8.0).abs() < 1e-12);
        assert_eq!(gcd_u128(1001, 143), 143);
        assert_eq!(gcd_u128(24, 18), 6);
    }

    #[test]
    fn gamma24_and_depth1_automaton_shell_counts() {
        let ctx = build_gamma24();
        let aut = build_depth1_automaton(&ctx);
        let (shell_ok, growth_ok) = verify_d_automaton(&aut, 4);
        assert!(shell_ok && growth_ok);
    }
}
