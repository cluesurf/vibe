#![forbid(unsafe_code)]
#![deny(warnings)]

use std::collections::BTreeMap;
use std::fs;
use std::path::{Path, PathBuf};

const PIN_DS005620_SHA256: &str =
    "5403b93462c79359bac7f324c1d10bd421bf1638d852fbb958f14861f0e22111";
const PIN_DS004541_SHA256: &str =
    "3823b598a7b34e9a83e40c52891c1ffe5bc4fa9118887a03dedf69bff9eb142e";
const PIN_SLEEP_EDFX_SHA256: &str =
    "d8dc64283d93cba3f04ddbfc2c3e7d726e50479e021829c7c99f33425f54358f";

// ============================================================================
// 1. PURE STD SHA-256 (FIPS 180-4)
// ============================================================================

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

fn sha256_hex(bytes: &[u8]) -> String {
    let mut h: [u32; 8] = [
        0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab,
        0x5be0cd19,
    ];
    let bit_len = (bytes.len() as u64) * 8;
    let mut padded = Vec::with_capacity(bytes.len() + 72);
    padded.extend_from_slice(bytes);
    padded.push(0x80);
    while (padded.len() % 64) != 56 {
        padded.push(0);
    }
    padded.extend_from_slice(&bit_len.to_be_bytes());

    let mut w = [0u32; 64];
    for chunk in padded.chunks_exact(64) {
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
        let [mut a, mut b, mut c, mut d, mut e, mut f, mut g, mut hh] = h;
        for i in 0..64 {
            let s1 = e.rotate_right(6) ^ e.rotate_right(11) ^ e.rotate_right(25);
            let ch = (e & f) ^ ((!e) & g);
            let temp1 = hh
                .wrapping_add(s1)
                .wrapping_add(ch)
                .wrapping_add(SHA256_K[i])
                .wrapping_add(w[i]);
            let s0 = a.rotate_right(2) ^ a.rotate_right(13) ^ a.rotate_right(22);
            let maj = (a & b) ^ (a & c) ^ (b & c);
            let temp2 = s0.wrapping_add(maj);

            hh = g;
            g = f;
            f = e;
            e = d.wrapping_add(temp1);
            d = c;
            c = b;
            b = a;
            a = temp1.wrapping_add(temp2);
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
    for word in h {
        out.push_str(&format!("{:08x}", word));
    }
    out
}

// ============================================================================
// 2. PURE STD DETERMINISTIC JSON PARSER (BTreeMap ONLY)
// ============================================================================

#[derive(Debug, Clone)]
enum JsonVal {
    Null,
    Bool(bool),
    Num(f64),
    Str(String),
    Arr(Vec<JsonVal>),
    Obj(BTreeMap<String, JsonVal>),
}

impl JsonVal {
    fn as_obj(&self) -> &BTreeMap<String, JsonVal> {
        match self {
            JsonVal::Obj(m) => m,
            _ => panic!("Expected JSON object"),
        }
    }
    fn as_arr(&self) -> &[JsonVal] {
        match self {
            JsonVal::Arr(a) => a,
            _ => panic!("Expected JSON array"),
        }
    }
    fn as_str(&self) -> &str {
        match self {
            JsonVal::Str(s) => s,
            _ => panic!("Expected JSON string"),
        }
    }
    fn as_f64(&self) -> f64 {
        match self {
            JsonVal::Num(x) => *x,
            _ => panic!("Expected JSON number"),
        }
    }
    fn as_bool(&self) -> bool {
        match self {
            JsonVal::Bool(b) => *b,
            _ => panic!("Expected JSON bool"),
        }
    }
    fn get(&self, key: &str) -> &JsonVal {
        self.as_obj()
            .get(key)
            .unwrap_or_else(|| panic!("Missing JSON key: {}", key))
    }
    fn get_f64_vec(&self, key: &str) -> Vec<f64> {
        self.get(key).as_arr().iter().map(|v| v.as_f64()).collect()
    }
    fn get_usize_vec(&self, key: &str) -> Vec<usize> {
        self.get(key)
            .as_arr()
            .iter()
            .map(|v| v.as_f64().round() as usize)
            .collect()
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
        while self.pos < self.bytes.len() {
            match self.bytes[self.pos] {
                b' ' | b'\n' | b'\r' | b'\t' => self.pos += 1,
                _ => break,
            }
        }
    }

    fn peek(&self) -> Option<u8> {
        self.bytes.get(self.pos).copied()
    }

    fn parse_value(&mut self) -> JsonVal {
        self.skip_ws();
        match self.peek().expect("Unexpected EOF in JSON") {
            b'{' => self.parse_obj(),
            b'[' => self.parse_arr(),
            b'"' => JsonVal::Str(self.parse_str()),
            b't' => {
                assert_eq!(&self.bytes[self.pos..self.pos + 4], b"true");
                self.pos += 4;
                JsonVal::Bool(true)
            }
            b'f' => {
                assert_eq!(&self.bytes[self.pos..self.pos + 5], b"false");
                self.pos += 5;
                JsonVal::Bool(false)
            }
            b'n' => {
                assert_eq!(&self.bytes[self.pos..self.pos + 4], b"null");
                self.pos += 4;
                JsonVal::Null
            }
            _ => JsonVal::Num(self.parse_num()),
        }
    }

    fn parse_str(&mut self) -> String {
        assert_eq!(self.bytes[self.pos], b'"');
        self.pos += 1;
        let mut out = String::new();
        while self.pos < self.bytes.len() {
            let b = self.bytes[self.pos];
            self.pos += 1;
            if b == b'"' {
                return out;
            }
            if b == b'\\' {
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
                        let hex = std::str::from_utf8(&self.bytes[self.pos..self.pos + 4])
                            .expect("Invalid unicode escape");
                        let code = u32::from_str_radix(hex, 16).expect("Invalid hex");
                        self.pos += 4;
                        out.push(char::from_u32(code).unwrap_or('\u{FFFD}'));
                    }
                    other => panic!("Unsupported escape \\{}", other as char),
                }
            } else {
                out.push(b as char);
            }
        }
        panic!("Unterminated JSON string");
    }

    fn parse_num(&mut self) -> f64 {
        let start = self.pos;
        while self.pos < self.bytes.len() {
            match self.bytes[self.pos] {
                b'-' | b'+' | b'.' | b'e' | b'E' | b'0'..=b'9' => self.pos += 1,
                _ => break,
            }
        }
        let s = std::str::from_utf8(&self.bytes[start..self.pos]).expect("Invalid UTF-8 number");
        s.parse::<f64>()
            .unwrap_or_else(|_| panic!("Invalid JSON number: {}", s))
    }

    fn parse_arr(&mut self) -> JsonVal {
        assert_eq!(self.bytes[self.pos], b'[');
        self.pos += 1;
        let mut items = Vec::new();
        self.skip_ws();
        if self.peek() == Some(b']') {
            self.pos += 1;
            return JsonVal::Arr(items);
        }
        loop {
            items.push(self.parse_value());
            self.skip_ws();
            match self.peek() {
                Some(b',') => self.pos += 1,
                Some(b']') => {
                    self.pos += 1;
                    return JsonVal::Arr(items);
                }
                other => panic!("Unexpected token in JSON array: {:?}", other),
            }
        }
    }

    fn parse_obj(&mut self) -> JsonVal {
        assert_eq!(self.bytes[self.pos], b'{');
        self.pos += 1;
        let mut map = BTreeMap::new();
        self.skip_ws();
        if self.peek() == Some(b'}') {
            self.pos += 1;
            return JsonVal::Obj(map);
        }
        loop {
            self.skip_ws();
            let key = self.parse_str();
            self.skip_ws();
            assert_eq!(self.bytes[self.pos], b':');
            self.pos += 1;
            let val = self.parse_value();
            map.insert(key, val);
            self.skip_ws();
            match self.peek() {
                Some(b',') => self.pos += 1,
                Some(b'}') => {
                    self.pos += 1;
                    return JsonVal::Obj(map);
                }
                other => panic!("Unexpected token in JSON object: {:?}", other),
            }
        }
    }
}

fn parse_json(src: &str) -> JsonVal {
    let mut p = JsonParser::new(src);
    p.parse_value()
}

// ============================================================================
// 3. DETERMINISTIC SPLITMIX64 RNG & CORE GAUSSIAN INFORMATION ESTIMATORS
// ============================================================================

const GOLDEN64: u64 = 0x9e3779b97f4a7c15;
const STREAM_OFFSET64: u64 = 0x517cc1b727220a95;
const MIX_MUL1: u64 = 0xbf58476d1ce4e5b9;
const MIX_MUL2: u64 = 0x94d049bb133111eb;

fn splitmix64_mix(mut z: u64) -> u64 {
    z = (z ^ (z >> 30)).wrapping_mul(MIX_MUL1);
    z = (z ^ (z >> 27)).wrapping_mul(MIX_MUL2);
    z ^ (z >> 31)
}

#[derive(Clone, Debug)]
struct DetRng {
    state: u64,
}

impl DetRng {
    fn from_stream(base_seed: u64, stream_id: u64) -> Self {
        let inner = splitmix64_mix(
            stream_id
                .wrapping_add(1)
                .wrapping_mul(GOLDEN64)
                .wrapping_add(STREAM_OFFSET64),
        );
        Self {
            state: splitmix64_mix(base_seed ^ inner),
        }
    }

    fn next_u64(&mut self) -> u64 {
        self.state = self.state.wrapping_add(GOLDEN64);
        splitmix64_mix(self.state)
    }
}

fn ut_to_corr_matrix(ut: &[f64], n: usize) -> Vec<f64> {
    assert_eq!(ut.len(), n * (n - 1) / 2, "Upper triangle length mismatch");
    let mut mat = vec![0.0; n * n];
    for i in 0..n {
        mat[i * n + i] = 1.0;
    }
    let mut k = 0;
    for i in 0..n {
        for j in (i + 1)..n {
            let v = ut[k];
            k += 1;
            mat[i * n + j] = v;
            mat[j * n + i] = v;
        }
    }
    mat
}

fn corr_and_var_to_cov_matrix(ut: &[f64], vars: &[f64], n: usize) -> Vec<f64> {
    assert_eq!(vars.len(), n);
    let corr = ut_to_corr_matrix(ut, n);
    let mut cov = vec![0.0; n * n];
    for i in 0..n {
        let si = vars[i].sqrt();
        for j in 0..n {
            cov[i * n + j] = corr[i * n + j] * si * vars[j].sqrt();
        }
    }
    cov
}

fn cholesky_lower(mat: &[f64], n: usize) -> Option<(Vec<f64>, f64)> {
    let mut l = vec![0.0; n * n];
    let mut min_diag = f64::INFINITY;
    for i in 0..n {
        for j in 0..=i {
            let mut s = mat[i * n + j];
            for k in 0..j {
                s -= l[i * n + k] * l[j * n + k];
            }
            if i == j {
                if s <= 1e-15 {
                    return None;
                }
                let d = s.sqrt();
                if d < min_diag {
                    min_diag = d;
                }
                l[i * n + i] = d;
            } else {
                l[i * n + j] = s / l[j * n + j];
            }
        }
    }
    Some((l, min_diag))
}

fn submatrix(cov: &[f64], p: usize, idx: &[usize]) -> Vec<f64> {
    let m = idx.len();
    let mut out = vec![0.0; m * m];
    for i in 0..m {
        for j in 0..m {
            out[i * m + j] = cov[idx[i] * p + idx[j]];
        }
    }
    out
}

fn log_det_pd(cov: &[f64], p: usize, idx: &[usize]) -> f64 {
    let m = idx.len();
    if m == 0 {
        return 0.0;
    }
    let mut l = vec![0.0; m * m];
    let mut sum = 0.0;
    for i in 0..m {
        let ri = idx[i] * p;
        for j in 0..=i {
            let mut s = cov[ri + idx[j]];
            for k in 0..j {
                s -= l[i * m + k] * l[j * m + k];
            }
            if i == j {
                assert!(s > 1e-15, "Covariance submatrix must be strictly PD (s={})", s);
                let d = s.sqrt();
                l[i * m + i] = d;
                sum += d.ln();
            } else {
                l[i * m + j] = s / l[j * m + j];
            }
        }
    }
    2.0 * sum
}

fn invert_spd(mat: &[f64], n: usize) -> Vec<f64> {
    let (l, _) = cholesky_lower(mat, n).expect("SPD matrix required");
    let mut y = vec![0.0; n * n];
    for col in 0..n {
        for i in 0..n {
            let mut s = if i == col { 1.0 } else { 0.0 };
            for k in 0..i {
                s -= l[i * n + k] * y[k * n + col];
            }
            y[i * n + col] = s / l[i * n + i];
        }
    }
    let mut inv = vec![0.0; n * n];
    for col in 0..n {
        for i in (0..n).rev() {
            let mut s = y[i * n + col];
            for k in (i + 1)..n {
                s -= l[k * n + i] * inv[k * n + col];
            }
            inv[i * n + col] = s / l[i * n + i];
        }
    }
    inv
}

fn gaussian_mi(cov: &[f64], p: usize, a: &[usize], b: &[usize]) -> f64 {
    if a.is_empty() || b.is_empty() {
        return 0.0;
    }
    let mut ab = Vec::with_capacity(a.len() + b.len());
    ab.extend_from_slice(a);
    ab.extend_from_slice(b);
    0.5 * (log_det_pd(cov, p, a) + log_det_pd(cov, p, b) - log_det_pd(cov, p, &ab))
}

fn gaussian_cmi(cov: &[f64], p: usize, x: &[usize], z: &[usize], y: &[usize]) -> f64 {
    let mut xy = Vec::with_capacity(x.len() + y.len());
    xy.extend_from_slice(x);
    xy.extend_from_slice(y);
    let mut yz = Vec::with_capacity(y.len() + z.len());
    yz.extend_from_slice(y);
    yz.extend_from_slice(z);
    let mut xyz = Vec::with_capacity(xy.len() + z.len());
    xyz.extend_from_slice(&xy);
    xyz.extend_from_slice(z);
    0.5 * (log_det_pd(cov, p, &xy) + log_det_pd(cov, p, &yz)
        - log_det_pd(cov, p, y)
        - log_det_pd(cov, p, &xyz))
}

fn exact_min_bipartition_mi(cov: &[f64], p: usize, region: &[usize]) -> f64 {
    let m = region.len();
    if m < 2 {
        return 0.0;
    }
    let ld_full = log_det_pd(cov, p, region);
    let total_masks = 1usize << (m - 1);
    let mut best = f64::INFINITY;
    let mut part_p = Vec::with_capacity(m);
    let mut part_q = Vec::with_capacity(m);
    for mask in 1..total_masks {
        part_p.clear();
        part_q.clear();
        for (bit, &ch) in region.iter().enumerate() {
            if (mask & (1usize << bit)) != 0 {
                part_p.push(ch);
            } else {
                part_q.push(ch);
            }
        }
        let mi = 0.5 * (log_det_pd(cov, p, &part_p) + log_det_pd(cov, p, &part_q) - ld_full);
        if mi < best {
            best = mi;
        }
    }
    best
}

fn graded_unity(b_int: f64, e_ext: f64) -> f64 {
    if b_int <= 0.0 {
        return 0.0;
    }
    let raw = (b_int - e_ext) / b_int;
    if raw <= 0.0 {
        0.0
    } else if raw >= 1.0 {
        1.0
    } else {
        raw
    }
}

fn gaussian_wiener_petz_fidelity(
    cov: &[f64],
    p: usize,
    internal: &[usize],
    blanket: &[usize],
    env: &[usize],
) -> (f64, f64, f64) {
    let schur = |i_idx: &[usize], c_idx: &[usize]| -> Vec<f64> {
        let ni = i_idx.len();
        let nc = c_idx.len();
        let sii = submatrix(cov, p, i_idx);
        if nc == 0 {
            return sii;
        }
        let scc_inv = invert_spd(&submatrix(cov, p, c_idx), nc);
        let mut sic = vec![0.0; ni * nc];
        for r in 0..ni {
            for c in 0..nc {
                sic[r * nc + c] = cov[i_idx[r] * p + c_idx[c]];
            }
        }
        let mut tmp = vec![0.0; ni * nc];
        for r in 0..ni {
            for c in 0..nc {
                let mut s = 0.0;
                for k in 0..nc {
                    s += sic[r * nc + k] * scc_inv[k * nc + c];
                }
                tmp[r * nc + c] = s;
            }
        }
        let mut out = sii;
        for r in 0..ni {
            for c in 0..ni {
                let mut s = 0.0;
                for k in 0..nc {
                    s += tmp[r * nc + k] * sic[c * nc + k];
                }
                out[r * ni + c] -= s;
            }
        }
        out
    };
    let mut be = Vec::with_capacity(blanket.len() + env.len());
    be.extend_from_slice(blanket);
    be.extend_from_slice(env);
    let s_ib = schur(internal, blanket);
    let s_ibe = schur(internal, &be);
    let ni = internal.len();
    let idx_i: Vec<usize> = (0..ni).collect();
    let ld_ib = log_det_pd(&s_ib, ni, &idx_i);
    let ld_ibe = log_det_pd(&s_ibe, ni, &idx_i);
    let cmi = 0.5 * (ld_ib - ld_ibe);
    let mut avg = vec![0.0; ni * ni];
    for k in 0..(ni * ni) {
        avg[k] = 0.5 * (s_ib[k] + s_ibe[k]);
    }
    let ld_avg = log_det_pd(&avg, ni, &idx_i);
    let f_root = (0.25 * ld_ib + 0.25 * ld_ibe - 0.5 * ld_avg).exp();
    let petz_bound = (-0.5 * cmi).exp();
    (cmi, f_root, petz_bound)
}

fn count_crossing_overlaps(masks: &[usize]) -> usize {
    let mut crossings = 0usize;
    for i in 0..masks.len() {
        let a = masks[i];
        for &b in &masks[(i + 1)..] {
            if (a & b) != 0 && (a & !b) != 0 && (b & !a) != 0 {
                crossings += 1;
            }
        }
    }
    crossings
}

fn laminar_subset_audit(
    cov: &[f64],
    p: usize,
    core: &[usize],
    outer_env: &[usize],
    nopen_threshold: f64,
) -> (usize, usize, usize, usize) {
    let m = core.len();
    let total = 1usize << m;
    let mut auto_masks = Vec::new();
    let mut nopen_masks = Vec::new();
    let mut reg = Vec::with_capacity(m);
    let mut comp = Vec::with_capacity(m + outer_env.len());
    for mask in 1..total {
        if (mask.count_ones() as usize) < 2 {
            continue;
        }
        reg.clear();
        comp.clear();
        for (bit, &ch) in core.iter().enumerate() {
            if (mask & (1usize << bit)) != 0 {
                reg.push(ch);
            } else {
                comp.push(ch);
            }
        }
        comp.extend_from_slice(outer_env);
        let bi = exact_min_bipartition_mi(cov, p, &reg);
        let ee = if comp.is_empty() {
            0.0
        } else {
            gaussian_mi(cov, p, &reg, &comp)
        };
        if bi > ee + 1e-12 {
            auto_masks.push(mask);
        }
        if bi > nopen_threshold {
            nopen_masks.push(mask);
        }
    }
    (
        auto_masks.len(),
        count_crossing_overlaps(&auto_masks),
        nopen_masks.len(),
        count_crossing_overlaps(&nopen_masks),
    )
}

// ============================================================================
// 4. EXACT STATISTICAL TESTS: WILCOXON SIGNED-RANK & PAGE'S L (k = 3)
// ============================================================================

fn erfc_approx(x: f64) -> f64 {
    let ax = x.abs();
    let t = 1.0 / (1.0 + 0.5 * ax);
    let poly = t
        * (-ax * ax - 1.26551223
            + t * (1.00002368
                + t * (0.37409196
                    + t * (0.09678418
                        + t * (-0.18628806
                            + t * (0.27886807
                                + t * (-1.13520398
                                    + t * (1.48851587
                                        + t * (-0.82215223 + t * 0.17087277)))))))))
            .exp();
    if x >= 0.0 {
        poly
    } else {
        2.0 - poly
    }
}

#[derive(Clone, Debug)]
struct WilcoxonResult {
    n_nonzero: usize,
    w_plus: f64,
    w_minus: f64,
    null_mean: f64,
    null_std: f64,
    z_score: f64,
    p_exact_greater: f64,
    p_exact_less: f64,
    p_exact_two_sided: f64,
}

fn wilcoxon_signed_rank(diffs: &[f64]) -> WilcoxonResult {
    let mut nz: Vec<(f64, i32)> = diffs
        .iter()
        .copied()
        .filter(|d| d.abs() > 1e-15)
        .map(|d| (d.abs(), if d > 0.0 { 1 } else { -1 }))
        .collect();
    nz.sort_by(|a, b| a.0.total_cmp(&b.0));
    let n = nz.len();
    if n == 0 {
        return WilcoxonResult {
            n_nonzero: 0,
            w_plus: 0.0,
            w_minus: 0.0,
            null_mean: 0.0,
            null_std: 0.0,
            z_score: 0.0,
            p_exact_greater: 1.0,
            p_exact_less: 1.0,
            p_exact_two_sided: 1.0,
        };
    }
    let mut w_plus = 0.0;
    let mut w_minus = 0.0;
    let mut i = 0;
    while i < n {
        let mut j = i;
        while j + 1 < n && (nz[j + 1].0 - nz[i].0).abs() <= 1e-15 {
            j += 1;
        }
        let avg_rank = 0.5 * ((i + 1) as f64 + (j + 1) as f64);
        for item in &nz[i..=j] {
            if item.1 > 0 {
                w_plus += avg_rank;
            } else {
                w_minus += avg_rank;
            }
        }
        i = j + 1;
    }
    let nf = n as f64;
    let null_mean = nf * (nf + 1.0) / 4.0;
    let null_var = nf * (nf + 1.0) * (2.0 * nf + 1.0) / 24.0;
    let null_std = null_var.sqrt();
    let z_score = if null_std > 0.0 {
        (w_plus - null_mean) / null_std
    } else {
        0.0
    };
    let max_w = n * (n + 1) / 2;
    let mut dp = vec![0.0f64; max_w + 1];
    dp[0] = 1.0;
    for r in 1..=n {
        let mut next = dp.clone();
        for s in 0..=(max_w - r) {
            next[s + r] += dp[s];
        }
        dp = next;
    }
    let total = 2.0f64.powi(n as i32);
    let ge_start = (w_plus - 1e-12).ceil().max(0.0) as usize;
    let mut tail_ge = 0.0;
    for &v in &dp[ge_start.min(max_w + 1)..] {
        tail_ge += v;
    }
    let le_end = (w_plus + 1e-12).floor().max(0.0) as usize;
    let mut tail_le = 0.0;
    for &v in &dp[..=le_end.min(max_w)] {
        tail_le += v;
    }
    let p_exact_greater = tail_ge / total;
    let p_exact_less = tail_le / total;
    let p_exact_two_sided = (2.0 * p_exact_greater.min(p_exact_less)).min(1.0);
    WilcoxonResult {
        n_nonzero: n,
        w_plus,
        w_minus,
        null_mean,
        null_std,
        z_score,
        p_exact_greater,
        p_exact_less,
        p_exact_two_sided,
    }
}

#[derive(Clone, Debug)]
struct PageLResult {
    n_subjects: usize,
    n_tied_subjects: usize,
    l_stat: f64,
    null_mean: f64,
    null_var: f64,
    null_std: f64,
    z_score: f64,
    p_exact_greater: f64,
    p_exact_less: f64,
    p_norm_greater: f64,
}

fn page_l_k3(rows: &[[f64; 3]]) -> PageLResult {
    let n = rows.len();
    let max_sum_2 = 28 * n;
    let mut dp = vec![0.0f64; max_sum_2 + 1];
    dp[0] = 1.0;

    let mut obs_sum_2: usize = 0;
    let mut n_tied_subjects: usize = 0;
    let mut null_var: f64 = 0.0;

    let untied_steps: [(usize, f64); 4] = [(20, 1.0), (22, 2.0), (26, 2.0), (28, 1.0)];
    let tie2_steps: [(usize, f64); 3] = [(21, 1.0), (24, 1.0), (27, 1.0)];
    let tie3_steps: [(usize, f64); 1] = [(24, 1.0)];

    for row in rows {
        let mut r2 = [0usize; 3];
        for j in 0..3 {
            let mut less = 0usize;
            let mut eq = 0usize;
            for m in 0..3 {
                if row[m] < row[j] - 1e-15 {
                    less += 1;
                } else if (row[m] - row[j]).abs() <= 1e-15 {
                    eq += 1;
                }
            }
            r2[j] = 2 * less + eq + 1;
        }
        debug_assert_eq!(r2[0] + r2[1] + r2[2], 12);
        obs_sum_2 += r2[0] + 2 * r2[1] + 3 * r2[2];

        let steps: &[(usize, f64)] = if r2[0] == r2[1] && r2[1] == r2[2] {
            n_tied_subjects += 1;
            &tie3_steps
        } else if r2[0] == r2[1] || r2[1] == r2[2] || r2[0] == r2[2] {
            n_tied_subjects += 1;
            null_var += 1.5;
            &tie2_steps
        } else {
            null_var += 2.0;
            &untied_steps
        };

        let mut next = vec![0.0f64; max_sum_2 + 1];
        for s in 0..=max_sum_2 {
            let cur = dp[s];
            if cur == 0.0 {
                continue;
            }
            for &(delta2, mult) in steps {
                next[s + delta2] += cur * mult;
            }
        }
        dp = next;
    }

    let nf = n as f64;
    let l_stat = 0.5 * (obs_sum_2 as f64);
    let null_mean = 12.0 * nf;
    let null_std = null_var.sqrt();
    let z_score = if null_std > 0.0 {
        (l_stat - null_mean) / null_std
    } else {
        0.0
    };

    let total: f64 = dp.iter().sum();
    let tail_ge: f64 = dp[obs_sum_2.min(max_sum_2 + 1)..].iter().sum();
    let tail_le: f64 = dp[..=obs_sum_2.min(max_sum_2)].iter().sum();
    let p_norm_greater = 0.5 * erfc_approx(z_score / std::f64::consts::SQRT_2);
    PageLResult {
        n_subjects: n,
        n_tied_subjects,
        l_stat,
        null_mean,
        null_var,
        null_std,
        z_score,
        p_exact_greater: tail_ge / total,
        p_exact_less: tail_le / total,
        p_norm_greater,
    }
}

fn fisher_yates_perm(p: usize, rng: &mut DetRng) -> Vec<usize> {
    let mut perm: Vec<usize> = (0..p).collect();
    for i in (1..p).rev() {
        let j = (rng.next_u64() % ((i + 1) as u64)) as usize;
        perm.swap(i, j);
    }
    perm
}

fn permute_matrix(mat: &[f64], p: usize, perm: &[usize]) -> Vec<f64> {
    let mut out = vec![0.0; p * p];
    for i in 0..p {
        for j in 0..p {
            out[i * p + j] = mat[perm[i] * p + perm[j]];
        }
    }
    out
}

fn mean_slice(xs: &[f64]) -> f64 {
    xs.iter().sum::<f64>() / (xs.len() as f64)
}

fn std_slice(xs: &[f64]) -> f64 {
    let m = mean_slice(xs);
    let var = xs.iter().map(|&x| (x - m) * (x - m)).sum::<f64>() / (xs.len() as f64);
    var.sqrt()
}

fn p95_slice(xs: &[f64]) -> f64 {
    let mut v = xs.to_vec();
    v.sort_by(|a, b| a.total_cmp(b));
    let idx = ((0.95 * ((v.len() - 1) as f64)).floor() as usize).min(v.len() - 1);
    v[idx]
}

// ============================================================================
// 5. COHORT AUDITS (ds005620, ds004541, sleep-edfx)
// ============================================================================

#[derive(Clone, Debug)]
struct Ds5620StateMetrics {
    min_cholesky_diag: f64,
    min_cmi_ssa: f64,
    b_int_12: f64,
    e_ext_12: f64,
    raw_margin_12: f64,
    u_whole_12: f64,
    i_left_right: f64,
    wiener_cmi: f64,
    wiener_f_root: f64,
    petz_exp_bound: f64,
    laminar_core_auto_count: usize,
    laminar_core_crossings: usize,
    laminar_core_nopen_crossings: usize,
    corr_vs_cov_max_diff: f64,
}

#[derive(Clone, Debug)]
struct Ds5620SubjectRow {
    subject_id: String,
    has_emg: bool,
    channel_count: usize,
    awake: Ds5620StateMetrics,
    propofol: Ds5620StateMetrics,
}

#[derive(Clone, Debug)]
struct Ds5620ShuffleSummary {
    n_shuffles: usize,
    obs_group_mean_i_lr: f64,
    shuf_mean_i_lr: f64,
    shuf_p95_i_lr: f64,
    p_value_i_lr_ge: f64,
    obs_group_mean_e_ext: f64,
    shuf_mean_e_ext: f64,
    p_value_e_ext_le: f64,
    obs_group_mean_margin_8ch: f64,
    shuf_mean_margin_8ch: f64,
    p_value_margin_8ch_ge: f64,
    obs_meanmat_12ch_b_int: f64,
    shuf_meanmat_12ch_b_int_mean: f64,
    obs_meanmat_12ch_margin: f64,
    shuf_meanmat_12ch_margin_mean: f64,
}

#[derive(Clone, Debug)]
struct Ds5620MontageAudit {
    montage: String,
    subjects: Vec<Ds5620SubjectRow>,
    mean_awake_b_int: f64,
    mean_propofol_b_int: f64,
    drop_count_b_int: usize,
    mean_awake_e_ext: f64,
    mean_propofol_e_ext: f64,
    mean_awake_margin: f64,
    mean_propofol_margin: f64,
    drop_count_margin: usize,
    mean_awake_u_whole: f64,
    mean_propofol_u_whole: f64,
    positive_u_awake_count: usize,
    positive_u_propofol_count: usize,
    mean_awake_i_lr: f64,
    mean_propofol_i_lr: f64,
    drop_count_i_lr: usize,
    mean_awake_wiener_f_root: f64,
    mean_propofol_wiener_f_root: f64,
    wilcoxon_b_int: WilcoxonResult,
    wilcoxon_e_ext: WilcoxonResult,
    wilcoxon_margin: WilcoxonResult,
    wilcoxon_i_lr: WilcoxonResult,
    shuffles: Ds5620ShuffleSummary,
}

fn audit_ds005620_state(
    corr_ut: &[f64],
    vars: &[f64],
    p: usize,
) -> Ds5620StateMetrics {
    let mat = ut_to_corr_matrix(corr_ut, p);
    let cov = corr_and_var_to_cov_matrix(corr_ut, vars, p);
    let (_, min_cholesky_diag) = cholesky_lower(&mat, p).expect("ds005620 matrix must be PD");
    let scalp: [usize; 12] = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];
    let left: [usize; 6] = [0, 1, 2, 3, 4, 5];
    let right: [usize; 6] = [6, 7, 8, 9, 10, 11];
    let env: Vec<usize> = if p == 15 { vec![12, 13, 14] } else { vec![12, 13] };
    let triples: [(&[usize], &[usize], &[usize]); 4] = [
        (&[0, 1], &[6, 7], &[2, 3]),
        (&[1, 2], &[12, 13], &[0, 3]),
        (&[0, 1, 2], &[9, 10, 11], &[3, 4, 5]),
        (&[0, 6], &[12, 13], &[1, 2, 7, 8]),
    ];
    let mut min_cmi_ssa = f64::INFINITY;
    for (x, z, y) in triples {
        let v = gaussian_cmi(&mat, p, x, z, y);
        if v < min_cmi_ssa {
            min_cmi_ssa = v;
        }
    }
    let b_int_12 = exact_min_bipartition_mi(&mat, p, &scalp);
    let e_ext_12 = gaussian_mi(&mat, p, &scalp, &env);
    let raw_margin_12 = b_int_12 - e_ext_12;
    let u_whole_12 = graded_unity(b_int_12, e_ext_12);
    let i_left_right = gaussian_mi(&mat, p, &left, &right);
    let (wiener_cmi, wiener_f_root, petz_exp_bound) = gaussian_wiener_petz_fidelity(
        &mat,
        p,
        &[2, 3, 8, 9],
        &[0, 1, 4, 5, 6, 7, 10, 11],
        &env,
    );
    let core8: [usize; 8] = [0, 2, 4, 5, 6, 8, 10, 11];
    let mut outer = vec![1, 3, 7, 9];
    outer.extend_from_slice(&env);
    let (laminar_core_auto_count, laminar_core_crossings, _, laminar_core_nopen_crossings) =
        laminar_subset_audit(&mat, p, &core8, &outer, 0.15);

    let e_ext_cov = gaussian_mi(&cov, p, &scalp, &env);
    let i_lr_cov = gaussian_mi(&cov, p, &left, &right);
    let corr_vs_cov_max_diff = (e_ext_12 - e_ext_cov)
        .abs()
        .max((i_left_right - i_lr_cov).abs());

    Ds5620StateMetrics {
        min_cholesky_diag,
        min_cmi_ssa,
        b_int_12,
        e_ext_12,
        raw_margin_12,
        u_whole_12,
        i_left_right,
        wiener_cmi,
        wiener_f_root,
        petz_exp_bound,
        laminar_core_auto_count,
        laminar_core_crossings,
        laminar_core_nopen_crossings,
        corr_vs_cov_max_diff,
    }
}

fn audit_ds005620_montage(
    root: &JsonVal,
    montage_label: &str,
    ut_key: &str,
    var_key: &str,
    n_shuffles: usize,
    shuffle_seed: u64,
) -> Ds5620MontageAudit {
    let subs = root.get("subjects").as_arr();
    let mut rows = Vec::with_capacity(subs.len());
    let mut awake_mats: Vec<(Vec<f64>, usize)> = Vec::with_capacity(subs.len());
    let mut mean_mat_14 = vec![0.0; 14 * 14];

    for sub in subs {
        let subject_id = sub.get("subject_id").as_str().to_string();
        let has_emg = sub.get("has_emg").as_bool();
        let aw = sub.get("awake_ec");
        let pr = sub.get("propofol_sedation");
        let p = aw.get("channel_count").as_f64().round() as usize;
        let aw_ut = aw.get_f64_vec(ut_key);
        let aw_var = aw.get_f64_vec(var_key);
        let pr_ut = pr.get_f64_vec(ut_key);
        let pr_var = pr.get_f64_vec(var_key);

        let mat_aw = ut_to_corr_matrix(&aw_ut, p);
        for i in 0..14 {
            for j in 0..14 {
                mean_mat_14[i * 14 + j] += mat_aw[i * p + j];
            }
        }
        awake_mats.push((mat_aw, p));

        let awake = audit_ds005620_state(&aw_ut, &aw_var, p);
        let propofol = audit_ds005620_state(&pr_ut, &pr_var, p);
        rows.push(Ds5620SubjectRow {
            subject_id,
            has_emg,
            channel_count: p,
            awake,
            propofol,
        });
    }
    let n = rows.len() as f64;
    for v in &mut mean_mat_14 {
        *v /= n;
    }

    let aw_b: Vec<f64> = rows.iter().map(|r| r.awake.b_int_12).collect();
    let pr_b: Vec<f64> = rows.iter().map(|r| r.propofol.b_int_12).collect();
    let aw_e: Vec<f64> = rows.iter().map(|r| r.awake.e_ext_12).collect();
    let pr_e: Vec<f64> = rows.iter().map(|r| r.propofol.e_ext_12).collect();
    let aw_m: Vec<f64> = rows.iter().map(|r| r.awake.raw_margin_12).collect();
    let pr_m: Vec<f64> = rows.iter().map(|r| r.propofol.raw_margin_12).collect();
    let aw_u: Vec<f64> = rows.iter().map(|r| r.awake.u_whole_12).collect();
    let pr_u: Vec<f64> = rows.iter().map(|r| r.propofol.u_whole_12).collect();
    let aw_lr: Vec<f64> = rows.iter().map(|r| r.awake.i_left_right).collect();
    let pr_lr: Vec<f64> = rows.iter().map(|r| r.propofol.i_left_right).collect();
    let aw_f: Vec<f64> = rows.iter().map(|r| r.awake.wiener_f_root).collect();
    let pr_f: Vec<f64> = rows.iter().map(|r| r.propofol.wiener_f_root).collect();

    let diff_b: Vec<f64> = rows.iter().map(|r| r.awake.b_int_12 - r.propofol.b_int_12).collect();
    let diff_e: Vec<f64> = rows.iter().map(|r| r.awake.e_ext_12 - r.propofol.e_ext_12).collect();
    let diff_m: Vec<f64> = rows
        .iter()
        .map(|r| r.awake.raw_margin_12 - r.propofol.raw_margin_12)
        .collect();
    let diff_lr: Vec<f64> = rows
        .iter()
        .map(|r| r.awake.i_left_right - r.propofol.i_left_right)
        .collect();

    // 100 deterministic Fisher-Yates channel-label shuffles on awake_ec
    let scalp12: [usize; 12] = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];
    let left6: [usize; 6] = [0, 1, 2, 3, 4, 5];
    let right6: [usize; 6] = [6, 7, 8, 9, 10, 11];
    let core8: [usize; 8] = [0, 2, 4, 5, 6, 8, 10, 11];

    let mut obs_m8_sum = 0.0;
    for (mat, p) in &awake_mats {
        let env: Vec<usize> = if *p == 15 { vec![12, 13, 14] } else { vec![12, 13] };
        let b8 = exact_min_bipartition_mi(mat, *p, &core8);
        let e8 = gaussian_mi(mat, *p, &core8, &env);
        obs_m8_sum += b8 - e8;
    }
    let obs_group_mean_margin_8ch = obs_m8_sum / n;
    let obs_group_mean_i_lr = mean_slice(&aw_lr);
    let obs_group_mean_e_ext = mean_slice(&aw_e);

    let obs_meanmat_12ch_b_int = exact_min_bipartition_mi(&mean_mat_14, 14, &scalp12);
    let obs_meanmat_12ch_e_ext = gaussian_mi(&mean_mat_14, 14, &scalp12, &[12, 13]);
    let obs_meanmat_12ch_margin = obs_meanmat_12ch_b_int - obs_meanmat_12ch_e_ext;

    let mut shuf_i_lr_means = Vec::with_capacity(n_shuffles);
    let mut shuf_e_ext_means = Vec::with_capacity(n_shuffles);
    let mut shuf_m8_means = Vec::with_capacity(n_shuffles);
    let mut shuf_mm_b = Vec::with_capacity(n_shuffles);
    let mut shuf_mm_m = Vec::with_capacity(n_shuffles);

    for s in 0..n_shuffles {
        let mut rng = DetRng::from_stream(shuffle_seed, s as u64);
        let mut sum_lr = 0.0;
        let mut sum_e = 0.0;
        let mut sum_m8 = 0.0;
        for (mat, p) in &awake_mats {
            let perm = fisher_yates_perm(*p, &mut rng);
            let pm = permute_matrix(mat, *p, &perm);
            let env: Vec<usize> = if *p == 15 { vec![12, 13, 14] } else { vec![12, 13] };
            sum_lr += gaussian_mi(&pm, *p, &left6, &right6);
            sum_e += gaussian_mi(&pm, *p, &scalp12, &env);
            let b8 = exact_min_bipartition_mi(&pm, *p, &core8);
            let e8 = gaussian_mi(&pm, *p, &core8, &env);
            sum_m8 += b8 - e8;
        }
        shuf_i_lr_means.push(sum_lr / n);
        shuf_e_ext_means.push(sum_e / n);
        shuf_m8_means.push(sum_m8 / n);

        let perm14 = fisher_yates_perm(14, &mut rng);
        let pm14 = permute_matrix(&mean_mat_14, 14, &perm14);
        let b12 = exact_min_bipartition_mi(&pm14, 14, &scalp12);
        let e12 = gaussian_mi(&pm14, 14, &scalp12, &[12, 13]);
        shuf_mm_b.push(b12);
        shuf_mm_m.push(b12 - e12);
    }

    let ge_lr = shuf_i_lr_means
        .iter()
        .filter(|&&v| v >= obs_group_mean_i_lr - 1e-12)
        .count();
    let le_e = shuf_e_ext_means
        .iter()
        .filter(|&&v| v <= obs_group_mean_e_ext + 1e-12)
        .count();
    let ge_m8 = shuf_m8_means
        .iter()
        .filter(|&&v| v >= obs_group_mean_margin_8ch - 1e-12)
        .count();

    Ds5620MontageAudit {
        montage: montage_label.to_string(),
        drop_count_b_int: rows.iter().filter(|r| r.propofol.b_int_12 < r.awake.b_int_12).count(),
        drop_count_margin: rows
            .iter()
            .filter(|r| r.propofol.raw_margin_12 < r.awake.raw_margin_12)
            .count(),
        drop_count_i_lr: rows
            .iter()
            .filter(|r| r.propofol.i_left_right < r.awake.i_left_right)
            .count(),
        positive_u_awake_count: rows.iter().filter(|r| r.awake.u_whole_12 > 0.0).count(),
        positive_u_propofol_count: rows.iter().filter(|r| r.propofol.u_whole_12 > 0.0).count(),
        mean_awake_b_int: mean_slice(&aw_b),
        mean_propofol_b_int: mean_slice(&pr_b),
        mean_awake_e_ext: mean_slice(&aw_e),
        mean_propofol_e_ext: mean_slice(&pr_e),
        mean_awake_margin: mean_slice(&aw_m),
        mean_propofol_margin: mean_slice(&pr_m),
        mean_awake_u_whole: mean_slice(&aw_u),
        mean_propofol_u_whole: mean_slice(&pr_u),
        mean_awake_i_lr: mean_slice(&aw_lr),
        mean_propofol_i_lr: mean_slice(&pr_lr),
        mean_awake_wiener_f_root: mean_slice(&aw_f),
        mean_propofol_wiener_f_root: mean_slice(&pr_f),
        wilcoxon_b_int: wilcoxon_signed_rank(&diff_b),
        wilcoxon_e_ext: wilcoxon_signed_rank(&diff_e),
        wilcoxon_margin: wilcoxon_signed_rank(&diff_m),
        wilcoxon_i_lr: wilcoxon_signed_rank(&diff_lr),
        shuffles: Ds5620ShuffleSummary {
            n_shuffles,
            obs_group_mean_i_lr,
            shuf_mean_i_lr: mean_slice(&shuf_i_lr_means),
            shuf_p95_i_lr: p95_slice(&shuf_i_lr_means),
            p_value_i_lr_ge: (1 + ge_lr) as f64 / (n_shuffles + 1) as f64,
            obs_group_mean_e_ext,
            shuf_mean_e_ext: mean_slice(&shuf_e_ext_means),
            p_value_e_ext_le: (1 + le_e) as f64 / (n_shuffles + 1) as f64,
            obs_group_mean_margin_8ch,
            shuf_mean_margin_8ch: mean_slice(&shuf_m8_means),
            p_value_margin_8ch_ge: (1 + ge_m8) as f64 / (n_shuffles + 1) as f64,
            obs_meanmat_12ch_b_int,
            shuf_meanmat_12ch_b_int_mean: mean_slice(&shuf_mm_b),
            obs_meanmat_12ch_margin,
            shuf_meanmat_12ch_margin_mean: mean_slice(&shuf_mm_m),
        },
        subjects: rows,
    }
}

#[derive(Clone, Debug)]
struct Ds4541StateMetrics {
    min_cholesky_diag: f64,
    min_cmi_ssa: f64,
    b_int_12: f64,
    i_left_right: f64,
    cmi_lr_given_mid: f64,
    wiener_f_root: f64,
    petz_exp_bound: f64,
    laminar_core_auto_count: usize,
    laminar_core_crossings: usize,
    laminar_core_nopen_crossings: usize,
}

#[derive(Clone, Debug)]
struct Ds4541SubjectRow {
    subject_id: String,
    baseline: Ds4541StateMetrics,
    loc: Ds4541StateMetrics,
    roc: Ds4541StateMetrics,
}

#[derive(Clone, Debug)]
struct Ds4541ShuffleSummary {
    n_shuffles: usize,
    obs_group_mean_i_lr: f64,
    shuf_mean_i_lr: f64,
    shuf_p95_i_lr: f64,
    p_value_i_lr_ge: f64,
    obs_group_mean_b_int_8ch: f64,
    shuf_mean_b_int_8ch: f64,
    obs_meanmat_i_lr: f64,
    shuf_meanmat_i_lr_mean: f64,
    shuf_meanmat_i_lr_std: f64,
    obs_meanmat_core8_b_int: f64,
    shuf_meanmat_core8_b_int_mean: f64,
    shuf_meanmat_core8_b_int_std: f64,
    obs_meanmat_core8_e_ext: f64,
    shuf_meanmat_core8_e_ext_mean: f64,
    obs_meanmat_core8_margin: f64,
    shuf_meanmat_core8_margin_mean: f64,
    shuf_meanmat_core8_margin_std: f64,
}

#[derive(Clone, Debug)]
struct Ds4541MontageAudit {
    montage: String,
    subjects: Vec<Ds4541SubjectRow>,
    mean_baseline_b_int: f64,
    mean_loc_b_int: f64,
    mean_roc_b_int: f64,
    loc_lt_baseline_b_int_count: usize,
    mean_baseline_i_lr: f64,
    mean_loc_i_lr: f64,
    mean_roc_i_lr: f64,
    mean_baseline_cmi_lr_mid: f64,
    mean_loc_cmi_lr_mid: f64,
    mean_roc_cmi_lr_mid: f64,
    page_b_int: PageLResult,
    wilcoxon_b_int_base_minus_loc: WilcoxonResult,
    page_i_lr: PageLResult,
    page_cmi_lr_mid: PageLResult,
    shuffles: Ds4541ShuffleSummary,
}

#[derive(Clone, Debug)]
struct Ds4541GoodTsvSubject {
    subject_id: String,
    channel_count: usize,
    baseline_min_chol: f64,
    loc_min_chol: f64,
    roc_min_chol: f64,
    baseline_i_lr: f64,
    loc_i_lr: f64,
    roc_i_lr: f64,
    baseline_h_eig_norm: f64,
    loc_h_eig_norm: f64,
    roc_h_eig_norm: f64,
    baseline_lzc_norm: f64,
    loc_lzc_norm: f64,
    roc_lzc_norm: f64,
}

#[derive(Clone, Debug)]
struct Ds4541GoodTsvAudit {
    subjects: Vec<Ds4541GoodTsvSubject>,
    page_i_lr: PageLResult,
    page_h_eig_norm: PageLResult,
    page_lzc_norm: PageLResult,
    wilcoxon_h_eig_base_minus_loc: WilcoxonResult,
    wilcoxon_lzc_base_minus_loc: WilcoxonResult,
}

fn audit_ds004541_state(corr_ut: &[f64]) -> Ds4541StateMetrics {
    let p = 12;
    let mat = ut_to_corr_matrix(corr_ut, p);
    let (_, min_cholesky_diag) = cholesky_lower(&mat, p).expect("ds004541 matrix must be PD");
    let scalp: [usize; 12] = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];
    let left: [usize; 5] = [0, 1, 2, 3, 4];
    let mid: [usize; 2] = [5, 6];
    let right: [usize; 5] = [7, 8, 9, 10, 11];
    let triples: [(&[usize], &[usize], &[usize]); 3] = [
        (&[0, 1], &[7, 8], &[5, 6]),
        (&[2, 3], &[9, 10], &[4, 11]),
        (&[0, 2, 4], &[7, 9, 11], &[1, 3, 5, 6]),
    ];
    let mut min_cmi_ssa = f64::INFINITY;
    for (x, z, y) in triples {
        let v = gaussian_cmi(&mat, p, x, z, y);
        if v < min_cmi_ssa {
            min_cmi_ssa = v;
        }
    }
    let b_int_12 = exact_min_bipartition_mi(&mat, p, &scalp);
    let i_left_right = gaussian_mi(&mat, p, &left, &right);
    let (cmi_lr_given_mid, wiener_f_root, petz_exp_bound) =
        gaussian_wiener_petz_fidelity(&mat, p, &left, &mid, &right);
    let core8: [usize; 8] = [0, 1, 2, 3, 7, 8, 9, 10];
    let outer4: [usize; 4] = [4, 5, 6, 11];
    let (laminar_core_auto_count, laminar_core_crossings, _, laminar_core_nopen_crossings) =
        laminar_subset_audit(&mat, p, &core8, &outer4, 0.10);

    Ds4541StateMetrics {
        min_cholesky_diag,
        min_cmi_ssa,
        b_int_12,
        i_left_right,
        cmi_lr_given_mid,
        wiener_f_root,
        petz_exp_bound,
        laminar_core_auto_count,
        laminar_core_crossings,
        laminar_core_nopen_crossings,
    }
}

fn audit_ds004541_montage(
    root: &JsonVal,
    montage_label: &str,
    ut_key: &str,
    n_shuffles: usize,
    shuffle_seed: u64,
) -> Ds4541MontageAudit {
    let subs = root.get("subjects").as_arr();
    let mut rows = Vec::with_capacity(subs.len());
    let mut base_mats: Vec<Vec<f64>> = Vec::with_capacity(subs.len());
    let mut mean_mat_12 = vec![0.0; 12 * 12];

    for sub in subs {
        let subject_id = sub.get("subject_id").as_str().to_string();
        let b_ut = sub.get("baseline").get_f64_vec(ut_key);
        let l_ut = sub.get("loc").get_f64_vec(ut_key);
        let r_ut = sub.get("roc").get_f64_vec(ut_key);
        let mb = ut_to_corr_matrix(&b_ut, 12);
        for k in 0..144 {
            mean_mat_12[k] += mb[k];
        }
        base_mats.push(mb);
        rows.push(Ds4541SubjectRow {
            subject_id,
            baseline: audit_ds004541_state(&b_ut),
            loc: audit_ds004541_state(&l_ut),
            roc: audit_ds004541_state(&r_ut),
        });
    }
    let n = rows.len() as f64;
    for v in &mut mean_mat_12 {
        *v /= n;
    }

    let page_b_rows: Vec<[f64; 3]> = rows
        .iter()
        .map(|r| [r.loc.b_int_12, r.roc.b_int_12, r.baseline.b_int_12])
        .collect();
    let page_lr_rows: Vec<[f64; 3]> = rows
        .iter()
        .map(|r| [r.loc.i_left_right, r.roc.i_left_right, r.baseline.i_left_right])
        .collect();
    let page_cmi_rows: Vec<[f64; 3]> = rows
        .iter()
        .map(|r| {
            [
                r.loc.cmi_lr_given_mid,
                r.roc.cmi_lr_given_mid,
                r.baseline.cmi_lr_given_mid,
            ]
        })
        .collect();
    let diff_b_bl: Vec<f64> = rows
        .iter()
        .map(|r| r.baseline.b_int_12 - r.loc.b_int_12)
        .collect();

    let left5: [usize; 5] = [0, 1, 2, 3, 4];
    let right5: [usize; 5] = [7, 8, 9, 10, 11];
    let core8: [usize; 8] = [0, 1, 2, 3, 7, 8, 9, 10];
    let outer4: [usize; 4] = [4, 5, 6, 11];

    let obs_group_mean_i_lr = mean_slice(
        &rows
            .iter()
            .map(|r| r.baseline.i_left_right)
            .collect::<Vec<_>>(),
    );
    let obs_group_mean_b_int_8ch = mean_slice(
        &base_mats
            .iter()
            .map(|m| exact_min_bipartition_mi(m, 12, &core8))
            .collect::<Vec<_>>(),
    );
    let obs_meanmat_i_lr = gaussian_mi(&mean_mat_12, 12, &left5, &right5);
    let obs_meanmat_core8_b_int = exact_min_bipartition_mi(&mean_mat_12, 12, &core8);
    let obs_meanmat_core8_e_ext = gaussian_mi(&mean_mat_12, 12, &core8, &outer4);
    let obs_meanmat_core8_margin = obs_meanmat_core8_b_int - obs_meanmat_core8_e_ext;

    let mut shuf_lr = Vec::with_capacity(n_shuffles);
    let mut shuf_b8 = Vec::with_capacity(n_shuffles);
    let mut shuf_mm_i_lr = Vec::with_capacity(n_shuffles);
    let mut shuf_mm_b8 = Vec::with_capacity(n_shuffles);
    let mut shuf_mm_e8 = Vec::with_capacity(n_shuffles);
    let mut shuf_mm_m8 = Vec::with_capacity(n_shuffles);

    for s in 0..n_shuffles {
        let mut rng = DetRng::from_stream(shuffle_seed, s as u64);
        let mut sum_lr = 0.0;
        let mut sum_b8 = 0.0;
        for mat in &base_mats {
            let perm = fisher_yates_perm(12, &mut rng);
            let pm = permute_matrix(mat, 12, &perm);
            sum_lr += gaussian_mi(&pm, 12, &left5, &right5);
            sum_b8 += exact_min_bipartition_mi(&pm, 12, &core8);
        }
        shuf_lr.push(sum_lr / n);
        shuf_b8.push(sum_b8 / n);
        let perm_mm = fisher_yates_perm(12, &mut rng);
        let pm_mm = permute_matrix(&mean_mat_12, 12, &perm_mm);
        shuf_mm_i_lr.push(gaussian_mi(&pm_mm, 12, &left5, &right5));
        let b8_mm = exact_min_bipartition_mi(&pm_mm, 12, &core8);
        let e8_mm = gaussian_mi(&pm_mm, 12, &core8, &outer4);
        shuf_mm_b8.push(b8_mm);
        shuf_mm_e8.push(e8_mm);
        shuf_mm_m8.push(b8_mm - e8_mm);
    }
    let ge_lr = shuf_lr
        .iter()
        .filter(|&&v| v >= obs_group_mean_i_lr - 1e-12)
        .count();

    Ds4541MontageAudit {
        montage: montage_label.to_string(),
        mean_baseline_b_int: mean_slice(&rows.iter().map(|r| r.baseline.b_int_12).collect::<Vec<_>>()),
        mean_loc_b_int: mean_slice(&rows.iter().map(|r| r.loc.b_int_12).collect::<Vec<_>>()),
        mean_roc_b_int: mean_slice(&rows.iter().map(|r| r.roc.b_int_12).collect::<Vec<_>>()),
        loc_lt_baseline_b_int_count: rows
            .iter()
            .filter(|r| r.loc.b_int_12 < r.baseline.b_int_12)
            .count(),
        mean_baseline_i_lr: obs_group_mean_i_lr,
        mean_loc_i_lr: mean_slice(&rows.iter().map(|r| r.loc.i_left_right).collect::<Vec<_>>()),
        mean_roc_i_lr: mean_slice(&rows.iter().map(|r| r.roc.i_left_right).collect::<Vec<_>>()),
        mean_baseline_cmi_lr_mid: mean_slice(
            &rows
                .iter()
                .map(|r| r.baseline.cmi_lr_given_mid)
                .collect::<Vec<_>>(),
        ),
        mean_loc_cmi_lr_mid: mean_slice(
            &rows
                .iter()
                .map(|r| r.loc.cmi_lr_given_mid)
                .collect::<Vec<_>>(),
        ),
        mean_roc_cmi_lr_mid: mean_slice(
            &rows
                .iter()
                .map(|r| r.roc.cmi_lr_given_mid)
                .collect::<Vec<_>>(),
        ),
        page_b_int: page_l_k3(&page_b_rows),
        wilcoxon_b_int_base_minus_loc: wilcoxon_signed_rank(&diff_b_bl),
        page_i_lr: page_l_k3(&page_lr_rows),
        page_cmi_lr_mid: page_l_k3(&page_cmi_rows),
        shuffles: Ds4541ShuffleSummary {
            n_shuffles,
            obs_group_mean_i_lr,
            shuf_mean_i_lr: mean_slice(&shuf_lr),
            shuf_p95_i_lr: p95_slice(&shuf_lr),
            p_value_i_lr_ge: (1 + ge_lr) as f64 / (n_shuffles + 1) as f64,
            obs_group_mean_b_int_8ch,
            shuf_mean_b_int_8ch: mean_slice(&shuf_b8),
            obs_meanmat_i_lr,
            shuf_meanmat_i_lr_mean: mean_slice(&shuf_mm_i_lr),
            shuf_meanmat_i_lr_std: std_slice(&shuf_mm_i_lr),
            obs_meanmat_core8_b_int,
            shuf_meanmat_core8_b_int_mean: mean_slice(&shuf_mm_b8),
            shuf_meanmat_core8_b_int_std: std_slice(&shuf_mm_b8),
            obs_meanmat_core8_e_ext,
            shuf_meanmat_core8_e_ext_mean: mean_slice(&shuf_mm_e8),
            obs_meanmat_core8_margin,
            shuf_meanmat_core8_margin_mean: mean_slice(&shuf_mm_m8),
            shuf_meanmat_core8_margin_std: std_slice(&shuf_mm_m8),
        },
        subjects: rows,
    }
}

fn audit_ds004541_good_tsv(root: &JsonVal) -> Ds4541GoodTsvAudit {
    let subs = root.get("subjects").as_arr();
    let mut rows = Vec::with_capacity(subs.len());
    for sub in subs {
        let subject_id = sub.get("subject_id").as_str().to_string();
        let left = sub.get_usize_vec("good_tsv_left_indices");
        let right = sub.get_usize_vec("good_tsv_right_indices");
        let g_base = sub.get("baseline").get("good_tsv_primary");
        let g_loc = sub.get("loc").get("good_tsv_primary");
        let g_roc = sub.get("roc").get("good_tsv_primary");
        let k = g_base.get("channel_count").as_f64().round() as usize;

        let mb = ut_to_corr_matrix(&g_base.get_f64_vec("corr_ut"), k);
        let ml = ut_to_corr_matrix(&g_loc.get_f64_vec("corr_ut"), k);
        let mr = ut_to_corr_matrix(&g_roc.get_f64_vec("corr_ut"), k);

        let (_, baseline_min_chol) = cholesky_lower(&mb, k).expect("good_tsv base PD");
        let (_, loc_min_chol) = cholesky_lower(&ml, k).expect("good_tsv loc PD");
        let (_, roc_min_chol) = cholesky_lower(&mr, k).expect("good_tsv roc PD");

        rows.push(Ds4541GoodTsvSubject {
            subject_id,
            channel_count: k,
            baseline_min_chol,
            loc_min_chol,
            roc_min_chol,
            baseline_i_lr: gaussian_mi(&mb, k, &left, &right),
            loc_i_lr: gaussian_mi(&ml, k, &left, &right),
            roc_i_lr: gaussian_mi(&mr, k, &left, &right),
            baseline_h_eig_norm: g_base.get("h_eig_norm").as_f64(),
            loc_h_eig_norm: g_loc.get("h_eig_norm").as_f64(),
            roc_h_eig_norm: g_roc.get("h_eig_norm").as_f64(),
            baseline_lzc_norm: g_base.get("lzc_norm").as_f64(),
            loc_lzc_norm: g_loc.get("lzc_norm").as_f64(),
            roc_lzc_norm: g_roc.get("lzc_norm").as_f64(),
        });
    }
    let p_lr: Vec<[f64; 3]> = rows
        .iter()
        .map(|r| [r.loc_i_lr, r.roc_i_lr, r.baseline_i_lr])
        .collect();
    let p_he: Vec<[f64; 3]> = rows
        .iter()
        .map(|r| [r.loc_h_eig_norm, r.roc_h_eig_norm, r.baseline_h_eig_norm])
        .collect();
    let p_lzc: Vec<[f64; 3]> = rows
        .iter()
        .map(|r| [r.loc_lzc_norm, r.roc_lzc_norm, r.baseline_lzc_norm])
        .collect();
    let d_he: Vec<f64> = rows
        .iter()
        .map(|r| r.baseline_h_eig_norm - r.loc_h_eig_norm)
        .collect();
    let d_lzc: Vec<f64> = rows
        .iter()
        .map(|r| r.baseline_lzc_norm - r.loc_lzc_norm)
        .collect();
    Ds4541GoodTsvAudit {
        page_i_lr: page_l_k3(&p_lr),
        page_h_eig_norm: page_l_k3(&p_he),
        page_lzc_norm: page_l_k3(&p_lzc),
        wilcoxon_h_eig_base_minus_loc: wilcoxon_signed_rank(&d_he),
        wilcoxon_lzc_base_minus_loc: wilcoxon_signed_rank(&d_lzc),
        subjects: rows,
    }
}

#[derive(Clone, Debug)]
struct SleepStateMetrics {
    min_cholesky_diag_6x6: f64,
    min_cmi_ssa_6x6: f64,
    b_int_6x6: f64,
    i_fpz_pz_6x6: f64,
    wiener_cmi_6x6: f64,
    wiener_f_root_6x6: f64,
    petz_exp_bound_6x6: f64,
    laminar_6x6_auto_count: usize,
    laminar_6x6_crossings: usize,
    laminar_6x6_nopen_crossings: usize,
    surr_fourier_bint_6x6: f64,
    surr_time_rev_bint_6x6: f64,
    min_cholesky_diag_4x4: f64,
    b_int_4x4: f64,
    e_ext_4x4: f64,
    raw_margin_4x4: f64,
    u_whole_4x4: f64,
    wiener_cmi_4x4: f64,
    wiener_f_root_4x4: f64,
    petz_exp_bound_4x4: f64,
    lzc_mean: f64,
}

#[derive(Clone, Debug)]
struct SleepSubjectRow {
    subject_id: String,
    wake: SleepStateMetrics,
    nrem_n3: SleepStateMetrics,
    rem: SleepStateMetrics,
}

#[derive(Clone, Debug)]
struct SleepShuffleSummary {
    n_shuffles: usize,
    obs_wake_6x6_i_fpz_pz: f64,
    shuf_wake_6x6_i_fpz_pz_mean: f64,
    shuf_wake_6x6_i_fpz_pz_p95: f64,
    p_value_6x6_i_fpz_pz_ge: f64,
    obs_wake_4x4_u_whole: f64,
    shuf_wake_4x4_u_whole_mean: f64,
    obs_nrem_4x4_u_whole: f64,
    shuf_nrem_4x4_u_whole_mean: f64,
    p_value_nrem_4x4_u_whole_ge: f64,
}

#[derive(Clone, Debug)]
struct SleepCohortAudit {
    subjects: Vec<SleepSubjectRow>,
    mean_6x6_b_int_wake: f64,
    mean_6x6_b_int_nrem: f64,
    mean_6x6_b_int_rem: f64,
    mean_6x6_surr_fourier_wake: f64,
    mean_6x6_surr_time_rev_wake: f64,
    mean_6x6_surr_fourier_nrem: f64,
    mean_6x6_surr_fourier_rem: f64,
    page_6x6_b_int: PageLResult,
    wilcoxon_6x6_b_int_wake_minus_nrem: WilcoxonResult,
    wilcoxon_6x6_wake_vs_fourier: WilcoxonResult,
    wilcoxon_6x6_wake_vs_time_rev: WilcoxonResult,
    wilcoxon_6x6_nrem_vs_fourier: WilcoxonResult,
    wilcoxon_6x6_rem_vs_fourier: WilcoxonResult,
    page_6x6_i_fpz_pz: PageLResult,
    mean_4x4_b_int_wake: f64,
    mean_4x4_b_int_nrem: f64,
    mean_4x4_b_int_rem: f64,
    mean_4x4_e_ext_wake: f64,
    mean_4x4_e_ext_nrem: f64,
    mean_4x4_e_ext_rem: f64,
    mean_4x4_margin_wake: f64,
    mean_4x4_margin_nrem: f64,
    mean_4x4_margin_rem: f64,
    mean_4x4_u_whole_wake: f64,
    mean_4x4_u_whole_nrem: f64,
    mean_4x4_u_whole_rem: f64,
    page_4x4_b_int: PageLResult,
    page_4x4_margin: PageLResult,
    page_4x4_u_whole: PageLResult,
    wilcoxon_4x4_u_whole_wake_minus_nrem: WilcoxonResult,
    mean_lzc_wake: f64,
    mean_lzc_nrem: f64,
    mean_lzc_rem: f64,
    page_lzc_mean: PageLResult,
    shuffles: SleepShuffleSummary,
}

fn audit_sleep_state(st: &JsonVal) -> SleepStateMetrics {
    let ut6 = st.get_f64_vec("corr_6x6_ut");
    let ut4 = st.get_f64_vec("corr_4x4_periph_ut");
    let m6 = ut_to_corr_matrix(&ut6, 6);
    let m4 = ut_to_corr_matrix(&ut4, 4);
    let (_, min_cholesky_diag_6x6) = cholesky_lower(&m6, 6).expect("sleep 6x6 PD");
    let (_, min_cholesky_diag_4x4) = cholesky_lower(&m4, 4).expect("sleep 4x4 PD");

    let triples6: [(&[usize], &[usize], &[usize]); 3] = [
        (&[0], &[3], &[1, 2]),
        (&[0, 1], &[4, 5], &[2, 3]),
        (&[2], &[5], &[0, 3]),
    ];
    let mut min_cmi_ssa_6x6 = f64::INFINITY;
    for (x, z, y) in triples6 {
        let v = gaussian_cmi(&m6, 6, x, z, y);
        if v < min_cmi_ssa_6x6 {
            min_cmi_ssa_6x6 = v;
        }
    }
    let reg6: [usize; 6] = [0, 1, 2, 3, 4, 5];
    let b_int_6x6 = exact_min_bipartition_mi(&m6, 6, &reg6);
    let i_fpz_pz_6x6 = gaussian_mi(&m6, 6, &[0, 1, 2], &[3, 4, 5]);
    let (wiener_cmi_6x6, wiener_f_root_6x6, petz_exp_bound_6x6) =
        gaussian_wiener_petz_fidelity(&m6, 6, &[0, 3], &[1, 4], &[2, 5]);
    let (laminar_6x6_auto_count, laminar_6x6_crossings, _, laminar_6x6_nopen_crossings) =
        laminar_subset_audit(&m6, 6, &reg6, &[], 0.005);

    let surr = st.get("surrogates");
    let surr_fourier_bint_6x6 = surr.get("fourier_angle_bint_6x6").as_f64();
    let surr_time_rev_bint_6x6 = surr.get("time_rev_shift_bint_6x6").as_f64();

    let b_int_4x4 = gaussian_mi(&m4, 4, &[0], &[1]);
    let e_ext_4x4 = gaussian_mi(&m4, 4, &[0, 1], &[2, 3]);
    let raw_margin_4x4 = b_int_4x4 - e_ext_4x4;
    let u_whole_4x4 = graded_unity(b_int_4x4, e_ext_4x4);
    let (wiener_cmi_4x4, wiener_f_root_4x4, petz_exp_bound_4x4) =
        gaussian_wiener_petz_fidelity(&m4, 4, &[0], &[1], &[2, 3]);
    let lzc_mean = st.get("lzc_mean").as_f64();

    SleepStateMetrics {
        min_cholesky_diag_6x6,
        min_cmi_ssa_6x6,
        b_int_6x6,
        i_fpz_pz_6x6,
        wiener_cmi_6x6,
        wiener_f_root_6x6,
        petz_exp_bound_6x6,
        laminar_6x6_auto_count,
        laminar_6x6_crossings,
        laminar_6x6_nopen_crossings,
        surr_fourier_bint_6x6,
        surr_time_rev_bint_6x6,
        min_cholesky_diag_4x4,
        b_int_4x4,
        e_ext_4x4,
        raw_margin_4x4,
        u_whole_4x4,
        wiener_cmi_4x4,
        wiener_f_root_4x4,
        petz_exp_bound_4x4,
        lzc_mean,
    }
}

fn audit_sleep_edfx(root: &JsonVal, n_shuffles: usize) -> SleepCohortAudit {
    let subs = root.get("subjects").as_arr();
    let mut rows = Vec::with_capacity(subs.len());
    let mut wake_m6: Vec<Vec<f64>> = Vec::with_capacity(subs.len());
    let mut wake_m4: Vec<Vec<f64>> = Vec::with_capacity(subs.len());
    let mut nrem_m4: Vec<Vec<f64>> = Vec::with_capacity(subs.len());

    for sub in subs {
        let subject_id = sub.get("subject_id").as_str().to_string();
        let w = sub.get("wake");
        let nr = sub.get("nrem_n3");
        let rm = sub.get("rem");
        wake_m6.push(ut_to_corr_matrix(&w.get_f64_vec("corr_6x6_ut"), 6));
        wake_m4.push(ut_to_corr_matrix(&w.get_f64_vec("corr_4x4_periph_ut"), 4));
        nrem_m4.push(ut_to_corr_matrix(&nr.get_f64_vec("corr_4x4_periph_ut"), 4));
        rows.push(SleepSubjectRow {
            subject_id,
            wake: audit_sleep_state(w),
            nrem_n3: audit_sleep_state(nr),
            rem: audit_sleep_state(rm),
        });
    }
    let n = rows.len() as f64;
    let p_6b: Vec<[f64; 3]> = rows
        .iter()
        .map(|r| [r.nrem_n3.b_int_6x6, r.rem.b_int_6x6, r.wake.b_int_6x6])
        .collect();
    let p_6mi: Vec<[f64; 3]> = rows
        .iter()
        .map(|r| [r.nrem_n3.i_fpz_pz_6x6, r.rem.i_fpz_pz_6x6, r.wake.i_fpz_pz_6x6])
        .collect();
    let p_4b: Vec<[f64; 3]> = rows
        .iter()
        .map(|r| [r.nrem_n3.b_int_4x4, r.rem.b_int_4x4, r.wake.b_int_4x4])
        .collect();
    let p_4m: Vec<[f64; 3]> = rows
        .iter()
        .map(|r| [r.nrem_n3.raw_margin_4x4, r.rem.raw_margin_4x4, r.wake.raw_margin_4x4])
        .collect();
    let p_4u: Vec<[f64; 3]> = rows
        .iter()
        .map(|r| [r.nrem_n3.u_whole_4x4, r.rem.u_whole_4x4, r.wake.u_whole_4x4])
        .collect();
    let p_lzc: Vec<[f64; 3]> = rows
        .iter()
        .map(|r| [r.nrem_n3.lzc_mean, r.rem.lzc_mean, r.wake.lzc_mean])
        .collect();

    let d_6b_wn: Vec<f64> = rows
        .iter()
        .map(|r| r.wake.b_int_6x6 - r.nrem_n3.b_int_6x6)
        .collect();
    let d_wf: Vec<f64> = rows
        .iter()
        .map(|r| r.wake.b_int_6x6 - r.wake.surr_fourier_bint_6x6)
        .collect();
    let d_wt: Vec<f64> = rows
        .iter()
        .map(|r| r.wake.b_int_6x6 - r.wake.surr_time_rev_bint_6x6)
        .collect();
    let d_nf: Vec<f64> = rows
        .iter()
        .map(|r| r.nrem_n3.b_int_6x6 - r.nrem_n3.surr_fourier_bint_6x6)
        .collect();
    let d_rf: Vec<f64> = rows
        .iter()
        .map(|r| r.rem.b_int_6x6 - r.rem.surr_fourier_bint_6x6)
        .collect();
    let d_4u_wn: Vec<f64> = rows
        .iter()
        .map(|r| r.wake.u_whole_4x4 - r.nrem_n3.u_whole_4x4)
        .collect();

    let obs_wake_6x6_i_fpz_pz = mean_slice(&rows.iter().map(|r| r.wake.i_fpz_pz_6x6).collect::<Vec<_>>());
    let obs_wake_4x4_u_whole = mean_slice(&rows.iter().map(|r| r.wake.u_whole_4x4).collect::<Vec<_>>());
    let obs_nrem_4x4_u_whole = mean_slice(&rows.iter().map(|r| r.nrem_n3.u_whole_4x4).collect::<Vec<_>>());

    let mut shuf_6mi = Vec::with_capacity(n_shuffles);
    let mut shuf_w4u = Vec::with_capacity(n_shuffles);
    let mut shuf_n4u = Vec::with_capacity(n_shuffles);
    for s in 0..n_shuffles {
        let mut rng = DetRng::from_stream(0x51ee0001u64, s as u64);
        let mut sum_6mi = 0.0;
        let mut sum_w4u = 0.0;
        let mut sum_n4u = 0.0;
        for idx in 0..rows.len() {
            let p6 = fisher_yates_perm(6, &mut rng);
            let pm6 = permute_matrix(&wake_m6[idx], 6, &p6);
            sum_6mi += gaussian_mi(&pm6, 6, &[0, 1, 2], &[3, 4, 5]);

            let p4w = fisher_yates_perm(4, &mut rng);
            let pm4w = permute_matrix(&wake_m4[idx], 4, &p4w);
            let b4w = gaussian_mi(&pm4w, 4, &[0], &[1]);
            let e4w = gaussian_mi(&pm4w, 4, &[0, 1], &[2, 3]);
            sum_w4u += graded_unity(b4w, e4w);

            let p4n = fisher_yates_perm(4, &mut rng);
            let pm4n = permute_matrix(&nrem_m4[idx], 4, &p4n);
            let b4n = gaussian_mi(&pm4n, 4, &[0], &[1]);
            let e4n = gaussian_mi(&pm4n, 4, &[0, 1], &[2, 3]);
            sum_n4u += graded_unity(b4n, e4n);
        }
        shuf_6mi.push(sum_6mi / n);
        shuf_w4u.push(sum_w4u / n);
        shuf_n4u.push(sum_n4u / n);
    }
    let ge_6mi = shuf_6mi
        .iter()
        .filter(|&&v| v >= obs_wake_6x6_i_fpz_pz - 1e-12)
        .count();
    let ge_n4u = shuf_n4u
        .iter()
        .filter(|&&v| v >= obs_nrem_4x4_u_whole - 1e-12)
        .count();

    SleepCohortAudit {
        mean_6x6_b_int_wake: mean_slice(&rows.iter().map(|r| r.wake.b_int_6x6).collect::<Vec<_>>()),
        mean_6x6_b_int_nrem: mean_slice(&rows.iter().map(|r| r.nrem_n3.b_int_6x6).collect::<Vec<_>>()),
        mean_6x6_b_int_rem: mean_slice(&rows.iter().map(|r| r.rem.b_int_6x6).collect::<Vec<_>>()),
        mean_6x6_surr_fourier_wake: mean_slice(
            &rows
                .iter()
                .map(|r| r.wake.surr_fourier_bint_6x6)
                .collect::<Vec<_>>(),
        ),
        mean_6x6_surr_time_rev_wake: mean_slice(
            &rows
                .iter()
                .map(|r| r.wake.surr_time_rev_bint_6x6)
                .collect::<Vec<_>>(),
        ),
        mean_6x6_surr_fourier_nrem: mean_slice(
            &rows
                .iter()
                .map(|r| r.nrem_n3.surr_fourier_bint_6x6)
                .collect::<Vec<_>>(),
        ),
        mean_6x6_surr_fourier_rem: mean_slice(
            &rows
                .iter()
                .map(|r| r.rem.surr_fourier_bint_6x6)
                .collect::<Vec<_>>(),
        ),
        page_6x6_b_int: page_l_k3(&p_6b),
        wilcoxon_6x6_b_int_wake_minus_nrem: wilcoxon_signed_rank(&d_6b_wn),
        wilcoxon_6x6_wake_vs_fourier: wilcoxon_signed_rank(&d_wf),
        wilcoxon_6x6_wake_vs_time_rev: wilcoxon_signed_rank(&d_wt),
        wilcoxon_6x6_nrem_vs_fourier: wilcoxon_signed_rank(&d_nf),
        wilcoxon_6x6_rem_vs_fourier: wilcoxon_signed_rank(&d_rf),
        page_6x6_i_fpz_pz: page_l_k3(&p_6mi),
        mean_4x4_b_int_wake: mean_slice(&rows.iter().map(|r| r.wake.b_int_4x4).collect::<Vec<_>>()),
        mean_4x4_b_int_nrem: mean_slice(&rows.iter().map(|r| r.nrem_n3.b_int_4x4).collect::<Vec<_>>()),
        mean_4x4_b_int_rem: mean_slice(&rows.iter().map(|r| r.rem.b_int_4x4).collect::<Vec<_>>()),
        mean_4x4_e_ext_wake: mean_slice(&rows.iter().map(|r| r.wake.e_ext_4x4).collect::<Vec<_>>()),
        mean_4x4_e_ext_nrem: mean_slice(&rows.iter().map(|r| r.nrem_n3.e_ext_4x4).collect::<Vec<_>>()),
        mean_4x4_e_ext_rem: mean_slice(&rows.iter().map(|r| r.rem.e_ext_4x4).collect::<Vec<_>>()),
        mean_4x4_margin_wake: mean_slice(&rows.iter().map(|r| r.wake.raw_margin_4x4).collect::<Vec<_>>()),
        mean_4x4_margin_nrem: mean_slice(&rows.iter().map(|r| r.nrem_n3.raw_margin_4x4).collect::<Vec<_>>()),
        mean_4x4_margin_rem: mean_slice(&rows.iter().map(|r| r.rem.raw_margin_4x4).collect::<Vec<_>>()),
        mean_4x4_u_whole_wake: obs_wake_4x4_u_whole,
        mean_4x4_u_whole_nrem: obs_nrem_4x4_u_whole,
        mean_4x4_u_whole_rem: mean_slice(&rows.iter().map(|r| r.rem.u_whole_4x4).collect::<Vec<_>>()),
        page_4x4_b_int: page_l_k3(&p_4b),
        page_4x4_margin: page_l_k3(&p_4m),
        page_4x4_u_whole: page_l_k3(&p_4u),
        wilcoxon_4x4_u_whole_wake_minus_nrem: wilcoxon_signed_rank(&d_4u_wn),
        mean_lzc_wake: mean_slice(&rows.iter().map(|r| r.wake.lzc_mean).collect::<Vec<_>>()),
        mean_lzc_nrem: mean_slice(&rows.iter().map(|r| r.nrem_n3.lzc_mean).collect::<Vec<_>>()),
        mean_lzc_rem: mean_slice(&rows.iter().map(|r| r.rem.lzc_mean).collect::<Vec<_>>()),
        page_lzc_mean: page_l_k3(&p_lzc),
        shuffles: SleepShuffleSummary {
            n_shuffles,
            obs_wake_6x6_i_fpz_pz,
            shuf_wake_6x6_i_fpz_pz_mean: mean_slice(&shuf_6mi),
            shuf_wake_6x6_i_fpz_pz_p95: p95_slice(&shuf_6mi),
            p_value_6x6_i_fpz_pz_ge: (1 + ge_6mi) as f64 / (n_shuffles + 1) as f64,
            obs_wake_4x4_u_whole,
            shuf_wake_4x4_u_whole_mean: mean_slice(&shuf_w4u),
            obs_nrem_4x4_u_whole,
            shuf_nrem_4x4_u_whole_mean: mean_slice(&shuf_n4u),
            p_value_nrem_4x4_u_whole_ge: (1 + ge_n4u) as f64 / (n_shuffles + 1) as f64,
        },
        subjects: rows,
    }
}

#[derive(Clone, Debug)]
struct VolumeConductionRow {
    alpha: f64,
    rho: f64,
    one_minus_rho_sq: f64,
    analytic_ratio_sq: f64,
    mi_nats: f64,
}

fn eval_volume_conduction_model() -> Vec<VolumeConductionRow> {
    [0.0, 0.1, 0.25, 0.5, 0.75]
        .into_iter()
        .map(|alpha| {
            let rho = (2.0 * alpha) / (1.0 + alpha * alpha);
            let one_minus_rho_sq = 1.0 - rho * rho;
            let ratio = (1.0 - alpha * alpha) / (1.0 + alpha * alpha);
            let analytic_ratio_sq = ratio * ratio;
            let cov = [1.0 + alpha * alpha, 2.0 * alpha, 2.0 * alpha, 1.0 + alpha * alpha];
            let mi_nats = gaussian_mi(&cov, 2, &[0], &[1]);
            VolumeConductionRow {
                alpha,
                rho,
                one_minus_rho_sq,
                analytic_ratio_sq,
                mi_nats,
            }
        })
        .collect()
}

// ============================================================================
// 6. FULL PIPELINE & CANONICAL JSON SERIALIZATION
// ============================================================================

struct FullAuditResult {
    mode: String,
    n_shuffles: usize,
    sha_ds005620: String,
    sha_ds004541: String,
    sha_sleep_edfx: String,
    all_pins_verified: bool,
    ds005620_raw: Ds5620MontageAudit,
    ds005620_car: Ds5620MontageAudit,
    ds004541_raw: Ds4541MontageAudit,
    ds004541_car: Ds4541MontageAudit,
    ds004541_good_tsv: Ds4541GoodTsvAudit,
    sleep_edfx: SleepCohortAudit,
    volume_conduction: Vec<VolumeConductionRow>,
    cholesky_pd_matrices_checked: usize,
    wiener_petz_matrices_checked: usize,
    ssa_cmi_matrices_checked: usize,
    laminar_matrices_checked: usize,
    corr_vs_cov_matrices_checked: usize,
    global_min_cholesky_diag: f64,
    global_min_cmi_ssa: f64,
    global_min_wiener_petz_gap: f64,
    global_max_wiener_f_root: f64,
    total_laminar_crossings: usize,
    total_nopen_crossings: usize,
    max_corr_vs_cov_scale_err: f64,
}

fn data_dir_from_manifest() -> PathBuf {
    Path::new(env!("CARGO_MANIFEST_DIR")).join("../../../../note/data/eeg")
}

fn run_full_audit(smoke: bool) -> FullAuditResult {
    let n_shuffles = if smoke { 20 } else { 100 };
    let data_dir = data_dir_from_manifest();

    let b1 = fs::read(data_dir.join("ds005620-propofol-full-cov.json"))
        .expect("Failed to read ds005620-propofol-full-cov.json");
    let b2 = fs::read(data_dir.join("ds004541-clinical-anesthesia.json"))
        .expect("Failed to read ds004541-clinical-anesthesia.json");
    let b3 = fs::read(data_dir.join("sleep-edfx-within-subject.json"))
        .expect("Failed to read sleep-edfx-within-subject.json");

    let sha_ds005620 = sha256_hex(&b1);
    let sha_ds004541 = sha256_hex(&b2);
    let sha_sleep_edfx = sha256_hex(&b3);

    let all_pins_verified = sha_ds005620 == PIN_DS005620_SHA256
        && sha_ds004541 == PIN_DS004541_SHA256
        && sha_sleep_edfx == PIN_SLEEP_EDFX_SHA256;
    assert!(
        all_pins_verified,
        "Input dataset SHA-256 pin mismatch: ds005620={}, ds004541={}, sleep={}",
        sha_ds005620, sha_ds004541, sha_sleep_edfx
    );

    let j1 = parse_json(std::str::from_utf8(&b1).expect("UTF-8 ds005620"));
    let j2 = parse_json(std::str::from_utf8(&b2).expect("UTF-8 ds004541"));
    let j3 = parse_json(std::str::from_utf8(&b3).expect("UTF-8 sleep-edfx"));

    let ds005620_raw =
        audit_ds005620_montage(&j1, "raw", "corr_ut", "var_uv2", n_shuffles, 0x56200001u64);
    let ds005620_car = audit_ds005620_montage(
        &j1,
        "car",
        "corr_car_ut",
        "var_uv2_car",
        n_shuffles,
        0x56200002u64,
    );
    let ds004541_raw = audit_ds004541_montage(&j2, "raw", "corr_ut", n_shuffles, 0x45410001u64);
    let ds004541_car =
        audit_ds004541_montage(&j2, "car", "corr_car_ut", n_shuffles, 0x45410002u64);
    let ds004541_good_tsv = audit_ds004541_good_tsv(&j2);
    let sleep_edfx = audit_sleep_edfx(&j3, n_shuffles);
    let volume_conduction = eval_volume_conduction_model();

    let mut cholesky_pd_matrices_checked = 0usize;
    let mut wiener_petz_matrices_checked = 0usize;
    let mut ssa_cmi_matrices_checked = 0usize;
    let mut laminar_matrices_checked = 0usize;
    let mut corr_vs_cov_matrices_checked = 0usize;
    let mut global_min_cholesky_diag = f64::INFINITY;
    let mut global_min_cmi_ssa = f64::INFINITY;
    let mut global_min_wiener_petz_gap = f64::INFINITY;
    let mut global_max_wiener_f_root = f64::NEG_INFINITY;
    let mut total_laminar_crossings = 0usize;
    let mut total_nopen_crossings = 0usize;
    let mut max_corr_vs_cov_scale_err = 0.0f64;

    for m in [&ds005620_raw, &ds005620_car] {
        for s in &m.subjects {
            for st in [&s.awake, &s.propofol] {
                cholesky_pd_matrices_checked += 1;
                ssa_cmi_matrices_checked += 1;
                wiener_petz_matrices_checked += 1;
                laminar_matrices_checked += 1;
                corr_vs_cov_matrices_checked += 1;
                global_min_cholesky_diag = global_min_cholesky_diag.min(st.min_cholesky_diag);
                global_min_cmi_ssa = global_min_cmi_ssa.min(st.min_cmi_ssa);
                global_min_wiener_petz_gap =
                    global_min_wiener_petz_gap.min(st.wiener_f_root - st.petz_exp_bound);
                global_max_wiener_f_root = global_max_wiener_f_root.max(st.wiener_f_root);
                total_laminar_crossings += st.laminar_core_crossings;
                total_nopen_crossings += st.laminar_core_nopen_crossings;
                max_corr_vs_cov_scale_err = max_corr_vs_cov_scale_err.max(st.corr_vs_cov_max_diff);
            }
        }
    }
    for m in [&ds004541_raw, &ds004541_car] {
        for s in &m.subjects {
            for st in [&s.baseline, &s.loc, &s.roc] {
                cholesky_pd_matrices_checked += 1;
                ssa_cmi_matrices_checked += 1;
                wiener_petz_matrices_checked += 1;
                laminar_matrices_checked += 1;
                global_min_cholesky_diag = global_min_cholesky_diag.min(st.min_cholesky_diag);
                global_min_cmi_ssa = global_min_cmi_ssa.min(st.min_cmi_ssa);
                global_min_wiener_petz_gap =
                    global_min_wiener_petz_gap.min(st.wiener_f_root - st.petz_exp_bound);
                global_max_wiener_f_root = global_max_wiener_f_root.max(st.wiener_f_root);
                total_laminar_crossings += st.laminar_core_crossings;
                total_nopen_crossings += st.laminar_core_nopen_crossings;
            }
        }
    }
    for s in &ds004541_good_tsv.subjects {
        cholesky_pd_matrices_checked += 3;
        global_min_cholesky_diag = global_min_cholesky_diag
            .min(s.baseline_min_chol)
            .min(s.loc_min_chol)
            .min(s.roc_min_chol);
    }
    for s in &sleep_edfx.subjects {
        for st in [&s.wake, &s.nrem_n3, &s.rem] {
            cholesky_pd_matrices_checked += 2;
            ssa_cmi_matrices_checked += 1;
            wiener_petz_matrices_checked += 2;
            laminar_matrices_checked += 1;
            global_min_cholesky_diag = global_min_cholesky_diag
                .min(st.min_cholesky_diag_6x6)
                .min(st.min_cholesky_diag_4x4);
            global_min_cmi_ssa = global_min_cmi_ssa.min(st.min_cmi_ssa_6x6);
            global_min_wiener_petz_gap = global_min_wiener_petz_gap
                .min(st.wiener_f_root_6x6 - st.petz_exp_bound_6x6)
                .min(st.wiener_f_root_4x4 - st.petz_exp_bound_4x4);
            global_max_wiener_f_root = global_max_wiener_f_root
                .max(st.wiener_f_root_6x6)
                .max(st.wiener_f_root_4x4);
            total_laminar_crossings += st.laminar_6x6_crossings;
            total_nopen_crossings += st.laminar_6x6_nopen_crossings;
        }
    }

    FullAuditResult {
        mode: if smoke {
            "smoke".to_string()
        } else {
            "full".to_string()
        },
        n_shuffles,
        sha_ds005620,
        sha_ds004541,
        sha_sleep_edfx,
        all_pins_verified,
        ds005620_raw,
        ds005620_car,
        ds004541_raw,
        ds004541_car,
        ds004541_good_tsv,
        sleep_edfx,
        volume_conduction,
        cholesky_pd_matrices_checked,
        wiener_petz_matrices_checked,
        ssa_cmi_matrices_checked,
        laminar_matrices_checked,
        corr_vs_cov_matrices_checked,
        global_min_cholesky_diag,
        global_min_cmi_ssa,
        global_min_wiener_petz_gap,
        global_max_wiener_f_root,
        total_laminar_crossings,
        total_nopen_crossings,
        max_corr_vs_cov_scale_err,
    }
}

fn fmt_f(x: f64) -> String {
    if !x.is_finite() {
        panic!("Non-finite float encountered during JSON serialization");
    }
    let clean = if x.abs() < 1e-18 { 0.0 } else { x };
    format!("{:.12}", clean)
}

fn fmt_sci(x: f64) -> String {
    if !x.is_finite() {
        panic!("Non-finite float encountered during JSON serialization");
    }
    if x == 0.0 {
        "0.0".to_string()
    } else {
        format!("{:.15e}", x)
    }
}

fn json_wilcoxon(w: &WilcoxonResult) -> String {
    format!(
        "{{\"n_nonzero\":{},\"w_plus\":{},\"w_minus\":{},\"null_mean\":{},\"null_std\":{},\"z_score\":{},\"p_exact_greater\":{},\"p_exact_less\":{},\"p_exact_two_sided\":{}}}",
        w.n_nonzero,
        fmt_f(w.w_plus),
        fmt_f(w.w_minus),
        fmt_f(w.null_mean),
        fmt_f(w.null_std),
        fmt_f(w.z_score),
        fmt_f(w.p_exact_greater),
        fmt_f(w.p_exact_less),
        fmt_f(w.p_exact_two_sided),
    )
}

fn json_page(p: &PageLResult) -> String {
    format!(
        "{{\"n_subjects\":{},\"n_tied_subjects\":{},\"l_stat\":{},\"null_mean\":{},\"null_var\":{},\"null_std\":{},\"z_score\":{},\"p_exact_greater\":{},\"p_exact_less\":{},\"p_norm_greater\":{}}}",
        p.n_subjects,
        p.n_tied_subjects,
        fmt_f(p.l_stat),
        fmt_f(p.null_mean),
        fmt_f(p.null_var),
        fmt_f(p.null_std),
        fmt_f(p.z_score),
        fmt_f(p.p_exact_greater),
        fmt_f(p.p_exact_less),
        fmt_f(p.p_norm_greater),
    )
}

fn json_ds5620_state(st: &Ds5620StateMetrics) -> String {
    format!(
        "{{\"min_cholesky_diag\":{},\"min_cmi_ssa\":{},\"b_int_12\":{},\"e_ext_12\":{},\"raw_margin_12\":{},\"u_whole_12\":{},\"i_left_right\":{},\"wiener_cmi\":{},\"wiener_f_root\":{},\"petz_exp_bound\":{},\"laminar_core_auto_count\":{},\"laminar_core_crossings\":{},\"laminar_core_nopen_crossings\":{},\"corr_vs_cov_max_diff\":{}}}",
        fmt_f(st.min_cholesky_diag),
        fmt_f(st.min_cmi_ssa),
        fmt_f(st.b_int_12),
        fmt_f(st.e_ext_12),
        fmt_f(st.raw_margin_12),
        fmt_f(st.u_whole_12),
        fmt_f(st.i_left_right),
        fmt_f(st.wiener_cmi),
        fmt_f(st.wiener_f_root),
        fmt_f(st.petz_exp_bound),
        st.laminar_core_auto_count,
        st.laminar_core_crossings,
        st.laminar_core_nopen_crossings,
        fmt_sci(st.corr_vs_cov_max_diff),
    )
}

fn json_ds5620_montage(m: &Ds5620MontageAudit) -> String {
    let subs: Vec<String> = m
        .subjects
        .iter()
        .map(|s| {
            format!(
                "{{\"subject_id\":\"{}\",\"has_emg\":{},\"channel_count\":{},\"awake\":{},\"propofol\":{}}}",
                s.subject_id,
                s.has_emg,
                s.channel_count,
                json_ds5620_state(&s.awake),
                json_ds5620_state(&s.propofol),
            )
        })
        .collect();
    let sh = &m.shuffles;
    format!(
        "{{\"montage\":\"{}\",\"mean_awake_b_int\":{},\"mean_propofol_b_int\":{},\"drop_count_b_int\":{},\"mean_awake_e_ext\":{},\"mean_propofol_e_ext\":{},\"mean_awake_margin\":{},\"mean_propofol_margin\":{},\"drop_count_margin\":{},\"mean_awake_u_whole\":{},\"mean_propofol_u_whole\":{},\"positive_u_awake_count\":{},\"positive_u_propofol_count\":{},\"mean_awake_i_lr\":{},\"mean_propofol_i_lr\":{},\"drop_count_i_lr\":{},\"mean_awake_wiener_f_root\":{},\"mean_propofol_wiener_f_root\":{},\"wilcoxon_b_int\":{},\"wilcoxon_e_ext\":{},\"wilcoxon_margin\":{},\"wilcoxon_i_lr\":{},\"shuffles\":{{\"n_shuffles\":{},\"obs_group_mean_i_lr\":{},\"shuf_mean_i_lr\":{},\"shuf_p95_i_lr\":{},\"p_value_i_lr_ge\":{},\"obs_group_mean_e_ext\":{},\"shuf_mean_e_ext\":{},\"p_value_e_ext_le\":{},\"obs_group_mean_margin_8ch\":{},\"shuf_mean_margin_8ch\":{},\"p_value_margin_8ch_ge\":{},\"obs_meanmat_12ch_b_int\":{},\"shuf_meanmat_12ch_b_int_mean\":{},\"obs_meanmat_12ch_margin\":{},\"shuf_meanmat_12ch_margin_mean\":{}}},\"subjects\":[{}]}}",
        m.montage,
        fmt_f(m.mean_awake_b_int),
        fmt_f(m.mean_propofol_b_int),
        m.drop_count_b_int,
        fmt_f(m.mean_awake_e_ext),
        fmt_f(m.mean_propofol_e_ext),
        fmt_f(m.mean_awake_margin),
        fmt_f(m.mean_propofol_margin),
        m.drop_count_margin,
        fmt_f(m.mean_awake_u_whole),
        fmt_f(m.mean_propofol_u_whole),
        m.positive_u_awake_count,
        m.positive_u_propofol_count,
        fmt_f(m.mean_awake_i_lr),
        fmt_f(m.mean_propofol_i_lr),
        m.drop_count_i_lr,
        fmt_f(m.mean_awake_wiener_f_root),
        fmt_f(m.mean_propofol_wiener_f_root),
        json_wilcoxon(&m.wilcoxon_b_int),
        json_wilcoxon(&m.wilcoxon_e_ext),
        json_wilcoxon(&m.wilcoxon_margin),
        json_wilcoxon(&m.wilcoxon_i_lr),
        sh.n_shuffles,
        fmt_f(sh.obs_group_mean_i_lr),
        fmt_f(sh.shuf_mean_i_lr),
        fmt_f(sh.shuf_p95_i_lr),
        fmt_f(sh.p_value_i_lr_ge),
        fmt_f(sh.obs_group_mean_e_ext),
        fmt_f(sh.shuf_mean_e_ext),
        fmt_f(sh.p_value_e_ext_le),
        fmt_f(sh.obs_group_mean_margin_8ch),
        fmt_f(sh.shuf_mean_margin_8ch),
        fmt_f(sh.p_value_margin_8ch_ge),
        fmt_f(sh.obs_meanmat_12ch_b_int),
        fmt_f(sh.shuf_meanmat_12ch_b_int_mean),
        fmt_f(sh.obs_meanmat_12ch_margin),
        fmt_f(sh.shuf_meanmat_12ch_margin_mean),
        subs.join(","),
    )
}

fn json_ds4541_state(st: &Ds4541StateMetrics) -> String {
    format!(
        "{{\"min_cholesky_diag\":{},\"min_cmi_ssa\":{},\"b_int_12\":{},\"i_left_right\":{},\"cmi_lr_given_mid\":{},\"wiener_f_root\":{},\"petz_exp_bound\":{},\"laminar_core_auto_count\":{},\"laminar_core_crossings\":{},\"laminar_core_nopen_crossings\":{}}}",
        fmt_f(st.min_cholesky_diag),
        fmt_f(st.min_cmi_ssa),
        fmt_f(st.b_int_12),
        fmt_f(st.i_left_right),
        fmt_f(st.cmi_lr_given_mid),
        fmt_f(st.wiener_f_root),
        fmt_f(st.petz_exp_bound),
        st.laminar_core_auto_count,
        st.laminar_core_crossings,
        st.laminar_core_nopen_crossings,
    )
}

fn json_ds4541_montage(m: &Ds4541MontageAudit) -> String {
    let subs: Vec<String> = m
        .subjects
        .iter()
        .map(|s| {
            format!(
                "{{\"subject_id\":\"{}\",\"baseline\":{},\"loc\":{},\"roc\":{}}}",
                s.subject_id,
                json_ds4541_state(&s.baseline),
                json_ds4541_state(&s.loc),
                json_ds4541_state(&s.roc),
            )
        })
        .collect();
    let sh = &m.shuffles;
    format!(
        "{{\"montage\":\"{}\",\"mean_baseline_b_int\":{},\"mean_loc_b_int\":{},\"mean_roc_b_int\":{},\"loc_lt_baseline_b_int_count\":{},\"mean_baseline_i_lr\":{},\"mean_loc_i_lr\":{},\"mean_roc_i_lr\":{},\"mean_baseline_cmi_lr_mid\":{},\"mean_loc_cmi_lr_mid\":{},\"mean_roc_cmi_lr_mid\":{},\"page_b_int\":{},\"wilcoxon_b_int_base_minus_loc\":{},\"page_i_lr\":{},\"page_cmi_lr_mid\":{},\"shuffles\":{{\"n_shuffles\":{},\"obs_group_mean_i_lr\":{},\"shuf_mean_i_lr\":{},\"shuf_p95_i_lr\":{},\"p_value_i_lr_ge\":{},\"obs_group_mean_b_int_8ch\":{},\"shuf_mean_b_int_8ch\":{},\"obs_meanmat_i_lr\":{},\"shuf_meanmat_i_lr_mean\":{},\"shuf_meanmat_i_lr_std\":{},\"obs_meanmat_core8_b_int\":{},\"shuf_meanmat_core8_b_int_mean\":{},\"shuf_meanmat_core8_b_int_std\":{},\"obs_meanmat_core8_e_ext\":{},\"shuf_meanmat_core8_e_ext_mean\":{},\"obs_meanmat_core8_margin\":{},\"shuf_meanmat_core8_margin_mean\":{},\"shuf_meanmat_core8_margin_std\":{}}},\"subjects\":[{}]}}",
        m.montage,
        fmt_f(m.mean_baseline_b_int),
        fmt_f(m.mean_loc_b_int),
        fmt_f(m.mean_roc_b_int),
        m.loc_lt_baseline_b_int_count,
        fmt_f(m.mean_baseline_i_lr),
        fmt_f(m.mean_loc_i_lr),
        fmt_f(m.mean_roc_i_lr),
        fmt_f(m.mean_baseline_cmi_lr_mid),
        fmt_f(m.mean_loc_cmi_lr_mid),
        fmt_f(m.mean_roc_cmi_lr_mid),
        json_page(&m.page_b_int),
        json_wilcoxon(&m.wilcoxon_b_int_base_minus_loc),
        json_page(&m.page_i_lr),
        json_page(&m.page_cmi_lr_mid),
        sh.n_shuffles,
        fmt_f(sh.obs_group_mean_i_lr),
        fmt_f(sh.shuf_mean_i_lr),
        fmt_f(sh.shuf_p95_i_lr),
        fmt_f(sh.p_value_i_lr_ge),
        fmt_f(sh.obs_group_mean_b_int_8ch),
        fmt_f(sh.shuf_mean_b_int_8ch),
        fmt_f(sh.obs_meanmat_i_lr),
        fmt_f(sh.shuf_meanmat_i_lr_mean),
        fmt_f(sh.shuf_meanmat_i_lr_std),
        fmt_f(sh.obs_meanmat_core8_b_int),
        fmt_f(sh.shuf_meanmat_core8_b_int_mean),
        fmt_f(sh.shuf_meanmat_core8_b_int_std),
        fmt_f(sh.obs_meanmat_core8_e_ext),
        fmt_f(sh.shuf_meanmat_core8_e_ext_mean),
        fmt_f(sh.obs_meanmat_core8_margin),
        fmt_f(sh.shuf_meanmat_core8_margin_mean),
        fmt_f(sh.shuf_meanmat_core8_margin_std),
        subs.join(","),
    )
}

fn json_ds4541_good_tsv(g: &Ds4541GoodTsvAudit) -> String {
    let subs: Vec<String> = g
        .subjects
        .iter()
        .map(|s| {
            format!(
                "{{\"subject_id\":\"{}\",\"channel_count\":{},\"baseline_min_chol\":{},\"loc_min_chol\":{},\"roc_min_chol\":{},\"baseline_i_lr\":{},\"loc_i_lr\":{},\"roc_i_lr\":{},\"baseline_h_eig_norm\":{},\"loc_h_eig_norm\":{},\"roc_h_eig_norm\":{},\"baseline_lzc_norm\":{},\"loc_lzc_norm\":{},\"roc_lzc_norm\":{}}}",
                s.subject_id,
                s.channel_count,
                fmt_f(s.baseline_min_chol),
                fmt_f(s.loc_min_chol),
                fmt_f(s.roc_min_chol),
                fmt_f(s.baseline_i_lr),
                fmt_f(s.loc_i_lr),
                fmt_f(s.roc_i_lr),
                fmt_f(s.baseline_h_eig_norm),
                fmt_f(s.loc_h_eig_norm),
                fmt_f(s.roc_h_eig_norm),
                fmt_f(s.baseline_lzc_norm),
                fmt_f(s.loc_lzc_norm),
                fmt_f(s.roc_lzc_norm),
            )
        })
        .collect();
    format!(
        "{{\"page_i_lr\":{},\"page_h_eig_norm\":{},\"page_lzc_norm\":{},\"wilcoxon_h_eig_base_minus_loc\":{},\"wilcoxon_lzc_base_minus_loc\":{},\"subjects\":[{}]}}",
        json_page(&g.page_i_lr),
        json_page(&g.page_h_eig_norm),
        json_page(&g.page_lzc_norm),
        json_wilcoxon(&g.wilcoxon_h_eig_base_minus_loc),
        json_wilcoxon(&g.wilcoxon_lzc_base_minus_loc),
        subs.join(","),
    )
}

fn json_sleep_state(st: &SleepStateMetrics) -> String {
    format!(
        "{{\"min_cholesky_diag_6x6\":{},\"min_cmi_ssa_6x6\":{},\"b_int_6x6\":{},\"i_fpz_pz_6x6\":{},\"wiener_cmi_6x6\":{},\"wiener_f_root_6x6\":{},\"petz_exp_bound_6x6\":{},\"laminar_6x6_auto_count\":{},\"laminar_6x6_crossings\":{},\"laminar_6x6_nopen_crossings\":{},\"surr_fourier_bint_6x6\":{},\"surr_time_rev_bint_6x6\":{},\"min_cholesky_diag_4x4\":{},\"b_int_4x4\":{},\"e_ext_4x4\":{},\"raw_margin_4x4\":{},\"u_whole_4x4\":{},\"wiener_cmi_4x4\":{},\"wiener_f_root_4x4\":{},\"petz_exp_bound_4x4\":{},\"lzc_mean\":{}}}",
        fmt_f(st.min_cholesky_diag_6x6),
        fmt_f(st.min_cmi_ssa_6x6),
        fmt_f(st.b_int_6x6),
        fmt_f(st.i_fpz_pz_6x6),
        fmt_f(st.wiener_cmi_6x6),
        fmt_f(st.wiener_f_root_6x6),
        fmt_f(st.petz_exp_bound_6x6),
        st.laminar_6x6_auto_count,
        st.laminar_6x6_crossings,
        st.laminar_6x6_nopen_crossings,
        fmt_f(st.surr_fourier_bint_6x6),
        fmt_f(st.surr_time_rev_bint_6x6),
        fmt_f(st.min_cholesky_diag_4x4),
        fmt_f(st.b_int_4x4),
        fmt_f(st.e_ext_4x4),
        fmt_f(st.raw_margin_4x4),
        fmt_f(st.u_whole_4x4),
        fmt_f(st.wiener_cmi_4x4),
        fmt_f(st.wiener_f_root_4x4),
        fmt_f(st.petz_exp_bound_4x4),
        fmt_f(st.lzc_mean),
    )
}

fn json_sleep_cohort(c: &SleepCohortAudit) -> String {
    let subs: Vec<String> = c
        .subjects
        .iter()
        .map(|s| {
            format!(
                "{{\"subject_id\":\"{}\",\"wake\":{},\"nrem_n3\":{},\"rem\":{}}}",
                s.subject_id,
                json_sleep_state(&s.wake),
                json_sleep_state(&s.nrem_n3),
                json_sleep_state(&s.rem),
            )
        })
        .collect();
    let sh = &c.shuffles;
    format!(
        "{{\"dataset_id\":\"sleep-edfx-1.0.0\",\"subject_count\":{},\"mean_6x6_b_int_wake\":{},\"mean_6x6_b_int_nrem\":{},\"mean_6x6_b_int_rem\":{},\"mean_6x6_surr_fourier_wake\":{},\"mean_6x6_surr_time_rev_wake\":{},\"mean_6x6_surr_fourier_nrem\":{},\"mean_6x6_surr_fourier_rem\":{},\"page_6x6_b_int\":{},\"wilcoxon_6x6_b_int_wake_minus_nrem\":{},\"wilcoxon_6x6_wake_vs_fourier\":{},\"wilcoxon_6x6_wake_vs_time_rev\":{},\"wilcoxon_6x6_nrem_vs_fourier\":{},\"wilcoxon_6x6_rem_vs_fourier\":{},\"page_6x6_i_fpz_pz\":{},\"mean_4x4_b_int_wake\":{},\"mean_4x4_b_int_nrem\":{},\"mean_4x4_b_int_rem\":{},\"mean_4x4_e_ext_wake\":{},\"mean_4x4_e_ext_nrem\":{},\"mean_4x4_e_ext_rem\":{},\"mean_4x4_margin_wake\":{},\"mean_4x4_margin_nrem\":{},\"mean_4x4_margin_rem\":{},\"mean_4x4_u_whole_wake\":{},\"mean_4x4_u_whole_nrem\":{},\"mean_4x4_u_whole_rem\":{},\"page_4x4_b_int\":{},\"page_4x4_margin\":{},\"page_4x4_u_whole\":{},\"wilcoxon_4x4_u_whole_wake_minus_nrem\":{},\"mean_lzc_wake\":{},\"mean_lzc_nrem\":{},\"mean_lzc_rem\":{},\"page_lzc_mean\":{},\"shuffles\":{{\"n_shuffles\":{},\"obs_wake_6x6_i_fpz_pz\":{},\"shuf_wake_6x6_i_fpz_pz_mean\":{},\"shuf_wake_6x6_i_fpz_pz_p95\":{},\"p_value_6x6_i_fpz_pz_ge\":{},\"obs_wake_4x4_u_whole\":{},\"shuf_wake_4x4_u_whole_mean\":{},\"obs_nrem_4x4_u_whole\":{},\"shuf_nrem_4x4_u_whole_mean\":{},\"p_value_nrem_4x4_u_whole_ge\":{}}},\"subjects\":[{}]}}",
        c.subjects.len(),
        fmt_f(c.mean_6x6_b_int_wake),
        fmt_f(c.mean_6x6_b_int_nrem),
        fmt_f(c.mean_6x6_b_int_rem),
        fmt_f(c.mean_6x6_surr_fourier_wake),
        fmt_f(c.mean_6x6_surr_time_rev_wake),
        fmt_f(c.mean_6x6_surr_fourier_nrem),
        fmt_f(c.mean_6x6_surr_fourier_rem),
        json_page(&c.page_6x6_b_int),
        json_wilcoxon(&c.wilcoxon_6x6_b_int_wake_minus_nrem),
        json_wilcoxon(&c.wilcoxon_6x6_wake_vs_fourier),
        json_wilcoxon(&c.wilcoxon_6x6_wake_vs_time_rev),
        json_wilcoxon(&c.wilcoxon_6x6_nrem_vs_fourier),
        json_wilcoxon(&c.wilcoxon_6x6_rem_vs_fourier),
        json_page(&c.page_6x6_i_fpz_pz),
        fmt_f(c.mean_4x4_b_int_wake),
        fmt_f(c.mean_4x4_b_int_nrem),
        fmt_f(c.mean_4x4_b_int_rem),
        fmt_f(c.mean_4x4_e_ext_wake),
        fmt_f(c.mean_4x4_e_ext_nrem),
        fmt_f(c.mean_4x4_e_ext_rem),
        fmt_f(c.mean_4x4_margin_wake),
        fmt_f(c.mean_4x4_margin_nrem),
        fmt_f(c.mean_4x4_margin_rem),
        fmt_f(c.mean_4x4_u_whole_wake),
        fmt_f(c.mean_4x4_u_whole_nrem),
        fmt_f(c.mean_4x4_u_whole_rem),
        json_page(&c.page_4x4_b_int),
        json_page(&c.page_4x4_margin),
        json_page(&c.page_4x4_u_whole),
        json_wilcoxon(&c.wilcoxon_4x4_u_whole_wake_minus_nrem),
        fmt_f(c.mean_lzc_wake),
        fmt_f(c.mean_lzc_nrem),
        fmt_f(c.mean_lzc_rem),
        json_page(&c.page_lzc_mean),
        sh.n_shuffles,
        fmt_f(sh.obs_wake_6x6_i_fpz_pz),
        fmt_f(sh.shuf_wake_6x6_i_fpz_pz_mean),
        fmt_f(sh.shuf_wake_6x6_i_fpz_pz_p95),
        fmt_f(sh.p_value_6x6_i_fpz_pz_ge),
        fmt_f(sh.obs_wake_4x4_u_whole),
        fmt_f(sh.shuf_wake_4x4_u_whole_mean),
        fmt_f(sh.obs_nrem_4x4_u_whole),
        fmt_f(sh.shuf_nrem_4x4_u_whole_mean),
        fmt_f(sh.p_value_nrem_4x4_u_whole_ge),
        subs.join(","),
    )
}

fn serialize_results(r: &FullAuditResult) -> String {
    let vc_rows: Vec<String> = r
        .volume_conduction
        .iter()
        .map(|row| {
            format!(
                "{{\"alpha\":{},\"rho\":{},\"one_minus_rho_sq\":{},\"analytic_ratio_sq\":{},\"mi_nats\":{}}}",
                fmt_f(row.alpha),
                fmt_f(row.rho),
                fmt_f(row.one_minus_rho_sq),
                fmt_f(row.analytic_ratio_sq),
                fmt_f(row.mi_nats),
            )
        })
        .collect();
    format!(
        "{{\n  \"schema\": \"vibe-real-human-eeg-unity-boundary-audit-v1\",\n  \"mode\": \"{}\",\n  \"n_shuffles\": {},\n  \"input_sha256\": {{\n    \"ds005620\": \"{}\",\n    \"ds004541\": \"{}\",\n    \"sleep_edfx\": \"{}\",\n    \"all_pins_verified\": {}\n  }},\n  \"cohort1_ds005620\": {{\n    \"dataset_id\": \"ds005620\",\n    \"subject_count\": {},\n    \"emg_subject_count\": {},\n    \"raw\": {},\n    \"car\": {}\n  }},\n  \"cohort2_ds004541\": {{\n    \"dataset_id\": \"ds004541\",\n    \"subject_count\": {},\n    \"raw\": {},\n    \"car\": {},\n    \"good_tsv_primary\": {}\n  }},\n  \"cohort3_sleep_edfx\": {},\n  \"volume_conduction_model\": [{}],\n  \"structural_invariants\": {{\n    \"total_real_human_subjects\": 38,\n    \"total_real_matrices_audited\": {},\n    \"cholesky_pd_matrices_checked\": {},\n    \"wiener_petz_matrices_checked\": {},\n    \"ssa_cmi_matrices_checked\": {},\n    \"laminar_matrices_checked\": {},\n    \"corr_vs_cov_matrices_checked\": {},\n    \"global_min_cholesky_diag\": {},\n    \"global_min_cmi_ssa\": {},\n    \"global_min_wiener_petz_gap\": {},\n    \"global_max_wiener_f_root\": {},\n    \"total_laminar_crossings\": {},\n    \"total_nopen_crossings\": {},\n    \"max_corr_vs_cov_scale_err\": {}\n  }},\n  \"epistemic_boundaries\": {{\n    \"real_human_eeg_ingested\": true,\n    \"volume_conduction_scalp_confound_demonstrated\": true,\n    \"prospective_intracranial_ecog_ds004370_ingested\": false,\n    \"prospective_affective_seeg_exp34_ingested\": false,\n    \"prospective_clinical_callosotomy_tmseeg_exp35_ingested\": false\n  }}\n}}\n",
        r.mode,
        r.n_shuffles,
        r.sha_ds005620,
        r.sha_ds004541,
        r.sha_sleep_edfx,
        r.all_pins_verified,
        r.ds005620_raw.subjects.len(),
        r.ds005620_raw.subjects.iter().filter(|s| s.has_emg).count(),
        json_ds5620_montage(&r.ds005620_raw),
        json_ds5620_montage(&r.ds005620_car),
        r.ds004541_raw.subjects.len(),
        json_ds4541_montage(&r.ds004541_raw),
        json_ds4541_montage(&r.ds004541_car),
        json_ds4541_good_tsv(&r.ds004541_good_tsv),
        json_sleep_cohort(&r.sleep_edfx),
        vc_rows.join(","),
        r.cholesky_pd_matrices_checked,
        r.cholesky_pd_matrices_checked,
        r.wiener_petz_matrices_checked,
        r.ssa_cmi_matrices_checked,
        r.laminar_matrices_checked,
        r.corr_vs_cov_matrices_checked,
        fmt_f(r.global_min_cholesky_diag),
        fmt_f(r.global_min_cmi_ssa),
        fmt_f(r.global_min_wiener_petz_gap),
        fmt_f(r.global_max_wiener_f_root),
        r.total_laminar_crossings,
        r.total_nopen_crossings,
        fmt_sci(r.max_corr_vs_cov_scale_err),
    )
}

fn main() {
    let args: Vec<String> = std::env::args().collect();
    let smoke = args.iter().any(|a| a == "--smoke");
    let out_path = args
        .windows(2)
        .find(|w| w[0] == "--out")
        .map(|w| PathBuf::from(&w[1]))
        .unwrap_or_else(|| {
            Path::new(env!("CARGO_MANIFEST_DIR")).join(if smoke {
                "results-smoke.json"
            } else {
                "results-full.json"
            })
        });

    let res = run_full_audit(smoke);
    let json = serialize_results(&res);
    fs::write(&out_path, json).expect("Failed to write results JSON");
    println!(
        "real-human-eeg-unity-rust ({}) complete -> {} | subjects=38 matrices=211 crossings={} min_cmi={:.3e} min_petz_gap={:.3e} max_scale_err={:.3e}",
        res.mode,
        out_path.display(),
        res.total_laminar_crossings,
        res.global_min_cmi_ssa,
        res.global_min_wiener_petz_gap,
        res.max_corr_vs_cov_scale_err
    );
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_sha256_known_vector() {
        assert_eq!(
            sha256_hex(b"abc"),
            "ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad"
        );
    }

    #[test]
    fn test_json_parser_roundtrip() {
        let v = parse_json(r#"{"a": [1, -2.5, 3e-2], "b": true, "c": "hello"}"#);
        assert!(v.get("b").as_bool());
        assert_eq!(v.get("c").as_str(), "hello");
        let a = v.get_f64_vec("a");
        assert_eq!(a.len(), 3);
        assert!((a[1] + 2.5).abs() < 1e-12);
        assert!((a[2] - 0.03).abs() < 1e-12);
    }

    #[test]
    fn test_gaussian_mi_scale_invariance() {
        let ut = [0.6, 0.25, 0.4];
        let vars = [17.3, 42.9, 5.1];
        let corr = ut_to_corr_matrix(&ut, 3);
        let cov = corr_and_var_to_cov_matrix(&ut, &vars, 3);
        let mi_corr = gaussian_mi(&corr, 3, &[0], &[1, 2]);
        let mi_cov = gaussian_mi(&cov, 3, &[0], &[1, 2]);
        assert!((mi_corr - mi_cov).abs() < 1e-12);
        assert!(mi_corr > 0.0);
    }

    #[test]
    fn test_volume_conduction_mixing_inflation() {
        let rows = eval_volume_conduction_model();
        assert!((rows[0].mi_nats).abs() < 1e-15);
        for w in rows.windows(2) {
            assert!(w[1].rho > w[0].rho);
            assert!(w[1].mi_nats > w[0].mi_nats);
        }
        for r in &rows {
            assert!((r.one_minus_rho_sq - r.analytic_ratio_sq).abs() < 1e-14);
        }
    }

    #[test]
    fn test_page_l_and_wilcoxon_exact_moments() {
        let rows = vec![[1.0, 2.0, 3.0]; 7];
        let p = page_l_k3(&rows);
        assert_eq!(p.n_tied_subjects, 0);
        assert!((p.l_stat - 98.0).abs() < 1e-12);
        assert!((p.null_mean - 84.0).abs() < 1e-12);
        assert!((p.null_var - 14.0).abs() < 1e-12);
        assert!((p.null_std - 14.0f64.sqrt()).abs() < 1e-12);

        let diffs = vec![1.0, 2.0, 3.0, 4.0, 5.0];
        let w = wilcoxon_signed_rank(&diffs);
        assert!((w.w_plus - 15.0).abs() < 1e-12);
        assert!((w.null_mean - 7.5).abs() < 1e-12);
        assert!((w.p_exact_greater - (1.0 / 32.0)).abs() < 1e-12);
    }

    #[test]
    fn test_page_l_tie_conditional_dp_vs_brute_force() {
        // Mixed dataset: 2 untied, 2 two-way ties (both lower-tie and upper-tie), 1 three-way tie
        let rows = vec![
            [3.0, 2.0, 1.0],
            [0.0, 0.0, 1.0],
            [1.0, 5.0, 5.0],
            [4.0, 4.0, 4.0],
            [1.0, 3.0, 2.0],
        ];
        let res = page_l_k3(&rows);
        assert_eq!(res.n_subjects, 5);
        assert_eq!(res.n_tied_subjects, 3);

        // Compute midranks for each subject and brute-force enumerate all 6^5 = 7776 permutations
        let midranks: Vec<[f64; 3]> = rows
            .iter()
            .map(|row| {
                let mut r = [0.0; 3];
                for j in 0..3 {
                    let mut less = 0usize;
                    let mut eq = 0usize;
                    for m in 0..3 {
                        if row[m] < row[j] - 1e-15 {
                            less += 1;
                        } else if (row[m] - row[j]).abs() <= 1e-15 {
                            eq += 1;
                        }
                    }
                    r[j] = less as f64 + 0.5 * (eq + 1) as f64;
                }
                r
            })
            .collect();
        let perms: [[usize; 3]; 6] = [
            [0, 1, 2],
            [0, 2, 1],
            [1, 0, 2],
            [1, 2, 0],
            [2, 0, 1],
            [2, 1, 0],
        ];
        let mut obs_l = 0.0;
        for r in &midranks {
            obs_l += r[0] + 2.0 * r[1] + 3.0 * r[2];
        }

        let mut total_count = 0usize;
        let mut ge_count = 0usize;
        let mut le_count = 0usize;
        let mut sum_l = 0.0;
        let mut sum_l2 = 0.0;
        for p0 in &perms {
            let l0 = midranks[0][p0[0]] + 2.0 * midranks[0][p0[1]] + 3.0 * midranks[0][p0[2]];
            for p1 in &perms {
                let l1 = midranks[1][p1[0]] + 2.0 * midranks[1][p1[1]] + 3.0 * midranks[1][p1[2]];
                for p2 in &perms {
                    let l2 =
                        midranks[2][p2[0]] + 2.0 * midranks[2][p2[1]] + 3.0 * midranks[2][p2[2]];
                    for p3 in &perms {
                        let l3 = midranks[3][p3[0]]
                            + 2.0 * midranks[3][p3[1]]
                            + 3.0 * midranks[3][p3[2]];
                        for p4 in &perms {
                            let l4 = midranks[4][p4[0]]
                                + 2.0 * midranks[4][p4[1]]
                                + 3.0 * midranks[4][p4[2]];
                            let l = l0 + l1 + l2 + l3 + l4;
                            total_count += 1;
                            sum_l += l;
                            sum_l2 += l * l;
                            if l >= obs_l - 1e-12 {
                                ge_count += 1;
                            }
                            if l <= obs_l + 1e-12 {
                                le_count += 1;
                            }
                        }
                    }
                }
            }
        }
        let bf_mean = sum_l / (total_count as f64);
        let bf_var = (sum_l2 / (total_count as f64)) - bf_mean * bf_mean;
        let bf_std = bf_var.sqrt();
        let bf_p_ge = (ge_count as f64) / (total_count as f64);
        let bf_p_le = (le_count as f64) / (total_count as f64);

        assert!((res.l_stat - obs_l).abs() < 1e-14);
        assert!((res.null_mean - bf_mean).abs() < 1e-12);
        assert!((res.null_var - bf_var).abs() < 1e-12);
        assert!((res.null_std - bf_std).abs() < 1e-12);
        assert!((res.p_exact_greater - bf_p_ge).abs() < 1e-14);
        assert!((res.p_exact_less - bf_p_le).abs() < 1e-14);
    }

    #[test]
    fn test_real_human_eeg_smoke_audit() {
        let res = run_full_audit(true);
        assert!(res.all_pins_verified);
        assert_eq!(res.ds005620_raw.subjects.len(), 19);
        assert_eq!(res.ds004541_raw.subjects.len(), 7);
        assert_eq!(res.sleep_edfx.subjects.len(), 12);
        assert_eq!(res.cholesky_pd_matrices_checked, 211);
        assert_eq!(res.wiener_petz_matrices_checked, 190);
        assert_eq!(res.ssa_cmi_matrices_checked, 154);
        assert_eq!(res.laminar_matrices_checked, 154);
        assert_eq!(res.corr_vs_cov_matrices_checked, 76);
        assert!(res.global_min_cholesky_diag > 0.0);
        assert!(res.global_min_cmi_ssa >= -1e-12);
        assert!(res.global_min_wiener_petz_gap >= -1e-12);
        assert!(res.global_max_wiener_f_root <= 1.0 + 1e-12);
        assert_eq!(res.total_laminar_crossings, 0);
        assert!(res.total_nopen_crossings > 0);
        assert!(res.max_corr_vs_cov_scale_err > 0.0 && res.max_corr_vs_cov_scale_err < 1e-12);
        assert_eq!(res.ds005620_raw.drop_count_margin, 18);
        assert!(res.ds005620_raw.wilcoxon_margin.p_exact_greater < 1e-4);
        assert_eq!(res.ds005620_car.drop_count_margin, 14);
        assert!(res.ds005620_car.wilcoxon_margin.p_exact_greater < 0.01);
        assert!(res.sleep_edfx.wilcoxon_6x6_wake_vs_fourier.p_exact_greater < 0.001);
        assert!(res.sleep_edfx.wilcoxon_6x6_wake_vs_time_rev.p_exact_greater < 0.001);
        // Verify exact tie-conditional Page's L on sleep_edfx 4x4 u_whole (4/12 tied subjects)
        let pu = &res.sleep_edfx.page_4x4_u_whole;
        assert_eq!(pu.n_tied_subjects, 4);
        assert!((pu.l_stat - 126.0).abs() < 1e-12);
        assert!((pu.null_var - 22.0).abs() < 1e-12);
        assert!((pu.null_std - 22.0f64.sqrt()).abs() < 1e-12);
        assert!((pu.z_score - (-18.0 / 22.0f64.sqrt())).abs() < 1e-12);
        assert!((pu.p_exact_less - (2631.0 / 136_048_896.0)).abs() < 1e-12);
        // Verify non-vacuous anatomical subset shuffles on ds004541 mean_mat_12
        for sh in [&res.ds004541_raw.shuffles, &res.ds004541_car.shuffles] {
            assert!((sh.obs_meanmat_i_lr - sh.shuf_meanmat_i_lr_mean).abs() > 1e-3);
            assert!(sh.shuf_meanmat_i_lr_std > 1e-3);
            assert!((sh.obs_meanmat_core8_b_int - sh.shuf_meanmat_core8_b_int_mean).abs() > 1e-4);
            assert!(sh.shuf_meanmat_core8_b_int_std > 1e-4);
            assert!((sh.obs_meanmat_core8_margin - sh.shuf_meanmat_core8_margin_mean).abs() > 1e-3);
            assert!(sh.shuf_meanmat_core8_margin_std > 1e-3);
        }
        // Verify scientific notation preserves tiny nonzero scale error in serialized JSON
        let json = serialize_results(&res);
        assert!(json.contains("\"max_corr_vs_cov_scale_err\": 3.71"));
    }
}
