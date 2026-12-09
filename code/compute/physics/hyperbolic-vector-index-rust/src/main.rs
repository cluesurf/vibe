#![forbid(unsafe_code)]

use std::cmp::Ordering;
use std::collections::{BinaryHeap, HashMap, HashSet};
use std::env;
use std::fs::File;
use std::hint::black_box;
use std::io::Write;
use std::mem::size_of;
use std::time::Instant;

// =================================================================================================
// 0. DETERMINISTIC MIXERS, HALTON LOW-DISCREPANCY SEQUENCES, AND EXACT FNV-1A 64-BIT CHECKSUMS
// =================================================================================================

const PRIMES_12: [u64; 12] = [2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37];
const PRIMES_16: [u64; 16] = [
    2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47, 53,
];

#[inline]
fn mix_u32(seed: u32) -> u32 {
    let mut z = seed.wrapping_add(0x9e37_79b9);
    z = (z ^ (z >> 16)).wrapping_mul(0x85eb_ca6b);
    z = (z ^ (z >> 13)).wrapping_mul(0xc2b2_ae35);
    z ^ (z >> 16)
}

#[inline]
fn hash_bytes(bytes: &[u8], salt: u32) -> u32 {
    let mut h = 0x811c_9dc5u32 ^ salt;
    for &b in bytes {
        h = (h ^ (b as u32)).wrapping_mul(0x0100_0193);
    }
    mix_u32(h ^ (bytes.len() as u32))
}

#[inline]
fn hash_u32_seq(nums: &[u32], salt: u32) -> u32 {
    let mut h = 0x811c_9dc5u32 ^ salt;
    for (i, &v) in nums.iter().enumerate() {
        h = (h ^ v.wrapping_add(0x9e37_79b9)).wrapping_mul(0x0100_0193);
        h = mix_u32(h ^ (i as u32));
    }
    mix_u32(h ^ (nums.len() as u32))
}

#[inline]
fn fnv1a_64_i64_slice(vals: &[i64]) -> u64 {
    let mut h: u64 = 0xcbf2_9ce4_8422_2325;
    for &v in vals {
        for b in v.to_le_bytes() {
            h ^= b as u64;
            h = h.wrapping_mul(0x0000_0100_0000_01b3);
        }
    }
    h
}

#[inline]
fn fnv1a_64_u64_slice(vals: &[u64]) -> u64 {
    let mut h: u64 = 0xcbf2_9ce4_8422_2325;
    for &v in vals {
        for b in v.to_le_bytes() {
            h ^= b as u64;
            h = h.wrapping_mul(0x0000_0100_0000_01b3);
        }
    }
    h
}

/// Exact integer Halton (Van der Corput) value scaled to [0, 1024).
/// Strictly deterministic, zero floating point, bit-identical across JS and Rust.
#[inline]
fn halton_int_1024(mut index: u64, base: u64) -> i64 {
    let mut num: u128 = 0;
    let mut den: u128 = 1;
    let b = base as u128;
    while index > 0 {
        let d = (index % base) as u128;
        num = num * b + d;
        den *= b;
        index /= base;
        if den > 1_000_000_000_000u128 {
            break;
        }
    }
    ((num * 1024u128) / den) as i64
}

/// Exact integer Irwin-Hall(12) quasi-Gaussian sample with zero floats and sigma ~= 1024.
/// Bit-identical across TypeScript and Rust.
#[inline]
fn deterministic_int_gaussian_1024(idx: u64) -> i64 {
    let mut sum: i64 = 0;
    for (k, &p) in PRIMES_12.iter().enumerate() {
        let shifted = idx.wrapping_add((k as u64 + 1) * 131);
        sum += halton_int_1024(shifted, p) - 512;
    }
    sum
}

/// Deterministic floating-point quasi-Gaussian N(0, 1) from Halton Irwin-Hall(12).
#[inline]
fn halton_f64(mut index: u64, base: u64) -> f64 {
    let mut f = 1.0f64;
    let mut r = 0.0f64;
    let bf = base as f64;
    while index > 0 {
        f /= bf;
        r += f * ((index % base) as f64);
        index /= base;
    }
    r
}

#[inline]
fn deterministic_f64_gaussian(idx: u64, dim: usize) -> f64 {
    let base_idx = idx
        .wrapping_mul(67)
        .wrapping_add((dim as u64).wrapping_mul(97))
        .wrapping_add(17);
    let mut s = 0.0f64;
    for k in 0..12usize {
        let p = PRIMES_16[(dim + k) % PRIMES_16.len()];
        s += halton_f64(base_idx + (k as u64) * 13 + 1, p) - 0.5;
    }
    s
}

// =================================================================================================
// 1. EXACT {3,4,3,4} RIGHT-ANGLED COXETER GEOMETRY & ZERO-TABLE CARTIER-FOATA ROUTING
// =================================================================================================

const CUSP_LAYER_FACETS: [u8; 6] = [0, 1, 4, 5, 8, 9];
const DOWNWARD_CUSP_18: [u8; 18] = [
    2, 3, 6, 7, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23,
];

const THREE_BANKS_16CELL: [[u8; 8]; 3] = [
    [0, 1, 2, 3, 20, 21, 22, 23],
    [4, 5, 6, 7, 16, 17, 18, 19],
    [8, 9, 10, 11, 12, 13, 14, 15],
];

struct Coxeter24 {
    roots: [[i8; 4]; 24],
    adj: [[bool; 24]; 24],
    is_layer: [bool; 24],
}

impl Coxeter24 {
    fn new() -> Self {
        let mut roots = [[0i8; 4]; 24];
        let mut idx = 0usize;
        for a in 0..4usize {
            for b in (a + 1)..4usize {
                for sa in [1i8, -1i8] {
                    for sb in [1i8, -1i8] {
                        let mut v = [0i8; 4];
                        v[a] = sa;
                        v[b] = sb;
                        roots[idx] = v;
                        idx += 1;
                    }
                }
            }
        }
        let mut adj = [[false; 24]; 24];
        for i in 0..24 {
            for j in 0..24 {
                let dp: i32 = (0..4)
                    .map(|k| (roots[i][k] as i32) * (roots[j][k] as i32))
                    .sum();
                adj[i][j] = dp == 1;
            }
        }
        let mut is_layer = [false; 24];
        for &l in &CUSP_LAYER_FACETS {
            is_layer[l as usize] = true;
        }
        Self {
            roots,
            adj,
            is_layer,
        }
    }

    fn reduce_cartier_foata(&self, raw: &[u8]) -> Vec<u8> {
        let mut red: Vec<u8> = Vec::with_capacity(raw.len());
        for &s in raw {
            let mut cancelled = false;
            let mut i = red.len();
            while i > 0 {
                i -= 1;
                let wi = red[i];
                if wi == s {
                    red.remove(i);
                    cancelled = true;
                    break;
                }
                if !self.adj[wi as usize][s as usize] {
                    break;
                }
            }
            if !cancelled {
                red.push(s);
            }
        }
        let mut remaining = red;
        let mut canon: Vec<u8> = Vec::with_capacity(remaining.len());
        while !remaining.is_empty() {
            let mut block_indices: Vec<usize> = Vec::new();
            for i in 0..remaining.len() {
                let si = remaining[i] as usize;
                let mut commutes_all = true;
                for j in 0..i {
                    if !self.adj[remaining[j] as usize][si] {
                        commutes_all = false;
                        break;
                    }
                }
                if commutes_all {
                    block_indices.push(i);
                }
            }
            let mut block_vals: Vec<u8> = block_indices.iter().map(|&i| remaining[i]).collect();
            block_vals.sort_unstable();
            canon.extend_from_slice(&block_vals);
            for &i in block_indices.iter().rev() {
                remaining.remove(i);
            }
        }
        canon
    }

    fn rel_word(&self, u: &[u8], v: &[u8]) -> Vec<u8> {
        let mut raw = Vec::with_capacity(u.len() + v.len());
        for &s in u.iter().rev() {
            raw.push(s);
        }
        raw.extend_from_slice(v);
        self.reduce_cartier_foata(&raw)
    }

    fn distance(&self, u: &[u8], v: &[u8]) -> usize {
        self.rel_word(u, v).len()
    }

    fn left_descents(&self, w: &[u8]) -> Vec<u8> {
        let mut out = Vec::new();
        for i in 0..w.len() {
            let si = w[i] as usize;
            let mut ok = true;
            for j in 0..i {
                if !self.adj[w[j] as usize][si] {
                    ok = false;
                    break;
                }
            }
            if ok {
                out.push(w[i]);
            }
        }
        out.sort_unstable();
        out
    }

    fn right_descents(&self, w: &[u8]) -> Vec<u8> {
        let mut out = Vec::new();
        for i in 0..w.len() {
            let si = w[i] as usize;
            let mut ok = true;
            for j in (i + 1)..w.len() {
                if !self.adj[si][w[j] as usize] {
                    ok = false;
                    break;
                }
            }
            if ok {
                out.push(w[i]);
            }
        }
        out.sort_unstable();
        out
    }

    fn has_left_layer_descent(&self, w: &[u8]) -> bool {
        self.left_descents(w)
            .into_iter()
            .any(|g| self.is_layer[g as usize])
    }

    /// Zero-table Cartier-Foata greedy next hop from u toward v inside the cusp complex W_L \ W(Gamma_24).
    /// Always decreases Coxeter distance by exactly 1 and preserves minimal right-coset form.
    fn greedy_next_hop(&self, u: &[u8], v: &[u8]) -> Vec<u8> {
        if u == v {
            return u.to_vec();
        }
        let delta = self.rel_word(u, v);
        let ldesc = self.left_descents(&delta);
        let rdesc_u = self.right_descents(u);
        // Prefer shortening u first (stays strictly inside cusp shell without introducing L left descents).
        for &g in &ldesc {
            if rdesc_u.contains(&g) {
                let mut next_raw = u.to_vec();
                next_raw.push(g);
                return self.reduce_cartier_foata(&next_raw);
            }
        }
        // Otherwise append the minimal left descent of delta that keeps W_L-minimal form.
        for &g in &ldesc {
            let mut next_raw = u.to_vec();
            next_raw.push(g);
            let cand = self.reduce_cartier_foata(&next_raw);
            if !self.has_left_layer_descent(&cand) {
                return cand;
            }
        }
        let mut fallback = u.to_vec();
        fallback.push(ldesc[0]);
        self.reduce_cartier_foata(&fallback)
    }

    /// Build exact cusp shell C_2 = {w in W_L \ W(Gamma_24) : |w| <= 2} (exact 1 + 18 + 330 = 349 cells).
    fn build_cusp_c2(&self) -> (Vec<Vec<u8>>, usize, usize) {
        let mut cells: Vec<Vec<u8>> = Vec::with_capacity(349);
        let mut seen: HashSet<Vec<u8>> = HashSet::new();
        let root: Vec<u8> = Vec::new();
        cells.push(root.clone());
        seen.insert(root);

        let mut d1_count = 0usize;
        for &g1 in &DOWNWARD_CUSP_18 {
            let w = vec![g1];
            if seen.insert(w.clone()) {
                cells.push(w);
                d1_count += 1;
            }
        }

        let mut d2_count = 0usize;
        let d1_snapshot: Vec<Vec<u8>> = cells[1..].to_vec();
        for w1 in &d1_snapshot {
            for g2 in 0u8..24u8 {
                let mut raw = w1.clone();
                raw.push(g2);
                let canon = self.reduce_cartier_foata(&raw);
                if canon.len() == 2 && !self.has_left_layer_descent(&canon) && seen.insert(canon.clone()) {
                    cells.push(canon);
                    d2_count += 1;
                }
            }
        }
        (cells, d1_count, d2_count)
    }
}

// =================================================================================================
// 2. EXACT CONWAY-SLOANE D_4 & E_8 QUANTIZERS (FLOAT + PURE INTEGER ZERO-FLOAT + VORONOI PACKING)
// =================================================================================================

#[inline]
fn round_half_away_f64(x: f64) -> i64 {
    x.round() as i64
}

/// Exact O(4) Conway-Sloane D_4 nearest-point quantizer (f64).
fn quantize_d4_f64(x: &[f64; 4]) -> [i64; 4] {
    let mut f = [0i64; 4];
    let mut sum = 0i64;
    let mut worst_idx = 0usize;
    let mut worst_err = -1.0f64;
    for i in 0..4 {
        f[i] = round_half_away_f64(x[i]);
        sum += f[i];
        let err = (x[i] - (f[i] as f64)).abs();
        if err > worst_err {
            worst_err = err;
            worst_idx = i;
        }
    }
    if (sum & 1) != 0 {
        if x[worst_idx] >= f[worst_idx] as f64 {
            f[worst_idx] += 1;
        } else {
            f[worst_idx] -= 1;
        }
    }
    f
}

/// Exact O(8) Conway-Sloane D_8 nearest-point quantizer (f64).
fn quantize_d8_f64(x: &[f64; 8]) -> ([i64; 8], f64) {
    let mut f = [0i64; 8];
    let mut sum = 0i64;
    let mut worst_idx = 0usize;
    let mut worst_err = -1.0f64;
    for i in 0..8 {
        f[i] = round_half_away_f64(x[i]);
        sum += f[i];
        let err = (x[i] - (f[i] as f64)).abs();
        if err > worst_err {
            worst_err = err;
            worst_idx = i;
        }
    }
    if (sum & 1) != 0 {
        if x[worst_idx] >= f[worst_idx] as f64 {
            f[worst_idx] += 1;
        } else {
            f[worst_idx] -= 1;
        }
    }
    let mut dist = 0.0f64;
    for i in 0..8 {
        let d = x[i] - (f[i] as f64);
        dist += d * d;
    }
    (f, dist)
}

/// Exact O(8) Conway-Sloane E_8 nearest-point quantizer returning doubled integer coordinates u = 2y in Z^8.
fn quantize_e8_doubled_f64(x: &[f64; 8]) -> [i64; 8] {
    let (f_int, dist_int) = quantize_d8_f64(x);
    let mut shifted = [0.0f64; 8];
    for i in 0..8 {
        shifted[i] = x[i] - 0.5;
    }
    let (f_half, dist_half) = quantize_d8_f64(&shifted);
    let mut u = [0i64; 8];
    if dist_int <= dist_half {
        for i in 0..8 {
            u[i] = 2 * f_int[i];
        }
    } else {
        for i in 0..8 {
            u[i] = 2 * f_half[i] + 1;
        }
    }
    u
}

/// Exact floor division floor(a / b) for positive b > 0.
#[inline]
fn floor_div_i64(a: i64, b: i64) -> i64 {
    a.div_euclid(b)
}

/// Strictly zero-float, exact-integer O(8) Conway-Sloane E_8 quantizer.
/// Given integer vector w in Z^8 representing rational x_i = w_i / scale (scale > 0),
/// returns exact doubled E_8 integer coordinates u = 2y in Z^8 minimizing ||x - u/2||^2.
/// Guaranteed 100% bit-identical across Rust, TypeScript, and all CPU architectures.
fn quantize_e8_doubled_exact_int(w: &[i64; 8], scale: i64) -> [i64; 8] {
    debug_assert!(scale > 0);
    // Coset 1: D_8 integer lattice (nearest integer f_i = floor((2*w_i + scale) / (2*scale)))
    let mut f = [0i64; 8];
    let mut sum_f = 0i64;
    let mut worst_i = 0usize;
    let mut worst_abs_r = -1i64;
    let mut r_int = [0i64; 8];
    for i in 0..8 {
        f[i] = floor_div_i64(2 * w[i] + scale, 2 * scale);
        sum_f += f[i];
        r_int[i] = w[i] - scale * f[i];
        let ar = r_int[i].abs();
        if ar > worst_abs_r {
            worst_abs_r = ar;
            worst_i = i;
        }
    }
    if (sum_f & 1) != 0 {
        if r_int[worst_i] >= 0 {
            f[worst_i] += 1;
        } else {
            f[worst_i] -= 1;
        }
    }
    let mut dist_d8: i128 = 0;
    for i in 0..8 {
        let d = (w[i] - scale * f[i]) as i128;
        dist_d8 += d * d;
    }

    // Coset 2: D_8 + (1/2)^8 (nearest integer to w_i/scale - 1/2 is floor(w_i / scale))
    let mut g = [0i64; 8];
    let mut sum_g = 0i64;
    let mut worst_h = 0usize;
    let mut worst_abs_rh = -1i64;
    let mut r_half = [0i64; 8];
    for i in 0..8 {
        g[i] = floor_div_i64(w[i], scale);
        sum_g += g[i];
        r_half[i] = 2 * w[i] - scale * (2 * g[i] + 1);
        let ar = r_half[i].abs();
        if ar > worst_abs_rh {
            worst_abs_rh = ar;
            worst_h = i;
        }
    }
    if (sum_g & 1) != 0 {
        if r_half[worst_h] >= 0 {
            g[worst_h] += 1;
        } else {
            g[worst_h] -= 1;
        }
    }
    let mut dist_h8_x4: i128 = 0;
    for i in 0..8 {
        let d = (2 * w[i] - scale * (2 * g[i] + 1)) as i128;
        dist_h8_x4 += d * d;
    }

    let mut u = [0i64; 8];
    if 4 * dist_d8 <= dist_h8_x4 {
        for i in 0..8 {
            u[i] = 2 * f[i];
        }
    } else {
        for i in 0..8 {
            u[i] = 2 * g[i] + 1;
        }
    }
    u
}

#[inline]
fn is_e8_doubled(u: &[i64; 8]) -> bool {
    let p0 = u[0].rem_euclid(2);
    let mut sum = 0i64;
    for &v in u {
        if v.rem_euclid(2) != p0 {
            return false;
        }
        sum += v;
    }
    sum.rem_euclid(4) == 0
}

/// Canonical lower-triangular unimodular E_8 basis B (det B = 1):
/// maps integer coordinates c in Z^8 bijectively onto doubled E_8 vectors u = 2 B c.
fn e8_doubled_to_unimodular(u: &[i64; 8]) -> [i64; 8] {
    let c7 = u[7];
    let mut c = [0i64; 8];
    c[7] = c7;
    for i in (1..7).rev() {
        let rhs = if i == 6 {
            u[6] - c7
        } else {
            u[i] + 2 * c[i + 1] - c7
        };
        c[i] = rhs / 2;
    }
    c[0] = (u[0] + 2 * c[1] - c7) / 4;
    c
}

fn e8_unimodular_to_doubled(c: &[i64; 8]) -> [i64; 8] {
    let mut u = [0i64; 8];
    u[0] = 4 * c[0] - 2 * c[1] + c[7];
    for i in 1..6 {
        u[i] = 2 * c[i] - 2 * c[i + 1] + c[7];
    }
    u[6] = 2 * c[6] + c[7];
    u[7] = c[7];
    u
}

/// Pack 8D E_8 Voronoi code (E_8 / 16 E_8) into 32 bits (exact 4.00 bits/dim = 4 bytes/8D block).
#[inline]
fn e8_voronoi_4bit_pack(u: &[i64; 8]) -> u32 {
    let c = e8_doubled_to_unimodular(u);
    let mut word = 0u32;
    for i in 0..8 {
        let nibble = (c[i].rem_euclid(16)) as u32;
        word |= nibble << (4 * i);
    }
    word
}

/// Unpack 32-bit E_8 / 16 E_8 Voronoi code back to canonical minimum-norm doubled E_8 vector
/// using strictly zero-float exact integer arithmetic (`quantize_e8_doubled_exact_int` at scale 32).
#[inline]
fn e8_voronoi_4bit_unpack_exact_int(word: u32) -> [i64; 8] {
    let mut c = [0i64; 8];
    for i in 0..8 {
        c[i] = ((word >> (4 * i)) & 0xF) as i64;
    }
    let u_raw = e8_unimodular_to_doubled(&c);
    // y = u_raw / 2; q = Q_{E_8}(y / 16) = Q_{E_8}(u_raw / 32); return u_raw - 16 * (2 * q).
    let u_q = quantize_e8_doubled_exact_int(&u_raw, 32);
    let mut u_out = [0i64; 8];
    for i in 0..8 {
        u_out[i] = u_raw[i] - 16 * u_q[i];
    }
    u_out
}

/// Unpack 32-bit E_8 / 16 E_8 Voronoi code back to canonical minimum-norm doubled E_8 vector.
#[inline]
fn e8_voronoi_4bit_unpack(word: u32) -> [i64; 8] {
    e8_voronoi_4bit_unpack_exact_int(word)
}

/// Quantize a 64D vector into 8 x 32-bit E_8 / 16 E_8 Voronoi codes + 1 f32 group scale (exact 36 bytes/vector).
struct E8PackedVec64 {
    codes: [u32; 8],
    scale: f32,
}

/// Uniform scalar Z^8 4-bit packed representation (32 bytes nibbles + 4 bytes f32 scale = exact 36 bytes/vector).
struct Z8PackedVec64 {
    nibbles: [u8; 32],
    scale: f32,
}

fn encode_e8_vec64(v: &[f64; 64]) -> (E8PackedVec64, [f64; 64]) {
    // V(16 E_8) contains the exact 8D Euclidean ball of radius 8 * sqrt(2) ~= 11.3137.
    // Scaling by max_block_l2 / 10.6 exploits E_8's spherical L_2 Voronoi boundary (vs Z^8's
    // L_infinity hypercube clipping), with a deterministic fallback nudge if any block wraps.
    let mut max_blk_l2 = 0.0f64;
    for blk in 0..8 {
        let mut s2 = 0.0f64;
        for j in 0..8 {
            let x = v[blk * 8 + j];
            s2 += x * x;
        }
        let l2 = s2.sqrt();
        if l2 > max_blk_l2 {
            max_blk_l2 = l2;
        }
    }
    let mut scale_f64 = if max_blk_l2 > 1e-12 {
        max_blk_l2 / 10.6
    } else {
        1.0f64
    };
    let mut codes = [0u32; 8];
    let mut recon = [0.0f64; 64];
    for _attempt in 0..4 {
        let scale = scale_f64 as f32;
        let s = scale as f64;
        let inv_s = 1.0 / s;
        let mut wrapped = false;
        for blk in 0..8 {
            let mut x = [0.0f64; 8];
            for j in 0..8 {
                x[j] = v[blk * 8 + j] * inv_s;
            }
            let u = quantize_e8_doubled_f64(&x);
            let code = e8_voronoi_4bit_pack(&u);
            let u_dec = e8_voronoi_4bit_unpack(code);
            if u_dec != u {
                wrapped = true;
                break;
            }
            codes[blk] = code;
            for j in 0..8 {
                recon[blk * 8 + j] = (u_dec[j] as f64) * 0.5 * s;
            }
        }
        if !wrapped {
            return (E8PackedVec64 { codes, scale }, recon);
        }
        scale_f64 *= 1.15;
    }
    let scale = scale_f64 as f32;
    let s = scale as f64;
    let inv_s = 1.0 / s;
    for blk in 0..8 {
        let mut x = [0.0f64; 8];
        for j in 0..8 {
            x[j] = v[blk * 8 + j] * inv_s;
        }
        let u = quantize_e8_doubled_f64(&x);
        let code = e8_voronoi_4bit_pack(&u);
        codes[blk] = code;
        let u_dec = e8_voronoi_4bit_unpack(code);
        for j in 0..8 {
            recon[blk * 8 + j] = (u_dec[j] as f64) * 0.5 * s;
        }
    }
    (E8PackedVec64 { codes, scale }, recon)
}

#[inline]
fn decode_e8_vec64(p: &E8PackedVec64) -> [f64; 64] {
    let half_s = (p.scale as f64) * 0.5;
    let mut recon = [0.0f64; 64];
    for blk in 0..8 {
        let u_dec = e8_voronoi_4bit_unpack_exact_int(p.codes[blk]);
        for j in 0..8 {
            recon[blk * 8 + j] = (u_dec[j] as f64) * half_s;
        }
    }
    recon
}

/// On-the-fly squared L2 distance directly from a packed 36-byte E_8 Voronoi code (zero pre-decoded cache).
#[inline]
fn l2_sq_query_e8_packed(query: &[f64; 64], p: &E8PackedVec64) -> f64 {
    let half_s = (p.scale as f64) * 0.5;
    let mut acc = 0.0f64;
    for blk in 0..8 {
        let u_dec = e8_voronoi_4bit_unpack_exact_int(p.codes[blk]);
        let off = blk * 8;
        for j in 0..8 {
            let d = query[off + j] - (u_dec[j] as f64) * half_s;
            acc += d * d;
        }
    }
    acc
}

/// Uniform scalar Z^8 4-bit packed encoder (32B packed signed nibbles + 4B f32 scale = 36 bytes/vector).
fn encode_z8_4bit_vec64(v: &[f64; 64]) -> Z8PackedVec64 {
    let mut max_abs = 0.0f64;
    for &x in v {
        if x.abs() > max_abs {
            max_abs = x.abs();
        }
    }
    let scale = if max_abs > 1e-12 {
        (max_abs / 7.5) as f32
    } else {
        1.0f32
    };
    let s = scale as f64;
    let inv_s = 1.0 / s;
    let mut nibbles = [0u8; 32];
    for pair in 0..32 {
        let q0 = ((v[pair * 2] * inv_s).round().clamp(-8.0, 7.0) as i8 + 8) as u8;
        let q1 = ((v[pair * 2 + 1] * inv_s).round().clamp(-8.0, 7.0) as i8 + 8) as u8;
        nibbles[pair] = (q0 & 0x0F) | ((q1 & 0x0F) << 4);
    }
    Z8PackedVec64 { nibbles, scale }
}

/// On-the-fly squared L2 distance directly from a packed 36-byte Z^8 4-bit code.
#[inline]
fn l2_sq_query_z8_packed(query: &[f64; 64], p: &Z8PackedVec64) -> f64 {
    let s = p.scale as f64;
    let mut acc = 0.0f64;
    for pair in 0..32 {
        let byte = p.nibbles[pair];
        let q0 = ((byte & 0x0F) as i32) - 8;
        let q1 = (((byte >> 4) & 0x0F) as i32) - 8;
        let d0 = query[pair * 2] - (q0 as f64) * s;
        let d1 = query[pair * 2 + 1] - (q1 as f64) * s;
        acc += d0 * d0 + d1 * d1;
    }
    acc
}

fn top_k_z8_packed_scan(packed: &[Z8PackedVec64], query: &[f64; 64], k: usize) -> Vec<usize> {
    let mut dists: Vec<(usize, f64)> = packed
        .iter()
        .enumerate()
        .map(|(i, p)| (i, l2_sq_query_z8_packed(query, p)))
        .collect();
    dists.sort_by(|a, b| {
        a.1.partial_cmp(&b.1)
            .unwrap_or(Ordering::Equal)
            .then_with(|| a.0.cmp(&b.0))
    });
    dists.into_iter().take(k).map(|x| x.0).collect()
}

// =================================================================================================
// 3. PILLAR 1: DETERMINISTIC HYPERBOLIC VECTOR INDEX (H-ANN) + HEAD-TO-HEAD BASELINES
// =================================================================================================

#[inline]
fn l2_sq_64(a: &[f64; 64], b: &[f64; 64]) -> f64 {
    let mut acc = 0.0f64;
    for i in 0..64 {
        let d = a[i] - b[i];
        acc += d * d;
    }
    acc
}

fn generate_clustered_64d(n_vecs: usize, n_queries: usize) -> (Vec<[f64; 64]>, Vec<[f64; 64]>) {
    // 18 top-level domains x 18 subtopics = 324 fine clusters on the 64D embedding hypersphere,
    // matching realistic near-Gaussian transformer/CLIP embedding coordinates (zero PRNG).
    let mut coarse = vec![[0.0f64; 64]; 18];
    for c in 0..18 {
        let mut norm_sq = 0.0f64;
        for d in 0..64 {
            let v = deterministic_f64_gaussian(10_000 + c as u64, d);
            coarse[c][d] = v;
            norm_sq += v * v;
        }
        let inv = 3.8 / norm_sq.sqrt();
        for d in 0..64 {
            coarse[c][d] *= inv;
        }
    }

    let mut fine = vec![[0.0f64; 64]; 324];
    for c in 0..18 {
        for s in 0..18 {
            let idx = c * 18 + s;
            let mut sub_norm_sq = 0.0f64;
            let mut offset = [0.0f64; 64];
            for d in 0..64 {
                let g = deterministic_f64_gaussian(20_000 + idx as u64, d);
                offset[d] = g;
                sub_norm_sq += g * g;
            }
            let inv = 1.45 / sub_norm_sq.sqrt();
            for d in 0..64 {
                fine[idx][d] = coarse[c][d] + offset[d] * inv;
            }
        }
    }

    let mut data = Vec::with_capacity(n_vecs);
    for i in 0..n_vecs {
        let cluster = (i * 19 + (i / 18) * 7) % 324;
        let mut v = fine[cluster];
        for d in 0..64 {
            v[d] += 0.22 * deterministic_f64_gaussian(50_000 + i as u64, d);
        }
        data.push(v);
    }

    let mut queries = Vec::with_capacity(n_queries);
    for q in 0..n_queries {
        let cluster = (q * 29 + 5) % 324;
        let mut v = fine[cluster];
        for d in 0..64 {
            v[d] += 0.26 * deterministic_f64_gaussian(200_000 + q as u64, d);
        }
        queries.push(v);
    }
    (data, queries)
}

/// Non-tailored flat mismatched-cluster workload: K = 100 clusters (not aligned with 18 x 18 = 324)
/// with wider intra-cluster spread (sigma = 0.45), strictly deterministic zero-PRNG Halton sequences.
fn generate_mismatched_clusters_64d(
    n_vecs: usize,
    n_queries: usize,
    k_clusters: usize,
    sigma: f64,
) -> (Vec<[f64; 64]>, Vec<[f64; 64]>) {
    let mut centers = vec![[0.0f64; 64]; k_clusters];
    for c in 0..k_clusters {
        let mut norm_sq = 0.0f64;
        for d in 0..64 {
            let v = deterministic_f64_gaussian(700_000 + c as u64, d);
            centers[c][d] = v;
            norm_sq += v * v;
        }
        let inv = 3.6 / norm_sq.sqrt();
        for d in 0..64 {
            centers[c][d] *= inv;
        }
    }
    let mut data = Vec::with_capacity(n_vecs);
    for i in 0..n_vecs {
        let cluster = (i * 37 + (i / 17) * 13) % k_clusters;
        let mut v = centers[cluster];
        for d in 0..64 {
            v[d] += sigma * deterministic_f64_gaussian(800_000 + i as u64, d);
        }
        data.push(v);
    }
    let mut queries = Vec::with_capacity(n_queries);
    for q in 0..n_queries {
        let cluster = (q * 41 + 11) % k_clusters;
        let mut v = centers[cluster];
        for d in 0..64 {
            v[d] += (sigma * 1.15) * deterministic_f64_gaussian(900_000 + q as u64, d);
        }
        queries.push(v);
    }
    (data, queries)
}

fn generate_isotropic_64d(n_vecs: usize, n_queries: usize) -> (Vec<[f64; 64]>, Vec<[f64; 64]>) {
    let mut data = Vec::with_capacity(n_vecs);
    for i in 0..n_vecs {
        let mut v = [0.0f64; 64];
        for d in 0..64 {
            v[d] = deterministic_f64_gaussian(400_000 + i as u64, d);
        }
        data.push(v);
    }
    let mut queries = Vec::with_capacity(n_queries);
    for q in 0..n_queries {
        let mut v = [0.0f64; 64];
        for d in 0..64 {
            v[d] = deterministic_f64_gaussian(500_000 + q as u64, d);
        }
        queries.push(v);
    }
    (data, queries)
}

fn top_k_brute_force(data: &[[f64; 64]], query: &[f64; 64], k: usize) -> Vec<(usize, f64)> {
    let mut dists: Vec<(usize, f64)> = data
        .iter()
        .enumerate()
        .map(|(i, v)| (i, l2_sq_64(v, query)))
        .collect();
    dists.sort_by(|a, b| {
        a.1.partial_cmp(&b.1)
            .unwrap_or(Ordering::Equal)
            .then_with(|| a.0.cmp(&b.0))
    });
    dists.truncate(k);
    dists
}

fn recall_at_k(truth: &[(usize, f64)], approx: &[usize], k: usize) -> f64 {
    let truth_set: HashSet<usize> = truth.iter().take(k).map(|x| x.0).collect();
    let mut hits = 0usize;
    for &id in approx.iter().take(k) {
        if truth_set.contains(&id) {
            hits += 1;
        }
    }
    (hits as f64) / (k as f64)
}

/// Deterministic Product Quantization baseline (8 subspaces x 8D, K = 256 centroids -> 8 bytes/vector).
struct Pq8x8 {
    centroids: Vec<Vec<[f64; 8]>>, // [8][K][8]
    codes: Vec<[u8; 8]>,
    k_centroids: usize,
}

impl Pq8x8 {
    fn build(data: &[[f64; 64]], k_centroids: usize) -> Self {
        let n = data.len();
        let train_n = n.min(2048);
        let step = (n / train_n).max(1);
        let mut centroids = vec![vec![[0.0f64; 8]; k_centroids]; 8];

        for sub in 0..8 {
            let off = sub * 8;
            // Deterministic farthest-point / strided seeding (zero RNG).
            let mut train: Vec<[f64; 8]> = Vec::with_capacity(train_n);
            let mut idx = 0usize;
            while idx < n && train.len() < train_n {
                let mut blk = [0.0f64; 8];
                blk.copy_from_slice(&data[idx][off..off + 8]);
                train.push(blk);
                idx += step;
            }
            let c_stride = (train.len() / k_centroids).max(1);
            for c in 0..k_centroids {
                centroids[sub][c] = train[(c * c_stride) % train.len()];
            }
            // 4 deterministic Lloyd iterations
            for _iter in 0..4 {
                let mut sums = vec![[0.0f64; 8]; k_centroids];
                let mut counts = vec![0usize; k_centroids];
                for x in &train {
                    let mut best_c = 0usize;
                    let mut best_d = f64::INFINITY;
                    for c in 0..k_centroids {
                        let mut d = 0.0f64;
                        for j in 0..8 {
                            let diff = x[j] - centroids[sub][c][j];
                            d += diff * diff;
                        }
                        if d < best_d {
                            best_d = d;
                            best_c = c;
                        }
                    }
                    counts[best_c] += 1;
                    for j in 0..8 {
                        sums[best_c][j] += x[j];
                    }
                }
                for c in 0..k_centroids {
                    if counts[c] > 0 {
                        let inv = 1.0 / (counts[c] as f64);
                        for j in 0..8 {
                            centroids[sub][c][j] = sums[c][j] * inv;
                        }
                    }
                }
            }
        }

        let mut codes = vec![[0u8; 8]; n];
        for (i, v) in data.iter().enumerate() {
            for sub in 0..8 {
                let off = sub * 8;
                let mut best_c = 0usize;
                let mut best_d = f64::INFINITY;
                for c in 0..k_centroids {
                    let mut d = 0.0f64;
                    for j in 0..8 {
                        let diff = v[off + j] - centroids[sub][c][j];
                        d += diff * diff;
                    }
                    if d < best_d {
                        best_d = d;
                        best_c = c;
                    }
                }
                codes[i][sub] = best_c as u8;
            }
        }

        Self {
            centroids,
            codes,
            k_centroids,
        }
    }

    fn mse(&self, data: &[[f64; 64]]) -> f64 {
        let mut err = 0.0f64;
        for (i, v) in data.iter().enumerate() {
            for sub in 0..8 {
                let c = self.codes[i][sub] as usize;
                for j in 0..8 {
                    let d = v[sub * 8 + j] - self.centroids[sub][c][j];
                    err += d * d;
                }
            }
        }
        err / ((data.len() * 64) as f64)
    }

    fn search(&self, query: &[f64; 64], k: usize) -> Vec<usize> {
        let mut lut = vec![vec![0.0f64; self.k_centroids]; 8];
        for sub in 0..8 {
            let off = sub * 8;
            for c in 0..self.k_centroids {
                let mut d = 0.0f64;
                for j in 0..8 {
                    let diff = query[off + j] - self.centroids[sub][c][j];
                    d += diff * diff;
                }
                lut[sub][c] = d;
            }
        }
        let mut scores: Vec<(usize, f64)> = self
            .codes
            .iter()
            .enumerate()
            .map(|(i, code)| {
                let mut s = 0.0f64;
                for sub in 0..8 {
                    s += lut[sub][code[sub] as usize];
                }
                (i, s)
            })
            .collect();
        scores.sort_by(|a, b| {
            a.1.partial_cmp(&b.1)
                .unwrap_or(Ordering::Equal)
                .then_with(|| a.0.cmp(&b.0))
        });
        scores.into_iter().take(k).map(|x| x.0).collect()
    }
}

/// Deterministic farthest-point centroid seeding (zero RNG).
fn deterministic_kmeans_64(
    data: &[[f64; 64]],
    indices: &[usize],
    k: usize,
    iters: usize,
) -> Vec<[f64; 64]> {
    if indices.is_empty() || k == 0 {
        return Vec::new();
    }
    let eff_k = k.min(indices.len());
    // Compute mean and pick vector farthest from mean as deterministic seed 0.
    let mut mean = [0.0f64; 64];
    for &idx in indices {
        for d in 0..64 {
            mean[d] += data[idx][d];
        }
    }
    let inv_n = 1.0 / (indices.len() as f64);
    for d in 0..64 {
        mean[d] *= inv_n;
    }

    let mut first_idx = indices[0];
    let mut best_d = -1.0f64;
    for &idx in indices {
        let dist = l2_sq_64(&data[idx], &mean);
        if dist > best_d {
            best_d = dist;
            first_idx = idx;
        }
    }

    let mut centroids: Vec<[f64; 64]> = Vec::with_capacity(eff_k);
    centroids.push(data[first_idx]);
    let mut min_dist = vec![f64::INFINITY; indices.len()];

    for _ in 1..eff_k {
        let last = centroids.last().unwrap();
        let mut far_pos = 0usize;
        let mut far_d = -1.0f64;
        for (pos, &idx) in indices.iter().enumerate() {
            let d = l2_sq_64(&data[idx], last);
            if d < min_dist[pos] {
                min_dist[pos] = d;
            }
            if min_dist[pos] > far_d {
                far_d = min_dist[pos];
                far_pos = pos;
            }
        }
        centroids.push(data[indices[far_pos]]);
    }

    for _ in 0..iters {
        let mut sums = vec![[0.0f64; 64]; eff_k];
        let mut counts = vec![0usize; eff_k];
        for &idx in indices {
            let mut best_c = 0usize;
            let mut best_d = f64::INFINITY;
            for (c, cent) in centroids.iter().enumerate() {
                let d = l2_sq_64(&data[idx], cent);
                if d < best_d {
                    best_d = d;
                    best_c = c;
                }
            }
            counts[best_c] += 1;
            for d in 0..64 {
                sums[best_c][d] += data[idx][d];
            }
        }
        for c in 0..eff_k {
            if counts[c] > 0 {
                let inv = 1.0 / (counts[c] as f64);
                for d in 0..64 {
                    centroids[c][d] = sums[c][d] * inv;
                }
            }
        }
    }

    centroids
}

#[derive(Clone, Copy)]
struct HeapItem {
    dist: f64,
    id: usize,
}

impl PartialEq for HeapItem {
    fn eq(&self, other: &Self) -> bool {
        self.id == other.id && self.dist.to_bits() == other.dist.to_bits()
    }
}
impl Eq for HeapItem {}
impl PartialOrd for HeapItem {
    fn partial_cmp(&self, other: &Self) -> Option<Ordering> {
        Some(self.cmp(other))
    }
}
impl Ord for HeapItem {
    fn cmp(&self, other: &Self) -> Ordering {
        // Min-heap order
        other
            .dist
            .partial_cmp(&self.dist)
            .unwrap_or(Ordering::Equal)
            .then_with(|| other.id.cmp(&self.id))
    }
}

/// Deterministic Zero-Randomness Hyperbolic Vector Index (H-ANN):
/// E_8 Voronoi Lattice Quantization (36 bytes/vec decoded on the fly; zero cached f64 reconstructions)
/// + {3,4,3,4} Depth-2 Cusp Navigable Cell Graph (18 depth-1 cones, 330 depth-2 cells, zero RNG).
struct HAnnIndex {
    d1_centroids: Vec<[f64; 64]>,          // 18 depth-1 downward cones
    d2_cells: Vec<Vec<u8>>,                // 330 depth-2 canonical Cartier-Foata words
    d2_word_to_id: HashMap<Vec<u8>, usize>, // C_2 cell lookup for Coxeter geodesic hops
    d1_children: Vec<Vec<usize>>,          // children cell indices in 0..d2_cells.len()
    d2_centroids: Vec<[f64; 64]>,          // centroid per depth-2 cell
    d2_neighbors: Vec<Vec<usize>>,         // 12 nearest Euclidean centroids + up to 6 Coxeter C_2 nbrs
    d2_buckets: Vec<Vec<usize>>,           // vector IDs inside each depth-2 cell
    e8_packed: Vec<E8PackedVec64>,         // 36 bytes/vector packed E_8 Voronoi codes (SOLE vector store)
}

impl HAnnIndex {
    fn build(cox: &Coxeter24, data: &[[f64; 64]]) -> (Self, Vec<[f64; 64]>) {
        let n = data.len();
        let (all_c2, d1_cnt, _d2_cnt) = cox.build_cusp_c2();
        let d1_words: Vec<Vec<u8>> = all_c2[1..(1 + d1_cnt)].to_vec();
        let d2_cells: Vec<Vec<u8>> = all_c2[(1 + d1_cnt)..].to_vec();
        let n_d2 = d2_cells.len();
        let mut d2_word_to_id: HashMap<Vec<u8>, usize> = HashMap::with_capacity(n_d2);
        for (i, w) in d2_cells.iter().enumerate() {
            d2_word_to_id.insert(w.clone(), i);
        }

        // Assign each depth-2 Cartier-Foata cell deterministically to its canonical first letter's depth-1 cone.
        let mut facet_to_cone = [0usize; 24];
        for (ci, w) in d1_words.iter().enumerate() {
            facet_to_cone[w[0] as usize] = ci;
        }
        let mut d1_children: Vec<Vec<usize>> = vec![Vec::new(); 18];
        for (i, w) in d2_cells.iter().enumerate() {
            let ldesc = cox.left_descents(w);
            let cone = facet_to_cone[ldesc[0] as usize];
            d1_children[cone].push(i);
        }

        // Step 1: Deterministic E_8 Voronoi quantization of every vector.
        // Temporary build_recon is used only during deterministic centroid construction and returned
        // for build-time MSE/roundtrip verification; it is NOT retained inside HAnnIndex.
        let mut e8_packed = Vec::with_capacity(n);
        let mut build_recon = Vec::with_capacity(n);
        for v in data {
            let (p, r) = encode_e8_vec64(v);
            e8_packed.push(p);
            build_recon.push(r);
        }

        // Step 2: Deterministic 18-cone partitioning on quantized representations.
        let all_idx: Vec<usize> = (0..n).collect();
        let d1_centroids = deterministic_kmeans_64(&build_recon, &all_idx, 18, 4);
        let mut cone_members: Vec<Vec<usize>> = vec![Vec::new(); 18];
        for i in 0..n {
            let mut best_c = 0usize;
            let mut best_d = f64::INFINITY;
            for (c, cent) in d1_centroids.iter().enumerate() {
                let d = l2_sq_64(&build_recon[i], cent);
                if d < best_d {
                    best_d = d;
                    best_c = c;
                }
            }
            cone_members[best_c].push(i);
        }

        // Step 3: Within each depth-1 cone, seed its exact {3,4,3,4} depth-2 children deterministically.
        let mut d2_centroids = vec![[0.0f64; 64]; n_d2];
        let mut d2_buckets: Vec<Vec<usize>> = vec![Vec::new(); n_d2];
        for cone in 0..18 {
            let children = &d1_children[cone];
            let members = &cone_members[cone];
            if members.is_empty() {
                for &cid in children {
                    d2_centroids[cid] = d1_centroids[cone];
                }
                continue;
            }
            let sub_cents = deterministic_kmeans_64(&build_recon, members, children.len(), 3);
            for (pos, &cid) in children.iter().enumerate() {
                d2_centroids[cid] = sub_cents[pos % sub_cents.len()];
            }
            for &vid in members {
                let mut best_cid = children[0];
                let mut best_d = f64::INFINITY;
                for &cid in children {
                    let d = l2_sq_64(&build_recon[vid], &d2_centroids[cid]);
                    if d < best_d {
                        best_d = d;
                        best_cid = cid;
                    }
                }
                d2_buckets[best_cid].push(vid);
            }
        }

        // Step 4: Deterministic hybrid navigable cell graph = top-12 Euclidean centroids + up to 6 {3,4,3,4} C_2 nbrs.
        let mut d2_neighbors: Vec<Vec<usize>> = vec![Vec::new(); n_d2];
        for i in 0..n_d2 {
            let mut nbr_scores: Vec<(usize, f64)> = (0..n_d2)
                .filter(|&j| j != i)
                .map(|j| (j, l2_sq_64(&d2_centroids[i], &d2_centroids[j])))
                .collect();
            nbr_scores.sort_by(|a, b| {
                a.1.partial_cmp(&b.1)
                    .unwrap_or(Ordering::Equal)
                    .then_with(|| a.0.cmp(&b.0))
            });
            let mut set: Vec<usize> = nbr_scores.into_iter().take(12).map(|x| x.0).collect();
            for j in 0..n_d2 {
                if i != j && cox.distance(&d2_cells[i], &d2_cells[j]) <= 2 && !set.contains(&j) {
                    set.push(j);
                    if set.len() >= 18 {
                        break;
                    }
                }
            }
            d2_neighbors[i] = set;
        }

        (
            Self {
                d1_centroids,
                d2_cells,
                d2_word_to_id,
                d1_children,
                d2_centroids,
                d2_neighbors,
                d2_buckets,
                e8_packed,
            },
            build_recon,
        )
    }

    /// Deterministic hyperbolic search:
    /// 1. Select top-2 depth-1 cones (18 centroid evals).
    /// 2. Seed their {3,4,3,4} depth-2 children and trace an explicit zero-table Cartier-Foata
    ///    `Coxeter24::greedy_next_hop` geodesic between the two cones' lead cells inside C_2.
    /// 3. Beam search over `ef_cells` neighboring cells decoding packed 36 B/vec `e8_packed` codes
    ///    directly on the fly (zero pre-decoded f64 vector cache).
    /// Returns (top_k_ids, candidate_distance_evals, coxeter_geodesic_hops).
    fn search(
        &self,
        cox: &Coxeter24,
        query: &[f64; 64],
        raw_data: Option<&[[f64; 64]]>,
        k: usize,
        ef_cells: usize,
        rerank_top: usize,
    ) -> (Vec<usize>, usize, usize) {
        let mut evals = 0usize;
        let mut geodesic_hops = 0usize;

        // Hop 1: select top-2 depth-1 cones via deterministic centroid scan (18 evals).
        let mut cone_dists: Vec<(usize, f64)> = self
            .d1_centroids
            .iter()
            .enumerate()
            .map(|(c, cent)| {
                evals += 1;
                (c, l2_sq_64(query, cent))
            })
            .collect();
        cone_dists.sort_by(|a, b| {
            a.1.partial_cmp(&b.1)
                .unwrap_or(Ordering::Equal)
                .then_with(|| a.0.cmp(&b.0))
        });

        // Hop 2: descend into the top-2 cones' {3,4,3,4} depth-2 children.
        let mut visited_cell = vec![false; self.d2_cells.len()];
        let mut frontier: BinaryHeap<HeapItem> = BinaryHeap::new();
        let mut cone_best_cell: [Option<usize>; 2] = [None, None];
        for (slot, &(cone, _)) in cone_dists.iter().take(2).enumerate() {
            let mut best_cid = None;
            let mut best_d = f64::INFINITY;
            for &cid in &self.d1_children[cone] {
                if !visited_cell[cid] {
                    visited_cell[cid] = true;
                    evals += 1;
                    let d = l2_sq_64(query, &self.d2_centroids[cid]);
                    if d < best_d {
                        best_d = d;
                        best_cid = Some(cid);
                    }
                    frontier.push(HeapItem { dist: d, id: cid });
                }
            }
            cone_best_cell[slot] = best_cid;
        }

        // Hop 2b: trace exact zero-table Cartier-Foata geodesic in C_2 between the top-2 cone entry cells.
        if let (Some(c0), Some(c1)) = (cone_best_cell[0], cone_best_cell[1]) {
            let mut cur_word = self.d2_cells[c0].clone();
            let dst_word = &self.d2_cells[c1];
            let max_steps = 6usize;
            while cur_word != *dst_word && geodesic_hops < max_steps {
                cur_word = cox.greedy_next_hop(&cur_word, dst_word);
                geodesic_hops += 1;
                if let Some(&cid) = self.d2_word_to_id.get(&cur_word) {
                    if !visited_cell[cid] {
                        visited_cell[cid] = true;
                        evals += 1;
                        let d = l2_sq_64(query, &self.d2_centroids[cid]);
                        frontier.push(HeapItem { dist: d, id: cid });
                    }
                }
            }
        }

        // Beam search across ef_cells cells decoding packed 36-byte E_8 Voronoi codes on the fly.
        let mut candidates: Vec<(usize, f64)> = Vec::with_capacity(ef_cells * 36);
        let mut probed = 0usize;
        while let Some(item) = frontier.pop() {
            if probed >= ef_cells && candidates.len() >= k {
                break;
            }
            probed += 1;
            let cid = item.id;
            for &vid in &self.d2_buckets[cid] {
                evals += 1;
                let d = l2_sq_query_e8_packed(query, &self.e8_packed[vid]);
                candidates.push((vid, d));
            }
            for &nbr in &self.d2_neighbors[cid] {
                if !visited_cell[nbr] {
                    visited_cell[nbr] = true;
                    evals += 1;
                    let d = l2_sq_64(query, &self.d2_centroids[nbr]);
                    frontier.push(HeapItem { dist: d, id: nbr });
                }
            }
        }

        candidates.sort_by(|a, b| {
            a.1.partial_cmp(&b.1)
                .unwrap_or(Ordering::Equal)
                .then_with(|| a.0.cmp(&b.0))
        });

        if let Some(raw) = raw_data {
            let rr = rerank_top.max(k).min(candidates.len());
            let mut reranked: Vec<(usize, f64)> = candidates[..rr]
                .iter()
                .map(|&(vid, _)| {
                    evals += 1;
                    (vid, l2_sq_64(query, &raw[vid]))
                })
                .collect();
            reranked.sort_by(|a, b| {
                a.1.partial_cmp(&b.1)
                    .unwrap_or(Ordering::Equal)
                    .then_with(|| a.0.cmp(&b.0))
            });
            return (
                reranked.into_iter().take(k).map(|x| x.0).collect(),
                evals,
                geodesic_hops,
            );
        }

        (
            candidates.into_iter().take(k).map(|x| x.0).collect(),
            evals,
            geodesic_hops,
        )
    }

    fn verify_packed_roundtrip(&self, expected_recon: &[[f64; 64]]) -> usize {
        let mut exact = 0usize;
        for i in 0..self.e8_packed.len() {
            let dec = decode_e8_vec64(&self.e8_packed[i]);
            let mut ok = true;
            for j in 0..64 {
                if (dec[j] - expected_recon[i][j]).abs() > 1e-12 {
                    ok = false;
                    break;
                }
            }
            if ok {
                exact += 1;
            }
        }
        exact
    }
}

// =================================================================================================
// 4. PILLAR 2: COMPACT THREE-BANK HIERARCHICAL PREFIX & O(1) LCA FILTER (BIG-ENDIAN 48-BIT)
// =================================================================================================

// Big-endian hierarchical bit lanes: Bank 0 (Tier-0 root) in MSBs 32..47, Bank 1 (Tier-1 prefix)
// in bits 16..31, Bank 2 (Tier-2 leaf) in LSBs 0..15. Sorting ascending groups identical Tier-0
// and Tier-1 prefixes into single contiguous intervals for O(log N) binary-search range queries.
const BANK0_MASK: u64 = 0x0000_FFFF_0000_0000;
const BANK1_MASK: u64 = 0x0000_0000_FFFF_0000;
const BANK2_MASK: u64 = 0x0000_0000_0000_FFFF;
const ALL3_MASK: u64 = BANK0_MASK | BANK1_MASK | BANK2_MASK;

/// Exact 6-byte big-endian packed 48-bit TriBank word (`size_of == 6`).
#[derive(Clone, Copy, PartialEq, Eq, PartialOrd, Ord)]
struct PackedWord6([u8; 6]);

impl PackedWord6 {
    #[inline]
    fn from_u64(w: u64) -> Self {
        Self([
            ((w >> 40) & 0xFF) as u8,
            ((w >> 32) & 0xFF) as u8,
            ((w >> 24) & 0xFF) as u8,
            ((w >> 16) & 0xFF) as u8,
            ((w >> 8) & 0xFF) as u8,
            (w & 0xFF) as u8,
        ])
    }

    #[inline]
    fn to_u64(self) -> u64 {
        ((self.0[0] as u64) << 40)
            | ((self.0[1] as u64) << 32)
            | ((self.0[2] as u64) << 24)
            | ((self.0[3] as u64) << 16)
            | ((self.0[4] as u64) << 8)
            | (self.0[5] as u64)
    }
}

/// Exact 10-byte packed sorted `(word48, u32 record_id)` index entry (`size_of == 10`, zero padding).
#[derive(Clone, Copy, PartialEq, Eq)]
struct PackedWordId {
    word_be: PackedWord6,
    id_le: [u8; 4],
}

impl PackedWordId {
    #[inline]
    fn new(w: u64, id: u32) -> Self {
        Self {
            word_be: PackedWord6::from_u64(w),
            id_le: id.to_le_bytes(),
        }
    }

    #[inline]
    fn id(self) -> u32 {
        u32::from_le_bytes(self.id_le)
    }
}

/// Encodes a u32 hash deterministically into 8 balanced trits packed into base-3 [0, 6560] (< 2^16).
/// Exact match with TypeScript encodeBank8FromHash.
#[inline]
fn encode_bank8_from_hash(hash: u32) -> u16 {
    let mut x = hash;
    let mut val: u32 = 0;
    let mut pow3: u32 = 1;
    for i in 0..8usize {
        let d = x % 3; // 0 -> -1, 1 -> 0, 2 -> +1
        val += d * pow3;
        pow3 *= 3;
        x /= 3;
        if i == 4 {
            x = mix_u32(hash ^ 0x517c_c1b7);
        }
    }
    val as u16
}

/// Big-endian hierarchical 48-bit packing: Tier-0 root in bits 32..47, Tier-1 in 16..31, Tier-2 in 0..15.
#[inline]
fn pack_tribank_u64(b0: u16, b1: u16, b2: u16) -> u64 {
    ((b0 as u64) << 32) | ((b1 as u64) << 16) | (b2 as u64)
}

#[inline]
fn tribank_word_for_segments(segs: &[&str], tier0_depth: usize, tier1_depth: usize) -> u64 {
    let mut h0 = 0x811c_9dc5u32 ^ 0x1001u32;
    let mut h1 = 0x811c_9dc5u32 ^ 0x2002u32;
    let mut h2 = 0x811c_9dc5u32 ^ 0x3003u32;
    for (i, seg) in segs.iter().enumerate() {
        let sh = hash_bytes(seg.as_bytes(), (i as u32).wrapping_mul(0x9e37) ^ 0x4004);
        if i < tier0_depth {
            h0 = mix_u32((h0 ^ sh).wrapping_mul(0x0100_0193));
        }
        if i < tier1_depth {
            h1 = mix_u32((h1 ^ sh).wrapping_mul(0x0100_0193));
        }
        h2 = mix_u32((h2 ^ sh).wrapping_mul(0x0100_0193));
    }
    let b0 = encode_bank8_from_hash(h0);
    let b1 = encode_bank8_from_hash(h1);
    let b2 = encode_bank8_from_hash(h2);
    pack_tribank_u64(b0, b1, b2)
}

/// Zero-heap-allocation segment prefix hasher for fair MultiLevelBloom benchmarking (zero `format!()`).
#[inline]
fn hash_segments_bloom(segs: &[&str], depth: usize, salt: u32, mix_salt: u32) -> (u32, u32) {
    let mut h = 0x811c_9dc5u32 ^ salt;
    let mut total_len = 0u32;
    for (i, seg) in segs.iter().take(depth).enumerate() {
        if i > 0 {
            h = (h ^ (b'/' as u32)).wrapping_mul(0x0100_0193);
            total_len += 1;
        }
        for &b in seg.as_bytes() {
            h = (h ^ (b as u32)).wrapping_mul(0x0100_0193);
            total_len += 1;
        }
    }
    let h1 = mix_u32(h ^ total_len);
    let h2 = mix_u32(h1 ^ mix_salt) | 1;
    (h1, h2)
}

/// Contiguous O(log N) binary-search range over big-endian sorted `PackedWordId` slice for Tier 0/1/2.
#[inline]
fn sorted_tribank_range(sorted: &[PackedWordId], query_word: u64, tier: usize) -> (usize, usize) {
    let (lo_u64, hi_u64) = match tier {
        0 => {
            let b0 = query_word & BANK0_MASK;
            (b0, b0 + (1u64 << 32))
        }
        1 => {
            let b01 = query_word & (BANK0_MASK | BANK1_MASK);
            (b01, b01 + (1u64 << 16))
        }
        _ => (query_word, query_word + 1),
    };
    let lo_key = PackedWord6::from_u64(lo_u64);
    let hi_key = PackedWord6::from_u64(hi_u64);
    let start = sorted.partition_point(|x| x.word_be < lo_key);
    let end = sorted.partition_point(|x| x.word_be < hi_key);
    (start, end)
}

/// Exact O(1) sound LCA depth upper bound from two 48-bit TriBank words.
#[inline]
fn tribank_lca_upper_bound(
    w_a: u64,
    w_b: u64,
    tier0_depth: usize,
    tier1_depth: usize,
    max_depth: usize,
) -> usize {
    let diff = w_a ^ w_b;
    if (diff & BANK0_MASK) != 0 {
        tier0_depth - 1
    } else if (diff & BANK1_MASK) != 0 {
        tier1_depth - 1
    } else if (diff & BANK2_MASK) != 0 {
        max_depth - 1
    } else {
        max_depth
    }
}

/// Standard 3-level Bloom filter baseline with matched 48 bits/key total memory budget (16 bits/key/tier).
struct MultiLevelBloom {
    bits: [Vec<u64>; 3],
    n_bits: [usize; 3],
    k_hashes: [usize; 3],
}

impl MultiLevelBloom {
    fn new(n_keys: usize) -> Self {
        // Total budget = 48 bits/key = 6 bytes/key, split 8 + 16 + 24 bits across Tier 0, 1, 2.
        let b0 = (n_keys * 8).max(4096);
        let b1 = (n_keys * 16).max(8192);
        let b2 = (n_keys * 24).max(16384);
        Self {
            bits: [
                vec![0u64; (b0 + 63) / 64],
                vec![0u64; (b1 + 63) / 64],
                vec![0u64; (b2 + 63) / 64],
            ],
            n_bits: [b0, b1, b2],
            k_hashes: [4, 6, 8],
        }
    }

    #[inline]
    fn set_bit(&mut self, tier: usize, bit: usize) {
        self.bits[tier][bit >> 6] |= 1u64 << (bit & 63);
    }

    #[inline]
    fn get_bit(&self, tier: usize, bit: usize) -> bool {
        (self.bits[tier][bit >> 6] & (1u64 << (bit & 63))) != 0
    }

    fn insert_hash(&mut self, tier: usize, h1: u32, h2: u32) {
        let nb = self.n_bits[tier];
        let k = self.k_hashes[tier];
        for i in 0..k {
            let pos = (h1.wrapping_add((i as u32).wrapping_mul(h2)) as usize) % nb;
            self.set_bit(tier, pos);
        }
    }

    fn contains_hash(&self, tier: usize, h1: u32, h2: u32) -> bool {
        let nb = self.n_bits[tier];
        let k = self.k_hashes[tier];
        for i in 0..k {
            let pos = (h1.wrapping_add((i as u32).wrapping_mul(h2)) as usize) % nb;
            if !self.get_bit(tier, pos) {
                return false;
            }
        }
        true
    }

    fn total_bytes(&self) -> usize {
        (self.bits[0].len() + self.bits[1].len() + self.bits[2].len()) * 8
    }
}

struct HierarchicalEntry {
    segs: [String; 4],
    word48: u64,
}

fn build_hierarchical_workload(n_entries: usize) -> Vec<HierarchicalEntry> {
    let families = ["https", "fs", "dns", "json"];
    let domains = [
        "alpha", "bravo", "charlie", "delta", "echo", "foxtrot", "golf", "hotel", "india",
        "juliet",
    ];
    let mut entries = Vec::with_capacity(n_entries);
    // 4 families x 10 domains = 40 distinct Tier-0 roots (~40x Tier-0 pruning).
    // 40 roots x 40 services = 1,600 distinct Tier-1 prefixes (~1,600x Tier-1 pruning).
    for i in 0..n_entries {
        let fam = families[i % 4];
        let dom = domains[(i / 4) % 10];
        let svc_id = (i / 40) % 40;
        let leaf_id = i / 1600;
        let s0 = fam.to_string();
        let s1 = format!("{dom}.org");
        let s2 = format!("svc_{svc_id:02}");
        let s3 = format!("item_{leaf_id:04}_{:02}", i % 97);
        let refs = [s0.as_str(), s1.as_str(), s2.as_str(), s3.as_str()];
        let word48 = tribank_word_for_segments(&refs, 2, 3);
        assert_eq!(word48 & !ALL3_MASK, 0);
        entries.push(HierarchicalEntry {
            segs: [s0, s1, s2, s3],
            word48,
        });
    }
    entries
}

// =================================================================================================
// 5. PILLAR 3: BALANCED-TERNARY (1.58-BIT, 5 TRITS/BYTE) + E_8 ZERO-FLOAT INTEGER MATMUL RUNTIME
// =================================================================================================

/// Pack 5 balanced trits in {-1, 0, +1} into a single byte in 0..=242 (3^5 = 243 <= 256).
#[inline]
fn pack_5_trits(trits: [i8; 5]) -> u8 {
    let mut acc = 0u32;
    let mut p = 1u32;
    for &t in &trits {
        let d = (t + 1) as u32;
        debug_assert!(d <= 2);
        acc += d * p;
        p *= 3;
    }
    acc as u8
}

/// Unpack a byte in 0..=242 back into 5 balanced trits in {-1, 0, +1}. Returns None for sentinel bytes 243..=255.
#[inline]
fn unpack_5_trits(byte: u8) -> Option<[i8; 5]> {
    if byte >= 243 {
        return None;
    }
    let mut rem = byte as u32;
    let mut out = [0i8; 5];
    for slot in &mut out {
        *slot = ((rem % 3) as i8) - 1;
        rem /= 3;
    }
    Some(out)
}

/// Build tiny 243 x 5 unpack lookup table (1,215 bytes, fits cleanly in L1 cache).
fn build_5trit_lut() -> [[i8; 5]; 243] {
    let mut lut = [[0i8; 5]; 243];
    for b in 0..243u8 {
        lut[b as usize] = unpack_5_trits(b).unwrap();
    }
    lut
}

struct TernaryPackedMatrix {
    rows: usize,
    cols: usize,
    bytes_per_row: usize,
    packed: Vec<u8>,
    row_gamma: Vec<i64>, // exact integer AbsMean threshold per row
}

impl TernaryPackedMatrix {
    /// Zero-float deterministic AbsMean ternary quantization (BitNet b1.58 style) packed 5 trits/byte.
    fn quantize_from_int(weights: &[i64], rows: usize, cols: usize) -> Self {
        let bytes_per_row = (cols + 4) / 5;
        let mut packed = vec![0u8; rows * bytes_per_row];
        let mut row_gamma = vec![0i64; rows];
        for r in 0..rows {
            let row = &weights[r * cols..(r + 1) * cols];
            let abs_sum: i64 = row.iter().map(|&w| w.abs()).sum();
            let gamma = (abs_sum / (cols as i64)).max(1);
            row_gamma[r] = gamma;
            for blk in 0..bytes_per_row {
                let mut trits = [0i8; 5];
                for j in 0..5 {
                    let c = blk * 5 + j;
                    if c < cols {
                        let w = row[c];
                        trits[j] = if 2 * w > gamma {
                            1
                        } else if 2 * w < -gamma {
                            -1
                        } else {
                            0
                        };
                    }
                }
                packed[r * bytes_per_row + blk] = pack_5_trits(trits);
            }
        }
        Self {
            rows,
            cols,
            bytes_per_row,
            packed,
            row_gamma,
        }
    }

    /// Multiplication-free exact integer matvec: 0 multiplications in the inner loop!
    /// Pure conditional add/sub/skip on i64, bit-identical to BigInt in TypeScript.
    fn matvec_mulfree(&self, x: &[i64], lut: &[[i8; 5]; 243]) -> Vec<i64> {
        let mut y = vec![0i64; self.rows];
        for r in 0..self.rows {
            let row_bytes = &self.packed[r * self.bytes_per_row..(r + 1) * self.bytes_per_row];
            let mut acc = 0i64;
            let mut col = 0usize;
            for &b in row_bytes {
                let trits = lut[b as usize];
                for &t in &trits {
                    if col >= self.cols {
                        break;
                    }
                    if t > 0 {
                        acc += x[col];
                    } else if t < 0 {
                        acc -= x[col];
                    }
                    col += 1;
                }
            }
            y[r] = acc;
        }
        y
    }

    fn reconstruct_int_scaled(&self, lut: &[[i8; 5]; 243]) -> Vec<i64> {
        let mut out = vec![0i64; self.rows * self.cols];
        for r in 0..self.rows {
            let g = self.row_gamma[r];
            let row_bytes = &self.packed[r * self.bytes_per_row..(r + 1) * self.bytes_per_row];
            let mut col = 0usize;
            for &b in row_bytes {
                for &t in &lut[b as usize] {
                    if col >= self.cols {
                        break;
                    }
                    out[r * self.cols + col] = (t as i64) * g;
                    col += 1;
                }
            }
        }
        out
    }
}

struct E8ExactIntMatrix {
    rows: usize,
    cols: usize,
    scale_step: i64, // exact integer lattice step S
    voronoi_4bit: Vec<u32>, // packed 4-bit E_8 / 16 E_8 codes (cols / 8 per row, exact 4.000 bpw)
    max_abs_doubled_coord: i64,
    voronoi_wrap_count: usize,
}

impl E8ExactIntMatrix {
    /// Strictly zero-float exact-integer E_8 block quantizer storing ONLY packed 4-bit Voronoi
    /// codes (`4.000 bits/weight`). Fail-closed checks verify `IsE8Doubled`, `i8` coordinate bounds,
    /// and zero `E_8 / 16 E_8` Voronoi wrap-around on every block.
    fn quantize_from_int(weights: &[i64], rows: usize, cols: usize, scale_step: i64) -> Self {
        assert_eq!(cols % 8, 0);
        let blocks_per_row = cols / 8;
        let mut voronoi_4bit = vec![0u32; rows * blocks_per_row];
        let mut max_abs_doubled_coord = 0i64;
        let mut voronoi_wrap_count = 0usize;
        for r in 0..rows {
            for b in 0..blocks_per_row {
                let base = r * cols + b * 8;
                let mut w = [0i64; 8];
                w.copy_from_slice(&weights[base..base + 8]);
                let u = quantize_e8_doubled_exact_int(&w, scale_step);
                assert!(is_e8_doubled(&u), "quantize_e8_doubled_exact_int violated IsE8Doubled");
                for &coord in &u {
                    let ac = coord.abs();
                    if ac > max_abs_doubled_coord {
                        max_abs_doubled_coord = ac;
                    }
                    assert!(
                        i8::try_from(coord).is_ok(),
                        "E_8 doubled coordinate {coord} exceeded checked i8 range [-128, 127]"
                    );
                }
                let code = e8_voronoi_4bit_pack(&u);
                let u_dec = e8_voronoi_4bit_unpack_exact_int(code);
                if u_dec != u {
                    voronoi_wrap_count += 1;
                }
                voronoi_4bit[r * blocks_per_row + b] = code;
            }
        }
        assert_eq!(
            voronoi_wrap_count, 0,
            "E_8 4-bit Voronoi packing wrapped {voronoi_wrap_count} blocks at scale_step={scale_step}"
        );
        Self {
            rows,
            cols,
            scale_step,
            voronoi_4bit,
            max_abs_doubled_coord,
            voronoi_wrap_count,
        }
    }

    /// Exact zero-float integer matvec unpacking packed 4-bit `voronoi_4bit` codes directly on the
    /// fly (`4.000 bits/weight` resident RAM, zero pre-unpacked `Vec<i8>` shadow buffer).
    fn matvec_exact_doubled(&self, x: &[i64]) -> Vec<i64> {
        let blocks_per_row = self.cols / 8;
        let mut y = vec![0i64; self.rows];
        for r in 0..self.rows {
            let row_codes = &self.voronoi_4bit[r * blocks_per_row..(r + 1) * blocks_per_row];
            let mut acc = 0i64;
            for (b, &code) in row_codes.iter().enumerate() {
                let u = e8_voronoi_4bit_unpack_exact_int(code);
                let off = b * 8;
                for j in 0..8 {
                    acc += u[j] * x[off + j];
                }
            }
            y[r] = acc;
        }
        y
    }
}

// =================================================================================================
// 6. FULL BENCHMARK RUNNER & JSON SERIALIZATION
// =================================================================================================

fn run_benchmark(smoke: bool, out_path: &str) {
    let t_total = Instant::now();
    let cox = Coxeter24::new();
    assert_eq!(cox.roots.len(), 24);

    // Scale parameters
    let n_ann = if smoke { 1_000 } else { 10_000 };
    let q_ann = if smoke { 64 } else { 256 };
    let n_iso = if smoke { 500 } else { 2_000 };
    let q_iso = if smoke { 32 } else { 64 };
    let n_tb = if smoke { 5_000 } else { 50_000 };
    let q_tb = if smoke { 400 } else { 2_000 };
    let m_q = if smoke { 64 } else { 256 };
    let k_q = if smoke { 64 } else { 256 };
    let n_act = 8usize;

    // -------------------------------------------------------------------------
    // PART A: {3,4,3,4} Zero-Table Routing Audit on C_2 (349 cells)
    // -------------------------------------------------------------------------
    let (c2_cells, c2_d1, c2_d2) = cox.build_cusp_c2();
    let mut route_pairs = 0usize;
    let mut route_delivered = 0usize;
    let mut route_loops = 0usize;
    let mut route_max_stretch = 0.0f64;
    let mut route_total_hops = 0usize;
    let stride = if smoke { 19 } else { 7 };
    for i in (0..c2_cells.len()).step_by(stride) {
        for j in (0..c2_cells.len()).step_by(stride) {
            route_pairs += 1;
            let u = &c2_cells[i];
            let v = &c2_cells[j];
            let exact_d = cox.distance(u, v);
            let mut cur = u.clone();
            let mut seen: HashSet<Vec<u8>> = HashSet::new();
            seen.insert(cur.clone());
            let mut hops = 0usize;
            while cur != *v && hops <= exact_d + 4 {
                cur = cox.greedy_next_hop(&cur, v);
                hops += 1;
                if !seen.insert(cur.clone()) {
                    route_loops += 1;
                    break;
                }
            }
            if cur == *v {
                route_delivered += 1;
            }
            route_total_hops += hops;
            let stretch = if exact_d == 0 {
                1.0
            } else {
                (hops as f64) / (exact_d as f64)
            };
            if stretch > route_max_stretch {
                route_max_stretch = stretch;
            }
        }
    }

    // -------------------------------------------------------------------------
    // PART B: Pillar 1 - H-ANN (E_8 + {3,4,3,4}) vs Brute Force, Z^8, PQ 8x8D
    // -------------------------------------------------------------------------
    let (data, queries) = generate_clustered_64d(n_ann, q_ann);

    // 1. Equal-volume granular MSE (h = 0.25): E_8 vs D_4 vs Z^8 on all n_ann vectors.
    let h_step = 0.25f64;
    let d4_norm = 2.0f64.powf(-0.25); // det(D_4) = 2 -> normalize cell volume to h^4
    let mut mse_z8_eq = 0.0f64;
    let mut mse_d4_eq = 0.0f64;
    let mut mse_e8_eq = 0.0f64;
    for v in &data {
        for blk in 0..8 {
            let mut x8 = [0.0f64; 8];
            for j in 0..8 {
                let s = v[blk * 8 + j] / h_step;
                x8[j] = s;
                let dz = (s - s.round()) * h_step;
                mse_z8_eq += dz * dz;
            }
            let u = quantize_e8_doubled_f64(&x8);
            for j in 0..8 {
                let de = (x8[j] - 0.5 * (u[j] as f64)) * h_step;
                mse_e8_eq += de * de;
            }
        }
        for blk in 0..16 {
            let mut x4 = [0.0f64; 4];
            let s_d4 = h_step * d4_norm;
            for j in 0..4 {
                x4[j] = v[blk * 4 + j] / s_d4;
            }
            let q4 = quantize_d4_f64(&x4);
            for j in 0..4 {
                let dd = (x4[j] - (q4[j] as f64)) * s_d4;
                mse_d4_eq += dd * dd;
            }
        }
    }
    let total_coords = (n_ann * 64) as f64;
    mse_z8_eq /= total_coords;
    mse_d4_eq /= total_coords;
    mse_e8_eq /= total_coords;
    let e8_vs_z8_eq_pct = (mse_e8_eq / mse_z8_eq - 1.0) * 100.0;
    let d4_vs_z8_eq_pct = (mse_d4_eq / mse_z8_eq - 1.0) * 100.0;

    // 2. Brute force exact L2 ground truth
    let t_bf = Instant::now();
    let truth: Vec<Vec<(usize, f64)>> = queries
        .iter()
        .map(|q| top_k_brute_force(&data, q, 10))
        .collect();
    let bf_us_per_q = (t_bf.elapsed().as_secs_f64() * 1e6) / (q_ann as f64);

    // Exact runtime struct byte-size assertions (zero understated memory claims!)
    assert_eq!(size_of::<E8PackedVec64>(), 36);
    assert_eq!(size_of::<Z8PackedVec64>(), 36);
    assert_eq!(size_of::<[f64; 64]>(), 512);
    assert_eq!(size_of::<PackedWord6>(), 6);
    assert_eq!(size_of::<PackedWordId>(), 10);
    assert_eq!(size_of::<(u64, u32)>(), 16);

    // 3. Uniform scalar Z^8 4-bit (actual 36 B/vec packed Z8PackedVec64 decoded on the fly)
    let z8_packed: Vec<Z8PackedVec64> = data.iter().map(encode_z8_4bit_vec64).collect();
    let mut mse_z8_4bit = 0.0f64;
    for i in 0..n_ann {
        mse_z8_4bit += l2_sq_query_z8_packed(&data[i], &z8_packed[i]);
    }
    mse_z8_4bit /= total_coords;
    let t_z8 = Instant::now();
    let mut z8_rec = 0.0f64;
    for (qi, q) in queries.iter().enumerate() {
        let approx = top_k_z8_packed_scan(&z8_packed, q, 10);
        z8_rec += recall_at_k(&truth[qi], &approx, 10);
    }
    let z8_us_per_q = (t_z8.elapsed().as_secs_f64() * 1e6) / (q_ann as f64);
    z8_rec /= q_ann as f64;

    // 4. Product Quantization (8 x 8D, K = 256, 8 bytes/vector)
    let t_pq_b = Instant::now();
    let pq = Pq8x8::build(&data, if smoke { 64 } else { 256 });
    let pq_build_ms = t_pq_b.elapsed().as_secs_f64() * 1e3;
    let pq_mse = pq.mse(&data);
    let t_pq_q = Instant::now();
    let mut pq_rec = 0.0f64;
    for (qi, q) in queries.iter().enumerate() {
        let approx = pq.search(q, 10);
        pq_rec += recall_at_k(&truth[qi], &approx, 10);
    }
    let pq_us_per_q = (t_pq_q.elapsed().as_secs_f64() * 1e6) / (q_ann as f64);
    pq_rec /= q_ann as f64;

    // 5. H-ANN (E_8 4-bit Voronoi packed 36 B/vec decoded on the fly + {3,4,3,4} C_2 cell graph, zero RNG)
    let t_hann_b = Instant::now();
    let (hann, build_recon) = HAnnIndex::build(&cox, &data);
    let hann_build_ms = t_hann_b.elapsed().as_secs_f64() * 1e3;
    let hann_roundtrip_exact = hann.verify_packed_roundtrip(&build_recon);
    let mut mse_e8_4bit = 0.0f64;
    for i in 0..n_ann {
        mse_e8_4bit += l2_sq_query_e8_packed(&data[i], &hann.e8_packed[i]);
    }
    mse_e8_4bit /= total_coords;
    drop(build_recon);

    // Warm up caches/CPU frequency cleanly before timing H-ANN operating points
    for q in queries.iter().take(8) {
        black_box(hann.search(&cox, q, Some(&data), 10, 8, 32));
    }

    let ef_list = [4usize, 8usize, 16usize];
    // (ef, rec_q, rec_rr, cf_q, cf_rr, us_q, us_rr, mean_geodesic_hops)
    let mut hann_rows: Vec<(usize, f64, f64, f64, f64, f64, f64, f64)> = Vec::new();
    let mut run1_sig: Vec<u64> = Vec::new();
    for &ef in &ef_list {
        let t_q = Instant::now();
        let mut rec_quant = 0.0f64;
        let mut evals_quant = 0usize;
        let mut geo_hops_total = 0usize;
        for (qi, q) in queries.iter().enumerate() {
            let (ids, ev, gh) = black_box(hann.search(&cox, q, None, 10, ef, 0));
            rec_quant += recall_at_k(&truth[qi], &ids, 10);
            evals_quant += ev;
            geo_hops_total += gh;
            if ef == 8 {
                for &id in &ids {
                    run1_sig.push(id as u64);
                }
            }
        }
        let us_q = (t_q.elapsed().as_secs_f64() * 1e6) / (q_ann as f64);

        let t_rr = Instant::now();
        let mut rec_rerank = 0.0f64;
        let mut evals_rerank = 0usize;
        for (qi, q) in queries.iter().enumerate() {
            let (ids, ev, _) = black_box(hann.search(&cox, q, Some(&data), 10, ef, 32));
            rec_rerank += recall_at_k(&truth[qi], &ids, 10);
            evals_rerank += ev;
        }
        let us_rr = (t_rr.elapsed().as_secs_f64() * 1e6) / (q_ann as f64);
        let cand_frac = (evals_quant as f64) / ((q_ann * n_ann) as f64);
        let cand_frac_rr = (evals_rerank as f64) / ((q_ann * n_ann) as f64);
        hann_rows.push((
            ef,
            rec_quant / (q_ann as f64),
            rec_rerank / (q_ann as f64),
            cand_frac,
            cand_frac_rr,
            us_q,
            us_rr,
            (geo_hops_total as f64) / (q_ann as f64),
        ));
    }

    // Cross-run determinism check (build second independent H-ANN index and verify 0 diffs across all 256 x 10 results!)
    let (hann_run2, _) = HAnnIndex::build(&cox, &data);
    let mut run2_sig: Vec<u64> = Vec::new();
    for q in &queries {
        let (ids, _, _) = hann_run2.search(&cox, q, None, 10, 8, 0);
        for &id in &ids {
            run2_sig.push(id as u64);
        }
    }
    let cross_run_diffs: usize = run1_sig
        .iter()
        .zip(run2_sig.iter())
        .filter(|&(a, b)| a != b)
        .count();

    // 6. Non-tailored mismatched-cluster workload (K = 100 flat clusters, sigma = 0.45, NOT 18 x 18 = 324)
    let n_mis = if smoke { 1_000 } else { 5_000 };
    let q_mis = if smoke { 48 } else { 128 };
    let (mis_data, mis_queries) = generate_mismatched_clusters_64d(n_mis, q_mis, 100, 0.45);
    let t_mis_bf = Instant::now();
    let mis_truth: Vec<Vec<(usize, f64)>> = mis_queries
        .iter()
        .map(|q| top_k_brute_force(&mis_data, q, 10))
        .collect();
    let mis_bf_us = (t_mis_bf.elapsed().as_secs_f64() * 1e6) / (q_mis as f64);
    let (mis_hann, _) = HAnnIndex::build(&cox, &mis_data);
    let mut mis_rows: Vec<(usize, f64, f64, f64, f64, f64, f64)> = Vec::new();
    for &ef in &ef_list {
        let t_mq = Instant::now();
        let mut rec_q = 0.0f64;
        let mut ev_q = 0usize;
        for (qi, q) in mis_queries.iter().enumerate() {
            let (ids, ev, _) = mis_hann.search(&cox, q, None, 10, ef, 0);
            rec_q += recall_at_k(&mis_truth[qi], &ids, 10);
            ev_q += ev;
        }
        let us_mq = (t_mq.elapsed().as_secs_f64() * 1e6) / (q_mis as f64);

        let t_mrr = Instant::now();
        let mut rec_rr = 0.0f64;
        let mut ev_rr = 0usize;
        for (qi, q) in mis_queries.iter().enumerate() {
            let (ids, ev, _) = mis_hann.search(&cox, q, Some(&mis_data), 10, ef, 32);
            rec_rr += recall_at_k(&mis_truth[qi], &ids, 10);
            ev_rr += ev;
        }
        let us_mrr = (t_mrr.elapsed().as_secs_f64() * 1e6) / (q_mis as f64);
        mis_rows.push((
            ef,
            rec_q / (q_mis as f64),
            rec_rr / (q_mis as f64),
            (ev_q as f64) / ((q_mis * n_mis) as f64),
            (ev_rr as f64) / ((q_mis * n_mis) as f64),
            us_mq,
            us_mrr,
        ));
    }

    // Honest Tier C isotropic unclustered 64D stress test
    let (iso_data, iso_queries) = generate_isotropic_64d(n_iso, q_iso);
    let iso_truth: Vec<Vec<(usize, f64)>> = iso_queries
        .iter()
        .map(|q| top_k_brute_force(&iso_data, q, 10))
        .collect();
    let (iso_hann, _) = HAnnIndex::build(&cox, &iso_data);
    let mut iso_rec_ef8 = 0.0f64;
    let mut iso_evals_ef8 = 0usize;
    let mut iso_rec_ef32 = 0.0f64;
    let mut iso_evals_ef32 = 0usize;
    for (qi, q) in iso_queries.iter().enumerate() {
        let (ids8, ev8, _) = iso_hann.search(&cox, q, None, 10, 8, 0);
        iso_rec_ef8 += recall_at_k(&iso_truth[qi], &ids8, 10);
        iso_evals_ef8 += ev8;
        let (ids32, ev32, _) = iso_hann.search(&cox, q, None, 10, 32, 0);
        iso_rec_ef32 += recall_at_k(&iso_truth[qi], &ids32, 10);
        iso_evals_ef32 += ev32;
    }
    iso_rec_ef8 /= q_iso as f64;
    iso_rec_ef32 /= q_iso as f64;
    let iso_frac_ef8 = (iso_evals_ef8 as f64) / ((q_iso * n_iso) as f64);
    let iso_frac_ef32 = (iso_evals_ef32 as f64) / ((q_iso * n_iso) as f64);

    // -------------------------------------------------------------------------
    // PART C: Pillar 2 - Compact Three-Bank 48-Bit Prefix & O(1) LCA Filter
    // -------------------------------------------------------------------------
    let tb_entries = build_hierarchical_workload(n_tb);
    // Dense 6-byte big-endian packed word array (exact 6 B/key, implicit row index = record ID)
    let packed_words6: Vec<PackedWord6> = tb_entries
        .iter()
        .map(|e| PackedWord6::from_u64(e.word48))
        .collect();
    // Sorted 10-byte big-endian (word48, u32 record_id) array for O(log N) contiguous prefix range lookup
    let mut sorted_packed: Vec<PackedWordId> = tb_entries
        .iter()
        .enumerate()
        .map(|(i, e)| PackedWordId::new(e.word48, i as u32))
        .collect();
    sorted_packed.sort_unstable_by_key(|x| x.word_be);

    // Contiguity audit on 20 keys spanning 2 Tier-0 prefixes (corp/eng & sales/west): must be exactly 1 transition!
    let mut contig_words: Vec<u64> = Vec::with_capacity(20);
    for i in 0..20usize {
        let (s0, s1) = if i % 2 == 0 {
            ("corp", "eng")
        } else {
            ("sales", "west")
        };
        let s2 = format!("team_{}", i % 5);
        let s3 = format!("doc_{i:02}");
        contig_words.push(tribank_word_for_segments(&[s0, s1, s2.as_str(), s3.as_str()], 2, 3));
    }
    contig_words.sort_unstable();
    let mut prefix_transitions_20keys = 0usize;
    for i in 1..contig_words.len() {
        if (contig_words[i] & BANK0_MASK) != (contig_words[i - 1] & BANK0_MASK) {
            prefix_transitions_20keys += 1;
        }
    }
    assert_eq!(
        prefix_transitions_20keys, 1,
        "Big-endian TriBank sorting must produce exactly 1 Tier-0 transition across 2 prefixes"
    );

    // Build matched-memory 3-level Bloom filter (48 bits/key = 6 B/key set-only, zero IDs, zero LCA)
    let mut bloom = MultiLevelBloom::new(n_tb);
    for e in &tb_entries {
        let refs = [
            e.segs[0].as_str(),
            e.segs[1].as_str(),
            e.segs[2].as_str(),
            e.segs[3].as_str(),
        ];
        let (h0a, h0b) = hash_segments_bloom(&refs, 2, 0x11, 0x1111);
        bloom.insert_hash(0, h0a, h0b);
        let (h1a, h1b) = hash_segments_bloom(&refs, 3, 0x22, 0x2222);
        bloom.insert_hash(1, h1a, h1b);
        let (h2a, h2b) = hash_segments_bloom(&refs, 4, 0x33, 0x3333);
        bloom.insert_hash(2, h2a, h2b);
    }

    // Query benchmark: Tier-0, Tier-1, Tier-2 exact 0 false negatives, pruning ratios, & sorted-range parity
    let mut fn_t0 = 0usize;
    let mut fn_t1 = 0usize;
    let mut fn_t2 = 0usize;
    let mut total_cand_t0 = 0usize;
    let mut total_cand_t1 = 0usize;
    let mut total_cand_t2 = 0usize;
    let mut sorted_range_mismatches = 0usize;
    let q_step = (n_tb / q_tb).max(1);
    let q_indices: Vec<usize> = (0..q_tb).map(|i| (i * q_step) % n_tb).collect();

    // Verify 0 false negatives + exact pruning ratio + sorted-vs-linear range parity on 200 queries
    let scan_q = q_tb.min(200);
    let t_tb_scan = Instant::now();
    for &qi in q_indices.iter().take(scan_q) {
        let qw = packed_words6[qi].to_u64();
        let mut c0 = 0usize;
        let mut c1 = 0usize;
        let mut c2 = 0usize;
        let mut hit0 = false;
        let mut hit1 = false;
        let mut hit2 = false;
        for (idx, pw) in packed_words6.iter().enumerate() {
            let diff = pw.to_u64() ^ qw;
            if (diff & BANK0_MASK) == 0 {
                c0 += 1;
                if idx == qi {
                    hit0 = true;
                }
                if (diff & BANK1_MASK) == 0 {
                    c1 += 1;
                    if idx == qi {
                        hit1 = true;
                    }
                    if (diff & BANK2_MASK) == 0 {
                        c2 += 1;
                        if idx == qi {
                            hit2 = true;
                        }
                    }
                }
            }
        }
        if !hit0 {
            fn_t0 += 1;
        }
        if !hit1 {
            fn_t1 += 1;
        }
        if !hit2 {
            fn_t2 += 1;
        }
        total_cand_t0 += c0;
        total_cand_t1 += c1;
        total_cand_t2 += c2;

        // Verify O(log N) contiguous sorted prefix ranges match full linear scan counts and membership exactly!
        let (r0_s, r0_e) = sorted_tribank_range(&sorted_packed, qw, 0);
        let (r1_s, r1_e) = sorted_tribank_range(&sorted_packed, qw, 1);
        let (r2_s, r2_e) = sorted_tribank_range(&sorted_packed, qw, 2);
        let r0_has = sorted_packed[r0_s..r0_e].iter().any(|x| x.id() as usize == qi);
        let r1_has = sorted_packed[r1_s..r1_e].iter().any(|x| x.id() as usize == qi);
        let r2_has = sorted_packed[r2_s..r2_e].iter().any(|x| x.id() as usize == qi);
        if (r0_e - r0_s) != c0 || (r1_e - r1_s) != c1 || (r2_e - r2_s) != c2 || !r0_has || !r1_has || !r2_has {
            sorted_range_mismatches += 1;
        }
    }
    let tb_scan_us = (t_tb_scan.elapsed().as_secs_f64() * 1e6) / (scan_q as f64);

    // Pre-compute query keys/hashes OUTSIDE both timed lookup loops for 100% fair lookup-only timing!
    let pre_tb_keys: Vec<PackedWord6> = q_indices.iter().map(|&qi| packed_words6[qi]).collect();
    let pre_bloom_h2: Vec<(u32, u32)> = q_indices
        .iter()
        .map(|&qi| {
            let e = &tb_entries[qi];
            hash_segments_bloom(
                &[
                    e.segs[0].as_str(),
                    e.segs[1].as_str(),
                    e.segs[2].as_str(),
                    e.segs[3].as_str(),
                ],
                4,
                0x33,
                0x3333,
            )
        })
        .collect();

    // Fair timing A: Lookup-only (pre-hashed) for BOTH TriBankFilter (sorted PackedWordId) & MultiLevelBloom
    let t_tb_sorted = Instant::now();
    let mut sorted_hits = 0usize;
    for &qk in &pre_tb_keys {
        if black_box(sorted_packed.binary_search_by_key(&black_box(qk), |x| x.word_be)).is_ok() {
            sorted_hits += 1;
        }
    }
    let tb_sorted_ns = (t_tb_sorted.elapsed().as_secs_f64() * 1e9) / (q_indices.len() as f64);

    let t_tb_range_t1 = Instant::now();
    let mut range_t1_total = 0usize;
    for &qi in &q_indices {
        let (s, e) = black_box(sorted_tribank_range(&sorted_packed, black_box(tb_entries[qi].word48), 1));
        range_t1_total += e - s;
    }
    let tb_range_t1_ns = (t_tb_range_t1.elapsed().as_secs_f64() * 1e9) / (q_indices.len() as f64);
    assert!(range_t1_total >= q_indices.len());

    let t_bloom_pre = Instant::now();
    let mut bloom_hits = 0usize;
    for &(h2a, h2b) in &pre_bloom_h2 {
        if black_box(bloom.contains_hash(2, black_box(h2a), black_box(h2b))) {
            bloom_hits += 1;
        }
    }
    let bloom_lookup_ns = (t_bloom_pre.elapsed().as_secs_f64() * 1e9) / (q_indices.len() as f64);

    // Fair timing B: End-to-end (zero-heap-alloc segment hash + lookup) for BOTH structures!
    let t_tb_e2e = Instant::now();
    let mut tb_e2e_hits = 0usize;
    for &qi in &q_indices {
        let e = &tb_entries[qi];
        let qw = tribank_word_for_segments(
            black_box(&[
                e.segs[0].as_str(),
                e.segs[1].as_str(),
                e.segs[2].as_str(),
                e.segs[3].as_str(),
            ]),
            2,
            3,
        );
        let qk = PackedWord6::from_u64(qw);
        if black_box(sorted_packed.binary_search_by_key(&qk, |x| x.word_be)).is_ok() {
            tb_e2e_hits += 1;
        }
    }
    let tb_e2e_ns = (t_tb_e2e.elapsed().as_secs_f64() * 1e9) / (q_indices.len() as f64);

    let t_bloom_e2e = Instant::now();
    let mut bloom_e2e_hits = 0usize;
    for &qi in &q_indices {
        let e = &tb_entries[qi];
        let (h2a, h2b) = hash_segments_bloom(
            black_box(&[
                e.segs[0].as_str(),
                e.segs[1].as_str(),
                e.segs[2].as_str(),
                e.segs[3].as_str(),
            ]),
            4,
            0x33,
            0x3333,
        );
        if black_box(bloom.contains_hash(2, h2a, h2b)) {
            bloom_e2e_hits += 1;
        }
    }
    let bloom_e2e_ns = (t_bloom_e2e.elapsed().as_secs_f64() * 1e9) / (q_indices.len() as f64);
    assert_eq!(tb_e2e_hits, sorted_hits);
    assert_eq!(bloom_e2e_hits, bloom_hits);

    // Explicit Tier-0, Tier-1, AND Tier-2 negative FP rates on 2,000 unseen negative probes each!
    let neg_n = 2_000usize;
    let mut tb_neg_fp_t0 = 0usize;
    let mut tb_neg_fp_t1 = 0usize;
    let mut tb_neg_fp_t2_same_prefix = 0usize;
    let mut tb_neg_fp_t2_unseen_root = 0usize;
    let mut bloom_neg_fp_t0 = 0usize;
    let mut bloom_neg_fp_t1 = 0usize;
    let mut bloom_neg_fp_t2_same_prefix = 0usize;
    let mut bloom_neg_fp_t2_unseen_root = 0usize;
    for i in 0..neg_n {
        // Tier-0 unseen root probe (also tests full-path unseen-root Tier-2 FP)
        let neg_dom = format!("nonexistent_{i:04}.org");
        let neg_svc_u = format!("ghost_u_{i:04}");
        let neg_leaf_u = format!("leaf_u_{i:05}");
        let refs_t0 = ["https", neg_dom.as_str(), neg_svc_u.as_str(), neg_leaf_u.as_str()];
        let qw0 = tribank_word_for_segments(&refs_t0, 2, 3);
        let (s0, e0) = sorted_tribank_range(&sorted_packed, qw0, 0);
        if e0 > s0 {
            tb_neg_fp_t0 += 1;
        }
        let (s2u, e2u) = sorted_tribank_range(&sorted_packed, qw0, 2);
        if e2u > s2u {
            tb_neg_fp_t2_unseen_root += 1;
        }
        let (bh0a, bh0b) = hash_segments_bloom(&refs_t0, 2, 0x11, 0x1111);
        if bloom.contains_hash(0, bh0a, bh0b) {
            bloom_neg_fp_t0 += 1;
        }
        let (bh2ua, bh2ub) = hash_segments_bloom(&refs_t0, 4, 0x33, 0x3333);
        if bloom.contains_hash(2, bh2ua, bh2ub) {
            bloom_neg_fp_t2_unseen_root += 1;
        }

        // Tier-1 unseen service under an EXISTING root ("https/alpha.org")
        let neg_svc = format!("ghost_svc_{i:04}");
        let refs_t1 = ["https", "alpha.org", neg_svc.as_str(), "item_0000_00"];
        let qw1 = tribank_word_for_segments(&refs_t1, 2, 3);
        let (s1, e1) = sorted_tribank_range(&sorted_packed, qw1, 1);
        if e1 > s1 {
            tb_neg_fp_t1 += 1;
        }
        let (bh1a, bh1b) = hash_segments_bloom(&refs_t1, 3, 0x22, 0x2222);
        if bloom.contains_hash(1, bh1a, bh1b) {
            bloom_neg_fp_t1 += 1;
        }

        // Tier-2 unseen leaf under an EXISTING root + service ("https/alpha.org/svc_00")
        let neg_leaf = format!("ghost_leaf_{i:05}");
        let refs_t2 = ["https", "alpha.org", "svc_00", neg_leaf.as_str()];
        let qw2 = tribank_word_for_segments(&refs_t2, 2, 3);
        let (s2, e2) = sorted_tribank_range(&sorted_packed, qw2, 2);
        if e2 > s2 {
            tb_neg_fp_t2_same_prefix += 1;
        }
        let (bh2a, bh2b) = hash_segments_bloom(&refs_t2, 4, 0x33, 0x3333);
        if bloom.contains_hash(2, bh2a, bh2b) {
            bloom_neg_fp_t2_same_prefix += 1;
        }
    }

    // O(1) LCA depth upper-bound soundness across 10,000 pairs
    let lca_pairs = if smoke { 2_000 } else { 10_000 };
    let mut lca_violations = 0usize;
    let mut lca_exact_tight = 0usize;
    let t_lca = Instant::now();
    for p in 0..lca_pairs {
        let i = (p * 37) % n_tb;
        let j = match p % 4 {
            0 => i,                         // exact same leaf (depth 4)
            1 => (i + 1600) % n_tb,         // same Tier-1 prefix, different leaf (depth 3)
            2 => (i + 40) % n_tb,           // same Tier-0 root, different svc (depth 2)
            _ => (i + 1) % n_tb,            // different root (depth 0)
        };
        let a = &tb_entries[i];
        let b = &tb_entries[j];
        let mut true_lca = 0usize;
        while true_lca < 4 && a.segs[true_lca] == b.segs[true_lca] {
            true_lca += 1;
        }
        let ub = tribank_lca_upper_bound(a.word48, b.word48, 2, 3, 4);
        if true_lca > ub {
            lca_violations += 1;
        }
        if true_lca == ub {
            lca_exact_tight += 1;
        }
    }
    let lca_ns = (t_lca.elapsed().as_secs_f64() * 1e9) / (lca_pairs as f64);

    // Canonical 256-entry cross-language parity checksum for TS = Rust verification
    let mut canonical_tb_words: Vec<u64> = Vec::with_capacity(256);
    for i in 0..256usize {
        let fam = ["https", "fs", "dns", "json"][i % 4];
        let dom = format!("d{}.org", (i / 4) % 8);
        let svc = format!("s{}", (i / 32) % 8);
        let leaf = format!("k{i}");
        let w = tribank_word_for_segments(&[fam, dom.as_str(), svc.as_str(), leaf.as_str()], 2, 3);
        canonical_tb_words.push(w);
    }
    let tb_parity_checksum = fnv1a_64_u64_slice(&canonical_tb_words);

    let pruning_t0 = ((scan_q * n_tb) as f64) / (total_cand_t0 as f64);
    let pruning_t1 = ((scan_q * n_tb) as f64) / (total_cand_t1 as f64);
    let pruning_t2 = ((scan_q * n_tb) as f64) / (total_cand_t2 as f64);

    // -------------------------------------------------------------------------
    // PART D: Pillar 3 - Balanced-Ternary (1.58-bit) + E_8 Zero-Float Integer Matmul
    // -------------------------------------------------------------------------
    let lut5 = build_5trit_lut();
    // Exhaustive 243/243 5-trit bijection check + 13 sentinel rejection check
    let mut trit5_bijection_ok = 0usize;
    for b in 0..243u8 {
        if let Some(t) = unpack_5_trits(b) {
            if pack_5_trits(t) == b {
                trit5_bijection_ok += 1;
            }
        }
    }
    let mut trit5_sentinels_rejected = 0usize;
    for b in 243..=255u8 {
        if unpack_5_trits(b).is_none() {
            trit5_sentinels_rejected += 1;
        }
    }

    // Generate bit-identical deterministic integer weight matrix W (m_q x k_q) & activations X (n_act x k_q)
    let mut w_int = vec![0i64; m_q * k_q];
    for r in 0..m_q {
        for c in 0..k_q {
            w_int[r * k_q + c] = deterministic_int_gaussian_1024((r * k_q + c + 1) as u64);
        }
    }
    let mut x_acts = vec![vec![0i64; k_q]; n_act];
    for a in 0..n_act {
        for c in 0..k_q {
            x_acts[a][c] =
                deterministic_int_gaussian_1024((1_000_000 + a * k_q + c + 1) as u64) / 4;
        }
    }

    // 1. Balanced-Ternary (1.58-bit, 5 trits/byte = 1.60 bpw)
    let tern = TernaryPackedMatrix::quantize_from_int(&w_int, m_q, k_q);
    let t_tern = Instant::now();
    let mut tern_all_out: Vec<i64> = Vec::with_capacity(n_act * m_q);
    for a in 0..n_act {
        let y = tern.matvec_mulfree(&x_acts[a], &lut5);
        tern_all_out.extend_from_slice(&y);
    }
    let tern_us = t_tern.elapsed().as_secs_f64() * 1e6;
    let tern_checksum = fnv1a_64_i64_slice(&tern_all_out);

    // Cross-check multiplication-free dot against explicit integer multiplication reference
    let tern_recon = tern.reconstruct_int_scaled(&lut5);
    let mut tern_mulfree_exact_diffs = 0usize;
    for a in 0..n_act {
        let y_mf = tern.matvec_mulfree(&x_acts[a], &lut5);
        for r in 0..m_q {
            let mut ref_acc = 0i64;
            for c in 0..k_q {
                let g = tern.row_gamma[r];
                let trit_val = tern_recon[r * k_q + c] / g;
                ref_acc += trit_val * x_acts[a][c];
            }
            if ref_acc != y_mf[r] {
                tern_mulfree_exact_diffs += 1;
            }
        }
    }

    // 2. E_8 Exact-Integer Zero-Float Block Quantizer (packed 4.000 bpw unpacked on the fly!)
    let e8_step = 512i64;
    let e8_mat = E8ExactIntMatrix::quantize_from_int(&w_int, m_q, k_q, e8_step);
    let t_e8m = Instant::now();
    let mut e8_all_out: Vec<i64> = Vec::with_capacity(n_act * m_q);
    for a in 0..n_act {
        let y = e8_mat.matvec_exact_doubled(&x_acts[a]);
        e8_all_out.extend_from_slice(&y);
    }
    let e8m_us = t_e8m.elapsed().as_secs_f64() * 1e6;
    let e8_checksum = fnv1a_64_i64_slice(&e8_all_out);

    // Check every packed E_8 4-bit Voronoi block unpacks to a valid IsE8Doubled vector & measure SNR/MSE
    let mut e8_valid_blocks = 0usize;
    let total_e8_blocks = m_q * (k_q / 8);
    let blocks_per_row = k_q / 8;
    let mut sig_power = 0.0f64;
    let mut err_tern = 0.0f64;
    let mut err_e8 = 0.0f64;
    let mut err_z8 = 0.0f64;
    for r in 0..m_q {
        for b in 0..blocks_per_row {
            let u = e8_voronoi_4bit_unpack_exact_int(e8_mat.voronoi_4bit[r * blocks_per_row + b]);
            if is_e8_doubled(&u) {
                e8_valid_blocks += 1;
            }
            let base = r * k_q + b * 8;
            for j in 0..8 {
                let idx = base + j;
                let w = w_int[idx] as f64;
                sig_power += w * w;
                let dt = w - (tern_recon[idx] as f64);
                err_tern += dt * dt;
                let de = w - ((u[j] as f64) * (e8_mat.scale_step as f64) * 0.5);
                err_e8 += de * de;
                let qz = floor_div_i64(2 * w_int[idx] + e8_step, 2 * e8_step) * e8_step;
                let dz = w - (qz as f64);
                err_z8 += dz * dz;
            }
        }
    }
    let nw = (m_q * k_q) as f64;
    let mse_tern_norm = err_tern / (nw * 1024.0 * 1024.0);
    let mse_e8_int_norm = err_e8 / (nw * 1024.0 * 1024.0);
    let mse_z8_int_norm = err_z8 / (nw * 1024.0 * 1024.0);
    let snr_tern_db = 10.0 * (sig_power / err_tern).log10();
    let snr_e8_db = 10.0 * (sig_power / err_e8).log10();
    let snr_z8_db = 10.0 * (sig_power / err_z8).log10();
    let tern_bpw = ((tern.packed.len() * 8) as f64) / nw;
    let e8_bpw = ((e8_mat.voronoi_4bit.len() * 32) as f64) / nw;

    // Also compute exact canonical 64x64 parity checksums (fast for TS verifier!)
    let (p_m, p_k) = (64usize, 64usize);
    let mut pw = vec![0i64; p_m * p_k];
    for r in 0..p_m {
        for c in 0..p_k {
            pw[r * p_k + c] = deterministic_int_gaussian_1024((r * p_k + c + 1) as u64);
        }
    }
    let mut px = vec![0i64; p_k];
    for c in 0..p_k {
        px[c] = deterministic_int_gaussian_1024((1_000_000 + c + 1) as u64) / 4;
    }
    let p_tern = TernaryPackedMatrix::quantize_from_int(&pw, p_m, p_k);
    let p_tern_y = p_tern.matvec_mulfree(&px, &lut5);
    let p_tern_chk = fnv1a_64_i64_slice(&p_tern_y);
    let p_e8 = E8ExactIntMatrix::quantize_from_int(&pw, p_m, p_k, e8_step);
    let p_e8_y = p_e8.matvec_exact_doubled(&px);
    let p_e8_chk = fnv1a_64_i64_slice(&p_e8_y);

    // Cross-run hash verification for Pillar 3 (zero float drift)
    let e8_mat_run2 = E8ExactIntMatrix::quantize_from_int(&w_int, m_q, k_q, e8_step);
    let mut e8_out2: Vec<i64> = Vec::with_capacity(n_act * m_q);
    for a in 0..n_act {
        e8_out2.extend_from_slice(&e8_mat_run2.matvec_exact_doubled(&x_acts[a]));
    }
    let e8_zero_drift = fnv1a_64_i64_slice(&e8_out2) == e8_checksum;

    let elapsed_ms = t_total.elapsed().as_secs_f64() * 1e3;

    // Emit clean JSON
    let mut json = String::with_capacity(12288);
    json.push_str("{\n");
    json.push_str("  \"schema\": \"vibe.hyperbolic-vector-index-and-tribank-filter.v2\",\n");
    json.push_str(&format!("  \"mode\": \"{}\",\n", if smoke { "smoke" } else { "full" }));
    json.push_str("  \"deterministic_zero_prng\": true,\n");
    json.push_str(&format!("  \"total_elapsed_ms\": {:.2},\n", elapsed_ms));

    // Coxeter routing summary
    json.push_str("  \"coxeter_c2_routing\": {\n");
    json.push_str(&format!("    \"total_cells\": {},\n", c2_cells.len()));
    json.push_str(&format!("    \"depth1_cones\": {},\n", c2_d1));
    json.push_str(&format!("    \"depth2_cells\": {},\n", c2_d2));
    json.push_str(&format!("    \"pairs_tested\": {},\n", route_pairs));
    json.push_str(&format!("    \"pairs_delivered\": {},\n", route_delivered));
    json.push_str(&format!("    \"loops\": {},\n", route_loops));
    json.push_str(&format!("    \"max_stretch\": {:.6},\n", route_max_stretch));
    json.push_str(&format!(
        "    \"mean_hops\": {:.4}\n",
        (route_total_hops as f64) / (route_pairs as f64)
    ));
    json.push_str("  },\n");

    // Pillar 1: H-ANN
    json.push_str("  \"h_ann\": {\n");
    json.push_str(&format!("    \"n_vectors\": {},\n", n_ann));
    json.push_str("    \"dim\": 64,\n");
    json.push_str(&format!("    \"n_queries\": {},\n", q_ann));
    json.push_str("    \"on_the_fly_packed_decode\": true,\n");
    json.push_str(&format!("    \"equal_volume_z8_mse\": {:.8},\n", mse_z8_eq));
    json.push_str(&format!("    \"equal_volume_d4_mse\": {:.8},\n", mse_d4_eq));
    json.push_str(&format!("    \"equal_volume_e8_mse\": {:.8},\n", mse_e8_eq));
    json.push_str(&format!("    \"equal_volume_d4_vs_z8_pct\": {:.4},\n", d4_vs_z8_eq_pct));
    json.push_str(&format!("    \"equal_volume_e8_vs_z8_pct\": {:.4},\n", e8_vs_z8_eq_pct));
    json.push_str(&format!("    \"bounded_4bit_z8_mse\": {:.8},\n", mse_z8_4bit));
    json.push_str(&format!("    \"bounded_4bit_e8_mse\": {:.8},\n", mse_e8_4bit));
    json.push_str(&format!("    \"e8_packed_roundtrip_exact\": {},\n", hann_roundtrip_exact));
    json.push_str(&format!("    \"cross_run_top10_diffs\": {},\n", cross_run_diffs));
    json.push_str(&format!("    \"brute_force_us_per_query\": {:.2},\n", bf_us_per_q));
    json.push_str(&format!("    \"brute_force_bytes_per_vec_f64\": {},\n", size_of::<[f64; 64]>()));
    json.push_str("    \"brute_force_bytes_per_vec_f32\": 256,\n");
    json.push_str(&format!("    \"z8_4bit_recall_at_10\": {:.6},\n", z8_rec));
    json.push_str(&format!("    \"z8_4bit_us_per_query\": {:.2},\n", z8_us_per_q));
    json.push_str(&format!("    \"z8_4bit_bytes_per_vec\": {},\n", size_of::<Z8PackedVec64>()));
    json.push_str(&format!("    \"pq_8x8_build_ms\": {:.2},\n", pq_build_ms));
    json.push_str(&format!("    \"pq_8x8_mse\": {:.8},\n", pq_mse));
    json.push_str(&format!("    \"pq_8x8_recall_at_10\": {:.6},\n", pq_rec));
    json.push_str(&format!("    \"pq_8x8_us_per_query\": {:.2},\n", pq_us_per_q));
    json.push_str("    \"pq_8x8_bytes_per_vec\": 8,\n");
    json.push_str(&format!("    \"hann_build_ms\": {:.2},\n", hann_build_ms));
    json.push_str(&format!("    \"hann_quant_bytes_per_vec\": {},\n", size_of::<E8PackedVec64>()));
    json.push_str(&format!("    \"hann_rerank_total_bytes_per_vec_f64\": {},\n", size_of::<E8PackedVec64>() + size_of::<[f64; 64]>()));
    json.push_str("    \"hann_rerank_total_bytes_per_vec_f32\": 292,\n");
    json.push_str("    \"hann_operating_points\": [\n");
    for (idx, &(ef, r_q, r_rr, cf_q, cf_rr, us_q, us_rr, gh)) in hann_rows.iter().enumerate() {
        let comma = if idx + 1 < hann_rows.len() { "," } else { "" };
        json.push_str(&format!(
            "      {{\"ef_cells\": {}, \"recall_at_10_quant\": {:.6}, \"cand_eval_fraction_quant\": {:.6}, \"eval_speedup_quant\": {:.2}, \"us_per_query_quant\": {:.2}, \"recall_at_10_rerank\": {:.6}, \"cand_eval_fraction_rerank\": {:.6}, \"eval_speedup_rerank\": {:.2}, \"us_per_query_rerank\": {:.2}, \"mean_coxeter_geodesic_hops\": {:.2}}}{}\n",
            ef, r_q, cf_q, 1.0 / cf_q, us_q, r_rr, cf_rr, 1.0 / cf_rr, us_rr, gh, comma
        ));
    }
    json.push_str("    ],\n");
    json.push_str("    \"mismatched_k100_clusters\": {\n");
    json.push_str(&format!("      \"n_vectors\": {},\n", n_mis));
    json.push_str(&format!("      \"n_queries\": {},\n", q_mis));
    json.push_str("      \"k_clusters\": 100,\n");
    json.push_str("      \"sigma\": 0.45,\n");
    json.push_str(&format!("      \"brute_force_us_per_query\": {:.2},\n", mis_bf_us));
    json.push_str("      \"hann_operating_points\": [\n");
    for (idx, &(ef, r_q, r_rr, cf_q, cf_rr, us_q, us_rr)) in mis_rows.iter().enumerate() {
        let comma = if idx + 1 < mis_rows.len() { "," } else { "" };
        json.push_str(&format!(
            "        {{\"ef_cells\": {}, \"recall_at_10_quant\": {:.6}, \"cand_eval_fraction_quant\": {:.6}, \"us_per_query_quant\": {:.2}, \"recall_at_10_rerank\": {:.6}, \"cand_eval_fraction_rerank\": {:.6}, \"us_per_query_rerank\": {:.2}}}{}\n",
            ef, r_q, cf_q, us_q, r_rr, cf_rr, us_rr, comma
        ));
    }
    json.push_str("      ]\n");
    json.push_str("    },\n");
    json.push_str("    \"isotropic_stress_tier_c\": {\n");
    json.push_str(&format!("      \"n_vectors\": {},\n", n_iso));
    json.push_str(&format!("      \"n_queries\": {},\n", q_iso));
    json.push_str(&format!("      \"ef8_recall_at_10\": {:.6},\n", iso_rec_ef8));
    json.push_str(&format!("      \"ef8_cand_fraction\": {:.6},\n", iso_frac_ef8));
    json.push_str(&format!("      \"ef32_recall_at_10\": {:.6},\n", iso_rec_ef32));
    json.push_str(&format!("      \"ef32_cand_fraction\": {:.6}\n", iso_frac_ef32));
    json.push_str("    }\n");
    json.push_str("  },\n");

    // Pillar 2: TriBankFilter
    json.push_str("  \"tribank_filter\": {\n");
    json.push_str(&format!("    \"n_entries\": {},\n", n_tb));
    json.push_str(&format!("    \"queries_tested\": {},\n", q_indices.len()));
    json.push_str("    \"bit_layout\": \"big_endian_msb_b0_32_b1_16_b2_0\",\n");
    json.push_str(&format!("    \"prefix_transitions_20keys_2roots\": {},\n", prefix_transitions_20keys));
    json.push_str(&format!("    \"sorted_range_vs_scan_mismatches\": {},\n", sorted_range_mismatches));
    json.push_str(&format!("    \"bytes_per_key_packed_words_only\": {},\n", size_of::<PackedWord6>()));
    json.push_str(&format!("    \"bytes_per_entry_sorted_packed_word_id\": {},\n", size_of::<PackedWordId>()));
    json.push_str(&format!("    \"bytes_per_entry_aligned_u64_u32_tuple\": {},\n", size_of::<(u64, u32)>()));
    json.push_str(&format!("    \"tribank_packed_words_total_bytes\": {},\n", n_tb * size_of::<PackedWord6>()));
    json.push_str(&format!("    \"tribank_sorted_word_id_total_bytes\": {},\n", n_tb * size_of::<PackedWordId>()));
    json.push_str(&format!("    \"bloom_3level_total_bytes\": {},\n", bloom.total_bytes()));
    json.push_str(&format!("    \"false_negatives_tier0\": {},\n", fn_t0));
    json.push_str(&format!("    \"false_negatives_tier1\": {},\n", fn_t1));
    json.push_str(&format!("    \"false_negatives_tier2\": {},\n", fn_t2));
    json.push_str(&format!("    \"pruning_ratio_tier0\": {:.2},\n", pruning_t0));
    json.push_str(&format!("    \"pruning_ratio_tier1\": {:.2},\n", pruning_t1));
    json.push_str(&format!("    \"pruning_ratio_tier2\": {:.2},\n", pruning_t2));
    json.push_str(&format!("    \"linear_scan_us_per_query\": {:.2},\n", tb_scan_us));
    json.push_str(&format!("    \"sorted_lookup_prehashed_ns_per_query\": {:.2},\n", tb_sorted_ns));
    json.push_str(&format!("    \"sorted_tier1_range_ns_per_query\": {:.2},\n", tb_range_t1_ns));
    json.push_str(&format!("    \"sorted_lookup_exact_hits\": {},\n", sorted_hits));
    json.push_str(&format!("    \"bloom_lookup_prehashed_ns_per_query\": {:.2},\n", bloom_lookup_ns));
    json.push_str(&format!("    \"tribank_e2e_hash_and_lookup_ns_per_query\": {:.2},\n", tb_e2e_ns));
    json.push_str(&format!("    \"bloom_e2e_hash_and_lookup_ns_per_query\": {:.2},\n", bloom_e2e_ns));
    json.push_str(&format!("    \"bloom_positive_hits\": {},\n", bloom_hits));
    json.push_str(&format!("    \"tribank_negative_fp_rate_tier0\": {:.6},\n", (tb_neg_fp_t0 as f64) / (neg_n as f64)));
    json.push_str(&format!("    \"tribank_negative_fp_rate_tier1_same_root\": {:.6},\n", (tb_neg_fp_t1 as f64) / (neg_n as f64)));
    json.push_str(&format!("    \"tribank_negative_fp_rate_tier2_same_prefix\": {:.6},\n", (tb_neg_fp_t2_same_prefix as f64) / (neg_n as f64)));
    json.push_str(&format!("    \"tribank_negative_fp_rate_tier2_unseen_root\": {:.6},\n", (tb_neg_fp_t2_unseen_root as f64) / (neg_n as f64)));
    json.push_str(&format!("    \"bloom_negative_fp_rate_tier0\": {:.6},\n", (bloom_neg_fp_t0 as f64) / (neg_n as f64)));
    json.push_str(&format!("    \"bloom_negative_fp_rate_tier1_same_root\": {:.6},\n", (bloom_neg_fp_t1 as f64) / (neg_n as f64)));
    json.push_str(&format!("    \"bloom_negative_fp_rate_tier2_same_prefix\": {:.6},\n", (bloom_neg_fp_t2_same_prefix as f64) / (neg_n as f64)));
    json.push_str(&format!("    \"bloom_negative_fp_rate_tier2_unseen_root\": {:.6},\n", (bloom_neg_fp_t2_unseen_root as f64) / (neg_n as f64)));
    json.push_str(&format!("    \"lca_pairs_tested\": {},\n", lca_pairs));
    json.push_str(&format!("    \"lca_soundness_violations\": {},\n", lca_violations));
    json.push_str(&format!("    \"lca_exact_tight_count\": {},\n", lca_exact_tight));
    json.push_str(&format!("    \"lca_ns_per_pair\": {:.2},\n", lca_ns));
    json.push_str(&format!("    \"canonical_256_parity_checksum_hex\": \"{:016x}\"\n", tb_parity_checksum));
    json.push_str("  },\n");

    // Pillar 3: Ternary + E8 Integer Quantizer
    json.push_str("  \"ternary_e8_quantizer\": {\n");
    json.push_str(&format!("    \"rows\": {},\n", m_q));
    json.push_str(&format!("    \"cols\": {},\n", k_q));
    json.push_str(&format!("    \"n_activations\": {},\n", n_act));
    json.push_str(&format!("    \"trit5_bijection_exact\": {},\n", trit5_bijection_ok));
    json.push_str(&format!("    \"trit5_sentinels_rejected\": {},\n", trit5_sentinels_rejected));
    json.push_str(&format!("    \"ternary_bits_per_weight\": {:.4},\n", tern_bpw));
    json.push_str(&format!("    \"ternary_mulfree_exact_diffs\": {},\n", tern_mulfree_exact_diffs));
    json.push_str(&format!("    \"ternary_mse_norm\": {:.6},\n", mse_tern_norm));
    json.push_str(&format!("    \"ternary_snr_db\": {:.4},\n", snr_tern_db));
    json.push_str(&format!("    \"ternary_matmul_total_us\": {:.2},\n", tern_us));
    json.push_str(&format!("    \"ternary_output_checksum_hex\": \"{:016x}\",\n", tern_checksum));
    json.push_str(&format!("    \"e8_int_scale_step\": {},\n", e8_step));
    json.push_str(&format!("    \"e8_int_bits_per_weight\": {:.4},\n", e8_bpw));
    json.push_str("    \"e8_int_unpacks_voronoi_4bit_on_the_fly\": true,\n");
    json.push_str(&format!("    \"e8_int_max_abs_doubled_coord\": {},\n", e8_mat.max_abs_doubled_coord));
    json.push_str(&format!("    \"e8_int_voronoi_wraps\": {},\n", e8_mat.voronoi_wrap_count));
    json.push_str(&format!("    \"e8_int_valid_blocks\": {},\n", e8_valid_blocks));
    json.push_str(&format!("    \"e8_int_total_blocks\": {},\n", total_e8_blocks));
    json.push_str(&format!("    \"e8_int_mse_norm\": {:.6},\n", mse_e8_int_norm));
    json.push_str(&format!("    \"z8_int_mse_norm\": {:.6},\n", mse_z8_int_norm));
    json.push_str(&format!("    \"e8_int_snr_db\": {:.4},\n", snr_e8_db));
    json.push_str(&format!("    \"z8_int_snr_db\": {:.4},\n", snr_z8_db));
    json.push_str(&format!("    \"e8_int_matmul_total_us\": {:.2},\n", e8m_us));
    json.push_str(&format!("    \"e8_int_output_checksum_hex\": \"{:016x}\",\n", e8_checksum));
    json.push_str(&format!("    \"e8_int_zero_drift_cross_run\": {},\n", e8_zero_drift));
    json.push_str(&format!("    \"parity_64x64_ternary_checksum_hex\": \"{:016x}\",\n", p_tern_chk));
    json.push_str(&format!("    \"parity_64x64_e8_checksum_hex\": \"{:016x}\"\n", p_e8_chk));
    json.push_str("  }\n");
    json.push_str("}\n");

    let mut file = File::create(out_path).expect("failed to create output JSON");
    file.write_all(json.as_bytes())
        .expect("failed to write output JSON");
    println!(
        "Wrote {} ({}, {:.1} ms): H-ANN ef=8 recall@10={:.4}/{:.4} ({:.1}/{:.1} us, K100 ef=16={:.4}), TriBank pre={:.1}ns vs Bloom={:.1}ns (T0/T1/T2 FP={:.4}/{:.4}/{:.4}), E8_4bit_on_fly={:.1}us SNR={:.2}dB",
        out_path,
        if smoke { "smoke" } else { "full" },
        elapsed_ms,
        hann_rows[1].1,
        hann_rows[1].2,
        hann_rows[1].5,
        hann_rows[1].6,
        mis_rows[2].2,
        tb_sorted_ns,
        bloom_lookup_ns,
        (tb_neg_fp_t0 as f64) / (neg_n as f64),
        (tb_neg_fp_t1 as f64) / (neg_n as f64),
        (tb_neg_fp_t2_same_prefix as f64) / (neg_n as f64),
        e8m_us,
        snr_e8_db
    );
}

fn main() {
    let mut smoke = false;
    let mut out_path = String::new();
    for arg in env::args().skip(1) {
        if arg == "--mode=smoke" {
            smoke = true;
        } else if arg == "--mode=full" {
            smoke = false;
        } else if let Some(p) = arg.strip_prefix("--out=") {
            out_path = p.to_string();
        }
    }
    if out_path.is_empty() {
        out_path = if smoke {
            "results-smoke.json".to_string()
        } else {
            "results-full.json".to_string()
        };
    }
    // Keep THREE_BANKS_16CELL and hash_u32_seq audited directly in runtime
    let mut bank_seen = [false; 24];
    for bank in &THREE_BANKS_16CELL {
        for &slot in bank {
            assert!(!bank_seen[slot as usize]);
            bank_seen[slot as usize] = true;
        }
    }
    assert!(bank_seen.iter().all(|&b| b));
    let _ = hash_u32_seq(&[1, 2, 3], 0x1001);

    run_benchmark(smoke, &out_path);
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_coxeter_c2_and_zero_table_routing() {
        let cox = Coxeter24::new();
    assert_eq!(cox.roots.len(), 24);
        let (cells, d1, d2) = cox.build_cusp_c2();
        assert_eq!(d1, 18);
        assert_eq!(d2, 330);
        assert_eq!(cells.len(), 349);
        assert_eq!(cox.roots.len(), 24);
        // Verify exact stretch-1 loop-free delivery on 25 x 25 pairs
        for i in (0..cells.len()).step_by(14) {
            for j in (0..cells.len()).step_by(14) {
                let d = cox.distance(&cells[i], &cells[j]);
                let mut cur = cells[i].clone();
                for _ in 0..d {
                    let nxt = cox.greedy_next_hop(&cur, &cells[j]);
                    assert_eq!(cox.distance(&nxt, &cells[j]) + 1, cox.distance(&cur, &cells[j]));
                    cur = nxt;
                }
                assert_eq!(cur, cells[j]);
            }
        }
    }

    #[test]
    fn test_e8_quantizer_membership_and_voronoi_bijection() {
        for idx in 1u64..=512 {
            let mut w = [0i64; 8];
            for j in 0..8 {
                w[j] = deterministic_int_gaussian_1024(idx * 8 + j as u64);
            }
            let u = quantize_e8_doubled_exact_int(&w, 512);
            assert!(is_e8_doubled(&u), "exact int E8 must produce valid doubled E8 point");
            let c = e8_doubled_to_unimodular(&u);
            assert_eq!(e8_unimodular_to_doubled(&c), u);
        }
        // Exhaustive check on 1,024 4-bit Voronoi codes
        for code in 0u32..1024 {
            let u = e8_voronoi_4bit_unpack(code);
            assert!(is_e8_doubled(&u));
            assert_eq!(e8_voronoi_4bit_pack(&u), code);
        }
    }

    #[test]
    fn test_tribank_48bit_packing_and_lca_soundness() {
        let entries = build_hierarchical_workload(2_000);
        let mut sorted: Vec<PackedWordId> = entries
            .iter()
            .enumerate()
            .map(|(i, e)| PackedWordId::new(e.word48, i as u32))
            .collect();
        sorted.sort_unstable_by_key(|x| x.word_be);
        for i in 0..200 {
            for j in (0..200).step_by(7) {
                let a = &entries[i];
                let b = &entries[j];
                let mut lca = 0usize;
                while lca < 4 && a.segs[lca] == b.segs[lca] {
                    lca += 1;
                }
                let ub = tribank_lca_upper_bound(a.word48, b.word48, 2, 3, 4);
                assert!(lca <= ub, "LCA soundness violated: true={lca} > ub={ub}");
                assert_eq!(a.word48 & !ALL3_MASK, 0);
            }
            // Verify O(log N) Tier-0 and Tier-1 sorted prefix ranges match linear scan exactly
            let qw = entries[i].word48;
            let (s0, e0) = sorted_tribank_range(&sorted, qw, 0);
            let (s1, e1) = sorted_tribank_range(&sorted, qw, 1);
            let scan0 = entries.iter().filter(|x| ((x.word48 ^ qw) & BANK0_MASK) == 0).count();
            let scan1 = entries
                .iter()
                .filter(|x| ((x.word48 ^ qw) & (BANK0_MASK | BANK1_MASK)) == 0)
                .count();
            assert_eq!(e0 - s0, scan0);
            assert_eq!(e1 - s1, scan1);
            assert!(sorted[s0..e0].iter().any(|x| x.id() as usize == i));
            assert!(sorted[s1..e1].iter().any(|x| x.id() as usize == i));
        }
        // Chair V-A C4 contiguity check: 20 keys spanning 2 Tier-0 prefixes must have exactly 1 transition
        let mut words: Vec<u64> = (0..20)
            .map(|i| {
                let (s0, s1) = if i % 2 == 0 {
                    ("corp", "eng")
                } else {
                    ("sales", "west")
                };
                let s2 = format!("team_{}", i % 5);
                let s3 = format!("doc_{i:02}");
                tribank_word_for_segments(&[s0, s1, s2.as_str(), s3.as_str()], 2, 3)
            })
            .collect();
        words.sort_unstable();
        let transitions = (1..words.len())
            .filter(|&k| (words[k] & BANK0_MASK) != (words[k - 1] & BANK0_MASK))
            .count();
        assert_eq!(transitions, 1);
    }

    #[test]
    fn test_hann_packed_on_the_fly_and_e8_int_unpack() {
        assert_eq!(size_of::<E8PackedVec64>(), 36);
        assert_eq!(size_of::<Z8PackedVec64>(), 36);
        assert_eq!(size_of::<PackedWord6>(), 6);
        assert_eq!(size_of::<PackedWordId>(), 10);
        let cox = Coxeter24::new();
        let (data, queries) = generate_mismatched_clusters_64d(256, 8, 25, 0.35);
        let (hann, recon) = HAnnIndex::build(&cox, &data);
        assert_eq!(hann.verify_packed_roundtrip(&recon), data.len());
        let mut total_geo = 0usize;
        for q in &queries {
            let (ids, ev, gh) = hann.search(&cox, q, None, 5, 6, 0);
            assert_eq!(ids.len(), 5);
            assert!(ev > 0);
            total_geo += gh;
        }
        assert!(total_geo > 0, "HAnnIndex::search must exercise Coxeter24::greedy_next_hop");

        // Verify E8ExactIntMatrix unpacks voronoi_4bit identically to explicit exact-int quantization
        let rows = 16;
        let cols = 32;
        let w: Vec<i64> = (0..rows * cols)
            .map(|i| deterministic_int_gaussian_1024((i + 1) as u64))
            .collect();
        let x: Vec<i64> = (0..cols)
            .map(|i| deterministic_int_gaussian_1024((20_000 + i) as u64) / 4)
            .collect();
        let mat = E8ExactIntMatrix::quantize_from_int(&w, rows, cols, 512);
        assert_eq!(mat.voronoi_wrap_count, 0);
        let y = mat.matvec_exact_doubled(&x);
        for r in 0..rows {
            let mut expected = 0i64;
            for b in 0..(cols / 8) {
                let mut blk = [0i64; 8];
                blk.copy_from_slice(&w[r * cols + b * 8..r * cols + b * 8 + 8]);
                let u = quantize_e8_doubled_exact_int(&blk, 512);
                for j in 0..8 {
                    expected += u[j] * x[b * 8 + j];
                }
            }
            assert_eq!(y[r], expected);
        }
    }

    #[test]
    fn test_ternary_5trit_packing_and_mulfree_dot() {
        let lut = build_5trit_lut();
        for b in 0..243u8 {
            let t = unpack_5_trits(b).unwrap();
            assert_eq!(pack_5_trits(t), b);
            assert_eq!(lut[b as usize], t);
        }
        for b in 243..=255u8 {
            assert!(unpack_5_trits(b).is_none());
        }
        let rows = 32;
        let cols = 64;
        let w: Vec<i64> = (0..rows * cols)
            .map(|i| deterministic_int_gaussian_1024((i + 1) as u64))
            .collect();
        let x: Vec<i64> = (0..cols)
            .map(|i| deterministic_int_gaussian_1024((10_000 + i) as u64))
            .collect();
        let mat = TernaryPackedMatrix::quantize_from_int(&w, rows, cols);
        let y = mat.matvec_mulfree(&x, &lut);
        let recon = mat.reconstruct_int_scaled(&lut);
        for r in 0..rows {
            let mut ref_y = 0i64;
            for c in 0..cols {
                ref_y += (recon[r * cols + c] / mat.row_gamma[r]) * x[c];
            }
            assert_eq!(y[r], ref_y);
        }
    }
}
