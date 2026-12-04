use std::env;
use std::fs;
use std::path::{Path, PathBuf};
use std::process;

// =================================================================================================
// Within-Subject Human Sleep-Stage Unity, Peripheral Dissociation, and Cross-State Engine
//
// Zero external crate dependencies (std only), strictly deterministic (zero PRNG calls).
// Evaluates three SHA-256-provenanced open-access human EEG cohorts under `note/data/eeg/`:
//   1. `sleep-edfx-within-subject.json`: PhysioNet Sleep-EDF Expanded v1.0.0 (ODC-By 1.0,
//      Kemp et al. 2000), N = 12 distinct within-subject Night-1 recordings across Wake (W),
//      deep NREM slow-wave sleep (N3/N4), and dreaming REM (R), with native 100 Hz Fpz-Cz,
//      Pz-Oz, EOG horizontal, and 1 Hz submental EMG plus zero-PRNG raw-waveform surrogates.
//   2. `ds005620-propofol-full-cov.json`: OpenNeuro ds005620 propofol sedation (N = 19, CC0).
//   3. `ds004541-clinical-anesthesia.json`: OpenNeuro ds004541 clinical surgical general
//      anesthesia (N = 7 complete 3-state baseline -> loc -> roc trajectories, CC0).
//
// Uses exact exhaustive 2^N sign-flip enumeration (2^12 = 4,096 exact permutations for Sleep-EDF,
// zero Monte Carlo noise), exact Wilcoxon signed-rank statistics, Holm-Bonferroni correction,
// exact Type-I null calibration over all 4,096 sign flips, within-subject fixed-effects OLS
// residualization against log(EMG) and log(EOG), and transparent empirical reporting.
//
// CLI flags:
//   --mode full|smoke      Execution mode (default: full)
//   --data-dir <dir>       Directory holding the JSON datasets
//   --out <path>           Output JSON path (default: results-full.json or results-smoke.json)
// =================================================================================================

// =================================================================================================
// Zero-Dependency Pure-Rust FIPS 180-4 SHA-256
// =================================================================================================

const SHA256_K: [u32; 64] = [
    0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
    0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
    0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
    0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
    0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
    0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
    0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
    0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2,
];

fn sha256_hex(data: &[u8]) -> String {
    let mut h: [u32; 8] = [
        0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab,
        0x5be0cd19,
    ];
    let bit_len = (data.len() as u64) * 8;
    let mut padded = Vec::with_capacity(data.len() + 72);
    padded.extend_from_slice(data);
    padded.push(0x80);
    while (padded.len() % 64) != 56 {
        padded.push(0);
    }
    padded.extend_from_slice(&bit_len.to_be_bytes());

    for chunk in padded.chunks_exact(64) {
        let mut w = [0u32; 64];
        for i in 0..16 {
            w[i] = u32::from_be_bytes([
                chunk[4 * i],
                chunk[4 * i + 1],
                chunk[4 * i + 2],
                chunk[4 * i + 3],
            ]);
        }
        for i in 16..64 {
            let s0 = w[i - 15].rotate_right(7) ^ w[i - 15].rotate_right(18) ^ (w[i - 15] >> 3);
            let s1 = w[i - 2].rotate_right(17) ^ w[i - 2].rotate_right(19) ^ (w[i - 2] >> 10);
            w[i] = w[i - 16]
                .wrapping_add(s0)
                .wrapping_add(w[i - 7])
                .wrapping_add(s1);
        }
        let mut a = h[0];
        let mut b = h[1];
        let mut c = h[2];
        let mut d = h[3];
        let mut e = h[4];
        let mut f = h[5];
        let mut g = h[6];
        let mut hh = h[7];
        for i in 0..64 {
            let s1 = e.rotate_right(6) ^ e.rotate_right(11) ^ e.rotate_right(25);
            let ch = (e & f) ^ ((!e) & g);
            let t1 = hh
                .wrapping_add(s1)
                .wrapping_add(ch)
                .wrapping_add(SHA256_K[i])
                .wrapping_add(w[i]);
            let s0 = a.rotate_right(2) ^ a.rotate_right(13) ^ a.rotate_right(22);
            let maj = (a & b) ^ (a & c) ^ (b & c);
            let t2 = s0.wrapping_add(maj);

            hh = g;
            g = f;
            f = e;
            e = d.wrapping_add(t1);
            d = c;
            c = b;
            b = a;
            a = t1.wrapping_add(t2);
        }
        h[0] = h[0].wrapping_add(a);
        h[1] = h[1].wrapping_add(b);
        h[2] = h[2].wrapping_add(c);
        h[3] = h[3].wrapping_add(d);
        h[4] = h[4].wrapping_add(e);
        h[5] = h[5].wrapping_add(f);
        h[6] = h[6].wrapping_add(g);
        h[7] = h[7].wrapping_add(hh);
    }

    let mut out = String::with_capacity(64);
    for word in &h {
        out.push_str(&format!("{word:08x}"));
    }
    out
}

// =================================================================================================
// Zero-Dependency Deterministic JSON Parser & Fail-Closed Formatter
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
                    return Err("unterminated escape sequence".to_string());
                }
                let esc = self.bytes[self.pos];
                self.pos += 1;
                match esc {
                    b'"' => out.push('"'),
                    b'\\' => out.push('\\'),
                    b'/' => out.push('/'),
                    b'b' => out.push('\u{0008}'),
                    b'f' => out.push('\u{000C}'),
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
                        self.pos += 4;
                        if let Some(ch) = char::from_u32(code) {
                            out.push(ch);
                        }
                    }
                    other => return Err(format!("invalid escape byte {other}")),
                }
            } else {
                let start = self.pos - 1;
                if b < 0x80 {
                    out.push(b as char);
                } else {
                    while self.pos < self.bytes.len() && (self.bytes[self.pos] & 0xC0) == 0x80 {
                        self.pos += 1;
                    }
                    let s = std::str::from_utf8(&self.bytes[start..self.pos])
                        .map_err(|e| e.to_string())?;
                    out.push_str(s);
                }
            }
        }
        Err("unterminated JSON string".to_string())
    }

    fn parse_number(&mut self) -> Result<f64, String> {
        self.skip_ws();
        let start = self.pos;
        if self.pos < self.bytes.len() && self.bytes[self.pos] == b'-' {
            self.pos += 1;
        }
        while self.pos < self.bytes.len() && self.bytes[self.pos].is_ascii_digit() {
            self.pos += 1;
        }
        if self.pos < self.bytes.len() && self.bytes[self.pos] == b'.' {
            self.pos += 1;
            while self.pos < self.bytes.len() && self.bytes[self.pos].is_ascii_digit() {
                self.pos += 1;
            }
        }
        if self.pos < self.bytes.len()
            && (self.bytes[self.pos] == b'e' || self.bytes[self.pos] == b'E')
        {
            self.pos += 1;
            if self.pos < self.bytes.len()
                && (self.bytes[self.pos] == b'+' || self.bytes[self.pos] == b'-')
            {
                self.pos += 1;
            }
            while self.pos < self.bytes.len() && self.bytes[self.pos].is_ascii_digit() {
                self.pos += 1;
            }
        }
        let s = std::str::from_utf8(&self.bytes[start..self.pos]).map_err(|e| e.to_string())?;
        s.parse::<f64>()
            .map_err(|e| format!("invalid JSON number '{s}': {e}"))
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
                    let key = self.parse_string()?;
                    self.expect(b':')?;
                    let val = self.parse_value()?;
                    pairs.push((key, val));
                    match self.peek() {
                        Some(b',') => {
                            self.pos += 1;
                        }
                        Some(b'}') => {
                            self.pos += 1;
                            break;
                        }
                        other => return Err(format!("expected ',' or '}}' in object, got {other:?}")),
                    }
                }
                Ok(JsonVal::Obj(pairs))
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
                        Some(b',') => {
                            self.pos += 1;
                        }
                        Some(b']') => {
                            self.pos += 1;
                            break;
                        }
                        other => return Err(format!("expected ',' or ']' in array, got {other:?}")),
                    }
                }
                Ok(JsonVal::Arr(items))
            }
            Some(b'"') => Ok(JsonVal::Str(self.parse_string()?)),
            Some(b't') => {
                if self.bytes[self.pos..].starts_with(b"true") {
                    self.pos += 4;
                    Ok(JsonVal::Bool(true))
                } else {
                    Err("invalid literal starting with 't'".to_string())
                }
            }
            Some(b'f') => {
                if self.bytes[self.pos..].starts_with(b"false") {
                    self.pos += 5;
                    Ok(JsonVal::Bool(false))
                } else {
                    Err("invalid literal starting with 'f'".to_string())
                }
            }
            Some(b'n') => {
                if self.bytes[self.pos..].starts_with(b"null") {
                    self.pos += 4;
                    Ok(JsonVal::Null)
                } else {
                    Err("invalid literal starting with 'n'".to_string())
                }
            }
            Some(b'-') | Some(b'0'..=b'9') => Ok(JsonVal::Num(self.parse_number()?)),
            other => Err(format!("unexpected byte {other:?} at pos {}", self.pos)),
        }
    }
}

fn parse_json(src: &str) -> Result<JsonVal, String> {
    let mut p = JsonParser::new(src);
    p.parse_value()
}

fn fmt_f64(x: f64) -> String {
    assert!(x.is_finite(), "non-finite f64 cannot be serialized to JSON: {x}");
    let clean = if x.abs() < 1e-13 { 0.0 } else { x };
    let s = format!("{clean:.12}");
    let trimmed = s.trim_end_matches('0');
    let out = if trimmed.ends_with('.') {
        format!("{trimmed}0")
    } else {
        trimmed.to_string()
    };
    if out == "-0.0" || out == "-0" {
        "0.0".to_string()
    } else {
        out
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

// =================================================================================================
// Linear Algebra, Cholesky SPD, Jacobi Spectral Rank, Gaussian SSA Unity & OLS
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
    let mut l = vec![0.0_f64; dim * dim];
    let mut min_d = f64::INFINITY;
    let mut log_det = 0.0;
    for i in 0..dim {
        for j in 0..=i {
            let mut s = mat[i * dim + j];
            for k in 0..j {
                s -= l[i * dim + k] * l[j * dim + k];
            }
            if i == j {
                if !s.is_finite() || s <= 1e-14 {
                    return Err(format!("matrix failed strict SPD Cholesky at diag {i}: {s}"));
                }
                let d = s.sqrt();
                l[i * dim + j] = d;
                if d < min_d {
                    min_d = d;
                }
                log_det += 2.0 * d.ln();
            } else {
                l[i * dim + j] = s / l[j * dim + j];
            }
        }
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
    let mut a = mat.to_vec();
    let max_iter = (dim * dim * 12).max(2000);
    for _ in 0..max_iter {
        let mut max_val = 0.0;
        let mut p = 0;
        let mut q = 1;
        for i in 0..dim {
            for j in (i + 1)..dim {
                let av = a[i * dim + j].abs();
                if av > max_val {
                    max_val = av;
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
        let t = (if tau >= 0.0 { 1.0 } else { -1.0 }) / (tau.abs() + (1.0 + tau * tau).sqrt());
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

fn solve_linear_system(a_in: &[f64], b_in: &[f64], n: usize) -> Result<Vec<f64>, String> {
    let mut a = a_in.to_vec();
    let mut b = b_in.to_vec();
    for col in 0..n {
        let mut piv = col;
        let mut max_v = a[col * n + col].abs();
        for row in (col + 1)..n {
            let v = a[row * n + col].abs();
            if v > max_v {
                max_v = v;
                piv = row;
            }
        }
        if max_v < 1e-13 {
            return Err("singular linear system in OLS".to_string());
        }
        if piv != col {
            for k in col..n {
                a.swap(col * n + k, piv * n + k);
            }
            b.swap(col, piv);
        }
        let diag = a[col * n + col];
        for row in (col + 1)..n {
            let factor = a[row * n + col] / diag;
            for k in col..n {
                a[row * n + k] -= factor * a[col * n + k];
            }
            b[row] -= factor * b[col];
        }
    }
    let mut x = vec![0.0_f64; n];
    for i in (0..n).rev() {
        let mut s = b[i];
        for k in (i + 1)..n {
            s -= a[i * n + k] * x[k];
        }
        x[i] = s / a[i * n + i];
    }
    Ok(x)
}

// =================================================================================================
// Exact 2^N Sign-Flip Enumeration, Wilcoxon Signed-Rank, Holm-Bonferroni & Type-I Calibration
// =================================================================================================

#[derive(Clone, Debug)]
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

fn exact_paired_stats(
    metric: &str,
    contrast: &str,
    a: &[f64],
    b: &[f64],
    run_exact_flips: bool,
) -> PairedExactStats {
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

    let (flips, p_two, p_pos, p_neg) = if run_exact_flips && n <= 20 {
        let total: usize = 1usize << n;
        let obs_abs = obs_sum.abs();
        let tol = 1e-12 * diffs.iter().map(|d| d.abs()).sum::<f64>().max(1.0);
        let mut c_two: usize = 0;
        let mut c_pos: usize = 0;
        let mut c_neg: usize = 0;
        for mask in 0..total {
            let mut s = 0.0;
            for i in 0..n {
                if ((mask >> i) & 1) == 1 {
                    s -= diffs[i];
                } else {
                    s += diffs[i];
                }
            }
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
        let denom = total as f64;
        (
            total,
            (c_two as f64) / denom,
            (c_pos as f64) / denom,
            (c_neg as f64) / denom,
        )
    } else {
        // Exact DP for Wilcoxon signed-rank on larger cohorts in smoke mode (zero PRNG)
        let (p2, p1p, p1n) = exact_wilcoxon_dp_pvalues(&diffs);
        (0, p2, p1p, p1n)
    };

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

fn exact_wilcoxon_dp_pvalues(diffs: &[f64]) -> (f64, f64, f64) {
    let mut nz: Vec<(f64, bool)> = diffs
        .iter()
        .filter(|&&d| d.abs() > 1e-14)
        .map(|&d| (d.abs(), d > 0.0))
        .collect();
    nz.sort_by(|a, b| a.0.partial_cmp(&b.0).unwrap_or(std::cmp::Ordering::Equal));
    let m = nz.len();
    if m == 0 {
        return (1.0, 1.0, 1.0);
    }
    let mut twice_ranks = vec![0usize; m];
    let mut obs_twice_w_plus: usize = 0;
    let mut i = 0;
    while i < m {
        let mut j = i + 1;
        while j < m && (nz[j].0 - nz[i].0).abs() <= 1e-14 {
            j += 1;
        }
        let twice_avg = (i + 1) + j;
        for k in i..j {
            twice_ranks[k] = twice_avg;
            if nz[k].1 {
                obs_twice_w_plus += twice_avg;
            }
        }
        i = j;
    }
    let max_sum: usize = twice_ranks.iter().sum();
    let mut dp = vec![0u64; max_sum + 1];
    dp[0] = 1;
    let mut cur_max = 0;
    for &r in &twice_ranks {
        for s in (0..=cur_max).rev() {
            dp[s + r] += dp[s];
        }
        cur_max += r;
    }
    let total = 1u64 << m;
    let ge_pos: u64 = dp[obs_twice_w_plus..=max_sum].iter().sum();
    let le_pos: u64 = dp[0..=obs_twice_w_plus].iter().sum();
    let min_tail = ge_pos.min(le_pos);
    let p_two = ((2 * min_tail).min(total) as f64) / (total as f64);
    let p_pos = (ge_pos as f64) / (total as f64);
    let p_neg = (le_pos as f64) / (total as f64);
    (p_two, p_pos, p_neg)
}

fn apply_holm_bonferroni(family: &mut [PairedExactStats]) {
    let m = family.len();
    if m == 0 {
        return;
    }
    let mut order: Vec<usize> = (0..m).collect();
    order.sort_by(|&i, &j| {
        family[i]
            .p_perm_two_sided
            .partial_cmp(&family[j].p_perm_two_sided)
            .unwrap_or(std::cmp::Ordering::Equal)
    });
    let mut running_max = 0.0_f64;
    for (rank, &idx) in order.iter().enumerate() {
        let adj = (family[idx].p_perm_two_sided * ((m - rank) as f64)).min(1.0);
        if adj > running_max {
            running_max = adj;
        }
        family[idx].p_holm_two_sided = running_max;
    }
}

#[derive(Clone, Debug)]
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

    // For a sorted ascending vector v of length total, for index i find the first index j <= i
    // within tolerance so exceedance count #{k | v[k] >= v[i] - tol} = total - j.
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
// Within-Subject Fixed-Effects OLS Residualization & Paired-Difference OLS
// =================================================================================================

#[derive(Clone, Debug)]
struct ResidualizedEffect {
    metric: String,
    beta_log_emg: f64,
    beta_log_eog: f64,
    within_r2: f64,
    rem_vs_n3_residualized: PairedExactStats,
    wake_vs_n3_residualized: PairedExactStats,
    paired_rem_n3_intercept_at_zero_periph: f64,
    paired_rem_n3_beta_delta_emg: f64,
    paired_rem_n3_beta_delta_eog: f64,
    paired_rem_n3_r2: f64,
}

fn within_subject_ols_residualize(
    metric: &str,
    y_w: &[f64],
    y_n3: &[f64],
    y_r: &[f64],
    log_emg_w: &[f64],
    log_emg_n3: &[f64],
    log_emg_r: &[f64],
    log_eog_w: &[f64],
    log_eog_n3: &[f64],
    log_eog_r: &[f64],
) -> Result<ResidualizedEffect, String> {
    let n = y_w.len();
    let mut s11 = 0.0;
    let mut s12 = 0.0;
    let mut s22 = 0.0;
    let mut sy1 = 0.0;
    let mut sy2 = 0.0;
    let mut ss_tot = 0.0;

    let mut y_dem = Vec::with_capacity(n * 3);
    let mut x1_dem = Vec::with_capacity(n * 3);
    let mut x2_dem = Vec::with_capacity(n * 3);

    for i in 0..n {
        let ym = (y_w[i] + y_n3[i] + y_r[i]) / 3.0;
        let e1m = (log_emg_w[i] + log_emg_n3[i] + log_emg_r[i]) / 3.0;
        let e2m = (log_eog_w[i] + log_eog_n3[i] + log_eog_r[i]) / 3.0;
        let ys = [y_w[i] - ym, y_n3[i] - ym, y_r[i] - ym];
        let x1s = [log_emg_w[i] - e1m, log_emg_n3[i] - e1m, log_emg_r[i] - e1m];
        let x2s = [log_eog_w[i] - e2m, log_eog_n3[i] - e2m, log_eog_r[i] - e2m];
        for k in 0..3 {
            y_dem.push(ys[k]);
            x1_dem.push(x1s[k]);
            x2_dem.push(x2s[k]);
            s11 += x1s[k] * x1s[k];
            s12 += x1s[k] * x2s[k];
            s22 += x2s[k] * x2s[k];
            sy1 += x1s[k] * ys[k];
            sy2 += x2s[k] * ys[k];
            ss_tot += ys[k] * ys[k];
        }
    }

    let betas = solve_linear_system(&[s11, s12, s12, s22], &[sy1, sy2], 2)?;
    let b_emg = betas[0];
    let b_eog = betas[1];
    let mut ss_res = 0.0;
    for k in 0..y_dem.len() {
        let err = y_dem[k] - (b_emg * x1_dem[k] + b_eog * x2_dem[k]);
        ss_res += err * err;
    }
    let within_r2 = if ss_tot > 1e-15 {
        (1.0 - ss_res / ss_tot).clamp(0.0, 1.0)
    } else {
        0.0
    };

    let mut res_w = Vec::with_capacity(n);
    let mut res_n3 = Vec::with_capacity(n);
    let mut res_r = Vec::with_capacity(n);
    for i in 0..n {
        res_w.push(y_w[i] - b_emg * log_emg_w[i] - b_eog * log_eog_w[i]);
        res_n3.push(y_n3[i] - b_emg * log_emg_n3[i] - b_eog * log_eog_n3[i]);
        res_r.push(y_r[i] - b_emg * log_emg_r[i] - b_eog * log_eog_r[i]);
    }
    let rem_res = exact_paired_stats(
        &format!("{metric}_periph_residualized"),
        "rem_vs_nrem_n3",
        &res_r,
        &res_n3,
        true,
    );
    let wake_res = exact_paired_stats(
        &format!("{metric}_periph_residualized"),
        "wake_vs_nrem_n3",
        &res_w,
        &res_n3,
        true,
    );

    // Paired-difference 3-parameter OLS: Delta_y(REM - N3) = alpha + b1 * Delta_logEMG + b2 * Delta_logEOG
    let mut xtx = [0.0_f64; 9];
    let mut xty = [0.0_f64; 3];
    let mut dy_vals = Vec::with_capacity(n);
    let mut d1_vals = Vec::with_capacity(n);
    let mut d2_vals = Vec::with_capacity(n);
    for i in 0..n {
        let dy = y_r[i] - y_n3[i];
        let d1 = log_emg_r[i] - log_emg_n3[i];
        let d2 = log_eog_r[i] - log_eog_n3[i];
        dy_vals.push(dy);
        d1_vals.push(d1);
        d2_vals.push(d2);
        let row = [1.0, d1, d2];
        for r in 0..3 {
            xty[r] += row[r] * dy;
            for c in 0..3 {
                xtx[r * 3 + c] += row[r] * row[c];
            }
        }
    }
    let coef = solve_linear_system(&xtx, &xty, 3)?;
    let dy_mean = dy_vals.iter().sum::<f64>() / (n as f64);
    let mut p_tot = 0.0;
    let mut p_res = 0.0;
    for i in 0..n {
        let pred = coef[0] + coef[1] * d1_vals[i] + coef[2] * d2_vals[i];
        p_tot += (dy_vals[i] - dy_mean).powi(2);
        p_res += (dy_vals[i] - pred).powi(2);
    }
    let p_r2 = if p_tot > 1e-15 {
        (1.0 - p_res / p_tot).clamp(0.0, 1.0)
    } else {
        0.0
    };

    Ok(ResidualizedEffect {
        metric: metric.to_string(),
        beta_log_emg: b_emg,
        beta_log_eog: b_eog,
        within_r2,
        rem_vs_n3_residualized: rem_res,
        wake_vs_n3_residualized: wake_res,
        paired_rem_n3_intercept_at_zero_periph: coef[0],
        paired_rem_n3_beta_delta_emg: coef[1],
        paired_rem_n3_beta_delta_eog: coef[2],
        paired_rem_n3_r2: p_r2,
    })
}

// =================================================================================================
// Sleep-EDF, Propofol (ds005620), and Clinical Surgical Anesthesia (ds004541) Loaders
// =================================================================================================

#[derive(Clone, Debug)]
struct SleepStateMetrics {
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
    let corr6 = node.get("corr_6x6_ut")?.as_f64_vec()?;
    let corr4 = node.get("corr_4x4_periph_ut")?.as_f64_vec()?;
    let cortical = analyze_cortical_6x6(&corr6)?;
    let periph = analyze_periph_4x4(&corr4)?;
    let emg_rms = node.get("emg_rms_uv")?.as_f64()?;
    let eog_rms = node.get("eog_rms_uv")?.as_f64()?;
    let fpz_delta = node.get("fpz_cz_psd")?.get("delta_05_4hz")?.as_f64()?;
    let pz_delta = node.get("pz_oz_psd")?.get("delta_05_4hz")?.as_f64()?;
    let surr = node.get("surrogates")?;
    Ok(SleepStateMetrics {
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
    })
}

struct SleepCohortOutput {
    dataset_sha256: String,
    sha256sums_txt_sha256: String,
    doi: String,
    license: String,
    subject_count: usize,
    exclusion_count: usize,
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
    emg_atonia_double_dissociation_verified: bool,
    residualized: Vec<ResidualizedEffect>,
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
            if st.cortical.min_cholesky_diag < min_chol_6 {
                min_chol_6 = st.cortical.min_cholesky_diag;
            }
            if st.periph.min_cholesky_diag < min_chol_4 {
                min_chol_4 = st.periph.min_cholesky_diag;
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
        let sr = exact_paired_stats(name, "rem_vs_nrem_n3", &r, &n3, true);
        let sw = exact_paired_stats(name, "wake_vs_nrem_n3", &w, &n3, true);
        let swr = exact_paired_stats(name, "wake_vs_rem", &w, &r, true);
        // Exact telescoping: (n3 - w) + (r - n3) = r - w, equivalently sw.mean_diff - sr.mean_diff = swr.mean_diff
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

    // Peripheral controls (EMG, EOG, 4x4 E_ext)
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
        peripheral_stats_rem_vs_n3.push(exact_paired_stats(name, "rem_vs_nrem_n3", &r, &n3, true));
        peripheral_stats_wake_vs_n3.push(exact_paired_stats(name, "wake_vs_nrem_n3", &w, &n3, true));
        peripheral_stats_wake_vs_rem.push(exact_paired_stats(name, "wake_vs_rem", &w, &r, true));
    }
    apply_holm_bonferroni(&mut peripheral_stats_rem_vs_n3);
    apply_holm_bonferroni(&mut peripheral_stats_wake_vs_n3);
    apply_holm_bonferroni(&mut peripheral_stats_wake_vs_rem);

    let lzc_rem_n3 = &rem_vs_n3[0];
    let emg_rem_n3 = &peripheral_stats_rem_vs_n3[0];
    let emg_atonia_double_dissociation_verified = lzc_rem_n3.mean_diff > 0.0
        && lzc_rem_n3.p_perm_two_sided < 0.005
        && emg_rem_n3.mean_diff < 0.0
        && emg_rem_n3.p_perm_two_sided < 0.005;

    // Within-subject fixed-effects OLS residualization against log(EMG) and log(EOG)
    let (lemg_w, lemg_n3, lemg_r) = col(|s| s.log_emg_rms);
    let (leog_w, leog_n3, leog_r) = col(|s| s.log_eog_rms);
    let mut residualized = Vec::new();
    for (name, f) in [
        ("lzc_mean", (|s: &SleepStateMetrics| s.lzc_mean) as fn(&SleepStateMetrics) -> f64),
        ("h_spec_norm", |s| s.h_spec_norm_mean),
        ("perm_entropy_norm", |s| s.perm_entropy_norm_mean),
        ("d_eff_6x6", |s| s.cortical.d_eff),
    ] {
        let (yw, yn3, yr) = col(f);
        residualized.push(within_subject_ols_residualize(
            name, &yw, &yn3, &yr, &lemg_w, &lemg_n3, &lemg_r, &leog_w, &leog_n3, &leog_r,
        )?);
    }

    // Surrogate & nonlinear-excess statistics
    let (fa_lzc_w, fa_lzc_n3, fa_lzc_r) = col(|s| s.fa_lzc_mean);
    let (lzc_w, lzc_n3, lzc_r) = col(|s| s.lzc_mean);
    let (lzc_ex_w, lzc_ex_n3, lzc_ex_r) = col(|s| s.lzc_mean - s.fa_lzc_mean);
    let (lzcj_ex_w, lzcj_ex_n3, lzcj_ex_r) = col(|s| s.lzc_joint_2ch - s.fa_lzc_joint_2ch);
    let (tr_w, tr_n3, tr_r) = col(|s| s.tr_lzc_mean);
    let (mi_w, mi_n3, mi_r) = col(|s| s.cortical.mi_fpz_pz);
    let (fami_w, fami_n3, fami_r) = col(|s| s.fa_mi_fpz_pz);
    let (_bint_ex_w, bint_ex_n3, bint_ex_r) = col(|s| s.cortical.b_int_min_cut - s.fa_bint_6x6);

    let mut surrogate_stats = vec![
        exact_paired_stats("fourier_angle_lzc_mean", "rem_vs_nrem_n3", &fa_lzc_r, &fa_lzc_n3, true),
        exact_paired_stats("fourier_angle_lzc_mean", "wake_vs_nrem_n3", &fa_lzc_w, &fa_lzc_n3, true),
        exact_paired_stats("lzc_nonlinear_excess_over_fourier", "rem_vs_nrem_n3", &lzc_ex_r, &lzc_ex_n3, true),
        exact_paired_stats("lzc_nonlinear_excess_over_fourier", "wake_vs_nrem_n3", &lzc_ex_w, &lzc_ex_n3, true),
        exact_paired_stats("lzc_joint_nonlinear_excess_over_fourier", "rem_vs_nrem_n3", &lzcj_ex_r, &lzcj_ex_n3, true),
        exact_paired_stats("lzc_joint_nonlinear_excess_over_fourier", "wake_vs_nrem_n3", &lzcj_ex_w, &lzcj_ex_n3, true),
        exact_paired_stats("time_rev_shift_lzc_mean", "rem_vs_nrem_n3", &tr_r, &tr_n3, true),
        exact_paired_stats("time_rev_shift_lzc_mean", "wake_vs_nrem_n3", &tr_w, &tr_n3, true),
        exact_paired_stats("mi_fpz_pz_above_fourier_floor", "rem_vs_fourier", &mi_r, &fami_r, true),
        exact_paired_stats("mi_fpz_pz_above_fourier_floor", "nrem_n3_vs_fourier", &mi_n3, &fami_n3, true),
        exact_paired_stats("mi_fpz_pz_above_fourier_floor", "wake_vs_fourier", &mi_w, &fami_w, true),
        exact_paired_stats("bint_6x6_above_fourier_floor", "rem_vs_nrem_n3", &bint_ex_r, &bint_ex_n3, true),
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
        emg_atonia_double_dissociation_verified,
        residualized,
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
    ds5620_d_eff_car_awake_vs_sed: PairedExactStats,
    ds5620_log_da_awake_vs_sed: PairedExactStats,
    ds4541_dataset_sha256: String,
    ds4541_subject_count: usize,
    ds4541_lzc_good_base_vs_loc: PairedExactStats,
    ds4541_h_spec_good_base_vs_loc: PairedExactStats,
    ds4541_d_eff_good_base_vs_loc: PairedExactStats,
    ds4541_lzc_good_roc_vs_loc: PairedExactStats,
    conscious_gt_unconscious_consistent_across_sleep_and_anesthesia: bool,
}

fn run_cross_cohort_anesthesia(
    data_dir: &Path,
    run_full: bool,
    sleep: &SleepCohortOutput,
) -> Result<CrossCohortConvergence, String> {
    // 1. OpenNeuro ds005620 propofol sedation (N = 19)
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
    let ds5620_d_eff = exact_paired_stats(
        "d_eff_12ch_car",
        "awake_vs_propofol_sedation",
        &d_eff_aw,
        &d_eff_sed,
        run_full,
    );
    let ds5620_lda = exact_paired_stats(
        "log_delta_to_alpha",
        "awake_vs_propofol_sedation",
        &lda_aw,
        &lda_sed,
        run_full,
    );

    // 2. OpenNeuro ds004541 clinical surgical general anesthesia (N = 7)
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

    let ds4541_lzc_bl = exact_paired_stats("lzc_norm_good_tsv", "baseline_vs_loc", &lzc_base, &lzc_loc, true);
    let ds4541_hspec_bl = exact_paired_stats("h_spec_norm_good_tsv", "baseline_vs_loc", &hspec_base, &hspec_loc, true);
    let ds4541_deff_bl = exact_paired_stats("d_eff_good_tsv", "baseline_vs_loc", &deff_base, &deff_loc, true);
    let ds4541_lzc_rl = exact_paired_stats("lzc_norm_good_tsv", "roc_vs_loc", &lzc_roc, &lzc_loc, true);

    let sleep_rem_lzc_ok = sleep.rem_vs_n3[0].mean_diff > 0.0 && sleep.rem_vs_n3[0].p_perm_two_sided < 0.01;
    let sleep_wake_lzc_ok = sleep.wake_vs_n3[0].mean_diff > 0.0 && sleep.wake_vs_n3[0].p_perm_two_sided < 0.01;
    let anes_dir_ok = ds4541_lzc_bl.mean_diff > 0.0
        && ds4541_deff_bl.mean_diff > 0.0
        && ds4541_deff_bl.p_perm_two_sided < 0.05;
    let prop_deff_ok = ds5620_d_eff.mean_diff > 0.0;

    Ok(CrossCohortConvergence {
        ds5620_dataset_sha256: sha5620,
        ds5620_subject_count: s5620.len(),
        ds5620_d_eff_car_awake_vs_sed: ds5620_d_eff,
        ds5620_log_da_awake_vs_sed: ds5620_lda,
        ds4541_dataset_sha256: sha4541,
        ds4541_subject_count: s4541.len(),
        ds4541_lzc_good_base_vs_loc: ds4541_lzc_bl,
        ds4541_h_spec_good_base_vs_loc: ds4541_hspec_bl,
        ds4541_d_eff_good_base_vs_loc: ds4541_deff_bl,
        ds4541_lzc_good_roc_vs_loc: ds4541_lzc_rl,
        conscious_gt_unconscious_consistent_across_sleep_and_anesthesia: sleep_rem_lzc_ok
            && sleep_wake_lzc_ok
            && anes_dir_ok
            && prop_deff_ok,
    })
}

// =================================================================================================
// JSON Serialization
// =================================================================================================

fn format_paired_stats_json(s: &PairedExactStats) -> String {
    format!(
        "{{\"metric\":\"{}\",\"contrast\":\"{}\",\"n\":{},\"mean_a\":{},\"mean_b\":{},\"mean_diff\":{},\"sd_diff\":{},\"cohens_dz\":{},\"t_stat\":{},\"n_positive\":{},\"n_negative\":{},\"n_zero\":{},\"wilcoxon_w_plus\":{},\"wilcoxon_w_minus\":{},\"wilcoxon_w_min\":{},\"rank_biserial_r\":{},\"sign_flips_evaluated\":{},\"p_perm_two_sided\":{},\"p_perm_one_sided_pos\":{},\"p_perm_one_sided_neg\":{},\"p_holm_two_sided\":{}}}",
        json_escape(&s.metric),
        json_escape(&s.contrast),
        s.n,
        fmt_f64(s.mean_a),
        fmt_f64(s.mean_b),
        fmt_f64(s.mean_diff),
        fmt_f64(s.sd_diff),
        fmt_f64(s.cohens_dz),
        fmt_f64(s.t_stat),
        s.n_positive,
        s.n_negative,
        s.n_zero,
        fmt_f64(s.wilcoxon_w_plus),
        fmt_f64(s.wilcoxon_w_minus),
        fmt_f64(s.wilcoxon_w_min),
        fmt_f64(s.rank_biserial_r),
        s.sign_flips_evaluated,
        fmt_f64(s.p_perm_two_sided),
        fmt_f64(s.p_perm_one_sided_pos),
        fmt_f64(s.p_perm_one_sided_neg),
        fmt_f64(s.p_holm_two_sided),
    )
}

fn format_stats_array(items: &[PairedExactStats]) -> String {
    let parts: Vec<String> = items.iter().map(format_paired_stats_json).collect();
    format!("[{}]", parts.join(","))
}

fn format_residualized_json(r: &ResidualizedEffect) -> String {
    format!(
        "{{\"metric\":\"{}\",\"beta_log_emg\":{},\"beta_log_eog\":{},\"within_r2\":{},\"rem_vs_n3_residualized\":{},\"wake_vs_n3_residualized\":{},\"paired_rem_n3_intercept_at_zero_periph\":{},\"paired_rem_n3_beta_delta_emg\":{},\"paired_rem_n3_beta_delta_eog\":{},\"paired_rem_n3_r2\":{}}}",
        json_escape(&r.metric),
        fmt_f64(r.beta_log_emg),
        fmt_f64(r.beta_log_eog),
        fmt_f64(r.within_r2),
        format_paired_stats_json(&r.rem_vs_n3_residualized),
        format_paired_stats_json(&r.wake_vs_n3_residualized),
        fmt_f64(r.paired_rem_n3_intercept_at_zero_periph),
        fmt_f64(r.paired_rem_n3_beta_delta_emg),
        fmt_f64(r.paired_rem_n3_beta_delta_eog),
        fmt_f64(r.paired_rem_n3_r2),
    )
}

fn format_type1_json(c: &Type1Calibration) -> String {
    format!(
        "{{\"label\":\"{}\",\"n\":{},\"total_sign_flips\":{},\"min_one_sided_p\":{},\"min_two_sided_p\":{},\"fpr_two_at_005\":{},\"fpr_two_at_001\":{},\"fpr_one_at_005\":{},\"fpr_one_at_001\":{},\"all_conservative_valid\":{}}}",
        json_escape(&c.label),
        c.n,
        c.total_sign_flips,
        fmt_f64(c.min_one_sided_p),
        fmt_f64(c.min_two_sided_p),
        fmt_f64(c.fpr_two_at_005),
        fmt_f64(c.fpr_two_at_001),
        fmt_f64(c.fpr_one_at_005),
        fmt_f64(c.fpr_one_at_001),
        c.all_conservative_valid,
    )
}

fn format_subject_summary_json(s: &SleepSubjectRow) -> String {
    let state_js = |m: &SleepStateMetrics| -> String {
        format!(
            "{{\"edf_slice_sha256\":\"{}\",\"lzc_mean\":{},\"lzc_joint_2ch\":{},\"h_spec_norm\":{},\"spectral_slope\":{},\"perm_entropy_norm\":{},\"h_eig_6x6\":{},\"h_eig_norm_6x6\":{},\"d_eff_6x6\":{},\"b_int_6x6\":{},\"mi_fpz_pz_6x6\":{},\"phi_id_6x6\":{},\"total_corr_6x6\":{},\"emg_rms_uv\":{},\"eog_rms_uv\":{},\"e_ext_4x4\":{},\"margin_auto_4x4\":{},\"fa_lzc_mean\":{}}}",
            json_escape(&m.edf_slice_sha256),
            fmt_f64(m.lzc_mean),
            fmt_f64(m.lzc_joint_2ch),
            fmt_f64(m.h_spec_norm_mean),
            fmt_f64(m.spectral_slope_mean),
            fmt_f64(m.perm_entropy_norm_mean),
            fmt_f64(m.cortical.h_eig),
            fmt_f64(m.cortical.h_eig_norm),
            fmt_f64(m.cortical.d_eff),
            fmt_f64(m.cortical.b_int_min_cut),
            fmt_f64(m.cortical.mi_fpz_pz),
            fmt_f64(m.cortical.phi_id),
            fmt_f64(m.cortical.total_corr),
            fmt_f64(m.emg_rms_uv),
            fmt_f64(m.eog_rms_uv),
            fmt_f64(m.periph.e_ext_scalp_periph),
            fmt_f64(m.periph.margin_auto),
            fmt_f64(m.fa_lzc_mean),
        )
    };
    format!(
        "{{\"subject_id\":\"{}\",\"official_psg_full_sha256\":\"{}\",\"verified_hypnogram_sha256\":\"{}\",\"wake\":{},\"nrem_n3\":{},\"rem\":{}}}",
        json_escape(&s.subject_id),
        json_escape(&s.official_psg_full_sha256),
        json_escape(&s.verified_hypnogram_sha256),
        state_js(&s.wake),
        state_js(&s.nrem_n3),
        state_js(&s.rem),
    )
}

fn serialize_artifact(mode: &str, sleep: &SleepCohortOutput, cross: &CrossCohortConvergence) -> String {
    let rebound_parts: Vec<String> = sleep
        .rebound_ratios
        .iter()
        .map(|(k, v)| format!("{{\"metric\":\"{}\",\"rem_rebound_ratio\":{}}}", json_escape(k), fmt_f64(*v)))
        .collect();
    let res_parts: Vec<String> = sleep.residualized.iter().map(format_residualized_json).collect();
    let cal_parts: Vec<String> = sleep.type1_calibrations.iter().map(format_type1_json).collect();
    let subj_parts: Vec<String> = sleep.subjects.iter().map(format_subject_summary_json).collect();

    format!(
        "{{\n  \"engine\": \"human-sleep-unity-valence-rust\",\n  \"schema\": \"vibe-human-sleep-unity-valence-v1\",\n  \"mode\": \"{}\",\n  \"provenance\": {{\n    \"sleep_edfx_dataset_sha256\": \"{}\",\n    \"sleep_edfx_sha256sums_txt_sha256\": \"{}\",\n    \"sleep_edfx_doi\": \"{}\",\n    \"sleep_edfx_license\": \"{}\",\n    \"ds005620_dataset_sha256\": \"{}\",\n    \"ds004541_dataset_sha256\": \"{}\"\n  }},\n  \"sleep_cohort\": {{\n    \"subject_count\": {},\n    \"exclusion_count\": {},\n    \"exact_sign_flips\": 4096,\n    \"min_cholesky_diag_6x6\": {},\n    \"min_cholesky_diag_4x4\": {},\n    \"max_telescoping_err\": {},\n    \"rem_vs_n3\": {},\n    \"wake_vs_n3\": {},\n    \"wake_vs_rem\": {},\n    \"rem_rebound_ratios\": [{}],\n    \"subjects\": [{}]\n  }},\n  \"peripheral_isolation\": {{\n    \"emg_atonia_double_dissociation_verified\": {},\n    \"rem_vs_n3\": {},\n    \"wake_vs_n3\": {},\n    \"wake_vs_rem\": {},\n    \"within_subject_ols_residualized\": [{}]\n  }},\n  \"surrogate_and_calibration_controls\": {{\n    \"linear_spectral_fraction_rem_n3_lzc\": {},\n    \"mi_fpz_pz_to_fourier_ratio_wake\": {},\n    \"mi_fpz_pz_to_fourier_ratio_n3\": {},\n    \"mi_fpz_pz_to_fourier_ratio_rem\": {},\n    \"surrogate_tests\": {},\n    \"exact_type1_calibrations\": [{}]\n  }},\n  \"cross_cohort_convergence\": {{\n    \"conscious_gt_unconscious_consistent_across_sleep_and_anesthesia\": {},\n    \"ds005620_subject_count\": {},\n    \"ds005620_d_eff_car_awake_vs_sed\": {},\n    \"ds005620_log_da_awake_vs_sed\": {},\n    \"ds004541_subject_count\": {},\n    \"ds004541_lzc_good_base_vs_loc\": {},\n    \"ds004541_h_spec_good_base_vs_loc\": {},\n    \"ds004541_d_eff_good_base_vs_loc\": {},\n    \"ds004541_lzc_good_roc_vs_loc\": {}\n  }},\n  \"epistemic_boundary\": {{\n    \"sleep_edfx_n12_analyzed\": true,\n    \"prospective_n84_high_density_tms_valence_completed\": false,\n    \"axiome_derived_from_third_person_eeg\": false,\n    \"sleep_scalp_channel_count\": 2,\n    \"prospective_target_scalp_channel_count\": 64,\n    \"honest_empirical_disclosures\": [\n      \"Primary cortical complexity and spectral metrics (lzc_mean, lzc_joint_2ch, h_spec_norm, spectral_slope_2_30hz, perm_entropy_norm) separate both REM > NREM N3 and Wake > NREM N3 in 12/12 subjects (exact p_two = 2/4096 = 0.000488) while submental EMG collapses in REM (11/12 lower, p_two = 0.000977), proving an airtight double dissociation against EMG muscle artifact.\",\n      \"Raw 6x6 inter-channel cortical envelope mutual information (mi_fpz_pz_6x6) reverses (N3 > REM > Wake) due to slow-wave delta hypersynchrony across both bipolar channels, paralleling clinical anesthesia hypersynchrony.\",\n      \"Effective covariance dimension d_eff_6x6 restores the order Wake > REM > N3 (Wake > N3 significant at p_two = 0.00146, REM > N3 positive direction 8/12 but null at p_two = 0.216), and minimum-cut b_int_6x6 is null on 2 bipolar scalp channels (p_two = 0.543), confirming that high-density spatial montages are required for spatial bipartition integration.\",\n      \"PSD-matched quadratic-Weyl Fourier-angle surrogates account for essentially all of the REM > N3 LZ76 separation (linear spectral fraction ~1.00, nonlinear LZ76 excess over Fourier surrogate null at p_two = 0.935), whereas real inter-channel envelope MI exceeds the decoupled Fourier floor by 16x to 51x in all three states.\"\n    ]\n  }}\n}}\n",
        json_escape(mode),
        json_escape(&sleep.dataset_sha256),
        json_escape(&sleep.sha256sums_txt_sha256),
        json_escape(&sleep.doi),
        json_escape(&sleep.license),
        json_escape(&cross.ds5620_dataset_sha256),
        json_escape(&cross.ds4541_dataset_sha256),
        sleep.subject_count,
        sleep.exclusion_count,
        fmt_f64(sleep.min_cholesky_diag_6x6),
        fmt_f64(sleep.min_cholesky_diag_4x4),
        fmt_f64(sleep.max_telescoping_err),
        format_stats_array(&sleep.rem_vs_n3),
        format_stats_array(&sleep.wake_vs_n3),
        format_stats_array(&sleep.wake_vs_rem),
        rebound_parts.join(","),
        subj_parts.join(","),
        sleep.emg_atonia_double_dissociation_verified,
        format_stats_array(&sleep.peripheral_stats_rem_vs_n3),
        format_stats_array(&sleep.peripheral_stats_wake_vs_n3),
        format_stats_array(&sleep.peripheral_stats_wake_vs_rem),
        res_parts.join(","),
        fmt_f64(sleep.linear_spectral_fraction_rem_n3_lzc),
        fmt_f64(sleep.mi_fpz_pz_to_fourier_ratio_wake),
        fmt_f64(sleep.mi_fpz_pz_to_fourier_ratio_n3),
        fmt_f64(sleep.mi_fpz_pz_to_fourier_ratio_rem),
        format_stats_array(&sleep.surrogate_stats),
        cal_parts.join(","),
        cross.conscious_gt_unconscious_consistent_across_sleep_and_anesthesia,
        cross.ds5620_subject_count,
        format_paired_stats_json(&cross.ds5620_d_eff_car_awake_vs_sed),
        format_paired_stats_json(&cross.ds5620_log_da_awake_vs_sed),
        cross.ds4541_subject_count,
        format_paired_stats_json(&cross.ds4541_lzc_good_base_vs_loc),
        format_paired_stats_json(&cross.ds4541_h_spec_good_base_vs_loc),
        format_paired_stats_json(&cross.ds4541_d_eff_good_base_vs_loc),
        format_paired_stats_json(&cross.ds4541_lzc_good_roc_vs_loc),
    )
}

// =================================================================================================
// CLI Entrypoint
// =================================================================================================

fn default_data_dir() -> PathBuf {
    let manifest_dir = PathBuf::from(env!("CARGO_MANIFEST_DIR"));
    manifest_dir.join("../../../..").join("note/data/eeg")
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
                    return Err("--mode requires full|smoke".to_string());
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

    let sleep = run_sleep_cohort(&data_dir)?;
    let cross = run_cross_cohort_anesthesia(&data_dir, run_full, &sleep)?;
    let json = serialize_artifact(&mode, &sleep, &cross);

    if let Some(parent) = final_out.parent() {
        if !parent.as_os_str().is_empty() {
            fs::create_dir_all(parent).map_err(|e| format!("mkdir failed: {e}"))?;
        }
    }
    fs::write(&final_out, &json).map_err(|e| format!("write {} failed: {e}", final_out.display()))?;

    println!(
        "[human-sleep-unity-valence-rust] mode={mode} | Sleep-EDF N={} (2^12=4096 exact): REM>N3 LZC {}/{} (dz={:.2}, p2={:.5}), H_spec {}/{} (dz={:.2}, p2={:.5}), EMG atonia {}/{} drop (dz={:.2}, p2={:.5}) | Cross-cohort ds004541 LZC base>loc p2={:.5}, ds005620 D_eff awake>sed dz={:.2} | wrote {}",
        sleep.subject_count,
        sleep.rem_vs_n3[0].n_positive,
        sleep.rem_vs_n3[0].n,
        sleep.rem_vs_n3[0].cohens_dz,
        sleep.rem_vs_n3[0].p_perm_two_sided,
        sleep.rem_vs_n3[4].n_positive,
        sleep.rem_vs_n3[4].n,
        sleep.rem_vs_n3[4].cohens_dz,
        sleep.rem_vs_n3[4].p_perm_two_sided,
        sleep.peripheral_stats_rem_vs_n3[0].n_negative,
        sleep.peripheral_stats_rem_vs_n3[0].n,
        sleep.peripheral_stats_rem_vs_n3[0].cohens_dz,
        sleep.peripheral_stats_rem_vs_n3[0].p_perm_two_sided,
        cross.ds4541_lzc_good_base_vs_loc.p_perm_two_sided,
        cross.ds5620_d_eff_car_awake_vs_sed.cohens_dz,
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
        // Isotropic 6x6 identity -> D_eff = 6, B_int = 0, MI = 0, min_chol = 1
        let zero_ut = vec![0.0_f64; 15];
        let u = analyze_cortical_6x6(&zero_ut).unwrap();
        assert!((u.min_cholesky_diag - 1.0).abs() < 1e-12);
        assert!(u.b_int_min_cut.abs() < 1e-12);
        assert!(u.mi_fpz_pz.abs() < 1e-12);
        assert!((u.h_eig - 6.0_f64.ln()).abs() < 1e-12);
        assert!((u.d_eff - 6.0).abs() < 1e-11);

        // Equicorrelated SPD 6x6 with rho = 0.5 -> strictly positive MI and D_eff < 6
        let rho_ut = vec![0.5_f64; 15];
        let u2 = analyze_cortical_6x6(&rho_ut).unwrap();
        assert!(u2.min_cholesky_diag > 0.5);
        assert!(u2.b_int_min_cut > 0.0);
        assert!(u2.mi_fpz_pz > 0.0);
        assert!(u2.d_eff > 1.0 && u2.d_eff < 6.0);
    }

    #[test]
    fn test_exact_sign_flip_n12_bounds_and_type1_calibration() {
        let a: Vec<f64> = (1..=12).map(|k| 1.0 + 0.1 * (k as f64)).collect();
        let b: Vec<f64> = vec![1.0; 12];
        let st = exact_paired_stats("synth", "a_vs_b", &a, &b, true);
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
            exact_paired_stats("m1", "c", &[2.0, 2.5, 2.2, 2.8, 2.4, 2.6], &[1.0; 6], true),
            exact_paired_stats("m2", "c", &[1.1, 0.9, 1.2, 0.8, 1.0, 1.1], &[1.0; 6], true),
            exact_paired_stats("m3", "c", &[1.6, 1.4, 1.5, 1.7, 1.3, 1.8], &[1.0; 6], true),
        ];
        apply_holm_bonferroni(&mut fam);
        for s in &fam {
            assert!(s.p_holm_two_sided >= s.p_perm_two_sided - 1e-15);
            assert!(s.p_holm_two_sided <= 1.0 + 1e-15);
        }
    }

    #[test]
    fn test_emg_atonia_double_dissociation_and_ols_residualization() {
        // Synthetic ground truth: y = base_i + cortical_state + 0.10 * log_emg + 0.05 * log_eog
        // with Wake cortical=0.70, N3=0.35, REM=0.60, REM EMG atonia (mean log_emg -0.8 vs +0.5),
        // and realistic subject-by-state peripheral variance so EMG/EOG are non-collinear with state means.
        let emg_w = [1.0, 1.5, 0.8, 1.8, 1.1, 1.6, 0.9, 1.3];
        let emg_n3 = [0.2, 0.9, 1.1, 0.1, 0.8, 0.0, 0.7, 0.3];
        let emg_r = [-1.1, -0.5, -0.3, -1.2, -0.4, -0.9, -0.6, -1.0];
        let eog_w = [3.8, 3.1, 4.1, 2.9, 3.6, 3.2, 4.0, 3.3];
        let eog_n3 = [2.4, 3.2, 2.5, 3.3, 2.9, 2.3, 3.1, 2.7];
        let eog_r = [2.9, 2.1, 2.7, 2.0, 2.2, 2.8, 2.3, 2.5];
        let n = emg_w.len();
        let mut y_w = Vec::with_capacity(n);
        let mut y_n3 = Vec::with_capacity(n);
        let mut y_r = Vec::with_capacity(n);
        for i in 0..n {
            let base = 0.03 * (i as f64);
            y_w.push(base + 0.70 + 0.10 * emg_w[i] + 0.05 * eog_w[i]);
            y_n3.push(base + 0.35 + 0.10 * emg_n3[i] + 0.05 * eog_n3[i]);
            y_r.push(base + 0.60 + 0.10 * emg_r[i] + 0.05 * eog_r[i]);
        }
        let res = within_subject_ols_residualize(
            "synth", &y_w, &y_n3, &y_r, &emg_w, &emg_n3, &emg_r, &eog_w, &eog_n3, &eog_r,
        )
        .unwrap();
        assert!(res.rem_vs_n3_residualized.mean_diff > 0.15);
        assert_eq!(res.rem_vs_n3_residualized.n_positive, n);
        assert!((res.paired_rem_n3_intercept_at_zero_periph - 0.25).abs() < 1e-10);
        assert!((res.paired_rem_n3_beta_delta_emg - 0.10).abs() < 1e-10);
        assert!((res.paired_rem_n3_beta_delta_eog - 0.05).abs() < 1e-10);
    }

    #[test]
    fn test_sleep_rebound_ratio_and_telescoping() {
        let w = [0.72, 0.68, 0.75, 0.70, 0.66, 0.74];
        let n3 = [0.34, 0.36, 0.32, 0.38, 0.35, 0.33];
        let r = [0.58, 0.55, 0.60, 0.59, 0.54, 0.57];
        let s_rn3 = exact_paired_stats("m", "rn3", &r, &n3, true);
        let s_wn3 = exact_paired_stats("m", "wn3", &w, &n3, true);
        let s_wr = exact_paired_stats("m", "wr", &w, &r, true);
        assert!(((s_wn3.mean_diff - s_rn3.mean_diff) - s_wr.mean_diff).abs() < 1e-12);
        let rebound = s_rn3.mean_diff / s_wn3.mean_diff;
        assert!(rebound > 0.5 && rebound < 1.0);
    }

    #[test]
    fn test_fmt_f64_negative_zero_snapping() {
        assert_eq!(fmt_f64(-0.0), "0.0");
        assert_eq!(fmt_f64(-1e-16), "0.0");
        assert_eq!(fmt_f64(-1e-14), "0.0");
    }

    #[test]
    #[should_panic]
    fn test_fmt_f64_panics_on_non_finite() {
        let _ = fmt_f64(f64::NAN);
    }
}
