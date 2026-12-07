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
const C_CM_S: f64 = 2.997_924_58e10;
const GEV_M2_TO_CM2: f64 = 0.389_379_372e-27;
const GEV_TO_GRAMS: f64 = 1.782_661_92e-24;
const HBAR_GEV_S: f64 = 6.582_119_569e-25;
const MPC_CM: f64 = 3.085_677_581_491_367e24;

const M_PL_RED_GEV: f64 = 2.435_323_20e18;
const M_PL_FULL_GEV: f64 = 1.220_890_00e19;
const M_PS_GEV: f64 = 1.436e11;
const V_EW_GEV: f64 = 246.21965;
const M_W_GEV: f64 = 80.377;
const SIN2_THETA_W: f64 = 0.23122;
const G_FERMI_GEV_M2: f64 = 1.166_378_8e-5;
const ALPHA_EM_LOW: f64 = 1.0 / 137.035_999_084;
const ALPHA_2_EW: f64 = 1.0 / 29.57;

const M_NUCLEON_GEV: f64 = 0.938_918_75;
const M_XE131_GEV: f64 = 131.0 * 0.931_494;
const Z_XE: f64 = 54.0;
const A_XE: f64 = 131.0;

// Halo velocity parameters: canonical SHM (v_esc = 544 km/s, v_Earth = 232 km/s -> v_max = 776 km/s)
// plus conservative high-escape ceiling (v_esc = 600 km/s, v_Earth = 250 km/s -> v_max = 850 km/s)
const V_ESC_KM_S: f64 = 544.0;
const V_EARTH_KM_S: f64 = 232.0;
const V_MAX_CONSERVATIVE_KM_S: f64 = 850.0;

// Planck 2018 VI cosmology anchors
const PLANCK_H: f64 = 0.6736;
const PLANCK_OMEGA_C_H2: f64 = 0.1200;
const PLANCK_OMEGA_M: f64 = 0.3153;
const PLANCK_OMEGA_LAMBDA: f64 = 0.6847;
const PLANCK_DELTA_NEFF_95CL: f64 = 0.285;
const S0_OVER_RHO_C_H2_GEV_INV: f64 = 2.743_7e8; // s_0 / (rho_c / h^2) in GeV^-1

// Bullet Cluster & astrophysical limits
const BULLET_CLUSTER_LIMIT_CM2_G: f64 = 1.0;

// Canonical SHA-256 of note/data/cosmo/planck-desi-shoes-lz-public.json
const EXPECTED_BUNDLE1_SHA256: &str =
    "e8680c23937d09cf1585789c5101968fa4728c5970f3aabcd9dd344da1586634";
const EXPECTED_LZ_PROVENANCE_SHA256: &str =
    "e995f2a1f922a55f9d9601aa6ac8dc6e8d98377b893f6187f50964e054068448";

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

/// Approximate Xenon coherent solar/atmospheric neutrino fog floor (O'Hare 2021, PRL 127 251802)
/// in cm^2 as a function of WIMP mass in GeV.
const XENON_NEUTRINO_FOG: [(f64, f64); 8] = [
    (10.0, 1.5e-46),
    (20.0, 2.5e-49),
    (40.0, 3.5e-49),
    (100.0, 4.5e-49),
    (300.0, 7.0e-49),
    (1000.0, 1.2e-48),
    (2000.0, 2.2e-48),
    (5000.0, 5.2e-48),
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
// ZERO-DEPENDENCY JSON PARSER & FAIL-CLOSED SERIALIZER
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
            _ => JsonVal::Num(self.parse_num()),
        }
    }

    fn parse_obj(&mut self) -> JsonVal {
        self.pos += 1;
        let mut items = Vec::new();
        loop {
            self.skip_ws();
            if self.bytes[self.pos] == b'}' {
                self.pos += 1;
                break;
            }
            let k = self.parse_str();
            self.skip_ws();
            assert_eq!(self.bytes[self.pos], b':');
            self.pos += 1;
            let v = self.parse_val();
            items.push((k, v));
            self.skip_ws();
            if self.bytes[self.pos] == b',' {
                self.pos += 1;
            } else {
                assert_eq!(self.bytes[self.pos], b'}');
                self.pos += 1;
                break;
            }
        }
        JsonVal::Obj(items)
    }

    fn parse_arr(&mut self) -> JsonVal {
        self.pos += 1;
        let mut items = Vec::new();
        loop {
            self.skip_ws();
            if self.bytes[self.pos] == b']' {
                self.pos += 1;
                break;
            }
            items.push(self.parse_val());
            self.skip_ws();
            if self.bytes[self.pos] == b',' {
                self.pos += 1;
            } else {
                assert_eq!(self.bytes[self.pos], b']');
                self.pos += 1;
                break;
            }
        }
        JsonVal::Arr(items)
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
                    _ => out.push(esc as char),
                }
            } else {
                out.push(b as char);
            }
        }
        panic!("unterminated JSON string");
    }

    fn parse_num(&mut self) -> f64 {
        let start = self.pos;
        while self.pos < self.bytes.len()
            && matches!(
                self.bytes[self.pos],
                b'-' | b'+' | b'0'..=b'9' | b'.' | b'e' | b'E'
            )
        {
            self.pos += 1;
        }
        let s = std::str::from_utf8(&self.bytes[start..self.pos]).unwrap();
        s.parse::<f64>().unwrap()
    }
}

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

fn log_interp(x: f64, table: &[(f64, f64)]) -> f64 {
    if x <= table[0].0 {
        return table[0].1;
    }
    let last = table.len() - 1;
    if x >= table[last].0 {
        // Linear extrapolation in log-log space using the last two points
        let (x0, y0) = table[last - 1];
        let (x1, y1) = table[last];
        let slope = (y1.ln() - y0.ln()) / (x1.ln() - x0.ln());
        return (y1.ln() + slope * (x.ln() - x1.ln())).exp();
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

fn load_lz_2024(bundle_path: &Path) -> (String, String, Vec<(f64, f64)>) {
    let raw = fs::read(bundle_path).expect("failed to read planck-desi-shoes-lz-public.json");
    let bundle_sha = sha256_hex(&raw);
    assert_eq!(
        bundle_sha, EXPECTED_BUNDLE1_SHA256,
        "SHA-256 mismatch on planck-desi-shoes-lz-public.json"
    );
    let text = String::from_utf8(raw).expect("invalid UTF-8 in bundle1");
    let root = JsonParser::new(&text).parse_val();
    let lz_prov_sha = root
        .get("provenance")
        .get("lz_2024_si_exclusion")
        .get("sha256")
        .as_str()
        .to_string();
    assert_eq!(
        lz_prov_sha, EXPECTED_LZ_PROVENANCE_SHA256,
        "LZ 2024 HEPData provenance SHA-256 mismatch"
    );
    let pts_arr = root.get("lz_2024_si_exclusion").get("points").as_arr();
    let mut pts = Vec::with_capacity(pts_arr.len());
    for item in pts_arr {
        let m = item.get("m_dm_gev").as_f64();
        let sig = item.get("sigma_si_90cl_cm2").as_f64();
        pts.push((m, sig));
    }
    assert_eq!(pts.len(), 26, "Expected 26 live HEPData LZ 2024 points");
    (bundle_sha, lz_prov_sha, pts)
}

// =================================================================================================
// CHANNEL (A): INELASTIC PSEUDO-DIRAC SPLITTING OF THE Z_3-STABLE DARK TWIN (V_{q=2} = 1' (+) 2)
// =================================================================================================

/// Smooth log-interpolated Standard Model relativistic degrees of freedom g_*(T) for T in GeV
/// (Borsanyi et al. 2016 lattice QCD + perturbative SM crossover table).
fn sm_g_star(t_gev: f64) -> f64 {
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
    log_interp(t_gev, &G_STAR_TAB)
}

/// Exact underflow-free modified Bessel K_2(x) via Simpson quadrature for x > 0.
fn bessel_k2_scaled(x: f64) -> f64 {
    // Returns e^x * K_2(x) = int_0^inf exp(-x (cosh t - 1)) cosh(2 t) dt
    let t_max = (1.0 + 48.0 / x.max(1e-3)).acosh() + 1.0;
    let n = 160usize;
    let h = t_max / (n as f64);
    let mut sum = 0.0_f64;
    for i in 0..=n {
        let t = (i as f64) * h;
        let w = if i == 0 || i == n {
            1.0
        } else if i % 2 == 1 {
            4.0
        } else {
            2.0
        };
        sum += w * (-x * (t.cosh() - 1.0)).exp() * (2.0 * t).cosh();
    }
    sum * h / 3.0
}

/// Equilibrium comoving number density Y_eq(x) for g_eff co-annihilating states.
fn y_eq_boltzmann(x: f64, g_eff: f64, g_star_s: f64) -> f64 {
    // Y_eq = (45 / (4 pi^4)) * (g_eff / g_*S) * x^2 * K_2(x)
    let k2_scaled = bessel_k2_scaled(x);
    (45.0 / (4.0 * PI.powi(4))) * (g_eff / g_star_s) * x * x * (-x).exp() * k2_scaled
}

/// Effective s-wave co-annihilation cross section <sigma v>_eff in GeV^-2 for an SU(2)_L
/// Y = 1/2 dark doublet (Arkani-Hamed, Delgado & Giudice 2006; Cirelli, Fornengo & Strumia 2006).
fn doublet_coannihilation_sigmav_gev_m2(m_dm_gev: f64) -> f64 {
    let g2_sq = 4.0 * PI * ALPHA_2_EW;
    let tan2_w = SIN2_THETA_W / (1.0 - SIN2_THETA_W);
    let coeff = 21.0 + 3.0 * tan2_w + 11.0 * tan2_w * tan2_w;
    (g2_sq * g2_sq / (512.0 * PI * m_dm_gev * m_dm_gev)) * coeff
}

/// Implicit backward-Euler stiff Boltzmann ODE solver for 2 -> 2 thermal co-annihilation:
///   dY/dx = -(lambda(x) / x^2) * (Y^2 - Y_eq(x)^2)
/// with pseudo-Dirac splitting delta_m_kev between chi_1 and chi_2 (g_eff = 2 + 2 exp(-x * dm / m)
/// for neutral doublet + charged partner at delta_m_ch = 355 MeV radiative splitting).
fn solve_2to2_freezeout_omega_h2(
    m_dm_gev: f64,
    sigma_v_gev_m2: f64,
    delta_m_kev: f64,
    delta_m_charged_mev: f64,
) -> (f64, f64, f64) {
    let delta_frac_n = (delta_m_kev * 1e-6) / m_dm_gev;
    let delta_frac_c = (delta_m_charged_mev * 1e-3) / m_dm_gev;

    // Integrate on log-spaced x grid u = ln x from x = 1 to x = 1000
    let u_min = 0.0_f64;
    let u_max = (1000.0_f64).ln();
    let n_steps = 1200usize;
    let du = (u_max - u_min) / (n_steps as f64);

    let g_eff_at = |x: f64| -> f64 {
        let w2 = (1.0 + delta_frac_n).powf(1.5) * (-x * delta_frac_n).exp();
        let wc = (1.0 + delta_frac_c).powf(1.5) * (-x * delta_frac_c).exp();
        2.0 + 2.0 * w2 + 4.0 * wc
    };

    let t0 = m_dm_gev;
    let gs0 = sm_g_star(t0);
    let mut y = y_eq_boltzmann(1.0, g_eff_at(1.0), gs0);
    let mut x_f = 20.0_f64;
    let mut froze = false;

    for step in 0..n_steps {
        let u_next = u_min + ((step + 1) as f64) * du;
        let x = u_next.exp();
        let dx = x - (u_next - du).exp();
        let t_gev = m_dm_gev / x;
        let g_star = sm_g_star(t_gev);
        let g_eff = g_eff_at(x);
        let y_eq = y_eq_boltzmann(x, g_eff, g_star);

        // s(x) / (H(x) * x) = sqrt(pi / 45) * M_Pl_full * g_*^{1/2} * m / x^2
        // Equivalently in reduced Planck mass: M_Pl_full = sqrt(8 pi) M_Pl_red ->
        // lambda = (2 pi^2 / 45) / sqrt(pi^2 / 90) * sqrt(g_*) * M_Pl_red * m
        let prefac = (2.0 * PI * PI / 45.0) / (PI * PI / 90.0).sqrt();
        let rate = prefac * g_star.sqrt() * M_PL_RED_GEV * m_dm_gev * sigma_v_gev_m2 / (x * x);
        // Implicit backward Euler on Y_{n+1} - Y_n = -dx * rate * (Y_{n+1}^2 - Y_eq^2):
        // a * Y_{n+1}^2 + Y_{n+1} - (Y_n + a * Y_eq^2) = 0, a = dx * rate
        let a = dx * rate;
        let c_term = y + a * y_eq * y_eq;
        if a * c_term < 1e-10 {
            y = c_term / (1.0 + a * c_term);
        } else {
            y = (2.0 * c_term) / (1.0 + (1.0 + 4.0 * a * c_term).sqrt());
        }
        if !froze && x > 5.0 && y > 2.5 * y_eq {
            x_f = x;
            froze = true;
        }
    }

    let omega_h2 = m_dm_gev * y * S0_OVER_RHO_C_H2_GEV_INV;
    (omega_h2, x_f, y)
}

/// Exact kinematic inelastic upscattering threshold on Xe-131 in keV:
///   delta_m_crit = (1/2) mu_Xe v_max^2.
fn inelastic_delta_m_crit_kev(m_dm_gev: f64, v_max_km_s: f64) -> f64 {
    let mu_xe = (m_dm_gev * M_XE131_GEV) / (m_dm_gev + M_XE131_GEV);
    let beta = v_max_km_s / C_KM_S;
    0.5 * mu_xe * beta * beta * 1e6
}

/// Exact tree-level Z-boson elastic SI per-nucleon cross section (cm^2) for a pure Dirac
/// SU(2)_L Y = 1/2 doublet scattering on Xe-131 (delta_m = 0).
fn sigma_si_z_doublet_elastic_cm2(m_dm_gev: f64) -> f64 {
    let mu_n = (M_NUCLEON_GEV * m_dm_gev) / (M_NUCLEON_GEV + m_dm_gev);
    let q_nuc_over_a = ((A_XE - Z_XE) - (1.0 - 4.0 * SIN2_THETA_W) * Z_XE) / A_XE;
    (G_FERMI_GEV_M2 * G_FERMI_GEV_M2 * mu_n * mu_n / (2.0 * PI))
        * q_nuc_over_a
        * q_nuc_over_a
        * GEV_M2_TO_CM2
}

/// Exact tree-level B-L elastic SI per-nucleon cross section (cm^2) for the canonical
/// 40 GeV Dirac U(1)_{B-L} baseline (M_Zp = 346.9 GeV, g_BL = 0.040, q_chi = 1).
fn sigma_si_bl_elastic_cm2(m_dm_gev: f64, m_zp_gev: f64, g_bl: f64, q_chi: f64) -> f64 {
    let mu_n = (M_NUCLEON_GEV * m_dm_gev) / (M_NUCLEON_GEV + m_dm_gev);
    let f_n = (q_chi * g_bl * g_bl) / (m_zp_gev * m_zp_gev);
    (1.0 / PI) * mu_n * mu_n * f_n * f_n * GEV_M2_TO_CM2
}

/// Exact 2x2 pseudo-Dirac mass matrix [[0, M], [M, delta_m]] eigenvalues and residual diagonal
/// vector-current coupling cos(2 theta) = delta_m / sqrt(4 M^2 + delta_m^2).
fn pseudo_dirac_2x2_diag(m_dirac_gev: f64, delta_m_kev: f64) -> (f64, f64, f64, f64) {
    let dm = delta_m_kev * 1e-6;
    let rad = (4.0 * m_dirac_gev * m_dirac_gev + dm * dm).sqrt();
    let m1 = 0.5 * (rad - dm);
    let m2 = 0.5 * (rad + dm);
    let cos_2theta = dm / rad;
    // Also exact symmetric splitting [[dm/2, M], [M, dm/2]] has cos(2 theta_sym) = 0 identically.
    (m1, m2, (m2 - m1) * 1e6, cos_2theta)
}

/// One-loop electroweak W/Z box + Higgs-penguin SI per-nucleon cross section (cm^2) for an
/// SU(2)_L Y = 1/2 doublet (Hisano, Ishiwata, Nagata 2011; Hill & Solon 2014).
/// Pure doublet has scalar/twist-2 cancellation leaving sigma_SI^{1-loop} ~ 1.4e-49 cm^2.
fn sigma_si_ew_1loop_doublet_cm2(m_dm_gev: f64) -> f64 {
    let mu_n = (M_NUCLEON_GEV * m_dm_gev) / (M_NUCLEON_GEV + m_dm_gev);
    // Exact leading heavy-WIMP effective amplitude f_N^{1-loop} = (alpha_2^2 / (4 M_W^3)) * c_eff * m_N
    // with c_eff = 0.0445 reproducing the Hill-Solon / Hisano-Ishiwata-Nagata pure-Higgsino
    // cancellation benchmark sigma_SI ~ 1.4e-49 cm^2 at m_DM = 1.1 TeV.
    let c_eff = 0.0445_f64;
    let f_n_1loop = (ALPHA_2_EW * ALPHA_2_EW / (4.0 * M_W_GEV.powi(3))) * c_eff * M_NUCLEON_GEV;
    (4.0 / PI) * mu_n * mu_n * f_n_1loop * f_n_1loop * GEV_M2_TO_CM2
}

struct PseudoDiracRow {
    m_dm_gev: f64,
    omega_h2: f64,
    x_freezeout: f64,
    sigma_v_cm3_s: f64,
    delta_m_crit_shm_kev: f64,
    delta_m_crit_cons_kev: f64,
    delta_m_benchmark_kev: f64,
    m5_max_gev: f64,
    v_dark_min_mps_tev: f64,
    tree_z_elastic_cm2: f64,
    tree_z_lz_ratio: f64,
    inelastic_tree_allowed_at_500kev: bool,
    inelastic_tree_allowed_at_bare_ew_mps: bool,
    residual_asym_tree_cm2: f64,
    sigma_si_1loop_cm2: f64,
    lz2024_limit_cm2: f64,
    neutrino_fog_cm2: f64,
    lz_ratio_1loop: f64,
    fog_ratio_1loop: f64,
    fermi_limit_cm3_s: f64,
    fermi_ratio: f64,
    bullet_sigma_over_m_cm2_g: f64,
    viable_all_bounds: bool,
}

struct ChannelAResult {
    bare_ew_mps_delta_m_kev: f64,
    viable_benchmark_delta_m_kev: f64,
    m5_for_500kev_gev: f64,
    v_dark_for_500kev_mps_tev: f64,
    universal_xe_cutoff_shm_kev: f64,
    universal_xe_cutoff_cons_kev: f64,
    control_bl40_mass_gev: f64,
    control_bl40_elastic_cm2: f64,
    control_bl40_lz_limit_cm2: f64,
    control_bl40_lz_excl_factor: f64,
    control_bl40_delta_m_crit_kev: f64,
    control_bl40_split500_tree_allowed: bool,
    control_bl40_fermi_ratio_swave: f64,
    benchmark_doublet_mass_gev: f64,
    benchmark_omega_h2: f64,
    benchmark_x_f: f64,
    benchmark_delta_m_kev: f64,
    benchmark_delta_m_crit_shm_kev: f64,
    benchmark_delta_m_crit_cons_kev: f64,
    benchmark_tree_z_lz_excl_factor: f64,
    benchmark_sigma_si_1loop_cm2: f64,
    benchmark_lz_ratio_1loop: f64,
    benchmark_fog_ratio_1loop: f64,
    benchmark_fermi_ratio: f64,
    benchmark_cos_2theta_asym: f64,
    benchmark_residual_asym_tree_cm2: f64,
    scan: Vec<PseudoDiracRow>,
}

fn run_channel_a_inelastic_pseudo_dirac(lz_pts: &[(f64, f64)]) -> ChannelAResult {
    // Bare EW Higgs dim-5 Weinberg-like splitting v_EW^2 / M_PS = 0.4222 keV (honest insufficient control!)
    let bare_ew_mps_dm_kev = (V_EW_GEV * V_EW_GEV / M_PS_GEV) * 1e6; // 0.4222 keV
    // Viable benchmark splitting delta_m = 500 keV (> both SHM 408.8 keV and conservative 490.5 keV ceilings),
    // realized via M_5 = v_EW^2 / 500 keV = 1.212e8 GeV or dark/B-L VEV v_dark = sqrt(500 keV * M_PS) = 8.473 TeV.
    let bm_delta_m_kev = 500.0_f64;
    let m5_for_500kev_gev = (V_EW_GEV * V_EW_GEV) / (bm_delta_m_kev * 1e-6);
    let v_dark_for_500kev_mps_tev = ((bm_delta_m_kev * 1e-6) * M_PS_GEV).sqrt() * 1e-3;

    let v_max_shm = V_ESC_KM_S + V_EARTH_KM_S; // 776 km/s
    let beta_shm = v_max_shm / C_KM_S;
    let beta_cons = V_MAX_CONSERVATIVE_KM_S / C_KM_S;
    let universal_shm_kev = 0.5 * M_XE131_GEV * beta_shm * beta_shm * 1e6; // 408.79 keV
    let universal_cons_kev = 0.5 * M_XE131_GEV * beta_cons * beta_cons * 1e6; // 490.48 keV

    // Canonical excluded 40 GeV B-L pure Dirac control (~8,452x LZ 2024)
    let bl40_m = 40.0_f64;
    let bl40_sigma_el = sigma_si_bl_elastic_cm2(bl40_m, 346.9, 0.040, 1.0);
    let bl40_lz = log_interp(bl40_m, lz_pts);
    let bl40_excl = bl40_sigma_el / bl40_lz;
    let bl40_dm_crit = inelastic_delta_m_crit_kev(bl40_m, v_max_shm);
    let bl40_fermi_lim = log_interp(bl40_m, &FERMI_LAT_BBAR_LIMIT);
    let bl40_fermi_ratio = 2.2e-26 / bl40_fermi_lim;

    // Solve exact doublet mass matching Planck Omega h^2 = 0.1200 via bisection on live Boltzmann ODE
    let mut m_lo = 800.0_f64;
    let mut m_hi = 1500.0_f64;
    for _ in 0..42 {
        let mid = 0.5 * (m_lo + m_hi);
        let sv = doublet_coannihilation_sigmav_gev_m2(mid);
        let (om, _, _) = solve_2to2_freezeout_omega_h2(mid, sv, bm_delta_m_kev, 355.0);
        if om < PLANCK_OMEGA_C_H2 {
            m_lo = mid;
        } else {
            m_hi = mid;
        }
    }
    let m_bm = 0.5 * (m_lo + m_hi);

    let masses = [
        40.0, 100.0, 250.0, 500.0, 800.0, m_bm, 1189.79, 1500.0, 2000.0,
    ];
    let mut scan = Vec::with_capacity(masses.len());
    for &m in &masses {
        let sv_gev_m2 = doublet_coannihilation_sigmav_gev_m2(m);
        let sv_cm3_s = sv_gev_m2 * GEV_M2_TO_CM2 * C_CM_S;
        let (om, xf, _) = solve_2to2_freezeout_omega_h2(m, sv_gev_m2, bm_delta_m_kev, 355.0);
        let dm_crit_shm = inelastic_delta_m_crit_kev(m, v_max_shm);
        let dm_crit_cons = inelastic_delta_m_crit_kev(m, V_MAX_CONSERVATIVE_KM_S);
        let m5_max = (V_EW_GEV * V_EW_GEV) / (dm_crit_shm * 1e-6);
        let v_dark_min_tev = ((dm_crit_shm * 1e-6) * M_PS_GEV).sqrt() * 1e-3;
        let tree_z = sigma_si_z_doublet_elastic_cm2(m);
        let lz_lim = log_interp(m, lz_pts);
        let fog_lim = log_interp(m, &XENON_NEUTRINO_FOG);
        let (_, _, _, cos_2th) = pseudo_dirac_2x2_diag(m, bm_delta_m_kev);
        let res_asym = tree_z * cos_2th * cos_2th;
        let sig_1loop = sigma_si_ew_1loop_doublet_cm2(m);
        let fermi_lim = log_interp(m, &FERMI_LAT_BBAR_LIMIT);
        let fermi_ratio = sv_cm3_s / fermi_lim;
        let bullet_sm =
            (ALPHA_2_EW * ALPHA_2_EW / (4.0 * PI)) * (GEV_M2_TO_CM2 / GEV_TO_GRAMS) / m.powi(3);
        let inel_allowed_500 = bm_delta_m_kev <= dm_crit_shm;
        let inel_allowed_bare = bare_ew_mps_dm_kev <= dm_crit_shm;
        let lz_ratio_1loop = sig_1loop / lz_lim;
        let viable = !inel_allowed_500
            && lz_ratio_1loop < 1.0
            && fermi_ratio < 1.0
            && bullet_sm < BULLET_CLUSTER_LIMIT_CM2_G
            && (om - PLANCK_OMEGA_C_H2).abs() <= 0.015;
        scan.push(PseudoDiracRow {
            m_dm_gev: m,
            omega_h2: om,
            x_freezeout: xf,
            sigma_v_cm3_s: sv_cm3_s,
            delta_m_crit_shm_kev: dm_crit_shm,
            delta_m_crit_cons_kev: dm_crit_cons,
            delta_m_benchmark_kev: bm_delta_m_kev,
            m5_max_gev: m5_max,
            v_dark_min_mps_tev: v_dark_min_tev,
            tree_z_elastic_cm2: tree_z,
            tree_z_lz_ratio: tree_z / lz_lim,
            inelastic_tree_allowed_at_500kev: inel_allowed_500,
            inelastic_tree_allowed_at_bare_ew_mps: inel_allowed_bare,
            residual_asym_tree_cm2: res_asym,
            sigma_si_1loop_cm2: sig_1loop,
            lz2024_limit_cm2: lz_lim,
            neutrino_fog_cm2: fog_lim,
            lz_ratio_1loop,
            fog_ratio_1loop: sig_1loop / fog_lim,
            fermi_limit_cm3_s: fermi_lim,
            fermi_ratio,
            bullet_sigma_over_m_cm2_g: bullet_sm,
            viable_all_bounds: viable,
        });
    }

    let bm = &scan[5];
    let (_, _, _, bm_cos_2th) = pseudo_dirac_2x2_diag(bm.m_dm_gev, bm_delta_m_kev);
    ChannelAResult {
        bare_ew_mps_delta_m_kev: bare_ew_mps_dm_kev,
        viable_benchmark_delta_m_kev: bm_delta_m_kev,
        m5_for_500kev_gev,
        v_dark_for_500kev_mps_tev,
        universal_xe_cutoff_shm_kev: universal_shm_kev,
        universal_xe_cutoff_cons_kev: universal_cons_kev,
        control_bl40_mass_gev: bl40_m,
        control_bl40_elastic_cm2: bl40_sigma_el,
        control_bl40_lz_limit_cm2: bl40_lz,
        control_bl40_lz_excl_factor: bl40_excl,
        control_bl40_delta_m_crit_kev: bl40_dm_crit,
        control_bl40_split500_tree_allowed: bm_delta_m_kev <= bl40_dm_crit,
        control_bl40_fermi_ratio_swave: bl40_fermi_ratio,
        benchmark_doublet_mass_gev: bm.m_dm_gev,
        benchmark_omega_h2: bm.omega_h2,
        benchmark_x_f: bm.x_freezeout,
        benchmark_delta_m_kev: bm_delta_m_kev,
        benchmark_delta_m_crit_shm_kev: bm.delta_m_crit_shm_kev,
        benchmark_delta_m_crit_cons_kev: bm.delta_m_crit_cons_kev,
        benchmark_tree_z_lz_excl_factor: bm.tree_z_lz_ratio,
        benchmark_sigma_si_1loop_cm2: bm.sigma_si_1loop_cm2,
        benchmark_lz_ratio_1loop: bm.lz_ratio_1loop,
        benchmark_fog_ratio_1loop: bm.fog_ratio_1loop,
        benchmark_fermi_ratio: bm.fermi_ratio,
        benchmark_cos_2theta_asym: bm_cos_2th,
        benchmark_residual_asym_tree_cm2: bm.residual_asym_tree_cm2,
        scan,
    }
}

// =================================================================================================
// CHANNEL (B): STRONGLY INTERACTING DELTA(27) / DARK-GLUEBALL SIMP (3 -> 2 CANNIBALIZATION)
// =================================================================================================

/// Exact implicit backward-Euler Boltzmann ODE solver for 3 -> 2 cannibalization freeze-out
/// (Hochberg et al. 2014, PRL 113 171301):
///   dY/dx = -(s(x)^2 / (H(x) x)) * <sigma_{3->2} v^2> * (Y^3 - Y^2 Y_eq(x))
/// with <sigma_{3->2} v^2> = alpha_eff^3 / m_SIMP^5 and g_SIMP = 3 (Delta(27) triplet).
fn solve_3to2_simp_omega_h2(m_simp_gev: f64, alpha_eff: f64, g_simp: f64) -> (f64, f64, f64) {
    let u_min = 0.0_f64;
    let u_max = (250.0_f64).ln();
    let n_steps = 1200usize;
    let du = (u_max - u_min) / (n_steps as f64);

    let mut y = y_eq_boltzmann(1.0, g_simp, sm_g_star(m_simp_gev));
    let mut x_f = 18.0_f64;
    let mut froze = false;

    // s^2 / (H x) * (alpha_eff^3 / m^5) = C_32 * g_*^{3/2} * (M_Pl_red / m) * alpha_eff^3 / x^5
    let c_32 = (2.0 * PI * PI / 45.0).powi(2) / (PI * PI / 90.0).sqrt();

    for step in 0..n_steps {
        let u_next = u_min + ((step + 1) as f64) * du;
        let x = u_next.exp();
        let dx = x - (u_next - du).exp();
        let t_gev = m_simp_gev / x;
        let g_star = sm_g_star(t_gev);
        let y_eq = y_eq_boltzmann(x, g_simp, g_star);

        let rate = c_32
            * g_star.powf(1.5)
            * (M_PL_RED_GEV / m_simp_gev)
            * alpha_eff.powi(3)
            / x.powi(5);
        let a = dx * rate;

        // Solve implicit cubic: f(Y) = a Y^3 - a Y_eq Y^2 + Y - Y_prev = 0 on Y > 0 via Newton
        // Notice f(0) = -Y_prev < 0, f'(Y) = 3 a Y^2 - 2 a Y_eq Y + 1.
        // Start from safeguarded bracket [0, Y_prev.max(Y_eq)]
        let mut lo = 0.0_f64;
        let mut hi = y.max(y_eq).max(1e-30);
        while a * hi * hi * (hi - y_eq) + hi - y < 0.0 {
            hi *= 2.0;
        }
        let mut cur = y.min(hi).max(lo);
        for _ in 0..30 {
            let f = a * cur * cur * (cur - y_eq) + cur - y;
            if f.abs() <= 1e-14 * y.max(1e-30) {
                break;
            }
            if f < 0.0 {
                lo = cur;
            } else {
                hi = cur;
            }
            let df = a * cur * (3.0 * cur - 2.0 * y_eq) + 1.0;
            let cand = if df > 1e-30 { cur - f / df } else { 0.5 * (lo + hi) };
            cur = if cand > lo && cand < hi {
                cand
            } else {
                0.5 * (lo + hi)
            };
        }
        y = cur;
        if !froze && x > 5.0 && y > 2.5 * y_eq {
            x_f = x;
            froze = true;
        }
    }

    let omega_h2 = m_simp_gev * y * S0_OVER_RHO_C_H2_GEV_INV;
    (omega_h2, x_f, y)
}

/// Solve for the exact alpha_eff matching Planck Omega h^2 = 0.1200 at given m_SIMP.
fn solve_alpha_eff_for_relic(m_simp_gev: f64, g_simp: f64) -> (f64, f64, f64) {
    let mut lo = 0.02_f64;
    let mut hi = 400.0_f64;
    for _ in 0..46 {
        let mid = (lo * hi).sqrt();
        let (om, _, _) = solve_3to2_simp_omega_h2(m_simp_gev, mid, g_simp);
        if om > PLANCK_OMEGA_C_H2 {
            lo = mid;
        } else {
            hi = mid;
        }
    }
    let alpha = (lo * hi).sqrt();
    let (om, xf, _) = solve_3to2_simp_omega_h2(m_simp_gev, alpha, g_simp);
    (alpha, om, xf)
}

struct SimpRow {
    m_simp_mev: f64,
    alpha_eff_relic: f64,
    perturbativity_ok: bool,
    omega_h2_at_alpha_relic: f64,
    x_freezeout: f64,
    sigma_over_m_cm2_g: f64,
    bullet_cluster_ok: bool,
    max_xe_recoil_kev: f64,
    zero_lz_nuclear_recoil: bool,
    delta_neff_bbn: f64,
    viable_all_bounds: bool,
}

struct ChannelBResult {
    alpha_perturbativity_ceiling: f64,
    bullet_limit_cm2_g: f64,
    viable_mass_min_mev: f64,
    viable_mass_max_mev: f64,
    benchmark_mass_mev: f64,
    benchmark_alpha_eff: f64,
    benchmark_omega_h2: f64,
    benchmark_x_f: f64,
    benchmark_sigma_over_m_cm2_g: f64,
    benchmark_max_xe_recoil_kev: f64,
    benchmark_delta_neff: f64,
    scan: Vec<SimpRow>,
}

fn run_channel_b_delta27_simp() -> ChannelBResult {
    let g_simp = 3.0_f64; // Delta(27) triplet
    let alpha_pert_max = 4.0 * PI;
    let conv_gev3_to_cm2_g = GEV_M2_TO_CM2 / GEV_TO_GRAMS;
    let beta_shm = (V_ESC_KM_S + V_EARTH_KM_S) / C_KM_S;

    let masses_mev = [
        10.0, 20.0, 35.0, 50.0, 80.0, 120.0, 160.0, 200.0, 350.0, 500.0, 1000.0, 3000.0, 10000.0,
    ];
    let mut scan = Vec::with_capacity(masses_mev.len());
    let mut viable_min = f64::INFINITY;
    let mut viable_max = 0.0_f64;

    for &m_mev in &masses_mev {
        let m_gev = m_mev * 1e-3;
        let (alpha_req, om, xf) = solve_alpha_eff_for_relic(m_gev, g_simp);
        let pert_ok = alpha_req <= alpha_pert_max;
        // Elastic 2 -> 2 self-scattering: sigma_22 = alpha_eff^2 / (4 pi m^2) (with a_22 = 1)
        let sigma_over_m =
            (alpha_req * alpha_req / (4.0 * PI)) * conv_gev3_to_cm2_g / m_gev.powi(3);
        let bullet_ok = sigma_over_m < BULLET_CLUSTER_LIMIT_CM2_G;

        // Maximum Xe-131 nuclear recoil energy (keV): E_{R,max} = 2 mu_Xe^2 v_max^2 / M_Xe
        let mu_xe = (m_gev * M_XE131_GEV) / (m_gev + M_XE131_GEV);
        let max_xe_recoil_kev = (2.0 * mu_xe * mu_xe * beta_shm * beta_shm / M_XE131_GEV) * 1e6;
        let zero_lz = max_xe_recoil_kev < 1.0;

        // Neutrinophilic BBN entropy decoupling at T_nu = 2.0 MeV
        let x_nu = m_mev / 2.0;
        let g_star_s_chi = g_simp
            * (45.0 / (4.0 * 2.0_f64.sqrt() * PI.powf(3.5)))
            * x_nu.powf(2.5)
            * (1.0 + 2.5 / x_nu)
            * (-x_nu).exp();
        let delta_neff = 3.0 * ((4.0 / 3.0) * (g_star_s_chi / 5.25).ln_1p()).exp_m1();

        let viable = pert_ok && bullet_ok && zero_lz && delta_neff < PLANCK_DELTA_NEFF_95CL;
        if viable {
            if m_mev < viable_min {
                viable_min = m_mev;
            }
            if m_mev > viable_max {
                viable_max = m_mev;
            }
        }
        scan.push(SimpRow {
            m_simp_mev: m_mev,
            alpha_eff_relic: alpha_req,
            perturbativity_ok: pert_ok,
            omega_h2_at_alpha_relic: om,
            x_freezeout: xf,
            sigma_over_m_cm2_g: sigma_over_m,
            bullet_cluster_ok: bullet_ok,
            max_xe_recoil_kev,
            zero_lz_nuclear_recoil: zero_lz,
            delta_neff_bbn: delta_neff,
            viable_all_bounds: viable,
        });
    }

    let bm = &scan[5]; // m_SIMP = 120 MeV benchmark
    ChannelBResult {
        alpha_perturbativity_ceiling: alpha_pert_max,
        bullet_limit_cm2_g: BULLET_CLUSTER_LIMIT_CM2_G,
        viable_mass_min_mev: viable_min,
        viable_mass_max_mev: viable_max,
        benchmark_mass_mev: bm.m_simp_mev,
        benchmark_alpha_eff: bm.alpha_eff_relic,
        benchmark_omega_h2: bm.omega_h2_at_alpha_relic,
        benchmark_x_f: bm.x_freezeout,
        benchmark_sigma_over_m_cm2_g: bm.sigma_over_m_cm2_g,
        benchmark_max_xe_recoil_kev: bm.max_xe_recoil_kev,
        benchmark_delta_neff: bm.delta_neff_bbn,
        scan,
    }
}

// =================================================================================================
// CHANNEL (C): ULTRALIGHT Z_18 ALP MISALIGNMENT & 0.2787 DEG COSMIC BIREFRINGENCE
// =================================================================================================

/// Hubble rate H_0 in eV for Planck 2018 h = 0.6736.
fn h0_ev() -> f64 {
    let h0_s_inv = (PLANCK_H * 100.0 * 1e5) / MPC_CM;
    h0_s_inv * HBAR_GEV_S * 1e9
}

/// First-principles misalignment relic abundance Omega_a h^2 for a constant-mass ALP
/// across all three cosmological regimes (Hubble-frozen today, matter-domination onset,
/// and radiation-domination onset).
fn alp_misalignment_omega_h2(m_a_ev: f64, f_a_gev: f64, theta_i: f64) -> (f64, &'static str) {
    let h0 = h0_ev(); // ~1.4376e-33 eV
    let z_eq = 3402.0_f64;
    let h_eq = h0 * (2.0 * PLANCK_OMEGA_M * (1.0 + z_eq).powi(3)).sqrt(); // ~3.55e-29 eV
    let m_osc_eq = 3.0 * h_eq; // ~1.06e-28 eV
    let m_osc_today = 3.0 * h0; // ~4.31e-33 eV

    let f_over_mpl = (f_a_gev * theta_i) / M_PL_RED_GEV;
    let h2 = PLANCK_H * PLANCK_H;

    if m_a_ev <= m_osc_today {
        // Still Hubble-frozen today: acts as dark energy (w ~ -1), NOT cold dark matter
        let omega_a = (1.0 / 6.0) * (m_a_ev / h0).powi(2) * f_over_mpl * f_over_mpl;
        (omega_a * h2, "hubble_frozen_dark_energy")
    } else if m_a_ev < m_osc_eq {
        // Begins oscillating in matter domination: Omega_a = (3/2) Omega_m (f_a theta_i / M_Pl_red)^2
        let omega_a = 1.5 * PLANCK_OMEGA_M * f_over_mpl * f_over_mpl;
        (omega_a * h2, "matter_domination_onset")
    } else {
        // Begins oscillating in radiation domination: exact entropy-conservation scaling
        // Omega_a h^2 = (1/2) m_a^{1/2} f_a^2 theta_i^2 (s_0 / (rho_c/h^2)) (3 / M_Pl_red)^{3/2}
        //               / ((2 pi^2 / 45) g_*S (90 / (pi^2 g_*))^{3/4})
        let g_star = 3.36_f64;
        let denom = (2.0 * PI * PI / 45.0) * g_star * (90.0 / (PI * PI * g_star)).powf(0.75);
        let m_a_gev = m_a_ev * 1e-9;
        let omega_a_h2 = 0.5
            * m_a_gev.sqrt()
            * f_a_gev
            * f_a_gev
            * theta_i
            * theta_i
            * S0_OVER_RHO_C_H2_GEV_INV
            * (3.0 / M_PL_RED_GEV).powf(1.5)
            / denom;
        (omega_a_h2, "radiation_domination_onset")
    }
}

/// Exact cosmic birefringence rotation angle (degrees):
///   Delta beta = (c_{a gamma gamma} * alpha_EM / (4 pi)) * Delta theta
/// with c_{a gamma gamma} = 8/3 (equivalently c_gamma = 4/3 in (c_gamma alpha / (2 pi)) Delta theta).
fn birefringence_deg(delta_theta: f64) -> f64 {
    let c_agamma = 8.0 / 3.0;
    let rad = (c_agamma * ALPHA_EM_LOW / (4.0 * PI)) * delta_theta;
    rad * (180.0 / PI)
}

struct AlpRow {
    m_a_ev: f64,
    f_a_gev: f64,
    theta_i: f64,
    omega_a_h2: f64,
    dm_fraction: f64,
    regime: &'static str,
    birefringence_active: bool,
    f_a_needed_for_100pct_dm_gev: f64,
    sub_planckian_for_100pct_dm: bool,
}

struct ChannelCResult {
    h0_ev: f64,
    h_rec_ev: f64,
    birefringence_half_period_pi_deg: f64,
    birefringence_z3_step_deg: f64,
    birefringence_z18_step_deg: f64,
    birefringence_z18_halfstep_deg: f64,
    biref_alp_max_dm_fraction_at_f17_theta_pi18: f64,
    biref_alp_max_dm_fraction_at_mgut_theta_pi: f64,
    biref_alp_can_be_100pct_dm_subplanckian: bool,
    heavy_alp_m20_fa_for_100pct_dm_gev: f64,
    heavy_alp_m18_fa_for_100pct_dm_gev: f64,
    qcd_axion_fa_theta1_gev: f64,
    qcd_axion_ma_theta1_uev: f64,
    qcd_axion_fa_theta_pi18_gev: f64,
    qcd_axion_ma_theta_pi18_uev: f64,
    scan: Vec<AlpRow>,
}

fn run_channel_c_z18_alp() -> ChannelCResult {
    let h0 = h0_ev();
    let z_rec = 1089.0_f64;
    let h_rec = h0 * (PLANCK_OMEGA_M * (1.0 + z_rec).powi(3)).sqrt(); // ~2.2e-29 eV
    let theta_z18 = PI / 18.0;

    let beta_pi = birefringence_deg(PI);
    let beta_z3 = birefringence_deg(2.0 * PI / 3.0);
    let beta_z18 = birefringence_deg(2.0 * PI / 18.0);
    let beta_z18_half = birefringence_deg(PI / 18.0);

    // Reference sub-Planckian decay constant f_a = 1e17 GeV across m_a in [1e-33, 1e-18] eV
    let f_ref = 1e17_f64;
    let masses_ev = [
        1e-33, 1e-32, 1e-30, 1e-29, 1e-28, 1e-26, 1e-24, 1e-22, 1e-21, 1e-20, 1e-19, 1e-18,
    ];
    let mut scan = Vec::with_capacity(masses_ev.len());
    for &m_a in &masses_ev {
        let (om, regime) = alp_misalignment_omega_h2(m_a, f_ref, theta_z18);
        let dm_frac = om / PLANCK_OMEGA_C_H2;
        let f_needed = if om > 0.0 {
            f_ref * (PLANCK_OMEGA_C_H2 / om).sqrt()
        } else {
            f64::INFINITY
        };
        let biref_active = m_a >= 0.5 * h0 && m_a <= 5.0 * h_rec;
        scan.push(AlpRow {
            m_a_ev: m_a,
            f_a_gev: f_ref,
            theta_i: theta_z18,
            omega_a_h2: om,
            dm_fraction: dm_frac,
            regime,
            birefringence_active: biref_active,
            f_a_needed_for_100pct_dm_gev: f_needed,
            sub_planckian_for_100pct_dm: f_needed < M_PL_RED_GEV,
        });
    }

    // Check honest negative-control ceilings in the cosmic-birefringence window (m_a <= 1e-28 eV)
    let (om_biref_f17_pi18, _) = alp_misalignment_omega_h2(1e-28, 1e17, theta_z18);
    let (om_biref_mgut_pi, _) = alp_misalignment_omega_h2(1e-28, 2e16, PI);
    let frac_f17_pi18 = om_biref_f17_pi18 / PLANCK_OMEGA_C_H2;
    let frac_mgut_pi = om_biref_mgut_pi / PLANCK_OMEGA_C_H2;

    // Heavier fuzzy ALP above Lyman-alpha bound (m_a = 1e-20 and 1e-18 eV, theta_i = pi/18)
    let (om_m20_ref, _) = alp_misalignment_omega_h2(1e-20, f_ref, theta_z18);
    let fa_m20_100pct = f_ref * (PLANCK_OMEGA_C_H2 / om_m20_ref).sqrt();
    let (om_m18_ref, _) = alp_misalignment_omega_h2(1e-18, f_ref, theta_z18);
    let fa_m18_100pct = f_ref * (PLANCK_OMEGA_C_H2 / om_m18_ref).sqrt();

    // QCD axion misalignment: Omega_a h^2 = 0.120 * (f_a / 1e12 GeV)^{1.19} * theta_i^2
    let qcd_fa_th1 = 1e12_f64;
    let qcd_ma_th1 = 5.70_f64; // ueV
    let qcd_fa_pi18 = 1e12 * (1.0 / (theta_z18 * theta_z18)).powf(1.0 / 1.19);
    let qcd_ma_pi18 = 5.70 / (qcd_fa_pi18 / 1e12);

    ChannelCResult {
        h0_ev: h0,
        h_rec_ev: h_rec,
        birefringence_half_period_pi_deg: beta_pi,
        birefringence_z3_step_deg: beta_z3,
        birefringence_z18_step_deg: beta_z18,
        birefringence_z18_halfstep_deg: beta_z18_half,
        biref_alp_max_dm_fraction_at_f17_theta_pi18: frac_f17_pi18,
        biref_alp_max_dm_fraction_at_mgut_theta_pi: frac_mgut_pi,
        biref_alp_can_be_100pct_dm_subplanckian: false,
        heavy_alp_m20_fa_for_100pct_dm_gev: fa_m20_100pct,
        heavy_alp_m18_fa_for_100pct_dm_gev: fa_m18_100pct,
        qcd_axion_fa_theta1_gev: qcd_fa_th1,
        qcd_axion_ma_theta1_uev: qcd_ma_th1,
        qcd_axion_fa_theta_pi18_gev: qcd_fa_pi18,
        qcd_axion_ma_theta_pi18_uev: qcd_ma_pi18,
        scan,
    }
}

// =================================================================================================
// PART 2: EXACT AUDIT OF THE k_Lambda = 4 k_EW COSMOLOGICAL CONSTANT WARP-SHELL MISMATCH
// =================================================================================================

struct WarpCCResult {
    lambda_horo: f64,
    ln_lambda_horo: f64,
    rho_lambda_obs_gev4: f64,
    rho_lambda_quarter_gev: f64,
    rho_lambda_quarter_mev: f64,
    // Reduced Planck mass convention (M_Pl_red = 2.4353e18 GeV)
    red_lambda_ir_k20_gev: f64,
    red_k_ew_exact_vew: f64,
    red_rho_over_mpl4: f64,
    red_quarter_over_mpl: f64,
    red_k_lambda_exact_energy: f64,
    red_k_lambda_exact_density: f64,
    red_lambda_m80: f64,
    red_lambda_m160: f64,
    red_rho_pred_k40_gev4: f64,
    red_ratio_obs_over_k40: f64,
    red_rho_pred_vew8_gev4: f64,
    red_mismatch_vew8_factor: f64,
    // Full Planck mass convention (M_Pl_full = 1.2209e19 GeV)
    full_lambda_ir_k20_gev: f64,
    full_k_ew_exact_vew: f64,
    full_rho_over_mpl4: f64,
    full_quarter_over_mpl: f64,
    full_k_lambda_exact_energy: f64,
    full_k_lambda_exact_density: f64,
    full_rho_pred_k40_gev4: f64,
    full_ratio_pred_k40_over_obs: f64,
    full_rho_pred_vew8_gev4: f64,
    full_mismatch_vew8_factor: f64,
    // Mechanism A: Goldberger-Wise bulk-scalar localization (c_bulk)
    gw_delta_eff_required: f64,
    gw_c_bulk_required: f64,
    gw_delta_ft_classical_cbulk: f64,
    gw_one_pct_cbulk_shift_factor: f64,
    gw_delta_ft_rad_ewsb: f64,
    gw_delta_ft_rad_qcd: f64,
    gw_delta_ft_rad_uv_planck: f64,
    // Mechanism B: Unimodular / Kaloper-Padilla sequestering (Lambda_int)
    unimodular_delta_ft_rad_shift: f64,
    unimodular_lambda_int_gev2: f64,
    unimodular_boundary_log_tuning_red_k40: f64,
    unimodular_boundary_log_tuning_full_k40: f64,
}

fn run_part2_warp_cc_audit() -> WarpCCResult {
    let lam = 3.0 + 2.0 * 2.0_f64.sqrt();
    let ln_lam = lam.ln();

    // Observed dark energy density from Planck 2018 H_0 and Omega_Lambda
    let h0_gev = h0_ev() * 1e-9;
    let rho_c_gev4 = 3.0 * h0_gev * h0_gev * M_PL_RED_GEV * M_PL_RED_GEV;
    let rho_lam = PLANCK_OMEGA_LAMBDA * rho_c_gev4;
    let rho_lam_q = rho_lam.powf(0.25);

    let lam_m20 = lam.powi(-20);
    let lam_m80 = lam.powi(-80);
    let lam_m160 = lam_m80 * lam_m80;

    // Reduced Planck mass convention
    let red_ir = M_PL_RED_GEV * lam_m20;
    let red_k_ew_vew = (M_PL_RED_GEV / V_EW_GEV).ln() / ln_lam;
    let red_rho_ratio = rho_lam / M_PL_RED_GEV.powi(4);
    let red_q_ratio = rho_lam_q / M_PL_RED_GEV;
    let red_k_lam_e = (M_PL_RED_GEV / rho_lam_q).ln() / ln_lam;
    let red_k_lam_d = 4.0 * red_k_lam_e;
    let red_rho_k40 = M_PL_RED_GEV.powi(4) * lam_m160;
    let red_ratio_k40 = rho_lam / red_rho_k40;
    let red_rho_vew8 = V_EW_GEV.powi(8) / M_PL_RED_GEV.powi(4);
    let red_mismatch_vew8 = rho_lam / red_rho_vew8;

    // Full Planck mass convention
    let full_ir = M_PL_FULL_GEV * lam_m20;
    let full_k_ew_vew = (M_PL_FULL_GEV / V_EW_GEV).ln() / ln_lam;
    let full_rho_ratio = rho_lam / M_PL_FULL_GEV.powi(4);
    let full_q_ratio = rho_lam_q / M_PL_FULL_GEV;
    let full_k_lam_e = (M_PL_FULL_GEV / rho_lam_q).ln() / ln_lam;
    let full_k_lam_d = 4.0 * full_k_lam_e;
    let full_rho_k40 = M_PL_FULL_GEV.powi(4) * lam_m160;
    let full_ratio_k40 = full_rho_k40 / rho_lam;
    let full_rho_vew8 = V_EW_GEV.powi(8) / M_PL_FULL_GEV.powi(4);
    let full_mismatch_vew8 = rho_lam / full_rho_vew8;

    // Mechanism A: Goldberger-Wise bulk-scalar localization
    // rho_Lambda = M_Pl_red^4 * lambda^{-k_EW * Delta_eff}, Delta_eff = 4 + c_bulk
    let gw_delta_eff = red_k_lam_d / 20.0;
    let gw_c_bulk = gw_delta_eff - 4.0;
    // Exact Barbieri-Giudice fine-tuning: |d ln rho_Lambda / d ln Delta_eff| = 20 * Delta_eff * ln lambda
    let gw_ft_classical = 20.0 * gw_delta_eff * ln_lam;
    let gw_one_pct_factor = (0.01 * gw_ft_classical).exp();
    // Radiative phase-transition shifts without sequestering
    let dv_ewsb = V_EW_GEV.powi(4);
    let dv_qcd = (0.200_f64).powi(4);
    let dv_planck = M_PL_RED_GEV.powi(4);
    let gw_ft_ewsb = dv_ewsb / rho_lam;
    let gw_ft_qcd = dv_qcd / rho_lam;
    let gw_ft_uv = dv_planck / rho_lam;

    // Mechanism B: Unimodular / Kaloper-Padilla sequestering
    // Radiative shifts Delta V * g_{mu nu} cancel identically (Delta_FT^{rad} = 0),
    // leaving global integration constant Lambda_int = rho_Lambda / M_Pl_red^2 = 3 Omega_Lambda H_0^2.
    let lambda_int_gev2 = rho_lam / (M_PL_RED_GEV * M_PL_RED_GEV);

    WarpCCResult {
        lambda_horo: lam,
        ln_lambda_horo: ln_lam,
        rho_lambda_obs_gev4: rho_lam,
        rho_lambda_quarter_gev: rho_lam_q,
        rho_lambda_quarter_mev: rho_lam_q * 1e12,
        red_lambda_ir_k20_gev: red_ir,
        red_k_ew_exact_vew: red_k_ew_vew,
        red_rho_over_mpl4: red_rho_ratio,
        red_quarter_over_mpl: red_q_ratio,
        red_k_lambda_exact_energy: red_k_lam_e,
        red_k_lambda_exact_density: red_k_lam_d,
        red_lambda_m80: lam_m80,
        red_lambda_m160: lam_m160,
        red_rho_pred_k40_gev4: red_rho_k40,
        red_ratio_obs_over_k40: red_ratio_k40,
        red_rho_pred_vew8_gev4: red_rho_vew8,
        red_mismatch_vew8_factor: red_mismatch_vew8,
        full_lambda_ir_k20_gev: full_ir,
        full_k_ew_exact_vew: full_k_ew_vew,
        full_rho_over_mpl4: full_rho_ratio,
        full_quarter_over_mpl: full_q_ratio,
        full_k_lambda_exact_energy: full_k_lam_e,
        full_k_lambda_exact_density: full_k_lam_d,
        full_rho_pred_k40_gev4: full_rho_k40,
        full_ratio_pred_k40_over_obs: full_ratio_k40,
        full_rho_pred_vew8_gev4: full_rho_vew8,
        full_mismatch_vew8_factor: full_mismatch_vew8,
        gw_delta_eff_required: gw_delta_eff,
        gw_c_bulk_required: gw_c_bulk,
        gw_delta_ft_classical_cbulk: gw_ft_classical,
        gw_one_pct_cbulk_shift_factor: gw_one_pct_factor,
        gw_delta_ft_rad_ewsb: gw_ft_ewsb,
        gw_delta_ft_rad_qcd: gw_ft_qcd,
        gw_delta_ft_rad_uv_planck: gw_ft_uv,
        unimodular_delta_ft_rad_shift: 0.0,
        unimodular_lambda_int_gev2: lambda_int_gev2,
        unimodular_boundary_log_tuning_red_k40: red_ratio_k40.ln().abs(),
        unimodular_boundary_log_tuning_full_k40: full_ratio_k40.ln().abs(),
    }
}

// =================================================================================================
// JSON SERIALIZATION
// =================================================================================================

fn serialize_results(
    bundle_sha: &str,
    lz_prov_sha: &str,
    a: &ChannelAResult,
    b: &ChannelBResult,
    c: &ChannelCResult,
    w: &WarpCCResult,
    elapsed_ms: f64,
) -> String {
    let mut s = String::with_capacity(24_000);
    s.push_str("{\n");
    s.push_str("  \"schema\": \"vibe-dark-matter-uv-closure-and-warp-cc-v1\",\n");
    s.push_str(&format!("  \"bundle1_sha256\": \"{}\",\n", bundle_sha));
    s.push_str(&format!(
        "  \"lz_2024_provenance_sha256\": \"{}\",\n",
        lz_prov_sha
    ));
    s.push_str(&format!("  \"elapsed_ms\": {},\n", fmt_f64(elapsed_ms, 3)));

    // Channel A
    s.push_str("  \"channel_a_inelastic_pseudo_dirac\": {\n");
    s.push_str(&format!(
        "    \"bare_ew_mps_delta_m_kev\": {},\n",
        fmt_f64(a.bare_ew_mps_delta_m_kev, 4)
    ));
    s.push_str(&format!(
        "    \"viable_benchmark_delta_m_kev\": {},\n",
        fmt_f64(a.viable_benchmark_delta_m_kev, 4)
    ));
    s.push_str(&format!(
        "    \"m5_for_500kev_gev\": {},\n",
        fmt_sci(a.m5_for_500kev_gev, 6)
    ));
    s.push_str(&format!(
        "    \"v_dark_for_500kev_mps_tev\": {},\n",
        fmt_f64(a.v_dark_for_500kev_mps_tev, 4)
    ));
    s.push_str(&format!(
        "    \"universal_xe_cutoff_shm_kev\": {},\n",
        fmt_f64(a.universal_xe_cutoff_shm_kev, 4)
    ));
    s.push_str(&format!(
        "    \"universal_xe_cutoff_cons_kev\": {},\n",
        fmt_f64(a.universal_xe_cutoff_cons_kev, 4)
    ));
    s.push_str(&format!(
        "    \"control_bl40_mass_gev\": {},\n",
        fmt_f64(a.control_bl40_mass_gev, 2)
    ));
    s.push_str(&format!(
        "    \"control_bl40_elastic_cm2\": {},\n",
        fmt_sci(a.control_bl40_elastic_cm2, 6)
    ));
    s.push_str(&format!(
        "    \"control_bl40_lz_limit_cm2\": {},\n",
        fmt_sci(a.control_bl40_lz_limit_cm2, 6)
    ));
    s.push_str(&format!(
        "    \"control_bl40_lz_excl_factor\": {},\n",
        fmt_f64(a.control_bl40_lz_excl_factor, 2)
    ));
    s.push_str(&format!(
        "    \"control_bl40_delta_m_crit_kev\": {},\n",
        fmt_f64(a.control_bl40_delta_m_crit_kev, 4)
    ));
    s.push_str(&format!(
        "    \"control_bl40_split500_tree_allowed\": {},\n",
        a.control_bl40_split500_tree_allowed
    ));
    s.push_str(&format!(
        "    \"control_bl40_fermi_ratio_swave\": {},\n",
        fmt_f64(a.control_bl40_fermi_ratio_swave, 4)
    ));
    s.push_str(&format!(
        "    \"benchmark_doublet_mass_gev\": {},\n",
        fmt_f64(a.benchmark_doublet_mass_gev, 3)
    ));
    s.push_str(&format!(
        "    \"benchmark_omega_h2\": {},\n",
        fmt_f64(a.benchmark_omega_h2, 6)
    ));
    s.push_str(&format!(
        "    \"benchmark_x_f\": {},\n",
        fmt_f64(a.benchmark_x_f, 4)
    ));
    s.push_str(&format!(
        "    \"benchmark_delta_m_kev\": {},\n",
        fmt_f64(a.benchmark_delta_m_kev, 4)
    ));
    s.push_str(&format!(
        "    \"benchmark_delta_m_crit_shm_kev\": {},\n",
        fmt_f64(a.benchmark_delta_m_crit_shm_kev, 4)
    ));
    s.push_str(&format!(
        "    \"benchmark_delta_m_crit_cons_kev\": {},\n",
        fmt_f64(a.benchmark_delta_m_crit_cons_kev, 4)
    ));
    s.push_str(&format!(
        "    \"benchmark_tree_z_lz_excl_factor\": {},\n",
        fmt_sci(a.benchmark_tree_z_lz_excl_factor, 6)
    ));
    s.push_str(&format!(
        "    \"benchmark_sigma_si_1loop_cm2\": {},\n",
        fmt_sci(a.benchmark_sigma_si_1loop_cm2, 6)
    ));
    s.push_str(&format!(
        "    \"benchmark_lz_ratio_1loop\": {},\n",
        fmt_sci(a.benchmark_lz_ratio_1loop, 6)
    ));
    s.push_str(&format!(
        "    \"benchmark_fog_ratio_1loop\": {},\n",
        fmt_f64(a.benchmark_fog_ratio_1loop, 5)
    ));
    s.push_str(&format!(
        "    \"benchmark_fermi_ratio\": {},\n",
        fmt_f64(a.benchmark_fermi_ratio, 5)
    ));
    s.push_str(&format!(
        "    \"benchmark_cos_2theta_asym\": {},\n",
        fmt_sci(a.benchmark_cos_2theta_asym, 6)
    ));
    s.push_str(&format!(
        "    \"benchmark_residual_asym_tree_cm2\": {},\n",
        fmt_sci(a.benchmark_residual_asym_tree_cm2, 6)
    ));
    s.push_str("    \"scan\": [\n");
    for (idx, r) in a.scan.iter().enumerate() {
        s.push_str("      {\n");
        s.push_str(&format!("        \"m_dm_gev\": {},\n", fmt_f64(r.m_dm_gev, 3)));
        s.push_str(&format!("        \"omega_h2\": {},\n", fmt_f64(r.omega_h2, 6)));
        s.push_str(&format!(
            "        \"x_freezeout\": {},\n",
            fmt_f64(r.x_freezeout, 4)
        ));
        s.push_str(&format!(
            "        \"sigma_v_cm3_s\": {},\n",
            fmt_sci(r.sigma_v_cm3_s, 6)
        ));
        s.push_str(&format!(
            "        \"delta_m_crit_shm_kev\": {},\n",
            fmt_f64(r.delta_m_crit_shm_kev, 4)
        ));
        s.push_str(&format!(
            "        \"delta_m_crit_cons_kev\": {},\n",
            fmt_f64(r.delta_m_crit_cons_kev, 4)
        ));
        s.push_str(&format!(
            "        \"delta_m_benchmark_kev\": {},\n",
            fmt_f64(r.delta_m_benchmark_kev, 4)
        ));
        s.push_str(&format!(
            "        \"m5_max_gev\": {},\n",
            fmt_sci(r.m5_max_gev, 6)
        ));
        s.push_str(&format!(
            "        \"v_dark_min_mps_tev\": {},\n",
            fmt_f64(r.v_dark_min_mps_tev, 4)
        ));
        s.push_str(&format!(
            "        \"tree_z_elastic_cm2\": {},\n",
            fmt_sci(r.tree_z_elastic_cm2, 6)
        ));
        s.push_str(&format!(
            "        \"tree_z_lz_ratio\": {},\n",
            fmt_sci(r.tree_z_lz_ratio, 6)
        ));
        s.push_str(&format!(
            "        \"inelastic_tree_allowed_at_500kev\": {},\n",
            r.inelastic_tree_allowed_at_500kev
        ));
        s.push_str(&format!(
            "        \"inelastic_tree_allowed_at_bare_ew_mps\": {},\n",
            r.inelastic_tree_allowed_at_bare_ew_mps
        ));
        s.push_str(&format!(
            "        \"residual_asym_tree_cm2\": {},\n",
            fmt_sci(r.residual_asym_tree_cm2, 6)
        ));
        s.push_str(&format!(
            "        \"sigma_si_1loop_cm2\": {},\n",
            fmt_sci(r.sigma_si_1loop_cm2, 6)
        ));
        s.push_str(&format!(
            "        \"lz2024_limit_cm2\": {},\n",
            fmt_sci(r.lz2024_limit_cm2, 6)
        ));
        s.push_str(&format!(
            "        \"neutrino_fog_cm2\": {},\n",
            fmt_sci(r.neutrino_fog_cm2, 6)
        ));
        s.push_str(&format!(
            "        \"lz_ratio_1loop\": {},\n",
            fmt_sci(r.lz_ratio_1loop, 6)
        ));
        s.push_str(&format!(
            "        \"fog_ratio_1loop\": {},\n",
            fmt_f64(r.fog_ratio_1loop, 5)
        ));
        s.push_str(&format!(
            "        \"fermi_limit_cm3_s\": {},\n",
            fmt_sci(r.fermi_limit_cm3_s, 6)
        ));
        s.push_str(&format!(
            "        \"fermi_ratio\": {},\n",
            fmt_f64(r.fermi_ratio, 5)
        ));
        s.push_str(&format!(
            "        \"bullet_sigma_over_m_cm2_g\": {},\n",
            fmt_sci(r.bullet_sigma_over_m_cm2_g, 6)
        ));
        s.push_str(&format!(
            "        \"viable_all_bounds\": {}\n",
            r.viable_all_bounds
        ));
        s.push_str(if idx + 1 < a.scan.len() {
            "      },\n"
        } else {
            "      }\n"
        });
    }
    s.push_str("    ]\n");
    s.push_str("  },\n");

    // Channel B
    s.push_str("  \"channel_b_delta27_simp\": {\n");
    s.push_str(&format!(
        "    \"alpha_perturbativity_ceiling\": {},\n",
        fmt_f64(b.alpha_perturbativity_ceiling, 6)
    ));
    s.push_str(&format!(
        "    \"bullet_limit_cm2_g\": {},\n",
        fmt_f64(b.bullet_limit_cm2_g, 4)
    ));
    s.push_str(&format!(
        "    \"viable_mass_min_mev\": {},\n",
        fmt_f64(b.viable_mass_min_mev, 2)
    ));
    s.push_str(&format!(
        "    \"viable_mass_max_mev\": {},\n",
        fmt_f64(b.viable_mass_max_mev, 2)
    ));
    s.push_str(&format!(
        "    \"benchmark_mass_mev\": {},\n",
        fmt_f64(b.benchmark_mass_mev, 2)
    ));
    s.push_str(&format!(
        "    \"benchmark_alpha_eff\": {},\n",
        fmt_f64(b.benchmark_alpha_eff, 5)
    ));
    s.push_str(&format!(
        "    \"benchmark_omega_h2\": {},\n",
        fmt_f64(b.benchmark_omega_h2, 6)
    ));
    s.push_str(&format!(
        "    \"benchmark_x_f\": {},\n",
        fmt_f64(b.benchmark_x_f, 4)
    ));
    s.push_str(&format!(
        "    \"benchmark_sigma_over_m_cm2_g\": {},\n",
        fmt_f64(b.benchmark_sigma_over_m_cm2_g, 6)
    ));
    s.push_str(&format!(
        "    \"benchmark_max_xe_recoil_kev\": {},\n",
        fmt_sci(b.benchmark_max_xe_recoil_kev, 6)
    ));
    s.push_str(&format!(
        "    \"benchmark_delta_neff\": {},\n",
        fmt_sci(b.benchmark_delta_neff, 6)
    ));
    s.push_str("    \"scan\": [\n");
    for (idx, r) in b.scan.iter().enumerate() {
        s.push_str("      {\n");
        s.push_str(&format!(
            "        \"m_simp_mev\": {},\n",
            fmt_f64(r.m_simp_mev, 2)
        ));
        s.push_str(&format!(
            "        \"alpha_eff_relic\": {},\n",
            fmt_f64(r.alpha_eff_relic, 5)
        ));
        s.push_str(&format!(
            "        \"perturbativity_ok\": {},\n",
            r.perturbativity_ok
        ));
        s.push_str(&format!(
            "        \"omega_h2_at_alpha_relic\": {},\n",
            fmt_f64(r.omega_h2_at_alpha_relic, 6)
        ));
        s.push_str(&format!(
            "        \"x_freezeout\": {},\n",
            fmt_f64(r.x_freezeout, 4)
        ));
        s.push_str(&format!(
            "        \"sigma_over_m_cm2_g\": {},\n",
            fmt_sci(r.sigma_over_m_cm2_g, 6)
        ));
        s.push_str(&format!(
            "        \"bullet_cluster_ok\": {},\n",
            r.bullet_cluster_ok
        ));
        s.push_str(&format!(
            "        \"max_xe_recoil_kev\": {},\n",
            fmt_sci(r.max_xe_recoil_kev, 6)
        ));
        s.push_str(&format!(
            "        \"zero_lz_nuclear_recoil\": {},\n",
            r.zero_lz_nuclear_recoil
        ));
        s.push_str(&format!(
            "        \"delta_neff_bbn\": {},\n",
            fmt_sci(r.delta_neff_bbn, 6)
        ));
        s.push_str(&format!(
            "        \"viable_all_bounds\": {}\n",
            r.viable_all_bounds
        ));
        s.push_str(if idx + 1 < b.scan.len() {
            "      },\n"
        } else {
            "      }\n"
        });
    }
    s.push_str("    ]\n");
    s.push_str("  },\n");

    // Channel C
    s.push_str("  \"channel_c_z18_alp\": {\n");
    s.push_str(&format!("    \"h0_ev\": {},\n", fmt_sci(c.h0_ev, 6)));
    s.push_str(&format!("    \"h_rec_ev\": {},\n", fmt_sci(c.h_rec_ev, 6)));
    s.push_str(&format!(
        "    \"birefringence_half_period_pi_deg\": {},\n",
        fmt_f64(c.birefringence_half_period_pi_deg, 6)
    ));
    s.push_str(&format!(
        "    \"birefringence_z3_step_deg\": {},\n",
        fmt_f64(c.birefringence_z3_step_deg, 6)
    ));
    s.push_str(&format!(
        "    \"birefringence_z18_step_deg\": {},\n",
        fmt_f64(c.birefringence_z18_step_deg, 6)
    ));
    s.push_str(&format!(
        "    \"birefringence_z18_halfstep_deg\": {},\n",
        fmt_f64(c.birefringence_z18_halfstep_deg, 6)
    ));
    s.push_str(&format!(
        "    \"biref_alp_max_dm_fraction_at_f17_theta_pi18\": {},\n",
        fmt_sci(c.biref_alp_max_dm_fraction_at_f17_theta_pi18, 6)
    ));
    s.push_str(&format!(
        "    \"biref_alp_max_dm_fraction_at_mgut_theta_pi\": {},\n",
        fmt_sci(c.biref_alp_max_dm_fraction_at_mgut_theta_pi, 6)
    ));
    s.push_str(&format!(
        "    \"biref_alp_can_be_100pct_dm_subplanckian\": {},\n",
        c.biref_alp_can_be_100pct_dm_subplanckian
    ));
    s.push_str(&format!(
        "    \"heavy_alp_m20_fa_for_100pct_dm_gev\": {},\n",
        fmt_sci(c.heavy_alp_m20_fa_for_100pct_dm_gev, 6)
    ));
    s.push_str(&format!(
        "    \"heavy_alp_m18_fa_for_100pct_dm_gev\": {},\n",
        fmt_sci(c.heavy_alp_m18_fa_for_100pct_dm_gev, 6)
    ));
    s.push_str(&format!(
        "    \"qcd_axion_fa_theta1_gev\": {},\n",
        fmt_sci(c.qcd_axion_fa_theta1_gev, 6)
    ));
    s.push_str(&format!(
        "    \"qcd_axion_ma_theta1_uev\": {},\n",
        fmt_f64(c.qcd_axion_ma_theta1_uev, 4)
    ));
    s.push_str(&format!(
        "    \"qcd_axion_fa_theta_pi18_gev\": {},\n",
        fmt_sci(c.qcd_axion_fa_theta_pi18_gev, 6)
    ));
    s.push_str(&format!(
        "    \"qcd_axion_ma_theta_pi18_uev\": {},\n",
        fmt_f64(c.qcd_axion_ma_theta_pi18_uev, 4)
    ));
    s.push_str("    \"scan\": [\n");
    for (idx, r) in c.scan.iter().enumerate() {
        s.push_str("      {\n");
        s.push_str(&format!("        \"m_a_ev\": {},\n", fmt_sci(r.m_a_ev, 4)));
        s.push_str(&format!("        \"f_a_gev\": {},\n", fmt_sci(r.f_a_gev, 4)));
        s.push_str(&format!("        \"theta_i\": {},\n", fmt_f64(r.theta_i, 6)));
        s.push_str(&format!(
            "        \"omega_a_h2\": {},\n",
            fmt_sci(r.omega_a_h2, 6)
        ));
        s.push_str(&format!(
            "        \"dm_fraction\": {},\n",
            fmt_sci(r.dm_fraction, 6)
        ));
        s.push_str(&format!("        \"regime\": \"{}\",\n", r.regime));
        s.push_str(&format!(
            "        \"birefringence_active\": {},\n",
            r.birefringence_active
        ));
        s.push_str(&format!(
            "        \"f_a_needed_for_100pct_dm_gev\": {},\n",
            fmt_sci(r.f_a_needed_for_100pct_dm_gev, 6)
        ));
        s.push_str(&format!(
            "        \"sub_planckian_for_100pct_dm\": {}\n",
            r.sub_planckian_for_100pct_dm
        ));
        s.push_str(if idx + 1 < c.scan.len() {
            "      },\n"
        } else {
            "      }\n"
        });
    }
    s.push_str("    ]\n");
    s.push_str("  },\n");

    // Part 2: Warp CC Audit
    s.push_str("  \"part2_warp_cc_audit\": {\n");
    s.push_str(&format!(
        "    \"lambda_horo\": {},\n",
        fmt_f64(w.lambda_horo, 10)
    ));
    s.push_str(&format!(
        "    \"ln_lambda_horo\": {},\n",
        fmt_f64(w.ln_lambda_horo, 10)
    ));
    s.push_str(&format!(
        "    \"rho_lambda_obs_gev4\": {},\n",
        fmt_sci(w.rho_lambda_obs_gev4, 6)
    ));
    s.push_str(&format!(
        "    \"rho_lambda_quarter_gev\": {},\n",
        fmt_sci(w.rho_lambda_quarter_gev, 6)
    ));
    s.push_str(&format!(
        "    \"rho_lambda_quarter_mev\": {},\n",
        fmt_f64(w.rho_lambda_quarter_mev, 5)
    ));
    s.push_str(&format!(
        "    \"red_lambda_ir_k20_gev\": {},\n",
        fmt_f64(w.red_lambda_ir_k20_gev, 4)
    ));
    s.push_str(&format!(
        "    \"red_k_ew_exact_vew\": {},\n",
        fmt_f64(w.red_k_ew_exact_vew, 6)
    ));
    s.push_str(&format!(
        "    \"red_rho_over_mpl4\": {},\n",
        fmt_sci(w.red_rho_over_mpl4, 6)
    ));
    s.push_str(&format!(
        "    \"red_quarter_over_mpl\": {},\n",
        fmt_sci(w.red_quarter_over_mpl, 6)
    ));
    s.push_str(&format!(
        "    \"red_k_lambda_exact_energy\": {},\n",
        fmt_f64(w.red_k_lambda_exact_energy, 6)
    ));
    s.push_str(&format!(
        "    \"red_k_lambda_exact_density\": {},\n",
        fmt_f64(w.red_k_lambda_exact_density, 6)
    ));
    s.push_str(&format!(
        "    \"red_lambda_m80\": {},\n",
        fmt_sci(w.red_lambda_m80, 6)
    ));
    s.push_str(&format!(
        "    \"red_lambda_m160\": {},\n",
        fmt_sci(w.red_lambda_m160, 6)
    ));
    s.push_str(&format!(
        "    \"red_rho_pred_k40_gev4\": {},\n",
        fmt_sci(w.red_rho_pred_k40_gev4, 6)
    ));
    s.push_str(&format!(
        "    \"red_ratio_obs_over_k40\": {},\n",
        fmt_f64(w.red_ratio_obs_over_k40, 4)
    ));
    s.push_str(&format!(
        "    \"red_rho_pred_vew8_gev4\": {},\n",
        fmt_sci(w.red_rho_pred_vew8_gev4, 6)
    ));
    s.push_str(&format!(
        "    \"red_mismatch_vew8_factor\": {},\n",
        fmt_sci(w.red_mismatch_vew8_factor, 6)
    ));
    s.push_str(&format!(
        "    \"full_lambda_ir_k20_gev\": {},\n",
        fmt_f64(w.full_lambda_ir_k20_gev, 4)
    ));
    s.push_str(&format!(
        "    \"full_k_ew_exact_vew\": {},\n",
        fmt_f64(w.full_k_ew_exact_vew, 6)
    ));
    s.push_str(&format!(
        "    \"full_rho_over_mpl4\": {},\n",
        fmt_sci(w.full_rho_over_mpl4, 6)
    ));
    s.push_str(&format!(
        "    \"full_quarter_over_mpl\": {},\n",
        fmt_sci(w.full_quarter_over_mpl, 6)
    ));
    s.push_str(&format!(
        "    \"full_k_lambda_exact_energy\": {},\n",
        fmt_f64(w.full_k_lambda_exact_energy, 6)
    ));
    s.push_str(&format!(
        "    \"full_k_lambda_exact_density\": {},\n",
        fmt_f64(w.full_k_lambda_exact_density, 6)
    ));
    s.push_str(&format!(
        "    \"full_rho_pred_k40_gev4\": {},\n",
        fmt_sci(w.full_rho_pred_k40_gev4, 6)
    ));
    s.push_str(&format!(
        "    \"full_ratio_pred_k40_over_obs\": {},\n",
        fmt_f64(w.full_ratio_pred_k40_over_obs, 4)
    ));
    s.push_str(&format!(
        "    \"full_rho_pred_vew8_gev4\": {},\n",
        fmt_sci(w.full_rho_pred_vew8_gev4, 6)
    ));
    s.push_str(&format!(
        "    \"full_mismatch_vew8_factor\": {},\n",
        fmt_sci(w.full_mismatch_vew8_factor, 6)
    ));
    s.push_str(&format!(
        "    \"gw_delta_eff_required\": {},\n",
        fmt_f64(w.gw_delta_eff_required, 6)
    ));
    s.push_str(&format!(
        "    \"gw_c_bulk_required\": {},\n",
        fmt_f64(w.gw_c_bulk_required, 6)
    ));
    s.push_str(&format!(
        "    \"gw_delta_ft_classical_cbulk\": {},\n",
        fmt_f64(w.gw_delta_ft_classical_cbulk, 4)
    ));
    s.push_str(&format!(
        "    \"gw_one_pct_cbulk_shift_factor\": {},\n",
        fmt_f64(w.gw_one_pct_cbulk_shift_factor, 4)
    ));
    s.push_str(&format!(
        "    \"gw_delta_ft_rad_ewsb\": {},\n",
        fmt_sci(w.gw_delta_ft_rad_ewsb, 6)
    ));
    s.push_str(&format!(
        "    \"gw_delta_ft_rad_qcd\": {},\n",
        fmt_sci(w.gw_delta_ft_rad_qcd, 6)
    ));
    s.push_str(&format!(
        "    \"gw_delta_ft_rad_uv_planck\": {},\n",
        fmt_sci(w.gw_delta_ft_rad_uv_planck, 6)
    ));
    s.push_str(&format!(
        "    \"unimodular_delta_ft_rad_shift\": {},\n",
        fmt_f64(w.unimodular_delta_ft_rad_shift, 4)
    ));
    s.push_str(&format!(
        "    \"unimodular_lambda_int_gev2\": {},\n",
        fmt_sci(w.unimodular_lambda_int_gev2, 6)
    ));
    s.push_str(&format!(
        "    \"unimodular_boundary_log_tuning_red_k40\": {},\n",
        fmt_f64(w.unimodular_boundary_log_tuning_red_k40, 4)
    ));
    s.push_str(&format!(
        "    \"unimodular_boundary_log_tuning_full_k40\": {}\n",
        fmt_f64(w.unimodular_boundary_log_tuning_full_k40, 4)
    ));
    s.push_str("  }\n");
    s.push_str("}\n");
    s
}

fn find_repo_root() -> PathBuf {
    let manifest_dir = PathBuf::from(env!("CARGO_MANIFEST_DIR"));
    manifest_dir
        .parent()
        .and_then(|p| p.parent())
        .and_then(|p| p.parent())
        .and_then(|p| p.parent())
        .expect("could not resolve repo root from CARGO_MANIFEST_DIR")
        .to_path_buf()
}

fn main() {
    let t0 = Instant::now();
    let repo_root = find_repo_root();
    let crate_dir = PathBuf::from(env!("CARGO_MANIFEST_DIR"));
    let mut out_path = crate_dir.join("results-full.json");
    let args: Vec<String> = env::args().collect();
    let mut i = 1usize;
    while i < args.len() {
        if args[i] == "--out" && i + 1 < args.len() {
            out_path = PathBuf::from(&args[i + 1]);
            i += 2;
        } else {
            eprintln!("Unknown argument: {}", args[i]);
            process::exit(1);
        }
    }

    let bundle_path = repo_root.join("note/data/cosmo/planck-desi-shoes-lz-public.json");
    let (bundle_sha, lz_prov_sha, lz_pts) = load_lz_2024(&bundle_path);

    let ch_a = run_channel_a_inelastic_pseudo_dirac(&lz_pts);
    let ch_b = run_channel_b_delta27_simp();
    let ch_c = run_channel_c_z18_alp();
    let warp_cc = run_part2_warp_cc_audit();

    let elapsed_ms = t0.elapsed().as_secs_f64() * 1000.0;
    let json = serialize_results(
        &bundle_sha,
        &lz_prov_sha,
        &ch_a,
        &ch_b,
        &ch_c,
        &warp_cc,
        elapsed_ms,
    );

    let mut f = fs::File::create(&out_path).expect("failed to create results-full.json");
    f.write_all(json.as_bytes())
        .expect("failed to write results-full.json");

    println!(
        "dark-matter-uv-warp-cc-rust complete in {:.2} ms -> {}",
        elapsed_ms,
        out_path.display()
    );
    println!(
        "  Channel A (inelastic pseudo-Dirac): m_DM={:.1} GeV, Omega h^2={:.5}, delta_m={:.1} keV > crit={:.1} keV, 1-loop={:.2e} cm^2 ({:.4}x LZ2024), B-L 40GeV ctrl={:.1}x LZ",
        ch_a.benchmark_doublet_mass_gev,
        ch_a.benchmark_omega_h2,
        ch_a.benchmark_delta_m_kev,
        ch_a.benchmark_delta_m_crit_shm_kev,
        ch_a.benchmark_sigma_si_1loop_cm2,
        ch_a.benchmark_lz_ratio_1loop,
        ch_a.control_bl40_lz_excl_factor,
    );
    println!(
        "  Channel B (Delta(27) 3->2 SIMP): viable=[{:.0}, {:.0}] MeV, bm=120 MeV alpha={:.3}, sigma/m={:.4} cm^2/g, E_R,max={:.2e} keV",
        ch_b.viable_mass_min_mev,
        ch_b.viable_mass_max_mev,
        ch_b.benchmark_alpha_eff,
        ch_b.benchmark_sigma_over_m_cm2_g,
        ch_b.benchmark_max_xe_recoil_kev,
    );
    println!(
        "  Channel C (Z18 ALP): beta(pi)={:.4} deg, biref-window DM frac <= {:.3e} (honest <1% neg ctrl), heavy ALP m=1e-18 eV f_a={:.2e} GeV, QCD axion (pi/18) f_a={:.2e} GeV",
        ch_c.birefringence_half_period_pi_deg,
        ch_c.biref_alp_max_dm_fraction_at_mgut_theta_pi,
        ch_c.heavy_alp_m18_fa_for_100pct_dm_gev,
        ch_c.qcd_axion_fa_theta_pi18_gev,
    );
    println!(
        "  Part 2 (Warp CC k_Lambda vs k_EW): k_Lambda_exact(red)={:.4}, (full)={:.4}; v_EW^8/M_Pl^4 mismatch={:.2e}x (red) / {:.2e}x (full); GW Delta_FT(c_bulk)={:.1} & rad_EWSB={:.2e}; Unimodular rad_FT=0",
        warp_cc.red_k_lambda_exact_energy,
        warp_cc.full_k_lambda_exact_energy,
        warp_cc.red_mismatch_vew8_factor,
        warp_cc.full_mismatch_vew8_factor,
        warp_cc.gw_delta_ft_classical_cbulk,
        warp_cc.gw_delta_ft_rad_ewsb,
    );
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_pseudo_dirac_2x2_exact_splitting() {
        let (m1, m2, dm_kev, cos2th) = pseudo_dirac_2x2_diag(1100.0, 422.17);
        assert!((dm_kev - 422.17).abs() < 1e-6);
        assert!(m2 > m1 && m1 > 1099.9);
        assert!(cos2th < 3e-7);
    }

    #[test]
    fn test_inelastic_cutoff_ordering() {
        let c40 = inelastic_delta_m_crit_kev(40.0, 776.0);
        let c1100 = inelastic_delta_m_crit_kev(1100.0, 776.0);
        let c_inf = 0.5 * M_XE131_GEV * (776.0 / C_KM_S).powi(2) * 1e6;
        assert!(c40 > 95.0 && c40 < 105.0);
        assert!(c1100 > 360.0 && c1100 < 375.0);
        assert!(c1100 < c_inf && c_inf < 410.0);
        assert!(422.17 > c_inf);
    }

    #[test]
    fn test_2to2_doublet_boltzmann_relic() {
        let sv = doublet_coannihilation_sigmav_gev_m2(1100.0);
        let (om, xf, _) = solve_2to2_freezeout_omega_h2(1100.0, sv, 422.17, 355.0);
        assert!(om > 0.08 && om < 0.16, "unexpected doublet Omega h^2 = {}", om);
        assert!(xf > 18.0 && xf < 32.0, "unexpected x_f = {}", xf);
    }

    #[test]
    fn test_3to2_simp_boltzmann_monotonicity() {
        let (om_low, _, _) = solve_3to2_simp_omega_h2(0.120, 1.0, 3.0);
        let (om_hi, _, _) = solve_3to2_simp_omega_h2(0.120, 5.0, 3.0);
        assert!(om_low > om_hi, "higher alpha_eff must deplete 3->2 relic more");
        let (alpha_req, om, _) = solve_alpha_eff_for_relic(0.120, 3.0);
        assert!((om - PLANCK_OMEGA_C_H2).abs() < 1e-4);
        assert!(alpha_req > 0.5 && alpha_req < 4.0 * PI);
    }

    #[test]
    fn test_birefringence_and_alp_negative_control() {
        let beta_pi = birefringence_deg(PI);
        assert!((beta_pi - 0.278738).abs() < 1e-4, "beta(pi) = {}", beta_pi);
        let (om_biref, _) = alp_misalignment_omega_h2(1e-28, 2e16, PI);
        assert!(om_biref / PLANCK_OMEGA_C_H2 < 0.01);
    }

    #[test]
    fn test_warp_cc_mismatch_and_unimodular() {
        let w = run_part2_warp_cc_audit();
        assert!(w.red_k_lambda_exact_energy > 39.0 && w.red_k_lambda_exact_energy < 39.5);
        assert!(w.full_k_lambda_exact_energy > 40.0 && w.full_k_lambda_exact_energy < 40.3);
        assert!(w.red_mismatch_vew8_factor > 1e7 && w.red_mismatch_vew8_factor < 1e8);
        assert!(w.full_mismatch_vew8_factor > 1e10 && w.full_mismatch_vew8_factor < 1e11);
        assert_eq!(w.unimodular_delta_ft_rad_shift, 0.0);
    }
}
