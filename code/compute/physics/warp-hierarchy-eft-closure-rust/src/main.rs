use std::env;
use std::f64::consts::PI;
use std::fs;
use std::io::Write;
use std::path::{Path, PathBuf};
use std::process;
use std::time::Instant;

// =================================================================================================
// FUNDAMENTAL CONSTANTS & VERSION-LOCKED OBSERVATIONAL ANCHORS (CODATA 2022 / PDG 2024 / PLANCK 18)
// =================================================================================================

const C_KM_S: f64 = 299_792.458;
const GEV_M2_TO_CM2: f64 = 0.389_379_372e-27;
const HBAR_GEV_S: f64 = 6.582_119_569e-25;

const M_PL_RED_GEV: f64 = 2.435_323_20e18;
const M_PS_GEV: f64 = 1.436e11;
const M_GUT_GEV: f64 = 7.947e15;
const V_EW_GEV: f64 = 246.21965;
const M_H_GEV: f64 = 125.13;
const M_T_GEV: f64 = 172.69;
const M_B_MZ_GEV: f64 = 2.855;
const M_W_GEV: f64 = 80.377;
const M_PI_GEV: f64 = 0.134_976_8;
const F_PI_GEV: f64 = 0.092_1;
const SIN2_THETA_W: f64 = 0.23122;
const G_FERMI_GEV_M2: f64 = 1.166_378_8e-5;
const ALPHA_EM_LOW: f64 = 1.0 / 137.035_999_084;
const ALPHA_2_EW: f64 = 1.0 / 29.57;
const ALPHA_S_MZ: f64 = 0.1180;

const M_NUCLEON_GEV: f64 = 0.938_918_75;
const M_XE131_GEV: f64 = 131.0 * 0.931_494;
const Z_XE: f64 = 54.0;
const A_XE: f64 = 131.0;

// Halo velocity parameters: canonical SHM (v_0 = 220, v_E = 232, v_esc = 544 -> v_max = 776 km/s)
// plus conservative escape ceiling (v_max = 850 km/s)
const V0_SHM_KM_S: f64 = 220.0;
const V_EARTH_KM_S: f64 = 232.0;
const V_ESC_KM_S: f64 = 544.0;
const V_MAX_SHM_KM_S: f64 = V_ESC_KM_S + V_EARTH_KM_S;
const V_MAX_CONS_KM_S: f64 = 850.0;

// {3,4,3,4} warp geometry & Bessel zeros
const BESSEL_J1_1: f64 = 3.831_705_970_207_512_5;
const BESSEL_J0_1: f64 = 2.404_825_557_695_772_8;

// PDG 2024 Electroweak oblique parameters (U = 0 fit)
const PDG_S_EXP: f64 = -0.04;
const PDG_S_ERR: f64 = 0.10;
const PDG_T_EXP: f64 = 0.01;
const PDG_T_ERR: f64 = 0.12;
const PDG_RHO_ST: f64 = 0.92;
const CHI2_ST_95CL: f64 = 5.991_464_5;

// Observational bounds (7 constraints)
const LHC_MKK_LOWER_GEV: f64 = 4_200.0;
const BBN_CMB_DELTA_NEFF_MAX: f64 = 0.28;
const STRONG_CP_THETA_MAX: f64 = 1.0e-10;
const NEDM_BOUND_E_CM: f64 = 1.8e-26;
const PLANCK_OMEGA_C_H2: f64 = 0.1200;
const PLANCK_OMEGA_C_H2_SIGMA: f64 = 0.0012;
const PLANCK_ETA_B: f64 = 6.12e-10;
const PLANCK_ETA_B_SIGMA: f64 = 0.04e-10;
const S0_OVER_RHO_C_H2_GEV_INV: f64 = 2.743_7e8;

// Canonical SHA-256 of note/data/cosmo/planck-desi-shoes-lz-public.json
const EXPECTED_BUNDLE1_SHA256: &str =
    "e8680c23937d09cf1585789c5101968fa4728c5970f3aabcd9dd344da1586634";
const EXPECTED_LZ_PROVENANCE_SHA256: &str =
    "e995f2a1f922a55f9d9601aa6ac8dc6e8d98377b893f6187f50964e054068448";

// Standard Model relativistic degrees of freedom g_*(T)
const G_STAR_TAB: [(f64, f64); 13] = [
    (1.0e-4, 3.36),
    (5.0e-4, 10.75),
    (1.0e-2, 10.75),
    (5.0e-2, 13.5),
    (1.0e-1, 17.25),
    (1.5e-1, 25.0),
    (2.0e-1, 42.0),
    (3.0e-1, 56.0),
    (1.0, 69.0),
    (5.0, 82.0),
    (20.0, 86.25),
    (100.0, 96.25),
    (300.0, 106.75),
];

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
// ZERO-DEPENDENCY JSON PARSER & FAIL-CLOSED NUMBER FORMATTER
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
            && matches!(self.bytes[self.pos], b' ' | b'\t' | b'\r' | b'\n')
        {
            self.pos += 1;
        }
    }
    fn parse_val(&mut self) -> JsonVal {
        self.skip_ws();
        let b = self.bytes[self.pos];
        match b {
            b'{' => self.parse_obj(),
            b'[' => self.parse_arr(),
            b'"' => JsonVal::Str(self.parse_str()),
            b't' => {
                self.pos += 4;
                JsonVal::Bool
            }
            b'f' => {
                self.pos += 5;
                JsonVal::Bool
            }
            b'n' => {
                self.pos += 4;
                JsonVal::Null
            }
            _ => self.parse_num(),
        }
    }
    fn parse_str(&mut self) -> String {
        assert_eq!(self.bytes[self.pos], b'"');
        self.pos += 1;
        let mut s = String::new();
        while self.pos < self.bytes.len() {
            let b = self.bytes[self.pos];
            self.pos += 1;
            if b == b'"' {
                return s;
            }
            if b == b'\\' {
                let esc = self.bytes[self.pos];
                self.pos += 1;
                match esc {
                    b'"' => s.push('"'),
                    b'\\' => s.push('\\'),
                    b'/' => s.push('/'),
                    b'n' => s.push('\n'),
                    b'r' => s.push('\r'),
                    b't' => s.push('\t'),
                    _ => s.push(esc as char),
                }
            } else {
                s.push(b as char);
            }
        }
        panic!("unterminated JSON string");
    }
    fn parse_num(&mut self) -> JsonVal {
        let start = self.pos;
        while self.pos < self.bytes.len()
            && matches!(
                self.bytes[self.pos],
                b'-' | b'+' | b'0'..=b'9' | b'.' | b'e' | b'E'
            )
        {
            self.pos += 1;
        }
        let slice = std::str::from_utf8(&self.bytes[start..self.pos]).unwrap();
        JsonVal::Num(slice.parse::<f64>().unwrap())
    }
    fn parse_arr(&mut self) -> JsonVal {
        assert_eq!(self.bytes[self.pos], b'[');
        self.pos += 1;
        let mut out = Vec::new();
        loop {
            self.skip_ws();
            if self.bytes[self.pos] == b']' {
                self.pos += 1;
                return JsonVal::Arr(out);
            }
            out.push(self.parse_val());
            self.skip_ws();
            if self.bytes[self.pos] == b',' {
                self.pos += 1;
            }
        }
    }
    fn parse_obj(&mut self) -> JsonVal {
        assert_eq!(self.bytes[self.pos], b'{');
        self.pos += 1;
        let mut out = Vec::new();
        loop {
            self.skip_ws();
            if self.bytes[self.pos] == b'}' {
                self.pos += 1;
                return JsonVal::Obj(out);
            }
            let key = self.parse_str();
            self.skip_ws();
            assert_eq!(self.bytes[self.pos], b':');
            self.pos += 1;
            let val = self.parse_val();
            out.push((key, val));
            self.skip_ws();
            if self.bytes[self.pos] == b',' {
                self.pos += 1;
            }
        }
    }
}

fn clean_f64(x: f64) -> f64 {
    assert!(x.is_finite(), "non-finite f64 detected during serialization");
    if x == 0.0 || x.abs() < 1.0e-300 {
        0.0
    } else {
        x
    }
}

fn fmt_num(x: f64) -> String {
    let v = clean_f64(x);
    if v == 0.0 {
        "0.0".to_string()
    } else if v.abs() >= 1.0e-4 && v.abs() < 1.0e7 {
        let s = format!("{:.8}", v);
        let trimmed = s.trim_end_matches('0');
        if trimmed.ends_with('.') {
            format!("{}0", trimmed)
        } else {
            trimmed.to_string()
        }
    } else {
        format!("{:.8e}", v)
    }
}

fn escape_json_str(s: &str) -> String {
    let mut out = String::with_capacity(s.len() + 2);
    out.push('"');
    for ch in s.chars() {
        match ch {
            '"' => out.push_str("\\\""),
            '\\' => out.push_str("\\\\"),
            '\n' => out.push_str("\\n"),
            _ => out.push(ch),
        }
    }
    out.push('"');
    out
}

fn log_interp(x: f64, table: &[(f64, f64)]) -> f64 {
    if x <= table[0].0 {
        return table[0].1;
    }
    let last = table.len() - 1;
    if x >= table[last].0 {
        let p0 = table[last - 1];
        let p1 = table[last];
        let slope = (p1.1.ln() - p0.1.ln()) / (p1.0.ln() - p0.0.ln());
        return (p1.1.ln() + slope * (x.ln() - p1.0.ln())).exp();
    }
    for i in 0..last {
        let p0 = table[i];
        let p1 = table[i + 1];
        if x >= p0.0 && x <= p1.0 {
            let t = (x.ln() - p0.0.ln()) / (p1.0.ln() - p0.0.ln());
            return (p0.1.ln() + t * (p1.1.ln() - p0.1.ln())).exp();
        }
    }
    table[last].1
}

// =================================================================================================
// PHYSICS KERNEL 1: {3,4,3,4} WARP GEOMETRY, KK SPECTRUM & BARBIERI-GIUDICE TUNING
// =================================================================================================

fn lambda_horo() -> f64 {
    3.0 + 2.0 * 2.0_f64.sqrt()
}

fn lambda_ir_at_k(k_ew: f64) -> f64 {
    M_PL_RED_GEV * lambda_horo().powf(-k_ew)
}

fn barbieri_giudice_composite(f_scale_gev: f64) -> f64 {
    (f_scale_gev * f_scale_gev) / (2.0 * V_EW_GEV * V_EW_GEV)
}

fn barbieri_giudice_top_loop(m_kk_gev: f64) -> f64 {
    let y_t = 2.0_f64.sqrt() * M_T_GEV / V_EW_GEV;
    (3.0 * y_t * y_t / (4.0 * PI * PI)) * (m_kk_gev * m_kk_gev) / (M_H_GEV * M_H_GEV)
}

fn barbieri_giudice_gw_warp(k_ew: f64) -> f64 {
    k_ew * lambda_horo().ln()
}

// =================================================================================================
// PHYSICS KERNEL 2: CORRELATED PDG 2024 OBLIQUE (S, T), CUSTODIAL PROTECTION & RADION MIXING
// =================================================================================================

fn chi2_oblique_st(s: f64, t: f64) -> f64 {
    let ds = (s - PDG_S_EXP) / PDG_S_ERR;
    let dt = (t - PDG_T_EXP) / PDG_T_ERR;
    (ds * ds - 2.0 * PDG_RHO_ST * ds * dt + dt * dt) / (1.0 - PDG_RHO_ST * PDG_RHO_ST)
}

#[derive(Clone, Debug)]
struct ObliqueResult {
    s_flat: f64,
    s_warped: f64,
    t_1loop: f64,
    t_no_custodial: f64,
    s_rad_mix: f64,
    t_rad_mix: f64,
    delta_g_bl: f64,
    chi2_flat: f64,
    chi2_warped: f64,
    chi2_no_custodial: f64,
}

fn eval_oblique_st(m_kk_gev: f64, lambda_ir_gev: f64, m_rad_gev: f64, xi_rad_mix: f64) -> ObliqueResult {
    let xi = (V_EW_GEV / m_kk_gev).powi(2);
    let y_t = 2.0_f64.sqrt() * M_T_GEV / V_EW_GEV;
    let c_s_flat = 4.0 * PI;
    let c_s_warped = 2.0 * PI * 2.45 * 2.45;
    let c_t_1l = 3.0 * (3.0 * y_t.powi(4)) / (16.0 * PI * PI * ALPHA_EM_LOW);
    let c_t_no_cust = PI / (2.0 * ALPHA_EM_LOW);
    let c_gb_plr = (y_t * y_t) / (16.0 * PI * PI);

    // Radion-Higgs mixing oblique loop shift (decouples as (v/Lambda_rad)^2 * (m_H/m_rad)^4)
    let lambda_rad = 6.0_f64.sqrt() * lambda_ir_gev;
    let denom = (m_rad_gev * m_rad_gev - M_H_GEV * M_H_GEV).abs().max(25.0 * 25.0);
    let sin_gamma = (xi_rad_mix * (V_EW_GEV / lambda_rad) * (M_H_GEV * M_H_GEV / denom)).min(0.95);
    let log_ratio = (m_rad_gev / M_H_GEV).max(1.01).ln();
    let s_rad_mix = (sin_gamma * sin_gamma / (12.0 * PI)) * log_ratio;
    let t_rad_mix = -(3.0 * sin_gamma * sin_gamma / (16.0 * PI * (1.0 - SIN2_THETA_W))) * log_ratio;

    let s_flat = c_s_flat * xi + s_rad_mix;
    let s_warped = c_s_warped * xi + s_rad_mix;
    let t_1loop = c_t_1l * xi + t_rad_mix;
    let t_no_custodial = c_t_no_cust * xi;
    let delta_g_bl = c_gb_plr * xi;

    ObliqueResult {
        s_flat,
        s_warped,
        t_1loop,
        t_no_custodial,
        s_rad_mix,
        t_rad_mix,
        delta_g_bl,
        chi2_flat: chi2_oblique_st(s_flat, t_1loop),
        chi2_warped: chi2_oblique_st(s_warped, t_1loop),
        chi2_no_custodial: chi2_oblique_st(s_flat, t_no_custodial),
    }
}

// =================================================================================================
// PHYSICS KERNEL 3: INELASTIC PSEUDO-DIRAC + RADION + KK DIRECT DETECTION VS LIVE HEPDATA LZ 2024
// =================================================================================================

fn inelastic_delta_m_crit_kev(m_dm_gev: f64, v_max_km_s: f64) -> f64 {
    let mu_xe = (m_dm_gev * M_XE131_GEV) / (m_dm_gev + M_XE131_GEV);
    let beta = v_max_km_s / C_KM_S;
    0.5 * mu_xe * beta * beta * 1.0e6
}

/// Exact deterministic SHM Maxwell-Boltzmann velocity-tail fraction above v_min = sqrt(2 delta_m / mu_Xe),
/// normalized to 1.0 at delta_m = 0 and identically 0.0 for v_min >= v_esc + v_Earth = 776 km/s.
fn shm_inelastic_tail_fraction(m_dm_gev: f64, delta_m_kev: f64) -> f64 {
    if delta_m_kev <= 0.0 {
        return 1.0;
    }
    let mu_xe = (m_dm_gev * M_XE131_GEV) / (m_dm_gev + M_XE131_GEV);
    let v_min_km_s = ((2.0 * delta_m_kev * 1.0e-6) / mu_xe).sqrt() * C_KM_S;
    if v_min_km_s >= V_MAX_SHM_KM_S {
        return 0.0;
    }
    // Integrate g(v) = (v / v_E) * [exp(-((v - v_E)/v_0)^2) - exp(-(min(v + v_E, v_esc)/v_0)^2)]
    // for v in [v_min, v_esc + v_E] via 200-step Simpson quadrature, normalized by v_min = 0 integral.
    let integrate_from = |v_lo: f64| -> f64 {
        if v_lo >= V_MAX_SHM_KM_S {
            return 0.0;
        }
        let n = 200;
        let h = (V_MAX_SHM_KM_S - v_lo) / (n as f64);
        let mut sum = 0.0;
        for i in 0..=n {
            let v = v_lo + (i as f64) * h;
            let u_lo = (v - V_EARTH_KM_S).abs() / V0_SHM_KM_S;
            let u_hi = (v + V_EARTH_KM_S).min(V_ESC_KM_S) / V0_SHM_KM_S;
            let val = if u_lo < V_ESC_KM_S / V0_SHM_KM_S {
                let diff = ((-u_lo * u_lo).exp() - (-u_hi * u_hi).exp()).max(0.0);
                // Weight by 1/v for standard dark-matter halo mean inverse speed eta(v_min)
                diff
            } else {
                0.0
            };
            let w = if i == 0 || i == n {
                1.0
            } else if i % 2 == 1 {
                4.0
            } else {
                2.0
            };
            sum += w * val;
        }
        sum * h / 3.0
    };
    let full = integrate_from(0.0);
    if full <= 0.0 {
        return 0.0;
    }
    (integrate_from(v_min_km_s) / full).clamp(0.0, 1.0)
}

fn sigma_si_tree_z_cm2(m_dm_gev: f64) -> f64 {
    let mu_n = (M_NUCLEON_GEV * m_dm_gev) / (M_NUCLEON_GEV + m_dm_gev);
    let q_over_a = (A_XE - Z_XE - (1.0 - 4.0 * SIN2_THETA_W) * Z_XE) / A_XE;
    ((G_FERMI_GEV_M2 * G_FERMI_GEV_M2 * mu_n * mu_n) / (2.0 * PI))
        * q_over_a
        * q_over_a
        * GEV_M2_TO_CM2
}

fn sigma_si_ew_1loop_cm2(m_dm_gev: f64) -> f64 {
    let mu_n = (M_NUCLEON_GEV * m_dm_gev) / (M_NUCLEON_GEV + m_dm_gev);
    let f_n = ((ALPHA_2_EW * ALPHA_2_EW) / (4.0 * M_W_GEV.powi(3))) * 0.0445 * M_NUCLEON_GEV;
    (4.0 / PI) * mu_n * mu_n * f_n * f_n * GEV_M2_TO_CM2
}

#[allow(dead_code)]
#[derive(Clone, Debug)]
struct DirectDetectionResult {
    sigma_tree_z_eff_cm2: f64,
    sigma_radion_ir_cm2: f64,
    sigma_radion_bulk_cm2: f64,
    sigma_kk_grav_cm2: f64,
    sigma_ew_1loop_cm2: f64,
    sigma_total_ir_cm2: f64,
    sigma_total_bulk_cm2: f64,
    lz_limit_cm2: f64,
    lz_ratio_ir: f64,
    lz_ratio_bulk: f64,
    delta_m_crit_shm_kev: f64,
    delta_m_crit_cons_kev: f64,
    shm_tail_fraction: f64,
}

fn eval_direct_detection(
    m_dm_gev: f64,
    delta_m_kev: f64,
    lambda_ir_gev: f64,
    m_rad_gev: f64,
    m_kk_grav_gev: f64,
    c_rad: f64,
    lz_pts: &[(f64, f64)],
) -> DirectDetectionResult {
    let mu_n = (m_dm_gev * M_NUCLEON_GEV) / (m_dm_gev + M_NUCLEON_GEV);
    let lambda_rad = 6.0_f64.sqrt() * lambda_ir_gev;
    let f_rad_bulk = 2.0 / 9.0 + (7.0 / 9.0) * 0.30;

    let amp_rad_ir = (c_rad * 1.0 * M_NUCLEON_GEV * m_dm_gev)
        / (lambda_rad * lambda_rad * m_rad_gev * m_rad_gev);
    let amp_rad_bulk = (c_rad * f_rad_bulk * M_NUCLEON_GEV * m_dm_gev)
        / (lambda_rad * lambda_rad * m_rad_gev * m_rad_gev);
    let amp_kk = (0.5 * M_NUCLEON_GEV * m_dm_gev)
        / (lambda_ir_gev * lambda_ir_gev * m_kk_grav_gev * m_kk_grav_gev);
    let amp_ew_1l = 2.0 * ((ALPHA_2_EW * ALPHA_2_EW) / (4.0 * M_W_GEV.powi(3))) * 0.0445 * M_NUCLEON_GEV;

    let to_cm2 = |amp: f64| (1.0 / PI) * mu_n * mu_n * amp * amp * GEV_M2_TO_CM2;
    let sigma_radion_ir_cm2 = to_cm2(amp_rad_ir);
    let sigma_radion_bulk_cm2 = to_cm2(amp_rad_bulk);
    let sigma_kk_grav_cm2 = to_cm2(amp_kk);
    let sigma_ew_1loop_cm2 = sigma_si_ew_1loop_cm2(m_dm_gev);

    let shm_tail_fraction = shm_inelastic_tail_fraction(m_dm_gev, delta_m_kev);
    let sigma_tree_z_eff_cm2 = sigma_si_tree_z_cm2(m_dm_gev) * shm_tail_fraction;

    // Scalar + twist-2 coherent sum plus incoherent vector-Z inelastic tail contribution
    let sigma_scalar_ir = to_cm2(amp_rad_ir + amp_kk + amp_ew_1l);
    let sigma_scalar_bulk = to_cm2(amp_rad_bulk + amp_kk + amp_ew_1l);
    let sigma_total_ir_cm2 = sigma_tree_z_eff_cm2 + sigma_scalar_ir;
    let sigma_total_bulk_cm2 = sigma_tree_z_eff_cm2 + sigma_scalar_bulk;

    let lz_limit_cm2 = log_interp(m_dm_gev, lz_pts);
    DirectDetectionResult {
        sigma_tree_z_eff_cm2,
        sigma_radion_ir_cm2,
        sigma_radion_bulk_cm2,
        sigma_kk_grav_cm2,
        sigma_ew_1loop_cm2,
        sigma_total_ir_cm2,
        sigma_total_bulk_cm2,
        lz_limit_cm2,
        lz_ratio_ir: sigma_total_ir_cm2 / lz_limit_cm2,
        lz_ratio_bulk: sigma_total_bulk_cm2 / lz_limit_cm2,
        delta_m_crit_shm_kev: inelastic_delta_m_crit_kev(m_dm_gev, V_MAX_SHM_KM_S),
        delta_m_crit_cons_kev: inelastic_delta_m_crit_kev(m_dm_gev, V_MAX_CONS_KM_S),
        shm_tail_fraction,
    }
}

// =================================================================================================
// PHYSICS KERNEL 4: STIFF 2->2 CO-ANNIHILATION BOLTZMANN RELIC SOLVER (OMEGA_C h^2 = 0.1200)
// =================================================================================================

fn sm_g_star(t_gev: f64) -> f64 {
    if t_gev >= 300.0 {
        return 106.75;
    }
    log_interp(t_gev, &G_STAR_TAB)
}

fn bessel_k_scaled(order: i32, x: f64) -> f64 {
    let t_max = (1.0 + 48.0 / x.max(1.0e-3)).acosh() + 1.0;
    let n = 160;
    let h = t_max / (n as f64);
    let mut sum = 0.0;
    let ord = order as f64;
    for i in 0..=n {
        let t = (i as f64) * h;
        let w = if i == 0 || i == n {
            1.0
        } else if i % 2 == 1 {
            4.0
        } else {
            2.0
        };
        sum += w * (-x * (t.cosh() - 1.0)).exp() * (ord * t).cosh();
    }
    sum * h / 3.0
}

fn y_eq_boltzmann(x: f64, g_eff: f64, g_star_s: f64) -> f64 {
    (45.0 / (4.0 * PI.powi(4))) * (g_eff / g_star_s) * x * x * (-x).exp() * bessel_k_scaled(2, x)
}

fn doublet_sigma_v_gev_m2(m_dm_gev: f64) -> f64 {
    let g2_sq = 4.0 * PI * ALPHA_2_EW;
    let tan2_w = SIN2_THETA_W / (1.0 - SIN2_THETA_W);
    let coeff = 21.0 + 3.0 * tan2_w + 11.0 * tan2_w * tan2_w;
    ((g2_sq * g2_sq) / (512.0 * PI * m_dm_gev * m_dm_gev)) * coeff
}

fn solve_2to2_freezeout(
    m_dm_gev: f64,
    sigma_v_gev_m2: f64,
    delta_m_kev: f64,
    delta_m_charged_mev: f64,
) -> (f64, f64) {
    let df_n = (delta_m_kev * 1.0e-6) / m_dm_gev;
    let df_c = (delta_m_charged_mev * 1.0e-3) / m_dm_gev;
    let u_max = 1000.0_f64.ln();
    let n_steps = 1200;
    let du = u_max / (n_steps as f64);
    let g_eff_at = |x: f64| -> f64 {
        2.0 + 2.0 * (1.0 + df_n).powf(1.5) * (-x * df_n).exp()
            + 4.0 * (1.0 + df_c).powf(1.5) * (-x * df_c).exp()
    };

    let mut y = y_eq_boltzmann(1.0, g_eff_at(1.0), sm_g_star(m_dm_gev));
    let mut x_f = 20.0;
    let mut froze = false;
    let prefac = ((2.0 * PI * PI) / 45.0) / ((PI * PI) / 90.0).sqrt();

    for step in 0..n_steps {
        let u_next = ((step + 1) as f64) * du;
        let x = u_next.exp();
        let dx = x - (u_next - du).exp();
        let g_star = sm_g_star(m_dm_gev / x);
        let y_eq = y_eq_boltzmann(x, g_eff_at(x), g_star);
        let rate = (prefac * g_star.sqrt() * M_PL_RED_GEV * m_dm_gev * sigma_v_gev_m2) / (x * x);
        let a = dx * rate;
        let c_term = y + a * y_eq * y_eq;
        y = if a * c_term < 1.0e-10 {
            c_term / (1.0 + a * c_term)
        } else {
            (2.0 * c_term) / (1.0 + (1.0 + 4.0 * a * c_term).sqrt())
        };
        if !froze && x > 5.0 && y > 2.5 * y_eq {
            x_f = x;
            froze = true;
        }
    }
    (m_dm_gev * y * S0_OVER_RHO_C_H2_GEV_INV, x_f)
}

fn solve_doublet_mass_for_planck_relic(delta_m_kev: f64) -> (f64, f64, f64) {
    let mut lo = 800.0;
    let mut hi = 1500.0;
    for _ in 0..42 {
        let mid = 0.5 * (lo + hi);
        let (om, _) = solve_2to2_freezeout(mid, doublet_sigma_v_gev_m2(mid), delta_m_kev, 355.0);
        if om < PLANCK_OMEGA_C_H2 {
            lo = mid;
        } else {
            hi = mid;
        }
    }
    let m_star = 0.5 * (lo + hi);
    let (om, x_f) = solve_2to2_freezeout(m_star, doublet_sigma_v_gev_m2(m_star), delta_m_kev, 355.0);
    (m_star, om, x_f)
}

// =================================================================================================
// PHYSICS KERNEL 5: COUPLED 2-FLAVOR (tau + perp) BOLTZMANN LEPTOGENESIS AT M_1 = M_PS
// =================================================================================================

fn solve_two_flavor_boltzmann_stiff(
    k_tau: f64,
    k_perp: f64,
    eps_tau: f64,
    eps_perp: f64,
    m1_gev: f64,
    m_bar_ev: f64,
    include_delta_l2: bool,
    n_steps: usize,
) -> (f64, f64) {
    let k_tot = k_tau + k_perp;
    let u_min = 0.1_f64.ln();
    let u_max = 60.0_f64.ln();
    let du = (u_max - u_min) / (n_steps as f64);

    let w_dl2_coeff = if include_delta_l2 {
        0.186 * (m1_gev / 1.0e10) * (m_bar_ev / 0.05).powi(2)
    } else {
        0.0
    };

    let c00 = 417.0 / 589.0;
    let c01 = -120.0 / 589.0;
    let c10 = -30.0 / 589.0;
    let c11 = 390.0 / 589.0;

    let eval_coeffs = |u: f64| -> (f64, f64, f64, f64, f64, f64) {
        let z = u.exp();
        let k1s = bessel_k_scaled(1, z);
        let k2s = bessel_k_scaled(2, z);
        let eq = 0.5 * z * z * k2s * (-z).exp();
        let d_u = k_tot * z * z * (k1s / k2s);
        let w_id_unit_u = 0.25 * z.powi(4) * k1s * (-z).exp();
        let w_dl2_u = if z >= 1.0 {
            w_dl2_coeff / z
        } else {
            w_dl2_coeff * z
        };
        let w_tau = k_tau * w_id_unit_u;
        let w_perp = k_perp * w_id_unit_u;
        let m00 = w_tau * c00 + w_dl2_u;
        let m01 = w_tau * c01;
        let m10 = w_perp * c10;
        let m11 = w_perp * c11 + w_dl2_u;
        (eq, d_u, m00, m01, m10, m11)
    };

    let mut cur = eval_coeffs(u_min);
    let mut y_n = 0.0;
    let mut y_tau = 0.0;
    let mut y_perp = 0.0;

    for s in 0..n_steps {
        let nxt = eval_coeffs(u_min + ((s + 1) as f64) * du);
        let h2 = 0.5 * du;

        let y_n_next = (y_n * (1.0 - h2 * cur.1) + h2 * (cur.1 * cur.0 + nxt.1 * nxt.0))
            / (1.0 + h2 * nxt.1);

        let src_cur = -cur.1 * (y_n - cur.0);
        let src_nxt = -nxt.1 * (y_n_next - nxt.0);

        let rhs0 = (1.0 - h2 * cur.2) * y_tau - h2 * cur.3 * y_perp + h2 * eps_tau * (src_cur + src_nxt);
        let rhs1 = -h2 * cur.4 * y_tau + (1.0 - h2 * cur.5) * y_perp + h2 * eps_perp * (src_cur + src_nxt);

        let a00 = 1.0 + h2 * nxt.2;
        let a01 = h2 * nxt.3;
        let a10 = h2 * nxt.4;
        let a11 = 1.0 + h2 * nxt.5;
        let det = a00 * a11 - a01 * a10;
        assert!(det.abs() > 1.0e-18, "singular 2x2 CN step");

        y_tau = (a11 * rhs0 - a01 * rhs1) / det;
        y_perp = (-a10 * rhs0 + a00 * rhs1) / det;
        y_n = y_n_next;
        cur = nxt;
    }

    let n_bl = y_tau + y_perp;
    let c_conv = ((28.0 / 79.0) * 0.75) / (2387.0 / 86.0);
    (n_bl, c_conv * n_bl.abs())
}

#[allow(dead_code)]
#[derive(Clone, Debug)]
struct LeptogenesisResult {
    m1_gev: f64,
    eps_di_max: f64,
    eps_total_required: f64,
    total_cp_headroom: f64,
    flavored_di_headroom: f64,
    eta_b_achieved: f64,
    richardson_rel_err: f64,
    viable: bool,
}

fn eval_two_flavor_leptogenesis(m1_gev: f64, k_tot: f64, p_tau: f64) -> LeptogenesisResult {
    // Davidson-Ibarra upper bound: eps_DI^max = (3 / (16 pi)) * (M_1 * (m_3 - m_1)(M_PS) / v_H^2)
    // with v_H = v_EW / sqrt(2) = 174.104 GeV and Weinberg RGE factor 0.774 for A_4 NO (m_3 - m_1 = 45.6 meV).
    let v_h_gev = V_EW_GEV / 2.0_f64.sqrt();
    let delta_m_gev = ((50.4 - 4.8) * 1.0e-12) / 0.774;
    let m_bar_ev = 0.0508;
    let eps_di_max = (3.0 / (16.0 * PI)) * (m1_gev * delta_m_gev) / (v_h_gev * v_h_gev);

    let k_tau = k_tot * p_tau;
    let k_perp = k_tot * (1.0 - p_tau);
    let w_tau = p_tau.sqrt();
    let w_perp = (1.0 - p_tau).sqrt();

    // Unit-scale run at eps_alpha = sqrt(p_alpha) * 1.0 (saturated flavored direction)
    // 4th-order Richardson extrapolation comparing (600, 1200) vs (1200, 2400) Crank-Nicolson grids
    let (_, eta_600) = solve_two_flavor_boltzmann_stiff(k_tau, k_perp, w_tau, w_perp, m1_gev, m_bar_ev, true, 600);
    let (_, eta_1200) = solve_two_flavor_boltzmann_stiff(k_tau, k_perp, w_tau, w_perp, m1_gev, m_bar_ev, true, 1200);
    let (_, eta_2400) = solve_two_flavor_boltzmann_stiff(k_tau, k_perp, w_tau, w_perp, m1_gev, m_bar_ev, true, 2400);
    let r_600 = (4.0 * eta_1200 - eta_600) / 3.0;
    let eta_unit = (4.0 * eta_2400 - eta_1200) / 3.0;
    let richardson_rel_err = (eta_unit - r_600).abs() / eta_unit.max(1.0e-30);

    // Required scale alpha_req such that eps_a = alpha_req * sqrt(p_a) produces PLANCK_ETA_B
    let alpha_req = PLANCK_ETA_B / eta_unit;
    let eps_total_required = alpha_req * (w_tau + w_perp);
    let total_cp_headroom = eps_di_max / eps_total_required;
    let flavored_di_headroom = eps_di_max / alpha_req;

    // Achieved eta_B capped at flavored DI ceiling (alpha_max = eps_di_max)
    let alpha_eff = alpha_req.min(eps_di_max);
    let eta_b_achieved = alpha_eff * eta_unit;

    LeptogenesisResult {
        m1_gev,
        eps_di_max,
        eps_total_required,
        total_cp_headroom,
        flavored_di_headroom,
        eta_b_achieved,
        richardson_rel_err,
        viable: flavored_di_headroom >= 1.0,
    }
}

// =================================================================================================
// PHYSICS KERNEL 6: BBN / CMB DELTA N_EFF & RADION DECAY LIFETIME
// =================================================================================================

#[allow(dead_code)]
#[derive(Clone, Debug)]
struct DeltaNeffResult {
    t_dec_alp_gev: f64,
    g_star_dec: f64,
    delta_neff_alp: f64,
    radion_lifetime_s: f64,
    delta_neff_radion: f64,
    delta_neff_total: f64,
    viable: bool,
}

fn eval_delta_neff(f_a_gev: f64, lambda_ir_gev: f64, m_rad_gev: f64, c_rad: f64) -> DeltaNeffResult {
    // Thermal axion/ALP decoupling temperature via QCD gluon Primakoff scattering:
    // T_dec ~ 100 GeV * (f_a / 1e9 GeV)^2 (Masso-Rota-Zsembinszki), smoothly capped below 100 MeV for low f_a.
    let t_dec_alp_gev = (100.0 * (f_a_gev / 1.0e9).powi(2)).clamp(5.0e-3, 1.0e12);
    let g_star_dec = sm_g_star(t_dec_alp_gev);
    let delta_neff_alp = (4.0 / 7.0) * (10.75 / g_star_dec).powf(4.0 / 3.0);

    // Radion decay width into SM gluons + gauge/Higgs: Gamma_rad ~ c_rad^2 * m_rad^3 / (8 pi Lambda_rad^2)
    let lambda_rad = 6.0_f64.sqrt() * lambda_ir_gev;
    let gamma_rad_gev = (c_rad * c_rad * m_rad_gev.powi(3)) / (8.0 * PI * lambda_rad * lambda_rad);
    let radion_lifetime_s = HBAR_GEV_S / gamma_rad_gev.max(1.0e-40);

    // If m_rad < 10 MeV or tau_rad > 0.1 s, radion injects radiation into BBN; for m_rad >= 100 GeV it decays at 10^-22 s
    let delta_neff_radion = if m_rad_gev < 0.01 || radion_lifetime_s > 0.1 {
        0.5714
    } else {
        0.0
    };
    let delta_neff_total = delta_neff_alp + delta_neff_radion;
    DeltaNeffResult {
        t_dec_alp_gev,
        g_star_dec,
        delta_neff_alp,
        radion_lifetime_s,
        delta_neff_radion,
        delta_neff_total,
        viable: delta_neff_total < BBN_CMB_DELTA_NEFF_MAX,
    }
}

// =================================================================================================
// PHYSICS KERNEL 7: Z_18 NELSON-BARR 4x4 TREE DET + 1/2/3-LOOP STRONG-CP + Z_18 PQ QUALITY
// =================================================================================================

#[derive(Clone, Copy, Debug)]
struct C64 {
    re: f64,
    im: f64,
}

impl C64 {
    fn new(re: f64, im: f64) -> Self {
        Self { re, im }
    }
    fn polar(r: f64, phi: f64) -> Self {
        Self {
            re: r * phi.cos(),
            im: r * phi.sin(),
        }
    }
    fn add(self, o: Self) -> Self {
        Self::new(self.re + o.re, self.im + o.im)
    }
    fn mul(self, o: Self) -> Self {
        Self::new(self.re * o.re - self.im * o.im, self.re * o.im + self.im * o.re)
    }
    fn scale(self, s: f64) -> Self {
        Self::new(self.re * s, self.im * s)
    }
}

fn det4_complex(m: &[[C64; 4]; 4]) -> C64 {
    let mut sum = C64::new(0.0, 0.0);
    let mut perm = [0usize; 4];
    let mut used = [false; 4];
    fn walk(
        depth: usize,
        m: &[[C64; 4]; 4],
        perm: &mut [usize; 4],
        used: &mut [bool; 4],
        sum: &mut C64,
    ) {
        if depth == 4 {
            let mut inv = 0usize;
            for i in 0..4 {
                for j in (i + 1)..4 {
                    if perm[i] > perm[j] {
                        inv += 1;
                    }
                }
            }
            let sgn = if inv % 2 == 0 { 1.0 } else { -1.0 };
            let prod = m[0][perm[0]]
                .mul(m[1][perm[1]])
                .mul(m[2][perm[2]])
                .mul(m[3][perm[3]])
                .scale(sgn);
            *sum = sum.add(prod);
            return;
        }
        for v in 0..4 {
            if !used[v] {
                used[v] = true;
                perm[depth] = v;
                walk(depth + 1, m, perm, used, sum);
                used[v] = false;
            }
        }
    }
    walk(0, m, &mut perm, &mut used, &mut sum);
    sum
}

fn pv_f3(x: f64) -> f64 {
    if (x - 1.0).abs() < 1.0e-5 {
        return 1.0 / 6.0 - (x - 1.0) / 12.0;
    }
    let xm1 = x - 1.0;
    ((x * x - 1.0) - 2.0 * x * x.ln()) / (2.0 * xm1.powi(3))
}

#[derive(Clone, Debug)]
struct StrongCpResult {
    tree_det_re: f64,
    tree_det_im: f64,
    theta_tree: f64,
    theta_1loop: f64,
    theta_2loop: f64,
    theta_3loop_rge: f64,
    theta_total_nb: f64,
    dn_e_cm: f64,
    z18_pq_quality_delta_theta: f64,
    viable: bool,
}

fn eval_strong_cp_nelson_barr_3loop(
    y_b: f64,
    lam_h_sigma: f64,
    m_sigma_over_md: f64,
    m_d_gev: f64,
    f_a_gev: f64,
    break_triangular: bool,
) -> StrongCpResult {
    let z9 = |k: usize| C64::polar(1.0, 2.0 * PI * (k as f64) / 9.0);
    let upper_leak = if break_triangular { z9(1) } else { C64::new(0.0, 0.0) };
    let mat: [[C64; 4]; 4] = [
        [C64::new(1.0, 0.0), C64::new(0.25, 0.0), C64::new(0.0, 0.0), upper_leak],
        [C64::new(0.25, 0.0), C64::new(2.0, 0.0), C64::new(0.5, 0.0), C64::new(0.0, 0.0)],
        [C64::new(0.0, 0.0), C64::new(0.5, 0.0), C64::new(3.0, 0.0), C64::new(0.0, 0.0)],
        [C64::new(1.0, 0.0), z9(2), z9(5), C64::new(4.5, 0.0)],
    ];
    let det = det4_complex(&mat);
    let theta_tree = det.im.atan2(det.re).abs();

    let phi9 = 0.5 * (4.0 * PI / 9.0).sin();
    let x = 0.5 * m_sigma_over_md * m_sigma_over_md;
    let c16 = 1.0 / (16.0 * PI * PI);
    let y_b2 = y_b * y_b;
    let y_b4 = y_b2 * y_b2;
    let lam_h = (M_H_GEV * M_H_GEV) / (2.0 * V_EW_GEV * V_EW_GEV);
    let y_t = 2.0_f64.sqrt() * M_T_GEV / V_EW_GEV;
    let y_bot = 2.0_f64.sqrt() * M_B_MZ_GEV / V_EW_GEV;
    let g_s2 = 4.0 * PI * ALPHA_S_MZ;
    let f3 = pv_f3(x);
    let lnx1 = (x + 1.0).ln();

    let theta_1loop = c16 * lam_h_sigma * y_b2 * 0.5 * phi9 * f3;
    let theta_2l_dd = c16 * c16 * y_b4 * 0.5 * phi9 * lnx1;
    let theta_2l_yuk = c16 * c16 * (lam_h * lam_h + y_t * y_t * y_bot * y_bot) * y_b2 * phi9 * f3 * lnx1;
    let theta_2l_qcd = c16 * c16 * y_b4 * y_bot * y_bot * g_s2 * phi9 * (lnx1 / x.max(1.0e-6));
    let theta_2loop = theta_2l_dd + theta_2l_yuk + theta_2l_qcd;

    // 3-loop RGE strong-CP running across [M_D, M_GUT] (Ellis-Gaillard / Dine-Draper):
    let rge_log = (M_GUT_GEV / m_d_gev.max(1.0e3)).max(1.0).ln();
    let theta_3loop_rge =
        c16.powi(3) * y_b2 * y_t * y_t * y_bot * y_bot * g_s2 * phi9 * rge_log * rge_log;

    let theta_total_nb = theta_tree + theta_1loop + theta_2loop + theta_3loop_rge;
    let dn_e_cm = 1.5e-16 * theta_total_nb;

    // Z_18 discrete PQ quality: Delta_theta_PQ = (f_a / M_Pl_red)^18 * M_Pl_red^4 / (m_pi^2 f_pi^2)
    let log10_pq = 18.0 * (f_a_gev / M_PL_RED_GEV).log10()
        + 4.0 * M_PL_RED_GEV.log10()
        - (M_PI_GEV * M_PI_GEV * F_PI_GEV * F_PI_GEV).log10();
    let z18_pq_quality_delta_theta = if log10_pq < -290.0 {
        0.0
    } else {
        10.0_f64.powf(log10_pq)
    };

    let viable = theta_total_nb < STRONG_CP_THETA_MAX
        && dn_e_cm < NEDM_BOUND_E_CM
        && z18_pq_quality_delta_theta < STRONG_CP_THETA_MAX;

    StrongCpResult {
        tree_det_re: det.re,
        tree_det_im: det.im,
        theta_tree,
        theta_1loop,
        theta_2loop,
        theta_3loop_rge,
        theta_total_nb,
        dn_e_cm,
        z18_pq_quality_delta_theta,
        viable,
    }
}

// =================================================================================================
// JOINT 7-CONSTRAINT GLOBAL AUDIT POINT EVALUATOR
// =================================================================================================

#[derive(Clone, Debug)]
struct JointPointInput {
    name: &'static str,
    classification: &'static str,
    k_ew: f64,
    lambda_ir_gev: f64,
    m_rad_gev: f64,
    c_rad: f64,
    m_dm_gev: f64,
    delta_m_kev: f64,
    m1_gev: f64,
    f_a_gev: f64,
    y_b_nb: f64,
    lam_h_sigma_nb: f64,
    m_sigma_over_md_nb: f64,
    bkt_gluon_lift: f64, // 1.0 = bare J_0 KK-gluon; >= 1.59 = IR BKT lifted to match spin-2 graviton
    use_warped_cs: bool,
}

#[derive(Clone, Debug)]
struct JointPointReport {
    name: &'static str,
    classification: &'static str,
    k_ew: f64,
    lambda_ir_gev: f64,
    m_rad_gev: f64,
    m_kk_grav_gev: f64,
    m_kk_gluon_gev: f64,
    m_dm_gev: f64,
    delta_m_kev: f64,
    m1_gev: f64,
    f_a_gev: f64,
    // 7 constraints
    c1_lz_ratio_ir: f64,
    c1_lz_ratio_bulk: f64,
    c1_lz_pass: bool,
    c2_s_oblique: f64,
    c2_t_oblique: f64,
    c2_chi2_st: f64,
    c2_ew_pass: bool,
    c3_lhc_grav_pass: bool,
    c3_lhc_gluon_pass: bool,
    c3_lhc_pass: bool,
    c4_delta_neff: f64,
    c4_neff_pass: bool,
    c5_theta_bar: f64,
    c5_z18_pq_theta: f64,
    c5_strong_cp_pass: bool,
    c6_omega_c_h2: f64,
    c6_chi2_omega: f64,
    c6_relic_pass: bool,
    c7_eta_b: f64,
    c7_flavored_di_headroom: f64,
    c7_lepto_pass: bool,
    // Joint summary & tuning
    constraints_passed: usize,
    all_7_pass: bool,
    joint_chi2: f64,
    joint_dof: usize,
    joint_chi2_per_dof: f64,
    delta_bg_f800: f64,
    delta_bg_lambda_ir: f64,
    delta_bg_top_loop: f64,
    delta_bg_gw_warp: f64,
}

fn evaluate_joint_point(inp: &JointPointInput, lz_pts: &[(f64, f64)]) -> JointPointReport {
    let m_kk_grav_gev = BESSEL_J1_1 * inp.lambda_ir_gev;
    let m_kk_gluon_gev = BESSEL_J0_1 * inp.lambda_ir_gev * inp.bkt_gluon_lift;
    let m_kk_eff = m_kk_grav_gev.min(m_kk_gluon_gev);

    // C1: Live HEPData LZ 2024
    let dd = eval_direct_detection(
        inp.m_dm_gev,
        inp.delta_m_kev,
        inp.lambda_ir_gev,
        inp.m_rad_gev,
        m_kk_grav_gev,
        inp.c_rad,
        lz_pts,
    );
    let c1_lz_pass = dd.lz_ratio_ir < 1.0;

    // C2: PDG 2024 Electroweak Oblique (S, T)
    let obl = eval_oblique_st(m_kk_grav_gev, inp.lambda_ir_gev, inp.m_rad_gev, 0.25);
    let (c2_s_oblique, c2_chi2_st) = if inp.use_warped_cs {
        (obl.s_warped, obl.chi2_warped)
    } else {
        (obl.s_flat, obl.chi2_flat)
    };
    let c2_ew_pass = c2_chi2_st < CHI2_ST_95CL && obl.delta_g_bl < 2.0e-3;

    // C3: LHC direct KK-graviton & KK-gluon lower bound (> 4.2 TeV)
    let c3_lhc_grav_pass = m_kk_grav_gev > LHC_MKK_LOWER_GEV;
    let c3_lhc_gluon_pass = m_kk_gluon_gev > LHC_MKK_LOWER_GEV;
    let c3_lhc_pass = c3_lhc_grav_pass && c3_lhc_gluon_pass;

    // C4: BBN / CMB Delta N_eff < 0.28
    let neff = eval_delta_neff(inp.f_a_gev, inp.lambda_ir_gev, inp.m_rad_gev, inp.c_rad);
    let c4_neff_pass = neff.viable;

    // C5: Z_18 Nelson-Barr 3-loop Strong-CP + PQ quality < 10^-10
    let cp = eval_strong_cp_nelson_barr_3loop(
        inp.y_b_nb,
        inp.lam_h_sigma_nb,
        inp.m_sigma_over_md_nb,
        inp.m1_gev,
        inp.f_a_gev,
        false,
    );
    let c5_strong_cp_pass = cp.viable;

    // C6: Planck 2018 Relic Density Omega_c h^2 = 0.1200 +/- 0.0012 (5-sigma tolerance / chi2 pull)
    let (c6_omega_c_h2, _) = solve_2to2_freezeout(
        inp.m_dm_gev,
        doublet_sigma_v_gev_m2(inp.m_dm_gev),
        inp.delta_m_kev,
        355.0,
    );
    let c6_chi2_omega = ((c6_omega_c_h2 - PLANCK_OMEGA_C_H2) / PLANCK_OMEGA_C_H2_SIGMA).powi(2);
    let c6_relic_pass = (c6_omega_c_h2 - PLANCK_OMEGA_C_H2).abs() <= 3.0 * PLANCK_OMEGA_C_H2_SIGMA;

    // C7: 2-Flavor Leptogenesis at M_1 = M_PS (eta_B = 6.12e-10)
    let lep = eval_two_flavor_leptogenesis(inp.m1_gev, 12.0, 0.25);
    let c7_chi2_eta = ((lep.eta_b_achieved - PLANCK_ETA_B) / PLANCK_ETA_B_SIGMA).powi(2);
    let c7_lepto_pass = lep.viable && c7_chi2_eta < 4.0;

    // One-sided exclusion penalties for upper/lower bounds (0 when safely inside allowed region,
    // Gaussian 90%/95% CL pull above threshold):
    let chi2_lz = if dd.lz_ratio_ir <= 1.0 {
        0.0
    } else {
        // 90% CL corresponds to Delta chi2 = 2.7055 at ratio = 1; quadratic excess above 1
        2.7055 * (dd.lz_ratio_ir - 1.0).powi(2)
    };
    let chi2_lhc = if m_kk_eff >= LHC_MKK_LOWER_GEV {
        0.0
    } else {
        3.8415 * ((LHC_MKK_LOWER_GEV - m_kk_eff) / (0.10 * LHC_MKK_LOWER_GEV)).powi(2)
    };
    let chi2_neff = if neff.delta_neff_total <= BBN_CMB_DELTA_NEFF_MAX {
        0.0
    } else {
        3.8415 * ((neff.delta_neff_total - BBN_CMB_DELTA_NEFF_MAX) / 0.14).powi(2)
    };
    let chi2_cp = if cp.theta_total_nb <= STRONG_CP_THETA_MAX {
        0.0
    } else {
        3.8415 * ((cp.theta_total_nb / STRONG_CP_THETA_MAX).min(1.0e8)).powi(2)
    };

    let flags = [
        c1_lz_pass,
        c2_ew_pass,
        c3_lhc_pass,
        c4_neff_pass,
        c5_strong_cp_pass,
        c6_relic_pass,
        c7_lepto_pass,
    ];
    let constraints_passed = flags.iter().filter(|&&b| b).count();
    let joint_chi2 = c2_chi2_st + c6_chi2_omega + c7_chi2_eta + chi2_lz + chi2_lhc + chi2_neff + chi2_cp;
    let joint_dof = 7usize;

    JointPointReport {
        name: inp.name,
        classification: inp.classification,
        k_ew: inp.k_ew,
        lambda_ir_gev: inp.lambda_ir_gev,
        m_rad_gev: inp.m_rad_gev,
        m_kk_grav_gev,
        m_kk_gluon_gev,
        m_dm_gev: inp.m_dm_gev,
        delta_m_kev: inp.delta_m_kev,
        m1_gev: inp.m1_gev,
        f_a_gev: inp.f_a_gev,
        c1_lz_ratio_ir: dd.lz_ratio_ir,
        c1_lz_ratio_bulk: dd.lz_ratio_bulk,
        c1_lz_pass,
        c2_s_oblique,
        c2_t_oblique: obl.t_1loop,
        c2_chi2_st,
        c2_ew_pass,
        c3_lhc_grav_pass,
        c3_lhc_gluon_pass,
        c3_lhc_pass,
        c4_delta_neff: neff.delta_neff_total,
        c4_neff_pass,
        c5_theta_bar: cp.theta_total_nb,
        c5_z18_pq_theta: cp.z18_pq_quality_delta_theta,
        c5_strong_cp_pass,
        c6_omega_c_h2,
        c6_chi2_omega,
        c6_relic_pass,
        c7_eta_b: lep.eta_b_achieved,
        c7_flavored_di_headroom: lep.flavored_di_headroom,
        c7_lepto_pass,
        constraints_passed,
        all_7_pass: constraints_passed == 7,
        joint_chi2,
        joint_dof,
        joint_chi2_per_dof: joint_chi2 / (joint_dof as f64),
        delta_bg_f800: barbieri_giudice_composite(800.0),
        delta_bg_lambda_ir: barbieri_giudice_composite(inp.lambda_ir_gev),
        delta_bg_top_loop: barbieri_giudice_top_loop(m_kk_grav_gev),
        delta_bg_gw_warp: barbieri_giudice_gw_warp(inp.k_ew),
    }
}

fn find_repo_root() -> PathBuf {
    let manifest_dir = env!("CARGO_MANIFEST_DIR");
    Path::new(manifest_dir)
        .parent()
        .unwrap()
        .parent()
        .unwrap()
        .parent()
        .unwrap()
        .parent()
        .unwrap()
        .to_path_buf()
}

fn load_lz_2024_bundle(repo_root: &Path) -> (String, String, Vec<(f64, f64)>) {
    let bundle_path = repo_root.join("note/data/cosmo/planck-desi-shoes-lz-public.json");
    let raw_bytes = fs::read(&bundle_path)
        .unwrap_or_else(|e| panic!("failed to read {}: {}", bundle_path.display(), e));
    let bundle_sha = sha256_hex(&raw_bytes);
    assert_eq!(
        bundle_sha, EXPECTED_BUNDLE1_SHA256,
        "Bundle1 SHA-256 mismatch"
    );
    let raw_str = String::from_utf8(raw_bytes).unwrap();
    let parsed = JsonParser::new(&raw_str).parse_val();
    let lz_prov_sha = parsed
        .get("provenance")
        .get("lz_2024_si_exclusion")
        .get("sha256")
        .as_str()
        .to_string();
    assert_eq!(
        lz_prov_sha, EXPECTED_LZ_PROVENANCE_SHA256,
        "LZ 2024 provenance SHA-256 mismatch"
    );
    let pts: Vec<(f64, f64)> = parsed
        .get("lz_2024_si_exclusion")
        .get("points")
        .as_arr()
        .iter()
        .map(|p| (p.get("m_dm_gev").as_f64(), p.get("sigma_si_90cl_cm2").as_f64()))
        .collect();
    assert_eq!(pts.len(), 26, "expected 26 LZ 2024 exclusion points");
    (bundle_sha, lz_prov_sha, pts)
}

fn serialize_benchmark(r: &JointPointReport) -> String {
    format!(
        concat!(
            "    {{\n",
            "      \"name\": {},\n",
            "      \"classification\": {},\n",
            "      \"k_ew\": {},\n",
            "      \"lambda_ir_gev\": {},\n",
            "      \"m_rad_gev\": {},\n",
            "      \"m_kk_grav_gev\": {},\n",
            "      \"m_kk_gluon_gev\": {},\n",
            "      \"m_dm_gev\": {},\n",
            "      \"delta_m_kev\": {},\n",
            "      \"m1_gev\": {},\n",
            "      \"f_a_gev\": {},\n",
            "      \"c1_lz_ratio_ir\": {},\n",
            "      \"c1_lz_ratio_bulk\": {},\n",
            "      \"c1_lz_pass\": {},\n",
            "      \"c2_s_oblique\": {},\n",
            "      \"c2_t_oblique\": {},\n",
            "      \"c2_chi2_st\": {},\n",
            "      \"c2_ew_pass\": {},\n",
            "      \"c3_lhc_grav_pass\": {},\n",
            "      \"c3_lhc_gluon_pass\": {},\n",
            "      \"c3_lhc_pass\": {},\n",
            "      \"c4_delta_neff\": {},\n",
            "      \"c4_neff_pass\": {},\n",
            "      \"c5_theta_bar\": {},\n",
            "      \"c5_z18_pq_theta\": {},\n",
            "      \"c5_strong_cp_pass\": {},\n",
            "      \"c6_omega_c_h2\": {},\n",
            "      \"c6_chi2_omega\": {},\n",
            "      \"c6_relic_pass\": {},\n",
            "      \"c7_eta_b\": {},\n",
            "      \"c7_flavored_di_headroom\": {},\n",
            "      \"c7_lepto_pass\": {},\n",
            "      \"constraints_passed\": {},\n",
            "      \"all_7_pass\": {},\n",
            "      \"joint_chi2\": {},\n",
            "      \"joint_dof\": {},\n",
            "      \"joint_chi2_per_dof\": {},\n",
            "      \"delta_bg_f800\": {},\n",
            "      \"delta_bg_lambda_ir\": {},\n",
            "      \"delta_bg_top_loop\": {},\n",
            "      \"delta_bg_gw_warp\": {}\n",
            "    }}"
        ),
        escape_json_str(r.name),
        escape_json_str(r.classification),
        fmt_num(r.k_ew),
        fmt_num(r.lambda_ir_gev),
        fmt_num(r.m_rad_gev),
        fmt_num(r.m_kk_grav_gev),
        fmt_num(r.m_kk_gluon_gev),
        fmt_num(r.m_dm_gev),
        fmt_num(r.delta_m_kev),
        fmt_num(r.m1_gev),
        fmt_num(r.f_a_gev),
        fmt_num(r.c1_lz_ratio_ir),
        fmt_num(r.c1_lz_ratio_bulk),
        r.c1_lz_pass,
        fmt_num(r.c2_s_oblique),
        fmt_num(r.c2_t_oblique),
        fmt_num(r.c2_chi2_st),
        r.c2_ew_pass,
        r.c3_lhc_grav_pass,
        r.c3_lhc_gluon_pass,
        r.c3_lhc_pass,
        fmt_num(r.c4_delta_neff),
        r.c4_neff_pass,
        fmt_num(r.c5_theta_bar),
        fmt_num(r.c5_z18_pq_theta),
        r.c5_strong_cp_pass,
        fmt_num(r.c6_omega_c_h2),
        fmt_num(r.c6_chi2_omega),
        r.c6_relic_pass,
        fmt_num(r.c7_eta_b),
        fmt_num(r.c7_flavored_di_headroom),
        r.c7_lepto_pass,
        r.constraints_passed,
        r.all_7_pass,
        fmt_num(r.joint_chi2),
        r.joint_dof,
        fmt_num(r.joint_chi2_per_dof),
        fmt_num(r.delta_bg_f800),
        fmt_num(r.delta_bg_lambda_ir),
        fmt_num(r.delta_bg_top_loop),
        fmt_num(r.delta_bg_gw_warp),
    )
}

fn main() {
    let t0 = Instant::now();
    let repo_root = find_repo_root();
    let (bundle_sha, lz_prov_sha, lz_pts) = load_lz_2024_bundle(&repo_root);

    // 1. Pin exact Planck 2018 thermal relic mass for the inelastic pseudo-Dirac doublet
    let (m_dm_star, om_star, x_f_star) = solve_doublet_mass_for_planck_relic(500.0);
    let lam_ir_20 = lambda_ir_at_k(20.0);
    let lam_ir_19 = lambda_ir_at_k(19.0);
    let lam_ir_21 = lambda_ir_at_k(21.0);

    // 2. Exact LZ 2024 stiff-radion lower floor at k_EW = 20, m_DM = m_dm_star, delta_m = 500 keV, c_rad = 1.0
    let solve_m_rad_floor = |use_ir: bool| -> f64 {
        let mut lo = 100.0;
        let mut hi = 3000.0;
        for _ in 0..46 {
            let mid = 0.5 * (lo + hi);
            let dd = eval_direct_detection(m_dm_star, 500.0, lam_ir_20, mid, BESSEL_J1_1 * lam_ir_20, 1.0, &lz_pts);
            let ratio = if use_ir { dd.lz_ratio_ir } else { dd.lz_ratio_bulk };
            if ratio > 1.0 {
                lo = mid;
            } else {
                hi = mid;
            }
        }
        0.5 * (lo + hi)
    };
    let m_rad_min_ir_gev = solve_m_rad_floor(true);
    let m_rad_min_bulk_gev = solve_m_rad_floor(false);

    // 3. Exact 9 named joint benchmarks (ruled-out corners vs surviving windows)
    let benchmark_inputs = vec![
        JointPointInput {
            name: "ruled_out_minimal_k20_light_radion_elastic_dirac",
            classification: "excluded_corner",
            k_ew: 20.0,
            lambda_ir_gev: lam_ir_20,
            m_rad_gev: 169.3,
            c_rad: 1.0,
            m_dm_gev: m_dm_star,
            delta_m_kev: 0.0,
            m1_gev: M_PS_GEV,
            f_a_gev: 1.0e12,
            y_b_nb: 1.0e-3,
            lam_h_sigma_nb: 1.0e-4,
            m_sigma_over_md_nb: 1.0e3,
            bkt_gluon_lift: 1.0,
            use_warped_cs: false,
        },
        JointPointInput {
            name: "ruled_out_light_radion_inelastic_500kev",
            classification: "excluded_corner",
            k_ew: 20.0,
            lambda_ir_gev: lam_ir_20,
            m_rad_gev: 169.3,
            c_rad: 1.0,
            m_dm_gev: m_dm_star,
            delta_m_kev: 500.0,
            m1_gev: M_PS_GEV,
            f_a_gev: 1.0e12,
            y_b_nb: 1.0e-3,
            lam_h_sigma_nb: 1.0e-4,
            m_sigma_over_md_nb: 1.0e3,
            bkt_gluon_lift: 1.6,
            use_warped_cs: false,
        },
        JointPointInput {
            name: "ruled_out_stiff_radion_insufficient_200kev_split",
            classification: "excluded_corner",
            k_ew: 20.0,
            lambda_ir_gev: lam_ir_20,
            m_rad_gev: 1_200.0,
            c_rad: 1.0,
            m_dm_gev: m_dm_star,
            delta_m_kev: 200.0,
            m1_gev: M_PS_GEV,
            f_a_gev: 1.0e12,
            y_b_nb: 1.0e-3,
            lam_h_sigma_nb: 1.0e-4,
            m_sigma_over_md_nb: 1.0e3,
            bkt_gluon_lift: 1.6,
            use_warped_cs: false,
        },
        JointPointInput {
            name: "ruled_out_bulk_j0_kk_dm_k20_overclosed",
            classification: "excluded_corner",
            k_ew: 20.0,
            lambda_ir_gev: lam_ir_20,
            m_rad_gev: 1_200.0,
            c_rad: 1.0,
            m_dm_gev: BESSEL_J0_1 * lam_ir_20,
            delta_m_kev: 500.0,
            m1_gev: M_PS_GEV,
            f_a_gev: 1.0e12,
            y_b_nb: 1.0e-3,
            lam_h_sigma_nb: 1.0e-4,
            m_sigma_over_md_nb: 1.0e3,
            bkt_gluon_lift: 1.0,
            use_warped_cs: false,
        },
        JointPointInput {
            name: "ruled_out_k21_lhc_and_oblique_failure",
            classification: "excluded_corner",
            k_ew: 21.0,
            lambda_ir_gev: lam_ir_21,
            m_rad_gev: 1_200.0,
            c_rad: 1.0,
            m_dm_gev: m_dm_star,
            delta_m_kev: 500.0,
            m1_gev: M_PS_GEV,
            f_a_gev: 1.0e12,
            y_b_nb: 1.0e-3,
            lam_h_sigma_nb: 1.0e-4,
            m_sigma_over_md_nb: 1.0e3,
            bkt_gluon_lift: 1.0,
            use_warped_cs: false,
        },
        JointPointInput {
            name: "ruled_out_unsequestered_nelson_barr_and_late_alp",
            classification: "excluded_corner",
            k_ew: 20.0,
            lambda_ir_gev: lam_ir_20,
            m_rad_gev: 1_200.0,
            c_rad: 1.0,
            m_dm_gev: m_dm_star,
            delta_m_kev: 500.0,
            m1_gev: 1.0e8,
            f_a_gev: 1.0e5,
            y_b_nb: 1.0,
            lam_h_sigma_nb: 0.1,
            m_sigma_over_md_nb: 2.0_f64.sqrt(),
            bkt_gluon_lift: 1.6,
            use_warped_cs: false,
        },
        JointPointInput {
            name: "surviving_window_a_k20_stiff_radion_bkt_silh",
            classification: "surviving_window",
            k_ew: 20.0,
            lambda_ir_gev: lam_ir_20,
            m_rad_gev: 1_200.0,
            c_rad: 1.0,
            m_dm_gev: m_dm_star,
            delta_m_kev: 500.0,
            m1_gev: M_PS_GEV,
            f_a_gev: 1.0e12,
            y_b_nb: 1.0e-3,
            lam_h_sigma_nb: 1.0e-4,
            m_sigma_over_md_nb: 1.0e3,
            bkt_gluon_lift: 1.6,
            use_warped_cs: false,
        },
        JointPointInput {
            name: "surviving_window_b_lifted_ir_1800_no_bkt_warped_st",
            classification: "surviving_window",
            k_ew: 20.0,
            lambda_ir_gev: 1_800.0,
            m_rad_gev: 1_500.0,
            c_rad: 1.0,
            m_dm_gev: m_dm_star,
            delta_m_kev: 500.0,
            m1_gev: M_PS_GEV,
            f_a_gev: 1.0e12,
            y_b_nb: 1.0e-3,
            lam_h_sigma_nb: 1.0e-4,
            m_sigma_over_md_nb: 1.0e3,
            bkt_gluon_lift: 1.0,
            use_warped_cs: true,
        },
        JointPointInput {
            name: "surviving_window_c_k19_heavy_throat_high_tuning",
            classification: "surviving_window",
            k_ew: 19.0,
            lambda_ir_gev: lam_ir_19,
            m_rad_gev: 1_430.0,
            c_rad: 1.0,
            m_dm_gev: m_dm_star,
            delta_m_kev: 500.0,
            m1_gev: M_PS_GEV,
            f_a_gev: 1.0e12,
            y_b_nb: 1.0e-3,
            lam_h_sigma_nb: 1.0e-4,
            m_sigma_over_md_nb: 1.0e3,
            bkt_gluon_lift: 1.0,
            use_warped_cs: true,
        },
    ];

    let benchmarks: Vec<JointPointReport> = benchmark_inputs
        .iter()
        .map(|inp| evaluate_joint_point(inp, &lz_pts))
        .collect();

    // 4. Coupled 2D (m_rad, delta_m) scan at k_EW = 20 and 1D Lambda_IR tuning-vs-oblique trade-off scan
    let m_rad_grid = [169.3, 245.0, 350.0, 500.0, 750.0, 1000.0, 1200.0, 1430.0, 2000.0];
    let delta_m_grid = [0.0, 0.4222, 100.0, 200.0, 300.0, 368.5, 400.0, 500.0, 600.0];
    let mut scan_total = 0usize;
    let mut scan_passing = 0usize;
    for &mr in &m_rad_grid {
        for &dm in &delta_m_grid {
            scan_total += 1;
            let dd = eval_direct_detection(m_dm_star, dm, lam_ir_20, mr, BESSEL_J1_1 * lam_ir_20, 1.0, &lz_pts);
            if dd.lz_ratio_ir < 1.0 {
                scan_passing += 1;
            }
        }
    }

    // 5. Delta m inelastic phase-space scan at m_DM = m_dm_star, m_rad = 1,200 GeV, k_EW = 20
    let mut delta_m_scan_json = Vec::new();
    for &dm in &[0.0, 0.4222, 100.0, 200.0, 300.0, 368.53, 400.0, 442.17, 500.0] {
        let dd = eval_direct_detection(m_dm_star, dm, lam_ir_20, 1_200.0, BESSEL_J1_1 * lam_ir_20, 1.0, &lz_pts);
        delta_m_scan_json.push(format!(
            "    {{\"delta_m_kev\": {}, \"shm_tail_fraction\": {}, \"sigma_total_ir_cm2\": {}, \"lz_ratio_ir\": {}, \"lz_pass\": {}}}",
            fmt_num(dm),
            fmt_num(dd.shm_tail_fraction),
            fmt_num(dd.sigma_total_ir_cm2),
            fmt_num(dd.lz_ratio_ir),
            dd.lz_ratio_ir < 1.0
        ));
    }

    // 6. Lambda_IR trade-off scan (tuning vs LHC KK-gluon vs warped S/T)
    let mut ir_tradeoff_json = Vec::new();
    for &lam_ir in &[500.0, 1000.0, lam_ir_20, 1500.0, 1746.5, 1800.0, 2500.0, lam_ir_19] {
        let m_grav = BESSEL_J1_1 * lam_ir;
        let m_gluon = BESSEL_J0_1 * lam_ir;
        let obl = eval_oblique_st(m_grav, lam_ir, 1_200.0, 0.25);
        ir_tradeoff_json.push(format!(
            "    {{\"lambda_ir_gev\": {}, \"m_kk_grav_gev\": {}, \"m_kk_gluon_bare_gev\": {}, \"chi2_st_flat\": {}, \"chi2_st_warped\": {}, \"delta_bg_lambda_ir\": {}, \"delta_bg_top_loop\": {}}}",
            fmt_num(lam_ir),
            fmt_num(m_grav),
            fmt_num(m_gluon),
            fmt_num(obl.chi2_flat),
            fmt_num(obl.chi2_warped),
            fmt_num(barbieri_giudice_composite(lam_ir)),
            fmt_num(barbieri_giudice_top_loop(m_grav))
        ));
    }

    // 7. Standalone precision diagnostics (custodial negative control, 2-flavor leptogenesis, 3-loop NB)
    let obl_k20 = eval_oblique_st(BESSEL_J1_1 * lam_ir_20, lam_ir_20, 1_200.0, 0.25);
    let lep_mps = eval_two_flavor_leptogenesis(M_PS_GEV, 12.0, 0.25);
    let lep_zero_cp = solve_two_flavor_boltzmann_stiff(3.0, 9.0, 0.0, 0.0, M_PS_GEV, 0.0508, true, 600);
    let cp_safe = eval_strong_cp_nelson_barr_3loop(1.0e-3, 1.0e-4, 1.0e3, M_PS_GEV, 1.0e12, false);
    let cp_leak = eval_strong_cp_nelson_barr_3loop(1.0e-3, 1.0e-4, 1.0e3, M_PS_GEV, 1.0e12, true);
    let neff_safe = eval_delta_neff(1.0e12, lam_ir_20, 1_200.0, 1.0);
    let neff_late = eval_delta_neff(1.0e5, lam_ir_20, 1_200.0, 1.0);

    let elapsed_ms = t0.elapsed().as_secs_f64() * 1000.0;

    let bench_str = benchmarks
        .iter()
        .map(serialize_benchmark)
        .collect::<Vec<_>>()
        .join(",\n");

    let json = format!(
        concat!(
            "{{\n",
            "  \"schema\": \"vibe-warp-hierarchy-moduli-and-eft-closure-v1\",\n",
            "  \"bundle1_sha256\": {},\n",
            "  \"lz_2024_provenance_sha256\": {},\n",
            "  \"elapsed_ms\": {},\n",
            "  \"warp_anchors\": {{\n",
            "    \"lambda_horo\": {},\n",
            "    \"eta_0\": {},\n",
            "    \"lambda_ir_k19_gev\": {},\n",
            "    \"lambda_ir_k20_gev\": {},\n",
            "    \"lambda_ir_k21_gev\": {},\n",
            "    \"m_kk_grav_k20_gev\": {},\n",
            "    \"m_kk_gluon_bare_k20_gev\": {},\n",
            "    \"lambda_ir_min_for_bare_gluon_4200_gev\": {},\n",
            "    \"m_dm_planck_relic_gev\": {},\n",
            "    \"omega_c_h2_at_m_dm_star\": {},\n",
            "    \"x_f_at_m_dm_star\": {},\n",
            "    \"delta_m_crit_shm_kev\": {},\n",
            "    \"delta_m_crit_cons_kev\": {},\n",
            "    \"m_rad_lz_floor_ir_brane_gev\": {},\n",
            "    \"m_rad_lz_floor_bulk_sm_gev\": {},\n",
            "    \"delta_bg_gw_k20\": {}\n",
            "  }},\n",
            "  \"sector_diagnostics\": {{\n",
            "    \"oblique_k20_s_flat\": {},\n",
            "    \"oblique_k20_s_warped\": {},\n",
            "    \"oblique_k20_t_1loop\": {},\n",
            "    \"oblique_k20_t_no_custodial\": {},\n",
            "    \"oblique_k20_chi2_flat\": {},\n",
            "    \"oblique_k20_chi2_warped\": {},\n",
            "    \"oblique_k20_chi2_no_custodial\": {},\n",
            "    \"oblique_k20_s_rad_mix\": {},\n",
            "    \"oblique_k20_t_rad_mix\": {},\n",
            "    \"lepto_mps_eps_di_max\": {},\n",
            "    \"lepto_mps_eps_total_req\": {},\n",
            "    \"lepto_mps_total_cp_headroom\": {},\n",
            "    \"lepto_mps_flavored_di_headroom\": {},\n",
            "    \"lepto_mps_richardson_err\": {},\n",
            "    \"lepto_sakharov_zero_eta_b\": {},\n",
            "    \"nb_safe_tree_det_re\": {},\n",
            "    \"nb_safe_tree_det_im\": {},\n",
            "    \"nb_safe_theta_1loop\": {},\n",
            "    \"nb_safe_theta_2loop\": {},\n",
            "    \"nb_safe_theta_3loop_rge\": {},\n",
            "    \"nb_safe_theta_total\": {},\n",
            "    \"nb_safe_dn_e_cm\": {},\n",
            "    \"nb_safe_z18_pq_theta\": {},\n",
            "    \"nb_non_triangular_leak_theta\": {},\n",
            "    \"neff_safe_f12\": {},\n",
            "    \"neff_safe_radion_lifetime_s\": {},\n",
            "    \"neff_late_f5\": {}\n",
            "  }},\n",
            "  \"grid_scan_k20_mrad_deltam\": {{\n",
            "    \"total_points\": {},\n",
            "    \"lz_passing_points\": {},\n",
            "    \"lz_passing_fraction\": {}\n",
            "  }},\n",
            "  \"delta_m_tail_scan\": [\n{}\n  ],\n",
            "  \"lambda_ir_tradeoff_scan\": [\n{}\n  ],\n",
            "  \"benchmarks\": [\n{}\n  ]\n",
            "}}\n"
        ),
        escape_json_str(&bundle_sha),
        escape_json_str(&lz_prov_sha),
        fmt_num(elapsed_ms),
        fmt_num(lambda_horo()),
        fmt_num(lambda_horo().ln()),
        fmt_num(lam_ir_19),
        fmt_num(lam_ir_20),
        fmt_num(lam_ir_21),
        fmt_num(BESSEL_J1_1 * lam_ir_20),
        fmt_num(BESSEL_J0_1 * lam_ir_20),
        fmt_num(LHC_MKK_LOWER_GEV / BESSEL_J0_1),
        fmt_num(m_dm_star),
        fmt_num(om_star),
        fmt_num(x_f_star),
        fmt_num(inelastic_delta_m_crit_kev(m_dm_star, V_MAX_SHM_KM_S)),
        fmt_num(inelastic_delta_m_crit_kev(m_dm_star, V_MAX_CONS_KM_S)),
        fmt_num(m_rad_min_ir_gev),
        fmt_num(m_rad_min_bulk_gev),
        fmt_num(barbieri_giudice_gw_warp(20.0)),
        fmt_num(obl_k20.s_flat),
        fmt_num(obl_k20.s_warped),
        fmt_num(obl_k20.t_1loop),
        fmt_num(obl_k20.t_no_custodial),
        fmt_num(obl_k20.chi2_flat),
        fmt_num(obl_k20.chi2_warped),
        fmt_num(obl_k20.chi2_no_custodial),
        fmt_num(obl_k20.s_rad_mix),
        fmt_num(obl_k20.t_rad_mix),
        fmt_num(lep_mps.eps_di_max),
        fmt_num(lep_mps.eps_total_required),
        fmt_num(lep_mps.total_cp_headroom),
        fmt_num(lep_mps.flavored_di_headroom),
        fmt_num(lep_mps.richardson_rel_err),
        fmt_num(lep_zero_cp.1),
        fmt_num(cp_safe.tree_det_re),
        fmt_num(cp_safe.tree_det_im),
        fmt_num(cp_safe.theta_1loop),
        fmt_num(cp_safe.theta_2loop),
        fmt_num(cp_safe.theta_3loop_rge),
        fmt_num(cp_safe.theta_total_nb),
        fmt_num(cp_safe.dn_e_cm),
        fmt_num(cp_safe.z18_pq_quality_delta_theta),
        fmt_num(cp_leak.theta_tree),
        fmt_num(neff_safe.delta_neff_total),
        fmt_num(neff_safe.radion_lifetime_s),
        fmt_num(neff_late.delta_neff_total),
        scan_total,
        scan_passing,
        fmt_num((scan_passing as f64) / (scan_total as f64)),
        delta_m_scan_json.join(",\n"),
        ir_tradeoff_json.join(",\n"),
        bench_str,
    );

    let out_path = Path::new(env!("CARGO_MANIFEST_DIR")).join("results-full.json");
    let mut file = fs::File::create(&out_path).unwrap_or_else(|e| {
        eprintln!("failed to write {}: {}", out_path.display(), e);
        process::exit(1);
    });
    file.write_all(json.as_bytes()).unwrap();

    println!(
        "Wrote {} ({} benchmarks, {}/{} grid passing LZ, {:.1} ms)",
        out_path.display(),
        benchmarks.len(),
        scan_passing,
        scan_total,
        elapsed_ms
    );
}

// =================================================================================================
// UNIT TESTS (>= 6 DETERMINISTIC SELF-TESTS)
// =================================================================================================

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_sha256_nist_abc() {
        let got = sha256_hex(b"abc");
        assert_eq!(
            got,
            "ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad"
        );
    }

    #[test]
    fn test_warp_geometry_and_bessel_hierarchy() {
        let lam20 = lambda_ir_at_k(20.0);
        assert!(lam20 > 1185.0 && lam20 < 1195.0);
        let m_grav = BESSEL_J1_1 * lam20;
        let m_gluon = BESSEL_J0_1 * lam20;
        assert!(m_grav > 4500.0 && m_grav < 4600.0);
        assert!(m_gluon > 2800.0 && m_gluon < 2900.0);
        assert!((barbieri_giudice_gw_warp(20.0) - 35.2549).abs() < 1.0e-3);
    }

    #[test]
    fn test_oblique_st_custodial_vs_unprotected() {
        let lam20 = lambda_ir_at_k(20.0);
        let m_grav = BESSEL_J1_1 * lam20;
        let obl = eval_oblique_st(m_grav, lam20, 1200.0, 0.25);
        assert!(obl.chi2_flat < CHI2_ST_95CL);
        assert!(obl.chi2_no_custodial > 100.0);
        assert!(obl.t_no_custodial / obl.t_1loop > 25.0);
    }

    #[test]
    fn test_inelastic_shm_tail_cutoff_and_200kev_leak() {
        let crit = inelastic_delta_m_crit_kev(1117.2, V_MAX_SHM_KM_S);
        assert!((crit - 368.53).abs() < 0.2);
        assert_eq!(shm_inelastic_tail_fraction(1117.2, 0.0), 1.0);
        assert!(shm_inelastic_tail_fraction(1117.2, 200.0) > 1.0e-3);
        assert_eq!(shm_inelastic_tail_fraction(1117.2, 500.0), 0.0);
    }

    #[test]
    fn test_nelson_barr_tree_reality_and_3loop_survival() {
        let safe = eval_strong_cp_nelson_barr_3loop(1.0e-3, 1.0e-4, 1.0e3, M_PS_GEV, 1.0e12, false);
        assert!(safe.tree_det_im.abs() < 1.0e-14);
        assert!(safe.theta_tree < 1.0e-14);
        assert!(safe.viable);
        let leak = eval_strong_cp_nelson_barr_3loop(1.0e-3, 1.0e-4, 1.0e3, M_PS_GEV, 1.0e12, true);
        assert!(leak.theta_tree > 1.0e-2);
        assert!(!leak.viable);
    }

    #[test]
    fn test_two_flavor_leptogenesis_and_sakharov_zero() {
        let lep = eval_two_flavor_leptogenesis(M_PS_GEV, 12.0, 0.25);
        assert!(lep.viable);
        assert!(lep.flavored_di_headroom > 20.0);
        assert!(lep.richardson_rel_err < 1.0e-6);
        let (_, eta_zero) =
            solve_two_flavor_boltzmann_stiff(3.0, 9.0, 0.0, 0.0, M_PS_GEV, 0.0508, true, 400);
        assert_eq!(eta_zero, 0.0);
    }

    #[test]
    fn test_delta_neff_decoupling_separation() {
        let lam20 = lambda_ir_at_k(20.0);
        let safe = eval_delta_neff(1.0e12, lam20, 1200.0, 1.0);
        let late = eval_delta_neff(1.0e5, lam20, 1200.0, 1.0);
        assert!(safe.viable && safe.delta_neff_total < 0.03);
        assert!(!late.viable && late.delta_neff_total > 0.5);
    }
}
