use std::collections::{HashMap, HashSet};
use std::env;
use std::fs::File;
use std::io::Write;
use std::process;
use std::thread;
use std::time::Instant;

// =================================================================================================
// PHASE 10 TRACK 10A: EXACT MULTI-CORE CARTIER-FOATA SPECTRAL BRACKET & ALGEBRAICITY ENGINE
// FOR THE 24-REGULAR {3,4,3,4} RIGHT-ANGLED COXETER GROUP CAYLEY GRAPH W(Gamma_24)
// =================================================================================================
//
// Zero external crates, strictly deterministic (ZERO PRNG / ZERO randomness), multi-core via
// std::thread::scope, exact arbitrary-precision BigUint / u128 / U256 certificates.
//
// Certificate provenance boundary:
//   - Depth-3 Lean-kernel certificate: `Vibe.SpectralAndContours` / `Vibe.SpectralAlgebraicity` formally
//     checks the Depth-3 Nagnibeda ceiling (169 states, <= 1004723003981 / 87717000000) directly
//     inside the Lean kernel.
//   - Depth-7 exact-arithmetic Rust certificates (this engine): computes zero-float exact rational
//     certificates outside the Lean kernel up to Depth 7 (10,483,005 states) together with exact
//     finite-ball and Cartier-Foata Rayleigh-Ritz lower witnesses, audited fail-closed via exact
//     BigInt cross-multiplication in `test/verify/spectral-algebraicity.ts`.
//
// CLI:
//   --mode smoke|full         (required)
//   --out <path>              (optional JSON output file)
//   --threads <n>             (optional thread count override)
//   --max-depth <d>           (optional Nagnibeda depth cap; default 4 in smoke, 7 in full)
// =================================================================================================

const MAX_STATES_CAP: usize = 20_000_000;
const EDGE_ID_MASK: u32 = (1u32 << 27) - 1;
const EDGE_MULT_SHIFT: u32 = 27;
const STEP_V_MASK: u32 = (1u32 << 30) - 1;
const STEP_SLOT_SHIFT: u32 = 30;

// Exact D_4 root ordering matching Vibe.CoxeterTransport / Vibe.CuspGrowth (24 roots: dot4 = 1 <-> adj24)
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

// Canonical clique masks and sorted vertices for k = 0, 1, 2, 3 (W(F_4) is transitive on each size!)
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

#[inline]
fn clean_zero(x: f64) -> f64 {
    if !x.is_finite() || x.abs() < 1e-15 || x == 0.0 {
        0.0
    } else {
        x
    }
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
// SECTION 0: COMPACT ZERO-DEPENDENCY ARBITRARY-PRECISION BIGUINT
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

    /// Exact quotient floor(num / den) when quotient fits in u64 (used for scaled decimal certs).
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

fn rat_u128_ceil_dec(num: u128, den: u128, digits: u32) -> String {
    BigUint::rat_ceil_dec(&BigUint::from_u128(num), &BigUint::from_u128(den), digits)
}

// Exact sign (-1, 0, +1) of integer polynomial sum_{k=0..d} coeffs[d-k] * (num/den)^k (coeffs high-to-low)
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

/// Exact sign (-1, 0, +1) of shifted quadratic 4 (x - 11)^2 + 5 (x - 11) - 3 at x = num / den >= 11
fn quad_survivor_sign_at_rat(num: &BigUint, den: &BigUint) -> i32 {
    // 4 (x - 11)^2 + 5 (x - 11) - 3 = 4 x^2 - 83 x + 426
    poly_sign_at_rat_big(&[4, -83, 426], num, den)
}

/// Standardized verdict classification for `4 (x - 11)^2 + 5 (x - 11) - 3 = 0`
/// (strictly increasing on `[11, inf)`), aligned identically in enum vocabulary and branch
/// precedence with `test/verify/spectral-algebraicity.ts`:
///   1. `root > tierAUpper` (`sign_at_hi < 0`)   -> `"EXCLUDED_ABOVE_BY_TIER_A_UPPER"`
///   2. `root < tierALower` (`sign_at_lo_a > 0`) -> `"EXCLUDED_BELOW_BY_TIER_A_LOWER"`
///   3. `root < tierBLower` (`sign_at_lo_b > 0`) -> `"EXCLUDED_BELOW_BY_TIER_B_LOWER"`
///   4. Otherwise                                -> `"SURVIVES_BRACKET"`
fn classify_quad_survivor_verdict(
    sign_at_hi: i32,
    sign_at_lo_a: i32,
    sign_at_lo_b: i32,
) -> &'static str {
    if sign_at_hi < 0 {
        "EXCLUDED_ABOVE_BY_TIER_A_UPPER"
    } else if sign_at_lo_a > 0 {
        "EXCLUDED_BELOW_BY_TIER_A_LOWER"
    } else if sign_at_lo_b > 0 {
        "EXCLUDED_BELOW_BY_TIER_B_LOWER"
    } else {
        "SURVIVES_BRACKET"
    }
}

fn verify_quad_survivor_verdict_branches() {
    // All 4 standard branches
    assert_eq!(classify_quad_survivor_verdict(-1, -1, -1), "EXCLUDED_ABOVE_BY_TIER_A_UPPER");
    assert_eq!(classify_quad_survivor_verdict(1, 1, 1), "EXCLUDED_BELOW_BY_TIER_A_LOWER");
    assert_eq!(classify_quad_survivor_verdict(1, -1, 1), "EXCLUDED_BELOW_BY_TIER_B_LOWER");
    assert_eq!(classify_quad_survivor_verdict(1, -1, -1), "SURVIVES_BRACKET");
    // Precedence boundaries: Tier-A upper overrides Tier-A lower and Tier-B lower
    assert_eq!(classify_quad_survivor_verdict(-1, 1, 1), "EXCLUDED_ABOVE_BY_TIER_A_UPPER");
    assert_eq!(classify_quad_survivor_verdict(-1, 1, -1), "EXCLUDED_ABOVE_BY_TIER_A_UPPER");
    assert_eq!(classify_quad_survivor_verdict(-1, -1, 1), "EXCLUDED_ABOVE_BY_TIER_A_UPPER");
    // Precedence boundary: Tier-A lower overrides Tier-B lower
    assert_eq!(classify_quad_survivor_verdict(1, 1, -1), "EXCLUDED_BELOW_BY_TIER_A_LOWER");
    // Exact-endpoint sign == 0 boundaries (root on endpoint is not strictly excluded)
    assert_eq!(classify_quad_survivor_verdict(0, -1, -1), "SURVIVES_BRACKET");
    assert_eq!(classify_quad_survivor_verdict(1, 0, 0), "SURVIVES_BRACKET");
    assert_eq!(classify_quad_survivor_verdict(1, 0, 1), "EXCLUDED_BELOW_BY_TIER_B_LOWER");
}

// =================================================================================================
// SECTION 1: GAMMA_24 COMMUTATION GRAPH, W(F_4) (ORDER 1,152) & 216 CLIQUES
// =================================================================================================

struct Gamma24Context {
    adj_mask: [u32; 24],
    wf4: Vec<[u8; 24]>,      // 1152 permutations of 0..24
    wf4_mul: Vec<u16>,       // 1152 * 1152
    wf4_inv: Vec<u16>,       // 1152
    cliques: Vec<u32>,       // 217 cliques (0 = empty, 1..24 size 1, 25..120 size 2, 121..216 size 3)
    clique_size: Vec<u8>,    // len 217
    clique_to_id: HashMap<u32, usize>,
    canon_perms_by_cid: Vec<Vec<u16>>, // len 217; for each non-empty clique id, all g mapping it to CANON_MASK_OF_K[k]
    stab_canon_k: [Vec<u16>; 4],       // stabilizer in W(F_4) of CANON_MASK_OF_K[k]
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

fn build_gamma24_context() -> (Gamma24Context, SelfChecksGeometry) {
    let mut adj_mask = [0u32; 24];
    let mut euclid_orth_mask = [0u32; 24];
    for a in 0..24 {
        for b in 0..24 {
            let d = dot4(D4_ROOTS[a], D4_ROOTS[b]);
            if d == 1 {
                adj_mask[a] |= 1u32 << b;
            }
            if d == 0 {
                euclid_orth_mask[a] |= 1u32 << b;
            }
        }
    }

    // Geometry self-checks
    let mut adj_irref_sym = true;
    let mut deg8_uniform = true;
    let mut orth_deg6_uniform = true;
    let mut ordered_adj = 0usize;
    let mut ordered_orth = 0usize;
    for a in 0..24 {
        if (adj_mask[a] & (1u32 << a)) != 0 {
            adj_irref_sym = false;
        }
        if adj_mask[a].count_ones() != 8 {
            deg8_uniform = false;
        }
        if euclid_orth_mask[a].count_ones() != 6 {
            orth_deg6_uniform = false;
        }
        ordered_adj += adj_mask[a].count_ones() as usize;
        ordered_orth += euclid_orth_mask[a].count_ones() as usize;
        for b in 0..24 {
            let ab = (adj_mask[a] & (1u32 << b)) != 0;
            let ba = (adj_mask[b] & (1u32 << a)) != 0;
            if ab != ba {
                adj_irref_sym = false;
            }
        }
    }

    // Enumerate cliques of Gamma_24 (0-clique, 1-cliques, 2-cliques, 3-cliques, check 4-cliques == 0)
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

    // Induced C_4 and C_5 census in Gamma_24
    let mut n_induced_c4 = 0usize;
    for a in 0..24 {
        for b in (a + 1)..24 {
            if (adj_mask[a] & (1u32 << b)) != 0 {
                continue; // diagonal {a, b} must be non-adjacent
            }
            let common = adj_mask[a] & adj_mask[b];
            let mut cm = common;
            let mut verts = Vec::new();
            while cm != 0 {
                let x = cm.trailing_zeros() as usize;
                verts.push(x);
                cm &= cm - 1;
            }
            for i in 0..verts.len() {
                for j in (i + 1)..verts.len() {
                    let c = verts[i];
                    let d = verts[j];
                    if (adj_mask[c] & (1u32 << d)) == 0 && a < c && a < d {
                        // Count each induced C_4 {a,c,b,d} once by requiring min vertex to be a
                        n_induced_c4 += 1;
                    }
                }
            }
        }
    }
    // Check induced C_5 == 0
    let mut n_induced_c5 = 0usize;
    for v0 in 0..24 {
        for v1 in (v0 + 1)..24 {
            if (adj_mask[v0] & (1u32 << v1)) == 0 {
                continue;
            }
            for v2 in (v0 + 1)..24 {
                if v2 == v1 || (adj_mask[v1] & (1u32 << v2)) == 0 || (adj_mask[v0] & (1u32 << v2)) != 0 {
                    continue;
                }
                for v3 in (v0 + 1)..24 {
                    if v3 == v1 || v3 == v2 || (adj_mask[v2] & (1u32 << v3)) == 0 {
                        continue;
                    }
                    if (adj_mask[v0] & (1u32 << v3)) != 0 || (adj_mask[v1] & (1u32 << v3)) != 0 {
                        continue;
                    }
                    for v4 in (v1 + 1)..24 {
                        if v4 == v2 || v4 == v3 {
                            continue;
                        }
                        if (adj_mask[v3] & (1u32 << v4)) != 0
                            && (adj_mask[v4] & (1u32 << v0)) != 0
                            && (adj_mask[v1] & (1u32 << v4)) == 0
                            && (adj_mask[v2] & (1u32 << v4)) == 0
                        {
                            n_induced_c5 += 1;
                        }
                    }
                }
            }
        }
    }

    // Cusp layer L = {0, 1, 4, 5, 8, 9} (octahedron K_{2,2,2}) and Wall Q_3 = Adj(0)
    let cusp = [0usize, 1, 4, 5, 8, 9];
    let mut cusp_edges = 0usize;
    let mut cusp_tris = 0usize;
    for i in 0..cusp.len() {
        for j in (i + 1)..cusp.len() {
            if (adj_mask[cusp[i]] & (1u32 << cusp[j])) != 0 {
                cusp_edges += 1;
                for k in (j + 1)..cusp.len() {
                    if (adj_mask[cusp[i]] & (1u32 << cusp[k])) != 0
                        && (adj_mask[cusp[j]] & (1u32 << cusp[k])) != 0
                    {
                        cusp_tris += 1;
                    }
                }
            }
        }
    }
    let mut wall_verts = Vec::new();
    for a in 0..24 {
        if (adj_mask[0] & (1u32 << a)) != 0 {
            wall_verts.push(a);
        }
    }
    let mut wall_edges = 0usize;
    let mut wall_tris = 0usize;
    for i in 0..wall_verts.len() {
        for j in (i + 1)..wall_verts.len() {
            if (adj_mask[wall_verts[i]] & (1u32 << wall_verts[j])) != 0 {
                wall_edges += 1;
                for k in (j + 1)..wall_verts.len() {
                    if (adj_mask[wall_verts[i]] & (1u32 << wall_verts[k])) != 0
                        && (adj_mask[wall_verts[j]] & (1u32 << wall_verts[k])) != 0
                    {
                        wall_tris += 1;
                    }
                }
            }
        }
    }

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

    // Verify every element of W(F_4) preserves dot4 and adj24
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

    let checks = SelfChecksGeometry {
        n_generators: 24,
        adj_irreflexive_and_symmetric: adj_irref_sym,
        commutation_degree_uniform_8: deg8_uniform,
        n_commuting_edges: ordered_adj / 2,
        n_commuting_triangles: n_triangles,
        n_commuting_k4: n_k4,
        n_nonempty_cliques: 216,
        euclid_orth_degree_uniform_6: orth_deg6_uniform,
        n_euclid_orth_edges: ordered_orth / 2,
        cusp_k222_vertices: cusp.len(),
        cusp_k222_edges: cusp_edges,
        cusp_k222_triangles: cusp_tris,
        n_induced_c4,
        n_induced_c5,
        wall_q3_vertices: wall_verts.len(),
        wall_q3_edges: wall_edges,
        wall_q3_triangles: wall_tris,
        wf4_order: wf4.len(),
        wf4_preserves_dot4_and_adj: wf4_preserves,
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

struct SelfChecksGeometry {
    n_generators: usize,
    adj_irreflexive_and_symmetric: bool,
    commutation_degree_uniform_8: bool,
    n_commuting_edges: usize,
    n_commuting_triangles: usize,
    n_commuting_k4: usize,
    n_nonempty_cliques: usize,
    euclid_orth_degree_uniform_6: bool,
    n_euclid_orth_edges: usize,
    cusp_k222_vertices: usize,
    cusp_k222_edges: usize,
    cusp_k222_triangles: usize,
    n_induced_c4: usize,
    n_induced_c5: usize,
    wall_q3_vertices: usize,
    wall_q3_edges: usize,
    wall_q3_triangles: usize,
    wf4_order: usize,
    wf4_preserves_dot4_and_adj: bool,
}

// =================================================================================================
// SECTION 2: UNIFIED GENERIC MULTI-CORE DEPTH-k SUFFIX AUTOMATON & NAGNIBEDA-SCHUR SOLVER
// =================================================================================================

struct DepthAutomaton {
    depth: usize,
    n_states: usize,
    k: Vec<u8>,
    self_id: Vec<u32>,
    down_id: Vec<u32>,       // len n_states * 3
    down_p: Vec<u16>,        // len n_states * 3
    step_v_slot: Vec<u32>,   // len n_states * 24; u32::MAX if down, else (slot << 30) | v
    step_perm: Vec<u16>,     // len n_states * 24 if keep_for_next else empty
    aut_row: Vec<i32>,       // len n_states if keep_for_next else empty
    min_coset_tbl: Vec<u16>, // len n_nontriv_aut * 1152 if keep_for_next else empty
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

    // Origin state u = 0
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
    // Insert origin u = 0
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
                                // Sort by cur_a (length 1, 2, or 3)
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

        // Deterministic sequential merge into hash table
        for batch in batches {
            for rec in batch {
                if k_arr.len() * 5 >= ht_pow * 3 {
                    // Grow hash table 2x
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
                            eprintln!(
                                "  [WARN] Depth {} exceeded MAX_STATES_CAP={} states; halting expansion cleanly.",
                                new_depth, MAX_STATES_CAP
                            );
                            return None;
                        }
                        let new_v = k_arr.len() as u32;
                        hash_table[slot] = new_v;
                        k_arr.push(rec.nk);
                        // Compute new self_id, self_p in prev
                        let p_self_id = self_id[rec.u as usize] as usize;
                        let p_self_p = self_p[rec.u as usize] as usize;
                        let b_loc_s = ctx.wf4[p_self_p][rec.b as usize] as usize;
                        let n_self_id = prev.step_v_slot[p_self_id * 24 + b_loc_s] & STEP_V_MASK;
                        let q_s = prev.step_perm[p_self_id * 24 + b_loc_s] as usize;
                        let comp1 = ctx.wf4_mul[q_s * 1152 + p_self_p] as usize;
                        let comp2 = ctx.wf4_mul[comp1 * 1152 + (ctx.wf4_inv[rec.best_perm as usize] as usize)];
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

    // Build automorphism coset table ONLY when expanding further (keep_for_next == true)
    let (aut_row, min_coset_tbl) = if keep_for_next {
        let mut a_row = vec![-1i32; n_states];
        let mut nontriv: Vec<Vec<u16>> = Vec::new();
        a_row[0] = 0;
        nontriv.push((0..1152u16).collect());

        // Compute stabilizers in parallel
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

/// Verify 24-regularity and exact Steinberg shell counts r = 0..7 with zero remainder.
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

/// Enumerate upward-end flags [St_d(y), b]_{W(F_4)} and build compact packed CSR (a_off/a_packed, b_off/b_packed).
struct FlagGraph {
    n_states: usize,
    n_flags: usize,
    a_off: Vec<u32>,
    a_packed: Vec<u32>, // (mult << 27) | flag_id
    b_off: Vec<u32>,
    b_packed: Vec<u32>, // (mult << 27) | flag_id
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
        // S_1: 3 flags (1 per k = 1, 2, 3)
        for v in 1..4usize {
            let fid = (v - 1) as u32;
            for i in 0..v {
                flag_id[v * 3 + i] = fid;
            }
        }
        n_flags = 3;
    } else {
        let prev_aut = prev.expect("prev automaton required for depth >= 2");
        // Compute per-state slot orbit partitions in parallel (1 byte per state)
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

    // Build compact CSR in deterministic order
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
            debug_assert!(fid < n_flags);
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
    iters: usize,
}

/// Multi-core damped Nonlinear Perron-Frobenius solver with CSC reverse pass (zero per-thread den_d blowup!)
/// and exact u128/U256 zero-float Collatz-Wielandt / Nagnibeda-Schur rational certification.
fn solve_perron_and_cert(
    fg: &FlagGraph,
    n_iters: usize,
    gap_tol: f64,
    q_cert: u64,
    n_threads: usize,
    warm: Option<(&[f64], &[f64], &[u32])>, // (prev_b, prev_w, self_id)
) -> (PerronSolution, u128, u128) {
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

    // Build CSC reverse index (flag -> (state v > 0, mult)) for lock-free parallel den_d accumulation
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

        // 1. Update f[e] = (d_mult[e] / theta[e]) / b[owner[e]]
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

        // 2. Compute a_sum[v] and max_s = max_v (a_sum[v] + (v > 0 ? b[v] : 0))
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
                                a += (p >> EDGE_MULT_SHIFT) as f64 * f_ref[(p & EDGE_ID_MASK) as usize];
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

        // 3. Compute den_d[e] = sum_{v: e in up(v)} w[v] * a_mult(v, e) via CSC (lock-free parallel)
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
                                acc += (p >> EDGE_MULT_SHIFT) as f64 * w_ref[(p & EDGE_ID_MASK) as usize];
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

        // 4. Update w_next, w, b, and re-balance scale sb
        let (sum_w, w_a, w_b) = if use_par {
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
            let (wa, wb) = thread::scope(|s| {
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
            });
            (sum_w, wa, wb)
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
            (sw, wa, wb)
        };
        let _ = sum_w;

        if w_a > 0.0 && w_b > 0.0 {
            let sb = (w_a / w_b).sqrt();
            for bv in b.iter_mut().skip(1) {
                *bv *= sb;
            }
        }

        // 5. Update theta splitting ratios for multi-flag states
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

    // 6. Exact zero-float u128/U256 Collatz-Wielandt / Nagnibeda-Schur rational certificate!
    let p_ints: Vec<u64> = best_f
        .iter()
        .map(|&fe| ((fe * (q_cert as f64)).round() as i64).max(1) as u64)
        .collect();
    let q128 = q_cert as u128;
    let q2 = q128 * q128;

    let (max_num, max_den) = if use_par {
        let chunk = (n_c + n_threads - 1) / n_threads;
        let a_off_ref = &fg.a_off;
        let a_pk_ref = &fg.a_packed;
        let b_off_ref = &fg.b_off;
        let b_pk_ref = &fg.b_packed;
        let p_ref = &p_ints;
        thread::scope(|s| {
            let mut handles = Vec::new();
            for ti in 0..n_threads {
                let start = ti * chunk;
                let end = (start + chunk).min(n_c);
                if start >= end {
                    continue;
                }
                handles.push(s.spawn(move || {
                    let mut loc_n = 0u128;
                    let mut loc_d = 1u128;
                    for u in start..end {
                        let mut prod_b = 1u128;
                        for idx in b_off_ref[u] as usize..b_off_ref[u + 1] as usize {
                            let e = (b_pk_ref[idx] & EDGE_ID_MASK) as usize;
                            prod_b = prod_b.checked_mul(p_ref[e] as u128).expect("prod_b u128 overflow");
                        }
                        let mut sum_a = 0u128;
                        for idx in a_off_ref[u] as usize..a_off_ref[u + 1] as usize {
                            let p = a_pk_ref[idx];
                            let e = (p & EDGE_ID_MASK) as usize;
                            let m = (p >> EDGE_MULT_SHIFT) as u128;
                            sum_a += m * (p_ref[e] as u128);
                        }
                        let mut sum_b = 0u128;
                        for idx in b_off_ref[u] as usize..b_off_ref[u + 1] as usize {
                            let p = b_pk_ref[idx];
                            let e = (p & EDGE_ID_MASK) as usize;
                            let m = (p >> EDGE_MULT_SHIFT) as u128;
                            sum_b += m * (prod_b / (p_ref[e] as u128));
                        }
                        let num = sum_a
                            .checked_mul(prod_b)
                            .and_then(|x| x.checked_add(q2.checked_mul(sum_b)?))
                            .expect("cert num u128 overflow");
                        let den = q128.checked_mul(prod_b).expect("cert den u128 overflow");
                        if rat_u128_gt(num, den, loc_n, loc_d) {
                            let g = gcd_u128(num, den);
                            loc_n = num / g;
                            loc_d = den / g;
                        }
                    }
                    (loc_n, loc_d)
                }));
            }
            let mut gn = 0u128;
            let mut gd = 1u128;
            for h in handles {
                let (ln, ld) = h.join().unwrap();
                if rat_u128_gt(ln, ld, gn, gd) {
                    gn = ln;
                    gd = ld;
                }
            }
            (gn, gd)
        })
    } else {
        let mut loc_n = 0u128;
        let mut loc_d = 1u128;
        for u in 0..n_c {
            let mut prod_b = 1u128;
            for idx in fg.b_off[u] as usize..fg.b_off[u + 1] as usize {
                let e = (fg.b_packed[idx] & EDGE_ID_MASK) as usize;
                prod_b = prod_b.checked_mul(p_ints[e] as u128).expect("prod_b u128 overflow");
            }
            let mut sum_a = 0u128;
            for idx in fg.a_off[u] as usize..fg.a_off[u + 1] as usize {
                let p = fg.a_packed[idx];
                let e = (p & EDGE_ID_MASK) as usize;
                let m = (p >> EDGE_MULT_SHIFT) as u128;
                sum_a += m * (p_ints[e] as u128);
            }
            let mut sum_b = 0u128;
            for idx in fg.b_off[u] as usize..fg.b_off[u + 1] as usize {
                let p = fg.b_packed[idx];
                let e = (p & EDGE_ID_MASK) as usize;
                let m = (p >> EDGE_MULT_SHIFT) as u128;
                sum_b += m * (prod_b / (p_ints[e] as u128));
            }
            let num = sum_a
                .checked_mul(prod_b)
                .and_then(|x| x.checked_add(q2.checked_mul(sum_b)?))
                .expect("cert num u128 overflow");
            let den = q128.checked_mul(prod_b).expect("cert den u128 overflow");
            if rat_u128_gt(num, den, loc_n, loc_d) {
                let g = gcd_u128(num, den);
                loc_n = num / g;
                loc_d = den / g;
            }
        }
        (loc_n, loc_d)
    };

    let g = gcd_u128(max_num, max_den);
    (
        PerronSolution {
            upper: best_upper,
            dual: best_dual,
            w: best_w,
            b: best_b,
            iters: it_done,
        },
        max_num / g,
        max_den / g,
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
    cert_num: u128,
    cert_den: u128,
    cert_ceil_6: String,
    cert_ceil_8: String,
    cert_upper_f64: f64,
    elapsed_ms: f64,
}

// =================================================================================================
// SECTION 3: EXACT W(F_4)-ORBIT FINITE CAYLEY BALL B_R DIRICHLET RAYLEIGH-RITZ & RETURN MOMENTS
// =================================================================================================

/// Exact Cartier-Foata left-normal-form right multiplication w -> w * s_b on W(Gamma_24).
fn cf_append_letter(ctx: &Gamma24Context, word: &mut Vec<u32>, b: usize) {
    let bit_b = 1u32 << b;
    let adj_b = ctx.adj_mask[b];
    let mut j = word.len();
    while j > 0 {
        j -= 1;
        let cj = word[j];
        if (cj & bit_b) != 0 {
            // Cancellation: remove b from word[j] and re-append all suffix letters from j+1 onward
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
            // Blocked by word[j]: insert into word[j + 1] or append new block
            if j + 1 < word.len() {
                word[j + 1] |= bit_b;
            } else {
                word.push(bit_b);
            }
            return;
        }
    }
    // Commutes with every existing block: insert into block 0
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
    let mut dist: Vec<usize> = vec![0];
    let mut orbit_sz: Vec<u64> = vec![1];
    let mut key_to_id: HashMap<Vec<u32>, usize> = HashMap::new();
    key_to_id.insert(Vec::new(), 0);
    let mut adj: Vec<Vec<(usize, u64)>> = Vec::new();
    let mut r_end: Vec<usize> = vec![1]; // end index (exclusive) of ball B_r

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
                // Check involution on small radii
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
                        dist.push(w_len);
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
    // Complete adjacency for boundary shell r = max_r (edges back into B_{max_r})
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

    // Check detailed balance symmetry size[u]*m(u->v) == size[v]*m(v->u)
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

    // Compute exact return-walk moments a_{2r} = ||A^r e_0||_2^2 via orbit counts
    // Note: on orbit-invariant vectors, (A phi)_u = sum_v m(u->v) phi_v, and ||phi||^2 = sum_u size[u] * phi_u^2
    let mut walk_vec = vec![0u64; reps.len()];
    walk_vec[0] = 1;
    let mut return_moments = vec![1u64]; // a_0 = 1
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

        // Exact Perron eigenvector of symmetric D^{1/2} M D^{-1/2} on B_r (n_orb orbits)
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
            // Shifted power iteration (A + 24 I) to ensure positive principal mode on bipartite graph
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
        // Exact zero-sqrt BigUint Rayleigh-Ritz certificate on B_r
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
// SECTION 4: MULTI-CORE CARTIER-FOATA MARKOV LOWER BOUNDS (1-STEP, 2-STEP, 3-STEP + BIGINT WITNESS)
// =================================================================================================

struct PairOrbit {
    id: usize,
    s2: usize,
    c1_id: usize,
    c2_id: usize,
    mult_from_s1: usize,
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

    // Build 57 pair orbits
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
                            mult_from_s1: 0,
                            total_pairs: 0,
                            stab_idx: st,
                        });
                        v
                    }
                };
                *mult_map.entry(oid).or_insert(0) += 1;
            }
            for (oid, m) in mult_map {
                pair_orbits[oid].mult_from_s1 = m;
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

    // Build 4,440 triple orbits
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

    // Stabilizer of vertex 0 & Q_3 = Adj(0) interaction tables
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

    // 1-step & 2-step (v57) evaluator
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

    // 2-step (v4440) evaluator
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

    // Optimize 1-step (57) -> 2-step v57 -> 2-step v4440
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
        if is_full { 120 } else { 60 },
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
        if is_full { 200 } else { 25 },
        if is_full { 2e-5 } else { 5e-4 },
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
        if is_full { 180 } else { 25 },
        if is_full { 2e-5 } else { 5e-4 },
    );
    for t in 0..n_triple {
        om_scratch[t] = lw2_opt[t].exp();
    }
    let (rho_2step_4440, grad2_final, v2_final) =
        eval_2step_v4440(&om_scratch, true, warm_v2.as_deref());

    // Analytical 2-step gradient finite-difference verification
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
    assert!(
        cf2_grad_max_err < 1e-7,
        "2-step analytical gradient check failed: {}",
        cf2_grad_max_err
    );

    // Concrete zero-sqrt BigUint 2-step finite-support witness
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
        assert!(v_min > 0.0, "v2 eigenvector not strictly positive");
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
        // m = 2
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
        // m = 3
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
        // m = 4..m_cut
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

    let (big2_num, big2_den) = build_big_2step(10, if is_full { 600 } else { 150 }, if is_full { 26 } else { 20 });

    if !is_full {
        // Smoke mode: verify exact quadruple-orbit O(1) integrality on first 120 triples (fast < 10 ms)
        let mut n_quad_smoke = 0usize;
        for tid in 0..120usize {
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
        assert!(n_quad_smoke > 5000);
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

    // ---------------------------------------------------------------------------------------------
    // FULL PRODUCTION: EXACT 3-STEP QUADRUPLE-ORBIT CF (~550k ORBITS) + MULTI-CORE L-BFGS + BIGINT
    // ---------------------------------------------------------------------------------------------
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
    eprintln!("  Built {} exact 3-step CF quadruple orbits", n_quad);

    let quad_orbit_of = |c1: usize, c2: usize, c3: usize, c4: usize| -> usize {
        let tid = triple_orbit_of(c1, c2, c3);
        let p123 = triple_to_rep_perm(c1, c2, c3);
        let q = rep_c4_to_quad[tid * N_CLIQUES + perm_clique[p123 * N_CLIQUES + c4] as usize];
        assert!(q >= 0);
        q as usize
    };

    // Brute-force Z[4] exact integer identity check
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
        assert!(z4_bf_ok, "Z[4] brute-force exact check failed");
    }

    // Build Q_3 triple & quad lists + 3-step interaction lists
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

    // Parallel-accelerated 3-step v4440 evaluator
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
    assert!(cf3_lift_err < 1e-6, "3-step lift error too large: {}", cf3_lift_err);

    // Verify 3-step analytical gradient against finite differences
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
    assert!(cf3_grad_max_err < 1e-7, "3-step grad err too large: {}", cf3_grad_max_err);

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
    eprintln!("  3-step CF (v4440, 120 L-BFGS iters): rho >= {:.8}", rho_3step_v4440);

    // Upgrade boundary eigenvector from v4440 (4,440 vars) to full v_quad (n_quad vars) at fixed om_q!
    // Exact subspace lift check: setting v_quad[q] = v3_fin[quad_tout[q]] reproduces rho_3step_v4440 identically!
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

        // Initialize from v3_fin lift and verify exact subspace match!
        let mut vq: Vec<f64> = (0..n_quad).map(|q| v3_fin[quad_tout[q] as usize]).collect();
        let mut avq = vec![0.0f64; n_quad];
        apply_aq(&vq, &mut avq);
        let lift_num: f64 = vq.iter().zip(avq.iter()).map(|(&a, &b)| a * b).sum();
        let lift_den: f64 = vq.iter().zip(b_quad.iter()).map(|(&a, &b)| a * a * b).sum();
        let lift_ray = lift_num / lift_den;
        assert!(
            (lift_ray - rho_3step_v4440).abs() < 1e-8,
            "v_quad lift mismatch: {} vs {}",
            lift_ray,
            rho_3step_v4440
        );

        let mut uq: Vec<f64> = (0..n_quad).map(|q| vq[q] / inv_sq_bq[q]).collect();
        let n0 = uq.iter().map(|&x| x * x).sum::<f64>().sqrt();
        for x in &mut uq {
            *x /= n0;
        }
        for _ in 0..300 {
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
        let ray_vq: f64 = vq.iter().zip(avq.iter()).map(|(&a, &b)| a * b).sum();
        eprintln!("  3-step CF (v_quad, {} bdy vars): rho >= {:.8}", n_quad, ray_vq);
        ray_vq
    };

    // Concrete zero-sqrt BigUint 3-step finite-support witness (k = 10..420, M_CUT = 24)
    let (big3_num, big3_den) = {
        let k_min = 10usize;
        let k_max = 420usize;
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

        // Parallel accumulation of S00_3, S01_3, Sm3 across t in 0..n_triple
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
        // m = 2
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
        // m = 3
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
        // m = 4..m_cut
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

    let use3 = big3_num.mul(&big2_den).cmp_val(&big2_num.mul(&big3_den))
        != std::cmp::Ordering::Less;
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
// SECTION 5: EXHAUSTIVE LOW-HEIGHT ALGEBRAIC NUMBER SCAN (DEGREE <= 4, HEIGHT <= 25)
// =================================================================================================

#[derive(Clone, Debug)]
struct AlgebraicHit {
    degree: usize,
    height: i64,
    coeffs: Vec<i64>, // high-to-low in y = x - 11
    root_x: f64,
}

struct AlgebraicScanSummary {
    counts_by_deg: [usize; 5],       // index 1..=4
    counts_h_le_5_by_deg: [usize; 5], // index 1..=4
    lowest_height_hits: Vec<AlgebraicHit>,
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
        let p = (deg - i) as f64;
        acc = acc * y + (c as f64) * p;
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

/// Check if an integer polynomial has a rational root r = p/q (|p| <= |c_last|, |q| <= |c_first|).
fn has_rational_root(coeffs: &[i64]) -> bool {
    let a0 = coeffs[0].unsigned_abs();
    let an = coeffs[coeffs.len() - 1].unsigned_abs();
    if an == 0 {
        return true;
    }
    for q in 1..=a0 {
        if a0 % q != 0 {
            continue;
        }
        for p in 1..=an {
            if an % p != 0 || gcd_u64(p, q) != 1 {
                continue;
            }
            for &sign in &[1i64, -1i64] {
                let mut acc: i128 = 0;
                let p_s = sign as i128 * p as i128;
                let q_i = q as i128;
                let deg = coeffs.len() - 1;
                let mut p_pows = vec![1i128; deg + 1];
                let mut q_pows = vec![1i128; deg + 1];
                for k in 1..=deg {
                    p_pows[k] = p_pows[k - 1] * p_s;
                    q_pows[k] = q_pows[k - 1] * q_i;
                }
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

/// Check if a degree-4 polynomial factors into two quadratic integer factors (a1 y^2 + b1 y + c1)(a2 y^2 + b2 y + c2).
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
                // Solve a1*b2 + a2*b1 = coeffs[1] and c1*b2 + c2*b1 = coeffs[3]
                // det = a1*c2 - a2*c1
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
                    // Degenerate determinant: scan bounded b1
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

/// Refine a root of coeffs in [lo, hi] via fast float prefilter + exact BigInt sign-change verification.
fn isolate_root_in_interval(coeffs: &[i64], y_lo: f64, y_hi: f64) -> Option<f64> {
    let f_lo = eval_poly_f64(coeffs, y_lo);
    let f_hi = eval_poly_f64(coeffs, y_hi);
    let same_sign_far = (f_lo > 1e-7 && f_hi > 1e-7) || (f_lo < -1e-7 && f_hi < -1e-7);
    if same_sign_far {
        let df_lo = eval_poly_deriv_f64(coeffs, y_lo);
        let df_hi = eval_poly_deriv_f64(coeffs, y_hi);
        if (df_lo > 1e-7 && df_hi > 1e-7) || (df_lo < -1e-7 && df_hi < -1e-7) {
            return None;
        }
    }
    // Exact integer sign check at endpoints scaled by 10^9 to eliminate float boundary artifacts
    let den = BigUint::from_u64(1_000_000_000);
    let n_lo = BigUint::from_u64((y_lo * 1e9).floor().max(0.0) as u64);
    let n_hi = BigUint::from_u64((y_hi * 1e9).ceil().max(0.0) as u64);
    let s_lo = poly_sign_at_rat_big(coeffs, &n_lo, &den);
    let s_hi = poly_sign_at_rat_big(coeffs, &n_hi, &den);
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
    // Check if there could be an interior extremum touching zero (rare for tiny width < 0.01)
    let df_lo = eval_poly_deriv_f64(coeffs, y_lo);
    let df_hi = eval_poly_deriv_f64(coeffs, y_hi);
    if (df_lo <= 0.0 && df_hi >= 0.0) || (df_lo >= 0.0 && df_hi <= 0.0) {
        let mut a = y_lo;
        let mut b = y_hi;
        let mut da = df_lo;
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
        if (f_lo <= 0.0 && fm >= 0.0) || (f_lo >= 0.0 && fm <= 0.0) {
            return Some(11.0 + ym);
        }
    }
    None
}

fn scan_low_height_algebraics(
    x_lo: f64,
    x_hi: f64,
    max_height: i64,
    n_threads: usize,
) -> AlgebraicScanSummary {
    let y_lo = x_lo - 11.0;
    let y_hi = x_hi - 11.0;
    let mut counts = [0usize; 5];
    let mut counts_h5 = [0usize; 5];
    let mut hits: Vec<AlgebraicHit> = Vec::new();

    // Degree 1: a y + b = 0 -> y = -b / a
    for a in 1..=max_height {
        let b_min = (-(a as f64) * y_hi).floor() as i64 - 1;
        let b_max = (-(a as f64) * y_lo).ceil() as i64 + 1;
        for b in b_min.max(-max_height)..=b_max.min(max_height) {
            if !is_primitive(&[a, b]) {
                continue;
            }
            if let Some(rx) = isolate_root_in_interval(&[a, b], y_lo, y_hi) {
                let h = a.abs().max(b.abs());
                counts[1] += 1;
                if h <= 5 {
                    counts_h5[1] += 1;
                }
                if h <= 10 || hits.len() < 20 {
                    hits.push(AlgebraicHit {
                        degree: 1,
                        height: h,
                        coeffs: vec![a, b],
                        root_x: rx,
                    });
                }
            }
        }
    }

    // Degree 2: a y^2 + b y + c = 0 (irreducible over Q)
    for a in 1..=max_height {
        for b in -max_height..=max_height {
            let v_lo = (a as f64) * y_lo * y_lo + (b as f64) * y_lo;
            let v_hi = (a as f64) * y_hi * y_hi + (b as f64) * y_hi;
            let c_min = (-v_lo.max(v_hi)).floor() as i64 - 1;
            let c_max = (-v_lo.min(v_hi)).ceil() as i64 + 1;
            for c in c_min.max(-max_height)..=c_max.min(max_height) {
                if !is_primitive(&[a, b, c]) {
                    continue;
                }
                let disc = b * b - 4 * a * c;
                if disc <= 0 {
                    continue;
                }
                let sq = (disc as f64).sqrt().round() as i64;
                if sq * sq == disc {
                    continue;
                }
                if let Some(rx) = isolate_root_in_interval(&[a, b, c], y_lo, y_hi) {
                    let h = a.abs().max(b.abs()).max(c.abs());
                    counts[2] += 1;
                    if h <= 5 {
                        counts_h5[2] += 1;
                    }
                    if h <= 8 || hits.len() < 25 {
                        hits.push(AlgebraicHit {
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

    // Degree 3: a y^3 + b y^2 + c y + d = 0 (irreducible over Q)
    for a in 1..=max_height {
        for b in -max_height..=max_height {
            for c in -max_height..=max_height {
                let v_lo = (((a as f64) * y_lo + (b as f64)) * y_lo + (c as f64)) * y_lo;
                let v_hi = (((a as f64) * y_hi + (b as f64)) * y_hi + (c as f64)) * y_hi;
                let d_min = (-v_lo.max(v_hi)).floor() as i64 - 1;
                let d_max = (-v_lo.min(v_hi)).ceil() as i64 + 1;
                for d in d_min.max(-max_height)..=d_max.min(max_height) {
                    if !is_primitive(&[a, b, c, d]) {
                        continue;
                    }
                    if let Some(rx) = isolate_root_in_interval(&[a, b, c, d], y_lo, y_hi) {
                        if has_rational_root(&[a, b, c, d]) {
                            continue;
                        }
                        let h = a.abs().max(b.abs()).max(c.abs()).max(d.abs());
                        counts[3] += 1;
                        if h <= 5 {
                            counts_h5[3] += 1;
                        }
                        if h <= 6 {
                            hits.push(AlgebraicHit {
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

    // Degree 4: a y^4 + b y^3 + c y^2 + d y + e = 0 (parallel over a in 1..=max_height)
    let deg4_parts: Vec<(usize, usize, Vec<AlgebraicHit>)> = thread::scope(|s| {
        let mut handles = Vec::new();
        let chunk = ((max_height as usize) + n_threads - 1) / n_threads;
        for ti in 0..n_threads {
            let a_start = (ti * chunk + 1) as i64;
            let a_end = ((ti + 1) * chunk).min(max_height as usize) as i64;
            if a_start > a_end {
                continue;
            }
            handles.push(s.spawn(move || {
                let mut cnt = 0usize;
                let mut cnt5 = 0usize;
                let mut loc_hits = Vec::new();
                for a in a_start..=a_end {
                    for b in -max_height..=max_height {
                        for c in -max_height..=max_height {
                            for d in -max_height..=max_height {
                                let v_lo = ((((a as f64) * y_lo + (b as f64)) * y_lo + (c as f64)) * y_lo
                                    + (d as f64))
                                    * y_lo;
                                let v_hi = ((((a as f64) * y_hi + (b as f64)) * y_hi + (c as f64)) * y_hi
                                    + (d as f64))
                                    * y_hi;
                                let e_min = (-v_lo.max(v_hi)).floor() as i64 - 1;
                                let e_max = (-v_lo.min(v_hi)).ceil() as i64 + 1;
                                for e in e_min.max(-max_height)..=e_max.min(max_height) {
                                    let poly = [a, b, c, d, e];
                                    if !is_primitive(&poly) {
                                        continue;
                                    }
                                    if let Some(rx) = isolate_root_in_interval(&poly, y_lo, y_hi) {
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
                                            loc_hits.push(AlgebraicHit {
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
                (cnt, cnt5, loc_hits)
            }));
        }
        handles.into_iter().map(|h| h.join().unwrap()).collect()
    });
    for (c4, c4_5, lh) in deg4_parts {
        counts[4] += c4;
        counts_h5[4] += c4_5;
        hits.extend(lh);
    }

    hits.sort_by(|a, b| {
        a.height
            .cmp(&b.height)
            .then(a.degree.cmp(&b.degree))
            .then(a.coeffs.cmp(&b.coeffs))
    });
    hits.truncate(20);

    AlgebraicScanSummary {
        counts_by_deg: counts,
        counts_h_le_5_by_deg: counts_h5,
        lowest_height_hits: hits,
    }
}

// =================================================================================================
// SECTION 6: CLI PARSING & MAIN DRIVER
// =================================================================================================

struct CliArgs {
    mode: String,
    out_path: Option<String>,
    threads: Option<usize>,
    max_depth: Option<usize>,
}

fn parse_args() -> Result<CliArgs, String> {
    let args: Vec<String> = env::args().collect();
    let mut mode: Option<String> = None;
    let mut out_path: Option<String> = None;
    let mut threads: Option<usize> = None;
    let mut max_depth: Option<usize> = None;
    let mut i = 1;
    while i < args.len() {
        match args[i].as_str() {
            "--mode" => {
                if i + 1 >= args.len() {
                    return Err("missing value for --mode".to_string());
                }
                let v = args[i + 1].as_str();
                if v != "smoke" && v != "full" {
                    return Err(format!("invalid --mode '{}' (expected smoke|full)", v));
                }
                mode = Some(v.to_string());
                i += 2;
            }
            "--out" => {
                if i + 1 >= args.len() {
                    return Err("missing value for --out".to_string());
                }
                out_path = Some(args[i + 1].clone());
                i += 2;
            }
            "--threads" => {
                if i + 1 >= args.len() {
                    return Err("missing value for --threads".to_string());
                }
                let t: usize = args[i + 1]
                    .parse()
                    .map_err(|_| format!("invalid --threads '{}'", args[i + 1]))?;
                if t == 0 || t > 64 {
                    return Err(format!("--threads must be in 1..=64, got {}", t));
                }
                threads = Some(t);
                i += 2;
            }
            "--max-depth" => {
                if i + 1 >= args.len() {
                    return Err("missing value for --max-depth".to_string());
                }
                let d: usize = args[i + 1]
                    .parse()
                    .map_err(|_| format!("invalid --max-depth '{}'", args[i + 1]))?;
                if d < 3 || d > 8 {
                    return Err(format!("--max-depth must be in 3..=8, got {}", d));
                }
                max_depth = Some(d);
                i += 2;
            }
            other => {
                return Err(format!(
                    "unrecognized flag '{}' (allowed: --mode smoke|full --out <path> [--threads <n>] [--max-depth <d>])",
                    other
                ));
            }
        }
    }
    let resolved_mode =
        mode.ok_or_else(|| "missing required --mode <smoke|full> flag".to_string())?;
    Ok(CliArgs {
        mode: resolved_mode,
        out_path,
        threads,
        max_depth,
    })
}

fn main() {
    let cli = match parse_args() {
        Ok(c) => c,
        Err(e) => {
            eprintln!("error: {}", e);
            process::exit(2);
        }
    };
    let total_t0 = Instant::now();
    let is_full = cli.mode == "full";
    let avail = thread::available_parallelism()
        .map(|n| n.get())
        .unwrap_or(4);
    let n_threads = cli
        .threads
        .unwrap_or_else(|| if is_full { avail.min(15) } else { avail.min(4) })
        .max(1);
    let max_depth_req = cli.max_depth.unwrap_or(if is_full { 7 } else { 4 });

    // 1. Build Gamma_24 & W(F_4) (order 1,152)
    let (ctx, geom) = build_gamma24_context();
    assert!(
        geom.adj_irreflexive_and_symmetric
            && geom.commutation_degree_uniform_8
            && geom.n_commuting_edges == 96
            && geom.n_commuting_triangles == 96
            && geom.n_commuting_k4 == 0
            && geom.euclid_orth_degree_uniform_6
            && geom.n_euclid_orth_edges == 72
            && geom.cusp_k222_vertices == 6
            && geom.cusp_k222_edges == 12
            && geom.cusp_k222_triangles == 8
            && geom.n_induced_c4 == 72
            && geom.n_induced_c5 == 0
            && geom.wall_q3_vertices == 8
            && geom.wall_q3_edges == 12
            && geom.wall_q3_triangles == 0
            && geom.wf4_order == 1152
            && geom.wf4_preserves_dot4_and_adj,
        "Gamma_24 / W(F_4) geometry self-checks failed"
    );

    // 2. Depth-1 exact 335/28 self-test + Unified Depth-1..max_depth Nagnibeda-Schur ladder
    let mut upper_ladder: Vec<UpperDepthRow> = Vec::new();
    let t_d1 = Instant::now();
    let d1_aut = build_depth1_automaton(&ctx);
    let (d1_reg, d1_shell) = verify_automaton_shells(&d1_aut, 6);
    assert!(d1_reg && d1_shell);
    let d1_fg = build_flag_graph(&ctx, &d1_aut, None, 1);
    assert_eq!(d1_fg.n_states, 4);
    assert_eq!(d1_fg.n_flags, 3);

    // Verify exact 335/28 certificate for Depth-1 test weights (1/7, 1/3, 4/7) -> Q=21, p=(3, 7, 12)
    let d1_335_over_28_ok = {
        let q = 21u128;
        let p = [3u128, 7u128, 12u128];
        let mut max_n = 0u128;
        let mut max_d = 1u128;
        for u in 0..4usize {
            let mut sum_a = 0u128;
            for idx in d1_fg.a_off[u] as usize..d1_fg.a_off[u + 1] as usize {
                let pk = d1_fg.a_packed[idx];
                sum_a += ((pk >> EDGE_MULT_SHIFT) as u128) * p[(pk & EDGE_ID_MASK) as usize];
            }
            let mut sum_b_num = 0u128;
            let mut sum_b_den = 1u128;
            for idx in d1_fg.b_off[u] as usize..d1_fg.b_off[u + 1] as usize {
                let pk = d1_fg.b_packed[idx];
                let m = (pk >> EDGE_MULT_SHIFT) as u128;
                let pe = p[(pk & EDGE_ID_MASK) as usize];
                sum_b_num = sum_b_num * pe + m * q * sum_b_den;
                sum_b_den *= pe;
            }
            let num = sum_a * sum_b_den + q * sum_b_num;
            let den = q * sum_b_den;
            if rat_u128_gt(num, den, max_n, max_d) {
                let g = gcd_u128(num, den);
                max_n = num / g;
                max_d = den / g;
            }
        }
        max_n == 335 && max_d == 28
    };
    assert!(d1_335_over_28_ok, "Depth-1 335/28 exact check failed");

    let (sol1, c1_n, c1_d) = solve_perron_and_cert(&d1_fg, 1500, 1e-11, 100_000_000, 1, None);
    eprintln!(
        "  D1 (4 states, 3 flags): opt={:.8} dual={:.8} | exact Q=10^8 <= {}",
        sol1.upper,
        sol1.dual,
        rat_u128_ceil_dec(c1_n, c1_d, 6)
    );
    let d1_opt_matches_ref = !rat_u128_gt(c1_n, c1_d, 3_325_977_059, 278_900_000)
        && rat_u128_gt(c1_n, c1_d, 11_920_000, 1_000_000);
    assert!(
        d1_opt_matches_ref,
        "Depth-1 opt mismatch: {}/{} ({:.8})",
        c1_n,
        c1_d,
        (c1_n as f64) / (c1_d as f64)
    );
    upper_ladder.push(UpperDepthRow {
        depth: 1,
        n_states: d1_aut.n_states,
        n_flags: d1_fg.n_flags,
        shell_integrality_ok: d1_shell,
        regularity_24_ok: d1_reg,
        perron_upper: sol1.upper,
        perron_dual: sol1.dual,
        primal_dual_gap: (sol1.upper - sol1.dual).max(0.0),
        perron_iters: sol1.iters,
        cert_q: 100_000_000,
        cert_num: c1_n,
        cert_den: c1_d,
        cert_ceil_6: rat_u128_ceil_dec(c1_n, c1_d, 6),
        cert_ceil_8: rat_u128_ceil_dec(c1_n, c1_d, 8),
        cert_upper_f64: (c1_n as f64) / (c1_d as f64),
        elapsed_ms: t_d1.elapsed().as_secs_f64() * 1000.0,
    });

    let mut cur_aut = d1_aut;
    let mut prev_sol_b = sol1.b;
    let mut prev_sol_w = sol1.w;
    let mut d4_parallel_parity_err = 0.0f64;

    for depth in 2..=max_depth_req {
        let t_d = Instant::now();
        let keep_for_next = depth < max_depth_req;
        eprintln!(
            "  Expanding Depth-{} Cartier-Foata automaton (threads={}, keep_for_next={})...",
            depth, n_threads, keep_for_next
        );
        let next_aut = match expand_next_depth(&ctx, &cur_aut, keep_for_next, n_threads) {
            Some(a) => a,
            None => break,
        };
        let check_r = if depth >= 5 { 7 } else { 6 };
        let (reg_ok, shell_ok) = verify_automaton_shells(&next_aut, check_r);
        assert!(reg_ok && shell_ok, "Depth-{} shell/regularity check failed", depth);

        let fg = build_flag_graph(&ctx, &next_aut, Some(&cur_aut), n_threads);
        if depth == 2 {
            assert_eq!((next_aut.n_states, fg.n_flags), (19, 23));
        } else if depth == 3 {
            assert_eq!((next_aut.n_states, fg.n_flags), (169, 220));
        } else if depth == 4 {
            assert_eq!((next_aut.n_states, fg.n_flags), (2197, 2801));
        } else if depth == 5 {
            assert_eq!((next_aut.n_states, fg.n_flags), (34523, 43312));
        }

        // Drop previous automaton BEFORE Perron solver at high depth to minimize peak RAM!
        let self_id_for_warm = next_aut.self_id.clone();
        drop(cur_aut);

        let n_iters = match depth {
            2 | 3 => 2000,
            4 => 1400,
            5 => 1200,
            6 => 1000,
            _ => 700,
        };
        let gap_tol = if depth <= 4 { 1e-10 } else { 1e-7 };
        let q_cert = if depth <= 4 { 100_000_000 } else { 20_000_000 };

        let (sol, cn, cd) = solve_perron_and_cert(
            &fg,
            n_iters,
            gap_tol,
            q_cert,
            n_threads,
            Some((&prev_sol_b, &prev_sol_w, &self_id_for_warm)),
        );

        // At Depth 4, verify exact cold-start 1-thread vs multi-thread parity
        if depth == 4 {
            let (sol_seq, _, _) = solve_perron_and_cert(&fg, 1400, 1e-10, 100_000_000, 1, None);
            d4_parallel_parity_err = (sol.upper - sol_seq.upper).abs();
            assert!(
                d4_parallel_parity_err < 1e-7,
                "D4 parallel vs sequential parity failed: {}",
                d4_parallel_parity_err
            );
        }

        let elapsed_ms = t_d.elapsed().as_secs_f64() * 1000.0;
        let ceil6 = rat_u128_ceil_dec(cn, cd, 6);
        let ceil8 = rat_u128_ceil_dec(cn, cd, 8);
        eprintln!(
            "  D{} ({} states, {} flags): opt={:.8} dual={:.8} gap={:.2e} ({} iters) | exact Q={} <= {} ({}) [{:.1} ms]",
            depth,
            next_aut.n_states,
            fg.n_flags,
            sol.upper,
            sol.dual,
            (sol.upper - sol.dual).max(0.0),
            sol.iters,
            q_cert,
            ceil6,
            ceil8,
            elapsed_ms
        );

        upper_ladder.push(UpperDepthRow {
            depth,
            n_states: next_aut.n_states,
            n_flags: fg.n_flags,
            shell_integrality_ok: shell_ok,
            regularity_24_ok: reg_ok,
            perron_upper: sol.upper,
            perron_dual: sol.dual,
            primal_dual_gap: (sol.upper - sol.dual).max(0.0),
            perron_iters: sol.iters,
            cert_q: q_cert,
            cert_num: cn,
            cert_den: cd,
            cert_ceil_6: ceil6,
            cert_ceil_8: ceil8,
            cert_upper_f64: (cn as f64) / (cd as f64),
            elapsed_ms,
        });

        prev_sol_b = sol.b;
        prev_sol_w = sol.w;
        cur_aut = next_aut;
    }

    let d2_row = &upper_ladder[1];
    let d3_row = &upper_ladder[2];
    let d4_row = &upper_ladder[3];
    let d2_lt_11_5 = !rat_u128_gt(d2_row.cert_num, d2_row.cert_den, 115, 10);
    let d3_le_11_454130 = !rat_u128_gt(d3_row.cert_num, d3_row.cert_den, 11_454_130, 1_000_000);
    let d4_le_11_445654 = !rat_u128_gt(d4_row.cert_num, d4_row.cert_den, 11_445_654, 1_000_000);
    assert!(d2_lt_11_5 && d3_le_11_454130 && d4_le_11_445654);

    // Monotonic upper-bound tightening check
    let mut monotone_upper = true;
    for i in 1..upper_ladder.len() {
        if !rat_u128_gt(
            upper_ladder[i - 1].cert_num,
            upper_ladder[i - 1].cert_den,
            upper_ladder[i].cert_num,
            upper_ladder[i].cert_den,
        ) {
            monotone_upper = false;
        }
    }
    assert!(monotone_upper, "Upper depth ladder was not strictly decreasing");

    // 3. Exact W(F_4)-orbit finite Cayley ball B_R Dirichlet lower bounds & return-walk moments
    let max_ball_r = if is_full { 6 } else { 4 };
    let (ball_rows, cf_inv_shell_ok) = run_finite_ball_dirichlet(&ctx, max_ball_r);
    assert!(cf_inv_shell_ok, "Finite Cayley ball B_R involution/shell/moment check failed");

    let mut monotone_ball = true;
    for i in 1..ball_rows.len() {
        if ball_rows[i].cert_lower_f64 <= ball_rows[i - 1].cert_lower_f64 {
            monotone_ball = false;
        }
    }
    assert!(monotone_ball, "Finite ball B_R Dirichlet lower bounds not strictly increasing");

    // 4. Multi-core Cartier-Foata Markov variational lower bounds + exact zero-sqrt BigUint witness
    let cf_lower = run_cartier_foata_lower(&ctx, is_full, n_threads);

    // 5. Certified bracket & exact 4 y^2 + 5 y - 3 = 0 survivor / exclusion verdict
    let best_up = upper_ladder.last().unwrap();
    let best_up_num_big = BigUint::from_u128(best_up.cert_num);
    let best_up_den_big = BigUint::from_u128(best_up.cert_den);

    // Verify Tier-A concrete lower < Tier-A upper
    let tier_a_valid = cf_lower
        .best_concrete_num
        .mul(&best_up_den_big)
        .cmp_val(&best_up_num_big.mul(&cf_lower.best_concrete_den))
        == std::cmp::Ordering::Less;
    assert!(tier_a_valid, "Lower bound exceeded upper bound!");

    let tier_a_lo_f64 = BigUint::rat_to_f64(&cf_lower.best_concrete_num, &cf_lower.best_concrete_den);
    let tier_a_lo_str = BigUint::rat_floor_dec(&cf_lower.best_concrete_num, &cf_lower.best_concrete_den, 6);
    let tier_b_lo_f64 = cf_lower.best_asymptotic;
    let tier_a_hi_f64 = best_up.cert_upper_f64;
    let tier_a_hi_str = best_up.cert_ceil_6.clone();

    assert!(tier_b_lo_f64 < tier_a_hi_f64, "Asymptotic lower exceeded certified upper!");

    let y_star = (-5.0 + 73.0f64.sqrt()) / 8.0;
    let x_star = 11.0 + y_star;

    // Exact arbitrary-precision sign checks of 4(x - 11)^2 + 5(x - 11) - 3 at bracket endpoints!
    let sign_at_lo_a = quad_survivor_sign_at_rat(&cf_lower.best_concrete_num, &cf_lower.best_concrete_den);
    let sign_at_hi = quad_survivor_sign_at_rat(&best_up_num_big, &best_up_den_big);
    let survives_tier_a = sign_at_lo_a <= 0 && sign_at_hi >= 0;
    let excluded_tier_a = !survives_tier_a;

    // For Tier-B asymptotic lower bound (f64), check exact sign using 10^9 floored rational
    let lo_b_num = BigUint::from_u64((tier_b_lo_f64 * 1e9).floor() as u64);
    let lo_b_den = BigUint::from_u64(1_000_000_000);
    let sign_at_lo_b = quad_survivor_sign_at_rat(&lo_b_num, &lo_b_den);
    let survives_tier_b = sign_at_lo_b <= 0 && sign_at_hi >= 0;
    let excluded_tier_b = !survives_tier_b;

    verify_quad_survivor_verdict_branches();
    let quad_verdict = classify_quad_survivor_verdict(sign_at_hi, sign_at_lo_a, sign_at_lo_b);

    // 6. Exhaustive low-height algebraic number scan (degree <= 4, height <= 25) inside final bracket
    let scan = scan_low_height_algebraics(tier_b_lo_f64, tier_a_hi_f64, 25, n_threads);

    let max_self_check_err = d4_parallel_parity_err
        .max(cf_lower.cf2_grad_max_err)
        .max(cf_lower.cf3_lift_err)
        .max(cf_lower.cf3_grad_max_err);

    let total_ms = total_t0.elapsed().as_secs_f64() * 1000.0;

    // 7. Emit deterministic JSON (clean_zero on every float, no negative zero)
    let mut json = String::with_capacity(16_384);
    json.push_str("{\n");
    json.push_str(&format!("  \"mode\": \"{}\",\n", json_escape(&cli.mode)));
    json.push_str(&format!("  \"threads\": {},\n", n_threads));
    json.push_str(&format!("  \"max_depth_requested\": {},\n", max_depth_req));
    json.push_str(&format!("  \"max_depth_completed\": {},\n", best_up.depth));
    json.push_str(&format!("  \"total_elapsed_ms\": {:.3},\n", clean_zero(total_ms)));

    json.push_str("  \"self_checks\": {\n");
    json.push_str(&format!("    \"n_generators\": {},\n", geom.n_generators));
    json.push_str(&format!("    \"adj_irreflexive_and_symmetric\": {},\n", geom.adj_irreflexive_and_symmetric));
    json.push_str(&format!("    \"commutation_degree_uniform_8\": {},\n", geom.commutation_degree_uniform_8));
    json.push_str(&format!("    \"n_commuting_edges\": {},\n", geom.n_commuting_edges));
    json.push_str(&format!("    \"n_commuting_triangles\": {},\n", geom.n_commuting_triangles));
    json.push_str(&format!("    \"n_commuting_k4\": {},\n", geom.n_commuting_k4));
    json.push_str(&format!("    \"n_nonempty_cliques\": {},\n", geom.n_nonempty_cliques));
    json.push_str(&format!("    \"euclid_orth_degree_uniform_6\": {},\n", geom.euclid_orth_degree_uniform_6));
    json.push_str(&format!("    \"n_euclid_orth_edges\": {},\n", geom.n_euclid_orth_edges));
    json.push_str(&format!("    \"cusp_k222_vertices\": {},\n", geom.cusp_k222_vertices));
    json.push_str(&format!("    \"cusp_k222_edges\": {},\n", geom.cusp_k222_edges));
    json.push_str(&format!("    \"cusp_k222_triangles\": {},\n", geom.cusp_k222_triangles));
    json.push_str(&format!("    \"n_induced_c4\": {},\n", geom.n_induced_c4));
    json.push_str(&format!("    \"n_induced_c5\": {},\n", geom.n_induced_c5));
    json.push_str(&format!("    \"wall_q3_vertices\": {},\n", geom.wall_q3_vertices));
    json.push_str(&format!("    \"wall_q3_edges\": {},\n", geom.wall_q3_edges));
    json.push_str(&format!("    \"wall_q3_triangles\": {},\n", geom.wall_q3_triangles));
    json.push_str(&format!("    \"wf4_order\": {},\n", geom.wf4_order));
    json.push_str(&format!("    \"wf4_preserves_dot4_and_adj\": {},\n", geom.wf4_preserves_dot4_and_adj));
    json.push_str(&format!("    \"cf_involution_and_shell_check_passed\": {},\n", cf_inv_shell_ok));
    json.push_str(&format!("    \"d1_335_over_28_exact_check\": {},\n", d1_335_over_28_ok));
    json.push_str(&format!("    \"d1_opt_matches_ref\": {},\n", d1_opt_matches_ref));
    json.push_str(&format!("    \"d2_lt_11_5_check\": {},\n", d2_lt_11_5));
    json.push_str(&format!("    \"d3_le_11_454130_check\": {},\n", d3_le_11_454130));
    json.push_str(&format!("    \"d4_le_11_445654_check\": {},\n", d4_le_11_445654));
    json.push_str(&format!("    \"d4_parallel_parity_err\": {:.3e},\n", clean_zero(d4_parallel_parity_err)));
    json.push_str(&format!("    \"cf2_grad_max_err\": {:.3e},\n", clean_zero(cf_lower.cf2_grad_max_err)));
    json.push_str(&format!("    \"cf3_lift_err\": {:.3e},\n", clean_zero(cf_lower.cf3_lift_err)));
    json.push_str(&format!("    \"cf3_grad_max_err\": {:.3e},\n", clean_zero(cf_lower.cf3_grad_max_err)));
    json.push_str(&format!("    \"cf3_z4_bruteforce_passed\": {},\n", cf_lower.cf3_z4_bruteforce_passed));
    json.push_str(&format!("    \"max_self_check_err\": {:.3e}\n", clean_zero(max_self_check_err)));
    json.push_str("  },\n");

    json.push_str("  \"upper_depth_ladder\": [\n");
    for (i, r) in upper_ladder.iter().enumerate() {
        let comma = if i + 1 < upper_ladder.len() { "," } else { "" };
        json.push_str(&format!(
            "    {{\"depth\": {}, \"n_states\": {}, \"n_flags\": {}, \"shell_integrality_ok\": {}, \"regularity_24_ok\": {}, \"perron_upper\": {:.10}, \"perron_dual\": {:.10}, \"primal_dual_gap\": {:.3e}, \"perron_iters\": {}, \"cert_q\": {}, \"cert_num\": \"{}\", \"cert_den\": \"{}\", \"cert_ceil_6\": \"{}\", \"cert_ceil_8\": \"{}\", \"cert_upper_f64\": {:.10}, \"elapsed_ms\": {:.3}}}{}\n",
            r.depth,
            r.n_states,
            r.n_flags,
            r.shell_integrality_ok,
            r.regularity_24_ok,
            clean_zero(r.perron_upper),
            clean_zero(r.perron_dual),
            clean_zero(r.primal_dual_gap),
            r.perron_iters,
            r.cert_q,
            r.cert_num,
            r.cert_den,
            r.cert_ceil_6,
            r.cert_ceil_8,
            clean_zero(r.cert_upper_f64),
            clean_zero(r.elapsed_ms),
            comma
        ));
    }
    json.push_str("  ],\n");

    json.push_str("  \"finite_ball_dirichlet_lower\": [\n");
    for (i, b) in ball_rows.iter().enumerate() {
        let comma = if i + 1 < ball_rows.len() { "," } else { "" };
        json.push_str(&format!(
            "    {{\"radius\": {}, \"n_orbits\": {}, \"total_vertices\": {}, \"shell_size\": {}, \"return_walk_a2r\": \"{}\", \"rayleigh_float\": {:.10}, \"cert_num\": \"{}\", \"cert_den\": \"{}\", \"cert_floor_6\": \"{}\", \"cert_lower_f64\": {:.10}}}{}\n",
            b.radius,
            b.n_orbits,
            b.total_vertices,
            b.shell_size,
            b.return_walk_a2r,
            clean_zero(b.rayleigh_float),
            b.cert_num.to_dec_string(),
            b.cert_den.to_dec_string(),
            b.cert_floor_6,
            clean_zero(b.cert_lower_f64),
            comma
        ));
    }
    json.push_str("  ],\n");

    let big2_f6 = BigUint::rat_floor_dec(&cf_lower.big_2step_num, &cf_lower.big_2step_den, 6);
    let big2_f8 = BigUint::rat_floor_dec(&cf_lower.big_2step_num, &cf_lower.big_2step_den, 8);
    let big2_f64 = BigUint::rat_to_f64(&cf_lower.big_2step_num, &cf_lower.big_2step_den);
    let (big3_n_s, big3_d_s, big3_f6, big3_f8, big3_f64) = match (&cf_lower.big_3step_num, &cf_lower.big_3step_den) {
        (Some(n), Some(d)) => (
            format!("\"{}\"", n.to_dec_string()),
            format!("\"{}\"", d.to_dec_string()),
            format!("\"{}\"", BigUint::rat_floor_dec(n, d, 6)),
            format!("\"{}\"", BigUint::rat_floor_dec(n, d, 8)),
            format!("{:.10}", clean_zero(BigUint::rat_to_f64(n, d))),
        ),
        _ => (
            "null".to_string(),
            "null".to_string(),
            "null".to_string(),
            "null".to_string(),
            "null".to_string(),
        ),
    };
    let best_lo_f8 = BigUint::rat_floor_dec(&cf_lower.best_concrete_num, &cf_lower.best_concrete_den, 8);

    json.push_str("  \"cartier_foata_lower\": {\n");
    json.push_str(&format!("    \"n_pair_orbits\": {},\n", cf_lower.n_pair_orbits));
    json.push_str(&format!("    \"n_triple_orbits\": {},\n", cf_lower.n_triple_orbits));
    json.push_str(&format!("    \"n_quad_orbits\": {},\n", cf_lower.n_quad_orbits));
    json.push_str(&format!("    \"rho_1step_57\": {:.10},\n", clean_zero(cf_lower.rho_1step_57)));
    json.push_str(&format!("    \"rho_2step_4440\": {:.10},\n", clean_zero(cf_lower.rho_2step_4440)));
    json.push_str(&format!("    \"rho_3step_v4440\": {:.10},\n", clean_zero(cf_lower.rho_3step_v4440)));
    json.push_str(&format!("    \"rho_3step_vquad\": {:.10},\n", clean_zero(cf_lower.rho_3step_vquad)));
    json.push_str(&format!("    \"big_2step_num\": \"{}\",\n", cf_lower.big_2step_num.to_dec_string()));
    json.push_str(&format!("    \"big_2step_den\": \"{}\",\n", cf_lower.big_2step_den.to_dec_string()));
    json.push_str(&format!("    \"big_2step_floor_6\": \"{}\",\n", big2_f6));
    json.push_str(&format!("    \"big_2step_floor_8\": \"{}\",\n", big2_f8));
    json.push_str(&format!("    \"big_2step_f64\": {:.10},\n", clean_zero(big2_f64)));
    json.push_str(&format!("    \"big_3step_num\": {},\n", big3_n_s));
    json.push_str(&format!("    \"big_3step_den\": {},\n", big3_d_s));
    json.push_str(&format!("    \"big_3step_floor_6\": {},\n", big3_f6));
    json.push_str(&format!("    \"big_3step_floor_8\": {},\n", big3_f8));
    json.push_str(&format!("    \"big_3step_f64\": {},\n", big3_f64));
    json.push_str(&format!("    \"best_concrete_lower_num\": \"{}\",\n", cf_lower.best_concrete_num.to_dec_string()));
    json.push_str(&format!("    \"best_concrete_lower_den\": \"{}\",\n", cf_lower.best_concrete_den.to_dec_string()));
    json.push_str(&format!("    \"best_concrete_lower_floor_6\": \"{}\",\n", tier_a_lo_str));
    json.push_str(&format!("    \"best_concrete_lower_floor_8\": \"{}\",\n", best_lo_f8));
    json.push_str(&format!("    \"best_concrete_lower_f64\": {:.10},\n", clean_zero(tier_a_lo_f64)));
    json.push_str(&format!("    \"best_asymptotic_lower_f64\": {:.10}\n", clean_zero(tier_b_lo_f64)));
    json.push_str("  },\n");

    let tier_a_width = tier_a_hi_f64 - tier_a_lo_f64;
    let tier_b_width = tier_a_hi_f64 - tier_b_lo_f64;
    let rho24_lo = tier_a_lo_f64 / 24.0;
    let rho24_hi = tier_a_hi_f64 / 24.0;
    let gap_lo = 1.0 - rho24_hi;
    let gap_hi = 1.0 - rho24_lo;

    json.push_str("  \"certified_bracket\": {\n");
    json.push_str(&format!("    \"tier_a_concrete_lower_f64\": {:.10},\n", clean_zero(tier_a_lo_f64)));
    json.push_str(&format!("    \"tier_a_concrete_lower_str\": \"{}\",\n", tier_a_lo_str));
    json.push_str(&format!("    \"tier_b_asymptotic_lower_f64\": {:.10},\n", clean_zero(tier_b_lo_f64)));
    json.push_str(&format!("    \"tier_a_upper_f64\": {:.10},\n", clean_zero(tier_a_hi_f64)));
    json.push_str(&format!("    \"tier_a_upper_str\": \"{}\",\n", tier_a_hi_str));
    json.push_str(&format!("    \"tier_a_width\": {:.10},\n", clean_zero(tier_a_width)));
    json.push_str(&format!("    \"tier_b_width\": {:.10},\n", clean_zero(tier_b_width)));
    json.push_str(&format!("    \"rho_over_24_lower\": {:.10},\n", clean_zero(rho24_lo)));
    json.push_str(&format!("    \"rho_over_24_upper\": {:.10},\n", clean_zero(rho24_hi)));
    json.push_str(&format!("    \"spectral_gap_lower\": {:.10},\n", clean_zero(gap_lo)));
    json.push_str(&format!("    \"spectral_gap_upper\": {:.10},\n", clean_zero(gap_hi)));
    json.push_str(&format!("    \"monotone_tightening_verified\": {}\n", monotone_upper && monotone_ball));
    json.push_str("  },\n");

    json.push_str("  \"quadratic_survivor_4y2_5y_m3\": {\n");
    json.push_str("    \"equation\": \"4 y^2 + 5 y - 3 = 0 (y = rho - 11)\",\n");
    json.push_str("    \"discriminant\": 73,\n");
    json.push_str(&format!("    \"y_star\": {:.15},\n", clean_zero(y_star)));
    json.push_str(&format!("    \"x_star\": {:.15},\n", clean_zero(x_star)));
    json.push_str(&format!("    \"survives_tier_a_bracket\": {},\n", survives_tier_a));
    json.push_str(&format!("    \"survives_tier_b_bracket\": {},\n", survives_tier_b));
    json.push_str(&format!("    \"excluded_by_tier_a\": {},\n", excluded_tier_a));
    json.push_str(&format!("    \"excluded_by_tier_b\": {},\n", excluded_tier_b));
    json.push_str(&format!("    \"margin_above_tier_a_lower\": {:.10},\n", clean_zero(x_star - tier_a_lo_f64)));
    json.push_str(&format!("    \"margin_above_tier_b_lower\": {:.10},\n", clean_zero(x_star - tier_b_lo_f64)));
    json.push_str(&format!("    \"margin_below_upper\": {:.10},\n", clean_zero(tier_a_hi_f64 - x_star)));
    json.push_str(&format!("    \"verdict\": \"{}\"\n", quad_verdict));
    json.push_str("  },\n");

    json.push_str("  \"algebraic_scan\": {\n");
    json.push_str("    \"max_degree\": 4,\n");
    json.push_str("    \"max_height\": 25,\n");
    json.push_str("    \"shifted_y_eq_x_minus_11\": {\n");
    json.push_str("      \"bracket_used\": \"tier_b\",\n");
    json.push_str(&format!("      \"bracket_lo\": {:.10},\n", clean_zero(tier_b_lo_f64)));
    json.push_str(&format!("      \"bracket_hi\": {:.10},\n", clean_zero(tier_a_hi_f64)));
    json.push_str(&format!(
        "      \"counts_by_degree\": {{\"deg1\": {}, \"deg2\": {}, \"deg3\": {}, \"deg4\": {}}},\n",
        scan.counts_by_deg[1], scan.counts_by_deg[2], scan.counts_by_deg[3], scan.counts_by_deg[4]
    ));
    json.push_str(&format!(
        "      \"counts_h_le_5_by_degree\": {{\"deg1\": {}, \"deg2\": {}, \"deg3\": {}, \"deg4\": {}}},\n",
        scan.counts_h_le_5_by_deg[1],
        scan.counts_h_le_5_by_deg[2],
        scan.counts_h_le_5_by_deg[3],
        scan.counts_h_le_5_by_deg[4]
    ));
    json.push_str("      \"lowest_height_survivors\": [\n");
    for (i, h) in scan.lowest_height_hits.iter().enumerate() {
        let comma = if i + 1 < scan.lowest_height_hits.len() { "," } else { "" };
        let c_str = h
            .coeffs
            .iter()
            .map(|c| c.to_string())
            .collect::<Vec<_>>()
            .join(", ");
        json.push_str(&format!(
            "        {{\"degree\": {}, \"height\": {}, \"coeffs\": [{}], \"root_x\": {:.12}}}{}\n",
            h.degree,
            h.height,
            c_str,
            clean_zero(h.root_x),
            comma
        ));
    }
    json.push_str("      ]\n");
    json.push_str("    }\n");
    json.push_str("  },\n");

    json.push_str("  \"epistemic_verdict\": {\n");
    json.push_str(&format!(
        "    \"tier_a_certified\": \"Exact-arithmetic Rust (outside Lean kernel) zero-float rational Nagnibeda-Schur upper certificate at Depth {} (<= {}; distinct from the Depth-3 Lean-kernel certificate <= 1004723003981/87717000000) and exact zero-sqrt finite-support Rayleigh-Ritz lower certificate (>= {}), plus exact finite-ball Dirichlet lower bounds on B_1..B_{} and exact Steinberg shell / return-walk moment verification.\",\n",
        best_up.depth, tier_a_hi_str, tier_a_lo_str, max_ball_r
    ));
    json.push_str(&format!(
        "    \"tier_b_variational\": \"Asymptotic multi-step Cartier-Foata Markov Rayleigh-Ritz lower bound (>= {:.6}, width {:.6}) and exhaustive degree <= 4 height <= 25 algebraic number scan inside the bracket.\",\n",
        clean_zero(tier_b_lo_f64),
        clean_zero(tier_b_width)
    ));
    json.push_str(
        "    \"tier_c_transcendence_boundary\": \"Finite-depth rational brackets [L, U] with L < U can unconditionally refute specific algebraic candidates lying outside [L, U], but cannot by themselves prove equality to a surviving algebraic root or prove algebraicity/transcendence of rho({3,4,3,4}) without an independent analytic closed-form invariant.\"\n",
    );
    json.push_str("  }\n");
    json.push_str("}\n");

    if let Some(ref path) = out_path_or_none(&cli.out_path) {
        if let Some(parent) = std::path::Path::new(path).parent() {
            if !parent.as_os_str().is_empty() {
                let _ = std::fs::create_dir_all(parent);
            }
        }
        let mut f = File::create(path).expect("failed to create --out file");
        f.write_all(json.as_bytes())
            .expect("failed to write --out file");
    }
    println!("{}", json);
}

fn out_path_or_none(p: &Option<String>) -> Option<String> {
    p.clone()
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn quad_survivor_verdicts_and_exact_rationals() {
        verify_quad_survivor_verdict_branches();
        assert_eq!(gcd_u64(48, 18), 6);
        assert_eq!(gcd_u128(1001, 143), 143);
        assert!(rat_u128_gt(13, 21, 12, 21));
        assert!(!rat_u128_gt(12, 21, 13, 21));
    }

    #[test]
    fn gamma24_context_and_depth1_automaton_shells() {
        let (ctx, checks) = build_gamma24_context();
        assert_eq!(checks.wf4_order, 1152);
        assert!(checks.wf4_preserves_dot4_and_adj);
        let aut = build_depth1_automaton(&ctx);
        let (shell_ok, growth_ok) = verify_automaton_shells(&aut, 4);
        assert!(shell_ok && growth_ok);
    }
}
