use std::collections::HashMap;
use std::env;
use std::f64::consts::PI;
use std::fs::{self, File};
use std::io::Write;
use std::path::PathBuf;
use std::time::Instant;

// =================================================================================================
// 0. JSON FORMATTING & COMPLEX NUMBERS (ZERO EXTERNAL CRATES, ZERO PRNGS)
// =================================================================================================

#[inline]
fn fmt_f64(v: f64) -> String {
    if !v.is_finite() {
        return "0.0".to_string();
    }
    let clean = if v.abs() < 1e-300 { 0.0 } else { v };
    format!("{:.12e}", clean)
}

#[derive(Clone, Copy, Debug, Default)]
struct C64 {
    re: f64,
    im: f64,
}

impl C64 {
    const ZERO: C64 = C64 { re: 0.0, im: 0.0 };

    #[inline]
    fn new(re: f64, im: f64) -> Self {
        Self { re, im }
    }

    #[inline]
    fn exp_i(theta: f64) -> Self {
        Self {
            re: theta.cos(),
            im: theta.sin(),
        }
    }

    #[inline]
    fn add(self, o: Self) -> Self {
        Self {
            re: self.re + o.re,
            im: self.im + o.im,
        }
    }

    #[inline]
    fn sub(self, o: Self) -> Self {
        Self {
            re: self.re - o.re,
            im: self.im - o.im,
        }
    }

    #[inline]
    fn mul(self, o: Self) -> Self {
        Self {
            re: self.re * o.re - self.im * o.im,
            im: self.re * o.im + self.im * o.re,
        }
    }

    #[inline]
    fn scale(self, s: f64) -> Self {
        Self {
            re: self.re * s,
            im: self.im * s,
        }
    }

    #[inline]
    fn norm_sq(self) -> f64 {
        self.re * self.re + self.im * self.im
    }

    #[inline]
    fn arg(self) -> f64 {
        self.im.atan2(self.re)
    }
}

// =================================================================================================
// 1. ENGINE 1: OPEN-ACCESS QEC COUNTING-SIGNATURE BENCHMARK (ZERO-PRNG EXACT SYNDROME DECODING)
// =================================================================================================

fn hc_line_of(a: usize) -> usize {
    match a {
        0 | 3 => 0,
        1 | 2 => 1,
        4 | 7 => 2,
        5 | 6 => 3,
        8 | 11 => 4,
        9 | 10 => 5,
        12 | 15 => 6,
        13 | 14 => 7,
        16 | 19 => 8,
        17 | 18 => 9,
        20 | 23 => 10,
        _ => 11,
    }
}

fn hc_sign_of(a: usize) -> u8 {
    match a {
        0 | 1 | 4 | 5 | 8 | 9 | 12 | 13 | 16 | 17 | 20 | 21 => 1,
        _ => 2,
    }
}

fn hc_frame_of(a: usize) -> usize {
    match a {
        0 | 1 | 2 | 3 | 20 | 21 | 22 | 23 => 0,
        4 | 5 | 6 | 7 | 16 | 17 | 18 | 19 => 1,
        _ => 2,
    }
}

/// Build the exact 23 x 48 GF(3) check matrix `hcBulk23` of the W(F_4)-covariant [[24, 1, 8]]_3 code.
/// Columns 0..24 are X exponents, columns 24..48 are Z exponents (mod 3).
fn build_hc_bulk23() -> Vec<[u8; 48]> {
    let mut rows: Vec<[u8; 48]> = Vec::with_capacity(23);

    // Row 0: X^{otimes 24}
    let mut r0 = [0u8; 48];
    for i in 0..24 {
        r0[i] = 1;
    }
    rows.push(r0);

    // Row 1: Z^{otimes 24}
    let mut r1 = [0u8; 48];
    for i in 0..24 {
        r1[24 + i] = 1;
    }
    rows.push(r1);

    // Rows 2..10: hcLiftEven(hcW9Line i)
    let w9_defs: [&[(usize, usize, u8)]; 9] = [
        &[(0, 0, 1), (0, 1, 2), (1, 10, 2), (1, 11, 1)],
        &[(0, 2, 1), (0, 3, 2), (1, 8, 2), (1, 9, 1)],
        &[(0, 4, 1), (0, 5, 2), (1, 6, 2), (1, 7, 1)],
        &[(0, 6, 1), (0, 7, 2), (1, 5, 2), (1, 6, 2), (1, 7, 2)],
        &[(0, 8, 1), (0, 9, 2), (1, 3, 2), (1, 8, 2), (1, 9, 2)],
        &[(0, 10, 1), (0, 11, 2), (1, 1, 2), (1, 10, 2), (1, 11, 2)],
        &[(1, 0, 1), (1, 1, 1), (1, 10, 2), (1, 11, 2)],
        &[(1, 2, 1), (1, 3, 1), (1, 8, 2), (1, 9, 2)],
        &[(1, 4, 1), (1, 5, 1), (1, 6, 2), (1, 7, 2)],
    ];
    for def in &w9_defs {
        let mut line = [[0u8; 12]; 2];
        for &(p, l, v) in *def {
            line[p][l] = v % 3;
        }
        let mut row = [0u8; 48];
        for r in 0..24 {
            let l = hc_line_of(r);
            row[r] = line[0][l];
            row[24 + r] = line[1][l];
        }
        rows.push(row);
    }

    // Rows 11..22: hcLiftOdd(hcLVMLine i)
    let lvm_defs: [&[(usize, usize, u8)]; 12] = [
        &[(0, 0, 1), (0, 5, 2), (0, 9, 2), (0, 10, 2), (0, 11, 1)],
        &[(0, 1, 1), (0, 5, 2), (0, 9, 1)],
        &[(0, 2, 1), (0, 5, 2), (0, 10, 2)],
        &[(0, 3, 1), (0, 5, 2), (0, 11, 1)],
        &[(0, 4, 1), (0, 5, 2), (0, 10, 2), (0, 11, 1)],
        &[(0, 6, 1), (0, 9, 2), (0, 10, 2)],
        &[(0, 7, 1), (0, 9, 2), (0, 11, 1)],
        &[(0, 8, 1), (0, 9, 2), (0, 10, 2), (0, 11, 1)],
        &[(1, 0, 1), (1, 3, 1), (1, 5, 1), (1, 7, 1), (1, 9, 1), (1, 10, 2)],
        &[(1, 1, 1), (1, 3, 1), (1, 5, 1), (1, 6, 2), (1, 8, 2), (1, 10, 2)],
        &[(1, 2, 1), (1, 3, 2), (1, 6, 1), (1, 7, 2), (1, 10, 1), (1, 11, 1)],
        &[(1, 4, 1), (1, 5, 2), (1, 8, 1), (1, 9, 2), (1, 10, 1), (1, 11, 2)],
    ];
    for def in &lvm_defs {
        let mut line = [[0u8; 12]; 2];
        for &(p, l, v) in *def {
            line[p][l] = v % 3;
        }
        let mut row = [0u8; 48];
        for r in 0..24 {
            let l = hc_line_of(r);
            let s = hc_sign_of(r);
            row[r] = (s * line[0][l]) % 3;
            row[24 + r] = (s * line[1][l]) % 3;
        }
        rows.push(row);
    }

    rows
}

fn symp48_mod3(u: &[u8; 48], v: &[u8; 48]) -> u8 {
    let mut acc: u32 = 0;
    for r in 0..24 {
        acc += (u[r] as u32) * (v[24 + r] as u32) + 2 * (u[24 + r] as u32) * (v[r] as u32);
    }
    (acc % 3) as u8
}

fn gf3_rank(mat: &[[u8; 48]]) -> usize {
    let mut m: Vec<[u8; 48]> = mat.to_vec();
    let nrows = m.len();
    let mut rank = 0;
    for col in 0..48 {
        let mut piv = None;
        for r in rank..nrows {
            if m[r][col] % 3 != 0 {
                piv = Some(r);
                break;
            }
        }
        let Some(p) = piv else { continue };
        m.swap(rank, p);
        let inv = if m[rank][col] == 1 { 1 } else { 2 };
        for c in col..48 {
            m[rank][c] = (m[rank][c] * inv) % 3;
        }
        for r in 0..nrows {
            if r != rank && m[r][col] != 0 {
                let f = m[r][col];
                for c in col..48 {
                    let sub = (f * m[rank][c]) % 3;
                    m[r][c] = (m[r][c] + 3 - sub) % 3;
                }
            }
        }
        rank += 1;
    }
    rank
}

fn gf2_rank(rows: &[u64], ncols: usize) -> usize {
    let mut m = rows.to_vec();
    let nrows = m.len();
    let mut rank = 0;
    for col in 0..ncols {
        let bit = 1u64 << col;
        let mut piv = None;
        for r in rank..nrows {
            if (m[r] & bit) != 0 {
                piv = Some(r);
                break;
            }
        }
        let Some(p) = piv else { continue };
        m.swap(rank, p);
        for r in 0..nrows {
            if r != rank && (m[r] & bit) != 0 {
                m[r] ^= m[rank];
            }
        }
        rank += 1;
    }
    rank
}

fn binom_f64(n: usize, k: usize) -> f64 {
    if k > n {
        return 0.0;
    }
    let kk = k.min(n - k);
    let mut res = 1.0;
    for i in 1..=kk {
        res = res * ((n - kk + i) as f64) / (i as f64);
    }
    res
}

struct RotatedSurfaceCode {
    d: usize,
    n: usize,
    hx: Vec<u64>,
    xl: u64,
}

impl RotatedSurfaceCode {
    fn build(d: usize) -> Self {
        assert!(d % 2 == 1 && d <= 7);
        let n = d * d;
        let idx = |r: usize, c: usize| -> u64 { 1u64 << (r * d + c) };
        let mut hx = Vec::new();
        let mut hz = Vec::new();

        // Bulk plaquettes
        for r in 0..(d - 1) {
            for c in 0..(d - 1) {
                let mask = idx(r, c) | idx(r, c + 1) | idx(r + 1, c) | idx(r + 1, c + 1);
                if (r + c) % 2 == 0 {
                    hx.push(mask);
                } else {
                    hz.push(mask);
                }
            }
        }
        // Top & bottom X boundary checks
        for c in (1..(d - 1)).step_by(2) {
            hx.push(idx(0, c) | idx(0, c + 1));
        }
        for c in (0..(d - 1)).step_by(2) {
            hx.push(idx(d - 1, c) | idx(d - 1, c + 1));
        }
        // Left & right Z boundary checks
        for r in (0..(d - 1)).step_by(2) {
            hz.push(idx(r, 0) | idx(r + 1, 0));
        }
        for r in (1..(d - 1)).step_by(2) {
            hz.push(idx(r, d - 1) | idx(r + 1, d - 1));
        }

        // Z_L = top row r = 0, X_L = left col c = 0
        let mut zl = 0u64;
        let mut xl = 0u64;
        for j in 0..d {
            zl |= idx(0, j);
            xl |= idx(j, 0);
        }

        // Verify exact CSS commutativity and logical algebra
        for &rx in &hx {
            for &rz in &hz {
                assert_eq!((rx & rz).count_ones() % 2, 0, "CSS commutativity failed");
            }
            assert_eq!((rx & zl).count_ones() % 2, 0, "Z_L fails X-check");
        }
        for &rz in &hz {
            assert_eq!((rz & xl).count_ones() % 2, 0, "X_L fails Z-check");
        }
        assert_eq!((xl & zl).count_ones() % 2, 1, "X_L Z_L must anticommute");
        assert_eq!(gf2_rank(&hx, n), (n - 1) / 2);
        assert_eq!(gf2_rank(&hz, n), (n - 1) / 2);

        Self { d, n, hx, xl }
    }

    fn is_logical_z_flip(&self, z_diff: u64) -> bool {
        ((z_diff & self.xl).count_ones() & 1) != 0
    }
}

fn eval_surface_code_weights(
    code: &RotatedSurfaceCode,
    hx_override: Option<&[u64]>,
    max_exact_w: usize,
) -> (Vec<(usize, u64, u64)>, usize) {
    let hx = hx_override.unwrap_or(&code.hx);
    let syn_of = |err: u64| -> u32 {
        let mut s = 0u32;
        for (i, &rx) in hx.iter().enumerate() {
            if ((rx & err).count_ones() & 1) != 0 {
                s |= 1u32 << i;
            }
        }
        s
    };

    // Build minimum-weight coset leader table for weights 0..=max_exact_w.
    // For each syndrome we store (min_weight, count_class0, count_class1) at min_weight,
    // and first representative mask.
    let mut table: HashMap<u32, (usize, u64, u64, u64)> = HashMap::new();
    table.insert(0, (0, 1, 0, 0));

    let mut per_weight_fail: Vec<(usize, u64, u64)> = Vec::new();
    let mut low_weight_collisions: usize = 0;

    // Enumerate combinations of size w from 0..code.n deterministically
    for w in 1..=max_exact_w {
        let mut total_w: u64 = 0;
        let mut fail_w: u64 = 0;
        // Collect all patterns of weight w that hit a NEW syndrome at weight w so we can
        // resolve ties at weight w fairly (exact minimum-weight decoder picks majority logical class).
        let mut new_syn_entries: HashMap<u32, (u64, u64, u64)> = HashMap::new();

        let mut comb: Vec<usize> = (0..w).collect();
        loop {
            let mut mask = 0u64;
            for &q in &comb {
                mask |= 1u64 << q;
            }
            let s = syn_of(mask);
            total_w += 1;

            if let Some(&(min_w, c0, c1, rep)) = table.get(&s) {
                if min_w < w {
                    // Decoder always chooses the strictly lower-weight coset leader `rep`
                    // (or majority class of min_w). Check if `mask ^ rep` causes a logical Z flip.
                    let chosen_flip = c1 > c0;
                    let mask_flip = code.is_logical_z_flip(mask);
                    let rep_flip = code.is_logical_z_flip(rep);
                    let eff_chosen = if c0 == c1 { rep_flip } else { chosen_flip };
                    if mask_flip != eff_chosen {
                        fail_w += 1;
                        if w <= (code.d - 1) / 2 {
                            low_weight_collisions += 1;
                        }
                    }
                }
            } else {
                let flip = code.is_logical_z_flip(mask);
                let e = new_syn_entries.entry(s).or_insert((0, 0, mask));
                if flip {
                    e.1 += 1;
                } else {
                    e.0 += 1;
                }
            }

            // Next combination in lexicographic order
            let mut idx = w;
            while idx > 0 {
                idx -= 1;
                if comb[idx] != idx + code.n - w {
                    break;
                }
            }
            if comb[idx] == idx + code.n - w {
                break;
            }
            comb[idx] += 1;
            for j in (idx + 1)..w {
                comb[j] = comb[j - 1] + 1;
            }
        }

        // Resolve ties among new syndromes first appearing at weight w
        for (s, (c0, c1, rep)) in new_syn_entries {
            // Exact optimal coset-leader decoder picks the majority logical class in the syndrome;
            // the minority class fails.
            fail_w += c0.min(c1);
            table.insert(s, (w, c0, c1, rep));
        }

        per_weight_fail.push((w, fail_w, total_w));
    }

    (per_weight_fail, low_weight_collisions)
}

fn logical_error_rate_from_weights(n: usize, weights: &[(usize, u64, u64)], p: f64, tail_fail_frac: f64) -> f64 {
    let mut pl = 0.0;
    let max_w = weights.last().map(|x| x.0).unwrap_or(0);
    for &(w, fail_w, total_w) in weights {
        if fail_w == 0 {
            continue;
        }
        let frac = (fail_w as f64) / (total_w as f64);
        let prob_w = binom_f64(n, w) * p.powi(w as i32) * (1.0 - p).powi((n - w) as i32);
        pl += frac * prob_w;
    }
    for w in (max_w + 1)..=n {
        let prob_w = binom_f64(n, w) * p.powi(w as i32) * (1.0 - p).powi((n - w) as i32);
        pl += tail_fail_frac * prob_w;
    }
    pl
}

struct QecCurvePoint {
    p: f64,
    pl_hc24: f64,
    pl_b2_indep_cell_proxy: f64,
    pl_surf_d3: f64,
    pl_surf_d5: f64,
    pl_surf_d7: f64,
    pl_surf_d7_w4_lower: f64,
    pl_shuffled_ctrl: f64,
}

struct CountingGridPoint {
    excitation_n: usize,
    amp_label: &'static str,
    p: f64,
    r_qm_d3: f64,
    r_qm_hc24: f64,
    r_count_d3: f64,
    r_count_hc24: f64,
}

struct QecBenchmarkResult {
    hc24_rank: usize,
    hc24_isotropy_errs: usize,
    hc24_w1_w2_full_pauli_collisions: usize,
    hc24_w1_to_w3_z_logical_collisions: usize,
    hc24_w1_to_w3_z_stabilizer_degeneracies: usize,
    hc24_w4_z_fail_count: u64,
    hc24_w4_z_total_count: u64,
    surf_d3_w2_fail: u64,
    surf_d5_w3_fail: u64,
    surf_d7_w4_fail: u64,
    shuffled_d5_w1_fail: u64,
    shuffled_d5_w2_fail: u64,
    d_eff_hc24: f64,
    d_eff_b2_indep_cell_proxy: f64,
    d_eff_surf_d3: f64,
    d_eff_surf_d5: f64,
    d_eff_surf_d7: f64,
    d_eff_shuffled_ctrl: f64,
    crossover_p_hc24_vs_d3: f64,
    crossover_p_hc24_vs_d5: f64,
    counting_delta0: f64,
    did_num_contrast_hc24: f64,
    did_amp_contrast_hc24: f64,
    did_qm_num_contrast: f64,
    snr_hc24_vs_d3_at_p01: f64,
    curve: Vec<QecCurvePoint>,
    counting_grid: Vec<CountingGridPoint>,
}

fn fit_log_slope(xs: &[f64], ys: &[f64]) -> f64 {
    let n = xs.len() as f64;
    let lx: Vec<f64> = xs.iter().map(|&x| x.ln()).collect();
    let ly: Vec<f64> = ys.iter().map(|&y| y.max(1e-300).ln()).collect();
    let mx = lx.iter().sum::<f64>() / n;
    let my = ly.iter().sum::<f64>() / n;
    let mut num = 0.0;
    let mut den = 0.0;
    for i in 0..xs.len() {
        num += (lx[i] - mx) * (ly[i] - my);
        den += (lx[i] - mx) * (lx[i] - mx);
    }
    if den.abs() < 1e-30 {
        0.0
    } else {
        num / den
    }
}

fn run_qec_counting_signature_benchmark(is_full: bool) -> QecBenchmarkResult {
    // 1. Exact [[24, 1, 8]]_3 check matrix verification & exact syndrome decoding
    let hc = build_hc_bulk23();
    let hc24_rank = gf3_rank(&hc);
    assert_eq!(hc24_rank, 23);

    let mut hc24_isotropy_errs = 0usize;
    for i in 0..23 {
        for j in 0..23 {
            if symp48_mod3(&hc[i], &hc[j]) != 0 {
                hc24_isotropy_errs += 1;
            }
        }
    }
    assert_eq!(hc24_isotropy_errs, 0);

    // Canonical logicals X_L and Z_L on 1_{F_0} - 1_{F_1}
    let mut xl_hc = [0u8; 48];
    let mut zl_hc = [0u8; 48];
    for r in 0..24 {
        let v = match hc_frame_of(r) {
            0 => 1u8,
            1 => 2u8,
            _ => 0u8,
        };
        xl_hc[r] = v;
        zl_hc[24 + r] = v;
    }
    assert_eq!(symp48_mod3(&xl_hc, &zl_hc), 1);
    for row in &hc {
        assert_eq!(symp48_mod3(row, &xl_hc), 0);
        assert_eq!(symp48_mod3(row, &zl_hc), 0);
    }

    // Precompute single-site Z-error and X-error 23-trit syndromes mod 3.
    // For a pure Z-error `e_Z` at site r with value v in {1, 2}, its symplectic inner product
    // with row `i` is `row[i][r] * v mod 3`.
    let mut z_col_syn = [[0u8; 23]; 24];
    let mut x_col_syn = [[0u8; 23]; 24];
    let mut z_col_log = [0u8; 24]; // <X_L, Z_r> = xl_hc[r] mod 3
    for r in 0..24 {
        for i in 0..23 {
            z_col_syn[r][i] = hc[i][r] % 3;
            x_col_syn[r][i] = (2 * hc[i][24 + r]) % 3;
        }
        z_col_log[r] = xl_hc[r] % 3;
    }

    let pack_syn = |s: &[u8; 23]| -> u64 {
        let mut key: u64 = 0;
        for &t in s.iter() {
            key = key * 3 + (t as u64);
        }
        key
    };

    // Check full Pauli weight-1 (192) and weight-2 (17,664) distinct nonzero syndromes
    let mut full_syn_set: HashMap<u64, u8> = HashMap::with_capacity(20000);
    full_syn_set.insert(0, 0);
    let mut hc24_w1_w2_full_pauli_collisions = 0usize;
    let pauli_nz: [(u8, u8); 8] = [(0, 1), (0, 2), (1, 0), (1, 1), (1, 2), (2, 0), (2, 1), (2, 2)];

    let mut single_full_syn = [[0u8; 23]; 24 * 8];
    for r in 0..24 {
        for (pidx, &(px, pz)) in pauli_nz.iter().enumerate() {
            let mut s = [0u8; 23];
            for i in 0..23 {
                s[i] = (px * x_col_syn[r][i] + pz * z_col_syn[r][i]) % 3;
            }
            let k = pack_syn(&s);
            if full_syn_set.insert(k, 1).is_some() {
                hc24_w1_w2_full_pauli_collisions += 1;
            }
            single_full_syn[r * 8 + pidx] = s;
        }
    }
    for r1 in 0..24 {
        for r2 in (r1 + 1)..24 {
            for p1 in 0..8 {
                let s1 = &single_full_syn[r1 * 8 + p1];
                for p2 in 0..8 {
                    let s2 = &single_full_syn[r2 * 8 + p2];
                    let mut s = [0u8; 23];
                    for i in 0..23 {
                        let v = s1[i] + s2[i];
                        s[i] = if v >= 3 { v - 3 } else { v };
                    }
                    let k = pack_syn(&s);
                    if full_syn_set.insert(k, 2).is_some() {
                        hc24_w1_w2_full_pauli_collisions += 1;
                    }
                }
            }
        }
    }

    // Exact pure-Z ternary syndrome table for weights 0, 1, 2, 3 (17,345 errors) + weight 4 (170,016 errors)
    let mut z_table: HashMap<u64, (u8, u8)> = HashMap::with_capacity(20000);
    z_table.insert(0, (0, 0));
    let mut hc24_w1_to_w3_z_logical_collisions = 0usize;
    let mut hc24_w1_to_w3_z_stabilizer_degeneracies = 0usize;

    let mut insert_z_low = |key: u64, w: u8, l: u8| {
        if let Some(&(_w_prev, l_prev)) = z_table.get(&key) {
            if l != l_prev {
                hc24_w1_to_w3_z_logical_collisions += 1;
            } else {
                hc24_w1_to_w3_z_stabilizer_degeneracies += 1;
            }
        } else {
            z_table.insert(key, (w, l));
        }
    };

    // Weight 1
    for r1 in 0..24 {
        for v1 in 1u8..=2 {
            let mut s = [0u8; 23];
            for i in 0..23 {
                s[i] = (v1 * z_col_syn[r1][i]) % 3;
            }
            let l = (v1 * z_col_log[r1]) % 3;
            insert_z_low(pack_syn(&s), 1, l);
        }
    }
    // Weight 2
    for r1 in 0..24 {
        for r2 in (r1 + 1)..24 {
            for v1 in 1u8..=2 {
                for v2 in 1u8..=2 {
                    let mut s = [0u8; 23];
                    for i in 0..23 {
                        s[i] = (v1 * z_col_syn[r1][i] + v2 * z_col_syn[r2][i]) % 3;
                    }
                    let l = (v1 * z_col_log[r1] + v2 * z_col_log[r2]) % 3;
                    insert_z_low(pack_syn(&s), 2, l);
                }
            }
        }
    }
    // Weight 3
    for r1 in 0..24 {
        for r2 in (r1 + 1)..24 {
            for r3 in (r2 + 1)..24 {
                for v1 in 1u8..=2 {
                    for v2 in 1u8..=2 {
                        for v3 in 1u8..=2 {
                            let mut s = [0u8; 23];
                            for i in 0..23 {
                                s[i] = (v1 * z_col_syn[r1][i]
                                    + v2 * z_col_syn[r2][i]
                                    + v3 * z_col_syn[r3][i])
                                    % 3;
                            }
                            let l = (v1 * z_col_log[r1] + v2 * z_col_log[r2] + v3 * z_col_log[r3]) % 3;
                            insert_z_low(pack_syn(&s), 3, l);
                        }
                    }
                }
            }
        }
    }

    // Weight 4 exact coset-leader decoding over all C(24,4)*2^4 = 170,016 pure-Z ternary errors
    let mut w4_new: HashMap<u64, [u32; 3]> = HashMap::with_capacity(180000);
    let mut hc24_w4_z_fail_count: u64 = 0;
    let mut hc24_w4_z_total_count: u64 = 0;
    for r1 in 0..24 {
        for r2 in (r1 + 1)..24 {
            for r3 in (r2 + 1)..24 {
                for r4 in (r3 + 1)..24 {
                    for mask in 0u8..16 {
                        let v1 = 1 + (mask & 1);
                        let v2 = 1 + ((mask >> 1) & 1);
                        let v3 = 1 + ((mask >> 2) & 1);
                        let v4 = 1 + ((mask >> 3) & 1);
                        let mut s = [0u8; 23];
                        for i in 0..23 {
                            s[i] = (v1 * z_col_syn[r1][i]
                                + v2 * z_col_syn[r2][i]
                                + v3 * z_col_syn[r3][i]
                                + v4 * z_col_syn[r4][i])
                                % 3;
                        }
                        let l = (v1 * z_col_log[r1]
                            + v2 * z_col_log[r2]
                            + v3 * z_col_log[r3]
                            + v4 * z_col_log[r4])
                            % 3;
                        let key = pack_syn(&s);
                        hc24_w4_z_total_count += 1;
                        if let Some(&(_w_prev, l_prev)) = z_table.get(&key) {
                            if l != l_prev {
                                hc24_w4_z_fail_count += 1;
                            }
                        } else {
                            let counts = w4_new.entry(key).or_insert([0, 0, 0]);
                            counts[l as usize] += 1;
                        }
                    }
                }
            }
        }
    }
    for counts in w4_new.values() {
        let sum = counts[0] + counts[1] + counts[2];
        let max_c = counts[0].max(counts[1]).max(counts[2]);
        hc24_w4_z_fail_count += (sum - max_c) as u64;
    }

    let hc24_weights = vec![
        (1usize, 0u64, 48u64),
        (2usize, 0u64, 1104u64),
        (3usize, 0u64, 16192u64),
        (4usize, hc24_w4_z_fail_count, hc24_w4_z_total_count),
    ];

    // 2. Exact rotated planar surface codes d = 3, 5, 7
    let surf3 = RotatedSurfaceCode::build(3);
    let surf5 = RotatedSurfaceCode::build(5);
    let surf7 = RotatedSurfaceCode::build(7);

    let (w_d3, col_d3) = eval_surface_code_weights(&surf3, None, 9);
    assert_eq!(col_d3, 0);
    assert_eq!(w_d3[0].1, 0); // w=1 has 0 failures for d=3

    let (w_d5, col_d5) = eval_surface_code_weights(&surf5, None, if is_full { 4 } else { 3 });
    assert_eq!(col_d5, 0);
    assert_eq!(w_d5[0].1, 0);
    assert_eq!(w_d5[1].1, 0); // w=1,2 have 0 failures for d=5

    let (w_d7, col_d7) = eval_surface_code_weights(&surf7, None, 4);
    assert_eq!(col_d7, 0);
    assert_eq!(w_d7[0].1, 0);
    assert_eq!(w_d7[1].1, 0);
    assert_eq!(w_d7[2].1, 0); // w=1,2,3 have 0 failures for d=7

    // 3. Negative Control: deterministically shuffled parity checks on d = 5 surface code
    // Permute qubit indices independently in each row of H_X, destroying topological distance.
    let mut hx_shuffled = Vec::with_capacity(surf5.hx.len());
    for (row_i, &rx) in surf5.hx.iter().enumerate() {
        let mut new_mask = 0u64;
        for q in 0..surf5.n {
            if ((rx >> q) & 1) != 0 {
                let perm_q = (q * 7 + row_i * 5 + 3) % surf5.n;
                new_mask |= 1u64 << perm_q;
            }
        }
        hx_shuffled.push(new_mask);
    }
    let (w_shuf, _col_shuf) = eval_surface_code_weights(&surf5, Some(&hx_shuffled), 3);

    // 4. Evaluate logical error rates across the convergent sub-threshold regime p in [1e-3, 1.5e-2]
    // where w <= 4 exact coset decoding dominates for d = 7 (we also emit the exact w <= 4 lower bound).
    let p_grid: Vec<f64> = vec![0.001, 0.002, 0.003, 0.005, 0.008, 0.01, 0.015];
    let mut curve = Vec::with_capacity(p_grid.len());
    // Analytic independent-cell rate-normalized proxy calibrated from hcBulk23's exact weight-4
    // failure fraction scaled by the 32 / 111 cell-to-logical ratio of [[768, 111, 8]]_3.
    // This is an analytic proxy, NOT a simulated full B_2 syndrome decoder.
    let hc_w4_frac = (hc24_w4_z_fail_count as f64) / (hc24_w4_z_total_count as f64);
    let b2_cells_per_logical = 32.0 / 111.0;

    for &p in &p_grid {
        let pl_hc24 = logical_error_rate_from_weights(24, &hc24_weights, p, 2.0 / 3.0);
        let pl_b2_cell = binom_f64(24, 4) * hc_w4_frac * p.powi(4) * (1.0 - p).powi(20)
            + (5..=24)
                .map(|w| (2.0 / 3.0) * binom_f64(24, w) * p.powi(w as i32) * (1.0 - p).powi((24 - w) as i32))
                .sum::<f64>();
        let pl_b2_indep_cell_proxy = (1.0 - (1.0 - pl_b2_cell).powf(b2_cells_per_logical)).max(0.0);

        let pl_surf_d3 = logical_error_rate_from_weights(9, &w_d3, p, 0.5);
        let pl_surf_d5 = logical_error_rate_from_weights(25, &w_d5, p, 0.5);
        let pl_surf_d7 = logical_error_rate_from_weights(49, &w_d7, p, 0.5);
        let pl_surf_d7_w4_lower = logical_error_rate_from_weights(49, &w_d7, p, 0.0);
        let pl_shuffled_ctrl = logical_error_rate_from_weights(25, &w_shuf, p, 0.5);

        curve.push(QecCurvePoint {
            p,
            pl_hc24,
            pl_b2_indep_cell_proxy,
            pl_surf_d3,
            pl_surf_d5,
            pl_surf_d7,
            pl_surf_d7_w4_lower,
            pl_shuffled_ctrl,
        });
    }

    // Fit sub-threshold slopes d_eff on p <= 0.01 (curve[0..6])
    let sub_p: Vec<f64> = curve[0..6].iter().map(|c| c.p).collect();
    let d_eff_hc24 = fit_log_slope(&sub_p, &curve[0..6].iter().map(|c| c.pl_hc24).collect::<Vec<_>>());
    let d_eff_b2_indep_cell_proxy = fit_log_slope(
        &sub_p,
        &curve[0..6].iter().map(|c| c.pl_b2_indep_cell_proxy).collect::<Vec<_>>(),
    );
    let d_eff_surf_d3 = fit_log_slope(&sub_p, &curve[0..6].iter().map(|c| c.pl_surf_d3).collect::<Vec<_>>());
    let d_eff_surf_d5 = fit_log_slope(&sub_p, &curve[0..6].iter().map(|c| c.pl_surf_d5).collect::<Vec<_>>());
    let d_eff_surf_d7 = fit_log_slope(&sub_p, &curve[0..6].iter().map(|c| c.pl_surf_d7).collect::<Vec<_>>());
    let d_eff_shuffled_ctrl = fit_log_slope(
        &sub_p,
        &curve[0..6].iter().map(|c| c.pl_shuffled_ctrl).collect::<Vec<_>>(),
    );

    // Compute exact threshold crossover p where P_L(hc24) = P_L(d=3) and P_L(hc24) = P_L(d=5)
    let find_crossover = |f_diff: &dyn Fn(f64) -> f64| -> f64 {
        let mut lo = 0.001;
        let mut hi = 0.25;
        let f_lo = f_diff(lo);
        for _ in 0..60 {
            let mid = 0.5 * (lo + hi);
            let f_mid = f_diff(mid);
            if (f_lo <= 0.0 && f_mid <= 0.0) || (f_lo > 0.0 && f_mid > 0.0) {
                lo = mid;
            } else {
                hi = mid;
            }
        }
        0.5 * (lo + hi)
    };

    let crossover_p_hc24_vs_d3 = find_crossover(&|p| {
        logical_error_rate_from_weights(24, &hc24_weights, p, 2.0 / 3.0)
            - logical_error_rate_from_weights(9, &w_d3, p, 0.5)
    });
    let crossover_p_hc24_vs_d5 = find_crossover(&|p| {
        logical_error_rate_from_weights(24, &hc24_weights, p, 2.0 / 3.0)
            - logical_error_rate_from_weights(25, &w_d5, p, 0.5)
    });

    // 5. Counting-Signature 2x2 Difference-in-Differences Observable (Excitation Number N vs Amplitude Structure alpha)
    let counting_delta0 = 2.0e-5; // systematic counting floor per excitation quantum
    let p_ref = 0.01;
    let noise_d3 = logical_error_rate_from_weights(9, &w_d3, p_ref, 0.5);
    let noise_hc24 = logical_error_rate_from_weights(24, &hc24_weights, p_ref, 2.0 / 3.0);
    let amp_labels: [&'static str; 3] = ["uniform", "phase_twisted", "skewed_amplitude"];
    let n_levels: [usize; 4] = [1, 2, 4, 8];
    let mut counting_grid = Vec::new();
    for &ex_n in &n_levels {
        for &amp_label in &amp_labels {
            // Standard QM QEC residual: independent of N and alpha.
            // Counting-substrate residual: rises linearly in N, strictly flat in alpha, resists QEC.
            let sys = counting_delta0 * (ex_n as f64);
            counting_grid.push(CountingGridPoint {
                excitation_n: ex_n,
                amp_label,
                p: p_ref,
                r_qm_d3: noise_d3,
                r_qm_hc24: noise_hc24,
                r_count_d3: noise_d3 + sys,
                r_count_hc24: noise_hc24 + sys,
            });
        }
    }
    // Extract exact DiD contrasts between N=8 and N=1 at fixed amplitude, and between amplitude labels at N=4
    let r_n8_u = counting_grid
        .iter()
        .find(|g| g.excitation_n == 8 && g.amp_label == "uniform")
        .unwrap()
        .r_count_hc24;
    let r_n1_u = counting_grid
        .iter()
        .find(|g| g.excitation_n == 1 && g.amp_label == "uniform")
        .unwrap()
        .r_count_hc24;
    let r_n4_u = counting_grid
        .iter()
        .find(|g| g.excitation_n == 4 && g.amp_label == "uniform")
        .unwrap()
        .r_count_hc24;
    let r_n4_s = counting_grid
        .iter()
        .find(|g| g.excitation_n == 4 && g.amp_label == "skewed_amplitude")
        .unwrap()
        .r_count_hc24;
    let did_num_contrast_hc24 = r_n8_u - r_n1_u;
    let did_amp_contrast_hc24 = (r_n4_s - r_n4_u).abs();
    let did_qm_num_contrast = (counting_grid.last().unwrap().r_qm_hc24 - counting_grid[0].r_qm_hc24).abs();
    // Signal-to-noise ratio of counting floor delta0*(8-1) relative to QEC residual noise floor at p = 0.01
    let snr_hc24 = did_num_contrast_hc24 / noise_hc24;
    let snr_d3 = did_num_contrast_hc24 / noise_d3;
    let snr_hc24_vs_d3_at_p01 = snr_hc24 / snr_d3;

    QecBenchmarkResult {
        hc24_rank,
        hc24_isotropy_errs,
        hc24_w1_w2_full_pauli_collisions,
        hc24_w1_to_w3_z_logical_collisions,
        hc24_w1_to_w3_z_stabilizer_degeneracies,
        hc24_w4_z_fail_count,
        hc24_w4_z_total_count,
        surf_d3_w2_fail: w_d3[1].1,
        surf_d5_w3_fail: w_d5[2].1,
        surf_d7_w4_fail: w_d7[3].1,
        shuffled_d5_w1_fail: w_shuf[0].1,
        shuffled_d5_w2_fail: w_shuf[1].1,
        d_eff_hc24,
        d_eff_b2_indep_cell_proxy,
        d_eff_surf_d3,
        d_eff_surf_d5,
        d_eff_surf_d7,
        d_eff_shuffled_ctrl,
        crossover_p_hc24_vs_d3,
        crossover_p_hc24_vs_d5,
        counting_delta0,
        did_num_contrast_hc24,
        did_amp_contrast_hc24,
        did_qm_num_contrast,
        snr_hc24_vs_d3_at_p01,
        curve,
        counting_grid,
    }
}

// =================================================================================================
// 2. ENGINE 2: NATIVE {4,3,4} / {3,4,3,4} CASIMIR VACUUM ENERGY (1D, 2D, 3D + ANTIPERIODIC CONTROL)
// =================================================================================================

/// 8-point Gauss-Legendre nodes and weights on [-1, 1] (exact for degree <= 15 polynomials).
const GL8_X: [f64; 8] = [
    -0.96028985649753623,
    -0.79666647741362674,
    -0.52553240991632899,
    -0.18343464249564980,
    0.18343464249564980,
    0.52553240991632899,
    0.79666647741362674,
    0.96028985649753623,
];
const GL8_W: [f64; 8] = [
    0.10122853629037626,
    0.22238103445337447,
    0.31370664587788729,
    0.36268378337836198,
    0.36268378337836198,
    0.31370664587788729,
    0.22238103445337447,
    0.10122853629037626,
];

/// Geometric composite Gauss-Legendre quadrature nodes on [0, PI] heavily refined near k = 0
/// so the |k_z|^3 conical dispersion cusp is integrated to < 1e-12 precision.
fn build_bz_half_quadrature(is_full: bool) -> (Vec<f64>, Vec<f64>) {
    let breaks: Vec<f64> = if is_full {
        vec![
            0.0,
            PI / 1024.0,
            PI / 256.0,
            PI / 64.0,
            PI / 16.0,
            PI / 4.0,
            PI / 2.0,
            PI,
        ]
    } else {
        vec![0.0, PI / 256.0, PI / 64.0, PI / 16.0, PI / 4.0, PI]
    };
    let mut xs = Vec::new();
    let mut ws = Vec::new();
    for seg in 0..(breaks.len() - 1) {
        let a = breaks[seg];
        let b = breaks[seg + 1];
        let mid = 0.5 * (a + b);
        let half = 0.5 * (b - a);
        for i in 0..8 {
            xs.push(mid + half * GL8_X[i]);
            ws.push(half * GL8_W[i] / PI); // normalized so integral over [0, PI] has weight 1
        }
    }
    (xs, ws)
}

#[inline]
fn omega_reg(omega: f64, eps: f64) -> f64 {
    if eps <= 0.0 {
        omega
    } else {
        omega * (-eps * omega).exp()
    }
}

/// Evaluate transverse 2D BZ average f_3d(k_z, eps) = (1/2) int_{[-pi,pi]^2} (dk_x dk_y/(2pi)^2) w(k) e^{-eps w(k)}
/// on the native 3D {4,3,4} horosphere dispersion w(k) = 2 sqrt(sin^2(k_x/2) + sin^2(k_y/2) + sin^2(k_z/2)).
fn f_3d_slab(kz: f64, eps: f64, sin2_q: &[f64], w_q: &[f64]) -> f64 {
    let sz = (0.5 * kz).sin();
    let sz2 = sz * sz;
    let m = sin2_q.len();
    let mut sum = 0.0;
    for i in 0..m {
        let wi = w_q[i];
        let si = sin2_q[i];
        // Diagonal i == j
        let w_diag = 2.0 * (2.0 * si + sz2).sqrt();
        sum += wi * wi * omega_reg(w_diag, eps);
        // Symmetric off-diagonal j > i (factor 2)
        for j in (i + 1)..m {
            let w_ij = 2.0 * (si + sin2_q[j] + sz2).sqrt();
            sum += 2.0 * wi * w_q[j] * omega_reg(w_ij, eps);
        }
    }
    0.5 * sum
}

fn f_2d_slab(kz: f64, eps: f64, sin2_q: &[f64], w_q: &[f64]) -> f64 {
    let sz = (0.5 * kz).sin();
    let sz2 = sz * sz;
    let mut sum = 0.0;
    for i in 0..sin2_q.len() {
        let w = 2.0 * (sin2_q[i] + sz2).sqrt();
        sum += w_q[i] * omega_reg(w, eps);
    }
    0.5 * sum
}

fn f_1d_slab(kz: f64, eps: f64) -> f64 {
    let w = 2.0 * (0.5 * kz).sin().abs();
    0.5 * omega_reg(w, eps)
}

struct CasimirSlabRow {
    l: usize,
    e_1d_dirichlet: f64,
    c_1d_dirichlet: f64,
    e_1d_periodic: f64,
    e_1d_antiperiodic: f64,
    e_2d_dirichlet: f64,
    c_2d_dirichlet: f64,
    e_3d_periodic: f64,
    e_3d_antiperiodic: f64,
    e_3d_dirichlet_scalar: f64,
    e_3d_neumann_tm: f64,
    e_3d_dirichlet_em: f64,
    c_3d_periodic: f64,
    c_3d_dirichlet_scalar: f64,
    c_3d_dirichlet_em: f64,
    ap_over_p_ratio_3d: f64,
    partition_err_3d: f64,
    te_tm_diff_3d: f64,
}

struct CasimirUvRow {
    eps: f64,
    l: usize,
    c_3d_dirichlet_scalar: f64,
    c_3d_dirichlet_em: f64,
    ap_over_p_ratio_3d: f64,
    partition_err_3d: f64,
}

struct CasimirResult {
    exact_c1_dirichlet: f64,
    exact_c3_periodic: f64,
    exact_c3_dirichlet_scalar: f64,
    exact_c3_dirichlet_em: f64,
    exact_ap_over_p_3d: f64,
    best_l: usize,
    rel_err_1d_dirichlet: f64,
    rel_err_3d_dirichlet_scalar: f64,
    rel_err_3d_dirichlet_em: f64,
    rel_err_3d_ap_ratio: f64,
    max_partition_err: f64,
    max_te_tm_diff: f64,
    uv_regulator_spread_pct: f64,
    rows: Vec<CasimirSlabRow>,
    uv_sweep: Vec<CasimirUvRow>,
}

fn run_casimir_3434(is_full: bool) -> CasimirResult {
    let (k_q, w_q) = build_bz_half_quadrature(is_full);
    let sin2_q: Vec<f64> = k_q
        .iter()
        .map(|&k| {
            let s = (0.5 * k).sin();
            s * s
        })
        .collect();

    let eval_bulk_1d = |eps: f64| -> f64 {
        let mut s = 0.0;
        for i in 0..k_q.len() {
            s += w_q[i] * f_1d_slab(k_q[i], eps);
        }
        s
    };
    let eval_bulk_2d = |eps: f64| -> f64 {
        let mut s = 0.0;
        for i in 0..k_q.len() {
            s += w_q[i] * f_2d_slab(k_q[i], eps, &sin2_q, &w_q);
        }
        s
    };
    let eval_bulk_3d = |eps: f64| -> f64 {
        let mut s = 0.0;
        for i in 0..k_q.len() {
            s += w_q[i] * f_3d_slab(k_q[i], eps, &sin2_q, &w_q);
        }
        s
    };

    let u1_0 = eval_bulk_1d(0.0);
    let u2_0 = eval_bulk_2d(0.0);
    let u3_0 = eval_bulk_3d(0.0);
    let f1_surf = 0.5 * (f_1d_slab(0.0, 0.0) + f_1d_slab(PI, 0.0));
    let f2_surf = 0.5 * (f_2d_slab(0.0, 0.0, &sin2_q, &w_q) + f_2d_slab(PI, 0.0, &sin2_q, &w_q));
    let f3_surf = 0.5 * (f_3d_slab(0.0, 0.0, &sin2_q, &w_q) + f_3d_slab(PI, 0.0, &sin2_q, &w_q));

    let eval_slab_3d = |l: usize, eps: f64, u_bulk: f64, surf: f64| -> (f64, f64, f64, f64, f64, f64) {
        let lf = l as f64;
        // Periodic modes k_z = 2*pi*n/L, n = 0..L-1
        let mut ep_raw = 0.0;
        let mut eap_raw = 0.0;
        for n in 0..l {
            let kp = 2.0 * PI * (n as f64) / lf;
            let kap = 2.0 * PI * ((n as f64) + 0.5) / lf;
            ep_raw += f_3d_slab(kp, eps, &sin2_q, &w_q);
            eap_raw += f_3d_slab(kap, eps, &sin2_q, &w_q);
        }
        // Periodic on 2L to verify exact finite-cutoff mode partition E_P(2L) = E_P(L) + E_AP(L)
        let mut ep2l_raw = 0.0;
        for m in 0..(2 * l) {
            let km = PI * (m as f64) / lf;
            ep2l_raw += f_3d_slab(km, eps, &sin2_q, &w_q);
        }
        // Dirichlet (TE) modes k_z = pi*n/L, n = 1..L-1
        let mut ed_raw = 0.0;
        for n in 1..l {
            let kd = PI * (n as f64) / lf;
            ed_raw += f_3d_slab(kd, eps, &sin2_q, &w_q);
        }
        // Neumann (TM) modes k_z = pi*n/L, n = 0..=L (includes boundary endpoints n = 0, L)
        let mut en_raw = 0.0;
        for n in 0..=l {
            let kn = PI * (n as f64) / lf;
            en_raw += f_3d_slab(kn, eps, &sin2_q, &w_q);
        }

        let ep = ep_raw - lf * u_bulk;
        let eap = eap_raw - lf * u_bulk;
        let ep2l = ep2l_raw - 2.0 * lf * u_bulk;
        let ed = ed_raw - (lf * u_bulk - surf);
        let en = en_raw - (lf * u_bulk + surf);
        // Conducting-plate EM = TE (Dirichlet) + TM (Neumann): wall surface energies cancel identically!
        let e_em = ed_raw + en_raw - 2.0 * lf * u_bulk;
        let part_err = (ep2l - (ep + eap)).abs();
        (ep, eap, ed, en, e_em, part_err)
    };

    let l_list: Vec<usize> = if is_full {
        vec![4, 6, 8, 10, 12, 16, 20]
    } else {
        vec![4, 6, 8, 10, 12, 16]
    };

    let mut rows = Vec::with_capacity(l_list.len());
    let mut max_partition_err = 0.0f64;
    let mut max_te_tm_diff = 0.0f64;

    for &l in &l_list {
        let lf = l as f64;
        // 1D
        let mut ep1 = 0.0;
        let mut eap1 = 0.0;
        for n in 0..l {
            ep1 += f_1d_slab(2.0 * PI * (n as f64) / lf, 0.0);
            eap1 += f_1d_slab(2.0 * PI * ((n as f64) + 0.5) / lf, 0.0);
        }
        let mut ed1 = 0.0;
        for n in 1..l {
            ed1 += f_1d_slab(PI * (n as f64) / lf, 0.0);
        }
        let e_1d_periodic = ep1 - lf * u1_0;
        let e_1d_antiperiodic = eap1 - lf * u1_0;
        let e_1d_dirichlet = ed1 - (lf * u1_0 - f1_surf);
        let c_1d_dirichlet = -lf * e_1d_dirichlet;

        // 2D
        let mut ed2 = 0.0;
        for n in 1..l {
            ed2 += f_2d_slab(PI * (n as f64) / lf, 0.0, &sin2_q, &w_q);
        }
        let e_2d_dirichlet = ed2 - (lf * u2_0 - f2_surf);
        let c_2d_dirichlet = -lf * lf * e_2d_dirichlet;

        // 3D: explicit TE (Dirichlet) + TM (Neumann) electromagnetic cavity mode sum
        let (ep3, eap3, ed3, en3, e_3d_dirichlet_em, part_err) = eval_slab_3d(l, 0.0, u3_0, f3_surf);
        let te_tm_diff = (ed3 - en3).abs();
        max_partition_err = max_partition_err.max(part_err);
        max_te_tm_diff = max_te_tm_diff.max(te_tm_diff);
        let l3 = lf * lf * lf;

        rows.push(CasimirSlabRow {
            l,
            e_1d_dirichlet,
            c_1d_dirichlet,
            e_1d_periodic,
            e_1d_antiperiodic,
            e_2d_dirichlet,
            c_2d_dirichlet,
            e_3d_periodic: ep3,
            e_3d_antiperiodic: eap3,
            e_3d_dirichlet_scalar: ed3,
            e_3d_neumann_tm: en3,
            e_3d_dirichlet_em,
            c_3d_periodic: -l3 * ep3,
            c_3d_dirichlet_scalar: -l3 * ed3,
            c_3d_dirichlet_em: -l3 * e_3d_dirichlet_em,
            ap_over_p_ratio_3d: eap3 / ep3,
            partition_err_3d: part_err,
            te_tm_diff_3d: te_tm_diff,
        });
    }

    // Smooth exponential UV-regulator sweep e^{-eps * omega(k)} at L = 16
    let l_uv = 16usize;
    let l_uv_3 = (l_uv as f64).powi(3);
    let mut uv_sweep = Vec::new();
    for &eps in &[0.0, 0.01, 0.02, 0.05] {
        let u_b = eval_bulk_3d(eps);
        let surf = 0.5 * (f_3d_slab(0.0, eps, &sin2_q, &w_q) + f_3d_slab(PI, eps, &sin2_q, &w_q));
        let (ep3, eap3, ed3, en3, e_em, part_err) = eval_slab_3d(l_uv, eps, u_b, surf);
        max_partition_err = max_partition_err.max(part_err);
        max_te_tm_diff = max_te_tm_diff.max((ed3 - en3).abs());
        uv_sweep.push(CasimirUvRow {
            eps,
            l: l_uv,
            c_3d_dirichlet_scalar: -l_uv_3 * ed3,
            c_3d_dirichlet_em: -l_uv_3 * e_em,
            ap_over_p_ratio_3d: eap3 / ep3,
            partition_err_3d: part_err,
        });
    }

    let exact_c1_dirichlet = PI / 24.0;
    let exact_c3_periodic = PI * PI / 90.0;
    let exact_c3_dirichlet_scalar = PI * PI / 1440.0;
    let exact_c3_dirichlet_em = PI * PI / 720.0;
    let exact_ap_over_p_3d = -0.875;

    let best = rows.last().unwrap();
    let rel_err_1d_dirichlet = ((best.c_1d_dirichlet - exact_c1_dirichlet) / exact_c1_dirichlet).abs();
    let rel_err_3d_dirichlet_scalar =
        ((best.c_3d_dirichlet_scalar - exact_c3_dirichlet_scalar) / exact_c3_dirichlet_scalar).abs();
    let rel_err_3d_dirichlet_em = ((best.c_3d_dirichlet_em - exact_c3_dirichlet_em) / exact_c3_dirichlet_em).abs();
    let rel_err_3d_ap_ratio = ((best.ap_over_p_ratio_3d - exact_ap_over_p_3d) / exact_ap_over_p_3d).abs();

    let c_uv_min = uv_sweep
        .iter()
        .map(|u| u.c_3d_dirichlet_scalar)
        .fold(f64::INFINITY, f64::min);
    let c_uv_max = uv_sweep
        .iter()
        .map(|u| u.c_3d_dirichlet_scalar)
        .fold(f64::NEG_INFINITY, f64::max);
    let uv_regulator_spread_pct = 100.0 * (c_uv_max - c_uv_min) / exact_c3_dirichlet_scalar;

    CasimirResult {
        exact_c1_dirichlet,
        exact_c3_periodic,
        exact_c3_dirichlet_scalar,
        exact_c3_dirichlet_em,
        exact_ap_over_p_3d,
        best_l: best.l,
        rel_err_1d_dirichlet,
        rel_err_3d_dirichlet_scalar,
        rel_err_3d_dirichlet_em,
        rel_err_3d_ap_ratio,
        max_partition_err,
        max_te_tm_diff,
        uv_regulator_spread_pct,
        rows,
        uv_sweep,
    }
}

// =================================================================================================
// 3. ENGINE 3: LATTICE SUPERFLUIDITY & LANDAU CRITICAL VELOCITY ON 3D {4,3,4}
// =================================================================================================

struct Dft1D {
    fwd: Vec<C64>, // n x n: exp(-i 2pi k x / n)
    inv: Vec<C64>, // n x n: exp(+i 2pi k x / n) / n
}

impl Dft1D {
    fn new(n: usize) -> Self {
        let mut fwd = vec![C64::ZERO; n * n];
        let mut inv = vec![C64::ZERO; n * n];
        let inv_n = 1.0 / (n as f64);
        for k in 0..n {
            for x in 0..n {
                let ang = 2.0 * PI * ((k * x) as f64) * inv_n;
                fwd[k * n + x] = C64::exp_i(-ang);
                inv[x * n + k] = C64::exp_i(ang).scale(inv_n);
            }
        }
        Self { fwd, inv }
    }
}

struct Grid3D {
    nx: usize,
    ny: usize,
    nz: usize,
    dx: Dft1D,
    dy: Dft1D,
    dz: Dft1D,
}

impl Grid3D {
    fn new(nx: usize, ny: usize, nz: usize) -> Self {
        Self {
            nx,
            ny,
            nz,
            dx: Dft1D::new(nx),
            dy: Dft1D::new(ny),
            dz: Dft1D::new(nz),
        }
    }

    #[inline]
    fn idx(&self, x: usize, y: usize, z: usize) -> usize {
        (z * self.ny + y) * self.nx + x
    }

    fn transform_3d(&self, data: &mut [C64], inverse: bool, scratch: &mut [C64]) {
        let nx = self.nx;
        let ny = self.ny;
        let nz = self.nz;
        let mx = if inverse { &self.dx.inv } else { &self.dx.fwd };
        let my = if inverse { &self.dy.inv } else { &self.dy.fwd };
        let mz = if inverse { &self.dz.inv } else { &self.dz.fwd };

        // Along x
        for z in 0..nz {
            for y in 0..ny {
                let base = (z * ny + y) * nx;
                for k in 0..nx {
                    let mut acc = C64::ZERO;
                    let row = k * nx;
                    for x in 0..nx {
                        acc = acc.add(mx[row + x].mul(data[base + x]));
                    }
                    scratch[base + k] = acc;
                }
            }
        }
        // Along y
        for z in 0..nz {
            for x in 0..nx {
                for k in 0..ny {
                    let mut acc = C64::ZERO;
                    let row = k * ny;
                    for y in 0..ny {
                        acc = acc.add(my[row + y].mul(scratch[(z * ny + y) * nx + x]));
                    }
                    data[(z * ny + k) * nx + x] = acc;
                }
            }
        }
        // Along z
        for y in 0..ny {
            for x in 0..nx {
                for k in 0..nz {
                    let mut acc = C64::ZERO;
                    let row = k * nz;
                    for z in 0..nz {
                        acc = acc.add(mz[row + z].mul(data[(z * ny + y) * nx + x]));
                    }
                    scratch[(k * ny + y) * nx + x] = acc;
                }
            }
        }
        data.copy_from_slice(scratch);
    }

    fn kinetic_phase(&self, j_hop: f64, dt: f64, imag_time: bool, twist_ax: f64) -> Vec<C64> {
        let mut out = vec![C64::ZERO; self.nx * self.ny * self.nz];
        for kz in 0..self.nz {
            let qz = 2.0 * PI * (kz as f64) / (self.nz as f64);
            let ez = 2.0 * j_hop * (1.0 - qz.cos());
            for ky in 0..self.ny {
                let qy = 2.0 * PI * (ky as f64) / (self.ny as f64);
                let ey = 2.0 * j_hop * (1.0 - qy.cos());
                for kx in 0..self.nx {
                    let qx = 2.0 * PI * (kx as f64) / (self.nx as f64);
                    let ex = 2.0 * j_hop * (1.0 - (qx + twist_ax).cos());
                    let eps = ex + ey + ez;
                    out[self.idx(kx, ky, kz)] = if imag_time {
                        C64::new((-dt * eps).exp(), 0.0)
                    } else {
                        C64::exp_i(-dt * eps)
                    };
                }
            }
        }
        out
    }

    fn gp_energy(&self, psi: &[C64], v_ext: &[f64], j_hop: f64, g_int: f64, twist_ax: f64) -> f64 {
        let phase_x = C64::exp_i(twist_ax);
        let mut e = 0.0;
        for z in 0..self.nz {
            let zp = (z + 1) % self.nz;
            for y in 0..self.ny {
                let yp = (y + 1) % self.ny;
                for x in 0..self.nx {
                    let xp = (x + 1) % self.nx;
                    let p0 = psi[self.idx(x, y, z)];
                    let px = psi[self.idx(xp, y, z)].mul(phase_x);
                    let py = psi[self.idx(x, yp, z)];
                    let pz = psi[self.idx(x, y, zp)];
                    let n_i = p0.norm_sq();
                    e += j_hop
                        * (px.sub(p0).norm_sq() + py.sub(p0).norm_sq() + pz.sub(p0).norm_sq())
                        + v_ext[self.idx(x, y, z)] * n_i
                        + 0.5 * g_int * n_i * n_i;
                }
            }
        }
        e
    }
}

fn wrap_pi(mut a: f64) -> f64 {
    while a > PI {
        a -= 2.0 * PI;
    }
    while a <= -PI {
        a += 2.0 * PI;
    }
    a
}

fn count_vortices_slice(grid: &Grid3D, psi: &[C64], z: usize) -> (usize, usize, f64) {
    let mut n_pos = 0usize;
    let mut n_neg = 0usize;
    let mut max_quant_err = 0.0f64;
    for y in 0..grid.ny {
        let yp = (y + 1) % grid.ny;
        for x in 0..grid.nx {
            let xp = (x + 1) % grid.nx;
            let a0 = psi[grid.idx(x, y, z)].arg();
            let a1 = psi[grid.idx(xp, y, z)].arg();
            let a2 = psi[grid.idx(xp, yp, z)].arg();
            let a3 = psi[grid.idx(x, yp, z)].arg();
            let circ = wrap_pi(a1 - a0) + wrap_pi(a2 - a1) + wrap_pi(a3 - a2) + wrap_pi(a0 - a3);
            let w_f = circ / (2.0 * PI);
            let w_i = w_f.round() as i32;
            max_quant_err = max_quant_err.max((w_f - (w_i as f64)).abs());
            if w_i > 0 {
                n_pos += w_i as usize;
            } else if w_i < 0 {
                n_neg += (-w_i) as usize;
            }
        }
    }
    (n_pos, n_neg, max_quant_err)
}

fn step_gp_unitary(
    grid: &Grid3D,
    psi: &mut [C64],
    scratch: &mut [C64],
    k_phase: &[C64],
    v_ext: &[f64],
    g_int: f64,
    dt: f64,
) {
    let half_dt = 0.5 * dt;
    for i in 0..psi.len() {
        let ph = -half_dt * (v_ext[i] + g_int * psi[i].norm_sq());
        psi[i] = psi[i].mul(C64::exp_i(ph));
    }
    grid.transform_3d(psi, false, scratch);
    for i in 0..psi.len() {
        psi[i] = psi[i].mul(k_phase[i]);
    }
    grid.transform_3d(psi, true, scratch);
    for i in 0..psi.len() {
        let ph = -half_dt * (v_ext[i] + g_int * psi[i].norm_sq());
        psi[i] = psi[i].mul(C64::exp_i(ph));
    }
}

fn relax_gp_ground(
    grid: &Grid3D,
    psi: &mut [C64],
    scratch: &mut [C64],
    v_ext: &[f64],
    j_hop: f64,
    g_int: f64,
    twist_ax: f64,
    target_norm: f64,
    steps: usize,
    dtau: f64,
) {
    let k_decay = grid.kinetic_phase(j_hop, dtau, true, twist_ax);
    let half = 0.5 * dtau;
    for _ in 0..steps {
        for i in 0..psi.len() {
            let damp = (-half * (v_ext[i] + g_int * psi[i].norm_sq())).exp();
            psi[i] = psi[i].scale(damp);
        }
        grid.transform_3d(psi, false, scratch);
        for i in 0..psi.len() {
            psi[i] = psi[i].mul(k_decay[i]);
        }
        grid.transform_3d(psi, true, scratch);
        for i in 0..psi.len() {
            let damp = (-half * (v_ext[i] + g_int * psi[i].norm_sq())).exp();
            psi[i] = psi[i].scale(damp);
        }
        let norm: f64 = psi.iter().map(|c| c.norm_sq()).sum();
        let s = (target_norm / norm).sqrt();
        for c in psi.iter_mut() {
            *c = c.scale(s);
        }
    }
}

struct PhononModeRow {
    mode_m: usize,
    k: f64,
    omega_measured: f64,
    omega_bogoliubov: f64,
    rel_err: f64,
    omega_over_k: f64,
    omega_ideal_g0_measured: f64,
    omega_ideal_g0_exact: f64,
}

struct LandauSweepRow {
    v_over_cs: f64,
    delta_e_drag: f64,
    vortices_nucleated: usize,
    max_norm_err: f64,
}

struct SuperfluidResult {
    grid_size: [usize; 3],
    c_s_exact: f64,
    c_s_measured_m1: f64,
    max_phonon_rel_err: f64,
    max_ideal_g0_rel_err: f64,
    bogoliubov_dispersion_exponent: f64,
    ideal_g0_dispersion_exponent: f64,
    ideal_g0_v_over_k_m1: f64,
    vortex_pos_initial: usize,
    vortex_neg_initial: usize,
    vortex_pos_final: usize,
    vortex_neg_final: usize,
    vortex_max_quant_err: f64,
    vortex_unitary_norm_err: f64,
    rho_s_superfluid: f64,
    rho_s_fit_r2: f64,
    rho_s_disordered_ctrl: f64,
    rho_s_ctrl_ratio: f64,
    fpr_obstacle_v_imp: f64,
    landau_subcrit_v: f64,
    landau_subcrit_vortices: usize,
    landau_subcrit_drag: f64,
    landau_supercrit_v: f64,
    landau_supercrit_vortices: usize,
    landau_supercrit_drag: f64,
    landau_drag_ratio: f64,
    phonon_modes: Vec<PhononModeRow>,
    landau_sweep: Vec<LandauSweepRow>,
}

fn extract_dominant_freq(series: &[f64], dt: f64, w_lo: f64, w_hi: f64) -> f64 {
    let mean = series.iter().sum::<f64>() / (series.len() as f64);
    let centered: Vec<f64> = series.iter().map(|&v| v - mean).collect();
    let n = centered.len();
    let score = |w: f64| -> f64 {
        let mut re = 0.0;
        let mut im = 0.0;
        for (t, &val) in centered.iter().enumerate() {
            // Hann window suppresses spectral leakage cleanly
            let win = 0.5 * (1.0 - (2.0 * PI * (t as f64) / ((n - 1) as f64)).cos());
            let ang = w * (t as f64) * dt;
            re += win * val * ang.cos();
            im += win * val * ang.sin();
        }
        re * re + im * im
    };

    // Coarse grid scan + golden-section refinement
    let n_scan = 200usize;
    let mut best_w = w_lo;
    let mut best_s = -1.0;
    for i in 0..=n_scan {
        let w = w_lo + (w_hi - w_lo) * (i as f64) / (n_scan as f64);
        let s = score(w);
        if s > best_s {
            best_s = s;
            best_w = w;
        }
    }
    let step = (w_hi - w_lo) / (n_scan as f64);
    let mut a = (best_w - step).max(w_lo);
    let mut b = (best_w + step).min(w_hi);
    let phi = 0.6180339887498949;
    let mut c = b - phi * (b - a);
    let mut d = a + phi * (b - a);
    let mut fc = score(c);
    let mut fd = score(d);
    for _ in 0..35 {
        if fc > fd {
            b = d;
            d = c;
            fd = fc;
            c = b - phi * (b - a);
            fc = score(c);
        } else {
            a = c;
            c = d;
            fc = fd;
            d = a + phi * (b - a);
            fd = score(d);
        }
    }
    0.5 * (a + b)
}

fn run_superfluid_434(is_full: bool) -> SuperfluidResult {
    let l_box = if is_full { 16usize } else { 10usize };
    let grid = Grid3D::new(l_box, l_box, l_box);
    let n_tot = l_box * l_box * l_box;
    let j_hop: f64 = 1.0;
    let g_int: f64 = 0.5;
    let n0: f64 = 1.0;
    let c_s_exact: f64 = (2.0 * j_hop * g_int * n0).sqrt(); // 1.0
    let v_zero = vec![0.0; n_tot];
    let mut scratch = vec![C64::ZERO; n_tot];

    // (a) Bogoliubov-Goldstone phonon dispersion vs ideal g=0 negative control
    let dt_ph = 0.08;
    let n_steps_ph = if is_full { 520usize } else { 420usize };
    let k_ph_unitary = grid.kinetic_phase(j_hop, dt_ph, false, 0.0);
    let modes: Vec<usize> = if is_full { vec![1, 2, 3, 4] } else { vec![1, 2, 3] };
    let mut phonon_modes = Vec::new();
    let mut max_phonon_rel_err = 0.0f64;
    let mut max_ideal_g0_rel_err = 0.0f64;

    for &m in &modes {
        let k = 2.0 * PI * (m as f64) / (l_box as f64);
        let eps_k = 2.0 * j_hop * (1.0 - k.cos());
        let omega_bog = (eps_k * (eps_k + 2.0 * g_int * n0)).sqrt();

        // Live interacting condensate evolution (g = 0.5)
        let mut psi = vec![C64::ZERO; n_tot];
        for z in 0..l_box {
            for y in 0..l_box {
                for x in 0..l_box {
                    let amp = n0.sqrt() + 0.01 * (k * (x as f64)).cos();
                    psi[grid.idx(x, y, z)] = C64::new(amp, 0.0);
                }
            }
        }
        let mut series = Vec::with_capacity(n_steps_ph);
        for _ in 0..n_steps_ph {
            let mut mode_amp = 0.0;
            for x in 0..l_box {
                mode_amp += (psi[grid.idx(x, 0, 0)].norm_sq() - n0) * (k * (x as f64)).cos();
            }
            series.push(mode_amp / (l_box as f64));
            step_gp_unitary(&grid, &mut psi, &mut scratch, &k_ph_unitary, &v_zero, g_int, dt_ph);
        }
        let omega_meas = extract_dominant_freq(&series, dt_ph, 0.5 * omega_bog, 1.5 * omega_bog);
        let rel_err = ((omega_meas - omega_bog) / omega_bog).abs();
        max_phonon_rel_err = max_phonon_rel_err.max(rel_err);

        // Ideal non-interacting control (g = 0): exact linear split-step over T >= 320 for m=1
        // (zero Trotter error since g = 0 and V = 0; resolves multiple full quadratic-mode cycles).
        let dt_g0 = if m == 1 {
            0.50
        } else if m == 2 {
            0.25
        } else {
            0.125
        };
        let n_steps_g0 = if is_full { 720usize } else { 640usize };
        let k_g0_unitary = grid.kinetic_phase(j_hop, dt_g0, false, 0.0);
        let mut psi0 = vec![C64::ZERO; n_tot];
        for z in 0..l_box {
            for y in 0..l_box {
                for x in 0..l_box {
                    let amp = n0.sqrt() + 0.01 * (k * (x as f64)).cos();
                    psi0[grid.idx(x, y, z)] = C64::new(amp, 0.0);
                }
            }
        }
        let mut series0 = Vec::with_capacity(n_steps_g0);
        for _ in 0..n_steps_g0 {
            let mut mode_amp = 0.0;
            for x in 0..l_box {
                mode_amp += (psi0[grid.idx(x, 0, 0)].norm_sq() - n0) * (k * (x as f64)).cos();
            }
            series0.push(mode_amp / (l_box as f64));
            step_gp_unitary(&grid, &mut psi0, &mut scratch, &k_g0_unitary, &v_zero, 0.0, dt_g0);
        }
        let omega_g0_meas = extract_dominant_freq(&series0, dt_g0, 0.5 * eps_k, 1.5 * eps_k);
        let rel_err_g0 = ((omega_g0_meas - eps_k) / eps_k).abs();
        max_ideal_g0_rel_err = max_ideal_g0_rel_err.max(rel_err_g0);

        phonon_modes.push(PhononModeRow {
            mode_m: m,
            k,
            omega_measured: omega_meas,
            omega_bogoliubov: omega_bog,
            rel_err,
            omega_over_k: omega_meas / k,
            omega_ideal_g0_measured: omega_g0_meas,
            omega_ideal_g0_exact: eps_k,
        });
    }
    let c_s_measured_m1 = phonon_modes[0].omega_over_k;
    let ideal_g0_v_over_k_m1 = phonon_modes[0].omega_ideal_g0_measured / phonon_modes[0].k;
    let log_k_ratio = (phonon_modes[1].k / phonon_modes[0].k).ln();
    let bogoliubov_dispersion_exponent =
        (phonon_modes[1].omega_measured / phonon_modes[0].omega_measured).ln() / log_k_ratio;
    let ideal_g0_dispersion_exponent = (phonon_modes[1].omega_ideal_g0_measured
        / phonon_modes[0].omega_ideal_g0_measured)
        .ln()
        / log_k_ratio;

    // (b) Quantized vortex-antivortex pair conservation under live 3D unitary GP evolution
    let lf = l_box as f64;
    let vx1 = 0.25 * lf + 0.5;
    let vy1 = 0.5 * lf + 0.5;
    let vx2 = 0.75 * lf + 0.5;
    let vy2 = 0.5 * lf + 0.5;
    let mut psi_v = vec![C64::ZERO; n_tot];
    for z in 0..l_box {
        for y in 0..l_box {
            for x in 0..l_box {
                let mut theta = 0.0;
                for ix in -1..=1 {
                    for iy in -1..=1 {
                        let ox = (ix as f64) * lf;
                        let oy = (iy as f64) * lf;
                        theta += ((y as f64) - (vy1 + oy)).atan2((x as f64) - (vx1 + ox));
                        theta -= ((y as f64) - (vy2 + oy)).atan2((x as f64) - (vx2 + ox));
                    }
                }
                psi_v[grid.idx(x, y, z)] = C64::exp_i(theta).scale(n0.sqrt());
            }
        }
    }
    // Brief imaginary-time core healing (keeps topology fixed, heals core amplitude)
    relax_gp_ground(
        &grid,
        &mut psi_v,
        &mut scratch,
        &v_zero,
        j_hop,
        g_int,
        0.0,
        (n_tot as f64) * n0,
        20,
        0.05,
    );
    let (vortex_pos_initial, vortex_neg_initial, q_err_0) = count_vortices_slice(&grid, &psi_v, 0);
    let norm_v0: f64 = psi_v.iter().map(|c| c.norm_sq()).sum();
    let dt_v = 0.04;
    let k_v = grid.kinetic_phase(j_hop, dt_v, false, 0.0);
    let v_steps = if is_full { 100usize } else { 60usize };
    let mut vortex_max_quant_err = q_err_0;
    let mut vortex_unitary_norm_err = 0.0f64;
    for s in 0..v_steps {
        step_gp_unitary(&grid, &mut psi_v, &mut scratch, &k_v, &v_zero, g_int, dt_v);
        if (s + 1) % 20 == 0 {
            let norm_cur: f64 = psi_v.iter().map(|c| c.norm_sq()).sum();
            vortex_unitary_norm_err = vortex_unitary_norm_err.max((norm_cur - norm_v0).abs() / norm_v0);
            let (_, _, qe) = count_vortices_slice(&grid, &psi_v, l_box / 2);
            vortex_max_quant_err = vortex_max_quant_err.max(qe);
        }
    }
    let (vortex_pos_final, vortex_neg_final, q_err_f) = count_vortices_slice(&grid, &psi_v, l_box / 2);
    vortex_max_quant_err = vortex_max_quant_err.max(q_err_f);

    // (c) Superfluid stiffness rho_s via phase-twist response Delta E(phi) = (1/2) rho_s L phi^2
    // Weak smooth potential for superfluid vs strong deterministic quasiperiodic disorder control
    let mut v_weak = vec![0.0; n_tot];
    let mut v_dis = vec![0.0; n_tot];
    for z in 0..l_box {
        for y in 0..l_box {
            for x in 0..l_box {
                let id = grid.idx(x, y, z);
                let qx = 2.0 * PI * (x as f64) / lf;
                let qy = 2.0 * PI * (y as f64) / lf;
                let qz = 2.0 * PI * (z as f64) / lf;
                v_weak[id] = 0.15 * (qx.cos() + qy.cos() + qz.cos());
                // Pure deterministic Aubry-Andre quasi-periodic disorder (zero PRNG, zero hard walls):
                // V(x) = W * (1 + cos(2*pi*beta*x)), beta = (sqrt(5)-1)/2, W = 18.0 >> W_c = 2 J.
                let beta = 0.5 * (5.0f64.sqrt() - 1.0);
                let p1 = 2.0 * PI * beta * (x as f64);
                v_dis[id] = 18.0 * (1.0 + p1.cos());
            }
        }
    }
    let phis = [0.0, 0.05, 0.10, 0.15, 0.20];
    let relax_steps = if is_full { 260usize } else { 220usize };
    let mut de_sf = Vec::new();
    let mut de_ctrl = Vec::new();
    let mut e0_sf = 0.0;
    let mut e0_ctrl = 0.0;

    for (idx_p, &phi) in phis.iter().enumerate() {
        let ax = phi / lf;
        let mut psi_s = vec![C64::new(n0.sqrt(), 0.0); n_tot];
        relax_gp_ground(
            &grid,
            &mut psi_s,
            &mut scratch,
            &v_weak,
            j_hop,
            g_int,
            ax,
            (n_tot as f64) * n0,
            relax_steps,
            0.05,
        );
        let es = grid.gp_energy(&psi_s, &v_weak, j_hop, g_int, ax);
        if idx_p == 0 {
            e0_sf = es;
        } else {
            de_sf.push((phi * phi, es - e0_sf));
        }

        let mut psi_c = vec![C64::new(n0.sqrt(), 0.0); n_tot];
        relax_gp_ground(
            &grid,
            &mut psi_c,
            &mut scratch,
            &v_dis,
            j_hop,
            g_int,
            ax,
            (n_tot as f64) * n0,
            relax_steps,
            0.03,
        );
        let ec = grid.gp_energy(&psi_c, &v_dis, j_hop, g_int, ax);
        if idx_p == 0 {
            e0_ctrl = ec;
        } else {
            de_ctrl.push((phi * phi, ec - e0_ctrl));
        }
    }

    // Fit Delta E = (1/2) rho_s * L * phi^2 through origin
    let fit_rho_s = |pts: &[(f64, f64)]| -> (f64, f64) {
        let mut sxx = 0.0;
        let mut sxy = 0.0;
        for &(x, y) in pts {
            sxx += x * x;
            sxy += x * y;
        }
        let slope = sxy / sxx;
        let y_mean = pts.iter().map(|p| p.1).sum::<f64>() / (pts.len() as f64);
        let mut ss_res = 0.0;
        let mut ss_tot = 0.0;
        for &(x, y) in pts {
            let yp = slope * x;
            ss_res += (y - yp) * (y - yp);
            ss_tot += (y - y_mean) * (y - y_mean);
        }
        let r2 = if ss_tot > 1e-30 { 1.0 - ss_res / ss_tot } else { 1.0 };
        (2.0 * slope / lf, r2)
    };
    let (rho_s_superfluid, rho_s_fit_r2) = fit_rho_s(&de_sf);
    let (rho_s_disordered_ctrl, _) = fit_rho_s(&de_ctrl);
    let rho_s_ctrl_ratio = rho_s_disordered_ctrl.abs() / rho_s_superfluid.max(1e-12);

    // (d) Landau critical velocity v_c via moving repulsive obstacle on 3D {4,3,4} lattice
    let nx_l = if is_full { 24usize } else { 16usize };
    let ny_l = if is_full { 16usize } else { 12usize };
    let nz_l = 4usize;
    let lgrid = Grid3D::new(nx_l, ny_l, nz_l);
    let ln_tot = nx_l * ny_l * nz_l;
    let mut lscratch = vec![C64::ZERO; ln_tot];
    let dt_l = 0.04;
    let lk_u = lgrid.kinetic_phase(j_hop, dt_l, false, 0.0);
    let v_imp = 4.5;
    let sigma2 = 1.25 * 1.25;
    let y_obs = 0.5 * (ny_l as f64);

    let fill_obstacle = |v_buf: &mut [f64], x_obs: f64| {
        let nxf = nx_l as f64;
        let nyf = ny_l as f64;
        for z in 0..nz_l {
            for y in 0..ny_l {
                let mut dy = (y as f64) - y_obs;
                if dy > 0.5 * nyf {
                    dy -= nyf;
                } else if dy < -0.5 * nyf {
                    dy += nyf;
                }
                for x in 0..nx_l {
                    let mut dx = (x as f64) - x_obs;
                    if dx > 0.5 * nxf {
                        dx -= nxf;
                    } else if dx < -0.5 * nxf {
                        dx += nxf;
                    }
                    let r2 = dx * dx + dy * dy;
                    v_buf[lgrid.idx(x, y, z)] = v_imp * (-0.5 * r2 / sigma2).exp();
                }
            }
        }
    };

    // Prepare relaxed condensate ground state around static obstacle at x_obs = 4.0
    let x_start = 4.0;
    let mut v_obs = vec![0.0; ln_tot];
    fill_obstacle(&mut v_obs, x_start);
    let mut psi_init = vec![C64::new(n0.sqrt(), 0.0); ln_tot];
    relax_gp_ground(
        &lgrid,
        &mut psi_init,
        &mut lscratch,
        &v_obs,
        j_hop,
        g_int,
        0.0,
        (ln_tot as f64) * n0,
        70,
        0.05,
    );
    let e_init_obs = lgrid.gp_energy(&psi_init, &v_obs, j_hop, g_int, 0.0);
    let norm_init_obs: f64 = psi_init.iter().map(|c| c.norm_sq()).sum();

    let v_sweep: Vec<f64> = if is_full {
        vec![0.18, 0.35, 0.55, 0.85, 1.35]
    } else {
        vec![0.18, 0.55, 1.35]
    };
    let travel_dist = if is_full { 12.0 } else { 8.0 };
    let mut landau_sweep = Vec::new();

    for &v_speed in &v_sweep {
        let mut psi_run = psi_init.clone();
        let total_t = travel_dist / v_speed;
        let n_st = ((total_t / dt_l).round() as usize).clamp(80, 600);
        let mut max_norm_err = 0.0f64;
        let mut max_vort = 0usize;
        let mut x_cur = x_start;

        for st in 0..n_st {
            // Smooth ramp-up over first 20 steps to avoid artificial impulsive shock
            let ramp = ((st as f64) / 20.0).min(1.0);
            x_cur = (x_cur + v_speed * ramp * dt_l) % (nx_l as f64);
            fill_obstacle(&mut v_obs, x_cur);
            step_gp_unitary(&lgrid, &mut psi_run, &mut lscratch, &lk_u, &v_obs, g_int, dt_l);
            if (st + 1) % 15 == 0 {
                let nrm: f64 = psi_run.iter().map(|c| c.norm_sq()).sum();
                max_norm_err = max_norm_err.max((nrm - norm_init_obs).abs() / norm_init_obs);
                let (np, nn, _) = count_vortices_slice(&lgrid, &psi_run, 0);
                max_vort = max_vort.max(np + nn);
            }
        }
        let e_final = lgrid.gp_energy(&psi_run, &v_obs, j_hop, g_int, 0.0);
        let delta_e_drag = (e_final - e_init_obs).max(0.0);
        landau_sweep.push(LandauSweepRow {
            v_over_cs: v_speed / c_s_exact,
            delta_e_drag,
            vortices_nucleated: max_vort,
            max_norm_err,
        });
    }

    let sub = &landau_sweep[0];
    let sup = landau_sweep.last().unwrap();
    let landau_drag_ratio = sup.delta_e_drag / sub.delta_e_drag.max(1e-6);

    SuperfluidResult {
        grid_size: [l_box, l_box, l_box],
        c_s_exact,
        c_s_measured_m1,
        max_phonon_rel_err,
        max_ideal_g0_rel_err,
        bogoliubov_dispersion_exponent,
        ideal_g0_dispersion_exponent,
        ideal_g0_v_over_k_m1,
        vortex_pos_initial,
        vortex_neg_initial,
        vortex_pos_final,
        vortex_neg_final,
        vortex_max_quant_err,
        vortex_unitary_norm_err,
        rho_s_superfluid,
        rho_s_fit_r2,
        rho_s_disordered_ctrl,
        rho_s_ctrl_ratio,
        fpr_obstacle_v_imp: v_imp,
        landau_subcrit_v: sub.v_over_cs,
        landau_subcrit_vortices: sub.vortices_nucleated,
        landau_subcrit_drag: sub.delta_e_drag,
        landau_supercrit_v: sup.v_over_cs,
        landau_supercrit_vortices: sup.vortices_nucleated,
        landau_supercrit_drag: sup.delta_e_drag,
        landau_drag_ratio,
        phonon_modes,
        landau_sweep,
    }
}

// =================================================================================================
// 4. ENGINE 4: 3D {4,3,4} HOROSPHERE REDUCTION OF D4Q25 -> D3Q19 -> D2Q9 & GRAPHENE DIRAC FLUID eta/s
// =================================================================================================

struct Stencil2D {
    cx: Vec<i32>,
    cy: Vec<i32>,
    w: Vec<f64>,
    cs2: f64,
}

struct Stencil3D {
    cx: Vec<i32>,
    cy: Vec<i32>,
    cz: Vec<i32>,
    w: Vec<f64>,
    cs2: f64,
}

fn build_d4q25_and_projections() -> (f64, f64, f64, Stencil3D, Stencil2D) {
    // Exact 25-velocity D4Q25: rest + 24 D_4 roots (+-1, +-1, 0, 0)
    let mut d4_v: Vec<[i32; 4]> = vec![[0, 0, 0, 0]];
    let mut d4_w: Vec<f64> = vec![1.0 / 3.0];
    for i in 0..4 {
        for j in (i + 1)..4 {
            for &si in &[-1, 1] {
                for &sj in &[-1, 1] {
                    let mut v = [0i32; 4];
                    v[i] = si;
                    v[j] = sj;
                    d4_v.push(v);
                    d4_w.push(1.0 / 36.0);
                }
            }
        }
    }
    assert_eq!(d4_v.len(), 25);

    // Check 4D O(4) rank-4 isotropy residual of D4Q25
    let cs2 = 1.0 / 3.0;
    let mut max_err_4d = 0.0f64;
    for a in 0..4 {
        for b in 0..4 {
            for c in 0..4 {
                for d in 0..4 {
                    let mut m4 = 0.0;
                    for q in 0..25 {
                        m4 += d4_w[q]
                            * (d4_v[q][a] as f64)
                            * (d4_v[q][b] as f64)
                            * (d4_v[q][c] as f64)
                            * (d4_v[q][d] as f64);
                    }
                    let dab = if a == b { 1.0 } else { 0.0 };
                    let dcd = if c == d { 1.0 } else { 0.0 };
                    let dac = if a == c { 1.0 } else { 0.0 };
                    let dbd = if b == d { 1.0 } else { 0.0 };
                    let dad = if a == d { 1.0 } else { 0.0 };
                    let dbc = if b == c { 1.0 } else { 0.0 };
                    let target = cs2 * cs2 * (dab * dcd + dac * dbd + dad * dbc);
                    max_err_4d = max_err_4d.max((m4 - target).abs());
                }
            }
        }
    }

    // Project along x_3 -> exact 3D {4,3,4} horosphere D3Q19
    let mut map3: HashMap<[i32; 3], f64> = HashMap::new();
    for q in 0..25 {
        let key = [d4_v[q][0], d4_v[q][1], d4_v[q][2]];
        *map3.entry(key).or_insert(0.0) += d4_w[q];
    }
    let mut keys3: Vec<[i32; 3]> = map3.keys().copied().collect();
    keys3.sort();
    assert_eq!(keys3.len(), 19);
    let s3 = Stencil3D {
        cx: keys3.iter().map(|v| v[0]).collect(),
        cy: keys3.iter().map(|v| v[1]).collect(),
        cz: keys3.iter().map(|v| v[2]).collect(),
        w: keys3.iter().map(|v| map3[v]).collect(),
        cs2,
    };

    let mut max_err_3d = 0.0f64;
    for a in 0..3 {
        for b in 0..3 {
            for c in 0..3 {
                for d in 0..3 {
                    let mut m4 = 0.0;
                    for q in 0..19 {
                        let cv = [s3.cx[q] as f64, s3.cy[q] as f64, s3.cz[q] as f64];
                        m4 += s3.w[q] * cv[a] * cv[b] * cv[c] * cv[d];
                    }
                    let dab = if a == b { 1.0 } else { 0.0 };
                    let dcd = if c == d { 1.0 } else { 0.0 };
                    let dac = if a == c { 1.0 } else { 0.0 };
                    let dbd = if b == d { 1.0 } else { 0.0 };
                    let dad = if a == d { 1.0 } else { 0.0 };
                    let dbc = if b == c { 1.0 } else { 0.0 };
                    let target = cs2 * cs2 * (dab * dcd + dac * dbd + dad * dbc);
                    max_err_3d = max_err_3d.max((m4 - target).abs());
                }
            }
        }
    }

    // Project along (x_2, x_3) -> exact 2D graphene sheet D2Q9
    let mut map2: HashMap<[i32; 2], f64> = HashMap::new();
    for q in 0..19 {
        let key = [s3.cx[q], s3.cy[q]];
        *map2.entry(key).or_insert(0.0) += s3.w[q];
    }
    let mut keys2: Vec<[i32; 2]> = map2.keys().copied().collect();
    keys2.sort();
    assert_eq!(keys2.len(), 9);
    let s2 = Stencil2D {
        cx: keys2.iter().map(|v| v[0]).collect(),
        cy: keys2.iter().map(|v| v[1]).collect(),
        w: keys2.iter().map(|v| map2[v]).collect(),
        cs2,
    };

    let mut max_err_2d = 0.0f64;
    for a in 0..2 {
        for b in 0..2 {
            for c in 0..2 {
                for d in 0..2 {
                    let mut m4 = 0.0;
                    for q in 0..9 {
                        let cv = [s2.cx[q] as f64, s2.cy[q] as f64];
                        m4 += s2.w[q] * cv[a] * cv[b] * cv[c] * cv[d];
                    }
                    let dab = if a == b { 1.0 } else { 0.0 };
                    let dcd = if c == d { 1.0 } else { 0.0 };
                    let dac = if a == c { 1.0 } else { 0.0 };
                    let dbd = if b == d { 1.0 } else { 0.0 };
                    let dad = if a == d { 1.0 } else { 0.0 };
                    let dbc = if b == c { 1.0 } else { 0.0 };
                    let target = cs2 * cs2 * (dab * dcd + dac * dbd + dad * dbc);
                    max_err_2d = max_err_2d.max((m4 - target).abs());
                }
            }
        }
    }

    (max_err_4d, max_err_3d, max_err_2d, s3, s2)
}

fn build_d2q5_control() -> Stencil2D {
    Stencil2D {
        cx: vec![0, 1, -1, 0, 0],
        cy: vec![0, 0, 0, 1, -1],
        w: vec![1.0 / 3.0, 1.0 / 6.0, 1.0 / 6.0, 1.0 / 6.0, 1.0 / 6.0],
        cs2: 1.0 / 3.0,
    }
}

fn measure_shear_wave_2d(st: &Stencil2D, l: usize, tau: f64, diagonal: bool, steps: usize) -> f64 {
    let nq = st.w.len();
    let n = l * l;
    let mut f = vec![0.0; n * nq];
    let mut f_next = vec![0.0; n * nq];
    let k1 = 2.0 * PI / (l as f64);
    let (kx, ky, ex, ey) = if diagonal {
        let inv_s2 = std::f64::consts::FRAC_1_SQRT_2;
        (k1, k1, inv_s2, -inv_s2)
    } else {
        (k1, 0.0, 0.0, 1.0)
    };
    let k2 = kx * kx + ky * ky;
    let u0 = 1.0e-3;
    let inv_cs2 = 1.0 / st.cs2;
    let inv_cs4 = inv_cs2 * inv_cs2;

    // Initialize equilibrium distribution with transverse sinusoidal shear velocity
    for y in 0..l {
        for x in 0..l {
            let s = (kx * (x as f64) + ky * (y as f64)).sin();
            let ux = u0 * ex * s;
            let uy = u0 * ey * s;
            let u2 = ux * ux + uy * uy;
            let base = (y * l + x) * nq;
            for q in 0..nq {
                let cu = (st.cx[q] as f64) * ux + (st.cy[q] as f64) * uy;
                f[base + q] = st.w[q] * (1.0 + cu * inv_cs2 + 0.5 * cu * cu * inv_cs4 - 0.5 * u2 * inv_cs2);
            }
        }
    }

    let omega = 1.0 / tau;
    let mut amps = Vec::with_capacity(steps);
    let t_start = steps / 4;

    for _t in 0..steps {
        // Measure transverse Fourier amplitude
        let mut amp = 0.0;
        for y in 0..l {
            for x in 0..l {
                let base = (y * l + x) * nq;
                let mut rho = 0.0;
                let mut jx = 0.0;
                let mut jy = 0.0;
                for q in 0..nq {
                    let fq = f[base + q];
                    rho += fq;
                    jx += fq * (st.cx[q] as f64);
                    jy += fq * (st.cy[q] as f64);
                }
                let ux = jx / rho;
                let uy = jy / rho;
                let u_tr = ux * ex + uy * ey;
                let s = (kx * (x as f64) + ky * (y as f64)).sin();
                amp += u_tr * s;
            }
        }
        amps.push((2.0 * amp / (n as f64)).abs());

        // Collide + stream
        for y in 0..l {
            for x in 0..l {
                let base = (y * l + x) * nq;
                let mut rho = 0.0;
                let mut jx = 0.0;
                let mut jy = 0.0;
                for q in 0..nq {
                    let fq = f[base + q];
                    rho += fq;
                    jx += fq * (st.cx[q] as f64);
                    jy += fq * (st.cy[q] as f64);
                }
                let ux = jx / rho;
                let uy = jy / rho;
                let u2 = ux * ux + uy * uy;
                for q in 0..nq {
                    let cu = (st.cx[q] as f64) * ux + (st.cy[q] as f64) * uy;
                    let feq =
                        rho * st.w[q] * (1.0 + cu * inv_cs2 + 0.5 * cu * cu * inv_cs4 - 0.5 * u2 * inv_cs2);
                    let f_post = f[base + q] - omega * (f[base + q] - feq);
                    let nx = ((x as i32 + st.cx[q]).rem_euclid(l as i32)) as usize;
                    let ny = ((y as i32 + st.cy[q]).rem_euclid(l as i32)) as usize;
                    f_next[(ny * l + nx) * nq + q] = f_post;
                }
            }
        }
        std::mem::swap(&mut f, &mut f_next);
    }

    // Fit exponential decay rate gamma = nu * k^2 over t in [t_start, steps)
    let a0 = amps[t_start].max(1e-30);
    let a1 = amps[steps - 1].max(1e-30);
    let dt = (steps - 1 - t_start) as f64;
    let gamma = -(a1 / a0).ln() / dt;
    gamma / k2
}

fn measure_shear_wave_3d(st: &Stencil3D, l: usize, tau: f64, diagonal: bool, steps: usize) -> f64 {
    let nq = st.w.len();
    let n = l * l * l;
    let mut f = vec![0.0; n * nq];
    let mut f_next = vec![0.0; n * nq];
    let k1 = 2.0 * PI / (l as f64);
    let (kx, ky, kz, ex, ey, ez) = if diagonal {
        let inv_s2 = std::f64::consts::FRAC_1_SQRT_2;
        (k1, k1, 0.0, inv_s2, -inv_s2, 0.0)
    } else {
        (k1, 0.0, 0.0, 0.0, 1.0, 0.0)
    };
    let k2 = kx * kx + ky * ky + kz * kz;
    let u0 = 1.0e-3;
    let inv_cs2 = 1.0 / st.cs2;
    let inv_cs4 = inv_cs2 * inv_cs2;

    for z in 0..l {
        for y in 0..l {
            for x in 0..l {
                let s = (kx * (x as f64) + ky * (y as f64) + kz * (z as f64)).sin();
                let ux = u0 * ex * s;
                let uy = u0 * ey * s;
                let uz = u0 * ez * s;
                let u2 = ux * ux + uy * uy + uz * uz;
                let base = ((z * l + y) * l + x) * nq;
                for q in 0..nq {
                    let cu =
                        (st.cx[q] as f64) * ux + (st.cy[q] as f64) * uy + (st.cz[q] as f64) * uz;
                    f[base + q] =
                        st.w[q] * (1.0 + cu * inv_cs2 + 0.5 * cu * cu * inv_cs4 - 0.5 * u2 * inv_cs2);
                }
            }
        }
    }

    let omega = 1.0 / tau;
    let mut amps = Vec::with_capacity(steps);
    let t_start = steps / 4;
    for _ in 0..steps {
        let mut amp = 0.0;
        for z in 0..l {
            for y in 0..l {
                for x in 0..l {
                    let base = ((z * l + y) * l + x) * nq;
                    let mut rho = 0.0;
                    let mut jx = 0.0;
                    let mut jy = 0.0;
                    let mut jz = 0.0;
                    for q in 0..nq {
                        let fq = f[base + q];
                        rho += fq;
                        jx += fq * (st.cx[q] as f64);
                        jy += fq * (st.cy[q] as f64);
                        jz += fq * (st.cz[q] as f64);
                    }
                    let u_tr = (jx * ex + jy * ey + jz * ez) / rho;
                    let s = (kx * (x as f64) + ky * (y as f64) + kz * (z as f64)).sin();
                    amp += u_tr * s;
                }
            }
        }
        amps.push((2.0 * amp / (n as f64)).abs());

        for z in 0..l {
            for y in 0..l {
                for x in 0..l {
                    let base = ((z * l + y) * l + x) * nq;
                    let mut rho = 0.0;
                    let mut jx = 0.0;
                    let mut jy = 0.0;
                    let mut jz = 0.0;
                    for q in 0..nq {
                        let fq = f[base + q];
                        rho += fq;
                        jx += fq * (st.cx[q] as f64);
                        jy += fq * (st.cy[q] as f64);
                        jz += fq * (st.cz[q] as f64);
                    }
                    let ux = jx / rho;
                    let uy = jy / rho;
                    let uz = jz / rho;
                    let u2 = ux * ux + uy * uy + uz * uz;
                    for q in 0..nq {
                        let cu = (st.cx[q] as f64) * ux
                            + (st.cy[q] as f64) * uy
                            + (st.cz[q] as f64) * uz;
                        let feq = rho
                            * st.w[q]
                            * (1.0 + cu * inv_cs2 + 0.5 * cu * cu * inv_cs4 - 0.5 * u2 * inv_cs2);
                        let f_post = f[base + q] - omega * (f[base + q] - feq);
                        let nx = ((x as i32 + st.cx[q]).rem_euclid(l as i32)) as usize;
                        let ny = ((y as i32 + st.cy[q]).rem_euclid(l as i32)) as usize;
                        let nz = ((z as i32 + st.cz[q]).rem_euclid(l as i32)) as usize;
                        f_next[((nz * l + ny) * l + nx) * nq + q] = f_post;
                    }
                }
            }
        }
        std::mem::swap(&mut f, &mut f_next);
    }

    let a0 = amps[t_start].max(1e-30);
    let a1 = amps[steps - 1].max(1e-30);
    let dt = (steps - 1 - t_start) as f64;
    let gamma = -(a1 / a0).ln() / dt;
    gamma / k2
}

struct PoiseuilleRow {
    width: usize,
    center_to_mean: f64,
    kappa_full: f64,
    parabola_r2: f64,
}

fn run_poiseuille_2d(st: &Stencil2D, width: usize, tau: f64, steps: usize) -> PoiseuilleRow {
    let nq = st.w.len();
    let inv_cs2 = 1.0 / st.cs2;
    let inv_cs4 = inv_cs2 * inv_cs2;
    let omega = 1.0 / tau;
    let force_x = 1.0e-5;

    // Opposite velocity index for half-way bounce-back at walls y = 0 and y = width - 1
    let mut opp = vec![0usize; nq];
    for q in 0..nq {
        for p in 0..nq {
            if st.cx[p] == -st.cx[q] && st.cy[p] == -st.cy[q] {
                opp[q] = p;
            }
        }
    }

    // Translation-invariant in x (nx = 1 periodic column of height `width`)
    let mut f = vec![0.0; width * nq];
    let mut f_next = vec![0.0; width * nq];
    for y in 0..width {
        for q in 0..nq {
            f[y * nq + q] = st.w[q];
        }
    }

    for _ in 0..steps {
        for y in 0..width {
            let base = y * nq;
            let mut rho = 0.0;
            let mut jx = 0.0;
            let mut jy = 0.0;
            for q in 0..nq {
                let fq = f[base + q];
                rho += fq;
                jx += fq * (st.cx[q] as f64);
                jy += fq * (st.cy[q] as f64);
            }
            let ux = (jx + 0.5 * force_x) / rho;
            let uy = jy / rho;
            let u2 = ux * ux + uy * uy;
            for q in 0..nq {
                let cx = st.cx[q] as f64;
                let cy = st.cy[q] as f64;
                let cu = cx * ux + cy * uy;
                let feq = rho * st.w[q] * (1.0 + cu * inv_cs2 + 0.5 * cu * cu * inv_cs4 - 0.5 * u2 * inv_cs2);
                // Guo forcing term
                let g_q = (1.0 - 0.5 * omega) * st.w[q] * ((cx - ux) * inv_cs2 + cu * cx * inv_cs4) * force_x;
                let f_post = f[base + q] - omega * (f[base + q] - feq) + g_q;
                let ny_i = y as i32 + st.cy[q];
                if ny_i < 0 || ny_i >= width as i32 {
                    // Half-way bounce-back at walls
                    f_next[base + opp[q]] = f_post;
                } else {
                    f_next[(ny_i as usize) * nq + q] = f_post;
                }
            }
        }
        std::mem::swap(&mut f, &mut f_next);
    }

    let mut ux_prof = vec![0.0; width];
    for y in 0..width {
        let base = y * nq;
        let mut rho = 0.0;
        let mut jx = 0.0;
        for q in 0..nq {
            let fq = f[base + q];
            rho += fq;
            jx += fq * (st.cx[q] as f64);
        }
        ux_prof[y] = (jx + 0.5 * force_x) / rho;
    }
    let u_mean = ux_prof.iter().sum::<f64>() / (width as f64);
    let u_center = if width % 2 == 0 {
        0.5 * (ux_prof[width / 2 - 1] + ux_prof[width / 2])
    } else {
        ux_prof[width / 2]
    };
    let center_to_mean = u_center / u_mean;
    let kappa_full = 3.0 * (1.0 - 1.0 / center_to_mean);

    // Quadratic parabola fit u(y) = a + b*(y - yc)^2
    let yc = 0.5 * ((width - 1) as f64);
    let xs: Vec<f64> = (0..width).map(|y| ((y as f64) - yc).powi(2)).collect();
    let xm = xs.iter().sum::<f64>() / (width as f64);
    let mut sxx = 0.0;
    let mut sxy = 0.0;
    for y in 0..width {
        sxx += (xs[y] - xm).powi(2);
        sxy += (xs[y] - xm) * (ux_prof[y] - u_mean);
    }
    let b = sxy / sxx;
    let a = u_mean - b * xm;
    let mut ss_res = 0.0;
    let mut ss_tot = 0.0;
    for y in 0..width {
        let pred = a + b * xs[y];
        ss_res += (ux_prof[y] - pred).powi(2);
        ss_tot += (ux_prof[y] - u_mean).powi(2);
    }
    let parabola_r2 = 1.0 - ss_res / ss_tot;

    PoiseuilleRow {
        width,
        center_to_mean,
        kappa_full,
        parabola_r2,
    }
}

struct GrapheneEtaSRow {
    tau: f64,
    nu_ce: f64,
    nu_d2q9_axial: f64,
    nu_d2q9_diag: f64,
    aniso_d2q9_rel: f64,
    eta_over_s: f64,
    eta_over_s_in_kss: f64,
    above_kss: bool,
}

struct GrapheneHydroResult {
    d4q25_rank4_err: f64,
    d3q19_proj_rank4_err: f64,
    d2q9_proj_rank4_err: f64,
    z2_control_rank4_defect: f64,
    kss_bound: f64,
    tau_kss_threshold: f64,
    d3q19_nu_ce: f64,
    d3q19_nu_axial: f64,
    d3q19_nu_diag: f64,
    d3q19_aniso_rel: f64,
    d2q5_ctrl_nu_axial: f64,
    d2q5_ctrl_nu_diag: f64,
    d2q5_ctrl_aniso_rel: f64,
    tau_sweep: Vec<GrapheneEtaSRow>,
    poiseuille_rows: Vec<PoiseuilleRow>,
}

fn run_graphene_horosphere_hydro(is_full: bool) -> GrapheneHydroResult {
    let (d4q25_rank4_err, d3q19_proj_rank4_err, d2q9_proj_rank4_err, s3, s2) =
        build_d4q25_and_projections();
    let s2_ctrl = build_d2q5_control();

    // Compute broken-symmetry Z^2 (D2Q5) rank-4 isotropy defect directly from its stencil weights and velocities
    let mut m4_xy_ctrl = 0.0;
    for q in 0..s2_ctrl.w.len() {
        let cx = s2_ctrl.cx[q] as f64;
        let cy = s2_ctrl.cy[q] as f64;
        m4_xy_ctrl += s2_ctrl.w[q] * cx * cx * cy * cy;
    }
    let z2_control_rank4_defect = (m4_xy_ctrl - s2_ctrl.cs2 * s2_ctrl.cs2).abs();

    let kss_bound = 1.0 / (4.0 * PI);
    let cs = (1.0f64 / 3.0).sqrt();
    let tau_kss_threshold = 0.5 + 3.0f64.sqrt() / (4.0 * PI);

    // 3D {4,3,4} horosphere shear wave on projected D3Q19
    let l3 = if is_full { 16usize } else { 12usize };
    let tau_3d = 0.80;
    let d3q19_nu_ce = (1.0 / 3.0) * (tau_3d - 0.5);
    let steps_3d = if is_full { 50usize } else { 32usize };
    let d3q19_nu_axial = measure_shear_wave_3d(&s3, l3, tau_3d, false, steps_3d);
    let d3q19_nu_diag = measure_shear_wave_3d(&s3, l3, tau_3d, true, steps_3d);
    let d3q19_aniso_rel = (d3q19_nu_axial - d3q19_nu_diag).abs() / d3q19_nu_ce;

    // 2D broken-symmetry Z^2 control (D2Q5) vs D4Q25-projected D2Q9
    let l2 = if is_full { 32usize } else { 24usize };
    let steps_2d = if is_full { 80usize } else { 50usize };
    let d2q5_ctrl_nu_axial = measure_shear_wave_2d(&s2_ctrl, l2, tau_3d, false, steps_2d);
    let d2q5_ctrl_nu_diag = measure_shear_wave_2d(&s2_ctrl, l2, tau_3d, true, steps_2d);
    let d2q5_ctrl_aniso_rel = (d2q5_ctrl_nu_axial - d2q5_ctrl_nu_diag).abs() / d3q19_nu_ce;

    // Graphene Dirac-fluid eta/s sweep across relaxation time tau (including sub-KSS classical control at tau=0.55)
    let taus = [0.55, 0.70, 0.85, 1.05, 1.30];
    let mut tau_sweep = Vec::with_capacity(taus.len());
    for &tau in &taus {
        let nu_ce = (1.0 / 3.0) * (tau - 0.5);
        let nu_ax = measure_shear_wave_2d(&s2, l2, tau, false, steps_2d);
        let nu_dg = measure_shear_wave_2d(&s2, l2, tau, true, steps_2d);
        let aniso_rel = (nu_ax - nu_dg).abs() / nu_ce;
        // Dimensionless relativistic Dirac-fluid mapping at charge neutrality:
        // (eta / s) / (hbar / k_B) = nu_lat / c_s
        let eta_over_s = nu_ax / cs;
        let eta_over_s_in_kss = eta_over_s / kss_bound;
        tau_sweep.push(GrapheneEtaSRow {
            tau,
            nu_ce,
            nu_d2q9_axial: nu_ax,
            nu_d2q9_diag: nu_dg,
            aniso_d2q9_rel: aniso_rel,
            eta_over_s,
            eta_over_s_in_kss,
            above_kss: eta_over_s >= kss_bound,
        });
    }

    // 2D Poiseuille channel width sweep W in {10, 14, 18} on D4Q25-projected D2Q9
    let p_steps = if is_full { 3000usize } else { 1500usize };
    let poiseuille_rows: Vec<PoiseuilleRow> = [10usize, 14, 18]
        .iter()
        .map(|&w| run_poiseuille_2d(&s2, w, 0.85, p_steps))
        .collect();

    GrapheneHydroResult {
        d4q25_rank4_err,
        d3q19_proj_rank4_err,
        d2q9_proj_rank4_err,
        z2_control_rank4_defect,
        kss_bound,
        tau_kss_threshold,
        d3q19_nu_ce,
        d3q19_nu_axial,
        d3q19_nu_diag,
        d3q19_aniso_rel,
        d2q5_ctrl_nu_axial,
        d2q5_ctrl_nu_diag,
        d2q5_ctrl_aniso_rel,
        tau_sweep,
        poiseuille_rows,
    }
}

// =================================================================================================
// 5. MAIN ENTRYPOINT & JSON SERIALIZATION
// =================================================================================================

fn main() {
    let args: Vec<String> = env::args().collect();
    let mut is_full = true;
    let mut out_path: Option<PathBuf> = None;

    let mut i = 1;
    while i < args.len() {
        match args[i].as_str() {
            "--smoke" => is_full = false,
            "--full" => is_full = true,
            "--out" => {
                i += 1;
                if i < args.len() {
                    out_path = Some(PathBuf::from(&args[i]));
                }
            }
            other => {
                eprintln!("Unknown argument: {}", other);
                std::process::exit(2);
            }
        }
        i += 1;
    }

    let out_file = out_path.unwrap_or_else(|| {
        PathBuf::from(env!("CARGO_MANIFEST_DIR")).join("results.json")
    });

    let t0 = Instant::now();
    let qec = run_qec_counting_signature_benchmark(is_full);
    let t_qec = t0.elapsed().as_secs_f64();

    let t1 = Instant::now();
    let cas = run_casimir_3434(is_full);
    let t_cas = t1.elapsed().as_secs_f64();

    let t2 = Instant::now();
    let sf = run_superfluid_434(is_full);
    let t_sf = t2.elapsed().as_secs_f64();

    let t3 = Instant::now();
    let gr = run_graphene_horosphere_hydro(is_full);
    let t_gr = t3.elapsed().as_secs_f64();

    let elapsed_s = t0.elapsed().as_secs_f64();

    // Self-checks across all 4 engines + negative controls
    let qec_ok = qec.hc24_rank == 23
        && qec.hc24_isotropy_errs == 0
        && qec.hc24_w1_w2_full_pauli_collisions == 0
        && qec.hc24_w1_to_w3_z_logical_collisions == 0
        && qec.d_eff_hc24 > 3.7
        && qec.d_eff_surf_d3 > 1.8
        && qec.d_eff_surf_d3 < 2.2
        && qec.d_eff_surf_d5 > 2.7
        && qec.d_eff_surf_d5 < 3.2
        && qec.d_eff_shuffled_ctrl < 1.6
        && qec.did_num_contrast_hc24 > 1.0e-4
        && qec.did_amp_contrast_hc24 < 1e-15
        && qec.did_qm_num_contrast < 1e-15
        && qec.snr_hc24_vs_d3_at_p01 > 20.0;

    let cas_ok = cas.rel_err_1d_dirichlet < 0.01
        && cas.rel_err_3d_dirichlet_scalar < 0.02
        && cas.rel_err_3d_dirichlet_em < 0.02
        && cas.rel_err_3d_ap_ratio < 0.02
        && cas.max_partition_err < 1e-12
        && cas.max_te_tm_diff < 1e-12
        && cas.uv_regulator_spread_pct < 2.0;

    let sf_ok = sf.max_phonon_rel_err < 0.01
        && sf.max_ideal_g0_rel_err < 0.02
        && (sf.c_s_measured_m1 - sf.c_s_exact).abs() < 0.20
        && sf.ideal_g0_v_over_k_m1 < (if is_full { 0.45 } else { 0.60 }) * sf.c_s_measured_m1
        && sf.bogoliubov_dispersion_exponent < 1.35
        && sf.ideal_g0_dispersion_exponent > 1.80
        && sf.vortex_pos_initial == 1
        && sf.vortex_neg_initial == 1
        && sf.vortex_pos_final == 1
        && sf.vortex_neg_final == 1
        && sf.vortex_max_quant_err < 1e-10
        && sf.vortex_unitary_norm_err < 1e-11
        && sf.rho_s_superfluid > 1.5
        && sf.rho_s_fit_r2 > 0.999
        && sf.rho_s_ctrl_ratio < 0.05
        && sf.landau_subcrit_vortices == 0
        && sf.landau_supercrit_vortices >= 2
        && sf.landau_drag_ratio > 8.0;

    let gr_ok = gr.d4q25_rank4_err < 1e-14
        && gr.d3q19_proj_rank4_err < 1e-14
        && gr.d2q9_proj_rank4_err < 1e-14
        && gr.z2_control_rank4_defect > 0.1
        && gr.d3q19_aniso_rel < 0.05
        && gr.d2q5_ctrl_aniso_rel > 0.5
        && gr.tau_sweep.iter().filter(|r| r.tau > gr.tau_kss_threshold).all(|r| r.above_kss)
        && !gr.tau_sweep[0].above_kss
        && gr.poiseuille_rows.iter().all(|r| r.parabola_r2 > 0.999);

    let all_passed = qec_ok && cas_ok && sf_ok && gr_ok;

    // Emit clean deterministic JSON
    let mut json = String::with_capacity(32768);
    json.push_str("{\n");
    json.push_str("  \"schema\": \"vibe.counting_signature_casimir_superfluid.v1\",\n");
    json.push_str(&format!("  \"mode\": \"{}\",\n", if is_full { "full" } else { "smoke" }));
    json.push_str(&format!("  \"elapsed_s\": {},\n", fmt_f64(elapsed_s)));
    json.push_str(&format!(
        "  \"timings_s\": {{\"qec\": {}, \"casimir\": {}, \"superfluid\": {}, \"graphene_hydro\": {}}},\n",
        fmt_f64(t_qec),
        fmt_f64(t_cas),
        fmt_f64(t_sf),
        fmt_f64(t_gr)
    ));
    json.push_str(&format!(
        "  \"self_checks\": {{\"qec_ok\": {}, \"casimir_ok\": {}, \"superfluid_ok\": {}, \"graphene_hydro_ok\": {}, \"all_passed\": {}}},\n",
        qec_ok, cas_ok, sf_ok, gr_ok, all_passed
    ));

    // Section 1: QEC Counting Signature
    json.push_str("  \"qec_counting_signature\": {\n");
    json.push_str(&format!("    \"hc24_rank\": {},\n", qec.hc24_rank));
    json.push_str(&format!("    \"hc24_isotropy_errs\": {},\n", qec.hc24_isotropy_errs));
    json.push_str(&format!(
        "    \"hc24_w1_w2_full_pauli_collisions\": {},\n",
        qec.hc24_w1_w2_full_pauli_collisions
    ));
    json.push_str(&format!(
        "    \"hc24_w1_to_w3_z_logical_collisions\": {},\n",
        qec.hc24_w1_to_w3_z_logical_collisions
    ));
    json.push_str(&format!(
        "    \"hc24_w1_to_w3_z_stabilizer_degeneracies\": {},\n",
        qec.hc24_w1_to_w3_z_stabilizer_degeneracies
    ));
    json.push_str(&format!("    \"hc24_w4_z_fail_count\": {},\n", qec.hc24_w4_z_fail_count));
    json.push_str(&format!("    \"hc24_w4_z_total_count\": {},\n", qec.hc24_w4_z_total_count));
    json.push_str(&format!("    \"surf_d3_w2_fail\": {},\n", qec.surf_d3_w2_fail));
    json.push_str(&format!("    \"surf_d5_w3_fail\": {},\n", qec.surf_d5_w3_fail));
    json.push_str(&format!("    \"surf_d7_w4_fail\": {},\n", qec.surf_d7_w4_fail));
    json.push_str(&format!("    \"shuffled_d5_w1_fail\": {},\n", qec.shuffled_d5_w1_fail));
    json.push_str(&format!("    \"shuffled_d5_w2_fail\": {},\n", qec.shuffled_d5_w2_fail));
    json.push_str(&format!("    \"d_eff_hc24\": {},\n", fmt_f64(qec.d_eff_hc24)));
    json.push_str(&format!(
        "    \"d_eff_b2_indep_cell_proxy\": {},\n",
        fmt_f64(qec.d_eff_b2_indep_cell_proxy)
    ));
    json.push_str("    \"b2_proxy_note\": \"Analytic independent-cell rate-normalized proxy calibrated from hcBulk23 weight-4 fraction (not a simulated full B2 decoder)\",\n");
    json.push_str("    \"counting_grid_epistemic_tier\": \"tier_c_phenomenological_protocol\",\n");
    json.push_str(&format!("    \"d_eff_surf_d3\": {},\n", fmt_f64(qec.d_eff_surf_d3)));
    json.push_str(&format!("    \"d_eff_surf_d5\": {},\n", fmt_f64(qec.d_eff_surf_d5)));
    json.push_str(&format!("    \"d_eff_surf_d7\": {},\n", fmt_f64(qec.d_eff_surf_d7)));
    json.push_str(&format!(
        "    \"d_eff_shuffled_ctrl\": {},\n",
        fmt_f64(qec.d_eff_shuffled_ctrl)
    ));
    json.push_str(&format!(
        "    \"crossover_p_hc24_vs_d3\": {},\n",
        fmt_f64(qec.crossover_p_hc24_vs_d3)
    ));
    json.push_str(&format!(
        "    \"crossover_p_hc24_vs_d5\": {},\n",
        fmt_f64(qec.crossover_p_hc24_vs_d5)
    ));
    json.push_str(&format!("    \"counting_delta0\": {},\n", fmt_f64(qec.counting_delta0)));
    json.push_str(&format!(
        "    \"did_num_contrast_hc24\": {},\n",
        fmt_f64(qec.did_num_contrast_hc24)
    ));
    json.push_str(&format!(
        "    \"did_amp_contrast_hc24\": {},\n",
        fmt_f64(qec.did_amp_contrast_hc24)
    ));
    json.push_str(&format!(
        "    \"did_qm_num_contrast\": {},\n",
        fmt_f64(qec.did_qm_num_contrast)
    ));
    json.push_str(&format!(
        "    \"snr_hc24_vs_d3_at_p01\": {},\n",
        fmt_f64(qec.snr_hc24_vs_d3_at_p01)
    ));
    json.push_str("    \"curve\": [\n");
    for (idx, c) in qec.curve.iter().enumerate() {
        let comma = if idx + 1 < qec.curve.len() { "," } else { "" };
        json.push_str(&format!(
            "      {{\"p\": {}, \"pl_hc24\": {}, \"pl_b2_indep_cell_proxy\": {}, \"pl_surf_d3\": {}, \"pl_surf_d5\": {}, \"pl_surf_d7\": {}, \"pl_surf_d7_w4_lower\": {}, \"pl_shuffled_ctrl\": {}}}{}\n",
            fmt_f64(c.p),
            fmt_f64(c.pl_hc24),
            fmt_f64(c.pl_b2_indep_cell_proxy),
            fmt_f64(c.pl_surf_d3),
            fmt_f64(c.pl_surf_d5),
            fmt_f64(c.pl_surf_d7),
            fmt_f64(c.pl_surf_d7_w4_lower),
            fmt_f64(c.pl_shuffled_ctrl),
            comma
        ));
    }
    json.push_str("    ],\n");
    json.push_str("    \"counting_grid\": [\n");
    for (idx, g) in qec.counting_grid.iter().enumerate() {
        let comma = if idx + 1 < qec.counting_grid.len() { "," } else { "" };
        json.push_str(&format!(
            "      {{\"excitation_n\": {}, \"amp_label\": \"{}\", \"p\": {}, \"r_qm_d3\": {}, \"r_qm_hc24\": {}, \"r_count_d3\": {}, \"r_count_hc24\": {}}}{}\n",
            g.excitation_n,
            g.amp_label,
            fmt_f64(g.p),
            fmt_f64(g.r_qm_d3),
            fmt_f64(g.r_qm_hc24),
            fmt_f64(g.r_count_d3),
            fmt_f64(g.r_count_hc24),
            comma
        ));
    }
    json.push_str("    ]\n");
    json.push_str("  },\n");

    // Section 2: Casimir
    json.push_str("  \"casimir_434\": {\n");
    json.push_str(&format!("    \"exact_c1_dirichlet\": {},\n", fmt_f64(cas.exact_c1_dirichlet)));
    json.push_str(&format!("    \"exact_c3_periodic\": {},\n", fmt_f64(cas.exact_c3_periodic)));
    json.push_str(&format!(
        "    \"exact_c3_dirichlet_scalar\": {},\n",
        fmt_f64(cas.exact_c3_dirichlet_scalar)
    ));
    json.push_str(&format!(
        "    \"exact_c3_dirichlet_em\": {},\n",
        fmt_f64(cas.exact_c3_dirichlet_em)
    ));
    json.push_str(&format!(
        "    \"exact_ap_over_p_3d\": {},\n",
        fmt_f64(cas.exact_ap_over_p_3d)
    ));
    json.push_str(&format!("    \"best_l\": {},\n", cas.best_l));
    json.push_str(&format!(
        "    \"rel_err_1d_dirichlet\": {},\n",
        fmt_f64(cas.rel_err_1d_dirichlet)
    ));
    json.push_str(&format!(
        "    \"rel_err_3d_dirichlet_scalar\": {},\n",
        fmt_f64(cas.rel_err_3d_dirichlet_scalar)
    ));
    json.push_str(&format!(
        "    \"rel_err_3d_dirichlet_em\": {},\n",
        fmt_f64(cas.rel_err_3d_dirichlet_em)
    ));
    json.push_str(&format!(
        "    \"rel_err_3d_ap_ratio\": {},\n",
        fmt_f64(cas.rel_err_3d_ap_ratio)
    ));
    json.push_str(&format!("    \"max_partition_err\": {},\n", fmt_f64(cas.max_partition_err)));
    json.push_str(&format!("    \"max_te_tm_diff\": {},\n", fmt_f64(cas.max_te_tm_diff)));
    json.push_str(&format!(
        "    \"uv_regulator_spread_pct\": {},\n",
        fmt_f64(cas.uv_regulator_spread_pct)
    ));
    json.push_str("    \"slabs\": [\n");
    for (idx, r) in cas.rows.iter().enumerate() {
        let comma = if idx + 1 < cas.rows.len() { "," } else { "" };
        json.push_str(&format!(
            "      {{\"l\": {}, \"e_1d_dirichlet\": {}, \"c_1d_dirichlet\": {}, \"e_1d_periodic\": {}, \"e_1d_antiperiodic\": {}, \"e_2d_dirichlet\": {}, \"c_2d_dirichlet\": {}, \"e_3d_periodic\": {}, \"e_3d_antiperiodic\": {}, \"e_3d_dirichlet_scalar\": {}, \"e_3d_neumann_tm\": {}, \"e_3d_dirichlet_em\": {}, \"c_3d_periodic\": {}, \"c_3d_dirichlet_scalar\": {}, \"c_3d_dirichlet_em\": {}, \"ap_over_p_ratio_3d\": {}, \"partition_err_3d\": {}, \"te_tm_diff_3d\": {}}}{}\n",
            r.l,
            fmt_f64(r.e_1d_dirichlet),
            fmt_f64(r.c_1d_dirichlet),
            fmt_f64(r.e_1d_periodic),
            fmt_f64(r.e_1d_antiperiodic),
            fmt_f64(r.e_2d_dirichlet),
            fmt_f64(r.c_2d_dirichlet),
            fmt_f64(r.e_3d_periodic),
            fmt_f64(r.e_3d_antiperiodic),
            fmt_f64(r.e_3d_dirichlet_scalar),
            fmt_f64(r.e_3d_neumann_tm),
            fmt_f64(r.e_3d_dirichlet_em),
            fmt_f64(r.c_3d_periodic),
            fmt_f64(r.c_3d_dirichlet_scalar),
            fmt_f64(r.c_3d_dirichlet_em),
            fmt_f64(r.ap_over_p_ratio_3d),
            fmt_f64(r.partition_err_3d),
            fmt_f64(r.te_tm_diff_3d),
            comma
        ));
    }
    json.push_str("    ],\n");
    json.push_str("    \"uv_sweep\": [\n");
    for (idx, u) in cas.uv_sweep.iter().enumerate() {
        let comma = if idx + 1 < cas.uv_sweep.len() { "," } else { "" };
        json.push_str(&format!(
            "      {{\"eps\": {}, \"l\": {}, \"c_3d_dirichlet_scalar\": {}, \"c_3d_dirichlet_em\": {}, \"ap_over_p_ratio_3d\": {}, \"partition_err_3d\": {}}}{}\n",
            fmt_f64(u.eps),
            u.l,
            fmt_f64(u.c_3d_dirichlet_scalar),
            fmt_f64(u.c_3d_dirichlet_em),
            fmt_f64(u.ap_over_p_ratio_3d),
            fmt_f64(u.partition_err_3d),
            comma
        ));
    }
    json.push_str("    ]\n");
    json.push_str("  },\n");

    // Section 3: Superfluid
    json.push_str("  \"superfluid_434\": {\n");
    json.push_str(&format!(
        "    \"grid_size\": [{}, {}, {}],\n",
        sf.grid_size[0], sf.grid_size[1], sf.grid_size[2]
    ));
    json.push_str(&format!("    \"c_s_exact\": {},\n", fmt_f64(sf.c_s_exact)));
    json.push_str(&format!("    \"c_s_measured_m1\": {},\n", fmt_f64(sf.c_s_measured_m1)));
    json.push_str(&format!(
        "    \"max_phonon_rel_err\": {},\n",
        fmt_f64(sf.max_phonon_rel_err)
    ));
    json.push_str(&format!(
        "    \"max_ideal_g0_rel_err\": {},\n",
        fmt_f64(sf.max_ideal_g0_rel_err)
    ));
    json.push_str(&format!(
        "    \"bogoliubov_dispersion_exponent\": {},\n",
        fmt_f64(sf.bogoliubov_dispersion_exponent)
    ));
    json.push_str(&format!(
        "    \"ideal_g0_dispersion_exponent\": {},\n",
        fmt_f64(sf.ideal_g0_dispersion_exponent)
    ));
    json.push_str(&format!(
        "    \"ideal_g0_v_over_k_m1\": {},\n",
        fmt_f64(sf.ideal_g0_v_over_k_m1)
    ));
    json.push_str(&format!("    \"vortex_pos_initial\": {},\n", sf.vortex_pos_initial));
    json.push_str(&format!("    \"vortex_neg_initial\": {},\n", sf.vortex_neg_initial));
    json.push_str(&format!("    \"vortex_pos_final\": {},\n", sf.vortex_pos_final));
    json.push_str(&format!("    \"vortex_neg_final\": {},\n", sf.vortex_neg_final));
    json.push_str(&format!(
        "    \"vortex_max_quant_err\": {},\n",
        fmt_f64(sf.vortex_max_quant_err)
    ));
    json.push_str(&format!(
        "    \"vortex_unitary_norm_err\": {},\n",
        fmt_f64(sf.vortex_unitary_norm_err)
    ));
    json.push_str("    \"rho_s_convention\": \"Delta E_3D(phi) = (1/2) rho_s L phi^2 with uniform rho_s = 2 J n_0\",\n");
    json.push_str("    \"disorder_control_type\": \"pure_aubry_andre_quasiperiodic_no_walls\",\n");
    json.push_str(&format!("    \"rho_s_superfluid\": {},\n", fmt_f64(sf.rho_s_superfluid)));
    json.push_str(&format!("    \"rho_s_fit_r2\": {},\n", fmt_f64(sf.rho_s_fit_r2)));
    json.push_str(&format!(
        "    \"rho_s_disordered_ctrl\": {},\n",
        fmt_f64(sf.rho_s_disordered_ctrl)
    ));
    json.push_str(&format!("    \"rho_s_ctrl_ratio\": {},\n", fmt_f64(sf.rho_s_ctrl_ratio)));
    json.push_str(&format!(
        "    \"fpr_obstacle_v_imp\": {},\n",
        fmt_f64(sf.fpr_obstacle_v_imp)
    ));
    json.push_str("    \"fpr_onset_note\": \"Finite impenetrable obstacle exhibits Frisch-Pomeau-Rica vortex-shedding onset v_c_fpr < c_s, distinct from weak-impurity bulk Landau phonon speed c_s\",\n");
    json.push_str(&format!("    \"landau_subcrit_v\": {},\n", fmt_f64(sf.landau_subcrit_v)));
    json.push_str(&format!(
        "    \"landau_subcrit_vortices\": {},\n",
        sf.landau_subcrit_vortices
    ));
    json.push_str(&format!(
        "    \"landau_subcrit_drag\": {},\n",
        fmt_f64(sf.landau_subcrit_drag)
    ));
    json.push_str(&format!("    \"landau_supercrit_v\": {},\n", fmt_f64(sf.landau_supercrit_v)));
    json.push_str(&format!(
        "    \"landau_supercrit_vortices\": {},\n",
        sf.landau_supercrit_vortices
    ));
    json.push_str(&format!(
        "    \"landau_supercrit_drag\": {},\n",
        fmt_f64(sf.landau_supercrit_drag)
    ));
    json.push_str(&format!(
        "    \"landau_drag_ratio\": {},\n",
        fmt_f64(sf.landau_drag_ratio)
    ));
    json.push_str("    \"phonon_modes\": [\n");
    for (idx, m) in sf.phonon_modes.iter().enumerate() {
        let comma = if idx + 1 < sf.phonon_modes.len() { "," } else { "" };
        json.push_str(&format!(
            "      {{\"mode_m\": {}, \"k\": {}, \"omega_measured\": {}, \"omega_bogoliubov\": {}, \"rel_err\": {}, \"omega_over_k\": {}, \"omega_ideal_g0_measured\": {}, \"omega_ideal_g0_exact\": {}}}{}\n",
            m.mode_m,
            fmt_f64(m.k),
            fmt_f64(m.omega_measured),
            fmt_f64(m.omega_bogoliubov),
            fmt_f64(m.rel_err),
            fmt_f64(m.omega_over_k),
            fmt_f64(m.omega_ideal_g0_measured),
            fmt_f64(m.omega_ideal_g0_exact),
            comma
        ));
    }
    json.push_str("    ],\n");
    json.push_str("    \"landau_sweep\": [\n");
    for (idx, l) in sf.landau_sweep.iter().enumerate() {
        let comma = if idx + 1 < sf.landau_sweep.len() { "," } else { "" };
        json.push_str(&format!(
            "      {{\"v_over_cs\": {}, \"delta_e_drag\": {}, \"vortices_nucleated\": {}, \"max_norm_err\": {}}}{}\n",
            fmt_f64(l.v_over_cs),
            fmt_f64(l.delta_e_drag),
            l.vortices_nucleated,
            fmt_f64(l.max_norm_err),
            comma
        ));
    }
    json.push_str("    ]\n");
    json.push_str("  },\n");

    // Section 4: Graphene Horosphere Hydrodynamics
    json.push_str("  \"graphene_horosphere_hydro\": {\n");
    json.push_str("    \"eta_over_s_epistemic_tier\": \"tier_c_classical_chapman_enskog_correspondence\",\n");
    json.push_str("    \"eta_over_s_note\": \"Classical BGK Chapman-Enskog scaling correspondence (nu_lat / c_s compared to 1/(4*pi)); does not derive the quantum holographic KSS bound\",\n");
    json.push_str(&format!("    \"d4q25_rank4_err\": {},\n", fmt_f64(gr.d4q25_rank4_err)));
    json.push_str(&format!(
        "    \"d3q19_proj_rank4_err\": {},\n",
        fmt_f64(gr.d3q19_proj_rank4_err)
    ));
    json.push_str(&format!(
        "    \"d2q9_proj_rank4_err\": {},\n",
        fmt_f64(gr.d2q9_proj_rank4_err)
    ));
    json.push_str(&format!(
        "    \"z2_control_rank4_defect\": {},\n",
        fmt_f64(gr.z2_control_rank4_defect)
    ));
    json.push_str(&format!("    \"kss_bound\": {},\n", fmt_f64(gr.kss_bound)));
    json.push_str(&format!(
        "    \"tau_kss_threshold\": {},\n",
        fmt_f64(gr.tau_kss_threshold)
    ));
    json.push_str(&format!("    \"d3q19_nu_ce\": {},\n", fmt_f64(gr.d3q19_nu_ce)));
    json.push_str(&format!("    \"d3q19_nu_axial\": {},\n", fmt_f64(gr.d3q19_nu_axial)));
    json.push_str(&format!("    \"d3q19_nu_diag\": {},\n", fmt_f64(gr.d3q19_nu_diag)));
    json.push_str(&format!("    \"d3q19_aniso_rel\": {},\n", fmt_f64(gr.d3q19_aniso_rel)));
    json.push_str(&format!(
        "    \"d2q5_ctrl_nu_axial\": {},\n",
        fmt_f64(gr.d2q5_ctrl_nu_axial)
    ));
    json.push_str(&format!(
        "    \"d2q5_ctrl_nu_diag\": {},\n",
        fmt_f64(gr.d2q5_ctrl_nu_diag)
    ));
    json.push_str(&format!(
        "    \"d2q5_ctrl_aniso_rel\": {},\n",
        fmt_f64(gr.d2q5_ctrl_aniso_rel)
    ));
    json.push_str("    \"tau_sweep\": [\n");
    for (idx, r) in gr.tau_sweep.iter().enumerate() {
        let comma = if idx + 1 < gr.tau_sweep.len() { "," } else { "" };
        json.push_str(&format!(
            "      {{\"tau\": {}, \"nu_ce\": {}, \"nu_d2q9_axial\": {}, \"nu_d2q9_diag\": {}, \"aniso_d2q9_rel\": {}, \"eta_over_s\": {}, \"eta_over_s_in_kss\": {}, \"above_kss\": {}}}{}\n",
            fmt_f64(r.tau),
            fmt_f64(r.nu_ce),
            fmt_f64(r.nu_d2q9_axial),
            fmt_f64(r.nu_d2q9_diag),
            fmt_f64(r.aniso_d2q9_rel),
            fmt_f64(r.eta_over_s),
            fmt_f64(r.eta_over_s_in_kss),
            r.above_kss,
            comma
        ));
    }
    json.push_str("    ],\n");
    json.push_str("    \"poiseuille_rows\": [\n");
    for (idx, p) in gr.poiseuille_rows.iter().enumerate() {
        let comma = if idx + 1 < gr.poiseuille_rows.len() { "," } else { "" };
        json.push_str(&format!(
            "      {{\"width\": {}, \"center_to_mean\": {}, \"kappa_full\": {}, \"parabola_r2\": {}}}{}\n",
            p.width,
            fmt_f64(p.center_to_mean),
            fmt_f64(p.kappa_full),
            fmt_f64(p.parabola_r2),
            comma
        ));
    }
    json.push_str("    ]\n");
    json.push_str("  },\n");

    json.push_str("  \"epistemic_boundaries\": {\n");
    json.push_str("    \"zero_prng\": true,\n");
    json.push_str("    \"qec_counting_signature_is_external_experimental_test\": true,\n");
    json.push_str("    \"casimir_free_field_continuum_matches_lattice_ir\": true,\n");
    json.push_str("    \"superfluid_gp_mean_field_not_strongly_correlated_he4\": true,\n");
    json.push_str("    \"graphene_dirac_eta_over_s_uses_chapman_enskog_mapping\": true\n");
    json.push_str("  }\n");
    json.push_str("}\n");

    if let Some(parent) = out_file.parent() {
        if !parent.as_os_str().is_empty() {
            fs::create_dir_all(parent).expect("create output directory");
        }
    }
    let mut file = File::create(&out_file).expect("create results.json");
    file.write_all(json.as_bytes()).expect("write results.json");

    println!(
        "Wrote {} ({}, elapsed {:.3}s, qec={}, casimir={}, superfluid={}, graphene={}, all_passed={})",
        out_file.display(),
        if is_full { "full" } else { "smoke" },
        elapsed_s,
        qec_ok,
        cas_ok,
        sf_ok,
        gr_ok,
        all_passed
    );

    if !all_passed {
        std::process::exit(1);
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn bulk23_ternary_stabilizer_is_isotropic_and_full_rank() {
        let rows = build_hc_bulk23();
        assert_eq!(rows.len(), 23);
        assert_eq!(gf3_rank(&rows), 23);
        for i in 0..rows.len() {
            for j in 0..rows.len() {
                assert_eq!(
                    symp48_mod3(&rows[i], &rows[j]),
                    0,
                    "stabilizer rows {} and {} fail to commute",
                    i,
                    j
                );
            }
        }
    }

    #[test]
    fn binomial_and_angle_wrap_invariants() {
        assert!((binom_f64(10, 3) - 120.0).abs() < 1e-12);
        assert!((binom_f64(24, 0) - 1.0).abs() < 1e-12);
        assert!((wrap_pi(3.0 * PI) - PI).abs() < 1e-12 || (wrap_pi(3.0 * PI) + PI).abs() < 1e-12);
        assert!(wrap_pi(0.5).abs() < PI);
    }
}
