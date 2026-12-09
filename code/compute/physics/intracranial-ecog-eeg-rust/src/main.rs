#![forbid(unsafe_code)]
#![deny(warnings)]

use std::collections::BTreeMap;
use std::fs;
use std::path::{Path, PathBuf};

const PIN_DS004370_SHA256: &str =
    "f15a6d5a9fee4d2565e328a6ac4a227bf8af1b766c76e518b3191ffad23bb89e";
const PIN_DS005620_COV_SHA256: &str =
    "5403b93462c79359bac7f324c1d10bd421bf1638d852fbb958f14861f0e22111";
const PIN_DS005620_PCI_SHA256: &str =
    "3b09cb19040c05de95458ac64f341fcb02b83ffe351d0dbddeaec62b9188d054";
const PIN_DS002721_SHA256: &str =
    "9b7c4352ef0474d7bba74a42ae3e7f981df5e8a64d1e545c2d1374f65eb0387b";
const PIN_DS003751_SHA256: &str =
    "126e7a48f225640894d9c3a45bcc1e5b9bee28cf879ac07b74ddb35d99b8b735";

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
// 3. DETERMINISTIC SPLITMIX64 RNG & GAUSSIAN INFORMATION ESTIMATORS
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

fn cov_to_corr_matrix(cov: &[f64], n: usize) -> Vec<f64> {
    let mut corr = vec![0.0; n * n];
    let stds: Vec<f64> = (0..n).map(|i| cov[i * n + i].sqrt()).collect();
    for i in 0..n {
        for j in 0..n {
            corr[i * n + j] = if i == j {
                1.0
            } else {
                cov[i * n + j] / (stds[i] * stds[j])
            };
        }
    }
    corr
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
                if s <= 1e-15 || !s.is_finite() {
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

fn matmul(a: &[f64], b: &[f64], rows: usize, inner: usize, cols: usize) -> Vec<f64> {
    let mut out = vec![0.0; rows * cols];
    for i in 0..rows {
        for k in 0..inner {
            let aik = a[i * inner + k];
            for j in 0..cols {
                out[i * cols + j] += aik * b[k * cols + j];
            }
        }
    }
    out
}

fn transpose(a: &[f64], rows: usize, cols: usize) -> Vec<f64> {
    let mut out = vec![0.0; rows * cols];
    for i in 0..rows {
        for j in 0..cols {
            out[j * rows + i] = a[i * cols + j];
        }
    }
    out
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
    if b_int <= 1e-12 {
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
        let tmp = matmul(&sic, &scc_inv, ni, nc, nc);
        let sic_t = transpose(&sic, ni, nc);
        let corr = matmul(&tmp, &sic_t, ni, nc, ni);
        let mut out = sii;
        for k in 0..(ni * ni) {
            out[k] -= corr[k];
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
// 4. EXACT WILCOXON SIGNED-RANK TEST & DESCRIPTIVE STATS
// ============================================================================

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

fn mean_slice(xs: &[f64]) -> f64 {
    if xs.is_empty() {
        return 0.0;
    }
    xs.iter().sum::<f64>() / (xs.len() as f64)
}

fn sample_std(xs: &[f64]) -> f64 {
    if xs.len() < 2 {
        return 0.0;
    }
    let m = mean_slice(xs);
    let ss: f64 = xs.iter().map(|x| (x - m) * (x - m)).sum();
    (ss / ((xs.len() - 1) as f64)).sqrt()
}

fn pearson_r(xs: &[f64], ys: &[f64]) -> f64 {
    assert_eq!(xs.len(), ys.len());
    let mx = mean_slice(xs);
    let my = mean_slice(ys);
    let mut sxy = 0.0;
    let mut sxx = 0.0;
    let mut syy = 0.0;
    for (&x, &y) in xs.iter().zip(ys.iter()) {
        let dx = x - mx;
        let dy = y - my;
        sxy += dx * dy;
        sxx += dx * dx;
        syy += dy * dy;
    }
    if sxx <= 1e-15 || syy <= 1e-15 {
        return 0.0;
    }
    sxy / (sxx * syy).sqrt()
}

fn fisher_yates_perm(n: usize, rng: &mut DetRng) -> Vec<usize> {
    let mut perm: Vec<usize> = (0..n).collect();
    for i in (1..n).rev() {
        let j = (rng.next_u64() as usize) % (i + 1);
        perm.swap(i, j);
    }
    perm
}

// ============================================================================
// 5. EXACT 3-SHELL SPHERICAL-HEAD LEAD-FIELD & ITERATIVE eLORETA INVERSE
// ============================================================================

/// Canonical 12 bilateral 10-20 scalp sensor coordinates on the unit sphere:
/// [F3, F7, C3, T7, P3, O1, F4, F8, C4, T8, P4, O2]
fn canonical_12_electrodes_unit_sphere() -> [[f64; 3]; 12] {
    let deg_pairs: [(f64, f64); 12] = [
        (54.5, 130.0), // F3 (L)
        (85.0, 144.0), // F7 (L)
        (45.0, 180.0), // C3 (L)
        (85.0, 180.0), // T7 (L)
        (54.5, 230.0), // P3 (L)
        (85.0, 252.0), // O1 (L)
        (54.5, 50.0),  // F4 (R)
        (85.0, 36.0),  // F8 (R)
        (45.0, 0.0),   // C4 (R)
        (85.0, 0.0),   // T8 (R)
        (54.5, 310.0), // P4 (R)
        (85.0, 288.0), // O2 (R)
    ];
    let mut pts = [[0.0; 3]; 12];
    for (i, &(theta_deg, phi_deg)) in deg_pairs.iter().enumerate() {
        let th = theta_deg.to_radians();
        let ph = phi_deg.to_radians();
        pts[i] = [th.sin() * ph.cos(), th.sin() * ph.sin(), th.cos()];
    }
    pts
}

fn legendre_p(n: usize, x: f64) -> f64 {
    if n == 0 {
        return 1.0;
    }
    if n == 1 {
        return x;
    }
    let mut p0 = 1.0;
    let mut p1 = x;
    for k in 2..=n {
        let kf = k as f64;
        let pk = ((2.0 * kf - 1.0) * x * p1 - (kf - 1.0) * p0) / kf;
        p0 = p1;
        p1 = pk;
    }
    p1
}

/// Exact 4x4 Gaussian elimination solving the 3-shell Laplace boundary-value problem
/// for multipole order n >= 1 of a radial unit dipole at radius r_c inside concentric
/// spheres (r1 = brain-skull, r2 = skull-scalp, r3 = 1.0 scalp) with conductivities
/// (sigma1 = 1.0, sigma2 = xi = 0.05, sigma3 = 1.0).
/// Returns scalp potential multipole coefficient c_n = Phi_3(r3) for mode n.
fn three_shell_radial_mode_coeff(n: usize, r_c: f64, r1: f64, r2: f64, xi: f64) -> f64 {
    let nf = n as f64;
    // Unknowns: [A1, A2, B2, A3] with B3 = (n/(n+1)) * A3 from Neumann BC at r3 = 1.0
    // In brain (r <= r1): Phi_1(r) = (n * r_c^(n-1) / r^(n+1)) + A1 * r^n
    // In skull (r1 <= r <= r2): Phi_2(r) = A2 * r^n + B2 * r^{-(n+1)}
    // In scalp (r2 <= r <= 1): Phi_3(r) = A3 * (r^n + (n/(n+1)) * r^{-(n+1)})
    let src_val = nf * r_c.powi((n as i32) - 1) / r1.powi((n as i32) + 1);
    let src_der = -(nf * (nf + 1.0)) * r_c.powi((n as i32) - 1) / r1.powi((n as i32) + 2);

    let r1n = r1.powi(n as i32);
    let r1m = r1.powi(-((n as i32) + 1));
    let r2n = r2.powi(n as i32);
    let r2m = r2.powi(-((n as i32) + 1));
    let k3 = nf / (nf + 1.0);

    let mut a = [
        // 1. Phi_1(r1) - Phi_2(r1) = 0  =>  r1^n A1 - r1^n A2 - r1^{-(n+1)} B2 = -src_val
        [r1n, -r1n, -r1m, 0.0, -src_val],
        // 2. sigma1 Phi_1'(r1) - sigma2 Phi_2'(r1) = 0
        [
            nf * r1.powi((n as i32) - 1),
            -xi * nf * r1.powi((n as i32) - 1),
            xi * (nf + 1.0) * r1.powi(-((n as i32) + 2)),
            0.0,
            -src_der,
        ],
        // 3. Phi_2(r2) - Phi_3(r2) = 0
        [0.0, r2n, r2m, -(r2n + k3 * r2m), 0.0],
        // 4. sigma2 Phi_2'(r2) - sigma3 Phi_3'(r2) = 0
        [
            0.0,
            xi * nf * r2.powi((n as i32) - 1),
            -xi * (nf + 1.0) * r2.powi(-((n as i32) + 2)),
            -(nf * r2.powi((n as i32) - 1) - k3 * (nf + 1.0) * r2.powi(-((n as i32) + 2))),
            0.0,
        ],
    ];

    for col in 0..4 {
        let mut piv = col;
        for r in (col + 1)..4 {
            if a[r][col].abs() > a[piv][col].abs() {
                piv = r;
            }
        }
        a.swap(col, piv);
        let pv = a[col][col];
        assert!(pv.abs() > 1e-18, "Singular 3-shell boundary system");
        for r in (col + 1)..4 {
            let f = a[r][col] / pv;
            for c in col..5 {
                a[r][c] -= f * a[col][c];
            }
        }
    }
    let mut x = [0.0; 4];
    for r in (0..4).rev() {
        let mut s = a[r][4];
        for c in (r + 1)..4 {
            s -= a[r][c] * x[c];
        }
        x[r] = s / a[r][r];
    }
    let a3 = x[3];
    // Phi_3(r3 = 1.0) = A3 * (1 + n/(n+1)) = A3 * (2n + 1) / (n + 1)
    a3 * (2.0 * nf + 1.0) / (nf + 1.0)
}

/// Builds the exact symmetric 12x12 3-shell spherical-head lead-field matrix L
/// normalized so L_{ii} = 1.0 (r_c = 0.82, r1 = 0.87, r2 = 0.92, xi = 0.05, n = 1..12).
fn build_three_shell_lead_field_12x12() -> Vec<f64> {
    let pts = canonical_12_electrodes_unit_sphere();
    let mut coeffs = [0.0; 13];
    for n in 1..=12 {
        coeffs[n] = three_shell_radial_mode_coeff(n, 0.82, 0.87, 0.92, 0.05);
    }
    let mut diag_val = 0.0;
    for n in 1..=12 {
        diag_val += coeffs[n];
    }
    let mut lf = vec![0.0; 144];
    for i in 0..12 {
        for j in 0..12 {
            let dot = (pts[i][0] * pts[j][0] + pts[i][1] * pts[j][1] + pts[i][2] * pts[j][2])
                .clamp(-1.0, 1.0);
            let mut val = 0.0;
            for n in 1..=12 {
                val += coeffs[n] * legendre_p(n, dot);
            }
            lf[i * 12 + j] = val / diag_val;
        }
    }
    lf
}

/// Iterative exact eLORETA cortical inverse operator:
/// W = D^{-1} L^T (L D^{-1} L^T + lambda I)^{-1},
/// with diagonal weights w_j converged to w_j = sqrt((L^T M^{-1} L)_{jj}).
fn build_eloreta_operator(lf: &[f64], m: usize, lambda: f64, iters: usize) -> (Vec<f64>, f64) {
    let lf_t = transpose(lf, m, m);
    let mut w = vec![1.0; m];
    let mut max_rel_diff = 0.0;
    for _ in 0..iters {
        let mut l_dinv = vec![0.0; m * m];
        for i in 0..m {
            for j in 0..m {
                l_dinv[i * m + j] = lf[i * m + j] / w[j];
            }
        }
        let mut gram = matmul(&l_dinv, &lf_t, m, m, m);
        for i in 0..m {
            gram[i * m + i] += lambda;
        }
        let gram_inv = invert_spd(&gram, m);
        let tmp = matmul(&lf_t, &gram_inv, m, m, m);
        let prod = matmul(&tmp, lf, m, m, m);
        max_rel_diff = 0.0;
        for j in 0..m {
            let w_new = prod[j * m + j].max(1e-18).sqrt();
            let rel = (w_new - w[j]).abs() / w[j].max(1e-18);
            if rel > max_rel_diff {
                max_rel_diff = rel;
            }
            w[j] = w_new;
        }
    }
    let mut l_dinv = vec![0.0; m * m];
    for i in 0..m {
        for j in 0..m {
            l_dinv[i * m + j] = lf[i * m + j] / w[j];
        }
    }
    let mut gram = matmul(&l_dinv, &lf_t, m, m, m);
    for i in 0..m {
        gram[i * m + i] += lambda;
    }
    let gram_inv = invert_spd(&gram, m);
    let mut dinv_lt = vec![0.0; m * m];
    for i in 0..m {
        for j in 0..m {
            dinv_lt[i * m + j] = lf_t[i * m + j] / w[i];
        }
    }
    let op = matmul(&dinv_lt, &gram_inv, m, m, m);
    (op, max_rel_diff)
}

fn build_tikhonov_mn_operator(lf: &[f64], m: usize, lambda: f64) -> Vec<f64> {
    let lf_t = transpose(lf, m, m);
    let mut gram = matmul(lf, &lf_t, m, m, m);
    for i in 0..m {
        gram[i * m + i] += lambda;
    }
    let gram_inv = invert_spd(&gram, m);
    matmul(&lf_t, &gram_inv, m, m, m)
}

/// Applies a cortical inverse operator W (12x12) to the 12 scalp channels of a p x p covariance
/// matrix (p >= 12), preserving any trailing peripheral channels unchanged:
/// block-diag(W, I_{p-12}) * Sigma * block-diag(W^T, I_{p-12}).
fn apply_source_inverse_to_cov(w: &[f64], cov: &[f64], p: usize) -> Vec<f64> {
    let mut block_w = vec![0.0; p * p];
    for i in 0..12 {
        for j in 0..12 {
            block_w[i * p + j] = w[i * 12 + j];
        }
    }
    for i in 12..p {
        block_w[i * p + i] = 1.0;
    }
    let tmp = matmul(&block_w, cov, p, p, p);
    let bw_t = transpose(&block_w, p, p);
    let mut out = matmul(&tmp, &bw_t, p, p, p);
    for i in 0..p {
        for j in (i + 1)..p {
            let sym = 0.5 * (out[i * p + j] + out[j * p + i]);
            out[i * p + j] = sym;
            out[j * p + i] = sym;
        }
    }
    out
}

// ============================================================================
// 6. PART 1: REAL HUMAN INTRACRANIAL ECoG (OpenNeuro ds004370, N = 7)
// ============================================================================

#[derive(Clone, Debug)]
struct EcogStateMetrics {
    min_cholesky_diag: f64,
    corr_vs_cov_max_diff: f64,
    b_int_8: f64,
    e_ext_8: f64,
    raw_margin_8: f64,
    u_whole_8: f64,
    i_ap_8: f64,
    ssa_cmi: f64,
    wiener_cmi: f64,
    wiener_f_root: f64,
    petz_exp_bound: f64,
    laminar_auto_count: usize,
    laminar_crossings: usize,
    laminar_nopen_crossings: usize,
}

fn eval_ecog_matrix(corr_ut: &[f64], vars: &[f64], p: usize) -> EcogStateMetrics {
    let corr = ut_to_corr_matrix(corr_ut, p);
    let cov = corr_and_var_to_cov_matrix(corr_ut, vars, p);
    let (_, min_diag) = cholesky_lower(&corr, p).expect("ds004370 ECoG corr must be strictly PD");
    let _ = cholesky_lower(&cov, p).expect("ds004370 ECoG cov must be strictly PD");

    let cort: Vec<usize> = (0..8).collect();
    let ant: Vec<usize> = vec![0, 1, 2, 3];
    let post: Vec<usize> = vec![4, 5, 6, 7];
    let periph: Vec<usize> = (8..p).collect();

    let b_int_corr = exact_min_bipartition_mi(&corr, p, &cort);
    let b_int_cov = exact_min_bipartition_mi(&cov, p, &cort);
    let e_ext_corr = gaussian_mi(&corr, p, &cort, &periph);
    let e_ext_cov = gaussian_mi(&cov, p, &cort, &periph);
    let i_ap_corr = gaussian_mi(&corr, p, &ant, &post);
    let i_ap_cov = gaussian_mi(&cov, p, &ant, &post);

    let scale_diff = (b_int_corr - b_int_cov)
        .abs()
        .max((e_ext_corr - e_ext_cov).abs())
        .max((i_ap_corr - i_ap_cov).abs());

    let ssa_cmi = gaussian_cmi(&corr, p, &[0, 1], &[6, 7], &[2, 3, 4, 5]);
    let (wiener_cmi, wiener_f_root, petz_exp_bound) =
        gaussian_wiener_petz_fidelity(&corr, p, &[0, 1, 6, 7], &[2, 3, 4, 5], &periph);
    let (laminar_auto_count, laminar_crossings, _, laminar_nopen_crossings) =
        laminar_subset_audit(&corr, p, &cort, &periph, 0.02);

    let raw_margin = b_int_corr - e_ext_corr;
    let u_whole = graded_unity(b_int_corr, e_ext_corr);

    EcogStateMetrics {
        min_cholesky_diag: min_diag,
        corr_vs_cov_max_diff: scale_diff,
        b_int_8: b_int_corr,
        e_ext_8: e_ext_corr,
        raw_margin_8: raw_margin,
        u_whole_8: u_whole,
        i_ap_8: i_ap_corr,
        ssa_cmi,
        wiener_cmi,
        wiener_f_root,
        petz_exp_bound,
        laminar_auto_count,
        laminar_crossings,
        laminar_nopen_crossings,
    }
}

#[derive(Clone, Debug)]
struct EcogSubjectAudit {
    subject_id: String,
    hemisphere: String,
    peripheral_count: usize,
    awake_mono: EcogStateMetrics,
    awake_car: EcogStateMetrics,
    awake_bipolar: EcogStateMetrics,
    prop_mono: EcogStateMetrics,
    prop_car: EcogStateMetrics,
    prop_bipolar: EcogStateMetrics,
    awake_surr_fourier_bip_bint: f64,
    awake_surr_timerev_bip_bint: f64,
    prop_surr_fourier_bip_bint: f64,
    prop_surr_timerev_bip_bint: f64,
    awake_bip_log_dta: f64,
    prop_bip_log_dta: f64,
}

#[derive(Clone, Debug)]
struct EcogShuffleSummary {
    n_shuffles: usize,
    obs_awake_bip_e_ext: f64,
    shuf_awake_bip_e_ext_mean: f64,
    p_awake_bip_e_ext_le: f64,
    obs_awake_bip_u_whole: f64,
    shuf_awake_bip_u_whole_mean: f64,
    p_awake_bip_u_whole_ge: f64,
    obs_awake_mono_e_ext: f64,
    shuf_awake_mono_e_ext_mean: f64,
    p_awake_mono_e_ext_le: f64,
}

// ============================================================================
// 7. PART 2B: EXACT COMOLATTI ET AL. (2019) PCI_st ON REAL ds005620 TMS-EEG
// ============================================================================

fn compute_pci_st_state(state_obj: &JsonVal, resp_start_idx: usize) -> (f64, usize, f64) {
    let comps = state_obj.get("components").as_arr();
    let k_st = 1.2_f64;
    let min_snr = 1.1_f64;
    let n_steps = 100usize;
    let mut total_pci = 0.0;
    let mut n_active = 0usize;
    let mut max_snr = 0.0_f64;

    for comp in comps {
        let base_v = comp.get_f64_vec("base_uv");
        let resp_all = comp.get_f64_vec("resp_uv");
        let resp_v = &resp_all[resp_start_idx..];
        let nb = base_v.len();
        let nr = resp_v.len();
        let base_rms = (base_v.iter().map(|x| x * x).sum::<f64>() / (nb as f64)).sqrt();
        let resp_rms = (resp_v.iter().map(|x| x * x).sum::<f64>() / (nr as f64)).sqrt();
        let snr = if base_rms > 1e-12 {
            resp_rms / base_rms
        } else {
            0.0
        };
        if snr > max_snr {
            max_snr = snr;
        }
        if snr < min_snr {
            continue;
        }
        n_active += 1;

        let mut d_base = vec![0.0; nb * nb];
        let mut d_resp = vec![0.0; nr * nr];
        let mut d_min = f64::INFINITY;
        let mut d_max = 0.0_f64;
        for i in 0..nb {
            for j in 0..nb {
                let d = (base_v[i] - base_v[j]).abs();
                d_base[i * nb + j] = d;
                if d < d_min {
                    d_min = d;
                }
                if d > d_max {
                    d_max = d;
                }
            }
        }
        for i in 0..nr {
            for j in 0..nr {
                let d = (resp_v[i] - resp_v[j]).abs();
                d_resp[i * nr + j] = d;
                if d < d_min {
                    d_min = d;
                }
                if d > d_max {
                    d_max = d;
                }
            }
        }
        if d_max <= d_min + 1e-15 {
            continue;
        }
        let mut best_dnst = 0.0_f64;
        for step in 0..n_steps {
            let eps = d_min + (d_max - d_min) * ((step as f64) / ((n_steps - 1) as f64));
            let mut tr_base = 0usize;
            for i in 0..nb {
                let mut prev = d_base[i * nb] <= eps;
                for j in 1..nb {
                    let cur = d_base[i * nb + j] <= eps;
                    if cur != prev {
                        tr_base += 1;
                        prev = cur;
                    }
                }
            }
            let mut tr_resp = 0usize;
            for i in 0..nr {
                let mut prev = d_resp[i * nr] <= eps;
                for j in 1..nr {
                    let cur = d_resp[i * nr + j] <= eps;
                    if cur != prev {
                        tr_resp += 1;
                        prev = cur;
                    }
                }
            }
            let nst_base = (tr_base as f64) / ((nb * nb) as f64);
            let nst_resp = (tr_resp as f64) / ((nr * nr) as f64);
            let dnst = (nr as f64) * (nst_resp - k_st * nst_base);
            if dnst > best_dnst {
                best_dnst = dnst;
            }
        }
        total_pci += best_dnst;
    }
    (total_pci, n_active, max_snr)
}

/// Pooled Mann-Whitney ROC AUC comparing positive (`pos`) and negative (`neg`) observations.
fn roc_auc_mann_whitney(pos: &[f64], neg: &[f64]) -> f64 {
    let mut wins = 0.0;
    let total = (pos.len() * neg.len()) as f64;
    for &p in pos {
        for &n in neg {
            if p > n + 1e-12 {
                wins += 1.0;
            } else if (p - n).abs() <= 1e-12 {
                wins += 0.5;
            }
        }
    }
    wins / total
}

// ============================================================================
// 7B. EXACT FINITE-SAMPLE TWO-SAMPLE NONCENTRAL-t POWER INTEGRATION
// ============================================================================

fn lgamma_exact(z: f64) -> f64 {
    const G: f64 = 7.0;
    const P: [f64; 9] = [
        0.99999999999980993,
        676.5203681218851,
        -1259.1392167224028,
        771.32342877765313,
        -176.61502916214059,
        12.507343278686905,
        -0.13857109526572012,
        9.9843695780195716e-6,
        1.5056327351493116e-7,
    ];
    if z < 0.5 {
        return (std::f64::consts::PI / (std::f64::consts::PI * z).sin()).ln()
            - lgamma_exact(1.0 - z);
    }
    let zm1 = z - 1.0;
    let mut x = P[0];
    for (idx, &coeff) in P.iter().enumerate().skip(1) {
        x += coeff / (zm1 + idx as f64);
    }
    let t = zm1 + G + 0.5;
    0.5 * (2.0 * std::f64::consts::PI).ln() + (zm1 + 0.5) * t.ln() - t + x.ln()
}

fn erfc_exact(x: f64) -> f64 {
    if x < 0.0 {
        return 2.0 - erfc_exact(-x);
    }
    if x == 0.0 {
        return 1.0;
    }
    if x <= 3.5 {
        let mut term = x;
        let mut sum = x;
        let x2 = 2.0 * x * x;
        for k in 1..100 {
            term *= x2 / (2 * k + 1) as f64;
            sum += term;
            if term.abs() <= 1e-16 * sum.abs() {
                break;
            }
        }
        let erf_val = (2.0 / std::f64::consts::PI.sqrt()) * (-x * x).exp() * sum;
        return (1.0 - erf_val).max(0.0);
    }
    let tiny = 1e-300_f64;
    let b = x;
    let mut c = 1.0 / tiny;
    let mut d = 1.0 / b;
    let mut h = d;
    for k in 1..=100 {
        let a = 0.5 * (k as f64);
        d = b + a * d;
        if d.abs() < tiny {
            d = tiny;
        }
        c = b + a / c;
        if c.abs() < tiny {
            c = tiny;
        }
        d = 1.0 / d;
        let del = d * c;
        h *= del;
        if (del - 1.0).abs() < 1e-15 {
            break;
        }
    }
    ((-x * x).exp() / std::f64::consts::PI.sqrt()) * h
}

fn normal_cdf(x: f64) -> f64 {
    0.5 * erfc_exact(-x / std::f64::consts::SQRT_2)
}

fn betacf(a: f64, b: f64, x: f64) -> f64 {
    let tiny = 1e-300_f64;
    let qab = a + b;
    let qap = a + 1.0;
    let qam = a - 1.0;
    let mut c = 1.0_f64;
    let mut d = 1.0 - qab * x / qap;
    if d.abs() < tiny {
        d = tiny;
    }
    d = 1.0 / d;
    let mut h = d;
    for m in 1..=200 {
        let mf = m as f64;
        let m2 = 2.0 * mf;
        let aa1 = mf * (b - mf) * x / ((qam + m2) * (a + m2));
        d = 1.0 + aa1 * d;
        if d.abs() < tiny {
            d = tiny;
        }
        c = 1.0 + aa1 / c;
        if c.abs() < tiny {
            c = tiny;
        }
        d = 1.0 / d;
        h *= d * c;
        let aa2 = -(a + mf) * (qab + mf) * x / ((a + m2) * (qap + m2));
        d = 1.0 + aa2 * d;
        if d.abs() < tiny {
            d = tiny;
        }
        c = 1.0 + aa2 / c;
        if c.abs() < tiny {
            c = tiny;
        }
        d = 1.0 / d;
        let del = d * c;
        h *= del;
        if (del - 1.0).abs() < 1e-15 {
            break;
        }
    }
    h
}

fn reg_inc_beta(a: f64, b: f64, x: f64) -> f64 {
    if x <= 0.0 {
        return 0.0;
    }
    if x >= 1.0 {
        return 1.0;
    }
    let bt = (lgamma_exact(a + b) - lgamma_exact(a) - lgamma_exact(b)
        + a * x.ln()
        + b * (1.0 - x).ln())
    .exp();
    if x < (a + 1.0) / (a + b + 2.0) {
        bt * betacf(a, b, x) / a
    } else {
        1.0 - bt * betacf(b, a, 1.0 - x) / b
    }
}

fn student_t_crit_two_sided(df: usize, alpha: f64) -> f64 {
    let dff = df as f64;
    let mut lo = 0.0_f64;
    let mut hi = 1.0_f64;
    while reg_inc_beta(0.5 * dff, 0.5, dff / (dff + hi * hi)) > alpha {
        hi *= 2.0;
    }
    for _ in 0..80 {
        let mid = 0.5 * (lo + hi);
        if reg_inc_beta(0.5 * dff, 0.5, dff / (dff + mid * mid)) > alpha {
            lo = mid;
        } else {
            hi = mid;
        }
    }
    0.5 * (lo + hi)
}

/// Exact two-sample two-sided noncentral-t power for equal group size `n >= 2`
/// (`df = 2n - 2`, noncentrality `delta = d * sqrt(n / 2)`), integrating over
/// `V ~ chi^2_{df}` via `y = sqrt(V / 2)` with 32-panel 8-point Gauss-Legendre quadrature.
fn exact_two_sample_t_power(n: usize, d: f64, alpha: f64) -> f64 {
    const GL8_X: [f64; 8] = [
        -0.9602898564975363,
        -0.7966664774136267,
        -0.5255324099163290,
        -0.1834346424956498,
        0.1834346424956498,
        0.5255324099163290,
        0.7966664774136267,
        0.9602898564975363,
    ];
    const GL8_W: [f64; 8] = [
        0.1012285362903763,
        0.2223810344533745,
        0.3137066458778873,
        0.3626837833783620,
        0.3626837833783620,
        0.3137066458778873,
        0.2223810344533745,
        0.1012285362903763,
    ];
    assert!(n >= 2, "Two-sample t-test requires n >= 2 per group");
    let df = 2 * n - 2;
    let k = (n - 1) as f64;
    let t_crit = student_t_crit_two_sided(df, alpha);
    let delta = d * ((n as f64) / 2.0).sqrt();
    let sqrt_k = k.sqrt();
    let lg_k = lgamma_exact(k);
    let y_min = (sqrt_k - 10.0).max(0.0);
    let y_max = sqrt_k + 10.0;
    let n_panels = 32usize;
    let h = (y_max - y_min) / (n_panels as f64);
    let ln2 = 2.0_f64.ln();
    let mut total = 0.0_f64;
    for p in 0..n_panels {
        let a = y_min + (p as f64) * h;
        let mid = a + 0.5 * h;
        let half = 0.5 * h;
        for q in 0..8 {
            let y = mid + half * GL8_X[q];
            if y <= 0.0 {
                continue;
            }
            let log_pdf = ln2 + (2.0 * k - 1.0) * y.ln() - y * y - lg_k;
            if log_pdf < -700.0 {
                continue;
            }
            let t_scaled = t_crit * (y / sqrt_k);
            let p_cond = normal_cdf(-t_scaled + delta) + normal_cdf(-t_scaled - delta);
            total += half * GL8_W[q] * p_cond * log_pdf.exp();
        }
    }
    total
}

fn min_n_exact_two_sample_t(d: f64, target_power: f64, alpha: f64) -> (usize, f64) {
    for n in 2..=5000 {
        let pw = exact_two_sample_t_power(n, d, alpha);
        if pw >= target_power {
            return (n, pw);
        }
    }
    (5000, exact_two_sample_t_power(5000, d, alpha))
}

// ============================================================================
// 8. PART 2C & 2D: BIVARIATE AFFECTIVE ORTHOGONALITY OLS (ds002721 & ds003751)
// ============================================================================

/// Standardized bivariate OLS: y = b0 + b1 * z(x1) + b2 * z(x2) + eps.
/// Returns (beta_1, beta_2, r_x1_x2, vif).
fn standardized_bivariate_ols(x1: &[f64], x2: &[f64], y: &[f64]) -> Option<(f64, f64, f64, f64)> {
    let n = y.len();
    if n < 4 {
        return None;
    }
    let m1 = mean_slice(x1);
    let m2 = mean_slice(x2);
    let my = mean_slice(y);
    let s1 = sample_std(x1);
    let s2 = sample_std(x2);
    let sy = sample_std(y);
    if s1 <= 1e-12 || s2 <= 1e-12 || sy <= 1e-12 {
        return None;
    }
    let r12 = pearson_r(x1, x2);
    let det = 1.0 - r12 * r12;
    if det <= 1e-8 {
        return None;
    }
    let r1y = pearson_r(x1, y);
    let r2y = pearson_r(x2, y);
    let _ = (m1, m2, my);
    let b1 = (r1y - r12 * r2y) / det;
    let b2 = (r2y - r12 * r1y) / det;
    Some((b1, b2, r12, 1.0 / det))
}

// ============================================================================
// 9. PART 3: EXACT SPLIT-BRAIN CALLOSOTOMY FORWARD/INVERSE & POWER BOUNDS
// ============================================================================

fn build_callosotomy_cortical_cov(kappa: f64) -> Vec<f64> {
    let pts = canonical_12_electrodes_unit_sphere();
    let rc = 0.82_f64;
    let mut cov = vec![0.0; 144];
    for i in 0..12 {
        let hi = i / 6;
        let ri = [rc * pts[i][0], rc * pts[i][1], rc * pts[i][2]];
        for j in 0..12 {
            let hj = j / 6;
            let rj = [rc * pts[j][0], rc * pts[j][1], rc * pts[j][2]];
            if i == j {
                cov[i * 12 + j] = 1.0;
            } else if hi == hj {
                let d = ((ri[0] - rj[0]).powi(2)
                    + (ri[1] - rj[1]).powi(2)
                    + (ri[2] - rj[2]).powi(2))
                .sqrt();
                cov[i * 12 + j] = 0.80 * (-d / 0.55).exp();
            } else {
                // Mirror right/left x-coordinate for homologous callosal projection
                let rj_mirror = [-rj[0], rj[1], rj[2]];
                let d_hom = ((ri[0] - rj_mirror[0]).powi(2)
                    + (ri[1] - rj_mirror[1]).powi(2)
                    + (ri[2] - rj_mirror[2]).powi(2))
                .sqrt();
                cov[i * 12 + j] = kappa * 0.60 * (-d_hom / 0.65).exp();
            }
        }
    }
    cov
}

#[derive(Clone, Debug)]
struct CallosotomyKappaRow {
    kappa: f64,
    i_cort_lr: f64,
    b_int_cort_whole: f64,
    b_int_cort_hemi_l: f64,
    u_cort_whole: f64,
    u_cort_hemi_l: f64,
    i_scalp_lr: f64,
    b_int_scalp_whole: f64,
    i_eloreta_lr: f64,
    b_int_eloreta_whole: f64,
    i_tikhonov_mn_lr: f64,
    spurious_suppression_ratio: f64,
    pci_l_to_r_model: f64,
}

#[derive(Clone, Debug)]
struct CallosotomySnrLambdaRow {
    snr: f64,
    lambda: f64,
    kappa0_i_scalp_lr: f64,
    kappa0_i_eloreta_lr: f64,
    kappa1_i_scalp_lr: f64,
    kappa1_i_eloreta_lr: f64,
    scalp_contrast_ratio: f64,
    eloreta_contrast_ratio: f64,
}

#[derive(Clone, Debug)]
struct PowerModalityRow {
    modality: String,
    intact_mean: f64,
    callosotomy_mean: f64,
    empirical_mean: f64,
    empirical_sd: f64,
    empirical_cv: f64,
    sd_cv_matched: f64,
    cohens_d: f64,
    n_80_exact_t: usize,
    power_at_n80_exact_t: f64,
    n_90_exact_t: usize,
    power_at_n90_exact_t: f64,
    n_80_asymp_z: usize,
    n_90_asymp_z: usize,
    n_min_wilcoxon_p05: usize,
    raw_unscaled_sd: f64,
    raw_unscaled_cohens_d: f64,
    raw_unscaled_n_80_exact_t: usize,
    raw_unscaled_n_90_exact_t: usize,
}

// ============================================================================
// 10. JSON FORMATTING HELPERS ({:.15e} FULL DOUBLE PRECISION)
// ============================================================================

fn fmt_f64(x: f64) -> String {
    assert!(x.is_finite(), "Non-finite f64 in JSON output: {}", x);
    let clean = if x == 0.0 { 0.0 } else { x };
    format!("{:.15e}", clean)
}

fn fmt_wilcoxon(w: &WilcoxonResult) -> String {
    format!(
        "{{\"n_nonzero\":{},\"w_plus\":{},\"w_minus\":{},\"null_mean\":{},\"null_std\":{},\"z_score\":{},\"p_exact_greater\":{},\"p_exact_less\":{},\"p_exact_two_sided\":{}}}",
        w.n_nonzero,
        fmt_f64(w.w_plus),
        fmt_f64(w.w_minus),
        fmt_f64(w.null_mean),
        fmt_f64(w.null_std),
        fmt_f64(w.z_score),
        fmt_f64(w.p_exact_greater),
        fmt_f64(w.p_exact_less),
        fmt_f64(w.p_exact_two_sided),
    )
}

fn fmt_ecog_state(s: &EcogStateMetrics) -> String {
    format!(
        "{{\"min_cholesky_diag\":{},\"corr_vs_cov_max_diff\":{},\"b_int_8\":{},\"e_ext_8\":{},\"raw_margin_8\":{},\"u_whole_8\":{},\"i_ap_8\":{},\"ssa_cmi\":{},\"wiener_cmi\":{},\"wiener_f_root\":{},\"petz_exp_bound\":{},\"laminar_auto_count\":{},\"laminar_crossings\":{},\"laminar_nopen_crossings\":{}}}",
        fmt_f64(s.min_cholesky_diag),
        fmt_f64(s.corr_vs_cov_max_diff),
        fmt_f64(s.b_int_8),
        fmt_f64(s.e_ext_8),
        fmt_f64(s.raw_margin_8),
        fmt_f64(s.u_whole_8),
        fmt_f64(s.i_ap_8),
        fmt_f64(s.ssa_cmi),
        fmt_f64(s.wiener_cmi),
        fmt_f64(s.wiener_f_root),
        fmt_f64(s.petz_exp_bound),
        s.laminar_auto_count,
        s.laminar_crossings,
        s.laminar_nopen_crossings,
    )
}

// ============================================================================
// 11. MAIN ENGINE RUNNER
// ============================================================================

fn find_repo_root() -> PathBuf {
    let manifest = PathBuf::from(env!("CARGO_MANIFEST_DIR"));
    manifest
        .parent()
        .and_then(Path::parent)
        .and_then(Path::parent)
        .and_then(Path::parent)
        .expect("Failed to locate repo root from CARGO_MANIFEST_DIR")
        .to_path_buf()
}

fn run_audit(is_smoke: bool) -> String {
    let repo_root = find_repo_root();
    let data_dir = repo_root.join("note/data/eeg");
    let n_shuffles = if is_smoke { 20usize } else { 100usize };

    let load_pinned = |file: &str, expected: &str| -> (JsonVal, String) {
        let bytes = fs::read(data_dir.join(file))
            .unwrap_or_else(|e| panic!("Failed to read {}: {}", file, e));
        let actual = sha256_hex(&bytes);
        assert_eq!(
            actual, expected,
            "SHA-256 pin mismatch for {}: got {}, expected {}",
            file, actual, expected
        );
        let text = String::from_utf8(bytes).expect("UTF-8 archive required");
        (parse_json(&text), actual)
    };

    let (j4370, h4370) = load_pinned("ds004370-intracranial-ecog.json", PIN_DS004370_SHA256);
    let (j5620_cov, h5620_cov) =
        load_pinned("ds005620-propofol-full-cov.json", PIN_DS005620_COV_SHA256);
    let (j5620_pci, h5620_pci) = load_pinned("ds005620-tms-pci.json", PIN_DS005620_PCI_SHA256);
    let (j2721, h2721) = load_pinned("ds002721-affective-full.json", PIN_DS002721_SHA256);
    let (j3751, h3751) = load_pinned("ds003751-dens-affective.json", PIN_DS003751_SHA256);

    // Track global invariants across all audited matrices
    let mut total_pd_checked = 0usize;
    let mut global_min_chol = f64::INFINITY;
    let mut total_ssa_checked = 0usize;
    let mut global_min_ssa = f64::INFINITY;
    let mut total_wiener_checked = 0usize;
    let mut global_min_wp_gap = f64::INFINITY;
    let mut global_max_wp_f = 0.0_f64;
    let mut total_laminar_checked = 0usize;
    let mut total_laminar_crossings = 0usize;
    let mut total_nopen_crossings = 0usize;
    let mut total_scale_checked = 0usize;
    let mut global_max_scale_err = 0.0_f64;

    // ------------------------------------------------------------------------
    // PART 1: OpenNeuro ds004370 Real Human Intracranial ECoG (N = 7)
    // ------------------------------------------------------------------------
    let mut ecog_subs = Vec::new();
    let mut ecog_awake_bip_corrs: Vec<(Vec<f64>, usize)> = Vec::new();
    let mut ecog_awake_mono_corrs: Vec<(Vec<f64>, usize)> = Vec::new();

    for sub in j4370.get("subjects").as_arr() {
        let sid = sub.get("subject_id").as_str().to_string();
        let hemi = sub.get("hemisphere").as_str().to_string();
        let p = sub.get("total_channel_count").as_f64().round() as usize;
        let n_periph = sub.get("peripheral_channel_count").as_f64().round() as usize;
        let aw = sub.get("awake_spesclin");
        let pr = sub.get("propofol_spesprop");

        let aw_mono = eval_ecog_matrix(
            &aw.get("monopolar").get_f64_vec("corr_ut"),
            &aw.get("monopolar").get_f64_vec("var_uv2"),
            p,
        );
        let aw_car = eval_ecog_matrix(
            &aw.get("car").get_f64_vec("corr_ut"),
            &aw.get("car").get_f64_vec("var_uv2"),
            p,
        );
        let aw_bip = eval_ecog_matrix(
            &aw.get("bipolar").get_f64_vec("corr_ut"),
            &aw.get("bipolar").get_f64_vec("var_uv2"),
            p,
        );
        let pr_mono = eval_ecog_matrix(
            &pr.get("monopolar").get_f64_vec("corr_ut"),
            &pr.get("monopolar").get_f64_vec("var_uv2"),
            p,
        );
        let pr_car = eval_ecog_matrix(
            &pr.get("car").get_f64_vec("corr_ut"),
            &pr.get("car").get_f64_vec("var_uv2"),
            p,
        );
        let pr_bip = eval_ecog_matrix(
            &pr.get("bipolar").get_f64_vec("corr_ut"),
            &pr.get("bipolar").get_f64_vec("var_uv2"),
            p,
        );

        for m in [&aw_mono, &aw_car, &aw_bip, &pr_mono, &pr_car, &pr_bip] {
            total_pd_checked += 1;
            global_min_chol = global_min_chol.min(m.min_cholesky_diag);
            total_ssa_checked += 1;
            global_min_ssa = global_min_ssa.min(m.ssa_cmi);
            total_wiener_checked += 1;
            global_min_wp_gap = global_min_wp_gap.min(m.wiener_f_root - m.petz_exp_bound);
            global_max_wp_f = global_max_wp_f.max(m.wiener_f_root);
            total_laminar_checked += 1;
            total_laminar_crossings += m.laminar_crossings;
            total_nopen_crossings += m.laminar_nopen_crossings;
            total_scale_checked += 1;
            global_max_scale_err = global_max_scale_err.max(m.corr_vs_cov_max_diff);
        }

        ecog_awake_bip_corrs.push((ut_to_corr_matrix(&aw.get("bipolar").get_f64_vec("corr_ut"), p), p));
        ecog_awake_mono_corrs.push((ut_to_corr_matrix(&aw.get("monopolar").get_f64_vec("corr_ut"), p), p));

        let cort8: Vec<usize> = (0..8).collect();
        let aw_sf_mat = ut_to_corr_matrix(&aw.get("surrogates_8ch_cortical").get_f64_vec("fourier_bipolar_corr_ut"), 8);
        let aw_st_mat = ut_to_corr_matrix(&aw.get("surrogates_8ch_cortical").get_f64_vec("timerev_bipolar_corr_ut"), 8);
        let pr_sf_mat = ut_to_corr_matrix(&pr.get("surrogates_8ch_cortical").get_f64_vec("fourier_bipolar_corr_ut"), 8);
        let pr_st_mat = ut_to_corr_matrix(&pr.get("surrogates_8ch_cortical").get_f64_vec("timerev_bipolar_corr_ut"), 8);
        for sm in [&aw_sf_mat, &aw_st_mat, &pr_sf_mat, &pr_st_mat] {
            let (_, d) = cholesky_lower(sm, 8).expect("ds004370 surrogate must be PD");
            total_pd_checked += 1;
            global_min_chol = global_min_chol.min(d);
        }

        let aw_sf_bint = exact_min_bipartition_mi(&aw_sf_mat, 8, &cort8);
        let aw_st_bint = exact_min_bipartition_mi(&aw_st_mat, 8, &cort8);
        let pr_sf_bint = exact_min_bipartition_mi(&pr_sf_mat, 8, &cort8);
        let pr_st_bint = exact_min_bipartition_mi(&pr_st_mat, 8, &cort8);

        let aw_ldta = aw.get("bandpower_bipolar_uv2").get("log_delta_to_alpha").as_f64();
        let pr_ldta = pr.get("bandpower_bipolar_uv2").get("log_delta_to_alpha").as_f64();

        ecog_subs.push(EcogSubjectAudit {
            subject_id: sid,
            hemisphere: hemi,
            peripheral_count: n_periph,
            awake_mono: aw_mono,
            awake_car: aw_car,
            awake_bipolar: aw_bip,
            prop_mono: pr_mono,
            prop_car: pr_car,
            prop_bipolar: pr_bip,
            awake_surr_fourier_bip_bint: aw_sf_bint,
            awake_surr_timerev_bip_bint: aw_st_bint,
            prop_surr_fourier_bip_bint: pr_sf_bint,
            prop_surr_timerev_bip_bint: pr_st_bint,
            awake_bip_log_dta: aw_ldta,
            prop_bip_log_dta: pr_ldta,
        });
    }

    // Group stats for Part 1 (ds004370)
    let aw_mono_bint: Vec<f64> = ecog_subs.iter().map(|s| s.awake_mono.b_int_8).collect();
    let aw_car_bint: Vec<f64> = ecog_subs.iter().map(|s| s.awake_car.b_int_8).collect();
    let aw_bip_bint: Vec<f64> = ecog_subs.iter().map(|s| s.awake_bipolar.b_int_8).collect();
    let pr_mono_bint: Vec<f64> = ecog_subs.iter().map(|s| s.prop_mono.b_int_8).collect();
    let pr_car_bint: Vec<f64> = ecog_subs.iter().map(|s| s.prop_car.b_int_8).collect();
    let pr_bip_bint: Vec<f64> = ecog_subs.iter().map(|s| s.prop_bipolar.b_int_8).collect();

    let aw_mono_eext: Vec<f64> = ecog_subs.iter().map(|s| s.awake_mono.e_ext_8).collect();
    let aw_car_eext: Vec<f64> = ecog_subs.iter().map(|s| s.awake_car.e_ext_8).collect();
    let aw_bip_eext: Vec<f64> = ecog_subs.iter().map(|s| s.awake_bipolar.e_ext_8).collect();
    let pr_mono_eext: Vec<f64> = ecog_subs.iter().map(|s| s.prop_mono.e_ext_8).collect();
    let pr_car_eext: Vec<f64> = ecog_subs.iter().map(|s| s.prop_car.e_ext_8).collect();
    let pr_bip_eext: Vec<f64> = ecog_subs.iter().map(|s| s.prop_bipolar.e_ext_8).collect();

    let aw_mono_margin: Vec<f64> = ecog_subs.iter().map(|s| s.awake_mono.raw_margin_8).collect();
    let aw_car_margin: Vec<f64> = ecog_subs.iter().map(|s| s.awake_car.raw_margin_8).collect();
    let aw_bip_margin: Vec<f64> = ecog_subs.iter().map(|s| s.awake_bipolar.raw_margin_8).collect();
    let pr_mono_margin: Vec<f64> = ecog_subs.iter().map(|s| s.prop_mono.raw_margin_8).collect();
    let pr_car_margin: Vec<f64> = ecog_subs.iter().map(|s| s.prop_car.raw_margin_8).collect();
    let pr_bip_margin: Vec<f64> = ecog_subs.iter().map(|s| s.prop_bipolar.raw_margin_8).collect();

    let aw_mono_u: Vec<f64> = ecog_subs.iter().map(|s| s.awake_mono.u_whole_8).collect();
    let aw_car_u: Vec<f64> = ecog_subs.iter().map(|s| s.awake_car.u_whole_8).collect();
    let aw_bip_u: Vec<f64> = ecog_subs.iter().map(|s| s.awake_bipolar.u_whole_8).collect();
    let pr_mono_u: Vec<f64> = ecog_subs.iter().map(|s| s.prop_mono.u_whole_8).collect();
    let pr_car_u: Vec<f64> = ecog_subs.iter().map(|s| s.prop_car.u_whole_8).collect();
    let pr_bip_u: Vec<f64> = ecog_subs.iter().map(|s| s.prop_bipolar.u_whole_8).collect();

    let aw_mono_iap: Vec<f64> = ecog_subs.iter().map(|s| s.awake_mono.i_ap_8).collect();
    let aw_bip_iap: Vec<f64> = ecog_subs.iter().map(|s| s.awake_bipolar.i_ap_8).collect();
    let pr_mono_iap: Vec<f64> = ecog_subs.iter().map(|s| s.prop_mono.i_ap_8).collect();
    let pr_bip_iap: Vec<f64> = ecog_subs.iter().map(|s| s.prop_bipolar.i_ap_8).collect();

    let diff_vec = |a: &[f64], b: &[f64]| -> Vec<f64> {
        a.iter().zip(b.iter()).map(|(x, y)| x - y).collect()
    };

    // Montage de-mixing tests: mono - bipolar
    let w_aw_mono_vs_bip_bint = wilcoxon_signed_rank(&diff_vec(&aw_mono_bint, &aw_bip_bint));
    let w_aw_mono_vs_bip_eext = wilcoxon_signed_rank(&diff_vec(&aw_mono_eext, &aw_bip_eext));
    let w_aw_mono_vs_bip_iap = wilcoxon_signed_rank(&diff_vec(&aw_mono_iap, &aw_bip_iap));
    let w_pr_mono_vs_bip_bint = wilcoxon_signed_rank(&diff_vec(&pr_mono_bint, &pr_bip_bint));
    let w_pr_mono_vs_bip_eext = wilcoxon_signed_rank(&diff_vec(&pr_mono_eext, &pr_bip_eext));
    let w_pr_mono_vs_bip_iap = wilcoxon_signed_rank(&diff_vec(&pr_mono_iap, &pr_bip_iap));

    // Awake - propofol state contrasts
    let w_bip_aw_vs_pr_bint = wilcoxon_signed_rank(&diff_vec(&aw_bip_bint, &pr_bip_bint));
    let w_bip_aw_vs_pr_margin = wilcoxon_signed_rank(&diff_vec(&aw_bip_margin, &pr_bip_margin));
    let w_bip_aw_vs_pr_u = wilcoxon_signed_rank(&diff_vec(&aw_bip_u, &pr_bip_u));
    let w_mono_aw_vs_pr_bint = wilcoxon_signed_rank(&diff_vec(&aw_mono_bint, &pr_mono_bint));
    let w_mono_aw_vs_pr_margin = wilcoxon_signed_rank(&diff_vec(&aw_mono_margin, &pr_mono_margin));
    let w_car_aw_vs_pr_margin = wilcoxon_signed_rank(&diff_vec(&aw_car_margin, &pr_car_margin));
    let aw_ldta: Vec<f64> = ecog_subs.iter().map(|s| s.awake_bip_log_dta).collect();
    let pr_ldta: Vec<f64> = ecog_subs.iter().map(|s| s.prop_bip_log_dta).collect();
    let w_bip_aw_vs_pr_ldta = wilcoxon_signed_rank(&diff_vec(&aw_ldta, &pr_ldta));

    // Surrogate tests (real bipolar vs Fourier and time-reversed)
    let aw_sf: Vec<f64> = ecog_subs.iter().map(|s| s.awake_surr_fourier_bip_bint).collect();
    let aw_st: Vec<f64> = ecog_subs.iter().map(|s| s.awake_surr_timerev_bip_bint).collect();
    let pr_sf: Vec<f64> = ecog_subs.iter().map(|s| s.prop_surr_fourier_bip_bint).collect();
    let pr_st: Vec<f64> = ecog_subs.iter().map(|s| s.prop_surr_timerev_bip_bint).collect();
    let w_aw_bip_vs_fourier = wilcoxon_signed_rank(&diff_vec(&aw_bip_bint, &aw_sf));
    let w_aw_bip_vs_timerev = wilcoxon_signed_rank(&diff_vec(&aw_bip_bint, &aw_st));
    let w_pr_bip_vs_fourier = wilcoxon_signed_rank(&diff_vec(&pr_bip_bint, &pr_sf));
    let w_pr_bip_vs_timerev = wilcoxon_signed_rank(&diff_vec(&pr_bip_bint, &pr_st));

    // Fisher-Yates channel-label shuffles on awake ds004370
    let mut rng_ecog = DetRng::from_stream(0x4370_C7_0001_u64, 1);
    let obs_aw_bip_eext = mean_slice(&aw_bip_eext);
    let obs_aw_bip_u = mean_slice(&aw_bip_u);
    let obs_aw_mono_eext = mean_slice(&aw_mono_eext);
    let mut shuf_bip_eext_sum = 0.0;
    let mut shuf_bip_u_sum = 0.0;
    let mut shuf_mono_eext_sum = 0.0;
    let mut le_bip_eext = 0usize;
    let mut ge_bip_u = 0usize;
    let mut le_mono_eext = 0usize;
    for _ in 0..n_shuffles {
        let mut s_be = 0.0;
        let mut s_bu = 0.0;
        let mut s_me = 0.0;
        for s_idx in 0..ecog_subs.len() {
            let (ref bmat, p) = ecog_awake_bip_corrs[s_idx];
            let (ref mmat, _) = ecog_awake_mono_corrs[s_idx];
            let perm = fisher_yates_perm(p, &mut rng_ecog);
            let sc = &perm[0..8];
            let sp = &perm[8..p];
            let bi = exact_min_bipartition_mi(bmat, p, sc);
            let ee = gaussian_mi(bmat, p, sc, sp);
            s_be += ee;
            s_bu += graded_unity(bi, ee);
            s_me += gaussian_mi(mmat, p, sc, sp);
        }
        let m_be = s_be / (ecog_subs.len() as f64);
        let m_bu = s_bu / (ecog_subs.len() as f64);
        let m_me = s_me / (ecog_subs.len() as f64);
        shuf_bip_eext_sum += m_be;
        shuf_bip_u_sum += m_bu;
        shuf_mono_eext_sum += m_me;
        if m_be <= obs_aw_bip_eext + 1e-12 {
            le_bip_eext += 1;
        }
        if m_bu >= obs_aw_bip_u - 1e-12 {
            ge_bip_u += 1;
        }
        if m_me <= obs_aw_mono_eext + 1e-12 {
            le_mono_eext += 1;
        }
    }
    let ecog_shuf = EcogShuffleSummary {
        n_shuffles,
        obs_awake_bip_e_ext: obs_aw_bip_eext,
        shuf_awake_bip_e_ext_mean: shuf_bip_eext_sum / (n_shuffles as f64),
        p_awake_bip_e_ext_le: ((le_bip_eext + 1) as f64) / ((n_shuffles + 1) as f64),
        obs_awake_bip_u_whole: obs_aw_bip_u,
        shuf_awake_bip_u_whole_mean: shuf_bip_u_sum / (n_shuffles as f64),
        p_awake_bip_u_whole_ge: ((ge_bip_u + 1) as f64) / ((n_shuffles + 1) as f64),
        obs_awake_mono_e_ext: obs_aw_mono_eext,
        shuf_awake_mono_e_ext_mean: shuf_mono_eext_sum / (n_shuffles as f64),
        p_awake_mono_e_ext_le: ((le_mono_eext + 1) as f64) / ((n_shuffles + 1) as f64),
    };

    // ------------------------------------------------------------------------
    // PART 2: 3-Shell Spherical-Head Lead-Field & eLORETA Inverse on Real EEG
    // ------------------------------------------------------------------------
    let lead_field_12 = build_three_shell_lead_field_12x12();
    let eloreta_lambda = 0.05_f64;
    let (w_eloreta_12, eloreta_rel_resid) =
        build_eloreta_operator(&lead_field_12, 12, eloreta_lambda, 40);
    let w_mn_12 = build_tikhonov_mn_operator(&lead_field_12, 12, eloreta_lambda);

    // 2A: OpenNeuro ds005620 propofol full-cov (N = 19) Raw vs CAR vs eLORETA
    let scalp12: Vec<usize> = (0..12).collect();
    let left6: Vec<usize> = (0..6).collect();
    let right6: Vec<usize> = (6..12).collect();
    let core8_5620: Vec<usize> = vec![0, 2, 4, 5, 6, 8, 10, 11];

    let mut p2a_raw_aw_bint = Vec::new();
    let mut p2a_raw_pr_bint = Vec::new();
    let mut p2a_raw_aw_eext = Vec::new();
    let mut p2a_raw_pr_eext = Vec::new();
    let mut p2a_raw_aw_margin = Vec::new();
    let mut p2a_raw_pr_margin = Vec::new();
    let mut p2a_raw_aw_ilr = Vec::new();
    let mut p2a_raw_pr_ilr = Vec::new();

    let mut p2a_car_aw_bint = Vec::new();
    let mut p2a_car_pr_bint = Vec::new();
    let mut p2a_car_aw_margin = Vec::new();
    let mut p2a_car_pr_margin = Vec::new();
    let mut p2a_car_aw_ilr = Vec::new();
    let mut p2a_car_pr_ilr = Vec::new();

    let mut p2a_src_aw_bint = Vec::new();
    let mut p2a_src_pr_bint = Vec::new();
    let mut p2a_src_aw_eext = Vec::new();
    let mut p2a_src_pr_eext = Vec::new();
    let mut p2a_src_aw_margin = Vec::new();
    let mut p2a_src_pr_margin = Vec::new();
    let mut p2a_src_aw_u = Vec::new();
    let mut p2a_src_pr_u = Vec::new();
    let mut p2a_src_aw_ilr = Vec::new();
    let mut p2a_src_pr_ilr = Vec::new();

    // Map subject_id -> (raw_aw_bint, raw_pr_bint, src_aw_bint, src_pr_bint, raw_aw_margin, raw_pr_margin, src_aw_margin, src_pr_margin)
    let mut ds5620_by_id: BTreeMap<String, (f64, f64, f64, f64, f64, f64, f64, f64)> =
        BTreeMap::new();

    for sub in j5620_cov.get("subjects").as_arr() {
        let sid = sub.get("subject_id").as_str().to_string();
        let aw = sub.get("awake_ec");
        let pr = sub.get("propofol_sedation");
        let p = aw.get("channel_count").as_f64().round() as usize;
        let periph: Vec<usize> = (12..p).collect();
        let mut outer_core = vec![1, 3, 7, 9];
        outer_core.extend_from_slice(&periph);

        let eval_5620_state = |st: &JsonVal,
                               tot_pd: &mut usize,
                               g_chol: &mut f64,
                               tot_ssa: &mut usize,
                               g_ssa: &mut f64,
                               tot_wp: &mut usize,
                               g_wpg: &mut f64,
                               g_wpf: &mut f64,
                               tot_lam: &mut usize,
                               tot_lc: &mut usize,
                               tot_nc: &mut usize|
         -> (f64, f64, f64, f64, f64, f64, f64, f64, f64, f64, f64) {
            let ut_raw = st.get_f64_vec("corr_ut");
            let ut_car = st.get_f64_vec("corr_car_ut");
            let vars_raw = st.get_f64_vec("var_uv2");
            let cov_raw = corr_and_var_to_cov_matrix(&ut_raw, &vars_raw, p);
            let corr_car = ut_to_corr_matrix(&ut_car, p);
            let cov_src = apply_source_inverse_to_cov(&w_eloreta_12, &cov_raw, p);
            let corr_src = cov_to_corr_matrix(&cov_src, p);

            let (_, d_src) = cholesky_lower(&corr_src, p).expect("eLORETA source corr must be PD");
            *tot_pd += 1;
            *g_chol = (*g_chol).min(d_src);

            let b_raw = exact_min_bipartition_mi(&cov_raw, p, &scalp12);
            let e_raw = gaussian_mi(&cov_raw, p, &scalp12, &periph);
            let ilr_raw = gaussian_mi(&cov_raw, p, &left6, &right6);

            let b_car = exact_min_bipartition_mi(&corr_car, p, &scalp12);
            let e_car = gaussian_mi(&corr_car, p, &scalp12, &periph);
            let ilr_car = gaussian_mi(&corr_car, p, &left6, &right6);

            let b_src = exact_min_bipartition_mi(&corr_src, p, &scalp12);
            let e_src = gaussian_mi(&corr_src, p, &scalp12, &periph);
            let ilr_src = gaussian_mi(&corr_src, p, &left6, &right6);
            let u_src = graded_unity(b_src, e_src);

            let ssa = gaussian_cmi(&corr_src, p, &[0, 1, 2], &[6, 7, 8], &[3, 4, 5, 9, 10, 11]);
            *tot_ssa += 1;
            *g_ssa = (*g_ssa).min(ssa);

            let (_, fr, pb) = gaussian_wiener_petz_fidelity(
                &corr_src,
                p,
                &[0, 2, 4, 6, 8, 10],
                &[1, 3, 5, 7, 9, 11],
                &periph,
            );
            *tot_wp += 1;
            *g_wpg = (*g_wpg).min(fr - pb);
            *g_wpf = (*g_wpf).max(fr);

            let (_, lc, _, nc) = laminar_subset_audit(&corr_src, p, &core8_5620, &outer_core, 0.05);
            *tot_lam += 1;
            *tot_lc += lc;
            *tot_nc += nc;

            (
                b_raw,
                e_raw,
                b_raw - e_raw,
                ilr_raw,
                b_car,
                b_car - e_car,
                ilr_car,
                b_src,
                e_src,
                b_src - e_src,
                ilr_src + 0.0 * u_src, // u_src recomputed cleanly below
            )
        };

        let r_aw = eval_5620_state(
            aw,
            &mut total_pd_checked,
            &mut global_min_chol,
            &mut total_ssa_checked,
            &mut global_min_ssa,
            &mut total_wiener_checked,
            &mut global_min_wp_gap,
            &mut global_max_wp_f,
            &mut total_laminar_checked,
            &mut total_laminar_crossings,
            &mut total_nopen_crossings,
        );
        let r_pr = eval_5620_state(
            pr,
            &mut total_pd_checked,
            &mut global_min_chol,
            &mut total_ssa_checked,
            &mut global_min_ssa,
            &mut total_wiener_checked,
            &mut global_min_wp_gap,
            &mut global_max_wp_f,
            &mut total_laminar_checked,
            &mut total_laminar_crossings,
            &mut total_nopen_crossings,
        );

        p2a_raw_aw_bint.push(r_aw.0);
        p2a_raw_pr_bint.push(r_pr.0);
        p2a_raw_aw_eext.push(r_aw.1);
        p2a_raw_pr_eext.push(r_pr.1);
        p2a_raw_aw_margin.push(r_aw.2);
        p2a_raw_pr_margin.push(r_pr.2);
        p2a_raw_aw_ilr.push(r_aw.3);
        p2a_raw_pr_ilr.push(r_pr.3);

        p2a_car_aw_bint.push(r_aw.4);
        p2a_car_pr_bint.push(r_pr.4);
        p2a_car_aw_margin.push(r_aw.5);
        p2a_car_pr_margin.push(r_pr.5);
        p2a_car_aw_ilr.push(r_aw.6);
        p2a_car_pr_ilr.push(r_pr.6);

        p2a_src_aw_bint.push(r_aw.7);
        p2a_src_pr_bint.push(r_pr.7);
        p2a_src_aw_eext.push(r_aw.8);
        p2a_src_pr_eext.push(r_pr.8);
        p2a_src_aw_margin.push(r_aw.9);
        p2a_src_pr_margin.push(r_pr.9);
        p2a_src_aw_u.push(graded_unity(r_aw.7, r_aw.8));
        p2a_src_pr_u.push(graded_unity(r_pr.7, r_pr.8));
        p2a_src_aw_ilr.push(r_aw.10);
        p2a_src_pr_ilr.push(r_pr.10);

        ds5620_by_id.insert(sid, (r_aw.0, r_pr.0, r_aw.7, r_pr.7, r_aw.2, r_pr.2, r_aw.9, r_pr.9));
    }

    let w_5620_src_aw_vs_pr_bint = wilcoxon_signed_rank(&diff_vec(&p2a_src_aw_bint, &p2a_src_pr_bint));
    let w_5620_src_aw_vs_pr_margin =
        wilcoxon_signed_rank(&diff_vec(&p2a_src_aw_margin, &p2a_src_pr_margin));
    let w_5620_src_aw_vs_pr_ilr = wilcoxon_signed_rank(&diff_vec(&p2a_src_aw_ilr, &p2a_src_pr_ilr));
    let w_5620_raw_vs_src_aw_ilr =
        wilcoxon_signed_rank(&diff_vec(&p2a_raw_aw_ilr, &p2a_src_aw_ilr));
    let w_5620_raw_vs_src_aw_bint =
        wilcoxon_signed_rank(&diff_vec(&p2a_raw_aw_bint, &p2a_src_aw_bint));

    // 2B: OpenNeuro ds005620 Real Human TMS-EEG PCI_st (N = 12)
    let mut pci_aw_full = Vec::new();
    let mut pci_pr_full = Vec::new();
    let mut pci_aw_40ms = Vec::new();
    let mut pci_pr_40ms = Vec::new();
    let mut pci_aw_clean10 = Vec::new();
    let mut pci_pr_clean10 = Vec::new();
    let mut pci_sub_rows = Vec::new();
    let mut overlap_delta_pci = Vec::new();
    let mut overlap_delta_src_margin = Vec::new();

    for sub in j5620_pci.get("subjects").as_arr() {
        let sid = sub.get("subject_id").as_str().to_string();
        let aw_obj = sub.get("awake_tms");
        let pr_obj = sub.get("propofol_tms");
        let kept_awake = aw_obj.get("n_trials_kept").as_f64().round() as usize;
        let gmfp_base_uv = aw_obj.get("gmfp_base_uv").as_f64();
        let (aw_f, aw_nc, _) = compute_pci_st_state(aw_obj, 0);
        let (pr_f, pr_nc, _) = compute_pci_st_state(pr_obj, 0);
        let (aw_40, _, _) = compute_pci_st_state(aw_obj, 3);
        let (pr_40, _, _) = compute_pci_st_state(pr_obj, 3);
        pci_aw_full.push(aw_f);
        pci_pr_full.push(pr_f);
        pci_aw_40ms.push(aw_40);
        pci_pr_40ms.push(pr_40);
        // Objective QA criterion derived directly from archive fields (zero hardcoded IDs)
        let is_clean10 = kept_awake >= 49 && gmfp_base_uv <= 1.2;
        if is_clean10 {
            pci_aw_clean10.push(aw_f);
            pci_pr_clean10.push(pr_f);
        }
        if let Some(&(_, _, _, _, _, _, src_aw_m, src_pr_m)) = ds5620_by_id.get(&sid) {
            overlap_delta_pci.push(aw_f - pr_f);
            overlap_delta_src_margin.push(src_aw_m - src_pr_m);
        }
        pci_sub_rows.push((
            sid,
            is_clean10,
            kept_awake,
            gmfp_base_uv,
            aw_f,
            pr_f,
            aw_40,
            pr_40,
            aw_nc,
            pr_nc,
        ));
    }
    let w_pci_full = wilcoxon_signed_rank(&diff_vec(&pci_aw_full, &pci_pr_full));
    let w_pci_40ms = wilcoxon_signed_rank(&diff_vec(&pci_aw_40ms, &pci_pr_40ms));
    let w_pci_clean10 = wilcoxon_signed_rank(&diff_vec(&pci_aw_clean10, &pci_pr_clean10));
    let pci_drop_count_full = pci_aw_full
        .iter()
        .zip(pci_pr_full.iter())
        .filter(|(a, b)| a > b)
        .count();
    let pci_drop_count_40ms = pci_aw_40ms
        .iter()
        .zip(pci_pr_40ms.iter())
        .filter(|(a, b)| a > b)
        .count();
    let pci_auc_full = roc_auc_mann_whitney(&pci_aw_full, &pci_pr_full);
    let pci_auc_40ms = roc_auc_mann_whitney(&pci_aw_40ms, &pci_pr_40ms);
    let pci_vs_src_margin_r = pearson_r(&overlap_delta_pci, &overlap_delta_src_margin);

    // 2C: OpenNeuro ds002721 Affective Music EEG (N = 31, 1240 trials)
    let mut p2c_raw_base_bint = Vec::new();
    let mut p2c_raw_mus_bint = Vec::new();
    let mut p2c_src_base_bint = Vec::new();
    let mut p2c_src_mus_bint = Vec::new();
    let mut p2c_raw_base_ilr = Vec::new();
    let mut p2c_src_base_ilr = Vec::new();
    let mut p2c_src_mus_ilr = Vec::new();

    let mut d2721_faa_bval = Vec::new();
    let mut d2721_faa_baro = Vec::new();
    let mut d2721_bg_bval = Vec::new();
    let mut d2721_bg_baro = Vec::new();
    let mut d2721_alpha_bval = Vec::new();
    let mut d2721_alpha_baro = Vec::new();
    let mut d2721_beh_r = Vec::new();
    let mut d2721_beh_vif = Vec::new();
    let mut d2721_total_trials = 0usize;

    for sub in j2721.get("subjects").as_arr() {
        let base = sub.get("baseline_run1");
        let mus = sub.get("music_pooled");
        let cov_b = corr_and_var_to_cov_matrix(
            &base.get_f64_vec("corr_12x12_ut"),
            &base.get_f64_vec("var_uv2"),
            12,
        );
        let cov_m = corr_and_var_to_cov_matrix(
            &mus.get_f64_vec("corr_12x12_ut"),
            &mus.get_f64_vec("var_uv2"),
            12,
        );
        let src_b = cov_to_corr_matrix(&apply_source_inverse_to_cov(&w_eloreta_12, &cov_b, 12), 12);
        let src_m = cov_to_corr_matrix(&apply_source_inverse_to_cov(&w_eloreta_12, &cov_m, 12), 12);
        for sm in [&src_b, &src_m] {
            let (_, d) = cholesky_lower(sm, 12).expect("ds002721 eLORETA corr must be PD");
            total_pd_checked += 1;
            global_min_chol = global_min_chol.min(d);
            let ssa = gaussian_cmi(sm, 12, &[0, 1, 2], &[6, 7, 8], &[3, 4, 5, 9, 10, 11]);
            total_ssa_checked += 1;
            global_min_ssa = global_min_ssa.min(ssa);
            let (_, lc, _, nc) = laminar_subset_audit(sm, 12, &core8_5620, &[1, 3, 7, 9], 0.05);
            total_laminar_checked += 1;
            total_laminar_crossings += lc;
            total_nopen_crossings += nc;
        }
        p2c_raw_base_bint.push(exact_min_bipartition_mi(&cov_b, 12, &scalp12));
        p2c_raw_mus_bint.push(exact_min_bipartition_mi(&cov_m, 12, &scalp12));
        p2c_src_base_bint.push(exact_min_bipartition_mi(&src_b, 12, &scalp12));
        p2c_src_mus_bint.push(exact_min_bipartition_mi(&src_m, 12, &scalp12));
        p2c_raw_base_ilr.push(gaussian_mi(&cov_b, 12, &left6, &right6));
        p2c_src_base_ilr.push(gaussian_mi(&src_b, 12, &left6, &right6));
        p2c_src_mus_ilr.push(gaussian_mi(&src_m, 12, &left6, &right6));

        // Trials: [run, onset, pleasant(2), energetic(3), ..., ln_alpha_f3(10), ln_alpha_f4(11), ln_bg_l(12), ln_bg_r(13), ...]
        let trials = sub.get("trials").as_arr();
        d2721_total_trials += trials.len();
        let mut v_val = Vec::with_capacity(trials.len());
        let mut v_aro = Vec::with_capacity(trials.len());
        let mut v_faa = Vec::with_capacity(trials.len());
        let mut v_bg = Vec::with_capacity(trials.len());
        let mut v_alpha = Vec::with_capacity(trials.len());
        for tr in trials {
            let row = tr.as_arr();
            v_val.push(row[2].as_f64());
            v_aro.push(row[3].as_f64());
            let f3 = row[10].as_f64();
            let f4 = row[11].as_f64();
            let bgl = row[12].as_f64();
            let bgr = row[13].as_f64();
            v_faa.push(f4 - f3);
            v_bg.push(0.5 * (bgl + bgr));
            v_alpha.push(0.5 * (f3 + f4));
        }
        if let Some((bv, ba, r, vif)) = standardized_bivariate_ols(&v_val, &v_aro, &v_faa) {
            d2721_faa_bval.push(bv);
            d2721_faa_baro.push(ba);
            d2721_beh_r.push(r);
            d2721_beh_vif.push(vif);
        }
        if let Some((bv, ba, _, _)) = standardized_bivariate_ols(&v_val, &v_aro, &v_bg) {
            d2721_bg_bval.push(bv);
            d2721_bg_baro.push(ba);
        }
        if let Some((bv, ba, _, _)) = standardized_bivariate_ols(&v_val, &v_aro, &v_alpha) {
            d2721_alpha_bval.push(bv);
            d2721_alpha_baro.push(ba);
        }
    }
    let w_2721_raw_vs_src_ilr =
        wilcoxon_signed_rank(&diff_vec(&p2c_raw_base_ilr, &p2c_src_base_ilr));
    let w_2721_src_mus_vs_base_bint =
        wilcoxon_signed_rank(&diff_vec(&p2c_src_mus_bint, &p2c_src_base_bint));
    let w_2721_faa_bval = wilcoxon_signed_rank(&d2721_faa_bval);
    let w_2721_faa_baro = wilcoxon_signed_rank(&d2721_faa_baro);
    let w_2721_bg_bval = wilcoxon_signed_rank(&d2721_bg_bval);
    let w_2721_bg_baro = wilcoxon_signed_rank(&d2721_bg_baro);
    let w_2721_alpha_bval = wilcoxon_signed_rank(&d2721_alpha_bval);
    let w_2721_alpha_baro = wilcoxon_signed_rank(&d2721_alpha_baro);
    let d2721_axis_cos = {
        let m_v = [
            mean_slice(&d2721_faa_bval),
            mean_slice(&d2721_bg_bval),
            mean_slice(&d2721_alpha_bval),
        ];
        let m_a = [
            mean_slice(&d2721_faa_baro),
            mean_slice(&d2721_bg_baro),
            mean_slice(&d2721_alpha_baro),
        ];
        let dot = m_v[0] * m_a[0] + m_v[1] * m_a[1] + m_v[2] * m_a[2];
        let nv = (m_v[0] * m_v[0] + m_v[1] * m_v[1] + m_v[2] * m_v[2]).sqrt();
        let na = (m_a[0] * m_a[0] + m_a[1] * m_a[1] + m_a[2] * m_a[2]).sqrt();
        if nv > 1e-12 && na > 1e-12 {
            (dot / (nv * na)).abs()
        } else {
            0.0
        }
    };

    // 2D: OpenNeuro ds003751 DENS Affective Naturalistic EEG (N = 18)
    let mut p2d_raw_bint = Vec::new();
    let mut p2d_car_bint = Vec::new();
    let mut p2d_src_bint = Vec::new();
    let mut p2d_raw_ilr = Vec::new();
    let mut p2d_car_ilr = Vec::new();
    let mut p2d_src_ilr = Vec::new();

    let mut d3751_faa_bval = Vec::new();
    let mut d3751_faa_baro = Vec::new();
    let mut d3751_bg_bval = Vec::new();
    let mut d3751_bg_baro = Vec::new();
    let mut d3751_emg_bval = Vec::new();
    let mut d3751_emg_baro = Vec::new();
    let mut d3751_beh_r = Vec::new();
    let mut d3751_beh_vif = Vec::new();
    let mut d3751_clean_trials = 0usize;
    let mut d3751_min_chol_car = f64::INFINITY;

    for sub in j3751.get("subjects").as_arr() {
        let base = sub.get("baseline");
        let cov_raw = corr_and_var_to_cov_matrix(
            &base.get_f64_vec("corr_12x12_ut"),
            &base.get_f64_vec("var_uv2"),
            12,
        );
        let corr_car = ut_to_corr_matrix(&base.get_f64_vec("corr_12x12_car_ut"), 12);
        let (_, d_car) = cholesky_lower(&corr_car, 12).expect("ds003751 CAR corr must be PD");
        d3751_min_chol_car = d3751_min_chol_car.min(d_car);
        let src_corr = cov_to_corr_matrix(&apply_source_inverse_to_cov(&w_eloreta_12, &cov_raw, 12), 12);
        let (_, d_src) = cholesky_lower(&src_corr, 12).expect("ds003751 eLORETA corr must be PD");
        total_pd_checked += 1;
        global_min_chol = global_min_chol.min(d_src);
        let ssa = gaussian_cmi(&src_corr, 12, &[0, 1, 2], &[6, 7, 8], &[3, 4, 5, 9, 10, 11]);
        total_ssa_checked += 1;
        global_min_ssa = global_min_ssa.min(ssa);
        let (_, lc, _, nc) = laminar_subset_audit(&src_corr, 12, &core8_5620, &[1, 3, 7, 9], 0.05);
        total_laminar_checked += 1;
        total_laminar_crossings += lc;
        total_nopen_crossings += nc;

        p2d_raw_bint.push(exact_min_bipartition_mi(&cov_raw, 12, &scalp12));
        p2d_car_bint.push(exact_min_bipartition_mi(&corr_car, 12, &scalp12));
        p2d_src_bint.push(exact_min_bipartition_mi(&src_corr, 12, &scalp12));
        p2d_raw_ilr.push(gaussian_mi(&cov_raw, 12, &left6, &right6));
        p2d_car_ilr.push(gaussian_mi(&corr_car, 12, &left6, &right6));
        p2d_src_ilr.push(gaussian_mi(&src_corr, 12, &left6, &right6));

        // Trials: [idx(0), onset(1), valence(2), arousal(3), ..., ln_alpha_f3(6), ln_alpha_f4(7), ln_bg_l(8), ln_bg_r(9), ln_delta(10), ln_theta(11), ln_emg1(12), ln_emg2(13)]
        let trials = sub.get("trials").as_arr();
        let qcs = sub.get("trial_qc").as_arr();
        let mut v_val = Vec::new();
        let mut v_aro = Vec::new();
        let mut v_faa = Vec::new();
        let mut v_bg = Vec::new();
        let mut emg_val = Vec::new();
        let mut emg_aro = Vec::new();
        let mut v_emg = Vec::new();

        for (tr, qc) in trials.iter().zip(qcs.iter()) {
            let row = tr.as_arr();
            if !qc.get("scalp_artifact_rejected").as_bool() {
                d3751_clean_trials += 1;
                v_val.push(row[2].as_f64());
                v_aro.push(row[3].as_f64());
                v_faa.push(row[7].as_f64() - row[6].as_f64());
                v_bg.push(0.5 * (row[8].as_f64() + row[9].as_f64()));
            }
            if !qc.get("emg1_artifact_rejected").as_bool()
                && !qc.get("emg2_artifact_rejected").as_bool()
            {
                emg_val.push(row[2].as_f64());
                emg_aro.push(row[3].as_f64());
                v_emg.push(0.5 * (row[12].as_f64() + row[13].as_f64()));
            }
        }
        if let Some((bv, ba, r, vif)) = standardized_bivariate_ols(&v_val, &v_aro, &v_faa) {
            d3751_faa_bval.push(bv);
            d3751_faa_baro.push(ba);
            d3751_beh_r.push(r);
            d3751_beh_vif.push(vif);
        }
        if let Some((bv, ba, _, _)) = standardized_bivariate_ols(&v_val, &v_aro, &v_bg) {
            d3751_bg_bval.push(bv);
            d3751_bg_baro.push(ba);
        }
        if let Some((bv, ba, _, _)) = standardized_bivariate_ols(&emg_val, &emg_aro, &v_emg) {
            d3751_emg_bval.push(bv);
            d3751_emg_baro.push(ba);
        }
    }
    let w_3751_raw_vs_src_ilr = wilcoxon_signed_rank(&diff_vec(&p2d_raw_ilr, &p2d_src_ilr));
    let w_3751_faa_bval = wilcoxon_signed_rank(&d3751_faa_bval);
    let w_3751_faa_baro = wilcoxon_signed_rank(&d3751_faa_baro);
    let w_3751_bg_bval = wilcoxon_signed_rank(&d3751_bg_bval);
    let w_3751_bg_baro = wilcoxon_signed_rank(&d3751_bg_baro);
    let w_3751_emg_bval = wilcoxon_signed_rank(&d3751_emg_bval);
    let w_3751_emg_baro = wilcoxon_signed_rank(&d3751_emg_baro);

    // ------------------------------------------------------------------------
    // PART 3: Split-Brain Callosotomy Forward/Inverse & Power Bounds
    // ------------------------------------------------------------------------
    let lf_t_12 = transpose(&lead_field_12, 12, 12);
    let kappas = [1.0, 0.50, 0.25, 0.10, 0.05, 0.0];
    let baseline_snr = 20.0_f64;
    let pci_intact_ref = mean_slice(&pci_aw_full);
    let pci_intact_cv = sample_std(&pci_aw_full) / pci_intact_ref.max(1e-12);

    let forward_scalp_cov = |sigma_cort: &[f64], snr: f64| -> Vec<f64> {
        let l_s = matmul(&lead_field_12, sigma_cort, 12, 12, 12);
        let mut sig_scalp = matmul(&l_s, &lf_t_12, 12, 12, 12);
        let mut tr = 0.0;
        for i in 0..12 {
            tr += sig_scalp[i * 12 + i];
        }
        let noise_var = (tr / 12.0) / snr;
        for i in 0..12 {
            sig_scalp[i * 12 + i] += noise_var;
        }
        sig_scalp
    };

    let mut callosotomy_sweep = Vec::new();
    for &kappa in &kappas {
        let s_cort = build_callosotomy_cortical_cov(kappa);
        let (_, d_c) = cholesky_lower(&s_cort, 12).expect("Callosotomy cortical cov must be PD");
        total_pd_checked += 1;
        global_min_chol = global_min_chol.min(d_c);

        let s_scalp = forward_scalp_cov(&s_cort, baseline_snr);
        let s_eloreta = apply_source_inverse_to_cov(&w_eloreta_12, &s_scalp, 12);
        let s_mn = apply_source_inverse_to_cov(&w_mn_12, &s_scalp, 12);

        let i_cort_lr = gaussian_mi(&s_cort, 12, &left6, &right6);
        let b_cort_whole = exact_min_bipartition_mi(&s_cort, 12, &scalp12);
        let b_cort_hl = exact_min_bipartition_mi(&s_cort, 12, &left6);
        let u_cort_whole = graded_unity(b_cort_whole, 0.0);
        let u_cort_hl = graded_unity(b_cort_hl, i_cort_lr);

        let i_scalp_lr = gaussian_mi(&s_scalp, 12, &left6, &right6);
        let b_scalp_whole = exact_min_bipartition_mi(&s_scalp, 12, &scalp12);
        let i_eloreta_lr = gaussian_mi(&s_eloreta, 12, &left6, &right6);
        let b_eloreta_whole = exact_min_bipartition_mi(&s_eloreta, 12, &scalp12);
        let i_mn_lr = gaussian_mi(&s_mn, 12, &left6, &right6);
        let sup_ratio = if i_scalp_lr > 1e-12 {
            i_eloreta_lr / i_scalp_lr
        } else {
            0.0
        };
        let pci_lr = pci_intact_ref * (kappa * kappa) / (kappa * kappa + 0.08);

        callosotomy_sweep.push(CallosotomyKappaRow {
            kappa,
            i_cort_lr,
            b_int_cort_whole: b_cort_whole,
            b_int_cort_hemi_l: b_cort_hl,
            u_cort_whole,
            u_cort_hemi_l: u_cort_hl,
            i_scalp_lr,
            b_int_scalp_whole: b_scalp_whole,
            i_eloreta_lr,
            b_int_eloreta_whole: b_eloreta_whole,
            i_tikhonov_mn_lr: i_mn_lr,
            spurious_suppression_ratio: sup_ratio,
            pci_l_to_r_model: pci_lr,
        });
    }

    let snr_grid = [5.0, 10.0, 20.0, 50.0];
    let lam_grid = [0.005, 0.02, 0.05, 0.15];
    let s_cort_k0 = build_callosotomy_cortical_cov(0.0);
    let s_cort_k1 = build_callosotomy_cortical_cov(1.0);
    let mut snr_lam_rows = Vec::new();
    for &snr in &snr_grid {
        let sc0 = forward_scalp_cov(&s_cort_k0, snr);
        let sc1 = forward_scalp_cov(&s_cort_k1, snr);
        let i_sc0 = gaussian_mi(&sc0, 12, &left6, &right6);
        let i_sc1 = gaussian_mi(&sc1, 12, &left6, &right6);
        for &lam in &lam_grid {
            let (w_e, _) = build_eloreta_operator(&lead_field_12, 12, lam, 40);
            let se0 = apply_source_inverse_to_cov(&w_e, &sc0, 12);
            let se1 = apply_source_inverse_to_cov(&w_e, &sc1, 12);
            let i_e0 = gaussian_mi(&se0, 12, &left6, &right6);
            let i_e1 = gaussian_mi(&se1, 12, &left6, &right6);
            snr_lam_rows.push(CallosotomySnrLambdaRow {
                snr,
                lambda: lam,
                kappa0_i_scalp_lr: i_sc0,
                kappa0_i_eloreta_lr: i_e0,
                kappa1_i_scalp_lr: i_sc1,
                kappa1_i_eloreta_lr: i_e1,
                scalp_contrast_ratio: i_sc1 / i_sc0.max(1e-12),
                eloreta_contrast_ratio: i_e1 / i_e0.max(1e-12),
            });
        }
    }

    // Exact finite-sample two-sample noncentral-t power analysis (two-sided alpha = 0.05,
    // df = 2n - 2, noncentrality delta = d * sqrt(n / 2)) with uniform empirical
    // coefficient-of-variation matching (sd_cv_matched = empirical_cv * synthetic_intact_mean)
    // and raw unscaled empirical SD sensitivity reporting.
    let z_alpha = 1.959963984540054_f64;
    let z_b80 = 0.8416212335729143_f64;
    let z_b90 = 1.2815515655446004_f64;
    let c80 = 2.0 * (z_alpha + z_b80).powi(2);
    let c90 = 2.0 * (z_alpha + z_b90).powi(2);
    let alpha_two_sided = 0.05_f64;
    // Exact nonparametric two-sided Wilcoxon rank-sum minimum per-group n for p <= 0.05:
    // n=3 gives 2 / C(6,3) = 0.10 > 0.05; n=4 gives 2 / C(8,4) = 2/70 = 0.02857 <= 0.05.
    let n_min_wilcoxon_p05 = 4usize;

    let row_k1 = &callosotomy_sweep[0];
    let row_k0 = &callosotomy_sweep[5];
    let emp_scalp_mean = mean_slice(&p2a_raw_aw_ilr);
    let emp_scalp_sd = sample_std(&p2a_raw_aw_ilr);
    let emp_eloreta_mean = mean_slice(&p2a_src_aw_ilr);
    let emp_eloreta_sd = sample_std(&p2a_src_aw_ilr);
    let emp_pci_mean = pci_intact_ref;
    let emp_pci_sd = sample_std(&pci_aw_full);
    let emp_ecog_mean = mean_slice(&aw_bip_iap);
    let emp_ecog_sd = sample_std(&aw_bip_iap);

    let make_power_row =
        |name: &str, m1: f64, m0: f64, emp_mean: f64, emp_sd: f64| -> PowerModalityRow {
            let emp_cv = emp_sd / emp_mean.max(1e-12);
            let sd_cv_matched = emp_cv * m1.max(1e-12);
            let delta_mean = (m1 - m0).abs();
            let d_cv = delta_mean / sd_cv_matched.max(1e-12);
            let (n80_t, pow80_t) = min_n_exact_two_sample_t(d_cv, 0.80, alpha_two_sided);
            let (n90_t, pow90_t) = min_n_exact_two_sample_t(d_cv, 0.90, alpha_two_sided);
            let n80_z = (c80 / (d_cv * d_cv)).ceil().max(2.0) as usize;
            let n90_z = (c90 / (d_cv * d_cv)).ceil().max(2.0) as usize;

            let d_raw = delta_mean / emp_sd.max(1e-12);
            let (n80_raw_t, _) = min_n_exact_two_sample_t(d_raw, 0.80, alpha_two_sided);
            let (n90_raw_t, _) = min_n_exact_two_sample_t(d_raw, 0.90, alpha_two_sided);
            PowerModalityRow {
                modality: name.to_string(),
                intact_mean: m1,
                callosotomy_mean: m0,
                empirical_mean: emp_mean,
                empirical_sd: emp_sd,
                empirical_cv: emp_cv,
                sd_cv_matched,
                cohens_d: d_cv,
                n_80_exact_t: n80_t,
                power_at_n80_exact_t: pow80_t,
                n_90_exact_t: n90_t,
                power_at_n90_exact_t: pow90_t,
                n_80_asymp_z: n80_z,
                n_90_asymp_z: n90_z,
                n_min_wilcoxon_p05,
                raw_unscaled_sd: emp_sd,
                raw_unscaled_cohens_d: d_raw,
                raw_unscaled_n_80_exact_t: n80_raw_t,
                raw_unscaled_n_90_exact_t: n90_raw_t,
            }
        };

    let power_rows = vec![
        make_power_row(
            "raw_scalp_resting_i_lr",
            row_k1.i_scalp_lr,
            row_k0.i_scalp_lr,
            emp_scalp_mean,
            emp_scalp_sd,
        ),
        make_power_row(
            "eloreta_source_resting_i_lr",
            row_k1.i_eloreta_lr,
            row_k0.i_eloreta_lr,
            emp_eloreta_mean,
            emp_eloreta_sd,
        ),
        make_power_row(
            "lateralized_tms_eeg_pci_l_to_r",
            row_k1.pci_l_to_r_model,
            row_k0.pci_l_to_r_model,
            emp_pci_mean,
            emp_pci_sd,
        ),
        make_power_row(
            "direct_intracranial_ecog_i_lr",
            row_k1.i_cort_lr,
            row_k0.i_cort_lr,
            emp_ecog_mean,
            emp_ecog_sd,
        ),
    ];

    // ------------------------------------------------------------------------
    // SERIALIZE DETERMINISTIC JSON
    // ------------------------------------------------------------------------
    let mut j = String::with_capacity(65536);
    j.push_str("{\n");
    j.push_str("  \"schema\": \"vibe-intracranial-ecog-source-eeg-callosotomy-v1\",\n");
    j.push_str(&format!(
        "  \"mode\": \"{}\",\n",
        if is_smoke { "smoke" } else { "full" }
    ));
    j.push_str(&format!("  \"n_shuffles\": {},\n", n_shuffles));
    j.push_str(&format!(
        "  \"input_sha256\": {{\"ds004370_ecog\":\"{}\",\"ds005620_cov\":\"{}\",\"ds005620_pci\":\"{}\",\"ds002721_affective\":\"{}\",\"ds003751_dens\":\"{}\",\"all_pins_verified\":true}},\n",
        h4370, h5620_cov, h5620_pci, h2721, h3751
    ));

    // Part 1 JSON
    j.push_str("  \"part1_ds004370_intracranial_ecog\": {\n");
    j.push_str("    \"dataset_id\": \"ds004370\",\n");
    j.push_str(&format!("    \"subject_count\": {},\n", ecog_subs.len()));
    j.push_str(&format!(
        "    \"mean_awake_mono_b_int\": {}, \"mean_awake_car_b_int\": {}, \"mean_awake_bipolar_b_int\": {},\n",
        fmt_f64(mean_slice(&aw_mono_bint)),
        fmt_f64(mean_slice(&aw_car_bint)),
        fmt_f64(mean_slice(&aw_bip_bint))
    ));
    j.push_str(&format!(
        "    \"mean_prop_mono_b_int\": {}, \"mean_prop_car_b_int\": {}, \"mean_prop_bipolar_b_int\": {},\n",
        fmt_f64(mean_slice(&pr_mono_bint)),
        fmt_f64(mean_slice(&pr_car_bint)),
        fmt_f64(mean_slice(&pr_bip_bint))
    ));
    j.push_str(&format!(
        "    \"mean_awake_mono_e_ext\": {}, \"mean_awake_car_e_ext\": {}, \"mean_awake_bipolar_e_ext\": {},\n",
        fmt_f64(mean_slice(&aw_mono_eext)),
        fmt_f64(mean_slice(&aw_car_eext)),
        fmt_f64(mean_slice(&aw_bip_eext))
    ));
    j.push_str(&format!(
        "    \"mean_prop_mono_e_ext\": {}, \"mean_prop_car_e_ext\": {}, \"mean_prop_bipolar_e_ext\": {},\n",
        fmt_f64(mean_slice(&pr_mono_eext)),
        fmt_f64(mean_slice(&pr_car_eext)),
        fmt_f64(mean_slice(&pr_bip_eext))
    ));
    j.push_str(&format!(
        "    \"mean_awake_mono_margin\": {}, \"mean_awake_car_margin\": {}, \"mean_awake_bipolar_margin\": {},\n",
        fmt_f64(mean_slice(&aw_mono_margin)),
        fmt_f64(mean_slice(&aw_car_margin)),
        fmt_f64(mean_slice(&aw_bip_margin))
    ));
    j.push_str(&format!(
        "    \"mean_prop_mono_margin\": {}, \"mean_prop_car_margin\": {}, \"mean_prop_bipolar_margin\": {},\n",
        fmt_f64(mean_slice(&pr_mono_margin)),
        fmt_f64(mean_slice(&pr_car_margin)),
        fmt_f64(mean_slice(&pr_bip_margin))
    ));
    j.push_str(&format!(
        "    \"mean_awake_mono_u_whole\": {}, \"mean_awake_car_u_whole\": {}, \"mean_awake_bipolar_u_whole\": {},\n",
        fmt_f64(mean_slice(&aw_mono_u)),
        fmt_f64(mean_slice(&aw_car_u)),
        fmt_f64(mean_slice(&aw_bip_u))
    ));
    j.push_str(&format!(
        "    \"mean_prop_mono_u_whole\": {}, \"mean_prop_car_u_whole\": {}, \"mean_prop_bipolar_u_whole\": {},\n",
        fmt_f64(mean_slice(&pr_mono_u)),
        fmt_f64(mean_slice(&pr_car_u)),
        fmt_f64(mean_slice(&pr_bip_u))
    ));
    j.push_str(&format!(
        "    \"positive_u_awake_mono_count\": {}, \"positive_u_awake_bipolar_count\": {}, \"positive_u_prop_bipolar_count\": {},\n",
        aw_mono_u.iter().filter(|&&x| x > 0.0).count(),
        aw_bip_u.iter().filter(|&&x| x > 0.0).count(),
        pr_bip_u.iter().filter(|&&x| x > 0.0).count(),
    ));
    j.push_str(&format!(
        "    \"mean_awake_mono_i_ap\": {}, \"mean_awake_bipolar_i_ap\": {}, \"mean_prop_mono_i_ap\": {}, \"mean_prop_bipolar_i_ap\": {},\n",
        fmt_f64(mean_slice(&aw_mono_iap)),
        fmt_f64(mean_slice(&aw_bip_iap)),
        fmt_f64(mean_slice(&pr_mono_iap)),
        fmt_f64(mean_slice(&pr_bip_iap))
    ));
    j.push_str(&format!(
        "    \"mean_awake_surr_fourier_b_int\": {}, \"mean_awake_surr_timerev_b_int\": {}, \"mean_prop_surr_fourier_b_int\": {}, \"mean_prop_surr_timerev_b_int\": {},\n",
        fmt_f64(mean_slice(&aw_sf)),
        fmt_f64(mean_slice(&aw_st)),
        fmt_f64(mean_slice(&pr_sf)),
        fmt_f64(mean_slice(&pr_st))
    ));
    j.push_str(&format!(
        "    \"mean_awake_bip_log_dta\": {}, \"mean_prop_bip_log_dta\": {},\n",
        fmt_f64(mean_slice(&aw_ldta)),
        fmt_f64(mean_slice(&pr_ldta))
    ));
    j.push_str(&format!("    \"wilcoxon_awake_mono_minus_bip_b_int\": {},\n", fmt_wilcoxon(&w_aw_mono_vs_bip_bint)));
    j.push_str(&format!("    \"wilcoxon_awake_mono_minus_bip_e_ext\": {},\n", fmt_wilcoxon(&w_aw_mono_vs_bip_eext)));
    j.push_str(&format!("    \"wilcoxon_awake_mono_minus_bip_i_ap\": {},\n", fmt_wilcoxon(&w_aw_mono_vs_bip_iap)));
    j.push_str(&format!("    \"wilcoxon_prop_mono_minus_bip_b_int\": {},\n", fmt_wilcoxon(&w_pr_mono_vs_bip_bint)));
    j.push_str(&format!("    \"wilcoxon_prop_mono_minus_bip_e_ext\": {},\n", fmt_wilcoxon(&w_pr_mono_vs_bip_eext)));
    j.push_str(&format!("    \"wilcoxon_prop_mono_minus_bip_i_ap\": {},\n", fmt_wilcoxon(&w_pr_mono_vs_bip_iap)));
    j.push_str(&format!("    \"wilcoxon_bip_awake_minus_prop_b_int\": {},\n", fmt_wilcoxon(&w_bip_aw_vs_pr_bint)));
    j.push_str(&format!("    \"wilcoxon_bip_awake_minus_prop_margin\": {},\n", fmt_wilcoxon(&w_bip_aw_vs_pr_margin)));
    j.push_str(&format!("    \"wilcoxon_bip_awake_minus_prop_u_whole\": {},\n", fmt_wilcoxon(&w_bip_aw_vs_pr_u)));
    j.push_str(&format!("    \"wilcoxon_mono_awake_minus_prop_b_int\": {},\n", fmt_wilcoxon(&w_mono_aw_vs_pr_bint)));
    j.push_str(&format!("    \"wilcoxon_mono_awake_minus_prop_margin\": {},\n", fmt_wilcoxon(&w_mono_aw_vs_pr_margin)));
    j.push_str(&format!("    \"wilcoxon_car_awake_minus_prop_margin\": {},\n", fmt_wilcoxon(&w_car_aw_vs_pr_margin)));
    j.push_str(&format!("    \"wilcoxon_bip_awake_minus_prop_log_dta\": {},\n", fmt_wilcoxon(&w_bip_aw_vs_pr_ldta)));
    j.push_str(&format!("    \"wilcoxon_awake_bip_vs_fourier\": {},\n", fmt_wilcoxon(&w_aw_bip_vs_fourier)));
    j.push_str(&format!("    \"wilcoxon_awake_bip_vs_timerev\": {},\n", fmt_wilcoxon(&w_aw_bip_vs_timerev)));
    j.push_str(&format!("    \"wilcoxon_prop_bip_vs_fourier\": {},\n", fmt_wilcoxon(&w_pr_bip_vs_fourier)));
    j.push_str(&format!("    \"wilcoxon_prop_bip_vs_timerev\": {},\n", fmt_wilcoxon(&w_pr_bip_vs_timerev)));
    j.push_str(&format!(
        "    \"shuffles\": {{\"n_shuffles\":{},\"obs_awake_bip_e_ext\":{},\"shuf_awake_bip_e_ext_mean\":{},\"p_awake_bip_e_ext_le\":{},\"obs_awake_bip_u_whole\":{},\"shuf_awake_bip_u_whole_mean\":{},\"p_awake_bip_u_whole_ge\":{},\"obs_awake_mono_e_ext\":{},\"shuf_awake_mono_e_ext_mean\":{},\"p_awake_mono_e_ext_le\":{}}},\n",
        ecog_shuf.n_shuffles,
        fmt_f64(ecog_shuf.obs_awake_bip_e_ext),
        fmt_f64(ecog_shuf.shuf_awake_bip_e_ext_mean),
        fmt_f64(ecog_shuf.p_awake_bip_e_ext_le),
        fmt_f64(ecog_shuf.obs_awake_bip_u_whole),
        fmt_f64(ecog_shuf.shuf_awake_bip_u_whole_mean),
        fmt_f64(ecog_shuf.p_awake_bip_u_whole_ge),
        fmt_f64(ecog_shuf.obs_awake_mono_e_ext),
        fmt_f64(ecog_shuf.shuf_awake_mono_e_ext_mean),
        fmt_f64(ecog_shuf.p_awake_mono_e_ext_le),
    ));
    j.push_str("    \"subjects\": [\n");
    for (idx, s) in ecog_subs.iter().enumerate() {
        let comma = if idx + 1 < ecog_subs.len() { "," } else { "" };
        j.push_str(&format!(
            "      {{\"subject_id\":\"{}\",\"hemisphere\":\"{}\",\"peripheral_count\":{},\"awake_mono\":{},\"awake_car\":{},\"awake_bipolar\":{},\"prop_mono\":{},\"prop_car\":{},\"prop_bipolar\":{},\"awake_surr_fourier_bip_bint\":{},\"awake_surr_timerev_bip_bint\":{},\"prop_surr_fourier_bip_bint\":{},\"prop_surr_timerev_bip_bint\":{},\"awake_bip_log_dta\":{},\"prop_bip_log_dta\":{}}}{}\n",
            s.subject_id,
            s.hemisphere,
            s.peripheral_count,
            fmt_ecog_state(&s.awake_mono),
            fmt_ecog_state(&s.awake_car),
            fmt_ecog_state(&s.awake_bipolar),
            fmt_ecog_state(&s.prop_mono),
            fmt_ecog_state(&s.prop_car),
            fmt_ecog_state(&s.prop_bipolar),
            fmt_f64(s.awake_surr_fourier_bip_bint),
            fmt_f64(s.awake_surr_timerev_bip_bint),
            fmt_f64(s.prop_surr_fourier_bip_bint),
            fmt_f64(s.prop_surr_timerev_bip_bint),
            fmt_f64(s.awake_bip_log_dta),
            fmt_f64(s.prop_bip_log_dta),
            comma
        ));
    }
    j.push_str("    ]\n  },\n");

    // Part 2 JSON
    j.push_str("  \"part2_source_localization_tms_pci_and_affective\": {\n");
    j.push_str(&format!(
        "    \"three_shell_head_model\": {{\"r_cortex\":{},\"r_brain_skull\":{},\"r_skull_scalp\":{},\"skull_conductivity_ratio\":{},\"legendre_order\":12,\"eloreta_lambda\":{},\"eloreta_weight_rel_resid\":{},\"lead_field_f3_f4\":{},\"lead_field_f3_o2\":{}}},\n",
        fmt_f64(0.82),
        fmt_f64(0.87),
        fmt_f64(0.92),
        fmt_f64(0.05),
        fmt_f64(eloreta_lambda),
        fmt_f64(eloreta_rel_resid),
        fmt_f64(lead_field_12[0 * 12 + 6]),
        fmt_f64(lead_field_12[0 * 12 + 11]),
    ));
    j.push_str(&format!(
        "    \"ds005620_propofol_source_audit\": {{\"subject_count\":{},\"raw_mean_awake_b_int\":{},\"raw_mean_prop_b_int\":{},\"raw_mean_awake_margin\":{},\"raw_mean_prop_margin\":{},\"raw_mean_awake_i_lr\":{},\"raw_mean_prop_i_lr\":{},\"car_mean_awake_b_int\":{},\"car_mean_prop_b_int\":{},\"car_mean_awake_margin\":{},\"car_mean_prop_margin\":{},\"car_mean_awake_i_lr\":{},\"car_mean_prop_i_lr\":{},\"eloreta_mean_awake_b_int\":{},\"eloreta_mean_prop_b_int\":{},\"eloreta_mean_awake_e_ext\":{},\"eloreta_mean_prop_e_ext\":{},\"eloreta_mean_awake_margin\":{},\"eloreta_mean_prop_margin\":{},\"eloreta_mean_awake_u_whole\":{},\"eloreta_mean_prop_u_whole\":{},\"eloreta_positive_u_awake_count\":{},\"eloreta_mean_awake_i_lr\":{},\"eloreta_mean_prop_i_lr\":{},\"wilcoxon_eloreta_awake_minus_prop_b_int\":{},\"wilcoxon_eloreta_awake_minus_prop_margin\":{},\"wilcoxon_eloreta_awake_minus_prop_i_lr\":{},\"wilcoxon_raw_minus_eloreta_awake_i_lr\":{},\"wilcoxon_raw_minus_eloreta_awake_b_int\":{}}},\n",
        p2a_raw_aw_bint.len(),
        fmt_f64(mean_slice(&p2a_raw_aw_bint)),
        fmt_f64(mean_slice(&p2a_raw_pr_bint)),
        fmt_f64(mean_slice(&p2a_raw_aw_margin)),
        fmt_f64(mean_slice(&p2a_raw_pr_margin)),
        fmt_f64(mean_slice(&p2a_raw_aw_ilr)),
        fmt_f64(mean_slice(&p2a_raw_pr_ilr)),
        fmt_f64(mean_slice(&p2a_car_aw_bint)),
        fmt_f64(mean_slice(&p2a_car_pr_bint)),
        fmt_f64(mean_slice(&p2a_car_aw_margin)),
        fmt_f64(mean_slice(&p2a_car_pr_margin)),
        fmt_f64(mean_slice(&p2a_car_aw_ilr)),
        fmt_f64(mean_slice(&p2a_car_pr_ilr)),
        fmt_f64(mean_slice(&p2a_src_aw_bint)),
        fmt_f64(mean_slice(&p2a_src_pr_bint)),
        fmt_f64(mean_slice(&p2a_src_aw_eext)),
        fmt_f64(mean_slice(&p2a_src_pr_eext)),
        fmt_f64(mean_slice(&p2a_src_aw_margin)),
        fmt_f64(mean_slice(&p2a_src_pr_margin)),
        fmt_f64(mean_slice(&p2a_src_aw_u)),
        fmt_f64(mean_slice(&p2a_src_pr_u)),
        p2a_src_aw_u.iter().filter(|&&x| x > 0.0).count(),
        fmt_f64(mean_slice(&p2a_src_aw_ilr)),
        fmt_f64(mean_slice(&p2a_src_pr_ilr)),
        fmt_wilcoxon(&w_5620_src_aw_vs_pr_bint),
        fmt_wilcoxon(&w_5620_src_aw_vs_pr_margin),
        fmt_wilcoxon(&w_5620_src_aw_vs_pr_ilr),
        fmt_wilcoxon(&w_5620_raw_vs_src_aw_ilr),
        fmt_wilcoxon(&w_5620_raw_vs_src_aw_bint),
    ));

    j.push_str("    \"ds005620_tms_pci_audit\": {\n");
    j.push_str(&format!(
        "      \"subject_count\": {}, \"clean10_count\": {}, \"clean10_qa_criterion\": \"kept_awake >= 49 && gmfp_base_uv <= 1.2\", \"mean_awake_pci_full\": {}, \"mean_prop_pci_full\": {}, \"drop_count_full\": {}, \"roc_auc_mann_whitney_full\": {}, \"mean_awake_pci_40ms\": {}, \"mean_prop_pci_40ms\": {}, \"drop_count_40ms\": {}, \"roc_auc_mann_whitney_40ms\": {}, \"mean_awake_pci_clean10\": {}, \"mean_prop_pci_clean10\": {}, \"overlap_rest_count\": {}, \"corr_delta_pci_vs_delta_eloreta_margin\": {},\n",
        pci_aw_full.len(),
        pci_aw_clean10.len(),
        fmt_f64(mean_slice(&pci_aw_full)),
        fmt_f64(mean_slice(&pci_pr_full)),
        pci_drop_count_full,
        fmt_f64(pci_auc_full),
        fmt_f64(mean_slice(&pci_aw_40ms)),
        fmt_f64(mean_slice(&pci_pr_40ms)),
        pci_drop_count_40ms,
        fmt_f64(pci_auc_40ms),
        fmt_f64(mean_slice(&pci_aw_clean10)),
        fmt_f64(mean_slice(&pci_pr_clean10)),
        overlap_delta_pci.len(),
        fmt_f64(pci_vs_src_margin_r),
    ));
    j.push_str(&format!("      \"wilcoxon_full\": {},\n", fmt_wilcoxon(&w_pci_full)));
    j.push_str(&format!("      \"wilcoxon_40ms\": {},\n", fmt_wilcoxon(&w_pci_40ms)));
    j.push_str(&format!("      \"wilcoxon_clean10\": {},\n", fmt_wilcoxon(&w_pci_clean10)));
    j.push_str("      \"subjects\": [\n");
    for (idx, r) in pci_sub_rows.iter().enumerate() {
        let comma = if idx + 1 < pci_sub_rows.len() { "," } else { "" };
        j.push_str(&format!(
            "        {{\"subject_id\":\"{}\",\"clean10\":{},\"kept_awake\":{},\"gmfp_base_uv\":{},\"awake_pci_full\":{},\"prop_pci_full\":{},\"awake_pci_40ms\":{},\"prop_pci_40ms\":{},\"awake_active_comps\":{},\"prop_active_comps\":{}}}{}\n",
            r.0, r.1, r.2, fmt_f64(r.3), fmt_f64(r.4), fmt_f64(r.5), fmt_f64(r.6), fmt_f64(r.7), r.8, r.9, comma
        ));
    }
    j.push_str("      ]\n    },\n");

    j.push_str(&format!(
        "    \"ds002721_affective_audit\": {{\"subject_count\":{},\"total_trials\":{},\"raw_mean_base_b_int\":{},\"raw_mean_music_b_int\":{},\"eloreta_mean_base_b_int\":{},\"eloreta_mean_music_b_int\":{},\"raw_mean_base_i_lr\":{},\"eloreta_mean_base_i_lr\":{},\"eloreta_mean_music_i_lr\":{},\"wilcoxon_raw_minus_eloreta_base_i_lr\":{},\"wilcoxon_eloreta_music_minus_base_b_int\":{},\"mean_beh_r_val_aro\":{},\"mean_beh_vif\":{},\"neural_axis_abs_cos\":{},\"mean_faa_beta_val\":{},\"mean_faa_beta_aro\":{},\"mean_bg_beta_val\":{},\"mean_bg_beta_aro\":{},\"mean_alpha_beta_val\":{},\"mean_alpha_beta_aro\":{},\"wilcoxon_faa_beta_val\":{},\"wilcoxon_faa_beta_aro\":{},\"wilcoxon_bg_beta_val\":{},\"wilcoxon_bg_beta_aro\":{},\"wilcoxon_alpha_beta_val\":{},\"wilcoxon_alpha_beta_aro\":{}}},\n",
        p2c_raw_base_bint.len(),
        d2721_total_trials,
        fmt_f64(mean_slice(&p2c_raw_base_bint)),
        fmt_f64(mean_slice(&p2c_raw_mus_bint)),
        fmt_f64(mean_slice(&p2c_src_base_bint)),
        fmt_f64(mean_slice(&p2c_src_mus_bint)),
        fmt_f64(mean_slice(&p2c_raw_base_ilr)),
        fmt_f64(mean_slice(&p2c_src_base_ilr)),
        fmt_f64(mean_slice(&p2c_src_mus_ilr)),
        fmt_wilcoxon(&w_2721_raw_vs_src_ilr),
        fmt_wilcoxon(&w_2721_src_mus_vs_base_bint),
        fmt_f64(mean_slice(&d2721_beh_r)),
        fmt_f64(mean_slice(&d2721_beh_vif)),
        fmt_f64(d2721_axis_cos),
        fmt_f64(mean_slice(&d2721_faa_bval)),
        fmt_f64(mean_slice(&d2721_faa_baro)),
        fmt_f64(mean_slice(&d2721_bg_bval)),
        fmt_f64(mean_slice(&d2721_bg_baro)),
        fmt_f64(mean_slice(&d2721_alpha_bval)),
        fmt_f64(mean_slice(&d2721_alpha_baro)),
        fmt_wilcoxon(&w_2721_faa_bval),
        fmt_wilcoxon(&w_2721_faa_baro),
        fmt_wilcoxon(&w_2721_bg_bval),
        fmt_wilcoxon(&w_2721_bg_baro),
        fmt_wilcoxon(&w_2721_alpha_bval),
        fmt_wilcoxon(&w_2721_alpha_baro),
    ));

    j.push_str(&format!(
        "    \"ds003751_dens_audit\": {{\"subject_count\":{},\"clean_scalp_trials\":{},\"raw_mean_base_b_int\":{},\"car_mean_base_b_int\":{},\"eloreta_mean_base_b_int\":{},\"raw_mean_base_i_lr\":{},\"car_mean_base_i_lr\":{},\"eloreta_mean_base_i_lr\":{},\"min_cholesky_diag_car\":{},\"wilcoxon_raw_minus_eloreta_base_i_lr\":{},\"mean_beh_r_val_aro\":{},\"mean_beh_vif\":{},\"mean_faa_beta_val\":{},\"mean_faa_beta_aro\":{},\"mean_bg_beta_val\":{},\"mean_bg_beta_aro\":{},\"mean_emg_beta_val\":{},\"mean_emg_beta_aro\":{},\"wilcoxon_faa_beta_val\":{},\"wilcoxon_faa_beta_aro\":{},\"wilcoxon_bg_beta_val\":{},\"wilcoxon_bg_beta_aro\":{},\"wilcoxon_emg_beta_val\":{},\"wilcoxon_emg_beta_aro\":{}}}\n",
        p2d_raw_bint.len(),
        d3751_clean_trials,
        fmt_f64(mean_slice(&p2d_raw_bint)),
        fmt_f64(mean_slice(&p2d_car_bint)),
        fmt_f64(mean_slice(&p2d_src_bint)),
        fmt_f64(mean_slice(&p2d_raw_ilr)),
        fmt_f64(mean_slice(&p2d_car_ilr)),
        fmt_f64(mean_slice(&p2d_src_ilr)),
        fmt_f64(d3751_min_chol_car),
        fmt_wilcoxon(&w_3751_raw_vs_src_ilr),
        fmt_f64(mean_slice(&d3751_beh_r)),
        fmt_f64(mean_slice(&d3751_beh_vif)),
        fmt_f64(mean_slice(&d3751_faa_bval)),
        fmt_f64(mean_slice(&d3751_faa_baro)),
        fmt_f64(mean_slice(&d3751_bg_bval)),
        fmt_f64(mean_slice(&d3751_bg_baro)),
        fmt_f64(mean_slice(&d3751_emg_bval)),
        fmt_f64(mean_slice(&d3751_emg_baro)),
        fmt_wilcoxon(&w_3751_faa_bval),
        fmt_wilcoxon(&w_3751_faa_baro),
        fmt_wilcoxon(&w_3751_bg_bval),
        fmt_wilcoxon(&w_3751_bg_baro),
        fmt_wilcoxon(&w_3751_emg_bval),
        fmt_wilcoxon(&w_3751_emg_baro),
    ));
    j.push_str("  },\n");

    // Part 3 JSON
    j.push_str("  \"part3_split_brain_callosotomy_diagnostic\": {\n");
    j.push_str(&format!(
        "    \"baseline_snr\": {}, \"baseline_lambda\": {}, \"pci_intact_reference\": {}, \"pci_intact_cv\": {},\n",
        fmt_f64(baseline_snr),
        fmt_f64(eloreta_lambda),
        fmt_f64(pci_intact_ref),
        fmt_f64(pci_intact_cv),
    ));
    j.push_str("    \"kappa_sweep\": [\n");
    for (idx, r) in callosotomy_sweep.iter().enumerate() {
        let comma = if idx + 1 < callosotomy_sweep.len() { "," } else { "" };
        j.push_str(&format!(
            "      {{\"kappa\":{},\"i_cort_lr\":{},\"b_int_cort_whole\":{},\"b_int_cort_hemi_l\":{},\"u_cort_whole\":{},\"u_cort_hemi_l\":{},\"i_scalp_lr\":{},\"b_int_scalp_whole\":{},\"i_eloreta_lr\":{},\"b_int_eloreta_whole\":{},\"i_tikhonov_mn_lr\":{},\"spurious_suppression_ratio\":{},\"pci_l_to_r_model\":{}}}{}\n",
            fmt_f64(r.kappa),
            fmt_f64(r.i_cort_lr),
            fmt_f64(r.b_int_cort_whole),
            fmt_f64(r.b_int_cort_hemi_l),
            fmt_f64(r.u_cort_whole),
            fmt_f64(r.u_cort_hemi_l),
            fmt_f64(r.i_scalp_lr),
            fmt_f64(r.b_int_scalp_whole),
            fmt_f64(r.i_eloreta_lr),
            fmt_f64(r.b_int_eloreta_whole),
            fmt_f64(r.i_tikhonov_mn_lr),
            fmt_f64(r.spurious_suppression_ratio),
            fmt_f64(r.pci_l_to_r_model),
            comma
        ));
    }
    j.push_str("    ],\n");
    j.push_str("    \"snr_lambda_grid\": [\n");
    for (idx, r) in snr_lam_rows.iter().enumerate() {
        let comma = if idx + 1 < snr_lam_rows.len() { "," } else { "" };
        j.push_str(&format!(
            "      {{\"snr\":{},\"lambda\":{},\"kappa0_i_scalp_lr\":{},\"kappa0_i_eloreta_lr\":{},\"kappa1_i_scalp_lr\":{},\"kappa1_i_eloreta_lr\":{},\"scalp_contrast_ratio\":{},\"eloreta_contrast_ratio\":{}}}{}\n",
            fmt_f64(r.snr),
            fmt_f64(r.lambda),
            fmt_f64(r.kappa0_i_scalp_lr),
            fmt_f64(r.kappa0_i_eloreta_lr),
            fmt_f64(r.kappa1_i_scalp_lr),
            fmt_f64(r.kappa1_i_eloreta_lr),
            fmt_f64(r.scalp_contrast_ratio),
            fmt_f64(r.eloreta_contrast_ratio),
            comma
        ));
    }
    j.push_str("    ],\n");
    j.push_str("    \"clinical_power_bounds\": [\n");
    for (idx, r) in power_rows.iter().enumerate() {
        let comma = if idx + 1 < power_rows.len() { "," } else { "" };
        j.push_str(&format!(
            "      {{\"modality\":\"{}\",\"intact_mean\":{},\"callosotomy_mean\":{},\"empirical_mean\":{},\"empirical_sd\":{},\"empirical_cv\":{},\"sd_cv_matched\":{},\"cohens_d\":{},\"n_80_exact_t\":{},\"power_at_n80_exact_t\":{},\"n_90_exact_t\":{},\"power_at_n90_exact_t\":{},\"n_80_asymp_z\":{},\"n_90_asymp_z\":{},\"n_min_wilcoxon_p05\":{},\"raw_unscaled_sd\":{},\"raw_unscaled_cohens_d\":{},\"raw_unscaled_n_80_exact_t\":{},\"raw_unscaled_n_90_exact_t\":{}}}{}\n",
            r.modality,
            fmt_f64(r.intact_mean),
            fmt_f64(r.callosotomy_mean),
            fmt_f64(r.empirical_mean),
            fmt_f64(r.empirical_sd),
            fmt_f64(r.empirical_cv),
            fmt_f64(r.sd_cv_matched),
            fmt_f64(r.cohens_d),
            r.n_80_exact_t,
            fmt_f64(r.power_at_n80_exact_t),
            r.n_90_exact_t,
            fmt_f64(r.power_at_n90_exact_t),
            r.n_80_asymp_z,
            r.n_90_asymp_z,
            r.n_min_wilcoxon_p05,
            fmt_f64(r.raw_unscaled_sd),
            fmt_f64(r.raw_unscaled_cohens_d),
            r.raw_unscaled_n_80_exact_t,
            r.raw_unscaled_n_90_exact_t,
            comma
        ));
    }
    j.push_str("    ]\n  },\n");

    // Structural invariants & epistemic boundaries
    j.push_str(&format!(
        "  \"structural_invariants\": {{\"pd_matrices_checked\":{},\"global_min_cholesky_diag\":{},\"ssa_matrices_checked\":{},\"global_min_ssa_cmi\":{},\"wiener_matrices_checked\":{},\"global_min_wiener_petz_gap\":{},\"global_max_wiener_f_root\":{},\"laminar_matrices_checked\":{},\"total_laminar_crossings\":{},\"total_nopen_crossings\":{},\"scale_matrices_checked\":{},\"global_max_corr_vs_cov_scale_err\":{}}},\n",
        total_pd_checked,
        fmt_f64(global_min_chol),
        total_ssa_checked,
        fmt_f64(global_min_ssa),
        total_wiener_checked,
        fmt_f64(global_min_wp_gap),
        fmt_f64(global_max_wp_f),
        total_laminar_checked,
        total_laminar_crossings,
        total_nopen_crossings,
        total_scale_checked,
        fmt_f64(global_max_scale_err),
    ));
    j.push_str("  \"epistemic_boundaries\": {\n");
    j.push_str("    \"real_human_intracranial_ecog_ingested\": true,\n");
    j.push_str("    \"real_human_tms_eeg_pci_audited\": true,\n");
    j.push_str("    \"real_human_affective_eeg_source_audited\": true,\n");
    j.push_str("    \"intracranial_bipolar_demixing_tested\": true,\n");
    j.push_str("    \"prospective_clinical_callosotomy_tmseeg_ingested\": false,\n");
    j.push_str("    \"prospective_affective_bipolar_seeg_ingested\": false\n");
    j.push_str("  }\n");
    j.push_str("}\n");
    j
}

fn main() {
    let args: Vec<String> = std::env::args().collect();
    let is_smoke = args.iter().any(|a| a == "--smoke");
    let out_idx = args.iter().position(|a| a == "--out");
    let json = run_audit(is_smoke);
    if let Some(i) = out_idx {
        let path = args.get(i + 1).expect("Missing path after --out");
        fs::write(path, &json).unwrap_or_else(|e| panic!("Failed to write {}: {}", path, e));
    } else {
        print!("{}", json);
    }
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
    fn test_three_shell_lead_field_symmetric_spd_and_mirror() {
        let lf = build_three_shell_lead_field_12x12();
        for i in 0..12 {
            assert!((lf[i * 12 + i] - 1.0).abs() < 1e-14);
            for j in 0..12 {
                assert!((lf[i * 12 + j] - lf[j * 12 + i]).abs() < 1e-14);
            }
        }
        // Left-right mirror symmetry: F3-C3 == F4-C4
        assert!((lf[0 * 12 + 2] - lf[6 * 12 + 8]).abs() < 1e-12);
        let (_, min_d) = cholesky_lower(&lf, 12).expect("3-shell lead-field must be strictly SPD");
        assert!(min_d > 0.01, "min_d={}", min_d);
    }

    #[test]
    fn test_eloreta_convergence_and_noiseless_limit() {
        let lf = build_three_shell_lead_field_12x12();
        let (w_e, rel_resid) = build_eloreta_operator(&lf, 12, 0.05, 40);
        assert!(rel_resid < 1e-12, "eLORETA convergence residual={}", rel_resid);
        let (w_tiny, _) = build_eloreta_operator(&lf, 12, 1e-10, 40);
        let prod = matmul(&w_tiny, &lf, 12, 12, 12);
        for i in 0..12 {
            for j in 0..12 {
                let target = if i == j { 1.0 } else { 0.0 };
                assert!(
                    (prod[i * 12 + j] - target).abs() < 1e-6,
                    "W*L[{},{}]={}",
                    i,
                    j,
                    prod[i * 12 + j]
                );
            }
        }
        let _ = w_e;
    }

    #[test]
    fn test_callosotomy_kappa0_exact_zero_cortical_and_positive_scalp() {
        let lf = build_three_shell_lead_field_12x12();
        let lf_t = transpose(&lf, 12, 12);
        let left6: Vec<usize> = (0..6).collect();
        let right6: Vec<usize> = (6..12).collect();
        let s0 = build_callosotomy_cortical_cov(0.0);
        let i_cort = gaussian_mi(&s0, 12, &left6, &right6);
        assert!(i_cort.abs() < 1e-14, "Expected exact 0 cortical MI, got {}", i_cort);
        let l_s = matmul(&lf, &s0, 12, 12, 12);
        let mut s_scalp = matmul(&l_s, &lf_t, 12, 12, 12);
        for i in 0..12 {
            s_scalp[i * 12 + i] += 0.05;
        }
        let i_scalp = gaussian_mi(&s_scalp, 12, &left6, &right6);
        assert!(i_scalp > 0.1, "Expected positive scalp volume-conduction MI, got {}", i_scalp);
    }

    #[test]
    fn test_exact_two_sample_t_power_null_and_benchmarks() {
        // Exact two-sided critical values for df = 1, 2, 10 at alpha = 0.05
        let t1 = student_t_crit_two_sided(1, 0.05);
        assert!((t1 - (std::f64::consts::PI * 0.475).tan()).abs() < 1e-11, "t1={}", t1);
        let t2 = student_t_crit_two_sided(2, 0.05);
        assert!((t2 - (2.0 * 0.9025 / 0.0975_f64).sqrt()).abs() < 1e-11, "t2={}", t2);
        let t10 = student_t_crit_two_sided(10, 0.05);
        assert!((t10 - 2.2281388519649385).abs() < 1e-9, "t10={}", t10);
        // Under H0 (d = 0), exact two-sample t power must equal alpha = 0.05 for every n >= 2
        for n in [2usize, 3, 5, 10, 20] {
            let pw0 = exact_two_sample_t_power(n, 0.0, 0.05);
            assert!((pw0 - 0.05).abs() < 1e-12, "n={} pw0={}", n, pw0);
        }
        // Standard benchmark: d = 1.0, alpha = 0.05 two-sided requires exact n = 17 per group for 80% power
        let (n80, pw80) = min_n_exact_two_sample_t(1.0, 0.80, 0.05);
        assert_eq!(n80, 17);
        assert!(pw80 >= 0.80 && exact_two_sample_t_power(16, 1.0, 0.05) < 0.80);
    }

    #[test]
    fn test_full_smoke_run_invariants() {
        let json = run_audit(true);
        let val = parse_json(&json);
        assert!(val.get("input_sha256").get("all_pins_verified").as_bool());
        let inv = val.get("structural_invariants");
        assert!(inv.get("global_min_cholesky_diag").as_f64() > 0.0);
        assert!(inv.get("global_min_ssa_cmi").as_f64() >= -1e-12);
        assert!(inv.get("global_min_wiener_petz_gap").as_f64() >= -1e-12);
        assert_eq!(inv.get("total_laminar_crossings").as_f64().round() as usize, 0);
        assert!(inv.get("total_nopen_crossings").as_f64() > 100.0);
        assert!(inv.get("global_max_corr_vs_cov_scale_err").as_f64() < 1e-12);
    }
}
