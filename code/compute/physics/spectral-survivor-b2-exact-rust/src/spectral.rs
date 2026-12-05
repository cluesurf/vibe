//! Part A: Exact Depth-5 reciprocal suffix automaton upper bound U_5 and
//! Top-K Split-Quad 4-Step Cartier-Foata finite-support Rayleigh-Ritz lower bound L_cert
//! breaking the first algebraic spectral survivor (11.442493334) of {3,4,3,4}.
//! Zero external crates, zero PRNGs, 100% deterministic.

use std::collections::{HashMap, HashSet};
use std::thread;
use std::time::Instant;

// =================================================================================================
// SECTION 0: STRICT IEEE-754 ULP-OUTWARD-ROUNDED NON-NEGATIVE INTERVAL ARITHMETIC
// =================================================================================================
// Every operation below assumes finite non-negative IEEE-754 f64 operands and shifts the rounded
// result outward by 1 ULP via bit manipulation. Because IEEE-754 round-to-nearest-even satisfies
// |fl(op) - exact| <= 0.5 ULP for +, *, /, sqrt (and even under subnormal underflow to 0.0,
// 0 < exact <= 0.5 * 2^-1074 < f64::from_bits(1)), every *_lo is a rigorous lower bound and
// every *_hi is a rigorous upper bound on the exact real arithmetic result.

#[inline(always)]
pub fn next_up_nonneg(x: f64) -> f64 {
    debug_assert!(x.is_finite() && x >= 0.0, "next_up_nonneg requires finite non-negative f64");
    if x == 0.0 {
        f64::from_bits(1)
    } else {
        let y = f64::from_bits(x.to_bits() + 1);
        debug_assert!(y.is_finite(), "next_up_nonneg overflowed to infinity");
        y
    }
}

#[inline(always)]
pub fn next_down_nonneg(x: f64) -> f64 {
    debug_assert!(x.is_finite() && x >= 0.0, "next_down_nonneg requires finite non-negative f64");
    if x == 0.0 {
        0.0
    } else {
        f64::from_bits(x.to_bits() - 1)
    }
}

#[inline(always)]
pub fn add_lo(a: f64, b: f64) -> f64 {
    next_down_nonneg(a + b)
}

#[inline(always)]
pub fn add_hi(a: f64, b: f64) -> f64 {
    next_up_nonneg(a + b)
}

#[inline(always)]
pub fn mul_lo(a: f64, b: f64) -> f64 {
    next_down_nonneg(a * b)
}

#[inline(always)]
pub fn mul_hi(a: f64, b: f64) -> f64 {
    next_up_nonneg(a * b)
}

#[inline(always)]
pub fn div_lo(a: f64, b: f64) -> f64 {
    assert!(b.is_finite() && b > 0.0, "div_lo requires finite positive denominator");
    next_down_nonneg(a / b)
}

#[inline(always)]
pub fn div_hi(a: f64, b: f64) -> f64 {
    assert!(b.is_finite() && b > 0.0, "div_hi requires finite positive denominator");
    next_up_nonneg(a / b)
}

#[inline(always)]
pub fn sqrt_lo(a: f64) -> f64 {
    assert!(a.is_finite() && a >= 0.0, "sqrt_lo requires finite non-negative input");
    next_down_nonneg(a.sqrt())
}

// =================================================================================================
// SECTION 1: EXACT BIGINT ARITHMETIC & 17 ALGEBRAIC CANDIDATES (deg <= 4, H <= 5)
// =================================================================================================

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
    fn to_f64(&self) -> f64 {
        let mut acc = 0.0f64;
        for &l in self.limbs.iter().rev() {
            acc = acc * 4294967296.0 + (l as f64);
        }
        acc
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

/// Exact zero-float sign of P(num/den - 11), `coeffs` high-to-low in y = x - 11.
pub fn poly_sign_at_rat_big(coeffs: &[i64], num: &BigUint, den: &BigUint) -> i32 {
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

pub struct AlgCandidate {
    pub id: usize,
    pub degree: usize,
    pub height: i64,
    pub coeffs: &'static [i64],
}

pub const SURVIVOR_CANDIDATES_17: [AlgCandidate; 17] = [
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
// SECTION 2: GAMMA_24, W(F_4), & DEPTH 1..5 RECIPROCAL SUFFIX AUTOMATON UPPER BOUND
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
    for u in 0..n {
        a_off.push(a_packed.len() as u32);
        let mut up_fids: Vec<u32> = Vec::with_capacity(24);
        for b in 0..24 {
            let sv = aut.step_v_slot[u * 24 + b];
            if sv == u32::MAX {
                continue;
            }
            let v = sv & STEP_V_MASK;
            let slot = (sv >> STEP_SLOT_SHIFT) as usize;
            up_fids.push(flag_id[(v as usize) * 3 + slot]);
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

fn exact_schur_row_max(fg: &FlagGraph, p_int: &[u64], q_cert: u64) -> (BigUint, BigUint) {
    let q_big = BigUint::from_u64(q_cert);
    let mut best_num = BigUint::zero();
    let mut best_den = BigUint::from_u64(1);
    for v in 0..fg.n_states {
        let mut up_sum = 0u128;
        for idx in fg.a_off[v] as usize..fg.a_off[v + 1] as usize {
            let pk = fg.a_packed[idx];
            let e = (pk & EDGE_ID_MASK) as usize;
            let m = (pk >> EDGE_MULT_SHIFT) as u128;
            up_sum += m * (p_int[e] as u128);
        }
        let mut dn_num = BigUint::zero();
        let mut dn_den = BigUint::from_u64(1);
        for idx in fg.b_off[v] as usize..fg.b_off[v + 1] as usize {
            let pk = fg.b_packed[idx];
            let e = (pk & EDGE_ID_MASK) as usize;
            let m = (pk >> EDGE_MULT_SHIFT) as u64;
            let pe = p_int[e];
            dn_num = dn_num.mul_u64(pe).add(&dn_den.mul_u64(m).mul(&q_big));
            dn_den = dn_den.mul_u64(pe);
        }
        let row_num = BigUint::from_u128(up_sum).mul(&dn_den).add(&dn_num.mul(&q_big));
        let row_den = q_big.mul(&dn_den);
        if row_num.mul(&best_den).cmp_mag(&best_num.mul(&row_den)) == std::cmp::Ordering::Greater {
            best_num = row_num;
            best_den = row_den;
        }
    }
    (best_num, best_den)
}

fn solve_perron_generic(fg: &FlagGraph, n_iters: usize, q_cert: u64) -> (f64, Vec<u64>, BigUint, BigUint) {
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
            if best_u - best_dual < 1e-8 {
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
    let (best_num, best_den) = exact_schur_row_max(fg, &p_int, q_cert);
    (best_u, p_int, best_num, best_den)
}

// =================================================================================================
// SECTION 3: 1-STEP -> 2-STEP -> 3-STEP -> TOP-K SPLIT-QUAD 4-STEP CARTIER-FOATA LOWER BOUND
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

pub struct SpectralSurvivorReport {
    pub upper_depth: usize,
    pub upper_states: usize,
    pub upper_flags: usize,
    pub upper_reg24_ok: bool,
    pub upper_shells_0_7_ok: bool,
    pub upper_cert_num: String,
    pub upper_cert_den: String,
    pub upper_cert_f64: f64,
    pub neg_ctrl_corrupt_schur_rejected: bool,
    pub l1_pair_exact: f64,
    pub l2_triple_exact: f64,
    pub l3_quad_exact: f64,
    pub l4p_split_quads: usize,
    pub l4p_total_states: usize,
    pub l4p_total_transitions: usize,
    pub l4p_mass_fraction_split: f64,
    pub l4p_lift_parity_err: f64,
    pub l4p_asymp_exact: f64,
    pub l4p_cert_window_k: usize,
    pub l4p_cert_m_trunc: usize,
    pub l4p_finite_cert_f64: f64,
    pub best_lower_cert_num: String,
    pub best_lower_cert_den: String,
    pub best_lower_cert_f64: f64,
    pub cubic_survivor_killed: bool,
    pub cubic_survivor_margin: f64,
    pub neg_ctrl_cubic_sign_flip_verified: bool,
    pub eliminated_count_vs_u_cert: usize,
    pub survivors_remaining_vs_u_cert: usize,
    pub eliminated_count_vs_u7: usize,
    pub survivors_remaining_vs_u7: usize,
    pub candidates: Vec<(usize, usize, i64, f64, &'static str, &'static str)>,
    pub elapsed_ms: f64,
}

pub fn run_spectral_survivor_kill(full_mode: bool, _n_threads: usize) -> SpectralSurvivorReport {
    let t0 = Instant::now();
    let ctx = build_gamma24();

    // 1. Depth 1..5 (full) or 1..4 (smoke) reciprocal suffix automaton upper bound
    let d1 = build_depth1_automaton(&ctx);
    let d2 = expand_next_depth(&ctx, &d1, true);
    let d3 = expand_next_depth(&ctx, &d2, true);
    let (u_depth, u_states, u_flags, u_reg, u_sh, u_num, u_den, u_f64, neg_schur_ok) = if full_mode {
        let d4 = expand_next_depth(&ctx, &d3, true);
        let d5 = expand_next_depth(&ctx, &d4, false);
        assert_eq!(d5.n_states, 34523);
        let (reg_ok, sh_ok) = verify_d_automaton(&d5, 7);
        assert!(reg_ok && sh_ok);
        let fg = build_flag_graph(&ctx, &d5, Some(&d4));
        assert_eq!(fg.n_flags, 43312);
        let q_cert = 20_000_000u64;
        let (_, mut p_int, un, ud) = solve_perron_generic(&fg, 360, q_cert);
        let uf = un.to_f64() / ud.to_f64();
        p_int[0] = (p_int[0] / 10).max(1);
        let (cn, cd) = exact_schur_row_max(&fg, &p_int, q_cert);
        let corrupt_rejected = cn.mul(&ud).cmp_mag(&un.mul(&cd)) == std::cmp::Ordering::Greater;
        assert!(corrupt_rejected);
        println!(
            "[upper-d5] {} states, {} flags, U_5 = {}/{} = {:.9} (neg-ctrl rejected={}, {:.2}s)",
            fg.n_states, fg.n_flags, un.to_dec(), ud.to_dec(), uf, corrupt_rejected, t0.elapsed().as_secs_f64()
        );
        (5usize, fg.n_states, fg.n_flags, reg_ok, sh_ok, un, ud, uf, corrupt_rejected)
    } else {
        let d4 = expand_next_depth(&ctx, &d3, false);
        assert_eq!(d4.n_states, 2197);
        let (reg_ok, sh_ok) = verify_d_automaton(&d4, 7);
        assert!(reg_ok && sh_ok);
        let fg = build_flag_graph(&ctx, &d4, Some(&d3));
        assert_eq!(fg.n_flags, 2801);
        let q_cert = 100_000_000u64;
        let (_, mut p_int, un, ud) = solve_perron_generic(&fg, 400, q_cert);
        let uf = un.to_f64() / ud.to_f64();
        p_int[0] = (p_int[0] / 10).max(1);
        let (cn, cd) = exact_schur_row_max(&fg, &p_int, q_cert);
        let corrupt_rejected = cn.mul(&ud).cmp_mag(&un.mul(&cd)) == std::cmp::Ordering::Greater;
        assert!(corrupt_rejected);
        println!(
            "[upper-d4] {} states, {} flags, U_4 = {}/{} = {:.9} (neg-ctrl rejected={}, {:.2}s)",
            fg.n_states, fg.n_flags, un.to_dec(), ud.to_dec(), uf, corrupt_rejected, t0.elapsed().as_secs_f64()
        );
        (4usize, fg.n_states, fg.n_flags, reg_ok, sh_ok, un, ud, uf, corrupt_rejected)
    };

    // 2. Build 57 pair orbits, 4,440 triple orbits, and 557,197 quad orbits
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

    // Build 1-step & 2-step warm-start
    let stab0: Vec<u16> = (0..1152u16).filter(|&pi| ctx.wf4[pi as usize][0] == 0).collect();
    let mut c_allow0: Vec<(usize, usize)> = Vec::new();
    let mut c_to_allow0_rep = vec![0usize; N_C];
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
                    c_to_allow0_rep[ci] = c;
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
    let mut c_to_q3 = vec![-1i32; N_C];
    for (idx, &cid) in q3_c.iter().enumerate() {
        c_to_q3[cid] = idx as i32;
    }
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
    let (lw57_opt, l1_exact) = run_lbfgs(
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
        80,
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
            eval_v57(&om_s, ng)
        },
        if full_mode { 100 } else { 60 },
        1e-5,
    );
    println!(
        "[cf] 1-step L_1 = {:.9}, 2-step L_2 = {:.9} ({:.2}s)",
        l1_exact, l2_exact, t0.elapsed().as_secs_f64()
    );

    // 3. Build 557,197 quad orbits (with exact rep_c4_perm and quad_c4!)
    let mut rep_c4_qid = vec![-1i32; n_triple * N_C];
    let mut rep_c4_perm = vec![0u16; n_triple * N_C];
    let mut quad_tin = Vec::with_capacity(560_000);
    let mut quad_tout = Vec::with_capacity(560_000);
    let mut quad_mfrom = Vec::with_capacity(560_000);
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
                quad_mfrom.push(1u16);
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
                    quad_mfrom.push(0u16);
                    quad_c4.push(c4_rep as u8);
                    v
                });
                rep_c4_qid[tid * N_C + id4] = qid as i32;
                rep_c4_perm[tid * N_C + id4] = best_pi;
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
    let quad_perm = |c1: usize, c2: usize, c3: usize, c4: usize| -> usize {
        let tid = triple_oid(c1, c2, c3);
        let p123 = triple_perm(c1, c2, c3);
        let c4i = ctx.perm_c[p123 * N_C + c4] as usize;
        let p4 = rep_c4_perm[tid * N_C + c4i] as usize;
        ctx.wf4_mul[p4 * 1152 + p123] as usize
    };

    // Quick 3-step CF optimization (to warm-start Top-K split-quad 4-step CF and rank quads by mass!)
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

    // Pre-coalesce symmetric sparse operator A_3 on n_triple states for fast u-power iteration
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
        let mw_q: Vec<f64> = (0..n_quad)
            .map(|q| {
                let w = omega_q[q];
                (quad_mfrom[q] as f64) * w * w
            })
            .collect();
        let mut p_l = warm_pl.clone();
        let mut tmp_t = vec![0.0f64; n_triple];
        let mut lam = 1.0f64;
        for _ in 0..300 {
            tmp_t.fill(0.0);
            for q in 0..n_quad {
                tmp_t[quad_tout[q] as usize] += p_l[quad_tin[q] as usize] * mw_q[q];
            }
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
            for _ in 0..300 {
                tmp_t.fill(0.0);
                for q in 0..n_quad {
                    tmp_t[quad_tin[q] as usize] += mw_q[q] * p_r[quad_tout[q] as usize];
                }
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
        // Assemble coalesced A_3 edge weights & diagonal ONCE!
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
        let apply_a = |v_in: &[f64], out: &mut [f64]| {
            for t in 0..n_triple {
                out[t] = a3_diag[t] * v_in[t];
            }
            for e in 0..n_a3_edges {
                let (t1, t2) = (a3_e1[e] as usize, a3_e2[e] as usize);
                let c = a3_w[e];
                out[t1] += c * v_in[t2];
                out[t2] += c * v_in[t1];
            }
        };
        for _ in 0..250 {
            for t in 0..n_triple {
                v_cur[t] = u[t] * isqp[t];
            }
            apply_a(&v_cur, &mut av);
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
            if nrm < 1e-9 {
                break;
            }
            tmp_t.fill(0.0);
            for q in 0..n_quad {
                tmp_t[quad_tin[q] as usize] += mw_q[q] * inv_l * cur_r[quad_tout[q] as usize];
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
    let n_lbfgs_3 = if full_mode { 12 } else { 1 };
    let (lw3_opt, _) = run_lbfgs(
        n_quad,
        &lw3_init,
        |lw, ng| {
            for q in 0..n_quad {
                omega_q[q] = lw[q].exp();
            }
            let (val, g, _, _, _) = eval_3(&omega_q, ng, false);
            (val, g)
        },
        n_lbfgs_3,
        1e-6,
    );
    for q in 0..n_quad {
        omega_q[q] = lw3_opt[q].exp();
    }
    let (l3_exact, _, _v3_opt, pl3_opt, lam3_opt) = eval_3(&omega_q, false, true);
    println!(
        "[cf-3step] 3-step L_3 = {:.9} (lam3 = {:.9}, {} iters, {:.2}s)",
        l3_exact, lam3_opt, n_lbfgs_3, t0.elapsed().as_secs_f64()
    );

    // 4. TOP-K SPLIT-QUAD 4-STEP CARTIER-FOATA MARKOV CHAIN!
    //    Rank all 557,197 quads by stationary mass; split the Top K into explicit 4-block Markov states!
    let mut quad_mass: Vec<(usize, f64)> = (0..n_quad)
        .map(|q| {
            let w = omega_q[q];
            (q, pl3_opt[quad_tin[q] as usize] * (quad_mfrom[q] as f64) * w * w / lam3_opt)
        })
        .collect();
    quad_mass.sort_by(|a, b| b.1.partial_cmp(&a.1).unwrap());
    let k_split: usize = if full_mode { 5500 } else { 150 };
    let mut quad_to_split = vec![-1i32; n_quad];
    let mut split_q = Vec::with_capacity(k_split);
    let mut mass_split = 0.0f64;
    for r in 0..k_split {
        let (q, m) = quad_mass[r];
        quad_to_split[q] = r as i32;
        split_q.push(q);
        mass_split += m;
    }
    let n_st = n_triple + k_split;
    let state_of_quad: Vec<usize> = (0..n_quad)
        .map(|q| {
            let r = quad_to_split[q];
            if r >= 0 {
                n_triple + (r as usize)
            } else {
                quad_tout[q] as usize
            }
        })
        .collect();
    let triple_of_state: Vec<usize> = (0..n_st)
        .map(|s| if s < n_triple { s } else { quad_tout[split_q[s - n_triple]] as usize })
        .collect();

    // Build all transitions: 0..n_quad (lumped triple -> state) + n_quad..n_tr (split quad -> state)
    let mut tr_sin: Vec<u32> = Vec::with_capacity(n_quad + k_split * 120);
    let mut tr_sout: Vec<u32> = Vec::with_capacity(n_quad + k_split * 120);
    let mut tr_mfrom: Vec<u16> = Vec::with_capacity(n_quad + k_split * 120);
    let mut tr_init_lw: Vec<f64> = Vec::with_capacity(n_quad + k_split * 120);
    for q in 0..n_quad {
        tr_sin.push(quad_tin[q]);
        tr_sout.push(state_of_quad[q] as u32);
        tr_mfrom.push(quad_mfrom[q]);
        tr_init_lw.push(lw3_opt[q]);
    }
    let mut split_c5_tr = vec![-1i32; k_split * N_C];
    for r in 0..k_split {
        let q = split_q[r];
        let t_in = quad_tin[q] as usize;
        let tr_obj = &trip_orbs[t_in];
        let c2 = tr_obj.c2;
        let c3 = tr_obj.c3;
        let c4 = quad_c4[q] as usize;
        let stab_q: Vec<u16> = tr_obj
            .stab
            .iter()
            .copied()
            .filter(|&pi| perm_mask(&ctx.wf4[pi as usize], ctx.cliques[c4]) == ctx.cliques[c4])
            .collect();
        if stab_q.len() == 1 {
            for &c5 in &ctx.next_c[c4] {
                let q_nxt = quad_oid(c2, c3, c4, c5);
                let tid_new = tr_sin.len();
                split_c5_tr[r * N_C + c5] = tid_new as i32;
                tr_sin.push((n_triple + r) as u32);
                tr_sout.push(state_of_quad[q_nxt] as u32);
                tr_mfrom.push(1u16);
                tr_init_lw.push(lw3_opt[q_nxt]);
            }
        } else {
            let mut k2tr: HashMap<u32, usize> = HashMap::new();
            let mut mm: HashMap<usize, usize> = HashMap::new();
            for &c5 in &ctx.next_c[c4] {
                let mc5 = ctx.cliques[c5];
                let min_c5 = stab_q.iter().map(|&pi| perm_mask(&ctx.wf4[pi as usize], mc5)).min().unwrap();
                let tid_new = *k2tr.entry(min_c5).or_insert_with(|| {
                    let c5_rep = ctx.c2id[&min_c5];
                    let q_nxt = quad_oid(c2, c3, c4, c5_rep);
                    let v = tr_sin.len();
                    tr_sin.push((n_triple + r) as u32);
                    tr_sout.push(state_of_quad[q_nxt] as u32);
                    tr_mfrom.push(0u16);
                    tr_init_lw.push(lw3_opt[q_nxt]);
                    v
                });
                split_c5_tr[r * N_C + c5] = tid_new as i32;
                *mm.entry(tid_new).or_insert(0) += 1;
            }
            for (tid_new, m) in mm {
                tr_mfrom[tid_new] = m as u16;
            }
        }
    }
    let n_tr = tr_sin.len();

    let trans_id = |c1: usize, c2: usize, c3: usize, c4: usize, c5: usize| -> usize {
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

    // Build exact m = 0..5+ cascade tables for the lumped 4-step Markov chain!
    // m = 0: direct sum over all 24 generators a allowed after each state's ending clique!
    let mut m0_4_sin: Vec<usize> = Vec::new();
    let mut m0_4_sout: Vec<usize> = Vec::new();
    let mut m0_4_tr: Vec<usize> = Vec::new();
    for t in 0..n_triple {
        let tr_o = &trip_orbs[t];
        let (c1, c2, c3) = (tr_o.c1, tr_o.c2, tr_o.c3);
        let f = ctx.allowed_next[c3];
        for a in 0..24 {
            if (f >> a) & 1 != 0 {
                let ca = ctx.c2id[&(1u32 << a)];
                let q = quad_oid(c1, c2, c3, ca);
                m0_4_sin.push(t);
                m0_4_sout.push(state_of_quad[q]);
                m0_4_tr.push(q);
            }
        }
    }
    for r in 0..k_split {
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

    // m = 1: collect p1 buckets keyed by (c1_opt, c2, c3, j1_idx) where c1_opt != 0 iff q_in or q_out is split!
    let mut p1_map: HashMap<(u8, u8, u8, u8), usize> = HashMap::new();
    let mut p1_4_c1: Vec<usize> = Vec::new();
    let mut p1_4_c2: Vec<usize> = Vec::new();
    let mut p1_4_c3: Vec<usize> = Vec::new();
    let mut p1_4_j1: Vec<usize> = Vec::new();
    let mut p1_4_sin: Vec<usize> = Vec::new();
    let mut p1_4_sout: Vec<usize> = Vec::new();
    let mut p1_4_srcs: Vec<Vec<(usize, usize, usize, f64, f64)>> = Vec::new(); // (s0, tr_in, tr_out, cc, cc_lo)

    let mut add_p1_src = |c1: usize, c2: usize, c3: usize, a_j1: usize, s0: usize, tr_in: usize, tr_out: usize, cc_num: u64, cc_den: u64| {
        let j1 = q3_c[a_j1];
        let j1p = q3_p0[a_j1];
        let q_in = quad_oid(c1, c2, c3, j1);
        let q_out = quad_oid(c1, c2, c3, j1p);
        let is_sp = quad_to_split[q_in] >= 0 || quad_to_split[q_out] >= 0;
        let key = (if is_sp { c1 as u8 } else { 0u8 }, c2 as u8, c3 as u8, a_j1 as u8);
        let bucket = *p1_map.entry(key).or_insert_with(|| {
            let idx = p1_4_c2.len();
            p1_4_c1.push(if is_sp { c1 } else { 0 });
            p1_4_c2.push(c2);
            p1_4_c3.push(c3);
            p1_4_j1.push(a_j1);
            p1_4_sin.push(state_of_quad[q_in]);
            p1_4_sout.push(state_of_quad[q_out]);
            p1_4_srcs.push(Vec::new());
            idx
        });
        let cc = (cc_num as f64) / (cc_den as f64);
        let cc_lo = div_lo(cc_num as f64, cc_den as f64);
        p1_4_srcs[bucket].push((s0, tr_in, tr_out, cc, cc_lo));
    };

    // Source A: lumped prefix triple (c1, c2, c3) with c3 in c_allow0
    for &(c3, mult) in &c_allow0 {
        let f3 = ctx.allowed_next[c3];
        for a_j1 in 0..n_q3 {
            let j1 = q3_c[a_j1];
            if (ctx.cliques[j1] & f3) != ctx.cliques[j1] {
                continue;
            }
            let j1p = q3_p0[a_j1];
            for &c2 in &ctx.prev_c[c3] {
                for &c1 in &ctx.prev_c[c2] {
                    let t0 = triple_oid(c1, c2, c3);
                    let q_in = quad_oid(c1, c2, c3, j1);
                    let q_out = quad_oid(c1, c2, c3, j1p);
                    add_p1_src(c1, c2, c3, a_j1, t0, q_in, q_out, mult as u64, trip_orbs[t0].total as u64);
                }
            }
        }
    }
    // Source B: split prefix quad r in 0..k_split (rep (c0, c1, c2, c3))
    for r in 0..k_split {
        let q = split_q[r];
        let tr_o = &trip_orbs[quad_tin[q] as usize];
        let (c1, c2, c3) = (tr_o.c2, tr_o.c3, quad_c4[q] as usize);
        let f3 = ctx.allowed_next[c3];
        let s0 = n_triple + r;
        for a in 0..24 {
            if (f3 >> a) & 1 == 0 {
                continue;
            }
            // Map a -> 0 via p_a, then c3_a -> rep_c3 in c_allow0 via p_rep (in Stab(0))
            let p_a = gen_to_0[a] as usize;
            let c3_a = ctx.perm_c[p_a * N_C + c3] as usize;
            let p_rep = c_to_allow0_perm[c3_a] as usize;
            let g = ctx.wf4_mul[p_rep * 1152 + p_a] as usize;
            let ginv = ctx.wf4_inv[g] as usize;
            let c1_g = ctx.perm_c[g * N_C + c1] as usize;
            let c2_g = ctx.perm_c[g * N_C + c2] as usize;
            let c3_g = ctx.perm_c[g * N_C + c3] as usize;
            debug_assert_eq!(c3_g, c_to_allow0_rep[c3_a]);
            let f3_g = ctx.allowed_next[c3_g];
            for a_j1 in 0..n_q3 {
                let j1_g = q3_c[a_j1];
                if (ctx.cliques[j1_g] & f3_g) != ctx.cliques[j1_g] {
                    continue;
                }
                let j1p_g = q3_p0[a_j1];
                let j1_orig = ctx.perm_c[ginv * N_C + j1_g] as usize;
                let j1p_orig = ctx.perm_c[ginv * N_C + j1p_g] as usize;
                let tr_in = split_c5_tr[r * N_C + j1_orig] as usize;
                let tr_out = split_c5_tr[r * N_C + j1p_orig] as usize;
                add_p1_src(c1_g, c2_g, c3_g, a_j1, s0, tr_in, tr_out, 1, 24);
            }
        }
    }
    let n_p1_4 = p1_4_c2.len();
    let mut p1_4_off = Vec::with_capacity(n_p1_4 + 1);
    let mut p1_4_s0 = Vec::new();
    let mut p1_4_trin = Vec::new();
    let mut p1_4_trout = Vec::new();
    let mut p1_4_cc = Vec::new();
    let mut p1_4_cc_lo = Vec::new();
    for srcs in p1_4_srcs {
        p1_4_off.push(p1_4_s0.len());
        for (s0, ti, to, cc, cc_lo) in srcs {
            p1_4_s0.push(s0);
            p1_4_trin.push(ti);
            p1_4_trout.push(to);
            p1_4_cc.push(cc);
            p1_4_cc_lo.push(cc_lo);
        }
    }
    p1_4_off.push(p1_4_s0.len());

    // m = 2: from p1 buckets -> p2 buckets keyed by (c2_opt, c3, j1, j2) where c2_opt != 0 iff q_in2 or q_out2 is split!
    let mut p2_map: HashMap<(u8, u8, u8, u8), usize> = HashMap::new();
    let mut p2_4_c2: Vec<usize> = Vec::new();
    let mut p2_4_c3: Vec<usize> = Vec::new();
    let mut p2_4_j1: Vec<usize> = Vec::new();
    let mut p2_4_j2: Vec<usize> = Vec::new();
    let mut m2_4_p1: Vec<usize> = Vec::new();
    let mut m2_4_p2: Vec<usize> = Vec::new();
    let mut m2_4_trin: Vec<usize> = Vec::new();
    let mut m2_4_trout: Vec<usize> = Vec::new();
    let mut m2_4_sin: Vec<usize> = Vec::new();
    let mut m2_4_sout: Vec<usize> = Vec::new();
    for k in 0..n_p1_4 {
        let (c1, c2, c3, a) = (p1_4_c1[k], p1_4_c2[k], p1_4_c3[k], p1_4_j1[k]);
        let (j1, j1p) = (q3_c[a], q3_p0[a]);
        for &b in &q3_nxt[a] {
            let j2 = q3_c[b];
            let tr_in = if c1 > 0 { trans_id(c1, c2, c3, j1, j2) } else { quad_oid(c2, c3, j1, j2) };
            let tr_out = if c1 > 0 { trans_id(c1, c2, c3, j1p, j2) } else { quad_oid(c2, c3, j1p, j2) };
            let q_in2 = quad_oid(c2, c3, j1, j2);
            let q_out2 = quad_oid(c2, c3, j1p, j2);
            let is_sp2 = quad_to_split[q_in2] >= 0 || quad_to_split[q_out2] >= 0;
            let key2 = (if is_sp2 { c2 as u8 } else { 0u8 }, c3 as u8, a as u8, b as u8);
            let p2_idx = *p2_map.entry(key2).or_insert_with(|| {
                let idx = p2_4_c3.len();
                p2_4_c2.push(if is_sp2 { c2 } else { 0 });
                p2_4_c3.push(c3);
                p2_4_j1.push(a);
                p2_4_j2.push(b);
                idx
            });
            m2_4_p1.push(k);
            m2_4_p2.push(p2_idx);
            m2_4_trin.push(tr_in);
            m2_4_trout.push(tr_out);
            m2_4_sin.push(state_of_quad[q_in2]);
            m2_4_sout.push(state_of_quad[q_out2]);
        }
    }
    let n_p2_4 = p2_4_c3.len();

    // m = 3: from p2 buckets -> p3 buckets keyed by (c3, j1, j2, j3)
    let mut p3_map: HashMap<(u8, u8, u8, u8), usize> = HashMap::new();
    let mut p3_4_c3: Vec<usize> = Vec::new();
    let mut p3_4_j1: Vec<usize> = Vec::new();
    let mut p3_4_j2: Vec<usize> = Vec::new();
    let mut p3_4_j3: Vec<usize> = Vec::new();
    let mut m3_4_p2: Vec<usize> = Vec::new();
    let mut m3_4_p3: Vec<usize> = Vec::new();
    let mut m3_4_trin: Vec<usize> = Vec::new();
    let mut m3_4_trout: Vec<usize> = Vec::new();
    let mut m3_4_sin: Vec<usize> = Vec::new();
    let mut m3_4_sout: Vec<usize> = Vec::new();
    for k2 in 0..n_p2_4 {
        let (c2, c3, a, b) = (p2_4_c2[k2], p2_4_c3[k2], p2_4_j1[k2], p2_4_j2[k2]);
        let (j1, j1p, j2) = (q3_c[a], q3_p0[a], q3_c[b]);
        for &c in &q3_nxt[b] {
            let j3 = q3_c[c];
            let tr_in = if c2 > 0 { trans_id(c2, c3, j1, j2, j3) } else { quad_oid(c3, j1, j2, j3) };
            let tr_out = if c2 > 0 { trans_id(c2, c3, j1p, j2, j3) } else { quad_oid(c3, j1p, j2, j3) };
            let q_in3 = quad_oid(c3, j1, j2, j3);
            let q_out3 = quad_oid(c3, j1p, j2, j3);
            let key3 = (c3 as u8, a as u8, b as u8, c as u8);
            let p3_idx = *p3_map.entry(key3).or_insert_with(|| {
                let idx = p3_4_c3.len();
                p3_4_c3.push(c3);
                p3_4_j1.push(a);
                p3_4_j2.push(b);
                p3_4_j3.push(c);
                idx
            });
            m3_4_p2.push(k2);
            m3_4_p3.push(p3_idx);
            m3_4_trin.push(tr_in);
            m3_4_trout.push(tr_out);
            m3_4_sin.push(state_of_quad[q_in3]);
            m3_4_sout.push(state_of_quad[q_out3]);
        }
    }
    let n_p3_4 = p3_4_c3.len();

    // Q_3^4 states (j1, j2, j3, j4) for m = 4, m = 5, and m >= 6!
    let mut q3q4_a = Vec::new();
    let mut q3q4_b = Vec::new();
    let mut q3q4_c = Vec::new();
    let mut q3q4_d = Vec::new();
    let mut q3q4_st = Vec::new();
    let mut q3q4_id = vec![-1i32; n_q3t * n_q3];
    for t1 in 0..n_q3t {
        let (a, b, c) = (q3t_a[t1], q3t_b[t1], q3t_c[t1]);
        for &d in &q3_nxt[c] {
            q3q4_id[t1 * n_q3 + d] = q3q4_a.len() as i32;
            q3q4_a.push(a);
            q3q4_b.push(b);
            q3q4_c.push(c);
            q3q4_d.push(d);
            q3q4_st.push(state_of_quad[quad_oid(q3_c[a], q3_c[b], q3_c[c], q3_c[d])]);
        }
    }
    let n_q3q4 = q3q4_a.len();

    // m = 4: from p3 buckets (c3, j1, j2, j3) -> j4 (indexed by q3q4)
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
            m4_4_p3.push(k3);
            m4_4_q4.push(q3q4_id[t_abc * n_q3 + d] as usize);
            m4_4_trin.push(trans_id(c3, j1, j2, j3, j4));
            m4_4_trout.push(trans_id(c3, j1p, j2, j3, j4));
            m4_4_sin.push(state_of_quad[quad_oid(j1, j2, j3, j4)]);
            m4_4_sout.push(state_of_quad[quad_oid(j1p, j2, j3, j4)]);
        }
    }

    // m = 5: from q3q4 (j1, j2, j3, j4) -> j5 -> q3q4 (j2, j3, j4, j5) (ALREADY diagonal on q3q4_st!)
    let mut m5_4_fr = Vec::new();
    let mut m5_4_to = Vec::new();
    let mut m5_4_trin = Vec::new();
    let mut m5_4_trout = Vec::new();
    let mut q3q5_fr = Vec::new();
    let mut q3q5_to = Vec::new();
    let mut q3q5_tr = Vec::new();
    for q4 in 0..n_q3q4 {
        let (a, b, c, d) = (q3q4_a[q4], q3q4_b[q4], q3q4_c[q4], q3q4_d[q4]);
        let (j1, j1p, j2, j3, j4) = (q3_c[a], q3_p0[a], q3_c[b], q3_c[c], q3_c[d]);
        let t_bcd = q3t_id[(q3p_id[b * n_q3 + c] as usize) * n_q3 + d] as usize;
        for &e in &q3_nxt[d] {
            let j5 = q3_c[e];
            let to = q3q4_id[t_bcd * n_q3 + e] as usize;
            let tri = trans_id(j1, j2, j3, j4, j5);
            let tro = trans_id(j1p, j2, j3, j4, j5);
            m5_4_fr.push(q4);
            m5_4_to.push(to);
            m5_4_trin.push(tri);
            m5_4_trout.push(tro);
            q3q5_fr.push(q4);
            q3q5_to.push(to);
            q3q5_tr.push(tri);
        }
    }
    // Pre-coalesce symmetric sparse operator A_4 on n_st states for fast u-power iteration
    let mut a4_edge_map: HashMap<(u32, u32), usize> = HashMap::new();
    let mut a4_e1: Vec<u32> = Vec::new();
    let mut a4_e2: Vec<u32> = Vec::new();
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

    println!(
        "[cf-4p-setup] k_split={} (mass={:.4}), n_st={}, n_tr={}, n_a4_edges={}, n_p1={}, n_p2={}, n_p3={}, n_q3q4={} ({:.2}s)",
        k_split, mass_split, n_st, n_tr, n_a4_edges, n_p1_4, n_p2_4, n_p3_4, n_q3q4, t0.elapsed().as_secs_f64()
    );

    // Warm-started evaluator + analytic gradient for Top-K Split-Quad 4-Step CF!
    let mut warm_pl4 = vec![1.0 / n_st as f64; n_st];
    let mut warm_pr4 = vec![1.0 / n_st as f64; n_st];
    let mut warm_u4 = vec![1.0 / (n_st as f64).sqrt(); n_st];

    let mut eval_4p = |om: &[f64], need_grad: bool, tight_tol: bool| -> (f64, Vec<f64>, Vec<f64>, Vec<f64>, f64) {
        let p_tol = if tight_tol { 1e-14 } else { 1e-8 };
        let u_tol = if tight_tol { 1e-14 } else { 1e-8 };
        let mw_tr: Vec<f64> = (0..n_tr)
            .map(|tr| {
                let w = om[tr];
                (tr_mfrom[tr] as f64) * w * w
            })
            .collect();
        let mut p_l = warm_pl4.clone();
        let mut tmp_s = vec![0.0f64; n_st];
        let mut lam = 1.0f64;
        for _ in 0..300 {
            tmp_s.fill(0.0);
            for tr in 0..n_tr {
                tmp_s[tr_sout[tr] as usize] += p_l[tr_sin[tr] as usize] * mw_tr[tr];
            }
            lam = tmp_s.iter().sum();
            let mut diff = 0.0;
            for s in 0..n_st {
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
            for _ in 0..300 {
                tmp_s.fill(0.0);
                for tr in 0..n_tr {
                    tmp_s[tr_sin[tr] as usize] += mw_tr[tr] * p_r[tr_sout[tr] as usize];
                }
                let sum: f64 = tmp_s.iter().sum();
                let mut diff = 0.0;
                for s in 0..n_st {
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
                s += p1_4_cc[idx] * p_l[p1_4_s0[idx]] * om[p1_4_trin[idx]] * om[p1_4_trout[idx]];
            }
            p1[k] = s;
        }
        let mut p2 = vec![0.0f64; n_p2_4];
        for i in 0..m2_4_p1.len() {
            p2[m2_4_p2[i]] += p1[m2_4_p1[i]] * om[m2_4_trin[i]] * om[m2_4_trout[i]];
        }
        let mut p3 = vec![0.0f64; n_p3_4];
        for i in 0..m3_4_p2.len() {
            p3[m3_4_p3[i]] += p2[m3_4_p2[i]] * om[m3_4_trin[i]] * om[m3_4_trout[i]];
        }
        let mut wm4 = vec![0.0f64; n_q3q4];
        for i in 0..m4_4_p3.len() {
            wm4[m4_4_q4[i]] += p3[m4_4_p3[i]] * om[m4_4_trin[i]] * om[m4_4_trout[i]];
        }
        let mut wm5 = vec![0.0f64; n_q3q4];
        for i in 0..m5_4_fr.len() {
            wm5[m5_4_to[i]] += wm4[m5_4_fr[i]] * om[m5_4_trin[i]] * om[m5_4_trout[i]];
        }
        let mut r_left = wm5.clone();
        let mut term = wm5;
        let mut nxt_q = vec![0.0f64; n_q3q4];
        let wsq: Vec<f64> = q3q5_tr.iter().map(|&tr| om[tr] * om[tr] * inv_l).collect();
        for _ in 0..60 {
            nxt_q.fill(0.0);
            for i in 0..q3q5_fr.len() {
                nxt_q[q3q5_to[i]] += term[q3q5_fr[i]] * wsq[i];
            }
            let mut nrm = 0.0;
            for q in 0..n_q3q4 {
                r_left[q] += nxt_q[q];
                term[q] = nxt_q[q];
                nrm += nxt_q[q];
            }
            if nrm < 1e-16 {
                break;
            }
        }
        // Assemble coalesced A_4 edge weights & diagonal ONCE!
        let mut a4_w = vec![0.0f64; n_a4_edges];
        for i in 0..m0_4_sin.len() {
            a4_w[m0_4_eid[i]] += inv_sql * p_l[m0_4_sin[i]] * om[m0_4_tr[i]];
        }
        for k in 0..n_p1_4 {
            a4_w[p1_4_eid[k]] += 24.0 * inv_l * p1[k];
        }
        for i in 0..m2_4_p1.len() {
            a4_w[m2_4_eid[i]] += 24.0 * inv_l2 * p1[m2_4_p1[i]] * om[m2_4_trin[i]] * om[m2_4_trout[i]];
        }
        for i in 0..m3_4_p2.len() {
            a4_w[m3_4_eid[i]] += 24.0 * inv_l3 * p2[m3_4_p2[i]] * om[m3_4_trin[i]] * om[m3_4_trout[i]];
        }
        for i in 0..m4_4_p3.len() {
            a4_w[m4_4_eid[i]] += 24.0 * inv_l4 * p3[m4_4_p3[i]] * om[m4_4_trin[i]] * om[m4_4_trout[i]];
        }
        let mut a4_diag = vec![0.0f64; n_st];
        for q in 0..n_q3q4 {
            a4_diag[q3q4_st[q]] += 48.0 * inv_l5 * r_left[q];
        }
        let isqp: Vec<f64> = p_l.iter().map(|&p| if p > 0.0 { 1.0 / p.sqrt() } else { 0.0 }).collect();
        let mut u = warm_u4.clone();
        let mut av = vec![0.0f64; n_st];
        let mut v_cur = vec![0.0f64; n_st];
        let apply_a4 = |v_in: &[f64], out: &mut [f64]| {
            for s in 0..n_st {
                out[s] = a4_diag[s] * v_in[s];
            }
            for e in 0..n_a4_edges {
                let (s1, s2) = (a4_e1[e] as usize, a4_e2[e] as usize);
                let c = a4_w[e];
                out[s1] += c * v_in[s2];
                out[s2] += c * v_in[s1];
            }
        };
        for _ in 0..250 {
            for s in 0..n_st {
                v_cur[s] = u[s] * isqp[s];
            }
            apply_a4(&v_cur, &mut av);
            let mut n2 = 0.0;
            for s in 0..n_st {
                let nv = av[s] * isqp[s] + 12.0 * u[s];
                tmp_s[s] = nv;
                n2 += nv * nv;
            }
            let nrm = n2.sqrt();
            let mut diff = 0.0;
            for s in 0..n_st {
                let nv = tmp_s[s] / nrm;
                diff += (nv - u[s]).abs();
                u[s] = nv;
            }
            if diff < u_tol {
                break;
            }
        }
        warm_u4.copy_from_slice(&u);
        for s in 0..n_st {
            v_cur[s] = u[s] * isqp[s];
        }
        apply_a4(&v_cur, &mut av);
        let rho: f64 = v_cur.iter().zip(av.iter()).map(|(&a, &b)| a * b).sum();
        if !need_grad {
            return (rho, Vec::new(), v_cur, p_l, lam);
        }

        // Exact reverse-mode analytic gradient w.r.t. log(om[0..n_tr])!
        let mut g_om = vec![0.0f64; n_tr];
        let mut g_pl = vec![0.0f64; n_st];
        let mut g_lam = 0.0f64;
        for s in 0..n_st {
            g_pl[s] = -rho * v_cur[s] * v_cur[s];
        }
        let mut g_rl = vec![0.0f64; n_q3q4];
        let mut sm5 = 0.0;
        for q in 0..n_q3q4 {
            let vv = v_cur[q3q4_st[q]] * v_cur[q3q4_st[q]];
            sm5 += r_left[q] * vv;
            g_rl[q] = 48.0 * inv_l5 * vv;
        }
        g_lam += -5.0 * 48.0 * inv_l5 * inv_l * sm5;
        let mut g_wm5 = g_rl.clone();
        term.copy_from_slice(&g_rl);
        for _ in 0..60 {
            nxt_q.fill(0.0);
            for i in 0..q3q5_fr.len() {
                nxt_q[q3q5_fr[i]] += term[q3q5_to[i]] * wsq[i];
            }
            let mut nrm = 0.0;
            for q in 0..n_q3q4 {
                g_wm5[q] += nxt_q[q];
                term[q] = nxt_q[q];
                nrm += nxt_q[q];
            }
            if nrm < 1e-16 {
                break;
            }
        }
        for i in 0..q3q5_fr.len() {
            let ge = g_wm5[q3q5_to[i]] * r_left[q3q5_fr[i]];
            let tr = q3q5_tr[i];
            let w = om[tr];
            g_om[tr] += ge * 2.0 * w * inv_l;
            g_lam += ge * (-w * w * inv_l2);
        }
        let mut g_wm4 = vec![0.0f64; n_q3q4];
        for i in 0..m5_4_fr.len() {
            let g = g_wm5[m5_4_to[i]];
            let fr = m5_4_fr[i];
            let (t1, t2) = (m5_4_trin[i], m5_4_trout[i]);
            g_wm4[fr] += g * om[t1] * om[t2];
            g_om[t1] += g * wm4[fr] * om[t2];
            g_om[t2] += g * wm4[fr] * om[t1];
        }
        let mut g_p3 = vec![0.0f64; n_p3_4];
        for i in 0..m4_4_p3.len() {
            let k = m4_4_p3[i];
            let (t1, t2) = (m4_4_trin[i], m4_4_trout[i]);
            let vv = v_cur[m4_4_sin[i]] * v_cur[m4_4_sout[i]];
            let gp = 48.0 * inv_l4 * vv + g_wm4[m4_4_q4[i]];
            g_p3[k] += gp * om[t1] * om[t2];
            g_om[t1] += gp * p3[k] * om[t2];
            g_om[t2] += gp * p3[k] * om[t1];
            g_lam += -4.0 * 48.0 * inv_l5 * p3[k] * om[t1] * om[t2] * vv;
        }
        let mut g_p2 = vec![0.0f64; n_p2_4];
        for i in 0..m3_4_p2.len() {
            let k = m3_4_p2[i];
            let (t1, t2) = (m3_4_trin[i], m3_4_trout[i]);
            let vv = v_cur[m3_4_sin[i]] * v_cur[m3_4_sout[i]];
            let gp = 48.0 * inv_l3 * vv + g_p3[m3_4_p3[i]];
            g_p2[k] += gp * om[t1] * om[t2];
            g_om[t1] += gp * p2[k] * om[t2];
            g_om[t2] += gp * p2[k] * om[t1];
            g_lam += -3.0 * 48.0 * inv_l4 * p2[k] * om[t1] * om[t2] * vv;
        }
        let mut g_p1 = vec![0.0f64; n_p1_4];
        for i in 0..m2_4_p1.len() {
            let k = m2_4_p1[i];
            let (t1, t2) = (m2_4_trin[i], m2_4_trout[i]);
            let vv = v_cur[m2_4_sin[i]] * v_cur[m2_4_sout[i]];
            let gp = 48.0 * inv_l2 * vv + g_p2[m2_4_p2[i]];
            g_p1[k] += gp * om[t1] * om[t2];
            g_om[t1] += gp * p1[k] * om[t2];
            g_om[t2] += gp * p1[k] * om[t1];
            g_lam += -2.0 * 48.0 * inv_l3 * p1[k] * om[t1] * om[t2] * vv;
        }
        for k in 0..n_p1_4 {
            let vv = v_cur[p1_4_sin[k]] * v_cur[p1_4_sout[k]];
            g_p1[k] += 48.0 * inv_l * vv;
            g_lam += -48.0 * inv_l2 * p1[k] * vv;
        }
        for k in 0..n_p1_4 {
            let gk = g_p1[k];
            for idx in p1_4_off[k]..p1_4_off[k + 1] {
                let (s0, t1, t2) = (p1_4_s0[idx], p1_4_trin[idx], p1_4_trout[idx]);
                let cc = p1_4_cc[idx];
                g_pl[s0] += gk * cc * om[t1] * om[t2];
                g_om[t1] += gk * cc * p_l[s0] * om[t2];
                g_om[t2] += gk * cc * p_l[s0] * om[t1];
            }
        }
        for i in 0..m0_4_sin.len() {
            let (s1, s2, tr) = (m0_4_sin[i], m0_4_sout[i], m0_4_tr[i]);
            let fac = 2.0 * inv_sql * v_cur[s1] * v_cur[s2];
            g_pl[s1] += fac * om[tr];
            g_om[tr] += fac * p_l[s1];
            g_lam += -0.5 * fac * inv_l * p_l[s1] * om[tr];
        }
        let pdg: f64 = p_l.iter().zip(g_pl.iter()).map(|(&a, &b)| a * b).sum();
        let rhs: Vec<f64> = g_pl.iter().map(|&g| g - pdg).collect();
        let mut q_adj = vec![0.0f64; n_st];
        let mut cur_r = rhs;
        for _ in 0..45 {
            let mut nrm = 0.0;
            for s in 0..n_st {
                q_adj[s] += cur_r[s] * inv_l;
                nrm += cur_r[s].abs();
            }
            if nrm < 1e-7 {
                break;
            }
            tmp_s.fill(0.0);
            for tr in 0..n_tr {
                tmp_s[tr_sin[tr] as usize] += mw_tr[tr] * inv_l * cur_r[tr_sout[tr] as usize];
            }
            let proj: f64 = p_l.iter().zip(tmp_s.iter()).map(|(&a, &b)| a * b).sum();
            for s in 0..n_st {
                cur_r[s] = tmp_s[s] - proj * p_r[s];
            }
        }
        for tr in 0..n_tr {
            let sin = tr_sin[tr] as usize;
            let sout = tr_sout[tr] as usize;
            g_om[tr] += p_l[sin] * (g_lam * p_r[sout] + q_adj[sout]) * (tr_mfrom[tr] as f64) * 2.0 * om[tr];
        }
        let glw: Vec<f64> = (0..n_tr).map(|tr| g_om[tr] * om[tr]).collect();
        (rho, glw, v_cur, p_l, lam)
    };

    // EXACT SUBSPACE-LIFT SELF-CHECK!
    let mut om4: Vec<f64> = tr_init_lw.iter().map(|&x| x.exp()).collect();
    let (lift_rho, _, _, lift_pl, lift_lam) = eval_4p(&om4, false, true);
    let mut pl_lump_err = 0.0f64;
    let mut sum_by_t = vec![0.0f64; n_triple];
    for s in 0..n_st {
        sum_by_t[triple_of_state[s]] += lift_pl[s];
    }
    for t in 0..n_triple {
        let d = (sum_by_t[t] - pl3_opt[t]).abs();
        if d > pl_lump_err {
            pl_lump_err = d;
        }
    }
    let lift_lam_err = (lift_lam - lam3_opt).abs();
    println!(
        "[cf-4p-lift] Exact subspace lift check: lift_rho={:.9} (vs L_3={:.9}, gain={:+.2e} from split bdy v), lam_err={:.2e}, pl_err={:.2e}",
        lift_rho, l3_exact, lift_rho - l3_exact, lift_lam_err, pl_lump_err
    );
    assert!(lift_lam_err < 1e-10, "Subspace lift lam mismatch: {}", lift_lam_err);
    assert!(pl_lump_err < 1e-10, "Subspace lift p_l mismatch: {}", pl_lump_err);
    assert!(lift_rho >= l3_exact - 1e-9, "Subspace lift rho dropped below L_3: {} vs {}", lift_rho, l3_exact);

    // Optimize Top-K Split-Quad 4-Step CF!
    let n_lbfgs_4 = if full_mode { 30 } else { 1 };
    let (lw4_opt, _) = run_lbfgs(
        n_tr,
        &tr_init_lw,
        |lw, ng| {
            for i in 0..n_tr {
                om4[i] = lw[i].exp();
            }
            let (val, g, _, _, _) = eval_4p(&om4, ng, false);
            (val, g)
        },
        n_lbfgs_4,
        1e-6,
    );
    for i in 0..n_tr {
        om4[i] = lw4_opt[i].exp();
    }
    let (l4p_asymp, _, v4_opt, pl4_opt, lam4_opt) = eval_4p(&om4, false, true);
    assert!(om4.iter().all(|&x| x > 0.0 && x.is_finite()), "non-positive transition weight");
    assert!(v4_opt.iter().all(|&x| x >= 0.0 && x.is_finite()), "negative boundary eigenvector entry");
    assert!(pl4_opt.iter().all(|&x| x >= 0.0 && x.is_finite()), "negative stationary weight");
    // Verify every state with pl4_opt[s] > 0 has C_4[s] >= 1 length-4 Cartier-Foata words ending in it
    let mut c4_has_quad = vec![false; n_st];
    for q in 0..n_quad {
        c4_has_quad[state_of_quad[q]] = true;
    }
    for s in 0..n_st {
        if pl4_opt[s] > 0.0 {
            assert!(c4_has_quad[s], "state {} has positive stationary mass without length-4 CF witness", s);
        }
    }
    println!(
        "[cf-4p-opt] Top-{} Split-Quad 4-Step L_4p = {:.9} (lam4={:.9}, {} iters, {:.2}s)",
        k_split, l4p_asymp, lam4_opt, n_lbfgs_4, t0.elapsed().as_secs_f64()
    );

    // 5. RIGOROUS FINITE-SUPPORT ULP-OUTWARD-ROUNDED RAYLEIGH-RITZ CERTIFICATE!
    //    The test vector psi is DEFINED by the exact finite dyadic rational f64 parameters
    //    (lam4_opt, om4, v4_opt, pl4_opt, win_w[4..=k_win]), supported on words of block length
    //    L in 4..=k_win (zero libm error because win_w[l] is fixed as the exact dyadic rational
    //    window coefficient in psi). Every single arithmetic operation (+, *, /, sqrt) in both
    //    the numerator lower bound (num_lo) and denominator upper bound (den_hi) uses strict
    //    IEEE-754 1-ULP outward rounding via next_down_nonneg / next_up_nonneg, with ZERO
    //    heuristic fudge factors, dropping ONLY non-negative m > m_trunc overlap terms!
    let k_win: usize = if full_mode { 1550 } else { 100 };
    let m_trunc: usize = 20;
    let inv_l4_lo = div_lo(1.0, lam4_opt);
    let inv_l4_hi = div_hi(1.0, lam4_opt);
    let inv_sql4_lo = sqrt_lo(inv_l4_lo);

    let mw_tr_lo: Vec<f64> = (0..n_tr)
        .map(|tr| mul_lo(mul_lo(tr_mfrom[tr] as f64, mul_lo(om4[tr], om4[tr])), inv_l4_lo))
        .collect();
    let mw_tr_hi: Vec<f64> = (0..n_tr)
        .map(|tr| mul_hi(mul_hi(tr_mfrom[tr] as f64, mul_hi(om4[tr], om4[tr])), inv_l4_hi))
        .collect();

    // Fix exact dyadic rational window weights W[l] >= 0 for l = 0..=k_win
    let mut win_w = vec![0.0f64; k_win + 1];
    for l in 4..=k_win {
        let x = std::f64::consts::PI * ((l - 3) as f64) / ((k_win - 2) as f64);
        win_w[l] = x.sin().max(0.0);
    }

    // Run strict ULP-outward-rounded n_lo (lower bound) and n_hi (upper bound) propagations in parallel!
    let (s_all_hi, (s_m0_lo, s_m_lo)) = thread::scope(|sc| {
        let tr_sin_ref = &tr_sin;
        let tr_sout_ref = &tr_sout;
        let win_w_ref = &win_w;
        let pl4_ref = &pl4_opt;
        let mw_hi_ref = &mw_tr_hi;
        let h_hi = sc.spawn(move || {
            let mut n_hi = pl4_ref.clone();
            let mut nxt_hi = vec![0.0f64; n_st];
            let mut s_all_hi = vec![0.0f64; n_st];
            for l in 4..=k_win {
                let wl = win_w_ref[l];
                let wl2_hi = mul_hi(wl, wl);
                for s in 0..n_st {
                    s_all_hi[s] = add_hi(s_all_hi[s], mul_hi(wl2_hi, n_hi[s]));
                }
                if l < k_win {
                    nxt_hi.fill(0.0);
                    for tr in 0..n_tr {
                        let sout = tr_sout_ref[tr] as usize;
                        nxt_hi[sout] = add_hi(nxt_hi[sout], mul_hi(n_hi[tr_sin_ref[tr] as usize], mw_hi_ref[tr]));
                    }
                    std::mem::swap(&mut n_hi, &mut nxt_hi);
                }
            }
            s_all_hi
        });

        let mut n_lo = pl4_opt.clone();
        let mut nxt_lo = vec![0.0f64; n_st];
        let mut s_m0_lo = vec![0.0f64; n_st];
        let mut s_m_lo = vec![vec![0.0f64; n_st]; m_trunc + 1];
        for l in 4..=k_win {
            let wl = win_w[l];
            if l < k_win {
                let w_m0_lo = mul_lo(wl, win_w[l + 1]);
                for s in 0..n_st {
                    s_m0_lo[s] = add_lo(s_m0_lo[s], mul_lo(w_m0_lo, n_lo[s]));
                }
            }
            for m in 1..=m_trunc {
                if l + m <= k_win {
                    let wlm = win_w[l + m];
                    let wlm2_lo = mul_lo(wlm, wlm);
                    for s in 0..n_st {
                        s_m_lo[m][s] = add_lo(s_m_lo[m][s], mul_lo(wlm2_lo, n_lo[s]));
                    }
                }
            }
            if l < k_win {
                nxt_lo.fill(0.0);
                for tr in 0..n_tr {
                    let sout = tr_sout[tr] as usize;
                    nxt_lo[sout] = add_lo(nxt_lo[sout], mul_lo(n_lo[tr_sin[tr] as usize], mw_tr_lo[tr]));
                }
                std::mem::swap(&mut n_lo, &mut nxt_lo);
            }
        }
        let s_all_hi_res = h_hi.join().expect("n_hi thread panicked");
        (s_all_hi_res, (s_m0_lo, s_m_lo))
    });

    let mut den_hi = 0.0f64;
    for s in 0..n_st {
        den_hi = add_hi(den_hi, mul_hi(s_all_hi[s], mul_hi(v4_opt[s], v4_opt[s])));
    }

    let mut num_lo = 0.0f64;
    // m = 0 (strict ULP lower bound)
    for i in 0..m0_4_sin.len() {
        let (s1, s2, tr) = (m0_4_sin[i], m0_4_sout[i], m0_4_tr[i]);
        let t = mul_lo(
            mul_lo(mul_lo(2.0, inv_sql4_lo), s_m0_lo[s1]),
            mul_lo(om4[tr], mul_lo(v4_opt[s1], v4_opt[s2])),
        );
        num_lo = add_lo(num_lo, t);
    }
    let compute_p1_lo = |s_vec: &[f64]| -> Vec<f64> {
        let mut p1 = vec![0.0f64; n_p1_4];
        for k in 0..n_p1_4 {
            let mut acc = 0.0f64;
            for idx in p1_4_off[k]..p1_4_off[k + 1] {
                let term = mul_lo(
                    mul_lo(p1_4_cc_lo[idx], s_vec[p1_4_s0[idx]]),
                    mul_lo(om4[p1_4_trin[idx]], om4[p1_4_trout[idx]]),
                );
                acc = add_lo(acc, term);
            }
            p1[k] = acc;
        }
        p1
    };
    let inv_l2_lo = mul_lo(inv_l4_lo, inv_l4_lo);
    let inv_l3_lo = mul_lo(inv_l2_lo, inv_l4_lo);
    let inv_l4_p4_lo = mul_lo(inv_l2_lo, inv_l2_lo);
    let inv_l5_lo = mul_lo(inv_l4_p4_lo, inv_l4_lo);

    // m = 1
    let p1_m1 = compute_p1_lo(&s_m_lo[1]);
    let c48_l1_lo = mul_lo(48.0, inv_l4_lo);
    for k in 0..n_p1_4 {
        let t = mul_lo(mul_lo(c48_l1_lo, p1_m1[k]), mul_lo(v4_opt[p1_4_sin[k]], v4_opt[p1_4_sout[k]]));
        num_lo = add_lo(num_lo, t);
    }
    // m = 2
    let p1_m2 = compute_p1_lo(&s_m_lo[2]);
    let c48_l2_lo = mul_lo(48.0, inv_l2_lo);
    for i in 0..m2_4_p1.len() {
        let t = mul_lo(
            mul_lo(c48_l2_lo, p1_m2[m2_4_p1[i]]),
            mul_lo(
                mul_lo(om4[m2_4_trin[i]], om4[m2_4_trout[i]]),
                mul_lo(v4_opt[m2_4_sin[i]], v4_opt[m2_4_sout[i]]),
            ),
        );
        num_lo = add_lo(num_lo, t);
    }
    // m = 3
    let p1_m3 = compute_p1_lo(&s_m_lo[3]);
    let mut p2_m3 = vec![0.0f64; n_p2_4];
    for i in 0..m2_4_p1.len() {
        let dst = m2_4_p2[i];
        p2_m3[dst] = add_lo(p2_m3[dst], mul_lo(p1_m3[m2_4_p1[i]], mul_lo(om4[m2_4_trin[i]], om4[m2_4_trout[i]])));
    }
    let c48_l3_lo = mul_lo(48.0, inv_l3_lo);
    for i in 0..m3_4_p2.len() {
        let t = mul_lo(
            mul_lo(c48_l3_lo, p2_m3[m3_4_p2[i]]),
            mul_lo(
                mul_lo(om4[m3_4_trin[i]], om4[m3_4_trout[i]]),
                mul_lo(v4_opt[m3_4_sin[i]], v4_opt[m3_4_sout[i]]),
            ),
        );
        num_lo = add_lo(num_lo, t);
    }
    // m = 4
    let p1_m4 = compute_p1_lo(&s_m_lo[4]);
    let mut p2_m4 = vec![0.0f64; n_p2_4];
    for i in 0..m2_4_p1.len() {
        let dst = m2_4_p2[i];
        p2_m4[dst] = add_lo(p2_m4[dst], mul_lo(p1_m4[m2_4_p1[i]], mul_lo(om4[m2_4_trin[i]], om4[m2_4_trout[i]])));
    }
    let mut p3_m4 = vec![0.0f64; n_p3_4];
    for i in 0..m3_4_p2.len() {
        let dst = m3_4_p3[i];
        p3_m4[dst] = add_lo(p3_m4[dst], mul_lo(p2_m4[m3_4_p2[i]], mul_lo(om4[m3_4_trin[i]], om4[m3_4_trout[i]])));
    }
    let c48_l4_lo = mul_lo(48.0, inv_l4_p4_lo);
    for i in 0..m4_4_p3.len() {
        let t = mul_lo(
            mul_lo(c48_l4_lo, p3_m4[m4_4_p3[i]]),
            mul_lo(
                mul_lo(om4[m4_4_trin[i]], om4[m4_4_trout[i]]),
                mul_lo(v4_opt[m4_4_sin[i]], v4_opt[m4_4_sout[i]]),
            ),
        );
        num_lo = add_lo(num_lo, t);
    }
    // m = 5..=m_trunc (strict ULP-outward-rounded positive finite cascade)
    let wsq_lo: Vec<f64> = q3q5_tr
        .iter()
        .map(|&tr| mul_lo(mul_lo(om4[tr], om4[tr]), inv_l4_lo))
        .collect();
    let c48_l5_lo = mul_lo(48.0, inv_l5_lo);
    for m in 5..=m_trunc {
        let p1_mm = compute_p1_lo(&s_m_lo[m]);
        let mut p2_mm = vec![0.0f64; n_p2_4];
        for i in 0..m2_4_p1.len() {
            let dst = m2_4_p2[i];
            p2_mm[dst] = add_lo(p2_mm[dst], mul_lo(p1_mm[m2_4_p1[i]], mul_lo(om4[m2_4_trin[i]], om4[m2_4_trout[i]])));
        }
        let mut p3_mm = vec![0.0f64; n_p3_4];
        for i in 0..m3_4_p2.len() {
            let dst = m3_4_p3[i];
            p3_mm[dst] = add_lo(p3_mm[dst], mul_lo(p2_mm[m3_4_p2[i]], mul_lo(om4[m3_4_trin[i]], om4[m3_4_trout[i]])));
        }
        let mut wm4_mm = vec![0.0f64; n_q3q4];
        for i in 0..m4_4_p3.len() {
            let dst = m4_4_q4[i];
            wm4_mm[dst] = add_lo(wm4_mm[dst], mul_lo(p3_mm[m4_4_p3[i]], mul_lo(om4[m4_4_trin[i]], om4[m4_4_trout[i]])));
        }
        let mut cur_mm = vec![0.0f64; n_q3q4];
        for i in 0..m5_4_fr.len() {
            let dst = m5_4_to[i];
            cur_mm[dst] = add_lo(cur_mm[dst], mul_lo(wm4_mm[m5_4_fr[i]], mul_lo(om4[m5_4_trin[i]], om4[m5_4_trout[i]])));
        }
        let mut nxt_mm = vec![0.0f64; n_q3q4];
        for _ in 5..m {
            nxt_mm.fill(0.0);
            for i in 0..q3q5_fr.len() {
                let dst = q3q5_to[i];
                nxt_mm[dst] = add_lo(nxt_mm[dst], mul_lo(cur_mm[q3q5_fr[i]], wsq_lo[i]));
            }
            std::mem::swap(&mut cur_mm, &mut nxt_mm);
        }
        for q in 0..n_q3q4 {
            let s = q3q4_st[q];
            let t = mul_lo(mul_lo(c48_l5_lo, cur_mm[q]), mul_lo(v4_opt[s], v4_opt[s]));
            num_lo = add_lo(num_lo, t);
        }
    }
    assert!(num_lo.is_finite() && num_lo > 0.0 && den_hi.is_finite() && den_hi > 0.0);
    let l4p_finite_cert = div_lo(num_lo, den_hi);

    let l_den_u64 = 1_000_000_000u64;
    let mut l_num_u64 = mul_lo(l4p_finite_cert, l_den_u64 as f64).floor() as u64;
    while div_hi(l_num_u64 as f64, l_den_u64 as f64) > l4p_finite_cert {
        l_num_u64 -= 1;
    }
    assert!(div_hi(l_num_u64 as f64, l_den_u64 as f64) <= l4p_finite_cert);
    let best_l_num = BigUint::from_u64(l_num_u64);
    let best_l_den = BigUint::from_u64(l_den_u64);
    let best_l_f64 = (l_num_u64 as f64) / (l_den_u64 as f64);
    println!(
        "[cf-4p-cert] STRICT ULP-OUTWARD-ROUNDED FINITE-SUPPORT K={} (m<={}) L_cert = {:.9} (asymp L_4p = {:.9}, {:.2}s)",
        k_win, m_trunc, best_l_f64, l4p_asymp, t0.elapsed().as_secs_f64()
    );

    // 6. Exact BigInt survivor audit across ALL 17 algebraic candidates (H <= 5, deg <= 4)
    //    Primary self-contained certified bracket: [L_cert, U_5] (or U_4 in smoke mode).
    //    External Depth-7 reference U_7 = 789343379044279 / 68979860000000 from spectral-depth8-rust
    //    (reported for comparison only, not re-certified in this crate).
    let u_cert_num_b = u_num;
    let u_cert_den_b = u_den;
    let external_u7_ref_num = BigUint::from_u64(789_343_379_044_279);
    let external_u7_ref_den = BigUint::from_u64(68_979_860_000_000);

    let mut elim_u_cert = 0usize;
    let mut surv_u_cert = 0usize;
    let mut elim_u7 = 0usize;
    let mut surv_u7 = 0usize;
    let mut candidates_out = Vec::with_capacity(17);
    let mut cubic_killed = false;
    let mut cubic_margin = 0.0f64;

    for c in &SURVIVOR_CANDIDATES_17 {
        let root = bisect_root_in_window(c.coeffs, 11.4424, 11.4432);
        let s_lo = poly_sign_at_rat_big(c.coeffs, &best_l_num, &best_l_den);
        let s_uc = poly_sign_at_rat_big(c.coeffs, &u_cert_num_b, &u_cert_den_b);
        let s_u7 = poly_sign_at_rat_big(c.coeffs, &external_u7_ref_num, &external_u7_ref_den);
        let in_uc = s_lo == 0 || s_uc == 0 || s_lo != s_uc;
        let in_u7 = s_lo == 0 || s_u7 == 0 || s_lo != s_u7;
        if in_uc {
            surv_u_cert += 1;
        } else {
            elim_u_cert += 1;
        }
        if in_u7 {
            surv_u7 += 1;
        } else {
            elim_u7 += 1;
        }
        let st_uc = if in_uc { "SURVIVES" } else { "ELIMINATED" };
        let st_u7 = if in_u7 { "SURVIVES" } else { "ELIMINATED" };
        if c.id == 1 {
            cubic_killed = !in_uc;
            cubic_margin = best_l_f64 - root;
        }
        candidates_out.push((c.id, c.degree, c.height, root, st_uc, st_u7));
    }

    let prior_num = BigUint::from_u64(11_442_346_654);
    let prior_den = BigUint::from_u64(1_000_000_000);
    let s_prior = poly_sign_at_rat_big(&[3, -3, 3, -1], &prior_num, &prior_den);
    let s_new = poly_sign_at_rat_big(&[3, -3, 3, -1], &best_l_num, &best_l_den);
    let neg_cubic_flip = s_prior == -1 && (if cubic_killed { s_new == 1 } else { true });
    assert_eq!(s_prior, -1);

    println!(
        "[survivors] L_cert={:.9} vs U_{}={:.9}: ELIMINATED {}/17 ({} remain); cubic 11.442493334 killed={} (margin={:+.2e})",
        best_l_f64, u_depth, u_f64, elim_u_cert, surv_u_cert, cubic_killed, cubic_margin
    );

    SpectralSurvivorReport {
        upper_depth: u_depth,
        upper_states: u_states,
        upper_flags: u_flags,
        upper_reg24_ok: u_reg,
        upper_shells_0_7_ok: u_sh,
        upper_cert_num: u_cert_num_b.to_dec(),
        upper_cert_den: u_cert_den_b.to_dec(),
        upper_cert_f64: u_f64,
        neg_ctrl_corrupt_schur_rejected: neg_schur_ok,
        l1_pair_exact: l1_exact,
        l2_triple_exact: l2_exact,
        l3_quad_exact: l3_exact,
        l4p_split_quads: k_split,
        l4p_total_states: n_st,
        l4p_total_transitions: n_tr,
        l4p_mass_fraction_split: mass_split,
        l4p_lift_parity_err: lift_lam_err.max(pl_lump_err),
        l4p_asymp_exact: l4p_asymp,
        l4p_cert_window_k: k_win,
        l4p_cert_m_trunc: m_trunc,
        l4p_finite_cert_f64: l4p_finite_cert,
        best_lower_cert_num: best_l_num.to_dec(),
        best_lower_cert_den: best_l_den.to_dec(),
        best_lower_cert_f64: best_l_f64,
        cubic_survivor_killed: cubic_killed,
        cubic_survivor_margin: cubic_margin,
        neg_ctrl_cubic_sign_flip_verified: neg_cubic_flip,
        eliminated_count_vs_u_cert: elim_u_cert,
        survivors_remaining_vs_u_cert: surv_u_cert,
        eliminated_count_vs_u7: elim_u7,
        survivors_remaining_vs_u7: surv_u7,
        candidates: candidates_out,
        elapsed_ms: t0.elapsed().as_secs_f64() * 1000.0,
    }
}
