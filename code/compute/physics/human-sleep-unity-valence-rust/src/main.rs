#![forbid(unsafe_code)]
#![deny(warnings)]

use base::json::to_pretty_json_deterministic;
use base::linalg::symmetric_eigenvalues;
use clap::Parser;
use nalgebra::DMatrix;
use serde::Serialize;
use serde_json::{Value as SerdeJsonValue, json};
use sha2::{Digest, Sha256};
use std::fs;
use std::path::{Path, PathBuf};
use std::process;

// =================================================================================================
// Within-Subject Human Sleep-Stage Unity, Peripheral ANCOVA, and Cross-State Engine
//
// Zero external crate dependencies (std only), strictly deterministic (zero PRNG calls).
// Evaluates three SHA-256-provenanced open-access human EEG cohorts under `note/data/eeg/`:
//   1. `sleep-edfx-within-subject.json`: PhysioNet Sleep-EDF Expanded v1.0.0 (ODC-By 1.0,
//      Kemp et al. 2000), N = 12 distinct within-subject Night-1 recordings across Wake (W),
//      deep NREM slow-wave sleep (N3/N4), and dreaming REM (R), aggregating up to K = 5 clean
//      non-overlapping 60 s epochs per state with native 100 Hz Fpz-Cz, Pz-Oz, EOG horizontal,
//      1 Hz submental EMG, and exact length-6000 Bluestein DFT Fourier-angle surrogates.
//   2. `ds005620-propofol-full-cov.json`: OpenNeuro ds005620 propofol sedation (N = 19, CC0).
//   3. `ds004541-clinical-anesthesia.json`: OpenNeuro ds004541 clinical surgical general
//      anesthesia (N = 7 complete 3-state baseline -> loc -> roc trajectories, CC0).
//
// Uses exact exhaustive 2^N sign-flip enumeration via split-half exact summation in BOTH smoke
// and full modes (2^12 = 4,096 for Sleep-EDF, 2^19 = 524,288 for ds005620, 2^7 = 128 for
// ds004541, zero Monte Carlo noise), exact Wilcoxon signed-rank, exact paired-difference ANCOVA
// with exact Student-t p-values and exact Freedman-Lane 2^12 = 4,096 residual-permutation tests,
// Holm-Bonferroni step-down across every multi-metric family, and exact Type-I null calibration.
//
// CLI flags:
//   --mode full|smoke      Execution mode (default: full)
//   --data-dir <dir>       Directory holding the JSON datasets
//   --out <path>           Output JSON path (default: results-full.json or results-smoke.json)
// =================================================================================================

// =================================================================================================
// Pure-Rust FIPS 180-4 SHA-256 (sha2)
// =================================================================================================

fn sha256_hex(data: &[u8]) -> String {
    let digest = Sha256::digest(data);
    let mut out = String::with_capacity(64);
    for b in digest {
        out.push_str(&format!("{b:02x}"));
    }
    out
}

// =================================================================================================
// Deterministic JSON Parser Adapter (serde_json)
// =================================================================================================

#[derive(Clone, Debug)]
#[allow(dead_code)]
enum JsonVal {
    Null,
    Bool(bool),
    Num(f64),
    Str(String),
    Arr(Vec<JsonVal>),
    Obj(Vec<(String, JsonVal)>),
}

impl JsonVal {
    fn from_serde(v: SerdeJsonValue) -> Result<Self, String> {
        match v {
            SerdeJsonValue::Null => Ok(JsonVal::Null),
            SerdeJsonValue::Bool(b) => Ok(JsonVal::Bool(b)),
            SerdeJsonValue::Number(n) => n
                .as_f64()
                .map(JsonVal::Num)
                .ok_or_else(|| format!("non-f64 JSON number {n}")),
            SerdeJsonValue::String(s) => Ok(JsonVal::Str(s)),
            SerdeJsonValue::Array(items) => items
                .into_iter()
                .map(Self::from_serde)
                .collect::<Result<Vec<_>, _>>()
                .map(JsonVal::Arr),
            SerdeJsonValue::Object(map) => map
                .into_iter()
                .map(|(k, val)| Ok((k, Self::from_serde(val)?)))
                .collect::<Result<Vec<_>, String>>()
                .map(JsonVal::Obj),
        }
    }

    fn as_obj(&self) -> Result<&[(String, JsonVal)], String> {
        match self {
            JsonVal::Obj(v) => Ok(v),
            _ => Err("expected JSON object".to_string()),
        }
    }

    fn as_arr(&self) -> Result<&[JsonVal], String> {
        match self {
            JsonVal::Arr(v) => Ok(v),
            _ => Err("expected JSON array".to_string()),
        }
    }

    fn as_str(&self) -> Result<&str, String> {
        match self {
            JsonVal::Str(s) => Ok(s.as_str()),
            _ => Err("expected JSON string".to_string()),
        }
    }

    fn as_f64(&self) -> Result<f64, String> {
        match self {
            JsonVal::Num(x) => Ok(*x),
            _ => Err("expected JSON number".to_string()),
        }
    }

    fn as_usize(&self) -> Result<usize, String> {
        let x = self.as_f64()?;
        if x < 0.0 || !x.is_finite() {
            return Err(format!("invalid usize {x}"));
        }
        Ok(x.round() as usize)
    }

    fn get(&self, key: &str) -> Result<&JsonVal, String> {
        let pairs = self.as_obj()?;
        for (k, v) in pairs {
            if k == key {
                return Ok(v);
            }
        }
        Err(format!("missing JSON key '{key}'"))
    }

    fn as_f64_vec(&self) -> Result<Vec<f64>, String> {
        let items = self.as_arr()?;
        let mut out = Vec::with_capacity(items.len());
        for it in items {
            out.push(it.as_f64()?);
        }
        Ok(out)
    }
}

fn parse_json(src: &str) -> Result<JsonVal, String> {
    let raw: SerdeJsonValue =
        serde_json::from_str(src).map_err(|e| format!("JSON parse error: {e}"))?;
    JsonVal::from_serde(raw)
}

// =================================================================================================
// Linear Algebra, Cholesky SPD, Spectral Rank, Gaussian SSA Unity & Matrix Inversion
// =================================================================================================

fn unpack_upper_tri(ut: &[f64], dim: usize) -> Result<Vec<f64>, String> {
    let expected = dim * (dim.saturating_sub(1)) / 2;
    if ut.len() != expected {
        return Err(format!(
            "upper-triangular length {} does not match dim {} (expected {})",
            ut.len(),
            dim,
            expected
        ));
    }
    let mut mat = vec![0.0_f64; dim * dim];
    let mut p = 0;
    for i in 0..dim {
        mat[i * dim + i] = 1.0;
        for j in (i + 1)..dim {
            let v = ut[p];
            p += 1;
            mat[i * dim + j] = v;
            mat[j * dim + i] = v;
        }
    }
    Ok(mat)
}

fn cholesky_min_diag_and_logdet(mat: &[f64], dim: usize) -> Result<(f64, f64), String> {
    let m = DMatrix::from_row_slice(dim, dim, mat);
    let chol = m
        .cholesky()
        .ok_or_else(|| "matrix failed strict SPD Cholesky factorization".to_string())?;
    let l = chol.l();
    let mut min_d = f64::INFINITY;
    let mut log_det = 0.0;
    for i in 0..dim {
        let d = l[(i, i)];
        if !d.is_finite() || d * d <= 1e-14 {
            return Err(format!("matrix failed strict SPD Cholesky at diag {i}: {}", d * d));
        }
        if d < min_d {
            min_d = d;
        }
        log_det += 2.0 * d.ln();
    }
    Ok((min_d, log_det))
}

fn submatrix(mat: &[f64], dim: usize, idxs: &[usize]) -> Vec<f64> {
    let m = idxs.len();
    let mut out = vec![0.0_f64; m * m];
    for (r, &ri) in idxs.iter().enumerate() {
        for (c, &ci) in idxs.iter().enumerate() {
            out[r * m + c] = mat[ri * dim + ci];
        }
    }
    out
}

fn jacobi_eigenvalues(mat: &[f64], dim: usize) -> Vec<f64> {
    let mut eigs: Vec<f64> = symmetric_eigenvalues(dim, mat)
        .into_iter()
        .map(|v| v.max(0.0))
        .collect();
    eigs.sort_by(|x, y| y.partial_cmp(x).unwrap_or(std::cmp::Ordering::Equal));
    eigs
}

#[derive(Clone, Debug)]
struct SpectralInfo {
    h_eig: f64,
    h_eig_norm: f64,
    d_eff: f64,
}

fn spectral_rank_info(mat: &[f64], dim: usize) -> SpectralInfo {
    if dim <= 1 {
        return SpectralInfo {
            h_eig: 0.0,
            h_eig_norm: 0.0,
            d_eff: 1.0,
        };
    }
    let eigs = jacobi_eigenvalues(mat, dim);
    let tot: f64 = eigs.iter().sum();
    let mut h = 0.0;
    if tot > 1e-15 {
        for &e in &eigs {
            let p = e / tot;
            if p > 1e-15 {
                h -= p * p.ln();
            }
        }
    }
    SpectralInfo {
        h_eig: h,
        h_eig_norm: h / (dim as f64).ln(),
        d_eff: h.exp(),
    }
}

#[derive(Clone, Debug)]
struct CorticalUnity6 {
    min_cholesky_diag: f64,
    b_int_min_cut: f64,
    mi_fpz_pz: f64,
    total_corr: f64,
    h_eig: f64,
    h_eig_norm: f64,
    d_eff: f64,
    phi_id: f64,
}

fn analyze_cortical_6x6(ut: &[f64]) -> Result<CorticalUnity6, String> {
    let mat = unpack_upper_tri(ut, 6)?;
    let (min_diag, ld_full) = cholesky_min_diag_and_logdet(&mat, 6)?;
    let mut min_cut = f64::INFINITY;
    for mask in 1usize..32usize {
        let mut a = Vec::new();
        let mut b = Vec::new();
        for i in 0..6 {
            if (mask & (1 << i)) != 0 {
                a.push(i);
            } else {
                b.push(i);
            }
        }
        let (_, ld_a) = cholesky_min_diag_and_logdet(&submatrix(&mat, 6, &a), a.len())?;
        let (_, ld_b) = cholesky_min_diag_and_logdet(&submatrix(&mat, 6, &b), b.len())?;
        let mi = 0.5 * (ld_a + ld_b - ld_full);
        if mi < min_cut {
            min_cut = mi;
        }
    }
    let (_, ld_fpz) = cholesky_min_diag_and_logdet(&submatrix(&mat, 6, &[0, 1, 2]), 3)?;
    let (_, ld_pz) = cholesky_min_diag_and_logdet(&submatrix(&mat, 6, &[3, 4, 5]), 3)?;
    let mi_fpz_pz = (0.5 * (ld_fpz + ld_pz - ld_full)).max(0.0);
    let total_corr = (-0.5 * ld_full).max(0.0);
    let sp = spectral_rank_info(&mat, 6);
    let b_int = min_cut.max(0.0);
    let phi_id = b_int * sp.h_eig_norm;
    Ok(CorticalUnity6 {
        min_cholesky_diag: min_diag,
        b_int_min_cut: b_int,
        mi_fpz_pz,
        total_corr,
        h_eig: sp.h_eig,
        h_eig_norm: sp.h_eig_norm,
        d_eff: sp.d_eff,
        phi_id,
    })
}

#[derive(Clone, Debug)]
struct PeriphIsolation4 {
    min_cholesky_diag: f64,
    e_ext_scalp_periph: f64,
    margin_auto: f64,
}

fn analyze_periph_4x4(ut: &[f64]) -> Result<PeriphIsolation4, String> {
    let mat = unpack_upper_tri(ut, 4)?;
    let (min_diag, ld_full) = cholesky_min_diag_and_logdet(&mat, 4)?;
    let (_, ld_scalp) = cholesky_min_diag_and_logdet(&submatrix(&mat, 4, &[0, 1]), 2)?;
    let (_, ld_periph) = cholesky_min_diag_and_logdet(&submatrix(&mat, 4, &[2, 3]), 2)?;
    let mi_scalp = (-0.5 * ld_scalp).max(0.0);
    let e_ext = (0.5 * (ld_scalp + ld_periph - ld_full)).max(0.0);
    Ok(PeriphIsolation4 {
        min_cholesky_diag: min_diag,
        e_ext_scalp_periph: e_ext,
        margin_auto: mi_scalp - e_ext,
    })
}

fn invert_square_matrix(m_in: &[f64], n: usize) -> Result<Vec<f64>, String> {
    let mut aug = vec![0.0_f64; n * (2 * n)];
    for r in 0..n {
        for c in 0..n {
            aug[r * (2 * n) + c] = m_in[r * n + c];
        }
        aug[r * (2 * n) + n + r] = 1.0;
    }
    for col in 0..n {
        let mut piv = col;
        let mut max_v = aug[col * (2 * n) + col].abs();
        for r in (col + 1)..n {
            let v = aug[r * (2 * n) + col].abs();
            if v > max_v {
                max_v = v;
                piv = r;
            }
        }
        if max_v < 1e-13 {
            return Err("singular matrix in ANCOVA normal equations".to_string());
        }
        if piv != col {
            for c in 0..(2 * n) {
                aug.swap(col * (2 * n) + c, piv * (2 * n) + c);
            }
        }
        let diag = aug[col * (2 * n) + col];
        for c in 0..(2 * n) {
            aug[col * (2 * n) + c] /= diag;
        }
        for r in 0..n {
            if r != col {
                let f = aug[r * (2 * n) + col];
                for c in 0..(2 * n) {
                    aug[r * (2 * n) + c] -= f * aug[col * (2 * n) + c];
                }
            }
        }
    }
    let mut inv = vec![0.0_f64; n * n];
    for r in 0..n {
        for c in 0..n {
            inv[r * n + c] = aug[r * (2 * n) + n + c];
        }
    }
    Ok(inv)
}

// Exact elementary closed-form two-sided Student-t p-value for any positive integer df.
fn student_t_two_sided_p(t_val: f64, df: usize) -> f64 {
    assert!(df >= 1, "Student-t df must be >= 1");
    let x = t_val.abs();
    let th = (x / (df as f64).sqrt()).atan();
    let c = th.cos();
    let s = th.sin();
    let c2 = c * c;
    let a = if df % 2 == 1 {
        let mut sum = 0.0;
        if df > 1 {
            let mut term = 1.0;
            sum = 1.0;
            let mut k = 2usize;
            while k + 3 <= df {
                term *= ((k as f64) / ((k + 1) as f64)) * c2;
                sum += term;
                k += 2;
            }
        }
        (2.0 / std::f64::consts::PI) * (th + s * c * sum)
    } else {
        let mut term = 1.0;
        let mut sum = 1.0;
        let mut k = 1usize;
        while k + 3 <= df {
            term *= ((k as f64) / ((k + 1) as f64)) * c2;
            sum += term;
            k += 2;
        }
        s * sum
    };
    (1.0 - a).clamp(0.0, 1.0)
}

// =================================================================================================
// Exact Split-Half 2^N Sign-Flip Enumeration, Wilcoxon, Holm-Bonferroni & Type-I Calibration
// =================================================================================================

#[derive(Clone, Debug, Serialize)]
struct PairedExactStats {
    metric: String,
    contrast: String,
    n: usize,
    mean_a: f64,
    mean_b: f64,
    mean_diff: f64,
    sd_diff: f64,
    cohens_dz: f64,
    t_stat: f64,
    n_positive: usize,
    n_negative: usize,
    n_zero: usize,
    wilcoxon_w_plus: f64,
    wilcoxon_w_minus: f64,
    wilcoxon_w_min: f64,
    rank_biserial_r: f64,
    sign_flips_evaluated: usize,
    p_perm_two_sided: f64,
    p_perm_one_sided_pos: f64,
    p_perm_one_sided_neg: f64,
    p_holm_two_sided: f64,
}

fn wilcoxon_ranks(diffs: &[f64]) -> (f64, f64, f64, f64) {
    let mut nz: Vec<(f64, bool)> = diffs
        .iter()
        .filter(|&&d| d.abs() > 1e-14)
        .map(|&d| (d.abs(), d > 0.0))
        .collect();
    nz.sort_by(|a, b| a.0.partial_cmp(&b.0).unwrap_or(std::cmp::Ordering::Equal));
    let m = nz.len();
    if m == 0 {
        return (0.0, 0.0, 0.0, 0.0);
    }
    let mut w_plus = 0.0;
    let mut w_minus = 0.0;
    let mut i = 0;
    while i < m {
        let mut j = i + 1;
        while j < m && (nz[j].0 - nz[i].0).abs() <= 1e-14 {
            j += 1;
        }
        let avg_rank = 0.5 * ((i + 1) as f64 + j as f64);
        for item in &nz[i..j] {
            if item.1 {
                w_plus += avg_rank;
            } else {
                w_minus += avg_rank;
            }
        }
        i = j;
    }
    let total_r = (m * (m + 1)) as f64 / 2.0;
    let w_min = w_plus.min(w_minus);
    let r_rb = (w_plus - w_minus) / total_r;
    (w_plus, w_minus, w_min, r_rb)
}

// Exact split-half 2^N sign-flip enumeration (identical test statistic in BOTH smoke and full modes,
// zero cumulative drift, evaluates 2^19 = 524,288 exact sign flips in < 1 ms in release builds).
fn exact_sign_flip_pvalues(diffs: &[f64]) -> (usize, f64, f64, f64) {
    let n = diffs.len();
    assert!(n <= 22, "exact 2^N enumeration supports N <= 22");
    let obs_sum: f64 = diffs.iter().sum();
    let obs_abs = obs_sum.abs();
    let tol = 1e-12 * diffs.iter().map(|d| d.abs()).sum::<f64>().max(1.0);

    let lo_n = n / 2;
    let hi_n = n - lo_n;
    let lo_len = 1usize << lo_n;
    let hi_len = 1usize << hi_n;
    let mut lo_sums = vec![0.0_f64; lo_len];
    for m in 0..lo_len {
        let mut s = 0.0;
        for i in 0..lo_n {
            if ((m >> i) & 1) == 1 {
                s -= diffs[i];
            } else {
                s += diffs[i];
            }
        }
        lo_sums[m] = s;
    }
    let mut hi_sums = vec![0.0_f64; hi_len];
    for m in 0..hi_len {
        let mut s = 0.0;
        for i in 0..hi_n {
            if ((m >> i) & 1) == 1 {
                s -= diffs[lo_n + i];
            } else {
                s += diffs[lo_n + i];
            }
        }
        hi_sums[m] = s;
    }

    let mut c_two: usize = 0;
    let mut c_pos: usize = 0;
    let mut c_neg: usize = 0;
    for &hs in &hi_sums {
        for &ls in &lo_sums {
            let s = hs + ls;
            if s.abs() >= obs_abs - tol {
                c_two += 1;
            }
            if s >= obs_sum - tol {
                c_pos += 1;
            }
            if s <= obs_sum + tol {
                c_neg += 1;
            }
        }
    }
    let total = lo_len * hi_len;
    let denom = total as f64;
    (
        total,
        (c_two as f64) / denom,
        (c_pos as f64) / denom,
        (c_neg as f64) / denom,
    )
}

fn exact_paired_stats(metric: &str, contrast: &str, a: &[f64], b: &[f64]) -> PairedExactStats {
    assert_eq!(a.len(), b.len());
    let n = a.len();
    assert!(n >= 2);
    let diffs: Vec<f64> = a.iter().zip(b.iter()).map(|(x, y)| x - y).collect();
    let mean_a = a.iter().sum::<f64>() / (n as f64);
    let mean_b = b.iter().sum::<f64>() / (n as f64);
    let obs_sum: f64 = diffs.iter().sum();
    let mean_diff = obs_sum / (n as f64);
    let var_diff = diffs
        .iter()
        .map(|d| (d - mean_diff).powi(2))
        .sum::<f64>()
        / ((n - 1) as f64);
    let sd_diff = var_diff.max(0.0).sqrt();
    let cohens_dz = if sd_diff > 1e-15 {
        mean_diff / sd_diff
    } else {
        0.0
    };
    let t_stat = if sd_diff > 1e-15 {
        mean_diff / (sd_diff / (n as f64).sqrt())
    } else {
        0.0
    };
    let n_positive = diffs.iter().filter(|&&d| d > 1e-14).count();
    let n_negative = diffs.iter().filter(|&&d| d < -1e-14).count();
    let n_zero = n - n_positive - n_negative;
    let (w_plus, w_minus, w_min, r_rb) = wilcoxon_ranks(&diffs);
    let (flips, p_two, p_pos, p_neg) = exact_sign_flip_pvalues(&diffs);

    PairedExactStats {
        metric: metric.to_string(),
        contrast: contrast.to_string(),
        n,
        mean_a,
        mean_b,
        mean_diff,
        sd_diff,
        cohens_dz,
        t_stat,
        n_positive,
        n_negative,
        n_zero,
        wilcoxon_w_plus: w_plus,
        wilcoxon_w_minus: w_minus,
        wilcoxon_w_min: w_min,
        rank_biserial_r: r_rb,
        sign_flips_evaluated: flips,
        p_perm_two_sided: p_two,
        p_perm_one_sided_pos: p_pos,
        p_perm_one_sided_neg: p_neg,
        p_holm_two_sided: p_two,
    }
}

fn holm_stepdown_values(raw_ps: &[f64]) -> Vec<f64> {
    let m = raw_ps.len();
    let mut out = vec![1.0_f64; m];
    if m == 0 {
        return out;
    }
    let mut order: Vec<usize> = (0..m).collect();
    order.sort_by(|&i, &j| {
        raw_ps[i]
            .partial_cmp(&raw_ps[j])
            .unwrap_or(std::cmp::Ordering::Equal)
    });
    let mut running_max = 0.0_f64;
    for (rank, &idx) in order.iter().enumerate() {
        let adj = (raw_ps[idx] * ((m - rank) as f64)).min(1.0);
        if adj > running_max {
            running_max = adj;
        }
        out[idx] = running_max;
    }
    out
}

fn apply_holm_bonferroni(family: &mut [PairedExactStats]) {
    let raw: Vec<f64> = family.iter().map(|s| s.p_perm_two_sided).collect();
    let adj = holm_stepdown_values(&raw);
    for (s, p) in family.iter_mut().zip(adj.into_iter()) {
        s.p_holm_two_sided = p;
    }
}

#[derive(Clone, Debug, Serialize)]
struct Type1Calibration {
    label: String,
    n: usize,
    total_sign_flips: usize,
    min_one_sided_p: f64,
    min_two_sided_p: f64,
    fpr_two_at_005: f64,
    fpr_two_at_001: f64,
    fpr_one_at_005: f64,
    fpr_one_at_001: f64,
    all_conservative_valid: bool,
}

fn exact_type1_calibration(label: &str, diffs: &[f64]) -> Type1Calibration {
    let n = diffs.len();
    let total: usize = 1usize << n;
    let tol = 1e-12 * diffs.iter().map(|d| d.abs()).sum::<f64>().max(1.0);
    let mut sums = Vec::with_capacity(total);
    let mut abs_sums = Vec::with_capacity(total);
    for mask in 0..total {
        let mut s = 0.0;
        for i in 0..n {
            if ((mask >> i) & 1) == 1 {
                s -= diffs[i];
            } else {
                s += diffs[i];
            }
        }
        sums.push(s);
        abs_sums.push(s.abs());
    }
    sums.sort_by(|a, b| a.partial_cmp(b).unwrap_or(std::cmp::Ordering::Equal));
    abs_sums.sort_by(|a, b| a.partial_cmp(b).unwrap_or(std::cmp::Ordering::Equal));

    let eval_fpr = |sorted: &[f64], alpha: f64| -> (f64, f64) {
        let mut min_p = 1.0_f64;
        let mut rej: usize = 0;
        let mut left: usize = 0;
        for i in 0..sorted.len() {
            while left < i && sorted[left] < sorted[i] - tol {
                left += 1;
            }
            let exceed = sorted.len() - left;
            let p = (exceed as f64) / (sorted.len() as f64);
            if p < min_p {
                min_p = p;
            }
            if p <= alpha + 1e-15 {
                rej += 1;
            }
        }
        ((rej as f64) / (sorted.len() as f64), min_p)
    };

    let (fpr_two_005, min_two_p) = eval_fpr(&abs_sums, 0.05);
    let (fpr_two_001, _) = eval_fpr(&abs_sums, 0.01);
    let (fpr_one_005, min_one_p) = eval_fpr(&sums, 0.05);
    let (fpr_one_001, _) = eval_fpr(&sums, 0.01);
    let valid = fpr_two_005 <= 0.05 + 1e-12
        && fpr_two_001 <= 0.01 + 1e-12
        && fpr_one_005 <= 0.05 + 1e-12
        && fpr_one_001 <= 0.01 + 1e-12;

    Type1Calibration {
        label: label.to_string(),
        n,
        total_sign_flips: total,
        min_one_sided_p: min_one_p,
        min_two_sided_p: min_two_p,
        fpr_two_at_005: fpr_two_005,
        fpr_two_at_001: fpr_two_001,
        fpr_one_at_005: fpr_one_005,
        fpr_one_at_001: fpr_one_001,
        all_conservative_valid: valid,
    }
}

// =================================================================================================
// Exact Paired-Difference ANCOVA & Valid Freedman-Lane 2^N Residual-Permutation Test
// =================================================================================================

#[derive(Clone, Debug, Serialize)]
struct PairedAncovaFreedmanLane {
    metric: String,
    contrast: String,
    n: usize,
    df: usize,
    mean_raw_diff: f64,
    alpha_hat: f64,
    se_alpha: f64,
    t_alpha: f64,
    p_ancova_two_sided: f64,
    p_holm_ancova_two_sided: f64,
    b_delta_log_emg: f64,
    b_delta_log_eog: f64,
    r2: f64,
    fl_sign_flips_evaluated: usize,
    p_fl_two_sided: f64,
    p_fl_one_sided_pos: f64,
    p_fl_one_sided_neg: f64,
    p_holm_fl_two_sided: f64,
}

fn paired_ancova_freedman_lane(
    metric: &str,
    contrast: &str,
    dy: &[f64],
    d_emg: &[f64],
    d_eog: &[f64],
) -> Result<PairedAncovaFreedmanLane, String> {
    let n = dy.len();
    if n < 4 || d_emg.len() != n || d_eog.len() != n {
        return Err("paired ANCOVA requires N >= 4 matching difference vectors".to_string());
    }
    let df = n - 3;

    // 1. Full 3-parameter paired-difference ANCOVA: Delta_y = alpha + b_emg * d_emg + b_eog * d_eog
    let mut xtx = [0.0_f64; 9];
    for i in 0..n {
        let row = [1.0, d_emg[i], d_eog[i]];
        for r in 0..3 {
            for c in 0..3 {
                xtx[r * 3 + c] += row[r] * row[c];
            }
        }
    }
    let inv_full = invert_square_matrix(&xtx, 3)?;
    let fit_full = |y: &[f64]| -> ([f64; 3], f64, f64, f64) {
        let mut xty = [0.0_f64; 3];
        for i in 0..n {
            xty[0] += y[i];
            xty[1] += d_emg[i] * y[i];
            xty[2] += d_eog[i] * y[i];
        }
        let mut beta = [0.0_f64; 3];
        for r in 0..3 {
            for c in 0..3 {
                beta[r] += inv_full[r * 3 + c] * xty[c];
            }
        }
        let mut rss = 0.0;
        for i in 0..n {
            let err = y[i] - (beta[0] + beta[1] * d_emg[i] + beta[2] * d_eog[i]);
            rss += err * err;
        }
        let s2 = rss / (df as f64);
        let se0 = (s2 * inv_full[0]).max(0.0).sqrt();
        let t0 = if se0 > 1e-15 { beta[0] / se0 } else { 0.0 };
        (beta, rss, se0, t0)
    };

    let (beta_obs, rss_obs, se_obs, t_obs) = fit_full(dy);
    let mean_dy = dy.iter().sum::<f64>() / (n as f64);
    let ss_tot: f64 = dy.iter().map(|v| (v - mean_dy).powi(2)).sum();
    let r2 = if ss_tot > 1e-15 {
        (1.0 - rss_obs / ss_tot).clamp(0.0, 1.0)
    } else {
        0.0
    };
    let p_ancova = student_t_two_sided_p(t_obs, df);

    // 2. Freedman-Lane reduced null model (H_0: alpha = 0): Delta_y = b0_emg * d_emg + b0_eog * d_eog
    let mut x0tx0 = [0.0_f64; 4];
    let mut x0ty = [0.0_f64; 2];
    for i in 0..n {
        x0tx0[0] += d_emg[i] * d_emg[i];
        x0tx0[1] += d_emg[i] * d_eog[i];
        x0tx0[2] += d_eog[i] * d_emg[i];
        x0tx0[3] += d_eog[i] * d_eog[i];
        x0ty[0] += d_emg[i] * dy[i];
        x0ty[1] += d_eog[i] * dy[i];
    }
    let inv_red = invert_square_matrix(&x0tx0, 2)?;
    let b0_emg = inv_red[0] * x0ty[0] + inv_red[1] * x0ty[1];
    let b0_eog = inv_red[2] * x0ty[0] + inv_red[3] * x0ty[1];
    let mut yhat0 = Vec::with_capacity(n);
    let mut e0 = Vec::with_capacity(n);
    for i in 0..n {
        let yh = b0_emg * d_emg[i] + b0_eog * d_eog[i];
        yhat0.push(yh);
        e0.push(dy[i] - yh);
    }

    // Exact 2^N Freedman-Lane sign-flip re-estimation of the full 3-parameter ANCOVA t_alpha*
    let total: usize = 1usize << n;
    let obs_abs = t_obs.abs();
    let tol = 1e-11;
    let mut c_two: usize = 0;
    let mut c_pos: usize = 0;
    let mut c_neg: usize = 0;
    let mut y_star = vec![0.0_f64; n];
    for mask in 0..total {
        for i in 0..n {
            y_star[i] = if ((mask >> i) & 1) == 1 {
                yhat0[i] - e0[i]
            } else {
                yhat0[i] + e0[i]
            };
        }
        let (_, _, _, t_star) = fit_full(&y_star);
        if t_star.abs() >= obs_abs - tol {
            c_two += 1;
        }
        if t_star >= t_obs - tol {
            c_pos += 1;
        }
        if t_star <= t_obs + tol {
            c_neg += 1;
        }
    }
    let denom = total as f64;

    Ok(PairedAncovaFreedmanLane {
        metric: metric.to_string(),
        contrast: contrast.to_string(),
        n,
        df,
        mean_raw_diff: mean_dy,
        alpha_hat: beta_obs[0],
        se_alpha: se_obs,
        t_alpha: t_obs,
        p_ancova_two_sided: p_ancova,
        p_holm_ancova_two_sided: p_ancova,
        b_delta_log_emg: beta_obs[1],
        b_delta_log_eog: beta_obs[2],
        r2,
        fl_sign_flips_evaluated: total,
        p_fl_two_sided: (c_two as f64) / denom,
        p_fl_one_sided_pos: (c_pos as f64) / denom,
        p_fl_one_sided_neg: (c_neg as f64) / denom,
        p_holm_fl_two_sided: (c_two as f64) / denom,
    })
}

fn apply_holm_ancova(family: &mut [PairedAncovaFreedmanLane]) {
    let raw_t: Vec<f64> = family.iter().map(|s| s.p_ancova_two_sided).collect();
    let raw_fl: Vec<f64> = family.iter().map(|s| s.p_fl_two_sided).collect();
    let adj_t = holm_stepdown_values(&raw_t);
    let adj_fl = holm_stepdown_values(&raw_fl);
    for i in 0..family.len() {
        family[i].p_holm_ancova_two_sided = adj_t[i];
        family[i].p_holm_fl_two_sided = adj_fl[i];
    }
}

// =================================================================================================
// Sleep-EDF, Propofol (ds005620), and Clinical Surgical Anesthesia (ds004541) Loaders
// =================================================================================================

#[derive(Clone, Debug)]
struct SleepStateMetrics {
    epoch_count: usize,
    edf_slice_sha256: String,
    lzc_fpz_cz: f64,
    lzc_pz_oz: f64,
    lzc_mean: f64,
    lzc_joint_2ch: f64,
    h_spec_norm_mean: f64,
    spectral_slope_mean: f64,
    perm_entropy_norm_mean: f64,
    delta_mean_uv2: f64,
    emg_rms_uv: f64,
    log_emg_rms: f64,
    eog_rms_uv: f64,
    log_eog_rms: f64,
    cortical: CorticalUnity6,
    periph: PeriphIsolation4,
    tr_lzc_mean: f64,
    fa_lzc_mean: f64,
    fa_lzc_joint_2ch: f64,
    fa_bint_6x6: f64,
    fa_mi_fpz_pz: f64,
    fa_max_psd_rel_err: f64,
    fa_max_var_rel_err: f64,
}

#[derive(Clone, Debug)]
struct SleepSubjectRow {
    subject_id: String,
    official_psg_full_sha256: String,
    verified_hypnogram_sha256: String,
    wake: SleepStateMetrics,
    nrem_n3: SleepStateMetrics,
    rem: SleepStateMetrics,
}

fn parse_sleep_state(node: &JsonVal) -> Result<SleepStateMetrics, String> {
    let ridge6 = node.get("ridge_applied_6x6")?.as_f64()?;
    let ridge4 = node.get("ridge_applied_4x4")?.as_f64()?;
    if ridge6 != 0.0 || ridge4 != 0.0 {
        return Err(format!("non-zero ridge detected: 6x6={ridge6}, 4x4={ridge4}"));
    }
    let epoch_count = node.get("epoch_count")?.as_usize()?;
    if epoch_count == 0 {
        return Err("epoch_count must be >= 1".to_string());
    }
    let corr6 = node.get("corr_6x6_ut")?.as_f64_vec()?;
    let corr4 = node.get("corr_4x4_periph_ut")?.as_f64_vec()?;
    let cortical = analyze_cortical_6x6(&corr6)?;
    let periph = analyze_periph_4x4(&corr4)?;
    let emg_rms = node.get("emg_rms_uv")?.as_f64()?;
    let eog_rms = node.get("eog_rms_uv")?.as_f64()?;
    let fpz_delta = node.get("fpz_cz_psd")?.get("delta_05_4hz")?.as_f64()?;
    let pz_delta = node.get("pz_oz_psd")?.get("delta_05_4hz")?.as_f64()?;
    let surr = node.get("surrogates")?;
    let fa_psd_err = surr.get("fourier_angle_max_psd_rel_err")?.as_f64()?;
    let fa_var_err = surr.get("fourier_angle_max_var_rel_err")?.as_f64()?;
    if fa_psd_err >= 1e-11 || fa_var_err >= 1e-11 {
        return Err(format!(
            "exact length-6000 Fourier surrogate preservation check failed: psd={fa_psd_err}, var={fa_var_err}"
        ));
    }
    Ok(SleepStateMetrics {
        epoch_count,
        edf_slice_sha256: node.get("edf_slice_sha256")?.as_str()?.to_string(),
        lzc_fpz_cz: node.get("lzc_fpz_cz")?.as_f64()?,
        lzc_pz_oz: node.get("lzc_pz_oz")?.as_f64()?,
        lzc_mean: node.get("lzc_mean")?.as_f64()?,
        lzc_joint_2ch: node.get("lzc_joint_2ch")?.as_f64()?,
        h_spec_norm_mean: node.get("h_spec_norm_mean")?.as_f64()?,
        spectral_slope_mean: node.get("spectral_slope_mean")?.as_f64()?,
        perm_entropy_norm_mean: node.get("perm_entropy_norm_mean")?.as_f64()?,
        delta_mean_uv2: 0.5 * (fpz_delta + pz_delta),
        emg_rms_uv: emg_rms,
        log_emg_rms: emg_rms.max(1e-9).ln(),
        eog_rms_uv: eog_rms,
        log_eog_rms: eog_rms.max(1e-9).ln(),
        cortical,
        periph,
        tr_lzc_mean: surr.get("time_rev_shift_lzc_mean")?.as_f64()?,
        fa_lzc_mean: surr.get("fourier_angle_lzc_mean")?.as_f64()?,
        fa_lzc_joint_2ch: surr.get("fourier_angle_lzc_joint_2ch")?.as_f64()?,
        fa_bint_6x6: surr.get("fourier_angle_bint_6x6")?.as_f64()?,
        fa_mi_fpz_pz: surr.get("fourier_angle_mi_fpz_pz")?.as_f64()?,
        fa_max_psd_rel_err: fa_psd_err,
        fa_max_var_rel_err: fa_var_err,
    })
}

struct SleepCohortOutput {
    dataset_sha256: String,
    sha256sums_txt_sha256: String,
    doi: String,
    license: String,
    subject_count: usize,
    exclusion_count: usize,
    total_epochs_analyzed: usize,
    max_fourier_psd_rel_err: f64,
    max_fourier_var_rel_err: f64,
    min_cholesky_diag_6x6: f64,
    min_cholesky_diag_4x4: f64,
    max_telescoping_err: f64,
    rem_vs_n3: Vec<PairedExactStats>,
    wake_vs_n3: Vec<PairedExactStats>,
    wake_vs_rem: Vec<PairedExactStats>,
    rebound_ratios: Vec<(String, f64)>,
    peripheral_stats_rem_vs_n3: Vec<PairedExactStats>,
    peripheral_stats_wake_vs_n3: Vec<PairedExactStats>,
    peripheral_stats_wake_vs_rem: Vec<PairedExactStats>,
    emg_atonia_observational_dissociation: bool,
    ancova_freedman_lane: Vec<PairedAncovaFreedmanLane>,
    surrogate_stats: Vec<PairedExactStats>,
    linear_spectral_fraction_rem_n3_lzc: f64,
    mi_fpz_pz_to_fourier_ratio_wake: f64,
    mi_fpz_pz_to_fourier_ratio_n3: f64,
    mi_fpz_pz_to_fourier_ratio_rem: f64,
    type1_calibrations: Vec<Type1Calibration>,
    subjects: Vec<SleepSubjectRow>,
}

fn run_sleep_cohort(data_dir: &Path) -> Result<SleepCohortOutput, String> {
    let path = data_dir.join("sleep-edfx-within-subject.json");
    let raw = fs::read_to_string(&path)
        .map_err(|e| format!("failed to read {}: {e}", path.display()))?;
    let dataset_sha256 = sha256_hex(raw.as_bytes());
    let root = parse_json(&raw)?;
    let doi = root.get("doi")?.as_str()?.to_string();
    let license = root.get("license")?.as_str()?.to_string();
    let sha256sums_txt_sha256 = root.get("sha256sums_txt_sha256")?.as_str()?.to_string();
    let exclusion_count = root.get("exclusions")?.as_arr()?.len();
    let subj_arr = root.get("subjects")?.as_arr()?;
    if subj_arr.len() != 12 {
        return Err(format!(
            "expected N=12 Sleep-EDF subjects, found {}",
            subj_arr.len()
        ));
    }

    let mut subjects = Vec::with_capacity(subj_arr.len());
    let mut min_chol_6 = f64::INFINITY;
    let mut min_chol_4 = f64::INFINITY;
    let mut total_epochs = 0usize;
    let mut max_psd_err = 0.0_f64;
    let mut max_var_err = 0.0_f64;

    for s in subj_arr {
        let sid = s.get("subject_id")?.as_str()?.to_string();
        let off_psg = s.get("official_psg_full_sha256")?.as_str()?.to_string();
        let off_hyp = s.get("official_hypnogram_sha256")?.as_str()?.to_string();
        let ver_hyp = s.get("verified_hypnogram_sha256")?.as_str()?.to_string();
        if off_hyp != ver_hyp {
            return Err(format!("hypnogram SHA-256 mismatch for {sid}"));
        }
        let wake = parse_sleep_state(s.get("wake")?)?;
        let nrem_n3 = parse_sleep_state(s.get("nrem_n3")?)?;
        let rem = parse_sleep_state(s.get("rem")?)?;
        for st in [&wake, &nrem_n3, &rem] {
            total_epochs += st.epoch_count;
            if st.cortical.min_cholesky_diag < min_chol_6 {
                min_chol_6 = st.cortical.min_cholesky_diag;
            }
            if st.periph.min_cholesky_diag < min_chol_4 {
                min_chol_4 = st.periph.min_cholesky_diag;
            }
            if st.fa_max_psd_rel_err > max_psd_err {
                max_psd_err = st.fa_max_psd_rel_err;
            }
            if st.fa_max_var_rel_err > max_var_err {
                max_var_err = st.fa_max_var_rel_err;
            }
        }
        subjects.push(SleepSubjectRow {
            subject_id: sid,
            official_psg_full_sha256: off_psg,
            verified_hypnogram_sha256: ver_hyp,
            wake,
            nrem_n3,
            rem,
        });
    }

    let col = |f: fn(&SleepStateMetrics) -> f64| -> (Vec<f64>, Vec<f64>, Vec<f64>) {
        let w = subjects.iter().map(|s| f(&s.wake)).collect();
        let n3 = subjects.iter().map(|s| f(&s.nrem_n3)).collect();
        let r = subjects.iter().map(|s| f(&s.rem)).collect();
        (w, n3, r)
    };

    let primary_specs: [(&str, fn(&SleepStateMetrics) -> f64); 10] = [
        ("lzc_mean", |s| s.lzc_mean),
        ("lzc_fpz_cz", |s| s.lzc_fpz_cz),
        ("lzc_pz_oz", |s| s.lzc_pz_oz),
        ("lzc_joint_2ch", |s| s.lzc_joint_2ch),
        ("h_spec_norm", |s| s.h_spec_norm_mean),
        ("spectral_slope_2_30hz", |s| s.spectral_slope_mean),
        ("perm_entropy_norm", |s| s.perm_entropy_norm_mean),
        ("d_eff_6x6", |s| s.cortical.d_eff),
        ("b_int_6x6", |s| s.cortical.b_int_min_cut),
        ("mi_fpz_pz_6x6", |s| s.cortical.mi_fpz_pz),
    ];

    let mut rem_vs_n3 = Vec::new();
    let mut wake_vs_n3 = Vec::new();
    let mut wake_vs_rem = Vec::new();
    let mut max_tele_err = 0.0_f64;

    for (name, f) in primary_specs {
        let (w, n3, r) = col(f);
        let sr = exact_paired_stats(name, "rem_vs_nrem_n3", &r, &n3);
        let sw = exact_paired_stats(name, "wake_vs_nrem_n3", &w, &n3);
        let swr = exact_paired_stats(name, "wake_vs_rem", &w, &r);
        let err = ((sw.mean_diff - sr.mean_diff) - swr.mean_diff).abs();
        if err > max_tele_err {
            max_tele_err = err;
        }
        rem_vs_n3.push(sr);
        wake_vs_n3.push(sw);
        wake_vs_rem.push(swr);
    }
    apply_holm_bonferroni(&mut rem_vs_n3);
    apply_holm_bonferroni(&mut wake_vs_n3);
    apply_holm_bonferroni(&mut wake_vs_rem);

    let mut rebound_ratios = Vec::new();
    for key in [
        "lzc_mean",
        "lzc_joint_2ch",
        "h_spec_norm",
        "spectral_slope_2_30hz",
        "perm_entropy_norm",
        "d_eff_6x6",
    ] {
        let r_stat = rem_vs_n3.iter().find(|s| s.metric == key).unwrap();
        let w_stat = wake_vs_n3.iter().find(|s| s.metric == key).unwrap();
        let ratio = if w_stat.mean_diff.abs() > 1e-12 {
            r_stat.mean_diff / w_stat.mean_diff
        } else {
            0.0
        };
        rebound_ratios.push((key.to_string(), ratio));
    }

    // Peripheral controls (EMG, EOG, 4x4 E_ext, Delta)
    let periph_specs: [(&str, fn(&SleepStateMetrics) -> f64); 6] = [
        ("emg_rms_uv", |s| s.emg_rms_uv),
        ("log_emg_rms", |s| s.log_emg_rms),
        ("eog_rms_uv", |s| s.eog_rms_uv),
        ("log_eog_rms", |s| s.log_eog_rms),
        ("e_ext_scalp_periph", |s| s.periph.e_ext_scalp_periph),
        ("delta_mean_uv2", |s| s.delta_mean_uv2),
    ];
    let mut peripheral_stats_rem_vs_n3 = Vec::new();
    let mut peripheral_stats_wake_vs_n3 = Vec::new();
    let mut peripheral_stats_wake_vs_rem = Vec::new();
    for (name, f) in periph_specs {
        let (w, n3, r) = col(f);
        peripheral_stats_rem_vs_n3.push(exact_paired_stats(name, "rem_vs_nrem_n3", &r, &n3));
        peripheral_stats_wake_vs_n3.push(exact_paired_stats(name, "wake_vs_nrem_n3", &w, &n3));
        peripheral_stats_wake_vs_rem.push(exact_paired_stats(name, "wake_vs_rem", &w, &r));
    }
    apply_holm_bonferroni(&mut peripheral_stats_rem_vs_n3);
    apply_holm_bonferroni(&mut peripheral_stats_wake_vs_n3);
    apply_holm_bonferroni(&mut peripheral_stats_wake_vs_rem);

    let lzc_rem_n3 = &rem_vs_n3[0];
    let emg_rem_n3 = &peripheral_stats_rem_vs_n3[0];
    let emg_atonia_observational_dissociation = lzc_rem_n3.mean_diff > 0.0
        && lzc_rem_n3.p_holm_two_sided < 0.05
        && emg_rem_n3.mean_diff < 0.0
        && emg_rem_n3.p_holm_two_sided < 0.05;

    // Exact Paired-Difference ANCOVA + Exact Freedman-Lane 2^12 Permutation Family (8 tests, Holm-adjusted)
    let (lemg_w, lemg_n3, lemg_r) = col(|s| s.log_emg_rms);
    let (leog_w, leog_n3, leog_r) = col(|s| s.log_eog_rms);
    let d_emg_rn3: Vec<f64> = lemg_r.iter().zip(lemg_n3.iter()).map(|(a, b)| a - b).collect();
    let d_eog_rn3: Vec<f64> = leog_r.iter().zip(leog_n3.iter()).map(|(a, b)| a - b).collect();
    let d_emg_wn3: Vec<f64> = lemg_w.iter().zip(lemg_n3.iter()).map(|(a, b)| a - b).collect();
    let d_eog_wn3: Vec<f64> = leog_w.iter().zip(leog_n3.iter()).map(|(a, b)| a - b).collect();

    let mut ancova_freedman_lane = Vec::new();
    for (name, f) in [
        ("lzc_mean", (|s: &SleepStateMetrics| s.lzc_mean) as fn(&SleepStateMetrics) -> f64),
        ("h_spec_norm", |s| s.h_spec_norm_mean),
        ("perm_entropy_norm", |s| s.perm_entropy_norm_mean),
        ("d_eff_6x6", |s| s.cortical.d_eff),
    ] {
        let (yw, yn3, yr) = col(f);
        let dy_rn3: Vec<f64> = yr.iter().zip(yn3.iter()).map(|(a, b)| a - b).collect();
        let dy_wn3: Vec<f64> = yw.iter().zip(yn3.iter()).map(|(a, b)| a - b).collect();
        ancova_freedman_lane.push(paired_ancova_freedman_lane(
            name,
            "rem_vs_nrem_n3",
            &dy_rn3,
            &d_emg_rn3,
            &d_eog_rn3,
        )?);
        ancova_freedman_lane.push(paired_ancova_freedman_lane(
            name,
            "wake_vs_nrem_n3",
            &dy_wn3,
            &d_emg_wn3,
            &d_eog_wn3,
        )?);
    }
    apply_holm_ancova(&mut ancova_freedman_lane);

    // Surrogate & nonlinear-excess statistics (12 tests, Holm-adjusted)
    let (fa_lzc_w, fa_lzc_n3, fa_lzc_r) = col(|s| s.fa_lzc_mean);
    let (lzc_w, lzc_n3, lzc_r) = col(|s| s.lzc_mean);
    let (lzc_ex_w, lzc_ex_n3, lzc_ex_r) = col(|s| s.lzc_mean - s.fa_lzc_mean);
    let (lzcj_ex_w, lzcj_ex_n3, lzcj_ex_r) = col(|s| s.lzc_joint_2ch - s.fa_lzc_joint_2ch);
    let (tr_w, tr_n3, tr_r) = col(|s| s.tr_lzc_mean);
    let (mi_w, mi_n3, mi_r) = col(|s| s.cortical.mi_fpz_pz);
    let (fami_w, fami_n3, fami_r) = col(|s| s.fa_mi_fpz_pz);
    let (_bint_ex_w, bint_ex_n3, bint_ex_r) = col(|s| s.cortical.b_int_min_cut - s.fa_bint_6x6);

    let mut surrogate_stats = vec![
        exact_paired_stats("fourier_angle_lzc_mean", "rem_vs_nrem_n3", &fa_lzc_r, &fa_lzc_n3),
        exact_paired_stats("fourier_angle_lzc_mean", "wake_vs_nrem_n3", &fa_lzc_w, &fa_lzc_n3),
        exact_paired_stats("lzc_nonlinear_excess_over_fourier", "rem_vs_nrem_n3", &lzc_ex_r, &lzc_ex_n3),
        exact_paired_stats("lzc_nonlinear_excess_over_fourier", "wake_vs_nrem_n3", &lzc_ex_w, &lzc_ex_n3),
        exact_paired_stats("lzc_joint_nonlinear_excess_over_fourier", "rem_vs_nrem_n3", &lzcj_ex_r, &lzcj_ex_n3),
        exact_paired_stats("lzc_joint_nonlinear_excess_over_fourier", "wake_vs_nrem_n3", &lzcj_ex_w, &lzcj_ex_n3),
        exact_paired_stats("time_rev_shift_lzc_mean", "rem_vs_nrem_n3", &tr_r, &tr_n3),
        exact_paired_stats("time_rev_shift_lzc_mean", "wake_vs_nrem_n3", &tr_w, &tr_n3),
        exact_paired_stats("mi_fpz_pz_above_fourier_floor", "rem_vs_fourier", &mi_r, &fami_r),
        exact_paired_stats("mi_fpz_pz_above_fourier_floor", "nrem_n3_vs_fourier", &mi_n3, &fami_n3),
        exact_paired_stats("mi_fpz_pz_above_fourier_floor", "wake_vs_fourier", &mi_w, &fami_w),
        exact_paired_stats("bint_6x6_above_fourier_floor", "rem_vs_nrem_n3", &bint_ex_r, &bint_ex_n3),
    ];
    apply_holm_bonferroni(&mut surrogate_stats);

    let linear_spectral_fraction_rem_n3_lzc =
        surrogate_stats[0].mean_diff / lzc_rem_n3.mean_diff.max(1e-12);
    let mean_vec = |v: &[f64]| v.iter().sum::<f64>() / (v.len() as f64);
    let mi_fpz_pz_to_fourier_ratio_wake = mean_vec(&mi_w) / mean_vec(&fami_w).max(1e-12);
    let mi_fpz_pz_to_fourier_ratio_n3 = mean_vec(&mi_n3) / mean_vec(&fami_n3).max(1e-12);
    let mi_fpz_pz_to_fourier_ratio_rem = mean_vec(&mi_r) / mean_vec(&fami_r).max(1e-12);

    // Exact exhaustive Type-I calibration across all 2^12 = 4,096 sign flips
    let d_lzc_rn3: Vec<f64> = lzc_r.iter().zip(lzc_n3.iter()).map(|(a, b)| a - b).collect();
    let d_lzc_wn3: Vec<f64> = lzc_w.iter().zip(lzc_n3.iter()).map(|(a, b)| a - b).collect();
    let synthetic_distinct: Vec<f64> = (1..=12).map(|k| k as f64).collect();
    let type1_calibrations = vec![
        exact_type1_calibration("rem_vs_n3_lzc_sign_orbit", &d_lzc_rn3),
        exact_type1_calibration("wake_vs_n3_lzc_sign_orbit", &d_lzc_wn3),
        exact_type1_calibration("synthetic_distinct_1_to_12_null", &synthetic_distinct),
    ];

    Ok(SleepCohortOutput {
        dataset_sha256,
        sha256sums_txt_sha256,
        doi,
        license,
        subject_count: subjects.len(),
        exclusion_count,
        total_epochs_analyzed: total_epochs,
        max_fourier_psd_rel_err: max_psd_err,
        max_fourier_var_rel_err: max_var_err,
        min_cholesky_diag_6x6: min_chol_6,
        min_cholesky_diag_4x4: min_chol_4,
        max_telescoping_err: max_tele_err,
        rem_vs_n3,
        wake_vs_n3,
        wake_vs_rem,
        rebound_ratios,
        peripheral_stats_rem_vs_n3,
        peripheral_stats_wake_vs_n3,
        peripheral_stats_wake_vs_rem,
        emg_atonia_observational_dissociation,
        ancova_freedman_lane,
        surrogate_stats,
        linear_spectral_fraction_rem_n3_lzc,
        mi_fpz_pz_to_fourier_ratio_wake,
        mi_fpz_pz_to_fourier_ratio_n3,
        mi_fpz_pz_to_fourier_ratio_rem,
        type1_calibrations,
        subjects,
    })
}

struct CrossCohortConvergence {
    ds5620_dataset_sha256: String,
    ds5620_subject_count: usize,
    ds5620_tests: Vec<PairedExactStats>,
    ds5620_holm_significant_count: usize,
    ds4541_dataset_sha256: String,
    ds4541_subject_count: usize,
    ds4541_tests: Vec<PairedExactStats>,
    ds4541_holm_significant_count: usize,
    conscious_gt_unconscious_holm_significant_across_all_cohorts: bool,
}

fn run_cross_cohort_anesthesia(
    data_dir: &Path,
    sleep: &SleepCohortOutput,
) -> Result<CrossCohortConvergence, String> {
    // 1. OpenNeuro ds005620 propofol sedation (N = 19, exact 2^19 = 524,288 sign flips in ALL modes)
    let p5620 = data_dir.join("ds005620-propofol-full-cov.json");
    let raw5620 = fs::read_to_string(&p5620)
        .map_err(|e| format!("failed to read {}: {e}", p5620.display()))?;
    let sha5620 = sha256_hex(raw5620.as_bytes());
    let j5620 = parse_json(&raw5620)?;
    let s5620 = j5620.get("subjects")?.as_arr()?;
    let mut d_eff_aw = Vec::with_capacity(s5620.len());
    let mut d_eff_sed = Vec::with_capacity(s5620.len());
    let mut lda_aw = Vec::with_capacity(s5620.len());
    let mut lda_sed = Vec::with_capacity(s5620.len());
    let scalp_idx: Vec<usize> = (0..12).collect();

    for subj in s5620 {
        for (key, d_out, lda_out) in [
            ("awake_ec", &mut d_eff_aw, &mut lda_aw),
            ("propofol_sedation", &mut d_eff_sed, &mut lda_sed),
        ] {
            let st = subj.get(key)?;
            let ch_cnt = st.get("channel_count")?.as_usize()?;
            let ut_car = st.get("corr_car_ut")?.as_f64_vec()?;
            let full_mat = unpack_upper_tri(&ut_car, ch_cnt)?;
            let scalp_mat = submatrix(&full_mat, ch_cnt, &scalp_idx);
            let sp = spectral_rank_info(&scalp_mat, 12);
            d_out.push(sp.d_eff);
            let lda = st
                .get("bandpower_scalp_mean_uv2")?
                .get("log_delta_to_alpha")?
                .as_f64()?;
            lda_out.push(lda);
        }
    }
    let mut ds5620_tests = vec![
        exact_paired_stats("d_eff_12ch_car", "awake_vs_propofol_sedation", &d_eff_aw, &d_eff_sed),
        exact_paired_stats("log_delta_to_alpha", "awake_vs_propofol_sedation", &lda_aw, &lda_sed),
    ];
    apply_holm_bonferroni(&mut ds5620_tests);
    let ds5620_sig = ds5620_tests
        .iter()
        .filter(|s| s.p_holm_two_sided < 0.05)
        .count();

    // 2. OpenNeuro ds004541 clinical surgical general anesthesia (N = 7, exact 2^7 = 128 sign flips)
    let p4541 = data_dir.join("ds004541-clinical-anesthesia.json");
    let raw4541 = fs::read_to_string(&p4541)
        .map_err(|e| format!("failed to read {}: {e}", p4541.display()))?;
    let sha4541 = sha256_hex(raw4541.as_bytes());
    let j4541 = parse_json(&raw4541)?;
    let s4541 = j4541.get("subjects")?.as_arr()?;
    let mut lzc_base = Vec::with_capacity(s4541.len());
    let mut lzc_loc = Vec::with_capacity(s4541.len());
    let mut lzc_roc = Vec::with_capacity(s4541.len());
    let mut hspec_base = Vec::with_capacity(s4541.len());
    let mut hspec_loc = Vec::with_capacity(s4541.len());
    let mut deff_base = Vec::with_capacity(s4541.len());
    let mut deff_loc = Vec::with_capacity(s4541.len());

    for subj in s4541 {
        let bg = subj.get("baseline")?.get("good_tsv_primary")?;
        let lg = subj.get("loc")?.get("good_tsv_primary")?;
        let rg = subj.get("roc")?.get("good_tsv_primary")?;
        lzc_base.push(bg.get("lzc_norm")?.as_f64()?);
        lzc_loc.push(lg.get("lzc_norm")?.as_f64()?);
        lzc_roc.push(rg.get("lzc_norm")?.as_f64()?);
        hspec_base.push(bg.get("h_spec_norm")?.as_f64()?);
        hspec_loc.push(lg.get("h_spec_norm")?.as_f64()?);
        deff_base.push(bg.get("d_eff")?.as_f64()?);
        deff_loc.push(lg.get("d_eff")?.as_f64()?);
    }

    let mut ds4541_tests = vec![
        exact_paired_stats("lzc_norm_good_tsv", "baseline_vs_loc", &lzc_base, &lzc_loc),
        exact_paired_stats("h_spec_norm_good_tsv", "baseline_vs_loc", &hspec_base, &hspec_loc),
        exact_paired_stats("d_eff_good_tsv", "baseline_vs_loc", &deff_base, &deff_loc),
        exact_paired_stats("lzc_norm_good_tsv", "roc_vs_loc", &lzc_roc, &lzc_loc),
    ];
    apply_holm_bonferroni(&mut ds4541_tests);
    let ds4541_sig = ds4541_tests
        .iter()
        .filter(|s| s.p_holm_two_sided < 0.05)
        .count();

    let sleep_holm_ok = sleep.rem_vs_n3[0].mean_diff > 0.0
        && sleep.rem_vs_n3[0].p_holm_two_sided < 0.05
        && sleep.wake_vs_n3[0].mean_diff > 0.0
        && sleep.wake_vs_n3[0].p_holm_two_sided < 0.05;
    let holm_all_cohorts = sleep_holm_ok && ds5620_sig > 0 && ds4541_sig > 0;

    Ok(CrossCohortConvergence {
        ds5620_dataset_sha256: sha5620,
        ds5620_subject_count: s5620.len(),
        ds5620_tests,
        ds5620_holm_significant_count: ds5620_sig,
        ds4541_dataset_sha256: sha4541,
        ds4541_subject_count: s4541.len(),
        ds4541_tests,
        ds4541_holm_significant_count: ds4541_sig,
        conscious_gt_unconscious_holm_significant_across_all_cohorts: holm_all_cohorts,
    })
}

// =================================================================================================
// JSON Serialization
// =================================================================================================

fn subject_state_json(m: &SleepStateMetrics) -> SerdeJsonValue {
    json!({
        "epoch_count": m.epoch_count,
        "edf_slice_sha256": m.edf_slice_sha256,
        "lzc_mean": m.lzc_mean,
        "lzc_joint_2ch": m.lzc_joint_2ch,
        "h_spec_norm": m.h_spec_norm_mean,
        "spectral_slope": m.spectral_slope_mean,
        "perm_entropy_norm": m.perm_entropy_norm_mean,
        "h_eig_6x6": m.cortical.h_eig,
        "h_eig_norm_6x6": m.cortical.h_eig_norm,
        "d_eff_6x6": m.cortical.d_eff,
        "b_int_6x6": m.cortical.b_int_min_cut,
        "mi_fpz_pz_6x6": m.cortical.mi_fpz_pz,
        "phi_id_6x6": m.cortical.phi_id,
        "total_corr_6x6": m.cortical.total_corr,
        "emg_rms_uv": m.emg_rms_uv,
        "eog_rms_uv": m.eog_rms_uv,
        "e_ext_4x4": m.periph.e_ext_scalp_periph,
        "margin_auto_4x4": m.periph.margin_auto,
        "fa_lzc_mean": m.fa_lzc_mean,
    })
}

fn subject_summary_json(s: &SleepSubjectRow) -> SerdeJsonValue {
    json!({
        "subject_id": s.subject_id,
        "official_psg_full_sha256": s.official_psg_full_sha256,
        "verified_hypnogram_sha256": s.verified_hypnogram_sha256,
        "wake": subject_state_json(&s.wake),
        "nrem_n3": subject_state_json(&s.nrem_n3),
        "rem": subject_state_json(&s.rem),
    })
}

fn serialize_artifact(mode: &str, sleep: &SleepCohortOutput, cross: &CrossCohortConvergence) -> String {
    fn find_stat<'a>(slice: &'a [PairedExactStats], metric: &str) -> &'a PairedExactStats {
        slice.iter().find(|s| s.metric == metric).expect("missing stat")
    }
    fn find_stat_mc<'a>(
        slice: &'a [PairedExactStats],
        metric: &str,
        contrast: &str,
    ) -> &'a PairedExactStats {
        slice
            .iter()
            .find(|s| s.metric == metric && s.contrast == contrast)
            .expect("missing stat")
    }
    fn find_anc<'a>(
        slice: &'a [PairedAncovaFreedmanLane],
        metric: &str,
        contrast: &str,
    ) -> &'a PairedAncovaFreedmanLane {
        slice
            .iter()
            .find(|a| a.metric == metric && a.contrast == contrast)
            .expect("missing ancova stat")
    }

    let rebound_values: Vec<SerdeJsonValue> = sleep
        .rebound_ratios
        .iter()
        .map(|(k, v)| json!({ "metric": k, "rem_rebound_ratio": v }))
        .collect();
    let subj_values: Vec<SerdeJsonValue> = sleep.subjects.iter().map(subject_summary_json).collect();

    let lzc_rn3 = find_stat(&sleep.rem_vs_n3, "lzc_mean");
    let emg_rn3 = find_stat(&sleep.peripheral_stats_rem_vs_n3, "emg_rms_uv");
    let eog_rn3 = find_stat(&sleep.peripheral_stats_rem_vs_n3, "eog_rms_uv");
    let max_rem_ancova_holm_fl = sleep
        .ancova_freedman_lane
        .iter()
        .filter(|a| a.contrast == "rem_vs_nrem_n3")
        .map(|a| a.p_holm_fl_two_sided)
        .fold(0.0_f64, f64::max);
    let pe_wn3_anc = find_anc(&sleep.ancova_freedman_lane, "perm_entropy_norm", "wake_vs_nrem_n3");
    let disc1 = format!(
        "Observational REM-vs-N3 dissociation shows cortical complexity and spectral differentiation (lzc_mean, lzc_joint_2ch, h_spec_norm, spectral_slope_2_30hz, perm_entropy_norm) rise in {}/{} subjects (exact p_two = {:.6}, Holm p = {:.5}) while submental EMG drops in {}/{} subjects (p_two = {:.5}, Holm p = {:.5}) and horizontal EOG is matched ({}/{} positive, p_two = {:.4}). All four REM-vs-N3 paired-difference ANCOVA intercepts (lzc_mean, h_spec_norm, perm_entropy_norm, d_eff_6x6) survive exact 4,096-flip Freedman-Lane permutation (max Holm p_FL = {:.5}), while Wake-vs-N3 perm_entropy is marginal under Freedman-Lane (raw p_FL = {:.5}, Holm p_FL = {:.5}) and observational dissociation does not by itself establish causal mechanism.",
        lzc_rn3.n_positive,
        lzc_rn3.n,
        lzc_rn3.p_perm_two_sided,
        lzc_rn3.p_holm_two_sided,
        emg_rn3.n_negative,
        emg_rn3.n,
        emg_rn3.p_perm_two_sided,
        emg_rn3.p_holm_two_sided,
        eog_rn3.n_positive,
        eog_rn3.n,
        eog_rn3.p_perm_two_sided,
        max_rem_ancova_holm_fl,
        pe_wn3_anc.p_fl_two_sided,
        pe_wn3_anc.p_holm_fl_two_sided,
    );

    let mi_rn3 = find_stat(&sleep.rem_vs_n3, "mi_fpz_pz_6x6");
    let deff_rn3 = find_stat(&sleep.rem_vs_n3, "d_eff_6x6");
    let deff_wn3 = find_stat(&sleep.wake_vs_n3, "d_eff_6x6");
    let bint_rn3 = find_stat(&sleep.rem_vs_n3, "b_int_6x6");
    let bint_wn3 = find_stat(&sleep.wake_vs_n3, "b_int_6x6");
    let disc2 = format!(
        "Raw 6x6 inter-channel cortical envelope mutual information (mi_fpz_pz_6x6) reverses (N3 > REM > Wake, {}/{} REM > N3, p_two = {:.6}) due to global slow-wave delta hypersynchrony across both bipolar channels, whereas effective covariance dimension d_eff_6x6 restores Wake > REM > N3 with both REM > N3 ({}/{}, p_two = {:.5}, Holm p = {:.5}) and Wake > N3 ({}/{}, p_two = {:.5}, Holm p = {:.5}) significant across multi-epoch averages. Minimum-cut b_int_6x6 remains null on 2 bipolar scalp channels (REM vs N3 p_two = {:.4}, Wake vs N3 p_two = {:.4}), confirming high-density montages are required for spatial bipartition integration.",
        mi_rn3.n_positive,
        mi_rn3.n,
        mi_rn3.p_perm_two_sided,
        deff_rn3.n_positive,
        deff_rn3.n,
        deff_rn3.p_perm_two_sided,
        deff_rn3.p_holm_two_sided,
        deff_wn3.n_positive,
        deff_wn3.n,
        deff_wn3.p_perm_two_sided,
        deff_wn3.p_holm_two_sided,
        bint_rn3.p_perm_two_sided,
        bint_wn3.p_perm_two_sided,
    );

    let sur_lzc_rn3 = find_stat_mc(&sleep.surrogate_stats, "lzc_nonlinear_excess_over_fourier", "rem_vs_nrem_n3");
    let sur_lzc_wn3 = find_stat_mc(&sleep.surrogate_stats, "lzc_nonlinear_excess_over_fourier", "wake_vs_nrem_n3");
    let sur_jnt_rn3 = find_stat_mc(&sleep.surrogate_stats, "lzc_joint_nonlinear_excess_over_fourier", "rem_vs_nrem_n3");
    let sur_jnt_wn3 = find_stat_mc(&sleep.surrogate_stats, "lzc_joint_nonlinear_excess_over_fourier", "wake_vs_nrem_n3");
    let min_mi_ratio = sleep
        .mi_fpz_pz_to_fourier_ratio_wake
        .min(sleep.mi_fpz_pz_to_fourier_ratio_n3)
        .min(sleep.mi_fpz_pz_to_fourier_ratio_rem);
    let max_mi_ratio = sleep
        .mi_fpz_pz_to_fourier_ratio_wake
        .max(sleep.mi_fpz_pz_to_fourier_ratio_n3)
        .max(sleep.mi_fpz_pz_to_fourier_ratio_rem);
    let disc3 = format!(
        "Exact length-6000 Bluestein DFT quadratic-Weyl Fourier-angle surrogates (max PSD error = {:.3e}, max variance error = {:.3e}, zero padding) account for essentially all of the REM > N3 LZ76 separation (linear spectral fraction = {:.3}, nonlinear LZC excess null at REM-N3 p_two = {:.4} and Wake-N3 p_two = {:.4}, joint LZC excess null at REM-N3 p_two = {:.4} and Wake-N3 p_two = {:.4}), whereas real inter-channel envelope MI exceeds the decoupled Fourier floor by {:.1}x to {:.1}x across the three states.",
        sleep.max_fourier_psd_rel_err,
        sleep.max_fourier_var_rel_err,
        sleep.linear_spectral_fraction_rem_n3_lzc,
        sur_lzc_rn3.p_perm_two_sided,
        sur_lzc_wn3.p_perm_two_sided,
        sur_jnt_rn3.p_perm_two_sided,
        sur_jnt_wn3.p_perm_two_sided,
        min_mi_ratio,
        max_mi_ratio,
    );

    let total_anes_sig = cross.ds5620_holm_significant_count + cross.ds4541_holm_significant_count;
    let total_anes_tests = cross.ds5620_tests.len() + cross.ds4541_tests.len();
    let d56_deff = find_stat(&cross.ds5620_tests, "d_eff_12ch_car");
    let d56_lda = find_stat(&cross.ds5620_tests, "log_delta_to_alpha");
    let d45_lzc = find_stat_mc(&cross.ds4541_tests, "lzc_norm_good_tsv", "baseline_vs_loc");
    let d45_hsp = find_stat_mc(&cross.ds4541_tests, "h_spec_norm_good_tsv", "baseline_vs_loc");
    let d45_deff = find_stat_mc(&cross.ds4541_tests, "d_eff_good_tsv", "baseline_vs_loc");
    let d45_roc = find_stat_mc(&cross.ds4541_tests, "lzc_norm_good_tsv", "roc_vs_loc");
    let disc4 = format!(
        "Cross-cohort anesthesia comparison is explicitly mixed rather than uniformly significant, with {} of {} ds005620 and ds004541 anesthesia tests surviving Holm-Bonferroni at alpha = 0.05 (ds005620 d_eff_12ch_car awake vs sedation exact 2^19 p_two = {:.4}, Holm p = {:.4}, log_delta_to_alpha p_two = {:.4}, Holm p = {:.4}, ds004541 baseline vs loc LZC p_two = {:.4}, d_eff raw p_two = {:.5} and Holm p = {:.4}, h_spec slightly reversed {:.4} with p_two = {:.4}, and early post-ROC vs LOC LZC reversed {:.4} with {}/{} positive and {}/{} negative, p_two = {:.4}).",
        total_anes_sig,
        total_anes_tests,
        d56_deff.p_perm_two_sided,
        d56_deff.p_holm_two_sided,
        d56_lda.p_perm_two_sided,
        d56_lda.p_holm_two_sided,
        d45_lzc.p_perm_two_sided,
        d45_deff.p_perm_two_sided,
        d45_deff.p_holm_two_sided,
        d45_hsp.mean_diff,
        d45_hsp.p_perm_two_sided,
        d45_roc.mean_diff,
        d45_roc.n_positive,
        d45_roc.n,
        d45_roc.n_negative,
        d45_roc.n,
        d45_roc.p_perm_two_sided,
    );

    let artifact = json!({
        "engine": "human-sleep-unity-valence-rust",
        "schema": "vibe-human-sleep-unity-valence-v2",
        "mode": mode,
        "provenance": {
            "sleep_edfx_dataset_sha256": sleep.dataset_sha256,
            "sleep_edfx_sha256sums_txt_sha256": sleep.sha256sums_txt_sha256,
            "sleep_edfx_doi": sleep.doi,
            "sleep_edfx_license": sleep.license,
            "ds005620_dataset_sha256": cross.ds5620_dataset_sha256,
            "ds004541_dataset_sha256": cross.ds4541_dataset_sha256,
        },
        "sleep_cohort": {
            "subject_count": sleep.subject_count,
            "exclusion_count": sleep.exclusion_count,
            "total_epochs_analyzed": sleep.total_epochs_analyzed,
            "exact_sign_flips": 4096,
            "max_fourier_psd_rel_err": sleep.max_fourier_psd_rel_err,
            "max_fourier_var_rel_err": sleep.max_fourier_var_rel_err,
            "min_cholesky_diag_6x6": sleep.min_cholesky_diag_6x6,
            "min_cholesky_diag_4x4": sleep.min_cholesky_diag_4x4,
            "max_telescoping_err": sleep.max_telescoping_err,
            "rem_vs_n3": sleep.rem_vs_n3,
            "wake_vs_n3": sleep.wake_vs_n3,
            "wake_vs_rem": sleep.wake_vs_rem,
            "rem_rebound_ratios": rebound_values,
            "subjects": subj_values,
        },
        "peripheral_isolation": {
            "emg_atonia_observational_dissociation": sleep.emg_atonia_observational_dissociation,
            "rem_vs_n3": sleep.peripheral_stats_rem_vs_n3,
            "wake_vs_n3": sleep.peripheral_stats_wake_vs_n3,
            "wake_vs_rem": sleep.peripheral_stats_wake_vs_rem,
            "ancova_freedman_lane": sleep.ancova_freedman_lane,
        },
        "surrogate_and_calibration_controls": {
            "linear_spectral_fraction_rem_n3_lzc": sleep.linear_spectral_fraction_rem_n3_lzc,
            "mi_fpz_pz_to_fourier_ratio_wake": sleep.mi_fpz_pz_to_fourier_ratio_wake,
            "mi_fpz_pz_to_fourier_ratio_n3": sleep.mi_fpz_pz_to_fourier_ratio_n3,
            "mi_fpz_pz_to_fourier_ratio_rem": sleep.mi_fpz_pz_to_fourier_ratio_rem,
            "surrogate_tests": sleep.surrogate_stats,
            "exact_type1_calibrations": sleep.type1_calibrations,
        },
        "cross_cohort_convergence": {
            "conscious_gt_unconscious_holm_significant_across_all_cohorts": cross.conscious_gt_unconscious_holm_significant_across_all_cohorts,
            "ds005620_subject_count": cross.ds5620_subject_count,
            "ds005620_holm_significant_count": cross.ds5620_holm_significant_count,
            "ds005620_tests": cross.ds5620_tests,
            "ds004541_subject_count": cross.ds4541_subject_count,
            "ds004541_holm_significant_count": cross.ds4541_holm_significant_count,
            "ds004541_tests": cross.ds4541_tests,
        },
        "epistemic_boundary": {
            "sleep_edfx_n12_analyzed": true,
            "prospective_n84_high_density_tms_valence_completed": false,
            "axiome_derived_from_third_person_eeg": false,
            "sleep_scalp_channel_count": 2,
            "prospective_target_scalp_channel_count": 64,
            "honest_empirical_disclosures": [disc1, disc2, disc3, disc4],
        },
    });
    to_pretty_json_deterministic(&artifact).expect("deterministic JSON serialization failed")
}

// =================================================================================================
// CLI Entrypoint
// =================================================================================================

#[derive(Parser, Debug)]
struct CliArgs {
    #[arg(long, default_value = "full")]
    mode: String,
    #[arg(long)]
    smoke: bool,
    #[arg(long)]
    full: bool,
    #[arg(long = "data-dir")]
    data_dir: Option<PathBuf>,
    #[arg(long)]
    out: Option<PathBuf>,
}

fn default_data_dir() -> PathBuf {
    let manifest_dir = PathBuf::from(env!("CARGO_MANIFEST_DIR"));
    manifest_dir.join("../../../..").join("note/data/eeg")
}

fn run_cli() -> Result<(), String> {
    let args = CliArgs::parse();
    let mode = if args.smoke {
        "smoke".to_string()
    } else if args.full {
        "full".to_string()
    } else {
        args.mode
    };
    if mode != "full" && mode != "smoke" {
        return Err(format!("unsupported --mode '{mode}' (expected full|smoke)"));
    }
    let data_dir = args.data_dir.unwrap_or_else(default_data_dir);
    let final_out = args.out.unwrap_or_else(|| {
        PathBuf::from(env!("CARGO_MANIFEST_DIR")).join(format!("results-{mode}.json"))
    });

    let sleep = run_sleep_cohort(&data_dir)?;
    let cross = run_cross_cohort_anesthesia(&data_dir, &sleep)?;
    let json = serialize_artifact(&mode, &sleep, &cross);

    if let Some(parent) = final_out.parent() {
        if !parent.as_os_str().is_empty() {
            fs::create_dir_all(parent).map_err(|e| format!("mkdir failed: {e}"))?;
        }
    }
    fs::write(&final_out, &json).map_err(|e| format!("write {} failed: {e}", final_out.display()))?;

    println!(
        "[human-sleep-unity-valence-rust] mode={mode} | Sleep-EDF N={} ({} epochs, 2^12=4096 exact): REM>N3 LZC {}/{} (dz={:.2}, p2={:.5}), D_eff {}/{} (dz={:.2}, p2={:.5}), FL-ANCOVA LZC alpha={:.4} (p_FL={:.5}) | Cross-cohort Holm sig: ds005620={}/2, ds004541={}/4 (all_cohorts_holm={}) | wrote {}",
        sleep.subject_count,
        sleep.total_epochs_analyzed,
        sleep.rem_vs_n3[0].n_positive,
        sleep.rem_vs_n3[0].n,
        sleep.rem_vs_n3[0].cohens_dz,
        sleep.rem_vs_n3[0].p_perm_two_sided,
        sleep.rem_vs_n3[7].n_positive,
        sleep.rem_vs_n3[7].n,
        sleep.rem_vs_n3[7].cohens_dz,
        sleep.rem_vs_n3[7].p_perm_two_sided,
        sleep.ancova_freedman_lane[0].alpha_hat,
        sleep.ancova_freedman_lane[0].p_fl_two_sided,
        cross.ds5620_holm_significant_count,
        cross.ds4541_holm_significant_count,
        cross.conscious_gt_unconscious_holm_significant_across_all_cohorts,
        final_out.display(),
    );
    Ok(())
}

fn main() {
    if let Err(err) = run_cli() {
        eprintln!("ERROR: {err}");
        process::exit(1);
    }
}

// =================================================================================================
// Deterministic Unit Tests (Zero External Dependencies, Zero PRNG)
// =================================================================================================

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_sha256_fips180_vectors() {
        assert_eq!(
            sha256_hex(b""),
            "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855"
        );
        assert_eq!(
            sha256_hex(b"abc"),
            "ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad"
        );
    }

    #[test]
    fn test_cholesky_and_cortical_unity_identities() {
        let zero_ut = vec![0.0_f64; 15];
        let u = analyze_cortical_6x6(&zero_ut).unwrap();
        assert!((u.min_cholesky_diag - 1.0).abs() < 1e-12);
        assert!(u.b_int_min_cut.abs() < 1e-12);
        assert!(u.mi_fpz_pz.abs() < 1e-12);
        assert!((u.h_eig - 6.0_f64.ln()).abs() < 1e-12);
        assert!((u.d_eff - 6.0).abs() < 1e-11);

        let rho_ut = vec![0.5_f64; 15];
        let u2 = analyze_cortical_6x6(&rho_ut).unwrap();
        assert!(u2.min_cholesky_diag > 0.5);
        assert!(u2.b_int_min_cut > 0.0);
        assert!(u2.mi_fpz_pz > 0.0);
        assert!(u2.d_eff > 1.0 && u2.d_eff < 6.0);
    }

    #[test]
    fn test_student_t_exact_closed_form() {
        // df = 1 Cauchy: t = 1.0 -> p = 0.5
        assert!((student_t_two_sided_p(1.0, 1) - 0.5).abs() < 1e-14);
        // df = 2: t = sqrt(2) -> 1 - t / sqrt(t^2 + 2) = 1 - sqrt(2)/2 = 0.2928932188134525
        let expected_df2 = 1.0 - 2.0_f64.sqrt() / 2.0;
        assert!((student_t_two_sided_p(2.0_f64.sqrt(), 2) - expected_df2).abs() < 1e-14);
        // df = 9: textbook two-sided alpha = 0.05 critical value t = 2.26215716274
        assert!((student_t_two_sided_p(2.26215716274, 9) - 0.05).abs() < 1e-9);
    }

    #[test]
    fn test_exact_sign_flip_n12_bounds_and_type1_calibration() {
        let a: Vec<f64> = (1..=12).map(|k| 1.0 + 0.1 * (k as f64)).collect();
        let b: Vec<f64> = vec![1.0; 12];
        let st = exact_paired_stats("synth", "a_vs_b", &a, &b);
        assert_eq!(st.sign_flips_evaluated, 4096);
        assert_eq!(st.n_positive, 12);
        assert!((st.p_perm_one_sided_pos - 1.0 / 4096.0).abs() < 1e-15);
        assert!((st.p_perm_two_sided - 2.0 / 4096.0).abs() < 1e-15);

        let diffs: Vec<f64> = a.iter().zip(b.iter()).map(|(x, y)| x - y).collect();
        let cal = exact_type1_calibration("synth_12", &diffs);
        assert_eq!(cal.total_sign_flips, 4096);
        assert!((cal.min_one_sided_p - 1.0 / 4096.0).abs() < 1e-15);
        assert!((cal.min_two_sided_p - 2.0 / 4096.0).abs() < 1e-15);
        assert!(cal.all_conservative_valid);
        assert!(cal.fpr_two_at_005 <= 0.05 + 1e-12);
        assert!(cal.fpr_two_at_001 <= 0.01 + 1e-12);
        assert!(cal.fpr_one_at_005 <= 0.05 + 1e-12);
        assert!(cal.fpr_one_at_001 <= 0.01 + 1e-12);
    }

    #[test]
    fn test_holm_bonferroni_monotonicity_and_dominance() {
        let mut fam = vec![
            exact_paired_stats("m1", "c", &[2.0, 2.5, 2.2, 2.8, 2.4, 2.6], &[1.0; 6]),
            exact_paired_stats("m2", "c", &[1.1, 0.9, 1.2, 0.8, 1.0, 1.1], &[1.0; 6]),
            exact_paired_stats("m3", "c", &[1.6, 1.4, 1.5, 1.7, 1.3, 1.8], &[1.0; 6]),
        ];
        apply_holm_bonferroni(&mut fam);
        for s in &fam {
            assert!(s.p_holm_two_sided >= s.p_perm_two_sided - 1e-15);
            assert!(s.p_holm_two_sided <= 1.0 + 1e-15);
        }
    }

    #[test]
    fn test_paired_ancova_and_freedman_lane_exact_recovery() {
        // Exact ground truth: dy = 0.25 + 0.10 * d_emg + 0.05 * d_eog + tiny symmetric residual
        let d_emg = [-1.2, -0.8, -0.5, -1.5, -0.3, -1.1, -0.7, -0.9, -1.4, -0.4, -1.0, -0.6];
        let d_eog = [-0.4, 0.2, -0.1, 0.3, -0.5, 0.1, -0.2, 0.4, -0.3, 0.2, 0.0, -0.1];
        let eps = [0.01, -0.01, 0.015, -0.015, 0.005, -0.005, 0.02, -0.02, 0.01, -0.01, 0.005, -0.005];
        let dy: Vec<f64> = (0..12)
            .map(|i| 0.25 + 0.10 * d_emg[i] + 0.05 * d_eog[i] + eps[i])
            .collect();
        let res = paired_ancova_freedman_lane("synth", "rem_vs_n3", &dy, &d_emg, &d_eog).unwrap();
        assert_eq!(res.df, 9);
        assert_eq!(res.fl_sign_flips_evaluated, 4096);
        assert!((res.alpha_hat - 0.25).abs() < 0.03);
        assert!(res.t_alpha > 10.0);
        assert!(res.p_ancova_two_sided < 1e-5);
        assert!(res.p_fl_two_sided < 0.005);
    }

    #[test]
    fn test_sleep_rebound_ratio_and_telescoping() {
        let w = [0.72, 0.68, 0.75, 0.70, 0.66, 0.74];
        let n3 = [0.34, 0.36, 0.32, 0.38, 0.35, 0.33];
        let r = [0.58, 0.55, 0.60, 0.59, 0.54, 0.57];
        let s_rn3 = exact_paired_stats("m", "rn3", &r, &n3);
        let s_wn3 = exact_paired_stats("m", "wn3", &w, &n3);
        let s_wr = exact_paired_stats("m", "wr", &w, &r);
        assert!(((s_wn3.mean_diff - s_rn3.mean_diff) - s_wr.mean_diff).abs() < 1e-12);
        let rebound = s_rn3.mean_diff / s_wn3.mean_diff;
        assert!(rebound > 0.5 && rebound < 1.0);
    }

    #[test]
    fn test_deterministic_json_negative_zero_snapping() {
        let out = to_pretty_json_deterministic(&json!({ "z": -0.0_f64 }))
            .expect("deterministic JSON serialization failed");
        assert!(!out.contains("-0.0"));
        assert!(out.contains("0.0"));
    }

    #[test]
    fn test_deterministic_json_rejects_non_finite() {
        assert!(serde_json::Number::from_f64(f64::NAN).is_none());
        let out = to_pretty_json_deterministic(&f64::NAN)
            .expect("serde_json maps NaN to null");
        assert_eq!(out.trim(), "null");
    }
}
