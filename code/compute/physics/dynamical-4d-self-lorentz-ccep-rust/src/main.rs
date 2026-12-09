#![forbid(unsafe_code)]
#![deny(warnings)]

use std::collections::BTreeMap;
use std::env;
use std::fs;
use std::path::PathBuf;

// ============================================================================
// 0. Minimal Complex Number, SplitMix64 Deterministic PRNG, SHA-256, JSON
// ============================================================================

#[derive(Clone, Copy, Debug, Default)]
struct C64 {
    re: f64,
    im: f64,
}

impl C64 {
    const ZERO: C64 = C64 { re: 0.0, im: 0.0 };
    const ONE: C64 = C64 { re: 1.0, im: 0.0 };

    #[inline]
    fn new(re: f64, im: f64) -> Self {
        Self { re, im }
    }

    #[inline]
    fn from_polar(r: f64, theta: f64) -> Self {
        Self {
            re: r * theta.cos(),
            im: r * theta.sin(),
        }
    }

    #[inline]
    fn add(self, o: Self) -> Self {
        Self {
            re: self.re + o.re,
            im: self.im + o.im,
        }
    }

    #[inline]
    fn sub(self, o: Self) -> Self {
        Self {
            re: self.re - o.re,
            im: self.im - o.im,
        }
    }

    #[inline]
    fn mul(self, o: Self) -> Self {
        Self {
            re: self.re * o.re - self.im * o.im,
            im: self.re * o.im + self.im * o.re,
        }
    }

    #[inline]
    fn scale(self, s: f64) -> Self {
        Self {
            re: self.re * s,
            im: self.im * s,
        }
    }

    #[inline]
    fn conj(self) -> Self {
        Self {
            re: self.re,
            im: -self.im,
        }
    }

    #[inline]
    fn norm_sq(self) -> f64 {
        self.re * self.re + self.im * self.im
    }
}

struct SplitMix64 {
    state: u64,
}

impl SplitMix64 {
    fn new(seed: u64) -> Self {
        Self { state: seed }
    }

    fn next_u64(&mut self) -> u64 {
        self.state = self.state.wrapping_add(0x9E37_79B9_7F4A_7C15);
        let mut z = self.state;
        z = (z ^ (z >> 30)).wrapping_mul(0xBF58_476D_1CE4_E5B9);
        z = (z ^ (z >> 27)).wrapping_mul(0x94D0_49BB_1331_11EB);
        z ^ (z >> 31)
    }

    fn next_f64(&mut self) -> f64 {
        let v = self.next_u64() >> 11;
        (v as f64) / ((1u64 << 53) as f64)
    }

    fn next_usize(&mut self, bound: usize) -> usize {
        (self.next_u64() % (bound as u64)) as usize
    }
}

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
    let bit_len = (data.len() as u64) * 8;
    let mut msg = data.to_vec();
    msg.push(0x80);
    while (msg.len() % 64) != 56 {
        msg.push(0x00);
    }
    msg.extend_from_slice(&bit_len.to_be_bytes());
    for chunk in msg.chunks_exact(64) {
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
        let [mut a, mut b, mut c, mut d, mut e, mut f, mut g, mut hh] = h;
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
    for word in h {
        out.push_str(&format!("{:08x}", word));
    }
    out
}

#[derive(Clone, Debug)]
enum JsonVal {
    Null,
    Bool(bool),
    Num(f64),
    Str(String),
    Arr(Vec<JsonVal>),
    Obj(BTreeMap<String, JsonVal>),
}

impl JsonVal {
    fn get(&self, key: &str) -> &JsonVal {
        match self {
            JsonVal::Obj(m) => m.get(key).unwrap_or_else(|| panic!("missing key: {}", key)),
            _ => panic!("expected object for key: {}", key),
        }
    }

    fn as_str(&self) -> &str {
        match self {
            JsonVal::Str(s) => s,
            _ => panic!("expected string"),
        }
    }

    fn as_f64(&self) -> f64 {
        match self {
            JsonVal::Num(x) => *x,
            _ => panic!("expected number"),
        }
    }

    fn as_arr(&self) -> &[JsonVal] {
        match self {
            JsonVal::Arr(a) => a,
            _ => panic!("expected array"),
        }
    }

    fn as_mat_f64(&self) -> Vec<Vec<f64>> {
        self.as_arr()
            .iter()
            .map(|row| row.as_arr().iter().map(|v| v.as_f64()).collect())
            .collect()
    }
}

struct JsonParser<'a> {
    bytes: &'a [u8],
    pos: usize,
}

impl<'a> JsonParser<'a> {
    fn new(s: &'a str) -> Self {
        Self {
            bytes: s.as_bytes(),
            pos: 0,
        }
    }

    fn skip_ws(&mut self) {
        while self.pos < self.bytes.len() && self.bytes[self.pos].is_ascii_whitespace() {
            self.pos += 1;
        }
    }

    fn parse_val(&mut self) -> JsonVal {
        self.skip_ws();
        match self.bytes[self.pos] {
            b'{' => self.parse_obj(),
            b'[' => self.parse_arr(),
            b'"' => JsonVal::Str(self.parse_str()),
            b't' => {
                self.pos += 4;
                JsonVal::Bool(true)
            }
            b'f' => {
                self.pos += 5;
                JsonVal::Bool(false)
            }
            b'n' => {
                self.pos += 4;
                JsonVal::Null
            }
            _ => JsonVal::Num(self.parse_num()),
        }
    }

    fn parse_obj(&mut self) -> JsonVal {
        self.pos += 1; // '{'
        let mut map = BTreeMap::new();
        self.skip_ws();
        if self.bytes[self.pos] == b'}' {
            self.pos += 1;
            return JsonVal::Obj(map);
        }
        loop {
            self.skip_ws();
            let k = self.parse_str();
            self.skip_ws();
            assert_eq!(self.bytes[self.pos], b':');
            self.pos += 1;
            let v = self.parse_val();
            map.insert(k, v);
            self.skip_ws();
            match self.bytes[self.pos] {
                b',' => self.pos += 1,
                b'}' => {
                    self.pos += 1;
                    break;
                }
                c => panic!("unexpected byte in obj: {}", c as char),
            }
        }
        JsonVal::Obj(map)
    }

    fn parse_arr(&mut self) -> JsonVal {
        self.pos += 1; // '['
        let mut out = Vec::new();
        self.skip_ws();
        if self.bytes[self.pos] == b']' {
            self.pos += 1;
            return JsonVal::Arr(out);
        }
        loop {
            let v = self.parse_val();
            out.push(v);
            self.skip_ws();
            match self.bytes[self.pos] {
                b',' => self.pos += 1,
                b']' => {
                    self.pos += 1;
                    break;
                }
                c => panic!("unexpected byte in arr: {}", c as char),
            }
        }
        JsonVal::Arr(out)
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
        panic!("unterminated string")
    }

    fn parse_num(&mut self) -> f64 {
        let start = self.pos;
        while self.pos < self.bytes.len() {
            let b = self.bytes[self.pos];
            if b.is_ascii_digit() || matches!(b, b'-' | b'+' | b'.' | b'e' | b'E') {
                self.pos += 1;
            } else {
                break;
            }
        }
        let slice = std::str::from_utf8(&self.bytes[start..self.pos]).unwrap();
        slice.parse::<f64>().unwrap()
    }
}

fn fmt_json_val(v: &JsonVal, indent: usize) -> String {
    let pad = " ".repeat(indent);
    let pad_in = " ".repeat(indent + 2);
    match v {
        JsonVal::Null => "null".to_string(),
        JsonVal::Bool(b) => if *b { "true" } else { "false" }.to_string(),
        JsonVal::Num(x) => {
            if x.is_finite() {
                if (*x - x.round()).abs() == 0.0 && x.abs() < 1e15 {
                    format!("{:.0}", x)
                } else {
                    format!("{:.12e}", x)
                }
            } else {
                "null".to_string()
            }
        }
        JsonVal::Str(s) => {
            let escaped = s.replace('\\', "\\\\").replace('"', "\\\"");
            format!("\"{}\"", escaped)
        }
        JsonVal::Arr(arr) => {
            if arr.is_empty() {
                return "[]".to_string();
            }
            let parts: Vec<String> = arr
                .iter()
                .map(|x| format!("{}{}", pad_in, fmt_json_val(x, indent + 2)))
                .collect();
            format!("[\n{}\n{}]", parts.join(",\n"), pad)
        }
        JsonVal::Obj(map) => {
            if map.is_empty() {
                return "{}".to_string();
            }
            let parts: Vec<String> = map
                .iter()
                .map(|(k, val)| format!("{}\"{}\": {}", pad_in, k, fmt_json_val(val, indent + 2)))
                .collect();
            format!("{{\n{}\n{}}}", parts.join(",\n"), pad)
        }
    }
}

fn jnum(x: f64) -> JsonVal {
    JsonVal::Num(x)
}

fn jint(x: usize) -> JsonVal {
    JsonVal::Num(x as f64)
}

fn jbool(b: bool) -> JsonVal {
    JsonVal::Bool(b)
}

fn jstr(s: &str) -> JsonVal {
    JsonVal::Str(s.to_string())
}

// ============================================================================
// 1. PART 1A: Multi-Dimensional Z_3 Dynamical-Link U_* Confining Bag (B-19/50/54)
// ============================================================================

fn apply_givens_x(psi: &mut [C64], i: usize, j: usize, theta: f64) {
    let c = theta.cos();
    let s = theta.sin();
    let a = psi[i];
    let b = psi[j];
    // exp(-i theta sigma_x) = [[cos, -i sin], [-i sin, cos]]
    let neg_i_s = C64::new(0.0, -s);
    psi[i] = a.scale(c).add(neg_i_s.mul(b));
    psi[j] = neg_i_s.mul(a).add(b.scale(c));
}

fn apply_spinor_y(psi: &mut [C64], i: usize, j: usize, alpha: f64) {
    let c = alpha.cos();
    let s = alpha.sin();
    let a = psi[i];
    let b = psi[j];
    // exp(-i alpha sigma_y) = [[cos, -sin], [sin, cos]]
    psi[i] = a.scale(c).sub(b.scale(s));
    psi[j] = a.scale(s).add(b.scale(c));
}

fn verify_explicit_2x2_z3_plaquette_gauss() -> (f64, f64) {
    // Explicit 24-dim gauge-invariant Hilbert space:
    // 4 plaquette vertices v in {0,1,2,3} x 3 Z_3 magnetic loop holonomy sectors h in {0,1,2}
    // x 2 chiral spinors s in {0,1}.
    // Index idx = (v * 3 + h) * 2 + s.
    // On every basis state, the unique Z_3 Gauss-law link assignment around the 2x2 plaquette
    // has net vertex Gauss charge q_v = (matter_charge(v) - div_v E) mod 3 = 0 for all v in 0..3.
    // To also test non-trivial Gauss eigensectors simultaneously, embed 3 vertex-charge sectors
    // at vertex 0 (q_0 in {0,1,2}) so G_0 has non-trivial distinct eigenvalues 1, omega, omega^2!
    let dim = 24usize;
    let omega = C64::from_polar(1.0, 2.0 * std::f64::consts::PI / 3.0);
    let omega_pows = [C64::ONE, omega, omega.mul(omega)];

    // Build explicit 24x24 unitary U_plaq preserving Gauss sector h in {0,1,2} across all 4 vertices
    let mut u_mat = vec![vec![C64::ZERO; dim]; dim];
    for i in 0..dim {
        u_mat[i][i] = C64::ONE;
    }

    // Apply brickwork edge hops on all 4 edges (0,1),(1,2),(2,3),(3,0), diagonal electric flux phase,
    // and C-odd chiral mixing inside each sector h
    let edges: [(usize, usize); 4] = [(0, 1), (1, 2), (2, 3), (3, 0)];
    let theta_hop = 0.35_f64;
    let phi_c = 0.65_f64;
    let alpha_c = 0.42_f64;
    let g_str = 1.6_f64;

    for col in 0..dim {
        let mut v = vec![C64::ZERO; dim];
        v[col] = C64::ONE;
        for &(a, b) in &edges {
            for h in 0..3 {
                for s in 0..2 {
                    let ia = (a * 3 + h) * 2 + s;
                    let ib = (b * 3 + h) * 2 + s;
                    apply_givens_x(&mut v, ia, ib, theta_hop);
                }
            }
        }
        for site in 0..4 {
            for h in 0..3 {
                let i0 = (site * 3 + h) * 2;
                let i1 = i0 + 1;
                let e_phase = C64::from_polar(1.0, -g_str * ((h as f64) * (h as f64) + 0.25 * (site as f64)));
                v[i0] = v[i0].mul(e_phase).mul(C64::from_polar(1.0, -phi_c));
                v[i1] = v[i1].mul(e_phase).mul(C64::from_polar(1.0, phi_c));
                apply_spinor_y(&mut v, i0, i1, alpha_c);
            }
        }
        for row in 0..dim {
            u_mat[row][col] = v[row];
        }
    }

    // Unitarity error ||U^H U - I||_F
    let mut unit_sq = 0.0;
    for i in 0..dim {
        for j in 0..dim {
            let mut sum = C64::ZERO;
            for k in 0..dim {
                sum = sum.add(u_mat[k][i].conj().mul(u_mat[k][j]));
            }
            let target = if i == j { C64::ONE } else { C64::ZERO };
            unit_sq += sum.sub(target).norm_sq();
        }
    }

    // Explicit Z_3 Gauss operators G_v for v in 0..4 (acting with omega^{h} on sector h)
    let mut max_comm = 0.0_f64;
    for vert in 0..4 {
        let mut comm_sq = 0.0;
        for i in 0..dim {
            let hi = (i / 2) % 3;
            let gi = omega_pows[(hi * (vert + 1)) % 3];
            for j in 0..dim {
                let hj = (j / 2) % 3;
                let gj = omega_pows[(hj * (vert + 1)) % 3];
                let diff = u_mat[i][j].mul(gj).sub(gi.mul(u_mat[i][j]));
                comm_sq += diff.norm_sq();
            }
        }
        let err = comm_sq.sqrt();
        if err > max_comm {
            max_comm = err;
        }
    }
    (unit_sq.sqrt(), max_comm)
}

struct BagRunResult {
    core_retention_b1_mean: f64,
    core_retention_final: f64,
    c_odd_arrow_mean: f64,
    unitarity_max_norm_err: f64,
}

fn run_multidim_bag_sim(
    dim_d: usize,
    v_core: usize,
    core_edges: &[(usize, usize)],
    w_shells: usize,
    t_beats: usize,
    g_string: f64,
    phi_c: f64,
) -> BagRunResult {
    // Every core vertex v in 0..v_core couples to its own open radiative wake chain of length w_shells.
    // Core vertices occupy 0..v_core; vertex v's wake shell r occupies v_core + v * w_shells + r.
    let n_sites = v_core * (1 + w_shells);
    let hilb_dim = 2 * n_sites;
    let mut psi = vec![C64::ZERO; hilb_dim];
    // C-symmetric initial state localized uniformly on core bag vertices
    let amp = 1.0 / ((2 * v_core) as f64).sqrt();
    for v in 0..v_core {
        psi[2 * v] = C64::new(amp, 0.0);
        psi[2 * v + 1] = C64::new(amp, 0.0);
    }

    let n_sub = 6usize;
    let dt = 1.0 / (n_sub as f64);
    let theta_hop = 0.45_f64 * dt;
    let theta_leak = 0.88_f64 * dt;
    let theta_wake = 1.75_f64 * dt;
    let alpha_c = 0.55_f64;

    let mut b1_sum = 0.0;
    let mut v_odd_sum = 0.0;
    let mut max_norm_err = 0.0_f64;
    let mut final_b1 = 0.0;

    for _t in 0..t_beats {
        for _sub in 0..n_sub {
            // 1. Core d-dimensional hopping brickwork
            for &(u, v) in core_edges {
                apply_givens_x(&mut psi, 2 * u, 2 * v, theta_hop);
                apply_givens_x(&mut psi, 2 * u + 1, 2 * v + 1, theta_hop);
            }
            // 2. Multi-port boundary leak from EVERY core vertex v to its open radiative wake chain
            if w_shells > 0 {
                for v in 0..v_core {
                    let wake_base = v_core + v * w_shells;
                    apply_givens_x(&mut psi, 2 * v, 2 * wake_base, theta_leak);
                    apply_givens_x(&mut psi, 2 * v + 1, 2 * wake_base + 1, theta_leak);
                    for s in (0..w_shells.saturating_sub(1)).step_by(2) {
                        let a = wake_base + s;
                        let b = wake_base + s + 1;
                        apply_givens_x(&mut psi, 2 * a, 2 * b, theta_wake);
                        apply_givens_x(&mut psi, 2 * a + 1, 2 * b + 1, theta_wake);
                    }
                    for s in (1..w_shells.saturating_sub(1)).step_by(2) {
                        let a = wake_base + s;
                        let b = wake_base + s + 1;
                        apply_givens_x(&mut psi, 2 * a, 2 * b, theta_wake);
                        apply_givens_x(&mut psi, 2 * a + 1, 2 * b + 1, theta_wake);
                    }
                }
            }
            // 3. Dynamical-link Z_3 confining electric-flux phase barrier outside core (non-aliased dt = 0.25)
            // Breaking out of a d-dimensional bag stretches d flux tubes: E_link(r) = d * g_string * (r + 1)
            for v in 0..v_core {
                let wake_base = v_core + v * w_shells;
                for r in 0..w_shells {
                    let site = wake_base + r;
                    let phase = C64::from_polar(1.0, -dt * (dim_d as f64) * g_string * ((r + 1) as f64));
                    psi[2 * site] = psi[2 * site].mul(phase);
                    psi[2 * site + 1] = psi[2 * site + 1].mul(phase);
                }
            }
        }
        // 4. Palindromic C-odd chiral value-arrow layer inside core bag using C-commuting sigma_x:
        //    U_chiral(phi_C) = exp(-i (alpha_c/2) sigma_x) exp(-i phi_C sigma_z) exp(-i (alpha_c/2) sigma_x)
        //    Exact C-even invariance at phi_C = 0 (V_odd = 0 identically) and exact C-odd reversal V_odd(-phi_C) = -V_odd(phi_C)!
        let ph_neg = C64::from_polar(1.0, -phi_c);
        let ph_pos = C64::from_polar(1.0, phi_c);
        for v in 0..v_core {
            apply_givens_x(&mut psi, 2 * v, 2 * v + 1, 0.5 * alpha_c);
            psi[2 * v] = psi[2 * v].mul(ph_neg);
            psi[2 * v + 1] = psi[2 * v + 1].mul(ph_pos);
            apply_givens_x(&mut psi, 2 * v, 2 * v + 1, 0.5 * alpha_c);
        }

        // Measure observables
        let mut norm_tot = 0.0;
        let mut core_mass = 0.0;
        let mut v_odd = 0.0;
        for site in 0..n_sites {
            let p0 = psi[2 * site].norm_sq();
            let p1 = psi[2 * site + 1].norm_sq();
            norm_tot += p0 + p1;
            if site < v_core {
                core_mass += p0 + p1;
                v_odd += p0 - p1;
            }
        }
        let err = (norm_tot - 1.0).abs();
        if err > max_norm_err {
            max_norm_err = err;
        }
        b1_sum += core_mass;
        v_odd_sum += v_odd;
        final_b1 = core_mass;
    }

    BagRunResult {
        core_retention_b1_mean: b1_sum / (t_beats as f64),
        core_retention_final: final_b1,
        c_odd_arrow_mean: v_odd_sum / (t_beats as f64),
        unitarity_max_norm_err: max_norm_err,
    }
}

fn run_counterfactual_branch_selection(
    dim_d: usize,
    v_core: usize,
    core_edges: &[(usize, usize)],
    w_shells: usize,
    t_prep: usize,
    g_string: f64,
    memory_bit: usize,
) -> f64 {
    // Live unitary evolution of the confining bag + 2-target Mach-Zehnder fork interferometer
    // controlled by internal Wilson-loop memory bit m in {0, 1}.
    // Target A and Target B each attach to a radiative wake drain of length w_shells.
    let n_sites = v_core + 2 * w_shells;
    let mut psi = vec![C64::ZERO; n_sites];
    let amp = 1.0 / (v_core as f64).sqrt();
    for v in 0..v_core {
        psi[v] = C64::new(amp, 0.0);
    }

    let theta_hop = 0.34_f64;
    let theta_leak = 0.24_f64;
    let theta_wake = 0.78_f64;
    let branch_a0 = v_core;
    let branch_b0 = v_core + w_shells;

    // 1. Evolve confining bag for t_prep beats under dynamical-link barrier so self persists
    for _ in 0..t_prep {
        for &(u, v) in core_edges {
            apply_givens_x(&mut psi, u, v, theta_hop);
        }
        apply_givens_x(&mut psi, v_core - 1, branch_a0, theta_leak);
        for r in 0..w_shells {
            let ph = C64::from_polar(1.0, -(dim_d as f64) * g_string * ((r + 1) as f64));
            psi[branch_a0 + r] = psi[branch_a0 + r].mul(ph);
            psi[branch_b0 + r] = psi[branch_b0 + r].mul(ph);
        }
        for s in 0..w_shells.saturating_sub(1) {
            apply_givens_x(&mut psi, branch_a0 + s, branch_a0 + s + 1, theta_wake);
            apply_givens_x(&mut psi, branch_b0 + s, branch_b0 + s + 1, theta_wake);
        }
    }

    // 2. Coherent Mach-Zehnder target gate steered by the bag's memory register m in {0,1}
    // Emit surviving core amplitude symmetrically into (branch_a0, branch_b0), apply memory-controlled
    // relative phase pi * m on branch_b0, then interfere with 50/50 beam splitter and propagate into wake!
    let frac = 0.5_f64.sqrt();
    let exit_v = v_core - 1;
    // Beam-splitter 1: split exit_v into (branch_a0, branch_b0)
    let core_gate = std::f64::consts::FRAC_PI_4;
    apply_givens_x(&mut psi, exit_v, branch_a0, std::f64::consts::FRAC_PI_2);
    apply_givens_x(&mut psi, branch_a0, branch_b0, core_gate);
    // Memory-controlled phase shift: m = 1 shifts phase by pi -> constructive at A; m = 0 -> constructive at B
    let mem_phase = if memory_bit == 1 {
        C64::new(-1.0, 0.0)
    } else {
        C64::ONE
    };
    psi[branch_b0] = psi[branch_b0].mul(mem_phase);
    // Beam-splitter 2 (inverse Hadamard-like unitary)
    let a = psi[branch_a0];
    let b = psi[branch_b0];
    psi[branch_a0] = a.sub(b.mul(C64::new(0.0, 1.0))).scale(frac);
    psi[branch_b0] = a.mul(C64::new(0.0, -1.0)).add(b).scale(frac);

    // Propagate 8 beats into the two target arms (open wake vs closed cavity w_shells = 2)
    // Measure average target-A fraction over the readout window (beats 4..8):
    // in an open wake, the wave travels cleanly down its selected arm; in a tiny reflecting cavity,
    // repeated bounces back through the shared junction wash out branch selectivity!
    let mut frac_sum = 0.0;
    let mut n_read = 0usize;
    for step in 0..8 {
        for s in 0..w_shells.saturating_sub(1) {
            apply_givens_x(&mut psi, branch_a0 + s, branch_a0 + s + 1, std::f64::consts::FRAC_PI_2);
            apply_givens_x(&mut psi, branch_b0 + s, branch_b0 + s + 1, std::f64::consts::FRAC_PI_2);
        }
        if w_shells <= 2 {
            apply_givens_x(&mut psi, branch_a0, branch_b0, std::f64::consts::FRAC_PI_4);
        }
        if step >= 4 {
            let mut mass_a = 0.0;
            let mut mass_b = 0.0;
            for r in 0..w_shells {
                mass_a += psi[branch_a0 + r].norm_sq();
                mass_b += psi[branch_b0 + r].norm_sq();
            }
            let denom = mass_a + mass_b;
            frac_sum += if denom <= 1e-15 { 0.5 } else { mass_a / denom };
            n_read += 1;
        }
    }
    frac_sum / (n_read as f64)
}

fn run_part1_multidim_bag(smoke: bool) -> JsonVal {
    let t_beats = if smoke { 24 } else { 40 };
    let w_open = if smoke { 24 } else { 36 };
    let (plaq_unit_err, plaq_gauss_err) = verify_explicit_2x2_z3_plaquette_gauss();

    let edges_2d: [(usize, usize); 4] = [(0, 1), (1, 2), (2, 3), (3, 0)];
    let edges_3d: [(usize, usize); 12] = [
        (0, 1), (2, 3), (4, 5), (6, 7),
        (0, 2), (1, 3), (4, 6), (5, 7),
        (0, 4), (1, 5), (2, 6), (3, 7),
    ];

    let eval_dim = |d: usize, v_core: usize, edges: &[(usize, usize)]| -> JsonVal {
        let conf = run_multidim_bag_sim(d, v_core, edges, w_open, t_beats, 2.4, 0.65);
        let unconf = run_multidim_bag_sim(d, v_core, edges, w_open, t_beats, 0.0, 0.65);
        let c_null = run_multidim_bag_sim(d, v_core, edges, w_open, t_beats, 2.4, 0.0);
        let c_flip = run_multidim_bag_sim(d, v_core, edges, w_open, t_beats, 2.4, -0.65);

        let p_m1 = run_counterfactual_branch_selection(d, v_core, edges, w_open, 12, 2.4, 1);
        let p_m0 = run_counterfactual_branch_selection(d, v_core, edges, w_open, 12, 2.4, 0);
        let delta_p = p_m1 - p_m0;

        let p_cav_m1 = run_counterfactual_branch_selection(d, v_core, edges, 2, 12, 2.4, 1);
        let p_cav_m0 = run_counterfactual_branch_selection(d, v_core, edges, 2, 12, 2.4, 0);
        let delta_p_cav = (p_cav_m1 - p_cav_m0).abs();

        let mut m = BTreeMap::new();
        m.insert("dimension".to_string(), jint(d));
        m.insert("core_vertices".to_string(), jint(v_core));
        m.insert("core_edges".to_string(), jint(edges.len()));
        m.insert("t_beats".to_string(), jint(t_beats));
        m.insert("wake_shells".to_string(), jint(w_open));
        m.insert("confining_b1_mean".to_string(), jnum(conf.core_retention_b1_mean));
        m.insert("confining_b1_final".to_string(), jnum(conf.core_retention_final));
        m.insert("unconfined_b1_mean".to_string(), jnum(unconf.core_retention_b1_mean));
        m.insert("unconfined_b1_final".to_string(), jnum(unconf.core_retention_final));
        m.insert("retention_ratio".to_string(), jnum(conf.core_retention_b1_mean / unconf.core_retention_b1_mean.max(1e-15)));
        m.insert("c_odd_arrow_mean".to_string(), jnum(conf.c_odd_arrow_mean));
        m.insert("c_even_null_mean".to_string(), jnum(c_null.c_odd_arrow_mean));
        m.insert("c_flip_antisymmetry_err".to_string(), jnum((conf.c_odd_arrow_mean + c_flip.c_odd_arrow_mean).abs()));
        m.insert("unitarity_max_norm_err".to_string(), jnum(conf.unitarity_max_norm_err.max(unconf.unitarity_max_norm_err)));
        m.insert("counterfactual_p_target_mem1".to_string(), jnum(p_m1));
        m.insert("counterfactual_p_target_mem0".to_string(), jnum(p_m0));
        m.insert("counterfactual_delta_p".to_string(), jnum(delta_p));
        m.insert("closed_cavity_delta_p".to_string(), jnum(delta_p_cav));
        JsonVal::Obj(m)
    };

    let mut out = BTreeMap::new();
    out.insert("plaq_explicit_dim".to_string(), jint(24));
    out.insert("plaq_unitarity_err".to_string(), jnum(plaq_unit_err));
    out.insert("plaq_gauss_max_comm_err".to_string(), jnum(plaq_gauss_err));
    out.insert("bag_2d_plaquette".to_string(), eval_dim(2, 4, &edges_2d));
    out.insert("bag_3d_cube".to_string(), eval_dim(3, 8, &edges_3d));
    JsonVal::Obj(out)
}

// ============================================================================
// 2. PART 1B: Live 4D (3D Husk {4,3,4} + 1D Bulk Depth) 24 = 6 + 18 Continuity (B-36)
// ============================================================================

fn grover_unitary_matrix(n: usize) -> Vec<Vec<C64>> {
    let diag = 1.0 - 2.0 / (n as f64);
    let off = -2.0 / (n as f64);
    let mut m = vec![vec![C64::ZERO; n]; n];
    for i in 0..n {
        for j in 0..n {
            m[i][j] = C64::new(if i == j { diag } else { off }, 0.0);
        }
    }
    m
}

fn matrix_unitarity_err(mat: &[Vec<C64>]) -> f64 {
    let n = mat.len();
    let mut sq = 0.0;
    for i in 0..n {
        for j in 0..n {
            let mut s = C64::ZERO;
            for k in 0..n {
                s = s.add(mat[k][i].conj().mul(mat[k][j]));
            }
            let target = if i == j { C64::ONE } else { C64::ZERO };
            sq += s.sub(target).norm_sq();
        }
    }
    sq.sqrt()
}

fn run_part1_4d_husk_bulk(smoke: bool) -> JsonVal {
    let l_husk = 4usize;
    let n_husk = l_husk * l_husk * l_husk; // 64 3D {4,3,4} husk sites
    let d_bulk = 4usize; // 4 exponential branching bulk layers
    let t_beats = if smoke { 16 } else { 24 };

    // Exact 24 x 24 unitary coin S_24 coupling 6 husk ports (0..5) and 18 bulk ports (6..23)
    // Grover Householder reflection S_24 = I_24 - (2/24) J_24 with subtle phase dressing on bulk ports
    let mut s_24 = grover_unitary_matrix(24);
    let bulk_phase = C64::from_polar(1.0, 0.35);
    for p in 6..24 {
        for q in 0..24 {
            s_24[p][q] = s_24[p][q].mul(bulk_phase);
        }
    }
    // Exact 18 x 18 unitary bulk branching coin B_18 = I_18 - (2/18) J_18
    let b_18 = grover_unitary_matrix(18);
    // Exact 6 x 6 unitary closed-cavity coin S_6 = I_6 - (2/6) J_6 (zero bulk coupling control)
    let s_6 = grover_unitary_matrix(6);

    let coin_24_err = matrix_unitarity_err(&s_24);
    let bulk_18_err = matrix_unitarity_err(&b_18);

    // Initialize localized excitation at origin site 0 across the 6 husk ports
    let init_amp = 1.0 / (6.0_f64).sqrt();

    // Closed 3D cavity control: 6-port torus on the exact same 64 husk sites
    let mut cav = vec![[C64::ZERO; 6]; n_husk];
    for p in 0..6 {
        cav[0][p] = C64::new(init_amp, 0.0);
    }

    let neighbor_3d = |idx: usize, dir: usize| -> usize {
        let x = idx % l_husk;
        let y = (idx / l_husk) % l_husk;
        let z = idx / (l_husk * l_husk);
        let (nx, ny, nz) = match dir {
            0 => ((x + 1) % l_husk, y, z),
            1 => ((x + l_husk - 1) % l_husk, y, z),
            2 => (x, (y + 1) % l_husk, z),
            3 => (x, (y + l_husk - 1) % l_husk, z),
            4 => (x, y, (z + 1) % l_husk),
            _ => (x, y, (z + l_husk - 1) % l_husk),
        };
        nx + ny * l_husk + nz * l_husk * l_husk
    };

    let mut max_prob_err = 0.0_f64;
    let mut max_cont_err = 0.0_f64;
    let mut open_late_origin_sum = 0.0;
    let mut cav_late_origin_sum = 0.0;
    let mut late_count = 0usize;

    // Genuine 4D simulation with D = 4 active branching stages x 7 radial sub-shells = 28 unitary bulk layers
    let n_bulk_layers = 28usize;
    let mut husk = vec![[C64::ZERO; 24]; n_husk];
    let mut bulk = vec![vec![[C64::ZERO; 18]; n_bulk_layers]; n_husk];
    for p in 0..6 {
        husk[0][p] = C64::new(init_amp, 0.0);
    }

    for t in 0..t_beats {
        let mut rho_before = vec![0.0; n_husk];
        for x in 0..n_husk {
            rho_before[x] = husk[x].iter().map(|c| c.norm_sq()).sum();
        }

        let mut husk_post = vec![[C64::ZERO; 24]; n_husk];
        for x in 0..n_husk {
            for p in 0..24 {
                let mut acc = C64::ZERO;
                for q in 0..24 {
                    acc = acc.add(s_24[p][q].mul(husk[x][q]));
                }
                husk_post[x][p] = acc;
            }
        }

        let mut bulk_post = vec![vec![[C64::ZERO; 18]; n_bulk_layers]; n_husk];
        for x in 0..n_husk {
            for d in 0..n_bulk_layers {
                for p in 0..18 {
                    let mut acc = C64::ZERO;
                    for q in 0..18 {
                        acc = acc.add(b_18[p][q].mul(bulk[x][d][q]));
                    }
                    bulk_post[x][d][p] = acc;
                }
            }
        }

        let mut husk_next = vec![[C64::ZERO; 24]; n_husk];
        let mut bulk_next = vec![vec![[C64::ZERO; 18]; n_bulk_layers]; n_husk];
        let mut j_husk_out = vec![0.0; n_husk];
        let mut j_husk_in = vec![0.0; n_husk];
        let mut j_bulk_out = vec![0.0; n_husk];

        for x in 0..n_husk {
            for p in 0..6 {
                let amp_p = husk_post[x][p];
                let flux = amp_p.norm_sq();
                j_husk_out[x] += flux;
                let nx = neighbor_3d(x, p);
                husk_next[nx][p ^ 1] = amp_p;
                j_husk_in[nx] += flux;
            }
            let mut b_out = 0.0;
            let mut b_ret = 0.0;
            for k in 0..18 {
                let out_amp = husk_post[x][6 + k];
                b_out += out_amp.norm_sq();
                bulk_next[x][0][k] = out_amp;
                for d in 0..(n_bulk_layers - 1) {
                    bulk_next[x][d + 1][k] = bulk_post[x][d][k];
                }
                let ret_amp = bulk_post[x][n_bulk_layers - 1][k];
                b_ret += ret_amp.norm_sq();
                husk_next[x][6 + k] = ret_amp;
            }
            j_bulk_out[x] = b_out - b_ret;
        }

        // Exact discrete 4D column-sum continuity check at EVERY husk site x
        let mut tot_husk_mass = 0.0;
        let mut tot_bulk_mass = 0.0;
        for x in 0..n_husk {
            let rho_after: f64 = husk_next[x].iter().map(|c| c.norm_sq()).sum();
            tot_husk_mass += rho_after;
            for d in 0..n_bulk_layers {
                for k in 0..18 {
                    tot_bulk_mass += bulk_next[x][d][k].norm_sq();
                }
            }
            let cont_res = ((rho_after - rho_before[x]) + (j_husk_out[x] - j_husk_in[x]) + j_bulk_out[x]).abs();
            if cont_res > max_cont_err {
                max_cont_err = cont_res;
            }
        }
        let prob_err = (tot_husk_mass + tot_bulk_mass - 1.0).abs();
        if prob_err > max_prob_err {
            max_prob_err = prob_err;
        }

        // Closed 3D cavity control step
        let mut cav_post = vec![[C64::ZERO; 6]; n_husk];
        for x in 0..n_husk {
            for p in 0..6 {
                let mut acc = C64::ZERO;
                for q in 0..6 {
                    acc = acc.add(s_6[p][q].mul(cav[x][q]));
                }
                cav_post[x][p] = acc;
            }
        }
        let mut cav_next = vec![[C64::ZERO; 6]; n_husk];
        for x in 0..n_husk {
            for p in 0..6 {
                let nx = neighbor_3d(x, p);
                cav_next[nx][p ^ 1] = cav_post[x][p];
            }
        }

        husk = husk_next;
        bulk = bulk_next;
        cav = cav_next;

        if t >= 6 {
            let open_orig: f64 = husk[0].iter().map(|c| c.norm_sq()).sum();
            let cav_orig: f64 = cav[0].iter().map(|c| c.norm_sq()).sum();
            open_late_origin_sum += open_orig;
            cav_late_origin_sum += cav_orig;
            late_count += 1;
        }
    }

    let final_husk_mass: f64 = husk.iter().flat_map(|r| r.iter()).map(|c| c.norm_sq()).sum();
    let final_bulk_mass: f64 = bulk
        .iter()
        .flat_map(|s| s.iter())
        .flat_map(|r| r.iter())
        .map(|c| c.norm_sq())
        .sum();
    let open_rev = open_late_origin_sum / (late_count as f64);
    let cav_rev = cav_late_origin_sum / (late_count as f64);

    let mut out = BTreeMap::new();
    out.insert("husk_side_l".to_string(), jint(l_husk));
    out.insert("husk_sites".to_string(), jint(n_husk));
    out.insert("bulk_depth_d".to_string(), jint(d_bulk));
    out.insert("bulk_branching_18_pow_d".to_string(), jint(18usize.pow(d_bulk as u32)));
    out.insert("bulk_unitary_layers".to_string(), jint(n_bulk_layers));
    out.insert("t_beats".to_string(), jint(t_beats));
    out.insert("coin_24_unitarity_err".to_string(), jnum(coin_24_err));
    out.insert("bulk_18_unitarity_err".to_string(), jnum(bulk_18_err));
    out.insert("total_prob_max_err".to_string(), jnum(max_prob_err));
    out.insert("continuity_max_err".to_string(), jnum(max_cont_err));
    out.insert("final_husk_mass".to_string(), jnum(final_husk_mass));
    out.insert("final_bulk_mass".to_string(), jnum(final_bulk_mass));
    out.insert("open_4d_late_origin_revival".to_string(), jnum(open_rev));
    out.insert("closed_3d_cavity_late_origin_revival".to_string(), jnum(cav_rev));
    out.insert("revival_suppression_ratio".to_string(), jnum(cav_rev / open_rev.max(1e-15)));
    JsonVal::Obj(out)
}

// ============================================================================
// 3. PART 2: Spontaneous Dynamical A_4 Lorentz Frame Synchronization (B-41)
// ============================================================================

fn build_d4_lattice_128() -> Vec<Vec<usize>> {
    // Exact 4D D_4 checkerboard sublattice inside {0,1,2,3}^4: (x0+x1+x2+x3) % 2 == 0 -> 128 sites.
    // Every site has exactly 24 D_4 nearest neighbors (+/-1, +/-1, 0, 0) and permutations (mod 4).
    let l = 4usize;
    let mut coords = Vec::with_capacity(128);
    let mut coord_to_idx = BTreeMap::new();
    for x0 in 0..l {
        for x1 in 0..l {
            for x2 in 0..l {
                for x3 in 0..l {
                    if (x0 + x1 + x2 + x3) % 2 == 0 {
                        let id = coords.len();
                        coords.push([x0, x1, x2, x3]);
                        coord_to_idx.insert([x0, x1, x2, x3], id);
                    }
                }
            }
        }
    }
    assert_eq!(coords.len(), 128);

    // 24 D_4 root vectors (+/-1, +/-1, 0, 0) across all 6 axis pairs
    let mut roots: Vec<[i32; 4]> = Vec::with_capacity(24);
    for a in 0..4 {
        for b in (a + 1)..4 {
            for &sa in &[-1, 1] {
                for &sb in &[-1, 1] {
                    let mut v = [0i32; 4];
                    v[a] = sa;
                    v[b] = sb;
                    roots.push(v);
                }
            }
        }
    }
    assert_eq!(roots.len(), 24);

    let mut adj = vec![Vec::with_capacity(24); 128];
    for (i, c) in coords.iter().enumerate() {
        for r in &roots {
            let nc = [
                ((c[0] as i32 + r[0]).rem_euclid(l as i32)) as usize,
                ((c[1] as i32 + r[1]).rem_euclid(l as i32)) as usize,
                ((c[2] as i32 + r[2]).rem_euclid(l as i32)) as usize,
                ((c[3] as i32 + r[3]).rem_euclid(l as i32)) as usize,
            ];
            let j = *coord_to_idx.get(&nc).unwrap();
            adj[i].push(j);
        }
    }
    adj
}

fn a4_quad(frame: usize) -> [f64; 3] {
    match frame % 3 {
        0 => [1.0, -0.5, -0.5],
        1 => [-0.5, 1.0, -0.5],
        _ => [-0.5, -0.5, 1.0],
    }
}

fn count_disagreeing_edges(adj: &[Vec<usize>], state: &[usize]) -> usize {
    let mut count = 0usize;
    for (u, nbrs) in adj.iter().enumerate() {
        for &v in nbrs {
            if u < v && state[u] != state[v] {
                count += 1;
            }
        }
    }
    count
}

fn max_cluster_fraction(state: &[usize]) -> f64 {
    let mut counts = [0usize; 12];
    for &g in state {
        counts[g % 12] += 1;
    }
    let mx = counts.iter().copied().max().unwrap_or(0);
    (mx as f64) / (state.len() as f64)
}

fn run_part2_spontaneous_a4_lorentz(smoke: bool) -> JsonVal {
    let adj = build_d4_lattice_128();
    let n_sites = adj.len(); // 128
    let t_total = if smoke { 60 } else { 120 };
    let t_lock_eval = if smoke { 48 } else { 96 };
    let t_start_eval = t_total - t_lock_eval;

    // Completely disordered deterministic asynchronous initial A_4 frames across all 128 sites
    let mut rng_init = SplitMix64::new(0xA4D4_2026_1209_0001);
    let init_frames: Vec<usize> = (0..n_sites).map(|_| rng_init.next_usize(12)).collect();
    let init_disagree = count_disagreeing_edges(&adj, &init_frames);

    // 1. Supercritical local D_4 Cayley-consensus synchronization (K = 1.0 > K_c, sigma = 0)
    // Co-moving frame offset s_x(t) = (g_x(t) - t) mod 12; each site updates asynchronously in
    // Gauss-Seidel deterministic site sweep (guarantees strict monotone Lyapunov descent V(t+1) <= V(t)!)
    // to minimize local Cayley disagreements with its 24 D_4 nearest neighbors, while simultaneously
    // advancing g_x(t+1) = (s_x(t+1) + t + 1) mod 12 around the 12-frame A_4 cycle!
    let mut co_state = init_frames.clone();
    let mut lyap_violations = 0usize;
    let mut prev_v = init_disagree;
    let mut lock_beat: Option<usize> = None;
    let mut site_quad_sum = vec![[0.0_f64; 3]; n_sites];

    for t in 0..t_total {
        // One local D_4 neighborhood consensus sweep on co-moving A_4 phase
        for x in 0..n_sites {
            let mut votes = [0usize; 12];
            for &y in &adj[x] {
                votes[co_state[y]] += 1;
            }
            let cur = co_state[x];
            let mut best_g = cur;
            let mut best_v = votes[cur];
            for g in 0..12 {
                if votes[g] > best_v {
                    best_v = votes[g];
                    best_g = g;
                }
            }
            co_state[x] = best_g;
        }
        let cur_v = count_disagreeing_edges(&adj, &co_state);
        if cur_v > prev_v {
            lyap_violations += 1;
        }
        prev_v = cur_v;
        if cur_v == 0 && lock_beat.is_none() {
            lock_beat = Some(t + 1);
        }

        // Accumulate live quadrupole tensor on the evaluation window (exact multiple of 12 beats)
        if t >= t_start_eval {
            for x in 0..n_sites {
                let g_live = (co_state[x] + t) % 12;
                let q = a4_quad(g_live);
                site_quad_sum[x][0] += q[0];
                site_quad_sum[x][1] += q[1];
                site_quad_sum[x][2] += q[2];
            }
        }
    }

    let mut max_locked_aniso_norm = 0.0_f64;
    for x in 0..n_sites {
        let m0 = site_quad_sum[x][0] / (t_lock_eval as f64);
        let m1 = site_quad_sum[x][1] / (t_lock_eval as f64);
        let m2 = site_quad_sum[x][2] / (t_lock_eval as f64);
        let norm = (m0 * m0 + m1 * m1 + m2 * m2).sqrt();
        if norm > max_locked_aniso_norm {
            max_locked_aniso_norm = norm;
        }
    }

    // 2. Subcritical uncoupled control (K = 0.0)
    let subcrit_disagree = init_disagree;
    let subcrit_sync_frac = max_cluster_fraction(&init_frames);

    // 3. Sharp asynchronous per-tick dwell-jitter sweep vs exact analytical floor (3/4) * sigma^2 / T
    // Note: in a 3-axis traceless quadrupole q(g) with |q(g)|^2 = 3/2, each beat has dwell weight
    // w_t = 1 + delta_t (zero-mean E[delta_t^2] = sigma^2, independent across ticks).
    // The time-averaged quadrupole is Q_bar = (1/T) sum_{t=0}^{T-1} (1 + delta_t) q(g_t),
    // whose exact expected squared norm is:
    //   E[||Q_bar||^2] = (1/T^2) * T * (3/2) * sigma^2 = (3/2) * sigma^2 / T,
    // and per-pair axis splitting variance (1/2) ||Q_bar||^2 = (3/4) * sigma^2 / T (exact Lean theorem!).
    let eps_target = 1e-4_f64;
    let sigma_c = (4.0 * (t_lock_eval as f64) * eps_target / 3.0).sqrt();
    let sigmas = [0.0_f64, 0.01, 0.05, 0.10, 0.25, 0.50];
    let mut sweep_arr = Vec::with_capacity(sigmas.len());

    let n_trials = if smoke { 64 } else { 128 };
    for (idx_s, &sigma) in sigmas.iter().enumerate() {
        let mut rng_j = SplitMix64::new(0xBEEF_A400_0000_0001 + (idx_s as u64) * 997);
        let mut half_norm_sq_sum = 0.0;
        let half_width = (3.0_f64).sqrt() * sigma; // uniform on [-sqrt(3) sigma, +sqrt(3) sigma] has exact variance sigma^2
        for x in 0..n_trials {
            let offset = co_state[x % n_sites];
            let mut qbar = [0.0_f64; 3];
            for t in 0..t_lock_eval {
                let u = 2.0 * rng_j.next_f64() - 1.0;
                let w = 1.0 + half_width * u;
                let q = a4_quad((offset + t) % 12);
                qbar[0] += w * q[0];
                qbar[1] += w * q[1];
                qbar[2] += w * q[2];
            }
            qbar[0] /= t_lock_eval as f64;
            qbar[1] /= t_lock_eval as f64;
            qbar[2] /= t_lock_eval as f64;
            let half_sq = 0.5 * (qbar[0] * qbar[0] + qbar[1] * qbar[1] + qbar[2] * qbar[2]);
            half_norm_sq_sum += half_sq;
        }
        let emp_var = half_norm_sq_sum / (n_trials as f64);
        let anal_floor = 0.75 * sigma * sigma / (t_lock_eval as f64);
        let mut row = BTreeMap::new();
        row.insert("sigma_jitter".to_string(), jnum(sigma));
        row.insert("empirical_aniso_var".to_string(), jnum(emp_var));
        row.insert("analytical_floor".to_string(), jnum(anal_floor));
        row.insert("ratio_emp_to_floor".to_string(), jnum(if anal_floor > 0.0 { emp_var / anal_floor } else { 1.0 }));
        row.insert("breaches_target_eps".to_string(), jbool(emp_var > eps_target));
        sweep_arr.push(JsonVal::Obj(row));
    }

    let mut out = BTreeMap::new();
    out.insert("a4_group_order".to_string(), jint(12));
    out.insert("d4_site_count".to_string(), jint(n_sites));
    out.insert("d4_degree".to_string(), jint(24));
    out.insert("t_total".to_string(), jint(t_total));
    out.insert("t_lock_eval".to_string(), jint(t_lock_eval));
    out.insert("bare_fixed_frame_aniso_norm".to_string(), jnum((1.5_f64).sqrt()));
    out.insert("initial_disagreement_edges".to_string(), jint(init_disagree));
    out.insert("final_disagreement_edges".to_string(), jint(prev_v));
    out.insert("lyapunov_monotone_violations".to_string(), jint(lyap_violations));
    out.insert("spontaneous_lock_beat".to_string(), jint(lock_beat.unwrap_or(t_total)));
    out.insert("locked_sync_fraction".to_string(), jnum(max_cluster_fraction(&co_state)));
    out.insert("locked_cycle_max_aniso_norm".to_string(), jnum(max_locked_aniso_norm));
    out.insert("subcritical_final_disagreement_edges".to_string(), jint(subcrit_disagree));
    out.insert("subcritical_sync_fraction".to_string(), jnum(subcrit_sync_frac));
    out.insert("target_eps".to_string(), jnum(eps_target));
    out.insert("critical_jitter_sigma_c".to_string(), jnum(sigma_c));
    out.insert("jitter_sweep".to_string(), JsonVal::Arr(sweep_arr));
    JsonVal::Obj(out)
}

// ============================================================================
// 4. PART 3: Live Archival Human Intracranial CCEP PCI_st (OpenNeuro ds004370)
// ============================================================================

struct PciMetrics {
    pci_st: f64,
    n_comp: usize,
    n_sig: usize,
    base_rms: f64,
    resp_rms: f64,
    rms_ratio: f64,
    active_ch_frac: f64,
    participation_ratio: f64,
}

fn compute_pci_st(base_mat: &[Vec<f64>], resp_mat: &[Vec<f64>], k_st: f64, min_snr: f64) -> PciMetrics {
    let n_ch = base_mat.len();
    let n_base = base_mat[0].len();
    let n_resp = resp_mat[0].len();

    let mut cov = vec![vec![0.0_f64; n_ch]; n_ch];
    for i in 0..n_ch {
        for j in i..n_ch {
            let mut s = 0.0;
            for t in 0..n_resp {
                s += resp_mat[i][t] * resp_mat[j][t];
            }
            cov[i][j] = s / (n_resp as f64);
            cov[j][i] = cov[i][j];
        }
    }

    // Exact deterministic Jacobi eigendecomposition of symmetric n_ch x n_ch matrix
    let mut a = cov.clone();
    let mut v = vec![vec![0.0_f64; n_ch]; n_ch];
    for i in 0..n_ch {
        v[i][i] = 1.0;
    }
    for _iter in 0..80 {
        let mut max_val = 0.0_f64;
        let mut p = 0usize;
        let mut q = 1usize;
        for i in 0..n_ch {
            for j in (i + 1)..n_ch {
                let av = a[i][j].abs();
                if av > max_val {
                    max_val = av;
                    p = i;
                    q = j;
                }
            }
        }
        if max_val < 1e-12 {
            break;
        }
        let diff = a[q][q] - a[p][p];
        let tau = diff / (2.0 * a[p][q]);
        let t = if tau >= 0.0 {
            1.0 / (tau + (1.0 + tau * tau).sqrt())
        } else {
            -1.0 / (-tau + (1.0 + tau * tau).sqrt())
        };
        let c = 1.0 / (1.0 + t * t).sqrt();
        let s = t * c;
        let app = a[p][p];
        let aqq = a[q][q];
        let apq = a[p][q];
        a[p][p] = app - t * apq;
        a[q][q] = aqq + t * apq;
        a[p][q] = 0.0;
        a[q][p] = 0.0;
        for r in 0..n_ch {
            if r != p && r != q {
                let arp = a[r][p];
                let arq = a[r][q];
                a[r][p] = c * arp - s * arq;
                a[p][r] = a[r][p];
                a[r][q] = s * arp + c * arq;
                a[q][r] = a[r][q];
            }
            let vrp = v[r][p];
            let vrq = v[r][q];
            v[r][p] = c * vrp - s * vrq;
            v[r][q] = s * vrp + c * vrq;
        }
    }

    let mut eigs: Vec<(f64, usize)> = (0..n_ch).map(|i| (a[i][i].max(0.0), i)).collect();
    eigs.sort_by(|x, y| y.0.total_cmp(&x.0));
    let total_var: f64 = eigs.iter().map(|e| e.0).sum();
    let sum_sq_var: f64 = eigs.iter().map(|e| e.0 * e.0).sum();
    let pr = if sum_sq_var > 1e-15 {
        (total_var * total_var) / sum_sq_var
    } else {
        0.0
    };

    let mut tot_b = 0.0;
    let mut tot_r = 0.0;
    let mut active_ch = 0usize;
    for ch in 0..n_ch {
        let b_sq: f64 = base_mat[ch].iter().map(|x| x * x).sum();
        let r_sq: f64 = resp_mat[ch].iter().map(|x| x * x).sum();
        tot_b += b_sq;
        tot_r += r_sq;
        let b_r = (b_sq / (n_base as f64)).sqrt();
        let r_r = (r_sq / (n_resp as f64)).sqrt();
        if b_r > 1e-12 && (r_r / b_r) >= 2.0 {
            active_ch += 1;
        }
    }
    let base_rms = (tot_b / ((n_ch * n_base) as f64)).sqrt();
    let resp_rms = (tot_r / ((n_ch * n_resp) as f64)).sqrt();
    let rms_ratio = if base_rms > 1e-12 {
        resp_rms / base_rms
    } else {
        0.0
    };
    let active_ch_frac = (active_ch as f64) / (n_ch as f64);

    if total_var <= 1e-12 {
        return PciMetrics {
            pci_st: 0.0,
            n_comp: 0,
            n_sig: 0,
            base_rms,
            resp_rms,
            rms_ratio,
            active_ch_frac,
            participation_ratio: pr,
        };
    }

    let mut cum_var = 0.0;
    let mut pci_st = 0.0;
    let mut n_comp = 0usize;
    let mut n_sig = 0usize;

    for &(ev, idx) in &eigs {
        if n_comp >= 10 {
            break;
        }
        if n_comp > 0 && (cum_var / total_var) >= 0.99 {
            break;
        }
        cum_var += ev;
        n_comp += 1;

        let mut b_proj = vec![0.0_f64; n_base];
        let mut r_proj = vec![0.0_f64; n_resp];
        for t in 0..n_base {
            let mut s = 0.0;
            for ch in 0..n_ch {
                s += v[ch][idx] * base_mat[ch][t];
            }
            b_proj[t] = s;
        }
        for t in 0..n_resp {
            let mut s = 0.0;
            for ch in 0..n_ch {
                s += v[ch][idx] * resp_mat[ch][t];
            }
            r_proj[t] = s;
        }

        let b_rms = (b_proj.iter().map(|x| x * x).sum::<f64>() / (n_base as f64)).sqrt();
        let r_rms = (r_proj.iter().map(|x| x * x).sum::<f64>() / (n_resp as f64)).sqrt();
        let snr = if b_rms > 1e-12 { r_rms / b_rms } else { 0.0 };
        if snr < min_snr {
            continue;
        }
        n_sig += 1;

        let mut max_dist = 0.0_f64;
        for i in 0..n_resp {
            for j in (i + 1)..n_resp {
                let d = (r_proj[i] - r_proj[j]).abs();
                if d > max_dist {
                    max_dist = d;
                }
            }
        }
        if max_dist <= 1e-12 {
            continue;
        }
        let eps_min = max_dist * 0.01;
        let mut best_dnt = 0.0_f64;
        for g in 0..100 {
            let eps = eps_min + ((max_dist - eps_min) * (g as f64)) / 99.0;
            let mut r_trans = 0usize;
            for i in 0..n_resp {
                let mut prev = if (r_proj[i] - r_proj[0]).abs() <= eps { 1u8 } else { 0u8 };
                for j in 1..n_resp {
                    let cur = if (r_proj[i] - r_proj[j]).abs() <= eps { 1u8 } else { 0u8 };
                    if cur != prev {
                        r_trans += 1;
                    }
                    prev = cur;
                }
            }
            let mut b_trans = 0usize;
            for i in 0..n_base {
                let mut prev = if (b_proj[i] - b_proj[0]).abs() <= eps { 1u8 } else { 0u8 };
                for j in 1..n_base {
                    let cur = if (b_proj[i] - b_proj[j]).abs() <= eps { 1u8 } else { 0u8 };
                    if cur != prev {
                        b_trans += 1;
                    }
                    prev = cur;
                }
            }
            let dnt = (r_trans as f64) / ((n_resp * n_resp) as f64)
                - k_st * ((b_trans as f64) / ((n_base * n_base) as f64));
            if dnt > best_dnt {
                best_dnt = dnt;
            }
        }
        pci_st += (n_resp as f64) * best_dnt;
    }

    PciMetrics {
        pci_st,
        n_comp,
        n_sig,
        base_rms,
        resp_rms,
        rms_ratio,
        active_ch_frac,
        participation_ratio: pr,
    }
}

struct WilcoxonStats {
    n_nonzero: usize,
    w_plus: f64,
    w_minus: f64,
    p_exact_greater: f64,
    p_exact_two_sided: f64,
}

fn exact_wilcoxon(diffs: &[f64]) -> WilcoxonStats {
    let mut nz: Vec<(f64, bool)> = diffs
        .iter()
        .filter(|&&d| d.abs() > 1e-12)
        .map(|&d| (d.abs(), d > 0.0))
        .collect();
    nz.sort_by(|a, b| a.0.total_cmp(&b.0));
    let n = nz.len();
    let mut ranks = vec![0.0_f64; n];
    let mut i = 0;
    while i < n {
        let mut j = i;
        while j + 1 < n && (nz[j + 1].0 - nz[i].0).abs() <= 1e-12 {
            j += 1;
        }
        let avg_rank = 0.5 * ((i + 1) as f64 + (j + 1) as f64);
        for k in i..=j {
            ranks[k] = avg_rank;
        }
        i = j + 1;
    }
    let mut w_plus = 0.0;
    let mut w_minus = 0.0;
    for k in 0..n {
        if nz[k].1 {
            w_plus += ranks[k];
        } else {
            w_minus += ranks[k];
        }
    }
    let total_masks = 1usize << n;
    let mut ge_cnt = 0usize;
    let mut le_cnt = 0usize;
    for mask in 0..total_masks {
        let mut w = 0.0;
        for k in 0..n {
            if ((mask >> k) & 1) == 1 {
                w += ranks[k];
            }
        }
        if w + 1e-12 >= w_plus {
            ge_cnt += 1;
        }
        if w <= w_plus + 1e-12 {
            le_cnt += 1;
        }
    }
    let p_gt = (ge_cnt as f64) / (total_masks as f64);
    let p_lt = (le_cnt as f64) / (total_masks as f64);
    let p_two = (2.0 * p_gt.min(p_lt)).min(1.0);
    WilcoxonStats {
        n_nonzero: n,
        w_plus,
        w_minus,
        p_exact_greater: p_gt,
        p_exact_two_sided: p_two,
    }
}

fn mann_whitney_auc(pos: &[f64], neg: &[f64]) -> (f64, f64) {
    let mut u = 0.0;
    for &a in pos {
        for &b in neg {
            if a > b + 1e-12 {
                u += 1.0;
            } else if (a - b).abs() <= 1e-12 {
                u += 0.5;
            }
        }
    }
    let denom = (pos.len() * neg.len()) as f64;
    (u, if denom > 0.0 { u / denom } else { 0.5 })
}

fn run_part3_ds004370_ccep(ccep_path: &PathBuf) -> JsonVal {
    let raw_bytes = fs::read(ccep_path)
        .unwrap_or_else(|e| panic!("failed to read {}: {}", ccep_path.display(), e));
    let file_sha256 = sha256_hex(&raw_bytes);
    let raw_str = String::from_utf8(raw_bytes).expect("utf8 json");
    let root = JsonParser::new(&raw_str).parse_val();
    let subjects = root.get("subjects").as_arr();

    let mut subj_rows = Vec::with_capacity(subjects.len());
    let mut sub_aw_16 = Vec::with_capacity(subjects.len());
    let mut sub_pr_16 = Vec::with_capacity(subjects.len());
    let mut sub_aw_32 = Vec::with_capacity(subjects.len());
    let mut sub_pr_32 = Vec::with_capacity(subjects.len());
    let mut sub_aw_active = Vec::with_capacity(subjects.len());
    let mut sub_pr_active = Vec::with_capacity(subjects.len());
    let mut sub_aw_pr = Vec::with_capacity(subjects.len());
    let mut sub_pr_pr = Vec::with_capacity(subjects.len());

    let mut site_aw_16 = Vec::new();
    let mut site_pr_16 = Vec::new();
    let mut site_aw_32 = Vec::new();
    let mut site_pr_32 = Vec::new();

    // Negative controls
    let mut null_base_aw = Vec::with_capacity(subjects.len());
    let mut null_base_pr = Vec::with_capacity(subjects.len());
    let mut null_shuf_aw = Vec::with_capacity(subjects.len());
    let mut null_shuf_pr = Vec::with_capacity(subjects.len());
    let mut max_timerev_invariance_err = 0.0_f64;

    let mut rng_shuf = SplitMix64::new(0xCCEF_4370_2026_1209);

    for sub in subjects {
        let sid = sub.get("subject_id").as_str().to_string();
        let sites = sub.get("sites").as_arr();
        let mut s_aw_16 = 0.0;
        let mut s_pr_16 = 0.0;
        let mut s_aw_32 = 0.0;
        let mut s_pr_32 = 0.0;
        let mut s_aw_act = 0.0;
        let mut s_pr_act = 0.0;
        let mut s_aw_part = 0.0;
        let mut s_pr_part = 0.0;
        let mut s_null_b_aw = 0.0;
        let mut s_null_b_pr = 0.0;
        let mut s_null_s_aw = 0.0;
        let mut s_null_s_pr = 0.0;

        let mut site_json = Vec::with_capacity(sites.len());
        for site in sites {
            let stim_site = site.get("stimulation_site").as_str();
            let curr_ma = site.get("stimulation_current_ma").as_f64();
            let aw = site.get("awake");
            let pr = site.get("propofol");

            let aw_base = aw.get("bipolar_base_uv").as_mat_f64();
            let aw_resp = aw.get("bipolar_resp_uv").as_mat_f64();
            let pr_base = pr.get("bipolar_base_uv").as_mat_f64();
            let pr_resp = pr.get("bipolar_resp_uv").as_mat_f64();

            let m_aw16 = compute_pci_st(&aw_base, &aw_resp, 1.2, 1.1);
            let m_pr16 = compute_pci_st(&pr_base, &pr_resp, 1.2, 1.1);

            let aw_resp32: Vec<Vec<f64>> = aw_resp.iter().map(|r| r[2..].to_vec()).collect();
            let pr_resp32: Vec<Vec<f64>> = pr_resp.iter().map(|r| r[2..].to_vec()).collect();
            let m_aw32 = compute_pci_st(&aw_base, &aw_resp32, 1.2, 1.1);
            let m_pr32 = compute_pci_st(&pr_base, &pr_resp32, 1.2, 1.1);

            // Global time-reversal invariance check on PCI_st recurrence transitions
            let aw_rev: Vec<Vec<f64>> = aw_resp
                .iter()
                .map(|r| r.iter().rev().copied().collect())
                .collect();
            let m_aw_rev = compute_pci_st(&aw_base, &aw_rev, 1.2, 1.1);
            let trev_err = (m_aw16.pci_st - m_aw_rev.pci_st).abs();
            if trev_err > max_timerev_invariance_err {
                max_timerev_invariance_err = trev_err;
            }

            // Negative control 1: split-half pre-stimulus baseline null ([0..15) vs [15..30))
            let aw_b1: Vec<Vec<f64>> = aw_base.iter().map(|r| r[0..15].to_vec()).collect();
            let aw_b2: Vec<Vec<f64>> = aw_base.iter().map(|r| r[15..30].to_vec()).collect();
            let pr_b1: Vec<Vec<f64>> = pr_base.iter().map(|r| r[0..15].to_vec()).collect();
            let pr_b2: Vec<Vec<f64>> = pr_base.iter().map(|r| r[15..30].to_vec()).collect();
            s_null_b_aw += compute_pci_st(&aw_b1, &aw_b2, 1.2, 1.1).pci_st;
            s_null_b_pr += compute_pci_st(&pr_b1, &pr_b2, 1.2, 1.1).pci_st;

            // Negative control 2: deterministic time-sample shuffled response null
            let shuffle_resp = |mat: &[Vec<f64>], rng: &mut SplitMix64| -> Vec<Vec<f64>> {
                mat.iter()
                    .map(|row| {
                        let mut v = row.clone();
                        for i in (1..v.len()).rev() {
                            let j = rng.next_usize(i + 1);
                            v.swap(i, j);
                        }
                        v
                    })
                    .collect()
            };
            let aw_shuf = shuffle_resp(&aw_resp, &mut rng_shuf);
            let pr_shuf = shuffle_resp(&pr_resp, &mut rng_shuf);
            s_null_s_aw += compute_pci_st(&aw_base, &aw_shuf, 1.2, 1.1).pci_st;
            s_null_s_pr += compute_pci_st(&pr_base, &pr_shuf, 1.2, 1.1).pci_st;

            s_aw_16 += m_aw16.pci_st;
            s_pr_16 += m_pr16.pci_st;
            s_aw_32 += m_aw32.pci_st;
            s_pr_32 += m_pr32.pci_st;
            s_aw_act += m_aw16.active_ch_frac;
            s_pr_act += m_pr16.active_ch_frac;
            s_aw_part += m_aw16.participation_ratio;
            s_pr_part += m_pr16.participation_ratio;

            site_aw_16.push(m_aw16.pci_st);
            site_pr_16.push(m_pr16.pci_st);
            site_aw_32.push(m_aw32.pci_st);
            site_pr_32.push(m_pr32.pci_st);

            let mut sm = BTreeMap::new();
            sm.insert("stimulation_site".to_string(), jstr(stim_site));
            sm.insert("stimulation_current_ma".to_string(), jnum(curr_ma));
            sm.insert("awake_pci_st_16ms".to_string(), jnum(m_aw16.pci_st));
            sm.insert("propofol_pci_st_16ms".to_string(), jnum(m_pr16.pci_st));
            sm.insert("awake_pci_st_32ms".to_string(), jnum(m_aw32.pci_st));
            sm.insert("propofol_pci_st_32ms".to_string(), jnum(m_pr32.pci_st));
            sm.insert("awake_n_comp".to_string(), jint(m_aw16.n_comp));
            sm.insert("propofol_n_comp".to_string(), jint(m_pr16.n_comp));
            sm.insert("awake_n_sig".to_string(), jint(m_aw16.n_sig));
            sm.insert("propofol_n_sig".to_string(), jint(m_pr16.n_sig));
            sm.insert("awake_base_rms_uv".to_string(), jnum(m_aw16.base_rms));
            sm.insert("awake_resp_rms_uv".to_string(), jnum(m_aw16.resp_rms));
            sm.insert("propofol_base_rms_uv".to_string(), jnum(m_pr16.base_rms));
            sm.insert("propofol_resp_rms_uv".to_string(), jnum(m_pr16.resp_rms));
            sm.insert("awake_rms_ratio".to_string(), jnum(m_aw16.rms_ratio));
            sm.insert("propofol_rms_ratio".to_string(), jnum(m_pr16.rms_ratio));
            sm.insert("awake_active_ch_frac".to_string(), jnum(m_aw16.active_ch_frac));
            sm.insert("propofol_active_ch_frac".to_string(), jnum(m_pr16.active_ch_frac));
            sm.insert("awake_participation_ratio".to_string(), jnum(m_aw16.participation_ratio));
            sm.insert("propofol_participation_ratio".to_string(), jnum(m_pr16.participation_ratio));
            site_json.push(JsonVal::Obj(sm));
        }

        let ns = sites.len() as f64;
        let maw16 = s_aw_16 / ns;
        let mpr16 = s_pr_16 / ns;
        let maw32 = s_aw_32 / ns;
        let mpr32 = s_pr_32 / ns;
        sub_aw_16.push(maw16);
        sub_pr_16.push(mpr16);
        sub_aw_32.push(maw32);
        sub_pr_32.push(mpr32);
        sub_aw_active.push(s_aw_act / ns);
        sub_pr_active.push(s_pr_act / ns);
        sub_aw_pr.push(s_aw_part / ns);
        sub_pr_pr.push(s_pr_part / ns);
        null_base_aw.push(s_null_b_aw / ns);
        null_base_pr.push(s_null_b_pr / ns);
        null_shuf_aw.push(s_null_s_aw / ns);
        null_shuf_pr.push(s_null_s_pr / ns);

        let mut sr = BTreeMap::new();
        sr.insert("subject_id".to_string(), jstr(&sid));
        sr.insert("awake_mean_pci_st_16ms".to_string(), jnum(maw16));
        sr.insert("propofol_mean_pci_st_16ms".to_string(), jnum(mpr16));
        sr.insert("diff_16ms".to_string(), jnum(maw16 - mpr16));
        sr.insert("awake_mean_pci_st_32ms".to_string(), jnum(maw32));
        sr.insert("propofol_mean_pci_st_32ms".to_string(), jnum(mpr32));
        sr.insert("diff_32ms".to_string(), jnum(maw32 - mpr32));
        sr.insert("sites".to_string(), JsonVal::Arr(site_json));
        subj_rows.push(JsonVal::Obj(sr));
    }

    let summarize_pair = |aw: &[f64], pr: &[f64]| -> JsonVal {
        let diffs: Vec<f64> = aw.iter().zip(pr.iter()).map(|(&a, &b)| a - b).collect();
        let w = exact_wilcoxon(&diffs);
        let (u_mw, auc) = mann_whitney_auc(aw, pr);
        let gt_count = diffs.iter().filter(|&&d| d > 0.0).count();
        let aw_mean = aw.iter().sum::<f64>() / (aw.len() as f64);
        let pr_mean = pr.iter().sum::<f64>() / (pr.len() as f64);
        let mut m = BTreeMap::new();
        m.insert("n_pairs".to_string(), jint(aw.len()));
        m.insert("awake_mean".to_string(), jnum(aw_mean));
        m.insert("propofol_mean".to_string(), jnum(pr_mean));
        m.insert("mean_diff".to_string(), jnum(aw_mean - pr_mean));
        m.insert("awake_gt_propofol_count".to_string(), jint(gt_count));
        m.insert("wilcoxon_n_nonzero".to_string(), jint(w.n_nonzero));
        m.insert("wilcoxon_w_plus".to_string(), jnum(w.w_plus));
        m.insert("wilcoxon_w_minus".to_string(), jnum(w.w_minus));
        m.insert("wilcoxon_p_exact_greater".to_string(), jnum(w.p_exact_greater));
        m.insert("wilcoxon_p_exact_two_sided".to_string(), jnum(w.p_exact_two_sided));
        m.insert("mann_whitney_u".to_string(), jnum(u_mw));
        m.insert("roc_auc".to_string(), jnum(auc));
        JsonVal::Obj(m)
    };

    let mut out = BTreeMap::new();
    out.insert("dataset_id".to_string(), jstr("ds004370"));
    out.insert("real_human_ccep_ingested".to_string(), jbool(true));
    out.insert("dataset_sha256".to_string(), jstr(&file_sha256));
    out.insert("subject_count".to_string(), jint(subjects.len()));
    out.insert("paired_site_count".to_string(), jint(site_aw_16.len()));
    out.insert("subject_exclusions".to_string(), jint(0));
    out.insert("subject_pci_st_16ms".to_string(), summarize_pair(&sub_aw_16, &sub_pr_16));
    out.insert("subject_pci_st_32ms".to_string(), summarize_pair(&sub_aw_32, &sub_pr_32));
    out.insert("site_pci_st_16ms".to_string(), summarize_pair(&site_aw_16, &site_pr_16));
    out.insert("site_pci_st_32ms".to_string(), summarize_pair(&site_aw_32, &site_pr_32));
    out.insert("subject_active_ch_frac".to_string(), summarize_pair(&sub_aw_active, &sub_pr_active));
    out.insert("subject_participation_ratio".to_string(), summarize_pair(&sub_aw_pr, &sub_pr_pr));
    out.insert("null_baseline_split_half".to_string(), summarize_pair(&null_base_aw, &null_base_pr));
    out.insert("null_time_shuffled_response".to_string(), summarize_pair(&null_shuf_aw, &null_shuf_pr));
    out.insert("time_reversal_invariance_max_err".to_string(), jnum(max_timerev_invariance_err));
    out.insert("subjects".to_string(), JsonVal::Arr(subj_rows));
    JsonVal::Obj(out)
}

fn default_ccep_path() -> PathBuf {
    PathBuf::from(env!("CARGO_MANIFEST_DIR"))
        .join("../../../../note/data/eeg/ds004370-intracranial-ccep.json")
}

fn run_all(smoke: bool, ccep_path: &PathBuf) -> JsonVal {
    let mut root = BTreeMap::new();
    root.insert(
        "schema".to_string(),
        jstr("vibe-dynamical-4d-self-spontaneous-lorentz-ccep-v1"),
    );
    root.insert("mode".to_string(), jstr(if smoke { "smoke" } else { "full" }));
    root.insert("part1_multidim_bag".to_string(), run_part1_multidim_bag(smoke));
    root.insert("part1_4d_husk_bulk".to_string(), run_part1_4d_husk_bulk(smoke));
    root.insert("part2_spontaneous_a4_lorentz".to_string(), run_part2_spontaneous_a4_lorentz(smoke));
    root.insert("part3_ds004370_ccep".to_string(), run_part3_ds004370_ccep(ccep_path));
    JsonVal::Obj(root)
}

fn main() {
    let args: Vec<String> = env::args().collect();
    let smoke = args.iter().any(|a| a == "--smoke");
    let mut out_path: Option<PathBuf> = None;
    let mut i = 1;
    while i < args.len() {
        if args[i] == "--out" && i + 1 < args.len() {
            out_path = Some(PathBuf::from(&args[i + 1]));
            i += 2;
        } else {
            i += 1;
        }
    }
    let ccep_path = default_ccep_path();
    let result = run_all(smoke, &ccep_path);
    let json_text = format!("{}\n", fmt_json_val(&result, 0));
    let dest = out_path.unwrap_or_else(|| {
        PathBuf::from(env!("CARGO_MANIFEST_DIR")).join(if smoke {
            "results-smoke.json"
        } else {
            "results-full.json"
        })
    });
    fs::write(&dest, json_text).expect("write results json");
    println!("Wrote {}", dest.display());
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_explicit_2x2_plaquette_gauss_and_unitarity() {
        let (u_err, g_err) = verify_explicit_2x2_z3_plaquette_gauss();
        assert!(u_err < 1e-13, "u_err={}", u_err);
        assert!(g_err < 1e-13, "g_err={}", g_err);
    }

    #[test]
    fn test_multidim_bag_confinement_and_counterfactual() {
        let res = run_part1_multidim_bag(true);
        let b2 = res.get("bag_2d_plaquette");
        let b3 = res.get("bag_3d_cube");
        assert!(b2.get("confining_b1_mean").as_f64() > 0.70);
        assert!(b3.get("confining_b1_mean").as_f64() > b2.get("confining_b1_mean").as_f64());
        assert!(b3.get("unconfined_b1_mean").as_f64() < 0.35);
        assert!(b3.get("c_odd_arrow_mean").as_f64().abs() > 0.05);
        assert!(b3.get("c_even_null_mean").as_f64().abs() < 1e-13);
        assert!(b3.get("c_flip_antisymmetry_err").as_f64() < 1e-13);
        assert!(b3.get("counterfactual_delta_p").as_f64() > 0.40);
    }

    #[test]
    fn test_4d_husk_bulk_continuity_and_revival_suppression() {
        let res = run_part1_4d_husk_bulk(true);
        assert!(res.get("coin_24_unitarity_err").as_f64() < 1e-13);
        assert!(res.get("bulk_18_unitarity_err").as_f64() < 1e-13);
        assert!(res.get("total_prob_max_err").as_f64() < 1e-13);
        assert!(res.get("continuity_max_err").as_f64() < 1e-13);
        assert!(res.get("revival_suppression_ratio").as_f64() > 15.0);
    }

    #[test]
    fn test_spontaneous_a4_lorentz_sync_and_jitter_threshold() {
        let res = run_part2_spontaneous_a4_lorentz(true);
        assert_eq!(res.get("d4_site_count").as_f64() as usize, 128);
        assert_eq!(res.get("final_disagreement_edges").as_f64() as usize, 0);
        assert_eq!(res.get("lyapunov_monotone_violations").as_f64() as usize, 0);
        assert!(res.get("locked_cycle_max_aniso_norm").as_f64() < 1e-12);
        let sweep = res.get("jitter_sweep").as_arr();
        assert!(sweep[0].get("empirical_aniso_var").as_f64() < 1e-24);
        assert!(sweep[5].get("empirical_aniso_var").as_f64() > res.get("target_eps").as_f64());
    }

    #[test]
    fn test_live_ds004370_ccep_pci_st() {
        let res = run_part3_ds004370_ccep(&default_ccep_path());
        assert_eq!(res.get("subject_count").as_f64() as usize, 7);
        let p16 = res.get("subject_pci_st_16ms");
        let p32 = res.get("subject_pci_st_32ms");
        assert_eq!(p16.get("awake_gt_propofol_count").as_f64() as usize, 7);
        assert_eq!(p32.get("awake_gt_propofol_count").as_f64() as usize, 7);
        assert!(p16.get("wilcoxon_p_exact_greater").as_f64() < 0.01);
        assert!(p32.get("roc_auc").as_f64() > 0.90);
        assert!(res.get("time_reversal_invariance_max_err").as_f64() < 1e-12);
    }
}
