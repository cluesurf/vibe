use std::collections::{HashMap, HashSet};
use std::env;
use std::fs::File;
use std::io::Write;
use std::process;
use std::thread;
use std::time::Instant;

// =================================================================================================
// PHASE 11 TRACK 11B (OP4 + CHALLENGE 2b + F-1):
//   1. EXACT {3,4,3,4} CARTIER-FOATA SPECTRAL RADIUS ENGINE & DEGREE <= 4 ALGEBRAIC EXCLUSION CENSUS
//   2. EXACT 4D D_4 2-PLAQUETTE PLANAR DIAMOND-BLOCK DOBRUSHIN MASS GAP (SU(2) & SU(3))
//      AND NON-PLAQUETTE 4-LINK / 6-LINK WILSON-LOOP PERTURBATION ENVELOPE AUDIT
// =================================================================================================
//
// Zero external crates (pure Rust stdlib only), 100% deterministic (ZERO PRNG / ZERO randomness),
// multi-core via std::thread::scope, exact arbitrary-precision BigUint / u128 / U256 arithmetic,
// outward rounding on every upper/lower certificate, and zero `-0.0` formatting in JSON.
//
// CLI:
//   --mode smoke|full         (required)
//   --out <path>              (optional JSON output file; defaults to stdout if omitted)
//   --threads <n>             (optional thread count override)
//   --max-depth <d>           (optional Nagnibeda depth cap; default 4 in smoke, 7 in full)
// =================================================================================================

const MAX_STATES_CAP: usize = 20_000_000;
const EDGE_ID_MASK: u32 = (1u32 << 27) - 1;
const EDGE_MULT_SHIFT: u32 = 27;
const STEP_V_MASK: u32 = (1u32 << 30) - 1;
const STEP_SLOT_SHIFT: u32 = 30;

// Exact D_4 root ordering matching Vibe.CoxeterTransport / Vibe.CuspGrowth / Vibe.D4MassGap
const D4_ROOTS: [[i32; 4]; 24] = [
    [1, 1, 0, 0],
    [1, -1, 0, 0],
    [-1, 1, 0, 0],
    [-1, -1, 0, 0],
    [1, 0, 1, 0],
    [1, 0, -1, 0],
    [-1, 0, 1, 0],
    [-1, 0, -1, 0],
    [1, 0, 0, 1],
    [1, 0, 0, -1],
    [-1, 0, 0, 1],
    [-1, 0, 0, -1],
    [0, 1, 1, 0],
    [0, 1, -1, 0],
    [0, -1, 1, 0],
    [0, -1, -1, 0],
    [0, 1, 0, 1],
    [0, 1, 0, -1],
    [0, -1, 0, 1],
    [0, -1, 0, -1],
    [0, 0, 1, 1],
    [0, 0, 1, -1],
    [0, 0, -1, 1],
    [0, 0, -1, -1],
];

// Canonical clique masks and sorted vertices for k = 0, 1, 2, 3 (W(F_4) acts transitively on each)
const CANON_MASK_OF_K: [u32; 4] = [
    0,
    1u32 << 0,
    (1u32 << 0) | (1u32 << 4),
    (1u32 << 0) | (1u32 << 4) | (1u32 << 8),
];
const CANON_BITS_OF_K: [[u8; 3]; 4] = [[0, 0, 0], [0, 0, 0], [0, 4, 0], [0, 4, 8]];

// Exact Steinberg spherical ball shell counts |dB_r| for r = 0..8
const EXPECTED_BALL_SHELLS: [u64; 9] = [
    1,
    24,
    456,
    8_376,
    153_192,
    2_800_344,
    51_187_080,
    935_634_552,
    17_102_192_424,
];

// Exact even return-walk moments a_{2k} on Cay(W(Gamma_24), S) for k = 0..6
const EXPECTED_RETURN_MOMENTS: [u64; 7] = [
    1,
    24,
    1_320,
    96_816,
    8_236_104,
    766_437_264,
    75_716_034_000,
];

// Reference Depth-6 / 3-step bracket [11.441928, 11.443219] for strict containment verification
const REF_BRACKET_LO_NUM: u64 = 11_441_928;
const REF_BRACKET_HI_NUM: u64 = 11_443_219;
const REF_BRACKET_DEN: u64 = 1_000_000;

// Previous single-link / W8 champions & baselines
const OLD_KP_SU2: f64 = 0.009335;
const OLD_KP_SU3: f64 = 0.009328;
const W8_SU2_CHAMP: f64 = 0.277274;
const W8_SU3_CHAMP: f64 = 0.546000;

#[inline]
fn clean_zero(x: f64) -> f64 {
    if !x.is_finite() || x.abs() < 1e-15 || x == 0.0 {
        0.0
    } else {
        x
    }
}

fn fmt_f64(x: f64, prec: usize) -> String {
    let v = clean_zero(x);
    let s = format!("{:.*}", prec, v);
    if s.starts_with('-') && s[1..].bytes().all(|b| b == b'0' || b == b'.') {
        s[1..].to_string()
    } else {
        s
    }
}

fn fmt_sci(x: f64, prec: usize) -> String {
    let v = clean_zero(x);
    if v == 0.0 {
        "0.0".to_string()
    } else {
        format!("{:.*e}", prec, v)
    }
}

fn floor6_f64(x: f64) -> f64 {
    clean_zero((x * 1e6).floor() / 1e6)
}

fn floor6_str(x: f64) -> String {
    fmt_f64(floor6_f64(x), 6)
}

fn json_escape(s: &str) -> String {
    let mut out = String::with_capacity(s.len());
    for ch in s.chars() {
        match ch {
            '"' => out.push_str("\\\""),
            '\\' => out.push_str("\\\\"),
            '\n' => out.push_str("\\n"),
            '\r' => out.push_str("\\r"),
            '\t' => out.push_str("\\t"),
            c => out.push(c),
        }
    }
    out
}

#[inline]
fn dot4(a: [i32; 4], b: [i32; 4]) -> i32 {
    a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3]
}

#[inline]
fn gcd_u64(mut a: u64, mut b: u64) -> u64 {
    while b != 0 {
        let t = a % b;
        a = b;
        b = t;
    }
    a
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

/// Exact 256-bit unsigned product (hi, lo) of two u128 values for overflow-free rational comparison.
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

// =================================================================================================
// SECTION 0: ZERO-DEPENDENCY ARBITRARY-PRECISION BIGUINT & EXACT POLYNOMIAL EXCLUSION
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
            Self::zero()
        } else if v <= u32::MAX as u64 {
            Self {
                limbs: vec![v as u32],
            }
        } else {
            Self {
                limbs: vec![v as u32, (v >> 32) as u32],
            }
        }
    }

    fn from_u128(v: u128) -> Self {
        if v == 0 {
            return Self::zero();
        }
        let mut limbs = Vec::with_capacity(4);
        let mut x = v;
        while x > 0 {
            limbs.push((x & 0xffff_ffff) as u32);
            x >>= 32;
        }
        Self { limbs }
    }

    fn normalize(&mut self) {
        while let Some(&0) = self.limbs.last() {
            self.limbs.pop();
        }
    }

    #[inline]
    fn is_zero(&self) -> bool {
        self.limbs.is_empty()
    }

    fn bit_len(&self) -> usize {
        match self.limbs.last() {
            None => 0,
            Some(&top) => (self.limbs.len() - 1) * 32 + (32 - top.leading_zeros() as usize),
        }
    }

    fn cmp_val(&self, other: &Self) -> std::cmp::Ordering {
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

    fn add_assign(&mut self, other: &Self) {
        if other.is_zero() {
            return;
        }
        if self.limbs.len() < other.limbs.len() {
            self.limbs.resize(other.limbs.len(), 0);
        }
        let mut carry: u64 = 0;
        for i in 0..other.limbs.len() {
            let s = self.limbs[i] as u64 + other.limbs[i] as u64 + carry;
            self.limbs[i] = s as u32;
            carry = s >> 32;
        }
        let mut i = other.limbs.len();
        while carry > 0 {
            if i == self.limbs.len() {
                self.limbs.push(carry as u32);
                break;
            }
            let s = self.limbs[i] as u64 + carry;
            self.limbs[i] = s as u32;
            carry = s >> 32;
            i += 1;
        }
    }

    fn add_scaled_u64(&mut self, other: &Self, k: u64) {
        if k == 0 || other.is_zero() {
            return;
        }
        if k == 1 {
            self.add_assign(other);
            return;
        }
        let k_lo = k & 0xffff_ffff;
        let k_hi = k >> 32;
        if k_hi == 0 {
            if self.limbs.len() < other.limbs.len() {
                self.limbs.resize(other.limbs.len(), 0);
            }
            let mut carry: u64 = 0;
            for i in 0..other.limbs.len() {
                let s = self.limbs[i] as u64 + (other.limbs[i] as u64) * k_lo + carry;
                self.limbs[i] = s as u32;
                carry = s >> 32;
            }
            let mut i = other.limbs.len();
            while carry > 0 {
                if i == self.limbs.len() {
                    self.limbs.push(carry as u32);
                    carry >>= 32;
                } else {
                    let s = self.limbs[i] as u64 + carry;
                    self.limbs[i] = s as u32;
                    carry = s >> 32;
                }
                i += 1;
            }
        } else {
            let prod = other.mul_u64(k);
            self.add_assign(&prod);
        }
    }

    fn mul_u64(&self, k: u64) -> Self {
        if k == 0 || self.is_zero() {
            return Self::zero();
        }
        if k == 1 {
            return self.clone();
        }
        let mut out = vec![0u32; self.limbs.len() + 2];
        let k_lo = k & 0xffff_ffff;
        let k_hi = k >> 32;
        if k_hi == 0 {
            let mut carry: u64 = 0;
            for (i, &a) in self.limbs.iter().enumerate() {
                let p = (a as u64) * k_lo + carry;
                out[i] = p as u32;
                carry = p >> 32;
            }
            out[self.limbs.len()] = carry as u32;
        } else {
            let mut carry: u128 = 0;
            for (i, &a) in self.limbs.iter().enumerate() {
                let p = (a as u128) * (k as u128) + carry;
                out[i] = p as u32;
                carry = p >> 32;
            }
            out[self.limbs.len()] = carry as u32;
            out[self.limbs.len() + 1] = (carry >> 32) as u32;
        }
        let mut res = Self { limbs: out };
        res.normalize();
        res
    }

    fn mul(&self, other: &Self) -> Self {
        if self.is_zero() || other.is_zero() {
            return Self::zero();
        }
        if other.limbs.len() == 1 {
            return self.mul_u64(other.limbs[0] as u64);
        }
        if self.limbs.len() == 1 {
            return other.mul_u64(self.limbs[0] as u64);
        }
        let mut out = vec![0u32; self.limbs.len() + other.limbs.len()];
        for (i, &a) in self.limbs.iter().enumerate() {
            if a == 0 {
                continue;
            }
            let a64 = a as u64;
            let mut carry: u64 = 0;
            for (j, &b) in other.limbs.iter().enumerate() {
                let prod = a64 * (b as u64) + out[i + j] as u64 + carry;
                out[i + j] = prod as u32;
                carry = prod >> 32;
            }
            let mut idx = i + other.limbs.len();
            while carry > 0 {
                let s = out[idx] as u64 + carry;
                out[idx] = s as u32;
                carry = s >> 32;
                idx += 1;
            }
        }
        let mut res = Self { limbs: out };
        res.normalize();
        res
    }

    fn shl_bits(&self, shift: usize) -> Self {
        if self.is_zero() || shift == 0 {
            return self.clone();
        }
        let word_shift = shift / 32;
        let bit_shift = shift % 32;
        let mut out = vec![0u32; self.limbs.len() + word_shift + 1];
        if bit_shift == 0 {
            out[word_shift..word_shift + self.limbs.len()].copy_from_slice(&self.limbs);
        } else {
            let mut carry: u32 = 0;
            for (i, &limb) in self.limbs.iter().enumerate() {
                out[i + word_shift] = (limb << bit_shift) | carry;
                carry = limb >> (32 - bit_shift);
            }
            out[self.limbs.len() + word_shift] = carry;
        }
        let mut res = Self { limbs: out };
        res.normalize();
        res
    }

    fn to_dec_string(&self) -> String {
        if self.is_zero() {
            return "0".to_string();
        }
        let mut tmp = self.limbs.clone();
        let mut chunks: Vec<u32> = Vec::new();
        let base: u64 = 1_000_000_000;
        while !tmp.is_empty() {
            let mut rem: u64 = 0;
            for i in (0..tmp.len()).rev() {
                let cur = (rem << 32) | (tmp[i] as u64);
                tmp[i] = (cur / base) as u32;
                rem = cur % base;
            }
            chunks.push(rem as u32);
            while let Some(&0) = tmp.last() {
                tmp.pop();
            }
        }
        let mut s = String::with_capacity(chunks.len() * 9);
        if let Some(&top) = chunks.last() {
            s.push_str(&top.to_string());
        }
        for &c in chunks.iter().rev().skip(1) {
            s.push_str(&format!("{:09}", c));
        }
        s
    }

    fn div_floor_bounded_u64(num: &Self, den: &Self) -> u64 {
        assert!(!den.is_zero(), "division by zero");
        if num.cmp_val(den) == std::cmp::Ordering::Less {
            return 0;
        }
        let mut hi: u64 = 1;
        while den.mul_u64(hi).cmp_val(num) != std::cmp::Ordering::Greater {
            hi = hi.checked_mul(2).expect("bounded quotient overflowed u64");
        }
        let mut lo: u64 = hi / 2;
        while lo + 1 < hi {
            let mid = lo + (hi - lo) / 2;
            if den.mul_u64(mid).cmp_val(num) != std::cmp::Ordering::Greater {
                lo = mid;
            } else {
                hi = mid;
            }
        }
        lo
    }

    fn rat_floor_dec(num: &Self, den: &Self, digits: u32) -> String {
        let scale: u64 = 10u64.pow(digits);
        let scaled = num.mul_u64(scale);
        let q = Self::div_floor_bounded_u64(&scaled, den);
        format!("{}.{:0width$}", q / scale, q % scale, width = digits as usize)
    }

    fn rat_ceil_dec(num: &Self, den: &Self, digits: u32) -> String {
        let scale: u64 = 10u64.pow(digits);
        let scaled = num.mul_u64(scale);
        let q0 = Self::div_floor_bounded_u64(&scaled, den);
        let check = den.mul_u64(q0);
        let q = if check.cmp_val(&scaled) == std::cmp::Ordering::Less {
            q0 + 1
        } else {
            q0
        };
        format!("{}.{:0width$}", q / scale, q % scale, width = digits as usize)
    }

    fn rat_to_f64(num: &Self, den: &Self) -> f64 {
        if num.is_zero() {
            return 0.0;
        }
        assert!(!den.is_zero(), "rat_to_f64 den == 0");
        let nb = num.bit_len() as i32;
        let db = den.bit_len() as i32;
        let top_bits = |x: &Self| -> f64 {
            let len = x.limbs.len();
            if len == 0 {
                return 0.0;
            }
            let mut acc = 0.0f64;
            let start = len.saturating_sub(3);
            for i in (start..len).rev() {
                acc = acc * 4294967296.0 + (x.limbs[i] as f64);
            }
            let shift_bits = (start * 32) as i32;
            let b_len = x.bit_len() as i32;
            acc * 2.0f64.powi(shift_bits - b_len)
        };
        let nm = top_bits(num);
        let dm = top_bits(den);
        (nm / dm) * 2.0f64.powi(nb - db)
    }
}

fn rat_big_gt(n1: &BigUint, d1: &BigUint, n2: &BigUint, d2: &BigUint) -> bool {
    n1.mul(d2).cmp_val(&n2.mul(d1)) == std::cmp::Ordering::Greater
}

fn rat_big_lt(n1: &BigUint, d1: &BigUint, n2: &BigUint, d2: &BigUint) -> bool {
    n1.mul(d2).cmp_val(&n2.mul(d1)) == std::cmp::Ordering::Less
}

/// Exact sign (-1, 0, +1) of integer polynomial sum_{k=0..d} coeffs[d-k] * (num/den)^k (high-to-low).
fn poly_sign_at_rat_big(coeffs: &[i64], num: &BigUint, den: &BigUint) -> i32 {
    let deg = coeffs.len() - 1;
    let mut num_pows = Vec::with_capacity(deg + 1);
    let mut den_pows = Vec::with_capacity(deg + 1);
    num_pows.push(BigUint::from_u64(1));
    den_pows.push(BigUint::from_u64(1));
    for _ in 0..deg {
        num_pows.push(num_pows.last().unwrap().mul(num));
        den_pows.push(den_pows.last().unwrap().mul(den));
    }
    let mut pos = BigUint::zero();
    let mut neg = BigUint::zero();
    for (idx, &c) in coeffs.iter().enumerate() {
        let power = deg - idx;
        if c == 0 {
            continue;
        }
        let term = num_pows[power].mul(&den_pows[deg - power]);
        if c > 0 {
            pos.add_scaled_u64(&term, c as u64);
        } else {
            neg.add_scaled_u64(&term, (-c) as u64);
        }
    }
    match pos.cmp_val(&neg) {
        std::cmp::Ordering::Greater => 1,
        std::cmp::Ordering::Less => -1,
        std::cmp::Ordering::Equal => 0,
    }
}

/// Exact rational Taylor-midpoint exclusion certificate for degree <= 4 integer polynomial
/// P(y) = a4 y^4 + a3 y^3 + a2 y^2 + a1 y + a0 on [l_num/den, u_num/den] (0 <= l_num <= u_num, den > 0).
/// Returns Some(+1) if P(y) > 0 everywhere on [L, U], Some(-1) if P(y) < 0 everywhere on [L, U],
/// or None if the Taylor margin does not certify strict sign constancy.
fn taylor_exclude_poly4_on_rat_bracket(
    a4: i64,
    a3: i64,
    a2: i64,
    a1: i64,
    a0: i64,
    l_num: i128,
    u_num: i128,
    den: i128,
) -> Option<i32> {
    assert!(den > 0 && l_num <= u_num);
    // Midpoint m = M / D, half-width h = H / D where M = l_num + u_num, H = u_num - l_num, D = 2 * den.
    let m = l_num + u_num;
    let h = u_num - l_num;
    let d = 2 * den;
    let d2 = d * d;
    let d3 = d2 * d;
    let d4 = d2 * d2;
    let m2 = m * m;
    let m3 = m2 * m;
    let m4 = m2 * m2;
    let h2 = h * h;
    let h3 = h2 * h;
    let h4 = h2 * h2;

    let c0 = (a4 as i128) * m4
        + (a3 as i128) * m3 * d
        + (a2 as i128) * m2 * d2
        + (a1 as i128) * m * d3
        + (a0 as i128) * d4;
    let c1 = 4 * (a4 as i128) * m3
        + 3 * (a3 as i128) * m2 * d
        + 2 * (a2 as i128) * m * d2
        + (a1 as i128) * d3;
    let c2 = 6 * (a4 as i128) * m2 + 3 * (a3 as i128) * m * d + (a2 as i128) * d2;
    let c3 = 4 * (a4 as i128) * m + (a3 as i128) * d;
    let c4 = a4 as i128;

    // Multiply entire Taylor bound by D^4:
    // |c1/D^3|*(H/D) + |c2/D^2|*(H/D)^2 + |c3/D|*(H/D)^3 + |c4|*(H/D)^4
    //   = (|c1|*H + |c2|*H^2 + |c3|*H^3 + |c4|*H^4) / D^4.
    let tail_num = (c1.unsigned_abs())
        .checked_mul(h as u128)?
        .checked_add((c2.unsigned_abs()).checked_mul(h2 as u128)?)?
        .checked_add((c3.unsigned_abs()).checked_mul(h3 as u128)?)?
        .checked_add((c4.unsigned_abs()).checked_mul(h4 as u128)?)?;

    if c0 > 0 && tail_num < (c0 as u128) {
        Some(1)
    } else if c0 < 0 && tail_num < ((-c0) as u128) {
        Some(-1)
    } else {
        None
    }
}

/// Exact sign of 4 (x - 11)^2 + 5 (x - 11) - 3 = 4 x^2 - 83 x + 426 at x = num / den.
fn quad_survivor_sign_at_rat(num: &BigUint, den: &BigUint) -> i32 {
    poly_sign_at_rat_big(&[4, -83, 426], num, den)
}

// =================================================================================================
// SECTION 1: GAMMA_24 COMMUTATION GRAPH, W(F_4) (ORDER 1,152) & 217 CLIQUES
// =================================================================================================

struct Gamma24Context {
    adj_mask: [u32; 24],
    wf4: Vec<[u8; 24]>,
    wf4_mul: Vec<u16>,
    wf4_inv: Vec<u16>,
    cliques: Vec<u32>,
    clique_size: Vec<u8>,
    clique_to_id: HashMap<u32, usize>,
    canon_perms_by_cid: Vec<Vec<u16>>,
    stab_canon_k: [Vec<u16>; 4],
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

struct GeometrySelfChecks {
    n_generators: usize,
    adj_irref_sym: bool,
    deg8_uniform: bool,
    n_commuting_edges: usize,
    n_commuting_triangles: usize,
    n_commuting_k4: usize,
    n_cliques_total: usize,
    wf4_order: usize,
    wf4_preserves_dot4: bool,
}

fn build_gamma24_context() -> (Gamma24Context, GeometrySelfChecks) {
    let mut adj_mask = [0u32; 24];
    for a in 0..24 {
        for b in 0..24 {
            if dot4(D4_ROOTS[a], D4_ROOTS[b]) == 1 {
                adj_mask[a] |= 1u32 << b;
            }
        }
    }

    let mut adj_irref_sym = true;
    let mut deg8_uniform = true;
    let mut ordered_adj = 0usize;
    for a in 0..24 {
        if (adj_mask[a] & (1u32 << a)) != 0 {
            adj_irref_sym = false;
        }
        if adj_mask[a].count_ones() != 8 {
            deg8_uniform = false;
        }
        ordered_adj += adj_mask[a].count_ones() as usize;
        for b in 0..24 {
            if ((adj_mask[a] & (1u32 << b)) != 0) != ((adj_mask[b] & (1u32 << a)) != 0) {
                adj_irref_sym = false;
            }
        }
    }

    let mut cliques: Vec<u32> = Vec::with_capacity(217);
    let mut clique_size: Vec<u8> = Vec::with_capacity(217);
    let mut clique_to_id: HashMap<u32, usize> = HashMap::with_capacity(256);
    cliques.push(0);
    clique_size.push(0);
    clique_to_id.insert(0, 0);

    for a in 0..24 {
        let m = 1u32 << a;
        clique_to_id.insert(m, cliques.len());
        cliques.push(m);
        clique_size.push(1);
    }
    let mut n_edges = 0usize;
    for a in 0..24 {
        for b in (a + 1)..24 {
            if (adj_mask[a] & (1u32 << b)) != 0 {
                let m = (1u32 << a) | (1u32 << b);
                clique_to_id.insert(m, cliques.len());
                cliques.push(m);
                clique_size.push(2);
                n_edges += 1;
            }
        }
    }
    let mut n_triangles = 0usize;
    let mut n_k4 = 0usize;
    for a in 0..24 {
        for b in (a + 1)..24 {
            if (adj_mask[a] & (1u32 << b)) == 0 {
                continue;
            }
            for c in (b + 1)..24 {
                if (adj_mask[a] & (1u32 << c)) != 0 && (adj_mask[b] & (1u32 << c)) != 0 {
                    let m = (1u32 << a) | (1u32 << b) | (1u32 << c);
                    clique_to_id.insert(m, cliques.len());
                    cliques.push(m);
                    clique_size.push(3);
                    n_triangles += 1;
                    for d in (c + 1)..24 {
                        if (adj_mask[a] & (1u32 << d)) != 0
                            && (adj_mask[b] & (1u32 << d)) != 0
                            && (adj_mask[c] & (1u32 << d)) != 0
                        {
                            n_k4 += 1;
                        }
                    }
                }
            }
        }
    }
    assert_eq!(cliques.len(), 217);
    assert_eq!(n_edges, 96);
    assert_eq!(n_triangles, 96);
    assert_eq!(n_k4, 0);

    // Generate full W(F_4) (order 1,152) from 4 Bourbaki simple roots
    let simple_roots: [[i32; 4]; 4] = [
        [0, 1, -1, 0],
        [0, 0, 1, -1],
        [0, 0, 0, 1],
        [1, -1, -1, -1],
    ];
    let mut gens: Vec<[u8; 24]> = Vec::with_capacity(4);
    for alpha in simple_roots {
        let aa = dot4(alpha, alpha);
        let mut perm = [0u8; 24];
        for s in 0..24 {
            let v = D4_ROOTS[s];
            let two_va = 2 * dot4(v, alpha);
            let mut img = [0i32; 4];
            for c in 0..4 {
                assert_eq!((two_va * alpha[c]) % aa, 0);
                img[c] = v[c] - (two_va * alpha[c]) / aa;
            }
            let idx = D4_ROOTS
                .iter()
                .position(|&o| o == img)
                .expect("W(F_4) simple reflection left D_4");
            perm[s] = idx as u8;
        }
        gens.push(perm);
    }

    let mut id = [0u8; 24];
    for i in 0..24 {
        id[i] = i as u8;
    }
    let mut wf4: Vec<[u8; 24]> = vec![id];
    let mut perm_to_idx: HashMap<[u8; 24], u16> = HashMap::with_capacity(2048);
    perm_to_idx.insert(id, 0);
    let mut head = 0usize;
    while head < wf4.len() {
        let cur = wf4[head];
        head += 1;
        for g in &gens {
            let mut nxt = [0u8; 24];
            for i in 0..24 {
                nxt[i] = g[cur[i] as usize];
            }
            if !perm_to_idx.contains_key(&nxt) {
                let idx = wf4.len() as u16;
                perm_to_idx.insert(nxt, idx);
                wf4.push(nxt);
            }
        }
    }
    assert_eq!(wf4.len(), 1152);

    let mut wf4_preserves = true;
    for p in &wf4 {
        for a in 0..24 {
            for b in (a + 1)..24 {
                if dot4(D4_ROOTS[p[a] as usize], D4_ROOTS[p[b] as usize])
                    != dot4(D4_ROOTS[a], D4_ROOTS[b])
                {
                    wf4_preserves = false;
                }
            }
        }
    }
    assert!(wf4_preserves, "W(F_4) failed dot4 preservation");

    let mut wf4_mul = vec![0u16; 1152 * 1152];
    let mut wf4_inv = vec![0u16; 1152];
    for p in 0..1152 {
        for q in 0..1152 {
            let mut prod = [0u8; 24];
            for i in 0..24 {
                prod[i] = wf4[p][wf4[q][i] as usize];
            }
            let idx = perm_to_idx[&prod];
            wf4_mul[p * 1152 + q] = idx;
            if idx == 0 {
                wf4_inv[p] = q as u16;
            }
        }
    }

    let mut canon_perms_by_cid: Vec<Vec<u16>> = vec![Vec::new(); 217];
    let mut stab_canon_k: [Vec<u16>; 4] = [Vec::new(), Vec::new(), Vec::new(), Vec::new()];
    for pi in 0..1152u16 {
        stab_canon_k[0].push(pi);
        for k in 1..=3 {
            if perm_mask(&wf4[pi as usize], CANON_MASK_OF_K[k]) == CANON_MASK_OF_K[k] {
                stab_canon_k[k].push(pi);
            }
        }
    }
    assert_eq!(stab_canon_k[1].len(), 48);
    assert_eq!(stab_canon_k[2].len(), 12);
    assert_eq!(stab_canon_k[3].len(), 12);

    for cid in 1..217 {
        let m = cliques[cid];
        let k = clique_size[cid] as usize;
        let target = CANON_MASK_OF_K[k];
        let mut perms = Vec::with_capacity(stab_canon_k[k].len());
        for pi in 0..1152u16 {
            if perm_mask(&wf4[pi as usize], m) == target {
                perms.push(pi);
            }
        }
        assert_eq!(perms.len(), stab_canon_k[k].len());
        canon_perms_by_cid[cid] = perms;
    }

    let checks = GeometrySelfChecks {
        n_generators: 24,
        adj_irref_sym,
        deg8_uniform,
        n_commuting_edges: ordered_adj / 2,
        n_commuting_triangles: n_triangles,
        n_commuting_k4: n_k4,
        n_cliques_total: cliques.len(),
        wf4_order: wf4.len(),
        wf4_preserves_dot4: wf4_preserves,
    };

    let ctx = Gamma24Context {
        adj_mask,
        wf4,
        wf4_mul,
        wf4_inv,
        cliques,
        clique_size,
        clique_to_id,
        canon_perms_by_cid,
        stab_canon_k,
    };
    (ctx, checks)
}

// =================================================================================================
// SECTION 2: MULTI-CORE DEPTH-k CARTIER-FOATA SUFFIX AUTOMATON & HIGH-PRECISION NAGNIBEDA-SCHUR
// =================================================================================================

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

fn build_depth1_automaton(ctx: &Gamma24Context) -> DepthAutomaton {
    let n_states = 4usize;
    let k = vec![0u8, 1, 2, 3];
    let self_id = vec![0u32; 4];
    let down_id = vec![0u32; 4 * 3];
    let down_p = vec![0u16; 4 * 3];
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
            let cid = ctx.clique_to_id[&new_c0];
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

    let aut_row = vec![0i32, 1, 2, 3];
    let mut min_coset_tbl = vec![0u16; 4 * 1152];
    for u in 0..4usize {
        let aut = &ctx.stab_canon_k[u];
        let base = u * 1152;
        for p in 0..1152usize {
            let mut mn = 1152u16;
            for &h in aut {
                let hp = ctx.wf4_mul[(h as usize) * 1152 + p];
                if hp < mn {
                    mn = hp;
                }
            }
            min_coset_tbl[base + p] = mn;
        }
    }

    DepthAutomaton {
        depth: 1,
        n_states,
        k,
        self_id,
        down_id,
        down_p,
        step_v_slot,
        step_perm,
        aut_row,
        min_coset_tbl,
    }
}

#[inline]
fn hash_state_key(k: u8, id0: u32, p0: u16, id1: u32, p1: u16, id2: u32, p2: u16) -> u64 {
    let mut h: u64 = (k as u64).wrapping_mul(0x9e37_79b9_7f4a_7c15);
    let k0 = ((id0 as u64) << 16) | (p0 as u64);
    h = (h ^ k0).wrapping_mul(0xbf58_476d_1ce4_e5b9);
    if k >= 2 {
        let k1 = ((id1 as u64) << 16) | (p1 as u64);
        h = (h ^ k1).wrapping_mul(0x94d0_49bb_1331_11eb);
    }
    if k == 3 {
        let k2 = ((id2 as u64) << 16) | (p2 as u64);
        h = (h ^ k2).wrapping_mul(0xd6e8_feb8_6659_fd93);
    }
    h ^ (h >> 31)
}

#[derive(Clone, Copy)]
struct StepRecord {
    u: u32,
    b: u8,
    nk: u8,
    id: [u32; 3],
    p: [u16; 3],
    best_perm: u16,
    img_slot: u8,
}

fn expand_next_depth(
    ctx: &Gamma24Context,
    prev: &DepthAutomaton,
    keep_for_next: bool,
    n_threads: usize,
) -> Option<DepthAutomaton> {
    let new_depth = prev.depth + 1;
    let init_cap = match new_depth {
        2 => 32,
        3 => 256,
        4 => 2_500,
        5 => 40_000,
        6 => 650_000,
        7 => 11_000_000,
        _ => 16_000_000,
    };

    let mut k_arr: Vec<u8> = Vec::with_capacity(init_cap);
    let mut self_id: Vec<u32> = Vec::with_capacity(init_cap);
    let mut self_p: Vec<u16> = Vec::with_capacity(if keep_for_next { init_cap } else { 16 });
    let mut down_id: Vec<u32> = Vec::with_capacity(init_cap * 3);
    let mut down_p: Vec<u16> = Vec::with_capacity(init_cap * 3);
    let mut step_v_slot: Vec<u32> = Vec::with_capacity(init_cap * 24);
    let mut step_perm: Vec<u16> = Vec::with_capacity(if keep_for_next { init_cap * 24 } else { 0 });

    k_arr.push(0);
    self_id.push(0);
    self_p.push(0);
    down_id.extend_from_slice(&[0, 0, 0]);
    down_p.extend_from_slice(&[0, 0, 0]);
    step_v_slot.extend_from_slice(&[u32::MAX; 24]);
    if keep_for_next {
        step_perm.extend_from_slice(&[0u16; 24]);
    }

    let mut ht_pow = (init_cap * 2).next_power_of_two().max(64);
    let mut hash_table: Vec<u32> = vec![u32::MAX; ht_pow];
    let mut ht_mask = ht_pow - 1;
    let h0 = (hash_state_key(0, 0, 0, 0, 0, 0, 0) as usize) & ht_mask;
    hash_table[h0] = 0;

    let mut head = 0usize;
    let batch_per_thread = if new_depth >= 6 { 4096 } else { 512 };

    while head < k_arr.len() {
        let wave_end = (head + batch_per_thread * n_threads).min(k_arr.len());
        let wave_len = wave_end - head;
        let active_threads = n_threads.min(wave_len).max(1);
        let chunk = (wave_len + active_threads - 1) / active_threads;

        let k_ref = &k_arr;
        let self_id_ref = &self_id;
        let self_p_ref = &self_p;
        let down_id_ref = &down_id;
        let down_p_ref = &down_p;

        let batches: Vec<Vec<StepRecord>> = thread::scope(|s| {
            let mut handles = Vec::with_capacity(active_threads);
            for ti in 0..active_threads {
                let start = head + ti * chunk;
                let end = (start + chunk).min(wave_end);
                if start >= end {
                    continue;
                }
                handles.push(s.spawn(move || {
                    let mut out = Vec::with_capacity((end - start) * 23);
                    let mut tmp_a = [0u8; 3];
                    let mut tmp_id = [0u32; 3];
                    let mut tmp_p = [0u16; 3];
                    let mut cur_a = [0u8; 3];
                    let mut cur_id = [0u32; 3];
                    let mut cur_p = [0u16; 3];

                    for u in start..end {
                        let ku = k_ref[u] as usize;
                        let c0 = CANON_MASK_OF_K[ku];
                        let s_id = self_id_ref[u];
                        let s_p = self_p_ref[u];
                        let u3 = u * 3;

                        for b in 0..24usize {
                            if (c0 & (1u32 << b)) != 0 {
                                continue;
                            }
                            let adj_b = ctx.adj_mask[b];
                            let new_c0 = (1u32 << b) | (c0 & adj_b);
                            let mut nk = 0usize;
                            tmp_a[0] = b as u8;
                            tmp_id[0] = s_id;
                            tmp_p[0] = s_p;
                            nk += 1;

                            for i in 0..ku {
                                let a = CANON_BITS_OF_K[ku][i] as usize;
                                if (adj_b & (1u32 << a)) == 0 {
                                    continue;
                                }
                                let aid = down_id_ref[u3 + i];
                                let ap = down_p_ref[u3 + i];
                                let b_loc = ctx.wf4[ap as usize][b] as usize;
                                let step_idx = (aid as usize) * 24 + b_loc;
                                let nxt_id = prev.step_v_slot[step_idx] & STEP_V_MASK;
                                let q = prev.step_perm[step_idx];
                                let comp = ctx.wf4_mul[(q as usize) * 1152 + (ap as usize)];
                                tmp_a[nk] = a as u8;
                                tmp_id[nk] = nxt_id;
                                tmp_p[nk] = prev.min_coset(nxt_id, comp);
                                nk += 1;
                            }

                            let cid = ctx.clique_to_id[&new_c0];
                            let perms = &ctx.canon_perms_by_cid[cid];

                            let mut best_perm = 0u16;
                            let mut has_best = false;
                            let mut b_id = [u32::MAX; 3];
                            let mut b_p = [u16::MAX; 3];

                            for &g in perms {
                                let g_arr = &ctx.wf4[g as usize];
                                let g_inv = ctx.wf4_inv[g as usize] as usize;
                                for i in 0..nk {
                                    cur_a[i] = g_arr[tmp_a[i] as usize];
                                    let tid = tmp_id[i];
                                    cur_id[i] = tid;
                                    let comp = ctx.wf4_mul[(tmp_p[i] as usize) * 1152 + g_inv];
                                    cur_p[i] = prev.min_coset(tid, comp);
                                }
                                if nk == 2 && cur_a[0] > cur_a[1] {
                                    cur_a.swap(0, 1);
                                    cur_id.swap(0, 1);
                                    cur_p.swap(0, 1);
                                } else if nk == 3 {
                                    if cur_a[0] > cur_a[1] {
                                        cur_a.swap(0, 1);
                                        cur_id.swap(0, 1);
                                        cur_p.swap(0, 1);
                                    }
                                    if cur_a[1] > cur_a[2] {
                                        cur_a.swap(1, 2);
                                        cur_id.swap(1, 2);
                                        cur_p.swap(1, 2);
                                    }
                                    if cur_a[0] > cur_a[1] {
                                        cur_a.swap(0, 1);
                                        cur_id.swap(0, 1);
                                        cur_p.swap(0, 1);
                                    }
                                }
                                let mut better = !has_best;
                                if !better {
                                    for i in 0..nk {
                                        if cur_id[i] != b_id[i] {
                                            better = cur_id[i] < b_id[i];
                                            break;
                                        }
                                        if cur_p[i] != b_p[i] {
                                            better = cur_p[i] < b_p[i];
                                            break;
                                        }
                                    }
                                }
                                if better {
                                    has_best = true;
                                    best_perm = g;
                                    b_id = [0, 0, 0];
                                    b_p = [0, 0, 0];
                                    for i in 0..nk {
                                        b_id[i] = cur_id[i];
                                        b_p[i] = cur_p[i];
                                    }
                                }
                            }

                            let img_b = ctx.wf4[best_perm as usize][b];
                            let mut img_slot = 0u8;
                            for i in 0..nk {
                                if CANON_BITS_OF_K[nk][i] == img_b {
                                    img_slot = i as u8;
                                    break;
                                }
                            }
                            out.push(StepRecord {
                                u: u as u32,
                                b: b as u8,
                                nk: nk as u8,
                                id: b_id,
                                p: b_p,
                                best_perm,
                                img_slot,
                            });
                        }
                    }
                    out
                }));
            }
            handles.into_iter().map(|h| h.join().unwrap()).collect()
        });

        for batch in batches {
            for rec in batch {
                if k_arr.len() * 5 >= ht_pow * 3 {
                    ht_pow *= 2;
                    ht_mask = ht_pow - 1;
                    hash_table = vec![u32::MAX; ht_pow];
                    for existing in 0..k_arr.len() {
                        let eb = existing * 3;
                        let mut slot = (hash_state_key(
                            k_arr[existing],
                            down_id[eb],
                            down_p[eb],
                            down_id[eb + 1],
                            down_p[eb + 1],
                            down_id[eb + 2],
                            down_p[eb + 2],
                        ) as usize)
                            & ht_mask;
                        while hash_table[slot] != u32::MAX {
                            slot = (slot + 1) & ht_mask;
                        }
                        hash_table[slot] = existing as u32;
                    }
                }

                let mut slot = (hash_state_key(
                    rec.nk, rec.id[0], rec.p[0], rec.id[1], rec.p[1], rec.id[2], rec.p[2],
                ) as usize)
                    & ht_mask;
                let v: u32;
                loop {
                    let existing = hash_table[slot];
                    if existing == u32::MAX {
                        if k_arr.len() >= MAX_STATES_CAP {
                            return None;
                        }
                        let new_v = k_arr.len() as u32;
                        hash_table[slot] = new_v;
                        k_arr.push(rec.nk);
                        let p_self_id = self_id[rec.u as usize] as usize;
                        let p_self_p = self_p[rec.u as usize] as usize;
                        let b_loc_s = ctx.wf4[p_self_p][rec.b as usize] as usize;
                        let n_self_id = prev.step_v_slot[p_self_id * 24 + b_loc_s] & STEP_V_MASK;
                        let q_s = prev.step_perm[p_self_id * 24 + b_loc_s] as usize;
                        let comp1 = ctx.wf4_mul[q_s * 1152 + p_self_p] as usize;
                        let comp2 = ctx.wf4_mul
                            [comp1 * 1152 + (ctx.wf4_inv[rec.best_perm as usize] as usize)];
                        self_id.push(n_self_id);
                        self_p.push(prev.min_coset(n_self_id, comp2));
                        down_id.extend_from_slice(&rec.id);
                        down_p.extend_from_slice(&rec.p);
                        step_v_slot.extend_from_slice(&[u32::MAX; 24]);
                        if keep_for_next {
                            step_perm.extend_from_slice(&[0u16; 24]);
                        }
                        v = new_v;
                        break;
                    }
                    let e = existing as usize;
                    if k_arr[e] == rec.nk {
                        let eb = e * 3;
                        let nk = rec.nk as usize;
                        let mut eq = down_id[eb] == rec.id[0] && down_p[eb] == rec.p[0];
                        if eq && nk >= 2 {
                            eq = down_id[eb + 1] == rec.id[1] && down_p[eb + 1] == rec.p[1];
                        }
                        if eq && nk == 3 {
                            eq = down_id[eb + 2] == rec.id[2] && down_p[eb + 2] == rec.p[2];
                        }
                        if eq {
                            v = existing;
                            break;
                        }
                    }
                    slot = (slot + 1) & ht_mask;
                }
                let s_idx = (rec.u as usize) * 24 + (rec.b as usize);
                step_v_slot[s_idx] = ((rec.img_slot as u32) << STEP_SLOT_SHIFT) | v;
                if keep_for_next {
                    step_perm[s_idx] = rec.best_perm;
                }
            }
        }
        head = wave_end;
    }

    drop(hash_table);
    let n_states = k_arr.len();

    let (aut_row, min_coset_tbl) = if keep_for_next {
        let mut a_row = vec![-1i32; n_states];
        let mut nontriv: Vec<Vec<u16>> = Vec::new();
        a_row[0] = 0;
        nontriv.push((0..1152u16).collect());

        let chunk = (n_states + n_threads - 1) / n_threads;
        let k_ref = &k_arr;
        let did_ref = &down_id;
        let dp_ref = &down_p;
        let found: Vec<Vec<(usize, Vec<u16>)>> = thread::scope(|s| {
            let mut handles = Vec::new();
            for ti in 0..n_threads {
                let start = (ti * chunk).max(1);
                let end = ((ti + 1) * chunk).min(n_states);
                if start >= end {
                    continue;
                }
                handles.push(s.spawn(move || {
                    let mut loc = Vec::new();
                    for v in start..end {
                        let kv = k_ref[v] as usize;
                        let vb = v * 3;
                        let stab = &ctx.stab_canon_k[kv];
                        let mut aut = Vec::new();
                        for &g in stab {
                            let g_arr = &ctx.wf4[g as usize];
                            let g_inv = ctx.wf4_inv[g as usize] as usize;
                            let mut fixes = true;
                            for i in 0..kv {
                                let ga = g_arr[CANON_BITS_OF_K[kv][i] as usize];
                                let mut j = 99usize;
                                for t in 0..kv {
                                    if CANON_BITS_OF_K[kv][t] == ga {
                                        j = t;
                                        break;
                                    }
                                }
                                if j >= kv || did_ref[vb + i] != did_ref[vb + j] {
                                    fixes = false;
                                    break;
                                }
                                let comp = ctx.wf4_mul[(dp_ref[vb + i] as usize) * 1152 + g_inv];
                                if prev.min_coset(did_ref[vb + i], comp) != dp_ref[vb + j] {
                                    fixes = false;
                                    break;
                                }
                            }
                            if fixes {
                                aut.push(g);
                            }
                        }
                        if aut.len() > 1 {
                            loc.push((v, aut));
                        }
                    }
                    loc
                }));
            }
            handles.into_iter().map(|h| h.join().unwrap()).collect()
        });
        for part in found {
            for (v, aut) in part {
                a_row[v] = nontriv.len() as i32;
                nontriv.push(aut);
            }
        }
        let mut tbl = vec![0u16; nontriv.len() * 1152];
        for (row, aut) in nontriv.iter().enumerate() {
            let base = row * 1152;
            for p in 0..1152usize {
                let mut mn = 1152u16;
                for &h in aut {
                    let hp = ctx.wf4_mul[(h as usize) * 1152 + p];
                    if hp < mn {
                        mn = hp;
                    }
                }
                tbl[base + p] = mn;
            }
        }
        (a_row, tbl)
    } else {
        (Vec::new(), Vec::new())
    };

    Some(DepthAutomaton {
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
    })
}

fn verify_automaton_shells(aut: &DepthAutomaton, max_r: usize) -> (bool, bool) {
    let n = aut.n_states;
    let mut reg24_ok = true;
    for u in 0..n {
        let mut up = 0u8;
        let base = u * 24;
        for b in 0..24 {
            if aut.step_v_slot[base + b] != u32::MAX {
                up += 1;
            }
        }
        if up + aut.k[u] != 24 {
            reg24_ok = false;
            break;
        }
    }

    let mut cur = vec![0u64; n];
    cur[0] = 1;
    let mut nxt = vec![0u64; n];
    let mut integrality_ok = true;
    for r in 1..=max_r {
        nxt.fill(0);
        for u in 0..n {
            let nu = cur[u];
            if nu == 0 {
                continue;
            }
            let base = u * 24;
            for b in 0..24 {
                let sv = aut.step_v_slot[base + b];
                if sv != u32::MAX {
                    let v = (sv & STEP_V_MASK) as usize;
                    nxt[v] += nu;
                }
            }
        }
        let mut sum = 0u64;
        for v in 1..n {
            let kv = aut.k[v] as u64;
            if nxt[v] % kv != 0 {
                integrality_ok = false;
                break;
            }
            nxt[v] /= kv;
            sum += nxt[v];
        }
        if !integrality_ok || sum != EXPECTED_BALL_SHELLS[r] {
            integrality_ok = false;
            break;
        }
        std::mem::swap(&mut cur, &mut nxt);
    }
    (reg24_ok, integrality_ok)
}

struct FlagGraph {
    n_states: usize,
    n_flags: usize,
    a_off: Vec<u32>,
    a_packed: Vec<u32>,
    b_off: Vec<u32>,
    b_packed: Vec<u32>,
}

fn build_flag_graph(
    ctx: &Gamma24Context,
    aut: &DepthAutomaton,
    prev: Option<&DepthAutomaton>,
    n_threads: usize,
) -> FlagGraph {
    let n = aut.n_states;
    let mut flag_id = vec![u32::MAX; n * 3];
    let mut n_flags = 0u32;

    if aut.depth == 1 {
        for v in 1..4usize {
            let fid = (v - 1) as u32;
            for i in 0..v {
                flag_id[v * 3 + i] = fid;
            }
        }
        n_flags = 3;
    } else {
        let prev_aut = prev.expect("prev automaton required for depth >= 2");
        let mut slot_rep = vec![0u8; n * 3];
        let chunk = (n + n_threads - 1) / n_threads;
        thread::scope(|s| {
            let mut rest = slot_rep.as_mut_slice();
            let mut start = 0usize;
            for _ in 0..n_threads {
                if start >= n {
                    break;
                }
                let end = (start + chunk).min(n);
                let len = end - start;
                let (slice, next_rest) = rest.split_at_mut(len * 3);
                rest = next_rest;
                let st_start = start;
                s.spawn(move || {
                    for loc_i in 0..len {
                        let v = st_start + loc_i;
                        let kv = aut.k[v] as usize;
                        if kv == 0 {
                            continue;
                        }
                        if kv == 1 {
                            slice[loc_i * 3] = 0;
                            continue;
                        }
                        let mut rep = [0u8, 1, 2];
                        let vb = v * 3;
                        let stab = &ctx.stab_canon_k[kv];
                        for &g in stab {
                            if g == 0 {
                                continue;
                            }
                            let g_arr = &ctx.wf4[g as usize];
                            let g_inv = ctx.wf4_inv[g as usize] as usize;
                            let mut fixes = true;
                            let mut perm_slot = [0usize; 3];
                            for i in 0..kv {
                                let ga = g_arr[CANON_BITS_OF_K[kv][i] as usize];
                                let mut j = 99usize;
                                for t in 0..kv {
                                    if CANON_BITS_OF_K[kv][t] == ga {
                                        j = t;
                                        break;
                                    }
                                }
                                if j >= kv || aut.down_id[vb + i] != aut.down_id[vb + j] {
                                    fixes = false;
                                    break;
                                }
                                let comp =
                                    ctx.wf4_mul[(aut.down_p[vb + i] as usize) * 1152 + g_inv];
                                if prev_aut.min_coset(aut.down_id[vb + i], comp)
                                    != aut.down_p[vb + j]
                                {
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
                        slice[loc_i * 3] = rep[0];
                        slice[loc_i * 3 + 1] = rep[1];
                        slice[loc_i * 3 + 2] = rep[2];
                    }
                });
                start = end;
            }
        });

        for v in 1..n {
            let kv = aut.k[v] as usize;
            let vb = v * 3;
            if kv == 1 {
                flag_id[vb] = n_flags;
                n_flags += 1;
            } else {
                let mut map = [u32::MAX; 3];
                for i in 0..kv {
                    let r = slot_rep[vb + i] as usize;
                    if map[r] == u32::MAX {
                        map[r] = n_flags;
                        n_flags += 1;
                    }
                    flag_id[vb + i] = map[r];
                }
            }
        }
    }

    assert!((n_flags as u32) <= EDGE_ID_MASK, "Flag count exceeded 27-bit packing");

    let mut a_off = Vec::with_capacity(n + 1);
    let mut a_packed = Vec::with_capacity(n * 22);
    let mut b_off = Vec::with_capacity(n + 1);
    let mut b_packed = Vec::with_capacity(n * 2);

    let mut up_buf: [u32; 24] = [0; 24];
    for u in 0..n {
        a_off.push(a_packed.len() as u32);
        let mut up_len = 0usize;
        let base = u * 24;
        for b in 0..24 {
            let sv = aut.step_v_slot[base + b];
            if sv == u32::MAX {
                continue;
            }
            let v = (sv & STEP_V_MASK) as usize;
            let slot = (sv >> STEP_SLOT_SHIFT) as usize;
            let fid = flag_id[v * 3 + slot];
            up_buf[up_len] = fid;
            up_len += 1;
        }
        up_buf[..up_len].sort_unstable();
        let mut idx = 0usize;
        while idx < up_len {
            let fid = up_buf[idx];
            let mut cnt = 1u32;
            while idx + (cnt as usize) < up_len && up_buf[idx + (cnt as usize)] == fid {
                cnt += 1;
            }
            a_packed.push((cnt << EDGE_MULT_SHIFT) | fid);
            idx += cnt as usize;
        }

        b_off.push(b_packed.len() as u32);
        let ku = aut.k[u] as usize;
        if ku > 0 {
            let ub = u * 3;
            let mut dn = [flag_id[ub], flag_id[ub + 1], flag_id[ub + 2]];
            dn[..ku].sort_unstable();
            let mut di = 0usize;
            while di < ku {
                let fid = dn[di];
                let mut cnt = 1u32;
                while di + (cnt as usize) < ku && dn[di + (cnt as usize)] == fid {
                    cnt += 1;
                }
                b_packed.push((cnt << EDGE_MULT_SHIFT) | fid);
                di += cnt as usize;
            }
        }
    }
    a_off.push(a_packed.len() as u32);
    b_off.push(b_packed.len() as u32);

    FlagGraph {
        n_states: n,
        n_flags: n_flags as usize,
        a_off,
        a_packed,
        b_off,
        b_packed,
    }
}

struct PerronSolution {
    upper: f64,
    dual: f64,
    w: Vec<f64>,
    b: Vec<f64>,
    best_f: Vec<f64>,
    iters: usize,
}

/// Exact overflow-safe Collatz-Wielandt / Nagnibeda-Schur rational certificate at quantization q_cert.
/// Uses fast u128/U256 arithmetic with automatic BigUint fallback if any intermediate exceeds u128.
fn certify_flag_weights_exact(
    fg: &FlagGraph,
    best_f: &[f64],
    q_cert: u64,
    n_threads: usize,
) -> (BigUint, BigUint) {
    let n_c = fg.n_states;
    let p_ints: Vec<u64> = best_f
        .iter()
        .map(|&fe| ((fe * (q_cert as f64)).round() as i64).max(1) as u64)
        .collect();
    let q128 = q_cert as u128;
    let q2 = q128 * q128;
    let q_big = BigUint::from_u64(q_cert);
    let q2_big = q_big.mul(&q_big);

    let eval_range = |start: usize, end: usize| -> (BigUint, BigUint) {
        let mut loc_n_u128 = 0u128;
        let mut loc_d_u128 = 1u128;
        let mut loc_n_big = BigUint::zero();
        let mut loc_d_big = BigUint::from_u64(1);
        let mut use_big = false;

        for u in start..end {
            let mut prod_b_opt: Option<u128> = Some(1u128);
            for idx in fg.b_off[u] as usize..fg.b_off[u + 1] as usize {
                let e = (fg.b_packed[idx] & EDGE_ID_MASK) as usize;
                prod_b_opt = prod_b_opt.and_then(|pb| pb.checked_mul(p_ints[e] as u128));
            }
            let mut sum_a = 0u128;
            for idx in fg.a_off[u] as usize..fg.a_off[u + 1] as usize {
                let p = fg.a_packed[idx];
                let e = (p & EDGE_ID_MASK) as usize;
                let m = (p >> EDGE_MULT_SHIFT) as u128;
                sum_a += m * (p_ints[e] as u128);
            }

            let fast_ok = if let Some(prod_b) = prod_b_opt {
                let mut sum_b = 0u128;
                for idx in fg.b_off[u] as usize..fg.b_off[u + 1] as usize {
                    let p = fg.b_packed[idx];
                    let e = (p & EDGE_ID_MASK) as usize;
                    let m = (p >> EDGE_MULT_SHIFT) as u128;
                    sum_b += m * (prod_b / (p_ints[e] as u128));
                }
                let num_opt = sum_a
                    .checked_mul(prod_b)
                    .and_then(|x| q2.checked_mul(sum_b).and_then(|y| x.checked_add(y)));
                let den_opt = q128.checked_mul(prod_b);
                if let (Some(num), Some(den)) = (num_opt, den_opt) {
                    if !use_big {
                        if rat_u128_gt(num, den, loc_n_u128, loc_d_u128) {
                            let g = gcd_u128(num, den);
                            loc_n_u128 = num / g;
                            loc_d_u128 = den / g;
                        }
                    } else {
                        let nb = BigUint::from_u128(num);
                        let db = BigUint::from_u128(den);
                        if rat_big_gt(&nb, &db, &loc_n_big, &loc_d_big) {
                            loc_n_big = nb;
                            loc_d_big = db;
                        }
                    }
                    true
                } else {
                    false
                }
            } else {
                false
            };

            if !fast_ok {
                if !use_big {
                    use_big = true;
                    loc_n_big = BigUint::from_u128(loc_n_u128);
                    loc_d_big = BigUint::from_u128(loc_d_u128);
                }
                let b_st = fg.b_off[u] as usize;
                let b_en = fg.b_off[u + 1] as usize;
                let mut prod_b = BigUint::from_u64(1);
                for idx in b_st..b_en {
                    let e = (fg.b_packed[idx] & EDGE_ID_MASK) as usize;
                    prod_b = prod_b.mul_u64(p_ints[e]);
                }
                let mut sum_b = BigUint::zero();
                for idx in b_st..b_en {
                    let p = fg.b_packed[idx];
                    let m = (p >> EDGE_MULT_SHIFT) as u64;
                    let mut prod_other = BigUint::from_u64(1);
                    for j in b_st..b_en {
                        if j != idx {
                            let ej = (fg.b_packed[j] & EDGE_ID_MASK) as usize;
                            prod_other = prod_other.mul_u64(p_ints[ej]);
                        }
                    }
                    sum_b.add_scaled_u64(&prod_other, m);
                }
                let mut num = BigUint::from_u128(sum_a).mul(&prod_b);
                num.add_assign(&q2_big.mul(&sum_b));
                let den = q_big.mul(&prod_b);
                if rat_big_gt(&num, &den, &loc_n_big, &loc_d_big) {
                    loc_n_big = num;
                    loc_d_big = den;
                }
            }
        }
        if use_big {
            (loc_n_big, loc_d_big)
        } else {
            (BigUint::from_u128(loc_n_u128), BigUint::from_u128(loc_d_u128))
        }
    };

    if n_c >= 1000 && n_threads > 1 {
        let chunk = (n_c + n_threads - 1) / n_threads;
        thread::scope(|s| {
            let mut handles = Vec::new();
            for ti in 0..n_threads {
                let start = ti * chunk;
                let end = (start + chunk).min(n_c);
                if start >= end {
                    continue;
                }
                handles.push(s.spawn(move || eval_range(start, end)));
            }
            let mut gn = BigUint::zero();
            let mut gd = BigUint::from_u64(1);
            for h in handles {
                let (ln, ld) = h.join().unwrap();
                if rat_big_gt(&ln, &ld, &gn, &gd) {
                    gn = ln;
                    gd = ld;
                }
            }
            (gn, gd)
        })
    } else {
        eval_range(0, n_c)
    }
}

fn solve_perron_and_cert(
    fg: &FlagGraph,
    n_iters: usize,
    gap_tol: f64,
    q_cert: u64,
    n_threads: usize,
    warm: Option<(&[f64], &[f64], &[u32])>,
) -> (PerronSolution, BigUint, BigUint) {
    let n_c = fg.n_states;
    let n_v = fg.n_flags;

    let mut owner = vec![u32::MAX; n_v];
    let mut d_mult = vec![0u8; n_v];
    for v in 0..n_c {
        for idx in fg.b_off[v] as usize..fg.b_off[v + 1] as usize {
            let p = fg.b_packed[idx];
            let e = (p & EDGE_ID_MASK) as usize;
            let m = (p >> EDGE_MULT_SHIFT) as u8;
            assert_eq!(owner[e], u32::MAX, "unique-owner violated for flag {}", e);
            owner[e] = v as u32;
            d_mult[e] = m;
        }
    }

    let mut c_counts = vec![0u32; n_v];
    for v in 1..n_c {
        for idx in fg.a_off[v] as usize..fg.a_off[v + 1] as usize {
            let e = (fg.a_packed[idx] & EDGE_ID_MASK) as usize;
            c_counts[e] += 1;
        }
    }
    let mut c_off = vec![0u32; n_v + 1];
    for e in 0..n_v {
        c_off[e + 1] = c_off[e] + c_counts[e];
    }
    let mut c_packed = vec![0u32; c_off[n_v] as usize];
    let mut c_cursor = c_off[..n_v].to_vec();
    for v in 1..n_c {
        let v32 = v as u32;
        for idx in fg.a_off[v] as usize..fg.a_off[v + 1] as usize {
            let p = fg.a_packed[idx];
            let e = (p & EDGE_ID_MASK) as usize;
            let m = p >> EDGE_MULT_SHIFT;
            let pos = c_cursor[e] as usize;
            c_packed[pos] = (m << EDGE_MULT_SHIFT) | v32;
            c_cursor[e] += 1;
        }
    }
    drop(c_counts);
    drop(c_cursor);

    let mut theta = vec![0.0f64; n_v];
    for v in 1..n_c {
        let mut sum_d = 0.0f64;
        for idx in fg.b_off[v] as usize..fg.b_off[v + 1] as usize {
            sum_d += (fg.b_packed[idx] >> EDGE_MULT_SHIFT) as f64;
        }
        for idx in fg.b_off[v] as usize..fg.b_off[v + 1] as usize {
            let p = fg.b_packed[idx];
            let e = (p & EDGE_ID_MASK) as usize;
            let m = (p >> EDGE_MULT_SHIFT) as f64;
            theta[e] = m / sum_d;
        }
    }

    let mut b = vec![6.0f64; n_c];
    let mut w = vec![1.0f64 / ((n_c - 1) as f64); n_c];
    if let Some((prev_b, prev_w, self_id)) = warm {
        let mut sc = vec![0u32; prev_b.len()];
        for v in 1..n_c {
            sc[self_id[v] as usize] += 1;
        }
        for v in 1..n_c {
            let s = self_id[v] as usize;
            b[v] = prev_b[s];
            w[v] = prev_w[s] / (sc[s].max(1) as f64);
        }
    }
    w[0] = 0.0;

    let mut f = vec![0.0f64; n_v];
    let mut a_sum = vec![0.0f64; n_c];
    let mut w_next = vec![0.0f64; n_c];
    let mut den_d = vec![0.0f64; n_v];

    let mut best_upper = 24.0f64;
    let mut best_dual = 0.0f64;
    let mut best_f = vec![0.0f64; n_v];
    let mut best_b = b.clone();
    let mut best_w = w.clone();

    let use_par = n_c >= 1000 && n_threads > 1;
    let mut it_done = 0usize;

    for it in 0..n_iters {
        it_done = it + 1;

        if use_par {
            let chunk = (n_v + n_threads - 1) / n_threads;
            let b_ref = &b;
            let owner_ref = &owner;
            let dm_ref = &d_mult;
            let th_ref = &theta;
            thread::scope(|s| {
                for (ti, f_chunk) in f.chunks_mut(chunk).enumerate() {
                    let start = ti * chunk;
                    s.spawn(move || {
                        for (loc, fe) in f_chunk.iter_mut().enumerate() {
                            let e = start + loc;
                            *fe = (dm_ref[e] as f64 / th_ref[e]) / b_ref[owner_ref[e] as usize];
                        }
                    });
                }
            });
        } else {
            for e in 0..n_v {
                f[e] = (d_mult[e] as f64 / theta[e]) / b[owner[e] as usize];
            }
        }

        let max_s = if use_par {
            let chunk = (n_c + n_threads - 1) / n_threads;
            let f_ref = &f;
            let b_ref = &b;
            let a_off_ref = &fg.a_off;
            let a_pk_ref = &fg.a_packed;
            thread::scope(|s| {
                let mut handles = Vec::new();
                for (ti, as_chunk) in a_sum.chunks_mut(chunk).enumerate() {
                    let start = ti * chunk;
                    handles.push(s.spawn(move || {
                        let mut loc_max = 0.0f64;
                        for (loc, asv) in as_chunk.iter_mut().enumerate() {
                            let v = start + loc;
                            let mut a = 0.0f64;
                            for idx in a_off_ref[v] as usize..a_off_ref[v + 1] as usize {
                                let p = a_pk_ref[idx];
                                a += (p >> EDGE_MULT_SHIFT) as f64
                                    * f_ref[(p & EDGE_ID_MASK) as usize];
                            }
                            *asv = a;
                            let sv = if v == 0 { a } else { a + b_ref[v] };
                            if sv > loc_max {
                                loc_max = sv;
                            }
                        }
                        loc_max
                    }));
                }
                handles
                    .into_iter()
                    .map(|h| h.join().unwrap())
                    .fold(0.0f64, f64::max)
            })
        } else {
            let mut ms = 0.0f64;
            for v in 0..n_c {
                let mut a = 0.0f64;
                for idx in fg.a_off[v] as usize..fg.a_off[v + 1] as usize {
                    let p = fg.a_packed[idx];
                    a += (p >> EDGE_MULT_SHIFT) as f64 * f[(p & EDGE_ID_MASK) as usize];
                }
                a_sum[v] = a;
                let sv = if v == 0 { a } else { a + b[v] };
                if sv > ms {
                    ms = sv;
                }
            }
            ms
        };

        if max_s < best_upper {
            best_upper = max_s;
            best_f.copy_from_slice(&f);
            best_b.copy_from_slice(&b);
        }

        let check_dual = it % 20 == 0 || it == n_iters - 1;
        let dual_val = if use_par {
            let chunk = (n_v + n_threads - 1) / n_threads;
            let w_ref = &w;
            let c_off_ref = &c_off;
            let c_pk_ref = &c_packed;
            let owner_ref = &owner;
            let dm_ref = &d_mult;
            thread::scope(|s| {
                let mut handles = Vec::new();
                for (ti, dd_chunk) in den_d.chunks_mut(chunk).enumerate() {
                    let start = ti * chunk;
                    handles.push(s.spawn(move || {
                        let mut loc_dual = 0.0f64;
                        for (loc, de) in dd_chunk.iter_mut().enumerate() {
                            let e = start + loc;
                            let mut acc = 0.0f64;
                            for idx in c_off_ref[e] as usize..c_off_ref[e + 1] as usize {
                                let p = c_pk_ref[idx];
                                acc += (p >> EDGE_MULT_SHIFT) as f64
                                    * w_ref[(p & EDGE_ID_MASK) as usize];
                            }
                            *de = acc;
                            if check_dual && acc > 0.0 {
                                let nu = w_ref[owner_ref[e] as usize] * (dm_ref[e] as f64);
                                if nu > 0.0 {
                                    loc_dual += 2.0 * (nu * acc).sqrt();
                                }
                            }
                        }
                        loc_dual
                    }));
                }
                handles.into_iter().map(|h| h.join().unwrap()).sum::<f64>()
            })
        } else {
            let mut dval = 0.0f64;
            for e in 0..n_v {
                let mut acc = 0.0f64;
                for idx in c_off[e] as usize..c_off[e + 1] as usize {
                    let p = c_packed[idx];
                    acc += (p >> EDGE_MULT_SHIFT) as f64 * w[(p & EDGE_ID_MASK) as usize];
                }
                den_d[e] = acc;
                if check_dual && acc > 0.0 {
                    let nu = w[owner[e] as usize] * (d_mult[e] as f64);
                    if nu > 0.0 {
                        dval += 2.0 * (nu * acc).sqrt();
                    }
                }
            }
            dval
        };

        if check_dual {
            if dual_val > best_dual {
                best_dual = dual_val;
                best_w.copy_from_slice(&w);
            }
            if best_upper - best_dual < gap_tol {
                break;
            }
        }

        let (w_a, w_b) = if use_par {
            let chunk = (n_c + n_threads - 1) / n_threads;
            let b_off_ref = &fg.b_off;
            let b_pk_ref = &fg.b_packed;
            let dd_ref = &den_d;
            let f_ref = &f;
            let b_ref = &b;
            let sum_w: f64 = thread::scope(|s| {
                let mut handles = Vec::new();
                for (ti, wn_chunk) in w_next.chunks_mut(chunk).enumerate() {
                    let start = ti * chunk;
                    handles.push(s.spawn(move || {
                        let mut loc_s = 0.0f64;
                        for (loc, wn) in wn_chunk.iter_mut().enumerate() {
                            let u = start + loc;
                            if u == 0 {
                                *wn = 0.0;
                                continue;
                            }
                            let mut acc = 0.0f64;
                            for idx in b_off_ref[u] as usize..b_off_ref[u + 1] as usize {
                                let e = (b_pk_ref[idx] & EDGE_ID_MASK) as usize;
                                acc += dd_ref[e] * f_ref[e];
                            }
                            let nw = acc / b_ref[u];
                            *wn = nw;
                            loc_s += nw;
                        }
                        loc_s
                    }));
                }
                handles.into_iter().map(|h| h.join().unwrap()).sum()
            });
            let inv_w = if sum_w > 0.0 { 1.0 / sum_w } else { 0.0 };
            let as_ref = &a_sum;
            let wn_ref = &w_next;
            thread::scope(|s| {
                let mut handles = Vec::new();
                let mut w_rest = w.as_mut_slice();
                let mut b_rest = b.as_mut_slice();
                let mut start = 0usize;
                for _ in 0..n_threads {
                    if start >= n_c {
                        break;
                    }
                    let end = (start + chunk).min(n_c);
                    let len = end - start;
                    let (w_sl, wn_r) = w_rest.split_at_mut(len);
                    let (b_sl, bn_r) = b_rest.split_at_mut(len);
                    w_rest = wn_r;
                    b_rest = bn_r;
                    let st_s = start;
                    handles.push(s.spawn(move || {
                        let mut la = 0.0f64;
                        let mut lb = 0.0f64;
                        for loc in 0..len {
                            let u = st_s + loc;
                            if u == 0 {
                                continue;
                            }
                            if inv_w > 0.0 {
                                w_sl[loc] = 0.5 * w_sl[loc] + 0.5 * (wn_ref[u] * inv_w);
                            }
                            b_sl[loc] = 0.5 * b_sl[loc] + 0.5 * (max_s - as_ref[u]);
                            la += w_sl[loc] * as_ref[u];
                            lb += w_sl[loc] * b_sl[loc];
                        }
                        (la, lb)
                    }));
                    start = end;
                }
                handles
                    .into_iter()
                    .map(|h| h.join().unwrap())
                    .fold((0.0f64, 0.0f64), |acc, x| (acc.0 + x.0, acc.1 + x.1))
            })
        } else {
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
            (wa, wb)
        };

        if w_a > 0.0 && w_b > 0.0 {
            let sb = (w_a / w_b).sqrt();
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

    let (cert_num, cert_den) = certify_flag_weights_exact(fg, &best_f, q_cert, n_threads);
    (
        PerronSolution {
            upper: best_upper,
            dual: best_dual,
            w: best_w,
            b: best_b,
            best_f,
            iters: it_done,
        },
        cert_num,
        cert_den,
    )
}

struct UpperDepthRow {
    depth: usize,
    n_states: usize,
    n_flags: usize,
    shell_integrality_ok: bool,
    regularity_24_ok: bool,
    perron_upper: f64,
    perron_dual: f64,
    primal_dual_gap: f64,
    perron_iters: usize,
    cert_q: u64,
    cert_num: BigUint,
    cert_den: BigUint,
    cert_ceil_6: String,
    cert_ceil_8: String,
    cert_upper_f64: f64,
    elapsed_ms: f64,
}
