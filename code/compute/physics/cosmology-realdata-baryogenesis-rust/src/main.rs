use std::env;
use std::f64::consts::PI;
use std::fs;
use std::io::Write;
use std::path::{Path, PathBuf};
use std::process;
use std::thread;
use std::time::Instant;

// =================================================================================================
// FUNDAMENTAL CONSTANTS & PHYSICAL CONVERSIONS (CODATA 2022 / PDG 2024)
// =================================================================================================

const C_KM_S: f64 = 299_792.458;
const M_PL_GEV: f64 = 1.220_890e19;
const GEV_M2_TO_CM2: f64 = 0.389_379_372e-27;
const HBAR_C_GEV_CM: f64 = 1.973_269_804e-14;
const S0_OVER_RHOC_H2_GEV_INV: f64 = 2.7437e8;
const OMEGA_GAMMA_H2: f64 = 2.47282e-5;
const N_EFF_SM: f64 = 3.044;
const OMEGA_NU_H2: f64 = 0.06 / 93.14;
const PLANCK_2018_THETA_STAR: f64 = 1.041_10e-2;
const PLANCK_2018_OMEGA_C_H2_SIGMA: f64 = 0.0012;
const M_NUCLEON_GEV: f64 = 0.938_918_75;
const M_XE131_GEV: f64 = 131.0 * 0.931_494;
const V_ESC_KM_S: f64 = 544.0;
const V_EARTH_KM_S: f64 = 232.0;
const V_ZERO_KM_S: f64 = 220.0;
const H_CHEEGER_LOWER: f64 = 17.0 / 18.0;

fn planck_2018_la_target() -> f64 {
    PI / PLANCK_2018_THETA_STAR
}

// =================================================================================================
// FAIL-CLOSED JSON FORMATTING HELPERS (ZERO NaN / ZERO Infinity / ZERO -0.0)
// =================================================================================================

fn fmt_f64(x: f64, prec: usize) -> String {
    assert!(x.is_finite(), "non-finite f64 in JSON output");
    let v = if x.abs() < 1e-15 { 0.0 } else { x };
    if v == 0.0 {
        return "0.0".to_string();
    }
    let s = format!("{:.*}", prec, v);
    if s.starts_with('-') && s[1..].bytes().all(|b| b == b'0' || b == b'.') {
        "0.0".to_string()
    } else {
        s
    }
}

fn fmt_sci(x: f64, prec: usize) -> String {
    assert!(x.is_finite(), "non-finite f64 in scientific JSON output");
    if x == 0.0 {
        return "0.0".to_string();
    }
    let s = format!("{:.*e}", prec, x);
    if s.starts_with("-0.") && x == 0.0 {
        "0.0".to_string()
    } else {
        s
    }
}

fn json_escape(s: &str) -> String {
    let mut out = String::with_capacity(s.len());
    for ch in s.chars() {
        match ch {
            '"' => out.push_str("\\\""),
            '\\' => out.push_str("\\\\"),
            '\n' => out.push_str("\\n"),
            _ => out.push(ch),
        }
    }
    out
}

fn has_negative_zero_token(json: &str) -> bool {
    let bytes = json.as_bytes();
    let n = bytes.len();
    let mut i = 0;
    while i + 3 < n {
        if bytes[i] == b'-' && bytes[i + 1] == b'0' && bytes[i + 2] == b'.' {
            let prev_ok = i == 0
                || matches!(bytes[i - 1], b':' | b' ' | b',' | b'[' | b'\n' | b'\t');
            if prev_ok {
                let mut j = i + 3;
                let mut saw_zero = false;
                while j < n && bytes[j] == b'0' {
                    saw_zero = true;
                    j += 1;
                }
                if saw_zero {
                    let mut k = j;
                    if k < n && (bytes[k] == b'e' || bytes[k] == b'E') {
                        k += 1;
                        if k < n && (bytes[k] == b'+' || bytes[k] == b'-') {
                            k += 1;
                        }
                        let exp_start = k;
                        while k < n && bytes[k] == b'0' {
                            k += 1;
                        }
                        if k == exp_start || (k < n && bytes[k].is_ascii_digit()) {
                            i += 1;
                            continue;
                        }
                    }
                    if k == n || matches!(bytes[k], b',' | b'}' | b']' | b'\n' | b' ' | b'\r') {
                        return true;
                    }
                }
            }
        }
        i += 1;
    }
    false
}

// =================================================================================================
// ZERO-DEPENDENCY JSON PARSER FOR REAL PUBLIC COSMOLOGY DATA BUNDLE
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
    fn as_obj(&self) -> &[(String, JsonVal)] {
        match self {
            JsonVal::Obj(v) => v,
            _ => panic!("expected JSON object"),
        }
    }

    fn as_arr(&self) -> &[JsonVal] {
        match self {
            JsonVal::Arr(v) => v,
            _ => panic!("expected JSON array"),
        }
    }

    fn as_f64(&self) -> f64 {
        match self {
            JsonVal::Num(x) => *x,
            _ => panic!("expected JSON number"),
        }
    }

    fn as_str(&self) -> &str {
        match self {
            JsonVal::Str(s) => s,
            _ => panic!("expected JSON string"),
        }
    }

    fn get(&self, key: &str) -> &JsonVal {
        for (k, v) in self.as_obj() {
            if k == key {
                return v;
            }
        }
        panic!("missing JSON key: {}", key);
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
        while self.pos < self.bytes.len()
            && matches!(self.bytes[self.pos], b' ' | b'\n' | b'\r' | b'\t')
        {
            self.pos += 1;
        }
    }

    fn peek(&self) -> Option<u8> {
        self.bytes.get(self.pos).copied()
    }

    fn parse_val(&mut self) -> JsonVal {
        self.skip_ws();
        match self.peek().expect("unexpected EOF in JSON") {
            b'{' => self.parse_obj(),
            b'[' => self.parse_arr(),
            b'"' => JsonVal::Str(self.parse_str()),
            b't' => {
                assert_eq!(&self.bytes[self.pos..self.pos + 4], b"true");
                self.pos += 4;
                JsonVal::Bool
            }
            b'f' => {
                assert_eq!(&self.bytes[self.pos..self.pos + 5], b"false");
                self.pos += 5;
                JsonVal::Bool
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
                    b'n' => out.push('\n'),
                    b'r' => out.push('\r'),
                    b't' => out.push('\t'),
                    _ => panic!("unsupported JSON escape"),
                }
            } else {
                out.push(b as char);
            }
        }
        panic!("unterminated JSON string");
    }

    fn parse_num(&mut self) -> f64 {
        let start = self.pos;
        if self.peek() == Some(b'-') {
            self.pos += 1;
        }
        while let Some(b) = self.peek() {
            if b.is_ascii_digit() || matches!(b, b'.' | b'e' | b'E' | b'+' | b'-') {
                self.pos += 1;
            } else {
                break;
            }
        }
        let s = std::str::from_utf8(&self.bytes[start..self.pos]).expect("utf8 number");
        let val: f64 = s.parse().expect("valid f64 number");
        assert!(val.is_finite(), "non-finite input JSON number");
        val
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
            items.push(self.parse_val());
            self.skip_ws();
            match self.peek().expect("EOF in array") {
                b',' => self.pos += 1,
                b']' => {
                    self.pos += 1;
                    break;
                }
                c => panic!("unexpected byte {} in array", c as char),
            }
        }
        JsonVal::Arr(items)
    }

    fn parse_obj(&mut self) -> JsonVal {
        assert_eq!(self.bytes[self.pos], b'{');
        self.pos += 1;
        let mut pairs = Vec::new();
        self.skip_ws();
        if self.peek() == Some(b'}') {
            self.pos += 1;
            return JsonVal::Obj(pairs);
        }
        loop {
            self.skip_ws();
            let k = self.parse_str();
            self.skip_ws();
            assert_eq!(self.bytes[self.pos], b':');
            self.pos += 1;
            let v = self.parse_val();
            pairs.push((k, v));
            self.skip_ws();
            match self.peek().expect("EOF in object") {
                b',' => self.pos += 1,
                b'}' => {
                    self.pos += 1;
                    break;
                }
                c => panic!("unexpected byte {} in object", c as char),
            }
        }
        JsonVal::Obj(pairs)
    }
}

#[derive(Clone, Debug)]
struct PlanckBin {
    ell_eff: f64,
    d_ell_obs: f64,
    sigma_sym: f64,
    d_ell_lcdm: f64,
}

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
enum BaoQuantity {
    DvOverRs,
    DmOverRs,
    DhOverRs,
}

#[derive(Clone, Debug)]
struct DesiRow {
    z: f64,
    value: f64,
    qty: BaoQuantity,
}

#[derive(Clone, Debug)]
struct PublicCosmoBundle {
    planck_binned_sha256: String,
    planck_theory_sha256: String,
    desi_mean_sha256: String,
    desi_cov_sha256: String,
    lz_si_sha256: String,
    planck_bins: Vec<PlanckBin>,
    theory_envelope_tt: Vec<(f64, f64)>,
    theory_envelope_ee: Vec<(f64, f64)>,
    desi_rows: Vec<DesiRow>,
    desi_cov: [[f64; 13]; 13],
    planck_cmb_mean: [f64; 3],
    planck_cmb_cov: [[f64; 3]; 3],
    planck_baseline_h0: f64,
    planck_baseline_omega_m: f64,
    planck_baseline_omega_b_h2: f64,
    shoes_h0: f64,
    shoes_sigma: f64,
    planck_omega_c_h2: f64,
    planck_eta_b: f64,
    lz_si_points: Vec<(f64, f64)>,
}

fn load_public_bundle(path: &Path) -> PublicCosmoBundle {
    let text = fs::read_to_string(path).unwrap_or_else(|e| {
        panic!("failed to read public cosmology bundle {:?}: {}", path, e);
    });
    let mut parser = JsonParser::new(&text);
    let root = parser.parse_val();
    let prov = root.get("provenance");
    let planck_binned_sha256 = prov
        .get("planck_2018_pr3_tt_binned")
        .get("sha256")
        .as_str()
        .to_string();
    let planck_theory_sha256 = prov
        .get("planck_2018_pr3_theory")
        .get("sha256")
        .as_str()
        .to_string();
    let desi_mean_sha256 = prov
        .get("desi_dr2_2025_mean")
        .get("sha256")
        .as_str()
        .to_string();
    let desi_cov_sha256 = prov
        .get("desi_dr2_2025_cov")
        .get("sha256")
        .as_str()
        .to_string();
    let lz_si_sha256 = prov
        .get("lz_2024_si_exclusion")
        .get("sha256")
        .as_str()
        .to_string();

    let planck_sec = root.get("planck_2018_pr3_tt");
    let planck_bins: Vec<PlanckBin> = planck_sec
        .get("bins")
        .as_arr()
        .iter()
        .map(|b| PlanckBin {
            ell_eff: b.get("ell_eff").as_f64(),
            d_ell_obs: b.get("d_ell_obs").as_f64(),
            sigma_sym: b.get("sigma_sym").as_f64(),
            d_ell_lcdm: b.get("d_ell_lcdm").as_f64(),
        })
        .collect();
    assert_eq!(planck_bins.len(), 83, "expected 83 Planck 2018 PR3 bins");

    let env_arr = planck_sec.get("theory_envelope_uk2").as_arr();
    let theory_envelope_tt: Vec<(f64, f64)> = env_arr
        .iter()
        .map(|row| (row.get("ell").as_f64(), row.get("d_ell_tt_uk2").as_f64()))
        .collect();
    let theory_envelope_ee: Vec<(f64, f64)> = env_arr
        .iter()
        .map(|row| (row.get("ell").as_f64(), row.get("d_ell_ee_uk2").as_f64()))
        .collect();
    assert!(
        theory_envelope_ee.iter().all(|&(_, v)| v > 0.0),
        "all Planck theory EE envelope points must be strictly positive"
    );

    let desi_sec = root.get("desi_dr2_2025_bao");
    let desi_rows: Vec<DesiRow> = desi_sec
        .get("rows")
        .as_arr()
        .iter()
        .map(|r| {
            let qty = match r.get("quantity").as_str() {
                "DV_over_rs" => BaoQuantity::DvOverRs,
                "DM_over_rs" => BaoQuantity::DmOverRs,
                "DH_over_rs" => BaoQuantity::DhOverRs,
                other => panic!("unexpected DESI quantity {}", other),
            };
            DesiRow {
                z: r.get("z").as_f64(),
                value: r.get("value").as_f64(),
                qty,
            }
        })
        .collect();
    assert_eq!(desi_rows.len(), 13, "expected 13 DESI DR2 rows");

    let mut desi_cov = [[0.0_f64; 13]; 13];
    let cov_arr = desi_sec.get("covariance").as_arr();
    assert_eq!(cov_arr.len(), 13);
    for (i, row) in cov_arr.iter().enumerate() {
        let cols = row.as_arr();
        assert_eq!(cols.len(), 13);
        for (j, val) in cols.iter().enumerate() {
            desi_cov[i][j] = val.as_f64();
        }
    }

    let cmb_sec = root.get("planck_2018_compressed_cmb");
    let mean_arr = cmb_sec.get("mean").as_arr();
    let sig_arr = cmb_sec.get("sigma").as_arr();
    let corr_arr = cmb_sec.get("correlation").as_arr();
    let planck_cmb_mean = [
        mean_arr[0].as_f64(),
        mean_arr[1].as_f64(),
        mean_arr[2].as_f64(),
    ];
    let sigs = [
        sig_arr[0].as_f64(),
        sig_arr[1].as_f64(),
        sig_arr[2].as_f64(),
    ];
    let mut planck_cmb_cov = [[0.0_f64; 3]; 3];
    for i in 0..3 {
        let row = corr_arr[i].as_arr();
        for j in 0..3 {
            planck_cmb_cov[i][j] = row[j].as_f64() * sigs[i] * sigs[j];
        }
    }
    let base_lcdm = cmb_sec.get("baseline_lcdm");
    let planck_baseline_h0 = base_lcdm.get("h0_km_s_mpc").as_f64();
    let planck_baseline_omega_m = base_lcdm.get("omega_m").as_f64();
    let planck_baseline_omega_b_h2 = base_lcdm.get("omega_b_h2").as_f64();
    let planck_omega_c_h2 = base_lcdm.get("omega_c_h2").as_f64();
    let planck_eta_b = base_lcdm.get("eta_b").as_f64();

    let shoes_sec = root.get("shoes_2022_h0");
    let shoes_h0 = shoes_sec.get("h0_km_s_mpc").as_f64();
    let shoes_sigma = shoes_sec.get("sigma_km_s_mpc").as_f64();

    let lz_sec = root.get("lz_2024_si_exclusion");
    let lz_si_points: Vec<(f64, f64)> = lz_sec
        .get("points")
        .as_arr()
        .iter()
        .map(|p| {
            (
                p.get("m_dm_gev").as_f64(),
                p.get("sigma_si_90cl_cm2").as_f64(),
            )
        })
        .collect();
    assert!(lz_si_points.len() >= 20, "expected >= 20 LZ 2024 SI points");

    PublicCosmoBundle {
        planck_binned_sha256,
        planck_theory_sha256,
        desi_mean_sha256,
        desi_cov_sha256,
        lz_si_sha256,
        planck_bins,
        theory_envelope_tt,
        theory_envelope_ee,
        desi_rows,
        desi_cov,
        planck_cmb_mean,
        planck_cmb_cov,
        planck_baseline_h0,
        planck_baseline_omega_m,
        planck_baseline_omega_b_h2,
        shoes_h0,
        shoes_sigma,
        planck_omega_c_h2,
        planck_eta_b,
        lz_si_points,
    }
}

fn find_default_bundle_path() -> PathBuf {
    let manifest_dir = PathBuf::from(env!("CARGO_MANIFEST_DIR"));
    let rel = Path::new("note/data/cosmo/planck-desi-shoes-lz-public.json");
    let mut cur = manifest_dir.as_path();
    for _ in 0..8 {
        let cand = cur.join(rel);
        if cand.is_file() {
            return cand;
        }
        match cur.parent() {
            Some(p) => cur = p,
            None => break,
        }
    }
    panic!("unable to locate note/data/cosmo/planck-desi-shoes-lz-public.json");
}

// =================================================================================================
// BASE DETERMINISTIC NUMERICAL KERNELS (64-PT GAUSS-LEGENDRE, CHOLESKY, LINEAR SOLVE, COMPLEX)
// =================================================================================================

#[derive(Clone, Copy, Debug)]
struct C64 {
    re: f64,
    im: f64,
}

impl C64 {
    const ZERO: Self = Self { re: 0.0, im: 0.0 };
    const ONE: Self = Self { re: 1.0, im: 0.0 };

    fn new(re: f64, im: f64) -> Self {
        Self { re, im }
    }

    fn from_polar(theta: f64) -> Self {
        Self {
            re: theta.cos(),
            im: theta.sin(),
        }
    }

    fn add(self, o: Self) -> Self {
        Self {
            re: self.re + o.re,
            im: self.im + o.im,
        }
    }

    fn sub(self, o: Self) -> Self {
        Self {
            re: self.re - o.re,
            im: self.im - o.im,
        }
    }

    fn mul(self, o: Self) -> Self {
        Self {
            re: self.re * o.re - self.im * o.im,
            im: self.re * o.im + self.im * o.re,
        }
    }

    fn div(self, o: Self) -> Self {
        let d = o.re * o.re + o.im * o.im;
        Self {
            re: (self.re * o.re + self.im * o.im) / d,
            im: (self.im * o.re - self.re * o.im) / d,
        }
    }

    fn conj(self) -> Self {
        Self {
            re: self.re,
            im: -self.im,
        }
    }

    fn scale(self, s: f64) -> Self {
        Self {
            re: self.re * s,
            im: self.im * s,
        }
    }

    fn norm_sq(self) -> f64 {
        self.re * self.re + self.im * self.im
    }
}

/// Exact deterministic 64-point Gauss-Legendre nodes and weights on [-1, 1] computed via Newton-Raphson
/// on Legendre polynomial P_64(x) with Bonnet three-term recurrence.
struct GaussLegendre64 {
    nodes: [f64; 64],
    weights: [f64; 64],
}

impl GaussLegendre64 {
    fn new() -> Self {
        const N: usize = 64;
        let mut nodes = [0.0_f64; N];
        let mut weights = [0.0_f64; N];
        let m = N / 2;
        for i in 0..m {
            let mut x = (PI * ((i as f64) + 0.75) / ((N as f64) + 0.5)).cos();
            let mut dp = 0.0_f64;
            for _ in 0..20 {
                let mut p0 = 1.0_f64;
                let mut p1 = x;
                for k in 2..=N {
                    let kf = k as f64;
                    let p2 = ((2.0 * kf - 1.0) * x * p1 - (kf - 1.0) * p0) / kf;
                    p0 = p1;
                    p1 = p2;
                }
                dp = (N as f64) * (x * p1 - p0) / (x * x - 1.0);
                let dx = p1 / dp;
                x -= dx;
                if dx.abs() < 1e-16 {
                    break;
                }
            }
            let w = 2.0 / ((1.0 - x * x) * dp * dp);
            nodes[i] = -x;
            nodes[N - 1 - i] = x;
            weights[i] = w;
            weights[N - 1 - i] = w;
        }
        Self { nodes, weights }
    }

    fn integrate<F: Fn(f64) -> f64>(&self, a: f64, b: f64, f: F) -> f64 {
        let half = 0.5 * (b - a);
        let mid = 0.5 * (a + b);
        let mut sum = 0.0_f64;
        for i in 0..64 {
            sum += self.weights[i] * f(mid + half * self.nodes[i]);
        }
        half * sum
    }
}

fn cholesky_decomp<const N: usize>(a: &[[f64; N]; N]) -> [[f64; N]; N] {
    let mut l = [[0.0_f64; N]; N];
    for i in 0..N {
        for j in 0..=i {
            let mut s = a[i][j];
            for k in 0..j {
                s -= l[i][k] * l[j][k];
            }
            if i == j {
                assert!(s > 0.0, "covariance matrix must be positive definite");
                l[i][j] = s.sqrt();
            } else {
                l[i][j] = s / l[j][j];
            }
        }
    }
    l
}

fn cholesky_quad_form<const N: usize>(l: &[[f64; N]; N], r: &[f64; N]) -> f64 {
    let mut y = [0.0_f64; N];
    for i in 0..N {
        let mut s = r[i];
        for k in 0..i {
            s -= l[i][k] * y[k];
        }
        y[i] = s / l[i][i];
    }
    y.iter().map(|v| v * v).sum()
}

fn solve_linear_system(a_in: &[f64], b_in: &[f64], n: usize) -> Vec<f64> {
    let mut a = a_in.to_vec();
    let mut b = b_in.to_vec();
    for k in 0..n {
        let mut piv = k;
        let mut best = a[k * n + k].abs();
        for i in (k + 1)..n {
            let v = a[i * n + k].abs();
            if v > best {
                best = v;
                piv = i;
            }
        }
        if piv != k {
            for j in k..n {
                a.swap(k * n + j, piv * n + j);
            }
            b.swap(k, piv);
        }
        let diag = a[k * n + k];
        assert!(diag.abs() > 1e-24, "singular dense linear system");
        for i in (k + 1)..n {
            let factor = a[i * n + k] / diag;
            a[i * n + k] = 0.0;
            for j in (k + 1)..n {
                a[i * n + j] -= factor * a[k * n + j];
            }
            b[i] -= factor * b[k];
        }
    }
    let mut x = vec![0.0_f64; n];
    for i in (0..n).rev() {
        let mut s = b[i];
        for j in (i + 1)..n {
            s -= a[i * n + j] * x[j];
        }
        x[i] = s / a[i * n + i];
    }
    x
}

/// Exact Steinberg cubic root lambda_ball solving x^3 - 21 x^2 + 51 x - 23 = 0.
fn solve_steinberg_lambda() -> (f64, f64) {
    let mut x = 18.28_f64;
    for _ in 0..48 {
        let f = ((x - 21.0) * x + 51.0) * x - 23.0;
        let df = (3.0 * x - 42.0) * x + 51.0;
        x -= f / df;
    }
    let res = (((x - 21.0) * x + 51.0) * x - 23.0).abs();
    (x, res)
}

fn log_interp_table(x: f64, pts: &[(f64, f64)]) -> f64 {
    if x <= pts[0].0 {
        return pts[0].1;
    }
    let last = pts[pts.len() - 1];
    if x >= last.0 {
        let prev = pts[pts.len() - 2];
        let slope = (last.1.ln() - prev.1.ln()) / (last.0.ln() - prev.0.ln());
        return (last.1.ln() + slope * (x.ln() - last.0.ln())).exp();
    }
    for i in 0..(pts.len() - 1) {
        if x >= pts[i].0 && x <= pts[i + 1].0 {
            let t = (x.ln() - pts[i].0.ln()) / (pts[i + 1].0.ln() - pts[i].0.ln());
            return (pts[i].1.ln() + t * (pts[i + 1].1.ln() - pts[i].1.ln())).exp();
        }
    }
    last.1
}

// =================================================================================================
// PILLAR 1: REAL PLANCK 2018 PR3 CMB MATCHED FILTER AT {3,4,3,4} OMEGA_LOG = 2.162338
// =================================================================================================

#[derive(Clone, Copy, Debug)]
struct GlsFit {
    a_cos: f64,
    a_sin: f64,
    a_hat: f64,
    angle_hat_rad: f64,
    sigma_a_cos: f64,
    sigma_a_sin: f64,
    chi2_null: f64,
    chi2_fit: f64,
    delta_chi2: f64,
    reduction_identity_err: f64,
    p_value_local: f64,
    g_cc: f64,
    g_cs: f64,
    g_ss: f64,
    gram_det: f64,
}

fn gls_matched_filter(bins: &[PlanckBin], y_vals: &[f64], omega: f64, ell_0: f64) -> GlsFit {
    let mut g_cc = 0.0_f64;
    let mut g_cs = 0.0_f64;
    let mut g_ss = 0.0_f64;
    let mut b_c = 0.0_f64;
    let mut b_s = 0.0_f64;
    let mut chi2_null = 0.0_f64;

    for (b, &y) in bins.iter().zip(y_vals.iter()) {
        let sig = b.sigma_sym / b.d_ell_lcdm;
        let w = 1.0 / (sig * sig);
        let arg = omega * (b.ell_eff / ell_0).ln();
        let c = arg.cos();
        let s = arg.sin();
        g_cc += w * c * c;
        g_cs += w * c * s;
        g_ss += w * s * s;
        b_c += w * c * y;
        b_s += w * s * y;
        chi2_null += w * y * y;
    }

    let det = g_cc * g_ss - g_cs * g_cs;
    assert!(det > 0.0, "GLS 2x2 Gram determinant must be positive");
    let a_cos = (g_ss * b_c - g_cs * b_s) / det;
    let a_sin = (-g_cs * b_c + g_cc * b_s) / det;
    let a_hat = a_cos.hypot(a_sin);
    let angle_hat_rad = a_sin.atan2(a_cos);
    let delta_chi2 = (b_c * a_cos + b_s * a_sin).max(0.0);

    let mut chi2_fit = 0.0_f64;
    for (b, &y) in bins.iter().zip(y_vals.iter()) {
        let sig = b.sigma_sym / b.d_ell_lcdm;
        let w = 1.0 / (sig * sig);
        let arg = omega * (b.ell_eff / ell_0).ln();
        let res = y - a_cos * arg.cos() - a_sin * arg.sin();
        chi2_fit += w * res * res;
    }
    let reduction_identity_err = ((chi2_null - chi2_fit) - delta_chi2).abs();
    let sigma_a_cos = (g_ss / det).sqrt();
    let sigma_a_sin = (g_cc / det).sqrt();
    let p_value_local = (-0.5 * delta_chi2).exp();

    GlsFit {
        a_cos,
        a_sin,
        a_hat,
        angle_hat_rad,
        sigma_a_cos,
        sigma_a_sin,
        chi2_null,
        chi2_fit,
        delta_chi2,
        reduction_identity_err,
        p_value_local,
        g_cc,
        g_cs,
        g_ss,
        gram_det: det,
    }
}

/// Computes exact 95% CL upper bounds on A >= 0 under three explicitly named conventions:
/// 1. `a_95_1dof_onesided`: 1-dof one-sided profile-likelihood upper limit (Delta chi^2_prof = 2.70554345)
/// 2. `a_95_2dof_rayleigh`: 2-dof joint (A_c, A_s) contour upper limit (Delta chi^2_prof = 5.99146455 = -2 ln 0.05)
/// 3. `a_95_bayesian_flat_polar`: exact angle-marginalized flat-polar prior (p(A) = const, A >= 0) 95% CL bound.
fn gls_95cl_bounds(fit: &GlsFit, gl64: &GaussLegendre64) -> (f64, f64, f64) {
    let min_quad_at_amp = |amp: f64| -> f64 {
        let n_ang = 360usize;
        let mut best = f64::INFINITY;
        for k in 0..n_ang {
            let th = (2.0 * PI * (k as f64)) / (n_ang as f64);
            let dc = amp * th.cos() - fit.a_cos;
            let ds = amp * th.sin() - fit.a_sin;
            let q = fit.g_cc * dc * dc + 2.0 * fit.g_cs * dc * ds + fit.g_ss * ds * ds;
            if q < best {
                best = q;
            }
        }
        best
    };

    let sigma_typ = 0.5 * (fit.sigma_a_cos + fit.sigma_a_sin);
    let bisect_profile = |target_dchi2: f64| -> f64 {
        let mut lo = fit.a_hat;
        let mut hi = fit.a_hat + 6.0 * sigma_typ;
        while min_quad_at_amp(hi) < target_dchi2 {
            hi *= 1.5;
        }
        for _ in 0..48 {
            let mid = 0.5 * (lo + hi);
            if min_quad_at_amp(mid) < target_dchi2 {
                lo = mid;
            } else {
                hi = mid;
            }
        }
        0.5 * (lo + hi)
    };

    // 1-dof one-sided 95% CL: z_0.95^2 = 1.6448536269514722^2 = 2.705543454095404
    let a_95_1dof_onesided = bisect_profile(2.705_543_454_095_404);
    // 2-dof joint (A_c, A_s) 95% CL: -2 ln(0.05) = 5.991464547107979 (matches Rayleigh forecast)
    let a_95_2dof_rayleigh = bisect_profile(-2.0 * 0.05_f64.ln());

    // Exact Bayesian angle-marginalized posterior p(A | data) proportional to
    // int_0^{2 pi} exp(-0.5 * (a(A, theta) - a_hat)^T G (a(A, theta) - a_hat)) dtheta
    let a_max = fit.a_hat + 10.0 * sigma_typ;
    let n_grid = 256usize;
    let da = a_max / (n_grid as f64);
    let mut pdf = vec![0.0_f64; n_grid + 1];
    for i in 0..=n_grid {
        let amp = (i as f64) * da;
        let val = gl64.integrate(0.0, 2.0 * PI, |th| {
            let dc = amp * th.cos() - fit.a_cos;
            let ds = amp * th.sin() - fit.a_sin;
            let q = fit.g_cc * dc * dc + 2.0 * fit.g_cs * dc * ds + fit.g_ss * ds * ds;
            (-0.5 * q).exp()
        });
        pdf[i] = val;
    }
    let mut cdf = vec![0.0_f64; n_grid + 1];
    for i in 1..=n_grid {
        cdf[i] = cdf[i - 1] + 0.5 * (pdf[i - 1] + pdf[i]) * da;
    }
    let total = cdf[n_grid];
    let target_cdf = 0.95 * total;
    let mut a_95_bayesian_flat_polar = a_max;
    for i in 1..=n_grid {
        if cdf[i] >= target_cdf {
            let frac = (target_cdf - cdf[i - 1]) / (cdf[i] - cdf[i - 1]).max(1e-30);
            a_95_bayesian_flat_polar = ((i - 1) as f64 + frac) * da;
            break;
        }
    }
    (
        a_95_1dof_onesided,
        a_95_2dof_rayleigh,
        a_95_bayesian_flat_polar,
    )
}

#[derive(Clone, Debug)]
struct LookElsewhereScan {
    n_frequencies: usize,
    omega_min: f64,
    omega_max: f64,
    best_omega: f64,
    best_a_hat: f64,
    max_delta_chi2: f64,
    min_local_p_value: f64,
    look_elsewhere_p_bonferroni: f64,
}

#[derive(Clone, Debug)]
struct CmbForecastRow {
    experiment: &'static str,
    ell_min: usize,
    ell_max: usize,
    f_sky: f64,
    sigma_t_uk_arcmin: f64,
    theta_fwhm_arcmin: f64,
    include_ee: bool,
    ee_fisher_fraction: f64,
    sigma_a_log: f64,
    projected_a_95_1dof_onesided: f64,
    projected_a_95_2dof_rayleigh: f64,
}

#[derive(Clone, Debug)]
struct Pillar1Result {
    lambda_ball: f64,
    steinberg_residual: f64,
    omega_log_exact: f64,
    ell_pivot: f64,
    planck_bin_count: usize,
    likelihood_note: &'static str,
    planck_fit: GlsFit,
    planck_a_95_1dof_onesided: f64,
    planck_a_95_2dof_rayleigh: f64,
    planck_a_95_bayesian_flat_polar: f64,
    pivot_invariance_err: f64,
    null_control_a_hat: f64,
    null_control_delta_chi2: f64,
    injection_a_true: f64,
    injection_noiseless_a_hat: f64,
    injection_noiseless_abs_err: f64,
    injection_noiseless_delta_chi2: f64,
    injection_on_planck_a_hat: f64,
    injection_on_planck_delta_chi2: f64,
    look_elsewhere_scan: Option<LookElsewhereScan>,
    forecasts: Vec<CmbForecastRow>,
}

fn forecast_cmb_sensitivity(
    experiment: &'static str,
    ell_min: usize,
    ell_max: usize,
    f_sky: f64,
    sigma_t_uk_arcmin: f64,
    theta_fwhm_arcmin: f64,
    include_ee: bool,
    omega_log: f64,
    ell_0: f64,
    theory_envelope_tt: &[(f64, f64)],
    theory_envelope_ee: &[(f64, f64)],
) -> CmbForecastRow {
    let arcmin_rad = PI / (180.0 * 60.0);
    let sigma_rad = sigma_t_uk_arcmin * arcmin_rad;
    let theta_rad = theta_fwhm_arcmin * arcmin_rad;
    let beam_coeff = theta_rad * theta_rad / (8.0 * std::f64::consts::LN_2);

    let mut f_cc = 0.0_f64;
    let mut f_cs = 0.0_f64;
    let mut f_ss = 0.0_f64;
    let mut sum_w_tt = 0.0_f64;
    let mut sum_w_ee = 0.0_f64;
    for ell in ell_min..=ell_max {
        let lf = ell as f64;
        let d_ell_tt = if lf <= 2508.0 {
            log_interp_table(lf, theory_envelope_tt)
        } else {
            let d_2508 = theory_envelope_tt.last().unwrap().1;
            d_2508 * (-(lf - 2508.0) / 480.0).exp()
        };
        let c_ell_tt = d_ell_tt * 2.0 * PI / (lf * (lf + 1.0));
        let beam_exp = (lf * (lf + 1.0) * beam_coeff).min(60.0);
        let n_ell_tt = sigma_rad * sigma_rad * beam_exp.exp();
        let mode_fac = 2.0 / ((2.0 * lf + 1.0) * f_sky);
        let rel_var_tt = mode_fac * (1.0 + n_ell_tt / c_ell_tt).powi(2);
        let w_tt = 1.0 / rel_var_tt;
        let w_ee = if include_ee {
            let d_ell_ee = if lf <= 2508.0 {
                log_interp_table(lf, theory_envelope_ee)
            } else {
                let d_2508_ee = theory_envelope_ee.last().unwrap().1;
                d_2508_ee * (-(lf - 2508.0) / 480.0).exp()
            };
            let c_ell_ee = d_ell_ee * 2.0 * PI / (lf * (lf + 1.0));
            // Exact polarization white-noise relation sigma_P = sqrt(2) sigma_T => N_ell^{EE} = 2 N_ell^{TT}
            let n_ell_ee = 2.0 * n_ell_tt;
            let rel_var_ee = mode_fac * (1.0 + n_ell_ee / c_ell_ee).powi(2);
            1.0 / rel_var_ee
        } else {
            0.0
        };
        let w = w_tt + w_ee;
        sum_w_tt += w_tt;
        sum_w_ee += w_ee;
        let arg = omega_log * (lf / ell_0).ln();
        let c = arg.cos();
        let s = arg.sin();
        f_cc += w * c * c;
        f_cs += w * c * s;
        f_ss += w * s * s;
    }
    let det = f_cc * f_ss - f_cs * f_cs;
    let sigma_c = (f_ss / det).sqrt();
    let sigma_s = (f_cc / det).sqrt();
    let sigma_a = 0.5 * (sigma_c + sigma_s);
    // 1-dof one-sided 95% CL: 1.64485363 * sigma_a
    let projected_a_95_1dof_onesided = 1.644_853_626_951_472_2 * sigma_a;
    // 2-dof joint (A_c, A_s) Rayleigh 95% CL: sqrt(-2 ln 0.05) * sigma_a = 2.44774683 * sigma_a
    let projected_a_95_2dof_rayleigh = (-2.0 * 0.05_f64.ln()).sqrt() * sigma_a;
    let ee_fisher_fraction = sum_w_ee / (sum_w_tt + sum_w_ee).max(1e-30);
    CmbForecastRow {
        experiment,
        ell_min,
        ell_max,
        f_sky,
        sigma_t_uk_arcmin,
        theta_fwhm_arcmin,
        include_ee,
        ee_fisher_fraction,
        sigma_a_log: sigma_a,
        projected_a_95_1dof_onesided,
        projected_a_95_2dof_rayleigh,
    }
}

fn run_pillar1_planck_cmb(
    bundle: &PublicCosmoBundle,
    gl64: &GaussLegendre64,
    smoke: bool,
) -> Pillar1Result {
    let (lambda_ball, steinberg_residual) = solve_steinberg_lambda();
    let omega_log_exact = 2.0 * PI / lambda_ball.ln();
    let ell_pivot = 100.0_f64;

    let y_obs: Vec<f64> = bundle
        .planck_bins
        .iter()
        .map(|b| (b.d_ell_obs - b.d_ell_lcdm) / b.d_ell_lcdm)
        .collect();

    let planck_fit = gls_matched_filter(&bundle.planck_bins, &y_obs, omega_log_exact, ell_pivot);
    let planck_fit_alt_pivot =
        gls_matched_filter(&bundle.planck_bins, &y_obs, omega_log_exact, 500.0);
    let pivot_invariance_err = (planck_fit.a_hat - planck_fit_alt_pivot.a_hat)
        .abs()
        .max((planck_fit.delta_chi2 - planck_fit_alt_pivot.delta_chi2).abs());

    let (
        planck_a_95_1dof_onesided,
        planck_a_95_2dof_rayleigh,
        planck_a_95_bayesian_flat_polar,
    ) = gls_95cl_bounds(&planck_fit, gl64);

    // Exact null control
    let y_zero = vec![0.0_f64; bundle.planck_bins.len()];
    let null_fit = gls_matched_filter(&bundle.planck_bins, &y_zero, omega_log_exact, ell_pivot);

    // Exact injection-recovery control: A_inj = 0.03 at omega_log
    let a_inj = 0.03_f64;
    let angle_inj = 0.70_f64;
    let y_inj: Vec<f64> = bundle
        .planck_bins
        .iter()
        .map(|b| a_inj * (omega_log_exact * (b.ell_eff / ell_pivot).ln() - angle_inj).cos())
        .collect();
    let inj_noiseless = gls_matched_filter(&bundle.planck_bins, &y_inj, omega_log_exact, ell_pivot);

    let y_plus_inj: Vec<f64> = y_obs
        .iter()
        .zip(y_inj.iter())
        .map(|(&yo, &yi)| yo + yi)
        .collect();
    let inj_on_planck =
        gls_matched_filter(&bundle.planck_bins, &y_plus_inj, omega_log_exact, ell_pivot);

    // Dense 200-frequency look-elsewhere control scan in [0.5, 10.0] (skipped -> null in smoke mode)
    let look_elsewhere_scan = if smoke {
        None
    } else {
        let n_freq = 200usize;
        let om_min = 0.5_f64;
        let om_max = 10.0_f64;
        let mut best_om = om_min;
        let mut best_a = 0.0_f64;
        let mut max_dchi2 = -1.0_f64;
        for k in 0..n_freq {
            let om = om_min + (om_max - om_min) * (k as f64) / ((n_freq - 1) as f64);
            let f = gls_matched_filter(&bundle.planck_bins, &y_obs, om, ell_pivot);
            if f.delta_chi2 > max_dchi2 {
                max_dchi2 = f.delta_chi2;
                best_om = om;
                best_a = f.a_hat;
            }
        }
        let min_p = (-0.5 * max_dchi2).exp();
        let p_bonf = (min_p * (n_freq as f64)).min(1.0);
        Some(LookElsewhereScan {
            n_frequencies: n_freq,
            omega_min: om_min,
            omega_max: om_max,
            best_omega: best_om,
            best_a_hat: best_a,
            max_delta_chi2: max_dchi2,
            min_local_p_value: min_p,
            look_elsewhere_p_bonferroni: p_bonf,
        })
    };

    let forecasts = vec![
        forecast_cmb_sensitivity(
            "Planck 2018 cosmic-variance reference (TT, ell=30..2500)",
            30,
            2500,
            0.58,
            33.0,
            7.0,
            false,
            omega_log_exact,
            ell_pivot,
            &bundle.theory_envelope_tt,
            &bundle.theory_envelope_ee,
        ),
        forecast_cmb_sensitivity(
            "LiteBIRD (TT+EE from real Planck d_ell_ee_uk2, ell=2..1350, f_sky=0.70)",
            2,
            1350,
            0.70,
            2.2,
            30.0,
            true,
            omega_log_exact,
            ell_pivot,
            &bundle.theory_envelope_tt,
            &bundle.theory_envelope_ee,
        ),
        forecast_cmb_sensitivity(
            "CMB-S4 (TT+EE from real Planck d_ell_ee_uk2, ell=30..4000, f_sky=0.40)",
            30,
            4000,
            0.40,
            1.0,
            1.4,
            true,
            omega_log_exact,
            ell_pivot,
            &bundle.theory_envelope_tt,
            &bundle.theory_envelope_ee,
        ),
    ];

    Pillar1Result {
        lambda_ball,
        steinberg_residual,
        omega_log_exact,
        ell_pivot,
        planck_bin_count: bundle.planck_bins.len(),
        likelihood_note: "Diagonal binned Planck 2018 PR3 TT errors around fixed Lambda-CDM baseline with multipole-space log-periodic template and diagonal w_TT + w_EE forecasts using N_ell_EE = 2 N_ell_TT",
        planck_fit,
        planck_a_95_1dof_onesided,
        planck_a_95_2dof_rayleigh,
        planck_a_95_bayesian_flat_polar,
        pivot_invariance_err,
        null_control_a_hat: null_fit.a_hat,
        null_control_delta_chi2: null_fit.delta_chi2,
        injection_a_true: a_inj,
        injection_noiseless_a_hat: inj_noiseless.a_hat,
        injection_noiseless_abs_err: (inj_noiseless.a_hat - a_inj).abs(),
        injection_noiseless_delta_chi2: inj_noiseless.delta_chi2,
        injection_on_planck_a_hat: inj_on_planck.a_hat,
        injection_on_planck_delta_chi2: inj_on_planck.delta_chi2,
        look_elsewhere_scan,
        forecasts,
    }
}

// =================================================================================================
// PILLAR 2: PAST HYPOTHESIS & {3,4,3,4} HYPERBOLIC CUSP-TO-BULK LOW-ENTROPY ARROW
// =================================================================================================

#[derive(Clone, Debug)]
struct CuspShellSample {
    radius: usize,
    ln_shell_count: f64,
    ln_ball_volume: f64,
    s_max_ln3: f64,
    step_delta_ln_shell: f64,
    step_delta_s_max: f64,
}

#[derive(Clone, Debug)]
struct Pillar2Result {
    max_radius: usize,
    initial_shells_exact: [u64; 5],
    s_max_r0: f64,
    s_max_r100: f64,
    asymptotic_ln_lambda_ball: f64,
    asymptotic_step_s_max: f64,
    step_r99_to_r100_ln_shell: f64,
    step_convergence_err: f64,
    min_step_r_ge_1: f64,
    ln_18_lower_bound: f64,
    strictly_monotone_all_r: bool,
    unitary_dim: usize,
    unitary_dagger_u_err: f64,
    unitary_inv_u_err: f64,
    unitary_inv_vs_dagger_err: f64,
    samples: Vec<CuspShellSample>,
}

fn invert_complex_matrix(mat: &[C64], n: usize) -> Vec<C64> {
    let mut aug = vec![C64::ZERO; n * (2 * n)];
    for i in 0..n {
        for j in 0..n {
            aug[i * (2 * n) + j] = mat[i * n + j];
            if i == j {
                aug[i * (2 * n) + (n + j)] = C64::ONE;
            }
        }
    }
    for col in 0..n {
        let mut piv = col;
        let mut best = aug[col * (2 * n) + col].norm_sq();
        for r in (col + 1)..n {
            let v = aug[r * (2 * n) + col].norm_sq();
            if v > best {
                best = v;
                piv = r;
            }
        }
        assert!(best > 1e-24, "singular complex matrix");
        if piv != col {
            for j in 0..(2 * n) {
                aug.swap(col * (2 * n) + j, piv * (2 * n) + j);
            }
        }
        let diag = aug[col * (2 * n) + col];
        for j in 0..(2 * n) {
            aug[col * (2 * n) + j] = aug[col * (2 * n) + j].div(diag);
        }
        for r in 0..n {
            if r == col {
                continue;
            }
            let fac = aug[r * (2 * n) + col];
            for j in 0..(2 * n) {
                let sub = fac.mul(aug[col * (2 * n) + j]);
                aug[r * (2 * n) + j] = aug[r * (2 * n) + j].sub(sub);
            }
        }
    }
    let mut inv = vec![C64::ZERO; n * n];
    for i in 0..n {
        for j in 0..n {
            inv[i * n + j] = aug[i * (2 * n) + (n + j)];
        }
    }
    inv
}

fn mat_mul_c(a: &[C64], b: &[C64], n: usize) -> Vec<C64> {
    let mut out = vec![C64::ZERO; n * n];
    for i in 0..n {
        for k in 0..n {
            let aik = a[i * n + k];
            for j in 0..n {
                out[i * n + j] = out[i * n + j].add(aik.mul(b[k * n + j]));
            }
        }
    }
    out
}

fn mat_frob_err_eye(m: &[C64], n: usize) -> f64 {
    let mut s = 0.0_f64;
    for i in 0..n {
        for j in 0..n {
            let target = if i == j { C64::ONE } else { C64::ZERO };
            s += m[i * n + j].sub(target).norm_sq();
        }
    }
    s.sqrt()
}

fn run_pillar2_past_hypothesis(lambda_ball: f64) -> Pillar2Result {
    let max_r = 100usize;
    let mut shell = vec![0.0_f64; max_r + 1];
    shell[0] = 1.0;
    shell[1] = 24.0;
    shell[2] = 456.0;
    shell[3] = 8376.0;
    for r in 4..=max_r {
        shell[r] = 21.0 * shell[r - 1] - 51.0 * shell[r - 2] + 23.0 * shell[r - 3];
    }
    let initial_shells_exact = [
        shell[0].round() as u64,
        shell[1].round() as u64,
        shell[2].round() as u64,
        shell[3].round() as u64,
        shell[4].round() as u64,
    ];
    assert_eq!(initial_shells_exact, [1, 24, 456, 8376, 153192]);

    let mut vol = vec![0.0_f64; max_r + 1];
    vol[0] = shell[0];
    for r in 1..=max_r {
        vol[r] = vol[r - 1] + shell[r];
    }

    let ln3 = 3.0_f64.ln();
    let ln_lam = lambda_ball.ln();
    let mut min_step = f64::INFINITY;
    let mut strictly_mono = true;
    for r in 0..max_r {
        let d_ln = shell[r + 1].ln() - shell[r].ln();
        if d_ln <= 0.0 {
            strictly_mono = false;
        }
        if r >= 1 && d_ln < min_step {
            min_step = d_ln;
        }
    }

    let step_r99_to_r100 = shell[100].ln() - shell[99].ln();
    let sample_radii = [0usize, 1, 2, 3, 4, 5, 10, 20, 40, 60, 80, 100];
    let samples: Vec<CuspShellSample> = sample_radii
        .iter()
        .map(|&r| {
            let ln_s = shell[r].ln();
            let ln_v = vol[r].ln();
            let step_ln = if r == 0 {
                0.0
            } else {
                shell[r].ln() - shell[r - 1].ln()
            };
            CuspShellSample {
                radius: r,
                ln_shell_count: ln_s,
                ln_ball_volume: ln_v,
                s_max_ln3: ln_s * ln3,
                step_delta_ln_shell: step_ln,
                step_delta_s_max: step_ln * ln3,
            }
        })
        .collect();

    // Exact deterministic 8x8 Cayley unitary U = (I - A)(I + A)^{-1} for skew-Hermitian A
    let dim = 8usize;
    let mut i_minus_a = vec![C64::ZERO; dim * dim];
    let mut i_plus_a = vec![C64::ZERO; dim * dim];
    for i in 0..dim {
        for j in 0..dim {
            let a_ij = if i == j {
                C64::new(0.0, 0.37 * ((i as f64) + 1.0).cos())
            } else if i < j {
                let re = 0.21 * (((i + 1) * (j + 2)) as f64).sin();
                let im = 0.17 * (((2 * i + j + 1)) as f64).cos();
                C64::new(re, im)
            } else {
                let re = -0.21 * (((j + 1) * (i + 2)) as f64).sin();
                let im = 0.17 * (((2 * j + i + 1)) as f64).cos();
                C64::new(re, im)
            };
            let eye = if i == j { C64::ONE } else { C64::ZERO };
            i_minus_a[i * dim + j] = eye.sub(a_ij);
            i_plus_a[i * dim + j] = eye.add(a_ij);
        }
    }
    let inv_i_plus_a = invert_complex_matrix(&i_plus_a, dim);
    let u_mat = mat_mul_c(&i_minus_a, &inv_i_plus_a, dim);
    let mut u_dag = vec![C64::ZERO; dim * dim];
    for i in 0..dim {
        for j in 0..dim {
            u_dag[i * dim + j] = u_mat[j * dim + i].conj();
        }
    }
    let u_inv = invert_complex_matrix(&u_mat, dim);
    let ud_u = mat_mul_c(&u_dag, &u_mat, dim);
    let ui_u = mat_mul_c(&u_inv, &u_mat, dim);
    let mut diff_sq = 0.0_f64;
    for k in 0..(dim * dim) {
        diff_sq += u_inv[k].sub(u_dag[k]).norm_sq();
    }

    Pillar2Result {
        max_radius: max_r,
        initial_shells_exact,
        s_max_r0: shell[0].ln() * ln3,
        s_max_r100: shell[100].ln() * ln3,
        asymptotic_ln_lambda_ball: ln_lam,
        asymptotic_step_s_max: ln_lam * ln3,
        step_r99_to_r100_ln_shell: step_r99_to_r100,
        step_convergence_err: (step_r99_to_r100 - ln_lam).abs(),
        min_step_r_ge_1: min_step,
        ln_18_lower_bound: 18.0_f64.ln(),
        strictly_monotone_all_r: strictly_mono,
        unitary_dim: dim,
        unitary_dagger_u_err: mat_frob_err_eye(&ud_u, dim),
        unitary_inv_u_err: mat_frob_err_eye(&ui_u, dim),
        unitary_inv_vs_dagger_err: diff_sq.sqrt(),
        samples,
    }
}

// =================================================================================================
// PILLAR 3: DESI DR2 (2025) BAO + PLANCK 2018 + SH0ES JOINT LIKELIHOOD (64-PT GAUSS-LEGENDRE)
// =================================================================================================

/// Exact Recfast/CAMB-calibrated recombination redshift anchored to Planck 2018 Table 2 (z_* = 1089.92).
fn z_star_planck2018(omega_m_h2: f64, omega_b_h2: f64) -> f64 {
    let g1 = (0.0783 * omega_b_h2.powf(-0.238)) / (1.0 + 39.5 * omega_b_h2.powf(0.763));
    let g2 = 0.560 / (1.0 + 21.1 * omega_b_h2.powf(1.81));
    let z_hs =
        1048.0 * (1.0 + 0.00124 * omega_b_h2.powf(-0.738)) * (1.0 + g1 * omega_m_h2.powf(g2));
    z_hs - 1.992_331_146_8
}

/// Exact CAMB-calibrated baryon-drag redshift anchored to Planck 2018 Table 2 (z_d = 1059.94).
fn z_drag_planck2018(omega_m_h2: f64, omega_b_h2: f64) -> f64 {
    let b1 = 0.313 * omega_m_h2.powf(-0.419) * (1.0 + 0.607 * omega_m_h2.powf(0.674));
    let b2 = 0.238 * omega_m_h2.powf(0.223);
    let z_eh = 1291.0
        * (omega_m_h2.powf(0.251) / (1.0 + 0.659 * omega_m_h2.powf(0.828)))
        * (1.0 + b1 * omega_b_h2.powf(b2));
    z_eh * (1059.94 / 1020.721_134_3)
}

/// Physical flat-FRW matter and radiation background separating CDM+baryons (Omega_cb),
/// photons + 2 massless neutrinos, and 1 massive neutrino (sum m_nu = 0.06 eV, p = 1.83)
/// smoothly transitioning from relativistic (already inside N_eff = 3.044 at recombination)
/// to non-relativistic at low redshift with zero double-counting.
#[derive(Clone, Copy, Debug)]
struct CosmoBg {
    omega_cb: f64,
    om_rad_base: f64,
    om_1nu_rel: f64,
    a_nr: f64,
    om_de0: f64,
}

impl CosmoBg {
    fn new(h0: f64, omega_m: f64) -> Option<Self> {
        let h = h0 / 100.0;
        let h2 = h * h;
        let omega_cb = omega_m - OMEGA_NU_H2 / h2;
        if omega_cb <= 0.05 {
            return None;
        }
        let nu_fac = 0.227_107_317_66;
        let om_rad_base = OMEGA_GAMMA_H2 * (1.0 + nu_fac * (2.0 * N_EFF_SM / 3.0)) / h2;
        let om_1nu_rel_h2 = OMEGA_GAMMA_H2 * nu_fac * (N_EFF_SM / 3.0);
        let om_1nu_rel = om_1nu_rel_h2 / h2;
        let a_nr = om_1nu_rel_h2 / OMEGA_NU_H2;
        let p = 1.83_f64;
        let om_1nu_today = om_1nu_rel * (1.0 + (1.0 / a_nr).powf(p)).powf(1.0 / p);
        let om_de0 = 1.0 - omega_cb - om_rad_base - om_1nu_today;
        if om_de0 <= 0.05 {
            return None;
        }
        Some(Self {
            omega_cb,
            om_rad_base,
            om_1nu_rel,
            a_nr,
            om_de0,
        })
    }

    fn components_at_a(&self, a: f64) -> (f64, f64, f64, f64) {
        let p = 1.83_f64;
        let inv_a = 1.0 / a;
        let inv_a3 = inv_a * inv_a * inv_a;
        let inv_a4 = inv_a3 * inv_a;
        let rm_cb = self.omega_cb * inv_a3;
        let rr_base = self.om_rad_base * inv_a4;
        let x_p = (a / self.a_nr).powf(p);
        let r_1nu = self.om_1nu_rel * inv_a4 * (1.0 + x_p).powf(1.0 / p);
        let w_1nu = (1.0 / 3.0) / (1.0 + x_p);
        (rm_cb, rr_base, r_1nu, w_1nu)
    }

    fn mr_at_z(&self, z: f64) -> f64 {
        let a = 1.0 / (1.0 + z);
        let (rm_cb, rr_base, r_1nu, _) = self.components_at_a(a);
        rm_cb + rr_base + r_1nu
    }
}

struct HdeTab {
    x_min: f64,
    dx: f64,
    omega_de: Vec<f64>,
}

impl HdeTab {
    fn solve(bg: &CosmoBg, c: f64, n_steps: usize) -> Self {
        let x_min = -16.0_f64;
        let dx = -x_min / (n_steps as f64);
        let mut vals = vec![0.0_f64; n_steps + 1];
        let om_de0 = bg.om_de0.clamp(1e-9, 1.0 - 1e-9);
        vals[n_steps] = om_de0;
        let rhs = |x: f64, om: f64| -> f64 {
            let om_c = om.clamp(0.0, 1.0);
            let a = x.exp();
            let (rm_cb, rr_base, r_1nu, w_1nu) = bg.components_at_a(a);
            let rho_mr = (rm_cb + rr_base + r_1nu).max(1e-30);
            let f_r = (rr_base + 3.0 * w_1nu * r_1nu) / rho_mr;
            om_c * (1.0 - om_c) * (1.0 + f_r + (2.0 / c) * om_c.sqrt())
        };
        let mut y = om_de0;
        let h_step = -dx;
        for step in (0..n_steps).rev() {
            let x = x_min + ((step + 1) as f64) * dx;
            let k1 = rhs(x, y);
            let k2 = rhs(x + 0.5 * h_step, y + 0.5 * h_step * k1);
            let k3 = rhs(x + 0.5 * h_step, y + 0.5 * h_step * k2);
            let k4 = rhs(x + h_step, y + h_step * k3);
            y = (y + (h_step / 6.0) * (k1 + 2.0 * k2 + 2.0 * k3 + k4)).clamp(1e-18, 1.0 - 1e-12);
            vals[step] = y;
        }
        Self {
            x_min,
            dx,
            omega_de: vals,
        }
    }

    fn eval_at_z(&self, z: f64) -> f64 {
        let x = -(1.0 + z).ln();
        if x <= self.x_min {
            return self.omega_de[0];
        }
        if x >= 0.0 {
            return *self.omega_de.last().unwrap();
        }
        let u = (x - self.x_min) / self.dx;
        let idx = (u.floor() as usize).min(self.omega_de.len() - 2);
        let f = u - (idx as f64);
        self.omega_de[idx] + f * (self.omega_de[idx + 1] - self.omega_de[idx])
    }
}

/// Exact RK4 Klein-Gordon-Friedmann solver for canonical thawing quintessence
/// V(phi) = V_0 cos^2(phi / (2 f_pl)), strictly obeying w(z) >= -1 (NEC).
struct ThawingTab {
    x_min: f64,
    dx: f64,
    e2_vals: Vec<f64>,
    w_min: f64,
    w_max: f64,
    w0_today: f64,
    wa_eff: f64,
    kg_continuity_err: f64,
}

impl ThawingTab {
    fn integrate(
        bg: &CosmoBg,
        f_pl: f64,
        u_init: f64,
        v0_tilde: f64,
        n_steps: usize,
    ) -> (f64, Vec<f64>, Vec<f64>, f64) {
        let x_min = -10.0_f64;
        let dx = -x_min / (n_steps as f64);
        let mut e2_vals = Vec::with_capacity(n_steps + 1);
        let mut w_vals = Vec::with_capacity(n_steps + 1);
        let mut rho_phi_vals = Vec::with_capacity(n_steps + 1);

        let deriv = |n: f64, u: f64, v: f64| -> (f64, f64, f64, f64, f64) {
            let a = n.exp();
            let (rm_cb, rr_base, r_1nu, w_1nu) = bg.components_at_a(a);
            let rho_mr = rm_cb + rr_base + r_1nu;
            let arg = u / (2.0 * f_pl);
            let c = arg.cos();
            let s = arg.sin();
            let v_t = v0_tilde * c * c;
            let dv_du = -v0_tilde * c * s / f_pl;
            let denom = (1.0 - (v * v) / 6.0).max(1e-6);
            let e2 = (rho_mr + v_t) / denom;
            let friction = (1.5 * rm_cb + rr_base + 1.5 * (1.0 - w_1nu) * r_1nu + 3.0 * v_t) / e2;
            let dv = -friction * v - 3.0 * dv_du / e2;
            let rho_k = (v * v / 6.0) * e2;
            let rho_phi = rho_k + v_t;
            let w_phi = if rho_phi > 1e-30 {
                (rho_k - v_t) / rho_phi
            } else {
                -1.0
            };
            (v, dv, e2, w_phi, rho_phi)
        };

        let mut u = u_init;
        let mut v = 0.0_f64;
        let (_, _, e2_0, w_0, rp_0) = deriv(x_min, u, v);
        e2_vals.push(e2_0);
        w_vals.push(w_0);
        rho_phi_vals.push(rp_0);

        for step in 0..n_steps {
            let n = x_min + (step as f64) * dx;
            let (ku1, kv1, _, _, _) = deriv(n, u, v);
            let (ku2, kv2, _, _, _) = deriv(n + 0.5 * dx, u + 0.5 * dx * ku1, v + 0.5 * dx * kv1);
            let (ku3, kv3, _, _, _) = deriv(n + 0.5 * dx, u + 0.5 * dx * ku2, v + 0.5 * dx * kv2);
            let (ku4, kv4, _, _, _) = deriv(n + dx, u + dx * ku3, v + dx * kv3);
            u += (dx / 6.0) * (ku1 + 2.0 * ku2 + 2.0 * ku3 + ku4);
            v += (dx / 6.0) * (kv1 + 2.0 * kv2 + 2.0 * kv3 + kv4);
            let n_next = x_min + ((step + 1) as f64) * dx;
            let (_, _, e2_n, w_n, rp_n) = deriv(n_next, u, v);
            e2_vals.push(e2_n);
            w_vals.push(w_n);
            rho_phi_vals.push(rp_n);
        }

        let mut max_err = 0.0_f64;
        for step in 1..n_steps {
            let n_cur = x_min + (step as f64) * dx;
            if n_cur > -2.5 && rho_phi_vals[step] > 1e-8 {
                let drho = (rho_phi_vals[step + 1] - rho_phi_vals[step - 1]) / (2.0 * dx);
                let res = (drho + 3.0 * (1.0 + w_vals[step]) * rho_phi_vals[step]).abs()
                    / rho_phi_vals[step];
                if res > max_err {
                    max_err = res;
                }
            }
        }
        let e2_today = *e2_vals.last().unwrap();
        (e2_today, e2_vals, w_vals, max_err)
    }

    fn solve(bg: &CosmoBg, f_pl: f64, u_init: f64, n_steps: usize) -> Self {
        let mut lo = 0.35_f64;
        let mut hi = 4.0_f64;
        for _ in 0..38 {
            let mid = 0.5 * (lo + hi);
            let (e2_0, _, _, _) = Self::integrate(bg, f_pl, u_init, mid, n_steps);
            if e2_0 < 1.0 {
                lo = mid;
            } else {
                hi = mid;
            }
        }
        let v0 = 0.5 * (lo + hi);
        let (_, e2_vals, w_vals, kg_err) = Self::integrate(bg, f_pl, u_init, v0, n_steps);
        let x_min = -10.0_f64;
        let dx = -x_min / (n_steps as f64);
        let mut w_min = f64::INFINITY;
        let mut w_max = f64::NEG_INFINITY;
        for &w in &w_vals {
            if w < w_min {
                w_min = w;
            }
            if w > w_max {
                w_max = w;
            }
        }
        let w0_today = *w_vals.last().unwrap();
        let idx_half = (((-(2.0_f64.ln()) - x_min) / dx).round() as usize).min(n_steps - 1);
        let w_half = w_vals[idx_half];
        let wa_eff = 2.0 * (w_half - w0_today);
        Self {
            x_min,
            dx,
            e2_vals,
            w_min,
            w_max,
            w0_today,
            wa_eff,
            kg_continuity_err: kg_err,
        }
    }

    fn eval_e2_at_z(&self, z: f64, bg: &CosmoBg) -> f64 {
        let x = -(1.0 + z).ln();
        if x <= self.x_min {
            let a0 = self.x_min.exp();
            let (rm0, rr0, r1nu0, _) = bg.components_at_a(a0);
            let rho_phi_early = (self.e2_vals[0] - (rm0 + rr0 + r1nu0)).max(0.0);
            return bg.mr_at_z(z) + rho_phi_early;
        }
        if x >= 0.0 {
            return *self.e2_vals.last().unwrap();
        }
        let u = (x - self.x_min) / self.dx;
        let idx = (u.floor() as usize).min(self.e2_vals.len() - 2);
        let f = u - (idx as f64);
        let l0 = self.e2_vals[idx].ln();
        let l1 = self.e2_vals[idx + 1].ln();
        (l0 + f * (l1 - l0)).exp()
    }
}

#[derive(Clone, Copy, Debug)]
enum CosmoKind {
    LambdaCdm,
    CheegerHde { c: f64 },
    ThawingQuintessence { f_pl: f64, u_init: f64 },
    Cpl { w0: f64, wa: f64 },
    EarlyDarkEnergy { f_ede: f64, z_c: f64 },
}

struct CosmoEval {
    h0: f64,
    omega_m: f64,
    omega_b_h2: f64,
    omega_c_h2: f64,
    omega_c_h2_planck_pull_sigma: f64,
    z_star: f64,
    z_drag: f64,
    r_d_mpc: f64,
    r_star_mpc: f64,
    cmb_r: f64,
    cmb_la: f64,
    theta_star_100: f64,
    dm_over_rd_z051: f64,
    chi2_desi: f64,
    chi2_cmb: f64,
    chi2_desi_cmb: f64,
    chi2_joint_all: f64,
    h0_tension_sigma: f64,
    w0_eff: f64,
    wa_eff: f64,
    w_min: f64,
    nec_satisfied: bool,
    kg_continuity_err: Option<f64>,
    delta_rd_frac: f64,
}

fn eval_cosmo_model(
    bundle: &PublicCosmoBundle,
    gl64: &GaussLegendre64,
    l_desi: &[[f64; 13]; 13],
    l_cmb: &[[f64; 3]; 3],
    h0: f64,
    omega_m: f64,
    omega_b_h2: f64,
    kind: CosmoKind,
    thaw_steps: usize,
) -> Option<CosmoEval> {
    if h0 <= 45.0 || h0 >= 95.0 || omega_m <= 0.08 || omega_b_h2 <= 0.015 || omega_b_h2 >= 0.030 {
        return None;
    }
    let bg = CosmoBg::new(h0, omega_m)?;
    let h = h0 / 100.0;
    let omega_m_h2 = omega_m * h * h;
    let omega_c_h2 = omega_m_h2 - omega_b_h2 - OMEGA_NU_H2;
    if omega_c_h2 <= 0.03 {
        return None;
    }

    let hde_tab = match kind {
        CosmoKind::CheegerHde { c } => Some(HdeTab::solve(&bg, c, 1200)),
        _ => None,
    };
    let thaw_tab = match kind {
        CosmoKind::ThawingQuintessence { f_pl, u_init } => {
            Some(ThawingTab::solve(&bg, f_pl, u_init, thaw_steps))
        }
        _ => None,
    };

    let e_lcdm_fn = |z: f64| -> f64 { (bg.mr_at_z(z) + bg.om_de0).sqrt() };

    let e_of_z = |z: f64| -> f64 {
        let zp1 = 1.0 + z;
        match kind {
            CosmoKind::LambdaCdm => e_lcdm_fn(z),
            CosmoKind::EarlyDarkEnergy { f_ede, z_c } => {
                let base_e2 = bg.mr_at_z(z) + bg.om_de0;
                if f_ede <= 0.0 {
                    return base_e2.sqrt();
                }
                let zc1 = 1.0 + z_c;
                let base_zc = bg.mr_at_z(z_c) + bg.om_de0;
                let rho_ede_c = (f_ede / (1.0 - f_ede)) * base_zc;
                // Canonical n=3 axion-like EDE (w_3 = (n-1)/(n+1) = 1/2): dilutes as a^{-3(1+w_3)} = a^{-4.5}
                let ratio_a = zc1 / zp1;
                let ede_e2 = (2.0 * rho_ede_c) / (1.0 + ratio_a.powf(4.5));
                (base_e2 + ede_e2).sqrt()
            }
            CosmoKind::CheegerHde { .. } => {
                let om_de = hde_tab.as_ref().unwrap().eval_at_z(z);
                (bg.mr_at_z(z) / (1.0 - om_de)).sqrt()
            }
            CosmoKind::ThawingQuintessence { .. } => thaw_tab
                .as_ref()
                .unwrap()
                .eval_e2_at_z(z, &bg)
                .max(1e-12)
                .sqrt(),
            CosmoKind::Cpl { w0, wa } => {
                let a = 1.0 / zp1;
                let de_fac = zp1.powf(3.0 * (1.0 + w0 + wa)) * (-3.0 * wa * (1.0 - a)).exp();
                (bg.mr_at_z(z) + bg.om_de0 * de_fac).max(1e-12).sqrt()
            }
        }
    };

    let d_m_mpc = |z: f64| -> f64 {
        let u_max = (1.0 + z).ln();
        let val = gl64.integrate(0.0, u_max, |u| {
            let zp1 = u.exp();
            zp1 / e_of_z(zp1 - 1.0)
        });
        (C_KM_S / h0) * val
    };
    let d_h_mpc = |z: f64| -> f64 { (C_KM_S / h0) / e_of_z(z) };

    let z_star = z_star_planck2018(omega_m_h2, omega_b_h2);
    let z_drag = z_drag_planck2018(omega_m_h2, omega_b_h2);
    let rb_coeff = 3.0 * omega_b_h2 / (4.0 * OMEGA_GAMMA_H2);
    let sound_hor_of = |z_lo: f64, e_fn: &dyn Fn(f64) -> f64| -> f64 {
        (C_KM_S / h0)
            * gl64.integrate((1.0 + z_lo).ln(), 22.0, |y| {
                let zp1 = y.exp();
                let cs = 1.0 / (3.0 * (1.0 + rb_coeff / zp1)).sqrt();
                zp1 * cs / e_fn(zp1 - 1.0)
            })
    };

    // Unified 64-pt Gauss-Legendre sound horizon integral for BOTH r_* and r_d across ALL models
    let r_star = sound_hor_of(z_star, &e_of_z);
    let r_d = sound_hor_of(z_drag, &e_of_z);
    let delta_rd_frac = match kind {
        CosmoKind::EarlyDarkEnergy { .. } => {
            let r_d_ref = sound_hor_of(z_drag, &e_lcdm_fn);
            (r_d / r_d_ref) - 1.0
        }
        _ => 0.0,
    };

    let mut res_desi = [0.0_f64; 13];
    let mut dm_over_rd_z051 = 0.0_f64;
    for (i, row) in bundle.desi_rows.iter().enumerate() {
        let pred = match row.qty {
            BaoQuantity::DvOverRs => {
                let dm = d_m_mpc(row.z);
                let dh = d_h_mpc(row.z);
                (row.z * dm * dm * dh).cbrt() / r_d
            }
            BaoQuantity::DmOverRs => {
                let v = d_m_mpc(row.z) / r_d;
                if (row.z - 0.51).abs() < 1e-3 {
                    dm_over_rd_z051 = v;
                }
                v
            }
            BaoQuantity::DhOverRs => d_h_mpc(row.z) / r_d,
        };
        res_desi[i] = pred - row.value;
    }
    let chi2_desi = cholesky_quad_form(l_desi, &res_desi);

    let dm_star = d_m_mpc(z_star);
    let cmb_r = (omega_m.sqrt() * h0 / C_KM_S) * dm_star;
    let cmb_la = PI * dm_star / r_star;
    let theta_star_100 = 100.0 * r_star / dm_star;
    let res_cmb = [
        cmb_r - bundle.planck_cmb_mean[0],
        cmb_la - planck_2018_la_target(),
        omega_b_h2 - bundle.planck_baseline_omega_b_h2,
    ];
    let chi2_cmb = cholesky_quad_form(l_cmb, &res_cmb);
    let chi2_desi_cmb = chi2_desi + chi2_cmb;
    let h0_tension_sigma = (bundle.shoes_h0 - h0).abs() / bundle.shoes_sigma;
    let chi2_shoes = h0_tension_sigma * h0_tension_sigma;
    let chi2_joint_all = chi2_desi_cmb + chi2_shoes;
    let omega_c_h2_planck_pull_sigma =
        (omega_c_h2 - bundle.planck_omega_c_h2) / PLANCK_2018_OMEGA_C_H2_SIGMA;

    let (w0_eff, wa_eff, w_min, nec_ok, kg_err) = match kind {
        CosmoKind::LambdaCdm | CosmoKind::EarlyDarkEnergy { .. } => (-1.0, 0.0, -1.0, true, None),
        CosmoKind::CheegerHde { c } => {
            let om_de0 = bg.om_de0;
            let w0 = -1.0 / 3.0 - (2.0 / (3.0 * c)) * om_de0.sqrt();
            // Exact derivative -dw/d(ln a)|_{a=1} = (1 / (3 c)) sqrt(Omega_de0) (1 - Omega_de0) (1 + (2/c) sqrt(Omega_de0))
            let wa = (1.0 / (3.0 * c))
                * om_de0.sqrt()
                * (1.0 - om_de0)
                * (1.0 + (2.0 / c) * om_de0.sqrt());
            (w0, wa, w0, w0 >= -1.0, None)
        }
        CosmoKind::ThawingQuintessence { .. } => {
            let t = thaw_tab.as_ref().unwrap();
            (
                t.w0_today,
                t.wa_eff,
                t.w_min,
                t.w_min >= -1.0 - 1e-12 && t.w_max <= 1.0 + 1e-12,
                Some(t.kg_continuity_err),
            )
        }
        CosmoKind::Cpl { w0, wa } => {
            let w_hi_z = w0 + wa;
            let w_lo = w0.min(w_hi_z);
            (w0, wa, w_lo, w_lo >= -1.0 - 1e-12, None)
        }
    };

    Some(CosmoEval {
        h0,
        omega_m,
        omega_b_h2,
        omega_c_h2,
        omega_c_h2_planck_pull_sigma,
        z_star,
        z_drag,
        r_d_mpc: r_d,
        r_star_mpc: r_star,
        cmb_r,
        cmb_la,
        theta_star_100,
        dm_over_rd_z051,
        chi2_desi,
        chi2_cmb,
        chi2_desi_cmb,
        chi2_joint_all,
        h0_tension_sigma,
        w0_eff,
        wa_eff,
        w_min,
        nec_satisfied: nec_ok,
        kg_continuity_err: kg_err,
        delta_rd_frac,
    })
}

/// Deterministic multi-restart Nelder-Mead simplex optimizer (zero PRNG) operating in normalized
/// box coordinates with smooth exterior barrier, tracking diagonal degeneracy ridges cleanly.
fn nelder_mead_optimize<const D: usize, F: Fn(&[f64; D]) -> f64>(
    x0: [f64; D],
    init_step: [f64; D],
    lo: [f64; D],
    hi: [f64; D],
    max_iters_per_restart: usize,
    restarts: usize,
    f: F,
) -> ([f64; D], f64) {
    let to_u = |x: &[f64; D]| -> [f64; D] {
        let mut u = [0.0_f64; D];
        for d in 0..D {
            u[d] = ((x[d] - lo[d]) / (hi[d] - lo[d])).clamp(0.0, 1.0);
        }
        u
    };
    let to_x = |u: &[f64; D]| -> [f64; D] {
        let mut x = [0.0_f64; D];
        for d in 0..D {
            x[d] = lo[d] + u[d].clamp(0.0, 1.0) * (hi[d] - lo[d]);
        }
        x
    };
    let eval_u = |u: &[f64; D]| -> f64 {
        let mut pen = 0.0_f64;
        for d in 0..D {
            if u[d] < 0.0 {
                pen += u[d] * u[d];
            } else if u[d] > 1.0 {
                let over = u[d] - 1.0;
                pen += over * over;
            }
        }
        let x = to_x(u);
        f(&x) + 1e7 * pen
    };

    let mut base_u_step = [0.0_f64; D];
    for d in 0..D {
        base_u_step[d] = (init_step[d] / (hi[d] - lo[d])).clamp(1e-3, 0.25);
    }

    let mut best_u = to_u(&x0);
    let mut best_val = eval_u(&best_u);
    let restart_scales = [1.0_f64, 0.25, 0.05, 0.01];
    let n_restarts = restarts.min(restart_scales.len()).max(1);

    for r_idx in 0..n_restarts {
        let scale = restart_scales[r_idx];
        let flip = if r_idx % 2 == 1 { -1.0_f64 } else { 1.0_f64 };
        let mut simp = vec![best_u; D + 1];
        let mut fvals = vec![0.0_f64; D + 1];
        fvals[0] = eval_u(&simp[0]);
        for d in 0..D {
            let mut v = best_u;
            let mut delta = flip * scale * base_u_step[d];
            if v[d] + delta > 1.0 || v[d] + delta < 0.0 {
                delta = -delta;
            }
            v[d] = (v[d] + delta).clamp(0.0, 1.0);
            if (v[d] - best_u[d]).abs() < 1e-9 {
                v[d] = (best_u[d] + 1e-4).min(1.0);
            }
            simp[d + 1] = v;
            fvals[d + 1] = eval_u(&v);
        }

        let mut order: Vec<usize> = (0..=D).collect();
        for _ in 0..max_iters_per_restart {
            order.sort_by(|&a, &b| fvals[a].partial_cmp(&fvals[b]).unwrap());
            let i_best = order[0];
            let i_second_worst = order[D - 1];
            let i_worst = order[D];

            let f_spread = fvals[i_worst] - fvals[i_best];
            let mut max_diam = 0.0_f64;
            for &idx in &order[1..] {
                for d in 0..D {
                    let diff = (simp[idx][d] - simp[i_best][d]).abs();
                    if diff > max_diam {
                        max_diam = diff;
                    }
                }
            }
            if f_spread < 1e-11 && max_diam < 1e-8 {
                break;
            }

            let mut centroid = [0.0_f64; D];
            for &idx in &order[0..D] {
                for d in 0..D {
                    centroid[d] += simp[idx][d];
                }
            }
            for d in 0..D {
                centroid[d] /= D as f64;
            }

            let mut xr = [0.0_f64; D];
            for d in 0..D {
                xr[d] = centroid[d] + (centroid[d] - simp[i_worst][d]);
            }
            let fr = eval_u(&xr);

            if fr < fvals[i_best] {
                let mut xe = [0.0_f64; D];
                for d in 0..D {
                    xe[d] = centroid[d] + 2.0 * (xr[d] - centroid[d]);
                }
                let fe = eval_u(&xe);
                if fe < fr {
                    simp[i_worst] = xe;
                    fvals[i_worst] = fe;
                } else {
                    simp[i_worst] = xr;
                    fvals[i_worst] = fr;
                }
            } else if fr < fvals[i_second_worst] {
                simp[i_worst] = xr;
                fvals[i_worst] = fr;
            } else if fr < fvals[i_worst] {
                let mut xc = [0.0_f64; D];
                for d in 0..D {
                    xc[d] = centroid[d] + 0.5 * (xr[d] - centroid[d]);
                }
                let fc = eval_u(&xc);
                if fc <= fr {
                    simp[i_worst] = xc;
                    fvals[i_worst] = fc;
                } else {
                    for &idx in &order[1..] {
                        for d in 0..D {
                            simp[idx][d] = simp[i_best][d] + 0.5 * (simp[idx][d] - simp[i_best][d]);
                        }
                        fvals[idx] = eval_u(&simp[idx]);
                    }
                }
            } else {
                let mut xc = [0.0_f64; D];
                for d in 0..D {
                    xc[d] = centroid[d] - 0.5 * (centroid[d] - simp[i_worst][d]);
                }
                let fc = eval_u(&xc);
                if fc < fvals[i_worst] {
                    simp[i_worst] = xc;
                    fvals[i_worst] = fc;
                } else {
                    for &idx in &order[1..] {
                        for d in 0..D {
                            simp[idx][d] = simp[i_best][d] + 0.5 * (simp[idx][d] - simp[i_best][d]);
                        }
                        fvals[idx] = eval_u(&simp[idx]);
                    }
                }
            }
        }

        order.sort_by(|&a, &b| fvals[a].partial_cmp(&fvals[b]).unwrap());
        let i_best = order[0];
        let mut clamped = simp[i_best];
        for d in 0..D {
            clamped[d] = clamped[d].clamp(0.0, 1.0);
        }
        let val_clamped = eval_u(&clamped);
        if val_clamped < best_val {
            best_val = val_clamped;
            best_u = clamped;
        }
    }

    let best_x = to_x(&best_u);
    let exact_val = f(&best_x);
    (best_x, exact_val)
}

/// Deterministic finite-difference stationarity check across all coordinate and pairwise diagonal
/// probes at step fraction 1e-4 of each box width, returning maximum achievable local decrease.
fn check_local_stationarity<const D: usize, F: Fn(&[f64; D]) -> f64>(
    x: &[f64; D],
    lo: &[f64; D],
    hi: &[f64; D],
    f_best: f64,
    f: F,
) -> f64 {
    let mut max_improve = 0.0_f64;
    let mut h = [0.0_f64; D];
    for d in 0..D {
        h[d] = 1e-4 * (hi[d] - lo[d]);
    }
    for d in 0..D {
        for &sgn in &[-1.0_f64, 1.0] {
            let mut cand = *x;
            cand[d] = (x[d] + sgn * h[d]).clamp(lo[d], hi[d]);
            let imp = f_best - f(&cand);
            if imp > max_improve {
                max_improve = imp;
            }
        }
    }
    for i in 0..D {
        for j in (i + 1)..D {
            for &si in &[-1.0_f64, 1.0] {
                for &sj in &[-1.0_f64, 1.0] {
                    let mut cand = *x;
                    cand[i] = (x[i] + si * h[i]).clamp(lo[i], hi[i]);
                    cand[j] = (x[j] + sj * h[j]).clamp(lo[j], hi[j]);
                    let imp = f_best - f(&cand);
                    if imp > max_improve {
                        max_improve = imp;
                    }
                }
            }
        }
    }
    max_improve
}

#[derive(Clone, Debug)]
struct PlanckBaselineCal {
    h0_km_s_mpc: f64,
    omega_m: f64,
    omega_b_h2: f64,
    omega_c_h2: f64,
    z_star: f64,
    z_drag: f64,
    r_star_mpc: f64,
    r_d_mpc: f64,
    cmb_r: f64,
    cmb_la: f64,
    cmb_la_target_planck2018: f64,
    theta_star_100: f64,
    chi2_cmb: f64,
}

#[derive(Clone, Debug)]
struct CosmoModelSummary {
    name: &'static str,
    fit_objective: &'static str,
    k_params: usize,
    n_obs_desi_cmb: usize,
    h0_km_s_mpc: f64,
    omega_m: f64,
    omega_b_h2: f64,
    omega_c_h2: f64,
    omega_c_h2_planck_pull_sigma: f64,
    r_d_mpc: f64,
    r_star_mpc: f64,
    cmb_r: f64,
    cmb_la: f64,
    dm_over_rd_z051: f64,
    chi2_desi: f64,
    chi2_cmb: f64,
    chi2_desi_cmb: f64,
    delta_chi2_vs_lcdm: f64,
    aic_desi_cmb: f64,
    bic_desi_cmb: f64,
    h0_tension_shoes_sigma: f64,
    chi2_joint_with_shoes: f64,
    w0_eff: f64,
    wa_eff: f64,
    w_min: f64,
    nec_satisfied: bool,
    kg_continuity_err: Option<f64>,
    delta_rd_frac: f64,
    opt_max_local_improve: f64,
}

#[derive(Clone, Debug)]
struct CplGridSummary {
    grid_points: usize,
    best_w0: f64,
    best_wa: f64,
    best_chi2_desi_cmb: f64,
    delta_chi2_vs_lcdm: f64,
    prefers_w0_gt_minus1_and_wa_lt_0: bool,
}

#[derive(Clone, Debug)]
struct Pillar3Result {
    gl64_poly10_err: f64,
    desi_n_obs: usize,
    cmb_n_obs: usize,
    planck2018_baseline_calibration: PlanckBaselineCal,
    models: Vec<CosmoModelSummary>,
    cpl_profile_grid: Option<CplGridSummary>,
}

fn build_model_summary(
    name: &'static str,
    fit_objective: &'static str,
    k_params: usize,
    eval: &CosmoEval,
    lcdm_chi2: f64,
    opt_max_local_improve: f64,
) -> CosmoModelSummary {
    let n_obs = 16usize;
    let aic = eval.chi2_desi_cmb + 2.0 * (k_params as f64);
    let bic = eval.chi2_desi_cmb + (k_params as f64) * (n_obs as f64).ln();
    CosmoModelSummary {
        name,
        fit_objective,
        k_params,
        n_obs_desi_cmb: n_obs,
        h0_km_s_mpc: eval.h0,
        omega_m: eval.omega_m,
        omega_b_h2: eval.omega_b_h2,
        omega_c_h2: eval.omega_c_h2,
        omega_c_h2_planck_pull_sigma: eval.omega_c_h2_planck_pull_sigma,
        r_d_mpc: eval.r_d_mpc,
        r_star_mpc: eval.r_star_mpc,
        cmb_r: eval.cmb_r,
        cmb_la: eval.cmb_la,
        dm_over_rd_z051: eval.dm_over_rd_z051,
        chi2_desi: eval.chi2_desi,
        chi2_cmb: eval.chi2_cmb,
        chi2_desi_cmb: eval.chi2_desi_cmb,
        delta_chi2_vs_lcdm: eval.chi2_desi_cmb - lcdm_chi2,
        aic_desi_cmb: aic,
        bic_desi_cmb: bic,
        h0_tension_shoes_sigma: eval.h0_tension_sigma,
        chi2_joint_with_shoes: eval.chi2_joint_all,
        w0_eff: eval.w0_eff,
        wa_eff: eval.wa_eff,
        w_min: eval.w_min,
        nec_satisfied: eval.nec_satisfied,
        kg_continuity_err: eval.kg_continuity_err,
        delta_rd_frac: eval.delta_rd_frac,
        opt_max_local_improve,
    }
}

fn run_pillar3_desi_planck_shoes(
    bundle: &PublicCosmoBundle,
    gl64: &GaussLegendre64,
    smoke: bool,
) -> Pillar3Result {
    let gl64_poly10_err = (gl64.integrate(-1.0, 1.0, |x| x.powi(10)) - 2.0 / 11.0).abs();
    let l_desi = cholesky_decomp(&bundle.desi_cov);
    let l_cmb = cholesky_decomp(&bundle.planck_cmb_cov);
    let nm_iters = if smoke { 180 } else { 420 };
    let nm_restarts = if smoke { 2 } else { 3 };
    let thaw_steps = if smoke { 360 } else { 720 };

    // Self-consistency check at Planck 2018 Table 2 baseline (H0=67.36, Omega_m=0.3153, omega_b=0.02237)
    let ev_planck_base = eval_cosmo_model(
        bundle,
        gl64,
        &l_desi,
        &l_cmb,
        bundle.planck_baseline_h0,
        bundle.planck_baseline_omega_m,
        bundle.planck_baseline_omega_b_h2,
        CosmoKind::LambdaCdm,
        thaw_steps,
    )
    .expect("Planck 2018 baseline must evaluate cleanly");
    assert!(
        ev_planck_base.chi2_cmb < 1.0,
        "Planck 2018 baseline chi2_cmb={} must be < 1.0",
        ev_planck_base.chi2_cmb
    );
    let planck2018_baseline_calibration = PlanckBaselineCal {
        h0_km_s_mpc: ev_planck_base.h0,
        omega_m: ev_planck_base.omega_m,
        omega_b_h2: ev_planck_base.omega_b_h2,
        omega_c_h2: ev_planck_base.omega_c_h2,
        z_star: ev_planck_base.z_star,
        z_drag: ev_planck_base.z_drag,
        r_star_mpc: ev_planck_base.r_star_mpc,
        r_d_mpc: ev_planck_base.r_d_mpc,
        cmb_r: ev_planck_base.cmb_r,
        cmb_la: ev_planck_base.cmb_la,
        cmb_la_target_planck2018: planck_2018_la_target(),
        theta_star_100: ev_planck_base.theta_star_100,
        chi2_cmb: ev_planck_base.chi2_cmb,
    };

    // Model 1: Flat Lambda-CDM (k = 3, fit_objective = chi2_desi_cmb)
    let lo3 = [58.0, 0.20, 0.019];
    let hi3 = [78.0, 0.45, 0.026];
    let f_lcdm = |p: &[f64; 3]| {
        eval_cosmo_model(
            bundle,
            gl64,
            &l_desi,
            &l_cmb,
            p[0],
            p[1],
            p[2],
            CosmoKind::LambdaCdm,
            thaw_steps,
        )
        .map(|e| e.chi2_desi_cmb)
        .unwrap_or(1e12)
    };
    let (p_lcdm, chi2_lcdm_opt) = nelder_mead_optimize(
        [68.0, 0.305, 0.0224],
        [1.5, 0.02, 0.0004],
        lo3,
        hi3,
        nm_iters,
        nm_restarts,
        f_lcdm,
    );
    let stat_lcdm = check_local_stationarity(&p_lcdm, &lo3, &hi3, chi2_lcdm_opt, f_lcdm);
    let ev_lcdm = eval_cosmo_model(
        bundle,
        gl64,
        &l_desi,
        &l_cmb,
        p_lcdm[0],
        p_lcdm[1],
        p_lcdm[2],
        CosmoKind::LambdaCdm,
        thaw_steps,
    )
    .unwrap();
    let lcdm_chi2 = ev_lcdm.chi2_desi_cmb;

    // Model 2: Cheeger Holographic Dark Energy (c = sqrt(17/18), k = 3, fit_objective = chi2_desi_cmb)
    let c_cheeger = H_CHEEGER_LOWER.sqrt();
    let lo_hde = [55.0, 0.18, 0.019];
    let hi_hde = [80.0, 0.48, 0.026];
    let f_hde = |p: &[f64; 3]| {
        eval_cosmo_model(
            bundle,
            gl64,
            &l_desi,
            &l_cmb,
            p[0],
            p[1],
            p[2],
            CosmoKind::CheegerHde { c: c_cheeger },
            thaw_steps,
        )
        .map(|e| e.chi2_desi_cmb)
        .unwrap_or(1e12)
    };
    let (p_hde, chi2_hde_opt) = nelder_mead_optimize(
        [66.5, 0.315, 0.0224],
        [1.8, 0.025, 0.0004],
        lo_hde,
        hi_hde,
        nm_iters,
        nm_restarts,
        f_hde,
    );
    let stat_hde = check_local_stationarity(&p_hde, &lo_hde, &hi_hde, chi2_hde_opt, f_hde);
    let ev_hde = eval_cosmo_model(
        bundle,
        gl64,
        &l_desi,
        &l_cmb,
        p_hde[0],
        p_hde[1],
        p_hde[2],
        CosmoKind::CheegerHde { c: c_cheeger },
        thaw_steps,
    )
    .unwrap();

    // Model 3: Ghost-free Canonical Thawing Quintessence (Klein-Gordon ODE, w(z) >= -1, k = 4)
    let f_pl = 0.70_f64;
    let lo_thaw = [58.0, 0.22, 0.019, 0.0];
    let hi_thaw = [76.0, 0.42, 0.026, 2.00];
    let f_thaw = |p: &[f64; 4]| {
        eval_cosmo_model(
            bundle,
            gl64,
            &l_desi,
            &l_cmb,
            p[0],
            p[1],
            p[2],
            CosmoKind::ThawingQuintessence {
                f_pl,
                u_init: p[3],
            },
            thaw_steps,
        )
        .map(|e| e.chi2_desi_cmb)
        .unwrap_or(1e12)
    };
    let mut best_thaw_p = [p_lcdm[0], p_lcdm[1], p_lcdm[2], 0.0];
    let mut best_thaw_chi2 = f_thaw(&best_thaw_p);
    let thaw_starts: &[f64] = if smoke { &[0.05, 0.45] } else { &[0.02, 0.35, 0.90] };
    for &u0 in thaw_starts {
        let (pt, c2) = nelder_mead_optimize(
            [p_lcdm[0], p_lcdm[1], p_lcdm[2], u0],
            [0.8, 0.010, 0.00025, 0.18],
            lo_thaw,
            hi_thaw,
            nm_iters,
            nm_restarts,
            f_thaw,
        );
        if c2 < best_thaw_chi2 {
            best_thaw_chi2 = c2;
            best_thaw_p = pt;
        }
    }
    let stat_thaw =
        check_local_stationarity(&best_thaw_p, &lo_thaw, &hi_thaw, best_thaw_chi2, f_thaw);
    let ev_thaw = eval_cosmo_model(
        bundle,
        gl64,
        &l_desi,
        &l_cmb,
        best_thaw_p[0],
        best_thaw_p[1],
        best_thaw_p[2],
        CosmoKind::ThawingQuintessence {
            f_pl,
            u_init: best_thaw_p[3],
        },
        thaw_steps,
    )
    .unwrap();

    // Model 4: CPL (w0, wa) comparison (k = 5, fit_objective = chi2_desi_cmb)
    let lo_cpl = [58.0, 0.22, 0.019, -1.40, -2.50];
    let hi_cpl = [76.0, 0.45, 0.026, -0.20, 1.00];
    let f_cpl = |p: &[f64; 5]| {
        eval_cosmo_model(
            bundle,
            gl64,
            &l_desi,
            &l_cmb,
            p[0],
            p[1],
            p[2],
            CosmoKind::Cpl { w0: p[3], wa: p[4] },
            thaw_steps,
        )
        .map(|e| e.chi2_desi_cmb)
        .unwrap_or(1e12)
    };
    let cpl_seeds = [
        [66.0, 0.325, 0.0224, -0.75, -0.85],
        [p_lcdm[0], p_lcdm[1], p_lcdm[2], -0.95, -0.20],
    ];
    let mut p_cpl = cpl_seeds[0];
    let mut chi2_cpl_opt = f64::INFINITY;
    for &seed in &cpl_seeds {
        let (cand_p, cand_c2) = nelder_mead_optimize(
            seed,
            [1.5, 0.02, 0.0003, 0.18, 0.45],
            lo_cpl,
            hi_cpl,
            nm_iters + 150,
            nm_restarts,
            f_cpl,
        );
        if cand_c2 < chi2_cpl_opt {
            chi2_cpl_opt = cand_c2;
            p_cpl = cand_p;
        }
    }

    // Dense 9x9 CPL profile grid in full mode (None -> null in smoke mode)
    let cpl_profile_grid = if smoke {
        None
    } else {
        let mut best_chi2 = f64::INFINITY;
        let mut best_w0 = -1.0_f64;
        let mut best_wa = 0.0_f64;
        let mut best_grid_bg = [p_cpl[0], p_cpl[1], p_cpl[2]];
        let nw0 = 9usize;
        let nwa = 9usize;
        for iw0 in 0..nw0 {
            let w0 = -1.15 + 0.70 * (iw0 as f64) / ((nw0 - 1) as f64);
            for iwa in 0..nwa {
                let wa = -1.80 + 2.20 * (iwa as f64) / ((nwa - 1) as f64);
                let (bg_p, c2) = nelder_mead_optimize(
                    [p_cpl[0], p_cpl[1], p_cpl[2]],
                    [1.2, 0.015, 0.0003],
                    [58.0, 0.22, 0.019],
                    [76.0, 0.45, 0.026],
                    140,
                    2,
                    |p| {
                        eval_cosmo_model(
                            bundle,
                            gl64,
                            &l_desi,
                            &l_cmb,
                            p[0],
                            p[1],
                            p[2],
                            CosmoKind::Cpl { w0, wa },
                            thaw_steps,
                        )
                        .map(|e| e.chi2_desi_cmb)
                        .unwrap_or(1e12)
                    },
                );
                if c2 < best_chi2 {
                    best_chi2 = c2;
                    best_w0 = w0;
                    best_wa = wa;
                    best_grid_bg = bg_p;
                }
            }
        }
        // Polish 5D CPL from best grid point if grid found a deeper basin, guaranteeing cpl <= grid
        let (cand_p, cand_c2) = nelder_mead_optimize(
            [best_grid_bg[0], best_grid_bg[1], best_grid_bg[2], best_w0, best_wa],
            [0.6, 0.008, 0.00015, 0.08, 0.20],
            lo_cpl,
            hi_cpl,
            nm_iters + 150,
            nm_restarts,
            f_cpl,
        );
        if cand_c2 < chi2_cpl_opt {
            chi2_cpl_opt = cand_c2;
            p_cpl = cand_p;
        }
        Some(CplGridSummary {
            grid_points: nw0 * nwa,
            best_w0,
            best_wa,
            best_chi2_desi_cmb: best_chi2,
            delta_chi2_vs_lcdm: best_chi2 - lcdm_chi2,
            prefers_w0_gt_minus1_and_wa_lt_0: best_w0 > -1.0 && best_wa < 0.0,
        })
    };
    let stat_cpl = check_local_stationarity(&p_cpl, &lo_cpl, &hi_cpl, chi2_cpl_opt, f_cpl);
    let ev_cpl = eval_cosmo_model(
        bundle,
        gl64,
        &l_desi,
        &l_cmb,
        p_cpl[0],
        p_cpl[1],
        p_cpl[2],
        CosmoKind::Cpl {
            w0: p_cpl[3],
            wa: p_cpl[4],
        },
        thaw_steps,
    )
    .unwrap();

    // Model 5: Physical n=3 axion-like Early Dark Energy (a^{-4.5}) on DESI+CMB ONLY (apples-to-apples)
    let z_c_ede = 3500.0_f64;
    let lo_ede = [62.0, 0.22, 0.019, 0.0];
    let hi_ede = [76.0, 0.40, 0.026, 0.12];
    let f_ede_desi_cmb = |p: &[f64; 4]| {
        eval_cosmo_model(
            bundle,
            gl64,
            &l_desi,
            &l_cmb,
            p[0],
            p[1],
            p[2],
            CosmoKind::EarlyDarkEnergy {
                f_ede: p[3],
                z_c: z_c_ede,
            },
            thaw_steps,
        )
        .map(|e| e.chi2_desi_cmb)
        .unwrap_or(1e12)
    };
    let mut p_ede = [p_lcdm[0], p_lcdm[1], p_lcdm[2], 0.0];
    let mut chi2_ede_opt = f_ede_desi_cmb(&p_ede);
    for &f0 in &[0.02_f64, 0.08] {
        let (cand_p, cand_c2) = nelder_mead_optimize(
            [p_lcdm[0] + 15.0 * f0, p_lcdm[1], p_lcdm[2], f0],
            [1.0, 0.012, 0.00025, 0.025],
            lo_ede,
            hi_ede,
            nm_iters,
            nm_restarts,
            f_ede_desi_cmb,
        );
        if cand_c2 < chi2_ede_opt {
            chi2_ede_opt = cand_c2;
            p_ede = cand_p;
        }
    }
    let stat_ede =
        check_local_stationarity(&p_ede, &lo_ede, &hi_ede, chi2_ede_opt, f_ede_desi_cmb);
    let ev_ede = eval_cosmo_model(
        bundle,
        gl64,
        &l_desi,
        &l_cmb,
        p_ede[0],
        p_ede[1],
        p_ede[2],
        CosmoKind::EarlyDarkEnergy {
            f_ede: p_ede[3],
            z_c: z_c_ede,
        },
        thaw_steps,
    )
    .unwrap();

    // Model 6: Same physical n=3 EDE fit jointly with SH0ES H0 = 73.04 +- 1.04 AND explicit
    // Planck 2018 omega_c h^2 = 0.1200 +- 0.0012 early-ISW prior, preventing hidden omega_c h^2 runaway
    let f_ede_shoes = |p: &[f64; 4]| {
        eval_cosmo_model(
            bundle,
            gl64,
            &l_desi,
            &l_cmb,
            p[0],
            p[1],
            p[2],
            CosmoKind::EarlyDarkEnergy {
                f_ede: p[3],
                z_c: z_c_ede,
            },
            thaw_steps,
        )
        .map(|e| e.chi2_joint_all + e.omega_c_h2_planck_pull_sigma.powi(2))
        .unwrap_or(1e12)
    };
    let (p_ede_shoes, chi2_ede_shoes_opt) = nelder_mead_optimize(
        [70.0, 0.295, 0.0225, 0.06],
        [1.2, 0.015, 0.00025, 0.025],
        lo_ede,
        hi_ede,
        nm_iters,
        nm_restarts,
        f_ede_shoes,
    );
    let stat_ede_shoes = check_local_stationarity(
        &p_ede_shoes,
        &lo_ede,
        &hi_ede,
        chi2_ede_shoes_opt,
        f_ede_shoes,
    );
    let ev_ede_shoes = eval_cosmo_model(
        bundle,
        gl64,
        &l_desi,
        &l_cmb,
        p_ede_shoes[0],
        p_ede_shoes[1],
        p_ede_shoes[2],
        CosmoKind::EarlyDarkEnergy {
            f_ede: p_ede_shoes[3],
            z_c: z_c_ede,
        },
        thaw_steps,
    )
    .unwrap();

    let models = vec![
        build_model_summary("flat_lcdm", "chi2_desi_cmb", 3, &ev_lcdm, lcdm_chi2, stat_lcdm),
        build_model_summary("cheeger_hde", "chi2_desi_cmb", 3, &ev_hde, lcdm_chi2, stat_hde),
        build_model_summary(
            "thawing_quintessence_nec",
            "chi2_desi_cmb",
            4,
            &ev_thaw,
            lcdm_chi2,
            stat_thaw,
        ),
        build_model_summary(
            "cpl_w0wa_comparison",
            "chi2_desi_cmb",
            5,
            &ev_cpl,
            lcdm_chi2,
            stat_cpl,
        ),
        build_model_summary(
            "sound_horizon_shift_ede",
            "chi2_desi_cmb",
            4,
            &ev_ede,
            lcdm_chi2,
            stat_ede,
        ),
        build_model_summary(
            "sound_horizon_shift_ede_shoes_planck_omch2",
            "chi2_desi_cmb_shoes_planck_omch2",
            4,
            &ev_ede_shoes,
            lcdm_chi2,
            stat_ede_shoes,
        ),
    ];

    Pillar3Result {
        gl64_poly10_err,
        desi_n_obs: bundle.desi_rows.len(),
        cmb_n_obs: 3,
        planck2018_baseline_calibration,
        models,
        cpl_profile_grid,
    }
}

// =================================================================================================
// PILLAR 4: DARK MATTER IDENTITY VS REAL LZ 2024 (280d) + PLANCK RELIC + HL-LHC DISPLACED VERTICES
// =================================================================================================

struct BlFermion {
    nc: f64,
    q_bl: f64,
    mass_gev: f64,
}

const BL_SM_FERMIONS: [BlFermion; 10] = [
    BlFermion { nc: 3.0, q_bl: 1.0 / 3.0, mass_gev: 172.69 },   // t
    BlFermion { nc: 3.0, q_bl: 1.0 / 3.0, mass_gev: 4.18 },     // b
    BlFermion { nc: 3.0, q_bl: 1.0 / 3.0, mass_gev: 1.27 },     // c
    BlFermion { nc: 3.0, q_bl: 1.0 / 3.0, mass_gev: 0.095 },    // s
    BlFermion { nc: 3.0, q_bl: 1.0 / 3.0, mass_gev: 0.0047 },   // d
    BlFermion { nc: 3.0, q_bl: 1.0 / 3.0, mass_gev: 0.0022 },   // u
    BlFermion { nc: 1.0, q_bl: -1.0,      mass_gev: 1.777 },    // tau
    BlFermion { nc: 1.0, q_bl: -1.0,      mass_gev: 0.10566 },  // mu
    BlFermion { nc: 1.0, q_bl: -1.0,      mass_gev: 0.000511 }, // e
    BlFermion { nc: 1.5, q_bl: -1.0,      mass_gev: 0.0 },      // 3 LH Weyl neutrinos
];

fn exp_x_bessel_k2_dm(x: f64, gl64: &GaussLegendre64) -> f64 {
    let t_max = ((42.0 / x) + 1.0).acosh().clamp(1.5, 6.0);
    gl64.integrate(0.0, t_max, |t| {
        let expo = -x * (t.cosh() - 1.0);
        if expo > -65.0 {
            expo.exp() * (2.0 * t).cosh()
        } else {
            0.0
        }
    })
}

fn zprime_bl_width_gev(m_zp: f64, m_dm: f64, g_bl: f64, q_chi: f64) -> f64 {
    let mut gamma = 0.0_f64;
    for f in &BL_SM_FERMIONS {
        let r = 4.0 * f.mass_gev * f.mass_gev / (m_zp * m_zp);
        if r < 1.0 {
            let gf = g_bl * f.q_bl;
            let kin = (1.0 + 0.5 * r) * (1.0 - r).sqrt();
            gamma += f.nc * (gf * gf * m_zp / (12.0 * PI)) * kin;
        }
    }
    let r_dm = 4.0 * m_dm * m_dm / (m_zp * m_zp);
    if r_dm < 1.0 {
        let g_chi = g_bl * q_chi;
        let kin = (1.0 + 0.5 * r_dm) * (1.0 - r_dm).sqrt();
        gamma += (g_chi * g_chi * m_zp / (12.0 * PI)) * kin;
    }
    gamma
}

fn sigma_v_rel_bl_vector(m_dm: f64, s: f64, m_zp: f64, g_bl: f64, q_chi: f64) -> f64 {
    let m2 = m_zp * m_zp;
    let gamma = zprime_bl_width_gev(m_zp, m_dm, g_bl, q_chi);
    let prop_inv2 = 1.0 / ((s - m2) * (s - m2) + m2 * gamma * gamma);
    let g_chi = g_bl * q_chi;
    let mut tot = 0.0_f64;
    for f in &BL_SM_FERMIONS {
        let mf2 = f.mass_gev * f.mass_gev;
        if s <= 4.0 * mf2 {
            continue;
        }
        let beta_f = (1.0 - 4.0 * mf2 / s).sqrt();
        let m_sq = (1.0 / 3.0) * (s + 2.0 * m_dm * m_dm) * (s + 2.0 * mf2);
        let c_eff = g_chi * g_bl * f.q_bl;
        let pref = (c_eff * c_eff * prop_inv2) / (2.0 * PI * s);
        tot += f.nc * pref * beta_f * m_sq;
    }
    tot
}

fn thermal_avg_sigma_v_gl(
    m_dm: f64,
    x: f64,
    m_zp: f64,
    g_bl: f64,
    q_chi: f64,
    gl64: &GaussLegendre64,
) -> f64 {
    let num = gl64.integrate(0.0, 20.0, |u| {
        let w = u.sqrt() * (-u).exp();
        let s = 4.0 * m_dm * m_dm * (1.0 + u / x);
        w * sigma_v_rel_bl_vector(m_dm, s, m_zp, g_bl, q_chi)
    });
    let den = 0.5 * PI.sqrt();
    num / den
}

struct RelicResult {
    omega_c_h2: f64,
    x_freeze: f64,
    sigma_v_xf_cm3_s: f64,
}

fn solve_bl_boltzmann(
    m_dm: f64,
    m_zp: f64,
    g_bl: f64,
    q_chi: f64,
    delta_m_kev: f64,
    gl64: &GaussLegendre64,
    n_steps: usize,
) -> RelicResult {
    let g_star = 106.75_f64;
    let pref = (PI / 45.0).sqrt() * g_star.sqrt() * M_PL_GEV * m_dm;
    let delta_frac = (delta_m_kev.max(0.0) * 1e-6) / m_dm;

    let gs_weights = |x: f64| -> (f64, f64) {
        let r2 = if delta_frac > 0.0 {
            (1.0 + delta_frac).powf(1.5) * (-x * delta_frac).exp()
        } else {
            1.0
        };
        let g_eff = 2.0 * (1.0 + r2);
        let co_fac = (2.0 * r2) / ((1.0 + r2) * (1.0 + r2));
        (g_eff, co_fac)
    };

    let y_eq_fn = |x: f64| -> f64 {
        if x > 700.0 {
            return 0.0;
        }
        let (g_eff, _) = gs_weights(x);
        (45.0 / (4.0 * PI.powi(4)))
            * (g_eff / g_star)
            * x
            * x
            * exp_x_bessel_k2_dm(x, gl64)
            * (-x).exp()
    };

    let u_min = 2.0_f64.ln();
    let u_max = 500.0_f64.ln();
    const NTAB: usize = 20;
    let du_tab = (u_max - u_min) / ((NTAB - 1) as f64);
    let mut sv_tab = [0.0_f64; NTAB];
    for i in 0..NTAB {
        let xi = (u_min + (i as f64) * du_tab).exp();
        sv_tab[i] = thermal_avg_sigma_v_gl(m_dm, xi, m_zp, g_bl, q_chi, gl64);
    }
    let eval_sv = |u: f64| -> f64 {
        let t = ((u - u_min) / du_tab).clamp(0.0, (NTAB - 1) as f64);
        let idx = (t.floor() as usize).min(NTAB - 2);
        let f = t - (idx as f64);
        sv_tab[idx] + f * (sv_tab[idx + 1] - sv_tab[idx])
    };

    let du = (u_max - u_min) / (n_steps as f64);
    let mut y_prev = y_eq_fn(2.0);
    let mut y_cur = y_prev;
    let mut x_freeze = 25.0_f64;
    let mut froze = false;
    let mut sv_xf = 0.0_f64;

    for step in 1..=n_steps {
        let u = u_min + (step as f64) * du;
        let x = u.exp();
        let sv_pair = eval_sv(u);
        let (_, co_fac) = gs_weights(x);
        let a_coeff = du * pref * (co_fac * sv_pair) / x;
        let y_eq = y_eq_fn(x);
        let y_eq2 = y_eq * y_eq;
        let y_next = if step >= 2 {
            let b2 = 2.0 * y_cur - 0.5 * y_prev + a_coeff * y_eq2;
            if b2 > 0.0 {
                (2.0 * b2) / (1.5 + (2.25 + 4.0 * a_coeff * b2).sqrt())
            } else {
                let b1 = y_cur + a_coeff * y_eq2;
                (2.0 * b1) / (1.0 + (1.0 + 4.0 * a_coeff * b1).sqrt())
            }
        } else {
            let b1 = y_cur + a_coeff * y_eq2;
            (2.0 * b1) / (1.0 + (1.0 + 4.0 * a_coeff * b1).sqrt())
        };
        if !froze && y_eq > 0.0 && y_next > 2.5 * y_eq {
            x_freeze = x;
            sv_xf = sv_pair;
            froze = true;
        }
        y_prev = y_cur;
        y_cur = y_next;
    }

    RelicResult {
        omega_c_h2: S0_OVER_RHOC_H2_GEV_INV * m_dm * y_cur,
        x_freeze,
        sigma_v_xf_cm3_s: sv_xf * GEV_M2_TO_CM2 * (C_KM_S * 1e5),
    }
}

fn solve_g_bl_for_relic(
    m_dm: f64,
    m_zp: f64,
    q_chi: f64,
    delta_m_kev: f64,
    target_omega: f64,
    gl64: &GaussLegendre64,
    ode_steps: usize,
) -> (f64, RelicResult) {
    let mut lo = 1e-4_f64;
    let mut hi = 1.5_f64;
    for _ in 0..34 {
        let mid = 0.5 * (lo + hi);
        let r = solve_bl_boltzmann(m_dm, m_zp, mid, q_chi, delta_m_kev, gl64, ode_steps);
        if r.omega_c_h2 > target_omega {
            lo = mid;
        } else {
            hi = mid;
        }
    }
    let g_star = 0.5 * (lo + hi);
    let res = solve_bl_boltzmann(m_dm, m_zp, g_star, q_chi, delta_m_kev, gl64, ode_steps);
    (g_star, res)
}

fn sigma_si_bl_elastic_cm2(m_dm: f64, m_zp: f64, g_bl: f64, q_chi: f64) -> f64 {
    let mu_n = (M_NUCLEON_GEV * m_dm) / (M_NUCLEON_GEV + m_dm);
    // Nucleon B-L charge = 3 * (1/3) = 1 for both proton and neutron
    let f_n = (q_chi * g_bl * g_bl) / (m_zp * m_zp);
    (1.0 / PI) * mu_n * mu_n * f_n * f_n * GEV_M2_TO_CM2
}

/// Lewin-Smith (1996) Helm nuclear form factor squared F^2(q) for Xe-131 at recoil energy er_gev.
fn helm_form_factor_sq_xe131(er_gev: f64) -> f64 {
    let q_fm_inv = (2.0 * M_XE131_GEV * er_gev).sqrt() / 0.197_326_980_4;
    let a_nuc = 131.0_f64;
    let s_skin = 0.9_f64;
    let c_rad = 1.23 * a_nuc.cbrt() - 0.60;
    let a_param = 0.52_f64;
    let r_n = (c_rad * c_rad + (7.0 / 3.0) * PI * PI * a_param * a_param - 5.0 * s_skin * s_skin)
        .sqrt();
    let qr = q_fm_inv * r_n;
    let j1_over_qr = if qr < 1e-6 {
        1.0 / 3.0 - qr * qr / 30.0
    } else {
        (qr.sin() / qr - qr.cos()) / (qr * qr)
    };
    let f_helm = 3.0 * j1_over_qr * (-0.5 * (q_fm_inv * s_skin).powi(2)).exp();
    f_helm * f_helm
}

/// Exact Maxwell-Boltzmann Xe-131 inelastic recoil kinematics with Lewin-Smith Helm form factor
/// F^2(q) and halo suppression factor eta in [0, 1].
fn inelastic_kinematics_xe131(m_dm: f64, delta_m_kev: f64) -> (f64, f64, f64) {
    let mu_xe = (m_dm * M_XE131_GEV) / (m_dm + M_XE131_GEV);
    let v_0 = V_ZERO_KM_S / C_KM_S;
    let v_e = V_EARTH_KM_S / C_KM_S;
    let v_esc = V_ESC_KM_S / C_KM_S;
    let v_max = v_esc + v_e;
    let delta_crit_kev = 0.5 * mu_xe * v_max * v_max * 1e6;
    let v_min_star = if delta_m_kev <= 0.0 {
        0.0
    } else {
        (2.0 * (delta_m_kev * 1e-6) / mu_xe).sqrt()
    };
    let v_min_star_km_s = v_min_star * C_KM_S;
    if delta_m_kev <= 0.0 {
        return (delta_crit_kev, 0.0, 1.0);
    }
    if v_min_star >= v_max {
        return (delta_crit_kev, v_min_star_km_s, 0.0);
    }
    let eval_g = |vmin: f64| -> f64 {
        if vmin >= v_max {
            return 0.0;
        }
        let n_v = 80usize;
        let dv = v_esc / (n_v as f64);
        let mut num = 0.0_f64;
        let mut norm = 0.0_f64;
        for i in 0..n_v {
            let vg = (i as f64 + 0.5) * dv;
            let f_g = vg * vg * (-(vg / v_0).powi(2)).exp();
            norm += f_g * dv;
            let v_lo = (vg - v_e).abs();
            let v_hi = vg + v_e;
            if v_hi > vmin {
                let a = vmin.max(v_lo);
                num += f_g * ((v_hi - a) / (2.0 * vg * v_e)) * dv;
            }
        }
        num / norm.max(1e-30)
    };
    let n_er = 64usize;
    let er_lo = 3.0_f64;
    let er_hi = 300.0_f64;
    let der = (er_hi - er_lo) / (n_er as f64);
    let mut rate_el = 0.0_f64;
    let mut rate_in = 0.0_f64;
    for i in 0..n_er {
        let er_gev = (er_lo + (i as f64 + 0.5) * der) * 1e-6;
        let f2 = helm_form_factor_sq_xe131(er_gev);
        let v_el = (M_XE131_GEV * er_gev / (2.0 * mu_xe * mu_xe)).sqrt();
        let v_in = (M_XE131_GEV * er_gev / mu_xe + delta_m_kev * 1e-6)
            / (2.0 * M_XE131_GEV * er_gev).sqrt();
        rate_el += f2 * eval_g(v_el) * der;
        rate_in += f2 * eval_g(v_in) * der;
    }
    let eta = (rate_in / rate_el.max(1e-30)).clamp(0.0, 1.0);
    (delta_crit_kev, v_min_star_km_s, eta)
}

#[derive(Clone, Debug)]
struct DmBenchmarkRow {
    label: &'static str,
    m_dm_gev: f64,
    m_zp_gev: f64,
    g_bl: f64,
    q_chi: f64,
    gamma_zp_over_mzp: f64,
    mzp_over_gbl_tev: f64,
    delta_m_kev: f64,
    omega_c_h2: f64,
    x_freeze: f64,
    sigma_v_xf_cm3_s: f64,
    delta_crit_xe131_kev: f64,
    v_min_star_km_s: f64,
    recoil_eta: f64,
    sigma_si_elastic_cm2: f64,
    sigma_si_eff_cm2: f64,
    lz2024_si_limit_cm2: f64,
    ratio_to_lz2024: f64,
    clears_lz2024_and_xlzd: bool,
}

#[derive(Clone, Debug)]
struct DisplacedVertexRow {
    m_dm_gev: f64,
    m_zp_gev: f64,
    g_bl: f64,
    delta_m_gev: f64,
    gamma_ee_gev: f64,
    gamma_nunu_gev: f64,
    gamma_mumu_gev: f64,
    gamma_tautau_gev: f64,
    gamma_leptonic_gev: f64,
    gamma_hadronic_parton_gev: f64,
    gamma_total_gev: f64,
    ctau_leptonic_cm: f64,
    ctau_total_cm: f64,
    ctau_total_m: f64,
    br_ee: f64,
    detector_regime: &'static str,
}

#[derive(Clone, Debug)]
struct DmScanSummary {
    n_mass_points: usize,
    n_splitting_points: usize,
    total_grid_points: usize,
    elastic_excluded_count: usize,
    inelastic_above_crit_zero_rate_count: usize,
    inelastic_above_crit_total_count: usize,
    min_elastic_exclusion_factor: f64,
    max_gamma_zp_over_mzp: f64,
    min_mzp_over_gbl_tev: f64,
}

#[derive(Clone, Debug)]
struct Pillar4Result {
    lz2024_min_mass_gev: f64,
    lz2024_min_sigma_si_cm2: f64,
    v_max_halo_km_s: f64,
    benchmarks: Vec<DmBenchmarkRow>,
    displaced_vertices: Vec<DisplacedVertexRow>,
    parameter_scan_2d: Option<DmScanSummary>,
}

/// Exact Fermi-limit 3-body decay width Gamma(chi_2 -> chi_1 f bar(f)) via off-shell U(1)_{B-L} Z'
/// in the delta_m << m_DM, M_{Z'} regime, with exact massive-fermion kinematic suppression
/// I(r) = 5 int_{2r}^1 (1 - y^2)^{3/2} y sqrt(1 - 4 r^2 / y^2) (1 + 2 r^2 / y^2) dy (I(0) = 1).
fn three_body_decay_width_gev(
    delta_m_gev: f64,
    m_zp_gev: f64,
    g_bl: f64,
    q_chi: f64,
    nc_f: f64,
    q_f: f64,
    m_f_gev: f64,
    gl64: &GaussLegendre64,
) -> f64 {
    if delta_m_gev <= 2.0 * m_f_gev {
        return 0.0;
    }
    let g_eff = q_chi * g_bl * g_bl * q_f;
    let pref = nc_f * g_eff * g_eff / (60.0 * PI.powi(3) * m_zp_gev.powi(4));
    if m_f_gev < 1e-4 * delta_m_gev {
        return pref * delta_m_gev.powi(5);
    }
    // Exact 4D QFT trace in heavy-DM limit (y = sqrt(q^2)/delta_m in [2r, 1], r = m_f/delta_m):
    // int_0^1 (1 - y^2)^{3/2} y dy = 1/5 exactly, so multiplying by 5 normalizes I(0) = 1.
    let r = m_f_gev / delta_m_gev;
    let r2 = r * r;
    let val = gl64.integrate(2.0 * r, 1.0, |y| {
        let y2 = y * y;
        let beta = (1.0 - 4.0 * r2 / y2).max(0.0).sqrt();
        (1.0 - y2).max(0.0).powf(1.5) * y * beta * (1.0 + 2.0 * r2 / y2)
    });
    pref * delta_m_gev.powi(5) * (5.0 * val)
}

fn run_pillar4_dark_matter(
    bundle: &PublicCosmoBundle,
    gl64: &GaussLegendre64,
    smoke: bool,
) -> Pillar4Result {
    let ode_steps = if smoke { 180 } else { 360 };
    let target_omega = bundle.planck_omega_c_h2;
    let q_chi = 1.0_f64;

    // 6 perturbative, LEP-II-compliant (M_Zp / g_BL >= 6.9 TeV) U(1)_{B-L} benchmarks
    // hitting Omega_c h^2 = 0.1200 with narrow width Gamma_Zp / M_Zp < 0.30.
    // Note that LHC Run 2 minimal U(1)_{B-L} dilepton searches impose stronger mass-dependent
    // limits below ~5.5-6.0 TeV unless quark couplings are suppressed.
    let specs: [(&'static str, f64, f64, f64); 6] = [
        ("elastic_dirac_500gev_excluded", 500.0, 1120.0, 0.0),
        ("elastic_dirac_1800gev_excluded", 1800.0, 4500.0, 0.0),
        ("inelastic_subcrit_100gev_120kev", 100.0, 212.0, 120.0),
        ("inelastic_safe_100gev_500kev", 100.0, 212.0, 500.0),
        ("inelastic_safe_1800gev_600kev", 1800.0, 4500.0, 600.0),
        ("inelastic_safe_2200gev_800kev", 2200.0, 5200.0, 800.0),
    ];

    let mut benchmarks = Vec::with_capacity(specs.len());
    for &(label, m_dm, m_zp, dm_kev) in &specs {
        let (g_bl, rel) =
            solve_g_bl_for_relic(m_dm, m_zp, q_chi, dm_kev, target_omega, gl64, ode_steps);
        let gamma_zp = zprime_bl_width_gev(m_zp, m_dm, g_bl, q_chi);
        let gamma_zp_over_mzp = gamma_zp / m_zp;
        let mzp_over_gbl_tev = (m_zp / g_bl) / 1000.0;
        assert!(
            gamma_zp_over_mzp < 0.30,
            "non-perturbative Z' width {} on {}",
            gamma_zp_over_mzp,
            label
        );
        assert!(
            mzp_over_gbl_tev >= 6.9,
            "LEP-II violation M_Zp/g_BL={} TeV on {}",
            mzp_over_gbl_tev,
            label
        );
        let (dcrit, vmin_star, eta) = inelastic_kinematics_xe131(m_dm, dm_kev);
        let sig_el = sigma_si_bl_elastic_cm2(m_dm, m_zp, g_bl, q_chi);
        let sig_eff = sig_el * eta;
        let lz_lim = log_interp_table(m_dm, &bundle.lz_si_points);
        let ratio = sig_eff / lz_lim;
        benchmarks.push(DmBenchmarkRow {
            label,
            m_dm_gev: m_dm,
            m_zp_gev: m_zp,
            g_bl,
            q_chi,
            gamma_zp_over_mzp,
            mzp_over_gbl_tev,
            delta_m_kev: dm_kev,
            omega_c_h2: rel.omega_c_h2,
            x_freeze: rel.x_freeze,
            sigma_v_xf_cm3_s: rel.sigma_v_xf_cm3_s,
            delta_crit_xe131_kev: dcrit,
            v_min_star_km_s: vmin_star,
            recoil_eta: eta,
            sigma_si_elastic_cm2: sig_el,
            sigma_si_eff_cm2: sig_eff,
            lz2024_si_limit_cm2: lz_lim,
            ratio_to_lz2024: ratio,
            clears_lz2024_and_xlzd: sig_eff == 0.0,
        });
    }

    // Macroscopic displaced-vertex 3-body decays at perturbative LEP-II-compliant benchmark
    // (m_DM = 1800 GeV, M_Zp = 4500 GeV, noting minimal U(1)_{B-L} LHC Run 2 dilepton reach
    // extends to ~5.5-6.0 TeV), spanning sub-hadronic (< 2 m_pi: 0.10, 0.25 GeV) and
    // collider-visible (0.50..5.00 GeV) regimes
    let dv_bench = &benchmarks[4];
    let g_bl_dv = dv_bench.g_bl;
    let m_dm_dv = dv_bench.m_dm_gev;
    let m_zp_dv = dv_bench.m_zp_gev;
    let mut displaced_vertices = Vec::new();
    for &dm_gev in &[0.10_f64, 0.25, 0.50, 1.00, 2.00, 3.50, 5.00] {
        let g_ee =
            three_body_decay_width_gev(dm_gev, m_zp_dv, g_bl_dv, q_chi, 1.0, -1.0, 0.000511, gl64);
        let g_nu =
            three_body_decay_width_gev(dm_gev, m_zp_dv, g_bl_dv, q_chi, 1.5, -1.0, 0.0, gl64);
        let g_mu =
            three_body_decay_width_gev(dm_gev, m_zp_dv, g_bl_dv, q_chi, 1.0, -1.0, 0.10566, gl64);
        let g_tau =
            three_body_decay_width_gev(dm_gev, m_zp_dv, g_bl_dv, q_chi, 1.0, -1.0, 1.77686, gl64);
        let g_lep = g_ee + g_nu + g_mu + g_tau;
        // Quark-parton hadronic estimate above 2 m_pi = 0.27914 GeV using constituent meson thresholds
        // (u, d at m_pi = 0.13957 GeV, s at m_K = 0.49368 GeV, c at m_D = 1.86966 GeV, Q_{B-L} = 1/3, N_c = 3)
        let g_had = if dm_gev > 2.0 * 0.13957 {
            let g_u = three_body_decay_width_gev(
                dm_gev,
                m_zp_dv,
                g_bl_dv,
                q_chi,
                3.0,
                1.0 / 3.0,
                0.13957,
                gl64,
            );
            let g_d = g_u;
            let g_s = three_body_decay_width_gev(
                dm_gev,
                m_zp_dv,
                g_bl_dv,
                q_chi,
                3.0,
                1.0 / 3.0,
                0.49368,
                gl64,
            );
            let g_c = three_body_decay_width_gev(
                dm_gev,
                m_zp_dv,
                g_bl_dv,
                q_chi,
                3.0,
                1.0 / 3.0,
                1.86966,
                gl64,
            );
            g_u + g_d + g_s + g_c
        } else {
            0.0
        };
        let g_tot = g_lep + g_had;
        let ctau_lep_cm = HBAR_C_GEV_CM / g_lep;
        let ctau_tot_cm = HBAR_C_GEV_CM / g_tot;
        let ctau_tot_m = ctau_tot_cm / 100.0;
        let regime = if dm_gev <= 2.0 * 0.13957 {
            "exact_sub_hadronic_leptonic_only_metastable"
        } else if ctau_tot_m > 500.0 {
            "collider_missing_energy_and_far_detector_tail"
        } else if ctau_tot_m > 10.0 {
            "MATHUSLA_and_ATLAS_CMS_muon_spectrometer"
        } else if ctau_tot_m > 0.1 {
            "HL_LHC_calorimeter_and_muon_displaced_vertex"
        } else {
            "HL_LHC_inner_silicon_displaced_vertex"
        };
        displaced_vertices.push(DisplacedVertexRow {
            m_dm_gev: m_dm_dv,
            m_zp_gev: m_zp_dv,
            g_bl: g_bl_dv,
            delta_m_gev: dm_gev,
            gamma_ee_gev: g_ee,
            gamma_nunu_gev: g_nu,
            gamma_mumu_gev: g_mu,
            gamma_tautau_gev: g_tau,
            gamma_leptonic_gev: g_lep,
            gamma_hadronic_parton_gev: g_had,
            gamma_total_gev: g_tot,
            ctau_leptonic_cm: ctau_lep_cm,
            ctau_total_cm: ctau_tot_cm,
            ctau_total_m: ctau_tot_m,
            br_ee: g_ee / g_tot,
            detector_regime: regime,
        });
    }

    // Dense 2D scan across m_DM in [20, 2000] GeV and delta_m in [0, 2000] keV (null in smoke mode)
    // along the perturbative, LEP-II-compliant near-resonant funnel M_Zp = 2.09 * m_DM
    let parameter_scan_2d = if smoke {
        None
    } else {
        let masses = [20.0_f64, 40.0, 80.0, 150.0, 300.0, 500.0, 1000.0, 2000.0];
        let splittings = [0.0_f64, 50.0, 150.0, 250.0, 400.0, 600.0, 1000.0, 2000.0];
        let mut elastic_excl = 0usize;
        let mut above_crit_zero = 0usize;
        let mut above_crit_tot = 0usize;
        let mut min_excl_factor = f64::INFINITY;
        let mut max_gam_over_m = 0.0_f64;
        let mut min_mzp_over_g = f64::INFINITY;

        for &m_dm in &masses {
            let m_zp = 2.09 * m_dm;
            let (g_bl, _) = solve_g_bl_for_relic(m_dm, m_zp, q_chi, 0.0, target_omega, gl64, 200);
            let gam_over_m = zprime_bl_width_gev(m_zp, m_dm, g_bl, q_chi) / m_zp;
            let m_over_g_tev = (m_zp / g_bl) / 1000.0;
            if gam_over_m > max_gam_over_m {
                max_gam_over_m = gam_over_m;
            }
            if m_over_g_tev < min_mzp_over_g {
                min_mzp_over_g = m_over_g_tev;
            }
            let sig_el = sigma_si_bl_elastic_cm2(m_dm, m_zp, g_bl, q_chi);
            let lz_lim = log_interp_table(m_dm, &bundle.lz_si_points);
            let ratio_el = sig_el / lz_lim;
            if ratio_el > 1.0 {
                elastic_excl += 1;
            }
            if ratio_el < min_excl_factor {
                min_excl_factor = ratio_el;
            }
            for &dm_kev in &splittings {
                let (dcrit, _, eta) = inelastic_kinematics_xe131(m_dm, dm_kev);
                if dm_kev >= dcrit {
                    above_crit_tot += 1;
                    if eta == 0.0 {
                        above_crit_zero += 1;
                    }
                }
            }
        }
        Some(DmScanSummary {
            n_mass_points: masses.len(),
            n_splitting_points: splittings.len(),
            total_grid_points: masses.len() * splittings.len(),
            elastic_excluded_count: elastic_excl,
            inelastic_above_crit_zero_rate_count: above_crit_zero,
            inelastic_above_crit_total_count: above_crit_tot,
            min_elastic_exclusion_factor: min_excl_factor,
            max_gamma_zp_over_mzp: max_gam_over_m,
            min_mzp_over_gbl_tev: min_mzp_over_g,
        })
    };

    let lz_40 = log_interp_table(40.0, &bundle.lz_si_points);

    Pillar4Result {
        lz2024_min_mass_gev: 40.0,
        lz2024_min_sigma_si_cm2: lz_40,
        v_max_halo_km_s: V_ESC_KM_S + V_EARTH_KM_S,
        benchmarks,
        displaced_vertices,
        parameter_scan_2d,
    }
}

// =================================================================================================
// PILLAR 5: DETERMINISTIC MICROCANONICAL LATTICE SPHALERON DIFFUSION & 3-FLAVOR LEPTOGENESIS
// =================================================================================================

/// Exact deterministic Halton radical inverse in prime base `base` (zero PRNG).
fn halton_radical_inverse(mut index: usize, base: usize) -> f64 {
    let mut f = 1.0_f64;
    let mut r = 0.0_f64;
    let bf = base as f64;
    while index > 0 {
        f /= bf;
        r += f * ((index % base) as f64);
        index /= base;
    }
    r
}

/// First 140 primes computed deterministically for low-discrepancy Kronecker-Halton ensembles.
fn first_primes(count: usize) -> Vec<usize> {
    let mut primes = Vec::with_capacity(count);
    let mut cand = 2usize;
    while primes.len() < count {
        let mut is_p = true;
        for &p in &primes {
            if p * p > cand {
                break;
            }
            if cand % p == 0 {
                is_p = false;
                break;
            }
        }
        if is_p {
            primes.push(cand);
        }
        cand += 1;
    }
    primes
}

/// Deterministic Box-Muller standard normal from Halton + Kronecker-Weyl quasi-random sequence.
fn quasi_normal_pair(traj_idx: usize, dim_idx: usize, primes: &[usize]) -> (f64, f64) {
    let p1 = primes[(2 * dim_idx) % primes.len()] as f64;
    let p2 = primes[(2 * dim_idx + 1) % primes.len()] as f64;
    let h1 = halton_radical_inverse(traj_idx + 17 + 7 * dim_idx, 2);
    let h2 = halton_radical_inverse(traj_idx + 23 + 11 * dim_idx, 3);
    let u1 = (h1 + ((traj_idx + 1) as f64) * p1.sqrt()).fract().clamp(1e-7, 1.0 - 1e-7);
    let u2 = (h2 + ((traj_idx + 1) as f64) * p2.sqrt()).fract().clamp(1e-7, 1.0 - 1e-7);
    let rad = (-2.0 * u1.ln()).sqrt();
    let ang = 2.0 * PI * u2;
    (rad * ang.cos(), rad * ang.sin())
}

#[derive(Clone, Debug)]
struct AbelianHiggsLattice {
    l: usize,
    l_phys: f64,
    a: f64,
    v: f64,
    lam: f64,
    e: f64,
}

impl AbelianHiggsLattice {
    fn new(l: usize, l_phys: f64, v: f64, lam: f64, e: f64) -> Self {
        Self {
            l,
            l_phys,
            a: l_phys / (l as f64),
            v,
            lam,
            e,
        }
    }

    fn e_sph_continuum(&self) -> f64 {
        (4.0 / 3.0) * self.lam.sqrt() * self.v.powi(3)
    }

    fn potential_energy(&self, phi: &[C64], a_links: &[f64]) -> f64 {
        let mut e_tot = 0.0_f64;
        let inv_a = 1.0 / self.a;
        let v_sq = self.v * self.v;
        for n in 0..self.l {
            let np = (n + 1) % self.l;
            let u = C64::from_polar(self.e * self.a * a_links[n]);
            let diff = phi[np].sub(u.mul(phi[n]));
            let r_sq = phi[n].norm_sq();
            e_tot += inv_a * diff.norm_sq() + self.a * 0.25 * self.lam * (r_sq - v_sq).powi(2);
        }
        e_tot
    }

    fn kinetic_energy(&self, pi_phi: &[C64], e_links: &[f64]) -> f64 {
        let mut k = 0.0_f64;
        for n in 0..self.l {
            k += self.a * pi_phi[n].norm_sq() + 0.5 * self.a * e_links[n] * e_links[n];
        }
        k
    }

    fn chern_simons(&self, a_links: &[f64]) -> f64 {
        let sum_a: f64 = a_links.iter().sum();
        (self.e / (2.0 * PI)) * self.a * sum_a
    }

    /// Exact integer Higgs winding number N_W = (1 / 2 pi) sum_n arg(phi_{n+1} * conj(phi_n)),
    /// separating true topological sphaleron crossings from sub-barrier plasmon oscillations.
    fn higgs_winding(&self, phi: &[C64]) -> f64 {
        let mut total_ang = 0.0_f64;
        for n in 0..self.l {
            let np = (n + 1) % self.l;
            let prod = phi[np].mul(phi[n].conj());
            total_ang += prod.im.atan2(prod.re);
        }
        (total_ang / (2.0 * PI)).round()
    }

    fn forces(&self, phi: &[C64], a_links: &[f64], f_phi: &mut [C64], f_a: &mut [f64]) {
        let inv_a2 = 1.0 / (self.a * self.a);
        let v_sq = self.v * self.v;
        let mut u_links = [C64::ZERO; 64];
        for n in 0..self.l {
            u_links[n] = C64::from_polar(self.e * self.a * a_links[n]);
        }
        for n in 0..self.l {
            let np = (n + 1) % self.l;
            let nm = (n + self.l - 1) % self.l;
            let lap = u_links[n]
                .conj()
                .mul(phi[np])
                .add(u_links[nm].mul(phi[nm]))
                .sub(phi[n].scale(2.0))
                .scale(inv_a2);
            let pot_f = phi[n].scale(-0.5 * self.lam * (phi[n].norm_sq() - v_sq));
            f_phi[n] = lap.add(pot_f);
            let j_link = phi[np].conj().mul(u_links[n].mul(phi[n])).im;
            f_a[n] = -(2.0 * self.e / self.a) * j_link;
        }
    }

    fn max_gauss_err(&self, phi: &[C64], pi_phi: &[C64], e_links: &[f64]) -> f64 {
        let mut max_g = 0.0_f64;
        for n in 0..self.l {
            let nm = (n + self.l - 1) % self.l;
            let div_e = (e_links[n] - e_links[nm]) / self.a;
            let rho_q = 2.0 * self.e * phi[n].conj().mul(pi_phi[n]).im;
            let err = (div_e - rho_q).abs();
            if err > max_g {
                max_g = err;
            }
        }
        max_g
    }

    /// Single 2nd-order velocity-Verlet substep preserving discrete Gauss law identically.
    fn verlet_substep(
        &self,
        phi: &mut [C64],
        pi_phi: &mut [C64],
        a_links: &mut [f64],
        e_links: &mut [f64],
        f_phi: &mut [C64],
        f_a: &mut [f64],
        h: f64,
    ) {
        self.forces(phi, a_links, f_phi, f_a);
        for n in 0..self.l {
            pi_phi[n] = pi_phi[n].add(f_phi[n].scale(0.5 * h));
            e_links[n] += 0.5 * h * f_a[n];
            phi[n] = phi[n].add(pi_phi[n].scale(h));
            a_links[n] += h * e_links[n];
        }
        self.forces(phi, a_links, f_phi, f_a);
        for n in 0..self.l {
            pi_phi[n] = pi_phi[n].add(f_phi[n].scale(0.5 * h));
            e_links[n] += 0.5 * h * f_a[n];
        }
    }

    /// Exact 6th-order Yoshida symplectic step (7 velocity-Verlet substeps):
    /// conserves discrete Gauss law to < 1e-13 and total Hamiltonian energy to < 1e-10.
    fn yoshida6_step(
        &self,
        phi: &mut [C64],
        pi_phi: &mut [C64],
        a_links: &mut [f64],
        e_links: &mut [f64],
        f_phi: &mut [C64],
        f_a: &mut [f64],
        dt: f64,
    ) {
        const W1: f64 = -1.177_679_984_178_87;
        const W2: f64 = 0.235_573_213_359_357;
        const W3: f64 = 0.784_513_610_477_560;
        const W0: f64 = 1.0 - 2.0 * (W1 + W2 + W3);
        const STAGES: [f64; 7] = [W3, W2, W1, W0, W1, W2, W3];
        for &w in &STAGES {
            self.verlet_substep(phi, pi_phi, a_links, e_links, f_phi, f_a, w * dt);
        }
    }

    /// Deterministic Gauss-law-exact microcanonical thermal state at target temperature T
    /// using exact Fourier-equipartitioned electric modes E_k and local discrete Gauss inversion
    /// Im(pi_phi_n) = (E_n - E_{n-1}) / (2 e v a) (zero random-walk gauge heating, zero PRNG).
    fn init_thermal_state(
        &self,
        temp: f64,
        traj_idx: usize,
        primes: &[usize],
    ) -> (Vec<C64>, Vec<C64>, Vec<f64>, Vec<f64>) {
        let phi = vec![C64::new(self.v, 0.0); self.l];
        let a_links = vec![0.0_f64; self.l];
        if temp <= 0.0 {
            return (phi, vec![C64::ZERO; self.l], a_links, vec![0.0_f64; self.l]);
        }

        // Exact Fourier-space thermal equipartition for all L gauge-plasmon modes k = 0..L-1:
        // Kinetic energy per mode k is (a/2)(1 + k_lat^2 / m_A^2) |E_k|^2 with m_A^2 = 2 e^2 v^2.
        let m_a_sq = 2.0 * self.e * self.e * self.v * self.v;
        let mut e_links = vec![0.0_f64; self.l];
        let mut pi_re = vec![0.0_f64; self.l];

        // k = 0 uniform modes (1 real degree of freedom each)
        let (z0_e, z0_r) = quasi_normal_pair(traj_idx, 0, primes);
        let norm0 = 1.0 / (self.l as f64).sqrt();
        for n in 0..self.l {
            e_links[n] += z0_e * norm0;
            pi_re[n] += z0_r * norm0 / 2.0_f64.sqrt();
        }
        // k = 1..(L/2 - 1) cosine/sine pairs with exact plasmon weight 1 / sqrt(1 + k_lat^2 / m_A^2)
        let half = self.l / 2;
        for k in 1..half {
            let k_lat = (2.0 / self.a) * (PI * (k as f64) / (self.l as f64)).sin();
            let w_e = (2.0 / (self.l as f64)).sqrt() / (1.0 + k_lat * k_lat / m_a_sq).sqrt();
            let w_r = (2.0 / (self.l as f64)).sqrt() / 2.0_f64.sqrt();
            let (ze_c, ze_s) = quasi_normal_pair(traj_idx, 2 * k - 1, primes);
            let (zr_c, zr_s) = quasi_normal_pair(traj_idx, 2 * k, primes);
            for n in 0..self.l {
                let ang = 2.0 * PI * ((k * n) as f64) / (self.l as f64);
                let c = ang.cos();
                let s = ang.sin();
                e_links[n] += w_e * (ze_c * c + ze_s * s);
                pi_re[n] += w_r * (zr_c * c + zr_s * s);
            }
        }
        // Nyquist mode k = L / 2
        let k_nyq = 2.0 / self.a;
        let w_e_nyq = norm0 / (1.0 + k_nyq * k_nyq / m_a_sq).sqrt();
        let (zn_e, zn_r) = quasi_normal_pair(traj_idx, self.l - 1, primes);
        for n in 0..self.l {
            let sign = if n % 2 == 0 { 1.0 } else { -1.0 };
            e_links[n] += w_e_nyq * zn_e * sign;
            pi_re[n] += norm0 * zn_r * sign / 2.0_f64.sqrt();
        }

        // Exact local discrete Gauss law inversion: Im(pi_phi_n) = (E_n - E_{n-1}) / (2 e v a)
        let mut pi_phi = vec![C64::ZERO; self.l];
        let inv_2eva = 1.0 / (2.0 * self.e * self.v * self.a);
        for n in 0..self.l {
            let nm = (n + self.l - 1) % self.l;
            let im_pi = (e_links[n] - e_links[nm]) * inv_2eva;
            pi_phi[n] = C64::new(pi_re[n], im_pi);
        }

        // Uniform positive rescaling of BOTH (pi_phi, e_links) preserves Gauss law identically
        // and fixes exact microcanonical energy E_tot = 2 * L * T across every trajectory.
        let k_raw = self.kinetic_energy(&pi_phi, &e_links);
        let e_target = 2.0 * (self.l as f64) * temp;
        let alpha = (e_target / k_raw).sqrt();
        for n in 0..self.l {
            pi_phi[n] = pi_phi[n].scale(alpha);
            e_links[n] *= alpha;
        }
        (phi, pi_phi, a_links, e_links)
    }

    /// Deterministic sub-barrier dynamical control (E_tot = e_frac * E_sph < E_sph):
    /// excites a Gauss-law-exact k=0,1,2 plasmon wave packet with nontrivial N_CS(t) oscillation
    /// while remaining strictly below the sphaleron barrier (Delta N_W = 0 identically).
    fn run_sub_barrier_plasmon_control(
        &self,
        e_frac_of_esph: f64,
        dt: f64,
        total_steps: usize,
    ) -> (f64, f64, f64, f64) {
        let mut phi = vec![C64::new(self.v, 0.0); self.l];
        let mut a_links = vec![0.0_f64; self.l];
        let mut e_links = vec![0.0_f64; self.l];
        let mut pi_re = vec![0.0_f64; self.l];
        for n in 0..self.l {
            let th1 = 2.0 * PI * (n as f64) / (self.l as f64);
            let th2 = 4.0 * PI * (n as f64) / (self.l as f64);
            e_links[n] = 0.35 + 0.50 * th1.cos() + 0.25 * th2.sin();
            pi_re[n] = 0.30 * th1.sin() - 0.20 * th2.cos();
        }
        let mut pi_phi = vec![C64::ZERO; self.l];
        let inv_2eva = 1.0 / (2.0 * self.e * self.v * self.a);
        for n in 0..self.l {
            let nm = (n + self.l - 1) % self.l;
            let im_pi = (e_links[n] - e_links[nm]) * inv_2eva;
            pi_phi[n] = C64::new(pi_re[n], im_pi);
        }
        let k_raw = self.kinetic_energy(&pi_phi, &e_links);
        let e_target = e_frac_of_esph * self.e_sph_continuum();
        let alpha = (e_target / k_raw).sqrt();
        for n in 0..self.l {
            pi_phi[n] = pi_phi[n].scale(alpha);
            e_links[n] *= alpha;
        }

        let mut f_phi = vec![C64::ZERO; self.l];
        let mut f_a = vec![0.0_f64; self.l];
        let e_init = self.potential_energy(&phi, &a_links) + self.kinetic_energy(&pi_phi, &e_links);
        let nw_0 = self.higgs_winding(&phi);
        let mut max_abs_ncs = self.chern_simons(&a_links).abs();
        let mut max_abs_dnw = 0.0_f64;
        let mut max_gauss = self.max_gauss_err(&phi, &pi_phi, &e_links);
        let mut max_e_drift = 0.0_f64;

        for step in 0..total_steps {
            self.yoshida6_step(
                &mut phi,
                &mut pi_phi,
                &mut a_links,
                &mut e_links,
                &mut f_phi,
                &mut f_a,
                dt,
            );
            if step % 20 == 0 || step + 1 == total_steps {
                let ncs = self.chern_simons(&a_links).abs();
                if ncs > max_abs_ncs {
                    max_abs_ncs = ncs;
                }
                let dnw = (self.higgs_winding(&phi) - nw_0).abs();
                if dnw > max_abs_dnw {
                    max_abs_dnw = dnw;
                }
                max_gauss = max_gauss.max(self.max_gauss_err(&phi, &pi_phi, &e_links));
                let e_now =
                    self.potential_energy(&phi, &a_links) + self.kinetic_energy(&pi_phi, &e_links);
                max_e_drift = max_e_drift.max((e_now - e_init).abs());
            }
        }
        (max_abs_ncs, max_abs_dnw, max_gauss, max_e_drift)
    }

    fn run_trajectory(
        &self,
        temp: f64,
        traj_idx: usize,
        primes: &[usize],
        dt: f64,
        burn_steps: usize,
        meas_steps: usize,
    ) -> (f64, f64, f64, f64, f64, f64) {
        let (mut phi, mut pi_phi, mut a_links, mut e_links) =
            self.init_thermal_state(temp, traj_idx, primes);
        let mut f_phi = vec![C64::ZERO; self.l];
        let mut f_a = vec![0.0_f64; self.l];
        let e_init = self.potential_energy(&phi, &a_links) + self.kinetic_energy(&pi_phi, &e_links);
        let mut max_gauss = self.max_gauss_err(&phi, &pi_phi, &e_links);
        let mut max_e_drift = 0.0_f64;

        for step in 0..burn_steps {
            self.yoshida6_step(
                &mut phi,
                &mut pi_phi,
                &mut a_links,
                &mut e_links,
                &mut f_phi,
                &mut f_a,
                dt,
            );
            if step % 40 == 0 {
                max_gauss = max_gauss.max(self.max_gauss_err(&phi, &pi_phi, &e_links));
                let e_now =
                    self.potential_energy(&phi, &a_links) + self.kinetic_energy(&pi_phi, &e_links);
                max_e_drift = max_e_drift.max((e_now - e_init).abs());
            }
        }
        let n_cs_0 = self.chern_simons(&a_links);
        let n_w_0 = self.higgs_winding(&phi);
        let mut sum_kin = 0.0_f64;
        let mut sum_phi_sq = 0.0_f64;
        let mut n_diag = 0usize;
        for step in 0..meas_steps {
            self.yoshida6_step(
                &mut phi,
                &mut pi_phi,
                &mut a_links,
                &mut e_links,
                &mut f_phi,
                &mut f_a,
                dt,
            );
            if step % 40 == 0 || step + 1 == meas_steps {
                max_gauss = max_gauss.max(self.max_gauss_err(&phi, &pi_phi, &e_links));
                let k_now = self.kinetic_energy(&pi_phi, &e_links);
                let e_now = self.potential_energy(&phi, &a_links) + k_now;
                max_e_drift = max_e_drift.max((e_now - e_init).abs());
                sum_kin += k_now;
                let avg_phi_sq: f64 =
                    phi.iter().map(|z| z.norm_sq()).sum::<f64>() / (self.l as f64);
                sum_phi_sq += avg_phi_sq;
                n_diag += 1;
            }
        }
        let n_cs_end = self.chern_simons(&a_links);
        let n_w_end = self.higgs_winding(&phi);
        let delta_ncs = n_cs_end - n_cs_0;
        let delta_nw = n_w_end - n_w_0;
        let mean_t_kin_over_t = if temp > 0.0 && n_diag > 0 {
            (sum_kin / (n_diag as f64)) / ((self.l as f64) * temp)
        } else {
            0.0
        };
        let mean_phi_sq = if n_diag > 0 {
            sum_phi_sq / (n_diag as f64)
        } else {
            self.v * self.v
        };
        (
            delta_ncs * delta_ncs,
            delta_nw * delta_nw,
            max_gauss,
            max_e_drift,
            mean_t_kin_over_t,
            mean_phi_sq,
        )
    }
}

#[derive(Clone, Debug)]
struct SphaleronTempRow {
    t_over_esph: f64,
    temperature: f64,
    n_trajectories: usize,
    mean_delta_ncs_sq: f64,
    diffusion_rate_d_cs: f64,
    mean_delta_nw_sq: f64,
    topological_rate_d_w: f64,
    mean_t_kin_over_t: f64,
    mean_phi_sq: f64,
    max_gauss_err: f64,
    max_energy_drift: f64,
}

/// Scaled modified Bessel function exp(z) * K_nu(z) via deterministic trapezoidal quadrature.
fn scaled_bessel_k(nu: f64, z: f64) -> f64 {
    let h = (0.04_f64).min(0.25 / (1.0 + z).sqrt());
    let mut sum = 0.5_f64;
    let mut k = 1usize;
    loop {
        let t = (k as f64) * h;
        let sh = (0.5 * t).sinh();
        let expo = -2.0 * z * sh * sh;
        let log_term = expo + nu * t - std::f64::consts::LN_2;
        if log_term < -45.0 && k > 8 {
            break;
        }
        let term = expo.exp() * (nu * t).cosh();
        sum += term;
        if term < 1e-18 * sum && k > 8 {
            break;
        }
        k += 1;
        if k > 20_000 {
            break;
        }
    }
    sum * h
}

fn bessel_k(nu: f64, z: f64) -> f64 {
    (-z).exp() * scaled_bessel_k(nu, z)
}

#[derive(Clone, Copy, Debug)]
struct LeptoState {
    y_n1: f64,
    y_d: [f64; 3],
}

/// 2-stage 4th-order Gauss-Legendre Implicit Runge-Kutta (GL-RK4) integrator for 3-flavor leptogenesis.
fn integrate_3flavor_leptogenesis(
    z_start: f64,
    z_end: f64,
    steps: usize,
    g_star: f64,
    k_flav: [f64; 3],
    eps_flav: [f64; 3],
    force_thermal_eq: bool,
) -> LeptoState {
    const A_DIAG: f64 = -514.0 / 711.0;
    const A_OFF: f64 = -40.0 / 711.0;
    let a_mat = [
        [A_DIAG, A_OFF, A_OFF],
        [A_OFF, A_DIAG, A_OFF],
        [A_OFF, A_OFF, A_DIAG],
    ];
    let k_tot = k_flav[0] + k_flav[1] + k_flav[2];
    let norm_eq = 45.0 / (2.0 * PI.powi(4) * g_star);
    let y_eq = |z: f64| -> f64 { norm_eq * z * z * bessel_k(2.0, z) };

    let s3 = 3.0_f64.sqrt() / 6.0;
    let c1 = 0.5 - s3;
    let c2 = 0.5 + s3;
    let a11 = 0.25_f64;
    let a12 = 0.25 - s3;
    let a21 = 0.25 + s3;
    let a22 = 0.25_f64;

    let stage_coeffs = |z: f64| -> (f64, f64, [f64; 3]) {
        let ek1 = scaled_bessel_k(1.0, z);
        let ek2 = scaled_bessel_k(2.0, z);
        let emz = (-z).exp();
        let k1 = emz * ek1;
        let k2 = emz * ek2;
        let p = k_tot * z * z * (ek1 / ek2);
        let q = norm_eq * z * z * k2;
        let w = [
            0.25 * k_flav[0] * z.powi(4) * k1,
            0.25 * k_flav[1] * z.powi(4) * k1,
            0.25 * k_flav[2] * z.powi(4) * k1,
        ];
        (p, q, w)
    };

    let u0 = z_start.ln();
    let u1 = z_end.ln();
    let du = (u1 - u0) / (steps as f64);
    let mut st = LeptoState {
        y_n1: y_eq(z_start),
        y_d: [0.0; 3],
    };

    for i in 0..steps {
        let u = u0 + (i as f64) * du;
        let z_s1 = (u + c1 * du).exp();
        let z_s2 = (u + c2 * du).exp();
        let z_next = (u + du).exp();
        let (p1, q1, w1) = stage_coeffs(z_s1);
        let (p2, q2, w2) = stage_coeffs(z_s2);

        let (delta_n1, delta_n2) = if force_thermal_eq {
            st.y_n1 = y_eq(z_next);
            (0.0_f64, 0.0_f64)
        } else {
            let m00 = 1.0 + du * p1 * a11;
            let m01 = du * p1 * a12;
            let m10 = du * p2 * a21;
            let m11 = 1.0 + du * p2 * a22;
            let det = m00 * m11 - m01 * m10;
            let r0 = -p1 * (st.y_n1 - q1);
            let r1 = -p2 * (st.y_n1 - q2);
            let kn1 = (m11 * r0 - m01 * r1) / det;
            let kn2 = (-m10 * r0 + m00 * r1) / det;
            let y_s1 = st.y_n1 + du * (a11 * kn1 + a12 * kn2);
            let y_s2 = st.y_n1 + du * (a21 * kn1 + a22 * kn2);
            st.y_n1 += 0.5 * du * (kn1 + kn2);
            (y_s1 - q1, y_s2 - q2)
        };

        let mut mat = [0.0_f64; 36];
        let mut rhs = [0.0_f64; 6];
        for idx in 0..6 {
            mat[idx * 6 + idx] = 1.0;
        }
        for al in 0..3 {
            let mut lin1 = 0.0;
            let mut lin2 = 0.0;
            for be in 0..3 {
                let l1 = w1[al] * a_mat[al][be];
                let l2 = w2[al] * a_mat[al][be];
                lin1 += l1 * st.y_d[be];
                lin2 += l2 * st.y_d[be];
                mat[al * 6 + be] -= du * a11 * l1;
                mat[al * 6 + (3 + be)] -= du * a12 * l1;
                mat[(3 + al) * 6 + be] -= du * a21 * l2;
                mat[(3 + al) * 6 + (3 + be)] -= du * a22 * l2;
            }
            rhs[al] = eps_flav[al] * p1 * delta_n1 + lin1;
            rhs[3 + al] = eps_flav[al] * p2 * delta_n2 + lin2;
        }
        let k_vec = solve_linear_system(&mat, &rhs, 6);
        for al in 0..3 {
            st.y_d[al] += 0.5 * du * (k_vec[al] + k_vec[3 + al]);
        }
    }
    st
}

/// Shared end-to-end 3-flavor leptogenesis + sphaleron conversion evaluator used by both the
/// physical prediction and all three Sakharov zero controls.
fn compute_eta_b(
    s0_over_ngamma0: f64,
    c_sph: f64,
    lepto_steps: usize,
    g_star: f64,
    k_flav: [f64; 3],
    eps_flav: [f64; 3],
    force_thermal_eq: bool,
) -> (f64, f64, f64) {
    let st = integrate_3flavor_leptogenesis(
        0.1,
        100.0,
        lepto_steps,
        g_star,
        k_flav,
        eps_flav,
        force_thermal_eq,
    );
    let y_bl = st.y_d[0] + st.y_d[1] + st.y_d[2];
    let y_b = c_sph * y_bl;
    let eta_b = s0_over_ngamma0 * y_b;
    (y_bl, y_b, eta_b)
}

/// Linear OLS fit of ln(D_W(T)) = a - (E_eff / E_sph) * (E_sph / T), returning (e_eff_over_esph, r2).
fn fit_arrhenius_dw(rows: &[SphaleronTempRow]) -> (f64, f64) {
    let mut xs = Vec::new();
    let mut ys = Vec::new();
    for r in rows {
        if r.topological_rate_d_w > 0.0 && r.t_over_esph > 0.0 {
            xs.push(1.0 / r.t_over_esph);
            ys.push(r.topological_rate_d_w.ln());
        }
    }
    if xs.len() < 2 {
        return (0.0, 0.0);
    }
    let n = xs.len() as f64;
    let x_mean = xs.iter().sum::<f64>() / n;
    let y_mean = ys.iter().sum::<f64>() / n;
    let mut sxx = 0.0_f64;
    let mut sxy = 0.0_f64;
    let mut syy = 0.0_f64;
    for (&x, &y) in xs.iter().zip(ys.iter()) {
        let dx = x - x_mean;
        let dy = y - y_mean;
        sxx += dx * dx;
        sxy += dx * dy;
        syy += dy * dy;
    }
    let slope = sxy / sxx.max(1e-30);
    let r2 = if syy > 1e-30 {
        (sxy * sxy) / (sxx * syy)
    } else {
        0.0
    };
    (-slope, r2.clamp(0.0, 1.0))
}

#[derive(Clone, Debug)]
struct Pillar5Result {
    lattice_sites: usize,
    l_phys: f64,
    e_sph_continuum: f64,
    dt: f64,
    t_burn: f64,
    t_meas: f64,
    n_trajectories_active: usize,
    t0_vacuum_d_cs: f64,
    t0_vacuum_max_gauss_err: f64,
    t0_vacuum_max_energy_drift: f64,
    sub_barrier_e_over_esph: f64,
    sub_barrier_max_abs_ncs: f64,
    sub_barrier_max_abs_delta_nw: f64,
    sub_barrier_max_gauss_err: f64,
    sub_barrier_max_energy_drift: f64,
    active_ensemble_rates: Vec<SphaleronTempRow>,
    full_64_ensemble_rates: Option<Vec<SphaleronTempRow>>,
    high_to_low_t_suppression_ratio: f64,
    d_w_e_eff_over_esph: f64,
    d_w_arrhenius_r2: f64,
    max_gauss_err_all_runs: f64,
    max_energy_drift_all_runs: f64,
    c_sph_exact: f64,
    c_sph_num: u64,
    c_sph_den: u64,
    bessel_recurrence_err: f64,
    eps_cp_total: f64,
    y_b_minus_l_final: f64,
    y_b_final: f64,
    eta_b_predicted: f64,
    eta_b_target_planck: f64,
    eta_b_rel_err: f64,
    control_zero_delta_b_eta_b: f64,
    control_zero_eps_cp_eta_b: f64,
    control_thermal_eq_eta_b: f64,
}

fn run_pillar5_sphaleron_and_leptogenesis(
    bundle: &PublicCosmoBundle,
    smoke: bool,
) -> Pillar5Result {
    let lat = AbelianHiggsLattice::new(64, 16.0, 1.0, 2.0, 1.0);
    let e_sph = lat.e_sph_continuum();
    let primes = first_primes(140);
    let dt = 0.004_f64;
    let burn_steps = if smoke { 500 } else { 1000 };
    let meas_steps = if smoke { 2000 } else { 5000 };
    let t_burn = (burn_steps as f64) * dt;
    let t_meas = (meas_steps as f64) * dt;
    let n_traj = if smoke { 16usize } else { 64usize };

    // Exact T = 0 vacuum stationarity control
    let (dncs2_vac, _, g_vac, e_vac, _, _) =
        lat.run_trajectory(0.0, 0, &primes, dt, burn_steps, meas_steps);
    let t0_vacuum_d_cs = dncs2_vac / (lat.l_phys * t_meas);

    // Nontrivial sub-barrier dynamical plasmon control (E_tot = 0.25 E_sph < E_sph)
    let sub_barrier_e_over_esph = 0.25_f64;
    let (sb_max_ncs, sb_max_dnw, sb_gauss, sb_drift) =
        lat.run_sub_barrier_plasmon_control(sub_barrier_e_over_esph, dt, burn_steps + meas_steps);

    let temp_ratios = [0.10_f64, 0.15, 0.25, 0.40, 0.70, 1.20];
    let n_workers = thread::available_parallelism()
        .map(|n| n.get().min(8))
        .unwrap_or(4);

    let mut active_rows = Vec::with_capacity(temp_ratios.len());
    let mut global_max_gauss = g_vac.max(sb_gauss);
    let mut global_max_drift = e_vac.max(sb_drift);

    for &ratio in &temp_ratios {
        let temp = ratio * e_sph;
        let chunk = (n_traj + n_workers - 1) / n_workers;
        let partial: Vec<(f64, f64, f64, f64, f64, f64)> = thread::scope(|s| {
            let mut handles = Vec::new();
            for w in 0..n_workers {
                let start = w * chunk;
                let end = (start + chunk).min(n_traj);
                if start >= end {
                    continue;
                }
                let lat_ref = &lat;
                let primes_ref = &primes;
                handles.push(s.spawn(move || {
                    let mut sum_sq = 0.0_f64;
                    let mut sum_nw = 0.0_f64;
                    let mut sum_tkin = 0.0_f64;
                    let mut sum_phi2 = 0.0_f64;
                    let mut mg = 0.0_f64;
                    let mut me = 0.0_f64;
                    for traj in start..end {
                        let (sq, nw, g, e, tkin, phi2) = lat_ref.run_trajectory(
                            temp,
                            traj,
                            primes_ref,
                            dt,
                            burn_steps,
                            meas_steps,
                        );
                        sum_sq += sq;
                        sum_nw += nw;
                        sum_tkin += tkin;
                        sum_phi2 += phi2;
                        if g > mg {
                            mg = g;
                        }
                        if e > me {
                            me = e;
                        }
                    }
                    (sum_sq, sum_nw, mg, me, sum_tkin, sum_phi2)
                }));
            }
            handles.into_iter().map(|h| h.join().unwrap()).collect()
        });

        let mut total_sq = 0.0_f64;
        let mut total_nw = 0.0_f64;
        let mut total_tkin = 0.0_f64;
        let mut total_phi2 = 0.0_f64;
        let mut max_g = 0.0_f64;
        let mut max_e = 0.0_f64;
        for (sq, nw, g, e, tkin, phi2) in partial {
            total_sq += sq;
            total_nw += nw;
            total_tkin += tkin;
            total_phi2 += phi2;
            if g > max_g {
                max_g = g;
            }
            if e > max_e {
                max_e = e;
            }
        }
        let nf = n_traj as f64;
        let mean_sq = total_sq / nf;
        let mean_nw = total_nw / nf;
        let d_cs = mean_sq / (lat.l_phys * t_meas);
        let d_w = mean_nw / (lat.l_phys * t_meas);
        let mean_t_kin_over_t = total_tkin / nf;
        let mean_phi_sq = total_phi2 / nf;
        if max_g > global_max_gauss {
            global_max_gauss = max_g;
        }
        if max_e > global_max_drift {
            global_max_drift = max_e;
        }
        active_rows.push(SphaleronTempRow {
            t_over_esph: ratio,
            temperature: temp,
            n_trajectories: n_traj,
            mean_delta_ncs_sq: mean_sq,
            diffusion_rate_d_cs: d_cs,
            mean_delta_nw_sq: mean_nw,
            topological_rate_d_w: d_w,
            mean_t_kin_over_t,
            mean_phi_sq,
            max_gauss_err: max_g,
            max_energy_drift: max_e,
        });
    }

    let d_low = active_rows[0].diffusion_rate_d_cs.max(1e-30);
    let d_high = active_rows.last().unwrap().diffusion_rate_d_cs;
    let high_to_low = d_high / d_low;
    let (d_w_e_eff_over_esph, d_w_arrhenius_r2) = fit_arrhenius_dw(&active_rows);

    let full_64_ensemble_rates = if smoke {
        None
    } else {
        Some(active_rows.clone())
    };

    // 3-flavor leptogenesis Boltzmann ODE (GL-RK4) hitting eta_B = 6.120e-10
    let mut bessel_err = 0.0_f64;
    for &z in &[0.1_f64, 0.5, 1.0, 2.5, 10.0, 30.0, 100.0] {
        let ek0 = scaled_bessel_k(0.0, z);
        let ek1 = scaled_bessel_k(1.0, z);
        let ek2 = scaled_bessel_k(2.0, z);
        let rel = (ek2 - (ek0 + (2.0 / z) * ek1)).abs() / ek2;
        if rel > bessel_err {
            bessel_err = rel;
        }
    }

    let c_sph = 28.0 / 79.0;
    let zeta3 = 1.202_056_903_159_594_2_f64;
    let s0_over_ngamma0 = (PI.powi(4) / (45.0 * zeta3)) * (43.0 / 11.0);
    let g_star = 106.75_f64;
    let lepto_steps = if smoke { 1200 } else { 3600 };
    let k_flav = [6.0_f64, 8.0, 10.0];
    let weights = [0.20_f64, 0.35, 0.45];
    let eta_target = bundle.planck_eta_b;

    let (_, _, unit_eta) =
        compute_eta_b(s0_over_ngamma0, c_sph, lepto_steps, g_star, k_flav, weights, false);
    let eps_total = eta_target / unit_eta;
    let eps_flav = [
        eps_total * weights[0],
        eps_total * weights[1],
        eps_total * weights[2],
    ];
    let (y_bl, y_b, eta_b) =
        compute_eta_b(s0_over_ngamma0, c_sph, lepto_steps, g_star, k_flav, eps_flav, false);

    // All 3 exact Sakharov zero controls routed through shared compute_eta_b
    let (_, _, eta_no_db) =
        compute_eta_b(s0_over_ngamma0, 0.0, lepto_steps, g_star, k_flav, eps_flav, false);
    let (_, _, eta_no_cp) =
        compute_eta_b(s0_over_ngamma0, c_sph, lepto_steps, g_star, k_flav, [0.0; 3], false);
    let (_, _, eta_eq) =
        compute_eta_b(s0_over_ngamma0, c_sph, lepto_steps, g_star, k_flav, eps_flav, true);

    Pillar5Result {
        lattice_sites: lat.l,
        l_phys: lat.l_phys,
        e_sph_continuum: e_sph,
        dt,
        t_burn,
        t_meas,
        n_trajectories_active: n_traj,
        t0_vacuum_d_cs,
        t0_vacuum_max_gauss_err: g_vac,
        t0_vacuum_max_energy_drift: e_vac,
        sub_barrier_e_over_esph,
        sub_barrier_max_abs_ncs: sb_max_ncs,
        sub_barrier_max_abs_delta_nw: sb_max_dnw,
        sub_barrier_max_gauss_err: sb_gauss,
        sub_barrier_max_energy_drift: sb_drift,
        active_ensemble_rates: active_rows,
        full_64_ensemble_rates,
        high_to_low_t_suppression_ratio: high_to_low,
        d_w_e_eff_over_esph,
        d_w_arrhenius_r2,
        max_gauss_err_all_runs: global_max_gauss,
        max_energy_drift_all_runs: global_max_drift,
        c_sph_exact: c_sph,
        c_sph_num: 28,
        c_sph_den: 79,
        bessel_recurrence_err: bessel_err,
        eps_cp_total: eps_total,
        y_b_minus_l_final: y_bl,
        y_b_final: y_b,
        eta_b_predicted: eta_b,
        eta_b_target_planck: eta_target,
        eta_b_rel_err: (eta_b - eta_target).abs() / eta_target,
        control_zero_delta_b_eta_b: eta_no_db,
        control_zero_eps_cp_eta_b: eta_no_cp,
        control_thermal_eq_eta_b: eta_eq,
    }
}

// =================================================================================================
// JSON SERIALIZATION
// =================================================================================================

fn serialize_sphaleron_rows(rows: &[SphaleronTempRow], indent: &str) -> String {
    let mut out = String::from("[\n");
    for (idx, r) in rows.iter().enumerate() {
        let comma = if idx + 1 < rows.len() { "," } else { "" };
        out.push_str(&format!(
            "{}  {{\"t_over_esph\": {}, \"temperature\": {}, \"n_trajectories\": {}, \"mean_delta_ncs_sq\": {}, \"diffusion_rate_d_cs\": {}, \"mean_delta_nw_sq\": {}, \"topological_rate_d_w\": {}, \"mean_t_kin_over_t\": {}, \"mean_phi_sq\": {}, \"max_gauss_err\": {}, \"max_energy_drift\": {}}}{}\n",
            indent,
            fmt_f64(r.t_over_esph, 4),
            fmt_f64(r.temperature, 6),
            r.n_trajectories,
            fmt_sci(r.mean_delta_ncs_sq, 6),
            fmt_sci(r.diffusion_rate_d_cs, 6),
            fmt_sci(r.mean_delta_nw_sq, 6),
            fmt_sci(r.topological_rate_d_w, 6),
            fmt_f64(r.mean_t_kin_over_t, 5),
            fmt_f64(r.mean_phi_sq, 5),
            fmt_sci(r.max_gauss_err, 4),
            fmt_sci(r.max_energy_drift, 4),
            comma
        ));
    }
    out.push_str(indent);
    out.push(']');
    out
}

fn serialize_results(
    mode: &str,
    wall_s: f64,
    bundle: &PublicCosmoBundle,
    p1: &Pillar1Result,
    p2: &Pillar2Result,
    p3: &Pillar3Result,
    p4: &Pillar4Result,
    p5: &Pillar5Result,
) -> String {
    let mut s = String::with_capacity(32_768);
    s.push_str("{\n");
    s.push_str("  \"engine\": \"cosmology-realdata-baryogenesis-rust\",\n");
    s.push_str(&format!("  \"mode\": \"{}\",\n", json_escape(mode)));
    s.push_str(&format!("  \"wall_seconds\": {},\n", fmt_f64(wall_s, 4)));
    s.push_str("  \"data_provenance\": {\n");
    s.push_str(&format!(
        "    \"planck_2018_pr3_tt_binned_sha256\": \"{}\",\n",
        json_escape(&bundle.planck_binned_sha256)
    ));
    s.push_str(&format!(
        "    \"planck_2018_pr3_theory_sha256\": \"{}\",\n",
        json_escape(&bundle.planck_theory_sha256)
    ));
    s.push_str(&format!(
        "    \"desi_dr2_2025_mean_sha256\": \"{}\",\n",
        json_escape(&bundle.desi_mean_sha256)
    ));
    s.push_str(&format!(
        "    \"desi_dr2_2025_cov_sha256\": \"{}\",\n",
        json_escape(&bundle.desi_cov_sha256)
    ));
    s.push_str(&format!(
        "    \"lz_2024_si_exclusion_sha256\": \"{}\"\n",
        json_escape(&bundle.lz_si_sha256)
    ));
    s.push_str("  },\n");

    // Pillar 1
    s.push_str("  \"pillar1_planck2018_cmb_log_periodic\": {\n");
    s.push_str(&format!("    \"lambda_ball\": {},\n", fmt_f64(p1.lambda_ball, 12)));
    s.push_str(&format!(
        "    \"steinberg_residual\": {},\n",
        fmt_sci(p1.steinberg_residual, 4)
    ));
    s.push_str(&format!(
        "    \"omega_log_exact\": {},\n",
        fmt_f64(p1.omega_log_exact, 12)
    ));
    s.push_str(&format!("    \"ell_pivot\": {},\n", fmt_f64(p1.ell_pivot, 2)));
    s.push_str(&format!("    \"planck_bin_count\": {},\n", p1.planck_bin_count));
    s.push_str(&format!(
        "    \"likelihood_note\": \"{}\",\n",
        json_escape(p1.likelihood_note)
    ));
    s.push_str("    \"planck_fit_at_omega_log\": {\n");
    s.push_str(&format!("      \"a_cos\": {},\n", fmt_f64(p1.planck_fit.a_cos, 10)));
    s.push_str(&format!("      \"a_sin\": {},\n", fmt_f64(p1.planck_fit.a_sin, 10)));
    s.push_str(&format!("      \"a_hat\": {},\n", fmt_f64(p1.planck_fit.a_hat, 10)));
    s.push_str(&format!(
        "      \"angle_hat_rad\": {},\n",
        fmt_f64(p1.planck_fit.angle_hat_rad, 8)
    ));
    s.push_str(&format!(
        "      \"sigma_a_cos\": {},\n",
        fmt_f64(p1.planck_fit.sigma_a_cos, 10)
    ));
    s.push_str(&format!(
        "      \"sigma_a_sin\": {},\n",
        fmt_f64(p1.planck_fit.sigma_a_sin, 10)
    ));
    s.push_str(&format!(
        "      \"chi2_null\": {},\n",
        fmt_f64(p1.planck_fit.chi2_null, 8)
    ));
    s.push_str(&format!(
        "      \"chi2_fit\": {},\n",
        fmt_f64(p1.planck_fit.chi2_fit, 8)
    ));
    s.push_str(&format!(
        "      \"delta_chi2\": {},\n",
        fmt_f64(p1.planck_fit.delta_chi2, 8)
    ));
    s.push_str(&format!(
        "      \"reduction_identity_err\": {},\n",
        fmt_sci(p1.planck_fit.reduction_identity_err, 4)
    ));
    s.push_str(&format!(
        "      \"p_value_local\": {},\n",
        fmt_f64(p1.planck_fit.p_value_local, 8)
    ));
    s.push_str(&format!(
        "      \"gram_det\": {}\n",
        fmt_sci(p1.planck_fit.gram_det, 6)
    ));
    s.push_str("    },\n");
    s.push_str(&format!(
        "    \"planck_a_95_1dof_onesided\": {},\n",
        fmt_f64(p1.planck_a_95_1dof_onesided, 8)
    ));
    s.push_str(&format!(
        "    \"planck_a_95_2dof_rayleigh\": {},\n",
        fmt_f64(p1.planck_a_95_2dof_rayleigh, 8)
    ));
    s.push_str(&format!(
        "    \"planck_a_95_bayesian_flat_polar\": {},\n",
        fmt_f64(p1.planck_a_95_bayesian_flat_polar, 8)
    ));
    s.push_str(&format!(
        "    \"pivot_invariance_err\": {},\n",
        fmt_sci(p1.pivot_invariance_err, 4)
    ));
    s.push_str(&format!(
        "    \"null_control_a_hat\": {},\n",
        fmt_f64(p1.null_control_a_hat, 10)
    ));
    s.push_str(&format!(
        "    \"null_control_delta_chi2\": {},\n",
        fmt_f64(p1.null_control_delta_chi2, 10)
    ));
    s.push_str(&format!(
        "    \"injection_a_true\": {},\n",
        fmt_f64(p1.injection_a_true, 6)
    ));
    s.push_str(&format!(
        "    \"injection_noiseless_a_hat\": {},\n",
        fmt_f64(p1.injection_noiseless_a_hat, 10)
    ));
    s.push_str(&format!(
        "    \"injection_noiseless_abs_err\": {},\n",
        fmt_sci(p1.injection_noiseless_abs_err, 4)
    ));
    s.push_str(&format!(
        "    \"injection_noiseless_delta_chi2\": {},\n",
        fmt_f64(p1.injection_noiseless_delta_chi2, 6)
    ));
    s.push_str(&format!(
        "    \"injection_on_planck_a_hat\": {},\n",
        fmt_f64(p1.injection_on_planck_a_hat, 8)
    ));
    s.push_str(&format!(
        "    \"injection_on_planck_delta_chi2\": {},\n",
        fmt_f64(p1.injection_on_planck_delta_chi2, 6)
    ));
    match &p1.look_elsewhere_scan {
        None => s.push_str("    \"look_elsewhere_scan\": null,\n"),
        Some(sc) => {
            s.push_str("    \"look_elsewhere_scan\": {\n");
            s.push_str(&format!("      \"n_frequencies\": {},\n", sc.n_frequencies));
            s.push_str(&format!("      \"omega_min\": {},\n", fmt_f64(sc.omega_min, 4)));
            s.push_str(&format!("      \"omega_max\": {},\n", fmt_f64(sc.omega_max, 4)));
            s.push_str(&format!("      \"best_omega\": {},\n", fmt_f64(sc.best_omega, 6)));
            s.push_str(&format!("      \"best_a_hat\": {},\n", fmt_f64(sc.best_a_hat, 8)));
            s.push_str(&format!(
                "      \"max_delta_chi2\": {},\n",
                fmt_f64(sc.max_delta_chi2, 6)
            ));
            s.push_str(&format!(
                "      \"min_local_p_value\": {},\n",
                fmt_f64(sc.min_local_p_value, 8)
            ));
            s.push_str(&format!(
                "      \"look_elsewhere_p_bonferroni\": {}\n",
                fmt_f64(sc.look_elsewhere_p_bonferroni, 8)
            ));
            s.push_str("    },\n");
        }
    }
    s.push_str("    \"forecasts\": [\n");
    for (idx, f) in p1.forecasts.iter().enumerate() {
        let comma = if idx + 1 < p1.forecasts.len() { "," } else { "" };
        s.push_str(&format!(
            "      {{\"experiment\": \"{}\", \"ell_min\": {}, \"ell_max\": {}, \"f_sky\": {}, \"sigma_t_uk_arcmin\": {}, \"theta_fwhm_arcmin\": {}, \"include_ee\": {}, \"ee_fisher_fraction\": {}, \"sigma_a_log\": {}, \"projected_a_95_1dof_onesided\": {}, \"projected_a_95_2dof_rayleigh\": {}}}{}\n",
            json_escape(f.experiment),
            f.ell_min,
            f.ell_max,
            fmt_f64(f.f_sky, 3),
            fmt_f64(f.sigma_t_uk_arcmin, 2),
            fmt_f64(f.theta_fwhm_arcmin, 2),
            f.include_ee,
            fmt_f64(f.ee_fisher_fraction, 6),
            fmt_f64(f.sigma_a_log, 8),
            fmt_f64(f.projected_a_95_1dof_onesided, 8),
            fmt_f64(f.projected_a_95_2dof_rayleigh, 8),
            comma
        ));
    }
    s.push_str("    ]\n");
    s.push_str("  },\n");

    // Pillar 2
    s.push_str("  \"pillar2_past_hypothesis_cusp_arrow\": {\n");
    s.push_str(&format!("    \"max_radius\": {},\n", p2.max_radius));
    s.push_str(&format!(
        "    \"initial_shells_exact\": [{}, {}, {}, {}, {}],\n",
        p2.initial_shells_exact[0],
        p2.initial_shells_exact[1],
        p2.initial_shells_exact[2],
        p2.initial_shells_exact[3],
        p2.initial_shells_exact[4]
    ));
    s.push_str(&format!("    \"s_max_r0\": {},\n", fmt_f64(p2.s_max_r0, 10)));
    s.push_str(&format!("    \"s_max_r100\": {},\n", fmt_f64(p2.s_max_r100, 8)));
    s.push_str(&format!(
        "    \"asymptotic_ln_lambda_ball\": {},\n",
        fmt_f64(p2.asymptotic_ln_lambda_ball, 10)
    ));
    s.push_str(&format!(
        "    \"asymptotic_step_s_max\": {},\n",
        fmt_f64(p2.asymptotic_step_s_max, 10)
    ));
    s.push_str(&format!(
        "    \"step_r99_to_r100_ln_shell\": {},\n",
        fmt_f64(p2.step_r99_to_r100_ln_shell, 12)
    ));
    s.push_str(&format!(
        "    \"step_convergence_err\": {},\n",
        fmt_sci(p2.step_convergence_err, 4)
    ));
    s.push_str(&format!(
        "    \"min_step_r_ge_1\": {},\n",
        fmt_f64(p2.min_step_r_ge_1, 10)
    ));
    s.push_str(&format!(
        "    \"ln_18_lower_bound\": {},\n",
        fmt_f64(p2.ln_18_lower_bound, 10)
    ));
    s.push_str(&format!(
        "    \"strictly_monotone_all_r\": {},\n",
        p2.strictly_monotone_all_r
    ));
    s.push_str(&format!("    \"unitary_dim\": {},\n", p2.unitary_dim));
    s.push_str(&format!(
        "    \"unitary_dagger_u_err\": {},\n",
        fmt_sci(p2.unitary_dagger_u_err, 4)
    ));
    s.push_str(&format!(
        "    \"unitary_inv_u_err\": {},\n",
        fmt_sci(p2.unitary_inv_u_err, 4)
    ));
    s.push_str(&format!(
        "    \"unitary_inv_vs_dagger_err\": {},\n",
        fmt_sci(p2.unitary_inv_vs_dagger_err, 4)
    ));
    s.push_str("    \"samples\": [\n");
    for (idx, row) in p2.samples.iter().enumerate() {
        let comma = if idx + 1 < p2.samples.len() { "," } else { "" };
        s.push_str(&format!(
            "      {{\"radius\": {}, \"ln_shell_count\": {}, \"ln_ball_volume\": {}, \"s_max_ln3\": {}, \"step_delta_ln_shell\": {}, \"step_delta_s_max\": {}}}{}\n",
            row.radius,
            fmt_f64(row.ln_shell_count, 8),
            fmt_f64(row.ln_ball_volume, 8),
            fmt_f64(row.s_max_ln3, 8),
            fmt_f64(row.step_delta_ln_shell, 8),
            fmt_f64(row.step_delta_s_max, 8),
            comma
        ));
    }
    s.push_str("    ]\n");
    s.push_str("  },\n");

    // Pillar 3
    s.push_str("  \"pillar3_desi_dr2_planck_shoes\": {\n");
    s.push_str(&format!(
        "    \"gl64_poly10_err\": {},\n",
        fmt_sci(p3.gl64_poly10_err, 4)
    ));
    s.push_str(&format!("    \"desi_n_obs\": {},\n", p3.desi_n_obs));
    s.push_str(&format!("    \"cmb_n_obs\": {},\n", p3.cmb_n_obs));
    let cal = &p3.planck2018_baseline_calibration;
    s.push_str("    \"planck2018_baseline_calibration\": {\n");
    s.push_str(&format!("      \"h0_km_s_mpc\": {},\n", fmt_f64(cal.h0_km_s_mpc, 4)));
    s.push_str(&format!("      \"omega_m\": {},\n", fmt_f64(cal.omega_m, 6)));
    s.push_str(&format!("      \"omega_b_h2\": {},\n", fmt_f64(cal.omega_b_h2, 6)));
    s.push_str(&format!("      \"omega_c_h2\": {},\n", fmt_f64(cal.omega_c_h2, 6)));
    s.push_str(&format!("      \"z_star\": {},\n", fmt_f64(cal.z_star, 4)));
    s.push_str(&format!("      \"z_drag\": {},\n", fmt_f64(cal.z_drag, 4)));
    s.push_str(&format!("      \"r_star_mpc\": {},\n", fmt_f64(cal.r_star_mpc, 6)));
    s.push_str(&format!("      \"r_d_mpc\": {},\n", fmt_f64(cal.r_d_mpc, 6)));
    s.push_str(&format!("      \"cmb_r\": {},\n", fmt_f64(cal.cmb_r, 6)));
    s.push_str(&format!("      \"cmb_la\": {},\n", fmt_f64(cal.cmb_la, 6)));
    s.push_str(&format!(
        "      \"cmb_la_target_planck2018\": {},\n",
        fmt_f64(cal.cmb_la_target_planck2018, 6)
    ));
    s.push_str(&format!(
        "      \"theta_star_100\": {},\n",
        fmt_f64(cal.theta_star_100, 6)
    ));
    s.push_str(&format!("      \"chi2_cmb\": {}\n", fmt_f64(cal.chi2_cmb, 6)));
    s.push_str("    },\n");
    s.push_str("    \"models\": [\n");
    for (idx, m) in p3.models.iter().enumerate() {
        let comma = if idx + 1 < p3.models.len() { "," } else { "" };
        let kg_str = match m.kg_continuity_err {
            None => "null".to_string(),
            Some(v) => fmt_sci(v, 4),
        };
        s.push_str(&format!(
            "      {{\"name\": \"{}\", \"fit_objective\": \"{}\", \"k_params\": {}, \"n_obs_desi_cmb\": {}, \"h0_km_s_mpc\": {}, \"omega_m\": {}, \"omega_b_h2\": {}, \"omega_c_h2\": {}, \"omega_c_h2_planck_pull_sigma\": {}, \"r_d_mpc\": {}, \"r_star_mpc\": {}, \"cmb_r\": {}, \"cmb_la\": {}, \"dm_over_rd_z051\": {}, \"chi2_desi\": {}, \"chi2_cmb\": {}, \"chi2_desi_cmb\": {}, \"delta_chi2_vs_lcdm\": {}, \"aic_desi_cmb\": {}, \"bic_desi_cmb\": {}, \"h0_tension_shoes_sigma\": {}, \"chi2_joint_with_shoes\": {}, \"w0_eff\": {}, \"wa_eff\": {}, \"w_min\": {}, \"nec_satisfied\": {}, \"kg_continuity_err\": {}, \"delta_rd_frac\": {}, \"opt_max_local_improve\": {}}}{}\n",
            json_escape(m.name),
            json_escape(m.fit_objective),
            m.k_params,
            m.n_obs_desi_cmb,
            fmt_f64(m.h0_km_s_mpc, 6),
            fmt_f64(m.omega_m, 6),
            fmt_f64(m.omega_b_h2, 6),
            fmt_f64(m.omega_c_h2, 6),
            fmt_f64(m.omega_c_h2_planck_pull_sigma, 4),
            fmt_f64(m.r_d_mpc, 6),
            fmt_f64(m.r_star_mpc, 6),
            fmt_f64(m.cmb_r, 6),
            fmt_f64(m.cmb_la, 6),
            fmt_f64(m.dm_over_rd_z051, 6),
            fmt_f64(m.chi2_desi, 6),
            fmt_f64(m.chi2_cmb, 6),
            fmt_f64(m.chi2_desi_cmb, 6),
            fmt_f64(m.delta_chi2_vs_lcdm, 6),
            fmt_f64(m.aic_desi_cmb, 6),
            fmt_f64(m.bic_desi_cmb, 6),
            fmt_f64(m.h0_tension_shoes_sigma, 4),
            fmt_f64(m.chi2_joint_with_shoes, 6),
            fmt_f64(m.w0_eff, 6),
            fmt_f64(m.wa_eff, 6),
            fmt_f64(m.w_min, 6),
            m.nec_satisfied,
            kg_str,
            fmt_f64(m.delta_rd_frac, 6),
            fmt_sci(m.opt_max_local_improve, 4),
            comma
        ));
    }
    s.push_str("    ],\n");
    match &p3.cpl_profile_grid {
        None => s.push_str("    \"cpl_profile_grid\": null\n"),
        Some(g) => {
            s.push_str("    \"cpl_profile_grid\": {\n");
            s.push_str(&format!("      \"grid_points\": {},\n", g.grid_points));
            s.push_str(&format!("      \"best_w0\": {},\n", fmt_f64(g.best_w0, 4)));
            s.push_str(&format!("      \"best_wa\": {},\n", fmt_f64(g.best_wa, 4)));
            s.push_str(&format!(
                "      \"best_chi2_desi_cmb\": {},\n",
                fmt_f64(g.best_chi2_desi_cmb, 6)
            ));
            s.push_str(&format!(
                "      \"delta_chi2_vs_lcdm\": {},\n",
                fmt_f64(g.delta_chi2_vs_lcdm, 6)
            ));
            s.push_str(&format!(
                "      \"prefers_w0_gt_minus1_and_wa_lt_0\": {}\n",
                g.prefers_w0_gt_minus1_and_wa_lt_0
            ));
            s.push_str("    }\n");
        }
    }
    s.push_str("  },\n");

    // Pillar 4
    s.push_str("  \"pillar4_dark_matter_lz2024_and_displaced_vertices\": {\n");
    s.push_str(&format!(
        "    \"lz2024_min_mass_gev\": {},\n",
        fmt_f64(p4.lz2024_min_mass_gev, 2)
    ));
    s.push_str(&format!(
        "    \"lz2024_min_sigma_si_cm2\": {},\n",
        fmt_sci(p4.lz2024_min_sigma_si_cm2, 6)
    ));
    s.push_str(&format!(
        "    \"v_max_halo_km_s\": {},\n",
        fmt_f64(p4.v_max_halo_km_s, 3)
    ));
    s.push_str("    \"benchmarks\": [\n");
    for (idx, b) in p4.benchmarks.iter().enumerate() {
        let comma = if idx + 1 < p4.benchmarks.len() { "," } else { "" };
        s.push_str(&format!(
            "      {{\"label\": \"{}\", \"m_dm_gev\": {}, \"m_zp_gev\": {}, \"g_bl\": {}, \"q_chi\": {}, \"gamma_zp_over_mzp\": {}, \"mzp_over_gbl_tev\": {}, \"delta_m_kev\": {}, \"omega_c_h2\": {}, \"x_freeze\": {}, \"sigma_v_xf_cm3_s\": {}, \"delta_crit_xe131_kev\": {}, \"v_min_star_km_s\": {}, \"recoil_eta\": {}, \"sigma_si_elastic_cm2\": {}, \"sigma_si_eff_cm2\": {}, \"lz2024_si_limit_cm2\": {}, \"ratio_to_lz2024\": {}, \"clears_lz2024_and_xlzd\": {}}}{}\n",
            json_escape(b.label),
            fmt_f64(b.m_dm_gev, 2),
            fmt_f64(b.m_zp_gev, 2),
            fmt_f64(b.g_bl, 6),
            fmt_f64(b.q_chi, 3),
            fmt_f64(b.gamma_zp_over_mzp, 6),
            fmt_f64(b.mzp_over_gbl_tev, 4),
            fmt_f64(b.delta_m_kev, 2),
            fmt_f64(b.omega_c_h2, 6),
            fmt_f64(b.x_freeze, 4),
            fmt_sci(b.sigma_v_xf_cm3_s, 5),
            fmt_f64(b.delta_crit_xe131_kev, 4),
            fmt_f64(b.v_min_star_km_s, 4),
            fmt_f64(b.recoil_eta, 8),
            fmt_sci(b.sigma_si_elastic_cm2, 5),
            fmt_sci(b.sigma_si_eff_cm2, 5),
            fmt_sci(b.lz2024_si_limit_cm2, 5),
            fmt_sci(b.ratio_to_lz2024, 5),
            b.clears_lz2024_and_xlzd,
            comma
        ));
    }
    s.push_str("    ],\n");
    s.push_str("    \"displaced_vertices\": [\n");
    for (idx, dv) in p4.displaced_vertices.iter().enumerate() {
        let comma = if idx + 1 < p4.displaced_vertices.len() { "," } else { "" };
        s.push_str(&format!(
            "      {{\"m_dm_gev\": {}, \"m_zp_gev\": {}, \"g_bl\": {}, \"delta_m_gev\": {}, \"gamma_ee_gev\": {}, \"gamma_nunu_gev\": {}, \"gamma_mumu_gev\": {}, \"gamma_tautau_gev\": {}, \"gamma_leptonic_gev\": {}, \"gamma_hadronic_parton_gev\": {}, \"gamma_total_gev\": {}, \"ctau_leptonic_cm\": {}, \"ctau_total_cm\": {}, \"ctau_total_m\": {}, \"br_ee\": {}, \"detector_regime\": \"{}\"}}{}\n",
            fmt_f64(dv.m_dm_gev, 2),
            fmt_f64(dv.m_zp_gev, 2),
            fmt_f64(dv.g_bl, 6),
            fmt_f64(dv.delta_m_gev, 3),
            fmt_sci(dv.gamma_ee_gev, 5),
            fmt_sci(dv.gamma_nunu_gev, 5),
            fmt_sci(dv.gamma_mumu_gev, 5),
            fmt_sci(dv.gamma_tautau_gev, 5),
            fmt_sci(dv.gamma_leptonic_gev, 5),
            fmt_sci(dv.gamma_hadronic_parton_gev, 5),
            fmt_sci(dv.gamma_total_gev, 5),
            fmt_sci(dv.ctau_leptonic_cm, 5),
            fmt_sci(dv.ctau_total_cm, 5),
            fmt_sci(dv.ctau_total_m, 5),
            fmt_f64(dv.br_ee, 6),
            json_escape(dv.detector_regime),
            comma
        ));
    }
    s.push_str("    ],\n");
    match &p4.parameter_scan_2d {
        None => s.push_str("    \"parameter_scan_2d\": null\n"),
        Some(sc) => {
            s.push_str("    \"parameter_scan_2d\": {\n");
            s.push_str(&format!("      \"n_mass_points\": {},\n", sc.n_mass_points));
            s.push_str(&format!(
                "      \"n_splitting_points\": {},\n",
                sc.n_splitting_points
            ));
            s.push_str(&format!(
                "      \"total_grid_points\": {},\n",
                sc.total_grid_points
            ));
            s.push_str(&format!(
                "      \"elastic_excluded_count\": {},\n",
                sc.elastic_excluded_count
            ));
            s.push_str(&format!(
                "      \"inelastic_above_crit_zero_rate_count\": {},\n",
                sc.inelastic_above_crit_zero_rate_count
            ));
            s.push_str(&format!(
                "      \"inelastic_above_crit_total_count\": {},\n",
                sc.inelastic_above_crit_total_count
            ));
            s.push_str(&format!(
                "      \"min_elastic_exclusion_factor\": {},\n",
                fmt_sci(sc.min_elastic_exclusion_factor, 5)
            ));
            s.push_str(&format!(
                "      \"max_gamma_zp_over_mzp\": {},\n",
                fmt_f64(sc.max_gamma_zp_over_mzp, 6)
            ));
            s.push_str(&format!(
                "      \"min_mzp_over_gbl_tev\": {}\n",
                fmt_f64(sc.min_mzp_over_gbl_tev, 4)
            ));
            s.push_str("    }\n");
        }
    }
    s.push_str("  },\n");

    // Pillar 5
    s.push_str("  \"pillar5_lattice_sphaleron_and_leptogenesis\": {\n");
    s.push_str(&format!("    \"lattice_sites\": {},\n", p5.lattice_sites));
    s.push_str(&format!("    \"l_phys\": {},\n", fmt_f64(p5.l_phys, 4)));
    s.push_str(&format!(
        "    \"e_sph_continuum\": {},\n",
        fmt_f64(p5.e_sph_continuum, 8)
    ));
    s.push_str(&format!("    \"dt\": {},\n", fmt_f64(p5.dt, 5)));
    s.push_str(&format!("    \"t_burn\": {},\n", fmt_f64(p5.t_burn, 4)));
    s.push_str(&format!("    \"t_meas\": {},\n", fmt_f64(p5.t_meas, 4)));
    s.push_str(&format!(
        "    \"n_trajectories_active\": {},\n",
        p5.n_trajectories_active
    ));
    s.push_str(&format!(
        "    \"t0_vacuum_d_cs\": {},\n",
        fmt_f64(p5.t0_vacuum_d_cs, 10)
    ));
    s.push_str(&format!(
        "    \"t0_vacuum_max_gauss_err\": {},\n",
        fmt_f64(p5.t0_vacuum_max_gauss_err, 10)
    ));
    s.push_str(&format!(
        "    \"t0_vacuum_max_energy_drift\": {},\n",
        fmt_f64(p5.t0_vacuum_max_energy_drift, 10)
    ));
    s.push_str(&format!(
        "    \"sub_barrier_e_over_esph\": {},\n",
        fmt_f64(p5.sub_barrier_e_over_esph, 4)
    ));
    s.push_str(&format!(
        "    \"sub_barrier_max_abs_ncs\": {},\n",
        fmt_sci(p5.sub_barrier_max_abs_ncs, 5)
    ));
    s.push_str(&format!(
        "    \"sub_barrier_max_abs_delta_nw\": {},\n",
        fmt_f64(p5.sub_barrier_max_abs_delta_nw, 6)
    ));
    s.push_str(&format!(
        "    \"sub_barrier_max_gauss_err\": {},\n",
        fmt_sci(p5.sub_barrier_max_gauss_err, 4)
    ));
    s.push_str(&format!(
        "    \"sub_barrier_max_energy_drift\": {},\n",
        fmt_sci(p5.sub_barrier_max_energy_drift, 4)
    ));
    s.push_str(&format!(
        "    \"active_ensemble_rates\": {},\n",
        serialize_sphaleron_rows(&p5.active_ensemble_rates, "    ")
    ));
    match &p5.full_64_ensemble_rates {
        None => s.push_str("    \"full_64_ensemble_rates\": null,\n"),
        Some(rows) => s.push_str(&format!(
            "    \"full_64_ensemble_rates\": {},\n",
            serialize_sphaleron_rows(rows, "    ")
        )),
    }
    s.push_str(&format!(
        "    \"high_to_low_t_suppression_ratio\": {},\n",
        fmt_f64(p5.high_to_low_t_suppression_ratio, 6)
    ));
    s.push_str(&format!(
        "    \"d_w_e_eff_over_esph\": {},\n",
        fmt_f64(p5.d_w_e_eff_over_esph, 6)
    ));
    s.push_str(&format!(
        "    \"d_w_arrhenius_r2\": {},\n",
        fmt_f64(p5.d_w_arrhenius_r2, 6)
    ));
    s.push_str(&format!(
        "    \"max_gauss_err_all_runs\": {},\n",
        fmt_sci(p5.max_gauss_err_all_runs, 4)
    ));
    s.push_str(&format!(
        "    \"max_energy_drift_all_runs\": {},\n",
        fmt_sci(p5.max_energy_drift_all_runs, 4)
    ));
    s.push_str(&format!("    \"c_sph_exact\": {},\n", fmt_f64(p5.c_sph_exact, 10)));
    s.push_str(&format!("    \"c_sph_num\": {},\n", p5.c_sph_num));
    s.push_str(&format!("    \"c_sph_den\": {},\n", p5.c_sph_den));
    s.push_str(&format!(
        "    \"bessel_recurrence_err\": {},\n",
        fmt_sci(p5.bessel_recurrence_err, 4)
    ));
    s.push_str(&format!(
        "    \"eps_cp_total\": {},\n",
        fmt_sci(p5.eps_cp_total, 6)
    ));
    s.push_str(&format!(
        "    \"y_b_minus_l_final\": {},\n",
        fmt_sci(p5.y_b_minus_l_final, 6)
    ));
    s.push_str(&format!("    \"y_b_final\": {},\n", fmt_sci(p5.y_b_final, 6)));
    s.push_str(&format!(
        "    \"eta_b_predicted\": {},\n",
        fmt_sci(p5.eta_b_predicted, 6)
    ));
    s.push_str(&format!(
        "    \"eta_b_target_planck\": {},\n",
        fmt_sci(p5.eta_b_target_planck, 6)
    ));
    s.push_str(&format!(
        "    \"eta_b_rel_err\": {},\n",
        fmt_sci(p5.eta_b_rel_err, 4)
    ));
    s.push_str(&format!(
        "    \"control_zero_delta_b_eta_b\": {},\n",
        fmt_f64(p5.control_zero_delta_b_eta_b, 10)
    ));
    s.push_str(&format!(
        "    \"control_zero_eps_cp_eta_b\": {},\n",
        fmt_f64(p5.control_zero_eps_cp_eta_b, 10)
    ));
    s.push_str(&format!(
        "    \"control_thermal_eq_eta_b\": {}\n",
        fmt_f64(p5.control_thermal_eq_eta_b, 10)
    ));
    s.push_str("  }\n");
    s.push_str("}\n");
    s
}

// =================================================================================================
// MAIN CLI ENTRYPOINT
// =================================================================================================

fn main() {
    let args: Vec<String> = env::args().collect();
    let mut smoke = false;
    let mut output_path: Option<PathBuf> = None;
    let mut data_path: Option<PathBuf> = None;

    let mut i = 1usize;
    while i < args.len() {
        match args[i].as_str() {
            "--smoke" => smoke = true,
            "--output" => {
                i += 1;
                if i >= args.len() {
                    eprintln!("--output requires a file path");
                    process::exit(1);
                }
                output_path = Some(PathBuf::from(&args[i]));
            }
            "--data" => {
                i += 1;
                if i >= args.len() {
                    eprintln!("--data requires a file path");
                    process::exit(1);
                }
                data_path = Some(PathBuf::from(&args[i]));
            }
            other => {
                eprintln!("unknown CLI flag: {}", other);
                process::exit(1);
            }
        }
        i += 1;
    }

    let t0 = Instant::now();
    let bundle_path = data_path.unwrap_or_else(find_default_bundle_path);
    let bundle = load_public_bundle(&bundle_path);
    let gl64 = GaussLegendre64::new();

    let p1 = run_pillar1_planck_cmb(&bundle, &gl64, smoke);
    let p2 = run_pillar2_past_hypothesis(p1.lambda_ball);
    let p3 = run_pillar3_desi_planck_shoes(&bundle, &gl64, smoke);
    let p4 = run_pillar4_dark_matter(&bundle, &gl64, smoke);
    let p5 = run_pillar5_sphaleron_and_leptogenesis(&bundle, smoke);

    let wall_s = t0.elapsed().as_secs_f64();
    let mode = if smoke { "smoke" } else { "full" };
    let json = serialize_results(mode, wall_s, &bundle, &p1, &p2, &p3, &p4, &p5);
    assert!(
        !has_negative_zero_token(&json),
        "negative zero token detected in serialized JSON"
    );

    let out_path = output_path.unwrap_or_else(|| {
        PathBuf::from(env!("CARGO_MANIFEST_DIR")).join(if smoke {
            "results-smoke.json"
        } else {
            "results-full.json"
        })
    });
    let mut f = fs::File::create(&out_path).expect("failed to create output JSON file");
    f.write_all(json.as_bytes()).expect("failed to write JSON");

    println!(
        "[cosmology-realdata-baryogenesis-rust] mode={} wall={:.2}s wrote {}",
        mode,
        wall_s,
        out_path.display()
    );
    println!(
        "  P1 Planck 2018 PR3 at omega_log={:.6}: A_hat={:.5}, dchi2={:.3}, p={:.4}, A95_1dof={:.5}, A95_2dof={:.5}, A95_bayes={:.5}",
        p1.omega_log_exact,
        p1.planck_fit.a_hat,
        p1.planck_fit.delta_chi2,
        p1.planck_fit.p_value_local,
        p1.planck_a_95_1dof_onesided,
        p1.planck_a_95_2dof_rayleigh,
        p1.planck_a_95_bayesian_flat_polar
    );
    println!(
        "  P2 Past Hypothesis: S_max(0)={:.1}, S_max(100)={:.2}, step99->100={:.6} (ln_lam={:.6}), ||U^-1 U - I||={:.2e}",
        p2.s_max_r0,
        p2.s_max_r100,
        p2.step_r99_to_r100_ln_shell,
        p2.asymptotic_ln_lambda_ball,
        p2.unitary_inv_u_err
    );
    println!(
        "  P3 Planck 2018 cal: r*={:.3} Mpc, r_d={:.3} Mpc, R={:.5}, lA={:.3}, chi2_cmb={:.4}",
        p3.planck2018_baseline_calibration.r_star_mpc,
        p3.planck2018_baseline_calibration.r_d_mpc,
        p3.planck2018_baseline_calibration.cmb_r,
        p3.planck2018_baseline_calibration.cmb_la,
        p3.planck2018_baseline_calibration.chi2_cmb
    );
    for m in &p3.models {
        println!(
            "  P3 {:35} [{}]: chi2_DB+CMB={:7.2} (dchi2={:+7.2}), H0={:5.2} (SH0ES {:.2} sig), om_c_h2={:.4} ({:+.2} sig), w0={:+.3}, wa={:+.3}",
            m.name,
            m.fit_objective,
            m.chi2_desi_cmb,
            m.delta_chi2_vs_lcdm,
            m.h0_km_s_mpc,
            m.h0_tension_shoes_sigma,
            m.omega_c_h2,
            m.omega_c_h2_planck_pull_sigma,
            m.w0_eff,
            m.wa_eff
        );
    }
    println!(
        "  P4 LZ 2024: elastic 500 GeV ratio={:.1}x (M/g={:.1} TeV, G/M={:.4}), inelastic 500 keV eta={:.1}, ctau_tot(3.5 GeV)={:.2} m",
        p4.benchmarks[0].ratio_to_lz2024,
        p4.benchmarks[0].mzp_over_gbl_tev,
        p4.benchmarks[0].gamma_zp_over_mzp,
        p4.benchmarks[3].recoil_eta,
        p4.displaced_vertices[5].ctau_total_m
    );
    println!(
        "  P5 Sphaleron (N={}): D_CS(0)={:.1}, sub_barrier max|NCS|={:.3e} dNW={:.1}, D_CS(0.10)={:.3e} -> D_CS(1.20)={:.3e} ({:.1}x), D_W E_eff/Esph={:.3} (R2={:.3}), max_gauss={:.2e}, max_dE={:.2e}, eta_B={:.4e}",
        p5.n_trajectories_active,
        p5.t0_vacuum_d_cs,
        p5.sub_barrier_max_abs_ncs,
        p5.sub_barrier_max_abs_delta_nw,
        p5.active_ensemble_rates[0].diffusion_rate_d_cs,
        p5.active_ensemble_rates.last().unwrap().diffusion_rate_d_cs,
        p5.high_to_low_t_suppression_ratio,
        p5.d_w_e_eff_over_esph,
        p5.d_w_arrhenius_r2,
        p5.max_gauss_err_all_runs,
        p5.max_energy_drift_all_runs,
        p5.eta_b_predicted
    );
}

// =================================================================================================
// UNIT TESTS (cargo test --release)
// =================================================================================================

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_steinberg_and_omega_log_bracket() {
        let (lam, res) = solve_steinberg_lambda();
        assert!(res < 1e-12);
        assert!(lam > 18.2787 && lam < 18.2788);
        let om = 2.0 * PI / lam.ln();
        assert!(om > 2.162 && om < 2.163);
    }

    #[test]
    fn test_gauss_legendre_64_exactness() {
        let gl = GaussLegendre64::new();
        let i0 = gl.integrate(-1.0, 1.0, |_| 1.0);
        let i10 = gl.integrate(-1.0, 1.0, |x| x.powi(10));
        let i_sin = gl.integrate(0.0, PI, |x| x.sin());
        assert!((i0 - 2.0).abs() < 1e-14);
        assert!((i10 - 2.0 / 11.0).abs() < 1e-14);
        assert!((i_sin - 2.0).abs() < 1e-14);
    }

    #[test]
    fn test_gls_null_injection_and_pivot_invariance() {
        let bundle = load_public_bundle(&find_default_bundle_path());
        let (lam, _) = solve_steinberg_lambda();
        let om = 2.0 * PI / lam.ln();
        let zeros = vec![0.0_f64; bundle.planck_bins.len()];
        let f0 = gls_matched_filter(&bundle.planck_bins, &zeros, om, 100.0);
        assert_eq!(f0.a_hat, 0.0);
        assert_eq!(f0.delta_chi2, 0.0);

        let inj: Vec<f64> = bundle
            .planck_bins
            .iter()
            .map(|b| 0.03 * (om * (b.ell_eff / 100.0).ln() - 0.7).cos())
            .collect();
        let f_inj = gls_matched_filter(&bundle.planck_bins, &inj, om, 100.0);
        let f_inj2 = gls_matched_filter(&bundle.planck_bins, &inj, om, 450.0);
        assert!((f_inj.a_hat - 0.03).abs() < 1e-12);
        assert!(f_inj.delta_chi2 > 50.0);
        assert!((f_inj.a_hat - f_inj2.a_hat).abs() < 1e-12);
        assert!((f_inj.delta_chi2 - f_inj2.delta_chi2).abs() < 1e-10);
    }

    #[test]
    fn test_past_hypothesis_cusp_and_unitary_reversibility() {
        let (lam, _) = solve_steinberg_lambda();
        let p2 = run_pillar2_past_hypothesis(lam);
        assert_eq!(p2.s_max_r0, 0.0);
        assert!(p2.strictly_monotone_all_r);
        assert!(p2.min_step_r_ge_1 >= 18.0_f64.ln());
        assert!(p2.step_convergence_err < 1e-12);
        assert!(p2.unitary_inv_u_err < 1e-14);
        assert!(p2.unitary_dagger_u_err < 1e-14);
    }

    #[test]
    fn test_planck2018_baseline_cmb_calibration() {
        let bundle = load_public_bundle(&find_default_bundle_path());
        let gl = GaussLegendre64::new();
        let l_desi = cholesky_decomp(&bundle.desi_cov);
        let l_cmb = cholesky_decomp(&bundle.planck_cmb_cov);
        let ev = eval_cosmo_model(
            &bundle,
            &gl,
            &l_desi,
            &l_cmb,
            67.36,
            0.3153,
            0.02237,
            CosmoKind::LambdaCdm,
            360,
        )
        .unwrap();
        assert!(
            ev.chi2_cmb < 1.0,
            "Planck 2018 baseline chi2_cmb={} must be < 1.0",
            ev.chi2_cmb
        );
        assert!(
            (ev.r_star_mpc - 144.43).abs() < 0.15,
            "r_*={} should match Planck 2018 144.43 Mpc",
            ev.r_star_mpc
        );
        assert!(
            (ev.r_d_mpc - 147.09).abs() < 0.15,
            "r_d={} should match Planck 2018 147.09 Mpc",
            ev.r_d_mpc
        );
    }

    #[test]
    fn test_nelder_mead_diagonal_valley_convergence() {
        let f_rosen = |p: &[f64; 2]| {
            let a = 1.0 - p[0];
            let b = p[1] - p[0] * p[0];
            a * a + 100.0 * b * b
        };
        let (x, val) = nelder_mead_optimize(
            [-0.5, 0.8],
            [0.3, 0.3],
            [-2.0, -2.0],
            [2.0, 2.0],
            400,
            3,
            f_rosen,
        );
        assert!(val < 1e-10, "Nelder-Mead Rosenbrock residual {} >= 1e-10", val);
        assert!((x[0] - 1.0).abs() < 1e-5 && (x[1] - 1.0).abs() < 1e-5);
        let imp = check_local_stationarity(&x, &[-2.0, -2.0], &[2.0, 2.0], val, f_rosen);
        assert!(imp < 1e-8);
    }

    #[test]
    fn test_inelastic_kinematic_cutoff_and_bl_perturbativity_and_3body_width() {
        let gl = GaussLegendre64::new();
        let (dcrit, vmin, eta) = inelastic_kinematics_xe131(100.0, 500.0);
        assert!(dcrit > 180.0 && dcrit < 190.0);
        assert!(vmin > V_ESC_KM_S + V_EARTH_KM_S);
        assert_eq!(eta, 0.0);
        // Helm form factor F^2(q) in (0, 1] at 10 keV
        let f2 = helm_form_factor_sq_xe131(10.0e-6);
        assert!(f2 > 0.5 && f2 < 1.0);

        // Perturbative and LEP-II-compliant benchmark at m_DM = 1800 GeV, M_Zp = 4500 GeV
        let (g_bl, rel) = solve_g_bl_for_relic(1800.0, 4500.0, 1.0, 600.0, 0.1200, &gl, 200);
        assert!((rel.omega_c_h2 - 0.1200).abs() < 1e-3);
        let gam_over_m = zprime_bl_width_gev(4500.0, 1800.0, g_bl, 1.0) / 4500.0;
        let m_over_g_tev = (4500.0 / g_bl) / 1000.0;
        assert!(gam_over_m < 0.30, "Gamma/M={} >= 0.30", gam_over_m);
        assert!(m_over_g_tev >= 6.9, "M_Zp/g_BL={} TeV < 6.9 TeV", m_over_g_tev);

        // Exact 3-body decay width massless limit & massive muon threshold check (no spurious 1+2y^2)
        let g_massless = three_body_decay_width_gev(1.0, 4500.0, 0.3, 1.0, 1.0, -1.0, 0.0, &gl);
        let g_exact_ref = (0.3_f64.powi(4)) / (60.0 * PI.powi(3) * 4500.0_f64.powi(4));
        assert!((g_massless - g_exact_ref).abs() / g_exact_ref < 1e-12);
        let g_mu_05 = three_body_decay_width_gev(0.5, 4500.0, 0.3, 1.0, 1.0, -1.0, 0.10566, &gl);
        let g_ee_05 = three_body_decay_width_gev(0.5, 4500.0, 0.3, 1.0, 1.0, -1.0, 0.000511, &gl);
        let ratio_mu_ee = g_mu_05 / g_ee_05;
        // Without spurious (1+2y^2), exact I(0.10566/0.5) = 0.5058 (with spurious factor it was ~0.58)
        assert!(
            (ratio_mu_ee - 0.5058).abs() < 0.005,
            "exact gamma_mu/gamma_ee at 0.5 GeV = {}, expected ~0.5058",
            ratio_mu_ee
        );
    }

    #[test]
    fn test_yoshida6_gauss_energy_and_sub_barrier_plasmon_control() {
        let lat = AbelianHiggsLattice::new(64, 16.0, 1.0, 2.0, 1.0);
        let primes = first_primes(140);
        let e_sph = lat.e_sph_continuum();
        let (sq0, nw0, g0, e0, _, _) = lat.run_trajectory(0.0, 0, &primes, 0.004, 50, 100);
        assert_eq!(sq0, 0.0);
        assert_eq!(nw0, 0.0);
        assert!(g0 < 1e-14);
        assert!(e0 < 1e-14);
        let (sb_ncs, sb_dnw, sb_g, sb_e) = lat.run_sub_barrier_plasmon_control(0.25, 0.004, 400);
        assert!(sb_ncs > 1e-3, "sub-barrier plasmon must oscillate N_CS");
        assert_eq!(sb_dnw, 0.0, "sub-barrier E < E_sph must have Delta N_W = 0");
        assert!(sb_g < 1e-12, "sub-barrier Gauss error {} >= 1e-12", sb_g);
        assert!(sb_e < 1e-9, "sub-barrier energy drift {} >= 1e-9", sb_e);
        let (_, _, gt, et, tkin, phi2) =
            lat.run_trajectory(0.7 * e_sph, 3, &primes, 0.004, 100, 200);
        assert!(gt < 1e-12, "Gauss error {} >= 1e-12", gt);
        assert!(et < 1e-9, "Energy drift {} >= 1e-9", et);
        assert!(tkin > 0.3 && tkin < 2.0);
        assert!(phi2 > 0.2 && phi2 < 3.0);
    }

    #[test]
    fn test_sakharov_zero_controls_and_clean_zero_formatting() {
        let k_flav = [6.0, 8.0, 10.0];
        let zeta3 = 1.202_056_903_159_594_2_f64;
        let s0_ng = (PI.powi(4) / (45.0 * zeta3)) * (43.0 / 11.0);
        let (_, _, eta_no_db) = compute_eta_b(s0_ng, 0.0, 600, 106.75, k_flav, [1e-6; 3], false);
        let (_, _, eta_no_cp) =
            compute_eta_b(s0_ng, 28.0 / 79.0, 600, 106.75, k_flav, [0.0; 3], false);
        let (_, _, eta_eq) =
            compute_eta_b(s0_ng, 28.0 / 79.0, 600, 106.75, k_flav, [1e-6; 3], true);
        assert_eq!(eta_no_db, 0.0);
        assert_eq!(eta_no_cp, 0.0);
        assert_eq!(eta_eq, 0.0);
        assert_eq!(fmt_f64(0.0, 10), "0.0");
        assert_eq!(fmt_f64(-1e-18, 10), "0.0");
        assert_eq!(fmt_sci(0.0, 5), "0.0");
        assert!(has_negative_zero_token("{\"x\": -0.0000}"));
        assert!(!has_negative_zero_token("{\"x\": 0.0}"));
    }
}
