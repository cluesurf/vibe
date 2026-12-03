use std::collections::HashMap;
use std::env;
use std::fs;
use std::path::{Path, PathBuf};
use std::process;

// =================================================================================================
// Cross-Lab Open-Access Human EEG, Clinical Surgical Anesthesia & TMS Decay Replication Engine
//
// Zero external crate dependencies (std only), strictly deterministic (zero PRNG calls).
// Analyzes five SHA-256-provenanced offline JSON datasets under `note/data/eeg/`:
//   Cohort A1: `ds004541-clinical-anesthesia.json` (OpenNeuro ds004541, N=7 surgical general
//              anesthesia patients with complete 3-state baseline -> loc -> roc trajectories:
//              12-ch unipolar & clean-scalp CAR B_int, spectral entropy H_eig, effective rank
//              D_eff = exp(H_eig), Phi_ID = B_int * (H_eig / ln C), H_spec, LZ76 LZC, strict
//              channels.tsv status=good sensitivity, and exact telescoping recovery indices).
//   Cohort A2: `ds005620-propofol-full-cov.json` (OpenNeuro ds005620, N=19 resting propofol
//              read-only comparison of B_int, D_eff, and Phi_ID plus subject-matched N=12
//              concordance against TMS-EEG PCI_st).
//   Cohort B:  `ds005620-tms-pci.json` (OpenNeuro ds005620, N=12 paired human TMS-EEG read-only:
//              deterministic condition-blind bi-exponential OLS orthogonal projection P_perp for
//              tau=(8,25) ms, multi-tau & SSP-like sensitivity grid, and synthetic cortical
//              damped-sinusoid preservation + exponential-decay annihilation controls).
//   Cohort C:  `ds003751-dens-affective.json` (OpenNeuro ds003751 DENS naturalistic video emotion,
//              N=18 OLS-valid / N=13 >=6 trials / N=9 complete-file) + `ds002721-affective-full.json`
//              (OpenNeuro ds002721 affective music, N=31, read-only) for true zero-overlap
//              cross-lab meta-analysis (Stouffer sqrt(N) & inverse-variance Z, fixed-effect &
//              DerSimonian-Laird random-effects Hedges g, Cochrane Q, I^2, tau^2, BH-FDR & Holm).
//
// CLI flags:
//   --mode full|smoke      Execution mode (default: full)
//   --data-dir <dir>       Directory holding the JSON datasets
//   --out <path>           Output JSON path (default: results-full.json or results-smoke.json)
// =================================================================================================

// =================================================================================================
// Zero-Dependency Deterministic JSON Parser & Formatter
// =================================================================================================

#[derive(Clone, Debug)]
enum JsonVal {
    Null,
    Bool(bool),
    Num(f64),
    Str(String),
    Arr(Vec<JsonVal>),
    Obj(Vec<(String, JsonVal)>),
}

impl JsonVal {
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

    fn as_bool(&self) -> Result<bool, String> {
        match self {
            JsonVal::Bool(b) => Ok(*b),
            _ => Err("expected JSON bool".to_string()),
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

struct JsonParser<'a> {
    bytes: &'a [u8],
    pos: usize,
}

impl<'a> JsonParser<'a> {
    fn new(src: &'a str) -> Self {
        Self {
            bytes: src.as_bytes(),
            pos: 0,
        }
    }

    fn skip_ws(&mut self) {
        while self.pos < self.bytes.len() && self.bytes[self.pos].is_ascii_whitespace() {
            self.pos += 1;
        }
    }

    fn peek(&mut self) -> Option<u8> {
        self.skip_ws();
        self.bytes.get(self.pos).copied()
    }

    fn expect(&mut self, b: u8) -> Result<(), String> {
        self.skip_ws();
        match self.bytes.get(self.pos) {
            Some(&c) if c == b => {
                self.pos += 1;
                Ok(())
            }
            other => Err(format!(
                "JSON parse error at byte {}: expected '{}', found {:?}",
                self.pos, b as char, other
            )),
        }
    }

    fn parse_string(&mut self) -> Result<String, String> {
        self.expect(b'"')?;
        let mut out = String::new();
        while self.pos < self.bytes.len() {
            let b = self.bytes[self.pos];
            self.pos += 1;
            if b == b'"' {
                return Ok(out);
            }
            if b == b'\\' {
                if self.pos >= self.bytes.len() {
                    return Err("unterminated JSON escape".to_string());
                }
                let esc = self.bytes[self.pos];
                self.pos += 1;
                match esc {
                    b'"' => out.push('"'),
                    b'\\' => out.push('\\'),
                    b'/' => out.push('/'),
                    b'n' => out.push('\n'),
                    b'r' => out.push('\r'),
                    b't' => out.push('\t'),
                    b'u' => {
                        if self.pos + 4 > self.bytes.len() {
                            return Err("truncated unicode escape".to_string());
                        }
                        let hex = std::str::from_utf8(&self.bytes[self.pos..self.pos + 4])
                            .map_err(|e| e.to_string())?;
                        let code = u32::from_str_radix(hex, 16).map_err(|e| e.to_string())?;
                        if let Some(ch) = char::from_u32(code) {
                            out.push(ch);
                        }
                        self.pos += 4;
                    }
                    other => out.push(other as char),
                }
            } else {
                out.push(b as char);
            }
        }
        Err("unterminated JSON string".to_string())
    }

    fn parse_number(&mut self) -> Result<f64, String> {
        self.skip_ws();
        let start = self.pos;
        while self.pos < self.bytes.len() {
            let b = self.bytes[self.pos];
            if b.is_ascii_digit() || matches!(b, b'-' | b'+' | b'.' | b'e' | b'E') {
                self.pos += 1;
            } else {
                break;
            }
        }
        if self.pos == start {
            return Err(format!("expected number at byte {}", self.pos));
        }
        let s = std::str::from_utf8(&self.bytes[start..self.pos]).map_err(|e| e.to_string())?;
        s.parse::<f64>()
            .map_err(|e| format!("invalid float '{s}': {e}"))
    }

    fn parse_value(&mut self) -> Result<JsonVal, String> {
        match self.peek() {
            Some(b'{') => {
                self.pos += 1;
                let mut pairs = Vec::new();
                if self.peek() == Some(b'}') {
                    self.pos += 1;
                    return Ok(JsonVal::Obj(pairs));
                }
                loop {
                    let k = self.parse_string()?;
                    self.expect(b':')?;
                    let v = self.parse_value()?;
                    pairs.push((k, v));
                    match self.peek() {
                        Some(b',') => self.pos += 1,
                        Some(b'}') => {
                            self.pos += 1;
                            return Ok(JsonVal::Obj(pairs));
                        }
                        _ => return Err(format!("expected ',' or '}}' at byte {}", self.pos)),
                    }
                }
            }
            Some(b'[') => {
                self.pos += 1;
                let mut items = Vec::new();
                if self.peek() == Some(b']') {
                    self.pos += 1;
                    return Ok(JsonVal::Arr(items));
                }
                loop {
                    items.push(self.parse_value()?);
                    match self.peek() {
                        Some(b',') => self.pos += 1,
                        Some(b']') => {
                            self.pos += 1;
                            return Ok(JsonVal::Arr(items));
                        }
                        _ => return Err(format!("expected ',' or ']' at byte {}", self.pos)),
                    }
                }
            }
            Some(b'"') => Ok(JsonVal::Str(self.parse_string()?)),
            Some(b't') => {
                if self.bytes.get(self.pos..self.pos + 4) == Some(b"true") {
                    self.pos += 4;
                    Ok(JsonVal::Bool(true))
                } else {
                    Err(format!("invalid literal at byte {}", self.pos))
                }
            }
            Some(b'f') => {
                if self.bytes.get(self.pos..self.pos + 5) == Some(b"false") {
                    self.pos += 5;
                    Ok(JsonVal::Bool(false))
                } else {
                    Err(format!("invalid literal at byte {}", self.pos))
                }
            }
            Some(b'n') => {
                if self.bytes.get(self.pos..self.pos + 4) == Some(b"null") {
                    self.pos += 4;
                    Ok(JsonVal::Null)
                } else {
                    Err(format!("invalid literal at byte {}", self.pos))
                }
            }
            Some(_) => Ok(JsonVal::Num(self.parse_number()?)),
            None => Err("unexpected EOF in JSON".to_string()),
        }
    }
}

fn parse_json(src: &str) -> Result<JsonVal, String> {
    let mut p = JsonParser::new(src);
    p.parse_value()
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

fn fmt_f64(x: f64) -> String {
    assert!(
        x.is_finite(),
        "fail-closed fmt_f64: non-finite float encountered ({x})"
    );
    let snapped = if x.abs() < 1e-15 { 0.0 } else { x };
    if snapped == 0.0 {
        return "0.0".to_string();
    }
    let s = format!("{snapped:.12}");
    if s == "-0.000000000000" {
        "0.0".to_string()
    } else {
        s
    }
}

fn fmt_opt_f64(x: Option<f64>) -> String {
    match x {
        Some(v) => fmt_f64(v),
        None => "null".to_string(),
    }
}

fn fmt_opt_usize(x: Option<usize>) -> String {
    match x {
        Some(v) => v.to_string(),
        None => "null".to_string(),
    }
}

// =================================================================================================
// Core Linear Algebra, Spectral Effective Rank D_eff, Cholesky SPD & Exact 2,047-cut B_int
// =================================================================================================

fn mean_vec(xs: &[f64]) -> f64 {
    if xs.is_empty() {
        return 0.0;
    }
    xs.iter().sum::<f64>() / (xs.len() as f64)
}

fn rms_vec(xs: &[f64]) -> f64 {
    if xs.is_empty() {
        return 0.0;
    }
    (xs.iter().map(|x| x * x).sum::<f64>() / (xs.len() as f64)).sqrt()
}

fn zscore_vec(xs: &[f64]) -> Result<Vec<f64>, String> {
    let n = xs.len();
    if n < 2 {
        return Err("zscore requires n >= 2".to_string());
    }
    let m = mean_vec(xs);
    let var = xs.iter().map(|x| (x - m).powi(2)).sum::<f64>() / ((n - 1) as f64);
    let sd = var.sqrt();
    if !sd.is_finite() || sd <= 1e-12 {
        return Err("zero-variance vector in zscore".to_string());
    }
    Ok(xs.iter().map(|x| (x - m) / sd).collect())
}

fn unpack_corr_upper_tri(ut: &[f64], dim: usize) -> Result<Vec<f64>, String> {
    let expected = dim * (dim - 1) / 2;
    if ut.len() != expected {
        return Err(format!(
            "expected {expected} strict upper-tri entries for {dim}x{dim}, got {}",
            ut.len()
        ));
    }
    let mut flat = vec![0.0_f64; dim * dim];
    let mut idx = 0_usize;
    for i in 0..dim {
        flat[i * dim + i] = 1.0;
        for j in (i + 1)..dim {
            let v = ut[idx];
            if !v.is_finite() {
                return Err(format!("non-finite correlation entry at ({i},{j})"));
            }
            flat[i * dim + j] = v;
            flat[j * dim + i] = v;
            idx += 1;
        }
    }
    Ok(flat)
}

fn extract_leading_submatrix(flat: &[f64], full_dim: usize, sub_dim: usize) -> Vec<f64> {
    let mut out = vec![0.0_f64; sub_dim * sub_dim];
    for i in 0..sub_dim {
        for j in 0..sub_dim {
            out[i * sub_dim + j] = flat[i * full_dim + j];
        }
    }
    out
}

fn cholesky_log_det_subset_flat(
    flat: &[f64],
    stride: usize,
    idxs: &[usize],
) -> Result<(f64, f64), String> {
    let k = idxs.len();
    if k == 0 {
        return Ok((0.0, 1.0));
    }
    if k == 1 {
        let v = flat[idxs[0] * stride + idxs[0]];
        if v <= 0.0 || !v.is_finite() {
            return Err(format!("non-positive variance {v}"));
        }
        return Ok((v.ln(), v.sqrt()));
    }
    if k > 32 {
        return Err(format!("cholesky subset dimension {k} exceeds stack cap 32"));
    }
    let mut l = [0.0_f64; 1024];
    let mut log_det = 0.0_f64;
    let mut min_diag = f64::INFINITY;
    for i in 0..k {
        let row_off = idxs[i] * stride;
        let i_off = i * k;
        for j in 0..=i {
            let j_off = j * k;
            let mut sum = flat[row_off + idxs[j]];
            for m in 0..j {
                sum -= l[i_off + m] * l[j_off + m];
            }
            if i == j {
                if sum <= 0.0 || !sum.is_finite() {
                    return Err(format!("non-SPD pivot {sum} at index {i}"));
                }
                let d = sum.sqrt();
                l[i_off + j] = d;
                log_det += 2.0 * d.ln();
                if d < min_diag {
                    min_diag = d;
                }
            } else {
                l[i_off + j] = sum / l[j_off + j];
            }
        }
    }
    Ok((log_det, min_diag))
}

fn exact_b_int_12(flat12: &[f64]) -> Result<(f64, usize, f64), String> {
    let full: [usize; 12] = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];
    let (ld_full, min_chol) = cholesky_log_det_subset_flat(flat12, 12, &full)?;
    let mut min_mi = f64::INFINITY;
    let mut cuts = 0_usize;
    let mut a_idx = [0_usize; 12];
    let mut b_idx = [0_usize; 12];
    // Fix element 0 in A to iterate all 2^11 - 1 = 2,047 unordered nontrivial bipartitions
    for mask in 1_usize..(1_usize << 11) {
        let mut na = 0_usize;
        let mut nb = 0_usize;
        a_idx[na] = 0;
        na += 1;
        for bit in 0..11 {
            if (mask & (1 << bit)) != 0 {
                b_idx[nb] = bit + 1;
                nb += 1;
            } else {
                a_idx[na] = bit + 1;
                na += 1;
            }
        }
        let (ld_a, _) = cholesky_log_det_subset_flat(flat12, 12, &a_idx[..na])?;
        let (ld_b, _) = cholesky_log_det_subset_flat(flat12, 12, &b_idx[..nb])?;
        let mi = (0.5 * (ld_a + ld_b - ld_full)).max(0.0);
        if mi < min_mi {
            min_mi = mi;
        }
        cuts += 1;
    }
    Ok((min_mi, cuts, min_chol))
}

fn exact_b_int_lr(
    flat: &[f64],
    dim: usize,
    left: &[usize],
    right: &[usize],
) -> Result<(f64, f64), String> {
    if left.is_empty() || right.is_empty() {
        return Err("empty hemisphere partition in exact_b_int_lr".to_string());
    }
    let mut lr = Vec::with_capacity(left.len() + right.len());
    lr.extend_from_slice(left);
    lr.extend_from_slice(right);
    let (ld_l, _) = cholesky_log_det_subset_flat(flat, dim, left)?;
    let (ld_r, _) = cholesky_log_det_subset_flat(flat, dim, right)?;
    let (ld_lr, min_chol) = cholesky_log_det_subset_flat(flat, dim, &lr)?;
    let mi = (0.5 * (ld_l + ld_r - ld_lr)).max(0.0);
    Ok((mi, min_chol))
}

fn jacobi_eigenvalues_sym(flat: &[f64], dim: usize) -> Vec<f64> {
    let mut a = flat.to_vec();
    let max_iter = (dim * dim * 10).max(2000);
    for _ in 0..max_iter {
        let mut max_val = 0.0_f64;
        let mut p = 0_usize;
        let mut q = 1_usize;
        for i in 0..dim {
            for j in (i + 1)..dim {
                let v = a[i * dim + j].abs();
                if v > max_val {
                    max_val = v;
                    p = i;
                    q = j;
                }
            }
        }
        if max_val < 1e-13 {
            break;
        }
        let app = a[p * dim + p];
        let aqq = a[q * dim + q];
        let apq = a[p * dim + q];
        let tau = (aqq - app) / (2.0 * apq);
        let t = if tau >= 0.0 {
            1.0 / (tau + (1.0 + tau * tau).sqrt())
        } else {
            -1.0 / (-tau + (1.0 + tau * tau).sqrt())
        };
        let c = 1.0 / (1.0 + t * t).sqrt();
        let s = t * c;
        for i in 0..dim {
            if i != p && i != q {
                let aip = a[i * dim + p];
                let aiq = a[i * dim + q];
                let nip = c * aip - s * aiq;
                let niq = s * aip + c * aiq;
                a[i * dim + p] = nip;
                a[p * dim + i] = nip;
                a[i * dim + q] = niq;
                a[q * dim + i] = niq;
            }
        }
        a[p * dim + p] = app - t * apq;
        a[q * dim + q] = aqq + t * apq;
        a[p * dim + q] = 0.0;
        a[q * dim + p] = 0.0;
    }
    let mut eigs: Vec<f64> = (0..dim).map(|i| a[i * dim + i].max(0.0)).collect();
    eigs.sort_by(|x, y| y.total_cmp(x));
    eigs
}

struct SpectralRankInfo {
    h_eig: f64,
    h_eig_norm: f64,
    d_eff: f64,
}

fn spectral_rank_info(flat: &[f64], dim: usize) -> SpectralRankInfo {
    let eigs = jacobi_eigenvalues_sym(flat, dim);
    let tot: f64 = eigs.iter().sum();
    let mut h = 0.0_f64;
    if tot > 1e-15 {
        for &e in &eigs {
            let p = e / tot;
            if p > 1e-15 {
                h -= p * p.ln();
            }
        }
    }
    let ln_n = (dim as f64).ln();
    SpectralRankInfo {
        h_eig: h,
        h_eig_norm: if ln_n > 0.0 { h / ln_n } else { 0.0 },
        d_eff: h.exp(),
    }
}

// =================================================================================================
// Exact Wilcoxon Tied-Rank DP, 2^N Sign-Flip, Bivariate OLS, Stouffer, DerSimonian-Laird & FDR
// =================================================================================================

fn wilcoxon_weighted_dp_counts(weights: &[usize]) -> Vec<u128> {
    let max_w: usize = weights.iter().sum();
    let mut dp = vec![0_u128; max_w + 1];
    dp[0] = 1;
    let mut cur_max = 0_usize;
    for &wt in weights {
        cur_max += wt;
        for w in (wt..=cur_max).rev() {
            dp[w] += dp[w - wt];
        }
    }
    dp
}

struct WilcoxonRanks {
    n_nonzero: usize,
    w_plus: f64,
    w_minus: f64,
    w2_plus: usize,
    doubled_ranks: Vec<usize>,
    tie_corr_sum: f64,
    has_ties: bool,
}

fn compute_wilcoxon_ranks(diffs: &[f64]) -> WilcoxonRanks {
    let mut nz: Vec<(f64, f64)> = diffs
        .iter()
        .copied()
        .filter(|d| d.abs() > 1e-15)
        .map(|d| (d.abs(), d))
        .collect();
    nz.sort_by(|a, b| a.0.total_cmp(&b.0));
    let mut w2_plus = 0_usize;
    let mut w2_minus = 0_usize;
    let mut doubled_ranks = Vec::with_capacity(nz.len());
    let mut tie_corr_sum = 0.0_f64;
    let mut has_ties = false;
    let mut i = 0;
    while i < nz.len() {
        let mut j = i + 1;
        while j < nz.len() && (nz[j].0 - nz[i].0).abs() <= 1e-15 {
            j += 1;
        }
        let tie_sz = j - i;
        if tie_sz > 1 {
            has_ties = true;
            let tf = tie_sz as f64;
            tie_corr_sum += tf * tf * tf - tf;
        }
        let r2 = (i + 1) + j;
        for item in &nz[i..j] {
            doubled_ranks.push(r2);
            if item.1 > 0.0 {
                w2_plus += r2;
            } else {
                w2_minus += r2;
            }
        }
        i = j;
    }
    WilcoxonRanks {
        n_nonzero: nz.len(),
        w_plus: (w2_plus as f64) * 0.5,
        w_minus: (w2_minus as f64) * 0.5,
        w2_plus,
        doubled_ranks,
        tie_corr_sum,
        has_ties,
    }
}

fn exact_sign_flip_p_value(diffs: &[f64]) -> (usize, usize, f64) {
    let n = diffs.len();
    let total = 1_usize << n;
    let obs_abs = diffs.iter().sum::<f64>().abs();
    let mut exceed = 0_usize;
    for mask in 0..total {
        let mut s = 0.0_f64;
        for (i, &d) in diffs.iter().enumerate() {
            if (mask & (1 << i)) != 0 {
                s += d;
            } else {
                s -= d;
            }
        }
        if s.abs() + 1e-15 >= obs_abs {
            exceed += 1;
        }
    }
    (total, exceed, (exceed as f64) / (total as f64))
}

#[derive(Clone, Debug)]
struct ExactPairedStats {
    n: usize,
    n_nonzero: usize,
    mean_a: f64,
    mean_b: f64,
    mean_diff: f64,
    sd_diff: f64,
    cohens_d: f64,
    hedges_g: f64,
    t_stat: f64,
    n_positive: usize,
    n_negative: usize,
    wilcoxon_w_plus: f64,
    wilcoxon_w_minus: f64,
    rank_biserial_r: f64,
    wilcoxon_z_approx: f64,
    wilcoxon_has_ties: bool,
    wilcoxon_dp_symmetry_err: u128,
    p_wilcoxon_dp_two_sided: f64,
    sign_flips_evaluated: Option<usize>,
    p_perm_two_sided: Option<f64>,
}

fn hedges_j(df: usize) -> f64 {
    if df <= 1 {
        return 1.0;
    }
    let dff = df as f64;
    1.0 - 3.0 / (4.0 * dff - 1.0)
}

fn one_sample_exact_stats(
    diffs: &[f64],
    mean_a: f64,
    mean_b: f64,
    run_perm: bool,
) -> ExactPairedStats {
    let n = diffs.len();
    let mean_diff = mean_vec(diffs);
    let var = if n > 1 {
        diffs.iter().map(|d| (d - mean_diff).powi(2)).sum::<f64>() / ((n - 1) as f64)
    } else {
        0.0
    };
    let sd_diff = var.sqrt();
    let cohens_d = if sd_diff > 1e-15 { mean_diff / sd_diff } else { 0.0 };
    let hedges_g = if n > 1 {
        cohens_d * hedges_j(n - 1)
    } else {
        0.0
    };
    let t_stat = if sd_diff > 1e-15 {
        mean_diff / (sd_diff / (n as f64).sqrt())
    } else {
        0.0
    };
    let n_positive = diffs.iter().filter(|&&d| d > 1e-15).count();
    let n_negative = diffs.iter().filter(|&&d| d < -1e-15).count();
    let wr = compute_wilcoxon_ranks(diffs);
    let n_nonzero = wr.n_nonzero;
    let s_n_f = (n_nonzero * (n_nonzero + 1)) as f64 * 0.5;
    let rank_biserial_r = if s_n_f > 0.0 {
        (wr.w_plus - wr.w_minus) / s_n_f
    } else {
        0.0
    };
    let wilcoxon_z_approx = if n_nonzero > 0 {
        let mu = s_n_f * 0.5;
        let var_w = ((n_nonzero * (n_nonzero + 1) * (2 * n_nonzero + 1)) as f64) / 24.0
            - wr.tie_corr_sum / 48.0;
        if var_w > 0.0 {
            (wr.w_plus - mu) / var_w.sqrt()
        } else {
            0.0
        }
    } else {
        0.0
    };

    let (p_wilcoxon_dp, sym_err) = if n_nonzero == 0 {
        (1.0, 0_u128)
    } else {
        let dp = wilcoxon_weighted_dp_counts(&wr.doubled_ranks);
        let max_w2 = n_nonzero * (n_nonzero + 1);
        let mut max_sym = 0_u128;
        for w in 0..=max_w2 {
            let d = dp[w].abs_diff(dp[max_w2 - w]);
            if d > max_sym {
                max_sym = d;
            }
        }
        let dev_obs = (2 * wr.w2_plus).abs_diff(max_w2);
        let mut exceed = 0_u128;
        for (w, &cnt) in dp.iter().enumerate() {
            if cnt == 0 {
                continue;
            }
            if (2 * w).abs_diff(max_w2) >= dev_obs {
                exceed += cnt;
            }
        }
        let total = 1_u128 << n_nonzero;
        ((exceed as f64) / (total as f64), max_sym)
    };

    let (sign_flips_evaluated, p_perm_two_sided) = if run_perm && n > 0 && n <= 14 {
        let (tot, _, p_p) = exact_sign_flip_p_value(diffs);
        (Some(tot), Some(p_p))
    } else {
        (None, None)
    };

    ExactPairedStats {
        n,
        n_nonzero,
        mean_a,
        mean_b,
        mean_diff,
        sd_diff,
        cohens_d,
        hedges_g,
        t_stat,
        n_positive,
        n_negative,
        wilcoxon_w_plus: wr.w_plus,
        wilcoxon_w_minus: wr.w_minus,
        rank_biserial_r,
        wilcoxon_z_approx,
        wilcoxon_has_ties: wr.has_ties,
        wilcoxon_dp_symmetry_err: sym_err,
        p_wilcoxon_dp_two_sided: p_wilcoxon_dp,
        sign_flips_evaluated,
        p_perm_two_sided,
    }
}

fn paired_exact_stats(a: &[f64], b: &[f64], run_perm: bool) -> ExactPairedStats {
    let diffs: Vec<f64> = a.iter().zip(b.iter()).map(|(x, y)| y - x).collect();
    one_sample_exact_stats(&diffs, mean_vec(a), mean_vec(b), run_perm)
}

fn format_exact_stats_json(s: &ExactPairedStats) -> String {
    format!(
        "{{\"n\":{},\"n_nonzero\":{},\"mean_a\":{},\"mean_b\":{},\"mean_diff\":{},\"sd_diff\":{},\"cohens_d\":{},\"hedges_g\":{},\"t_stat\":{},\"n_positive\":{},\"n_negative\":{},\"wilcoxon_w_plus\":{},\"wilcoxon_w_minus\":{},\"rank_biserial_r\":{},\"wilcoxon_z_approx\":{},\"wilcoxon_has_ties\":{},\"wilcoxon_dp_symmetry_err\":{},\"p_wilcoxon_dp_two_sided\":{},\"sign_flips_evaluated\":{},\"p_perm_two_sided\":{}}}",
        s.n,
        s.n_nonzero,
        fmt_f64(s.mean_a),
        fmt_f64(s.mean_b),
        fmt_f64(s.mean_diff),
        fmt_f64(s.sd_diff),
        fmt_f64(s.cohens_d),
        fmt_f64(s.hedges_g),
        fmt_f64(s.t_stat),
        s.n_positive,
        s.n_negative,
        fmt_f64(s.wilcoxon_w_plus),
        fmt_f64(s.wilcoxon_w_minus),
        fmt_f64(s.rank_biserial_r),
        fmt_f64(s.wilcoxon_z_approx),
        s.wilcoxon_has_ties,
        s.wilcoxon_dp_symmetry_err,
        fmt_f64(s.p_wilcoxon_dp_two_sided),
        fmt_opt_usize(s.sign_flips_evaluated),
        fmt_opt_f64(s.p_perm_two_sided),
    )
}

fn benjamini_hochberg_fdr(p_vals: &[f64]) -> Vec<f64> {
    let m = p_vals.len();
    if m == 0 {
        return Vec::new();
    }
    let mut idx: Vec<usize> = (0..m).collect();
    idx.sort_by(|&a, &b| p_vals[a].total_cmp(&p_vals[b]).then_with(|| a.cmp(&b)));
    let mut q_sorted = vec![1.0_f64; m];
    let mut running_min = 1.0_f64;
    for r in (0..m).rev() {
        let raw = (p_vals[idx[r]] * (m as f64) / ((r + 1) as f64)).min(1.0);
        if raw < running_min {
            running_min = raw;
        }
        q_sorted[r] = running_min;
    }
    let mut out = vec![1.0_f64; m];
    for (r, &orig) in idx.iter().enumerate() {
        out[orig] = q_sorted[r];
    }
    out
}

fn holm_bonferroni(p_vals: &[f64]) -> Vec<f64> {
    let m = p_vals.len();
    if m == 0 {
        return Vec::new();
    }
    let mut idx: Vec<usize> = (0..m).collect();
    idx.sort_by(|&a, &b| p_vals[a].total_cmp(&p_vals[b]).then_with(|| a.cmp(&b)));
    let mut p_sorted = vec![1.0_f64; m];
    let mut running_max = 0.0_f64;
    for r in 0..m {
        let raw = (p_vals[idx[r]] * ((m - r) as f64)).min(1.0);
        if raw > running_max {
            running_max = raw;
        }
        p_sorted[r] = running_max;
    }
    let mut out = vec![1.0_f64; m];
    for (r, &orig) in idx.iter().enumerate() {
        out[orig] = p_sorted[r];
    }
    out
}

fn bonferroni(p_vals: &[f64]) -> Vec<f64> {
    let m = p_vals.len() as f64;
    p_vals.iter().map(|&p| (p * m).min(1.0)).collect()
}

fn pearson_corr(xs: &[f64], ys: &[f64]) -> f64 {
    let n = xs.len();
    if n < 2 || ys.len() != n {
        return 0.0;
    }
    let mx = mean_vec(xs);
    let my = mean_vec(ys);
    let mut num = 0.0;
    let mut dx = 0.0;
    let mut dy = 0.0;
    for (&x, &y) in xs.iter().zip(ys.iter()) {
        let a = x - mx;
        let b = y - my;
        num += a * b;
        dx += a * a;
        dy += b * b;
    }
    if dx > 1e-18 && dy > 1e-18 {
        num / (dx * dy).sqrt()
    } else {
        0.0
    }
}

fn average_ranks(xs: &[f64]) -> Vec<f64> {
    let n = xs.len();
    let mut order: Vec<usize> = (0..n).collect();
    order.sort_by(|&a, &b| xs[a].total_cmp(&xs[b]));
    let mut ranks = vec![0.0_f64; n];
    let mut i = 0;
    while i < n {
        let mut j = i + 1;
        while j < n && (xs[order[j]] - xs[order[i]]).abs() <= 1e-15 {
            j += 1;
        }
        let avg = 0.5 * ((i + 1 + j) as f64);
        for &idx in &order[i..j] {
            ranks[idx] = avg;
        }
        i = j;
    }
    ranks
}

fn spearman_corr(xs: &[f64], ys: &[f64]) -> f64 {
    if xs.len() < 2 || ys.len() != xs.len() {
        return 0.0;
    }
    pearson_corr(&average_ranks(xs), &average_ranks(ys))
}

fn bivariate_ols(x1: &[f64], x2: &[f64], y: &[f64]) -> Result<(f64, f64, f64), String> {
    let n = y.len();
    if x1.len() != n || x2.len() != n || n < 3 {
        return Err(format!("invalid bivariate OLS lengths: {n}"));
    }
    let m1 = mean_vec(x1);
    let m2 = mean_vec(x2);
    let my = mean_vec(y);
    let mut s11 = 0.0_f64;
    let mut s22 = 0.0_f64;
    let mut s12 = 0.0_f64;
    let mut s1y = 0.0_f64;
    let mut s2y = 0.0_f64;
    for i in 0..n {
        let d1 = x1[i] - m1;
        let d2 = x2[i] - m2;
        let dy = y[i] - my;
        s11 += d1 * d1;
        s22 += d2 * d2;
        s12 += d1 * d2;
        s1y += d1 * dy;
        s2y += d2 * dy;
    }
    let det = s11 * s22 - s12 * s12;
    if det <= 1e-12 || !det.is_finite() {
        return Err(format!("collinear predictors in bivariate OLS: det={det}"));
    }
    let b1 = (s22 * s1y - s12 * s2y) / det;
    let b2 = (-s12 * s1y + s11 * s2y) / det;
    let b0 = my - b1 * m1 - b2 * m2;
    Ok((b0, b1, b2))
}

/// Exact Abramowitz-Stegun 7.1.26 complementary error function (|err| < 1.5e-7) for normal 2-sided p.
fn erfc_approx(x: f64) -> f64 {
    let ax = x.abs();
    let t = 1.0 / (1.0 + 0.3275911 * ax);
    let poly = t
        * (0.254829592
            + t * (-0.284496736
                + t * (1.421413741 + t * (-1.453152027 + t * 1.061405429))));
    let r = poly * (-ax * ax).exp();
    if x >= 0.0 {
        r.clamp(0.0, 2.0)
    } else {
        (2.0 - r).clamp(0.0, 2.0)
    }
}

fn normal_two_sided_p(z: f64) -> f64 {
    erfc_approx(z.abs() / std::f64::consts::SQRT_2).clamp(0.0, 1.0)
}

#[derive(Clone, Debug)]
struct MetaRow {
    construct: String,
    n1: usize,
    n2: usize,
    n_total: usize,
    g1: f64,
    v1: f64,
    z1_wilcoxon: f64,
    p1_wilcoxon: f64,
    g2: f64,
    v2: f64,
    z2_wilcoxon: f64,
    p2_wilcoxon: f64,
    stouffer_sqrt_n_z: f64,
    stouffer_sqrt_n_p: f64,
    stouffer_unit_var_sum: f64,
    stouffer_cs_margin: f64,
    fe_z_stouffer_identity_err: f64,
    fe_g: f64,
    fe_se: f64,
    fe_z: f64,
    fe_p: f64,
    cochrane_q: f64,
    i_squared: f64,
    dl_denom_c: f64,
    dl_tau_squared: f64,
    re_g: f64,
    re_se: f64,
    re_z: f64,
    re_p: f64,
    q_bh_re: f64,
    p_holm_re: f64,
    p_bonf_re: f64,
    q_bh_stouffer: f64,
    p_holm_stouffer: f64,
    p_bonf_stouffer: f64,
}

fn meta_two_labs(construct: &str, s1: &ExactPairedStats, s2: &ExactPairedStats) -> MetaRow {
    let n1 = s1.n;
    let n2 = s2.n;
    let g1 = s1.hedges_g;
    let g2 = s2.hedges_g;
    // Standard one-sample / paired Hedges' g sampling variance: 1/N + g^2 / (2N)
    let v1 = 1.0 / (n1 as f64) + (g1 * g1) / (2.0 * (n1 as f64));
    let v2 = 1.0 / (n2 as f64) + (g2 * g2) / (2.0 * (n2 as f64));
    let w1 = 1.0 / v1;
    let w2 = 1.0 / v2;
    let sum_w = w1 + w2;
    let fe_g = (w1 * g1 + w2 * g2) / sum_w;
    let fe_var = 1.0 / sum_w;
    let fe_se = fe_var.sqrt();
    let fe_z = fe_g / fe_se;
    let fe_p = normal_two_sided_p(fe_z);

    let cochrane_q = w1 * (g1 - fe_g).powi(2) + w2 * (g2 - fe_g).powi(2);
    let df = 1.0_f64; // K - 1 = 2 - 1 = 1
    let i_squared = if cochrane_q > 1e-18 {
        ((cochrane_q - df) / cochrane_q).clamp(0.0, 1.0)
    } else {
        0.0
    };
    let dl_denom_c = sum_w - (w1 * w1 + w2 * w2) / sum_w;
    let dl_tau_squared = if dl_denom_c > 1e-18 {
        ((cochrane_q - df) / dl_denom_c).max(0.0)
    } else {
        0.0
    };
    let w1_re = 1.0 / (v1 + dl_tau_squared);
    let w2_re = 1.0 / (v2 + dl_tau_squared);
    let sum_w_re = w1_re + w2_re;
    let re_g = (w1_re * g1 + w2_re * g2) / sum_w_re;
    let re_var = 1.0 / sum_w_re;
    let re_se = re_var.sqrt();
    let re_z = re_g / re_se;
    let re_p = normal_two_sided_p(re_z);

    // Non-parametric Stouffer sqrt(N)-weighted Z combining exact signed Wilcoxon Z approximations
    let sw1 = (n1 as f64).sqrt();
    let sw2 = (n2 as f64).sqrt();
    let sw_den = (sw1 * sw1 + sw2 * sw2).sqrt();
    let stouffer_sqrt_n_z =
        (sw1 * s1.wilcoxon_z_approx + sw2 * s2.wilcoxon_z_approx) / sw_den;
    let stouffer_sqrt_n_p = normal_two_sided_p(stouffer_sqrt_n_z);
    let stouffer_unit_var_sum = (sw1 / sw_den).powi(2) + (sw2 / sw_den).powi(2);
    let stouffer_cs_margin =
        s1.wilcoxon_z_approx.powi(2) + s2.wilcoxon_z_approx.powi(2) - stouffer_sqrt_n_z.powi(2);

    // Algebraic identity verification: inverse-variance (1/SE)-weighted Stouffer Z on Hedges' g
    // equals fe_z identically (not reported as a duplicate test statistic).
    let ivw1 = w1.sqrt();
    let ivw2 = w2.sqrt();
    let iv_den = (ivw1 * ivw1 + ivw2 * ivw2).sqrt();
    let zg1 = g1 / v1.sqrt();
    let zg2 = g2 / v2.sqrt();
    let stouffer_iv_z_identity = (ivw1 * zg1 + ivw2 * zg2) / iv_den;
    let fe_z_stouffer_identity_err = (stouffer_iv_z_identity - fe_z).abs();

    MetaRow {
        construct: construct.to_string(),
        n1,
        n2,
        n_total: n1 + n2,
        g1,
        v1,
        z1_wilcoxon: s1.wilcoxon_z_approx,
        p1_wilcoxon: s1.p_wilcoxon_dp_two_sided,
        g2,
        v2,
        z2_wilcoxon: s2.wilcoxon_z_approx,
        p2_wilcoxon: s2.p_wilcoxon_dp_two_sided,
        stouffer_sqrt_n_z,
        stouffer_sqrt_n_p,
        stouffer_unit_var_sum,
        stouffer_cs_margin,
        fe_z_stouffer_identity_err,
        fe_g,
        fe_se,
        fe_z,
        fe_p,
        cochrane_q,
        i_squared,
        dl_denom_c,
        dl_tau_squared,
        re_g,
        re_se,
        re_z,
        re_p,
        q_bh_re: 1.0,
        p_holm_re: 1.0,
        p_bonf_re: 1.0,
        q_bh_stouffer: 1.0,
        p_holm_stouffer: 1.0,
        p_bonf_stouffer: 1.0,
    }
}

fn apply_meta_fdr(rows: &mut [MetaRow]) {
    let re_ps: Vec<f64> = rows.iter().map(|r| r.re_p).collect();
    let st_ps: Vec<f64> = rows.iter().map(|r| r.stouffer_sqrt_n_p).collect();
    let q_re = benjamini_hochberg_fdr(&re_ps);
    let h_re = holm_bonferroni(&re_ps);
    let b_re = bonferroni(&re_ps);
    let q_st = benjamini_hochberg_fdr(&st_ps);
    let h_st = holm_bonferroni(&st_ps);
    let b_st = bonferroni(&st_ps);
    for i in 0..rows.len() {
        rows[i].q_bh_re = q_re[i];
        rows[i].p_holm_re = h_re[i];
        rows[i].p_bonf_re = b_re[i];
        rows[i].q_bh_stouffer = q_st[i];
        rows[i].p_holm_stouffer = h_st[i];
        rows[i].p_bonf_stouffer = b_st[i];
    }
}

fn format_meta_row_json(r: &MetaRow) -> String {
    format!(
        "{{\"construct\":\"{}\",\"n1\":{},\"n2\":{},\"n_total\":{},\"g1\":{},\"v1\":{},\"z1_wilcoxon\":{},\"p1_wilcoxon\":{},\"g2\":{},\"v2\":{},\"z2_wilcoxon\":{},\"p2_wilcoxon\":{},\"stouffer_sqrt_n_z\":{},\"stouffer_sqrt_n_p\":{},\"stouffer_unit_var_sum\":{},\"stouffer_cs_margin\":{},\"fe_z_stouffer_identity_err\":{},\"fe_g\":{},\"fe_se\":{},\"fe_z\":{},\"fe_p\":{},\"cochrane_q\":{},\"i_squared\":{},\"dl_denom_c\":{},\"dl_tau_squared\":{},\"re_g\":{},\"re_se\":{},\"re_z\":{},\"re_p\":{},\"q_bh_re\":{},\"p_holm_re\":{},\"p_bonf_re\":{},\"q_bh_stouffer\":{},\"p_holm_stouffer\":{},\"p_bonf_stouffer\":{}}}",
        json_escape(&r.construct),
        r.n1,
        r.n2,
        r.n_total,
        fmt_f64(r.g1),
        fmt_f64(r.v1),
        fmt_f64(r.z1_wilcoxon),
        fmt_f64(r.p1_wilcoxon),
        fmt_f64(r.g2),
        fmt_f64(r.v2),
        fmt_f64(r.z2_wilcoxon),
        fmt_f64(r.p2_wilcoxon),
        fmt_f64(r.stouffer_sqrt_n_z),
        fmt_f64(r.stouffer_sqrt_n_p),
        fmt_f64(r.stouffer_unit_var_sum),
        fmt_f64(r.stouffer_cs_margin),
        fmt_f64(r.fe_z_stouffer_identity_err),
        fmt_f64(r.fe_g),
        fmt_f64(r.fe_se),
        fmt_f64(r.fe_z),
        fmt_f64(r.fe_p),
        fmt_f64(r.cochrane_q),
        fmt_f64(r.i_squared),
        fmt_f64(r.dl_denom_c),
        fmt_f64(r.dl_tau_squared),
        fmt_f64(r.re_g),
        fmt_f64(r.re_se),
        fmt_f64(r.re_z),
        fmt_f64(r.re_p),
        fmt_f64(r.q_bh_re),
        fmt_f64(r.p_holm_re),
        fmt_f64(r.p_bonf_re),
        fmt_f64(r.q_bh_stouffer),
        fmt_f64(r.p_holm_stouffer),
        fmt_f64(r.p_bonf_stouffer),
    )
}

// =================================================================================================
// Cohort B: Exact Comolatti PCI_st + Deterministic Bi-Exponential & Multi-Term OLS Decay Projection
// =================================================================================================

const PCI_K_ST: f64 = 1.2;
const PCI_N_STEPS: usize = 100;
const PCI_MIN_SNR: f64 = 1.1;

fn nst_at_eps(x: &[f64], eps: f64) -> f64 {
    let t = x.len();
    if t < 2 {
        return 0.0;
    }
    let thresh = eps * (1.0 + 1e-12);
    let mut trans = 0_usize;
    for i in 0..(t - 1) {
        let xi = x[i];
        let xi1 = x[i + 1];
        for &xj in x {
            if ((xi - xj).abs() <= thresh) != ((xi1 - xj).abs() <= thresh) {
                trans += 1;
            }
        }
    }
    (trans as f64) / ((t * t) as f64)
}

fn pci_st_component(base: &[f64], resp: &[f64], k_st: f64, n_steps: usize) -> f64 {
    let tr = resp.len();
    if tr < 2 || base.len() < 2 || n_steps == 0 {
        return 0.0;
    }
    let mut min_pos_d = f64::INFINITY;
    let mut max_d = 0.0_f64;
    for i in 0..tr {
        for j in (i + 1)..tr {
            let d = (resp[i] - resp[j]).abs();
            if d > max_d {
                max_d = d;
            }
            if d > 1e-15 && d < min_pos_d {
                min_pos_d = d;
            }
        }
    }
    if max_d <= 1e-15 || !min_pos_d.is_finite() {
        return 0.0;
    }
    let mut best = 0.0_f64;
    let denom = if n_steps > 1 { (n_steps - 1) as f64 } else { 1.0 };
    for m in 0..n_steps {
        let eps = if n_steps > 1 {
            min_pos_d + (max_d - min_pos_d) * (m as f64) / denom
        } else {
            max_d
        };
        let dnst = (tr as f64) * (nst_at_eps(resp, eps) - k_st * nst_at_eps(base, eps));
        if dnst > best {
            best = dnst;
        }
    }
    best
}

/// Deterministic Gram-Schmidt orthonormal basis for an arbitrary list of exponential decay
/// constants `taus_ms` on `dt_m = m * 8.0 ms`, yielding exact orthogonal projector `P_perp = I - Q Q^T`.
struct DecayProjector {
    raw_basis: Vec<Vec<f64>>,
    ortho_basis: Vec<Vec<f64>>,
    idempotence_err: f64,
    symmetry_err: f64,
    annihilation_err: f64,
}

impl DecayProjector {
    fn new(t_len: usize, dt_ms: f64, taus_ms: &[f64]) -> Result<Self, String> {
        let mut raw_basis = Vec::with_capacity(taus_ms.len());
        for &tau in taus_ms {
            let col: Vec<f64> = (0..t_len)
                .map(|m| (-((m as f64) * dt_ms) / tau).exp())
                .collect();
            raw_basis.push(col);
        }
        // Modified Gram-Schmidt for full numerical precision
        let mut ortho_basis: Vec<Vec<f64>> = Vec::with_capacity(raw_basis.len());
        for col in &raw_basis {
            let mut v = col.clone();
            for q in &ortho_basis {
                let dot: f64 = v.iter().zip(q.iter()).map(|(a, b)| a * b).sum();
                for (vi, &qi) in v.iter_mut().zip(q.iter()) {
                    *vi -= dot * qi;
                }
            }
            let norm = v.iter().map(|x| x * x).sum::<f64>().sqrt();
            if norm <= 1e-12 {
                return Err("linearly dependent decay basis".to_string());
            }
            for vi in &mut v {
                *vi /= norm;
            }
            ortho_basis.push(v);
        }

        let mut p_mat = vec![0.0_f64; t_len * t_len];
        for i in 0..t_len {
            for j in 0..t_len {
                let mut proj = 0.0_f64;
                for q in &ortho_basis {
                    proj += q[i] * q[j];
                }
                p_mat[i * t_len + j] = (if i == j { 1.0 } else { 0.0 }) - proj;
            }
        }

        let mut sym_err = 0.0_f64;
        let mut idem_err = 0.0_f64;
        for i in 0..t_len {
            for j in 0..t_len {
                let s = (p_mat[i * t_len + j] - p_mat[j * t_len + i]).abs();
                if s > sym_err {
                    sym_err = s;
                }
                let mut sq = 0.0_f64;
                for k in 0..t_len {
                    sq += p_mat[i * t_len + k] * p_mat[k * t_len + j];
                }
                let ie = (sq - p_mat[i * t_len + j]).abs();
                if ie > idem_err {
                    idem_err = ie;
                }
            }
        }

        // Exact annihilation check on linear combination 350*e_1 + 120*e_2 (+ 40*e_3)
        let mut combo = vec![0.0_f64; t_len];
        let amps = [350.0, 120.0, 40.0, 15.0];
        for (k, col) in raw_basis.iter().enumerate() {
            let a = amps[k % amps.len()];
            for t in 0..t_len {
                combo[t] += a * col[t];
            }
        }
        let mut ann_err = 0.0_f64;
        for i in 0..t_len {
            let mut val = 0.0_f64;
            for j in 0..t_len {
                val += p_mat[i * t_len + j] * combo[j];
            }
            if val.abs() > ann_err {
                ann_err = val.abs();
            }
        }

        Ok(Self {
            raw_basis,
            ortho_basis,
            idempotence_err: idem_err,
            symmetry_err: sym_err,
            annihilation_err: ann_err,
        })
    }

    fn max_orthogonality_err(&self, py: &[f64]) -> f64 {
        let mut mx = 0.0_f64;
        for col in &self.raw_basis {
            let dot: f64 = col.iter().zip(py.iter()).map(|(a, b)| a * b).sum();
            if dot.abs() > mx {
                mx = dot.abs();
            }
        }
        mx
    }

    fn project(&self, y: &[f64]) -> Vec<f64> {
        let mut out = y.to_vec();
        for q in &self.ortho_basis {
            let dot: f64 = out.iter().zip(q.iter()).map(|(a, b)| a * b).sum();
            for (oi, &qi) in out.iter_mut().zip(q.iter()) {
                *oi -= dot * qi;
            }
        }
        out
    }

    fn pythagorean_err(&self, y: &[f64], py: &[f64]) -> f64 {
        let ny2: f64 = y.iter().map(|v| v * v).sum();
        let np2: f64 = py.iter().map(|v| v * v).sum();
        let nf2: f64 = y.iter().zip(py.iter()).map(|(a, b)| (a - b).powi(2)).sum();
        (ny2 - (np2 + nf2)).abs()
    }
}

// =================================================================================================
// Cohort A1 Execution: OpenNeuro ds004541 Clinical Surgical Anesthesia (N = 7)
// =================================================================================================

struct Ds4541StateEval {
    b_int_uni: f64,
    b_int_car: f64,
    h_eig_uni: f64,
    h_eig_norm_uni: f64,
    d_eff_uni: f64,
    h_eig_car: f64,
    h_eig_norm_car: f64,
    d_eff_car: f64,
    phi_id_eig_uni: f64,
    phi_id_eig_car: f64,
    phi_id_lzc_uni: f64,
    phi_id_lzc_car: f64,
    h_spec_uni: f64,
    h_spec_car: f64,
    lzc_uni: f64,
    lzc_car: f64,
    delta_uv2: f64,
    alpha_uv2: f64,
    log_da: f64,
    // Primary clean BIDS status=good montage (recomputed directly from good_tsv_primary.corr_ut)
    good_tsv_delta: f64,
    good_tsv_alpha: f64,
    good_tsv_log_da: f64,
    good_tsv_h_spec: f64,
    good_tsv_lzc: f64,
    good_tsv_lzc_car: f64,
    good_tsv_d_eff: f64,
    good_tsv_h_eig_norm: f64,
    good_tsv_b_int_lr: f64,
    good_tsv_phi_id_eig: f64,
    min_chol_uni: f64,
    min_chol_car: f64,
    min_chol_good: f64,
}

struct Ds4541PatientRow {
    subject_id: String,
    baseline_window_source: String,
    clean_car_ch: usize,
    good_tsv_ch: usize,
    common_12_bad_count: usize,
    base: Ds4541StateEval,
    loc: Ds4541StateEval,
    roc: Ds4541StateEval,
}

struct Ds4541CohortResult {
    doi: String,
    license: String,
    primary_montage: String,
    subject_count: usize,
    exclusion_count: usize,
    lzc_block_count: usize,
    lzc_covered_sec: f64,
    common_12_bad_slot_count: usize,
    common_12_total_slot_count: usize,
    common_12_bad_slot_fraction: f64,
    explicit_baseline_event_count: usize,
    pre_induction_fallback_count: usize,
    max_telescoping_err: f64,
    min_cholesky_diag: f64,
    patients: Vec<Ds4541PatientRow>,
    // PRIMARY clean BIDS status=good montage across ALL THREE transitions (base->loc, loc->roc, base->roc)
    good_tsv_lzc_base_loc: ExactPairedStats,
    good_tsv_lzc_loc_roc: ExactPairedStats,
    good_tsv_lzc_base_roc: ExactPairedStats,
    good_tsv_lzc_car_base_loc: ExactPairedStats,
    good_tsv_lzc_car_loc_roc: ExactPairedStats,
    good_tsv_lzc_car_base_roc: ExactPairedStats,
    good_tsv_h_eig_norm_base_loc: ExactPairedStats,
    good_tsv_h_eig_norm_loc_roc: ExactPairedStats,
    good_tsv_h_eig_norm_base_roc: ExactPairedStats,
    good_tsv_d_eff_base_loc: ExactPairedStats,
    good_tsv_d_eff_loc_roc: ExactPairedStats,
    good_tsv_d_eff_base_roc: ExactPairedStats,
    good_tsv_b_int_lr_base_loc: ExactPairedStats,
    good_tsv_b_int_lr_loc_roc: ExactPairedStats,
    good_tsv_b_int_lr_base_roc: ExactPairedStats,
    good_tsv_h_spec_base_loc: ExactPairedStats,
    good_tsv_h_spec_loc_roc: ExactPairedStats,
    good_tsv_h_spec_base_roc: ExactPairedStats,
    good_tsv_log_da_base_loc: ExactPairedStats,
    good_tsv_log_da_loc_roc: ExactPairedStats,
    good_tsv_log_da_base_roc: ExactPairedStats,
    fdr_good_tsv_base_loc: Vec<(String, f64, f64, f64, f64)>,
    // Secondary common_12 sensitivity (explicitly disclosing 51/84 = 60.7% status=bad contamination)
    lzc_uni_base_loc: ExactPairedStats,
    lzc_uni_loc_roc: ExactPairedStats,
    lzc_uni_base_roc: ExactPairedStats,
    lzc_car_base_loc: ExactPairedStats,
    lzc_car_loc_roc: ExactPairedStats,
    h_spec_uni_base_loc: ExactPairedStats,
    h_spec_uni_loc_roc: ExactPairedStats,
    d_eff_uni_base_loc: ExactPairedStats,
    d_eff_uni_loc_roc: ExactPairedStats,
    d_eff_car_base_loc: ExactPairedStats,
    d_eff_car_loc_roc: ExactPairedStats,
    b_int_uni_base_loc: ExactPairedStats,
    b_int_uni_loc_roc: ExactPairedStats,
    b_int_car_base_loc: ExactPairedStats,
    b_int_car_loc_roc: ExactPairedStats,
    phi_id_eig_uni_base_loc: ExactPairedStats,
    phi_id_eig_car_base_loc: ExactPairedStats,
    phi_id_lzc_uni_base_loc: ExactPairedStats,
    phi_id_lzc_car_base_loc: ExactPairedStats,
    log_da_base_loc: ExactPairedStats,
    log_da_loc_roc: ExactPairedStats,
}

fn eval_ds4541_state(
    st: &JsonVal,
    good_left: &[usize],
    good_right: &[usize],
) -> Result<Ds4541StateEval, String> {
    let ut_uni = st.get("corr_ut")?.as_f64_vec()?;
    let ut_car = st.get("corr_car_ut")?.as_f64_vec()?;
    let flat_uni = unpack_corr_upper_tri(&ut_uni, 12)?;
    let flat_car = unpack_corr_upper_tri(&ut_car, 12)?;
    let (b_int_uni, _, min_chol_uni) = exact_b_int_12(&flat_uni)?;
    let (b_int_car, _, min_chol_car) = exact_b_int_12(&flat_car)?;
    let sp_uni = spectral_rank_info(&flat_uni, 12);
    let sp_car = spectral_rank_info(&flat_car, 12);
    let h_spec_uni = st.get("h_spec_norm_12ch_uni")?.as_f64()?;
    let h_spec_car = st.get("h_spec_norm_12ch_car")?.as_f64()?;
    let lzc_uni = st.get("lzc_norm_12ch_uni")?.as_f64()?;
    let lzc_car = st.get("lzc_norm_12ch_car")?.as_f64()?;
    let bp = st.get("bandpower_12ch_mean_uv2")?;
    let delta_uv2 = bp.get("delta_1_4hz")?.as_f64()?;
    let alpha_uv2 = bp.get("alpha_8_13hz")?.as_f64()?;
    let log_da = bp.get("log_delta_to_alpha")?.as_f64()?;

    let gt = st.get("good_tsv_primary")?;
    let gk = gt.get("channel_count")?.as_usize()?;
    let ut_good = gt.get("corr_ut")?.as_f64_vec()?;
    let flat_good = unpack_corr_upper_tri(&ut_good, gk)?;
    let sp_good = spectral_rank_info(&flat_good, gk);
    let (good_b_int_lr, min_chol_good) = exact_b_int_lr(&flat_good, gk, good_left, good_right)?;

    // Cross-check extracted summary matches direct SPD recomputation
    let ext_deff = gt.get("d_eff")?.as_f64()?;
    let ext_hn = gt.get("h_eig_norm")?.as_f64()?;
    if (sp_good.d_eff - ext_deff).abs() > 1e-3 || (sp_good.h_eig_norm - ext_hn).abs() > 1e-3 {
        return Err(format!(
            "good_tsv_primary SPD mismatch: d_eff={} vs {}, h_eig_norm={} vs {}",
            sp_good.d_eff, ext_deff, sp_good.h_eig_norm, ext_hn
        ));
    }

    Ok(Ds4541StateEval {
        b_int_uni,
        b_int_car,
        h_eig_uni: sp_uni.h_eig,
        h_eig_norm_uni: sp_uni.h_eig_norm,
        d_eff_uni: sp_uni.d_eff,
        h_eig_car: sp_car.h_eig,
        h_eig_norm_car: sp_car.h_eig_norm,
        d_eff_car: sp_car.d_eff,
        phi_id_eig_uni: b_int_uni * sp_uni.h_eig_norm,
        phi_id_eig_car: b_int_car * sp_car.h_eig_norm,
        phi_id_lzc_uni: b_int_uni * lzc_uni,
        phi_id_lzc_car: b_int_car * lzc_car,
        h_spec_uni,
        h_spec_car,
        lzc_uni,
        lzc_car,
        delta_uv2,
        alpha_uv2,
        log_da,
        good_tsv_delta: gt.get("delta_1_4hz_uv2")?.as_f64()?,
        good_tsv_alpha: gt.get("alpha_8_13hz_uv2")?.as_f64()?,
        good_tsv_log_da: gt.get("log_delta_to_alpha")?.as_f64()?,
        good_tsv_h_spec: gt.get("h_spec_norm")?.as_f64()?,
        good_tsv_lzc: gt.get("lzc_norm")?.as_f64()?,
        good_tsv_lzc_car: gt.get("lzc_norm_car")?.as_f64()?,
        good_tsv_d_eff: sp_good.d_eff,
        good_tsv_h_eig_norm: sp_good.h_eig_norm,
        good_tsv_b_int_lr: good_b_int_lr,
        good_tsv_phi_id_eig: good_b_int_lr * sp_good.h_eig_norm,
        min_chol_uni,
        min_chol_car,
        min_chol_good,
    })
}

fn run_cohort_a1_ds4541(data_dir: &Path, run_perm: bool) -> Result<Ds4541CohortResult, String> {
    let raw = fs::read_to_string(data_dir.join("ds004541-clinical-anesthesia.json"))
        .map_err(|e| format!("read ds004541 failed: {e}"))?;
    let root = parse_json(&raw)?;
    let doi = root.get("doi")?.as_str()?.to_string();
    let license = root.get("license")?.as_str()?.to_string();
    let primary_montage = root.get("primary_montage")?.as_str()?.to_string();
    let exclusion_count = root.get("exclusions")?.as_arr()?.len();
    let common_12_bad_slot_count = root.get("common_12_bad_slot_count")?.as_usize()?;
    let common_12_total_slot_count = root.get("common_12_total_slot_count")?.as_usize()?;
    let common_12_bad_slot_fraction = root.get("common_12_bad_slot_fraction")?.as_f64()?;
    let explicit_baseline_event_count = root.get("explicit_baseline_event_subjects")?.as_arr()?.len();
    let pre_induction_fallback_count = root.get("pre_induction_fallback_subjects")?.as_arr()?.len();
    let pre = root.get("preprocessing")?;
    let lzc_block_count = pre.get("lzc_block_count")?.as_usize()?;
    let lzc_covered_sec = pre.get("lzc_covered_sec")?.as_f64()?;
    let subs = root.get("subjects")?.as_arr()?;

    let mut patients = Vec::with_capacity(subs.len());
    let mut min_chol = f64::INFINITY;
    let mut max_tele_err = 0.0_f64;

    for s in subs {
        let subject_id = s.get("subject_id")?.as_str()?.to_string();
        let baseline_window_source = s.get("baseline_window_source")?.as_str()?.to_string();
        let clean_car_ch = s.get("clean_car_channel_count")?.as_usize()?;
        let good_tsv_ch = s.get("good_tsv_channels")?.as_arr()?.len();
        let common_12_bad_count = s.get("common_12_bad_count")?.as_usize()?;
        let good_left: Vec<usize> = s
            .get("good_tsv_left_indices")?
            .as_arr()?
            .iter()
            .map(|v| v.as_usize())
            .collect::<Result<Vec<_>, _>>()?;
        let good_right: Vec<usize> = s
            .get("good_tsv_right_indices")?
            .as_arr()?
            .iter()
            .map(|v| v.as_usize())
            .collect::<Result<Vec<_>, _>>()?;
        let base = eval_ds4541_state(s.get("baseline")?, &good_left, &good_right)?;
        let loc = eval_ds4541_state(s.get("loc")?, &good_left, &good_right)?;
        let roc = eval_ds4541_state(s.get("roc")?, &good_left, &good_right)?;
        for st in [&base, &loc, &roc] {
            min_chol = min_chol
                .min(st.min_chol_uni)
                .min(st.min_chol_car)
                .min(st.min_chol_good);
        }
        // Telescoping check: (loc - base) + (roc - loc) == roc - base
        for (a, b, c) in [
            (base.good_tsv_lzc, loc.good_tsv_lzc, roc.good_tsv_lzc),
            (base.good_tsv_h_eig_norm, loc.good_tsv_h_eig_norm, roc.good_tsv_h_eig_norm),
            (base.good_tsv_b_int_lr, loc.good_tsv_b_int_lr, roc.good_tsv_b_int_lr),
            (base.lzc_uni, loc.lzc_uni, roc.lzc_uni),
            (base.d_eff_car, loc.d_eff_car, roc.d_eff_car),
            (base.b_int_car, loc.b_int_car, roc.b_int_car),
        ] {
            let err = ((b - a) + (c - b) - (c - a)).abs();
            if err > max_tele_err {
                max_tele_err = err;
            }
        }
        patients.push(Ds4541PatientRow {
            subject_id,
            baseline_window_source,
            clean_car_ch,
            good_tsv_ch,
            common_12_bad_count,
            base,
            loc,
            roc,
        });
    }

    let pair = |fa: fn(&Ds4541PatientRow) -> f64, fb: fn(&Ds4541PatientRow) -> f64| -> ExactPairedStats {
        let va: Vec<f64> = patients.iter().map(fa).collect();
        let vb: Vec<f64> = patients.iter().map(fb).collect();
        paired_exact_stats(&va, &vb, run_perm)
    };

    // PRIMARY clean BIDS status=good montage across all 3 transitions
    let good_tsv_lzc_base_loc = pair(|p| p.base.good_tsv_lzc, |p| p.loc.good_tsv_lzc);
    let good_tsv_lzc_loc_roc = pair(|p| p.loc.good_tsv_lzc, |p| p.roc.good_tsv_lzc);
    let good_tsv_lzc_base_roc = pair(|p| p.base.good_tsv_lzc, |p| p.roc.good_tsv_lzc);
    let good_tsv_lzc_car_base_loc = pair(|p| p.base.good_tsv_lzc_car, |p| p.loc.good_tsv_lzc_car);
    let good_tsv_lzc_car_loc_roc = pair(|p| p.loc.good_tsv_lzc_car, |p| p.roc.good_tsv_lzc_car);
    let good_tsv_lzc_car_base_roc = pair(|p| p.base.good_tsv_lzc_car, |p| p.roc.good_tsv_lzc_car);
    let good_tsv_h_eig_norm_base_loc =
        pair(|p| p.base.good_tsv_h_eig_norm, |p| p.loc.good_tsv_h_eig_norm);
    let good_tsv_h_eig_norm_loc_roc =
        pair(|p| p.loc.good_tsv_h_eig_norm, |p| p.roc.good_tsv_h_eig_norm);
    let good_tsv_h_eig_norm_base_roc =
        pair(|p| p.base.good_tsv_h_eig_norm, |p| p.roc.good_tsv_h_eig_norm);
    let good_tsv_d_eff_base_loc = pair(|p| p.base.good_tsv_d_eff, |p| p.loc.good_tsv_d_eff);
    let good_tsv_d_eff_loc_roc = pair(|p| p.loc.good_tsv_d_eff, |p| p.roc.good_tsv_d_eff);
    let good_tsv_d_eff_base_roc = pair(|p| p.base.good_tsv_d_eff, |p| p.roc.good_tsv_d_eff);
    let good_tsv_b_int_lr_base_loc = pair(|p| p.base.good_tsv_b_int_lr, |p| p.loc.good_tsv_b_int_lr);
    let good_tsv_b_int_lr_loc_roc = pair(|p| p.loc.good_tsv_b_int_lr, |p| p.roc.good_tsv_b_int_lr);
    let good_tsv_b_int_lr_base_roc = pair(|p| p.base.good_tsv_b_int_lr, |p| p.roc.good_tsv_b_int_lr);
    let good_tsv_h_spec_base_loc = pair(|p| p.base.good_tsv_h_spec, |p| p.loc.good_tsv_h_spec);
    let good_tsv_h_spec_loc_roc = pair(|p| p.loc.good_tsv_h_spec, |p| p.roc.good_tsv_h_spec);
    let good_tsv_h_spec_base_roc = pair(|p| p.base.good_tsv_h_spec, |p| p.roc.good_tsv_h_spec);
    let good_tsv_log_da_base_loc = pair(|p| p.base.good_tsv_log_da, |p| p.loc.good_tsv_log_da);
    let good_tsv_log_da_loc_roc = pair(|p| p.loc.good_tsv_log_da, |p| p.roc.good_tsv_log_da);
    let good_tsv_log_da_base_roc = pair(|p| p.base.good_tsv_log_da, |p| p.roc.good_tsv_log_da);

    let fdr_items: [(&str, f64); 7] = [
        ("good_tsv_lzc", good_tsv_lzc_base_loc.p_wilcoxon_dp_two_sided),
        ("good_tsv_lzc_car", good_tsv_lzc_car_base_loc.p_wilcoxon_dp_two_sided),
        ("good_tsv_h_eig_norm", good_tsv_h_eig_norm_base_loc.p_wilcoxon_dp_two_sided),
        ("good_tsv_d_eff", good_tsv_d_eff_base_loc.p_wilcoxon_dp_two_sided),
        ("good_tsv_b_int_lr", good_tsv_b_int_lr_base_loc.p_wilcoxon_dp_two_sided),
        ("good_tsv_h_spec", good_tsv_h_spec_base_loc.p_wilcoxon_dp_two_sided),
        ("good_tsv_log_da", good_tsv_log_da_base_loc.p_wilcoxon_dp_two_sided),
    ];
    let ps: Vec<f64> = fdr_items.iter().map(|&(_, p)| p).collect();
    let qs = benjamini_hochberg_fdr(&ps);
    let hs = holm_bonferroni(&ps);
    let bs = bonferroni(&ps);
    let fdr_good_tsv_base_loc = fdr_items
        .iter()
        .enumerate()
        .map(|(i, &(name, p))| (name.to_string(), p, qs[i], hs[i], bs[i]))
        .collect();

    // Secondary common_12 sensitivity (51/84 = 60.7% status=bad contaminated)
    let lzc_uni_base_loc = pair(|p| p.base.lzc_uni, |p| p.loc.lzc_uni);
    let lzc_uni_loc_roc = pair(|p| p.loc.lzc_uni, |p| p.roc.lzc_uni);
    let lzc_uni_base_roc = pair(|p| p.base.lzc_uni, |p| p.roc.lzc_uni);
    let lzc_car_base_loc = pair(|p| p.base.lzc_car, |p| p.loc.lzc_car);
    let lzc_car_loc_roc = pair(|p| p.loc.lzc_car, |p| p.roc.lzc_car);
    let h_spec_uni_base_loc = pair(|p| p.base.h_spec_uni, |p| p.loc.h_spec_uni);
    let h_spec_uni_loc_roc = pair(|p| p.loc.h_spec_uni, |p| p.roc.h_spec_uni);
    let d_eff_uni_base_loc = pair(|p| p.base.d_eff_uni, |p| p.loc.d_eff_uni);
    let d_eff_uni_loc_roc = pair(|p| p.loc.d_eff_uni, |p| p.roc.d_eff_uni);
    let d_eff_car_base_loc = pair(|p| p.base.d_eff_car, |p| p.loc.d_eff_car);
    let d_eff_car_loc_roc = pair(|p| p.loc.d_eff_car, |p| p.roc.d_eff_car);
    let b_int_uni_base_loc = pair(|p| p.base.b_int_uni, |p| p.loc.b_int_uni);
    let b_int_uni_loc_roc = pair(|p| p.loc.b_int_uni, |p| p.roc.b_int_uni);
    let b_int_car_base_loc = pair(|p| p.base.b_int_car, |p| p.loc.b_int_car);
    let b_int_car_loc_roc = pair(|p| p.loc.b_int_car, |p| p.roc.b_int_car);
    let phi_id_eig_uni_base_loc = pair(|p| p.base.phi_id_eig_uni, |p| p.loc.phi_id_eig_uni);
    let phi_id_eig_car_base_loc = pair(|p| p.base.phi_id_eig_car, |p| p.loc.phi_id_eig_car);
    let phi_id_lzc_uni_base_loc = pair(|p| p.base.phi_id_lzc_uni, |p| p.loc.phi_id_lzc_uni);
    let phi_id_lzc_car_base_loc = pair(|p| p.base.phi_id_lzc_car, |p| p.loc.phi_id_lzc_car);
    let log_da_base_loc = pair(|p| p.base.log_da, |p| p.loc.log_da);
    let log_da_loc_roc = pair(|p| p.loc.log_da, |p| p.roc.log_da);

    Ok(Ds4541CohortResult {
        doi,
        license,
        primary_montage,
        subject_count: patients.len(),
        exclusion_count,
        lzc_block_count,
        lzc_covered_sec,
        common_12_bad_slot_count,
        common_12_total_slot_count,
        common_12_bad_slot_fraction,
        explicit_baseline_event_count,
        pre_induction_fallback_count,
        max_telescoping_err: max_tele_err,
        min_cholesky_diag: min_chol,
        patients,
        good_tsv_lzc_base_loc,
        good_tsv_lzc_loc_roc,
        good_tsv_lzc_base_roc,
        good_tsv_lzc_car_base_loc,
        good_tsv_lzc_car_loc_roc,
        good_tsv_lzc_car_base_roc,
        good_tsv_h_eig_norm_base_loc,
        good_tsv_h_eig_norm_loc_roc,
        good_tsv_h_eig_norm_base_roc,
        good_tsv_d_eff_base_loc,
        good_tsv_d_eff_loc_roc,
        good_tsv_d_eff_base_roc,
        good_tsv_b_int_lr_base_loc,
        good_tsv_b_int_lr_loc_roc,
        good_tsv_b_int_lr_base_roc,
        good_tsv_h_spec_base_loc,
        good_tsv_h_spec_loc_roc,
        good_tsv_h_spec_base_roc,
        good_tsv_log_da_base_loc,
        good_tsv_log_da_loc_roc,
        good_tsv_log_da_base_roc,
        fdr_good_tsv_base_loc,
        lzc_uni_base_loc,
        lzc_uni_loc_roc,
        lzc_uni_base_roc,
        lzc_car_base_loc,
        lzc_car_loc_roc,
        h_spec_uni_base_loc,
        h_spec_uni_loc_roc,
        d_eff_uni_base_loc,
        d_eff_uni_loc_roc,
        d_eff_car_base_loc,
        d_eff_car_loc_roc,
        b_int_uni_base_loc,
        b_int_uni_loc_roc,
        b_int_car_base_loc,
        b_int_car_loc_roc,
        phi_id_eig_uni_base_loc,
        phi_id_eig_car_base_loc,
        phi_id_lzc_uni_base_loc,
        phi_id_lzc_car_base_loc,
        log_da_base_loc,
        log_da_loc_roc,
    })
}

// =================================================================================================
// Cohort A2 Execution: ds005620 Resting Propofol D_eff & Phi_ID Decomposition (N = 19, read-only)
// =================================================================================================

struct Ds5620RestDecompSubject {
    subject_id: String,
    awake_d_eff_uni: f64,
    prop_d_eff_uni: f64,
    awake_d_eff_car: f64,
    prop_d_eff_car: f64,
    awake_b_int_uni: Option<f64>,
    prop_b_int_uni: Option<f64>,
    awake_b_int_car: Option<f64>,
    prop_b_int_car: Option<f64>,
    awake_phi_id_uni: Option<f64>,
    prop_phi_id_uni: Option<f64>,
    awake_phi_id_car: Option<f64>,
    prop_phi_id_car: Option<f64>,
}

struct Ds5620RestDecompResult {
    subject_count: usize,
    subjects: Vec<Ds5620RestDecompSubject>,
    d_eff_uni: ExactPairedStats,
    d_eff_car: ExactPairedStats,
    b_int_uni: Option<ExactPairedStats>,
    b_int_car: Option<ExactPairedStats>,
    phi_id_uni: Option<ExactPairedStats>,
    phi_id_car: Option<ExactPairedStats>,
}

fn run_cohort_a2_ds5620_rest_decomp(
    data_dir: &Path,
    run_full: bool,
) -> Result<Ds5620RestDecompResult, String> {
    let raw = fs::read_to_string(data_dir.join("ds005620-propofol-full-cov.json"))
        .map_err(|e| format!("read ds005620-propofol-full-cov.json failed: {e}"))?;
    let root = parse_json(&raw)?;
    let subs = root.get("subjects")?.as_arr()?;
    let mut subjects = Vec::with_capacity(subs.len());

    for s in subs {
        let subject_id = s.get("subject_id")?.as_str()?.to_string();
        let aw = s.get("awake_ec")?;
        let pr = s.get("propofol_sedation")?;
        let ch = aw.get("channel_count")?.as_usize()?;

        let aw_u_full = unpack_corr_upper_tri(&aw.get("corr_ut")?.as_f64_vec()?, ch)?;
        let pr_u_full = unpack_corr_upper_tri(&pr.get("corr_ut")?.as_f64_vec()?, ch)?;
        let aw_c_full = unpack_corr_upper_tri(&aw.get("corr_car_ut")?.as_f64_vec()?, ch)?;
        let pr_c_full = unpack_corr_upper_tri(&pr.get("corr_car_ut")?.as_f64_vec()?, ch)?;

        let aw_u12 = extract_leading_submatrix(&aw_u_full, ch, 12);
        let pr_u12 = extract_leading_submatrix(&pr_u_full, ch, 12);
        let aw_c12 = extract_leading_submatrix(&aw_c_full, ch, 12);
        let pr_c12 = extract_leading_submatrix(&pr_c_full, ch, 12);

        let sp_au = spectral_rank_info(&aw_u12, 12);
        let sp_pu = spectral_rank_info(&pr_u12, 12);
        let sp_ac = spectral_rank_info(&aw_c12, 12);
        let sp_pc = spectral_rank_info(&pr_c12, 12);

        let (aw_bu, pr_bu, aw_bc, pr_bc, aw_pu_phi, pr_pu_phi, aw_pc_phi, pr_pc_phi) = if run_full {
            let (bu_a, _, _) = exact_b_int_12(&aw_u12)?;
            let (bu_p, _, _) = exact_b_int_12(&pr_u12)?;
            let (bc_a, _, _) = exact_b_int_12(&aw_c12)?;
            let (bc_p, _, _) = exact_b_int_12(&pr_c12)?;
            (
                Some(bu_a),
                Some(bu_p),
                Some(bc_a),
                Some(bc_p),
                Some(bu_a * sp_au.h_eig_norm),
                Some(bu_p * sp_pu.h_eig_norm),
                Some(bc_a * sp_ac.h_eig_norm),
                Some(bc_p * sp_pc.h_eig_norm),
            )
        } else {
            (None, None, None, None, None, None, None, None)
        };

        subjects.push(Ds5620RestDecompSubject {
            subject_id,
            awake_d_eff_uni: sp_au.d_eff,
            prop_d_eff_uni: sp_pu.d_eff,
            awake_d_eff_car: sp_ac.d_eff,
            prop_d_eff_car: sp_pc.d_eff,
            awake_b_int_uni: aw_bu,
            prop_b_int_uni: pr_bu,
            awake_b_int_car: aw_bc,
            prop_b_int_car: pr_bc,
            awake_phi_id_uni: aw_pu_phi,
            prop_phi_id_uni: pr_pu_phi,
            awake_phi_id_car: aw_pc_phi,
            prop_phi_id_car: pr_pc_phi,
        });
    }

    let d_eff_uni = paired_exact_stats(
        &subjects.iter().map(|s| s.awake_d_eff_uni).collect::<Vec<_>>(),
        &subjects.iter().map(|s| s.prop_d_eff_uni).collect::<Vec<_>>(),
        false,
    );
    let d_eff_car = paired_exact_stats(
        &subjects.iter().map(|s| s.awake_d_eff_car).collect::<Vec<_>>(),
        &subjects.iter().map(|s| s.prop_d_eff_car).collect::<Vec<_>>(),
        false,
    );
    let (b_int_uni, b_int_car, phi_id_uni, phi_id_car) = if run_full {
        (
            Some(paired_exact_stats(
                &subjects.iter().map(|s| s.awake_b_int_uni.unwrap()).collect::<Vec<_>>(),
                &subjects.iter().map(|s| s.prop_b_int_uni.unwrap()).collect::<Vec<_>>(),
                false,
            )),
            Some(paired_exact_stats(
                &subjects.iter().map(|s| s.awake_b_int_car.unwrap()).collect::<Vec<_>>(),
                &subjects.iter().map(|s| s.prop_b_int_car.unwrap()).collect::<Vec<_>>(),
                false,
            )),
            Some(paired_exact_stats(
                &subjects.iter().map(|s| s.awake_phi_id_uni.unwrap()).collect::<Vec<_>>(),
                &subjects.iter().map(|s| s.prop_phi_id_uni.unwrap()).collect::<Vec<_>>(),
                false,
            )),
            Some(paired_exact_stats(
                &subjects.iter().map(|s| s.awake_phi_id_car.unwrap()).collect::<Vec<_>>(),
                &subjects.iter().map(|s| s.prop_phi_id_car.unwrap()).collect::<Vec<_>>(),
                false,
            )),
        )
    } else {
        (None, None, None, None)
    };

    Ok(Ds5620RestDecompResult {
        subject_count: subjects.len(),
        subjects,
        d_eff_uni,
        d_eff_car,
        b_int_uni,
        b_int_car,
        phi_id_uni,
        phi_id_car,
    })
}

// =================================================================================================
// Cohort B Execution: Deterministic Bi-Exponential + SSP TMS Decay Removal on ds005620 (N = 12)
// =================================================================================================

struct TmsComp {
    snr_rms: f64,
    base_uv: Vec<f64>,
    resp_uv: Vec<f64>,
}

struct TmsSubjRaw {
    subject_id: String,
    awake: Vec<TmsComp>,
    prop: Vec<TmsComp>,
}

struct TmsDecaySubjectRow {
    subject_id: String,
    raw_awake_pci: f64,
    raw_prop_pci: f64,
    raw_max_early_uv: f64,
    proj_awake_pci: f64,
    proj_prop_pci: f64,
    proj_max_early_uv: f64,
    proj_n_comp_awake: usize,
    proj_n_comp_prop: usize,
    early_peak_reduction_pct: f64,
}

struct TmsSensitivityEntry {
    label: String,
    taus_ms: Vec<f64>,
    n_drop_all12: usize,
    stats_all12: ExactPairedStats,
    n_drop_clean10: usize,
    stats_clean10: ExactPairedStats,
    sub1067_early_uv: f64,
    sub1071_early_uv: f64,
}

struct OutOfBasisDecayStress {
    label: String,
    true_taus_ms: [f64; 2],
    projected_by_taus_ms: [f64; 2],
    pure_decay_rms_raw_uv: f64,
    pure_decay_rms_proj_uv: f64,
    pure_decay_energy_removal_fraction: f64,
    mixed_decay_energy_removal_fraction: f64,
    mixed_pci_before_proj: f64,
    mixed_pci_after_proj: f64,
    cortical_pci_abs_err: f64,
    cortical_pci_rel_err: f64,
}

struct SyntheticDecayControl {
    pure_cortical_pci_raw: f64,
    pure_cortical_pci_proj: f64,
    cortical_preservation_ratio: f64,
    cortical_preservation_in_two_sided_band: bool,
    pure_decay_rms_raw_uv: f64,
    pure_decay_rms_proj_uv: f64,
    pure_decay_removal_fraction: f64,
    mixed_decay_energy_removal_fraction: f64,
    mixed_pci_before_proj: f64,
    mixed_pci_after_proj: f64,
    projector_idempotence_err: f64,
    projector_symmetry_err: f64,
    projector_annihilation_err: f64,
    max_pythagorean_err: f64,
    out_of_basis_stress: Vec<OutOfBasisDecayStress>,
}

struct CohortBTmsDecayResult {
    subject_count: usize,
    subjects: Vec<TmsDecaySubjectRow>,
    raw_all12: ExactPairedStats,
    proj_primary_all12: ExactPairedStats,
    raw_clean10: ExactPairedStats,
    proj_primary_clean10: ExactPairedStats,
    sensitivity_grid: Option<Vec<TmsSensitivityEntry>>,
    synthetic_control: SyntheticDecayControl,
    bridge_pci_proj_vs_d_eff_car_r: f64,
    bridge_pci_proj_vs_d_eff_car_rho: f64,
    bridge_pci_proj_vs_phi_id_car_r: Option<f64>,
}

fn eval_tms_cond_pci(
    comps: &[TmsComp],
    proj: Option<&DecayProjector>,
    max_pyth_err: &mut f64,
) -> (f64, usize, f64) {
    let mut tot = 0.0_f64;
    let mut n_kept = 0_usize;
    let mut max_early = 0.0_f64;
    for c in comps {
        let (resp, snr) = match proj {
            Some(p) => {
                let pr = p.project(&c.resp_uv);
                let pe = p.pythagorean_err(&c.resp_uv, &pr).max(p.max_orthogonality_err(&pr));
                if pe > *max_pyth_err {
                    *max_pyth_err = pe;
                }
                let b_rms = rms_vec(&c.base_uv);
                let r_rms = rms_vec(&pr);
                let s = if b_rms > 1e-12 { r_rms / b_rms } else { 0.0 };
                (pr, s)
            }
            None => (c.resp_uv.clone(), c.snr_rms),
        };
        if let Some(&v0) = resp.first() {
            if v0.abs() > max_early {
                max_early = v0.abs();
            }
        }
        if snr >= PCI_MIN_SNR {
            tot += pci_st_component(&c.base_uv, &resp, PCI_K_ST, PCI_N_STEPS);
            n_kept += 1;
        }
    }
    (tot, n_kept, max_early)
}

fn run_synthetic_decay_control(proj: &DecayProjector, max_pyth_err: f64) -> SyntheticDecayControl {
    // 4 deterministic synthetic cortical damped-sinusoid modes at 125 Hz (8 ms step)
    let freqs = [10.5_f64, 17.0, 7.2, 23.5];
    let damp_ms = [135.0_f64, 110.0, 160.0, 90.0];
    let phases = [0.35_f64, 1.15, 2.05, 0.8];
    let amps = [14.0_f64, 10.5, 8.5, 6.5];

    let mut pure_cortical_raw = 0.0_f64;
    let mut pure_cortical_proj = 0.0_f64;
    let mut mixed_before = 0.0_f64;
    let mut mixed_after = 0.0_f64;
    let mut decay_energy_raw = 0.0_f64;
    let mut decay_energy_resid = 0.0_f64;

    for m in 0..4 {
        let base: Vec<f64> = (0..44)
            .map(|t| {
                let tf = (t as f64) * 0.008;
                0.7 * (2.0 * std::f64::consts::PI * (3.1 + m as f64) * tf + phases[m]).sin()
                    + 0.4 * (2.0 * std::f64::consts::PI * (11.7 + m as f64) * tf).cos()
            })
            .collect();
        let resp_cort: Vec<f64> = (0..36)
            .map(|t| {
                let dt_ms = (t as f64) * 8.0;
                let dt_s = dt_ms * 0.001;
                amps[m]
                    * (-dt_ms / damp_ms[m]).exp()
                    * (2.0 * std::f64::consts::PI * freqs[m] * dt_s + phases[m]).sin()
                    + 0.45
                        * amps[m]
                        * (-dt_ms / (0.8 * damp_ms[m])).exp()
                        * (2.0 * std::f64::consts::PI * (1.65 * freqs[m]) * dt_s + 0.5).cos()
            })
            .collect();
        let resp_cort_proj = proj.project(&resp_cort);
        pure_cortical_raw += pci_st_component(&base, &resp_cort, PCI_K_ST, PCI_N_STEPS);
        pure_cortical_proj += pci_st_component(&base, &resp_cort_proj, PCI_K_ST, PCI_N_STEPS);

        // Add large 400 uV bi-exponential TMS artifact on component 0, scaled on others
        let a1 = 360.0 / ((m + 1) as f64);
        let a2 = 120.0 / ((m + 1) as f64);
        let decay: Vec<f64> = (0..36)
            .map(|t| {
                let dt = (t as f64) * 8.0;
                a1 * (-dt / 8.0).exp() + a2 * (-dt / 25.0).exp()
            })
            .collect();
        let mixed: Vec<f64> = resp_cort
            .iter()
            .zip(decay.iter())
            .map(|(c, d)| c + d)
            .collect();
        let mixed_proj = proj.project(&mixed);
        mixed_before += pci_st_component(&base, &mixed, PCI_K_ST, PCI_N_STEPS);
        mixed_after += pci_st_component(&base, &mixed_proj, PCI_K_ST, PCI_N_STEPS);

        // Compare decay removal error: mixed_proj - resp_cort_proj == P_perp(decay) == 0
        for t in 0..36 {
            decay_energy_raw += decay[t] * decay[t];
            let rem = mixed_proj[t] - resp_cort_proj[t];
            decay_energy_resid += rem * rem;
        }
    }

    let pure_decay: Vec<f64> = (0..36)
        .map(|t| {
            let dt = (t as f64) * 8.0;
            350.0 * (-dt / 8.0).exp() + 120.0 * (-dt / 25.0).exp()
        })
        .collect();
    let pure_decay_proj = proj.project(&pure_decay);
    let raw_rms = rms_vec(&pure_decay);
    let proj_rms = rms_vec(&pure_decay_proj);

    // Out-of-basis synthetic decay stress tests: true decay constants (12, 35) ms and (5, 40) ms
    // projected by the FIXED (8, 25) ms projector (non-trivial misspecified decay model check).
    let oob_specs: [(&str, [f64; 2]); 2] = [
        ("oob_12_35ms_by_8_25ms", [12.0, 35.0]),
        ("oob_5_40ms_by_8_25ms", [5.0, 40.0]),
    ];
    let mut out_of_basis_stress = Vec::with_capacity(oob_specs.len());
    for (label, [tau1, tau2]) in oob_specs {
        let pd: Vec<f64> = (0..36)
            .map(|t| {
                let dt = (t as f64) * 8.0;
                350.0 * (-dt / tau1).exp() + 120.0 * (-dt / tau2).exp()
            })
            .collect();
        let pd_proj = proj.project(&pd);
        let pd_raw_rms = rms_vec(&pd);
        let pd_proj_rms = rms_vec(&pd_proj);
        let pd_raw_e: f64 = pd.iter().map(|v| v * v).sum();
        let pd_proj_e: f64 = pd_proj.iter().map(|v| v * v).sum();

        let mut oob_mix_before = 0.0_f64;
        let mut oob_mix_after = 0.0_f64;
        let mut oob_dec_raw_e = 0.0_f64;
        let mut oob_dec_res_e = 0.0_f64;
        for m in 0..4 {
            let base: Vec<f64> = (0..44)
                .map(|t| {
                    let tf = (t as f64) * 0.008;
                    0.7 * (2.0 * std::f64::consts::PI * (3.1 + m as f64) * tf + phases[m]).sin()
                        + 0.4 * (2.0 * std::f64::consts::PI * (11.7 + m as f64) * tf).cos()
                })
                .collect();
            let resp_cort: Vec<f64> = (0..36)
                .map(|t| {
                    let dt_ms = (t as f64) * 8.0;
                    let dt_s = dt_ms * 0.001;
                    amps[m]
                        * (-dt_ms / damp_ms[m]).exp()
                        * (2.0 * std::f64::consts::PI * freqs[m] * dt_s + phases[m]).sin()
                        + 0.45
                            * amps[m]
                            * (-dt_ms / (0.8 * damp_ms[m])).exp()
                            * (2.0 * std::f64::consts::PI * (1.65 * freqs[m]) * dt_s + 0.5).cos()
                })
                .collect();
            let resp_cort_proj = proj.project(&resp_cort);
            let a1 = 360.0 / ((m + 1) as f64);
            let a2 = 120.0 / ((m + 1) as f64);
            let dec: Vec<f64> = (0..36)
                .map(|t| {
                    let dt = (t as f64) * 8.0;
                    a1 * (-dt / tau1).exp() + a2 * (-dt / tau2).exp()
                })
                .collect();
            let mix: Vec<f64> = resp_cort.iter().zip(dec.iter()).map(|(c, d)| c + d).collect();
            let mix_proj = proj.project(&mix);
            oob_mix_before += pci_st_component(&base, &mix, PCI_K_ST, PCI_N_STEPS);
            oob_mix_after += pci_st_component(&base, &mix_proj, PCI_K_ST, PCI_N_STEPS);
            for t in 0..36 {
                oob_dec_raw_e += dec[t] * dec[t];
                let rem = mix_proj[t] - resp_cort_proj[t];
                oob_dec_res_e += rem * rem;
            }
        }
        let abs_err = (oob_mix_after - pure_cortical_raw).abs();
        let rel_err = if pure_cortical_raw > 1e-12 {
            abs_err / pure_cortical_raw
        } else {
            0.0
        };
        out_of_basis_stress.push(OutOfBasisDecayStress {
            label: label.to_string(),
            true_taus_ms: [tau1, tau2],
            projected_by_taus_ms: [8.0, 25.0],
            pure_decay_rms_raw_uv: pd_raw_rms,
            pure_decay_rms_proj_uv: pd_proj_rms,
            pure_decay_energy_removal_fraction: if pd_raw_e > 1e-12 {
                1.0 - pd_proj_e / pd_raw_e
            } else {
                1.0
            },
            mixed_decay_energy_removal_fraction: if oob_dec_raw_e > 1e-12 {
                1.0 - oob_dec_res_e / oob_dec_raw_e
            } else {
                1.0
            },
            mixed_pci_before_proj: oob_mix_before,
            mixed_pci_after_proj: oob_mix_after,
            cortical_pci_abs_err: abs_err,
            cortical_pci_rel_err: rel_err,
        });
    }

    let preservation_ratio = if pure_cortical_raw > 1e-12 {
        pure_cortical_proj / pure_cortical_raw
    } else {
        0.0
    };

    SyntheticDecayControl {
        pure_cortical_pci_raw: pure_cortical_raw,
        pure_cortical_pci_proj: pure_cortical_proj,
        cortical_preservation_ratio: preservation_ratio,
        cortical_preservation_in_two_sided_band: preservation_ratio > 0.85
            && preservation_ratio < 1.25,
        pure_decay_rms_raw_uv: raw_rms,
        pure_decay_rms_proj_uv: proj_rms,
        pure_decay_removal_fraction: if raw_rms > 1e-12 {
            1.0 - proj_rms / raw_rms
        } else {
            1.0
        },
        mixed_decay_energy_removal_fraction: if decay_energy_raw > 1e-12 {
            1.0 - decay_energy_resid / decay_energy_raw
        } else {
            1.0
        },
        mixed_pci_before_proj: mixed_before,
        mixed_pci_after_proj: mixed_after,
        projector_idempotence_err: proj.idempotence_err,
        projector_symmetry_err: proj.symmetry_err,
        projector_annihilation_err: proj.annihilation_err,
        max_pythagorean_err: max_pyth_err,
        out_of_basis_stress,
    }
}

fn run_cohort_b_tms_decay(
    data_dir: &Path,
    rest_decomp: &Ds5620RestDecompResult,
    run_full: bool,
) -> Result<CohortBTmsDecayResult, String> {
    let raw = fs::read_to_string(data_dir.join("ds005620-tms-pci.json"))
        .map_err(|e| format!("read ds005620-tms-pci.json failed: {e}"))?;
    let root = parse_json(&raw)?;
    let subs_arr = root.get("subjects")?.as_arr()?;

    let parse_cond = |cond: &JsonVal| -> Result<Vec<TmsComp>, String> {
        let arr = cond.get("components")?.as_arr()?;
        let mut out = Vec::with_capacity(arr.len());
        for c in arr {
            out.push(TmsComp {
                snr_rms: c.get("snr_rms")?.as_f64()?,
                base_uv: c.get("base_uv")?.as_f64_vec()?,
                resp_uv: c.get("resp_uv")?.as_f64_vec()?,
            });
        }
        Ok(out)
    };

    let mut raw_subs = Vec::with_capacity(subs_arr.len());
    for s in subs_arr {
        raw_subs.push(TmsSubjRaw {
            subject_id: s.get("subject_id")?.as_str()?.to_string(),
            awake: parse_cond(s.get("awake_tms")?)?,
            prop: parse_cond(s.get("propofol_tms")?)?,
        });
    }

    // Primary pre-specified condition-blind bi-exponential projector: tau1 = 8 ms, tau2 = 25 ms
    let primary_proj = DecayProjector::new(36, 8.0, &[8.0, 25.0])?;
    let mut max_pyth_err = 0.0_f64;

    let mut rows = Vec::with_capacity(raw_subs.len());
    let mut raw_a = Vec::new();
    let mut raw_p = Vec::new();
    let mut prj_a = Vec::new();
    let mut prj_p = Vec::new();
    let mut raw_a10 = Vec::new();
    let mut raw_p10 = Vec::new();
    let mut prj_a10 = Vec::new();
    let mut prj_p10 = Vec::new();

    for s in &raw_subs {
        let (ra, _, r_pk_a) = eval_tms_cond_pci(&s.awake, None, &mut max_pyth_err);
        let (rp, _, r_pk_p) = eval_tms_cond_pci(&s.prop, None, &mut max_pyth_err);
        let (pa, na, p_pk_a) = eval_tms_cond_pci(&s.awake, Some(&primary_proj), &mut max_pyth_err);
        let (pp, np, p_pk_p) = eval_tms_cond_pci(&s.prop, Some(&primary_proj), &mut max_pyth_err);
        let raw_pk = r_pk_a.max(r_pk_p);
        let prj_pk = p_pk_a.max(p_pk_p);
        let red_pct = if raw_pk > 1e-12 {
            100.0 * (1.0 - prj_pk / raw_pk)
        } else {
            0.0
        };
        raw_a.push(ra);
        raw_p.push(rp);
        prj_a.push(pa);
        prj_p.push(pp);
        if s.subject_id != "sub-1067" && s.subject_id != "sub-1071" {
            raw_a10.push(ra);
            raw_p10.push(rp);
            prj_a10.push(pa);
            prj_p10.push(pp);
        }
        rows.push(TmsDecaySubjectRow {
            subject_id: s.subject_id.clone(),
            raw_awake_pci: ra,
            raw_prop_pci: rp,
            raw_max_early_uv: raw_pk,
            proj_awake_pci: pa,
            proj_prop_pci: pp,
            proj_max_early_uv: prj_pk,
            proj_n_comp_awake: na,
            proj_n_comp_prop: np,
            early_peak_reduction_pct: red_pct,
        });
    }

    let raw_all12 = paired_exact_stats(&raw_a, &raw_p, run_full);
    let proj_primary_all12 = paired_exact_stats(&prj_a, &prj_p, run_full);
    let raw_clean10 = paired_exact_stats(&raw_a10, &raw_p10, run_full);
    let proj_primary_clean10 = paired_exact_stats(&prj_a10, &prj_p10, run_full);

    let sensitivity_grid = if run_full {
        let specs: [(&str, &[f64]); 4] = [
            ("biexp_5_20ms", &[5.0, 20.0]),
            ("biexp_8_25ms_primary", &[8.0, 25.0]),
            ("biexp_10_35ms", &[10.0, 35.0]),
            ("triexp_5_15_40ms", &[5.0, 15.0, 40.0]),
        ];
        let mut grid = Vec::with_capacity(specs.len());
        for (label, taus) in specs {
            let proj = DecayProjector::new(36, 8.0, taus)?;
            let mut va = Vec::new();
            let mut vp = Vec::new();
            let mut va10 = Vec::new();
            let mut vp10 = Vec::new();
            let mut pk67 = 0.0_f64;
            let mut pk71 = 0.0_f64;
            for s in &raw_subs {
                let (pa, _, pka) = eval_tms_cond_pci(&s.awake, Some(&proj), &mut max_pyth_err);
                let (pp, _, pkp) = eval_tms_cond_pci(&s.prop, Some(&proj), &mut max_pyth_err);
                va.push(pa);
                vp.push(pp);
                if s.subject_id == "sub-1067" {
                    pk67 = pka.max(pkp);
                } else if s.subject_id == "sub-1071" {
                    pk71 = pka.max(pkp);
                } else {
                    va10.push(pa);
                    vp10.push(pp);
                }
            }
            let st12 = paired_exact_stats(&va, &vp, true);
            let st10 = paired_exact_stats(&va10, &vp10, true);
            grid.push(TmsSensitivityEntry {
                label: label.to_string(),
                taus_ms: taus.to_vec(),
                n_drop_all12: st12.n_negative,
                stats_all12: st12,
                n_drop_clean10: st10.n_negative,
                stats_clean10: st10,
                sub1067_early_uv: pk67,
                sub1071_early_uv: pk71,
            });
        }
        Some(grid)
    } else {
        None
    };

    let synthetic_control = run_synthetic_decay_control(&primary_proj, max_pyth_err);

    // Subject-matched bridge (N = 12) between decay-projected delta PCI_st and resting delta D_eff / Phi_ID
    let rest_map: HashMap<&str, &Ds5620RestDecompSubject> = rest_decomp
        .subjects
        .iter()
        .map(|s| (s.subject_id.as_str(), s))
        .collect();
    let mut dpci = Vec::new();
    let mut ddeff = Vec::new();
    let mut dphi = Vec::new();
    for r in &rows {
        if let Some(rs) = rest_map.get(r.subject_id.as_str()) {
            dpci.push(r.proj_prop_pci - r.proj_awake_pci);
            ddeff.push(rs.prop_d_eff_car - rs.awake_d_eff_car);
            if let (Some(a), Some(p)) = (rs.awake_phi_id_car, rs.prop_phi_id_car) {
                dphi.push(p - a);
            }
        }
    }
    let bridge_r = pearson_corr(&dpci, &ddeff);
    let bridge_rho = spearman_corr(&dpci, &ddeff);
    let bridge_phi = if dphi.len() == dpci.len() && !dphi.is_empty() {
        Some(pearson_corr(&dpci, &dphi))
    } else {
        None
    };

    Ok(CohortBTmsDecayResult {
        subject_count: rows.len(),
        subjects: rows,
        raw_all12,
        proj_primary_all12,
        raw_clean10,
        proj_primary_clean10,
        sensitivity_grid,
        synthetic_control,
        bridge_pci_proj_vs_d_eff_car_r: bridge_r,
        bridge_pci_proj_vs_d_eff_car_rho: bridge_rho,
        bridge_pci_proj_vs_phi_id_car_r: bridge_phi,
    })
}

// =================================================================================================
// Cohort C Execution: ds003751 DENS + ds002721 Standardized OLS & Zero-Overlap Cross-Lab Meta-Analysis
// =================================================================================================

#[derive(Clone)]
struct AffectiveSubjSlopes {
    subject_id: String,
    fdt_complete: bool,
    trial_count: usize,
    valid_2x2: bool,
    bv_faa: f64,
    ba_faa: f64,
    bv_ft_bg: f64,
    ba_ft_bg: f64,
    bv_even_alpha: f64,
    ba_even_alpha: f64,
    bv_even_bg: f64,
    ba_even_bg: f64,
    bv_delta: f64,
    ba_delta: f64,
    bv_theta: f64,
    ba_theta: f64,
    // Optional EMG & 2x2 valence contrasts (present on ds003751)
    bv_emg1: Option<f64>,
    ba_emg1: Option<f64>,
    bv_emg2: Option<f64>,
    ba_emg2: Option<f64>,
    dv_2x2_faa: Option<f64>,
    da_2x2_even_alpha: Option<f64>,
    dv_2x2_ft_bg: Option<f64>,
}

struct AffectiveTierSummary {
    tier_label: String,
    subject_count: usize,
    total_trials: usize,
    bv_faa: ExactPairedStats,
    ba_faa: ExactPairedStats,
    bv_ft_bg: ExactPairedStats,
    ba_ft_bg: ExactPairedStats,
    bv_even_alpha: ExactPairedStats,
    ba_even_alpha: ExactPairedStats,
    bv_even_bg: ExactPairedStats,
    ba_even_bg: ExactPairedStats,
    bv_delta: ExactPairedStats,
    ba_delta: ExactPairedStats,
    bv_theta: ExactPairedStats,
    ba_theta: ExactPairedStats,
    fdr_rows: Vec<(String, f64, f64, f64, f64)>,
}

fn summarize_affective_tier(
    label: &str,
    subs: &[AffectiveSubjSlopes],
    run_perm: bool,
) -> AffectiveTierSummary {
    let one = |f: fn(&AffectiveSubjSlopes) -> f64| -> ExactPairedStats {
        let xs: Vec<f64> = subs.iter().map(f).collect();
        one_sample_exact_stats(&xs, 0.0, mean_vec(&xs), run_perm)
    };
    let bv_faa = one(|s| s.bv_faa);
    let ba_faa = one(|s| s.ba_faa);
    let bv_ft_bg = one(|s| s.bv_ft_bg);
    let ba_ft_bg = one(|s| s.ba_ft_bg);
    let bv_even_alpha = one(|s| s.bv_even_alpha);
    let ba_even_alpha = one(|s| s.ba_even_alpha);
    let bv_even_bg = one(|s| s.bv_even_bg);
    let ba_even_bg = one(|s| s.ba_even_bg);
    let bv_delta = one(|s| s.bv_delta);
    let ba_delta = one(|s| s.ba_delta);
    let bv_theta = one(|s| s.bv_theta);
    let ba_theta = one(|s| s.ba_theta);

    let items: [(&str, f64); 12] = [
        ("bv_faa", bv_faa.p_wilcoxon_dp_two_sided),
        ("ba_faa", ba_faa.p_wilcoxon_dp_two_sided),
        ("bv_ft_bg", bv_ft_bg.p_wilcoxon_dp_two_sided),
        ("ba_ft_bg", ba_ft_bg.p_wilcoxon_dp_two_sided),
        ("bv_even_alpha", bv_even_alpha.p_wilcoxon_dp_two_sided),
        ("ba_even_alpha", ba_even_alpha.p_wilcoxon_dp_two_sided),
        ("bv_even_bg", bv_even_bg.p_wilcoxon_dp_two_sided),
        ("ba_even_bg", ba_even_bg.p_wilcoxon_dp_two_sided),
        ("bv_delta", bv_delta.p_wilcoxon_dp_two_sided),
        ("ba_delta", ba_delta.p_wilcoxon_dp_two_sided),
        ("bv_theta", bv_theta.p_wilcoxon_dp_two_sided),
        ("ba_theta", ba_theta.p_wilcoxon_dp_two_sided),
    ];
    let ps: Vec<f64> = items.iter().map(|&(_, p)| p).collect();
    let qs = benjamini_hochberg_fdr(&ps);
    let hs = holm_bonferroni(&ps);
    let bs = bonferroni(&ps);
    let fdr_rows = items
        .iter()
        .enumerate()
        .map(|(i, &(name, p))| (name.to_string(), p, qs[i], hs[i], bs[i]))
        .collect();

    AffectiveTierSummary {
        tier_label: label.to_string(),
        subject_count: subs.len(),
        total_trials: subs.iter().map(|s| s.trial_count).sum(),
        bv_faa,
        ba_faa,
        bv_ft_bg,
        ba_ft_bg,
        bv_even_alpha,
        ba_even_alpha,
        bv_even_bg,
        ba_even_bg,
        bv_delta,
        ba_delta,
        bv_theta,
        ba_theta,
        fdr_rows,
    }
}

fn load_ds2721_standardized_ols(data_dir: &Path) -> Result<Vec<AffectiveSubjSlopes>, String> {
    let raw = fs::read_to_string(data_dir.join("ds002721-affective-full.json"))
        .map_err(|e| format!("read ds002721-affective-full.json failed: {e}"))?;
    let root = parse_json(&raw)?;
    let subs = root.get("subjects")?.as_arr()?;
    let mut out = Vec::with_capacity(subs.len());

    // trial_columns:
    // 0:run_num, 1:onset_sec, 2:pleasant, 3:energetic, ..., 10:ln_alpha_f3, 11:ln_alpha_f4,
    // 12:ln_bg_left_f7t3, 13:ln_bg_right_f8t4, 14:ln_delta_ft6, 15:ln_theta_ft6
    for s in subs {
        let subject_id = s.get("subject_id")?.as_str()?.to_string();
        let valid_2x2 = s.get("valid_2x2")?.as_bool()?;
        let trials = s.get("trials")?.as_arr()?;
        let mut v_raw = Vec::with_capacity(trials.len());
        let mut a_raw = Vec::with_capacity(trials.len());
        let mut faa = Vec::with_capacity(trials.len());
        let mut ft_bg = Vec::with_capacity(trials.len());
        let mut e_alpha = Vec::with_capacity(trials.len());
        let mut e_bg = Vec::with_capacity(trials.len());
        let mut delta = Vec::with_capacity(trials.len());
        let mut theta = Vec::with_capacity(trials.len());
        for tr in trials {
            let row = tr.as_f64_vec()?;
            v_raw.push(row[2]);
            a_raw.push(row[3]);
            let lf3 = row[10];
            let lf4 = row[11];
            let lgl = row[12];
            let lgr = row[13];
            faa.push(lf4 - lf3);
            ft_bg.push(lgr - lgl);
            e_alpha.push(0.5 * (lf4 + lf3));
            e_bg.push(0.5 * (lgr + lgl));
            delta.push(row[14]);
            theta.push(row[15]);
        }
        let zv = zscore_vec(&v_raw)?;
        let za = zscore_vec(&a_raw)?;
        let (_, bv_faa, ba_faa) = bivariate_ols(&zv, &za, &faa)?;
        let (_, bv_ft_bg, ba_ft_bg) = bivariate_ols(&zv, &za, &ft_bg)?;
        let (_, bv_even_alpha, ba_even_alpha) = bivariate_ols(&zv, &za, &e_alpha)?;
        let (_, bv_even_bg, ba_even_bg) = bivariate_ols(&zv, &za, &e_bg)?;
        let (_, bv_delta, ba_delta) = bivariate_ols(&zv, &za, &delta)?;
        let (_, bv_theta, ba_theta) = bivariate_ols(&zv, &za, &theta)?;

        out.push(AffectiveSubjSlopes {
            subject_id,
            fdt_complete: true,
            trial_count: trials.len(),
            valid_2x2,
            bv_faa,
            ba_faa,
            bv_ft_bg,
            ba_ft_bg,
            bv_even_alpha,
            ba_even_alpha,
            bv_even_bg,
            ba_even_bg,
            bv_delta,
            ba_delta,
            bv_theta,
            ba_theta,
            bv_emg1: None,
            ba_emg1: None,
            bv_emg2: None,
            ba_emg2: None,
            dv_2x2_faa: None,
            da_2x2_even_alpha: None,
            dv_2x2_ft_bg: None,
        });
    }
    Ok(out)
}

struct CohortCDensAndMetaResult {
    ds3751_doi: String,
    ds3751_total_audited: usize,
    ds3751_exclusions: usize,
    ds3751_stem_match_total: usize,
    ds3751_stem_pairs_total: usize,
    ds3751_max_cz_rms_uv: f64,
    ds3751_raw_total_trials: usize,
    ds3751_clean_scalp_total_trials: usize,
    ds3751_clean_emg1_total_trials: usize,
    ds3751_clean_emg2_total_trials: usize,
    ds3751_rejected_scalp_trials: usize,
    ds3751_rejected_emg1_trials: usize,
    ds3751_rejected_emg2_trials: usize,
    ds3751_df1_subject_count: usize,
    ds3751_collinear_ols_skipped: Vec<String>,
    ds3751_valid_2x2_count: usize,
    // PRIMARY artifact-cleaned ds003751 tiers (all-OLS N=18, >=6 N=13, complete N=9, truncated N=9)
    ds3751_tier_all_ols: AffectiveTierSummary,
    ds3751_tier_ge6: AffectiveTierSummary,
    ds3751_tier_complete: AffectiveTierSummary,
    ds3751_tier_truncated: AffectiveTierSummary,
    // Raw uncleaned ds003751 sensitivity (transparent before/after artifact gate comparison)
    ds3751_tier_raw_uncleaned_all_ols: AffectiveTierSummary,
    ds3751_tier_raw_uncleaned_complete: AffectiveTierSummary,
    // PRIMARY artifact-cleaned peripheral EMG confound regressions (independent EMG gate)
    ds3751_emg1_bv: ExactPairedStats,
    ds3751_emg1_ba: ExactPairedStats,
    ds3751_emg2_bv: ExactPairedStats,
    ds3751_emg2_ba: ExactPairedStats,
    // Raw uncleaned peripheral EMG sensitivity
    ds3751_emg1_bv_raw: ExactPairedStats,
    ds3751_emg2_bv_raw: ExactPairedStats,
    ds3751_q2x2_dv_faa: ExactPairedStats,
    ds3751_q2x2_da_even_alpha: ExactPairedStats,
    ds3751_q2x2_dv_ft_bg: ExactPairedStats,
    ds2721_standardized: AffectiveTierSummary,
    overlap_count: usize,
    // PRIMARY artifact-cleaned cross-lab meta-analysis (N=49 all-OLS + N=40 complete-file + truncated)
    meta_primary_all_ols: Vec<MetaRow>,
    meta_primary_complete: Vec<MetaRow>,
    meta_sensitivity_ge6: Option<Vec<MetaRow>>,
    meta_sensitivity_truncated: Option<Vec<MetaRow>>,
    // Raw uncleaned cross-lab meta-analysis sensitivity (before rejecting sub-mit108 tr4)
    meta_raw_uncleaned_all_ols: Option<Vec<MetaRow>>,
    meta_raw_uncleaned_complete: Option<Vec<MetaRow>>,
}

fn build_meta_table(
    ds2721: &AffectiveTierSummary,
    ds3751: &AffectiveTierSummary,
) -> Vec<MetaRow> {
    let mut rows = vec![
        meta_two_labs("bv_faa", &ds2721.bv_faa, &ds3751.bv_faa),
        meta_two_labs("ba_faa", &ds2721.ba_faa, &ds3751.ba_faa),
        meta_two_labs("bv_ft_bg", &ds2721.bv_ft_bg, &ds3751.bv_ft_bg),
        meta_two_labs("ba_ft_bg", &ds2721.ba_ft_bg, &ds3751.ba_ft_bg),
        meta_two_labs("bv_even_alpha", &ds2721.bv_even_alpha, &ds3751.bv_even_alpha),
        meta_two_labs("ba_even_alpha", &ds2721.ba_even_alpha, &ds3751.ba_even_alpha),
        meta_two_labs("bv_even_bg", &ds2721.bv_even_bg, &ds3751.bv_even_bg),
        meta_two_labs("ba_even_bg", &ds2721.ba_even_bg, &ds3751.ba_even_bg),
        meta_two_labs("bv_delta", &ds2721.bv_delta, &ds3751.bv_delta),
        meta_two_labs("ba_delta", &ds2721.ba_delta, &ds3751.ba_delta),
        meta_two_labs("bv_theta", &ds2721.bv_theta, &ds3751.bv_theta),
        meta_two_labs("ba_theta", &ds2721.ba_theta, &ds3751.ba_theta),
    ];
    apply_meta_fdr(&mut rows);
    rows
}

fn extract_dens_slopes(
    subs: &[JsonVal],
    apply_artifact_gate: bool,
) -> Result<(Vec<AffectiveSubjSlopes>, Vec<String>, f64), String> {
    let mut dens_subs = Vec::with_capacity(subs.len());
    let mut skipped_collinear = Vec::new();
    let mut max_cz_rms = 0.0_f64;

    // trial_columns:
    // 0:trial_idx, 1:onset_sec, 2:valence, 3:arousal, 4:dominance, 5:liking,
    // 6:ln_alpha_f3, 7:ln_alpha_f4, 8:ln_bg_left_f7t7, 9:ln_bg_right_f8t8,
    // 10:ln_delta_ft6, 11:ln_theta_ft6, 12:ln_emg_gamma_1, 13:ln_emg_gamma_2
    for s in subs {
        let subject_id = s.get("subject_id")?.as_str()?.to_string();
        let fdt_complete = s.get("fdt_complete")?.as_bool()?;
        let cz_rms = s.get("baseline")?.get("cz_ref_rms_uv")?.as_f64()?;
        if cz_rms > max_cz_rms {
            max_cz_rms = cz_rms;
        }
        let trials = s.get("trials")?.as_arr()?;
        let trial_qc = s.get("trial_qc")?.as_arr()?;
        if trials.len() != trial_qc.len() {
            return Err(format!(
                "trial_qc length mismatch for {subject_id}: {} vs {}",
                trials.len(),
                trial_qc.len()
            ));
        }

        let mut v_scalp = Vec::with_capacity(trials.len());
        let mut a_scalp = Vec::with_capacity(trials.len());
        let mut faa = Vec::with_capacity(trials.len());
        let mut ft_bg = Vec::with_capacity(trials.len());
        let mut e_alpha = Vec::with_capacity(trials.len());
        let mut e_bg = Vec::with_capacity(trials.len());
        let mut delta = Vec::with_capacity(trials.len());
        let mut theta = Vec::with_capacity(trials.len());

        let mut v_e1 = Vec::with_capacity(trials.len());
        let mut a_e1 = Vec::with_capacity(trials.len());
        let mut emg1 = Vec::with_capacity(trials.len());

        let mut v_e2 = Vec::with_capacity(trials.len());
        let mut a_e2 = Vec::with_capacity(trials.len());
        let mut emg2 = Vec::with_capacity(trials.len());

        for (tr, qc) in trials.iter().zip(trial_qc.iter()) {
            let row = tr.as_f64_vec()?;
            let scalp_rej = apply_artifact_gate && qc.get("scalp_artifact_rejected")?.as_bool()?;
            let e1_rej = apply_artifact_gate && qc.get("emg1_artifact_rejected")?.as_bool()?;
            let e2_rej = apply_artifact_gate && qc.get("emg2_artifact_rejected")?.as_bool()?;

            if !scalp_rej {
                v_scalp.push(row[2]);
                a_scalp.push(row[3]);
                let lf3 = row[6];
                let lf4 = row[7];
                let lgl = row[8];
                let lgr = row[9];
                faa.push(lf4 - lf3);
                ft_bg.push(lgr - lgl);
                e_alpha.push(0.5 * (lf4 + lf3));
                e_bg.push(0.5 * (lgr + lgl));
                delta.push(row[10]);
                theta.push(row[11]);
            }
            if !e1_rej {
                v_e1.push(row[2]);
                a_e1.push(row[3]);
                emg1.push(row[12]);
            }
            if !e2_rej {
                v_e2.push(row[2]);
                a_e2.push(row[3]);
                emg2.push(row[13]);
            }
        }

        if v_scalp.len() < 4 {
            skipped_collinear.push(subject_id);
            continue;
        }

        let zv = zscore_vec(&v_scalp)?;
        let za = zscore_vec(&a_scalp)?;
        let ols_faa = bivariate_ols(&zv, &za, &faa);
        let (_, bv_faa, ba_faa) = match ols_faa {
            Ok(res) => res,
            Err(_) => {
                skipped_collinear.push(subject_id);
                continue;
            }
        };
        let (_, bv_ft_bg, ba_ft_bg) = bivariate_ols(&zv, &za, &ft_bg)?;
        let (_, bv_even_alpha, ba_even_alpha) = bivariate_ols(&zv, &za, &e_alpha)?;
        let (_, bv_even_bg, ba_even_bg) = bivariate_ols(&zv, &za, &e_bg)?;
        let (_, bv_delta, ba_delta) = bivariate_ols(&zv, &za, &delta)?;
        let (_, bv_theta, ba_theta) = bivariate_ols(&zv, &za, &theta)?;

        let (bv_emg1, ba_emg1) = if v_e1.len() >= 4 {
            match (zscore_vec(&v_e1), zscore_vec(&a_e1)) {
                (Ok(z1v), Ok(z1a)) => match bivariate_ols(&z1v, &z1a, &emg1) {
                    Ok((_, bv, ba)) => (Some(bv), Some(ba)),
                    Err(_) => (None, None),
                },
                _ => (None, None),
            }
        } else {
            (None, None)
        };
        let (bv_emg2, ba_emg2) = if v_e2.len() >= 4 {
            match (zscore_vec(&v_e2), zscore_vec(&a_e2)) {
                (Ok(z2v), Ok(z2a)) => match bivariate_ols(&z2v, &z2a, &emg2) {
                    Ok((_, bv, ba)) => (Some(bv), Some(ba)),
                    Err(_) => (None, None),
                },
                _ => (None, None),
            }
        } else {
            (None, None)
        };

        // Balanced 2x2 around within-subject medians (on active scalp trials)
        let mut vs = v_scalp.clone();
        let mut ars = a_scalp.clone();
        vs.sort_by(|x, y| x.total_cmp(y));
        ars.sort_by(|x, y| x.total_cmp(y));
        let med_v = vs[vs.len() / 2];
        let med_a = ars[ars.len() / 2];
        let mut c_faa: [Vec<f64>; 4] = [Vec::new(), Vec::new(), Vec::new(), Vec::new()];
        let mut c_ea: [Vec<f64>; 4] = [Vec::new(), Vec::new(), Vec::new(), Vec::new()];
        let mut c_ft: [Vec<f64>; 4] = [Vec::new(), Vec::new(), Vec::new(), Vec::new()];
        for i in 0..v_scalp.len() {
            let cell = match (v_scalp[i] >= med_v, a_scalp[i] >= med_a) {
                (true, true) => 0,
                (true, false) => 1,
                (false, true) => 2,
                (false, false) => 3,
            };
            c_faa[cell].push(faa[i]);
            c_ea[cell].push(e_alpha[i]);
            c_ft[cell].push(ft_bg[i]);
        }
        let has4 = !c_faa[0].is_empty()
            && !c_faa[1].is_empty()
            && !c_faa[2].is_empty()
            && !c_faa[3].is_empty();
        let (dv_2x2_faa, da_2x2_even_alpha, dv_2x2_ft_bg) = if has4 {
            let dv_f = 0.5
                * ((mean_vec(&c_faa[0]) + mean_vec(&c_faa[1]))
                    - (mean_vec(&c_faa[2]) + mean_vec(&c_faa[3])));
            let da_e = 0.5
                * ((mean_vec(&c_ea[0]) + mean_vec(&c_ea[2]))
                    - (mean_vec(&c_ea[1]) + mean_vec(&c_ea[3])));
            let dv_bg = 0.5
                * ((mean_vec(&c_ft[0]) + mean_vec(&c_ft[1]))
                    - (mean_vec(&c_ft[2]) + mean_vec(&c_ft[3])));
            (Some(dv_f), Some(da_e), Some(dv_bg))
        } else {
            (None, None, None)
        };

        dens_subs.push(AffectiveSubjSlopes {
            subject_id,
            fdt_complete,
            trial_count: v_scalp.len(),
            valid_2x2: has4,
            bv_faa,
            ba_faa,
            bv_ft_bg,
            ba_ft_bg,
            bv_even_alpha,
            ba_even_alpha,
            bv_even_bg,
            ba_even_bg,
            bv_delta,
            ba_delta,
            bv_theta,
            ba_theta,
            bv_emg1,
            ba_emg1,
            bv_emg2,
            ba_emg2,
            dv_2x2_faa,
            da_2x2_even_alpha,
            dv_2x2_ft_bg,
        });
    }

    Ok((dens_subs, skipped_collinear, max_cz_rms))
}

fn run_cohort_c_dens_and_meta(
    data_dir: &Path,
    run_full: bool,
) -> Result<CohortCDensAndMetaResult, String> {
    let ds2721_subs = load_ds2721_standardized_ols(data_dir)?;
    let ds2721_summary = summarize_affective_tier("ds002721_all_31", &ds2721_subs, false);

    let raw = fs::read_to_string(data_dir.join("ds003751-dens-affective.json"))
        .map_err(|e| format!("read ds003751-dens-affective.json failed: {e}"))?;
    let root = parse_json(&raw)?;
    let ds3751_doi = root.get("doi")?.as_str()?.to_string();
    let ds3751_total_audited = root.get("total_s3_subjects_audited")?.as_usize()?;
    let ds3751_exclusions = root.get("exclusions")?.as_arr()?.len();
    let ds3751_stem_match_total = root.get("stem_match_total")?.as_usize()?;
    let ds3751_stem_pairs_total = root.get("stem_pairs_total")?.as_usize()?;
    let ds3751_raw_total_trials = root.get("raw_total_trials")?.as_usize()?;
    let ds3751_clean_scalp_total_trials = root.get("clean_scalp_total_trials")?.as_usize()?;
    let ds3751_clean_emg1_total_trials = root.get("clean_emg1_total_trials")?.as_usize()?;
    let ds3751_clean_emg2_total_trials = root.get("clean_emg2_total_trials")?.as_usize()?;
    let subs = root.get("subjects")?.as_arr()?;

    // Primary artifact-cleaned slopes vs raw uncleaned sensitivity slopes
    let (dens_clean, skipped_collinear, max_cz_rms) = extract_dens_slopes(subs, true)?;
    let (dens_raw, _, _) = extract_dens_slopes(subs, false)?;

    // Verify exact zero subject overlap between ds002721 (Univ. of Reading) and ds003751 (IIIT Allahabad)
    let mut overlap_count = 0_usize;
    for s1 in &ds2721_subs {
        if dens_clean.iter().any(|s2| s2.subject_id == s1.subject_id) {
            overlap_count += 1;
        }
    }

    let ge6_subs: Vec<AffectiveSubjSlopes> = dens_clean
        .iter()
        .filter(|s| s.trial_count >= 6)
        .cloned()
        .collect();
    let complete_subs: Vec<AffectiveSubjSlopes> = dens_clean
        .iter()
        .filter(|s| s.fdt_complete)
        .cloned()
        .collect();
    let truncated_subs: Vec<AffectiveSubjSlopes> = dens_clean
        .iter()
        .filter(|s| !s.fdt_complete)
        .cloned()
        .collect();
    let raw_complete_subs: Vec<AffectiveSubjSlopes> = dens_raw
        .iter()
        .filter(|s| s.fdt_complete)
        .cloned()
        .collect();
    let ds3751_df1_subject_count = dens_clean.iter().filter(|s| s.trial_count == 4).count();

    let tier_all = summarize_affective_tier("ds003751_clean_all_ols", &dens_clean, false);
    let tier_ge6 = summarize_affective_tier("ds003751_clean_ge6_trials", &ge6_subs, run_full);
    let tier_complete = summarize_affective_tier("ds003751_clean_complete_fdt", &complete_subs, run_full);
    let tier_truncated = summarize_affective_tier("ds003751_clean_truncated_fdt", &truncated_subs, run_full);
    let tier_raw_all = summarize_affective_tier("ds003751_raw_uncleaned_all_ols", &dens_raw, false);
    let tier_raw_complete =
        summarize_affective_tier("ds003751_raw_uncleaned_complete_fdt", &raw_complete_subs, false);

    let one_opt = |arr: &[AffectiveSubjSlopes], f: fn(&AffectiveSubjSlopes) -> Option<f64>| -> ExactPairedStats {
        let xs: Vec<f64> = arr.iter().filter_map(f).collect();
        one_sample_exact_stats(&xs, 0.0, mean_vec(&xs), false)
    };
    let ds3751_emg1_bv = one_opt(&dens_clean, |s| s.bv_emg1);
    let ds3751_emg1_ba = one_opt(&dens_clean, |s| s.ba_emg1);
    let ds3751_emg2_bv = one_opt(&dens_clean, |s| s.bv_emg2);
    let ds3751_emg2_ba = one_opt(&dens_clean, |s| s.ba_emg2);
    let ds3751_emg1_bv_raw = one_opt(&dens_raw, |s| s.bv_emg1);
    let ds3751_emg2_bv_raw = one_opt(&dens_raw, |s| s.bv_emg2);
    let ds3751_q2x2_dv_faa = one_opt(&dens_clean, |s| s.dv_2x2_faa);
    let ds3751_q2x2_da_even_alpha = one_opt(&dens_clean, |s| s.da_2x2_even_alpha);
    let ds3751_q2x2_dv_ft_bg = one_opt(&dens_clean, |s| s.dv_2x2_ft_bg);
    let ds3751_valid_2x2_count = dens_clean.iter().filter(|s| s.valid_2x2).count();

    let meta_primary_all_ols = build_meta_table(&ds2721_summary, &tier_all);
    let meta_primary_complete = build_meta_table(&ds2721_summary, &tier_complete);
    let (
        meta_sensitivity_ge6,
        meta_sensitivity_truncated,
        meta_raw_uncleaned_all_ols,
        meta_raw_uncleaned_complete,
    ) = if run_full {
        (
            Some(build_meta_table(&ds2721_summary, &tier_ge6)),
            Some(build_meta_table(&ds2721_summary, &tier_truncated)),
            Some(build_meta_table(&ds2721_summary, &tier_raw_all)),
            Some(build_meta_table(&ds2721_summary, &tier_raw_complete)),
        )
    } else {
        (None, None, None, None)
    };

    Ok(CohortCDensAndMetaResult {
        ds3751_doi,
        ds3751_total_audited,
        ds3751_exclusions,
        ds3751_stem_match_total,
        ds3751_stem_pairs_total,
        ds3751_max_cz_rms_uv: max_cz_rms,
        ds3751_raw_total_trials,
        ds3751_clean_scalp_total_trials,
        ds3751_clean_emg1_total_trials,
        ds3751_clean_emg2_total_trials,
        ds3751_rejected_scalp_trials: ds3751_raw_total_trials - ds3751_clean_scalp_total_trials,
        ds3751_rejected_emg1_trials: ds3751_raw_total_trials - ds3751_clean_emg1_total_trials,
        ds3751_rejected_emg2_trials: ds3751_raw_total_trials - ds3751_clean_emg2_total_trials,
        ds3751_df1_subject_count,
        ds3751_collinear_ols_skipped: skipped_collinear,
        ds3751_valid_2x2_count,
        ds3751_tier_all_ols: tier_all,
        ds3751_tier_ge6: tier_ge6,
        ds3751_tier_complete: tier_complete,
        ds3751_tier_truncated: tier_truncated,
        ds3751_tier_raw_uncleaned_all_ols: tier_raw_all,
        ds3751_tier_raw_uncleaned_complete: tier_raw_complete,
        ds3751_emg1_bv,
        ds3751_emg1_ba,
        ds3751_emg2_bv,
        ds3751_emg2_ba,
        ds3751_emg1_bv_raw,
        ds3751_emg2_bv_raw,
        ds3751_q2x2_dv_faa,
        ds3751_q2x2_da_even_alpha,
        ds3751_q2x2_dv_ft_bg,
        ds2721_standardized: ds2721_summary,
        overlap_count,
        meta_primary_all_ols,
        meta_primary_complete,
        meta_sensitivity_ge6,
        meta_sensitivity_truncated,
        meta_raw_uncleaned_all_ols,
        meta_raw_uncleaned_complete,
    })
}

// =================================================================================================
// JSON Artifact Serialization
// =================================================================================================

fn format_fdr_table_json(rows: &[(String, f64, f64, f64, f64)]) -> String {
    let parts: Vec<String> = rows
        .iter()
        .map(|(name, p, q, h, b)| {
            format!(
                "{{\"name\":\"{}\",\"p_raw\":{},\"q_bh\":{},\"p_holm\":{},\"p_bonf\":{}}}",
                json_escape(name),
                fmt_f64(*p),
                fmt_f64(*q),
                fmt_f64(*h),
                fmt_f64(*b),
            )
        })
        .collect();
    format!("[{}]", parts.join(","))
}

fn format_affective_tier_json(t: &AffectiveTierSummary) -> String {
    format!(
        "{{\"tier_label\":\"{}\",\"subject_count\":{},\"total_trials\":{},\"bv_faa\":{},\"ba_faa\":{},\"bv_ft_bg\":{},\"ba_ft_bg\":{},\"bv_even_alpha\":{},\"ba_even_alpha\":{},\"bv_even_bg\":{},\"ba_even_bg\":{},\"bv_delta\":{},\"ba_delta\":{},\"bv_theta\":{},\"ba_theta\":{},\"fdr\":{}}}",
        json_escape(&t.tier_label),
        t.subject_count,
        t.total_trials,
        format_exact_stats_json(&t.bv_faa),
        format_exact_stats_json(&t.ba_faa),
        format_exact_stats_json(&t.bv_ft_bg),
        format_exact_stats_json(&t.ba_ft_bg),
        format_exact_stats_json(&t.bv_even_alpha),
        format_exact_stats_json(&t.ba_even_alpha),
        format_exact_stats_json(&t.bv_even_bg),
        format_exact_stats_json(&t.ba_even_bg),
        format_exact_stats_json(&t.bv_delta),
        format_exact_stats_json(&t.ba_delta),
        format_exact_stats_json(&t.bv_theta),
        format_exact_stats_json(&t.ba_theta),
        format_fdr_table_json(&t.fdr_rows),
    )
}

fn serialize_artifact(
    mode: &str,
    a1: &Ds4541CohortResult,
    a2: &Ds5620RestDecompResult,
    b: &CohortBTmsDecayResult,
    c: &CohortCDensAndMetaResult,
) -> String {
    let a1_patients_json: Vec<String> = a1
        .patients
        .iter()
        .map(|p| {
            let fmt_st = |st: &Ds4541StateEval| -> String {
                format!(
                    "{{\"b_int_uni\":{},\"b_int_car\":{},\"h_eig_uni\":{},\"h_eig_norm_uni\":{},\"d_eff_uni\":{},\"h_eig_car\":{},\"h_eig_norm_car\":{},\"d_eff_car\":{},\"phi_id_eig_uni\":{},\"phi_id_eig_car\":{},\"phi_id_lzc_uni\":{},\"phi_id_lzc_car\":{},\"h_spec_uni\":{},\"h_spec_car\":{},\"lzc_uni\":{},\"lzc_car\":{},\"delta_uv2\":{},\"alpha_uv2\":{},\"log_da\":{},\"good_tsv_lzc\":{},\"good_tsv_lzc_car\":{},\"good_tsv_d_eff\":{},\"good_tsv_h_eig_norm\":{},\"good_tsv_b_int_lr\":{},\"good_tsv_phi_id_eig\":{},\"good_tsv_h_spec\":{},\"good_tsv_delta\":{},\"good_tsv_alpha\":{},\"good_tsv_log_da\":{}}}",
                    fmt_f64(st.b_int_uni),
                    fmt_f64(st.b_int_car),
                    fmt_f64(st.h_eig_uni),
                    fmt_f64(st.h_eig_norm_uni),
                    fmt_f64(st.d_eff_uni),
                    fmt_f64(st.h_eig_car),
                    fmt_f64(st.h_eig_norm_car),
                    fmt_f64(st.d_eff_car),
                    fmt_f64(st.phi_id_eig_uni),
                    fmt_f64(st.phi_id_eig_car),
                    fmt_f64(st.phi_id_lzc_uni),
                    fmt_f64(st.phi_id_lzc_car),
                    fmt_f64(st.h_spec_uni),
                    fmt_f64(st.h_spec_car),
                    fmt_f64(st.lzc_uni),
                    fmt_f64(st.lzc_car),
                    fmt_f64(st.delta_uv2),
                    fmt_f64(st.alpha_uv2),
                    fmt_f64(st.log_da),
                    fmt_f64(st.good_tsv_lzc),
                    fmt_f64(st.good_tsv_lzc_car),
                    fmt_f64(st.good_tsv_d_eff),
                    fmt_f64(st.good_tsv_h_eig_norm),
                    fmt_f64(st.good_tsv_b_int_lr),
                    fmt_f64(st.good_tsv_phi_id_eig),
                    fmt_f64(st.good_tsv_h_spec),
                    fmt_f64(st.good_tsv_delta),
                    fmt_f64(st.good_tsv_alpha),
                    fmt_f64(st.good_tsv_log_da),
                )
            };
            format!(
                "{{\"subject_id\":\"{}\",\"baseline_window_source\":\"{}\",\"clean_car_ch\":{},\"good_tsv_ch\":{},\"common_12_bad_count\":{},\"baseline\":{},\"loc\":{},\"roc\":{}}}",
                json_escape(&p.subject_id),
                json_escape(&p.baseline_window_source),
                p.clean_car_ch,
                p.good_tsv_ch,
                p.common_12_bad_count,
                fmt_st(&p.base),
                fmt_st(&p.loc),
                fmt_st(&p.roc),
            )
        })
        .collect();

    let b_subs_json: Vec<String> = b
        .subjects
        .iter()
        .map(|s| {
            format!(
                "{{\"subject_id\":\"{}\",\"raw_awake_pci\":{},\"raw_prop_pci\":{},\"raw_max_early_uv\":{},\"proj_awake_pci\":{},\"proj_prop_pci\":{},\"proj_max_early_uv\":{},\"proj_n_comp_awake\":{},\"proj_n_comp_prop\":{},\"early_peak_reduction_pct\":{}}}",
                json_escape(&s.subject_id),
                fmt_f64(s.raw_awake_pci),
                fmt_f64(s.raw_prop_pci),
                fmt_f64(s.raw_max_early_uv),
                fmt_f64(s.proj_awake_pci),
                fmt_f64(s.proj_prop_pci),
                fmt_f64(s.proj_max_early_uv),
                s.proj_n_comp_awake,
                s.proj_n_comp_prop,
                fmt_f64(s.early_peak_reduction_pct),
            )
        })
        .collect();

    let b_sens_json = match &b.sensitivity_grid {
        None => "null".to_string(),
        Some(grid) => {
            let parts: Vec<String> = grid
                .iter()
                .map(|g| {
                    let taus_str: Vec<String> = g.taus_ms.iter().map(|t| fmt_f64(*t)).collect();
                    format!(
                        "{{\"label\":\"{}\",\"taus_ms\":[{}],\"n_drop_all12\":{},\"stats_all12\":{},\"n_drop_clean10\":{},\"stats_clean10\":{},\"sub1067_early_uv\":{},\"sub1071_early_uv\":{}}}",
                        json_escape(&g.label),
                        taus_str.join(","),
                        g.n_drop_all12,
                        format_exact_stats_json(&g.stats_all12),
                        g.n_drop_clean10,
                        format_exact_stats_json(&g.stats_clean10),
                        fmt_f64(g.sub1067_early_uv),
                        fmt_f64(g.sub1071_early_uv),
                    )
                })
                .collect();
            format!("[{}]", parts.join(","))
        }
    };

    let fmt_opt_stats = |opt: &Option<ExactPairedStats>| -> String {
        match opt {
            Some(s) => format_exact_stats_json(s),
            None => "null".to_string(),
        }
    };

    let fmt_meta_vec = |v: &[MetaRow]| -> String {
        let parts: Vec<String> = v.iter().map(format_meta_row_json).collect();
        format!("[{}]", parts.join(","))
    };
    let fmt_opt_meta_vec = |opt: &Option<Vec<MetaRow>>| -> String {
        match opt {
            Some(v) => fmt_meta_vec(v),
            None => "null".to_string(),
        }
    };
    let skipped_json: Vec<String> = c
        .ds3751_collinear_ols_skipped
        .iter()
        .map(|s| format!("\"{}\"", json_escape(s)))
        .collect();

    let sc = &b.synthetic_control;
    let oob_parts: Vec<String> = sc
        .out_of_basis_stress
        .iter()
        .map(|o| {
            format!(
                "{{\"label\":\"{}\",\"true_taus_ms\":[{},{}],\"projected_by_taus_ms\":[{},{}],\"pure_decay_rms_raw_uv\":{},\"pure_decay_rms_proj_uv\":{},\"pure_decay_energy_removal_fraction\":{},\"mixed_decay_energy_removal_fraction\":{},\"mixed_pci_before_proj\":{},\"mixed_pci_after_proj\":{},\"cortical_pci_abs_err\":{},\"cortical_pci_rel_err\":{}}}",
                json_escape(&o.label),
                fmt_f64(o.true_taus_ms[0]),
                fmt_f64(o.true_taus_ms[1]),
                fmt_f64(o.projected_by_taus_ms[0]),
                fmt_f64(o.projected_by_taus_ms[1]),
                fmt_f64(o.pure_decay_rms_raw_uv),
                fmt_f64(o.pure_decay_rms_proj_uv),
                fmt_f64(o.pure_decay_energy_removal_fraction),
                fmt_f64(o.mixed_decay_energy_removal_fraction),
                fmt_f64(o.mixed_pci_before_proj),
                fmt_f64(o.mixed_pci_after_proj),
                fmt_f64(o.cortical_pci_abs_err),
                fmt_f64(o.cortical_pci_rel_err),
            )
        })
        .collect();
    let sc_json = format!(
        "{{\"pure_cortical_pci_raw\":{},\"pure_cortical_pci_proj\":{},\"cortical_preservation_ratio\":{},\"cortical_preservation_in_two_sided_band\":{},\"cortical_preservation_note\":\"Projecting exponentials out of a damped sinusoid slightly reduces early peak pairwise distance max_d and tightens the 100-step Comolatti epsilon grid, raising synthetic PCI_st to ~111.7% (bounded two-sided within 0.85 < ratio < 1.25).\",\"pure_decay_rms_raw_uv\":{},\"pure_decay_rms_proj_uv\":{},\"pure_decay_removal_fraction\":{},\"mixed_decay_energy_removal_fraction\":{},\"mixed_pci_before_proj\":{},\"mixed_pci_after_proj\":{},\"projector_idempotence_err\":{},\"projector_symmetry_err\":{},\"projector_annihilation_err\":{},\"max_pythagorean_err\":{},\"out_of_basis_stress\":[{}]}}",
        fmt_f64(sc.pure_cortical_pci_raw),
        fmt_f64(sc.pure_cortical_pci_proj),
        fmt_f64(sc.cortical_preservation_ratio),
        sc.cortical_preservation_in_two_sided_band,
        fmt_f64(sc.pure_decay_rms_raw_uv),
        fmt_f64(sc.pure_decay_rms_proj_uv),
        fmt_f64(sc.pure_decay_removal_fraction),
        fmt_f64(sc.mixed_decay_energy_removal_fraction),
        fmt_f64(sc.mixed_pci_before_proj),
        fmt_f64(sc.mixed_pci_after_proj),
        fmt_f64(sc.projector_idempotence_err),
        fmt_f64(sc.projector_symmetry_err),
        fmt_f64(sc.projector_annihilation_err),
        fmt_f64(sc.max_pythagorean_err),
        oob_parts.join(","),
    );

    format!(
        "{{\n  \"engine\": \"crosslab-human-eeg-replication-rust\",\n  \"schema\": \"vibe-crosslab-human-eeg-replication-v2\",\n  \"mode\": \"{}\",\n  \"cohort_a1_ds004541_anesthesia\": {{\n    \"doi\": \"{}\",\n    \"license\": \"{}\",\n    \"primary_montage\": \"{}\",\n    \"subject_count\": {},\n    \"exclusion_count\": {},\n    \"lzc_block_count\": {},\n    \"lzc_covered_sec\": {},\n    \"common_12_bad_slot_count\": {},\n    \"common_12_total_slot_count\": {},\n    \"common_12_bad_slot_fraction\": {},\n    \"explicit_baseline_event_count\": {},\n    \"pre_induction_fallback_count\": {},\n    \"common_12_contamination_note\": \"BIDS channels.tsv marks 51/84 (60.7%) of common_12 patient-channel slots status=bad due to simultaneous fNIRS optodes. Strict BIDS status=good (good_tsv_primary) with full-epoch 7x8s=56s block-averaged LZC and scale-invariant h_eig_norm = H_eig / ln(K) is promoted to primary, and early post-ROC (+10..70s) shows incomplete emergence recovery.\",\n    \"max_telescoping_err\": {},\n    \"min_cholesky_diag\": {},\n    \"good_tsv_lzc_base_loc\": {},\n    \"good_tsv_lzc_loc_roc\": {},\n    \"good_tsv_lzc_base_roc\": {},\n    \"good_tsv_lzc_car_base_loc\": {},\n    \"good_tsv_lzc_car_loc_roc\": {},\n    \"good_tsv_lzc_car_base_roc\": {},\n    \"good_tsv_h_eig_norm_base_loc\": {},\n    \"good_tsv_h_eig_norm_loc_roc\": {},\n    \"good_tsv_h_eig_norm_base_roc\": {},\n    \"good_tsv_d_eff_base_loc\": {},\n    \"good_tsv_d_eff_loc_roc\": {},\n    \"good_tsv_d_eff_base_roc\": {},\n    \"good_tsv_b_int_lr_base_loc\": {},\n    \"good_tsv_b_int_lr_loc_roc\": {},\n    \"good_tsv_b_int_lr_base_roc\": {},\n    \"good_tsv_h_spec_base_loc\": {},\n    \"good_tsv_h_spec_loc_roc\": {},\n    \"good_tsv_h_spec_base_roc\": {},\n    \"good_tsv_log_da_base_loc\": {},\n    \"good_tsv_log_da_loc_roc\": {},\n    \"good_tsv_log_da_base_roc\": {},\n    \"fdr_good_tsv_base_loc\": {},\n    \"lzc_uni_base_loc\": {},\n    \"lzc_uni_loc_roc\": {},\n    \"lzc_uni_base_roc\": {},\n    \"lzc_car_base_loc\": {},\n    \"lzc_car_loc_roc\": {},\n    \"h_spec_uni_base_loc\": {},\n    \"h_spec_uni_loc_roc\": {},\n    \"d_eff_uni_base_loc\": {},\n    \"d_eff_uni_loc_roc\": {},\n    \"d_eff_car_base_loc\": {},\n    \"d_eff_car_loc_roc\": {},\n    \"b_int_uni_base_loc\": {},\n    \"b_int_uni_loc_roc\": {},\n    \"b_int_car_base_loc\": {},\n    \"b_int_car_loc_roc\": {},\n    \"phi_id_eig_uni_base_loc\": {},\n    \"phi_id_eig_car_base_loc\": {},\n    \"phi_id_lzc_uni_base_loc\": {},\n    \"phi_id_lzc_car_base_loc\": {},\n    \"log_da_base_loc\": {},\n    \"log_da_loc_roc\": {},\n    \"patients\": [{}]\n  }},\n  \"cohort_a2_ds005620_rest_decomp\": {{\n    \"subject_count\": {},\n    \"d_eff_uni\": {},\n    \"d_eff_car\": {},\n    \"b_int_uni\": {},\n    \"b_int_car\": {},\n    \"phi_id_uni\": {},\n    \"phi_id_car\": {}\n  }},\n  \"cohort_b_ds005620_tms_decay\": {{\n    \"subject_count\": {},\n    \"raw_all12\": {},\n    \"proj_primary_all12\": {},\n    \"raw_clean10\": {},\n    \"proj_primary_clean10\": {},\n    \"sensitivity_grid\": {},\n    \"synthetic_control\": {},\n    \"bridge_pci_proj_vs_d_eff_car_r\": {},\n    \"bridge_pci_proj_vs_d_eff_car_rho\": {},\n    \"bridge_pci_proj_vs_phi_id_car_r\": {},\n    \"subjects\": [{}]\n  }},\n  \"cohort_c_dens_and_crosslab_meta\": {{\n    \"ds3751_doi\": \"{}\",\n    \"ds3751_total_audited\": {},\n    \"ds3751_exclusions\": {},\n    \"ds3751_stem_match_total\": {},\n    \"ds3751_stem_pairs_total\": {},\n    \"ds3751_max_cz_rms_uv\": {},\n    \"ds3751_raw_total_trials\": {},\n    \"ds3751_clean_scalp_total_trials\": {},\n    \"ds3751_clean_emg1_total_trials\": {},\n    \"ds3751_clean_emg2_total_trials\": {},\n    \"ds3751_rejected_scalp_trials\": {},\n    \"ds3751_rejected_emg1_trials\": {},\n    \"ds3751_rejected_emg2_trials\": {},\n    \"ds3751_df1_subject_count\": {},\n    \"ds3751_collinear_ols_skipped\": [{}],\n    \"ds3751_valid_2x2_count\": {},\n    \"overlap_count\": {},\n    \"protocol_differences\": {{\n      \"ds002721\": \"12 s music clips, 40 trials per subject, N=31, 32-ch EEG, University of Reading\",\n      \"ds003751\": \"20 s mid-clip naturalistic film windows ([10,30] s), 4 to 11 intact trials per subject (9 complete-file N=9 vs 9 truncated-file N=9 with 4 subjects at n=4 / df=1 residual DOF), Cz=E129 reference, 128-ch EGI + 2 EMG, IIIT Allahabad\"\n    }},\n    \"ds3751_tier_all_ols\": {},\n    \"ds3751_tier_ge6\": {},\n    \"ds3751_tier_complete\": {},\n    \"ds3751_tier_truncated\": {},\n    \"ds3751_tier_raw_uncleaned_all_ols\": {},\n    \"ds3751_tier_raw_uncleaned_complete\": {},\n    \"ds3751_emg1_bv\": {},\n    \"ds3751_emg1_ba\": {},\n    \"ds3751_emg2_bv\": {},\n    \"ds3751_emg2_ba\": {},\n    \"ds3751_emg1_bv_raw\": {},\n    \"ds3751_emg2_bv_raw\": {},\n    \"ds3751_q2x2_dv_faa\": {},\n    \"ds3751_q2x2_da_even_alpha\": {},\n    \"ds3751_q2x2_dv_ft_bg\": {},\n    \"ds2721_standardized\": {},\n    \"meta_primary_all_ols\": {},\n    \"meta_primary_complete\": {},\n    \"meta_sensitivity_ge6\": {},\n    \"meta_sensitivity_truncated\": {},\n    \"meta_raw_uncleaned_all_ols\": {},\n    \"meta_raw_uncleaned_complete\": {}\n  }},\n  \"tier_c_boundary\": {{\n    \"crosslab_observational_cohorts_analyzed\": 5,\n    \"crosslab_affective_overlap_count\": {},\n    \"crosslab_affective_total_n\": {},\n    \"crosslab_affective_complete_n\": {},\n    \"prospective_n84_simultaneous_tms_valence_completed\": false,\n    \"axiom_e_derived_in_kernel\": false\n  }}\n}}\n",
        json_escape(mode),
        json_escape(&a1.doi),
        json_escape(&a1.license),
        json_escape(&a1.primary_montage),
        a1.subject_count,
        a1.exclusion_count,
        a1.lzc_block_count,
        fmt_f64(a1.lzc_covered_sec),
        a1.common_12_bad_slot_count,
        a1.common_12_total_slot_count,
        fmt_f64(a1.common_12_bad_slot_fraction),
        a1.explicit_baseline_event_count,
        a1.pre_induction_fallback_count,
        fmt_f64(a1.max_telescoping_err),
        fmt_f64(a1.min_cholesky_diag),
        format_exact_stats_json(&a1.good_tsv_lzc_base_loc),
        format_exact_stats_json(&a1.good_tsv_lzc_loc_roc),
        format_exact_stats_json(&a1.good_tsv_lzc_base_roc),
        format_exact_stats_json(&a1.good_tsv_lzc_car_base_loc),
        format_exact_stats_json(&a1.good_tsv_lzc_car_loc_roc),
        format_exact_stats_json(&a1.good_tsv_lzc_car_base_roc),
        format_exact_stats_json(&a1.good_tsv_h_eig_norm_base_loc),
        format_exact_stats_json(&a1.good_tsv_h_eig_norm_loc_roc),
        format_exact_stats_json(&a1.good_tsv_h_eig_norm_base_roc),
        format_exact_stats_json(&a1.good_tsv_d_eff_base_loc),
        format_exact_stats_json(&a1.good_tsv_d_eff_loc_roc),
        format_exact_stats_json(&a1.good_tsv_d_eff_base_roc),
        format_exact_stats_json(&a1.good_tsv_b_int_lr_base_loc),
        format_exact_stats_json(&a1.good_tsv_b_int_lr_loc_roc),
        format_exact_stats_json(&a1.good_tsv_b_int_lr_base_roc),
        format_exact_stats_json(&a1.good_tsv_h_spec_base_loc),
        format_exact_stats_json(&a1.good_tsv_h_spec_loc_roc),
        format_exact_stats_json(&a1.good_tsv_h_spec_base_roc),
        format_exact_stats_json(&a1.good_tsv_log_da_base_loc),
        format_exact_stats_json(&a1.good_tsv_log_da_loc_roc),
        format_exact_stats_json(&a1.good_tsv_log_da_base_roc),
        format_fdr_table_json(&a1.fdr_good_tsv_base_loc),
        format_exact_stats_json(&a1.lzc_uni_base_loc),
        format_exact_stats_json(&a1.lzc_uni_loc_roc),
        format_exact_stats_json(&a1.lzc_uni_base_roc),
        format_exact_stats_json(&a1.lzc_car_base_loc),
        format_exact_stats_json(&a1.lzc_car_loc_roc),
        format_exact_stats_json(&a1.h_spec_uni_base_loc),
        format_exact_stats_json(&a1.h_spec_uni_loc_roc),
        format_exact_stats_json(&a1.d_eff_uni_base_loc),
        format_exact_stats_json(&a1.d_eff_uni_loc_roc),
        format_exact_stats_json(&a1.d_eff_car_base_loc),
        format_exact_stats_json(&a1.d_eff_car_loc_roc),
        format_exact_stats_json(&a1.b_int_uni_base_loc),
        format_exact_stats_json(&a1.b_int_uni_loc_roc),
        format_exact_stats_json(&a1.b_int_car_base_loc),
        format_exact_stats_json(&a1.b_int_car_loc_roc),
        format_exact_stats_json(&a1.phi_id_eig_uni_base_loc),
        format_exact_stats_json(&a1.phi_id_eig_car_base_loc),
        format_exact_stats_json(&a1.phi_id_lzc_uni_base_loc),
        format_exact_stats_json(&a1.phi_id_lzc_car_base_loc),
        format_exact_stats_json(&a1.log_da_base_loc),
        format_exact_stats_json(&a1.log_da_loc_roc),
        a1_patients_json.join(","),
        a2.subject_count,
        format_exact_stats_json(&a2.d_eff_uni),
        format_exact_stats_json(&a2.d_eff_car),
        fmt_opt_stats(&a2.b_int_uni),
        fmt_opt_stats(&a2.b_int_car),
        fmt_opt_stats(&a2.phi_id_uni),
        fmt_opt_stats(&a2.phi_id_car),
        b.subject_count,
        format_exact_stats_json(&b.raw_all12),
        format_exact_stats_json(&b.proj_primary_all12),
        format_exact_stats_json(&b.raw_clean10),
        format_exact_stats_json(&b.proj_primary_clean10),
        b_sens_json,
        sc_json,
        fmt_f64(b.bridge_pci_proj_vs_d_eff_car_r),
        fmt_f64(b.bridge_pci_proj_vs_d_eff_car_rho),
        fmt_opt_f64(b.bridge_pci_proj_vs_phi_id_car_r),
        b_subs_json.join(","),
        json_escape(&c.ds3751_doi),
        c.ds3751_total_audited,
        c.ds3751_exclusions,
        c.ds3751_stem_match_total,
        c.ds3751_stem_pairs_total,
        fmt_f64(c.ds3751_max_cz_rms_uv),
        c.ds3751_raw_total_trials,
        c.ds3751_clean_scalp_total_trials,
        c.ds3751_clean_emg1_total_trials,
        c.ds3751_clean_emg2_total_trials,
        c.ds3751_rejected_scalp_trials,
        c.ds3751_rejected_emg1_trials,
        c.ds3751_rejected_emg2_trials,
        c.ds3751_df1_subject_count,
        skipped_json.join(","),
        c.ds3751_valid_2x2_count,
        c.overlap_count,
        format_affective_tier_json(&c.ds3751_tier_all_ols),
        format_affective_tier_json(&c.ds3751_tier_ge6),
        format_affective_tier_json(&c.ds3751_tier_complete),
        format_affective_tier_json(&c.ds3751_tier_truncated),
        format_affective_tier_json(&c.ds3751_tier_raw_uncleaned_all_ols),
        format_affective_tier_json(&c.ds3751_tier_raw_uncleaned_complete),
        format_exact_stats_json(&c.ds3751_emg1_bv),
        format_exact_stats_json(&c.ds3751_emg1_ba),
        format_exact_stats_json(&c.ds3751_emg2_bv),
        format_exact_stats_json(&c.ds3751_emg2_ba),
        format_exact_stats_json(&c.ds3751_emg1_bv_raw),
        format_exact_stats_json(&c.ds3751_emg2_bv_raw),
        format_exact_stats_json(&c.ds3751_q2x2_dv_faa),
        format_exact_stats_json(&c.ds3751_q2x2_da_even_alpha),
        format_exact_stats_json(&c.ds3751_q2x2_dv_ft_bg),
        format_affective_tier_json(&c.ds2721_standardized),
        fmt_meta_vec(&c.meta_primary_all_ols),
        fmt_meta_vec(&c.meta_primary_complete),
        fmt_opt_meta_vec(&c.meta_sensitivity_ge6),
        fmt_opt_meta_vec(&c.meta_sensitivity_truncated),
        fmt_opt_meta_vec(&c.meta_raw_uncleaned_all_ols),
        fmt_opt_meta_vec(&c.meta_raw_uncleaned_complete),
        c.overlap_count,
        c.ds2721_standardized.subject_count + c.ds3751_tier_all_ols.subject_count,
        c.ds2721_standardized.subject_count + c.ds3751_tier_complete.subject_count,
    )
}

fn default_data_dir() -> PathBuf {
    PathBuf::from(env!("CARGO_MANIFEST_DIR")).join("../../../../note/data/eeg")
}

fn run_cli() -> Result<(), String> {
    let args: Vec<String> = env::args().collect();
    let mut mode = "full".to_string();
    let mut data_dir = default_data_dir();
    let mut out_path: Option<PathBuf> = None;

    let mut i = 1;
    while i < args.len() {
        match args[i].as_str() {
            "--mode" => {
                i += 1;
                if i >= args.len() {
                    return Err("--mode requires 'full' or 'smoke'".to_string());
                }
                mode = args[i].clone();
            }
            "--data-dir" => {
                i += 1;
                if i >= args.len() {
                    return Err("--data-dir requires a directory path".to_string());
                }
                data_dir = PathBuf::from(&args[i]);
            }
            "--out" => {
                i += 1;
                if i >= args.len() {
                    return Err("--out requires an output file path".to_string());
                }
                out_path = Some(PathBuf::from(&args[i]));
            }
            other => return Err(format!("unknown CLI flag: {other}")),
        }
        i += 1;
    }

    if mode != "full" && mode != "smoke" {
        return Err(format!("unsupported --mode '{mode}' (expected full|smoke)"));
    }
    let run_full = mode == "full";
    let final_out = out_path.unwrap_or_else(|| {
        PathBuf::from(env!("CARGO_MANIFEST_DIR")).join(format!("results-{mode}.json"))
    });

    let a1 = run_cohort_a1_ds4541(&data_dir, run_full)?;
    let a2 = run_cohort_a2_ds5620_rest_decomp(&data_dir, run_full)?;
    let b = run_cohort_b_tms_decay(&data_dir, &a2, run_full)?;
    let c = run_cohort_c_dens_and_meta(&data_dir, run_full)?;

    let json = serialize_artifact(&mode, &a1, &a2, &b, &c);
    if let Some(parent) = final_out.parent() {
        if !parent.as_os_str().is_empty() {
            fs::create_dir_all(parent).map_err(|e| format!("mkdir failed: {e}"))?;
        }
    }
    fs::write(&final_out, &json).map_err(|e| format!("write {} failed: {e}", final_out.display()))?;

    let meta_alpha_49 = c
        .meta_primary_all_ols
        .iter()
        .find(|r| r.construct == "ba_even_alpha")
        .unwrap();
    let meta_alpha_40 = c
        .meta_primary_complete
        .iter()
        .find(|r| r.construct == "ba_even_alpha")
        .unwrap();
    let meta_bg_49 = c
        .meta_primary_all_ols
        .iter()
        .find(|r| r.construct == "bv_even_bg")
        .unwrap();
    let meta_faa_49 = c
        .meta_primary_all_ols
        .iter()
        .find(|r| r.construct == "bv_faa")
        .unwrap();
    println!(
        "[crosslab-human-eeg-replication-rust] mode={mode} | ds004541 primary good_tsv (N={}, 7x8s=56s LZC): LZC {}/{} drop (d={:.2}, p_w={:.5}), h_eig_norm {}/{} drop (d={:.2}, p_w={:.5}) | ds005620 TMS proj (N={}): {}/{} drop (d={:.2}, p_w={:.5}, cortical_keep={:.1}%) | Clean Cross-Lab Meta (overlap={}): N=49 ba_even_alpha RE g={:.3} (p={:.4}, q={:.4}) & N=40 complete g={:.3} (p={:.5}, q={:.4}), N=49 bv_even_bg g={:.3} (p={:.5}, q={:.4}), N=49 bv_faa g={:.3} (p={:.4}) | wrote {}",
        a1.subject_count,
        a1.good_tsv_lzc_base_loc.n_negative,
        a1.good_tsv_lzc_base_loc.n,
        a1.good_tsv_lzc_base_loc.cohens_d,
        a1.good_tsv_lzc_base_loc.p_wilcoxon_dp_two_sided,
        a1.good_tsv_h_eig_norm_base_loc.n_negative,
        a1.good_tsv_h_eig_norm_base_loc.n,
        a1.good_tsv_h_eig_norm_base_loc.cohens_d,
        a1.good_tsv_h_eig_norm_base_loc.p_wilcoxon_dp_two_sided,
        b.subject_count,
        b.proj_primary_all12.n_negative,
        b.proj_primary_all12.n,
        b.proj_primary_all12.cohens_d,
        b.proj_primary_all12.p_wilcoxon_dp_two_sided,
        b.synthetic_control.cortical_preservation_ratio * 100.0,
        c.overlap_count,
        meta_alpha_49.re_g,
        meta_alpha_49.re_p,
        meta_alpha_49.q_bh_re,
        meta_alpha_40.re_g,
        meta_alpha_40.re_p,
        meta_alpha_40.q_bh_re,
        meta_bg_49.re_g,
        meta_bg_49.re_p,
        meta_bg_49.q_bh_re,
        meta_faa_49.re_g,
        meta_faa_49.re_p,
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
    fn test_effective_rank_bounds_rank1_and_isotropic() {
        // Isotropic identity 12x12 -> H_eig = ln(12), D_eff = 12
        let mut id = vec![0.0_f64; 144];
        for i in 0..12 {
            id[i * 12 + i] = 1.0;
        }
        let sp_id = spectral_rank_info(&id, 12);
        assert!((sp_id.h_eig - 12.0_f64.ln()).abs() < 1e-12);
        assert!((sp_id.h_eig_norm - 1.0).abs() < 1e-12);
        assert!((sp_id.d_eff - 12.0).abs() < 1e-11);

        // Rank-1 maximally coherent matrix (all 1s) -> H_eig = 0, D_eff = 1
        let ones = vec![1.0_f64; 144];
        let sp_r1 = spectral_rank_info(&ones, 12);
        assert!(sp_r1.h_eig.abs() < 1e-11);
        assert!((sp_r1.d_eff - 1.0).abs() < 1e-11);
    }

    #[test]
    fn test_decay_projector_idempotence_symmetry_annihilation_and_oob_stress() {
        let proj = DecayProjector::new(36, 8.0, &[8.0, 25.0]).unwrap();
        assert!(proj.idempotence_err < 1e-12);
        assert!(proj.symmetry_err < 1e-12);
        assert!(proj.annihilation_err < 1e-11);

        let y: Vec<f64> = (0..36).map(|t| (t as f64 * 0.43).sin() * 12.0 + 3.0).collect();
        let py = proj.project(&y);
        let ppy = proj.project(&py);
        for i in 0..36 {
            assert!((py[i] - ppy[i]).abs() < 1e-12);
        }
        assert!(proj.pythagorean_err(&y, &py) < 1e-10);
        // Orthogonality to both raw decay columns
        for col in &proj.raw_basis {
            let dot: f64 = col.iter().zip(py.iter()).map(|(a, b)| a * b).sum();
            assert!(dot.abs() < 1e-10);
        }

        let ctrl = run_synthetic_decay_control(&proj, 0.0);
        assert!(ctrl.cortical_preservation_ratio > 0.85 && ctrl.cortical_preservation_ratio < 1.25);
        assert!(ctrl.cortical_preservation_in_two_sided_band);
        assert!(ctrl.pure_decay_removal_fraction > 0.999999);
        assert!(ctrl.mixed_decay_energy_removal_fraction > 0.999999);
        assert_eq!(ctrl.out_of_basis_stress.len(), 2);
        for oob in &ctrl.out_of_basis_stress {
            assert!(oob.pure_decay_energy_removal_fraction > 0.98);
            assert!(oob.mixed_decay_energy_removal_fraction > 0.98);
            assert!(oob.cortical_pci_rel_err < 0.25);
        }
    }

    #[test]
    fn test_dersimonian_laird_and_cochrane_q_invariants() {
        let s1 = one_sample_exact_stats(&[1.2, 0.9, 1.1, 1.3, 1.0, 0.8, 1.4, 1.1], 0.0, 1.1, false);
        let s2 = one_sample_exact_stats(&[-0.6, -0.4, -0.5, -0.8, -0.3, -0.7, -0.5, -0.4], 0.0, -0.525, false);
        let m = meta_two_labs("heterogeneous_test", &s1, &s2);
        assert!(m.cochrane_q > 0.0);
        assert!(m.i_squared >= 0.0 && m.i_squared <= 1.0);
        assert!(m.dl_denom_c > 0.0);
        assert!(m.dl_tau_squared > 0.0);
        assert!(m.re_se >= m.fe_se - 1e-15);
        assert!((m.stouffer_unit_var_sum - 1.0).abs() < 1e-12);
        assert!(m.stouffer_cs_margin >= -1e-12);
        assert!(m.fe_z_stouffer_identity_err < 1e-12);

        // Homogeneous pair -> Q = 0, tau^2 = 0, RE == FE
        let mh = meta_two_labs("homogeneous_test", &s1, &s1);
        assert!(mh.cochrane_q.abs() < 1e-12);
        assert_eq!(mh.i_squared, 0.0);
        assert_eq!(mh.dl_tau_squared, 0.0);
        assert!((mh.re_se - mh.fe_se).abs() < 1e-12);
        assert!(mh.fe_z_stouffer_identity_err < 1e-12);
    }

    #[test]
    fn test_bh_fdr_holm_bonf_dominance_chain() {
        let ps = [0.004, 0.012, 0.019, 0.048, 0.31, 0.85];
        let q = benjamini_hochberg_fdr(&ps);
        let h = holm_bonferroni(&ps);
        let b = bonferroni(&ps);
        for i in 0..ps.len() {
            assert!(ps[i] <= q[i] + 1e-15);
            assert!(q[i] <= h[i] + 1e-15);
            assert!(h[i] <= b[i] + 1e-15);
            assert!(b[i] <= 1.0 + 1e-15);
        }
        for i in 0..(ps.len() - 1) {
            assert!(q[i] <= q[i + 1] + 1e-15);
            assert!(h[i] <= h[i + 1] + 1e-15);
        }
        assert!((q[ps.len() - 1] - ps[ps.len() - 1]).abs() < 1e-15);
        assert!((h[0] - b[0]).abs() < 1e-15);
    }

    #[test]
    fn test_wilcoxon_tied_dp_and_n7_minimum_p() {
        // 7/7 uniform drop -> exact two-sided Wilcoxon DP p = 2 / 128 = 0.015625
        let d7 = [-0.05, -0.04, -0.03, -0.09, -0.07, -0.26, -0.04];
        let s7 = one_sample_exact_stats(&d7, 0.54, 0.46, true);
        assert_eq!(s7.n_negative, 7);
        assert_eq!(s7.wilcoxon_dp_symmetry_err, 0);
        assert!((s7.p_wilcoxon_dp_two_sided - 2.0 / 128.0).abs() < 1e-15);
        assert!((s7.p_perm_two_sided.unwrap() - 2.0 / 128.0).abs() < 1e-15);
    }

    #[test]
    fn test_three_state_telescoping_identity() {
        let base = [0.58, 0.50, 0.55, 0.54, 0.59, 0.54, 0.49];
        let loc = [0.53, 0.45, 0.52, 0.45, 0.52, 0.28, 0.45];
        let roc = [0.45, 0.52, 0.45, 0.41, 0.40, 0.38, 0.45];
        let s_bl = paired_exact_stats(&base, &loc, false);
        let s_lr = paired_exact_stats(&loc, &roc, false);
        let s_br = paired_exact_stats(&base, &roc, false);
        assert!((s_bl.mean_diff + s_lr.mean_diff - s_br.mean_diff).abs() < 1e-12);
    }

    #[test]
    fn test_fmt_f64_negative_zero_snapping() {
        assert_eq!(fmt_f64(-0.0), "0.0");
        assert_eq!(fmt_f64(-1e-16), "0.0");
        assert_eq!(fmt_f64(-1e-14), "0.0");
    }

    #[test]
    #[should_panic]
    fn test_fmt_f64_panics_on_nan() {
        let _ = fmt_f64(f64::NAN);
    }
}
