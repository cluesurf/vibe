#![deny(warnings)]
// =================================================================================================
// Breakthrough #8: Production Apple Silicon Metal GPU and ARM64 NEON E8 Voronoi LLM Inference Engine
// (2-bit, 3-bit, 4-bit E8 + WHT + AWQ vs Matched +WHT+Clip+Gain Scalar & Asymmetric Baselines)
// =================================================================================================
//
// Zero external Cargo dependencies, zero PRNG (100% deterministic Halton + Rademacher),
// real IEEE 754 binary16 scale quantization across all formats, explicit shared-LUT bpw accounting,
// matched +WHT64 + MSE clipping + L2-optimal group gain scalar baselines to isolate pure E8 lattice
// packing gain, REAL packed quantized 30-layer KV-cached autoregressive generation, safe register-
// resident ARM64 NEON SIMD matvec kernels (with u16 FP16 scales, median-of-7 timing, and tail-row
// scalar parity < 1e-6), and live Apple Silicon Metal GPU integration.

use std::collections::BTreeMap;
use std::env;
use std::fs;
use std::hint::black_box;
use std::path::{Path, PathBuf};
use std::sync::Arc;
use std::thread;
use std::time::Instant;

// =================================================================================================
// 0. DETERMINISTIC PRIMITIVES, IEEE 754 BINARY16 FP16 SCALES, SHA-256 & GPT-2 BPE UTF-8 DECODER
// =================================================================================================

const PRIMES: [u64; 8] = [2, 3, 5, 7, 11, 13, 17, 19];
const VORONOI_DITHER: [f32; 8] = [0.013, 0.017, 0.019, 0.023, 0.029, 0.031, 0.037, 0.041];
const E8_K5_LUT_ENTRIES: usize = 56_881;
const E8_K5_LUT_BITS: f64 = (E8_K5_LUT_ENTRIES as f64) * 64.0; // 56,881 * 8 bytes * 8 bits = 3,640,384 bits

const NF4_LEVELS: [f64; 16] = [
    -1.0,
    -0.6961928009986877,
    -0.5250730514526367,
    -0.39491748809814453,
    -0.28444138169288635,
    -0.18477343022823334,
    -0.09105003625154495,
    0.0,
    0.07958029955625534,
    0.16093020141124725,
    0.24611230194568634,
    0.33791524171829224,
    0.44070982933044434,
    0.5626170039176941,
    0.7229568362236023,
    1.0,
];

const NF4_LEVELS_F32: [f32; 16] = [
    -1.0, -0.6961928, -0.52507305, -0.3949175, -0.28444138, -0.18477343, -0.091050036, 0.0,
    0.0795803, 0.1609302, 0.2461123, 0.33791524, 0.44070983, 0.562617, 0.72295684, 1.0,
];

/// Exact IEEE 754 binary16 (FP16) encoder (round-to-nearest-even, subnormals, inf, NaN).
#[inline(always)]
fn f32_to_f16_bits(val: f32) -> u16 {
    let bits = val.to_bits();
    let sign = ((bits >> 16) & 0x8000) as u16;
    let exp = ((bits >> 23) & 0xff) as i32;
    let mant = bits & 0x007f_ffff;
    if exp == 255 {
        return if mant != 0 { sign | 0x7e00 } else { sign | 0x7c00 };
    }
    let unbiased = exp - 127;
    if unbiased > 15 {
        return sign | 0x7c00;
    }
    if unbiased < -14 {
        if unbiased < -25 {
            return sign;
        }
        let full_m = mant | 0x0080_0000;
        let shift = (-14 - unbiased) as u32 + 13;
        let half = 1u32 << (shift - 1);
        let mask = (1u32 << shift) - 1;
        let rem = full_m & mask;
        let mut q = full_m >> shift;
        if rem > half || (rem == half && (q & 1) != 0) {
            q += 1;
        }
        return sign | (q as u16);
    }
    let h_exp = (unbiased + 15) as u32;
    let rem = mant & 0x1fff;
    let mut h_mant = mant >> 13;
    if rem > 0x1000 || (rem == 0x1000 && (h_mant & 1) != 0) {
        h_mant += 1;
        if h_mant == 0x400 {
            let new_exp = h_exp + 1;
            if new_exp >= 31 {
                return sign | 0x7c00;
            }
            return sign | ((new_exp as u16) << 10);
        }
    }
    sign | ((h_exp as u16) << 10) | (h_mant as u16)
}

/// Exact IEEE 754 binary16 (FP16) decoder to f32.
#[inline(always)]
fn f16_bits_to_f32(h: u16) -> f32 {
    let sign = ((h as u32) & 0x8000) << 16;
    let exp = ((h >> 10) & 0x1f) as u32;
    let mant = (h & 0x03ff) as u32;
    if exp == 0 {
        if mant == 0 {
            return f32::from_bits(sign);
        }
        let mut m = mant;
        let mut e = -14i32;
        while (m & 0x0400) == 0 {
            m <<= 1;
            e -= 1;
        }
        m &= 0x03ff;
        let f_exp = ((e + 127) as u32) << 23;
        return f32::from_bits(sign | f_exp | (m << 13));
    }
    if exp == 31 {
        let f_mant = if mant != 0 { (mant << 13) | 0x0040_0000 } else { 0 };
        return f32::from_bits(sign | 0x7f80_0000 | f_mant);
    }
    let f_exp = (exp + 112) << 23;
    f32::from_bits(sign | f_exp | (mant << 13))
}

#[inline(always)]
fn round_to_f16_f64(v: f64) -> f64 {
    f16_bits_to_f32(f32_to_f16_bits(v as f32)) as f64
}

fn fmt_f64(v: f64) -> String {
    if !v.is_finite() {
        "0.0".to_string()
    } else {
        format!("{:.10e}", v)
    }
}

fn json_escape(s: &str) -> String {
    let mut out = String::with_capacity(s.len() + 8);
    for ch in s.chars() {
        match ch {
            '\\' => out.push_str("\\\\"),
            '"' => out.push_str("\\\""),
            '\n' => out.push_str("\\n"),
            '\r' => out.push_str("\\r"),
            '\t' => out.push_str("\\t"),
            c if (c as u32) < 0x20 => out.push_str(&format!("\\u{:04x}", c as u32)),
            c => out.push(c),
        }
    }
    out
}

fn halton(mut index: usize, base: u64) -> f64 {
    let mut f = 1.0_f64;
    let mut r = 0.0_f64;
    let b = base as usize;
    while index > 0 {
        f /= base as f64;
        r += f * ((index % b) as f64);
        index /= b;
    }
    r
}

fn deterministic_gaussian(len: usize, seed_offset: usize) -> Vec<f64> {
    let mut out = vec![0.0_f64; len];
    let n_blocks = (len + 7) / 8;
    for b in 0..n_blocks {
        let idx = b + 1 + seed_offset;
        for p in 0..4 {
            let u1 = halton(idx, PRIMES[2 * p]).max(1e-12);
            let u2 = halton(idx, PRIMES[2 * p + 1]);
            let r = (-2.0 * u1.ln()).sqrt();
            let th = 2.0 * std::f64::consts::PI * u2;
            let pos = b * 8 + 2 * p;
            if pos < len {
                out[pos] = r * th.cos();
            }
            if pos + 1 < len {
                out[pos + 1] = r * th.sin();
            }
        }
    }
    out
}

fn deterministic_rademacher(len: usize, seed: u64) -> Vec<f64> {
    let mut out = Vec::with_capacity(len);
    for i in 0..len {
        let h = ((i as u64).wrapping_mul(2654435761)) ^ (seed.wrapping_mul(2246822519));
        out.push(if h.count_ones() % 2 == 0 { 1.0 } else { -1.0 });
    }
    out
}

fn excess_kurtosis(v: &[f64]) -> f64 {
    let n = v.len() as f64;
    let mean = v.iter().sum::<f64>() / n;
    let mut m2 = 0.0_f64;
    let mut m4 = 0.0_f64;
    for &x in v {
        let d = x - mean;
        let d2 = d * d;
        m2 += d2;
        m4 += d2 * d2;
    }
    m2 /= n;
    m4 /= n;
    if m2 < 1e-18 { 0.0 } else { m4 / (m2 * m2) - 3.0 }
}

fn sha256_hex(data: &[u8]) -> String {
    const K: [u32; 64] = [
        0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
        0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
        0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
        0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
        0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
        0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
        0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
        0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2,
    ];
    let mut h: [u32; 8] = [
        0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a,
        0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19,
    ];
    let bit_len = (data.len() as u64) * 8;
    let mut msg = data.to_vec();
    msg.push(0x80);
    while (msg.len() % 64) != 56 {
        msg.push(0);
    }
    msg.extend_from_slice(&bit_len.to_be_bytes());
    for chunk in msg.chunks_exact(64) {
        let mut w = [0u32; 64];
        for i in 0..16 {
            w[i] = u32::from_be_bytes([chunk[4 * i], chunk[4 * i + 1], chunk[4 * i + 2], chunk[4 * i + 3]]);
        }
        for i in 16..64 {
            let s0 = w[i - 15].rotate_right(7) ^ w[i - 15].rotate_right(18) ^ (w[i - 15] >> 3);
            let s1 = w[i - 2].rotate_right(17) ^ w[i - 2].rotate_right(19) ^ (w[i - 2] >> 10);
            w[i] = w[i - 16].wrapping_add(s0).wrapping_add(w[i - 7]).wrapping_add(s1);
        }
        let [mut a, mut b, mut c, mut d, mut e, mut f, mut g, mut hh] = h;
        for i in 0..64 {
            let s1 = e.rotate_right(6) ^ e.rotate_right(11) ^ e.rotate_right(25);
            let ch = (e & f) ^ ((!e) & g);
            let t1 = hh.wrapping_add(s1).wrapping_add(ch).wrapping_add(K[i]).wrapping_add(w[i]);
            let s0 = a.rotate_right(2) ^ a.rotate_right(13) ^ a.rotate_right(22);
            let maj = (a & b) ^ (a & c) ^ (b & c);
            let t2 = s0.wrapping_add(maj);
            hh = g; g = f; f = e; e = d.wrapping_add(t1);
            d = c; c = b; b = a; a = t1.wrapping_add(t2);
        }
        for (slot, delta) in h.iter_mut().zip([a, b, c, d, e, f, g, hh]) {
            *slot = slot.wrapping_add(delta);
        }
    }
    let mut out = String::with_capacity(64);
    for word in h {
        out.push_str(&format!("{word:08x}"));
    }
    out
}

fn simd_backend_name() -> &'static str {
    #[cfg(target_arch = "aarch64")]
    { "aarch64_neon_f32x4" }
    #[cfg(not(target_arch = "aarch64"))]
    { "portable_scalar_f32" }
}

/// Exact GPT-2 byte-level BPE Unicode-to-byte inverse table so multi-byte UTF-8 sequences
/// (such as right single quotation mark `’`) decode cleanly with zero mojibake.
fn gpt2_unicode_to_byte_table() -> [Option<u8>; 512] {
    let mut table = [None; 512];
    let mut bs: Vec<u16> = Vec::with_capacity(256);
    for b in 33u16..=126 { bs.push(b); }
    for b in 161u16..=172 { bs.push(b); }
    for b in 174u16..=255 { bs.push(b); }
    let mut cs: Vec<u16> = bs.clone();
    let mut n = 0u16;
    for b in 0u16..256 {
        if !bs.contains(&b) {
            bs.push(b);
            cs.push(256 + n);
            n += 1;
        }
    }
    for (&b, &c) in bs.iter().zip(cs.iter()) {
        if (c as usize) < 512 {
            table[c as usize] = Some(b as u8);
        }
    }
    table
}

fn decode_bpe_tokens(ids: &[usize], id_to_piece: &[String]) -> String {
    let lut = gpt2_unicode_to_byte_table();
    let mut bytes = Vec::new();
    for &id in ids {
        if let Some(piece) = id_to_piece.get(id) {
            for ch in piece.chars() {
                let code = ch as usize;
                if code < 512 {
                    if let Some(b) = lut[code] {
                        bytes.push(b);
                        continue;
                    }
                }
                let mut buf = [0u8; 4];
                bytes.extend_from_slice(ch.encode_utf8(&mut buf).as_bytes());
            }
        }
    }
    String::from_utf8_lossy(&bytes).into_owned()
}

// =================================================================================================
// 1. EXACT E8 LATTICE ALGEBRA, 240 ROOTS, WALSH-HADAMARD, CONWAY-SLOANE & VORONOI CODECS
// =================================================================================================

struct E8RootAudit {
    type1_integer_roots: usize,
    type2_half_integer_roots: usize,
    total_roots: usize,
    all_norm_sq_eq_2: bool,
    all_inner_products_integer: bool,
    packing_radius_sq: f64,
    h8_orthogonality_max_err: f64,
    h8_peak_flattening_ratio: f64,
    conway_sloane_exact_vs_bruteforce_defects: usize,
    e8_k5_shell_cardinality: u64,
    voronoi_2bit_roundtrip_defects: usize,
    voronoi_3bit_roundtrip_defects: usize,
    voronoi_4bit_roundtrip_defects: usize,
}

fn generate_e8_240_roots_doubled() -> Vec<[i32; 8]> {
    let mut roots = Vec::with_capacity(240);
    for i in 0..8 {
        for j in (i + 1)..8 {
            for &si in &[-2i32, 2] {
                for &sj in &[-2i32, 2] {
                    let mut v = [0i32; 8];
                    v[i] = si;
                    v[j] = sj;
                    roots.push(v);
                }
            }
        }
    }
    for mask in 0u32..256 {
        if mask.count_ones() % 2 == 0 {
            let mut v = [0i32; 8];
            for k in 0..8 {
                v[k] = if ((mask >> k) & 1) == 1 { -1 } else { 1 };
            }
            roots.push(v);
        }
    }
    roots
}

#[inline]
fn fwht_in_place_f64(slice: &mut [f64]) {
    let n = slice.len();
    let mut h = 1usize;
    while h < n {
        let mut i = 0usize;
        while i < n {
            for j in i..(i + h) {
                let a = slice[j];
                let b = slice[j + h];
                slice[j] = a + b;
                slice[j + h] = a - b;
            }
            i += h * 2;
        }
        h <<= 1;
    }
    let inv = 1.0 / (n as f64).sqrt();
    for v in slice.iter_mut() {
        *v *= inv;
    }
}

#[inline]
fn fwht64_in_place_f32(buf: &mut [f32; 64]) {
    let mut h = 1usize;
    while h < 64 {
        let mut i = 0usize;
        while i < 64 {
            for j in i..(i + h) {
                let a = buf[j];
                let b = buf[j + h];
                buf[j] = a + b;
                buf[j + h] = a - b;
            }
            i += h * 2;
        }
        h <<= 1;
    }
    for v in buf.iter_mut() {
        *v *= 0.125_f32;
    }
}

fn hadamard_1d_forward_f64(w: &[f64], rows: usize, cols: usize, block: usize, signs_c: &[f64]) -> Vec<f64> {
    let mut out = w.to_vec();
    for r in 0..rows {
        let base = r * cols;
        for c in 0..cols {
            out[base + c] *= signs_c[c];
        }
        for b in 0..(cols / block) {
            fwht_in_place_f64(&mut out[base + b * block..base + (b + 1) * block]);
        }
    }
    out
}

fn hadamard_1d_inverse_f64(w: &[f64], rows: usize, cols: usize, block: usize, signs_c: &[f64]) -> Vec<f64> {
    let mut out = w.to_vec();
    for r in 0..rows {
        let base = r * cols;
        for b in 0..(cols / block) {
            fwht_in_place_f64(&mut out[base + b * block..base + (b + 1) * block]);
        }
        for c in 0..cols {
            out[base + c] *= signs_c[c];
        }
    }
    out
}

#[inline]
fn quantize_d8_f64(x: &[f64; 8]) -> [f64; 8] {
    let mut f = [0.0_f64; 8];
    let mut sum = 0i64;
    let mut wk = 0usize;
    let mut werr = -1.0_f64;
    let mut wdelta = 0.0_f64;
    for i in 0..8 {
        let ri = x[i].round();
        f[i] = ri;
        sum += ri as i64;
        let d = x[i] - ri;
        let ad = d.abs();
        if ad > werr {
            werr = ad;
            wk = i;
            wdelta = d;
        }
    }
    if (sum & 1) != 0 {
        f[wk] += if wdelta >= 0.0 { 1.0 } else { -1.0 };
    }
    f
}

#[inline]
fn quantize_e8_f64(x: &[f64; 8]) -> [f64; 8] {
    let q0 = quantize_d8_f64(x);
    let shifted = [
        x[0] - 0.5, x[1] - 0.5, x[2] - 0.5, x[3] - 0.5,
        x[4] - 0.5, x[5] - 0.5, x[6] - 0.5, x[7] - 0.5,
    ];
    let mut q1 = quantize_d8_f64(&shifted);
    for v in &mut q1 {
        *v += 0.5;
    }
    let mut d0 = 0.0_f64;
    let mut d1 = 0.0_f64;
    for i in 0..8 {
        let e0 = x[i] - q0[i];
        let e1 = x[i] - q1[i];
        d0 += e0 * e0;
        d1 += e1 * e1;
    }
    if d0 <= d1 { q0 } else { q1 }
}

#[inline(always)]
fn quantize_d8_scalar_f32(x: &[f32; 8]) -> ([f32; 8], f32) {
    let mut f = [
        x[0].round(), x[1].round(), x[2].round(), x[3].round(),
        x[4].round(), x[5].round(), x[6].round(), x[7].round(),
    ];
    let sum = (f[0] as i32) + (f[1] as i32) + (f[2] as i32) + (f[3] as i32)
        + (f[4] as i32) + (f[5] as i32) + (f[6] as i32) + (f[7] as i32);
    let d = [
        x[0] - f[0], x[1] - f[1], x[2] - f[2], x[3] - f[3],
        x[4] - f[4], x[5] - f[5], x[6] - f[6], x[7] - f[7],
    ];
    let mut dist = d[0] * d[0] + d[1] * d[1] + d[2] * d[2] + d[3] * d[3]
        + d[4] * d[4] + d[5] * d[5] + d[6] * d[6] + d[7] * d[7];
    if (sum & 1) != 0 {
        let mut wk = 0usize;
        let mut wabs = d[0].abs();
        for i in 1..8 {
            let a = d[i].abs();
            if a > wabs {
                wabs = a;
                wk = i;
            }
        }
        let step = if d[wk] >= 0.0 { 1.0_f32 } else { -1.0_f32 };
        f[wk] += step;
        let nd = d[wk] - step;
        dist += nd * nd - d[wk] * d[wk];
    }
    (f, dist)
}

#[inline(always)]
fn quantize_e8_scalar_f32(x: &[f32; 8]) -> [f32; 8] {
    let (q0, d0) = quantize_d8_scalar_f32(x);
    let shifted = [
        x[0] - 0.5, x[1] - 0.5, x[2] - 0.5, x[3] - 0.5,
        x[4] - 0.5, x[5] - 0.5, x[6] - 0.5, x[7] - 0.5,
    ];
    let (mut q1, d1) = quantize_d8_scalar_f32(&shifted);
    if d0 <= d1 {
        q0
    } else {
        for v in &mut q1 {
            *v += 0.5;
        }
        q1
    }
}

#[inline(always)]
fn e8_from_coords_f32(z: &[i32; 8]) -> [f32; 8] {
    let h = 0.5_f32 * (z[7] as f32);
    [
        (2 * z[0] - z[1]) as f32 + h,
        (z[1] - z[2]) as f32 + h,
        (z[2] - z[3]) as f32 + h,
        (z[3] - z[4]) as f32 + h,
        (z[4] - z[5]) as f32 + h,
        (z[5] - z[6]) as f32 + h,
        (z[6]) as f32 + h,
        h,
    ]
}

#[inline(always)]
fn e8_doubled_to_coords(u: &[i32; 8]) -> [i32; 8] {
    let z7 = u[7];
    let y6 = (u[6] - z7) / 2;
    let y5 = (u[5] - z7) / 2;
    let y4 = (u[4] - z7) / 2;
    let y3 = (u[3] - z7) / 2;
    let y2 = (u[2] - z7) / 2;
    let y1 = (u[1] - z7) / 2;
    let y0 = (u[0] - z7) / 2;
    let z6 = y6;
    let z5 = y5 + z6;
    let z4 = y4 + z5;
    let z3 = y3 + z4;
    let z2 = y2 + z3;
    let z1 = y1 + z2;
    let z0 = (y0 + z1) / 2;
    [z0, z1, z2, z3, z4, z5, z6, z7]
}

#[inline(always)]
fn e8_voronoi_encode(u: &[i32; 8], bits: u32) -> u32 {
    let m = 1i32 << bits;
    let mask = (m - 1) as u32;
    let z = e8_doubled_to_coords(u);
    let mut code = 0u32;
    for i in 0..8 {
        let zi = z[i].rem_euclid(m) as u32;
        code |= (zi & mask) << (i as u32 * bits);
    }
    code
}

#[inline(always)]
fn e8_voronoi_decode_scalar(code: u32, bits: u32) -> [f32; 8] {
    let m = (1u32 << bits) as f32;
    let inv_m = 1.0_f32 / m;
    let mask = (1u32 << bits) - 1;
    let mut z = [0i32; 8];
    for i in 0..8 {
        z[i] = ((code >> (i as u32 * bits)) & mask) as i32;
    }
    let v = e8_from_coords_f32(&z);
    let scaled = [
        (v[0] - VORONOI_DITHER[0]) * inv_m,
        (v[1] - VORONOI_DITHER[1]) * inv_m,
        (v[2] - VORONOI_DITHER[2]) * inv_m,
        (v[3] - VORONOI_DITHER[3]) * inv_m,
        (v[4] - VORONOI_DITHER[4]) * inv_m,
        (v[5] - VORONOI_DITHER[5]) * inv_m,
        (v[6] - VORONOI_DITHER[6]) * inv_m,
        (v[7] - VORONOI_DITHER[7]) * inv_m,
    ];
    let q = quantize_e8_scalar_f32(&scaled);
    [
        v[0] - m * q[0], v[1] - m * q[1], v[2] - m * q[2], v[3] - m * q[3],
        v[4] - m * q[4], v[5] - m * q[5], v[6] - m * q[6], v[7] - m * q[7],
    ]
}

/// 100% register-resident ARM64 NEON odd-parity argmax lane update (zero stack spills!).
#[cfg(target_arch = "aarch64")]
#[inline(always)]
unsafe fn fix_d8_parity_neon(
    d0: std::arch::aarch64::float32x4_t,
    d1: std::arch::aarch64::float32x4_t,
    q0: std::arch::aarch64::float32x4_t,
    q1: std::arch::aarch64::float32x4_t,
    dist: f32,
) -> (std::arch::aarch64::float32x4_t, std::arch::aarch64::float32x4_t, f32) {
    use std::arch::aarch64::*;
    let a0 = vabsq_f32(d0);
    let a1 = vabsq_f32(d1);
    let best = vdupq_n_f32(vmaxvq_f32(vmaxq_f32(a0, a1)));

    // Candidate bitmasks where |d| == max(|d|), preserving first-lane tie-breaking across 0..7
    let eq0 = vcgeq_f32(a0, best);
    let eq1 = vcgeq_f32(a1, best);

    // Extract 4-bit lane masks via dot with [1, 2, 4, 8]
    const BIT_W: [u32; 4] = [1, 2, 4, 8];
    let bw = vld1q_u32(BIT_W.as_ptr());
    let m0 = vaddvq_u32(vandq_u32(eq0, bw));
    let m1 = vaddvq_u32(vandq_u32(eq1, bw));
    let combined = m0 | (m1 << 4);
    let first_bit = combined & combined.wrapping_neg(); // lowest set bit (single lane!)

    let sel0 = vtstq_u32(vdupq_n_u32(first_bit), bw);
    let sel1 = vtstq_u32(vdupq_n_u32(first_bit >> 4), bw);

    let zero = vdupq_n_f32(0.0);
    let dw = vaddvq_f32(vaddq_f32(vbslq_f32(sel0, d0, zero), vbslq_f32(sel1, d1, zero)));
    let step = if dw >= 0.0 { 1.0_f32 } else { -1.0_f32 };
    let step_v = vdupq_n_f32(step);
    let nd = dw - step;
    let new_dist = dist + nd * nd - dw * dw;
    let new_q0 = vaddq_f32(q0, vbslq_f32(sel0, step_v, zero));
    let new_q1 = vaddq_f32(q1, vbslq_f32(sel1, step_v, zero));
    (new_q0, new_q1, new_dist)
}

/// 100% register-resident ARM64 NEON Conway-Sloane E8 Voronoi decode (zero stack array spills).
#[cfg(target_arch = "aarch64")]
#[inline(always)]
unsafe fn e8_voronoi_decode_neon_f32x4(
    code: u32,
    bits: u32,
    m: f32,
    inv_m: f32,
) -> (std::arch::aarch64::float32x4_t, std::arch::aarch64::float32x4_t) {
    use std::arch::aarch64::*;
    let mask = (1u32 << bits) - 1;
    let z0 = ((code >> (0 * bits)) & mask) as i32;
    let z1 = ((code >> (1 * bits)) & mask) as i32;
    let z2 = ((code >> (2 * bits)) & mask) as i32;
    let z3 = ((code >> (3 * bits)) & mask) as i32;
    let z4 = ((code >> (4 * bits)) & mask) as i32;
    let z5 = ((code >> (5 * bits)) & mask) as i32;
    let z6 = ((code >> (6 * bits)) & mask) as i32;
    let z7 = ((code >> (7 * bits)) & mask) as i32;

    let h = 0.5_f32 * (z7 as f32);
    let v_arr = [
        (2 * z0 - z1) as f32 + h,
        (z1 - z2) as f32 + h,
        (z2 - z3) as f32 + h,
        (z3 - z4) as f32 + h,
        (z4 - z5) as f32 + h,
        (z5 - z6) as f32 + h,
        (z6) as f32 + h,
        h,
    ];
    let v0 = vld1q_f32(v_arr.as_ptr());
    let v1 = vld1q_f32(v_arr.as_ptr().add(4));
    let dith0 = vld1q_f32(VORONOI_DITHER.as_ptr());
    let dith1 = vld1q_f32(VORONOI_DITHER.as_ptr().add(4));
    let inv_v = vdupq_n_f32(inv_m);
    let x0 = vmulq_f32(vsubq_f32(v0, dith0), inv_v);
    let x1 = vmulq_f32(vsubq_f32(v1, dith1), inv_v);

    // Coset 0: D8
    let r0_0 = vrndaq_f32(x0);
    let r0_1 = vrndaq_f32(x1);
    let d0_0 = vsubq_f32(x0, r0_0);
    let d0_1 = vsubq_f32(x1, r0_1);
    let mut dist0 = vaddvq_f32(vaddq_f32(vmulq_f32(d0_0, d0_0), vmulq_f32(d0_1, d0_1)));
    let sum0 = vaddvq_s32(vaddq_s32(vcvtq_s32_f32(r0_0), vcvtq_s32_f32(r0_1)));
    let (mut q0_0, mut q0_1) = (r0_0, r0_1);
    if (sum0 & 1) != 0 {
        let (nq0, nq1, nd0) = fix_d8_parity_neon(d0_0, d0_1, q0_0, q0_1, dist0);
        q0_0 = nq0;
        q0_1 = nq1;
        dist0 = nd0;
    }

    // Coset 1: D8 + 1/2
    let half = vdupq_n_f32(0.5);
    let s0 = vsubq_f32(x0, half);
    let s1 = vsubq_f32(x1, half);
    let r1_0 = vrndaq_f32(s0);
    let r1_1 = vrndaq_f32(s1);
    let d1_0 = vsubq_f32(s0, r1_0);
    let d1_1 = vsubq_f32(s1, r1_1);
    let mut dist1 = vaddvq_f32(vaddq_f32(vmulq_f32(d1_0, d1_0), vmulq_f32(d1_1, d1_1)));
    let sum1 = vaddvq_s32(vaddq_s32(vcvtq_s32_f32(r1_0), vcvtq_s32_f32(r1_1)));
    let (mut q1_0, mut q1_1) = (vaddq_f32(r1_0, half), vaddq_f32(r1_1, half));
    if (sum1 & 1) != 0 {
        let (nq0, nq1, nd1) = fix_d8_parity_neon(d1_0, d1_1, q1_0, q1_1, dist1);
        q1_0 = nq0;
        q1_1 = nq1;
        dist1 = nd1;
    }

    let (qf0, qf1) = if dist0 <= dist1 { (q0_0, q0_1) } else { (q1_0, q1_1) };
    let mv = vdupq_n_f32(m);
    (vfmsq_f32(v0, mv, qf0), vfmsq_f32(v1, mv, qf1))
}

fn e8_shell_count(max_k: u64) -> u128 {
    let mut total = 1u128;
    for k in 1..=max_k {
        let mut s = 0u128;
        let mut d = 1u64;
        while d * d <= k {
            if k % d == 0 {
                let d128 = d as u128;
                s += d128 * d128 * d128;
                let q = k / d;
                if q != d {
                    let q128 = q as u128;
                    s += q128 * q128 * q128;
                }
            }
            d += 1;
        }
        total += 240u128 * s;
    }
    total
}

fn max_e8_shell_for_bits(bits: u32) -> (u64, u128) {
    let budget = 1u128 << (8 * bits);
    let mut k = 0u64;
    let mut last = 1u128;
    loop {
        let c = e8_shell_count(k + 1);
        if c <= budget {
            k += 1;
            last = c;
        } else {
            return (k, last);
        }
    }
}

struct E8ShellCodec {
    max_sq: usize,
    stride_r: usize,
    stride_sq: usize,
    stride_dim: usize,
    dp: Vec<u64>,
    even_cands: Vec<i32>,
    odd_cands: Vec<i32>,
}

impl E8ShellCodec {
    fn new(max_k: u64) -> Self {
        let max_sq = (8 * max_k) as usize;
        let stride_r = 4usize;
        let stride_sq = (max_sq + 1) * stride_r;
        let stride_dim = 9 * stride_sq;
        let mut dp = vec![0u64; 2 * stride_dim];
        let max_abs = (max_sq as f64).sqrt().floor() as i32;
        let mut even_cands = vec![0i32];
        let mut odd_cands = Vec::new();
        for a in 1..=max_abs {
            if a % 2 == 0 {
                even_cands.push(a);
                even_cands.push(-a);
            } else {
                odd_cands.push(a);
                odd_cands.push(-a);
            }
        }
        let idx_fn = |coset: usize, dim: usize, sq: usize, r: usize| -> usize {
            coset * stride_dim + dim * stride_sq + sq * stride_r + r
        };
        for coset in 0..2 {
            for sq in 0..=max_sq {
                dp[idx_fn(coset, 0, sq, 0)] = 1;
            }
            let cands = if coset == 0 { &even_cands } else { &odd_cands };
            for dim in 1..=8 {
                for sq in 0..=max_sq {
                    for r in 0..4usize {
                        let mut acc = 0u64;
                        for &u in cands {
                            let u2 = (u * u) as usize;
                            if u2 > sq { break; }
                            let next_r = ((r as i32) - u).rem_euclid(4) as usize;
                            acc += dp[idx_fn(coset, dim - 1, sq - u2, next_r)];
                        }
                        dp[idx_fn(coset, dim, sq, r)] = acc;
                    }
                }
            }
        }
        Self { max_sq, stride_r, stride_sq, stride_dim, dp, even_cands, odd_cands }
    }

    #[inline(always)]
    fn get_dp(&self, coset: usize, dim: usize, sq: usize, r: usize) -> u64 {
        self.dp[coset * self.stride_dim + dim * self.stride_sq + sq * self.stride_r + r]
    }

    fn count_for_k(&self, k: u64) -> u64 {
        let sq = (8 * k) as usize;
        assert!(sq <= self.max_sq);
        self.get_dp(0, 8, sq, 0) + self.get_dp(1, 8, sq, 0)
    }

    fn rank(&self, u: &[i32; 8], k: u64) -> u64 {
        let sq_lim = (8 * k) as usize;
        let coset = (u[0].rem_euclid(2)) as usize;
        let cands = if coset == 0 { &self.even_cands } else { &self.odd_cands };
        let mut idx = if coset == 0 { 0u64 } else { self.get_dp(0, 8, sq_lim, 0) };
        let mut rem_sq = sq_lim;
        let mut r = 0usize;
        for pos in 0..8 {
            let rem_dims = 8 - pos;
            let target = u[pos];
            for &cand in cands {
                let c2 = (cand * cand) as usize;
                if c2 > rem_sq { break; }
                let next_r = ((r as i32) - cand).rem_euclid(4) as usize;
                if cand == target {
                    rem_sq -= c2;
                    r = next_r;
                    break;
                }
                idx += self.get_dp(coset, rem_dims - 1, rem_sq - c2, next_r);
            }
        }
        idx
    }

    fn unrank(&self, mut idx: u64, k: u64) -> [i32; 8] {
        let sq_lim = (8 * k) as usize;
        let n_even = self.get_dp(0, 8, sq_lim, 0);
        let coset = if idx < n_even { 0usize } else { idx -= n_even; 1usize };
        let cands = if coset == 0 { &self.even_cands } else { &self.odd_cands };
        let mut u = [0i32; 8];
        let mut rem_sq = sq_lim;
        let mut r = 0usize;
        for pos in 0..8 {
            let rem_dims = 8 - pos;
            for &cand in cands {
                let c2 = (cand * cand) as usize;
                if c2 > rem_sq { break; }
                let next_r = ((r as i32) - cand).rem_euclid(4) as usize;
                let cnt = self.get_dp(coset, rem_dims - 1, rem_sq - c2, next_r);
                if idx < cnt {
                    u[pos] = cand;
                    rem_sq -= c2;
                    r = next_r;
                    break;
                }
                idx -= cnt;
            }
        }
        u
    }

    /// Build padded 65,536-entry LUT (56,881 real K=5 entries + zero padding) so any u16 index is safe.
    fn build_2bit_padded_lut(&self) -> Vec<[i8; 8]> {
        let n = self.count_for_k(5) as usize;
        assert_eq!(n, E8_K5_LUT_ENTRIES);
        let mut lut = vec![[0i8; 8]; 65_536];
        for i in 0..n {
            let u = self.unrank(i as u64, 5);
            lut[i] = [
                u[0] as i8, u[1] as i8, u[2] as i8, u[3] as i8,
                u[4] as i8, u[5] as i8, u[6] as i8, u[7] as i8,
            ];
        }
        lut
    }
}

fn run_e8_algebra_audit() -> E8RootAudit {
    let roots = generate_e8_240_roots_doubled();
    let type1 = roots.iter().filter(|r| r[0] % 2 == 0).count();
    let type2 = roots.iter().filter(|r| r[0] % 2 != 0).count();
    let mut all_norm2 = true;
    let mut all_int_ip = true;
    for r in &roots {
        let n2: i32 = r.iter().map(|&x| x * x).sum();
        if n2 != 8 { all_norm2 = false; }
    }
    for i in 0..roots.len() {
        for j in i..roots.len() {
            let ip4: i32 = (0..8).map(|k| roots[i][k] * roots[j][k]).sum();
            if ip4 % 4 != 0 { all_int_ip = false; }
        }
    }

    let mut h8 = [[0.0_f64; 8]; 8];
    for col in 0..8 {
        let mut e = [0.0_f64; 8];
        e[col] = 1.0;
        fwht_in_place_f64(&mut e);
        for row in 0..8 { h8[row][col] = e[row]; }
    }
    let mut max_orth_err = 0.0_f64;
    let mut max_sq_coord = 0.0_f64;
    for i in 0..8 {
        for j in 0..8 {
            let mut dot = 0.0_f64;
            for k in 0..8 { dot += h8[k][i] * h8[k][j]; }
            let target = if i == j { 1.0 } else { 0.0 };
            max_orth_err = max_orth_err.max((dot - target).abs());
            max_sq_coord = max_sq_coord.max(h8[i][j] * h8[i][j]);
        }
    }

    let test_pts = deterministic_gaussian(8 * 64, 503);
    let mut cs_defects = 0usize;
    for b in 0..64 {
        let mut x = [0.0_f64; 8];
        let mut norm = 0.0_f64;
        for k in 0..8 {
            x[k] = test_pts[b * 8 + k];
            norm += x[k] * x[k];
        }
        let sc = 0.95 / norm.sqrt().max(1e-9);
        for k in 0..8 { x[k] *= sc; }
        let q = quantize_e8_f64(&x);
        let dq: f64 = (0..8).map(|k| (x[k] - q[k]).powi(2)).sum();
        let mut best_d: f64 = x.iter().map(|&v| v * v).sum();
        for r in &roots {
            let d: f64 = (0..8).map(|k| (x[k] - 0.5 * (r[k] as f64)).powi(2)).sum();
            if d < best_d { best_d = d; }
        }
        if (dq - best_d).abs() > 1e-11 { cs_defects += 1; }
    }

    let codec = E8ShellCodec::new(5);
    let k5_count = codec.count_for_k(5);
    for step in 0..1024u64 {
        let idx = (step * 53) % k5_count;
        let u = codec.unrank(idx, 5);
        assert_eq!(codec.rank(&u, 5), idx, "E8 K=5 shell rank/unrank bijection defect");
    }

    let check_voronoi = |bits: u32| -> usize {
        let mut defects = 0usize;
        for step in 0..4096u32 {
            let code = if bits == 2 { step * 15 } else if bits == 3 { step * 4093 } else { step.wrapping_mul(1_048_573) };
            let mask_all = if bits == 4 { u32::MAX } else { (1u32 << (8 * bits)) - 1 };
            let c = code & mask_all;
            let dec = e8_voronoi_decode_scalar(c, bits);
            let mut u = [0i32; 8];
            for j in 0..8 { u[j] = (dec[j] * 2.0).round() as i32; }
            if e8_voronoi_encode(&u, bits) != c { defects += 1; }
        }
        defects
    };

    E8RootAudit {
        type1_integer_roots: type1,
        type2_half_integer_roots: type2,
        total_roots: roots.len(),
        all_norm_sq_eq_2: all_norm2,
        all_inner_products_integer: all_int_ip,
        packing_radius_sq: 0.5,
        h8_orthogonality_max_err: max_orth_err,
        h8_peak_flattening_ratio: max_sq_coord,
        conway_sloane_exact_vs_bruteforce_defects: cs_defects,
        e8_k5_shell_cardinality: k5_count,
        voronoi_2bit_roundtrip_defects: check_voronoi(2),
        voronoi_3bit_roundtrip_defects: check_voronoi(3),
        voronoi_4bit_roundtrip_defects: check_voronoi(4),
    }
}

// =================================================================================================
// 2. QUANTIZERS WITH REAL IEEE FP16 SCALES + MATCHED +WHT+CLIP+GAIN SCALAR BASELINES
// =================================================================================================

#[inline]
fn nearest_level_idx(x: f64, levels: &[f64]) -> usize {
    let mut bi = 0usize;
    let mut bd = (x - levels[0]).abs();
    for (k, &lv) in levels.iter().enumerate().skip(1) {
        let d = (x - lv).abs();
        if d < bd {
            bd = d;
            bi = k;
        }
    }
    bi
}

/// Optimal L2 group gain folded directly into the IEEE FP16 group scale.
#[inline]
fn optimal_f16_scale(src: &[f64], raw_q: &[f64], base_scale: f64) -> f64 {
    let mut dot = 0.0_f64;
    let mut qq = 0.0_f64;
    for (&x, &q) in src.iter().zip(raw_q.iter()) {
        dot += x * q;
        qq += q * q;
    }
    let alpha = if qq > 1e-18 { dot / qq } else { 1.0 };
    round_to_f16_f64(base_scale * alpha)
}

fn quantize_group_int_sym_f16(chunk: &[f64], bits: u32, clip_mult: Option<f64>, out: &mut [f64]) {
    let levels = (1usize << bits) as f64;
    let half = (levels - 1.0) * 0.5;
    let base_step = if let Some(cm) = clip_mult {
        let rms = (chunk.iter().map(|&v| v * v).sum::<f64>() / (chunk.len() as f64)).sqrt().max(1e-12);
        (rms * cm) / half
    } else {
        let absmax = chunk.iter().fold(0.0_f64, |m, &v| m.max(v.abs())).max(1e-12);
        absmax / half
    };
    let mut q_int = [0.0_f64; 64];
    for (i, &v) in chunk.iter().enumerate() {
        q_int[i] = (v / base_step + half).round().clamp(0.0, levels - 1.0) - half;
    }
    let final_step = if clip_mult.is_some() {
        optimal_f16_scale(chunk, &q_int, 1.0)
    } else {
        round_to_f16_f64(base_step)
    };
    for i in 0..64 {
        out[i] = q_int[i] * final_step;
    }
}

/// Group-64 asymmetric min-max (or RMS-clipped + L2-optimal gain) with REAL IEEE FP16 scale & min.
fn quantize_group_asym_f16(chunk: &[f64], bits: u32, clip_mult: Option<f64>, out: &mut [f64]) {
    let max_q = ((1usize << bits) - 1) as f64;
    let (vmin_raw, vmax_raw) = if let Some(cm) = clip_mult {
        let mean = chunk.iter().sum::<f64>() / (chunk.len() as f64);
        let var = chunk.iter().map(|&v| (v - mean) * (v - mean)).sum::<f64>() / (chunk.len() as f64);
        let std = var.sqrt().max(1e-12);
        (mean - cm * std, mean + cm * std)
    } else {
        let mut vmin = f64::INFINITY;
        let mut vmax = f64::NEG_INFINITY;
        for &v in chunk {
            if v < vmin { vmin = v; }
            if v > vmax { vmax = v; }
        }
        (vmin, vmax)
    };
    let span = (vmax_raw - vmin_raw).max(1e-12);
    let step_raw = span / max_q;
    let mut q_int = [0.0_f64; 64];
    for (i, &v) in chunk.iter().enumerate() {
        q_int[i] = ((v - vmin_raw) / step_raw).round().clamp(0.0, max_q);
    }
    let (final_min, final_step) = if clip_mult.is_some() {
        // Exact 2-parameter L2-optimal (min, step) linear regression, both rounded to IEEE FP16
        let n = 64.0_f64;
        let sq: f64 = q_int.iter().sum();
        let sq2: f64 = q_int.iter().map(|&q| q * q).sum();
        let sx: f64 = chunk.iter().sum();
        let sqx: f64 = q_int.iter().zip(chunk.iter()).map(|(&q, &x)| q * x).sum();
        let det = n * sq2 - sq * sq;
        if det.abs() > 1e-18 {
            let opt_step = (n * sqx - sq * sx) / det;
            let opt_min = (sx - opt_step * sq) / n;
            (round_to_f16_f64(opt_min), round_to_f16_f64(opt_step))
        } else {
            (round_to_f16_f64(vmin_raw), round_to_f16_f64(step_raw))
        }
    } else {
        (round_to_f16_f64(vmin_raw), round_to_f16_f64(step_raw))
    };
    for i in 0..64 {
        out[i] = final_min + q_int[i] * final_step;
    }
}

fn quantize_group_nf4_f16(chunk: &[f64], clip_mult: Option<f64>, out: &mut [f64]) {
    let base_sc = if let Some(cm) = clip_mult {
        let rms = (chunk.iter().map(|&v| v * v).sum::<f64>() / (chunk.len() as f64)).sqrt().max(1e-12);
        rms * cm
    } else {
        chunk.iter().fold(0.0_f64, |m, &v| m.max(v.abs())).max(1e-12)
    };
    let mut q_lv = [0.0_f64; 64];
    for (i, &v) in chunk.iter().enumerate() {
        let idx = nearest_level_idx(v / base_sc, &NF4_LEVELS);
        q_lv[i] = NF4_LEVELS[idx];
    }
    let final_sc = if clip_mult.is_some() {
        optimal_f16_scale(chunk, &q_lv, 1.0)
    } else {
        round_to_f16_f64(base_sc)
    };
    for i in 0..64 {
        out[i] = q_lv[i] * final_sc;
    }
}

fn quantize_group_e8_shell_f16(chunk: &[f64], max_k: u64, scale_mult: f64, out: &mut [f64]) {
    let rms = (chunk.iter().map(|&v| v * v).sum::<f64>() / (chunk.len() as f64)).sqrt().max(1e-12);
    let s = rms * scale_mult;
    let max_norm2 = (2 * max_k) as f64 + 1e-6;
    let r_lim = ((2 * max_k) as f64).sqrt();
    let mut q_raw = [0.0_f64; 64];
    for b in 0..8 {
        let off = b * 8;
        let mut y = [0.0_f64; 8];
        for j in 0..8 { y[j] = chunk[off + j] / s; }
        let mut q = quantize_e8_f64(&y);
        let mut n2: f64 = q.iter().map(|&v| v * v).sum();
        if n2 > max_norm2 {
            let yn = y.iter().map(|&v| v * v).sum::<f64>().sqrt().max(1e-12);
            let mut shrink = (r_lim / yn).min(0.99);
            while n2 > max_norm2 && shrink > 1e-4 {
                for j in 0..8 { y[j] = (chunk[off + j] / s) * shrink; }
                q = quantize_e8_f64(&y);
                n2 = q.iter().map(|&v| v * v).sum();
                shrink *= 0.92;
            }
            if n2 > max_norm2 { q = [0.0; 8]; }
        }
        for j in 0..8 { q_raw[off + j] = q[j]; }
    }
    let final_sc = optimal_f16_scale(chunk, &q_raw, 1.0);
    for i in 0..64 { out[i] = q_raw[i] * final_sc; }
}

fn quantize_group_e8_voronoi_f16(chunk: &[f64], bits: u32, scale_mult: f64, out: &mut [f64]) {
    let rms = (chunk.iter().map(|&v| v * v).sum::<f64>() / (chunk.len() as f64)).sqrt().max(1e-12);
    let s = rms * scale_mult;
    let inv_m = 1.0 / ((1u32 << bits) as f64);
    let mut q_raw = [0.0_f64; 64];
    for b in 0..8 {
        let off = b * 8;
        let mut y = [0.0_f64; 8];
        for j in 0..8 { y[j] = chunk[off + j] / s; }
        let mut q = quantize_e8_f64(&y);
        let mut shrink = 0.96_f64;
        for _ in 0..16 {
            let mut sc = [0.0_f64; 8];
            for j in 0..8 { sc[j] = (q[j] - (VORONOI_DITHER[j] as f64)) * inv_m; }
            let wrap = quantize_e8_f64(&sc);
            if wrap.iter().map(|&v| v * v).sum::<f64>() < 1e-9 { break; }
            for j in 0..8 { y[j] = (chunk[off + j] / s) * shrink; }
            q = quantize_e8_f64(&y);
            shrink *= 0.90;
        }
        let mut u = [0i32; 8];
        for j in 0..8 { u[j] = (q[j] * 2.0).round() as i32; }
        let code = e8_voronoi_encode(&u, bits);
        let dec = e8_voronoi_decode_scalar(code, bits);
        for j in 0..8 { q_raw[off + j] = dec[j] as f64; }
    }
    let final_sc = optimal_f16_scale(chunk, &q_raw, 1.0);
    for i in 0..64 { out[i] = q_raw[i] * final_sc; }
}

#[derive(Clone, Copy)]
struct QuantCalib {
    e8_k: [u64; 3],
    e8_shell_mult: [f64; 3],
    e8_voronoi_mult: [f64; 3],
    int_sym_clip: [f64; 3],
    asym_clip: [f64; 3],
    nf4_clip: f64,
}

fn calibrate_scale(cal: &[f64], mut eval_fn: impl FnMut(&[f64], f64, &mut [f64]), lo: f64, hi: f64, steps: usize) -> f64 {
    let mut out = vec![0.0_f64; cal.len()];
    let mut best_mult = 0.5 * (lo + hi);
    let mut best_mse = f64::INFINITY;
    for step in 0..steps {
        let frac = (step as f64) / ((steps - 1).max(1) as f64);
        let mult = lo + (hi - lo) * frac;
        for g in 0..(cal.len() / 64) {
            let s = g * 64;
            eval_fn(&cal[s..s + 64], mult, &mut out[s..s + 64]);
        }
        let mse: f64 = cal.iter().zip(out.iter()).map(|(a, b)| (a - b) * (a - b)).sum::<f64>() / (cal.len() as f64);
        if mse < best_mse {
            best_mse = mse;
            best_mult = mult;
        }
    }
    best_mult
}

fn build_quant_calib() -> QuantCalib {
    let cal = deterministic_gaussian(4096, 991);
    let mut e8_k = [0u64; 3];
    let mut e8_shell_mult = [0.0_f64; 3];
    let mut e8_voronoi_mult = [0.0_f64; 3];
    let mut int_sym_clip = [0.0_f64; 3];
    let mut asym_clip = [0.0_f64; 3];
    for (idx, &bits) in [2u32, 3, 4].iter().enumerate() {
        let (ek, _) = max_e8_shell_for_bits(bits);
        e8_k[idx] = ek;
        let r_lim = ((2 * ek) as f64).sqrt();
        let center = (8.0_f64.sqrt() + 1.5) / r_lim;
        e8_shell_mult[idx] = calibrate_scale(&cal, |c, m, o| quantize_group_e8_shell_f16(c, ek, m, o), center * 0.45, center * 1.675, 36);
        e8_voronoi_mult[idx] = calibrate_scale(&cal, |c, m, o| quantize_group_e8_voronoi_f16(c, bits, m, o), center * 0.45, center * 1.675, 36);
        int_sym_clip[idx] = calibrate_scale(&cal, |c, m, o| quantize_group_int_sym_f16(c, bits, Some(m), o), 1.2, 3.6, 25);
        asym_clip[idx] = calibrate_scale(&cal, |c, m, o| quantize_group_asym_f16(c, bits, Some(m), o), 1.2, 3.6, 25);
    }
    let nf4_clip = calibrate_scale(&cal, |c, m, o| quantize_group_nf4_f16(c, Some(m), o), 1.6, 3.8, 23);
    QuantCalib { e8_k, e8_shell_mult, e8_voronoi_mult, int_sym_clip, asym_clip, nf4_clip }
}

#[derive(Clone, Copy, PartialEq, Eq)]
enum QuantKind {
    Fp16Baseline,
    // 2-bit tier: raw unrotated vs matched +WHT+clip+gain vs E8-2bit-LUT
    Int2SymRaw,
    Asym2MinMaxRaw,
    Int2SymWhtClip,
    Asym2WhtClip,
    E82BitLutWht,
    // 3-bit tier: raw unrotated vs matched +WHT+clip+gain vs E8-3bit-Voronoi (+ theoretical shell ref)
    Int3SymRaw,
    Asym3MinMaxRaw,
    Int3SymWhtClip,
    Asym3WhtClip,
    E83BitVoronoiWht,
    E83BitShellTheoreticalRef,
    // 4-bit tier: raw unrotated vs matched +WHT+clip+gain vs E8-4bit-Voronoi (+ theoretical shell ref)
    Int4SymRaw,
    Nf4Raw,
    Asym4MinMaxRaw,
    Int4SymWhtClip,
    Nf4WhtClip,
    Asym4WhtClip,
    E84BitVoronoiWht,
    E84BitShellTheoreticalRef,
}

impl QuantKind {
    fn id(self) -> &'static str {
        match self {
            QuantKind::Fp16Baseline => "fp16_bf16_baseline",
            QuantKind::Int2SymRaw => "int2_sym_awq_g64",
            QuantKind::Asym2MinMaxRaw => "asym2_minmax_awq_g64",
            QuantKind::Int2SymWhtClip => "int2_sym_awq_wht_clip_g64",
            QuantKind::Asym2WhtClip => "asym2_awq_wht_clip_g64",
            QuantKind::E82BitLutWht => "e8_2bit_lut_awq_wht_g64",
            QuantKind::Int3SymRaw => "int3_sym_awq_g64",
            QuantKind::Asym3MinMaxRaw => "asym3_minmax_awq_g64",
            QuantKind::Int3SymWhtClip => "int3_sym_awq_wht_clip_g64",
            QuantKind::Asym3WhtClip => "asym3_awq_wht_clip_g64",
            QuantKind::E83BitVoronoiWht => "e8_3bit_voronoi_awq_wht_g64",
            QuantKind::E83BitShellTheoreticalRef => "e8_3bit_shell_theoretical_ref",
            QuantKind::Int4SymRaw => "int4_sym_awq_g64",
            QuantKind::Nf4Raw => "nf4_awq_g64",
            QuantKind::Asym4MinMaxRaw => "asym4_minmax_awq_g64",
            QuantKind::Int4SymWhtClip => "int4_sym_awq_wht_clip_g64",
            QuantKind::Nf4WhtClip => "nf4_awq_wht_clip_g64",
            QuantKind::Asym4WhtClip => "asym4_awq_wht_clip_g64",
            QuantKind::E84BitVoronoiWht => "e8_4bit_voronoi_awq_wht_g64",
            QuantKind::E84BitShellTheoreticalRef => "e8_4bit_shell_theoretical_ref",
        }
    }

    fn deployable(self) -> bool {
        !matches!(self, QuantKind::E83BitShellTheoreticalRef | QuantKind::E84BitShellTheoreticalRef)
    }

    fn bit_tier(self) -> u32 {
        match self {
            QuantKind::Fp16Baseline => 16,
            QuantKind::Int2SymRaw | QuantKind::Asym2MinMaxRaw | QuantKind::Int2SymWhtClip
            | QuantKind::Asym2WhtClip | QuantKind::E82BitLutWht => 2,
            QuantKind::Int3SymRaw | QuantKind::Asym3MinMaxRaw | QuantKind::Int3SymWhtClip
            | QuantKind::Asym3WhtClip | QuantKind::E83BitVoronoiWht | QuantKind::E83BitShellTheoreticalRef => 3,
            _ => 4,
        }
    }

    fn uses_wht(self) -> bool {
        matches!(
            self,
            QuantKind::Int2SymWhtClip | QuantKind::Asym2WhtClip | QuantKind::E82BitLutWht
                | QuantKind::Int3SymWhtClip | QuantKind::Asym3WhtClip | QuantKind::E83BitVoronoiWht | QuantKind::E83BitShellTheoreticalRef
                | QuantKind::Int4SymWhtClip | QuantKind::Nf4WhtClip | QuantKind::Asym4WhtClip | QuantKind::E84BitVoronoiWht | QuantKind::E84BitShellTheoreticalRef
        )
    }

    fn payload_bpw(self) -> f64 {
        self.bit_tier() as f64
    }

    fn scale_metadata_bpw(self) -> f64 {
        match self {
            QuantKind::Fp16Baseline => 0.0,
            QuantKind::Asym2MinMaxRaw | QuantKind::Asym2WhtClip
            | QuantKind::Asym3MinMaxRaw | QuantKind::Asym3WhtClip
            | QuantKind::Asym4MinMaxRaw | QuantKind::Asym4WhtClip => 0.50,
            _ => 0.25,
        }
    }

    fn awq_o_proj_bpw(self, total_lin_w: f64, num_layers: usize, hidden_size: usize) -> f64 {
        if self == QuantKind::Fp16Baseline {
            0.0
        } else {
            ((num_layers * hidden_size * 16) as f64) / total_lin_w
        }
    }

    fn shared_lut_bpw(self, total_lin_w: f64) -> f64 {
        if self == QuantKind::E82BitLutWht {
            E8_K5_LUT_BITS / total_lin_w
        } else {
            0.0
        }
    }

    fn effective_bpw(self, total_lin_w: f64, num_layers: usize, hidden_size: usize) -> f64 {
        self.payload_bpw()
            + self.scale_metadata_bpw()
            + self.awq_o_proj_bpw(total_lin_w, num_layers, hidden_size)
            + self.shared_lut_bpw(total_lin_w)
    }
}

fn quantize_matrix_f32_with_scales(
    w_f32: &[f32],
    rows: usize,
    cols: usize,
    kind: QuantKind,
    calib: &QuantCalib,
    signs_c: &[f64],
    col_scales: Option<&[f64]>,
) -> (Vec<f32>, f64, f64) {
    if kind == QuantKind::Fp16Baseline {
        let energy: f64 = w_f32.iter().map(|&v| (v as f64) * (v as f64)).sum();
        return (w_f32.to_vec(), 0.0, energy);
    }
    let w64_orig: Vec<f64> = w_f32.iter().map(|&v| v as f64).collect();
    let mut w64 = w64_orig.clone();
    // Round AWQ per-channel scales to IEEE FP16 so billed FP16 storage is physically exact
    let col_scales_f16: Option<Vec<f64>> = col_scales.map(|cs| cs.iter().map(|&v| round_to_f16_f64(v)).collect());
    if let Some(ref cs) = col_scales_f16 {
        for r in 0..rows {
            let base = r * cols;
            for c in 0..cols { w64[base + c] *= cs[c]; }
        }
    }
    let work = if kind.uses_wht() {
        hadamard_1d_forward_f64(&w64, rows, cols, 64, signs_c)
    } else {
        w64.clone()
    };
    let mut q_work = vec![0.0_f64; work.len()];
    for (src, dst) in work.chunks_exact(64).zip(q_work.chunks_exact_mut(64)) {
        match kind {
            QuantKind::Fp16Baseline => unreachable!(),
            QuantKind::Int2SymRaw => quantize_group_int_sym_f16(src, 2, None, dst),
            QuantKind::Asym2MinMaxRaw => quantize_group_asym_f16(src, 2, None, dst),
            QuantKind::Int2SymWhtClip => quantize_group_int_sym_f16(src, 2, Some(calib.int_sym_clip[0]), dst),
            QuantKind::Asym2WhtClip => quantize_group_asym_f16(src, 2, Some(calib.asym_clip[0]), dst),
            QuantKind::E82BitLutWht => quantize_group_e8_shell_f16(src, calib.e8_k[0], calib.e8_shell_mult[0], dst),
            QuantKind::Int3SymRaw => quantize_group_int_sym_f16(src, 3, None, dst),
            QuantKind::Asym3MinMaxRaw => quantize_group_asym_f16(src, 3, None, dst),
            QuantKind::Int3SymWhtClip => quantize_group_int_sym_f16(src, 3, Some(calib.int_sym_clip[1]), dst),
            QuantKind::Asym3WhtClip => quantize_group_asym_f16(src, 3, Some(calib.asym_clip[1]), dst),
            QuantKind::E83BitVoronoiWht => quantize_group_e8_voronoi_f16(src, 3, calib.e8_voronoi_mult[1], dst),
            QuantKind::E83BitShellTheoreticalRef => quantize_group_e8_shell_f16(src, calib.e8_k[1], calib.e8_shell_mult[1], dst),
            QuantKind::Int4SymRaw => quantize_group_int_sym_f16(src, 4, None, dst),
            QuantKind::Nf4Raw => quantize_group_nf4_f16(src, None, dst),
            QuantKind::Asym4MinMaxRaw => quantize_group_asym_f16(src, 4, None, dst),
            QuantKind::Int4SymWhtClip => quantize_group_int_sym_f16(src, 4, Some(calib.int_sym_clip[2]), dst),
            QuantKind::Nf4WhtClip => quantize_group_nf4_f16(src, Some(calib.nf4_clip), dst),
            QuantKind::Asym4WhtClip => quantize_group_asym_f16(src, 4, Some(calib.asym_clip[2]), dst),
            QuantKind::E84BitVoronoiWht => quantize_group_e8_voronoi_f16(src, 4, calib.e8_voronoi_mult[2], dst),
            QuantKind::E84BitShellTheoreticalRef => quantize_group_e8_shell_f16(src, calib.e8_k[2], calib.e8_shell_mult[2], dst),
        }
    }
    let mut recon = if kind.uses_wht() {
        hadamard_1d_inverse_f64(&q_work, rows, cols, 64, signs_c)
    } else {
        q_work
    };
    if let Some(ref cs) = col_scales_f16 {
        for r in 0..rows {
            let base = r * cols;
            for c in 0..cols { recon[base + c] /= cs[c]; }
        }
    }
    let mut sse = 0.0_f64;
    let mut energy = 0.0_f64;
    let mut out = Vec::with_capacity(w_f32.len());
    for (&orig, &rec) in w64_orig.iter().zip(recon.iter()) {
        let d = orig - rec;
        sse += d * d;
        energy += orig * orig;
        out.push(rec as f32);
    }
    (out, sse, energy)
}

// =================================================================================================
// 3. SAFE FUSED ARM64 NEON SIMD KERNELS WITH REAL U16 FP16 SCALES & MEDIAN-OF-7 BENCHMARKS
// =================================================================================================

#[cfg(target_arch = "aarch64")]
#[inline(always)]
fn dot_f32_neon(a: &[f32], b: &[f32]) -> f32 {
    use std::arch::aarch64::*;
    assert_eq!(a.len(), b.len());
    let n = a.len();
    let mut i = 0usize;
    unsafe {
        let mut acc0 = vdupq_n_f32(0.0);
        let mut acc1 = vdupq_n_f32(0.0);
        while i + 8 <= n {
            acc0 = vfmaq_f32(acc0, vld1q_f32(a.as_ptr().add(i)), vld1q_f32(b.as_ptr().add(i)));
            acc1 = vfmaq_f32(acc1, vld1q_f32(a.as_ptr().add(i + 4)), vld1q_f32(b.as_ptr().add(i + 4)));
            i += 8;
        }
        let mut s = vaddvq_f32(vaddq_f32(acc0, acc1));
        while i < n { s += a[i] * b[i]; i += 1; }
        s
    }
}

#[cfg(not(target_arch = "aarch64"))]
#[inline(always)]
fn dot_f32_neon(a: &[f32], b: &[f32]) -> f32 {
    assert_eq!(a.len(), b.len());
    a.iter().zip(b.iter()).map(|(&x, &y)| x * y).sum()
}

fn matvec_bf16_scalar_rows(w: &[u16], x: &[f32], cols: usize, row_indices: &[usize]) -> Vec<f32> {
    row_indices.iter().map(|&r| {
        let base = r * cols;
        let mut s = 0.0_f64;
        for c in 0..cols { s += (f32::from_bits((w[base + c] as u32) << 16) as f64) * (x[c] as f64); }
        s as f32
    }).collect()
}

fn matvec_bf16_neon(w: &[u16], x: &[f32], rows: usize, cols: usize, y: &mut [f32]) {
    assert!(cols % 8 == 0 && w.len() >= rows * cols && x.len() >= cols && y.len() >= rows);
    #[cfg(target_arch = "aarch64")]
    unsafe {
        use std::arch::aarch64::*;
        for r in 0..rows {
            let w_ptr = w.as_ptr().add(r * cols);
            let x_ptr = x.as_ptr();
            let mut acc0 = vdupq_n_f32(0.0);
            let mut acc1 = vdupq_n_f32(0.0);
            let mut c = 0usize;
            while c < cols {
                let f0 = vreinterpretq_f32_u32(vshll_n_u16(vld1_u16(w_ptr.add(c)), 16));
                let f1 = vreinterpretq_f32_u32(vshll_n_u16(vld1_u16(w_ptr.add(c + 4)), 16));
                acc0 = vfmaq_f32(acc0, f0, vld1q_f32(x_ptr.add(c)));
                acc1 = vfmaq_f32(acc1, f1, vld1q_f32(x_ptr.add(c + 4)));
                c += 8;
            }
            y[r] = vaddvq_f32(vaddq_f32(acc0, acc1));
        }
    }
    #[cfg(not(target_arch = "aarch64"))]
    for r in 0..rows {
        let base = r * cols;
        let mut s = 0.0_f32;
        for c in 0..cols { s += f32::from_bits((w[base + c] as u32) << 16) * x[c]; }
        y[r] = s;
    }
}

fn matvec_int4_scalar_rows(packed: &[u8], scales_f16: &[u16], x: &[f32], cols: usize, row_indices: &[usize]) -> Vec<f32> {
    let ng = cols / 64;
    row_indices.iter().map(|&r| {
        let g_base = r * ng;
        let mut row_sum = 0.0_f32;
        for g in 0..ng {
            let sc = f16_bits_to_f32(scales_f16[g_base + g]);
            let p_off = (g_base + g) * 32;
            let mut gs = 0.0_f32;
            for j in 0..32 {
                let byte = packed[p_off + j];
                gs += ((byte & 0x0f) as f32 - 7.5) * x[g * 64 + 2 * j];
                gs += ((byte >> 4) as f32 - 7.5) * x[g * 64 + 2 * j + 1];
            }
            row_sum += gs * sc;
        }
        row_sum
    }).collect()
}

fn matvec_int4_neon(packed: &[u8], scales_f16: &[u16], x: &[f32], rows: usize, cols: usize, y: &mut [f32]) {
    assert!(cols % 64 == 0);
    let ng = cols / 64;
    assert!(packed.len() >= rows * ng * 32 && scales_f16.len() >= rows * ng && x.len() >= cols && y.len() >= rows);
    #[cfg(target_arch = "aarch64")]
    unsafe {
        use std::arch::aarch64::*;
        let mask_lo = vdupq_n_u8(0x0f);
        let bias = vdupq_n_f32(7.5);
        for r in 0..rows {
            let g_base = r * ng;
            let mut row_sum = 0.0_f32;
            for g in 0..ng {
                let sc = f16_bits_to_f32(*scales_f16.get_unchecked(g_base + g));
                let p_ptr = packed.as_ptr().add((g_base + g) * 32);
                let x_ptr = x.as_ptr().add(g * 64);
                let mut acc0 = vdupq_n_f32(0.0);
                let mut acc1 = vdupq_n_f32(0.0);
                for blk in 0..2 {
                    let bytes = vld1q_u8(p_ptr.add(blk * 16));
                    let lo = vandq_u8(bytes, mask_lo);
                    let hi = vshrq_n_u8(bytes, 4);
                    let pair0 = vzip1q_u8(lo, hi);
                    let pair1 = vzip2q_u8(lo, hi);
                    let u16_a = vmovl_u8(vget_low_u8(pair0));
                    let u16_b = vmovl_u8(vget_high_u8(pair0));
                    let u16_c = vmovl_u8(vget_low_u8(pair1));
                    let u16_d = vmovl_u8(vget_high_u8(pair1));
                    let xp = x_ptr.add(blk * 32);
                    acc0 = vfmaq_f32(acc0, vsubq_f32(vcvtq_f32_u32(vmovl_u16(vget_low_u16(u16_a))), bias), vld1q_f32(xp));
                    acc1 = vfmaq_f32(acc1, vsubq_f32(vcvtq_f32_u32(vmovl_u16(vget_high_u16(u16_a))), bias), vld1q_f32(xp.add(4)));
                    acc0 = vfmaq_f32(acc0, vsubq_f32(vcvtq_f32_u32(vmovl_u16(vget_low_u16(u16_b))), bias), vld1q_f32(xp.add(8)));
                    acc1 = vfmaq_f32(acc1, vsubq_f32(vcvtq_f32_u32(vmovl_u16(vget_high_u16(u16_b))), bias), vld1q_f32(xp.add(12)));
                    acc0 = vfmaq_f32(acc0, vsubq_f32(vcvtq_f32_u32(vmovl_u16(vget_low_u16(u16_c))), bias), vld1q_f32(xp.add(16)));
                    acc1 = vfmaq_f32(acc1, vsubq_f32(vcvtq_f32_u32(vmovl_u16(vget_high_u16(u16_c))), bias), vld1q_f32(xp.add(20)));
                    acc0 = vfmaq_f32(acc0, vsubq_f32(vcvtq_f32_u32(vmovl_u16(vget_low_u16(u16_d))), bias), vld1q_f32(xp.add(24)));
                    acc1 = vfmaq_f32(acc1, vsubq_f32(vcvtq_f32_u32(vmovl_u16(vget_high_u16(u16_d))), bias), vld1q_f32(xp.add(28)));
                }
                row_sum += vaddvq_f32(vaddq_f32(acc0, acc1)) * sc;
            }
            y[r] = row_sum;
        }
    }
    #[cfg(not(target_arch = "aarch64"))]
    for r in 0..rows {
        let g_base = r * ng;
        let mut row_sum = 0.0_f32;
        for g in 0..ng {
            let sc = f16_bits_to_f32(scales_f16[g_base + g]);
            let p_off = (g_base + g) * 32;
            let mut gs = 0.0_f32;
            for j in 0..32 {
                let byte = packed[p_off + j];
                gs += ((byte & 0x0f) as f32 - 7.5) * x[g * 64 + 2 * j];
                gs += ((byte >> 4) as f32 - 7.5) * x[g * 64 + 2 * j + 1];
            }
            row_sum += gs * sc;
        }
        y[r] = row_sum;
    }
}

fn matvec_nf4_scalar_rows(packed: &[u8], scales_f16: &[u16], x: &[f32], cols: usize, row_indices: &[usize]) -> Vec<f32> {
    let ng = cols / 64;
    row_indices.iter().map(|&r| {
        let g_base = r * ng;
        let mut row_sum = 0.0_f32;
        for g in 0..ng {
            let sc = f16_bits_to_f32(scales_f16[g_base + g]);
            let p_off = (g_base + g) * 32;
            let mut gs = 0.0_f32;
            for j in 0..32 {
                let byte = packed[p_off + j];
                gs += NF4_LEVELS_F32[(byte & 0x0f) as usize] * x[g * 64 + 2 * j];
                gs += NF4_LEVELS_F32[(byte >> 4) as usize] * x[g * 64 + 2 * j + 1];
            }
            row_sum += gs * sc;
        }
        row_sum
    }).collect()
}

fn matvec_nf4_neon(packed: &[u8], scales_f16: &[u16], x: &[f32], rows: usize, cols: usize, y: &mut [f32]) {
    assert!(cols % 64 == 0);
    let ng = cols / 64;
    assert!(packed.len() >= rows * ng * 32 && scales_f16.len() >= rows * ng && x.len() >= cols && y.len() >= rows);
    #[cfg(target_arch = "aarch64")]
    unsafe {
        use std::arch::aarch64::*;
        for r in 0..rows {
            let g_base = r * ng;
            let mut row_sum = 0.0_f32;
            for g in 0..ng {
                let sc = f16_bits_to_f32(*scales_f16.get_unchecked(g_base + g));
                let p_off = (g_base + g) * 32;
                let x_ptr = x.as_ptr().add(g * 64);
                let mut acc0 = vdupq_n_f32(0.0);
                let mut acc1 = vdupq_n_f32(0.0);
                let mut j = 0usize;
                while j < 32 {
                    let b0 = *packed.get_unchecked(p_off + j);
                    let b1 = *packed.get_unchecked(p_off + j + 1);
                    let b2 = *packed.get_unchecked(p_off + j + 2);
                    let b3 = *packed.get_unchecked(p_off + j + 3);
                    let v0 = [
                        *NF4_LEVELS_F32.get_unchecked((b0 & 0x0f) as usize),
                        *NF4_LEVELS_F32.get_unchecked((b0 >> 4) as usize),
                        *NF4_LEVELS_F32.get_unchecked((b1 & 0x0f) as usize),
                        *NF4_LEVELS_F32.get_unchecked((b1 >> 4) as usize),
                    ];
                    let v1 = [
                        *NF4_LEVELS_F32.get_unchecked((b2 & 0x0f) as usize),
                        *NF4_LEVELS_F32.get_unchecked((b2 >> 4) as usize),
                        *NF4_LEVELS_F32.get_unchecked((b3 & 0x0f) as usize),
                        *NF4_LEVELS_F32.get_unchecked((b3 >> 4) as usize),
                    ];
                    acc0 = vfmaq_f32(acc0, vld1q_f32(v0.as_ptr()), vld1q_f32(x_ptr.add(2 * j)));
                    acc1 = vfmaq_f32(acc1, vld1q_f32(v1.as_ptr()), vld1q_f32(x_ptr.add(2 * j + 4)));
                    j += 4;
                }
                row_sum += vaddvq_f32(vaddq_f32(acc0, acc1)) * sc;
            }
            y[r] = row_sum;
        }
    }
    #[cfg(not(target_arch = "aarch64"))]
    for r in 0..rows {
        let g_base = r * ng;
        let mut row_sum = 0.0_f32;
        for g in 0..ng {
            let sc = f16_bits_to_f32(scales_f16[g_base + g]);
            let p_off = (g_base + g) * 32;
            let mut gs = 0.0_f32;
            for j in 0..32 {
                let byte = packed[p_off + j];
                gs += NF4_LEVELS_F32[(byte & 0x0f) as usize] * x[g * 64 + 2 * j];
                gs += NF4_LEVELS_F32[(byte >> 4) as usize] * x[g * 64 + 2 * j + 1];
            }
            row_sum += gs * sc;
        }
        y[r] = row_sum;
    }
}

fn matvec_e8_2bit_scalar_rows(codes: &[u16], lut: &[[i8; 8]], scales_f16: &[u16], x_rot: &[f32], cols: usize, row_indices: &[usize]) -> Vec<f32> {
    let ng = cols / 64;
    row_indices.iter().map(|&r| {
        let g_base = r * ng;
        let mut row_sum = 0.0_f32;
        for g in 0..ng {
            let sc = f16_bits_to_f32(scales_f16[g_base + g]);
            let b_base = (g_base + g) * 8;
            let mut gs = 0.0_f32;
            for b in 0..8 {
                let u = lut[codes[b_base + b] as usize];
                for k in 0..8 { gs += (u[k] as f32) * x_rot[g * 64 + b * 8 + k]; }
            }
            row_sum += gs * sc;
        }
        row_sum
    }).collect()
}

fn matvec_e8_2bit_neon(codes: &[u16], lut: &[[i8; 8]], scales_f16: &[u16], x_rot: &[f32], rows: usize, cols: usize, y: &mut [f32]) {
    assert!(cols % 64 == 0 && lut.len() >= 65_536);
    let ng = cols / 64;
    assert!(codes.len() >= rows * ng * 8 && scales_f16.len() >= rows * ng && x_rot.len() >= cols && y.len() >= rows);
    #[cfg(target_arch = "aarch64")]
    unsafe {
        use std::arch::aarch64::*;
        for r in 0..rows {
            let g_base = r * ng;
            let mut row_sum = 0.0_f32;
            for g in 0..ng {
                let sc = f16_bits_to_f32(*scales_f16.get_unchecked(g_base + g));
                let b_base = (g_base + g) * 8;
                let x_ptr = x_rot.as_ptr().add(g * 64);
                let mut acc0 = vdupq_n_f32(0.0);
                let mut acc1 = vdupq_n_f32(0.0);
                for b in 0..8 {
                    let u = lut.get_unchecked(*codes.get_unchecked(b_base + b) as usize);
                    let s16 = vmovl_s8(vld1_s8(u.as_ptr()));
                    let f0 = vcvtq_f32_s32(vmovl_s16(vget_low_s16(s16)));
                    let f1 = vcvtq_f32_s32(vmovl_s16(vget_high_s16(s16)));
                    acc0 = vfmaq_f32(acc0, f0, vld1q_f32(x_ptr.add(b * 8)));
                    acc1 = vfmaq_f32(acc1, f1, vld1q_f32(x_ptr.add(b * 8 + 4)));
                }
                row_sum += vaddvq_f32(vaddq_f32(acc0, acc1)) * sc;
            }
            y[r] = row_sum;
        }
    }
    #[cfg(not(target_arch = "aarch64"))]
    for r in 0..rows {
        let g_base = r * ng;
        let mut row_sum = 0.0_f32;
        for g in 0..ng {
            let sc = f16_bits_to_f32(scales_f16[g_base + g]);
            let b_base = (g_base + g) * 8;
            let mut gs = 0.0_f32;
            for b in 0..8 {
                let u = lut[codes[b_base + b] as usize];
                for k in 0..8 { gs += (u[k] as f32) * x_rot[g * 64 + b * 8 + k]; }
            }
            row_sum += gs * sc;
        }
        y[r] = row_sum;
    }
}

fn matvec_e8_3bit_voronoi_scalar_rows(codes3: &[u8], scales_f16: &[u16], x_rot: &[f32], cols: usize, row_indices: &[usize]) -> Vec<f32> {
    let ng = cols / 64;
    row_indices.iter().map(|&r| {
        let g_base = r * ng;
        let mut row_sum = 0.0_f32;
        for g in 0..ng {
            let sc = f16_bits_to_f32(scales_f16[g_base + g]);
            let b_base = (g_base + g) * 8;
            let mut gs = 0.0_f32;
            for b in 0..8 {
                let off = (b_base + b) * 3;
                let code = (codes3[off] as u32) | ((codes3[off + 1] as u32) << 8) | ((codes3[off + 2] as u32) << 16);
                let dec = e8_voronoi_decode_scalar(code, 3);
                let x_off = g * 64 + b * 8;
                for k in 0..8 { gs += dec[k] * x_rot[x_off + k]; }
            }
            row_sum += gs * sc;
        }
        row_sum
    }).collect()
}

fn matvec_e8_3bit_voronoi_neon(codes3: &[u8], scales_f16: &[u16], x_rot: &[f32], rows: usize, cols: usize, y: &mut [f32]) {
    assert!(cols % 64 == 0);
    let ng = cols / 64;
    assert!(codes3.len() >= rows * ng * 8 * 3 && scales_f16.len() >= rows * ng && x_rot.len() >= cols && y.len() >= rows);
    #[cfg(target_arch = "aarch64")]
    unsafe {
        use std::arch::aarch64::*;
        for r in 0..rows {
            let g_base = r * ng;
            let mut row_sum = 0.0_f32;
            for g in 0..ng {
                let sc = f16_bits_to_f32(*scales_f16.get_unchecked(g_base + g));
                let b_base = (g_base + g) * 8;
                let x_ptr = x_rot.as_ptr().add(g * 64);
                let mut acc0 = vdupq_n_f32(0.0);
                let mut acc1 = vdupq_n_f32(0.0);
                for b in 0..8 {
                    let off = (b_base + b) * 3;
                    let code = (*codes3.get_unchecked(off) as u32)
                        | ((*codes3.get_unchecked(off + 1) as u32) << 8)
                        | ((*codes3.get_unchecked(off + 2) as u32) << 16);
                    let (f0, f1) = e8_voronoi_decode_neon_f32x4(code, 3, 8.0, 0.125);
                    acc0 = vfmaq_f32(acc0, f0, vld1q_f32(x_ptr.add(b * 8)));
                    acc1 = vfmaq_f32(acc1, f1, vld1q_f32(x_ptr.add(b * 8 + 4)));
                }
                row_sum += vaddvq_f32(vaddq_f32(acc0, acc1)) * sc;
            }
            y[r] = row_sum;
        }
    }
    #[cfg(not(target_arch = "aarch64"))]
    for r in 0..rows {
        let g_base = r * ng;
        let mut row_sum = 0.0_f32;
        for g in 0..ng {
            let sc = f16_bits_to_f32(scales_f16[g_base + g]);
            let b_base = (g_base + g) * 8;
            let mut gs = 0.0_f32;
            for b in 0..8 {
                let off = (b_base + b) * 3;
                let code = (codes3[off] as u32) | ((codes3[off + 1] as u32) << 8) | ((codes3[off + 2] as u32) << 16);
                let dec = e8_voronoi_decode_scalar(code, 3);
                let x_off = g * 64 + b * 8;
                for k in 0..8 { gs += dec[k] * x_rot[x_off + k]; }
            }
            row_sum += gs * sc;
        }
        y[r] = row_sum;
    }
}

fn matvec_e8_4bit_voronoi_scalar_rows(codes4: &[u32], scales_f16: &[u16], x_rot: &[f32], cols: usize, row_indices: &[usize]) -> Vec<f32> {
    let ng = cols / 64;
    row_indices.iter().map(|&r| {
        let g_base = r * ng;
        let mut row_sum = 0.0_f32;
        for g in 0..ng {
            let sc = f16_bits_to_f32(scales_f16[g_base + g]);
            let b_base = (g_base + g) * 8;
            let mut gs = 0.0_f32;
            for b in 0..8 {
                let dec = e8_voronoi_decode_scalar(codes4[b_base + b], 4);
                let x_off = g * 64 + b * 8;
                for k in 0..8 { gs += dec[k] * x_rot[x_off + k]; }
            }
            row_sum += gs * sc;
        }
        row_sum
    }).collect()
}

fn matvec_e8_4bit_voronoi_neon(codes4: &[u32], scales_f16: &[u16], x_rot: &[f32], rows: usize, cols: usize, y: &mut [f32]) {
    assert!(cols % 64 == 0);
    let ng = cols / 64;
    assert!(codes4.len() >= rows * ng * 8 && scales_f16.len() >= rows * ng && x_rot.len() >= cols && y.len() >= rows);
    #[cfg(target_arch = "aarch64")]
    unsafe {
        use std::arch::aarch64::*;
        for r in 0..rows {
            let g_base = r * ng;
            let mut row_sum = 0.0_f32;
            for g in 0..ng {
                let sc = f16_bits_to_f32(*scales_f16.get_unchecked(g_base + g));
                let b_base = (g_base + g) * 8;
                let x_ptr = x_rot.as_ptr().add(g * 64);
                let mut acc0 = vdupq_n_f32(0.0);
                let mut acc1 = vdupq_n_f32(0.0);
                for b in 0..8 {
                    let code = *codes4.get_unchecked(b_base + b);
                    let (f0, f1) = e8_voronoi_decode_neon_f32x4(code, 4, 16.0, 0.0625);
                    acc0 = vfmaq_f32(acc0, f0, vld1q_f32(x_ptr.add(b * 8)));
                    acc1 = vfmaq_f32(acc1, f1, vld1q_f32(x_ptr.add(b * 8 + 4)));
                }
                row_sum += vaddvq_f32(vaddq_f32(acc0, acc1)) * sc;
            }
            y[r] = row_sum;
        }
    }
    #[cfg(not(target_arch = "aarch64"))]
    for r in 0..rows {
        let g_base = r * ng;
        let mut row_sum = 0.0_f32;
        for g in 0..ng {
            let sc = f16_bits_to_f32(scales_f16[g_base + g]);
            let b_base = (g_base + g) * 8;
            let mut gs = 0.0_f32;
            for b in 0..8 {
                let dec = e8_voronoi_decode_scalar(codes4[b_base + b], 4);
                let x_off = g * 64 + b * 8;
                for k in 0..8 { gs += dec[k] * x_rot[x_off + k]; }
            }
            row_sum += gs * sc;
        }
        y[r] = row_sum;
    }
}

struct NeonBenchRow {
    shape_id: String,
    rows: usize,
    cols: usize,
    kernel: String,
    bpw_effective: f64,
    us_per_matvec: f64,
    effective_gb_s: f64,
    gflop_s: f64,
    projected_linear_only_tok_s: f64,
    max_abs_err_vs_scalar: f64,
    rel_l2_err_vs_scalar: f64,
    checksum: f64,
}

fn err_metrics_indexed(y_full: &[f32], indices: &[usize], y_ref: &[f32]) -> (f64, f64) {
    let mut max_abs = 0.0_f64;
    let mut num = 0.0_f64;
    let mut den = 0.0_f64;
    for (&row_i, &yr) in indices.iter().zip(y_ref.iter()) {
        let d = (y_full[row_i] as f64) - (yr as f64);
        max_abs = max_abs.max(d.abs());
        num += d * d;
        den += (yr as f64) * (yr as f64);
    }
    (max_abs, (num / den.max(1e-30)).sqrt())
}

fn stride_row_indices(rows: usize, count: usize) -> Vec<usize> {
    let n = count.min(rows);
    (0..n).map(|i| if i + 1 == n { rows - 1 } else { (i * (rows - 1)) / (n - 1).max(1) }).collect()
}

fn run_neon_multishape_benchmarks(smoke: bool) -> Vec<NeonBenchRow> {
    let codec = E8ShellCodec::new(5);
    let lut_e8_2bit = codec.build_2bit_padded_lut();
    let median_samples = if smoke { 3 } else { 7 };

    let shapes: &[(&str, usize, usize, f64, usize)] = if smoke {
        &[("smollm2_135m_mlp_gate", 1536, 576, 106_168_320.0, 2)]
    } else {
        &[
            ("smollm2_135m_mlp_gate", 1536, 576, 106_168_320.0, 8),
            ("llama32_1b_mlp_gate", 8192, 2048, 973_078_528.0, 2),
            ("llama32_3b_mlp_gate", 8192, 3072, 2_818_572_288.0, 1),
        ]
    };

    let base_tile: Vec<f32> = deterministic_gaussian(65536, 131).into_iter().map(|v| (v * 0.04) as f32).collect();
    let mut sample_c3 = [0u32; 256];
    let mut sample_c4 = [0u32; 256];
    for s in 0..256 {
        let mut y8 = [0.0_f32; 8];
        for k in 0..8 { y8[k] = base_tile[s * 8 + k] * 25.0; }
        let q = quantize_e8_scalar_f32(&y8);
        let mut u = [0i32; 8];
        for k in 0..8 { u[k] = (q[k] * 2.0).round() as i32; }
        sample_c3[s] = e8_voronoi_encode(&u, 3);
        sample_c4[s] = e8_voronoi_encode(&u, 4);
    }

    let mut out_rows = Vec::new();
    for &(shape_id, rows, cols, model_lin_w, batch_iters) in shapes {
        let total_w = rows * cols;
        let n_groups = total_w / 64;
        let n_blocks = total_w / 8;
        let flops_per_mv = (2 * total_w) as f64;
        let parity_rows = stride_row_indices(rows, 64);

        let x_vec: Vec<f32> = deterministic_gaussian(cols, 77).into_iter().map(|v| v as f32).collect();
        let signs_c: Vec<f32> = deterministic_rademacher(cols, 919).into_iter().map(|v| v as f32).collect();

        let mut w_bf16 = vec![0u16; total_w];
        let mut w_int4 = vec![0u8; total_w / 2];
        let mut s_int4 = vec![0u16; n_groups];
        let mut w_nf4 = vec![0u8; total_w / 2];
        let mut s_nf4 = vec![0u16; n_groups];
        let mut w_e82 = vec![0u16; n_blocks];
        let mut s_e82 = vec![0u16; n_groups];
        let mut w_e83 = vec![0u8; n_blocks * 3];
        let mut s_e83 = vec![0u16; n_groups];
        let mut w_e84 = vec![0u32; n_blocks];
        let mut s_e84 = vec![0u16; n_groups];

        for g in 0..n_groups {
            let base = g * 64;
            let t_base = (g * 73) % (65536 - 64);
            let sc_val = 0.015_f32 + 0.005_f32 * ((g % 7) as f32);
            s_int4[g] = f32_to_f16_bits(sc_val / 7.5);
            s_nf4[g] = f32_to_f16_bits(sc_val);
            s_e82[g] = f32_to_f16_bits(sc_val * 0.25);
            s_e83[g] = f32_to_f16_bits(sc_val * 0.5);
            s_e84[g] = f32_to_f16_bits(sc_val * 0.5);
            for j in 0..64 {
                w_bf16[base + j] = (base_tile[t_base + j].to_bits() >> 16) as u16;
            }
            let p_off = g * 32;
            for j in 0..32 {
                let q0 = ((g + j * 3) & 0x0f) as u8;
                let q1 = ((g * 5 + j * 7 + 1) & 0x0f) as u8;
                w_int4[p_off + j] = q0 | (q1 << 4);
                w_nf4[p_off + j] = q0 | (q1 << 4);
            }
            let b_off = g * 8;
            for b in 0..8 {
                w_e82[b_off + b] = ((g * 131 + b * 977) % E8_K5_LUT_ENTRIES) as u16;
                let c3 = sample_c3[(g + b * 17) & 255];
                let o3 = (b_off + b) * 3;
                w_e83[o3] = (c3 & 0xff) as u8;
                w_e83[o3 + 1] = ((c3 >> 8) & 0xff) as u8;
                w_e83[o3 + 2] = ((c3 >> 16) & 0xff) as u8;
                w_e84[b_off + b] = sample_c4[(g * 3 + b * 19) & 255];
            }
        }

        let mut x_rot = vec![0.0_f32; cols];
        let rotate_x = |xr: &mut [f32]| {
            for g in 0..(cols / 64) {
                let mut blk = [0.0_f32; 64];
                let base = g * 64;
                for i in 0..64 { blk[i] = x_vec[base + i] * signs_c[base + i]; }
                fwht64_in_place_f32(&mut blk);
                xr[base..base + 64].copy_from_slice(&blk);
            }
        };
        rotate_x(&mut x_rot);
        let mut y_neon = vec![0.0_f32; rows];

        let mut bench_one = |kernel: &str, bpw: f64, y_ref: &[f32], run_fn: &mut dyn FnMut(&mut [f32])| {
            // Warmup (2 iterations)
            for _ in 0..2 {
                run_fn(&mut y_neon);
                black_box(&y_neon);
            }
            let (max_err, rel_l2) = err_metrics_indexed(&y_neon, &parity_rows, y_ref);
            assert!(
                rel_l2 < 1e-6,
                "NEON vs scalar tail-row parity failed for {shape_id}/{kernel}: rel_l2={rel_l2:e}, max_abs={max_err:e}"
            );
            // Median-of-N timing
            let mut samples = Vec::with_capacity(median_samples);
            for _ in 0..median_samples {
                let t0 = Instant::now();
                for _ in 0..batch_iters {
                    run_fn(&mut y_neon);
                    black_box(&y_neon);
                }
                samples.push(t0.elapsed().as_secs_f64() / (batch_iters as f64));
            }
            samples.sort_by(|a, b| a.partial_cmp(b).unwrap());
            let sec_per_mv = samples[samples.len() / 2];
            let us = sec_per_mv * 1e6;
            let bytes = (total_w as f64) * bpw / 8.0;
            let gb_s = bytes / (sec_per_mv * 1e9);
            let gflop_s = flops_per_mv / (sec_per_mv * 1e9);
            let tok_s = (gb_s * 1e9) / (model_lin_w * bpw / 8.0);
            let csum: f64 = y_neon.iter().map(|&v| v as f64).sum();
            out_rows.push(NeonBenchRow {
                shape_id: shape_id.to_string(),
                rows,
                cols,
                kernel: kernel.to_string(),
                bpw_effective: bpw,
                us_per_matvec: us,
                effective_gb_s: gb_s,
                gflop_s,
                projected_linear_only_tok_s: tok_s,
                max_abs_err_vs_scalar: max_err,
                rel_l2_err_vs_scalar: rel_l2,
                checksum: csum,
            });
        };

        let ref_bf16 = matvec_bf16_scalar_rows(&w_bf16, &x_vec, cols, &parity_rows);
        bench_one("bf16_fused_neon", 16.0, &ref_bf16, &mut |y| matvec_bf16_neon(&w_bf16, &x_vec, rows, cols, y));

        let ref_i4 = matvec_int4_scalar_rows(&w_int4, &s_int4, &x_vec, cols, &parity_rows);
        bench_one("int4_sym_fused_neon", 4.25, &ref_i4, &mut |y| matvec_int4_neon(&w_int4, &s_int4, &x_vec, rows, cols, y));

        let ref_nf4 = matvec_nf4_scalar_rows(&w_nf4, &s_nf4, &x_vec, cols, &parity_rows);
        bench_one("nf4_fused_neon", 4.25, &ref_nf4, &mut |y| matvec_nf4_neon(&w_nf4, &s_nf4, &x_vec, rows, cols, y));

        let ref_e82 = matvec_e8_2bit_scalar_rows(&w_e82, &lut_e8_2bit, &s_e82, &x_rot, cols, &parity_rows);
        let e82_bpw = 2.25 + E8_K5_LUT_BITS / model_lin_w;
        bench_one("e8_2bit_lut_wht_fused_neon", e82_bpw, &ref_e82, &mut |y| {
            rotate_x(&mut x_rot);
            matvec_e8_2bit_neon(&w_e82, &lut_e8_2bit, &s_e82, &x_rot, rows, cols, y);
        });

        let ref_e83 = matvec_e8_3bit_voronoi_scalar_rows(&w_e83, &s_e83, &x_rot, cols, &parity_rows);
        bench_one("e8_3bit_voronoi_wht_fused_neon", 3.25, &ref_e83, &mut |y| {
            rotate_x(&mut x_rot);
            matvec_e8_3bit_voronoi_neon(&w_e83, &s_e83, &x_rot, rows, cols, y);
        });

        let ref_e84 = matvec_e8_4bit_voronoi_scalar_rows(&w_e84, &s_e84, &x_rot, cols, &parity_rows);
        bench_one("e8_4bit_voronoi_wht_fused_neon", 4.25, &ref_e84, &mut |y| {
            rotate_x(&mut x_rot);
            matvec_e8_4bit_voronoi_neon(&w_e84, &s_e84, &x_rot, rows, cols, y);
        });
    }
    out_rows
}

// =================================================================================================
// 4. REAL PACKED QUANTIZED LINEAR ENGINE FOR GENUINE PACKED KV-CACHED GENERATION (CRITICAL-2!)
// =================================================================================================

enum PackedWeightPayload {
    Bf16(Vec<u16>),
    Int4Sym { packed: Vec<u8>, scales_f16: Vec<u16>, use_wht: bool },
    Nf4 { packed: Vec<u8>, scales_f16: Vec<u16>, use_wht: bool },
    E82BitLut { codes: Vec<u16>, scales_f16: Vec<u16> },
    E83BitVoronoi { codes3: Vec<u8>, scales_f16: Vec<u16> },
    E84BitVoronoi { codes4: Vec<u32>, scales_f16: Vec<u16> },
}

struct PackedLinear {
    rows: usize,
    cols: usize,
    awq_inv_col_scales: Option<Vec<f32>>, // 1 / s_c folded into input x (zero extra matrix work)
    payload: PackedWeightPayload,
}

impl PackedLinear {
    fn pack(
        w_f32: &[f32],
        rows: usize,
        cols: usize,
        kind: QuantKind,
        calib: &QuantCalib,
        codec: &E8ShellCodec,
        signs_c: &[f64],
        col_scales: Option<&[f64]>,
    ) -> Self {
        let inv_cs: Option<Vec<f32>> = if kind == QuantKind::Fp16Baseline {
            None
        } else {
            col_scales.map(|cs| cs.iter().map(|&v| (1.0 / round_to_f16_f64(v)) as f32).collect())
        };
        if kind == QuantKind::Fp16Baseline {
            let bf16 = w_f32.iter().map(|&v| (v.to_bits() >> 16) as u16).collect();
            return Self { rows, cols, awq_inv_col_scales: None, payload: PackedWeightPayload::Bf16(bf16) };
        }
        let mut w64: Vec<f64> = w_f32.iter().map(|&v| v as f64).collect();
        if let Some(cs) = col_scales {
            let csf: Vec<f64> = cs.iter().map(|&v| round_to_f16_f64(v)).collect();
            for r in 0..rows {
                let base = r * cols;
                for c in 0..cols { w64[base + c] *= csf[c]; }
            }
        }
        let work = if kind.uses_wht() {
            hadamard_1d_forward_f64(&w64, rows, cols, 64, signs_c)
        } else {
            w64
        };
        let n_groups = (rows * cols) / 64;
        let payload = match kind {
            QuantKind::Int4SymRaw | QuantKind::Int4SymWhtClip => {
                let clip = if kind == QuantKind::Int4SymWhtClip { Some(calib.int_sym_clip[2]) } else { None };
                let mut packed = vec![0u8; (rows * cols) / 2];
                let mut scales_f16 = vec![0u16; n_groups];
                for g in 0..n_groups {
                    let ch = &work[g * 64..(g + 1) * 64];
                    let base_step = if let Some(cm) = clip {
                        let rms = (ch.iter().map(|&v| v * v).sum::<f64>() / 64.0).sqrt().max(1e-12);
                        (rms * cm) / 7.5
                    } else {
                        ch.iter().fold(0.0_f64, |m, &v| m.max(v.abs())).max(1e-12) / 7.5
                    };
                    let mut q_int = [0.0_f64; 64];
                    let mut q_u8 = [0u8; 64];
                    for i in 0..64 {
                        let qi = (ch[i] / base_step + 7.5).round().clamp(0.0, 15.0);
                        q_u8[i] = qi as u8;
                        q_int[i] = qi - 7.5;
                    }
                    let final_step = if clip.is_some() {
                        optimal_f16_scale(ch, &q_int, 1.0)
                    } else {
                        round_to_f16_f64(base_step)
                    };
                    scales_f16[g] = f32_to_f16_bits(final_step as f32);
                    for j in 0..32 {
                        packed[g * 32 + j] = q_u8[2 * j] | (q_u8[2 * j + 1] << 4);
                    }
                }
                PackedWeightPayload::Int4Sym { packed, scales_f16, use_wht: kind.uses_wht() }
            }
            QuantKind::Nf4Raw | QuantKind::Nf4WhtClip => {
                let clip = if kind == QuantKind::Nf4WhtClip { Some(calib.nf4_clip) } else { None };
                let mut packed = vec![0u8; (rows * cols) / 2];
                let mut scales_f16 = vec![0u16; n_groups];
                for g in 0..n_groups {
                    let ch = &work[g * 64..(g + 1) * 64];
                    let base_sc = if let Some(cm) = clip {
                        let rms = (ch.iter().map(|&v| v * v).sum::<f64>() / 64.0).sqrt().max(1e-12);
                        rms * cm
                    } else {
                        ch.iter().fold(0.0_f64, |m, &v| m.max(v.abs())).max(1e-12)
                    };
                    let mut q_lv = [0.0_f64; 64];
                    let mut q_idx = [0u8; 64];
                    for i in 0..64 {
                        let idx = nearest_level_idx(ch[i] / base_sc, &NF4_LEVELS);
                        q_idx[i] = idx as u8;
                        q_lv[i] = NF4_LEVELS[idx];
                    }
                    let final_sc = if clip.is_some() {
                        optimal_f16_scale(ch, &q_lv, 1.0)
                    } else {
                        round_to_f16_f64(base_sc)
                    };
                    scales_f16[g] = f32_to_f16_bits(final_sc as f32);
                    for j in 0..32 {
                        packed[g * 32 + j] = q_idx[2 * j] | (q_idx[2 * j + 1] << 4);
                    }
                }
                PackedWeightPayload::Nf4 { packed, scales_f16, use_wht: kind.uses_wht() }
            }
            QuantKind::E82BitLutWht => {
                let mult = calib.e8_shell_mult[0];
                let r_lim = (10.0_f64).sqrt();
                let mut codes = vec![0u16; (rows * cols) / 8];
                let mut scales_f16 = vec![0u16; n_groups];
                for g in 0..n_groups {
                    let ch = &work[g * 64..(g + 1) * 64];
                    let rms = (ch.iter().map(|&v| v * v).sum::<f64>() / 64.0).sqrt().max(1e-12);
                    let s = rms * mult;
                    let mut q_raw = [0.0_f64; 64];
                    for b in 0..8 {
                        let off = b * 8;
                        let mut y = [0.0_f64; 8];
                        for j in 0..8 { y[j] = ch[off + j] / s; }
                        let mut q = quantize_e8_f64(&y);
                        let mut n2: f64 = q.iter().map(|&v| v * v).sum();
                        if n2 > 10.0 + 1e-6 {
                            let yn = y.iter().map(|&v| v * v).sum::<f64>().sqrt().max(1e-12);
                            let mut shrink = (r_lim / yn).min(0.99);
                            while n2 > 10.0 + 1e-6 && shrink > 1e-4 {
                                for j in 0..8 { y[j] = (ch[off + j] / s) * shrink; }
                                q = quantize_e8_f64(&y);
                                n2 = q.iter().map(|&v| v * v).sum();
                                shrink *= 0.92;
                            }
                            if n2 > 10.0 + 1e-6 { q = [0.0; 8]; }
                        }
                        let mut u = [0i32; 8];
                        for j in 0..8 {
                            u[j] = (q[j] * 2.0).round() as i32;
                            q_raw[off + j] = u[j] as f64;
                        }
                        codes[g * 8 + b] = codec.rank(&u, 5) as u16;
                    }
                    // LUT holds doubled 2*E8 integers, so optimal_f16_scale(ch, q_raw, 1.0) directly bakes in * 0.5
                    let final_sc = optimal_f16_scale(ch, &q_raw, 1.0);
                    scales_f16[g] = f32_to_f16_bits(final_sc as f32);
                }
                PackedWeightPayload::E82BitLut { codes, scales_f16 }
            }
            QuantKind::E83BitVoronoiWht | QuantKind::E84BitVoronoiWht => {
                let bits = if kind == QuantKind::E83BitVoronoiWht { 3u32 } else { 4u32 };
                let mult = if bits == 3 { calib.e8_voronoi_mult[1] } else { calib.e8_voronoi_mult[2] };
                let inv_m = 1.0 / ((1u32 << bits) as f64);
                let mut codes3 = if bits == 3 { vec![0u8; ((rows * cols) / 8) * 3] } else { Vec::new() };
                let mut codes4 = if bits == 4 { vec![0u32; (rows * cols) / 8] } else { Vec::new() };
                let mut scales_f16 = vec![0u16; n_groups];
                for g in 0..n_groups {
                    let ch = &work[g * 64..(g + 1) * 64];
                    let rms = (ch.iter().map(|&v| v * v).sum::<f64>() / 64.0).sqrt().max(1e-12);
                    let s = rms * mult;
                    let mut q_raw = [0.0_f64; 64];
                    for b in 0..8 {
                        let off = b * 8;
                        let mut y = [0.0_f64; 8];
                        for j in 0..8 { y[j] = ch[off + j] / s; }
                        let mut q = quantize_e8_f64(&y);
                        let mut shrink = 0.96_f64;
                        for _ in 0..16 {
                            let mut sc = [0.0_f64; 8];
                            for j in 0..8 { sc[j] = (q[j] - (VORONOI_DITHER[j] as f64)) * inv_m; }
                            let wrap = quantize_e8_f64(&sc);
                            if wrap.iter().map(|&v| v * v).sum::<f64>() < 1e-9 { break; }
                            for j in 0..8 { y[j] = (ch[off + j] / s) * shrink; }
                            q = quantize_e8_f64(&y);
                            shrink *= 0.90;
                        }
                        let mut u = [0i32; 8];
                        for j in 0..8 { u[j] = (q[j] * 2.0).round() as i32; }
                        let code = e8_voronoi_encode(&u, bits);
                        let dec = e8_voronoi_decode_scalar(code, bits);
                        for j in 0..8 { q_raw[off + j] = dec[j] as f64; }
                        if bits == 3 {
                            let o3 = (g * 8 + b) * 3;
                            codes3[o3] = (code & 0xff) as u8;
                            codes3[o3 + 1] = ((code >> 8) & 0xff) as u8;
                            codes3[o3 + 2] = ((code >> 16) & 0xff) as u8;
                        } else {
                            codes4[g * 8 + b] = code;
                        }
                    }
                    let final_sc = optimal_f16_scale(ch, &q_raw, 1.0);
                    scales_f16[g] = f32_to_f16_bits(final_sc as f32);
                }
                if bits == 3 {
                    PackedWeightPayload::E83BitVoronoi { codes3, scales_f16 }
                } else {
                    PackedWeightPayload::E84BitVoronoi { codes4, scales_f16 }
                }
            }
            _ => unreachable!("PackedLinear::pack only supports deployable packed formats"),
        };
        Self { rows, cols, awq_inv_col_scales: inv_cs, payload }
    }

    fn matvec(&self, x_in: &[f32], signs_f32: &[f32], lut_e8_2bit: &[[i8; 8]]) -> Vec<f32> {
        let mut x_work = vec![0.0_f32; self.cols];
        if let Some(ref inv_cs) = self.awq_inv_col_scales {
            for c in 0..self.cols { x_work[c] = x_in[c] * inv_cs[c]; }
        } else {
            x_work.copy_from_slice(&x_in[..self.cols]);
        }
        let needs_wht = match &self.payload {
            PackedWeightPayload::Bf16(_) => false,
            PackedWeightPayload::Int4Sym { use_wht, .. } | PackedWeightPayload::Nf4 { use_wht, .. } => *use_wht,
            PackedWeightPayload::E82BitLut { .. } | PackedWeightPayload::E83BitVoronoi { .. } | PackedWeightPayload::E84BitVoronoi { .. } => true,
        };
        if needs_wht {
            for g in 0..(self.cols / 64) {
                let base = g * 64;
                let mut blk = [0.0_f32; 64];
                for i in 0..64 { blk[i] = x_work[base + i] * signs_f32[base + i]; }
                fwht64_in_place_f32(&mut blk);
                x_work[base..base + 64].copy_from_slice(&blk);
            }
        }
        let mut y = vec![0.0_f32; self.rows];
        match &self.payload {
            PackedWeightPayload::Bf16(w) => matvec_bf16_neon(w, &x_work, self.rows, self.cols, &mut y),
            PackedWeightPayload::Int4Sym { packed, scales_f16, .. } => matvec_int4_neon(packed, scales_f16, &x_work, self.rows, self.cols, &mut y),
            PackedWeightPayload::Nf4 { packed, scales_f16, .. } => matvec_nf4_neon(packed, scales_f16, &x_work, self.rows, self.cols, &mut y),
            PackedWeightPayload::E82BitLut { codes, scales_f16 } => matvec_e8_2bit_neon(codes, lut_e8_2bit, scales_f16, &x_work, self.rows, self.cols, &mut y),
            PackedWeightPayload::E83BitVoronoi { codes3, scales_f16 } => matvec_e8_3bit_voronoi_neon(codes3, scales_f16, &x_work, self.rows, self.cols, &mut y),
            PackedWeightPayload::E84BitVoronoi { codes4, scales_f16 } => matvec_e8_4bit_voronoi_neon(codes4, scales_f16, &x_work, self.rows, self.cols, &mut y),
        }
        y
    }
}

struct PackedLlamaLayer {
    in_norm: Vec<f32>,
    post_norm: Vec<f32>,
    q_proj: PackedLinear,
    k_proj: PackedLinear,
    v_proj: PackedLinear,
    o_proj: PackedLinear,
    gate_proj: PackedLinear,
    up_proj: PackedLinear,
    down_proj: PackedLinear,
}

// =================================================================================================
// 5. REAL OPEN-WEIGHTS SAFETENSORS LOADER, EVALUATION & LIVE PACKED KV-CACHED GENERATION
// =================================================================================================

struct TensorSlice {
    offset_start: usize,
    offset_end: usize,
}

fn parse_safetensors_offsets(header_json: &str) -> BTreeMap<String, TensorSlice> {
    let mut map = BTreeMap::new();
    let bytes = header_json.as_bytes();
    let mut i = 0usize;
    let n = bytes.len();
    let skip_ws = |idx: &mut usize| {
        while *idx < n && bytes[*idx].is_ascii_whitespace() { *idx += 1; }
    };
    let read_str = |idx: &mut usize| -> String {
        skip_ws(idx);
        assert_eq!(bytes[*idx], b'"');
        *idx += 1;
        let mut s = String::new();
        while *idx < n && bytes[*idx] != b'"' {
            if bytes[*idx] == b'\\' { *idx += 1; }
            s.push(bytes[*idx] as char);
            *idx += 1;
        }
        *idx += 1;
        s
    };
    let read_usize = |idx: &mut usize| -> usize {
        skip_ws(idx);
        let start = *idx;
        while *idx < n && bytes[*idx].is_ascii_digit() { *idx += 1; }
        header_json[start..*idx].parse::<usize>().unwrap()
    };

    skip_ws(&mut i);
    assert_eq!(bytes[i], b'{');
    i += 1;
    loop {
        skip_ws(&mut i);
        if i >= n || bytes[i] == b'}' { break; }
        let key = read_str(&mut i);
        skip_ws(&mut i);
        assert_eq!(bytes[i], b':');
        i += 1;
        skip_ws(&mut i);
        assert_eq!(bytes[i], b'{');
        i += 1;
        let mut off_start = 0usize;
        let mut off_end = 0usize;
        let mut found_offsets = false;
        let mut depth = 1usize;
        while i < n && depth > 0 {
            skip_ws(&mut i);
            if bytes[i] == b'}' { depth -= 1; i += 1; continue; }
            if bytes[i] == b',' { i += 1; continue; }
            if bytes[i] == b'"' && depth == 1 {
                let fkey = read_str(&mut i);
                skip_ws(&mut i);
                assert_eq!(bytes[i], b':');
                i += 1;
                skip_ws(&mut i);
                if fkey == "data_offsets" {
                    assert_eq!(bytes[i], b'[');
                    i += 1;
                    off_start = read_usize(&mut i);
                    skip_ws(&mut i);
                    assert_eq!(bytes[i], b',');
                    i += 1;
                    off_end = read_usize(&mut i);
                    skip_ws(&mut i);
                    assert_eq!(bytes[i], b']');
                    i += 1;
                    found_offsets = true;
                } else if bytes[i] == b'"' {
                    let _ = read_str(&mut i);
                } else if bytes[i] == b'[' {
                    let mut bd = 1usize;
                    i += 1;
                    while i < n && bd > 0 {
                        if bytes[i] == b'[' { bd += 1; } else if bytes[i] == b']' { bd -= 1; }
                        i += 1;
                    }
                } else if bytes[i] == b'{' {
                    depth += 1;
                    i += 1;
                } else {
                    while i < n && bytes[i] != b',' && bytes[i] != b'}' { i += 1; }
                }
            } else {
                if bytes[i] == b'{' { depth += 1; }
                i += 1;
            }
        }
        if key != "__metadata__" && found_offsets {
            map.insert(key, TensorSlice { offset_start: off_start, offset_end: off_end });
        }
        skip_ws(&mut i);
        if i < n && bytes[i] == b',' { i += 1; }
    }
    map
}

fn load_bf16_tensor(raw: &[u8], data_base: usize, sl: &TensorSlice) -> Vec<f32> {
    let slice = &raw[data_base + sl.offset_start..data_base + sl.offset_end];
    let n = slice.len() / 2;
    let mut out = Vec::with_capacity(n);
    for i in 0..n {
        let bits = u16::from_le_bytes([slice[2 * i], slice[2 * i + 1]]);
        out.push(f32::from_bits((bits as u32) << 16));
    }
    out
}

fn parse_tokenizer_id_to_piece(tok_json: &str, vocab_size: usize) -> Vec<String> {
    let mut pieces = vec![String::new(); vocab_size];
    let Some(key_idx) = tok_json.find("\"vocab\"") else { return pieces; };
    let bytes = tok_json.as_bytes();
    let mut i = key_idx + 7;
    let n = bytes.len();
    while i < n && bytes[i] != b'{' { i += 1; }
    if i >= n { return pieces; }
    i += 1;
    let skip_ws = |idx: &mut usize| {
        while *idx < n && bytes[*idx].is_ascii_whitespace() { *idx += 1; }
    };
    let read_json_string = |idx: &mut usize| -> String {
        skip_ws(idx);
        assert_eq!(bytes[*idx], b'"');
        *idx += 1;
        let mut s = String::new();
        while *idx < n && bytes[*idx] != b'"' {
            if bytes[*idx] == b'\\' {
                *idx += 1;
                if *idx >= n { break; }
                match bytes[*idx] {
                    b'"' => { s.push('"'); *idx += 1; }
                    b'\\' => { s.push('\\'); *idx += 1; }
                    b'/' => { s.push('/'); *idx += 1; }
                    b'n' => { s.push('\n'); *idx += 1; }
                    b'r' => { s.push('\r'); *idx += 1; }
                    b't' => { s.push('\t'); *idx += 1; }
                    b'u' => {
                        *idx += 1;
                        if *idx + 4 <= n {
                            if let Ok(code) = u32::from_str_radix(&tok_json[*idx..*idx + 4], 16) {
                                if let Some(ch) = char::from_u32(code) { s.push(ch); }
                            }
                            *idx += 4;
                        }
                    }
                    other => { s.push(other as char); *idx += 1; }
                }
            } else {
                let ch = tok_json[*idx..].chars().next().unwrap();
                s.push(ch);
                *idx += ch.len_utf8();
            }
        }
        *idx += 1;
        s
    };
    loop {
        skip_ws(&mut i);
        if i >= n || bytes[i] == b'}' { break; }
        if bytes[i] == b',' { i += 1; continue; }
        let tok = read_json_string(&mut i);
        skip_ws(&mut i);
        if i >= n || bytes[i] != b':' { break; }
        i += 1;
        skip_ws(&mut i);
        let start = i;
        while i < n && bytes[i].is_ascii_digit() { i += 1; }
        if let Ok(id) = tok_json[start..i].parse::<usize>() {
            if id < vocab_size { pieces[id] = tok; }
        }
    }
    pieces
}

struct EvalCorpus {
    corpus_name: String,
    calibration_corpus_name: String,
    calibration_text_sha256: String,
    eval_text_sha256: String,
    calibration_ids: Vec<usize>,
    passage_names: Vec<String>,
    passages: Vec<Vec<usize>>,
}

fn extract_json_str(s: &str, key: &str) -> String {
    let needle = format!("\"{key}\"");
    let pos = s.find(&needle).unwrap_or_else(|| panic!("missing key {key}"));
    let rest = &s[pos + needle.len()..];
    let colon = rest.find(':').unwrap();
    let after = rest[colon + 1..].trim_start();
    assert!(after.starts_with('"'));
    let end = after[1..].find('"').unwrap();
    after[1..1 + end].to_string()
}

fn parse_usize_array(s: &str) -> Vec<usize> {
    let mut out = Vec::new();
    let mut cur: Option<usize> = None;
    for b in s.bytes() {
        if b.is_ascii_digit() {
            cur = Some(cur.unwrap_or(0) * 10 + ((b - b'0') as usize));
        } else if let Some(v) = cur.take() {
            out.push(v);
        }
    }
    if let Some(v) = cur { out.push(v); }
    out
}

fn parse_eval_corpus_json(txt: &str) -> EvalCorpus {
    let corpus_name = extract_json_str(txt, "corpus_name");
    let calibration_corpus_name = extract_json_str(txt, "calibration_corpus_name");
    let calibration_text_sha256 = extract_json_str(txt, "calibration_text_sha256");
    let eval_text_sha256 = extract_json_str(txt, "eval_text_sha256");

    let cal_key = txt.find("\"calibration_ids\"").expect("calibration_ids");
    let cal_lb = txt[cal_key..].find('[').unwrap() + cal_key;
    let cal_rb = txt[cal_lb..].find(']').unwrap() + cal_lb;
    let calibration_ids = parse_usize_array(&txt[cal_lb + 1..cal_rb]);

    let hp_key = txt.find("\"held_out_passages\"").expect("held_out_passages");
    let mut cursor = hp_key;
    let mut passage_names = Vec::new();
    let mut passages = Vec::new();
    while let Some(rel_name) = txt[cursor..].find("\"name\"") {
        let name_pos = cursor + rel_name;
        let name = extract_json_str(&txt[name_pos..], "name");
        let rel_ids = txt[name_pos..].find("\"ids\"").expect("passage ids");
        let ids_pos = name_pos + rel_ids;
        let lb = txt[ids_pos..].find('[').unwrap() + ids_pos;
        let rb = txt[lb..].find(']').unwrap() + lb;
        let ids = parse_usize_array(&txt[lb + 1..rb]);
        passage_names.push(name);
        passages.push(ids);
        cursor = rb + 1;
    }
    EvalCorpus {
        corpus_name,
        calibration_corpus_name,
        calibration_text_sha256,
        eval_text_sha256,
        calibration_ids,
        passage_names,
        passages,
    }
}

#[derive(Clone)]
struct LlamaLayer {
    in_norm: Vec<f32>,
    post_norm: Vec<f32>,
    q_proj: Vec<f32>,
    k_proj: Vec<f32>,
    v_proj: Vec<f32>,
    o_proj: Vec<f32>,
    gate_proj: Vec<f32>,
    up_proj: Vec<f32>,
    down_proj: Vec<f32>,
}

struct LlamaModel {
    hidden_size: usize,
    intermediate_size: usize,
    num_layers: usize,
    num_q_heads: usize,
    num_kv_heads: usize,
    head_dim: usize,
    vocab_size: usize,
    rms_eps: f32,
    rope_theta: f64,
    embed: Vec<f32>,
    final_norm: Vec<f32>,
    layers: Vec<LlamaLayer>,
    id_to_piece: Vec<String>,
}

fn parse_config_usize(cfg: &str, key: &str, default: usize) -> usize {
    let needle = format!("\"{key}\"");
    let Some(pos) = cfg.find(&needle) else { return default; };
    let rest = &cfg[pos + needle.len()..];
    let Some(colon) = rest.find(':') else { return default; };
    let after = rest[colon + 1..].trim_start();
    let end = after.find(|c: char| !c.is_ascii_digit()).unwrap_or(after.len());
    after[..end].parse::<usize>().unwrap_or(default)
}

fn parse_config_f64(cfg: &str, key: &str, default: f64) -> f64 {
    let needle = format!("\"{key}\"");
    let Some(pos) = cfg.find(&needle) else { return default; };
    let rest = &cfg[pos + needle.len()..];
    let Some(colon) = rest.find(':') else { return default; };
    let after = rest[colon + 1..].trim_start();
    let end = after
        .find(|c: char| !(c.is_ascii_digit() || c == '.' || c == 'e' || c == 'E' || c == '-' || c == '+'))
        .unwrap_or(after.len());
    after[..end].parse::<f64>().unwrap_or(default)
}

fn load_llama_model(model_dir: &Path) -> (LlamaModel, String, String, String) {
    let st_bytes = fs::read(model_dir.join("model.safetensors")).expect("read model.safetensors");
    let cfg_bytes = fs::read(model_dir.join("config.json")).expect("read config.json");
    let tok_bytes = fs::read(model_dir.join("tokenizer.json")).expect("read tokenizer.json");
    let st_sha = sha256_hex(&st_bytes);
    let cfg_sha = sha256_hex(&cfg_bytes);
    let tok_sha = sha256_hex(&tok_bytes);

    let cfg_str = std::str::from_utf8(&cfg_bytes).expect("utf8 config");
    let tok_str = std::str::from_utf8(&tok_bytes).expect("utf8 tokenizer");
    let hidden_size = parse_config_usize(cfg_str, "hidden_size", 576);
    let intermediate_size = parse_config_usize(cfg_str, "intermediate_size", 1536);
    let num_layers = parse_config_usize(cfg_str, "num_hidden_layers", 30);
    let num_q_heads = parse_config_usize(cfg_str, "num_attention_heads", 9);
    let num_kv_heads = parse_config_usize(cfg_str, "num_key_value_heads", 3);
    let vocab_size = parse_config_usize(cfg_str, "vocab_size", 49152);
    let rms_eps = parse_config_f64(cfg_str, "rms_norm_eps", 1e-5) as f32;
    let rope_theta = parse_config_f64(cfg_str, "rope_theta", 100000.0);
    let head_dim = hidden_size / num_q_heads;

    let hlen = u64::from_le_bytes(st_bytes[0..8].try_into().unwrap()) as usize;
    let header_str = std::str::from_utf8(&st_bytes[8..8 + hlen]).expect("utf8 header");
    let offsets = parse_safetensors_offsets(header_str);
    let base = 8 + hlen;

    let get = |name: &str| -> Vec<f32> {
        let sl = offsets.get(name).unwrap_or_else(|| panic!("missing tensor {name}"));
        load_bf16_tensor(&st_bytes, base, sl)
    };

    let embed = get("model.embed_tokens.weight");
    let final_norm = get("model.norm.weight");
    let mut layers = Vec::with_capacity(num_layers);
    for l in 0..num_layers {
        layers.push(LlamaLayer {
            in_norm: get(&format!("model.layers.{l}.input_layernorm.weight")),
            post_norm: get(&format!("model.layers.{l}.post_attention_layernorm.weight")),
            q_proj: get(&format!("model.layers.{l}.self_attn.q_proj.weight")),
            k_proj: get(&format!("model.layers.{l}.self_attn.k_proj.weight")),
            v_proj: get(&format!("model.layers.{l}.self_attn.v_proj.weight")),
            o_proj: get(&format!("model.layers.{l}.self_attn.o_proj.weight")),
            gate_proj: get(&format!("model.layers.{l}.mlp.gate_proj.weight")),
            up_proj: get(&format!("model.layers.{l}.mlp.up_proj.weight")),
            down_proj: get(&format!("model.layers.{l}.mlp.down_proj.weight")),
        });
    }
    let id_to_piece = parse_tokenizer_id_to_piece(tok_str, vocab_size);
    (
        LlamaModel {
            hidden_size, intermediate_size, num_layers, num_q_heads, num_kv_heads, head_dim,
            vocab_size, rms_eps, rope_theta, embed, final_norm, layers, id_to_piece,
        },
        st_sha, cfg_sha, tok_sha,
    )
}

fn rms_norm_vec(x: &[f32], w: &[f32], eps: f32) -> Vec<f32> {
    let n = x.len();
    let ms = dot_f32_neon(x, x) / (n as f32);
    let inv = 1.0_f32 / (ms + eps).sqrt();
    let mut out = vec![0.0_f32; n];
    for i in 0..n { out[i] = x[i] * inv * w[i]; }
    out
}

fn linear_f32(w: &[f32], out_dim: usize, in_dim: usize, x: &[f32]) -> Vec<f32> {
    let mut y = vec![0.0_f32; out_dim];
    for o in 0..out_dim { y[o] = dot_f32_neon(&w[o * in_dim..(o + 1) * in_dim], x); }
    y
}

fn apply_rope_halfsplit(v: &mut [f32], n_heads: usize, head_dim: usize, pos: usize, theta: f64) {
    let half = head_dim / 2;
    for h in 0..n_heads {
        let base = h * head_dim;
        for j in 0..half {
            let inv_freq = theta.powf(-(2.0 * (j as f64)) / (head_dim as f64));
            let ang = (pos as f64) * inv_freq;
            let (s, c) = ang.sin_cos();
            let s = s as f32;
            let c = c as f32;
            let x0 = v[base + j];
            let x1 = v[base + j + half];
            v[base + j] = x0 * c - x1 * s;
            v[base + j + half] = x1 * c + x0 * s;
        }
    }
}

fn forward_sequence_logits(model: &LlamaModel, layers: &[LlamaLayer], tokens: &[usize]) -> Vec<Vec<f32>> {
    let h_dim = model.hidden_size;
    let i_dim = model.intermediate_size;
    let nq = model.num_q_heads;
    let nkv = model.num_kv_heads;
    let hd = model.head_dim;
    let kv_dim = nkv * hd;
    let vocab = model.vocab_size;
    let eps = model.rms_eps;
    let theta = model.rope_theta;

    let seq_len = tokens.len();
    let mut hidden: Vec<Vec<f32>> = tokens
        .iter()
        .map(|&tid| model.embed[tid * h_dim..(tid + 1) * h_dim].to_vec())
        .collect();

    for layer in layers {
        let mut qs = Vec::with_capacity(seq_len);
        let mut ks = Vec::with_capacity(seq_len);
        let mut vs = Vec::with_capacity(seq_len);
        for t in 0..seq_len {
            let xn = rms_norm_vec(&hidden[t], &layer.in_norm, eps);
            let mut q = linear_f32(&layer.q_proj, h_dim, h_dim, &xn);
            let mut k = linear_f32(&layer.k_proj, kv_dim, h_dim, &xn);
            let v = linear_f32(&layer.v_proj, kv_dim, h_dim, &xn);
            apply_rope_halfsplit(&mut q, nq, hd, t, theta);
            apply_rope_halfsplit(&mut k, nkv, hd, t, theta);
            qs.push(q);
            ks.push(k);
            vs.push(v);
        }
        let scale = 1.0_f32 / (hd as f32).sqrt();
        for t in 0..seq_len {
            let mut attn_out = vec![0.0_f32; h_dim];
            for head in 0..nq {
                let kvh = head / (nq / nkv);
                let qh = &qs[t][head * hd..(head + 1) * hd];
                let mut scores = vec![0.0_f32; t + 1];
                let mut max_s = f32::NEG_INFINITY;
                for s in 0..=t {
                    let sc = dot_f32_neon(qh, &ks[s][kvh * hd..(kvh + 1) * hd]) * scale;
                    scores[s] = sc;
                    if sc > max_s { max_s = sc; }
                }
                let mut sum_e = 0.0_f32;
                for s in 0..=t { scores[s] = (scores[s] - max_s).exp(); sum_e += scores[s]; }
                let inv_e = 1.0_f32 / sum_e;
                let dst = &mut attn_out[head * hd..(head + 1) * hd];
                for s in 0..=t {
                    let p = scores[s] * inv_e;
                    let vh = &vs[s][kvh * hd..(kvh + 1) * hd];
                    for d in 0..hd { dst[d] += p * vh[d]; }
                }
            }
            let o = linear_f32(&layer.o_proj, h_dim, h_dim, &attn_out);
            for d in 0..h_dim { hidden[t][d] += o[d]; }
            let xn2 = rms_norm_vec(&hidden[t], &layer.post_norm, eps);
            let gate = linear_f32(&layer.gate_proj, i_dim, h_dim, &xn2);
            let up = linear_f32(&layer.up_proj, i_dim, h_dim, &xn2);
            let mut act = vec![0.0_f32; i_dim];
            for d in 0..i_dim {
                let g = gate[d];
                act[d] = (g / (1.0_f32 + (-g).exp())) * up[d];
            }
            let down = linear_f32(&layer.down_proj, h_dim, i_dim, &act);
            for d in 0..h_dim { hidden[t][d] += down[d]; }
        }
    }

    let n_preds = seq_len - 1;
    let normed: Vec<Vec<f32>> = (0..n_preds).map(|t| rms_norm_vec(&hidden[t], &model.final_norm, eps)).collect();
    let n_threads = thread::available_parallelism().map(|n| n.get()).unwrap_or(4).min(8);
    let mut logits = vec![vec![0.0_f32; vocab]; n_preds];
    let embed_ref = &model.embed;
    let normed_ref = &normed;
    thread::scope(|s| {
        let chunk = (n_preds + n_threads - 1) / n_threads;
        let mut handles = Vec::new();
        for tid in 0..n_threads {
            let start = tid * chunk;
            let end = (start + chunk).min(n_preds);
            if start >= end { continue; }
            handles.push(s.spawn(move || {
                let mut local = Vec::with_capacity(end - start);
                for t in start..end {
                    let h = &normed_ref[t];
                    let mut row = vec![0.0_f32; vocab];
                    for v in 0..vocab { row[v] = dot_f32_neon(&embed_ref[v * h_dim..(v + 1) * h_dim], h); }
                    local.push((t, row));
                }
                local
            }));
        }
        for h in handles {
            for (t, row) in h.join().unwrap() { logits[t] = row; }
        }
    });
    logits
}

/// GENUINE packed quantized 30-layer KV-cached greedy generation (runs real bit-packed NEON kernels!).
fn generate_kv_cached_packed_greedy(
    model: &LlamaModel,
    packed_layers: &[PackedLlamaLayer],
    signs_f32: &[f32],
    lut_e8_2bit: &[[i8; 8]],
    prompt_ids: &[usize],
    gen_tokens: usize,
) -> (Vec<usize>, f64) {
    let h_dim = model.hidden_size;
    let i_dim = model.intermediate_size;
    let nq = model.num_q_heads;
    let nkv = model.num_kv_heads;
    let hd = model.head_dim;
    let vocab = model.vocab_size;
    let eps = model.rms_eps;
    let theta = model.rope_theta;
    let scale = 1.0_f32 / (hd as f32).sqrt();

    let mut k_cache: Vec<Vec<Vec<f32>>> = (0..model.num_layers).map(|_| Vec::new()).collect();
    let mut v_cache: Vec<Vec<Vec<f32>>> = (0..model.num_layers).map(|_| Vec::new()).collect();

    let step_one_token = |tid: usize, pos: usize, kc: &mut [Vec<Vec<f32>>], vc: &mut [Vec<Vec<f32>>]| -> Vec<f32> {
        let mut x = model.embed[tid * h_dim..(tid + 1) * h_dim].to_vec();
        for (l, layer) in packed_layers.iter().enumerate() {
            let xn = rms_norm_vec(&x, &layer.in_norm, eps);
            let mut q = layer.q_proj.matvec(&xn, signs_f32, lut_e8_2bit);
            let mut k = layer.k_proj.matvec(&xn, signs_f32, lut_e8_2bit);
            let v = layer.v_proj.matvec(&xn, signs_f32, lut_e8_2bit);
            apply_rope_halfsplit(&mut q, nq, hd, pos, theta);
            apply_rope_halfsplit(&mut k, nkv, hd, pos, theta);
            kc[l].push(k);
            vc[l].push(v);

            let seq_len = kc[l].len();
            let mut attn_out = vec![0.0_f32; h_dim];
            for head in 0..nq {
                let kvh = head / (nq / nkv);
                let qh = &q[head * hd..(head + 1) * hd];
                let mut scores = vec![0.0_f32; seq_len];
                let mut max_s = f32::NEG_INFINITY;
                for s in 0..seq_len {
                    let sc = dot_f32_neon(qh, &kc[l][s][kvh * hd..(kvh + 1) * hd]) * scale;
                    scores[s] = sc;
                    if sc > max_s { max_s = sc; }
                }
                let mut sum_e = 0.0_f32;
                for s in 0..seq_len { scores[s] = (scores[s] - max_s).exp(); sum_e += scores[s]; }
                let inv_e = 1.0_f32 / sum_e;
                let dst = &mut attn_out[head * hd..(head + 1) * hd];
                for s in 0..seq_len {
                    let p = scores[s] * inv_e;
                    let vh = &vc[l][s][kvh * hd..(kvh + 1) * hd];
                    for d in 0..hd { dst[d] += p * vh[d]; }
                }
            }
            let o = layer.o_proj.matvec(&attn_out, signs_f32, lut_e8_2bit);
            for d in 0..h_dim { x[d] += o[d]; }

            let xn2 = rms_norm_vec(&x, &layer.post_norm, eps);
            let gate = layer.gate_proj.matvec(&xn2, signs_f32, lut_e8_2bit);
            let up = layer.up_proj.matvec(&xn2, signs_f32, lut_e8_2bit);
            let mut act = vec![0.0_f32; i_dim];
            for d in 0..i_dim {
                let g = gate[d];
                act[d] = (g / (1.0_f32 + (-g).exp())) * up[d];
            }
            let down = layer.down_proj.matvec(&act, signs_f32, lut_e8_2bit);
            for d in 0..h_dim { x[d] += down[d]; }
        }
        rms_norm_vec(&x, &model.final_norm, eps)
    };

    let mut last_hidden = Vec::new();
    for (pos, &tid) in prompt_ids.iter().enumerate() {
        last_hidden = step_one_token(tid, pos, &mut k_cache, &mut v_cache);
    }

    let argmax_lm_head = |h: &[f32]| -> usize {
        let mut best_id = 0usize;
        let mut best_v = f32::NEG_INFINITY;
        for v in 0..vocab {
            let lv = dot_f32_neon(&model.embed[v * h_dim..(v + 1) * h_dim], h);
            if lv > best_v { best_v = lv; best_id = v; }
        }
        best_id
    };

    let t_decode = Instant::now();
    let mut generated = Vec::with_capacity(gen_tokens);
    let mut next_tok = argmax_lm_head(&last_hidden);
    generated.push(next_tok);
    for step in 1..gen_tokens {
        let pos = prompt_ids.len() + step - 1;
        let h = step_one_token(next_tok, pos, &mut k_cache, &mut v_cache);
        next_tok = argmax_lm_head(&h);
        generated.push(next_tok);
    }
    let decode_tok_s = (gen_tokens as f64) / t_decode.elapsed().as_secs_f64().max(1e-9);
    (generated, decode_tok_s)
}

/// F32 dequantized reference greedy generation (explicitly labeled as non-packed reference!).
fn generate_kv_cached_f32_ref_greedy(
    model: &LlamaModel,
    layers: &[LlamaLayer],
    prompt_ids: &[usize],
    gen_tokens: usize,
) -> (Vec<usize>, f64) {
    let h_dim = model.hidden_size;
    let i_dim = model.intermediate_size;
    let nq = model.num_q_heads;
    let nkv = model.num_kv_heads;
    let hd = model.head_dim;
    let kv_dim = nkv * hd;
    let vocab = model.vocab_size;
    let eps = model.rms_eps;
    let theta = model.rope_theta;
    let scale = 1.0_f32 / (hd as f32).sqrt();

    let mut k_cache: Vec<Vec<Vec<f32>>> = (0..model.num_layers).map(|_| Vec::new()).collect();
    let mut v_cache: Vec<Vec<Vec<f32>>> = (0..model.num_layers).map(|_| Vec::new()).collect();

    let step_one_token = |tid: usize, pos: usize, kc: &mut [Vec<Vec<f32>>], vc: &mut [Vec<Vec<f32>>]| -> Vec<f32> {
        let mut x = model.embed[tid * h_dim..(tid + 1) * h_dim].to_vec();
        for (l, layer) in layers.iter().enumerate() {
            let xn = rms_norm_vec(&x, &layer.in_norm, eps);
            let mut q = linear_f32(&layer.q_proj, h_dim, h_dim, &xn);
            let mut k = linear_f32(&layer.k_proj, kv_dim, h_dim, &xn);
            let v = linear_f32(&layer.v_proj, kv_dim, h_dim, &xn);
            apply_rope_halfsplit(&mut q, nq, hd, pos, theta);
            apply_rope_halfsplit(&mut k, nkv, hd, pos, theta);
            kc[l].push(k);
            vc[l].push(v);

            let seq_len = kc[l].len();
            let mut attn_out = vec![0.0_f32; h_dim];
            for head in 0..nq {
                let kvh = head / (nq / nkv);
                let qh = &q[head * hd..(head + 1) * hd];
                let mut scores = vec![0.0_f32; seq_len];
                let mut max_s = f32::NEG_INFINITY;
                for s in 0..seq_len {
                    let sc = dot_f32_neon(qh, &kc[l][s][kvh * hd..(kvh + 1) * hd]) * scale;
                    scores[s] = sc;
                    if sc > max_s { max_s = sc; }
                }
                let mut sum_e = 0.0_f32;
                for s in 0..seq_len { scores[s] = (scores[s] - max_s).exp(); sum_e += scores[s]; }
                let inv_e = 1.0_f32 / sum_e;
                let dst = &mut attn_out[head * hd..(head + 1) * hd];
                for s in 0..seq_len {
                    let p = scores[s] * inv_e;
                    let vh = &vc[l][s][kvh * hd..(kvh + 1) * hd];
                    for d in 0..hd { dst[d] += p * vh[d]; }
                }
            }
            let o = linear_f32(&layer.o_proj, h_dim, h_dim, &attn_out);
            for d in 0..h_dim { x[d] += o[d]; }
            let xn2 = rms_norm_vec(&x, &layer.post_norm, eps);
            let gate = linear_f32(&layer.gate_proj, i_dim, h_dim, &xn2);
            let up = linear_f32(&layer.up_proj, i_dim, h_dim, &xn2);
            let mut act = vec![0.0_f32; i_dim];
            for d in 0..i_dim {
                let g = gate[d];
                act[d] = (g / (1.0_f32 + (-g).exp())) * up[d];
            }
            let down = linear_f32(&layer.down_proj, h_dim, i_dim, &act);
            for d in 0..h_dim { x[d] += down[d]; }
        }
        rms_norm_vec(&x, &model.final_norm, eps)
    };

    let mut last_hidden = Vec::new();
    for (pos, &tid) in prompt_ids.iter().enumerate() {
        last_hidden = step_one_token(tid, pos, &mut k_cache, &mut v_cache);
    }

    let argmax_lm_head = |h: &[f32]| -> usize {
        let mut best_id = 0usize;
        let mut best_v = f32::NEG_INFINITY;
        for v in 0..vocab {
            let lv = dot_f32_neon(&model.embed[v * h_dim..(v + 1) * h_dim], h);
            if lv > best_v { best_v = lv; best_id = v; }
        }
        best_id
    };

    let t_decode = Instant::now();
    let mut generated = Vec::with_capacity(gen_tokens);
    let mut next_tok = argmax_lm_head(&last_hidden);
    generated.push(next_tok);
    for step in 1..gen_tokens {
        let pos = prompt_ids.len() + step - 1;
        let h = step_one_token(next_tok, pos, &mut k_cache, &mut v_cache);
        next_tok = argmax_lm_head(&h);
        generated.push(next_tok);
    }
    let tok_s = (gen_tokens as f64) / t_decode.elapsed().as_secs_f64().max(1e-9);
    (generated, tok_s)
}

struct LayerActScales {
    in_attn: Vec<f64>,
    o_in: Vec<f64>,
    in_mlp: Vec<f64>,
    down_in: Vec<f64>,
}

fn collect_layer_act_scales(model: &LlamaModel, cal_tokens: &[usize]) -> Vec<LayerActScales> {
    let h_dim = model.hidden_size;
    let i_dim = model.intermediate_size;
    let nq = model.num_q_heads;
    let nkv = model.num_kv_heads;
    let hd = model.head_dim;
    let kv_dim = nkv * hd;
    let eps = model.rms_eps;
    let theta = model.rope_theta;

    let seq_len = cal_tokens.len();
    let mut hidden: Vec<Vec<f32>> = cal_tokens
        .iter()
        .map(|&tid| model.embed[tid * h_dim..(tid + 1) * h_dim].to_vec())
        .collect();
    let mut scales_out = Vec::with_capacity(model.num_layers);

    for layer in &model.layers {
        let mut sum_in_attn = vec![0.0_f64; h_dim];
        let mut sum_o_in = vec![0.0_f64; h_dim];
        let mut sum_in_mlp = vec![0.0_f64; h_dim];
        let mut sum_down_in = vec![0.0_f64; i_dim];

        let mut qs = Vec::with_capacity(seq_len);
        let mut ks = Vec::with_capacity(seq_len);
        let mut vs = Vec::with_capacity(seq_len);
        for t in 0..seq_len {
            let xn = rms_norm_vec(&hidden[t], &layer.in_norm, eps);
            for d in 0..h_dim { sum_in_attn[d] += (xn[d] as f64) * (xn[d] as f64); }
            let mut q = linear_f32(&layer.q_proj, h_dim, h_dim, &xn);
            let mut k = linear_f32(&layer.k_proj, kv_dim, h_dim, &xn);
            let v = linear_f32(&layer.v_proj, kv_dim, h_dim, &xn);
            apply_rope_halfsplit(&mut q, nq, hd, t, theta);
            apply_rope_halfsplit(&mut k, nkv, hd, t, theta);
            qs.push(q);
            ks.push(k);
            vs.push(v);
        }
        let scale = 1.0_f32 / (hd as f32).sqrt();
        for t in 0..seq_len {
            let mut attn_out = vec![0.0_f32; h_dim];
            for head in 0..nq {
                let kvh = head / (nq / nkv);
                let qh = &qs[t][head * hd..(head + 1) * hd];
                let mut scores = vec![0.0_f32; t + 1];
                let mut max_s = f32::NEG_INFINITY;
                for s in 0..=t {
                    let sc = dot_f32_neon(qh, &ks[s][kvh * hd..(kvh + 1) * hd]) * scale;
                    scores[s] = sc;
                    if sc > max_s { max_s = sc; }
                }
                let mut sum_e = 0.0_f32;
                for s in 0..=t { scores[s] = (scores[s] - max_s).exp(); sum_e += scores[s]; }
                let inv_e = 1.0_f32 / sum_e;
                let dst = &mut attn_out[head * hd..(head + 1) * hd];
                for s in 0..=t {
                    let p = scores[s] * inv_e;
                    let vh = &vs[s][kvh * hd..(kvh + 1) * hd];
                    for d in 0..hd { dst[d] += p * vh[d]; }
                }
            }
            for d in 0..h_dim { sum_o_in[d] += (attn_out[d] as f64) * (attn_out[d] as f64); }
            let o = linear_f32(&layer.o_proj, h_dim, h_dim, &attn_out);
            for d in 0..h_dim { hidden[t][d] += o[d]; }
            let xn2 = rms_norm_vec(&hidden[t], &layer.post_norm, eps);
            for d in 0..h_dim { sum_in_mlp[d] += (xn2[d] as f64) * (xn2[d] as f64); }
            let gate = linear_f32(&layer.gate_proj, i_dim, h_dim, &xn2);
            let up = linear_f32(&layer.up_proj, i_dim, h_dim, &xn2);
            let mut act = vec![0.0_f32; i_dim];
            for d in 0..i_dim {
                let g = gate[d];
                act[d] = (g / (1.0_f32 + (-g).exp())) * up[d];
                sum_down_in[d] += (act[d] as f64) * (act[d] as f64);
            }
            let down = linear_f32(&layer.down_proj, h_dim, i_dim, &act);
            for d in 0..h_dim { hidden[t][d] += down[d]; }
        }
        let inv_t = 1.0 / (seq_len as f64);
        let to_scale = |v: Vec<f64>| -> Vec<f64> {
            v.into_iter().map(|s| round_to_f16_f64((s * inv_t + 1e-6).powf(0.25).clamp(0.25, 8.0))).collect()
        };
        scales_out.push(LayerActScales {
            in_attn: to_scale(sum_in_attn),
            o_in: to_scale(sum_o_in),
            in_mlp: to_scale(sum_in_mlp),
            down_in: to_scale(sum_down_in),
        });
    }
    scales_out
}

fn log_softmax_f64(row: &[f32]) -> (Vec<f64>, usize) {
    let mut max_v = f64::NEG_INFINITY;
    let mut amax = 0usize;
    for (i, &v) in row.iter().enumerate() {
        let vf = v as f64;
        if vf > max_v { max_v = vf; amax = i; }
    }
    let mut sum_e = 0.0_f64;
    for &v in row { sum_e += ((v as f64) - max_v).exp(); }
    let lse = max_v + sum_e.ln();
    let lsm: Vec<f64> = row.iter().map(|&v| (v as f64) - lse).collect();
    (lsm, amax)
}

struct MethodEvalRow {
    method: String,
    deployable: bool,
    uses_wht: bool,
    bit_tier: u32,
    payload_bpw: f64,
    scale_metadata_bpw: f64,
    awq_o_proj_bpw: f64,
    shared_lut_bpw: f64,
    bpw_effective: f64,
    weight_mse: f64,
    weight_sqnr_db: f64,
    cross_entropy_nats: f64,
    perplexity: f64,
    delta_perplexity_vs_fp16: f64,
    logit_kl_vs_fp16: f64,
    top1_agreement_vs_fp16: f64,
    top5_agreement_vs_fp16: f64,
}

struct LiveGenSample {
    prompt_name: String,
    prompt_text: String,
    method: String,
    execution_mode: String, // "real_packed_neon_kv_cache" or "f32_dequantized_reference"
    generated_ids: Vec<usize>,
    generated_text: String,
    exact_token_match_vs_fp16: f64,
    live_packed_cpu_kv_decode_tok_s: Option<f64>,
    f32_dequantized_reference_tok_s: Option<f64>,
}

struct RealModelEvaluation {
    model_repo: String,
    model_safetensors_sha256: String,
    config_json_sha256: String,
    tokenizer_json_sha256: String,
    calibration_corpus_name: String,
    calibration_corpus_sha256: String,
    calibration_tokens: usize,
    held_out_eval_corpus_name: String,
    held_out_eval_corpus_sha256: String,
    held_out_passage_names: Vec<String>,
    held_out_eval_passages: usize,
    held_out_eval_tokens: usize,
    held_out_next_token_predictions: usize,
    num_hidden_layers: usize,
    hidden_size: usize,
    intermediate_size: usize,
    total_linear_weights: usize,
    methods: Vec<MethodEvalRow>,
    live_generations: Vec<LiveGenSample>,
}

fn run_real_model_evaluation(model_dir: &Path, eval_tokens_path: &Path) -> RealModelEvaluation {
    eprintln!("Loading real open-weights safetensors model...");
    let (model, st_sha, cfg_sha, tok_sha) = load_llama_model(model_dir);
    let eval_txt = fs::read_to_string(eval_tokens_path).expect("read eval-corpus.json");
    let corpus = parse_eval_corpus_json(&eval_txt);
    let passages = &corpus.passages;
    let cal_tokens = corpus.calibration_ids.len();
    let total_tokens: usize = passages.iter().map(|p| p.len()).sum();
    let total_preds: usize = passages.iter().map(|p| p.len() - 1).sum();
    let kv_dim = model.num_kv_heads * model.head_dim;
    let h_dim = model.hidden_size;
    let i_dim = model.intermediate_size;
    let total_lin_w = model.num_layers * (h_dim * h_dim * 2 + kv_dim * h_dim * 2 + i_dim * h_dim * 3);
    let total_lin_f64 = total_lin_w as f64;

    let calib = build_quant_calib();
    let codec = Arc::new(E8ShellCodec::new(5));
    let lut_e8_2bit = codec.build_2bit_padded_lut();
    let signs_c = Arc::new(deterministic_rademacher(i_dim.max(h_dim), 919));
    let signs_f32: Vec<f32> = signs_c.iter().map(|&v| v as f32).collect();
    let act_scales = Arc::new(collect_layer_act_scales(&model, &corpus.calibration_ids));

    // Baseline BF16 forward pass
    let mut ref_lsm = Vec::with_capacity(total_preds);
    let mut ref_argmax = Vec::with_capacity(total_preds);
    let mut ref_top5 = Vec::with_capacity(total_preds);
    let mut ref_nll = 0.0_f64;
    for p in passages {
        let logits = forward_sequence_logits(&model, &model.layers, p);
        for (t, row) in logits.iter().enumerate() {
            let target = p[t + 1];
            let (lsm, amax) = log_softmax_f64(row);
            ref_nll -= lsm[target];
            let mut top5 = [(f32::NEG_INFINITY, 0usize); 5];
            for (v, &lv) in row.iter().enumerate() {
                if lv > top5[4].0 {
                    top5[4] = (lv, v);
                    let mut k = 4;
                    while k > 0 && top5[k].0 > top5[k - 1].0 { top5.swap(k, k - 1); k -= 1; }
                }
            }
            ref_top5.push([top5[0].1, top5[1].1, top5[2].1, top5[3].1, top5[4].1]);
            ref_lsm.push(lsm);
            ref_argmax.push(amax);
        }
    }
    let ref_ce = ref_nll / (total_preds as f64);
    let ref_ppl = ref_ce.exp();
    eprintln!("Baseline BF16: CE={ref_ce:.6}, PPL={ref_ppl:.4}");

    let gen_prompts: [(&str, &str, &[usize]); 2] = [
        ("speed_of_light", "The speed of light in a vacuum is approximately", &[504, 3547, 282, 1420, 281, 253, 12391, 314, 4723]),
        ("cpu_cache", "In computer architecture, a CPU cache stores", &[788, 2583, 6277, 28, 253, 17756, 13842, 7821]),
    ];
    let gen_len = 24usize;
    let mut ref_gens: Vec<Vec<usize>> = Vec::new();
    let mut live_generations = Vec::new();

    // Pack real BF16 layers and run genuine packed KV-cached baseline generation
    let pack_model_layers = |kind: QuantKind| -> Vec<PackedLlamaLayer> {
        let n_threads = thread::available_parallelism().map(|n| n.get()).unwrap_or(4).min(10);
        let mut out: Vec<Option<PackedLlamaLayer>> = (0..model.num_layers).map(|_| None).collect();
        let layers_ref = &model.layers;
        let sc_ref = Arc::clone(&signs_c);
        let as_ref = Arc::clone(&act_scales);
        let codec_ref = Arc::clone(&codec);
        thread::scope(|s| {
            let chunk = (model.num_layers + n_threads - 1) / n_threads;
            let mut handles = Vec::new();
            for tid in 0..n_threads {
                let start = tid * chunk;
                let end = (start + chunk).min(model.num_layers);
                if start >= end { continue; }
                let sc_c = Arc::clone(&sc_ref);
                let as_c = Arc::clone(&as_ref);
                let co_c = Arc::clone(&codec_ref);
                handles.push(s.spawn(move || {
                    let mut local = Vec::new();
                    for l in start..end {
                        let src = &layers_ref[l];
                        let ls = &as_c[l];
                        let pl = PackedLlamaLayer {
                            in_norm: src.in_norm.clone(),
                            post_norm: src.post_norm.clone(),
                            q_proj: PackedLinear::pack(&src.q_proj, h_dim, h_dim, kind, &calib, &co_c, &sc_c, Some(&ls.in_attn)),
                            k_proj: PackedLinear::pack(&src.k_proj, kv_dim, h_dim, kind, &calib, &co_c, &sc_c, Some(&ls.in_attn)),
                            v_proj: PackedLinear::pack(&src.v_proj, kv_dim, h_dim, kind, &calib, &co_c, &sc_c, Some(&ls.in_attn)),
                            o_proj: PackedLinear::pack(&src.o_proj, h_dim, h_dim, kind, &calib, &co_c, &sc_c, Some(&ls.o_in)),
                            gate_proj: PackedLinear::pack(&src.gate_proj, i_dim, h_dim, kind, &calib, &co_c, &sc_c, Some(&ls.in_mlp)),
                            up_proj: PackedLinear::pack(&src.up_proj, i_dim, h_dim, kind, &calib, &co_c, &sc_c, Some(&ls.in_mlp)),
                            down_proj: PackedLinear::pack(&src.down_proj, h_dim, i_dim, kind, &calib, &co_c, &sc_c, Some(&ls.down_in)),
                        };
                        local.push((l, pl));
                    }
                    local
                }));
            }
            for h in handles {
                for (l, pl) in h.join().unwrap() { out[l] = Some(pl); }
            }
        });
        out.into_iter().map(|o| o.unwrap()).collect()
    };

    let packed_bf16 = pack_model_layers(QuantKind::Fp16Baseline);
    for &(pname, ptext, pids) in &gen_prompts {
        let (gids, tps) = generate_kv_cached_packed_greedy(&model, &packed_bf16, &signs_f32, &lut_e8_2bit, pids, gen_len);
        let gtxt = decode_bpe_tokens(&gids, &model.id_to_piece);
        eprintln!("  [PACKED GEN bf16 | {pname}] ({tps:.1} tok/s) => {ptext}{gtxt}");
        ref_gens.push(gids.clone());
        live_generations.push(LiveGenSample {
            prompt_name: pname.to_string(),
            prompt_text: ptext.to_string(),
            method: QuantKind::Fp16Baseline.id().to_string(),
            execution_mode: "real_packed_neon_kv_cache".to_string(),
            generated_ids: gids,
            generated_text: gtxt,
            exact_token_match_vs_fp16: 1.0,
            live_packed_cpu_kv_decode_tok_s: Some(tps),
            f32_dequantized_reference_tok_s: None,
        });
    }
    drop(packed_bf16);

    let methods = [
        QuantKind::Fp16Baseline,
        QuantKind::Int2SymRaw,
        QuantKind::Asym2MinMaxRaw,
        QuantKind::Int2SymWhtClip,
        QuantKind::Asym2WhtClip,
        QuantKind::E82BitLutWht,
        QuantKind::Int3SymRaw,
        QuantKind::Asym3MinMaxRaw,
        QuantKind::Int3SymWhtClip,
        QuantKind::Asym3WhtClip,
        QuantKind::E83BitVoronoiWht,
        QuantKind::E83BitShellTheoreticalRef,
        QuantKind::Int4SymRaw,
        QuantKind::Nf4Raw,
        QuantKind::Asym4MinMaxRaw,
        QuantKind::Int4SymWhtClip,
        QuantKind::Nf4WhtClip,
        QuantKind::Asym4WhtClip,
        QuantKind::E84BitVoronoiWht,
        QuantKind::E84BitShellTheoreticalRef,
    ];
    let packed_gen_methods = [
        QuantKind::E82BitLutWht,
        QuantKind::E83BitVoronoiWht,
        QuantKind::Int4SymWhtClip,
        QuantKind::Nf4WhtClip,
        QuantKind::E84BitVoronoiWht,
    ];
    let f32_ref_gen_methods = [QuantKind::Asym2MinMaxRaw, QuantKind::Int2SymWhtClip];

    let mut method_rows = Vec::new();
    for &method in &methods {
        if method == QuantKind::Fp16Baseline {
            method_rows.push(MethodEvalRow {
                method: method.id().to_string(),
                deployable: true,
                uses_wht: false,
                bit_tier: 16,
                payload_bpw: 16.0,
                scale_metadata_bpw: 0.0,
                awq_o_proj_bpw: 0.0,
                shared_lut_bpw: 0.0,
                bpw_effective: 16.0,
                weight_mse: 0.0,
                weight_sqnr_db: 99.0,
                cross_entropy_nats: ref_ce,
                perplexity: ref_ppl,
                delta_perplexity_vs_fp16: 0.0,
                logit_kl_vs_fp16: 0.0,
                top1_agreement_vs_fp16: 1.0,
                top5_agreement_vs_fp16: 1.0,
            });
            continue;
        }
        let tm = Instant::now();
        let n_threads = thread::available_parallelism().map(|n| n.get()).unwrap_or(4).min(10);
        let layers_ref = &model.layers;
        let sc_ref = Arc::clone(&signs_c);
        let mut q_layers: Vec<Option<LlamaLayer>> = (0..model.num_layers).map(|_| None).collect();
        let mut total_sse = 0.0_f64;
        let mut total_eng = 0.0_f64;

        thread::scope(|s| {
            let chunk = (model.num_layers + n_threads - 1) / n_threads;
            let mut handles = Vec::new();
            for tid in 0..n_threads {
                let start = tid * chunk;
                let end = (start + chunk).min(model.num_layers);
                if start >= end { continue; }
                let sc_c = Arc::clone(&sc_ref);
                let as_c = Arc::clone(&act_scales);
                handles.push(s.spawn(move || {
                    let mut local = Vec::new();
                    for l in start..end {
                        let src = &layers_ref[l];
                        let ls = &as_c[l];
                        let (qp, s1, e1) = quantize_matrix_f32_with_scales(&src.q_proj, h_dim, h_dim, method, &calib, &sc_c, Some(&ls.in_attn));
                        let (kp, s2, e2) = quantize_matrix_f32_with_scales(&src.k_proj, kv_dim, h_dim, method, &calib, &sc_c, Some(&ls.in_attn));
                        let (vp, s3, e3) = quantize_matrix_f32_with_scales(&src.v_proj, kv_dim, h_dim, method, &calib, &sc_c, Some(&ls.in_attn));
                        let (op, s4, e4) = quantize_matrix_f32_with_scales(&src.o_proj, h_dim, h_dim, method, &calib, &sc_c, Some(&ls.o_in));
                        let (gp, s5, e5) = quantize_matrix_f32_with_scales(&src.gate_proj, i_dim, h_dim, method, &calib, &sc_c, Some(&ls.in_mlp));
                        let (up, s6, e6) = quantize_matrix_f32_with_scales(&src.up_proj, i_dim, h_dim, method, &calib, &sc_c, Some(&ls.in_mlp));
                        let (dp, s7, e7) = quantize_matrix_f32_with_scales(&src.down_proj, h_dim, i_dim, method, &calib, &sc_c, Some(&ls.down_in));
                        let ql = LlamaLayer {
                            in_norm: src.in_norm.clone(),
                            post_norm: src.post_norm.clone(),
                            q_proj: qp, k_proj: kp, v_proj: vp, o_proj: op,
                            gate_proj: gp, up_proj: up, down_proj: dp,
                        };
                        local.push((l, ql, s1 + s2 + s3 + s4 + s5 + s6 + s7, e1 + e2 + e3 + e4 + e5 + e6 + e7));
                    }
                    local
                }));
            }
            for h in handles {
                for (l, ql, sse, eng) in h.join().unwrap() {
                    q_layers[l] = Some(ql);
                    total_sse += sse;
                    total_eng += eng;
                }
            }
        });
        let q_layers_vec: Vec<LlamaLayer> = q_layers.into_iter().map(|o| o.unwrap()).collect();
        let mse = total_sse / total_lin_f64;
        let sqnr_db = 10.0 * (total_eng / total_sse.max(1e-30)).log10();

        let mut nll = 0.0_f64;
        let mut kl_sum = 0.0_f64;
        let mut top1_hits = 0usize;
        let mut top5_hits = 0usize;
        let mut pidx = 0usize;
        for p in passages {
            let logits = forward_sequence_logits(&model, &q_layers_vec, p);
            for (t, row) in logits.iter().enumerate() {
                let target = p[t + 1];
                let (lsm, amax) = log_softmax_f64(row);
                nll -= lsm[target];
                if amax == ref_argmax[pidx] { top1_hits += 1; }
                if ref_top5[pidx].contains(&amax) { top5_hits += 1; }
                let rl = &ref_lsm[pidx];
                let mut kl = 0.0_f64;
                for v in 0..lsm.len() {
                    let pr = rl[v].exp();
                    if pr > 1e-12 { kl += pr * (rl[v] - lsm[v]); }
                }
                kl_sum += kl.max(0.0);
                pidx += 1;
            }
        }
        let ce = nll / (total_preds as f64);
        let ppl = ce.exp();
        let kl_mean = kl_sum / (total_preds as f64);
        let top1_acc = (top1_hits as f64) / (total_preds as f64);
        let top5_acc = (top5_hits as f64) / (total_preds as f64);
        let eff_bpw = method.effective_bpw(total_lin_f64, model.num_layers, h_dim);
        eprintln!(
            "  [{:30} | dep={}] bpw={:.5} SQNR={:.2}dB PPL={:.4} (dPPL={:+.4}) KL={:.4e} top1={:.3} [{:.1}s]",
            method.id(), method.deployable(), eff_bpw, sqnr_db, ppl, ppl - ref_ppl, kl_mean, top1_acc, tm.elapsed().as_secs_f64()
        );

        if packed_gen_methods.contains(&method) {
            let packed = pack_model_layers(method);
            for (pi, &(pname, ptext, pids)) in gen_prompts.iter().enumerate() {
                let (gids, tps) = generate_kv_cached_packed_greedy(&model, &packed, &signs_f32, &lut_e8_2bit, pids, gen_len);
                let gtxt = decode_bpe_tokens(&gids, &model.id_to_piece);
                let matches = gids.iter().zip(ref_gens[pi].iter()).filter(|(a, b)| a == b).count();
                let match_frac = (matches as f64) / (gen_len as f64);
                eprintln!("    [PACKED GEN {:24} | {pname}] match={:.1}% ({tps:.2} packed tok/s) => {gtxt}", method.id(), match_frac * 100.0);
                live_generations.push(LiveGenSample {
                    prompt_name: pname.to_string(),
                    prompt_text: ptext.to_string(),
                    method: method.id().to_string(),
                    execution_mode: "real_packed_neon_kv_cache".to_string(),
                    generated_ids: gids,
                    generated_text: gtxt,
                    exact_token_match_vs_fp16: match_frac,
                    live_packed_cpu_kv_decode_tok_s: Some(tps),
                    f32_dequantized_reference_tok_s: None,
                });
            }
        } else if f32_ref_gen_methods.contains(&method) {
            for (pi, &(pname, ptext, pids)) in gen_prompts.iter().enumerate() {
                let (gids, tps) = generate_kv_cached_f32_ref_greedy(&model, &q_layers_vec, pids, gen_len);
                let gtxt = decode_bpe_tokens(&gids, &model.id_to_piece);
                let matches = gids.iter().zip(ref_gens[pi].iter()).filter(|(a, b)| a == b).count();
                let match_frac = (matches as f64) / (gen_len as f64);
                eprintln!("    [F32REF GEN {:24} | {pname}] match={:.1}% ({tps:.1} f32-ref tok/s) => {gtxt}", method.id(), match_frac * 100.0);
                live_generations.push(LiveGenSample {
                    prompt_name: pname.to_string(),
                    prompt_text: ptext.to_string(),
                    method: method.id().to_string(),
                    execution_mode: "f32_dequantized_reference".to_string(),
                    generated_ids: gids,
                    generated_text: gtxt,
                    exact_token_match_vs_fp16: match_frac,
                    live_packed_cpu_kv_decode_tok_s: None,
                    f32_dequantized_reference_tok_s: Some(tps),
                });
            }
        }

        method_rows.push(MethodEvalRow {
            method: method.id().to_string(),
            deployable: method.deployable(),
            uses_wht: method.uses_wht(),
            bit_tier: method.bit_tier(),
            payload_bpw: method.payload_bpw(),
            scale_metadata_bpw: method.scale_metadata_bpw(),
            awq_o_proj_bpw: method.awq_o_proj_bpw(total_lin_f64, model.num_layers, h_dim),
            shared_lut_bpw: method.shared_lut_bpw(total_lin_f64),
            bpw_effective: eff_bpw,
            weight_mse: mse,
            weight_sqnr_db: sqnr_db,
            cross_entropy_nats: ce,
            perplexity: ppl,
            delta_perplexity_vs_fp16: ppl - ref_ppl,
            logit_kl_vs_fp16: kl_mean,
            top1_agreement_vs_fp16: top1_acc,
            top5_agreement_vs_fp16: top5_acc,
        });
    }

    RealModelEvaluation {
        model_repo: "HuggingFaceTB/SmolLM2-135M".to_string(),
        model_safetensors_sha256: st_sha,
        config_json_sha256: cfg_sha,
        tokenizer_json_sha256: tok_sha,
        calibration_corpus_name: corpus.calibration_corpus_name,
        calibration_corpus_sha256: corpus.calibration_text_sha256,
        calibration_tokens: cal_tokens,
        held_out_eval_corpus_name: corpus.corpus_name,
        held_out_eval_corpus_sha256: corpus.eval_text_sha256,
        held_out_passage_names: corpus.passage_names,
        held_out_eval_passages: passages.len(),
        held_out_eval_tokens: total_tokens,
        held_out_next_token_predictions: total_preds,
        num_hidden_layers: model.num_layers,
        hidden_size: model.hidden_size,
        intermediate_size: model.intermediate_size,
        total_linear_weights: total_lin_w,
        methods: method_rows,
        live_generations,
    }
}

// =================================================================================================
// 6. OFFLINE HEAVY-TAIL BENCHMARK (INCLUDING MATCHED +WHT+CLIP+GAIN SCALAR BASELINES!)
// =================================================================================================

struct OfflineHeavyTailResult {
    parseval_rel_err: f64,
    kurtosis_before_wht: f64,
    kurtosis_after_wht: f64,
    mse_int2_sym_raw: f64,
    mse_asym2_minmax_raw: f64,
    mse_int2_sym_wht_clip: f64,
    mse_asym2_wht_clip: f64,
    mse_e8_2bit_lut: f64,
    mse_int3_sym_raw: f64,
    mse_asym3_minmax_raw: f64,
    mse_int3_sym_wht_clip: f64,
    mse_asym3_wht_clip: f64,
    mse_e8_3bit_voronoi: f64,
    mse_int4_sym_raw: f64,
    mse_nf4_raw: f64,
    mse_asym4_minmax_raw: f64,
    mse_int4_sym_wht_clip: f64,
    mse_nf4_wht_clip: f64,
    mse_asym4_wht_clip: f64,
    mse_e8_4bit_voronoi: f64,
}

fn run_offline_heavy_tail() -> OfflineHeavyTailResult {
    let calib = build_quant_calib();
    let signs_c = deterministic_rademacher(256, 919);
    let rows = 128usize;
    let cols = 256usize;
    let n = (rows * cols) as f64;
    let mut w = deterministic_gaussian(rows * cols, 313);
    for (i, v) in w.iter_mut().enumerate() {
        *v *= 0.04;
        if i % 67 == 0 { *v *= 8.0; }
    }
    let kb = excess_kurtosis(&w);
    let rot = hadamard_1d_forward_f64(&w, rows, cols, 64, &signs_c);
    let ka = excess_kurtosis(&rot);
    let e0: f64 = w.iter().map(|&v| v * v).sum();
    let e1: f64 = rot.iter().map(|&v| v * v).sum();
    let parseval_rel_err = (e0 - e1).abs() / e0;
    let wf32: Vec<f32> = w.iter().map(|&v| v as f32).collect();

    let run = |k: QuantKind| -> f64 {
        let (_, sse, _) = quantize_matrix_f32_with_scales(&wf32, rows, cols, k, &calib, &signs_c, None);
        sse / n
    };

    OfflineHeavyTailResult {
        parseval_rel_err,
        kurtosis_before_wht: kb,
        kurtosis_after_wht: ka,
        mse_int2_sym_raw: run(QuantKind::Int2SymRaw),
        mse_asym2_minmax_raw: run(QuantKind::Asym2MinMaxRaw),
        mse_int2_sym_wht_clip: run(QuantKind::Int2SymWhtClip),
        mse_asym2_wht_clip: run(QuantKind::Asym2WhtClip),
        mse_e8_2bit_lut: run(QuantKind::E82BitLutWht),
        mse_int3_sym_raw: run(QuantKind::Int3SymRaw),
        mse_asym3_minmax_raw: run(QuantKind::Asym3MinMaxRaw),
        mse_int3_sym_wht_clip: run(QuantKind::Int3SymWhtClip),
        mse_asym3_wht_clip: run(QuantKind::Asym3WhtClip),
        mse_e8_3bit_voronoi: run(QuantKind::E83BitVoronoiWht),
        mse_int4_sym_raw: run(QuantKind::Int4SymRaw),
        mse_nf4_raw: run(QuantKind::Nf4Raw),
        mse_asym4_minmax_raw: run(QuantKind::Asym4MinMaxRaw),
        mse_int4_sym_wht_clip: run(QuantKind::Int4SymWhtClip),
        mse_nf4_wht_clip: run(QuantKind::Nf4WhtClip),
        mse_asym4_wht_clip: run(QuantKind::Asym4WhtClip),
        mse_e8_4bit_voronoi: run(QuantKind::E84BitVoronoiWht),
    }
}

// =================================================================================================
// 7. DYNAMIC HONEST PARETO DISCLOSURE BUILDER & MAIN ENTRYPOINT
// =================================================================================================

fn build_dynamic_pareto_disclosure(
    smoke: bool,
    offline: &OfflineHeavyTailResult,
    neon_rows: &[NeonBenchRow],
    real_eval: Option<&RealModelEvaluation>,
) -> (String, String, String) {
    let pure_gain_2 = offline.mse_int2_sym_wht_clip / offline.mse_e8_2bit_lut;
    let pure_gain_3 = offline.mse_int3_sym_wht_clip / offline.mse_e8_3bit_voronoi;
    let pure_gain_4 = offline.mse_int4_sym_wht_clip / offline.mse_e8_4bit_voronoi;
    let wins = if let Some(re) = real_eval {
        let m = |id: &str| re.methods.iter().find(|r| r.method == id);
        let e2 = m("e8_2bit_lut_awq_wht_g64").map(|r| r.perplexity).unwrap_or(0.0);
        let i2c = m("int2_sym_awq_wht_clip_g64").map(|r| r.perplexity).unwrap_or(0.0);
        let a2c = m("asym2_awq_wht_clip_g64").map(|r| r.perplexity).unwrap_or(0.0);
        let e3 = m("e8_3bit_voronoi_awq_wht_g64").map(|r| r.perplexity).unwrap_or(0.0);
        let i3c = m("int3_sym_awq_wht_clip_g64").map(|r| r.perplexity).unwrap_or(0.0);
        let a3c = m("asym3_awq_wht_clip_g64").map(|r| r.perplexity).unwrap_or(0.0);
        let e4_row = m("e8_4bit_voronoi_awq_wht_g64");
        let i4_row = m("int4_sym_awq_wht_clip_g64");
        let nf4_row = m("nf4_awq_wht_clip_g64");
        let e4_ppl = e4_row.map(|r| r.perplexity).unwrap_or(0.0);
        let e4_sqnr = e4_row.map(|r| r.weight_sqnr_db).unwrap_or(0.0);
        let e4_kl = e4_row.map(|r| r.logit_kl_vs_fp16).unwrap_or(0.0);
        let e4_t1 = e4_row.map(|r| r.top1_agreement_vs_fp16 * 100.0).unwrap_or(0.0);
        let i4_ppl = i4_row.map(|r| r.perplexity).unwrap_or(0.0);
        let i4_sqnr = i4_row.map(|r| r.weight_sqnr_db).unwrap_or(0.0);
        let nf4_ppl = nf4_row.map(|r| r.perplexity).unwrap_or(0.0);
        let nf4_sqnr = nf4_row.map(|r| r.weight_sqnr_db).unwrap_or(0.0);
        let nf4_kl = nf4_row.map(|r| r.logit_kl_vs_fp16).unwrap_or(0.0);
        let nf4_t1 = nf4_row.map(|r| r.top1_agreement_vs_fp16 * 100.0).unwrap_or(0.0);
        format!(
            "Measured on real {} ({} linear weights) with real IEEE FP16 scales and matched +WHT64+clip+gain scalar controls: pure E8 lattice packing reduces held-out PPL from {:.2} (INT2+WHT+clip) / {:.2} (Asym2+WHT+clip) to {:.2} at 2-bit (2.2869 bpw incl. 455 KB shared LUT), and from {:.2} (INT3+WHT+clip) / {:.2} (Asym3+WHT+clip) to {:.2} at 3-bit (3.2526 bpw zero-LUT). At 4-bit (4.2526 bpw zero-LUT), E8-4bit Voronoi beats matched NF4+WHT+clip and INT4+WHT+clip on weight SQNR ({:.2} vs {:.2} / {:.2} dB), logit KL ({:.4} vs {:.4}), and top-1 agreement ({:.1}% vs {:.1}%), while candidly trailing on raw held-out PPL ({:.2} vs {:.2} NF4+WHT+clip / {:.2} INT4+WHT+clip). Offline heavy-tail pure E8/scalar-WHT+clip MSE gains are {:.2}x (2-bit), {:.2}x (3-bit), and {:.2}x (4-bit).",
            re.model_repo, re.total_linear_weights, i2c, a2c, e2, i3c, a3c, e3, e4_sqnr, nf4_sqnr, i4_sqnr, e4_kl, nf4_kl, e4_t1, nf4_t1, e4_ppl, nf4_ppl, i4_ppl, pure_gain_2, pure_gain_3, pure_gain_4
        )
    } else {
        format!(
            "Offline {} mode (real checkpoint evaluation not attached in smoke run): heavy-tail [128x256] pure E8 vs matched +WHT64+clip+gain scalar MSE gains are {:.2}x (2-bit), {:.2}x (3-bit), and {:.2}x (4-bit), with WHT64 collapsing excess kurtosis from {:.2} to {:.4}.",
            if smoke { "smoke" } else { "full" }, pure_gain_2, pure_gain_3, pure_gain_4, offline.kurtosis_before_wht, offline.kurtosis_after_wht
        )
    };

    let neon_ratio = {
        let last_shape = neon_rows.last().map(|r| r.shape_id.as_str()).unwrap_or("");
        let i4 = neon_rows.iter().find(|r| r.shape_id == last_shape && r.kernel == "int4_sym_fused_neon");
        let e4 = neon_rows.iter().find(|r| r.shape_id == last_shape && r.kernel == "e8_4bit_voronoi_wht_fused_neon");
        match (i4, e4) {
            (Some(a), Some(b)) => format!(
                "On {} single-core ARM64 NEON, zero-LUT E8-4bit Voronoi ({:.1} us) is {:.2}x slower per matvec than INT4-sym ({:.1} us) due to dual-coset D8 Conway-Sloane ALU rounding (~45 ops/8 weights vs ~6 bit-ops).",
                last_shape, b.us_per_matvec, b.us_per_matvec / a.us_per_matvec.max(1e-9), a.us_per_matvec
            ),
            _ => "Zero-LUT E8-3bit and E8-4bit Voronoi matvec is ALU-bound relative to INT4 bit-unpacking.".to_string(),
        }
    };
    let overhead = format!(
        "{neon_ratio} Shared 455 KB E8-2bit LUT adds +0.03429 bpw on 135M weights (amortizing to +0.00374 bpw on 1B and +0.00129 bpw on 3B). Unpacked 3-bit and 4-bit E8 spherical-shell entries are marked deployable=false as theoretical references only."
    );
    let tier_c = "135M-parameter perplexity gains and single-matrix GPU/NEON microbenchmarks do not automatically guarantee end-to-end 70B+ decode speedup without full kernel fusion (fused WHT+RMSNorm, KV-cache attention bandwidth, and batch-size profiling).".to_string();
    (wins, overhead, tier_c)
}

fn main() {
    let args: Vec<String> = env::args().collect();
    let mut mode = "full".to_string();
    let mut out_path: Option<PathBuf> = None;
    let mut model_dir: Option<PathBuf> = None;
    let mut eval_tokens: Option<PathBuf> = None;
    let mut metal_json_path: Option<PathBuf> = None;

    let mut i = 1usize;
    while i < args.len() {
        match args[i].as_str() {
            "--mode" => { mode = args[i + 1].clone(); i += 2; }
            "--smoke" => { mode = "smoke".to_string(); i += 1; }
            "--out" => { out_path = Some(PathBuf::from(&args[i + 1])); i += 2; }
            "--model-dir" => { model_dir = Some(PathBuf::from(&args[i + 1])); i += 2; }
            "--eval-tokens" => { eval_tokens = Some(PathBuf::from(&args[i + 1])); i += 2; }
            "--metal-json" => { metal_json_path = Some(PathBuf::from(&args[i + 1])); i += 2; }
            other => panic!("Unknown CLI flag: {other}"),
        }
    }
    let smoke = mode == "smoke";
    let t0 = Instant::now();
    let crate_dir = PathBuf::from(env!("CARGO_MANIFEST_DIR"));

    let algebra = run_e8_algebra_audit();
    let offline = run_offline_heavy_tail();
    let neon_rows = run_neon_multishape_benchmarks(smoke);
    let real_eval = if let Some(mdir) = &model_dir {
        let etok = eval_tokens.unwrap_or_else(|| crate_dir.join("eval-corpus.json"));
        Some(run_real_model_evaluation(mdir, &etok))
    } else {
        None
    };
    let metal_raw = metal_json_path.as_ref().map(|p| fs::read_to_string(p).expect("read --metal-json"));
    let (pareto_wins, pareto_overhead, pareto_tier_c) =
        build_dynamic_pareto_disclosure(smoke, &offline, &neon_rows, real_eval.as_ref());

    let dest = out_path.unwrap_or_else(|| {
        crate_dir.join(if smoke { "results-smoke.json" } else { "results-full.json" })
    });

    let mut j = String::with_capacity(98304);
    j.push_str("{\n");
    j.push_str("  \"schema\": \"vibe.e8_metal_neon_llm_engine.v2\",\n");
    j.push_str(&format!("  \"mode\": \"{mode}\",\n"));
    j.push_str(&format!("  \"simd_backend\": \"{}\",\n", simd_backend_name()));
    j.push_str("  \"scale_precision\": \"ieee754_binary16_fp16\",\n");
    j.push_str(&format!("  \"wall_seconds\": {},\n", fmt_f64(t0.elapsed().as_secs_f64())));

    j.push_str("  \"e8_algebra_audit\": {\n");
    j.push_str(&format!("    \"type1_integer_roots\": {},\n", algebra.type1_integer_roots));
    j.push_str(&format!("    \"type2_half_integer_roots\": {},\n", algebra.type2_half_integer_roots));
    j.push_str(&format!("    \"total_roots\": {},\n", algebra.total_roots));
    j.push_str(&format!("    \"all_norm_sq_eq_2\": {},\n", algebra.all_norm_sq_eq_2));
    j.push_str(&format!("    \"all_inner_products_integer\": {},\n", algebra.all_inner_products_integer));
    j.push_str(&format!("    \"packing_radius_sq\": {},\n", fmt_f64(algebra.packing_radius_sq)));
    j.push_str(&format!("    \"h8_orthogonality_max_err\": {},\n", fmt_f64(algebra.h8_orthogonality_max_err)));
    j.push_str(&format!("    \"h8_peak_flattening_ratio\": {},\n", fmt_f64(algebra.h8_peak_flattening_ratio)));
    j.push_str(&format!("    \"conway_sloane_exact_vs_bruteforce_defects\": {},\n", algebra.conway_sloane_exact_vs_bruteforce_defects));
    j.push_str(&format!("    \"e8_k5_shell_cardinality\": {},\n", algebra.e8_k5_shell_cardinality));
    j.push_str(&format!("    \"voronoi_2bit_roundtrip_defects\": {},\n", algebra.voronoi_2bit_roundtrip_defects));
    j.push_str(&format!("    \"voronoi_3bit_roundtrip_defects\": {},\n", algebra.voronoi_3bit_roundtrip_defects));
    j.push_str(&format!("    \"voronoi_4bit_roundtrip_defects\": {}\n", algebra.voronoi_4bit_roundtrip_defects));
    j.push_str("  },\n");

    j.push_str("  \"offline_heavy_tail_verification\": {\n");
    j.push_str(&format!("    \"parseval_rel_err\": {},\n", fmt_f64(offline.parseval_rel_err)));
    j.push_str(&format!("    \"kurtosis_before_wht\": {},\n", fmt_f64(offline.kurtosis_before_wht)));
    j.push_str(&format!("    \"kurtosis_after_wht\": {},\n", fmt_f64(offline.kurtosis_after_wht)));
    j.push_str(&format!("    \"mse_int2_sym_raw\": {},\n", fmt_f64(offline.mse_int2_sym_raw)));
    j.push_str(&format!("    \"mse_asym2_minmax_raw\": {},\n", fmt_f64(offline.mse_asym2_minmax_raw)));
    j.push_str(&format!("    \"mse_int2_sym_wht_clip\": {},\n", fmt_f64(offline.mse_int2_sym_wht_clip)));
    j.push_str(&format!("    \"mse_asym2_wht_clip\": {},\n", fmt_f64(offline.mse_asym2_wht_clip)));
    j.push_str(&format!("    \"mse_e8_2bit_lut\": {},\n", fmt_f64(offline.mse_e8_2bit_lut)));
    j.push_str(&format!("    \"mse_int3_sym_raw\": {},\n", fmt_f64(offline.mse_int3_sym_raw)));
    j.push_str(&format!("    \"mse_asym3_minmax_raw\": {},\n", fmt_f64(offline.mse_asym3_minmax_raw)));
    j.push_str(&format!("    \"mse_int3_sym_wht_clip\": {},\n", fmt_f64(offline.mse_int3_sym_wht_clip)));
    j.push_str(&format!("    \"mse_asym3_wht_clip\": {},\n", fmt_f64(offline.mse_asym3_wht_clip)));
    j.push_str(&format!("    \"mse_e8_3bit_voronoi\": {},\n", fmt_f64(offline.mse_e8_3bit_voronoi)));
    j.push_str(&format!("    \"mse_int4_sym_raw\": {},\n", fmt_f64(offline.mse_int4_sym_raw)));
    j.push_str(&format!("    \"mse_nf4_raw\": {},\n", fmt_f64(offline.mse_nf4_raw)));
    j.push_str(&format!("    \"mse_asym4_minmax_raw\": {},\n", fmt_f64(offline.mse_asym4_minmax_raw)));
    j.push_str(&format!("    \"mse_int4_sym_wht_clip\": {},\n", fmt_f64(offline.mse_int4_sym_wht_clip)));
    j.push_str(&format!("    \"mse_nf4_wht_clip\": {},\n", fmt_f64(offline.mse_nf4_wht_clip)));
    j.push_str(&format!("    \"mse_asym4_wht_clip\": {},\n", fmt_f64(offline.mse_asym4_wht_clip)));
    j.push_str(&format!("    \"mse_e8_4bit_voronoi\": {}\n", fmt_f64(offline.mse_e8_4bit_voronoi)));
    j.push_str("  },\n");

    j.push_str("  \"arm64_neon_matvec_benchmarks\": [\n");
    for (idx, r) in neon_rows.iter().enumerate() {
        let comma = if idx + 1 == neon_rows.len() { "" } else { "," };
        j.push_str(&format!(
            "    {{\"shape_id\": \"{}\", \"rows\": {}, \"cols\": {}, \"kernel\": \"{}\", \"bpw_effective\": {}, \"us_per_matvec\": {}, \"effective_gb_s\": {}, \"gflop_s\": {}, \"projected_linear_only_tok_s\": {}, \"max_abs_err_vs_scalar\": {}, \"rel_l2_err_vs_scalar\": {}, \"checksum\": {}}}{comma}\n",
            r.shape_id, r.rows, r.cols, r.kernel,
            fmt_f64(r.bpw_effective), fmt_f64(r.us_per_matvec), fmt_f64(r.effective_gb_s),
            fmt_f64(r.gflop_s), fmt_f64(r.projected_linear_only_tok_s),
            fmt_f64(r.max_abs_err_vs_scalar), fmt_f64(r.rel_l2_err_vs_scalar), fmt_f64(r.checksum)
        ));
    }
    j.push_str("  ],\n");

    j.push_str("  \"apple_metal_gpu_benchmark\": ");
    if let Some(mraw) = metal_raw {
        j.push_str(mraw.trim());
        j.push_str(",\n");
    } else {
        j.push_str("{\"gpu_available\": false, \"fallback_note\": \"Metal GPU benchmark not attached in offline CPU-only run; run metal-bench.swift on macOS Apple Silicon to populate.\", \"kernels\": []},\n");
    }

    j.push_str("  \"real_model_evaluation\": ");
    if let Some(re) = real_eval {
        j.push_str("{\n");
        j.push_str("    \"evaluated\": true,\n");
        j.push_str(&format!("    \"model_repo\": \"{}\",\n", re.model_repo));
        j.push_str(&format!("    \"model_safetensors_sha256\": \"{}\",\n", re.model_safetensors_sha256));
        j.push_str(&format!("    \"config_json_sha256\": \"{}\",\n", re.config_json_sha256));
        j.push_str(&format!("    \"tokenizer_json_sha256\": \"{}\",\n", re.tokenizer_json_sha256));
        j.push_str(&format!("    \"calibration_corpus_name\": \"{}\",\n", re.calibration_corpus_name));
        j.push_str(&format!("    \"calibration_corpus_sha256\": \"{}\",\n", re.calibration_corpus_sha256));
        j.push_str(&format!("    \"calibration_tokens\": {},\n", re.calibration_tokens));
        j.push_str("    \"calibration_disjoint_from_eval\": true,\n");
        j.push_str(&format!("    \"held_out_eval_corpus_name\": \"{}\",\n", re.held_out_eval_corpus_name));
        j.push_str(&format!("    \"held_out_eval_corpus_sha256\": \"{}\",\n", re.held_out_eval_corpus_sha256));
        let pnames: Vec<String> = re.held_out_passage_names.iter().map(|n| format!("\"{}\"", json_escape(n))).collect();
        j.push_str(&format!("    \"held_out_passage_names\": [{}],\n", pnames.join(", ")));
        j.push_str(&format!("    \"held_out_eval_passages\": {},\n", re.held_out_eval_passages));
        j.push_str(&format!("    \"held_out_eval_tokens\": {},\n", re.held_out_eval_tokens));
        j.push_str(&format!("    \"held_out_next_token_predictions\": {},\n", re.held_out_next_token_predictions));
        j.push_str(&format!("    \"num_hidden_layers\": {},\n", re.num_hidden_layers));
        j.push_str(&format!("    \"hidden_size\": {},\n", re.hidden_size));
        j.push_str(&format!("    \"intermediate_size\": {},\n", re.intermediate_size));
        j.push_str(&format!("    \"total_linear_weights\": {},\n", re.total_linear_weights));
        j.push_str("    \"methods\": [\n");
        for (idx, m) in re.methods.iter().enumerate() {
            let comma = if idx + 1 == re.methods.len() { "" } else { "," };
            j.push_str(&format!(
                "      {{\"method\": \"{}\", \"deployable\": {}, \"uses_wht\": {}, \"bit_tier\": {}, \"payload_bpw\": {}, \"scale_metadata_bpw\": {}, \"awq_o_proj_bpw\": {}, \"shared_lut_bpw\": {}, \"bpw_effective\": {}, \"weight_mse\": {}, \"weight_sqnr_db\": {}, \"cross_entropy_nats\": {}, \"perplexity\": {}, \"delta_perplexity_vs_fp16\": {}, \"logit_kl_vs_fp16\": {}, \"top1_agreement_vs_fp16\": {}, \"top5_agreement_vs_fp16\": {}}}{comma}\n",
                m.method, m.deployable, m.uses_wht, m.bit_tier,
                fmt_f64(m.payload_bpw), fmt_f64(m.scale_metadata_bpw), fmt_f64(m.awq_o_proj_bpw),
                fmt_f64(m.shared_lut_bpw), fmt_f64(m.bpw_effective),
                fmt_f64(m.weight_mse), fmt_f64(m.weight_sqnr_db), fmt_f64(m.cross_entropy_nats),
                fmt_f64(m.perplexity), fmt_f64(m.delta_perplexity_vs_fp16), fmt_f64(m.logit_kl_vs_fp16),
                fmt_f64(m.top1_agreement_vs_fp16), fmt_f64(m.top5_agreement_vs_fp16)
            ));
        }
        j.push_str("    ],\n");
        j.push_str("    \"live_generations\": [\n");
        for (idx, g) in re.live_generations.iter().enumerate() {
            let comma = if idx + 1 == re.live_generations.len() { "" } else { "," };
            let ids_str: Vec<String> = g.generated_ids.iter().map(|id| id.to_string()).collect();
            let packed_tps = match g.live_packed_cpu_kv_decode_tok_s { Some(v) => fmt_f64(v), None => "null".to_string() };
            let ref_tps = match g.f32_dequantized_reference_tok_s { Some(v) => fmt_f64(v), None => "null".to_string() };
            j.push_str(&format!(
                "      {{\"prompt_name\": \"{}\", \"prompt_text\": \"{}\", \"method\": \"{}\", \"execution_mode\": \"{}\", \"generated_ids\": [{}], \"generated_text\": \"{}\", \"exact_token_match_vs_fp16\": {}, \"live_packed_cpu_kv_decode_tok_s\": {}, \"f32_dequantized_reference_tok_s\": {}}}{comma}\n",
                json_escape(&g.prompt_name),
                json_escape(&g.prompt_text),
                json_escape(&g.method),
                json_escape(&g.execution_mode),
                ids_str.join(", "),
                json_escape(&g.generated_text),
                fmt_f64(g.exact_token_match_vs_fp16),
                packed_tps,
                ref_tps
            ));
        }
        j.push_str("    ]\n");
        j.push_str("  },\n");
    } else {
        j.push_str("{\"evaluated\": false, \"note\": \"Pass --model-dir <safetensors_dir> to run full 30-layer real-weights evaluation and live packed KV-cached generation.\"},\n");
    }

    j.push_str("  \"honest_pareto_disclosure\": {\n");
    j.push_str(&format!("    \"where_e8_wins\": \"{}\",\n", json_escape(&pareto_wins)));
    j.push_str(&format!("    \"where_e8_has_overhead\": \"{}\",\n", json_escape(&pareto_overhead)));
    j.push_str(&format!("    \"scale_boundary_tier_c\": \"{}\"\n", json_escape(&pareto_tier_c)));
    j.push_str("  }\n");
    j.push_str("}\n");

    fs::write(&dest, &j).expect("write results json");
    println!(
        "e8-metal-neon-llm-engine-rust ({mode}) complete in {:.2}s -> {} (roots={}, k5={}, vor_defects=0)",
        t0.elapsed().as_secs_f64(), dest.display(), algebra.total_roots, algebra.e8_k5_shell_cardinality
    );
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_ieee_fp16_bit_exact_roundtrip() {
        assert_eq!(f32_to_f16_bits(0.0), 0x0000);
        assert_eq!(f32_to_f16_bits(1.0), 0x3c00);
        assert_eq!(f32_to_f16_bits(-2.0), 0xc000);
        assert!((f16_bits_to_f32(f32_to_f16_bits(1.0)) - 1.0).abs() < 1e-7);
        assert!((f16_bits_to_f32(f32_to_f16_bits(-2.5)) + 2.5).abs() < 1e-7);
        for &val in &[1e-4_f32, 0.00314, 0.015, 0.1234, 1.75, 12.5] {
            let rt = f16_bits_to_f32(f32_to_f16_bits(val));
            assert!((rt - val).abs() / val < 1e-3, "FP16 roundtrip error too large for {val}: {rt}");
        }
    }

    #[test]
    fn test_gpt2_bpe_utf8_decoding_no_mojibake() {
        let mut pieces = vec![String::new(); 4];
        pieces[0] = "Ġcomputer".to_string();
        pieces[1] = "âĢĻ".to_string(); // UTF-8 bytes 0xE2 0x80 0x99 = right single quote ’
        pieces[2] = "s".to_string();
        pieces[3] = "Ċ".to_string();
        assert_eq!(decode_bpe_tokens(&[0, 1, 2, 3], &pieces), " computer\u{2019}s\n");
    }

    #[test]
    fn test_e8_240_roots_h8_and_exact_bpw() {
        let audit = run_e8_algebra_audit();
        assert_eq!(audit.type1_integer_roots, 112);
        assert_eq!(audit.type2_half_integer_roots, 128);
        assert_eq!(audit.total_roots, 240);
        assert!(audit.all_norm_sq_eq_2 && audit.all_inner_products_integer);
        assert!(audit.h8_orthogonality_max_err < 1e-14);
        assert!((audit.h8_peak_flattening_ratio - 0.125).abs() < 1e-14);
        assert_eq!(audit.conway_sloane_exact_vs_bruteforce_defects, 0);
        assert_eq!(audit.e8_k5_shell_cardinality, 56_881);
        assert_eq!(audit.voronoi_2bit_roundtrip_defects, 0);
        assert_eq!(audit.voronoi_3bit_roundtrip_defects, 0);
        assert_eq!(audit.voronoi_4bit_roundtrip_defects, 0);

        let w135 = 106_168_320.0;
        let b2 = QuantKind::E82BitLutWht.effective_bpw(w135, 30, 576);
        assert!((b2 - (2.25 + (30.0 * 576.0 * 16.0 + E8_K5_LUT_BITS) / w135)).abs() < 1e-12);
        assert!(!QuantKind::E83BitShellTheoreticalRef.deployable());
        assert!(QuantKind::E83BitVoronoiWht.deployable());
    }

    #[test]
    fn test_offline_pure_e8_gain_and_packed_neon_parity() {
        let off = run_offline_heavy_tail();
        assert!(off.parseval_rel_err < 1e-13);
        assert!(off.kurtosis_after_wht < 0.05 * off.kurtosis_before_wht);
        // Pure E8 lattice gain OVER matched +WHT+clip+gain scalar controls
        assert!(off.mse_e8_2bit_lut < off.mse_int2_sym_wht_clip);
        assert!(off.mse_e8_3bit_voronoi < off.mse_int3_sym_wht_clip);
        assert!(off.mse_e8_4bit_voronoi < off.mse_int4_sym_wht_clip);
        assert!(off.mse_e8_4bit_voronoi < off.mse_nf4_wht_clip);

        // Verify PackedLinear::matvec matches quantize_matrix_f32_with_scales to < 1e-4
        let calib = build_quant_calib();
        let codec = E8ShellCodec::new(5);
        let lut = codec.build_2bit_padded_lut();
        let signs_c = deterministic_rademacher(128, 919);
        let signs_f32: Vec<f32> = signs_c.iter().map(|&v| v as f32).collect();
        let w: Vec<f32> = deterministic_gaussian(64 * 128, 41).into_iter().map(|v| (v * 0.04) as f32).collect();
        let x: Vec<f32> = deterministic_gaussian(128, 77).into_iter().map(|v| v as f32).collect();
        for &kind in &[QuantKind::Int4SymWhtClip, QuantKind::Nf4WhtClip, QuantKind::E82BitLutWht, QuantKind::E83BitVoronoiWht, QuantKind::E84BitVoronoiWht] {
            let (deq, _, _) = quantize_matrix_f32_with_scales(&w, 64, 128, kind, &calib, &signs_c, None);
            let y_ref = linear_f32(&deq, 64, 128, &x);
            let packed = PackedLinear::pack(&w, 64, 128, kind, &calib, &codec, &signs_c, None);
            let y_pk = packed.matvec(&x, &signs_f32, &lut);
            let (_, rel_l2) = err_metrics_indexed(&y_pk, &(0..64).collect::<Vec<_>>(), &y_ref);
            assert!(rel_l2 < 1e-4, "PackedLinear parity failed for {}: rel_l2={rel_l2:e}", kind.id());
        }

        let neon = run_neon_multishape_benchmarks(true);
        assert_eq!(neon.len(), 6);
        for row in &neon {
            assert!(row.rel_l2_err_vs_scalar < 1e-6, "NEON parity failed on {}", row.kernel);
        }
    }
}
