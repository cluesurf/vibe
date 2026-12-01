use std::env;
use std::fs;
use std::path::{Path, PathBuf};
use std::process;

// =================================================================================================
// Empirical Open-Access Human EEG Validation Engine (OpenNeuro ds005620 & ds002721)
//
// Zero external crate dependencies (std only), strictly deterministic (zero PRNG calls).
// Analyzes real CC0 human EEG covariance & affective-valence datasets extracted in `note/data/eeg/`:
//   Part 1: OpenNeuro ds005620 (N = 10 consecutive humans, Awake EC vs Propofol Sedation Rest,
//           12 bilateral scalp channels + 3 real peripheral channels VEOG/HEOG/EMG).
//   Part 2: OpenNeuro ds002721 (N = 10 consecutive humans, 400 affective music trials across 2x2
//           valence x arousal quadrants + baseline vs music 12x12 scalp covariance).
//
// CLI flags:
//   --mode full|smoke      Execution mode (default: full)
//   --data-dir <dir>       Directory holding ds005620-propofol-cov.json & ds002721-affective-valence.json
//   --out <path>           Output JSON path (default: results-full.json or results-smoke.json)
// =================================================================================================

// =================================================================================================
// Zero-Dependency Deterministic JSON Parser
// =================================================================================================

#[derive(Clone, Debug)]
enum JsonVal {
    Null,
    Bool,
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

    fn as_f64(&self) -> Result<f64, String> {
        match self {
            JsonVal::Num(x) => Ok(*x),
            _ => Err("expected JSON number".to_string()),
        }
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

    fn as_matrix(&self) -> Result<Vec<Vec<f64>>, String> {
        let rows = self.as_arr()?;
        let mut out = Vec::with_capacity(rows.len());
        for r in rows {
            let cols = r.as_arr()?;
            let mut row = Vec::with_capacity(cols.len());
            for c in cols {
                row.push(c.as_f64()?);
            }
            out.push(row);
        }
        Ok(out)
    }

    fn as_usize_vec(&self) -> Result<Vec<usize>, String> {
        let items = self.as_arr()?;
        let mut out = Vec::with_capacity(items.len());
        for it in items {
            let x = it.as_f64()?;
            if x < 0.0 || !x.is_finite() {
                return Err(format!("invalid index {x}"));
            }
            out.push(x as usize);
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
                    return Err("unterminated JSON string escape".to_string());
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
                    Ok(JsonVal::Bool)
                } else {
                    Err(format!("invalid literal at byte {}", self.pos))
                }
            }
            Some(b'f') => {
                if self.bytes.get(self.pos..self.pos + 5) == Some(b"false") {
                    self.pos += 5;
                    Ok(JsonVal::Bool)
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

// =================================================================================================
// Exact Gaussian Differential-Entropy SSA, Cholesky SPD, B_int & Laminarity Engine
// =================================================================================================

fn check_symmetry(mat: &[Vec<f64>]) -> Result<f64, String> {
    let n = mat.len();
    if n == 0 {
        return Err("empty covariance matrix".to_string());
    }
    let mut max_asym = 0.0_f64;
    for i in 0..n {
        if mat[i].len() != n {
            return Err(format!("non-square matrix at row {i}"));
        }
        for j in (i + 1)..n {
            let d = (mat[i][j] - mat[j][i]).abs();
            if !d.is_finite() {
                return Err(format!("non-finite entry at ({i},{j})"));
            }
            if d > max_asym {
                max_asym = d;
            }
        }
    }
    Ok(max_asym)
}

fn cholesky_log_det_and_min_diag(mat: &[Vec<f64>]) -> Result<(f64, f64), String> {
    let n = mat.len();
    let mut l = vec![vec![0.0_f64; n]; n];
    let mut log_det = 0.0_f64;
    let mut min_diag = f64::INFINITY;
    for i in 0..n {
        if mat[i].len() != n {
            return Err("non-square covariance matrix".to_string());
        }
        for j in 0..=i {
            let mut sum = mat[i][j];
            for k in 0..j {
                sum -= l[i][k] * l[j][k];
            }
            if i == j {
                if sum <= 0.0 || !sum.is_finite() {
                    return Err(format!("non-SPD pivot {sum} at index {i}"));
                }
                let d = sum.sqrt();
                l[i][j] = d;
                if d < min_diag {
                    min_diag = d;
                }
                log_det += 2.0 * d.ln();
            } else {
                l[i][j] = sum / l[j][j];
            }
        }
    }
    Ok((log_det, min_diag))
}

fn submatrix(cov: &[Vec<f64>], idxs: &[usize]) -> Vec<Vec<f64>> {
    let k = idxs.len();
    let mut sub = vec![vec![0.0_f64; k]; k];
    for (a, &ia) in idxs.iter().enumerate() {
        for (b, &ib) in idxs.iter().enumerate() {
            sub[a][b] = cov[ia][ib];
        }
    }
    sub
}

fn log_det_subset(cov: &[Vec<f64>], idxs: &[usize]) -> Result<f64, String> {
    if idxs.is_empty() {
        return Ok(0.0);
    }
    if idxs.len() == 1 {
        let v = cov[idxs[0]][idxs[0]];
        if v <= 0.0 || !v.is_finite() {
            return Err("non-positive variance".to_string());
        }
        return Ok(v.ln());
    }
    Ok(cholesky_log_det_and_min_diag(&submatrix(cov, idxs))?.0)
}

fn gaussian_mi_nats(cov: &[Vec<f64>], a: &[usize], b: &[usize]) -> Result<f64, String> {
    if a.is_empty() || b.is_empty() {
        return Ok(0.0);
    }
    let mut ab = Vec::with_capacity(a.len() + b.len());
    ab.extend_from_slice(a);
    ab.extend_from_slice(b);
    let ld_a = log_det_subset(cov, a)?;
    let ld_b = log_det_subset(cov, b)?;
    let ld_ab = log_det_subset(cov, &ab)?;
    Ok(0.5 * (ld_a + ld_b - ld_ab))
}

fn gaussian_cmi_nats(
    cov: &[Vec<f64>],
    a: &[usize],
    c: &[usize],
    b: &[usize],
) -> Result<f64, String> {
    let mut ab = Vec::with_capacity(a.len() + b.len());
    ab.extend_from_slice(a);
    ab.extend_from_slice(b);
    let mut bc = Vec::with_capacity(b.len() + c.len());
    bc.extend_from_slice(b);
    bc.extend_from_slice(c);
    let mut abc = Vec::with_capacity(a.len() + b.len() + c.len());
    abc.extend_from_slice(a);
    abc.extend_from_slice(b);
    abc.extend_from_slice(c);
    let ld_ab = log_det_subset(cov, &ab)?;
    let ld_bc = log_det_subset(cov, &bc)?;
    let ld_b = log_det_subset(cov, b)?;
    let ld_abc = log_det_subset(cov, &abc)?;
    Ok(0.5 * (ld_ab + ld_bc - ld_b - ld_abc))
}

/// Exact exhaustive bipartition minimum cut B_int(subset) over all 2^{k-1} - 1 cuts.
fn exact_b_int(cov: &[Vec<f64>], subset: &[usize]) -> Result<(f64, usize), String> {
    let k = subset.len();
    if k < 2 {
        return Ok((0.0, 0));
    }
    let ld_all = log_det_subset(cov, subset)?;
    let total_cuts = (1_usize << (k - 1)) - 1;
    let mut min_mi = f64::INFINITY;
    let mut x_buf = Vec::with_capacity(k);
    let mut y_buf = Vec::with_capacity(k);
    for mask in 0..total_cuts {
        x_buf.clear();
        y_buf.clear();
        x_buf.push(subset[0]);
        for bit in 0..(k - 1) {
            if (mask & (1 << bit)) != 0 {
                x_buf.push(subset[bit + 1]);
            } else {
                y_buf.push(subset[bit + 1]);
            }
        }
        let ld_x = log_det_subset(cov, &x_buf)?;
        let ld_y = log_det_subset(cov, &y_buf)?;
        let mi = 0.5 * (ld_x + ld_y - ld_all);
        if mi < min_mi {
            min_mi = mi;
        }
    }
    Ok((min_mi.max(0.0), total_cuts))
}

/// All n*(n-1)*(n-2)/2 single-channel conditioning triples I(i : k | j).
fn triple_ssa_cmi_summary(cov: &[Vec<f64>]) -> Result<(f64, f64, f64, usize), String> {
    let n = cov.len();
    let mut min_cmi = f64::INFINITY;
    let mut max_cmi = f64::NEG_INFINITY;
    let mut sum_cmi = 0.0_f64;
    let mut count = 0_usize;
    for j in 0..n {
        for i in 0..n {
            if i == j {
                continue;
            }
            for k in (i + 1)..n {
                if k == j {
                    continue;
                }
                let cmi = gaussian_cmi_nats(cov, &[i], &[k], &[j])?;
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
    let mean_cmi = if count > 0 { sum_cmi / (count as f64) } else { 0.0 };
    Ok((min_cmi, max_cmi, mean_cmi, count))
}

/// Exact laminar family audit across all subsets of an n-channel SPD covariance (n <= 12).
fn exact_laminar_audit(cov: &[Vec<f64>]) -> Result<(usize, usize), String> {
    let n = cov.len();
    let total_masks = 1_usize << n;
    let mut log_dets = vec![0.0_f64; total_masks];
    let mut idx_buf = Vec::with_capacity(n);
    for mask in 1..total_masks {
        idx_buf.clear();
        for i in 0..n {
            if (mask & (1 << i)) != 0 {
                idx_buf.push(i);
            }
        }
        log_dets[mask] = log_det_subset(cov, &idx_buf)?;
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
// Exact Exhaustive 2^N Paired Sign-Flip Permutation Test (Zero PRNG) & Wilcoxon / Cohen's d
// =================================================================================================

#[derive(Clone, Debug)]
struct PairedPermStats {
    n: usize,
    mean_a: f64,
    mean_b: f64,
    mean_diff: f64,
    sd_diff: f64,
    cohens_d: f64,
    t_stat: f64,
    n_positive: usize,
    wilcoxon_w_plus: f64,
    wilcoxon_w_minus: f64,
    sign_flips_evaluated: usize,
    exceed_count_two_sided: usize,
    p_perm_two_sided: f64,
    sign_flip_symmetry_err: f64,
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

fn compute_wilcoxon_signed_rank(diffs: &[f64]) -> (f64, f64) {
    let mut nz: Vec<(f64, f64)> = diffs
        .iter()
        .copied()
        .filter(|d| d.abs() > 1e-15)
        .map(|d| (d.abs(), d))
        .collect();
    nz.sort_by(|a, b| a.0.total_cmp(&b.0));
    let mut w_plus = 0.0_f64;
    let mut w_minus = 0.0_f64;
    let mut i = 0;
    while i < nz.len() {
        let mut j = i + 1;
        while j < nz.len() && (nz[j].0 - nz[i].0).abs() <= 1e-15 {
            j += 1;
        }
        let avg_rank = 0.5 * ((i + 1 + j) as f64);
        for k in i..j {
            if nz[k].1 > 0.0 {
                w_plus += avg_rank;
            } else {
                w_minus += avg_rank;
            }
        }
        i = j;
    }
    (w_plus, w_minus)
}

fn paired_perm_stats(a: &[f64], b: &[f64]) -> PairedPermStats {
    let n = a.len();
    let mean_a = a.iter().sum::<f64>() / (n as f64);
    let mean_b = b.iter().sum::<f64>() / (n as f64);
    let diffs: Vec<f64> = a.iter().zip(b.iter()).map(|(x, y)| y - x).collect();
    one_sample_perm_stats(&diffs, mean_a, mean_b)
}

fn one_sample_perm_stats(diffs: &[f64], mean_a: f64, mean_b: f64) -> PairedPermStats {
    let n = diffs.len();
    let mean_diff = diffs.iter().sum::<f64>() / (n as f64);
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
    let (w_plus, w_minus) = compute_wilcoxon_signed_rank(diffs);
    let (total, exceed, p_perm) = exact_sign_flip_p_value(diffs);
    let neg_diffs: Vec<f64> = diffs.iter().map(|&d| -d).collect();
    let (_, _, p_neg) = exact_sign_flip_p_value(&neg_diffs);
    PairedPermStats {
        n,
        mean_a,
        mean_b,
        mean_diff,
        sd_diff,
        cohens_d,
        t_stat,
        n_positive,
        wilcoxon_w_plus: w_plus,
        wilcoxon_w_minus: w_minus,
        sign_flips_evaluated: total,
        exceed_count_two_sided: exceed,
        p_perm_two_sided: p_perm,
        sign_flip_symmetry_err: (p_perm - p_neg).abs(),
    }
}

fn pearson_corr(xs: &[f64], ys: &[f64]) -> f64 {
    let n = xs.len();
    if n < 2 {
        return 0.0;
    }
    let mx = xs.iter().sum::<f64>() / (n as f64);
    let my = ys.iter().sum::<f64>() / (n as f64);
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
    if dx > 0.0 && dy > 0.0 {
        num / (dx * dy).sqrt()
    } else {
        0.0
    }
}

fn unpack_corr_upper_tri(ut: &[f64], dim: usize) -> Result<Vec<Vec<f64>>, String> {
    let expected = dim * (dim - 1) / 2;
    if ut.len() != expected {
        return Err(format!(
            "expected {expected} strict upper-triangular entries for {dim}x{dim}, got {}",
            ut.len()
        ));
    }
    let mut mat = vec![vec![0.0_f64; dim]; dim];
    let mut idx = 0_usize;
    for i in 0..dim {
        mat[i][i] = 1.0;
        for j in (i + 1)..dim {
            let v = ut[idx];
            if !v.is_finite() {
                return Err(format!("non-finite upper-tri entry at ({i},{j})"));
            }
            mat[i][j] = v;
            mat[j][i] = v;
            idx += 1;
        }
    }
    Ok(mat)
}

/// Exact closed-form within-subject bivariate OLS: y_i = b0 + b1 * x1_i + b2 * x2_i.
/// Returns (b0, b1, b2) via centered 2x2 normal equations.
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

// =================================================================================================
// Part 1: OpenNeuro ds005620 Propofol Sedation vs Awake Analysis
// =================================================================================================

struct Ds5620CondMetrics {
    min_chol_diag: f64,
    max_asym: f64,
    log_det_15: f64,
    b_int_scalp_12: f64,
    bipartitions_evaluated: usize,
    e_ext_periph_3: f64,
    e_ext_veog_only: f64,
    e_ext_heog_only: f64,
    e_ext_emg_only: f64,
    e_ext_eog_pair: f64,
    eog_fraction_of_e_ext: f64,
    margin_whole: f64,
    graded_unity_whole: f64,
    margin_emg_only: f64,
    graded_unity_emg_only: f64,
    i_lr_nats: f64,
    min_ssa_cmi_nats: f64,
    max_ssa_cmi_nats: f64,
    mean_ssa_cmi_nats: f64,
    triples_evaluated: usize,
    petz_fidelity_lb_max_cmi: f64,
    autonomous_count_scalp12: Option<usize>,
    laminar_overlaps_scalp12: Option<usize>,
    // 62-channel Common Average Reference (CAR) scalp sensitivity
    car_min_chol_diag: f64,
    car_b_int_scalp_12: f64,
    car_e_ext_periph_3: f64,
    car_e_ext_veog_only: f64,
    car_e_ext_heog_only: f64,
    car_e_ext_emg_only: f64,
    car_e_ext_eog_pair: f64,
    car_eog_fraction_of_e_ext: f64,
    car_margin_whole: f64,
    car_graded_unity_whole: f64,
    car_margin_emg_only: f64,
    car_graded_unity_emg_only: f64,
    car_i_lr_nats: f64,
    car_min_ssa_cmi_nats: f64,
    car_max_ssa_cmi_nats: f64,
    car_laminar_overlaps_scalp12: Option<usize>,
    delta_power_uv2: f64,
    alpha_power_uv2: f64,
    delta_to_alpha_ratio: f64,
    log_delta_to_alpha: f64,
}

struct Ds5620SubjectResult {
    subject_id: String,
    awake: Ds5620CondMetrics,
    propofol: Ds5620CondMetrics,
}

struct Ds5620CohortResult {
    doi: String,
    license: String,
    subject_count: usize,
    subjects: Vec<Ds5620SubjectResult>,
    paired_i_lr: PairedPermStats,
    paired_b_int: PairedPermStats,
    paired_e_ext: PairedPermStats,
    paired_e_ext_veog: PairedPermStats,
    paired_e_ext_heog: PairedPermStats,
    paired_e_ext_emg: PairedPermStats,
    paired_margin_whole: PairedPermStats,
    paired_margin_emg_only: PairedPermStats,
    paired_max_ssa_cmi: PairedPermStats,
    paired_mean_ssa_cmi: PairedPermStats,
    paired_car_i_lr: PairedPermStats,
    paired_car_b_int: PairedPermStats,
    paired_car_e_ext: PairedPermStats,
    paired_car_e_ext_veog: PairedPermStats,
    paired_car_e_ext_heog: PairedPermStats,
    paired_car_e_ext_emg: PairedPermStats,
    paired_car_margin_whole: PairedPermStats,
    paired_car_margin_emg_only: PairedPermStats,
    paired_car_max_ssa_cmi: PairedPermStats,
    paired_delta_to_alpha: PairedPermStats,
    paired_log_delta_to_alpha: PairedPermStats,
    paired_alpha_power: PairedPermStats,
    paired_delta_power: PairedPermStats,
    awake_pos_unity_unipolar_all3: usize,
    awake_pos_unity_unipolar_emg: usize,
    awake_pos_unity_car_all3: usize,
    awake_pos_unity_car_emg: usize,
    mean_eog_frac_unipolar_awake: f64,
    mean_eog_frac_unipolar_propofol: f64,
    mean_eog_frac_car_awake: f64,
    mean_eog_frac_car_propofol: f64,
    global_min_ssa_cmi_nats: f64,
    global_min_ssa_cmi_car_nats: f64,
    total_laminar_overlaps: usize,
    total_laminar_overlaps_car: usize,
    null_decoupled_b_int: f64,
    null_decoupled_e_ext: f64,
    null_decoupled_i_lr: f64,
    null_decoupled_auto_count: usize,
    null_decoupled_overlaps: usize,
    periph_decoupled_max_margin_diff_err: f64,
}

fn analyze_ds5620_condition(
    cond_obj: &JsonVal,
    scalp: &[usize],
    hemi_l: &[usize],
    hemi_r: &[usize],
    env: &[usize],
    cap_ref_unipolar: f64,
    cap_ref_car: f64,
    run_laminar: bool,
) -> Result<Ds5620CondMetrics, String> {
    let corr = cond_obj.get("corr_15x15")?.as_matrix()?;
    if corr.len() != 15 {
        return Err(format!("expected 15x15 matrix, got {}", corr.len()));
    }
    let car_ut = cond_obj.get("corr_15x15_car_ut")?.as_f64_vec()?;
    let corr_car = unpack_corr_upper_tri(&car_ut, 15)?;

    let max_asym = check_symmetry(&corr)?;
    let _ = check_symmetry(&corr_car)?;
    let (log_det_15, min_chol_diag) = cholesky_log_det_and_min_diag(&corr)?;
    let (_, car_min_chol_diag) = cholesky_log_det_and_min_diag(&corr_car)?;

    // Unipolar metrics + peripheral-channel sensitivity decomposition (VEOG=12, HEOG=13, EMG=14)
    let (b_int_scalp_12, bipartitions_evaluated) = exact_b_int(&corr, scalp)?;
    let e_ext_periph_3 = gaussian_mi_nats(&corr, scalp, env)?;
    let e_ext_veog_only = gaussian_mi_nats(&corr, scalp, &[env[0]])?;
    let e_ext_heog_only = gaussian_mi_nats(&corr, scalp, &[env[1]])?;
    let e_ext_emg_only = gaussian_mi_nats(&corr, scalp, &[env[2]])?;
    let e_ext_eog_pair = gaussian_mi_nats(&corr, scalp, &[env[0], env[1]])?;
    let eog_fraction_of_e_ext = if e_ext_periph_3 > 1e-12 {
        e_ext_eog_pair / e_ext_periph_3
    } else {
        0.0
    };
    let margin_whole = b_int_scalp_12 - e_ext_periph_3;
    let graded_unity_whole = graded_unity(margin_whole, cap_ref_unipolar);
    let margin_emg_only = b_int_scalp_12 - e_ext_emg_only;
    let graded_unity_emg_only = graded_unity(margin_emg_only, cap_ref_unipolar);
    let i_lr_nats = gaussian_mi_nats(&corr, hemi_l, hemi_r)?;
    let cov_scalp = submatrix(&corr, scalp);
    let (min_ssa_cmi_nats, max_ssa_cmi_nats, mean_ssa_cmi_nats, triples_evaluated) =
        triple_ssa_cmi_summary(&cov_scalp)?;
    let petz_fidelity_lb_max_cmi = (-max_ssa_cmi_nats.max(0.0) / 2.0).exp();
    let (autonomous_count_scalp12, laminar_overlaps_scalp12) = if run_laminar {
        let (a, o) = exact_laminar_audit(&cov_scalp)?;
        (Some(a), Some(o))
    } else {
        (None, None)
    };

    // 62-channel CAR scalp sensitivity + peripheral decomposition
    let (car_b_int_scalp_12, _) = exact_b_int(&corr_car, scalp)?;
    let car_e_ext_periph_3 = gaussian_mi_nats(&corr_car, scalp, env)?;
    let car_e_ext_veog_only = gaussian_mi_nats(&corr_car, scalp, &[env[0]])?;
    let car_e_ext_heog_only = gaussian_mi_nats(&corr_car, scalp, &[env[1]])?;
    let car_e_ext_emg_only = gaussian_mi_nats(&corr_car, scalp, &[env[2]])?;
    let car_e_ext_eog_pair = gaussian_mi_nats(&corr_car, scalp, &[env[0], env[1]])?;
    let car_eog_fraction_of_e_ext = if car_e_ext_periph_3 > 1e-12 {
        car_e_ext_eog_pair / car_e_ext_periph_3
    } else {
        0.0
    };
    let car_margin_whole = car_b_int_scalp_12 - car_e_ext_periph_3;
    let car_graded_unity_whole = graded_unity(car_margin_whole, cap_ref_car);
    let car_margin_emg_only = car_b_int_scalp_12 - car_e_ext_emg_only;
    let car_graded_unity_emg_only = graded_unity(car_margin_emg_only, cap_ref_car);
    let car_i_lr_nats = gaussian_mi_nats(&corr_car, hemi_l, hemi_r)?;
    let cov_scalp_car = submatrix(&corr_car, scalp);
    let (car_min_ssa_cmi_nats, car_max_ssa_cmi_nats, _, _) =
        triple_ssa_cmi_summary(&cov_scalp_car)?;
    let car_laminar_overlaps_scalp12 = if run_laminar {
        let (_, o) = exact_laminar_audit(&cov_scalp_car)?;
        Some(o)
    } else {
        None
    };

    let bp = cond_obj.get("bandpower_scalp_mean_uv2")?;
    let delta_power_uv2 = bp.get("delta_1_4hz")?.as_f64()?;
    let alpha_power_uv2 = bp.get("alpha_8_13hz")?.as_f64()?;
    let delta_to_alpha_ratio = bp.get("delta_to_alpha_ratio")?.as_f64()?;
    let log_delta_to_alpha = bp.get("log_delta_to_alpha")?.as_f64()?;

    Ok(Ds5620CondMetrics {
        min_chol_diag,
        max_asym,
        log_det_15,
        b_int_scalp_12,
        bipartitions_evaluated,
        e_ext_periph_3,
        e_ext_veog_only,
        e_ext_heog_only,
        e_ext_emg_only,
        e_ext_eog_pair,
        eog_fraction_of_e_ext,
        margin_whole,
        graded_unity_whole,
        margin_emg_only,
        graded_unity_emg_only,
        i_lr_nats,
        min_ssa_cmi_nats,
        max_ssa_cmi_nats,
        mean_ssa_cmi_nats,
        triples_evaluated,
        petz_fidelity_lb_max_cmi,
        autonomous_count_scalp12,
        laminar_overlaps_scalp12,
        car_min_chol_diag,
        car_b_int_scalp_12,
        car_e_ext_periph_3,
        car_e_ext_veog_only,
        car_e_ext_heog_only,
        car_e_ext_emg_only,
        car_e_ext_eog_pair,
        car_eog_fraction_of_e_ext,
        car_margin_whole,
        car_graded_unity_whole,
        car_margin_emg_only,
        car_graded_unity_emg_only,
        car_i_lr_nats,
        car_min_ssa_cmi_nats,
        car_max_ssa_cmi_nats,
        car_laminar_overlaps_scalp12,
        delta_power_uv2,
        alpha_power_uv2,
        delta_to_alpha_ratio,
        log_delta_to_alpha,
    })
}

fn run_part1_ds5620(data_dir: &Path, run_laminar: bool) -> Result<Ds5620CohortResult, String> {
    let path = data_dir.join("ds005620-propofol-cov.json");
    let raw = fs::read_to_string(&path)
        .map_err(|e| format!("failed reading {}: {e}", path.display()))?;
    let root = parse_json(&raw)?;
    let doi = root.get("doi")?.as_str()?.to_string();
    let license = root.get("license")?.as_str()?.to_string();
    let scalp = root.get("scalp_channels")?.as_usize_vec()?;
    let hemi_l = root.get("hemisphere_left")?.as_usize_vec()?;
    let hemi_r = root.get("hemisphere_right")?.as_usize_vec()?;
    let env = root.get("env_channels")?.as_usize_vec()?;
    let subjects_arr = root.get("subjects")?.as_arr()?;

    let mut subjects = Vec::with_capacity(subjects_arr.len());
    let mut global_min_cmi = f64::INFINITY;
    let mut global_min_cmi_car = f64::INFINITY;
    let mut total_overlaps = 0_usize;
    let mut total_overlaps_car = 0_usize;
    let mut periph_decoupled_max_err = 0.0_f64;

    for s_val in subjects_arr {
        let subject_id = s_val.get("subject_id")?.as_str()?.to_string();
        let awake_obj = s_val.get("awake_ec")?;
        let prop_obj = s_val.get("propofol_sedation")?;

        let awake_corr = awake_obj.get("corr_15x15")?.as_matrix()?;
        let (awake_b_ref, _) = exact_b_int(&awake_corr, &scalp)?;
        let cap_ref_uni = awake_b_ref.max(1e-6);

        let awake_car_ut = awake_obj.get("corr_15x15_car_ut")?.as_f64_vec()?;
        let awake_corr_car = unpack_corr_upper_tri(&awake_car_ut, 15)?;
        let (awake_b_car_ref, _) = exact_b_int(&awake_corr_car, &scalp)?;
        let cap_ref_car = awake_b_car_ref.max(1e-6);

        let awake = analyze_ds5620_condition(
            awake_obj,
            &scalp,
            &hemi_l,
            &hemi_r,
            &env,
            cap_ref_uni,
            cap_ref_car,
            run_laminar,
        )?;
        let propofol = analyze_ds5620_condition(
            prop_obj,
            &scalp,
            &hemi_l,
            &hemi_r,
            &env,
            cap_ref_uni,
            cap_ref_car,
            run_laminar,
        )?;

        global_min_cmi = global_min_cmi
            .min(awake.min_ssa_cmi_nats)
            .min(propofol.min_ssa_cmi_nats);
        global_min_cmi_car = global_min_cmi_car
            .min(awake.car_min_ssa_cmi_nats)
            .min(propofol.car_min_ssa_cmi_nats);
        if let Some(o) = awake.laminar_overlaps_scalp12 {
            total_overlaps += o;
        }
        if let Some(o) = propofol.laminar_overlaps_scalp12 {
            total_overlaps += o;
        }
        if let Some(o) = awake.car_laminar_overlaps_scalp12 {
            total_overlaps_car += o;
        }
        if let Some(o) = propofol.car_laminar_overlaps_scalp12 {
            total_overlaps_car += o;
        }

        // Exact peripheral-decoupled control (Sigma_{SE} = 0 -> E_ext = 0, M = B_int)
        let mut block_diag = awake_corr.clone();
        for &si in &scalp {
            for &ei in &env {
                block_diag[si][ei] = 0.0;
                block_diag[ei][si] = 0.0;
            }
        }
        let e_zero = gaussian_mi_nats(&block_diag, &scalp, &env)?;
        let (b_zero, _) = exact_b_int(&block_diag, &scalp)?;
        periph_decoupled_max_err = periph_decoupled_max_err
            .max(e_zero.abs())
            .max((b_zero - awake.b_int_scalp_12).abs());

        subjects.push(Ds5620SubjectResult {
            subject_id,
            awake,
            propofol,
        });
    }

    let collect_pair = |f: fn(&Ds5620CondMetrics) -> f64| -> PairedPermStats {
        let a: Vec<f64> = subjects.iter().map(|s| f(&s.awake)).collect();
        let b: Vec<f64> = subjects.iter().map(|s| f(&s.propofol)).collect();
        paired_perm_stats(&a, &b)
    };

    let awake_pos_unity_unipolar_all3 = subjects
        .iter()
        .filter(|s| s.awake.graded_unity_whole > 0.0)
        .count();
    let awake_pos_unity_unipolar_emg = subjects
        .iter()
        .filter(|s| s.awake.graded_unity_emg_only > 0.0)
        .count();
    let awake_pos_unity_car_all3 = subjects
        .iter()
        .filter(|s| s.awake.car_graded_unity_whole > 0.0)
        .count();
    let awake_pos_unity_car_emg = subjects
        .iter()
        .filter(|s| s.awake.car_graded_unity_emg_only > 0.0)
        .count();
    let mean_eog_frac_unipolar_awake = mean_vec(
        &subjects
            .iter()
            .map(|s| s.awake.eog_fraction_of_e_ext)
            .collect::<Vec<_>>(),
    );
    let mean_eog_frac_unipolar_propofol = mean_vec(
        &subjects
            .iter()
            .map(|s| s.propofol.eog_fraction_of_e_ext)
            .collect::<Vec<_>>(),
    );
    let mean_eog_frac_car_awake = mean_vec(
        &subjects
            .iter()
            .map(|s| s.awake.car_eog_fraction_of_e_ext)
            .collect::<Vec<_>>(),
    );
    let mean_eog_frac_car_propofol = mean_vec(
        &subjects
            .iter()
            .map(|s| s.propofol.car_eog_fraction_of_e_ext)
            .collect::<Vec<_>>(),
    );

    // Deterministic phase-independent / decoupled identity null control (15x15 I_15)
    let mut id15 = vec![vec![0.0_f64; 15]; 15];
    for i in 0..15 {
        id15[i][i] = 1.0;
    }
    let (null_b_int, _) = exact_b_int(&id15, &scalp)?;
    let null_e_ext = gaussian_mi_nats(&id15, &scalp, &env)?;
    let null_i_lr = gaussian_mi_nats(&id15, &hemi_l, &hemi_r)?;
    let id12 = submatrix(&id15, &scalp);
    let (null_auto, null_overlaps) = exact_laminar_audit(&id12)?;

    Ok(Ds5620CohortResult {
        doi,
        license,
        subject_count: subjects.len(),
        paired_i_lr: collect_pair(|m| m.i_lr_nats),
        paired_b_int: collect_pair(|m| m.b_int_scalp_12),
        paired_e_ext: collect_pair(|m| m.e_ext_periph_3),
        paired_e_ext_veog: collect_pair(|m| m.e_ext_veog_only),
        paired_e_ext_heog: collect_pair(|m| m.e_ext_heog_only),
        paired_e_ext_emg: collect_pair(|m| m.e_ext_emg_only),
        paired_margin_whole: collect_pair(|m| m.margin_whole),
        paired_margin_emg_only: collect_pair(|m| m.margin_emg_only),
        paired_max_ssa_cmi: collect_pair(|m| m.max_ssa_cmi_nats),
        paired_mean_ssa_cmi: collect_pair(|m| m.mean_ssa_cmi_nats),
        paired_car_i_lr: collect_pair(|m| m.car_i_lr_nats),
        paired_car_b_int: collect_pair(|m| m.car_b_int_scalp_12),
        paired_car_e_ext: collect_pair(|m| m.car_e_ext_periph_3),
        paired_car_e_ext_veog: collect_pair(|m| m.car_e_ext_veog_only),
        paired_car_e_ext_heog: collect_pair(|m| m.car_e_ext_heog_only),
        paired_car_e_ext_emg: collect_pair(|m| m.car_e_ext_emg_only),
        paired_car_margin_whole: collect_pair(|m| m.car_margin_whole),
        paired_car_margin_emg_only: collect_pair(|m| m.car_margin_emg_only),
        paired_car_max_ssa_cmi: collect_pair(|m| m.car_max_ssa_cmi_nats),
        paired_delta_to_alpha: collect_pair(|m| m.delta_to_alpha_ratio),
        paired_log_delta_to_alpha: collect_pair(|m| m.log_delta_to_alpha),
        paired_alpha_power: collect_pair(|m| m.alpha_power_uv2),
        paired_delta_power: collect_pair(|m| m.delta_power_uv2),
        awake_pos_unity_unipolar_all3,
        awake_pos_unity_unipolar_emg,
        awake_pos_unity_car_all3,
        awake_pos_unity_car_emg,
        mean_eog_frac_unipolar_awake,
        mean_eog_frac_unipolar_propofol,
        mean_eog_frac_car_awake,
        mean_eog_frac_car_propofol,
        subjects,
        global_min_ssa_cmi_nats: global_min_cmi,
        global_min_ssa_cmi_car_nats: global_min_cmi_car,
        total_laminar_overlaps: total_overlaps,
        total_laminar_overlaps_car: total_overlaps_car,
        null_decoupled_b_int: null_b_int,
        null_decoupled_e_ext: null_e_ext,
        null_decoupled_i_lr: null_i_lr,
        null_decoupled_auto_count: null_auto,
        null_decoupled_overlaps: null_overlaps,
        periph_decoupled_max_margin_diff_err: periph_decoupled_max_err,
    })
}

// =================================================================================================
// Part 2: OpenNeuro ds002721 Affective Music Valence x Arousal Analysis
// =================================================================================================

struct Ds2721SubjectResult {
    subject_id: String,
    trial_count: usize,
    valid_2x2: bool,
    cell_counts: [usize; 4], // pH, pL, nH, nL
    // Balanced 2x2 contrasts (Some when valid_2x2, None when an empty quadrant exists)
    delta_v_faa: Option<f64>,
    delta_a_faa: Option<f64>,
    interaction_faa: Option<f64>,
    delta_v_ft_bg: Option<f64>,
    delta_a_ft_bg: Option<f64>,
    interaction_ft_bg: Option<f64>,
    delta_v_even_alpha: Option<f64>,
    delta_a_even_alpha: Option<f64>,
    delta_v_even_beta_gamma: Option<f64>,
    delta_a_even_beta_gamma: Option<f64>,
    // Continuous within-subject bivariate OLS (y = b0 + bV * pleasant + bA * energetic; ALL 10/10 subjects)
    ols_bv_faa: f64,
    ols_ba_faa: f64,
    ols_bv_ft_bg: f64,
    ols_ba_ft_bg: f64,
    ols_bv_even_alpha: f64,
    ols_ba_even_alpha: f64,
    ols_bv_even_beta_gamma: f64,
    ols_ba_even_beta_gamma: f64,
    // Per-subject psychometric sign validation
    subj_r_pleasant_happy: f64,
    subj_r_pleasant_tender: f64,
    subj_r_pleasant_afraid: f64,
    subj_r_pleasant_angry: f64,
    subj_r_energetic_happy: f64,
    subj_r_energetic_sad: f64,
    subj_r_angry_afraid: f64,
    subj_r_tense_afraid: f64,
    baseline_min_chol: f64,
    baseline_b_int: f64,
    baseline_i_lr: f64,
    baseline_min_ssa_cmi: f64,
    baseline_max_ssa_cmi: f64,
    baseline_laminar_overlaps: Option<usize>,
    music_min_chol: f64,
    music_b_int: f64,
    music_i_lr: f64,
    music_min_ssa_cmi: f64,
    music_max_ssa_cmi: f64,
    music_laminar_overlaps: Option<usize>,
}

struct Ds2721CohortResult {
    doi: String,
    license: String,
    subject_count: usize,
    valid_2x2_subject_count: usize,
    excluded_empty_cell_subjects: Vec<String>,
    total_trials: usize,
    trial0_cross_check_matches: usize,
    trial0_cross_check_total: usize,
    r_pleasant_happy: f64,
    r_pleasant_tender: f64,
    r_pleasant_afraid: f64,
    r_pleasant_angry: f64,
    r_energetic_happy: f64,
    r_energetic_sad: f64,
    r_angry_afraid: f64,
    r_tense_afraid: f64,
    subj_pos_pleasant_happy: usize,
    subj_pos_pleasant_tender: usize,
    subj_neg_pleasant_afraid: usize,
    subj_neg_pleasant_angry: usize,
    subj_pos_energetic_happy: usize,
    subj_neg_energetic_sad: usize,
    subj_pos_angry_afraid: usize,
    subj_pos_tense_afraid: usize,
    max_lr_swap_parity_err_faa: f64,
    max_lr_swap_parity_err_ft_bg: f64,
    max_lr_swap_even_err_alpha: f64,
    max_lr_swap_even_err_ft_bg: f64,
    global_min_ssa_cmi_nats: f64,
    total_laminar_overlaps: usize,
    subjects: Vec<Ds2721SubjectResult>,
    // Continuous within-subject bivariate OLS (all N = 10, exact 2^10 = 1,024 sign flips)
    ols_perm_bv_faa: PairedPermStats,
    ols_perm_ba_faa: PairedPermStats,
    ols_perm_bv_ft_bg: PairedPermStats,
    ols_perm_ba_ft_bg: PairedPermStats,
    ols_perm_bv_even_alpha: PairedPermStats,
    ols_perm_ba_even_alpha: PairedPermStats,
    ols_perm_bv_even_beta_gamma: PairedPermStats,
    ols_perm_ba_even_beta_gamma: PairedPermStats,
    // Balanced 2x2 contrasts over valid non-empty-quadrant subjects (N = 8, exact 2^8 = 256 sign flips)
    perm_2x2_delta_v_faa: PairedPermStats,
    perm_2x2_delta_a_faa: PairedPermStats,
    perm_2x2_delta_v_ft_bg: PairedPermStats,
    perm_2x2_delta_a_ft_bg: PairedPermStats,
    perm_2x2_delta_v_even_alpha: PairedPermStats,
    perm_2x2_delta_a_even_alpha: PairedPermStats,
    perm_2x2_delta_v_even_beta_gamma: PairedPermStats,
    perm_2x2_delta_a_even_beta_gamma: PairedPermStats,
    // Baseline vs music 12x12 covariance (all N = 10, exact 2^10 = 1,024 sign flips)
    paired_music_vs_base_b_int: PairedPermStats,
    paired_music_vs_base_i_lr: PairedPermStats,
    paired_music_vs_base_max_cmi: PairedPermStats,
}

fn mean_vec(xs: &[f64]) -> f64 {
    if xs.is_empty() {
        0.0
    } else {
        xs.iter().sum::<f64>() / (xs.len() as f64)
    }
}

fn run_part2_ds2721(data_dir: &Path, run_laminar: bool) -> Result<Ds2721CohortResult, String> {
    let path = data_dir.join("ds002721-affective-valence.json");
    let raw = fs::read_to_string(&path)
        .map_err(|e| format!("failed reading {}: {e}", path.display()))?;
    let root = parse_json(&raw)?;
    let doi = root.get("doi")?.as_str()?.to_string();
    let license = root.get("license")?.as_str()?.to_string();
    let trial0_matches = root.get("trial0_cross_check_matches")?.as_f64()? as usize;
    let trial0_total = root.get("trial0_cross_check_total")?.as_f64()? as usize;
    let hemi_l = root.get("hemisphere_left")?.as_usize_vec()?;
    let hemi_r = root.get("hemisphere_right")?.as_usize_vec()?;
    let scalp_all: Vec<usize> = (0..12).collect();
    let subjects_arr = root.get("subjects")?.as_arr()?;

    let mut subjects = Vec::with_capacity(subjects_arr.len());
    let mut excluded_empty = Vec::new();
    let mut total_trials = 0_usize;

    let mut all_pleasant = Vec::new();
    let mut all_energetic = Vec::new();
    let mut all_tense = Vec::new();
    let mut all_angry = Vec::new();
    let mut all_afraid = Vec::new();
    let mut all_happy = Vec::new();
    let mut all_sad = Vec::new();
    let mut all_tender = Vec::new();

    let mut max_err_faa = 0.0_f64;
    let mut max_err_ft = 0.0_f64;
    let mut max_err_ea = 0.0_f64;
    let mut max_err_eft = 0.0_f64;
    let mut global_min_cmi = f64::INFINITY;
    let mut total_overlaps = 0_usize;

    for s_val in subjects_arr {
        let subject_id = s_val.get("subject_id")?.as_str()?.to_string();
        let thr = s_val.get("rating_thresholds")?;
        let med_p = thr.get("median_pleasant")?.as_f64()?;
        let mean_p = thr.get("mean_pleasant")?.as_f64()?;
        let med_e = thr.get("median_energetic")?.as_f64()?;
        let mean_e = thr.get("mean_energetic")?.as_f64()?;

        let trials = s_val.get("trials")?.as_matrix()?;
        let mut cell_faa: [Vec<f64>; 4] = [Vec::new(), Vec::new(), Vec::new(), Vec::new()];
        let mut cell_ft: [Vec<f64>; 4] = [Vec::new(), Vec::new(), Vec::new(), Vec::new()];
        let mut cell_ea: [Vec<f64>; 4] = [Vec::new(), Vec::new(), Vec::new(), Vec::new()];
        let mut cell_eft: [Vec<f64>; 4] = [Vec::new(), Vec::new(), Vec::new(), Vec::new()];

        let mut s_pl = Vec::with_capacity(trials.len());
        let mut s_en = Vec::with_capacity(trials.len());
        let mut s_te = Vec::with_capacity(trials.len());
        let mut s_an = Vec::with_capacity(trials.len());
        let mut s_af = Vec::with_capacity(trials.len());
        let mut s_ha = Vec::with_capacity(trials.len());
        let mut s_sa = Vec::with_capacity(trials.len());
        let mut s_tn = Vec::with_capacity(trials.len());

        let mut y_faa = Vec::with_capacity(trials.len());
        let mut y_ft = Vec::with_capacity(trials.len());
        let mut y_ea = Vec::with_capacity(trials.len());
        let mut y_ebg = Vec::with_capacity(trials.len());

        for row in &trials {
            if row.len() != 14 {
                return Err(format!("expected 14 trial columns, got {}", row.len()));
            }
            let pleasant = row[2];
            let energetic = row[3];
            let tense = row[4];
            let angry = row[5];
            let afraid = row[6];
            let happy = row[7];
            let sad = row[8];
            let tender = row[9];
            let ln_f3 = row[10];
            let ln_f4 = row[11];
            let ln_bg_l = row[12];
            let ln_bg_r = row[13];

            s_pl.push(pleasant);
            s_en.push(energetic);
            s_te.push(tense);
            s_an.push(angry);
            s_af.push(afraid);
            s_ha.push(happy);
            s_sa.push(sad);
            s_tn.push(tender);

            all_pleasant.push(pleasant);
            all_energetic.push(energetic);
            all_tense.push(tense);
            all_angry.push(angry);
            all_afraid.push(afraid);
            all_happy.push(happy);
            all_sad.push(sad);
            all_tender.push(tender);

            let faa = ln_f4 - ln_f3;
            let faa_swapped = ln_f3 - ln_f4;
            max_err_faa = max_err_faa.max((faa_swapped + faa).abs());

            let ft_bg = ln_bg_r - ln_bg_l;
            let ft_swapped = ln_bg_l - ln_bg_r;
            max_err_ft = max_err_ft.max((ft_swapped + ft_bg).abs());

            let even_alpha = ln_f4 + ln_f3;
            let even_alpha_swapped = ln_f3 + ln_f4;
            max_err_ea = max_err_ea.max((even_alpha_swapped - even_alpha).abs());

            let even_ft = ln_bg_r + ln_bg_l;
            let even_ft_swapped = ln_bg_l + ln_bg_r;
            max_err_eft = max_err_eft.max((even_ft_swapped - even_ft).abs());

            y_faa.push(faa);
            y_ft.push(ft_bg);
            y_ea.push(even_alpha);
            y_ebg.push(even_ft);

            let pos_v = pleasant > med_p || ((pleasant - med_p).abs() < 1e-9 && pleasant >= mean_p);
            let hi_a = energetic > med_e || ((energetic - med_e).abs() < 1e-9 && energetic >= mean_e);
            let cell_idx = match (pos_v, hi_a) {
                (true, true) => 0,   // pH
                (true, false) => 1,  // pL
                (false, true) => 2,  // nH
                (false, false) => 3, // nL
            };
            cell_faa[cell_idx].push(faa);
            cell_ft[cell_idx].push(ft_bg);
            cell_ea[cell_idx].push(even_alpha);
            cell_eft[cell_idx].push(even_ft);
        }

        let cell_counts = [
            cell_faa[0].len(),
            cell_faa[1].len(),
            cell_faa[2].len(),
            cell_faa[3].len(),
        ];
        let valid_2x2 = !cell_counts.contains(&0);
        if !valid_2x2 {
            excluded_empty.push(subject_id.clone());
        }
        total_trials += trials.len();

        let contrasts = |c: &[Vec<f64>; 4]| -> (f64, f64, f64) {
            let m0 = mean_vec(&c[0]); // pH
            let m1 = mean_vec(&c[1]); // pL
            let m2 = mean_vec(&c[2]); // nH
            let m3 = mean_vec(&c[3]); // nL
            let dv = 0.5 * ((m0 + m1) - (m2 + m3));
            let da = 0.5 * ((m0 + m2) - (m1 + m3));
            let inter = (m0 - m2) - (m1 - m3);
            (dv, da, inter)
        };

        let (
            delta_v_faa,
            delta_a_faa,
            interaction_faa,
            delta_v_ft_bg,
            delta_a_ft_bg,
            interaction_ft_bg,
            delta_v_even_alpha,
            delta_a_even_alpha,
            delta_v_even_beta_gamma,
            delta_a_even_beta_gamma,
        ) = if valid_2x2 {
            let (dv1, da1, in1) = contrasts(&cell_faa);
            let (dv2, da2, in2) = contrasts(&cell_ft);
            let (dv3, da3, _) = contrasts(&cell_ea);
            let (dv4, da4, _) = contrasts(&cell_eft);
            (
                Some(dv1),
                Some(da1),
                Some(in1),
                Some(dv2),
                Some(da2),
                Some(in2),
                Some(dv3),
                Some(da3),
                Some(dv4),
                Some(da4),
            )
        } else {
            (None, None, None, None, None, None, None, None, None, None)
        };

        // Continuous within-subject bivariate OLS (y = b0 + bV * pleasant + bA * energetic)
        let (_, ols_bv_faa, ols_ba_faa) = bivariate_ols(&s_pl, &s_en, &y_faa)?;
        let (_, ols_bv_ft_bg, ols_ba_ft_bg) = bivariate_ols(&s_pl, &s_en, &y_ft)?;
        let (_, ols_bv_even_alpha, ols_ba_even_alpha) = bivariate_ols(&s_pl, &s_en, &y_ea)?;
        let (_, ols_bv_even_beta_gamma, ols_ba_even_beta_gamma) =
            bivariate_ols(&s_pl, &s_en, &y_ebg)?;

        // Baseline run1 12x12 covariance analysis
        let base_corr = s_val.get("baseline_run1")?.get("corr_12x12")?.as_matrix()?;
        let _ = check_symmetry(&base_corr)?;
        let (_, baseline_min_chol) = cholesky_log_det_and_min_diag(&base_corr)?;
        let (baseline_b_int, _) = exact_b_int(&base_corr, &scalp_all)?;
        let baseline_i_lr = gaussian_mi_nats(&base_corr, &hemi_l, &hemi_r)?;
        let (b_min_cmi, b_max_cmi, _, _) = triple_ssa_cmi_summary(&base_corr)?;
        let baseline_laminar_overlaps = if run_laminar {
            let (_, o) = exact_laminar_audit(&base_corr)?;
            total_overlaps += o;
            Some(o)
        } else {
            None
        };

        // Music listening run2 pooled 12x12 covariance analysis
        let mus_corr = s_val
            .get("music_listening_run2_pooled")?
            .get("corr_12x12")?
            .as_matrix()?;
        let _ = check_symmetry(&mus_corr)?;
        let (_, music_min_chol) = cholesky_log_det_and_min_diag(&mus_corr)?;
        let (music_b_int, _) = exact_b_int(&mus_corr, &scalp_all)?;
        let music_i_lr = gaussian_mi_nats(&mus_corr, &hemi_l, &hemi_r)?;
        let (m_min_cmi, m_max_cmi, _, _) = triple_ssa_cmi_summary(&mus_corr)?;
        let music_laminar_overlaps = if run_laminar {
            let (_, o) = exact_laminar_audit(&mus_corr)?;
            total_overlaps += o;
            Some(o)
        } else {
            None
        };

        global_min_cmi = global_min_cmi.min(b_min_cmi).min(m_min_cmi);

        subjects.push(Ds2721SubjectResult {
            subject_id,
            trial_count: trials.len(),
            valid_2x2,
            cell_counts,
            delta_v_faa,
            delta_a_faa,
            interaction_faa,
            delta_v_ft_bg,
            delta_a_ft_bg,
            interaction_ft_bg,
            delta_v_even_alpha,
            delta_a_even_alpha,
            delta_v_even_beta_gamma,
            delta_a_even_beta_gamma,
            ols_bv_faa,
            ols_ba_faa,
            ols_bv_ft_bg,
            ols_ba_ft_bg,
            ols_bv_even_alpha,
            ols_ba_even_alpha,
            ols_bv_even_beta_gamma,
            ols_ba_even_beta_gamma,
            subj_r_pleasant_happy: pearson_corr(&s_pl, &s_ha),
            subj_r_pleasant_tender: pearson_corr(&s_pl, &s_tn),
            subj_r_pleasant_afraid: pearson_corr(&s_pl, &s_af),
            subj_r_pleasant_angry: pearson_corr(&s_pl, &s_an),
            subj_r_energetic_happy: pearson_corr(&s_en, &s_ha),
            subj_r_energetic_sad: pearson_corr(&s_en, &s_sa),
            subj_r_angry_afraid: pearson_corr(&s_an, &s_af),
            subj_r_tense_afraid: pearson_corr(&s_te, &s_af),
            baseline_min_chol,
            baseline_b_int,
            baseline_i_lr,
            baseline_min_ssa_cmi: b_min_cmi,
            baseline_max_ssa_cmi: b_max_cmi,
            baseline_laminar_overlaps,
            music_min_chol,
            music_b_int,
            music_i_lr,
            music_min_ssa_cmi: m_min_cmi,
            music_max_ssa_cmi: m_max_cmi,
            music_laminar_overlaps,
        });
    }

    let one_sample_all = |f: fn(&Ds2721SubjectResult) -> f64| -> PairedPermStats {
        let vals: Vec<f64> = subjects.iter().map(f).collect();
        let m = mean_vec(&vals);
        one_sample_perm_stats(&vals, 0.0, m)
    };
    let one_sample_valid = |f: fn(&Ds2721SubjectResult) -> Option<f64>| -> PairedPermStats {
        let vals: Vec<f64> = subjects.iter().filter_map(f).collect();
        let m = mean_vec(&vals);
        one_sample_perm_stats(&vals, 0.0, m)
    };
    let paired_mus = |fa: fn(&Ds2721SubjectResult) -> f64,
                      fb: fn(&Ds2721SubjectResult) -> f64|
     -> PairedPermStats {
        let a: Vec<f64> = subjects.iter().map(fa).collect();
        let b: Vec<f64> = subjects.iter().map(fb).collect();
        paired_perm_stats(&a, &b)
    };

    let valid_2x2_subject_count = subjects.iter().filter(|s| s.valid_2x2).count();
    let subj_pos_pleasant_happy = subjects
        .iter()
        .filter(|s| s.subj_r_pleasant_happy > 0.0)
        .count();
    let subj_pos_pleasant_tender = subjects
        .iter()
        .filter(|s| s.subj_r_pleasant_tender > 0.0)
        .count();
    let subj_neg_pleasant_afraid = subjects
        .iter()
        .filter(|s| s.subj_r_pleasant_afraid < 0.0)
        .count();
    let subj_neg_pleasant_angry = subjects
        .iter()
        .filter(|s| s.subj_r_pleasant_angry < 0.0)
        .count();
    let subj_pos_energetic_happy = subjects
        .iter()
        .filter(|s| s.subj_r_energetic_happy > 0.0)
        .count();
    let subj_neg_energetic_sad = subjects
        .iter()
        .filter(|s| s.subj_r_energetic_sad < 0.0)
        .count();
    let subj_pos_angry_afraid = subjects
        .iter()
        .filter(|s| s.subj_r_angry_afraid > 0.0)
        .count();
    let subj_pos_tense_afraid = subjects
        .iter()
        .filter(|s| s.subj_r_tense_afraid > 0.0)
        .count();

    Ok(Ds2721CohortResult {
        doi,
        license,
        subject_count: subjects.len(),
        valid_2x2_subject_count,
        excluded_empty_cell_subjects: excluded_empty,
        total_trials,
        trial0_cross_check_matches: trial0_matches,
        trial0_cross_check_total: trial0_total,
        r_pleasant_happy: pearson_corr(&all_pleasant, &all_happy),
        r_pleasant_tender: pearson_corr(&all_pleasant, &all_tender),
        r_pleasant_afraid: pearson_corr(&all_pleasant, &all_afraid),
        r_pleasant_angry: pearson_corr(&all_pleasant, &all_angry),
        r_energetic_happy: pearson_corr(&all_energetic, &all_happy),
        r_energetic_sad: pearson_corr(&all_energetic, &all_sad),
        r_angry_afraid: pearson_corr(&all_angry, &all_afraid),
        r_tense_afraid: pearson_corr(&all_tense, &all_afraid),
        subj_pos_pleasant_happy,
        subj_pos_pleasant_tender,
        subj_neg_pleasant_afraid,
        subj_neg_pleasant_angry,
        subj_pos_energetic_happy,
        subj_neg_energetic_sad,
        subj_pos_angry_afraid,
        subj_pos_tense_afraid,
        max_lr_swap_parity_err_faa: max_err_faa,
        max_lr_swap_parity_err_ft_bg: max_err_ft,
        max_lr_swap_even_err_alpha: max_err_ea,
        max_lr_swap_even_err_ft_bg: max_err_eft,
        global_min_ssa_cmi_nats: global_min_cmi,
        total_laminar_overlaps: total_overlaps,
        ols_perm_bv_faa: one_sample_all(|s| s.ols_bv_faa),
        ols_perm_ba_faa: one_sample_all(|s| s.ols_ba_faa),
        ols_perm_bv_ft_bg: one_sample_all(|s| s.ols_bv_ft_bg),
        ols_perm_ba_ft_bg: one_sample_all(|s| s.ols_ba_ft_bg),
        ols_perm_bv_even_alpha: one_sample_all(|s| s.ols_bv_even_alpha),
        ols_perm_ba_even_alpha: one_sample_all(|s| s.ols_ba_even_alpha),
        ols_perm_bv_even_beta_gamma: one_sample_all(|s| s.ols_bv_even_beta_gamma),
        ols_perm_ba_even_beta_gamma: one_sample_all(|s| s.ols_ba_even_beta_gamma),
        perm_2x2_delta_v_faa: one_sample_valid(|s| s.delta_v_faa),
        perm_2x2_delta_a_faa: one_sample_valid(|s| s.delta_a_faa),
        perm_2x2_delta_v_ft_bg: one_sample_valid(|s| s.delta_v_ft_bg),
        perm_2x2_delta_a_ft_bg: one_sample_valid(|s| s.delta_a_ft_bg),
        perm_2x2_delta_v_even_alpha: one_sample_valid(|s| s.delta_v_even_alpha),
        perm_2x2_delta_a_even_alpha: one_sample_valid(|s| s.delta_a_even_alpha),
        perm_2x2_delta_v_even_beta_gamma: one_sample_valid(|s| s.delta_v_even_beta_gamma),
        perm_2x2_delta_a_even_beta_gamma: one_sample_valid(|s| s.delta_a_even_beta_gamma),
        paired_music_vs_base_b_int: paired_mus(|s| s.baseline_b_int, |s| s.music_b_int),
        paired_music_vs_base_i_lr: paired_mus(|s| s.baseline_i_lr, |s| s.music_i_lr),
        paired_music_vs_base_max_cmi: paired_mus(
            |s| s.baseline_max_ssa_cmi,
            |s| s.music_max_ssa_cmi,
        ),
        subjects,
    })
}

// =================================================================================================
// JSON Serialization
// =================================================================================================

fn format_perm_stats(st: &PairedPermStats) -> String {
    format!(
        "{{ \"n\": {}, \"mean_a\": {:.12}, \"mean_b\": {:.12}, \"mean_diff\": {:.12}, \"sd_diff\": {:.12}, \"cohens_d\": {:.12}, \"t_stat\": {:.12}, \"n_positive\": {}, \"wilcoxon_w_plus\": {:.2}, \"wilcoxon_w_minus\": {:.2}, \"sign_flips_evaluated\": {}, \"exceed_count_two_sided\": {}, \"p_perm_two_sided\": {:.12}, \"sign_flip_symmetry_err\": {:.6e} }}",
        st.n,
        st.mean_a,
        st.mean_b,
        st.mean_diff,
        st.sd_diff,
        st.cohens_d,
        st.t_stat,
        st.n_positive,
        st.wilcoxon_w_plus,
        st.wilcoxon_w_minus,
        st.sign_flips_evaluated,
        st.exceed_count_two_sided,
        st.p_perm_two_sided,
        st.sign_flip_symmetry_err,
    )
}

fn format_opt_usize(v: Option<usize>) -> String {
    match v {
        Some(x) => x.to_string(),
        None => "null".to_string(),
    }
}

fn format_opt_f64(v: Option<f64>) -> String {
    match v {
        Some(x) => format!("{x:.12}"),
        None => "null".to_string(),
    }
}

fn format_ds5620_cond(m: &Ds5620CondMetrics) -> String {
    format!(
        "{{ \"min_chol_diag\": {:.12}, \"max_asym\": {:.6e}, \"log_det_15\": {:.12}, \"b_int_scalp_12_nats\": {:.12}, \"bipartitions_evaluated\": {}, \"e_ext_periph_3_nats\": {:.12}, \"e_ext_veog_only_nats\": {:.12}, \"e_ext_heog_only_nats\": {:.12}, \"e_ext_emg_only_nats\": {:.12}, \"e_ext_eog_pair_nats\": {:.12}, \"eog_fraction_of_e_ext\": {:.12}, \"margin_whole_nats\": {:.12}, \"graded_unity_whole\": {:.12}, \"margin_emg_only_nats\": {:.12}, \"graded_unity_emg_only\": {:.12}, \"i_lr_nats\": {:.12}, \"min_ssa_cmi_nats\": {:.6e}, \"max_ssa_cmi_nats\": {:.12}, \"mean_ssa_cmi_nats\": {:.12}, \"triples_evaluated\": {}, \"petz_fidelity_lb_max_cmi\": {:.12}, \"autonomous_count_scalp12\": {}, \"laminar_overlaps_scalp12\": {}, \"car_min_chol_diag\": {:.12}, \"car_b_int_scalp_12_nats\": {:.12}, \"car_e_ext_periph_3_nats\": {:.12}, \"car_e_ext_veog_only_nats\": {:.12}, \"car_e_ext_heog_only_nats\": {:.12}, \"car_e_ext_emg_only_nats\": {:.12}, \"car_e_ext_eog_pair_nats\": {:.12}, \"car_eog_fraction_of_e_ext\": {:.12}, \"car_margin_whole_nats\": {:.12}, \"car_graded_unity_whole\": {:.12}, \"car_margin_emg_only_nats\": {:.12}, \"car_graded_unity_emg_only\": {:.12}, \"car_i_lr_nats\": {:.12}, \"car_min_ssa_cmi_nats\": {:.6e}, \"car_max_ssa_cmi_nats\": {:.12}, \"car_laminar_overlaps_scalp12\": {}, \"delta_power_uv2\": {:.6}, \"alpha_power_uv2\": {:.6}, \"delta_to_alpha_ratio\": {:.6}, \"log_delta_to_alpha\": {:.6} }}",
        m.min_chol_diag,
        m.max_asym,
        m.log_det_15,
        m.b_int_scalp_12,
        m.bipartitions_evaluated,
        m.e_ext_periph_3,
        m.e_ext_veog_only,
        m.e_ext_heog_only,
        m.e_ext_emg_only,
        m.e_ext_eog_pair,
        m.eog_fraction_of_e_ext,
        m.margin_whole,
        m.graded_unity_whole,
        m.margin_emg_only,
        m.graded_unity_emg_only,
        m.i_lr_nats,
        m.min_ssa_cmi_nats,
        m.max_ssa_cmi_nats,
        m.mean_ssa_cmi_nats,
        m.triples_evaluated,
        m.petz_fidelity_lb_max_cmi,
        format_opt_usize(m.autonomous_count_scalp12),
        format_opt_usize(m.laminar_overlaps_scalp12),
        m.car_min_chol_diag,
        m.car_b_int_scalp_12,
        m.car_e_ext_periph_3,
        m.car_e_ext_veog_only,
        m.car_e_ext_heog_only,
        m.car_e_ext_emg_only,
        m.car_e_ext_eog_pair,
        m.car_eog_fraction_of_e_ext,
        m.car_margin_whole,
        m.car_graded_unity_whole,
        m.car_margin_emg_only,
        m.car_graded_unity_emg_only,
        m.car_i_lr_nats,
        m.car_min_ssa_cmi_nats,
        m.car_max_ssa_cmi_nats,
        format_opt_usize(m.car_laminar_overlaps_scalp12),
        m.delta_power_uv2,
        m.alpha_power_uv2,
        m.delta_to_alpha_ratio,
        m.log_delta_to_alpha,
    )
}

fn format_full_output(mode: &str, p1: &Ds5620CohortResult, p2: &Ds2721CohortResult) -> String {
    let mut s = String::with_capacity(65536);
    s.push_str("{\n");
    s.push_str("  \"engine\": \"empirical-human-eeg-rust\",\n");
    s.push_str(&format!("  \"mode\": \"{mode}\",\n"));
    s.push_str("  \"deterministic\": true,\n");
    s.push_str("  \"synthetic_benchmark\": false,\n");
    s.push_str("  \"clinical_eeg_analyzed\": true,\n");
    s.push_str("  \"interventional_tms_pci_completed\": false,\n");
    s.push_str("  \"axiome_derived_from_eeg\": false,\n");
    s.push_str("  \"observational_open_eeg_cohorts\": [\n");
    s.push_str(&format!(
        "    \"OpenNeuro ds005620 ({})\",\n",
        json_escape(&p1.doi)
    ));
    s.push_str(&format!(
        "    \"OpenNeuro ds002721 ({})\"\n",
        json_escape(&p2.doi)
    ));
    s.push_str("  ],\n");

    // Part 1: ds005620
    s.push_str("  \"part1_ds005620_propofol_sedation\": {\n");
    s.push_str(&format!("    \"doi\": \"{}\",\n", json_escape(&p1.doi)));
    s.push_str(&format!(
        "    \"license\": \"{}\",\n",
        json_escape(&p1.license)
    ));
    s.push_str(&format!("    \"subject_count\": {},\n", p1.subject_count));
    s.push_str(&format!(
        "    \"global_min_ssa_cmi_nats\": {:.6e},\n",
        p1.global_min_ssa_cmi_nats
    ));
    s.push_str(&format!(
        "    \"global_min_ssa_cmi_car_nats\": {:.6e},\n",
        p1.global_min_ssa_cmi_car_nats
    ));
    s.push_str(&format!(
        "    \"total_laminar_overlaps\": {},\n",
        p1.total_laminar_overlaps
    ));
    s.push_str(&format!(
        "    \"total_laminar_overlaps_car\": {},\n",
        p1.total_laminar_overlaps_car
    ));
    s.push_str("    \"peripheral_confound_audit\": {\n");
    s.push_str(&format!(
        "      \"awake_positive_unity_unipolar_all3\": {},\n",
        p1.awake_pos_unity_unipolar_all3
    ));
    s.push_str(&format!(
        "      \"awake_positive_unity_unipolar_emg_only\": {},\n",
        p1.awake_pos_unity_unipolar_emg
    ));
    s.push_str(&format!(
        "      \"awake_positive_unity_car_all3\": {},\n",
        p1.awake_pos_unity_car_all3
    ));
    s.push_str(&format!(
        "      \"awake_positive_unity_car_emg_only\": {},\n",
        p1.awake_pos_unity_car_emg
    ));
    s.push_str(&format!(
        "      \"mean_eog_fraction_unipolar_awake\": {:.12},\n",
        p1.mean_eog_frac_unipolar_awake
    ));
    s.push_str(&format!(
        "      \"mean_eog_fraction_unipolar_propofol\": {:.12},\n",
        p1.mean_eog_frac_unipolar_propofol
    ));
    s.push_str(&format!(
        "      \"mean_eog_fraction_car_awake\": {:.12},\n",
        p1.mean_eog_frac_car_awake
    ));
    s.push_str(&format!(
        "      \"mean_eog_fraction_car_propofol\": {:.12},\n",
        p1.mean_eog_frac_car_propofol
    ));
    s.push_str("      \"disclosure\": \"Under unipolar common-reference scalp EEG, VEOG and HEOG dominate E_ext via shared scalp reference and periocular volume conduction (causing M_whole < 0 and graded_unity_whole = 0 in all awake subjects); EMG-only and 62-channel CAR scalp decompositions separate cranial volume conduction from genuine peripheral coupling.\"\n");
    s.push_str("    },\n");
    s.push_str("    \"paired_propofol_minus_awake\": {\n");
    s.push_str(&format!(
        "      \"i_lr_nats\": {},\n",
        format_perm_stats(&p1.paired_i_lr)
    ));
    s.push_str(&format!(
        "      \"b_int_scalp_12_nats\": {},\n",
        format_perm_stats(&p1.paired_b_int)
    ));
    s.push_str(&format!(
        "      \"e_ext_periph_3_nats\": {},\n",
        format_perm_stats(&p1.paired_e_ext)
    ));
    s.push_str(&format!(
        "      \"e_ext_veog_only_nats\": {},\n",
        format_perm_stats(&p1.paired_e_ext_veog)
    ));
    s.push_str(&format!(
        "      \"e_ext_heog_only_nats\": {},\n",
        format_perm_stats(&p1.paired_e_ext_heog)
    ));
    s.push_str(&format!(
        "      \"e_ext_emg_only_nats\": {},\n",
        format_perm_stats(&p1.paired_e_ext_emg)
    ));
    s.push_str(&format!(
        "      \"margin_whole_nats\": {},\n",
        format_perm_stats(&p1.paired_margin_whole)
    ));
    s.push_str(&format!(
        "      \"margin_emg_only_nats\": {},\n",
        format_perm_stats(&p1.paired_margin_emg_only)
    ));
    s.push_str(&format!(
        "      \"max_ssa_cmi_nats\": {},\n",
        format_perm_stats(&p1.paired_max_ssa_cmi)
    ));
    s.push_str(&format!(
        "      \"mean_ssa_cmi_nats\": {},\n",
        format_perm_stats(&p1.paired_mean_ssa_cmi)
    ));
    s.push_str(&format!(
        "      \"car_i_lr_nats\": {},\n",
        format_perm_stats(&p1.paired_car_i_lr)
    ));
    s.push_str(&format!(
        "      \"car_b_int_scalp_12_nats\": {},\n",
        format_perm_stats(&p1.paired_car_b_int)
    ));
    s.push_str(&format!(
        "      \"car_e_ext_periph_3_nats\": {},\n",
        format_perm_stats(&p1.paired_car_e_ext)
    ));
    s.push_str(&format!(
        "      \"car_e_ext_veog_only_nats\": {},\n",
        format_perm_stats(&p1.paired_car_e_ext_veog)
    ));
    s.push_str(&format!(
        "      \"car_e_ext_heog_only_nats\": {},\n",
        format_perm_stats(&p1.paired_car_e_ext_heog)
    ));
    s.push_str(&format!(
        "      \"car_e_ext_emg_only_nats\": {},\n",
        format_perm_stats(&p1.paired_car_e_ext_emg)
    ));
    s.push_str(&format!(
        "      \"car_margin_whole_nats\": {},\n",
        format_perm_stats(&p1.paired_car_margin_whole)
    ));
    s.push_str(&format!(
        "      \"car_margin_emg_only_nats\": {},\n",
        format_perm_stats(&p1.paired_car_margin_emg_only)
    ));
    s.push_str(&format!(
        "      \"car_max_ssa_cmi_nats\": {},\n",
        format_perm_stats(&p1.paired_car_max_ssa_cmi)
    ));
    s.push_str(&format!(
        "      \"delta_to_alpha_ratio\": {},\n",
        format_perm_stats(&p1.paired_delta_to_alpha)
    ));
    s.push_str(&format!(
        "      \"log_delta_to_alpha\": {},\n",
        format_perm_stats(&p1.paired_log_delta_to_alpha)
    ));
    s.push_str(&format!(
        "      \"alpha_power_uv2\": {},\n",
        format_perm_stats(&p1.paired_alpha_power)
    ));
    s.push_str(&format!(
        "      \"delta_power_uv2\": {}\n",
        format_perm_stats(&p1.paired_delta_power)
    ));
    s.push_str("    },\n");
    s.push_str("    \"negative_controls\": {\n");
    s.push_str(&format!(
        "      \"decoupled_identity_15x15\": {{ \"b_int_nats\": {:.12}, \"e_ext_nats\": {:.12}, \"i_lr_nats\": {:.12}, \"autonomous_count\": {}, \"laminar_overlaps\": {} }},\n",
        p1.null_decoupled_b_int,
        p1.null_decoupled_e_ext,
        p1.null_decoupled_i_lr,
        p1.null_decoupled_auto_count,
        p1.null_decoupled_overlaps
    ));
    s.push_str(&format!(
        "      \"peripheral_block_diagonal_zero_ext_max_err\": {:.6e}\n",
        p1.periph_decoupled_max_margin_diff_err
    ));
    s.push_str("    },\n");
    s.push_str("    \"subjects\": [\n");
    for (idx, sub) in p1.subjects.iter().enumerate() {
        let comma = if idx + 1 < p1.subjects.len() { "," } else { "" };
        s.push_str(&format!(
            "      {{\n        \"subject_id\": \"{}\",\n        \"awake_ec\": {},\n        \"propofol_sedation\": {}\n      }}{comma}\n",
            json_escape(&sub.subject_id),
            format_ds5620_cond(&sub.awake),
            format_ds5620_cond(&sub.propofol),
        ));
    }
    s.push_str("    ]\n");
    s.push_str("  },\n");

    // Part 2: ds002721
    s.push_str("  \"part2_ds002721_affective_valence\": {\n");
    s.push_str(&format!("    \"doi\": \"{}\",\n", json_escape(&p2.doi)));
    s.push_str(&format!(
        "    \"license\": \"{}\",\n",
        json_escape(&p2.license)
    ));
    s.push_str(&format!("    \"subject_count\": {},\n", p2.subject_count));
    s.push_str(&format!(
        "    \"valid_2x2_subject_count\": {},\n",
        p2.valid_2x2_subject_count
    ));
    let excl_json = p2
        .excluded_empty_cell_subjects
        .iter()
        .map(|x| format!("\"{}\"", json_escape(x)))
        .collect::<Vec<_>>()
        .join(", ");
    s.push_str(&format!(
        "    \"excluded_empty_cell_subjects\": [{excl_json}],\n"
    ));
    s.push_str(&format!("    \"total_trials\": {},\n", p2.total_trials));
    s.push_str(&format!(
        "    \"trial0_cross_check_matches\": {},\n",
        p2.trial0_cross_check_matches
    ));
    s.push_str(&format!(
        "    \"trial0_cross_check_total\": {},\n",
        p2.trial0_cross_check_total
    ));
    s.push_str("    \"psychometric_validation\": {\n");
    s.push_str(&format!(
        "      \"r_pleasant_happy\": {:.12},\n",
        p2.r_pleasant_happy
    ));
    s.push_str(&format!(
        "      \"r_pleasant_tender\": {:.12},\n",
        p2.r_pleasant_tender
    ));
    s.push_str(&format!(
        "      \"r_pleasant_afraid\": {:.12},\n",
        p2.r_pleasant_afraid
    ));
    s.push_str(&format!(
        "      \"r_pleasant_angry\": {:.12},\n",
        p2.r_pleasant_angry
    ));
    s.push_str(&format!(
        "      \"r_energetic_happy\": {:.12},\n",
        p2.r_energetic_happy
    ));
    s.push_str(&format!(
        "      \"r_energetic_sad\": {:.12},\n",
        p2.r_energetic_sad
    ));
    s.push_str(&format!(
        "      \"r_angry_afraid\": {:.12},\n",
        p2.r_angry_afraid
    ));
    s.push_str(&format!(
        "      \"r_tense_afraid\": {:.12},\n",
        p2.r_tense_afraid
    ));
    s.push_str(&format!(
        "      \"subjects_r_pleasant_happy_pos\": {},\n",
        p2.subj_pos_pleasant_happy
    ));
    s.push_str(&format!(
        "      \"subjects_r_pleasant_tender_pos\": {},\n",
        p2.subj_pos_pleasant_tender
    ));
    s.push_str(&format!(
        "      \"subjects_r_pleasant_afraid_neg\": {},\n",
        p2.subj_neg_pleasant_afraid
    ));
    s.push_str(&format!(
        "      \"subjects_r_pleasant_angry_neg\": {},\n",
        p2.subj_neg_pleasant_angry
    ));
    s.push_str(&format!(
        "      \"subjects_r_energetic_happy_pos\": {},\n",
        p2.subj_pos_energetic_happy
    ));
    s.push_str(&format!(
        "      \"subjects_r_energetic_sad_neg\": {},\n",
        p2.subj_neg_energetic_sad
    ));
    s.push_str(&format!(
        "      \"subjects_r_angry_afraid_pos\": {},\n",
        p2.subj_pos_angry_afraid
    ));
    s.push_str(&format!(
        "      \"subjects_r_tense_afraid_pos\": {}\n",
        p2.subj_pos_tense_afraid
    ));
    s.push_str("    },\n");
    s.push_str(&format!(
        "    \"max_lr_swap_parity_err_faa\": {:.6e},\n",
        p2.max_lr_swap_parity_err_faa
    ));
    s.push_str(&format!(
        "    \"max_lr_swap_parity_err_ft_bg\": {:.6e},\n",
        p2.max_lr_swap_parity_err_ft_bg
    ));
    s.push_str(&format!(
        "    \"max_lr_swap_even_err_alpha\": {:.6e},\n",
        p2.max_lr_swap_even_err_alpha
    ));
    s.push_str(&format!(
        "    \"max_lr_swap_even_err_ft_bg\": {:.6e},\n",
        p2.max_lr_swap_even_err_ft_bg
    ));
    s.push_str(&format!(
        "    \"global_min_ssa_cmi_nats\": {:.6e},\n",
        p2.global_min_ssa_cmi_nats
    ));
    s.push_str(&format!(
        "    \"total_laminar_overlaps\": {},\n",
        p2.total_laminar_overlaps
    ));
    s.push_str("    \"continuous_ols_group_permutation_tests\": {\n");
    s.push_str(&format!(
        "      \"ols_bv_faa\": {},\n",
        format_perm_stats(&p2.ols_perm_bv_faa)
    ));
    s.push_str(&format!(
        "      \"ols_ba_faa\": {},\n",
        format_perm_stats(&p2.ols_perm_ba_faa)
    ));
    s.push_str(&format!(
        "      \"ols_bv_ft_bg\": {},\n",
        format_perm_stats(&p2.ols_perm_bv_ft_bg)
    ));
    s.push_str(&format!(
        "      \"ols_ba_ft_bg\": {},\n",
        format_perm_stats(&p2.ols_perm_ba_ft_bg)
    ));
    s.push_str(&format!(
        "      \"ols_bv_even_alpha\": {},\n",
        format_perm_stats(&p2.ols_perm_bv_even_alpha)
    ));
    s.push_str(&format!(
        "      \"ols_ba_even_alpha\": {},\n",
        format_perm_stats(&p2.ols_perm_ba_even_alpha)
    ));
    s.push_str(&format!(
        "      \"ols_bv_even_beta_gamma\": {},\n",
        format_perm_stats(&p2.ols_perm_bv_even_beta_gamma)
    ));
    s.push_str(&format!(
        "      \"ols_ba_even_beta_gamma\": {}\n",
        format_perm_stats(&p2.ols_perm_ba_even_beta_gamma)
    ));
    s.push_str("    },\n");
    s.push_str("    \"group_permutation_tests_2x2_valid\": {\n");
    s.push_str(&format!(
        "      \"delta_v_faa\": {},\n",
        format_perm_stats(&p2.perm_2x2_delta_v_faa)
    ));
    s.push_str(&format!(
        "      \"delta_a_faa\": {},\n",
        format_perm_stats(&p2.perm_2x2_delta_a_faa)
    ));
    s.push_str(&format!(
        "      \"delta_v_ft_bg\": {},\n",
        format_perm_stats(&p2.perm_2x2_delta_v_ft_bg)
    ));
    s.push_str(&format!(
        "      \"delta_a_ft_bg\": {},\n",
        format_perm_stats(&p2.perm_2x2_delta_a_ft_bg)
    ));
    s.push_str(&format!(
        "      \"delta_v_even_alpha\": {},\n",
        format_perm_stats(&p2.perm_2x2_delta_v_even_alpha)
    ));
    s.push_str(&format!(
        "      \"delta_a_even_alpha\": {},\n",
        format_perm_stats(&p2.perm_2x2_delta_a_even_alpha)
    ));
    s.push_str(&format!(
        "      \"delta_v_even_beta_gamma\": {},\n",
        format_perm_stats(&p2.perm_2x2_delta_v_even_beta_gamma)
    ));
    s.push_str(&format!(
        "      \"delta_a_even_beta_gamma\": {}\n",
        format_perm_stats(&p2.perm_2x2_delta_a_even_beta_gamma)
    ));
    s.push_str("    },\n");
    s.push_str("    \"group_permutation_tests_cov_10subj\": {\n");
    s.push_str(&format!(
        "      \"music_minus_baseline_b_int\": {},\n",
        format_perm_stats(&p2.paired_music_vs_base_b_int)
    ));
    s.push_str(&format!(
        "      \"music_minus_baseline_i_lr\": {},\n",
        format_perm_stats(&p2.paired_music_vs_base_i_lr)
    ));
    s.push_str(&format!(
        "      \"music_minus_baseline_max_cmi\": {}\n",
        format_perm_stats(&p2.paired_music_vs_base_max_cmi)
    ));
    s.push_str("    },\n");
    s.push_str("    \"subjects\": [\n");
    for (idx, sub) in p2.subjects.iter().enumerate() {
        let comma = if idx + 1 < p2.subjects.len() { "," } else { "" };
        s.push_str(&format!(
            "      {{ \"subject_id\": \"{}\", \"trial_count\": {}, \"valid_2x2\": {}, \"cell_counts\": [{}, {}, {}, {}], \"delta_v_faa\": {}, \"delta_a_faa\": {}, \"interaction_faa\": {}, \"delta_v_ft_bg\": {}, \"delta_a_ft_bg\": {}, \"interaction_ft_bg\": {}, \"delta_v_even_alpha\": {}, \"delta_a_even_alpha\": {}, \"delta_v_even_beta_gamma\": {}, \"delta_a_even_beta_gamma\": {}, \"ols_bv_faa\": {:.12}, \"ols_ba_faa\": {:.12}, \"ols_bv_ft_bg\": {:.12}, \"ols_ba_ft_bg\": {:.12}, \"ols_bv_even_alpha\": {:.12}, \"ols_ba_even_alpha\": {:.12}, \"ols_bv_even_beta_gamma\": {:.12}, \"ols_ba_even_beta_gamma\": {:.12}, \"r_pleasant_happy\": {:.6}, \"r_pleasant_tender\": {:.6}, \"r_pleasant_afraid\": {:.6}, \"r_pleasant_angry\": {:.6}, \"r_energetic_happy\": {:.6}, \"r_energetic_sad\": {:.6}, \"r_angry_afraid\": {:.6}, \"r_tense_afraid\": {:.6}, \"baseline_min_chol\": {:.12}, \"baseline_b_int\": {:.12}, \"baseline_i_lr\": {:.12}, \"baseline_min_ssa_cmi\": {:.6e}, \"baseline_max_ssa_cmi\": {:.12}, \"baseline_laminar_overlaps\": {}, \"music_min_chol\": {:.12}, \"music_b_int\": {:.12}, \"music_i_lr\": {:.12}, \"music_min_ssa_cmi\": {:.6e}, \"music_max_ssa_cmi\": {:.12}, \"music_laminar_overlaps\": {} }}{comma}\n",
            json_escape(&sub.subject_id),
            sub.trial_count,
            sub.valid_2x2,
            sub.cell_counts[0],
            sub.cell_counts[1],
            sub.cell_counts[2],
            sub.cell_counts[3],
            format_opt_f64(sub.delta_v_faa),
            format_opt_f64(sub.delta_a_faa),
            format_opt_f64(sub.interaction_faa),
            format_opt_f64(sub.delta_v_ft_bg),
            format_opt_f64(sub.delta_a_ft_bg),
            format_opt_f64(sub.interaction_ft_bg),
            format_opt_f64(sub.delta_v_even_alpha),
            format_opt_f64(sub.delta_a_even_alpha),
            format_opt_f64(sub.delta_v_even_beta_gamma),
            format_opt_f64(sub.delta_a_even_beta_gamma),
            sub.ols_bv_faa,
            sub.ols_ba_faa,
            sub.ols_bv_ft_bg,
            sub.ols_ba_ft_bg,
            sub.ols_bv_even_alpha,
            sub.ols_ba_even_alpha,
            sub.ols_bv_even_beta_gamma,
            sub.ols_ba_even_beta_gamma,
            sub.subj_r_pleasant_happy,
            sub.subj_r_pleasant_tender,
            sub.subj_r_pleasant_afraid,
            sub.subj_r_pleasant_angry,
            sub.subj_r_energetic_happy,
            sub.subj_r_energetic_sad,
            sub.subj_r_angry_afraid,
            sub.subj_r_tense_afraid,
            sub.baseline_min_chol,
            sub.baseline_b_int,
            sub.baseline_i_lr,
            sub.baseline_min_ssa_cmi,
            sub.baseline_max_ssa_cmi,
            format_opt_usize(sub.baseline_laminar_overlaps),
            sub.music_min_chol,
            sub.music_b_int,
            sub.music_i_lr,
            sub.music_min_ssa_cmi,
            sub.music_max_ssa_cmi,
            format_opt_usize(sub.music_laminar_overlaps),
        ));
    }
    s.push_str("    ]\n");
    s.push_str("  }\n");
    s.push_str("}\n");
    s
}

fn default_data_dir() -> PathBuf {
    let candidates = [
        PathBuf::from("note/data/eeg"),
        PathBuf::from("../../../../note/data/eeg"),
    ];
    for c in &candidates {
        if c.join("ds005620-propofol-cov.json").is_file() {
            return c.clone();
        }
    }
    if let Ok(exe) = env::current_exe() {
        let mut cur = exe.parent();
        while let Some(dir) = cur {
            let cand = dir.join("note/data/eeg");
            if cand.join("ds005620-propofol-cov.json").is_file() {
                return cand;
            }
            cur = dir.parent();
        }
    }
    PathBuf::from("note/data/eeg")
}

fn default_out_path(mode: &str) -> PathBuf {
    let fname = if mode == "smoke" {
        "results-smoke.json"
    } else {
        "results-full.json"
    };
    if Path::new("Cargo.toml").is_file() && Path::new("src/main.rs").is_file() {
        return PathBuf::from(fname);
    }
    let nested = Path::new("code/compute/physics/empirical-human-eeg-rust");
    if nested.is_dir() {
        return nested.join(fname);
    }
    PathBuf::from(fname)
}

fn main() {
    let args: Vec<String> = env::args().collect();
    let mut mode = "full".to_string();
    let mut data_dir: Option<PathBuf> = None;
    let mut out_path: Option<PathBuf> = None;

    let mut i = 1;
    while i < args.len() {
        match args[i].as_str() {
            "--mode" => {
                if i + 1 >= args.len() {
                    eprintln!("error: --mode requires full or smoke");
                    process::exit(2);
                }
                i += 1;
                match args[i].as_str() {
                    "full" | "smoke" => mode = args[i].clone(),
                    other => {
                        eprintln!("error: invalid --mode '{other}'");
                        process::exit(2);
                    }
                }
            }
            "--data-dir" => {
                if i + 1 >= args.len() {
                    eprintln!("error: --data-dir requires a path");
                    process::exit(2);
                }
                i += 1;
                data_dir = Some(PathBuf::from(&args[i]));
            }
            "--out" => {
                if i + 1 >= args.len() {
                    eprintln!("error: --out requires a path");
                    process::exit(2);
                }
                i += 1;
                out_path = Some(PathBuf::from(&args[i]));
            }
            other => {
                eprintln!(
                    "error: unknown flag '{other}'; usage: [--mode full|smoke] [--data-dir <dir>] [--out <path>]"
                );
                process::exit(2);
            }
        }
        i += 1;
    }

    let resolved_data = data_dir.unwrap_or_else(default_data_dir);
    let run_laminar = mode == "full";

    let p1 = match run_part1_ds5620(&resolved_data, run_laminar) {
        Ok(v) => v,
        Err(e) => {
            eprintln!("error in Part 1 (ds005620): {e}");
            process::exit(1);
        }
    };
    let p2 = match run_part2_ds2721(&resolved_data, run_laminar) {
        Ok(v) => v,
        Err(e) => {
            eprintln!("error in Part 2 (ds002721): {e}");
            process::exit(1);
        }
    };

    let json = format_full_output(&mode, &p1, &p2);
    let target = out_path.unwrap_or_else(|| default_out_path(&mode));
    if let Err(e) = fs::write(&target, &json) {
        eprintln!("error writing '{}': {e}", target.display());
        process::exit(1);
    }

    println!(
        "empirical-human-eeg-rust ({mode}): ds005620 N={} dM_uni={:+.4} (p={:.4}) dM_emg={:+.4} (p={:.4}) dM_car={:+.4} (p={:.4}) dM_car_emg={:+.4} (p={:.4}) overlaps={}/{}; ds002721 N={} trials={} ols_bA_alpha={:+.4} (p={:.4}) ols_bV_FAA={:+.4} (p={:.4}) r_ph={:.3} overlaps={} wrote {}",
        p1.subject_count,
        p1.paired_margin_whole.mean_diff,
        p1.paired_margin_whole.p_perm_two_sided,
        p1.paired_margin_emg_only.mean_diff,
        p1.paired_margin_emg_only.p_perm_two_sided,
        p1.paired_car_margin_whole.mean_diff,
        p1.paired_car_margin_whole.p_perm_two_sided,
        p1.paired_car_margin_emg_only.mean_diff,
        p1.paired_car_margin_emg_only.p_perm_two_sided,
        p1.total_laminar_overlaps,
        p1.total_laminar_overlaps_car,
        p2.subject_count,
        p2.total_trials,
        p2.ols_perm_ba_even_alpha.mean_diff,
        p2.ols_perm_ba_even_alpha.p_perm_two_sided,
        p2.ols_perm_bv_faa.mean_diff,
        p2.ols_perm_bv_faa.p_perm_two_sided,
        p2.r_pleasant_happy,
        p2.total_laminar_overlaps,
        target.display(),
    );
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_bivariate_ols_exact_recovery_correlated_predictors() {
        let x1 = [1.0_f64, 2.0, 3.0, 4.0, 5.0, 6.0, 7.0, 8.0];
        let x2 = [2.0_f64, 1.5, 4.0, 3.0, 6.5, 5.0, 8.0, 7.5];
        let (b0_true, b1_true, b2_true) = (1.75_f64, -0.42, 0.88);
        let y: Vec<f64> = x1
            .iter()
            .zip(x2.iter())
            .map(|(a, b)| b0_true + b1_true * a + b2_true * b)
            .collect();
        let (b0, b1, b2) = bivariate_ols(&x1, &x2, &y).unwrap();
        assert!((b0 - b0_true).abs() < 1e-12);
        assert!((b1 - b1_true).abs() < 1e-12);
        assert!((b2 - b2_true).abs() < 1e-12);
    }

    #[test]
    fn test_gaussian_ssa_and_petz_3x3() {
        let (a, b, c, x, y) = (1.5_f64, 2.0_f64, 1.8_f64, 0.9_f64, 0.8_f64);
        let z_markov = (x * y) / b;
        let cov_m = vec![vec![a, x, z_markov], vec![x, b, y], vec![z_markov, y, c]];
        let cmi_m = gaussian_cmi_nats(&cov_m, &[0], &[2], &[1]).unwrap();
        assert!(cmi_m.abs() < 1e-14);
        assert!(((-cmi_m / 2.0).exp() - 1.0).abs() < 1e-14);

        let z_non = z_markov + 0.45;
        let cov_n = vec![vec![a, x, z_non], vec![x, b, y], vec![z_non, y, c]];
        let cmi_n = gaussian_cmi_nats(&cov_n, &[0], &[2], &[1]).unwrap();
        assert!(cmi_n > 0.05);
        assert!((-cmi_n / 2.0).exp() < 1.0);
    }

    #[test]
    fn test_peripheral_independence_vs_coupling_margin() {
        let cov_indep = vec![
            vec![1.0, 0.7, 0.0],
            vec![0.7, 1.0, 0.0],
            vec![0.0, 0.0, 1.0],
        ];
        let (b_ind, _) = exact_b_int(&cov_indep, &[0, 1]).unwrap();
        let e_ind = gaussian_mi_nats(&cov_indep, &[0, 1], &[2]).unwrap();
        assert!(e_ind.abs() < 1e-14);
        assert!(b_ind > 0.3);

        let cov_coupled = vec![
            vec![1.0, 0.7, 0.45],
            vec![0.7, 1.0, 0.45],
            vec![0.45, 0.45, 1.0],
        ];
        let (b_cpl, _) = exact_b_int(&cov_coupled, &[0, 1]).unwrap();
        let e_cpl = gaussian_mi_nats(&cov_coupled, &[0, 1], &[2]).unwrap();
        assert!((b_cpl - b_ind).abs() < 1e-14);
        assert!(e_cpl > 0.1);
        assert!(b_cpl - e_cpl < b_ind - e_ind);
    }

    #[test]
    fn test_two_by_two_arousal_cancellation_exact() {
        let (mu0, dv, da) = (1.3_f64, -0.42_f64, 9.75_f64);
        let p_h = mu0 + dv + da;
        let p_l = mu0 + dv - da;
        let n_h = mu0 - dv + da;
        let n_l = mu0 - dv - da;
        let est_v = 0.5 * ((p_h + p_l) - (n_h + n_l));
        let est_a = 0.5 * ((p_h + n_h) - (p_l + n_l));
        assert!((est_v - 2.0 * dv).abs() < 1e-14);
        assert!((est_a - 2.0 * da).abs() < 1e-14);
    }

    #[test]
    fn test_exact_sign_flip_permutation_calibration() {
        let x = [0.12_f64, -0.35, 0.47, 0.09, -0.22, 0.51];
        let n = x.len();
        let total = 1_usize << n;
        let mut pvals = Vec::with_capacity(total);
        for mask in 0..total {
            let mut y = [0.0_f64; 6];
            for i in 0..n {
                y[i] = if (mask & (1 << i)) != 0 { x[i] } else { -x[i] };
            }
            let (cnt, _, p) = exact_sign_flip_p_value(&y);
            assert_eq!(cnt, total);
            assert!(p >= 1.0 / (total as f64) && p <= 1.0);
            pvals.push(p);
        }
        for &alpha in &[0.05_f64, 0.10, 0.25, 0.50] {
            let frac = pvals.iter().filter(|&&p| p <= alpha).count() as f64 / (total as f64);
            assert!(frac <= alpha + 1e-12);
        }
    }

    #[test]
    fn test_lr_electrode_swap_parity_orthogonality() {
        let (f3, f4, f7t3, f8t4) = (2.1_f64, 3.4_f64, 5.2_f64, 4.1_f64);
        let faa = f4.ln() - f3.ln();
        let faa_swap = f3.ln() - f4.ln();
        let tot_a = f4.ln() + f3.ln();
        let tot_a_swap = f3.ln() + f4.ln();
        let ft = f8t4.ln() - f7t3.ln();
        let ft_swap = f7t3.ln() - f8t4.ln();
        assert!((faa + faa_swap).abs() < 1e-15);
        assert!((tot_a - tot_a_swap).abs() < 1e-15);
        assert!((ft + ft_swap).abs() < 1e-15);
    }
}
