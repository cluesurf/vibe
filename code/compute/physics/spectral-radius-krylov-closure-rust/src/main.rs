//! High-Precision Split-Quad / Split-Quint Cartier-Foata Variational Lower Bound
//! and Full Algebraic Survivor Closure Engine for the 4D `{3,4,3,4}` Hyperbolic Honeycomb.
//!
//! Zero external crates, zero PRNGs, 100% deterministic.
//! Implements:
//!   1. Exact `D_4` commutation graph `Gamma_24`, `W(F_4)` (order `1,152`), and Cartier-Foata
//!      clique-orbit hierarchy (57 pairs, 4,440 triples, 557,197 quads).
//!   2. Multi-stage analytic-gradient L-BFGS variational optimization:
//!      1-step pair -> 2-step triple -> 3-step quad -> Top-K4 Split-Quad 4-step
//!      -> Top-K5 Split-Quint 5-step Markov chain, with exact subspace-lift parity self-checks.
//!   3. Strict per-operation IEEE-754 1-ULP outward-rounded finite-support Rayleigh-Ritz
//!      certification (`L_cert`, zero heuristic fudge factors, dropping only non-negative tail terms).
//!   4. Non-tautological negative controls (short-window truncation, unoptimized 1-step lift,
//!      prior-bound survivor sign flips) and exact `BigUint` sign auditing of all 17 algebraic
//!      candidates of degree `<= 4`, height `<= 5` against `[L_cert, U_7]` and `[L_cert, U_5]`.

use std::collections::{HashMap, HashSet};
use std::env;
use std::fs::File;
use std::io::{BufWriter, Write};
use std::thread;
use std::time::Instant;

// =================================================================================================
// SECTION 0: STRICT IEEE-754 1-ULP OUTWARD-ROUNDED NON-NEGATIVE INTERVAL ARITHMETIC
// =================================================================================================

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

pub const PRIOR_L_CERT_NUM: u64 = 11_442_817_241;
pub const PRIOR_L_CERT_DEN: u64 = 1_000_000_000;
pub const U7_CERT_NUM: u64 = 789_343_379_044_279;
pub const U7_CERT_DEN: u64 = 68_979_860_000_000;
pub const U5_CERT_NUM: u64 = 779_058_306_806_536;
pub const U5_CERT_DEN: u64 = 68_077_520_000_000;

// =================================================================================================
// SECTION 2: GAMMA_24 ({3,4,3,4}) AND W(F_4) (ORDER 1,152)
// =================================================================================================

const D4_ROOTS: [[i32; 4]; 24] = [
    [1, 1, 0, 0], [1, -1, 0, 0], [-1, 1, 0, 0], [-1, -1, 0, 0],
    [1, 0, 1, 0], [1, 0, -1, 0], [-1, 0, 1, 0], [-1, 0, -1, 0],
    [1, 0, 0, 1], [1, 0, 0, -1], [-1, 0, 0, 1], [-1, 0, 0, -1],
    [0, 1, 1, 0], [0, 1, -1, 0], [0, -1, 1, 0], [0, -1, -1, 0],
    [0, 1, 0, 1], [0, 1, 0, -1], [0, -1, 0, 1], [0, -1, 0, -1],
    [0, 0, 1, 1], [0, 0, 1, -1], [0, 0, -1, 1], [0, 0, -1, -1],
];

const N_C: usize = 217;
const ALL24: u32 = (1u32 << 24) - 1;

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
    }
}

// =================================================================================================
// SECTION 3: DENSE LINEAR SOLVER & DETERMINISTIC L-BFGS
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

fn run_lbfgs<F>(
    dim: usize,
    x_init: &[f64],
    mut eval_fn: F,
    max_iters: usize,
    tol: f64,
    label: &str,
) -> (Vec<f64>, f64)
where
    F: FnMut(&[f64], bool) -> (f64, Vec<f64>),
{
    let mut x = x_init.to_vec();
    let mut s_hist: Vec<Vec<f64>> = Vec::new();
    let mut y_hist: Vec<Vec<f64>> = Vec::new();
    let mut rho_hist: Vec<f64> = Vec::new();
    let mut cur = eval_fn(&x, true);
    let mut try_x = vec![0.0f64; dim];
    for iter in 0..max_iters {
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
        for _ in 0..18 {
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
        let s_vec: Vec<f64> = (0..dim).map(|j| try_x[j] - x[j]).collect();
        let y_vec: Vec<f64> = (0..dim).map(|j| grad[j] - nxt.1[j]).collect();
        let sy: f64 = s_vec.iter().zip(y_vec.iter()).map(|(&a, &b)| a * b).sum();
        if sy > 1e-24 {
            if s_hist.len() >= 10 {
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
        if !label.is_empty() && ((iter + 1) % 10 == 0 || iter == 0) {
            println!("  [{}:iter {:3}] rho = {:.10} (|g|={:.2e}, step={:.3})", label, iter + 1, cur.0, gnorm, step);
        }
        if gnorm < tol {
            break;
        }
    }
    (x, cur.0)
}

// =================================================================================================
// SECTION 4: DETERMINISTIC PARALLEL KERNELS (FIXED CHUNKING FOR BIT-IDENTICAL SUMMATION)
// =================================================================================================

fn par_matvec_tr_left(
    n_st: usize,
    tr_sin: &[u32],
    tr_sout: &[u32],
    mw_tr: &[f64],
    p_l: &[f64],
    out: &mut [f64],
    n_threads: usize,
) {
    let n_tr = tr_sin.len();
    if n_threads <= 1 || n_tr < 200_000 {
        out.fill(0.0);
        for tr in 0..n_tr {
            out[tr_sout[tr] as usize] += p_l[tr_sin[tr] as usize] * mw_tr[tr];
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
                    loc[tr_sout[tr] as usize] += p_l[tr_sin[tr] as usize] * mw_tr[tr];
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

fn par_matvec_tr_right(
    n_st: usize,
    tr_sin: &[u32],
    tr_sout: &[u32],
    mw_tr: &[f64],
    p_r: &[f64],
    out: &mut [f64],
    n_threads: usize,
) {
    let n_tr = tr_sin.len();
    if n_threads <= 1 || n_tr < 200_000 {
        out.fill(0.0);
        for tr in 0..n_tr {
            out[tr_sin[tr] as usize] += mw_tr[tr] * p_r[tr_sout[tr] as usize];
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
                    loc[tr_sin[tr] as usize] += mw_tr[tr] * p_r[tr_sout[tr] as usize];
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

fn par_matvec_tr_left_outward(
    n_st: usize,
    tr_sin: &[u32],
    tr_sout: &[u32],
    mw_tr: &[f64],
    p_in: &[f64],
    out: &mut [f64],
    partials: &mut [Vec<f64>],
    upper: bool,
) {
    let n_tr = tr_sin.len();
    let n_chunks = partials.len();
    if n_chunks <= 1 || n_tr < 200_000 {
        out.fill(0.0);
        if upper {
            for tr in 0..n_tr {
                let sout = tr_sout[tr] as usize;
                out[sout] = add_hi(out[sout], mul_hi(p_in[tr_sin[tr] as usize], mw_tr[tr]));
            }
        } else {
            for tr in 0..n_tr {
                let sout = tr_sout[tr] as usize;
                out[sout] = add_lo(out[sout], mul_lo(p_in[tr_sin[tr] as usize], mw_tr[tr]));
            }
        }
        return;
    }
    let chunk = (n_tr + n_chunks - 1) / n_chunks;
    thread::scope(|sc| {
        for (c, loc) in partials.iter_mut().enumerate() {
            let st = c * chunk;
            let en = ((c + 1) * chunk).min(n_tr);
            sc.spawn(move || {
                loc.fill(0.0);
                if st >= en {
                    return;
                }
                if upper {
                    for tr in st..en {
                        let sout = tr_sout[tr] as usize;
                        loc[sout] = add_hi(loc[sout], mul_hi(p_in[tr_sin[tr] as usize], mw_tr[tr]));
                    }
                } else {
                    for tr in st..en {
                        let sout = tr_sout[tr] as usize;
                        loc[sout] = add_lo(loc[sout], mul_lo(p_in[tr_sin[tr] as usize], mw_tr[tr]));
                    }
                }
            });
        }
    });
    out.fill(0.0);
    if upper {
        for loc in partials.iter() {
            for s in 0..n_st {
                out[s] = add_hi(out[s], loc[s]);
            }
        }
    } else {
        for loc in partials.iter() {
            for s in 0..n_st {
                out[s] = add_lo(out[s], loc[s]);
            }
        }
    }
}

fn par_apply_sym_a(
    n_st: usize,
    a_diag: &[f64],
    a_e1: &[u32],
    a_e2: &[u32],
    a_w: &[f64],
    v_in: &[f64],
    out: &mut [f64],
    n_threads: usize,
) {
    let n_edges = a_e1.len();
    if n_threads <= 1 || n_edges < 250_000 {
        for s in 0..n_st {
            out[s] = a_diag[s] * v_in[s];
        }
        for e in 0..n_edges {
            let (s1, s2) = (a_e1[e] as usize, a_e2[e] as usize);
            let c = a_w[e];
            out[s1] += c * v_in[s2];
            out[s2] += c * v_in[s1];
        }
        return;
    }
    let n_chunks = n_threads.min(12);
    let chunk = (n_edges + n_chunks - 1) / n_chunks;
    let partials: Vec<Vec<f64>> = thread::scope(|sc| {
        let mut hs = Vec::with_capacity(n_chunks);
        for c in 0..n_chunks {
            let st = c * chunk;
            let en = ((c + 1) * chunk).min(n_edges);
            if st >= en {
                continue;
            }
            hs.push(sc.spawn(move || {
                let mut loc = vec![0.0f64; n_st];
                for e in st..en {
                    let (s1, s2) = (a_e1[e] as usize, a_e2[e] as usize);
                    let w = a_w[e];
                    loc[s1] += w * v_in[s2];
                    loc[s2] += w * v_in[s1];
                }
                loc
            }));
        }
        hs.into_iter().map(|h| h.join().unwrap()).collect()
    });
    for s in 0..n_st {
        out[s] = a_diag[s] * v_in[s];
    }
    for loc in partials {
        for s in 0..n_st {
            out[s] += loc[s];
        }
    }
}

// =================================================================================================
// SECTION 5: CONFIG, REPORT & FULL PIPELINE
// =================================================================================================

#[derive(Clone, Debug)]
pub struct RunConfig {
    pub full_mode: bool,
    pub n_threads: usize,
    pub k4_split: usize,
    pub k5_split: usize,
    pub k_win: usize,
    pub m_trunc: usize,
    pub iters_3: usize,
    pub iters_4: usize,
    pub iters_5: usize,
}

impl RunConfig {
    pub fn smoke(n_threads: usize) -> Self {
        Self {
            full_mode: false,
            n_threads,
            k4_split: 120,
            k5_split: 60,
            k_win: 120,
            m_trunc: 14,
            iters_3: 2,
            iters_4: 2,
            iters_5: 2,
        }
    }
    pub fn full(n_threads: usize) -> Self {
        Self {
            full_mode: true,
            n_threads,
            k4_split: 80_000,
            k5_split: 120_000,
            k_win: 5000,
            m_trunc: 24,
            iters_3: 45,
            iters_4: 80,
            iters_5: 90,
        }
    }
}

pub struct CandidateAuditRow {
    pub id: usize,
    pub degree: usize,
    pub height: i64,
    pub root: f64,
    pub prior_status_vs_u7: &'static str,
    pub status_vs_u7: &'static str,
    pub status_vs_u5: &'static str,
    pub sign_at_l_cert: i32,
    pub sign_at_u7: i32,
}

pub struct ClosureReport {
    pub mode: String,
    pub threads: usize,
    pub l1_pair_exact: f64,
    pub l2_triple_exact: f64,
    pub l3_quad_exact: f64,
    pub k4_split: usize,
    pub n_st_4: usize,
    pub n_tr_4: usize,
    pub mass_split_4: f64,
    pub lift4_parity_err: f64,
    pub l4p_asymp_exact: f64,
    pub k5_split: usize,
    pub n_st_5: usize,
    pub n_tr_5: usize,
    pub mass_split_5: f64,
    pub lift5_parity_err: f64,
    pub l5p_asymp_exact: f64,
    pub active_stage: &'static str,
    pub cert_window_k: usize,
    pub cert_m_trunc: usize,
    pub finite_cert_f64: f64,
    pub best_lower_cert_num: String,
    pub best_lower_cert_den: String,
    pub best_lower_cert_f64: f64,
    pub prior_lower_cert_f64: f64,
    pub u7_ref_num: String,
    pub u7_ref_den: String,
    pub u7_ref_f64: f64,
    pub u5_ref_num: String,
    pub u5_ref_den: String,
    pub u5_ref_f64: f64,
    pub bracket_width_vs_u7: f64,
    pub neg_ctrl_short_win_k: usize,
    pub neg_ctrl_short_win_cert: f64,
    pub neg_ctrl_short_win_strictly_lower: bool,
    pub neg_ctrl_unopt_l1_cert: f64,
    pub neg_ctrl_unopt_strictly_lower: bool,
    pub neg_ctrl_prior_6_survived: bool,
    pub eliminated_count_vs_u7: usize,
    pub survivors_remaining_vs_u7: usize,
    pub eliminated_count_vs_u5: usize,
    pub survivors_remaining_vs_u5: usize,
    pub all_17_eliminated_vs_u7: bool,
    pub candidates: Vec<CandidateAuditRow>,
    pub elapsed_ms: f64,
}

pub fn run_closure(cfg: &RunConfig) -> ClosureReport {
    let t0 = Instant::now();
    let ctx = build_gamma24();

    // ---------------------------------------------------------------------------------------------
    // STAGE 1: Build 57 pair orbits, 4,440 triple orbits, 557,197 quad orbits
    // ---------------------------------------------------------------------------------------------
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

    // Stab(0) and c_allow0 helpers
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

    // Q_3 (3-cube neighborhood of root 0)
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

    // ---------------------------------------------------------------------------------------------
    // STAGE 2: 1-step & 2-step warm start
    // ---------------------------------------------------------------------------------------------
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
        "",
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
        if cfg.full_mode { 110 } else { 50 },
        1e-6,
        "",
    );
    println!(
        "[cf-1/2] L_1 = {:.9}, L_2 = {:.9} ({:.2}s)",
        l1_exact, l2_exact, t0.elapsed().as_secs_f64()
    );

    // ---------------------------------------------------------------------------------------------
    // STAGE 3: Build 557,197 quad orbits and optimize 3-step CF
    // ---------------------------------------------------------------------------------------------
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
    let n_th = cfg.n_threads;

    let mut eval_3 = |omega_q: &[f64], need_grad: bool, tight_tol: bool| -> (f64, Vec<f64>, Vec<f64>, Vec<f64>, f64) {
        let p_tol = if tight_tol { 1e-14 } else { 1e-9 };
        let u_tol = if tight_tol { 1e-14 } else { 1e-9 };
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
            par_matvec_tr_left(n_triple, &quad_tin, &quad_tout, &mw_q, &p_l, &mut tmp_t, n_th);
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
                par_matvec_tr_right(n_triple, &quad_tin, &quad_tout, &mw_q, &p_r, &mut tmp_t, n_th);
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
        for _ in 0..250 {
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
        for _ in 0..45 {
            let mut nrm = 0.0;
            for t in 0..n_triple {
                q_adj[t] += cur_r[t] * inv_l;
                nrm += cur_r[t].abs();
            }
            if nrm < 1e-9 {
                break;
            }
            par_matvec_tr_right(n_triple, &quad_tin, &quad_tout, &mw_q, &cur_r, &mut tmp_t, n_th);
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
        cfg.iters_3,
        1e-7,
        "cf-3step",
    );
    for q in 0..n_quad {
        omega_q[q] = lw3_opt[q].exp();
    }
    let (l3_exact, _, _v3_opt, pl3_opt, lam3_opt) = eval_3(&omega_q, false, true);
    println!(
        "[cf-3step] L_3 = {:.10} (lam3={:.9}, {} iters, {:.2}s)",
        l3_exact, lam3_opt, cfg.iters_3, t0.elapsed().as_secs_f64()
    );

    // ---------------------------------------------------------------------------------------------
    // STAGE 4: TOP-K4 SPLIT-QUAD 4-STEP CARTIER-FOATA MARKOV CHAIN
    // ---------------------------------------------------------------------------------------------
    let mut quad_mass: Vec<(usize, f64)> = (0..n_quad)
        .map(|q| {
            let w = omega_q[q];
            (q, pl3_opt[quad_tin[q] as usize] * (quad_mfrom[q] as f64) * w * w / lam3_opt)
        })
        .collect();
    quad_mass.sort_by(|a, b| b.1.partial_cmp(&a.1).unwrap());
    let k4_split = cfg.k4_split.min(n_quad);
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
            if r >= 0 {
                n_triple + (r as usize)
            } else {
                quad_tout[q] as usize
            }
        })
        .collect();
    let triple_of_state_4: Vec<usize> = (0..n_st_4)
        .map(|s| if s < n_triple { s } else { quad_tout[split_q[s - n_triple]] as usize })
        .collect();

    let mut tr4_sin: Vec<u32> = Vec::with_capacity(n_quad + k4_split * 120);
    let mut tr4_sout: Vec<u32> = Vec::with_capacity(n_quad + k4_split * 120);
    let mut tr4_mfrom: Vec<u16> = Vec::with_capacity(n_quad + k4_split * 120);
    let mut tr4_init_lw: Vec<f64> = Vec::with_capacity(n_quad + k4_split * 120);
    let mut tr4_c5: Vec<u8> = Vec::with_capacity(n_quad + k4_split * 120);
    for q in 0..n_quad {
        tr4_sin.push(quad_tin[q]);
        tr4_sout.push(state_of_quad[q] as u32);
        tr4_mfrom.push(quad_mfrom[q]);
        tr4_init_lw.push(lw3_opt[q]);
        tr4_c5.push(0u8);
    }
    let mut split_c5_tr = vec![-1i32; k4_split * N_C];
    let mut split_c5_perm = vec![0u16; k4_split * N_C];
    let mut split_q_stab: Vec<Vec<u16>> = Vec::with_capacity(k4_split);
    for r in 0..k4_split {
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
            let p0 = stab_q[0];
            for &c5 in &ctx.next_c[c4] {
                let q_nxt = quad_oid(c2, c3, c4, c5);
                let tid_new = tr4_sin.len();
                split_c5_tr[r * N_C + c5] = tid_new as i32;
                split_c5_perm[r * N_C + c5] = p0;
                tr4_sin.push((n_triple + r) as u32);
                tr4_sout.push(state_of_quad[q_nxt] as u32);
                tr4_mfrom.push(1u16);
                tr4_init_lw.push(lw3_opt[q_nxt]);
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
                    tr4_mfrom.push(0u16);
                    tr4_init_lw.push(lw3_opt[q_nxt]);
                    tr4_c5.push(c5_rep as u8);
                    v
                });
                split_c5_tr[r * N_C + c5] = tid_new as i32;
                split_c5_perm[r * N_C + c5] = best_pi;
                *mm.entry(tid_new).or_insert(0) += 1;
            }
            for (tid_new, m) in mm {
                tr4_mfrom[tid_new] = m as u16;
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

    // Build unified m = 0..5+ cascade tables for Split-Quad 4-Step CF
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

    // Unified m = 1 source collector (exact coefficient = 1.0 for every state s0!)
    let mut p1_map: HashMap<(u8, u8, u8, u8), usize> = HashMap::new();
    let mut p1_4_c1: Vec<usize> = Vec::new();
    let mut p1_4_c2: Vec<usize> = Vec::new();
    let mut p1_4_c3: Vec<usize> = Vec::new();
    let mut p1_4_j1: Vec<usize> = Vec::new();
    let mut p1_4_sin: Vec<usize> = Vec::new();
    let mut p1_4_sout: Vec<usize> = Vec::new();
    let mut p1_4_srcs: Vec<Vec<(usize, usize, usize)>> = Vec::new();

    let mut add_p1_4_src = |c1: usize, c2: usize, c3: usize, a_j1: usize, s0: usize, tr_in: usize, tr_out: usize| {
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
        p1_4_srcs[bucket].push((s0, tr_in, tr_out));
    };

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
            debug_assert_eq!(c3_g, c_to_allow0_rep[c3_a]);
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
                    let r = s0 - n_triple;
                    let j1_orig = ctx.perm_c[ginv * N_C + j1_g] as usize;
                    let j1p_orig = ctx.perm_c[ginv * N_C + j1p_g] as usize;
                    (split_c5_tr[r * N_C + j1_orig] as usize, split_c5_tr[r * N_C + j1p_orig] as usize)
                };
                add_p1_4_src(c1_g, c2_g, c3_g, a_j1, s0, tr_in, tr_out);
            }
        }
    }
    let n_p1_4 = p1_4_c2.len();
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
            let tr_in = if c1 > 0 { trans4_id(c1, c2, c3, j1, j2) } else { quad_oid(c2, c3, j1, j2) };
            let tr_out = if c1 > 0 { trans4_id(c1, c2, c3, j1p, j2) } else { quad_oid(c2, c3, j1p, j2) };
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
            let tr_in = if c2 > 0 { trans4_id(c2, c3, j1, j2, j3) } else { quad_oid(c3, j1, j2, j3) };
            let tr_out = if c2 > 0 { trans4_id(c2, c3, j1p, j2, j3) } else { quad_oid(c3, j1p, j2, j3) };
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
            m4_4_p3.push(k3);
            m4_4_q4.push(q3q4_id[t_abc * n_q3 + d] as usize);
            m4_4_trin.push(trans4_id(c3, j1, j2, j3, j4));
            m4_4_trout.push(trans4_id(c3, j1p, j2, j3, j4));
            m4_4_sin.push(state_of_quad[quad_oid(j1, j2, j3, j4)]);
            m4_4_sout.push(state_of_quad[quad_oid(j1p, j2, j3, j4)]);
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
        "[cf-4p-setup] k4={} (mass={:.4}), n_st_4={}, n_tr_4={}, n_a4_edges={}, n_p1={}, n_p2={}, n_p3={}, n_q3q4={} ({:.2}s)",
        k4_split, mass_split_4, n_st_4, n_tr_4, n_a4_edges, n_p1_4, n_p2_4, n_p3_4, n_q3q4, t0.elapsed().as_secs_f64()
    );

    let mut warm_pl4 = vec![1.0 / n_st_4 as f64; n_st_4];
    let mut warm_pr4 = vec![1.0 / n_st_4 as f64; n_st_4];
    let mut warm_u4 = vec![1.0 / (n_st_4 as f64).sqrt(); n_st_4];

    let mut eval_4p = |om: &[f64], need_grad: bool, tight_tol: bool| -> (f64, Vec<f64>, Vec<f64>, Vec<f64>, f64) {
        let p_tol = if tight_tol { 1e-14 } else { 1e-8 };
        let u_tol = if tight_tol { 1e-14 } else { 1e-8 };
        let mw_tr: Vec<f64> = (0..n_tr_4)
            .map(|tr| {
                let w = om[tr];
                (tr4_mfrom[tr] as f64) * w * w
            })
            .collect();
        let mut p_l = warm_pl4.clone();
        let mut tmp_s = vec![0.0f64; n_st_4];
        let mut lam = 1.0f64;
        for _ in 0..300 {
            par_matvec_tr_left(n_st_4, &tr4_sin, &tr4_sout, &mw_tr, &p_l, &mut tmp_s, n_th);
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
            for _ in 0..300 {
                par_matvec_tr_right(n_st_4, &tr4_sin, &tr4_sout, &mw_tr, &p_r, &mut tmp_s, n_th);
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
                s += p_l[p1_4_s0[idx]] * om[p1_4_trin[idx]] * om[p1_4_trout[idx]];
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
        let wsq: Vec<f64> = q3q5_4_tr.iter().map(|&tr| om[tr] * om[tr] * inv_l).collect();
        for _ in 0..60 {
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
            if nrm < 1e-16 {
                break;
            }
        }
        let mut a4_w = vec![0.0f64; n_a4_edges];
        for i in 0..m0_4_sin.len() {
            a4_w[m0_4_eid[i]] += inv_sql * p_l[m0_4_sin[i]] * om[m0_4_tr[i]];
        }
        for k in 0..n_p1_4 {
            a4_w[p1_4_eid[k]] += inv_l * p1[k];
        }
        for i in 0..m2_4_p1.len() {
            a4_w[m2_4_eid[i]] += inv_l2 * p1[m2_4_p1[i]] * om[m2_4_trin[i]] * om[m2_4_trout[i]];
        }
        for i in 0..m3_4_p2.len() {
            a4_w[m3_4_eid[i]] += inv_l3 * p2[m3_4_p2[i]] * om[m3_4_trin[i]] * om[m3_4_trout[i]];
        }
        for i in 0..m4_4_p3.len() {
            a4_w[m4_4_eid[i]] += inv_l4 * p3[m4_4_p3[i]] * om[m4_4_trin[i]] * om[m4_4_trout[i]];
        }
        let mut a4_diag = vec![0.0f64; n_st_4];
        for q in 0..n_q3q4 {
            a4_diag[q3q4_st4[q]] += 2.0 * inv_l5 * r_left[q];
        }
        let isqp: Vec<f64> = p_l.iter().map(|&p| if p > 0.0 { 1.0 / p.sqrt() } else { 0.0 }).collect();
        let mut u = warm_u4.clone();
        let mut av = vec![0.0f64; n_st_4];
        let mut v_cur = vec![0.0f64; n_st_4];
        for _ in 0..250 {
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
        let mut g_om = vec![0.0f64; n_tr_4];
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
        for _ in 0..60 {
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
            if nrm < 1e-16 {
                break;
            }
        }
        for i in 0..q3q5_4_fr.len() {
            let ge = g_wm5[q3q5_4_to[i]] * r_left[q3q5_4_fr[i]];
            let tr = q3q5_4_tr[i];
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
            let gp = 2.0 * inv_l4 * vv + g_wm4[m4_4_q4[i]];
            g_p3[k] += gp * om[t1] * om[t2];
            g_om[t1] += gp * p3[k] * om[t2];
            g_om[t2] += gp * p3[k] * om[t1];
            g_lam += -4.0 * 2.0 * inv_l5 * p3[k] * om[t1] * om[t2] * vv;
        }
        let mut g_p2 = vec![0.0f64; n_p2_4];
        for i in 0..m3_4_p2.len() {
            let k = m3_4_p2[i];
            let (t1, t2) = (m3_4_trin[i], m3_4_trout[i]);
            let vv = v_cur[m3_4_sin[i]] * v_cur[m3_4_sout[i]];
            let gp = 2.0 * inv_l3 * vv + g_p3[m3_4_p3[i]];
            g_p2[k] += gp * om[t1] * om[t2];
            g_om[t1] += gp * p2[k] * om[t2];
            g_om[t2] += gp * p2[k] * om[t1];
            g_lam += -3.0 * 2.0 * inv_l4 * p2[k] * om[t1] * om[t2] * vv;
        }
        let mut g_p1 = vec![0.0f64; n_p1_4];
        for i in 0..m2_4_p1.len() {
            let k = m2_4_p1[i];
            let (t1, t2) = (m2_4_trin[i], m2_4_trout[i]);
            let vv = v_cur[m2_4_sin[i]] * v_cur[m2_4_sout[i]];
            let gp = 2.0 * inv_l2 * vv + g_p2[m2_4_p2[i]];
            g_p1[k] += gp * om[t1] * om[t2];
            g_om[t1] += gp * p1[k] * om[t2];
            g_om[t2] += gp * p1[k] * om[t1];
            g_lam += -2.0 * 2.0 * inv_l3 * p1[k] * om[t1] * om[t2] * vv;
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
                g_pl[s0] += gk * om[t1] * om[t2];
                g_om[t1] += gk * p_l[s0] * om[t2];
                g_om[t2] += gk * p_l[s0] * om[t1];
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
        let mut q_adj = vec![0.0f64; n_st_4];
        let mut cur_r = rhs;
        for _ in 0..45 {
            let mut nrm = 0.0;
            for s in 0..n_st_4 {
                q_adj[s] += cur_r[s] * inv_l;
                nrm += cur_r[s].abs();
            }
            if nrm < 1e-8 {
                break;
            }
            par_matvec_tr_right(n_st_4, &tr4_sin, &tr4_sout, &mw_tr, &cur_r, &mut tmp_s, n_th);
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
            g_om[tr] += p_l[sin] * (g_lam * p_r[sout] + q_adj[sout]) * (tr4_mfrom[tr] as f64) * 2.0 * om[tr];
        }
        let glw: Vec<f64> = (0..n_tr_4).map(|tr| g_om[tr] * om[tr]).collect();
        (rho, glw, v_cur, p_l, lam)
    };

    // Negative control #2: evaluate unweighted (om == 1.0) 4-step Markov chain
    let om4_unweighted = vec![1.0f64; n_tr_4];
    let (neg_ctrl_unopt_l1_cert, _, _, _, _) = eval_4p(&om4_unweighted, false, true);

    // Exact 3-step -> 4-step subspace-lift self-check
    let mut om4: Vec<f64> = tr4_init_lw.iter().map(|&x| x.exp()).collect();
    let (lift4_rho, _, _, lift4_pl, lift4_lam) = eval_4p(&om4, false, true);
    let mut pl4_lump_err = 0.0f64;
    let mut sum_by_t = vec![0.0f64; n_triple];
    for s in 0..n_st_4 {
        sum_by_t[triple_of_state_4[s]] += lift4_pl[s];
    }
    for t in 0..n_triple {
        let d = (sum_by_t[t] - pl3_opt[t]).abs();
        if d > pl4_lump_err {
            pl4_lump_err = d;
        }
    }
    let lift4_lam_err = (lift4_lam - lam3_opt).abs();
    let lift4_parity_err = lift4_lam_err.max(pl4_lump_err);
    println!(
        "[cf-4p-lift] lift_rho={:.10} (vs L_3={:.10}, gain={:+.2e}), lam_err={:.2e}, pl_err={:.2e}",
        lift4_rho, l3_exact, lift4_rho - l3_exact, lift4_lam_err, pl4_lump_err
    );
    assert!(lift4_lam_err < 1e-10, "4-step lift lam mismatch: {}", lift4_lam_err);
    assert!(pl4_lump_err < 1e-10, "4-step lift p_l mismatch: {}", pl4_lump_err);
    assert!(lift4_rho >= l3_exact - 1e-9, "4-step lift rho dropped below L_3");

    let (lw4_opt, _) = run_lbfgs(
        n_tr_4,
        &tr4_init_lw,
        |lw, ng| {
            for i in 0..n_tr_4 {
                om4[i] = lw[i].exp();
            }
            let (val, g, _, _, _) = eval_4p(&om4, ng, false);
            (val, g)
        },
        cfg.iters_4,
        1e-7,
        "cf-4p",
    );
    for i in 0..n_tr_4 {
        om4[i] = lw4_opt[i].exp();
    }
    let (l4p_asymp, _, v4_opt, pl4_opt, lam4_opt) = eval_4p(&om4, false, true);
    assert!(om4.iter().all(|&x| x > 0.0 && x.is_finite()));
    assert!(v4_opt.iter().all(|&x| x >= 0.0 && x.is_finite()));
    assert!(pl4_opt.iter().all(|&x| x >= 0.0 && x.is_finite()));
    println!(
        "[cf-4p-opt] Top-{} Split-Quad 4-Step L_4p = {:.10} (lam4={:.9}, {:.2}s)",
        k4_split, l4p_asymp, lam4_opt, t0.elapsed().as_secs_f64()
    );

    // Helper: strict ULP-outward-rounded finite-support certificate for Split-Quad 4-Step CF
    let certify_4p_window = |k_win_arg: usize, m_trunc_arg: usize| -> f64 {
        let mut c4_has_quad = vec![false; n_st_4];
        for q in 0..n_quad {
            c4_has_quad[state_of_quad[q]] = true;
        }
        for s in 0..n_st_4 {
            if pl4_opt[s] > 0.0 {
                assert!(c4_has_quad[s], "state {} lacks length-4 CF witness", s);
            }
        }
        let inv_l_lo = div_lo(1.0, lam4_opt);
        let inv_l_hi = div_hi(1.0, lam4_opt);
        let inv_sql_lo = sqrt_lo(inv_l_lo);
        let mw_lo: Vec<f64> = (0..n_tr_4)
            .map(|tr| mul_lo(mul_lo(tr4_mfrom[tr] as f64, mul_lo(om4[tr], om4[tr])), inv_l_lo))
            .collect();
        let mw_hi: Vec<f64> = (0..n_tr_4)
            .map(|tr| mul_hi(mul_hi(tr4_mfrom[tr] as f64, mul_hi(om4[tr], om4[tr])), inv_l_hi))
            .collect();
        let mut win_w = vec![0.0f64; k_win_arg + 1];
        for l in 4..=k_win_arg {
            let x = std::f64::consts::PI * ((l - 3) as f64) / ((k_win_arg - 2) as f64);
            win_w[l] = x.sin().max(0.0);
        }
        let (s_all_hi, (s_m0_lo, s_m_lo)) = thread::scope(|sc| {
            let tr_sin_r = &tr4_sin;
            let tr_sout_r = &tr4_sout;
            let win_r = &win_w;
            let pl_r = &pl4_opt;
            let mw_hi_r = &mw_hi;
            let h_hi = sc.spawn(move || {
                let mut n_hi = pl_r.clone();
                let mut nxt_hi = vec![0.0f64; n_st_4];
                let mut s_all_hi = vec![0.0f64; n_st_4];
                for l in 4..=k_win_arg {
                    let wl = win_r[l];
                    let wl2_hi = mul_hi(wl, wl);
                    for s in 0..n_st_4 {
                        s_all_hi[s] = add_hi(s_all_hi[s], mul_hi(wl2_hi, n_hi[s]));
                    }
                    if l < k_win_arg {
                        nxt_hi.fill(0.0);
                        for tr in 0..n_tr_4 {
                            let sout = tr_sout_r[tr] as usize;
                            nxt_hi[sout] = add_hi(nxt_hi[sout], mul_hi(n_hi[tr_sin_r[tr] as usize], mw_hi_r[tr]));
                        }
                        std::mem::swap(&mut n_hi, &mut nxt_hi);
                    }
                }
                s_all_hi
            });
            let mut n_lo = pl4_opt.clone();
            let mut nxt_lo = vec![0.0f64; n_st_4];
            let mut s_m0_lo = vec![0.0f64; n_st_4];
            let mut s_m_lo = vec![vec![0.0f64; n_st_4]; m_trunc_arg + 1];
            for l in 4..=k_win_arg {
                let wl = win_w[l];
                if l < k_win_arg {
                    let w_m0_lo = mul_lo(wl, win_w[l + 1]);
                    for s in 0..n_st_4 {
                        s_m0_lo[s] = add_lo(s_m0_lo[s], mul_lo(w_m0_lo, n_lo[s]));
                    }
                }
                for m in 1..=m_trunc_arg {
                    if l + m <= k_win_arg {
                        let wlm = win_w[l + m];
                        let wlm2_lo = mul_lo(wlm, wlm);
                        for s in 0..n_st_4 {
                            s_m_lo[m][s] = add_lo(s_m_lo[m][s], mul_lo(wlm2_lo, n_lo[s]));
                        }
                    }
                }
                if l < k_win_arg {
                    nxt_lo.fill(0.0);
                    for tr in 0..n_tr_4 {
                        let sout = tr4_sout[tr] as usize;
                        nxt_lo[sout] = add_lo(nxt_lo[sout], mul_lo(n_lo[tr4_sin[tr] as usize], mw_lo[tr]));
                    }
                    std::mem::swap(&mut n_lo, &mut nxt_lo);
                }
            }
            (h_hi.join().unwrap(), (s_m0_lo, s_m_lo))
        });

        let mut den_hi = 0.0f64;
        for s in 0..n_st_4 {
            den_hi = add_hi(den_hi, mul_hi(s_all_hi[s], mul_hi(v4_opt[s], v4_opt[s])));
        }
        let mut num_lo = 0.0f64;
        for i in 0..m0_4_sin.len() {
            let (s1, s2, tr) = (m0_4_sin[i], m0_4_sout[i], m0_4_tr[i]);
            let t = mul_lo(
                mul_lo(mul_lo(2.0, inv_sql_lo), s_m0_lo[s1]),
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
                        s_vec[p1_4_s0[idx]],
                        mul_lo(om4[p1_4_trin[idx]], om4[p1_4_trout[idx]]),
                    );
                    acc = add_lo(acc, term);
                }
                p1[k] = acc;
            }
            p1
        };
        let inv_l2_lo = mul_lo(inv_l_lo, inv_l_lo);
        let inv_l3_lo = mul_lo(inv_l2_lo, inv_l_lo);
        let inv_l4_lo = mul_lo(inv_l2_lo, inv_l2_lo);
        let inv_l5_lo = mul_lo(inv_l4_lo, inv_l_lo);
        let c2_l1 = mul_lo(2.0, inv_l_lo);
        let c2_l2 = mul_lo(2.0, inv_l2_lo);
        let c2_l3 = mul_lo(2.0, inv_l3_lo);
        let c2_l4 = mul_lo(2.0, inv_l4_lo);
        let c2_l5 = mul_lo(2.0, inv_l5_lo);

        let p1_m1 = compute_p1_lo(&s_m_lo[1]);
        for k in 0..n_p1_4 {
            num_lo = add_lo(num_lo, mul_lo(mul_lo(c2_l1, p1_m1[k]), mul_lo(v4_opt[p1_4_sin[k]], v4_opt[p1_4_sout[k]])));
        }
        let p1_m2 = compute_p1_lo(&s_m_lo[2]);
        for i in 0..m2_4_p1.len() {
            let t = mul_lo(
                mul_lo(c2_l2, p1_m2[m2_4_p1[i]]),
                mul_lo(mul_lo(om4[m2_4_trin[i]], om4[m2_4_trout[i]]), mul_lo(v4_opt[m2_4_sin[i]], v4_opt[m2_4_sout[i]])),
            );
            num_lo = add_lo(num_lo, t);
        }
        let p1_m3 = compute_p1_lo(&s_m_lo[3]);
        let mut p2_m3 = vec![0.0f64; n_p2_4];
        for i in 0..m2_4_p1.len() {
            let dst = m2_4_p2[i];
            p2_m3[dst] = add_lo(p2_m3[dst], mul_lo(p1_m3[m2_4_p1[i]], mul_lo(om4[m2_4_trin[i]], om4[m2_4_trout[i]])));
        }
        for i in 0..m3_4_p2.len() {
            let t = mul_lo(
                mul_lo(c2_l3, p2_m3[m3_4_p2[i]]),
                mul_lo(mul_lo(om4[m3_4_trin[i]], om4[m3_4_trout[i]]), mul_lo(v4_opt[m3_4_sin[i]], v4_opt[m3_4_sout[i]])),
            );
            num_lo = add_lo(num_lo, t);
        }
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
        for i in 0..m4_4_p3.len() {
            let t = mul_lo(
                mul_lo(c2_l4, p3_m4[m4_4_p3[i]]),
                mul_lo(mul_lo(om4[m4_4_trin[i]], om4[m4_4_trout[i]]), mul_lo(v4_opt[m4_4_sin[i]], v4_opt[m4_4_sout[i]])),
            );
            num_lo = add_lo(num_lo, t);
        }
        let wsq_lo: Vec<f64> = q3q5_4_tr
            .iter()
            .map(|&tr| mul_lo(mul_lo(om4[tr], om4[tr]), inv_l_lo))
            .collect();
        let m_terms: Vec<f64> = thread::scope(|sc| {
            let mut hs = Vec::new();
            for m in 5..=m_trunc_arg {
                let sm_r = &s_m_lo[m];
                let p1_off_r = &p1_4_off;
                let p1_s0_r = &p1_4_s0;
                let p1_ti_r = &p1_4_trin;
                let p1_to_r = &p1_4_trout;
                let m2_p1_r = &m2_4_p1;
                let m2_p2_r = &m2_4_p2;
                let m2_ti_r = &m2_4_trin;
                let m2_to_r = &m2_4_trout;
                let m3_p2_r = &m3_4_p2;
                let m3_p3_r = &m3_4_p3;
                let m3_ti_r = &m3_4_trin;
                let m3_to_r = &m3_4_trout;
                let m4_p3_r = &m4_4_p3;
                let m4_q4_r = &m4_4_q4;
                let m4_ti_r = &m4_4_trin;
                let m4_to_r = &m4_4_trout;
                let m5_fr_r = &m5_4_fr;
                let m5_to_r = &m5_4_to;
                let m5_ti_r = &m5_4_trin;
                let m5_to2_r = &m5_4_trout;
                let q5_fr_r = &q3q5_4_fr;
                let q5_to_r = &q3q5_4_to;
                let q4_st_r = &q3q4_st4;
                let om_r = &om4;
                let v_r = &v4_opt;
                let wsq_r = &wsq_lo;
                hs.push(sc.spawn(move || {
                    let mut p1_mm = vec![0.0f64; n_p1_4];
                    for k in 0..n_p1_4 {
                        let mut acc = 0.0f64;
                        for idx in p1_off_r[k]..p1_off_r[k + 1] {
                            acc = add_lo(acc, mul_lo(sm_r[p1_s0_r[idx]], mul_lo(om_r[p1_ti_r[idx]], om_r[p1_to_r[idx]])));
                        }
                        p1_mm[k] = acc;
                    }
                    let mut p2_mm = vec![0.0f64; n_p2_4];
                    for i in 0..m2_p1_r.len() {
                        let dst = m2_p2_r[i];
                        p2_mm[dst] = add_lo(p2_mm[dst], mul_lo(p1_mm[m2_p1_r[i]], mul_lo(om_r[m2_ti_r[i]], om_r[m2_to_r[i]])));
                    }
                    let mut p3_mm = vec![0.0f64; n_p3_4];
                    for i in 0..m3_p2_r.len() {
                        let dst = m3_p3_r[i];
                        p3_mm[dst] = add_lo(p3_mm[dst], mul_lo(p2_mm[m3_p2_r[i]], mul_lo(om_r[m3_ti_r[i]], om_r[m3_to_r[i]])));
                    }
                    let mut wm4_mm = vec![0.0f64; n_q3q4];
                    for i in 0..m4_p3_r.len() {
                        let dst = m4_q4_r[i];
                        wm4_mm[dst] = add_lo(wm4_mm[dst], mul_lo(p3_mm[m4_p3_r[i]], mul_lo(om_r[m4_ti_r[i]], om_r[m4_to_r[i]])));
                    }
                    let mut cur_mm = vec![0.0f64; n_q3q4];
                    for i in 0..m5_fr_r.len() {
                        let dst = m5_to_r[i];
                        cur_mm[dst] = add_lo(cur_mm[dst], mul_lo(wm4_mm[m5_fr_r[i]], mul_lo(om_r[m5_ti_r[i]], om_r[m5_to2_r[i]])));
                    }
                    let mut nxt_mm = vec![0.0f64; n_q3q4];
                    for _ in 5..m {
                        nxt_mm.fill(0.0);
                        for i in 0..q5_fr_r.len() {
                            let dst = q5_to_r[i];
                            nxt_mm[dst] = add_lo(nxt_mm[dst], mul_lo(cur_mm[q5_fr_r[i]], wsq_r[i]));
                        }
                        std::mem::swap(&mut cur_mm, &mut nxt_mm);
                    }
                    let mut loc_sum = 0.0f64;
                    for q in 0..n_q3q4 {
                        let s = q4_st_r[q];
                        loc_sum = add_lo(loc_sum, mul_lo(mul_lo(c2_l5, cur_mm[q]), mul_lo(v_r[s], v_r[s])));
                    }
                    loc_sum
                }));
            }
            hs.into_iter().map(|h| h.join().unwrap()).collect()
        });
        for term in m_terms {
            num_lo = add_lo(num_lo, term);
        }
        assert!(num_lo.is_finite() && num_lo > 0.0 && den_hi.is_finite() && den_hi > 0.0);
        div_lo(num_lo, den_hi)
    };

    // ---------------------------------------------------------------------------------------------
    // STAGE 5 (OPTIONAL WHEN k5_split > 0): TOP-K5 SPLIT-QUINT 5-STEP CARTIER-FOATA MARKOV CHAIN
    // ---------------------------------------------------------------------------------------------
    let neg_ctrl_short_win_k = 40usize;
    let (
        k5_split_actual,
        n_st_5,
        n_tr_5,
        mass_split_5,
        lift5_parity_err,
        l5p_asymp,
        active_stage,
        finite_cert_f64,
        neg_ctrl_short_win_cert,
    ) = if cfg.k5_split == 0 {
        let cert_full = certify_4p_window(cfg.k_win, cfg.m_trunc);
        let cert_short = certify_4p_window(neg_ctrl_short_win_k, cfg.m_trunc.min(12));
        (
            0usize,
            n_st_4,
            n_tr_4,
            0.0f64,
            0.0f64,
            l4p_asymp,
            "split_quad_4step",
            cert_full,
            cert_short,
        )
    } else {
        // Rank all split-quad outgoing transitions tr in n_quad..n_tr_4 by stationary mass
        let mut quint_mass: Vec<(usize, f64)> = (n_quad..n_tr_4)
            .map(|tr| {
                let w = om4[tr];
                (tr, pl4_opt[tr4_sin[tr] as usize] * (tr4_mfrom[tr] as f64) * w * w / lam4_opt)
            })
            .collect();
        quint_mass.sort_by(|a, b| b.1.partial_cmp(&a.1).unwrap());
        let k5_split = cfg.k5_split.min(quint_mass.len());
        let mut tr4_to_split5 = vec![-1i32; n_tr_4];
        let mut split_5: Vec<usize> = Vec::with_capacity(k5_split);
        let mut mass_split_5 = 0.0f64;
        for r5 in 0..k5_split {
            let (tr, m) = quint_mass[r5];
            tr4_to_split5[tr] = r5 as i32;
            split_5.push(tr);
            mass_split_5 += m;
        }
        let n_st_5 = n_st_4 + k5_split;
        let state4_of_state5: Vec<usize> = (0..n_st_5)
            .map(|s| if s < n_st_4 { s } else { tr4_sout[split_5[s - n_st_4]] as usize })
            .collect();

        // State lookup for 5-block suffix (c1, c2, c3, c4, c5)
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

        // Build all 5-step transitions: 0..n_tr_4 (lumped) + n_tr_4..n_tr_5 (from split quints)
        let mut tr5_sin: Vec<u32> = Vec::with_capacity(n_tr_4 + k5_split * 110);
        let mut tr5_sout: Vec<u32> = Vec::with_capacity(n_tr_4 + k5_split * 110);
        let mut tr5_mfrom: Vec<u16> = Vec::with_capacity(n_tr_4 + k5_split * 110);
        let mut tr5_init_lw: Vec<f64> = Vec::with_capacity(n_tr_4 + k5_split * 110);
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
                    tr5_mfrom.push(1u16);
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
                        tr5_mfrom.push(0u16);
                        tr5_init_lw.push(lw4_opt[tr4_fb]);
                        v
                    });
                    split5_c6_tr[r5 * N_C + c6] = tid_new as i32;
                    *mm.entry(tid_new).or_insert(0) += 1;
                }
                for (tid_new, m) in mm {
                    tr5_mfrom[tid_new] = m as u16;
                }
            }
        }
        let n_tr_5 = tr5_sin.len();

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

        // m = 0 for 5-step chain
        let mut m0_5_sin: Vec<usize> = Vec::new();
        let mut m0_5_sout: Vec<usize> = Vec::new();
        let mut m0_5_tr: Vec<usize> = Vec::new();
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
                m0_5_sin.push(s);
                m0_5_sout.push(tr5_sout[tr] as usize);
                m0_5_tr.push(tr);
            }
        }

        // m = 1 for 5-step chain (exact coefficient = 1.0)
        let mut p1_5_map: HashMap<(u8, u8, u8, u8, u8), usize> = HashMap::new();
        let mut p1_5_c1: Vec<usize> = Vec::new();
        let mut p1_5_c2: Vec<usize> = Vec::new();
        let mut p1_5_c3: Vec<usize> = Vec::new();
        let mut p1_5_c4: Vec<usize> = Vec::new();
        let mut p1_5_j1: Vec<usize> = Vec::new();
        let mut p1_5_sin: Vec<usize> = Vec::new();
        let mut p1_5_sout: Vec<usize> = Vec::new();
        let mut p1_5_srcs: Vec<Vec<(usize, usize, usize)>> = Vec::new();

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
                        let j1_orig = ctx.perm_c[ginv * N_C + j1_g] as usize;
                        let j1p_orig = ctx.perm_c[ginv * N_C + j1p_g] as usize;
                        (split_c5_tr[r4 * N_C + j1_orig] as usize, split_c5_tr[r4 * N_C + j1p_orig] as usize)
                    } else {
                        let r5 = s0 - n_st_4;
                        let j1_orig = ctx.perm_c[ginv * N_C + j1_g] as usize;
                        let j1p_orig = ctx.perm_c[ginv * N_C + j1p_g] as usize;
                        (split5_c6_tr[r5 * N_C + j1_orig] as usize, split5_c6_tr[r5 * N_C + j1p_orig] as usize)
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
                        p1_5_c1.push(kc1);
                        p1_5_c2.push(kc2);
                        p1_5_c3.push(c3_g);
                        p1_5_c4.push(c4_g);
                        p1_5_j1.push(a_j1);
                        p1_5_sin.push(s_in);
                        p1_5_sout.push(s_out);
                        p1_5_srcs.push(Vec::new());
                        idx
                    });
                    p1_5_srcs[bucket].push((s0, tr_in, tr_out));
                }
            }
        }
        let n_p1_5 = p1_5_c4.len();
        drop(p1_5_map);
        let mut p1_5_off = Vec::with_capacity(n_p1_5 + 1);
        let mut p1_5_s0 = Vec::new();
        let mut p1_5_trin = Vec::new();
        let mut p1_5_trout = Vec::new();
        for srcs in p1_5_srcs {
            p1_5_off.push(p1_5_s0.len());
            for (s0, ti, to) in srcs {
                p1_5_s0.push(s0);
                p1_5_trin.push(ti);
                p1_5_trout.push(to);
            }
        }
        p1_5_off.push(p1_5_s0.len());

        // m = 2: p1 -> p2
        let mut p2_5_map: HashMap<(u8, u8, u8, u8, u8), usize> = HashMap::new();
        let mut p2_5_c2: Vec<usize> = Vec::new();
        let mut p2_5_c3: Vec<usize> = Vec::new();
        let mut p2_5_c4: Vec<usize> = Vec::new();
        let mut p2_5_j1: Vec<usize> = Vec::new();
        let mut p2_5_j2: Vec<usize> = Vec::new();
        let mut m2_5_p1: Vec<usize> = Vec::new();
        let mut m2_5_p2: Vec<usize> = Vec::new();
        let mut m2_5_trin: Vec<usize> = Vec::new();
        let mut m2_5_trout: Vec<usize> = Vec::new();
        let mut m2_5_sin: Vec<usize> = Vec::new();
        let mut m2_5_sout: Vec<usize> = Vec::new();
        for k in 0..n_p1_5 {
            let (c1, c2, c3, c4, a) = (p1_5_c1[k], p1_5_c2[k], p1_5_c3[k], p1_5_c4[k], p1_5_j1[k]);
            let (j1, j1p) = (q3_c[a], q3_p0[a]);
            for &b in &q3_nxt[a] {
                let j2 = q3_c[b];
                let tr_in = if c1 > 0 {
                    trans5_id(c1, c2, c3, c4, j1, j2)
                } else if c2 > 0 {
                    trans4_id(c2, c3, c4, j1, j2)
                } else {
                    quad_oid(c3, c4, j1, j2)
                };
                let tr_out = if c1 > 0 {
                    trans5_id(c1, c2, c3, c4, j1p, j2)
                } else if c2 > 0 {
                    trans4_id(c2, c3, c4, j1p, j2)
                } else {
                    quad_oid(c3, c4, j1p, j2)
                };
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
                m2_5_p1.push(k);
                m2_5_p2.push(p2_idx);
                m2_5_trin.push(tr_in);
                m2_5_trout.push(tr_out);
                m2_5_sin.push(s_in);
                m2_5_sout.push(s_out);
            }
        }
        let n_p2_5 = p2_5_c4.len();
        drop(p2_5_map);

        // m = 3: p2 -> p3
        let mut p3_5_map: HashMap<(u8, u8, u8, u8, u8), usize> = HashMap::new();
        let mut p3_5_c3: Vec<usize> = Vec::new();
        let mut p3_5_c4: Vec<usize> = Vec::new();
        let mut p3_5_j1: Vec<usize> = Vec::new();
        let mut p3_5_j2: Vec<usize> = Vec::new();
        let mut p3_5_j3: Vec<usize> = Vec::new();
        let mut m3_5_p2: Vec<usize> = Vec::new();
        let mut m3_5_p3: Vec<usize> = Vec::new();
        let mut m3_5_trin: Vec<usize> = Vec::new();
        let mut m3_5_trout: Vec<usize> = Vec::new();
        let mut m3_5_sin: Vec<usize> = Vec::new();
        let mut m3_5_sout: Vec<usize> = Vec::new();
        for k2 in 0..n_p2_5 {
            let (c2, c3, c4, a, b) = (p2_5_c2[k2], p2_5_c3[k2], p2_5_c4[k2], p2_5_j1[k2], p2_5_j2[k2]);
            let (j1, j1p, j2) = (q3_c[a], q3_p0[a], q3_c[b]);
            for &c in &q3_nxt[b] {
                let j3 = q3_c[c];
                let tr_in = if c2 > 0 {
                    trans5_id(c2, c3, c4, j1, j2, j3)
                } else if c3 > 0 {
                    trans4_id(c3, c4, j1, j2, j3)
                } else {
                    quad_oid(c4, j1, j2, j3)
                };
                let tr_out = if c2 > 0 {
                    trans5_id(c2, c3, c4, j1p, j2, j3)
                } else if c3 > 0 {
                    trans4_id(c3, c4, j1p, j2, j3)
                } else {
                    quad_oid(c4, j1p, j2, j3)
                };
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
                m3_5_p2.push(k2);
                m3_5_p3.push(p3_idx);
                m3_5_trin.push(tr_in);
                m3_5_trout.push(tr_out);
                m3_5_sin.push(s_in);
                m3_5_sout.push(s_out);
            }
        }
        let n_p3_5 = p3_5_j1.len();
        drop(p3_5_map);

        // m = 4: p3 -> p4
        let mut p4_5_map: HashMap<(u8, u8, u8, u8, u8), usize> = HashMap::new();
        let mut p4_5_c4: Vec<usize> = Vec::new();
        let mut p4_5_j1: Vec<usize> = Vec::new();
        let mut p4_5_j2: Vec<usize> = Vec::new();
        let mut p4_5_j3: Vec<usize> = Vec::new();
        let mut p4_5_j4: Vec<usize> = Vec::new();
        let mut m4_5_p3: Vec<usize> = Vec::new();
        let mut m4_5_p4: Vec<usize> = Vec::new();
        let mut m4_5_trin: Vec<usize> = Vec::new();
        let mut m4_5_trout: Vec<usize> = Vec::new();
        let mut m4_5_sin: Vec<usize> = Vec::new();
        let mut m4_5_sout: Vec<usize> = Vec::new();
        for k3 in 0..n_p3_5 {
            let (c3, c4, a, b, c) = (p3_5_c3[k3], p3_5_c4[k3], p3_5_j1[k3], p3_5_j2[k3], p3_5_j3[k3]);
            let (j1, j1p, j2, j3) = (q3_c[a], q3_p0[a], q3_c[b], q3_c[c]);
            for &d in &q3_nxt[c] {
                let j4 = q3_c[d];
                let tr_in = if c3 > 0 {
                    trans5_id(c3, c4, j1, j2, j3, j4)
                } else if c4 > 0 {
                    trans4_id(c4, j1, j2, j3, j4)
                } else {
                    quad_oid(j1, j2, j3, j4)
                };
                let tr_out = if c3 > 0 {
                    trans5_id(c3, c4, j1p, j2, j3, j4)
                } else if c4 > 0 {
                    trans4_id(c4, j1p, j2, j3, j4)
                } else {
                    quad_oid(j1p, j2, j3, j4)
                };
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
                m4_5_p3.push(k3);
                m4_5_p4.push(p4_idx);
                m4_5_trin.push(tr_in);
                m4_5_trout.push(tr_out);
                m4_5_sin.push(s_in);
                m4_5_sout.push(s_out);
            }
        }
        let n_p4_5 = p4_5_j1.len();
        drop(p4_5_map);

        // Build Q_3^5 states (a, b, c, d, e) for m = 5, m = 6, m >= 7
        let mut q3q5_a: Vec<u8> = Vec::with_capacity(n_q3q4 * 11);
        let mut q3q5_b: Vec<u8> = Vec::with_capacity(n_q3q4 * 11);
        let mut q3q5_c: Vec<u8> = Vec::with_capacity(n_q3q4 * 11);
        let mut q3q5_d: Vec<u8> = Vec::with_capacity(n_q3q4 * 11);
        let mut q3q5_e: Vec<u8> = Vec::with_capacity(n_q3q4 * 11);
        let mut q3q5_st5: Vec<u32> = Vec::with_capacity(n_q3q4 * 11);
        let mut q3q5_id = vec![-1i32; n_q3q4 * n_q3];
        for q4 in 0..n_q3q4 {
            let (a, b, c, d) = (q3q4_a[q4], q3q4_b[q4], q3q4_c[q4], q3q4_d[q4]);
            let (j1, j2, j3, j4) = (q3_c[a], q3_c[b], q3_c[c], q3_c[d]);
            for &e in &q3_nxt[d] {
                let idx = q3q5_a.len();
                q3q5_id[q4 * n_q3 + e] = idx as i32;
                q3q5_a.push(a as u8);
                q3q5_b.push(b as u8);
                q3q5_c.push(c as u8);
                q3q5_d.push(d as u8);
                q3q5_e.push(e as u8);
                q3q5_st5.push(state_of_5(j1, j2, j3, j4, q3_c[e]) as u32);
            }
        }
        let n_q3q5 = q3q5_a.len();

        // m = 5: p4 -> Q_3^5
        let mut m5_5_p4: Vec<u32> = Vec::new();
        let mut m5_5_q5: Vec<u32> = Vec::new();
        let mut m5_5_trin: Vec<u32> = Vec::new();
        let mut m5_5_trout: Vec<u32> = Vec::new();
        let mut m5_5_sin: Vec<u32> = Vec::new();
        let mut m5_5_sout: Vec<u32> = Vec::new();
        for k4 in 0..n_p4_5 {
            let (c4, a, b, c, d) = (p4_5_c4[k4], p4_5_j1[k4], p4_5_j2[k4], p4_5_j3[k4], p4_5_j4[k4]);
            let (j1, j1p, j2, j3, j4) = (q3_c[a], q3_p0[a], q3_c[b], q3_c[c], q3_c[d]);
            let q4_abcd = q3q4_id[(q3t_id[(q3p_id[a * n_q3 + b] as usize) * n_q3 + c] as usize) * n_q3 + d] as usize;
            for &e in &q3_nxt[d] {
                let j5 = q3_c[e];
                let tr_in = if c4 > 0 {
                    trans5_id(c4, j1, j2, j3, j4, j5)
                } else {
                    trans4_id(j1, j2, j3, j4, j5)
                };
                let tr_out = if c4 > 0 {
                    trans5_id(c4, j1p, j2, j3, j4, j5)
                } else {
                    trans4_id(j1p, j2, j3, j4, j5)
                };
                m5_5_p4.push(k4 as u32);
                m5_5_q5.push(q3q5_id[q4_abcd * n_q3 + e] as u32);
                m5_5_trin.push(tr_in as u32);
                m5_5_trout.push(tr_out as u32);
                m5_5_sin.push(tr5_sout[tr_in]);
                m5_5_sout.push(tr5_sout[tr_out]);
            }
        }

        // m = 6 & m >= 7: Q_3^5 -> Q_3^5
        let mut m6_5_fr: Vec<u32> = Vec::with_capacity(n_q3q5 * 11);
        let mut m6_5_to: Vec<u32> = Vec::with_capacity(n_q3q5 * 11);
        let mut m6_5_trin: Vec<u32> = Vec::with_capacity(n_q3q5 * 11);
        let mut m6_5_trout: Vec<u32> = Vec::with_capacity(n_q3q5 * 11);
        for q5 in 0..n_q3q5 {
            let (a, b, c, d, e) = (
                q3q5_a[q5] as usize,
                q3q5_b[q5] as usize,
                q3q5_c[q5] as usize,
                q3q5_d[q5] as usize,
                q3q5_e[q5] as usize,
            );
            let (j1, j1p, j2, j3, j4, j5) = (q3_c[a], q3_p0[a], q3_c[b], q3_c[c], q3_c[d], q3_c[e]);
            let q4_bcde = q3q4_id[(q3t_id[(q3p_id[b * n_q3 + c] as usize) * n_q3 + d] as usize) * n_q3 + e] as usize;
            for &f in &q3_nxt[e] {
                let j6 = q3_c[f];
                let to = q3q5_id[q4_bcde * n_q3 + f] as usize;
                let tri = trans5_id(j1, j2, j3, j4, j5, j6);
                let tro = trans5_id(j1p, j2, j3, j4, j5, j6);
                m6_5_fr.push(q5 as u32);
                m6_5_to.push(to as u32);
                m6_5_trin.push(tri as u32);
                m6_5_trout.push(tro as u32);
            }
        }

        // Pre-coalesce symmetric sparse operator A_5 on n_st_5 states
        let mut a5_edge_map: HashMap<(u32, u32), usize> = HashMap::new();
        let mut a5_e1: Vec<u32> = Vec::new();
        let mut a5_e2: Vec<u32> = Vec::new();
        let mut a5_reg = |u: usize, v: usize| -> usize {
            let (lo, hi) = if u <= v { (u as u32, v as u32) } else { (v as u32, u as u32) };
            *a5_edge_map.entry((lo, hi)).or_insert_with(|| {
                let id = a5_e1.len();
                a5_e1.push(lo);
                a5_e2.push(hi);
                id
            })
        };
        let m0_5_eid: Vec<usize> = (0..m0_5_sin.len()).map(|i| a5_reg(m0_5_sin[i], m0_5_sout[i])).collect();
        let p1_5_eid: Vec<usize> = (0..n_p1_5).map(|k| a5_reg(p1_5_sin[k], p1_5_sout[k])).collect();
        let m2_5_eid: Vec<usize> = (0..m2_5_p1.len()).map(|i| a5_reg(m2_5_sin[i], m2_5_sout[i])).collect();
        let m3_5_eid: Vec<usize> = (0..m3_5_p2.len()).map(|i| a5_reg(m3_5_sin[i], m3_5_sout[i])).collect();
        let m4_5_eid: Vec<usize> = (0..m4_5_p3.len()).map(|i| a5_reg(m4_5_sin[i], m4_5_sout[i])).collect();
        let m5_5_eid: Vec<usize> = (0..m5_5_p4.len())
            .map(|i| a5_reg(m5_5_sin[i] as usize, m5_5_sout[i] as usize))
            .collect();
        let n_a5_edges = a5_e1.len();
        drop(a5_edge_map);

        println!(
            "[cf-5p-setup] k5={} (mass={:.4}), n_st_5={}, n_tr_5={}, n_a5_edges={}, p1={}, p2={}, p3={}, p4={}, q3q5={} ({:.2}s)",
            k5_split, mass_split_5, n_st_5, n_tr_5, n_a5_edges, n_p1_5, n_p2_5, n_p3_5, n_p4_5, n_q3q5,
            t0.elapsed().as_secs_f64()
        );

        let mut warm_pl5 = vec![1.0 / n_st_5 as f64; n_st_5];
        let mut warm_pr5 = vec![1.0 / n_st_5 as f64; n_st_5];
        let mut warm_u5 = vec![1.0 / (n_st_5 as f64).sqrt(); n_st_5];

        let mut eval_5p = |om: &[f64], need_grad: bool, tight_tol: bool| -> (f64, Vec<f64>, Vec<f64>, Vec<f64>, f64) {
            let p_tol = if tight_tol { 1e-14 } else { 1e-8 };
            let u_tol = if tight_tol { 1e-14 } else { 1e-8 };
            let mw_tr: Vec<f64> = (0..n_tr_5)
                .map(|tr| {
                    let w = om[tr];
                    (tr5_mfrom[tr] as f64) * w * w
                })
                .collect();
            let mut p_l = warm_pl5.clone();
            let mut tmp_s = vec![0.0f64; n_st_5];
            let mut lam = 1.0f64;
            for _ in 0..300 {
                par_matvec_tr_left(n_st_5, &tr5_sin, &tr5_sout, &mw_tr, &p_l, &mut tmp_s, n_th);
                lam = tmp_s.iter().sum();
                let mut diff = 0.0;
                for s in 0..n_st_5 {
                    let nv = tmp_s[s] / lam;
                    diff += (nv - p_l[s]).abs();
                    p_l[s] = nv;
                }
                if diff < p_tol {
                    break;
                }
            }
            warm_pl5.copy_from_slice(&p_l);
            let mut p_r = warm_pr5.clone();
            if need_grad {
                for _ in 0..300 {
                    par_matvec_tr_right(n_st_5, &tr5_sin, &tr5_sout, &mw_tr, &p_r, &mut tmp_s, n_th);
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
            for k in 0..n_p1_5 {
                let mut s = 0.0;
                for idx in p1_5_off[k]..p1_5_off[k + 1] {
                    s += p_l[p1_5_s0[idx]] * om[p1_5_trin[idx]] * om[p1_5_trout[idx]];
                }
                p1[k] = s;
            }
            let mut p2 = vec![0.0f64; n_p2_5];
            for i in 0..m2_5_p1.len() {
                p2[m2_5_p2[i]] += p1[m2_5_p1[i]] * om[m2_5_trin[i]] * om[m2_5_trout[i]];
            }
            let mut p3 = vec![0.0f64; n_p3_5];
            for i in 0..m3_5_p2.len() {
                p3[m3_5_p3[i]] += p2[m3_5_p2[i]] * om[m3_5_trin[i]] * om[m3_5_trout[i]];
            }
            let mut p4 = vec![0.0f64; n_p4_5];
            for i in 0..m4_5_p3.len() {
                p4[m4_5_p4[i]] += p3[m4_5_p3[i]] * om[m4_5_trin[i]] * om[m4_5_trout[i]];
            }
            let mut wm5 = vec![0.0f64; n_q3q5];
            for i in 0..m5_5_p4.len() {
                wm5[m5_5_q5[i] as usize] += p4[m5_5_p4[i] as usize] * om[m5_5_trin[i] as usize] * om[m5_5_trout[i] as usize];
            }
            let mut wm6 = vec![0.0f64; n_q3q5];
            for i in 0..m6_5_fr.len() {
                wm6[m6_5_to[i] as usize] += wm5[m6_5_fr[i] as usize] * om[m6_5_trin[i] as usize] * om[m6_5_trout[i] as usize];
            }
            let mut r_left = wm6.clone();
            let mut term = wm6;
            let mut nxt_q = vec![0.0f64; n_q3q5];
            let wsq: Vec<f64> = m6_5_trin.iter().map(|&tr| {
                let w = om[tr as usize];
                w * w * inv_l
            }).collect();
            for _ in 0..55 {
                par_matvec_tr_left(n_q3q5, &m6_5_fr, &m6_5_to, &wsq, &term, &mut nxt_q, n_th);
                let mut nrm = 0.0;
                for q in 0..n_q3q5 {
                    r_left[q] += nxt_q[q];
                    term[q] = nxt_q[q];
                    nrm += nxt_q[q];
                }
                if nrm < 1e-16 {
                    break;
                }
            }
            let mut a5_w = vec![0.0f64; n_a5_edges];
            for i in 0..m0_5_sin.len() {
                a5_w[m0_5_eid[i]] += inv_sql * p_l[m0_5_sin[i]] * om[m0_5_tr[i]];
            }
            for k in 0..n_p1_5 {
                a5_w[p1_5_eid[k]] += inv_l * p1[k];
            }
            for i in 0..m2_5_p1.len() {
                a5_w[m2_5_eid[i]] += inv_l2 * p1[m2_5_p1[i]] * om[m2_5_trin[i]] * om[m2_5_trout[i]];
            }
            for i in 0..m3_5_p2.len() {
                a5_w[m3_5_eid[i]] += inv_l3 * p2[m3_5_p2[i]] * om[m3_5_trin[i]] * om[m3_5_trout[i]];
            }
            for i in 0..m4_5_p3.len() {
                a5_w[m4_5_eid[i]] += inv_l4 * p3[m4_5_p3[i]] * om[m4_5_trin[i]] * om[m4_5_trout[i]];
            }
            for i in 0..m5_5_p4.len() {
                a5_w[m5_5_eid[i]] += inv_l5 * p4[m5_5_p4[i] as usize] * om[m5_5_trin[i] as usize] * om[m5_5_trout[i] as usize];
            }
            let mut a5_diag = vec![0.0f64; n_st_5];
            for q in 0..n_q3q5 {
                a5_diag[q3q5_st5[q] as usize] += 2.0 * inv_l6 * r_left[q];
            }
            let isqp: Vec<f64> = p_l.iter().map(|&p| if p > 0.0 { 1.0 / p.sqrt() } else { 0.0 }).collect();
            let mut u = warm_u5.clone();
            let mut av = vec![0.0f64; n_st_5];
            let mut v_cur = vec![0.0f64; n_st_5];
            for _ in 0..250 {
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

            let mut g_om = vec![0.0f64; n_tr_5];
            let mut g_pl = vec![0.0f64; n_st_5];
            let mut g_lam = 0.0f64;
            for s in 0..n_st_5 {
                g_pl[s] = -rho * v_cur[s] * v_cur[s];
            }
            let mut g_rl = vec![0.0f64; n_q3q5];
            let mut sm6 = 0.0;
            for q in 0..n_q3q5 {
                let s = q3q5_st5[q] as usize;
                let vv = v_cur[s] * v_cur[s];
                sm6 += r_left[q] * vv;
                g_rl[q] = 2.0 * inv_l6 * vv;
            }
            g_lam += -6.0 * 2.0 * inv_l6 * inv_l * sm6;
            let mut g_wm6 = g_rl.clone();
            term.copy_from_slice(&g_rl);
            for _ in 0..55 {
                par_matvec_tr_right(n_q3q5, &m6_5_fr, &m6_5_to, &wsq, &term, &mut nxt_q, n_th);
                let mut nrm = 0.0;
                for q in 0..n_q3q5 {
                    g_wm6[q] += nxt_q[q];
                    term[q] = nxt_q[q];
                    nrm += nxt_q[q];
                }
                if nrm < 1e-16 {
                    break;
                }
            }
            for i in 0..m6_5_fr.len() {
                let ge = g_wm6[m6_5_to[i] as usize] * r_left[m6_5_fr[i] as usize];
                let tr = m6_5_trin[i] as usize;
                let w = om[tr];
                g_om[tr] += ge * 2.0 * w * inv_l;
                g_lam += ge * (-w * w * inv_l2);
            }
            let mut g_wm5 = vec![0.0f64; n_q3q5];
            for i in 0..m6_5_fr.len() {
                let g = g_wm6[m6_5_to[i] as usize];
                let fr = m6_5_fr[i] as usize;
                let (t1, t2) = (m6_5_trin[i] as usize, m6_5_trout[i] as usize);
                g_wm5[fr] += g * om[t1] * om[t2];
                g_om[t1] += g * wm5[fr] * om[t2];
                g_om[t2] += g * wm5[fr] * om[t1];
            }
            let mut g_p4 = vec![0.0f64; n_p4_5];
            for i in 0..m5_5_p4.len() {
                let k = m5_5_p4[i] as usize;
                let (t1, t2) = (m5_5_trin[i] as usize, m5_5_trout[i] as usize);
                let vv = v_cur[m5_5_sin[i] as usize] * v_cur[m5_5_sout[i] as usize];
                let gp = 2.0 * inv_l5 * vv + g_wm5[m5_5_q5[i] as usize];
                g_p4[k] += gp * om[t1] * om[t2];
                g_om[t1] += gp * p4[k] * om[t2];
                g_om[t2] += gp * p4[k] * om[t1];
                g_lam += -5.0 * 2.0 * inv_l6 * p4[k] * om[t1] * om[t2] * vv;
            }
            let mut g_p3 = vec![0.0f64; n_p3_5];
            for i in 0..m4_5_p3.len() {
                let k = m4_5_p3[i];
                let (t1, t2) = (m4_5_trin[i], m4_5_trout[i]);
                let vv = v_cur[m4_5_sin[i]] * v_cur[m4_5_sout[i]];
                let gp = 2.0 * inv_l4 * vv + g_p4[m4_5_p4[i]];
                g_p3[k] += gp * om[t1] * om[t2];
                g_om[t1] += gp * p3[k] * om[t2];
                g_om[t2] += gp * p3[k] * om[t1];
                g_lam += -4.0 * 2.0 * inv_l5 * p3[k] * om[t1] * om[t2] * vv;
            }
            let mut g_p2 = vec![0.0f64; n_p2_5];
            for i in 0..m3_5_p2.len() {
                let k = m3_5_p2[i];
                let (t1, t2) = (m3_5_trin[i], m3_5_trout[i]);
                let vv = v_cur[m3_5_sin[i]] * v_cur[m3_5_sout[i]];
                let gp = 2.0 * inv_l3 * vv + g_p3[m3_5_p3[i]];
                g_p2[k] += gp * om[t1] * om[t2];
                g_om[t1] += gp * p2[k] * om[t2];
                g_om[t2] += gp * p2[k] * om[t1];
                g_lam += -3.0 * 2.0 * inv_l4 * p2[k] * om[t1] * om[t2] * vv;
            }
            let mut g_p1 = vec![0.0f64; n_p1_5];
            for i in 0..m2_5_p1.len() {
                let k = m2_5_p1[i];
                let (t1, t2) = (m2_5_trin[i], m2_5_trout[i]);
                let vv = v_cur[m2_5_sin[i]] * v_cur[m2_5_sout[i]];
                let gp = 2.0 * inv_l2 * vv + g_p2[m2_5_p2[i]];
                g_p1[k] += gp * om[t1] * om[t2];
                g_om[t1] += gp * p1[k] * om[t2];
                g_om[t2] += gp * p1[k] * om[t1];
                g_lam += -2.0 * 2.0 * inv_l3 * p1[k] * om[t1] * om[t2] * vv;
            }
            for k in 0..n_p1_5 {
                let vv = v_cur[p1_5_sin[k]] * v_cur[p1_5_sout[k]];
                g_p1[k] += 2.0 * inv_l * vv;
                g_lam += -2.0 * inv_l2 * p1[k] * vv;
            }
            for k in 0..n_p1_5 {
                let gk = g_p1[k];
                for idx in p1_5_off[k]..p1_5_off[k + 1] {
                    let (s0, t1, t2) = (p1_5_s0[idx], p1_5_trin[idx], p1_5_trout[idx]);
                    g_pl[s0] += gk * om[t1] * om[t2];
                    g_om[t1] += gk * p_l[s0] * om[t2];
                    g_om[t2] += gk * p_l[s0] * om[t1];
                }
            }
            for i in 0..m0_5_sin.len() {
                let (s1, s2, tr) = (m0_5_sin[i], m0_5_sout[i], m0_5_tr[i]);
                let fac = 2.0 * inv_sql * v_cur[s1] * v_cur[s2];
                g_pl[s1] += fac * om[tr];
                g_om[tr] += fac * p_l[s1];
                g_lam += -0.5 * fac * inv_l * p_l[s1] * om[tr];
            }
            let pdg: f64 = p_l.iter().zip(g_pl.iter()).map(|(&a, &b)| a * b).sum();
            let rhs: Vec<f64> = g_pl.iter().map(|&g| g - pdg).collect();
            let mut q_adj = vec![0.0f64; n_st_5];
            let mut cur_r = rhs;
            for _ in 0..45 {
                let mut nrm = 0.0;
                for s in 0..n_st_5 {
                    q_adj[s] += cur_r[s] * inv_l;
                    nrm += cur_r[s].abs();
                }
                if nrm < 1e-8 {
                    break;
                }
                par_matvec_tr_right(n_st_5, &tr5_sin, &tr5_sout, &mw_tr, &cur_r, &mut tmp_s, n_th);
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
                g_om[tr] += p_l[sin] * (g_lam * p_r[sout] + q_adj[sout]) * (tr5_mfrom[tr] as f64) * 2.0 * om[tr];
            }
            let glw: Vec<f64> = (0..n_tr_5).map(|tr| g_om[tr] * om[tr]).collect();
            (rho, glw, v_cur, p_l, lam)
        };

        // EXACT 4-step -> 5-step SUBSPACE-LIFT SELF-CHECK!
        let mut om5: Vec<f64> = tr5_init_lw.iter().map(|&x| x.exp()).collect();
        let (lift5_rho, _, _, lift5_pl, lift5_lam) = eval_5p(&om5, false, true);
        let mut pl5_lump_err = 0.0f64;
        let mut sum_by_s4 = vec![0.0f64; n_st_4];
        for s in 0..n_st_5 {
            sum_by_s4[state4_of_state5[s]] += lift5_pl[s];
        }
        for s4 in 0..n_st_4 {
            let d = (sum_by_s4[s4] - pl4_opt[s4]).abs();
            if d > pl5_lump_err {
                pl5_lump_err = d;
            }
        }
        let lift5_lam_err = (lift5_lam - lam4_opt).abs();
        let lift5_err = lift5_lam_err.max(pl5_lump_err);
        println!(
            "[cf-5p-lift] lift_rho={:.10} (vs L_4p={:.10}, gain={:+.2e}), lam_err={:.2e}, pl_err={:.2e}",
            lift5_rho, l4p_asymp, lift5_rho - l4p_asymp, lift5_lam_err, pl5_lump_err
        );
        assert!(lift5_lam_err < 1e-10, "5-step lift lam mismatch: {}", lift5_lam_err);
        assert!(pl5_lump_err < 1e-10, "5-step lift p_l mismatch: {}", pl5_lump_err);
        assert!(lift5_rho >= l4p_asymp - 1e-9, "5-step lift rho dropped below L_4p");

        let (lw5_opt, _) = run_lbfgs(
            n_tr_5,
            &tr5_init_lw,
            |lw, ng| {
                for i in 0..n_tr_5 {
                    om5[i] = lw[i].exp();
                }
                let (val, g, _, _, _) = eval_5p(&om5, ng, false);
                (val, g)
            },
            cfg.iters_5,
            1e-7,
            "cf-5p",
        );
        for i in 0..n_tr_5 {
            om5[i] = lw5_opt[i].exp();
        }
        let (l5p_asymp, _, v5_opt, pl5_opt, lam5_opt) = eval_5p(&om5, false, true);
        assert!(om5.iter().all(|&x| x > 0.0 && x.is_finite()));
        assert!(v5_opt.iter().all(|&x| x >= 0.0 && x.is_finite()));
        assert!(pl5_opt.iter().all(|&x| x >= 0.0 && x.is_finite()));
        // Verify every positive-mass state has at least one length-5 Cartier-Foata word witness
        let mut c5_has_quint = vec![false; n_st_5];
        for tr in 0..n_tr_4 {
            c5_has_quint[tr5_sout[tr] as usize] = true;
        }
        for s in 0..n_st_5 {
            if pl5_opt[s] > 0.0 {
                assert!(c5_has_quint[s], "state {} lacks length-5 CF witness", s);
            }
        }
        println!(
            "[cf-5p-opt] Top-{} Split-Quint 5-Step L_5p = {:.10} (lam5={:.9}, {:.2}s)",
            k5_split, l5p_asymp, lam5_opt, t0.elapsed().as_secs_f64()
        );

        let certify_5p_window = |k_win_arg: usize, m_trunc_arg: usize| -> f64 {
            let inv_l_lo = div_lo(1.0, lam5_opt);
            let inv_l_hi = div_hi(1.0, lam5_opt);
            let inv_sql_lo = sqrt_lo(inv_l_lo);
            let mw_lo: Vec<f64> = (0..n_tr_5)
                .map(|tr| mul_lo(mul_lo(tr5_mfrom[tr] as f64, mul_lo(om5[tr], om5[tr])), inv_l_lo))
                .collect();
            let mw_hi: Vec<f64> = (0..n_tr_5)
                .map(|tr| mul_hi(mul_hi(tr5_mfrom[tr] as f64, mul_hi(om5[tr], om5[tr])), inv_l_hi))
                .collect();
            let mut win_w = vec![0.0f64; k_win_arg + 1];
            for l in 5..=k_win_arg {
                let x = std::f64::consts::PI * ((l - 4) as f64) / ((k_win_arg - 3) as f64);
                win_w[l] = x.sin().max(0.0);
            }
            let n_par = n_th.min(12).max(1);
            let mut partials = vec![vec![0.0f64; n_st_5]; n_par];
            let mut n_hi = pl5_opt.clone();
            let mut nxt_hi = vec![0.0f64; n_st_5];
            let mut s_all_hi = vec![0.0f64; n_st_5];
            for l in 5..=k_win_arg {
                let wl = win_w[l];
                let wl2_hi = mul_hi(wl, wl);
                for s in 0..n_st_5 {
                    s_all_hi[s] = add_hi(s_all_hi[s], mul_hi(wl2_hi, n_hi[s]));
                }
                if l < k_win_arg {
                    par_matvec_tr_left_outward(n_st_5, &tr5_sin, &tr5_sout, &mw_hi, &n_hi, &mut nxt_hi, &mut partials, true);
                    std::mem::swap(&mut n_hi, &mut nxt_hi);
                }
            }
            let mut n_lo = pl5_opt.clone();
            let mut nxt_lo = vec![0.0f64; n_st_5];
            let mut s_m0_lo = vec![0.0f64; n_st_5];
            let mut s_m_lo = vec![vec![0.0f64; n_st_5]; m_trunc_arg + 1];
            for l in 5..=k_win_arg {
                let wl = win_w[l];
                if l < k_win_arg {
                    let w_m0_lo = mul_lo(wl, win_w[l + 1]);
                    for s in 0..n_st_5 {
                        s_m0_lo[s] = add_lo(s_m0_lo[s], mul_lo(w_m0_lo, n_lo[s]));
                    }
                }
                for m in 1..=m_trunc_arg {
                    if l + m <= k_win_arg {
                        let wlm = win_w[l + m];
                        let wlm2_lo = mul_lo(wlm, wlm);
                        for s in 0..n_st_5 {
                            s_m_lo[m][s] = add_lo(s_m_lo[m][s], mul_lo(wlm2_lo, n_lo[s]));
                        }
                    }
                }
                if l < k_win_arg {
                    par_matvec_tr_left_outward(n_st_5, &tr5_sin, &tr5_sout, &mw_lo, &n_lo, &mut nxt_lo, &mut partials, false);
                    std::mem::swap(&mut n_lo, &mut nxt_lo);
                }
            }

            let mut den_hi = 0.0f64;
            for s in 0..n_st_5 {
                den_hi = add_hi(den_hi, mul_hi(s_all_hi[s], mul_hi(v5_opt[s], v5_opt[s])));
            }
            let mut num_lo = 0.0f64;
            for i in 0..m0_5_sin.len() {
                let (s1, s2, tr) = (m0_5_sin[i], m0_5_sout[i], m0_5_tr[i]);
                let t = mul_lo(
                    mul_lo(mul_lo(2.0, inv_sql_lo), s_m0_lo[s1]),
                    mul_lo(om5[tr], mul_lo(v5_opt[s1], v5_opt[s2])),
                );
                num_lo = add_lo(num_lo, t);
            }
            let compute_p1_lo = |s_vec: &[f64]| -> Vec<f64> {
                let mut p1 = vec![0.0f64; n_p1_5];
                for k in 0..n_p1_5 {
                    let mut acc = 0.0f64;
                    for idx in p1_5_off[k]..p1_5_off[k + 1] {
                        acc = add_lo(acc, mul_lo(s_vec[p1_5_s0[idx]], mul_lo(om5[p1_5_trin[idx]], om5[p1_5_trout[idx]])));
                    }
                    p1[k] = acc;
                }
                p1
            };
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

            // m = 1
            let p1_m1 = compute_p1_lo(&s_m_lo[1]);
            for k in 0..n_p1_5 {
                num_lo = add_lo(num_lo, mul_lo(mul_lo(c2_l1, p1_m1[k]), mul_lo(v5_opt[p1_5_sin[k]], v5_opt[p1_5_sout[k]])));
            }
            // m = 2
            let p1_m2 = compute_p1_lo(&s_m_lo[2]);
            for i in 0..m2_5_p1.len() {
                let t = mul_lo(
                    mul_lo(c2_l2, p1_m2[m2_5_p1[i]]),
                    mul_lo(mul_lo(om5[m2_5_trin[i]], om5[m2_5_trout[i]]), mul_lo(v5_opt[m2_5_sin[i]], v5_opt[m2_5_sout[i]])),
                );
                num_lo = add_lo(num_lo, t);
            }
            // m = 3
            let p1_m3 = compute_p1_lo(&s_m_lo[3]);
            let mut p2_m3 = vec![0.0f64; n_p2_5];
            for i in 0..m2_5_p1.len() {
                let dst = m2_5_p2[i];
                p2_m3[dst] = add_lo(p2_m3[dst], mul_lo(p1_m3[m2_5_p1[i]], mul_lo(om5[m2_5_trin[i]], om5[m2_5_trout[i]])));
            }
            for i in 0..m3_5_p2.len() {
                let t = mul_lo(
                    mul_lo(c2_l3, p2_m3[m3_5_p2[i]]),
                    mul_lo(mul_lo(om5[m3_5_trin[i]], om5[m3_5_trout[i]]), mul_lo(v5_opt[m3_5_sin[i]], v5_opt[m3_5_sout[i]])),
                );
                num_lo = add_lo(num_lo, t);
            }
            // m = 4
            let p1_m4 = compute_p1_lo(&s_m_lo[4]);
            let mut p2_m4 = vec![0.0f64; n_p2_5];
            for i in 0..m2_5_p1.len() {
                let dst = m2_5_p2[i];
                p2_m4[dst] = add_lo(p2_m4[dst], mul_lo(p1_m4[m2_5_p1[i]], mul_lo(om5[m2_5_trin[i]], om5[m2_5_trout[i]])));
            }
            let mut p3_m4 = vec![0.0f64; n_p3_5];
            for i in 0..m3_5_p2.len() {
                let dst = m3_5_p3[i];
                p3_m4[dst] = add_lo(p3_m4[dst], mul_lo(p2_m4[m3_5_p2[i]], mul_lo(om5[m3_5_trin[i]], om5[m3_5_trout[i]])));
            }
            for i in 0..m4_5_p3.len() {
                let t = mul_lo(
                    mul_lo(c2_l4, p3_m4[m4_5_p3[i]]),
                    mul_lo(mul_lo(om5[m4_5_trin[i]], om5[m4_5_trout[i]]), mul_lo(v5_opt[m4_5_sin[i]], v5_opt[m4_5_sout[i]])),
                );
                num_lo = add_lo(num_lo, t);
            }
            // m = 5
            let p1_m5 = compute_p1_lo(&s_m_lo[5]);
            let mut p2_m5 = vec![0.0f64; n_p2_5];
            for i in 0..m2_5_p1.len() {
                let dst = m2_5_p2[i];
                p2_m5[dst] = add_lo(p2_m5[dst], mul_lo(p1_m5[m2_5_p1[i]], mul_lo(om5[m2_5_trin[i]], om5[m2_5_trout[i]])));
            }
            let mut p3_m5 = vec![0.0f64; n_p3_5];
            for i in 0..m3_5_p2.len() {
                let dst = m3_5_p3[i];
                p3_m5[dst] = add_lo(p3_m5[dst], mul_lo(p2_m5[m3_5_p2[i]], mul_lo(om5[m3_5_trin[i]], om5[m3_5_trout[i]])));
            }
            let mut p4_m5 = vec![0.0f64; n_p4_5];
            for i in 0..m4_5_p3.len() {
                let dst = m4_5_p4[i];
                p4_m5[dst] = add_lo(p4_m5[dst], mul_lo(p3_m5[m4_5_p3[i]], mul_lo(om5[m4_5_trin[i]], om5[m4_5_trout[i]])));
            }
            for i in 0..m5_5_p4.len() {
                let t = mul_lo(
                    mul_lo(c2_l5, p4_m5[m5_5_p4[i] as usize]),
                    mul_lo(
                        mul_lo(om5[m5_5_trin[i] as usize], om5[m5_5_trout[i] as usize]),
                        mul_lo(v5_opt[m5_5_sin[i] as usize], v5_opt[m5_5_sout[i] as usize]),
                    ),
                );
                num_lo = add_lo(num_lo, t);
            }
            // m = 6..=m_trunc (parallel over m, exact sequential reduction)
            let wsq_lo: Vec<f64> = m6_5_trin
                .iter()
                .map(|&tr| mul_lo(mul_lo(om5[tr as usize], om5[tr as usize]), inv_l_lo))
                .collect();
            let m_terms: Vec<f64> = thread::scope(|sc| {
                let mut hs = Vec::new();
                for m in 6..=m_trunc_arg {
                    let sm_r = &s_m_lo[m];
                    let p1_off_r = &p1_5_off;
                    let p1_s0_r = &p1_5_s0;
                    let p1_ti_r = &p1_5_trin;
                    let p1_to_r = &p1_5_trout;
                    let m2_p1_r = &m2_5_p1;
                    let m2_p2_r = &m2_5_p2;
                    let m2_ti_r = &m2_5_trin;
                    let m2_to_r = &m2_5_trout;
                    let m3_p2_r = &m3_5_p2;
                    let m3_p3_r = &m3_5_p3;
                    let m3_ti_r = &m3_5_trin;
                    let m3_to_r = &m3_5_trout;
                    let m4_p3_r = &m4_5_p3;
                    let m4_p4_r = &m4_5_p4;
                    let m4_ti_r = &m4_5_trin;
                    let m4_to_r = &m4_5_trout;
                    let m5_p4_r = &m5_5_p4;
                    let m5_q5_r = &m5_5_q5;
                    let m5_ti_r = &m5_5_trin;
                    let m5_to_r = &m5_5_trout;
                    let m6_fr_r = &m6_5_fr;
                    let m6_to_r = &m6_5_to;
                    let m6_ti_r = &m6_5_trin;
                    let m6_to2_r = &m6_5_trout;
                    let q5_st_r = &q3q5_st5;
                    let om_r = &om5;
                    let v_r = &v5_opt;
                    let wsq_r = &wsq_lo;
                    hs.push(sc.spawn(move || {
                        let mut p1_mm = vec![0.0f64; n_p1_5];
                        for k in 0..n_p1_5 {
                            let mut acc = 0.0f64;
                            for idx in p1_off_r[k]..p1_off_r[k + 1] {
                                acc = add_lo(acc, mul_lo(sm_r[p1_s0_r[idx]], mul_lo(om_r[p1_ti_r[idx]], om_r[p1_to_r[idx]])));
                            }
                            p1_mm[k] = acc;
                        }
                        let mut p2_mm = vec![0.0f64; n_p2_5];
                        for i in 0..m2_p1_r.len() {
                            let dst = m2_p2_r[i];
                            p2_mm[dst] = add_lo(p2_mm[dst], mul_lo(p1_mm[m2_p1_r[i]], mul_lo(om_r[m2_ti_r[i]], om_r[m2_to_r[i]])));
                        }
                        let mut p3_mm = vec![0.0f64; n_p3_5];
                        for i in 0..m3_p2_r.len() {
                            let dst = m3_p3_r[i];
                            p3_mm[dst] = add_lo(p3_mm[dst], mul_lo(p2_mm[m3_p2_r[i]], mul_lo(om_r[m3_ti_r[i]], om_r[m3_to_r[i]])));
                        }
                        let mut p4_mm = vec![0.0f64; n_p4_5];
                        for i in 0..m4_p3_r.len() {
                            let dst = m4_p4_r[i];
                            p4_mm[dst] = add_lo(p4_mm[dst], mul_lo(p3_mm[m4_p3_r[i]], mul_lo(om_r[m4_ti_r[i]], om_r[m4_to_r[i]])));
                        }
                        let mut wm5_mm = vec![0.0f64; n_q3q5];
                        for i in 0..m5_p4_r.len() {
                            let dst = m5_q5_r[i] as usize;
                            wm5_mm[dst] = add_lo(
                                wm5_mm[dst],
                                mul_lo(p4_mm[m5_p4_r[i] as usize], mul_lo(om_r[m5_ti_r[i] as usize], om_r[m5_to_r[i] as usize])),
                            );
                        }
                        let mut cur_mm = vec![0.0f64; n_q3q5];
                        for i in 0..m6_fr_r.len() {
                            let dst = m6_to_r[i] as usize;
                            cur_mm[dst] = add_lo(
                                cur_mm[dst],
                                mul_lo(wm5_mm[m6_fr_r[i] as usize], mul_lo(om_r[m6_ti_r[i] as usize], om_r[m6_to2_r[i] as usize])),
                            );
                        }
                        let mut nxt_mm = vec![0.0f64; n_q3q5];
                        for _ in 6..m {
                            nxt_mm.fill(0.0);
                            for i in 0..m6_fr_r.len() {
                                let dst = m6_to_r[i] as usize;
                                nxt_mm[dst] = add_lo(nxt_mm[dst], mul_lo(cur_mm[m6_fr_r[i] as usize], wsq_r[i]));
                            }
                            std::mem::swap(&mut cur_mm, &mut nxt_mm);
                        }
                        let mut loc_sum = 0.0f64;
                        for q in 0..n_q3q5 {
                            let s = q5_st_r[q] as usize;
                            loc_sum = add_lo(loc_sum, mul_lo(mul_lo(c2_l6, cur_mm[q]), mul_lo(v_r[s], v_r[s])));
                        }
                        loc_sum
                    }));
                }
                hs.into_iter().map(|h| h.join().unwrap()).collect()
            });
            for term in m_terms {
                num_lo = add_lo(num_lo, term);
            }
            assert!(num_lo.is_finite() && num_lo > 0.0 && den_hi.is_finite() && den_hi > 0.0);
            div_lo(num_lo, den_hi)
        };

        let cert_full = certify_5p_window(cfg.k_win, cfg.m_trunc);
        let cert_short = certify_5p_window(neg_ctrl_short_win_k, cfg.m_trunc.min(12));
        (
            k5_split,
            n_st_5,
            n_tr_5,
            mass_split_5,
            lift5_err,
            l5p_asymp,
            "split_quint_5step",
            cert_full,
            cert_short,
        )
    };

    // Convert finite_cert_f64 to strict outward-rounded rational l_num / 10^9
    let l_den_u64 = 1_000_000_000u64;
    let mut l_num_u64 = mul_lo(finite_cert_f64, l_den_u64 as f64).floor() as u64;
    while div_hi(l_num_u64 as f64, l_den_u64 as f64) > finite_cert_f64 {
        l_num_u64 -= 1;
    }
    assert!(div_hi(l_num_u64 as f64, l_den_u64 as f64) <= finite_cert_f64);
    let best_l_num = BigUint::from_u64(l_num_u64);
    let best_l_den = BigUint::from_u64(l_den_u64);
    let best_l_f64 = (l_num_u64 as f64) / (l_den_u64 as f64);

    let prior_l_num = BigUint::from_u64(PRIOR_L_CERT_NUM);
    let prior_l_den = BigUint::from_u64(PRIOR_L_CERT_DEN);
    let u7_num = BigUint::from_u64(U7_CERT_NUM);
    let u7_den = BigUint::from_u64(U7_CERT_DEN);
    let u5_num = BigUint::from_u64(U5_CERT_NUM);
    let u5_den = BigUint::from_u64(U5_CERT_DEN);
    let u7_f64 = (U7_CERT_NUM as f64) / (U7_CERT_DEN as f64);
    let u5_f64 = (U5_CERT_NUM as f64) / (U5_CERT_DEN as f64);

    assert!(best_l_f64 < u7_f64, "Lower bound {} exceeded U_7 {}", best_l_f64, u7_f64);
    let neg_ctrl_short_win_strictly_lower = neg_ctrl_short_win_cert < finite_cert_f64 - 1e-4;
    let neg_ctrl_unopt_strictly_lower = neg_ctrl_unopt_l1_cert < 11.42 && neg_ctrl_unopt_l1_cert < finite_cert_f64;
    assert!(neg_ctrl_short_win_strictly_lower);
    assert!(neg_ctrl_unopt_strictly_lower);

    println!(
        "[cert] stage={} K={} m<={} L_cert = {:.9} (finite={:.10}, short-win K={} -> {:.9}, unopt L_1 -> {:.9}, {:.2}s)",
        active_stage, cfg.k_win, cfg.m_trunc, best_l_f64, finite_cert_f64,
        neg_ctrl_short_win_k, neg_ctrl_short_win_cert, neg_ctrl_unopt_l1_cert, t0.elapsed().as_secs_f64()
    );

    // ---------------------------------------------------------------------------------------------
    // STAGE 6: Exact BigUint sign audit across ALL 17 algebraic candidates
    // ---------------------------------------------------------------------------------------------
    let mut elim_u7 = 0usize;
    let mut surv_u7 = 0usize;
    let mut elim_u5 = 0usize;
    let mut surv_u5 = 0usize;
    let mut prior_surv_u7 = 0usize;
    let mut candidates = Vec::with_capacity(17);

    for c in &SURVIVOR_CANDIDATES_17 {
        let root = bisect_root_in_window(c.coeffs, 11.4424, 11.4432);
        let s_prior = poly_sign_at_rat_big(c.coeffs, &prior_l_num, &prior_l_den);
        let s_lo = poly_sign_at_rat_big(c.coeffs, &best_l_num, &best_l_den);
        let s_u7 = poly_sign_at_rat_big(c.coeffs, &u7_num, &u7_den);
        let s_u5 = poly_sign_at_rat_big(c.coeffs, &u5_num, &u5_den);
        let prior_in_u7 = s_prior == 0 || s_u7 == 0 || s_prior != s_u7;
        let in_u7 = s_lo == 0 || s_u7 == 0 || s_lo != s_u7;
        let in_u5 = s_lo == 0 || s_u5 == 0 || s_lo != s_u5;
        if prior_in_u7 {
            prior_surv_u7 += 1;
        }
        if in_u7 {
            surv_u7 += 1;
        } else {
            elim_u7 += 1;
        }
        if in_u5 {
            surv_u5 += 1;
        } else {
            elim_u5 += 1;
        }
        candidates.push(CandidateAuditRow {
            id: c.id,
            degree: c.degree,
            height: c.height,
            root,
            prior_status_vs_u7: if prior_in_u7 { "SURVIVES" } else { "ELIMINATED" },
            status_vs_u7: if in_u7 { "SURVIVES" } else { "ELIMINATED" },
            status_vs_u5: if in_u5 { "SURVIVES" } else { "ELIMINATED" },
            sign_at_l_cert: s_lo,
            sign_at_u7: s_u7,
        });
    }
    let neg_ctrl_prior_6_survived = prior_surv_u7 == 6;
    assert!(neg_ctrl_prior_6_survived);

    let bracket_width_vs_u7 = u7_f64 - best_l_f64;
    println!(
        "[audit] L_cert={:.9}, U_7={:.9}, width={:.3e}: ELIMINATED {}/17 vs U_7 ({} survive), {}/17 vs U_5",
        best_l_f64, u7_f64, bracket_width_vs_u7, elim_u7, surv_u7, elim_u5
    );
    for c in &candidates {
        if c.prior_status_vs_u7 == "SURVIVES" {
            println!(
                "  prior-survivor #{:2} (deg {}, H {}, root {:.12}): {} (sign@L={:+}, sign@U7={:+})",
                c.id, c.degree, c.height, c.root, c.status_vs_u7, c.sign_at_l_cert, c.sign_at_u7
            );
        }
    }

    ClosureReport {
        mode: if cfg.full_mode { "full".to_string() } else { "smoke".to_string() },
        threads: cfg.n_threads,
        l1_pair_exact: l1_exact,
        l2_triple_exact: l2_exact,
        l3_quad_exact: l3_exact,
        k4_split,
        n_st_4,
        n_tr_4,
        mass_split_4,
        lift4_parity_err,
        l4p_asymp_exact: l4p_asymp,
        k5_split: k5_split_actual,
        n_st_5,
        n_tr_5,
        mass_split_5,
        lift5_parity_err,
        l5p_asymp_exact: l5p_asymp,
        active_stage,
        cert_window_k: cfg.k_win,
        cert_m_trunc: cfg.m_trunc,
        finite_cert_f64,
        best_lower_cert_num: best_l_num.to_dec(),
        best_lower_cert_den: best_l_den.to_dec(),
        best_lower_cert_f64: best_l_f64,
        prior_lower_cert_f64: (PRIOR_L_CERT_NUM as f64) / (PRIOR_L_CERT_DEN as f64),
        u7_ref_num: u7_num.to_dec(),
        u7_ref_den: u7_den.to_dec(),
        u7_ref_f64: u7_f64,
        u5_ref_num: u5_num.to_dec(),
        u5_ref_den: u5_den.to_dec(),
        u5_ref_f64: u5_f64,
        bracket_width_vs_u7,
        neg_ctrl_short_win_k,
        neg_ctrl_short_win_cert,
        neg_ctrl_short_win_strictly_lower,
        neg_ctrl_unopt_l1_cert,
        neg_ctrl_unopt_strictly_lower,
        neg_ctrl_prior_6_survived,
        eliminated_count_vs_u7: elim_u7,
        survivors_remaining_vs_u7: surv_u7,
        eliminated_count_vs_u5: elim_u5,
        survivors_remaining_vs_u5: surv_u5,
        all_17_eliminated_vs_u7: elim_u7 == 17,
        candidates,
        elapsed_ms: t0.elapsed().as_secs_f64() * 1000.0,
    }
}

fn write_json(rep: &ClosureReport, path: &str) {
    let mut w = BufWriter::new(File::create(path).expect("create output json"));
    writeln!(w, "{{").unwrap();
    writeln!(w, "  \"mode\": \"{}\",", rep.mode).unwrap();
    writeln!(w, "  \"threads\": {},", rep.threads).unwrap();
    writeln!(w, "  \"elapsed_ms\": {:.3},", rep.elapsed_ms).unwrap();
    writeln!(w, "  \"active_stage\": \"{}\",", rep.active_stage).unwrap();
    writeln!(w, "  \"l1_pair_exact\": {:.12},", rep.l1_pair_exact).unwrap();
    writeln!(w, "  \"l2_triple_exact\": {:.12},", rep.l2_triple_exact).unwrap();
    writeln!(w, "  \"l3_quad_exact\": {:.12},", rep.l3_quad_exact).unwrap();
    writeln!(w, "  \"k4_split\": {},", rep.k4_split).unwrap();
    writeln!(w, "  \"n_st_4\": {},", rep.n_st_4).unwrap();
    writeln!(w, "  \"n_tr_4\": {},", rep.n_tr_4).unwrap();
    writeln!(w, "  \"mass_split_4\": {:.9},", rep.mass_split_4).unwrap();
    writeln!(w, "  \"lift4_parity_err\": {:.6e},", rep.lift4_parity_err).unwrap();
    writeln!(w, "  \"l4p_asymp_exact\": {:.12},", rep.l4p_asymp_exact).unwrap();
    writeln!(w, "  \"k5_split\": {},", rep.k5_split).unwrap();
    writeln!(w, "  \"n_st_5\": {},", rep.n_st_5).unwrap();
    writeln!(w, "  \"n_tr_5\": {},", rep.n_tr_5).unwrap();
    writeln!(w, "  \"mass_split_5\": {:.9},", rep.mass_split_5).unwrap();
    writeln!(w, "  \"lift5_parity_err\": {:.6e},", rep.lift5_parity_err).unwrap();
    writeln!(w, "  \"l5p_asymp_exact\": {:.12},", rep.l5p_asymp_exact).unwrap();
    writeln!(w, "  \"cert_window_k\": {},", rep.cert_window_k).unwrap();
    writeln!(w, "  \"cert_m_trunc\": {},", rep.cert_m_trunc).unwrap();
    writeln!(w, "  \"finite_cert_f64\": {:.12},", rep.finite_cert_f64).unwrap();
    writeln!(w, "  \"best_lower_cert_num\": \"{}\",", rep.best_lower_cert_num).unwrap();
    writeln!(w, "  \"best_lower_cert_den\": \"{}\",", rep.best_lower_cert_den).unwrap();
    writeln!(w, "  \"best_lower_cert_f64\": {:.12},", rep.best_lower_cert_f64).unwrap();
    writeln!(w, "  \"prior_lower_cert_num\": \"{}\",", PRIOR_L_CERT_NUM).unwrap();
    writeln!(w, "  \"prior_lower_cert_den\": \"{}\",", PRIOR_L_CERT_DEN).unwrap();
    writeln!(w, "  \"prior_lower_cert_f64\": {:.12},", rep.prior_lower_cert_f64).unwrap();
    writeln!(w, "  \"u7_ref_num\": \"{}\",", rep.u7_ref_num).unwrap();
    writeln!(w, "  \"u7_ref_den\": \"{}\",", rep.u7_ref_den).unwrap();
    writeln!(w, "  \"u7_ref_f64\": {:.12},", rep.u7_ref_f64).unwrap();
    writeln!(w, "  \"u5_ref_num\": \"{}\",", rep.u5_ref_num).unwrap();
    writeln!(w, "  \"u5_ref_den\": \"{}\",", rep.u5_ref_den).unwrap();
    writeln!(w, "  \"u5_ref_f64\": {:.12},", rep.u5_ref_f64).unwrap();
    writeln!(w, "  \"bracket_width_vs_u7\": {:.12},", rep.bracket_width_vs_u7).unwrap();
    writeln!(w, "  \"neg_ctrl_short_win_k\": {},", rep.neg_ctrl_short_win_k).unwrap();
    writeln!(w, "  \"neg_ctrl_short_win_cert\": {:.12},", rep.neg_ctrl_short_win_cert).unwrap();
    writeln!(w, "  \"neg_ctrl_short_win_strictly_lower\": {},", rep.neg_ctrl_short_win_strictly_lower).unwrap();
    writeln!(w, "  \"neg_ctrl_unopt_l1_cert\": {:.12},", rep.neg_ctrl_unopt_l1_cert).unwrap();
    writeln!(w, "  \"neg_ctrl_unopt_strictly_lower\": {},", rep.neg_ctrl_unopt_strictly_lower).unwrap();
    writeln!(w, "  \"neg_ctrl_prior_6_survived\": {},", rep.neg_ctrl_prior_6_survived).unwrap();
    writeln!(w, "  \"eliminated_count_vs_u7\": {},", rep.eliminated_count_vs_u7).unwrap();
    writeln!(w, "  \"survivors_remaining_vs_u7\": {},", rep.survivors_remaining_vs_u7).unwrap();
    writeln!(w, "  \"eliminated_count_vs_u5\": {},", rep.eliminated_count_vs_u5).unwrap();
    writeln!(w, "  \"survivors_remaining_vs_u5\": {},", rep.survivors_remaining_vs_u5).unwrap();
    writeln!(w, "  \"all_17_eliminated_vs_u7\": {},", rep.all_17_eliminated_vs_u7).unwrap();
    writeln!(w, "  \"candidates\": [").unwrap();
    for (idx, c) in rep.candidates.iter().enumerate() {
        let comma = if idx + 1 < rep.candidates.len() { "," } else { "" };
        writeln!(
            w,
            "    {{\"id\": {}, \"degree\": {}, \"height\": {}, \"root\": {:.12}, \"prior_status_vs_u7\": \"{}\", \"status_vs_u7\": \"{}\", \"status_vs_u5\": \"{}\", \"sign_at_l_cert\": {}, \"sign_at_u7\": {}}}{}",
            c.id, c.degree, c.height, c.root, c.prior_status_vs_u7, c.status_vs_u7, c.status_vs_u5, c.sign_at_l_cert, c.sign_at_u7, comma
        ).unwrap();
    }
    writeln!(w, "  ]").unwrap();
    writeln!(w, "}}").unwrap();
    println!("Wrote JSON report to {}", path);
}

fn main() {
    let args: Vec<String> = env::args().collect();
    let mut full_mode = false;
    let mut out_path: Option<String> = None;
    let mut n_threads = thread::available_parallelism()
        .map(|n| n.get().min(12))
        .unwrap_or(4);
    let mut opt_k4: Option<usize> = None;
    let mut opt_k5: Option<usize> = None;
    let mut opt_kwin: Option<usize> = None;
    let mut opt_mtrunc: Option<usize> = None;
    let mut opt_it3: Option<usize> = None;
    let mut opt_it4: Option<usize> = None;
    let mut opt_it5: Option<usize> = None;

    let mut i = 1;
    while i < args.len() {
        match args[i].as_str() {
            "--mode" => {
                let v = args.get(i + 1).expect("--mode requires smoke|full");
                full_mode = match v.as_str() {
                    "full" => true,
                    "smoke" => false,
                    other => panic!("Unknown mode: {}", other),
                };
                i += 2;
            }
            "--full" => {
                full_mode = true;
                i += 1;
            }
            "--smoke" => {
                full_mode = false;
                i += 1;
            }
            "--out" => {
                out_path = Some(args.get(i + 1).expect("--out requires path").clone());
                i += 2;
            }
            "--threads" => {
                n_threads = args.get(i + 1).expect("--threads requires number").parse::<usize>().unwrap().max(1);
                i += 2;
            }
            "--k4" => {
                opt_k4 = Some(args.get(i + 1).unwrap().parse::<usize>().unwrap());
                i += 2;
            }
            "--k5" => {
                opt_k5 = Some(args.get(i + 1).unwrap().parse::<usize>().unwrap());
                i += 2;
            }
            "--kwin" => {
                opt_kwin = Some(args.get(i + 1).unwrap().parse::<usize>().unwrap());
                i += 2;
            }
            "--mtrunc" => {
                opt_mtrunc = Some(args.get(i + 1).unwrap().parse::<usize>().unwrap());
                i += 2;
            }
            "--it3" => {
                opt_it3 = Some(args.get(i + 1).unwrap().parse::<usize>().unwrap());
                i += 2;
            }
            "--it4" => {
                opt_it4 = Some(args.get(i + 1).unwrap().parse::<usize>().unwrap());
                i += 2;
            }
            "--it5" => {
                opt_it5 = Some(args.get(i + 1).unwrap().parse::<usize>().unwrap());
                i += 2;
            }
            other => panic!("Unknown argument: {}", other),
        }
    }

    let mut cfg = if full_mode { RunConfig::full(n_threads) } else { RunConfig::smoke(n_threads) };
    if let Some(v) = opt_k4 { cfg.k4_split = v; }
    if let Some(v) = opt_k5 { cfg.k5_split = v; }
    if let Some(v) = opt_kwin { cfg.k_win = v; }
    if let Some(v) = opt_mtrunc { cfg.m_trunc = v; }
    if let Some(v) = opt_it3 { cfg.iters_3 = v; }
    if let Some(v) = opt_it4 { cfg.iters_4 = v; }
    if let Some(v) = opt_it5 { cfg.iters_5 = v; }

    println!(
        "=== spectral-radius-krylov-closure-rust (mode={}, threads={}, k4={}, k5={}, K={}) ===",
        if cfg.full_mode { "full" } else { "smoke" },
        cfg.n_threads, cfg.k4_split, cfg.k5_split, cfg.k_win
    );
    let rep = run_closure(&cfg);
    if let Some(path) = out_path {
        write_json(&rep, &path);
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_strict_ulp_outward_rounding() {
        assert_eq!(next_down_nonneg(0.0), 0.0);
        assert_eq!(next_up_nonneg(0.0), f64::from_bits(1));
        let lo = div_lo(1.0, 3.0);
        let hi = div_hi(1.0, 3.0);
        assert!(lo < 1.0 / 3.0 && 1.0 / 3.0 < hi);
        assert!(mul_lo(lo, 3.0) < 1.0 && mul_hi(hi, 3.0) > 1.0);
        let s2 = sqrt_lo(2.0);
        assert!(mul_hi(s2, s2) <= 2.0);
    }

    #[test]
    fn test_bigint_candidate_roots_and_prior_survivors() {
        let prior_num = BigUint::from_u64(PRIOR_L_CERT_NUM);
        let prior_den = BigUint::from_u64(PRIOR_L_CERT_DEN);
        let u7_num = BigUint::from_u64(U7_CERT_NUM);
        let u7_den = BigUint::from_u64(U7_CERT_DEN);
        let mut surv_ids = Vec::new();
        for c in &SURVIVOR_CANDIDATES_17 {
            let s_lo = poly_sign_at_rat_big(c.coeffs, &prior_num, &prior_den);
            let s_hi = poly_sign_at_rat_big(c.coeffs, &u7_num, &u7_den);
            if s_lo == 0 || s_hi == 0 || s_lo != s_hi {
                surv_ids.push(c.id);
            }
        }
        assert_eq!(surv_ids, vec![2, 3, 4, 13, 14, 16]);
    }

    #[test]
    fn test_smoke_split_quad_and_split_quint_lift_parity() {
        let cfg = RunConfig::smoke(4);
        let rep = run_closure(&cfg);
        assert!(rep.lift4_parity_err < 1e-10);
        assert!(rep.lift5_parity_err < 1e-10);
        assert!(rep.l4p_asymp_exact >= rep.l3_quad_exact - 1e-9);
        assert!(rep.l5p_asymp_exact >= rep.l4p_asymp_exact - 1e-9);
        assert!(rep.best_lower_cert_f64 > 11.43);
        assert!(rep.best_lower_cert_f64 < rep.u7_ref_f64);
        assert!(rep.neg_ctrl_short_win_strictly_lower);
        assert!(rep.neg_ctrl_unopt_strictly_lower);
        assert!(rep.neg_ctrl_prior_6_survived);
    }
}
