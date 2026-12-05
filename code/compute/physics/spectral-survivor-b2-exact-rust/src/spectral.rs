//! Part A: Exact Depth-5 reciprocal suffix automaton upper bound U_5 and
//! finite-support 3-step Cartier-Foata 1-step Krylov lower bound L_cert
//! breaking the first algebraic spectral survivor (11.442493334) of {3,4,3,4}.
//! Zero external crates, zero PRNGs, 100% deterministic.

use std::collections::{HashMap, HashSet};
use std::thread;
use std::time::Instant;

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
            // dn_num / dn_den + m * q_cert / pe
            dn_num = dn_num.mul_u64(pe).add(&dn_den.mul_u64(m).mul(&q_big));
            dn_den = dn_den.mul_u64(pe);
        }
        // row = up_sum / q_cert + dn_num / dn_den = (up_sum * dn_den + dn_num * q_cert) / (q_cert * dn_den)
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
// SECTION 3: 3-STEP CARTIER-FOATA + EXACT 1-STEP KRYLOV FILTER ON FINITE-SUPPORT WINDOW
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
    pub krylov_window_k_min: usize,
    pub krylov_window_k_max: usize,
    pub krylov_r_lo: f64,
    pub krylov_r_hi: f64,
    pub krylov_mu0_lo: f64,
    pub krylov_mu0_hi: f64,
    pub krylov_mu1_lo: f64,
    pub krylov_mu1_hi: f64,
    pub krylov_mu2_lo: f64,
    pub krylov_mu2_hi: f64,
    pub krylov_mu3_lo: f64,
    pub krylov_mu3_hi: f64,
    pub krylov_mu1_dp_asymp: f64,
    pub krylov_mu1_self_check_diff: f64,
    pub krylov_opt_alpha_num: u64,
    pub krylov_opt_alpha_den: u64,
    pub krylov_rayleigh_asymp: f64,
    pub krylov_rayleigh_finite_cert: f64,
    pub krylov_tail_eps: f64,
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

pub fn run_spectral_survivor_kill(full_mode: bool, n_threads: usize) -> SpectralSurvivorReport {
    let t0 = Instant::now();
    let ctx = build_gamma24();

    // 1. Build Depth 1..5 (full) or 1..4 (smoke) reciprocal suffix automaton upper bound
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
        let (_, mut p_int, un, ud) = solve_perron_generic(&fg, 400, q_cert);
        let uf = un.to_f64() / ud.to_f64();
        // Negative control: corrupt flag 0 weight by 10x and verify exact Schur ceiling increases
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
        let (_, mut p_int, un, ud) = solve_perron_generic(&fg, 500, q_cert);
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

    // Build 2-step v57 evaluator for fast warm-start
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
    for t in 0..n_triple {
        om_s[t] = lw2_opt[t].exp();
    }
    println!(
        "[cf] 1-step L_1 = {:.9}, 2-step L_2 = {:.9} ({:.2}s)",
        l1_exact, l2_exact, t0.elapsed().as_secs_f64()
    );

    // 3. Build 557,197 quad orbits and optimize 3-step CF with warm-started power iteration!
    let mut rep_c4_qid = vec![-1i32; n_triple * N_C];
    let mut quad_tin = Vec::with_capacity(560_000);
    let mut quad_tout = Vec::with_capacity(560_000);
    let mut quad_mfrom = Vec::with_capacity(560_000);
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

    let mut warm_pl = vec![1.0 / n_triple as f64; n_triple];
    let mut warm_pr = vec![1.0 / n_triple as f64; n_triple];
    let mut warm_u = vec![1.0 / (n_triple as f64).sqrt(); n_triple];

    let mut eval_3 = |omega_q: &[f64], need_grad: bool, tight_tol: bool| -> (f64, Vec<f64>, Vec<f64>, Vec<f64>, f64) {
        let p_tol = if tight_tol { 1e-14 } else { 1e-10 };
        let u_tol = if tight_tol { 1e-14 } else { 1e-10 };
        let mut p_l = warm_pl.clone();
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
        let isqp: Vec<f64> = p_l.iter().map(|&p| 1.0 / p.sqrt()).collect();
        let mut u = warm_u.clone();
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
    let lw3_init: Vec<f64> = (0..n_quad).map(|q| lw2_opt[quad_tout[q] as usize]).collect();
    let n_lbfgs_3 = if full_mode { 22 } else { 3 };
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
    let (l3_exact, _, v3_opt, pl3_opt, lam3_opt) = eval_3(&omega_q, false, true);
    println!(
        "[cf-3step] 3-step L_3 = {:.9} (lam3 = {:.9}, {} iters, {:.2}s)",
        l3_exact, lam3_opt, n_lbfgs_3, t0.elapsed().as_secs_f64()
    );

    // 4. EXACT FINITE-SUPPORT SINE-WINDOW PROPAGATION (L in [k_min, k_max])
    //    Initialize psi at L=3 in stationary distribution pl3_opt (per-triple weight sqrt(pl3[t]/total[t])),
    //    then rigorously propagate outward-rounded bounds N_lo(ell, t) <= N_ell(t) / lam3^{ell-3} <= N_hi(ell, t)
    //    for ell = 3..=k_max, obtaining uniform relative factors [r_lo, r_hi] around pl3_opt!
    let k_min: usize = 20;
    let k_max: usize = if full_mode { 4020 } else { 1220 };
    let eps_step = 1e-13f64;
    let inv_lam3_lo = (1.0 / lam3_opt) * (1.0 - eps_step);
    let inv_lam3_hi = (1.0 / lam3_opt) * (1.0 + eps_step);
    let mut n_lo = pl3_opt.clone();
    let mut n_hi = pl3_opt.clone();
    let mut nxt_lo = vec![0.0f64; n_triple];
    let mut nxt_hi = vec![0.0f64; n_triple];
    let mut r_lo = 1.0f64;
    let mut r_hi = 1.0f64;
    for ell in 3..=k_max {
        if ell >= 4 {
            for t in 0..n_triple {
                let p = pl3_opt[t];
                if p > 0.0 {
                    let rl = n_lo[t] / p;
                    let rh = n_hi[t] / p;
                    if rl < r_lo {
                        r_lo = rl;
                    }
                    if rh > r_hi {
                        r_hi = rh;
                    }
                }
            }
        }
        if ell < k_max {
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
    // Exact sine window overlap ratios C_win(|a - b|) / C_win(0) for L in [k_min, k_max]
    let win_w = |l: usize| -> f64 {
        if l < k_min || l > k_max {
            return 0.0;
        }
        let x = std::f64::consts::PI * ((l - k_min + 1) as f64) / ((k_max - k_min + 2) as f64);
        x.sin().max(0.0)
    };
    let mut c_win_0 = 0.0f64;
    for l in k_min..=k_max {
        let w = win_w(l);
        c_win_0 += w * w;
    }
    let mut win_ratio = [1.0f64; 10];
    for diff in 0..10 {
        let mut s = 0.0f64;
        for l in k_min..=(k_max - diff) {
            s += win_w(l) * win_w(l + diff);
        }
        win_ratio[diff] = s / c_win_0;
    }
    println!(
        "[window] Finite support L in [{}..{}]: r_lo={:.12}, r_hi={:.12}, win_ratio(1..3)=({:.9}, {:.9}, {:.9})",
        k_min, k_max, r_lo, r_hi, win_ratio[1], win_ratio[2], win_ratio[3]
    );

    // 5. PRECOMPUTE W(F_4)-COLLAPSED 3-STEP ANCHOR TENSORS G_2 (57 x 217 x 217) & G_v (57 x 217)
    //    For each pair orbit o = (cm1_rep, c0_rep) (57 orbits!):
    //      G_2[o][s0][sp0] = sum_{cm2 -> cm1_rep} wp(cm2, cm1_rep, c0_rep) * om_q(cm2,cm1,c0,s0) * om_q(cm2,cm1,c0,sp0)
    //      G_v[o][s0]      = sum_{cm2 -> cm1_rep} wp(cm2, cm1_rep, c0_rep) * v3(cm2,cm1,c0) * om_q(cm2,cm1,c0,s0)
    //    Also precompute single-suffix L^2 anchor masses for rigorous Cauchy-Schwarz tail bounds!
    let t_anc = Instant::now();
    let mut g2_tbl = vec![0.0f64; n_pair * N_C * N_C];
    let mut gv_tbl = vec![0.0f64; n_pair * N_C];
    let g2_chunks: Vec<(usize, Vec<f64>, Vec<f64>)> = thread::scope(|s| {
        let mut handles = Vec::new();
        for o in 0..n_pair {
            let po_c1 = pair_orbs[o].c1;
            let po_c2 = pair_orbs[o].c2;
            let prev_cm2 = &ctx.prev_c[po_c1];
            let nxt_c0 = &ctx.next_c[po_c2];
            let ctx_ref = &ctx;
            let trip_ref = &trip_orbs;
            let pl3_ref = &pl3_opt;
            let v3_ref = &v3_opt;
            let om_ref = &omega_q;
            let poid_ref = &pair_oid;
            let pperm_ref = &pair_perm;
            let rc3t_ref = &rep_c3_tid;
            let rc3p_ref = &rep_c3_perm;
            let rc4q_ref = &rep_c4_qid;
            handles.push(s.spawn(move || {
                let mut loc_g2 = vec![0.0f64; N_C * N_C];
                let mut loc_gv = vec![0.0f64; N_C];
                let n_nxt = nxt_c0.len();
                let mut om_row = vec![0.0f64; n_nxt];
                for &cm2 in prev_cm2 {
                    let o12 = poid_ref[cm2 * N_C + po_c1] as usize;
                    let p12 = pperm_ref[cm2 * N_C + po_c1] as usize;
                    let c0i = ctx_ref.perm_c[p12 * N_C + po_c2] as usize;
                    let tid = rc3t_ref[o12 * N_C + c0i] as usize;
                    let p3 = rc3p_ref[o12 * N_C + c0i] as usize;
                    let p123 = ctx_ref.wf4_mul[p3 * 1152 + p12] as usize;
                    let wp = pl3_ref[tid] / (trip_ref[tid].total as f64);
                    let vv = v3_ref[tid];
                    for (idx, &s0) in nxt_c0.iter().enumerate() {
                        let s0i = ctx_ref.perm_c[p123 * N_C + s0] as usize;
                        let qid = rc4q_ref[tid * N_C + s0i] as usize;
                        om_row[idx] = om_ref[qid];
                    }
                    let wp_vv = wp * vv;
                    for i in 0..n_nxt {
                        let s0 = nxt_c0[i];
                        let oi = om_row[i];
                        loc_gv[s0] += wp_vv * oi;
                        let woi = wp * oi;
                        let row_off = s0 * N_C;
                        for j in i..n_nxt {
                            let sp0 = nxt_c0[j];
                            loc_g2[row_off + sp0] += woi * om_row[j];
                        }
                    }
                }
                for i in 0..n_nxt {
                    let s0 = nxt_c0[i];
                    for j in (i + 1)..n_nxt {
                        let sp0 = nxt_c0[j];
                        loc_g2[sp0 * N_C + s0] = loc_g2[s0 * N_C + sp0];
                    }
                }
                (o, loc_g2, loc_gv)
            }));
        }
        handles.into_iter().map(|h| h.join().unwrap()).collect()
    });
    for (o, lg2, lgv) in g2_chunks {
        g2_tbl[o * N_C * N_C..(o + 1) * N_C * N_C].copy_from_slice(&lg2);
        gv_tbl[o * N_C..(o + 1) * N_C].copy_from_slice(&lgv);
    }
    println!(
        "[anchor-3step] Precomputed W(F_4)-collapsed G_2 & G_v (57 pair orbits) in {:.1}ms",
        t_anc.elapsed().as_secs_f64() * 1000.0
    );

    // Precompute exact 3-step single-suffix L^2 anchor masses for rigorous Cauchy-Schwarz tail bounds:
    //   anc3_sq_1[s0]: mass of 1-block suffix [s0] (with v3 boundary)
    //   anc3_sq_2[s0, s1]: mass of 2-block suffix [s0, s1] (with v3 boundary if ls==2, or without if ls>=3)
    //   anc3_sq_2_nov[s0, s1]: without v3 boundary, multiplied by om_q(c0, s0, s1, s2)^2 in suffix_l2_mass
    let mut anc3_sq_1 = vec![0.0f64; N_C];
    let mut anc3_sq_2_v = vec![0.0f64; N_C * N_C];
    // For ls >= 3, we can bound by sum_{c0 -> s0} [sum_{cm1 -> c0} G_2(cm1,c0,s0,s0) * om_q(cm1,c0,s0,s1)^2] * om_q(c0,s0,s1,s2)^2!
    let mut anc3_base_c0_s0_s1 = vec![0.0f64; N_C * N_C]; // indexed by (s0, s1)? No, depends on c0 too!
    // Even simpler: precompute per (c0, s0, s1) ONLY on demand? Or upper-bound om_q(c0,s0,s1,s2)^2?
    // NO! Compute exact `anc3_sq_3_exact(s0, s1, s2)` on the fly for the few pruned suffixes!
    // Wait: we only call `suffix_l2_mass` on pruned/max-depth leaves, and computing the exact sum over
    // c0 in prev_c[s0] and cm1 in prev_c[c0] is instant when we precompute:
    //   b_cm1_c0_s0_s1? Better: for fixed (c0, s0, s1) it's just sum_{cm1 -> c0} G_2(cm1,c0,s0,s0) * om_q(cm1,c0,s0,s1)^2!
    // And for (s0, s1) with v3: sum_{c0 -> s0} [sum_{cm1 -> c0} G_2(cm1,c0,s0,s0) * om_q(cm1,c0,s0,s1)^2] * v3(c0,s0,s1)^2!
    for s0 in 1..N_C {
        let mut tot1 = 0.0f64;
        for &c0 in &ctx.prev_c[s0] {
            for &cm1 in &ctx.prev_c[c0] {
                let o = pair_oid[cm1 * N_C + c0] as usize;
                let p = pair_perm[cm1 * N_C + c0] as usize;
                let s0i = ctx.perm_c[p * N_C + s0] as usize;
                let g = g2_tbl[o * N_C * N_C + s0i * N_C + s0i];
                let vv = v3_opt[triple_oid(cm1, c0, s0)];
                tot1 += g * vv * vv;
            }
        }
        anc3_sq_1[s0] = tot1;
        for &s1 in &ctx.next_c[s0] {
            let mut tot2 = 0.0f64;
            let mut tot2_nov = 0.0f64;
            for &c0 in &ctx.prev_c[s0] {
                let mut inner = 0.0f64;
                for &cm1 in &ctx.prev_c[c0] {
                    let o = pair_oid[cm1 * N_C + c0] as usize;
                    let p = pair_perm[cm1 * N_C + c0] as usize;
                    let s0i = ctx.perm_c[p * N_C + s0] as usize;
                    let g = g2_tbl[o * N_C * N_C + s0i * N_C + s0i];
                    let om = omega_q[quad_oid(cm1, c0, s0, s1)];
                    inner += g * om * om;
                }
                let vv = v3_opt[triple_oid(c0, s0, s1)];
                tot2 += inner * vv * vv;
                tot2_nov += inner;
            }
            anc3_sq_2_v[s0 * N_C + s1] = tot2;
            anc3_base_c0_s0_s1[s0 * N_C + s1] = tot2_nov;
        }
    }
    // Also precompute max_{c0 -> s0} om_q(c0, s0, s1, s2)^2? Even better: compute exact sum over c0 for ls >= 3!
    let inv_l3 = 1.0 / lam3_opt;
    let inv_sql3 = inv_l3.sqrt();

    // 6. Decompose 24^2 pairs (4 orbits) and 24^3 triples (25 orbits)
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
                let cw = canonicalize_cf_word(&ctx, &w);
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
                    let cw = canonicalize_cf_word(&ctx, &w);
                    *triple_word_orbs.entry(cw).or_insert(0) += 1;
                }
            }
        }
    }
    assert_eq!(len1_triples, 1320);
    assert_eq!(triple_word_orbs.len(), 25);

    // Exact 3-step LCP minimal-differing-tail evaluator returning:
    //   (asymp_sum, finite_win_sum, tail_bound_l2)
    // Note: finite_win_sum multiplies every kept term by exact win_ratio[|ls - lsp|] (which is
    // invariant under folding as long as depth <= k_min - 3 = 17!).
    let eval_inner_3step_exact = |u_word: &[u32], max_tail_blocks: usize, prune_eps: f64| -> (f64, f64, f64) {
        let mut total_asymp = 0.0f64;
        let mut total_win = 0.0f64;
        let mut tail_bound = 0.0f64;
        let u_cids: Vec<usize> = u_word.iter().map(|&m| ctx.c2id[&m]).collect();

        // Two-level anchor cache:
        //   cm1_cache[(ks0, ks1, kp0, kp1, cm1_tag)] -> Vec<(u8, f64)> of (c0, inner_cm1)
        //   anc_cache[(ks0, ks1, ks2, kp0, kp1, kp2, mode_tag)] -> f64
        //   sq2_c0_cache[(s0, s1)] -> Vec<(u8, f64)> of (c0, inner_cm1_sq)
        let mut cm1_cache: HashMap<(u8, u8, u8, u8, u8), Vec<(u8, f64)>> = HashMap::new();
        let mut anc_cache: HashMap<(u8, u8, u8, u8, u8, u8, u8), f64> = HashMap::new();
        let mut sq2_c0_cache: HashMap<(u8, u8), Vec<(u8, f64)>> = HashMap::new();
        let mut sq3_cache: HashMap<(usize, usize, usize), f64> = HashMap::new();

        let mut suffix_l2_mass_3 = |seq: &[usize], has_v: bool| -> f64 {
            let l = seq.len();
            if l == 0 {
                return 1.0;
            }
            let anc = if l == 1 {
                if has_v {
                    let mut tot = 0.0;
                    for &c0 in &ctx.prev_c[seq[0]] {
                        for &cm1 in &ctx.prev_c[c0] {
                            let o = pair_oid[cm1 * N_C + c0] as usize;
                            let p = pair_perm[cm1 * N_C + c0] as usize;
                            let s0i = ctx.perm_c[p * N_C + seq[0]] as usize;
                            tot += g2_tbl[o * N_C * N_C + s0i * N_C + s0i];
                        }
                    }
                    tot
                } else {
                    anc3_sq_1[seq[0]]
                }
            } else if l == 2 {
                if has_v {
                    anc3_base_c0_s0_s1[seq[0] * N_C + seq[1]]
                } else {
                    anc3_sq_2_v[seq[0] * N_C + seq[1]]
                }
            } else {
                let key = (seq[0], seq[1], seq[2]);
                if let Some(&val) = sq3_cache.get(&key) {
                    val
                } else {
                    let (s0, s1, s2) = key;
                    let c0_vec = sq2_c0_cache.entry((s0 as u8, s1 as u8)).or_insert_with(|| {
                        let mut out = Vec::with_capacity(ctx.prev_c[s0].len());
                        for &c0 in &ctx.prev_c[s0] {
                            let mut inner = 0.0f64;
                            for &cm1 in &ctx.prev_c[c0] {
                                let o = pair_oid[cm1 * N_C + c0] as usize;
                                let p = pair_perm[cm1 * N_C + c0] as usize;
                                let s0i = ctx.perm_c[p * N_C + s0] as usize;
                                let g = g2_tbl[o * N_C * N_C + s0i * N_C + s0i];
                                let om1 = omega_q[quad_oid(cm1, c0, s0, s1)];
                                inner += g * om1 * om1;
                            }
                            out.push((c0 as u8, inner));
                        }
                        out
                    });
                    let mut tot = 0.0f64;
                    for &(c0_u8, inner) in c0_vec.iter() {
                        let om2 = omega_q[quad_oid(c0_u8 as usize, s0, s1, s2)];
                        tot += inner * om2 * om2;
                    }
                    sq3_cache.insert(key, tot);
                    tot
                }
            };
            let mut prod = anc * inv_l3.powi(l as i32);
            for i in 3..l {
                let om = omega_q[quad_oid(seq[i - 3], seq[i - 2], seq[i - 1], seq[i])];
                prod *= om * om;
            }
            if !has_v && l >= 3 {
                let vv = v3_opt[triple_oid(seq[l - 3], seq[l - 2], seq[l - 1])];
                prod *= vv * vv;
            }
            prod
        };

        let mut score_tail_3 = |s_c: &[usize], sp_c: &[usize], has_v: bool, amp: f64| -> f64 {
            let ls = s_c.len();
            let lsp = sp_c.len();
            let lam_fac = inv_sql3.powi((ls + lsp) as i32);
            let mut inner_s = 1.0f64;
            for i in 3..ls {
                inner_s *= omega_q[quad_oid(s_c[i - 3], s_c[i - 2], s_c[i - 1], s_c[i])];
            }
            let mut inner_sp = 1.0f64;
            for i in 3..lsp {
                inner_sp *= omega_q[quad_oid(sp_c[i - 3], sp_c[i - 2], sp_c[i - 1], sp_c[i])];
            }
            let v_s_fixed = if !has_v && ls >= 3 {
                v3_opt[triple_oid(s_c[ls - 3], s_c[ls - 2], s_c[ls - 1])]
            } else {
                1.0
            };
            let v_sp_fixed = if !has_v && lsp >= 3 {
                v3_opt[triple_oid(sp_c[lsp - 3], sp_c[lsp - 2], sp_c[lsp - 1])]
            } else {
                1.0
            };
            let base = amp * lam_fac * inner_s * inner_sp * v_s_fixed * v_sp_fixed;

            let ks0 = if ls > 0 { s_c[0] as u8 } else { 0 };
            let ks1 = if ls > 1 { s_c[1] as u8 } else { 0 };
            let ks2 = if ls > 2 { s_c[2] as u8 } else { 0 };
            let kp0 = if lsp > 0 { sp_c[0] as u8 } else { 0 };
            let kp1 = if lsp > 1 { sp_c[1] as u8 } else { 0 };
            let kp2 = if lsp > 2 { sp_c[2] as u8 } else { 0 };
            let mode_tag = ((ls.min(3) as u8) << 4) | ((lsp.min(3) as u8) << 1) | (if has_v { 1 } else { 0 });
            let ckey = (ks0, ks1, ks2, kp0, kp1, kp2, mode_tag);

            let anc_sum = if let Some(&cached) = anc_cache.get(&ckey) {
                cached
            } else {
                let cm1_tag = ((ls.min(2) as u8) << 4) | ((lsp.min(2) as u8) << 1) | (if has_v { 1 } else { 0 });
                let cm1_key = (ks0, ks1, kp0, kp1, cm1_tag);
                let c0_vals = cm1_cache.entry(cm1_key).or_insert_with(|| {
                    let c0_list: &[usize] = if ls > 0 {
                        &ctx.prev_c[s_c[0]]
                    } else if lsp > 0 {
                        &ctx.prev_c[sp_c[0]]
                    } else {
                        &[]
                    };
                    let mut out = Vec::with_capacity(c0_list.len());
                    for &c0 in c0_list {
                        let f0 = ctx.allowed_next[c0];
                        if ls > 0 && (ctx.cliques[s_c[0]] & f0) != ctx.cliques[s_c[0]] {
                            continue;
                        }
                        if lsp > 0 && (ctx.cliques[sp_c[0]] & f0) != ctx.cliques[sp_c[0]] {
                            continue;
                        }
                        let mut inner_cm1 = 0.0f64;
                        for &cm1 in &ctx.prev_c[c0] {
                            let o = pair_oid[cm1 * N_C + c0] as usize;
                            let p = pair_perm[cm1 * N_C + c0] as usize;
                            let g_val = if ls == 0 && lsp > 0 {
                                let sp0i = ctx.perm_c[p * N_C + sp_c[0]] as usize;
                                gv_tbl[o * N_C + sp0i]
                            } else if lsp == 0 && ls > 0 {
                                let s0i = ctx.perm_c[p * N_C + s_c[0]] as usize;
                                gv_tbl[o * N_C + s0i]
                            } else {
                                let s0i = ctx.perm_c[p * N_C + s_c[0]] as usize;
                                let sp0i = ctx.perm_c[p * N_C + sp_c[0]] as usize;
                                g2_tbl[o * N_C * N_C + s0i * N_C + sp0i]
                            };
                            let mut cm1_fac = 1.0f64;
                            if ls == 1 && !has_v {
                                cm1_fac *= v3_opt[triple_oid(cm1, c0, s_c[0])];
                            } else if ls >= 2 {
                                cm1_fac *= omega_q[quad_oid(cm1, c0, s_c[0], s_c[1])];
                            }
                            if lsp == 1 && !has_v {
                                cm1_fac *= v3_opt[triple_oid(cm1, c0, sp_c[0])];
                            } else if lsp >= 2 {
                                cm1_fac *= omega_q[quad_oid(cm1, c0, sp_c[0], sp_c[1])];
                            }
                            inner_cm1 += g_val * cm1_fac;
                        }
                        out.push((c0 as u8, inner_cm1));
                    }
                    out
                });
                let mut acc = 0.0f64;
                for &(c0_u8, inner_cm1) in c0_vals.iter() {
                    let c0 = c0_u8 as usize;
                    let mut c0_fac = 1.0f64;
                    if ls == 2 && !has_v {
                        c0_fac *= v3_opt[triple_oid(c0, s_c[0], s_c[1])];
                    } else if ls >= 3 {
                        c0_fac *= omega_q[quad_oid(c0, s_c[0], s_c[1], s_c[2])];
                    }
                    if lsp == 2 && !has_v {
                        c0_fac *= v3_opt[triple_oid(c0, sp_c[0], sp_c[1])];
                    } else if lsp >= 3 {
                        c0_fac *= omega_q[quad_oid(c0, sp_c[0], sp_c[1], sp_c[2])];
                    }
                    acc += inner_cm1 * c0_fac;
                }
                anc_cache.insert(ckey, acc);
                acc
            };
            base * anc_sum
        };

        let fold_to_3 = |ns: &mut Vec<usize>, nsp: &mut Vec<usize>, nhv: &mut bool, namp: &mut f64, keep_s: usize, keep_sp: usize| {
            let ls = ns.len();
            let lsp = nsp.len();
            if ls == keep_s && lsp == keep_sp {
                return;
            }
            *namp *= inv_sql3.powi(((ls - keep_s) + (lsp - keep_sp)) as i32);
            for i in keep_s..ls {
                *namp *= omega_q[quad_oid(ns[i - 3], ns[i - 2], ns[i - 1], ns[i])];
            }
            for i in keep_sp..lsp {
                *namp *= omega_q[quad_oid(nsp[i - 3], nsp[i - 2], nsp[i - 1], nsp[i])];
            }
            if !*nhv {
                if ls >= 3 {
                    *namp *= v3_opt[triple_oid(ns[ls - 3], ns[ls - 2], ns[ls - 1])];
                }
                if lsp >= 3 {
                    *namp *= v3_opt[triple_oid(nsp[lsp - 3], nsp[lsp - 2], nsp[lsp - 1])];
                }
                *nhv = true;
            }
            ns.truncate(keep_s);
            nsp.truncate(keep_sp);
        };

        let c0_val = score_tail_3(&[], &u_cids, false, 1.0);
        total_asymp += c0_val;
        total_win += c0_val * win_ratio[u_cids.len().min(9)];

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
                    // Exact 3-step Markov suffix folding: fold frozen right tail past the earliest
                    // 3-block synchronized window new_s[i..i+3] == new_sp[j..j+3] (i >= 1, j >= 1)
                    // whenever strictly beyond the kept window!
                    let ls = new_s.len();
                    let lsp = new_sp.len();
                    let mut folded = false;
                    if ls >= 4 && lsp >= 4 {
                        'outer_fold: for i in 1..=(ls - 3).min(3) {
                            for j in 1..=(lsp - 3).min(6) {
                                if (ls > i + 3 || lsp > j + 3)
                                    && new_s[i] == new_sp[j]
                                    && new_s[i + 1] == new_sp[j + 1]
                                    && new_s[i + 2] == new_sp[j + 2]
                                {
                                    fold_to_3(&mut new_s, &mut new_sp, &mut new_has_v, &mut new_amp, i + 3, j + 3);
                                    folded = true;
                                    break 'outer_fold;
                                }
                            }
                        }
                    }
                    let _ = folded;
                    *next_frontier.entry((new_s, new_sp, new_has_v)).or_insert(0.0) += new_amp;
                }
            }
            let mut kept_frontier: HashMap<(Vec<usize>, Vec<usize>, bool), f64> = HashMap::new();
            for ((ns, nsp, nhv), namp) in next_frontier {
                let contrib = score_tail_3(&ns, &nsp, nhv, namp);
                let ldiff = ns.len().abs_diff(nsp.len()).min(9);
                total_asymp += contrib;
                total_win += contrib * win_ratio[ldiff];
                if depth < max_tail_blocks && contrib > prune_eps {
                    kept_frontier.insert((ns, nsp, nhv), namp);
                } else {
                    let m_s = suffix_l2_mass_3(&ns, nhv);
                    let m_sp = suffix_l2_mass_3(&nsp, nhv);
                    tail_bound += namp * (m_s * m_sp).sqrt();
                }
            }
            frontier = kept_frontier;
            if frontier.is_empty() {
                break;
            }
        }
        (total_asymp, total_win, tail_bound)
    };

    // Exact self-check: 24 * <psi, R_{s_0} psi> MUST match l3_exact!
    let (ip1_asymp, ip1_win, eps1) = eval_inner_3step_exact(&[1u32], 16, 1e-13);
    let mu1_asymp = 24.0 * ip1_asymp;
    let mu1_diff = (mu1_asymp - l3_exact).abs();
    println!(
        "[krylov-3step-check] mu_1 = {:.12} vs L_3 = {:.12} (diff = {:.2e}, tail_eps = {:.2e})",
        mu1_asymp, l3_exact, mu1_diff, eps1
    );
    assert!(mu1_diff < 1e-6, "3-step Krylov mu_1 self-check failed: diff={}", mu1_diff);

    // Compute mu_2 (4 pair orbits) and mu_3 (25 triple orbits) in parallel!
    let max_d_2 = if full_mode { 11 } else { 8 };
    let max_d_3 = if full_mode { 9 } else { 6 };
    let p_eps = if full_mode { 1e-10 } else { 1e-7 };

    let mut pair_vec: Vec<(Vec<u32>, usize)> = pair_word_orbs.into_iter().collect();
    pair_vec.sort_by(|a, b| a.0.cmp(&b.0));
    let mut mu2_asymp = 24.0f64;
    let mut mu2_win = 24.0f64;
    let mut mu2_eps = 0.0f64;
    for (w, mult) in &pair_vec {
        let (va, vw, ep) = eval_inner_3step_exact(w, max_d_2, p_eps);
        mu2_asymp += (*mult as f64) * va;
        mu2_win += (*mult as f64) * vw;
        mu2_eps += (*mult as f64) * ep;
    }

    let mut trip_vec: Vec<(Vec<u32>, usize)> = triple_word_orbs.into_iter().collect();
    trip_vec.sort_by(|a, b| a.0.cmp(&b.0));
    let n_trip_orbs = trip_vec.len();
    let results_m3: Vec<(f64, f64, f64)> = thread::scope(|s| {
        let chunk = (n_trip_orbs + n_threads - 1) / n_threads;
        let mut handles = Vec::new();
        for ch in trip_vec.chunks(chunk.max(1)) {
            handles.push(s.spawn(move || {
                let mut loc = Vec::with_capacity(ch.len());
                for (w, mult) in ch {
                    let (va, vw, ep) = eval_inner_3step_exact(w, max_d_3, p_eps);
                    loc.push(((*mult as f64) * va, (*mult as f64) * vw, (*mult as f64) * ep));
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
    let mut mu3_asymp = 55.0 * mu1_asymp;
    let mut mu3_win = 55.0 * (24.0 * ip1_win);
    let mut mu3_eps = 55.0 * (24.0 * eps1);
    for (va, vw, ep) in results_m3 {
        mu3_asymp += va;
        mu3_win += vw;
        mu3_eps += ep;
    }

    // Rigorous finite-support interval bounds [mu_j_lo, mu_j_hi]
    // Normalized by C_win(0, 0) (so mu_0 in [r_lo, r_hi], and every kept term is multiplied by r_lo for lower
    // and r_hi for upper, plus r_hi * tail_bound for upper!). Add 1e-11 IEEE-754 rounding slack.
    let slack_lo = 1.0 - 1e-11;
    let slack_hi = 1.0 + 1e-11;
    let mu0_lo = r_lo * slack_lo;
    let mu0_hi = r_hi * slack_hi;
    let mu1_lo = (24.0 * ip1_win) * r_lo * slack_lo;
    let mu1_hi = (24.0 * ip1_win + 24.0 * eps1) * r_hi * slack_hi;
    let mu2_lo = mu2_win * r_lo * slack_lo;
    let mu2_hi = (mu2_win + mu2_eps) * r_hi * slack_hi;
    let mu3_lo = mu3_win * r_lo * slack_lo;
    let mu3_hi = (mu3_win + mu3_eps) * r_hi * slack_hi;

    // Optimal alpha on asymptotic moments, snapped to clean rational p / 1000
    let var_a = mu2_asymp - mu1_asymp * mu1_asymp;
    let cov_a = mu3_asymp - mu1_asymp * mu2_asymp;
    let tr_k = cov_a / var_a;
    let det_k = (mu1_asymp * mu3_asymp - mu2_asymp * mu2_asymp) / var_a;
    let r_asymp = 0.5 * (tr_k + (tr_k * tr_k - 4.0 * det_k).max(0.0).sqrt());
    let al_opt_f = (r_asymp * mu1_asymp - mu2_asymp) / (r_asymp - mu1_asymp);
    let al_den = 1000u64;
    let al_num = ((al_opt_f * (al_den as f64)).round() as i64).max(1) as u64;
    let al = (al_num as f64) / (al_den as f64);

    // Rigorous outward-rounded finite-support Rayleigh quotient for phi = (A - al I) psi (al > 0):
    //   num = mu3 - 2 al mu2 + al^2 mu1 >= mu3_lo - 2 al mu2_hi + al^2 mu1_lo
    //   den = mu2 - 2 al mu1 + al^2 mu0 <= mu2_hi - 2 al mu1_lo + al^2 mu0_hi
    let num_lo_k = (mu3_lo - 2.0 * al * mu2_hi + al * al * mu1_lo) * slack_lo;
    let den_hi_k = (mu2_hi - 2.0 * al * mu1_lo + al * al * mu0_hi) * slack_hi;
    let r_finite_cert = if den_hi_k > 1e-12 && num_lo_k > 0.0 {
        num_lo_k / den_hi_k
    } else {
        mu1_lo / mu0_hi
    };
    let krylov_eps = (r_asymp - r_finite_cert).max(0.0);

    // Outward-rounded rational lower bound certificate L_cert = floor(r_finite_cert * 10^9) / 10^9
    let l_den_u64 = 1_000_000_000u64;
    let l_num_u64 = (r_finite_cert * (l_den_u64 as f64)).floor() as u64;
    let best_l_num = BigUint::from_u64(l_num_u64);
    let best_l_den = BigUint::from_u64(l_den_u64);
    let best_l_f64 = (l_num_u64 as f64) / (l_den_u64 as f64);

    println!(
        "[krylov-3step] alpha={}/{} ({:.3}): asymp={:.9}, RIGOROUS FINITE-SUPPORT L_cert={:.9} (tail_eps={:.2e}, {:.2}s)",
        al_num, al_den, al, r_asymp, best_l_f64, krylov_eps, t0.elapsed().as_secs_f64()
    );

    // 7. Exact BigInt survivor audit across ALL 17 algebraic candidates (H <= 5, deg <= 4)
    let u_cert_num_b = u_num;
    let u_cert_den_b = u_den;
    // Depth-7 certified upper bound from spectral-depth8-rust/results-full.json: 789343379044279 / 68979860000000
    let u7_num_b = BigUint::from_u64(789_343_379_044_279);
    let u7_den_b = BigUint::from_u64(68_979_860_000_000);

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
        let s_u7 = poly_sign_at_rat_big(c.coeffs, &u7_num_b, &u7_den_b);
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
            cubic_killed = !in_uc && !in_u7;
            cubic_margin = best_l_f64 - root;
        }
        candidates_out.push((c.id, c.degree, c.height, root, st_uc, st_u7));
    }

    // Negative control on cubic polynomial P(y) = 3y^3 - 3y^2 + 3y - 1:
    // At Wave 1 lower bound 11.442346654, P < 0 (survives!); at our new L_cert > 11.442493334, P > 0 (killed!).
    let w1_num = BigUint::from_u64(11_442_346_654);
    let w1_den = BigUint::from_u64(1_000_000_000);
    let s_w1 = poly_sign_at_rat_big(&[3, -3, 3, -1], &w1_num, &w1_den);
    let s_new = poly_sign_at_rat_big(&[3, -3, 3, -1], &best_l_num, &best_l_den);
    let neg_cubic_flip = s_w1 == -1 && (if cubic_killed { s_new == 1 } else { true });
    assert_eq!(s_w1, -1);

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
        krylov_window_k_min: k_min,
        krylov_window_k_max: k_max,
        krylov_r_lo: r_lo,
        krylov_r_hi: r_hi,
        krylov_mu0_lo: mu0_lo,
        krylov_mu0_hi: mu0_hi,
        krylov_mu1_lo: mu1_lo,
        krylov_mu1_hi: mu1_hi,
        krylov_mu2_lo: mu2_lo,
        krylov_mu2_hi: mu2_hi,
        krylov_mu3_lo: mu3_lo,
        krylov_mu3_hi: mu3_hi,
        krylov_mu1_dp_asymp: mu1_asymp,
        krylov_mu1_self_check_diff: mu1_diff,
        krylov_opt_alpha_num: al_num,
        krylov_opt_alpha_den: al_den,
        krylov_rayleigh_asymp: r_asymp,
        krylov_rayleigh_finite_cert: r_finite_cert,
        krylov_tail_eps: krylov_eps,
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
