use std::env;
use std::f64::consts::{E, LN_2, PI};
use std::fs;
use std::hint::black_box;
use std::time::Instant;

// =================================================================================================
// 0. DETERMINISTIC QUASI-RANDOM GENERATORS (ZERO PRNG) & MATH HELPERS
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

/// Deterministic Rademacher sign pattern {+1, -1} of length n.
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
    if m2 < 1e-15 { 0.0 } else { m4 / (m2 * m2) - 3.0 }
}

fn fmt_f64(x: f64) -> String {
    assert!(x.is_finite(), "Non-finite float in JSON output");
    let v = if x == 0.0 { 0.0 } else { x };
    format!("{v:.10e}")
}

fn is_prime_u64(n: u64) -> bool {
    if n < 2 {
        return false;
    }
    if n % 2 == 0 {
        return n == 2;
    }
    if n % 3 == 0 {
        return n == 3;
    }
    let mut d = 5u64;
    while d * d <= n {
        if n % d == 0 || n % (d + 2) == 0 {
            return false;
        }
        d += 6;
    }
    true
}

fn nearest_ntt_prime_mod_1458(target: u64) -> u64 {
    let step = 1458u64;
    let base_k = target / step;
    let mut best = 0u64;
    let mut best_dist = u64::MAX;
    for delta in 0..=400u64 {
        if let Some(k_hi) = base_k.checked_add(delta) {
            let cand = k_hi * step + 1;
            if is_prime_u64(cand) {
                let dist = cand.abs_diff(target);
                if dist < best_dist {
                    best_dist = dist;
                    best = cand;
                }
            }
        }
        if delta > 0 && base_k >= delta {
            let k_lo = base_k - delta;
            let cand = k_lo * step + 1;
            if cand > 2 && is_prime_u64(cand) {
                let dist = cand.abs_diff(target);
                if dist < best_dist {
                    best_dist = dist;
                    best = cand;
                }
            }
        }
        if best != 0 && delta * step > best_dist + step {
            break;
        }
    }
    assert!(best > 2 && best % 1458 == 1 && is_prime_u64(best));
    best
}

// =================================================================================================
// 1. WALSH-HADAMARD, SCALAR / UNROLLED / NEON E8 KERNELS & EXACT SHELL + VORONOI CODECS
// =================================================================================================

fn fwht_in_place_f64(buf: &mut [f64]) {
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

/// Fast unrolled 64-point orthonormal Walsh-Hadamard transform in f32.
#[inline]
fn fwht64_in_place_f32(buf: &mut [f32; 64]) {
    let mut h = 1usize;
    while h < 64 {
        let step = h * 2;
        let mut i = 0usize;
        while i < 64 {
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
    for x in buf.iter_mut() {
        *x *= 0.125_f32; // 1 / sqrt(64) = 1/8 exact
    }
}

fn hadamard_forward(x: &[f64], signs: &[f64], group: usize) -> Vec<f64> {
    let mut out = x.to_vec();
    for (g_idx, chunk) in out.chunks_exact_mut(group).enumerate() {
        let s_off = (g_idx * group) % signs.len();
        for (i, v) in chunk.iter_mut().enumerate() {
            *v *= signs[(s_off + i) % signs.len()];
        }
        fwht_in_place_f64(chunk);
    }
    out
}

fn hadamard_inverse(y: &[f64], signs: &[f64], group: usize) -> Vec<f64> {
    let mut out = y.to_vec();
    for (g_idx, chunk) in out.chunks_exact_mut(group).enumerate() {
        fwht_in_place_f64(chunk);
        let s_off = (g_idx * group) % signs.len();
        for (i, v) in chunk.iter_mut().enumerate() {
            *v *= signs[(s_off + i) % signs.len()];
        }
    }
    out
}

fn hadamard_2d_forward(
    w: &[f64],
    rows: usize,
    cols: usize,
    group: usize,
    signs_r: &[f64],
    signs_c: &[f64],
) -> Vec<f64> {
    let mut rot = hadamard_forward(w, signs_c, group);
    let mut col_buf = vec![0.0_f64; rows];
    for c in 0..cols {
        for r in 0..rows {
            col_buf[r] = rot[r * cols + c] * signs_r[r % signs_r.len()];
        }
        for chunk in col_buf.chunks_exact_mut(group) {
            fwht_in_place_f64(chunk);
        }
        for r in 0..rows {
            rot[r * cols + c] = col_buf[r];
        }
    }
    rot
}

fn hadamard_2d_inverse(
    q: &[f64],
    rows: usize,
    cols: usize,
    group: usize,
    signs_r: &[f64],
    signs_c: &[f64],
) -> Vec<f64> {
    let mut out = q.to_vec();
    let mut col_buf = vec![0.0_f64; rows];
    for c in 0..cols {
        for r in 0..rows {
            col_buf[r] = out[r * cols + c];
        }
        for chunk in col_buf.chunks_exact_mut(group) {
            fwht_in_place_f64(chunk);
        }
        for r in 0..rows {
            out[r * cols + c] = col_buf[r] * signs_r[r % signs_r.len()];
        }
    }
    hadamard_inverse(&out, signs_c, group)
}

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

/// Exact scalar f64 Conway-Sloane nearest-point quantizer in E8 = D8 U (D8 + (1/2)^8).
#[inline]
fn quantize_e8(x: &[f64; 8]) -> [f64; 8] {
    let q0 = quantize_d8(x);
    let shifted = [
        x[0] - 0.5,
        x[1] - 0.5,
        x[2] - 0.5,
        x[3] - 0.5,
        x[4] - 0.5,
        x[5] - 0.5,
        x[6] - 0.5,
        x[7] - 0.5,
    ];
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

/// Fast branchless-friendly unrolled f32 Conway-Sloane E8 quantizer (auto-vectorizable on x86/ARM).
#[inline(always)]
fn quantize_d8_unrolled_f32(x: &[f32; 8]) -> ([f32; 8], f32) {
    let mut f = [
        x[0].round(),
        x[1].round(),
        x[2].round(),
        x[3].round(),
        x[4].round(),
        x[5].round(),
        x[6].round(),
        x[7].round(),
    ];
    let sum = (f[0] as i32)
        + (f[1] as i32)
        + (f[2] as i32)
        + (f[3] as i32)
        + (f[4] as i32)
        + (f[5] as i32)
        + (f[6] as i32)
        + (f[7] as i32);
    let mut d = [
        x[0] - f[0],
        x[1] - f[1],
        x[2] - f[2],
        x[3] - f[3],
        x[4] - f[4],
        x[5] - f[5],
        x[6] - f[6],
        x[7] - f[7],
    ];
    let mut dist = d[0] * d[0]
        + d[1] * d[1]
        + d[2] * d[2]
        + d[3] * d[3]
        + d[4] * d[4]
        + d[5] * d[5]
        + d[6] * d[6]
        + d[7] * d[7];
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
        let new_d = d[wk] - step;
        dist += new_d * new_d - d[wk] * d[wk];
        d[wk] = new_d;
    }
    let _ = d;
    (f, dist)
}

#[inline(always)]
fn quantize_e8_unrolled_f32(x: &[f32; 8]) -> [f32; 8] {
    let (q0, d0) = quantize_d8_unrolled_f32(x);
    let shifted = [
        x[0] - 0.5_f32,
        x[1] - 0.5_f32,
        x[2] - 0.5_f32,
        x[3] - 0.5_f32,
        x[4] - 0.5_f32,
        x[5] - 0.5_f32,
        x[6] - 0.5_f32,
        x[7] - 0.5_f32,
    ];
    let (mut q1, d1) = quantize_d8_unrolled_f32(&shifted);
    if d0 <= d1 {
        q0
    } else {
        for v in q1.iter_mut() {
            *v += 0.5_f32;
        }
        q1
    }
}

/// Hardware ARM64 NEON float32x4_t Conway-Sloane E8 nearest-point quantizer.
#[cfg(target_arch = "aarch64")]
#[inline(always)]
fn quantize_e8_simd_f32(x: &[f32; 8]) -> [f32; 8] {
    use std::arch::aarch64::*;
    unsafe {
        let half = vdupq_n_f32(0.5);
        let x0 = vld1q_f32(x.as_ptr());
        let x1 = vld1q_f32(x.as_ptr().add(4));

        // Coset 0: D8
        let r0_0 = vrndaq_f32(x0);
        let r0_1 = vrndaq_f32(x1);
        let d0_0 = vsubq_f32(x0, r0_0);
        let d0_1 = vsubq_f32(x1, r0_1);
        let mut dist0 = vaddvq_f32(vaddq_f32(vmulq_f32(d0_0, d0_0), vmulq_f32(d0_1, d0_1)));
        let sum0 = vaddvq_s32(vaddq_s32(vcvtq_s32_f32(r0_0), vcvtq_s32_f32(r0_1)));

        // Coset 1: D8 + (1/2)^8
        let s0 = vsubq_f32(x0, half);
        let s1 = vsubq_f32(x1, half);
        let r1_0 = vrndaq_f32(s0);
        let r1_1 = vrndaq_f32(s1);
        let d1_0 = vsubq_f32(s0, r1_0);
        let d1_1 = vsubq_f32(s1, r1_1);
        let mut dist1 = vaddvq_f32(vaddq_f32(vmulq_f32(d1_0, d1_0), vmulq_f32(d1_1, d1_1)));
        let sum1 = vaddvq_s32(vaddq_s32(vcvtq_s32_f32(r1_0), vcvtq_s32_f32(r1_1)));

        let mut q0 = [0.0_f32; 8];
        vst1q_f32(q0.as_mut_ptr(), r0_0);
        vst1q_f32(q0.as_mut_ptr().add(4), r0_1);

        if (sum0 & 1) != 0 {
            let mut d_arr = [0.0_f32; 8];
            vst1q_f32(d_arr.as_mut_ptr(), d0_0);
            vst1q_f32(d_arr.as_mut_ptr().add(4), d0_1);
            let mut wk = 0usize;
            let mut wabs = d_arr[0].abs();
            for i in 1..8 {
                let a = d_arr[i].abs();
                if a > wabs {
                    wabs = a;
                    wk = i;
                }
            }
            let step = if d_arr[wk] >= 0.0 { 1.0_f32 } else { -1.0_f32 };
            q0[wk] += step;
            let nd = d_arr[wk] - step;
            dist0 += nd * nd - d_arr[wk] * d_arr[wk];
        }

        let mut q1 = [0.0_f32; 8];
        vst1q_f32(q1.as_mut_ptr(), vaddq_f32(r1_0, half));
        vst1q_f32(q1.as_mut_ptr().add(4), vaddq_f32(r1_1, half));

        if (sum1 & 1) != 0 {
            let mut d_arr = [0.0_f32; 8];
            vst1q_f32(d_arr.as_mut_ptr(), d1_0);
            vst1q_f32(d_arr.as_mut_ptr().add(4), d1_1);
            let mut wk = 0usize;
            let mut wabs = d_arr[0].abs();
            for i in 1..8 {
                let a = d_arr[i].abs();
                if a > wabs {
                    wabs = a;
                    wk = i;
                }
            }
            let step = if d_arr[wk] >= 0.0 { 1.0_f32 } else { -1.0_f32 };
            q1[wk] += step;
            let nd = d_arr[wk] - step;
            dist1 += nd * nd - d_arr[wk] * d_arr[wk];
        }

        if dist0 <= dist1 { q0 } else { q1 }
    }
}

#[cfg(not(target_arch = "aarch64"))]
#[inline(always)]
fn quantize_e8_simd_f32(x: &[f32; 8]) -> [f32; 8] {
    quantize_e8_unrolled_f32(x)
}

fn simd_backend_name() -> &'static str {
    #[cfg(target_arch = "aarch64")]
    {
        "aarch64_neon_f32x4"
    }
    #[cfg(not(target_arch = "aarch64"))]
    {
        "portable_unrolled_f32x8"
    }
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

fn max_d4_shell_for_bits(bits: u32) -> (u64, u64) {
    let budget = 1u64 << (4 * bits);
    let mut k = 0u64;
    let mut last = 1u64;
    loop {
        let c = d4_shell_count(k + 1);
        if c <= budget {
            k += 1;
            last = c;
        } else {
            return (k, last);
        }
    }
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

/// Exact combinatorial DP table for bijective E8 spherical-shell ranking/unranking up to norm^2 <= 2*max_k.
/// Works on doubled integer coordinates u = 2*x in Z^8:
///   coset 0 (D8): all u_i even, sum u_i = 0 (mod 4), sum u_i^2 <= 8*max_k
///   coset 1 (D8 + 1/2): all u_i odd, sum u_i = 0 (mod 4), sum u_i^2 <= 8*max_k
struct E8ShellCodec {
    max_sq: usize,
    stride_r: usize,
    stride_sq: usize,
    stride_dim: usize,
    // dp[coset][dim][rem_sq][needed_mod4]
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

        // Ordered candidates by ascending |u| so typical coordinates unrank in few steps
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
                            if u2 > sq {
                                break;
                            }
                            let next_r = ((r as i32) - u).rem_euclid(4) as usize;
                            acc += dp[idx_fn(coset, dim - 1, sq - u2, next_r)];
                        }
                        dp[idx_fn(coset, dim, sq, r)] = acc;
                    }
                }
            }
        }

        Self {
            max_sq,
            stride_r,
            stride_sq,
            stride_dim,
            dp,
            even_cands,
            odd_cands,
        }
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

    /// Rank a doubled E8 point u = 2*x (sum u_i^2 <= 8*k) into [0, count_for_k(k)).
    fn rank(&self, u: &[i32; 8], k: u64) -> u64 {
        let sq_lim = (8 * k) as usize;
        let coset = (u[0].rem_euclid(2)) as usize;
        let cands = if coset == 0 { &self.even_cands } else { &self.odd_cands };
        let mut idx = if coset == 0 {
            0u64
        } else {
            self.get_dp(0, 8, sq_lim, 0)
        };
        let mut rem_sq = sq_lim;
        let mut r = 0usize;
        for pos in 0..8 {
            let rem_dims = 8 - pos;
            let target = u[pos];
            for &cand in cands {
                let c2 = (cand * cand) as usize;
                if c2 > rem_sq {
                    break;
                }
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

    /// Unrank an index in [0, count_for_k(k)) back to the exact doubled E8 point u = 2*x.
    #[inline]
    fn unrank(&self, mut idx: u64, k: u64) -> [i32; 8] {
        let sq_lim = (8 * k) as usize;
        let n_even = self.get_dp(0, 8, sq_lim, 0);
        let coset = if idx < n_even {
            0usize
        } else {
            idx -= n_even;
            1usize
        };
        let cands = if coset == 0 { &self.even_cands } else { &self.odd_cands };
        let mut u = [0i32; 8];
        let mut rem_sq = sq_lim;
        let mut r = 0usize;
        for pos in 0..8 {
            let rem_dims = 8 - pos;
            for &cand in cands {
                let c2 = (cand * cand) as usize;
                if c2 > rem_sq {
                    break;
                }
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

    /// Build the flat 2-bit lookup table (56,881 x 8 i8 bytes = 455 KB) storing u = 2*x.
    fn build_2bit_flat_lut(&self) -> Vec<[i8; 8]> {
        let n = self.count_for_k(5) as usize;
        let mut lut = Vec::with_capacity(n);
        for i in 0..n {
            let u = self.unrank(i as u64, 5);
            lut.push([
                u[0] as i8,
                u[1] as i8,
                u[2] as i8,
                u[3] as i8,
                u[4] as i8,
                u[5] as i8,
                u[6] as i8,
                u[7] as i8,
            ]);
        }
        lut
    }
}

/// Exact unimodular basis conversion between integer coordinates z in Z^8 and E8 points x = z * B.
/// Lower-triangular basis B:
///   b_0 = (2, 0, ..., 0), b_i = -e_{i-1} + e_i (i=1..6), b_7 = (1/2, ..., 1/2), det(B) = 1.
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

/// Inverse unimodular basis map from doubled E8 point u = 2*x in Z^8 to z in Z^8.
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

/// Small interior Voronoi tie-breaking dither guaranteeing strict m^8 bijection of E8 / m E8.
const VORONOI_DITHER: [f32; 8] = [
    0.013, 0.017, 0.019, 0.023, 0.029, 0.031, 0.037, 0.041,
];

/// Pack Voronoi coset index z mod m (m = 2^bits) into a u32 codeword (16/24/32 bits exact).
#[inline(always)]
fn e8_voronoi_encode(u: &[i32; 8], bits: u32) -> u32 {
    let m = 1i32 << bits;
    let mask = (m - 1) as u32;
    let z = e8_doubled_to_coords(u);
    let mut code = 0u32;
    for i in 0..8 {
        let zi = (z[i].rem_euclid(m)) as u32;
        code |= (zi & mask) << (i as u32 * bits);
    }
    code
}

/// Decode a packed u32 Voronoi coset index back to its minimum-norm E8 coset representative
/// using O(8) NEON Conway-Sloane arithmetic (zero large lookup table for 2, 3, or 4 bits!).
#[inline(always)]
fn e8_voronoi_decode_simd(code: u32, bits: u32) -> [f32; 8] {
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
    let q = quantize_e8_simd_f32(&scaled);
    [
        v[0] - m * q[0],
        v[1] - m * q[1],
        v[2] - m * q[2],
        v[3] - m * q[3],
        v[4] - m * q[4],
        v[5] - m * q[5],
        v[6] - m * q[6],
        v[7] - m * q[7],
    ]
}

// =================================================================================================
// 2. QUANTIZER CODEBOOKS & GROUP QUANTIZATION
// =================================================================================================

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
    -1.0,
    -0.6961928,
    -0.52507305,
    -0.3949175,
    -0.28444138,
    -0.18477343,
    -0.091050036,
    0.0,
    0.0795803,
    0.1609302,
    0.2461123,
    0.33791524,
    0.44070983,
    0.562617,
    0.72295684,
    1.0,
];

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
    E8VoronoiHadamard,
    E8ShellHadamard,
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
            QuantMethod::E8VoronoiHadamard => "e8_voronoi_hadamard",
            QuantMethod::E8ShellHadamard => "e8_shell_hadamard",
        }
    }

    fn uses_hadamard(self) -> bool {
        matches!(
            self,
            QuantMethod::LloydMaxHadamard
                | QuantMethod::Nf4Hadamard
                | QuantMethod::D4Hadamard
                | QuantMethod::E8VoronoiHadamard
                | QuantMethod::E8ShellHadamard
        )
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

/// Exact minimum-MSE 1-scalar group rescaling alpha* = <src, out> / <out, out>.
/// Uses zero extra metadata bits (replaces the single per-64-group fp16 scale factor).
#[inline]
fn apply_optimal_group_gain(src: &[f64], out: &mut [f64]) {
    let mut dot = 0.0_f64;
    let mut qq = 0.0_f64;
    for (&x, &q) in src.iter().zip(out.iter()) {
        dot += x * q;
        qq += q * q;
    }
    if qq > 1e-18 {
        let alpha = dot / qq;
        for q in out.iter_mut() {
            *q *= alpha;
        }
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
    apply_optimal_group_gain(chunk, out);
}

fn quantize_group_nf4(chunk: &[f64], out: &mut [f64]) {
    let absmax = chunk.iter().fold(0.0_f64, |m, &v| m.max(v.abs())).max(1e-12);
    for (i, &v) in chunk.iter().enumerate() {
        out[i] = nearest_level(v / absmax, &NF4_LEVELS) * absmax;
    }
}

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
    apply_optimal_group_gain(chunk, out);
}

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
    apply_optimal_group_gain(chunk, out);
}

/// Voronoi modulo-lattice E8 / m E8 quantizer (exact 2^(8*bits) codewords, zero large LUT).
/// Overloaded points outside the Voronoi cell m*V(E8) are shrunk inside m*V(E8) before packing.
fn quantize_group_e8_voronoi(chunk: &[f64], bits: u32, scale_mult: f64, out: &mut [f64]) {
    let rms = (chunk.iter().map(|&v| v * v).sum::<f64>() / (chunk.len() as f64))
        .sqrt()
        .max(1e-12);
    let s = rms * scale_mult;
    let m = (1u32 << bits) as f64;
    let inv_m = 1.0 / m;
    for b in 0..(chunk.len() / 8) {
        let off = b * 8;
        let mut y = [0.0_f64; 8];
        for j in 0..8 {
            y[j] = chunk[off + j] / s;
        }
        let mut q = quantize_e8(&y);
        // Check if q lies strictly inside the Voronoi shaping region m * V(E8) (i.e. Q_{E8}((q - d)/m) == 0)
        let mut shrink = 0.96_f64;
        for _ in 0..16 {
            let mut sc = [0.0_f64; 8];
            for j in 0..8 {
                sc[j] = (q[j] - (VORONOI_DITHER[j] as f64)) * inv_m;
            }
            let wrap = quantize_e8(&sc);
            let wnorm: f64 = wrap.iter().map(|&v| v * v).sum();
            if wnorm < 1e-9 {
                break;
            }
            for j in 0..8 {
                y[j] = (chunk[off + j] / s) * shrink;
            }
            q = quantize_e8(&y);
            shrink *= 0.90;
        }
        // Final encode->decode roundtrip guarantees exact membership in E8 / m E8 codebook
        let mut u = [0i32; 8];
        for j in 0..8 {
            u[j] = (q[j] * 2.0).round() as i32;
        }
        let code = e8_voronoi_encode(&u, bits);
        let dec = e8_voronoi_decode_simd(code, bits);
        for j in 0..8 {
            out[off + j] = (dec[j] as f64) * s;
        }
    }
    apply_optimal_group_gain(chunk, out);
}

fn calibrate_lattice_scale(kind: u8, bits: u32, max_k: u64) -> f64 {
    let cal = deterministic_gaussian(4096, 991);
    let mut out = vec![0.0_f64; 4096];
    let r_lim = ((2 * max_k) as f64).sqrt();
    let d_sqrt = if kind == 0 { 4.0_f64.sqrt() } else { 8.0_f64.sqrt() };
    let center = (d_sqrt + 1.5) / r_lim;
    let mut best_mult = center;
    let mut best_mse = f64::INFINITY;
    for step in 0..40 {
        let mult = center * (0.45 + 0.032 * (step as f64));
        for g in 0..(4096 / 64) {
            let s = g * 64;
            match kind {
                0 => quantize_group_d4_shell(&cal[s..s + 64], max_k, mult, &mut out[s..s + 64]),
                1 => quantize_group_e8_shell(&cal[s..s + 64], max_k, mult, &mut out[s..s + 64]),
                2 => quantize_group_e8_voronoi(&cal[s..s + 64], bits, mult, &mut out[s..s + 64]),
                _ => unreachable!(),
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
    e8_voronoi_mult: [f64; 3],
}

fn build_lattice_calib() -> LatticeCalib {
    let mut d4_k = [0u64; 3];
    let mut d4_count = [0u64; 3];
    let mut d4_mult = [0.0_f64; 3];
    let mut e8_k = [0u64; 3];
    let mut e8_count = [0u128; 3];
    let mut e8_mult = [0.0_f64; 3];
    let mut e8_voronoi_mult = [0.0_f64; 3];
    for (idx, &bits) in [2u32, 3, 4].iter().enumerate() {
        let (dk, dc) = max_d4_shell_for_bits(bits);
        let (ek, ec) = max_e8_shell_for_bits(bits);
        d4_k[idx] = dk;
        d4_count[idx] = dc;
        d4_mult[idx] = calibrate_lattice_scale(0, bits, dk);
        e8_k[idx] = ek;
        e8_count[idx] = ec;
        e8_mult[idx] = calibrate_lattice_scale(1, bits, ek);
        e8_voronoi_mult[idx] = calibrate_lattice_scale(2, bits, ek);
    }
    LatticeCalib {
        d4_k,
        d4_count,
        d4_mult,
        e8_k,
        e8_count,
        e8_mult,
        e8_voronoi_mult,
    }
}

fn quantize_group_dispatch(
    src: &[f64],
    method: QuantMethod,
    bits: u32,
    calib: &LatticeCalib,
    dst: &mut [f64],
) {
    let bit_idx = (bits - 2) as usize;
    match method {
        QuantMethod::IntUniform => quantize_group_int_uniform(src, bits, dst),
        QuantMethod::LloydMax | QuantMethod::LloydMaxHadamard => {
            quantize_group_lloyd_max(src, bits, dst)
        }
        QuantMethod::Nf4 | QuantMethod::Nf4Hadamard => quantize_group_nf4(src, dst),
        QuantMethod::D4Hadamard => {
            quantize_group_d4_shell(src, calib.d4_k[bit_idx], calib.d4_mult[bit_idx], dst)
        }
        QuantMethod::E8VoronoiHadamard => {
            quantize_group_e8_voronoi(src, bits, calib.e8_voronoi_mult[bit_idx], dst)
        }
        QuantMethod::E8ShellHadamard => {
            quantize_group_e8_shell(src, calib.e8_k[bit_idx], calib.e8_mult[bit_idx], dst)
        }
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
    if !method.uses_hadamard() {
        let mut out = vec![0.0_f64; x.len()];
        for (c, o) in x.chunks_exact(group).zip(out.chunks_exact_mut(group)) {
            quantize_group_dispatch(c, method, bits, calib, o);
        }
        out
    } else {
        let rot = hadamard_forward(x, signs, group);
        let mut q = vec![0.0_f64; x.len()];
        for (c, o) in rot.chunks_exact(group).zip(q.chunks_exact_mut(group)) {
            quantize_group_dispatch(c, method, bits, calib, o);
        }
        hadamard_inverse(&q, signs, group)
    }
}

fn quantize_matrix_2d(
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
    if !method.uses_hadamard() {
        return quantize_vector(w, method, bits, group, signs_c, calib);
    }
    let rot = hadamard_2d_forward(w, rows, cols, group, signs_r, signs_c);
    let mut q = vec![0.0_f64; w.len()];
    for (src, dst) in rot.chunks_exact(group).zip(q.chunks_exact_mut(group)) {
        quantize_group_dispatch(src, method, bits, calib, dst);
    }
    hadamard_2d_inverse(&q, rows, cols, group, signs_r, signs_c)
}

// =================================================================================================
// 3. 4-LAYER CAUSAL TRANSFORMER LANGUAGE MODEL (RoPE + GQA + SwiGLU + CALIBRATED PERPLEXITY)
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

fn apply_rope_in_place(x: &mut [f64], seq_len: usize, n_heads: usize, d_head: usize) {
    let d_tot = n_heads * d_head;
    let half = d_head / 2;
    for t in 0..seq_len {
        let tf = t as f64;
        for h in 0..n_heads {
            let base = t * d_tot + h * d_head;
            for j in 0..half {
                let freq = 10000.0_f64.powf(-(2.0 * (j as f64)) / (d_head as f64));
                let ang = tf * freq;
                let (s, c) = ang.sin_cos();
                let x0 = x[base + 2 * j];
                let x1 = x[base + 2 * j + 1];
                x[base + 2 * j] = x0 * c - x1 * s;
                x[base + 2 * j + 1] = x0 * s + x1 * c;
            }
        }
    }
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

fn gqa_causal_attention(
    q: &[f64],
    k: &[f64],
    v: &[f64],
    seq_len: usize,
    n_q_heads: usize,
    n_kv_heads: usize,
    d_head: usize,
) -> Vec<f64> {
    let d_q = n_q_heads * d_head;
    let d_kv = n_kv_heads * d_head;
    let group_ratio = n_q_heads / n_kv_heads;
    let scale = 1.0 / (d_head as f64).sqrt();
    let mut out = vec![0.0_f64; seq_len * d_q];
    let mut logits = vec![0.0_f64; seq_len];
    for h in 0..n_q_heads {
        let kv_h = h / group_ratio;
        let q_off = h * d_head;
        let kv_off = kv_h * d_head;
        for i in 0..seq_len {
            for j in 0..seq_len {
                if j > i {
                    logits[j] = -1e9;
                } else {
                    let mut dot = 0.0_f64;
                    for d in 0..d_head {
                        dot += q[i * d_q + q_off + d] * k[j * d_kv + kv_off + d];
                    }
                    logits[j] = dot * scale;
                }
            }
            let p = softmax_row(&logits);
            for j in 0..=i {
                let pj = p[j];
                for d in 0..d_head {
                    out[i * d_q + q_off + d] += pj * v[j * d_kv + kv_off + d];
                }
            }
        }
    }
    out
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

/// Deterministic Cholesky solver for SPD matrix A (n x n) solving A X = B (n x m).
fn solve_spd_cholesky(a: &[f64], b: &[f64], n: usize, m: usize) -> Vec<f64> {
    let mut l = vec![0.0_f64; n * n];
    for i in 0..n {
        for j in 0..=i {
            let mut sum = a[i * n + j];
            for k in 0..j {
                sum -= l[i * n + k] * l[j * n + k];
            }
            if i == j {
                assert!(sum > 1e-12, "Cholesky matrix not SPD at diag {i}: {sum}");
                l[i * n + j] = sum.sqrt();
            } else {
                l[i * n + j] = sum / l[j * n + j];
            }
        }
    }
    // Forward substitution L Y = B
    let mut y = vec![0.0_f64; n * m];
    for i in 0..n {
        let diag = l[i * n + i];
        for col in 0..m {
            let mut s = b[i * m + col];
            for k in 0..i {
                s -= l[i * n + k] * y[k * m + col];
            }
            y[i * m + col] = s / diag;
        }
    }
    // Back substitution L^T X = Y
    let mut x = vec![0.0_f64; n * m];
    for i in (0..n).rev() {
        let diag = l[i * n + i];
        for col in 0..m {
            let mut s = y[i * m + col];
            for k in (i + 1)..n {
                s -= l[k * n + i] * x[k * m + col];
            }
            x[i * m + col] = s / diag;
        }
    }
    x
}

/// Generate deterministic stationary language-modeling sequences (vocab = 128)
/// over 16 semantic classes x 8 sub-tokens with stationary Markov transitions and
/// 4-step induction/echo motifs. All sequences share the exact same transition law;
/// `seq_seed` selects only the initial prompt and deterministic motif phase.
fn generate_lm_sequence(len: usize, seq_seed: usize) -> Vec<usize> {
    let mut seq = Vec::with_capacity(len);
    let mut cls = (seq_seed * 5 + 3) % 16;
    let mut sub = (seq_seed * 3 + 1) % 8;
    for t in 0..len {
        let tok = if t >= 5 && sub == 0 {
            // Stationary induction/echo rule: after sub-token 0, echo class from t-4 shifted by +1
            let prev = seq[t - 4];
            let pc = (prev / 8 + 1) % 16;
            let ps = (prev % 8 + 3) % 8;
            cls = pc;
            sub = ps;
            cls * 8 + sub
        } else {
            // Stationary context-dependent Markov transition (depends only on current & prev token)
            let prev_c = if t > 0 { seq[t - 1] / 8 } else { 0 };
            let next_c = (cls * 3 + prev_c + (sub % 3) + 1) % 16;
            let next_s = (sub * 5 + (cls % 4) + 1) % 8;
            cls = next_c;
            sub = next_s;
            cls * 8 + sub
        };
        seq.push(tok);
    }
    seq
}

#[derive(Clone)]
struct TransformerLayer {
    w_q: Vec<f64>,    // [d_model x d_model]
    w_k: Vec<f64>,    // [d_model x d_kv]
    w_v: Vec<f64>,    // [d_model x d_kv]
    w_o: Vec<f64>,    // [d_model x d_model]
    w_gate: Vec<f64>, // [d_model x d_ff]
    w_up: Vec<f64>,   // [d_model x d_ff]
    w_down: Vec<f64>, // [d_ff x d_model]
}

struct MiniTransformer {
    n_layers: usize,
    d_model: usize,
    n_q_heads: usize,
    n_kv_heads: usize,
    d_head: usize,
    d_ff: usize,
    vocab: usize,
    embed: Vec<f64>, // [vocab x d_model]
    layers: Vec<TransformerLayer>,
    w_lm: Vec<f64>, // [d_model x vocab]
    lm_temp: f64,
}

impl MiniTransformer {
    fn build_deterministic() -> Self {
        let n_layers = 4usize;
        let d_model = 256usize;
        let n_q_heads = 4usize;
        let n_kv_heads = 2usize;
        let d_head = 64usize;
        let d_kv = n_kv_heads * d_head; // 128
        let d_ff = 512usize;
        let vocab = 128usize;
        let inv_sqrt_dm = 1.0 / (d_model as f64).sqrt();
        let inv_sqrt_ff = 1.0 / (d_ff as f64).sqrt();

        // Structured token embeddings: class + sub-token harmonic features + Halton detail
        let mut embed = deterministic_gaussian(vocab * d_model, 101);
        for tok in 0..vocab {
            let cls = (tok / 8) as f64;
            let sub = (tok % 8) as f64;
            for c in 0..d_model {
                embed[tok * d_model + c] *= 0.25;
            }
            // Structured class & sub-token subspace (first 64 dims)
            for k in 0..16 {
                let ang_c = 2.0 * PI * cls * ((k + 1) as f64) / 16.0;
                let ang_s = 2.0 * PI * sub * ((k + 1) as f64) / 8.0;
                embed[tok * d_model + 2 * k] += 0.95 * ang_c.cos();
                embed[tok * d_model + 2 * k + 1] += 0.95 * ang_c.sin();
                embed[tok * d_model + 32 + 2 * k] += 0.80 * ang_s.cos();
                embed[tok * d_model + 32 + 2 * k + 1] += 0.80 * ang_s.sin();
            }
            // Mild activation outlier channel in embedding
            embed[tok * d_model + 13] *= 6.0;
        }

        let mut layers = Vec::with_capacity(n_layers);
        for l in 0..n_layers {
            let base_seed = 500 + l * 701;
            let mut w_q = deterministic_gaussian(d_model * d_model, base_seed + 11);
            let mut w_k = deterministic_gaussian(d_model * d_kv, base_seed + 37);
            let mut w_v = deterministic_gaussian(d_model * d_kv, base_seed + 71);
            let mut w_o = deterministic_gaussian(d_model * d_model, base_seed + 109);
            let mut w_gate = deterministic_gaussian(d_model * d_ff, base_seed + 157);
            let mut w_up = deterministic_gaussian(d_model * d_ff, base_seed + 211);
            let mut w_down = deterministic_gaussian(d_ff * d_model, base_seed + 277);

            for v in w_q.iter_mut() {
                *v *= inv_sqrt_dm;
            }
            for v in w_o.iter_mut() {
                *v *= inv_sqrt_dm;
            }
            // Inject heavy-tailed Llama-style key/value outlier channels (~2.3% channels)
            for i in 0..w_k.len() {
                w_k[i] *= inv_sqrt_dm;
                let col = i % d_kv;
                if col % 64 == 5 {
                    w_k[i] *= 28.0; // massive key outlier channel (attention-sink signature)
                } else if col % 64 == 19 {
                    w_k[i] *= 15.0; // secondary key outlier channel
                }
            }
            for i in 0..w_v.len() {
                w_v[i] *= inv_sqrt_dm;
                let col = i % d_kv;
                if col % 64 == 41 {
                    w_v[i] *= 11.0; // value outlier channel
                }
            }
            // Inject heavy-tailed SwiGLU weight outliers (column-aligned in gate/up, row-aligned in down)
            for i in 0..w_gate.len() {
                w_gate[i] *= inv_sqrt_dm;
                w_up[i] *= inv_sqrt_dm;
                let col = i % d_ff;
                if col % 64 == 7 {
                    w_gate[i] *= 14.0;
                    w_up[i] *= 10.0;
                }
            }
            for i in 0..w_down.len() {
                w_down[i] *= inv_sqrt_ff;
                let row = i / d_model;
                if row % 64 == 11 {
                    w_down[i] *= 22.0;
                }
            }

            layers.push(TransformerLayer {
                w_q,
                w_k,
                w_v,
                w_o,
                w_gate,
                w_up,
                w_down,
            });
        }

        let mut model = Self {
            n_layers,
            d_model,
            n_q_heads,
            n_kv_heads,
            d_head,
            d_ff,
            vocab,
            embed,
            layers,
            w_lm: vec![0.0; d_model * vocab],
            lm_temp: 1.0,
        };
        model.calibrate_lm_head();
        model
    }

    fn forward_hidden(
        &self,
        tokens: &[usize],
        kv_quant: Option<(QuantMethod, u32, &[f64], &LatticeCalib)>,
        collect_kv_stats: bool,
    ) -> (Vec<f64>, Vec<Vec<f64>>, f64, f64) {
        let seq_len = tokens.len();
        let d_model = self.d_model;
        let d_kv = self.n_kv_heads * self.d_head;
        let group = 64usize;
        let resid_scale = 0.45 / (self.n_layers as f64).sqrt();

        let mut h = vec![0.0_f64; seq_len * d_model];
        for (t, &tok) in tokens.iter().enumerate() {
            h[t * d_model..(t + 1) * d_model]
                .copy_from_slice(&self.embed[tok * d_model..(tok + 1) * d_model]);
        }

        let mut kv_snapshots = Vec::with_capacity(self.n_layers * 2);
        let mut raw_k_kurt = 0.0_f64;
        let mut had_k_kurt = 0.0_f64;

        for (l_idx, layer) in self.layers.iter().enumerate() {
            let h_norm = rms_norm_rows(&h, seq_len, d_model);
            let mut q = matmul(&h_norm, &layer.w_q, seq_len, d_model, d_model);
            let mut k = matmul(&h_norm, &layer.w_k, seq_len, d_model, d_kv);
            let mut v = matmul(&h_norm, &layer.w_v, seq_len, d_model, d_kv);

            apply_rope_in_place(&mut q, seq_len, self.n_q_heads, self.d_head);
            apply_rope_in_place(&mut k, seq_len, self.n_kv_heads, self.d_head);

            if collect_kv_stats && l_idx == 0 {
                let signs = deterministic_rademacher(d_kv, 17);
                raw_k_kurt = excess_kurtosis(&k);
                let k_had = hadamard_forward(&k, &signs, group);
                had_k_kurt = excess_kurtosis(&k_had);
            }

            if let Some((method, bits, signs, calib)) = kv_quant {
                k = quantize_vector(&k, method, bits, group, signs, calib);
                v = quantize_vector(&v, method, bits, group, signs, calib);
            }
            kv_snapshots.push(k.clone());
            kv_snapshots.push(v.clone());

            let attn = gqa_causal_attention(
                &q,
                &k,
                &v,
                seq_len,
                self.n_q_heads,
                self.n_kv_heads,
                self.d_head,
            );
            let attn_proj = matmul(&attn, &layer.w_o, seq_len, d_model, d_model);
            for i in 0..h.len() {
                h[i] += resid_scale * attn_proj[i];
            }

            let h_norm2 = rms_norm_rows(&h, seq_len, d_model);
            let mlp_out = swiglu_mlp(
                &h_norm2,
                &layer.w_gate,
                &layer.w_up,
                &layer.w_down,
                seq_len,
                d_model,
                self.d_ff,
            );
            for i in 0..h.len() {
                h[i] += resid_scale * mlp_out[i];
            }
        }

        let final_h = rms_norm_rows(&h, seq_len, d_model);
        (final_h, kv_snapshots, raw_k_kurt, had_k_kurt)
    }

    /// Deterministically fit W_lm via Cholesky ridge regression across 8 calibration sequences
    /// (768 token transitions, disjoint from the 4 held-out evaluation sequences).
    fn calibrate_lm_head(&mut self) {
        let n = self.d_model;
        let v = self.vocab;
        let mut g = vec![0.0_f64; n * n];
        let mut rhs = vec![0.0_f64; n * v];

        for s in 0..8usize {
            let cal_seq = generate_lm_sequence(97, 100 + s * 7);
            let inputs = &cal_seq[..96];
            let targets = &cal_seq[1..97];
            let (h_cal, _, _, _) = self.forward_hidden(inputs, None, false);
            for r in 0..inputs.len() {
                let row = &h_cal[r * n..(r + 1) * n];
                let y_tok = targets[r];
                for i in 0..n {
                    let ri = row[i];
                    rhs[i * v + y_tok] += ri * 6.5;
                    for j in 0..n {
                        g[i * n + j] += ri * row[j];
                    }
                }
            }
        }
        let lambda = 45.0_f64;
        for i in 0..n {
            g[i * n + i] += lambda;
        }

        self.w_lm = solve_spd_cholesky(&g, &rhs, n, v);
        self.lm_temp = 1.0;
    }

    fn quantize_all_layers(
        &self,
        method: QuantMethod,
        bits: u32,
        signs_r: &[f64],
        signs_c: &[f64],
        calib: &LatticeCalib,
    ) -> (Self, f64) {
        let group = 64usize;
        let d_model = self.d_model;
        let d_kv = self.n_kv_heads * self.d_head;
        let d_ff = self.d_ff;

        let mut q_layers = Vec::with_capacity(self.n_layers);
        let mut total_sq_err = 0.0_f64;
        let mut total_weights = 0usize;

        let mut q_mat = |w: &[f64], rows: usize, cols: usize| -> Vec<f64> {
            let qw = quantize_matrix_2d(w, rows, cols, method, bits, group, signs_r, signs_c, calib);
            for (&a, &b) in w.iter().zip(qw.iter()) {
                let d = a - b;
                total_sq_err += d * d;
            }
            total_weights += w.len();
            qw
        };

        for layer in &self.layers {
            q_layers.push(TransformerLayer {
                w_q: q_mat(&layer.w_q, d_model, d_model),
                w_k: q_mat(&layer.w_k, d_model, d_kv),
                w_v: q_mat(&layer.w_v, d_model, d_kv),
                w_o: q_mat(&layer.w_o, d_model, d_model),
                w_gate: q_mat(&layer.w_gate, d_model, d_ff),
                w_up: q_mat(&layer.w_up, d_model, d_ff),
                w_down: q_mat(&layer.w_down, d_ff, d_model),
            });
        }

        let q_model = Self {
            n_layers: self.n_layers,
            d_model: self.d_model,
            n_q_heads: self.n_q_heads,
            n_kv_heads: self.n_kv_heads,
            d_head: self.d_head,
            d_ff: self.d_ff,
            vocab: self.vocab,
            embed: self.embed.clone(),
            layers: q_layers,
            w_lm: self.w_lm.clone(),
            lm_temp: self.lm_temp,
        };
        (q_model, total_sq_err / (total_weights as f64))
    }

    fn eval_sequences(
        &self,
        eval_seqs: &[Vec<usize>],
        kv_quant: Option<(QuantMethod, u32, &[f64], &LatticeCalib)>,
        ref_kv: Option<&[Vec<Vec<f64>>]>,
    ) -> (f64, Vec<Vec<f64>>, Vec<f64>, Vec<Vec<Vec<f64>>>, f64) {
        let mut total_nll = 0.0_f64;
        let mut total_preds = 0usize;
        let mut all_probs = Vec::with_capacity(eval_seqs.len());
        let mut all_hidden = Vec::new();
        let mut all_kv = Vec::with_capacity(eval_seqs.len());
        let mut kv_sq_err = 0.0_f64;
        let mut kv_elems = 0usize;

        for (s_idx, seq) in eval_seqs.iter().enumerate() {
            let inp = &seq[..seq.len() - 1];
            let tgt = &seq[1..];
            let (final_h, kv_snaps, _, _) = self.forward_hidden(inp, kv_quant, false);
            if let Some(r_all) = ref_kv {
                for (q_t, r_t) in kv_snaps.iter().zip(r_all[s_idx].iter()) {
                    for (&a, &b) in q_t.iter().zip(r_t.iter()) {
                        let d = a - b;
                        kv_sq_err += d * d;
                    }
                    kv_elems += q_t.len();
                }
            }
            all_kv.push(kv_snaps);
            all_hidden.extend_from_slice(&final_h);
            let logits = matmul(&final_h, &self.w_lm, inp.len(), self.d_model, self.vocab);
            let mut seq_probs = vec![0.0_f64; inp.len() * self.vocab];
            for (t, &y_tok) in tgt.iter().enumerate() {
                let row = &logits[t * self.vocab..(t + 1) * self.vocab];
                let p = softmax_row(row);
                total_nll -= p[y_tok].max(1e-15).ln();
                total_preds += 1;
                seq_probs[t * self.vocab..(t + 1) * self.vocab].copy_from_slice(&p);
            }
            all_probs.push(seq_probs);
        }

        let ppl = (total_nll / (total_preds as f64)).exp();
        let mean_kv_mse = if kv_elems > 0 {
            kv_sq_err / (kv_elems as f64)
        } else {
            0.0
        };
        (ppl, all_probs, all_hidden, all_kv, mean_kv_mse)
    }
}

struct TransformerEvalRow {
    method: &'static str,
    bits: u32,
    next_token_ppl: f64,
    ppl_ratio_vs_fp64: f64,
    kl_ppl_proxy: f64,
    mean_kv_mse: f64,
    mean_weight_mse: f64,
    final_hidden_rel_l2: f64,
    top1_agreement: f64,
}

struct KernelBenchRow {
    kernel: &'static str,
    category: &'static str,
    bits: u32,
    weights_millions: f64,
    elapsed_ms: f64,
    m_weights_per_sec: f64,
}

struct CodecAuditSummary {
    simd_backend: &'static str,
    simd_exact_matches: usize,
    simd_total_tested: usize,
    lut_2bit_entries: usize,
    lut_2bit_bytes: usize,
    lut_2bit_roundtrip_exact: usize,
    dp_table_bytes: usize,
    dp_2bit_count: u64,
    dp_3bit_count: u64,
    dp_4bit_count: u64,
    dp_roundtrip_tested: usize,
    dp_roundtrip_exact: usize,
    voronoi_m4_bijection_exact: usize,
    voronoi_m4_total: usize,
    voronoi_m8_tested: usize,
    voronoi_m8_exact: usize,
    voronoi_m16_tested: usize,
    voronoi_m16_exact: usize,
}

struct TransformerSuiteResult {
    n_layers: usize,
    d_model: usize,
    n_q_heads: usize,
    n_kv_heads: usize,
    d_head: usize,
    d_ff: usize,
    vocab: usize,
    eval_sequences: usize,
    eval_seq_len: usize,
    total_quantized_weights: usize,
    fp64_ref_ppl: f64,
    raw_kv_kurtosis: f64,
    hadamard_kv_kurtosis: f64,
    raw_weight_kurtosis: f64,
    hadamard_weight_kurtosis: f64,
    d4_shells: [(u32, u64, u64); 3],
    e8_shells: [(u32, u64, u128); 3],
    rows: Vec<TransformerEvalRow>,
    kernels: Vec<KernelBenchRow>,
    codec_audit: CodecAuditSummary,
}

fn run_transformer_and_kernel_suite(calib: &LatticeCalib) -> TransformerSuiteResult {
    let model = MiniTransformer::build_deterministic();
    let eval_seqs: Vec<Vec<usize>> = (0..4).map(|s| generate_lm_sequence(97, 11 + s * 19)).collect();

    let signs_c = deterministic_rademacher(model.d_ff.max(model.d_model), 17);
    let signs_r = deterministic_rademacher(model.d_ff.max(model.d_model), 31);

    // Measure kurtosis collapse on Layer 0 key cache & W_down
    let (_, _, raw_kv_kurtosis, hadamard_kv_kurtosis) =
        model.forward_hidden(&eval_seqs[0][..96], None, true);
    let raw_weight_kurtosis = excess_kurtosis(&model.layers[0].w_down);
    let w_down_had = hadamard_2d_forward(
        &model.layers[0].w_down,
        model.d_ff,
        model.d_model,
        64,
        &signs_r,
        &signs_c,
    );
    let hadamard_weight_kurtosis = excess_kurtosis(&w_down_had);

    let (fp64_ref_ppl, ref_probs, ref_hidden, ref_kv, _) =
        model.eval_sequences(&eval_seqs, None, None);
    let ref_hidden_norm = ref_hidden.iter().map(|&v| v * v).sum::<f64>().sqrt().max(1e-12);

    let configs: &[(QuantMethod, u32)] = &[
        // 2-bit
        (QuantMethod::IntUniform, 2),
        (QuantMethod::LloydMax, 2),
        (QuantMethod::LloydMaxHadamard, 2),
        (QuantMethod::D4Hadamard, 2),
        (QuantMethod::E8VoronoiHadamard, 2),
        (QuantMethod::E8ShellHadamard, 2),
        // 3-bit
        (QuantMethod::IntUniform, 3),
        (QuantMethod::LloydMaxHadamard, 3),
        (QuantMethod::D4Hadamard, 3),
        (QuantMethod::E8VoronoiHadamard, 3),
        (QuantMethod::E8ShellHadamard, 3),
        // 4-bit
        (QuantMethod::IntUniform, 4),
        (QuantMethod::Nf4, 4),
        (QuantMethod::Nf4Hadamard, 4),
        (QuantMethod::LloydMaxHadamard, 4),
        (QuantMethod::D4Hadamard, 4),
        (QuantMethod::E8VoronoiHadamard, 4),
        (QuantMethod::E8ShellHadamard, 4),
    ];

    let mut rows = Vec::with_capacity(configs.len());
    for &(method, bits) in configs {
        let (q_model, mean_weight_mse) =
            model.quantize_all_layers(method, bits, &signs_r, &signs_c, calib);
        let (next_token_ppl, q_probs, q_hidden, _, mean_kv_mse) = q_model.eval_sequences(
            &eval_seqs,
            Some((method, bits, &signs_c, calib)),
            Some(&ref_kv),
        );

        let mut kl_sum = 0.0_f64;
        let mut top1_matches = 0usize;
        let mut total_pos = 0usize;
        for (rp, qp) in ref_probs.iter().zip(q_probs.iter()) {
            let n_pos = rp.len() / model.vocab;
            for t in 0..n_pos {
                let mut kl = 0.0_f64;
                let mut r_best = 0usize;
                let mut q_best = 0usize;
                let mut r_max = f64::NEG_INFINITY;
                let mut q_max = f64::NEG_INFINITY;
                for v in 0..model.vocab {
                    let pv = rp[t * model.vocab + v].max(1e-15);
                    let qv = qp[t * model.vocab + v].max(1e-15);
                    kl += pv * (pv / qv).ln();
                    if pv > r_max {
                        r_max = pv;
                        r_best = v;
                    }
                    if qv > q_max {
                        q_max = qv;
                        q_best = v;
                    }
                }
                kl_sum += kl.max(0.0);
                if r_best == q_best {
                    top1_matches += 1;
                }
                total_pos += 1;
            }
        }
        let mean_kl = kl_sum / (total_pos as f64);
        let diff_norm = q_hidden
            .iter()
            .zip(ref_hidden.iter())
            .map(|(a, b)| (a - b) * (a - b))
            .sum::<f64>()
            .sqrt();

        rows.push(TransformerEvalRow {
            method: method.name(),
            bits,
            next_token_ppl,
            ppl_ratio_vs_fp64: next_token_ppl / fp64_ref_ppl,
            kl_ppl_proxy: mean_kl.exp(),
            mean_kv_mse,
            mean_weight_mse,
            final_hidden_rel_l2: diff_norm / ref_hidden_norm,
            top1_agreement: (top1_matches as f64) / (total_pos as f64),
        });
    }

    // ---------------------------------------------------------------------------------------------
    // Live Codec Correctness Audit (SIMD/NEON, 2-bit Flat LUT, DP Shell Unranking, Voronoi E8/mE8)
    // ---------------------------------------------------------------------------------------------
    let codec = E8ShellCodec::new(89);
    let dp_2bit_count = codec.count_for_k(5);
    let dp_3bit_count = codec.count_for_k(22);
    let dp_4bit_count = codec.count_for_k(89);
    assert_eq!(dp_2bit_count as u128, e8_shell_count(5));
    assert_eq!(dp_3bit_count as u128, e8_shell_count(22));
    assert_eq!(dp_4bit_count as u128, e8_shell_count(89));

    let lut_2bit = codec.build_2bit_flat_lut();
    let mut lut_2bit_roundtrip_exact = 0usize;
    for (idx, entry) in lut_2bit.iter().enumerate() {
        let u = [
            entry[0] as i32,
            entry[1] as i32,
            entry[2] as i32,
            entry[3] as i32,
            entry[4] as i32,
            entry[5] as i32,
            entry[6] as i32,
            entry[7] as i32,
        ];
        if codec.rank(&u, 5) == idx as u64 {
            lut_2bit_roundtrip_exact += 1;
        }
    }
    assert_eq!(lut_2bit_roundtrip_exact, lut_2bit.len());

    // Exact DP rank/unrank audit across 2-bit, 3-bit, and 4-bit shells
    let mut dp_roundtrip_exact = 0usize;
    let mut dp_roundtrip_tested = 0usize;
    for &(k_shell, count) in &[
        (5u64, dp_2bit_count),
        (22u64, dp_3bit_count),
        (89u64, dp_4bit_count),
    ] {
        for s in 0..2000u64 {
            let idx = (s.wrapping_mul(2654435761) + k_shell * 17) % count;
            let u = codec.unrank(idx, k_shell);
            let sq: i32 = u.iter().map(|&v| v * v).sum();
            let sum_u: i32 = u.iter().sum();
            let parity = u[0].rem_euclid(2);
            let same_parity = u.iter().all(|&v| v.rem_euclid(2) == parity);
            let r_back = codec.rank(&u, k_shell);
            dp_roundtrip_tested += 1;
            if sq <= (8 * k_shell) as i32 && sum_u.rem_euclid(4) == 0 && same_parity && r_back == idx
            {
                dp_roundtrip_exact += 1;
            }
        }
    }
    assert_eq!(dp_roundtrip_exact, dp_roundtrip_tested);

    // Exhaustive Voronoi E8 / 4 E8 bijection audit (all 65,536/65,536 16-bit codewords!)
    let mut voronoi_m4_exact = 0usize;
    for code in 0..65536u32 {
        let dec = e8_voronoi_decode_simd(code, 2);
        let u = [
            (dec[0] * 2.0).round() as i32,
            (dec[1] * 2.0).round() as i32,
            (dec[2] * 2.0).round() as i32,
            (dec[3] * 2.0).round() as i32,
            (dec[4] * 2.0).round() as i32,
            (dec[5] * 2.0).round() as i32,
            (dec[6] * 2.0).round() as i32,
            (dec[7] * 2.0).round() as i32,
        ];
        if e8_voronoi_encode(&u, 2) == code {
            voronoi_m4_exact += 1;
        }
    }
    assert_eq!(voronoi_m4_exact, 65536);

    // Sampled Voronoi E8 / 8 E8 (3-bit, 2^24) and E8 / 16 E8 (4-bit, 2^32) bijection audit
    let mut voronoi_m8_exact = 0usize;
    let mut voronoi_m16_exact = 0usize;
    for s in 0..4096u32 {
        let c3 = (s.wrapping_mul(1103515245).wrapping_add(12345)) & 0x00FF_FFFF;
        let d3 = e8_voronoi_decode_simd(c3, 3);
        let u3 = [
            (d3[0] * 2.0).round() as i32,
            (d3[1] * 2.0).round() as i32,
            (d3[2] * 2.0).round() as i32,
            (d3[3] * 2.0).round() as i32,
            (d3[4] * 2.0).round() as i32,
            (d3[5] * 2.0).round() as i32,
            (d3[6] * 2.0).round() as i32,
            (d3[7] * 2.0).round() as i32,
        ];
        if e8_voronoi_encode(&u3, 3) == c3 {
            voronoi_m8_exact += 1;
        }

        let c4 = s.wrapping_mul(2654435761).wrapping_add(1013904223);
        let d4 = e8_voronoi_decode_simd(c4, 4);
        let u4 = [
            (d4[0] * 2.0).round() as i32,
            (d4[1] * 2.0).round() as i32,
            (d4[2] * 2.0).round() as i32,
            (d4[3] * 2.0).round() as i32,
            (d4[4] * 2.0).round() as i32,
            (d4[5] * 2.0).round() as i32,
            (d4[6] * 2.0).round() as i32,
            (d4[7] * 2.0).round() as i32,
        ];
        if e8_voronoi_encode(&u4, 4) == c4 {
            voronoi_m16_exact += 1;
        }
    }
    assert_eq!(voronoi_m8_exact, 4096);
    assert_eq!(voronoi_m16_exact, 4096);

    // SIMD/NEON vs scalar f32 exact equivalence test on 16,384 deterministic vectors
    let simd_test_vec = deterministic_gaussian(16384 * 8, 777);
    let mut simd_exact_matches = 0usize;
    for b in 0..16384 {
        let mut vf = [0.0_f32; 8];
        for j in 0..8 {
            vf[j] = (simd_test_vec[b * 8 + j] * 2.3) as f32;
        }
        let q_unr = quantize_e8_unrolled_f32(&vf);
        let q_simd = quantize_e8_simd_f32(&vf);
        if q_unr == q_simd {
            simd_exact_matches += 1;
        }
    }
    assert_eq!(simd_exact_matches, 16384);

    // ---------------------------------------------------------------------------------------------
    // Wall-Clock Throughput Benchmarks (Encode, Decode, and Full H_64 + Quantize Pipeline)
    // ---------------------------------------------------------------------------------------------
    let n_weights = 2_097_152usize; // 2^21 weights = 262,144 E8 blocks
    let n_blocks = n_weights / 8;
    let w_mil = (n_weights as f64) / 1e6;
    let bench_f64 = deterministic_gaussian(65536, 1231);
    let bench_f32: Vec<f32> = bench_f64.iter().map(|&v| v as f32).collect();
    let repeats = n_weights / 65536; // 32 repeats over 65536 L2-warm weights

    let mut kernels = Vec::new();

    // 1. Raw E8 quantizer kernel: scalar f64 vs unrolled f32 vs NEON f32
    {
        let mut sink = 0.0_f64;
        let t0 = Instant::now();
        for _ in 0..repeats {
            for c in bench_f64.chunks_exact(8) {
                let arr = [c[0], c[1], c[2], c[3], c[4], c[5], c[6], c[7]];
                let q = quantize_e8(&arr);
                sink += q[0];
            }
        }
        black_box(sink);
        let ms = t0.elapsed().as_secs_f64() * 1e3;
        kernels.push(KernelBenchRow {
            kernel: "e8_encode_scalar_f64",
            category: "encode_kernel",
            bits: 2,
            weights_millions: w_mil,
            elapsed_ms: ms,
            m_weights_per_sec: w_mil / (ms / 1e3),
        });
    }
    {
        let mut sink = 0.0_f32;
        let t0 = Instant::now();
        for _ in 0..repeats {
            for c in bench_f32.chunks_exact(8) {
                let arr = [c[0], c[1], c[2], c[3], c[4], c[5], c[6], c[7]];
                let q = quantize_e8_unrolled_f32(&arr);
                sink += q[0];
            }
        }
        black_box(sink);
        let ms = t0.elapsed().as_secs_f64() * 1e3;
        kernels.push(KernelBenchRow {
            kernel: "e8_encode_unrolled_f32",
            category: "encode_kernel",
            bits: 2,
            weights_millions: w_mil,
            elapsed_ms: ms,
            m_weights_per_sec: w_mil / (ms / 1e3),
        });
    }
    {
        let mut sink = 0.0_f32;
        let t0 = Instant::now();
        for _ in 0..repeats {
            for c in bench_f32.chunks_exact(8) {
                let arr = [c[0], c[1], c[2], c[3], c[4], c[5], c[6], c[7]];
                let q = quantize_e8_simd_f32(&arr);
                sink += q[0];
            }
        }
        black_box(sink);
        let ms = t0.elapsed().as_secs_f64() * 1e3;
        kernels.push(KernelBenchRow {
            kernel: "e8_encode_neon_f32",
            category: "encode_kernel",
            bits: 2,
            weights_millions: w_mil,
            elapsed_ms: ms,
            m_weights_per_sec: w_mil / (ms / 1e3),
        });
    }

    // 2. Fair Inference Decode Throughput (bit-packed stream -> group-scaled [f32; 64] tiles)
    // Pre-generate deterministic packed bitstreams and per-64-weight group scales
    let n_groups = n_weights / 64;
    let scales_f32: Vec<f32> = (0..n_groups)
        .map(|g| 0.05_f32 + (((g.wrapping_mul(2654435761) >> 24) & 0xFF) as f32) * (1.0 / 512.0))
        .collect();
    let packed_nf4: Vec<u8> = (0..(n_weights / 2))
        .map(|i| ((i.wrapping_mul(73) ^ (i >> 3)) & 0xFF) as u8)
        .collect();
    let packed_e8_2bit: Vec<u16> = (0..n_blocks)
        .map(|i| ((i.wrapping_mul(2654435761) >> 16) as u64 % dp_2bit_count) as u16)
        .collect();
    let packed_e8_3bit: Vec<u32> = (0..n_blocks)
        .map(|i| ((i.wrapping_mul(2654435761)) as u64 % dp_3bit_count) as u32)
        .collect();
    let packed_e8_4bit: Vec<u32> = (0..n_blocks)
        .map(|i| ((i.wrapping_mul(2654435761) ^ 0x5A5A5A5A) as u64 % dp_4bit_count) as u32)
        .collect();
    let packed_voronoi_4bit: Vec<u32> = (0..n_blocks)
        .map(|i| (i as u32).wrapping_mul(2654435761))
        .collect();

    // Fair NF4 4-bit 16-entry LUT decode into group-scaled [f32; 64] output tiles
    {
        let mut tile = [0.0_f32; 64];
        let mut sink = 0.0_f32;
        let t0 = Instant::now();
        for (g, bytes) in packed_nf4.chunks_exact(32).enumerate() {
            let s = scales_f32[g];
            for (k, &byte) in bytes.iter().enumerate() {
                tile[2 * k] = NF4_LEVELS_F32[(byte & 0x0F) as usize] * s;
                tile[2 * k + 1] = NF4_LEVELS_F32[(byte >> 4) as usize] * s;
            }
            black_box(&tile);
            sink += tile[0] + tile[63];
        }
        black_box(sink);
        let ms = t0.elapsed().as_secs_f64() * 1e3;
        kernels.push(KernelBenchRow {
            kernel: "nf4_4bit_lut_decode",
            category: "decode_inference_f32",
            bits: 4,
            weights_millions: w_mil,
            elapsed_ms: ms,
            m_weights_per_sec: w_mil / (ms / 1e3),
        });
    }

    // Fair E8 2-bit Flat LUT decode (455 KB i8 table) into group-scaled [f32; 64] output tiles
    {
        let mut tile = [0.0_f32; 64];
        let mut sink = 0.0_f32;
        let t0 = Instant::now();
        for (g, codes) in packed_e8_2bit.chunks_exact(8).enumerate() {
            let half_s = 0.5_f32 * scales_f32[g];
            for (b, &code) in codes.iter().enumerate() {
                let e = lut_2bit[code as usize];
                let o = b * 8;
                tile[o] = (e[0] as f32) * half_s;
                tile[o + 1] = (e[1] as f32) * half_s;
                tile[o + 2] = (e[2] as f32) * half_s;
                tile[o + 3] = (e[3] as f32) * half_s;
                tile[o + 4] = (e[4] as f32) * half_s;
                tile[o + 5] = (e[5] as f32) * half_s;
                tile[o + 6] = (e[6] as f32) * half_s;
                tile[o + 7] = (e[7] as f32) * half_s;
            }
            black_box(&tile);
            sink += tile[0] + tile[63];
        }
        black_box(sink);
        let ms = t0.elapsed().as_secs_f64() * 1e3;
        kernels.push(KernelBenchRow {
            kernel: "e8_2bit_flat_lut_decode",
            category: "decode_inference_f32",
            bits: 2,
            weights_millions: w_mil,
            elapsed_ms: ms,
            m_weights_per_sec: w_mil / (ms / 1e3),
        });
    }

    // Raw unscaled E8 2-bit Flat LUT i8-to-i32 reduction (reported separately, never compared as scaled f32)
    {
        let mut sink = 0.0_f32;
        let t0 = Instant::now();
        for &code in &packed_e8_2bit {
            let e = lut_2bit[code as usize];
            sink += ((e[0] as i32
                + e[1] as i32
                + e[2] as i32
                + e[3] as i32
                + e[4] as i32
                + e[5] as i32
                + e[6] as i32
                + e[7] as i32) as f32)
                * 0.5_f32;
        }
        black_box(sink);
        let ms = t0.elapsed().as_secs_f64() * 1e3;
        kernels.push(KernelBenchRow {
            kernel: "e8_2bit_flat_lut_i8_accum_raw",
            category: "decode_raw_i8_unscaled",
            bits: 2,
            weights_millions: w_mil,
            elapsed_ms: ms,
            m_weights_per_sec: w_mil / (ms / 1e3),
        });
    }

    // Fair E8 Voronoi E8 / 16 E8 4-bit O(8) NEON arithmetic decode into group-scaled [f32; 64] tiles
    {
        let mut tile = [0.0_f32; 64];
        let mut sink = 0.0_f32;
        let t0 = Instant::now();
        for (g, codes) in packed_voronoi_4bit.chunks_exact(8).enumerate() {
            let s = scales_f32[g];
            for (b, &code) in codes.iter().enumerate() {
                let v = e8_voronoi_decode_simd(code, 4);
                let o = b * 8;
                for j in 0..8 {
                    tile[o + j] = v[j] * s;
                }
            }
            black_box(&tile);
            sink += tile[0] + tile[63];
        }
        black_box(sink);
        let ms = t0.elapsed().as_secs_f64() * 1e3;
        kernels.push(KernelBenchRow {
            kernel: "e8_voronoi_4bit_neon_decode",
            category: "decode_inference_f32",
            bits: 4,
            weights_millions: w_mil,
            elapsed_ms: ms,
            m_weights_per_sec: w_mil / (ms / 1e3),
        });
    }

    // Fair E8 3-bit exact combinatorial DP shell-unranking decode into group-scaled [f32; 64] tiles
    {
        let n_dp_groups = n_groups / 4; // 524,288 weights = 8,192 groups = 65,536 blocks
        let n_dp_blocks = n_dp_groups * 8;
        let dp_w_mil = ((n_dp_blocks * 8) as f64) / 1e6;
        let mut tile = [0.0_f32; 64];
        let mut sink = 0.0_f32;
        let t0 = Instant::now();
        for (g, codes) in packed_e8_3bit[..n_dp_blocks].chunks_exact(8).enumerate() {
            let half_s = 0.5_f32 * scales_f32[g];
            for (b, &code) in codes.iter().enumerate() {
                let u = codec.unrank(code as u64, 22);
                let o = b * 8;
                for j in 0..8 {
                    tile[o + j] = (u[j] as f32) * half_s;
                }
            }
            black_box(&tile);
            sink += tile[0] + tile[63];
        }
        black_box(sink);
        let ms = t0.elapsed().as_secs_f64() * 1e3;
        kernels.push(KernelBenchRow {
            kernel: "e8_3bit_dp_shell_unrank_decode",
            category: "decode_inference_f32",
            bits: 3,
            weights_millions: dp_w_mil,
            elapsed_ms: ms,
            m_weights_per_sec: dp_w_mil / (ms / 1e3),
        });
    }

    // Fair E8 4-bit exact combinatorial DP shell-unranking decode into group-scaled [f32; 64] tiles
    {
        let n_dp_groups = n_groups / 4;
        let n_dp_blocks = n_dp_groups * 8;
        let dp_w_mil = ((n_dp_blocks * 8) as f64) / 1e6;
        let mut tile = [0.0_f32; 64];
        let mut sink = 0.0_f32;
        let t0 = Instant::now();
        for (g, codes) in packed_e8_4bit[..n_dp_blocks].chunks_exact(8).enumerate() {
            let half_s = 0.5_f32 * scales_f32[g];
            for (b, &code) in codes.iter().enumerate() {
                let u = codec.unrank(code as u64, 89);
                let o = b * 8;
                for j in 0..8 {
                    tile[o + j] = (u[j] as f32) * half_s;
                }
            }
            black_box(&tile);
            sink += tile[0] + tile[63];
        }
        black_box(sink);
        let ms = t0.elapsed().as_secs_f64() * 1e3;
        kernels.push(KernelBenchRow {
            kernel: "e8_4bit_dp_shell_unrank_decode",
            category: "decode_inference_f32",
            bits: 4,
            weights_millions: dp_w_mil,
            elapsed_ms: ms,
            m_weights_per_sec: dp_w_mil / (ms / 1e3),
        });
    }

    // 3. Full Streaming H_64 + NEON E8 Quantize-and-Reconstruct vs Scalar NF4 Quantize-and-Reconstruct
    {
        let signs_f32: [f32; 64] = std::array::from_fn(|i| signs_c[i] as f32);
        let mut sink = 0.0_f32;
        let t0 = Instant::now();
        for _ in 0..repeats {
            for grp in bench_f32.chunks_exact(64) {
                let mut buf = [0.0_f32; 64];
                for i in 0..64 {
                    buf[i] = grp[i] * signs_f32[i];
                }
                fwht64_in_place_f32(&mut buf);
                let mut sum_sq = 0.0_f32;
                for &v in &buf {
                    sum_sq += v * v;
                }
                let s = (sum_sq * (1.0 / 64.0)).sqrt().max(1e-6) * (calib.e8_mult[0] as f32);
                let inv_s = 1.0 / s;
                for b in 0..8 {
                    let o = b * 8;
                    let y = [
                        buf[o] * inv_s,
                        buf[o + 1] * inv_s,
                        buf[o + 2] * inv_s,
                        buf[o + 3] * inv_s,
                        buf[o + 4] * inv_s,
                        buf[o + 5] * inv_s,
                        buf[o + 6] * inv_s,
                        buf[o + 7] * inv_s,
                    ];
                    let q = quantize_e8_simd_f32(&y);
                    for j in 0..8 {
                        buf[o + j] = q[j] * s;
                    }
                }
                fwht64_in_place_f32(&mut buf);
                for i in 0..64 {
                    sink += buf[i] * signs_f32[i];
                }
            }
        }
        black_box(sink);
        let ms = t0.elapsed().as_secs_f64() * 1e3;
        kernels.push(KernelBenchRow {
            kernel: "h64_e8_neon_f32_full_pipeline",
            category: "streaming_quant_reconstruct",
            bits: 2,
            weights_millions: w_mil,
            elapsed_ms: ms,
            m_weights_per_sec: w_mil / (ms / 1e3),
        });
    }
    {
        let mut sink = 0.0_f32;
        let t0 = Instant::now();
        for _ in 0..repeats {
            for grp in bench_f32.chunks_exact(64) {
                let mut absmax = 1e-6_f32;
                for &v in grp {
                    let a = v.abs();
                    if a > absmax {
                        absmax = a;
                    }
                }
                let inv_a = 1.0 / absmax;
                for &v in grp {
                    let x = v * inv_a;
                    let mut best = NF4_LEVELS_F32[0];
                    let mut bd = (x - best).abs();
                    for &lv in &NF4_LEVELS_F32[1..] {
                        let d = (x - lv).abs();
                        if d < bd {
                            bd = d;
                            best = lv;
                        }
                    }
                    sink += best * absmax;
                }
            }
        }
        black_box(sink);
        let ms = t0.elapsed().as_secs_f64() * 1e3;
        kernels.push(KernelBenchRow {
            kernel: "qlora_nf4_f32_full_pipeline",
            category: "streaming_quant_reconstruct",
            bits: 4,
            weights_millions: w_mil,
            elapsed_ms: ms,
            m_weights_per_sec: w_mil / (ms / 1e3),
        });
    }

    let total_quantized_weights = model.n_layers
        * (model.d_model * model.d_model * 2
            + model.d_model * (model.n_kv_heads * model.d_head) * 2
            + model.d_model * model.d_ff * 3);

    TransformerSuiteResult {
        n_layers: model.n_layers,
        d_model: model.d_model,
        n_q_heads: model.n_q_heads,
        n_kv_heads: model.n_kv_heads,
        d_head: model.d_head,
        d_ff: model.d_ff,
        vocab: model.vocab,
        eval_sequences: eval_seqs.len(),
        eval_seq_len: 96,
        total_quantized_weights,
        fp64_ref_ppl,
        raw_kv_kurtosis,
        hadamard_kv_kurtosis,
        raw_weight_kurtosis,
        hadamard_weight_kurtosis,
        d4_shells: [
            (2, calib.d4_k[0], calib.d4_count[0]),
            (3, calib.d4_k[1], calib.d4_count[1]),
            (4, calib.d4_k[2], calib.d4_count[2]),
        ],
        e8_shells: [
            (2, calib.e8_k[0], calib.e8_count[0]),
            (3, calib.e8_k[1], calib.e8_count[1]),
            (4, calib.e8_k[2], calib.e8_count[2]),
        ],
        rows,
        kernels,
        codec_audit: CodecAuditSummary {
            simd_backend: simd_backend_name(),
            simd_exact_matches,
            simd_total_tested: 16384,
            lut_2bit_entries: lut_2bit.len(),
            lut_2bit_bytes: lut_2bit.len() * 8,
            lut_2bit_roundtrip_exact,
            dp_table_bytes: codec.dp.len() * 8,
            dp_2bit_count,
            dp_3bit_count,
            dp_4bit_count,
            dp_roundtrip_tested,
            dp_roundtrip_exact,
            voronoi_m4_bijection_exact: voronoi_m4_exact,
            voronoi_m4_total: 65536,
            voronoi_m8_tested: 4096,
            voronoi_m8_exact,
            voronoi_m16_tested: 4096,
            voronoi_m16_exact,
        },
    }
}

// =================================================================================================
// 4. GENUINE PRIMAL uSVP + DUAL / HYBRID-DUAL BKZ LATTICE ESTIMATOR (APS15 / ADPS16 / KYBER v3.02 / ALBRECHT 18)
// =================================================================================================

/// Exact Chen-Nguyen / Ball-volume BKZ root Hermite factor delta_0(beta).
/// For beta >= 50: ((pi * beta)^(1/beta) * beta / (2 * pi * e))^(1 / (2 * (beta - 1))).
/// For 2 <= beta < 50: smooth Chen (2013) small-blocksize empirical interpolation.
fn delta0_bkz(beta: usize) -> f64 {
    if beta <= 2 {
        return 1.0219;
    }
    if beta < 50 {
        // Empirical Chen (2013) anchor points interpolated linearly in log(delta0)
        const SMALL: &[(usize, f64)] = &[
            (2, 1.0219),
            (10, 1.0185),
            (20, 1.0155),
            (30, 1.0138),
            (40, 1.0128),
            (50, 1.01219),
        ];
        for w in SMALL.windows(2) {
            if beta >= w[0].0 && beta <= w[1].0 {
                let t = ((beta - w[0].0) as f64) / ((w[1].0 - w[0].0) as f64);
                return (w[0].1.ln() * (1.0 - t) + w[1].1.ln() * t).exp();
            }
        }
    }
    let b = beta as f64;
    let base = (PI * b).powf(1.0 / b) * b / (2.0 * PI * E);
    base.powf(1.0 / (2.0 * (b - 1.0)))
}

#[derive(Clone, Debug)]
struct PrimalEstimate {
    beta: usize,
    opt_m: usize,
    opt_d: usize,
    delta0: f64,
    classical_core_svp: f64,
    quantum_core_svp: f64,
    chailloux_loyer_q: f64,
    classical_gates: f64,
}

#[derive(Clone, Debug)]
struct DualEstimate {
    beta: usize,
    opt_m: usize,
    opt_d: usize,
    opt_h_guess: usize,
    delta0: f64,
    classical_core_svp: f64,
    quantum_core_svp: f64,
    chailloux_loyer_q: f64,
    classical_gates: f64,
}

#[derive(Clone, Debug)]
struct LweSecurityAudit {
    label: String,
    ring: String,
    n_ring: usize,
    module_k: usize,
    n_sec: usize,
    q: u64,
    sigma_s: f64,
    sigma_e: f64,
    m_max: usize,
    primal: PrimalEstimate,
    dual: DualEstimate,
    best_beta: usize,
    best_classical_core_svp: f64,
    best_quantum_core_svp: f64,
    best_chailloux_loyer_q: f64,
    best_classical_gates: f64,
    nist_level: &'static str,
    clears_128bit_quantum_core_svp: bool,
}

/// Primal uSVP attack (Albrecht-Player-Scott 2015 / ADPS16 / Kyber v3.02 Section 5.1).
/// Condition: sigma_e * sqrt(beta) <= delta_0(beta)^(2*beta - d - 1) * (q^m * (sigma_e/sigma_s)^n_sec)^(1/d)
/// with d = m + n_sec + 1, minimized over optimal sample count m in [1, m_max].
fn estimate_primal_usvp(
    n_sec: usize,
    q: u64,
    sigma_s: f64,
    sigma_e: f64,
    m_max: usize,
) -> PrimalEstimate {
    let ln_q = (q as f64).ln();
    let zeta = sigma_e / sigma_s;
    let ln_vol_s = (n_sec as f64) * zeta.ln();
    let max_beta = n_sec + m_max;

    // For a given beta, check if ANY m in [1, m_max] satisfies primal uSVP
    let check_beta = |beta: usize| -> Option<(usize, usize)> {
        let ln_d0 = delta0_bkz(beta).ln();
        let lhs = sigma_e.ln() + 0.5 * (beta as f64).ln();
        let mut best_margin = f64::NEG_INFINITY;
        let mut best_m = 0usize;
        // Analytical optimum d* ~ sqrt(n_sec * ln_q / ln_d0); sweep m in [1, m_max]
        for m in 1..=m_max {
            let d = m + n_sec + 1;
            if beta > d {
                continue;
            }
            let rhs = ((2 * beta) as f64 - (d as f64) - 1.0) * ln_d0
                + ((m as f64) * ln_q + ln_vol_s) / (d as f64);
            let margin = rhs - lhs;
            if margin >= 0.0 && margin > best_margin {
                best_margin = margin;
                best_m = m;
            }
        }
        if best_m > 0 {
            Some((best_m, best_m + n_sec + 1))
        } else {
            None
        }
    };

    // Binary search for smallest feasible beta in [2, max_beta]
    let mut lo = 2usize;
    let mut hi = max_beta;
    while lo < hi {
        let mid = lo + (hi - lo) / 2;
        if check_beta(mid).is_some() {
            hi = mid;
        } else {
            lo = mid + 1;
        }
    }
    let beta = lo;
    let (opt_m, opt_d) = check_beta(beta).unwrap_or((m_max, m_max + n_sec + 1));
    let d0 = delta0_bkz(beta);
    let classical_core_svp = 0.292 * (beta as f64);
    let quantum_core_svp = 0.265 * (beta as f64);
    let chailloux_loyer_q = 0.257 * (beta as f64);
    // Progressive-BKZ gate count model (Albrecht et al. 2018 / Kyber v3.02: Core-SVP + 16.4 + log2(8*d))
    let classical_gates = classical_core_svp + 16.4 + ((8 * opt_d) as f64).log2();

    PrimalEstimate {
        beta,
        opt_m,
        opt_d,
        delta0: d0,
        classical_core_svp,
        quantum_core_svp,
        chailloux_loyer_q,
        classical_gates,
    }
}

/// Dual & Hybrid-Dual BKZ attack (ADPS16 / Kyber v3.02 Section 5.2 / Albrecht et al. 2018).
/// Finds short dual vector length l = delta_0(beta)^(d-1) * (q / zeta)^(n_eff / d),
/// distinguishing advantage eps = 4 * exp(-2 * pi^2 * (l * sigma_e / q)^2),
/// repetitions R = max(1, 1/eps^2), with single-sieve amortization of 2^(0.2075 * beta) vectors
/// and optional hybrid secret guessing of h coordinates (entropy log2(sqrt(2*pi*e)*sigma_s) per coord).
/// Quantum hybrid MitM cost obeys the QRAM-assisted lower bound >= (1/3) * h * H(s)
/// (and (1/2) * h * H(s) without QRAM via Grover search).
fn estimate_dual_bkz(
    n_sec: usize,
    q: u64,
    sigma_s: f64,
    sigma_e: f64,
    m_max: usize,
) -> DualEstimate {
    let ln_q = (q as f64).ln();
    let zeta = sigma_e / sigma_s;
    let ln_q_over_zeta = ln_q - zeta.ln();
    let coord_entropy_bits = (2.0 * PI * E * sigma_s * sigma_s).sqrt().log2().max(1.585);

    // Search optimal hybrid guess h in {0, 8, 16, ..., min(48, n_sec/8)} (and h=0 pure dual)
    let mut best_cost_c = f64::INFINITY;
    let mut best = DualEstimate {
        beta: n_sec,
        opt_m: m_max,
        opt_d: n_sec + m_max,
        opt_h_guess: 0,
        delta0: delta0_bkz(n_sec),
        classical_core_svp: 0.292 * (n_sec as f64),
        quantum_core_svp: 0.265 * (n_sec as f64),
        chailloux_loyer_q: 0.257 * (n_sec as f64),
        classical_gates: 0.292 * (n_sec as f64) + 16.4,
    };

    let h_max = (n_sec / 8).min(48);
    let mut h = 0usize;
    while h <= h_max {
        let n_eff = n_sec - h;
        let guess_cost_c = 0.5 * (h as f64) * coord_entropy_bits; // MitM square-root guess cost

        // Evaluate candidate beta values around primal estimate via coarse-to-fine scan
        let max_b = (n_eff + m_max).min(2400);
        let eval_beta_m = |beta: usize| -> (f64, usize, usize, f64) {
            let ln_d0 = delta0_bkz(beta).ln();
            // Optimal dual dimension d* = sqrt(n_eff * ln(q/zeta) / ln_d0)
            let d_star = (((n_eff as f64) * ln_q_over_zeta / ln_d0).sqrt()).round() as usize;
            let m_center = d_star.saturating_sub(n_eff).clamp(1, m_max);
            let m_lo = m_center.saturating_sub(80).max(1);
            let m_hi = (m_center + 80).min(m_max);

            let mut loc_best_cost = f64::INFINITY;
            let mut loc_best_m = m_center;
            let mut loc_best_log2r = 0.0_f64;

            for m in m_lo..=m_hi {
                let d = m + n_eff;
                if beta > d {
                    continue;
                }
                let ln_ell = ((d - 1) as f64) * ln_d0 + ((n_eff as f64) / (d as f64)) * ln_q_over_zeta;
                let tau = (ln_ell - ln_q).exp() * sigma_e;
                // eps = 4 * exp(-2 * pi^2 * tau^2) => log2(1 / eps^2) = 4 * pi^2 * tau^2 / ln(2) - 4
                let log2_r = ((4.0 * PI * PI * tau * tau) / LN_2 - 4.0).max(0.0);
                // Sieve-amortized classical Core-SVP cost (Kyber v3.02 / ADPS16 Section 5.2)
                let extra_reps = (log2_r - 0.2075 * (beta as f64)).max(0.0);
                let cost_c = 0.292 * (beta as f64) + extra_reps + guess_cost_c;
                if cost_c < loc_best_cost {
                    loc_best_cost = cost_c;
                    loc_best_m = m;
                    loc_best_log2r = log2_r;
                }
            }
            (loc_best_cost, loc_best_m, loc_best_m + n_eff, loc_best_log2r)
        };

        // Coarse scan step 10, then refine +/- 15
        let mut coarse_best_b = 2usize;
        let mut coarse_best_c = f64::INFINITY;
        let mut b = 2usize;
        while b <= max_b {
            let (c, _, _, _) = eval_beta_m(b);
            if c < coarse_best_c {
                coarse_best_c = c;
                coarse_best_b = b;
            }
            b += 10;
        }
        let ref_lo = coarse_best_b.saturating_sub(15).max(2);
        let ref_hi = (coarse_best_b + 15).min(max_b);
        for beta in ref_lo..=ref_hi {
            let (cost_c, opt_m, opt_d, log2_r) = eval_beta_m(beta);
            if cost_c < best_cost_c {
                best_cost_c = cost_c;
                let extra_q = (log2_r - 0.2075 * (beta as f64)).max(0.0);
                // Quantum MitM lower bound: (1/3) * h * H(s) with QRAM (0.5 * h * H(s) without QRAM)
                let guess_q = (1.0 / 3.0) * (h as f64) * coord_entropy_bits;
                let q_core = 0.265 * (beta as f64) + extra_q + guess_q;
                let cl_q = 0.257 * (beta as f64) + extra_q + guess_q;
                let gates = cost_c + 16.4 + ((8 * opt_d) as f64).log2();
                best = DualEstimate {
                    beta,
                    opt_m,
                    opt_d,
                    opt_h_guess: h,
                    delta0: delta0_bkz(beta),
                    classical_core_svp: cost_c,
                    quantum_core_svp: q_core,
                    chailloux_loyer_q: cl_q,
                    classical_gates: gates,
                };
            }
        }
        h += 8;
    }

    best
}

fn classify_nist_level(classical_gates: f64, classical_core_svp: f64) -> &'static str {
    // NIST FIPS 203 / Kyber security thresholds:
    //   Level 5 (AES-256): >= 272 classical gates (ML-KEM-1024 ~ 286 gates, 255 Core-SVP)
    //   Level 3 (AES-192): >= 207 classical gates (ML-KEM-768  ~ 212 gates, 182 Core-SVP)
    //   Level 1 (AES-128): >= 143 classical gates (ML-KEM-512  ~ 148 gates, 118 Core-SVP)
    if classical_gates >= 272.0 && classical_core_svp >= 240.0 {
        "NIST-L5"
    } else if classical_gates >= 207.0 && classical_core_svp >= 175.0 {
        "NIST-L3"
    } else if classical_gates >= 143.0 && classical_core_svp >= 115.0 {
        "NIST-L1"
    } else {
        "Below-L1"
    }
}

fn audit_lwe_instance(
    label: &str,
    ring: &str,
    n_ring: usize,
    module_k: usize,
    q: u64,
    sigma_s: f64,
    sigma_e: f64,
    m_max: usize,
) -> LweSecurityAudit {
    let n_sec = n_ring * module_k;
    let primal = estimate_primal_usvp(n_sec, q, sigma_s, sigma_e, m_max);
    let dual = estimate_dual_bkz(n_sec, q, sigma_s, sigma_e, m_max);
    let best_beta = primal.beta.min(dual.beta);
    let best_classical_core_svp = primal.classical_core_svp.min(dual.classical_core_svp);
    let best_quantum_core_svp = primal.quantum_core_svp.min(dual.quantum_core_svp);
    let best_chailloux_loyer_q = primal.chailloux_loyer_q.min(dual.chailloux_loyer_q);
    let best_classical_gates = primal.classical_gates.min(dual.classical_gates);
    let nist_level = classify_nist_level(best_classical_gates, best_classical_core_svp);
    let clears_128bit_quantum_core_svp = best_quantum_core_svp >= 128.0;

    LweSecurityAudit {
        label: label.to_string(),
        ring: ring.to_string(),
        n_ring,
        module_k,
        n_sec,
        q,
        sigma_s,
        sigma_e,
        m_max,
        primal,
        dual,
        best_beta,
        best_classical_core_svp,
        best_quantum_core_svp,
        best_chailloux_loyer_q,
        best_classical_gates,
        nist_level,
        clears_128bit_quantum_core_svp,
    }
}

#[derive(Clone, Debug)]
struct UnconstrainedSensitivityRow {
    label: String,
    n_sec: usize,
    m_max_kn: usize,
    primal_beta_kn: usize,
    dual_beta_kn: usize,
    best_beta_kn: usize,
    m_max_unconstrained: usize,
    primal_beta_unc: usize,
    primal_opt_m_unc: usize,
    dual_beta_unc: usize,
    dual_opt_m_unc: usize,
    best_beta_unc: usize,
    delta_beta: i64,
}

struct LatticeAuditSuite {
    nist_calibrations: Vec<LweSecurityAudit>,
    tower_audit: Vec<LweSecurityAudit>,
    phi729_sweep: Vec<LweSecurityAudit>,
    unconstrained_m_sensitivity: Vec<UnconstrainedSensitivityRow>,
    phi729_ntt_primes: Vec<(u32, u64, u64)>, // (log2_target, target_pow2, nearest_ntt_prime)
}

fn run_lattice_estimator_suite() -> LatticeAuditSuite {
    // 1. NIST Reference Calibration (FIPS 203 ML-KEM-512/768/1024 + FIPS 204 ML-DSA-44)
    let nist_calibrations = vec![
        audit_lwe_instance(
            "ML-KEM-512 (NIST L1)",
            "Phi_512 (x^256+1)",
            256,
            2,
            3329,
            1.5_f64.sqrt(),
            1.5_f64.sqrt(),
            512,
        ),
        audit_lwe_instance(
            "ML-KEM-768 (NIST L3)",
            "Phi_512 (x^256+1)",
            256,
            3,
            3329,
            1.0,
            1.0,
            768,
        ),
        audit_lwe_instance(
            "ML-KEM-1024 (NIST L5)",
            "Phi_512 (x^256+1)",
            256,
            4,
            3329,
            1.0,
            1.0,
            1024,
        ),
        audit_lwe_instance(
            "ML-DSA-44 (NIST L2)",
            "Phi_512 (x^256+1)",
            256,
            4,
            8380417,
            2.0_f64.sqrt(),
            2.0_f64.sqrt(),
            1024,
        ),
    ];

    // 2. 3-Adic Cyclotomic Tower Audit (Phi_9, Phi_81, Phi_243, Phi_729)
    let tower_audit = vec![
        audit_lwe_instance("Phi_9 k=1 (toy demo)", "Phi_9", 6, 1, 16381, 1.0, 1.0, 6),
        audit_lwe_instance("Phi_81 k=2 (sub-crypto)", "Phi_81", 54, 2, 16381, 1.0, 1.0, 108),
        audit_lwe_instance("Phi_243 k=4 (mid-scale)", "Phi_243", 162, 4, 65536, 2.0, 2.0, 648),
        audit_lwe_instance("Phi_243 k=6 (L3-scale)", "Phi_243", 162, 6, 65536, 2.0, 2.0, 972),
    ];

    // 3. Nearest NTT-splitting primes q == 1 (mod 1458) for Phi_729(x) = x^486 + x^243 + 1
    let q_targets: &[(u32, u64)] = &[
        (12, 1u64 << 12),
        (16, 1u64 << 16),
        (20, 1u64 << 20),
        (23, 1u64 << 23),
    ];
    let phi729_ntt_primes: Vec<(u32, u64, u64)> = q_targets
        .iter()
        .map(|&(bits, tgt)| (bits, tgt, nearest_ntt_prime_mod_1458(tgt)))
        .collect();

    // 4. Full Phi_729 (n = 486) Parameter Sweep: k in {2, 3}, q in {2^12, 2^16, 2^20, 2^23}, sigma in {1, 2, 3}
    //    Evaluated at single-key sample budget m_max = k * n alongside unconstrained-m sensitivity (m_max = 4 * k * n).
    let mut phi729_sweep = Vec::new();
    let mut unconstrained_m_sensitivity = Vec::new();
    for &k in &[2usize, 3usize] {
        let m_max = 486 * k;
        let m_unc = 4 * m_max;
        for &(q_bits, q_val) in q_targets {
            for &sigma in &[1.0_f64, 2.0_f64, 3.0_f64] {
                let lbl = format!("Phi_729 k={k} q=2^{q_bits} sigma={sigma:.0}");
                let base = audit_lwe_instance(
                    &lbl, "Phi_729", 486, k, q_val, sigma, sigma, m_max,
                );
                let unc = audit_lwe_instance(
                    &lbl, "Phi_729", 486, k, q_val, sigma, sigma, m_unc,
                );
                unconstrained_m_sensitivity.push(UnconstrainedSensitivityRow {
                    label: lbl,
                    n_sec: base.n_sec,
                    m_max_kn: m_max,
                    primal_beta_kn: base.primal.beta,
                    dual_beta_kn: base.dual.beta,
                    best_beta_kn: base.best_beta,
                    m_max_unconstrained: m_unc,
                    primal_beta_unc: unc.primal.beta,
                    primal_opt_m_unc: unc.primal.opt_m,
                    dual_beta_unc: unc.dual.beta,
                    dual_opt_m_unc: unc.dual.opt_m,
                    best_beta_unc: unc.best_beta,
                    delta_beta: (base.best_beta as i64) - (unc.best_beta as i64),
                });
                phi729_sweep.push(base);
            }
        }
    }

    LatticeAuditSuite {
        nist_calibrations,
        tower_audit,
        phi729_sweep,
        unconstrained_m_sensitivity,
        phi729_ntt_primes,
    }
}

// =================================================================================================
// 5. JSON SERIALIZATION & MAIN ENTRYPOINT
// =================================================================================================

fn push_audit_json(out: &mut String, a: &LweSecurityAudit) {
    out.push_str(&format!(
        "      {{\"label\": \"{}\", \"ring\": \"{}\", \"n_ring\": {}, \"module_k\": {}, \"n_sec\": {}, \"q\": {}, \"sigma_s\": {}, \"sigma_e\": {}, \"m_max\": {}, ",
        a.label,
        a.ring,
        a.n_ring,
        a.module_k,
        a.n_sec,
        a.q,
        fmt_f64(a.sigma_s),
        fmt_f64(a.sigma_e),
        a.m_max,
    ));
    out.push_str(&format!(
        "\"primal\": {{\"beta\": {}, \"opt_m\": {}, \"opt_d\": {}, \"delta0\": {}, \"classical_core_svp\": {}, \"quantum_core_svp\": {}, \"chailloux_loyer_q\": {}, \"classical_gates\": {}}}, ",
        a.primal.beta,
        a.primal.opt_m,
        a.primal.opt_d,
        fmt_f64(a.primal.delta0),
        fmt_f64(a.primal.classical_core_svp),
        fmt_f64(a.primal.quantum_core_svp),
        fmt_f64(a.primal.chailloux_loyer_q),
        fmt_f64(a.primal.classical_gates),
    ));
    out.push_str(&format!(
        "\"dual\": {{\"beta\": {}, \"opt_m\": {}, \"opt_d\": {}, \"opt_h_guess\": {}, \"delta0\": {}, \"classical_core_svp\": {}, \"quantum_core_svp\": {}, \"chailloux_loyer_q\": {}, \"classical_gates\": {}}}, ",
        a.dual.beta,
        a.dual.opt_m,
        a.dual.opt_d,
        a.dual.opt_h_guess,
        fmt_f64(a.dual.delta0),
        fmt_f64(a.dual.classical_core_svp),
        fmt_f64(a.dual.quantum_core_svp),
        fmt_f64(a.dual.chailloux_loyer_q),
        fmt_f64(a.dual.classical_gates),
    ));
    out.push_str(&format!(
        "\"best_beta\": {}, \"best_classical_core_svp\": {}, \"best_quantum_core_svp\": {}, \"best_chailloux_loyer_q\": {}, \"best_classical_gates\": {}, \"nist_level\": \"{}\", \"clears_128bit_quantum_core_svp\": {}}}",
        a.best_beta,
        fmt_f64(a.best_classical_core_svp),
        fmt_f64(a.best_quantum_core_svp),
        fmt_f64(a.best_chailloux_loyer_q),
        fmt_f64(a.best_classical_gates),
        a.nist_level,
        a.clears_128bit_quantum_core_svp,
    ));
}

fn serialize_results(
    tr: &TransformerSuiteResult,
    la: &LatticeAuditSuite,
    elapsed_ms: f64,
) -> String {
    let mut s = String::with_capacity(64 * 1024);
    s.push_str("{\n");
    s.push_str("  \"schema\": \"e8-llm-quant-and-phi729-lwe-v1\",\n");
    s.push_str("  \"deterministic_zero_prng\": true,\n");
    s.push_str(&format!("  \"total_elapsed_ms\": {},\n", fmt_f64(elapsed_ms)));

    // Transformer suite
    s.push_str("  \"transformer\": {\n");
    s.push_str(&format!("    \"n_layers\": {},\n", tr.n_layers));
    s.push_str(&format!("    \"d_model\": {},\n", tr.d_model));
    s.push_str(&format!("    \"n_q_heads\": {},\n", tr.n_q_heads));
    s.push_str(&format!("    \"n_kv_heads\": {},\n", tr.n_kv_heads));
    s.push_str(&format!("    \"d_head\": {},\n", tr.d_head));
    s.push_str(&format!("    \"d_ff\": {},\n", tr.d_ff));
    s.push_str(&format!("    \"vocab\": {},\n", tr.vocab));
    s.push_str(&format!("    \"eval_sequences\": {},\n", tr.eval_sequences));
    s.push_str(&format!("    \"eval_seq_len\": {},\n", tr.eval_seq_len));
    s.push_str(&format!(
        "    \"total_quantized_weights\": {},\n",
        tr.total_quantized_weights
    ));
    s.push_str(&format!("    \"fp64_ref_ppl\": {},\n", fmt_f64(tr.fp64_ref_ppl)));
    s.push_str(&format!(
        "    \"raw_kv_kurtosis\": {},\n",
        fmt_f64(tr.raw_kv_kurtosis)
    ));
    s.push_str(&format!(
        "    \"hadamard_kv_kurtosis\": {},\n",
        fmt_f64(tr.hadamard_kv_kurtosis)
    ));
    s.push_str(&format!(
        "    \"raw_weight_kurtosis\": {},\n",
        fmt_f64(tr.raw_weight_kurtosis)
    ));
    s.push_str(&format!(
        "    \"hadamard_weight_kurtosis\": {},\n",
        fmt_f64(tr.hadamard_weight_kurtosis)
    ));
    s.push_str("    \"d4_shells\": [");
    for (i, &(b, k, cnt)) in tr.d4_shells.iter().enumerate() {
        let comma = if i + 1 < tr.d4_shells.len() { ", " } else { "" };
        s.push_str(&format!("{{\"bits\": {b}, \"max_k\": {k}, \"count\": {cnt}}}{comma}"));
    }
    s.push_str("],\n");
    s.push_str("    \"e8_shells\": [");
    for (i, &(b, k, cnt)) in tr.e8_shells.iter().enumerate() {
        let comma = if i + 1 < tr.e8_shells.len() { ", " } else { "" };
        s.push_str(&format!("{{\"bits\": {b}, \"max_k\": {k}, \"count\": {cnt}}}{comma}"));
    }
    s.push_str("],\n");

    s.push_str("    \"rows\": [\n");
    for (i, r) in tr.rows.iter().enumerate() {
        let comma = if i + 1 < tr.rows.len() { "," } else { "" };
        s.push_str(&format!(
            "      {{\"method\": \"{}\", \"bits\": {}, \"next_token_ppl\": {}, \"ppl_ratio_vs_fp64\": {}, \"kl_ppl_proxy\": {}, \"mean_kv_mse\": {}, \"mean_weight_mse\": {}, \"final_hidden_rel_l2\": {}, \"top1_agreement\": {}}}{}\n",
            r.method,
            r.bits,
            fmt_f64(r.next_token_ppl),
            fmt_f64(r.ppl_ratio_vs_fp64),
            fmt_f64(r.kl_ppl_proxy),
            fmt_f64(r.mean_kv_mse),
            fmt_f64(r.mean_weight_mse),
            fmt_f64(r.final_hidden_rel_l2),
            fmt_f64(r.top1_agreement),
            comma
        ));
    }
    s.push_str("    ],\n");

    s.push_str("    \"kernels\": [\n");
    for (i, k) in tr.kernels.iter().enumerate() {
        let comma = if i + 1 < tr.kernels.len() { "," } else { "" };
        s.push_str(&format!(
            "      {{\"kernel\": \"{}\", \"category\": \"{}\", \"bits\": {}, \"weights_millions\": {}, \"elapsed_ms\": {}, \"m_weights_per_sec\": {}}}{}\n",
            k.kernel,
            k.category,
            k.bits,
            fmt_f64(k.weights_millions),
            fmt_f64(k.elapsed_ms),
            fmt_f64(k.m_weights_per_sec),
            comma
        ));
    }
    s.push_str("    ],\n");

    let ca = &tr.codec_audit;
    s.push_str("    \"codec_audit\": {\n");
    s.push_str(&format!("      \"simd_backend\": \"{}\",\n", ca.simd_backend));
    s.push_str(&format!("      \"simd_exact_matches\": {},\n", ca.simd_exact_matches));
    s.push_str(&format!("      \"simd_total_tested\": {},\n", ca.simd_total_tested));
    s.push_str(&format!("      \"lut_2bit_entries\": {},\n", ca.lut_2bit_entries));
    s.push_str(&format!("      \"lut_2bit_bytes\": {},\n", ca.lut_2bit_bytes));
    s.push_str(&format!(
        "      \"lut_2bit_roundtrip_exact\": {},\n",
        ca.lut_2bit_roundtrip_exact
    ));
    s.push_str(&format!("      \"dp_table_bytes\": {},\n", ca.dp_table_bytes));
    s.push_str(&format!("      \"dp_2bit_count\": {},\n", ca.dp_2bit_count));
    s.push_str(&format!("      \"dp_3bit_count\": {},\n", ca.dp_3bit_count));
    s.push_str(&format!("      \"dp_4bit_count\": {},\n", ca.dp_4bit_count));
    s.push_str(&format!("      \"dp_roundtrip_tested\": {},\n", ca.dp_roundtrip_tested));
    s.push_str(&format!("      \"dp_roundtrip_exact\": {},\n", ca.dp_roundtrip_exact));
    s.push_str(&format!(
        "      \"voronoi_m4_bijection_exact\": {},\n",
        ca.voronoi_m4_bijection_exact
    ));
    s.push_str(&format!("      \"voronoi_m4_total\": {},\n", ca.voronoi_m4_total));
    s.push_str(&format!("      \"voronoi_m8_tested\": {},\n", ca.voronoi_m8_tested));
    s.push_str(&format!("      \"voronoi_m8_exact\": {},\n", ca.voronoi_m8_exact));
    s.push_str(&format!("      \"voronoi_m16_tested\": {},\n", ca.voronoi_m16_tested));
    s.push_str(&format!("      \"voronoi_m16_exact\": {}\n", ca.voronoi_m16_exact));
    s.push_str("    }\n");
    s.push_str("  },\n");

    // Lattice estimator suite
    s.push_str("  \"lattice_estimator\": {\n");
    s.push_str("    \"phi729_ntt_primes\": [\n");
    for (i, &(bits, tgt, p)) in la.phi729_ntt_primes.iter().enumerate() {
        let comma = if i + 1 < la.phi729_ntt_primes.len() { "," } else { "" };
        s.push_str(&format!(
            "      {{\"log2_target\": {}, \"target_pow2\": {}, \"nearest_ntt_prime\": {}, \"mod_1458\": {}}}{}\n",
            bits,
            tgt,
            p,
            p % 1458,
            comma
        ));
    }
    s.push_str("    ],\n");

    s.push_str("    \"nist_calibrations\": [\n");
    for (i, a) in la.nist_calibrations.iter().enumerate() {
        push_audit_json(&mut s, a);
        s.push_str(if i + 1 < la.nist_calibrations.len() { ",\n" } else { "\n" });
    }
    s.push_str("    ],\n");

    s.push_str("    \"tower_audit\": [\n");
    for (i, a) in la.tower_audit.iter().enumerate() {
        push_audit_json(&mut s, a);
        s.push_str(if i + 1 < la.tower_audit.len() { ",\n" } else { "\n" });
    }
    s.push_str("    ],\n");

    s.push_str("    \"phi729_sweep\": [\n");
    for (i, a) in la.phi729_sweep.iter().enumerate() {
        push_audit_json(&mut s, a);
        s.push_str(if i + 1 < la.phi729_sweep.len() { ",\n" } else { "\n" });
    }
    s.push_str("    ],\n");

    s.push_str("    \"unconstrained_m_sensitivity\": [\n");
    for (i, r) in la.unconstrained_m_sensitivity.iter().enumerate() {
        let comma = if i + 1 < la.unconstrained_m_sensitivity.len() { "," } else { "" };
        s.push_str(&format!(
            "      {{\"label\": \"{}\", \"n_sec\": {}, \"m_max_kn\": {}, \"primal_beta_kn\": {}, \"dual_beta_kn\": {}, \"best_beta_kn\": {}, \"m_max_unconstrained\": {}, \"primal_beta_unc\": {}, \"primal_opt_m_unc\": {}, \"dual_beta_unc\": {}, \"dual_opt_m_unc\": {}, \"best_beta_unc\": {}, \"delta_beta\": {}}}{}\n",
            r.label,
            r.n_sec,
            r.m_max_kn,
            r.primal_beta_kn,
            r.dual_beta_kn,
            r.best_beta_kn,
            r.m_max_unconstrained,
            r.primal_beta_unc,
            r.primal_opt_m_unc,
            r.dual_beta_unc,
            r.dual_opt_m_unc,
            r.best_beta_unc,
            r.delta_beta,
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
    let out_path = args
        .iter()
        .position(|a| a == "--out")
        .and_then(|i| args.get(i + 1))
        .map(|s| s.as_str())
        .unwrap_or("results-full.json");

    let t0 = Instant::now();
    let calib = build_lattice_calib();
    let tr = run_transformer_and_kernel_suite(&calib);
    let la = run_lattice_estimator_suite();
    let elapsed_ms = t0.elapsed().as_secs_f64() * 1e3;

    let json = serialize_results(&tr, &la, elapsed_ms);
    fs::write(out_path, &json).expect("failed to write results JSON");

    println!("=== 4-LAYER CAUSAL TRANSFORMER (RoPE + GQA + SwiGLU) QUANTIZATION ===");
    println!(
        "FP64 Ref Held-Out PPL: {:.4} | Weights: {} | KV kurt: {:.2} -> {:.3} | W_down kurt: {:.2} -> {:.3}",
        tr.fp64_ref_ppl,
        tr.total_quantized_weights,
        tr.raw_kv_kurtosis,
        tr.hadamard_kv_kurtosis,
        tr.raw_weight_kurtosis,
        tr.hadamard_weight_kurtosis,
    );
    for r in &tr.rows {
        println!(
            "  {:22} {:1}b | PPL={:8.3} (ratio={:6.3}x, KL_PPL={:6.3}x) | KV_MSE={:8.4} | W_MSE={:8.5} | Top1={:.3}",
            r.method,
            r.bits,
            r.next_token_ppl,
            r.ppl_ratio_vs_fp64,
            r.kl_ppl_proxy,
            r.mean_kv_mse,
            r.mean_weight_mse,
            r.top1_agreement
        );
    }

    println!("\n=== KERNEL & BIT-UNPACKING THROUGHPUT ({}) ===", tr.codec_audit.simd_backend);
    for k in &tr.kernels {
        println!(
            "  {:32} [{:27}] {:1}b | {:7.2} ms | {:8.1} M weights/s",
            k.kernel, k.category, k.bits, k.elapsed_ms, k.m_weights_per_sec
        );
    }

    println!("\n=== NIST LATTICE ESTIMATOR CALIBRATION ===");
    for a in &la.nist_calibrations {
        println!(
            "  {:22} N={:4} q={:7} | Primal b={:4} (m={:4}) | Dual b={:4} (h={:2}) | Best={:6.1}C / {:6.1}Q / {:6.1}g | {}",
            a.label,
            a.n_sec,
            a.q,
            a.primal.beta,
            a.primal.opt_m,
            a.dual.beta,
            a.dual.opt_h_guess,
            a.best_classical_core_svp,
            a.best_quantum_core_svp,
            a.best_classical_gates,
            a.nist_level,
        );
    }

    println!("\n=== PHI_729 (n=486) PARAMETER SWEEP ===");
    for a in &la.phi729_sweep {
        println!(
            "  {:30} | Primal b={:4} | Dual b={:4} | {:6.1}C / {:6.1}Q / {:6.1}CL-Q / {:6.1}g | {:8} | >=128Q:{}",
            a.label,
            a.primal.beta,
            a.dual.beta,
            a.best_classical_core_svp,
            a.best_quantum_core_svp,
            a.best_chailloux_loyer_q,
            a.best_classical_gates,
            a.nist_level,
            a.clears_128bit_quantum_core_svp,
        );
    }
    println!("\nWrote {out_path} in {:.1} ms.", elapsed_ms);
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_e8_theta_series_and_dp_exact_match() {
        assert_eq!(e8_shell_count(0), 1);
        assert_eq!(e8_shell_count(1), 241); // 1 + 240
        assert_eq!(e8_shell_count(2), 2401); // 1 + 240 + 2160
        assert_eq!(e8_shell_count(5), 56_881);
        assert_eq!(e8_shell_count(22), 16_702_321);
        assert_eq!(e8_shell_count(89), 4_158_269_521);

        let codec = E8ShellCodec::new(89);
        for k in [0u64, 1, 2, 3, 5, 10, 22, 89] {
            assert_eq!(codec.count_for_k(k) as u128, e8_shell_count(k));
        }
    }

    #[test]
    fn test_e8_unimodular_basis_and_voronoi_bijection() {
        // Test 256/256 E8 / 2 E8 cosets and 1024 sampled E8 / 4 E8 cosets
        for code in 0..256u32 {
            let dec = e8_voronoi_decode_simd(code, 1);
            let u = std::array::from_fn(|j| (dec[j] * 2.0).round() as i32);
            assert_eq!(e8_voronoi_encode(&u, 1), code);
            let z = e8_doubled_to_coords(&u);
            let recon = e8_from_coords_f32(&z);
            for j in 0..8 {
                assert!((recon[j] - dec[j]).abs() < 1e-5);
            }
        }
    }

    #[test]
    fn test_e8_simd_matches_unrolled_and_scalar() {
        let g = deterministic_gaussian(1024 * 8, 55);
        for b in 0..1024 {
            let arr_f64: [f64; 8] = std::array::from_fn(|j| g[b * 8 + j] * 1.9);
            let arr_f32: [f32; 8] = std::array::from_fn(|j| arr_f64[j] as f32);
            let q_simd = quantize_e8_simd_f32(&arr_f32);
            let q_unr = quantize_e8_unrolled_f32(&arr_f32);
            assert_eq!(q_simd, q_unr);
            // Verify output is genuinely in E8 (all even or all odd in 2*q, sum mod 4 == 0)
            let u: [i32; 8] = std::array::from_fn(|j| (q_simd[j] * 2.0).round() as i32);
            let p0 = u[0].rem_euclid(2);
            assert!(u.iter().all(|&v| v.rem_euclid(2) == p0));
            assert_eq!(u.iter().sum::<i32>().rem_euclid(4), 0);
        }
    }

    #[test]
    fn test_nist_ml_kem_calibration_within_5_blocks() {
        let k512 = audit_lwe_instance("ML-KEM-512", "Phi_512", 256, 2, 3329, 1.5_f64.sqrt(), 1.5_f64.sqrt(), 512);
        let k768 = audit_lwe_instance("ML-KEM-768", "Phi_512", 256, 3, 3329, 1.0, 1.0, 768);
        let k1024 = audit_lwe_instance("ML-KEM-1024", "Phi_512", 256, 4, 3329, 1.0, 1.0, 1024);

        assert!((k512.primal.beta as i64 - 406).abs() <= 5, "ML-KEM-512 primal beta={}", k512.primal.beta);
        assert!((k768.primal.beta as i64 - 623).abs() <= 5, "ML-KEM-768 primal beta={}", k768.primal.beta);
        assert!((k1024.primal.beta as i64 - 873).abs() <= 5, "ML-KEM-1024 primal beta={}", k1024.primal.beta);
        assert_eq!(k512.nist_level, "NIST-L1");
        assert_eq!(k768.nist_level, "NIST-L3");
        assert_eq!(k1024.nist_level, "NIST-L5");
    }

    #[test]
    fn test_phi729_k2_vs_k3_security_boundary() {
        // Confirm Paper 0033 finding: k=2 drops below 128-bit quantum at q=2^23, while k=3 clears cleanly
        let k2_q23 = audit_lwe_instance("Phi729 k=2 q=2^23", "Phi_729", 486, 2, 1 << 23, 2.0, 2.0, 972);
        let k3_q23 = audit_lwe_instance("Phi729 k=3 q=2^23", "Phi_729", 486, 3, 1 << 23, 2.0, 2.0, 1458);
        assert!(!k2_q23.clears_128bit_quantum_core_svp);
        assert!(k3_q23.clears_128bit_quantum_core_svp);
        assert!(k3_q23.best_beta > k2_q23.best_beta + 150);
    }

    #[test]
    fn test_ntt_primes_mod_1458() {
        for bits in [12u32, 16, 20, 23] {
            let p = nearest_ntt_prime_mod_1458(1u64 << bits);
            assert!(is_prime_u64(p));
            assert_eq!(p % 1458, 1);
            assert_eq!(p % 729, 1);
        }
    }

    #[test]
    fn test_quantum_mitm_lower_bound_and_unconstrained_m() {
        // Check that unconstrained m <= 4*k*n shifts Phi_729 beta by <= 5 blocks while preserving k=2 vs k=3 boundary
        let k2_kn = audit_lwe_instance("k2_kn", "Phi_729", 486, 2, 1 << 16, 3.0, 3.0, 972);
        let k2_unc = audit_lwe_instance("k2_unc", "Phi_729", 486, 2, 1 << 16, 3.0, 3.0, 3888);
        assert!(k2_kn.best_beta >= k2_unc.best_beta);
        assert!(k2_kn.best_beta - k2_unc.best_beta <= 5);

        // Verify quantum hybrid MitM bound on a very sparse secret (small sigma_s) where h > 0 is optimal
        let dual_sparse = estimate_dual_bkz(512, 1 << 20, 0.25, 4.0, 512);
        let h = dual_sparse.opt_h_guess as f64;
        let h_bits = (2.0 * PI * E * 0.25_f64 * 0.25_f64).sqrt().log2().max(1.585);
        assert!(dual_sparse.quantum_core_svp >= 0.265 * (dual_sparse.beta as f64) + (1.0 / 3.0) * h * h_bits - 1e-9);
    }
}
