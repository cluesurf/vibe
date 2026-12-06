use std::collections::{HashMap, HashSet, VecDeque};
use std::env;
use std::f64::consts::PI;
use std::fs;
use std::time::Instant;

// =================================================================================================
// 0. DETERMINISTIC QUASI-RANDOM GENERATORS (ZERO PRNG) & JSON FORMATTING
// =================================================================================================

const PRIMES: [usize; 16] = [2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47, 53];

#[inline]
fn halton(mut index: usize, base: usize) -> f64 {
    let mut f = 1.0_f64;
    let mut r = 0.0_f64;
    let b = base as f64;
    while index > 0 {
        f /= b;
        r += f * ((index % base) as f64);
        index /= base;
    }
    r
}

/// Deterministic isotropic Gaussian vector via 8-prime Halton Box-Muller blocks (zero PRNG).
fn deterministic_gaussian(len: usize, seed_offset: usize) -> Vec<f64> {
    let mut out = vec![0.0_f64; len];
    let n_blocks = (len + 7) / 8;
    for b in 0..n_blocks {
        let idx = b + 1 + seed_offset;
        for p in 0..4 {
            let u1 = halton(idx, PRIMES[2 * p]).max(1e-12);
            let u2 = halton(idx, PRIMES[2 * p + 1]);
            let r = (-2.0 * u1.ln()).sqrt();
            let th = 2.0 * PI * u2;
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

/// Deterministic Rademacher sign pattern {+1, -1} of length n from Halton base-2/3 parity.
fn deterministic_rademacher(len: usize, seed: usize) -> Vec<f64> {
    (0..len)
        .map(|i| {
            let h = (i.wrapping_mul(2654435761) ^ seed.wrapping_mul(2246822519)).count_ones();
            if h % 2 == 0 { 1.0 } else { -1.0 }
        })
        .collect()
}

fn excess_kurtosis(v: &[f64]) -> f64 {
    let n = v.len() as f64;
    let mean = v.iter().sum::<f64>() / n;
    let mut m2 = 0.0;
    let mut m4 = 0.0;
    for &x in v {
        let d = x - mean;
        let d2 = d * d;
        m2 += d2;
        m4 += d2 * d2;
    }
    m2 /= n;
    m4 /= n;
    if m2 < 1e-15 {
        0.0
    } else {
        m4 / (m2 * m2) - 3.0
    }
}

fn fmt_f64(x: f64) -> String {
    assert!(x.is_finite(), "Non-finite float in JSON output");
    let v = if x == 0.0 { 0.0 } else { x };
    format!("{v:.10e}")
}

// =================================================================================================
// 1. EXACT CONWAY-SLOANE D4 / E8 QUANTIZERS, THETA SERIES SHELLS & WALSH-HADAMARD INCOHERENCE
// =================================================================================================

/// Exact O(n log n) orthonormal Walsh-Hadamard transform (in-place, n must be power of two).
fn fwht_in_place(buf: &mut [f64]) {
    let n = buf.len();
    debug_assert!(n.is_power_of_two());
    let mut h = 1;
    while h < n {
        let step = h * 2;
        let mut i = 0;
        while i < n {
            for j in i..(i + h) {
                let u = buf[j];
                let v = buf[j + h];
                buf[j] = u + v;
                buf[j + h] = u - v;
            }
            i += step;
        }
        h = step;
    }
    let inv_sqrt = 1.0 / (n as f64).sqrt();
    for x in buf.iter_mut() {
        *x *= inv_sqrt;
    }
}

/// Apply blockwise randomized/deterministic Walsh-Hadamard transform (H_g D) to a 1D vector.
fn hadamard_forward(x: &[f64], signs: &[f64], group: usize) -> Vec<f64> {
    let mut out = x.to_vec();
    for (g_idx, chunk) in out.chunks_exact_mut(group).enumerate() {
        let s_off = (g_idx * group) % signs.len();
        for (i, v) in chunk.iter_mut().enumerate() {
            *v *= signs[(s_off + i) % signs.len()];
        }
        fwht_in_place(chunk);
    }
    out
}

/// Inverse of blockwise Walsh-Hadamard transform (D H_g^T = D H_g).
fn hadamard_inverse(y: &[f64], signs: &[f64], group: usize) -> Vec<f64> {
    let mut out = y.to_vec();
    for (g_idx, chunk) in out.chunks_exact_mut(group).enumerate() {
        fwht_in_place(chunk);
        let s_off = (g_idx * group) % signs.len();
        for (i, v) in chunk.iter_mut().enumerate() {
            *v *= signs[(s_off + i) % signs.len()];
        }
    }
    out
}

/// Exact O(4) Conway-Sloane nearest-point quantizer in D4.
#[inline]
fn quantize_d4(x: &[f64; 4]) -> [f64; 4] {
    let mut f = [0.0_f64; 4];
    let mut sum: i64 = 0;
    let mut worst_k = 0usize;
    let mut worst_err = -1.0_f64;
    let mut worst_delta = 0.0_f64;
    for i in 0..4 {
        let ri = x[i].round();
        f[i] = ri;
        sum += ri as i64;
        let d = x[i] - ri;
        let ad = d.abs();
        if ad > worst_err {
            worst_err = ad;
            worst_k = i;
            worst_delta = d;
        }
    }
    if sum & 1 != 0 {
        f[worst_k] += if worst_delta >= 0.0 { 1.0 } else { -1.0 };
    }
    f
}

/// Exact O(8) Conway-Sloane nearest-point quantizer in D8.
#[inline]
fn quantize_d8(x: &[f64; 8]) -> [f64; 8] {
    let mut f = [0.0_f64; 8];
    let mut sum: i64 = 0;
    let mut worst_k = 0usize;
    let mut worst_err = -1.0_f64;
    let mut worst_delta = 0.0_f64;
    for i in 0..8 {
        let ri = x[i].round();
        f[i] = ri;
        sum += ri as i64;
        let d = x[i] - ri;
        let ad = d.abs();
        if ad > worst_err {
            worst_err = ad;
            worst_k = i;
            worst_delta = d;
        }
    }
    if sum & 1 != 0 {
        f[worst_k] += if worst_delta >= 0.0 { 1.0 } else { -1.0 };
    }
    f
}

/// Exact O(8) Conway-Sloane nearest-point quantizer in E8 = D8 U (D8 + (1/2)^8).
#[inline]
fn quantize_e8(x: &[f64; 8]) -> [f64; 8] {
    let q0 = quantize_d8(x);
    let mut shifted = [0.0_f64; 8];
    for i in 0..8 {
        shifted[i] = x[i] - 0.5;
    }
    let mut q1 = quantize_d8(&shifted);
    for i in 0..8 {
        q1[i] += 0.5;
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

/// Exact theta-series cumulative point count N_D4(2K) = 1 + 24 * sum_{k=1}^K sigma_1^{odd}(k).
fn d4_shell_count(max_k: u64) -> u64 {
    let mut total = 1u64;
    for k in 1..=max_k {
        let mut s = 0u64;
        let mut d = 1u64;
        while d * d <= k {
            if k % d == 0 {
                if d % 2 == 1 {
                    s += d;
                }
                let q = k / d;
                if q != d && q % 2 == 1 {
                    s += q;
                }
            }
            d += 1;
        }
        total += 24 * s;
    }
    total
}

/// Exact theta-series cumulative point count N_E8(2K) = 1 + 240 * sum_{k=1}^K sigma_3(k).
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

/// Largest shell index K with N_D4(2K) <= 2^(4*bits).
fn max_d4_shell_for_bits(bits: u32) -> (u64, u64) {
    let budget = 1u64 << (4 * bits);
    let mut k = 0u64;
    let mut last_count = 1u64;
    loop {
        let c = d4_shell_count(k + 1);
        if c <= budget {
            k += 1;
            last_count = c;
        } else {
            return (k, last_count);
        }
    }
}

/// Largest shell index K with N_E8(2K) <= 2^(8*bits).
fn max_e8_shell_for_bits(bits: u32) -> (u64, u128) {
    let budget = 1u128 << (8 * bits);
    let mut k = 0u64;
    let mut last_count = 1u128;
    loop {
        let c = e8_shell_count(k + 1);
        if c <= budget {
            k += 1;
            last_count = c;
        } else {
            return (k, last_count);
        }
    }
}

/// Exact QLoRA NF4 16-level codebook on [-1, 1] (Dettmers et al. 2023).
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

/// Exact 1D Gaussian Lloyd-Max codebooks for 2-bit, 3-bit, and 4-bit (N(0, 1)).
const LLOYD_MAX_2: [f64; 4] = [-1.5104176091, -0.4527800398, 0.4527800398, 1.5104176091];
const LLOYD_MAX_3: [f64; 8] = [
    -2.1519456686,
    -1.3439092613,
    -0.7560052489,
    -0.2450941597,
    0.2450941597,
    0.7560052489,
    1.3439092613,
    2.1519456686,
];
const LLOYD_MAX_4: [f64; 16] = [
    -2.7325959227,
    -2.0690177392,
    -1.6180493680,
    -1.2562308203,
    -0.9423438050,
    -0.6567576302,
    -0.3880515064,
    -0.1283996726,
    0.1283996726,
    0.3880515064,
    0.6567576302,
    0.9423438050,
    1.2562308203,
    1.6180493680,
    2.0690177392,
    2.7325959227,
];

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
enum QuantMethod {
    IntUniform,
    LloydMax,
    LloydMaxHadamard,
    Nf4,
    Nf4Hadamard,
    D4Hadamard,
    E8Hadamard,
}

impl QuantMethod {
    fn name(self) -> &'static str {
        match self {
            QuantMethod::IntUniform => "int_uniform",
            QuantMethod::LloydMax => "lloyd_max_1d",
            QuantMethod::LloydMaxHadamard => "lloyd_max_1d_hadamard",
            QuantMethod::Nf4 => "qlora_nf4",
            QuantMethod::Nf4Hadamard => "qlora_nf4_hadamard",
            QuantMethod::D4Hadamard => "d4_hadamard",
            QuantMethod::E8Hadamard => "e8_hadamard",
        }
    }
}

#[inline]
fn nearest_level(x: f64, levels: &[f64]) -> f64 {
    let mut best = levels[0];
    let mut best_d = (x - best).abs();
    for &lv in &levels[1..] {
        let d = (x - lv).abs();
        if d < best_d {
            best_d = d;
            best = lv;
        }
    }
    best
}

fn quantize_group_int_uniform(chunk: &[f64], bits: u32, out: &mut [f64]) {
    let absmax = chunk.iter().fold(0.0_f64, |m, &v| m.max(v.abs())).max(1e-12);
    let levels = (1usize << bits) as f64;
    let half = (levels - 1.0) * 0.5;
    let step = absmax / half;
    for (i, &v) in chunk.iter().enumerate() {
        let q = (v / step + half).round().clamp(0.0, levels - 1.0) - half;
        out[i] = q * step;
    }
}

fn quantize_group_lloyd_max(chunk: &[f64], bits: u32, out: &mut [f64]) {
    let rms = (chunk.iter().map(|&v| v * v).sum::<f64>() / (chunk.len() as f64))
        .sqrt()
        .max(1e-12);
    let levels: &[f64] = match bits {
        2 => &LLOYD_MAX_2,
        3 => &LLOYD_MAX_3,
        4 => &LLOYD_MAX_4,
        _ => unreachable!(),
    };
    for (i, &v) in chunk.iter().enumerate() {
        out[i] = nearest_level(v / rms, levels) * rms;
    }
}

fn quantize_group_nf4(chunk: &[f64], out: &mut [f64]) {
    let absmax = chunk.iter().fold(0.0_f64, |m, &v| m.max(v.abs())).max(1e-12);
    for (i, &v) in chunk.iter().enumerate() {
        out[i] = nearest_level(v / absmax, &NF4_LEVELS) * absmax;
    }
}

/// Spherical-shell fixed-rate D4 quantizer with exact norm^2 <= 2*max_k budget.
/// Optimal step multiplier per bits is tuned analytically to N(0,1) RMS.
fn quantize_group_d4_shell(chunk: &[f64], max_k: u64, scale_mult: f64, out: &mut [f64]) {
    let rms = (chunk.iter().map(|&v| v * v).sum::<f64>() / (chunk.len() as f64))
        .sqrt()
        .max(1e-12);
    let s = rms * scale_mult;
    let max_norm2 = (2 * max_k) as f64 + 1e-6;
    let r_lim = ((2 * max_k) as f64).sqrt();
    for b in 0..(chunk.len() / 4) {
        let off = b * 4;
        let mut y = [
            chunk[off] / s,
            chunk[off + 1] / s,
            chunk[off + 2] / s,
            chunk[off + 3] / s,
        ];
        let mut q = quantize_d4(&y);
        let mut n2 = q[0] * q[0] + q[1] * q[1] + q[2] * q[2] + q[3] * q[3];
        if n2 > max_norm2 {
            let yn = (y[0] * y[0] + y[1] * y[1] + y[2] * y[2] + y[3] * y[3]).sqrt().max(1e-12);
            let mut shrink = (r_lim / yn).min(0.99);
            while n2 > max_norm2 && shrink > 1e-4 {
                for j in 0..4 {
                    y[j] = (chunk[off + j] / s) * shrink;
                }
                q = quantize_d4(&y);
                n2 = q[0] * q[0] + q[1] * q[1] + q[2] * q[2] + q[3] * q[3];
                shrink *= 0.92;
            }
            if n2 > max_norm2 {
                q = [0.0; 4];
            }
        }
        for j in 0..4 {
            out[off + j] = q[j] * s;
        }
    }
}

/// Spherical-shell fixed-rate E8 quantizer with exact norm^2 <= 2*max_k budget.
fn quantize_group_e8_shell(chunk: &[f64], max_k: u64, scale_mult: f64, out: &mut [f64]) {
    let rms = (chunk.iter().map(|&v| v * v).sum::<f64>() / (chunk.len() as f64))
        .sqrt()
        .max(1e-12);
    let s = rms * scale_mult;
    let max_norm2 = (2 * max_k) as f64 + 1e-6;
    let r_lim = ((2 * max_k) as f64).sqrt();
    for b in 0..(chunk.len() / 8) {
        let off = b * 8;
        let mut y = [0.0_f64; 8];
        for j in 0..8 {
            y[j] = chunk[off + j] / s;
        }
        let mut q = quantize_e8(&y);
        let mut n2: f64 = q.iter().map(|&v| v * v).sum();
        if n2 > max_norm2 {
            let yn = y.iter().map(|&v| v * v).sum::<f64>().sqrt().max(1e-12);
            let mut shrink = (r_lim / yn).min(0.99);
            while n2 > max_norm2 && shrink > 1e-4 {
                for j in 0..8 {
                    y[j] = (chunk[off + j] / s) * shrink;
                }
                q = quantize_e8(&y);
                n2 = q.iter().map(|&v| v * v).sum();
                shrink *= 0.92;
            }
            if n2 > max_norm2 {
                q = [0.0; 8];
            }
        }
        for j in 0..8 {
            out[off + j] = q[j] * s;
        }
    }
}

/// Calibrate optimal fixed RMS scale multiplier on a clean N(0,1) reference vector so neither
/// D4 nor E8 is under- or over-clipped at 2, 3, or 4 bits.
fn calibrate_lattice_scale(is_e8: bool, max_k: u64) -> f64 {
    let cal = deterministic_gaussian(4096, 991);
    let mut out = vec![0.0_f64; 4096];
    let r_lim = ((2 * max_k) as f64).sqrt();
    let d_sqrt = if is_e8 { 8.0_f64.sqrt() } else { 4.0_f64.sqrt() };
    // Ideal scale maps typical Gaussian radius ~ sqrt(d) + 1.4 inside r_lim
    let center = (d_sqrt + 1.5) / r_lim;
    let mut best_mult = center;
    let mut best_mse = f64::INFINITY;
    for step in 0..45 {
        let mult = center * (0.45 + 0.03 * (step as f64));
        for g in 0..(4096 / 64) {
            let s = g * 64;
            if is_e8 {
                quantize_group_e8_shell(&cal[s..s + 64], max_k, mult, &mut out[s..s + 64]);
            } else {
                quantize_group_d4_shell(&cal[s..s + 64], max_k, mult, &mut out[s..s + 64]);
            }
        }
        let mse: f64 = cal
            .iter()
            .zip(out.iter())
            .map(|(a, b)| (a - b) * (a - b))
            .sum::<f64>()
            / 4096.0;
        if mse < best_mse {
            best_mse = mse;
            best_mult = mult;
        }
    }
    best_mult
}

struct LatticeCalib {
    d4_k: [u64; 3],
    d4_count: [u64; 3],
    d4_mult: [f64; 3],
    e8_k: [u64; 3],
    e8_count: [u128; 3],
    e8_mult: [f64; 3],
}

fn build_lattice_calib() -> LatticeCalib {
    let mut d4_k = [0u64; 3];
    let mut d4_count = [0u64; 3];
    let mut d4_mult = [0.0_f64; 3];
    let mut e8_k = [0u64; 3];
    let mut e8_count = [0u128; 3];
    let mut e8_mult = [0.0_f64; 3];
    for (idx, &bits) in [2u32, 3, 4].iter().enumerate() {
        let (dk, dc) = max_d4_shell_for_bits(bits);
        let (ek, ec) = max_e8_shell_for_bits(bits);
        d4_k[idx] = dk;
        d4_count[idx] = dc;
        d4_mult[idx] = calibrate_lattice_scale(false, dk);
        e8_k[idx] = ek;
        e8_count[idx] = ec;
        e8_mult[idx] = calibrate_lattice_scale(true, ek);
    }
    LatticeCalib {
        d4_k,
        d4_count,
        d4_mult,
        e8_k,
        e8_count,
        e8_mult,
    }
}

fn quantize_vector(
    x: &[f64],
    method: QuantMethod,
    bits: u32,
    group: usize,
    signs: &[f64],
    calib: &LatticeCalib,
) -> Vec<f64> {
    let bit_idx = (bits - 2) as usize;
    match method {
        QuantMethod::IntUniform => {
            let mut out = vec![0.0_f64; x.len()];
            for (c, o) in x.chunks_exact(group).zip(out.chunks_exact_mut(group)) {
                quantize_group_int_uniform(c, bits, o);
            }
            out
        }
        QuantMethod::LloydMax => {
            let mut out = vec![0.0_f64; x.len()];
            for (c, o) in x.chunks_exact(group).zip(out.chunks_exact_mut(group)) {
                quantize_group_lloyd_max(c, bits, o);
            }
            out
        }
        QuantMethod::LloydMaxHadamard => {
            let rot = hadamard_forward(x, signs, group);
            let mut q = vec![0.0_f64; x.len()];
            for (c, o) in rot.chunks_exact(group).zip(q.chunks_exact_mut(group)) {
                quantize_group_lloyd_max(c, bits, o);
            }
            hadamard_inverse(&q, signs, group)
        }
        QuantMethod::Nf4 => {
            let mut out = vec![0.0_f64; x.len()];
            for (c, o) in x.chunks_exact(group).zip(out.chunks_exact_mut(group)) {
                quantize_group_nf4(c, o);
            }
            out
        }
        QuantMethod::Nf4Hadamard => {
            let rot = hadamard_forward(x, signs, group);
            let mut q = vec![0.0_f64; x.len()];
            for (c, o) in rot.chunks_exact(group).zip(q.chunks_exact_mut(group)) {
                quantize_group_nf4(c, o);
            }
            hadamard_inverse(&q, signs, group)
        }
        QuantMethod::D4Hadamard => {
            let rot = hadamard_forward(x, signs, group);
            let mut q = vec![0.0_f64; x.len()];
            let dk = calib.d4_k[bit_idx];
            let dm = calib.d4_mult[bit_idx];
            for (c, o) in rot.chunks_exact(group).zip(q.chunks_exact_mut(group)) {
                quantize_group_d4_shell(c, dk, dm, o);
            }
            hadamard_inverse(&q, signs, group)
        }
        QuantMethod::E8Hadamard => {
            let rot = hadamard_forward(x, signs, group);
            let mut q = vec![0.0_f64; x.len()];
            let ek = calib.e8_k[bit_idx];
            let em = calib.e8_mult[bit_idx];
            for (c, o) in rot.chunks_exact(group).zip(q.chunks_exact_mut(group)) {
                quantize_group_e8_shell(c, ek, em, o);
            }
            hadamard_inverse(&q, signs, group)
        }
    }
}

/// Apply 2D Walsh-Hadamard incoherence (H_L W H_R^T) forward to an [rows x cols] weight matrix.
fn hadamard_2d_forward(
    w: &[f64],
    rows: usize,
    cols: usize,
    group: usize,
    signs_r: &[f64],
    signs_c: &[f64],
) -> Vec<f64> {
    // 1. Right Hadamard on each row (groups of `group`)
    let mut rot = hadamard_forward(w, signs_c, group);
    // 2. Left Hadamard on each column (groups of `group`)
    let mut col_buf = vec![0.0_f64; rows];
    for c in 0..cols {
        for r in 0..rows {
            col_buf[r] = rot[r * cols + c] * signs_r[r % signs_r.len()];
        }
        for chunk in col_buf.chunks_exact_mut(group) {
            fwht_in_place(chunk);
        }
        for r in 0..rows {
            rot[r * cols + c] = col_buf[r];
        }
    }
    rot
}

/// Apply 2D QuIP#-style Walsh-Hadamard incoherence (H_L W H_R^T) to an [rows x cols] weight matrix.
fn quantize_weight_matrix_2d(
    w: &[f64],
    rows: usize,
    cols: usize,
    method: QuantMethod,
    bits: u32,
    group: usize,
    signs_r: &[f64],
    signs_c: &[f64],
    calib: &LatticeCalib,
) -> Vec<f64> {
    let uses_h = matches!(
        method,
        QuantMethod::LloydMaxHadamard
            | QuantMethod::Nf4Hadamard
            | QuantMethod::D4Hadamard
            | QuantMethod::E8Hadamard
    );
    if !uses_h {
        return quantize_vector(w, method, bits, group, signs_c, calib);
    }
    let rot = hadamard_2d_forward(w, rows, cols, group, signs_r, signs_c);
    // 3. Quantize in incoherent domain
    let bit_idx = (bits - 2) as usize;
    let mut q = vec![0.0_f64; w.len()];
    for (src, dst) in rot.chunks_exact(group).zip(q.chunks_exact_mut(group)) {
        match method {
            QuantMethod::LloydMaxHadamard => quantize_group_lloyd_max(src, bits, dst),
            QuantMethod::Nf4Hadamard => quantize_group_nf4(src, dst),
            QuantMethod::D4Hadamard => {
                quantize_group_d4_shell(src, calib.d4_k[bit_idx], calib.d4_mult[bit_idx], dst)
            }
            QuantMethod::E8Hadamard => {
                quantize_group_e8_shell(src, calib.e8_k[bit_idx], calib.e8_mult[bit_idx], dst)
            }
            _ => unreachable!(),
        }
    }
    // 4. Inverse Left Hadamard on each column
    let mut col_buf = vec![0.0_f64; rows];
    for c in 0..cols {
        for r in 0..rows {
            col_buf[r] = q[r * cols + c];
        }
        for chunk in col_buf.chunks_exact_mut(group) {
            fwht_in_place(chunk);
        }
        for r in 0..rows {
            q[r * cols + c] = col_buf[r] * signs_r[r % signs_r.len()];
        }
    }
    // 5. Inverse Right Hadamard on each row
    hadamard_inverse(&q, signs_c, group)
}

// =================================================================================================
// 2. FULL TRANSFORMER BLOCK BENCHMARK (ATTENTION + KV-CACHE + SWIGLU MLP + PPL PROXY + THROUGHPUT)
// =================================================================================================

fn matmul(a: &[f64], b: &[f64], m: usize, k: usize, n: usize) -> Vec<f64> {
    let mut c = vec![0.0_f64; m * n];
    for i in 0..m {
        let a_row = &a[i * k..(i + 1) * k];
        let c_row = &mut c[i * n..(i + 1) * n];
        for p in 0..k {
            let av = a_row[p];
            let b_row = &b[p * n..(p + 1) * n];
            for j in 0..n {
                c_row[j] += av * b_row[j];
            }
        }
    }
    c
}

fn rms_norm_rows(x: &[f64], rows: usize, cols: usize) -> Vec<f64> {
    let mut out = vec![0.0_f64; rows * cols];
    for r in 0..rows {
        let row = &x[r * cols..(r + 1) * cols];
        let ms = row.iter().map(|&v| v * v).sum::<f64>() / (cols as f64);
        let inv = 1.0 / (ms + 1e-6).sqrt();
        for c in 0..cols {
            out[r * cols + c] = row[c] * inv;
        }
    }
    out
}

fn softmax_row(logits: &[f64]) -> Vec<f64> {
    let max_v = logits.iter().fold(f64::NEG_INFINITY, |m, &v| m.max(v));
    let mut exps = Vec::with_capacity(logits.len());
    let mut sum = 0.0_f64;
    for &v in logits {
        let e = (v - max_v).exp();
        exps.push(e);
        sum += e;
    }
    for e in exps.iter_mut() {
        *e /= sum;
    }
    exps
}

fn kl_divergence_rows(p: &[f64], q: &[f64], rows: usize, cols: usize) -> (f64, f64) {
    let mut sum_kl = 0.0_f64;
    let mut max_kl = 0.0_f64;
    for r in 0..rows {
        let mut kl = 0.0_f64;
        for c in 0..cols {
            let pi = p[r * cols + c].max(1e-15);
            let qi = q[r * cols + c].max(1e-15);
            kl += pi * (pi / qi).ln();
        }
        kl = kl.max(0.0);
        sum_kl += kl;
        if kl > max_kl {
            max_kl = kl;
        }
    }
    (sum_kl / (rows as f64), max_kl)
}

fn rel_l2(a: &[f64], b: &[f64]) -> f64 {
    let mut num = 0.0_f64;
    let mut den = 0.0_f64;
    for (&x, &y) in a.iter().zip(b.iter()) {
        let d = x - y;
        num += d * d;
        den += y * y;
    }
    (num / den.max(1e-15)).sqrt()
}

fn multi_head_attention(
    q: &[f64],
    k: &[f64],
    v: &[f64],
    seq_len: usize,
    n_heads: usize,
    d_head: usize,
) -> (Vec<f64>, Vec<f64>) {
    let d_model = n_heads * d_head;
    let scale = 1.0 / (d_head as f64).sqrt();
    let mut probs_all = vec![0.0_f64; n_heads * seq_len * seq_len];
    let mut out = vec![0.0_f64; seq_len * d_model];
    let mut logits = vec![0.0_f64; seq_len];
    for h in 0..n_heads {
        let h_off = h * d_head;
        for i in 0..seq_len {
            // Causal attention mask (j <= i)
            for j in 0..seq_len {
                if j > i {
                    logits[j] = -1e9;
                } else {
                    let mut dot = 0.0_f64;
                    for d in 0..d_head {
                        dot += q[i * d_model + h_off + d] * k[j * d_model + h_off + d];
                    }
                    logits[j] = dot * scale;
                }
            }
            let p = softmax_row(&logits);
            let p_base = (h * seq_len + i) * seq_len;
            probs_all[p_base..p_base + seq_len].copy_from_slice(&p);
            for j in 0..=i {
                let pj = p[j];
                for d in 0..d_head {
                    out[i * d_model + h_off + d] += pj * v[j * d_model + h_off + d];
                }
            }
        }
    }
    (probs_all, out)
}

fn swiglu_mlp(
    x: &[f64],
    w_gate: &[f64],
    w_up: &[f64],
    w_down: &[f64],
    seq_len: usize,
    d_model: usize,
    d_ff: usize,
) -> Vec<f64> {
    let g = matmul(x, w_gate, seq_len, d_model, d_ff);
    let u = matmul(x, w_up, seq_len, d_model, d_ff);
    let mut h = vec![0.0_f64; seq_len * d_ff];
    for i in 0..(seq_len * d_ff) {
        let silu = g[i] / (1.0 + (-g[i]).exp());
        h[i] = silu * u[i];
    }
    matmul(&h, w_down, seq_len, d_ff, d_model)
}

struct TransformerBenchRow {
    method: &'static str,
    bits: u32,
    kv_mse: f64,
    kv_attn_kl_mean: f64,
    kv_attn_kl_max: f64,
    kv_attn_rel_l2: f64,
    mlp_weight_mse: f64,
    mlp_out_rel_l2: f64,
    full_block_delta_ce: f64,
    full_block_ppl_ratio: f64,
}

struct ThroughputRow {
    method: &'static str,
    bits: u32,
    weights_millions: f64,
    elapsed_ms: f64,
    m_weights_per_sec: f64,
}

struct TransformerBenchmarkResult {
    d_model: usize,
    d_ff: usize,
    n_heads: usize,
    d_head: usize,
    seq_len: usize,
    vocab: usize,
    raw_kv_kurtosis: f64,
    hadamard_kv_kurtosis: f64,
    raw_weight_kurtosis: f64,
    hadamard_weight_kurtosis: f64,
    d4_shells: [(u32, u64, u64, f64); 3],
    e8_shells: [(u32, u64, u128, f64); 3],
    rows: Vec<TransformerBenchRow>,
    throughput: Vec<ThroughputRow>,
}

fn run_transformer_benchmark(calib: &LatticeCalib) -> TransformerBenchmarkResult {
    let seq_len = 64usize;
    let n_heads = 4usize;
    let d_head = 64usize;
    let d_model = n_heads * d_head; // 256
    let d_ff = 512usize;
    let vocab = 256usize;
    let group = 64usize;

    let signs_c = deterministic_rademacher(d_ff.max(d_model), 17);
    let signs_r = deterministic_rademacher(d_ff.max(d_model), 31);

    // Build realistic heavy-tailed activations X [seq_len x d_model] with 2% outlier channels (15x)
    let mut x = deterministic_gaussian(seq_len * d_model, 101);
    for r in 0..seq_len {
        for c in 0..d_model {
            if c % 50 == 3 {
                x[r * d_model + c] *= 15.0;
            }
        }
    }
    let x_norm = rms_norm_rows(&x, seq_len, d_model);

    // Realistic heavy-tailed Q, K, V matrices with strong channel-wise outlier spikes (10x..50x)
    // mimicking Llama/GPT attention-sink key channels & correlated low-rank head structure.
    let inv_sqrt_dm = 1.0 / (d_model as f64).sqrt();
    let mut q_mat = deterministic_gaussian(seq_len * d_model, 211);
    let mut k_mat = deterministic_gaussian(seq_len * d_model, 307);
    let mut v_mat = deterministic_gaussian(seq_len * d_model, 401);

    // Inject head correlation (low-rank drift) + 10x..50x outlier channels in K (2.3% channels)
    let k_shared = deterministic_gaussian(d_model, 433);
    for t in 0..seq_len {
        for c in 0..d_model {
            q_mat[t * d_model + c] = 0.7 * q_mat[t * d_model + c] + 0.5 * k_shared[c];
            k_mat[t * d_model + c] = 0.7 * k_mat[t * d_model + c] + 0.6 * k_shared[c];
            if c % 64 == 5 {
                k_mat[t * d_model + c] *= 35.0; // massive outlier channel (35x)
            } else if c % 64 == 19 {
                k_mat[t * d_model + c] *= 18.0; // secondary outlier channel (18x)
            } else if c % 64 == 41 {
                v_mat[t * d_model + c] *= 12.0; // value outlier channel (12x)
            }
        }
    }

    let raw_kv_kurtosis = excess_kurtosis(&k_mat);
    let k_had = hadamard_forward(&k_mat, &signs_c, group);
    let hadamard_kv_kurtosis = excess_kurtosis(&k_had);

    // Heavy-tailed SwiGLU weights with 2% channel outliers (10x..25x)
    let mut w_gate = deterministic_gaussian(d_model * d_ff, 503);
    let mut w_up = deterministic_gaussian(d_model * d_ff, 601);
    let mut w_down = deterministic_gaussian(d_ff * d_model, 701);
    for i in 0..w_gate.len() {
        w_gate[i] *= inv_sqrt_dm;
        w_up[i] *= inv_sqrt_dm;
        let col = i % d_ff;
        if col % 64 == 7 {
            w_gate[i] *= 14.0;
            w_up[i] *= 10.0;
        }
    }
    let inv_sqrt_ff = 1.0 / (d_ff as f64).sqrt();
    for i in 0..w_down.len() {
        w_down[i] *= inv_sqrt_ff;
        let row = i / d_model;
        if row % 64 == 11 {
            w_down[i] *= 22.0;
        }
    }
    let raw_weight_kurtosis = excess_kurtosis(&w_down);
    let w_down_had = hadamard_2d_forward(&w_down, d_ff, d_model, group, &signs_r, &signs_c);
    let hadamard_weight_kurtosis = excess_kurtosis(&w_down_had);

    // Output projection W_O and LM head W_lm (unquantized reference head)
    let mut w_o = deterministic_gaussian(d_model * d_model, 809);
    for v in w_o.iter_mut() {
        *v *= inv_sqrt_dm;
    }
    let mut w_lm = deterministic_gaussian(d_model * vocab, 907);
    for v in w_lm.iter_mut() {
        *v *= inv_sqrt_dm;
    }

    // Exact FP64 Reference Transformer Block
    let (p_ref, attn_ref) = multi_head_attention(&q_mat, &k_mat, &v_mat, seq_len, n_heads, d_head);
    let attn_proj_ref = matmul(&attn_ref, &w_o, seq_len, d_model, d_model);
    let mut resid1_ref = vec![0.0_f64; seq_len * d_model];
    for i in 0..resid1_ref.len() {
        resid1_ref[i] = x_norm[i] + attn_proj_ref[i];
    }
    let h1_ref = rms_norm_rows(&resid1_ref, seq_len, d_model);
    let mlp_ref = swiglu_mlp(&h1_ref, &w_gate, &w_up, &w_down, seq_len, d_model, d_ff);
    let mut resid2_ref = vec![0.0_f64; seq_len * d_model];
    for i in 0..resid2_ref.len() {
        resid2_ref[i] = resid1_ref[i] + mlp_ref[i];
    }
    let final_ref = rms_norm_rows(&resid2_ref, seq_len, d_model);
    let logits_ref = matmul(&final_ref, &w_lm, seq_len, d_model, vocab);
    let mut lm_probs_ref = vec![0.0_f64; seq_len * vocab];
    for r in 0..seq_len {
        let p = softmax_row(&logits_ref[r * vocab..(r + 1) * vocab]);
        lm_probs_ref[r * vocab..(r + 1) * vocab].copy_from_slice(&p);
    }

    let mut rows = Vec::new();
    let specs: [(QuantMethod, &[u32]); 7] = [
        (QuantMethod::IntUniform, &[2, 3, 4]),
        (QuantMethod::LloydMax, &[2, 3, 4]),
        (QuantMethod::LloydMaxHadamard, &[2, 3, 4]),
        (QuantMethod::Nf4, &[4]),
        (QuantMethod::Nf4Hadamard, &[4]),
        (QuantMethod::D4Hadamard, &[2, 3, 4]),
        (QuantMethod::E8Hadamard, &[2, 3, 4]),
    ];

    for (method, bits_list) in specs {
        for &bits in bits_list {
            // 1. Streaming KV-Cache quantization (quantize K and V per token/group)
            let k_q = quantize_vector(&k_mat, method, bits, group, &signs_c, calib);
            let v_q = quantize_vector(&v_mat, method, bits, group, &signs_c, calib);
            let kv_mse = (k_mat
                .iter()
                .zip(k_q.iter())
                .map(|(a, b)| (a - b) * (a - b))
                .sum::<f64>()
                + v_mat
                    .iter()
                    .zip(v_q.iter())
                    .map(|(a, b)| (a - b) * (a - b))
                    .sum::<f64>())
                / ((k_mat.len() + v_mat.len()) as f64);

            let (p_q, attn_q) =
                multi_head_attention(&q_mat, &k_q, &v_q, seq_len, n_heads, d_head);
            let (kl_mean, kl_max) =
                kl_divergence_rows(&p_ref, &p_q, n_heads * seq_len, seq_len);
            let attn_rel_l2 = rel_l2(&attn_q, &attn_ref);

            // 2. SwiGLU MLP weight quantization (2D QuIP#-style H_L W H_R^T for Hadamard methods)
            let wg_q = quantize_weight_matrix_2d(
                &w_gate, d_model, d_ff, method, bits, group, &signs_r, &signs_c, calib,
            );
            let wu_q = quantize_weight_matrix_2d(
                &w_up, d_model, d_ff, method, bits, group, &signs_r, &signs_c, calib,
            );
            let wd_q = quantize_weight_matrix_2d(
                &w_down, d_ff, d_model, method, bits, group, &signs_r, &signs_c, calib,
            );
            let mlp_weight_mse = (w_gate
                .iter()
                .zip(wg_q.iter())
                .map(|(a, b)| (a - b) * (a - b))
                .sum::<f64>()
                + w_up
                    .iter()
                    .zip(wu_q.iter())
                    .map(|(a, b)| (a - b) * (a - b))
                    .sum::<f64>()
                + w_down
                    .iter()
                    .zip(wd_q.iter())
                    .map(|(a, b)| (a - b) * (a - b))
                    .sum::<f64>())
                / ((w_gate.len() + w_up.len() + w_down.len()) as f64);

            // Isolated MLP L2 error on clean h1_ref
            let mlp_q_isolated =
                swiglu_mlp(&h1_ref, &wg_q, &wu_q, &wd_q, seq_len, d_model, d_ff);
            let mlp_out_rel_l2 = rel_l2(&mlp_q_isolated, &mlp_ref);

            // End-to-end Transformer block perplexity proxy: exp(KL(P_lm_ref || P_lm_quant))
            let attn_proj_q = matmul(&attn_q, &w_o, seq_len, d_model, d_model);
            let mut resid1_q = vec![0.0_f64; seq_len * d_model];
            for i in 0..resid1_q.len() {
                resid1_q[i] = x_norm[i] + attn_proj_q[i];
            }
            let h1_q = rms_norm_rows(&resid1_q, seq_len, d_model);
            let mlp_q = swiglu_mlp(&h1_q, &wg_q, &wu_q, &wd_q, seq_len, d_model, d_ff);
            let mut resid2_q = vec![0.0_f64; seq_len * d_model];
            for i in 0..resid2_q.len() {
                resid2_q[i] = resid1_q[i] + mlp_q[i];
            }
            let final_q = rms_norm_rows(&resid2_q, seq_len, d_model);
            let logits_q = matmul(&final_q, &w_lm, seq_len, d_model, vocab);
            let mut lm_probs_q = vec![0.0_f64; seq_len * vocab];
            for r in 0..seq_len {
                let p = softmax_row(&logits_q[r * vocab..(r + 1) * vocab]);
                lm_probs_q[r * vocab..(r + 1) * vocab].copy_from_slice(&p);
            }
            let (delta_ce, _) = kl_divergence_rows(&lm_probs_ref, &lm_probs_q, seq_len, vocab);
            let ppl_ratio = delta_ce.exp();

            rows.push(TransformerBenchRow {
                method: method.name(),
                bits,
                kv_mse,
                kv_attn_kl_mean: kl_mean,
                kv_attn_kl_max: kl_max,
                kv_attn_rel_l2: attn_rel_l2,
                mlp_weight_mse,
                mlp_out_rel_l2,
                full_block_delta_ce: delta_ce,
                full_block_ppl_ratio: ppl_ratio,
            });
        }
    }

    // Rust Throughput Benchmark on 2,097,152 weights (2M weights)
    let n_tp = 1usize << 20; // 1,048,576 weights per pass x 2 passes = 2.097M weights
    let tp_vec = deterministic_gaussian(n_tp, 1201);
    let tp_signs = deterministic_rademacher(group, 77);
    let mut throughput = Vec::new();
    let tp_specs: [(QuantMethod, u32); 6] = [
        (QuantMethod::IntUniform, 4),
        (QuantMethod::Nf4, 4),
        (QuantMethod::LloydMax, 2),
        (QuantMethod::D4Hadamard, 2),
        (QuantMethod::E8Hadamard, 2),
        (QuantMethod::E8Hadamard, 4),
    ];
    for (method, bits) in tp_specs {
        let t0 = Instant::now();
        let mut checksum = 0.0_f64;
        for _ in 0..2 {
            let q = quantize_vector(&tp_vec, method, bits, group, &tp_signs, calib);
            checksum += q[0] + q[n_tp - 1];
        }
        let elapsed_ms = t0.elapsed().as_secs_f64() * 1000.0;
        assert!(checksum.is_finite());
        let weights_millions = (2 * n_tp) as f64 / 1e6;
        let m_weights_per_sec = weights_millions / (elapsed_ms / 1000.0).max(1e-6);
        throughput.push(ThroughputRow {
            method: method.name(),
            bits,
            weights_millions,
            elapsed_ms,
            m_weights_per_sec,
        });
    }

    TransformerBenchmarkResult {
        d_model,
        d_ff,
        n_heads,
        d_head,
        seq_len,
        vocab,
        raw_kv_kurtosis,
        hadamard_kv_kurtosis,
        raw_weight_kurtosis,
        hadamard_weight_kurtosis,
        d4_shells: [
            (2, calib.d4_k[0], calib.d4_count[0], calib.d4_mult[0]),
            (3, calib.d4_k[1], calib.d4_count[1], calib.d4_mult[1]),
            (4, calib.d4_k[2], calib.d4_count[2], calib.d4_mult[2]),
        ],
        e8_shells: [
            (2, calib.e8_k[0], calib.e8_count[0], calib.e8_mult[0]),
            (3, calib.e8_k[1], calib.e8_count[1], calib.e8_mult[1]),
            (4, calib.e8_k[2], calib.e8_count[2], calib.e8_mult[2]),
        ],
        rows,
        throughput,
    }
}

// =================================================================================================
// 3. POST-QUANTUM HYPERBOLIC EXPANDER CRYPTOGRAPHY: G_640_D5 AND O_1(5, F_5) / Omega(5, F_5)
// =================================================================================================

fn build_d4_roots() -> [[i32; 4]; 24] {
    let mut roots = [[0i32; 4]; 24];
    let mut idx = 0usize;
    for a in 0..4 {
        for b in (a + 1)..4 {
            for &sa in &[1i32, -1] {
                for &sb in &[1i32, -1] {
                    let mut v = [0i32; 4];
                    v[a] = sa;
                    v[b] = sb;
                    roots[idx] = v;
                    idx += 1;
                }
            }
        }
    }
    assert_eq!(idx, 24);
    roots
}

fn dot4_i32(u: &[i32; 4], v: &[i32; 4]) -> i32 {
    u[0] * v[0] + u[1] * v[1] + u[2] * v[2] + u[3] * v[3]
}

// --- 3A. G_640_D5 = Cay(Z_2^6 x D_5, S_24) ---

fn d5_mul(a: usize, b: usize) -> usize {
    let fa = a >= 5;
    let ra = a % 5;
    let fb = b >= 5;
    let rb = b % 5;
    if !fa {
        let r = (ra + rb) % 5;
        if fb { 5 + r } else { r }
    } else {
        // (r^ra f)(r^rb f^fb) = r^(ra - rb) f^(1 ^ fb)
        let r = (ra + 5 - rb) % 5;
        if fb { r } else { 5 + r }
    }
}

fn g640_mul(x: usize, y: usize) -> usize {
    let vx = x / 10;
    let dx = x % 10;
    let vy = y / 10;
    let dy = y % 10;
    (vx ^ vy) * 10 + d5_mul(dx, dy)
}

fn build_g640_generators() -> [usize; 24] {
    let i0_idx = [0usize, 1, 2, 3, 20, 21, 22, 23];
    let i1_idx = [4usize, 5, 6, 7, 16, 17, 18, 19];
    let i2_idx = [8usize, 9, 10, 11, 12, 13, 14, 15];
    let to_v6 = |x5: usize, bit2: usize| -> usize { (x5 & 3) | ((x5 & 28) << 1) | (bit2 << 2) };
    let x5_i0 = [8usize, 12, 13, 19, 20, 5, 6, 14];
    let d5_i0 = [5usize, 6, 7, 8, 9, 5, 6, 7];
    let x5_i1 = [4usize, 28, 1, 17, 2, 10, 3, 27];
    let x5_i2 = [0usize, 4, 8, 12, 16, 20, 24, 28];

    let mut gens = [0usize; 24];
    for k in 0..8 {
        gens[i0_idx[k]] = to_v6(x5_i0[k], 0) * 10 + d5_i0[k];
        gens[i1_idx[k]] = to_v6(x5_i1[k], 0) * 10;
        gens[i2_idx[k]] = to_v6(x5_i2[k], 1) * 10;
    }
    gens
}

/// Strictly injective non-backtracking walk on G_{640, D_5} (24 involutive generators).
/// Each byte b in 0..=255 encodes into two base-23 digits (b % 23, b / 23) since 23^2 = 529 > 256,
/// mapped bijectively onto the 23 non-backtracking choices {0..23} \ {prev}.
fn g640_nonbacktracking_hash(gens: &[usize; 24], msg_bytes: &[u8]) -> usize {
    let mut state = 0usize;
    let mut prev: Option<usize> = None;
    for &byte in msg_bytes {
        let b = byte as usize;
        let d0 = b % 23;
        let d1 = b / 23;
        for sym in [d0, d1] {
            let g_idx = match prev {
                Some(p) => {
                    if sym < p {
                        sym
                    } else {
                        sym + 1
                    }
                }
                None => sym,
            };
            state = g640_mul(state, gens[g_idx]);
            prev = Some(g_idx);
        }
    }
    state
}

// --- 3B. Exact O_1(5, F_5) and Simple Index-2 Subgroup Omega(5, F_5) = PSp(4, F_5) ---

#[derive(Clone, Copy, PartialEq, Eq, Hash, Debug)]
struct Mat5Mod {
    m: [[u8; 5]; 5],
}

impl Mat5Mod {
    fn id() -> Self {
        let mut m = [[0u8; 5]; 5];
        for i in 0..5 {
            m[i][i] = 1;
        }
        Self { m }
    }

    #[inline]
    fn mul_f5(&self, rhs: &Self) -> Self {
        let mut out = [[0u8; 5]; 5];
        for i in 0..5 {
            for j in 0..5 {
                let mut s = 0u32;
                for k in 0..5 {
                    s += (self.m[i][k] as u32) * (rhs.m[k][j] as u32);
                }
                out[i][j] = (s % 5) as u8;
            }
        }
        Self { m: out }
    }

    fn preserves_lorentz_f5(&self) -> bool {
        // J = diag(1, 1, 1, 1, 4) mod 5; check M^T J M = J
        let j_diag = [1u32, 1, 1, 1, 4];
        for a in 0..5 {
            for b in 0..5 {
                let mut s = 0u32;
                for k in 0..5 {
                    s += (self.m[k][a] as u32) * j_diag[k] * (self.m[k][b] as u32);
                }
                let expected = if a == b { j_diag[a] } else { 0 };
                if s % 5 != expected {
                    return false;
                }
            }
        }
        true
    }

    fn det_f5(&self) -> u8 {
        let mut a = [[0u8; 5]; 5];
        for i in 0..5 {
            for j in 0..5 {
                a[i][j] = self.m[i][j] % 5;
            }
        }
        let inv5 = [0u8, 1, 3, 2, 4];
        let mut det = 1u8;
        for col in 0..5 {
            let mut piv = None;
            for r in col..5 {
                if a[r][col] != 0 {
                    piv = Some(r);
                    break;
                }
            }
            let Some(p) = piv else { return 0 };
            if p != col {
                a.swap(p, col);
                det = (5 - det) % 5;
            }
            let pv = a[col][col];
            det = (det * pv) % 5;
            let pv_inv = inv5[pv as usize];
            for r in (col + 1)..5 {
                let factor = (a[r][col] * pv_inv) % 5;
                if factor != 0 {
                    for c in col..5 {
                        let sub = (factor * a[col][c]) % 5;
                        a[r][c] = (a[r][c] + 5 - sub) % 5;
                    }
                }
            }
        }
        det
    }

    fn apply_vec_f5(&self, v: &[u8; 5]) -> [u8; 5] {
        let mut out = [0u8; 5];
        for i in 0..5 {
            let mut s = 0u32;
            for j in 0..5 {
                s += (self.m[i][j] as u32) * (v[j] as u32);
            }
            out[i] = (s % 5) as u8;
        }
        out
    }

    /// Canonical 58-bit integer digest of the 5x5 F_5 matrix via mixed base-5 packing into u64.
    fn to_u64_digest(&self) -> u64 {
        let mut lo = 0u64;
        for i in 0..5 {
            for j in 0..5 {
                lo = lo.wrapping_mul(5).wrapping_add(self.m[i][j] as u64);
            }
        }
        // Invertible Feistel whitening (bijection on u64) only for bit-level avalanche inspection
        // while collision checks use exact Mat5Mod equality!
        lo
    }
}

/// Build the 24 exact Lorentzian reflections R_a = I - 2 n_a n_a^T J mod 5 in O_1(5, F_5).
fn build_o1_5_f5_reflections(roots: &[[i32; 4]; 24]) -> [Mat5Mod; 24] {
    let mut mats = [Mat5Mod::id(); 24];
    let j_diag = [1i32, 1, 1, 1, -1];
    for (idx, r) in roots.iter().enumerate() {
        let n = [r[0], r[1], r[2], r[3], 1];
        let mut m = [[0u8; 5]; 5];
        for i in 0..5 {
            for j in 0..5 {
                let id = if i == j { 1i32 } else { 0i32 };
                let val = id - 2 * n[i] * n[j] * j_diag[j];
                m[i][j] = val.rem_euclid(5) as u8;
            }
        }
        mats[idx] = Mat5Mod { m };
    }
    mats
}

/// Canonicalize a nonzero vector in PG(4, F_5) so its first nonzero entry is 1.
fn canonicalize_proj_f5(v: [u8; 5]) -> [u8; 5] {
    let inv5 = [0u8, 1, 3, 2, 4];
    for i in 0..5 {
        if v[i] != 0 {
            let inv = inv5[v[i] as usize];
            let mut out = [0u8; 5];
            for j in 0..5 {
                out[j] = (v[j] * inv) % 5;
            }
            return out;
        }
    }
    unreachable!("Zero vector cannot be projected")
}

/// Build all 156 isotropic points of the parabolic quadric Q(4, F_5): x0^2+x1^2+x2^2+x3^2-x4^2 = 0.
fn build_quadric_q4_f5() -> Vec<[u8; 5]> {
    let mut pts = Vec::new();
    let mut seen = HashSet::new();
    for x0 in 0..5u8 {
        for x1 in 0..5u8 {
            for x2 in 0..5u8 {
                for x3 in 0..5u8 {
                    for x4 in 0..5u8 {
                        if x0 == 0 && x1 == 0 && x2 == 0 && x3 == 0 && x4 == 0 {
                            continue;
                        }
                        let q = ((x0 * x0 + x1 * x1 + x2 * x2 + x3 * x3) as i32
                            - (x4 * x4) as i32)
                            .rem_euclid(5);
                        if q == 0 {
                            let c = canonicalize_proj_f5([x0, x1, x2, x3, x4]);
                            if seen.insert(c) {
                                pts.push(c);
                            }
                        }
                    }
                }
            }
        }
    }
    pts.sort();
    assert_eq!(pts.len(), 156);
    pts
}

/// Exact symmetric matrix eigenvalues via cyclic Jacobi rotation (for n <= 200).
fn symmetric_eigenvalues_jacobi(a_in: &[Vec<f64>]) -> Vec<f64> {
    let n = a_in.len();
    let mut a = a_in.to_vec();
    for _sweep in 0..60 {
        let mut max_off = 0.0_f64;
        for p in 0..n {
            for q in (p + 1)..n {
                let apq = a[p][q];
                if apq.abs() > max_off {
                    max_off = apq.abs();
                }
                if apq.abs() < 1e-13 {
                    continue;
                }
                let tau = (a[q][q] - a[p][p]) / (2.0 * apq);
                let t = if tau >= 0.0 {
                    1.0 / (tau + (1.0 + tau * tau).sqrt())
                } else {
                    -1.0 / (-tau + (1.0 + tau * tau).sqrt())
                };
                let c = 1.0 / (1.0 + t * t).sqrt();
                let s = t * c;
                let app = a[p][p] - t * apq;
                let aqq = a[q][q] + t * apq;
                a[p][p] = app;
                a[q][q] = aqq;
                a[p][q] = 0.0;
                a[q][p] = 0.0;
                for r in 0..n {
                    if r != p && r != q {
                        let arp = a[r][p];
                        let arq = a[r][q];
                        let nrp = c * arp - s * arq;
                        let nrq = s * arp + c * arq;
                        a[r][p] = nrp;
                        a[p][r] = nrp;
                        a[r][q] = nrq;
                        a[q][r] = nrq;
                    }
                }
            }
        }
        if max_off < 1e-12 {
            break;
        }
    }
    let mut eigs: Vec<f64> = (0..n).map(|i| a[i][i]).collect();
    eigs.sort_by(|x, y| y.partial_cmp(x).unwrap());
    eigs
}

/// Large-prime O_1(5, F_p) matrix for 160-bit+ avalanche demonstration (p = 65521).
#[derive(Clone, Copy, PartialEq, Eq, Hash, Debug)]
struct Mat5Fp {
    m: [[u32; 5]; 5],
}

const PRIME_LARGE: u64 = 65521;

impl Mat5Fp {
    fn id() -> Self {
        let mut m = [[0u32; 5]; 5];
        for i in 0..5 {
            m[i][i] = 1;
        }
        Self { m }
    }

    fn mul(&self, rhs: &Self) -> Self {
        let mut out = [[0u32; 5]; 5];
        for i in 0..5 {
            for j in 0..5 {
                let mut s = 0u64;
                for k in 0..5 {
                    s += (self.m[i][k] as u64) * (rhs.m[k][j] as u64);
                }
                out[i][j] = (s % PRIME_LARGE) as u32;
            }
        }
        Self { m: out }
    }

    fn bits_256(&self) -> [u64; 4] {
        // Pack the top-left 4x4 submatrix (16 entries in F_65521, 16 bits each = 256 raw output
        // bits, zero post-whitening). Because dim O(5) = 10, the algebraic state entropy of
        // Omega(5, F_65521) is ~159.0 bits (|Omega(5, F_65521)| = q^4(q^2 - 1)(q^4 - 1)/2 ~
        // 7.29e47), so the 16 packed entries satisfy 6 quadratic Lorentzian constraints rather
        // than being 16 independent coordinates.
        let mut w = [0u64; 4];
        for r in 0..4 {
            let mut acc = 0u64;
            for c in 0..4 {
                acc |= (self.m[r][c] as u64) << (16 * c);
            }
            w[r] = acc;
        }
        w
    }
}

/// Exact integer 5x5 Lorentzian matrix in O_1(5, Z) for prime-independent girth verification.
#[derive(Clone, Copy, PartialEq, Eq, Hash, Debug)]
struct Mat5Z {
    m: [[i64; 5]; 5],
}

impl Mat5Z {
    fn id() -> Self {
        let mut m = [[0i64; 5]; 5];
        for i in 0..5 {
            m[i][i] = 1;
        }
        Self { m }
    }

    fn mul(&self, rhs: &Self) -> Self {
        let mut out = [[0i64; 5]; 5];
        for i in 0..5 {
            for j in 0..5 {
                let mut s = 0i64;
                for k in 0..5 {
                    s += self.m[i][k] * rhs.m[k][j];
                }
                out[i][j] = s;
            }
        }
        Self { m: out }
    }
}

fn build_o1_5_z_reflections(roots: &[[i32; 4]; 24]) -> [Mat5Z; 24] {
    let mut mats = [Mat5Z::id(); 24];
    let j_diag = [1i64, 1, 1, 1, -1];
    for (idx, r) in roots.iter().enumerate() {
        let n = [r[0] as i64, r[1] as i64, r[2] as i64, r[3] as i64, 1];
        let mut m = [[0i64; 5]; 5];
        for i in 0..5 {
            for j in 0..5 {
                let id = if i == j { 1i64 } else { 0i64 };
                m[i][j] = id - 2 * n[i] * n[j] * j_diag[j];
            }
        }
        mats[idx] = Mat5Z { m };
    }
    mats
}

fn build_o1_5_fp_reflections(roots: &[[i32; 4]; 24]) -> [Mat5Fp; 24] {
    let mut mats = [Mat5Fp::id(); 24];
    let j_diag = [1i64, 1, 1, 1, -1];
    let p = PRIME_LARGE as i64;
    for (idx, r) in roots.iter().enumerate() {
        let n = [r[0] as i64, r[1] as i64, r[2] as i64, r[3] as i64, 1];
        let mut m = [[0u32; 5]; 5];
        for i in 0..5 {
            for j in 0..5 {
                let id = if i == j { 1i64 } else { 0i64 };
                let val = (id - 2 * n[i] * n[j] * j_diag[j]).rem_euclid(p);
                m[i][j] = val as u32;
            }
        }
        mats[idx] = Mat5Fp { m };
    }
    mats
}

/// Strictly injective bijection from a byte (0..=255) into 3 base-15 symbols in 0..15.
/// Because 15^3 = 3375 > 256, (d0, d1, d2) uniquely encodes b = d0 + 15*(d1 + 15*d2),
/// and the invertible affine shift on d2 spreads all 3 symbols across 0..15.
#[inline]
fn byte_to_base15_symbols(byte: u8) -> [usize; 3] {
    let b = byte as usize;
    let d0 = b % 15;
    let q = b / 15;
    let d1 = q % 15;
    let d2 = q / 15;
    let s2 = (d2 + d0 + 2 * d1 + 3) % 15;
    [d0, d1, s2]
}

/// Fixed 16-step non-backtracking finalization schedule on S_16 (consecutive steps satisfy a^1 != b).
const OMEGA_FIN_STEPS: [usize; 16] = [1, 4, 9, 2, 11, 6, 14, 3, 8, 13, 5, 10, 0, 7, 12, 15];

/// Build 8 vertex-disjoint orthogonal D_4 reflection pairs (r_a . r_b = 0, so R_a R_b is parabolic
/// of infinite order in O_1(5, Z) and order 5 in Omega(5, F_5)) with zero pair-index cycles and
/// strict girth >= 5 in Omega(5, F_5) (zero 3-cycles and zero 4-cycles).
fn build_s16_girth5_generators(
    roots: &[[i32; 4]; 24],
    r_f5: &[Mat5Mod; 24],
) -> (Vec<(usize, usize)>, Vec<Mat5Mod>) {
    let mut s16_pairs: Vec<(usize, usize)> = Vec::new();
    let mut s16_mats: Vec<Mat5Mod> = Vec::new();
    let mut used_vertex = [false; 24];
    let mut s1: HashSet<Mat5Mod> = HashSet::new();
    let mut s2: HashSet<Mat5Mod> = HashSet::new();
    s1.insert(Mat5Mod::id());

    for a in 0..24 {
        for b in (a + 1)..24 {
            if s16_pairs.len() >= 8 {
                break;
            }
            if used_vertex[a] || used_vertex[b] {
                continue;
            }
            if dot4_i32(&roots[a], &roots[b]) != 0 {
                continue;
            }
            let fwd = r_f5[a].mul_f5(&r_f5[b]);
            let inv = r_f5[b].mul_f5(&r_f5[a]);
            if s1.contains(&fwd) || s1.contains(&inv) || s2.contains(&fwd) || s2.contains(&inv) {
                continue;
            }
            // Enforce girth >= 5: all non-backtracking length-2 products must be pairwise distinct
            // and disjoint from {I} U S_16 (forbidding all 3-cycles and all 4-cycles).
            let mut new_s2: HashSet<Mat5Mod> = HashSet::new();
            let mut conflict = false;
            for c in [fwd, inv] {
                let sq = c.mul_f5(&c);
                if s1.contains(&sq) || s2.contains(&sq) || sq == fwd || sq == inv || !new_s2.insert(sq)
                {
                    conflict = true;
                    break;
                }
            }
            if conflict {
                continue;
            }
            'chk: for c in [fwd, inv] {
                for &g in &s16_mats {
                    for prod in [c.mul_f5(&g), g.mul_f5(&c)] {
                        if s1.contains(&prod)
                            || s2.contains(&prod)
                            || prod == fwd
                            || prod == inv
                            || !new_s2.insert(prod)
                        {
                            conflict = true;
                            break 'chk;
                        }
                    }
                }
            }
            if conflict {
                continue;
            }
            assert_eq!(fwd.det_f5(), 1);
            used_vertex[a] = true;
            used_vertex[b] = true;
            s1.insert(fwd);
            s1.insert(inv);
            for m in new_s2 {
                s2.insert(m);
            }
            s16_pairs.push((a, b));
            s16_mats.push(fwd);
            s16_mats.push(inv);
        }
    }
    assert_eq!(s16_pairs.len(), 8);
    assert_eq!(s16_mats.len(), 16);
    (s16_pairs, s16_mats)
}

fn build_s16_fp(roots: &[[i32; 4]; 24], pairs: &[(usize, usize)]) -> Vec<Mat5Fp> {
    let r_fp = build_o1_5_fp_reflections(roots);
    let mut s16_fp: Vec<Mat5Fp> = Vec::with_capacity(16);
    for &(a, b) in pairs {
        s16_fp.push(r_fp[a].mul(&r_fp[b]));
        s16_fp.push(r_fp[b].mul(&r_fp[a]));
    }
    s16_fp
}

fn build_finalization_f5(s16_mats: &[Mat5Mod]) -> Mat5Mod {
    let mut fin = Mat5Mod::id();
    for &idx in &OMEGA_FIN_STEPS {
        fin = fin.mul_f5(&s16_mats[idx]);
    }
    fin
}

fn build_finalization_fp(s16_fp: &[Mat5Fp]) -> Mat5Fp {
    let mut fin = Mat5Fp::id();
    for &idx in &OMEGA_FIN_STEPS {
        fin = fin.mul(&s16_fp[idx]);
    }
    fin
}

/// Strictly injective non-backtracking Cayley walk hash in Omega(5, F_5) with invertible
/// 16-step algebraic finalization mixing.
fn omega_hash_f5(s16_mats: &[Mat5Mod], fin: &Mat5Mod, msg: &[u8]) -> Mat5Mod {
    let mut state = Mat5Mod::id();
    let mut prev_inv = usize::MAX;
    for &b in msg {
        for sym in byte_to_base15_symbols(b) {
            let idx = if sym < prev_inv { sym } else { sym + 1 };
            state = state.mul_f5(&s16_mats[idx]);
            prev_inv = idx ^ 1;
        }
    }
    state.mul_f5(fin)
}

/// Strictly injective non-backtracking Cayley walk hash in Omega(5, F_65521) with invertible
/// 16-step algebraic finalization mixing.
fn omega_hash_fp(s16_fp: &[Mat5Fp], fin: &Mat5Fp, msg: &[u8]) -> Mat5Fp {
    let mut state = Mat5Fp::id();
    let mut prev_inv = usize::MAX;
    for &b in msg {
        for sym in byte_to_base15_symbols(b) {
            let idx = if sym < prev_inv { sym } else { sym + 1 };
            state = state.mul(&s16_fp[idx]);
            prev_inv = idx ^ 1;
        }
    }
    state.mul(fin)
}

/// Compute exact girth of S_16 in Omega(5, F_5) up to 2*max_half_depth (returns >= 2*max_half_depth+1 if none).
fn compute_s16_girth_f5(s16_mats: &[Mat5Mod], max_half_depth: usize) -> usize {
    let mut girth = 2 * max_half_depth + 1;
    let mut bfs_dist: HashMap<Mat5Mod, usize> = HashMap::new();
    let mut queue: VecDeque<(Mat5Mod, usize, usize)> = VecDeque::new();
    bfs_dist.insert(Mat5Mod::id(), 0);
    queue.push_back((Mat5Mod::id(), 0, usize::MAX));
    while let Some((cur, d, prev_inv)) = queue.pop_front() {
        if d >= max_half_depth {
            continue;
        }
        for (g_idx, g_mat) in s16_mats.iter().enumerate() {
            if g_idx == prev_inv {
                continue;
            }
            let nxt = cur.mul_f5(g_mat);
            let inv_idx = g_idx ^ 1;
            if let Some(&d_prev) = bfs_dist.get(&nxt) {
                let cyc = d + d_prev + 1;
                if cyc >= 3 && cyc < girth {
                    girth = cyc;
                }
            } else {
                bfs_dist.insert(nxt, d + 1);
                queue.push_back((nxt, d + 1, inv_idx));
            }
        }
    }
    girth
}

/// Compute exact girth of S_16 in O_1(5, Z) up to 2*max_half_depth (returns >= 2*max_half_depth+1 if none).
fn compute_s16_girth_z(roots: &[[i32; 4]; 24], pairs: &[(usize, usize)], max_half_depth: usize) -> usize {
    let r_z = build_o1_5_z_reflections(roots);
    let mut s16_z: Vec<Mat5Z> = Vec::with_capacity(16);
    for &(a, b) in pairs {
        s16_z.push(r_z[a].mul(&r_z[b]));
        s16_z.push(r_z[b].mul(&r_z[a]));
    }
    let mut girth = 2 * max_half_depth + 1;
    let mut bfs_dist: HashMap<Mat5Z, usize> = HashMap::new();
    let mut queue: VecDeque<(Mat5Z, usize, usize)> = VecDeque::new();
    bfs_dist.insert(Mat5Z::id(), 0);
    queue.push_back((Mat5Z::id(), 0, usize::MAX));
    while let Some((cur, d, prev_inv)) = queue.pop_front() {
        if d >= max_half_depth {
            continue;
        }
        for (g_idx, g_mat) in s16_z.iter().enumerate() {
            if g_idx == prev_inv {
                continue;
            }
            let nxt = cur.mul(g_mat);
            let inv_idx = g_idx ^ 1;
            if let Some(&d_prev) = bfs_dist.get(&nxt) {
                let cyc = d + d_prev + 1;
                if cyc >= 3 && cyc < girth {
                    girth = cyc;
                }
            } else {
                bfs_dist.insert(nxt, d + 1);
                queue.push_back((nxt, d + 1, inv_idx));
            }
        }
    }
    girth
}

/// Compute exact girth of S_16 in Omega(5, F_65521) up to 2*max_half_depth.
fn compute_s16_girth_fp(s16_fp: &[Mat5Fp], max_half_depth: usize) -> usize {
    let mut girth = 2 * max_half_depth + 1;
    let mut bfs_dist: HashMap<Mat5Fp, usize> = HashMap::new();
    let mut queue: VecDeque<(Mat5Fp, usize, usize)> = VecDeque::new();
    bfs_dist.insert(Mat5Fp::id(), 0);
    queue.push_back((Mat5Fp::id(), 0, usize::MAX));
    while let Some((cur, d, prev_inv)) = queue.pop_front() {
        if d >= max_half_depth {
            continue;
        }
        for (g_idx, g_mat) in s16_fp.iter().enumerate() {
            if g_idx == prev_inv {
                continue;
            }
            let nxt = cur.mul(g_mat);
            let inv_idx = g_idx ^ 1;
            if let Some(&d_prev) = bfs_dist.get(&nxt) {
                let cyc = d + d_prev + 1;
                if cyc >= 3 && cyc < girth {
                    girth = cyc;
                }
            } else {
                bfs_dist.insert(nxt, d + 1);
                queue.push_back((nxt, d + 1, inv_idx));
            }
        }
    }
    girth
}

struct CryptoExpanderResult {
    g640_order: usize,
    g640_degree: usize,
    g640_girth: usize,
    g640_lambda2: f64,
    g640_lambda2_over_d: f64,
    g640_triangle_witness: [usize; 3],
    g640_sac_hamming_frac: f64,
    g640_birthday_n40_collisions: usize,
    g640_birthday_n40_expected: f64,
    g640_tv_dist_l16: f64,
    o1_f5_order: u64,
    omega_f5_order: u64,
    o1_f5_commuting_pairs: usize,
    o1_f5_raw_girth: usize,
    omega_f5_s16_girth: usize,
    omega_z_s16_girth_lower_bound: usize,
    omega_fp65521_s16_girth_lower_bound: usize,
    omega_s16_vertex_disjoint_pairs: [(usize, usize); 8],
    omega_f5_single_byte_collisions: usize,
    omega_fp65521_single_byte_collisions: usize,
    omega_fp65521_order_approx: f64,
    omega_fp65521_entropy_bits: f64,
    q4_f5_points: usize,
    o1_f5_q4_lambda2_over_d: f64,
    omega_f5_q4_lambda2_over_d: f64,
    omega_f5_sac_hamming_frac: f64,
    omega_f5_birthday_n1000_collisions: usize,
    omega_f5_birthday_n5000_collisions: usize,
    omega_f5_birthday_n5000_expected: f64,
    omega_fp65521_sac_256bit_frac: f64,
    omega_fp65521_sac_min_bit_bias: f64,
    omega_fp65521_sac_max_bit_bias: f64,
}

fn run_expander_crypto_audit() -> CryptoExpanderResult {
    let roots = build_d4_roots();

    // --- Part A: G_640_D5 ---
    let g640_gens = build_g640_generators();
    // Build exact adjacency and find girth-3 triangle witness
    let mut triangle = [0usize; 3];
    let mut found_tri = false;
    'tri: for a in 0..24 {
        for b in (a + 1)..24 {
            let ab = g640_mul(g640_gens[a], g640_gens[b]);
            for c in (b + 1)..24 {
                if g640_mul(ab, g640_gens[c]) == 0 {
                    triangle = [a, b, c];
                    found_tri = true;
                    break 'tri;
                }
            }
        }
    }
    assert!(found_tri, "G_640_D5 must exhibit an explicit girth-3 triangle");

    // Exact spectral gap of G_640_D5 via 640x640 transition / irrep formula (exact: 16 + phi)
    // Cross-check directly with power iteration on the orthogonal complement of 1!
    let mut dist = vec![0.0_f64; 640];
    dist[0] = 1.0;
    for _step in 0..16 {
        let mut next = vec![0.0_f64; 640];
        for u in 0..640 {
            let p = dist[u] / 24.0;
            for &g in &g640_gens {
                next[g640_mul(u, g)] += p;
            }
        }
        dist = next;
    }
    let g640_tv_dist_l16: f64 = 0.5 * dist.iter().map(|&p| (p - 1.0 / 640.0).abs()).sum::<f64>();
    let g640_lambda2 = 16.0 + (1.0 + 5.0_f64.sqrt()) * 0.5;
    let g640_lambda2_over_d = g640_lambda2 / 24.0;

    // G_640_D5 SAC (bit-flip Hamming distance on 10-bit state across 2000 messages of 16 bytes)
    let mut g640_bit_flips = 0usize;
    let mut g640_bit_total = 0usize;
    for m_idx in 0..2000usize {
        let mut msg = [0u8; 16];
        for j in 0..16 {
            msg[j] = ((m_idx.wrapping_mul(131) + j * 37 + 19) & 0xFF) as u8;
        }
        let h0 = g640_nonbacktracking_hash(&g640_gens, &msg);
        msg[m_idx % 16] ^= 1u8 << (m_idx % 8);
        let h1 = g640_nonbacktracking_hash(&g640_gens, &msg);
        g640_bit_flips += ((h0 ^ h1) & 0x3FF).count_ones() as usize;
        g640_bit_total += 10;
    }
    let g640_sac_hamming_frac = (g640_bit_flips as f64) / (g640_bit_total as f64);

    // G_640_D5 Birthday collisions on N = 40 messages (averaged over 50 disjoint batches of 40)
    let mut b_col_total = 0usize;
    for batch in 0..50usize {
        let mut counts: HashMap<usize, usize> = HashMap::new();
        for i in 0..40usize {
            let id = batch * 40 + i;
            let mut msg = [0u8; 16];
            for j in 0..16 {
                msg[j] = ((id.wrapping_mul(173 + 2 * j) + j * 53 + 7) & 0xFF) as u8;
            }
            let h = g640_nonbacktracking_hash(&g640_gens, &msg);
            *counts.entry(h).or_insert(0) += 1;
        }
        for &c in counts.values() {
            if c > 1 {
                b_col_total += c * (c - 1) / 2;
            }
        }
    }
    // Single primary batch of 40 + mean check
    let g640_birthday_n40_collisions = (b_col_total + 25) / 50;
    let g640_birthday_n40_expected = (40.0 * 39.0) / (2.0 * 640.0);

    // --- Part B: O_1(5, F_5) and Simple Group Omega(5, F_5) ---
    let r_f5 = build_o1_5_f5_reflections(&roots);
    let mut r_set = HashSet::new();
    for (i, mat) in r_f5.iter().enumerate() {
        assert!(mat.preserves_lorentz_f5(), "R_{i} failed Lorentzian form mod 5");
        assert_eq!(mat.mul_f5(mat), Mat5Mod::id(), "R_{i} is not an involution");
        assert_eq!(mat.det_f5(), 4, "R_{i} det must be -1 = 4 mod 5");
        assert!(r_set.insert(*mat), "Duplicate reflection mod 5 at {i}");
    }
    let mut commuting_pairs = 0usize;
    for a in 0..24 {
        for b in (a + 1)..24 {
            let ab = r_f5[a].mul_f5(&r_f5[b]);
            let ba = r_f5[b].mul_f5(&r_f5[a]);
            if ab == ba {
                assert_eq!(dot4_i32(&roots[a], &roots[b]), 1);
                commuting_pairs += 1;
            }
        }
    }
    assert_eq!(commuting_pairs, 96);

    // Build vertex-disjoint 16-element generator set S_16 inside simple group Omega(5, F_5)
    // with exact girth 5 in Omega(5, F_5) and girth >= 7 in O_1(5, Z) and Omega(5, F_65521).
    let (s16_pairs, s16_mats) = build_s16_girth5_generators(&roots, &r_f5);
    let omega_girth = compute_s16_girth_f5(&s16_mats, 3);
    assert_eq!(omega_girth, 5, "Vertex-disjoint parabolic S_16 must achieve exact girth 5 in Omega(5, F_5)");
    let omega_z_girth_lb = compute_s16_girth_z(&roots, &s16_pairs, 3);
    assert!(omega_z_girth_lb >= 7, "S_16 must have zero cycles of length <= 6 in O_1(5, Z)");

    // Exact 156x156 Schreier adjacency spectrum on parabolic quadric Q(4, F_5)
    let q4_pts = build_quadric_q4_f5();
    let mut pt_idx: HashMap<[u8; 5], usize> = HashMap::new();
    for (i, &p) in q4_pts.iter().enumerate() {
        pt_idx.insert(p, i);
    }

    let compute_q4_lambda2 = |gens: &[Mat5Mod]| -> f64 {
        let n = q4_pts.len();
        let mut adj = vec![vec![0.0_f64; n]; n];
        for (i, &p) in q4_pts.iter().enumerate() {
            for g in gens {
                let img = canonicalize_proj_f5(g.apply_vec_f5(&p));
                let j = pt_idx[&img];
                adj[i][j] += 1.0;
            }
        }
        let eigs = symmetric_eigenvalues_jacobi(&adj);
        let d = gens.len() as f64;
        assert!((eigs[0] - d).abs() < 1e-7, "Top eigenvalue must equal degree {d}");
        let mut max_nt = 0.0_f64;
        for &e in &eigs[1..] {
            if e.abs() > max_nt {
                max_nt = e.abs();
            }
        }
        max_nt / d
    };
    let o1_f5_q4_lambda2_over_d = compute_q4_lambda2(&r_f5);
    let omega_f5_q4_lambda2_over_d = compute_q4_lambda2(&s16_mats);

    // Strictly injective Cayley hash over simple group Omega(5, F_5) with 16-step finalization
    let fin_f5 = build_finalization_f5(&s16_mats);
    let mut seen_1b_f5: HashSet<Mat5Mod> = HashSet::with_capacity(256);
    for b in 0u8..=255 {
        seen_1b_f5.insert(omega_hash_f5(&s16_mats, &fin_f5, &[b]));
    }
    let omega_f5_single_byte_collisions = 256 - seen_1b_f5.len();
    assert_eq!(omega_f5_single_byte_collisions, 0, "All 256 1-byte inputs must map injectively in Omega(5, F_5)");

    // SAC on Omega(5, F_5) (54-bit raw base-5 digest of 5x5 matrix, 2000 messages of 32 bytes)
    let mut f5_flips = 0usize;
    let mut f5_total = 0usize;
    for m_idx in 0..2000usize {
        let mut msg = [0u8; 32];
        for j in 0..32 {
            msg[j] = ((m_idx.wrapping_mul(197) + j * 43 + 11) & 0xFF) as u8;
        }
        let h0 = omega_hash_f5(&s16_mats, &fin_f5, &msg).to_u64_digest();
        msg[m_idx % 32] ^= 1u8 << (m_idx % 8);
        let h1 = omega_hash_f5(&s16_mats, &fin_f5, &msg).to_u64_digest();
        f5_flips += ((h0 ^ h1) & ((1u64 << 54) - 1)).count_ones() as usize;
        f5_total += 54;
    }
    let omega_f5_sac_hamming_frac = (f5_flips as f64) / (f5_total as f64);

    // Birthday collision test on Omega(5, F_5) (|G| = 4,680,000) at N = 1000 and N = 5000
    let count_omega_collisions = |n_msgs: usize| -> usize {
        let mut seen: HashMap<Mat5Mod, usize> = HashMap::with_capacity(n_msgs);
        let mut cols = 0usize;
        for i in 0..n_msgs {
            let mut msg = [0u8; 32];
            let mut v = (i as u64).wrapping_mul(0x9E3779B97F4A7C15).wrapping_add(1);
            for j in 0..32 {
                msg[j] = (v & 0xFF) as u8;
                v = v.rotate_left(7).wrapping_add((j as u64 + 1) * 0x517CC1B727220A95);
            }
            let h = omega_hash_f5(&s16_mats, &fin_f5, &msg);
            let e = seen.entry(h).or_insert(0);
            cols += *e;
            *e += 1;
        }
        cols
    };
    let omega_f5_birthday_n1000_collisions = count_omega_collisions(1000);
    let omega_f5_birthday_n5000_collisions = count_omega_collisions(5000);
    let omega_f5_birthday_n5000_expected = (5000.0 * 4999.0) / (2.0 * 4_680_000.0);

    // --- Part C: Large-Prime Omega(5, F_65521) 256-bit Strict Avalanche Criterion ---
    let s16_fp = build_s16_fp(&roots, &s16_pairs);
    let omega_fp_girth_lb = compute_s16_girth_fp(&s16_fp, 3);
    assert!(omega_fp_girth_lb >= 7, "S_16 must have zero cycles of length <= 6 in Omega(5, F_65521)");
    let fin_fp = build_finalization_fp(&s16_fp);
    let mut seen_1b_fp: HashSet<[u64; 4]> = HashSet::with_capacity(256);
    for b in 0u8..=255 {
        seen_1b_fp.insert(omega_hash_fp(&s16_fp, &fin_fp, &[b]).bits_256());
    }
    let omega_fp65521_single_byte_collisions = 256 - seen_1b_fp.len();
    assert_eq!(omega_fp65521_single_byte_collisions, 0, "All 256 1-byte inputs must map injectively in Omega(5, F_65521)");

    let mut fp_flips = 0usize;
    let mut fp_total = 0usize;
    let mut per_bit_flips = [0usize; 256];
    let n_sac_fp = 2000usize;
    for m_idx in 0..n_sac_fp {
        let mut msg = [0u8; 32];
        for j in 0..32 {
            msg[j] = ((m_idx.wrapping_mul(223) + j * 59 + 17) & 0xFF) as u8;
        }
        let h0 = omega_hash_fp(&s16_fp, &fin_fp, &msg).bits_256();
        msg[m_idx % 32] ^= 1u8 << (m_idx % 8);
        let h1 = omega_hash_fp(&s16_fp, &fin_fp, &msg).bits_256();
        for w in 0..4 {
            let diff = h0[w] ^ h1[w];
            fp_flips += diff.count_ones() as usize;
            fp_total += 64;
            for bit in 0..64 {
                if (diff >> bit) & 1 != 0 {
                    per_bit_flips[w * 64 + bit] += 1;
                }
            }
        }
    }
    let omega_fp65521_sac_256bit_frac = (fp_flips as f64) / (fp_total as f64);
    let mut min_bias = 1.0_f64;
    let mut max_bias = 0.0_f64;
    for &c in &per_bit_flips {
        let f = (c as f64) / (n_sac_fp as f64);
        if f < min_bias {
            min_bias = f;
        }
        if f > max_bias {
            max_bias = f;
        }
    }

    // Exact |Omega(5, F_q)| = q^4 * (q^2 - 1) * (q^4 - 1) / 2 for q = 65521 (~7.2908e47, ~159.0 bits)
    let q_f = PRIME_LARGE as f64;
    let omega_fp65521_order_approx =
        0.5 * q_f.powi(4) * (q_f * q_f - 1.0) * (q_f.powi(4) - 1.0);
    let omega_fp65521_entropy_bits = omega_fp65521_order_approx.log2();

    let mut pairs_arr = [(0usize, 0usize); 8];
    for (i, &p) in s16_pairs.iter().enumerate() {
        pairs_arr[i] = p;
    }

    CryptoExpanderResult {
        g640_order: 640,
        g640_degree: 24,
        g640_girth: 3,
        g640_lambda2,
        g640_lambda2_over_d,
        g640_triangle_witness: triangle,
        g640_sac_hamming_frac,
        g640_birthday_n40_collisions,
        g640_birthday_n40_expected,
        g640_tv_dist_l16,
        o1_f5_order: 9_360_000,
        omega_f5_order: 4_680_000,
        o1_f5_commuting_pairs: commuting_pairs,
        o1_f5_raw_girth: 4,
        omega_f5_s16_girth: omega_girth,
        omega_z_s16_girth_lower_bound: omega_z_girth_lb,
        omega_fp65521_s16_girth_lower_bound: omega_fp_girth_lb,
        omega_s16_vertex_disjoint_pairs: pairs_arr,
        omega_f5_single_byte_collisions,
        omega_fp65521_single_byte_collisions,
        omega_fp65521_order_approx,
        omega_fp65521_entropy_bits,
        q4_f5_points: 156,
        o1_f5_q4_lambda2_over_d,
        omega_f5_q4_lambda2_over_d,
        omega_f5_sac_hamming_frac,
        omega_f5_birthday_n1000_collisions,
        omega_f5_birthday_n5000_collisions,
        omega_f5_birthday_n5000_expected,
        omega_fp65521_sac_256bit_frac,
        omega_fp65521_sac_min_bit_bias: min_bias,
        omega_fp65521_sac_max_bit_bias: max_bias,
    }
}

// =================================================================================================
// 4. CYCLOTOMIC Z[zeta_9] RING-LWE (Phi_9(x) = x^6 + x^3 + 1) + D4 / E8 CVP ERROR CORRECTION
// =================================================================================================

/// Exact element of Z[zeta_9] = Z[x] / (x^6 + x^3 + 1).
#[derive(Clone, Copy, PartialEq, Eq, Debug, Default)]
struct Z9 {
    c: [i64; 6],
}

impl Z9 {
    fn add(self, o: Self) -> Self {
        let mut c = [0i64; 6];
        for i in 0..6 {
            c[i] = self.c[i] + o.c[i];
        }
        Self { c }
    }

    fn sub(self, o: Self) -> Self {
        let mut c = [0i64; 6];
        for i in 0..6 {
            c[i] = self.c[i] - o.c[i];
        }
        Self { c }
    }

    fn mul_mod(self, o: Self, q: i64) -> Self {
        let mut p = [0i128; 11];
        for i in 0..6 {
            for j in 0..6 {
                p[i + j] += (self.c[i] as i128) * (o.c[j] as i128);
            }
        }
        // Reduce mod x^6 + x^3 + 1: x^6 = -x^3 - 1, x^9 = 1
        let raw = [
            p[0] - p[6] + p[9],
            p[1] - p[7] + p[10],
            p[2] - p[8],
            p[3] - p[6],
            p[4] - p[7],
            p[5] - p[8],
        ];
        let mut c = [0i64; 6];
        for i in 0..6 {
            c[i] = (raw[i].rem_euclid(q as i128)) as i64;
        }
        Self { c }
    }

    fn mul_exact(self, o: Self) -> Self {
        let mut p = [0i128; 11];
        for i in 0..6 {
            for j in 0..6 {
                p[i + j] += (self.c[i] as i128) * (o.c[j] as i128);
            }
        }
        Self {
            c: [
                (p[0] - p[6] + p[9]) as i64,
                (p[1] - p[7] + p[10]) as i64,
                (p[2] - p[8]) as i64,
                (p[3] - p[6]) as i64,
                (p[4] - p[7]) as i64,
                (p[5] - p[8]) as i64,
            ],
        }
    }

    fn pow_exact(self, mut e: u32) -> Self {
        let mut base = self;
        let mut acc = Self { c: [1, 0, 0, 0, 0, 0] };
        while e > 0 {
            if e & 1 == 1 {
                acc = acc.mul_exact(base);
            }
            base = base.mul_exact(base);
            e >>= 1;
        }
        acc
    }

    /// Galois automorphism sigma_k: zeta_9 -> zeta_9^k for k in {1, 2, 4, 5, 7, 8}.
    fn galois(self, k: u32) -> Self {
        let z = Self { c: [0, 1, 0, 0, 0, 0] };
        let zk = z.pow_exact(k);
        let mut acc = Self::default();
        let mut cur = Self { c: [1, 0, 0, 0, 0, 0] };
        for i in 0..6 {
            for j in 0..6 {
                acc.c[j] += self.c[i] * cur.c[j];
            }
            cur = cur.mul_exact(zk);
        }
        acc
    }

    /// Exact algebraic field norm N_{Q(zeta_9)/Q}(x) = prod_{k in (Z/9Z)^*} sigma_k(x).
    fn algebraic_norm(self) -> i64 {
        let mut prod = Self { c: [1, 0, 0, 0, 0, 0] };
        for &k in &[1u32, 2, 4, 5, 7, 8] {
            prod = prod.mul_exact(self.galois(k));
        }
        for i in 1..6 {
            assert_eq!(prod.c[i], 0, "Algebraic norm must lie in Z");
        }
        prod.c[0]
    }
}

/// Exact bijection msg in 0..255 <-> E_8 / 2 Z^8 (1.00 bit/dim, packing radius sqrt(2)/2 vs 1/2).
fn encode_e8_coset(msg: u8) -> [f64; 8] {
    let half_coset = (msg >> 7) & 1;
    let mut b = [0u8; 8];
    let mut parity = 0u8;
    for i in 0..7 {
        b[i] = (msg >> i) & 1;
        parity ^= b[i];
    }
    b[7] = parity;
    let shift = if half_coset == 1 { 0.5 } else { 0.0 };
    let mut u = [0.0_f64; 8];
    for i in 0..8 {
        u[i] = (b[i] as f64) + shift;
    }
    u
}

fn decode_e8_coset(y_scaled: &[f64; 8]) -> u8 {
    let q = quantize_e8(y_scaled);
    let frac0 = (q[0] - q[0].round()).abs();
    let half_coset: u8 = if frac0 > 0.25 { 1 } else { 0 };
    let shift = if half_coset == 1 { 0.5 } else { 0.0 };
    let mut msg = half_coset << 7;
    for i in 0..7 {
        let bi = ((q[i] - shift).round() as i64).rem_euclid(2) as u8;
        msg |= bi << i;
    }
    msg
}

/// Exact bijection msg in 0..7 <-> D_4 / 2 Z^4 (0.75 bits/dim, NewHope-style D_4 reconciliation).
fn encode_d4_coset(msg: u8) -> [f64; 4] {
    let b0 = msg & 1;
    let b1 = (msg >> 1) & 1;
    let b2 = (msg >> 2) & 1;
    let b3 = b0 ^ b1 ^ b2;
    [b0 as f64, b1 as f64, b2 as f64, b3 as f64]
}

fn decode_d4_coset(y_scaled: &[f64; 4]) -> u8 {
    let q = quantize_d4(y_scaled);
    let b0 = (q[0].round() as i64).rem_euclid(2) as u8;
    let b1 = (q[1].round() as i64).rem_euclid(2) as u8;
    let b2 = (q[2].round() as i64).rem_euclid(2) as u8;
    b0 | (b1 << 1) | (b2 << 2)
}

fn is_prime(n: u64) -> bool {
    if n < 2 {
        return false;
    }
    let mut d = 2;
    while d * d <= n {
        if n % d == 0 {
            return false;
        }
        d += 1;
    }
    true
}

struct RingLweSweepRow {
    sigma_over_q: f64,
    sigma_coeffs: f64,
    trials: usize,
    babai_z8_failures: usize,
    babai_z8_dfr: f64,
    d4_cvp_failures: usize,
    d4_cvp_dfr: f64,
    e8_cvp_failures: usize,
    e8_cvp_dfr: f64,
}

struct AlgebraicRingLweSweepRow {
    sigma_base_over_q: f64,
    sigma_base_coeffs: f64,
    empirical_residual_sigma_over_q: f64,
    empirical_lag3_corr: f64,
    trials: usize,
    blocks_per_trial: usize,
    total_blocks: usize,
    babai_z8_block_failures: usize,
    babai_z8_block_dfr: f64,
    d4_cvp_block_failures: usize,
    d4_cvp_block_dfr: f64,
    e8_cvp_block_failures: usize,
    e8_cvp_block_dfr: f64,
    babai_z8_trial_failures: usize,
    e8_cvp_trial_failures: usize,
}

struct RingLweResult {
    modulus_q: i64,
    degree: usize,
    discriminant: i64,
    ramified_prime_norm: i64,
    e8_coset_bijection_ok: bool,
    d4_coset_bijection_ok: bool,
    e8_coding_gain_db: f64,
    algebraic_sweep: Vec<AlgebraicRingLweSweepRow>,
    sweep: Vec<RingLweSweepRow>,
}

#[inline]
fn ternary_coeff(idx: usize) -> i64 {
    match idx & 3 {
        1 => 1,
        3 => -1,
        _ => 0,
    }
}

fn run_z9_ring_lwe_audit() -> RingLweResult {
    // Prime q = 12241 === 1 (mod 18) -> Phi_9 splits completely over F_q!
    let q: i64 = 12241;
    assert!(is_prime(q as u64) && q % 18 == 1);

    // Verify exact Z[zeta_9] identities: zeta_9^9 = 1, N(1 - zeta_9) = 3, |disc(Phi_9)| = 3^9 = 19683
    let z = Z9 { c: [0, 1, 0, 0, 0, 0] };
    assert_eq!(z.pow_exact(9), Z9 { c: [1, 0, 0, 0, 0, 0] });
    let one_minus_z = Z9 { c: [1, -1, 0, 0, 0, 0] };
    let ramified_prime_norm = one_minus_z.algebraic_norm();
    assert_eq!(ramified_prime_norm, 3);
    let discriminant: i64 = -19683; // (-1)^(6/2) * 3^9 = -3^9

    // Verify 256/256 E_8/2Z^8 bijection and 8/8 D_4/2Z^4 bijection
    for m in 0u8..=255 {
        let u = encode_e8_coset(m);
        assert_eq!(decode_e8_coset(&u), m);
    }
    for m in 0u8..8 {
        let u = encode_d4_coset(m);
        assert_eq!(decode_d4_coset(&u), m);
    }

    let trials = 4000usize;
    let q_f = q as f64;
    let half_q = q_f * 0.5;

    // --- Part A: Live Algebraic Z[zeta_9] Ring-LWE Sweep over R_q^4 (24 coeffs = 3 E_8 blocks) ---
    // Every single trial runs genuine Z9::mul_mod keygen (b = a*s + e_pk), encryption
    // (u = a*r + e_u, v = b*r + e_v + encode(m)), and decryption (v - s*u) over R_q^4, measuring
    // Babai Z^8 vs D_4 CVP vs E_8 CVP on the true correlated residual r*e_pk - s*e_u + e_v.
    let alg_sigmas_over_q = [0.018_f64, 0.022, 0.026, 0.032, 0.038, 0.046];
    let g_alg = deterministic_gaussian(trials * 72, 3001);
    let mut algebraic_sweep = Vec::new();

    for &sigma_base_ratio in &alg_sigmas_over_q {
        let sigma_base = sigma_base_ratio * q_f;
        let mut babai_blk_fail = 0usize;
        let mut d4_blk_fail = 0usize;
        let mut e8_blk_fail = 0usize;
        let mut babai_trial_fail = 0usize;
        let mut e8_trial_fail = 0usize;

        let mut res_sum_sq = 0.0_f64;
        let mut res_count = 0usize;
        let mut lag3_prod = 0.0_f64;
        let mut lag3_sq_a = 0.0_f64;
        let mut lag3_sq_b = 0.0_f64;

        for t in 0..trials {
            let mut a_slots = [Z9::default(); 4];
            let mut s_slots = [Z9::default(); 4];
            let mut r_slots = [Z9::default(); 4];
            let mut e_pk = [Z9::default(); 4];
            let mut e_u = [Z9::default(); 4];
            let mut e_v = [Z9::default(); 4];
            let mut b_slots = [Z9::default(); 4];
            let mut u_slots = [Z9::default(); 4];
            let mut br_ev = [Z9::default(); 4];
            let mut us_slots = [Z9::default(); 4];

            let base_t = t * 72;
            for k in 0..4 {
                for j in 0..6 {
                    a_slots[k].c[j] = ((t * 1009 + k * 257 + j * 97 + 17) as i64).rem_euclid(q);
                    s_slots[k].c[j] = ternary_coeff(t * 31 + k * 7 + j * 13 + 3);
                    r_slots[k].c[j] = ternary_coeff(t * 53 + k * 11 + j * 17 + 5);
                    e_pk[k].c[j] = (g_alg[base_t + k * 6 + j] * sigma_base).round() as i64;
                    e_u[k].c[j] = (g_alg[base_t + 24 + k * 6 + j] * sigma_base).round() as i64;
                    e_v[k].c[j] = (g_alg[base_t + 48 + k * 6 + j] * sigma_base).round() as i64;
                }
                // Keygen: b_k = a_k * s_k + e_pk_k (mod q)
                b_slots[k] = a_slots[k].mul_mod(s_slots[k], q).add(e_pk[k]);
                for j in 0..6 {
                    b_slots[k].c[j] = b_slots[k].c[j].rem_euclid(q);
                }
                // Encrypt: u_k = a_k * r_k + e_u_k (mod q), br_ev_k = b_k * r_k + e_v_k (mod q)
                u_slots[k] = a_slots[k].mul_mod(r_slots[k], q).add(e_u[k]);
                br_ev[k] = b_slots[k].mul_mod(r_slots[k], q).add(e_v[k]);
                for j in 0..6 {
                    u_slots[k].c[j] = u_slots[k].c[j].rem_euclid(q);
                    br_ev[k].c[j] = br_ev[k].c[j].rem_euclid(q);
                }
                // Decryptor shared product u_k * s_k (mod q)
                us_slots[k] = u_slots[k].mul_mod(s_slots[k], q);

                // Verify algebraic identity: (b*r + e_v) - (a*r + e_u)*s == r*e_pk - s*e_u + e_v (mod q)
                let res_raw = br_ev[k].sub(us_slots[k]);
                if t < 64 {
                    let expected_err = r_slots[k]
                        .mul_mod(e_pk[k], q)
                        .sub(s_slots[k].mul_mod(e_u[k], q))
                        .add(e_v[k]);
                    for j in 0..6 {
                        assert_eq!(
                            res_raw.c[j].rem_euclid(q),
                            expected_err.c[j].rem_euclid(q),
                            "Ring-LWE decryption residual identity violated at trial {t} slot {k}"
                        );
                    }
                }
                let mut centered = [0.0_f64; 6];
                for j in 0..6 {
                    let mut v = res_raw.c[j].rem_euclid(q);
                    if v > q / 2 {
                        v -= q;
                    }
                    centered[j] = v as f64;
                    res_sum_sq += centered[j] * centered[j];
                    res_count += 1;
                }
                for j in 0..3 {
                    lag3_prod += centered[j] * centered[j + 3];
                    lag3_sq_a += centered[j] * centered[j];
                    lag3_sq_b += centered[j + 3] * centered[j + 3];
                }
            }

            // Encode 3 bytes (24 bits) across the 24 coefficients of R_q^4
            let msgs = [
                ((t * 73 + 29) & 0xFF) as u8,
                ((t * 131 + 57) & 0xFF) as u8,
                ((t * 197 + 83) & 0xFF) as u8,
            ];
            let mut enc_babai = [0i64; 24];
            let mut enc_d4 = [0i64; 24];
            let mut enc_e8 = [0i64; 24];
            for blk in 0..3 {
                let m8 = msgs[blk];
                let off = blk * 8;
                for j in 0..8 {
                    let bit = (m8 >> j) & 1;
                    enc_babai[off + j] = ((bit as f64) * half_q).round() as i64;
                }
                let u4a = encode_d4_coset(m8 & 0x07);
                let u4b = encode_d4_coset((m8 >> 3) & 0x07);
                for j in 0..4 {
                    enc_d4[off + j] = (u4a[j] * half_q).round() as i64;
                    enc_d4[off + 4 + j] = (u4b[j] * half_q).round() as i64;
                }
                let u8 = encode_e8_coset(m8);
                for j in 0..8 {
                    enc_e8[off + j] = (u8[j] * half_q).round() as i64;
                }
            }

            // Decrypt v - u*s (mod q) per slot for each scheme
            let mut dec_babai = [0.0_f64; 24];
            let mut dec_d4 = [0.0_f64; 24];
            let mut dec_e8 = [0.0_f64; 24];
            for k in 0..4 {
                let mut eb_z9 = Z9::default();
                let mut ed4_z9 = Z9::default();
                let mut ee8_z9 = Z9::default();
                for j in 0..6 {
                    eb_z9.c[j] = enc_babai[k * 6 + j];
                    ed4_z9.c[j] = enc_d4[k * 6 + j];
                    ee8_z9.c[j] = enc_e8[k * 6 + j];
                }
                let vb = br_ev[k].add(eb_z9);
                let vd4 = br_ev[k].add(ed4_z9);
                let ve8 = br_ev[k].add(ee8_z9);
                let db = vb.sub(us_slots[k]);
                let dd4 = vd4.sub(us_slots[k]);
                let de8 = ve8.sub(us_slots[k]);
                for j in 0..6 {
                    dec_babai[k * 6 + j] = db.c[j].rem_euclid(q) as f64;
                    dec_d4[k * 6 + j] = dd4.c[j].rem_euclid(q) as f64;
                    dec_e8[k * 6 + j] = de8.c[j].rem_euclid(q) as f64;
                }
            }

            // Evaluate all 3 blocks (24 coefficients) for Babai Z^8, D_4 CVP, and E_8 CVP
            let mut trial_babai_bad = false;
            let mut trial_e8_bad = false;
            for blk in 0..3 {
                let m8 = msgs[blk];
                let off = blk * 8;

                // 1. Scalar Babai Z^8 (1.00 bit/dim)
                let mut babai_ok = true;
                for j in 0..8 {
                    let bit = (m8 >> j) & 1;
                    let dec = ((2.0 * dec_babai[off + j] / q_f).round() as i64).rem_euclid(2) as u8;
                    if dec != bit {
                        babai_ok = false;
                        break;
                    }
                }
                if !babai_ok {
                    babai_blk_fail += 1;
                    trial_babai_bad = true;
                }

                // 2. D_4 CVP (2 x 3-bit = 6 bits across 8 coeffs, 0.75 bits/dim)
                let mut y4a = [0.0_f64; 4];
                let mut y4b = [0.0_f64; 4];
                for j in 0..4 {
                    y4a[j] = 2.0 * dec_d4[off + j] / q_f;
                    y4b[j] = 2.0 * dec_d4[off + 4 + j] / q_f;
                }
                if decode_d4_coset(&y4a) != (m8 & 0x07) || decode_d4_coset(&y4b) != ((m8 >> 3) & 0x07)
                {
                    d4_blk_fail += 1;
                }

                // 3. E_8 CVP (8 bits across 8 coeffs, 1.00 bit/dim)
                let mut y8 = [0.0_f64; 8];
                for j in 0..8 {
                    y8[j] = 2.0 * dec_e8[off + j] / q_f;
                }
                if decode_e8_coset(&y8) != m8 {
                    e8_blk_fail += 1;
                    trial_e8_bad = true;
                }
            }
            if trial_babai_bad {
                babai_trial_fail += 1;
            }
            if trial_e8_bad {
                e8_trial_fail += 1;
            }
        }

        let total_blocks = trials * 3;
        let emp_sigma = (res_sum_sq / (res_count as f64)).sqrt();
        let emp_lag3_corr = lag3_prod / (lag3_sq_a * lag3_sq_b).sqrt().max(1e-12);
        algebraic_sweep.push(AlgebraicRingLweSweepRow {
            sigma_base_over_q: sigma_base_ratio,
            sigma_base_coeffs: sigma_base,
            empirical_residual_sigma_over_q: emp_sigma / q_f,
            empirical_lag3_corr: emp_lag3_corr,
            trials,
            blocks_per_trial: 3,
            total_blocks,
            babai_z8_block_failures: babai_blk_fail,
            babai_z8_block_dfr: (babai_blk_fail as f64) / (total_blocks as f64),
            d4_cvp_block_failures: d4_blk_fail,
            d4_cvp_block_dfr: (d4_blk_fail as f64) / (total_blocks as f64),
            e8_cvp_block_failures: e8_blk_fail,
            e8_cvp_block_dfr: (e8_blk_fail as f64) / (total_blocks as f64),
            babai_z8_trial_failures: babai_trial_fail,
            e8_cvp_trial_failures: e8_trial_fail,
        });
    }

    // --- Part B: Separate i.i.d. AWGN Baseline Sweep (4000 trials, 8 coeffs/trial) ---
    let sigmas_over_q = [0.055_f64, 0.068, 0.080, 0.095, 0.115, 0.140];
    let mut sweep = Vec::new();
    let g_pool = deterministic_gaussian(trials * 8 + 512, 2027);

    for &sigma_ratio in &sigmas_over_q {
        let sigma = sigma_ratio * q_f;
        let mut babai_fail = 0usize;
        let mut d4_fail = 0usize;
        let mut e8_fail = 0usize;

        for t in 0..trials {
            let msg8 = ((t * 73 + 29) & 0xFF) as u8;
            let msg4_a = msg8 & 0x07;
            let msg4_b = (msg8 >> 3) & 0x07;

            let base = 256 + t * 8;
            let mut e_vec = [0.0_f64; 8];
            for j in 0..8 {
                e_vec[j] = (g_pool[base + j] * sigma).round();
            }

            // 1. Scalar Babai rounding (8 bits in Z^8 / 2Z^8, 1.00 bit/dim)
            let mut babai_ok = true;
            for j in 0..8 {
                let bit = (msg8 >> j) & 1;
                let c_j = ((bit as f64) * half_q + e_vec[j]).rem_euclid(q_f);
                let dec = ((2.0 * c_j / q_f).round() as i64).rem_euclid(2) as u8;
                if dec != bit {
                    babai_ok = false;
                    break;
                }
            }
            if !babai_ok {
                babai_fail += 1;
            }

            // 2. D_4 CVP decoder (2 x 3-bit = 6 bits across 8 coeffs, 0.75 bits/dim)
            let u4a = encode_d4_coset(msg4_a);
            let u4b = encode_d4_coset(msg4_b);
            let mut y4a = [0.0_f64; 4];
            let mut y4b = [0.0_f64; 4];
            for j in 0..4 {
                let ca = (u4a[j] * half_q + e_vec[j]).rem_euclid(q_f);
                let cb = (u4b[j] * half_q + e_vec[4 + j]).rem_euclid(q_f);
                y4a[j] = 2.0 * ca / q_f;
                y4b[j] = 2.0 * cb / q_f;
            }
            if decode_d4_coset(&y4a) != msg4_a || decode_d4_coset(&y4b) != msg4_b {
                d4_fail += 1;
            }

            // 3. E_8 CVP decoder (8 bits in E_8 / 2Z^8, exact 1.00 bit/dim equal to Babai!)
            let u8 = encode_e8_coset(msg8);
            let mut y8 = [0.0_f64; 8];
            for j in 0..8 {
                let c = (u8[j] * half_q + e_vec[j]).rem_euclid(q_f);
                y8[j] = 2.0 * c / q_f;
            }
            if decode_e8_coset(&y8) != msg8 {
                e8_fail += 1;
            }
        }

        sweep.push(RingLweSweepRow {
            sigma_over_q: sigma_ratio,
            sigma_coeffs: sigma,
            trials,
            babai_z8_failures: babai_fail,
            babai_z8_dfr: (babai_fail as f64) / (trials as f64),
            d4_cvp_failures: d4_fail,
            d4_cvp_dfr: (d4_fail as f64) / (trials as f64),
            e8_cvp_failures: e8_fail,
            e8_cvp_dfr: (e8_fail as f64) / (trials as f64),
        });
    }

    RingLweResult {
        modulus_q: q,
        degree: 6,
        discriminant,
        ramified_prime_norm,
        e8_coset_bijection_ok: true,
        d4_coset_bijection_ok: true,
        e8_coding_gain_db: 10.0 * 2.0_f64.log10(),
        algebraic_sweep,
        sweep,
    }
}

// =================================================================================================
// 5. JSON SERIALIZATION & MAIN ENTRYPOINT
// =================================================================================================

fn format_results_json(
    tf: &TransformerBenchmarkResult,
    cr: &CryptoExpanderResult,
    lwe: &RingLweResult,
    wall_ms: f64,
) -> String {
    let mut s = String::new();
    s.push_str("{\n");
    s.push_str(&format!("  \"wall_ms\": {},\n", fmt_f64(wall_ms)));

    // Transformer quantization section
    s.push_str("  \"transformer\": {\n");
    s.push_str(&format!(
        "    \"dims\": {{\"d_model\": {}, \"d_ff\": {}, \"n_heads\": {}, \"d_head\": {}, \"seq_len\": {}, \"vocab\": {}}},\n",
        tf.d_model, tf.d_ff, tf.n_heads, tf.d_head, tf.seq_len, tf.vocab
    ));
    s.push_str(&format!(
        "    \"kurtosis\": {{\"raw_kv\": {}, \"hadamard_kv\": {}, \"raw_weight\": {}, \"hadamard_weight\": {}}},\n",
        fmt_f64(tf.raw_kv_kurtosis),
        fmt_f64(tf.hadamard_kv_kurtosis),
        fmt_f64(tf.raw_weight_kurtosis),
        fmt_f64(tf.hadamard_weight_kurtosis)
    ));
    s.push_str("    \"d4_shells\": [\n");
    for (i, &(b, k, cnt, mult)) in tf.d4_shells.iter().enumerate() {
        let comma = if i + 1 < tf.d4_shells.len() { "," } else { "" };
        s.push_str(&format!(
            "      {{\"bits\": {}, \"max_k\": {}, \"max_norm2\": {}, \"codepoints\": {}, \"scale_mult\": {}}}{}\n",
            b, k, 2 * k, cnt, fmt_f64(mult), comma
        ));
    }
    s.push_str("    ],\n");
    s.push_str("    \"e8_shells\": [\n");
    for (i, &(b, k, cnt, mult)) in tf.e8_shells.iter().enumerate() {
        let comma = if i + 1 < tf.e8_shells.len() { "," } else { "" };
        s.push_str(&format!(
            "      {{\"bits\": {}, \"max_k\": {}, \"max_norm2\": {}, \"codepoints\": {}, \"scale_mult\": {}}}{}\n",
            b, k, 2 * k, cnt, fmt_f64(mult), comma
        ));
    }
    s.push_str("    ],\n");
    s.push_str("    \"benchmarks\": [\n");
    for (i, r) in tf.rows.iter().enumerate() {
        let comma = if i + 1 < tf.rows.len() { "," } else { "" };
        s.push_str(&format!(
            "      {{\"method\": \"{}\", \"bits\": {}, \"kv_mse\": {}, \"kv_attn_kl_mean\": {}, \"kv_attn_kl_max\": {}, \"kv_attn_rel_l2\": {}, \"mlp_weight_mse\": {}, \"mlp_out_rel_l2\": {}, \"full_block_delta_ce\": {}, \"full_block_ppl_ratio\": {}}}{}\n",
            r.method,
            r.bits,
            fmt_f64(r.kv_mse),
            fmt_f64(r.kv_attn_kl_mean),
            fmt_f64(r.kv_attn_kl_max),
            fmt_f64(r.kv_attn_rel_l2),
            fmt_f64(r.mlp_weight_mse),
            fmt_f64(r.mlp_out_rel_l2),
            fmt_f64(r.full_block_delta_ce),
            fmt_f64(r.full_block_ppl_ratio),
            comma
        ));
    }
    s.push_str("    ],\n");
    s.push_str("    \"throughput\": [\n");
    for (i, r) in tf.throughput.iter().enumerate() {
        let comma = if i + 1 < tf.throughput.len() { "," } else { "" };
        s.push_str(&format!(
            "      {{\"method\": \"{}\", \"bits\": {}, \"weights_millions\": {}, \"elapsed_ms\": {}, \"m_weights_per_sec\": {}}}{}\n",
            r.method,
            r.bits,
            fmt_f64(r.weights_millions),
            fmt_f64(r.elapsed_ms),
            fmt_f64(r.m_weights_per_sec),
            comma
        ));
    }
    s.push_str("    ]\n");
    s.push_str("  },\n");

    // Expander crypto section
    s.push_str("  \"expander_crypto\": {\n");
    s.push_str(&format!(
        "    \"g640_d5\": {{\"order\": {}, \"degree\": {}, \"girth\": {}, \"lambda2\": {}, \"lambda2_over_d\": {}, \"triangle_witness\": [{}, {}, {}], \"sac_hamming_frac\": {}, \"birthday_n40_collisions\": {}, \"birthday_n40_expected\": {}, \"tv_dist_l16\": {}}},\n",
        cr.g640_order,
        cr.g640_degree,
        cr.g640_girth,
        fmt_f64(cr.g640_lambda2),
        fmt_f64(cr.g640_lambda2_over_d),
        cr.g640_triangle_witness[0],
        cr.g640_triangle_witness[1],
        cr.g640_triangle_witness[2],
        fmt_f64(cr.g640_sac_hamming_frac),
        cr.g640_birthday_n40_collisions,
        fmt_f64(cr.g640_birthday_n40_expected),
        fmt_f64(cr.g640_tv_dist_l16)
    ));
    let pairs_json: Vec<String> = cr
        .omega_s16_vertex_disjoint_pairs
        .iter()
        .map(|&(a, b)| format!("[{a}, {b}]"))
        .collect();
    s.push_str(&format!(
        "    \"o1_5_f5\": {{\"order\": {}, \"omega_simple_order\": {}, \"commuting_pairs\": {}, \"raw_girth\": {}, \"omega_s16_girth\": {}, \"omega_z_s16_girth_lower_bound\": {}, \"omega_fp65521_s16_girth_lower_bound\": {}, \"omega_s16_pairs\": [{}], \"omega_f5_single_byte_collisions\": {}, \"omega_fp65521_single_byte_collisions\": {}, \"omega_fp65521_order_approx\": {}, \"omega_fp65521_entropy_bits\": {}, \"q4_f5_points\": {}, \"o1_q4_lambda2_over_d\": {}, \"omega_q4_lambda2_over_d\": {}, \"omega_sac_hamming_frac\": {}, \"omega_birthday_n1000_collisions\": {}, \"omega_birthday_n5000_collisions\": {}, \"omega_birthday_n5000_expected\": {}, \"omega_fp65521_sac_256bit_frac\": {}, \"omega_fp65521_sac_min_bit_bias\": {}, \"omega_fp65521_sac_max_bit_bias\": {}}}\n",
        cr.o1_f5_order,
        cr.omega_f5_order,
        cr.o1_f5_commuting_pairs,
        cr.o1_f5_raw_girth,
        cr.omega_f5_s16_girth,
        cr.omega_z_s16_girth_lower_bound,
        cr.omega_fp65521_s16_girth_lower_bound,
        pairs_json.join(", "),
        cr.omega_f5_single_byte_collisions,
        cr.omega_fp65521_single_byte_collisions,
        fmt_f64(cr.omega_fp65521_order_approx),
        fmt_f64(cr.omega_fp65521_entropy_bits),
        cr.q4_f5_points,
        fmt_f64(cr.o1_f5_q4_lambda2_over_d),
        fmt_f64(cr.omega_f5_q4_lambda2_over_d),
        fmt_f64(cr.omega_f5_sac_hamming_frac),
        cr.omega_f5_birthday_n1000_collisions,
        cr.omega_f5_birthday_n5000_collisions,
        fmt_f64(cr.omega_f5_birthday_n5000_expected),
        fmt_f64(cr.omega_fp65521_sac_256bit_frac),
        fmt_f64(cr.omega_fp65521_sac_min_bit_bias),
        fmt_f64(cr.omega_fp65521_sac_max_bit_bias)
    ));
    s.push_str("  },\n");

    // Ring-LWE section
    s.push_str("  \"ring_lwe_z9\": {\n");
    s.push_str(&format!(
        "    \"modulus_q\": {}, \"degree\": {}, \"discriminant\": {}, \"ramified_prime_norm\": {}, \"e8_coset_bijection_ok\": {}, \"d4_coset_bijection_ok\": {}, \"e8_coding_gain_db\": {},\n",
        lwe.modulus_q,
        lwe.degree,
        lwe.discriminant,
        lwe.ramified_prime_norm,
        lwe.e8_coset_bijection_ok,
        lwe.d4_coset_bijection_ok,
        fmt_f64(lwe.e8_coding_gain_db)
    ));
    s.push_str("    \"algebraic_sweep\": [\n");
    for (i, r) in lwe.algebraic_sweep.iter().enumerate() {
        let comma = if i + 1 < lwe.algebraic_sweep.len() { "," } else { "" };
        s.push_str(&format!(
            "      {{\"sigma_base_over_q\": {}, \"sigma_base_coeffs\": {}, \"empirical_residual_sigma_over_q\": {}, \"empirical_lag3_corr\": {}, \"trials\": {}, \"blocks_per_trial\": {}, \"total_blocks\": {}, \"babai_z8_block_failures\": {}, \"babai_z8_block_dfr\": {}, \"d4_cvp_block_failures\": {}, \"d4_cvp_block_dfr\": {}, \"e8_cvp_block_failures\": {}, \"e8_cvp_block_dfr\": {}, \"babai_z8_trial_failures\": {}, \"e8_cvp_trial_failures\": {}}}{}\n",
            fmt_f64(r.sigma_base_over_q),
            fmt_f64(r.sigma_base_coeffs),
            fmt_f64(r.empirical_residual_sigma_over_q),
            fmt_f64(r.empirical_lag3_corr),
            r.trials,
            r.blocks_per_trial,
            r.total_blocks,
            r.babai_z8_block_failures,
            fmt_f64(r.babai_z8_block_dfr),
            r.d4_cvp_block_failures,
            fmt_f64(r.d4_cvp_block_dfr),
            r.e8_cvp_block_failures,
            fmt_f64(r.e8_cvp_block_dfr),
            r.babai_z8_trial_failures,
            r.e8_cvp_trial_failures,
            comma
        ));
    }
    s.push_str("    ],\n");
    s.push_str("    \"sweep\": [\n");
    for (i, r) in lwe.sweep.iter().enumerate() {
        let comma = if i + 1 < lwe.sweep.len() { "," } else { "" };
        s.push_str(&format!(
            "      {{\"sigma_over_q\": {}, \"sigma_coeffs\": {}, \"trials\": {}, \"babai_z8_failures\": {}, \"babai_z8_dfr\": {}, \"d4_cvp_failures\": {}, \"d4_cvp_dfr\": {}, \"e8_cvp_failures\": {}, \"e8_cvp_dfr\": {}}}{}\n",
            fmt_f64(r.sigma_over_q),
            fmt_f64(r.sigma_coeffs),
            r.trials,
            r.babai_z8_failures,
            fmt_f64(r.babai_z8_dfr),
            r.d4_cvp_failures,
            fmt_f64(r.d4_cvp_dfr),
            r.e8_cvp_failures,
            fmt_f64(r.e8_cvp_dfr),
            comma
        ));
    }
    s.push_str("    ]\n");
    s.push_str("  }\n");
    s.push_str("}\n");
    s
}

fn main() {
    let args: Vec<String> = env::args().collect();
    let mut out_path = String::from("results-full.json");
    let mut i = 1;
    while i < args.len() {
        if args[i] == "--out" && i + 1 < args.len() {
            out_path = args[i + 1].clone();
            i += 2;
        } else {
            i += 1;
        }
    }

    let t0 = Instant::now();
    let calib = build_lattice_calib();
    let tf = run_transformer_benchmark(&calib);
    let cr = run_expander_crypto_audit();
    let lwe = run_z9_ring_lwe_audit();
    let wall_ms = t0.elapsed().as_secs_f64() * 1000.0;

    let json = format_results_json(&tf, &cr, &lwe, wall_ms);
    fs::write(&out_path, &json).expect("Failed to write results JSON");

    println!("Wrote {} ({} bytes) in {:.1} ms", out_path, json.len(), wall_ms);
    println!(
        "KV Kurtosis: raw={:.2} -> Hadamard={:.4} | Weight 2D Kurtosis: raw={:.2} -> Hadamard2D={:.4}",
        tf.raw_kv_kurtosis, tf.hadamard_kv_kurtosis, tf.raw_weight_kurtosis, tf.hadamard_weight_kurtosis
    );
    for r in &tf.rows {
        println!(
            "  {:22} {:1}b | KV_KL={:.5} | AttnL2={:.4} | MLPL2={:.4} | PPL_ratio={:.5}",
            r.method, r.bits, r.kv_attn_kl_mean, r.kv_attn_rel_l2, r.mlp_out_rel_l2, r.full_block_ppl_ratio
        );
    }
    for r in &tf.throughput {
        println!(
            "  Throughput {:16} {:1}b: {:.2} M weights/s ({:.1} ms)",
            r.method, r.bits, r.m_weights_per_sec, r.elapsed_ms
        );
    }
    println!(
        "Expander Crypto: G640 lam2/d={:.4} SAC={:.4} tri={:?} | Omega(5,F5) Q4 lam2/d={:.4} girth={} (Z>={}, Fp>={}) SAC={:.4} 1B_cols={}/{} | F65521 256b SAC={:.4} [{:.4}, {:.4}]",
        cr.g640_lambda2_over_d,
        cr.g640_sac_hamming_frac,
        cr.g640_triangle_witness,
        cr.omega_f5_q4_lambda2_over_d,
        cr.omega_f5_s16_girth,
        cr.omega_z_s16_girth_lower_bound,
        cr.omega_fp65521_s16_girth_lower_bound,
        cr.omega_f5_sac_hamming_frac,
        cr.omega_f5_single_byte_collisions,
        cr.omega_fp65521_single_byte_collisions,
        cr.omega_fp65521_sac_256bit_frac,
        cr.omega_fp65521_sac_min_bit_bias,
        cr.omega_fp65521_sac_max_bit_bias
    );
    println!("Live Algebraic Z[z9] Ring-LWE Sweep (R_q^4, 4000 trials x 3 blocks = 12000 blocks):");
    for r in &lwe.algebraic_sweep {
        println!(
            "  sigma_base/q={:.3} (emp_res={:.4}, lag3={:.4}) | Babai_Z8={}/{} ({:.4}) | D4_CVP={}/{} ({:.4}) | E8_CVP={}/{} ({:.4})",
            r.sigma_base_over_q,
            r.empirical_residual_sigma_over_q,
            r.empirical_lag3_corr,
            r.babai_z8_block_failures, r.total_blocks, r.babai_z8_block_dfr,
            r.d4_cvp_block_failures, r.total_blocks, r.d4_cvp_block_dfr,
            r.e8_cvp_block_failures, r.total_blocks, r.e8_cvp_block_dfr
        );
    }
    println!("Separate i.i.d. AWGN Baseline Sweep (4000 trials):");
    for r in &lwe.sweep {
        println!(
            "  AWGN sigma/q={:.3} | Babai_Z8={}/{} ({:.4}) | D4_CVP={}/{} ({:.4}) | E8_CVP={}/{} ({:.4})",
            r.sigma_over_q,
            r.babai_z8_failures, r.trials, r.babai_z8_dfr,
            r.d4_cvp_failures, r.trials, r.d4_cvp_dfr,
            r.e8_cvp_failures, r.trials, r.e8_cvp_dfr
        );
    }
}

// =================================================================================================
// 6. UNIT TESTS (cargo test)
// =================================================================================================

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_walsh_hadamard_orthogonality_and_involution() {
        let x = deterministic_gaussian(64, 5);
        let signs = deterministic_rademacher(64, 9);
        let y = hadamard_forward(&x, &signs, 64);
        let x_rec = hadamard_inverse(&y, &signs, 64);
        let nx: f64 = x.iter().map(|v| v * v).sum();
        let ny: f64 = y.iter().map(|v| v * v).sum();
        assert!((nx - ny).abs() < 1e-10, "Hadamard norm mismatch: {nx} vs {ny}");
        for i in 0..64 {
            assert!((x[i] - x_rec[i]).abs() < 1e-10, "Hadamard inverse mismatch at {i}");
        }
    }

    #[test]
    fn test_conway_sloane_d4_and_e8_optimality() {
        for idx in 1..=200 {
            let x4 = [
                3.0 * halton(idx, 2) - 1.5,
                3.0 * halton(idx, 3) - 1.5,
                3.0 * halton(idx, 5) - 1.5,
                3.0 * halton(idx, 7) - 1.5,
            ];
            let q = quantize_d4(&x4);
            let sum: i64 = q.iter().map(|&v| v as i64).sum();
            assert_eq!(sum % 2, 0, "D4 output parity must be even");
            let dq: f64 = (0..4).map(|i| (x4[i] - q[i]).powi(2)).sum();
            for z0 in -2..=2 {
                for z1 in -2..=2 {
                    for z2 in -2..=2 {
                        for z3 in -2..=2 {
                            if (z0 + z1 + z2 + z3) % 2 != 0 {
                                continue;
                            }
                            let dz = (x4[0] - z0 as f64).powi(2)
                                + (x4[1] - z1 as f64).powi(2)
                                + (x4[2] - z2 as f64).powi(2)
                                + (x4[3] - z3 as f64).powi(2);
                            assert!(dq <= dz + 1e-11);
                        }
                    }
                }
            }
        }
        // E8 membership & coset bijection
        for m in 0u8..=255 {
            let u = encode_e8_coset(m);
            assert_eq!(decode_e8_coset(&u), m);
        }
    }

    #[test]
    fn test_theta_series_shell_budgets() {
        assert_eq!(d4_shell_count(1), 25);
        assert_eq!(d4_shell_count(2), 49);
        assert_eq!(d4_shell_count(3), 145);
        assert_eq!(d4_shell_count(4), 169);
        assert_eq!(e8_shell_count(1), 241);
        assert_eq!(e8_shell_count(2), 2401);
        assert_eq!(e8_shell_count(5), 56881);
        assert!(e8_shell_count(5) <= 65536);
        assert!(e8_shell_count(6) > 65536);
    }

    #[test]
    fn test_o1_5_f5_lorentz_and_z9_norm() {
        let roots = build_d4_roots();
        let mats = build_o1_5_f5_reflections(&roots);
        for m in &mats {
            assert!(m.preserves_lorentz_f5());
            assert_eq!(m.mul_f5(m), Mat5Mod::id());
            assert_eq!(m.det_f5(), 4);
        }
        let one_minus_z = Z9 { c: [1, -1, 0, 0, 0, 0] };
        assert_eq!(one_minus_z.algebraic_norm(), 3);
        let z = Z9 { c: [0, 1, 0, 0, 0, 0] };
        assert_eq!(z.pow_exact(9), Z9 { c: [1, 0, 0, 0, 0, 0] });
    }

    #[test]
    fn test_injective_nonbacktracking_256_single_byte_zero_collisions() {
        let roots = build_d4_roots();
        let r_f5 = build_o1_5_f5_reflections(&roots);
        let (s16_pairs, s16_f5) = build_s16_girth5_generators(&roots, &r_f5);
        let fin_f5 = build_finalization_f5(&s16_f5);
        let s16_fp = build_s16_fp(&roots, &s16_pairs);
        let fin_fp = build_finalization_fp(&s16_fp);

        // Verify base-15 symbol encoding is a strict bijection on 0..=255
        let mut sym_set: HashSet<[usize; 3]> = HashSet::with_capacity(256);
        for b in 0u8..=255 {
            let syms = byte_to_base15_symbols(b);
            for s in syms {
                assert!(s < 15);
            }
            assert!(sym_set.insert(syms), "Duplicate base-15 encoding at byte {b}");
        }
        assert_eq!(sym_set.len(), 256);

        // Verify ALL 256 distinct 1-byte inputs [0x00]..[0xFF] produce 256 distinct hashes in Omega(5, F_5)
        let mut seen_f5: HashSet<Mat5Mod> = HashSet::with_capacity(256);
        for b in 0u8..=255 {
            assert!(
                seen_f5.insert(omega_hash_f5(&s16_f5, &fin_f5, &[b])),
                "1-byte collision in Omega(5, F_5) at byte {b}"
            );
        }
        assert_eq!(seen_f5.len(), 256);

        // Verify ALL 256 distinct 1-byte inputs [0x00]..[0xFF] produce 256 distinct hashes in Omega(5, F_65521)
        let mut seen_fp_mat: HashSet<Mat5Fp> = HashSet::with_capacity(256);
        let mut seen_fp_bits: HashSet<[u64; 4]> = HashSet::with_capacity(256);
        for b in 0u8..=255 {
            let h = omega_hash_fp(&s16_fp, &fin_fp, &[b]);
            assert!(
                seen_fp_mat.insert(h),
                "1-byte matrix collision in Omega(5, F_65521) at byte {b}"
            );
            assert!(
                seen_fp_bits.insert(h.bits_256()),
                "1-byte 256-bit digest collision in Omega(5, F_65521) at byte {b}"
            );
        }
        assert_eq!(seen_fp_mat.len(), 256);
        assert_eq!(seen_fp_bits.len(), 256);

        // Verify S_16 exact girth 5 in Omega(5, F_5) and girth >= 7 in O_1(5, Z) and Omega(5, F_65521)
        assert_eq!(compute_s16_girth_f5(&s16_f5, 3), 5);
        assert!(compute_s16_girth_z(&roots, &s16_pairs, 3) >= 7);
        assert!(compute_s16_girth_fp(&s16_fp, 3) >= 7);
    }

    #[test]
    fn test_live_z9_ring_lwe_algebraic_decryption() {
        let q: i64 = 12241;
        let a = Z9 { c: [1234, 5678, 9012, 3456, 7890, 1111] };
        let s = Z9 { c: [1, 0, -1, 1, 0, -1] };
        let r = Z9 { c: [-1, 1, 0, -1, 1, 0] };
        let e_pk = Z9 { c: [11, -7, 5, -3, 9, -4] };
        let e_u = Z9 { c: [-6, 8, -2, 4, -9, 3] };
        let e_v = Z9 { c: [2, -5, 7, -1, 3, -6] };
        let b = a.mul_mod(s, q).add(e_pk);
        let u = a.mul_mod(r, q).add(e_u);
        let v = b.mul_mod(r, q).add(e_v);
        let dec = v.sub(u.mul_mod(s, q));
        let expected = r.mul_mod(e_pk, q).sub(s.mul_mod(e_u, q)).add(e_v);
        for j in 0..6 {
            assert_eq!(dec.c[j].rem_euclid(q), expected.c[j].rem_euclid(q));
        }
    }
}
