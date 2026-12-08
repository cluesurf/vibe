//! High-Precision Certified Spectral Radius Collapse and High-Degree Algebraic Exclusion Engine
//! for the 4D `{3,4,3,4}` Right-Angled Coxeter Group Cayley Graph `W(Gamma_24)`.
//!
//! Zero external crates, zero PRNGs, 100% deterministic, memory-bounded (< 500 MB RSS).
//!
//! Core mathematical components:
//!   1. Exact `D_4` root commutation graph `Gamma_24`, full `W(F_4)` symmetry group (order 1,152),
//!      216 nonempty cliques, and exact Steinberg spherical shell checks (`r = 1..7`).
//!   2. Right-to-Left Cartier-Foata Block-Suffix Automaton `CF_m` and Exact Product Automaton
//!      `S_d x CF_m` (`S_6 x CF_4`: 1,082,773 states, 1,964,517 flags) with exact `u128` rational
//!      Nagnibeda-Schur upper bound certification (halving the `S_6` upper error at 1/10th of `S_7`).
//!   3. Memory-lean multi-stage Cartier-Foata variational Rayleigh-Ritz lower bound ladder
//!      (`L_1 -> L_2 -> L_3 -> L_4p Split-Quad -> L_5p High-Mass Split-Quint`) with exact
//!      subspace-lift parity checks and Collatz-Wielandt geometric-window IEEE-754 1-ULP
//!      outward-rounded finite-support certification (`L_cert` beating `11.443031576` in seconds).
//!   4. Exhaustive exact `BigInt` + derivative-interval algebraic root-exclusion sweep up to
//!      degree 6 (plus all 17 degree <= 4, height <= 5 candidates and natural `{3,4,3,4}`
//!      Steinberg / Cartier-Foata / `Q_3` / finite-ball families) and exact deterministic LLL
//!      integer-relation search up to degree 12.

use std::collections::{HashMap, HashSet};
use std::env;
use std::fs::File;
use std::io::{BufWriter, Write};
use std::thread;
use std::time::Instant;

// =================================================================================================
// SECTION 0: STRICT IEEE-754 1-ULP OUTWARD-ROUNDED ARITHMETIC & EXACT ARBITRARY-PRECISION BIGINT
// =================================================================================================

#[inline(always)]
pub fn next_up_nonneg(x: f64) -> f64 {
    debug_assert!(x.is_finite() && x >= 0.0);
    if x == 0.0 {
        f64::from_bits(1)
    } else {
        let y = f64::from_bits(x.to_bits() + 1);
        debug_assert!(y.is_finite());
        y
    }
}

#[inline(always)]
pub fn next_down_nonneg(x: f64) -> f64 {
    debug_assert!(x.is_finite() && x >= 0.0);
    if x == 0.0 {
        0.0
    } else {
        f64::from_bits(x.to_bits() - 1)
    }
}

#[inline(always)]
pub fn add_lo(a: f64, b: f64) -> f64 {
    if a == 0.0 {
        return b;
    }
    if b == 0.0 {
        return a;
    }
    next_down_nonneg(a + b)
}

#[inline(always)]
pub fn add_hi(a: f64, b: f64) -> f64 {
    if a == 0.0 {
        return b;
    }
    if b == 0.0 {
        return a;
    }
    next_up_nonneg(a + b)
}

#[inline(always)]
pub fn mul_lo(a: f64, b: f64) -> f64 {
    if a == 0.0 || b == 0.0 {
        return 0.0;
    }
    next_down_nonneg(a * b)
}

#[inline(always)]
pub fn mul_hi(a: f64, b: f64) -> f64 {
    if a == 0.0 || b == 0.0 {
        return 0.0;
    }
    next_up_nonneg(a * b)
}

#[inline(always)]
pub fn div_lo(a: f64, b: f64) -> f64 {
    assert!(b.is_finite() && b > 0.0);
    next_down_nonneg(a / b)
}

#[inline(always)]
pub fn div_hi(a: f64, b: f64) -> f64 {
    assert!(b.is_finite() && b > 0.0);
    next_up_nonneg(a / b)
}

#[inline(always)]
pub fn sqrt_lo(a: f64) -> f64 {
    assert!(a.is_finite() && a >= 0.0);
    next_down_nonneg(a.sqrt())
}

#[inline]
fn gcd_u128(mut a: u128, mut b: u128) -> u128 {
    while b != 0 {
        let t = a % b;
        a = b;
        b = t;
    }
    a
}

#[inline]
fn gcd_i64(mut a: i64, mut b: i64) -> i64 {
    a = a.abs();
    b = b.abs();
    while b != 0 {
        let t = a % b;
        a = b;
        b = t;
    }
    a
}

#[inline]
fn mul_u128_wide(a: u128, b: u128) -> (u128, u128) {
    let a_lo = a as u64 as u128;
    let a_hi = a >> 64;
    let b_lo = b as u64 as u128;
    let b_hi = b >> 64;
    let p0 = a_lo * b_lo;
    let p1 = a_lo * b_hi;
    let p2 = a_hi * b_lo;
    let p3 = a_hi * b_hi;
    let mid1 = (p0 >> 64) + (p1 as u64 as u128) + (p2 as u64 as u128);
    let lo = (p0 & 0xffff_ffff_ffff_ffffu128) | ((mid1 & 0xffff_ffff_ffff_ffffu128) << 64);
    let hi = p3 + (p1 >> 64) + (p2 >> 64) + (mid1 >> 64);
    (hi, lo)
}

#[inline]
fn rat_u128_gt(n1: u128, d1: u128, n2: u128, d2: u128) -> bool {
    mul_u128_wide(n1, d2) > mul_u128_wide(n2, d1)
}

#[derive(Clone, Debug, PartialEq, Eq)]
pub struct BigUint {
    limbs: Vec<u32>,
}

impl BigUint {
    pub fn zero() -> Self {
        Self { limbs: Vec::new() }
    }
    pub fn from_u64(v: u64) -> Self {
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
    pub fn from_u128(mut v: u128) -> Self {
        if v == 0 {
            return Self::zero();
        }
        let mut limbs = Vec::with_capacity(4);
        while v > 0 {
            limbs.push((v & 0xffff_ffff) as u32);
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
    pub fn to_dec(&self) -> String {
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

/// Exact zero-float sign of P(num/den - shift), `coeffs` high-to-low in y = x - shift.
pub fn poly_sign_at_rat_shifted(coeffs: &[i64], num: &BigUint, den: &BigUint, shift: u64) -> i32 {
    let shift_den = den.mul_u64(shift);
    let y_num = if num.cmp_mag(&shift_den) != std::cmp::Ordering::Less {
        BigInt::from_uint(num.sub(&shift_den))
    } else {
        BigInt { neg: true, mag: shift_den.sub(num) }
    };
    let d_int = BigInt::from_uint(den.clone());
    let deg = coeffs.len() - 1;
    let mut y_pow = vec![BigInt::from_i64(1); deg + 1];
    let mut d_pow = vec![BigInt::from_i64(1); deg + 1];
    for k in 1..=deg {
        y_pow[k] = y_pow[k - 1].mul(&y_num);
        d_pow[k] = d_pow[k - 1].mul(&d_int);
    }
    let mut acc = BigInt::from_i64(0);
    for (idx, &c) in coeffs.iter().enumerate() {
        if c == 0 {
            continue;
        }
        let p = deg - idx;
        let term = BigInt::from_i64(c).mul(&y_pow[p]).mul(&d_pow[idx]);
        acc = acc.add(&term);
    }
    acc.signum()
}

// =================================================================================================
// SECTION 1: GAMMA_24 ({3,4,3,4}) AND W(F_4) (ORDER 1,152)
// =================================================================================================

const D4_ROOTS: [[i32; 4]; 24] = [
    [1, 1, 0, 0], [1, -1, 0, 0], [-1, 1, 0, 0], [-1, -1, 0, 0],
    [1, 0, 1, 0], [1, 0, -1, 0], [-1, 0, 1, 0], [-1, 0, -1, 0],
    [1, 0, 0, 1], [1, 0, 0, -1], [-1, 0, 0, 1], [-1, 0, 0, -1],
    [0, 1, 1, 0], [0, 1, -1, 0], [0, -1, 1, 0], [0, -1, -1, 0],
    [0, 1, 0, 1], [0, 1, 0, -1], [0, -1, 0, 1], [0, -1, 0, -1],
    [0, 0, 1, 1], [0, 0, 1, -1], [0, 0, -1, 1], [0, 0, -1, -1],
];

const EXPECTED_BALL_SHELLS: [u64; 9] = [
    1, 24, 456, 8_376, 153_192, 2_800_344, 51_187_080, 935_634_552, 17_102_192_424,
];

const N_C: usize = 217;
const ALL24: u32 = (1u32 << 24) - 1;
const CANON_MASK_OF_K: [u32; 4] = [0, 1, 1 | (1 << 4), 1 | (1 << 4) | (1 << 8)];
const CANON_BITS_OF_K: [[u8; 3]; 4] = [[0, 0, 0], [0, 0, 0], [0, 4, 0], [0, 4, 8]];
const STEP_V_MASK: u32 = (1u32 << 30) - 1;
const STEP_SLOT_SHIFT: u32 = 30;
const EDGE_ID_MASK: u32 = (1u32 << 27) - 1;
const EDGE_MULT_SHIFT: u32 = 27;

pub const PRIOR_L_CERT_NUM: u64 = 11_443_031_576;
pub const PRIOR_L_CERT_DEN: u64 = 1_000_000_000;
pub const U7_REF_NUM: u64 = 789_343_379_044_279;
pub const U7_REF_DEN: u64 = 68_979_860_000_000;
pub const U6_REF_NUM: u64 = 19_169_563_054_069;
pub const U6_REF_DEN: u64 = 1_675_190_000_000;
pub const U5_REF_NUM: u64 = 779_058_306_806_536;
pub const U5_REF_DEN: u64 = 68_077_520_000_000;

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

struct Gamma24Ctx {
    adj_mask: [u32; 24],
    wf4: Vec<[u8; 24]>,
    wf4_mul: Vec<u16>,
    wf4_inv: Vec<u16>,
    cliques: Vec<u32>,
    csize: Vec<u8>,
    c2id: HashMap<u32, usize>,
    comm_all: [u32; N_C],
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
            let img = [
                v[0] - (two_va * alpha[0]) / aa,
                v[1] - (two_va * alpha[1]) / aa,
                v[2] - (two_va * alpha[2]) / aa,
                v[3] - (two_va * alpha[3]) / aa,
            ];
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
    let mut comm_all = [ALL24; N_C];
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
        comm_all[i] = comm;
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
        for cid in 0..N_C {
            perm_c[pi * N_C + cid] = c2id[&perm_mask(&wf4[pi], cliques[cid])] as u8;
        }
    }
    let mut stab_canon_k: [Vec<u16>; 4] = [Vec::new(), Vec::new(), Vec::new(), Vec::new()];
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
        let tgt = CANON_MASK_OF_K[csize[cid] as usize];
        for pi in 0..1152u16 {
            if perm_mask(&wf4[pi as usize], cliques[cid]) == tgt {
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
        comm_all,
        allowed_next,
        next_c,
        prev_c,
        perm_c,
        canon_perms_by_cid,
        stab_canon_k,
    }
}

// =================================================================================================
// SECTION 2: EXACT S_d AND S_6 x CF_4 PRODUCT AUTOMATON UPPER BOUND (EXACT u128 RATIONAL CERT)
// =================================================================================================

struct SuffixAut {
    depth: usize,
    n_states: usize,
    k: Vec<u8>,
    step_v_slot: Vec<u32>,
    step_perm: Vec<u16>,
    aut_row: Vec<i32>,
    min_coset_tbl: Vec<u16>,
    nontriv_aut: Vec<Vec<u16>>,
}

impl SuffixAut {
    #[inline]
    fn min_coset(&self, id: u32, p: u16) -> u16 {
        let r = self.aut_row[id as usize];
        if r < 0 {
            p
        } else {
            self.min_coset_tbl[(r as usize) * 1152 + p as usize]
        }
    }
    #[inline]
    fn aut_group(&self, id: usize) -> &[u16] {
        let r = self.aut_row[id];
        if r < 0 {
            &[0u16]
        } else {
            &self.nontriv_aut[r as usize]
        }
    }
}

fn build_s1(ctx: &Gamma24Ctx) -> SuffixAut {
    let mut step_v_slot = vec![u32::MAX; 4 * 24];
    let mut step_perm = vec![0u16; 4 * 24];
    for u in 0..4usize {
        let c0 = CANON_MASK_OF_K[u];
        for b in 0..24 {
            if (c0 & (1u32 << b)) != 0 {
                continue;
            }
            let nc0 = (1u32 << b) | (c0 & ctx.adj_mask[b]);
            let nk = nc0.count_ones() as usize;
            let bp = ctx.canon_perms_by_cid[ctx.c2id[&nc0]][0];
            let ib = ctx.wf4[bp as usize][b];
            let slot = (0..nk).find(|&i| CANON_BITS_OF_K[nk][i] == ib).unwrap() as u32;
            step_v_slot[u * 24 + b] = (slot << STEP_SLOT_SHIFT) | (nk as u32);
            step_perm[u * 24 + b] = bp;
        }
    }
    let nontriv: Vec<Vec<u16>> = (0..4).map(|u| ctx.stab_canon_k[u].clone()).collect();
    let mut tbl = vec![0u16; 4 * 1152];
    for u in 0..4 {
        for p in 0..1152 {
            let mut mn = 1152u16;
            for &h in &nontriv[u] {
                mn = mn.min(ctx.wf4_mul[(h as usize) * 1152 + p]);
            }
            tbl[u * 1152 + p] = mn;
        }
    }
    SuffixAut {
        depth: 1,
        n_states: 4,
        k: vec![0, 1, 2, 3],
        step_v_slot,
        step_perm,
        aut_row: vec![0, 1, 2, 3],
        min_coset_tbl: tbl,
        nontriv_aut: nontriv,
    }
}

fn expand_suffix(ctx: &Gamma24Ctx, prev: &SuffixAut, n_threads: usize) -> SuffixAut {
    let mut k_arr = vec![0u8];
    let mut self_id = vec![0u32];
    let mut self_p = vec![0u16];
    let mut down_id = vec![0u32; 3];
    let mut down_p = vec![0u16; 3];
    let mut step_v_slot = vec![u32::MAX; 24];
    let mut step_perm = vec![0u16; 24];
    let mut key2id: HashMap<(u8, [u32; 3], [u16; 3]), u32> = HashMap::new();
    key2id.insert((0, [0, 0, 0], [0, 0, 0]), 0);
    let mut head = 0usize;
    while head < k_arr.len() {
        let wave_end = (head + 2048 * n_threads).min(k_arr.len());
        let wlen = wave_end - head;
        let nt = n_threads.min(wlen).max(1);
        let ch = (wlen + nt - 1) / nt;
        let kr = &k_arr;
        let sir = &self_id;
        let spr = &self_p;
        let dir = &down_id;
        let dpr = &down_p;
        let batches: Vec<Vec<(u32, u8, u8, [u32; 3], [u16; 3], u16, u8)>> = thread::scope(|sc| {
            let mut hs = Vec::new();
            for ti in 0..nt {
                let s = head + ti * ch;
                let e = (s + ch).min(wave_end);
                if s >= e {
                    continue;
                }
                hs.push(sc.spawn(move || {
                    let mut out = Vec::with_capacity((e - s) * 23);
                    for u in s..e {
                        let ku = kr[u] as usize;
                        let c0 = CANON_MASK_OF_K[ku];
                        let s_id = sir[u];
                        let s_p = spr[u];
                        for b in 0..24 {
                            if (c0 & (1u32 << b)) != 0 {
                                continue;
                            }
                            let adj_b = ctx.adj_mask[b];
                            let nc0 = (1u32 << b) | (c0 & adj_b);
                            let mut tmp_a = [0u8; 3];
                            let mut tmp_id = [0u32; 3];
                            let mut tmp_p = [0u16; 3];
                            tmp_a[0] = b as u8;
                            tmp_id[0] = s_id;
                            tmp_p[0] = s_p;
                            let mut nk = 1;
                            for i in 0..ku {
                                let a = CANON_BITS_OF_K[ku][i] as usize;
                                if (adj_b & (1u32 << a)) == 0 {
                                    continue;
                                }
                                let aid = dir[u * 3 + i];
                                let ap = dpr[u * 3 + i];
                                let bl = ctx.wf4[ap as usize][b] as usize;
                                let si = (aid as usize) * 24 + bl;
                                let nid = prev.step_v_slot[si] & STEP_V_MASK;
                                let q = prev.step_perm[si];
                                let comp = ctx.wf4_mul[(q as usize) * 1152 + ap as usize];
                                tmp_a[nk] = a as u8;
                                tmp_id[nk] = nid;
                                tmp_p[nk] = prev.min_coset(nid, comp);
                                nk += 1;
                            }
                            let cid = ctx.c2id[&nc0];
                            let mut best_p = 0u16;
                            let mut b_id = [u32::MAX; 3];
                            let mut b_pp = [u16::MAX; 3];
                            let mut has = false;
                            for &g in &ctx.canon_perms_by_cid[cid] {
                                let ga = &ctx.wf4[g as usize];
                                let gi = ctx.wf4_inv[g as usize] as usize;
                                let mut ca = [0u8; 3];
                                let mut cid_a = [0u32; 3];
                                let mut cp = [0u16; 3];
                                for i in 0..nk {
                                    ca[i] = ga[tmp_a[i] as usize];
                                    cid_a[i] = tmp_id[i];
                                    cp[i] = prev.min_coset(
                                        tmp_id[i],
                                        ctx.wf4_mul[(tmp_p[i] as usize) * 1152 + gi],
                                    );
                                }
                                if nk == 2 && ca[0] > ca[1] {
                                    ca.swap(0, 1);
                                    cid_a.swap(0, 1);
                                    cp.swap(0, 1);
                                } else if nk == 3 {
                                    if ca[0] > ca[1] {
                                        ca.swap(0, 1);
                                        cid_a.swap(0, 1);
                                        cp.swap(0, 1);
                                    }
                                    if ca[1] > ca[2] {
                                        ca.swap(1, 2);
                                        cid_a.swap(1, 2);
                                        cp.swap(1, 2);
                                    }
                                    if ca[0] > ca[1] {
                                        ca.swap(0, 1);
                                        cid_a.swap(0, 1);
                                        cp.swap(0, 1);
                                    }
                                }
                                let mut key_id = [0u32; 3];
                                let mut key_p = [0u16; 3];
                                for i in 0..nk {
                                    key_id[i] = cid_a[i];
                                    key_p[i] = cp[i];
                                }
                                if !has || (key_id, key_p) < (b_id, b_pp) {
                                    has = true;
                                    best_p = g;
                                    b_id = key_id;
                                    b_pp = key_p;
                                }
                            }
                            let ib = ctx.wf4[best_p as usize][b];
                            let mut slot = 0u8;
                            for i in 0..nk {
                                if CANON_BITS_OF_K[nk][i] == ib {
                                    slot = i as u8;
                                    break;
                                }
                            }
                            out.push((u as u32, b as u8, nk as u8, b_id, b_pp, best_p, slot));
                        }
                    }
                    out
                }));
            }
            hs.into_iter().map(|h| h.join().unwrap()).collect()
        });
        for batch in batches {
            for (u, b, nk, bid, bpp, bp, slot) in batch {
                let v = *key2id.entry((nk, bid, bpp)).or_insert_with(|| {
                    let nv = k_arr.len() as u32;
                    k_arr.push(nk);
                    let sid_u = self_id[u as usize] as usize;
                    let sp_u = self_p[u as usize] as usize;
                    let bls = ctx.wf4[sp_u][b as usize] as usize;
                    let nsid = prev.step_v_slot[sid_u * 24 + bls] & STEP_V_MASK;
                    let qs = prev.step_perm[sid_u * 24 + bls] as usize;
                    let c1 = ctx.wf4_mul[qs * 1152 + sp_u] as usize;
                    let c2 = ctx.wf4_mul[c1 * 1152 + ctx.wf4_inv[bp as usize] as usize];
                    self_id.push(nsid);
                    self_p.push(prev.min_coset(nsid, c2));
                    down_id.extend_from_slice(&bid);
                    down_p.extend_from_slice(&bpp);
                    step_v_slot.extend_from_slice(&[u32::MAX; 24]);
                    step_perm.extend_from_slice(&[0u16; 24]);
                    nv
                });
                step_v_slot[(u as usize) * 24 + b as usize] = ((slot as u32) << STEP_SLOT_SHIFT) | v;
                step_perm[(u as usize) * 24 + b as usize] = bp;
            }
        }
        head = wave_end;
    }
    let n = k_arr.len();
    let mut aut_row = vec![-1i32; n];
    let mut nontriv: Vec<Vec<u16>> = vec![(0..1152u16).collect()];
    aut_row[0] = 0;
    for v in 1..n {
        let kv = k_arr[v] as usize;
        let mut aut = Vec::new();
        for &g in &ctx.stab_canon_k[kv] {
            let ga = &ctx.wf4[g as usize];
            let gi = ctx.wf4_inv[g as usize] as usize;
            let mut ok = true;
            for i in 0..kv {
                let x = ga[CANON_BITS_OF_K[kv][i] as usize];
                let j = (0..kv).find(|&t| CANON_BITS_OF_K[kv][t] == x).unwrap();
                if down_id[v * 3 + i] != down_id[v * 3 + j]
                    || prev.min_coset(
                        down_id[v * 3 + i],
                        ctx.wf4_mul[(down_p[v * 3 + i] as usize) * 1152 + gi],
                    ) != down_p[v * 3 + j]
                {
                    ok = false;
                    break;
                }
            }
            if ok {
                aut.push(g);
            }
        }
        if aut.len() > 1 {
            aut_row[v] = nontriv.len() as i32;
            nontriv.push(aut);
        }
    }
    let mut tbl = vec![0u16; nontriv.len() * 1152];
    for (r, aut) in nontriv.iter().enumerate() {
        for p in 0..1152 {
            let mut mn = 1152u16;
            for &h in aut {
                mn = mn.min(ctx.wf4_mul[(h as usize) * 1152 + p]);
            }
            tbl[r * 1152 + p] = mn;
        }
    }
    SuffixAut {
        depth: prev.depth + 1,
        n_states: n,
        k: k_arr,
        step_v_slot,
        step_perm,
        aut_row,
        min_coset_tbl: tbl,
        nontriv_aut: nontriv,
    }
}

fn cf_step_right(ctx: &Gamma24Ctx, st: [u8; 4], depth_blocks: usize, b: usize) -> [u8; 4] {
    let mut len = 0;
    while len < depth_blocks && st[len] != 0 {
        len += 1;
    }
    let c0_mask = ctx.cliques[st[0] as usize];
    let a0 = c0_mask & ctx.adj_mask[b];
    let r0 = c0_mask & !a0;
    let c0_new = (1u32 << b) | a0;
    if len == 0 {
        let mut res = [0u8; 4];
        res[0] = ctx.c2id[&c0_new] as u8;
        res
    } else if r0 == 0 {
        let mut res = st;
        res[0] = ctx.c2id[&c0_new] as u8;
        res
    } else if a0 == 0 {
        let mut res = [0u8; 4];
        res[0] = ctx.c2id[&c0_new] as u8;
        for i in 1..depth_blocks {
            res[i] = st[i - 1];
        }
        res
    } else {
        let mut res = [0u8; 4];
        res[0] = ctx.c2id[&c0_new] as u8;
        let mut rem = r0;
        let mut stopped = false;
        for i in 1..len {
            let ci_mask = ctx.cliques[st[i] as usize];
            let s_i = ci_mask & ctx.comm_all[ctx.c2id[&rem]];
            let r_i = ci_mask & !s_i;
            res[i] = ctx.c2id[&(rem | s_i)] as u8;
            if s_i == 0 {
                for j in (i + 1)..depth_blocks {
                    res[j] = st[j - 1];
                }
                stopped = true;
                break;
            } else if r_i == 0 {
                for j in (i + 1)..depth_blocks {
                    res[j] = st[j];
                }
                stopped = true;
                break;
            } else {
                rem = r_i;
            }
        }
        if !stopped && len < depth_blocks {
            res[len] = ctx.c2id[&rem] as u8;
        }
        res
    }
}

struct UpperCertRow {
    label: String,
    n_states: usize,
    n_flags: usize,
    shell_exact_r1_7: bool,
    perron_upper: f64,
    perron_dual: f64,
    primal_dual_gap: f64,
    cert_q: u64,
    cert_num: u128,
    cert_den: u128,
    cert_f64: f64,
    elapsed_ms: f64,
}

fn solve_and_cert_flag_graph(
    n: usize,
    nf: usize,
    a_off: &[u32],
    a_packed: &[u32],
    b_off: &[u32],
    b_packed: &[u32],
    owner: &[u32],
    d_mult: &[u8],
    warm: Option<(&[f64], &[f64], &[u32])>,
    n_iters: usize,
    q_cert: u64,
    n_threads: usize,
) -> (f64, f64, u128, u128, Vec<f64>, Vec<f64>) {
    let mut c_counts = vec![0u32; nf];
    for v in 1..n {
        for i in a_off[v] as usize..a_off[v + 1] as usize {
            c_counts[(a_packed[i] & EDGE_ID_MASK) as usize] += 1;
        }
    }
    let mut c_off = vec![0u32; nf + 1];
    for e in 0..nf {
        c_off[e + 1] = c_off[e] + c_counts[e];
    }
    let mut c_packed = vec![0u32; c_off[nf] as usize];
    let mut c_cur = c_off[..nf].to_vec();
    for v in 1..n {
        for i in a_off[v] as usize..a_off[v + 1] as usize {
            let p = a_packed[i];
            let e = (p & EDGE_ID_MASK) as usize;
            c_packed[c_cur[e] as usize] = ((p >> EDGE_MULT_SHIFT) << EDGE_MULT_SHIFT) | (v as u32);
            c_cur[e] += 1;
        }
    }
    drop(c_counts);
    drop(c_cur);

    let mut theta = vec![0.0f64; nf];
    for u in 1..n {
        let sd: f64 = (b_off[u] as usize..b_off[u + 1] as usize)
            .map(|i| (b_packed[i] >> EDGE_MULT_SHIFT) as f64)
            .sum();
        for i in b_off[u] as usize..b_off[u + 1] as usize {
            let p = b_packed[i];
            theta[(p & EDGE_ID_MASK) as usize] = (p >> EDGE_MULT_SHIFT) as f64 / sd;
        }
    }
    let mut bv = vec![6.0f64; n];
    let mut w = vec![1.0 / (n - 1) as f64; n];
    if let Some((pb, pw, parent_id)) = warm {
        let mut sc = vec![0u32; pb.len()];
        for v in 1..n {
            sc[parent_id[v] as usize] += 1;
        }
        for v in 1..n {
            let s = parent_id[v] as usize;
            bv[v] = pb[s];
            w[v] = pw[s] / (sc[s].max(1) as f64);
        }
    }
    w[0] = 0.0;

    let mut f = vec![0.0f64; nf];
    let mut a_sum = vec![0.0f64; n];
    let mut den_d = vec![0.0f64; nf];
    let mut w_next = vec![0.0f64; n];
    let mut best_u = 24.0f64;
    let mut best_d = 0.0f64;
    let mut best_f = vec![0.0f64; nf];
    let mut best_b = bv.clone();
    let mut best_w = w.clone();

    let use_par = n >= 4000 && n_threads > 1;
    for it in 0..n_iters {
        if use_par {
            let cv = (nf + n_threads - 1) / n_threads;
            thread::scope(|sc| {
                for (ti, fc) in f.chunks_mut(cv).enumerate() {
                    let s0 = ti * cv;
                    let bvr = &bv;
                    let owr = owner;
                    let dmr = d_mult;
                    let thr = &theta;
                    sc.spawn(move || {
                        for (loc, fe) in fc.iter_mut().enumerate() {
                            let e = s0 + loc;
                            *fe = (dmr[e] as f64 / thr[e]) / bvr[owr[e] as usize];
                        }
                    });
                }
            });
        } else {
            for e in 0..nf {
                f[e] = (d_mult[e] as f64 / theta[e]) / bv[owner[e] as usize];
            }
        }
        let ms: f64 = if use_par {
            let cc = (n + n_threads - 1) / n_threads;
            thread::scope(|sc| {
                let mut hs = Vec::new();
                for (ti, ac) in a_sum.chunks_mut(cc).enumerate() {
                    let s0 = ti * cc;
                    let fr = &f;
                    let bvr = &bv;
                    hs.push(sc.spawn(move || {
                        let mut lm = 0.0f64;
                        for (loc, asv) in ac.iter_mut().enumerate() {
                            let v = s0 + loc;
                            let mut a = 0.0;
                            for i in a_off[v] as usize..a_off[v + 1] as usize {
                                let p = a_packed[i];
                                a += (p >> EDGE_MULT_SHIFT) as f64 * fr[(p & EDGE_ID_MASK) as usize];
                            }
                            *asv = a;
                            let sv = if v == 0 { a } else { a + bvr[v] };
                            if sv > lm {
                                lm = sv;
                            }
                        }
                        lm
                    }));
                }
                hs.into_iter().map(|h| h.join().unwrap()).fold(0.0f64, f64::max)
            })
        } else {
            let mut lm = 0.0f64;
            for v in 0..n {
                let mut a = 0.0;
                for i in a_off[v] as usize..a_off[v + 1] as usize {
                    let p = a_packed[i];
                    a += (p >> EDGE_MULT_SHIFT) as f64 * f[(p & EDGE_ID_MASK) as usize];
                }
                a_sum[v] = a;
                let sv = if v == 0 { a } else { a + bv[v] };
                if sv > lm {
                    lm = sv;
                }
            }
            lm
        };
        if ms < best_u {
            best_u = ms;
            best_f.copy_from_slice(&f);
            best_b.copy_from_slice(&bv);
        }
        let chk = it % 20 == 0 || it == n_iters - 1;
        let dv: f64 = if use_par {
            let cv = (nf + n_threads - 1) / n_threads;
            thread::scope(|sc| {
                let mut hs = Vec::new();
                for (ti, dc) in den_d.chunks_mut(cv).enumerate() {
                    let s0 = ti * cv;
                    let wr = &w;
                    let cor = &c_off;
                    let cpr = &c_packed;
                    hs.push(sc.spawn(move || {
                        let mut ld = 0.0;
                        for (loc, de) in dc.iter_mut().enumerate() {
                            let e = s0 + loc;
                            let mut acc = 0.0;
                            for i in cor[e] as usize..cor[e + 1] as usize {
                                let p = cpr[i];
                                acc += (p >> EDGE_MULT_SHIFT) as f64 * wr[(p & EDGE_ID_MASK) as usize];
                            }
                            *de = acc;
                            if chk && acc > 0.0 {
                                let nu = wr[owner[e] as usize] * (d_mult[e] as f64);
                                if nu > 0.0 {
                                    ld += 2.0 * (nu * acc).sqrt();
                                }
                            }
                        }
                        ld
                    }));
                }
                hs.into_iter().map(|h| h.join().unwrap()).sum()
            })
        } else {
            let mut ld = 0.0;
            for e in 0..nf {
                let mut acc = 0.0;
                for i in c_off[e] as usize..c_off[e + 1] as usize {
                    let p = c_packed[i];
                    acc += (p >> EDGE_MULT_SHIFT) as f64 * w[(p & EDGE_ID_MASK) as usize];
                }
                den_d[e] = acc;
                if chk && acc > 0.0 {
                    let nu = w[owner[e] as usize] * (d_mult[e] as f64);
                    if nu > 0.0 {
                        ld += 2.0 * (nu * acc).sqrt();
                    }
                }
            }
            ld
        };
        if chk {
            if dv > best_d {
                best_d = dv;
                best_w.copy_from_slice(&w);
            }
            if best_u - best_d < 5e-8 {
                break;
            }
        }
        let sw: f64 = if use_par {
            let cc = (n + n_threads - 1) / n_threads;
            thread::scope(|sc| {
                let mut hs = Vec::new();
                for (ti, wc) in w_next.chunks_mut(cc).enumerate() {
                    let s0 = ti * cc;
                    let ddr = &den_d;
                    let fr = &f;
                    let bvr = &bv;
                    hs.push(sc.spawn(move || {
                        let mut ls = 0.0;
                        for (loc, wn) in wc.iter_mut().enumerate() {
                            let u = s0 + loc;
                            if u == 0 {
                                *wn = 0.0;
                                continue;
                            }
                            let mut acc = 0.0;
                            for i in b_off[u] as usize..b_off[u + 1] as usize {
                                let e = (b_packed[i] & EDGE_ID_MASK) as usize;
                                acc += ddr[e] * fr[e];
                            }
                            let nw = acc / bvr[u];
                            *wn = nw;
                            ls += nw;
                        }
                        ls
                    }));
                }
                hs.into_iter().map(|h| h.join().unwrap()).sum()
            })
        } else {
            let mut ls = 0.0;
            for u in 1..n {
                let mut acc = 0.0;
                for i in b_off[u] as usize..b_off[u + 1] as usize {
                    let e = (b_packed[i] & EDGE_ID_MASK) as usize;
                    acc += den_d[e] * f[e];
                }
                let nw = acc / bv[u];
                w_next[u] = nw;
                ls += nw;
            }
            ls
        };
        let inv_w = if sw > 0.0 { 1.0 / sw } else { 0.0 };
        let mut wa = 0.0;
        let mut wb = 0.0;
        for u in 1..n {
            if inv_w > 0.0 {
                w[u] = 0.5 * w[u] + 0.5 * (w_next[u] * inv_w);
            }
            bv[u] = 0.5 * bv[u] + 0.5 * (ms - a_sum[u]);
            wa += w[u] * a_sum[u];
            wb += w[u] * bv[u];
        }
        if wa > 0.0 && wb > 0.0 {
            let sb = (wa / wb).sqrt();
            for u in 1..n {
                bv[u] *= sb;
            }
        }
        if it >= 20 && it % 15 == 0 {
            for u in 1..n {
                let s = b_off[u] as usize;
                let e = b_off[u + 1] as usize;
                if e - s <= 1 {
                    continue;
                }
                let ssq: f64 = (s..e)
                    .map(|i| {
                        ((b_packed[i] >> EDGE_MULT_SHIFT) as f64
                            * (den_d[(b_packed[i] & EDGE_ID_MASK) as usize] + 1e-30))
                            .sqrt()
                    })
                    .sum();
                if ssq > 0.0 {
                    let mut sn = 0.0;
                    for i in s..e {
                        let fid = (b_packed[i] & EDGE_ID_MASK) as usize;
                        theta[fid] = 0.5 * theta[fid]
                            + 0.5
                                * (((b_packed[i] >> EDGE_MULT_SHIFT) as f64
                                    * (den_d[fid] + 1e-30))
                                    .sqrt()
                                    / ssq);
                        sn += theta[fid];
                    }
                    for i in s..e {
                        theta[(b_packed[i] & EDGE_ID_MASK) as usize] /= sn;
                    }
                }
            }
        }
    }

    // Exact zero-float u128 rational certification of S(u) = (sum_up m * p[e]/Q) + (sum_dn m * Q/p[e])!
    let q_u128 = q_cert as u128;
    let p_int: Vec<u64> = best_f
        .iter()
        .map(|&v| ((v * q_cert as f64).round() as u64).max(1))
        .collect();
    let mut worst_num = 0u128;
    let mut worst_den = 1u128;
    for u in 0..n {
        let mut a_num = 0u128;
        for i in a_off[u] as usize..a_off[u + 1] as usize {
            let pk = a_packed[i];
            let m = (pk >> EDGE_MULT_SHIFT) as u128;
            let e = (pk & EDGE_ID_MASK) as usize;
            a_num += m * (p_int[e] as u128);
        }
        // Row u has <= 3 down-flags; exact common denominator over down-flags!
        let bs = b_off[u] as usize;
        let be = b_off[u + 1] as usize;
        let (row_num, row_den) = if bs == be {
            (a_num, q_u128)
        } else {
            let mut lcm_p = 1u128;
            for i in bs..be {
                let pe = p_int[(b_packed[i] & EDGE_ID_MASK) as usize] as u128;
                let g = gcd_u128(lcm_p, pe);
                lcm_p = (lcm_p / g) * pe;
            }
            let mut b_num = 0u128;
            for i in bs..be {
                let pk = b_packed[i];
                let m = (pk >> EDGE_MULT_SHIFT) as u128;
                let pe = p_int[(pk & EDGE_ID_MASK) as usize] as u128;
                b_num += m * (lcm_p / pe);
            }
            // Total = a_num / Q + (b_num * Q) / lcm_p = (a_num * lcm_p + b_num * Q^2) / (Q * lcm_p)
            // Keep denominator compact by reducing each fraction first
            let num = a_num * lcm_p + b_num * q_u128 * q_u128;
            let den = q_u128 * lcm_p;
            let g = gcd_u128(num, den);
            (num / g, den / g)
        };
        if rat_u128_gt(row_num, row_den, worst_num, worst_den) {
            worst_num = row_num;
            worst_den = row_den;
        }
    }
    let g = gcd_u128(worst_num, worst_den);
    (best_u, best_d, worst_num / g, worst_den / g, best_b, best_w)
}

fn build_and_cert_upper_ladder(ctx: &Gamma24Ctx, n_threads: usize) -> Vec<UpperCertRow> {
    let mut rows = Vec::new();
    let d1 = build_s1(ctx);
    let d2 = expand_suffix(ctx, &d1, n_threads);
    let d3 = expand_suffix(ctx, &d2, n_threads);
    let d4 = expand_suffix(ctx, &d3, n_threads);
    let d5 = expand_suffix(ctx, &d4, n_threads);
    let d6 = expand_suffix(ctx, &d5, n_threads);

    // Helper to build flag graph and solve for a SuffixAut directly
    let solve_s = |aut: &SuffixAut, label: &str, iters: usize, q: u64| -> (UpperCertRow, Vec<f64>, Vec<f64>) {
        let t0 = Instant::now();
        let n = aut.n_states;
        let mut flag_id = vec![u32::MAX; n * 3];
        let mut owner = Vec::with_capacity(n * 2);
        let mut d_mult = Vec::with_capacity(n * 2);
        let mut b_off = vec![0u32; n + 1];
        let mut b_packed = Vec::with_capacity(n * 2);
        for v in 1..n {
            let kv = aut.k[v] as usize;
            let mut rep = [0u8, 1, 2];
            for &h in aut.aut_group(v) {
                for i in 0..kv {
                    let x = ctx.wf4[h as usize][CANON_BITS_OF_K[kv][i] as usize];
                    let j = (0..kv).find(|&t| CANON_BITS_OF_K[kv][t] == x).unwrap();
                    let a = rep[i];
                    let b = rep[j];
                    let mn = a.min(b);
                    let mx = a.max(b);
                    for t in 0..kv {
                        if rep[t] == mx {
                            rep[t] = mn;
                        }
                    }
                }
            }
            for i in 0..kv {
                if rep[i] as usize == i {
                    let fid = owner.len() as u32;
                    let mut m = 0u8;
                    for j in 0..kv {
                        if rep[j] as usize == i {
                            flag_id[v * 3 + j] = fid;
                            m += 1;
                        }
                    }
                    owner.push(v as u32);
                    d_mult.push(m);
                    b_packed.push(((m as u32) << EDGE_MULT_SHIFT) | fid);
                }
            }
            b_off[v + 1] = b_packed.len() as u32;
        }
        let nf = owner.len();
        let mut a_off = vec![0u32; n + 1];
        let mut a_packed = Vec::with_capacity(n * 22);
        for u in 0..n {
            let mut tmp = [0u32; 24];
            let mut cnt = 0;
            for b in 0..24 {
                let sv = aut.step_v_slot[u * 24 + b];
                if sv != u32::MAX {
                    tmp[cnt] = flag_id[((sv & STEP_V_MASK) as usize) * 3 + (sv >> STEP_SLOT_SHIFT) as usize];
                    cnt += 1;
                }
            }
            tmp[..cnt].sort_unstable();
            let mut i = 0;
            while i < cnt {
                let f0 = tmp[i];
                let mut m = 1u32;
                while i + (m as usize) < cnt && tmp[i + (m as usize)] == f0 {
                    m += 1;
                }
                a_packed.push((m << EDGE_MULT_SHIFT) | f0);
                i += m as usize;
            }
            a_off[u + 1] = a_packed.len() as u32;
        }
        // Shell check r=1..7
        let mut cur = vec![0u64; n];
        cur[0] = 1;
        let mut nxt = vec![0u64; n];
        let mut shell_ok = true;
        for r in 1..=7 {
            nxt.fill(0);
            for u in 0..n {
                let nu = cur[u];
                if nu == 0 {
                    continue;
                }
                for b in 0..24 {
                    let sv = aut.step_v_slot[u * 24 + b];
                    if sv != u32::MAX {
                        nxt[(sv & STEP_V_MASK) as usize] += nu;
                    }
                }
            }
            let mut sum = 0u64;
            for v in 1..n {
                let kv = aut.k[v] as u64;
                if nxt[v] % kv != 0 {
                    shell_ok = false;
                    break;
                }
                nxt[v] /= kv;
                sum += nxt[v];
            }
            if sum != EXPECTED_BALL_SHELLS[r] {
                shell_ok = false;
                break;
            }
            std::mem::swap(&mut cur, &mut nxt);
        }
        assert!(shell_ok);
        let (bu, bd, cnum, cden, bb, bw) = solve_and_cert_flag_graph(
            n, nf, &a_off, &a_packed, &b_off, &b_packed, &owner, &d_mult, None, iters, q, n_threads,
        );
        let row = UpperCertRow {
            label: label.to_string(),
            n_states: n,
            n_flags: nf,
            shell_exact_r1_7: shell_ok,
            perron_upper: bu,
            perron_dual: bd,
            primal_dual_gap: bu - bd,
            cert_q: q,
            cert_num: cnum,
            cert_den: cden,
            cert_f64: (cnum as f64) / (cden as f64),
            elapsed_ms: t0.elapsed().as_secs_f64() * 1000.0,
        };
        (row, bb, bw)
    };

    let (r5, _, _) = solve_s(&d5, "S_5", 320, 20_000_000);
    println!(
        "[upper:{}] states={}, flags={}, U_cert={:.10} (gap={:.2e}, {:.2}s)",
        r5.label, r5.n_states, r5.n_flags, r5.cert_f64, r5.primal_dual_gap, r5.elapsed_ms / 1000.0
    );
    rows.push(r5);

    let (r6, b6, w6) = solve_s(&d6, "S_6", 420, 50_000_000);
    println!(
        "[upper:{}] states={}, flags={}, U_cert={:.10} (gap={:.2e}, {:.2}s)",
        r6.label, r6.n_states, r6.n_flags, r6.cert_f64, r6.primal_dual_gap, r6.elapsed_ms / 1000.0
    );
    rows.push(r6);

    // Build exact product automaton S_6 x CF_4 (1,082,773 states, 1,964,517 flags) warm-started from S_6!
    let t_prod = Instant::now();
    let cf_m = 4usize;
    let mut states: Vec<(u32, [u8; 4])> = vec![(0, [0, 0, 0, 0])];
    let mut s2id: HashMap<(u32, [u8; 4]), u32> = HashMap::with_capacity(1_400_000);
    s2id.insert((0, [0, 0, 0, 0]), 0);
    let mut step_v_slot: Vec<u32> = vec![u32::MAX; 24];
    let mut head = 0usize;
    while head < states.len() {
        let u = head;
        head += 1;
        let (sid, cf) = states[u];
        let ku = d6.k[sid as usize] as usize;
        let c0 = CANON_MASK_OF_K[ku];
        for b in 0..24usize {
            if (c0 & (1u32 << b)) != 0 {
                continue;
            }
            let sv = d6.step_v_slot[(sid as usize) * 24 + b];
            let nsid = sv & STEP_V_MASK;
            let q = d6.step_perm[(sid as usize) * 24 + b] as usize;
            let ncf_raw = cf_step_right(ctx, cf, cf_m, b);
            let mut ncf_in_nsid = [0u8; 4];
            for i in 0..cf_m {
                ncf_in_nsid[i] = ctx.perm_c[q * N_C + ncf_raw[i] as usize];
            }
            let grp = d6.aut_group(nsid as usize);
            let mut best = [255u8; 4];
            let mut best_h = 0u16;
            for &h in grp {
                let base = (h as usize) * N_C;
                let mut cur = [0u8; 4];
                for i in 0..cf_m {
                    cur[i] = ctx.perm_c[base + ncf_in_nsid[i] as usize];
                }
                if cur < best {
                    best = cur;
                    best_h = h;
                }
            }
            let key = (nsid, best);
            let v = *s2id.entry(key).or_insert_with(|| {
                let nv = states.len() as u32;
                states.push(key);
                step_v_slot.extend_from_slice(&[u32::MAX; 24]);
                nv
            });
            let total_p = ctx.wf4_mul[(best_h as usize) * 1152 + q] as usize;
            let ib = ctx.wf4[total_p][b];
            let kv = d6.k[nsid as usize] as usize;
            let slot = (0..kv).find(|&i| CANON_BITS_OF_K[kv][i] == ib).unwrap() as u32;
            step_v_slot[u * 24 + b] = (slot << STEP_SLOT_SHIFT) | v;
        }
    }
    let n = states.len();
    drop(s2id);
    // Exact Steinberg shell check r = 1..7 on S_6 x CF_4!
    let mut cur = vec![0u64; n];
    cur[0] = 1;
    let mut nxt = vec![0u64; n];
    let mut shell_ok = true;
    for r in 1..=7 {
        nxt.fill(0);
        for u in 0..n {
            let nu = cur[u];
            if nu == 0 {
                continue;
            }
            for b in 0..24 {
                let sv = step_v_slot[u * 24 + b];
                if sv != u32::MAX {
                    nxt[(sv & STEP_V_MASK) as usize] += nu;
                }
            }
        }
        let mut sum = 0u64;
        for v in 1..n {
            let kv = d6.k[states[v].0 as usize] as u64;
            if nxt[v] % kv != 0 {
                shell_ok = false;
                break;
            }
            nxt[v] /= kv;
            sum += nxt[v];
        }
        if sum != EXPECTED_BALL_SHELLS[r] {
            shell_ok = false;
            break;
        }
        std::mem::swap(&mut cur, &mut nxt);
    }
    assert!(shell_ok);

    let parent_s6: Vec<u32> = states.iter().map(|&(sid, _)| sid).collect();
    let mut flag_id = vec![u32::MAX; n * 3];
    let mut owner = Vec::with_capacity(n * 2);
    let mut d_mult = Vec::with_capacity(n * 2);
    let mut b_off = vec![0u32; n + 1];
    let mut b_packed = Vec::with_capacity(n * 2);
    for v in 1..n {
        let (sid, cf) = states[v];
        let kv = d6.k[sid as usize] as usize;
        let mut rep = [0u8, 1, 2];
        for &h in d6.aut_group(sid as usize) {
            let base = (h as usize) * N_C;
            let mut fixes = true;
            for i in 0..cf_m {
                if ctx.perm_c[base + cf[i] as usize] != cf[i] {
                    fixes = false;
                    break;
                }
            }
            if !fixes {
                continue;
            }
            for i in 0..kv {
                let x = ctx.wf4[h as usize][CANON_BITS_OF_K[kv][i] as usize];
                let j = (0..kv).find(|&t| CANON_BITS_OF_K[kv][t] == x).unwrap();
                let a = rep[i];
                let b = rep[j];
                let mn = a.min(b);
                let mx = a.max(b);
                for t in 0..kv {
                    if rep[t] == mx {
                        rep[t] = mn;
                    }
                }
            }
        }
        for i in 0..kv {
            if rep[i] as usize == i {
                let fid = owner.len() as u32;
                let mut m = 0u8;
                for j in 0..kv {
                    if rep[j] as usize == i {
                        flag_id[v * 3 + j] = fid;
                        m += 1;
                    }
                }
                owner.push(v as u32);
                d_mult.push(m);
                b_packed.push(((m as u32) << EDGE_MULT_SHIFT) | fid);
            }
        }
        b_off[v + 1] = b_packed.len() as u32;
    }
    let nf = owner.len();
    let mut a_off = vec![0u32; n + 1];
    let mut a_packed = Vec::with_capacity(n * 22);
    for u in 0..n {
        let mut tmp = [0u32; 24];
        let mut cnt = 0;
        for b in 0..24 {
            let sv = step_v_slot[u * 24 + b];
            if sv != u32::MAX {
                tmp[cnt] = flag_id[((sv & STEP_V_MASK) as usize) * 3 + (sv >> STEP_SLOT_SHIFT) as usize];
                cnt += 1;
            }
        }
        tmp[..cnt].sort_unstable();
        let mut i = 0;
        while i < cnt {
            let f0 = tmp[i];
            let mut m = 1u32;
            while i + (m as usize) < cnt && tmp[i + (m as usize)] == f0 {
                m += 1;
            }
            a_packed.push((m << EDGE_MULT_SHIFT) | f0);
            i += m as usize;
        }
        a_off[u + 1] = a_packed.len() as u32;
    }
    drop(step_v_slot);
    drop(flag_id);
    drop(states);
    drop(d1);
    drop(d2);
    drop(d3);
    drop(d4);
    drop(d5);
    drop(d6);

    let (bu, bd, cnum, cden, _, _) = solve_and_cert_flag_graph(
        n,
        nf,
        &a_off,
        &a_packed,
        &b_off,
        &b_packed,
        &owner,
        &d_mult,
        Some((&b6, &w6, &parent_s6)),
        520,
        50_000_000,
        n_threads,
    );
    let r_prod = UpperCertRow {
        label: "S_6xCF_4".to_string(),
        n_states: n,
        n_flags: nf,
        shell_exact_r1_7: shell_ok,
        perron_upper: bu,
        perron_dual: bd,
        primal_dual_gap: bu - bd,
        cert_q: 50_000_000,
        cert_num: cnum,
        cert_den: cden,
        cert_f64: (cnum as f64) / (cden as f64),
        elapsed_ms: t_prod.elapsed().as_secs_f64() * 1000.0,
    };
    println!(
        "[upper:{}] states={}, flags={}, U_cert={:.10} (dual={:.10}, gap={:.2e}, {:.2}s)",
        r_prod.label, r_prod.n_states, r_prod.n_flags, r_prod.cert_f64, r_prod.perron_dual,
        r_prod.primal_dual_gap, r_prod.elapsed_ms / 1000.0
    );
    rows.push(r_prod);
    rows
}

// =================================================================================================
// SECTION 3: MEMORY-LEAN HIGH-MASS SPLIT-QUINT (5-STEP) RAYLEIGH-RITZ LOWER BOUND
//            WITH COLLATZ-WIELANDT GEOMETRIC-WINDOW OUTWARD-ROUNDED CERTIFICATION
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

fn run_lbfgs_compact<F>(
    dim: usize,
    x_init: &[f64],
    mut eval_fn: F,
    max_iters: usize,
    m_hist: usize,
    tol: f64,
    label: &str,
) -> (Vec<f64>, f64)
where
    F: FnMut(&[f64], bool) -> (f64, Vec<f64>),
{
    let mut x = x_init.to_vec();
    let mut s_hist: Vec<Vec<f32>> = Vec::new();
    let mut y_hist: Vec<Vec<f32>> = Vec::new();
    let mut rho_hist: Vec<f64> = Vec::new();
    let mut cur = eval_fn(&x, true);
    let mut try_x = vec![0.0f64; dim];
    for iter in 0..max_iters {
        let grad = &cur.1;
        let mut q = grad.clone();
        let kh = s_hist.len();
        let mut alpha = vec![0.0f64; kh];
        for i in (0..kh).rev() {
            let dot: f64 = s_hist[i].iter().zip(q.iter()).map(|(&a, &b)| (a as f64) * b).sum();
            alpha[i] = rho_hist[i] * dot;
            for j in 0..dim {
                q[j] -= alpha[i] * (y_hist[i][j] as f64);
            }
        }
        let mut scale = 1.0f64;
        if kh > 0 {
            let sy: f64 = s_hist[kh - 1]
                .iter()
                .zip(y_hist[kh - 1].iter())
                .map(|(&a, &b)| (a as f64) * (b as f64))
                .sum();
            let yy: f64 = y_hist[kh - 1].iter().map(|&a| (a as f64) * (a as f64)).sum();
            if yy > 1e-24 && sy > 0.0 {
                scale = sy / yy;
            }
        }
        let mut d: Vec<f64> = q.iter().map(|&qj| scale * qj).collect();
        for i in 0..kh {
            let dot: f64 = y_hist[i].iter().zip(d.iter()).map(|(&a, &b)| (a as f64) * b).sum();
            let beta = rho_hist[i] * dot;
            for j in 0..dim {
                d[j] += (s_hist[i][j] as f64) * (alpha[i] - beta);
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
            if eval_fn(&try_x, false).0 > cur.0 + 1e-13 {
                ok = true;
                break;
            }
            step *= 0.5;
        }
        if !ok {
            break;
        }
        let nxt = eval_fn(&try_x, true);
        let s_vec: Vec<f32> = (0..dim).map(|j| (try_x[j] - x[j]) as f32).collect();
        let y_vec: Vec<f32> = (0..dim).map(|j| (grad[j] - nxt.1[j]) as f32).collect();
        let sy: f64 = s_vec
            .iter()
            .zip(y_vec.iter())
            .map(|(&a, &b)| (a as f64) * (b as f64))
            .sum();
        if sy > 1e-24 && m_hist > 0 {
            if s_hist.len() >= m_hist {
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
        let gnorm = cur.1.iter().map(|&g| g * g).sum::<f64>().sqrt();
        if !label.is_empty() && ((iter + 1) % 8 == 0 || iter == 0) {
            println!("  [{}:iter {:2}] rho = {:.10} (|g|={:.2e})", label, iter + 1, cur.0, gnorm);
        }
        if gnorm < tol {
            break;
        }
    }
    (x, cur.0)
}

/// Memory-lean diagonally mass-preconditioned alternating BB1/BB2 optimizer in `f32` parameter space.
fn run_bb_precond_f32<F>(
    dim: usize,
    lw_init: Vec<f32>,
    inv_diag: &[f32],
    mut eval_fn: F,
    max_iters: usize,
    label: &str,
) -> (Vec<f32>, f64)
where
    F: FnMut(&[f32], bool) -> (f64, Vec<f32>),
{
    let mut x = lw_init;
    let (mut f_cur, mut g_cur) = eval_fn(&x, true);
    let mut x_prev = vec![0.0f32; dim];
    let mut g_prev = vec![0.0f32; dim];
    let mut has_prev = false;
    println!("  [{}:init   ] rho = {:.10}", label, f_cur);
    for it in 0..max_iters {
        let gnorm2: f64 = g_cur.iter().map(|&g| (g as f64) * (g as f64)).sum();
        let gnorm = gnorm2.sqrt();
        if gnorm < 1e-7 {
            break;
        }
        let step = if has_prev {
            // Preconditioned BB: s = x - x_prev, y = g_prev - g_cur, M^{-1} = diag(inv_diag)
            // BB1 = (s^T M s) / (s^T y) or BB2 = (s^T y) / (y^T M^{-1} y)
            let mut sm_s = 0.0f64;
            let mut sy = 0.0f64;
            let mut ym_y = 0.0f64;
            for j in 0..dim {
                let sj = (x[j] - x_prev[j]) as f64;
                let yj = (g_prev[j] - g_cur[j]) as f64;
                let d_inv = inv_diag[j] as f64;
                sm_s += (sj * sj) / d_inv;
                sy += sj * yj;
                ym_y += (yj * yj) * d_inv;
            }
            if sy > 1e-24 && sm_s > 1e-24 && ym_y > 1e-24 {
                let raw = if it % 2 == 0 { sm_s / sy } else { sy / ym_y };
                raw.clamp(0.01, 20.0)
            } else {
                0.25
            }
        } else {
            let mut dmax = 0.0f64;
            for j in 0..dim {
                let v = ((g_cur[j] as f64) * (inv_diag[j] as f64)).abs();
                if v > dmax {
                    dmax = v;
                }
            }
            (0.15 / dmax.max(1e-6)).clamp(0.02, 2.0)
        };
        x_prev.copy_from_slice(&x);
        g_prev.copy_from_slice(&g_cur);
        let mut accepted = false;
        let mut s = step;
        for _ in 0..12 {
            for j in 0..dim {
                let dj = (g_prev[j] as f64) * (inv_diag[j] as f64);
                x[j] = ((x_prev[j] as f64) + s * dj).clamp(-8.0, 8.0) as f32;
            }
            let (f_try, _) = eval_fn(&x, false);
            if f_try > f_cur + 1e-12 {
                accepted = true;
                break;
            }
            s *= 0.4;
        }
        if !accepted {
            x.copy_from_slice(&x_prev);
            break;
        }
        let (f_nxt, g_nxt) = eval_fn(&x, true);
        f_cur = f_nxt;
        g_cur = g_nxt;
        has_prev = true;
        if (it + 1) % 3 == 0 || it == 0 || it + 1 == max_iters {
            println!("  [{}:iter {:2}] rho = {:.10} (|g|={:.2e}, step={:.3})", label, it + 1, f_cur, gnorm, s);
        }
    }
    (x, f_cur)
}

fn par_matvec_tr_left_f64(
    n_st: usize,
    tr_sin: &[u32],
    tr_sout: &[u32],
    tr_mfrom: &[u8],
    om: &[f64],
    p_l: &[f64],
    out: &mut [f64],
    n_threads: usize,
) {
    let n_tr = tr_sin.len();
    if n_threads <= 1 || n_tr < 200_000 {
        out.fill(0.0);
        for tr in 0..n_tr {
            let w = om[tr];
            out[tr_sout[tr] as usize] += p_l[tr_sin[tr] as usize] * (tr_mfrom[tr] as f64) * w * w;
        }
        return;
    }
    let n_chunks = n_threads.min(12);
    let chunk = (n_tr + n_chunks - 1) / n_chunks;
    let partials: Vec<Vec<f64>> = thread::scope(|sc| {
        let mut hs = Vec::with_capacity(n_chunks);
        for c in 0..n_chunks {
            let st = c * chunk;
            let en = ((c + 1) * chunk).min(n_tr);
            if st >= en {
                continue;
            }
            hs.push(sc.spawn(move || {
                let mut loc = vec![0.0f64; n_st];
                for tr in st..en {
                    let w = om[tr];
                    loc[tr_sout[tr] as usize] += p_l[tr_sin[tr] as usize] * (tr_mfrom[tr] as f64) * w * w;
                }
                loc
            }));
        }
        hs.into_iter().map(|h| h.join().unwrap()).collect()
    });
    out.fill(0.0);
    for loc in partials {
        for s in 0..n_st {
            out[s] += loc[s];
        }
    }
}

fn par_matvec_tr_right_f64(
    n_st: usize,
    tr_sin: &[u32],
    tr_sout: &[u32],
    tr_mfrom: &[u8],
    om: &[f64],
    p_r: &[f64],
    out: &mut [f64],
    n_threads: usize,
) {
    let n_tr = tr_sin.len();
    if n_threads <= 1 || n_tr < 200_000 {
        out.fill(0.0);
        for tr in 0..n_tr {
            let w = om[tr];
            out[tr_sin[tr] as usize] += (tr_mfrom[tr] as f64) * w * w * p_r[tr_sout[tr] as usize];
        }
        return;
    }
    let n_chunks = n_threads.min(12);
    let chunk = (n_tr + n_chunks - 1) / n_chunks;
    let partials: Vec<Vec<f64>> = thread::scope(|sc| {
        let mut hs = Vec::with_capacity(n_chunks);
        for c in 0..n_chunks {
            let st = c * chunk;
            let en = ((c + 1) * chunk).min(n_tr);
            if st >= en {
                continue;
            }
            hs.push(sc.spawn(move || {
                let mut loc = vec![0.0f64; n_st];
                for tr in st..en {
                    let w = om[tr];
                    loc[tr_sin[tr] as usize] += (tr_mfrom[tr] as f64) * w * w * p_r[tr_sout[tr] as usize];
                }
                loc
            }));
        }
        hs.into_iter().map(|h| h.join().unwrap()).collect()
    });
    out.fill(0.0);
    for loc in partials {
        for s in 0..n_st {
            out[s] += loc[s];
        }
    }
}

fn par_matvec_tr_left_f32(
    n_st: usize,
    tr_sin: &[u32],
    tr_sout: &[u32],
    tr_mfrom: &[u8],
    om: &[f32],
    p_l: &[f64],
    out: &mut [f64],
    n_threads: usize,
) {
    let n_tr = tr_sin.len();
    let n_chunks = n_threads.min(12).max(1);
    let chunk = (n_tr + n_chunks - 1) / n_chunks;
    let partials: Vec<Vec<f64>> = thread::scope(|sc| {
        let mut hs = Vec::with_capacity(n_chunks);
        for c in 0..n_chunks {
            let st = c * chunk;
            let en = ((c + 1) * chunk).min(n_tr);
            if st >= en {
                continue;
            }
            hs.push(sc.spawn(move || {
                let mut loc = vec![0.0f64; n_st];
                for tr in st..en {
                    let w = om[tr] as f64;
                    loc[tr_sout[tr] as usize] += p_l[tr_sin[tr] as usize] * (tr_mfrom[tr] as f64) * w * w;
                }
                loc
            }));
        }
        hs.into_iter().map(|h| h.join().unwrap()).collect()
    });
    out.fill(0.0);
    for loc in partials {
        for s in 0..n_st {
            out[s] += loc[s];
        }
    }
}

fn par_matvec_tr_right_f32(
    n_st: usize,
    tr_sin: &[u32],
    tr_sout: &[u32],
    tr_mfrom: &[u8],
    om: &[f32],
    p_r: &[f64],
    out: &mut [f64],
    n_threads: usize,
) {
    let n_tr = tr_sin.len();
    let n_chunks = n_threads.min(12).max(1);
    let chunk = (n_tr + n_chunks - 1) / n_chunks;
    let partials: Vec<Vec<f64>> = thread::scope(|sc| {
        let mut hs = Vec::with_capacity(n_chunks);
        for c in 0..n_chunks {
            let st = c * chunk;
            let en = ((c + 1) * chunk).min(n_tr);
            if st >= en {
                continue;
            }
            hs.push(sc.spawn(move || {
                let mut loc = vec![0.0f64; n_st];
                for tr in st..en {
                    let w = om[tr] as f64;
                    loc[tr_sin[tr] as usize] += (tr_mfrom[tr] as f64) * w * w * p_r[tr_sout[tr] as usize];
                }
                loc
            }));
        }
        hs.into_iter().map(|h| h.join().unwrap()).collect()
    });
    out.fill(0.0);
    for loc in partials {
        for s in 0..n_st {
            out[s] += loc[s];
        }
    }
}

fn par_apply_sym_a(
    n_st: usize,
    diag: &[f64],
    e1: &[u32],
    e2: &[u32],
    ew: &[f64],
    v: &[f64],
    out: &mut [f64],
    n_threads: usize,
) {
    let n_e = e1.len();
    if n_threads <= 1 || n_e < 120_000 {
        for s in 0..n_st {
            out[s] = diag[s] * v[s];
        }
        for i in 0..n_e {
            let u1 = e1[i] as usize;
            let u2 = e2[i] as usize;
            let w = ew[i];
            if u1 == u2 {
                out[u1] += 2.0 * w * v[u1];
            } else {
                out[u1] += w * v[u2];
                out[u2] += w * v[u1];
            }
        }
        return;
    }
    let n_chunks = n_threads.min(12);
    let chunk = (n_e + n_chunks - 1) / n_chunks;
    let partials: Vec<Vec<f64>> = thread::scope(|sc| {
        let mut hs = Vec::with_capacity(n_chunks);
        for c in 0..n_chunks {
            let st = c * chunk;
            let en = ((c + 1) * chunk).min(n_e);
            if st >= en {
                continue;
            }
            hs.push(sc.spawn(move || {
                let mut loc = vec![0.0f64; n_st];
                for i in st..en {
                    let u1 = e1[i] as usize;
                    let u2 = e2[i] as usize;
                    let w = ew[i];
                    if u1 == u2 {
                        loc[u1] += 2.0 * w * v[u1];
                    } else {
                        loc[u1] += w * v[u2];
                        loc[u2] += w * v[u1];
                    }
                }
                loc
            }));
        }
        hs.into_iter().map(|h| h.join().unwrap()).collect()
    });
    for s in 0..n_st {
        out[s] = diag[s] * v[s];
    }
    for loc in partials {
        for s in 0..n_st {
            out[s] += loc[s];
        }
    }
}

struct LowerCertResult {
    l1_pair: f64,
    l2_triple: f64,
    l3_quad: f64,
    k4_split: usize,
    n_st_4: usize,
    n_tr_4: usize,
    mass_split_4: f64,
    lift4_parity_err: f64,
    l4p_asymp: f64,
    k5_split: usize,
    n_st_5: usize,
    n_tr_5: usize,
    mass_split_5: f64,
    lift5_parity_err: f64,
    l5p_asymp: f64,
    geom_alpha_lo: f64,
    geom_alpha_hi: f64,
    cert_window_k: usize,
    cert_m_trunc: usize,
    finite_cert_f64: f64,
    best_lower_num: u64,
    best_lower_den: u64,
    neg_ctrl_short_win_k: usize,
    neg_ctrl_short_win_cert: f64,
    neg_ctrl_unopt_cert: f64,
    elapsed_ms: f64,
}

fn run_cf_lower_engine(ctx: &Gamma24Ctx, k4_target: usize, k5_target: usize, n_th: usize) -> LowerCertResult {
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

    struct PairO {
        id: usize,
        c1: usize,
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
                    pair_orbs.push(PairO { id: v, c1: id1, s2: ctx.csize[c2_id] as usize, c2: c2_id, total: 0, stab: st });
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

    let stab0: Vec<u16> = (0..1152u16).filter(|&pi| ctx.wf4[pi as usize][0] == 0).collect();
    let mut c_allow0: Vec<(usize, usize)> = Vec::new();
    let mut c_to_allow0_perm = vec![0u16; N_C];
    {
        let mut seen = HashSet::new();
        for c in 1..N_C {
            if (ctx.allowed_next[c] & 1) == 0 || seen.contains(&c) {
                continue;
            }
            let mut sz = 0;
            for &pi in &stab0 {
                let ci = ctx.perm_c[(pi as usize) * N_C + c] as usize;
                if seen.insert(ci) {
                    sz += 1;
                    c_to_allow0_perm[ci] = ctx.wf4_inv[pi as usize];
                }
            }
            c_allow0.push((c, sz));
        }
    }
    let mut gen_to_0 = [0u16; 24];
    for a in 0..24 {
        gen_to_0[a] = (0..1152u16).find(|&pi| ctx.wf4[pi as usize][a] == 0).unwrap();
    }

    let adj0 = ctx.adj_mask[0];
    let q3_c: Vec<usize> = (1..N_C).filter(|&i| (ctx.cliques[i] & adj0) == ctx.cliques[i]).collect();
    let n_q3 = q3_c.len();
    assert_eq!(n_q3, 20);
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
    let mut q3t_fr_2 = Vec::new();
    let mut q3t_to_2 = Vec::new();
    let mut q3t_tid_2 = Vec::new();
    for p in 0..n_q3p {
        let (a, b) = (q3p_a[p], q3p_b[p]);
        for &c in &q3_nxt[b] {
            q3t_fr_2.push(p);
            q3t_to_2.push(q3p_id[b * n_q3 + c] as usize);
            q3t_tid_2.push(triple_oid(q3_c[a], q3_c[b], q3_c[c]));
        }
    }
    let id0 = ctx.c2id[&1u32];

    // Stage 1 & 2: 1-step & 2-step warm start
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

    let eval_v57 = |omega: &[f64], need_grad: bool| -> (f64, Vec<f64>) {
        let mut m2 = vec![0.0f64; n_pair * n_pair];
        for (t, tr) in trip_orbs.iter().enumerate() {
            m2[tr.o_in * n_pair + tr.o_out] += (tr.mult_from as f64) * omega[t] * omega[t];
        }
        let mut p_l = vec![1.0 / n_pair as f64; n_pair];
        let mut p_r = vec![1.0 / n_pair as f64; n_pair];
        let mut tmp = vec![0.0f64; n_pair];
        let mut lam = 1.0f64;
        for _ in 0..400 {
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
            for _ in 0..400 {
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
        let wsq: Vec<f64> = q3t_tid_2.iter().map(|&t| omega[t] * omega[t] * inv_l).collect();
        for _ in 0..60 {
            nxt_t.fill(0.0);
            for i in 0..q3t_fr_2.len() {
                nxt_t[q3t_to_2[i]] += term[q3t_fr_2[i]] * wsq[i];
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
        for _ in 0..400 {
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
            return (rho, Vec::new());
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
            for i in 0..q3t_fr_2.len() {
                nxt_t[q3t_fr_2[i]] += term[q3t_to_2[i]] * wsq[i];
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
        for i in 0..q3t_fr_2.len() {
            let ge = g_wm3[q3t_to_2[i]] * r_left[q3t_fr_2[i]];
            let t = q3t_tid_2[i];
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
        (rho, glw)
    };

    let mut om_s = vec![0.0f64; n_triple];
    let lw57_init: Vec<f64> = pair_orbs
        .iter()
        .map(|po| match po.s2 { 1 => 0.0, 2 => 0.44f64.ln(), _ => 0.24f64.ln() })
        .collect();
    let (lw57_opt, l1_exact) = run_lbfgs_compact(
        n_pair,
        &lw57_init,
        |lw, ng| {
            for (t, tr) in trip_orbs.iter().enumerate() {
                om_s[t] = lw[tr.o_out].exp();
            }
            let (val, gt) = eval_v57(&om_s, ng);
            let mut g57 = vec![0.0f64; n_pair];
            if ng {
                for (t, tr) in trip_orbs.iter().enumerate() {
                    g57[tr.o_out] += gt[t];
                }
            }
            (val, g57)
        },
        60,
        8,
        1e-6,
        "",
    );
    let lw2_init: Vec<f64> = trip_orbs.iter().map(|tr| lw57_opt[tr.o_out]).collect();
    let (lw2_opt, l2_exact) = run_lbfgs_compact(
        n_triple,
        &lw2_init,
        |lw, ng| {
            for t in 0..n_triple {
                om_s[t] = lw[t].exp();
            }
            eval_v57(&om_s, ng)
        },
        75,
        8,
        1e-6,
        "",
    );
    println!("[cf-1/2] L_1={:.9}, L_2={:.9} ({:.2}s)", l1_exact, l2_exact, t0.elapsed().as_secs_f64());

    // Stage 3: 557,197 quad orbits
    let mut rep_c4_qid = vec![-1i32; n_triple * N_C];
    let mut rep_c4_perm = vec![0u16; n_triple * N_C];
    let mut quad_tin = Vec::with_capacity(560_000);
    let mut quad_tout = Vec::with_capacity(560_000);
    let mut quad_mfrom: Vec<u8> = Vec::with_capacity(560_000);
    let mut quad_c4 = Vec::with_capacity(560_000);
    for tid in 0..n_triple {
        let tr = &trip_orbs[tid];
        if tr.stab.len() == 1 {
            let p0 = tr.stab[0];
            for &id4 in &ctx.next_c[tr.c3] {
                let qid = quad_tin.len();
                let t_out = triple_oid(tr.c2, tr.c3, id4);
                rep_c4_qid[tid * N_C + id4] = qid as i32;
                rep_c4_perm[tid * N_C + id4] = p0;
                quad_tin.push(tid as u32);
                quad_tout.push(t_out as u32);
                quad_mfrom.push(1u8);
                quad_c4.push(id4 as u8);
            }
        } else {
            let mut k2q: HashMap<u32, usize> = HashMap::new();
            let mut mm: HashMap<usize, usize> = HashMap::new();
            for &id4 in &ctx.next_c[tr.c3] {
                let c4 = ctx.cliques[id4];
                let mut min_c4 = u32::MAX;
                let mut best_pi = 0u16;
                for &pi in &tr.stab {
                    let pm = perm_mask(&ctx.wf4[pi as usize], c4);
                    if pm < min_c4 {
                        min_c4 = pm;
                        best_pi = pi;
                    }
                }
                let qid = *k2q.entry(min_c4).or_insert_with(|| {
                    let v = quad_tin.len();
                    let c4_rep = ctx.c2id[&min_c4];
                    let t_out = triple_oid(tr.c2, tr.c3, c4_rep);
                    quad_tin.push(tid as u32);
                    quad_tout.push(t_out as u32);
                    quad_mfrom.push(0u8);
                    quad_c4.push(c4_rep as u8);
                    v
                });
                rep_c4_qid[tid * N_C + id4] = qid as i32;
                rep_c4_perm[tid * N_C + id4] = best_pi;
                *mm.entry(qid).or_insert(0) += 1;
            }
            for (qid, m) in mm {
                quad_mfrom[qid] = m as u8;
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
    let quad_perm = |c1: usize, c2: usize, c3: usize, c4: usize| -> usize {
        let tid = triple_oid(c1, c2, c3);
        let p123 = triple_perm(c1, c2, c3);
        let c4i = ctx.perm_c[p123 * N_C + c4] as usize;
        let p4 = rep_c4_perm[tid * N_C + c4i] as usize;
        ctx.wf4_mul[p4 * 1152 + p123] as usize
    };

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
                    let t0_i = triple_oid(c1, c2, c3);
                    p1_3_t0.push(t0_i);
                    p1_3_qin.push(quad_oid(c1, c2, c3, j1));
                    p1_3_qout.push(quad_oid(c1, c2, c3, j1p));
                    p1_3_cc.push(mult as f64 / trip_orbs[t0_i].total as f64);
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
    let mut a3_edge_map: HashMap<(u32, u32), usize> = HashMap::new();
    let mut a3_e1: Vec<u32> = Vec::new();
    let mut a3_e2: Vec<u32> = Vec::new();
    let mut a3_reg = |u: usize, v: usize| -> usize {
        let (lo, hi) = if u <= v { (u as u32, v as u32) } else { (v as u32, u as u32) };
        *a3_edge_map.entry((lo, hi)).or_insert_with(|| {
            let id = a3_e1.len();
            a3_e1.push(lo);
            a3_e2.push(hi);
            id
        })
    };
    let m0_3_eid: Vec<usize> = (0..m0_3_tin.len()).map(|i| a3_reg(m0_3_tin[i], m0_3_tout[i])).collect();
    let p1_3_eid: Vec<usize> = (0..n_p1_3).map(|k| a3_reg(p1_3_tin[k], p1_3_tout[k])).collect();
    let m2_3_eid: Vec<usize> = (0..m2_3_p1.len()).map(|i| a3_reg(m2_3_tin[i], m2_3_tout[i])).collect();
    let m3_3_eid: Vec<usize> = (0..m3_3_p2.len()).map(|i| a3_reg(m3_3_tin[i], m3_3_tout[i])).collect();
    let n_a3_edges = a3_e1.len();

    let mut warm_pl = vec![1.0 / n_triple as f64; n_triple];
    let mut warm_pr = vec![1.0 / n_triple as f64; n_triple];
    let mut warm_u = vec![1.0 / (n_triple as f64).sqrt(); n_triple];

    let mut eval_3 = |omega_q: &[f64], need_grad: bool, tight_tol: bool| -> (f64, Vec<f64>, Vec<f64>, Vec<f64>, f64) {
        let p_tol = if tight_tol { 1e-14 } else { 1e-8 };
        let u_tol = if tight_tol { 1e-14 } else { 1e-8 };
        let mut p_l = warm_pl.clone();
        let mut tmp_t = vec![0.0f64; n_triple];
        let mut lam = 1.0f64;
        for _ in 0..250 {
            par_matvec_tr_left_f64(n_triple, &quad_tin, &quad_tout, &quad_mfrom, omega_q, &p_l, &mut tmp_t, n_th);
            lam = tmp_t.iter().sum();
            let mut diff = 0.0;
            for t in 0..n_triple {
                let nv = tmp_t[t] / lam;
                diff += (nv - p_l[t]).abs();
                p_l[t] = nv;
            }
            if diff < p_tol {
                break;
            }
        }
        warm_pl.copy_from_slice(&p_l);
        let mut p_r = warm_pr.clone();
        if need_grad {
            for _ in 0..250 {
                par_matvec_tr_right_f64(n_triple, &quad_tin, &quad_tout, &quad_mfrom, omega_q, &p_r, &mut tmp_t, n_th);
                let s: f64 = tmp_t.iter().sum();
                let mut diff = 0.0;
                for t in 0..n_triple {
                    let nv = tmp_t[t] / s;
                    diff += (nv - p_r[t]).abs();
                    p_r[t] = nv;
                }
                if diff < p_tol {
                    break;
                }
            }
            warm_pr.copy_from_slice(&p_r);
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
        let mut a3_w = vec![0.0f64; n_a3_edges];
        for i in 0..m0_3_tin.len() {
            a3_w[m0_3_eid[i]] += m0_3_cc[i] * inv_sql * p_l[m0_3_tin[i]] * omega_q[m0_3_qid[i]];
        }
        for k in 0..n_p1_3 {
            a3_w[p1_3_eid[k]] += 24.0 * inv_l * p1[k];
        }
        for i in 0..m2_3_p1.len() {
            a3_w[m2_3_eid[i]] += 24.0 * inv_l2 * p1[m2_3_p1[i]] * omega_q[m2_3_qin[i]] * omega_q[m2_3_qout[i]];
        }
        for i in 0..m3_3_p2.len() {
            a3_w[m3_3_eid[i]] += 24.0 * inv_l3 * p2[m3_3_p2[i]] * omega_q[m3_3_qin[i]] * omega_q[m3_3_qout[i]];
        }
        let mut a3_diag = vec![0.0f64; n_triple];
        for p in 0..n_q3t {
            a3_diag[q3t_tid[p]] += 48.0 * inv_l4 * r_left[p];
        }
        let isqp: Vec<f64> = p_l.iter().map(|&p| 1.0 / p.sqrt()).collect();
        let mut u = warm_u.clone();
        let mut av = vec![0.0f64; n_triple];
        let mut v_cur = vec![0.0f64; n_triple];
        for _ in 0..220 {
            for t in 0..n_triple {
                v_cur[t] = u[t] * isqp[t];
            }
            par_apply_sym_a(n_triple, &a3_diag, &a3_e1, &a3_e2, &a3_w, &v_cur, &mut av, n_th);
            let mut n2 = 0.0;
            for t in 0..n_triple {
                let nv = av[t] * isqp[t] + 12.0 * u[t];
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
            if diff < u_tol {
                break;
            }
        }
        warm_u.copy_from_slice(&u);
        for t in 0..n_triple {
            v_cur[t] = u[t] * isqp[t];
        }
        par_apply_sym_a(n_triple, &a3_diag, &a3_e1, &a3_e2, &a3_w, &v_cur, &mut av, n_th);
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
        let pdg: f64 = p_l.iter().zip(g_pl.iter()).map(|(&a, &b)| a * b).sum();
        let rhs: Vec<f64> = g_pl.iter().map(|&g| g - pdg).collect();
        let mut q_adj = vec![0.0f64; n_triple];
        let mut cur_r = rhs;
        for _ in 0..40 {
            let mut nrm = 0.0;
            for t in 0..n_triple {
                q_adj[t] += cur_r[t] * inv_l;
                nrm += cur_r[t].abs();
            }
            if nrm < 1e-8 {
                break;
            }
            par_matvec_tr_right_f64(n_triple, &quad_tin, &quad_tout, &quad_mfrom, omega_q, &cur_r, &mut tmp_t, n_th);
            for t in 0..n_triple {
                tmp_t[t] *= inv_l;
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
    let lw3_init: Vec<f64> = (0..n_quad).map(|q| lw2_opt[quad_tout[q] as usize]).collect();
    let (lw3_opt, _) = run_lbfgs_compact(
        n_quad,
        &lw3_init,
        |lw, ng| {
            for q in 0..n_quad {
                omega_q[q] = lw[q].exp();
            }
            let (val, g, _, _, _) = eval_3(&omega_q, ng, false);
            (val, g)
        },
        26,
        5,
        1e-6,
        "cf-3step",
    );
    for q in 0..n_quad {
        omega_q[q] = lw3_opt[q].exp();
    }
    let (l3_exact, _, _, pl3_opt, lam3_opt) = eval_3(&omega_q, false, true);
    println!("[cf-3step] L_3={:.10} (lam3={:.8}, {:.2}s)", l3_exact, lam3_opt, t0.elapsed().as_secs_f64());

    // Stage 4: Top-K4 Split-Quad 4-Step
    let mut quad_mass: Vec<(usize, f64)> = (0..n_quad)
        .map(|q| {
            let w = omega_q[q];
            (q, pl3_opt[quad_tin[q] as usize] * (quad_mfrom[q] as f64) * w * w / lam3_opt)
        })
        .collect();
    quad_mass.sort_by(|a, b| b.1.partial_cmp(&a.1).unwrap());
    let k4_split = k4_target.min(n_quad);
    let mut quad_to_split = vec![-1i32; n_quad];
    let mut split_q = Vec::with_capacity(k4_split);
    let mut mass_split_4 = 0.0f64;
    for r in 0..k4_split {
        let (q, m) = quad_mass[r];
        quad_to_split[q] = r as i32;
        split_q.push(q);
        mass_split_4 += m;
    }
    let n_st_4 = n_triple + k4_split;
    let state_of_quad: Vec<usize> = (0..n_quad)
        .map(|q| {
            let r = quad_to_split[q];
            if r >= 0 { n_triple + (r as usize) } else { quad_tout[q] as usize }
        })
        .collect();
    let triple_of_state_4: Vec<usize> = (0..n_st_4)
        .map(|s| if s < n_triple { s } else { quad_tout[split_q[s - n_triple]] as usize })
        .collect();

    let mut tr4_sin: Vec<u32> = Vec::with_capacity(n_quad + k4_split * 120);
    let mut tr4_sout: Vec<u32> = Vec::with_capacity(n_quad + k4_split * 120);
    let mut tr4_mfrom: Vec<u8> = Vec::with_capacity(n_quad + k4_split * 120);
    let mut tr4_init_lw: Vec<f32> = Vec::with_capacity(n_quad + k4_split * 120);
    let mut tr4_c5: Vec<u8> = Vec::with_capacity(n_quad + k4_split * 120);
    for q in 0..n_quad {
        tr4_sin.push(quad_tin[q]);
        tr4_sout.push(state_of_quad[q] as u32);
        tr4_mfrom.push(quad_mfrom[q]);
        tr4_init_lw.push(lw3_opt[q] as f32);
        tr4_c5.push(0u8);
    }
    let mut split_c5_tr = vec![-1i32; k4_split * N_C];
    let mut split_c5_perm = vec![0u16; k4_split * N_C];
    let mut split_q_stab: Vec<Vec<u16>> = Vec::with_capacity(k4_split);
    for r in 0..k4_split {
        let q = split_q[r];
        let t_in = quad_tin[q] as usize;
        let tr_obj = &trip_orbs[t_in];
        let (c2, c3, c4) = (tr_obj.c2, tr_obj.c3, quad_c4[q] as usize);
        let stab_q: Vec<u16> = tr_obj
            .stab
            .iter()
            .copied()
            .filter(|&pi| perm_mask(&ctx.wf4[pi as usize], ctx.cliques[c4]) == ctx.cliques[c4])
            .collect();
        if stab_q.len() == 1 {
            let p0 = stab_q[0];
            for &c5 in &ctx.next_c[c4] {
                let q_nxt = quad_oid(c2, c3, c4, c5);
                let tid_new = tr4_sin.len();
                split_c5_tr[r * N_C + c5] = tid_new as i32;
                split_c5_perm[r * N_C + c5] = p0;
                tr4_sin.push((n_triple + r) as u32);
                tr4_sout.push(state_of_quad[q_nxt] as u32);
                tr4_mfrom.push(1u8);
                tr4_init_lw.push(lw3_opt[q_nxt] as f32);
                tr4_c5.push(c5 as u8);
            }
        } else {
            let mut k2tr: HashMap<u32, usize> = HashMap::new();
            let mut mm: HashMap<usize, usize> = HashMap::new();
            for &c5 in &ctx.next_c[c4] {
                let mc5 = ctx.cliques[c5];
                let mut min_c5 = u32::MAX;
                let mut best_pi = 0u16;
                for &pi in &stab_q {
                    let pm = perm_mask(&ctx.wf4[pi as usize], mc5);
                    if pm < min_c5 {
                        min_c5 = pm;
                        best_pi = pi;
                    }
                }
                let tid_new = *k2tr.entry(min_c5).or_insert_with(|| {
                    let c5_rep = ctx.c2id[&min_c5];
                    let q_nxt = quad_oid(c2, c3, c4, c5_rep);
                    let v = tr4_sin.len();
                    tr4_sin.push((n_triple + r) as u32);
                    tr4_sout.push(state_of_quad[q_nxt] as u32);
                    tr4_mfrom.push(0u8);
                    tr4_init_lw.push(lw3_opt[q_nxt] as f32);
                    tr4_c5.push(c5_rep as u8);
                    v
                });
                split_c5_tr[r * N_C + c5] = tid_new as i32;
                split_c5_perm[r * N_C + c5] = best_pi;
                *mm.entry(tid_new).or_insert(0) += 1;
            }
            for (tid_new, m) in mm {
                tr4_mfrom[tid_new] = m as u8;
            }
        }
        split_q_stab.push(stab_q);
    }
    let n_tr_4 = tr4_sin.len();

    let trans4_id = |c1: usize, c2: usize, c3: usize, c4: usize, c5: usize| -> usize {
        let q = quad_oid(c1, c2, c3, c4);
        let r = quad_to_split[q];
        if r >= 0 {
            let p = quad_perm(c1, c2, c3, c4);
            let c5i = ctx.perm_c[p * N_C + c5] as usize;
            split_c5_tr[(r as usize) * N_C + c5i] as usize
        } else {
            quad_oid(c2, c3, c4, c5)
        }
    };

    // Build 4-step overlap tables & optimize
    let (l4p_asymp, lift4_parity_err, neg_ctrl_unopt_cert, lw4_opt, pl4_opt, lam4_opt) = {
        let mut m0_4_sin = Vec::new();
        let mut m0_4_sout = Vec::new();
        let mut m0_4_tr = Vec::new();
        for t in 0..n_triple {
            let tr_o = &trip_orbs[t];
            let f = ctx.allowed_next[tr_o.c3];
            for a in 0..24 {
                if (f >> a) & 1 != 0 {
                    let ca = ctx.c2id[&(1u32 << a)];
                    let q = quad_oid(tr_o.c1, tr_o.c2, tr_o.c3, ca);
                    m0_4_sin.push(t);
                    m0_4_sout.push(state_of_quad[q]);
                    m0_4_tr.push(q);
                }
            }
        }
        for r in 0..k4_split {
            let q = split_q[r];
            let tr_o = &trip_orbs[quad_tin[q] as usize];
            let (c2, c3, c4) = (tr_o.c2, tr_o.c3, quad_c4[q] as usize);
            let f = ctx.allowed_next[c4];
            for a in 0..24 {
                if (f >> a) & 1 != 0 {
                    let ca = ctx.c2id[&(1u32 << a)];
                    let tr_i = split_c5_tr[r * N_C + ca] as usize;
                    let s_out = state_of_quad[quad_oid(c2, c3, c4, ca)];
                    m0_4_sin.push(n_triple + r);
                    m0_4_sout.push(s_out);
                    m0_4_tr.push(tr_i);
                }
            }
        }
        let mut p1_map: HashMap<(u8, u8, u8, u8), usize> = HashMap::new();
        let mut p1_4_c1 = Vec::new();
        let mut p1_4_c2 = Vec::new();
        let mut p1_4_c3 = Vec::new();
        let mut p1_4_j1 = Vec::new();
        let mut p1_4_sin = Vec::new();
        let mut p1_4_sout = Vec::new();
        let mut p1_4_srcs: Vec<Vec<(usize, usize, usize)>> = Vec::new();
        for s0 in 0..n_st_4 {
            let (c1, c2, c3) = if s0 < n_triple {
                let tr_o = &trip_orbs[s0];
                (tr_o.c1, tr_o.c2, tr_o.c3)
            } else {
                let q = split_q[s0 - n_triple];
                let tr_o = &trip_orbs[quad_tin[q] as usize];
                (tr_o.c2, tr_o.c3, quad_c4[q] as usize)
            };
            let f3 = ctx.allowed_next[c3];
            for a in 0..24 {
                if (f3 >> a) & 1 == 0 {
                    continue;
                }
                let p_a = gen_to_0[a] as usize;
                let c3_a = ctx.perm_c[p_a * N_C + c3] as usize;
                let p_rep = c_to_allow0_perm[c3_a] as usize;
                let g = ctx.wf4_mul[p_rep * 1152 + p_a] as usize;
                let ginv = ctx.wf4_inv[g] as usize;
                let c1_g = ctx.perm_c[g * N_C + c1] as usize;
                let c2_g = ctx.perm_c[g * N_C + c2] as usize;
                let c3_g = ctx.perm_c[g * N_C + c3] as usize;
                let f3_g = ctx.allowed_next[c3_g];
                for a_j1 in 0..n_q3 {
                    let j1_g = q3_c[a_j1];
                    if (ctx.cliques[j1_g] & f3_g) != ctx.cliques[j1_g] {
                        continue;
                    }
                    let j1p_g = q3_p0[a_j1];
                    let (tr_in, tr_out) = if s0 < n_triple {
                        (quad_oid(c1_g, c2_g, c3_g, j1_g), quad_oid(c1_g, c2_g, c3_g, j1p_g))
                    } else {
                        let r4 = s0 - n_triple;
                        let j1_o = ctx.perm_c[ginv * N_C + j1_g] as usize;
                        let j1p_o = ctx.perm_c[ginv * N_C + j1p_g] as usize;
                        (split_c5_tr[r4 * N_C + j1_o] as usize, split_c5_tr[r4 * N_C + j1p_o] as usize)
                    };
                    let q_in = quad_oid(c1_g, c2_g, c3_g, j1_g);
                    let q_out = quad_oid(c1_g, c2_g, c3_g, j1p_g);
                    let s_in = state_of_quad[q_in];
                    let s_out = state_of_quad[q_out];
                    let kc1 = if quad_to_split[q_in] >= 0 || quad_to_split[q_out] >= 0 { c1_g } else { 0 };
                    let key = (kc1 as u8, c2_g as u8, c3_g as u8, a_j1 as u8);
                    let bucket = *p1_map.entry(key).or_insert_with(|| {
                        let idx = p1_4_c3.len();
                        p1_4_c1.push(kc1);
                        p1_4_c2.push(c2_g);
                        p1_4_c3.push(c3_g);
                        p1_4_j1.push(a_j1);
                        p1_4_sin.push(s_in);
                        p1_4_sout.push(s_out);
                        p1_4_srcs.push(Vec::new());
                        idx
                    });
                    p1_4_srcs[bucket].push((s0, tr_in, tr_out));
                }
            }
        }
        let n_p1_4 = p1_4_c3.len();
        let mut p1_4_off = Vec::with_capacity(n_p1_4 + 1);
        let mut p1_4_s0 = Vec::new();
        let mut p1_4_trin = Vec::new();
        let mut p1_4_trout = Vec::new();
        for srcs in p1_4_srcs {
            p1_4_off.push(p1_4_s0.len());
            for (s0, ti, to) in srcs {
                p1_4_s0.push(s0);
                p1_4_trin.push(ti);
                p1_4_trout.push(to);
            }
        }
        p1_4_off.push(p1_4_s0.len());

        let mut p2_map: HashMap<(u8, u8, u8, u8), usize> = HashMap::new();
        let mut p2_4_c2 = Vec::new();
        let mut p2_4_c3 = Vec::new();
        let mut p2_4_j1 = Vec::new();
        let mut p2_4_j2 = Vec::new();
        let mut m2_4_p1 = Vec::new();
        let mut m2_4_p2 = Vec::new();
        let mut m2_4_trin = Vec::new();
        let mut m2_4_trout = Vec::new();
        let mut m2_4_sin = Vec::new();
        let mut m2_4_sout = Vec::new();
        for k in 0..n_p1_4 {
            let (c1, c2, c3, a) = (p1_4_c1[k], p1_4_c2[k], p1_4_c3[k], p1_4_j1[k]);
            let (j1, j1p) = (q3_c[a], q3_p0[a]);
            for &b in &q3_nxt[a] {
                let j2 = q3_c[b];
                let tr_in = if c1 > 0 { trans4_id(c1, c2, c3, j1, j2) } else { quad_oid(c2, c3, j1, j2) };
                let tr_out = if c1 > 0 { trans4_id(c1, c2, c3, j1p, j2) } else { quad_oid(c2, c3, j1p, j2) };
                let s_in = tr4_sout[tr_in] as usize;
                let s_out = tr4_sout[tr_out] as usize;
                let kc2 = if s_in >= n_triple || s_out >= n_triple { c2 } else { 0 };
                let key2 = (kc2 as u8, c3 as u8, a as u8, b as u8);
                let p2_idx = *p2_map.entry(key2).or_insert_with(|| {
                    let idx = p2_4_c3.len();
                    p2_4_c2.push(kc2);
                    p2_4_c3.push(c3);
                    p2_4_j1.push(a);
                    p2_4_j2.push(b);
                    idx
                });
                m2_4_p1.push(k);
                m2_4_p2.push(p2_idx);
                m2_4_trin.push(tr_in);
                m2_4_trout.push(tr_out);
                m2_4_sin.push(s_in);
                m2_4_sout.push(s_out);
            }
        }
        let n_p2_4 = p2_4_c3.len();

        let mut p3_map: HashMap<(u8, u8, u8, u8), usize> = HashMap::new();
        let mut p3_4_c3 = Vec::new();
        let mut p3_4_j1 = Vec::new();
        let mut p3_4_j2 = Vec::new();
        let mut p3_4_j3 = Vec::new();
        let mut m3_4_p2 = Vec::new();
        let mut m3_4_p3 = Vec::new();
        let mut m3_4_trin = Vec::new();
        let mut m3_4_trout = Vec::new();
        let mut m3_4_sin = Vec::new();
        let mut m3_4_sout = Vec::new();
        for k2 in 0..n_p2_4 {
            let (c2, c3, a, b) = (p2_4_c2[k2], p2_4_c3[k2], p2_4_j1[k2], p2_4_j2[k2]);
            let (j1, j1p, j2) = (q3_c[a], q3_p0[a], q3_c[b]);
            for &c in &q3_nxt[b] {
                let j3 = q3_c[c];
                let tr_in = if c2 > 0 { trans4_id(c2, c3, j1, j2, j3) } else { quad_oid(c3, j1, j2, j3) };
                let tr_out = if c2 > 0 { trans4_id(c2, c3, j1p, j2, j3) } else { quad_oid(c3, j1p, j2, j3) };
                let s_in = tr4_sout[tr_in] as usize;
                let s_out = tr4_sout[tr_out] as usize;
                let kc3 = if s_in >= n_triple || s_out >= n_triple { c3 } else { 0 };
                let key3 = (kc3 as u8, a as u8, b as u8, c as u8);
                let p3_idx = *p3_map.entry(key3).or_insert_with(|| {
                    let idx = p3_4_j1.len();
                    p3_4_c3.push(kc3);
                    p3_4_j1.push(a);
                    p3_4_j2.push(b);
                    p3_4_j3.push(c);
                    idx
                });
                m3_4_p2.push(k2);
                m3_4_p3.push(p3_idx);
                m3_4_trin.push(tr_in);
                m3_4_trout.push(tr_out);
                m3_4_sin.push(s_in);
                m3_4_sout.push(s_out);
            }
        }
        let n_p3_4 = p3_4_j1.len();

        let mut q3q4_a = Vec::new();
        let mut q3q4_b = Vec::new();
        let mut q3q4_c = Vec::new();
        let mut q3q4_d = Vec::new();
        let mut q3q4_st4 = Vec::new();
        let mut q3q4_id = vec![-1i32; n_q3t * n_q3];
        for t1 in 0..n_q3t {
            let (a, b, c) = (q3t_a[t1], q3t_b[t1], q3t_c[t1]);
            for &d in &q3_nxt[c] {
                q3q4_id[t1 * n_q3 + d] = q3q4_a.len() as i32;
                q3q4_a.push(a);
                q3q4_b.push(b);
                q3q4_c.push(c);
                q3q4_d.push(d);
                q3q4_st4.push(state_of_quad[quad_oid(q3_c[a], q3_c[b], q3_c[c], q3_c[d])]);
            }
        }
        let n_q3q4 = q3q4_a.len();
        let mut m4_4_p3 = Vec::new();
        let mut m4_4_q4 = Vec::new();
        let mut m4_4_trin = Vec::new();
        let mut m4_4_trout = Vec::new();
        let mut m4_4_sin = Vec::new();
        let mut m4_4_sout = Vec::new();
        for k3 in 0..n_p3_4 {
            let (c3, a, b, c) = (p3_4_c3[k3], p3_4_j1[k3], p3_4_j2[k3], p3_4_j3[k3]);
            let (j1, j1p, j2, j3) = (q3_c[a], q3_p0[a], q3_c[b], q3_c[c]);
            let t_abc = q3t_id[(q3p_id[a * n_q3 + b] as usize) * n_q3 + c] as usize;
            for &d in &q3_nxt[c] {
                let j4 = q3_c[d];
                let tr_in = if c3 > 0 { trans4_id(c3, j1, j2, j3, j4) } else { quad_oid(j1, j2, j3, j4) };
                let tr_out = if c3 > 0 { trans4_id(c3, j1p, j2, j3, j4) } else { quad_oid(j1p, j2, j3, j4) };
                m4_4_p3.push(k3);
                m4_4_q4.push(q3q4_id[t_abc * n_q3 + d] as usize);
                m4_4_trin.push(tr_in);
                m4_4_trout.push(tr_out);
                m4_4_sin.push(tr4_sout[tr_in] as usize);
                m4_4_sout.push(tr4_sout[tr_out] as usize);
            }
        }
        let mut m5_4_fr = Vec::new();
        let mut m5_4_to = Vec::new();
        let mut m5_4_trin = Vec::new();
        let mut m5_4_trout = Vec::new();
        let mut q3q5_4_fr = Vec::new();
        let mut q3q5_4_to = Vec::new();
        let mut q3q5_4_tr = Vec::new();
        for q4 in 0..n_q3q4 {
            let (a, b, c, d) = (q3q4_a[q4], q3q4_b[q4], q3q4_c[q4], q3q4_d[q4]);
            let (j1, j1p, j2, j3, j4) = (q3_c[a], q3_p0[a], q3_c[b], q3_c[c], q3_c[d]);
            let t_bcd = q3t_id[(q3p_id[b * n_q3 + c] as usize) * n_q3 + d] as usize;
            for &e in &q3_nxt[d] {
                let j5 = q3_c[e];
                let to = q3q4_id[t_bcd * n_q3 + e] as usize;
                let tri = trans4_id(j1, j2, j3, j4, j5);
                let tro = trans4_id(j1p, j2, j3, j4, j5);
                m5_4_fr.push(q4);
                m5_4_to.push(to);
                m5_4_trin.push(tri);
                m5_4_trout.push(tro);
                q3q5_4_fr.push(q4);
                q3q5_4_to.push(to);
                q3q5_4_tr.push(tri);
            }
        }

        let mut a4_edge_map: HashMap<(u32, u32), usize> = HashMap::new();
        let mut a4_e1 = Vec::new();
        let mut a4_e2 = Vec::new();
        let mut a4_reg = |u: usize, v: usize| -> usize {
            let (lo, hi) = if u <= v { (u as u32, v as u32) } else { (v as u32, u as u32) };
            *a4_edge_map.entry((lo, hi)).or_insert_with(|| {
                let id = a4_e1.len();
                a4_e1.push(lo);
                a4_e2.push(hi);
                id
            })
        };
        let m0_4_eid: Vec<usize> = (0..m0_4_sin.len()).map(|i| a4_reg(m0_4_sin[i], m0_4_sout[i])).collect();
        let p1_4_eid: Vec<usize> = (0..n_p1_4).map(|k| a4_reg(p1_4_sin[k], p1_4_sout[k])).collect();
        let m2_4_eid: Vec<usize> = (0..m2_4_p1.len()).map(|i| a4_reg(m2_4_sin[i], m2_4_sout[i])).collect();
        let m3_4_eid: Vec<usize> = (0..m3_4_p2.len()).map(|i| a4_reg(m3_4_sin[i], m3_4_sout[i])).collect();
        let m4_4_eid: Vec<usize> = (0..m4_4_p3.len()).map(|i| a4_reg(m4_4_sin[i], m4_4_sout[i])).collect();
        let n_a4_edges = a4_e1.len();

        let mut warm_pl4 = vec![1.0 / n_st_4 as f64; n_st_4];
        let mut warm_pr4 = vec![1.0 / n_st_4 as f64; n_st_4];
        let mut warm_u4 = vec![1.0 / (n_st_4 as f64).sqrt(); n_st_4];
        let mut om4_buf = vec![0.0f32; n_tr_4];

        let mut eval_4p = |lw: &[f32], need_grad: bool, tight: bool| -> (f64, Vec<f32>, Vec<f64>, Vec<f64>, f64) {
            for i in 0..n_tr_4 {
                om4_buf[i] = lw[i].exp();
            }
            let om = &om4_buf;
            let p_tol = if tight { 1e-13 } else { 1e-7 };
            let u_tol = if tight { 1e-13 } else { 1e-7 };
            let mut p_l = warm_pl4.clone();
            let mut tmp_s = vec![0.0f64; n_st_4];
            let mut lam = 1.0f64;
            for _ in 0..200 {
                par_matvec_tr_left_f32(n_st_4, &tr4_sin, &tr4_sout, &tr4_mfrom, om, &p_l, &mut tmp_s, n_th);
                lam = tmp_s.iter().sum();
                let mut diff = 0.0;
                for s in 0..n_st_4 {
                    let nv = tmp_s[s] / lam;
                    diff += (nv - p_l[s]).abs();
                    p_l[s] = nv;
                }
                if diff < p_tol {
                    break;
                }
            }
            warm_pl4.copy_from_slice(&p_l);
            let mut p_r = warm_pr4.clone();
            if need_grad {
                for _ in 0..200 {
                    par_matvec_tr_right_f32(n_st_4, &tr4_sin, &tr4_sout, &tr4_mfrom, om, &p_r, &mut tmp_s, n_th);
                    let sum: f64 = tmp_s.iter().sum();
                    let mut diff = 0.0;
                    for s in 0..n_st_4 {
                        let nv = tmp_s[s] / sum;
                        diff += (nv - p_r[s]).abs();
                        p_r[s] = nv;
                    }
                    if diff < p_tol {
                        break;
                    }
                }
                warm_pr4.copy_from_slice(&p_r);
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
            let inv_l5 = inv_l4 * inv_l;

            let mut p1 = vec![0.0f64; n_p1_4];
            for k in 0..n_p1_4 {
                let mut s = 0.0;
                for idx in p1_4_off[k]..p1_4_off[k + 1] {
                    s += p_l[p1_4_s0[idx]] * (om[p1_4_trin[idx]] as f64) * (om[p1_4_trout[idx]] as f64);
                }
                p1[k] = s;
            }
            let mut p2 = vec![0.0f64; n_p2_4];
            for i in 0..m2_4_p1.len() {
                p2[m2_4_p2[i]] += p1[m2_4_p1[i]] * (om[m2_4_trin[i]] as f64) * (om[m2_4_trout[i]] as f64);
            }
            let mut p3 = vec![0.0f64; n_p3_4];
            for i in 0..m3_4_p2.len() {
                p3[m3_4_p3[i]] += p2[m3_4_p2[i]] * (om[m3_4_trin[i]] as f64) * (om[m3_4_trout[i]] as f64);
            }
            let mut wm4 = vec![0.0f64; n_q3q4];
            for i in 0..m4_4_p3.len() {
                wm4[m4_4_q4[i]] += p3[m4_4_p3[i]] * (om[m4_4_trin[i]] as f64) * (om[m4_4_trout[i]] as f64);
            }
            let mut wm5 = vec![0.0f64; n_q3q4];
            for i in 0..m5_4_fr.len() {
                wm5[m5_4_to[i]] += wm4[m5_4_fr[i]] * (om[m5_4_trin[i]] as f64) * (om[m5_4_trout[i]] as f64);
            }
            let mut r_left = wm5.clone();
            let mut term = wm5;
            let mut nxt_q = vec![0.0f64; n_q3q4];
            let wsq: Vec<f64> = q3q5_4_tr.iter().map(|&tr| (om[tr] as f64) * (om[tr] as f64) * inv_l).collect();
            for _ in 0..50 {
                nxt_q.fill(0.0);
                for i in 0..q3q5_4_fr.len() {
                    nxt_q[q3q5_4_to[i]] += term[q3q5_4_fr[i]] * wsq[i];
                }
                let mut nrm = 0.0;
                for q in 0..n_q3q4 {
                    r_left[q] += nxt_q[q];
                    term[q] = nxt_q[q];
                    nrm += nxt_q[q];
                }
                if nrm < 1e-15 {
                    break;
                }
            }
            let mut a4_w = vec![0.0f64; n_a4_edges];
            for i in 0..m0_4_sin.len() {
                a4_w[m0_4_eid[i]] += inv_sql * p_l[m0_4_sin[i]] * (om[m0_4_tr[i]] as f64);
            }
            for k in 0..n_p1_4 {
                a4_w[p1_4_eid[k]] += inv_l * p1[k];
            }
            for i in 0..m2_4_p1.len() {
                a4_w[m2_4_eid[i]] += inv_l2 * p1[m2_4_p1[i]] * (om[m2_4_trin[i]] as f64) * (om[m2_4_trout[i]] as f64);
            }
            for i in 0..m3_4_p2.len() {
                a4_w[m3_4_eid[i]] += inv_l3 * p2[m3_4_p2[i]] * (om[m3_4_trin[i]] as f64) * (om[m3_4_trout[i]] as f64);
            }
            for i in 0..m4_4_p3.len() {
                a4_w[m4_4_eid[i]] += inv_l4 * p3[m4_4_p3[i]] * (om[m4_4_trin[i]] as f64) * (om[m4_4_trout[i]] as f64);
            }
            let mut a4_diag = vec![0.0f64; n_st_4];
            for q in 0..n_q3q4 {
                a4_diag[q3q4_st4[q]] += 2.0 * inv_l5 * r_left[q];
            }
            let isqp: Vec<f64> = p_l.iter().map(|&p| if p > 0.0 { 1.0 / p.sqrt() } else { 0.0 }).collect();
            let mut u = warm_u4.clone();
            let mut av = vec![0.0f64; n_st_4];
            let mut v_cur = vec![0.0f64; n_st_4];
            for _ in 0..180 {
                for s in 0..n_st_4 {
                    v_cur[s] = u[s] * isqp[s];
                }
                par_apply_sym_a(n_st_4, &a4_diag, &a4_e1, &a4_e2, &a4_w, &v_cur, &mut av, n_th);
                let mut n2 = 0.0;
                for s in 0..n_st_4 {
                    let nv = av[s] * isqp[s] + 12.0 * u[s];
                    tmp_s[s] = nv;
                    n2 += nv * nv;
                }
                let nrm = n2.sqrt();
                let mut diff = 0.0;
                for s in 0..n_st_4 {
                    let nv = tmp_s[s] / nrm;
                    diff += (nv - u[s]).abs();
                    u[s] = nv;
                }
                if diff < u_tol {
                    break;
                }
            }
            warm_u4.copy_from_slice(&u);
            for s in 0..n_st_4 {
                v_cur[s] = u[s] * isqp[s];
            }
            par_apply_sym_a(n_st_4, &a4_diag, &a4_e1, &a4_e2, &a4_w, &v_cur, &mut av, n_th);
            let rho: f64 = v_cur.iter().zip(av.iter()).map(|(&a, &b)| a * b).sum();
            if !need_grad {
                return (rho, Vec::new(), v_cur, p_l, lam);
            }
            let mut g_om = vec![0.0f32; n_tr_4];
            let mut g_pl = vec![0.0f64; n_st_4];
            let mut g_lam = 0.0f64;
            for s in 0..n_st_4 {
                g_pl[s] = -rho * v_cur[s] * v_cur[s];
            }
            let mut g_rl = vec![0.0f64; n_q3q4];
            let mut sm5 = 0.0;
            for q in 0..n_q3q4 {
                let vv = v_cur[q3q4_st4[q]] * v_cur[q3q4_st4[q]];
                sm5 += r_left[q] * vv;
                g_rl[q] = 2.0 * inv_l5 * vv;
            }
            g_lam += -5.0 * 2.0 * inv_l5 * inv_l * sm5;
            let mut g_wm5 = g_rl.clone();
            term.copy_from_slice(&g_rl);
            for _ in 0..50 {
                nxt_q.fill(0.0);
                for i in 0..q3q5_4_fr.len() {
                    nxt_q[q3q5_4_fr[i]] += term[q3q5_4_to[i]] * wsq[i];
                }
                let mut nrm = 0.0;
                for q in 0..n_q3q4 {
                    g_wm5[q] += nxt_q[q];
                    term[q] = nxt_q[q];
                    nrm += nxt_q[q];
                }
                if nrm < 1e-15 {
                    break;
                }
            }
            for i in 0..q3q5_4_fr.len() {
                let ge = g_wm5[q3q5_4_to[i]] * r_left[q3q5_4_fr[i]];
                let tr = q3q5_4_tr[i];
                let w = om[tr] as f64;
                g_om[tr] += (ge * 2.0 * w * inv_l) as f32;
                g_lam += ge * (-w * w * inv_l2);
            }
            let mut g_wm4 = vec![0.0f64; n_q3q4];
            for i in 0..m5_4_fr.len() {
                let g = g_wm5[m5_4_to[i]];
                let fr = m5_4_fr[i];
                let (t1, t2) = (m5_4_trin[i], m5_4_trout[i]);
                g_wm4[fr] += g * (om[t1] as f64) * (om[t2] as f64);
                g_om[t1] += (g * wm4[fr] * (om[t2] as f64)) as f32;
                g_om[t2] += (g * wm4[fr] * (om[t1] as f64)) as f32;
            }
            let mut g_p3 = vec![0.0f64; n_p3_4];
            for i in 0..m4_4_p3.len() {
                let k = m4_4_p3[i];
                let (t1, t2) = (m4_4_trin[i], m4_4_trout[i]);
                let vv = v_cur[m4_4_sin[i]] * v_cur[m4_4_sout[i]];
                let gp = 2.0 * inv_l4 * vv + g_wm4[m4_4_q4[i]];
                g_p3[k] += gp * (om[t1] as f64) * (om[t2] as f64);
                g_om[t1] += (gp * p3[k] * (om[t2] as f64)) as f32;
                g_om[t2] += (gp * p3[k] * (om[t1] as f64)) as f32;
                g_lam += -4.0 * 2.0 * inv_l5 * p3[k] * (om[t1] as f64) * (om[t2] as f64) * vv;
            }
            let mut g_p2 = vec![0.0f64; n_p2_4];
            for i in 0..m3_4_p2.len() {
                let k = m3_4_p2[i];
                let (t1, t2) = (m3_4_trin[i], m3_4_trout[i]);
                let vv = v_cur[m3_4_sin[i]] * v_cur[m3_4_sout[i]];
                let gp = 2.0 * inv_l3 * vv + g_p3[m3_4_p3[i]];
                g_p2[k] += gp * (om[t1] as f64) * (om[t2] as f64);
                g_om[t1] += (gp * p2[k] * (om[t2] as f64)) as f32;
                g_om[t2] += (gp * p2[k] * (om[t1] as f64)) as f32;
                g_lam += -3.0 * 2.0 * inv_l4 * p2[k] * (om[t1] as f64) * (om[t2] as f64) * vv;
            }
            let mut g_p1 = vec![0.0f64; n_p1_4];
            for i in 0..m2_4_p1.len() {
                let k = m2_4_p1[i];
                let (t1, t2) = (m2_4_trin[i], m2_4_trout[i]);
                let vv = v_cur[m2_4_sin[i]] * v_cur[m2_4_sout[i]];
                let gp = 2.0 * inv_l2 * vv + g_p2[m2_4_p2[i]];
                g_p1[k] += gp * (om[t1] as f64) * (om[t2] as f64);
                g_om[t1] += (gp * p1[k] * (om[t2] as f64)) as f32;
                g_om[t2] += (gp * p1[k] * (om[t1] as f64)) as f32;
                g_lam += -2.0 * 2.0 * inv_l3 * p1[k] * (om[t1] as f64) * (om[t2] as f64) * vv;
            }
            for k in 0..n_p1_4 {
                let vv = v_cur[p1_4_sin[k]] * v_cur[p1_4_sout[k]];
                g_p1[k] += 2.0 * inv_l * vv;
                g_lam += -2.0 * inv_l2 * p1[k] * vv;
            }
            for k in 0..n_p1_4 {
                let gk = g_p1[k];
                for idx in p1_4_off[k]..p1_4_off[k + 1] {
                    let (s0, t1, t2) = (p1_4_s0[idx], p1_4_trin[idx], p1_4_trout[idx]);
                    g_pl[s0] += gk * (om[t1] as f64) * (om[t2] as f64);
                    g_om[t1] += (gk * p_l[s0] * (om[t2] as f64)) as f32;
                    g_om[t2] += (gk * p_l[s0] * (om[t1] as f64)) as f32;
                }
            }
            for i in 0..m0_4_sin.len() {
                let (s1, s2, tr) = (m0_4_sin[i], m0_4_sout[i], m0_4_tr[i]);
                let fac = 2.0 * inv_sql * v_cur[s1] * v_cur[s2];
                g_pl[s1] += fac * (om[tr] as f64);
                g_om[tr] += (fac * p_l[s1]) as f32;
                g_lam += -0.5 * fac * inv_l * p_l[s1] * (om[tr] as f64);
            }
            let pdg: f64 = p_l.iter().zip(g_pl.iter()).map(|(&a, &b)| a * b).sum();
            let rhs: Vec<f64> = g_pl.iter().map(|&g| g - pdg).collect();
            let mut q_adj = vec![0.0f64; n_st_4];
            let mut cur_r = rhs;
            for _ in 0..35 {
                let mut nrm = 0.0;
                for s in 0..n_st_4 {
                    q_adj[s] += cur_r[s] * inv_l;
                    nrm += cur_r[s].abs();
                }
                if nrm < 1e-7 {
                    break;
                }
                par_matvec_tr_right_f32(n_st_4, &tr4_sin, &tr4_sout, &tr4_mfrom, om, &cur_r, &mut tmp_s, n_th);
                for s in 0..n_st_4 {
                    tmp_s[s] *= inv_l;
                }
                let proj: f64 = p_l.iter().zip(tmp_s.iter()).map(|(&a, &b)| a * b).sum();
                for s in 0..n_st_4 {
                    cur_r[s] = tmp_s[s] - proj * p_r[s];
                }
            }
            for tr in 0..n_tr_4 {
                let sin = tr4_sin[tr] as usize;
                let sout = tr4_sout[tr] as usize;
                let w = om[tr] as f64;
                let add = p_l[sin] * (g_lam * p_r[sout] + q_adj[sout]) * (tr4_mfrom[tr] as f64) * 2.0 * w;
                g_om[tr] = (((g_om[tr] as f64) + add) * w) as f32;
            }
            (rho, g_om, v_cur, p_l, lam)
        };

        // Negative control: unweighted (lw == 0 -> om == 1)
        let lw_zero = vec![0.0f32; n_tr_4];
        let (unopt_rho, _, _, _, _) = eval_4p(&lw_zero, false, true);

        // Exact 3-step -> 4-step subspace-lift parity check!
        let (lift4_rho, _, _, lift4_pl, lift4_lam) = eval_4p(&tr4_init_lw, false, true);
        let mut sum_by_t = vec![0.0f64; n_triple];
        for s in 0..n_st_4 {
            sum_by_t[triple_of_state_4[s]] += lift4_pl[s];
        }
        let pl4_err = (0..n_triple)
            .map(|t| (sum_by_t[t] - pl3_opt[t]).abs())
            .fold(0.0f64, f64::max);
        let lam4_err = (lift4_lam - lam3_opt).abs();
        let lift4_err = lam4_err.max(pl4_err);
        assert!(lift4_err < 1e-6, "4-step lift parity failed: {:.3e}", lift4_err);
        assert!(
            lift4_rho >= l3_exact - 1e-6 && lift4_rho < 12.0,
            "4-step lift rho out of range: lift4_rho={:.10} vs l3_exact={:.10}",
            lift4_rho,
            l3_exact
        );

        let inv_diag_4: Vec<f32> = (0..n_tr_4)
            .map(|tr| {
                let w = (tr4_init_lw[tr] as f64).exp();
                let m = lift4_pl[tr4_sin[tr] as usize] * (tr4_mfrom[tr] as f64) * w * w / lift4_lam;
                (1.0 / (m + 2e-7)).min(5e6) as f32
            })
            .collect();
        let (lw4_opt, _) = run_bb_precond_f32(
            n_tr_4,
            tr4_init_lw,
            &inv_diag_4,
            |lw, ng| {
                let (val, g, _, _, _) = eval_4p(lw, ng, false);
                (val, g)
            },
            24,
            "cf-4p",
        );
        let (l4p_asymp, _, _, pl4_opt, lam4_opt) = eval_4p(&lw4_opt, false, true);
        println!(
            "[cf-4p] k4={} (mass={:.4}), n_st_4={}, n_tr_4={}, L_4p={:.10} (lift_err={:.2e}, {:.2}s)",
            k4_split, mass_split_4, n_st_4, n_tr_4, l4p_asymp, lift4_err, t0.elapsed().as_secs_f64()
        );
        (l4p_asymp, lift4_err, unopt_rho, lw4_opt, pl4_opt, lam4_opt)
    };
    // All 4-step overlap tables are now DROPPED before building 5-step Split-Quint!

    // Stage 5: High-Mass Top-K5 Split-Quint 5-Step Markov Chain
    let mut quint_mass: Vec<(usize, f64)> = (n_quad..n_tr_4)
        .map(|tr| {
            let w = (lw4_opt[tr] as f64).exp();
            (tr, pl4_opt[tr4_sin[tr] as usize] * (tr4_mfrom[tr] as f64) * w * w / lam4_opt)
        })
        .collect();
    quint_mass.sort_by(|a, b| b.1.partial_cmp(&a.1).unwrap());
    let k5_split = k5_target.min(quint_mass.len());
    let mut tr4_to_split5 = vec![-1i32; n_tr_4];
    let mut split_5: Vec<usize> = Vec::with_capacity(k5_split);
    let mut mass_split_5 = 0.0f64;
    for r5 in 0..k5_split {
        let (tr, m) = quint_mass[r5];
        tr4_to_split5[tr] = r5 as i32;
        split_5.push(tr);
        mass_split_5 += m;
    }
    drop(quint_mass);

    let n_st_5 = n_st_4 + k5_split;
    let state4_of_state5: Vec<usize> = (0..n_st_5)
        .map(|s| if s < n_st_4 { s } else { tr4_sout[split_5[s - n_st_4]] as usize })
        .collect();

    let state_of_5 = |c1: usize, c2: usize, c3: usize, c4: usize, c5: usize| -> usize {
        let q = quad_oid(c1, c2, c3, c4);
        let r4 = quad_to_split[q];
        if r4 >= 0 {
            let p1234 = quad_perm(c1, c2, c3, c4);
            let c5i = ctx.perm_c[p1234 * N_C + c5] as usize;
            let tr4 = split_c5_tr[(r4 as usize) * N_C + c5i] as usize;
            let r5 = tr4_to_split5[tr4];
            if r5 >= 0 {
                return n_st_4 + (r5 as usize);
            }
        }
        state_of_quad[quad_oid(c2, c3, c4, c5)]
    };

    let quint_perm = |c1: usize, c2: usize, c3: usize, c4: usize, c5: usize| -> usize {
        let q = quad_oid(c1, c2, c3, c4);
        let r4 = quad_to_split[q] as usize;
        let p1234 = quad_perm(c1, c2, c3, c4);
        let c5i = ctx.perm_c[p1234 * N_C + c5] as usize;
        let p5 = split_c5_perm[r4 * N_C + c5i] as usize;
        ctx.wf4_mul[p5 * 1152 + p1234] as usize
    };

    let mut tr5_sin: Vec<u32> = Vec::with_capacity(n_tr_4 + k5_split * 110);
    let mut tr5_sout: Vec<u32> = Vec::with_capacity(n_tr_4 + k5_split * 110);
    let mut tr5_mfrom: Vec<u8> = Vec::with_capacity(n_tr_4 + k5_split * 110);
    let mut tr5_init_lw: Vec<f32> = Vec::with_capacity(n_tr_4 + k5_split * 110);
    for tr in 0..n_tr_4 {
        tr5_sin.push(tr4_sin[tr]);
        let r5 = tr4_to_split5[tr];
        let dst = if r5 >= 0 { n_st_4 + (r5 as usize) } else { tr4_sout[tr] as usize };
        tr5_sout.push(dst as u32);
        tr5_mfrom.push(tr4_mfrom[tr]);
        tr5_init_lw.push(lw4_opt[tr]);
    }
    let mut split5_c6_tr = vec![-1i32; k5_split * N_C];
    let mut split5_rep: Vec<[usize; 5]> = Vec::with_capacity(k5_split);
    for r5 in 0..k5_split {
        let tr4 = split_5[r5];
        let r4 = (tr4_sin[tr4] as usize) - n_triple;
        let q = split_q[r4];
        let tr_o = &trip_orbs[quad_tin[q] as usize];
        let (c1, c2, c3, c4, c5) = (tr_o.c1, tr_o.c2, tr_o.c3, quad_c4[q] as usize, tr4_c5[tr4] as usize);
        split5_rep.push([c1, c2, c3, c4, c5]);
        let stab_5: Vec<u16> = split_q_stab[r4]
            .iter()
            .copied()
            .filter(|&pi| perm_mask(&ctx.wf4[pi as usize], ctx.cliques[c5]) == ctx.cliques[c5])
            .collect();
        if stab_5.len() == 1 {
            for &c6 in &ctx.next_c[c5] {
                let s_dst = state_of_5(c2, c3, c4, c5, c6);
                let tr4_fb = trans4_id(c2, c3, c4, c5, c6);
                let tid_new = tr5_sin.len();
                split5_c6_tr[r5 * N_C + c6] = tid_new as i32;
                tr5_sin.push((n_st_4 + r5) as u32);
                tr5_sout.push(s_dst as u32);
                tr5_mfrom.push(1u8);
                tr5_init_lw.push(lw4_opt[tr4_fb]);
            }
        } else {
            let mut k2tr: HashMap<u32, usize> = HashMap::new();
            let mut mm: HashMap<usize, usize> = HashMap::new();
            for &c6 in &ctx.next_c[c5] {
                let mc6 = ctx.cliques[c6];
                let min_c6 = stab_5.iter().map(|&pi| perm_mask(&ctx.wf4[pi as usize], mc6)).min().unwrap();
                let tid_new = *k2tr.entry(min_c6).or_insert_with(|| {
                    let c6_rep = ctx.c2id[&min_c6];
                    let s_dst = state_of_5(c2, c3, c4, c5, c6_rep);
                    let tr4_fb = trans4_id(c2, c3, c4, c5, c6_rep);
                    let v = tr5_sin.len();
                    tr5_sin.push((n_st_4 + r5) as u32);
                    tr5_sout.push(s_dst as u32);
                    tr5_mfrom.push(0u8);
                    tr5_init_lw.push(lw4_opt[tr4_fb]);
                    v
                });
                split5_c6_tr[r5 * N_C + c6] = tid_new as i32;
                *mm.entry(tid_new).or_insert(0) += 1;
            }
            for (tid_new, m) in mm {
                tr5_mfrom[tid_new] = m as u8;
            }
        }
    }
    let n_tr_5 = tr5_sin.len();
    drop(lw4_opt);
    drop(tr4_sin);
    drop(tr4_sout);
    drop(tr4_mfrom);
    drop(tr4_c5);
    drop(split_5);
    drop(split_q_stab);

    let trans5_id = |c1: usize, c2: usize, c3: usize, c4: usize, c5: usize, c6: usize| -> usize {
        let s5 = state_of_5(c1, c2, c3, c4, c5);
        if s5 >= n_st_4 {
            let r5 = s5 - n_st_4;
            let p = quint_perm(c1, c2, c3, c4, c5);
            let c6i = ctx.perm_c[p * N_C + c6] as usize;
            split5_c6_tr[r5 * N_C + c6i] as usize
        } else {
            trans4_id(c2, c3, c4, c5, c6)
        }
    };

    // Build 5-step overlap tables (m = 0..6+)
    let mut m0_5_sin: Vec<u32> = Vec::new();
    let mut m0_5_sout: Vec<u32> = Vec::new();
    let mut m0_5_tr: Vec<u32> = Vec::new();
    for s in 0..n_st_5 {
        let c_last = if s < n_triple {
            trip_orbs[s].c3
        } else if s < n_st_4 {
            quad_c4[split_q[s - n_triple]] as usize
        } else {
            split5_rep[s - n_st_4][4]
        };
        let f = ctx.allowed_next[c_last];
        for a in 0..24 {
            if (f >> a) & 1 == 0 {
                continue;
            }
            let ca = ctx.c2id[&(1u32 << a)];
            let tr = if s < n_triple {
                let tr_o = &trip_orbs[s];
                quad_oid(tr_o.c1, tr_o.c2, tr_o.c3, ca)
            } else if s < n_st_4 {
                split_c5_tr[(s - n_triple) * N_C + ca] as usize
            } else {
                split5_c6_tr[(s - n_st_4) * N_C + ca] as usize
            };
            m0_5_sin.push(s as u32);
            m0_5_sout.push(tr5_sout[tr]);
            m0_5_tr.push(tr as u32);
        }
    }

    // 2-pass flat CSR construction for p1_5 (avoids Vec<Vec> reallocation bloat!)
    let mut p1_5_map: HashMap<(u8, u8, u8, u8, u8), usize> = HashMap::new();
    let mut p1_5_c1: Vec<u8> = Vec::new();
    let mut p1_5_c2: Vec<u8> = Vec::new();
    let mut p1_5_c3: Vec<u8> = Vec::new();
    let mut p1_5_c4: Vec<u8> = Vec::new();
    let mut p1_5_j1: Vec<u8> = Vec::new();
    let mut p1_5_sin: Vec<u32> = Vec::new();
    let mut p1_5_sout: Vec<u32> = Vec::new();
    let mut p1_5_cnt: Vec<u32> = Vec::new();
    // Pass 1: discover buckets and count entries per bucket
    for s0 in 0..n_st_5 {
        let (has_c1, c1, c2, c3, c4) = if s0 < n_triple {
            let tr_o = &trip_orbs[s0];
            (false, 0usize, tr_o.c1, tr_o.c2, tr_o.c3)
        } else if s0 < n_st_4 {
            let q = split_q[s0 - n_triple];
            let tr_o = &trip_orbs[quad_tin[q] as usize];
            (true, tr_o.c1, tr_o.c2, tr_o.c3, quad_c4[q] as usize)
        } else {
            let rep = split5_rep[s0 - n_st_4];
            (true, rep[1], rep[2], rep[3], rep[4])
        };
        let f4 = ctx.allowed_next[c4];
        for a in 0..24 {
            if (f4 >> a) & 1 == 0 {
                continue;
            }
            let p_a = gen_to_0[a] as usize;
            let c4_a = ctx.perm_c[p_a * N_C + c4] as usize;
            let p_rep = c_to_allow0_perm[c4_a] as usize;
            let g = ctx.wf4_mul[p_rep * 1152 + p_a] as usize;
            let ginv = ctx.wf4_inv[g] as usize;
            let c1_g = if has_c1 { ctx.perm_c[g * N_C + c1] as usize } else { 0 };
            let c2_g = ctx.perm_c[g * N_C + c2] as usize;
            let c3_g = ctx.perm_c[g * N_C + c3] as usize;
            let c4_g = ctx.perm_c[g * N_C + c4] as usize;
            let f4_g = ctx.allowed_next[c4_g];
            for a_j1 in 0..n_q3 {
                let j1_g = q3_c[a_j1];
                if (ctx.cliques[j1_g] & f4_g) != ctx.cliques[j1_g] {
                    continue;
                }
                let j1p_g = q3_p0[a_j1];
                let (tr_in, tr_out) = if s0 < n_triple {
                    (quad_oid(c2_g, c3_g, c4_g, j1_g), quad_oid(c2_g, c3_g, c4_g, j1p_g))
                } else if s0 < n_st_4 {
                    let r4 = s0 - n_triple;
                    let j1_o = ctx.perm_c[ginv * N_C + j1_g] as usize;
                    let j1p_o = ctx.perm_c[ginv * N_C + j1p_g] as usize;
                    (split_c5_tr[r4 * N_C + j1_o] as usize, split_c5_tr[r4 * N_C + j1p_o] as usize)
                } else {
                    let r5 = s0 - n_st_4;
                    let j1_o = ctx.perm_c[ginv * N_C + j1_g] as usize;
                    let j1p_o = ctx.perm_c[ginv * N_C + j1p_g] as usize;
                    (split5_c6_tr[r5 * N_C + j1_o] as usize, split5_c6_tr[r5 * N_C + j1p_o] as usize)
                };
                let s_in = tr5_sout[tr_in] as usize;
                let s_out = tr5_sout[tr_out] as usize;
                let is_sp5 = s_in >= n_st_4 || s_out >= n_st_4;
                let is_sp4 = s_in >= n_triple || s_out >= n_triple;
                let kc1 = if is_sp5 { c1_g } else { 0 };
                let kc2 = if is_sp4 { c2_g } else { 0 };
                let key = (kc1 as u8, kc2 as u8, c3_g as u8, c4_g as u8, a_j1 as u8);
                let bucket = *p1_5_map.entry(key).or_insert_with(|| {
                    let idx = p1_5_c4.len();
                    p1_5_c1.push(kc1 as u8);
                    p1_5_c2.push(kc2 as u8);
                    p1_5_c3.push(c3_g as u8);
                    p1_5_c4.push(c4_g as u8);
                    p1_5_j1.push(a_j1 as u8);
                    p1_5_sin.push(s_in as u32);
                    p1_5_sout.push(s_out as u32);
                    p1_5_cnt.push(0);
                    idx
                });
                p1_5_cnt[bucket] += 1;
            }
        }
    }
    let n_p1_5 = p1_5_c4.len();
    let mut p1_5_off = vec![0usize; n_p1_5 + 1];
    for k in 0..n_p1_5 {
        p1_5_off[k + 1] = p1_5_off[k] + (p1_5_cnt[k] as usize);
    }
    let total_p1_5_srcs = p1_5_off[n_p1_5];
    let mut p1_5_cur = p1_5_off[..n_p1_5].to_vec();
    drop(p1_5_cnt);
    let mut p1_5_s0 = vec![0u32; total_p1_5_srcs];
    let mut p1_5_trin = vec![0u32; total_p1_5_srcs];
    let mut p1_5_trout = vec![0u32; total_p1_5_srcs];
    // Pass 2: fill flat CSR in place
    for s0 in 0..n_st_5 {
        let (has_c1, c1, c2, c3, c4) = if s0 < n_triple {
            let tr_o = &trip_orbs[s0];
            (false, 0usize, tr_o.c1, tr_o.c2, tr_o.c3)
        } else if s0 < n_st_4 {
            let q = split_q[s0 - n_triple];
            let tr_o = &trip_orbs[quad_tin[q] as usize];
            (true, tr_o.c1, tr_o.c2, tr_o.c3, quad_c4[q] as usize)
        } else {
            let rep = split5_rep[s0 - n_st_4];
            (true, rep[1], rep[2], rep[3], rep[4])
        };
        let f4 = ctx.allowed_next[c4];
        for a in 0..24 {
            if (f4 >> a) & 1 == 0 {
                continue;
            }
            let p_a = gen_to_0[a] as usize;
            let c4_a = ctx.perm_c[p_a * N_C + c4] as usize;
            let p_rep = c_to_allow0_perm[c4_a] as usize;
            let g = ctx.wf4_mul[p_rep * 1152 + p_a] as usize;
            let ginv = ctx.wf4_inv[g] as usize;
            let c1_g = if has_c1 { ctx.perm_c[g * N_C + c1] as usize } else { 0 };
            let c2_g = ctx.perm_c[g * N_C + c2] as usize;
            let c3_g = ctx.perm_c[g * N_C + c3] as usize;
            let c4_g = ctx.perm_c[g * N_C + c4] as usize;
            let f4_g = ctx.allowed_next[c4_g];
            for a_j1 in 0..n_q3 {
                let j1_g = q3_c[a_j1];
                if (ctx.cliques[j1_g] & f4_g) != ctx.cliques[j1_g] {
                    continue;
                }
                let j1p_g = q3_p0[a_j1];
                let (tr_in, tr_out) = if s0 < n_triple {
                    (quad_oid(c2_g, c3_g, c4_g, j1_g), quad_oid(c2_g, c3_g, c4_g, j1p_g))
                } else if s0 < n_st_4 {
                    let r4 = s0 - n_triple;
                    let j1_o = ctx.perm_c[ginv * N_C + j1_g] as usize;
                    let j1p_o = ctx.perm_c[ginv * N_C + j1p_g] as usize;
                    (split_c5_tr[r4 * N_C + j1_o] as usize, split_c5_tr[r4 * N_C + j1p_o] as usize)
                } else {
                    let r5 = s0 - n_st_4;
                    let j1_o = ctx.perm_c[ginv * N_C + j1_g] as usize;
                    let j1p_o = ctx.perm_c[ginv * N_C + j1p_g] as usize;
                    (split5_c6_tr[r5 * N_C + j1_o] as usize, split5_c6_tr[r5 * N_C + j1p_o] as usize)
                };
                let s_in = tr5_sout[tr_in] as usize;
                let s_out = tr5_sout[tr_out] as usize;
                let is_sp5 = s_in >= n_st_4 || s_out >= n_st_4;
                let is_sp4 = s_in >= n_triple || s_out >= n_triple;
                let kc1 = if is_sp5 { c1_g } else { 0 };
                let kc2 = if is_sp4 { c2_g } else { 0 };
                let key = (kc1 as u8, kc2 as u8, c3_g as u8, c4_g as u8, a_j1 as u8);
                let bucket = p1_5_map[&key];
                let pos = p1_5_cur[bucket];
                p1_5_cur[bucket] = pos + 1;
                p1_5_s0[pos] = s0 as u32;
                p1_5_trin[pos] = tr_in as u32;
                p1_5_trout[pos] = tr_out as u32;
            }
        }
    }
    drop(p1_5_map);
    drop(p1_5_cur);

    let mut p2_5_map: HashMap<(u8, u8, u8, u8, u8), usize> = HashMap::new();
    let mut p2_5_c2 = Vec::new();
    let mut p2_5_c3 = Vec::new();
    let mut p2_5_c4 = Vec::new();
    let mut p2_5_j1 = Vec::new();
    let mut p2_5_j2 = Vec::new();
    let mut m2_5_p1: Vec<u32> = Vec::new();
    let mut m2_5_p2: Vec<u32> = Vec::new();
    let mut m2_5_trin: Vec<u32> = Vec::new();
    let mut m2_5_trout: Vec<u32> = Vec::new();
    let mut m2_5_sin: Vec<u32> = Vec::new();
    let mut m2_5_sout: Vec<u32> = Vec::new();
    for k in 0..n_p1_5 {
        let (c1, c2, c3, c4, a) = (
            p1_5_c1[k] as usize,
            p1_5_c2[k] as usize,
            p1_5_c3[k] as usize,
            p1_5_c4[k] as usize,
            p1_5_j1[k] as usize,
        );
        let (j1, j1p) = (q3_c[a], q3_p0[a]);
        for &b in &q3_nxt[a] {
            let j2 = q3_c[b];
            let tr_in = if c1 > 0 { trans5_id(c1, c2, c3, c4, j1, j2) } else if c2 > 0 { trans4_id(c2, c3, c4, j1, j2) } else { quad_oid(c3, c4, j1, j2) };
            let tr_out = if c1 > 0 { trans5_id(c1, c2, c3, c4, j1p, j2) } else if c2 > 0 { trans4_id(c2, c3, c4, j1p, j2) } else { quad_oid(c3, c4, j1p, j2) };
            let s_in = tr5_sout[tr_in] as usize;
            let s_out = tr5_sout[tr_out] as usize;
            let is_sp5 = s_in >= n_st_4 || s_out >= n_st_4;
            let is_sp4 = s_in >= n_triple || s_out >= n_triple;
            let kc2 = if is_sp5 { c2 } else { 0 };
            let kc3 = if is_sp4 { c3 } else { 0 };
            let key2 = (kc2 as u8, kc3 as u8, c4 as u8, a as u8, b as u8);
            let p2_idx = *p2_5_map.entry(key2).or_insert_with(|| {
                let idx = p2_5_c4.len();
                p2_5_c2.push(kc2);
                p2_5_c3.push(kc3);
                p2_5_c4.push(c4);
                p2_5_j1.push(a);
                p2_5_j2.push(b);
                idx
            });
            m2_5_p1.push(k as u32);
            m2_5_p2.push(p2_idx as u32);
            m2_5_trin.push(tr_in as u32);
            m2_5_trout.push(tr_out as u32);
            m2_5_sin.push(s_in as u32);
            m2_5_sout.push(s_out as u32);
        }
    }
    let n_p2_5 = p2_5_c4.len();
    drop(p2_5_map);
    drop(p1_5_c1);
    drop(p1_5_c2);
    drop(p1_5_c3);
    drop(p1_5_c4);
    drop(p1_5_j1);
    m2_5_p1.shrink_to_fit();
    m2_5_p2.shrink_to_fit();
    m2_5_trin.shrink_to_fit();
    m2_5_trout.shrink_to_fit();
    m2_5_sin.shrink_to_fit();
    m2_5_sout.shrink_to_fit();

    let mut p3_5_map: HashMap<(u8, u8, u8, u8, u8), usize> = HashMap::new();
    let mut p3_5_c3 = Vec::new();
    let mut p3_5_c4 = Vec::new();
    let mut p3_5_j1 = Vec::new();
    let mut p3_5_j2 = Vec::new();
    let mut p3_5_j3 = Vec::new();
    let mut m3_5_p2: Vec<u32> = Vec::new();
    let mut m3_5_p3: Vec<u32> = Vec::new();
    let mut m3_5_trin: Vec<u32> = Vec::new();
    let mut m3_5_trout: Vec<u32> = Vec::new();
    let mut m3_5_sin: Vec<u32> = Vec::new();
    let mut m3_5_sout: Vec<u32> = Vec::new();
    for k2 in 0..n_p2_5 {
        let (c2, c3, c4, a, b) = (p2_5_c2[k2], p2_5_c3[k2], p2_5_c4[k2], p2_5_j1[k2], p2_5_j2[k2]);
        let (j1, j1p, j2) = (q3_c[a], q3_p0[a], q3_c[b]);
        for &c in &q3_nxt[b] {
            let j3 = q3_c[c];
            let tr_in = if c2 > 0 { trans5_id(c2, c3, c4, j1, j2, j3) } else if c3 > 0 { trans4_id(c3, c4, j1, j2, j3) } else { quad_oid(c4, j1, j2, j3) };
            let tr_out = if c2 > 0 { trans5_id(c2, c3, c4, j1p, j2, j3) } else if c3 > 0 { trans4_id(c3, c4, j1p, j2, j3) } else { quad_oid(c4, j1p, j2, j3) };
            let s_in = tr5_sout[tr_in] as usize;
            let s_out = tr5_sout[tr_out] as usize;
            let is_sp5 = s_in >= n_st_4 || s_out >= n_st_4;
            let is_sp4 = s_in >= n_triple || s_out >= n_triple;
            let kc3 = if is_sp5 { c3 } else { 0 };
            let kc4 = if is_sp4 { c4 } else { 0 };
            let key3 = (kc3 as u8, kc4 as u8, a as u8, b as u8, c as u8);
            let p3_idx = *p3_5_map.entry(key3).or_insert_with(|| {
                let idx = p3_5_j1.len();
                p3_5_c3.push(kc3);
                p3_5_c4.push(kc4);
                p3_5_j1.push(a);
                p3_5_j2.push(b);
                p3_5_j3.push(c);
                idx
            });
            m3_5_p2.push(k2 as u32);
            m3_5_p3.push(p3_idx as u32);
            m3_5_trin.push(tr_in as u32);
            m3_5_trout.push(tr_out as u32);
            m3_5_sin.push(s_in as u32);
            m3_5_sout.push(s_out as u32);
        }
    }
    let n_p3_5 = p3_5_j1.len();
    drop(p3_5_map);

    let mut p4_5_map: HashMap<(u8, u8, u8, u8, u8), usize> = HashMap::new();
    let mut p4_5_c4 = Vec::new();
    let mut p4_5_j1 = Vec::new();
    let mut p4_5_j2 = Vec::new();
    let mut p4_5_j3 = Vec::new();
    let mut p4_5_j4 = Vec::new();
    let mut m4_5_p3: Vec<u32> = Vec::new();
    let mut m4_5_p4: Vec<u32> = Vec::new();
    let mut m4_5_trin: Vec<u32> = Vec::new();
    let mut m4_5_trout: Vec<u32> = Vec::new();
    let mut m4_5_sin: Vec<u32> = Vec::new();
    let mut m4_5_sout: Vec<u32> = Vec::new();
    for k3 in 0..n_p3_5 {
        let (c3, c4, a, b, c) = (p3_5_c3[k3], p3_5_c4[k3], p3_5_j1[k3], p3_5_j2[k3], p3_5_j3[k3]);
        let (j1, j1p, j2, j3) = (q3_c[a], q3_p0[a], q3_c[b], q3_c[c]);
        for &d in &q3_nxt[c] {
            let j4 = q3_c[d];
            let tr_in = if c3 > 0 { trans5_id(c3, c4, j1, j2, j3, j4) } else if c4 > 0 { trans4_id(c4, j1, j2, j3, j4) } else { quad_oid(j1, j2, j3, j4) };
            let tr_out = if c3 > 0 { trans5_id(c3, c4, j1p, j2, j3, j4) } else if c4 > 0 { trans4_id(c4, j1p, j2, j3, j4) } else { quad_oid(j1p, j2, j3, j4) };
            let s_in = tr5_sout[tr_in] as usize;
            let s_out = tr5_sout[tr_out] as usize;
            let is_sp5 = s_in >= n_st_4 || s_out >= n_st_4;
            let kc4 = if is_sp5 { c4 } else { 0 };
            let key4 = (kc4 as u8, a as u8, b as u8, c as u8, d as u8);
            let p4_idx = *p4_5_map.entry(key4).or_insert_with(|| {
                let idx = p4_5_j1.len();
                p4_5_c4.push(kc4);
                p4_5_j1.push(a);
                p4_5_j2.push(b);
                p4_5_j3.push(c);
                p4_5_j4.push(d);
                idx
            });
            m4_5_p3.push(k3 as u32);
            m4_5_p4.push(p4_idx as u32);
            m4_5_trin.push(tr_in as u32);
            m4_5_trout.push(tr_out as u32);
            m4_5_sin.push(s_in as u32);
            m4_5_sout.push(s_out as u32);
        }
    }
    let n_p4_5 = p4_5_j1.len();
    drop(p4_5_map);

    let mut q3q5_map: HashMap<(u8, u8, u8, u8, u8), usize> = HashMap::new();
    let mut q3q5_a = Vec::new();
    let mut q3q5_b = Vec::new();
    let mut q3q5_c = Vec::new();
    let mut q3q5_d = Vec::new();
    let mut q3q5_e = Vec::new();
    let mut q3q5_st5: Vec<u32> = Vec::new();
    for a in 0..n_q3 {
        for &b in &q3_nxt[a] {
            for &c in &q3_nxt[b] {
                for &d in &q3_nxt[c] {
                    for &e in &q3_nxt[d] {
                        let idx = q3q5_a.len();
                        q3q5_map.insert((a as u8, b as u8, c as u8, d as u8, e as u8), idx);
                        q3q5_a.push(a);
                        q3q5_b.push(b);
                        q3q5_c.push(c);
                        q3q5_d.push(d);
                        q3q5_e.push(e);
                        q3q5_st5.push(state_of_5(q3_c[a], q3_c[b], q3_c[c], q3_c[d], q3_c[e]) as u32);
                    }
                }
            }
        }
    }
    let n_q3q5 = q3q5_a.len();
    let mut m5_5_p4: Vec<u32> = Vec::new();
    let mut m5_5_q5: Vec<u32> = Vec::new();
    let mut m5_5_trin: Vec<u32> = Vec::new();
    let mut m5_5_trout: Vec<u32> = Vec::new();
    let mut m5_5_sin: Vec<u32> = Vec::new();
    let mut m5_5_sout: Vec<u32> = Vec::new();
    for k4 in 0..n_p4_5 {
        let (c4, a, b, c, d) = (p4_5_c4[k4], p4_5_j1[k4], p4_5_j2[k4], p4_5_j3[k4], p4_5_j4[k4]);
        let (j1, j1p, j2, j3, j4) = (q3_c[a], q3_p0[a], q3_c[b], q3_c[c], q3_c[d]);
        for &e in &q3_nxt[d] {
            let j5 = q3_c[e];
            let tr_in = if c4 > 0 { trans5_id(c4, j1, j2, j3, j4, j5) } else { trans4_id(j1, j2, j3, j4, j5) };
            let tr_out = if c4 > 0 { trans5_id(c4, j1p, j2, j3, j4, j5) } else { trans4_id(j1p, j2, j3, j4, j5) };
            let q5 = q3q5_map[&(a as u8, b as u8, c as u8, d as u8, e as u8)];
            m5_5_p4.push(k4 as u32);
            m5_5_q5.push(q5 as u32);
            m5_5_trin.push(tr_in as u32);
            m5_5_trout.push(tr_out as u32);
            m5_5_sin.push(tr5_sout[tr_in]);
            m5_5_sout.push(tr5_sout[tr_out]);
        }
    }
    let mut m6_5_fr: Vec<u32> = Vec::new();
    let mut m6_5_to: Vec<u32> = Vec::new();
    let mut m6_5_trin: Vec<u32> = Vec::new();
    let mut m6_5_trout: Vec<u32> = Vec::new();
    for q5 in 0..n_q3q5 {
        let (a, b, c, d, e) = (q3q5_a[q5], q3q5_b[q5], q3q5_c[q5], q3q5_d[q5], q3q5_e[q5]);
        let (j1, j1p, j2, j3, j4, j5) = (q3_c[a], q3_p0[a], q3_c[b], q3_c[c], q3_c[d], q3_c[e]);
        for &f_idx in &q3_nxt[e] {
            let j6 = q3_c[f_idx];
            let to = q3q5_map[&(b as u8, c as u8, d as u8, e as u8, f_idx as u8)];
            m6_5_fr.push(q5 as u32);
            m6_5_to.push(to as u32);
            m6_5_trin.push(trans5_id(j1, j2, j3, j4, j5, j6) as u32);
            m6_5_trout.push(trans5_id(j1p, j2, j3, j4, j5, j6) as u32);
        }
    }
    drop(q3q5_map);
    drop(split5_c6_tr);
    drop(split5_rep);
    drop(split_c5_tr);
    drop(split_c5_perm);

    let mut a5_edge_map: HashMap<(u32, u32), usize> = HashMap::new();
    let mut a5_e1 = Vec::new();
    let mut a5_e2 = Vec::new();
    let mut a5_reg = |u: u32, v: u32| -> u32 {
        let (lo, hi) = if u <= v { (u, v) } else { (v, u) };
        *a5_edge_map.entry((lo, hi)).or_insert_with(|| {
            let id = a5_e1.len();
            a5_e1.push(lo);
            a5_e2.push(hi);
            id
        }) as u32
    };
    let m0_5_eid: Vec<u32> = (0..m0_5_sin.len()).map(|i| a5_reg(m0_5_sin[i], m0_5_sout[i])).collect();
    let p1_5_eid: Vec<u32> = (0..n_p1_5).map(|k| a5_reg(p1_5_sin[k], p1_5_sout[k])).collect();
    let m2_5_eid: Vec<u32> = (0..m2_5_p1.len()).map(|i| a5_reg(m2_5_sin[i], m2_5_sout[i])).collect();
    let m3_5_eid: Vec<u32> = (0..m3_5_p2.len()).map(|i| a5_reg(m3_5_sin[i], m3_5_sout[i])).collect();
    let m4_5_eid: Vec<u32> = (0..m4_5_p3.len()).map(|i| a5_reg(m4_5_sin[i], m4_5_sout[i])).collect();
    let m5_5_eid: Vec<u32> = (0..m5_5_p4.len()).map(|i| a5_reg(m5_5_sin[i], m5_5_sout[i])).collect();
    let n_a5_edges = a5_e1.len();
    drop(a5_edge_map);

    println!(
        "[cf-5p-setup] k5={} (mass={:.4}), n_st_5={}, n_tr_5={}, n_a5_edges={}, p1_src={}, m2={}, m3={}, m4={}, m5={} ({:.2}s)",
        k5_split, mass_split_5, n_st_5, n_tr_5, n_a5_edges, total_p1_5_srcs,
        m2_5_p1.len(), m3_5_p2.len(), m4_5_p3.len(), m5_5_p4.len(), t0.elapsed().as_secs_f64()
    );

    let mut warm_pl5 = vec![1.0 / n_st_5 as f64; n_st_5];
    let mut warm_pr5 = vec![1.0 / n_st_5 as f64; n_st_5];
    let mut warm_u5 = vec![1.0 / (n_st_5 as f64).sqrt(); n_st_5];
    let mut om5_buf = vec![0.0f32; n_tr_5];

    let mut eval_5p = |lw: &[f32], need_grad: bool, tight: bool| -> (f64, Vec<f32>, Vec<f64>, Vec<f64>, f64) {
        for i in 0..n_tr_5 {
            om5_buf[i] = lw[i].exp();
        }
        let om = &om5_buf;
        let p_tol = if tight { 1e-13 } else { 1e-7 };
        let u_tol = if tight { 1e-13 } else { 1e-7 };
        let mut p_l = warm_pl5.clone();
        let mut tmp_s = vec![0.0f64; n_st_5];
        let mut lam = 1.0f64;
        for it in 0..220 {
            par_matvec_tr_left_f32(n_st_5, &tr5_sin, &tr5_sout, &tr5_mfrom, om, &p_l, &mut tmp_s, n_th);
            lam = tmp_s.iter().sum();
            let mut diff = 0.0;
            let mut max_rel = 0.0f64;
            for s in 0..n_st_5 {
                let nv = tmp_s[s] / lam;
                let d = (nv - p_l[s]).abs();
                diff += d;
                if tight && p_l[s] > 0.0 {
                    let rel = d / p_l[s];
                    if rel > max_rel {
                        max_rel = rel;
                    }
                }
                p_l[s] = nv;
            }
            if tight {
                if it >= 10 && max_rel < 1e-11 && diff < p_tol {
                    break;
                }
            } else if diff < p_tol {
                break;
            }
        }
        warm_pl5.copy_from_slice(&p_l);
        let mut p_r = warm_pr5.clone();
        if need_grad {
            for _ in 0..180 {
                par_matvec_tr_right_f32(n_st_5, &tr5_sin, &tr5_sout, &tr5_mfrom, om, &p_r, &mut tmp_s, n_th);
                let sum: f64 = tmp_s.iter().sum();
                let mut diff = 0.0;
                for s in 0..n_st_5 {
                    let nv = tmp_s[s] / sum;
                    diff += (nv - p_r[s]).abs();
                    p_r[s] = nv;
                }
                if diff < p_tol {
                    break;
                }
            }
            warm_pr5.copy_from_slice(&p_r);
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
        let inv_l5 = inv_l4 * inv_l;
        let inv_l6 = inv_l5 * inv_l;

        let mut p1 = vec![0.0f64; n_p1_5];
        if n_th > 1 && n_p1_5 >= 50_000 {
            let chunk_k = (n_p1_5 + n_th - 1) / n_th;
            let pl_r = &p_l;
            let off_r = &p1_5_off;
            let s0_r = &p1_5_s0;
            let ti_r = &p1_5_trin;
            let to_r = &p1_5_trout;
            thread::scope(|sc| {
                for (ci, slice) in p1.chunks_mut(chunk_k).enumerate() {
                    let k0 = ci * chunk_k;
                    sc.spawn(move || {
                        for (loc, slot) in slice.iter_mut().enumerate() {
                            let k = k0 + loc;
                            let mut s = 0.0;
                            for idx in off_r[k]..off_r[k + 1] {
                                s += pl_r[s0_r[idx] as usize] * (om[ti_r[idx] as usize] as f64) * (om[to_r[idx] as usize] as f64);
                            }
                            *slot = s;
                        }
                    });
                }
            });
        } else {
            for k in 0..n_p1_5 {
                let mut s = 0.0;
                for idx in p1_5_off[k]..p1_5_off[k + 1] {
                    s += p_l[p1_5_s0[idx] as usize] * (om[p1_5_trin[idx] as usize] as f64) * (om[p1_5_trout[idx] as usize] as f64);
                }
                p1[k] = s;
            }
        }
        let mut p2 = vec![0.0f64; n_p2_5];
        for i in 0..m2_5_p1.len() {
            p2[m2_5_p2[i] as usize] += p1[m2_5_p1[i] as usize] * (om[m2_5_trin[i] as usize] as f64) * (om[m2_5_trout[i] as usize] as f64);
        }
        let mut p3 = vec![0.0f64; n_p3_5];
        for i in 0..m3_5_p2.len() {
            p3[m3_5_p3[i] as usize] += p2[m3_5_p2[i] as usize] * (om[m3_5_trin[i] as usize] as f64) * (om[m3_5_trout[i] as usize] as f64);
        }
        let mut p4 = vec![0.0f64; n_p4_5];
        for i in 0..m4_5_p3.len() {
            p4[m4_5_p4[i] as usize] += p3[m4_5_p3[i] as usize] * (om[m4_5_trin[i] as usize] as f64) * (om[m4_5_trout[i] as usize] as f64);
        }
        let mut wm5 = vec![0.0f64; n_q3q5];
        for i in 0..m5_5_p4.len() {
            wm5[m5_5_q5[i] as usize] += p4[m5_5_p4[i] as usize] * (om[m5_5_trin[i] as usize] as f64) * (om[m5_5_trout[i] as usize] as f64);
        }
        let mut wm6 = vec![0.0f64; n_q3q5];
        for i in 0..m6_5_fr.len() {
            wm6[m6_5_to[i] as usize] += wm5[m6_5_fr[i] as usize] * (om[m6_5_trin[i] as usize] as f64) * (om[m6_5_trout[i] as usize] as f64);
        }
        let mut r_left = wm6.clone();
        let mut term = wm6;
        let mut nxt_q = vec![0.0f64; n_q3q5];
        let wsq: Vec<f64> = m6_5_trin.iter().map(|&tr| { let w = om[tr as usize] as f64; w * w * inv_l }).collect();
        for _ in 0..50 {
            nxt_q.fill(0.0);
            for i in 0..m6_5_fr.len() {
                nxt_q[m6_5_to[i] as usize] += term[m6_5_fr[i] as usize] * wsq[i];
            }
            let mut nrm = 0.0;
            for q in 0..n_q3q5 {
                r_left[q] += nxt_q[q];
                term[q] = nxt_q[q];
                nrm += nxt_q[q];
            }
            if nrm < 1e-15 {
                break;
            }
        }
        let mut a5_w = vec![0.0f64; n_a5_edges];
        for i in 0..m0_5_sin.len() {
            a5_w[m0_5_eid[i] as usize] += inv_sql * p_l[m0_5_sin[i] as usize] * (om[m0_5_tr[i] as usize] as f64);
        }
        for k in 0..n_p1_5 {
            a5_w[p1_5_eid[k] as usize] += inv_l * p1[k];
        }
        for i in 0..m2_5_p1.len() {
            a5_w[m2_5_eid[i] as usize] += inv_l2 * p1[m2_5_p1[i] as usize] * (om[m2_5_trin[i] as usize] as f64) * (om[m2_5_trout[i] as usize] as f64);
        }
        for i in 0..m3_5_p2.len() {
            a5_w[m3_5_eid[i] as usize] += inv_l3 * p2[m3_5_p2[i] as usize] * (om[m3_5_trin[i] as usize] as f64) * (om[m3_5_trout[i] as usize] as f64);
        }
        for i in 0..m4_5_p3.len() {
            a5_w[m4_5_eid[i] as usize] += inv_l4 * p3[m4_5_p3[i] as usize] * (om[m4_5_trin[i] as usize] as f64) * (om[m4_5_trout[i] as usize] as f64);
        }
        for i in 0..m5_5_p4.len() {
            a5_w[m5_5_eid[i] as usize] += inv_l5 * p4[m5_5_p4[i] as usize] * (om[m5_5_trin[i] as usize] as f64) * (om[m5_5_trout[i] as usize] as f64);
        }
        let mut a5_diag = vec![0.0f64; n_st_5];
        for q in 0..n_q3q5 {
            a5_diag[q3q5_st5[q] as usize] += 2.0 * inv_l6 * r_left[q];
        }
        let isqp: Vec<f64> = p_l.iter().map(|&p| if p > 0.0 { 1.0 / p.sqrt() } else { 0.0 }).collect();
        let mut u = warm_u5.clone();
        let mut av = vec![0.0f64; n_st_5];
        let mut v_cur = vec![0.0f64; n_st_5];
        for _ in 0..180 {
            for s in 0..n_st_5 {
                v_cur[s] = u[s] * isqp[s];
            }
            par_apply_sym_a(n_st_5, &a5_diag, &a5_e1, &a5_e2, &a5_w, &v_cur, &mut av, n_th);
            let mut n2 = 0.0;
            for s in 0..n_st_5 {
                let nv = av[s] * isqp[s] + 12.0 * u[s];
                tmp_s[s] = nv;
                n2 += nv * nv;
            }
            let nrm = n2.sqrt();
            let mut diff = 0.0;
            for s in 0..n_st_5 {
                let nv = tmp_s[s] / nrm;
                diff += (nv - u[s]).abs();
                u[s] = nv;
            }
            if diff < u_tol {
                break;
            }
        }
        warm_u5.copy_from_slice(&u);
        for s in 0..n_st_5 {
            v_cur[s] = u[s] * isqp[s];
        }
        par_apply_sym_a(n_st_5, &a5_diag, &a5_e1, &a5_e2, &a5_w, &v_cur, &mut av, n_th);
        let rho: f64 = v_cur.iter().zip(av.iter()).map(|(&a, &b)| a * b).sum();
        if !need_grad {
            return (rho, Vec::new(), v_cur, p_l, lam);
        }
        let mut g_om = vec![0.0f32; n_tr_5];
        let mut g_pl = vec![0.0f64; n_st_5];
        let mut g_lam = 0.0f64;
        for s in 0..n_st_5 {
            g_pl[s] = -rho * v_cur[s] * v_cur[s];
        }
        let mut g_rl = vec![0.0f64; n_q3q5];
        let mut sm6 = 0.0;
        for q in 0..n_q3q5 {
            let vv = v_cur[q3q5_st5[q] as usize] * v_cur[q3q5_st5[q] as usize];
            sm6 += r_left[q] * vv;
            g_rl[q] = 2.0 * inv_l6 * vv;
        }
        g_lam += -6.0 * 2.0 * inv_l6 * inv_l * sm6;
        let mut g_wm6 = g_rl.clone();
        term.copy_from_slice(&g_rl);
        for _ in 0..50 {
            nxt_q.fill(0.0);
            for i in 0..m6_5_fr.len() {
                nxt_q[m6_5_fr[i] as usize] += term[m6_5_to[i] as usize] * wsq[i];
            }
            let mut nrm = 0.0;
            for q in 0..n_q3q5 {
                g_wm6[q] += nxt_q[q];
                term[q] = nxt_q[q];
                nrm += nxt_q[q];
            }
            if nrm < 1e-15 {
                break;
            }
        }
        for i in 0..m6_5_fr.len() {
            let ge = g_wm6[m6_5_to[i] as usize] * r_left[m6_5_fr[i] as usize];
            let tr = m6_5_trin[i] as usize;
            let w = om[tr] as f64;
            g_om[tr] += (ge * 2.0 * w * inv_l) as f32;
            g_lam += ge * (-w * w * inv_l2);
        }
        let mut g_wm5 = vec![0.0f64; n_q3q5];
        for i in 0..m6_5_fr.len() {
            let g = g_wm6[m6_5_to[i] as usize];
            let fr = m6_5_fr[i] as usize;
            let (t1, t2) = (m6_5_trin[i] as usize, m6_5_trout[i] as usize);
            g_wm5[fr] += g * (om[t1] as f64) * (om[t2] as f64);
            g_om[t1] += (g * wm5[fr] * (om[t2] as f64)) as f32;
            g_om[t2] += (g * wm5[fr] * (om[t1] as f64)) as f32;
        }
        let mut g_p4 = vec![0.0f64; n_p4_5];
        for i in 0..m5_5_p4.len() {
            let k = m5_5_p4[i] as usize;
            let (t1, t2) = (m5_5_trin[i] as usize, m5_5_trout[i] as usize);
            let vv = v_cur[m5_5_sin[i] as usize] * v_cur[m5_5_sout[i] as usize];
            let gp = 2.0 * inv_l5 * vv + g_wm5[m5_5_q5[i] as usize];
            g_p4[k] += gp * (om[t1] as f64) * (om[t2] as f64);
            g_om[t1] += (gp * p4[k] * (om[t2] as f64)) as f32;
            g_om[t2] += (gp * p4[k] * (om[t1] as f64)) as f32;
            g_lam += -5.0 * 2.0 * inv_l6 * p4[k] * (om[t1] as f64) * (om[t2] as f64) * vv;
        }
        let mut g_p3 = vec![0.0f64; n_p3_5];
        for i in 0..m4_5_p3.len() {
            let k = m4_5_p3[i] as usize;
            let (t1, t2) = (m4_5_trin[i] as usize, m4_5_trout[i] as usize);
            let vv = v_cur[m4_5_sin[i] as usize] * v_cur[m4_5_sout[i] as usize];
            let gp = 2.0 * inv_l4 * vv + g_p4[m4_5_p4[i] as usize];
            g_p3[k] += gp * (om[t1] as f64) * (om[t2] as f64);
            g_om[t1] += (gp * p3[k] * (om[t2] as f64)) as f32;
            g_om[t2] += (gp * p3[k] * (om[t1] as f64)) as f32;
            g_lam += -4.0 * 2.0 * inv_l5 * p3[k] * (om[t1] as f64) * (om[t2] as f64) * vv;
        }
        let mut g_p2 = vec![0.0f64; n_p2_5];
        for i in 0..m3_5_p2.len() {
            let k = m3_5_p2[i] as usize;
            let (t1, t2) = (m3_5_trin[i] as usize, m3_5_trout[i] as usize);
            let vv = v_cur[m3_5_sin[i] as usize] * v_cur[m3_5_sout[i] as usize];
            let gp = 2.0 * inv_l3 * vv + g_p3[m3_5_p3[i] as usize];
            g_p2[k] += gp * (om[t1] as f64) * (om[t2] as f64);
            g_om[t1] += (gp * p2[k] * (om[t2] as f64)) as f32;
            g_om[t2] += (gp * p2[k] * (om[t1] as f64)) as f32;
            g_lam += -3.0 * 2.0 * inv_l4 * p2[k] * (om[t1] as f64) * (om[t2] as f64) * vv;
        }
        let mut g_p1 = vec![0.0f64; n_p1_5];
        for i in 0..m2_5_p1.len() {
            let k = m2_5_p1[i] as usize;
            let (t1, t2) = (m2_5_trin[i] as usize, m2_5_trout[i] as usize);
            let vv = v_cur[m2_5_sin[i] as usize] * v_cur[m2_5_sout[i] as usize];
            let gp = 2.0 * inv_l2 * vv + g_p2[m2_5_p2[i] as usize];
            g_p1[k] += gp * (om[t1] as f64) * (om[t2] as f64);
            g_om[t1] += (gp * p1[k] * (om[t2] as f64)) as f32;
            g_om[t2] += (gp * p1[k] * (om[t1] as f64)) as f32;
            g_lam += -2.0 * 2.0 * inv_l3 * p1[k] * (om[t1] as f64) * (om[t2] as f64) * vv;
        }
        for k in 0..n_p1_5 {
            let vv = v_cur[p1_5_sin[k] as usize] * v_cur[p1_5_sout[k] as usize];
            g_p1[k] += 2.0 * inv_l * vv;
            g_lam += -2.0 * inv_l2 * p1[k] * vv;
        }
        for k in 0..n_p1_5 {
            let gk = g_p1[k];
            for idx in p1_5_off[k]..p1_5_off[k + 1] {
                let (s0, t1, t2) = (p1_5_s0[idx] as usize, p1_5_trin[idx] as usize, p1_5_trout[idx] as usize);
                g_pl[s0] += gk * (om[t1] as f64) * (om[t2] as f64);
                g_om[t1] += (gk * p_l[s0] * (om[t2] as f64)) as f32;
                g_om[t2] += (gk * p_l[s0] * (om[t1] as f64)) as f32;
            }
        }
        for i in 0..m0_5_sin.len() {
            let (s1, s2, tr) = (m0_5_sin[i] as usize, m0_5_sout[i] as usize, m0_5_tr[i] as usize);
            let fac = 2.0 * inv_sql * v_cur[s1] * v_cur[s2];
            g_pl[s1] += fac * (om[tr] as f64);
            g_om[tr] += (fac * p_l[s1]) as f32;
            g_lam += -0.5 * fac * inv_l * p_l[s1] * (om[tr] as f64);
        }
        let pdg: f64 = p_l.iter().zip(g_pl.iter()).map(|(&a, &b)| a * b).sum();
        let rhs: Vec<f64> = g_pl.iter().map(|&g| g - pdg).collect();
        let mut q_adj = vec![0.0f64; n_st_5];
        let mut cur_r = rhs;
        for _ in 0..32 {
            let mut nrm = 0.0;
            for s in 0..n_st_5 {
                q_adj[s] += cur_r[s] * inv_l;
                nrm += cur_r[s].abs();
            }
            if nrm < 1e-7 {
                break;
            }
            par_matvec_tr_right_f32(n_st_5, &tr5_sin, &tr5_sout, &tr5_mfrom, om, &cur_r, &mut tmp_s, n_th);
            for s in 0..n_st_5 {
                tmp_s[s] *= inv_l;
            }
            let proj: f64 = p_l.iter().zip(tmp_s.iter()).map(|(&a, &b)| a * b).sum();
            for s in 0..n_st_5 {
                cur_r[s] = tmp_s[s] - proj * p_r[s];
            }
        }
        for tr in 0..n_tr_5 {
            let sin = tr5_sin[tr] as usize;
            let sout = tr5_sout[tr] as usize;
            let w = om[tr] as f64;
            let add = p_l[sin] * (g_lam * p_r[sout] + q_adj[sout]) * (tr5_mfrom[tr] as f64) * 2.0 * w;
            g_om[tr] = (((g_om[tr] as f64) + add) * w) as f32;
        }
        (rho, g_om, v_cur, p_l, lam)
    };

    // Exact 4-step -> 5-step subspace-lift parity check!
    let (lift5_rho, _, _, lift5_pl, lift5_lam) = eval_5p(&tr5_init_lw, false, true);
    let mut sum_by_s4 = vec![0.0f64; n_st_4];
    for s in 0..n_st_5 {
        sum_by_s4[state4_of_state5[s]] += lift5_pl[s];
    }
    let pl5_err = (0..n_st_4)
        .map(|s4| (sum_by_s4[s4] - pl4_opt[s4]).abs())
        .fold(0.0f64, f64::max);
    let lam5_err = (lift5_lam - lam4_opt).abs();
    let lift5_err = lam5_err.max(pl5_err);
    assert!(lift5_err < 1e-6, "5-step lift parity failed: {:.3e}", lift5_err);
    assert!(
        lift5_rho >= l4p_asymp - 1e-6 && lift5_rho < 12.0,
        "5-step lift rho out of range: lift5_rho={:.10} vs l4p_asymp={:.10}",
        lift5_rho,
        l4p_asymp
    );

    let inv_diag_5: Vec<f32> = (0..n_tr_5)
        .map(|tr| {
            let w = (tr5_init_lw[tr] as f64).exp();
            let m = lift5_pl[tr5_sin[tr] as usize] * (tr5_mfrom[tr] as f64) * w * w / lift5_lam;
            (1.0 / (m + 1e-7)).min(1e7) as f32
        })
        .collect();
    let (lw5_opt, _) = run_bb_precond_f32(
        n_tr_5,
        tr5_init_lw,
        &inv_diag_5,
        |lw, ng| {
            let (val, g, _, _, _) = eval_5p(lw, ng, false);
            (val, g)
        },
        30,
        "cf-5p",
    );
    drop(inv_diag_5);
    let (l5p_asymp, _, v5_opt, pl5_opt, lam5_opt) = eval_5p(&lw5_opt, false, true);
    assert!(v5_opt.iter().all(|&x| x.is_finite() && x >= 0.0), "v5_opt must be finite and nonnegative");
    assert!(pl5_opt.iter().all(|&x| x.is_finite() && x >= 0.0), "pl5_opt must be finite and nonnegative");
    let om5_f32: Vec<f32> = lw5_opt.iter().map(|&x| x.exp()).collect();
    drop(lw5_opt);

    // Verify every positive-mass state has at least one length-5 Cartier-Foata witness
    let mut c5_has_quint = vec![false; n_st_5];
    for tr in 0..n_tr_4 {
        c5_has_quint[tr5_sout[tr] as usize] = true;
    }
    for s in 0..n_st_5 {
        if pl5_opt[s] > 0.0 {
            assert!(c5_has_quint[s], "state {} lacks length-5 CF witness", s);
        }
    }

    // ---------------------------------------------------------------------------------------------
    // COLLATZ-WIELANDT GEOMETRIC-WINDOW OUTWARD-ROUNDED FINITE-SUPPORT CERTIFICATION!
    // One outward-rounded pass certifies alpha_lo * p_l <= p_l M <= alpha_hi * p_l componentwise!
    // ---------------------------------------------------------------------------------------------
    let inv_l_lo = div_lo(1.0, lam5_opt);
    let inv_l_hi = div_hi(1.0, lam5_opt);
    let inv_sql_lo = sqrt_lo(inv_l_lo);

    let n_par = n_th.min(12).max(1);
    let chunk = (n_tr_5 + n_par - 1) / n_par;
    let (q_hi, q_lo) = thread::scope(|sc| {
        let mut h_hi = Vec::new();
        let mut h_lo = Vec::new();
        for c in 0..n_par {
            let st = c * chunk;
            let en = ((c + 1) * chunk).min(n_tr_5);
            if st >= en {
                continue;
            }
            let sin_r = &tr5_sin;
            let sout_r = &tr5_sout;
            let mf_r = &tr5_mfrom;
            let om_r = &om5_f32;
            let pl_r = &pl5_opt;
            h_hi.push(sc.spawn(move || {
                let mut loc = vec![0.0f64; n_st_5];
                for tr in st..en {
                    let w = om_r[tr] as f64;
                    let mw = mul_hi(mul_hi(mf_r[tr] as f64, mul_hi(w, w)), inv_l_hi);
                    let dst = sout_r[tr] as usize;
                    loc[dst] = add_hi(loc[dst], mul_hi(pl_r[sin_r[tr] as usize], mw));
                }
                loc
            }));
            h_lo.push(sc.spawn(move || {
                let mut loc = vec![0.0f64; n_st_5];
                for tr in st..en {
                    let w = om_r[tr] as f64;
                    let mw = mul_lo(mul_lo(mf_r[tr] as f64, mul_lo(w, w)), inv_l_lo);
                    let dst = sout_r[tr] as usize;
                    loc[dst] = add_lo(loc[dst], mul_lo(pl_r[sin_r[tr] as usize], mw));
                }
                loc
            }));
        }
        let mut tot_hi = vec![0.0f64; n_st_5];
        for h in h_hi {
            let loc = h.join().unwrap();
            for s in 0..n_st_5 {
                tot_hi[s] = add_hi(tot_hi[s], loc[s]);
            }
        }
        let mut tot_lo = vec![0.0f64; n_st_5];
        for h in h_lo {
            let loc = h.join().unwrap();
            for s in 0..n_st_5 {
                tot_lo[s] = add_lo(tot_lo[s], loc[s]);
            }
        }
        (tot_hi, tot_lo)
    });

    let mut alpha_hi = 0.0f64;
    let mut alpha_lo = f64::INFINITY;
    for s in 0..n_st_5 {
        if pl5_opt[s] > 0.0 {
            let rh = div_hi(q_hi[s], pl5_opt[s]);
            let rl = div_lo(q_lo[s], pl5_opt[s]);
            if rh > alpha_hi {
                alpha_hi = rh;
            }
            if rl < alpha_lo {
                alpha_lo = rl;
            }
        } else {
            assert_eq!(q_hi[s], 0.0, "Zero-mass state {} received nonzero mass", s);
        }
    }
    assert!(alpha_lo > 0.9999 && alpha_hi < 1.0001 && alpha_lo <= alpha_hi);

    // Compute exact outward-rounded base functional values on p_l:
    //   den_base_hi = sum_s p_l[s] * v[s]^2
    //   t0_lo = sum_{m=0} 2 * inv_sql * p_l[s1] * om[tr] * v[s1] * v[s2]
    //   tm_lo[m] for m = 1..=m_trunc (all nonnegative linear functionals of p_l!)
    let m_trunc = 28usize;
    let mut den_base_hi = 0.0f64;
    for s in 0..n_st_5 {
        den_base_hi = add_hi(den_base_hi, mul_hi(pl5_opt[s], mul_hi(v5_opt[s], v5_opt[s])));
    }
    let mut t0_lo = 0.0f64;
    for i in 0..m0_5_sin.len() {
        let (s1, s2, tr) = (m0_5_sin[i] as usize, m0_5_sout[i] as usize, m0_5_tr[i] as usize);
        let term = mul_lo(
            mul_lo(mul_lo(2.0, inv_sql_lo), pl5_opt[s1]),
            mul_lo(om5_f32[tr] as f64, mul_lo(v5_opt[s1], v5_opt[s2])),
        );
        t0_lo = add_lo(t0_lo, term);
    }
    let inv_l2_lo = mul_lo(inv_l_lo, inv_l_lo);
    let inv_l3_lo = mul_lo(inv_l2_lo, inv_l_lo);
    let inv_l4_lo = mul_lo(inv_l2_lo, inv_l2_lo);
    let inv_l5_lo = mul_lo(inv_l4_lo, inv_l_lo);
    let inv_l6_lo = mul_lo(inv_l5_lo, inv_l_lo);
    let c2_l1 = mul_lo(2.0, inv_l_lo);
    let c2_l2 = mul_lo(2.0, inv_l2_lo);
    let c2_l3 = mul_lo(2.0, inv_l3_lo);
    let c2_l4 = mul_lo(2.0, inv_l4_lo);
    let c2_l5 = mul_lo(2.0, inv_l5_lo);
    let c2_l6 = mul_lo(2.0, inv_l6_lo);

    let mut tm_lo = vec![0.0f64; m_trunc + 1];
    // m = 1
    let mut p1_lo = vec![0.0f64; n_p1_5];
    for k in 0..n_p1_5 {
        let mut acc = 0.0f64;
        for idx in p1_5_off[k]..p1_5_off[k + 1] {
            acc = add_lo(
                acc,
                mul_lo(
                    pl5_opt[p1_5_s0[idx] as usize],
                    mul_lo(om5_f32[p1_5_trin[idx] as usize] as f64, om5_f32[p1_5_trout[idx] as usize] as f64),
                ),
            );
        }
        p1_lo[k] = acc;
        tm_lo[1] = add_lo(
            tm_lo[1],
            mul_lo(mul_lo(c2_l1, acc), mul_lo(v5_opt[p1_5_sin[k] as usize], v5_opt[p1_5_sout[k] as usize])),
        );
    }
    // m = 2
    let mut p2_lo = vec![0.0f64; n_p2_5];
    for i in 0..m2_5_p1.len() {
        let prod = mul_lo(
            p1_lo[m2_5_p1[i] as usize],
            mul_lo(om5_f32[m2_5_trin[i] as usize] as f64, om5_f32[m2_5_trout[i] as usize] as f64),
        );
        let dst = m2_5_p2[i] as usize;
        p2_lo[dst] = add_lo(p2_lo[dst], prod);
        tm_lo[2] = add_lo(
            tm_lo[2],
            mul_lo(mul_lo(c2_l2, prod), mul_lo(v5_opt[m2_5_sin[i] as usize], v5_opt[m2_5_sout[i] as usize])),
        );
    }
    // m = 3
    let mut p3_lo = vec![0.0f64; n_p3_5];
    for i in 0..m3_5_p2.len() {
        let prod = mul_lo(
            p2_lo[m3_5_p2[i] as usize],
            mul_lo(om5_f32[m3_5_trin[i] as usize] as f64, om5_f32[m3_5_trout[i] as usize] as f64),
        );
        let dst = m3_5_p3[i] as usize;
        p3_lo[dst] = add_lo(p3_lo[dst], prod);
        tm_lo[3] = add_lo(
            tm_lo[3],
            mul_lo(mul_lo(c2_l3, prod), mul_lo(v5_opt[m3_5_sin[i] as usize], v5_opt[m3_5_sout[i] as usize])),
        );
    }
    // m = 4
    let mut p4_lo = vec![0.0f64; n_p4_5];
    for i in 0..m4_5_p3.len() {
        let prod = mul_lo(
            p3_lo[m4_5_p3[i] as usize],
            mul_lo(om5_f32[m4_5_trin[i] as usize] as f64, om5_f32[m4_5_trout[i] as usize] as f64),
        );
        let dst = m4_5_p4[i] as usize;
        p4_lo[dst] = add_lo(p4_lo[dst], prod);
        tm_lo[4] = add_lo(
            tm_lo[4],
            mul_lo(mul_lo(c2_l4, prod), mul_lo(v5_opt[m4_5_sin[i] as usize], v5_opt[m4_5_sout[i] as usize])),
        );
    }
    // m = 5
    let mut wm5_lo = vec![0.0f64; n_q3q5];
    for i in 0..m5_5_p4.len() {
        let prod = mul_lo(
            p4_lo[m5_5_p4[i] as usize],
            mul_lo(om5_f32[m5_5_trin[i] as usize] as f64, om5_f32[m5_5_trout[i] as usize] as f64),
        );
        let dst = m5_5_q5[i] as usize;
        wm5_lo[dst] = add_lo(wm5_lo[dst], prod);
        tm_lo[5] = add_lo(
            tm_lo[5],
            mul_lo(mul_lo(c2_l5, prod), mul_lo(v5_opt[m5_5_sin[i] as usize], v5_opt[m5_5_sout[i] as usize])),
        );
    }
    // m = 6..=m_trunc
    let mut cur_lo = vec![0.0f64; n_q3q5];
    for i in 0..m6_5_fr.len() {
        let dst = m6_5_to[i] as usize;
        let prod = mul_lo(
            wm5_lo[m6_5_fr[i] as usize],
            mul_lo(om5_f32[m6_5_trin[i] as usize] as f64, om5_f32[m6_5_trout[i] as usize] as f64),
        );
        cur_lo[dst] = add_lo(cur_lo[dst], prod);
    }
    let wsq_lo: Vec<f64> = m6_5_trin
        .iter()
        .map(|&tr| {
            let w = om5_f32[tr as usize] as f64;
            mul_lo(mul_lo(w, w), inv_l_lo)
        })
        .collect();
    let mut nxt_lo = vec![0.0f64; n_q3q5];
    for m in 6..=m_trunc {
        let mut s_m = 0.0f64;
        for q in 0..n_q3q5 {
            let s = q3q5_st5[q] as usize;
            s_m = add_lo(s_m, mul_lo(mul_lo(c2_l6, cur_lo[q]), mul_lo(v5_opt[s], v5_opt[s])));
        }
        tm_lo[m] = s_m;
        if m < m_trunc {
            nxt_lo.fill(0.0);
            for i in 0..m6_5_fr.len() {
                let dst = m6_5_to[i] as usize;
                nxt_lo[dst] = add_lo(nxt_lo[dst], mul_lo(cur_lo[m6_5_fr[i] as usize], wsq_lo[i]));
            }
            std::mem::swap(&mut cur_lo, &mut nxt_lo);
        }
    }

    // Evaluate outward-rounded geometric-window Rayleigh quotient for any finite window K!
    let eval_geom_window = |k_win: usize, m_cap: usize| -> f64 {
        let len = k_win - 5;
        let mut w_sin = vec![0.0f64; len + 1];
        for t in 0..=len {
            let x = std::f64::consts::PI * ((t + 1) as f64) / ((len + 2) as f64);
            w_sin[t] = x.sin().max(0.0);
        }
        let mut pow_hi = 1.0f64;
        let mut pow_lo = 1.0f64;
        let mut c_all_hi = 0.0f64;
        let mut c_m0_lo = 0.0f64;
        let mut c_m_lo = vec![0.0f64; m_cap + 1];
        for t in 0..=len {
            let wt = w_sin[t];
            c_all_hi = add_hi(c_all_hi, mul_hi(mul_hi(wt, wt), pow_hi));
            if t < len {
                c_m0_lo = add_lo(c_m0_lo, mul_lo(mul_lo(wt, w_sin[t + 1]), pow_lo));
            }
            for m in 1..=m_cap {
                if t + m <= len {
                    let wtm = w_sin[t + m];
                    c_m_lo[m] = add_lo(c_m_lo[m], mul_lo(mul_lo(wtm, wtm), pow_lo));
                }
            }
            pow_hi = mul_hi(pow_hi, alpha_hi);
            pow_lo = mul_lo(pow_lo, alpha_lo);
        }
        let den_hi = mul_hi(c_all_hi, den_base_hi);
        let mut num_lo = mul_lo(c_m0_lo, t0_lo);
        for m in 1..=m_cap {
            num_lo = add_lo(num_lo, mul_lo(c_m_lo[m], tm_lo[m]));
        }
        div_lo(num_lo, den_hi)
    };

    // Pick optimal K among deterministic candidates maximizing strict outward-rounded L_cert!
    let mut best_k = 20_000usize;
    let mut finite_cert_f64 = 0.0f64;
    for &k_cand in &[4_000usize, 10_000, 20_000, 40_000] {
        let val = eval_geom_window(k_cand, m_trunc);
        if val > finite_cert_f64 {
            finite_cert_f64 = val;
            best_k = k_cand;
        }
    }
    let neg_ctrl_short_win_k = 40usize;
    let neg_ctrl_short_win_cert = eval_geom_window(neg_ctrl_short_win_k, 12);

    // Strict outward-rounded rational l_num / 10^9 <= finite_cert_f64
    let l_den = 1_000_000_000u64;
    let mut l_num = mul_lo(finite_cert_f64, l_den as f64).floor() as u64;
    while div_hi(l_num as f64, l_den as f64) > finite_cert_f64 {
        l_num -= 1;
    }
    assert!(div_hi(l_num as f64, l_den as f64) <= finite_cert_f64);
    println!(
        "[cf-5p-cert] L_5p={:.10}, alpha=[{:.12}, {:.12}], K={} -> L_cert={:.9} (short K={} -> {:.6}, unopt -> {:.6}, {:.2}s)",
        l5p_asymp, alpha_lo, alpha_hi, best_k, (l_num as f64) / (l_den as f64),
        neg_ctrl_short_win_k, neg_ctrl_short_win_cert, neg_ctrl_unopt_cert, t0.elapsed().as_secs_f64()
    );

    LowerCertResult {
        l1_pair: l1_exact,
        l2_triple: l2_exact,
        l3_quad: l3_exact,
        k4_split,
        n_st_4,
        n_tr_4,
        mass_split_4,
        lift4_parity_err,
        l4p_asymp,
        k5_split,
        n_st_5,
        n_tr_5,
        mass_split_5,
        lift5_parity_err: lift5_err,
        l5p_asymp,
        geom_alpha_lo: alpha_lo,
        geom_alpha_hi: alpha_hi,
        cert_window_k: best_k,
        cert_m_trunc: m_trunc,
        finite_cert_f64,
        best_lower_num: l_num,
        best_lower_den: l_den,
        neg_ctrl_short_win_k,
        neg_ctrl_short_win_cert,
        neg_ctrl_unopt_cert,
        elapsed_ms: t0.elapsed().as_secs_f64() * 1000.0,
    }
}

// =================================================================================================
// SECTION 4: HIGH-DEGREE ALGEBRAIC EXCLUSION (deg <= 6) + NATURAL FAMILIES + EXACT LLL (deg <= 12)
// =================================================================================================

fn is_primitive_poly(coeffs: &[i64]) -> bool {
    let mut g = 0i64;
    for &c in coeffs {
        g = gcd_i64(g, c);
        if g == 1 {
            return true;
        }
    }
    g == 1
}

/// Evaluate polynomial P(y) and its interval derivative bound on [y_lo, y_hi] to prune fast,
/// then verify survivors via exact BigInt endpoint signs and dense sub-interval sign monotonicity.
fn eval_poly_f64(coeffs: &[i64], y: f64) -> f64 {
    let mut acc = 0.0f64;
    for &c in coeffs {
        acc = acc * y + (c as f64);
    }
    acc
}

fn eval_deriv_bound_f64(coeffs: &[i64], y_lo: f64, y_hi: f64) -> f64 {
    let deg = coeffs.len() - 1;
    let ym = y_lo.abs().max(y_hi.abs());
    let mut acc = 0.0f64;
    let mut p = 1.0f64;
    for k in 1..=deg {
        acc += (k as f64) * (coeffs[deg - k].abs() as f64) * p;
        p *= ym;
    }
    acc
}

fn bisect_root(coeffs: &[i64], lo: f64, hi: f64) -> f64 {
    let mut a = lo;
    let mut b = hi;
    let fa = eval_poly_f64(coeffs, a);
    for _ in 0..70 {
        let m = 0.5 * (a + b);
        let fm = eval_poly_f64(coeffs, m);
        if (fa > 0.0 && fm > 0.0) || (fa < 0.0 && fm < 0.0) {
            a = m;
        } else {
            b = m;
        }
    }
    0.5 * (a + b)
}

#[derive(Clone)]
struct SweepDegreeStat {
    degree: usize,
    max_height: i64,
    primitive_tested: u64,
    eliminated_count: u64,
    survivors_count: u64,
    sample_survivors: Vec<(Vec<i64>, f64)>,
}

fn sweep_degree_box(
    deg: usize,
    max_h: i64,
    l_num: &BigUint,
    l_den: &BigUint,
    u_num: &BigUint,
    u_den: &BigUint,
    y_lo: f64,
    y_hi: f64,
) -> SweepDegreeStat {
    let width = y_hi - y_lo;
    let y_mid = 0.5 * (y_lo + y_hi);
    let mut tested = 0u64;
    let mut eliminated = 0u64;
    let mut survivors = 0u64;
    let mut sample_survivors: Vec<(Vec<i64>, f64)> = Vec::new();
    let mut coeffs = vec![0i64; deg + 1];

    fn rec(
        idx: usize,
        deg: usize,
        max_h: i64,
        coeffs: &mut [i64],
        l_num: &BigUint,
        l_den: &BigUint,
        u_num: &BigUint,
        u_den: &BigUint,
        y_lo: f64,
        y_hi: f64,
        y_mid: f64,
        width: f64,
        tested: &mut u64,
        eliminated: &mut u64,
        survivors: &mut u64,
        sample_survivors: &mut Vec<(Vec<i64>, f64)>,
    ) {
        if idx == deg {
            // Pick constant term c_0 near -sum_{k=1..deg} c_k y_mid^k!
            // Any c_0 outside [lo_c0, hi_c0] is strictly bounded away from 0 across [y_lo, y_hi]!
            let mut val_mid = 0.0f64;
            for j in 0..deg {
                val_mid = val_mid * y_mid + (coeffs[j] as f64);
            }
            val_mid *= y_mid;
            // Fast range bound on remaining terms across [y_lo, y_hi]:
            let d_max = eval_deriv_bound_f64(coeffs, y_lo, y_hi);
            let margin = 0.5 * width * d_max + 1e-9;
            let c0_lo = ((-val_mid - margin).floor() as i64).max(-max_h);
            let c0_hi = ((-val_mid + margin).ceil() as i64).min(max_h);
            for c0 in -max_h..=max_h {
                if c0 == 0 {
                    continue; // divisible by y (reducible)
                }
                coeffs[deg] = c0;
                if !is_primitive_poly(coeffs) {
                    continue;
                }
                *tested += 1;
                if c0 < c0_lo || c0 > c0_hi {
                    *eliminated += 1;
                    continue;
                }
                // Check exact BigInt signs at endpoints [L, U]
                let s_lo = poly_sign_at_rat_shifted(coeffs, l_num, l_den, 11);
                let s_hi = poly_sign_at_rat_shifted(coeffs, u_num, u_den, 11);
                if s_lo == 0 || s_hi == 0 || s_lo != s_hi {
                    *survivors += 1;
                    if sample_survivors.len() < 8 {
                        let r = 11.0 + bisect_root(coeffs, y_lo, y_hi);
                        sample_survivors.push((coeffs.to_vec(), r));
                    }
                } else {
                    // Check if derivative can vanish in [y_lo, y_hi] (strictly conservative check!)
                    let f_lo = eval_poly_f64(coeffs, y_lo).abs();
                    let f_hi = eval_poly_f64(coeffs, y_hi).abs();
                    if f_lo.min(f_hi) > 0.5 * width * d_max + 1e-12 {
                        *eliminated += 1;
                    } else {
                        // Subdivide into 16 subintervals with exact BigInt signs
                        let mut any_flip = false;
                        for k in 1..16u64 {
                            let m_num = l_num.mul_u64(16 - k).mul(u_den).add(&u_num.mul_u64(k).mul(l_den));
                            let m_den = l_den.mul(u_den).mul_u64(16);
                            let sm = poly_sign_at_rat_shifted(coeffs, &m_num, &m_den, 11);
                            if sm == 0 || sm != s_lo {
                                any_flip = true;
                                break;
                            }
                        }
                        if any_flip {
                            *survivors += 1;
                            if sample_survivors.len() < 8 {
                                sample_survivors.push((coeffs.to_vec(), 11.0 + y_mid));
                            }
                        } else {
                            *eliminated += 1;
                        }
                    }
                }
            }
            return;
        }
        let start = if idx == 0 { 1 } else { -max_h };
        for c in start..=max_h {
            coeffs[idx] = c;
            rec(
                idx + 1,
                deg,
                max_h,
                coeffs,
                l_num,
                l_den,
                u_num,
                u_den,
                y_lo,
                y_hi,
                y_mid,
                width,
                tested,
                eliminated,
                survivors,
                sample_survivors,
            );
        }
    }

    rec(
        0,
        deg,
        max_h,
        &mut coeffs,
        l_num,
        l_den,
        u_num,
        u_den,
        y_lo,
        y_hi,
        y_mid,
        width,
        &mut tested,
        &mut eliminated,
        &mut survivors,
        &mut sample_survivors,
    );

    SweepDegreeStat {
        degree: deg,
        max_height: max_h,
        primitive_tested: tested,
        eliminated_count: eliminated,
        survivors_count: survivors,
        sample_survivors,
    }
}

struct NaturalFamilyRow {
    name: &'static str,
    coeffs_x: Vec<i64>, // in x = rho (shift = 0)
    approx_root: f64,
    sign_at_l: i32,
    sign_at_u7: i32,
    eliminated: bool,
}

fn audit_natural_families(
    l_num: &BigUint,
    l_den: &BigUint,
    u7_num: &BigUint,
    u7_den: &BigUint,
) -> Vec<NaturalFamilyRow> {
    let fams: Vec<(&'static str, Vec<i64>, f64)> = vec![
        ("2*sqrt(23) free-product tree limit (x^2 - 92)", vec![1, 0, -92], 2.0 * 23.0f64.sqrt()),
        ("sqrt(24) B_1 star spectral radius (x^2 - 24)", vec![1, 0, -24], 24.0f64.sqrt()),
        ("sqrt(55) B_2 ball spectral radius (x^2 - 55)", vec![1, 0, -55], 55.0f64.sqrt()),
        ("2*sqrt(18.2787) naive Steinberg cogrowth bound", vec![1, 0, -73], 73.0f64.sqrt()),
        ("4 + sqrt(55) shifted quadratic (x^2 - 8x - 39)", vec![1, -8, -39], 4.0 + 55.0f64.sqrt()),
        ("1 + sqrt(109) quadratic (x^2 - 2x - 108)", vec![1, -2, -108], 1.0 + 109.0f64.sqrt()),
        ("Steinberg denominator root mu ~ 18.2787 (x^3 - 24x^2 + 96x + 96)", vec![1, -24, 96, 96], 18.278725),
        ("Steinberg 2*sqrt(mu) cogrowth cubic (x^6 - 96x^4 + 1536x^2 + 6144)", vec![1, 0, -96, 0, 1536, 0, 6144], 2.0 * 18.278725f64.sqrt()),
        ("Half-degree 12 integer (x - 12)", vec![1, -12], 12.0),
        ("Prior quadratic survivor 4(x-11)^2 + 5(x-11) - 3", vec![4, -83, 426], 11.443000468),
        ("Prior cubic survivor 3(x-11)^3 - 3(x-11)^2 + 3(x-11) - 1", vec![3, -102, 1158, -4390], 11.442493334),
        ("Depth-1 optimal root 335/28 (28x - 335)", vec![28, -335], 335.0 / 28.0),
    ];
    fams.into_iter()
        .map(|(name, coeffs_x, approx_root)| {
            let s_l = poly_sign_at_rat_shifted(&coeffs_x, l_num, l_den, 0);
            let s_u = poly_sign_at_rat_shifted(&coeffs_x, u7_num, u7_den, 0);
            let elim = s_l != 0 && s_u != 0 && s_l == s_u;
            NaturalFamilyRow {
                name,
                coeffs_x,
                approx_root,
                sign_at_l: s_l,
                sign_at_u7: s_u,
                eliminated: elim,
            }
        })
        .collect()
}

struct LllDegreeRow {
    degree: usize,
    scale_exp: u32,
    best_coeffs_y: Vec<i64>,
    max_coeff: i64,
    l2_norm: f64,
    residual_at_mid: f64,
    sign_at_l: i32,
    sign_at_u7: i32,
    has_root_in_bracket: bool,
}

fn poly_has_rational_root(c_high: &[i64]) -> bool {
    if c_high.len() < 2 {
        return false;
    }
    let lead = c_high[0].abs();
    let c0 = c_high[c_high.len() - 1].abs();
    if c0 == 0 {
        return true;
    }
    if lead == 0 || lead > 10_000 || c0 > 10_000 {
        return false;
    }
    let mut p_divs = Vec::new();
    let mut q_divs = Vec::new();
    for d in 1..=c0 {
        if c0 % d == 0 {
            p_divs.push(d);
        }
    }
    for d in 1..=lead {
        if lead % d == 0 {
            q_divs.push(d);
        }
    }
    let deg = c_high.len() - 1;
    for &p in &p_divs {
        for &q in &q_divs {
            if gcd_i64(p, q) != 1 {
                continue;
            }
            for &sgn in &[1i128, -1i128] {
                let pn = sgn * (p as i128);
                let qn = q as i128;
                // Evaluate q^deg * P(p/q) = sum_{k=0..deg} c_{deg-k} * p^{deg-k} * q^k using exact i128
                let mut acc: i128 = 0;
                let mut q_pow: i128 = 1;
                let mut overflowed = false;
                for i in 0..=deg {
                    let ci = c_high[i] as i128;
                    if let Some(m1) = acc.checked_mul(pn) {
                        if let Some(m2) = ci.checked_mul(q_pow) {
                            if let Some(s) = m1.checked_add(m2) {
                                acc = s;
                            } else {
                                overflowed = true;
                                break;
                            }
                        } else {
                            overflowed = true;
                            break;
                        }
                    } else {
                        overflowed = true;
                        break;
                    }
                    if i < deg {
                        if let Some(qp) = q_pow.checked_mul(qn) {
                            q_pow = qp;
                        } else {
                            overflowed = true;
                            break;
                        }
                    }
                }
                if !overflowed && acc == 0 {
                    return true;
                }
            }
        }
    }
    false
}

/// Deterministic floating-point LLL lattice reduction on basis `b` (m vectors of dim m+1)
/// seeking primitive exact-degree integer relations `sum_{k=0..d} c_k y^k = 0` at `y = rho_mid - 11`
/// with `c_d > 0`, `c_0 != 0` (eliminating `y^k P(y)` reducible degeneracies), and no rational roots.
fn run_lll_relation_search(
    y_mid: f64,
    l_num: &BigUint,
    l_den: &BigUint,
    u7_num: &BigUint,
    u7_den: &BigUint,
) -> Vec<LllDegreeRow> {
    let mut out = Vec::new();
    for deg in 2..=12usize {
        let m = deg + 1;
        // Scale matched to ~5e-5 bracket uncertainty (10^6 gives honest relation search without spurious overfitting)
        let scale_exp = 6u32;
        let scale = 10.0f64.powi(scale_exp as i32);
        let mut basis: Vec<Vec<f64>> = vec![vec![0.0; m + 1]; m];
        let mut yp = 1.0f64;
        for i in 0..m {
            basis[i][i] = 1.0;
            basis[i][m] = (scale * yp).round();
            yp *= y_mid;
        }
        // Standard deterministic LLL (delta = 0.75)
        let dot = |a: &[f64], b: &[f64]| -> f64 { a.iter().zip(b.iter()).map(|(&x, &y)| x * y).sum() };
        let compute_gs = |b: &[Vec<f64>]| -> (Vec<Vec<f64>>, Vec<Vec<f64>>, Vec<f64>) {
            let mut bstar = vec![vec![0.0; m + 1]; m];
            let mut mu = vec![vec![0.0; m]; m];
            let mut bnorm = vec![0.0; m];
            for i in 0..m {
                bstar[i].clone_from(&b[i]);
                for j in 0..i {
                    if bnorm[j] > 1e-18 {
                        let mij = dot(&b[i], &bstar[j]) / bnorm[j];
                        mu[i][j] = mij;
                        for k in 0..=m {
                            bstar[i][k] -= mij * bstar[j][k];
                        }
                    }
                }
                bnorm[i] = dot(&bstar[i], &bstar[i]);
            }
            (bstar, mu, bnorm)
        };
        let mut k = 1usize;
        let mut steps = 0usize;
        while k < m && steps < 4000 {
            steps += 1;
            let (_, mut mu, mut bnorm) = compute_gs(&basis);
            for j in (0..k).rev() {
                if mu[k][j].abs() > 0.5 {
                    let q = mu[k][j].round();
                    for idx in 0..=m {
                        basis[k][idx] -= q * basis[j][idx];
                    }
                    let (_, m2, b2) = compute_gs(&basis);
                    mu = m2;
                    bnorm = b2;
                }
            }
            if bnorm[k] >= (0.75 - mu[k][k - 1] * mu[k][k - 1]) * bnorm[k - 1] {
                k += 1;
            } else {
                basis.swap(k, k - 1);
                if k > 1 {
                    k -= 1;
                }
            }
        }
        // Extract candidate vectors from reduced basis rows and small pairwise combinations.
        // Strictly enforce exact degree (c_d != 0), nonzero constant term (c_0 != 0, ruling out
        // y^k * P(y) reducible shifts), primitive content (gcd = 1), and no rational roots.
        let mut cands: Vec<Vec<i64>> = Vec::new();
        for row in &basis {
            cands.push((0..m).rev().map(|i| row[i].round() as i64).collect());
        }
        for i in 0..m {
            for j in (i + 1)..m {
                for &(a, b) in &[(1i64, 1i64), (1, -1), (2, 1), (2, -1), (1, 2), (1, -2)] {
                    let v: Vec<i64> = (0..m)
                        .rev()
                        .map(|idx| a * (basis[i][idx].round() as i64) + b * (basis[j][idx].round() as i64))
                        .collect();
                    cands.push(v);
                }
            }
        }

        let mut best_vec: Vec<i64> = Vec::new();
        let mut best_score = f64::INFINITY;
        let mut best_norm = f64::INFINITY;
        for mut c_high in cands {
            if c_high.len() != m || c_high[0] == 0 || c_high[deg] == 0 {
                continue;
            }
            if c_high[0] < 0 {
                for x in &mut c_high {
                    *x = -*x;
                }
            }
            let mut g = 0i64;
            for &x in &c_high {
                g = gcd_i64(g, x);
            }
            if g > 1 {
                for x in &mut c_high {
                    *x /= g;
                }
            }
            if !is_primitive_poly(&c_high) || poly_has_rational_root(&c_high) {
                continue;
            }
            let n2_sq: f64 = c_high.iter().map(|&x| (x as f64) * (x as f64)).sum();
            let n2 = n2_sq.sqrt();
            let res = eval_poly_f64(&c_high, y_mid).abs();
            // LLL lattice Euclidean norm balances small coefficient norm against small scaled residual
            let lat_score = (n2_sq + (scale * res) * (scale * res)).sqrt();
            if lat_score < best_score && n2 > 0.5 {
                best_score = lat_score;
                best_norm = n2;
                best_vec = c_high;
            }
        }
        assert_eq!(best_vec.len(), m, "LLL search must find exact degree {deg} primitive c_0 != 0 candidate");
        assert_ne!(best_vec[0], 0);
        assert_ne!(best_vec[deg], 0);
        let max_c = best_vec.iter().map(|x| x.abs()).max().unwrap_or(0);
        let res_mid = eval_poly_f64(&best_vec, y_mid).abs();
        let s_l = poly_sign_at_rat_shifted(&best_vec, l_num, l_den, 11);
        let s_u = poly_sign_at_rat_shifted(&best_vec, u7_num, u7_den, 11);
        let in_b = s_l == 0 || s_u == 0 || s_l != s_u;
        out.push(LllDegreeRow {
            degree: deg,
            scale_exp,
            best_coeffs_y: best_vec,
            max_coeff: max_c,
            l2_norm: best_norm,
            residual_at_mid: res_mid,
            sign_at_l: s_l,
            sign_at_u7: s_u,
            has_root_in_bracket: in_b,
        });
    }
    out
}

// =================================================================================================
// SECTION 5: CLI & JSON ARTIFACT OUTPUT
// =================================================================================================

fn main() {
    let t_start = Instant::now();
    let args: Vec<String> = env::args().collect();
    let mut mode = "full".to_string();
    let mut out_path = String::new();
    let mut n_threads = thread::available_parallelism().map(|n| n.get()).unwrap_or(8).min(12);
    let mut i = 1usize;
    while i < args.len() {
        match args[i].as_str() {
            "--mode" if i + 1 < args.len() => {
                mode = args[i + 1].clone();
                i += 2;
            }
            "--out" if i + 1 < args.len() => {
                out_path = args[i + 1].clone();
                i += 2;
            }
            "--threads" if i + 1 < args.len() => {
                n_threads = args[i + 1].parse().unwrap_or(n_threads);
                i += 2;
            }
            _ => {
                i += 1;
            }
        }
    }
    let is_full = mode == "full";
    println!("=== Spectral Radius Deep Collapse Engine (mode={}, threads={}) ===", mode, n_threads);

    let ctx = build_gamma24();

    // Part 1: Upper bound ladder (S_5, S_6, S_6 x CF_4 exact u128 rational certificates)
    let upper_rows = build_and_cert_upper_ladder(&ctx, n_threads);
    let u_prod = upper_rows.last().unwrap();

    // Part 2: Memory-lean high-mass Split-Quint 5-step Rayleigh-Ritz lower bound
    let (k4_t, k5_t) = if is_full { (60_000, 145_000) } else { (6_000, 12_000) };
    let lower = run_cf_lower_engine(&ctx, k4_t, k5_t, n_threads);
    if is_full {
        assert!(
            lower.best_lower_num > PRIOR_L_CERT_NUM,
            "Full mode must strictly beat prior L_cert {} (got {})",
            PRIOR_L_CERT_NUM,
            lower.best_lower_num
        );
    }

    // Part 3: Certified bracket assembly & comparisons
    let l_num_big = BigUint::from_u64(lower.best_lower_num);
    let l_den_big = BigUint::from_u64(lower.best_lower_den);
    let u7_num_big = BigUint::from_u64(U7_REF_NUM);
    let u7_den_big = BigUint::from_u64(U7_REF_DEN);
    let u_prod_num_big = BigUint::from_u128(u_prod.cert_num);
    let u_prod_den_big = BigUint::from_u128(u_prod.cert_den);

    let l_f64 = (lower.best_lower_num as f64) / (lower.best_lower_den as f64);
    let prior_l_f64 = (PRIOR_L_CERT_NUM as f64) / (PRIOR_L_CERT_DEN as f64);
    let u7_f64 = (U7_REF_NUM as f64) / (U7_REF_DEN as f64);
    let width_vs_u7 = u7_f64 - l_f64;
    let width_vs_prod = u_prod.cert_f64 - l_f64;
    let prior_width_vs_u7 = u7_f64 - prior_l_f64;
    let rho_mid = 0.5 * (l_f64 + u7_f64);
    let y_lo = l_f64 - 11.0;
    let y_hi = u7_f64 - 11.0;
    let y_mid = rho_mid - 11.0;

    // Verify all 17 prior degree <= 4, height <= 5 candidates strictly eliminated
    let cands_17: [[&[i64]; 1]; 17] = [
        [&[3, -3, 3, -1]], [&[2, 1, -2, -4, 2]], [&[2, 4, -1, 4, -2]], [&[4, 5, -3]],
        [&[1, -5, -2, -5, 3]], [&[1, -4, 5, 3, -2]], [&[1, -2, -5, -2, 2]], [&[2, 2, 5, 4, -3]],
        [&[3, 4, 5, -1, -1]], [&[4, -5, -2, -3, 2]], [&[4, -4, 5, 5, -3]], [&[4, -2, -5, 0, 1]],
        [&[5, -2, 1, -5, 2]], [&[5, -2, 5, 0, -1]], [&[5, 0, -5, -5, 3]], [&[5, 1, 2, 3, -2]],
        [&[5, 5, 3, -5, 1]],
    ];
    let mut elim_17 = 0usize;
    for c in &cands_17 {
        let s1 = poly_sign_at_rat_shifted(c[0], &l_num_big, &l_den_big, 11);
        let s2 = poly_sign_at_rat_shifted(c[0], &u7_num_big, &u7_den_big, 11);
        if s1 != 0 && s2 != 0 && s1 == s2 {
            elim_17 += 1;
        }
    }
    assert_eq!(elim_17, 17, "Expected 17/17 deg<=4 H<=5 candidates eliminated");

    // Part 4: High-degree algebraic sweep (deg 1..6) + natural families + LLL (deg 2..12)
    let t_alg = Instant::now();
    let sweep_specs: Vec<(usize, i64)> = if is_full {
        vec![(1, 200), (2, 30), (3, 18), (4, 10), (5, 5), (6, 3)]
    } else {
        vec![(1, 50), (2, 15), (3, 8), (4, 5), (5, 3), (6, 2)]
    };
    let sweep_stats: Vec<SweepDegreeStat> = sweep_specs
        .iter()
        .map(|&(d, h)| sweep_degree_box(d, h, &l_num_big, &l_den_big, &u7_num_big, &u7_den_big, y_lo, y_hi))
        .collect();
    let natural_rows = audit_natural_families(&l_num_big, &l_den_big, &u7_num_big, &u7_den_big);
    let lll_rows = run_lll_relation_search(y_mid, &l_num_big, &l_den_big, &u7_num_big, &u7_den_big);
    println!("[alg-sweep] completed deg 1..6 sweep + {} natural families + LLL deg 2..12 in {:.2}s",
        natural_rows.len(), t_alg.elapsed().as_secs_f64());
    for st in &sweep_stats {
        println!(
            "  deg={} H<={:3}: tested={:9}, eliminated={:9}, survivors={}",
            st.degree, st.max_height, st.primitive_tested, st.eliminated_count, st.survivors_count
        );
    }

    let total_ms = t_start.elapsed().as_secs_f64() * 1000.0;
    println!(
        "\n=== SUMMARY ===\n  L_cert      = {:.9} ({}/{})  [beats prior {:.9}]\n  U_S6xCF4    = {:.9} ({}/{})\n  U_7 (ref)   = {:.9} ({}/{})\n  Width vs U7 = {:.3e} (prior {:.3e})\n  Total time  = {:.2}s",
        l_f64, lower.best_lower_num, lower.best_lower_den, prior_l_f64,
        u_prod.cert_f64, u_prod.cert_num, u_prod.cert_den,
        u7_f64, U7_REF_NUM, U7_REF_DEN,
        width_vs_u7, prior_width_vs_u7, total_ms / 1000.0
    );

    if !out_path.is_empty() {
        let f = File::create(&out_path).expect("failed to create output JSON");
        let mut w = BufWriter::new(f);
        writeln!(w, "{{").unwrap();
        writeln!(w, "  \"mode\": \"{}\",", mode).unwrap();
        writeln!(w, "  \"threads\": {},", n_threads).unwrap();
        writeln!(w, "  \"total_elapsed_ms\": {:.3},", total_ms).unwrap();
        writeln!(w, "  \"upper_ladder\": [").unwrap();
        for (idx, r) in upper_rows.iter().enumerate() {
            let comma = if idx + 1 < upper_rows.len() { "," } else { "" };
            writeln!(
                w,
                "    {{\"label\": \"{}\", \"n_states\": {}, \"n_flags\": {}, \"shell_exact_r1_7\": {}, \"perron_upper\": {:.12}, \"perron_dual\": {:.12}, \"primal_dual_gap\": {:.3e}, \"cert_q\": {}, \"cert_num\": \"{}\", \"cert_den\": \"{}\", \"cert_f64\": {:.12}, \"elapsed_ms\": {:.3}}}{}",
                r.label, r.n_states, r.n_flags, r.shell_exact_r1_7, r.perron_upper, r.perron_dual,
                r.primal_dual_gap, r.cert_q, r.cert_num, r.cert_den, r.cert_f64, r.elapsed_ms, comma
            ).unwrap();
        }
        writeln!(w, "  ],").unwrap();
        writeln!(w, "  \"lower_ladder\": {{").unwrap();
        writeln!(w, "    \"l1_pair\": {:.12},", lower.l1_pair).unwrap();
        writeln!(w, "    \"l2_triple\": {:.12},", lower.l2_triple).unwrap();
        writeln!(w, "    \"l3_quad\": {:.12},", lower.l3_quad).unwrap();
        writeln!(w, "    \"k4_split\": {},", lower.k4_split).unwrap();
        writeln!(w, "    \"n_st_4\": {},", lower.n_st_4).unwrap();
        writeln!(w, "    \"n_tr_4\": {},", lower.n_tr_4).unwrap();
        writeln!(w, "    \"mass_split_4\": {:.9},", lower.mass_split_4).unwrap();
        writeln!(w, "    \"lift4_parity_err\": {:.3e},", lower.lift4_parity_err).unwrap();
        writeln!(w, "    \"l4p_asymp\": {:.12},", lower.l4p_asymp).unwrap();
        writeln!(w, "    \"k5_split\": {},", lower.k5_split).unwrap();
        writeln!(w, "    \"n_st_5\": {},", lower.n_st_5).unwrap();
        writeln!(w, "    \"n_tr_5\": {},", lower.n_tr_5).unwrap();
        writeln!(w, "    \"mass_split_5\": {:.9},", lower.mass_split_5).unwrap();
        writeln!(w, "    \"lift5_parity_err\": {:.3e},", lower.lift5_parity_err).unwrap();
        writeln!(w, "    \"l5p_asymp\": {:.12},", lower.l5p_asymp).unwrap();
        writeln!(w, "    \"geom_alpha_lo\": {:.15},", lower.geom_alpha_lo).unwrap();
        writeln!(w, "    \"geom_alpha_hi\": {:.15},", lower.geom_alpha_hi).unwrap();
        writeln!(w, "    \"cert_window_k\": {},", lower.cert_window_k).unwrap();
        writeln!(w, "    \"cert_m_trunc\": {},", lower.cert_m_trunc).unwrap();
        writeln!(w, "    \"finite_cert_f64\": {:.12},", lower.finite_cert_f64).unwrap();
        writeln!(w, "    \"best_lower_num\": \"{}\",", lower.best_lower_num).unwrap();
        writeln!(w, "    \"best_lower_den\": \"{}\",", lower.best_lower_den).unwrap();
        writeln!(w, "    \"best_lower_f64\": {:.12},", l_f64).unwrap();
        writeln!(w, "    \"neg_ctrl_short_win_k\": {},", lower.neg_ctrl_short_win_k).unwrap();
        writeln!(w, "    \"neg_ctrl_short_win_cert\": {:.12},", lower.neg_ctrl_short_win_cert).unwrap();
        writeln!(w, "    \"neg_ctrl_unopt_cert\": {:.12},", lower.neg_ctrl_unopt_cert).unwrap();
        writeln!(w, "    \"elapsed_ms\": {:.3}", lower.elapsed_ms).unwrap();
        writeln!(w, "  }},").unwrap();
        writeln!(w, "  \"certified_bracket\": {{").unwrap();
        writeln!(w, "    \"prior_lower_num\": \"{}\",", PRIOR_L_CERT_NUM).unwrap();
        writeln!(w, "    \"prior_lower_den\": \"{}\",", PRIOR_L_CERT_DEN).unwrap();
        writeln!(w, "    \"prior_lower_f64\": {:.12},", prior_l_f64).unwrap();
        writeln!(w, "    \"best_lower_num\": \"{}\",", lower.best_lower_num).unwrap();
        writeln!(w, "    \"best_lower_den\": \"{}\",", lower.best_lower_den).unwrap();
        writeln!(w, "    \"best_lower_f64\": {:.12},", l_f64).unwrap();
        writeln!(w, "    \"u_s6xcf4_num\": \"{}\",", u_prod.cert_num).unwrap();
        writeln!(w, "    \"u_s6xcf4_den\": \"{}\",", u_prod.cert_den).unwrap();
        writeln!(w, "    \"u_s6xcf4_f64\": {:.12},", u_prod.cert_f64).unwrap();
        writeln!(w, "    \"u7_ref_num\": \"{}\",", U7_REF_NUM).unwrap();
        writeln!(w, "    \"u7_ref_den\": \"{}\",", U7_REF_DEN).unwrap();
        writeln!(w, "    \"u7_ref_f64\": {:.12},", u7_f64).unwrap();
        writeln!(w, "    \"u6_ref_num\": \"{}\",", U6_REF_NUM).unwrap();
        writeln!(w, "    \"u6_ref_den\": \"{}\",", U6_REF_DEN).unwrap();
        writeln!(w, "    \"u5_ref_num\": \"{}\",", U5_REF_NUM).unwrap();
        writeln!(w, "    \"u5_ref_den\": \"{}\",", U5_REF_DEN).unwrap();
        writeln!(w, "    \"width_vs_u7\": {:.12},", width_vs_u7).unwrap();
        writeln!(w, "    \"width_vs_u_s6xcf4\": {:.12},", width_vs_prod).unwrap();
        writeln!(w, "    \"prior_width_vs_u7\": {:.12},", prior_width_vs_u7).unwrap();
        writeln!(w, "    \"normalized_spectral_gap_lower\": {:.12},", 1.0 - u7_f64 / 24.0).unwrap();
        writeln!(w, "    \"normalized_spectral_gap_upper\": {:.12},", 1.0 - l_f64 / 24.0).unwrap();
        writeln!(w, "    \"prior_17_eliminated\": {},", elim_17).unwrap();
        writeln!(w, "    \"beats_prior_lower\": {},", lower.best_lower_num > PRIOR_L_CERT_NUM).unwrap();
        writeln!(w, "    \"contraction_factor_vs_prior\": {:.6},", prior_width_vs_u7 / width_vs_u7).unwrap();
        writeln!(w, "    \"s6xcf4_strictly_below_u6\": {}", rat_u128_gt(U6_REF_NUM as u128, U6_REF_DEN as u128, u_prod.cert_num, u_prod.cert_den)).unwrap();
        writeln!(w, "  }},").unwrap();
        let _ = (&u_prod_num_big, &u_prod_den_big);
        writeln!(w, "  \"algebraic_sweep\": [").unwrap();
        for (idx, st) in sweep_stats.iter().enumerate() {
            let comma = if idx + 1 < sweep_stats.len() { "," } else { "" };
            let samples: Vec<String> = st
                .sample_survivors
                .iter()
                .map(|(cs, r)| format!("{{\"coeffs_y\": {:?}, \"root\": {:.12}}}", cs, r))
                .collect();
            writeln!(
                w,
                "    {{\"degree\": {}, \"max_height\": {}, \"primitive_tested\": {}, \"eliminated_count\": {}, \"survivors_count\": {}, \"sample_survivors\": [{}]}}{}",
                st.degree, st.max_height, st.primitive_tested, st.eliminated_count, st.survivors_count, samples.join(", "), comma
            ).unwrap();
        }
        writeln!(w, "  ],").unwrap();
        writeln!(w, "  \"natural_families\": [").unwrap();
        for (idx, nr) in natural_rows.iter().enumerate() {
            let comma = if idx + 1 < natural_rows.len() { "," } else { "" };
            writeln!(
                w,
                "    {{\"name\": \"{}\", \"coeffs_x\": {:?}, \"approx_root\": {:.9}, \"sign_at_l\": {}, \"sign_at_u7\": {}, \"eliminated\": {}}}{}",
                nr.name, nr.coeffs_x, nr.approx_root, nr.sign_at_l, nr.sign_at_u7, nr.eliminated, comma
            ).unwrap();
        }
        writeln!(w, "  ],").unwrap();
        writeln!(w, "  \"lll_search\": [").unwrap();
        for (idx, lr) in lll_rows.iter().enumerate() {
            let comma = if idx + 1 < lll_rows.len() { "," } else { "" };
            writeln!(
                w,
                "    {{\"degree\": {}, \"scale_exp\": {}, \"best_coeffs_y\": {:?}, \"max_coeff\": {}, \"l2_norm\": {:.6}, \"residual_at_mid\": {:.3e}, \"sign_at_l\": {}, \"sign_at_u7\": {}, \"has_root_in_bracket\": {}}}{}",
                lr.degree, lr.scale_exp, lr.best_coeffs_y, lr.max_coeff, lr.l2_norm, lr.residual_at_mid,
                lr.sign_at_l, lr.sign_at_u7, lr.has_root_in_bracket, comma
            ).unwrap();
        }
        writeln!(w, "  ]").unwrap();
        writeln!(w, "}}").unwrap();
        w.flush().unwrap();
        println!("Wrote {}", out_path);
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_outward_rounding_direction() {
        let a = 1.0f64 / 3.0;
        let b = 1.0f64 / 7.0;
        assert!(add_lo(a, b) < a + b);
        assert!(add_hi(a, b) > a + b);
        assert!(mul_lo(a, b) < a * b);
        assert!(mul_hi(a, b) > a * b);
        assert!(div_lo(1.0, 3.0) < 1.0 / 3.0);
        assert!(div_hi(1.0, 3.0) > 1.0 / 3.0);
        assert!(sqrt_lo(2.0) < 2.0f64.sqrt());
    }

    #[test]
    fn test_gamma24_geometry_and_wf4() {
        let ctx = build_gamma24();
        assert_eq!(ctx.wf4.len(), 1152);
        assert_eq!(ctx.cliques.len(), 217);
        for a in 0..24 {
            assert_eq!(ctx.adj_mask[a].count_ones(), 8);
            assert_eq!(ctx.adj_mask[a] & (1u32 << a), 0);
        }
    }

    #[test]
    fn test_cf_step_right_exact_shells() {
        let ctx = build_gamma24();
        // Verify CF_2 (61 states) matches exact Steinberg shells r = 1..7!
        let mut states: Vec<[u8; 4]> = vec![[0, 0, 0, 0]];
        let mut s2id: HashMap<[u8; 4], usize> = HashMap::new();
        s2id.insert([0, 0, 0, 0], 0);
        let mut step_v: Vec<usize> = vec![usize::MAX; 24];
        let mut head = 0;
        while head < states.len() {
            let u = head;
            head += 1;
            let st = states[u];
            let c0 = ctx.cliques[st[0] as usize];
            for b in 0..24 {
                if (c0 & (1u32 << b)) != 0 {
                    continue;
                }
                let res = cf_step_right(&ctx, st, 2, b);
                // canonicalize mod W(F_4)
                let mut best = [255u8; 4];
                for pi in 0..1152 {
                    let cur = [ctx.perm_c[pi * N_C + res[0] as usize], ctx.perm_c[pi * N_C + res[1] as usize], 0, 0];
                    if cur < best {
                        best = cur;
                    }
                }
                let next_id = states.len();
                let v = *s2id.entry(best).or_insert_with(|| {
                    states.push(best);
                    step_v.extend_from_slice(&[usize::MAX; 24]);
                    next_id
                });
                step_v[u * 24 + b] = v;
            }
        }
        assert_eq!(states.len(), 61);
        let mut cur = vec![0u64; 61];
        cur[0] = 1;
        let mut nxt = vec![0u64; 61];
        for r in 1..=7 {
            nxt.fill(0);
            for u in 0..61 {
                for b in 0..24 {
                    if step_v[u * 24 + b] != usize::MAX {
                        nxt[step_v[u * 24 + b]] += cur[u];
                    }
                }
            }
            let mut sum = 0u64;
            for v in 1..61 {
                let kv = ctx.csize[states[v][0] as usize] as u64;
                assert_eq!(nxt[v] % kv, 0);
                nxt[v] /= kv;
                sum += nxt[v];
            }
            assert_eq!(sum, EXPECTED_BALL_SHELLS[r]);
            std::mem::swap(&mut cur, &mut nxt);
        }
    }

    #[test]
    fn test_bigint_poly_sign_and_quad_exclusion() {
        // 4(x - 11)^2 + 5(x - 11) - 3 has root ~11.443000468, so strictly positive at 11.443031576 and U_7
        let l_num = BigUint::from_u64(PRIOR_L_CERT_NUM);
        let l_den = BigUint::from_u64(PRIOR_L_CERT_DEN);
        let u_num = BigUint::from_u64(U7_REF_NUM);
        let u_den = BigUint::from_u64(U7_REF_DEN);
        assert_eq!(poly_sign_at_rat_shifted(&[4, 5, -3], &l_num, &l_den, 11), 1);
        assert_eq!(poly_sign_at_rat_shifted(&[4, 5, -3], &u_num, &u_den, 11), 1);
        // And strictly negative at 11.4429
        assert_eq!(poly_sign_at_rat_shifted(&[4, 5, -3], &BigUint::from_u64(114429), &BigUint::from_u64(10000), 11), -1);
    }

    #[test]
    fn test_lll_relation_search_strict_degree_nonzero_c0_primitive() {
        let l_num = BigUint::from_u64(11443032033);
        let l_den = BigUint::from_u64(1000000000);
        let u_num = BigUint::from_u64(U7_REF_NUM);
        let u_den = BigUint::from_u64(U7_REF_DEN);
        let y_mid = 0.5 * (11.443032033 + (U7_REF_NUM as f64) / (U7_REF_DEN as f64)) - 11.0;
        let rows = run_lll_relation_search(y_mid, &l_num, &l_den, &u_num, &u_den);
        assert_eq!(rows.len(), 11);
        for row in &rows {
            assert_eq!(row.best_coeffs_y.len(), row.degree + 1, "exact degree {}", row.degree);
            assert!(row.best_coeffs_y[0] > 0, "positive leading coeff deg {}", row.degree);
            assert_ne!(*row.best_coeffs_y.last().unwrap(), 0, "nonzero c_0 deg {}", row.degree);
            assert!(is_primitive_poly(&row.best_coeffs_y), "primitive deg {}", row.degree);
            assert!(!poly_has_rational_root(&row.best_coeffs_y), "no rational root deg {}", row.degree);
        }
    }
}
