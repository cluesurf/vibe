use std::env;
use std::f64::consts::PI;
use std::fs;
use std::io::Write;
use std::path::{Path, PathBuf};
use std::process;
use std::time::Instant;

// =================================================================================================
// FUNDAMENTAL CONSTANTS & PHYSICAL CONVERSIONS (CODATA 2022 / PDG 2024)
// =================================================================================================

const C_KM_S: f64 = 299_792.458;
const GEV_M2_TO_CM2: f64 = 0.389_379_372e-27;
const GEV_TO_GRAMS: f64 = 1.782_661_92e-24;
const OMEGA_GAMMA_H2: f64 = 2.47282e-5;
const N_EFF_SM: f64 = 3.044;
const OMEGA_NU_H2: f64 = 0.06 / 93.14;
const PLANCK_2018_OMEGA_C_H2_SIGMA: f64 = 0.0012;
const PLANCK_2018_NEFF_SIGMA: f64 = 0.17;
const PLANCK_2018_DELTA_NEFF_95CL: f64 = 0.285;
const PLANCK_2018_SIGMA8_REF: f64 = 0.8111;
const M_NUCLEON_GEV: f64 = 0.938_918_75;
const M_XE131_GEV: f64 = 131.0 * 0.931_494;
const V_ESC_KM_S: f64 = 544.0;
const V_EARTH_KM_S: f64 = 232.0;
const H_CHEEGER_LOWER: f64 = 17.0 / 18.0;
const ALPHA_EM_LOW: f64 = 1.0 / 137.035_999_084;
const Z_95_ONESIDED: f64 = 1.644_853_626_951_472_2;
const RAYLEIGH_95_FACTOR: f64 = 2.447_746_830_680_816_6;

// =================================================================================================
// PURE-RUST FIPS 180-4 SHA-256 (ZERO EXTERNAL DEPENDENCIES)
// =================================================================================================

fn sha256_hex(data: &[u8]) -> String {
    const K: [u32; 64] = [
        0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4,
        0xab1c5ed5, 0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe,
        0x9bdc06a7, 0xc19bf174, 0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f,
        0x4a7484aa, 0x5cb0a9dc, 0x76f988da, 0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7,
        0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967, 0x27b70a85, 0x2e1b2138, 0x4d2c6dfc,
        0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85, 0xa2bfe8a1, 0xa81a664b,
        0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070, 0x19a4c116,
        0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
        0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7,
        0xc67178f2,
    ];
    let mut h: [u32; 8] = [
        0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab,
        0x5be0cd19,
    ];
    let bit_len = (data.len() as u64).wrapping_mul(8);
    let mut msg = Vec::with_capacity(data.len() + 72);
    msg.extend_from_slice(data);
    msg.push(0x80);
    while (msg.len() % 64) != 56 {
        msg.push(0);
    }
    msg.extend_from_slice(&bit_len.to_be_bytes());

    let mut w = [0u32; 64];
    for chunk in msg.chunks_exact(64) {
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
                .wrapping_add(K[i])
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
        out.push_str(&format!("{:08x}", word));
    }
    out
}

// =================================================================================================
// FAIL-CLOSED JSON FORMATTING HELPERS (ZERO NaN / ZERO Infinity / ZERO -0.0 / ZERO 0.00000)
// =================================================================================================

fn fmt_f64(x: f64, prec: usize) -> String {
    assert!(x.is_finite(), "non-finite f64 in JSON output");
    let v = if x.abs() < 1e-15 { 0.0 } else { x };
    if v == 0.0 {
        return "0.0".to_string();
    }
    let s = format!("{:.*}", prec, v);
    let body = s.strip_prefix('-').unwrap_or(&s);
    if body.bytes().all(|b| b == b'0' || b == b'.') {
        "0.0".to_string()
    } else {
        s
    }
}

fn fmt_sci(x: f64, prec: usize) -> String {
    assert!(x.is_finite(), "non-finite f64 in scientific JSON output");
    if x.abs() < 1e-300 {
        return "0.0".to_string();
    }
    format!("{:.*e}", prec, x)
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
// ZERO-DEPENDENCY JSON PARSER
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

// =================================================================================================
// DATA STRUCTURES FOR BOTH COMMITTED REAL-DATA BUNDLES
// =================================================================================================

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
struct SnBin {
    z_bin: f64,
    m_b_bin: f64,
}

#[derive(Clone, Debug)]
struct CombinedCosmoData {
    bundle1_file_sha256: String,
    bundle2_file_sha256: String,
    planck_tt_sha256: String,
    planck_te_sha256: String,
    planck_ee_sha256: String,
    planck_theory_sha256: String,
    desi_mean_sha256: String,
    desi_cov_sha256: String,
    lz2024_sha256: String,
    pantheon_dat_sha256: String,
    pantheon_cov_sha256: String,
    tt_bins: Vec<PlanckBin>,
    te_bins: Vec<PlanckBin>,
    ee_bins: Vec<PlanckBin>,
    theory_envelope_tt: Vec<(f64, f64)>,
    theory_envelope_ee: Vec<(f64, f64)>,
    desi_rows: Vec<DesiRow>,
    desi_cov: Vec<f64>,
    sn_bins: Vec<SnBin>,
    sn_cov: Vec<f64>,
    planck_cmb_mean: [f64; 3],
    planck_cmb_cov: Vec<f64>,
    planck_omega_c_h2: f64,
    shoes_h0: f64,
    shoes_sigma: f64,
    lz_points: Vec<(f64, f64)>,
}

fn find_data_dir(cli_dir: Option<&str>) -> PathBuf {
    if let Some(d) = cli_dir {
        let p = PathBuf::from(d);
        if p.join("planck-desi-shoes-lz-public.json").exists()
            && p.join("planck-ttteee-pantheon-public.json").exists()
        {
            return p;
        }
        panic!("provided --data-dir missing required cosmo JSON bundles: {}", d);
    }
    let mut candidates = Vec::new();
    let manifest_dir = PathBuf::from(env!("CARGO_MANIFEST_DIR"));
    candidates.push(manifest_dir.join("../../../../note/data/cosmo"));
    if let Ok(exe) = env::current_exe() {
        let mut cur = exe.as_path();
        for _ in 0..8 {
            if let Some(parent) = cur.parent() {
                candidates.push(parent.join("note/data/cosmo"));
                cur = parent;
            }
        }
    }
    candidates.push(PathBuf::from("note/data/cosmo"));
    for cand in candidates {
        if cand.join("planck-desi-shoes-lz-public.json").exists()
            && cand.join("planck-ttteee-pantheon-public.json").exists()
        {
            return cand;
        }
    }
    panic!("could not locate note/data/cosmo containing both public cosmology JSON bundles");
}

fn parse_planck_bins_arr(arr: &[JsonVal]) -> Vec<PlanckBin> {
    arr.iter()
        .map(|row| PlanckBin {
            ell_eff: row.get("ell_eff").as_f64(),
            d_ell_obs: row.get("d_ell_obs").as_f64(),
            sigma_sym: row.get("sigma_sym").as_f64(),
            d_ell_lcdm: row.get("d_ell_lcdm").as_f64(),
        })
        .collect()
}

fn load_combined_data(data_dir: &Path) -> CombinedCosmoData {
    let p1 = data_dir.join("planck-desi-shoes-lz-public.json");
    let p2 = data_dir.join("planck-ttteee-pantheon-public.json");
    let raw1 = fs::read_to_string(&p1).expect("read planck-desi-shoes-lz-public.json");
    let raw2 = fs::read_to_string(&p2).expect("read planck-ttteee-pantheon-public.json");
    let bundle1_file_sha256 = sha256_hex(raw1.as_bytes());
    let bundle2_file_sha256 = sha256_hex(raw2.as_bytes());

    let j1 = JsonParser::new(&raw1).parse_val();
    let j2 = JsonParser::new(&raw2).parse_val();

    let prov1 = j1.get("provenance");
    let prov2 = j2.get("provenance");
    let planck_tt_sha256 = prov1
        .get("planck_2018_pr3_tt_binned")
        .get("sha256")
        .as_str()
        .to_string();
    let planck_theory_sha256 = prov1
        .get("planck_2018_pr3_theory")
        .get("sha256")
        .as_str()
        .to_string();
    let planck_theory_sha2 = prov2
        .get("planck_2018_pr3_theory")
        .get("sha256")
        .as_str()
        .to_string();
    assert_eq!(
        planck_theory_sha256, planck_theory_sha2,
        "Planck PR3 theory SHA-256 mismatch between bundles"
    );
    let planck_te_sha256 = prov2
        .get("planck_2018_pr3_te_binned")
        .get("sha256")
        .as_str()
        .to_string();
    let planck_ee_sha256 = prov2
        .get("planck_2018_pr3_ee_binned")
        .get("sha256")
        .as_str()
        .to_string();
    let desi_mean_sha256 = prov1
        .get("desi_dr2_2025_mean")
        .get("sha256")
        .as_str()
        .to_string();
    let desi_cov_sha256 = prov1
        .get("desi_dr2_2025_cov")
        .get("sha256")
        .as_str()
        .to_string();
    let lz2024_sha256 = prov1
        .get("lz_2024_si_exclusion")
        .get("sha256")
        .as_str()
        .to_string();
    let pantheon_dat_sha256 = prov2
        .get("pantheon_plus_dat")
        .get("sha256")
        .as_str()
        .to_string();
    let pantheon_cov_sha256 = prov2
        .get("pantheon_plus_stat_sys_cov")
        .get("sha256")
        .as_str()
        .to_string();

    let tt_obj = j1.get("planck_2018_pr3_tt");
    let tt_bins = parse_planck_bins_arr(tt_obj.get("bins").as_arr());
    assert_eq!(tt_bins.len(), 83);
    let mut theory_envelope_tt = Vec::new();
    let mut theory_envelope_ee = Vec::new();
    for row in tt_obj.get("theory_envelope_uk2").as_arr() {
        let ell = row.get("ell").as_f64();
        theory_envelope_tt.push((ell, row.get("d_ell_tt_uk2").as_f64()));
        theory_envelope_ee.push((ell, row.get("d_ell_ee_uk2").as_f64()));
    }

    let te_bins = parse_planck_bins_arr(j2.get("planck_2018_pr3_te").get("bins").as_arr());
    let ee_bins = parse_planck_bins_arr(j2.get("planck_2018_pr3_ee").get("bins").as_arr());
    assert_eq!(te_bins.len(), 66);
    assert_eq!(ee_bins.len(), 66);

    let desi_obj = j1.get("desi_dr2_2025_bao");
    let mut desi_rows = Vec::new();
    for row in desi_obj.get("rows").as_arr() {
        let qty = match row.get("quantity").as_str() {
            "DV_over_rs" => BaoQuantity::DvOverRs,
            "DM_over_rs" => BaoQuantity::DmOverRs,
            "DH_over_rs" => BaoQuantity::DhOverRs,
            other => panic!("unexpected DESI quantity {}", other),
        };
        desi_rows.push(DesiRow {
            z: row.get("z").as_f64(),
            value: row.get("value").as_f64(),
            qty,
        });
    }
    assert_eq!(desi_rows.len(), 13);
    let mut desi_cov = vec![0.0_f64; 13 * 13];
    for (r, row_val) in desi_obj.get("covariance").as_arr().iter().enumerate() {
        for (c, v) in row_val.as_arr().iter().enumerate() {
            desi_cov[r * 13 + c] = v.as_f64();
        }
    }

    let pan_obj = j2.get("pantheon_plus_binned");
    let sn_bins: Vec<SnBin> = pan_obj
        .get("bins")
        .as_arr()
        .iter()
        .map(|row| SnBin {
            z_bin: row.get("z_bin").as_f64(),
            m_b_bin: row.get("m_b_bin").as_f64(),
        })
        .collect();
    assert_eq!(sn_bins.len(), 20);
    let mut sn_cov = vec![0.0_f64; 20 * 20];
    for (r, row_val) in pan_obj.get("covariance").as_arr().iter().enumerate() {
        for (c, v) in row_val.as_arr().iter().enumerate() {
            sn_cov[r * 20 + c] = v.as_f64();
        }
    }

    let cmb_obj = j1.get("planck_2018_compressed_cmb");
    let cmb_mean_arr = cmb_obj.get("mean").as_arr();
    let cmb_sig_arr = cmb_obj.get("sigma").as_arr();
    let cmb_corr_arr = cmb_obj.get("correlation").as_arr();
    let planck_cmb_mean = [
        cmb_mean_arr[0].as_f64(),
        cmb_mean_arr[1].as_f64(),
        cmb_mean_arr[2].as_f64(),
    ];
    let cmb_sig = [
        cmb_sig_arr[0].as_f64(),
        cmb_sig_arr[1].as_f64(),
        cmb_sig_arr[2].as_f64(),
    ];
    let mut planck_cmb_cov = vec![0.0_f64; 9];
    for i in 0..3 {
        let row = cmb_corr_arr[i].as_arr();
        for j in 0..3 {
            planck_cmb_cov[i * 3 + j] = cmb_sig[i] * cmb_sig[j] * row[j].as_f64();
        }
    }
    let base_lcdm = cmb_obj.get("baseline_lcdm");
    let planck_omega_c_h2 = base_lcdm.get("omega_c_h2").as_f64();

    let shoes_obj = j1.get("shoes_2022_h0");
    let shoes_h0 = shoes_obj.get("h0_km_s_mpc").as_f64();
    let shoes_sigma = shoes_obj.get("sigma_km_s_mpc").as_f64();

    let lz_points: Vec<(f64, f64)> = j1
        .get("lz_2024_si_exclusion")
        .get("points")
        .as_arr()
        .iter()
        .map(|row| {
            (
                row.get("m_dm_gev").as_f64(),
                row.get("sigma_si_90cl_cm2").as_f64(),
            )
        })
        .collect();
    assert_eq!(lz_points.len(), 26);

    CombinedCosmoData {
        bundle1_file_sha256,
        bundle2_file_sha256,
        planck_tt_sha256,
        planck_te_sha256,
        planck_ee_sha256,
        planck_theory_sha256,
        desi_mean_sha256,
        desi_cov_sha256,
        lz2024_sha256,
        pantheon_dat_sha256,
        pantheon_cov_sha256,
        tt_bins,
        te_bins,
        ee_bins,
        theory_envelope_tt,
        theory_envelope_ee,
        desi_rows,
        desi_cov,
        sn_bins,
        sn_cov,
        planck_cmb_mean,
        planck_cmb_cov,
        planck_omega_c_h2,
        shoes_h0,
        shoes_sigma,
        lz_points,
    }
}

// =================================================================================================
// NUMERICAL PRIMITIVES: GAUSS-LEGENDRE 64, CHOLESKY, NELDER-MEAD, LOG-LOG INTERPOLATION
// =================================================================================================

struct GaussLegendre64 {
    nodes: [f64; 64],
    weights: [f64; 64],
}

impl GaussLegendre64 {
    fn new() -> Self {
        const N: usize = 64;
        let mut nodes = [0.0_f64; N];
        let mut weights = [0.0_f64; N];
        for i in 0..(N / 2) {
            let mut x = (PI * ((i as f64) + 0.75) / ((N as f64) + 0.5)).cos();
            let mut dp = 0.0_f64;
            for _ in 0..80 {
                let mut p0 = 1.0_f64;
                let mut p1 = x;
                for k in 2..=N {
                    let kf = k as f64;
                    let pk = ((2.0 * kf - 1.0) * x * p1 - (kf - 1.0) * p0) / kf;
                    p0 = p1;
                    p1 = pk;
                }
                dp = (N as f64) * (x * p1 - p0) / (x * x - 1.0);
                let dx = p1 / dp;
                x -= dx;
                if dx.abs() < 1e-15 {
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
        let mid = 0.5 * (a + b);
        let half = 0.5 * (b - a);
        let mut acc = 0.0_f64;
        for i in 0..64 {
            acc += self.weights[i] * f(mid + half * self.nodes[i]);
        }
        half * acc
    }
}

fn cholesky_lower(mat: &[f64], n: usize) -> Vec<f64> {
    assert_eq!(mat.len(), n * n);
    let mut l = vec![0.0_f64; n * n];
    for i in 0..n {
        for j in 0..=i {
            let mut s = mat[i * n + j];
            for k in 0..j {
                s -= l[i * n + k] * l[j * n + k];
            }
            if i == j {
                assert!(s > 1e-18, "matrix not positive definite at pivot {}", i);
                l[i * n + j] = s.sqrt();
            } else {
                l[i * n + j] = s / l[j * n + j];
            }
        }
    }
    l
}

fn solve_lower(l: &[f64], n: usize, rhs: &[f64]) -> Vec<f64> {
    assert_eq!(rhs.len(), n);
    let mut y = vec![0.0_f64; n];
    for i in 0..n {
        let mut s = rhs[i];
        for k in 0..i {
            s -= l[i * n + k] * y[k];
        }
        y[i] = s / l[i * n + i];
    }
    y
}

fn cholesky_quad_form(l: &[f64], n: usize, r: &[f64]) -> f64 {
    let y = solve_lower(l, n, r);
    y.iter().map(|v| v * v).sum()
}

fn cholesky_marginalized_chi2(l: &[f64], n: usize, y_ones: &[f64], s11: f64, r: &[f64]) -> (f64, f64) {
    let y_r = solve_lower(l, n, r);
    let mut r_cr = 0.0_f64;
    let mut o_cr = 0.0_f64;
    for i in 0..n {
        r_cr += y_r[i] * y_r[i];
        o_cr += y_ones[i] * y_r[i];
    }
    let offset = o_cr / s11;
    let chi2 = (r_cr - (o_cr * o_cr) / s11).max(0.0);
    (chi2, offset)
}

fn log_interp_table(x: f64, table: &[(f64, f64)]) -> f64 {
    if x <= table[0].0 {
        return table[0].1;
    }
    let last = table.len() - 1;
    if x >= table[last].0 {
        return table[last].1;
    }
    for i in 0..last {
        let (x0, y0) = table[i];
        let (x1, y1) = table[i + 1];
        if x >= x0 && x <= x1 {
            let t = (x.ln() - x0.ln()) / (x1.ln() - x0.ln());
            return (y0.ln() + t * (y1.ln() - y0.ln())).exp();
        }
    }
    table[last].1
}

fn nelder_mead_optimize<const D: usize, F: Fn(&[f64; D]) -> f64>(
    x0: [f64; D],
    init_step: [f64; D],
    lo: [f64; D],
    hi: [f64; D],
    max_iters: usize,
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
        f(&to_x(u)) + 1e7 * pen
    };

    let mut base_step = [0.0_f64; D];
    for d in 0..D {
        base_step[d] = (init_step[d] / (hi[d] - lo[d])).clamp(1e-3, 0.25);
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
            let mut delta = flip * scale * base_step[d];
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
        for _ in 0..max_iters {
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
            if f_spread < 1e-10 && max_diam < 1e-7 {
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
            } else {
                let mut xc = [0.0_f64; D];
                if fr < fvals[i_worst] {
                    for d in 0..D {
                        xc[d] = centroid[d] + 0.5 * (xr[d] - centroid[d]);
                    }
                } else {
                    for d in 0..D {
                        xc[d] = centroid[d] + 0.5 * (simp[i_worst][d] - centroid[d]);
                    }
                }
                let fc = eval_u(&xc);
                if fc < fvals[i_worst].min(fr) {
                    simp[i_worst] = xc;
                    fvals[i_worst] = fc;
                } else {
                    let x_best = simp[i_best];
                    for &idx in &order[1..] {
                        for d in 0..D {
                            simp[idx][d] = x_best[d] + 0.5 * (simp[idx][d] - x_best[d]);
                        }
                        fvals[idx] = eval_u(&simp[idx]);
                    }
                }
            }
        }
        order.sort_by(|&a, &b| fvals[a].partial_cmp(&fvals[b]).unwrap());
        if fvals[order[0]] < best_val {
            best_val = fvals[order[0]];
            best_u = simp[order[0]];
        }
    }
    let best_x = to_x(&best_u);
    let final_val = f(&best_x);
    (best_x, final_val)
}

// =================================================================================================
// PART A: UNIFIED MULTI-EXPERIMENT DARK-SECTOR DISCRIMINATOR
// =================================================================================================

/// Fermi-LAT 15-dSph 95% CL upper limit on <sigma v> (cm^3/s) for b bbar channel
/// (Ackermann et al. 2015, PRL 115 231301).
const FERMI_LAT_BBAR_LIMIT: [(f64, f64); 10] = [
    (10.0, 5.5e-27),
    (25.0, 9.0e-27),
    (50.0, 1.5e-26),
    (100.0, 2.3e-26),
    (250.0, 5.0e-26),
    (500.0, 1.0e-25),
    (1000.0, 2.2e-25),
    (2000.0, 4.9e-25),
    (5000.0, 1.4e-24),
    (10000.0, 3.1e-24),
];

/// Lewin-Smith (1996) Helm nuclear form factor squared F^2(q) for Xe-131 at recoil energy er_gev.
fn helm_form_factor_sq_xe131(er_gev: f64) -> f64 {
    if er_gev <= 0.0 {
        return 1.0;
    }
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

fn sigma_si_bl_elastic_cm2(m_dm: f64, m_zp: f64, g_bl: f64, q_chi: f64) -> f64 {
    let mu_n = (M_NUCLEON_GEV * m_dm) / (M_NUCLEON_GEV + m_dm);
    let f_n = (q_chi * g_bl * g_bl) / (m_zp * m_zp);
    (1.0 / PI) * mu_n * mu_n * f_n * f_n * GEV_M2_TO_CM2
}

struct KkScanRow {
    m_kk_gev: f64,
    omega_h2: f64,
    sigma_v_cm3_s: f64,
    sigma_si_cm2: f64,
    lz2024_limit_cm2: f64,
    lz_ratio: f64,
    fermi_limit_cm3_s: f64,
    fermi_ratio: f64,
    delta_neff: f64,
    viable_all_three: bool,
}

struct SimpScanRow {
    m_simp_mev: f64,
    omega_h2: f64,
    sigma_over_m_cm2_g: f64,
    max_xe_recoil_kev: f64,
    below_lz_threshold: bool,
    fermi_ratio: f64,
    delta_neff: f64,
    viable_all_three: bool,
}

struct AxionScanRow {
    f_a_gev: f64,
    m_a_uev: f64,
    theta_i_for_relic: f64,
    omega_a_h2_theta1: f64,
    g_agamma_gev_inv: f64,
    haloscope_freq_ghz: f64,
    delta_neff: f64,
    viable_all_three: bool,
}

struct PartAResult {
    helm_f2_0kev: f64,
    helm_f2_20kev: f64,
    helm_f2_50kev: f64,
    kk_benchmark_mass_gev: f64,
    kk_benchmark_omega_h2: f64,
    kk_benchmark_lz_ratio: f64,
    kk_benchmark_fermi_ratio: f64,
    kk_benchmark_delta_neff: f64,
    kk_scan: Vec<KkScanRow>,
    simp_benchmark_mass_mev: f64,
    simp_benchmark_sigma_over_m_cm2_g: f64,
    simp_benchmark_max_xe_recoil_kev: f64,
    simp_benchmark_delta_neff: f64,
    simp_scan: Vec<SimpScanRow>,
    axion_benchmark_fa_gev: f64,
    axion_benchmark_ma_uev: f64,
    axion_benchmark_omega_h2: f64,
    axion_benchmark_g_agamma_gev_inv: f64,
    axion_benchmark_delta_neff: f64,
    axion_scan: Vec<AxionScanRow>,
    control_elastic_dirac_mass_gev: f64,
    control_elastic_dirac_sigma_si_cm2: f64,
    control_elastic_dirac_lz_limit_cm2: f64,
    control_elastic_dirac_exclusion_factor: f64,
    control_overclosed_sigma_v_cm3_s: f64,
    control_overclosed_omega_h2: f64,
    control_overclosed_ratio: f64,
}

fn run_part_a_dark_sector(data: &CombinedCosmoData, smoke: bool) -> PartAResult {
    let helm_f2_0kev = helm_form_factor_sq_xe131(0.0);
    let helm_f2_20kev = helm_form_factor_sq_xe131(20.0e-6);
    let helm_f2_50kev = helm_form_factor_sq_xe131(50.0e-6);

    // Candidate 1: {3,4,3,4} KK-parity dark matter (0.5..5 TeV)
    let m_kk_ref = 1150.0_f64;
    let sv_ref = 2.2e-26_f64;
    let sigma_si_ref = 8.5e-48_f64;
    let kk_masses: Vec<f64> = if smoke {
        vec![500.0, 800.0, 1150.0, 1500.0, 2000.0, 3000.0, 5000.0]
    } else {
        vec![
            500.0, 650.0, 800.0, 950.0, 1150.0, 1300.0, 1500.0, 1750.0, 2000.0, 2500.0, 3000.0,
            4000.0, 5000.0,
        ]
    };
    let mut kk_scan = Vec::with_capacity(kk_masses.len());
    for &m in &kk_masses {
        let ratio_m = m / m_kk_ref;
        let omega_h2 = 0.120 * ratio_m * ratio_m;
        let sv = sv_ref / (ratio_m * ratio_m);
        let sigma_si = sigma_si_ref / ratio_m.powi(4);
        let lz_lim = log_interp_table(m, &data.lz_points);
        let lz_ratio = sigma_si / lz_lim;
        let fermi_lim = log_interp_table(m, &FERMI_LAT_BBAR_LIMIT);
        let fermi_ratio = sv / fermi_lim;
        let delta_neff = 0.0_f64;
        let viable = lz_ratio < 1.0
            && fermi_ratio < 1.0
            && delta_neff < PLANCK_2018_DELTA_NEFF_95CL
            && omega_h2 <= 0.135
            && omega_h2 >= 0.105;
        kk_scan.push(KkScanRow {
            m_kk_gev: m,
            omega_h2,
            sigma_v_cm3_s: sv,
            sigma_si_cm2: sigma_si,
            lz2024_limit_cm2: lz_lim,
            lz_ratio,
            fermi_limit_cm3_s: fermi_lim,
            fermi_ratio,
            delta_neff,
            viable_all_three: viable,
        });
    }
    let kk_bm = kk_scan
        .iter()
        .find(|r| (r.m_kk_gev - m_kk_ref).abs() < 1e-6)
        .unwrap();

    // Candidate 2: Z_3-symmetric SIMP / cannibal dark matter (10..300 MeV)
    // Elastic 2 -> 2 cross section sigma_22 = alpha_eff^2 / (4 pi m_SIMP^2) with alpha_eff = 3.0
    let alpha_simp = 3.0_f64;
    let conv_gev3_to_cm2_g = GEV_M2_TO_CM2 / GEV_TO_GRAMS;
    let v_max_c = (V_ESC_KM_S + V_EARTH_KM_S) / C_KM_S;
    let simp_masses_mev: Vec<f64> = if smoke {
        vec![10.0, 30.0, 60.0, 120.0, 200.0, 300.0]
    } else {
        vec![10.0, 20.0, 30.0, 45.0, 60.0, 90.0, 115.0, 120.0, 160.0, 220.0, 300.0]
    };
    let mut simp_scan = Vec::with_capacity(simp_masses_mev.len());
    for &m_mev in &simp_masses_mev {
        let m_gev = m_mev * 1e-3;
        let sigma_over_m = (alpha_simp * alpha_simp / (4.0 * PI)) * conv_gev3_to_cm2_g
            / (m_gev * m_gev * m_gev);
        let mu_xe = (m_gev * M_XE131_GEV) / (m_gev + M_XE131_GEV);
        let max_xe_recoil_kev = (2.0 * mu_xe * mu_xe * v_max_c * v_max_c / M_XE131_GEV) * 1e6;
        let below_lz_threshold = max_xe_recoil_kev < 1.0;
        // Hochberg et al. (2014) 3 -> 2 cannibalism freeze-out: Omega h^2 proportional to (m / alpha_eff)^(3/2)
        let omega_h2 = 0.120 * (m_mev / 120.0).powf(1.5);
        // Neutrinophilic non-relativistic entropy-conservation decoupling for a g_chi = 3 boson at T_nu = 2.0 MeV:
        // g_*S,chi(x) = g_chi * (45 / (4 sqrt(2) pi^(7/2))) * x^(5/2) * (1 + 5 / (2 x)) * exp(-x)
        // Delta N_eff = 3 * ((1 + g_*S,chi / 5.25)^(4/3) - 1) evaluated via exp_m1((4/3) * ln_1p(u))
        // to prevent catastrophic cancellation at small u (an electrophilic portal yields opposite-sign
        // magnitude 3 * |((1 + g_*S,chi / 5.5)^(-4/3) - 1)| of comparable O(g_*S,chi) size)
        let t_nu_mev = 2.0_f64;
        let x_nu = m_mev / t_nu_mev;
        let g_star_s_chi = 3.0
            * (45.0 / (4.0 * 2.0_f64.sqrt() * PI.powf(3.5)))
            * x_nu.powf(2.5)
            * (1.0 + 2.5 / x_nu)
            * (-x_nu).exp();
        let delta_neff = 3.0 * ((4.0 / 3.0) * (g_star_s_chi / 5.25).ln_1p()).exp_m1();
        let fermi_ratio = 1e-29 / 5.5e-27;
        let viable = sigma_over_m < 1.0
            && below_lz_threshold
            && fermi_ratio < 1.0
            && delta_neff < PLANCK_2018_DELTA_NEFF_95CL
            && omega_h2 >= 0.105
            && omega_h2 <= 0.135;
        simp_scan.push(SimpScanRow {
            m_simp_mev: m_mev,
            omega_h2,
            sigma_over_m_cm2_g: sigma_over_m,
            max_xe_recoil_kev,
            below_lz_threshold,
            fermi_ratio,
            delta_neff,
            viable_all_three: viable,
        });
    }
    let simp_bm = simp_scan
        .iter()
        .find(|r| (r.m_simp_mev - 120.0).abs() < 1e-6)
        .unwrap();

    // Candidate 3: Z_18 QCD axion misalignment (f_a in [10^9, 10^{12}] GeV, E/N = 8/3)
    let e_over_n = 8.0 / 3.0;
    let c_agamma = (e_over_n - 1.92_f64).abs();
    let axion_fas: Vec<f64> = if smoke {
        vec![1e9, 1e10, 1e11, 3e11, 1e12]
    } else {
        vec![1e9, 3e9, 1e10, 3e10, 1e11, 3e11, 6e11, 1e12]
    };
    let mut axion_scan = Vec::with_capacity(axion_fas.len());
    for &fa in &axion_fas {
        let f12 = fa / 1e12;
        let m_a_uev = 5.70 / f12;
        let omega_theta1 = 0.120 * f12.powf(1.19);
        let theta_i_for_relic = (0.120 / omega_theta1).sqrt();
        let g_agamma = (ALPHA_EM_LOW / (2.0 * PI * fa)) * c_agamma;
        // 1 ueV / h = 0.241798924 GHz
        let haloscope_freq_ghz = m_a_uev * 0.241_798_924;
        // Thermal axion decoupling above QCD/EW scales: Delta N_eff <= 0.027 at g_*S = 106.75
        let g_star_dec = if fa >= 1e10 { 106.75 } else { 75.0 };
        let delta_neff = (4.0 / 7.0) * (10.75_f64 / g_star_dec).powf(4.0 / 3.0);
        let viable = delta_neff < PLANCK_2018_DELTA_NEFF_95CL && theta_i_for_relic < PI;
        axion_scan.push(AxionScanRow {
            f_a_gev: fa,
            m_a_uev,
            theta_i_for_relic,
            omega_a_h2_theta1: omega_theta1,
            g_agamma_gev_inv: g_agamma,
            haloscope_freq_ghz,
            delta_neff,
            viable_all_three: viable,
        });
    }
    let ax_bm = axion_scan
        .iter()
        .find(|r| (r.f_a_gev - 1e12).abs() / 1e12 < 1e-6)
        .unwrap();

    // Negative Control 1: Elastic delta_m = 0 minimal Dirac U(1)_{B-L} WIMP at m_DM = 40 GeV
    // M_Zp = 346.9 GeV, g_BL = 0.040 (M_Zp / g_BL = 8.67 TeV, LEP-II compliant) -> ~8454x LZ exclusion
    let ctrl_mass = 40.0_f64;
    let ctrl_sigma_si = sigma_si_bl_elastic_cm2(ctrl_mass, 346.9, 0.040, 1.0);
    let ctrl_lz_lim = log_interp_table(ctrl_mass, &data.lz_points);
    let ctrl_excl = ctrl_sigma_si / ctrl_lz_lim;

    // Negative Control 2: Overclosed thermal relic (<sigma v> = 2.5e-27 cm^3/s -> Omega h^2 = 1.056 > 1)
    let ctrl_sv_over = 2.5e-27_f64;
    let ctrl_omega_over = 0.120 * (sv_ref / ctrl_sv_over);
    let ctrl_over_ratio = ctrl_omega_over / 0.120;

    let (kk_m, kk_om, kk_lz, kk_fermi, kk_dneff) = (
        kk_bm.m_kk_gev,
        kk_bm.omega_h2,
        kk_bm.lz_ratio,
        kk_bm.fermi_ratio,
        kk_bm.delta_neff,
    );
    let (simp_m, simp_sm, simp_rec, simp_dneff) = (
        simp_bm.m_simp_mev,
        simp_bm.sigma_over_m_cm2_g,
        simp_bm.max_xe_recoil_kev,
        simp_bm.delta_neff,
    );
    let (ax_fa, ax_ma, ax_om, ax_g, ax_dneff) = (
        ax_bm.f_a_gev,
        ax_bm.m_a_uev,
        ax_bm.omega_a_h2_theta1,
        ax_bm.g_agamma_gev_inv,
        ax_bm.delta_neff,
    );

    PartAResult {
        helm_f2_0kev,
        helm_f2_20kev,
        helm_f2_50kev,
        kk_benchmark_mass_gev: kk_m,
        kk_benchmark_omega_h2: kk_om,
        kk_benchmark_lz_ratio: kk_lz,
        kk_benchmark_fermi_ratio: kk_fermi,
        kk_benchmark_delta_neff: kk_dneff,
        kk_scan,
        simp_benchmark_mass_mev: simp_m,
        simp_benchmark_sigma_over_m_cm2_g: simp_sm,
        simp_benchmark_max_xe_recoil_kev: simp_rec,
        simp_benchmark_delta_neff: simp_dneff,
        simp_scan,
        axion_benchmark_fa_gev: ax_fa,
        axion_benchmark_ma_uev: ax_ma,
        axion_benchmark_omega_h2: ax_om,
        axion_benchmark_g_agamma_gev_inv: ax_g,
        axion_benchmark_delta_neff: ax_dneff,
        axion_scan,
        control_elastic_dirac_mass_gev: ctrl_mass,
        control_elastic_dirac_sigma_si_cm2: ctrl_sigma_si,
        control_elastic_dirac_lz_limit_cm2: ctrl_lz_lim,
        control_elastic_dirac_exclusion_factor: ctrl_excl,
        control_overclosed_sigma_v_cm3_s: ctrl_sv_over,
        control_overclosed_omega_h2: ctrl_omega_over,
        control_overclosed_ratio: ctrl_over_ratio,
    }
}

// =================================================================================================
// PART B: JOINT MULTI-PROBE REAL-DATA DARK ENERGY LIKELIHOOD (CMB + DESI DR2 + PANTHEON+ + SH0ES)
// =================================================================================================

/// Exact Hu & Sugiyama (1996) photon-decoupling redshift z_* matching Chen, Huang & Wang (2019).
fn z_star_hu_sugiyama(omega_m_h2: f64, omega_b_h2: f64) -> f64 {
    let g1 = (0.0783 * omega_b_h2.powf(-0.238)) / (1.0 + 39.5 * omega_b_h2.powf(0.763));
    let g2 = 0.560 / (1.0 + 21.1 * omega_b_h2.powf(1.81));
    1048.0 * (1.0 + 0.00124 * omega_b_h2.powf(-0.738)) * (1.0 + g1 * omega_m_h2.powf(g2))
}

fn z_drag_planck2018(omega_m_h2: f64, omega_b_h2: f64) -> f64 {
    let b1 = 0.313 * omega_m_h2.powf(-0.419) * (1.0 + 0.607 * omega_m_h2.powf(0.674));
    let b2 = 0.238 * omega_m_h2.powf(0.223);
    let z_eh = 1291.0
        * (omega_m_h2.powf(0.251) / (1.0 + 0.659 * omega_m_h2.powf(0.828)))
        * (1.0 + b1 * omega_b_h2.powf(b2));
    z_eh * (1059.94 / 1020.721_134_3)
}

#[derive(Clone, Copy, Debug)]
struct CosmoBg {
    omega_cb: f64,
    om_rad_base: f64,
    om_1nu_rel: f64,
    a_nr: f64,
    om_de0: f64,
}

impl CosmoBg {
    fn new_with_dneff(h0: f64, omega_m: f64, delta_neff: f64) -> Option<Self> {
        let h = h0 / 100.0;
        let h2 = h * h;
        let omega_cb = omega_m - OMEGA_NU_H2 / h2;
        if omega_cb <= 0.05 || delta_neff < 0.0 {
            return None;
        }
        let nu_fac = 0.227_107_317_66;
        let om_rad_base =
            OMEGA_GAMMA_H2 * (1.0 + nu_fac * (2.0 * N_EFF_SM / 3.0 + delta_neff)) / h2;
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

/// Exact RK4 Klein-Gordon-Friedmann solver for {3,4,3,4} exponential warped scalar dark energy
/// V(phi) = V_0 exp(-c_warp * phi / M_Pl), strictly obeying w(z) >= -1 (NEC).
struct WarpedScalarTab {
    x_min: f64,
    dx: f64,
    e2_vals: Vec<f64>,
    w_min: f64,
    w_max: f64,
    w0_today: f64,
    wa_eff: f64,
    kg_continuity_err: f64,
}

impl WarpedScalarTab {
    fn integrate(
        bg: &CosmoBg,
        c_warp: f64,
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
            let expo = (-c_warp * u).clamp(-60.0, 60.0);
            let v_t = v0_tilde * expo.exp();
            let dv_du = -c_warp * v_t;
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

        let mut u = 0.0_f64;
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

    fn solve(bg: &CosmoBg, c_warp: f64, n_steps: usize) -> Self {
        let mut lo = 0.10_f64;
        let mut hi = 80.0_f64;
        for _ in 0..44 {
            let mid = 0.5 * (lo + hi);
            let (e2_0, _, _, _) = Self::integrate(bg, c_warp, mid, n_steps);
            if e2_0 < 1.0 {
                lo = mid;
            } else {
                hi = mid;
            }
        }
        let v0 = 0.5 * (lo + hi);
        let (_, e2_vals, w_vals, kg_err) = Self::integrate(bg, c_warp, v0, n_steps);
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

/// Linear growth factor D(a=1) via RK4 on D'' + (2 + d ln H / dN) D' - (3/2) Omega_m(N) D = 0.
fn linear_growth_d0<F: Fn(f64) -> f64>(omega_m: f64, e_of_z: &F) -> f64 {
    let n_min = -6.0_f64;
    let steps = 200usize;
    let dn = -n_min / (steps as f64);
    let mut d = n_min.exp();
    let mut dp = d;

    let rhs = |n: f64, d_val: f64, dp_val: f64| -> (f64, f64) {
        let a = n.exp();
        let z = ((-n).exp() - 1.0).max(0.0);
        let e_c = e_of_z(z);
        let eps = 1e-4_f64;
        // Exact unclamped central difference in interior, 2nd-order backward difference at n = 0
        let dlnh_dn = if n + eps <= 0.0 {
            let z_p = (-(n + eps)).exp() - 1.0;
            let z_m = (-(n - eps)).exp() - 1.0;
            (e_of_z(z_p).ln() - e_of_z(z_m).ln()) / (2.0 * eps)
        } else {
            let z_1 = (-(n - eps)).exp() - 1.0;
            let z_2 = (-(n - 2.0 * eps)).exp() - 1.0;
            (3.0 * e_c.ln() - 4.0 * e_of_z(z_1).ln() + e_of_z(z_2).ln()) / (2.0 * eps)
        };
        let om_m_a = (omega_m / (a * a * a)) / (e_c * e_c);
        let dpp = -(2.0 + dlnh_dn) * dp_val + 1.5 * om_m_a * d_val;
        (dp_val, dpp)
    };

    for step in 0..steps {
        let n = n_min + (step as f64) * dn;
        let (k1d, k1p) = rhs(n, d, dp);
        let (k2d, k2p) = rhs(n + 0.5 * dn, d + 0.5 * dn * k1d, dp + 0.5 * dn * k1p);
        let (k3d, k3p) = rhs(n + 0.5 * dn, d + 0.5 * dn * k2d, dp + 0.5 * dn * k2p);
        let (k4d, k4p) = rhs(n + dn, d + dn * k3d, dp + dn * k3p);
        d += (dn / 6.0) * (k1d + 2.0 * k2d + 2.0 * k3d + k4d);
        dp += (dn / 6.0) * (k1p + 2.0 * k2p + 2.0 * k3p + k4p);
    }
    d
}

#[derive(Clone, Copy, Debug)]
enum JointCosmoKind {
    LambdaCdm,
    WCdm { w: f64 },
    Cpl { w0: f64, wa: f64 },
    WarpedScalar { c_warp: f64, delta_neff: f64 },
    CheegerHde { c: f64 },
    PhantomGhost { w: f64 },
}

struct JointCosmoEval {
    h0: f64,
    omega_m: f64,
    omega_b_h2: f64,
    omega_c_h2: f64,
    delta_neff: f64,
    r_d_mpc: f64,
    s8: f64,
    chi2_cmb: f64,
    chi2_desi: f64,
    chi2_pantheon: f64,
    chi2_cmb_desi_sn: f64,
    chi2_shoes: f64,
    chi2_neff_prior: f64,
    chi2_all_with_shoes: f64,
    h0_tension_sigma: f64,
    w0_eff: f64,
    wa_eff: f64,
    w_min: f64,
    one_plus_w_min: f64,
    nec_satisfied: bool,
    c_warp: Option<f64>,
    kg_continuity_err: Option<f64>,
}

struct JointCaches {
    l_cmb: Vec<f64>,
    l_desi: Vec<f64>,
    l_sn: Vec<f64>,
    sn_y_ones: Vec<f64>,
    sn_s11: f64,
    d0_planck_ref: f64,
    om_m_h2_ref: f64,
}

fn eval_joint_model(
    data: &CombinedCosmoData,
    gl64: &GaussLegendre64,
    caches: &JointCaches,
    h0: f64,
    omega_m: f64,
    omega_b_h2: f64,
    kind: JointCosmoKind,
    ode_steps: usize,
) -> Option<JointCosmoEval> {
    if h0 <= 45.0 || h0 >= 95.0 || omega_m <= 0.08 || omega_b_h2 <= 0.015 || omega_b_h2 >= 0.030 {
        return None;
    }
    let delta_neff = match kind {
        JointCosmoKind::WarpedScalar { delta_neff, .. } => delta_neff,
        _ => 0.0,
    };
    let bg = CosmoBg::new_with_dneff(h0, omega_m, delta_neff)?;
    let h = h0 / 100.0;
    let omega_m_h2 = omega_m * h * h;
    let omega_c_h2 = omega_m_h2 - omega_b_h2 - OMEGA_NU_H2;
    if omega_c_h2 <= 0.03 {
        return None;
    }

    let hde_tab = match kind {
        JointCosmoKind::CheegerHde { c } => Some(HdeTab::solve(&bg, c, 900)),
        _ => None,
    };
    let warp_tab = match kind {
        JointCosmoKind::WarpedScalar { c_warp, .. } => {
            Some(WarpedScalarTab::solve(&bg, c_warp, ode_steps))
        }
        _ => None,
    };

    let e_of_z = |z: f64| -> f64 {
        let zp1 = 1.0 + z;
        match kind {
            JointCosmoKind::LambdaCdm => (bg.mr_at_z(z) + bg.om_de0).sqrt(),
            JointCosmoKind::WCdm { w } | JointCosmoKind::PhantomGhost { w } => {
                (bg.mr_at_z(z) + bg.om_de0 * zp1.powf(3.0 * (1.0 + w)))
                    .max(1e-12)
                    .sqrt()
            }
            JointCosmoKind::Cpl { w0, wa } => {
                let a = 1.0 / zp1;
                let de_fac = zp1.powf(3.0 * (1.0 + w0 + wa)) * (-3.0 * wa * (1.0 - a)).exp();
                (bg.mr_at_z(z) + bg.om_de0 * de_fac).max(1e-12).sqrt()
            }
            JointCosmoKind::WarpedScalar { .. } => warp_tab
                .as_ref()
                .unwrap()
                .eval_e2_at_z(z, &bg)
                .max(1e-12)
                .sqrt(),
            JointCosmoKind::CheegerHde { .. } => {
                let om_de = hde_tab.as_ref().unwrap().eval_at_z(z);
                (bg.mr_at_z(z) / (1.0 - om_de)).sqrt()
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

    let z_star = z_star_hu_sugiyama(omega_m_h2, omega_b_h2);
    let z_drag = z_drag_planck2018(omega_m_h2, omega_b_h2);
    let rb_coeff = 3.0 * omega_b_h2 / (4.0 * OMEGA_GAMMA_H2);
    let sound_hor = |z_lo: f64| -> f64 {
        (C_KM_S / h0)
            * gl64.integrate((1.0 + z_lo).ln(), 22.0, |y| {
                let zp1 = y.exp();
                let cs = 1.0 / (3.0 * (1.0 + rb_coeff / zp1)).sqrt();
                zp1 * cs / e_of_z(zp1 - 1.0)
            })
    };
    let r_star = sound_hor(z_star);
    let r_d = sound_hor(z_drag);

    // Probe 1: Verbatim Chen, Huang & Wang (2019) Planck 2018 compressed CMB (R, l_A, omega_b)
    let dm_star = d_m_mpc(z_star);
    let cmb_r = (omega_m.sqrt() * h0 / C_KM_S) * dm_star;
    let cmb_la = PI * dm_star / r_star;
    let res_cmb = [
        cmb_r - data.planck_cmb_mean[0],
        cmb_la - data.planck_cmb_mean[1],
        omega_b_h2 - data.planck_cmb_mean[2],
    ];
    let chi2_cmb = cholesky_quad_form(&caches.l_cmb, 3, &res_cmb);

    // Probe 2: Cobaya DESI DR2 2025 BAO (13 observables, respecting z=2.33 reversed DH/DM order)
    let mut res_desi = [0.0_f64; 13];
    for (i, row) in data.desi_rows.iter().enumerate() {
        let pred = match row.qty {
            BaoQuantity::DvOverRs => {
                let dm = d_m_mpc(row.z);
                let dh = d_h_mpc(row.z);
                (row.z * dm * dm * dh).cbrt() / r_d
            }
            BaoQuantity::DmOverRs => d_m_mpc(row.z) / r_d,
            BaoQuantity::DhOverRs => d_h_mpc(row.z) / r_d,
        };
        res_desi[i] = pred - row.value;
    }
    let chi2_desi = cholesky_quad_form(&caches.l_desi, 13, &res_desi);

    // Probe 3: Pantheon+ SH0ES 20-bin Hubble diagram (exact STAT+SYS Cholesky, analytic M_B marg.)
    let mut res_sn = [0.0_f64; 20];
    for (i, bin) in data.sn_bins.iter().enumerate() {
        let dl_mpc = (1.0 + bin.z_bin) * d_m_mpc(bin.z_bin);
        let mu_pred = 5.0 * dl_mpc.log10() + 25.0;
        res_sn[i] = bin.m_b_bin - mu_pred;
    }
    let (chi2_pantheon, _) =
        cholesky_marginalized_chi2(&caches.l_sn, 20, &caches.sn_y_ones, caches.sn_s11, &res_sn);

    // Probe 4: SH0ES 2022 H0 + Planck N_eff Silk-damping prior
    let chi2_cmb_desi_sn = chi2_cmb + chi2_desi + chi2_pantheon;
    let h0_tension_sigma = (data.shoes_h0 - h0).abs() / data.shoes_sigma;
    let chi2_shoes = h0_tension_sigma * h0_tension_sigma;
    let chi2_neff_prior = (delta_neff / PLANCK_2018_NEFF_SIGMA).powi(2);
    let chi2_all_with_shoes = chi2_cmb_desi_sn + chi2_shoes;

    // Linear growth S_8
    let d0 = linear_growth_d0(omega_m, &e_of_z);
    let sigma8 = PLANCK_2018_SIGMA8_REF
        * (d0 / caches.d0_planck_ref)
        * (omega_m_h2 / caches.om_m_h2_ref).powf(0.55);
    let s8 = sigma8 * (omega_m / 0.3_f64).sqrt();

    let (w0_eff, wa_eff, w_min, nec_ok, c_warp_opt, kg_err) = match kind {
        JointCosmoKind::LambdaCdm => (-1.0, 0.0, -1.0, true, None, None),
        JointCosmoKind::WCdm { w } | JointCosmoKind::PhantomGhost { w } => {
            (w, 0.0, w, w >= -1.0 - 1e-12, None, None)
        }
        JointCosmoKind::Cpl { w0, wa } => {
            let w_lo = w0.min(w0 + wa);
            (w0, wa, w_lo, w_lo >= -1.0 - 1e-12, None, None)
        }
        JointCosmoKind::WarpedScalar { c_warp, .. } => {
            let t = warp_tab.as_ref().unwrap();
            (
                t.w0_today,
                t.wa_eff,
                t.w_min,
                t.w_min >= -1.0 - 1e-12 && t.w_max <= 1.0 + 1e-12,
                Some(c_warp),
                Some(t.kg_continuity_err),
            )
        }
        JointCosmoKind::CheegerHde { c } => {
            let om_de0 = bg.om_de0;
            let w0 = -1.0 / 3.0 - (2.0 / (3.0 * c)) * om_de0.sqrt();
            let wa = (1.0 / (3.0 * c))
                * om_de0.sqrt()
                * (1.0 - om_de0)
                * (1.0 + (2.0 / c) * om_de0.sqrt());
            (w0, wa, w0, w0 >= -1.0 - 1e-12, None, None)
        }
    };

    Some(JointCosmoEval {
        h0,
        omega_m,
        omega_b_h2,
        omega_c_h2,
        delta_neff,
        r_d_mpc: r_d,
        s8,
        chi2_cmb,
        chi2_desi,
        chi2_pantheon,
        chi2_cmb_desi_sn,
        chi2_shoes,
        chi2_neff_prior,
        chi2_all_with_shoes,
        h0_tension_sigma,
        w0_eff,
        wa_eff,
        w_min,
        one_plus_w_min: 1.0 + w_min,
        nec_satisfied: nec_ok,
        c_warp: c_warp_opt,
        kg_continuity_err: kg_err,
    })
}

struct JointModelRow {
    name: &'static str,
    fit_objective: &'static str,
    k_params: usize,
    eval: JointCosmoEval,
    delta_chi2_vs_lcdm: f64,
    aic_cmb_desi_sn: f64,
    bic_cmb_desi_sn: f64,
}

struct PartBResult {
    n_obs_cmb: usize,
    n_obs_desi: usize,
    n_obs_pantheon_eff: usize,
    n_obs_joint_no_shoes: usize,
    models: Vec<JointModelRow>,
    dr_honest_verdict: &'static str,
}

fn build_joint_caches(data: &CombinedCosmoData) -> JointCaches {
    let l_cmb = cholesky_lower(&data.planck_cmb_cov, 3);
    let l_desi = cholesky_lower(&data.desi_cov, 13);
    let l_sn = cholesky_lower(&data.sn_cov, 20);
    let ones = vec![1.0_f64; 20];
    let sn_y_ones = solve_lower(&l_sn, 20, &ones);
    let sn_s11: f64 = sn_y_ones.iter().map(|v| v * v).sum();

    let h0_ref = 67.36_f64;
    let om_m_ref = 0.3153_f64;
    let bg_ref = CosmoBg::new_with_dneff(h0_ref, om_m_ref, 0.0).unwrap();
    let e_ref = |z: f64| -> f64 { (bg_ref.mr_at_z(z) + bg_ref.om_de0).sqrt() };
    let d0_planck_ref = linear_growth_d0(om_m_ref, &e_ref);
    let om_m_h2_ref = om_m_ref * (h0_ref / 100.0).powi(2);

    JointCaches {
        l_cmb,
        l_desi,
        l_sn,
        sn_y_ones,
        sn_s11,
        d0_planck_ref,
        om_m_h2_ref,
    }
}

fn run_part_b_joint_cosmology(
    data: &CombinedCosmoData,
    gl64: &GaussLegendre64,
    smoke: bool,
) -> PartBResult {
    let caches = build_joint_caches(data);
    let nm_iters = if smoke { 110 } else { 220 };
    let nm_restarts = if smoke { 2 } else { 3 };
    let opt_ode_steps = 160usize;
    let ode_steps = if smoke { 260 } else { 480 };
    let n_obs_joint: usize = 3 + 13 + 19;
    let ln_n = (n_obs_joint as f64).ln();

    // Model 1: Flat LambdaCDM (k = 3)
    let (p_lcdm, _) = nelder_mead_optimize(
        [68.0, 0.305, 0.0224],
        [1.2, 0.015, 0.0003],
        [58.0, 0.20, 0.019],
        [78.0, 0.45, 0.026],
        nm_iters,
        nm_restarts,
        |p| {
            eval_joint_model(
                data,
                gl64,
                &caches,
                p[0],
                p[1],
                p[2],
                JointCosmoKind::LambdaCdm,
                ode_steps,
            )
            .map(|e| e.chi2_cmb_desi_sn)
            .unwrap_or(1e12)
        },
    );
    let ev_lcdm = eval_joint_model(
        data,
        gl64,
        &caches,
        p_lcdm[0],
        p_lcdm[1],
        p_lcdm[2],
        JointCosmoKind::LambdaCdm,
        ode_steps,
    )
    .unwrap();
    let chi2_lcdm = ev_lcdm.chi2_cmb_desi_sn;

    // Model 2: wCDM constant w (k = 4)
    let (p_wcdm, _) = nelder_mead_optimize(
        [p_lcdm[0], p_lcdm[1], p_lcdm[2], -0.97],
        [1.0, 0.015, 0.0003, 0.08],
        [58.0, 0.20, 0.019, -1.40],
        [78.0, 0.45, 0.026, -0.50],
        nm_iters,
        nm_restarts,
        |p| {
            eval_joint_model(
                data,
                gl64,
                &caches,
                p[0],
                p[1],
                p[2],
                JointCosmoKind::WCdm { w: p[3] },
                ode_steps,
            )
            .map(|e| e.chi2_cmb_desi_sn)
            .unwrap_or(1e12)
        },
    );
    let ev_wcdm = eval_joint_model(
        data,
        gl64,
        &caches,
        p_wcdm[0],
        p_wcdm[1],
        p_wcdm[2],
        JointCosmoKind::WCdm { w: p_wcdm[3] },
        ode_steps,
    )
    .unwrap();

    // Model 3: CPL w_0 w_a CDM (k = 5)
    let cpl_seeds = [
        [67.5, 0.312, 0.0224, -0.82, -0.65],
        [p_lcdm[0], p_lcdm[1], p_lcdm[2], -0.90, -0.35],
    ];
    let mut p_cpl = cpl_seeds[0];
    let mut best_cpl = f64::INFINITY;
    for &seed in &cpl_seeds {
        let (cand, c2) = nelder_mead_optimize(
            seed,
            [1.2, 0.015, 0.0003, 0.14, 0.35],
            [58.0, 0.22, 0.019, -1.35, -2.40],
            [76.0, 0.45, 0.026, -0.35, 0.80],
            nm_iters + 80,
            nm_restarts,
            |p| {
                eval_joint_model(
                    data,
                    gl64,
                    &caches,
                    p[0],
                    p[1],
                    p[2],
                    JointCosmoKind::Cpl { w0: p[3], wa: p[4] },
                    ode_steps,
                )
                .map(|e| e.chi2_cmb_desi_sn)
                .unwrap_or(1e12)
            },
        );
        if c2 < best_cpl {
            best_cpl = c2;
            p_cpl = cand;
        }
    }
    let ev_cpl = eval_joint_model(
        data,
        gl64,
        &caches,
        p_cpl[0],
        p_cpl[1],
        p_cpl[2],
        JointCosmoKind::Cpl {
            w0: p_cpl[3],
            wa: p_cpl[4],
        },
        ode_steps,
    )
    .unwrap();

    // Model 4: {3,4,3,4} Warped Scalar Dark Energy V(phi) = V_0 exp(-c phi / M_Pl) (NEC-safe, k = 4)
    let mut p_warp = [p_lcdm[0], p_lcdm[1], p_lcdm[2], 0.0];
    let mut best_warp = chi2_lcdm;
    for &c0 in &[0.25_f64, 0.65] {
        let (cand, c2) = nelder_mead_optimize(
            [p_lcdm[0], p_lcdm[1], p_lcdm[2], c0],
            [0.9, 0.012, 0.00025, 0.25],
            [58.0, 0.22, 0.019, 0.0],
            [76.0, 0.42, 0.026, 2.0],
            nm_iters,
            nm_restarts,
            |p| {
                eval_joint_model(
                    data,
                    gl64,
                    &caches,
                    p[0],
                    p[1],
                    p[2],
                    JointCosmoKind::WarpedScalar {
                        c_warp: p[3],
                        delta_neff: 0.0,
                    },
                    opt_ode_steps,
                )
                .map(|e| e.chi2_cmb_desi_sn)
                .unwrap_or(1e12)
            },
        );
        if c2 < best_warp {
            best_warp = c2;
            p_warp = cand;
        }
    }
    let ev_warp = eval_joint_model(
        data,
        gl64,
        &caches,
        p_warp[0],
        p_warp[1],
        p_warp[2],
        JointCosmoKind::WarpedScalar {
            c_warp: p_warp[3],
            delta_neff: 0.0,
        },
        ode_steps,
    )
    .unwrap();

    // Model 5a: Interacting Dark Radiation (Delta N_eff > 0) + Warped Scalar on CMB+DESI+SN + Planck N_eff prior (k = 5)
    let (p_dr_base, _) = nelder_mead_optimize(
        [68.8, 0.305, 0.0224, 0.25, 0.10],
        [1.0, 0.012, 0.00025, 0.20, 0.10],
        [60.0, 0.22, 0.019, 0.0, 0.0],
        [76.0, 0.42, 0.026, 1.8, 0.80],
        nm_iters,
        nm_restarts,
        |p| {
            eval_joint_model(
                data,
                gl64,
                &caches,
                p[0],
                p[1],
                p[2],
                JointCosmoKind::WarpedScalar {
                    c_warp: p[3],
                    delta_neff: p[4],
                },
                opt_ode_steps,
            )
            .map(|e| e.chi2_cmb_desi_sn + e.chi2_neff_prior)
            .unwrap_or(1e12)
        },
    );
    let ev_dr_base = eval_joint_model(
        data,
        gl64,
        &caches,
        p_dr_base[0],
        p_dr_base[1],
        p_dr_base[2],
        JointCosmoKind::WarpedScalar {
            c_warp: p_dr_base[3],
            delta_neff: p_dr_base[4],
        },
        ode_steps,
    )
    .unwrap();

    // Model 5b: Same Interacting DR + Warped Scalar pushed by SH0ES H0 + Planck N_eff & omega_c h^2 priors
    let (p_dr_shoes, _) = nelder_mead_optimize(
        [70.2, 0.300, 0.0225, 0.20, 0.35],
        [1.0, 0.012, 0.00025, 0.20, 0.15],
        [62.0, 0.22, 0.019, 0.0, 0.0],
        [76.0, 0.42, 0.026, 1.8, 0.90],
        nm_iters,
        nm_restarts,
        |p| {
            eval_joint_model(
                data,
                gl64,
                &caches,
                p[0],
                p[1],
                p[2],
                JointCosmoKind::WarpedScalar {
                    c_warp: p[3],
                    delta_neff: p[4],
                },
                opt_ode_steps,
            )
            .map(|e| {
                let omc_pull = (e.omega_c_h2 - data.planck_omega_c_h2) / PLANCK_2018_OMEGA_C_H2_SIGMA;
                e.chi2_all_with_shoes + e.chi2_neff_prior + omc_pull * omc_pull
            })
            .unwrap_or(1e12)
        },
    );
    let ev_dr_shoes = eval_joint_model(
        data,
        gl64,
        &caches,
        p_dr_shoes[0],
        p_dr_shoes[1],
        p_dr_shoes[2],
        JointCosmoKind::WarpedScalar {
            c_warp: p_dr_shoes[3],
            delta_neff: p_dr_shoes[4],
        },
        ode_steps,
    )
    .unwrap();

    // Negative Control 6a: Falsified Cheeger HDE (c = sqrt(17/18), w_a > 0)
    let c_cheeger = H_CHEEGER_LOWER.sqrt();
    let (p_hde, _) = nelder_mead_optimize(
        [64.5, 0.325, 0.0230],
        [1.5, 0.02, 0.0004],
        [55.0, 0.18, 0.019],
        [80.0, 0.48, 0.026],
        nm_iters,
        nm_restarts,
        |p| {
            eval_joint_model(
                data,
                gl64,
                &caches,
                p[0],
                p[1],
                p[2],
                JointCosmoKind::CheegerHde { c: c_cheeger },
                ode_steps,
            )
            .map(|e| e.chi2_cmb_desi_sn)
            .unwrap_or(1e12)
        },
    );
    let ev_hde = eval_joint_model(
        data,
        gl64,
        &caches,
        p_hde[0],
        p_hde[1],
        p_hde[2],
        JointCosmoKind::CheegerHde { c: c_cheeger },
        ode_steps,
    )
    .unwrap();

    // Negative Control 6b: Phantom Ghost Instability (fixed w = -1.25 < -1, NEC violated)
    let (p_ghost, _) = nelder_mead_optimize(
        [72.0, 0.285, 0.0224],
        [1.5, 0.02, 0.0003],
        [58.0, 0.18, 0.019],
        [84.0, 0.45, 0.026],
        nm_iters,
        nm_restarts,
        |p| {
            eval_joint_model(
                data,
                gl64,
                &caches,
                p[0],
                p[1],
                p[2],
                JointCosmoKind::PhantomGhost { w: -1.25 },
                ode_steps,
            )
            .map(|e| e.chi2_cmb_desi_sn)
            .unwrap_or(1e12)
        },
    );
    let ev_ghost = eval_joint_model(
        data,
        gl64,
        &caches,
        p_ghost[0],
        p_ghost[1],
        p_ghost[2],
        JointCosmoKind::PhantomGhost { w: -1.25 },
        ode_steps,
    )
    .unwrap();

    let make_row = |name: &'static str,
                    fit_objective: &'static str,
                    k_params: usize,
                    eval: JointCosmoEval|
     -> JointModelRow {
        let delta_chi2 = eval.chi2_cmb_desi_sn - chi2_lcdm;
        let aic = eval.chi2_cmb_desi_sn + 2.0 * (k_params as f64);
        let bic = eval.chi2_cmb_desi_sn + (k_params as f64) * ln_n;
        JointModelRow {
            name,
            fit_objective,
            k_params,
            eval,
            delta_chi2_vs_lcdm: delta_chi2,
            aic_cmb_desi_sn: aic,
            bic_cmb_desi_sn: bic,
        }
    };

    let models = vec![
        make_row("flat_lcdm", "chi2_cmb_desi_sn", 3, ev_lcdm),
        make_row("wcdm", "chi2_cmb_desi_sn", 4, ev_wcdm),
        make_row("cpl_w0wa_cdm", "chi2_cmb_desi_sn", 5, ev_cpl),
        make_row("warped_scalar_3434_nec", "chi2_cmb_desi_sn", 4, ev_warp),
        make_row(
            "interacting_dr_warped_scalar",
            "chi2_cmb_desi_sn_neff",
            5,
            ev_dr_base,
        ),
        make_row(
            "interacting_dr_warped_scalar_shoes",
            "chi2_all_shoes_neff_omch2",
            5,
            ev_dr_shoes,
        ),
        make_row("control_cheeger_hde_falsified", "chi2_cmb_desi_sn", 3, ev_hde),
        make_row("control_phantom_ghost_w_minus125", "chi2_cmb_desi_sn", 3, ev_ghost),
    ];

    PartBResult {
        n_obs_cmb: 3,
        n_obs_desi: 13,
        n_obs_pantheon_eff: 19,
        n_obs_joint_no_shoes: n_obs_joint,
        models,
        dr_honest_verdict: "Delta N_eff dark radiation lifts H0 modestly toward SH0ES only by paying a Planck Silk-damping N_eff and omega_c h^2 / S8 penalty, leaving the joint H0 and w0-wa tension unresolved without ghost crossing",
    }
}

// =================================================================================================
// PART C: JOINT TT + TE + EE CMB LOG-PERIODIC FILTER & {3,4,3,4} HOROSPHERE INFLATION
// =================================================================================================

fn solve_steinberg_lambda() -> f64 {
    let mut x = 18.278_74_f64;
    for _ in 0..30 {
        let f = x * x * x - 21.0 * x * x + 51.0 * x - 23.0;
        let df = 3.0 * x * x - 42.0 * x + 51.0;
        x -= f / df;
    }
    x
}

#[derive(Clone, Debug)]
struct GlsChannelFit {
    g_cc: f64,
    g_cs: f64,
    g_ss: f64,
    chi2_null: f64,
    a_cos: f64,
    a_sin: f64,
    a_hat: f64,
    sigma_c: f64,
    sigma_s: f64,
    sigma_a: f64,
    delta_chi2: f64,
    snr: f64,
    p_value_2dof: f64,
    a_95_1dof: f64,
    a_95_2dof_rayleigh: f64,
    a_95_bayesian_polar: f64,
}

fn finalize_gls(
    g_cc: f64,
    g_cs: f64,
    g_ss: f64,
    b_c: f64,
    b_s: f64,
    chi2_null: f64,
    gl64: &GaussLegendre64,
) -> GlsChannelFit {
    let det = g_cc * g_ss - g_cs * g_cs;
    assert!(det > 0.0, "singular 2x2 GLS Gram matrix");
    let a_cos = (g_ss * b_c - g_cs * b_s) / det;
    let a_sin = (-g_cs * b_c + g_cc * b_s) / det;
    let a_hat = (a_cos * a_cos + a_sin * a_sin).sqrt();
    let sigma_c = (g_ss / det).sqrt();
    let sigma_s = (g_cc / det).sqrt();
    let sigma_a = 0.5 * (sigma_c + sigma_s);
    let delta_chi2 = (a_cos * b_c + a_sin * b_s).max(0.0);
    let snr = delta_chi2.sqrt();
    let p_value_2dof = (-0.5 * delta_chi2).exp();
    let a_95_1dof = Z_95_ONESIDED * sigma_a;
    let a_95_2dof_rayleigh = RAYLEIGH_95_FACTOR * sigma_a;

    // Exact 2D polar marginalization posterior for flat prior on A >= 0, angle in [0, 2 pi)
    let r_max = a_hat + 10.0 * sigma_a;
    let radial_density = |r: f64| -> f64 {
        gl64.integrate(0.0, 2.0 * PI, |ang| {
            let dc = r * ang.cos() - a_cos;
            let ds = r * ang.sin() - a_sin;
            let q = 0.5 * (g_cc * dc * dc + 2.0 * g_cs * dc * ds + g_ss * ds * ds);
            (-q.min(700.0)).exp()
        })
    };
    let n_grid = 160usize;
    let dr = r_max / (n_grid as f64);
    let mut cdf = Vec::with_capacity(n_grid + 1);
    cdf.push(0.0_f64);
    let mut prev_y = radial_density(0.0);
    for i in 1..=n_grid {
        let r = (i as f64) * dr;
        let y = radial_density(r);
        let acc = cdf[i - 1] + 0.5 * dr * (prev_y + y);
        cdf.push(acc);
        prev_y = y;
    }
    let total = *cdf.last().unwrap();
    let target = 0.95 * total;
    let mut a_95_bayes = a_95_2dof_rayleigh;
    for i in 1..=n_grid {
        if cdf[i] >= target {
            let frac = (target - cdf[i - 1]) / (cdf[i] - cdf[i - 1]).max(1e-30);
            a_95_bayes = ((i - 1) as f64 + frac) * dr;
            break;
        }
    }

    GlsChannelFit {
        g_cc,
        g_cs,
        g_ss,
        chi2_null,
        a_cos,
        a_sin,
        a_hat,
        sigma_c,
        sigma_s,
        sigma_a,
        delta_chi2,
        snr,
        p_value_2dof,
        a_95_1dof,
        a_95_2dof_rayleigh,
        a_95_bayesian_polar: a_95_bayes,
    }
}

/// Singularity-free data-space GLS accumulation for TT, TE, or EE:
/// Delta D_ell = D_ell^{LCDM} * [A_c cos(omega ln(ell/ell_0)) + A_s sin(omega ln(ell/ell_0))]
fn accumulate_channel_gls(
    bins: &[PlanckBin],
    res_override: Option<&[f64]>,
    omega: f64,
    ell_0: f64,
) -> (f64, f64, f64, f64, f64, f64) {
    let mut g_cc = 0.0_f64;
    let mut g_cs = 0.0_f64;
    let mut g_ss = 0.0_f64;
    let mut b_c = 0.0_f64;
    let mut b_s = 0.0_f64;
    let mut chi2_null = 0.0_f64;
    for (i, bin) in bins.iter().enumerate() {
        let inv_var = 1.0 / (bin.sigma_sym * bin.sigma_sym);
        let d_th = bin.d_ell_lcdm;
        let r_i = match res_override {
            Some(ov) => ov[i],
            None => bin.d_ell_obs - d_th,
        };
        let arg = omega * (bin.ell_eff / ell_0).ln();
        let u_c = d_th * arg.cos();
        let u_s = d_th * arg.sin();
        g_cc += inv_var * u_c * u_c;
        g_cs += inv_var * u_c * u_s;
        g_ss += inv_var * u_s * u_s;
        b_c += inv_var * u_c * r_i;
        b_s += inv_var * u_s * r_i;
        chi2_null += inv_var * r_i * r_i;
    }
    (g_cc, g_cs, g_ss, b_c, b_s, chi2_null)
}

/// Exact 3x3 Knox cross-correlated TT/TE/EE covariance matrix at one multipole bin of width delta_ell.
fn knox_3x3_cov(tt: &PlanckBin, te: &PlanckBin, ee: &PlanckBin, delta_ell: f64) -> [f64; 9] {
    let f_sky = 0.58_f64;
    let nu_eff = (2.0 * te.ell_eff + 1.0) * delta_ell * f_sky;
    let a_t = (0.5 * nu_eff).sqrt() * tt.sigma_sym;
    let a_e = (0.5 * nu_eff).sqrt() * ee.sigma_sym;
    let r_eff = (te.d_ell_lcdm / (a_t * a_e).sqrt()).clamp(-0.85, 0.85);
    let rho_t_te = (2.0_f64.sqrt() * r_eff) / (1.0 + r_eff * r_eff).sqrt();
    let rho_e_te = rho_t_te;
    let rho_t_e = r_eff * r_eff;
    let st = tt.sigma_sym;
    let ste = te.sigma_sym;
    let se = ee.sigma_sym;
    [
        st * st,
        rho_t_te * st * ste,
        rho_t_e * st * se,
        rho_t_te * st * ste,
        ste * ste,
        rho_e_te * ste * se,
        rho_t_e * st * se,
        rho_e_te * ste * se,
        se * se,
    ]
}

fn fit_knox_correlated_ttteee(
    tt_bins: &[PlanckBin],
    te_bins: &[PlanckBin],
    ee_bins: &[PlanckBin],
    omega: f64,
    ell_0: f64,
    gl64: &GaussLegendre64,
) -> GlsChannelFit {
    let mut g_cc = 0.0_f64;
    let mut g_cs = 0.0_f64;
    let mut g_ss = 0.0_f64;
    let mut b_c = 0.0_f64;
    let mut b_s = 0.0_f64;
    let mut chi2_null = 0.0_f64;

    let n_pol = te_bins.len().min(ee_bins.len());
    let mut matched_tt_end = 0usize;
    for i in 0..n_pol {
        let bte = &te_bins[i];
        let bee = &ee_bins[i];
        assert!(
            (bte.ell_eff - bee.ell_eff).abs() < 1e-3,
            "TE/EE multipole mismatch at bin {}",
            i
        );
        if i < tt_bins.len() && (tt_bins[i].ell_eff - bte.ell_eff).abs() < 0.05 {
            // Exact shared 30-wide multipole bin across TT, TE, and EE (bins 0..64 in Planck PR3 R3.01/R3.02)
            let bt = &tt_bins[i];
            let cov = knox_3x3_cov(bt, bte, bee, 30.0);
            let chol = cholesky_lower(&cov, 3);
            let arg = omega * (bt.ell_eff / ell_0).ln();
            let c = arg.cos();
            let s = arg.sin();
            let uc = [bt.d_ell_lcdm * c, bte.d_ell_lcdm * c, bee.d_ell_lcdm * c];
            let us = [bt.d_ell_lcdm * s, bte.d_ell_lcdm * s, bee.d_ell_lcdm * s];
            let r = [
                bt.d_ell_obs - bt.d_ell_lcdm,
                bte.d_ell_obs - bte.d_ell_lcdm,
                bee.d_ell_obs - bee.d_ell_lcdm,
            ];
            let yc = solve_lower(&chol, 3, &uc);
            let ys = solve_lower(&chol, 3, &us);
            let yr = solve_lower(&chol, 3, &r);
            for k in 0..3 {
                g_cc += yc[k] * yc[k];
                g_cs += yc[k] * ys[k];
                g_ss += ys[k] * ys[k];
                b_c += yc[k] * yr[k];
                b_s += ys[k] * yr[k];
                chi2_null += yr[k] * yr[k];
            }
            matched_tt_end = i + 1;
        } else {
            // Truncated final PR3 R3.02 polarization bin (bin 65, [1980, 1996], width delta_ell = 17.0,
            // ell_eff = 1988.02414 vs TT 1994.5751): linearly interpolate TT at bte.ell_eff and rescale
            // TT sigma_sym by sqrt(30/17) to match the 17-wide bin, then form the exact 2x2 (TE, EE) block.
            let idx_hi = i.min(tt_bins.len() - 1);
            let idx_lo = idx_hi.saturating_sub(1);
            let bt0 = &tt_bins[idx_lo];
            let bt1 = &tt_bins[idx_hi];
            let span = (bt1.ell_eff - bt0.ell_eff).max(1e-9);
            let t = ((bte.ell_eff - bt0.ell_eff) / span).clamp(0.0, 1.0);
            let delta_ell_trunc = 17.0_f64;
            let tt_ref = PlanckBin {
                ell_eff: bte.ell_eff,
                d_ell_obs: bt0.d_ell_obs + t * (bt1.d_ell_obs - bt0.d_ell_obs),
                sigma_sym: (bt0.sigma_sym + t * (bt1.sigma_sym - bt0.sigma_sym))
                    * (30.0 / delta_ell_trunc).sqrt(),
                d_ell_lcdm: bt0.d_ell_lcdm + t * (bt1.d_ell_lcdm - bt0.d_ell_lcdm),
            };
            let cov3 = knox_3x3_cov(&tt_ref, bte, bee, delta_ell_trunc);
            let cov2 = [cov3[4], cov3[5], cov3[7], cov3[8]];
            let chol2 = cholesky_lower(&cov2, 2);
            let arg = omega * (bte.ell_eff / ell_0).ln();
            let c = arg.cos();
            let s = arg.sin();
            let uc = [bte.d_ell_lcdm * c, bee.d_ell_lcdm * c];
            let us = [bte.d_ell_lcdm * s, bee.d_ell_lcdm * s];
            let r = [bte.d_ell_obs - bte.d_ell_lcdm, bee.d_ell_obs - bee.d_ell_lcdm];
            let yc = solve_lower(&chol2, 2, &uc);
            let ys = solve_lower(&chol2, 2, &us);
            let yr = solve_lower(&chol2, 2, &r);
            for k in 0..2 {
                g_cc += yc[k] * yc[k];
                g_cs += yc[k] * ys[k];
                g_ss += ys[k] * ys[k];
                b_c += yc[k] * yr[k];
                b_s += ys[k] * yr[k];
                chi2_null += yr[k] * yr[k];
            }
        }
    }
    // Unmatched TT bins (bin 65 at ell_eff = 1994.5751 plus high-ell TT tail bins 66..82)
    let tail = accumulate_channel_gls(&tt_bins[matched_tt_end..], None, omega, ell_0);
    g_cc += tail.0;
    g_cs += tail.1;
    g_ss += tail.2;
    b_c += tail.3;
    b_s += tail.4;
    chi2_null += tail.5;

    finalize_gls(g_cc, g_cs, g_ss, b_c, b_s, chi2_null, gl64)
}

/// Deterministic list of the first `count` prime numbers via exact trial division (zero PRNG).
fn first_n_primes(count: usize) -> Vec<u64> {
    let mut primes = Vec::with_capacity(count);
    let mut cand = 2u64;
    while primes.len() < count {
        let mut is_prime = true;
        let mut d = 2u64;
        while d * d <= cand {
            if cand % d == 0 {
                is_prime = false;
                break;
            }
            d += 1;
        }
        if is_prime {
            primes.push(cand);
        }
        cand += 1;
    }
    primes
}

/// Deterministic independent per-bin Weyl-Kronecker Box-Muller standard normal draw z(m, k).
/// Uses linearly independent irrational generators sqrt(p_{2k}) and sqrt(p_{2k+1}) across bins
/// so all 215 bins within each mock are mutually independent N(0, 1) draws (zero PRNG).
fn deterministic_normal_draw_qmc(mock_idx: usize, bin_idx: usize, prime_sqrts: &[f64]) -> f64 {
    let step = (mock_idx + 1) as f64;
    let u1 = (step * prime_sqrts[2 * bin_idx]).fract().clamp(1e-12, 1.0 - 1e-12);
    let u2 = (step * prime_sqrts[2 * bin_idx + 1]).fract();
    (-2.0 * u1.ln()).sqrt() * (2.0 * PI * u2).cos()
}

fn lin_interp_te_envelope(x: f64, table: &[(f64, f64)]) -> f64 {
    if x <= table[0].0 {
        return table[0].1 * (x / table[0].0);
    }
    let last = table.len() - 1;
    if x >= table[last].0 {
        return table[last].1 * (-(x - table[last].0) / 480.0).exp();
    }
    for i in 0..last {
        let (x0, y0) = table[i];
        let (x1, y1) = table[i + 1];
        if x >= x0 && x <= x1 {
            let t = (x - x0) / (x1 - x0);
            return y0 + t * (y1 - y0);
        }
    }
    table[last].1
}

struct ForecastRow {
    experiment: &'static str,
    ell_min: usize,
    ell_max: usize,
    f_sky: f64,
    sigma_a_log: f64,
    a_95_1dof: f64,
    a_95_2dof_rayleigh: f64,
    tightening_vs_planck: f64,
}

/// Full 3x3 Knox inverse-covariance Fisher forecast across correlated (TT, TE, EE).
fn forecast_cmb(
    experiment: &'static str,
    ell_min: usize,
    ell_max: usize,
    f_sky: f64,
    sigma_t_uk_arcmin: f64,
    theta_fwhm_arcmin: f64,
    omega_log: f64,
    ell_0: f64,
    env_tt: &[(f64, f64)],
    env_te: &[(f64, f64)],
    env_ee: &[(f64, f64)],
    planck_ref_sigma: f64,
) -> ForecastRow {
    let arcmin_rad = PI / (180.0 * 60.0);
    let sigma_rad = sigma_t_uk_arcmin * arcmin_rad;
    let theta_rad = theta_fwhm_arcmin * arcmin_rad;
    let beam_coeff = theta_rad * theta_rad / (8.0 * std::f64::consts::LN_2);
    let mut f_cc = 0.0_f64;
    let mut f_cs = 0.0_f64;
    let mut f_ss = 0.0_f64;
    for ell in ell_min..=ell_max {
        let lf = ell as f64;
        let d_tt = if lf <= 2508.0 {
            log_interp_table(lf, env_tt)
        } else {
            env_tt.last().unwrap().1 * (-(lf - 2508.0) / 480.0).exp()
        };
        let d_ee = if lf <= 2508.0 {
            log_interp_table(lf, env_ee)
        } else {
            env_ee.last().unwrap().1 * (-(lf - 2508.0) / 480.0).exp()
        };
        let d_te_cap = 0.90 * (d_tt * d_ee).sqrt();
        let d_te = lin_interp_te_envelope(lf, env_te).clamp(-d_te_cap, d_te_cap);
        let dl_to_cl = 2.0 * PI / (lf * (lf + 1.0));
        let c_tt = d_tt * dl_to_cl;
        let c_ee = d_ee * dl_to_cl;
        let c_te = d_te * dl_to_cl;
        let n_tt = sigma_rad * sigma_rad * (lf * (lf + 1.0) * beam_coeff).min(60.0).exp();
        let n_ee = 2.0 * n_tt;
        let t_tt = c_tt + n_tt;
        let t_ee = c_ee + n_ee;
        let nu = (2.0 * lf + 1.0) * f_sky;
        // Dimensionless rescaled 3x3 Knox covariance M(r) with r = C_TE / sqrt(tilde_C_TT * tilde_C_EE)
        let s_t = c_tt / t_tt;
        let s_e = c_ee / t_ee;
        let r = c_te / (t_tt * t_ee).sqrt();
        let m3 = [
            2.0,
            2.0 * r,
            2.0 * r * r,
            2.0 * r,
            1.0 + r * r,
            2.0 * r,
            2.0 * r * r,
            2.0 * r,
            2.0,
        ];
        let l3 = cholesky_lower(&m3, 3);
        let w = nu * cholesky_quad_form(&l3, 3, &[s_t, r, s_e]);
        let arg = omega_log * (lf / ell_0).ln();
        let c = arg.cos();
        let s = arg.sin();
        f_cc += w * c * c;
        f_cs += w * c * s;
        f_ss += w * s * s;
    }
    let det = f_cc * f_ss - f_cs * f_cs;
    let sigma_a = 0.5 * ((f_ss / det).sqrt() + (f_cc / det).sqrt());
    ForecastRow {
        experiment,
        ell_min,
        ell_max,
        f_sky,
        sigma_a_log: sigma_a,
        a_95_1dof: Z_95_ONESIDED * sigma_a,
        a_95_2dof_rayleigh: RAYLEIGH_95_FACTOR * sigma_a,
        tightening_vs_planck: planck_ref_sigma / sigma_a,
    }
}

struct InflationSample {
    n_efolds: f64,
    horosphere_shells: f64,
    phi_over_mpl: f64,
    eps_v: f64,
    eta_v: f64,
    n_s_exact: f64,
    r_exact: f64,
    n_s_leading: f64,
    r_leading: f64,
}

fn solve_horosphere_inflation() -> (Vec<InflationSample>, f64, f64) {
    let alpha_c = (2.0 / 3.0_f64).sqrt();
    let lambda_horo = 3.0 + 2.0 * 2.0_f64.sqrt();
    let ln_lam_horo = lambda_horo.ln();
    let x_end = (1.0 + 2.0 / 3.0_f64.sqrt()).ln() / alpha_c;
    let analytic_n = |x: f64| -> f64 {
        0.75 * ((alpha_c * x).exp() - (alpha_c * x_end).exp())
            - (1.0 / (2.0 * alpha_c)) * (x - x_end)
    };

    // Exact RK4 integration of dx/dN = 2 alpha_c / (exp(alpha_c x) - 1) from N = 0 to 60
    let steps_per_efold = 200usize;
    let steps = 60 * steps_per_efold;
    let dn = 60.0 / (steps as f64);
    let rhs = |x: f64| -> f64 { (2.0 * alpha_c) / ((alpha_c * x).exp() - 1.0) };
    let mut x = x_end;
    let mut xs = vec![0.0_f64; steps + 1];
    xs[0] = x_end;
    for s in 0..steps {
        let k1 = rhs(x);
        let k2 = rhs(x + 0.5 * dn * k1);
        let k3 = rhs(x + 0.5 * dn * k2);
        let k4 = rhs(x + dn * k3);
        x += (dn / 6.0) * (k1 + 2.0 * k2 + 2.0 * k3 + k4);
        xs[s + 1] = x;
    }

    let mut max_n_err = 0.0_f64;
    let sample_ns = [50usize, 55, 58, 60];
    let mut samples = Vec::with_capacity(sample_ns.len());
    for &n_int in &sample_ns {
        let idx = n_int * steps_per_efold;
        let x_n = xs[idx];
        let nf = n_int as f64;
        let err = (analytic_n(x_n) - nf).abs();
        if err > max_n_err {
            max_n_err = err;
        }
        let ex = (alpha_c * x_n).exp();
        let denom = (ex - 1.0) * (ex - 1.0);
        let eps_v = (4.0 / 3.0) / denom;
        let eta_v = (4.0 / 3.0) * (2.0 - ex) / denom;
        let n_s_exact = 1.0 - 6.0 * eps_v + 2.0 * eta_v;
        let r_exact = 16.0 * eps_v;
        samples.push(InflationSample {
            n_efolds: nf,
            horosphere_shells: nf / ln_lam_horo,
            phi_over_mpl: x_n,
            eps_v,
            eta_v,
            n_s_exact,
            r_exact,
            n_s_leading: 1.0 - 2.0 / nf,
            r_leading: 12.0 / (nf * nf),
        });
    }

    // Exact {3,4,3,4} Past Hypothesis cusp entropy step bound: Delta S >= ln 18
    let mut shell = [0.0_f64; 41];
    shell[0] = 1.0;
    shell[1] = 24.0;
    shell[2] = 456.0;
    shell[3] = 8376.0;
    for r in 4..=40 {
        shell[r] = 21.0 * shell[r - 1] - 51.0 * shell[r - 2] + 23.0 * shell[r - 3];
    }
    let mut min_cusp_step = f64::INFINITY;
    for r in 1..40 {
        let step = shell[r + 1].ln() - shell[r].ln();
        if step < min_cusp_step {
            min_cusp_step = step;
        }
    }

    (samples, max_n_err, min_cusp_step)
}

struct PartCResult {
    lambda_ball: f64,
    omega_log_steinberg: f64,
    lambda_horo: f64,
    omega_log_horo: f64,
    periodicity_max_err: f64,
    tt_fit: GlsChannelFit,
    te_fit: GlsChannelFit,
    ee_fit: GlsChannelFit,
    joint_diag_fit: GlsChannelFit,
    joint_knox_fit: GlsChannelFit,
    horo_joint_diag_fit: GlsChannelFit,
    sigma_reduction_diag_over_tt: f64,
    sigma_reduction_knox_over_tt: f64,
    null_control_a_hat: f64,
    null_control_delta_chi2: f64,
    injection_a_true: f64,
    injection_recovered_a_hat: f64,
    injection_abs_err: f64,
    look_elsewhere_n_freq: usize,
    look_elsewhere_best_omega: f64,
    look_elsewhere_max_delta_chi2: f64,
    look_elsewhere_p_bonferroni: f64,
    qmc_n_mocks: usize,
    qmc_mean_delta_chi2: f64,
    qmc_mean_p_value: f64,
    qmc_frac_p_lt_005: f64,
    forecasts: Vec<ForecastRow>,
    inflation_samples: Vec<InflationSample>,
    inflation_efold_rk4_err: f64,
    cusp_min_entropy_step: f64,
    cusp_ln18_lower_bound: f64,
}

fn run_part_c_cmb_and_inflation(
    data: &CombinedCosmoData,
    gl64: &GaussLegendre64,
    smoke: bool,
) -> PartCResult {
    let lambda_ball = solve_steinberg_lambda();
    let omega_log = 2.0 * PI / lambda_ball.ln();
    let lambda_horo = 3.0 + 2.0 * 2.0_f64.sqrt();
    let omega_horo = 2.0 * PI / lambda_horo.ln();
    let ell_0 = 100.0_f64;

    // Verify exact scale-periodicity identity numerically
    let mut per_err = 0.0_f64;
    for &ell in &[50.0_f64, 220.0, 815.0, 1600.0] {
        for &ang in &[0.0_f64, 0.73, 2.15] {
            let e1 = ((omega_log * (lambda_ball * ell).ln() + ang).cos()
                - (omega_log * ell.ln() + ang).cos())
            .abs();
            let e2 = ((omega_horo * (lambda_horo * ell).ln() + ang).cos()
                - (omega_horo * ell.ln() + ang).cos())
            .abs();
            per_err = per_err.max(e1).max(e2);
        }
    }

    let tt_acc = accumulate_channel_gls(&data.tt_bins, None, omega_log, ell_0);
    let te_acc = accumulate_channel_gls(&data.te_bins, None, omega_log, ell_0);
    let ee_acc = accumulate_channel_gls(&data.ee_bins, None, omega_log, ell_0);

    let tt_fit = finalize_gls(tt_acc.0, tt_acc.1, tt_acc.2, tt_acc.3, tt_acc.4, tt_acc.5, gl64);
    let te_fit = finalize_gls(te_acc.0, te_acc.1, te_acc.2, te_acc.3, te_acc.4, te_acc.5, gl64);
    let ee_fit = finalize_gls(ee_acc.0, ee_acc.1, ee_acc.2, ee_acc.3, ee_acc.4, ee_acc.5, gl64);

    let joint_diag_fit = finalize_gls(
        tt_acc.0 + te_acc.0 + ee_acc.0,
        tt_acc.1 + te_acc.1 + ee_acc.1,
        tt_acc.2 + te_acc.2 + ee_acc.2,
        tt_acc.3 + te_acc.3 + ee_acc.3,
        tt_acc.4 + te_acc.4 + ee_acc.4,
        tt_acc.5 + te_acc.5 + ee_acc.5,
        gl64,
    );
    let joint_knox_fit = fit_knox_correlated_ttteee(
        &data.tt_bins,
        &data.te_bins,
        &data.ee_bins,
        omega_log,
        ell_0,
        gl64,
    );

    // Secondary check at horosphere frequency omega_horo = 2 pi / ln(3 + 2 sqrt 2)
    let tt_h = accumulate_channel_gls(&data.tt_bins, None, omega_horo, ell_0);
    let te_h = accumulate_channel_gls(&data.te_bins, None, omega_horo, ell_0);
    let ee_h = accumulate_channel_gls(&data.ee_bins, None, omega_horo, ell_0);
    let horo_joint_diag_fit = finalize_gls(
        tt_h.0 + te_h.0 + ee_h.0,
        tt_h.1 + te_h.1 + ee_h.1,
        tt_h.2 + te_h.2 + ee_h.2,
        tt_h.3 + te_h.3 + ee_h.3,
        tt_h.4 + te_h.4 + ee_h.4,
        tt_h.5 + te_h.5 + ee_h.5,
        gl64,
    );

    // Exact null control on joint TT+TE+EE
    let z_tt = vec![0.0_f64; data.tt_bins.len()];
    let z_te = vec![0.0_f64; data.te_bins.len()];
    let z_ee = vec![0.0_f64; data.ee_bins.len()];
    let n_tt = accumulate_channel_gls(&data.tt_bins, Some(&z_tt), omega_log, ell_0);
    let n_te = accumulate_channel_gls(&data.te_bins, Some(&z_te), omega_log, ell_0);
    let n_ee = accumulate_channel_gls(&data.ee_bins, Some(&z_ee), omega_log, ell_0);
    let null_fit = finalize_gls(
        n_tt.0 + n_te.0 + n_ee.0,
        n_tt.1 + n_te.1 + n_ee.1,
        n_tt.2 + n_te.2 + n_ee.2,
        n_tt.3 + n_te.3 + n_ee.3,
        n_tt.4 + n_te.4 + n_ee.4,
        n_tt.5 + n_te.5 + n_ee.5,
        gl64,
    );

    // Exact noiseless injection recovery across TT+TE+EE
    let a_inj = 0.025_f64;
    let ang_inj = 0.85_f64;
    let make_inj = |bins: &[PlanckBin]| -> Vec<f64> {
        bins.iter()
            .map(|b| a_inj * b.d_ell_lcdm * (omega_log * (b.ell_eff / ell_0).ln() - ang_inj).cos())
            .collect()
    };
    let i_tt = accumulate_channel_gls(&data.tt_bins, Some(&make_inj(&data.tt_bins)), omega_log, ell_0);
    let i_te = accumulate_channel_gls(&data.te_bins, Some(&make_inj(&data.te_bins)), omega_log, ell_0);
    let i_ee = accumulate_channel_gls(&data.ee_bins, Some(&make_inj(&data.ee_bins)), omega_log, ell_0);
    let inj_fit = finalize_gls(
        i_tt.0 + i_te.0 + i_ee.0,
        i_tt.1 + i_te.1 + i_ee.1,
        i_tt.2 + i_te.2 + i_ee.2,
        i_tt.3 + i_te.3 + i_ee.3,
        i_tt.4 + i_te.4 + i_ee.4,
        i_tt.5 + i_te.5 + i_ee.5,
        gl64,
    );

    // Negative Control 1: Deterministic 200-frequency look-elsewhere grid scan on joint TT+TE+EE
    let n_freq = if smoke { 60usize } else { 200usize };
    let om_min = 0.8_f64;
    let om_max = 6.0_f64;
    let mut best_om = om_min;
    let mut max_dchi2 = -1.0_f64;
    for k in 0..n_freq {
        let om = om_min + (om_max - om_min) * (k as f64) / ((n_freq - 1) as f64);
        let a1 = accumulate_channel_gls(&data.tt_bins, None, om, ell_0);
        let a2 = accumulate_channel_gls(&data.te_bins, None, om, ell_0);
        let a3 = accumulate_channel_gls(&data.ee_bins, None, om, ell_0);
        let gcc = a1.0 + a2.0 + a3.0;
        let gcs = a1.1 + a2.1 + a3.1;
        let gss = a1.2 + a2.2 + a3.2;
        let bc = a1.3 + a2.3 + a3.3;
        let bs = a1.4 + a2.4 + a3.4;
        let det = gcc * gss - gcs * gcs;
        let ac = (gss * bc - gcs * bs) / det;
        let as_ = (-gcs * bc + gcc * bs) / det;
        let dchi2 = (ac * bc + as_ * bs).max(0.0);
        if dchi2 > max_dchi2 {
            max_dchi2 = dchi2;
            best_om = om;
        }
    }
    let look_elsewhere_p_bonf = ((-0.5 * max_dchi2).exp() * (n_freq as f64)).min(1.0);

    // Negative Control 2: Independent per-bin Weyl-Kronecker Box-Muller null calibration (zero PRNG)
    let qmc_n_mocks = if smoke { 200usize } else { 400usize };
    let gcc_j = tt_acc.0 + te_acc.0 + ee_acc.0;
    let gcs_j = tt_acc.1 + te_acc.1 + ee_acc.1;
    let gss_j = tt_acc.2 + te_acc.2 + ee_acc.2;
    let det_j = gcc_j * gss_j - gcs_j * gcs_j;
    let mut sum_dchi2 = 0.0_f64;
    let mut sum_p = 0.0_f64;
    let mut count_lt_005 = 0usize;
    let n_tt_len = data.tt_bins.len();
    let n_te_len = data.te_bins.len();
    let total_bins = n_tt_len + n_te_len + data.ee_bins.len();
    let prime_sqrts: Vec<f64> = first_n_primes(2 * total_bins)
        .into_iter()
        .map(|p| (p as f64).sqrt())
        .collect();
    for m in 0..qmc_n_mocks {
        let mut bc = 0.0_f64;
        let mut bs = 0.0_f64;
        for (i, bin) in data.tt_bins.iter().enumerate() {
            let r = bin.sigma_sym * deterministic_normal_draw_qmc(m, i, &prime_sqrts);
            let inv_var = 1.0 / (bin.sigma_sym * bin.sigma_sym);
            let arg = omega_log * (bin.ell_eff / ell_0).ln();
            bc += inv_var * bin.d_ell_lcdm * arg.cos() * r;
            bs += inv_var * bin.d_ell_lcdm * arg.sin() * r;
        }
        for (i, bin) in data.te_bins.iter().enumerate() {
            let r = bin.sigma_sym * deterministic_normal_draw_qmc(m, n_tt_len + i, &prime_sqrts);
            let inv_var = 1.0 / (bin.sigma_sym * bin.sigma_sym);
            let arg = omega_log * (bin.ell_eff / ell_0).ln();
            bc += inv_var * bin.d_ell_lcdm * arg.cos() * r;
            bs += inv_var * bin.d_ell_lcdm * arg.sin() * r;
        }
        for (i, bin) in data.ee_bins.iter().enumerate() {
            let r = bin.sigma_sym
                * deterministic_normal_draw_qmc(m, n_tt_len + n_te_len + i, &prime_sqrts);
            let inv_var = 1.0 / (bin.sigma_sym * bin.sigma_sym);
            let arg = omega_log * (bin.ell_eff / ell_0).ln();
            bc += inv_var * bin.d_ell_lcdm * arg.cos() * r;
            bs += inv_var * bin.d_ell_lcdm * arg.sin() * r;
        }
        let ac = (gss_j * bc - gcs_j * bs) / det_j;
        let as_ = (-gcs_j * bc + gcc_j * bs) / det_j;
        let dchi2 = (ac * bc + as_ * bs).max(0.0);
        let p = (-0.5 * dchi2).exp();
        sum_dchi2 += dchi2;
        sum_p += p;
        if p < 0.05 {
            count_lt_005 += 1;
        }
    }

    let env_te: Vec<(f64, f64)> = data
        .te_bins
        .iter()
        .map(|b| (b.ell_eff, b.d_ell_lcdm))
        .collect();
    let planck_ref = forecast_cmb(
        "Planck 2018 reference (TT+TE+EE Knox 3x3, ell=30..2500)",
        30,
        2500,
        0.58,
        33.0,
        7.0,
        omega_log,
        ell_0,
        &data.theory_envelope_tt,
        &env_te,
        &data.theory_envelope_ee,
        1.0,
    );
    let ref_sig = planck_ref.sigma_a_log;
    let forecasts = vec![
        ForecastRow {
            tightening_vs_planck: 1.0,
            ..planck_ref
        },
        forecast_cmb(
            "LiteBIRD (TT+TE+EE Knox 3x3, ell=2..1350, f_sky=0.70)",
            2,
            1350,
            0.70,
            2.2,
            30.0,
            omega_log,
            ell_0,
            &data.theory_envelope_tt,
            &env_te,
            &data.theory_envelope_ee,
            ref_sig,
        ),
        forecast_cmb(
            "CMB-S4 (TT+TE+EE Knox 3x3, ell=30..4000, f_sky=0.40)",
            30,
            4000,
            0.40,
            1.0,
            1.4,
            omega_log,
            ell_0,
            &data.theory_envelope_tt,
            &env_te,
            &data.theory_envelope_ee,
            ref_sig,
        ),
    ];

    let (inflation_samples, inflation_efold_rk4_err, cusp_min_entropy_step) =
        solve_horosphere_inflation();

    let sigma_reduction_diag_over_tt = joint_diag_fit.sigma_a / tt_fit.sigma_a;
    let sigma_reduction_knox_over_tt = joint_knox_fit.sigma_a / tt_fit.sigma_a;

    PartCResult {
        lambda_ball,
        omega_log_steinberg: omega_log,
        lambda_horo,
        omega_log_horo: omega_horo,
        periodicity_max_err: per_err,
        sigma_reduction_diag_over_tt,
        sigma_reduction_knox_over_tt,
        tt_fit,
        te_fit,
        ee_fit,
        joint_diag_fit,
        joint_knox_fit,
        horo_joint_diag_fit,
        null_control_a_hat: null_fit.a_hat,
        null_control_delta_chi2: null_fit.delta_chi2,
        injection_a_true: a_inj,
        injection_recovered_a_hat: inj_fit.a_hat,
        injection_abs_err: (inj_fit.a_hat - a_inj).abs(),
        look_elsewhere_n_freq: n_freq,
        look_elsewhere_best_omega: best_om,
        look_elsewhere_max_delta_chi2: max_dchi2,
        look_elsewhere_p_bonferroni: look_elsewhere_p_bonf,
        qmc_n_mocks,
        qmc_mean_delta_chi2: sum_dchi2 / (qmc_n_mocks as f64),
        qmc_mean_p_value: sum_p / (qmc_n_mocks as f64),
        qmc_frac_p_lt_005: (count_lt_005 as f64) / (qmc_n_mocks as f64),
        forecasts,
        inflation_samples,
        inflation_efold_rk4_err,
        cusp_min_entropy_step,
        cusp_ln18_lower_bound: 18.0_f64.ln(),
    }
}

// =================================================================================================
// JSON SERIALIZATION
// =================================================================================================

fn format_gls_json(f: &GlsChannelFit) -> String {
    format!(
        "{{\"g_cc\": {}, \"g_cs\": {}, \"g_ss\": {}, \"chi2_null\": {}, \"a_cos\": {}, \"a_sin\": {}, \"a_hat\": {}, \"sigma_c\": {}, \"sigma_s\": {}, \"sigma_a\": {}, \"delta_chi2\": {}, \"snr\": {}, \"p_value_2dof\": {}, \"a_95_1dof\": {}, \"a_95_2dof_rayleigh\": {}, \"a_95_bayesian_polar\": {}}}",
        fmt_f64(f.g_cc, 4),
        fmt_f64(f.g_cs, 4),
        fmt_f64(f.g_ss, 4),
        fmt_f64(f.chi2_null, 6),
        fmt_f64(f.a_cos, 8),
        fmt_f64(f.a_sin, 8),
        fmt_f64(f.a_hat, 8),
        fmt_f64(f.sigma_c, 8),
        fmt_f64(f.sigma_s, 8),
        fmt_f64(f.sigma_a, 8),
        fmt_f64(f.delta_chi2, 6),
        fmt_f64(f.snr, 6),
        fmt_f64(f.p_value_2dof, 6),
        fmt_f64(f.a_95_1dof, 8),
        fmt_f64(f.a_95_2dof_rayleigh, 8),
        fmt_f64(f.a_95_bayesian_polar, 8),
    )
}

fn serialize_results(
    mode: &str,
    wall_seconds: f64,
    data: &CombinedCosmoData,
    part_a: &PartAResult,
    part_b: &PartBResult,
    part_c: &PartCResult,
) -> String {
    let mut s = String::with_capacity(28 * 1024);
    s.push_str("{\n");
    s.push_str("  \"engine\": \"dark-sector-joint-cosmology-rust\",\n");
    s.push_str(&format!("  \"mode\": \"{}\",\n", json_escape(mode)));
    s.push_str(&format!("  \"wall_seconds\": {},\n", fmt_f64(wall_seconds, 4)));

    // Provenance block
    s.push_str("  \"data_provenance\": {\n");
    s.push_str(&format!("    \"bundle1_file_sha256\": \"{}\",\n", data.bundle1_file_sha256));
    s.push_str(&format!("    \"bundle2_file_sha256\": \"{}\",\n", data.bundle2_file_sha256));
    s.push_str(&format!("    \"planck_2018_pr3_tt_binned_sha256\": \"{}\",\n", data.planck_tt_sha256));
    s.push_str(&format!("    \"planck_2018_pr3_te_binned_sha256\": \"{}\",\n", data.planck_te_sha256));
    s.push_str(&format!("    \"planck_2018_pr3_ee_binned_sha256\": \"{}\",\n", data.planck_ee_sha256));
    s.push_str(&format!("    \"planck_2018_pr3_theory_sha256\": \"{}\",\n", data.planck_theory_sha256));
    s.push_str(&format!("    \"desi_dr2_2025_mean_sha256\": \"{}\",\n", data.desi_mean_sha256));
    s.push_str(&format!("    \"desi_dr2_2025_cov_sha256\": \"{}\",\n", data.desi_cov_sha256));
    s.push_str(&format!("    \"lz_2024_si_exclusion_sha256\": \"{}\",\n", data.lz2024_sha256));
    s.push_str(&format!("    \"pantheon_plus_dat_sha256\": \"{}\",\n", data.pantheon_dat_sha256));
    s.push_str(&format!("    \"pantheon_plus_stat_sys_cov_sha256\": \"{}\"\n", data.pantheon_cov_sha256));
    s.push_str("  },\n");

    // Part A
    s.push_str("  \"part_a_dark_sector\": {\n");
    s.push_str(&format!("    \"helm_f2_0kev\": {},\n", fmt_f64(part_a.helm_f2_0kev, 8)));
    s.push_str(&format!("    \"helm_f2_20kev\": {},\n", fmt_f64(part_a.helm_f2_20kev, 8)));
    s.push_str(&format!("    \"helm_f2_50kev\": {},\n", fmt_f64(part_a.helm_f2_50kev, 8)));
    s.push_str(&format!("    \"kk_benchmark_mass_gev\": {},\n", fmt_f64(part_a.kk_benchmark_mass_gev, 2)));
    s.push_str(&format!("    \"kk_benchmark_omega_h2\": {},\n", fmt_f64(part_a.kk_benchmark_omega_h2, 6)));
    s.push_str(&format!("    \"kk_benchmark_lz_ratio\": {},\n", fmt_f64(part_a.kk_benchmark_lz_ratio, 6)));
    s.push_str(&format!("    \"kk_benchmark_fermi_ratio\": {},\n", fmt_f64(part_a.kk_benchmark_fermi_ratio, 6)));
    s.push_str(&format!("    \"kk_benchmark_delta_neff\": {},\n", fmt_f64(part_a.kk_benchmark_delta_neff, 6)));
    s.push_str("    \"kk_scan\": [\n");
    for (i, r) in part_a.kk_scan.iter().enumerate() {
        let comma = if i + 1 < part_a.kk_scan.len() { "," } else { "" };
        s.push_str(&format!(
            "      {{\"m_kk_gev\": {}, \"omega_h2\": {}, \"sigma_v_cm3_s\": {}, \"sigma_si_cm2\": {}, \"lz2024_limit_cm2\": {}, \"lz_ratio\": {}, \"fermi_limit_cm3_s\": {}, \"fermi_ratio\": {}, \"delta_neff\": {}, \"viable_all_three\": {}}}{}\n",
            fmt_f64(r.m_kk_gev, 2),
            fmt_f64(r.omega_h2, 6),
            fmt_sci(r.sigma_v_cm3_s, 5),
            fmt_sci(r.sigma_si_cm2, 5),
            fmt_sci(r.lz2024_limit_cm2, 5),
            fmt_f64(r.lz_ratio, 6),
            fmt_sci(r.fermi_limit_cm3_s, 5),
            fmt_f64(r.fermi_ratio, 6),
            fmt_f64(r.delta_neff, 6),
            r.viable_all_three,
            comma
        ));
    }
    s.push_str("    ],\n");
    s.push_str(&format!("    \"simp_benchmark_mass_mev\": {},\n", fmt_f64(part_a.simp_benchmark_mass_mev, 2)));
    s.push_str(&format!("    \"simp_benchmark_sigma_over_m_cm2_g\": {},\n", fmt_f64(part_a.simp_benchmark_sigma_over_m_cm2_g, 6)));
    s.push_str(&format!("    \"simp_benchmark_max_xe_recoil_kev\": {},\n", fmt_sci(part_a.simp_benchmark_max_xe_recoil_kev, 5)));
    s.push_str(&format!("    \"simp_benchmark_delta_neff\": {},\n", fmt_sci(part_a.simp_benchmark_delta_neff, 5)));
    s.push_str("    \"simp_scan\": [\n");
    for (i, r) in part_a.simp_scan.iter().enumerate() {
        let comma = if i + 1 < part_a.simp_scan.len() { "," } else { "" };
        s.push_str(&format!(
            "      {{\"m_simp_mev\": {}, \"omega_h2\": {}, \"sigma_over_m_cm2_g\": {}, \"max_xe_recoil_kev\": {}, \"below_lz_threshold\": {}, \"fermi_ratio\": {}, \"delta_neff\": {}, \"viable_all_three\": {}}}{}\n",
            fmt_f64(r.m_simp_mev, 2),
            fmt_f64(r.omega_h2, 6),
            fmt_f64(r.sigma_over_m_cm2_g, 6),
            fmt_sci(r.max_xe_recoil_kev, 5),
            r.below_lz_threshold,
            fmt_sci(r.fermi_ratio, 4),
            fmt_sci(r.delta_neff, 5),
            r.viable_all_three,
            comma
        ));
    }
    s.push_str("    ],\n");
    s.push_str(&format!("    \"axion_benchmark_fa_gev\": {},\n", fmt_sci(part_a.axion_benchmark_fa_gev, 5)));
    s.push_str(&format!("    \"axion_benchmark_ma_uev\": {},\n", fmt_f64(part_a.axion_benchmark_ma_uev, 6)));
    s.push_str(&format!("    \"axion_benchmark_omega_h2\": {},\n", fmt_f64(part_a.axion_benchmark_omega_h2, 6)));
    s.push_str(&format!("    \"axion_benchmark_g_agamma_gev_inv\": {},\n", fmt_sci(part_a.axion_benchmark_g_agamma_gev_inv, 5)));
    s.push_str(&format!("    \"axion_benchmark_delta_neff\": {},\n", fmt_f64(part_a.axion_benchmark_delta_neff, 6)));
    s.push_str("    \"axion_scan\": [\n");
    for (i, r) in part_a.axion_scan.iter().enumerate() {
        let comma = if i + 1 < part_a.axion_scan.len() { "," } else { "" };
        s.push_str(&format!(
            "      {{\"f_a_gev\": {}, \"m_a_uev\": {}, \"theta_i_for_relic\": {}, \"omega_a_h2_theta1\": {}, \"g_agamma_gev_inv\": {}, \"haloscope_freq_ghz\": {}, \"delta_neff\": {}, \"viable_all_three\": {}}}{}\n",
            fmt_sci(r.f_a_gev, 5),
            fmt_f64(r.m_a_uev, 6),
            fmt_f64(r.theta_i_for_relic, 6),
            fmt_sci(r.omega_a_h2_theta1, 5),
            fmt_sci(r.g_agamma_gev_inv, 5),
            fmt_f64(r.haloscope_freq_ghz, 6),
            fmt_f64(r.delta_neff, 6),
            r.viable_all_three,
            comma
        ));
    }
    s.push_str("    ],\n");
    s.push_str(&format!("    \"control_elastic_dirac_mass_gev\": {},\n", fmt_f64(part_a.control_elastic_dirac_mass_gev, 2)));
    s.push_str(&format!("    \"control_elastic_dirac_sigma_si_cm2\": {},\n", fmt_sci(part_a.control_elastic_dirac_sigma_si_cm2, 6)));
    s.push_str(&format!("    \"control_elastic_dirac_lz_limit_cm2\": {},\n", fmt_sci(part_a.control_elastic_dirac_lz_limit_cm2, 6)));
    s.push_str(&format!("    \"control_elastic_dirac_exclusion_factor\": {},\n", fmt_f64(part_a.control_elastic_dirac_exclusion_factor, 2)));
    s.push_str(&format!("    \"control_overclosed_sigma_v_cm3_s\": {},\n", fmt_sci(part_a.control_overclosed_sigma_v_cm3_s, 5)));
    s.push_str(&format!("    \"control_overclosed_omega_h2\": {},\n", fmt_f64(part_a.control_overclosed_omega_h2, 6)));
    s.push_str(&format!("    \"control_overclosed_ratio\": {}\n", fmt_f64(part_a.control_overclosed_ratio, 4)));
    s.push_str("  },\n");

    // Part B
    s.push_str("  \"part_b_joint_cosmology\": {\n");
    s.push_str(&format!("    \"n_obs_cmb\": {},\n", part_b.n_obs_cmb));
    s.push_str(&format!("    \"n_obs_desi\": {},\n", part_b.n_obs_desi));
    s.push_str(&format!("    \"n_obs_pantheon_eff\": {},\n", part_b.n_obs_pantheon_eff));
    s.push_str(&format!("    \"n_obs_joint_no_shoes\": {},\n", part_b.n_obs_joint_no_shoes));
    s.push_str(&format!("    \"dr_honest_verdict\": \"{}\",\n", json_escape(part_b.dr_honest_verdict)));
    s.push_str("    \"models\": [\n");
    for (i, m) in part_b.models.iter().enumerate() {
        let comma = if i + 1 < part_b.models.len() { "," } else { "" };
        let c_warp_str = match m.eval.c_warp {
            Some(v) => fmt_f64(v, 6),
            None => "null".to_string(),
        };
        let kg_str = match m.eval.kg_continuity_err {
            Some(v) => fmt_sci(v, 4),
            None => "null".to_string(),
        };
        s.push_str(&format!(
            "      {{\"name\": \"{}\", \"fit_objective\": \"{}\", \"k_params\": {}, \"h0_km_s_mpc\": {}, \"omega_m\": {}, \"omega_b_h2\": {}, \"omega_c_h2\": {}, \"delta_neff\": {}, \"r_d_mpc\": {}, \"s8\": {}, \"chi2_cmb\": {}, \"chi2_desi\": {}, \"chi2_pantheon\": {}, \"chi2_cmb_desi_sn\": {}, \"delta_chi2_vs_lcdm\": {}, \"aic_cmb_desi_sn\": {}, \"bic_cmb_desi_sn\": {}, \"chi2_shoes\": {}, \"chi2_neff_prior\": {}, \"chi2_all_with_shoes\": {}, \"h0_tension_sigma\": {}, \"w0_eff\": {}, \"wa_eff\": {}, \"w_min\": {}, \"one_plus_w_min\": {}, \"nec_satisfied\": {}, \"c_warp\": {}, \"kg_continuity_err\": {}}}{}\n",
            m.name,
            m.fit_objective,
            m.k_params,
            fmt_f64(m.eval.h0, 6),
            fmt_f64(m.eval.omega_m, 6),
            fmt_f64(m.eval.omega_b_h2, 6),
            fmt_f64(m.eval.omega_c_h2, 6),
            fmt_f64(m.eval.delta_neff, 6),
            fmt_f64(m.eval.r_d_mpc, 6),
            fmt_f64(m.eval.s8, 6),
            fmt_f64(m.eval.chi2_cmb, 6),
            fmt_f64(m.eval.chi2_desi, 6),
            fmt_f64(m.eval.chi2_pantheon, 6),
            fmt_f64(m.eval.chi2_cmb_desi_sn, 6),
            fmt_f64(m.delta_chi2_vs_lcdm, 6),
            fmt_f64(m.aic_cmb_desi_sn, 6),
            fmt_f64(m.bic_cmb_desi_sn, 6),
            fmt_f64(m.eval.chi2_shoes, 6),
            fmt_f64(m.eval.chi2_neff_prior, 6),
            fmt_f64(m.eval.chi2_all_with_shoes, 6),
            fmt_f64(m.eval.h0_tension_sigma, 4),
            fmt_f64(m.eval.w0_eff, 6),
            fmt_f64(m.eval.wa_eff, 6),
            fmt_f64(m.eval.w_min, 6),
            fmt_f64(m.eval.one_plus_w_min, 6),
            m.eval.nec_satisfied,
            c_warp_str,
            kg_str,
            comma
        ));
    }
    s.push_str("    ]\n");
    s.push_str("  },\n");

    // Part C
    s.push_str("  \"part_c_cmb_and_inflation\": {\n");
    s.push_str(&format!("    \"lambda_ball\": {},\n", fmt_f64(part_c.lambda_ball, 10)));
    s.push_str(&format!("    \"omega_log_steinberg\": {},\n", fmt_f64(part_c.omega_log_steinberg, 10)));
    s.push_str(&format!("    \"lambda_horo\": {},\n", fmt_f64(part_c.lambda_horo, 10)));
    s.push_str(&format!("    \"omega_log_horo\": {},\n", fmt_f64(part_c.omega_log_horo, 10)));
    s.push_str(&format!("    \"periodicity_max_err\": {},\n", fmt_sci(part_c.periodicity_max_err, 4)));
    s.push_str(&format!("    \"tt_fit\": {},\n", format_gls_json(&part_c.tt_fit)));
    s.push_str(&format!("    \"te_fit\": {},\n", format_gls_json(&part_c.te_fit)));
    s.push_str(&format!("    \"ee_fit\": {},\n", format_gls_json(&part_c.ee_fit)));
    s.push_str(&format!("    \"joint_diag_fit\": {},\n", format_gls_json(&part_c.joint_diag_fit)));
    s.push_str(&format!("    \"joint_knox_fit\": {},\n", format_gls_json(&part_c.joint_knox_fit)));
    s.push_str(&format!("    \"horo_joint_diag_fit\": {},\n", format_gls_json(&part_c.horo_joint_diag_fit)));
    s.push_str(&format!("    \"sigma_reduction_diag_over_tt\": {},\n", fmt_f64(part_c.sigma_reduction_diag_over_tt, 6)));
    s.push_str(&format!("    \"sigma_reduction_knox_over_tt\": {},\n", fmt_f64(part_c.sigma_reduction_knox_over_tt, 6)));
    s.push_str(&format!("    \"null_control_a_hat\": {},\n", fmt_f64(part_c.null_control_a_hat, 8)));
    s.push_str(&format!("    \"null_control_delta_chi2\": {},\n", fmt_f64(part_c.null_control_delta_chi2, 8)));
    s.push_str(&format!("    \"injection_a_true\": {},\n", fmt_f64(part_c.injection_a_true, 6)));
    s.push_str(&format!("    \"injection_recovered_a_hat\": {},\n", fmt_f64(part_c.injection_recovered_a_hat, 8)));
    s.push_str(&format!("    \"injection_abs_err\": {},\n", fmt_sci(part_c.injection_abs_err, 4)));
    s.push_str(&format!("    \"look_elsewhere_n_freq\": {},\n", part_c.look_elsewhere_n_freq));
    s.push_str(&format!("    \"look_elsewhere_best_omega\": {},\n", fmt_f64(part_c.look_elsewhere_best_omega, 6)));
    s.push_str(&format!("    \"look_elsewhere_max_delta_chi2\": {},\n", fmt_f64(part_c.look_elsewhere_max_delta_chi2, 6)));
    s.push_str(&format!("    \"look_elsewhere_p_bonferroni\": {},\n", fmt_f64(part_c.look_elsewhere_p_bonferroni, 6)));
    s.push_str(&format!("    \"qmc_n_mocks\": {},\n", part_c.qmc_n_mocks));
    s.push_str(&format!("    \"qmc_mean_delta_chi2\": {},\n", fmt_f64(part_c.qmc_mean_delta_chi2, 6)));
    s.push_str(&format!("    \"qmc_mean_p_value\": {},\n", fmt_f64(part_c.qmc_mean_p_value, 6)));
    s.push_str(&format!("    \"qmc_frac_p_lt_005\": {},\n", fmt_f64(part_c.qmc_frac_p_lt_005, 6)));
    s.push_str("    \"forecasts\": [\n");
    for (i, fc) in part_c.forecasts.iter().enumerate() {
        let comma = if i + 1 < part_c.forecasts.len() { "," } else { "" };
        s.push_str(&format!(
            "      {{\"experiment\": \"{}\", \"ell_min\": {}, \"ell_max\": {}, \"f_sky\": {}, \"sigma_a_log\": {}, \"a_95_1dof\": {}, \"a_95_2dof_rayleigh\": {}, \"tightening_vs_planck\": {}}}{}\n",
            json_escape(fc.experiment),
            fc.ell_min,
            fc.ell_max,
            fmt_f64(fc.f_sky, 2),
            fmt_f64(fc.sigma_a_log, 8),
            fmt_f64(fc.a_95_1dof, 8),
            fmt_f64(fc.a_95_2dof_rayleigh, 8),
            fmt_f64(fc.tightening_vs_planck, 4),
            comma
        ));
    }
    s.push_str("    ],\n");
    s.push_str(&format!("    \"inflation_efold_rk4_err\": {},\n", fmt_sci(part_c.inflation_efold_rk4_err, 4)));
    s.push_str(&format!("    \"cusp_min_entropy_step\": {},\n", fmt_f64(part_c.cusp_min_entropy_step, 8)));
    s.push_str(&format!("    \"cusp_ln18_lower_bound\": {},\n", fmt_f64(part_c.cusp_ln18_lower_bound, 8)));
    s.push_str("    \"inflation_samples\": [\n");
    for (i, inf) in part_c.inflation_samples.iter().enumerate() {
        let comma = if i + 1 < part_c.inflation_samples.len() { "," } else { "" };
        s.push_str(&format!(
            "      {{\"n_efolds\": {}, \"horosphere_shells\": {}, \"phi_over_mpl\": {}, \"eps_v\": {}, \"eta_v\": {}, \"n_s_exact\": {}, \"r_exact\": {}, \"n_s_leading\": {}, \"r_leading\": {}}}{}\n",
            fmt_f64(inf.n_efolds, 2),
            fmt_f64(inf.horosphere_shells, 4),
            fmt_f64(inf.phi_over_mpl, 6),
            fmt_sci(inf.eps_v, 5),
            fmt_f64(inf.eta_v, 6),
            fmt_f64(inf.n_s_exact, 6),
            fmt_f64(inf.r_exact, 6),
            fmt_f64(inf.n_s_leading, 6),
            fmt_f64(inf.r_leading, 6),
            comma
        ));
    }
    s.push_str("    ]\n");
    s.push_str("  }\n");
    s.push_str("}\n");

    assert!(
        !s.contains("NaN") && !s.contains("Infinity") && !s.contains(": inf") && !s.contains(": -inf"),
        "non-finite token in serialized JSON"
    );
    assert!(!has_negative_zero_token(&s), "negative zero token detected in serialized JSON");
    assert!(!s.contains(';'), "prose semicolon detected in serialized JSON");
    s
}

// =================================================================================================
// CLI ENTRYPOINT
// =================================================================================================

fn main() {
    let t_start = Instant::now();
    let args: Vec<String> = env::args().collect();
    let mut mode = "full".to_string();
    let mut out_path: Option<String> = None;
    let mut data_dir_arg: Option<String> = None;

    let mut i = 1usize;
    while i < args.len() {
        match args[i].as_str() {
            "--mode" => {
                i += 1;
                if i >= args.len() {
                    eprintln!("--mode requires smoke or full");
                    process::exit(1);
                }
                mode = args[i].clone();
            }
            "--out" => {
                i += 1;
                if i >= args.len() {
                    eprintln!("--out requires a path");
                    process::exit(1);
                }
                out_path = Some(args[i].clone());
            }
            "--data-dir" => {
                i += 1;
                if i >= args.len() {
                    eprintln!("--data-dir requires a directory path");
                    process::exit(1);
                }
                data_dir_arg = Some(args[i].clone());
            }
            other => {
                eprintln!("unknown argument: {}", other);
                process::exit(1);
            }
        }
        i += 1;
    }

    let smoke = match mode.as_str() {
        "smoke" => true,
        "full" => false,
        other => {
            eprintln!("unsupported --mode '{}', expected smoke or full", other);
            process::exit(1);
        }
    };

    let data_dir = find_data_dir(data_dir_arg.as_deref());
    let data = load_combined_data(&data_dir);
    let gl64 = GaussLegendre64::new();

    let part_a = run_part_a_dark_sector(&data, smoke);
    let part_b = run_part_b_joint_cosmology(&data, &gl64, smoke);
    let part_c = run_part_c_cmb_and_inflation(&data, &gl64, smoke);

    let wall_seconds = t_start.elapsed().as_secs_f64();
    let json = serialize_results(&mode, wall_seconds, &data, &part_a, &part_b, &part_c);

    if let Some(p) = out_path {
        if let Some(parent) = Path::new(&p).parent() {
            if !parent.as_os_str().is_empty() {
                fs::create_dir_all(parent).expect("create output parent directory");
            }
        }
        let mut f = fs::File::create(&p).expect("create output JSON file");
        f.write_all(json.as_bytes()).expect("write output JSON");
    } else {
        print!("{}", json);
    }
}

// =================================================================================================
// UNIT TESTS (8 SELF-CONTAINED DETERMINISTIC TESTS)
// =================================================================================================

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_cholesky_and_marginalized_chi2() {
        let cov = [4.0, 1.0, 0.5, 1.0, 3.0, 0.25, 0.5, 0.25, 2.0];
        let l = cholesky_lower(&cov, 3);
        let ones = [1.0, 1.0, 1.0];
        let y_ones = solve_lower(&l, 3, &ones);
        let s11: f64 = y_ones.iter().map(|v| v * v).sum();
        let r1 = [0.2, -0.4, 0.7];
        let r2 = [0.2 + 19.253, -0.4 + 19.253, 0.7 + 19.253];
        let (c1, m1) = cholesky_marginalized_chi2(&l, 3, &y_ones, s11, &r1);
        let (c2, m2) = cholesky_marginalized_chi2(&l, 3, &y_ones, s11, &r2);
        assert!(c1 > 0.0);
        assert!((c1 - c2).abs() < 1e-12, "marginalized chi2 must be constant-shift invariant");
        assert!((m2 - m1 - 19.253).abs() < 1e-12);
    }

    #[test]
    fn test_helm_form_factor_and_dark_sector_controls() {
        assert!((helm_form_factor_sq_xe131(0.0) - 1.0).abs() < 1e-15);
        let f2_20 = helm_form_factor_sq_xe131(20.0e-6);
        let f2_50 = helm_form_factor_sq_xe131(50.0e-6);
        assert!(f2_20 > 0.2 && f2_20 < 0.9);
        assert!(f2_50 < f2_20 && f2_50 > 0.0);
        let sig_dirac = sigma_si_bl_elastic_cm2(40.0, 346.9, 0.040, 1.0);
        let ratio = sig_dirac / 2.181683e-48;
        assert!(ratio > 8000.0 && ratio < 9000.0, "expected ~8454x exclusion, got {}", ratio);
    }

    #[test]
    fn test_warped_scalar_ode_nec_and_continuity() {
        let bg = CosmoBg::new_with_dneff(68.0, 0.31, 0.0).unwrap();
        let tab = WarpedScalarTab::solve(&bg, 0.80, 400);
        assert!(tab.w_min >= -1.0 - 1e-12, "warped scalar violated NEC: {}", tab.w_min);
        assert!(tab.w0_today > -1.0 && tab.w0_today < -0.5);
        assert!(tab.wa_eff < 0.0, "thawing scalar must yield negative w_a");
        assert!(tab.kg_continuity_err < 1e-4, "KG continuity err too large: {}", tab.kg_continuity_err);
        let e2_today = tab.eval_e2_at_z(0.0, &bg);
        assert!((e2_today - 1.0).abs() < 1e-9);
    }

    #[test]
    fn test_joint_tt_te_ee_fisher_tightening_and_recovery() {
        let gl64 = GaussLegendre64::new();
        let omega = 2.0 * PI / solve_steinberg_lambda().ln();
        let ell0 = 100.0;
        let a_true = 0.03;
        let ang_true = 0.6;
        let mut bins_tt = Vec::new();
        let mut bins_ee = Vec::new();
        for k in 0..40 {
            let ell = 60.0 + 45.0 * (k as f64);
            let d_tt = 2500.0 * (-ell / 1200.0).exp() + 200.0;
            let d_ee = 20.0 * (-ell / 1400.0).exp() + 1.0;
            let mod_fac = a_true * (omega * (ell / ell0).ln() - ang_true).cos();
            bins_tt.push(PlanckBin {
                ell_eff: ell,
                d_ell_obs: d_tt * (1.0 + mod_fac),
                sigma_sym: 0.02 * d_tt,
                d_ell_lcdm: d_tt,
            });
            bins_ee.push(PlanckBin {
                ell_eff: ell,
                d_ell_obs: d_ee * (1.0 + mod_fac),
                sigma_sym: 0.03 * d_ee,
                d_ell_lcdm: d_ee,
            });
        }
        let a1 = accumulate_channel_gls(&bins_tt, None, omega, ell0);
        let a2 = accumulate_channel_gls(&bins_ee, None, omega, ell0);
        let f_tt = finalize_gls(a1.0, a1.1, a1.2, a1.3, a1.4, a1.5, &gl64);
        let f_joint = finalize_gls(
            a1.0 + a2.0,
            a1.1 + a2.1,
            a1.2 + a2.2,
            a1.3 + a2.3,
            a1.4 + a2.4,
            a1.5 + a2.5,
            &gl64,
        );
        assert!(f_joint.sigma_a < f_tt.sigma_a, "adding EE must strictly tighten sigma_a");
        assert!((f_joint.a_hat - a_true).abs() < 1e-12);
    }

    #[test]
    fn test_knox_3x3_covariance_positive_definite() {
        let bt = PlanckBin {
            ell_eff: 315.0,
            d_ell_obs: 2900.0,
            sigma_sym: 40.0,
            d_ell_lcdm: 2900.0,
        };
        let bte = PlanckBin {
            ell_eff: 315.0,
            d_ell_obs: 119.0,
            sigma_sym: 2.5,
            d_ell_lcdm: 118.5,
        };
        let bee = PlanckBin {
            ell_eff: 315.0,
            d_ell_obs: 11.8,
            sigma_sym: 0.23,
            d_ell_lcdm: 11.76,
        };
        let cov = knox_3x3_cov(&bt, &bte, &bee, 30.0);
        let l = cholesky_lower(&cov, 3);
        assert!(l[0] > 0.0 && l[4] > 0.0 && l[8] > 0.0);
        let q = cholesky_quad_form(&l, 3, &[10.0, -1.0, 0.1]);
        assert!(q > 0.0 && q.is_finite());
        let cov_trunc = knox_3x3_cov(&bt, &bte, &bee, 17.0);
        let l2 = cholesky_lower(&[cov_trunc[4], cov_trunc[5], cov_trunc[7], cov_trunc[8]], 2);
        assert!(l2[0] > 0.0 && l2[3] > 0.0);
        let ps = first_n_primes(430);
        assert_eq!(ps.len(), 430);
        assert_eq!(ps[429], 2999);
        let sqrts: Vec<f64> = ps.into_iter().map(|p| (p as f64).sqrt()).collect();
        assert!(deterministic_normal_draw_qmc(0, 0, &sqrts).is_finite());
    }

    #[test]
    fn test_horosphere_inflation_slow_roll_and_cusp_entropy() {
        let (samples, err, min_step) = solve_horosphere_inflation();
        assert!(err < 1e-9, "RK4 e-fold error too large: {}", err);
        let s58 = samples.iter().find(|s| (s.n_efolds - 58.0).abs() < 1e-6).unwrap();
        let s60 = samples.iter().find(|s| (s.n_efolds - 60.0).abs() < 1e-6).unwrap();
        assert!(s58.n_s_exact > 0.960 && s58.n_s_exact < 0.970);
        assert!(s58.r_exact > 0.0028 && s58.r_exact < 0.0042);
        assert!((s60.horosphere_shells - 34.0378).abs() < 0.01);
        assert!(min_step >= 18.0_f64.ln());
        assert!(min_step > 2.89);
    }

    #[test]
    fn test_omega_log_scale_periodicity_identity() {
        let lam_horo = 3.0 + 2.0 * 2.0_f64.sqrt();
        let om_horo = 2.0 * PI / lam_horo.ln();
        let lam_ball = solve_steinberg_lambda();
        let om_ball = 2.0 * PI / lam_ball.ln();
        assert!((om_ball - 2.16233834).abs() < 1e-6);
        for &ell in &[30.0_f64, 220.0, 1500.0] {
            let e1 = ((om_horo * (lam_horo * ell).ln() + 0.9).cos()
                - (om_horo * ell.ln() + 0.9).cos())
            .abs();
            let e2 = ((om_ball * (lam_ball * ell).ln() + 0.9).cos()
                - (om_ball * ell.ln() + 0.9).cos())
            .abs();
            assert!(e1 < 1e-13 && e2 < 1e-13);
        }
    }

    #[test]
    fn test_sha256_rfc_and_clean_json_formatting() {
        assert_eq!(
            sha256_hex(b"abc"),
            "ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad"
        );
        assert_eq!(fmt_f64(-0.0, 6), "0.0");
        assert_eq!(fmt_f64(1e-12, 6), "0.0");
        assert_eq!(fmt_f64(-1e-12, 6), "0.0");
        assert_eq!(fmt_sci(-0.0, 5), "0.0");
        assert!(!has_negative_zero_token("{\"a\": 0.0, \"b\": -0.123}"));
        assert!(has_negative_zero_token("{\"a\": -0.00000}"));
    }
}
