use std::collections::{HashMap, HashSet};
use std::env;
use std::fs;
use std::path::{Path, PathBuf};
use std::process;

// =================================================================================================
// Multi-Cohort Open-Access Human EEG & Real TMS-EEG PCI_st Engine
// (OpenNeuro ds005620 Real Human TMS-EEG + Full Propofol Resting Cohort & ds002721 Full N=31 Cohort)
//
// Zero external crate dependencies (std only), strictly deterministic (zero PRNG calls).
// Analyzes three offline SHA-256-provenanced JSON datasets under `note/data/eeg/`:
//   Cohort 1A: `ds005620-tms-pci.json` (Real human paired Awake vs Propofol TMS-EEG TEP SVD modes,
//              exact 100-step Comolatti et al. 2019 PCI_st, delayed-window & clean N=10 controls,
//              GMFP, exact tied-rank Wilcoxon DP + 2^N sign-flip tests, flat/baseline controls, and
//              subject-matched cross-correlations with resting EEG).
//   Cohort 1B: `ds005620-propofol-full-cov.json` (Full clean resting propofol vs awake cohort,
//              unipolar + 62-ch CAR, peripheral confound decomposition, SSA CMI, laminar audit,
//              and exact zero-PRNG Wilcoxon signed-rank DP).
//   Cohort 2:  `ds002721-affective-full.json` (Full N = 31 affective music EEG cohort, ~1,240 trials,
//              8x8 psychometric validation, P_LR parity orthogonality, continuous bivariate OLS on
//              FAA / FT_bg / even_alpha / even_beta_gamma / delta / theta, 2x2 contrasts, and exact
//              zero-PRNG O(N^3) Wilcoxon DP over the 2^31 null sign space).
//
// CLI flags:
//   --mode full|smoke      Execution mode (default: full)
//   --data-dir <dir>       Directory holding the three compact JSON datasets
//   --out <path>           Output JSON path (default: results-full.json or results-smoke.json)
// =================================================================================================

// =================================================================================================
// Zero-Dependency Deterministic JSON Parser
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

    fn as_usize_vec(&self) -> Result<Vec<usize>, String> {
        let items = self.as_arr()?;
        let mut out = Vec::with_capacity(items.len());
        for it in items {
            out.push(it.as_usize()?);
        }
        Ok(out)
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
    if !x.is_finite() {
        "null".to_string()
    } else if x == 0.0 {
        "0.0".to_string()
    } else {
        format!("{x:.12}")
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
// Exact Comolatti et al. (2019) Perturbational Complexity (PCI_st)
// =================================================================================================

const PCI_K_ST: f64 = 1.2;
const PCI_N_STEPS: usize = 100;
const PCI_MIN_SNR_PRIMARY: f64 = 1.1;
const PCI_EARLY_DECAY_UV_THRESHOLD: f64 = 150.0;

/// Exact recurrence-matrix state-transition rate:
/// NST(x, eps) = (1 / T^2) * sum_{i=0}^{T-2} sum_{j=0}^{T-1} |R_{i,j}(eps) - R_{i+1,j}(eps)|.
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
            let r0 = (xi - xj).abs() <= thresh;
            let r1 = (xi1 - xj).abs() <= thresh;
            if r0 != r1 {
                trans += 1;
            }
        }
    }
    (trans as f64) / ((t * t) as f64)
}

/// Exact single-component Comolatti et al. (2019) state-transition contribution:
/// DeltaNST = T_resp * max(0, max_{m=0..n_steps-1} (NST_resp(eps_m) - k_st * NST_base(eps_m))),
/// where eps_m spans [min_pos_dist_resp, max_dist_resp] linearly in n_steps = 100 steps.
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

// =================================================================================================
// Exact Zero-PRNG O(N^3) Wilcoxon Signed-Rank DP (With Exact Tied Mid-Ranks), 2^N Sign-Flip & FDR
// =================================================================================================

fn mean_vec(xs: &[f64]) -> f64 {
    if xs.is_empty() {
        return 0.0;
    }
    xs.iter().sum::<f64>() / (xs.len() as f64)
}

/// Exact integer DP counting #{s in {false, true}^n | W_+(s) = w} for untied ranks 1..=n.
#[cfg(test)]
fn wilcoxon_dp_counts(n: usize) -> Vec<u128> {
    let max_w = n * (n + 1) / 2;
    let mut dp = vec![0_u128; max_w + 1];
    dp[0] = 1;
    let mut cur_max = 0_usize;
    for rank in 1..=n {
        cur_max += rank;
        for w in (rank..=cur_max).rev() {
            dp[w] += dp[w - rank];
        }
    }
    dp
}

/// Exact generalized integer subset-sum DP counting #{s in {false, true}^m | sum_i w_i * s_i = w}.
/// Applied to exact doubled integer mid-ranks r2_i = (i + 1) + j, which reduces identically to
/// untied 1..=m when zero ties exist and produces the exact tied signed-rank null distribution
/// whenever ties occur.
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
        let rank_1 = (r + 1) as f64;
        let raw = (p_vals[idx[r]] * (m as f64) / rank_1).min(1.0);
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
        let mult = (m - r) as f64;
        let raw = (p_vals[idx[r]] * mult).min(1.0);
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
    t_stat: f64,
    n_positive: usize,
    wilcoxon_w_plus: f64,
    wilcoxon_w_minus: f64,
    rank_biserial_r: f64,
    wilcoxon_z_approx: f64,
    wilcoxon_has_ties: bool,
    wilcoxon_dp_symmetry_err: u128,
    p_wilcoxon_dp_two_sided: f64,
    sign_flips_evaluated: Option<usize>,
    exceed_perm_two_sided: Option<usize>,
    p_perm_two_sided: Option<f64>,
    sign_flip_symmetry_err: Option<f64>,
}

fn one_sample_exact_stats(diffs: &[f64], mean_a: f64, mean_b: f64) -> ExactPairedStats {
    let n = diffs.len();
    let mean_diff = mean_vec(diffs);
    let var = if n > 1 {
        diffs.iter().map(|d| (d - mean_diff).powi(2)).sum::<f64>() / ((n - 1) as f64)
    } else {
        0.0
    };
    let sd_diff = var.sqrt();
    let cohens_d = if sd_diff > 1e-15 { mean_diff / sd_diff } else { 0.0 };
    let t_stat = if sd_diff > 1e-15 {
        mean_diff / (sd_diff / (n as f64).sqrt())
    } else {
        0.0
    };
    let n_positive = diffs.iter().filter(|&&d| d > 0.0).count();
    let wr = compute_wilcoxon_ranks(diffs);
    let n_nonzero = wr.n_nonzero;
    let w_plus = wr.w_plus;
    let w_minus = wr.w_minus;
    let has_ties = wr.has_ties;

    let s_n_f = (n_nonzero * (n_nonzero + 1)) as f64 * 0.5;
    let rank_biserial_r = if s_n_f > 0.0 {
        (w_plus - w_minus) / s_n_f
    } else {
        0.0
    };
    let wilcoxon_z_approx = if n_nonzero > 0 {
        let mu = s_n_f * 0.5;
        let var_w = ((n_nonzero * (n_nonzero + 1) * (2 * n_nonzero + 1)) as f64) / 24.0
            - wr.tie_corr_sum / 48.0;
        if var_w > 0.0 {
            (w_plus - mu) / var_w.sqrt()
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
            let dev_w = (2 * w).abs_diff(max_w2);
            if dev_w >= dev_obs {
                exceed += cnt;
            }
        }
        let total = 1_u128 << n_nonzero;
        ((exceed as f64) / (total as f64), max_sym)
    };

    let (sign_flips_evaluated, exceed_perm_two_sided, p_perm_two_sided, sign_flip_symmetry_err) =
        if n > 0 && n <= 16 {
            let (tot, ex, p_p) = exact_sign_flip_p_value(diffs);
            let neg: Vec<f64> = diffs.iter().map(|&d| -d).collect();
            let (_, _, p_neg) = exact_sign_flip_p_value(&neg);
            (Some(tot), Some(ex), Some(p_p), Some((p_p - p_neg).abs()))
        } else {
            (None, None, None, None)
        };

    ExactPairedStats {
        n,
        n_nonzero,
        mean_a,
        mean_b,
        mean_diff,
        sd_diff,
        cohens_d,
        t_stat,
        n_positive,
        wilcoxon_w_plus: w_plus,
        wilcoxon_w_minus: w_minus,
        rank_biserial_r,
        wilcoxon_z_approx,
        wilcoxon_has_ties: has_ties,
        wilcoxon_dp_symmetry_err: sym_err,
        p_wilcoxon_dp_two_sided: p_wilcoxon_dp,
        sign_flips_evaluated,
        exceed_perm_two_sided,
        p_perm_two_sided,
        sign_flip_symmetry_err,
    }
}

fn paired_exact_stats(a: &[f64], b: &[f64]) -> ExactPairedStats {
    let diffs: Vec<f64> = a.iter().zip(b.iter()).map(|(x, y)| y - x).collect();
    one_sample_exact_stats(&diffs, mean_vec(a), mean_vec(b))
}

fn format_exact_stats_json(s: &ExactPairedStats) -> String {
    format!(
        "{{\"n\":{},\"n_nonzero\":{},\"mean_a\":{},\"mean_b\":{},\"mean_diff\":{},\"sd_diff\":{},\"cohens_d\":{},\"t_stat\":{},\"n_positive\":{},\"wilcoxon_w_plus\":{},\"wilcoxon_w_minus\":{},\"rank_biserial_r\":{},\"wilcoxon_z_approx\":{},\"wilcoxon_has_ties\":{},\"wilcoxon_dp_symmetry_err\":{},\"p_wilcoxon_dp_two_sided\":{},\"sign_flips_evaluated\":{},\"exceed_perm_two_sided\":{},\"p_perm_two_sided\":{},\"sign_flip_symmetry_err\":{}}}",
        s.n,
        s.n_nonzero,
        fmt_f64(s.mean_a),
        fmt_f64(s.mean_b),
        fmt_f64(s.mean_diff),
        fmt_f64(s.sd_diff),
        fmt_f64(s.cohens_d),
        fmt_f64(s.t_stat),
        s.n_positive,
        fmt_f64(s.wilcoxon_w_plus),
        fmt_f64(s.wilcoxon_w_minus),
        fmt_f64(s.rank_biserial_r),
        fmt_f64(s.wilcoxon_z_approx),
        s.wilcoxon_has_ties,
        s.wilcoxon_dp_symmetry_err,
        fmt_f64(s.p_wilcoxon_dp_two_sided),
        fmt_opt_usize(s.sign_flips_evaluated),
        fmt_opt_usize(s.exceed_perm_two_sided),
        fmt_opt_f64(s.p_perm_two_sided),
        fmt_opt_f64(s.sign_flip_symmetry_err),
    )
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

fn kendall_tau(xs: &[f64], ys: &[f64]) -> f64 {
    let n = xs.len();
    if n < 2 || ys.len() != n {
        return 0.0;
    }
    let mut num = 0.0_f64;
    for i in 0..n {
        for j in (i + 1)..n {
            let sx = if xs[i] < xs[j] {
                1.0
            } else if xs[j] < xs[i] {
                -1.0
            } else {
                0.0
            };
            let sy = if ys[i] < ys[j] {
                1.0
            } else if ys[j] < ys[i] {
                -1.0
            } else {
                0.0
            };
            num += sx * sy;
        }
    }
    let denom = ((n * (n - 1)) as f64) * 0.5;
    num / denom
}

struct ConcordanceRow {
    label: String,
    n: usize,
    pearson_r: f64,
    spearman_rho: f64,
    kendall_tau: f64,
}

fn concordance_row(label: &str, xs: &[f64], ys: &[f64]) -> ConcordanceRow {
    ConcordanceRow {
        label: label.to_string(),
        n: xs.len(),
        pearson_r: pearson_corr(xs, ys),
        spearman_rho: spearman_corr(xs, ys),
        kendall_tau: kendall_tau(xs, ys),
    }
}

fn format_concordance_json(c: &ConcordanceRow) -> String {
    format!(
        "{{\"label\":\"{}\",\"n\":{},\"pearson_r\":{},\"spearman_rho\":{},\"kendall_tau\":{}}}",
        json_escape(&c.label),
        c.n,
        fmt_f64(c.pearson_r),
        fmt_f64(c.spearman_rho),
        fmt_f64(c.kendall_tau),
    )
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

fn stouffer_meta_z(weights: &[f64], zs: &[f64]) -> (f64, f64, f64) {
    let w2: f64 = weights.iter().map(|w| w * w).sum();
    if w2 <= 0.0 {
        return (0.0, 0.0, 0.0);
    }
    let denom = w2.sqrt();
    let num: f64 = weights.iter().zip(zs.iter()).map(|(w, z)| w * z).sum();
    let z_meta = num / denom;
    let unit_var_sum: f64 = weights.iter().map(|w| (w / denom).powi(2)).sum();
    let sum_z_sq: f64 = zs.iter().map(|z| z * z).sum();
    (z_meta, unit_var_sum, sum_z_sq)
}

// =================================================================================================
// Fast Stack-Allocated Cholesky SPD, Gaussian MI/CMI, Exhaustive B_int & Exact Laminar Audit
// =================================================================================================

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
                return Err(format!("non-finite entry at ({i},{j})"));
            }
            flat[i * dim + j] = v;
            flat[j * dim + i] = v;
            idx += 1;
        }
    }
    Ok(flat)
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
    let mut l = [0.0_f64; 256];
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
                if d < min_diag {
                    min_diag = d;
                }
                log_det += 2.0 * d.ln();
            } else {
                l[i_off + j] = sum / l[j_off + j];
            }
        }
    }
    Ok((log_det, min_diag))
}

fn gaussian_mi_flat(flat: &[f64], stride: usize, a: &[usize], b: &[usize]) -> Result<f64, String> {
    if a.is_empty() || b.is_empty() {
        return Ok(0.0);
    }
    let mut ab = Vec::with_capacity(a.len() + b.len());
    ab.extend_from_slice(a);
    ab.extend_from_slice(b);
    let ld_a = cholesky_log_det_subset_flat(flat, stride, a)?.0;
    let ld_b = cholesky_log_det_subset_flat(flat, stride, b)?.0;
    let ld_ab = cholesky_log_det_subset_flat(flat, stride, &ab)?.0;
    Ok(0.5 * (ld_a + ld_b - ld_ab))
}

fn exact_b_int_flat(flat: &[f64], stride: usize, subset: &[usize]) -> Result<(f64, usize), String> {
    let k = subset.len();
    if k < 2 {
        return Ok((0.0, 0));
    }
    let ld_all = cholesky_log_det_subset_flat(flat, stride, subset)?.0;
    let total_cuts = (1_usize << (k - 1)) - 1;
    let mut min_mi = f64::INFINITY;
    let mut x_buf = [0_usize; 16];
    let mut y_buf = [0_usize; 16];
    for mask in 0..total_cuts {
        let mut nx = 0_usize;
        let mut ny = 0_usize;
        x_buf[nx] = subset[0];
        nx += 1;
        for bit in 0..(k - 1) {
            if (mask & (1 << bit)) != 0 {
                x_buf[nx] = subset[bit + 1];
                nx += 1;
            } else {
                y_buf[ny] = subset[bit + 1];
                ny += 1;
            }
        }
        let ld_x = cholesky_log_det_subset_flat(flat, stride, &x_buf[..nx])?.0;
        let ld_y = cholesky_log_det_subset_flat(flat, stride, &y_buf[..ny])?.0;
        let mi = 0.5 * (ld_x + ld_y - ld_all);
        if mi < min_mi {
            min_mi = mi;
        }
    }
    Ok((min_mi.max(0.0), total_cuts))
}

fn triple_ssa_cmi_summary_flat(
    flat: &[f64],
    stride: usize,
    subset: &[usize],
) -> Result<(f64, f64, f64, usize), String> {
    let n = subset.len();
    let mut min_cmi = f64::INFINITY;
    let mut max_cmi = f64::NEG_INFINITY;
    let mut sum_cmi = 0.0_f64;
    let mut count = 0_usize;
    for j in 0..n {
        let cj = subset[j];
        let ld_b = cholesky_log_det_subset_flat(flat, stride, &[cj])?.0;
        for i in 0..n {
            if i == j {
                continue;
            }
            let ci = subset[i];
            let ld_ab = cholesky_log_det_subset_flat(flat, stride, &[ci, cj])?.0;
            for k in (i + 1)..n {
                if k == j {
                    continue;
                }
                let ck = subset[k];
                let ld_bc = cholesky_log_det_subset_flat(flat, stride, &[cj, ck])?.0;
                let ld_abc = cholesky_log_det_subset_flat(flat, stride, &[ci, cj, ck])?.0;
                let cmi = 0.5 * (ld_ab + ld_bc - ld_b - ld_abc);
                if cmi < min_cmi {
                    min_cmi = cmi;
                }
                if cmi > max_cmi {
                    max_cmi = cmi;
                }
                sum_cmi += cmi;
                count += 1;
            }
        }
    }
    let mean_cmi = if count > 0 {
        sum_cmi / (count as f64)
    } else {
        0.0
    };
    Ok((min_cmi, max_cmi, mean_cmi, count))
}

fn exact_laminar_audit_flat(
    flat: &[f64],
    stride: usize,
    subset: &[usize],
) -> Result<(usize, usize), String> {
    let n = subset.len();
    let total_masks = 1_usize << n;
    let mut log_dets = vec![0.0_f64; total_masks];
    let mut idx_buf = [0_usize; 16];
    for mask in 1..total_masks {
        let mut len = 0_usize;
        for i in 0..n {
            if (mask & (1 << i)) != 0 {
                idx_buf[len] = subset[i];
                len += 1;
            }
        }
        log_dets[mask] = cholesky_log_det_subset_flat(flat, stride, &idx_buf[..len])?.0;
    }
    let full_mask = total_masks - 1;
    let ld_full = log_dets[full_mask];

    let mut autonomous = Vec::new();
    for mask in 1..full_mask {
        if (mask.count_ones() as usize) < 2 {
            continue;
        }
        let comp = full_mask ^ mask;
        let e_ext = 0.5 * (log_dets[mask] + log_dets[comp] - ld_full);
        let mut b_int = f64::INFINITY;
        let mut sub = (mask - 1) & mask;
        while sub > 0 {
            let other = mask ^ sub;
            if sub < other {
                let mi = 0.5 * (log_dets[sub] + log_dets[other] - log_dets[mask]);
                if mi < b_int {
                    b_int = mi;
                }
            }
            sub = (sub - 1) & mask;
        }
        if b_int > e_ext + 1e-12 {
            autonomous.push(mask);
        }
    }

    let mut overlaps = 0_usize;
    for i in 0..autonomous.len() {
        for j in (i + 1)..autonomous.len() {
            let a = autonomous[i];
            let b = autonomous[j];
            let disjoint = (a & b) == 0;
            let a_sub_b = (a & b) == a;
            let b_sub_a = (a & b) == b;
            if !disjoint && !a_sub_b && !b_sub_a {
                overlaps += 1;
            }
        }
    }
    Ok((autonomous.len(), overlaps))
}

fn graded_unity(margin: f64, cap: f64) -> f64 {
    if cap <= 0.0 {
        return 0.0;
    }
    (margin / cap).clamp(0.0, 1.0)
}

// =================================================================================================
// Cohort 1A: OpenNeuro ds005620 REAL HUMAN TMS-EEG PCI_st Analysis
// =================================================================================================

struct TmsCondMetrics {
    bids_tag: String,
    good_scalp_channels: usize,
    n_trials_raw: usize,
    n_trials_kept: usize,
    max_pulse_align_err_samples: usize,
    gmfp_base_uv: f64,
    gmfp_resp_uv: f64,
    gmfp_ratio: f64,
    max_abs_early_16ms_uv: f64,
    total_components_99pct: usize,
    n_comp_primary: usize,
    n_comp_snr_pow3: usize,
    n_comp_snr_rms3: usize,
    pci_st_primary: f64,
    pci_st_snr_pow3: f64,
    pci_st_snr_rms3: f64,
    pci_st_all_99pct: f64,
    pci_st_delayed_32ms: f64,
    pci_st_delayed_40ms: f64,
    max_scale_invariance_err: f64,
    flat_control_pci_st: f64,
}

struct TmsSubjectResult {
    subject_id: String,
    awake: TmsCondMetrics,
    propofol: TmsCondMetrics,
    delta_pci_st_primary: f64,
    delta_gmfp_ratio: f64,
}

struct TmsCohortResult {
    doi: String,
    license: String,
    subject_count: usize,
    global_max_scale_invariance_err: f64,
    global_max_flat_control_pci: f64,
    self_baseline_control_max_pci: f64,
    early_decay_uv_threshold: f64,
    no_decay_clean_subject_ids: Vec<String>,
    early_decay_flagged_subject_ids: Vec<String>,
    subjects: Vec<TmsSubjectResult>,
    paired_pci_st_primary: ExactPairedStats,
    paired_pci_st_snr_pow3: ExactPairedStats,
    paired_pci_st_snr_rms3: ExactPairedStats,
    paired_pci_st_all_99pct: ExactPairedStats,
    paired_pci_st_delayed_32ms: ExactPairedStats,
    paired_pci_st_delayed_40ms: ExactPairedStats,
    paired_pci_st_no_decay_clean10: ExactPairedStats,
    paired_pci_st_no_decay_clean10_delayed_32ms: ExactPairedStats,
    paired_n_comp_primary: ExactPairedStats,
    paired_gmfp_ratio: ExactPairedStats,
    paired_gmfp_base_uv: ExactPairedStats,
    paired_gmfp_resp_uv: ExactPairedStats,
}

fn analyze_tms_condition(cond_obj: &JsonVal) -> Result<(TmsCondMetrics, f64), String> {
    let bids_tag = cond_obj.get("bids_tag")?.as_str()?.to_string();
    let good_scalp_channels = cond_obj.get("good_scalp_channels")?.as_usize()?;
    let n_trials_raw = cond_obj.get("n_trials_raw")?.as_usize()?;
    let n_trials_kept = cond_obj.get("n_trials_kept")?.as_usize()?;
    let max_pulse_align_err_samples = cond_obj.get("max_pulse_align_err_samples")?.as_usize()?;
    let gmfp_base_uv = cond_obj.get("gmfp_base_uv")?.as_f64()?;
    let gmfp_resp_uv = cond_obj.get("gmfp_resp_uv")?.as_f64()?;
    let gmfp_ratio = cond_obj.get("gmfp_ratio")?.as_f64()?;
    let comps = cond_obj.get("components")?.as_arr()?;

    let mut pci_primary = 0.0_f64;
    let mut pci_pow3 = 0.0_f64;
    let mut pci_rms3 = 0.0_f64;
    let mut pci_all = 0.0_f64;
    let mut pci_d32 = 0.0_f64;
    let mut pci_d40 = 0.0_f64;
    let mut max_early_16ms = 0.0_f64;
    let mut n_primary = 0_usize;
    let mut n_pow3 = 0_usize;
    let mut n_rms3 = 0_usize;
    let mut max_scale_err = 0.0_f64;
    let mut max_flat_pci = 0.0_f64;
    let mut max_self_base_pci = 0.0_f64;

    for (idx, c) in comps.iter().enumerate() {
        let base_uv = c.get("base_uv")?.as_f64_vec()?;
        let resp_uv = c.get("resp_uv")?.as_f64_vec()?;
        let snr_rms = c.get("snr_rms")?.as_f64()?;
        let snr_power = c.get("snr_power")?.as_f64()?;

        if let Some(&first_v) = resp_uv.first() {
            if first_v.abs() > max_early_16ms {
                max_early_16ms = first_v.abs();
            }
        }

        let dnst = pci_st_component(&base_uv, &resp_uv, PCI_K_ST, PCI_N_STEPS);
        pci_all += dnst;
        if snr_rms >= PCI_MIN_SNR_PRIMARY {
            pci_primary += dnst;
            n_primary += 1;
            if resp_uv.len() > 3 {
                pci_d32 += pci_st_component(&base_uv, &resp_uv[2..], PCI_K_ST, PCI_N_STEPS);
                pci_d40 += pci_st_component(&base_uv, &resp_uv[3..], PCI_K_ST, PCI_N_STEPS);
            }
        }
        if snr_power >= 3.0 {
            pci_pow3 += dnst;
            n_pow3 += 1;
        }
        if snr_rms >= 3.0 {
            pci_rms3 += dnst;
            n_rms3 += 1;
        }

        // Exact uniform positive gain scale-invariance check (alpha = 3.7)
        let base_scaled: Vec<f64> = base_uv.iter().map(|v| v * 3.7).collect();
        let resp_scaled: Vec<f64> = resp_uv.iter().map(|v| v * 3.7).collect();
        let dnst_scaled = pci_st_component(&base_scaled, &resp_scaled, PCI_K_ST, PCI_N_STEPS);
        let s_err = (dnst - dnst_scaled).abs();
        if s_err > max_scale_err {
            max_scale_err = s_err;
        }

        if idx == 0 {
            let flat_resp = vec![4.2_f64; resp_uv.len()];
            let flat_pci = pci_st_component(&base_uv, &flat_resp, PCI_K_ST, PCI_N_STEPS);
            if flat_pci > max_flat_pci {
                max_flat_pci = flat_pci;
            }
            let self_slice = &base_uv[..resp_uv.len().min(base_uv.len())];
            let self_pci = pci_st_component(&base_uv, self_slice, PCI_K_ST, PCI_N_STEPS);
            if self_pci > max_self_base_pci {
                max_self_base_pci = self_pci;
            }
        }
    }

    Ok((
        TmsCondMetrics {
            bids_tag,
            good_scalp_channels,
            n_trials_raw,
            n_trials_kept,
            max_pulse_align_err_samples,
            gmfp_base_uv,
            gmfp_resp_uv,
            gmfp_ratio,
            max_abs_early_16ms_uv: max_early_16ms,
            total_components_99pct: comps.len(),
            n_comp_primary: n_primary,
            n_comp_snr_pow3: n_pow3,
            n_comp_snr_rms3: n_rms3,
            pci_st_primary: pci_primary,
            pci_st_snr_pow3: pci_pow3,
            pci_st_snr_rms3: pci_rms3,
            pci_st_all_99pct: pci_all,
            pci_st_delayed_32ms: pci_d32,
            pci_st_delayed_40ms: pci_d40,
            max_scale_invariance_err: max_scale_err,
            flat_control_pci_st: max_flat_pci,
        },
        max_self_base_pci,
    ))
}

fn run_cohort1a_tms_pci(data_dir: &Path) -> Result<TmsCohortResult, String> {
    let path = data_dir.join("ds005620-tms-pci.json");
    let raw = fs::read_to_string(&path)
        .map_err(|e| format!("failed reading {}: {e}", path.display()))?;
    let root = parse_json(&raw)?;
    let doi = root.get("doi")?.as_str()?.to_string();
    let license = root.get("license")?.as_str()?.to_string();
    let subjects_arr = root.get("subjects")?.as_arr()?;

    let mut subjects = Vec::with_capacity(subjects_arr.len());
    let mut global_scale_err = 0.0_f64;
    let mut global_flat_pci = 0.0_f64;
    let mut max_self_base = 0.0_f64;

    for s_val in subjects_arr {
        let subject_id = s_val.get("subject_id")?.as_str()?.to_string();
        let (awake, sb_a) = analyze_tms_condition(s_val.get("awake_tms")?)?;
        let (propofol, sb_p) = analyze_tms_condition(s_val.get("propofol_tms")?)?;
        global_scale_err = global_scale_err
            .max(awake.max_scale_invariance_err)
            .max(propofol.max_scale_invariance_err);
        global_flat_pci = global_flat_pci
            .max(awake.flat_control_pci_st)
            .max(propofol.flat_control_pci_st);
        max_self_base = max_self_base.max(sb_a).max(sb_p);
        let delta_pci = propofol.pci_st_primary - awake.pci_st_primary;
        let delta_gmfp = propofol.gmfp_ratio - awake.gmfp_ratio;
        subjects.push(TmsSubjectResult {
            subject_id,
            awake,
            propofol,
            delta_pci_st_primary: delta_pci,
            delta_gmfp_ratio: delta_gmfp,
        });
    }

    let col = |f: fn(&TmsCondMetrics) -> f64| -> (Vec<f64>, Vec<f64>) {
        (
            subjects.iter().map(|s| f(&s.awake)).collect(),
            subjects.iter().map(|s| f(&s.propofol)).collect(),
        )
    };
    let (a, b) = col(|c| c.pci_st_primary);
    let paired_pci_st_primary = paired_exact_stats(&a, &b);
    let (a, b) = col(|c| c.pci_st_snr_pow3);
    let paired_pci_st_snr_pow3 = paired_exact_stats(&a, &b);
    let (a, b) = col(|c| c.pci_st_snr_rms3);
    let paired_pci_st_snr_rms3 = paired_exact_stats(&a, &b);
    let (a, b) = col(|c| c.pci_st_all_99pct);
    let paired_pci_st_all_99pct = paired_exact_stats(&a, &b);
    let (a, b) = col(|c| c.pci_st_delayed_32ms);
    let paired_pci_st_delayed_32ms = paired_exact_stats(&a, &b);
    let (a, b) = col(|c| c.pci_st_delayed_40ms);
    let paired_pci_st_delayed_40ms = paired_exact_stats(&a, &b);

    let mut no_decay_clean_subject_ids = Vec::new();
    let mut early_decay_flagged_subject_ids = Vec::new();
    let mut clean_a = Vec::new();
    let mut clean_b = Vec::new();
    let mut clean_d32_a = Vec::new();
    let mut clean_d32_b = Vec::new();
    for s in &subjects {
        let peak16 = s.awake.max_abs_early_16ms_uv.max(s.propofol.max_abs_early_16ms_uv);
        if peak16 <= PCI_EARLY_DECAY_UV_THRESHOLD {
            no_decay_clean_subject_ids.push(s.subject_id.clone());
            clean_a.push(s.awake.pci_st_primary);
            clean_b.push(s.propofol.pci_st_primary);
            clean_d32_a.push(s.awake.pci_st_delayed_32ms);
            clean_d32_b.push(s.propofol.pci_st_delayed_32ms);
        } else {
            early_decay_flagged_subject_ids.push(s.subject_id.clone());
        }
    }
    let paired_pci_st_no_decay_clean10 = paired_exact_stats(&clean_a, &clean_b);
    let paired_pci_st_no_decay_clean10_delayed_32ms = paired_exact_stats(&clean_d32_a, &clean_d32_b);

    let (a, b) = col(|c| c.n_comp_primary as f64);
    let paired_n_comp_primary = paired_exact_stats(&a, &b);
    let (a, b) = col(|c| c.gmfp_ratio);
    let paired_gmfp_ratio = paired_exact_stats(&a, &b);
    let (a, b) = col(|c| c.gmfp_base_uv);
    let paired_gmfp_base_uv = paired_exact_stats(&a, &b);
    let (a, b) = col(|c| c.gmfp_resp_uv);
    let paired_gmfp_resp_uv = paired_exact_stats(&a, &b);

    Ok(TmsCohortResult {
        doi,
        license,
        subject_count: subjects.len(),
        global_max_scale_invariance_err: global_scale_err,
        global_max_flat_control_pci: global_flat_pci,
        self_baseline_control_max_pci: max_self_base,
        early_decay_uv_threshold: PCI_EARLY_DECAY_UV_THRESHOLD,
        no_decay_clean_subject_ids,
        early_decay_flagged_subject_ids,
        subjects,
        paired_pci_st_primary,
        paired_pci_st_snr_pow3,
        paired_pci_st_snr_rms3,
        paired_pci_st_all_99pct,
        paired_pci_st_delayed_32ms,
        paired_pci_st_delayed_40ms,
        paired_pci_st_no_decay_clean10,
        paired_pci_st_no_decay_clean10_delayed_32ms,
        paired_n_comp_primary,
        paired_gmfp_ratio,
        paired_gmfp_base_uv,
        paired_gmfp_resp_uv,
    })
}

// =================================================================================================
// Cohort 1B: OpenNeuro ds005620 FULL Resting Propofol vs Awake Cohort (N ~ 19, N_emg = 10)
// =================================================================================================

struct RestCondMetrics {
    channel_count: usize,
    min_chol_diag: f64,
    car_min_chol_diag: f64,
    b_int_scalp_12: f64,
    car_b_int_scalp_12: f64,
    i_lr_nats: f64,
    car_i_lr_nats: f64,
    e_ext_veog_only: f64,
    e_ext_heog_only: f64,
    e_ext_eog_pair: f64,
    e_ext_emg_only: Option<f64>,
    e_ext_all3: Option<f64>,
    eog_fraction_of_all3: Option<f64>,
    margin_eog: f64,
    margin_emg_only: Option<f64>,
    margin_all3: Option<f64>,
    graded_unity_emg_only: Option<f64>,
    car_e_ext_veog_only: f64,
    car_e_ext_heog_only: f64,
    car_e_ext_eog_pair: f64,
    car_e_ext_emg_only: Option<f64>,
    car_e_ext_all3: Option<f64>,
    car_eog_fraction_of_all3: Option<f64>,
    car_margin_eog: f64,
    car_margin_emg_only: Option<f64>,
    car_margin_all3: Option<f64>,
    car_graded_unity_emg_only: Option<f64>,
    min_ssa_cmi_nats: f64,
    max_ssa_cmi_nats: f64,
    car_min_ssa_cmi_nats: f64,
    car_max_ssa_cmi_nats: f64,
    laminar_overlaps: Option<usize>,
    car_laminar_overlaps: Option<usize>,
    delta_power_uv2: f64,
    alpha_power_uv2: f64,
    delta_to_alpha_ratio: f64,
    log_delta_to_alpha: f64,
}

struct RestSubjectResult {
    subject_id: String,
    has_emg: bool,
    awake: RestCondMetrics,
    propofol: RestCondMetrics,
}

struct RestCohortResult {
    doi: String,
    license: String,
    subject_count: usize,
    emg_subject_count: usize,
    global_min_ssa_cmi_nats: f64,
    global_min_ssa_cmi_car_nats: f64,
    total_laminar_overlaps: Option<usize>,
    total_laminar_overlaps_car: Option<usize>,
    subjects: Vec<RestSubjectResult>,
    paired_all_i_lr: ExactPairedStats,
    paired_all_b_int: ExactPairedStats,
    paired_all_e_ext_eog: ExactPairedStats,
    paired_all_e_ext_veog: ExactPairedStats,
    paired_all_e_ext_heog: ExactPairedStats,
    paired_all_margin_eog: ExactPairedStats,
    paired_all_car_i_lr: ExactPairedStats,
    paired_all_car_b_int: ExactPairedStats,
    paired_all_car_e_ext_eog: ExactPairedStats,
    paired_all_car_margin_eog: ExactPairedStats,
    paired_all_alpha_power: ExactPairedStats,
    paired_all_delta_power: ExactPairedStats,
    paired_all_log_delta_to_alpha: ExactPairedStats,
    paired_emg_e_ext_all3: ExactPairedStats,
    paired_emg_e_ext_emg_only: ExactPairedStats,
    paired_emg_margin_all3: ExactPairedStats,
    paired_emg_margin_emg_only: ExactPairedStats,
    paired_emg_car_e_ext_all3: ExactPairedStats,
    paired_emg_car_e_ext_emg_only: ExactPairedStats,
    paired_emg_car_margin_all3: ExactPairedStats,
    paired_emg_car_margin_emg_only: ExactPairedStats,
    mean_eog_frac_awake_emg_subset: f64,
    mean_eog_frac_propofol_emg_subset: f64,
    mean_eog_frac_car_awake_emg_subset: f64,
    mean_eog_frac_car_propofol_emg_subset: f64,
    awake_pos_unity_car_emg: usize,
}

fn analyze_rest_condition(
    cond_obj: &JsonVal,
    has_emg: bool,
    scalp: &[usize],
    hemi_l: &[usize],
    hemi_r: &[usize],
    cap_uni: f64,
    cap_car: f64,
    run_laminar: bool,
) -> Result<RestCondMetrics, String> {
    let dim = cond_obj.get("channel_count")?.as_usize()?;
    let expected_dim = if has_emg { 15 } else { 14 };
    if dim != expected_dim {
        return Err(format!("expected {expected_dim} channels, got {dim}"));
    }
    let ut = cond_obj.get("corr_ut")?.as_f64_vec()?;
    let car_ut = cond_obj.get("corr_car_ut")?.as_f64_vec()?;
    let flat = unpack_corr_upper_tri(&ut, dim)?;
    let flat_car = unpack_corr_upper_tri(&car_ut, dim)?;
    let full_idxs: Vec<usize> = (0..dim).collect();
    let (_, min_chol_diag) = cholesky_log_det_subset_flat(&flat, dim, &full_idxs)?;
    let (_, car_min_chol_diag) = cholesky_log_det_subset_flat(&flat_car, dim, &full_idxs)?;

    let (b_int_scalp_12, _) = exact_b_int_flat(&flat, dim, scalp)?;
    let (car_b_int_scalp_12, _) = exact_b_int_flat(&flat_car, dim, scalp)?;
    let i_lr_nats = gaussian_mi_flat(&flat, dim, hemi_l, hemi_r)?;
    let car_i_lr_nats = gaussian_mi_flat(&flat_car, dim, hemi_l, hemi_r)?;

    let e_ext_veog_only = gaussian_mi_flat(&flat, dim, scalp, &[12])?;
    let e_ext_heog_only = gaussian_mi_flat(&flat, dim, scalp, &[13])?;
    let e_ext_eog_pair = gaussian_mi_flat(&flat, dim, scalp, &[12, 13])?;
    let margin_eog = b_int_scalp_12 - e_ext_eog_pair;

    let car_e_ext_veog_only = gaussian_mi_flat(&flat_car, dim, scalp, &[12])?;
    let car_e_ext_heog_only = gaussian_mi_flat(&flat_car, dim, scalp, &[13])?;
    let car_e_ext_eog_pair = gaussian_mi_flat(&flat_car, dim, scalp, &[12, 13])?;
    let car_margin_eog = car_b_int_scalp_12 - car_e_ext_eog_pair;

    let (
        e_ext_emg_only,
        e_ext_all3,
        eog_fraction_of_all3,
        margin_emg_only,
        margin_all3,
        graded_unity_emg_only,
        car_e_ext_emg_only,
        car_e_ext_all3,
        car_eog_fraction_of_all3,
        car_margin_emg_only,
        car_margin_all3,
        car_graded_unity_emg_only,
    ) = if has_emg {
        let emg = gaussian_mi_flat(&flat, dim, scalp, &[14])?;
        let all3 = gaussian_mi_flat(&flat, dim, scalp, &[12, 13, 14])?;
        let frac = if all3 > 1e-12 { e_ext_eog_pair / all3 } else { 0.0 };
        let m_emg = b_int_scalp_12 - emg;
        let m_all = b_int_scalp_12 - all3;
        let u_emg = graded_unity(m_emg, cap_uni);

        let c_emg = gaussian_mi_flat(&flat_car, dim, scalp, &[14])?;
        let c_all3 = gaussian_mi_flat(&flat_car, dim, scalp, &[12, 13, 14])?;
        let c_frac = if c_all3 > 1e-12 { car_e_ext_eog_pair / c_all3 } else { 0.0 };
        let cm_emg = car_b_int_scalp_12 - c_emg;
        let cm_all = car_b_int_scalp_12 - c_all3;
        let cu_emg = graded_unity(cm_emg, cap_car);
        (
            Some(emg),
            Some(all3),
            Some(frac),
            Some(m_emg),
            Some(m_all),
            Some(u_emg),
            Some(c_emg),
            Some(c_all3),
            Some(c_frac),
            Some(cm_emg),
            Some(cm_all),
            Some(cu_emg),
        )
    } else {
        (None, None, None, None, None, None, None, None, None, None, None, None)
    };

    let (min_ssa_cmi_nats, max_ssa_cmi_nats, _, _) =
        triple_ssa_cmi_summary_flat(&flat, dim, scalp)?;
    let (car_min_ssa_cmi_nats, car_max_ssa_cmi_nats, _, _) =
        triple_ssa_cmi_summary_flat(&flat_car, dim, scalp)?;

    let (laminar_overlaps, car_laminar_overlaps) = if run_laminar {
        let (_, o1) = exact_laminar_audit_flat(&flat, dim, scalp)?;
        let (_, o2) = exact_laminar_audit_flat(&flat_car, dim, scalp)?;
        (Some(o1), Some(o2))
    } else {
        (None, None)
    };

    let bp = cond_obj.get("bandpower_scalp_mean_uv2")?;
    let delta_power_uv2 = bp.get("delta_1_4hz")?.as_f64()?;
    let alpha_power_uv2 = bp.get("alpha_8_13hz")?.as_f64()?;
    let delta_to_alpha_ratio = bp.get("delta_to_alpha_ratio")?.as_f64()?;
    let log_delta_to_alpha = bp.get("log_delta_to_alpha")?.as_f64()?;

    Ok(RestCondMetrics {
        channel_count: dim,
        min_chol_diag,
        car_min_chol_diag,
        b_int_scalp_12,
        car_b_int_scalp_12,
        i_lr_nats,
        car_i_lr_nats,
        e_ext_veog_only,
        e_ext_heog_only,
        e_ext_eog_pair,
        e_ext_emg_only,
        e_ext_all3,
        eog_fraction_of_all3,
        margin_eog,
        margin_emg_only,
        margin_all3,
        graded_unity_emg_only,
        car_e_ext_veog_only,
        car_e_ext_heog_only,
        car_e_ext_eog_pair,
        car_e_ext_emg_only,
        car_e_ext_all3,
        car_eog_fraction_of_all3,
        car_margin_eog,
        car_margin_emg_only,
        car_margin_all3,
        car_graded_unity_emg_only,
        min_ssa_cmi_nats,
        max_ssa_cmi_nats,
        car_min_ssa_cmi_nats,
        car_max_ssa_cmi_nats,
        laminar_overlaps,
        car_laminar_overlaps,
        delta_power_uv2,
        alpha_power_uv2,
        delta_to_alpha_ratio,
        log_delta_to_alpha,
    })
}

fn run_cohort1b_rest_full(data_dir: &Path, run_laminar: bool) -> Result<RestCohortResult, String> {
    let path = data_dir.join("ds005620-propofol-full-cov.json");
    let raw = fs::read_to_string(&path)
        .map_err(|e| format!("failed reading {}: {e}", path.display()))?;
    let root = parse_json(&raw)?;
    let doi = root.get("doi")?.as_str()?.to_string();
    let license = root.get("license")?.as_str()?.to_string();
    let scalp = root.get("scalp_channels")?.as_usize_vec()?;
    let hemi_l = root.get("hemisphere_left")?.as_usize_vec()?;
    let hemi_r = root.get("hemisphere_right")?.as_usize_vec()?;
    let subjects_arr = root.get("subjects")?.as_arr()?;

    let mut subjects = Vec::with_capacity(subjects_arr.len());
    let mut g_min_ssa = f64::INFINITY;
    let mut g_min_ssa_car = f64::INFINITY;
    let mut tot_overlaps = 0_usize;
    let mut tot_overlaps_car = 0_usize;

    for s_val in subjects_arr {
        let subject_id = s_val.get("subject_id")?.as_str()?.to_string();
        let has_emg = s_val.get("has_emg")?.as_bool()?;
        let aw_obj = s_val.get("awake_ec")?;
        let pr_obj = s_val.get("propofol_sedation")?;

        let dim = aw_obj.get("channel_count")?.as_usize()?;
        let aw_flat = unpack_corr_upper_tri(&aw_obj.get("corr_ut")?.as_f64_vec()?, dim)?;
        let aw_car_flat = unpack_corr_upper_tri(&aw_obj.get("corr_car_ut")?.as_f64_vec()?, dim)?;
        let cap_uni = exact_b_int_flat(&aw_flat, dim, &scalp)?.0.max(1e-6);
        let cap_car = exact_b_int_flat(&aw_car_flat, dim, &scalp)?.0.max(1e-6);

        let awake =
            analyze_rest_condition(aw_obj, has_emg, &scalp, &hemi_l, &hemi_r, cap_uni, cap_car, run_laminar)?;
        let propofol =
            analyze_rest_condition(pr_obj, has_emg, &scalp, &hemi_l, &hemi_r, cap_uni, cap_car, run_laminar)?;

        g_min_ssa = g_min_ssa.min(awake.min_ssa_cmi_nats).min(propofol.min_ssa_cmi_nats);
        g_min_ssa_car = g_min_ssa_car
            .min(awake.car_min_ssa_cmi_nats)
            .min(propofol.car_min_ssa_cmi_nats);
        tot_overlaps += awake.laminar_overlaps.unwrap_or(0) + propofol.laminar_overlaps.unwrap_or(0);
        tot_overlaps_car +=
            awake.car_laminar_overlaps.unwrap_or(0) + propofol.car_laminar_overlaps.unwrap_or(0);

        subjects.push(RestSubjectResult {
            subject_id,
            has_emg,
            awake,
            propofol,
        });
    }

    let col_all = |f: fn(&RestCondMetrics) -> f64| -> ExactPairedStats {
        let a: Vec<f64> = subjects.iter().map(|s| f(&s.awake)).collect();
        let b: Vec<f64> = subjects.iter().map(|s| f(&s.propofol)).collect();
        paired_exact_stats(&a, &b)
    };

    let emg_subs: Vec<&RestSubjectResult> = subjects.iter().filter(|s| s.has_emg).collect();
    let col_emg = |f: fn(&RestCondMetrics) -> Option<f64>| -> ExactPairedStats {
        let a: Vec<f64> = emg_subs.iter().map(|s| f(&s.awake).unwrap_or(0.0)).collect();
        let b: Vec<f64> = emg_subs.iter().map(|s| f(&s.propofol).unwrap_or(0.0)).collect();
        paired_exact_stats(&a, &b)
    };

    let mean_eog_frac_awake_emg_subset = mean_vec(
        &emg_subs
            .iter()
            .filter_map(|s| s.awake.eog_fraction_of_all3)
            .collect::<Vec<_>>(),
    );
    let mean_eog_frac_propofol_emg_subset = mean_vec(
        &emg_subs
            .iter()
            .filter_map(|s| s.propofol.eog_fraction_of_all3)
            .collect::<Vec<_>>(),
    );
    let mean_eog_frac_car_awake_emg_subset = mean_vec(
        &emg_subs
            .iter()
            .filter_map(|s| s.awake.car_eog_fraction_of_all3)
            .collect::<Vec<_>>(),
    );
    let mean_eog_frac_car_propofol_emg_subset = mean_vec(
        &emg_subs
            .iter()
            .filter_map(|s| s.propofol.car_eog_fraction_of_all3)
            .collect::<Vec<_>>(),
    );
    let awake_pos_unity_car_emg = emg_subs
        .iter()
        .filter(|s| s.awake.car_graded_unity_emg_only.unwrap_or(0.0) > 0.0)
        .count();

    Ok(RestCohortResult {
        doi,
        license,
        subject_count: subjects.len(),
        emg_subject_count: emg_subs.len(),
        global_min_ssa_cmi_nats: g_min_ssa,
        global_min_ssa_cmi_car_nats: g_min_ssa_car,
        total_laminar_overlaps: if run_laminar { Some(tot_overlaps) } else { None },
        total_laminar_overlaps_car: if run_laminar { Some(tot_overlaps_car) } else { None },
        paired_all_i_lr: col_all(|c| c.i_lr_nats),
        paired_all_b_int: col_all(|c| c.b_int_scalp_12),
        paired_all_e_ext_eog: col_all(|c| c.e_ext_eog_pair),
        paired_all_e_ext_veog: col_all(|c| c.e_ext_veog_only),
        paired_all_e_ext_heog: col_all(|c| c.e_ext_heog_only),
        paired_all_margin_eog: col_all(|c| c.margin_eog),
        paired_all_car_i_lr: col_all(|c| c.car_i_lr_nats),
        paired_all_car_b_int: col_all(|c| c.car_b_int_scalp_12),
        paired_all_car_e_ext_eog: col_all(|c| c.car_e_ext_eog_pair),
        paired_all_car_margin_eog: col_all(|c| c.car_margin_eog),
        paired_all_alpha_power: col_all(|c| c.alpha_power_uv2),
        paired_all_delta_power: col_all(|c| c.delta_power_uv2),
        paired_all_log_delta_to_alpha: col_all(|c| c.log_delta_to_alpha),
        paired_emg_e_ext_all3: col_emg(|c| c.e_ext_all3),
        paired_emg_e_ext_emg_only: col_emg(|c| c.e_ext_emg_only),
        paired_emg_margin_all3: col_emg(|c| c.margin_all3),
        paired_emg_margin_emg_only: col_emg(|c| c.margin_emg_only),
        paired_emg_car_e_ext_all3: col_emg(|c| c.car_e_ext_all3),
        paired_emg_car_e_ext_emg_only: col_emg(|c| c.car_e_ext_emg_only),
        paired_emg_car_margin_all3: col_emg(|c| c.car_margin_all3),
        paired_emg_car_margin_emg_only: col_emg(|c| c.car_margin_emg_only),
        mean_eog_frac_awake_emg_subset,
        mean_eog_frac_propofol_emg_subset,
        mean_eog_frac_car_awake_emg_subset,
        mean_eog_frac_car_propofol_emg_subset,
        awake_pos_unity_car_emg,
        subjects,
    })
}

// =================================================================================================
// Same-Subject TMS-EEG PCI_st vs Resting-EEG Cross-Correlation Bridge
// =================================================================================================

struct TmsRestBridgeResult {
    overlap_subject_ids: Vec<String>,
    emg_overlap_subject_ids: Vec<String>,
    correlations_all_overlap: Vec<ConcordanceRow>,
    correlations_emg_overlap: Vec<ConcordanceRow>,
}

fn compute_tms_rest_bridge(tms: &TmsCohortResult, rest: &RestCohortResult) -> TmsRestBridgeResult {
    let mut rest_map: HashMap<&str, &RestSubjectResult> = HashMap::new();
    for r in &rest.subjects {
        rest_map.insert(r.subject_id.as_str(), r);
    }

    let mut ids = Vec::new();
    let mut d_pci = Vec::new();
    let mut aw_pci = Vec::new();
    let mut pr_pci = Vec::new();
    let mut d_alpha = Vec::new();
    let mut d_delta = Vec::new();
    let mut d_log_da = Vec::new();
    let mut d_bint_car = Vec::new();
    let mut d_eog_car = Vec::new();
    let mut d_meog_car = Vec::new();
    let mut d_ilr_car = Vec::new();

    let mut emg_ids = Vec::new();
    let mut emg_dpci = Vec::new();
    let mut emg_d_m_emg = Vec::new();
    let mut emg_d_e_emg = Vec::new();
    let mut emg_d_m_emg_car = Vec::new();
    let mut emg_d_e_emg_car = Vec::new();

    for t in &tms.subjects {
        if let Some(&r) = rest_map.get(t.subject_id.as_str()) {
            ids.push(t.subject_id.clone());
            d_pci.push(t.delta_pci_st_primary);
            aw_pci.push(t.awake.pci_st_primary);
            pr_pci.push(t.propofol.pci_st_primary);
            d_alpha.push(r.propofol.alpha_power_uv2 - r.awake.alpha_power_uv2);
            d_delta.push(r.propofol.delta_power_uv2 - r.awake.delta_power_uv2);
            d_log_da.push(r.propofol.log_delta_to_alpha - r.awake.log_delta_to_alpha);
            d_bint_car.push(r.propofol.car_b_int_scalp_12 - r.awake.car_b_int_scalp_12);
            d_eog_car.push(r.propofol.car_e_ext_eog_pair - r.awake.car_e_ext_eog_pair);
            d_meog_car.push(r.propofol.car_margin_eog - r.awake.car_margin_eog);
            d_ilr_car.push(r.propofol.car_i_lr_nats - r.awake.car_i_lr_nats);

            if r.has_emg {
                emg_ids.push(t.subject_id.clone());
                emg_dpci.push(t.delta_pci_st_primary);
                emg_d_m_emg.push(
                    r.propofol.margin_emg_only.unwrap_or(0.0) - r.awake.margin_emg_only.unwrap_or(0.0),
                );
                emg_d_e_emg.push(
                    r.propofol.e_ext_emg_only.unwrap_or(0.0) - r.awake.e_ext_emg_only.unwrap_or(0.0),
                );
                emg_d_m_emg_car.push(
                    r.propofol.car_margin_emg_only.unwrap_or(0.0)
                        - r.awake.car_margin_emg_only.unwrap_or(0.0),
                );
                emg_d_e_emg_car.push(
                    r.propofol.car_e_ext_emg_only.unwrap_or(0.0)
                        - r.awake.car_e_ext_emg_only.unwrap_or(0.0),
                );
            }
        }
    }

    let mut all_corrs = vec![
        concordance_row("delta_pci_vs_delta_alpha", &d_pci, &d_alpha),
        concordance_row("delta_pci_vs_delta_delta", &d_pci, &d_delta),
        concordance_row("delta_pci_vs_delta_log_delta_to_alpha", &d_pci, &d_log_da),
        concordance_row("delta_pci_vs_delta_b_int_car", &d_pci, &d_bint_car),
        concordance_row("delta_pci_vs_delta_e_ext_eog_car", &d_pci, &d_eog_car),
        concordance_row("delta_pci_vs_delta_margin_eog_car", &d_pci, &d_meog_car),
        concordance_row("delta_pci_vs_delta_i_lr_car", &d_pci, &d_ilr_car),
    ];
    // Pooled awake+propofol PCI_st vs resting log(delta/alpha) across 2*N_overlap paired state points
    let mut pooled_pci = Vec::with_capacity(ids.len() * 2);
    let mut pooled_lda = Vec::with_capacity(ids.len() * 2);
    let mut pooled_bint_car = Vec::with_capacity(ids.len() * 2);
    for t in &tms.subjects {
        if let Some(&r) = rest_map.get(t.subject_id.as_str()) {
            pooled_pci.push(t.awake.pci_st_primary);
            pooled_lda.push(r.awake.log_delta_to_alpha);
            pooled_bint_car.push(r.awake.car_b_int_scalp_12);
            pooled_pci.push(t.propofol.pci_st_primary);
            pooled_lda.push(r.propofol.log_delta_to_alpha);
            pooled_bint_car.push(r.propofol.car_b_int_scalp_12);
        }
    }
    all_corrs.push(concordance_row(
        "pooled_states_pci_vs_log_delta_to_alpha",
        &pooled_pci,
        &pooled_lda,
    ));
    all_corrs.push(concordance_row(
        "pooled_states_pci_vs_b_int_car",
        &pooled_pci,
        &pooled_bint_car,
    ));
    let _ = (aw_pci, pr_pci);

    let emg_corrs = vec![
        concordance_row("delta_pci_vs_delta_m_emg", &emg_dpci, &emg_d_m_emg),
        concordance_row("delta_pci_vs_delta_e_ext_emg", &emg_dpci, &emg_d_e_emg),
        concordance_row("delta_pci_vs_delta_m_emg_car", &emg_dpci, &emg_d_m_emg_car),
        concordance_row("delta_pci_vs_delta_e_ext_emg_car", &emg_dpci, &emg_d_e_emg_car),
    ];

    TmsRestBridgeResult {
        overlap_subject_ids: ids,
        emg_overlap_subject_ids: emg_ids,
        correlations_all_overlap: all_corrs,
        correlations_emg_overlap: emg_corrs,
    }
}

// =================================================================================================
// Cohort 2: OpenNeuro ds002721 FULL Affective Music EEG (N = 31, ~1,240 Trials)
// =================================================================================================

struct Ds2721FullSubjectResult {
    subject_id: String,
    trial_count: usize,
    valid_2x2: bool,
    cell_counts: [usize; 4],
    ols_bv_faa: f64,
    ols_ba_faa: f64,
    ols_bv_ft_bg: f64,
    ols_ba_ft_bg: f64,
    ols_bv_even_alpha: f64,
    ols_ba_even_alpha: f64,
    ols_bv_even_beta_gamma: f64,
    ols_ba_even_beta_gamma: f64,
    ols_bv_delta: f64,
    ols_ba_delta: f64,
    ols_bv_theta: f64,
    ols_ba_theta: f64,
    delta_v_faa: Option<f64>,
    delta_a_faa: Option<f64>,
    delta_v_ft_bg: Option<f64>,
    delta_a_ft_bg: Option<f64>,
    delta_v_even_alpha: Option<f64>,
    delta_a_even_alpha: Option<f64>,
    delta_v_even_beta_gamma: Option<f64>,
    delta_a_even_beta_gamma: Option<f64>,
    delta_v_delta: Option<f64>,
    delta_a_delta: Option<f64>,
    delta_v_theta: Option<f64>,
    delta_a_theta: Option<f64>,
    r_pleasant_happy: f64,
    r_pleasant_tender: f64,
    r_pleasant_afraid: f64,
    r_pleasant_angry: f64,
    r_energetic_happy: f64,
    r_energetic_sad: f64,
    r_angry_afraid: f64,
    r_tense_afraid: f64,
    baseline_min_chol: f64,
    baseline_b_int: f64,
    baseline_i_lr: f64,
    baseline_min_ssa: f64,
    baseline_overlaps: Option<usize>,
    music_min_chol: f64,
    music_b_int: f64,
    music_i_lr: f64,
    music_min_ssa: f64,
    music_overlaps: Option<usize>,
}

struct FdrRow {
    name: &'static str,
    p_wilcoxon_dp_two_sided: f64,
    q_bh: f64,
    p_holm: f64,
}

fn format_fdr_row_json(r: &FdrRow) -> String {
    format!(
        "{{\"name\":\"{}\",\"p_wilcoxon_dp_two_sided\":{},\"q_bh\":{},\"p_holm\":{}}}",
        r.name,
        fmt_f64(r.p_wilcoxon_dp_two_sided),
        fmt_f64(r.q_bh),
        fmt_f64(r.p_holm),
    )
}

struct Ds2721FullCohortResult {
    doi: String,
    license: String,
    subject_count: usize,
    valid_2x2_subject_count: usize,
    total_trials: usize,
    trial0_matches: usize,
    trial0_total: usize,
    max_lr_parity_err_faa: f64,
    max_lr_parity_err_ft_bg: f64,
    max_lr_even_err_alpha: f64,
    max_lr_even_err_ft_bg: f64,
    global_min_ssa_cmi_nats: f64,
    total_laminar_overlaps: Option<usize>,
    mean_r_pleasant_happy: f64,
    mean_r_pleasant_tender: f64,
    mean_r_pleasant_afraid: f64,
    mean_r_pleasant_angry: f64,
    mean_r_energetic_happy: f64,
    mean_r_energetic_sad: f64,
    mean_r_angry_afraid: f64,
    mean_r_tense_afraid: f64,
    pos_r_pleasant_happy: usize,
    pos_r_pleasant_tender: usize,
    neg_r_pleasant_afraid: usize,
    neg_r_pleasant_angry: usize,
    pos_r_energetic_happy: usize,
    neg_r_energetic_sad: usize,
    pos_r_angry_afraid: usize,
    pos_r_tense_afraid: usize,
    ols_bv_faa: ExactPairedStats,
    ols_ba_faa: ExactPairedStats,
    ols_bv_ft_bg: ExactPairedStats,
    ols_ba_ft_bg: ExactPairedStats,
    ols_bv_even_alpha: ExactPairedStats,
    ols_ba_even_alpha: ExactPairedStats,
    ols_bv_even_beta_gamma: ExactPairedStats,
    ols_ba_even_beta_gamma: ExactPairedStats,
    ols_bv_delta: ExactPairedStats,
    ols_ba_delta: ExactPairedStats,
    ols_bv_theta: ExactPairedStats,
    ols_ba_theta: ExactPairedStats,
    q2x2_dv_faa: ExactPairedStats,
    q2x2_da_faa: ExactPairedStats,
    q2x2_dv_ft_bg: ExactPairedStats,
    q2x2_da_ft_bg: ExactPairedStats,
    q2x2_dv_even_alpha: ExactPairedStats,
    q2x2_da_even_alpha: ExactPairedStats,
    q2x2_dv_even_beta_gamma: ExactPairedStats,
    q2x2_da_even_beta_gamma: ExactPairedStats,
    q2x2_dv_delta: ExactPairedStats,
    q2x2_da_delta: ExactPairedStats,
    q2x2_dv_theta: ExactPairedStats,
    q2x2_da_theta: ExactPairedStats,
    ols_fdr: Vec<FdrRow>,
    q2x2_fdr: Vec<FdrRow>,
    cov_music_minus_base_b_int: ExactPairedStats,
    cov_music_minus_base_i_lr: ExactPairedStats,
    subjects: Vec<Ds2721FullSubjectResult>,
}

fn run_cohort2_affective_full(
    data_dir: &Path,
    run_laminar: bool,
) -> Result<Ds2721FullCohortResult, String> {
    let path = data_dir.join("ds002721-affective-full.json");
    let raw = fs::read_to_string(&path)
        .map_err(|e| format!("failed reading {}: {e}", path.display()))?;
    let root = parse_json(&raw)?;
    let doi = root.get("doi")?.as_str()?.to_string();
    let license = root.get("license")?.as_str()?.to_string();
    let trial0_matches = root.get("trial0_cross_check_matches")?.as_usize()?;
    let trial0_total = root.get("trial0_cross_check_total")?.as_usize()?;
    let hemi_l = root.get("hemisphere_left")?.as_usize_vec()?;
    let hemi_r = root.get("hemisphere_right")?.as_usize_vec()?;
    let scalp12: Vec<usize> = (0..12).collect();
    let subjects_arr = root.get("subjects")?.as_arr()?;

    let mut subjects = Vec::with_capacity(subjects_arr.len());
    let mut total_trials = 0_usize;
    let mut max_err_faa = 0.0_f64;
    let mut max_err_ft = 0.0_f64;
    let mut max_err_ea = 0.0_f64;
    let mut max_err_eb = 0.0_f64;
    let mut g_min_ssa = f64::INFINITY;
    let mut tot_overlaps = 0_usize;

    for s_val in subjects_arr {
        let subject_id = s_val.get("subject_id")?.as_str()?.to_string();
        let thr = s_val.get("rating_thresholds")?;
        let med_p = thr.get("median_pleasant")?.as_f64()?;
        let mean_p = thr.get("mean_pleasant")?.as_f64()?;
        let med_e = thr.get("median_energetic")?.as_f64()?;
        let mean_e = thr.get("mean_energetic")?.as_f64()?;

        let trials_arr = s_val.get("trials")?.as_arr()?;
        total_trials += trials_arr.len();

        let mut pl_v = Vec::with_capacity(trials_arr.len());
        let mut en_v = Vec::with_capacity(trials_arr.len());
        let mut tn_v = Vec::with_capacity(trials_arr.len());
        let mut an_v = Vec::with_capacity(trials_arr.len());
        let mut af_v = Vec::with_capacity(trials_arr.len());
        let mut ha_v = Vec::with_capacity(trials_arr.len());
        let mut sa_v = Vec::with_capacity(trials_arr.len());
        let mut te_v = Vec::with_capacity(trials_arr.len());

        let mut faa_v = Vec::with_capacity(trials_arr.len());
        let mut ft_v = Vec::with_capacity(trials_arr.len());
        let mut ea_v = Vec::with_capacity(trials_arr.len());
        let mut eb_v = Vec::with_capacity(trials_arr.len());
        let mut dl_v = Vec::with_capacity(trials_arr.len());
        let mut th_v = Vec::with_capacity(trials_arr.len());

        let mut cells_faa: [Vec<f64>; 4] = Default::default();
        let mut cells_ft: [Vec<f64>; 4] = Default::default();
        let mut cells_ea: [Vec<f64>; 4] = Default::default();
        let mut cells_eb: [Vec<f64>; 4] = Default::default();
        let mut cells_dl: [Vec<f64>; 4] = Default::default();
        let mut cells_th: [Vec<f64>; 4] = Default::default();

        for tr_val in trials_arr {
            let row = tr_val.as_f64_vec()?;
            if row.len() < 16 {
                return Err(format!("expected 16 columns in trial row for {subject_id}"));
            }
            let pl = row[2];
            let en = row[3];
            let tn = row[4];
            let an = row[5];
            let af = row[6];
            let ha = row[7];
            let sa = row[8];
            let te = row[9];
            let l_a3 = row[10];
            let l_a4 = row[11];
            let l_bgl = row[12];
            let l_bgr = row[13];
            let l_dl = row[14];
            let l_th = row[15];

            let faa = l_a4 - l_a3;
            let faa_swap = l_a3 - l_a4;
            max_err_faa = max_err_faa.max((faa + faa_swap).abs());

            let ft = l_bgr - l_bgl;
            let ft_swap = l_bgl - l_bgr;
            max_err_ft = max_err_ft.max((ft + ft_swap).abs());

            let ea = l_a4 + l_a3;
            let ea_swap = l_a3 + l_a4;
            max_err_ea = max_err_ea.max((ea - ea_swap).abs());

            let eb = l_bgr + l_bgl;
            let eb_swap = l_bgl + l_bgr;
            max_err_eb = max_err_eb.max((eb - eb_swap).abs());

            pl_v.push(pl);
            en_v.push(en);
            tn_v.push(tn);
            an_v.push(an);
            af_v.push(af);
            ha_v.push(ha);
            sa_v.push(sa);
            te_v.push(te);

            faa_v.push(faa);
            ft_v.push(ft);
            ea_v.push(ea);
            eb_v.push(eb);
            dl_v.push(l_dl);
            th_v.push(l_th);

            let pos_v = pl > med_p || ((pl - med_p).abs() <= 1e-12 && pl >= mean_p);
            let hi_a = en > med_e || ((en - med_e).abs() <= 1e-12 && en >= mean_e);
            let cid = match (pos_v, hi_a) {
                (true, true) => 0,
                (true, false) => 1,
                (false, true) => 2,
                (false, false) => 3,
            };
            cells_faa[cid].push(faa);
            cells_ft[cid].push(ft);
            cells_ea[cid].push(ea);
            cells_eb[cid].push(eb);
            cells_dl[cid].push(l_dl);
            cells_th[cid].push(l_th);
        }

        let (_, ols_bv_faa, ols_ba_faa) = bivariate_ols(&pl_v, &en_v, &faa_v)?;
        let (_, ols_bv_ft_bg, ols_ba_ft_bg) = bivariate_ols(&pl_v, &en_v, &ft_v)?;
        let (_, ols_bv_even_alpha, ols_ba_even_alpha) = bivariate_ols(&pl_v, &en_v, &ea_v)?;
        let (_, ols_bv_even_beta_gamma, ols_ba_even_beta_gamma) = bivariate_ols(&pl_v, &en_v, &eb_v)?;
        let (_, ols_bv_delta, ols_ba_delta) = bivariate_ols(&pl_v, &en_v, &dl_v)?;
        let (_, ols_bv_theta, ols_ba_theta) = bivariate_ols(&pl_v, &en_v, &th_v)?;

        let cc = [
            cells_faa[0].len(),
            cells_faa[1].len(),
            cells_faa[2].len(),
            cells_faa[3].len(),
        ];
        let valid_2x2 = cc[0] > 0 && cc[1] > 0 && cc[2] > 0 && cc[3] > 0;
        let contrasts = |arr: &[Vec<f64>; 4]| -> (Option<f64>, Option<f64>) {
            if !valid_2x2 {
                return (None, None);
            }
            let m0 = mean_vec(&arr[0]);
            let m1 = mean_vec(&arr[1]);
            let m2 = mean_vec(&arr[2]);
            let m3 = mean_vec(&arr[3]);
            (Some(0.5 * ((m0 + m1) - (m2 + m3))), Some(0.5 * ((m0 + m2) - (m1 + m3))))
        };
        let (delta_v_faa, delta_a_faa) = contrasts(&cells_faa);
        let (delta_v_ft_bg, delta_a_ft_bg) = contrasts(&cells_ft);
        let (delta_v_even_alpha, delta_a_even_alpha) = contrasts(&cells_ea);
        let (delta_v_even_beta_gamma, delta_a_even_beta_gamma) = contrasts(&cells_eb);
        let (delta_v_delta, delta_a_delta) = contrasts(&cells_dl);
        let (delta_v_theta, delta_a_theta) = contrasts(&cells_th);

        // Baseline & Music 12x12 SPD covariance analysis
        let base_ut = s_val.get("baseline_run1")?.get("corr_12x12_ut")?.as_f64_vec()?;
        let mus_ut = s_val.get("music_pooled")?.get("corr_12x12_ut")?.as_f64_vec()?;
        let base_flat = unpack_corr_upper_tri(&base_ut, 12)?;
        let mus_flat = unpack_corr_upper_tri(&mus_ut, 12)?;
        let (_, base_chol) = cholesky_log_det_subset_flat(&base_flat, 12, &scalp12)?;
        let (_, mus_chol) = cholesky_log_det_subset_flat(&mus_flat, 12, &scalp12)?;
        let (base_b, _) = exact_b_int_flat(&base_flat, 12, &scalp12)?;
        let (mus_b, _) = exact_b_int_flat(&mus_flat, 12, &scalp12)?;
        let base_ilr = gaussian_mi_flat(&base_flat, 12, &hemi_l, &hemi_r)?;
        let mus_ilr = gaussian_mi_flat(&mus_flat, 12, &hemi_l, &hemi_r)?;
        let (base_min_ssa, _, _, _) = triple_ssa_cmi_summary_flat(&base_flat, 12, &scalp12)?;
        let (mus_min_ssa, _, _, _) = triple_ssa_cmi_summary_flat(&mus_flat, 12, &scalp12)?;
        g_min_ssa = g_min_ssa.min(base_min_ssa).min(mus_min_ssa);

        let (base_ov, mus_ov) = if run_laminar {
            let (_, o1) = exact_laminar_audit_flat(&base_flat, 12, &scalp12)?;
            let (_, o2) = exact_laminar_audit_flat(&mus_flat, 12, &scalp12)?;
            tot_overlaps += o1 + o2;
            (Some(o1), Some(o2))
        } else {
            (None, None)
        };

        subjects.push(Ds2721FullSubjectResult {
            subject_id,
            trial_count: trials_arr.len(),
            valid_2x2,
            cell_counts: cc,
            ols_bv_faa,
            ols_ba_faa,
            ols_bv_ft_bg,
            ols_ba_ft_bg,
            ols_bv_even_alpha,
            ols_ba_even_alpha,
            ols_bv_even_beta_gamma,
            ols_ba_even_beta_gamma,
            ols_bv_delta,
            ols_ba_delta,
            ols_bv_theta,
            ols_ba_theta,
            delta_v_faa,
            delta_a_faa,
            delta_v_ft_bg,
            delta_a_ft_bg,
            delta_v_even_alpha,
            delta_a_even_alpha,
            delta_v_even_beta_gamma,
            delta_a_even_beta_gamma,
            delta_v_delta,
            delta_a_delta,
            delta_v_theta,
            delta_a_theta,
            r_pleasant_happy: pearson_corr(&pl_v, &ha_v),
            r_pleasant_tender: pearson_corr(&pl_v, &te_v),
            r_pleasant_afraid: pearson_corr(&pl_v, &af_v),
            r_pleasant_angry: pearson_corr(&pl_v, &an_v),
            r_energetic_happy: pearson_corr(&en_v, &ha_v),
            r_energetic_sad: pearson_corr(&en_v, &sa_v),
            r_angry_afraid: pearson_corr(&an_v, &af_v),
            r_tense_afraid: pearson_corr(&tn_v, &af_v),
            baseline_min_chol: base_chol,
            baseline_b_int: base_b,
            baseline_i_lr: base_ilr,
            baseline_min_ssa: base_min_ssa,
            baseline_overlaps: base_ov,
            music_min_chol: mus_chol,
            music_b_int: mus_b,
            music_i_lr: mus_ilr,
            music_min_ssa: mus_min_ssa,
            music_overlaps: mus_ov,
        });
    }

    let one_s = |f: fn(&Ds2721FullSubjectResult) -> f64| -> ExactPairedStats {
        let xs: Vec<f64> = subjects.iter().map(f).collect();
        one_sample_exact_stats(&xs, 0.0, mean_vec(&xs))
    };
    let one_q = |f: fn(&Ds2721FullSubjectResult) -> Option<f64>| -> ExactPairedStats {
        let xs: Vec<f64> = subjects.iter().filter_map(f).collect();
        one_sample_exact_stats(&xs, 0.0, mean_vec(&xs))
    };
    let valid_2x2_count = subjects.iter().filter(|s| s.valid_2x2).count();
    let b_base: Vec<f64> = subjects.iter().map(|s| s.baseline_b_int).collect();
    let b_mus: Vec<f64> = subjects.iter().map(|s| s.music_b_int).collect();
    let ilr_base: Vec<f64> = subjects.iter().map(|s| s.baseline_i_lr).collect();
    let ilr_mus: Vec<f64> = subjects.iter().map(|s| s.music_i_lr).collect();

    let ols_bv_faa = one_s(|s| s.ols_bv_faa);
    let ols_ba_faa = one_s(|s| s.ols_ba_faa);
    let ols_bv_ft_bg = one_s(|s| s.ols_bv_ft_bg);
    let ols_ba_ft_bg = one_s(|s| s.ols_ba_ft_bg);
    let ols_bv_even_alpha = one_s(|s| s.ols_bv_even_alpha);
    let ols_ba_even_alpha = one_s(|s| s.ols_ba_even_alpha);
    let ols_bv_even_beta_gamma = one_s(|s| s.ols_bv_even_beta_gamma);
    let ols_ba_even_beta_gamma = one_s(|s| s.ols_ba_even_beta_gamma);
    let ols_bv_delta = one_s(|s| s.ols_bv_delta);
    let ols_ba_delta = one_s(|s| s.ols_ba_delta);
    let ols_bv_theta = one_s(|s| s.ols_bv_theta);
    let ols_ba_theta = one_s(|s| s.ols_ba_theta);

    let q2x2_dv_faa = one_q(|s| s.delta_v_faa);
    let q2x2_da_faa = one_q(|s| s.delta_a_faa);
    let q2x2_dv_ft_bg = one_q(|s| s.delta_v_ft_bg);
    let q2x2_da_ft_bg = one_q(|s| s.delta_a_ft_bg);
    let q2x2_dv_even_alpha = one_q(|s| s.delta_v_even_alpha);
    let q2x2_da_even_alpha = one_q(|s| s.delta_a_even_alpha);
    let q2x2_dv_even_beta_gamma = one_q(|s| s.delta_v_even_beta_gamma);
    let q2x2_da_even_beta_gamma = one_q(|s| s.delta_a_even_beta_gamma);
    let q2x2_dv_delta = one_q(|s| s.delta_v_delta);
    let q2x2_da_delta = one_q(|s| s.delta_a_delta);
    let q2x2_dv_theta = one_q(|s| s.delta_v_theta);
    let q2x2_da_theta = one_q(|s| s.delta_a_theta);

    let build_fdr = |items: &[(&'static str, f64)]| -> Vec<FdrRow> {
        let ps: Vec<f64> = items.iter().map(|&(_, p)| p).collect();
        let qs = benjamini_hochberg_fdr(&ps);
        let hs = holm_bonferroni(&ps);
        items
            .iter()
            .enumerate()
            .map(|(i, &(name, p))| FdrRow {
                name,
                p_wilcoxon_dp_two_sided: p,
                q_bh: qs[i],
                p_holm: hs[i],
            })
            .collect()
    };

    let ols_fdr = build_fdr(&[
        ("ols_bv_faa", ols_bv_faa.p_wilcoxon_dp_two_sided),
        ("ols_ba_faa", ols_ba_faa.p_wilcoxon_dp_two_sided),
        ("ols_bv_ft_bg", ols_bv_ft_bg.p_wilcoxon_dp_two_sided),
        ("ols_ba_ft_bg", ols_ba_ft_bg.p_wilcoxon_dp_two_sided),
        ("ols_bv_even_alpha", ols_bv_even_alpha.p_wilcoxon_dp_two_sided),
        ("ols_ba_even_alpha", ols_ba_even_alpha.p_wilcoxon_dp_two_sided),
        ("ols_bv_even_beta_gamma", ols_bv_even_beta_gamma.p_wilcoxon_dp_two_sided),
        ("ols_ba_even_beta_gamma", ols_ba_even_beta_gamma.p_wilcoxon_dp_two_sided),
        ("ols_bv_delta", ols_bv_delta.p_wilcoxon_dp_two_sided),
        ("ols_ba_delta", ols_ba_delta.p_wilcoxon_dp_two_sided),
        ("ols_bv_theta", ols_bv_theta.p_wilcoxon_dp_two_sided),
        ("ols_ba_theta", ols_ba_theta.p_wilcoxon_dp_two_sided),
    ]);
    let q2x2_fdr = build_fdr(&[
        ("delta_v_faa", q2x2_dv_faa.p_wilcoxon_dp_two_sided),
        ("delta_a_faa", q2x2_da_faa.p_wilcoxon_dp_two_sided),
        ("delta_v_ft_bg", q2x2_dv_ft_bg.p_wilcoxon_dp_two_sided),
        ("delta_a_ft_bg", q2x2_da_ft_bg.p_wilcoxon_dp_two_sided),
        ("delta_v_even_alpha", q2x2_dv_even_alpha.p_wilcoxon_dp_two_sided),
        ("delta_a_even_alpha", q2x2_da_even_alpha.p_wilcoxon_dp_two_sided),
        ("delta_v_even_beta_gamma", q2x2_dv_even_beta_gamma.p_wilcoxon_dp_two_sided),
        ("delta_a_even_beta_gamma", q2x2_da_even_beta_gamma.p_wilcoxon_dp_two_sided),
        ("delta_v_delta", q2x2_dv_delta.p_wilcoxon_dp_two_sided),
        ("delta_a_delta", q2x2_da_delta.p_wilcoxon_dp_two_sided),
        ("delta_v_theta", q2x2_dv_theta.p_wilcoxon_dp_two_sided),
        ("delta_a_theta", q2x2_da_theta.p_wilcoxon_dp_two_sided),
    ]);

    Ok(Ds2721FullCohortResult {
        doi,
        license,
        subject_count: subjects.len(),
        valid_2x2_subject_count: valid_2x2_count,
        total_trials,
        trial0_matches,
        trial0_total,
        max_lr_parity_err_faa: max_err_faa,
        max_lr_parity_err_ft_bg: max_err_ft,
        max_lr_even_err_alpha: max_err_ea,
        max_lr_even_err_ft_bg: max_err_eb,
        global_min_ssa_cmi_nats: g_min_ssa,
        total_laminar_overlaps: if run_laminar { Some(tot_overlaps) } else { None },
        mean_r_pleasant_happy: mean_vec(&subjects.iter().map(|s| s.r_pleasant_happy).collect::<Vec<_>>()),
        mean_r_pleasant_tender: mean_vec(&subjects.iter().map(|s| s.r_pleasant_tender).collect::<Vec<_>>()),
        mean_r_pleasant_afraid: mean_vec(&subjects.iter().map(|s| s.r_pleasant_afraid).collect::<Vec<_>>()),
        mean_r_pleasant_angry: mean_vec(&subjects.iter().map(|s| s.r_pleasant_angry).collect::<Vec<_>>()),
        mean_r_energetic_happy: mean_vec(&subjects.iter().map(|s| s.r_energetic_happy).collect::<Vec<_>>()),
        mean_r_energetic_sad: mean_vec(&subjects.iter().map(|s| s.r_energetic_sad).collect::<Vec<_>>()),
        mean_r_angry_afraid: mean_vec(&subjects.iter().map(|s| s.r_angry_afraid).collect::<Vec<_>>()),
        mean_r_tense_afraid: mean_vec(&subjects.iter().map(|s| s.r_tense_afraid).collect::<Vec<_>>()),
        pos_r_pleasant_happy: subjects.iter().filter(|s| s.r_pleasant_happy > 0.0).count(),
        pos_r_pleasant_tender: subjects.iter().filter(|s| s.r_pleasant_tender > 0.0).count(),
        neg_r_pleasant_afraid: subjects.iter().filter(|s| s.r_pleasant_afraid < 0.0).count(),
        neg_r_pleasant_angry: subjects.iter().filter(|s| s.r_pleasant_angry < 0.0).count(),
        pos_r_energetic_happy: subjects.iter().filter(|s| s.r_energetic_happy > 0.0).count(),
        neg_r_energetic_sad: subjects.iter().filter(|s| s.r_energetic_sad < 0.0).count(),
        pos_r_angry_afraid: subjects.iter().filter(|s| s.r_angry_afraid > 0.0).count(),
        pos_r_tense_afraid: subjects.iter().filter(|s| s.r_tense_afraid > 0.0).count(),
        ols_bv_faa,
        ols_ba_faa,
        ols_bv_ft_bg,
        ols_ba_ft_bg,
        ols_bv_even_alpha,
        ols_ba_even_alpha,
        ols_bv_even_beta_gamma,
        ols_ba_even_beta_gamma,
        ols_bv_delta,
        ols_ba_delta,
        ols_bv_theta,
        ols_ba_theta,
        q2x2_dv_faa,
        q2x2_da_faa,
        q2x2_dv_ft_bg,
        q2x2_da_ft_bg,
        q2x2_dv_even_alpha,
        q2x2_da_even_alpha,
        q2x2_dv_even_beta_gamma,
        q2x2_da_even_beta_gamma,
        q2x2_dv_delta,
        q2x2_da_delta,
        q2x2_dv_theta,
        q2x2_da_theta,
        ols_fdr,
        q2x2_fdr,
        cov_music_minus_base_b_int: paired_exact_stats(&b_base, &b_mus),
        cov_music_minus_base_i_lr: paired_exact_stats(&ilr_base, &ilr_mus),
        subjects,
    })
}

// =================================================================================================
// JSON Serialization & CLI Main
// =================================================================================================

fn format_tms_cond_json(c: &TmsCondMetrics) -> String {
    format!(
        "{{\"bids_tag\":\"{}\",\"good_scalp_channels\":{},\"n_trials_raw\":{},\"n_trials_kept\":{},\"max_pulse_align_err_samples\":{},\"gmfp_base_uv\":{},\"gmfp_resp_uv\":{},\"gmfp_ratio\":{},\"max_abs_early_16ms_uv\":{},\"total_components_99pct\":{},\"n_comp_primary\":{},\"n_comp_snr_pow3\":{},\"n_comp_snr_rms3\":{},\"pci_st_primary\":{},\"pci_st_snr_pow3\":{},\"pci_st_snr_rms3\":{},\"pci_st_all_99pct\":{},\"pci_st_delayed_32ms\":{},\"pci_st_delayed_40ms\":{},\"max_scale_invariance_err\":{},\"flat_control_pci_st\":{}}}",
        json_escape(&c.bids_tag),
        c.good_scalp_channels,
        c.n_trials_raw,
        c.n_trials_kept,
        c.max_pulse_align_err_samples,
        fmt_f64(c.gmfp_base_uv),
        fmt_f64(c.gmfp_resp_uv),
        fmt_f64(c.gmfp_ratio),
        fmt_f64(c.max_abs_early_16ms_uv),
        c.total_components_99pct,
        c.n_comp_primary,
        c.n_comp_snr_pow3,
        c.n_comp_snr_rms3,
        fmt_f64(c.pci_st_primary),
        fmt_f64(c.pci_st_snr_pow3),
        fmt_f64(c.pci_st_snr_rms3),
        fmt_f64(c.pci_st_all_99pct),
        fmt_f64(c.pci_st_delayed_32ms),
        fmt_f64(c.pci_st_delayed_40ms),
        fmt_f64(c.max_scale_invariance_err),
        fmt_f64(c.flat_control_pci_st),
    )
}

fn format_rest_cond_json(c: &RestCondMetrics) -> String {
    format!(
        "{{\"channel_count\":{},\"min_chol_diag\":{},\"car_min_chol_diag\":{},\"b_int_scalp_12_nats\":{},\"car_b_int_scalp_12_nats\":{},\"i_lr_nats\":{},\"car_i_lr_nats\":{},\"e_ext_veog_only_nats\":{},\"e_ext_heog_only_nats\":{},\"e_ext_eog_pair_nats\":{},\"e_ext_emg_only_nats\":{},\"e_ext_all3_nats\":{},\"eog_fraction_of_all3\":{},\"margin_eog_nats\":{},\"margin_emg_only_nats\":{},\"margin_all3_nats\":{},\"graded_unity_emg_only\":{},\"car_e_ext_veog_only_nats\":{},\"car_e_ext_heog_only_nats\":{},\"car_e_ext_eog_pair_nats\":{},\"car_e_ext_emg_only_nats\":{},\"car_e_ext_all3_nats\":{},\"car_eog_fraction_of_all3\":{},\"car_margin_eog_nats\":{},\"car_margin_emg_only_nats\":{},\"car_margin_all3_nats\":{},\"car_graded_unity_emg_only\":{},\"min_ssa_cmi_nats\":{},\"max_ssa_cmi_nats\":{},\"car_min_ssa_cmi_nats\":{},\"car_max_ssa_cmi_nats\":{},\"laminar_overlaps\":{},\"car_laminar_overlaps\":{},\"delta_power_uv2\":{},\"alpha_power_uv2\":{},\"delta_to_alpha_ratio\":{},\"log_delta_to_alpha\":{}}}",
        c.channel_count,
        fmt_f64(c.min_chol_diag),
        fmt_f64(c.car_min_chol_diag),
        fmt_f64(c.b_int_scalp_12),
        fmt_f64(c.car_b_int_scalp_12),
        fmt_f64(c.i_lr_nats),
        fmt_f64(c.car_i_lr_nats),
        fmt_f64(c.e_ext_veog_only),
        fmt_f64(c.e_ext_heog_only),
        fmt_f64(c.e_ext_eog_pair),
        fmt_opt_f64(c.e_ext_emg_only),
        fmt_opt_f64(c.e_ext_all3),
        fmt_opt_f64(c.eog_fraction_of_all3),
        fmt_f64(c.margin_eog),
        fmt_opt_f64(c.margin_emg_only),
        fmt_opt_f64(c.margin_all3),
        fmt_opt_f64(c.graded_unity_emg_only),
        fmt_f64(c.car_e_ext_veog_only),
        fmt_f64(c.car_e_ext_heog_only),
        fmt_f64(c.car_e_ext_eog_pair),
        fmt_opt_f64(c.car_e_ext_emg_only),
        fmt_opt_f64(c.car_e_ext_all3),
        fmt_opt_f64(c.car_eog_fraction_of_all3),
        fmt_f64(c.car_margin_eog),
        fmt_opt_f64(c.car_margin_emg_only),
        fmt_opt_f64(c.car_margin_all3),
        fmt_opt_f64(c.car_graded_unity_emg_only),
        fmt_f64(c.min_ssa_cmi_nats),
        fmt_f64(c.max_ssa_cmi_nats),
        fmt_f64(c.car_min_ssa_cmi_nats),
        fmt_f64(c.car_max_ssa_cmi_nats),
        fmt_opt_usize(c.laminar_overlaps),
        fmt_opt_usize(c.car_laminar_overlaps),
        fmt_f64(c.delta_power_uv2),
        fmt_f64(c.alpha_power_uv2),
        fmt_f64(c.delta_to_alpha_ratio),
        fmt_f64(c.log_delta_to_alpha),
    )
}

fn serialize_artifact(
    mode: &str,
    tms: &TmsCohortResult,
    rest: &RestCohortResult,
    bridge: &TmsRestBridgeResult,
    aff: &Ds2721FullCohortResult,
) -> String {
    // Strictly independent zero-overlap Stouffer calibrations (never combining shared subjects):
    // 1. Disjoint ds005620 split: Cohort 1A TMS-EEG (N=12, -z_pci) combined ONLY with the
    //    non-overlapping resting-only subjects in Cohort 1B (N=7, +z_alpha_disjoint7, overlap=0).
    let tms_id_set: HashSet<&str> = tms.subjects.iter().map(|s| s.subject_id.as_str()).collect();
    let mut disj_rest_ids = Vec::new();
    let mut disj_aw_alpha = Vec::new();
    let mut disj_pr_alpha = Vec::new();
    for r in &rest.subjects {
        if !tms_id_set.contains(r.subject_id.as_str()) {
            disj_rest_ids.push(r.subject_id.clone());
            disj_aw_alpha.push(r.awake.alpha_power_uv2);
            disj_pr_alpha.push(r.propofol.alpha_power_uv2);
        }
    }
    let disj_overlap_count = disj_rest_ids
        .iter()
        .filter(|id| tms_id_set.contains(id.as_str()))
        .count();
    let disj_alpha_stats = paired_exact_stats(&disj_aw_alpha, &disj_pr_alpha);
    let disj_w = [
        (tms.subject_count as f64).sqrt(),
        (disj_rest_ids.len() as f64).sqrt(),
    ];
    let disj_z = [
        -tms.paired_pci_st_primary.wilcoxon_z_approx,
        disj_alpha_stats.wilcoxon_z_approx,
    ];
    let (disj_z_meta, disj_uv, disj_sum_z2) = stouffer_meta_z(&disj_w, &disj_z);

    // 2. Cross-dataset independent benchmark: ds005620 TMS-EEG (N=12, -z_pci) combined with
    //    independent ds002721 affective EEG (N=31, -z_ols_ba_even_alpha, zero shared humans).
    let xds_w = [
        (tms.subject_count as f64).sqrt(),
        (aff.subject_count as f64).sqrt(),
    ];
    let xds_z = [
        -tms.paired_pci_st_primary.wilcoxon_z_approx,
        -aff.ols_ba_even_alpha.wilcoxon_z_approx,
    ];
    let (xds_z_meta, xds_uv, xds_sum_z2) = stouffer_meta_z(&xds_w, &xds_z);

    let tms_id_json: Vec<String> = tms
        .subjects
        .iter()
        .map(|s| format!("\"{}\"", json_escape(&s.subject_id)))
        .collect();
    let disj_rest_id_json: Vec<String> = disj_rest_ids
        .iter()
        .map(|id| format!("\"{}\"", json_escape(id)))
        .collect();
    let clean10_id_json: Vec<String> = tms
        .no_decay_clean_subject_ids
        .iter()
        .map(|id| format!("\"{}\"", json_escape(id)))
        .collect();
    let flagged_decay_id_json: Vec<String> = tms
        .early_decay_flagged_subject_ids
        .iter()
        .map(|id| format!("\"{}\"", json_escape(id)))
        .collect();
    let ols_fdr_json: Vec<String> = aff
        .ols_fdr
        .iter()
        .map(|r| format!("        {}", format_fdr_row_json(r)))
        .collect();
    let q2x2_fdr_json: Vec<String> = aff
        .q2x2_fdr
        .iter()
        .map(|r| format!("        {}", format_fdr_row_json(r)))
        .collect();

    let tms_subs_json: Vec<String> = tms
        .subjects
        .iter()
        .map(|s| {
            format!(
                "      {{\"subject_id\":\"{}\",\"delta_pci_st_primary\":{},\"delta_gmfp_ratio\":{},\"awake_tms\":{},\"propofol_tms\":{}}}",
                json_escape(&s.subject_id),
                fmt_f64(s.delta_pci_st_primary),
                fmt_f64(s.delta_gmfp_ratio),
                format_tms_cond_json(&s.awake),
                format_tms_cond_json(&s.propofol),
            )
        })
        .collect();

    let rest_subs_json: Vec<String> = rest
        .subjects
        .iter()
        .map(|s| {
            format!(
                "      {{\"subject_id\":\"{}\",\"has_emg\":{},\"awake_ec\":{},\"propofol_sedation\":{}}}",
                json_escape(&s.subject_id),
                s.has_emg,
                format_rest_cond_json(&s.awake),
                format_rest_cond_json(&s.propofol),
            )
        })
        .collect();

    let aff_subs_json: Vec<String> = aff
        .subjects
        .iter()
        .map(|s| {
            format!(
                "      {{\"subject_id\":\"{}\",\"trial_count\":{},\"valid_2x2\":{},\"cell_counts\":[{},{},{},{}],\"ols_bv_faa\":{},\"ols_ba_faa\":{},\"ols_bv_ft_bg\":{},\"ols_ba_ft_bg\":{},\"ols_bv_even_alpha\":{},\"ols_ba_even_alpha\":{},\"ols_bv_even_beta_gamma\":{},\"ols_ba_even_beta_gamma\":{},\"ols_bv_delta\":{},\"ols_ba_delta\":{},\"ols_bv_theta\":{},\"ols_ba_theta\":{},\"delta_v_faa\":{},\"delta_a_faa\":{},\"delta_v_ft_bg\":{},\"delta_a_ft_bg\":{},\"delta_v_even_alpha\":{},\"delta_a_even_alpha\":{},\"delta_v_even_beta_gamma\":{},\"delta_a_even_beta_gamma\":{},\"delta_v_delta\":{},\"delta_a_delta\":{},\"delta_v_theta\":{},\"delta_a_theta\":{},\"r_pleasant_happy\":{},\"r_pleasant_tender\":{},\"r_pleasant_afraid\":{},\"r_pleasant_angry\":{},\"r_energetic_happy\":{},\"r_energetic_sad\":{},\"r_angry_afraid\":{},\"r_tense_afraid\":{},\"baseline_min_chol\":{},\"baseline_b_int\":{},\"baseline_i_lr\":{},\"baseline_min_ssa\":{},\"baseline_overlaps\":{},\"music_min_chol\":{},\"music_b_int\":{},\"music_i_lr\":{},\"music_min_ssa\":{},\"music_overlaps\":{}}}",
                json_escape(&s.subject_id),
                s.trial_count,
                s.valid_2x2,
                s.cell_counts[0],
                s.cell_counts[1],
                s.cell_counts[2],
                s.cell_counts[3],
                fmt_f64(s.ols_bv_faa),
                fmt_f64(s.ols_ba_faa),
                fmt_f64(s.ols_bv_ft_bg),
                fmt_f64(s.ols_ba_ft_bg),
                fmt_f64(s.ols_bv_even_alpha),
                fmt_f64(s.ols_ba_even_alpha),
                fmt_f64(s.ols_bv_even_beta_gamma),
                fmt_f64(s.ols_ba_even_beta_gamma),
                fmt_f64(s.ols_bv_delta),
                fmt_f64(s.ols_ba_delta),
                fmt_f64(s.ols_bv_theta),
                fmt_f64(s.ols_ba_theta),
                fmt_opt_f64(s.delta_v_faa),
                fmt_opt_f64(s.delta_a_faa),
                fmt_opt_f64(s.delta_v_ft_bg),
                fmt_opt_f64(s.delta_a_ft_bg),
                fmt_opt_f64(s.delta_v_even_alpha),
                fmt_opt_f64(s.delta_a_even_alpha),
                fmt_opt_f64(s.delta_v_even_beta_gamma),
                fmt_opt_f64(s.delta_a_even_beta_gamma),
                fmt_opt_f64(s.delta_v_delta),
                fmt_opt_f64(s.delta_a_delta),
                fmt_opt_f64(s.delta_v_theta),
                fmt_opt_f64(s.delta_a_theta),
                fmt_f64(s.r_pleasant_happy),
                fmt_f64(s.r_pleasant_tender),
                fmt_f64(s.r_pleasant_afraid),
                fmt_f64(s.r_pleasant_angry),
                fmt_f64(s.r_energetic_happy),
                fmt_f64(s.r_energetic_sad),
                fmt_f64(s.r_angry_afraid),
                fmt_f64(s.r_tense_afraid),
                fmt_f64(s.baseline_min_chol),
                fmt_f64(s.baseline_b_int),
                fmt_f64(s.baseline_i_lr),
                fmt_f64(s.baseline_min_ssa),
                fmt_opt_usize(s.baseline_overlaps),
                fmt_f64(s.music_min_chol),
                fmt_f64(s.music_b_int),
                fmt_f64(s.music_i_lr),
                fmt_f64(s.music_min_ssa),
                fmt_opt_usize(s.music_overlaps),
            )
        })
        .collect();

    let ov_ids: Vec<String> = bridge
        .overlap_subject_ids
        .iter()
        .map(|id| format!("\"{}\"", json_escape(id)))
        .collect();
    let emg_ov_ids: Vec<String> = bridge
        .emg_overlap_subject_ids
        .iter()
        .map(|id| format!("\"{}\"", json_escape(id)))
        .collect();
    let all_corrs: Vec<String> = bridge
        .correlations_all_overlap
        .iter()
        .map(|c| format!("      {}", format_concordance_json(c)))
        .collect();
    let emg_corrs: Vec<String> = bridge
        .correlations_emg_overlap
        .iter()
        .map(|c| format!("      {}", format_concordance_json(c)))
        .collect();

    format!(
        "{{\n  \"engine\": \"multicohort-human-eeg-pci-rust\",\n  \"mode\": \"{}\",\n  \"deterministic\": true,\n  \"synthetic_benchmark\": false,\n  \"observational_tms_eeg_pci_analyzed\": true,\n  \"observational_resting_eeg_analyzed\": true,\n  \"observational_affective_eeg_analyzed\": true,\n  \"prospective_n84_tms_valence_completed\": false,\n  \"axiome_derived_from_eeg\": false,\n  \"cohort1a_ds005620_tms_pci\": {{\n    \"doi\": \"{}\",\n    \"license\": \"{}\",\n    \"subject_count\": {},\n    \"k_st\": {},\n    \"n_steps\": {},\n    \"min_snr_primary\": {},\n    \"early_decay_uv_threshold\": {},\n    \"no_decay_clean_subject_ids\": [{}],\n    \"early_decay_flagged_subject_ids\": [{}],\n    \"global_max_scale_invariance_err\": {},\n    \"global_max_flat_control_pci\": {},\n    \"self_baseline_control_max_pci\": {},\n    \"paired_propofol_minus_awake\": {{\n      \"pci_st_primary\": {},\n      \"pci_st_snr_pow3\": {},\n      \"pci_st_snr_rms3\": {},\n      \"pci_st_all_99pct\": {},\n      \"pci_st_delayed_32ms\": {},\n      \"pci_st_delayed_40ms\": {},\n      \"pci_st_no_decay_clean10\": {},\n      \"pci_st_no_decay_clean10_delayed_32ms\": {},\n      \"n_comp_primary\": {},\n      \"gmfp_ratio\": {},\n      \"gmfp_base_uv\": {},\n      \"gmfp_resp_uv\": {}\n    }},\n    \"subjects\": [\n{}\n    ]\n  }},\n  \"cohort1b_ds005620_resting_full\": {{\n    \"doi\": \"{}\",\n    \"license\": \"{}\",\n    \"subject_count\": {},\n    \"emg_subject_count\": {},\n    \"global_min_ssa_cmi_nats\": {},\n    \"global_min_ssa_cmi_car_nats\": {},\n    \"total_laminar_overlaps\": {},\n    \"total_laminar_overlaps_car\": {},\n    \"peripheral_confound_summary\": {{\n      \"mean_eog_frac_awake_emg_subset\": {},\n      \"mean_eog_frac_propofol_emg_subset\": {},\n      \"mean_eog_frac_car_awake_emg_subset\": {},\n      \"mean_eog_frac_car_propofol_emg_subset\": {},\n      \"awake_pos_unity_car_emg\": {}\n    }},\n    \"paired_propofol_minus_awake_all\": {{\n      \"i_lr_nats\": {},\n      \"b_int_scalp_12_nats\": {},\n      \"e_ext_eog_pair_nats\": {},\n      \"e_ext_veog_only_nats\": {},\n      \"e_ext_heog_only_nats\": {},\n      \"margin_eog_nats\": {},\n      \"car_i_lr_nats\": {},\n      \"car_b_int_scalp_12_nats\": {},\n      \"car_e_ext_eog_pair_nats\": {},\n      \"car_margin_eog_nats\": {},\n      \"alpha_power_uv2\": {},\n      \"delta_power_uv2\": {},\n      \"log_delta_to_alpha\": {}\n    }},\n    \"paired_propofol_minus_awake_emg_subset\": {{\n      \"e_ext_all3_nats\": {},\n      \"e_ext_emg_only_nats\": {},\n      \"margin_all3_nats\": {},\n      \"margin_emg_only_nats\": {},\n      \"car_e_ext_all3_nats\": {},\n      \"car_e_ext_emg_only_nats\": {},\n      \"car_margin_all3_nats\": {},\n      \"car_margin_emg_only_nats\": {}\n    }},\n    \"subjects\": [\n{}\n    ]\n  }},\n  \"tms_vs_resting_same_subject_bridge\": {{\n    \"overlap_count\": {},\n    \"emg_overlap_count\": {},\n    \"overlap_subject_ids\": [{}],\n    \"emg_overlap_subject_ids\": [{}],\n    \"correlations_all_overlap\": [\n{}\n    ],\n    \"correlations_emg_overlap\": [\n{}\n    ]\n  }},\n  \"cohort2_ds002721_affective_full\": {{\n    \"doi\": \"{}\",\n    \"license\": \"{}\",\n    \"subject_count\": {},\n    \"valid_2x2_subject_count\": {},\n    \"total_trials\": {},\n    \"trial0_cross_check_matches\": {},\n    \"trial0_cross_check_total\": {},\n    \"max_lr_parity_err_faa\": {},\n    \"max_lr_parity_err_ft_bg\": {},\n    \"max_lr_even_err_alpha\": {},\n    \"max_lr_even_err_ft_bg\": {},\n    \"global_min_ssa_cmi_nats\": {},\n    \"total_laminar_overlaps\": {},\n    \"psychometric_validation\": {{\n      \"mean_r_pleasant_happy\": {},\n      \"mean_r_pleasant_tender\": {},\n      \"mean_r_pleasant_afraid\": {},\n      \"mean_r_pleasant_angry\": {},\n      \"mean_r_energetic_happy\": {},\n      \"mean_r_energetic_sad\": {},\n      \"mean_r_angry_afraid\": {},\n      \"mean_r_tense_afraid\": {},\n      \"pos_r_pleasant_happy\": {},\n      \"pos_r_pleasant_tender\": {},\n      \"neg_r_pleasant_afraid\": {},\n      \"neg_r_pleasant_angry\": {},\n      \"pos_r_energetic_happy\": {},\n      \"neg_r_energetic_sad\": {},\n      \"pos_r_angry_afraid\": {},\n      \"pos_r_tense_afraid\": {}\n    }},\n    \"continuous_ols_wilcoxon_dp\": {{\n      \"ols_bv_faa\": {},\n      \"ols_ba_faa\": {},\n      \"ols_bv_ft_bg\": {},\n      \"ols_ba_ft_bg\": {},\n      \"ols_bv_even_alpha\": {},\n      \"ols_ba_even_alpha\": {},\n      \"ols_bv_even_beta_gamma\": {},\n      \"ols_ba_even_beta_gamma\": {},\n      \"ols_bv_delta\": {},\n      \"ols_ba_delta\": {},\n      \"ols_bv_theta\": {},\n      \"ols_ba_theta\": {}\n    }},\n    \"balanced_2x2_wilcoxon_dp\": {{\n      \"delta_v_faa\": {},\n      \"delta_a_faa\": {},\n      \"delta_v_ft_bg\": {},\n      \"delta_a_ft_bg\": {},\n      \"delta_v_even_alpha\": {},\n      \"delta_a_even_alpha\": {},\n      \"delta_v_even_beta_gamma\": {},\n      \"delta_a_even_beta_gamma\": {},\n      \"delta_v_delta\": {},\n      \"delta_a_delta\": {},\n      \"delta_v_theta\": {},\n      \"delta_a_theta\": {}\n    }},\n    \"multiple_testing_correction\": {{\n      \"ols_12_tests\": [\n{}\n      ],\n      \"balanced_2x2_12_tests\": [\n{}\n      ]\n    }},\n    \"covariance_music_minus_baseline\": {{\n      \"b_int_scalp_12_nats\": {},\n      \"i_lr_nats\": {}\n    }},\n    \"subjects\": [\n{}\n    ]\n  }},\n  \"stouffer_meta_calibration\": {{\n    \"disjoint_ds005620_split\": {{\n      \"description\": \"Independent disjoint subject split within ds005620 propofol cohort combining TMS-EEG PCI_st collapse (N=12) with propofol resting alpha surge on strictly non-overlapping resting-only subjects (N=7, zero shared participants).\",\n      \"overlap_count\": {},\n      \"cohort_a_subject_ids\": [{}],\n      \"cohort_b_subject_ids\": [{}],\n      \"cohort_b_alpha_stats\": {},\n      \"weights\": [{}, {}],\n      \"z_components\": [{}, {}],\n      \"z_meta\": {},\n      \"normalized_weight_sq_sum\": {},\n      \"sum_z_sq\": {},\n      \"cauchy_schwarz_slack\": {}\n    }},\n    \"cross_dataset_independent_benchmark\": {{\n      \"description\": \"Algebraic Stouffer calibration of two strictly independent open-access human EEG datasets combining ds005620 TMS-EEG PCI_st collapse (N=12) and ds002721 arousal alpha desynchronization (N=31, zero shared participants, distinct experimental constructs and datasets).\",\n      \"datasets\": [\"ds005620\", \"ds002721\"],\n      \"overlap_count\": 0,\n      \"weights\": [{}, {}],\n      \"z_components\": [{}, {}],\n      \"z_meta\": {},\n      \"normalized_weight_sq_sum\": {},\n      \"sum_z_sq\": {},\n      \"cauchy_schwarz_slack\": {}\n    }}\n  }}\n}}\n",
        json_escape(mode),
        json_escape(&tms.doi),
        json_escape(&tms.license),
        tms.subject_count,
        fmt_f64(PCI_K_ST),
        PCI_N_STEPS,
        fmt_f64(PCI_MIN_SNR_PRIMARY),
        fmt_f64(tms.early_decay_uv_threshold),
        clean10_id_json.join(", "),
        flagged_decay_id_json.join(", "),
        fmt_f64(tms.global_max_scale_invariance_err),
        fmt_f64(tms.global_max_flat_control_pci),
        fmt_f64(tms.self_baseline_control_max_pci),
        format_exact_stats_json(&tms.paired_pci_st_primary),
        format_exact_stats_json(&tms.paired_pci_st_snr_pow3),
        format_exact_stats_json(&tms.paired_pci_st_snr_rms3),
        format_exact_stats_json(&tms.paired_pci_st_all_99pct),
        format_exact_stats_json(&tms.paired_pci_st_delayed_32ms),
        format_exact_stats_json(&tms.paired_pci_st_delayed_40ms),
        format_exact_stats_json(&tms.paired_pci_st_no_decay_clean10),
        format_exact_stats_json(&tms.paired_pci_st_no_decay_clean10_delayed_32ms),
        format_exact_stats_json(&tms.paired_n_comp_primary),
        format_exact_stats_json(&tms.paired_gmfp_ratio),
        format_exact_stats_json(&tms.paired_gmfp_base_uv),
        format_exact_stats_json(&tms.paired_gmfp_resp_uv),
        tms_subs_json.join(",\n"),
        json_escape(&rest.doi),
        json_escape(&rest.license),
        rest.subject_count,
        rest.emg_subject_count,
        fmt_f64(rest.global_min_ssa_cmi_nats),
        fmt_f64(rest.global_min_ssa_cmi_car_nats),
        fmt_opt_usize(rest.total_laminar_overlaps),
        fmt_opt_usize(rest.total_laminar_overlaps_car),
        fmt_f64(rest.mean_eog_frac_awake_emg_subset),
        fmt_f64(rest.mean_eog_frac_propofol_emg_subset),
        fmt_f64(rest.mean_eog_frac_car_awake_emg_subset),
        fmt_f64(rest.mean_eog_frac_car_propofol_emg_subset),
        rest.awake_pos_unity_car_emg,
        format_exact_stats_json(&rest.paired_all_i_lr),
        format_exact_stats_json(&rest.paired_all_b_int),
        format_exact_stats_json(&rest.paired_all_e_ext_eog),
        format_exact_stats_json(&rest.paired_all_e_ext_veog),
        format_exact_stats_json(&rest.paired_all_e_ext_heog),
        format_exact_stats_json(&rest.paired_all_margin_eog),
        format_exact_stats_json(&rest.paired_all_car_i_lr),
        format_exact_stats_json(&rest.paired_all_car_b_int),
        format_exact_stats_json(&rest.paired_all_car_e_ext_eog),
        format_exact_stats_json(&rest.paired_all_car_margin_eog),
        format_exact_stats_json(&rest.paired_all_alpha_power),
        format_exact_stats_json(&rest.paired_all_delta_power),
        format_exact_stats_json(&rest.paired_all_log_delta_to_alpha),
        format_exact_stats_json(&rest.paired_emg_e_ext_all3),
        format_exact_stats_json(&rest.paired_emg_e_ext_emg_only),
        format_exact_stats_json(&rest.paired_emg_margin_all3),
        format_exact_stats_json(&rest.paired_emg_margin_emg_only),
        format_exact_stats_json(&rest.paired_emg_car_e_ext_all3),
        format_exact_stats_json(&rest.paired_emg_car_e_ext_emg_only),
        format_exact_stats_json(&rest.paired_emg_car_margin_all3),
        format_exact_stats_json(&rest.paired_emg_car_margin_emg_only),
        rest_subs_json.join(",\n"),
        bridge.overlap_subject_ids.len(),
        bridge.emg_overlap_subject_ids.len(),
        ov_ids.join(", "),
        emg_ov_ids.join(", "),
        all_corrs.join(",\n"),
        emg_corrs.join(",\n"),
        json_escape(&aff.doi),
        json_escape(&aff.license),
        aff.subject_count,
        aff.valid_2x2_subject_count,
        aff.total_trials,
        aff.trial0_matches,
        aff.trial0_total,
        fmt_f64(aff.max_lr_parity_err_faa),
        fmt_f64(aff.max_lr_parity_err_ft_bg),
        fmt_f64(aff.max_lr_even_err_alpha),
        fmt_f64(aff.max_lr_even_err_ft_bg),
        fmt_f64(aff.global_min_ssa_cmi_nats),
        fmt_opt_usize(aff.total_laminar_overlaps),
        fmt_f64(aff.mean_r_pleasant_happy),
        fmt_f64(aff.mean_r_pleasant_tender),
        fmt_f64(aff.mean_r_pleasant_afraid),
        fmt_f64(aff.mean_r_pleasant_angry),
        fmt_f64(aff.mean_r_energetic_happy),
        fmt_f64(aff.mean_r_energetic_sad),
        fmt_f64(aff.mean_r_angry_afraid),
        fmt_f64(aff.mean_r_tense_afraid),
        aff.pos_r_pleasant_happy,
        aff.pos_r_pleasant_tender,
        aff.neg_r_pleasant_afraid,
        aff.neg_r_pleasant_angry,
        aff.pos_r_energetic_happy,
        aff.neg_r_energetic_sad,
        aff.pos_r_angry_afraid,
        aff.pos_r_tense_afraid,
        format_exact_stats_json(&aff.ols_bv_faa),
        format_exact_stats_json(&aff.ols_ba_faa),
        format_exact_stats_json(&aff.ols_bv_ft_bg),
        format_exact_stats_json(&aff.ols_ba_ft_bg),
        format_exact_stats_json(&aff.ols_bv_even_alpha),
        format_exact_stats_json(&aff.ols_ba_even_alpha),
        format_exact_stats_json(&aff.ols_bv_even_beta_gamma),
        format_exact_stats_json(&aff.ols_ba_even_beta_gamma),
        format_exact_stats_json(&aff.ols_bv_delta),
        format_exact_stats_json(&aff.ols_ba_delta),
        format_exact_stats_json(&aff.ols_bv_theta),
        format_exact_stats_json(&aff.ols_ba_theta),
        format_exact_stats_json(&aff.q2x2_dv_faa),
        format_exact_stats_json(&aff.q2x2_da_faa),
        format_exact_stats_json(&aff.q2x2_dv_ft_bg),
        format_exact_stats_json(&aff.q2x2_da_ft_bg),
        format_exact_stats_json(&aff.q2x2_dv_even_alpha),
        format_exact_stats_json(&aff.q2x2_da_even_alpha),
        format_exact_stats_json(&aff.q2x2_dv_even_beta_gamma),
        format_exact_stats_json(&aff.q2x2_da_even_beta_gamma),
        format_exact_stats_json(&aff.q2x2_dv_delta),
        format_exact_stats_json(&aff.q2x2_da_delta),
        format_exact_stats_json(&aff.q2x2_dv_theta),
        format_exact_stats_json(&aff.q2x2_da_theta),
        ols_fdr_json.join(",\n"),
        q2x2_fdr_json.join(",\n"),
        format_exact_stats_json(&aff.cov_music_minus_base_b_int),
        format_exact_stats_json(&aff.cov_music_minus_base_i_lr),
        aff_subs_json.join(",\n"),
        disj_overlap_count,
        tms_id_json.join(", "),
        disj_rest_id_json.join(", "),
        format_exact_stats_json(&disj_alpha_stats),
        fmt_f64(disj_w[0]),
        fmt_f64(disj_w[1]),
        fmt_f64(disj_z[0]),
        fmt_f64(disj_z[1]),
        fmt_f64(disj_z_meta),
        fmt_f64(disj_uv),
        fmt_f64(disj_sum_z2),
        fmt_f64(disj_sum_z2 - disj_z_meta * disj_z_meta),
        fmt_f64(xds_w[0]),
        fmt_f64(xds_w[1]),
        fmt_f64(xds_z[0]),
        fmt_f64(xds_z[1]),
        fmt_f64(xds_z_meta),
        fmt_f64(xds_uv),
        fmt_f64(xds_sum_z2),
        fmt_f64(xds_sum_z2 - xds_z_meta * xds_z_meta),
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
    let run_laminar = mode == "full";
    let final_out = out_path.unwrap_or_else(|| {
        PathBuf::from(env!("CARGO_MANIFEST_DIR")).join(format!("results-{mode}.json"))
    });

    let tms = run_cohort1a_tms_pci(&data_dir)?;
    let rest = run_cohort1b_rest_full(&data_dir, run_laminar)?;
    let bridge = compute_tms_rest_bridge(&tms, &rest);
    let aff = run_cohort2_affective_full(&data_dir, run_laminar)?;

    let json = serialize_artifact(&mode, &tms, &rest, &bridge, &aff);
    if let Some(parent) = final_out.parent() {
        if !parent.as_os_str().is_empty() {
            fs::create_dir_all(parent).map_err(|e| format!("mkdir failed: {e}"))?;
        }
    }
    fs::write(&final_out, &json).map_err(|e| format!("write {} failed: {e}", final_out.display()))?;

    println!(
        "[multicohort-human-eeg-pci-rust] mode={mode} | TMS PCI_st (N={}): awake={:.2} -> propofol={:.2} (diff={:.2}, d={:.2}, p_wilcoxon={:.5}, p_perm={:.5}) | Rest Full (N={}, emg={}): log(D/A) diff={:.2} (p_w={:.6}), alpha diff={:.2} (p_w={:.6}) | Affective Full (N={}, trials={}): FAA bV={:.4} (p_w={:.4}), FT_bg bV={:.4} (p_w={:.4}), theta bV={:.4} (p_w={:.4}) | wrote {}",
        tms.subject_count,
        tms.paired_pci_st_primary.mean_a,
        tms.paired_pci_st_primary.mean_b,
        tms.paired_pci_st_primary.mean_diff,
        tms.paired_pci_st_primary.cohens_d,
        tms.paired_pci_st_primary.p_wilcoxon_dp_two_sided,
        tms.paired_pci_st_primary.p_perm_two_sided.unwrap_or(1.0),
        rest.subject_count,
        rest.emg_subject_count,
        rest.paired_all_log_delta_to_alpha.mean_diff,
        rest.paired_all_log_delta_to_alpha.p_wilcoxon_dp_two_sided,
        rest.paired_all_alpha_power.mean_diff,
        rest.paired_all_alpha_power.p_wilcoxon_dp_two_sided,
        aff.subject_count,
        aff.total_trials,
        aff.ols_bv_faa.mean_diff,
        aff.ols_bv_faa.p_wilcoxon_dp_two_sided,
        aff.ols_bv_ft_bg.mean_diff,
        aff.ols_bv_ft_bg.p_wilcoxon_dp_two_sided,
        aff.ols_bv_theta.mean_diff,
        aff.ols_bv_theta.p_wilcoxon_dp_two_sided,
        final_out.display()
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
// Unit Tests (>= 6 Deterministic Verification Tests)
// =================================================================================================

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_pci_st_nonneg_flat_zero_and_scale_invariance() {
        let base: Vec<f64> = (0..44).map(|i| 0.1 * ((i as f64) * 0.3).sin()).collect();
        let flat = vec![3.5_f64; 36];
        assert_eq!(pci_st_component(&base, &flat, PCI_K_ST, PCI_N_STEPS), 0.0);

        let resp: Vec<f64> = (0..36)
            .map(|i| 2.0 * ((i as f64) * 0.45).sin() + 1.1 * ((i as f64) * 1.1).cos())
            .collect();
        let p1 = pci_st_component(&base, &resp, PCI_K_ST, PCI_N_STEPS);
        assert!(p1 > 0.0, "structured response must have positive PCI_st");

        let base_s: Vec<f64> = base.iter().map(|v| v * 4.25).collect();
        let resp_s: Vec<f64> = resp.iter().map(|v| v * 4.25).collect();
        let p2 = pci_st_component(&base_s, &resp_s, PCI_K_ST, PCI_N_STEPS);
        assert!((p1 - p2).abs() < 1e-12, "PCI_st must be scale-invariant: {p1} vs {p2}");
    }

    #[test]
    fn test_wilcoxon_dp_matches_brute_force_and_symmetry() {
        let n = 10_usize;
        let dp = wilcoxon_dp_counts(n);
        let max_w = n * (n + 1) / 2;
        let mut brute = vec![0_u128; max_w + 1];
        for mask in 0..(1_usize << n) {
            let mut w = 0_usize;
            for i in 0..n {
                if (mask & (1 << i)) != 0 {
                    w += i + 1;
                }
            }
            brute[w] += 1;
        }
        assert_eq!(dp, brute);
        for w in 0..=max_w {
            assert_eq!(dp[w], dp[max_w - w]);
        }

        // Verify N = 19 and N = 31 exact DP normalization and symmetry
        for &k in &[19_usize, 31_usize] {
            let dpk = wilcoxon_dp_counts(k);
            let sum: u128 = dpk.iter().sum();
            assert_eq!(sum, 1_u128 << k);
            let mk = k * (k + 1) / 2;
            for w in 0..=mk {
                assert_eq!(dpk[w], dpk[mk - w]);
            }
        }
    }

    #[test]
    fn test_cholesky_spd_ssa_and_laminar_decoupled() {
        let mut id = vec![0.0_f64; 144];
        for i in 0..12 {
            id[i * 12 + i] = 1.0;
        }
        let sub: Vec<usize> = (0..12).collect();
        let (b_int, cuts) = exact_b_int_flat(&id, 12, &sub).unwrap();
        assert_eq!(cuts, 2047);
        assert!(b_int.abs() < 1e-12);
        let (min_cmi, max_cmi, _, triples) = triple_ssa_cmi_summary_flat(&id, 12, &sub).unwrap();
        assert_eq!(triples, 660);
        assert!(min_cmi.abs() < 1e-12 && max_cmi.abs() < 1e-12);
        let (auto_cnt, ov) = exact_laminar_audit_flat(&id, 12, &sub).unwrap();
        assert_eq!(auto_cnt, 0);
        assert_eq!(ov, 0);
    }

    #[test]
    fn test_bivariate_ols_exact_recovery_under_correlated_predictors() {
        let x1 = vec![1.0, 2.0, 3.0, 4.0, 5.0, 6.0, 7.0, 8.0];
        let x2 = vec![1.2, 2.5, 2.8, 4.4, 4.7, 6.3, 6.8, 8.5];
        let y: Vec<f64> = x1
            .iter()
            .zip(x2.iter())
            .map(|(a, b)| -1.75 + 2.5 * a - 0.8 * b)
            .collect();
        let (b0, b1, b2) = bivariate_ols(&x1, &x2, &y).unwrap();
        assert!((b0 - (-1.75)).abs() < 1e-12);
        assert!((b1 - 2.5).abs() < 1e-12);
        assert!((b2 - (-0.8)).abs() < 1e-12);
    }

    #[test]
    fn test_stouffer_unit_variance_and_cauchy_schwarz() {
        let w = [3.741657, 4.358899, 5.567764];
        let z = [2.4, -1.1, 3.2];
        let (z_meta, uv, z2) = stouffer_meta_z(&w, &z);
        assert!((uv - 1.0).abs() < 1e-12);
        assert!(z_meta * z_meta <= z2 + 1e-12);
        let w_scaled: Vec<f64> = w.iter().map(|v| v * 7.5).collect();
        let (z_meta2, _, _) = stouffer_meta_z(&w_scaled, &z);
        assert!((z_meta - z_meta2).abs() < 1e-12);
    }

    #[test]
    fn test_concordance_pearson_spearman_kendall_bounds() {
        let x = [1.0, 2.0, 4.0, 8.0, 16.0];
        let y = [3.0, 5.0, 9.0, 17.0, 33.0];
        let y_neg: Vec<f64> = y.iter().map(|v| -v).collect();
        assert!((pearson_corr(&x, &y) - 1.0).abs() < 1e-12);
        assert!((spearman_corr(&x, &y) - 1.0).abs() < 1e-12);
        assert!((kendall_tau(&x, &y) - 1.0).abs() < 1e-12);
        assert!((pearson_corr(&x, &y_neg) + 1.0).abs() < 1e-12);
        assert!((kendall_tau(&x, &y_neg) + 1.0).abs() < 1e-12);
    }

    #[test]
    fn test_wilcoxon_tied_dp_exact_matches_brute_force() {
        // Case A: 5 tied items at |d|=1 (mid-rank 3.0 -> doubled rank 6) with W_+ = 3.0.
        // Untied DP at W_+=3 gives 10/2048, whereas exact tied DP gives 12/2048.
        let diffs_a = [1.0, -1.0, -1.0, -1.0, -1.0, -2.0, -3.0, -4.0, -5.0, -6.0, -7.0];
        let stats_a = one_sample_exact_stats(&diffs_a, 0.0, mean_vec(&diffs_a));
        assert!(stats_a.wilcoxon_has_ties);
        assert_eq!(stats_a.n_nonzero, 11);
        assert!((stats_a.wilcoxon_w_plus - 3.0).abs() < 1e-12);
        assert!((stats_a.p_wilcoxon_dp_two_sided - 12.0 / 2048.0).abs() < 1e-15);

        // Case B: Half-integer W_+ = 3.5 (6 tied items at |d|=1, mid-rank 3.5 -> doubled rank 7).
        // Untied DP at W_+=3.5 gives 10/2048, whereas exact tied DP gives 14/2048.
        let diffs = [1.0, -1.0, -1.0, -1.0, -1.0, -1.0, -2.0, -2.0, -3.0, -4.0, -5.0];
        let stats = one_sample_exact_stats(&diffs, 0.0, mean_vec(&diffs));
        assert!(stats.wilcoxon_has_ties);
        assert_eq!(stats.n_nonzero, 11);
        assert!((stats.wilcoxon_w_plus - 3.5).abs() < 1e-12);
        assert_eq!(stats.wilcoxon_dp_symmetry_err, 0);

        // Exhaustive 2^11 brute-force verification over the exact tied mid-ranks
        let wr = compute_wilcoxon_ranks(&diffs);
        let max_w2: usize = wr.doubled_ranks.iter().sum();
        let dev_obs = (2 * wr.w2_plus).abs_diff(max_w2);
        let mut brute_exceed = 0_usize;
        let total = 1_usize << wr.n_nonzero;
        for mask in 0..total {
            let mut w2 = 0_usize;
            for (i, &r2) in wr.doubled_ranks.iter().enumerate() {
                if (mask & (1 << i)) != 0 {
                    w2 += r2;
                }
            }
            if (2 * w2).abs_diff(max_w2) >= dev_obs {
                brute_exceed += 1;
            }
        }
        let expected_p = (brute_exceed as f64) / (total as f64);
        assert_eq!(brute_exceed, 14, "exact tied exceedance count at W_+=3.5 must be 14/2048");
        assert!((stats.p_wilcoxon_dp_two_sided - expected_p).abs() < 1e-15);

        // Verify exact tie-corrected variance in wilcoxon_z_approx:
        // tie groups: size 6 (6^3 - 6 = 210) and size 2 (2^3 - 2 = 6), sum = 216
        let mu: f64 = 11.0 * 12.0 / 4.0;
        let var_tie: f64 = (11.0 * 12.0 * 23.0) / 24.0 - 216.0 / 48.0;
        let expected_z = (3.5 - mu) / var_tie.sqrt();
        assert!((stats.wilcoxon_z_approx - expected_z).abs() < 1e-12);

        // Case C: Exact real n_comp_primary difference vector from ds005620 TMS-EEG (N=12, 1 zero)
        let n_comp_diffs = [-3.0, -3.0, -2.0, -4.0, 0.0, -4.0, -3.0, -3.0, -3.0, 2.0, 1.0, -1.0];
        let nc = one_sample_exact_stats(&n_comp_diffs, 6.333333333333, 4.416666666667);
        assert!(nc.wilcoxon_has_ties);
        assert_eq!(nc.n_nonzero, 11);
        assert!((nc.wilcoxon_w_plus - 5.0).abs() < 1e-12);
        assert!((nc.p_wilcoxon_dp_two_sided - 20.0 / 2048.0).abs() < 1e-15);
    }

    #[test]
    fn test_bh_fdr_and_holm_exact() {
        let ps = [0.005, 0.011, 0.022, 0.50];
        let q = benjamini_hochberg_fdr(&ps);
        let h = holm_bonferroni(&ps);
        assert!((q[0] - 0.020).abs() < 1e-12);
        assert!((q[1] - 0.022).abs() < 1e-12);
        assert!((q[2] - (0.022 * 4.0 / 3.0)).abs() < 1e-12);
        assert!((q[3] - 0.50).abs() < 1e-12);
        assert!((h[0] - 0.020).abs() < 1e-12);
        assert!((h[1] - 0.033).abs() < 1e-12);
        assert!((h[2] - 0.044).abs() < 1e-12);
        assert!((h[3] - 0.50).abs() < 1e-12);
    }
}
