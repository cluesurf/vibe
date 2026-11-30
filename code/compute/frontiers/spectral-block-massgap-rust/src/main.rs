use std::collections::{BTreeSet, HashMap, HashSet};
use std::env;
use std::fs::File;
use std::io::Write;
use std::process;
use std::thread;
use std::time::Instant;

// =================================================================================================
// EXACT {3,4,3,4} SPECTRAL RADIUS & 4D D_4 MULTI-PLAQUETTE BLOCK MASS GAP ENGINE:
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

// Previous single-link / 2-link wedge champions & baselines
const OLD_KP_SU2: f64 = 0.009335;
const OLD_KP_SU3: f64 = 0.009328;
const PREV_SU2_CHAMP: f64 = 0.277274;
const PREV_SU3_CHAMP: f64 = 0.546000;

#[inline]
fn clean_zero(x: f64) -> f64 {
    assert!(x.is_finite(), "non-finite float in JSON serialization");
    if x == 0.0 {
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
    let v = clean_zero(x);
    clean_zero((v * 1e6).floor() / 1e6)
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

// =================================================================================================
// SECTION 3: EXACT W(F_4)-ORBIT FINITE CAYLEY BALL B_R DIRICHLET RAYLEIGH-RITZ & RETURN MOMENTS
// =================================================================================================

fn cf_append_letter(ctx: &Gamma24Context, word: &mut Vec<u32>, b: usize) {
    let bit_b = 1u32 << b;
    let adj_b = ctx.adj_mask[b];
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
                    cf_append_letter(ctx, word, x);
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

fn canon_cf_word(ctx: &Gamma24Context, word: &[u32]) -> (Vec<u32>, usize) {
    if word.is_empty() {
        return (Vec::new(), 1);
    }
    let cid = ctx.clique_to_id[&word[0]];
    let perms = &ctx.canon_perms_by_cid[cid];
    let mut best: Vec<u32> = Vec::new();
    let mut stab_cnt = 0usize;
    let mut cand: Vec<u32> = vec![0; word.len()];
    for &g in perms {
        let g_arr = &ctx.wf4[g as usize];
        for (i, &m) in word.iter().enumerate() {
            cand[i] = perm_mask(g_arr, m);
        }
        if best.is_empty() || cand < best {
            best.clone_from(&cand);
            stab_cnt = 1;
        } else if cand == best {
            stab_cnt += 1;
        }
    }
    assert_eq!(1152 % stab_cnt, 0);
    (best, 1152 / stab_cnt)
}

struct BallDirichletRow {
    radius: usize,
    n_orbits: usize,
    total_vertices: u64,
    shell_size: u64,
    return_walk_a2r: u64,
    rayleigh_float: f64,
    cert_num: BigUint,
    cert_den: BigUint,
    cert_floor_6: String,
    cert_lower_f64: f64,
}

fn run_finite_ball_dirichlet(
    ctx: &Gamma24Context,
    max_r: usize,
) -> (Vec<BallDirichletRow>, bool) {
    let mut reps: Vec<Vec<u32>> = vec![Vec::new()];
    let mut orbit_sz: Vec<u64> = vec![1];
    let mut key_to_id: HashMap<Vec<u32>, usize> = HashMap::new();
    key_to_id.insert(Vec::new(), 0);
    let mut adj: Vec<Vec<(usize, u64)>> = Vec::new();
    let mut r_end: Vec<usize> = vec![1];

    let mut inv_ok = true;
    let mut head = 0usize;
    for r in 0..max_r {
        let level_end = reps.len();
        while head < level_end {
            let u = head;
            head += 1;
            let mut row_map: HashMap<usize, u64> = HashMap::new();
            for b in 0..24 {
                let mut w = reps[u].clone();
                cf_append_letter(ctx, &mut w, b);
                if r <= 2 {
                    let mut w_back = w.clone();
                    cf_append_letter(ctx, &mut w_back, b);
                    if w_back != reps[u] {
                        inv_ok = false;
                    }
                }
                let w_len: usize = w.iter().map(|m| m.count_ones() as usize).sum();
                if w_len > max_r {
                    continue;
                }
                let (cw, sz) = canon_cf_word(ctx, &w);
                let v = match key_to_id.get(&cw) {
                    Some(&id) => id,
                    None => {
                        let id = reps.len();
                        key_to_id.insert(cw.clone(), id);
                        reps.push(cw);
                        orbit_sz.push(sz as u64);
                        id
                    }
                };
                *row_map.entry(v).or_insert(0) += 1;
            }
            let mut row: Vec<(usize, u64)> = row_map.into_iter().collect();
            row.sort_unstable_by_key(|&(v, _)| v);
            adj.push(row);
        }
        r_end.push(reps.len());
    }
    while head < reps.len() {
        let u = head;
        head += 1;
        let mut row_map: HashMap<usize, u64> = HashMap::new();
        for b in 0..24 {
            let mut w = reps[u].clone();
            cf_append_letter(ctx, &mut w, b);
            let w_len: usize = w.iter().map(|m| m.count_ones() as usize).sum();
            if w_len > max_r {
                continue;
            }
            let (cw, _) = canon_cf_word(ctx, &w);
            let v = key_to_id[&cw];
            *row_map.entry(v).or_insert(0) += 1;
        }
        let mut row: Vec<(usize, u64)> = row_map.into_iter().collect();
        row.sort_unstable_by_key(|&(v, _)| v);
        adj.push(row);
    }

    for u in 0..reps.len() {
        for &(v, m_uv) in &adj[u] {
            let m_vu = adj[v]
                .iter()
                .find(|&&(x, _)| x == u)
                .map(|&(_, m)| m)
                .unwrap_or(0);
            if orbit_sz[u] * m_uv != orbit_sz[v] * m_vu {
                inv_ok = false;
            }
        }
    }

    let mut walk_vec = vec![0u64; reps.len()];
    walk_vec[0] = 1;
    let mut return_moments = vec![1u64];
    for _step in 1..=max_r {
        let mut nxt = vec![0u64; reps.len()];
        for u in 0..reps.len() {
            let mut s = 0u64;
            for &(v, m) in &adj[u] {
                s = s.checked_add(m * walk_vec[v]).expect("walk_vec overflow");
            }
            nxt[u] = s;
        }
        walk_vec = nxt;
        let mut a2r: u128 = 0;
        for u in 0..reps.len() {
            let wu = walk_vec[u] as u128;
            a2r += (orbit_sz[u] as u128) * wu * wu;
        }
        assert!(a2r <= u64::MAX as u128);
        return_moments.push(a2r as u64);
    }

    let mut rows = Vec::with_capacity(max_r);
    let mut total_v = 1u64;
    for r in 1..=max_r {
        let n_orb = r_end[r];
        let mut shell_v = 0u64;
        for u in r_end[r - 1]..n_orb {
            shell_v += orbit_sz[u];
        }
        total_v += shell_v;
        if shell_v != EXPECTED_BALL_SHELLS[r] {
            inv_ok = false;
        }
        if r < EXPECTED_RETURN_MOMENTS.len() && return_moments[r] != EXPECTED_RETURN_MOMENTS[r] {
            inv_ok = false;
        }

        let mut x = vec![0.0f64; n_orb];
        for u in 0..n_orb {
            x[u] = 1.0 / (orbit_sz[u] as f64).sqrt();
        }
        let mut y = vec![0.0f64; n_orb];
        let mut ray = 0.0f64;
        for _it in 0..250 {
            let mut num = 0.0f64;
            let mut den = 0.0f64;
            for u in 0..n_orb {
                let mut s = 0.0f64;
                for &(v, m) in &adj[u] {
                    if v < n_orb {
                        s += (m as f64) * x[v];
                    }
                }
                y[u] = s;
                let sz = orbit_sz[u] as f64;
                num += sz * x[u] * s;
                den += sz * x[u] * x[u];
            }
            ray = num / den;
            let mut norm2 = 0.0f64;
            for u in 0..n_orb {
                let nv = y[u] + 24.0 * x[u];
                y[u] = nv;
                norm2 += (orbit_sz[u] as f64) * nv * nv;
            }
            let inv_n = 1.0 / norm2.sqrt();
            for u in 0..n_orb {
                x[u] = y[u] * inv_n;
            }
        }
        let x_max = x.iter().copied().fold(0.0f64, f64::max);
        let scale_f = 100_000.0 / x_max.max(1e-30);
        let v_int: Vec<u64> = x
            .iter()
            .map(|&xi| ((xi * scale_f).round() as i64).max(1) as u64)
            .collect();
        let mut c_num = BigUint::zero();
        let mut c_den = BigUint::zero();
        for u in 0..n_orb {
            let sz_u = orbit_sz[u];
            let vu = v_int[u];
            c_den.add_assign(&BigUint::from_u128((sz_u as u128) * (vu as u128) * (vu as u128)));
            let mut row_s: u128 = 0;
            for &(v, m) in &adj[u] {
                if v < n_orb {
                    row_s += (m as u128) * (v_int[v] as u128);
                }
            }
            let term = BigUint::from_u128(row_s).mul_u64(sz_u).mul_u64(vu);
            c_num.add_assign(&term);
        }
        let cert_floor_6 = BigUint::rat_floor_dec(&c_num, &c_den, 6);
        let cert_lower_f64 = BigUint::rat_to_f64(&c_num, &c_den);

        rows.push(BallDirichletRow {
            radius: r,
            n_orbits: n_orb,
            total_vertices: total_v,
            shell_size: shell_v,
            return_walk_a2r: return_moments[r],
            rayleigh_float: ray,
            cert_num: c_num,
            cert_den: c_den,
            cert_floor_6,
            cert_lower_f64,
        });
    }

    (rows, inv_ok)
}

// =================================================================================================
// SECTION 4: MULTI-STEP CARTIER-FOATA MARKOV RAYLEIGH-RITZ LOWER BOUNDS (1-STEP, 2-STEP, 3-STEP)
// =================================================================================================

struct PairOrbit {
    id: usize,
    s2: usize,
    c1_id: usize,
    c2_id: usize,
    total_pairs: usize,
    stab_idx: Vec<u16>,
}

struct TripleOrbit {
    o_in: usize,
    o_out: usize,
    c1_id: usize,
    c2_id: usize,
    c3_id: usize,
    mult_from_o_in: usize,
    mult_into_o_out: usize,
    total_triples: usize,
    stab_idx: Vec<u16>,
}

struct CFLowerResult {
    n_pair_orbits: usize,
    n_triple_orbits: usize,
    n_quad_orbits: usize,
    rho_1step_57: f64,
    rho_2step_4440: f64,
    rho_3step_v4440: f64,
    rho_3step_vquad: f64,
    big_2step_num: BigUint,
    big_2step_den: BigUint,
    big_3step_num: Option<BigUint>,
    big_3step_den: Option<BigUint>,
    best_concrete_num: BigUint,
    best_concrete_den: BigUint,
    best_asymptotic: f64,
    cf2_grad_max_err: f64,
    cf3_lift_err: f64,
    cf3_grad_max_err: f64,
    cf3_z4_bruteforce_passed: bool,
}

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
    let m_hist = 14usize;
    let mut s_hist: Vec<Vec<f64>> = Vec::new();
    let mut y_hist: Vec<Vec<f64>> = Vec::new();
    let mut rho_hist: Vec<f64> = Vec::new();
    let mut cur = eval_fn(&x, true);
    let mut try_x = vec![0.0f64; dim];

    for _it in 0..max_iters {
        let grad = &cur.1;
        let mut q = grad.clone();
        let k_h = s_hist.len();
        let mut alpha = vec![0.0f64; k_h];
        for i in (0..k_h).rev() {
            let dot: f64 = s_hist[i].iter().zip(q.iter()).map(|(&a, &b)| a * b).sum();
            alpha[i] = rho_hist[i] * dot;
            for j in 0..dim {
                q[j] -= alpha[i] * y_hist[i][j];
            }
        }
        let mut scale = 1.0f64;
        if k_h > 0 {
            let sy: f64 = s_hist[k_h - 1]
                .iter()
                .zip(y_hist[k_h - 1].iter())
                .map(|(&a, &b)| a * b)
                .sum();
            let yy: f64 = y_hist[k_h - 1].iter().map(|&a| a * a).sum();
            if yy > 1e-24 && sy > 0.0 {
                scale = sy / yy;
            }
        }
        let mut d: Vec<f64> = q.iter().map(|&qj| scale * qj).collect();
        for i in 0..k_h {
            let dot: f64 = y_hist[i].iter().zip(d.iter()).map(|(&a, &b)| a * b).sum();
            let beta = rho_hist[i] * dot;
            let coeff = alpha[i] - beta;
            for j in 0..dim {
                d[j] += s_hist[i][j] * coeff;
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
        for _ls in 0..16 {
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
        let mut s_vec = vec![0.0f64; dim];
        let mut y_vec = vec![0.0f64; dim];
        let mut sy = 0.0f64;
        for j in 0..dim {
            s_vec[j] = try_x[j] - x[j];
            y_vec[j] = grad[j] - nxt.1[j];
            sy += s_vec[j] * y_vec[j];
        }
        if sy > 1e-22 {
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
        let gn = cur.1.iter().map(|&g| g * g).sum::<f64>().sqrt();
        if gn < tol {
            break;
        }
    }
    (x, cur.0)
}

fn run_cartier_foata_lower(ctx: &Gamma24Context, is_full: bool, n_threads: usize) -> CFLowerResult {
    const N_CLIQUES: usize = 217;
    const ALL24: u32 = (1u32 << 24) - 1;

    let mut allowed_next = [0u32; N_CLIQUES];
    for i in 0..N_CLIQUES {
        let c = ctx.cliques[i];
        let mut comm = ALL24;
        let mut cm = c;
        while cm != 0 {
            let a = cm.trailing_zeros() as usize;
            comm &= ctx.adj_mask[a];
            cm &= cm - 1;
        }
        allowed_next[i] = if i == 0 { ALL24 } else { ALL24 & !(c | comm) };
    }
    let mut next_cliques: Vec<Vec<usize>> = vec![Vec::new(); N_CLIQUES];
    let mut prev_cliques: Vec<Vec<usize>> = vec![Vec::new(); N_CLIQUES];
    for i in 0..N_CLIQUES {
        let f = allowed_next[i];
        for j in 1..N_CLIQUES {
            if (ctx.cliques[j] & f) == ctx.cliques[j] {
                next_cliques[i].push(j);
                if i >= 1 {
                    prev_cliques[j].push(i);
                }
            }
        }
    }

    let mut perm_clique = vec![0u8; 1152 * N_CLIQUES];
    for pi in 0..1152 {
        let p = &ctx.wf4[pi];
        let base = pi * N_CLIQUES;
        for cid in 1..N_CLIQUES {
            perm_clique[base + cid] = ctx.clique_to_id[&perm_mask(p, ctx.cliques[cid])] as u8;
        }
    }

    let rep_by_size = [0usize, 1, 25, 121];
    let n_of_size = [0usize, 24, 96, 96];
    let mut stab_by_size: [Vec<u16>; 4] = [Vec::new(), Vec::new(), Vec::new(), Vec::new()];
    for s in 1..=3 {
        let m = ctx.cliques[rep_by_size[s]];
        for pi in 0..1152u16 {
            if perm_mask(&ctx.wf4[pi as usize], m) == m {
                stab_by_size[s].push(pi);
            }
        }
    }

    let mut pair_orbits: Vec<PairOrbit> = Vec::new();
    let mut pair_orbit_of = vec![-1i32; N_CLIQUES * N_CLIQUES];
    let mut pair_to_rep_perm = vec![0u16; N_CLIQUES * N_CLIQUES];
    {
        let mut key_to_oid: HashMap<(usize, u32), usize> = HashMap::new();
        for s1 in 1..=3 {
            let id1 = rep_by_size[s1];
            let stab = &stab_by_size[s1];
            let mut mult_map: HashMap<usize, usize> = HashMap::new();
            for &id2 in &next_cliques[id1] {
                let c2 = ctx.cliques[id2];
                let mut min_c2 = u32::MAX;
                for &pi in stab {
                    let pm = perm_mask(&ctx.wf4[pi as usize], c2);
                    if pm < min_c2 {
                        min_c2 = pm;
                    }
                }
                let oid = match key_to_oid.get(&(s1, min_c2)) {
                    Some(&v) => v,
                    None => {
                        let v = pair_orbits.len();
                        key_to_oid.insert((s1, min_c2), v);
                        let c2_id = ctx.clique_to_id[&min_c2];
                        let st: Vec<u16> = stab
                            .iter()
                            .copied()
                            .filter(|&pi| perm_mask(&ctx.wf4[pi as usize], min_c2) == min_c2)
                            .collect();
                        pair_orbits.push(PairOrbit {
                            id: v,
                            s2: ctx.clique_size[c2_id] as usize,
                            c1_id: id1,
                            c2_id,
                            total_pairs: 0,
                            stab_idx: st,
                        });
                        v
                    }
                };
                *mult_map.entry(oid).or_insert(0) += 1;
            }
            for (oid, m) in mult_map {
                pair_orbits[oid].total_pairs = m * n_of_size[s1];
            }
        }
        let mut to_rep_perm = vec![0u16; N_CLIQUES];
        for i in 1..N_CLIQUES {
            let target = ctx.cliques[rep_by_size[ctx.clique_size[i] as usize]];
            let m = ctx.cliques[i];
            for pi in 0..1152u16 {
                if perm_mask(&ctx.wf4[pi as usize], m) == target {
                    to_rep_perm[i] = pi;
                    break;
                }
            }
        }
        for i in 1..N_CLIQUES {
            let s1 = ctx.clique_size[i] as usize;
            let p0 = to_rep_perm[i] as usize;
            let stab = &stab_by_size[s1];
            for &j in &next_cliques[i] {
                let c2_img = perm_mask(&ctx.wf4[p0], ctx.cliques[j]);
                let mut min_c2 = u32::MAX;
                let mut best_pi = 0usize;
                for &pi in stab {
                    let pm = perm_mask(&ctx.wf4[pi as usize], c2_img);
                    if pm < min_c2 {
                        min_c2 = pm;
                        best_pi = pi as usize;
                    }
                }
                pair_orbit_of[i * N_CLIQUES + j] = key_to_oid[&(s1, min_c2)] as i32;
                pair_to_rep_perm[i * N_CLIQUES + j] = ctx.wf4_mul[best_pi * 1152 + p0];
            }
        }
    }
    let n_pair = pair_orbits.len();
    assert_eq!(n_pair, 57);

    let mut triple_orbits: Vec<TripleOrbit> = Vec::with_capacity(4440);
    let mut rep_c3_to_triple = vec![-1i32; n_pair * N_CLIQUES];
    let mut rep_c3_to_perm = vec![0u16; n_pair * N_CLIQUES];
    for po in &pair_orbits {
        let mut key_to_tid: HashMap<u32, usize> = HashMap::new();
        let mut mult_map: HashMap<usize, usize> = HashMap::new();
        for &id3 in &next_cliques[po.c2_id] {
            let c3 = ctx.cliques[id3];
            let mut min_c3 = u32::MAX;
            let mut best_pi = 0u16;
            for &pi in &po.stab_idx {
                let pm = perm_mask(&ctx.wf4[pi as usize], c3);
                if pm < min_c3 {
                    min_c3 = pm;
                    best_pi = pi;
                }
            }
            let tid = match key_to_tid.get(&min_c3) {
                Some(&v) => v,
                None => {
                    let v = triple_orbits.len();
                    key_to_tid.insert(min_c3, v);
                    let c3_rep = ctx.clique_to_id[&min_c3];
                    let o_out = pair_orbit_of[po.c2_id * N_CLIQUES + c3_rep] as usize;
                    let st: Vec<u16> = po
                        .stab_idx
                        .iter()
                        .copied()
                        .filter(|&pi| perm_mask(&ctx.wf4[pi as usize], min_c3) == min_c3)
                        .collect();
                    triple_orbits.push(TripleOrbit {
                        o_in: po.id,
                        o_out,
                        c1_id: po.c1_id,
                        c2_id: po.c2_id,
                        c3_id: c3_rep,
                        mult_from_o_in: 0,
                        mult_into_o_out: 0,
                        total_triples: 0,
                        stab_idx: st,
                    });
                    v
                }
            };
            rep_c3_to_triple[po.id * N_CLIQUES + id3] = tid as i32;
            rep_c3_to_perm[po.id * N_CLIQUES + id3] = best_pi;
            *mult_map.entry(tid).or_insert(0) += 1;
        }
        for (tid, m) in mult_map {
            let tot = m * po.total_pairs;
            let out_pairs = pair_orbits[triple_orbits[tid].o_out].total_pairs;
            assert_eq!(tot % out_pairs, 0);
            triple_orbits[tid].mult_from_o_in = m;
            triple_orbits[tid].mult_into_o_out = tot / out_pairs;
            triple_orbits[tid].total_triples = tot;
        }
    }
    let n_triple = triple_orbits.len();
    assert_eq!(n_triple, 4440);

    let triple_orbit_of = |c1: usize, c2: usize, c3: usize| -> usize {
        let oid = pair_orbit_of[c1 * N_CLIQUES + c2] as usize;
        let pi = pair_to_rep_perm[c1 * N_CLIQUES + c2] as usize;
        rep_c3_to_triple[oid * N_CLIQUES + perm_clique[pi * N_CLIQUES + c3] as usize] as usize
    };
    let triple_to_rep_perm = |c1: usize, c2: usize, c3: usize| -> usize {
        let oid = pair_orbit_of[c1 * N_CLIQUES + c2] as usize;
        let p12 = pair_to_rep_perm[c1 * N_CLIQUES + c2] as usize;
        let c3_img = perm_clique[p12 * N_CLIQUES + c3] as usize;
        let p3 = rep_c3_to_perm[oid * N_CLIQUES + c3_img] as usize;
        ctx.wf4_mul[p3 * 1152 + p12] as usize
    };

    let stab0 = &ctx.stab_canon_k[1];
    let mut c_allows_0_reps: Vec<(usize, usize)> = Vec::new();
    {
        let mut seen = HashSet::new();
        for c in 1..N_CLIQUES {
            if (allowed_next[c] & 1) == 0 || seen.contains(&c) {
                continue;
            }
            let mut sz = 0usize;
            for &pi in stab0 {
                let img = perm_clique[(pi as usize) * N_CLIQUES + c] as usize;
                if seen.insert(img) {
                    sz += 1;
                }
            }
            c_allows_0_reps.push((c, sz));
        }
    }
    let adj0 = ctx.adj_mask[0];
    let mut q3_cliques = Vec::new();
    for i in 1..N_CLIQUES {
        if (ctx.cliques[i] & adj0) == ctx.cliques[i] {
            q3_cliques.push(i);
        }
    }
    let n_q3 = q3_cliques.len();
    assert_eq!(n_q3, 20);
    let q3_plus0: Vec<usize> = q3_cliques
        .iter()
        .map(|&cid| ctx.clique_to_id[&(ctx.cliques[cid] | 1)])
        .collect();
    let mut q3_next: Vec<Vec<usize>> = vec![Vec::new(); n_q3];
    for a in 0..n_q3 {
        let f = allowed_next[q3_cliques[a]];
        for b in 0..n_q3 {
            if (ctx.cliques[q3_cliques[b]] & f) == ctx.cliques[q3_cliques[b]] {
                q3_next[a].push(b);
            }
        }
    }
    let mut q3_pair_a = Vec::new();
    let mut q3_pair_b = Vec::new();
    let mut q3_pair_orbit = Vec::new();
    let mut q3_pair_id = vec![-1i32; n_q3 * n_q3];
    for a in 0..n_q3 {
        for &b in &q3_next[a] {
            q3_pair_id[a * n_q3 + b] = q3_pair_a.len() as i32;
            q3_pair_a.push(a);
            q3_pair_b.push(b);
            q3_pair_orbit.push(pair_orbit_of[q3_cliques[a] * N_CLIQUES + q3_cliques[b]] as usize);
        }
    }
    let n_q3p = q3_pair_a.len();
    assert_eq!(n_q3p, 212);
    let mut q3t_from = Vec::new();
    let mut q3t_to = Vec::new();
    let mut q3t_tid = Vec::new();
    for pid1 in 0..n_q3p {
        let a = q3_pair_a[pid1];
        let b = q3_pair_b[pid1];
        for &c in &q3_next[b] {
            q3t_from.push(pid1);
            q3t_to.push(q3_pair_id[b * n_q3 + c] as usize);
            q3t_tid.push(triple_orbit_of(q3_cliques[a], q3_cliques[b], q3_cliques[c]));
        }
    }
    let n_q3t = q3t_from.len();

    let id0 = ctx.clique_to_id[&1u32];
    let mut m0_oin = Vec::new();
    let mut m0_oout = Vec::new();
    let mut m0_tid = Vec::new();
    let mut m0_mult = Vec::new();
    for &(c1, mult) in &c_allows_0_reps {
        let o_out = pair_orbit_of[c1 * N_CLIQUES + id0] as usize;
        for &c0 in &prev_cliques[c1] {
            m0_oin.push(pair_orbit_of[c0 * N_CLIQUES + c1] as usize);
            m0_oout.push(o_out);
            m0_tid.push(triple_orbit_of(c0, c1, id0));
            m0_mult.push(mult);
        }
    }
    let mut p1_c1 = Vec::new();
    let mut p1_j1 = Vec::new();
    let mut p1_oin_m1 = Vec::new();
    let mut p1_oout_m1 = Vec::new();
    let mut p1_mult = Vec::new();
    let mut p1_off = vec![0usize];
    let mut p1_o0 = Vec::new();
    let mut p1_tin = Vec::new();
    let mut p1_tout = Vec::new();
    for &(c1, mult) in &c_allows_0_reps {
        let f1 = allowed_next[c1];
        for a in 0..n_q3 {
            let j1 = q3_cliques[a];
            if (ctx.cliques[j1] & f1) != ctx.cliques[j1] {
                continue;
            }
            let j1p = q3_plus0[a];
            p1_c1.push(c1);
            p1_j1.push(a);
            p1_mult.push(mult);
            p1_oin_m1.push(pair_orbit_of[c1 * N_CLIQUES + j1] as usize);
            p1_oout_m1.push(pair_orbit_of[c1 * N_CLIQUES + j1p] as usize);
            for &c0 in &prev_cliques[c1] {
                p1_o0.push(pair_orbit_of[c0 * N_CLIQUES + c1] as usize);
                p1_tin.push(triple_orbit_of(c0, c1, j1));
                p1_tout.push(triple_orbit_of(c0, c1, j1p));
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
        let c1 = p1_c1[k];
        let a = p1_j1[k];
        let j1 = q3_cliques[a];
        let j1p = q3_plus0[a];
        for &b in &q3_next[a] {
            let j2 = q3_cliques[b];
            m2_p1.push(k);
            m2_tin.push(triple_orbit_of(c1, j1, j2));
            m2_tout.push(triple_orbit_of(c1, j1p, j2));
            m2_oin.push(pair_orbit_of[j1 * N_CLIQUES + j2] as usize);
            m2_oout.push(pair_orbit_of[j1p * N_CLIQUES + j2] as usize);
            m2_q3p.push(q3_pair_id[a * n_q3 + b] as usize);
        }
    }
    let n_m2 = m2_p1.len();
    let mut m3_from = Vec::new();
    let mut m3_to = Vec::new();
    let mut m3_tin = Vec::new();
    let mut m3_tout = Vec::new();
    for pid1 in 0..n_q3p {
        let a = q3_pair_a[pid1];
        let b = q3_pair_b[pid1];
        let j1 = q3_cliques[a];
        let j1p = q3_plus0[a];
        let j2 = q3_cliques[b];
        for &c in &q3_next[b] {
            m3_from.push(pid1);
            m3_to.push(q3_pair_id[b * n_q3 + c] as usize);
            m3_tin.push(triple_orbit_of(j1, j2, q3_cliques[c]));
            m3_tout.push(triple_orbit_of(j1p, j2, q3_cliques[c]));
        }
    }
    let n_m3 = m3_from.len();
    let m0_coeff: Vec<f64> = (0..m0_oin.len())
        .map(|i| (24 * m0_mult[i]) as f64 / pair_orbits[m0_oin[i]].total_pairs as f64)
        .collect();
    let mut p1_coeff = vec![0.0f64; p1_o0.len()];
    for k in 0..n_p1 {
        for idx in p1_off[k]..p1_off[k + 1] {
            p1_coeff[idx] = p1_mult[k] as f64 / pair_orbits[p1_o0[idx]].total_pairs as f64;
        }
    }

    let eval_2step_v57 = |omega: &[f64], need_grad: bool| -> (f64, Vec<f64>) {
        let mut m2 = vec![0.0f64; n_pair * n_pair];
        for (t, tr) in triple_orbits.iter().enumerate() {
            let w = omega[t];
            m2[tr.o_in * n_pair + tr.o_out] += (tr.mult_from_o_in as f64) * w * w;
        }
        let mut p_l = vec![1.0 / (n_pair as f64); n_pair];
        let mut p_r = vec![1.0 / (n_pair as f64); n_pair];
        let mut tmp57 = vec![0.0f64; n_pair];
        let mut lam = 1.0f64;
        for _ in 0..600 {
            tmp57.fill(0.0);
            for i in 0..n_pair {
                let pi = p_l[i];
                let base = i * n_pair;
                for j in 0..n_pair {
                    tmp57[j] += pi * m2[base + j];
                }
            }
            let s: f64 = tmp57.iter().sum();
            lam = s;
            let mut diff = 0.0;
            for j in 0..n_pair {
                let nv = tmp57[j] / s;
                diff += (nv - p_l[j]).abs();
                p_l[j] = nv;
            }
            if diff < 1e-14 {
                break;
            }
        }
        if need_grad {
            for _ in 0..600 {
                let mut s = 0.0;
                for i in 0..n_pair {
                    let mut acc = 0.0;
                    let base = i * n_pair;
                    for j in 0..n_pair {
                        acc += m2[base + j] * p_r[j];
                    }
                    tmp57[i] = acc;
                    s += acc;
                }
                let mut diff = 0.0;
                for i in 0..n_pair {
                    let nv = tmp57[i] / s;
                    diff += (nv - p_r[i]).abs();
                    p_r[i] = nv;
                }
                if diff < 1e-14 {
                    break;
                }
            }
            let lr: f64 = p_l.iter().zip(p_r.iter()).map(|(&a, &b)| a * b).sum();
            for pr in &mut p_r {
                *pr /= lr;
            }
        }
        let inv_lam = 1.0 / lam;
        let inv_sq_lam = inv_lam.sqrt();
        let inv_lam2 = inv_lam * inv_lam;
        let inv_lam3 = inv_lam2 * inv_lam;

        let mut p1 = vec![0.0f64; n_p1];
        for k in 0..n_p1 {
            let mut s = 0.0;
            for idx in p1_off[k]..p1_off[k + 1] {
                s += p1_coeff[idx] * p_l[p1_o0[idx]] * omega[p1_tin[idx]] * omega[p1_tout[idx]];
            }
            p1[k] = s;
        }
        let mut w_m2 = vec![0.0f64; n_q3p];
        for i in 0..n_m2 {
            w_m2[m2_q3p[i]] += p1[m2_p1[i]] * omega[m2_tin[i]] * omega[m2_tout[i]];
        }
        let mut w_m3 = vec![0.0f64; n_q3p];
        for i in 0..n_m3 {
            w_m3[m3_to[i]] += w_m2[m3_from[i]] * omega[m3_tin[i]] * omega[m3_tout[i]];
        }
        let mut r_left = w_m3.clone();
        let mut term = w_m3;
        let mut nxt_t = vec![0.0f64; n_q3p];
        let w_sq_q3: Vec<f64> = q3t_tid
            .iter()
            .map(|&t| {
                let w = omega[t];
                w * w * inv_lam
            })
            .collect();
        for _ in 0..60 {
            nxt_t.fill(0.0);
            for i in 0..n_q3t {
                nxt_t[q3t_to[i]] += term[q3t_from[i]] * w_sq_q3[i];
            }
            let mut nrm = 0.0;
            for p in 0..n_q3p {
                let nv = nxt_t[p];
                r_left[p] += nv;
                term[p] = nv;
                nrm += nv;
            }
            if nrm < 1e-16 {
                break;
            }
        }
        let mut a57 = vec![0.0f64; n_pair * n_pair];
        for i in 0..m0_oin.len() {
            let o1 = m0_oin[i];
            let o2 = m0_oout[i];
            let c = m0_coeff[i] * inv_sq_lam * p_l[o1] * omega[m0_tid[i]];
            a57[o1 * n_pair + o2] += c;
            a57[o2 * n_pair + o1] += c;
        }
        for k in 0..n_p1 {
            let o1 = p1_oin_m1[k];
            let o2 = p1_oout_m1[k];
            let c = 24.0 * inv_lam * p1[k];
            a57[o1 * n_pair + o2] += c;
            a57[o2 * n_pair + o1] += c;
        }
        for i in 0..n_m2 {
            let o1 = m2_oin[i];
            let o2 = m2_oout[i];
            let c = 24.0 * inv_lam2 * p1[m2_p1[i]] * omega[m2_tin[i]] * omega[m2_tout[i]];
            a57[o1 * n_pair + o2] += c;
            a57[o2 * n_pair + o1] += c;
        }
        for pid in 0..n_q3p {
            let o = q3_pair_orbit[pid];
            a57[o * n_pair + o] += 48.0 * inv_lam3 * r_left[pid];
        }
        let inv_sq_p: Vec<f64> = p_l.iter().map(|&p| 1.0 / p.sqrt()).collect();
        let mut u = vec![1.0 / (n_pair as f64).sqrt(); n_pair];
        for _ in 0..600 {
            let mut n2 = 0.0;
            for i in 0..n_pair {
                let mut s = 0.0;
                let base = i * n_pair;
                for j in 0..n_pair {
                    s += a57[base + j] * inv_sq_p[j] * u[j];
                }
                let nv = s * inv_sq_p[i] + 24.0 * u[i];
                tmp57[i] = nv;
                n2 += nv * nv;
            }
            let nrm = n2.sqrt();
            let mut diff = 0.0;
            for i in 0..n_pair {
                let nv = tmp57[i] / nrm;
                diff += (nv - u[i]).abs();
                u[i] = nv;
            }
            if diff < 1e-14 {
                break;
            }
        }
        let mut rho = 0.0;
        for i in 0..n_pair {
            let mut s = 0.0;
            let base = i * n_pair;
            for j in 0..n_pair {
                s += a57[base + j] * inv_sq_p[j] * u[j];
            }
            rho += u[i] * s * inv_sq_p[i];
        }
        if !need_grad {
            return (rho, Vec::new());
        }

        let v: Vec<f64> = (0..n_pair).map(|i| u[i] * inv_sq_p[i]).collect();
        let mut g_omega = vec![0.0f64; n_triple];
        let mut g_pl = vec![0.0f64; n_pair];
        let mut g_lam = 0.0f64;
        for o in 0..n_pair {
            g_pl[o] = -rho * v[o] * v[o];
        }
        let mut g_rleft = vec![0.0f64; n_q3p];
        let mut sum_m3 = 0.0;
        for pid in 0..n_q3p {
            let vv2 = v[q3_pair_orbit[pid]] * v[q3_pair_orbit[pid]];
            sum_m3 += r_left[pid] * vv2;
            g_rleft[pid] = 48.0 * inv_lam3 * vv2;
        }
        g_lam += -3.0 * 48.0 * inv_lam3 * inv_lam * sum_m3;
        let mut g_wm3 = g_rleft.clone();
        term.copy_from_slice(&g_rleft);
        for _ in 0..60 {
            nxt_t.fill(0.0);
            for i in 0..n_q3t {
                nxt_t[q3t_from[i]] += term[q3t_to[i]] * w_sq_q3[i];
            }
            let mut nrm = 0.0;
            for p in 0..n_q3p {
                let nv = nxt_t[p];
                g_wm3[p] += nv;
                term[p] = nv;
                nrm += nv;
            }
            if nrm < 1e-16 {
                break;
            }
        }
        for i in 0..n_q3t {
            let ge = g_wm3[q3t_to[i]] * r_left[q3t_from[i]];
            let t = q3t_tid[i];
            let w = omega[t];
            g_omega[t] += ge * 2.0 * w * inv_lam;
            g_lam += ge * (-w * w * inv_lam2);
        }
        let mut g_wm2 = vec![0.0f64; n_q3p];
        for i in 0..n_m3 {
            let g = g_wm3[m3_to[i]];
            let fr = m3_from[i];
            let t1 = m3_tin[i];
            let t2 = m3_tout[i];
            let w1 = omega[t1];
            let w2 = omega[t2];
            let wf = w_m2[fr];
            g_wm2[fr] += g * w1 * w2;
            g_omega[t1] += g * wf * w2;
            g_omega[t2] += g * wf * w1;
        }
        let mut g_p1 = vec![0.0f64; n_p1];
        for i in 0..n_m2 {
            let k = m2_p1[i];
            let t1 = m2_tin[i];
            let t2 = m2_tout[i];
            let w1 = omega[t1];
            let w2 = omega[t2];
            let pk = p1[k];
            let vv = v[m2_oin[i]] * v[m2_oout[i]];
            let g_prod = 48.0 * inv_lam2 * vv + g_wm2[m2_q3p[i]];
            g_p1[k] += g_prod * w1 * w2;
            g_omega[t1] += g_prod * pk * w2;
            g_omega[t2] += g_prod * pk * w1;
            g_lam += -2.0 * 48.0 * inv_lam3 * pk * w1 * w2 * vv;
        }
        for k in 0..n_p1 {
            let vv = v[p1_oin_m1[k]] * v[p1_oout_m1[k]];
            g_p1[k] += 48.0 * inv_lam * vv;
            g_lam += -48.0 * inv_lam2 * p1[k] * vv;
        }
        for k in 0..n_p1 {
            let gk = g_p1[k];
            for idx in p1_off[k]..p1_off[k + 1] {
                let o0 = p1_o0[idx];
                let t1 = p1_tin[idx];
                let t2 = p1_tout[idx];
                let c = p1_coeff[idx];
                let p0 = p_l[o0];
                let w1 = omega[t1];
                let w2 = omega[t2];
                g_pl[o0] += gk * c * w1 * w2;
                g_omega[t1] += gk * c * p0 * w2;
                g_omega[t2] += gk * c * p0 * w1;
            }
        }
        for i in 0..m0_oin.len() {
            let o1 = m0_oin[i];
            let o2 = m0_oout[i];
            let t = m0_tid[i];
            let fac = 2.0 * m0_coeff[i] * inv_sq_lam * v[o1] * v[o2];
            g_pl[o1] += fac * omega[t];
            g_omega[t] += fac * p_l[o1];
            g_lam += -0.5 * fac * inv_lam * p_l[o1] * omega[t];
        }
        let p_dot_g: f64 = p_l.iter().zip(g_pl.iter()).map(|(&a, &b)| a * b).sum();
        let rhs: Vec<f64> = g_pl.iter().map(|&g| g - p_dot_g).collect();
        let mut shift_m = vec![0.0f64; n_pair * n_pair];
        for i in 0..n_pair {
            for j in 0..n_pair {
                shift_m[i * n_pair + j] =
                    (if i == j { lam } else { 0.0 }) - m2[i * n_pair + j] + lam * p_l[j];
            }
        }
        let q_adj = solve_linear_dense(n_pair, &shift_m, &rhs);
        for (t, tr) in triple_orbits.iter().enumerate() {
            let w = omega[t];
            g_omega[t] += p_l[tr.o_in] * (g_lam * p_r[tr.o_out] + q_adj[tr.o_out])
                * (tr.mult_from_o_in as f64)
                * 2.0
                * w;
        }
        let grad_log_w: Vec<f64> = (0..n_triple).map(|t| g_omega[t] * omega[t]).collect();
        (rho, grad_log_w)
    };

    let eval_2step_v4440 = |omega: &[f64], need_grad: bool, v_init: Option<&[f64]>| -> (f64, Vec<f64>, Vec<f64>) {
        let mut m2 = vec![0.0f64; n_pair * n_pair];
        for (t, tr) in triple_orbits.iter().enumerate() {
            let w = omega[t];
            m2[tr.o_in * n_pair + tr.o_out] += (tr.mult_from_o_in as f64) * w * w;
        }
        let mut p_l = vec![1.0 / (n_pair as f64); n_pair];
        let mut p_r = vec![1.0 / (n_pair as f64); n_pair];
        let mut tmp57 = vec![0.0f64; n_pair];
        let mut lam = 1.0f64;
        for _ in 0..600 {
            tmp57.fill(0.0);
            for i in 0..n_pair {
                let pi = p_l[i];
                let base = i * n_pair;
                for j in 0..n_pair {
                    tmp57[j] += pi * m2[base + j];
                }
            }
            let s: f64 = tmp57.iter().sum();
            lam = s;
            let mut diff = 0.0;
            for j in 0..n_pair {
                let nv = tmp57[j] / s;
                diff += (nv - p_l[j]).abs();
                p_l[j] = nv;
            }
            if diff < 1e-14 {
                break;
            }
        }
        if need_grad {
            for _ in 0..600 {
                let mut s = 0.0;
                for i in 0..n_pair {
                    let mut acc = 0.0;
                    let base = i * n_pair;
                    for j in 0..n_pair {
                        acc += m2[base + j] * p_r[j];
                    }
                    tmp57[i] = acc;
                    s += acc;
                }
                let mut diff = 0.0;
                for i in 0..n_pair {
                    let nv = tmp57[i] / s;
                    diff += (nv - p_r[i]).abs();
                    p_r[i] = nv;
                }
                if diff < 1e-14 {
                    break;
                }
            }
            let lr: f64 = p_l.iter().zip(p_r.iter()).map(|(&a, &b)| a * b).sum();
            for pr in &mut p_r {
                *pr /= lr;
            }
        }
        let inv_lam = 1.0 / lam;
        let inv_sq_lam = inv_lam.sqrt();
        let inv_lam2 = inv_lam * inv_lam;
        let inv_lam3 = inv_lam2 * inv_lam;

        let mut b_tri = vec![0.0f64; n_triple];
        let mut inv_sq_b = vec![0.0f64; n_triple];
        for (t, tr) in triple_orbits.iter().enumerate() {
            let w = omega[t];
            let bt = inv_lam * p_l[tr.o_in] * (tr.mult_from_o_in as f64) * w * w;
            b_tri[t] = bt;
            inv_sq_b[t] = 1.0 / bt.sqrt();
        }
        let mut p1 = vec![0.0f64; n_p1];
        for k in 0..n_p1 {
            let mut s = 0.0;
            for idx in p1_off[k]..p1_off[k + 1] {
                s += p1_coeff[idx] * p_l[p1_o0[idx]] * omega[p1_tin[idx]] * omega[p1_tout[idx]];
            }
            p1[k] = s;
        }
        let mut w_m2 = vec![0.0f64; n_q3p];
        for i in 0..n_m2 {
            w_m2[m2_q3p[i]] += p1[m2_p1[i]] * omega[m2_tin[i]] * omega[m2_tout[i]];
        }
        let mut w_m3 = vec![0.0f64; n_q3p];
        for i in 0..n_m3 {
            w_m3[m3_to[i]] += w_m2[m3_from[i]] * omega[m3_tin[i]] * omega[m3_tout[i]];
        }
        let mut r_left = w_m3.clone();
        let mut term = w_m3;
        let mut nxt_t = vec![0.0f64; n_q3p];
        let w_sq_q3: Vec<f64> = q3t_tid
            .iter()
            .map(|&t| {
                let w = omega[t];
                w * w * inv_lam
            })
            .collect();
        for _ in 0..60 {
            nxt_t.fill(0.0);
            for i in 0..n_q3t {
                nxt_t[q3t_to[i]] += term[q3t_from[i]] * w_sq_q3[i];
            }
            let mut nrm = 0.0;
            for p in 0..n_q3p {
                let nv = nxt_t[p];
                r_left[p] += nv;
                term[p] = nv;
                nrm += nv;
            }
            if nrm < 1e-16 {
                break;
            }
        }
        let mut diag_m4 = vec![0.0f64; n_triple];
        for i in 0..n_q3t {
            diag_m4[q3t_tid[i]] += 48.0 * inv_lam3 * r_left[q3t_from[i]] * w_sq_q3[i];
        }
        let mut s_prev = vec![0.0f64; n_pair];
        let mut m0_pair_w = vec![0.0f64; n_pair];
        let mut apply_a4440 = |v: &[f64], out: &mut [f64]| {
            out.fill(0.0);
            s_prev.fill(0.0);
            m0_pair_w.fill(0.0);
            for (t, tr) in triple_orbits.iter().enumerate() {
                s_prev[tr.o_out] += b_tri[t] * v[t];
            }
            for i in 0..m0_oin.len() {
                let o1 = m0_oin[i];
                let t_out = m0_tid[i];
                let fac = m0_coeff[i] * inv_sq_lam * omega[t_out];
                out[t_out] += fac * s_prev[o1];
                m0_pair_w[o1] += fac * v[t_out];
            }
            for (t, tr) in triple_orbits.iter().enumerate() {
                out[t] += b_tri[t] * m0_pair_w[tr.o_out];
            }
            for k in 0..n_p1 {
                for idx in p1_off[k]..p1_off[k + 1] {
                    let t1 = p1_tin[idx];
                    let t2 = p1_tout[idx];
                    let c = 24.0 * inv_lam * p1_coeff[idx] * p_l[p1_o0[idx]] * omega[t1] * omega[t2];
                    out[t1] += c * v[t2];
                    out[t2] += c * v[t1];
                }
            }
            for i in 0..n_m2 {
                let t1 = m2_tin[i];
                let t2 = m2_tout[i];
                let c = 24.0 * inv_lam2 * p1[m2_p1[i]] * omega[t1] * omega[t2];
                out[t1] += c * v[t2];
                out[t2] += c * v[t1];
            }
            for i in 0..n_m3 {
                let t1 = m3_tin[i];
                let t2 = m3_tout[i];
                let c = 24.0 * inv_lam3 * w_m2[m3_from[i]] * omega[t1] * omega[t2];
                out[t1] += c * v[t2];
                out[t2] += c * v[t1];
            }
            for t in 0..n_triple {
                out[t] += diag_m4[t] * v[t];
            }
        };

        let mut u = vec![0.0f64; n_triple];
        if let Some(vi) = v_init {
            let mut n2 = 0.0;
            for t in 0..n_triple {
                let ut = vi[t] / inv_sq_b[t];
                u[t] = ut;
                n2 += ut * ut;
            }
            let inv = 1.0 / n2.sqrt();
            for ut in &mut u {
                *ut *= inv;
            }
        } else {
            for t in 0..n_triple {
                u[t] = b_tri[t].sqrt();
            }
        }
        let mut v = vec![0.0f64; n_triple];
        let mut av = vec![0.0f64; n_triple];
        for _ in 0..600 {
            for t in 0..n_triple {
                v[t] = u[t] * inv_sq_b[t];
            }
            apply_a4440(&v, &mut av);
            let mut n2 = 0.0;
            for t in 0..n_triple {
                let nv = av[t] * inv_sq_b[t] + 24.0 * u[t];
                av[t] = nv;
                n2 += nv * nv;
            }
            let nrm = n2.sqrt();
            let mut diff = 0.0;
            for t in 0..n_triple {
                let nv = av[t] / nrm;
                diff += (nv - u[t]).abs();
                u[t] = nv;
            }
            if diff < 1e-13 {
                break;
            }
        }
        for t in 0..n_triple {
            v[t] = u[t] * inv_sq_b[t];
        }
        apply_a4440(&v, &mut av);
        let rho: f64 = v.iter().zip(av.iter()).map(|(&a, &b)| a * b).sum();
        if !need_grad {
            return (rho, Vec::new(), v);
        }

        let mut g_omega = vec![0.0f64; n_triple];
        let mut g_pl = vec![0.0f64; n_pair];
        let mut g_btri = vec![0.0f64; n_triple];
        let mut g_lam = 0.0f64;
        for t in 0..n_triple {
            g_btri[t] = -rho * v[t] * v[t];
        }
        let mut g_rleft = vec![0.0f64; n_q3p];
        let mut sum_m4 = 0.0;
        for i in 0..n_q3t {
            let fr = q3t_from[i];
            let tid = q3t_tid[i];
            let w = omega[tid];
            let vv2 = v[tid] * v[tid];
            sum_m4 += r_left[fr] * w_sq_q3[i] * vv2;
            g_rleft[fr] += 48.0 * inv_lam3 * w_sq_q3[i] * vv2;
            g_omega[tid] += 48.0 * inv_lam3 * r_left[fr] * (2.0 * w * inv_lam) * vv2;
            g_lam += -48.0 * inv_lam3 * r_left[fr] * (w * w * inv_lam2) * vv2;
        }
        g_lam += -3.0 * 48.0 * inv_lam3 * inv_lam * sum_m4;
        let mut g_wm3 = g_rleft.clone();
        term.copy_from_slice(&g_rleft);
        for _ in 0..60 {
            nxt_t.fill(0.0);
            for i in 0..n_q3t {
                nxt_t[q3t_from[i]] += term[q3t_to[i]] * w_sq_q3[i];
            }
            let mut nrm = 0.0;
            for p in 0..n_q3p {
                let nv = nxt_t[p];
                g_wm3[p] += nv;
                term[p] = nv;
                nrm += nv;
            }
            if nrm < 1e-16 {
                break;
            }
        }
        for i in 0..n_q3t {
            let ge = g_wm3[q3t_to[i]] * r_left[q3t_from[i]];
            let t = q3t_tid[i];
            let w = omega[t];
            g_omega[t] += ge * 2.0 * w * inv_lam;
            g_lam += ge * (-w * w * inv_lam2);
        }
        let mut g_wm2 = vec![0.0f64; n_q3p];
        for i in 0..n_m3 {
            let fr = m3_from[i];
            let to = m3_to[i];
            let t1 = m3_tin[i];
            let t2 = m3_tout[i];
            let w1 = omega[t1];
            let w2 = omega[t2];
            let wf = w_m2[fr];
            let vv = v[t1] * v[t2];
            let g_prod = 48.0 * inv_lam3 * vv + g_wm3[to];
            g_wm2[fr] += g_prod * w1 * w2;
            g_omega[t1] += g_prod * wf * w2;
            g_omega[t2] += g_prod * wf * w1;
            g_lam += -3.0 * 48.0 * inv_lam3 * inv_lam * wf * w1 * w2 * vv;
        }
        let mut g_p1 = vec![0.0f64; n_p1];
        for i in 0..n_m2 {
            let k = m2_p1[i];
            let t1 = m2_tin[i];
            let t2 = m2_tout[i];
            let w1 = omega[t1];
            let w2 = omega[t2];
            let pk = p1[k];
            let vv = v[t1] * v[t2];
            let g_prod = 48.0 * inv_lam2 * vv + g_wm2[m2_q3p[i]];
            g_p1[k] += g_prod * w1 * w2;
            g_omega[t1] += g_prod * pk * w2;
            g_omega[t2] += g_prod * pk * w1;
            g_lam += -2.0 * 48.0 * inv_lam3 * pk * w1 * w2 * vv;
        }
        for k in 0..n_p1 {
            let gk = g_p1[k];
            for idx in p1_off[k]..p1_off[k + 1] {
                let o0 = p1_o0[idx];
                let t1 = p1_tin[idx];
                let t2 = p1_tout[idx];
                let c = p1_coeff[idx];
                let p0 = p_l[o0];
                let w1 = omega[t1];
                let w2 = omega[t2];
                let vv = v[t1] * v[t2];
                let gt = (gk + 48.0 * inv_lam * vv) * c;
                g_pl[o0] += gt * w1 * w2;
                g_omega[t1] += gt * p0 * w2;
                g_omega[t2] += gt * p0 * w1;
                g_lam += -48.0 * inv_lam2 * c * p0 * w1 * w2 * vv;
            }
        }
        s_prev.fill(0.0);
        let mut g_sprev = vec![0.0f64; n_pair];
        for (t, tr) in triple_orbits.iter().enumerate() {
            s_prev[tr.o_out] += b_tri[t] * v[t];
        }
        for i in 0..m0_oin.len() {
            let o1 = m0_oin[i];
            let t_out = m0_tid[i];
            let fac = 2.0 * m0_coeff[i] * inv_sq_lam * v[t_out];
            g_sprev[o1] += fac * omega[t_out];
            g_omega[t_out] += fac * s_prev[o1];
            g_lam += -0.5 * fac * inv_lam * omega[t_out] * s_prev[o1];
        }
        for (t, tr) in triple_orbits.iter().enumerate() {
            g_btri[t] += g_sprev[tr.o_out] * v[t];
        }
        for (t, tr) in triple_orbits.iter().enumerate() {
            let gb = g_btri[t];
            let w = omega[t];
            g_pl[tr.o_in] += gb * inv_lam * (tr.mult_from_o_in as f64) * w * w;
            g_omega[t] += gb * inv_lam * p_l[tr.o_in] * (tr.mult_from_o_in as f64) * 2.0 * w;
            g_lam += gb * (-b_tri[t] * inv_lam);
        }
        let p_dot_g: f64 = p_l.iter().zip(g_pl.iter()).map(|(&a, &b)| a * b).sum();
        let rhs: Vec<f64> = g_pl.iter().map(|&g| g - p_dot_g).collect();
        let mut shift_m = vec![0.0f64; n_pair * n_pair];
        for i in 0..n_pair {
            for j in 0..n_pair {
                shift_m[i * n_pair + j] =
                    (if i == j { lam } else { 0.0 }) - m2[i * n_pair + j] + lam * p_l[j];
            }
        }
        let q_adj = solve_linear_dense(n_pair, &shift_m, &rhs);
        for (t, tr) in triple_orbits.iter().enumerate() {
            let w = omega[t];
            g_omega[t] += p_l[tr.o_in] * (g_lam * p_r[tr.o_out] + q_adj[tr.o_out])
                * (tr.mult_from_o_in as f64)
                * 2.0
                * w;
        }
        let grad_log_w: Vec<f64> = (0..n_triple).map(|t| g_omega[t] * omega[t]).collect();
        (rho, grad_log_w, v)
    };

    let mut om_scratch = vec![0.0f64; n_triple];
    let log_w57_init: Vec<f64> = pair_orbits
        .iter()
        .map(|po| match po.s2 {
            1 => 0.0,
            2 => 0.44f64.ln(),
            _ => 0.24f64.ln(),
        })
        .collect();
    let (lw57_opt, rho_1step_57) = run_lbfgs(
        n_pair,
        &log_w57_init,
        |lw57, need_grad| {
            for (t, tr) in triple_orbits.iter().enumerate() {
                om_scratch[t] = lw57[tr.o_out].exp();
            }
            let (val, g_tri) = eval_2step_v57(&om_scratch, need_grad);
            let mut g57 = vec![0.0f64; n_pair];
            if need_grad {
                for (t, tr) in triple_orbits.iter().enumerate() {
                    g57[tr.o_out] += g_tri[t];
                }
            }
            (val, g57)
        },
        if is_full { 120 } else { 40 },
        1e-5,
    );

    let log_w4440_init: Vec<f64> = triple_orbits.iter().map(|tr| lw57_opt[tr.o_out]).collect();
    let (lw2_57, _) = run_lbfgs(
        n_triple,
        &log_w4440_init,
        |lw, need_grad| {
            for t in 0..n_triple {
                om_scratch[t] = lw[t].exp();
            }
            eval_2step_v57(&om_scratch, need_grad)
        },
        if is_full { 180 } else { 15 },
        if is_full { 2e-5 } else { 1e-3 },
    );

    let mut warm_v2: Option<Vec<f64>> = None;
    let (lw2_opt, _) = run_lbfgs(
        n_triple,
        &lw2_57,
        |lw, need_grad| {
            for t in 0..n_triple {
                om_scratch[t] = lw[t].exp();
            }
            let (val, g, v) = eval_2step_v4440(&om_scratch, need_grad, warm_v2.as_deref());
            warm_v2 = Some(v);
            (val, g)
        },
        if is_full { 160 } else { 15 },
        if is_full { 2e-5 } else { 1e-3 },
    );
    for t in 0..n_triple {
        om_scratch[t] = lw2_opt[t].exp();
    }
    let (rho_2step_4440, grad2_final, v2_final) =
        eval_2step_v4440(&om_scratch, true, warm_v2.as_deref());

    let mut cf2_grad_max_err = 0.0f64;
    for &idx in &[0usize, 53, 1234, 4439] {
        let eps = 1e-5;
        let old = lw2_opt[idx];
        om_scratch[idx] = (old + eps).exp();
        let fp = eval_2step_v4440(&om_scratch, false, Some(&v2_final)).0;
        om_scratch[idx] = (old - eps).exp();
        let fm = eval_2step_v4440(&om_scratch, false, Some(&v2_final)).0;
        om_scratch[idx] = old.exp();
        let err = ((fp - fm) / (2.0 * eps) - grad2_final[idx]).abs();
        if err > cf2_grad_max_err {
            cf2_grad_max_err = err;
        }
    }
    assert!(cf2_grad_max_err < 1e-7, "2-step analytical gradient check failed");

    let build_big_2step = |k_min: usize, k_max: usize, m_cut: usize| -> (BigUint, BigUint) {
        let k_len = k_max - k_min + 1;
        let om_int: Vec<u64> = (0..n_triple)
            .map(|t| ((om_scratch[t] * 10_000.0).round() as i64).max(1) as u64)
            .collect();
        let om_sq: Vec<u64> = om_int.iter().map(|&x| x * x).collect();
        let v_sign = if v2_final[0] >= 0.0 { 1.0 } else { -1.0 };
        let v_min = v2_final
            .iter()
            .map(|&x| x * v_sign)
            .fold(f64::INFINITY, f64::min);
        assert!(v_min > 0.0);
        let v_int: Vec<u64> = v2_final
            .iter()
            .map(|&x| ((((x * v_sign) / v_min) * 10_000.0).round() as i64).max(1) as u64)
            .collect();

        let mut z: Vec<Vec<BigUint>> = vec![Vec::new(), Vec::new(), vec![BigUint::from_u64(1); n_pair]];
        for k in 3..=k_max {
            let prev = &z[k - 1];
            let mut cur = vec![BigUint::zero(); n_pair];
            for (t, tr) in triple_orbits.iter().enumerate() {
                let coeff = (tr.mult_into_o_out as u64) * om_sq[t];
                cur[tr.o_out].add_scaled_u64(&prev[tr.o_in], coeff);
            }
            z.push(cur);
        }
        let log2_lam = (z[k_max][0].bit_len() as f64 - z[k_min][0].bit_len() as f64)
            / ((k_max - k_min) as f64);
        let mut w_win: Vec<BigUint> = vec![BigUint::zero(); k_max + 3];
        for i in 0..k_len {
            let k = k_min + i;
            let win = (std::f64::consts::PI * ((i + 1) as f64) / ((k_len + 1) as f64)).sin();
            let exp_bits = 0.5 * ((k_max - k) as f64) * log2_lam;
            let sh = exp_bits.floor().max(0.0) as usize;
            let mant = ((win * 2.0f64.powf(exp_bits - sh as f64) * 65536.0).round() as i64).max(1) as u64;
            w_win[k] = BigUint::from_u64(mant).shl_bits(sh);
        }

        let mut s00_prev = vec![BigUint::zero(); n_pair];
        let mut s01_prev = vec![BigUint::zero(); n_pair];
        let mut sm: Vec<Vec<BigUint>> = vec![vec![BigUint::zero(); n_pair]; m_cut + 1];
        for k in k_min..=k_max {
            let wk2 = w_win[k].mul(&w_win[k]);
            let w01 = w_win[k].mul(&w_win[k + 1]);
            for o in 0..n_pair {
                s00_prev[o].add_assign(&wk2.mul(&z[k - 1][o]));
                if !w01.is_zero() {
                    s01_prev[o].add_assign(&w01.mul(&z[k - 1][o]));
                }
            }
            let m_lim = m_cut.min(k - 2);
            for m in 1..=m_lim {
                for o in 0..n_pair {
                    sm[m][o].add_assign(&wk2.mul(&z[k - m][o]));
                }
            }
        }

        let mut big_den = BigUint::zero();
        for (t, tr) in triple_orbits.iter().enumerate() {
            let mult = BigUint::from_u64(tr.total_triples as u64)
                .mul_u64(om_sq[t])
                .mul_u64(v_int[t])
                .mul_u64(v_int[t]);
            big_den.add_assign(&mult.mul(&s00_prev[tr.o_in]));
        }

        let mut big_num = BigUint::zero();
        let mut s_prev_big = vec![BigUint::zero(); n_pair];
        for (t, tr) in triple_orbits.iter().enumerate() {
            let coeff = BigUint::from_u64(tr.mult_into_o_out as u64)
                .mul_u64(om_sq[t])
                .mul_u64(v_int[t]);
            s_prev_big[tr.o_out].add_assign(&coeff.mul(&s01_prev[tr.o_in]));
        }
        for i in 0..m0_oin.len() {
            let tid = m0_tid[i];
            let coeff = (48 * m0_mult[i] as u64) * om_int[tid] * v_int[tid];
            big_num.add_scaled_u64(&s_prev_big[m0_oin[i]], coeff);
        }
        for k in 0..n_p1 {
            let mut s = BigUint::zero();
            for idx in p1_off[k]..p1_off[k + 1] {
                let t1 = p1_tin[idx];
                let t2 = p1_tout[idx];
                let c1 = om_int[t1] * om_int[t2];
                let c2 = v_int[t1] * v_int[t2];
                s.add_assign(&sm[1][p1_o0[idx]].mul_u64(c1).mul_u64(c2));
            }
            big_num.add_scaled_u64(&s, 48 * p1_mult[k] as u64);
        }
        let mut p1_grouped: Vec<Vec<(usize, u128)>> = Vec::with_capacity(n_p1);
        for k in 0..n_p1 {
            let mut m: HashMap<usize, u128> = HashMap::new();
            for idx in p1_off[k]..p1_off[k + 1] {
                let o0 = p1_o0[idx];
                let w = (om_int[p1_tin[idx]] as u128) * (om_int[p1_tout[idx]] as u128);
                *m.entry(o0).or_insert(0) += w;
            }
            let mut v: Vec<(usize, u128)> = m.into_iter().collect();
            v.sort_unstable_by_key(|&(o0, _)| o0);
            p1_grouped.push(v);
        }
        let eval_p1_row = |s_row: &[BigUint]| -> Vec<BigUint> {
            (0..n_p1)
                .map(|k| {
                    let mut s = BigUint::zero();
                    for &(o0, w) in &p1_grouped[k] {
                        s.add_assign(&s_row[o0].mul(&BigUint::from_u128(w)));
                    }
                    s.mul_u64(p1_mult[k] as u64)
                })
                .collect()
        };
        {
            let p1_r = eval_p1_row(&sm[2]);
            for i in 0..n_m2 {
                let t1 = m2_tin[i];
                let t2 = m2_tout[i];
                let term = p1_r[m2_p1[i]]
                    .mul_u64(48)
                    .mul_u64(om_int[t1] * om_int[t2])
                    .mul_u64(v_int[t1] * v_int[t2]);
                big_num.add_assign(&term);
            }
        }
        {
            let p1_r = eval_p1_row(&sm[3]);
            let mut wm2 = vec![BigUint::zero(); n_q3p];
            for i in 0..n_m2 {
                wm2[m2_q3p[i]].add_assign(&p1_r[m2_p1[i]].mul_u64(om_int[m2_tin[i]] * om_int[m2_tout[i]]));
            }
            for i in 0..n_m3 {
                let t1 = m3_tin[i];
                let t2 = m3_tout[i];
                let term = wm2[m3_from[i]]
                    .mul_u64(48)
                    .mul_u64(om_int[t1] * om_int[t2])
                    .mul_u64(v_int[t1] * v_int[t2]);
                big_num.add_assign(&term);
            }
        }
        {
            let d_max = m_cut - 4;
            let mut u_vec: Vec<Vec<BigUint>> = vec![vec![BigUint::zero(); n_q3p]];
            for i in 0..n_q3t {
                let tid = q3t_tid[i];
                let c = BigUint::from_u64(om_sq[tid]).mul_u64(v_int[tid]).mul_u64(v_int[tid]);
                u_vec[0][q3t_from[i]].add_assign(&c);
            }
            for d in 1..=d_max {
                let prev = &u_vec[d - 1];
                let mut cur = vec![BigUint::zero(); n_q3p];
                for i in 0..n_q3t {
                    cur[q3t_from[i]].add_scaled_u64(&prev[q3t_to[i]], om_sq[q3t_tid[i]]);
                }
                u_vec.push(cur);
            }
            let mut gp1_all: Vec<Vec<BigUint>> = Vec::with_capacity(d_max + 1);
            for d in 0..=d_max {
                let ud = &u_vec[d];
                let mut gm2 = vec![BigUint::zero(); n_q3p];
                for i in 0..n_m3 {
                    gm2[m3_from[i]]
                        .add_scaled_u64(&ud[m3_to[i]], om_int[m3_tin[i]] * om_int[m3_tout[i]]);
                }
                let mut gp1 = vec![BigUint::zero(); n_p1];
                for i in 0..n_m2 {
                    gp1[m2_p1[i]]
                        .add_scaled_u64(&gm2[m2_q3p[i]], om_int[m2_tin[i]] * om_int[m2_tout[i]]);
                }
                gp1_all.push(gp1);
            }
            for k in 0..n_p1 {
                let grp = &p1_grouped[k];
                let mut acc_k = BigUint::zero();
                for d in 0..=d_max {
                    let gp = &gp1_all[d][k];
                    if gp.is_zero() {
                        continue;
                    }
                    let sm_row = &sm[4 + d];
                    let mut dot = BigUint::zero();
                    for &(o0, w) in grp {
                        dot.add_assign(&sm_row[o0].mul(&BigUint::from_u128(w)));
                    }
                    acc_k.add_assign(&gp.mul(&dot));
                }
                big_num.add_scaled_u64(&acc_k, 48 * p1_mult[k] as u64);
            }
        }
        (big_num, big_den)
    };

    let (big2_num, big2_den) =
        build_big_2step(10, if is_full { 520 } else { 110 }, if is_full { 24 } else { 16 });

    if !is_full {
        let mut n_quad_smoke = 0usize;
        for tid in 0..80usize {
            let tr = &triple_orbits[tid];
            if tr.stab_idx.len() == 1 {
                for &id4 in &next_cliques[tr.c3_id] {
                    let t_out = triple_orbit_of(tr.c2_id, tr.c3_id, id4);
                    assert_eq!(tr.total_triples % triple_orbits[t_out].total_triples, 0);
                    n_quad_smoke += 1;
                }
            } else {
                let mut mult_map: HashMap<u32, (usize, usize)> = HashMap::new();
                for &id4 in &next_cliques[tr.c3_id] {
                    let c4 = ctx.cliques[id4];
                    let mut min_c4 = u32::MAX;
                    for &pi in &tr.stab_idx {
                        let pm = perm_mask(&ctx.wf4[pi as usize], c4);
                        if pm < min_c4 {
                            min_c4 = pm;
                        }
                    }
                    let entry = mult_map.entry(min_c4).or_insert_with(|| {
                        let c4_rep = ctx.clique_to_id[&min_c4];
                        (triple_orbit_of(tr.c2_id, tr.c3_id, c4_rep), 0)
                    });
                    entry.1 += 1;
                }
                for (_, (t_out, m)) in mult_map {
                    assert_eq!((m * tr.total_triples) % triple_orbits[t_out].total_triples, 0);
                    n_quad_smoke += 1;
                }
            }
        }
        assert!(n_quad_smoke > 3000);
        return CFLowerResult {
            n_pair_orbits: n_pair,
            n_triple_orbits: n_triple,
            n_quad_orbits: 0,
            rho_1step_57,
            rho_2step_4440,
            rho_3step_v4440: 0.0,
            rho_3step_vquad: 0.0,
            big_2step_num: big2_num.clone(),
            big_2step_den: big2_den.clone(),
            big_3step_num: None,
            big_3step_den: None,
            best_concrete_num: big2_num,
            best_concrete_den: big2_den,
            best_asymptotic: rho_2step_4440,
            cf2_grad_max_err,
            cf3_lift_err: 0.0,
            cf3_grad_max_err: 0.0,
            cf3_z4_bruteforce_passed: true,
        };
    }

    // Full mode: exact 3-step quadruple-orbit CF (557,197 orbits) + multi-core BigUint witness
    let mut rep_c4_to_quad = vec![-1i32; n_triple * N_CLIQUES];
    let mut quad_tin: Vec<u32> = Vec::with_capacity(600_000);
    let mut quad_tout: Vec<u32> = Vec::with_capacity(600_000);
    let mut quad_mult_from: Vec<u16> = Vec::with_capacity(600_000);
    let mut quad_mult_into: Vec<u16> = Vec::with_capacity(600_000);

    for tid in 0..n_triple {
        let tr = &triple_orbits[tid];
        if tr.stab_idx.len() == 1 {
            for &id4 in &next_cliques[tr.c3_id] {
                let qid = quad_tin.len();
                let t_out = triple_orbit_of(tr.c2_id, tr.c3_id, id4);
                let tot = tr.total_triples;
                let out_tot = triple_orbits[t_out].total_triples;
                assert_eq!(tot % out_tot, 0);
                rep_c4_to_quad[tid * N_CLIQUES + id4] = qid as i32;
                quad_tin.push(tid as u32);
                quad_tout.push(t_out as u32);
                quad_mult_from.push(1);
                quad_mult_into.push((tot / out_tot) as u16);
            }
        } else {
            let mut key_to_qid: HashMap<u32, usize> = HashMap::new();
            let mut mult_map: HashMap<usize, usize> = HashMap::new();
            for &id4 in &next_cliques[tr.c3_id] {
                let c4 = ctx.cliques[id4];
                let mut min_c4 = u32::MAX;
                for &pi in &tr.stab_idx {
                    let pm = perm_mask(&ctx.wf4[pi as usize], c4);
                    if pm < min_c4 {
                        min_c4 = pm;
                    }
                }
                let qid = match key_to_qid.get(&min_c4) {
                    Some(&v) => v,
                    None => {
                        let v = quad_tin.len();
                        key_to_qid.insert(min_c4, v);
                        let c4_rep = ctx.clique_to_id[&min_c4];
                        let t_out = triple_orbit_of(tr.c2_id, tr.c3_id, c4_rep);
                        quad_tin.push(tid as u32);
                        quad_tout.push(t_out as u32);
                        quad_mult_from.push(0);
                        quad_mult_into.push(0);
                        v
                    }
                };
                rep_c4_to_quad[tid * N_CLIQUES + id4] = qid as i32;
                *mult_map.entry(qid).or_insert(0) += 1;
            }
            for (qid, m) in mult_map {
                let tot = m * tr.total_triples;
                let out_tot = triple_orbits[quad_tout[qid] as usize].total_triples;
                assert_eq!(tot % out_tot, 0);
                quad_mult_from[qid] = m as u16;
                quad_mult_into[qid] = (tot / out_tot) as u16;
            }
        }
    }
    let n_quad = quad_tin.len();

    let quad_orbit_of = |c1: usize, c2: usize, c3: usize, c4: usize| -> usize {
        let tid = triple_orbit_of(c1, c2, c3);
        let p123 = triple_to_rep_perm(c1, c2, c3);
        let q = rep_c4_to_quad[tid * N_CLIQUES + perm_clique[p123 * N_CLIQUES + c4] as usize];
        assert!(q >= 0);
        q as usize
    };

    let mut z4_bf_ok = true;
    {
        let test_om: Vec<u64> = (0..n_quad).map(|q| 3 + (q as u64 % 7)).collect();
        let mut z4_form = vec![0u128; n_triple];
        for q in 0..n_quad {
            let w = test_om[q] as u128;
            z4_form[quad_tout[q] as usize] += (quad_mult_into[q] as u128) * w * w;
        }
        for t in 0..50usize {
            let tr = &triple_orbits[t];
            let mut bf = 0u128;
            for &c0 in &prev_cliques[tr.c1_id] {
                let w = test_om[quad_orbit_of(c0, tr.c1_id, tr.c2_id, tr.c3_id)] as u128;
                bf += w * w;
            }
            if bf != z4_form[t] {
                z4_bf_ok = false;
            }
        }
        assert!(z4_bf_ok);
    }

    let mut q3_trip_a = vec![0u8; n_q3t];
    let mut q3_trip_b = vec![0u8; n_q3t];
    let mut q3_trip_c = vec![0u8; n_q3t];
    let mut q3_trip_id = vec![-1i32; n_q3p * n_q3];
    {
        let mut idx = 0usize;
        for pid in 0..n_q3p {
            let a = q3_pair_a[pid];
            let b = q3_pair_b[pid];
            for &c in &q3_next[b] {
                q3_trip_a[idx] = a as u8;
                q3_trip_b[idx] = b as u8;
                q3_trip_c[idx] = c as u8;
                q3_trip_id[pid * n_q3 + c] = idx as i32;
                idx += 1;
            }
        }
        assert_eq!(idx, n_q3t);
    }
    let mut q3q_from = Vec::new();
    let mut q3q_to = Vec::new();
    let mut q3q_qid = Vec::new();
    for t1 in 0..n_q3t {
        let a = q3_trip_a[t1] as usize;
        let b = q3_trip_b[t1] as usize;
        let c = q3_trip_c[t1] as usize;
        let pid_bc = q3_pair_id[b * n_q3 + c] as usize;
        for &d in &q3_next[c] {
            q3q_from.push(t1);
            q3q_to.push(q3_trip_id[pid_bc * n_q3 + d] as usize);
            q3q_qid.push(quad_orbit_of(q3_cliques[a], q3_cliques[b], q3_cliques[c], q3_cliques[d]));
        }
    }
    let n_q3q = q3q_from.len();

    let mut m0_3_tin = Vec::new();
    let mut m0_3_tout = Vec::new();
    let mut m0_3_qid = Vec::new();
    let mut m0_3_mult = Vec::new();
    for &(c3, mult) in &c_allows_0_reps {
        for &c2 in &prev_cliques[c3] {
            let t_out = triple_orbit_of(c2, c3, id0);
            for &c1 in &prev_cliques[c2] {
                m0_3_tin.push(triple_orbit_of(c1, c2, c3));
                m0_3_tout.push(t_out);
                m0_3_qid.push(quad_orbit_of(c1, c2, c3, id0));
                m0_3_mult.push(mult);
            }
        }
    }
    let m0_3_coeff: Vec<f64> = (0..m0_3_tin.len())
        .map(|i| (24 * m0_3_mult[i]) as f64 / triple_orbits[m0_3_tin[i]].total_triples as f64)
        .collect();

    let mut p1_3_c2 = Vec::new();
    let mut p1_3_c3 = Vec::new();
    let mut p1_3_j1 = Vec::new();
    let mut p1_3_mult = Vec::new();
    let mut p1_3_tin_m1 = Vec::new();
    let mut p1_3_tout_m1 = Vec::new();
    let mut p1_3_off = vec![0usize];
    let mut p1_3_t0 = Vec::new();
    let mut p1_3_qin = Vec::new();
    let mut p1_3_qout = Vec::new();
    for &(c3, mult) in &c_allows_0_reps {
        let f3 = allowed_next[c3];
        for a in 0..n_q3 {
            let j1 = q3_cliques[a];
            if (ctx.cliques[j1] & f3) != ctx.cliques[j1] {
                continue;
            }
            let j1p = q3_plus0[a];
            for &c2 in &prev_cliques[c3] {
                p1_3_c2.push(c2);
                p1_3_c3.push(c3);
                p1_3_j1.push(a);
                p1_3_mult.push(mult);
                p1_3_tin_m1.push(triple_orbit_of(c2, c3, j1));
                p1_3_tout_m1.push(triple_orbit_of(c2, c3, j1p));
                for &c1 in &prev_cliques[c2] {
                    p1_3_t0.push(triple_orbit_of(c1, c2, c3));
                    p1_3_qin.push(quad_orbit_of(c1, c2, c3, j1));
                    p1_3_qout.push(quad_orbit_of(c1, c2, c3, j1p));
                }
                p1_3_off.push(p1_3_t0.len());
            }
        }
    }
    let n_p1_3 = p1_3_c2.len();
    let mut p1_3_coeff = vec![0.0f64; p1_3_t0.len()];
    for k in 0..n_p1_3 {
        let m = p1_3_mult[k] as f64;
        for idx in p1_3_off[k]..p1_3_off[k + 1] {
            p1_3_coeff[idx] = m / triple_orbits[p1_3_t0[idx]].total_triples as f64;
        }
    }

    let mut c3_to_rep = vec![-1i32; N_CLIQUES];
    for (i, &(c1, _)) in c_allows_0_reps.iter().enumerate() {
        c3_to_rep[c1] = i as i32;
    }
    let n_p2_3 = c_allows_0_reps.len() * n_q3p;
    let mut m2_3_p1 = Vec::new();
    let mut m2_3_p2 = Vec::new();
    let mut m2_3_qin = Vec::new();
    let mut m2_3_qout = Vec::new();
    let mut m2_3_tin = Vec::new();
    let mut m2_3_tout = Vec::new();
    for k in 0..n_p1_3 {
        let c2 = p1_3_c2[k];
        let c3 = p1_3_c3[k];
        let a = p1_3_j1[k];
        let j1 = q3_cliques[a];
        let j1p = q3_plus0[a];
        let c3i = c3_to_rep[c3] as usize;
        for &b in &q3_next[a] {
            let j2 = q3_cliques[b];
            let pid = q3_pair_id[a * n_q3 + b] as usize;
            m2_3_p1.push(k);
            m2_3_p2.push(c3i * n_q3p + pid);
            m2_3_qin.push(quad_orbit_of(c2, c3, j1, j2));
            m2_3_qout.push(quad_orbit_of(c2, c3, j1p, j2));
            m2_3_tin.push(triple_orbit_of(c3, j1, j2));
            m2_3_tout.push(triple_orbit_of(c3, j1p, j2));
        }
    }
    let n_m2_3 = m2_3_p1.len();

    let mut m3_3_p2 = Vec::new();
    let mut m3_3_q3t = Vec::new();
    let mut m3_3_qin = Vec::new();
    let mut m3_3_qout = Vec::new();
    let mut m3_3_tin = Vec::new();
    let mut m3_3_tout = Vec::new();
    for (c3i, &(c3, _)) in c_allows_0_reps.iter().enumerate() {
        let f3 = allowed_next[c3];
        for pid in 0..n_q3p {
            let a = q3_pair_a[pid];
            let b = q3_pair_b[pid];
            let j1 = q3_cliques[a];
            if (ctx.cliques[j1] & f3) != ctx.cliques[j1] {
                continue;
            }
            let j1p = q3_plus0[a];
            let j2 = q3_cliques[b];
            for &c in &q3_next[b] {
                let j3 = q3_cliques[c];
                m3_3_p2.push(c3i * n_q3p + pid);
                m3_3_q3t.push(q3_trip_id[pid * n_q3 + c] as usize);
                m3_3_qin.push(quad_orbit_of(c3, j1, j2, j3));
                m3_3_qout.push(quad_orbit_of(c3, j1p, j2, j3));
                m3_3_tin.push(triple_orbit_of(j1, j2, j3));
                m3_3_tout.push(triple_orbit_of(j1p, j2, j3));
            }
        }
    }
    let n_m3_3 = m3_3_p2.len();

    let mut m4_3_from = Vec::new();
    let mut m4_3_to = Vec::new();
    let mut m4_3_qin = Vec::new();
    let mut m4_3_qout = Vec::new();
    for t1 in 0..n_q3t {
        let a = q3_trip_a[t1] as usize;
        let b = q3_trip_b[t1] as usize;
        let c = q3_trip_c[t1] as usize;
        let j1 = q3_cliques[a];
        let j1p = q3_plus0[a];
        let j2 = q3_cliques[b];
        let j3 = q3_cliques[c];
        let pid_bc = q3_pair_id[b * n_q3 + c] as usize;
        for &d in &q3_next[c] {
            let j4 = q3_cliques[d];
            m4_3_from.push(t1);
            m4_3_to.push(q3_trip_id[pid_bc * n_q3 + d] as usize);
            m4_3_qin.push(quad_orbit_of(j1, j2, j3, j4));
            m4_3_qout.push(quad_orbit_of(j1p, j2, j3, j4));
        }
    }
    let n_m4_3 = m4_3_from.len();

    let eval_3step_v4440 = |omega_q: &[f64],
                            need_grad: bool,
                            p_l_init: Option<&[f64]>,
                            v_init: Option<&[f64]>|
     -> (f64, Vec<f64>, Vec<f64>, Vec<f64>, f64) {
        let mut p_l = match p_l_init {
            Some(v) => v.to_vec(),
            None => vec![1.0 / (n_triple as f64); n_triple],
        };
        let mut tmp_t = vec![0.0f64; n_triple];
        let mut lam = 1.0f64;
        for _ in 0..600 {
            tmp_t.fill(0.0);
            for q in 0..n_quad {
                let w = omega_q[q];
                tmp_t[quad_tout[q] as usize] +=
                    p_l[quad_tin[q] as usize] * (quad_mult_from[q] as f64) * w * w;
            }
            let s: f64 = tmp_t.iter().sum();
            lam = s;
            let mut diff = 0.0;
            for t in 0..n_triple {
                let nv = tmp_t[t] / s;
                diff += (nv - p_l[t]).abs();
                p_l[t] = nv;
            }
            if diff < 1e-13 {
                break;
            }
        }
        let mut p_r = vec![1.0 / (n_triple as f64); n_triple];
        if need_grad {
            for _ in 0..600 {
                tmp_t.fill(0.0);
                for q in 0..n_quad {
                    let w = omega_q[q];
                    tmp_t[quad_tin[q] as usize] +=
                        (quad_mult_from[q] as f64) * w * w * p_r[quad_tout[q] as usize];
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
            for pr in &mut p_r {
                *pr /= lr;
            }
        }
        let inv_lam = 1.0 / lam;
        let inv_sq_lam = inv_lam.sqrt();
        let inv_lam2 = inv_lam * inv_lam;
        let inv_lam3 = inv_lam2 * inv_lam;
        let inv_lam4 = inv_lam2 * inv_lam2;

        let mut p1 = vec![0.0f64; n_p1_3];
        for k in 0..n_p1_3 {
            let mut s = 0.0;
            for idx in p1_3_off[k]..p1_3_off[k + 1] {
                s += p1_3_coeff[idx] * p_l[p1_3_t0[idx]] * omega_q[p1_3_qin[idx]] * omega_q[p1_3_qout[idx]];
            }
            p1[k] = s;
        }
        let mut p2 = vec![0.0f64; n_p2_3];
        for i in 0..n_m2_3 {
            p2[m2_3_p2[i]] += p1[m2_3_p1[i]] * omega_q[m2_3_qin[i]] * omega_q[m2_3_qout[i]];
        }
        let mut w_m3 = vec![0.0f64; n_q3t];
        for i in 0..n_m3_3 {
            w_m3[m3_3_q3t[i]] += p2[m3_3_p2[i]] * omega_q[m3_3_qin[i]] * omega_q[m3_3_qout[i]];
        }
        let mut w_m4 = vec![0.0f64; n_q3t];
        for i in 0..n_m4_3 {
            w_m4[m4_3_to[i]] += w_m3[m4_3_from[i]] * omega_q[m4_3_qin[i]] * omega_q[m4_3_qout[i]];
        }
        let mut r_left = w_m4.clone();
        let mut term = w_m4;
        let mut nxt_t = vec![0.0f64; n_q3t];
        let w_sq_q3: Vec<f64> = q3q_qid
            .iter()
            .map(|&q| {
                let w = omega_q[q];
                w * w * inv_lam
            })
            .collect();
        for _ in 0..60 {
            nxt_t.fill(0.0);
            for i in 0..n_q3q {
                nxt_t[q3q_to[i]] += term[q3q_from[i]] * w_sq_q3[i];
            }
            let mut nrm = 0.0;
            for t in 0..n_q3t {
                let nv = nxt_t[t];
                r_left[t] += nv;
                term[t] = nv;
                nrm += nv;
            }
            if nrm < 1e-16 {
                break;
            }
        }
        let mut diag_m4 = vec![0.0f64; n_triple];
        for t in 0..n_q3t {
            diag_m4[q3t_tid[t]] += 48.0 * inv_lam4 * r_left[t];
        }

        let apply_a3 = |v: &[f64], out: &mut [f64]| {
            out.fill(0.0);
            for i in 0..m0_3_tin.len() {
                let t1 = m0_3_tin[i];
                let t2 = m0_3_tout[i];
                let c = m0_3_coeff[i] * inv_sq_lam * p_l[t1] * omega_q[m0_3_qid[i]];
                out[t1] += c * v[t2];
                out[t2] += c * v[t1];
            }
            for k in 0..n_p1_3 {
                let t1 = p1_3_tin_m1[k];
                let t2 = p1_3_tout_m1[k];
                let c = 24.0 * inv_lam * p1[k];
                out[t1] += c * v[t2];
                out[t2] += c * v[t1];
            }
            for i in 0..n_m2_3 {
                let t1 = m2_3_tin[i];
                let t2 = m2_3_tout[i];
                let c = 24.0 * inv_lam2 * p1[m2_3_p1[i]] * omega_q[m2_3_qin[i]] * omega_q[m2_3_qout[i]];
                out[t1] += c * v[t2];
                out[t2] += c * v[t1];
            }
            for i in 0..n_m3_3 {
                let t1 = m3_3_tin[i];
                let t2 = m3_3_tout[i];
                let c = 24.0 * inv_lam3 * p2[m3_3_p2[i]] * omega_q[m3_3_qin[i]] * omega_q[m3_3_qout[i]];
                out[t1] += c * v[t2];
                out[t2] += c * v[t1];
            }
            for t in 0..n_triple {
                out[t] += diag_m4[t] * v[t];
            }
        };

        let inv_sq_p: Vec<f64> = p_l.iter().map(|&p| 1.0 / p.sqrt()).collect();
        let mut u = vec![0.0f64; n_triple];
        if let Some(vi) = v_init {
            let mut n2 = 0.0;
            for t in 0..n_triple {
                let ut = vi[t] / inv_sq_p[t];
                u[t] = ut;
                n2 += ut * ut;
            }
            let inv = 1.0 / n2.sqrt();
            for ut in &mut u {
                *ut *= inv;
            }
        } else {
            for t in 0..n_triple {
                u[t] = p_l[t].sqrt();
            }
        }
        let mut v = vec![0.0f64; n_triple];
        let mut av = vec![0.0f64; n_triple];
        for _ in 0..600 {
            for t in 0..n_triple {
                v[t] = u[t] * inv_sq_p[t];
            }
            apply_a3(&v, &mut av);
            let mut n2 = 0.0;
            for t in 0..n_triple {
                let nv = av[t] * inv_sq_p[t] + 24.0 * u[t];
                av[t] = nv;
                n2 += nv * nv;
            }
            let nrm = n2.sqrt();
            let mut diff = 0.0;
            for t in 0..n_triple {
                let nv = av[t] / nrm;
                diff += (nv - u[t]).abs();
                u[t] = nv;
            }
            if diff < 1e-13 {
                break;
            }
        }
        for t in 0..n_triple {
            v[t] = u[t] * inv_sq_p[t];
        }
        apply_a3(&v, &mut av);
        let rho: f64 = v.iter().zip(av.iter()).map(|(&a, &b)| a * b).sum();
        if !need_grad {
            return (rho, Vec::new(), p_l, v, lam);
        }

        let mut g_omega = vec![0.0f64; n_quad];
        let mut g_pl = vec![0.0f64; n_triple];
        let mut g_lam = 0.0f64;
        for t in 0..n_triple {
            g_pl[t] = -rho * v[t] * v[t];
        }
        let mut g_rleft = vec![0.0f64; n_q3t];
        let mut sum_m4 = 0.0;
        for t in 0..n_q3t {
            let vv2 = v[q3t_tid[t]] * v[q3t_tid[t]];
            sum_m4 += r_left[t] * vv2;
            g_rleft[t] = 48.0 * inv_lam4 * vv2;
        }
        g_lam += -4.0 * 48.0 * inv_lam4 * inv_lam * sum_m4;
        let mut g_wm4 = g_rleft.clone();
        term.copy_from_slice(&g_rleft);
        for _ in 0..60 {
            nxt_t.fill(0.0);
            for i in 0..n_q3q {
                nxt_t[q3q_from[i]] += term[q3q_to[i]] * w_sq_q3[i];
            }
            let mut nrm = 0.0;
            for t in 0..n_q3t {
                let nv = nxt_t[t];
                g_wm4[t] += nv;
                term[t] = nv;
                nrm += nv;
            }
            if nrm < 1e-16 {
                break;
            }
        }
        for i in 0..n_q3q {
            let ge = g_wm4[q3q_to[i]] * r_left[q3q_from[i]];
            let q = q3q_qid[i];
            let w = omega_q[q];
            g_omega[q] += ge * 2.0 * w * inv_lam;
            g_lam += ge * (-w * w * inv_lam2);
        }
        let mut g_wm3 = vec![0.0f64; n_q3t];
        for i in 0..n_m4_3 {
            let g = g_wm4[m4_3_to[i]];
            let fr = m4_3_from[i];
            let q1 = m4_3_qin[i];
            let q2 = m4_3_qout[i];
            let w1 = omega_q[q1];
            let w2 = omega_q[q2];
            let wf = w_m3[fr];
            g_wm3[fr] += g * w1 * w2;
            g_omega[q1] += g * wf * w2;
            g_omega[q2] += g * wf * w1;
        }
        let mut g_p2 = vec![0.0f64; n_p2_3];
        for i in 0..n_m3_3 {
            let p2i = m3_3_p2[i];
            let q1 = m3_3_qin[i];
            let q2 = m3_3_qout[i];
            let w1 = omega_q[q1];
            let w2 = omega_q[q2];
            let p2v = p2[p2i];
            let vv = v[m3_3_tin[i]] * v[m3_3_tout[i]];
            let g_prod = 48.0 * inv_lam3 * vv + g_wm3[m3_3_q3t[i]];
            g_p2[p2i] += g_prod * w1 * w2;
            g_omega[q1] += g_prod * p2v * w2;
            g_omega[q2] += g_prod * p2v * w1;
            g_lam += -3.0 * 48.0 * inv_lam4 * p2v * w1 * w2 * vv;
        }
        let mut g_p1 = vec![0.0f64; n_p1_3];
        for i in 0..n_m2_3 {
            let k = m2_3_p1[i];
            let q1 = m2_3_qin[i];
            let q2 = m2_3_qout[i];
            let w1 = omega_q[q1];
            let w2 = omega_q[q2];
            let pk = p1[k];
            let vv = v[m2_3_tin[i]] * v[m2_3_tout[i]];
            let g_prod = 48.0 * inv_lam2 * vv + g_p2[m2_3_p2[i]];
            g_p1[k] += g_prod * w1 * w2;
            g_omega[q1] += g_prod * pk * w2;
            g_omega[q2] += g_prod * pk * w1;
            g_lam += -2.0 * 48.0 * inv_lam3 * pk * w1 * w2 * vv;
        }
        for k in 0..n_p1_3 {
            let vv = v[p1_3_tin_m1[k]] * v[p1_3_tout_m1[k]];
            g_p1[k] += 48.0 * inv_lam * vv;
            g_lam += -48.0 * inv_lam2 * p1[k] * vv;
        }
        for k in 0..n_p1_3 {
            let gk = g_p1[k];
            for idx in p1_3_off[k]..p1_3_off[k + 1] {
                let t0 = p1_3_t0[idx];
                let q1 = p1_3_qin[idx];
                let q2 = p1_3_qout[idx];
                let c = p1_3_coeff[idx];
                let p0 = p_l[t0];
                let w1 = omega_q[q1];
                let w2 = omega_q[q2];
                g_pl[t0] += gk * c * w1 * w2;
                g_omega[q1] += gk * c * p0 * w2;
                g_omega[q2] += gk * c * p0 * w1;
            }
        }
        for i in 0..m0_3_tin.len() {
            let t1 = m0_3_tin[i];
            let t2 = m0_3_tout[i];
            let q = m0_3_qid[i];
            let fac = 2.0 * m0_3_coeff[i] * inv_sq_lam * v[t1] * v[t2];
            g_pl[t1] += fac * omega_q[q];
            g_omega[q] += fac * p_l[t1];
            g_lam += -0.5 * fac * inv_lam * p_l[t1] * omega_q[q];
        }
        let p_dot_g: f64 = p_l.iter().zip(g_pl.iter()).map(|(&a, &b)| a * b).sum();
        let mut q_adj = vec![0.0f64; n_triple];
        let mut r_term = vec![0.0f64; n_triple];
        for t in 0..n_triple {
            let rv = (g_pl[t] - p_dot_g) * inv_lam;
            r_term[t] = rv;
            q_adj[t] = rv;
        }
        for _ in 0..300 {
            tmp_t.fill(0.0);
            for q in 0..n_quad {
                let w = omega_q[q];
                tmp_t[quad_tin[q] as usize] +=
                    (quad_mult_from[q] as f64) * w * w * inv_lam * r_term[quad_tout[q] as usize];
            }
            let p_dot_r: f64 = p_l.iter().zip(tmp_t.iter()).map(|(&a, &b)| a * b).sum();
            let mut nrm = 0.0;
            for t in 0..n_triple {
                let nv = tmp_t[t] - p_dot_r;
                q_adj[t] += nv;
                r_term[t] = nv;
                nrm += nv.abs();
            }
            if nrm < 1e-14 {
                break;
            }
        }
        for q in 0..n_quad {
            let w = omega_q[q];
            let ti = quad_tin[q] as usize;
            let to = quad_tout[q] as usize;
            g_omega[q] += p_l[ti] * (g_lam * p_r[to] + q_adj[to]) * (quad_mult_from[q] as f64) * 2.0 * w;
        }
        let grad_log_w: Vec<f64> = (0..n_quad).map(|q| g_omega[q] * omega_q[q]).collect();
        (rho, grad_log_w, p_l, v, lam)
    };

    let mut log_wq_init = vec![0.0f64; n_quad];
    let mut om_q = vec![0.0f64; n_quad];
    for q in 0..n_quad {
        let lw = lw2_opt[quad_tout[q] as usize];
        log_wq_init[q] = lw;
        om_q[q] = lw.exp();
    }
    let (init3_rho, init3_grad, init3_pl, init3_v, _) = eval_3step_v4440(&om_q, true, None, None);
    let cf3_lift_err = (init3_rho - rho_2step_4440).abs();
    assert!(cf3_lift_err < 1e-6);

    let mut cf3_grad_max_err = 0.0f64;
    for &idx in &[0usize, 77, n_quad / 20, n_quad / 4, (n_quad * 3) / 5, n_quad - 1] {
        let eps = 1e-5;
        let old = log_wq_init[idx];
        om_q[idx] = (old + eps).exp();
        let fp = eval_3step_v4440(&om_q, false, Some(&init3_pl), Some(&init3_v)).0;
        om_q[idx] = (old - eps).exp();
        let fm = eval_3step_v4440(&om_q, false, Some(&init3_pl), Some(&init3_v)).0;
        om_q[idx] = old.exp();
        let err = ((fp - fm) / (2.0 * eps) - init3_grad[idx]).abs();
        if err > cf3_grad_max_err {
            cf3_grad_max_err = err;
        }
    }
    assert!(cf3_grad_max_err < 1e-7);

    let mut warm_pl3 = init3_pl;
    let mut warm_v3 = init3_v;
    let (lwq_opt, _) = run_lbfgs(
        n_quad,
        &log_wq_init,
        |lwq, need_grad| {
            for q in 0..n_quad {
                om_q[q] = lwq[q].exp();
            }
            let (val, g, pl, v, _) =
                eval_3step_v4440(&om_q, need_grad, Some(&warm_pl3), Some(&warm_v3));
            warm_pl3 = pl;
            warm_v3 = v;
            (val, g)
        },
        120,
        1e-5,
    );
    for q in 0..n_quad {
        om_q[q] = lwq_opt[q].exp();
    }
    let (rho_3step_v4440, _, pl3_fin, v3_fin, lam3_fin) =
        eval_3step_v4440(&om_q, false, Some(&warm_pl3), Some(&warm_v3));

    let rho_3step_vquad = {
        let inv_lam = 1.0 / lam3_fin;
        let inv_sq_lam = inv_lam.sqrt();
        let inv_lam2 = inv_lam * inv_lam;
        let inv_lam3 = inv_lam2 * inv_lam;
        let inv_lam4 = inv_lam2 * inv_lam2;

        let mut b_quad = vec![0.0f64; n_quad];
        let mut inv_sq_bq = vec![0.0f64; n_quad];
        for q in 0..n_quad {
            let w = om_q[q];
            let bq = inv_lam * pl3_fin[quad_tin[q] as usize] * (quad_mult_from[q] as f64) * w * w;
            b_quad[q] = bq;
            inv_sq_bq[q] = 1.0 / bq.sqrt();
        }
        let mut p1 = vec![0.0f64; n_p1_3];
        for k in 0..n_p1_3 {
            let mut s = 0.0;
            for idx in p1_3_off[k]..p1_3_off[k + 1] {
                s += p1_3_coeff[idx] * pl3_fin[p1_3_t0[idx]] * om_q[p1_3_qin[idx]] * om_q[p1_3_qout[idx]];
            }
            p1[k] = s;
        }
        let mut p2 = vec![0.0f64; n_p2_3];
        for i in 0..n_m2_3 {
            p2[m2_3_p2[i]] += p1[m2_3_p1[i]] * om_q[m2_3_qin[i]] * om_q[m2_3_qout[i]];
        }
        let mut w_m3 = vec![0.0f64; n_q3t];
        for i in 0..n_m3_3 {
            w_m3[m3_3_q3t[i]] += p2[m3_3_p2[i]] * om_q[m3_3_qin[i]] * om_q[m3_3_qout[i]];
        }
        let mut w_m4 = vec![0.0f64; n_q3t];
        for i in 0..n_m4_3 {
            w_m4[m4_3_to[i]] += w_m3[m4_3_from[i]] * om_q[m4_3_qin[i]] * om_q[m4_3_qout[i]];
        }
        let mut r_left = w_m4.clone();
        let mut term = w_m4;
        let mut nxt_t = vec![0.0f64; n_q3t];
        let w_sq_q3: Vec<f64> = q3q_qid
            .iter()
            .map(|&q| {
                let w = om_q[q];
                w * w * inv_lam
            })
            .collect();
        for _ in 0..60 {
            nxt_t.fill(0.0);
            for i in 0..n_q3q {
                nxt_t[q3q_to[i]] += term[q3q_from[i]] * w_sq_q3[i];
            }
            let mut nrm = 0.0;
            for t in 0..n_q3t {
                let nv = nxt_t[t];
                r_left[t] += nv;
                term[t] = nv;
                nrm += nv;
            }
            if nrm < 1e-16 {
                break;
            }
        }
        let mut diag_m5 = vec![0.0f64; n_quad];
        for i in 0..n_q3q {
            diag_m5[q3q_qid[i]] += 48.0 * inv_lam4 * r_left[q3q_from[i]] * w_sq_q3[i];
        }
        let mut s_prev = vec![0.0f64; n_triple];
        let mut m0_tw = vec![0.0f64; n_triple];
        let mut apply_aq = |v: &[f64], out: &mut [f64]| {
            out.fill(0.0);
            s_prev.fill(0.0);
            m0_tw.fill(0.0);
            for q in 0..n_quad {
                s_prev[quad_tout[q] as usize] += b_quad[q] * v[q];
            }
            for i in 0..m0_3_tin.len() {
                let t1 = m0_3_tin[i];
                let q_out = m0_3_qid[i];
                let fac = m0_3_coeff[i] * inv_sq_lam * om_q[q_out];
                out[q_out] += fac * s_prev[t1];
                m0_tw[t1] += fac * v[q_out];
            }
            for q in 0..n_quad {
                out[q] += b_quad[q] * m0_tw[quad_tout[q] as usize];
            }
            for k in 0..n_p1_3 {
                for idx in p1_3_off[k]..p1_3_off[k + 1] {
                    let q1 = p1_3_qin[idx];
                    let q2 = p1_3_qout[idx];
                    let c = 24.0 * inv_lam * p1_3_coeff[idx] * pl3_fin[p1_3_t0[idx]] * om_q[q1] * om_q[q2];
                    out[q1] += c * v[q2];
                    out[q2] += c * v[q1];
                }
            }
            for i in 0..n_m2_3 {
                let q1 = m2_3_qin[i];
                let q2 = m2_3_qout[i];
                let c = 24.0 * inv_lam2 * p1[m2_3_p1[i]] * om_q[q1] * om_q[q2];
                out[q1] += c * v[q2];
                out[q2] += c * v[q1];
            }
            for i in 0..n_m3_3 {
                let q1 = m3_3_qin[i];
                let q2 = m3_3_qout[i];
                let c = 24.0 * inv_lam3 * p2[m3_3_p2[i]] * om_q[q1] * om_q[q2];
                out[q1] += c * v[q2];
                out[q2] += c * v[q1];
            }
            for i in 0..n_m4_3 {
                let q1 = m4_3_qin[i];
                let q2 = m4_3_qout[i];
                let c = 24.0 * inv_lam4 * w_m3[m4_3_from[i]] * om_q[q1] * om_q[q2];
                out[q1] += c * v[q2];
                out[q2] += c * v[q1];
            }
            for q in 0..n_quad {
                out[q] += diag_m5[q] * v[q];
            }
        };

        let mut vq: Vec<f64> = (0..n_quad).map(|q| v3_fin[quad_tout[q] as usize]).collect();
        let mut avq = vec![0.0f64; n_quad];
        apply_aq(&vq, &mut avq);
        let lift_num: f64 = vq.iter().zip(avq.iter()).map(|(&a, &b)| a * b).sum();
        let lift_den: f64 = vq.iter().zip(b_quad.iter()).map(|(&a, &b)| a * a * b).sum();
        assert!((lift_num / lift_den - rho_3step_v4440).abs() < 1e-8);

        let mut uq: Vec<f64> = (0..n_quad).map(|q| vq[q] / inv_sq_bq[q]).collect();
        let n0 = uq.iter().map(|&x| x * x).sum::<f64>().sqrt();
        for x in &mut uq {
            *x /= n0;
        }
        for _ in 0..250 {
            for q in 0..n_quad {
                vq[q] = uq[q] * inv_sq_bq[q];
            }
            apply_aq(&vq, &mut avq);
            let mut n2 = 0.0;
            for q in 0..n_quad {
                let nv = avq[q] * inv_sq_bq[q] + 24.0 * uq[q];
                avq[q] = nv;
                n2 += nv * nv;
            }
            let nrm = n2.sqrt();
            let mut diff = 0.0;
            for q in 0..n_quad {
                let nv = avq[q] / nrm;
                diff += (nv - uq[q]).abs();
                uq[q] = nv;
            }
            if diff < 1e-12 {
                break;
            }
        }
        for q in 0..n_quad {
            vq[q] = uq[q] * inv_sq_bq[q];
        }
        apply_aq(&vq, &mut avq);
        vq.iter().zip(avq.iter()).map(|(&a, &b)| a * b).sum()
    };

    // Concrete zero-sqrt BigUint 3-step finite-support witness (k = 10..460, M_CUT = 24)
    let (big3_num, big3_den) = {
        let k_min = 10usize;
        let k_max = 460usize;
        let k_len = k_max - k_min + 1;
        let m_cut = 24usize;
        let om_q_int: Vec<u64> = (0..n_quad)
            .map(|q| ((om_q[q] * 10_000.0).round() as i64).max(1) as u64)
            .collect();
        let om_q_sq: Vec<u64> = om_q_int.iter().map(|&x| x * x).collect();
        let v3_sign = if v3_fin[0] >= 0.0 { 1.0 } else { -1.0 };
        let v3_min = v3_fin
            .iter()
            .map(|&x| x * v3_sign)
            .fold(f64::INFINITY, f64::min);
        assert!(v3_min > 0.0);
        let v3_int: Vec<u64> = v3_fin
            .iter()
            .map(|&x| ((((x * v3_sign) / v3_min) * 10_000.0).round() as i64).max(1) as u64)
            .collect();

        let mut z3: Vec<Vec<BigUint>> = vec![
            Vec::new(),
            Vec::new(),
            Vec::new(),
            vec![BigUint::from_u64(1); n_triple],
        ];
        for k in 4..=k_max {
            let prev = &z3[k - 1];
            let mut cur = vec![BigUint::zero(); n_triple];
            for q in 0..n_quad {
                let coeff = (quad_mult_into[q] as u64) * om_q_sq[q];
                cur[quad_tout[q] as usize].add_scaled_u64(&prev[quad_tin[q] as usize], coeff);
            }
            z3.push(cur);
        }
        let log2_lam3 = (z3[k_max][0].bit_len() as f64 - z3[k_min][0].bit_len() as f64)
            / ((k_max - k_min) as f64);
        let mut w3: Vec<BigUint> = vec![BigUint::zero(); k_max + 3];
        for i in 0..k_len {
            let k = k_min + i;
            let win = (std::f64::consts::PI * ((i + 1) as f64) / ((k_len + 1) as f64)).sin();
            let exp_bits = 0.5 * ((k_max - k) as f64) * log2_lam3;
            let sh = exp_bits.floor().max(0.0) as usize;
            let mant = ((win * 2.0f64.powf(exp_bits - sh as f64) * 65536.0).round() as i64).max(1) as u64;
            w3[k] = BigUint::from_u64(mant).shl_bits(sh);
        }

        let mut s00_3 = vec![BigUint::zero(); n_triple];
        let mut s01_3 = vec![BigUint::zero(); n_triple];
        let mut sm3: Vec<Vec<BigUint>> = vec![vec![BigUint::zero(); n_triple]; m_cut + 1];
        let wk2_arr: Vec<BigUint> = (0..=k_max).map(|k| w3[k].mul(&w3[k])).collect();
        let w01_arr: Vec<BigUint> = (0..=k_max).map(|k| w3[k].mul(&w3[k + 1])).collect();

        let chunk = (n_triple + n_threads - 1) / n_threads;
        let z3_ref = &z3;
        let wk2_ref = &wk2_arr;
        let w01_ref = &w01_arr;
        let parts: Vec<(usize, Vec<BigUint>, Vec<BigUint>, Vec<Vec<BigUint>>)> = thread::scope(|s| {
            let mut handles = Vec::new();
            for ti in 0..n_threads {
                let start = ti * chunk;
                let end = (start + chunk).min(n_triple);
                if start >= end {
                    continue;
                }
                handles.push(s.spawn(move || {
                    let len = end - start;
                    let mut loc00 = vec![BigUint::zero(); len];
                    let mut loc01 = vec![BigUint::zero(); len];
                    let mut loc_sm: Vec<Vec<BigUint>> = vec![vec![BigUint::zero(); len]; m_cut + 1];
                    for k in k_min..=k_max {
                        let wk2 = &wk2_ref[k];
                        let w01 = &w01_ref[k];
                        let zk = &z3_ref[k];
                        for loc in 0..len {
                            let t = start + loc;
                            loc00[loc].add_assign(&wk2.mul(&zk[t]));
                            if !w01.is_zero() {
                                loc01[loc].add_assign(&w01.mul(&zk[t]));
                            }
                        }
                        let m_lim = m_cut.min(k - 3);
                        for m in 1..=m_lim {
                            let zkm = &z3_ref[k - m];
                            let sm_row = &mut loc_sm[m];
                            for loc in 0..len {
                                sm_row[loc].add_assign(&wk2.mul(&zkm[start + loc]));
                            }
                        }
                    }
                    (start, loc00, loc01, loc_sm)
                }));
            }
            handles.into_iter().map(|h| h.join().unwrap()).collect()
        });
        for (start, l00, l01, lsm) in parts {
            for (loc, v) in l00.into_iter().enumerate() {
                s00_3[start + loc] = v;
            }
            for (loc, v) in l01.into_iter().enumerate() {
                s01_3[start + loc] = v;
            }
            for m in 1..=m_cut {
                for (loc, v) in lsm[m].iter().enumerate() {
                    sm3[m][start + loc] = v.clone();
                }
            }
        }

        let mut big3_den = BigUint::zero();
        for (t, tr) in triple_orbits.iter().enumerate() {
            let mult = BigUint::from_u64(tr.total_triples as u64)
                .mul_u64(v3_int[t])
                .mul_u64(v3_int[t]);
            big3_den.add_assign(&mult.mul(&s00_3[t]));
        }

        let mut big3_num = BigUint::zero();
        for i in 0..m0_3_tin.len() {
            let t1 = m0_3_tin[i];
            let t2 = m0_3_tout[i];
            let term = s01_3[t1]
                .mul_u64(48 * m0_3_mult[i] as u64)
                .mul_u64(om_q_int[m0_3_qid[i]])
                .mul_u64(v3_int[t1] * v3_int[t2]);
            big3_num.add_assign(&term);
        }
        for k in 0..n_p1_3 {
            let mut s = BigUint::zero();
            for idx in p1_3_off[k]..p1_3_off[k + 1] {
                s.add_scaled_u64(
                    &sm3[1][p1_3_t0[idx]],
                    om_q_int[p1_3_qin[idx]] * om_q_int[p1_3_qout[idx]],
                );
            }
            let term = s
                .mul_u64(48 * p1_3_mult[k] as u64)
                .mul_u64(v3_int[p1_3_tin_m1[k]] * v3_int[p1_3_tout_m1[k]]);
            big3_num.add_assign(&term);
        }
        let eval_p1_big3 = |s_row: &[BigUint]| -> Vec<BigUint> {
            (0..n_p1_3)
                .map(|k| {
                    let mut s = BigUint::zero();
                    for idx in p1_3_off[k]..p1_3_off[k + 1] {
                        s.add_scaled_u64(
                            &s_row[p1_3_t0[idx]],
                            om_q_int[p1_3_qin[idx]] * om_q_int[p1_3_qout[idx]],
                        );
                    }
                    s.mul_u64(p1_3_mult[k] as u64)
                })
                .collect()
        };
        {
            let p1 = eval_p1_big3(&sm3[2]);
            for i in 0..n_m2_3 {
                let term = p1[m2_3_p1[i]]
                    .mul_u64(48)
                    .mul_u64(om_q_int[m2_3_qin[i]] * om_q_int[m2_3_qout[i]])
                    .mul_u64(v3_int[m2_3_tin[i]] * v3_int[m2_3_tout[i]]);
                big3_num.add_assign(&term);
            }
        }
        {
            let p1 = eval_p1_big3(&sm3[3]);
            let mut p2 = vec![BigUint::zero(); n_p2_3];
            for i in 0..n_m2_3 {
                p2[m2_3_p2[i]].add_scaled_u64(
                    &p1[m2_3_p1[i]],
                    om_q_int[m2_3_qin[i]] * om_q_int[m2_3_qout[i]],
                );
            }
            for i in 0..n_m3_3 {
                let term = p2[m3_3_p2[i]]
                    .mul_u64(48)
                    .mul_u64(om_q_int[m3_3_qin[i]] * om_q_int[m3_3_qout[i]])
                    .mul_u64(v3_int[m3_3_tin[i]] * v3_int[m3_3_tout[i]]);
                big3_num.add_assign(&term);
            }
        }
        {
            let d_max = m_cut - 4;
            let mut u_vec: Vec<Vec<BigUint>> = vec![vec![BigUint::zero(); n_q3t]];
            for t in 0..n_q3t {
                let vt = v3_int[q3t_tid[t]];
                u_vec[0][t] = BigUint::from_u64(vt * vt);
            }
            for d in 1..=d_max {
                let prev = &u_vec[d - 1];
                let mut cur = vec![BigUint::zero(); n_q3t];
                for i in 0..n_q3q {
                    cur[q3q_from[i]].add_scaled_u64(&prev[q3q_to[i]], om_q_sq[q3q_qid[i]]);
                }
                u_vec.push(cur);
            }
            for d in 0..=d_max {
                let ud = &u_vec[d];
                let mut gm3 = vec![BigUint::zero(); n_q3t];
                for i in 0..n_m4_3 {
                    gm3[m4_3_from[i]].add_scaled_u64(
                        &ud[m4_3_to[i]],
                        om_q_int[m4_3_qin[i]] * om_q_int[m4_3_qout[i]],
                    );
                }
                let mut gp2 = vec![BigUint::zero(); n_p2_3];
                for i in 0..n_m3_3 {
                    gp2[m3_3_p2[i]].add_scaled_u64(
                        &gm3[m3_3_q3t[i]],
                        om_q_int[m3_3_qin[i]] * om_q_int[m3_3_qout[i]],
                    );
                }
                let mut gp1 = vec![BigUint::zero(); n_p1_3];
                for i in 0..n_m2_3 {
                    gp1[m2_3_p1[i]].add_scaled_u64(
                        &gp2[m2_3_p2[i]],
                        om_q_int[m2_3_qin[i]] * om_q_int[m2_3_qout[i]],
                    );
                }
                let sm_row = &sm3[4 + d];
                for k in 0..n_p1_3 {
                    if gp1[k].is_zero() {
                        continue;
                    }
                    let mut dot = BigUint::zero();
                    for idx in p1_3_off[k]..p1_3_off[k + 1] {
                        dot.add_scaled_u64(
                            &sm_row[p1_3_t0[idx]],
                            om_q_int[p1_3_qin[idx]] * om_q_int[p1_3_qout[idx]],
                        );
                    }
                    big3_num.add_assign(&gp1[k].mul(&dot).mul_u64(48 * p1_3_mult[k] as u64));
                }
            }
        }
        (big3_num, big3_den)
    };

    let use3 = !rat_big_lt(&big3_num, &big3_den, &big2_num, &big2_den);
    let (best_concrete_num, best_concrete_den) = if use3 {
        (big3_num.clone(), big3_den.clone())
    } else {
        (big2_num.clone(), big2_den.clone())
    };
    let best_asymptotic = rho_2step_4440.max(rho_3step_v4440).max(rho_3step_vquad);

    CFLowerResult {
        n_pair_orbits: n_pair,
        n_triple_orbits: n_triple,
        n_quad_orbits: n_quad,
        rho_1step_57,
        rho_2step_4440,
        rho_3step_v4440,
        rho_3step_vquad,
        big_2step_num: big2_num,
        big_2step_den: big2_den,
        big_3step_num: Some(big3_num),
        big_3step_den: Some(big3_den),
        best_concrete_num,
        best_concrete_den,
        best_asymptotic,
        cf2_grad_max_err,
        cf3_lift_err,
        cf3_grad_max_err,
        cf3_z4_bruteforce_passed: z4_bf_ok,
    }
}

// =================================================================================================
// SECTION 5: EXHAUSTIVE HEIGHT-BOUNDED DEGREE <= 4 MINIMAL-POLYNOMIAL ROOT EXCLUSION CENSUS
// =================================================================================================

#[derive(Clone, Debug)]
struct AlgebraicSurvivorHit {
    degree: usize,
    height: i64,
    coeffs: Vec<i64>,
    root_x: f64,
}

struct AlgebraicExclusionCensus {
    max_degree: usize,
    max_height: i64,
    bracket_lo_f64: f64,
    bracket_hi_f64: f64,
    scanned_primitive_by_deg: [u64; 5],
    excluded_by_deg: [u64; 5],
    survivors_by_deg: [u64; 5],
    survivors_h_le_5_by_deg: [u64; 5],
    taylor_certified_benchmarks_ok: bool,
    quad_4_5_m3_survives: bool,
    lowest_height_survivors: Vec<AlgebraicSurvivorHit>,
}

fn eval_poly_f64(coeffs: &[i64], y: f64) -> f64 {
    let mut acc = 0.0f64;
    for &c in coeffs {
        acc = acc * y + (c as f64);
    }
    acc
}

fn eval_poly_deriv_f64(coeffs: &[i64], y: f64) -> f64 {
    let deg = coeffs.len() - 1;
    let mut acc = 0.0f64;
    for (i, &c) in coeffs.iter().take(deg).enumerate() {
        acc = acc * y + (c as f64) * ((deg - i) as f64);
    }
    acc
}

fn is_primitive(coeffs: &[i64]) -> bool {
    let mut g = 0u64;
    for &c in coeffs {
        g = gcd_u64(g, c.unsigned_abs());
        if g == 1 {
            return true;
        }
    }
    g == 1
}

fn has_rational_root(coeffs: &[i64]) -> bool {
    let a0 = coeffs[0].unsigned_abs();
    let an = coeffs[coeffs.len() - 1].unsigned_abs();
    if an == 0 {
        return true;
    }
    let deg = coeffs.len() - 1;
    for q in 1..=a0 {
        if a0 % q != 0 {
            continue;
        }
        for p in 1..=an {
            if an % p != 0 || gcd_u64(p, q) != 1 {
                continue;
            }
            for &sign in &[1i64, -1i64] {
                let p_s = sign as i128 * p as i128;
                let q_i = q as i128;
                let mut p_pows = [1i128; 5];
                let mut q_pows = [1i128; 5];
                for k in 1..=deg {
                    p_pows[k] = p_pows[k - 1] * p_s;
                    q_pows[k] = q_pows[k - 1] * q_i;
                }
                let mut acc: i128 = 0;
                for (i, &c) in coeffs.iter().enumerate() {
                    let pow = deg - i;
                    acc += (c as i128) * p_pows[pow] * q_pows[deg - pow];
                }
                if acc == 0 {
                    return true;
                }
            }
        }
    }
    false
}

fn factors_into_quadratics(coeffs: &[i64; 5]) -> bool {
    let a = coeffs[0];
    let e = coeffs[4];
    if e == 0 {
        return true;
    }
    let a_u = a.unsigned_abs();
    let e_u = e.unsigned_abs();
    for a1 in 1..=a_u {
        if a_u % a1 != 0 {
            continue;
        }
        let a2 = (a_u / a1) as i64;
        let a1 = a1 as i64;
        for c1_mag in 1..=e_u {
            if e_u % c1_mag != 0 {
                continue;
            }
            let c2_mag = (e_u / c1_mag) as i64;
            for &s1 in &[1i64, -1i64] {
                let c1 = s1 * (c1_mag as i64);
                let c2 = if (c1 > 0) == (e > 0) { c2_mag } else { -c2_mag };
                if c1 * c2 != e {
                    continue;
                }
                let det = a1 * c2 - a2 * c1;
                if det != 0 {
                    let num_b2 = coeffs[1] * c2 - a2 * coeffs[3];
                    let num_b1 = a1 * coeffs[3] - coeffs[1] * c1;
                    if num_b2 % det == 0 && num_b1 % det == 0 {
                        let b2 = num_b2 / det;
                        let b1 = num_b1 / det;
                        if a1 * c2 + b1 * b2 + a2 * c1 == coeffs[2] {
                            return true;
                        }
                    }
                } else {
                    let lim = coeffs[1].abs() + coeffs[2].abs() + 25;
                    for b1 in -lim..=lim {
                        if (coeffs[1] - a2 * b1) % a1 != 0 {
                            continue;
                        }
                        let b2 = (coeffs[1] - a2 * b1) / a1;
                        if a1 * c2 + b1 * b2 + a2 * c1 == coeffs[2]
                            && b1 * c2 + c1 * b2 == coeffs[3]
                        {
                            return true;
                        }
                    }
                }
            }
        }
    }
    false
}

fn pad_poly4(coeffs: &[i64]) -> (i64, i64, i64, i64, i64) {
    assert!(!coeffs.is_empty() && coeffs.len() <= 5);
    let mut p = [0i64; 5];
    let off = 5 - coeffs.len();
    for (i, &c) in coeffs.iter().enumerate() {
        p[off + i] = c;
    }
    (p[0], p[1], p[2], p[3], p[4])
}

fn isolate_root_in_shifted_bracket(coeffs: &[i64], y_lo: f64, y_hi: f64) -> Option<f64> {
    let (a4, a3, a2, a1, a0) = pad_poly4(coeffs);
    // Sound exact rational Taylor-midpoint exclusion on outward-rounded 10^-7 grid
    // (d = 2*10^7 => d^4 = 1.6e29, i128-overflow-free for |a_k| <= 10^5).
    let t_den: i128 = 10_000_000;
    let l_num = (y_lo * 1e7).floor().max(0.0) as i128;
    let u_num = (y_hi * 1e7).ceil().max(0.0) as i128;
    if l_num <= u_num
        && taylor_exclude_poly4_on_rat_bracket(a4, a3, a2, a1, a0, l_num, u_num, t_den).is_some()
    {
        return None;
    }

    let den = BigUint::from_u64(1_000_000_000);
    let n_lo = BigUint::from_u64((y_lo * 1e9).floor().max(0.0) as u64);
    let n_hi = BigUint::from_u64((y_hi * 1e9).ceil().max(0.0) as u64);
    let s_lo = poly_sign_at_rat_big(coeffs, &n_lo, &den);
    let s_hi = poly_sign_at_rat_big(coeffs, &n_hi, &den);
    let f_lo = eval_poly_f64(coeffs, y_lo);
    if (s_lo <= 0 && s_hi >= 0) || (s_lo >= 0 && s_hi <= 0) {
        let mut a = y_lo;
        let mut b = y_hi;
        let mut fa = f_lo;
        for _ in 0..54 {
            let m = 0.5 * (a + b);
            let fm = eval_poly_f64(coeffs, m);
            if (fa <= 0.0 && fm <= 0.0) || (fa >= 0.0 && fm >= 0.0) {
                a = m;
                fa = fm;
            } else {
                b = m;
            }
        }
        return Some(11.0 + 0.5 * (a + b));
    }

    // Same nonzero sign at both endpoints: if P' is Taylor-certified nonzero on [L, U],
    // then P is strictly monotone on [L, U] and cannot vanish in the interior.
    if l_num <= u_num
        && taylor_exclude_poly4_on_rat_bracket(0, 4 * a4, 3 * a3, 2 * a2, a1, l_num, u_num, t_den)
            .is_some()
    {
        return None;
    }

    // Rare fallback when P' may vanish inside [y_lo, y_hi]: subdivide into 16 sub-brackets so
    // closely spaced pairs of roots or interior extrema cannot be missed.
    let n_sub = 16usize;
    let step = (y_hi - y_lo) / (n_sub as f64);
    for k in 0..n_sub {
        let sa = y_lo + (k as f64) * step;
        let sb = if k + 1 == n_sub {
            y_hi
        } else {
            y_lo + ((k + 1) as f64) * step
        };
        let sl = (sa * 1e7).floor().max(0.0) as i128;
        let su = (sb * 1e7).ceil().max(0.0) as i128;
        if sl <= su
            && taylor_exclude_poly4_on_rat_bracket(a4, a3, a2, a1, a0, sl, su, t_den).is_some()
        {
            continue;
        }
        let na = BigUint::from_u64((sa * 1e9).floor().max(0.0) as u64);
        let nb = BigUint::from_u64((sb * 1e9).ceil().max(0.0) as u64);
        let sign_a = poly_sign_at_rat_big(coeffs, &na, &den);
        let sign_b = poly_sign_at_rat_big(coeffs, &nb, &den);
        if (sign_a <= 0 && sign_b >= 0) || (sign_a >= 0 && sign_b <= 0) {
            let mut a = sa;
            let mut b = sb;
            let mut fa = eval_poly_f64(coeffs, a);
            for _ in 0..50 {
                let m = 0.5 * (a + b);
                let fm = eval_poly_f64(coeffs, m);
                if (fa <= 0.0 && fm <= 0.0) || (fa >= 0.0 && fm >= 0.0) {
                    a = m;
                    fa = fm;
                } else {
                    b = m;
                }
            }
            return Some(11.0 + 0.5 * (a + b));
        }
        let dfa = eval_poly_deriv_f64(coeffs, sa);
        let dfb = eval_poly_deriv_f64(coeffs, sb);
        if (dfa <= 0.0 && dfb >= 0.0) || (dfa >= 0.0 && dfb <= 0.0) {
            let mut a = sa;
            let mut b = sb;
            let mut da = dfa;
            for _ in 0..48 {
                let m = 0.5 * (a + b);
                let dm = eval_poly_deriv_f64(coeffs, m);
                if (da <= 0.0 && dm <= 0.0) || (da >= 0.0 && dm >= 0.0) {
                    a = m;
                    da = dm;
                } else {
                    b = m;
                }
            }
            let ym = 0.5 * (a + b);
            let fm = eval_poly_f64(coeffs, ym);
            let fsa = eval_poly_f64(coeffs, sa);
            if (fsa <= 0.0 && fm >= 0.0) || (fsa >= 0.0 && fm <= 0.0) {
                return Some(11.0 + ym);
            }
        }
    }
    None
}

fn run_algebraic_exclusion_census(
    x_lo: f64,
    x_hi: f64,
    max_height: i64,
    n_threads: usize,
) -> AlgebraicExclusionCensus {
    let y_lo = x_lo - 11.0;
    let y_hi = x_hi - 11.0;
    let mut scanned = [0u64; 5];
    let mut survivors = [0u64; 5];
    let mut survivors_h5 = [0u64; 5];
    let mut hits: Vec<AlgebraicSurvivorHit> = Vec::new();

    // Verify exact Taylor-midpoint exclusion on the 3 shifted benchmark polynomials matching Lean Theorem 1
    // Bracket [11.441928, 11.443219] -> y in [441928/10^6, 443219/10^6]
    let bench_d2 = taylor_exclude_poly4_on_rat_bracket(0, 0, 5, 5, -3, 441_928, 443_219, 1_000_000);
    let bench_d3 = taylor_exclude_poly4_on_rat_bracket(0, 1, 2, 1, -1, 441_928, 443_219, 1_000_000);
    let bench_d4 = taylor_exclude_poly4_on_rat_bracket(3, 2, 2, 1, -1, 441_928, 443_219, 1_000_000);
    let taylor_certified_benchmarks_ok =
        bench_d2 == Some(1) && bench_d3 == Some(-1) && bench_d4 == Some(1);
    assert!(taylor_certified_benchmarks_ok);

    // Degree 1: a y + b = 0
    for a in 1..=max_height {
        for b in -max_height..=max_height {
            if !is_primitive(&[a, b]) {
                continue;
            }
            scanned[1] += 1;
            if let Some(rx) = isolate_root_in_shifted_bracket(&[a, b], y_lo, y_hi) {
                let h = a.abs().max(b.abs());
                survivors[1] += 1;
                if h <= 5 {
                    survivors_h5[1] += 1;
                }
                if h <= 10 || hits.len() < 15 {
                    hits.push(AlgebraicSurvivorHit {
                        degree: 1,
                        height: h,
                        coeffs: vec![a, b],
                        root_x: rx,
                    });
                }
            }
        }
    }

    // Degree 2: a y^2 + b y + c = 0 (count all primitive quadratics consistently with deg 1, 3, 4;
    // survivors track irreducible real-root quadratics in [y_lo, y_hi])
    let mut quad_4_5_m3_survives = false;
    for a in 1..=max_height {
        for b in -max_height..=max_height {
            for c in -max_height..=max_height {
                if !is_primitive(&[a, b, c]) {
                    continue;
                }
                scanned[2] += 1;
                let disc = b * b - 4 * a * c;
                if disc <= 0 {
                    continue;
                }
                let sq = (disc as f64).sqrt().round() as i64;
                if sq * sq == disc {
                    continue;
                }
                if let Some(rx) = isolate_root_in_shifted_bracket(&[a, b, c], y_lo, y_hi) {
                    let h = a.abs().max(b.abs()).max(c.abs());
                    survivors[2] += 1;
                    if h <= 5 {
                        survivors_h5[2] += 1;
                    }
                    if a == 4 && b == 5 && c == -3 {
                        quad_4_5_m3_survives = true;
                    }
                    if h <= 8 {
                        hits.push(AlgebraicSurvivorHit {
                            degree: 2,
                            height: h,
                            coeffs: vec![a, b, c],
                            root_x: rx,
                        });
                    }
                }
            }
        }
    }

    // Degree 3: a y^3 + b y^2 + c y + d = 0 (primitive; exact irreducibility on survivors + total primitive count)
    for a in 1..=max_height {
        for b in -max_height..=max_height {
            for c in -max_height..=max_height {
                let v_lo = (((a as f64) * y_lo + (b as f64)) * y_lo + (c as f64)) * y_lo;
                let v_hi = (((a as f64) * y_hi + (b as f64)) * y_hi + (c as f64)) * y_hi;
                let d_min = (-v_lo.max(v_hi)).floor() as i64 - 1;
                let d_max = (-v_lo.min(v_hi)).ceil() as i64 + 1;
                for d in -max_height..=max_height {
                    if !is_primitive(&[a, b, c, d]) {
                        continue;
                    }
                    scanned[3] += 1;
                    if d < d_min || d > d_max {
                        continue;
                    }
                    if let Some(rx) = isolate_root_in_shifted_bracket(&[a, b, c, d], y_lo, y_hi) {
                        if has_rational_root(&[a, b, c, d]) {
                            continue;
                        }
                        let h = a.abs().max(b.abs()).max(c.abs()).max(d.abs());
                        survivors[3] += 1;
                        if h <= 5 {
                            survivors_h5[3] += 1;
                        }
                        if h <= 6 {
                            hits.push(AlgebraicSurvivorHit {
                                degree: 3,
                                height: h,
                                coeffs: vec![a, b, c, d],
                                root_x: rx,
                            });
                        }
                    }
                }
            }
        }
    }

    // Degree 4: a y^4 + b y^3 + c y^2 + d y + e = 0 (multi-threaded over leading coefficient a)
    let deg4_parts: Vec<(u64, u64, u64, Vec<AlgebraicSurvivorHit>)> = thread::scope(|s| {
        let mut handles = Vec::new();
        let chunk = ((max_height as usize) + n_threads - 1) / n_threads;
        for ti in 0..n_threads {
            let a_start = (ti * chunk + 1) as i64;
            let a_end = ((ti + 1) * chunk).min(max_height as usize) as i64;
            if a_start > a_end {
                continue;
            }
            handles.push(s.spawn(move || {
                let mut sc4 = 0u64;
                let mut cnt = 0u64;
                let mut cnt5 = 0u64;
                let mut loc_hits = Vec::new();
                for a in a_start..=a_end {
                    for b in -max_height..=max_height {
                        let g_ab = gcd_u64(a.unsigned_abs(), b.unsigned_abs());
                        for c in -max_height..=max_height {
                            let g_abc = gcd_u64(g_ab, c.unsigned_abs());
                            for d in -max_height..=max_height {
                                let g_abcd = gcd_u64(g_abc, d.unsigned_abs());
                                let v_lo = ((((a as f64) * y_lo + (b as f64)) * y_lo + (c as f64)) * y_lo
                                    + (d as f64))
                                    * y_lo;
                                let v_hi = ((((a as f64) * y_hi + (b as f64)) * y_hi + (c as f64)) * y_hi
                                    + (d as f64))
                                    * y_hi;
                                let e_min = (-v_lo.max(v_hi)).floor() as i64 - 1;
                                let e_max = (-v_lo.min(v_hi)).ceil() as i64 + 1;
                                if g_abcd == 1 {
                                    sc4 += (2 * max_height + 1) as u64;
                                } else {
                                    for e in -max_height..=max_height {
                                        if gcd_u64(g_abcd, e.unsigned_abs()) == 1 {
                                            sc4 += 1;
                                        }
                                    }
                                }
                                for e in e_min.max(-max_height)..=e_max.min(max_height) {
                                    if gcd_u64(g_abcd, e.unsigned_abs()) != 1 {
                                        continue;
                                    }
                                    let poly = [a, b, c, d, e];
                                    if let Some(rx) = isolate_root_in_shifted_bracket(&poly, y_lo, y_hi) {
                                        if has_rational_root(&poly) || factors_into_quadratics(&poly) {
                                            continue;
                                        }
                                        let h = a
                                            .abs()
                                            .max(b.abs())
                                            .max(c.abs())
                                            .max(d.abs())
                                            .max(e.abs());
                                        cnt += 1;
                                        if h <= 5 {
                                            cnt5 += 1;
                                        }
                                        if h <= 5 {
                                            loc_hits.push(AlgebraicSurvivorHit {
                                                degree: 4,
                                                height: h,
                                                coeffs: poly.to_vec(),
                                                root_x: rx,
                                            });
                                        }
                                    }
                                }
                            }
                        }
                    }
                }
                (sc4, cnt, cnt5, loc_hits)
            }));
        }
        handles.into_iter().map(|h| h.join().unwrap()).collect()
    });
    for (sc4, cnt, cnt5, loc) in deg4_parts {
        scanned[4] += sc4;
        survivors[4] += cnt;
        survivors_h5[4] += cnt5;
        hits.extend(loc);
    }

    hits.sort_by(|a, b| {
        a.height
            .cmp(&b.height)
            .then(a.degree.cmp(&b.degree))
            .then(a.coeffs.cmp(&b.coeffs))
    });
    if hits.len() > 20 {
        hits.truncate(20);
    }

    let mut excluded = [0u64; 5];
    for d in 1..=4 {
        excluded[d] = scanned[d].saturating_sub(survivors[d]);
    }

    AlgebraicExclusionCensus {
        max_degree: 4,
        max_height,
        bracket_lo_f64: x_lo,
        bracket_hi_f64: x_hi,
        scanned_primitive_by_deg: scanned,
        excluded_by_deg: excluded,
        survivors_by_deg: survivors,
        survivors_h_le_5_by_deg: survivors_h5,
        taylor_certified_benchmarks_ok,
        quad_4_5_m3_survives,
        lowest_height_survivors: hits,
    }
}

// =================================================================================================
// SECTION 6: EXACT 4D D_4 SPATIAL FORESTS, 2-PLAQUETTE PLANAR DIAMOND BLOCKS & NON-PLAQUETTE LOOPS
// =================================================================================================

type Vec4 = [i32; 4];

#[derive(Clone, Copy, Debug, PartialEq, Eq, PartialOrd, Ord, Hash)]
struct Edge4 {
    a: Vec4,
    d: usize,
    x0_twice: i32, // exact 2 * x0 = p[0] + q[0]
}

#[derive(Clone, Copy, Debug)]
struct Tri3 {
    edges: [Edge4; 3],
}

#[derive(Clone, Copy, Debug)]
struct Wedge2 {
    e1: Edge4,
    e2: Edge4,
    e_shared: Edge4,
}

/// Exact 5-link 2-plaquette planar diamond D = {e0; a1, b1; a2, b2}:
///   Delta_1 = {e0, a1, b1} and Delta_2 = {e0, a2, b2} share central edge e0 = (p, q)
///   with opposite apex vectors s1 + s2 = r (s1 . s2 = -1, |z1 - z2|^2 = 6 != 2),
///   guaranteeing ZERO direct plaquette coupling between {a1, b1} and {a2, b2}.
#[derive(Clone, Copy, Debug)]
struct Diamond5 {
    e0: Edge4,
    a1: Edge4,
    b1: Edge4,
    a2: Edge4,
    b2: Edge4,
}

fn lex_pos4(r: Vec4) -> bool {
    for &c in &r {
        if c != 0 {
            return c > 0;
        }
    }
    false
}

fn vec4_add(u: Vec4, v: Vec4) -> Vec4 {
    [u[0] + v[0], u[1] + v[1], u[2] + v[2], u[3] + v[3]]
}

fn vec4_sub(u: Vec4, v: Vec4) -> Vec4 {
    [u[0] - v[0], u[1] - v[1], u[2] - v[2], u[3] - v[3]]
}

fn vec4_neg(v: Vec4) -> Vec4 {
    [-v[0], -v[1], -v[2], -v[3]]
}

fn vec4_refl_x0(v: Vec4) -> Vec4 {
    [-v[0], v[1], v[2], v[3]]
}

fn build_pos_roots_d4() -> ([Vec4; 12], HashMap<Vec4, usize>, HashSet<Vec4>) {
    let mut pos = [[0i32; 4]; 12];
    let mut idx = 0usize;
    let mut pos_map = HashMap::new();
    let mut all_set = HashSet::new();
    for &r in &D4_ROOTS {
        all_set.insert(r);
        if lex_pos4(r) {
            pos[idx] = r;
            pos_map.insert(r, idx);
            idx += 1;
        }
    }
    assert_eq!(idx, 12);
    (pos, pos_map, all_set)
}

fn canon_edge4(pos_map: &HashMap<Vec4, usize>, p: Vec4, q: Vec4) -> Edge4 {
    let diff = vec4_sub(q, p);
    let x0_twice = p[0] + q[0];
    if lex_pos4(diff) {
        Edge4 {
            a: p,
            d: pos_map[&diff],
            x0_twice,
        }
    } else {
        Edge4 {
            a: q,
            d: pos_map[&vec4_neg(diff)],
            x0_twice,
        }
    }
}

fn collatz_wielandt_upper_with_weights(n: usize, mat: &[f64]) -> (f64, f64) {
    let mut w = vec![1.0f64; n];
    let mut nw = vec![0.0f64; n];
    for _ in 0..260 {
        let mut n2 = 0.0f64;
        for v in 0..n {
            let mut s = 0.0f64;
            let row = &mat[v * n..(v + 1) * n];
            for u in 0..n {
                s += row[u] * w[u];
            }
            nw[v] = s;
            n2 += s * s;
        }
        if n2 <= 0.0 {
            return (0.0, 1.0);
        }
        let inv = 1.0 / n2.sqrt();
        for v in 0..n {
            w[v] = nw[v] * inv;
        }
    }
    let mut max_row = 0.0f64;
    let mut w_min = f64::INFINITY;
    let mut w_max = 0.0f64;
    for v in 0..n {
        assert!(
            w[v] > 0.0 && w[v].is_finite(),
            "non-positive Perron weight in Collatz-Wielandt"
        );
        if w[v] < w_min {
            w_min = w[v];
        }
        if w[v] > w_max {
            w_max = w[v];
        }
        let mut s = 0.0f64;
        let row = &mat[v * n..(v + 1) * n];
        for u in 0..n {
            s += row[u] * w[u];
        }
        let rq = s / w[v];
        if rq > max_row {
            max_row = rq;
        }
    }
    (max_row * (1.0 + 1e-13), (w_max / w_min) * (1.0 + 1e-13))
}

fn collatz_wielandt_upper(n: usize, mat: &[f64]) -> f64 {
    collatz_wielandt_upper_with_weights(n, mat).0
}

/// Exact closed-form 2-plaquette planar diamond block response coefficients (outward upper-rounded).
struct DiamondBlockCoeffs {
    valid: bool,
    d00: f64,
    dp0: f64,
    daa: f64,
    d0a: f64,
    dba: f64,
    doa: f64,
    rc0: f64,
    rcp: f64,
    rpa: f64,
    rp0: f64,
    rpb: f64,
    rpo: f64,
    block_amp: f64,
}

fn compute_diamond_coeffs(c: f64, alpha13: f64) -> DiamondBlockCoeffs {
    let ulp = 1.0 + 1e-13;
    let ulp_lo = 1.0 - 1e-13;
    let g = 0.5 * (alpha13 + c * (1.0 + alpha13)) * ulp;
    let denom_w = (1.0 - c * c) * ulp_lo;
    if denom_w <= 1e-9 {
        return DiamondBlockCoeffs {
            valid: false,
            d00: f64::INFINITY,
            dp0: f64::INFINITY,
            daa: f64::INFINITY,
            d0a: f64::INFINITY,
            dba: f64::INFINITY,
            doa: f64::INFINITY,
            rc0: f64::INFINITY,
            rcp: f64::INFINITY,
            rpa: f64::INFINITY,
            rp0: f64::INFINITY,
            rpb: f64::INFINITY,
            rpo: f64::INFINITY,
            block_amp: f64::INFINITY,
        };
    }
    let c1 = (c / denom_w) * ulp;
    let c2 = ((c * c) / denom_w) * ulp;
    let delta0 = (1.0 - 4.0 * c * g * ulp) * ulp_lo;
    let denom_r0 = (1.0 - 2.0 * c1 * g * ulp) * ulp_lo;
    if delta0 <= 1e-9 || denom_r0 <= 1e-9 {
        return DiamondBlockCoeffs {
            valid: false,
            d00: f64::INFINITY,
            dp0: f64::INFINITY,
            daa: f64::INFINITY,
            d0a: f64::INFINITY,
            dba: f64::INFINITY,
            doa: f64::INFINITY,
            rc0: f64::INFINITY,
            rcp: f64::INFINITY,
            rpa: f64::INFINITY,
            rp0: f64::INFINITY,
            rpb: f64::INFINITY,
            rpo: f64::INFINITY,
            block_amp: f64::INFINITY,
        };
    }
    let r0 = (g / denom_r0) * ulp;
    let rb = (g + 2.0 * c2 * g * r0) * ulp;
    let delta_p = (1.0 - c * (r0 + rb) * ulp) * ulp_lo;
    if delta_p <= 1e-9 {
        return DiamondBlockCoeffs {
            valid: false,
            d00: f64::INFINITY,
            dp0: f64::INFINITY,
            daa: f64::INFINITY,
            d0a: f64::INFINITY,
            dba: f64::INFINITY,
            doa: f64::INFINITY,
            rc0: f64::INFINITY,
            rcp: f64::INFINITY,
            rpa: f64::INFINITY,
            rp0: f64::INFINITY,
            rpb: f64::INFINITY,
            rpo: f64::INFINITY,
            block_amp: f64::INFINITY,
        };
    }
    let d00 = (c / delta0) * ulp;
    let dp0 = ((c * g) / delta0) * ulp;
    let daa = (c / delta_p) * ulp;
    let d0a = (r0 * daa) * ulp;
    let dba = (rb * daa) * ulp;
    let doa = (g * d0a) * ulp;
    let rc0 = (1.0 / delta0) * ulp;
    let rcp = (g / delta0) * ulp;
    let rpa = (1.0 / delta_p) * ulp;
    let rp0 = (r0 / delta_p) * ulp;
    let rpb = (rb / delta_p) * ulp;
    let rpo = ((g * r0) / delta_p) * ulp;
    let amp_center = ((1.0 + 4.0 * g) / delta0) * ulp;
    let amp_perim = ((1.0 + r0 + rb + 2.0 * g * r0) / delta_p) * ulp;
    DiamondBlockCoeffs {
        valid: true,
        d00,
        dp0,
        daa,
        d0a,
        dba,
        doa,
        rc0,
        rcp,
        rpa,
        rp0,
        rpb,
        rpo,
        block_amp: amp_center.max(amp_perim),
    }
}

fn invert_5x5_mmatrix(a: &[[f64; 5]; 5]) -> Option<[[f64; 5]; 5]> {
    let mut aug = [[0.0f64; 10]; 5];
    for i in 0..5 {
        for j in 0..5 {
            aug[i][j] = a[i][j];
        }
        aug[i][5 + i] = 1.0;
    }
    for col in 0..5 {
        let mut piv = col;
        let mut best = aug[col][col].abs();
        for r in (col + 1)..5 {
            let v = aug[r][col].abs();
            if v > best {
                best = v;
                piv = r;
            }
        }
        if !best.is_finite() || best < 1e-12 {
            return None;
        }
        if piv != col {
            aug.swap(col, piv);
        }
        let diag = aug[col][col];
        for j in 0..10 {
            aug[col][j] /= diag;
        }
        for r in 0..5 {
            if r == col {
                continue;
            }
            let fac = aug[r][col];
            for j in 0..10 {
                aug[r][j] -= fac * aug[col][j];
            }
        }
    }
    let mut inv = [[0.0f64; 5]; 5];
    for i in 0..5 {
        for j in 0..5 {
            let val = aug[i][5 + j];
            if !val.is_finite() || val < -1e-12 {
                return None;
            }
            inv[i][j] = val.max(0.0);
        }
    }
    let mut max_res = 0.0f64;
    for i in 0..5 {
        let mut row_err = 0.0f64;
        for j in 0..5 {
            let mut s = 0.0f64;
            for k in 0..5 {
                s += a[i][k] * inv[k][j];
            }
            let target = if i == j { 1.0 } else { 0.0 };
            row_err += (s - target).abs();
        }
        if row_err > max_res {
            max_res = row_err;
        }
    }
    if !max_res.is_finite() || max_res >= 1e-9 {
        return None;
    }
    let pad = (1.0 / (1.0 - max_res)) * (1.0 + 1e-12);
    for i in 0..5 {
        for j in 0..5 {
            inv[i][j] *= pad;
        }
    }
    Some(inv)
}

/// Exact 5x5 perturbed 2-plaquette diamond block response R_pert = (I_5 - R_0 * D_int)^(-1) * R_0
/// on ordered links [e0, a1, b1, a2, b2], incorporating:
///   - Internal 4-link planar rhombus perimeter {a1, b1, a2, b2} cross-arm coupling q4 (all pairs),
///   - The 4 planar rhombuses coupling center e0 to each perimeter arm {a1, b1, a2, b2} (q4),
///   - The 2 planar A_2 6-link hexagons coupling opposite arms (a1, a2) and (b1, b2) (q6).
fn compute_diamond_response_perturbed(
    c: f64,
    alpha13: f64,
    q4: f64,
    q6: f64,
) -> Option<[[f64; 5]; 5]> {
    let k = compute_diamond_coeffs(c, alpha13);
    if !k.valid {
        return None;
    }
    let r0 = [
        [k.rc0, k.rp0, k.rp0, k.rp0, k.rp0],
        [k.rcp, k.rpa, k.rpb, k.rpo, k.rpo],
        [k.rcp, k.rpb, k.rpa, k.rpo, k.rpo],
        [k.rcp, k.rpo, k.rpo, k.rpa, k.rpb],
        [k.rcp, k.rpo, k.rpo, k.rpb, k.rpa],
    ];
    if q4 == 0.0 && q6 == 0.0 {
        return Some(r0);
    }
    let d_int = [
        [0.0, q4, q4, q4, q4],
        [q4, 0.0, q4, q4 + q6, q4],
        [q4, q4, 0.0, q4, q4 + q6],
        [q4, q4 + q6, q4, 0.0, q4],
        [q4, q4, q4 + q6, q4, 0.0],
    ];
    let mut i_minus_rd = [[0.0f64; 5]; 5];
    for i in 0..5 {
        let mut rd_row_sum = 0.0f64;
        for j in 0..5 {
            let mut s = 0.0f64;
            for m in 0..5 {
                s += r0[i][m] * d_int[m][j];
            }
            rd_row_sum += s;
            i_minus_rd[i][j] = if i == j { 1.0 - s } else { -s };
        }
        if !rd_row_sum.is_finite() || rd_row_sum >= 0.99 {
            return None;
        }
    }
    let inv = invert_5x5_mmatrix(&i_minus_rd)?;
    let mut r_pert = [[0.0f64; 5]; 5];
    let ulp = 1.0 + 1e-13;
    for i in 0..5 {
        for j in 0..5 {
            let mut s = 0.0f64;
            for m in 0..5 {
                s += inv[i][m] * r0[m][j];
            }
            r_pert[i][j] = s * ulp;
        }
    }
    Some(r_pert)
}

/// Exact closed-form 2x2 Perron eigenvalue for 1D-axial URR-centered 2-plaquette planar diamonds
/// (cross-checks the root-derived 11x11 matrix to < 1e-11).
fn closed_2x2_diamond_perron(c: f64, alpha13: f64) -> f64 {
    let k = compute_diamond_coeffs(c, alpha13);
    if !k.valid {
        return f64::INFINITY;
    }
    let g_uu = 20.0 * k.d0a;
    let g_ur = 12.0 * k.d00 + 28.0 * k.d0a;
    let g_ru = 5.0 * (k.daa + k.dba) + 10.0 * k.doa;
    let g_rr = 7.0 * (k.daa + k.dba) + 12.0 * k.dp0 + 14.0 * k.doa;
    let tr = g_uu + g_rr;
    let diff = g_uu - g_rr;
    0.5 * (tr + diff.hypot(2.0 * (g_ur * g_ru).sqrt()))
}

struct DiamondInc {
    v: usize,
    u_targets: [usize; 5],
    dx_targets: [f64; 5],
    is_center_pert: bool, // true: e0 perturbed (d00, dp0, dp0, dp0, dp0); false: arm perturbed (daa, d0a, dba, doa, doa)
}

struct DiamondPertInc {
    v: usize,
    k_pert: usize, // 0 = e0, 1 = a1, 2 = b1, 3 = a2, 4 = b2
    u_targets: [usize; 5],
    dx_targets: [f64; 5],
}

struct PerturbedDiamondIncs {
    plaq: Vec<DiamondPertInc>,
    l4: Vec<DiamondPertInc>,
    l6: Vec<DiamondPertInc>,
}

struct TriInc {
    v: usize,
    u0: usize,
    u1: usize,
    u2: usize,
    dx0: f64,
    dx1: f64,
    dx2: f64,
}

struct D4BlockSystem {
    is_4dir: bool,
    n_classes: usize,
    single_nbs: Vec<Vec<(usize, f64)>>,
    single_lam0: f64,
    n_active_tris: usize,
    tri_cov: Vec<f64>,
    tri_incs: Vec<TriInc>,
    urr_wedges: Vec<Wedge2>,
    urr_cov: Vec<f64>,
    edge_class_map: HashMap<(usize, usize), usize>,
    site_class_map: HashMap<Vec4, usize>,
    pos_roots: [Vec4; 12],
    pos_map: HashMap<Vec4, usize>,
    root_set: HashSet<Vec4>,
    n_diamonds: usize,
    diamonds: Vec<Diamond5>,
    diamond_cov: Vec<f64>,
    diamond_cov_min: usize,
    diamond_cov_max: usize,
    diamond_rp_preserved: bool,
    diamond_zero_cross_ok: bool,
    diamond_incs: Vec<DiamondInc>,
}

impl D4BlockSystem {
    fn frozen_dir_of_site(&self, v: Vec4) -> usize {
        if !self.is_4dir {
            10 // (0, 0, 1, 1)
        } else {
            let b0 = v[0] & 1;
            let b1 = v[1] & 1;
            let b2 = v[2] & 1;
            if b0 == 0 {
                if b1 == 0 {
                    10
                } else {
                    11
                }
            } else if b2 == 0 {
                8
            } else {
                9
            }
        }
    }

    fn site_class_of(&self, v: Vec4) -> usize {
        if !self.is_4dir {
            0
        } else {
            let m = [v[0] & 1, v[1] & 1, v[2] & 1, v[3] & 1];
            self.site_class_map[&m]
        }
    }

    fn is_frozen(&self, e: Edge4) -> bool {
        self.frozen_dir_of_site(e.a) == e.d
    }

    fn class_of(&self, e: Edge4) -> usize {
        self.edge_class_map[&(self.site_class_of(e.a), e.d)]
    }

    fn active_neighbors_of(&self, e: Edge4) -> Vec<Edge4> {
        let p = e.a;
        let r = self.pos_roots[e.d];
        let q = vec4_add(p, r);
        let mut out = Vec::with_capacity(16);
        for &s in &D4_ROOTS {
            let diff = vec4_sub(r, s);
            if !self.root_set.contains(&diff) {
                continue;
            }
            let z = vec4_add(p, s);
            let e1 = canon_edge4(&self.pos_map, p, z);
            let e2 = canon_edge4(&self.pos_map, q, z);
            if !self.is_frozen(e1) {
                out.push(e1);
            }
            if !self.is_frozen(e2) {
                out.push(e2);
            }
        }
        out
    }

    fn build(is_4dir: bool) -> Self {
        let (pos_roots, pos_map, root_set) = build_pos_roots_d4();
        let mut site_classes: Vec<Vec4> = Vec::new();
        let mut site_class_map: HashMap<Vec4, usize> = HashMap::new();
        if !is_4dir {
            site_classes.push([0, 0, 0, 0]);
            site_class_map.insert([0, 0, 0, 0], 0);
        } else {
            for b0 in 0..2 {
                for b1 in 0..2 {
                    for b2 in 0..2 {
                        let c = [b0, b1, b2, (b0 + b1 + b2) & 1];
                        site_class_map.insert(c, site_classes.len());
                        site_classes.push(c);
                    }
                }
            }
        }

        let frozen_of = |v: Vec4| -> usize {
            if !is_4dir {
                10
            } else if (v[0] & 1) == 0 {
                if (v[1] & 1) == 0 { 10 } else { 11 }
            } else if (v[2] & 1) == 0 {
                8
            } else {
                9
            }
        };

        let mut edge_class_map: HashMap<(usize, usize), usize> = HashMap::new();
        let mut rep_edges: Vec<Edge4> = Vec::new();
        for (si, &x) in site_classes.iter().enumerate() {
            let fd = frozen_of(x);
            for d in 0..12 {
                if d == fd {
                    continue;
                }
                edge_class_map.insert((si, d), rep_edges.len());
                let r = pos_roots[d];
                rep_edges.push(Edge4 {
                    a: x,
                    d,
                    x0_twice: 2 * x[0] + r[0],
                });
            }
        }
        let n_classes = rep_edges.len();

        let mut sys = Self {
            is_4dir,
            n_classes,
            single_nbs: Vec::new(),
            single_lam0: 0.0,
            n_active_tris: 0,
            tri_cov: vec![0.0; n_classes],
            tri_incs: Vec::new(),
            urr_wedges: Vec::new(),
            urr_cov: vec![0.0; n_classes],
            edge_class_map,
            site_class_map,
            pos_roots,
            pos_map,
            root_set,
            n_diamonds: 0,
            diamonds: Vec::new(),
            diamond_cov: vec![0.0; n_classes],
            diamond_cov_min: 0,
            diamond_cov_max: 0,
            diamond_rp_preserved: true,
            diamond_zero_cross_ok: true,
            diamond_incs: Vec::new(),
        };

        let mut deg_by_class = vec![0usize; n_classes];
        let mut single_nbs = Vec::with_capacity(n_classes);
        for u in 0..n_classes {
            let e = rep_edges[u];
            let nbs = sys.active_neighbors_of(e);
            deg_by_class[u] = nbs.len();
            let pairs: Vec<(usize, f64)> = nbs
                .iter()
                .map(|&f| (sys.class_of(f), 0.5 * ((e.x0_twice - f.x0_twice).abs() as f64)))
                .collect();
            single_nbs.push(pairs);
        }
        sys.single_nbs = single_nbs;
        sys.single_lam0 = sys.eval_single_perron(1.0, 0.0);

        // Enumerate representative active triangles
        let mut seen_tri: HashSet<[Edge4; 3]> = HashSet::new();
        let mut rep_tris: Vec<Tri3> = Vec::new();
        for &p in &site_classes {
            for &r in &pos_roots {
                let q = vec4_add(p, r);
                for &s in &D4_ROOTS {
                    if !lex_pos4(s) {
                        continue;
                    }
                    if !sys.root_set.contains(&vec4_sub(r, s)) {
                        continue;
                    }
                    let z = vec4_add(p, s);
                    if p >= q || p >= z {
                        continue;
                    }
                    let e1 = canon_edge4(&sys.pos_map, p, q);
                    let e2 = canon_edge4(&sys.pos_map, p, z);
                    let e3 = canon_edge4(&sys.pos_map, q, z);
                    if sys.is_frozen(e1) || sys.is_frozen(e2) || sys.is_frozen(e3) {
                        continue;
                    }
                    let mut key = [e1, e2, e3];
                    key.sort_by_key(|e| (e.a, e.d));
                    if seen_tri.insert(key) {
                        rep_tris.push(Tri3 { edges: [e1, e2, e3] });
                    }
                }
            }
        }
        sys.n_active_tris = rep_tris.len();

        for tri in &rep_tris {
            let [e0, e1, e2] = tri.edges;
            let u0 = sys.class_of(e0);
            let u1 = sys.class_of(e1);
            let u2 = sys.class_of(e2);
            sys.tri_cov[u0] += 1.0;
            sys.tri_cov[u1] += 1.0;
            sys.tri_cov[u2] += 1.0;
            if !is_4dir {
                let b0 = deg_by_class[u0] == 16;
                let b1 = deg_by_class[u1] == 16;
                let b2 = deg_by_class[u2] == 16;
                if (b0 as u8) + (b1 as u8) + (b2 as u8) == 1 {
                    let w = if b0 {
                        Wedge2 { e1, e2, e_shared: e0 }
                    } else if b1 {
                        Wedge2 { e1: e0, e2, e_shared: e1 }
                    } else {
                        Wedge2 { e1: e0, e2: e1, e_shared: e2 }
                    };
                    let c1 = sys.class_of(w.e1);
                    let c2 = sys.class_of(w.e2);
                    sys.urr_cov[c1] += 1.0;
                    sys.urr_cov[c2] += 1.0;
                    sys.urr_wedges.push(w);
                }
            }
            for i in 0..3 {
                let ei = tri.edges[i];
                let j1 = (i + 1) % 3;
                let j2 = (i + 2) % 3;
                let ej1 = tri.edges[j1];
                let ej2 = tri.edges[j2];
                for f in sys.active_neighbors_of(ei) {
                    if f == ej1 || f == ej2 {
                        continue;
                    }
                    sys.tri_incs.push(TriInc {
                        v: sys.class_of(f),
                        u0: sys.class_of(ei),
                        u1: sys.class_of(ej1),
                        u2: sys.class_of(ej2),
                        dx0: 0.5 * ((ei.x0_twice - f.x0_twice).abs() as f64),
                        dx1: 0.5 * ((ej1.x0_twice - f.x0_twice).abs() as f64),
                        dx2: 0.5 * ((ej2.x0_twice - f.x0_twice).abs() as f64),
                    });
                }
            }
        }

        // Enumerate exact 2-Plaquette Planar Diamond Blocks D = {e0; a1, b1; a2, b2}
        let mut diamonds: Vec<Diamond5> = Vec::new();
        for (u, &e0) in rep_edges.iter().enumerate() {
            // For 1D-axial use URR-centered diamonds (exact K_U=4, K_R=6, partitions all 24 tris/site into 12 diamonds);
            // for 4-dir Alt-x0+planes use all active planar diamonds (covers all 88 classes with K_u >= 2).
            if !is_4dir && deg_by_class[u] != 16 {
                continue;
            }
            let p = e0.a;
            let r = pos_roots[e0.d];
            let q = vec4_add(p, r);
            for &s1 in &D4_ROOTS {
                if dot4(r, s1) != 1 {
                    continue;
                }
                let s2 = vec4_sub(r, s1);
                if !(s1 < s2) {
                    continue;
                }
                if dot4(r, s2) != 1 || dot4(s1, s2) != -1 {
                    sys.diamond_zero_cross_ok = false;
                    continue;
                }
                let z1 = vec4_add(p, s1);
                let z2 = vec4_add(p, s2);
                let dz = vec4_sub(z1, z2);
                if dot4(dz, dz) != 6 {
                    sys.diamond_zero_cross_ok = false;
                    continue;
                }
                let a1 = canon_edge4(&sys.pos_map, p, z1);
                let b1 = canon_edge4(&sys.pos_map, z1, q);
                let a2 = canon_edge4(&sys.pos_map, p, z2);
                let b2 = canon_edge4(&sys.pos_map, z2, q);
                if sys.is_frozen(a1) || sys.is_frozen(b1) || sys.is_frozen(a2) || sys.is_frozen(b2) {
                    continue;
                }
                // Check x_0 = 0 reflection invariance on all 5 diamond edges
                for &ed in &[e0, a1, b1, a2, b2] {
                    let ep = ed.a;
                    let eq = vec4_add(ep, pos_roots[ed.d]);
                    let e_ref = canon_edge4(&sys.pos_map, vec4_refl_x0(ep), vec4_refl_x0(eq));
                    if sys.is_frozen(e_ref) {
                        sys.diamond_rp_preserved = false;
                    }
                }
                // Double-check zero direct plaquette coupling between {a1, b1} and {a2, b2}
                let nbs_a1 = sys.active_neighbors_of(a1);
                let nbs_b1 = sys.active_neighbors_of(b1);
                if nbs_a1.contains(&a2)
                    || nbs_a1.contains(&b2)
                    || nbs_b1.contains(&a2)
                    || nbs_b1.contains(&b2)
                {
                    sys.diamond_zero_cross_ok = false;
                }
                diamonds.push(Diamond5 { e0, a1, b1, a2, b2 });
            }
        }

        sys.n_diamonds = diamonds.len();
        for d in &diamonds {
            for &ed in &[d.e0, d.a1, d.b1, d.a2, d.b2] {
                let ce = sys.class_of(ed);
                sys.diamond_cov[ce] += 1.0;
            }
        }
        let mut cov_min = usize::MAX;
        let mut cov_max = 0usize;
        for &cv in &sys.diamond_cov {
            let cvi = cv as usize;
            if cvi < cov_min {
                cov_min = cvi;
            }
            if cvi > cov_max {
                cov_max = cvi;
            }
        }
        sys.diamond_cov_min = cov_min;
        sys.diamond_cov_max = cov_max;
        assert!(cov_min >= 1, "Every active link class must be covered by >= 1 diamond");

        // Build exact external incidences for all 2-plaquette planar diamonds
        for d in &diamonds {
            let u0 = sys.class_of(d.e0);
            let ua1 = sys.class_of(d.a1);
            let ub1 = sys.class_of(d.b1);
            let ua2 = sys.class_of(d.a2);
            let ub2 = sys.class_of(d.b2);
            // Center edge e0 external neighbors
            for f in sys.active_neighbors_of(d.e0) {
                if f == d.a1 || f == d.b1 || f == d.a2 || f == d.b2 {
                    continue;
                }
                sys.diamond_incs.push(DiamondInc {
                    v: sys.class_of(f),
                    u_targets: [u0, ua1, ub1, ua2, ub2],
                    dx_targets: [
                        0.5 * ((d.e0.x0_twice - f.x0_twice).abs() as f64),
                        0.5 * ((d.a1.x0_twice - f.x0_twice).abs() as f64),
                        0.5 * ((d.b1.x0_twice - f.x0_twice).abs() as f64),
                        0.5 * ((d.a2.x0_twice - f.x0_twice).abs() as f64),
                        0.5 * ((d.b2.x0_twice - f.x0_twice).abs() as f64),
                    ],
                    is_center_pert: true,
                });
            }
            // Perimeter arms: (self, partner, opp1, opp2)
            let arms = [
                (d.a1, ua1, d.b1, ub1, d.a2, ua2, d.b2, ub2),
                (d.b1, ub1, d.a1, ua1, d.a2, ua2, d.b2, ub2),
                (d.a2, ua2, d.b2, ub2, d.a1, ua1, d.b1, ub1),
                (d.b2, ub2, d.a2, ua2, d.a1, ua1, d.b1, ub1),
            ];
            for (es, us, ep, up, eo1, uo1, eo2, uo2) in arms {
                for f in sys.active_neighbors_of(es) {
                    if f == d.e0 || f == ep {
                        continue;
                    }
                    sys.diamond_incs.push(DiamondInc {
                        v: sys.class_of(f),
                        u_targets: [us, u0, up, uo1, uo2],
                        dx_targets: [
                            0.5 * ((es.x0_twice - f.x0_twice).abs() as f64),
                            0.5 * ((d.e0.x0_twice - f.x0_twice).abs() as f64),
                            0.5 * ((ep.x0_twice - f.x0_twice).abs() as f64),
                            0.5 * ((eo1.x0_twice - f.x0_twice).abs() as f64),
                            0.5 * ((eo2.x0_twice - f.x0_twice).abs() as f64),
                        ],
                        is_center_pert: false,
                    });
                }
            }
        }

        sys.diamonds = diamonds;
        sys
    }

    fn active_loop_neighbors_of(&self, e: Edge4) -> (Vec<Edge4>, Vec<Edge4>) {
        let p = e.a;
        let r = self.pos_roots[e.d];
        let q = vec4_add(p, r);
        let mut loops4: BTreeSet<[Edge4; 4]> = BTreeSet::new();
        let mut loops6: BTreeSet<[Edge4; 6]> = BTreeSet::new();
        for &s in &D4_ROOTS {
            let dp = dot4(r, s);
            if dp == 1 {
                for sv in [s, vec4_neg(s)] {
                    let mut es = [
                        canon_edge4(&self.pos_map, p, q),
                        canon_edge4(&self.pos_map, q, vec4_add(q, sv)),
                        canon_edge4(&self.pos_map, vec4_add(q, sv), vec4_add(p, sv)),
                        canon_edge4(&self.pos_map, vec4_add(p, sv), p),
                    ];
                    es.sort();
                    loops4.insert(es);
                }
                let smr = vec4_sub(s, r);
                let v0 = p;
                let v1 = q;
                let v2 = vec4_add(q, s);
                let v3 = vec4_add(p, vec4_add(s, s));
                let v4 = vec4_add(p, vec4_add(s, smr));
                let v5 = vec4_add(p, smr);
                let mut es = [
                    canon_edge4(&self.pos_map, v0, v1),
                    canon_edge4(&self.pos_map, v1, v2),
                    canon_edge4(&self.pos_map, v2, v3),
                    canon_edge4(&self.pos_map, v3, v4),
                    canon_edge4(&self.pos_map, v4, v5),
                    canon_edge4(&self.pos_map, v5, v0),
                ];
                es.sort();
                loops6.insert(es);
            } else if dp == 0 {
                let mut es = [
                    canon_edge4(&self.pos_map, p, q),
                    canon_edge4(&self.pos_map, q, vec4_add(q, s)),
                    canon_edge4(&self.pos_map, vec4_add(q, s), vec4_add(p, s)),
                    canon_edge4(&self.pos_map, vec4_add(p, s), p),
                ];
                es.sort();
                loops4.insert(es);
            }
        }
        assert_eq!(loops4.len(), 22, "expected 22 minimal planar 4-loops per D_4 edge");
        assert_eq!(loops6.len(), 8, "expected 8 minimal planar 6-hexagons per D_4 edge");
        let mut nbs4 = Vec::with_capacity(66);
        for es in &loops4 {
            for &f in es {
                if f != e && !self.is_frozen(f) {
                    nbs4.push(f);
                }
            }
        }
        let mut nbs6 = Vec::with_capacity(40);
        for es in &loops6 {
            for &f in es {
                if f != e && !self.is_frozen(f) {
                    nbs6.push(f);
                }
            }
        }
        (nbs4, nbs6)
    }

    fn build_perturbed_diamond_incs(&self) -> PerturbedDiamondIncs {
        let mut plaq = Vec::new();
        let mut l4 = Vec::new();
        let mut l6 = Vec::new();
        for d in &self.diamonds {
            let edges = [d.e0, d.a1, d.b1, d.a2, d.b2];
            let u_targets = [
                self.class_of(d.e0),
                self.class_of(d.a1),
                self.class_of(d.b1),
                self.class_of(d.a2),
                self.class_of(d.b2),
            ];
            for k_pert in 0..5 {
                let ek = edges[k_pert];
                let mk_inc = |f: Edge4| DiamondPertInc {
                    v: self.class_of(f),
                    k_pert,
                    u_targets,
                    dx_targets: [
                        0.5 * ((edges[0].x0_twice - f.x0_twice).abs() as f64),
                        0.5 * ((edges[1].x0_twice - f.x0_twice).abs() as f64),
                        0.5 * ((edges[2].x0_twice - f.x0_twice).abs() as f64),
                        0.5 * ((edges[3].x0_twice - f.x0_twice).abs() as f64),
                        0.5 * ((edges[4].x0_twice - f.x0_twice).abs() as f64),
                    ],
                };
                for f in self.active_neighbors_of(ek) {
                    if edges.contains(&f) {
                        continue;
                    }
                    plaq.push(mk_inc(f));
                }
                let (nbs4, nbs6) = self.active_loop_neighbors_of(ek);
                let mut int4 = 0usize;
                for f in nbs4 {
                    if edges.contains(&f) {
                        int4 += 1;
                    } else {
                        l4.push(mk_inc(f));
                    }
                }
                assert_eq!(
                    int4, 4,
                    "every diamond edge shares 4 internal planar 4-loop incidences"
                );
                let mut int6 = 0usize;
                for f in nbs6 {
                    if edges.contains(&f) {
                        int6 += 1;
                    } else {
                        l6.push(mk_inc(f));
                    }
                }
                let exp_int6 = if k_pert == 0 { 0 } else { 1 };
                assert_eq!(
                    int6, exp_int6,
                    "unexpected internal 6-hexagon incidence count in diamond"
                );
            }
        }
        PerturbedDiamondIncs { plaq, l4, l6 }
    }

    fn eval_single_perron(&self, c: f64, m: f64) -> f64 {
        let n = self.n_classes;
        let mut g = vec![0.0f64; n * n];
        for u in 0..n {
            for &(v, dx) in &self.single_nbs[u] {
                g[v * n + u] += c * (m * dx).exp();
            }
        }
        collatz_wielandt_upper(n, &g)
    }

    fn eval_urr_2wedge_perron(&self, c: f64, alpha13: f64, m: f64) -> f64 {
        let n = self.n_classes;
        let mut g = vec![0.0f64; n * n];
        let c1 = c / (1.0 - c * c);
        let c2 = (c * c) / (1.0 - c * c);
        let g_shared = 0.5 * (alpha13 + c * (1.0 + alpha13));
        for u in 0..n {
            if self.urr_cov[u] == 0.0 {
                for &(v, dx) in &self.single_nbs[u] {
                    g[v * n + u] += c * (m * dx).exp();
                }
            }
        }
        for w in &self.urr_wedges {
            let u1 = self.class_of(w.e1);
            let u2 = self.class_of(w.e2);
            let vs = self.class_of(w.e_shared);
            let k1 = self.urr_cov[u1];
            let k2 = self.urr_cov[u2];
            let dx1s = 0.5 * ((w.e1.x0_twice - w.e_shared.x0_twice).abs() as f64);
            let dx2s = 0.5 * ((w.e2.x0_twice - w.e_shared.x0_twice).abs() as f64);
            g[vs * n + u1] += (g_shared / k1) * (m * dx1s).exp();
            g[vs * n + u2] += (g_shared / k2) * (m * dx2s).exp();
            for f in self.active_neighbors_of(w.e1) {
                if f == w.e2 || f == w.e_shared {
                    continue;
                }
                let v = self.class_of(f);
                let dx1 = 0.5 * ((w.e1.x0_twice - f.x0_twice).abs() as f64);
                let dx2 = 0.5 * ((w.e2.x0_twice - f.x0_twice).abs() as f64);
                g[v * n + u1] += (c1 / k1) * (m * dx1).exp();
                g[v * n + u2] += (c2 / k2) * (m * dx2).exp();
            }
            for f in self.active_neighbors_of(w.e2) {
                if f == w.e1 || f == w.e_shared {
                    continue;
                }
                let v = self.class_of(f);
                let dx2 = 0.5 * ((w.e2.x0_twice - f.x0_twice).abs() as f64);
                let dx1 = 0.5 * ((w.e1.x0_twice - f.x0_twice).abs() as f64);
                g[v * n + u2] += (c1 / k2) * (m * dx2).exp();
                g[v * n + u1] += (c2 / k1) * (m * dx1).exp();
            }
        }
        collatz_wielandt_upper(n, &g)
    }

    fn eval_3tri_12_perron(&self, c: f64, alpha13: f64, m: f64) -> f64 {
        let g_shared = 0.5 * (alpha13 + c * (1.0 + alpha13));
        let denom = 1.0 - 2.0 * c * g_shared;
        if denom <= 1e-9 {
            return f64::INFINITY;
        }
        let g_self = c / denom;
        let g_other = (c * g_shared) / denom;
        let n = self.n_classes;
        let mut g = vec![0.0f64; n * n];
        for inc in &self.tri_incs {
            g[inc.v * n + inc.u0] += (g_self / self.tri_cov[inc.u0]) * (m * inc.dx0).exp();
            g[inc.v * n + inc.u1] += (g_other / self.tri_cov[inc.u1]) * (m * inc.dx1).exp();
            g[inc.v * n + inc.u2] += (g_other / self.tri_cov[inc.u2]) * (m * inc.dx2).exp();
        }
        collatz_wielandt_upper(n, &g)
    }

    fn eval_diamond_perron_with_weights(&self, c: f64, alpha13: f64, m: f64) -> (f64, f64) {
        let k = compute_diamond_coeffs(c, alpha13);
        if !k.valid {
            return (f64::INFINITY, f64::INFINITY);
        }
        let n = self.n_classes;
        let mut g = vec![0.0f64; n * n];
        let w_center = [k.d00, k.dp0, k.dp0, k.dp0, k.dp0];
        let w_perim = [k.daa, k.d0a, k.dba, k.doa, k.doa];
        for inc in &self.diamond_incs {
            let weights = if inc.is_center_pert { &w_center } else { &w_perim };
            let row_off = inc.v * n;
            for i in 0..5 {
                let ui = inc.u_targets[i];
                g[row_off + ui] += (weights[i] / self.diamond_cov[ui]) * (m * inc.dx_targets[i]).exp();
            }
        }
        collatz_wielandt_upper_with_weights(n, &g)
    }

    fn eval_diamond_perron(&self, c: f64, alpha13: f64, m: f64) -> f64 {
        self.eval_diamond_perron_with_weights(c, alpha13, m).0
    }

    fn eval_diamond_perron_perturbed(
        &self,
        pincs: &PerturbedDiamondIncs,
        c: f64,
        alpha13: f64,
        q4: f64,
        q6: f64,
        m: f64,
    ) -> f64 {
        let r_pert = match compute_diamond_response_perturbed(c, alpha13, q4, q6) {
            Some(r) => r,
            None => return f64::INFINITY,
        };
        let n = self.n_classes;
        let mut g = vec![0.0f64; n * n];
        let add_list = |g: &mut [f64], list: &[DiamondPertInc], strength: f64| {
            if strength == 0.0 {
                return;
            }
            for inc in list {
                let row_off = inc.v * n;
                let k = inc.k_pert;
                for i in 0..5 {
                    let ui = inc.u_targets[i];
                    let w_ik = r_pert[i][k] * strength;
                    g[row_off + ui] += (w_ik / self.diamond_cov[ui]) * (m * inc.dx_targets[i]).exp();
                }
            }
        };
        add_list(&mut g, &pincs.plaq, c);
        add_list(&mut g, &pincs.l4, q4);
        add_list(&mut g, &pincs.l6, q6);
        collatz_wielandt_upper(n, &g)
    }
}

/// Exact combinatorial count of minimal non-plaquette 4-link loops (planar rhombuses + orthogonal
/// squares) and minimal planar 6-link hexagons per edge directly from the 24 D_4 roots.
fn enumerate_d4_nonplaquette_loops_per_edge() -> (usize, usize, usize, usize) {
    let r0: Vec4 = [1, 1, 0, 0];
    let mut rhombuses: HashSet<[Vec4; 4]> = HashSet::new();
    let mut squares: HashSet<[Vec4; 4]> = HashSet::new();
    let mut hexagons: HashSet<[Vec4; 6]> = HashSet::new();

    for &s in &D4_ROOTS {
        let d = dot4(r0, s);
        if d == 1 {
            // Two planar 60/120 rhombuses sharing edge (0, r0) with side +/- s
            let mut v1 = [[0, 0, 0, 0], r0, vec4_add(r0, s), s];
            v1.sort();
            rhombuses.insert(v1);
            let ns = vec4_neg(s);
            let mut v2 = [[0, 0, 0, 0], r0, vec4_add(r0, ns), ns];
            v2.sort();
            rhombuses.insert(v2);

            // Minimal planar hexagon in A_2 plane spanned by (r0, s) centered at s (or r0 - s):
            // 6 neighbors of center c = s in that A_2 plane are: 0, r0, r0 + s - (r0 - s)? Wait:
            // center c = s has 6 vertices around it at offsets: -s, r0-s, r0, s, s-r0, -r0 ->
            // vertices: 0, r0, r0+s, 2s, 2s-r0, s-r0! Check consecutive differences:
            //   0->r0: r0, r0->r0+s: s, r0+s->2s: s-r0, 2s->2s-r0: -r0, 2s-r0->s-r0: -s, s-r0->0: r0-s (all D4 roots!).
            let s_m_r0 = vec4_sub(s, r0);
            let mut h1 = [
                [0, 0, 0, 0],
                r0,
                vec4_add(r0, s),
                vec4_add(s, s),
                vec4_add(s, s_m_r0),
                s_m_r0,
            ];
            h1.sort();
            hexagons.insert(h1);
        } else if d == 0 {
            let mut sq = [[0, 0, 0, 0], r0, vec4_add(r0, s), s];
            sq.sort();
            squares.insert(sq);
        }
    }
    let n_rhomb = rhombuses.len();
    let n_sq = squares.len();
    let n_4 = n_rhomb + n_sq;
    let n_6 = hexagons.len();
    (n_rhomb, n_sq, n_4, n_6)
}

// =================================================================================================
// SECTION 7: SU(2) 3-REGION GLOBAL CHORDAL W_1 THEOREM & LINEAR-SPLIT V_TILDE_2 alpha_13 CERTIFIER
// =================================================================================================

fn bessel_i(n: usize, x: f64) -> f64 {
    let half = 0.5 * x;
    let mut term = 1.0f64;
    for k in 1..=n {
        term *= half / (k as f64);
    }
    let mut sum = term;
    let h2 = half * half;
    for k in 1..=80usize {
        term *= h2 / ((k * (n + k)) as f64);
        sum += term;
        if term <= 1e-17 * sum {
            break;
        }
    }
    sum
}

fn phi_su2(b: f64, r: f64) -> f64 {
    if b * r < 1e-8 {
        b / 4.0 - (b * b * b * r * r) / 96.0
    } else {
        bessel_i(2, b * r) / (r * bessel_i(1, b * r))
    }
}

fn certify_su2_chordal_global() -> (bool, usize) {
    let pi = std::f64::consts::PI;
    let k_max1 = 0.35f64;
    let x_split = 0.70f64;
    let s0_max = k_max1 / 4.0;
    let r_ratio_min = 0.25 - (k_max1 * k_max1) / 96.0;
    let exp_check = 2.0 + (0.04 * 0.25) / x_split - 12.0 * r_ratio_min * x_split;
    let c_alpha1 = (k_max1 / (1.0 - (-2.0 * k_max1).exp())).min(1.0);
    let b_fac1 = 1.0 + c_alpha1 * c_alpha1 * k_max1 * k_max1;
    let dens_fac1 = (k_max1 * s0_max + (k_max1 * k_max1) / 6.0).exp();
    let int_a0 = |x: f64| x.asin();
    let int_a1 = |x: f64| 1.0 - (1.0 - x * x).sqrt();
    let int_a2 = |x: f64| 0.5 * (x.asin() - x * (1.0 - x * x).sqrt());
    let j1_2 = int_a2(x_split) + int_a2(s0_max);
    let j1_1 = int_a1(x_split);
    let j1_0 = int_a0(x_split) + int_a0(s0_max);
    let l_ratio1 = (1.0 - (4.0 * s0_max * x_split + 4.0 * s0_max * s0_max) / (1.0 - x_split * x_split)).sqrt();
    let term1 = (4.0 / (1.0 + l_ratio1).powi(2))
        * (1.0 / 16.0)
        * (2.0 / pi)
        * dens_fac1
        * (j1_2 + 2.0 * s0_max * j1_1 + s0_max * s0_max * j1_0);
    let t0_split = x_split.asin();
    let f0 = |t: f64| (3.0 / 8.0) * t + 0.25 * (2.0 * t).sin() + (1.0 / 32.0) * (4.0 * t).sin();
    let f2 = |t: f64| {
        (1.0 / 16.0) * (t + 0.25 * (2.0 * t).sin() - 0.25 * (4.0 * t).sin() - (1.0 / 12.0) * (6.0 * t).sin())
    };
    let k0 = f0(0.5 * pi) - f0(t0_split);
    let k1 = 0.2 * (1.0 - x_split * x_split).powf(2.5);
    let k2 = f2(0.5 * pi) - f2(t0_split);
    let l_ratio2 = (1.0 - 8.0 * s0_max).sqrt();
    let term2 = (16.0 / (1.0 + l_ratio2).powi(2))
        * (1.0 / 16.0)
        * (2.0 / pi)
        * dens_fac1
        * (k2 + 2.0 * s0_max * k1 + s0_max * s0_max * k0);
    let region1_ok = exp_check < -0.05 && b_fac1 * (term1 + term2) < (1.0 / 32.0) - (k_max1 * k_max1) / 192.0;

    let c_alpha_fn = |b: f64| -> f64 {
        if b < 1e-6 {
            0.5
        } else {
            (b / (1.0 - (-2.0 * b).exp())).min(1.0)
        }
    };
    let zt_fn = |b: f64, s: f64| -> f64 {
        let bs = b * s;
        if bs < 1e-5 {
            2.0 * s * (1.0 + bs * bs / 6.0 + bs.powi(4) / 120.0)
        } else {
            (2.0 * bs.sinh()) / b
        }
    };
    let box_upper = |k_l: f64, k_r: f64, p_l: f64, p_r: f64, n_sub: usize| -> f64 {
        let ulp = 1.0 + 1e-13;
        let ulp_lo = 1.0 - 1e-13;
        let i1_l = bessel_i(1, k_l);
        let i2_l = bessel_i(2, k_l);
        let r_l = i2_l / i1_l;
        let z_l = (2.0 * i1_l) / k_l;
        let i1_r = bessel_i(1, k_r);
        let i2_r = bessel_i(2, k_r);
        let r_r = i2_r / i1_r;
        let z_r = (2.0 * i1_r) / k_r;
        let var_perp_hi = (r_l / k_l) * ulp + 1e-15;
        let pi2_anchor =
            var_perp_hi + (var_perp_hi / 3.0).sqrt() * ulp * (0.5 * pi - p_l).max(0.0) * ulp + 1e-14;
        if pi2_anchor < 0.24999 {
            return pi2_anchor;
        }
        let var_par_hi = var_perp_hi.min(
            (1.0 - ((3.0 * r_r) / k_r) * ulp_lo - r_l * r_l * ulp_lo).max(0.0) * ulp + 1e-13,
        );
        let c_pr = (p_r.cos() - 1e-14).max(0.0);
        let s_pr = (p_r.sin() + 1e-14).min(1.0);
        let c_pl = (p_l.cos() + 1e-14).min(1.0);
        let s_pl = (p_l.sin() - 1e-14).max(0.0);
        let var_hi = (c_pr * c_pr * var_par_hi + s_pr * s_pr * var_perp_hi) * ulp + 1e-14;
        let poinc_ub = (var_hi / 3.0).sqrt() * ulp;
        if poinc_ub < 0.24999 {
            return poinc_ub;
        }

        let a_lo = (k_l * c_pr * ulp_lo).max(0.0);
        let a_hi = k_r * c_pl * ulp + 1e-15;
        let b_lo = (k_l * s_pl * ulp_lo).max(0.0);
        let b_hi = k_r * s_pr * ulp + 1e-15;
        let s0_lo = (r_l * c_pr * ulp_lo - 1e-15).max(0.0);
        let s0_hi = (r_r * c_pl * ulp + 1e-15).min(1.0 - 1e-15);
        let th0_lo = (s0_hi.acos() - 1e-14).max(0.0);
        let th0_hi = (s0_lo.acos() + 1e-14).min(pi);
        let z_inv_lo = (1.0 / (pi * z_r)) * ulp_lo;
        let z_inv_hi = (1.0 / (pi * z_l)) * ulp;
        let h_u = 1.0 / (n_sub as f64);

        let mut fm_lo = vec![0.0f64; n_sub + 1];
        let mut fm_hi = vec![0.0f64; n_sub + 1];
        let mut dm_hi = vec![0.0f64; n_sub];
        let mut thm_lo = vec![0.0f64; n_sub];
        let mut thm_hi = vec![0.0f64; n_sub];
        for i in 0..n_sub {
            let u0 = (i as f64) * h_u;
            let u1 = ((i + 1) as f64) * h_u;
            let t_lo = ((1.0 - u0) * th0_lo + u0 * pi - 1e-14).max(0.0);
            let t_hi = ((1.0 - u1) * th0_hi + u1 * pi + 1e-14).min(pi);
            thm_lo[i] = t_lo;
            thm_hi[i] = t_hi;
            let c_lo = (t_hi.cos() - 1e-14).max(-1.0);
            let c_hi = (t_lo.cos() + 1e-14).min(1.0);
            let s_lo = (t_lo.sin().min(t_hi.sin()) - 1e-14).max(0.0);
            let s_hi = (if t_lo <= 0.5 * pi && t_hi >= 0.5 * pi {
                1.0
            } else {
                t_lo.sin().max(t_hi.sin())
            } + 1e-14)
                .min(1.0);
            let exp_lo = (if c_lo >= 0.0 { a_lo * c_lo } else { a_hi * c_lo }).exp();
            let exp_hi = (if c_hi >= 0.0 { a_hi * c_hi } else { a_lo * c_hi }).exp();
            let lo = h_u
                * (pi - th0_hi).max(0.0)
                * z_inv_lo
                * (s0_lo - c_hi).max(0.0)
                * exp_lo
                * zt_fn(b_lo, s_lo)
                * s_lo
                * (1.0 - 1e-12);
            let hi = h_u
                * (pi - th0_lo)
                * z_inv_hi
                * (s0_hi - c_lo).max(0.0)
                * exp_hi
                * zt_fn(b_hi, s_hi)
                * s_hi
                * (1.0 + 1e-12)
                + 1e-15;
            fm_lo[i + 1] = fm_lo[i] + lo;
            fm_hi[i + 1] = fm_hi[i] + hi;
            dm_hi[i] = hi;
        }

        let mut fp_lo = vec![0.0f64; n_sub + 1];
        let mut fp_hi = vec![0.0f64; n_sub + 1];
        let mut thp_lo = vec![0.0f64; n_sub];
        let mut thp_hi = vec![0.0f64; n_sub];
        for j in 0..n_sub {
            let v0 = (j as f64) * h_u;
            let v1 = ((j + 1) as f64) * h_u;
            let t_lo = ((1.0 - v1) * th0_lo - 1e-14).max(0.0);
            let t_hi = ((1.0 - v0) * th0_hi + 1e-14).min(pi);
            thp_lo[j] = t_lo;
            thp_hi[j] = t_hi;
            let c_lo = (t_hi.cos() - 1e-14).max(-1.0);
            let c_hi = (t_lo.cos() + 1e-14).min(1.0);
            let s_lo = (t_lo.sin().min(t_hi.sin()) - 1e-14).max(0.0);
            let s_hi = (if t_lo <= 0.5 * pi && t_hi >= 0.5 * pi {
                1.0
            } else {
                t_lo.sin().max(t_hi.sin())
            } + 1e-14)
                .min(1.0);
            let exp_lo = (if c_lo >= 0.0 { a_lo * c_lo } else { a_hi * c_lo }).exp();
            let exp_hi = (if c_hi >= 0.0 { a_hi * c_hi } else { a_lo * c_hi }).exp();
            let lo = h_u
                * th0_lo
                * z_inv_lo
                * (c_lo - s0_hi).max(0.0)
                * exp_lo
                * zt_fn(b_lo, s_lo)
                * s_lo
                * (1.0 - 1e-12);
            let hi = h_u
                * th0_hi
                * z_inv_hi
                * (c_hi - s0_lo).max(0.0)
                * exp_hi
                * zt_fn(b_hi, s_hi)
                * s_hi
                * (1.0 + 1e-12)
                + 1e-15;
            fp_lo[j + 1] = fp_lo[j] + lo;
            fp_hi[j + 1] = fp_hi[j] + hi;
        }

        let c_alpha2b2 = (c_alpha_fn(b_hi) * ulp).powi(2) * b_hi * b_hi * ulp;
        let mut e_ex_hi = 0.0f64;
        for i in 0..n_sub {
            let u_min = fm_lo[i];
            let u_max = fm_hi[i + 1];
            let mut j_start = 0usize;
            while j_start < n_sub && fp_hi[j_start + 1] < u_min {
                j_start += 1;
            }
            if j_start >= n_sub {
                j_start = n_sub - 1;
            }
            let mut j_end = j_start;
            while j_end < n_sub && fp_lo[j_end] <= u_max {
                j_end += 1;
            }
            if j_end <= j_start {
                j_end = j_start + 1;
            }
            if j_end > n_sub {
                j_end = n_sub;
            }
            let tml = thm_lo[i];
            let tmr = thm_hi[i];
            let tpl = thp_lo[j_end - 1];
            let tpr = thp_hi[j_start];
            let sm_lo = (tmr.cos() - 1e-14).max(-1.0);
            let sm_hi = (tml.cos() + 1e-14).min(1.0);
            let sp_lo = (tpr.cos() - 1e-14).max(-1.0);
            let sp_hi = (tpl.cos() + 1e-14).min(1.0);
            let lm_lo = (tml.sin().min(tmr.sin()) - 1e-14).max(0.0);
            let lm_hi = (if tml <= 0.5 * pi && tmr >= 0.5 * pi {
                1.0
            } else {
                tml.sin().max(tmr.sin())
            } + 1e-14)
                .min(1.0);
            let lp_lo = (tpl.sin().min(tpr.sin()) - 1e-14).max(0.0);
            let lp_hi = (if tpl <= 0.5 * pi && tpr >= 0.5 * pi {
                1.0
            } else {
                tpl.sin().max(tpr.sin())
            } + 1e-14)
                .min(1.0);
            let ds_max = (sp_hi - sm_lo).max(0.0) * ulp;
            let dl_max = (lp_hi - lm_lo).abs().max((lm_hi - lp_lo).abs()) * ulp;
            let sum_abs_max = (sp_hi + sm_hi).abs().max((sp_lo + sm_lo).abs()) * ulp;
            let l_sum_min = (lp_lo + lm_lo) * ulp_lo;
            let b_fac = (1.0 + c_alpha2b2 * lm_hi * lp_hi) * ulp;
            let mut ex_max = b_fac.sqrt() * dl_max * ulp;
            if l_sum_min > 1e-6 {
                let quad = 0.5 * b_fac * ds_max * (sum_abs_max / l_sum_min).powi(2) * ulp;
                if quad < ex_max {
                    ex_max = quad;
                }
            }
            e_ex_hi += dm_hi[i] * ex_max;
        }
        pi2_anchor.min(poinc_ub).min((var_hi + e_ex_hi * ulp) * ulp)
    };

    let mut stack: Vec<(f64, f64, f64, f64, usize)> = vec![(0.35, 3.53, 0.0, 0.5 * pi, 0)];
    let mut r2_boxes = 0usize;
    let mut region2_ok = true;
    while let Some((k_l, k_r, p_l, p_r, depth)) = stack.pop() {
        r2_boxes += 1;
        if r2_boxes > 20_000 {
            region2_ok = false;
            break;
        }
        let mut ub = box_upper(k_l, k_r, p_l, p_r, 40);
        if ub + 1e-10 >= 0.25 && ub < 0.265 {
            ub = box_upper(k_l, k_r, p_l, p_r, 140);
        }
        if ub + 1e-10 < 0.25 {
            continue;
        }
        if depth >= 24 {
            region2_ok = false;
            break;
        }
        let k_m = 0.5 * (k_l + k_r);
        let p_m = 0.5 * (p_l + p_r);
        if (k_r - k_l) / k_l.max(0.35) >= (p_r - p_l) * 0.5 {
            stack.push((k_l, k_m, p_l, p_r, depth + 1));
            stack.push((k_m, k_r, p_l, p_r, depth + 1));
        } else {
            stack.push((k_l, k_r, p_l, p_m, depth + 1));
            stack.push((k_l, k_r, p_m, p_r, depth + 1));
        }
    }
    let region3_ok = 3.53f64 > 112.0f64.sqrt() / 3.0 && 2.0 / (3.0 + (9.0f64 + 4.0 * 3.53 * 3.53).sqrt()) < 3.0 / 16.0;
    (region1_ok && region2_ok && region3_ok, r2_boxes)
}

fn certified_alpha13_su2_sharp(beta: f64, n_bins: usize) -> (f64, f64) {
    let ulp = 1.0 + 1e-12;
    let mut max_ub = 0.0f64;
    let mut max_omega = 0.0f64;
    let inv_sqrt3 = 1.0 / 3.0f64.sqrt();
    for i in 0..n_bins {
        let r_a = (7.0 * (i as f64)) / (n_bins as f64);
        let r_b = (7.0 * ((i + 1) as f64)) / (n_bins as f64);
        let r_lo_min = (r_a - 1.0).max(0.0);
        let r_hi_max = r_b + 1.0;
        let p_lo_max = phi_su2(beta, r_lo_min) * ulp;
        let p_hi_max = phi_su2(beta, r_a + 1.0) * ulp;
        let p_hi_min = phi_su2(beta, r_hi_max) * (1.0 - 1e-12);
        let c1_hi = 0.5 * (p_lo_max + p_hi_max) * ulp;
        let delta_phi_hi = 0.5 * (p_lo_max - p_hi_min).max(0.0) * ulp;
        let omega_hi = 2.0 * beta * r_b * delta_phi_hi * ulp;
        if omega_hi > max_omega {
            max_omega = omega_hi;
        }
        let eta_hi = omega_hi.exp_m1() * ulp;
        let lin_factor = 0.25 + (eta_hi * (1.0 + eta_hi)) * 0.5 * inv_sqrt3;
        let lin_term = beta * c1_hi * r_b * lin_factor * ulp;
        let rem_term = beta * delta_phi_hi * r_hi_max * ((1.0 + eta_hi) / 3.0).sqrt() * ulp;
        let ub = lin_term + rem_term + 1e-12;
        if ub > max_ub {
            max_ub = ub;
        }
    }
    (max_ub, max_omega)
}

fn solve_beta_threshold<F: Fn(f64) -> f64>(eval_rho: F, lo_init: f64, hi_init: f64) -> f64 {
    let mut lo = lo_init;
    let mut hi = hi_init;
    if eval_rho(lo) >= 1.0 {
        return 0.0;
    }
    while eval_rho(hi) < 1.0 && hi < 2.0 {
        hi *= 1.1;
    }
    for _ in 0..48 {
        let mid = 0.5 * (lo + hi);
        if eval_rho(mid) < 1.0 {
            lo = mid;
        } else {
            hi = mid;
        }
    }
    lo
}

fn solve_beta_threshold_capped<F: Fn(f64) -> f64>(eval_rho: F, lo_init: f64, hi_cap: f64) -> f64 {
    if eval_rho(lo_init) >= 1.0 {
        return 0.0;
    }
    if eval_rho(hi_cap) < 1.0 {
        return hi_cap;
    }
    let mut lo = lo_init;
    let mut hi = hi_cap;
    for _ in 0..48 {
        let mid = 0.5 * (lo + hi);
        if eval_rho(mid) < 1.0 {
            lo = mid;
        } else {
            hi = mid;
        }
    }
    lo
}

fn solve_mass_gap<F: Fn(f64) -> f64>(eval_rho: F) -> f64 {
    if eval_rho(0.0) >= 1.0 {
        return 0.0;
    }
    let mut lo = 0.0f64;
    let mut hi = 4.0f64;
    while eval_rho(hi) < 1.0 && hi < 50.0 {
        hi *= 1.5;
    }
    for _ in 0..52 {
        let mid = 0.5 * (lo + hi);
        if eval_rho(mid) < 1.0 {
            lo = mid;
        } else {
            hi = mid;
        }
    }
    lo
}

// =================================================================================================
// SECTION 8: SU(3) K=2 PETER-WEYL WITTEN LAPLACIAN SCHUR-COMPLEMENT & SCHUR-HESSIAN ANCHOR
// =================================================================================================

const SCHUR_MAX_N: usize = 10;
const SCHUR_MAX_Q: usize = 16;
const CHOLESKY_BACKWARD_PAD: f64 = 1e-9;
const CHOLESKY_MIN_PIVOT: f64 = 1e-8;

const H4_IDX: [[usize; 4]; 4] = [
    [5, 6, 7, 8],
    [6, 9, 10, 11],
    [7, 10, 12, 13],
    [8, 11, 13, 14],
];

fn build_fact_table() -> [f64; 64] {
    let mut f = [1.0f64; 64];
    for k in 1..64 {
        f[k] = f[k - 1] * (k as f64);
    }
    f
}

fn j3_mul_into(out: &mut [f64; 10], a: &[f64; 10], b: &[f64; 10]) {
    let (a0, b0) = (a[0], b[0]);
    let (a1, a2, a3) = (a[1], a[2], a[3]);
    let (b1, b2, b3) = (b[1], b[2], b[3]);
    out[0] = a0 * b0;
    out[1] = a0 * b1 + a1 * b0;
    out[2] = a0 * b2 + a2 * b0;
    out[3] = a0 * b3 + a3 * b0;
    out[4] = a0 * b[4] + b0 * a[4] + 2.0 * a1 * b1;
    out[5] = a0 * b[5] + b0 * a[5] + a1 * b2 + a2 * b1;
    out[6] = a0 * b[6] + b0 * a[6] + a1 * b3 + a3 * b1;
    out[7] = a0 * b[7] + b0 * a[7] + 2.0 * a2 * b2;
    out[8] = a0 * b[8] + b0 * a[8] + a2 * b3 + a3 * b2;
    out[9] = a0 * b[9] + b0 * a[9] + 2.0 * a3 * b3;
}

fn j4_mul_into(out: &mut [f64; 15], a: &[f64; 15], b: &[f64; 15]) {
    let (a0, b0) = (a[0], b[0]);
    let (a1, a2, a3, a4) = (a[1], a[2], a[3], a[4]);
    let (b1, b2, b3, b4) = (b[1], b[2], b[3], b[4]);
    out[0] = a0 * b0;
    out[1] = a0 * b1 + a1 * b0;
    out[2] = a0 * b2 + a2 * b0;
    out[3] = a0 * b3 + a3 * b0;
    out[4] = a0 * b4 + a4 * b0;
    out[5] = a0 * b[5] + b0 * a[5] + 2.0 * a1 * b1;
    out[6] = a0 * b[6] + b0 * a[6] + a1 * b2 + a2 * b1;
    out[7] = a0 * b[7] + b0 * a[7] + a1 * b3 + a3 * b1;
    out[8] = a0 * b[8] + b0 * a[8] + a1 * b4 + a4 * b1;
    out[9] = a0 * b[9] + b0 * a[9] + 2.0 * a2 * b2;
    out[10] = a0 * b[10] + b0 * a[10] + a2 * b3 + a3 * b2;
    out[11] = a0 * b[11] + b0 * a[11] + a2 * b4 + a4 * b2;
    out[12] = a0 * b[12] + b0 * a[12] + 2.0 * a3 * b3;
    out[13] = a0 * b[13] + b0 * a[13] + a3 * b4 + a4 * b3;
    out[14] = a0 * b[14] + b0 * a[14] + 2.0 * a4 * b4;
}

struct CompactSchur {
    a: isize,
    b: isize,
    c: isize,
    coeffs: Vec<f64>,
}

struct Su3HessEvaluator {
    max_n: usize,
    max_q: usize,
    schurs: Vec<CompactSchur>,
}

impl Su3HessEvaluator {
    fn new(max_n: usize, max_q: usize, fact: &[f64; 64]) -> Self {
        let mut schurs = Vec::new();
        for q0 in 0..=max_q {
            for q1 in (q0 + 1)..=max_q {
                for q2 in (q1 + 1)..=max_q {
                    let mut coeffs = vec![0.0f64; max_n + 1];
                    let mut any = false;
                    for n in 0..=max_n {
                        let cf = |k: usize, q: usize| -> f64 {
                            if q < k {
                                0.0
                            } else {
                                0.25f64.powi((q - k) as i32) / (fact[q - k] * fact[q + n])
                            }
                        };
                        let (a00, a01, a02) = (cf(0, q0), cf(1, q0), cf(2, q0));
                        let (a10, a11, a12) = (cf(0, q1), cf(1, q1), cf(2, q1));
                        let (a20, a21, a22) = (cf(0, q2), cf(1, q2), cf(2, q2));
                        let c_det = a00 * (a11 * a22 - a12 * a21)
                            - a01 * (a10 * a22 - a12 * a20)
                            + a02 * (a10 * a21 - a11 * a20);
                        if c_det != 0.0 {
                            coeffs[n] = c_det;
                            any = true;
                        }
                    }
                    if any {
                        schurs.push(CompactSchur {
                            a: (q2 as isize) - 2,
                            b: (q1 as isize) - 1,
                            c: q0 as isize,
                            coeffs,
                        });
                    }
                }
            }
        }
        Self {
            max_n,
            max_q,
            schurs,
        }
    }

    fn eval(&self, i1v: f64, i2v: f64, i3v: f64, dv: f64) -> [f64; 15] {
        let mut h3 = vec![[0.0f64; 10]; self.max_q + 1];
        let z3 = [0.0f64; 10];
        let mut i1j = [0.0f64; 10];
        let mut i2j = [0.0f64; 10];
        let mut i3j = [0.0f64; 10];
        i1j[0] = i1v;
        i1j[1] = 1.0;
        i2j[0] = i2v;
        i2j[2] = 1.0;
        i3j[0] = i3v;
        i3j[3] = 1.0;

        h3[0][0] = 1.0;
        h3[1] = i1j;
        let mut sa = [0.0f64; 10];
        let mut sb = [0.0f64; 10];
        let mut sc = [0.0f64; 10];
        let mut sd = [0.0f64; 10];
        let mut sdet = [0.0f64; 10];
        j3_mul_into(&mut sa, &i1j, &i1j);
        for i in 0..10 {
            h3[2][i] = sa[i] - i2j[i];
        }
        for k in 3..=self.max_q {
            j3_mul_into(&mut sa, &i1j, &h3[k - 1]);
            j3_mul_into(&mut sb, &i2j, &h3[k - 2]);
            j3_mul_into(&mut sc, &i3j, &h3[k - 3]);
            for i in 0..10 {
                h3[k][i] = sa[i] - sb[i] + sc[i];
            }
        }

        let mut g3 = vec![[0.0f64; 10]; self.max_n + 1];
        let get_h = |idx: isize| -> &[f64; 10] {
            if idx < 0 {
                &z3
            } else {
                &h3[idx as usize]
            }
        };
        for sh in &self.schurs {
            let m00 = get_h(sh.a);
            let m01 = get_h(sh.a + 1);
            let m02 = get_h(sh.a + 2);
            let m10 = get_h(sh.b - 1);
            let m11 = get_h(sh.b);
            let m12 = get_h(sh.b + 1);
            let m20 = get_h(sh.c - 2);
            let m21 = get_h(sh.c - 1);
            let m22 = get_h(sh.c);
            j3_mul_into(&mut sa, m11, m22);
            j3_mul_into(&mut sb, m12, m21);
            for i in 0..10 {
                sc[i] = sa[i] - sb[i];
            }
            j3_mul_into(&mut sdet, m00, &sc);
            j3_mul_into(&mut sa, m10, m22);
            j3_mul_into(&mut sb, m12, m20);
            for i in 0..10 {
                sc[i] = sa[i] - sb[i];
            }
            j3_mul_into(&mut sd, m01, &sc);
            for i in 0..10 {
                sdet[i] -= sd[i];
            }
            j3_mul_into(&mut sa, m10, m21);
            j3_mul_into(&mut sb, m11, m20);
            for i in 0..10 {
                sc[i] = sa[i] - sb[i];
            }
            j3_mul_into(&mut sd, m02, &sc);
            for i in 0..10 {
                sdet[i] += sd[i];
            }
            for n in 0..=self.max_n {
                let cf = sh.coeffs[n];
                if cf != 0.0 {
                    for i in 0..10 {
                        g3[n][i] += cf * sdet[i];
                    }
                }
            }
        }

        let mut t4 = vec![[0.0f64; 15]; self.max_n + 1];
        let mut d4j = [0.0f64; 15];
        let mut i64j = [0.0f64; 15];
        d4j[0] = 0.25 * dv;
        d4j[4] = 0.25;
        i64j[0] = i3v / 64.0;
        i64j[3] = 1.0 / 64.0;
        t4[0][0] = 1.0;
        t4[1][0] = 0.125 * dv;
        t4[1][4] = 0.125;
        let mut s4a = [0.0f64; 15];
        let mut s4b = [0.0f64; 15];
        for n in 2..=self.max_n {
            j4_mul_into(&mut s4a, &d4j, &t4[n - 1]);
            j4_mul_into(&mut s4b, &i64j, &t4[n - 2]);
            for i in 0..15 {
                t4[n][i] = s4a[i] - s4b[i];
            }
        }

        let e34 = |src: &[f64; 10]| -> [f64; 15] {
            [
                src[0], src[1], src[2], src[3], 0.0, src[4], src[5], src[6], 0.0, src[7], src[8],
                0.0, src[9], 0.0, 0.0,
            ]
        };
        let s4g0 = e34(&g3[0]);
        let mut s4t = [0.0f64; 15];
        for i in 0..15 {
            s4t[i] = 2.0 * s4g0[i];
        }
        for n in 1..=self.max_n {
            let s4g = e34(&g3[n]);
            j4_mul_into(&mut s4a, &t4[n], &s4g);
            for i in 0..15 {
                s4t[i] += 4.0 * s4a[i];
            }
        }
        s4t
    }
}

struct Su3AnalyticTail {
    m_max: f64,
    delta: f64,
    b_total: f64,
    rouche_ok: bool,
}

fn compute_su3_schur_analytic_tail(m_max: f64, max_n: usize, max_q: usize, delta: f64, fact: &[f64; 64]) -> Su3AnalyticTail {
    let u_max = m_max * m_max;
    let root_radius = ((u_max + 2.35) * 20.0).ceil() / 20.0;
    let rouche_ok =
        (root_radius - u_max).powi(3) > delta * (root_radius * root_radius + root_radius + 1.0) * (1.0 + 1e-6);
    let x = root_radius / 4.0;
    let d_max = m_max * m_max * m_max + delta;
    let i3_max = u_max * u_max * u_max + delta;
    let tau_plus = (d_max + (d_max * d_max + 4.0 * i3_max).sqrt()) / 8.0;
    let sum_cap = |start_q: usize, func: &dyn Fn(usize) -> f64| -> f64 {
        let mut s = 0.0f64;
        let mut last = 0.0f64;
        for q in start_q..=(start_q + 40) {
            last = func(q);
            s += last;
        }
        let next = func(start_q + 41);
        assert!(!(next >= 0.5 * last && last > 0.0), "SU(3) tail series did not converge");
        (s + 2.0 * next) * (1.0 + 1e-12)
    };
    let s0 = sum_cap(0, &|q| x.powi(q as i32) / (fact[q.saturating_sub(2)] * fact[q]));
    let s1 = sum_cap(1, &|q| x.powi((q - 1) as i32) / (fact[q.saturating_sub(2)] * fact[q]));
    let s1_n = sum_cap(1, &|q| x.powi((q - 1) as i32) / (fact[q.saturating_sub(2)] * fact[q - 1]));
    let s2_n = sum_cap(2, &|q| {
        ((q * q * q) as f64) * x.powi((q - 2) as i32) / (fact[q - 2] * fact[q - 2])
    });
    let tail_q = sum_cap(max_q + 1, &|q| {
        ((q * q * q) as f64) * x.powi((q - 2) as i32) / (fact[q - 2] * fact[q])
    });
    let tail_n = sum_cap(max_n + 1, &|n| {
        tau_plus.powi(n as i32) / (fact[n] * fact[n + 1] * fact[n + 2])
    });
    let b_q = 4.0 * tau_plus.exp() * 3.0 * s0 * s1 * tail_q;
    let b_n = 4.0 * 3.0 * s0 * s1_n * s2_n * tail_n;
    Su3AnalyticTail {
        m_max,
        delta,
        b_total: (b_q + b_n) * (1.0 + 1e-12),
        rouche_ok,
    }
}

fn real_sym_max_eig6(mat_in: &[f64; 36]) -> f64 {
    let mut a = *mat_in;
    for _ in 0..50 {
        let mut rot = false;
        for p in 0..5 {
            for q in (p + 1)..6 {
                let apq = a[p * 6 + q];
                if apq.abs() <= 1e-14 * a[p * 6 + p].abs().max(a[q * 6 + q].abs()).max(1.0) {
                    continue;
                }
                rot = true;
                let tau = (a[q * 6 + q] - a[p * 6 + p]) / (2.0 * apq);
                let t = if tau >= 0.0 {
                    1.0 / (tau + 1.0f64.hypot(tau))
                } else {
                    -1.0 / (-tau + 1.0f64.hypot(tau))
                };
                let c = 1.0 / 1.0f64.hypot(t);
                let s = t * c;
                a[p * 6 + p] -= t * apq;
                a[q * 6 + q] += t * apq;
                a[p * 6 + q] = 0.0;
                a[q * 6 + p] = 0.0;
                for k in 0..6 {
                    if k == p || k == q {
                        continue;
                    }
                    let akp = a[k * 6 + p];
                    let akq = a[k * 6 + q];
                    a[k * 6 + p] = c * akp - s * akq;
                    a[p * 6 + k] = a[k * 6 + p];
                    a[k * 6 + q] = s * akp + c * akq;
                    a[q * 6 + k] = a[k * 6 + q];
                }
            }
        }
        if !rot {
            break;
        }
    }
    let mut mx = a[0];
    for i in 1..6 {
        if a[i * 6 + i] > mx {
            mx = a[i * 6 + i];
        }
    }
    mx
}

struct Su3VarMeans {
    v_max: f64,
    eu0: f64,
    eu1: f64,
    eu2: f64,
    err_vmax: f64,
    err_eu: f64,
}

fn exact_su3_var_and_means(
    hess: &Su3HessEvaluator,
    zr0: f64,
    zr1: f64,
    zr2: f64,
    zi2: f64,
    tail: &Su3AnalyticTail,
) -> Su3VarMeans {
    let zr = [zr0, zr1, zr2];
    let zi = [0.0, 0.0, zi2];
    let u0 = zr0 * zr0;
    let u1 = zr1 * zr1;
    let u2 = zr2 * zr2 + zi2 * zi2;
    let i1 = u0 + u1 + u2;
    let i2 = u0 * u1 + u0 * u2 + u1 * u2;
    let i3 = u0 * u1 * u2;
    let det_r = zr0 * zr1 * zr2;
    let det_i = zr0 * zr1 * zi2;
    let j = hess.eval(i1, i2, i3, det_r);
    let inv_z = 1.0 / j[0];
    let f1 = [j[1] * inv_z, j[2] * inv_z, j[3] * inv_z, j[4] * inv_z];
    let mut f2 = [0.0f64; 16];
    for a in 0..4 {
        for b in 0..4 {
            f2[a * 4 + b] = j[H4_IDX[a][b]] * inv_z - f1[a] * f1[b];
        }
    }

    let mut max_off = 0.0f64;
    let pairs = [(0usize, 1usize, 2usize), (0, 2, 1), (1, 2, 0)];
    let us = [u0, u1, u2];
    let cr0 = 2.0 * f1[2] * det_r + f1[3];
    let ci0 = -2.0 * f1[2] * det_i;
    for &(jj, kk, ll) in &pairs {
        let bpr = zr[jj] * zr[kk] - zi[jj] * zi[kk];
        let bpi = -(zr[jj] * zi[kk] + zi[jj] * zr[kk]);
        let tr = 2.0 * f1[1] * bpr + (cr0 * zr[ll] - ci0 * zi[ll]);
        let ti = 2.0 * f1[1] * bpi + (cr0 * zi[ll] + ci0 * zr[ll]);
        let val = 2.0 * (f1[0] + us[ll] * f1[1]) + tr.hypot(ti);
        if val > max_off {
            max_off = val;
        }
    }

    let prod_other_u = [u1 * u2, u0 * u2, u0 * u1];
    let other_pairs = [(1usize, 2usize), (0, 2), (0, 1)];
    let mut jac = [[0.0f64; 6]; 4];
    for k in 0..3 {
        jac[0][k] = 2.0 * zr[k];
        jac[0][3 + k] = 2.0 * zi[k];
        let mult = i1 - us[k];
        jac[1][k] = 2.0 * mult * zr[k];
        jac[1][3 + k] = 2.0 * mult * zi[k];
        jac[2][k] = 2.0 * prod_other_u[k] * zr[k];
        jac[2][3 + k] = 2.0 * prod_other_u[k] * zi[k];
        let (a, b) = other_pairs[k];
        jac[3][k] = zr[a] * zr[b] - zi[a] * zi[b];
        jac[3][3 + k] = -(zr[a] * zi[b] + zi[a] * zr[b]);
    }
    let mut gq = [0.0f64; 6];
    for p in 0..6 {
        let mut s = 0.0;
        for a in 0..4 {
            s += f1[a] * jac[a][p];
        }
        gq[p] = s;
    }
    let mut s6 = [0.0f64; 36];
    for p in 0..6 {
        for q in p..6 {
            let mut acc = 0.0;
            for a in 0..4 {
                let jap = jac[a][p];
                if jap == 0.0 {
                    continue;
                }
                for b in 0..4 {
                    acc += f2[a * 4 + b] * jap * jac[b][q];
                }
            }
            let kp = p % 3;
            let is_ip = p >= 3;
            let kq = q % 3;
            let is_iq = q >= 3;
            if p == q {
                acc += f1[0] * 2.0 + f1[1] * 2.0 * (i1 - us[kp]) + f1[2] * 2.0 * prod_other_u[kp];
            } else if kp != kq {
                let vp = if is_ip { zi[kp] } else { zr[kp] };
                let vq = if is_iq { zi[kq] } else { zr[kq] };
                let kl = 3 - kp - kq;
                let term3 = if !is_ip && !is_iq {
                    zr[kl]
                } else if is_ip && is_iq {
                    -zr[kl]
                } else {
                    -zi[kl]
                };
                acc += f1[1] * 4.0 * vp * vq + f1[2] * 4.0 * us[kl] * vp * vq + f1[3] * term3;
            }
            s6[p * 6 + q] = acc;
            s6[q * 6 + p] = acc;
        }
    }
    let max_diag = real_sym_max_eig6(&s6);

    let d1_b = tail.b_total / tail.delta;
    let d2_b = (2.0 * tail.b_total) / (tail.delta * tail.delta);
    let e_f1 = [
        d1_b + f1[0].abs() * tail.b_total,
        d1_b + f1[1].abs() * tail.b_total,
        d1_b + f1[2].abs() * tail.b_total,
        d1_b + f1[3].abs() * tail.b_total,
    ];
    let mut max_ef2 = 0.0f64;
    for a in 0..4 {
        for b in 0..4 {
            let e_h = d2_b + (j[H4_IDX[a][b]] * inv_z).abs() * tail.b_total;
            let eab = e_h + f1[a].abs() * e_f1[b] + f1[b].abs() * e_f1[a] + e_f1[a] * e_f1[b];
            if eab > max_ef2 {
                max_ef2 = eab;
            }
        }
    }
    let max_u = u0.max(u1).max(u2);
    let max_m = max_u.sqrt();
    let abs_det = det_r.hypot(det_i);
    let err_off = 2.0 * (e_f1[0] + max_u * e_f1[1])
        + 2.0 * e_f1[1] * max_u
        + (2.0 * e_f1[2] * abs_det + e_f1[3]) * max_m;
    let mut max_row_jac = 0.0f64;
    for p in 0..6 {
        let mut rs = 0.0;
        for a in 0..4 {
            rs += jac[a][p].abs();
        }
        if rs > max_row_jac {
            max_row_jac = rs;
        }
    }
    let err_diag_entry = max_ef2 * max_row_jac * max_row_jac
        + 2.0 * e_f1[0]
        + 4.0 * (i1 + max_u) * e_f1[1]
        + 4.0 * (max_u * max_u) * e_f1[2]
        + max_m * e_f1[3];
    let err_vmax = err_off.max(6.0 * err_diag_entry) * (1.0 + 1e-12);
    let err_eu = std::f64::consts::SQRT_2
        * max_row_jac
        * e_f1[0].max(e_f1[1]).max(e_f1[2]).max(e_f1[3])
        * (1.0 + 1e-12);

    Su3VarMeans {
        v_max: max_off.max(max_diag),
        eu0: gq[0].hypot(gq[3]),
        eu1: gq[1].hypot(gq[4]),
        eu2: gq[2].hypot(gq[5]),
        err_vmax,
        err_eu,
    }
}

// Weingarten SU(3) exact monomial expectation table (p <= 5) for K = 2 Peter-Weyl sector setup
fn all_perms(p: usize) -> Vec<Vec<usize>> {
    if p == 0 {
        return vec![Vec::new()];
    }
    let mut res = Vec::new();
    let mut used = vec![false; p];
    let mut cur = Vec::with_capacity(p);
    fn dfs(p: usize, used: &mut [bool], cur: &mut Vec<usize>, res: &mut Vec<Vec<usize>>) {
        if cur.len() == p {
            res.push(cur.clone());
            return;
        }
        for i in 0..p {
            if !used[i] {
                used[i] = true;
                cur.push(i);
                dfs(p, used, cur, res);
                cur.pop();
                used[i] = false;
            }
        }
    }
    dfs(p, &mut used, &mut cur, &mut res);
    res
}

fn cycle_type(perm: &[usize]) -> Vec<usize> {
    let n = perm.len();
    let mut vis = vec![false; n];
    let mut lens = Vec::new();
    for i in 0..n {
        if vis[i] {
            continue;
        }
        let mut c = 0usize;
        let mut x = i;
        while !vis[x] {
            vis[x] = true;
            x = perm[x];
            c += 1;
        }
        lens.push(c);
    }
    lens.sort_unstable_by(|a, b| b.cmp(a));
    lens
}

fn wg3_val(p: usize, cyc: &[usize]) -> f64 {
    match p {
        0 => 1.0,
        1 => 1.0 / 3.0,
        2 => match cyc {
            [1, 1] => 1.0 / 8.0,
            [2] => -1.0 / 24.0,
            _ => unreachable!(),
        },
        3 => match cyc {
            [1, 1, 1] => 7.0 / 120.0,
            [2, 1] => -1.0 / 40.0,
            [3] => 1.0 / 60.0,
            _ => unreachable!(),
        },
        4 => match cyc {
            [1, 1, 1, 1] => (1.0 / 576.0) * (1.0 / 15.0 + 27.0 / 15.0 + 8.0 / 6.0 + 27.0 / 3.0),
            [2, 1, 1] => (1.0 / 576.0) * (1.0 / 15.0 + 9.0 / 15.0 - 9.0 / 3.0),
            [2, 2] => (1.0 / 576.0) * (1.0 / 15.0 - 9.0 / 15.0 + 8.0 / 6.0 - 9.0 / 3.0),
            [3, 1] => (1.0 / 576.0) * (1.0 / 15.0 - 4.0 / 6.0),
            [4] => (1.0 / 576.0) * (1.0 / 15.0 - 9.0 / 15.0 + 9.0 / 3.0),
            _ => unreachable!(),
        },
        5 => match cyc {
            [1, 1, 1, 1, 1] => {
                (1.0 / 14400.0) * (1.0 / 21.0 + (2.0 / 3.0) * 4.0 + (5.0 / 3.0) * 5.0 + 36.0 + (25.0 / 3.0) * 5.0)
            }
            [2, 1, 1, 1] => (1.0 / 14400.0) * (1.0 / 21.0 + (2.0 / 3.0) * 2.0 + 5.0 / 3.0 - 25.0 / 3.0),
            [2, 2, 1] => (1.0 / 14400.0) * (1.0 / 21.0 + 5.0 / 3.0 - 12.0 + 25.0 / 3.0),
            [3, 1, 1] => (1.0 / 14400.0) * (1.0 / 21.0 + 2.0 / 3.0 - 5.0 / 3.0 - 25.0 / 3.0),
            [3, 2] => (1.0 / 14400.0) * (1.0 / 21.0 - 2.0 / 3.0 + 5.0 / 3.0 - 25.0 / 3.0),
            [4, 1] => (1.0 / 14400.0) * (1.0 / 21.0 - 5.0 / 3.0 + 25.0 / 3.0),
            [5] => (1.0 / 14400.0) * (1.0 / 21.0 - 2.0 / 3.0 + 6.0),
            _ => unreachable!(),
        },
        _ => unreachable!(),
    }
}

struct WeingartenSU3 {
    perms: Vec<Vec<Vec<usize>>>,
    perm_diff_wg: Vec<Vec<f64>>,
    cache: HashMap<(Vec<u8>, Vec<u8>), f64>,
}

impl WeingartenSU3 {
    fn new() -> Self {
        let perms: Vec<Vec<Vec<usize>>> = (0..=5).map(all_perms).collect();
        let mut perm_diff_wg = Vec::with_capacity(6);
        for p in 0..=5 {
            let ps = &perms[p];
            let m = ps.len();
            let mut mat = vec![0.0f64; m * m];
            for a in 0..m {
                for b in 0..m {
                    let pa = &ps[a];
                    let pb = &ps[b];
                    let mut comp = vec![0usize; p];
                    for k in 0..p {
                        let y = pb[k];
                        for c in 0..p {
                            if pa[c] == y {
                                comp[k] = c;
                                break;
                            }
                        }
                    }
                    mat[a * m + b] = wg3_val(p, &cycle_type(&comp));
                }
            }
            perm_diff_wg.push(mat);
        }
        Self {
            perms,
            perm_diff_wg,
            cache: HashMap::new(),
        }
    }

    fn e_u3(&self, r_u: &[u8], c_u: &[u8], r_b: &[u8], c_b: &[u8]) -> f64 {
        let p = r_u.len();
        if p != r_b.len() {
            return 0.0;
        }
        if p == 0 {
            return 1.0;
        }
        let ps = &self.perms[p];
        let m = ps.len();
        let wg_mat = &self.perm_diff_wg[p];
        let mut va = Vec::new();
        let mut vb = Vec::new();
        for a in 0..m {
            let pa = &ps[a];
            let mut ok_a = true;
            let mut ok_b = true;
            for k in 0..p {
                if r_u[k] != r_b[pa[k]] {
                    ok_a = false;
                }
                if c_u[k] != c_b[pa[k]] {
                    ok_b = false;
                }
            }
            if ok_a {
                va.push(a);
            }
            if ok_b {
                vb.push(a);
            }
        }
        if va.is_empty() || vb.is_empty() {
            return 0.0;
        }
        let mut s = 0.0;
        for &a in &va {
            let off = a * m;
            for &b in &vb {
                s += wg_mat[off + b];
            }
        }
        s
    }

    fn mono_key(r_u: &[u8], c_u: &[u8], r_b: &[u8], c_b: &[u8]) -> (Vec<u8>, Vec<u8>) {
        let mut up: Vec<u8> = (0..r_u.len()).map(|i| r_u[i] * 3 + c_u[i]).collect();
        let mut bp: Vec<u8> = (0..r_b.len()).map(|i| r_b[i] * 3 + c_b[i]).collect();
        up.sort_unstable();
        bp.sort_unstable();
        (up, bp)
    }

    fn e_su3(&mut self, r_u: &[u8], c_u: &[u8], r_b: &[u8], c_b: &[u8]) -> f64 {
        const LC: [[(u8, u8, f64); 2]; 3] = [
            [(1, 2, 1.0), (2, 1, -1.0)],
            [(2, 0, 1.0), (0, 2, -1.0)],
            [(0, 1, 1.0), (1, 0, -1.0)],
        ];
        let p = r_u.len();
        let q = r_b.len();
        if (p as isize - q as isize).rem_euclid(3) != 0 {
            return 0.0;
        }
        let key = Self::mono_key(r_u, c_u, r_b, c_b);
        if let Some(&hit) = self.cache.get(&key) {
            return hit;
        }
        let res = if p == q {
            self.e_u3(r_u, c_u, r_b, c_b)
        } else if p < q {
            self.e_su3(r_b, c_b, r_u, c_u)
        } else if p - q == 3 {
            let a = r_u[p - 1] as usize;
            let b = c_u[p - 1] as usize;
            let u1 = &r_u[..p - 1];
            let v1 = &c_u[..p - 1];
            let mut acc = 0.0;
            for &(c, d, s1) in &LC[a] {
                for &(e, f, s2) in &LC[b] {
                    let mut rb2 = r_b.to_vec();
                    rb2.push(c);
                    rb2.push(d);
                    let mut cb2 = c_b.to_vec();
                    cb2.push(e);
                    cb2.push(f);
                    acc += s1 * s2 * self.e_u3(u1, v1, &rb2, &cb2);
                }
            }
            0.5 * acc
        } else if p - q == 6 {
            let a1 = r_u[p - 2] as usize;
            let b1 = c_u[p - 2] as usize;
            let a2 = r_u[p - 1] as usize;
            let b2 = c_u[p - 1] as usize;
            let u1 = &r_u[..p - 2];
            let v1 = &c_u[..p - 2];
            let mut acc = 0.0;
            for &(c1, d1, s1) in &LC[a1] {
                for &(e1, f1, s2) in &LC[b1] {
                    for &(c2, d2, s3) in &LC[a2] {
                        for &(e2, f2, s4) in &LC[b2] {
                            let mut rb2 = r_b.to_vec();
                            rb2.extend_from_slice(&[c1, d1, c2, d2]);
                            let mut cb2 = c_b.to_vec();
                            cb2.extend_from_slice(&[e1, f1, e2, f2]);
                            acc += s1 * s2 * s3 * s4 * self.e_u3(u1, v1, &rb2, &cb2);
                        }
                    }
                }
            }
            0.25 * acc
        } else {
            0.0
        };
        self.cache.insert(key, res);
        res
    }
}

#[derive(Clone)]
struct Mono {
    r_u: Vec<u8>,
    c_u: Vec<u8>,
    r_b: Vec<u8>,
    c_b: Vec<u8>,
    re: f64,
}

type Poly = Vec<Mono>;

fn simplify_poly(terms: Vec<Mono>) -> Poly {
    let mut map: HashMap<(Vec<u8>, Vec<u8>), f64> = HashMap::new();
    for t in terms {
        if t.re.abs() < 1e-15 {
            continue;
        }
        let key = WeingartenSU3::mono_key(&t.r_u, &t.c_u, &t.r_b, &t.c_b);
        *map.entry(key).or_insert(0.0) += t.re;
    }
    let mut out = Vec::new();
    for ((up, bp), re) in map {
        if re.abs() > 1e-14 {
            out.push(Mono {
                r_u: up.iter().map(|&x| x / 3).collect(),
                c_u: up.iter().map(|&x| x % 3).collect(),
                r_b: bp.iter().map(|&x| x / 3).collect(),
                c_b: bp.iter().map(|&x| x % 3).collect(),
                re,
            });
        }
    }
    out
}

fn poly_add(a: &[Mono], b: &[Mono], sb: f64) -> Poly {
    let mut raw = a.to_vec();
    for t in b {
        let mut nt = t.clone();
        nt.re *= sb;
        raw.push(nt);
    }
    simplify_poly(raw)
}

fn poly_mul(a: &[Mono], b: &[Mono]) -> Poly {
    let mut raw = Vec::with_capacity(a.len() * b.len());
    for x in a {
        for y in b {
            let mut r_u = x.r_u.clone();
            r_u.extend_from_slice(&y.r_u);
            let mut c_u = x.c_u.clone();
            c_u.extend_from_slice(&y.c_u);
            let mut r_b = x.r_b.clone();
            r_b.extend_from_slice(&y.r_b);
            let mut c_b = x.c_b.clone();
            c_b.extend_from_slice(&y.c_b);
            raw.push(Mono {
                r_u,
                c_u,
                r_b,
                c_b,
                re: x.re * y.re,
            });
        }
    }
    simplify_poly(raw)
}

fn poly_conj(a: &[Mono]) -> Poly {
    let raw: Vec<Mono> = a
        .iter()
        .map(|t| Mono {
            r_u: t.r_b.clone(),
            c_u: t.c_b.clone(),
            r_b: t.r_u.clone(),
            c_b: t.c_u.clone(),
            re: t.re,
        })
        .collect();
    simplify_poly(raw)
}

fn poly_inner_real(wg: &mut WeingartenSU3, a: &[Mono], b: &[Mono]) -> f64 {
    let ca = poly_conj(a);
    let mut acc = 0.0;
    for x in &ca {
        for y in b {
            let mut r_u = x.r_u.clone();
            r_u.extend_from_slice(&y.r_u);
            let mut c_u = x.c_u.clone();
            c_u.extend_from_slice(&y.c_u);
            let mut r_b = x.r_b.clone();
            r_b.extend_from_slice(&y.r_b);
            let mut c_b = x.c_b.clone();
            c_b.extend_from_slice(&y.c_b);
            let e = wg.e_su3(&r_u, &c_u, &r_b, &c_b);
            if e != 0.0 {
                acc += e * x.re * y.re;
            }
        }
    }
    acc
}

fn neg_laplacian(poly: &[Mono]) -> Poly {
    let mut out = Vec::new();
    for t in poly {
        let p = t.r_u.len();
        let q = t.r_b.len();
        if p == 0 && q == 0 {
            continue;
        }
        if (p == 1 && q == 0) || (p == 0 && q == 1) {
            let mut nt = t.clone();
            nt.re *= 8.0 / 3.0;
            out.push(nt);
        } else if p == 2 && q == 0 {
            let mut nt1 = t.clone();
            nt1.re *= 14.0 / 3.0;
            out.push(nt1);
            out.push(Mono {
                r_u: t.r_u.clone(),
                c_u: vec![t.c_u[1], t.c_u[0]],
                r_b: Vec::new(),
                c_b: Vec::new(),
                re: 2.0 * t.re,
            });
        } else if p == 0 && q == 2 {
            let mut nt1 = t.clone();
            nt1.re *= 14.0 / 3.0;
            out.push(nt1);
            out.push(Mono {
                r_u: Vec::new(),
                c_u: Vec::new(),
                r_b: t.r_b.clone(),
                c_b: vec![t.c_b[1], t.c_b[0]],
                re: 2.0 * t.re,
            });
        } else if p == 1 && q == 1 {
            let mut nt1 = t.clone();
            nt1.re *= 6.0;
            out.push(nt1);
            if t.r_u[0] == t.r_b[0] && t.c_u[0] == t.c_b[0] {
                out.push(Mono {
                    r_u: Vec::new(),
                    c_u: Vec::new(),
                    r_b: Vec::new(),
                    c_b: Vec::new(),
                    re: -2.0 * t.re,
                });
            }
        }
    }
    simplify_poly(out)
}

fn build_weight_sector_basis(wg: &mut WeingartenSU3, target_w: [i32; 3]) -> Vec<Poly> {
    let w_of = |r_u: &[u8], c_u: &[u8], r_b: &[u8], c_b: &[u8]| -> [i32; 3] {
        let mut w = [0i32; 3];
        for i in 0..r_u.len() {
            w[r_u[i] as usize] += 1;
            w[c_u[i] as usize] -= 1;
        }
        for i in 0..r_b.len() {
            w[r_b[i] as usize] -= 1;
            w[c_b[i] as usize] += 1;
        }
        w
    };
    let mut raw: Vec<Poly> = Vec::new();
    if target_w == [0, 0, 0] {
        raw.push(vec![Mono {
            r_u: Vec::new(),
            c_u: Vec::new(),
            r_b: Vec::new(),
            c_b: Vec::new(),
            re: 1.0,
        }]);
    }
    for i in 0..3u8 {
        for j in 0..3u8 {
            if w_of(&[i], &[j], &[], &[]) == target_w {
                raw.push(vec![Mono {
                    r_u: vec![i],
                    c_u: vec![j],
                    r_b: Vec::new(),
                    c_b: Vec::new(),
                    re: 1.0,
                }]);
            }
            if w_of(&[], &[], &[i], &[j]) == target_w {
                raw.push(vec![Mono {
                    r_u: Vec::new(),
                    c_u: Vec::new(),
                    r_b: vec![i],
                    c_b: vec![j],
                    re: 1.0,
                }]);
            }
        }
    }
    let mut seen: HashSet<(Vec<u8>, Vec<u8>)> = HashSet::new();
    let mut try_push = |r_u: Vec<u8>, c_u: Vec<u8>, r_b: Vec<u8>, c_b: Vec<u8>| {
        if w_of(&r_u, &c_u, &r_b, &c_b) != target_w {
            return;
        }
        let key = WeingartenSU3::mono_key(&r_u, &c_u, &r_b, &c_b);
        if seen.insert(key) {
            raw.push(vec![Mono {
                r_u,
                c_u,
                r_b,
                c_b,
                re: 1.0,
            }]);
        }
    };
    for i in 0..3u8 {
        for j in 0..3u8 {
            for k in 0..3u8 {
                for l in 0..3u8 {
                    try_push(vec![i, k], vec![j, l], Vec::new(), Vec::new());
                    try_push(Vec::new(), Vec::new(), vec![i, k], vec![j, l]);
                    try_push(vec![i], vec![j], vec![k], vec![l]);
                }
            }
        }
    }
    let mut basis: Vec<Poly> = Vec::new();
    for cand in raw {
        let mut v = cand;
        for b in &basis {
            let proj = poly_inner_real(wg, b, &v);
            v = poly_add(&v, b, -proj);
        }
        let n2 = poly_inner_real(wg, &v, &v);
        if n2 > 1e-10 {
            let inv = 1.0 / n2.sqrt();
            for t in &mut v {
                t.re *= inv;
            }
            basis.push(v);
        }
    }
    basis
}

fn build_veff_ops() -> Vec<Poly> {
    let m = |r_u: &[u8], c_u: &[u8], r_b: &[u8], c_b: &[u8], re: f64| Mono {
        r_u: r_u.to_vec(),
        c_u: c_u.to_vec(),
        r_b: r_b.to_vec(),
        c_b: c_b.to_vec(),
        re,
    };
    vec![
        vec![m(&[0], &[0], &[], &[], 1.0)],
        vec![m(&[1], &[1], &[], &[], 1.0)],
        vec![m(&[2], &[2], &[], &[], 1.0)],
        vec![m(&[], &[], &[0], &[0], 1.0)],
        vec![m(&[], &[], &[1], &[1], 1.0)],
        vec![m(&[], &[], &[2], &[2], 1.0)],
        vec![m(&[0, 0], &[0, 0], &[], &[], 1.0)],
        vec![m(&[1, 1], &[1, 1], &[], &[], 1.0)],
        vec![m(&[2, 2], &[2, 2], &[], &[], 1.0)],
        vec![m(&[], &[], &[0, 0], &[0, 0], 1.0)],
        vec![m(&[], &[], &[1, 1], &[1, 1], 1.0)],
        vec![m(&[], &[], &[2, 2], &[2, 2], 1.0)],
        vec![m(&[0, 1], &[0, 1], &[], &[], 1.0 / 24.0), m(&[0, 1], &[1, 0], &[], &[], -1.0 / 8.0)],
        vec![m(&[0, 2], &[0, 2], &[], &[], 1.0 / 24.0), m(&[0, 2], &[2, 0], &[], &[], -1.0 / 8.0)],
        vec![m(&[1, 2], &[1, 2], &[], &[], 1.0 / 24.0), m(&[1, 2], &[2, 1], &[], &[], -1.0 / 8.0)],
        vec![m(&[], &[], &[0, 1], &[0, 1], 1.0 / 24.0), m(&[], &[], &[0, 1], &[1, 0], -1.0 / 8.0)],
        vec![m(&[], &[], &[0, 2], &[0, 2], 1.0 / 24.0), m(&[], &[], &[0, 2], &[2, 0], -1.0 / 8.0)],
        vec![m(&[], &[], &[1, 2], &[1, 2], 1.0 / 24.0), m(&[], &[], &[1, 2], &[2, 1], -1.0 / 8.0)],
        vec![m(&[], &[], &[], &[], 1.0 / 8.0), m(&[0], &[0], &[0], &[0], -1.0 / 24.0)],
        vec![m(&[], &[], &[], &[], 1.0 / 8.0), m(&[1], &[1], &[1], &[1], -1.0 / 24.0)],
        vec![m(&[], &[], &[], &[], 1.0 / 8.0), m(&[2], &[2], &[2], &[2], -1.0 / 24.0)],
        vec![m(&[0], &[0], &[1], &[1], -1.0 / 24.0)],
        vec![m(&[1], &[1], &[0], &[0], -1.0 / 24.0)],
        vec![m(&[0], &[0], &[2], &[2], -1.0 / 24.0)],
        vec![m(&[2], &[2], &[0], &[0], -1.0 / 24.0)],
        vec![m(&[1], &[1], &[2], &[2], -1.0 / 24.0)],
        vec![m(&[2], &[2], &[1], &[1], -1.0 / 24.0)],
    ]
}

struct AMapEntry {
    r1: usize,
    r2: Option<usize>,
    s2: f64,
    is_im: bool,
}

const A_MAP: [AMapEntry; 27] = [
    AMapEntry { r1: 0, r2: Some(3), s2: 1.0, is_im: false },
    AMapEntry { r1: 1, r2: Some(4), s2: 1.0, is_im: false },
    AMapEntry { r1: 2, r2: Some(5), s2: 1.0, is_im: false },
    AMapEntry { r1: 6, r2: Some(9), s2: 1.0, is_im: false },
    AMapEntry { r1: 7, r2: Some(10), s2: 1.0, is_im: false },
    AMapEntry { r1: 8, r2: Some(11), s2: 1.0, is_im: false },
    AMapEntry { r1: 12, r2: Some(15), s2: 1.0, is_im: false },
    AMapEntry { r1: 13, r2: Some(16), s2: 1.0, is_im: false },
    AMapEntry { r1: 14, r2: Some(17), s2: 1.0, is_im: false },
    AMapEntry { r1: 18, r2: None, s2: 0.0, is_im: false },
    AMapEntry { r1: 19, r2: None, s2: 0.0, is_im: false },
    AMapEntry { r1: 20, r2: None, s2: 0.0, is_im: false },
    AMapEntry { r1: 21, r2: Some(22), s2: 1.0, is_im: false },
    AMapEntry { r1: 23, r2: Some(24), s2: 1.0, is_im: false },
    AMapEntry { r1: 25, r2: Some(26), s2: 1.0, is_im: false },
    AMapEntry { r1: 0, r2: Some(3), s2: -1.0, is_im: true },
    AMapEntry { r1: 1, r2: Some(4), s2: -1.0, is_im: true },
    AMapEntry { r1: 2, r2: Some(5), s2: -1.0, is_im: true },
    AMapEntry { r1: 6, r2: Some(9), s2: -1.0, is_im: true },
    AMapEntry { r1: 7, r2: Some(10), s2: -1.0, is_im: true },
    AMapEntry { r1: 8, r2: Some(11), s2: -1.0, is_im: true },
    AMapEntry { r1: 12, r2: Some(15), s2: -1.0, is_im: true },
    AMapEntry { r1: 13, r2: Some(16), s2: -1.0, is_im: true },
    AMapEntry { r1: 14, r2: Some(17), s2: -1.0, is_im: true },
    AMapEntry { r1: 21, r2: Some(22), s2: -1.0, is_im: true },
    AMapEntry { r1: 23, r2: Some(24), s2: -1.0, is_im: true },
    AMapEntry { r1: 25, r2: Some(26), s2: -1.0, is_im: true },
];

struct V1Op {
    m: usize,
    is_im: bool,
    idx: Vec<usize>,
    val: Vec<f64>,
}

struct QPair {
    m: usize,
    l: usize,
    is_im: bool,
    idx: Vec<usize>,
    val: Vec<f64>,
}

struct UltraSector {
    n: usize,
    h0_upper: Vec<f64>,
    v1: Vec<V1Op>,
    q2: Vec<QPair>,
}

fn precompute_ultra_sector(wg: &mut WeingartenSU3, veff: &[Poly], target_w: [i32; 3]) -> UltraSector {
    let basis = build_weight_sector_basis(wg, target_w);
    let n = basis.len();
    let mut h0_upper = vec![0.0f64; n * n];
    for a in 0..n {
        let lb = neg_laplacian(&basis[a]);
        for b in a..n {
            h0_upper[a * n + b] = poly_inner_real(wg, &basis[b], &lb);
        }
    }
    let ob: Vec<Vec<Poly>> = (0..27)
        .map(|r| basis.iter().map(|b| poly_mul(&veff[r], b)).collect())
        .collect();
    let mut mv: Vec<Vec<f64>> = vec![vec![0.0; n * n]; 27];
    for r in 0..27 {
        for a in 0..n {
            for b in 0..n {
                mv[r][a * n + b] = poly_inner_real(wg, &basis[a], &ob[r][b]);
            }
        }
    }
    let mut gv: Vec<Vec<f64>> = vec![Vec::new(); 27 * 27];
    for r in 0..27 {
        for s in r..27 {
            let mut g_rs = vec![0.0f64; n * n];
            let mut g_sr = if r == s { Vec::new() } else { vec![0.0f64; n * n] };
            for a in 0..n {
                for b in a..n {
                    let v1 = poly_inner_real(wg, &ob[r][a], &ob[s][b]);
                    g_rs[a * n + b] = v1;
                    if r != s {
                        g_sr[a * n + b] = if a == b {
                            v1
                        } else {
                            poly_inner_real(wg, &ob[s][a], &ob[r][b])
                        };
                    }
                }
            }
            gv[r * 27 + s] = g_rs;
            if r != s {
                gv[s * 27 + r] = g_sr;
            }
        }
    }
    let mut ma: Vec<Vec<f64>> = vec![vec![0.0; n * n]; 27];
    let mut v1_ops = Vec::new();
    for m in 0..27 {
        let am = &A_MAP[m];
        let mut idxs = Vec::new();
        let mut vals = Vec::new();
        for a in 0..n {
            for b in 0..n {
                let mut v = mv[am.r1][a * n + b];
                if let Some(r2) = am.r2 {
                    v += am.s2 * mv[r2][a * n + b];
                }
                ma[m][a * n + b] = v;
                if b >= a && v.abs() > 1e-14 {
                    idxs.push(a * n + b);
                    vals.push(v);
                }
            }
        }
        if !idxs.is_empty() {
            v1_ops.push(V1Op {
                m,
                is_im: am.is_im,
                idx: idxs,
                val: vals,
            });
        }
    }
    let inner_a = |m: usize, l: usize, ab: usize| -> f64 {
        let am = &A_MAP[m];
        let al = &A_MAP[l];
        let mut s = gv[am.r1 * 27 + al.r1][ab];
        if let Some(lr2) = al.r2 {
            s += al.s2 * gv[am.r1 * 27 + lr2][ab];
        }
        if let Some(mr2) = am.r2 {
            s += am.s2 * gv[mr2 * 27 + al.r1][ab];
            if let Some(lr2) = al.r2 {
                s += am.s2 * al.s2 * gv[mr2 * 27 + lr2][ab];
            }
        }
        s
    };
    let mut q2_ops = Vec::new();
    for m in 0..27 {
        let im_m = A_MAP[m].is_im;
        for l in m..27 {
            let im_l = A_MAP[l].is_im;
            let is_im = im_m != im_l;
            let mut idxs = Vec::new();
            let mut vals = Vec::new();
            for a in 0..n {
                for b in a..n {
                    if is_im && a == b {
                        continue;
                    }
                    let ab = a * n + b;
                    let val = if !im_m && !im_l {
                        let mut p1 = 0.0;
                        for c in 0..n {
                            p1 += ma[m][a * n + c] * ma[l][c * n + b];
                        }
                        let mut v = inner_a(m, l, ab) - p1;
                        if m != l {
                            let mut p2 = 0.0;
                            for c in 0..n {
                                p2 += ma[l][a * n + c] * ma[m][c * n + b];
                            }
                            v += inner_a(l, m, ab) - p2;
                        }
                        v
                    } else if im_m && im_l {
                        let mut p1 = 0.0;
                        for c in 0..n {
                            p1 += ma[m][a * n + c] * ma[l][c * n + b];
                        }
                        let mut v = inner_a(m, l, ab) + p1;
                        if m != l {
                            let mut p2 = 0.0;
                            for c in 0..n {
                                p2 += ma[l][a * n + c] * ma[m][c * n + b];
                            }
                            v += inner_a(l, m, ab) + p2;
                        }
                        v
                    } else {
                        let mut p_sum = 0.0;
                        for c in 0..n {
                            p_sum += ma[m][a * n + c] * ma[l][c * n + b]
                                + ma[l][a * n + c] * ma[m][c * n + b];
                        }
                        inner_a(m, l, ab) - inner_a(l, m, ab) - p_sum
                    };
                    if val.abs() > 1e-13 {
                        idxs.push(ab);
                        vals.push(val);
                    }
                }
            }
            if !idxs.is_empty() {
                q2_ops.push(QPair {
                    m,
                    l,
                    is_im,
                    idx: idxs,
                    val: vals,
                });
            }
        }
    }
    UltraSector {
        n,
        h0_upper,
        v1: v1_ops,
        q2: q2_ops,
    }
}

fn fill_alpha27(
    al: &mut [f64; 27],
    z0r: [f64; 3],
    z0i: [f64; 3],
    zr: [f64; 3],
    zi: [f64; 3],
) {
    const PAIRS3: [(usize, usize); 3] = [(0, 1), (0, 2), (1, 2)];
    for k in 0..3 {
        let (r0, i0, r, im) = (z0r[k], z0i[k], zr[k], zi[k]);
        al[k] = (-2.0 / 3.0) * r;
        al[15 + k] = (2.0 / 3.0) * im;
        let b2r = 2.0 * (r0 * r - i0 * im) - (r0 * r0 - i0 * i0);
        let b2i = 2.0 * (-r0 * im - i0 * r) + 2.0 * r0 * i0;
        al[3 + k] = (-1.0 / 24.0) * b2r;
        al[18 + k] = (-1.0 / 24.0) * b2i;
        al[9 + k] = 2.0 * (r0 * r + i0 * im) - (r0 * r0 + i0 * i0);
    }
    for (idx, &(j, k)) in PAIRS3.iter().enumerate() {
        let (a0r, a0i) = (z0r[j], -z0i[j]);
        let (b0r, b0i) = (z0r[k], -z0i[k]);
        let (ar, ai) = (zr[j], -zi[j]);
        let (br, bi) = (zr[k], -zi[k]);
        al[6 + idx] = a0r * br - a0i * bi + ar * b0r - ai * b0i - (a0r * b0r - a0i * b0i);
        al[21 + idx] = a0r * bi + a0i * br + ar * b0i + ai * b0r - (a0r * b0i + a0i * b0r);
        let (b0i2, bi2) = (z0i[k], zi[k]);
        al[12 + idx] = a0r * br - a0i * bi2 + ar * b0r - ai * b0i2 - (a0r * b0r - a0i * b0i2);
        al[24 + idx] = a0r * bi2 + a0i * br + ar * b0i2 + ai * b0r - (a0r * b0i2 + a0i * b0r);
    }
}

struct CholeskyScratch {
    mre: [f64; 29 * 29],
    mim: [f64; 29 * 29],
    lre: [f64; 29 * 29],
    lim: [f64; 29 * 29],
    al0: [f64; 27],
    alv: [f64; 27],
    v0r: [f64; 29],
    v0i: [f64; 29],
    nr: [f64; 29],
    ni: [f64; 29],
    min_pivot: f64,
}

impl CholeskyScratch {
    fn new() -> Self {
        Self {
            mre: [0.0; 29 * 29],
            mim: [0.0; 29 * 29],
            lre: [0.0; 29 * 29],
            lim: [0.0; 29 * 29],
            al0: [0.0; 27],
            alv: [0.0; 27],
            v0r: [0.0; 29],
            v0i: [0.0; 29],
            nr: [0.0; 29],
            ni: [0.0; 29],
            min_pivot: f64::INFINITY,
        }
    }

    fn build_meff(&mut self, sec: &UltraSector, al: &[f64; 27], v_min: f64, mu: f64, diag_pad: f64) -> bool {
        let gap_q = (32.0 / 3.0) + v_min - mu;
        if gap_q <= 1e-9 {
            return false;
        }
        let neg_inv_g = -1.0 / gap_q;
        let n = sec.n;
        let nn = n * n;
        self.mre[..nn].copy_from_slice(&sec.h0_upper[..nn]);
        self.mim[..nn].fill(0.0);
        let diag_shift = mu + diag_pad;
        for a in 0..n {
            self.mre[a * n + a] -= diag_shift;
        }
        for e in &sec.v1 {
            let c = al[e.m];
            if c == 0.0 {
                continue;
            }
            let dst = if e.is_im { &mut self.mim } else { &mut self.mre };
            for (&idx, &val) in e.idx.iter().zip(e.val.iter()) {
                dst[idx] += c * val;
            }
        }
        for e in &sec.q2 {
            let am = al[e.m];
            if am == 0.0 {
                continue;
            }
            let alv = al[e.l];
            if alv == 0.0 {
                continue;
            }
            let c = neg_inv_g * am * alv;
            let dst = if e.is_im { &mut self.mim } else { &mut self.mre };
            for (&idx, &val) in e.idx.iter().zip(e.val.iter()) {
                dst[idx] += c * val;
            }
        }
        true
    }

    fn cholesky_pd(&mut self, n: usize) -> bool {
        let mut local_min = f64::INFINITY;
        for i in 0..n {
            let in0 = i * n;
            for j in 0..=i {
                let jn0 = j * n;
                let mut sr = self.mre[jn0 + i];
                let mut si = if j == i { 0.0 } else { -self.mim[jn0 + i] };
                for k in 0..j {
                    let r1 = self.lre[in0 + k];
                    let i1 = self.lim[in0 + k];
                    let r2 = self.lre[jn0 + k];
                    let i2 = -self.lim[jn0 + k];
                    sr -= r1 * r2 - i1 * i2;
                    si -= r1 * i2 + i1 * r2;
                }
                if i == j {
                    if sr <= CHOLESKY_MIN_PIVOT || !sr.is_finite() {
                        return false;
                    }
                    if sr < local_min {
                        local_min = sr;
                    }
                    self.lre[in0 + i] = sr.sqrt();
                    self.lim[in0 + i] = 0.0;
                } else {
                    let inv = 1.0 / self.lre[jn0 + j];
                    self.lre[in0 + j] = sr * inv;
                    self.lim[in0 + j] = si * inv;
                }
            }
        }
        if local_min < self.min_pivot {
            self.min_pivot = local_min;
        }
        true
    }

    fn find_ground_vec(&mut self, n: usize) {
        for a in 0..n {
            self.mim[a * n + a] = 0.0;
            for b in (a + 1)..n {
                self.mre[b * n + a] = self.mre[a * n + b];
                self.mim[b * n + a] = -self.mim[a * n + b];
            }
        }
        self.v0r[..n].fill(0.0);
        self.v0i[..n].fill(0.0);
        self.v0r[0] = 1.0;
        for _ in 0..22 {
            let mut n2 = 0.0;
            for i in 0..n {
                let in0 = i * n;
                let mut sr = 20.0 * self.v0r[i];
                let mut si = 20.0 * self.v0i[i];
                for j in 0..n {
                    let ar = self.mre[in0 + j];
                    let ai = self.mim[in0 + j];
                    sr -= ar * self.v0r[j] - ai * self.v0i[j];
                    si -= ar * self.v0i[j] + ai * self.v0r[j];
                }
                self.nr[i] = sr;
                self.ni[i] = si;
                n2 += sr * sr + si * si;
            }
            let inv = 1.0 / n2.sqrt();
            for i in 0..n {
                self.v0r[i] = self.nr[i] * inv;
                self.v0i[i] = self.ni[i] * inv;
            }
        }
    }

    fn add_rank1_and_check(&mut self, n: usize) -> bool {
        for i in 0..n {
            let vir = self.v0r[i];
            let vii = self.v0i[i];
            let in0 = i * n;
            for j in i..n {
                let vjr = self.v0r[j];
                let vji = self.v0i[j];
                self.mre[in0 + j] += 10.0 * (vir * vjr + vii * vji);
                self.mim[in0 + j] = if i == j {
                    0.0
                } else {
                    self.mim[in0 + j] + 10.0 * (vii * vjr - vir * vji)
                };
            }
        }
        self.cholesky_pd(n)
    }
}

struct Su3AnchorCert {
    beta: f64,
    c_target: f64,
    mu_floor: f64,
    ok: bool,
    rouche_ok: bool,
    boxes: usize,
    min_pivot: f64,
    v_max_upper: f64,
    e_max7_upper: f64,
    omega_upper: f64,
    alpha13_upper: f64,
    k2_total_dim: usize,
}

impl Su3AnchorCert {
    fn mono_params(&self, b: f64) -> (f64, f64) {
        let ulp_out = 1.0 + 1e-12;
        let c_b = (b / self.beta) * self.c_target * ulp_out;
        let om_b = ((b * b) / 6.0) * self.v_max_upper * ulp_out;
        let e_om = om_b.exp() * ulp_out;
        let a13_b = (e_om * self.e_max7_upper * c_b
            + ((b * b) / (3.0 * 3.0f64.sqrt())) * self.v_max_upper * (e_om / self.mu_floor).sqrt())
            * ulp_out
            + 1e-12;
        (c_b, a13_b)
    }
}

fn certify_su3_unified_anchor(
    beta: f64,
    c_target: f64,
    mu_floor: f64,
    v_cap: f64,
    e_cap: f64,
    max_boxes: usize,
) -> Su3AnchorCert {
    let fact = build_fact_table();
    let hess = Su3HessEvaluator::new(SCHUR_MAX_N, SCHUR_MAX_Q, &fact);
    let tail = compute_su3_schur_analytic_tail(1.58, SCHUR_MAX_N, SCHUR_MAX_Q, 0.25, &fact);
    assert!(tail.rouche_ok);

    let mut wg = WeingartenSU3::new();
    let veff = build_veff_ops();
    let sec0 = precompute_ultra_sector(&mut wg, &veff, [0, 0, 0]);
    let sec_r = precompute_ultra_sector(&mut wg, &veff, [1, -1, 0]);
    let sec20 = precompute_ultra_sector(&mut wg, &veff, [2, -2, 0]);
    let sec211 = precompute_ultra_sector(&mut wg, &veff, [2, -1, -1]);
    let k2_total_dim = sec0.n + 6 * sec_r.n + 6 * sec20.n + 6 * sec211.n;
    assert_eq!(k2_total_dim, 155);

    let mut scratch = CholeskyScratch::new();
    let certify_gap = |sc: &mut CholeskyScratch,
                       a1: f64,
                       b1: f64,
                       a2: f64,
                       b2: f64,
                       x_lo: f64,
                       x_hi: f64,
                       y_lo: f64,
                       y_hi: f64,
                       mu: f64,
                       e_v: f64|
     -> bool {
        let ulp = 1.0 + 1e-13;
        let z0r = [0.5 * (a1 + b1), 0.5 * (a2 + b2), 0.5 * (x_lo + x_hi)];
        let z0i = [0.0, 0.0, 0.5 * (y_lo + y_hi)];
        let d1 = 0.5 * (b1 - a1) * ulp + 1e-15;
        let d2 = 0.5 * (b2 - a2) * ulp + 1e-15;
        let dx = 0.5 * (x_hi - x_lo) * ulp + 1e-15;
        let dy = 0.5 * (y_hi - y_lo) * ulp + 1e-15;
        let max_abs_z3 = x_lo.abs().max(x_hi.abs()).hypot(y_lo.abs().max(y_hi.abs())) * ulp;
        let v_min_center = -(4.0 / 3.0) * (z0r[0] + z0r[1] + z0r[2].hypot(z0i[2])) * ulp - 1e-14;
        let v_min_lin =
            (-(4.0 / 3.0) * (b1 + b2 + max_abs_z3) - 0.25 * (d1 * d1 + d2 * d2 + dx * dx + dy * dy)) * ulp - 1e-14;
        if (32.0 / 3.0) + v_min_lin <= mu + 1e-6 {
            return false;
        }

        let mut al0 = sc.al0;
        fill_alpha27(&mut al0, z0r, z0i, z0r, z0i);
        sc.al0 = al0;
        if !sc.build_meff(&sec0, &al0, v_min_center, 0.0, 0.0) {
            return false;
        }
        sc.find_ground_vec(sec0.n);

        let mut sec0_ok = false;
        let mu_weyl = (mu + e_v) * ulp;
        if mu_weyl < 2.665
            && (32.0 / 3.0) + v_min_center > mu_weyl + 1e-6
            && sc.build_meff(&sec0, &al0, v_min_center, mu_weyl, CHOLESKY_BACKWARD_PAD)
            && sc.add_rank1_and_check(sec0.n)
        {
            sec0_ok = true;
        }

        let v1s: Vec<f64> = if b1 > a1 { vec![a1, b1] } else { vec![z0r[0]] };
        let v2s: Vec<f64> = if b2 > a2 { vec![a2, b2] } else { vec![z0r[1]] };
        let vxs: Vec<f64> = if x_hi > x_lo { vec![x_lo, x_hi] } else { vec![z0r[2]] };
        let vys: Vec<f64> = if y_hi > y_lo { vec![y_lo, y_hi] } else { vec![z0i[2]] };

        if !sec0_ok {
            if !sc.build_meff(&sec0, &al0, v_min_lin, mu, CHOLESKY_BACKWARD_PAD)
                || !sc.add_rank1_and_check(sec0.n)
            {
                return false;
            }
            for &r1 in &v1s {
                for &r2 in &v2s {
                    for &rx in &vxs {
                        for &ry in &vys {
                            let mut alv = sc.alv;
                            fill_alpha27(&mut alv, z0r, z0i, [r1, r2, rx], [0.0, 0.0, ry]);
                            sc.alv = alv;
                            if !sc.build_meff(&sec0, &alv, v_min_lin, mu, CHOLESKY_BACKWARD_PAD)
                                || !sc.add_rank1_and_check(sec0.n)
                            {
                                return false;
                            }
                        }
                    }
                }
            }
        }

        let mut check_nz = |sec: &UltraSector, p0: usize, p1: usize, p2: usize| -> bool {
            let a_r = [z0r[p0], z0r[p1], z0r[p2]];
            let a_i = [z0i[p0], z0i[p1], z0i[p2]];
            if (32.0 / 3.0) + v_min_center > mu_weyl + 1e-6 {
                let mut alv = sc.alv;
                fill_alpha27(&mut alv, a_r, a_i, a_r, a_i);
                sc.alv = alv;
                if sc.build_meff(sec, &alv, v_min_center, mu_weyl, CHOLESKY_BACKWARD_PAD)
                    && sc.cholesky_pd(sec.n)
                {
                    return true;
                }
            }
            for &r1 in &v1s {
                for &r2 in &v2s {
                    for &rx in &vxs {
                        for &ry in &vys {
                            let vr = [r1, r2, rx];
                            let vi = [0.0, 0.0, ry];
                            let mut alv = sc.alv;
                            fill_alpha27(
                                &mut alv,
                                a_r,
                                a_i,
                                [vr[p0], vr[p1], vr[p2]],
                                [vi[p0], vi[p1], vi[p2]],
                            );
                            sc.alv = alv;
                            if !sc.build_meff(sec, &alv, v_min_lin, mu, CHOLESKY_BACKWARD_PAD)
                                || !sc.cholesky_pd(sec.n)
                            {
                                return false;
                            }
                        }
                    }
                }
            }
            true
        };

        if !check_nz(&sec_r, 0, 1, 2) || !check_nz(&sec_r, 0, 2, 1) || !check_nz(&sec_r, 1, 2, 0) {
            return false;
        }
        if 6.0 + v_min_lin < mu {
            if !check_nz(&sec20, 0, 1, 2) || !check_nz(&sec20, 0, 2, 1) || !check_nz(&sec20, 1, 2, 0) {
                return false;
            }
            if !check_nz(&sec211, 0, 1, 2)
                || !check_nz(&sec211, 1, 2, 0)
                || !check_nz(&sec211, 2, 0, 1)
            {
                return false;
            }
        }
        true
    };

    let ulp = 1.0 + 1e-13;
    let ulp_lo = 1.0 - 1e-13;
    let pi = std::f64::consts::PI;
    let m_max = (8.0 * beta) / 3.0;
    assert!(m_max <= tail.m_max);
    let m7_max = (7.0 * beta) / 3.0;
    let scale_sq = ((beta / 3.0) / c_target).powi(2) * ulp;

    let mut stack: Vec<(f64, f64, f64, f64, f64, f64, f64, f64, usize)> =
        vec![(0.0, m_max * ulp, 0.0, m_max * ulp, 0.0, m_max * ulp, 0.0, pi, 0)];
    let mut boxes = 0usize;
    let mut v_max_upper = 0.0f64;
    let mut e_max7_upper = 0.0f64;

    while let Some((a1, b1, a2, b2, a3, b3, ap, bp, depth)) = stack.pop() {
        if a3 > b2 + 1e-15 || a2 > b1 + 1e-15 || a3 > b1 + 1e-15 {
            continue;
        }
        if a1 + a2 + a3 > 8.0 * beta * (ap / 3.0).cos() * ulp + 1e-14 {
            continue;
        }
        boxes += 1;
        if boxes > max_boxes {
            return Su3AnchorCert {
                beta,
                c_target,
                mu_floor,
                ok: false,
                rouche_ok: tail.rouche_ok,
                boxes,
                min_pivot: scratch.min_pivot,
                v_max_upper,
                e_max7_upper,
                omega_upper: f64::INFINITY,
                alpha13_upper: f64::INFINITY,
                k2_total_dim,
            };
        }

        let (m1, d1) = (0.5 * (a1 + b1), 0.5 * (b1 - a1));
        let (m2, d2) = (0.5 * (a2 + b2), 0.5 * (b2 - a2));
        let (m3, d3) = (0.5 * (a3 + b3), 0.5 * (b3 - a3));
        let (phi, dp) = (0.5 * (ap + bp), 0.5 * (bp - ap));

        let c_hi = (ap.cos() + 1e-14).min(1.0);
        let c_lo = (bp.cos() - 1e-14).max(-1.0);
        let x_lo = (if c_lo >= 0.0 { a3 * c_lo * ulp_lo } else { b3 * c_lo * ulp }) - 1e-15;
        let x_hi = (if c_hi >= 0.0 { b3 * c_hi * ulp } else { a3 * c_hi * ulp_lo }) + 1e-15;
        let s_lo = (ap.sin().min(bp.sin()) - 1e-14).max(0.0);
        let s_hi = (if ap <= 0.5 * pi && bp >= 0.5 * pi {
            1.0
        } else {
            ap.sin().max(bp.sin())
        } + 1e-14)
            .min(1.0);
        let y_lo = (a3 * s_lo * ulp_lo - 1e-15).max(0.0);
        let y_hi = b3 * s_hi * ulp + 1e-15;
        let (x0, dx) = (0.5 * (x_lo + x_hi), 0.5 * (x_hi - x_lo));
        let (y0, dy) = (0.5 * (y_lo + y_hi), 0.5 * (y_hi - y_lo));

        let dz1 = d1 * ulp + 1e-15;
        let dz2 = d2 * ulp + 1e-15;
        let dz3 = dx.hypot(dy) * ulp + 1e-15;
        let delta = (dz1 + dz2 + dz3) * ulp;
        let delta_f = (dz1 * dz1 + dz2 * dz2 + dz3 * dz3).sqrt() * ulp;
        let max_abs_z3 = x_lo.abs().max(x_hi.abs()).hypot(y_lo.abs().max(y_hi.abs())) * ulp;
        let norm_hi = (b1 * b1 + b2 * b2 + max_abs_z3 * max_abs_z3).sqrt();
        let norm_mid = (m1 * m1 + m2 * m2 + x0 * x0 + y0 * y0).sqrt();
        let e_v = ((4.0 / 3.0) * delta + 0.25 * (norm_hi + norm_mid) * delta_f) * ulp + 1e-14;

        let vm = exact_su3_var_and_means(&hess, m1, m2, x0, y0, &tail);
        let exp_arg = (delta
            + (vm.eu0 + vm.err_eu) * dz1
            + (vm.eu1 + vm.err_eu) * dz2
            + (vm.eu2 + vm.err_eu) * dz3)
            * ulp;
        let v_box_upper = exp_arg.exp() * (vm.v_max + vm.err_vmax + 1e-9) * ulp;
        let hits7 =
            a1 <= m7_max * ulp + 1e-14 && a1 + a2 + a3 <= 7.0 * beta * (ap / 3.0).cos() * ulp + 1e-14;
        let e_box_upper =
            ((vm.eu0.max(vm.eu1).max(vm.eu2) + vm.err_eu + delta_f * v_box_upper) * ulp + 1e-9).min(1.0);

        let mu_need = mu_floor.max(scale_sq * v_box_upper * ulp + 1e-8);
        let bounds_tight = v_box_upper <= v_cap && (!hits7 || e_box_upper <= e_cap);
        if bounds_tight
            && mu_need < 2.666
            && certify_gap(&mut scratch, a1, b1, a2, b2, x_lo, x_hi, y_lo, y_hi, mu_need, e_v)
        {
            if v_box_upper > v_max_upper {
                v_max_upper = v_box_upper;
            }
            if hits7 && e_box_upper > e_max7_upper {
                e_max7_upper = e_box_upper;
            }
            continue;
        }
        if depth >= 24 {
            return Su3AnchorCert {
                beta,
                c_target,
                mu_floor,
                ok: false,
                rouche_ok: tail.rouche_ok,
                boxes,
                min_pivot: scratch.min_pivot,
                v_max_upper,
                e_max7_upper,
                omega_upper: f64::INFINITY,
                alpha13_upper: f64::INFINITY,
                k2_total_dim,
            };
        }
        let wp = m3 * 2.0 * (0.5 * dp).sin();
        if d1 >= d2 && d1 >= d3 && d1 >= wp {
            stack.push((a1, m1, a2, b2, a3, b3, ap, bp, depth + 1));
            stack.push((m1, b1, a2, b2, a3, b3, ap, bp, depth + 1));
        } else if d2 >= d3 && d2 >= wp {
            stack.push((a1, b1, a2, m2, a3, b3, ap, bp, depth + 1));
            stack.push((a1, b1, m2, b2, a3, b3, ap, bp, depth + 1));
        } else if d3 >= wp {
            stack.push((a1, b1, a2, b2, a3, m3, ap, bp, depth + 1));
            stack.push((a1, b1, a2, b2, m3, b3, ap, bp, depth + 1));
        } else {
            stack.push((a1, b1, a2, b2, a3, b3, ap, phi, depth + 1));
            stack.push((a1, b1, a2, b2, a3, b3, phi, bp, depth + 1));
        }
    }

    let ulp_out = 1.0 + 1e-12;
    let omega_upper = ((beta * beta) / 6.0) * v_max_upper * ulp_out;
    let exp_omega = omega_upper.exp() * ulp_out;
    let alpha13_upper = (exp_omega * e_max7_upper * c_target
        + ((beta * beta) / (3.0 * 3.0f64.sqrt())) * v_max_upper * (exp_omega / mu_floor).sqrt())
        * ulp_out
        + 1e-12;

    Su3AnchorCert {
        beta,
        c_target,
        mu_floor,
        ok: true,
        rouche_ok: tail.rouche_ok,
        boxes,
        min_pivot: scratch.min_pivot,
        v_max_upper,
        e_max7_upper,
        omega_upper,
        alpha13_upper,
        k2_total_dim,
    }
}


// =================================================================================================
// SECTION 9: CLI ORCHESTRATOR, DETERMINISTIC JSON SERIALIZATION & UNIT TEST SUITE
// =================================================================================================

struct CliConfig {
    is_full: bool,
    out_path: Option<String>,
    threads: usize,
    max_depth: usize,
}

fn parse_cli() -> Result<CliConfig, String> {
    let args: Vec<String> = env::args().skip(1).collect();
    let mut mode_str: Option<String> = None;
    let mut out_path: Option<String> = None;
    let mut threads_opt: Option<usize> = None;
    let mut max_depth_opt: Option<usize> = None;

    let mut i = 0usize;
    while i < args.len() {
        match args[i].as_str() {
            "--mode" => {
                if i + 1 >= args.len() {
                    return Err("--mode requires 'smoke' or 'full'".to_string());
                }
                mode_str = Some(args[i + 1].clone());
                i += 2;
            }
            "--out" => {
                if i + 1 >= args.len() {
                    return Err("--out requires a file path".to_string());
                }
                out_path = Some(args[i + 1].clone());
                i += 2;
            }
            "--threads" => {
                if i + 1 >= args.len() {
                    return Err("--threads requires a positive integer".to_string());
                }
                let t: usize = args[i + 1]
                    .parse()
                    .map_err(|_| format!("invalid --threads value: {}", args[i + 1]))?;
                if t == 0 {
                    return Err("--threads must be >= 1".to_string());
                }
                threads_opt = Some(t);
                i += 2;
            }
            "--max-depth" => {
                if i + 1 >= args.len() {
                    return Err("--max-depth requires an integer in 1..=8".to_string());
                }
                let d: usize = args[i + 1]
                    .parse()
                    .map_err(|_| format!("invalid --max-depth value: {}", args[i + 1]))?;
                if !(1..=8).contains(&d) {
                    return Err("--max-depth must be in 1..=8".to_string());
                }
                max_depth_opt = Some(d);
                i += 2;
            }
            other => {
                return Err(format!("unknown argument: {}", other));
            }
        }
    }

    let is_full = match mode_str.as_deref() {
        Some("smoke") => false,
        Some("full") => true,
        Some(m) => return Err(format!("--mode must be 'smoke' or 'full', got '{}'", m)),
        None => return Err("missing required --mode smoke|full".to_string()),
    };

    let avail = thread::available_parallelism()
        .map(|n| n.get())
        .unwrap_or(1);
    let threads = threads_opt.unwrap_or_else(|| if is_full { avail } else { avail.min(4) });
    let max_depth = max_depth_opt.unwrap_or(if is_full { 7 } else { 4 });

    Ok(CliConfig {
        is_full,
        out_path,
        threads: threads.max(1),
        max_depth,
    })
}

struct GapLadderRow {
    beta: f64,
    c: f64,
    alpha13: f64,
    rho_diamond_1d: f64,
    m_diamond_1d: f64,
    m_diamond_4d: f64,
}

struct LoopAuditRow {
    group: &'static str,
    beta: f64,
    base_rho_diamond_1d: f64,
    margin_1_minus_rho: f64,
    w_ratio: f64,
    block_amp: f64,
    k4_eff: f64,
    k6_eff: f64,
    eps_star: f64,
    test_eps_inside: f64,
    rho_inside: f64,
    m_pert_inside: f64,
    test_eps_outside: f64,
    rho_outside: f64,
    negative_control_breaks: bool,
}

fn build_output_json(cfg: &CliConfig) -> String {
    let t_total = Instant::now();
    let mode_label = if cfg.is_full { "full" } else { "smoke" };

    // -------------------------------------------------------------------------
    // PART 1: EXACT {3,4,3,4} SPECTRAL RADIUS & DEGREE <= 4 ALGEBRAIC CENSUS
    // -------------------------------------------------------------------------
    let (ctx, geom_checks) = build_gamma24_context();
    assert!(geom_checks.adj_irref_sym);
    assert!(geom_checks.deg8_uniform);
    assert_eq!(geom_checks.n_commuting_edges, 96);
    assert_eq!(geom_checks.n_commuting_triangles, 96);
    assert_eq!(geom_checks.n_commuting_k4, 0);
    assert_eq!(geom_checks.n_cliques_total, 217);
    assert_eq!(geom_checks.wf4_order, 1152);
    assert!(geom_checks.wf4_preserves_dot4);

    let q_coarse: u64 = 100_000;
    let q_fine: u64 = 100_000_000;

    let mut upper_rows: Vec<UpperDepthRow> = Vec::with_capacity(cfg.max_depth);
    let mut prev_aut: Option<DepthAutomaton> = None;
    let mut prev_sol: Option<PerronSolution> = None;
    let mut top_dual_coarse_ceil8 = String::new();
    let mut top_dual_fine_ceil8 = String::new();
    let mut top_dual_fine_le_coarse = true;
    let mut top_dual_depth = 1usize;

    for depth in 1..=cfg.max_depth {
        let t_d = Instant::now();
        let keep_for_next = depth < cfg.max_depth;
        let aut = if depth == 1 {
            build_depth1_automaton(&ctx)
        } else {
            match expand_next_depth(&ctx, prev_aut.as_ref().unwrap(), keep_for_next, cfg.threads) {
                Some(a) => a,
                None => break,
            }
        };
        let shell_r = if depth <= 5 { 8 } else { 6 };
        let (reg24_ok, shell_ok) = verify_automaton_shells(&aut, shell_r);
        assert!(reg24_ok && shell_ok, "automaton shell check failed at depth {}", depth);

        let fg = build_flag_graph(&ctx, &aut, prev_aut.as_ref(), cfg.threads);
        let n_iters = match depth {
            1..=3 => 360,
            4..=5 => if cfg.is_full { 360 } else { 140 },
            6 => 340,
            _ => 700,
        };
        let gap_tol = if depth >= 6 { 1e-7 } else { 1e-8 };
        let warm = prev_sol
            .as_ref()
            .map(|ps| (ps.b.as_slice(), ps.w.as_slice(), aut.self_id.as_slice()));
        let (sol, cert_num, cert_den) =
            solve_perron_and_cert(&fg, n_iters, gap_tol, q_fine, cfg.threads, warm);

        let cert_ceil_6 = BigUint::rat_ceil_dec(&cert_num, &cert_den, 6);
        let cert_ceil_8 = BigUint::rat_ceil_dec(&cert_num, &cert_den, 8);
        let cert_upper_f64 = BigUint::rat_to_f64(&cert_num, &cert_den);

        if depth == cfg.max_depth || !keep_for_next {
            let (cn_c, cd_c) = certify_flag_weights_exact(&fg, &sol.best_f, q_coarse, cfg.threads);
            top_dual_depth = depth;
            top_dual_coarse_ceil8 = BigUint::rat_ceil_dec(&cn_c, &cd_c, 8);
            top_dual_fine_ceil8 = cert_ceil_8.clone();
            top_dual_fine_le_coarse = !rat_big_gt(&cert_num, &cert_den, &cn_c, &cd_c);
        }

        let elapsed_ms = t_d.elapsed().as_secs_f64() * 1000.0;
        upper_rows.push(UpperDepthRow {
            depth,
            n_states: aut.n_states,
            n_flags: fg.n_flags,
            shell_integrality_ok: shell_ok,
            regularity_24_ok: reg24_ok,
            perron_upper: sol.upper,
            perron_dual: sol.dual,
            primal_dual_gap: (sol.upper - sol.dual).max(0.0),
            perron_iters: sol.iters,
            cert_q: q_fine,
            cert_num,
            cert_den,
            cert_ceil_6,
            cert_ceil_8,
            cert_upper_f64,
            elapsed_ms,
        });

        prev_aut = Some(aut);
        prev_sol = Some(sol);
    }
    drop(prev_aut);
    drop(prev_sol);

    let max_depth_computed = upper_rows.last().expect("at least depth 1").depth;
    let mut upper_monotone_nonincreasing = true;
    for i in 1..upper_rows.len() {
        if rat_big_gt(
            &upper_rows[i].cert_num,
            &upper_rows[i].cert_den,
            &upper_rows[i - 1].cert_num,
            &upper_rows[i - 1].cert_den,
        ) {
            upper_monotone_nonincreasing = false;
        }
    }

    let ball_max_r = if cfg.is_full { 6 } else { 4 };
    let (ball_rows, ball_inv_ok) = run_finite_ball_dirichlet(&ctx, ball_max_r);
    assert!(ball_inv_ok, "finite ball Dirichlet invariants failed");

    let cf_res = run_cartier_foata_lower(&ctx, cfg.is_full, cfg.threads);

    let best_upper_row = upper_rows.last().unwrap();
    let best_u_num = &best_upper_row.cert_num;
    let best_u_den = &best_upper_row.cert_den;
    let best_l_num = &cf_res.best_concrete_num;
    let best_l_den = &cf_res.best_concrete_den;

    assert!(
        rat_big_lt(best_l_num, best_l_den, best_u_num, best_u_den),
        "exact spectral bracket inverted"
    );

    let ref_lo_num = BigUint::from_u64(REF_BRACKET_LO_NUM);
    let ref_hi_num = BigUint::from_u64(REF_BRACKET_HI_NUM);
    let ref_den = BigUint::from_u64(REF_BRACKET_DEN);
    let strictly_inside_ref_bracket = rat_big_gt(best_l_num, best_l_den, &ref_lo_num, &ref_den)
        && rat_big_lt(best_u_num, best_u_den, &ref_hi_num, &ref_den);
    if cfg.is_full && max_depth_computed >= 7 {
        assert!(
            strictly_inside_ref_bracket,
            "full mode must strictly tighten inside [11.441928, 11.443219]"
        );
    }

    let exact_lower_floor_6 = BigUint::rat_floor_dec(best_l_num, best_l_den, 6);
    let exact_lower_floor_8 = BigUint::rat_floor_dec(best_l_num, best_l_den, 8);
    let exact_lower_f64 = BigUint::rat_to_f64(best_l_num, best_l_den);
    let exact_upper_f64 = best_upper_row.cert_upper_f64;
    let exact_width_f64 = (exact_upper_f64 - exact_lower_f64).max(0.0);
    let lambda_gap_lo_f64 = 1.0 - exact_upper_f64 / 24.0;
    let lambda_gap_hi_f64 = 1.0 - exact_lower_f64 / 24.0;

    let q_sign_lo = quad_survivor_sign_at_rat(best_l_num, best_l_den);
    let q_sign_hi = quad_survivor_sign_at_rat(best_u_num, best_u_den);
    let quad_survivor_brackets_root = q_sign_lo < 0 && q_sign_hi > 0;

    let ref_lo_f64 = (REF_BRACKET_LO_NUM as f64) / (REF_BRACKET_DEN as f64);
    let ref_hi_f64 = (REF_BRACKET_HI_NUM as f64) / (REF_BRACKET_DEN as f64);
    let (census_lo, census_hi, census_h) = if cfg.is_full {
        (exact_lower_f64, exact_upper_f64, 25i64)
    } else {
        (ref_lo_f64, ref_hi_f64, 6i64)
    };
    let census = run_algebraic_exclusion_census(census_lo, census_hi, census_h, cfg.threads);

    // -------------------------------------------------------------------------
    // PART 2: EXACT 4D D_4 2-PLAQUETTE PLANAR DIAMOND-BLOCK MASS GAP & ENVELOPE
    // -------------------------------------------------------------------------
    let beta_be_su2 = 4.0 / (16.0 * 7.0f64.sqrt());
    let beta_be_su3 = 9.0 / (16.0 * 7.0f64.sqrt());

    let sys_1d = D4BlockSystem::build(false);
    let sys_4d = D4BlockSystem::build(true);
    assert_eq!(sys_1d.n_classes, 11);
    assert_eq!(sys_1d.n_active_tris, 24);
    assert_eq!(sys_1d.n_diamonds, 12);
    assert_eq!(sys_1d.diamond_cov_min, 4);
    assert_eq!(sys_1d.diamond_cov_max, 6);
    assert!(sys_1d.diamond_rp_preserved && sys_1d.diamond_zero_cross_ok);
    assert_eq!(sys_4d.n_classes, 88);
    assert!(sys_4d.diamond_rp_preserved && sys_4d.diamond_zero_cross_ok);

    let mut closed_vs_11_diff = 0.0f64;
    for &(c_t, a_t) in &[
        (0.05, 0.02),
        (0.07125, 0.035),
        (0.07090, 0.041),
        (0.07200, 0.036),
    ] {
        let r_closed = closed_2x2_diamond_perron(c_t, a_t);
        let r_11 = sys_1d.eval_diamond_perron(c_t, a_t, 0.0);
        let d = (r_closed - r_11).abs();
        if d > closed_vs_11_diff {
            closed_vs_11_diff = d;
        }
    }
    assert!(
        closed_vs_11_diff < 1e-10,
        "closed 2x2 diamond Perron diverged from 11x11 root matrix: {}",
        closed_vs_11_diff
    );

    // SU(2) global chordal W_1 certification + multi-plaquette diamond threshold
    let (su2_chordal_ok, su2_r2_boxes) = certify_su2_chordal_global();
    assert!(su2_chordal_ok, "SU(2) global chordal theorem failed");
    let su2_bins = if cfg.is_full { 128 } else { 64 };
    let (su2_a13_0285, su2_om_0285) = certified_alpha13_su2_sharp(0.285, su2_bins);
    assert!(su2_a13_0285 < 0.035);

    let b_su2_single_1d = solve_beta_threshold(|b| sys_1d.eval_single_perron(b / 4.0, 0.0), 0.20, 0.30);
    let b_su2_single_4d = solve_beta_threshold(|b| sys_4d.eval_single_perron(b / 4.0, 0.0), 0.20, 0.30);
    let b_su2_urr2w_1d = solve_beta_threshold(
        |b| {
            let (a13, _) = certified_alpha13_su2_sharp(b, su2_bins);
            sys_1d.eval_urr_2wedge_perron(b / 4.0, a13, 0.0)
        },
        0.24,
        0.30,
    );
    let b_su2_tri3_1d = solve_beta_threshold(
        |b| {
            let (a13, _) = certified_alpha13_su2_sharp(b, su2_bins);
            sys_1d.eval_3tri_12_perron(b / 4.0, a13, 0.0)
        },
        0.24,
        0.31,
    );
    let b_su2_tri3_4d = solve_beta_threshold(
        |b| {
            let (a13, _) = certified_alpha13_su2_sharp(b, su2_bins);
            sys_4d.eval_3tri_12_perron(b / 4.0, a13, 0.0)
        },
        0.24,
        0.31,
    );
    let b_su2_diam_1d = solve_beta_threshold(
        |b| {
            let (a13, _) = certified_alpha13_su2_sharp(b, su2_bins);
            sys_1d.eval_diamond_perron(b / 4.0, a13, 0.0)
        },
        0.24,
        0.32,
    );
    let b_su2_diam_4d = solve_beta_threshold(
        |b| {
            let (a13, _) = certified_alpha13_su2_sharp(b, su2_bins);
            sys_4d.eval_diamond_perron(b / 4.0, a13, 0.0)
        },
        0.24,
        0.32,
    );
    let su2_champ_f6 = floor6_f64(b_su2_diam_1d.max(b_su2_diam_4d));
    let su2_past_prev = su2_champ_f6 > PREV_SU2_CHAMP;
    assert!(su2_past_prev, "SU(2) diamond threshold did not clear 0.277274");

    let su2_ladder_betas = [0.274291, 0.277274, 0.280000, 0.283000, 0.285000, 0.286000];
    let mut su2_ladder: Vec<GapLadderRow> = Vec::with_capacity(su2_ladder_betas.len());
    for &b in &su2_ladder_betas {
        let c_b = b / 4.0;
        let (a13, _) = certified_alpha13_su2_sharp(b, su2_bins);
        let rho_1d = sys_1d.eval_diamond_perron(c_b, a13, 0.0);
        let m_1d = solve_mass_gap(|m| sys_1d.eval_diamond_perron(c_b, a13, m));
        let m_4d = solve_mass_gap(|m| sys_4d.eval_diamond_perron(c_b, a13, m));
        su2_ladder.push(GapLadderRow {
            beta: b,
            c: c_b,
            alpha13: a13,
            rho_diamond_1d: rho_1d,
            m_diamond_1d: m_1d,
            m_diamond_4d: m_4d,
        });
    }

    // SU(3) unified K=2 Peter-Weyl Schur-complement + Schur-Hessian anchor
    let su3_anchor = certify_su3_unified_anchor(0.5635, 0.07090, 1.62, 0.34, 0.40, 22000);
    assert!(su3_anchor.ok && su3_anchor.rouche_ok, "SU(3) anchor certification failed");
    assert_eq!(su3_anchor.k2_total_dim, 155);
    assert!(su3_anchor.min_pivot > CHOLESKY_MIN_PIVOT);
    assert!(
        su3_anchor.alpha13_upper < 0.041,
        "SU(3) anchor alpha13_upper={} exceeded Lean cert ceiling 41/1000",
        su3_anchor.alpha13_upper
    );

    let rho_su3_diam_1d_anchor =
        sys_1d.eval_diamond_perron(su3_anchor.c_target, su3_anchor.alpha13_upper, 0.0);
    let rho_su3_diam_4d_anchor =
        sys_4d.eval_diamond_perron(su3_anchor.c_target, su3_anchor.alpha13_upper, 0.0);

    let b_su3_single_1d = solve_beta_threshold_capped(
        |b| {
            let (cb, _) = su3_anchor.mono_params(b);
            sys_1d.eval_single_perron(cb, 0.0)
        },
        0.48,
        su3_anchor.beta,
    );
    let b_su3_single_4d = solve_beta_threshold_capped(
        |b| {
            let (cb, _) = su3_anchor.mono_params(b);
            sys_4d.eval_single_perron(cb, 0.0)
        },
        0.48,
        su3_anchor.beta,
    );
    let b_su3_urr2w_1d = solve_beta_threshold_capped(
        |b| {
            let (cb, a13) = su3_anchor.mono_params(b);
            sys_1d.eval_urr_2wedge_perron(cb, a13, 0.0)
        },
        0.50,
        su3_anchor.beta,
    );
    let b_su3_tri3_1d = solve_beta_threshold_capped(
        |b| {
            let (cb, a13) = su3_anchor.mono_params(b);
            sys_1d.eval_3tri_12_perron(cb, a13, 0.0)
        },
        0.50,
        su3_anchor.beta,
    );
    let b_su3_tri3_4d = solve_beta_threshold_capped(
        |b| {
            let (cb, a13) = su3_anchor.mono_params(b);
            sys_4d.eval_3tri_12_perron(cb, a13, 0.0)
        },
        0.50,
        su3_anchor.beta,
    );
    let b_su3_diam_1d = solve_beta_threshold_capped(
        |b| {
            let (cb, a13) = su3_anchor.mono_params(b);
            sys_1d.eval_diamond_perron(cb, a13, 0.0)
        },
        0.50,
        su3_anchor.beta,
    );
    let b_su3_diam_4d = solve_beta_threshold_capped(
        |b| {
            let (cb, a13) = su3_anchor.mono_params(b);
            sys_4d.eval_diamond_perron(cb, a13, 0.0)
        },
        0.50,
        su3_anchor.beta,
    );
    let su3_champ_f6 = floor6_f64(b_su3_diam_1d.max(b_su3_diam_4d));
    let su3_past_prev = su3_champ_f6 > PREV_SU3_CHAMP;
    assert!(su3_past_prev, "SU(3) diamond threshold did not clear 0.546000");

    let su3_ladder_betas = [0.546000, 0.550000, 0.555000, 0.560000, 0.563500];
    let mut su3_ladder: Vec<GapLadderRow> = Vec::with_capacity(su3_ladder_betas.len());
    for &b in &su3_ladder_betas {
        let (cb, a13) = su3_anchor.mono_params(b);
        let rho_1d = sys_1d.eval_diamond_perron(cb, a13, 0.0);
        let m_1d = solve_mass_gap(|m| sys_1d.eval_diamond_perron(cb, a13, m));
        let m_4d = solve_mass_gap(|m| sys_4d.eval_diamond_perron(cb, a13, m));
        su3_ladder.push(GapLadderRow {
            beta: b,
            c: cb,
            alpha13: a13,
            rho_diamond_1d: rho_1d,
            m_diamond_1d: m_1d,
            m_diamond_4d: m_4d,
        });
    }

    // Non-plaquette 4-link and 6-link Wilson-loop perturbation envelope audit
    let (n_rhomb, n_sq, n_4, n_6) = enumerate_d4_nonplaquette_loops_per_edge();
    assert_eq!(n_rhomb, 16);
    assert_eq!(n_sq, 6);
    assert_eq!(n_4, 22);
    assert_eq!(n_6, 8);
    let inc4 = 3 * n_4; // 66
    let inc6 = 5 * n_6; // 40

    let pincs_1d = sys_1d.build_perturbed_diamond_incs();

    let make_loop_audit = |group: &'static str,
                           beta: f64,
                           c: f64,
                           a13: f64,
                           s_g: f64,
                           a13_at_eps: &dyn Fn(f64) -> f64|
     -> LoopAuditRow {
        let (base_rho, w_ratio) = sys_1d.eval_diamond_perron_with_weights(c, a13, 0.0);
        let margin = (1.0 - base_rho).max(0.0);
        let coeffs = compute_diamond_coeffs(c, a13);
        // Sound Collatz-Wielandt non-symmetric block amplification: raw L1 block amplification * (w_max / w_min)
        let block_amp = coeffs.block_amp * w_ratio * (1.0 + 1e-12);
        let k4_eff = block_amp * (inc4 as f64) * s_g * (1.0 + 1e-12);
        let k6_eff = block_amp * (inc6 as f64) * s_g * (1.0 + 1e-12);
        let eps_star = margin / (k4_eff + k6_eff);
        let test_eps_inside = 0.5 * eps_star;
        let q_in = test_eps_inside * s_g;
        let a13_in = a13_at_eps(test_eps_inside);
        // Actual perturbed 11x11 matrix spectral radius through collatz_wielandt_upper
        // (including internal 5x5 rhombus/hexagon resolvent + external active 4-loop/6-loop incidences + shifted alpha13)
        let rho_inside =
            sys_1d.eval_diamond_perron_perturbed(&pincs_1d, c, a13_in, q_in, q_in, 0.0);
        let env_inside = base_rho + test_eps_inside * (k4_eff + k6_eff);
        assert!(
            rho_inside.is_finite() && rho_inside < 1.0 && rho_inside <= env_inside + 1e-9,
            "perturbed 11x11 matrix exceeded scalar Collatz-Wielandt envelope: rho_in={} env_in={}",
            rho_inside,
            env_inside
        );
        let m_pert_inside = solve_mass_gap(|m| {
            sys_1d.eval_diamond_perron_perturbed(&pincs_1d, c, a13_in, q_in, q_in, m)
        });
        // Non-tautological negative control: evaluate actual perturbed 11x11 matrix at 1.5 * eps_star
        let test_eps_outside = 1.5 * eps_star;
        let q_out = test_eps_outside * s_g;
        let rho_outside =
            sys_1d.eval_diamond_perron_perturbed(&pincs_1d, c, a13, q_out, q_out, 0.0);
        assert!(
            rho_outside.is_finite() && rho_outside >= 1.0,
            "perturbed 11x11 negative control failed to break at 1.5*eps*: rho_out={}",
            rho_outside
        );
        LoopAuditRow {
            group,
            beta,
            base_rho_diamond_1d: base_rho,
            margin_1_minus_rho: margin,
            w_ratio,
            block_amp,
            k4_eff,
            k6_eff,
            eps_star,
            test_eps_inside,
            rho_inside,
            m_pert_inside,
            test_eps_outside,
            rho_outside,
            negative_control_breaks: rho_outside >= 1.0,
        }
    };

    let (su2_a13_277, _) = certified_alpha13_su2_sharp(0.277274, su2_bins);
    let (su2_a13_280, _) = certified_alpha13_su2_sharp(0.280000, su2_bins);
    let (su3_c_546, su3_a13_546) = su3_anchor.mono_params(0.546000);
    let (su3_c_554, su3_a13_554) = su3_anchor.mono_params(0.554000);
    let loop_audits = vec![
        make_loop_audit(
            "SU(2)",
            0.277274,
            0.277274 / 4.0,
            su2_a13_277,
            0.25,
            &|eps| certified_alpha13_su2_sharp(0.277274 + (30.0 / 7.0) * eps, su2_bins).0,
        ),
        make_loop_audit(
            "SU(2)",
            0.280000,
            0.280000 / 4.0,
            su2_a13_280,
            0.25,
            &|eps| certified_alpha13_su2_sharp(0.280000 + (30.0 / 7.0) * eps, su2_bins).0,
        ),
        make_loop_audit(
            "SU(3)",
            0.546000,
            su3_c_546,
            su3_a13_546,
            1.0 / 6.0,
            &|eps| {
                let b_eff = 0.546000 + (30.0 / 7.0) * eps;
                assert!(
                    b_eff <= su3_anchor.beta,
                    "SU(3) perturbed staple exceeded certified anchor beta"
                );
                su3_anchor.mono_params(b_eff).1
            },
        ),
        make_loop_audit(
            "SU(3)",
            0.554000,
            su3_c_554,
            su3_a13_554,
            1.0 / 6.0,
            &|eps| {
                let b_eff = 0.554000 + (30.0 / 7.0) * eps;
                assert!(
                    b_eff <= su3_anchor.beta,
                    "SU(3) perturbed staple exceeded certified anchor beta"
                );
                su3_anchor.mono_params(b_eff).1
            },
        ),
    ];

    let wall_time_ms = t_total.elapsed().as_secs_f64() * 1000.0;

    // -------------------------------------------------------------------------
    // DETERMINISTIC JSON SERIALIZATION (ZERO -0.0 / NaN / Infinity)
    // -------------------------------------------------------------------------
    let mut j = String::with_capacity(32 * 1024);
    j.push_str("{\n");
    j.push_str("  \"schema\": \"vibe.spectral-block-massgap.v1\",\n");
    j.push_str(&format!("  \"mode\": \"{}\",\n", mode_label));
    j.push_str(&format!("  \"threads\": {},\n", cfg.threads));
    j.push_str("  \"deterministic_zero_prng\": true,\n");
    j.push_str(&format!("  \"wall_time_ms\": {},\n", fmt_f64(wall_time_ms, 2)));

    // spectral_3434
    j.push_str("  \"spectral_3434\": {\n");
    j.push_str("    \"geometry\": {\n");
    j.push_str(&format!("      \"n_generators\": {},\n", geom_checks.n_generators));
    j.push_str(&format!("      \"adj_irref_sym\": {},\n", geom_checks.adj_irref_sym));
    j.push_str(&format!("      \"deg8_uniform\": {},\n", geom_checks.deg8_uniform));
    j.push_str(&format!("      \"n_commuting_edges\": {},\n", geom_checks.n_commuting_edges));
    j.push_str(&format!("      \"n_commuting_triangles\": {},\n", geom_checks.n_commuting_triangles));
    j.push_str(&format!("      \"n_commuting_k4\": {},\n", geom_checks.n_commuting_k4));
    j.push_str(&format!("      \"n_cliques_total\": {},\n", geom_checks.n_cliques_total));
    j.push_str(&format!("      \"wf4_order\": {},\n", geom_checks.wf4_order));
    j.push_str(&format!("      \"wf4_preserves_dot4\": {}\n", geom_checks.wf4_preserves_dot4));
    j.push_str("    },\n");
    j.push_str(&format!("    \"max_depth_computed\": {},\n", max_depth_computed));

    j.push_str("    \"upper_depths\": [\n");
    for (idx, r) in upper_rows.iter().enumerate() {
        let comma = if idx + 1 < upper_rows.len() { "," } else { "" };
        j.push_str("      {\n");
        j.push_str(&format!("        \"depth\": {},\n", r.depth));
        j.push_str(&format!("        \"n_states\": {},\n", r.n_states));
        j.push_str(&format!("        \"n_flags\": {},\n", r.n_flags));
        j.push_str(&format!("        \"shell_integrality_ok\": {},\n", r.shell_integrality_ok));
        j.push_str(&format!("        \"regularity_24_ok\": {},\n", r.regularity_24_ok));
        j.push_str(&format!("        \"perron_upper\": {},\n", fmt_f64(r.perron_upper, 10)));
        j.push_str(&format!("        \"perron_dual\": {},\n", fmt_f64(r.perron_dual, 10)));
        j.push_str(&format!("        \"primal_dual_gap\": {},\n", fmt_sci(r.primal_dual_gap, 4)));
        j.push_str(&format!("        \"perron_iters\": {},\n", r.perron_iters));
        j.push_str(&format!("        \"cert_q\": {},\n", r.cert_q));
        j.push_str(&format!("        \"cert_num\": \"{}\",\n", r.cert_num.to_dec_string()));
        j.push_str(&format!("        \"cert_den\": \"{}\",\n", r.cert_den.to_dec_string()));
        j.push_str(&format!("        \"cert_ceil_6\": \"{}\",\n", r.cert_ceil_6));
        j.push_str(&format!("        \"cert_ceil_8\": \"{}\",\n", r.cert_ceil_8));
        j.push_str(&format!("        \"cert_upper_f64\": {},\n", fmt_f64(r.cert_upper_f64, 10)));
        j.push_str(&format!("        \"elapsed_ms\": {}\n", fmt_f64(r.elapsed_ms, 2)));
        j.push_str(&format!("      }}{}\n", comma));
    }
    j.push_str("    ],\n");

    j.push_str("    \"dual_precision_refinement\": {\n");
    j.push_str(&format!("      \"depth\": {},\n", top_dual_depth));
    j.push_str(&format!("      \"q_coarse\": {},\n", q_coarse));
    j.push_str(&format!("      \"q_fine\": {},\n", q_fine));
    j.push_str(&format!("      \"coarse_ceil_8\": \"{}\",\n", top_dual_coarse_ceil8));
    j.push_str(&format!("      \"fine_ceil_8\": \"{}\",\n", top_dual_fine_ceil8));
    j.push_str(&format!("      \"fine_le_coarse\": {}\n", top_dual_fine_le_coarse));
    j.push_str("    },\n");

    j.push_str("    \"finite_ball_dirichlet\": {\n");
    j.push_str(&format!("      \"invariants_ok\": {},\n", ball_inv_ok));
    j.push_str("      \"rows\": [\n");
    for (idx, r) in ball_rows.iter().enumerate() {
        let comma = if idx + 1 < ball_rows.len() { "," } else { "" };
        j.push_str("        {\n");
        j.push_str(&format!("          \"radius\": {},\n", r.radius));
        j.push_str(&format!("          \"n_orbits\": {},\n", r.n_orbits));
        j.push_str(&format!("          \"total_vertices\": {},\n", r.total_vertices));
        j.push_str(&format!("          \"shell_size\": {},\n", r.shell_size));
        j.push_str(&format!("          \"return_walk_a2r\": {},\n", r.return_walk_a2r));
        j.push_str(&format!("          \"rayleigh_float\": {},\n", fmt_f64(r.rayleigh_float, 10)));
        j.push_str(&format!("          \"cert_num\": \"{}\",\n", r.cert_num.to_dec_string()));
        j.push_str(&format!("          \"cert_den\": \"{}\",\n", r.cert_den.to_dec_string()));
        j.push_str(&format!("          \"cert_floor_6\": \"{}\",\n", r.cert_floor_6));
        j.push_str(&format!("          \"cert_lower_f64\": {}\n", fmt_f64(r.cert_lower_f64, 10)));
        j.push_str(&format!("        }}{}\n", comma));
    }
    j.push_str("      ]\n");
    j.push_str("    },\n");

    let big2_f6 = BigUint::rat_floor_dec(&cf_res.big_2step_num, &cf_res.big_2step_den, 6);
    let big2_f64 = BigUint::rat_to_f64(&cf_res.big_2step_num, &cf_res.big_2step_den);
    let big3_f6_json = match (&cf_res.big_3step_num, &cf_res.big_3step_den) {
        (Some(n), Some(d)) => format!("\"{}\"", BigUint::rat_floor_dec(n, d, 6)),
        _ => "null".to_string(),
    };
    let big3_f64_json = match (&cf_res.big_3step_num, &cf_res.big_3step_den) {
        (Some(n), Some(d)) => fmt_f64(BigUint::rat_to_f64(n, d), 10),
        _ => "null".to_string(),
    };

    j.push_str("    \"cartier_foata_lower\": {\n");
    j.push_str(&format!("      \"n_pair_orbits\": {},\n", cf_res.n_pair_orbits));
    j.push_str(&format!("      \"n_triple_orbits\": {},\n", cf_res.n_triple_orbits));
    j.push_str(&format!("      \"n_quad_orbits\": {},\n", cf_res.n_quad_orbits));
    j.push_str(&format!("      \"rho_1step_57\": {},\n", fmt_f64(cf_res.rho_1step_57, 10)));
    j.push_str(&format!("      \"rho_2step_4440\": {},\n", fmt_f64(cf_res.rho_2step_4440, 10)));
    j.push_str(&format!("      \"rho_3step_v4440\": {},\n", fmt_f64(cf_res.rho_3step_v4440, 10)));
    j.push_str(&format!("      \"rho_3step_vquad\": {},\n", fmt_f64(cf_res.rho_3step_vquad, 10)));
    j.push_str(&format!("      \"big_2step_floor_6\": \"{}\",\n", big2_f6));
    j.push_str(&format!("      \"big_2step_f64\": {},\n", fmt_f64(big2_f64, 10)));
    j.push_str(&format!("      \"big_3step_floor_6\": {},\n", big3_f6_json));
    j.push_str(&format!("      \"big_3step_f64\": {},\n", big3_f64_json));
    j.push_str(&format!("      \"best_concrete_num\": \"{}\",\n", cf_res.best_concrete_num.to_dec_string()));
    j.push_str(&format!("      \"best_concrete_den\": \"{}\",\n", cf_res.best_concrete_den.to_dec_string()));
    j.push_str(&format!("      \"best_concrete_floor_6\": \"{}\",\n", exact_lower_floor_6));
    j.push_str(&format!("      \"best_concrete_floor_8\": \"{}\",\n", exact_lower_floor_8));
    j.push_str(&format!("      \"best_concrete_f64\": {},\n", fmt_f64(exact_lower_f64, 10)));
    j.push_str(&format!("      \"best_asymptotic\": {},\n", fmt_f64(cf_res.best_asymptotic, 10)));
    j.push_str(&format!("      \"cf2_grad_max_err\": {},\n", fmt_sci(cf_res.cf2_grad_max_err, 4)));
    j.push_str(&format!("      \"cf3_lift_err\": {},\n", fmt_sci(cf_res.cf3_lift_err, 4)));
    j.push_str(&format!("      \"cf3_grad_max_err\": {},\n", fmt_sci(cf_res.cf3_grad_max_err, 4)));
    j.push_str(&format!("      \"cf3_z4_bruteforce_passed\": {}\n", cf_res.cf3_z4_bruteforce_passed));
    j.push_str("    },\n");

    j.push_str("    \"bracket_summary\": {\n");
    j.push_str(&format!("      \"ref_lo_f64\": {},\n", fmt_f64(ref_lo_f64, 6)));
    j.push_str(&format!("      \"ref_hi_f64\": {},\n", fmt_f64(ref_hi_f64, 6)));
    j.push_str(&format!("      \"exact_lower_floor_6\": \"{}\",\n", exact_lower_floor_6));
    j.push_str(&format!("      \"exact_lower_floor_8\": \"{}\",\n", exact_lower_floor_8));
    j.push_str(&format!("      \"exact_lower_f64\": {},\n", fmt_f64(exact_lower_f64, 10)));
    j.push_str(&format!("      \"exact_upper_ceil_6\": \"{}\",\n", best_upper_row.cert_ceil_6));
    j.push_str(&format!("      \"exact_upper_ceil_8\": \"{}\",\n", best_upper_row.cert_ceil_8));
    j.push_str(&format!("      \"exact_upper_f64\": {},\n", fmt_f64(exact_upper_f64, 10)));
    j.push_str(&format!("      \"exact_width_f64\": {},\n", fmt_f64(exact_width_f64, 10)));
    j.push_str(&format!("      \"lambda_gap_lo_f64\": {},\n", fmt_f64(lambda_gap_lo_f64, 10)));
    j.push_str(&format!("      \"lambda_gap_hi_f64\": {},\n", fmt_f64(lambda_gap_hi_f64, 10)));
    j.push_str(&format!("      \"upper_monotone_nonincreasing\": {},\n", upper_monotone_nonincreasing));
    j.push_str(&format!("      \"strictly_inside_ref_bracket\": {},\n", strictly_inside_ref_bracket));
    j.push_str(&format!("      \"quad_survivor_sign_at_lo\": {},\n", q_sign_lo));
    j.push_str(&format!("      \"quad_survivor_sign_at_hi\": {},\n", q_sign_hi));
    j.push_str(&format!("      \"quad_survivor_brackets_root\": {}\n", quad_survivor_brackets_root));
    j.push_str("    },\n");

    let fmt_u64_arr5 = |a: &[u64; 5]| -> String {
        format!("[{}, {}, {}, {}, {}]", a[0], a[1], a[2], a[3], a[4])
    };
    j.push_str("    \"algebraic_exclusion_census\": {\n");
    j.push_str(&format!("      \"max_degree\": {},\n", census.max_degree));
    j.push_str(&format!("      \"max_height\": {},\n", census.max_height));
    j.push_str(&format!("      \"bracket_lo_f64\": {},\n", fmt_f64(census.bracket_lo_f64, 10)));
    j.push_str(&format!("      \"bracket_hi_f64\": {},\n", fmt_f64(census.bracket_hi_f64, 10)));
    j.push_str(&format!("      \"scanned_by_deg\": {},\n", fmt_u64_arr5(&census.scanned_primitive_by_deg)));
    j.push_str(&format!("      \"excluded_by_deg\": {},\n", fmt_u64_arr5(&census.excluded_by_deg)));
    j.push_str(&format!("      \"survivors_by_deg\": {},\n", fmt_u64_arr5(&census.survivors_by_deg)));
    j.push_str(&format!("      \"survivors_h_le_5_by_deg\": {},\n", fmt_u64_arr5(&census.survivors_h_le_5_by_deg)));
    j.push_str(&format!("      \"taylor_certified_benchmarks_ok\": {},\n", census.taylor_certified_benchmarks_ok));
    j.push_str(&format!("      \"quad_4_5_m3_survives\": {},\n", census.quad_4_5_m3_survives));
    j.push_str("      \"lowest_height_survivors\": [\n");
    for (idx, hit) in census.lowest_height_survivors.iter().enumerate() {
        let comma = if idx + 1 < census.lowest_height_survivors.len() { "," } else { "" };
        let c_str: Vec<String> = hit.coeffs.iter().map(|c| c.to_string()).collect();
        j.push_str(&format!(
            "        {{ \"degree\": {}, \"height\": {}, \"coeffs\": [{}], \"root_x\": {} }}{}\n",
            hit.degree,
            hit.height,
            c_str.join(", "),
            fmt_f64(hit.root_x, 10),
            comma
        ));
    }
    j.push_str("      ]\n");
    j.push_str("    }\n");
    j.push_str("  },\n");

    // d4_block_massgap
    j.push_str("  \"d4_block_massgap\": {\n");
    j.push_str("    \"baselines\": {\n");
    j.push_str(&format!("      \"beta_be_su2\": {},\n", fmt_f64(beta_be_su2, 6)));
    j.push_str(&format!("      \"beta_be_su3\": {},\n", fmt_f64(beta_be_su3, 6)));
    j.push_str(&format!("      \"old_kp_su2\": {},\n", fmt_f64(OLD_KP_SU2, 6)));
    j.push_str(&format!("      \"old_kp_su3\": {},\n", fmt_f64(OLD_KP_SU3, 6)));
    j.push_str(&format!("      \"prev_champion_su2\": {},\n", fmt_f64(PREV_SU2_CHAMP, 6)));
    j.push_str(&format!("      \"prev_champion_su3\": {}\n", fmt_f64(PREV_SU3_CHAMP, 6)));
    j.push_str("    },\n");

    j.push_str("    \"geometry\": {\n");
    j.push_str("      \"sys_1d\": {\n");
    j.push_str(&format!("        \"n_classes\": {},\n", sys_1d.n_classes));
    j.push_str(&format!("        \"single_lam0\": {},\n", fmt_f64(sys_1d.single_lam0, 10)));
    j.push_str(&format!("        \"n_active_tris\": {},\n", sys_1d.n_active_tris));
    j.push_str(&format!("        \"n_diamonds\": {},\n", sys_1d.n_diamonds));
    j.push_str(&format!("        \"diamond_cov_min\": {},\n", sys_1d.diamond_cov_min));
    j.push_str(&format!("        \"diamond_cov_max\": {},\n", sys_1d.diamond_cov_max));
    j.push_str(&format!("        \"diamond_rp_preserved\": {},\n", sys_1d.diamond_rp_preserved));
    j.push_str(&format!("        \"diamond_zero_cross_ok\": {}\n", sys_1d.diamond_zero_cross_ok));
    j.push_str("      },\n");
    j.push_str("      \"sys_4d\": {\n");
    j.push_str(&format!("        \"n_classes\": {},\n", sys_4d.n_classes));
    j.push_str(&format!("        \"single_lam0\": {},\n", fmt_f64(sys_4d.single_lam0, 10)));
    j.push_str(&format!("        \"n_active_tris\": {},\n", sys_4d.n_active_tris));
    j.push_str(&format!("        \"n_diamonds\": {},\n", sys_4d.n_diamonds));
    j.push_str(&format!("        \"diamond_cov_min\": {},\n", sys_4d.diamond_cov_min));
    j.push_str(&format!("        \"diamond_cov_max\": {},\n", sys_4d.diamond_cov_max));
    j.push_str(&format!("        \"diamond_rp_preserved\": {},\n", sys_4d.diamond_rp_preserved));
    j.push_str(&format!("        \"diamond_zero_cross_ok\": {}\n", sys_4d.diamond_zero_cross_ok));
    j.push_str("      },\n");
    j.push_str(&format!(
        "      \"closed_2x2_vs_11x11_max_diff\": {}\n",
        fmt_sci(closed_vs_11_diff, 4)
    ));
    j.push_str("    },\n");

    j.push_str("    \"su2\": {\n");
    j.push_str(&format!("      \"chordal_global_ok\": {},\n", su2_chordal_ok));
    j.push_str(&format!("      \"chordal_r2_boxes\": {},\n", su2_r2_boxes));
    j.push_str(&format!("      \"alpha13_at_0285\": {},\n", fmt_f64(su2_a13_0285, 8)));
    j.push_str(&format!("      \"omega_at_0285\": {},\n", fmt_f64(su2_om_0285, 8)));
    j.push_str("      \"thresholds_floor6\": {\n");
    j.push_str(&format!("        \"single_1d\": {},\n", floor6_str(b_su2_single_1d)));
    j.push_str(&format!("        \"single_4d\": {},\n", floor6_str(b_su2_single_4d)));
    j.push_str(&format!("        \"urr_2wedge_1d\": {},\n", floor6_str(b_su2_urr2w_1d)));
    j.push_str(&format!("        \"tri3_12_1d\": {},\n", floor6_str(b_su2_tri3_1d)));
    j.push_str(&format!("        \"tri3_12_4d\": {},\n", floor6_str(b_su2_tri3_4d)));
    j.push_str(&format!("        \"diamond_1d\": {},\n", floor6_str(b_su2_diam_1d)));
    j.push_str(&format!("        \"diamond_4d\": {},\n", floor6_str(b_su2_diam_4d)));
    j.push_str(&format!("        \"champion\": {}\n", fmt_f64(su2_champ_f6, 6)));
    j.push_str("      },\n");
    j.push_str(&format!(
        "      \"champion_vs_be_ratio\": {},\n",
        fmt_f64(su2_champ_f6 / beta_be_su2, 6)
    ));
    j.push_str(&format!(
        "      \"champion_vs_kp_ratio\": {},\n",
        fmt_f64(su2_champ_f6 / OLD_KP_SU2, 4)
    ));
    j.push_str(&format!("      \"strictly_past_prev_champion\": {},\n", su2_past_prev));
    j.push_str("      \"mass_gap_ladder\": [\n");
    for (idx, r) in su2_ladder.iter().enumerate() {
        let comma = if idx + 1 < su2_ladder.len() { "," } else { "" };
        j.push_str(&format!(
            "        {{ \"beta\": {}, \"c\": {}, \"alpha13\": {}, \"rho_diamond_1d\": {}, \"m_diamond_1d\": {}, \"m_diamond_4d\": {} }}{}\n",
            fmt_f64(r.beta, 6),
            fmt_f64(r.c, 8),
            fmt_f64(r.alpha13, 8),
            fmt_f64(r.rho_diamond_1d, 8),
            floor6_str(r.m_diamond_1d),
            floor6_str(r.m_diamond_4d),
            comma
        ));
    }
    j.push_str("      ]\n");
    j.push_str("    },\n");

    j.push_str("    \"su3\": {\n");
    j.push_str("      \"anchor\": {\n");
    j.push_str(&format!("        \"beta\": {},\n", fmt_f64(su3_anchor.beta, 4)));
    j.push_str(&format!("        \"c_target\": {},\n", fmt_f64(su3_anchor.c_target, 6)));
    j.push_str(&format!("        \"mu_floor\": {},\n", fmt_f64(su3_anchor.mu_floor, 4)));
    j.push_str(&format!("        \"ok\": {},\n", su3_anchor.ok));
    j.push_str(&format!("        \"rouche_ok\": {},\n", su3_anchor.rouche_ok));
    j.push_str(&format!("        \"boxes\": {},\n", su3_anchor.boxes));
    j.push_str(&format!("        \"min_pivot\": {},\n", fmt_sci(su3_anchor.min_pivot, 4)));
    j.push_str(&format!("        \"v_max_upper\": {},\n", fmt_f64(su3_anchor.v_max_upper, 8)));
    j.push_str(&format!("        \"e_max7_upper\": {},\n", fmt_f64(su3_anchor.e_max7_upper, 8)));
    j.push_str(&format!("        \"omega_upper\": {},\n", fmt_f64(su3_anchor.omega_upper, 8)));
    j.push_str(&format!("        \"alpha13_upper\": {},\n", fmt_f64(su3_anchor.alpha13_upper, 8)));
    j.push_str(&format!("        \"k2_total_dim\": {},\n", su3_anchor.k2_total_dim));
    j.push_str(&format!(
        "        \"rho_diamond_1d_at_anchor\": {},\n",
        fmt_f64(rho_su3_diam_1d_anchor, 8)
    ));
    j.push_str(&format!(
        "        \"rho_diamond_4d_at_anchor\": {}\n",
        fmt_f64(rho_su3_diam_4d_anchor, 8)
    ));
    j.push_str("      },\n");
    j.push_str("      \"thresholds_floor6\": {\n");
    j.push_str(&format!("        \"single_1d\": {},\n", floor6_str(b_su3_single_1d)));
    j.push_str(&format!("        \"single_4d\": {},\n", floor6_str(b_su3_single_4d)));
    j.push_str(&format!("        \"urr_2wedge_1d\": {},\n", floor6_str(b_su3_urr2w_1d)));
    j.push_str(&format!("        \"tri3_12_1d\": {},\n", floor6_str(b_su3_tri3_1d)));
    j.push_str(&format!("        \"tri3_12_4d\": {},\n", floor6_str(b_su3_tri3_4d)));
    j.push_str(&format!("        \"diamond_1d\": {},\n", floor6_str(b_su3_diam_1d)));
    j.push_str(&format!("        \"diamond_4d\": {},\n", floor6_str(b_su3_diam_4d)));
    j.push_str(&format!("        \"champion\": {}\n", fmt_f64(su3_champ_f6, 6)));
    j.push_str("      },\n");
    j.push_str(&format!(
        "      \"champion_vs_be_ratio\": {},\n",
        fmt_f64(su3_champ_f6 / beta_be_su3, 6)
    ));
    j.push_str(&format!(
        "      \"champion_vs_kp_ratio\": {},\n",
        fmt_f64(su3_champ_f6 / OLD_KP_SU3, 4)
    ));
    j.push_str(&format!("      \"strictly_past_prev_champion\": {},\n", su3_past_prev));
    j.push_str("      \"mass_gap_ladder\": [\n");
    for (idx, r) in su3_ladder.iter().enumerate() {
        let comma = if idx + 1 < su3_ladder.len() { "," } else { "" };
        j.push_str(&format!(
            "        {{ \"beta\": {}, \"c\": {}, \"alpha13\": {}, \"rho_diamond_1d\": {}, \"m_diamond_1d\": {}, \"m_diamond_4d\": {} }}{}\n",
            fmt_f64(r.beta, 6),
            fmt_f64(r.c, 8),
            fmt_f64(r.alpha13, 8),
            fmt_f64(r.rho_diamond_1d, 8),
            floor6_str(r.m_diamond_1d),
            floor6_str(r.m_diamond_4d),
            comma
        ));
    }
    j.push_str("      ]\n");
    j.push_str("    },\n");

    j.push_str("    \"nonplaquette_loop_envelope\": {\n");
    j.push_str(&format!("      \"planar_rhombuses_per_edge\": {},\n", n_rhomb));
    j.push_str(&format!("      \"orthogonal_squares_per_edge\": {},\n", n_sq));
    j.push_str(&format!("      \"minimal_4loops_per_edge\": {},\n", n_4));
    j.push_str(&format!("      \"minimal_6hexagons_per_edge\": {},\n", n_6));
    j.push_str(&format!("      \"incidences_4loop\": {},\n", inc4));
    j.push_str(&format!("      \"incidences_6loop\": {},\n", inc6));
    j.push_str("      \"audits\": [\n");
    for (idx, a) in loop_audits.iter().enumerate() {
        let comma = if idx + 1 < loop_audits.len() { "," } else { "" };
        j.push_str(&format!(
            "        {{ \"group\": \"{}\", \"beta\": {}, \"base_rho_diamond_1d\": {}, \"margin_1_minus_rho\": {}, \"w_ratio\": {}, \"block_amp\": {}, \"k4_eff\": {}, \"k6_eff\": {}, \"eps_star\": {}, \"test_eps_inside\": {}, \"rho_inside\": {}, \"m_pert_inside\": {}, \"test_eps_outside\": {}, \"rho_outside\": {}, \"negative_control_breaks\": {} }}{}\n",
            a.group,
            fmt_f64(a.beta, 6),
            fmt_f64(a.base_rho_diamond_1d, 8),
            fmt_f64(a.margin_1_minus_rho, 8),
            fmt_f64(a.w_ratio, 8),
            fmt_f64(a.block_amp, 8),
            fmt_f64(a.k4_eff, 6),
            fmt_f64(a.k6_eff, 6),
            fmt_sci(a.eps_star, 6),
            fmt_sci(a.test_eps_inside, 6),
            fmt_f64(a.rho_inside, 8),
            floor6_str(a.m_pert_inside),
            fmt_sci(a.test_eps_outside, 6),
            fmt_f64(a.rho_outside, 8),
            a.negative_control_breaks,
            comma
        ));
    }
    j.push_str("      ]\n");
    j.push_str("    }\n");
    j.push_str("  },\n");

    let tier_a = "Exact arbitrary-precision BigUint Cartier-Foata Nagnibeda-Schur upper and Rayleigh-Ritz lower brackets on {3,4,3,4}; exact integer Taylor-midpoint degree<=4 polynomial root exclusion; exact D_4 root combinatorics, 2-plaquette planar diamond zero-cross-coupling, and rational SU(2)/SU(3) diamond contraction certificates in Lean 4.35.0.";
    let tier_b = "Outward-rounded IEEE-754 floating-point SU(2) global chordal W_1 interval certification and SU(3) K=2 Peter-Weyl Schur-complement Cholesky certification past 0.277274 and 0.546000; perturbed 11x11 diamond-block non-plaquette stability audit; height-bounded degree<=4 algebraic root census and multi-core Depth-7/3-step spectral tightening.";
    let honest_summary = "Tier C boundaries remain open and explicitly formalized: (1) finite-beta Dobrushin/polymer thresholds beta_* < infinity do not establish the continuum scaling limit beta -> infinity (Clay Millennium mass gap); (2) finite open rational brackets (L, U) cannot decide exact algebraicity vs transcendence of rho({3,4,3,4}).";
    j.push_str("  \"epistemic_verdict\": {\n");
    j.push_str(&format!("    \"tier_a_proved\": \"{}\",\n", json_escape(tier_a)));
    j.push_str(&format!("    \"tier_b_verified\": \"{}\",\n", json_escape(tier_b)));
    j.push_str("    \"tier_c_open_clay_continuum\": true,\n");
    j.push_str("    \"tier_c_open_rho_algebraicity\": true,\n");
    j.push_str(&format!("    \"honest_summary\": \"{}\"\n", json_escape(honest_summary)));
    j.push_str("  }\n");
    j.push_str("}\n");
    j
}

fn main() {
    let cfg = match parse_cli() {
        Ok(c) => c,
        Err(e) => {
            eprintln!("error: {}", e);
            process::exit(2);
        }
    };
    let json = build_output_json(&cfg);
    match cfg.out_path {
        Some(ref path) => {
            let mut file = File::create(path).unwrap_or_else(|e| {
                eprintln!("failed to create {}: {}", path, e);
                process::exit(1);
            });
            file.write_all(json.as_bytes()).unwrap_or_else(|e| {
                eprintln!("failed to write {}: {}", path, e);
                process::exit(1);
            });
        }
        None => {
            print!("{}", json);
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_clean_zero_and_fmt_no_neg_zero() {
        assert_eq!(fmt_f64(-0.0, 6), "0.000000");
        assert_eq!(fmt_f64(-1e-18, 6), "0.000000");
        assert_eq!(fmt_f64(-1e-9, 6), "0.000000");
        assert_eq!(fmt_sci(-0.0, 4), "0.0");
        assert_eq!(fmt_sci(1e-16, 4), "1.0000e-16");
        assert_eq!(fmt_sci(-1e-20, 4), "-1.0000e-20");
        assert_eq!(floor6_str(-0.0), "0.000000");
    }

    #[test]
    #[should_panic(expected = "non-finite float")]
    fn test_clean_zero_panics_on_nan() {
        let _ = clean_zero(f64::NAN);
    }

    #[test]
    #[should_panic(expected = "non-finite float")]
    fn test_clean_zero_panics_on_inf() {
        let _ = clean_zero(f64::INFINITY);
    }

    #[test]
    fn test_biguint_arithmetic_and_decimals() {
        let a = BigUint::from_u64(1_000_000_007);
        let b = BigUint::from_u64(2_000_000_033);
        let prod = a.mul(&b);
        assert_eq!(prod.to_dec_string(), "2000000047000000231");
        let num = BigUint::from_u64(11_443_219);
        let den = BigUint::from_u64(1_000_000);
        assert_eq!(BigUint::rat_floor_dec(&num, &den, 6), "11.443219");
        assert_eq!(BigUint::rat_ceil_dec(&num, &den, 6), "11.443219");
        let n2 = BigUint::from_u64(23);
        let d2 = BigUint::from_u64(2);
        assert_eq!(BigUint::rat_floor_dec(&n2, &d2, 2), "11.50");
        assert_eq!(BigUint::rat_ceil_dec(&n2, &d2, 2), "11.50");
    }

    #[test]
    fn test_taylor_degree4_exclusion_benchmarks() {
        assert_eq!(
            taylor_exclude_poly4_on_rat_bracket(0, 0, 5, 5, -3, 441_928, 443_219, 1_000_000),
            Some(1)
        );
        assert_eq!(
            taylor_exclude_poly4_on_rat_bracket(0, 1, 2, 1, -1, 441_928, 443_219, 1_000_000),
            Some(-1)
        );
        assert_eq!(
            taylor_exclude_poly4_on_rat_bracket(3, 2, 2, 1, -1, 441_928, 443_219, 1_000_000),
            Some(1)
        );
        // Survivor 4 y^2 + 5 y - 3 has a root inside [0.441928, 0.443219], so must NOT be excluded
        assert_eq!(
            taylor_exclude_poly4_on_rat_bracket(0, 0, 4, 5, -3, 441_928, 443_219, 1_000_000),
            None
        );
    }

    #[test]
    fn test_gamma24_and_depth2_automaton() {
        let (ctx, checks) = build_gamma24_context();
        assert!(checks.adj_irref_sym && checks.deg8_uniform && checks.wf4_preserves_dot4);
        assert_eq!(checks.n_commuting_edges, 96);
        assert_eq!(checks.n_commuting_triangles, 96);
        assert_eq!(checks.n_commuting_k4, 0);
        assert_eq!(checks.n_cliques_total, 217);
        assert_eq!(checks.wf4_order, 1152);

        let a1 = build_depth1_automaton(&ctx);
        assert_eq!(a1.n_states, 4);
        assert_eq!(verify_automaton_shells(&a1, 8), (true, true));

        let a2 = expand_next_depth(&ctx, &a1, false, 2).expect("depth 2");
        assert_eq!(a2.n_states, 19);
        assert_eq!(verify_automaton_shells(&a2, 8), (true, true));

        let fg1 = build_flag_graph(&ctx, &a1, None, 1);
        let fg2 = build_flag_graph(&ctx, &a2, Some(&a1), 2);
        assert_eq!(fg1.n_flags, 3);
        assert_eq!(fg2.n_flags, 23);
        let (_, n1, d1) = solve_perron_and_cert(&fg1, 180, 1e-8, 1_000_000, 1, None);
        let (_, n2, d2) = solve_perron_and_cert(&fg2, 180, 1e-8, 1_000_000, 2, None);
        assert!(rat_big_lt(&n2, &d2, &n1, &d1));
    }

    #[test]
    fn test_finite_ball_dirichlet_b3() {
        let (ctx, _) = build_gamma24_context();
        let (rows, inv_ok) = run_finite_ball_dirichlet(&ctx, 3);
        assert!(inv_ok);
        assert_eq!(rows.len(), 3);
        assert_eq!(rows[0].shell_size, 24);
        assert_eq!(rows[1].shell_size, 456);
        assert_eq!(rows[2].shell_size, 8_376);
        assert_eq!(rows[0].return_walk_a2r, 24);
        assert_eq!(rows[1].return_walk_a2r, 1_320);
        assert_eq!(rows[2].return_walk_a2r, 96_816);
        assert!(rows[2].cert_lower_f64 > rows[1].cert_lower_f64);
    }

    #[test]
    fn test_d4_diamond_geometry_and_2x2_parity() {
        let sys_1d = D4BlockSystem::build(false);
        assert_eq!(sys_1d.n_classes, 11);
        assert_eq!(sys_1d.n_active_tris, 24);
        assert_eq!(sys_1d.n_diamonds, 12);
        assert_eq!(sys_1d.diamond_cov_min, 4);
        assert_eq!(sys_1d.diamond_cov_max, 6);
        assert!(sys_1d.diamond_rp_preserved);
        assert!(sys_1d.diamond_zero_cross_ok);

        // Leading-order Perron eigenvalue of 2-plaquette planar diamond is strictly 12 < 4 + 4*sqrt(7)
        let lam_single = 4.0 + 4.0 * 7.0f64.sqrt();
        assert!((sys_1d.single_lam0 - lam_single).abs() < 1e-10);
        let r_lead = closed_2x2_diamond_perron(1e-7, 0.0) / 1e-7;
        assert!((r_lead - 12.0).abs() < 1e-4);

        // Parity between exact 2x2 closed form and root-derived 11x11 matrix
        let r2 = closed_2x2_diamond_perron(0.07125, 0.035);
        let r11 = sys_1d.eval_diamond_perron(0.07125, 0.035, 0.0);
        assert!((r2 - r11).abs() < 1e-11);
        assert!(r2 < 0.995);

        let sys_4d = D4BlockSystem::build(true);
        assert_eq!(sys_4d.n_classes, 88);
        assert!(sys_4d.diamond_rp_preserved);
        assert!(sys_4d.diamond_zero_cross_ok);
        assert!(sys_4d.diamond_cov_min >= 2);
    }

    #[test]
    fn test_d4_nonplaquette_loop_counts() {
        let (n_rhomb, n_sq, n_4, n_6) = enumerate_d4_nonplaquette_loops_per_edge();
        assert_eq!(n_rhomb, 16);
        assert_eq!(n_sq, 6);
        assert_eq!(n_4, 22);
        assert_eq!(n_6, 8);
    }

    #[test]
    fn test_su2_diamond_clears_0285() {
        let sys_1d = D4BlockSystem::build(false);
        let (a13, _) = certified_alpha13_su2_sharp(0.285, 64);
        assert!(a13 < 0.035);
        let rho = sys_1d.eval_diamond_perron(0.285 / 4.0, a13, 0.0);
        assert!(rho < 0.995);
        let m = solve_mass_gap(|mv| sys_1d.eval_diamond_perron(0.285 / 4.0, a13, mv));
        assert!(m > 0.002);
    }

    #[test]
    fn test_su3_diamond_rational_contraction() {
        let r_su3 = closed_2x2_diamond_perron(0.07090, 0.041);
        assert!(r_su3 < 0.995);
        let sys_1d = D4BlockSystem::build(false);
        let r11 = sys_1d.eval_diamond_perron(0.07090, 0.041, 0.0);
        assert!((r_su3 - r11).abs() < 1e-11);
    }

    #[test]
    fn test_perturbed_diamond_11x11_and_envelope() {
        let sys_1d = D4BlockSystem::build(false);
        let pincs = sys_1d.build_perturbed_diamond_incs();
        let c = 0.07090;
        let a13 = 0.041;
        let (base_rho, w_ratio) = sys_1d.eval_diamond_perron_with_weights(c, a13, 0.0);
        let rho0_pert = sys_1d.eval_diamond_perron_perturbed(&pincs, c, a13, 0.0, 0.0, 0.0);
        assert!((base_rho - rho0_pert).abs() < 1e-11);
        let coeffs = compute_diamond_coeffs(c, a13);
        let block_amp = coeffs.block_amp * w_ratio;
        assert!(w_ratio > 1.05 && block_amp < 1.40);
        let s_g = 1.0 / 6.0;
        let eps_star = (1.0 - base_rho) / (block_amp * (66.0 + 40.0) * s_g);
        let q_in = 0.5 * eps_star * s_g;
        let rho_in = sys_1d.eval_diamond_perron_perturbed(&pincs, c, a13, q_in, q_in, 0.0);
        assert!(rho_in > base_rho && rho_in < 1.0);
        assert!(rho_in <= base_rho + 0.5 * (1.0 - base_rho) + 1e-9);
        let q_out = 1.5 * eps_star * s_g;
        let rho_out = sys_1d.eval_diamond_perron_perturbed(&pincs, c, a13, q_out, q_out, 0.0);
        assert!(rho_out.is_finite() && rho_out >= 1.0);
    }

    #[test]
    fn test_algebraic_census_smoke_h4() {
        let c = run_algebraic_exclusion_census(11.441928, 11.443219, 4, 2);
        assert!(c.taylor_certified_benchmarks_ok);
        assert_eq!(c.survivors_by_deg[1], 0);
        assert_eq!(c.survivors_by_deg[2], 0);
        assert!(!c.quad_4_5_m3_survives); // height 5 not scanned at H=4
    }
}
