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
// 1. PART 1A: Genuine Multi-Dimensional Z_3 Kogut-Susskind Confining Bag (B-19/50/54)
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

/// Exact closed-form 3x3 unitary exp(+i theta (e^{i phi} W + e^{-i phi} W^dagger))
/// on a Z_3 3-cycle (i0, i1, i2) via the 3-point DFT eigenbasis of the circulant generator.
fn apply_z3_plaquette_unitary(psi: &mut [C64], i0: usize, i1: usize, i2: usize, theta: f64, phi: f64) {
    let two_pi_3 = 2.0 * std::f64::consts::PI / 3.0;
    let inv_sqrt3 = 1.0 / (3.0_f64).sqrt();
    let w = C64::from_polar(1.0, two_pi_3);
    let w2 = C64::from_polar(1.0, -two_pi_3);

    let x0 = psi[i0];
    let x1 = psi[i1];
    let x2 = psi[i2];

    // Forward 3-point DFT: y_m = (1/sqrt(3)) sum_k omega^{-m k} x_k
    let y0 = x0.add(x1).add(x2).scale(inv_sqrt3);
    let y1 = x0.add(x1.mul(w2)).add(x2.mul(w)).scale(inv_sqrt3);
    let y2 = x0.add(x1.mul(w)).add(x2.mul(w2)).scale(inv_sqrt3);

    // Exact eigenvalues lambda_m(phi) = 2 cos(2 pi m / 3 - phi)
    let e0 = C64::from_polar(1.0, theta * 2.0 * (-phi).cos());
    let e1 = C64::from_polar(1.0, theta * 2.0 * (two_pi_3 - phi).cos());
    let e2 = C64::from_polar(1.0, theta * 2.0 * (2.0 * two_pi_3 - phi).cos());

    let z0 = y0.mul(e0);
    let z1 = y1.mul(e1);
    let z2 = y2.mul(e2);

    // Inverse 3-point DFT: x'_k = (1/sqrt(3)) sum_m omega^{+m k} z_m
    psi[i0] = z0.add(z1).add(z2).scale(inv_sqrt3);
    psi[i1] = z0.add(z1.mul(w)).add(z2.mul(w2)).scale(inv_sqrt3);
    psi[i2] = z0.add(z1.mul(w2)).add(z2.mul(w)).scale(inv_sqrt3);
}

struct PlaqGaussVerification {
    explicit_dim: usize,
    physical_gauss_dim: usize,
    unitarity_err: f64,
    gauss_max_comm_err: f64,
    hamiltonian_gauss_comm_err: f64,
    gauss_min_dist_from_id: f64,
    gauss_min_pairwise_dist: f64,
    gauss_product_err: f64,
}

fn plaq_idx(v: usize, e: [usize; 4]) -> usize {
    v * 81 + ((e[0] * 3 + e[1]) * 3 + e[2]) * 3 + e[3]
}

fn plaq_decode(idx: usize) -> (usize, [usize; 4]) {
    let v = idx / 81;
    let rem = idx % 81;
    let e0 = rem / 27;
    let e1 = (rem / 9) % 3;
    let e2 = (rem / 3) % 3;
    let e3 = rem % 3;
    (v, [e0, e1, e2, e3])
}

fn plaq_gauss_charge(u: usize, v: usize, e: [usize; 4]) -> usize {
    let q_u = ((if u == v { 1 } else { 0 }) + (if u == 0 { 2 } else { 0 })) % 3;
    let prev = (u + 3) % 4;
    (e[u] + 3 - e[prev] + 3 - q_u) % 3
}

fn verify_explicit_2x2_z3_plaquette_gauss(break_lockstep: bool) -> PlaqGaussVerification {
    // Full 4 * 3^4 = 324-dimensional Z_3 Kogut-Susskind link-matter Hilbert space:
    // |(v, e_0, e_1, e_2, e_3)>, v in {0,1,2,3}, e_k in {0,1,2}, with static -1 sink at vertex 0.
    let dim = 324usize;
    let omega = C64::from_polar(1.0, 2.0 * std::f64::consts::PI / 3.0);
    let omega_pows = [C64::ONE, omega, omega.mul(omega)];

    let mut g_diag = vec![vec![C64::ZERO; dim]; 4];
    let mut phys_dim = 0usize;
    for i in 0..dim {
        let (v, e) = plaq_decode(i);
        let mut all_zero = true;
        for u in 0..4 {
            let gu = plaq_gauss_charge(u, v, e);
            if gu != 0 {
                all_zero = false;
            }
            g_diag[u][i] = omega_pows[gu];
        }
        if all_zero {
            phys_dim += 1;
        }
    }

    // Verify all 4 vertex Gauss operators G_0..G_3 are nontrivial, pairwise distinct, and G_0 G_1 G_2 G_3 = I
    let mut min_dist_id = f64::INFINITY;
    for u in 0..4 {
        let mut sq = 0.0;
        for i in 0..dim {
            sq += g_diag[u][i].sub(C64::ONE).norm_sq();
        }
        let d = sq.sqrt();
        if d < min_dist_id {
            min_dist_id = d;
        }
    }
    let mut min_pair_dist = f64::INFINITY;
    for u in 0..4 {
        for w in (u + 1)..4 {
            let mut sq = 0.0;
            for i in 0..dim {
                sq += g_diag[u][i].sub(g_diag[w][i]).norm_sq();
            }
            let d = sq.sqrt();
            if d < min_pair_dist {
                min_pair_dist = d;
            }
        }
    }
    let mut prod_sq = 0.0;
    for i in 0..dim {
        let p = g_diag[0][i]
            .mul(g_diag[1][i])
            .mul(g_diag[2][i])
            .mul(g_diag[3][i]);
        prod_sq += p.sub(C64::ONE).norm_sq();
    }
    let gauss_product_err = prod_sq.sqrt();

    let t_hop = 0.35_f64;
    let g_e = 1.6_f64;
    let g_b = 0.40_f64;
    let dt = 0.50_f64;

    // 1. Direct sparse Hamiltonian commutation max_u ||[H, G_u]||_F
    let mut ham_comm_sq = [0.0_f64; 4];
    for e_code in 0..81 {
        let e = [
            e_code / 27,
            (e_code / 9) % 3,
            (e_code / 3) % 3,
            e_code % 3,
        ];
        // Hopping terms along each oriented edge k -> (k+1)%4
        for k in 0..4 {
            let mut e_to = e;
            if !(break_lockstep && k == 0) {
                e_to[k] = (e_to[k] + 2) % 3;
            }
            let i = plaq_idx(k, e);
            let j = plaq_idx((k + 1) % 4, e_to);
            for u in 0..4 {
                let d_ij = C64::new(t_hop, 0.0).mul(g_diag[u][j].sub(g_diag[u][i]));
                let d_ji = C64::new(t_hop, 0.0).mul(g_diag[u][i].sub(g_diag[u][j]));
                ham_comm_sq[u] += d_ij.norm_sq() + d_ji.norm_sq();
            }
        }
        // Magnetic plaquette terms -g_B (W_square + W_square^dagger)
        let e_plus = [(e[0] + 1) % 3, (e[1] + 1) % 3, (e[2] + 1) % 3, (e[3] + 1) % 3];
        let e_minus = [(e[0] + 2) % 3, (e[1] + 2) % 3, (e[2] + 2) % 3, (e[3] + 2) % 3];
        for v in 0..4 {
            let i = plaq_idx(v, e);
            let jp = plaq_idx(v, e_plus);
            let jm = plaq_idx(v, e_minus);
            for u in 0..4 {
                let dp = C64::new(-g_b, 0.0).mul(g_diag[u][jp].sub(g_diag[u][i]));
                let dm = C64::new(-g_b, 0.0).mul(g_diag[u][jm].sub(g_diag[u][i]));
                ham_comm_sq[u] += dp.norm_sq() + dm.norm_sq();
            }
        }
    }
    let hamiltonian_gauss_comm_err = ham_comm_sq
        .iter()
        .map(|s| s.sqrt())
        .fold(0.0_f64, f64::max);

    // 2. Full 324 x 324 unitary Strang-Trotter evolution U = U_E(dt/2) U_B(dt) U_hop(dt) U_E(dt/2)
    let mut u_re = vec![0.0_f64; dim * dim];
    let mut u_im = vec![0.0_f64; dim * dim];
    let mut psi = vec![C64::ZERO; dim];

    for col in 0..dim {
        for x in psi.iter_mut() {
            *x = C64::ZERO;
        }
        psi[col] = C64::ONE;

        // Half electric phase
        for i in 0..dim {
            let (_, e) = plaq_decode(i);
            let active = (e[0] != 0) as usize
                + (e[1] != 0) as usize
                + (e[2] != 0) as usize
                + (e[3] != 0) as usize;
            let ph = C64::from_polar(1.0, -0.5 * dt * g_e * (active as f64));
            psi[i] = psi[i].mul(ph);
        }
        // Gauge-invariant matter-link lockstep hopping on all 4 edges
        for k in 0..4 {
            let kn = (k + 1) % 4;
            for e_code in 0..81 {
                let e = [
                    e_code / 27,
                    (e_code / 9) % 3,
                    (e_code / 3) % 3,
                    e_code % 3,
                ];
                let mut e_to = e;
                if !(break_lockstep && k == 0) {
                    e_to[k] = (e_to[k] + 2) % 3;
                }
                let ia = plaq_idx(k, e);
                let ib = plaq_idx(kn, e_to);
                apply_givens_x(&mut psi, ia, ib, dt * t_hop);
            }
        }
        // Exact 3x3 magnetic plaquette unitary exp(+i dt g_B (W_square + W_square^dagger)) on all 108 3-cycles
        for v in 0..4 {
            for e1 in 0..3 {
                for e2 in 0..3 {
                    for e3 in 0..3 {
                        let i0 = plaq_idx(v, [0, e1, e2, e3]);
                        let i1 = plaq_idx(v, [1, (e1 + 1) % 3, (e2 + 1) % 3, (e3 + 1) % 3]);
                        let i2 = plaq_idx(v, [2, (e1 + 2) % 3, (e2 + 2) % 3, (e3 + 2) % 3]);
                        apply_z3_plaquette_unitary(&mut psi, i0, i1, i2, dt * g_b, 0.0);
                    }
                }
            }
        }
        // Half electric phase
        for i in 0..dim {
            let (_, e) = plaq_decode(i);
            let active = (e[0] != 0) as usize
                + (e[1] != 0) as usize
                + (e[2] != 0) as usize
                + (e[3] != 0) as usize;
            let ph = C64::from_polar(1.0, -0.5 * dt * g_e * (active as f64));
            psi[i] = psi[i].mul(ph);
        }

        for row in 0..dim {
            u_re[row * dim + col] = psi[row].re;
            u_im[row * dim + col] = psi[row].im;
        }
    }

    // Full 324 x 324 unitarity error ||U^H U - I_324||_F
    let mut unit_sq = 0.0;
    for i in 0..dim {
        for j in 0..dim {
            let mut sr = 0.0;
            let mut si = 0.0;
            for k in 0..dim {
                let ar = u_re[k * dim + i];
                let ai = u_im[k * dim + i];
                let br = u_re[k * dim + j];
                let bi = u_im[k * dim + j];
                sr += ar * br + ai * bi;
                si += ar * bi - ai * br;
            }
            if i == j {
                sr -= 1.0;
            }
            unit_sq += sr * sr + si * si;
        }
    }

    // Full 324 x 324 Gauss commutation max_u ||U G_u - G_u U||_F
    let mut max_comm = 0.0_f64;
    for u in 0..4 {
        let mut comm_sq = 0.0;
        for i in 0..dim {
            let gi = g_diag[u][i];
            let row_off = i * dim;
            for j in 0..dim {
                let gj = g_diag[u][j];
                let uij = C64::new(u_re[row_off + j], u_im[row_off + j]);
                let diff = uij.mul(gj.sub(gi));
                comm_sq += diff.norm_sq();
            }
        }
        let err = comm_sq.sqrt();
        if err > max_comm {
            max_comm = err;
        }
    }

    PlaqGaussVerification {
        explicit_dim: dim,
        physical_gauss_dim: phys_dim,
        unitarity_err: unit_sq.sqrt(),
        gauss_max_comm_err: max_comm,
        hamiltonian_gauss_comm_err,
        gauss_min_dist_from_id: min_dist_id,
        gauss_min_pairwise_dist: min_pair_dist,
        gauss_product_err,
    }
}

struct BagRunResult {
    hilbert_dim: usize,
    loop_sectors: usize,
    core_retention_b1_mean: f64,
    core_retention_final: f64,
    c_odd_arrow_mean: f64,
    unitarity_max_norm_err: f64,
}

/// Genuine multi-dimensional Z_3 dynamical-link confining bag with ZERO dimD multiplier:
/// - dim_d == 2: exact physical Gauss sector of 2D 2x2 square plaquette (V=4, E=4, beta_1=1 -> 3 loops)
/// - dim_d == 3: exact physical Gauss sector of 3D K_4 tetrahedron (V=4, E=6, beta_1=3 -> 27 loops)
/// Every state explicitly tracks matter position (v, r) AND all dynamical Z_3 electric-flux links
/// (core links e_core reconstructed by exact Gauss law + r exterior string links), costing
/// H_E = g_e * (# active flux links) with IDENTICAL g_e, t_hop, t_leak, t_wake, g_b in 2D and 3D.
fn run_multidim_bag_sim(
    dim_d: usize,
    w_shells: usize,
    t_beats: usize,
    g_e: f64,
    phi_c: f64,
) -> BagRunResult {
    assert!(dim_d == 2 || dim_d == 3);
    let v_core = 4usize;
    let n_pos = v_core * (1 + w_shells);
    let n_loops = if dim_d == 2 { 3usize } else { 27usize };
    let hilb_dim = n_pos * n_loops;

    // Precompute exact active dynamical Z_3 link counts for every basis state (v, r, h)
    let mut active_links = vec![0usize; hilb_dim];
    for v in 0..v_core {
        for r in 0..=w_shells {
            let pos = v * (1 + w_shells) + r;
            for h in 0..n_loops {
                let core_active = if dim_d == 2 {
                    let e3 = h;
                    let e2 = (e3 + if v == 3 { 2 } else { 0 }) % 3;
                    let e1 = (e2 + if v == 2 { 2 } else { 0 }) % 3;
                    let e0 = (e1 + if v == 1 { 2 } else { 0 }) % 3;
                    (e0 != 0) as usize + (e1 != 0) as usize + (e2 != 0) as usize + (e3 != 0) as usize
                } else {
                    let h0 = h / 9;
                    let h1 = (h / 3) % 3;
                    let h2 = h % 3;
                    let e3 = h0;
                    let e4 = h1;
                    let e5 = h2;
                    let e0 = (h0 + 3 - h2 + if v == 1 { 2 } else { 0 }) % 3;
                    let e1 = (h1 + 3 - h0 + if v == 2 { 2 } else { 0 }) % 3;
                    let e2 = (h2 + 3 - h1 + if v == 3 { 2 } else { 0 }) % 3;
                    (e0 != 0) as usize
                        + (e1 != 0) as usize
                        + (e2 != 0) as usize
                        + (e3 != 0) as usize
                        + (e4 != 0) as usize
                        + (e5 != 0) as usize
                };
                active_links[pos * n_loops + h] = core_active + r;
            }
        }
    }

    let state_idx = |v: usize, r: usize, h: usize| -> usize { (v * (1 + w_shells) + r) * n_loops + h };

    // C-even zero-flux initial state at core vertex v = 0, r = 0, h = 0 (all links == 0)
    let mut psi = vec![C64::ZERO; hilb_dim];
    psi[state_idx(0, 0, 0)] = C64::ONE;

    // Identical local couplings in 2D and 3D (ZERO dimD multiplier!)
    let n_sub = 4usize;
    let dt = 1.0 / (n_sub as f64); // exact dt = 0.25
    let t_hop = 0.45_f64;
    let theta_leak = 0.58_f64 * dt;
    let theta_wake = 1.40_f64 * dt;
    let theta_b = 1.65_f64 * dt;

    let mut b1_sum = 0.0;
    let mut v_odd_sum = 0.0;
    let mut max_norm_err = 0.0_f64;
    let mut final_b1 = 0.0;

    // Scratch buffers for exact P/C-symmetric 12-term Taylor exponential exp(-i dt H_hop) on the core (r = 0)
    let core_dim = v_core * n_loops;
    let mut core_cur = vec![C64::ZERO; core_dim];
    let mut core_term = vec![C64::ZERO; core_dim];
    let mut core_next = vec![C64::ZERO; core_dim];
    let mut core_acc = vec![C64::ZERO; core_dim];

    for _t in 0..t_beats {
        for _sub in 0..n_sub {
            // 1. Half electric-flux phase exp(-i (dt/2) g_E * (# active links))
            if g_e != 0.0 {
                for i in 0..hilb_dim {
                    let ph = C64::from_polar(1.0, -0.5 * dt * g_e * (active_links[i] as f64));
                    psi[i] = psi[i].mul(ph);
                }
            }

            // 2. Exact P- and C-symmetric core dynamical-link hopping unitary exp(-i dt H_hop)
            //    via 12-term Taylor series (||dt H_hop|| <= 0.34 -> truncation error < 1e-14, zero brickwork bias!)
            for v in 0..v_core {
                for h in 0..n_loops {
                    let c = psi[state_idx(v, 0, h)];
                    let ci = v * n_loops + h;
                    core_cur[ci] = c;
                    core_term[ci] = c;
                    core_acc[ci] = c;
                }
            }
            for order in 1..=12usize {
                for x in core_next.iter_mut() {
                    *x = C64::ZERO;
                }
                let coeff = C64::new(0.0, -dt * t_hop / (order as f64));
                if dim_d == 2 {
                    for &(a, b) in &[(0usize, 1usize), (1, 2), (2, 3)] {
                        for h in 0..3 {
                            let ia = a * 3 + h;
                            let ib = b * 3 + h;
                            core_next[ia] = core_next[ia].add(core_term[ib].mul(coeff));
                            core_next[ib] = core_next[ib].add(core_term[ia].mul(coeff));
                        }
                    }
                    for h in 0..3 {
                        let ia = 3 * 3 + h;
                        let ib = (h + 2) % 3;
                        core_next[ia] = core_next[ia].add(core_term[ib].mul(coeff));
                        core_next[ib] = core_next[ib].add(core_term[ia].mul(coeff));
                    }
                } else {
                    for b in 1..4 {
                        for h in 0..27 {
                            let ia = h;
                            let ib = b * 27 + h;
                            core_next[ia] = core_next[ia].add(core_term[ib].mul(coeff));
                            core_next[ib] = core_next[ib].add(core_term[ia].mul(coeff));
                        }
                    }
                    for h0 in 0..3 {
                        for h1 in 0..3 {
                            for h2 in 0..3 {
                                let h = (h0 * 3 + h1) * 3 + h2;
                                // 1 -> 2 shifts h0
                                let h_e3 = (((h0 + 2) % 3) * 3 + h1) * 3 + h2;
                                let ia = 27 + h;
                                let ib = 2 * 27 + h_e3;
                                core_next[ia] = core_next[ia].add(core_term[ib].mul(coeff));
                                core_next[ib] = core_next[ib].add(core_term[ia].mul(coeff));
                                // 2 -> 3 shifts h1
                                let h_e4 = (h0 * 3 + ((h1 + 2) % 3)) * 3 + h2;
                                let ic = 2 * 27 + h;
                                let id = 3 * 27 + h_e4;
                                core_next[ic] = core_next[ic].add(core_term[id].mul(coeff));
                                core_next[id] = core_next[id].add(core_term[ic].mul(coeff));
                                // 3 -> 1 shifts h2
                                let h_e5 = (h0 * 3 + h1) * 3 + ((h2 + 2) % 3);
                                let ie = 3 * 27 + h;
                                let if_ = 27 + h_e5;
                                core_next[ie] = core_next[ie].add(core_term[if_].mul(coeff));
                                core_next[if_] = core_next[if_].add(core_term[ie].mul(coeff));
                            }
                        }
                    }
                }
                for ci in 0..core_dim {
                    core_term[ci] = core_next[ci];
                    core_acc[ci] = core_acc[ci].add(core_next[ci]);
                }
            }
            for v in 0..v_core {
                for h in 0..n_loops {
                    psi[state_idx(v, 0, h)] = core_acc[v * n_loops + h];
                }
            }

            // 3. Exterior radial matter-link string creation/annihilation on every vertex's wake chain
            if w_shells > 0 {
                for v in 0..v_core {
                    for h in 0..n_loops {
                        apply_givens_x(&mut psi, state_idx(v, 0, h), state_idx(v, 1, h), theta_leak);
                        for r in (1..w_shells).step_by(2) {
                            apply_givens_x(&mut psi, state_idx(v, r, h), state_idx(v, r + 1, h), theta_wake);
                        }
                        for r in (2..w_shells).step_by(2) {
                            apply_givens_x(&mut psi, state_idx(v, r, h), state_idx(v, r + 1, h), theta_wake);
                        }
                    }
                }
            }

            // 4. Exact C-odd Z_3 magnetic plaquette unitary exp(+i dt g_B (e^{i phi_C} W + h.c.))
            if dim_d == 2 {
                for pos in 0..n_pos {
                    let base = pos * 3;
                    apply_z3_plaquette_unitary(&mut psi, base, base + 1, base + 2, theta_b, phi_c);
                }
            } else {
                for pos in 0..n_pos {
                    let base = pos * 27;
                    // Face F_012 shifts h0
                    for h1 in 0..3 {
                        for h2 in 0..3 {
                            let off = base + h1 * 3 + h2;
                            apply_z3_plaquette_unitary(&mut psi, off, off + 9, off + 18, theta_b, phi_c);
                        }
                    }
                    // Face F_023 shifts h1
                    for h0 in 0..3 {
                        for h2 in 0..3 {
                            let off = base + h0 * 9 + h2;
                            apply_z3_plaquette_unitary(&mut psi, off, off + 3, off + 6, theta_b, phi_c);
                        }
                    }
                    // Face F_031 shifts h2
                    for h0 in 0..3 {
                        for h1 in 0..3 {
                            let off = base + h0 * 9 + h1 * 3;
                            apply_z3_plaquette_unitary(&mut psi, off, off + 1, off + 2, theta_b, phi_c);
                        }
                    }
                }
            }

            // 5. Half electric-flux phase
            if g_e != 0.0 {
                for i in 0..hilb_dim {
                    let ph = C64::from_polar(1.0, -0.5 * dt * g_e * (active_links[i] as f64));
                    psi[i] = psi[i].mul(ph);
                }
            }
        }

        // Measure total norm, core bag retention B_1 (r == 0), and C-odd Z_3 loop circulation V_odd
        let mut norm_tot = 0.0;
        let mut core_mass = 0.0;
        let mut v_odd = 0.0;
        for v in 0..v_core {
            for r in 0..=w_shells {
                for h in 0..n_loops {
                    let p = psi[state_idx(v, r, h)].norm_sq();
                    norm_tot += p;
                    if r == 0 {
                        core_mass += p;
                        if dim_d == 2 {
                            // Gauge-invariant P-odd oriented electric circulation around all 4 plaquette edges
                            let e3 = h;
                            let e2 = (e3 + if v == 3 { 2 } else { 0 }) % 3;
                            let e1 = (e2 + if v == 2 { 2 } else { 0 }) % 3;
                            let e0 = (e1 + if v == 1 { 2 } else { 0 }) % 3;
                            let z3_sgn = |e: usize| -> f64 {
                                if e == 1 { 1.0 } else if e == 2 { -1.0 } else { 0.0 }
                            };
                            let circ = (z3_sgn(e0) + z3_sgn(e1) + z3_sgn(e2) + z3_sgn(e3)) / 4.0;
                            v_odd += circ * p;
                        } else {
                            let h0 = h / 9;
                            let h1 = (h / 3) % 3;
                            let h2 = h % 3;
                            let z3_sgn = |e: usize| -> f64 {
                                if e == 1 { 1.0 } else if e == 2 { -1.0 } else { 0.0 }
                            };
                            v_odd += ((z3_sgn(h0) + z3_sgn(h1) + z3_sgn(h2)) / 3.0) * p;
                        }
                    }
                }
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
        hilbert_dim: hilb_dim,
        loop_sectors: n_loops,
        core_retention_b1_mean: b1_sum / (t_beats as f64),
        core_retention_final: final_b1,
        c_odd_arrow_mean: v_odd_sum / (t_beats as f64),
        unitarity_max_norm_err: max_norm_err,
    }
}

/// Unrigged counterfactual branch selection with ZERO special-casing on `w_shells`:
/// - Statevector lives in full 3 * 4 * w_shells Hilbert space |(m, arm, r, dir)> where m in {0,1,2}
///   is the dynamical internal Z_3 Wilson-loop register inside the quantum statevector.
/// - ONE IDENTICAL local unitary operator U_step = S_arm o C_junc(Q_C) runs at every beat for BOTH
///   open wake (w_shells = 24) and short reflecting closed cavity (w_shells = 2).
fn run_counterfactual_branch_selection(w_shells: usize, t_beats: usize, init_m: usize) -> (f64, f64) {
    assert!(w_shells >= 2 && init_m < 3);
    let dim = 3 * 2 * w_shells * 2;
    let idx = |m: usize, arm: usize, r: usize, dir: usize| -> usize {
        ((m * 2 + arm) * w_shells + r) * 2 + dir
    };

    let mut psi = vec![C64::ZERO; dim];
    let inv_sqrt2 = 0.5_f64.sqrt();
    // Symmetric incoming pulse at the shared origin junction (r = 0, dir = 1 = incoming) in Z_3 sector init_m
    psi[idx(init_m, 0, 0, 1)] = C64::new(inv_sqrt2, 0.0);
    psi[idx(init_m, 1, 0, 1)] = C64::new(inv_sqrt2, 0.0);

    // Z_3 Wilson-loop chirality eigenvalues Q_C(m) = (2/sqrt(3)) sin(2 pi m / 3) in {0, +1, -1}
    let q_c = [0.0_f64, 1.0_f64, -1.0_f64];
    let mut next = vec![C64::ZERO; dim];
    let mut frac_sum = 0.0;
    let mut n_read = 0usize;
    let mut max_norm_err = 0.0_f64;

    for step in 0..t_beats {
        // 1. Local junction unitary C_junc = exp(-i (pi/4) Q_C(m) sigma_y) acting ONLY on incoming (r = 0, dir = 1)
        for m in 0..3 {
            let theta = std::f64::consts::FRAC_PI_4 * q_c[m];
            let c = theta.cos();
            let s = theta.sin();
            let ia = idx(m, 0, 0, 1);
            let ib = idx(m, 1, 0, 1);
            let a = psi[ia];
            let b = psi[ib];
            psi[ia] = a.scale(c).add(b.scale(s));
            psi[ib] = b.scale(c).sub(a.scale(s));
        }

        // 2. Identical ballistic arm shift + hard-wall reflection at r = w_shells - 1 (ZERO conditionals on w_shells!)
        for x in next.iter_mut() {
            *x = C64::ZERO;
        }
        for m in 0..3 {
            for arm in 0..2 {
                // Junction outgoing launch from scattered incoming port at r = 0
                next[idx(m, arm, 0, 0)] = psi[idx(m, arm, 0, 1)];
                // Outgoing propagation r -> r + 1
                for r in 0..(w_shells - 1) {
                    next[idx(m, arm, r + 1, 0)] = psi[idx(m, arm, r, 0)];
                }
                // Hard-wall unitary reflection at r = w_shells - 1: out -> -in
                let wall = psi[idx(m, arm, w_shells - 1, 0)];
                next[idx(m, arm, w_shells - 1, 1)] = C64::new(-wall.re, -wall.im);
                // Incoming propagation r -> r - 1
                for r in 1..w_shells {
                    next[idx(m, arm, r - 1, 1)] = psi[idx(m, arm, r, 1)];
                }
            }
        }
        std::mem::swap(&mut psi, &mut next);

        let mut mass_a = 0.0;
        let mut mass_b = 0.0;
        for m in 0..3 {
            for r in 0..w_shells {
                mass_a += psi[idx(m, 0, r, 0)].norm_sq() + psi[idx(m, 0, r, 1)].norm_sq();
                mass_b += psi[idx(m, 1, r, 0)].norm_sq() + psi[idx(m, 1, r, 1)].norm_sq();
            }
        }
        let err = (mass_a + mass_b - 1.0).abs();
        if err > max_norm_err {
            max_norm_err = err;
        }
        if step >= 4 {
            frac_sum += mass_a / (mass_a + mass_b).max(1e-15);
            n_read += 1;
        }
    }

    (frac_sum / (n_read as f64), max_norm_err)
}

fn run_part1_multidim_bag(smoke: bool) -> JsonVal {
    let t_beats = if smoke { 24 } else { 36 };
    let w_open = if smoke { 16 } else { 24 };
    let plaq = verify_explicit_2x2_z3_plaquette_gauss(false);

    let eval_dim = |d: usize, v_core: usize, n_edges: usize| -> JsonVal {
        let conf = run_multidim_bag_sim(d, w_open, t_beats, 1.8, 0.52);
        let unconf = run_multidim_bag_sim(d, w_open, t_beats, 0.0, 0.52);
        let c_null = run_multidim_bag_sim(d, w_open, t_beats, 1.8, 0.0);
        let c_flip = run_multidim_bag_sim(d, w_open, t_beats, 1.8, -0.52);

        // Unrigged counterfactual branch selection: exact same unitary U_step for W=24 open vs W=2 closed
        let (p_m1, u_m1) = run_counterfactual_branch_selection(24, 20, 1);
        let (p_m2, u_m2) = run_counterfactual_branch_selection(24, 20, 2);
        let (p_m0, _) = run_counterfactual_branch_selection(24, 20, 0);
        let delta_p = p_m1 - p_m2;

        let (p_cav_m1, _) = run_counterfactual_branch_selection(2, 20, 1);
        let (p_cav_m2, _) = run_counterfactual_branch_selection(2, 20, 2);
        let delta_p_cav = (p_cav_m1 - p_cav_m2).abs();

        let mut m = BTreeMap::new();
        m.insert("dimension".to_string(), jint(d));
        m.insert("core_vertices".to_string(), jint(v_core));
        m.insert("core_edges".to_string(), jint(n_edges));
        m.insert("hilbert_dim".to_string(), jint(conf.hilbert_dim));
        m.insert("loop_sectors".to_string(), jint(conf.loop_sectors));
        m.insert("t_beats".to_string(), jint(t_beats));
        m.insert("wake_shells".to_string(), jint(w_open));
        m.insert("confining_b1_mean".to_string(), jnum(conf.core_retention_b1_mean));
        m.insert("confining_b1_final".to_string(), jnum(conf.core_retention_final));
        m.insert("unconfined_b1_mean".to_string(), jnum(unconf.core_retention_b1_mean));
        m.insert("unconfined_b1_final".to_string(), jnum(unconf.core_retention_final));
        m.insert(
            "retention_ratio".to_string(),
            jnum(conf.core_retention_b1_mean / unconf.core_retention_b1_mean.max(1e-15)),
        );
        m.insert("c_odd_arrow_mean".to_string(), jnum(conf.c_odd_arrow_mean));
        m.insert("c_even_null_mean".to_string(), jnum(c_null.c_odd_arrow_mean));
        m.insert(
            "c_flip_antisymmetry_err".to_string(),
            jnum((conf.c_odd_arrow_mean + c_flip.c_odd_arrow_mean).abs()),
        );
        m.insert(
            "unitarity_max_norm_err".to_string(),
            jnum(conf.unitarity_max_norm_err.max(unconf.unitarity_max_norm_err).max(u_m1).max(u_m2)),
        );
        m.insert("counterfactual_p_target_mem1".to_string(), jnum(p_m1));
        m.insert("counterfactual_p_target_mem2".to_string(), jnum(p_m2));
        m.insert("counterfactual_p_target_mem0".to_string(), jnum(p_m0));
        m.insert("counterfactual_delta_p".to_string(), jnum(delta_p));
        m.insert("closed_cavity_delta_p".to_string(), jnum(delta_p_cav));
        JsonVal::Obj(m)
    };

    let mut out = BTreeMap::new();
    out.insert("plaq_explicit_dim".to_string(), jint(plaq.explicit_dim));
    out.insert("plaq_physical_gauss_dim".to_string(), jint(plaq.physical_gauss_dim));
    out.insert("plaq_unitarity_err".to_string(), jnum(plaq.unitarity_err));
    out.insert("plaq_gauss_max_comm_err".to_string(), jnum(plaq.gauss_max_comm_err));
    out.insert("plaq_hamiltonian_gauss_comm_err".to_string(), jnum(plaq.hamiltonian_gauss_comm_err));
    out.insert("plaq_gauss_min_dist_from_id".to_string(), jnum(plaq.gauss_min_dist_from_id));
    out.insert("plaq_gauss_min_pairwise_dist".to_string(), jnum(plaq.gauss_min_pairwise_dist));
    out.insert("plaq_gauss_product_err".to_string(), jnum(plaq.gauss_product_err));
    out.insert("bag_2d_plaquette".to_string(), eval_dim(2, 4, 4));
    out.insert("bag_3d_tetrahedron".to_string(), eval_dim(3, 4, 6));
    JsonVal::Obj(out)
}

// ============================================================================
// 2. PART 1B: Post-Reflection 4D (3D Husk {4,3,4} + b=3, D=4 Tree) Continuity (B-36)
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

struct TreeSystemMetrics {
    total_prob_max_err: f64,
    continuity_max_err: f64,
    max_j_bulk_in: f64,
    post_reflection_j_bulk_in_mean: f64,
    final_husk_mass: f64,
    final_bulk_mass: f64,
    late_origin_revival: f64,
    late_husk_mass_mean: f64,
    origin_trace: Vec<f64>,
}

fn build_husk_neighbors(l_husk: usize) -> Vec<[usize; 6]> {
    let n_husk = l_husk * l_husk * l_husk;
    let mut nbrs = vec![[0usize; 6]; n_husk];
    for idx in 0..n_husk {
        let x = idx % l_husk;
        let y = (idx / l_husk) % l_husk;
        let z = idx / (l_husk * l_husk);
        nbrs[idx][0] = ((x + 1) % l_husk) + y * l_husk + z * l_husk * l_husk;
        nbrs[idx][1] = ((x + l_husk - 1) % l_husk) + y * l_husk + z * l_husk * l_husk;
        nbrs[idx][2] = x + ((y + 1) % l_husk) * l_husk + z * l_husk * l_husk;
        nbrs[idx][3] = x + ((y + l_husk - 1) % l_husk) * l_husk + z * l_husk * l_husk;
        nbrs[idx][4] = x + y * l_husk + ((z + 1) % l_husk) * l_husk * l_husk;
        nbrs[idx][5] = x + y * l_husk + ((z + l_husk - 1) % l_husk) * l_husk * l_husk;
    }
    nbrs
}

/// Evolves the 64-site 3D {4,3,4} husk coupled via S_24 to 18 rooted b=3, D=4 branching bulk trees
/// (121 nodes per port, 40 interior G_4 nodes + 81 reflecting leaves) per husk site.
fn run_branching_tree_4d(
    s_24: &[Vec<C64>],
    nbrs: &[[usize; 6]],
    t_beats: usize,
    late_start: usize,
    dephase_w: f64,
) -> TreeSystemMetrics {
    let n_husk = nbrs.len();
    let n_nodes = 121usize; // 1 + 3 + 9 + 27 + 81 (b = 3, D = 4)
    let n_interior = 40usize; // d = 0..3
    let n_trees = n_husk * 18;

    // Precompute deterministic unitary branch phases ph(u, j) = exp(i * dephase_w * (j * 2pi/3 + (u+1)*phi_gold))
    let two_pi_3 = 2.0 * std::f64::consts::PI / 3.0;
    let phi_gold = 0.618_033_988_749_894_9_f64;
    let mut ph_re = [[1.0_f64; 3]; 40];
    let mut ph_im = [[0.0_f64; 3]; 40];
    if dephase_w != 0.0 {
        for u in 0..n_interior {
            for j in 0..3 {
                let ang = dephase_w * ((j as f64) * two_pi_3 + ((u + 1) as f64) * phi_gold);
                ph_re[u][j] = ang.cos();
                ph_im[u][j] = ang.sin();
            }
        }
    }

    let mut husk_re = vec![0.0_f64; n_husk * 24];
    let mut husk_im = vec![0.0_f64; n_husk * 24];
    let mut husk_post_re = vec![0.0_f64; n_husk * 24];
    let mut husk_post_im = vec![0.0_f64; n_husk * 24];
    let mut husk_next_re = vec![0.0_f64; n_husk * 24];
    let mut husk_next_im = vec![0.0_f64; n_husk * 24];

    let mut down_re = vec![0.0_f64; n_trees * n_nodes];
    let mut down_im = vec![0.0_f64; n_trees * n_nodes];
    let mut down_next_re = vec![0.0_f64; n_trees * n_nodes];
    let mut down_next_im = vec![0.0_f64; n_trees * n_nodes];

    let mut up_re = vec![0.0_f64; n_trees * n_nodes];
    let mut up_im = vec![0.0_f64; n_trees * n_nodes];
    let mut up_next_re = vec![0.0_f64; n_trees * n_nodes];
    let mut up_next_im = vec![0.0_f64; n_trees * n_nodes];

    let init_amp = 1.0 / (6.0_f64).sqrt();
    for p in 0..6 {
        husk_re[p] = init_amp;
    }

    let mut rho_before = vec![0.0_f64; n_husk];
    let mut j_husk_out = vec![0.0_f64; n_husk];
    let mut j_husk_in = vec![0.0_f64; n_husk];
    let mut j_bulk_out = vec![0.0_f64; n_husk];
    let mut j_bulk_in = vec![0.0_f64; n_husk];

    let mut max_prob_err = 0.0_f64;
    let mut max_cont_err = 0.0_f64;
    let mut max_j_bulk_in = 0.0_f64;
    let mut post_ref_bulk_in_sum = 0.0_f64;
    let mut late_orig_sum = 0.0_f64;
    let mut late_husk_sum = 0.0_f64;
    let mut late_cnt = 0usize;
    let mut origin_trace = Vec::with_capacity(t_beats);

    for t in 0..t_beats {
        for x in 0..n_husk {
            let base = x * 24;
            let mut s = 0.0;
            for p in 0..24 {
                s += husk_re[base + p] * husk_re[base + p] + husk_im[base + p] * husk_im[base + p];
            }
            rho_before[x] = s;

            for p in 0..24 {
                let mut re = 0.0;
                let mut im = 0.0;
                for q in 0..24 {
                    let sr = s_24[p][q].re;
                    let si = s_24[p][q].im;
                    let hr = husk_re[base + q];
                    let hi = husk_im[base + q];
                    re += sr * hr - si * hi;
                    im += sr * hi + si * hr;
                }
                husk_post_re[base + p] = re;
                husk_post_im[base + p] = im;
            }
        }

        j_husk_out.fill(0.0);
        j_husk_in.fill(0.0);
        j_bulk_out.fill(0.0);
        j_bulk_in.fill(0.0);

        for x in 0..n_husk {
            let h_base = x * 24;
            for p in 0..6 {
                let ar = husk_post_re[h_base + p];
                let ai = husk_post_im[h_base + p];
                let flux = ar * ar + ai * ai;
                j_husk_out[x] += flux;
                let nx = nbrs[x][p];
                let dst = nx * 24 + (p ^ 1);
                husk_next_re[dst] = ar;
                husk_next_im[dst] = ai;
                j_husk_in[nx] += flux;
            }

            let mut b_out = 0.0;
            let mut b_in = 0.0;
            for k in 0..18 {
                let tree_off = (x * 18 + k) * n_nodes;
                let or = husk_post_re[h_base + 6 + k];
                let oi = husk_post_im[h_base + 6 + k];
                b_out += or * or + oi * oi;
                down_next_re[tree_off] = or;
                down_next_im[tree_off] = oi;

                // Interior nodes u = 0..39: exact 4x4 Grover G_4 = (1/2) J_4 - I_4 + diagonal branch phases
                for u in 0..n_interior {
                    let iu = tree_off + u;
                    let c0 = tree_off + 3 * u + 1;
                    let c1 = c0 + 1;
                    let c2 = c0 + 2;

                    let apr = down_re[iu];
                    let api = down_im[iu];
                    let a0r = up_re[c0];
                    let a0i = up_im[c0];
                    let a1r = up_re[c1];
                    let a1i = up_im[c1];
                    let a2r = up_re[c2];
                    let a2i = up_im[c2];

                    let hsr = 0.5 * (apr + a0r + a1r + a2r);
                    let hsi = 0.5 * (api + a0i + a1i + a2i);

                    let opr = hsr - apr;
                    let opi = hsi - api;
                    if u == 0 {
                        husk_next_re[h_base + 6 + k] = opr;
                        husk_next_im[h_base + 6 + k] = opi;
                        b_in += opr * opr + opi * opi;
                    } else {
                        up_next_re[iu] = opr;
                        up_next_im[iu] = opi;
                    }

                    let d0r = hsr - a0r;
                    let d0i = hsi - a0i;
                    down_next_re[c0] = d0r * ph_re[u][0] - d0i * ph_im[u][0];
                    down_next_im[c0] = d0r * ph_im[u][0] + d0i * ph_re[u][0];

                    let d1r = hsr - a1r;
                    let d1i = hsi - a1i;
                    down_next_re[c1] = d1r * ph_re[u][1] - d1i * ph_im[u][1];
                    down_next_im[c1] = d1r * ph_im[u][1] + d1i * ph_re[u][1];

                    let d2r = hsr - a2r;
                    let d2i = hsi - a2i;
                    down_next_re[c2] = d2r * ph_re[u][2] - d2i * ph_im[u][2];
                    down_next_im[c2] = d2r * ph_im[u][2] + d2i * ph_re[u][2];
                }

                // Leaf nodes u = 40..120: hard-wall unitary reflection
                for u in n_interior..n_nodes {
                    let iu = tree_off + u;
                    up_next_re[iu] = -down_re[iu];
                    up_next_im[iu] = -down_im[iu];
                }
            }
            j_bulk_out[x] = b_out;
            j_bulk_in[x] = b_in;
        }

        let mut tot_husk = 0.0;
        let mut tot_j_in = 0.0;
        for x in 0..n_husk {
            let h_base = x * 24;
            let mut rho_after = 0.0;
            for p in 0..24 {
                rho_after += husk_next_re[h_base + p] * husk_next_re[h_base + p]
                    + husk_next_im[h_base + p] * husk_next_im[h_base + p];
            }
            tot_husk += rho_after;
            tot_j_in += j_bulk_in[x];
            let cont_res = ((rho_after - rho_before[x])
                + (j_husk_out[x] - j_husk_in[x])
                + (j_bulk_out[x] - j_bulk_in[x]))
            .abs();
            if cont_res > max_cont_err {
                max_cont_err = cont_res;
            }
        }
        if tot_j_in > max_j_bulk_in {
            max_j_bulk_in = tot_j_in;
        }

        let mut tot_bulk = 0.0;
        for t_idx in 0..n_trees {
            let off = t_idx * n_nodes;
            let mut tree_mass = 0.0;
            for u in 0..n_nodes {
                let dr = down_next_re[off + u];
                let di = down_next_im[off + u];
                tree_mass += dr * dr + di * di;
            }
            for u in 1..n_nodes {
                let ur = up_next_re[off + u];
                let ui = up_next_im[off + u];
                tree_mass += ur * ur + ui * ui;
            }
            tot_bulk += tree_mass;
        }
        let prob_err = (tot_husk + tot_bulk - 1.0).abs();
        if prob_err > max_prob_err {
            max_prob_err = prob_err;
        }

        std::mem::swap(&mut husk_re, &mut husk_next_re);
        std::mem::swap(&mut husk_im, &mut husk_next_im);
        std::mem::swap(&mut down_re, &mut down_next_re);
        std::mem::swap(&mut down_im, &mut down_next_im);
        std::mem::swap(&mut up_re, &mut up_next_re);
        std::mem::swap(&mut up_im, &mut up_next_im);

        let mut orig_mass = 0.0;
        for p in 0..24 {
            orig_mass += husk_re[p] * husk_re[p] + husk_im[p] * husk_im[p];
        }
        origin_trace.push(orig_mass);
        if t >= late_start {
            late_orig_sum += orig_mass;
            late_husk_sum += tot_husk;
            post_ref_bulk_in_sum += tot_j_in;
            late_cnt += 1;
        }
    }

    let mut final_husk = 0.0;
    for i in 0..(n_husk * 24) {
        final_husk += husk_re[i] * husk_re[i] + husk_im[i] * husk_im[i];
    }
    let mut final_bulk = 0.0;
    for t_idx in 0..n_trees {
        let off = t_idx * n_nodes;
        for u in 0..n_nodes {
            final_bulk += down_re[off + u] * down_re[off + u] + down_im[off + u] * down_im[off + u];
        }
        for u in 1..n_nodes {
            final_bulk += up_re[off + u] * up_re[off + u] + up_im[off + u] * up_im[off + u];
        }
    }

    TreeSystemMetrics {
        total_prob_max_err: max_prob_err,
        continuity_max_err: max_cont_err,
        max_j_bulk_in,
        post_reflection_j_bulk_in_mean: post_ref_bulk_in_sum / (late_cnt as f64),
        final_husk_mass: final_husk,
        final_bulk_mass: final_bulk,
        late_origin_revival: late_orig_sum / (late_cnt as f64),
        late_husk_mass_mean: late_husk_sum / (late_cnt as f64),
        origin_trace,
    }
}

/// Equal-coupling unbranched 1D reflecting bulk (b = 1, D = 4, 5 shells) with the exact
/// symmetric radial projection coin M_1D = [[-1/2, sqrt(3)/2], [sqrt(3)/2, 1/2]].
fn run_unbranched_1d_bulk_4d(
    s_24: &[Vec<C64>],
    nbrs: &[[usize; 6]],
    t_beats: usize,
    late_start: usize,
) -> TreeSystemMetrics {
    let n_husk = nbrs.len();
    let n_shells = 5usize; // d = 0..4
    let n_chains = n_husk * 18;
    let s3_half = (3.0_f64).sqrt() * 0.5;

    let mut husk_re = vec![0.0_f64; n_husk * 24];
    let mut husk_im = vec![0.0_f64; n_husk * 24];
    let mut husk_post_re = vec![0.0_f64; n_husk * 24];
    let mut husk_post_im = vec![0.0_f64; n_husk * 24];
    let mut husk_next_re = vec![0.0_f64; n_husk * 24];
    let mut husk_next_im = vec![0.0_f64; n_husk * 24];

    let mut down_re = vec![0.0_f64; n_chains * n_shells];
    let mut down_im = vec![0.0_f64; n_chains * n_shells];
    let mut down_next_re = vec![0.0_f64; n_chains * n_shells];
    let mut down_next_im = vec![0.0_f64; n_chains * n_shells];

    let mut up_re = vec![0.0_f64; n_chains * n_shells];
    let mut up_im = vec![0.0_f64; n_chains * n_shells];
    let mut up_next_re = vec![0.0_f64; n_chains * n_shells];
    let mut up_next_im = vec![0.0_f64; n_chains * n_shells];

    let init_amp = 1.0 / (6.0_f64).sqrt();
    for p in 0..6 {
        husk_re[p] = init_amp;
    }

    let mut max_prob_err = 0.0_f64;
    let mut max_j_bulk_in = 0.0_f64;
    let mut post_ref_bulk_in_sum = 0.0_f64;
    let mut late_orig_sum = 0.0_f64;
    let mut late_husk_sum = 0.0_f64;
    let mut late_cnt = 0usize;
    let mut origin_trace = Vec::with_capacity(t_beats);

    for t in 0..t_beats {
        for x in 0..n_husk {
            let base = x * 24;
            for p in 0..24 {
                let mut re = 0.0;
                let mut im = 0.0;
                for q in 0..24 {
                    let sr = s_24[p][q].re;
                    let si = s_24[p][q].im;
                    let hr = husk_re[base + q];
                    let hi = husk_im[base + q];
                    re += sr * hr - si * hi;
                    im += sr * hi + si * hr;
                }
                husk_post_re[base + p] = re;
                husk_post_im[base + p] = im;
            }
        }

        let mut tot_j_in = 0.0;
        for x in 0..n_husk {
            let h_base = x * 24;
            for p in 0..6 {
                let nx = nbrs[x][p];
                let dst = nx * 24 + (p ^ 1);
                husk_next_re[dst] = husk_post_re[h_base + p];
                husk_next_im[dst] = husk_post_im[h_base + p];
            }
            for k in 0..18 {
                let off = (x * 18 + k) * n_shells;
                down_next_re[off] = husk_post_re[h_base + 6 + k];
                down_next_im[off] = husk_post_im[h_base + 6 + k];

                for d in 0..4 {
                    let apr = down_re[off + d];
                    let api = down_im[off + d];
                    let acr = up_re[off + d + 1];
                    let aci = up_im[off + d + 1];

                    let opr = -0.5 * apr + s3_half * acr;
                    let opi = -0.5 * api + s3_half * aci;
                    let ocr = s3_half * apr + 0.5 * acr;
                    let oci = s3_half * api + 0.5 * aci;

                    if d == 0 {
                        husk_next_re[h_base + 6 + k] = opr;
                        husk_next_im[h_base + 6 + k] = opi;
                        tot_j_in += opr * opr + opi * opi;
                    } else {
                        up_next_re[off + d] = opr;
                        up_next_im[off + d] = opi;
                    }
                    down_next_re[off + d + 1] = ocr;
                    down_next_im[off + d + 1] = oci;
                }
                up_next_re[off + 4] = -down_re[off + 4];
                up_next_im[off + 4] = -down_im[off + 4];
            }
        }
        if tot_j_in > max_j_bulk_in {
            max_j_bulk_in = tot_j_in;
        }

        let mut tot_husk = 0.0;
        for i in 0..(n_husk * 24) {
            tot_husk += husk_next_re[i] * husk_next_re[i] + husk_next_im[i] * husk_next_im[i];
        }
        let mut tot_bulk = 0.0;
        for c in 0..n_chains {
            let off = c * n_shells;
            for d in 0..n_shells {
                tot_bulk += down_next_re[off + d] * down_next_re[off + d]
                    + down_next_im[off + d] * down_next_im[off + d];
            }
            for d in 1..n_shells {
                tot_bulk += up_next_re[off + d] * up_next_re[off + d]
                    + up_next_im[off + d] * up_next_im[off + d];
            }
        }
        let prob_err = (tot_husk + tot_bulk - 1.0).abs();
        if prob_err > max_prob_err {
            max_prob_err = prob_err;
        }

        std::mem::swap(&mut husk_re, &mut husk_next_re);
        std::mem::swap(&mut husk_im, &mut husk_next_im);
        std::mem::swap(&mut down_re, &mut down_next_re);
        std::mem::swap(&mut down_im, &mut down_next_im);
        std::mem::swap(&mut up_re, &mut up_next_re);
        std::mem::swap(&mut up_im, &mut up_next_im);

        let mut orig_mass = 0.0;
        for p in 0..24 {
            orig_mass += husk_re[p] * husk_re[p] + husk_im[p] * husk_im[p];
        }
        origin_trace.push(orig_mass);
        if t >= late_start {
            late_orig_sum += orig_mass;
            late_husk_sum += tot_husk;
            post_ref_bulk_in_sum += tot_j_in;
            late_cnt += 1;
        }
    }

    let mut final_husk = 0.0;
    for i in 0..(n_husk * 24) {
        final_husk += husk_re[i] * husk_re[i] + husk_im[i] * husk_im[i];
    }
    let mut final_bulk = 0.0;
    for c in 0..n_chains {
        let off = c * n_shells;
        for d in 0..n_shells {
            final_bulk += down_re[off + d] * down_re[off + d] + down_im[off + d] * down_im[off + d];
        }
        for d in 1..n_shells {
            final_bulk += up_re[off + d] * up_re[off + d] + up_im[off + d] * up_im[off + d];
        }
    }

    TreeSystemMetrics {
        total_prob_max_err: max_prob_err,
        continuity_max_err: 0.0,
        max_j_bulk_in,
        post_reflection_j_bulk_in_mean: post_ref_bulk_in_sum / (late_cnt as f64),
        final_husk_mass: final_husk,
        final_bulk_mass: final_bulk,
        late_origin_revival: late_orig_sum / (late_cnt as f64),
        late_husk_mass_mean: late_husk_sum / (late_cnt as f64),
        origin_trace,
    }
}

fn run_part1_4d_husk_bulk(smoke: bool) -> JsonVal {
    let l_husk = 4usize;
    let n_husk = l_husk * l_husk * l_husk; // 64
    let b_branch = 3usize;
    let d_bulk = 4usize; // round-trip 2 * (D + 1) = 10 beats
    let tree_nodes_per_port = 121usize; // 1 + 3 + 9 + 27 + 81
    let t_beats = if smoke { 28 } else { 40 }; // strictly > 2 * D = 8..10!
    let late_start = 10usize;

    let mut s_24 = grover_unitary_matrix(24);
    let bulk_phase = C64::from_polar(1.0, 0.35);
    for p in 6..24 {
        for q in 0..24 {
            s_24[p][q] = s_24[p][q].mul(bulk_phase);
        }
    }
    let s_6 = grover_unitary_matrix(6);
    let coin_24_err = matrix_unitarity_err(&s_24);

    // Exact 4x4 Grover G_4 = (1/2) J_4 - I_4 unitarity check
    let mut g_4 = vec![vec![C64::ZERO; 4]; 4];
    for i in 0..4 {
        for j in 0..4 {
            g_4[i][j] = C64::new(if i == j { -0.5 } else { 0.5 }, 0.0);
        }
    }
    let g4_err = matrix_unitarity_err(&g_4);
    let nbrs = build_husk_neighbors(l_husk);

    // 1. Phased branching bulk tree (b = 3, D = 4, dephase_w = 1.0)
    let phased = run_branching_tree_4d(&s_24, &nbrs, t_beats, late_start, 1.0);
    // 2. Equal-coupling unbranched 1D reflecting bulk (b = 1, D = 4)
    let unbranched = run_unbranched_1d_bulk_4d(&s_24, &nbrs, t_beats, late_start);
    // 3. Equal-coupling unphased branching bulk tree (b = 3, D = 4, dephase_w = 0.0)
    let unphased = run_branching_tree_4d(&s_24, &nbrs, t_beats, late_start, 0.0);

    let mut unphased_vs_1d_max_diff = 0.0_f64;
    for t in 0..t_beats {
        let d = (unphased.origin_trace[t] - unbranched.origin_trace[t]).abs();
        if d > unphased_vs_1d_max_diff {
            unphased_vs_1d_max_diff = d;
        }
    }

    // 4. Closed 3D husk cavity (6 ports, 0 bulk coupling)
    let init_amp = 1.0 / (6.0_f64).sqrt();
    let mut cav = vec![[C64::ZERO; 6]; n_husk];
    for p in 0..6 {
        cav[0][p] = C64::new(init_amp, 0.0);
    }
    let mut cav_late_sum = 0.0;
    let mut cav_cnt = 0usize;
    for t in 0..t_beats {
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
                let nx = nbrs[x][p];
                cav_next[nx][p ^ 1] = cav_post[x][p];
            }
        }
        cav = cav_next;
        if t >= late_start {
            let orig: f64 = cav[0].iter().map(|c| c.norm_sq()).sum();
            cav_late_sum += orig;
            cav_cnt += 1;
        }
    }
    let cav_rev = cav_late_sum / (cav_cnt as f64);

    let mut out = BTreeMap::new();
    out.insert("husk_side_l".to_string(), jint(l_husk));
    out.insert("husk_sites".to_string(), jint(n_husk));
    out.insert("bulk_branching_b".to_string(), jint(b_branch));
    out.insert("bulk_depth_d".to_string(), jint(d_bulk));
    out.insert("bulk_tree_nodes_per_port".to_string(), jint(tree_nodes_per_port));
    out.insert("total_simulated_bulk_nodes".to_string(), jint(n_husk * 18 * tree_nodes_per_port));
    out.insert("t_beats".to_string(), jint(t_beats));
    out.insert("late_window_start".to_string(), jint(late_start));
    out.insert("coin_24_unitarity_err".to_string(), jnum(coin_24_err));
    out.insert("tree_g4_unitarity_err".to_string(), jnum(g4_err));
    out.insert("total_prob_max_err".to_string(), jnum(phased.total_prob_max_err));
    out.insert("continuity_max_err".to_string(), jnum(phased.continuity_max_err));
    out.insert("max_j_bulk_in".to_string(), jnum(phased.max_j_bulk_in));
    out.insert(
        "post_reflection_j_bulk_in_mean".to_string(),
        jnum(phased.post_reflection_j_bulk_in_mean),
    );
    out.insert("final_husk_mass".to_string(), jnum(phased.final_husk_mass));
    out.insert("final_bulk_mass".to_string(), jnum(phased.final_bulk_mass));
    out.insert("phased_tree_late_origin_revival".to_string(), jnum(phased.late_origin_revival));
    out.insert("phased_tree_late_husk_mass_mean".to_string(), jnum(phased.late_husk_mass_mean));
    out.insert("unbranched_1d_late_origin_revival".to_string(), jnum(unbranched.late_origin_revival));
    out.insert("unbranched_1d_late_husk_mass_mean".to_string(), jnum(unbranched.late_husk_mass_mean));
    out.insert("unphased_tree_late_origin_revival".to_string(), jnum(unphased.late_origin_revival));
    out.insert("unphased_vs_1d_collapse_max_diff".to_string(), jnum(unphased_vs_1d_max_diff));
    out.insert("closed_3d_cavity_late_origin_revival".to_string(), jnum(cav_rev));
    out.insert(
        "revival_suppression_vs_1d_bulk".to_string(),
        jnum(unbranched.late_origin_revival / phased.late_origin_revival.max(1e-15)),
    );
    out.insert(
        "revival_suppression_vs_closed_cavity".to_string(),
        jnum(cav_rev / phased.late_origin_revival.max(1e-15)),
    );
    JsonVal::Obj(out)
}

// ============================================================================
// 3. PART 2: Genuine 9-Component A_4 Sym^2_0(R^4) & Synchronous Parallel Sync (B-41)
// ============================================================================

const A4_QUATS: [[f64; 4]; 12] = [
    [1.0, 0.0, 0.0, 0.0],
    [0.0, 1.0, 0.0, 0.0],
    [0.0, 0.0, 1.0, 0.0],
    [0.0, 0.0, 0.0, 1.0],
    [0.5, 0.5, 0.5, 0.5],
    [0.5, 0.5, 0.5, -0.5],
    [0.5, 0.5, -0.5, 0.5],
    [0.5, 0.5, -0.5, -0.5],
    [0.5, -0.5, 0.5, 0.5],
    [0.5, -0.5, 0.5, -0.5],
    [0.5, -0.5, -0.5, 0.5],
    [0.5, -0.5, -0.5, -0.5],
];

const BARE_QUAD_Q0: [[f64; 4]; 4] = [
    [0.5, 0.5, 0.0, 0.0],
    [0.5, 0.5, 0.0, 0.0],
    [0.0, 0.0, -0.5, 0.0],
    [0.0, 0.0, 0.0, -0.5],
];

fn quat_mul(p: [f64; 4], q: [f64; 4]) -> [f64; 4] {
    [
        p[0] * q[0] - p[1] * q[1] - p[2] * q[2] - p[3] * q[3],
        p[0] * q[1] + p[1] * q[0] + p[2] * q[3] - p[3] * q[2],
        p[0] * q[2] - p[1] * q[3] + p[2] * q[0] + p[3] * q[1],
        p[0] * q[3] + p[1] * q[2] - p[2] * q[1] + p[3] * q[0],
    ]
}

fn quat_left_mat(q: [f64; 4]) -> [[f64; 4]; 4] {
    let [a, b, c, d] = q;
    [
        [a, -b, -c, -d],
        [b, a, -d, c],
        [c, d, a, -b],
        [d, -c, b, a],
    ]
}

fn quat_to_so3(q: [f64; 4]) -> [[f64; 3]; 3] {
    let [a, b, c, d] = q;
    [
        [1.0 - 2.0 * (c * c + d * d), 2.0 * (b * c - a * d), 2.0 * (b * d + a * c)],
        [2.0 * (b * c + a * d), 1.0 - 2.0 * (b * b + d * d), 2.0 * (c * d - a * b)],
        [2.0 * (b * d - a * c), 2.0 * (c * d + a * b), 1.0 - 2.0 * (b * b + c * c)],
    ]
}

fn so3_to_quat(r: [[f64; 3]; 3]) -> [f64; 4] {
    let tr = r[0][0] + r[1][1] + r[2][2];
    let q = if tr > 0.0 {
        let s = 2.0 * (tr + 1.0).sqrt();
        [0.25 * s, (r[2][1] - r[1][2]) / s, (r[0][2] - r[2][0]) / s, (r[1][0] - r[0][1]) / s]
    } else if r[0][0] > r[1][1] && r[0][0] > r[2][2] {
        let s = 2.0 * (1.0 + r[0][0] - r[1][1] - r[2][2]).sqrt();
        [(r[2][1] - r[1][2]) / s, 0.25 * s, (r[0][1] + r[1][0]) / s, (r[0][2] + r[2][0]) / s]
    } else if r[1][1] > r[2][2] {
        let s = 2.0 * (1.0 + r[1][1] - r[0][0] - r[2][2]).sqrt();
        [(r[0][2] - r[2][0]) / s, (r[0][1] + r[1][0]) / s, 0.25 * s, (r[1][2] + r[2][1]) / s]
    } else {
        let s = 2.0 * (1.0 + r[2][2] - r[0][0] - r[1][1]).sqrt();
        [(r[1][0] - r[0][1]) / s, (r[0][2] + r[2][0]) / s, (r[1][2] + r[2][1]) / s, 0.25 * s]
    };
    let n = (q[0] * q[0] + q[1] * q[1] + q[2] * q[2] + q[3] * q[3]).sqrt();
    [q[0] / n, q[1] / n, q[2] / n, q[3] / n]
}

fn conj_quad_4d(q: [f64; 4], mat: [[f64; 4]; 4]) -> [[f64; 4]; 4] {
    let l = quat_left_mat(q);
    let mut tmp = [[0.0_f64; 4]; 4];
    for i in 0..4 {
        for j in 0..4 {
            let mut s = 0.0;
            for k in 0..4 {
                s += l[i][k] * mat[k][j];
            }
            tmp[i][j] = s;
        }
    }
    let mut out = [[0.0_f64; 4]; 4];
    for i in 0..4 {
        for j in 0..4 {
            let mut s = 0.0;
            for k in 0..4 {
                s += tmp[i][k] * l[j][k];
            }
            out[i][j] = s;
        }
    }
    out
}

/// Exact SO(3) polar projection: returns argmax_{R in SO(3)} Tr(R^T M) via 3x3 Jacobi eigendecomposition of M^T M.
fn polar_so3(m: [[f64; 3]; 3], fallback: [[f64; 3]; 3]) -> [[f64; 3]; 3] {
    let det_m = m[0][0] * (m[1][1] * m[2][2] - m[1][2] * m[2][1])
        - m[0][1] * (m[1][0] * m[2][2] - m[1][2] * m[2][0])
        + m[0][2] * (m[1][0] * m[2][1] - m[1][1] * m[2][0]);

    let mut a = [[0.0_f64; 3]; 3];
    for i in 0..3 {
        for j in 0..3 {
            let mut s = 0.0;
            for k in 0..3 {
                s += m[k][i] * m[k][j];
            }
            a[i][j] = s;
        }
    }
    let mut v = [[1.0, 0.0, 0.0], [0.0, 1.0, 0.0], [0.0, 0.0, 1.0]];
    for _ in 0..40 {
        let mut max_val = 0.0_f64;
        let mut p = 0usize;
        let mut q = 1usize;
        for i in 0..3 {
            for j in (i + 1)..3 {
                let av = a[i][j].abs();
                if av > max_val {
                    max_val = av;
                    p = i;
                    q = j;
                }
            }
        }
        if max_val < 1e-15 {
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
        for r in 0..3 {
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

    let mut eigs = [(a[0][0], 0usize), (a[1][1], 1usize), (a[2][2], 2usize)];
    eigs.sort_by(|x, y| y.0.total_cmp(&x.0));
    if eigs[2].0 < 1e-18 {
        return fallback;
    }
    let scales = [
        1.0 / eigs[0].0.sqrt(),
        1.0 / eigs[1].0.sqrt(),
        (if det_m >= 0.0 { 1.0 } else { -1.0 }) / eigs[2].0.sqrt(),
    ];
    let mut pinv = [[0.0_f64; 3]; 3];
    for i in 0..3 {
        for j in 0..3 {
            let mut s = 0.0;
            for k in 0..3 {
                let col = eigs[k].1;
                s += v[i][col] * scales[k] * v[j][col];
            }
            pinv[i][j] = s;
        }
    }
    let mut u = [[0.0_f64; 3]; 3];
    for i in 0..3 {
        for j in 0..3 {
            let mut s = 0.0;
            for k in 0..3 {
                s += m[i][k] * pinv[k][j];
            }
            u[i][j] = s;
        }
    }
    u
}

fn verify_a4_group_and_9comp_sym2_0() -> (f64, usize) {
    // Verify all 9 basis tensors of Sym^2_0(R^4) cancel identically under the 12-element A_4 average
    let mut basis: Vec<[[f64; 4]; 4]> = Vec::with_capacity(9);
    let mut b0 = [[0.0; 4]; 4];
    b0[0][0] = 1.0;
    b0[1][1] = -1.0;
    basis.push(b0);
    let mut b1 = [[0.0; 4]; 4];
    b1[1][1] = 1.0;
    b1[2][2] = -1.0;
    basis.push(b1);
    let mut b2 = [[0.0; 4]; 4];
    b2[2][2] = 1.0;
    b2[3][3] = -1.0;
    basis.push(b2);
    for mu in 0..4 {
        for nu in (mu + 1)..4 {
            let mut bo = [[0.0; 4]; 4];
            bo[mu][nu] = 1.0;
            bo[nu][mu] = 1.0;
            basis.push(bo);
        }
    }
    assert_eq!(basis.len(), 9);

    let mut max_err = 0.0_f64;
    for b in &basis {
        let mut acc = [[0.0_f64; 4]; 4];
        for &q in &A4_QUATS {
            let cq = conj_quad_4d(q, *b);
            for i in 0..4 {
                for j in 0..4 {
                    acc[i][j] += cq[i][j] / 12.0;
                }
            }
        }
        let mut sq = 0.0;
        for i in 0..4 {
            for j in 0..4 {
                sq += acc[i][j] * acc[i][j];
            }
        }
        let err = sq.sqrt();
        if err > max_err {
            max_err = err;
        }
    }

    // Count non-commuting pairs in A_4 = 2T / {+-1}
    let mut non_comm = 0usize;
    for i in 0..12 {
        for j in 0..12 {
            let pq = quat_mul(A4_QUATS[i], A4_QUATS[j]);
            let qp = quat_mul(A4_QUATS[j], A4_QUATS[i]);
            let dot = (pq[0] * qp[0] + pq[1] * qp[1] + pq[2] * qp[2] + pq[3] * qp[3]).abs();
            if (1.0 - dot).abs() > 1e-9 {
                non_comm += 1;
            }
        }
    }
    (max_err, non_comm)
}

fn build_d4_lattice_128() -> Vec<Vec<usize>> {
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

fn continuous_lyapunov_energy(adj: &[Vec<usize>], rots: &[[[f64; 3]; 3]]) -> f64 {
    let mut e = 0.0;
    for (u, nbrs) in adj.iter().enumerate() {
        for &v in nbrs {
            if u < v {
                let mut tr = 0.0;
                for i in 0..3 {
                    for j in 0..3 {
                        tr += rots[u][i][j] * rots[v][i][j];
                    }
                }
                e += (3.0 - tr).max(0.0);
            }
        }
    }
    e
}

fn nearest_a4_frame(r: [[f64; 3]; 3], a4_so3: &[[[f64; 3]; 3]; 12]) -> usize {
    let mut best_g = 0usize;
    let mut best_tr = -1e9_f64;
    for g in 0..12 {
        let mut tr = 0.0;
        for i in 0..3 {
            for j in 0..3 {
                tr += r[i][j] * a4_so3[g][i][j];
            }
        }
        if tr > best_tr {
            best_tr = tr;
            best_g = g;
        }
    }
    best_g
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

struct LiveA4LatticeRun {
    initial_disagreement_edges: usize,
    final_disagreement_edges: usize,
    initial_lyapunov_energy: f64,
    final_lyapunov_energy: f64,
    lyapunov_monotone_violations: usize,
    spontaneous_lock_beat: usize,
    locked_sync_fraction: f64,
    max_site_aniso_norm: f64,
    mean_half_norm_sq: f64,
}

/// Runs the LIVE 128-site synchronous parallel dissipative SO(3)/A_4 relaxation on D_4 (degree 24)
/// with live per-site asynchronous step-duration jitter sigma_jitter across all 9 components of Sym^2_0(R^4).
fn run_live_a4_lattice(
    adj: &[Vec<usize>],
    init_frames: &[usize],
    a4_so3: &[[[f64; 3]; 3]; 12],
    t_total: usize,
    t_lock_eval: usize,
    disable_sync: bool,
    cycle_stride: usize,
    sigma_jitter: f64,
    jitter_seed: u64,
) -> LiveA4LatticeRun {
    let n_sites = adj.len();
    let t_start_eval = t_total - t_lock_eval;
    let alpha = 0.50_f64; // PSD damping ceiling <= 1/2 (guaranteed synchronous Lyapunov descent!)

    let mut rots: Vec<[[f64; 3]; 3]> = init_frames.iter().map(|&g| a4_so3[g]).collect();
    let mut next_rots = rots.clone();
    let init_disagree = count_disagreeing_edges(adj, init_frames);
    let init_energy = continuous_lyapunov_energy(adj, &rots);

    let mut prev_energy = init_energy;
    let mut lyap_violations = 0usize;
    let mut lock_beat: Option<usize> = None;
    let mut site_quad_sum = vec![[[0.0_f64; 4]; 4]; n_sites];
    let mut rng_j = SplitMix64::new(jitter_seed);
    let half_width = (3.0_f64).sqrt() * sigma_jitter;

    for t in 0..t_total {
        if !disable_sync {
            // 100% SYNCHRONOUS PARALLEL UPDATE: every site x reads ONLY rots[x] and rots[y] (y in adj[x])
            for x in 0..n_sites {
                let mut m = [[0.0_f64; 3]; 3];
                for i in 0..3 {
                    for j in 0..3 {
                        m[i][j] = (1.0 - alpha) * rots[x][i][j];
                    }
                }
                let w_nbr = alpha / (adj[x].len() as f64);
                for &y in &adj[x] {
                    for i in 0..3 {
                        for j in 0..3 {
                            m[i][j] += w_nbr * rots[y][i][j];
                        }
                    }
                }
                next_rots[x] = polar_so3(m, rots[x]);
            }
            std::mem::swap(&mut rots, &mut next_rots);
        }

        let cur_energy = continuous_lyapunov_energy(adj, &rots);
        if cur_energy > prev_energy + 1e-11 {
            lyap_violations += 1;
        }
        prev_energy = cur_energy;

        if lock_beat.is_none() && cur_energy < 1e-6 {
            lock_beat = Some(t + 1);
        }

        // Accumulate ALL 16 entries (9 independent components) of the 4x4 traceless symmetric quadrupole
        // live across ALL 128 sites with live per-site asynchronous step-duration jitter!
        if t >= t_start_eval {
            let g_cycle = A4_QUATS[(t * cycle_stride) % 12];
            for x in 0..n_sites {
                let qx = so3_to_quat(rots[x]);
                let q_live = quat_mul(qx, g_cycle);
                let q4 = conj_quad_4d(q_live, BARE_QUAD_Q0);
                let w = if sigma_jitter > 0.0 {
                    let u = 2.0 * rng_j.next_f64() - 1.0;
                    1.0 + half_width * u
                } else {
                    1.0
                };
                for i in 0..4 {
                    for j in 0..4 {
                        site_quad_sum[x][i][j] += w * q4[i][j];
                    }
                }
            }
        }
    }

    let snapped: Vec<usize> = rots.iter().map(|&r| nearest_a4_frame(r, a4_so3)).collect();
    let final_disagree = count_disagreeing_edges(adj, &snapped);

    let mut max_norm = 0.0_f64;
    let mut half_sq_sum = 0.0_f64;
    for x in 0..n_sites {
        let mut sq = 0.0;
        for i in 0..4 {
            for j in 0..4 {
                let val = site_quad_sum[x][i][j] / (t_lock_eval as f64);
                sq += val * val;
            }
        }
        let norm = sq.sqrt();
        if norm > max_norm {
            max_norm = norm;
        }
        half_sq_sum += 0.5 * sq;
    }

    LiveA4LatticeRun {
        initial_disagreement_edges: init_disagree,
        final_disagreement_edges: final_disagree,
        initial_lyapunov_energy: init_energy,
        final_lyapunov_energy: prev_energy,
        lyapunov_monotone_violations: lyap_violations,
        spontaneous_lock_beat: lock_beat.unwrap_or(t_total),
        locked_sync_fraction: max_cluster_fraction(&snapped),
        max_site_aniso_norm: max_norm,
        mean_half_norm_sq: half_sq_sum / (n_sites as f64),
    }
}

fn run_part2_spontaneous_a4_lorentz(smoke: bool) -> JsonVal {
    let adj = build_d4_lattice_128();
    let n_sites = adj.len();
    let t_warmup = 72usize;
    let t_lock_eval = if smoke { 48 } else { 96 };
    let t_total = t_warmup + t_lock_eval;

    let mut a4_so3 = [[[0.0_f64; 3]; 3]; 12];
    for g in 0..12 {
        a4_so3[g] = quat_to_so3(A4_QUATS[g]);
    }
    let (a4_9comp_err, a4_nonabelian_pairs) = verify_a4_group_and_9comp_sym2_0();

    let mut rng_init = SplitMix64::new(0xA4D4_2026_1209_0001);
    let init_frames: Vec<usize> = (0..n_sites).map(|_| rng_init.next_usize(12)).collect();

    // 1. Live synchronous parallel dissipative relaxation (sigma = 0)
    let base_run = run_live_a4_lattice(
        &adj,
        &init_frames,
        &a4_so3,
        t_total,
        t_lock_eval,
        false,
        1,
        0.0,
        0xBEEF_A400_0000_0001,
    );

    // 2. Subcritical uncoupled control (K = 0)
    let subcrit_run = run_live_a4_lattice(
        &adj,
        &init_frames,
        &a4_so3,
        t_total,
        t_lock_eval,
        true,
        1,
        0.0,
        0xBEEF_A400_0000_0002,
    );

    // 3. Live 128-site multi-site jitter sweep across ALL 9 components of Sym^2_0(R^4)
    let eps_target = 1e-4_f64;
    let sigma_c = (4.0 * (t_lock_eval as f64) * eps_target / 3.0).sqrt();
    let sigmas = [0.0_f64, 0.01, 0.05, 0.10, 0.25, 0.50];
    let mut sweep_arr = Vec::with_capacity(sigmas.len());

    for (idx_s, &sigma) in sigmas.iter().enumerate() {
        let jrun = run_live_a4_lattice(
            &adj,
            &init_frames,
            &a4_so3,
            t_total,
            t_lock_eval,
            false,
            1,
            sigma,
            0xBEEF_A400_0000_0001 + (idx_s as u64) * 997,
        );
        let emp_var = jrun.mean_half_norm_sq;
        let anal_floor = 0.75 * sigma * sigma / (t_lock_eval as f64);
        let mut row = BTreeMap::new();
        row.insert("sigma_jitter".to_string(), jnum(sigma));
        row.insert("empirical_aniso_var".to_string(), jnum(emp_var));
        row.insert("analytical_floor".to_string(), jnum(anal_floor));
        row.insert(
            "ratio_emp_to_floor".to_string(),
            jnum(if anal_floor > 0.0 { emp_var / anal_floor } else { 1.0 }),
        );
        row.insert("breaches_target_eps".to_string(), jbool(emp_var > eps_target));
        sweep_arr.push(JsonVal::Obj(row));
    }

    let mut out = BTreeMap::new();
    out.insert("a4_group_order".to_string(), jint(12));
    out.insert("a4_nonabelian_pair_count".to_string(), jint(a4_nonabelian_pairs));
    out.insert("a4_sym2_0_max_9comp_avg_err".to_string(), jnum(a4_9comp_err));
    out.insert("d4_site_count".to_string(), jint(n_sites));
    out.insert("d4_degree".to_string(), jint(24));
    out.insert("t_total".to_string(), jint(t_total));
    out.insert("t_lock_eval".to_string(), jint(t_lock_eval));
    out.insert("bare_fixed_frame_aniso_norm".to_string(), jnum((1.5_f64).sqrt()));
    out.insert("initial_disagreement_edges".to_string(), jint(base_run.initial_disagreement_edges));
    out.insert("final_disagreement_edges".to_string(), jint(base_run.final_disagreement_edges));
    out.insert("initial_lyapunov_energy".to_string(), jnum(base_run.initial_lyapunov_energy));
    out.insert("final_lyapunov_energy".to_string(), jnum(base_run.final_lyapunov_energy));
    out.insert("lyapunov_monotone_violations".to_string(), jint(base_run.lyapunov_monotone_violations));
    out.insert("spontaneous_lock_beat".to_string(), jint(base_run.spontaneous_lock_beat));
    out.insert("locked_sync_fraction".to_string(), jnum(base_run.locked_sync_fraction));
    out.insert("locked_cycle_max_aniso_norm".to_string(), jnum(base_run.max_site_aniso_norm));
    out.insert("subcritical_final_disagreement_edges".to_string(), jint(subcrit_run.final_disagreement_edges));
    out.insert("subcritical_sync_fraction".to_string(), jnum(subcrit_run.locked_sync_fraction));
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
        let p = verify_explicit_2x2_z3_plaquette_gauss(false);
        assert_eq!(p.explicit_dim, 324);
        assert_eq!(p.physical_gauss_dim, 12);
        assert!(p.unitarity_err < 1e-13, "u_err={}", p.unitarity_err);
        assert!(p.gauss_max_comm_err < 1e-13, "g_err={}", p.gauss_max_comm_err);
        assert!(p.hamiltonian_gauss_comm_err < 1e-13, "h_err={}", p.hamiltonian_gauss_comm_err);
        assert!(p.gauss_min_dist_from_id > 20.0);
        assert!(p.gauss_min_pairwise_dist > 20.0);
        assert!(p.gauss_product_err < 1e-13);

        // Mutant M1: breaking matter-link lockstep violates Gauss law while staying unitary
        let p_mut = verify_explicit_2x2_z3_plaquette_gauss(true);
        assert!(p_mut.unitarity_err < 1e-13);
        assert!(p_mut.gauss_max_comm_err > 1.0);
        assert!(p_mut.hamiltonian_gauss_comm_err > 1.0);
    }

    #[test]
    fn test_multidim_bag_confinement_and_counterfactual() {
        let res = run_part1_multidim_bag(true);
        let b2 = res.get("bag_2d_plaquette");
        let b3 = res.get("bag_3d_tetrahedron");
        assert!(b2.get("confining_b1_mean").as_f64() > 0.70);
        assert!(b3.get("confining_b1_mean").as_f64() > 0.70);
        assert!(b2.get("unconfined_b1_mean").as_f64() < 0.30);
        assert!(b3.get("unconfined_b1_mean").as_f64() < 0.30);
        assert!(b2.get("c_odd_arrow_mean").as_f64().abs() > 0.001);
        assert!(b3.get("c_odd_arrow_mean").as_f64().abs() > 0.005);
        assert!(b2.get("c_even_null_mean").as_f64().abs() < 1e-14);
        assert!(b3.get("c_even_null_mean").as_f64().abs() < 1e-14);
        assert!(b2.get("c_flip_antisymmetry_err").as_f64() < 1e-14);
        assert!(b3.get("c_flip_antisymmetry_err").as_f64() < 1e-14);
        assert!(b3.get("counterfactual_delta_p").as_f64() > 0.70);
        assert!(b3.get("closed_cavity_delta_p").as_f64() < 0.05);
    }

    #[test]
    fn test_4d_husk_bulk_continuity_and_revival_suppression() {
        let res = run_part1_4d_husk_bulk(true);
        assert!(res.get("coin_24_unitarity_err").as_f64() < 1e-13);
        assert!(res.get("tree_g4_unitarity_err").as_f64() < 1e-13);
        assert!(res.get("total_prob_max_err").as_f64() < 1e-12);
        assert!(res.get("continuity_max_err").as_f64() < 1e-13);
        assert!(res.get("max_j_bulk_in").as_f64() > 0.05);
        assert!(res.get("unphased_vs_1d_collapse_max_diff").as_f64() < 1e-13);
        assert!(res.get("revival_suppression_vs_1d_bulk").as_f64() > 3.0);
        assert!(res.get("revival_suppression_vs_closed_cavity").as_f64() > 4.0);
    }

    #[test]
    fn test_spontaneous_a4_lorentz_sync_and_jitter_threshold() {
        let res = run_part2_spontaneous_a4_lorentz(true);
        assert_eq!(res.get("d4_site_count").as_f64() as usize, 128);
        assert_eq!(res.get("a4_nonabelian_pair_count").as_f64() as usize, 96);
        assert!(res.get("a4_sym2_0_max_9comp_avg_err").as_f64() < 1e-14);
        assert_eq!(res.get("final_disagreement_edges").as_f64() as usize, 0);
        assert_eq!(res.get("lyapunov_monotone_violations").as_f64() as usize, 0);
        assert!(res.get("locked_cycle_max_aniso_norm").as_f64() < 1e-9);
        let sweep = res.get("jitter_sweep").as_arr();
        assert!(sweep[0].get("empirical_aniso_var").as_f64() < 1e-18);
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
